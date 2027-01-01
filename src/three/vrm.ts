import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRM, VRMLoaderPlugin, VRMExpressionMorphTargetBind, VRMUtils } from '@pixiv/three-vrm';
import type { Look, PatternId } from '../types';
import { BUST_FACTOR, HEIGHT_FACTOR, bodyShapeOf } from '../data/catalog';
import { isDark, shade } from '../utils/color';

/* ------------------------------------------------------------------
   Настоящая 3D-модель (VRM 0.x, «Alicia Solid», DWANGO Co., Ltd.).
   GLB-файл с сеткой, 53 костями humanoid, spring bones, блендшейпами
   лица и MToon-материалами (сел-шейдинг + чёрный контур).
   Никаких процедурных «фигурок»: грузится готовый ассет из public/.
------------------------------------------------------------------- */

export const MODEL_SCALE = 2.15;

interface MatLike extends THREE.Material {
  map?: THREE.Texture | null;
  color?: THREE.Color;
  outlineColorFactor?: THREE.Color;
  outlineWidthFactor?: number;
  isOutline?: boolean;
}

interface UVPaint {
  skin: Float32Array;
  top: Float32Array;
  bottom: Float32Array;
  bra: Float32Array;
  panty: Float32Array;
  pixels: Uint8ClampedArray | null;
  w: number;
  h: number;
}

interface ModelCache {
  vrm: VRM;
  bodyMat: MatLike[];
  wearMat: MatLike[];
  eyeMat: MatLike[];
  hairMat: MatLike[];
  faceMat: MatLike[];
  otherMat: MatLike[];
  wearMeshes: THREE.Object3D[];
  paint: UVPaint | null;
  accessories: THREE.Group;
  originalMaps: Map<MatLike, THREE.Texture | null>;
}

let loadPromise: Promise<VRM> | null = null;
const caches = new WeakMap<VRM, ModelCache>();
const textureCache = new Map<string, THREE.CanvasTexture>();
const MAX_TEXTURES = 40;

const PRESET_V0: Record<string, string> = {
  a: 'aa', i: 'ih', u: 'ou', e: 'ee', o: 'oh', blink: 'blink', joy: 'happy',
  angry: 'angry', sorrow: 'sad', fun: 'relaxed', lookup: 'lookUp', lookdown: 'lookDown',
  lookleft: 'lookLeft', lookright: 'lookRight', blink_l: 'blinkLeft', blink_r: 'blinkRight',
  neutral: 'neutral',
};

/**
 * VRM0-ассет собран «baked»-мешами: у узла несколько примитивов, а морфы
 * лежат только в первом. Штатный загрузчик three-vrm требует морфы во всех
 * примитивах и отбрасывает бинды мимики — восстанавливаем их вручную.
 */
export function repairExpressions(vrm: VRM, gltf: { parser?: { json?: any } }): void {
  const em = vrm.expressionManager;
  const json = gltf.parser?.json;
  const groups = json?.extensions?.VRM?.blendShapeMaster?.blendShapeGroups;
  if (!em || !groups || !json?.nodes) return;
  const all: THREE.Mesh[] = [];
  vrm.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) all.push(m); });
  for (const g of groups) {
    const name = PRESET_V0[String(g.presetName || '').toLowerCase()] || g.name;
    const expr = em.getExpression(name);
    if (!expr) continue;
    for (const bind of g.binds || []) {
      const idx = bind.index as number;
      const nodeNames = json.nodes.filter((n: any) => n.mesh === bind.mesh).map((n: any) => n.name as string);
      const prims = all.filter((m) =>
        nodeNames.some((n: string) => m.name === `${n}baked` || m.name.startsWith(`${n}baked_`)) &&
        Array.isArray(m.morphTargetInfluences) && idx < m.morphTargetInfluences.length);
      if (!prims.length) continue;
      const dup = (expr as unknown as { binds: { index: number; primitives: THREE.Mesh[] }[] }).binds
        ?.some((b) => b.index === idx && b.primitives.length === prims.length && b.primitives[0] === prims[0]);
      if (dup) continue;
      expr.addBind(new VRMExpressionMorphTargetBind({ primitives: prims, index: idx, weight: (bind.weight ?? 100) / 100 }));
    }
  }
}

export function loadVRM(): Promise<VRM> {
  if (loadPromise) return loadPromise;
  loadPromise = new Promise<VRM>((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));
    const url = 'models/girl.vrm';
    loader.load(url, (gltf) => {
      const vrm = gltf.userData.vrm as VRM | undefined;
      if (!vrm) { reject(new Error('VRM не найден в файле модели')); return; }
      repairExpressions(vrm, gltf);
      VRMUtils.rotateVRM0(vrm);           // VRM0 смотрит в -Z, переводим в +Z
      vrm.scene.scale.setScalar(MODEL_SCALE);
      vrm.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; }
      });
      resolve(vrm);
    }, undefined, reject);
  }).catch((e) => { loadPromise = null; throw e; });
  return loadPromise;
}

/* ------------------------------------------------------------- утилиты цвета */

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(v.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const clamp = (v: number, a = 0, b = 255) => Math.max(a, Math.min(b, v));
const lumOf = (r: number, g: number, b: number) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;

function finishTexture(c: HTMLCanvasElement, original?: THREE.Texture | null): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;                       // glTF/VRM: UV с началом в верхнем левом углу
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = original?.wrapS ?? THREE.ClampToEdgeWrapping;
  t.wrapT = original?.wrapT ?? THREE.ClampToEdgeWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

function cacheTexture(key: string, make: () => THREE.CanvasTexture | null): THREE.CanvasTexture | null {
  const hit = textureCache.get(key);
  if (hit) return hit;
  const t = make();
  if (!t) return null;
  textureCache.set(key, t);
  if (textureCache.size > MAX_TEXTURES) {
    const oldest = textureCache.keys().next().value;
    if (oldest && oldest !== key) { textureCache.get(oldest)?.dispose(); textureCache.delete(oldest); }
  }
  return t;
}

function sourceCanvas(tex?: THREE.Texture | null): { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D; w: number; h: number } | null {
  const img = tex?.image as (CanvasImageSource & { width?: number; height?: number }) | undefined;
  if (!img || typeof document === 'undefined') return null;
  const w = img.width || 1024, h = img.height || 1024;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  try { ctx.drawImage(img, 0, 0, w, h); } catch { return null; }
  return { c, ctx, w, h };
}

/** Перекраска текстуры с сохранением запечённого света/бликов. */
function recolor(tex: THREE.Texture | null | undefined, hex: string, tag: string, highlights = false): THREE.CanvasTexture | null {
  if (!tex) return null;
  const key = `rc|${tex.uuid}|${hex}|${tag}|${highlights}`;
  return cacheTexture(key, () => {
    const base = sourceCanvas(tex);
    if (!base) return null;
    const { c, ctx, w, h } = base;
    const data = ctx.getImageData(0, 0, w, h);
    const d = data.data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 8) sum += lumOf(d[i], d[i + 1], d[i + 2]);
    const mean = Math.max(0.12, sum / (d.length / 4));
    const [tr, tg, tb] = rgb(hex);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue;
      const l = lumOf(d[i], d[i + 1], d[i + 2]);
      const f = Math.max(0.32, Math.min(1.75, Math.pow(l / mean, 0.78)));
      let r = tr * f, g = tg * f, b = tb * f;
      if (highlights && l > 0.78) {
        const k = Math.min(0.62, (l - 0.78) * 2.4);
        r += (232 - r) * k; g += (228 - g) * k; b += (240 - b) * k;
      }
      d[i] = clamp(r); d[i + 1] = clamp(g); d[i + 2] = clamp(b);
    }
    ctx.putImageData(data, 0, 0);
    return finishTexture(c, tex);
  });
}

/* ------------------------------------------------ сбор UV-точек модели */

function collectPaint(vrm: VRM, bodyMat: MatLike[]): UVPaint | null {
  const skin: number[] = [], top: number[] = [], bottom: number[] = [], bra: number[] = [], panty: number[] = [];
  let srcTex: THREE.Texture | null = null;
  vrm.scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    if (!mats.some((x) => bodyMat.includes(x as MatLike))) return;
    const geo = m.geometry as THREE.BufferGeometry;
    const pos = geo.getAttribute('position'), uv = geo.getAttribute('uv');
    if (!pos || !uv) return;
    srcTex = (mats.find((x) => bodyMat.includes(x as MatLike)) as MatLike)?.map || null;
    const step = Math.max(1, Math.floor(pos.count / 4000));
    const src: number[] = [];
    for (let i = 0; i < pos.count; i += step) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const u = uv.getX(i), v = uv.getY(i);
      src.push(u, v); skin.push(u, v);
      if (y > 1.02 && y < 1.32) top.push(u, v);
      if (y < 0.98 && y > 0.1) bottom.push(u, v);
      if (y > 1.03 && y < 1.2 && Math.abs(x) < 0.2 && z < 0.02) bra.push(u, v);
      if (y > 0.8 && y < 0.98 && Math.abs(x) < 0.22) panty.push(u, v);
    }
    void src;
  });
  const base = sourceCanvas(srcTex);
  const w = base?.w || 1024, h = base?.h || 1024;
  const pixels = base ? base.ctx.getImageData(0, 0, w, h).data : null;
  return {
    skin: new Float32Array(skin), top: new Float32Array(top), bottom: new Float32Array(bottom),
    bra: new Float32Array(bra), panty: new Float32Array(panty), pixels, w, h,
  };
}

function paintRegion(
  ctx: CanvasRenderingContext2D, paint: UVPaint, points: Float32Array,
  color: string, pattern: PatternId, radius = 14, alpha = 1,
) {
  const [r, g, b] = rgb(color);
  const light = rgb(shade(color, isDark(color) ? 0.35 : -0.3));
  for (let i = 0; i < points.length; i += 2) {
    const u = points[i], v = points[i + 1];
    let l = 190;
    if (paint.pixels) {
      const x = clamp(Math.floor(u * paint.w), 0, paint.w - 1);
      const y = clamp(Math.floor(v * paint.h), 0, paint.h - 1);
      const k = (y * paint.w + x) * 4;
      l = clamp(lumOf(paint.pixels[k], paint.pixels[k + 1], paint.pixels[k + 2]) * 255);
    }
    const f = Math.max(0.45, Math.min(1.45, l / 190));
    ctx.fillStyle = `rgba(${clamp(r * f)},${clamp(g * f)},${clamp(b * f)},${alpha})`;
    ctx.beginPath();
    ctx.arc(u * paint.w, v * paint.h, radius, 0, Math.PI * 2);
    ctx.fill();
    if (pattern !== 'none' && i % 14 === 0) {
      ctx.fillStyle = `rgba(${light[0]},${light[1]},${light[2]},0.75)`;
      if (pattern === 'dots' || pattern === 'hearts' || pattern === 'stars' || pattern === 'lace') {
        ctx.beginPath(); ctx.arc(u * paint.w + 3, v * paint.h + 3, 2.6, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(u * paint.w - 6, v * paint.h, 12, 2);
      }
    }
  }
}

/** Текстура тела: тон кожи, цвет одежды и НАСТОЯЩЕЕ сменное бельё на сетке модели. */
function bodyTexture(paint: UVPaint, look: Look, tex: THREE.Texture | null | undefined): THREE.CanvasTexture | null {
  const peek = look.top === 'none' && look.bottom === 'none' && look.dress === 'none';
  const key = `body|${tex?.uuid}|${look.skin}|${look.top}|${look.topColor}|${look.topPattern}` +
    `|${look.bottom}|${look.bottomColor}|${look.bra}|${look.braColor}|${look.braPattern}` +
    `|${look.panty}|${look.pantyColor}|${look.pantyPattern}|${peek}`;
  return cacheTexture(key, () => {
    const base = sourceCanvas(tex);
    if (!base) return null;
    const { c, ctx, w, h } = base;
    // мягкий тон кожи поверх оригинальной запечённой текстуры
    const data = ctx.getImageData(0, 0, w, h), d = data.data;
    const [sr, sg, sb] = rgb(look.skin);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] > 150 && d[i] > d[i + 2] * 1.02 && d[i + 1] > 120) {
        const l = lumOf(d[i], d[i + 1], d[i + 2]);
        const f = Math.max(0.5, Math.min(1.4, l / 0.85));
        d[i] = clamp(sr * f); d[i + 1] = clamp(sg * f); d[i + 2] = clamp(sb * f);
      }
    }
    ctx.putImageData(data, 0, 0);
    // слои одежды рисуются в UV-пространстве реальной сетки
    if (look.top !== 'none' && !peek) paintRegion(ctx, paint, paint.top, look.topColor, look.topPattern, 15);
    if (look.bottom !== 'none' && !peek) paintRegion(ctx, paint, paint.bottom, look.bottomColor, 'none', 15);
    // бельё всегда на персонаже; видно, когда верхняя одежда снята
    paintRegion(ctx, paint, paint.bra, look.braColor, look.braPattern, 14, peek ? 1 : 0.94);
    paintRegion(ctx, paint, paint.panty, look.pantyColor, look.pantyPattern, 15, peek ? 1 : 0.94);
    if (peek) {
      // снятая одежда открывает кожу там, где были тканевые участки
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255,240,230,0.06)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
    return finishTexture(c, tex);
  });
}

/* ------------------------------------------------------------- аксессуары */

function toon(color: string) {
  const m = new THREE.MeshToonMaterial({ color: new THREE.Color(color), side: THREE.DoubleSide });
  return m;
}

function buildAccessories(vrm: VRM, look: Look): THREE.Group {
  const g = new THREE.Group();
  g.name = 'accessories';
  // координаты в пространстве модели VRM0 (лицо смотрит в -Z)
  const headY = 1.42, faceZ = -0.095, eyeY = 1.392;
  if (look.headAcc === 'cat' || look.headAcc === 'bunny') {
    const bunny = look.headAcc === 'bunny';
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(
        new THREE.ConeGeometry(bunny ? 0.036 : 0.055, bunny ? 0.24 : 0.13, 12),
        toon(look.headAccColor),
      );
      ear.position.set(s * (bunny ? 0.07 : 0.1), headY + (bunny ? 0.22 : 0.13), faceZ + 0.03);
      ear.rotation.z = -s * (bunny ? 0.14 : 0.28);
      ear.scale.z = 0.45;
      g.add(ear);
      const inner = new THREE.Mesh(
        new THREE.ConeGeometry(bunny ? 0.02 : 0.032, bunny ? 0.19 : 0.09, 12),
        toon('#e8a9b6'),
      );
      inner.position.copy(ear.position); inner.position.z -= 0.012;
      inner.rotation.copy(ear.rotation); inner.scale.set(0.72, 0.78, 0.3);
      g.add(inner);
    }
  }
  if (look.headAcc === 'halo') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.011, 8, 28), toon('#ffe48a'));
    ring.position.set(0, headY + 0.2, faceZ + 0.03);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  }
  if (look.faceAcc === 'eyepatch') {
    const patch = toon('#211d29');
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.055, 0.008), patch);
    p.position.set(0.034, eyeY, faceZ - 0.006);
    g.add(p);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.008, 0.006), patch);
    strap.position.set(0, eyeY + 0.045, faceZ - 0.004);
    strap.rotation.z = -0.16;
    g.add(strap);
    for (let i = 0; i < 5; i++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 6, 5), toon('#b9b2c9'));
      dot.position.set(0.018 + (i % 3) * 0.014, eyeY - 0.012 + Math.floor(i / 3) * 0.014, faceZ - 0.012);
      g.add(dot);
    }
  } else if (look.faceAcc === 'glasses') {
    const frame = toon('#4a3b52');
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.004, 6, 20), frame);
      r.position.set(s * 0.035, eyeY, faceZ - 0.006);
      g.add(r);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.004, 0.004), frame);
    bridge.position.set(0, eyeY, faceZ - 0.006);
    g.add(bridge);
  } else if (look.faceAcc === 'star') {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.016), toon('#ffe48a'));
    star.position.set(-0.075, 1.36, faceZ - 0.004);
    g.add(star);
  }
  if (look.neckAcc === 'choker') {
    const ch = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 20), toon('#3a3545'));
    ch.position.set(0, 1.305, 0);
    ch.rotation.x = Math.PI / 2;
    g.add(ch);
  } else if (look.neckAcc === 'ribbon') {
    const bow = new THREE.Mesh(new THREE.OctahedronGeometry(0.025), toon('#e7659b'));
    bow.position.set(0, 1.29, -0.06);
    g.add(bow);
  }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.frustumCulled = false; });
  return g;
}

/* ------------------------------------------------------------- мимика и позы */

function expressions(vrm: VRM, look: Look) {
  const em = vrm.expressionManager;
  if (!em) return;
  em.resetValues();
  const set = (n: string, w: number) => { if (em.getExpression(n)) em.setValue(n, w); };
  switch (look.eyeStyle) {
    case 'happy': set('blink', 0.85); break;
    case 'sleepy': set('blink', 0.5); break;
    case 'gentle': case 'sparkle': set('happy', 0.35); break;
    case 'wink': set('blinkRight', 1); break;
    case 'cat': set('relaxed', 0.3); break;
  }
  switch (look.mouth) {
    case 'open': set('aa', 0.75); break;
    case 'small': set('ih', 0.3); break;
    case 'cat': set('ih', 0.55); break;
    case 'oh': set('oh', 0.85); break;
    case 'smirk': set('relaxed', 0.55); break;
    case 'smile': set('happy', look.eyeStyle === 'sparkle' ? 0.8 : 0.42); break;
  }
  if (look.blush === 'bright') set('happy', 0.45);
}

function bone(vrm: VRM, name: string): THREE.Object3D | null {
  try { return vrm.humanoid.getNormalizedBoneNode(name as never); } catch { return null; }
}

function pose(vrm: VRM, look: Look) {
  const names = ['leftUpperArm', 'rightUpperArm', 'leftLowerArm', 'rightLowerArm', 'leftHand', 'rightHand',
    'leftUpperLeg', 'rightUpperLeg', 'head', 'spine', 'chest', 'hips'];
  const nodes = new Map(names.map((n) => [n, bone(vrm, n)]));
  nodes.forEach((n) => { if (n) { n.rotation.set(0, 0, 0); n.scale.set(1, 1, 1); } });
  const L = nodes.get('leftUpperArm'), R = nodes.get('rightUpperArm');
  const lArm = nodes.get('leftLowerArm'), rArm = nodes.get('rightLowerArm');
  const p = look.pose;
  const up = p === 'handsUp' || p === 'jump' || p === 'twirl' || p === 'wave' || p === 'peace';
  const a = p === 'handsUp' || p === 'jump' ? 2.55 : p === 'twirl' ? 1.95 : p === 'wave' || p === 'peace' ? 2.35 : 0.16;
  if (R) R.rotation.z = -a;
  if (L) L.rotation.z = up ? a : -0.16;
  if (rArm) rArm.rotation.z = p === 'peace' ? 0.5 : up ? 0.18 : 0.08;
  if (lArm) lArm.rotation.z = up ? -0.18 : -0.08;
  if (p === 'shy') { if (R) R.rotation.z = -0.1; if (L) L.rotation.z = 0.1; }
  if (p === 'point' && R) R.rotation.z = -1.4;
  if (p === 'contrapposto' || p === 'side') {
    const hips = nodes.get('hips'); if (hips) hips.rotation.z = 0.06;
    const spine = nodes.get('spine'); if (spine) spine.rotation.z = -0.07;
  }
  const head = nodes.get('head');
  if (head) {
    head.rotation.y = p === 'shy' ? -0.16 : p === 'side' ? 0.35 : p === 'twirl' ? 0.2 : 0;
    head.rotation.x = p === 'jump' ? -0.1 : 0;
  }
  // формы тела и рост — мягкое масштабирование костей humanoid
  const shape = bodyShapeOf(look);
  const bust = BUST_FACTOR[look.bust] || 1;
  const chest = nodes.get('chest'); if (chest) chest.scale.set(shape.chest * bust, 1 + (bust - 1) * 0.35, shape.chest * bust);
  const hips = nodes.get('hips'); if (hips) hips.scale.set(shape.hips, 1, shape.hips);
  const spine = nodes.get('spine'); if (spine) spine.scale.set(shape.width, 1, shape.width);
}

/* --------------------------------------------------------------- сборка */

/** Тонкий чёрный контур MToon-шейдером (в VRM0-ассете его не было). */
function ensureOutlines(vrm: VRM) {
  vrm.scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || Array.isArray(m.material)) return;
    const mat = m.material as MatLike & {
      outlineWidthMode?: string;
      outlineLightingMixFactor?: number;
      clone?: () => MatLike;
    };
    if (!mat.outlineColorFactor || !mat.clone) return;
    mat.outlineWidthMode = 'worldCoordinates';
    mat.outlineWidthFactor = 0.0045;
    mat.outlineColorFactor.set('#191620');
    if (mat.outlineLightingMixFactor !== undefined) mat.outlineLightingMixFactor = 0;
    const outline = mat.clone() as MatLike;
    outline.name = `${mat.name} (Outline)`;
    outline.isOutline = true;
    outline.side = THREE.BackSide;
    m.material = [mat, outline];
    const geo = m.geometry;
    const count = geo.index ? geo.index.count : geo.getAttribute('position').count / 3;
    geo.clearGroups();
    geo.addGroup(0, count, 0);
    geo.addGroup(0, count, 1);
  });
}

function getCache(vrm: VRM): ModelCache {
  const hit = caches.get(vrm);
  if (hit) return hit;
  ensureOutlines(vrm);
  const groups: Record<string, MatLike[]> = { body: [], wear: [], eye: [], hair: [], face: [], other: [] };
  const originalMaps = new Map<MatLike, THREE.Texture | null>();
  const wearMeshes: THREE.Object3D[] = [];
  const seen = new Set<MatLike>();
  vrm.scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]) as MatLike[];
    for (const mat of mats) {
      if (!mat || seen.has(mat)) continue;
      seen.add(mat);
      const n = (mat.name || '').toLowerCase();
      const key = n.includes('body') ? 'body' : n.includes('wear') ? 'wear' : n.includes('eye') ? 'eye'
        : n.includes('hair') ? 'hair' : n.includes('face') ? 'face' : 'other';
      groups[key].push(mat);
      originalMaps.set(mat, mat.map || null);
      if (mat.outlineColorFactor) mat.outlineColorFactor.set('#191620');
      if (mat.outlineWidthFactor !== undefined && !mat.isOutline) mat.outlineWidthFactor = Math.max(mat.outlineWidthFactor, 0.55);
    }
    if (mats.some((x) => x?.name?.toLowerCase().includes('wear'))) wearMeshes.push(m);
  });
  // если имена материалов потерялись — определяем по имени меша
  if (!groups.body.length) {
    vrm.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mats = (Array.isArray(m.material) ? m.material : [m.material]) as MatLike[];
      for (const mat of mats) {
        if (!mat || originalMaps.has(mat)) continue;
        originalMaps.set(mat, mat.map || null);
        const n = (m.name || '').toLowerCase();
        const key = n.includes('body') || n.includes('cylinder') ? 'body'
          : n.includes('hair') ? 'hair' : n.includes('eye') ? 'eye' : n.includes('face') ? 'face' : 'other';
        groups[key].push(mat);
      }
    });
  }
  const accessories = new THREE.Group();
  accessories.name = 'accessories-root';
  vrm.scene.add(accessories);
  const c: ModelCache = {
    vrm, bodyMat: groups.body, wearMat: groups.wear, eyeMat: groups.eye, hairMat: groups.hair,
    faceMat: groups.face, otherMat: groups.other, wearMeshes, paint: null, accessories, originalMaps,
  };
  c.paint = collectPaint(vrm, groups.body);
  caches.set(vrm, c);
  return c;
}

function setMaps(mats: MatLike[], tex: THREE.Texture | null) {
  for (const m of mats) { m.map = tex; m.needsUpdate = true; }
}

/** Применить весь образ к настоящей VRM-модели. */
export function applyLook(vrm: VRM, look: Look): void {
  const c = getCache(vrm);
  const orig = (m: MatLike[]) => c.originalMaps.get(m[0]) || null;

  vrm.scene.scale.setScalar(MODEL_SCALE * (HEIGHT_FACTOR[look.height] || 1));

  // волосы, глаза, одежда модели — перекраска с сохранением бликов
  setMaps(c.hairMat, recolor(orig(c.hairMat), look.hairColor, 'hair', true) || orig(c.hairMat));
  const eyeTex = recolor(orig(c.eyeMat), look.eyeColor, 'eye', true);
  if (eyeTex) setMaps(c.eyeMat, eyeTex);
  const wearTex = recolor(orig(c.wearMat), look.dress === 'none' ? look.topColor : look.dressColor, 'wear', true);
  if (wearTex) setMaps(c.wearMat, wearTex);
  if (c.paint) {
    const bt = bodyTexture(c.paint, look, orig(c.bodyMat));
    if (bt) setMaps(c.bodyMat, bt);
  }
  const peek = look.top === 'none' && look.bottom === 'none' && look.dress === 'none';
  for (const m of c.wearMeshes) m.visible = !peek && look.dress !== 'none';

  // аксессуары поверх головы модели
  c.accessories.clear();
  const next = buildAccessories(vrm, look);
  while (next.children.length) c.accessories.add(next.children[0]);

  expressions(vrm, look);
  pose(vrm, look);
  vrm.update(0);
}

export function disposeModelTextures() {
  textureCache.forEach((t) => t.dispose());
  textureCache.clear();
}
