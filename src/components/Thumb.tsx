import type { PatternId } from '../types';
import { isDark, shade } from '../utils/color';

const BODY_SHAPE_THUMBS: Record<string, { w: number; hx: number; cy: number }> = {
  slim: { w: 20, hx: 13, cy: 31 },
  standard: { w: 24, hx: 16, cy: 31 },
  soft: { w: 29, hx: 21, cy: 30 },
  curvy: { w: 27, hx: 23, cy: 29 },
  sport: { w: 30, hx: 15, cy: 33 },
};

interface ThumbProps {
  kind: string;
  id: string;
  color?: string;
  pattern?: PatternId;
  size?: number;
}

export function Thumb({ kind, id, color = '#ffd2e2', pattern = 'none', size = 64 }: ThumbProps) {
  const c = color;
  const dark = shade(c, -0.22);
  const line = isDark(c) ? shade(c, 0.4) : shade(c, -0.38);
  const hairC = c;
  const hairDark = shade(c, -0.28);
  const patId = `th-${kind}-${id}-${c.replace('#', '')}-${pattern}`;

  const patOverlay = (d: string) =>
    pattern !== 'none' ? <path d={d} fill={`url(#${patId})`} opacity="0.65" /> : null;

  const eye = (cx: number) => {
    if (id === 'wink') return <g><path d={`M44 42 Q52 34 60 42`} fill="none" stroke="#4a3b52" strokeWidth="2.4" strokeLinecap="round" />{eye(28)}</g>;
    if (id === 'happy') return <path d={`M${cx - 8} 44 Q${cx} 34 ${cx + 8} 44`} fill="none" stroke="#4a3b52" strokeWidth="2.4" strokeLinecap="round" />;
    const ry = id === 'sleepy' ? 6 : 9;
    return (
      <g>
        <ellipse cx={cx} cy="42" rx="8" ry={ry} fill="#fff" stroke="#4a3b52" strokeWidth="1" />
        <ellipse cx={cx} cy="43" rx="5.5" ry={ry - 1.5} fill={c} />
        <ellipse cx={cx} cy="43" rx="2.5" ry={ry - 3} fill="#2a1d38" />
        <circle cx={cx - 2} cy="39" r="2" fill="#fff" />
        <path d={`M${cx - 9} 38 Q${cx} 30 ${cx + 9} 38`} fill="none" stroke="#4a3b52" strokeWidth="2.2" strokeLinecap="round" />
        {id === 'sparkle' && <path d={`M${cx + 3} 37 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1 Z`} fill="#fff" />}
        {id === 'cat' && <path d={`M${cx - 9} 37 Q${cx} 30 ${cx + 10} 34 L${cx + 13} 31`} fill="none" stroke="#4a3b52" strokeWidth="2.4" strokeLinecap="round" />}
      </g>
    );
  };

  const body = () => {
    switch (kind) {
      case 'hair': {
        const long = id === 'long' || id === 'wavy' || id === 'twintails' || id === 'ponytail';
        const short = id === 'bob' || id === 'pixie' || id === 'buns';
        return (
          <g>
            {id === 'twintails' && (
              <>
                <path d="M24 26 C12 30 10 52 16 66 Q22 68 24 62 Q22 46 26 32 Z" fill={hairC} stroke={hairDark} strokeWidth="1.4" />
                <path d="M56 26 C68 30 70 52 64 66 Q58 68 56 62 Q58 46 54 32 Z" fill={hairC} stroke={hairDark} strokeWidth="1.4" />
              </>
            )}
            {id === 'ponytail' && <path d="M52 18 C68 16 72 34 68 54 Q62 64 58 56 Q62 38 54 26 Z" fill={hairC} stroke={hairDark} strokeWidth="1.4" />}
            {id === 'buns' && <><circle cx="21" cy="22" r="11" fill={hairC} stroke={hairDark} strokeWidth="1.4" /><circle cx="59" cy="22" r="11" fill={hairC} stroke={hairDark} strokeWidth="1.4" /></>}
            <path
              d={long ? 'M40 12 C56 12 64 22 63 36 C66 50 66 62 62 70 Q54 72 52 66 Q46 72 40 66 Q34 72 28 66 Q26 72 18 70 C14 62 14 50 17 36 C16 22 24 12 40 12 Z'
                : short ? 'M40 12 C56 12 64 22 63 36 C65 46 62 54 56 56 Q40 60 24 56 C18 54 15 46 17 36 C16 22 24 12 40 12 Z'
                  : 'M40 12 C56 12 64 22 63 36 C64 48 60 56 54 58 Q40 62 26 58 C20 56 16 48 17 36 C16 22 24 12 40 12 Z'}
              fill={hairC}
              stroke={hairDark}
              strokeWidth="1.4"
            />
            <path d="M40 14 C54 14 62 22 61 34 Q54 24 48 28 Q44 34 40 36 Q36 34 32 28 Q26 24 19 34 C18 22 26 14 40 14 Z" fill={hairC} stroke={hairDark} strokeWidth="1.2" />
            <path d="M26 44 Q40 52 54 44" fill="none" stroke="#ffe2d2" strokeWidth="1.6" opacity="0.85" />
            <circle cx="33" cy="45" r="1.6" fill="#4a3b52" /><circle cx="47" cy="45" r="1.6" fill="#4a3b52" />
          </g>
        );
      }
      case 'eyes':
        return <g>{eye(28)}{eye(52)}</g>;
      case 'brows':
        return (
          <g stroke={c} strokeWidth="2.2" fill="none" strokeLinecap="round">
            <path d={id === 'straight' ? 'M19 40 H35' : id === 'arched' ? 'M19 42 Q27 31 35 39' : id === 'thin' ? 'M19 40 Q27 36 35 40' : 'M19 41 Q27 36 35 40'} />
            <path d={id === 'straight' ? 'M45 40 H61' : id === 'arched' ? 'M45 39 Q53 31 61 42' : id === 'thin' ? 'M45 40 Q53 36 61 40' : 'M45 40 Q53 36 61 41'} />
          </g>
        );
      case 'mouth':
        return (
          <g>
            <circle cx="28" cy="46" r="1.6" fill="#4a3b52" /><circle cx="52" cy="46" r="1.6" fill="#4a3b52" />
            {id === 'open' ? <path d="M34 52 Q40 64 46 52 Z" fill="#e06b86" stroke="#4a3b52" strokeWidth="1.4" />
              : id === 'small' ? <path d="M37 54 Q40 57 43 54" fill="none" stroke="#b45d6d" strokeWidth="1.8" strokeLinecap="round" />
                : id === 'cat' ? <path d="M33 52 Q36 58 40 54 Q44 58 47 52" fill="none" stroke="#b45d6d" strokeWidth="1.8" strokeLinecap="round" />
                  : id === 'oh' ? <ellipse cx="40" cy="54" rx="3.5" ry="4.5" fill="#e06b86" stroke="#4a3b52" strokeWidth="1.2" />
                    : id === 'smirk' ? <path d="M34 55 Q41 58 47 51" fill="none" stroke="#b45d6d" strokeWidth="1.8" strokeLinecap="round" />
                      : <path d="M33 52 Q40 60 47 52" fill="none" stroke="#b45d6d" strokeWidth="1.8" strokeLinecap="round" />}
          </g>
        );
      case 'blush':
        return (
          <g>
            <circle cx="28" cy="46" r="1.4" fill="#4a3b52" /><circle cx="52" cy="46" r="1.4" fill="#4a3b52" />
            <path d="M37 54 Q40 56 43 54" fill="none" stroke="#b45d6d" strokeWidth="1.5" strokeLinecap="round" />
            {id === 'soft' && <><ellipse cx="23" cy="52" rx="8" ry="4" fill="#ff8fb0" opacity="0.4" /><ellipse cx="57" cy="52" rx="8" ry="4" fill="#ff8fb0" opacity="0.4" /></>}
            {id === 'bright' && <><ellipse cx="23" cy="52" rx="9" ry="5" fill="#ff6c9a" opacity="0.7" /><ellipse cx="57" cy="52" rx="9" ry="5" fill="#ff6c9a" opacity="0.7" /></>}
            {id === 'lines' && <g stroke="#f28da7" strokeWidth="1.8" strokeLinecap="round"><path d="M18 54 l3 -6 M23 54 l3 -6 M54 54 l3 -6 M59 54 l3 -6" /></g>}
            {id === 'freckles' && <g fill="#d98b78"><circle cx="21" cy="51" r="1.2" /><circle cx="25" cy="54" r="1.2" /><circle cx="55" cy="51" r="1.2" /><circle cx="59" cy="54" r="1.2" /></g>}
            {id === 'none' && <text x="40" y="70" textAnchor="middle" fontSize="9" fill="#b6a8c0">—</text>}
          </g>
        );
      case 'top': {
        if (id === 'none') return <path d="M40 22 L40 58 M28 40 L52 40" stroke="#d6c9dc" strokeWidth="2.4" strokeLinecap="round" />;
        const d = id === 'cami'
          ? 'M30 20 L31 30 Q40 34 49 30 L50 20 M30 30 L50 30 L52 60 Q40 64 28 60 Z'
          : id === 'bustier'
            ? 'M30 20 L30 30 Q40 34 50 30 L50 20 L52 58 Q40 62 28 58 Z'
            : 'M30 20 Q35 16 40 20 Q45 16 50 20 L62 28 L56 38 L51 34 L52 60 Q40 64 28 60 L29 34 L24 38 L18 28 Z';
        return <g><path d={d} fill={c} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />{patOverlay(d)}</g>;
      }
      case 'bottom': {
        if (id === 'none') return <path d="M40 22 L40 58 M28 40 L52 40" stroke="#d6c9dc" strokeWidth="2.4" strokeLinecap="round" />;
        const d = id === 'pleated' ? 'M27 20 L53 20 L66 60 Q40 66 14 60 Z'
          : id === 'pencil' ? 'M27 20 L53 20 L58 62 Q40 66 22 62 Z'
            : id === 'jeans' ? 'M27 20 L53 20 L56 66 L44 66 L40 38 L36 66 L24 66 Z'
              : id === 'shorts' ? 'M27 20 L53 20 L56 52 Q48 56 41 54 L40 42 L39 54 Q32 56 24 52 Z'
                : id === 'skort' ? 'M27 20 L53 20 L61 56 Q40 62 19 56 Z'
                  : 'M27 20 L53 20 L62 54 Q56 58 51 56 Q46 62 40 58 Q34 62 29 56 Q24 58 18 54 Z';
        return (
          <g>
            <path d="M27 18 Q40 22 53 18 L53 24 Q40 28 27 24 Z" fill={c} stroke={dark} strokeWidth="1.3" />
            <path d={d} fill={c} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
            {patOverlay(d)}
            {(id === 'pleated' || id === 'pencil') && <path d="M40 24 L40 62 M32 24 L26 60 M48 24 L54 60" stroke={dark} strokeWidth="1" opacity="0.45" />}
          </g>
        );
      }
      case 'dress': {
        if (id === 'none') return <path d="M40 22 L40 58 M28 40 L52 40" stroke="#d6c9dc" strokeWidth="2.4" strokeLinecap="round" />;
        if (id === 'bunny') return <g>
          <path d="M32 14 L26 4 Q32 2 34 14 Z M48 14 L54 4 Q48 2 46 14 Z" fill={dark} stroke={dark} strokeWidth="1.2" />
          <path d="M30 18 Q40 24 50 18 L54 42 Q40 48 26 42 Z" fill={c} stroke={dark} strokeWidth="1.6" />
          <path d="M28 18 L40 30 L52 18" fill="none" stroke="#f5f3f0" strokeWidth="3" />
          <path d="M40 30 l-5 8 5 2 5 -2 Z" fill="#f5f3f0" />
        </g>;
        const d = id === 'evening' ? 'M30 24 Q40 30 50 24 L52 46 Q60 58 63 68 Q40 72 17 68 Q20 58 28 46 Z'
          : id === 'hoodiedress' ? 'M28 20 Q40 16 52 20 L54 44 L60 62 Q40 67 20 62 L26 44 Z'
            : id === 'lolita' ? 'M28 20 L52 20 L54 40 L64 58 Q58 62 52 59 Q46 65 40 61 Q34 65 28 59 Q22 62 16 58 L26 40 Z'
              : id === 'sailor' ? 'M28 20 L52 20 L54 40 L62 60 Q40 66 18 60 L26 40 Z'
                : 'M30 16 L30 26 Q40 30 50 26 L50 16 M28 28 L52 28 L64 64 Q40 70 16 64 Z';
        return <g><path d={d} fill={c} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />{patOverlay(d)}{id === 'sailor' && <path d="M30 18 L40 30 L50 18 L56 24 L46 34 L40 30 L34 34 L24 24 Z" fill="#fff" stroke={dark} strokeWidth="1.2" />}</g>;
      }
      case 'bra': {
        const d = id === 'sport' ? 'M24 28 Q40 38 56 28 L56 52 Q40 58 24 52 Z'
          : id === 'cami' ? 'M28 18 L28 30 Q40 36 52 30 L52 18 M26 30 L54 30 L55 64 Q40 68 25 64 Z'
            : id === 'bralette' ? 'M24 28 Q32 26 40 46 L24 50 Z M56 28 Q48 26 40 46 L56 50 Z'
              : 'M24 28 Q31 24 39 34 L39 46 Q30 50 24 44 Z M56 28 Q49 24 41 34 L41 46 Q50 50 56 44 Z M24 44 Q40 50 56 44 L56 52 Q40 58 24 52 Z';
        return (
          <g>
            {id !== 'sport' && <path d="M28 16 L28 28 M52 16 L52 28" stroke={c} strokeWidth="2.4" strokeLinecap="round" />}
            <path d={d} fill={c} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
            {patOverlay(d)}
            {(id === 'lace' || id === 'classic') && <path d="M24 52 Q40 58 56 52" fill="none" stroke={line} strokeWidth="1.5" strokeDasharray="3 2" />}
            {(id === 'bow' || id === 'frilly') && <path d="M40 40 Q32 33 31 40 Q32 47 40 41 Q48 33 49 40 Q48 47 40 41 Z" fill={c} stroke={dark} strokeWidth="1.2" />}
          </g>
        );
      }
      case 'panty': {
        const d = id === 'shorts' ? 'M24 24 Q40 28 56 24 L58 58 Q48 62 41 59 L40 47 L39 59 Q32 62 22 58 Z'
          : id === 'highwaist' ? 'M24 16 Q40 20 56 16 L58 48 Q52 60 45 60 Q40 56 40 52 Q40 56 35 60 Q28 60 22 48 Z'
            : 'M24 24 Q40 28 56 24 L58 46 Q53 58 45 60 Q40 59 40 52 Q40 59 35 60 Q27 58 22 46 Z';
        return (
          <g>
            <path d={d} fill={c} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
            {patOverlay(d)}
            <path d={`M24 ${id === 'highwaist' ? 16 : 24} Q40 ${id === 'highwaist' ? 20 : 28} 56 ${id === 'highwaist' ? 16 : 24}`} fill="none" stroke={line} strokeWidth="2" />
            {(id === 'bow' || id === 'frilly') && <path d="M40 32 Q32 25 31 32 Q32 39 40 33 Q48 25 49 32 Q48 39 40 33 Z" fill={c} stroke={dark} strokeWidth="1.2" />}
            {id === 'lace' && <path d="M24 44 Q32 56 40 52 Q48 56 56 44" fill="none" stroke={line} strokeWidth="1.5" strokeDasharray="3 2" />}
          </g>
        );
      }
      case 'shape': {
        const shape = BODY_SHAPE_THUMBS[id] || BODY_SHAPE_THUMBS.standard;
        const w = shape.w, hx = shape.hx, cy = shape.cy;
        const d = `M${40 - w * 0.34} 18 Q40 14 ${40 + w * 0.34} 18 L${40 + w * 0.42} 28 Q${40 + hx} 32 ${40 + hx} 40 L${40 + hx * 0.92} 66 L${40 + 3} 66 L40 44 L${40 - 3} 66 L${40 - hx * 0.92} 66 L${40 - hx} 40 Q${40 - hx} ${cy} ${40 - w * 0.42} 28 Z`;
        return (
          <g>
            <rect x="12" y="10" width="56" height="60" rx="12" fill="#fff5fa" />
            <path d={d} fill={c} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
            <path d={`M${40 - w * 0.34} 18 Q40 24 ${40 + w * 0.34} 18`} fill="none" stroke={dark} strokeWidth="1.2" />
            <path d={`M${40 - 3} 66 L${40 - 3} 70 M${40 + 3} 66 L${40 + 3} 70`} stroke={dark} strokeWidth="2" />
          </g>
        );
      }
      case 'bust': {
        const r = id === 'large' ? 12 : id === 'small' ? 7 : 9.5;
        return (
          <g>
            <path d="M18 24 Q40 30 62 24 L60 62 Q40 68 20 62 Z" fill="#ffe6f1" stroke={dark} strokeWidth="1.4" />
            <circle cx={40 - r * 0.9} cy={40 - r * 0.25} r={r} fill={c} stroke={dark} strokeWidth="1.6" />
            <circle cx={40 + r * 0.9} cy={40 - r * 0.25} r={r} fill={c} stroke={dark} strokeWidth="1.6" />
            <path d={`M${40 - r * 0.9} ${40 + r * 0.6} Q40 ${46 + r * 0.4} ${40 + r * 0.9} ${40 + r * 0.6}`} fill="none" stroke={dark} strokeWidth="1.3" />
          </g>
        );
      }
      case 'height': {
        const hh = id === 'tall' ? 1 : id === 'mini' ? 0.72 : 0.86;
        const top = 66 - 48 * hh;
        return (
          <g>
            <rect x="12" y="10" width="56" height="60" rx="12" fill="#fff5fa" />
            <path d="M14 66 H66" stroke={dark} strokeWidth="1.6" />
            {[1, 0.75, 0.5, 0.25].map((f) => (
              <path key={f} d={`M58 ${66 - 48 * f} h8`} stroke="#d6bfd9" strokeWidth="1" />
            ))}
            <circle cx="40" cy={top + 7} r="7" fill={c} stroke={dark} strokeWidth="1.4" />
            <path d={`M${34} ${top + 15} Q40 ${top + 19} ${46} ${top + 15} L${48} ${top + 48 * hh * 0.7} Q40 ${top + 48 * hh * 0.7 + 4} ${32} ${top + 48 * hh * 0.7} Z`} fill={c} stroke={dark} strokeWidth="1.4" />
            <path d={`M36 ${66} V${top + 48 * hh * 0.7} M44 ${66} V${top + 48 * hh * 0.7}`} stroke={dark} strokeWidth="2" />
          </g>
        );
      }
      case 'stockings': {
        if (id === 'none') return <path d="M40 22 L40 58 M28 40 L52 40" stroke="#d6c9dc" strokeWidth="2.4" strokeLinecap="round" />;
        const top = id === 'socks' ? 50 : id === 'knee' ? 38 : id === 'thigh' ? 26 : 18;
        return (
          <g>
            <path d="M28 16 L36 16 L36 58 L26 58 Z M44 16 L52 16 L54 58 L44 58 Z" fill="#ffe2d2" stroke="#c98d80" strokeWidth="1.2" />
            <path d={`M28 ${top} L36 ${top} L36 60 L26 60 Z M44 ${top} L52 ${top} L54 60 L44 60 Z`} fill={c} opacity={id === 'fishnet' ? 0.35 : 1} stroke={dark} strokeWidth="1.2" />
            {id === 'fishnet' && <path d={`M28 ${top} L36 60 M36 ${top} L28 60 M44 ${top} L54 60 M52 ${top} L44 60`} stroke="#4a3b52" strokeWidth="0.9" opacity="0.5" />}
          </g>
        );
      }
      case 'shoes': {
        const d = id === 'boots' ? 'M18 18 L32 18 L34 50 L42 56 L12 56 L12 50 Z'
          : id === 'heels' ? 'M16 40 Q26 34 34 42 L36 52 Q30 56 14 54 Z M32 54 L35 64 L31 64 Z'
            : id === 'sandals' ? 'M14 48 Q26 44 36 48 L36 56 L14 56 Z M18 40 Q26 34 32 40'
              : 'M16 34 Q26 30 34 38 L36 52 Q36 56 14 56 L12 50 Z';
        return <g transform="translate(8 0)"><path d={d} fill={c} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" /><path d="M12 52 L36 52" stroke={line} strokeWidth="2" /></g>;
      }
      case 'headAcc': {
        if (id === 'none') return <path d="M40 22 L40 58 M28 40 L52 40" stroke="#d6c9dc" strokeWidth="2.4" strokeLinecap="round" />;
        if (id === 'beret') return <g transform="rotate(-10 40 40)"><path d="M16 44 Q20 22 40 22 Q60 22 64 44 Q40 54 16 44 Z" fill={c} stroke={dark} strokeWidth="1.6" /><circle cx="40" cy="20" r="3" fill={dark} /></g>;
        if (id === 'bow') return <path d="M40 40 Q18 24 16 40 Q18 56 40 42 Q62 24 64 40 Q62 56 40 42 Z" fill={c} stroke={dark} strokeWidth="1.6" />;
        if (id === 'cap') return <g><path d="M18 44 Q20 22 40 22 Q60 22 62 44 Z" fill={c} stroke={dark} strokeWidth="1.6" /><path d="M18 44 Q40 38 68 48 Q58 56 40 48 Z" fill={shade(c, -0.1)} stroke={dark} strokeWidth="1.4" /></g>;
        if (id === 'cat') return <g><path d="M18 48 L14 20 L36 40 Z M62 48 L66 20 L44 40 Z" fill={c} stroke={dark} strokeWidth="1.6" /></g>;
        if (id === 'bunny') return <g><path d="M28 52 Q22 24 30 8 Q38 18 36 52 Z M52 52 Q58 24 50 8 Q42 18 44 52 Z" fill={c} stroke={dark} strokeWidth="1.6" /><path d="M31 46 Q28 24 31 14 Q34 24 33 46 Z M49 46 Q52 24 49 14 Q46 24 47 46 Z" fill="#f3dfe8" /></g>;
        if (id === 'headphones') return <g><path d="M18 50 Q18 20 40 20 Q62 20 62 50" fill="none" stroke={dark} strokeWidth="5" /><rect x="12" y="40" width="12" height="22" rx="5" fill={c} stroke={dark} strokeWidth="1.4" /><rect x="56" y="40" width="12" height="22" rx="5" fill={c} stroke={dark} strokeWidth="1.4" /></g>;
        if (id === 'flower') return <g>{[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="40" cy="28" rx="7" ry="12" transform={`rotate(${a} 40 40)`} fill={c} stroke={dark} strokeWidth="1" />)}<circle cx="40" cy="40" r="6" fill="#ffe48a" /></g>;
        return <ellipse cx="40" cy="34" rx="26" ry="7" fill="none" stroke="#ffe48a" strokeWidth="4" />;
      }
      case 'faceAcc': {
        if (id === 'none') return <path d="M40 22 L40 58 M28 40 L52 40" stroke="#d6c9dc" strokeWidth="2.4" strokeLinecap="round" />;
        if (id === 'glasses') return <g fill="none" stroke="#4a3b52" strokeWidth="2"><circle cx="27" cy="40" r="11" /><circle cx="53" cy="40" r="11" /><path d="M38 39 Q40 37 42 39" /></g>;
        if (id === 'star') return <path d="M40 18 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4 Z" fill="#ffe48a" stroke="#d4a247" strokeWidth="1.4" />;
        if (id === 'eyepatch') return <g><path d="M14 26 L68 42" stroke="#26222d" strokeWidth="3" /><path d="M44 32 Q58 28 60 42 Q54 52 44 46 Z" fill="#26222d" stroke="#111" strokeWidth="1.4" /><circle cx="50" cy="38" r="1" fill="#9e98ab" /><circle cx="54" cy="40" r="1" fill="#9e98ab" /><circle cx="26" cy="40" r="7" fill="#fff" stroke="#4a3b52" strokeWidth="1.4" /><circle cx="26" cy="40" r="4" fill="#5b4150" /></g>;
        return <rect x="24" y="34" width="32" height="12" rx="4" transform="rotate(-12 40 40)" fill="#ffc29f" stroke="#d99878" strokeWidth="1.4" />;
      }
      case 'neckAcc': {
        if (id === 'none') return <path d="M40 22 L40 58 M28 40 L52 40" stroke="#d6c9dc" strokeWidth="2.4" strokeLinecap="round" />;
        if (id === 'ribbon') return <path d="M40 40 Q20 26 18 40 Q20 54 40 42 Q60 26 62 40 Q60 54 40 42 Z" fill="#e7659b" stroke="#b84a7a" strokeWidth="1.4" />;
        if (id === 'choker') return <g><rect x="20" y="32" width="40" height="12" rx="4" fill="#3a3545" /><circle cx="40" cy="42" r="3.5" fill="#ffe48a" /></g>;
        if (id === 'scarf') return <g><path d="M20 26 Q40 36 60 26 L62 42 Q40 52 18 42 Z" fill="#ff9cc3" stroke="#d977a2" strokeWidth="1.4" /><path d="M46 44 L58 44 L62 64 L50 64 Z" fill="#ff9cc3" stroke="#d977a2" strokeWidth="1.4" /></g>;
        return <g><path d="M22 24 Q40 52 58 24" fill="none" stroke="#e5b86a" strokeWidth="2" /><path d="M40 42 l6 8 -6 8 -6 -8 Z" fill="#ffe48a" stroke="#d4a247" strokeWidth="1.2" /></g>;
      }
      case 'pose': {
        const up = id === 'handsUp' || id === 'jump' || id === 'twirl';
        const arm = up ? 'M56 34 L64 10' : id === 'wave' ? 'M56 34 L68 16' : id === 'peace' ? 'M56 34 L68 22' : id === 'shy' ? 'M56 34 L48 48' : 'M56 34 L60 54';
        const armL = up ? 'M24 34 L16 10' : id === 'shy' ? 'M24 34 L32 48' : id === 'point' || id === 'twirl' ? 'M24 34 L14 40' : 'M24 34 L20 54';
        return (
          <g>
            <circle cx="40" cy="22" r="10" fill="#ffe2d2" stroke="#c98d80" strokeWidth="1.3" />
            <path d="M30 16 Q40 8 50 16" fill={c} stroke={shade(c, -0.25)} strokeWidth="1.3" />
            <path d="M30 34 L50 34 L52 50 L28 50 Z" fill="#ffd2e2" stroke="#d9aac0" strokeWidth="1.3" />
            <path d={arm} stroke="#ffe2d2" strokeWidth="5" strokeLinecap="round" />
            <path d={armL} stroke="#ffe2d2" strokeWidth="5" strokeLinecap="round" />
            <path d="M34 50 L32 66 M46 50 L48 66" stroke="#ffe2d2" strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      }
      case 'sparkles':
        return <g><path d="M40 12 l4 12 12 4 -12 4 -4 12 -4 -12 -12 -4 12 -4 Z" fill="#ffe48a" stroke="#d4a247" strokeWidth="1.2" /><circle cx="60" cy="54" r="3" fill="#ff9cc3" /><circle cx="20" cy="52" r="2.5" fill="#a985e6" /></g>;
      case 'pattern':
        return <g><rect x="14" y="14" width="52" height="52" rx="10" fill={c} stroke={dark} strokeWidth="1.4" /><rect x="14" y="14" width="52" height="52" rx="10" fill={`url(#${patId})`} /></g>;
      case 'set': {
        const b = 'M22 18 Q30 14 39 24 L39 36 Q30 40 22 34 Z M58 18 Q50 14 41 24 L41 36 Q50 40 58 34 Z';
        const p = 'M22 46 Q40 50 58 46 L59 60 Q51 68 44 66 L40 60 Q36 66 29 66 Q21 68 21 60 Z';
        return <g><path d={b} fill={c} stroke={dark} strokeWidth="1.5" /><path d={p} fill={c} stroke={dark} strokeWidth="1.5" /><path d={b + ' ' + p} fill={`url(#${patId})`} opacity="0.6" /></g>;
      }
      case 'background': {
        const bg: Record<string, string> = {
          sakura: '#ffd9eb', candy: '#f6d9ff', lavender: '#e3d6ff', mint: '#d6f6e8',
          night: '#4b3e80', beach: '#c9edff', room: '#ffe9d9', studio: '#f0eaff',
          black: '#0a0a0a', mono: '#dcdcdc',
        };
        return (
          <g>
            <rect x="12" y="12" width="56" height="56" rx="12" fill={bg[id] || '#ffe8f3'} />
            <circle cx="48" cy="28" r="9" fill="#fff" opacity="0.7" />
            <path d="M12 54 Q28 46 40 54 T68 54 L68 68 L12 68 Z" fill="#fff" opacity="0.5" />
            {id === 'mono' && <g stroke="#111" opacity="0.5"><path d="M20 12 V68 M28 12 V68 M44 12 V68 M58 12 V68" strokeWidth="2" /><path d="M34 12 V68" strokeWidth="5" /></g>}
            {id === 'black' && <circle cx="40" cy="38" r="14" fill="#fff" opacity="0.16" />}
            {id === 'night' && <path d="M25 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#fff4cf" />}
          </g>
        );
      }
      default:
        return <circle cx="40" cy="40" r="20" fill={c} stroke={dark} strokeWidth="1.6" />;
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id={patId} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="7" cy="7" r="2.2" fill={line} opacity="0.55" />
          {pattern === 'stripes' && <path d="M0 4 H14 M0 11 H14" stroke={line} strokeWidth="2" opacity="0.5" />}
          {pattern === 'hearts' && <path d="M7 11 C3 8 3 4 5 4 C6 4 7 5 7 6 C7 5 8 4 9 4 C11 4 11 8 7 11 Z" fill={line} opacity="0.6" />}
          {pattern === 'stars' && <path d="M7 2 l1.5 3.5 3.5 .5 -3 2 .8 3.5 -2.8 -2 -2.8 2 .8 -3.5 -3 -2 3.5 -.5 Z" fill={line} opacity="0.6" />}
          {pattern === 'lace' && <circle cx="7" cy="7" r="4" fill="none" stroke={line} strokeWidth="1" opacity="0.6" />}
          {pattern === 'plaid' && <path d="M0 5 H14 M5 0 V14" stroke={line} strokeWidth="2" opacity="0.5" />}
        </pattern>
      </defs>
      {body()}
    </svg>
  );
}
