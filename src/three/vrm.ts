import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRM, VRMLoaderPlugin, VRMExpressionMorphTargetBind, VRMUtils } from '@pixiv/three-vrm';
import type { Look, PatternId } from '../types';
import { BUST_FACTOR, HEIGHT_FACTOR, bodyShapeOf } from '../data/catalog';
import { isDark, shade } from '../utils/color';

/* ------------------------------------------------------------------
   Настоящая VRoid-модель (VRM 0.x, «HairSample_Female», лицензия CC0).
   Готовый GLB-ассет: 3 сетки / 124 примитива, 54 кости humanoid,
   15 выражений лица, spring bones и MToon-материалы с чёрным контуром.
   Материалы разделены на HAIR / CLOTH (tops, bottoms, shoes) / SKIN /
   EYE / FACE — поэтому гардероб красит именно модель, а не «фигурки».
------------------------------------------------------------------- */

export const MODEL_SCALE = 2.15;

type GroupKey = 'body' | 'face' | 'hair' | 'eye' | 'top' | 'bottom' | 'shoes' | 'cloth' | 'other';
const GROUP_KEYS: GroupKey[] = ['body', 'face', 'hair', 'eye', 'top', 'bottom', 'shoes', 'cloth', 'other'];

interface MatLike extends THREE.Material {
  map?: THREE.Texture | null;
  color?: THREE.Color;
  outlineColorFactor?: THREE.Color;
  outlineWidthFactor?: number;
  outlineWidthMode?: string;
  outlineLightingMixFactor?: number;
  isOutline?: boolean;
}

interface UVPaint {
  bra: Float32Array;
  panty: Float32Array;
  skirt: Float32Array;
  pixels: Uint8ClampedArray | null;
  w: number;
  h: number;
}

interface ModelCache {
  groups: Record<GroupKey, MatLike[]>;
  meshes: Partial<Record<GroupKey, THREE.Object3D[]>>;
  paint: UVPaint | null;
  accessories: THREE.Group;
  originalMaps: Map<MatLike, THREE.Texture | null>;
}

let loadPromise: Promise<VRM> | null = null;
const caches = new WeakMap<VRM, ModelCache>();
const textureCache = new Map<string, THREE.CanvasTexture>();
const MAX_TEXTURES = 48;

const PRESET_V0: Record<string, string> = {
  a: 'aa', i: 'ih', u: 'ou', e: 'ee', o: 'oh', blink: 'blink', joy: 'happy',
  angry: 'angry', sorrow: 'sad', fun: 'relaxed', lookup: 'lookUp', lookdown: 'lookDown',
  lookleft: 'lookLeft', lookright: 'lookRight', blink_l: 'blinkLeft', blink_r: 'blinkRight',
  neutral: 'neutral', surprised: 'surprised',
};

/** VRM0 «baked»-меши: морфы только в части примитивов, штатный плагин их теряет. */
export function repairExpressions(vrm: VRM, gltf: { parser?: { json?: any } }): void {
  const em = vrm.expressionManager;
  const json = gltf.parser?.json;
  const groups = json?.extensions?.VRM?.blendShapeMaster?.blendShapeGroups;
  if (!em || !groups || !json?.nodes) return;
  const all: THREE.Mesh[] = [];
  vrm.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) all.push(m); });
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const g of groups) {
    const name = PRESET_V0[String(g.presetName || '').toLowerCase()] || g.name;
    const expr = em.getExpression(name);
    if (!expr) continue;
    for (const bind of g.binds || []) {
      const idx = bind.index as number;
      const marks = json.nodes.filter((n: any) => n.mesh === bind.mesh).map((n: any) => norm(String(n.name || '')).slice(0, 5));
      const prims = all.filter((m) =>
        marks.some((p: string) => p && norm(m.name).startsWith(p)) &&
        Array.isArray(m.morphTargetInfluences) && idx < m.morphTargetInfluences.length);
      if (!prims.length) continue;
      const binds = (expr as unknown as { binds: { index: number; primitives: THREE.Mesh[] }[] }).binds;
      if (binds?.some((b) => b.index === idx && b.primitives[0] === prims[0])) continue;
      expr.addBind(new VRMExpressionMorphTargetBind({ primitives: prims, index: idx, weight: (bind.weight ?? 100) / 100 }));
    }
  }
}

export function loadVRM(): Promise<VRM> {
  if (loadPromise) return loadPromise;
  loadPromise = new Promise<VRM>((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));
    loader.load('models/girl.vrm', (gltf) => {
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
  t.flipY = false;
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

/** Перекраска текстуры с сохранением запечённого света и бликов. */
function recolor(tex: THREE.Texture | null | undefined, hex: string, tag: string, highlights = false): THREE.CanvasTexture | null {
  if (!tex) return null;
  const key = `rc|${tex.uuid}|${hex}|${tag}|${highlights}`;
  return cacheTexture(key, () => {
    const base = sourceCanvas(tex);
    if (!base) return null;
    const { c, ctx, w, h } = base;
    const data = ctx.getImageData(0, 0, w, h), d = data.data;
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

/** Узор поверх уже перекрашенной текстуры. */
function pattern(ctx: CanvasRenderingContext2D, p: PatternId, w: number, h: number, color: string) {
  if (p === 'none') return;
  const [r, g, b] = rgb(shade(color, isDark(color) ? 0.4 : -0.35));
  ctx.fillStyle = `rgba(${r},${g},${b},0.55)`;
  if (p === 'stripes' || p === 'plaid') {
    for (let y = 0; y < h; y += 34) ctx.fillRect(0, y, w, 7);
    if (p === 'plaid') for (let x = 0; x < w; x += 34) ctx.fillRect(x, 0, 7, h);
  } else if (p === 'lace') {
    for (let y = 16; y < h; y += 44) for (let x = 16; x < w; x += 44) {
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.strokeStyle = `rgba(${r},${g},${b},0.5)`; ctx.lineWidth = 3; ctx.stroke();
    }
  } else {
    const step = p === 'stars' ? 60 : 48;
    for (let y = 20; y < h; y += step) for (let x = 20; x < w; x += step) {
      ctx.beginPath(); ctx.arc(x + (y % 40), y, p === 'hearts' ? 8 : 6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

/* ------------------------------------------------ сбор UV-точек модели */

function collectPaint(vrm: VRM, bodyMat: MatLike[]): UVPaint | null {
  const bra: number[] = [], panty: number[] = [], skirt: number[] = [];
  let srcTex: THREE.Texture | null = null;
  vrm.scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const own = mats.find((x) => bodyMat.includes(x as MatLike)) as MatLike | undefined;
    if (!own) return;
    const geo = m.geometry as THREE.BufferGeometry;
    const pos = geo.getAttribute('position'), uv = geo.getAttribute('uv');
    if (!pos || !uv) return;
    srcTex = own.map || srcTex;
    const step = Math.max(1, Math.floor(pos.count / 3500));
    for (let i = 0; i < pos.count; i += step) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const u = uv.getX(i), v = uv.getY(i);
      if (y > 1.18 && y < 1.4 && Math.abs(x) < 0.22 && z < 0.03) bra.push(u, v);
      if (y > 0.88 && y < 1.06 && Math.abs(x) < 0.24) panty.push(u, v);
      if (y > 0.95 && y < 1.14 && Math.abs(x) < 0.34) skirt.push(u, v);
    }
  });
  const base = sourceCanvas(srcTex);
  return {
    bra: new Float32Array(bra), panty: new Float32Array(panty), skirt: new Float32Array(skirt),
    pixels: base ? base.ctx.getImageData(0, 0, base.w, base.h).data : null,
    w: base?.w || 1024, h: base?.h || 1024,
  };
}

function paintRegion(ctx: CanvasRenderingContext2D, paint: UVPaint, points: Float32Array,
  color: string, pat: PatternId, radius = 13, alpha = 1) {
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
    const px = u * paint.w, py = v * paint.h;
    ctx.fillStyle = `rgba(${clamp(r * f)},${clamp(g * f)},${clamp(b * f)},${alpha})`;
    ctx.beginPath(); ctx.arc(px, py, radius, 0, Math.PI * 2); ctx.fill();
    if (pat !== 'none' && i % 16 === 0) {
      ctx.fillStyle = `rgba(${light[0]},${light[1]},${light[2]},0.7)`;
      if (pat === 'stripes' || pat === 'plaid') ctx.fillRect(px - 7, py, 14, 2);
      else { ctx.beginPath(); ctx.arc(px + 3, py + 3, 2.5, 0, Math.PI * 2); ctx.fill(); }
    }
  }
}

/** Тело модели: тон кожи + запечённые трусики перекрашиваются, бра и юбка рисуются в UV. */
function bodyTexture(paint: UVPaint, look: Look, tex: THREE.Texture | null | undefined): THREE.CanvasTexture | null {
  const peek = look.top === 'none' && look.bottom === 'none' && look.dress === 'none';
  const key = `body|${tex?.uuid}|${look.skin}|${look.braColor}|${look.braPattern}|${look.pantyColor}` +
    `|${look.pantyPattern}|${look.bottom}|${look.bottomColor}|${look.bottomPattern}|${peek}`;
  return cacheTexture(key, () => {
    const base = sourceCanvas(tex);
    if (!base) return null;
    const { c, ctx, w, h } = base;
    const data = ctx.getImageData(0, 0, w, h), d = data.data;
    const [sr, sg, sb] = rgb(look.skin);
    const [pr, pg, pb] = rgb(look.pantyColor);
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const l = lumOf(r, g, b);
      // запечённые светло-голубые трусики VRoid → выбранный цвет белья
      if (b > r * 1.04 && b > 150 && g > r * 0.98) {
        const f = Math.max(0.55, Math.min(1.35, l / 0.85));
        d[i] = clamp(pr * f); d[i + 1] = clamp(pg * f); d[i + 2] = clamp(pb * f);
      } else if (r > 150 && r > b * 1.05 && g > 100) {
        const f = Math.max(0.6, Math.min(1.32, l / 0.85));
        d[i] = clamp(sr * f); d[i + 1] = clamp(sg * f); d[i + 2] = clamp(sb * f);
      }
    }
    ctx.putImageData(data, 0, 0);
    if (look.bottom !== 'none' && !peek) paintRegion(ctx, paint, paint.skirt, look.bottomColor, look.bottomPattern, 15, 0.96);
    paintRegion(ctx, paint, paint.panty, look.pantyColor, look.pantyPattern, 13, 1);
    paintRegion(ctx, paint, paint.bra, look.braColor, look.braPattern, 13, 1);
    return finishTexture(c, tex);
  });
}

/* ------------------------------------------------------------- аксессуары */

function toon(color: string) { return new THREE.MeshToonMaterial({ color: new THREE.Color(color), side: THREE.DoubleSide }); }

function buildAccessories(look: Look): THREE.Group {
  const g = new THREE.Group();
  g.name = 'accessories';
  // координаты в пространстве VRoid-модели (лицо смотрит в -Z, рост 1.67)
  const headY = 1.52, faceZ = -0.115, eyeY = 1.485;
  if (look.headAcc === 'bunny') {
    const bunny = true;
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(bunny ? 0.035 : 0.055, bunny ? 0.22 : 0.13, 12), toon(look.headAccColor));
      ear.position.set(s * (bunny ? 0.075 : 0.11), headY + (bunny ? 0.2 : 0.14), faceZ + 0.04);
      ear.rotation.z = -s * (bunny ? 0.14 : 0.28);
      ear.scale.z = 0.45; g.add(ear);
      const inner = new THREE.Mesh(new THREE.ConeGeometry(bunny ? 0.019 : 0.031, bunny ? 0.17 : 0.085, 12), toon('#e8a9b6'));
      inner.position.copy(ear.position); inner.position.z -= 0.012;
      inner.rotation.copy(ear.rotation); inner.scale.set(0.7, 0.76, 0.3); g.add(inner);
    }
  }
  if (look.headAcc === 'halo') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.011, 8, 28), toon('#ffe48a'));
    ring.position.set(0, headY + 0.22, faceZ + 0.04); ring.rotation.x = Math.PI / 2; g.add(ring);
  }
  if (look.faceAcc === 'eyepatch') {
    const patch = toon('#211d29');
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.058, 0.008), patch);
    p.position.set(0.036, eyeY, faceZ - 0.008); g.add(p);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.009, 0.006), patch);
    strap.position.set(0, eyeY + 0.05, faceZ - 0.006); strap.rotation.z = -0.16; g.add(strap);
    for (let i = 0; i < 5; i++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 6, 5), toon('#b9b2c9'));
      dot.position.set(0.02 + (i % 3) * 0.014, eyeY - 0.012 + Math.floor(i / 3) * 0.014, faceZ - 0.014); g.add(dot);
    }
  } else if (look.faceAcc === 'glasses') {
    const frame = toon('#4a3b52');
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.004, 6, 20), frame);
      r.position.set(s * 0.035, eyeY, faceZ - 0.008); g.add(r);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.004, 0.004), frame);
    bridge.position.set(0, eyeY, faceZ - 0.008); g.add(bridge);
  } else if (look.faceAcc === 'star') {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.016), toon('#ffe48a'));
    star.position.set(-0.08, 1.45, faceZ - 0.006); g.add(star);
  }
  if (look.neckAcc === 'choker') {
    const ch = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 20), toon('#3a3545'));
    ch.position.set(0, 1.4, 0); ch.rotation.x = Math.PI / 2; g.add(ch);
  } else if (look.neckAcc === 'ribbon') {
    const bow = new THREE.Mesh(new THREE.OctahedronGeometry(0.025), toon('#e7659b'));
    bow.position.set(0, 1.39, -0.06); g.add(bow);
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
  const names = ['leftUpperArm', 'rightUpperArm', 'leftLowerArm', 'rightLowerArm',
    'leftUpperLeg', 'rightUpperLeg', 'head', 'spine', 'chest', 'hips'];
  const nodes = new Map(names.map((n) => [n, bone(vrm, n)]));
  nodes.forEach((n) => { if (n) { n.rotation.set(0, 0, 0); n.scale.set(1, 1, 1); } });
  const L = nodes.get('leftUpperArm'), R = nodes.get('rightUpperArm');
  const lArm = nodes.get('leftLowerArm'), rArm = nodes.get('rightLowerArm');
  const p = look.pose;
  // normalized humanoid VRoid = T-поза; отрицательный угол поднимает руку
  const up = p === 'handsUp' || p === 'jump' || p === 'twirl' || p === 'wave' || p === 'peace';
  const a = p === 'handsUp' || p === 'jump' ? -1.55 : p === 'twirl' ? -1.85
    : p === 'wave' || p === 'peace' ? -2.1 : 1.4;
  if (R) R.rotation.z = -a;
  if (L) L.rotation.z = up ? a : -1.4;
  if (rArm) rArm.rotation.z = p === 'peace' ? 0.5 : up ? -0.18 : 0.08;
  if (lArm) lArm.rotation.z = up ? 0.18 : -0.08;
  if (p === 'shy') { if (R) R.rotation.z = -1.55; if (L) L.rotation.z = 1.55; }
  if (p === 'point' && R) R.rotation.z = 0.05;
  if (p === 'contrapposto' || p === 'side') {
    const hips = nodes.get('hips'); if (hips) hips.rotation.z = 0.06;
    const spine = nodes.get('spine'); if (spine) spine.rotation.z = -0.07;
  }
  const head = nodes.get('head');
  if (head) {
    head.rotation.y = p === 'shy' ? -0.16 : p === 'side' ? 0.35 : p === 'twirl' ? 0.2 : 0;
    head.rotation.x = p === 'jump' ? -0.1 : 0;
  }
  const shape = bodyShapeOf(look);
  const bust = BUST_FACTOR[look.bust] || 1;
  const chest = nodes.get('chest'); if (chest) chest.scale.set(shape.chest * bust, 1 + (bust - 1) * 0.35, shape.chest * bust);
  const hips = nodes.get('hips'); if (hips) hips.scale.set(shape.hips, 1, shape.hips);
  const spine = nodes.get('spine'); if (spine) spine.scale.set(shape.width, 1, shape.width);
}

/* --------------------------------------------------------------- сборка */

function groupOf(name: string): GroupKey {
  const n = name.toLowerCase();
  if (n.includes('_hair') || n.includes('hair_')) return 'hair';
  if (n.includes('eyeiris')) return 'eye';
  if (n.includes('bottoms')) return 'bottom';
  if (n.includes('tops')) return 'top';
  if (n.includes('shoes')) return 'shoes';
  if (n.includes('_skin') && n.includes('body')) return 'body';
  if (n.includes('_skin') && n.includes('face')) return 'face';
  if (n.includes('_cloth') || n.includes('dress')) return 'cloth';
  // запасная классификация для других VRM-ассетов
  if (n.includes('hair')) return 'hair';
  if (n.includes('wear')) return 'cloth';
  if (n.includes('body')) return 'body';
  return 'other';
}

/** Тонкий контур MToon-шейдером там, где в ассете его нет (например, волосы VRoid). */
function ensureOutlines(vrm: VRM) {
  const outlineOf = new Map<MatLike, MatLike>();
  vrm.scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || Array.isArray(m.material)) return;
    const mat = m.material as MatLike & { clone?: () => MatLike };
    if (!mat.outlineColorFactor || !mat.clone) return;
    mat.outlineWidthMode = 'worldCoordinates';
    mat.outlineWidthFactor = 0.0045;
    mat.outlineColorFactor.set('#191620');
    if (mat.outlineLightingMixFactor !== undefined) mat.outlineLightingMixFactor = 0;
    let outline = outlineOf.get(mat);
    if (!outline) {
      outline = mat.clone();
      outline.name = `${mat.name} (Outline)`;
      outline.isOutline = true;
      outline.side = THREE.BackSide;
      outlineOf.set(mat, outline);
    }
    m.material = [mat, outline];
    const geo = m.geometry;
    const count = geo.index ? geo.index.count : geo.getAttribute('position').count / 3;
    geo.clearGroups(); geo.addGroup(0, count, 0); geo.addGroup(0, count, 1);
  });
}

function getCache(vrm: VRM): ModelCache {
  const hit = caches.get(vrm);
  if (hit) return hit;
  ensureOutlines(vrm);
  const groups = Object.fromEntries(GROUP_KEYS.map((k) => [k, [] as MatLike[]])) as Record<GroupKey, MatLike[]>;
  const meshes: Partial<Record<GroupKey, THREE.Object3D[]>> = {};
  const originalMaps = new Map<MatLike, THREE.Texture | null>();
  const seen = new Set<MatLike>();
  vrm.scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]) as MatLike[];
    for (const mat of mats) {
      if (!mat || seen.has(mat) || mat.isOutline) continue;
      seen.add(mat);
      const key = groupOf(mat.name || '');
      groups[key].push(mat);
      originalMaps.set(mat, mat.map || null);
      if (mat.outlineColorFactor) mat.outlineColorFactor.set('#191620');
    }
    for (const mat of mats) {
      if (!mat || mat.isOutline) continue;
      const key = groupOf(mat.name || '');
      (meshes[key] ||= []).push(m);
    }
  });
  const accessories = new THREE.Group();
  accessories.name = 'accessories-root';
  vrm.scene.add(accessories);
  const c: ModelCache = { groups, meshes, paint: collectPaint(vrm, groups.body), accessories, originalMaps };
  caches.set(vrm, c);
  return c;
}

function orig(c: ModelCache, key: GroupKey): THREE.Texture | null {
  return c.originalMaps.get(c.groups[key][0]) || null;
}
function setMaps(mats: MatLike[], tex: THREE.Texture | null) {
  for (const m of mats) { m.map = tex; m.needsUpdate = true; }
}
function show(c: ModelCache, key: GroupKey, visible: boolean) {
  for (const m of c.meshes[key] || []) m.visible = visible;
}

/** Применить весь образ к настоящей VRoid-модели. */
export function applyLook(vrm: VRM, look: Look): void {
  const c = getCache(vrm);
  const peek = look.top === 'none' && look.bottom === 'none' && look.dress === 'none';

  vrm.scene.scale.setScalar(MODEL_SCALE * (HEIGHT_FACTOR[look.height] || 1));

  const paint = (key: GroupKey, color: string, hi = false) => {
    const t = recolor(orig(c, key), color, key, hi);
    if (t) setMaps(c.groups[key], t);
  };
  paint('hair', look.hairColor, true);
  paint('eye', look.eyeColor, true);
  paint('top', look.dress !== 'none' ? look.dressColor : look.topColor);
  paint('bottom', look.bottomColor);
  paint('shoes', look.shoesColor);
  paint('cloth', look.topColor);
  paint('face', look.skin);
  if (c.paint) {
    const bt = bodyTexture(c.paint, look, orig(c, 'body'));
    if (bt) setMaps(c.groups.body, bt);
  }

  // раздельные меши одежды VRoid скрываются/показываются как в самой игре
  show(c, 'top', !peek && look.top !== 'none');
  show(c, 'bottom', !peek && look.bottom !== 'none');
  show(c, 'cloth', !peek && look.top !== 'none');
  show(c, 'shoes', look.shoes !== 'none');

  c.accessories.clear();
  const next = buildAccessories(look);
  while (next.children.length) c.accessories.add(next.children[0]);

  expressions(vrm, look);
  pose(vrm, look);
  vrm.update(0);
}

export function disposeModelTextures() {
  textureCache.forEach((t) => t.dispose());
  textureCache.clear();
}
