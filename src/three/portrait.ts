import * as THREE from 'three';
import type { Look } from '../types';
import { buildCharacter, disposeCharacter } from './character';
import { createScene, themeOf } from './scene';

/* Один общий offscreen-рендерер на все миниатюры, чтобы не плодить
   WebGL-контексты (в браузере их обычно не больше 16). */
let renderer: THREE.WebGLRenderer | null = null;
let broken = false;
const cache = new Map<string, string>();
const MAX_CACHE = 48;

const KEY_FIELDS: (keyof Look)[] = [
  'name', 'skin', 'body', 'bust', 'height', 'hairStyle', 'hairColor', 'hairHighlight',
  'eyeStyle', 'eyeColor', 'brows', 'mouth', 'blush', 'top', 'topColor', 'bottom',
  'bottomColor', 'dress', 'dressColor', 'bra', 'braColor', 'panty', 'pantyColor',
  'stockings', 'stockingsColor', 'shoes', 'shoesColor', 'headAcc', 'headAccColor',
  'faceAcc', 'neckAcc', 'background', 'pose', 'sparkles',
];

function keyOf(look: Look) {
  return KEY_FIELDS.map((k) => String(look[k])).join('|');
}

export function getPortrait(look: Look): string | null {
  const key = keyOf(look);
  const cached = cache.get(key);
  if (cached) return cached;
  if (broken || typeof document === 'undefined') return null;
  try {
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
      renderer.setPixelRatio(1);
      renderer.setSize(180, 220);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
    }
    const theme = themeOf(look);
    const built = createScene(look, { portrait: true, sparkles: false });
    built.scene.background = new THREE.Color(theme.top);
    const character = buildCharacter(look);
    built.scene.add(character);
    const camera = new THREE.PerspectiveCamera(32, 180 / 220, 0.1, 50);
    camera.position.set(0, 3.05, 2.45);
    camera.lookAt(0, 2.98, 0);
    renderer.render(built.scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    built.scene.remove(character);
    disposeCharacter(character);
    built.dispose();
    cache.set(key, url);
    if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value!);
    return url;
  } catch {
    broken = true;
    return null;
  }
}

export { cache as portraitCache };
