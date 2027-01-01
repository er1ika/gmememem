import { useMemo } from 'react';
import type { Look } from '../types';
import { getPortrait } from '../three/portrait';

/** Миниатюра-портрет, отрисованная тем же 3D-движком (PNG из offscreen WebGL). */
export function Portrait3D({ look, className }: { look: Look; className?: string }) {
  const src = useMemo(() => getPortrait(look), [look]);
  if (!src) return <span className={`portrait-fallback ${className || ''}`}>✦</span>;
  return <img className={className} src={src} alt={`Персонаж ${look.name}`} draggable={false} />;
}
