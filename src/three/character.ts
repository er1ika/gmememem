import * as THREE from 'three';
import type { Look, PatternId } from '../types';
import { BUST_FACTOR, HEIGHT_FACTOR, bodyShapeOf } from '../data/catalog';
import { isDark, shade } from '../utils/color';

/* ------------------------------------------------------------------
   Процедурная 3D-тянка. Собирается из настоящих мешей three.js:
   тело (Lathe), голова с деформированным подбородком, объёмные волосы,
   глаза с радужкой и бликами, слои белья/одежды/обуви, аксессуары.
   Группы upper / lower / head позволяют менять формы тела и крутить
   персонажа как в Custom Cast.
------------------------------------------------------------------- */

const INK = '#4a3b52';
const SKIN_LINE = '#c98d80';

const V = (x: number, y: number, z: number): [number, number, number] => [x, y, z];

function standard(color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: 0.72,
    metalness: 0.02,
    ...opts,
  });
}

function soft(color: string, opacity = 0.4) {
  return standard(color, { transparent: true, opacity, depthWrite: false });
}

/* ---------------------------------------------------------- узоры ткани */

const textureCache = new Map<string, THREE.CanvasTexture>();

function patternTexture(pattern: PatternId): THREE.CanvasTexture | null {
  if (pattern === 'none' || typeof document === 'undefined') return null;
  const hit = textureCache.get(pattern);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(90, 58, 100, 0.42)';
  ctx.strokeStyle = 'rgba(90, 58, 100, 0.42)';
  ctx.lineWidth = 6;
  if (pattern === 'dots') {
    for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96], [64, 64]]) {
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    }
  } else if (pattern === 'stripes') {
    for (let y = 8; y < 128; y += 28) { ctx.fillRect(0, y, 128, 9); }
  } else if (pattern === 'hearts') {
    for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96], [64, 64]]) {
      ctx.beginPath();
      ctx.moveTo(x, y + 16);
      ctx.bezierCurveTo(x - 20, y + 4, x - 12, y - 14, x, y - 6);
      ctx.bezierCurveTo(x + 12, y - 14, x + 20, y + 4, x, y + 16);
      ctx.fill();
    }
  } else if (pattern === 'stars') {
    for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96], [64, 64]]) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 15 : 6;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    }
  } else if (pattern === 'lace') {
    ctx.lineWidth = 4;
    for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96], [64, 64]]) {
      ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (pattern === 'plaid') {
    for (let p = 12; p < 128; p += 40) {
      ctx.fillRect(p, 0, 9, 128);
      ctx.fillRect(0, p, 128, 9);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(pattern, tex);
  return tex;
}

function fabric(color: string, pattern: PatternId, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  const tex = patternTexture(pattern);
  return standard(color, {
    roughness: 0.64,
    side: THREE.DoubleSide,
    ...(tex ? { map: tex } : {}),
    ...opts,
  });
}

/* -------------------------------------------------------------- helpers */

function mesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1],
  rot: [number, number, number] = [0, 0, 0],
) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.scale.set(...scale);
  m.rotation.set(...rot);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function ball(parent: THREE.Object3D, r: number, mat: THREE.Material, pos: [number, number, number], scale: [number, number, number] = [1, 1, 1], seg = 20) {
  return mesh(parent, new THREE.SphereGeometry(r, seg, Math.max(10, seg - 4)), mat, pos, scale);
}

function capsule(parent: THREE.Object3D, r: number, len: number, mat: THREE.Material, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) {
  return mesh(parent, new THREE.CapsuleGeometry(r, len, 6, 14), mat, pos, [1, 1, 1], rot);
}

function cone(parent: THREE.Object3D, r: number, h: number, mat: THREE.Material, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0], scale: [number, number, number] = [1, 1, 1]) {
  return mesh(parent, new THREE.ConeGeometry(r, h, 12, 1), mat, pos, scale, rot);
}

function ring(parent: THREE.Object3D, r: number, tube: number, mat: THREE.Material, pos: [number, number, number], scale: [number, number, number] = [1, 1, 1], arc = Math.PI * 2) {
  return mesh(parent, new THREE.TorusGeometry(r, tube, 8, 28, arc), mat, pos, scale, [Math.PI / 2, 0, 0]);
}

function lathe(parent: THREE.Object3D, points: [number, number][], mat: THREE.Material, z = 0.8, seg = 28) {
  const pts = points.length >= 2 ? points : [[0.2, 2.0], [0.2, 2.4]];
  const geo = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  return mesh(parent, geo, mat, [0, 0, 0], [1, 1, z]);
}

function bow(parent: THREE.Object3D, color: string, pos: [number, number, number], size = 1) {
  const m = standard(color, { roughness: 0.5 });
  const d = shade(color, -0.2);
  const g = new THREE.Group();
  g.position.set(...pos);
  g.scale.setScalar(size);
  mesh(g, new THREE.SphereGeometry(0.055, 12, 10), standard(d), [0, 0, 0.02]);
  cone(g, 0.075, 0.16, m, [-0.09, 0, 0], [0, 0, Math.PI / 2], [1, 1, 0.6]);
  cone(g, 0.075, 0.16, m, [0.09, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 0.6]);
  parent.add(g);
  return g;
}

function starMesh(parent: THREE.Object3D, color: string, pos: [number, number, number], size = 0.05) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? size : size * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: size * 0.25, bevelEnabled: false });
  return mesh(parent, geo, standard(color, { emissive: new THREE.Color(color), emissiveIntensity: 0.2 }), pos);
}

/* ------------------------------------------------------------- геометрия */

function headGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.34, 40, 30);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // сужаем нижнюю часть к подбородку и слегка уплощаем затылок — аниме-профиль
    if (y < 0) {
      const t = Math.min(1, -y / 0.34);
      const f = 1 - 0.42 * Math.pow(t, 1.6);
      pos.setX(i, x * f);
      pos.setZ(i, z * (1 - 0.12 * t) * f);
    } else if (z < 0) {
      pos.setZ(i, z * 0.94);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

const TORSO_PROFILE: [number, number][] = [
  [0.0, 1.52], [0.22, 1.56], [0.30, 1.66], [0.325, 1.82],
  [0.255, 2.06], [0.275, 2.30], [0.315, 2.48], [0.30, 2.60],
  [0.20, 2.69], [0.09, 2.72], [0.0, 2.73],
];

function radiusAt(y: number): number {
  for (let i = 0; i < TORSO_PROFILE.length - 1; i++) {
    const [r1, y1] = TORSO_PROFILE[i], [r2, y2] = TORSO_PROFILE[i + 1];
    if (y >= y1 && y <= y2) return r1 + ((r2 - r1) * (y - y1)) / (y2 - y1 || 1);
  }
  return TORSO_PROFILE[TORSO_PROFILE.length - 1][0];
}

/** Слой одежды чуть шире тела, с интерполяцией по краям (всегда ≥ 2 точек). */
const profileOffset = (d: number, from = 1.52, to = 2.73): [number, number][] => [
  [radiusAt(from) + d, from],
  ...TORSO_PROFILE.filter(([, y]) => y > from && y < to).map(([r, y]) => [r + d, y] as [number, number]),
  [radiusAt(to) + d, to],
];

/* ------------------------------------------------------------ персонаж */

export function buildCharacter(look: Look): THREE.Group {
  const shape = bodyShapeOf(look);
  const skin = look.skin;
  const hair = look.hairColor;
  const hi = look.hairHighlight !== 'none' ? look.hairHighlight : shade(hair, 0.22);
  const bust = BUST_FACTOR[look.bust] || 1;

  const root = new THREE.Group();
  root.name = 'character';
  root.scale.y = HEIGHT_FACTOR[look.height] || 1;

  const all = new THREE.Group();
  all.scale.x = shape.width;
  root.add(all);

  const upper = new THREE.Group(); upper.scale.x = shape.chest * bust;
  const armsG = new THREE.Group(); armsG.scale.x = shape.chest;
  const lower = new THREE.Group(); lower.scale.x = shape.hips;
  const headG = new THREE.Group();
  all.add(upper, armsG, lower, headG);

  const skinMat = standard(skin, { roughness: 0.85 });
  const skinShade = standard(shade(skin, -0.12), { roughness: 0.9 });
  const hairMat = standard(hair, { roughness: 0.52, metalness: 0.06 });
  const hairDark = standard(shade(hair, -0.28), { roughness: 0.6 });
  const hairLight = standard(hi, { roughness: 0.45, transparent: true, opacity: 0.5, depthWrite: false });
  const inkMat = standard(INK, { roughness: 0.5 });
  const whiteMat = standard('#ffffff', { roughness: 0.35 });

  /* ------------------------------------------------------------- ноги */
  const legX = 0.165;
  const pose = look.pose;
  const legTilt = pose === 'shy' ? 0.04 : pose === 'wave' ? -0.03 : 0;
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * legX, 0, 0);
    leg.rotation.z = s * legTilt;
    lower.add(leg);
    capsule(leg, 0.115, 1.16, skinMat, [0, 0.92, 0]);
    ball(leg, 0.115, skinShade, [0, 0.94, 0.06], [0.85, 0.5, 0.35], 14);
    ball(leg, 0.125, skinMat, [0, 0.105, 0.055], [1, 0.62, 1.55], 16);
  }

  /* ------------------------------------------------------------ торс */
  lathe(upper, TORSO_PROFILE, skinMat, 0.78);
  for (const s of [-1, 1]) {
    ball(upper, 0.16, skinMat, [s * 0.30, 2.57, 0], [1.05, 0.8, 0.9]);
    ball(upper, 0.155 * bust, skinMat, [s * 0.145, 2.43, 0.155], [1, 0.88, 0.78]);
  }
  // ключицы и талия — мягкая лепка светом
  mesh(upper, new THREE.TorusGeometry(0.2, 0.012, 6, 20, Math.PI), skinShade, [0, 2.64, 0.1], [1, 0.6, 0.6], [0.3, 0, 0]);

  /* ------------------------------------------------------------- руки */
  const armAngle =
    pose === 'wave' ? 2.35 : pose === 'peace' ? 2.15 : pose === 'shy' ? 0.05 : 0.16;
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.315, 2.58, 0);
    // правая рука поднимается для «машет»/«знак мира», левая чуть в стороне
    const a = s > 0 ? armAngle : (pose === 'shy' ? -0.05 : -0.16);
    pivot.rotation.z = a;
    armsG.add(pivot);
    capsule(pivot, 0.082, 0.72, skinMat, [0, -0.44, 0]);
    ball(pivot, 0.085, skinMat, [0, -0.86, 0], [0.9, 1, 0.75]);
  }

  /* ------------------------------------------------------------- шея */
  mesh(headG, new THREE.CylinderGeometry(0.085, 0.095, 0.24, 16), skinMat, [0, 2.76, 0]);
  ring(headG, 0.086, 0.012, skinShade, [0, 2.68, 0], [1, 0.8, 1]);

  /* ------------------------------------------------------------ голова */
  mesh(headG, headGeometry(), skinMat, [0, 3.07, 0], [1, 1.03, 0.94]);
  for (const s of [-1, 1]) ball(headG, 0.075, skinMat, [s * 0.325, 3.03, -0.015], [0.55, 1, 0.8], 14);
  ball(headG, 0.018, skinShade, [0, 3.0, 0.31], [0.8, 0.6, 0.6], 10);

  /* ------------------------------------------------------------- глаза */
  const eyeStyle = look.eyeStyle;
  const eyeMat = standard(look.eyeColor, { roughness: 0.3, metalness: 0.1 });
  const eyeDark = standard(shade(look.eyeColor, -0.55), { roughness: 0.3 });
  const eyeY = 3.085;
  for (const s of [-1, 1]) {
    const x = s * 0.145;
    if (eyeStyle === 'happy') {
      mesh(headG, new THREE.TorusGeometry(0.085, 0.014, 6, 18, Math.PI), inkMat, [x, eyeY, 0.292], [1, 0.85, 1], [0, 0, Math.PI]);
      continue;
    }
    const sleepy = eyeStyle === 'sleepy' ? 0.62 : 1;
    ball(headG, 1, whiteMat, [x, eyeY, 0.288], [0.087, 0.105 * sleepy, 0.022], 20);
    ball(headG, 1, eyeMat, [x, eyeY - 0.006, 0.306], [0.056, 0.078 * sleepy, 0.02], 20);
    ball(headG, 1, eyeDark, [x, eyeY - 0.008, 0.322], [0.027, 0.05 * sleepy, 0.012], 16);
    ball(headG, 0.022, whiteMat, [x - 0.022, eyeY + 0.03, 0.332], [1, 1, 0.5], 12);
    ball(headG, 0.01, whiteMat, [x + 0.026, eyeY - 0.025, 0.331], [1, 1, 0.5], 10);
    // верхняя линия ресниц
    mesh(headG, new THREE.TorusGeometry(0.09, 0.013, 6, 18, Math.PI), inkMat,
      [x, eyeY + 0.008, 0.325], [1, 0.9 * sleepy, 1]);
    if (eyeStyle === 'sparkle') starMesh(headG, '#ffffff', [x + 0.025, eyeY + 0.025, 0.34], 0.028);
    if (eyeStyle === 'cat') {
      mesh(headG, new THREE.BoxGeometry(0.075, 0.018, 0.014), inkMat,
        [x + s * 0.075, eyeY + 0.06, 0.31], [1, 1, 1], [0, 0, s * 0.6]);
    }
    if (eyeStyle === 'gentle') {
      mesh(headG, new THREE.TorusGeometry(0.09, 0.009, 6, 18, Math.PI), hairDark,
        [x, eyeY + 0.07, 0.30], [1, 0.5, 1], [0.2, 0, 0]);
    }
  }

  /* брови, рот, румянец */
  const browMat = standard(shade(hair, -0.3), { roughness: 0.7 });
  const browY = 3.215;
  for (const s of [-1, 1]) {
    const arched = look.brows === 'arched' ? 0.22 : look.brows === 'soft' ? 0.1 : 0;
    mesh(headG, new THREE.CapsuleGeometry(look.brows === 'thin' ? 0.008 : 0.012, 0.13, 4, 8), browMat,
      [s * 0.145, browY, 0.285], [1, 1, 0.4], [0, 0, Math.PI / 2 + s * arched]);
  }
  const mouthMat = standard('#c9667f', { roughness: 0.5 });
  const mouthY = 2.945;
  if (look.mouth === 'open') {
    ball(headG, 1, mouthMat, [0, mouthY, 0.30], [0.045, 0.038, 0.016], 16);
  } else if (look.mouth === 'oh') {
    ball(headG, 1, mouthMat, [0, mouthY, 0.30], [0.026, 0.036, 0.016], 16);
  } else if (look.mouth === 'cat') {
    for (const s of [-1, 1]) mesh(headG, new THREE.TorusGeometry(0.032, 0.008, 6, 12, Math.PI), mouthMat,
      [s * 0.03, mouthY, 0.30], [1, 0.9, 1], [0, 0, Math.PI]);
  } else if (look.mouth === 'smirk') {
    mesh(headG, new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI), mouthMat,
      [0.012, mouthY, 0.30], [1, 0.6, 1], [0, 0, Math.PI - 0.35]);
  } else {
    const r = look.mouth === 'small' ? 0.03 : 0.05;
    mesh(headG, new THREE.TorusGeometry(r, 0.008, 6, 16, Math.PI), mouthMat,
      [0, mouthY + 0.01, 0.30], [1, 0.75, 1], [0, 0, Math.PI]);
  }
  const blushMat = soft(look.blush === 'bright' ? '#ff6c9a' : '#ff8fb0', look.blush === 'bright' ? 0.6 : 0.36);
  if (look.blush === 'soft' || look.blush === 'bright') {
    for (const s of [-1, 1]) ball(headG, 1, blushMat, [s * 0.225, 2.99, 0.245], [0.075, 0.038, 0.012], 16);
  } else if (look.blush === 'lines') {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      mesh(headG, new THREE.BoxGeometry(0.03, 0.006, 0.008), blushMat,
        [s * (0.19 + i * 0.026), 2.99, 0.255], [1, 1, 1], [0, 0, s * 0.45]);
    }
  } else if (look.blush === 'freckles') {
    const fr = standard('#d98b78');
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ball(headG, 0.008, fr, [s * (0.19 + i * 0.028), 2.99 + (i % 2) * 0.02, 0.262], [1, 1, 0.4], 8);
    }
  }

  /* ------------------------------------------------------------ волосы */
  const hairStyle = look.hairStyle;
  ball(headG, 0.38, hairMat, [0, 3.075, -0.065], [1.06, 1.12, 0.95], 28);
  // объём сзади для длинных причёсок
  if (hairStyle === 'long' || hairStyle === 'wavy') {
    ball(headG, 0.36, hairMat, [0, 2.55, -0.16], [1.25, 1.5, 0.85], 24);
    for (const s of [-1, 1]) {
      capsule(headG, 0.11, 0.9, hairMat, [s * 0.26, 2.45, -0.12], [0, 0, s * 0.08]);
    }
    if (hairStyle === 'wavy') {
      for (const s of [-1, 1]) ball(headG, 0.13, hairMat, [s * 0.29, 2.05, -0.12], [1, 1.1, 0.8], 16);
    }
  } else if (hairStyle === 'bob') {
    ball(headG, 0.4, hairMat, [0, 2.94, -0.055], [1.08, 1.22, 0.95], 26);
    for (const s of [-1, 1]) capsule(headG, 0.09, 0.32, hairMat, [s * 0.32, 2.82, 0.06]);
  } else if (hairStyle === 'twintails') {
    for (const s of [-1, 1]) {
      ball(headG, 0.13, hairDark, [s * 0.4, 3.27, -0.06], [1, 1, 1], 14);
      capsule(headG, 0.13, 0.85, hairMat, [s * 0.5, 2.7, -0.08], [0, 0, s * 0.2]);
      ball(headG, 0.14, hairMat, [s * 0.57, 2.25, -0.08], [1, 1.2, 0.85], 16);
    }
  } else if (hairStyle === 'ponytail') {
    ball(headG, 0.13, hairDark, [0.32, 3.24, -0.16], [1, 1, 1], 14);
    capsule(headG, 0.15, 1.0, hairMat, [0.43, 2.65, -0.22], [0, 0, 0.38]);
    ball(headG, 0.16, hairMat, [0.55, 2.2, -0.24], [1, 1.2, 0.85], 16);
  } else if (hairStyle === 'buns') {
    for (const s of [-1, 1]) ball(headG, 0.19, hairMat, [s * 0.36, 3.32, -0.06], [1, 0.9, 0.95], 20);
  } else if (hairStyle === 'curls') {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      ball(headG, 0.13, hairMat, [Math.cos(a) * 0.37, 3.18 + Math.sin(a * 2) * 0.12, -0.06 + Math.sin(a) * 0.24], [1, 1, 1], 14);
    }
  }

  // чёлка: конические пряди, направленные вниз
  const bangCount = 7;
  for (let i = 0; i < bangCount; i++) {
    const x = -0.27 + (i / (bangCount - 1)) * 0.54;
    const h = 0.3 + 0.07 * Math.cos((i - 3) * 0.7);
    cone(headG, 0.085, h, hairMat, [x, 3.34 - h / 2, 0.305], [Math.PI, 0, (x * 0.22)], [1, 1, 0.62]);
  }
  for (const s of [-1, 1]) {
    cone(headG, 0.095, 0.48, hairMat, [s * 0.315, 3.05, 0.13], [Math.PI, 0, s * 0.12], [1, 1, 0.7]);
  }
  if (look.hairHighlight !== 'none') {
    for (let i = 0; i < 3; i++) {
      capsule(headG, 0.018, 0.3, hairLight, [-0.15 + i * 0.15, 3.28, 0.335], [0.2, 0, 0.12]);
    }
    if (hairStyle === 'long' || hairStyle === 'wavy') {
      for (const s of [-1, 1]) capsule(headG, 0.022, 0.9, hairLight, [s * 0.27, 2.4, -0.29]);
    }
  }

  /* ---------------------------------------------------------- бра */
  const braMat = fabric(look.braColor, look.braPattern, { roughness: 0.55 });
  const braTrim = standard(isDark(look.braColor) ? shade(look.braColor, 0.3) : shade(look.braColor, -0.25));
  const bra = new THREE.Group();
  upper.add(bra);
  if (look.bra === 'sport') {
    lathe(bra, profileOffset(0.035, 2.28, 2.66), braMat, 0.82);
    for (const s of [-1, 1]) mesh(bra, new THREE.CylinderGeometry(0.022, 0.022, 0.26, 8), braMat, [s * 0.19, 2.66, 0.08], [1, 1, 0.6], [0, 0, s * 0.25]);
  } else if (look.bra === 'cami') {
    lathe(bra, profileOffset(0.032, 2.06, 2.57), braMat, 0.82);
    for (const s of [-1, 1]) mesh(bra, new THREE.CylinderGeometry(0.017, 0.017, 0.3, 8), braMat, [s * 0.16, 2.65, 0.1]);
    ring(bra, 0.27, 0.014, braTrim, [0, 2.12, 0], [1, 0.82, 1]);
  } else {
    for (const s of [-1, 1]) {
      if (look.bra === 'bralette') {
        cone(bra, 0.165, 0.2, braMat, [s * 0.15, 2.47, 0.2], [Math.PI / 2, 0, 0], [1, 1, 0.55]);
      } else {
        ball(bra, 0.17, braMat, [s * 0.145, 2.43, 0.16], [1, 0.85, 0.72], 20);
      }
      mesh(bra, new THREE.CylinderGeometry(0.016, 0.016, 0.32, 8), braMat, [s * 0.2, 2.63, 0.06], [1, 1, 0.6], [0, 0, s * 0.3]);
    }
    ring(bra, 0.295, 0.022, braMat, [0, 2.36, 0], [1, 0.82, 1]);
    if (look.bra === 'lace') ring(bra, 0.3, 0.009, braTrim, [0, 2.31, 0], [1, 0.83, 1]);
    if (look.bra === 'bow' || look.bra === 'frilly') bow(bra, look.braColor, [0, 2.48, 0.3], 0.85);
  }

  /* -------------------------------------------------------- трусики */
  const pantyMat = fabric(look.pantyColor, look.pantyPattern, { roughness: 0.6 });
  const pantyTrim = standard(isDark(look.pantyColor) ? shade(look.pantyColor, 0.3) : shade(look.pantyColor, -0.25));
  const pantyTop = look.panty === 'highwaist' ? 2.08 : look.panty === 'shorts' ? 1.95 : 1.92;
  const pantyBottom = look.panty === 'shorts' ? 1.48 : 1.62;
  const pantyProfile: [number, number][] = [
    [0.0, pantyBottom], [0.29, pantyBottom], [0.335, pantyBottom + 0.06],
    [0.335, 1.84], [0.30, pantyTop], [0.0, pantyTop],
  ];
  lathe(lower, pantyProfile, pantyMat, 0.82);
  ring(lower, 0.305, 0.018, pantyTrim, [0, pantyTop - 0.02, 0], [1, 0.82, 1]);
  if (look.panty === 'lace' || look.panty === 'frilly') {
    ring(lower, 0.30, 0.012, pantyMat, [0, pantyBottom + 0.05, 0], [1, 0.83, 1]);
  }
  if (look.panty === 'bow' || look.panty === 'frilly') bow(lower, look.pantyColor, [0, 1.84, 0.27], 0.7);

  /* ----------------------------------------------------------- чулки */
  const st = look.stockings;
  if (st !== 'none') {
    const stMat = st === 'fishnet'
      ? fabric(look.stockingsColor, 'lace', { roughness: 0.5, transparent: true, opacity: 0.55 })
      : fabric(look.stockingsColor, 'none', { roughness: 0.55 });
    const topY = st === 'socks' ? 0.5 : st === 'knee' ? 1.0 : st === 'thigh' ? 1.4 : 1.64;
    const len = Math.max(0.18, topY - 0.24);
    for (const s of [-1, 1]) {
      capsule(lower, 0.122, len, stMat, [s * legX, 0.2 + len / 2, 0]);
      ring(lower, 0.122, 0.014, stMat, [s * legX, topY, 0], [1, 0.9, 0.85]);
    }
    if (st === 'tights' || st === 'fishnet') lathe(lower, [[0, 1.52], [0.32, 1.62], [0.33, 1.8], [0.26, 1.95], [0, 1.95]], stMat, 0.8);
  }

  /* ------------------------------------------------------------- низ */
  const bottom = look.bottom;
  if (bottom !== 'none' && look.dress === 'none') {
    const bMat = fabric(look.bottomColor, look.bottomPattern);
    const bDark = standard(shade(look.bottomColor, -0.18));
    if (bottom === 'jeans' || bottom === 'shorts') {
      const low = bottom === 'jeans' ? 0.28 : 1.42;
      for (const s of [-1, 1]) {
        const h = 1.94 - low;
        capsule(lower, bottom === 'jeans' ? 0.13 : 0.15, Math.max(0.2, h - 0.2), bMat, [s * legX, low + h / 2, 0]);
        ring(lower, 0.14, 0.014, bDark, [s * legX, low + 0.06, 0], [1, 0.9, 0.9]);
      }
      lathe(lower, [[0, 1.55], [0.31, 1.6], [0.335, 1.82], [0.30, 1.98], [0, 1.98]], bMat, 0.82);
    } else {
      const flare = bottom === 'pencil' ? 0.36 : bottom === 'skort' ? 0.44 : bottom === 'frilly' ? 0.55 : 0.5;
      const height = bottom === 'pencil' ? 0.62 : 0.55;
      const cy = 1.98 - height / 2;
      mesh(lower, new THREE.CylinderGeometry(0.29, flare, height, bottom === 'pleated' ? 16 : 28, 1, true), bMat,
        [0, cy, 0], [1, 1, 0.86]);
      mesh(lower, new THREE.CylinderGeometry(0.295, 0.295, 0.11, 24, 1, true), bDark, [0, 1.93, 0], [1, 1, 0.85]);
      if (bottom === 'frilly' || bottom === 'pleated') {
        ring(lower, flare, 0.035, bMat, [0, cy - height / 2, 0], [1, 0.86, 1]);
      }
      if (bottom === 'skort') {
        for (const s of [-1, 1]) capsule(lower, 0.14, 0.22, bMat, [s * legX, 1.5, 0]);
      }
    }
  }

  /* ------------------------------------------------------------ верх */
  const top = look.top;
  const dressOn = look.dress !== 'none';
  const topMat = fabric(look.topColor, look.topPattern);
  if (top !== 'none' && !dressOn) {
    const from = top === 'crop' ? 2.28 : top === 'cami' || top === 'bustier' ? 2.35 : 2.05;
    const to = top === 'cami' || top === 'bustier' ? 2.56 : 2.67;
    lathe(upper, profileOffset(0.075, from, to), topMat, 0.87);
    if (top === 'cami' || top === 'bustier') {
      for (const s of [-1, 1]) mesh(upper, new THREE.CylinderGeometry(0.017, 0.017, 0.24, 8), topMat,
        [s * 0.17, 2.62, 0.11]);
    } else {
      const long = top === 'sweater' || top === 'hoodie' || top === 'shirt';
      for (const s of [-1, 1]) {
        const pivot = armsG.children[s > 0 ? 1 : 0] as THREE.Group | undefined;
        if (!pivot) continue;
        capsule(pivot, 0.098, long ? 0.72 : 0.24, topMat, [0, long ? -0.44 : -0.19, 0]);
      }
    }
    ring(upper, 0.19, 0.02, standard(shade(look.topColor, -0.12)), [0, 2.68, 0], [1, 0.88, 1]);
    if (top === 'hoodie') {
      ball(upper, 0.25, topMat, [0, 2.67, -0.18], [1.1, 0.8, 0.8], 20);
      for (const s of [-1, 1]) mesh(upper, new THREE.CylinderGeometry(0.009, 0.009, 0.32, 8), standard('#ffffff'),
        [s * 0.07, 2.45, 0.27]);
    }
    if (top === 'shirt') {
      cone(upper, 0.13, 0.22, whiteMat, [0, 2.56, 0.24], [Math.PI / 2, 0, 0], [1, 1, 0.35]);
    }
  }

  /* ---------------------------------------------------------- платье */
  if (dressOn) {
    const d = look.dress;
    const dMat = fabric(look.dressColor, look.dressPattern);
    lathe(upper, profileOffset(0.075, d === 'sundress' || d === 'evening' ? 2.35 : 2.08, 2.66), dMat, 0.87);
    if (d === 'sundress' || d === 'evening') {
      for (const s of [-1, 1]) mesh(upper, new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), dMat, [s * 0.17, 2.62, 0.1]);
    }
    const flare = d === 'lolita' ? 0.68 : d === 'evening' ? 0.6 : d === 'hoodiedress' ? 0.44 : 0.5;
    const height = d === 'evening' ? 1.35 : d === 'lolita' ? 0.78 : 0.72;
    mesh(lower, new THREE.CylinderGeometry(0.29, flare, height, 28, 1, true), dMat,
      [0, 1.9 - height / 2 + 0.05, 0], [1, 1, 0.88]);
    if (d === 'lolita' || d === 'sailor') ring(lower, flare, 0.04, dMat, [0, 1.95 - height, 0], [1, 0.88, 1]);
    if (d === 'sailor') {
      cone(upper, 0.2, 0.3, whiteMat, [0, 2.6, 0.2], [Math.PI / 2, 0, 0], [1, 1, 0.3]);
    }
    if (d === 'hoodiedress') {
      for (const s of [-1, 1]) {
        const pivot = armsG.children[s > 0 ? 1 : 0] as THREE.Group | undefined;
        if (pivot) capsule(pivot, 0.1, 0.68, dMat, [0, -0.44, 0]);
      }
      ball(upper, 0.25, dMat, [0, 2.68, -0.18], [1.1, 0.8, 0.8], 20);
    }
  }

  /* ------------------------------------------------------------ обувь */
  const shoeMat = standard(look.shoesColor, { roughness: 0.45 });
  const soleMat = standard(shade(look.shoesColor, -0.28));
  for (const s of [-1, 1]) {
    const x = s * legX;
    const g = new THREE.Group();
    lower.add(g);
    ball(g, 0.135, shoeMat, [x, 0.11, 0.075], [1, 0.68, 1.65], 18);
    ball(g, 0.14, soleMat, [x, 0.045, 0.085], [1.02, 0.3, 1.7], 16);
    if (look.shoes === 'boots') {
      mesh(g, new THREE.CylinderGeometry(0.135, 0.125, 0.45, 16), shoeMat, [x, 0.42, 0], [1, 1, 0.9]);
      ring(g, 0.135, 0.025, soleMat, [x, 0.62, 0], [1, 0.9, 0.9]);
    } else if (look.shoes === 'heels') {
      mesh(g, new THREE.CylinderGeometry(0.035, 0.045, 0.16, 10), soleMat, [x, 0.06, -0.11]);
    } else if (look.shoes === 'platform') {
      ball(g, 0.15, soleMat, [x, 0.06, 0.08], [1.05, 0.45, 1.7], 16);
    } else if (look.shoes === 'sandals') {
      mesh(g, new THREE.BoxGeometry(0.22, 0.025, 0.07), shoeMat, [x, 0.19, 0.13]);
    } else if (look.shoes === 'sneakers') {
      ball(g, 0.03, whiteMat, [x, 0.16, 0.19], [1, 0.5, 1], 10);
    }
  }

  /* ------------------------------------------------------ аксессуары */
  const accMat = standard(look.headAccColor, { roughness: 0.5 });
  if (look.headAcc === 'beret') {
    ball(headG, 0.36, accMat, [0.04, 3.4, -0.03], [1.05, 0.35, 1], 22);
    ball(headG, 0.035, accMat, [0.04, 3.52, -0.03], [1, 1, 1], 10);
  } else if (look.headAcc === 'bow') {
    bow(headG, look.headAccColor, [0.25, 3.35, 0.08], 1.7);
  } else if (look.headAcc === 'cap') {
    mesh(headG, new THREE.SphereGeometry(0.37, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), accMat, [0, 3.3, -0.02], [1, 0.75, 0.95]);
    ball(headG, 0.3, accMat, [0, 3.32, 0.24], [1, 0.08, 0.75], 18);
  } else if (look.headAcc === 'cat') {
    for (const s of [-1, 1]) cone(headG, 0.13, 0.3, accMat, [s * 0.23, 3.44, -0.02], [0, 0, s * 0.2], [1, 1, 0.6]);
  } else if (look.headAcc === 'headphones') {
    mesh(headG, new THREE.TorusGeometry(0.37, 0.035, 8, 24, Math.PI), accMat, [0, 3.14, -0.02], [1, 1, 1], [0, 0, 0]);
    for (const s of [-1, 1]) ball(headG, 0.1, accMat, [s * 0.36, 3.08, -0.02], [0.6, 1.2, 1], 16);
  } else if (look.headAcc === 'flower') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ball(headG, 0.09, accMat, [0.26 + Math.cos(a) * 0.11, 3.35 + Math.sin(a) * 0.11, 0.13], [1, 0.6, 0.5], 12);
    }
    ball(headG, 0.05, standard('#ffe48a'), [0.26, 3.35, 0.18], [1, 1, 0.6], 12);
  } else if (look.headAcc === 'halo') {
    ring(headG, 0.27, 0.025, standard('#ffe48a', { emissive: new THREE.Color('#ffe48a'), emissiveIntensity: 0.3 }), [0, 3.62, -0.02]);
  }

  if (look.faceAcc === 'glasses') {
    for (const s of [-1, 1]) mesh(headG, new THREE.TorusGeometry(0.105, 0.012, 8, 24), inkMat,
      [s * 0.145, eyeY, 0.335], [1, 0.9 * (eyeStyle === 'sleepy' ? 0.7 : 1), 1]);
    mesh(headG, new THREE.BoxGeometry(0.06, 0.012, 0.012), inkMat, [0, eyeY + 0.01, 0.34]);
  } else if (look.faceAcc === 'star') {
    starMesh(headG, '#ffe48a', [-0.235, 3.0, 0.255], 0.05);
  } else if (look.faceAcc === 'bandaid') {
    mesh(headG, new THREE.BoxGeometry(0.13, 0.045, 0.012), standard('#ffc29f'), [0.225, 2.98, 0.26], [1, 1, 1], [0, 0, -0.3]);
  }

  if (look.neckAcc === 'ribbon') bow(headG, '#e7659b', [0, 2.77, 0.13], 1.05);
  else if (look.neckAcc === 'choker') {
    ring(headG, 0.1, 0.025, standard('#3a3545'), [0, 2.78, 0]);
    ball(headG, 0.035, standard('#ffe48a'), [0, 2.78, 0.105], [1, 1, 0.5], 12);
  } else if (look.neckAcc === 'scarf') {
    ring(headG, 0.12, 0.055, standard('#ff9cc3'), [0, 2.76, 0]);
    mesh(headG, new THREE.BoxGeometry(0.1, 0.4, 0.045), standard('#ff9cc3'), [0.1, 2.5, 0.14], [1, 1, 1], [0, 0, 0.12]);
  } else if (look.neckAcc === 'pendant') {
    ring(headG, 0.1, 0.008, standard('#e5b86a'), [0, 2.69, 0.02]);
    starMesh(headG, '#ffe48a', [0, 2.55, 0.22], 0.05);
  }

  /* знак мира / помахать — кисть с двумя пальцами */
  if (pose === 'peace' || pose === 'wave') {
    const pivot = armsG.children[1] as THREE.Group | undefined;
    if (pivot) {
      for (const s of [-1, 1]) {
        if (pose === 'peace') {
          capsule(pivot, 0.022, 0.1, skinMat, [s * 0.035, -0.98, 0], [0, 0, s * 0.25]);
        } else {
          ball(pivot, 0.095, skinMat, [0, -0.92, 0], [1, 1.1, 0.8]);
        }
      }
    }
  }

  /* поворот головы под позу */
  if (pose === 'shy') headG.rotation.y = -0.12;
  if (pose === 'wave') headG.rotation.y = 0.1;

  return root;
}

export function disposeCharacter(root: THREE.Object3D) {
  root.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if (m.material) {
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mat) => mat.dispose());
    }
  });
}

export { V };
