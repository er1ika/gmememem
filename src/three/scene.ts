import * as THREE from 'three';
import type { Look } from '../types';

/* ------------------------------------------------------------------
   3D-сцена: градиентный фон, пол с мягкой тенью, свет (key/fill/rim),
   тематические декорации и блёстки. Всё считается на GPU, без картинок.
------------------------------------------------------------------- */

export interface SceneTheme {
  top: string;
  bottom: string;
  floor: string;
  accent: string;
  dark: boolean;
}

export const THEMES: Record<string, SceneTheme> = {
  sakura: { top: '#ffe3f1', bottom: '#ffc2dd', floor: '#fff2f8', accent: '#ff9cc3', dark: false },
  candy: { top: '#ffd9ec', bottom: '#e2d3ff', floor: '#fff0d4', accent: '#ffb3d1', dark: false },
  lavender: { top: '#e9dfff', bottom: '#c9b8ff', floor: '#f6f0ff', accent: '#bda1ea', dark: false },
  mint: { top: '#ddf8ee', bottom: '#b6ecd8', floor: '#f2fff9', accent: '#8adcc7', dark: false },
  night: { top: '#393163', bottom: '#6c599f', floor: '#2b2450', accent: '#ffe48a', dark: true },
  beach: { top: '#ccefff', bottom: '#9fdcf2', floor: '#fff4d8', accent: '#ffffff', dark: false },
  room: { top: '#fff0e0', bottom: '#ffd9e8', floor: '#f7d7c4', accent: '#ffb79a', dark: false },
  studio: { top: '#f5f1ff', bottom: '#dcd2fa', floor: '#ffffff', accent: '#cbb9f2', dark: false },
  black: { top: '#000000', bottom: '#000000', floor: '#0a0a0a', accent: '#ffffff', dark: true },
  mono: { top: '#f2f2f2', bottom: '#0d0d0d', floor: '#1a1a1a', accent: '#cccccc', dark: true },
};

export function themeOf(look: Look) {
  return THEMES[look.background] || THEMES.sakura;
}

let gradientCache: THREE.CanvasTexture | null = null;
let gradientKey = '';

function gradientTexture(theme: SceneTheme): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const key = `${theme.top}-${theme.bottom}`;
  if (gradientCache && gradientKey === key) return gradientCache;
  const c = document.createElement('canvas');
  c.width = 8; c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, theme.top);
    g.addColorStop(1, theme.bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  gradientCache = tex;
  gradientKey = key;
  return tex;
}

let monoTextureCache: THREE.CanvasTexture | null = null;
function monoTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (monoTextureCache) return monoTextureCache;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#101010';
    ctx.fillRect(0, 0, 256, 512);
    let seed = 7;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (let i = 0; i < 130; i++) {
      const x = rnd() * 256, w = 1 + rnd() * 16;
      ctx.fillStyle = rnd() > 0.55 ? `rgba(255,255,255,${0.05 + rnd() * 0.3})` : `rgba(0,0,0,${0.2 + rnd() * 0.6})`;
      ctx.fillRect(x, 0, w, 512);
    }
    for (let i = 0; i < 12; i++) {
      const y = rnd() * 512;
      ctx.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.12})`;
      ctx.fillRect(0, y, 256, 1 + rnd() * 5);
    }
  }
  monoTextureCache = new THREE.CanvasTexture(c);
  monoTextureCache.colorSpace = THREE.SRGBColorSpace;
  return monoTextureCache;
}

let shadowTexture: THREE.CanvasTexture | null = null;
function contactShadow(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (shadowTexture) return shadowTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(70, 40, 90, 0.42)');
    g.addColorStop(0.55, 'rgba(70, 40, 90, 0.18)');
    g.addColorStop(1, 'rgba(70, 40, 90, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  shadowTexture = new THREE.CanvasTexture(c);
  return shadowTexture;
}

function petalShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.14, 0.08, 0.16, 0.25, 0, 0.32);
  s.bezierCurveTo(-0.16, 0.25, -0.14, 0.08, 0, 0);
  return s;
}

function starShape(r: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.44;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    i === 0 ? s.moveTo(x, y) : s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

export interface BuiltScene {
  scene: THREE.Scene;
  animated: THREE.Object3D[];
  dispose(): void;
}

export function createScene(look: Look, opts: { portrait?: boolean; sparkles?: boolean } = {}): BuiltScene {
  const theme = themeOf(look);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(theme.top === '#f2f2f2' ? '#111111' : theme.bottom);
  const animated: THREE.Object3D[] = [];
  const owned: { geo?: THREE.BufferGeometry; mat?: THREE.Material; tex?: THREE.Texture }[] = [];
  const track = <T extends THREE.Mesh>(m: T): T => { owned.push({ geo: m.geometry, mat: m.material as THREE.Material }); return m; };

  if (!opts.portrait && look.background !== 'black') {
    const mono = look.background === 'mono' ? monoTexture() : null;
    const grad = mono || (look.background === 'black' ? null : gradientTexture(theme));
    if (grad) {
      const planeMat = new THREE.MeshBasicMaterial({ map: grad, depthWrite: false, toneMapped: false });
      const plane = track(new THREE.Mesh(new THREE.PlaneGeometry(40, 26), planeMat));
      plane.position.set(0, 4, -7);
      scene.add(plane);
    }
    const shadow = contactShadow();
    if (shadow) {
      const floorMat = new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, opacity: 0.9 });
      const floor = track(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), floorMat));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.005;
      scene.add(floor);
    }
    const floorDiscMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(theme.floor), roughness: 0.9, transparent: true, opacity: 0.65 });
    const disc = track(new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), floorDiscMat));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = -0.01;
    scene.add(disc);
  }

  /* свет: ключевой + заполняющий + контровой, как в 3D-редакторе персонажей */
  scene.add(new THREE.AmbientLight(0xffffff, 1.05));
  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(2.6, 5.2, 5.5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(theme.dark ? 0xb9a8ff : 0xffd9ea, 0.85);
  fill.position.set(-4, 2.4, 3);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(theme.accent, 0.55);
  rim.position.set(0, 3.6, -4.5);
  scene.add(rim);

  /* тематические декорации */
  const decorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme.accent),
    roughness: 0.45,
    transparent: true,
    opacity: theme.dark ? 0.9 : 0.75,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(theme.accent),
    emissiveIntensity: theme.dark ? 0.45 : 0.08,
  });
  const decorGroup = new THREE.Group();
  scene.add(decorGroup);
  if (!opts.portrait && look.background !== 'black') {
    let geo: THREE.BufferGeometry;
    if (look.background === 'sakura' || look.background === 'room') geo = new THREE.ShapeGeometry(petalShape());
    else geo = new THREE.ShapeGeometry(starShape(0.14));
    const count = look.background === 'night' ? 22 : 14;
    for (let i = 0; i < count; i++) {
      const a = i * 2.399;
      const r = 1.1 + (i % 4) * 0.45;
      const m = track(new THREE.Mesh(geo.clone(), decorMat));
      m.position.set(Math.cos(a) * r, 0.6 + (i % 7) * 0.52, -1.4 - (i % 3) * 0.8);
      m.rotation.set(0, a, a * 0.4);
      m.scale.setScalar(look.background === 'night' ? 0.5 : 1);
      decorGroup.add(m);
      animated.push(m);
    }
    if (look.background === 'beach') {
      const sun = track(new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), new THREE.MeshBasicMaterial({ color: '#fff3c4' })));
      sun.position.set(-2.6, 4.2, -5);
      scene.add(sun);
    }
    if (look.background === 'studio') {
      const ring = track(new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.035, 8, 64), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 })));
      ring.position.set(0, 2.1, -5.5);
      scene.add(ring);
    }
  }

  /* блёстки */
  if (look.sparkles && opts.sparkles !== false) {
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xfff2c4, emissive: new THREE.Color('#ffe48a'), emissiveIntensity: 0.85, roughness: 0.3,
    });
    const sparkGeo = new THREE.OctahedronGeometry(0.045, 0);
    const sparks = new THREE.Group();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const m = track(new THREE.Mesh(sparkGeo.clone(), sparkMat));
      m.position.set(Math.cos(a) * (0.9 + (i % 3) * 0.3), 0.7 + (i % 5) * 0.65, Math.sin(a) * 0.9);
      sparks.add(m);
    }
    scene.add(sparks);
    animated.push(sparks);
  }

  return {
    scene,
    animated,
    dispose() {
      owned.forEach(({ geo, mat }) => { geo?.dispose(); mat?.dispose(); });
      scene.clear();
    },
  };
}
