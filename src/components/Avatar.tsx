import { useId } from 'react';
import type { Look, PatternId } from '../types';
import { bodyShapeOf, BUST_FACTOR, HEIGHT_FACTOR } from '../data/catalog';
import { isDark, shade } from '../utils/color';

interface AvatarProps {
  look: Look;
  className?: string;
  withBackground?: boolean;
  svgRef?: React.Ref<SVGSVGElement>;
  portrait?: boolean;
}

const colorKey = (c: string) => c.replace('#', '');
const LINE = '#4a3b52';
const SKIN_LINE = '#c98d80';

function PatternDefs({
  entries,
  uid,
}: {
  entries: { key: string; color: string; pattern: PatternId }[];
  uid: string;
}) {
  return (
    <>
      {entries.map(({ key, color, pattern }) => {
        if (pattern === 'none') return null;
        const ink = isDark(color) ? shade(color, 0.28) : shade(color, -0.24);
        const soft = isDark(color) ? shade(color, 0.14) : shade(color, -0.12);
        return (
          <pattern
            key={key}
            id={`${uid}-${key}`}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            {pattern === 'dots' && <circle cx="10" cy="10" r="3.2" fill={ink} opacity="0.65" />}
            {pattern === 'stripes' && (
              <path d="M0 4 L20 4 M0 14 L20 14" stroke={ink} strokeWidth="3" opacity="0.55" />
            )}
            {pattern === 'hearts' && (
              <path
                d="M10 13 C4 9 5 4 8 4 C9.5 4 10 5.5 10 6 C10 5.5 10.5 4 12 4 C15 4 16 9 10 13 Z"
                fill={ink}
                opacity="0.65"
              />
            )}
            {pattern === 'stars' && (
              <path
                d="M10 2 L11.8 7.5 L17.5 7.5 L12.9 10.8 L14.6 16.3 L10 12.9 L5.4 16.3 L7.1 10.8 L2.5 7.5 L8.2 7.5 Z"
                fill={ink}
                opacity="0.6"
              />
            )}
            {pattern === 'lace' && (
              <>
                <circle cx="5" cy="5" r="3" fill="none" stroke={soft} strokeWidth="1.2" />
                <circle cx="15" cy="15" r="3" fill="none" stroke={soft} strokeWidth="1.2" />
                <path d="M10 10 l2 2 -2 2 -2 -2 Z" fill={soft} opacity="0.7" />
              </>
            )}
            {pattern === 'plaid' && (
              <>
                <path d="M0 5 H20 M0 15 H20 M5 0 V20 M15 0 V20" stroke={ink} strokeWidth="2" opacity="0.45" />
                <path d="M0 10 H20 M10 0 V20" stroke={soft} strokeWidth="1" opacity="0.6" />
              </>
            )}
          </pattern>
        );
      })}
    </>
  );
}

function Background({ id, uid }: { id: string; uid: string }) {
  const schemes: Record<string, [string, string, string]> = {
    sakura: ['#ffe8f3', '#fff5fa', '#ffc9e3'],
    candy: ['#ffd9ec', '#e8dcff', '#fff0d4'],
    lavender: ['#e6dcff', '#f6f0ff', '#d4c6ff'],
    mint: ['#dff8ee', '#f2fff9', '#bcebd9'],
    night: ['#393163', '#6c599f', '#b39ad9'],
    beach: ['#ccefff', '#fff4d8', '#9fdcf2'],
    room: ['#fff0e0', '#ffe3ee', '#f7d7c4'],
    studio: ['#f5f1ff', '#ffffff', '#e4dcfa'],
  };
  const [c1, c2, c3] = schemes[id] || schemes.sakura;
  const dark = id === 'night';

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="60%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="360" height="620" fill={`url(#${uid}-bg)`} />
      <circle cx="180" cy="270" r="180" fill={`url(#${uid}-glow)`} />

      {id === 'sakura' && (
        <>
          <circle cx="44" cy="80" r="48" fill="#ffd1e6" opacity="0.65" />
          <circle cx="320" cy="130" r="62" fill="#ffd9eb" opacity="0.6" />
          {[[48, 150], [305, 230], [70, 320], [295, 400], [110, 70], [265, 60], [40, 460]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37})`} opacity="0.85">
              <path d="M0 -7 C5 -7 8 -2 5 2 C3 5 0 8 0 8 C0 8 -3 5 -5 2 C-8 -2 -5 -7 0 -7 Z" fill="#ff9cc3" />
            </g>
          ))}
          <path d="M0 560 Q90 530 180 560 T360 560 L360 620 L0 620 Z" fill="#ffe0ef" opacity="0.7" />
        </>
      )}
      {id === 'candy' && (
        <>
          {[[58, 110], [296, 90], [42, 330], [310, 350], [180, 50]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={20 + (i % 3) * 8} fill="#ffffff" opacity="0.45" />
          ))}
          <circle cx="54" cy="210" r="14" fill="#ffb3d9" opacity="0.7" />
          <circle cx="308" cy="260" r="18" fill="#c9b6ff" opacity="0.7" />
          <path d="M0 570 Q90 540 180 570 T360 570 L360 620 L0 620 Z" fill="#f7d9ff" opacity="0.7" />
        </>
      )}
      {id === 'lavender' && (
        <>
          <circle cx="280" cy="110" r="52" fill="#ffffff" opacity="0.55" />
          {[[50, 120], [310, 280], [70, 390], [290, 470]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y - 12} L${x + 3} ${y - 3} L${x + 12} ${y} L${x + 3} ${y + 3} L${x} ${y + 12} L${x - 3} ${y + 3} L${x - 12} ${y} L${x - 3} ${y - 3} Z`} fill="#ffffff" opacity="0.8" />
          ))}
          <path d="M0 565 Q100 535 180 565 T360 565 L360 620 L0 620 Z" fill="#d9c8ff" opacity="0.6" />
        </>
      )}
      {id === 'mint' && (
        <>
          <circle cx="300" cy="100" r="44" fill="#ffffff" opacity="0.6" />
          <ellipse cx="50" cy="540" rx="70" ry="30" fill="#a8dfc9" opacity="0.6" />
          <ellipse cx="310" cy="550" rx="80" ry="34" fill="#b5e8d5" opacity="0.6" />
          {[[60, 160], [300, 240], [80, 360]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} q16 -18 32 0 q-16 18 -32 0`} fill="#8fd6a3" opacity="0.55" />
          ))}
        </>
      )}
      {id === 'night' && (
        <>
          <circle cx="285" cy="92" r="34" fill="#fff5d6" opacity="0.95" />
          <circle cx="299" cy="84" r="30" fill="#54467f" opacity="0.85" />
          {[[50, 70], [110, 130], [40, 240], [320, 210], [290, 330], [70, 400], [310, 470], [150, 60], [220, 110]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y - 6} L${x + 1.6} ${y - 1.6} L${x + 6} ${y} L${x + 1.6} ${y + 1.6} L${x} ${y + 6} L${x - 1.6} ${y + 1.6} L${x - 6} ${y} L${x - 1.6} ${y - 1.6} Z`} fill="#fff4cf" opacity="0.9" />
          ))}
          <path d="M0 560 Q90 530 180 560 T360 560 L360 620 L0 620 Z" fill="#2d254d" opacity="0.75" />
        </>
      )}
      {id === 'beach' && (
        <>
          <circle cx="292" cy="92" r="36" fill="#ffe6a3" opacity="0.9" />
          <path d="M0 490 Q90 470 180 490 T360 490 L360 620 L0 620 Z" fill="#fff0cf" />
          <path d="M0 536 Q90 520 180 536 T360 536 L360 620 L0 620 Z" fill="#ffe0a8" />
          {[[50, 120], [90, 90], [55, 200]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="30" ry="9" fill="#ffffff" opacity="0.75" />
          ))}
        </>
      )}
      {id === 'room' && (
        <>
          <rect x="0" y="0" width="360" height="430" fill="#fff4e8" opacity="0.65" />
          <rect x="28" y="60" width="92" height="82" rx="6" fill="#ffd9e8" stroke="#e8b6c9" strokeWidth="4" />
          <path d="M74 60 V142 M28 101 H120" stroke="#e8b6c9" strokeWidth="3" />
          <rect x="246" y="76" width="86" height="120" rx="6" fill="#e9dcff" stroke="#cdb9ee" strokeWidth="4" />
          <path d="M0 480 L360 480 L360 620 L0 620 Z" fill="#f3d7c3" opacity="0.7" />
          <ellipse cx="180" cy="566" rx="130" ry="26" fill="#ffd6e3" opacity="0.8" />
        </>
      )}
      {id === 'studio' && (
        <>
          <circle cx="180" cy="250" r="160" fill="#ffffff" opacity="0.75" />
          <circle cx="180" cy="250" r="130" fill="none" stroke="#e0d6f7" strokeWidth="2" strokeDasharray="6 8" />
          {[[48, 90], [312, 100], [52, 440], [308, 430]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y - 10} L${x + 2.5} ${y - 2.5} L${x + 10} ${y} L${x + 2.5} ${y + 2.5} L${x} ${y + 10} L${x - 2.5} ${y + 2.5} L${x - 10} ${y} L${x - 2.5} ${y - 2.5} Z`} fill="#cbb9f2" opacity="0.7" />
          ))}
        </>
      )}
    </g>
  );
}

function BackHair({ look, uid }: { look: Look; uid: string }) {
  const c = look.hairColor;
  const dark = shade(c, -0.18);
  const light = look.hairHighlight !== 'none' ? look.hairHighlight : shade(c, 0.18);
  const st = look.hairStyle;
  const outline = { stroke: shade(c, -0.28), strokeWidth: 2, strokeLinejoin: 'round' as const };

  const tails = (shape: 'twintails' | 'ponytail' | 'buns') => {
    if (shape === 'twintails')
      return (
        <>
          <path d="M112 120 C78 128 62 190 68 268 C70 310 86 344 106 348 C96 310 96 260 106 218 C112 188 118 150 112 120 Z" fill={c} {...outline} />
          <path d="M248 120 C282 128 298 190 292 268 C290 310 274 344 254 348 C264 310 264 260 254 218 C248 188 242 150 248 120 Z" fill={c} {...outline} />
          <path d="M84 168 C76 220 78 280 92 322" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" opacity="0.4" />
          <path d="M276 168 C284 220 282 280 268 322" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" opacity="0.4" />
          <ellipse cx="102" cy="132" rx="10" ry="7" fill={dark} />
          <ellipse cx="258" cy="132" rx="10" ry="7" fill={dark} />
        </>
      );
    if (shape === 'ponytail')
      return (
        <>
          <path d="M226 94 C272 82 304 126 304 196 C304 256 286 312 264 332 C270 286 272 232 260 188 C252 156 238 126 226 94 Z" fill={c} {...outline} />
          <path d="M268 130 C290 176 290 244 278 296" fill="none" stroke={light} strokeWidth="6" strokeLinecap="round" opacity="0.4" />
          <ellipse cx="232" cy="102" rx="13" ry="9" transform="rotate(-22 232 102)" fill={dark} />
        </>
      );
    return (
      <>
        <circle cx="104" cy="92" r="34" fill={c} {...outline} />
        <circle cx="256" cy="92" r="34" fill={c} {...outline} />
        <path d="M84 76 Q104 62 124 76" fill="none" stroke={light} strokeWidth="5" opacity="0.45" strokeLinecap="round" />
        <path d="M236 76 Q256 62 276 76" fill="none" stroke={light} strokeWidth="5" opacity="0.45" strokeLinecap="round" />
      </>
    );
  };

  return (
    <g>
      {(st === 'twintails' || st === 'ponytail' || st === 'buns') && tails(st)}
      {st === 'long' && (
        <path
          d="M180 42 C226 42 252 78 250 128 C258 206 260 296 248 380 C236 396 222 392 216 378 C208 392 194 390 180 378 C166 390 152 392 144 378 C138 392 124 396 112 380 C100 296 102 206 110 128 C108 78 134 42 180 42 Z"
          fill={c}
          {...outline}
        />
      )}
      {st === 'wavy' && (
        <path
          d="M180 42 C226 42 252 78 250 128 C266 188 242 226 258 284 C268 326 248 362 252 384 C238 400 224 384 214 394 C200 404 190 382 180 392 C170 382 160 404 146 394 C136 384 122 400 108 384 C112 362 92 326 102 284 C118 226 94 188 110 128 C108 78 134 42 180 42 Z"
          fill={c}
          {...outline}
        />
      )}
      {st === 'bob' && (
        <path
          d="M180 44 C224 44 250 78 248 128 C256 174 254 206 240 222 C228 234 214 220 202 224 C188 230 172 230 158 224 C146 220 132 234 120 222 C106 206 104 174 112 128 C110 78 136 44 180 44 Z"
          fill={c}
          {...outline}
        />
      )}
      {st === 'twintails' && (
        <path d="M180 44 C218 44 242 74 240 126 C242 168 234 198 218 208 Q180 218 142 208 C126 198 118 168 120 126 C118 74 142 44 180 44 Z" fill={c} {...outline} />
      )}
      {st === 'ponytail' && (
        <path d="M180 44 C218 44 242 74 240 126 C242 166 232 196 216 206 Q180 216 144 206 C128 196 118 166 120 126 C118 74 142 44 180 44 Z" fill={c} {...outline} />
      )}
      {st === 'buns' && (
        <path d="M180 48 C218 48 240 78 238 126 C240 162 230 186 214 196 Q180 206 146 196 C130 186 120 162 122 126 C120 78 142 48 180 48 Z" fill={c} {...outline} />
      )}
      {st === 'pixie' && (
        <path d="M180 48 C218 48 240 78 238 126 C240 158 230 178 216 184 Q180 194 144 184 C130 178 120 158 122 126 C120 78 142 48 180 48 Z" fill={c} {...outline} />
      )}
      {st === 'curls' && (
        <path
          d="M180 40 C214 34 242 58 246 92 C268 112 268 150 250 172 C266 198 258 238 238 252 C248 278 230 304 210 296 C198 312 176 312 166 296 C146 304 128 278 138 252 C118 238 110 198 126 172 C108 150 108 112 130 92 C134 58 146 34 180 40 Z"
          fill={c}
          {...outline}
        />
      )}
      {(st === 'long' || st === 'wavy') && (
        <>
          <path d="M126 170 C116 236 116 306 124 360" fill="none" stroke={light} strokeWidth="7" strokeLinecap="round" opacity="0.38" />
          <path d="M234 170 C244 236 244 306 236 360" fill="none" stroke={light} strokeWidth="7" strokeLinecap="round" opacity="0.38" />
        </>
      )}
    </g>
  );
}

function FrontHair({ look }: { look: Look }) {
  const c = look.hairColor;
  const dark = shade(c, -0.16);
  const light = look.hairHighlight !== 'none' ? look.hairHighlight : shade(c, 0.22);
  const st = look.hairStyle;
  const outline = { stroke: shade(c, -0.28), strokeWidth: 2, strokeLinejoin: 'round' as const };

  const sideLocks = (len: number) => (
    <>
      <path d={`M122 98 C108 134 108 ${len - 20} 120 ${len} C130 ${len - 6} 134 ${len - 30} 134 104 Z`} fill={c} {...outline} />
      <path d={`M238 98 C252 134 252 ${len - 20} 240 ${len} C230 ${len - 6} 226 ${len - 30} 226 104 Z`} fill={c} {...outline} />
    </>
  );

  return (
    <g>
      {sideLocks(st === 'pixie' ? 162 : st === 'bob' ? 216 : st === 'curls' ? 200 : 232)}
      {st === 'long' && (
        <>
          <path d="M180 46 C220 46 246 74 244 122 C236 104 230 92 220 88 C216 108 206 120 196 124 C196 104 190 90 180 86 C170 104 162 118 148 122 C148 102 140 90 128 90 C122 102 118 114 116 122 C114 74 140 46 180 46 Z" fill={c} {...outline} />
          <path d="M146 66 Q164 58 180 62 M192 60 Q210 58 222 68" stroke={light} strokeWidth="5" opacity="0.45" fill="none" strokeLinecap="round" />
        </>
      )}
      {st === 'wavy' && (
        <>
          <path d="M180 46 C222 46 246 74 244 122 C236 108 228 96 218 94 C214 110 208 122 198 126 C194 110 186 96 178 92 C170 110 160 124 148 126 C144 108 136 96 126 94 C120 106 118 114 116 122 C114 74 138 46 180 46 Z" fill={c} {...outline} />
          <path d="M136 82 Q152 68 166 76 Q180 62 196 76 Q212 68 224 82" stroke={light} strokeWidth="4" fill="none" opacity="0.45" strokeLinecap="round" />
        </>
      )}
      {st === 'bob' && (
        <>
          <path d="M180 46 C222 46 246 76 244 124 C234 104 220 94 204 94 C198 108 188 118 180 120 C170 118 160 108 154 94 C138 94 124 104 116 124 C114 76 138 46 180 46 Z" fill={c} {...outline} />
          <path d="M140 76 Q180 56 220 76" stroke={light} strokeWidth="6" fill="none" opacity="0.4" strokeLinecap="round" />
        </>
      )}
      {(st === 'twintails' || st === 'ponytail' || st === 'buns' || st === 'pixie') && (
        <>
          <path d="M180 46 C220 46 244 74 242 122 C234 102 224 90 212 88 C204 108 192 120 180 122 C168 120 156 108 148 88 C136 90 126 102 118 122 C116 74 140 46 180 46 Z" fill={c} {...outline} />
          <path d="M150 68 Q180 56 210 68" stroke={light} strokeWidth="5" fill="none" opacity="0.42" strokeLinecap="round" />
        </>
      )}
      {st === 'curls' && (
        <>
          <path d="M180 44 C220 44 246 72 244 120 C232 102 222 100 214 106 C208 90 196 88 188 100 C182 86 170 86 164 100 C152 88 140 90 136 106 C126 100 118 104 116 120 C114 72 140 44 180 44 Z" fill={c} {...outline} />
          {[[136, 76], [164, 60], [196, 60], [224, 76]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="14" fill={light} opacity="0.16" />
          ))}
        </>
      )}
      <path d="M122 96 Q180 44 238 96" fill="none" stroke={dark} strokeWidth="1.5" opacity="0.45" />
    </g>
  );
}

function Face({ look }: { look: Look }) {
  const iris = look.eyeColor;
  const irisDark = shade(iris, -0.35);
  const irisLight = shade(iris, 0.42);
  const browColor = shade(look.hairColor, -0.22);
  const es = look.eyeStyle;

  const eye = (cx: number, mirror = false) => {
    const flip = mirror ? `translate(${2 * cx},0) scale(-1,1)` : undefined;
    return (
      <g transform={flip}>
        {es === 'happy' ? (
          <>
            <path d={`M${cx - 14} 140 Q${cx} 124 ${cx + 14} 140`} fill="none" stroke={LINE} strokeWidth="3.6" strokeLinecap="round" />
            <path d={`M${cx + 12} 136 l5 -3`} stroke={LINE} strokeWidth="2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx={cx} cy="139" rx="14" ry={es === 'sleepy' ? 10 : 17} fill="#ffffff" stroke={LINE} strokeWidth="1.2" />
            <ellipse cx={cx} cy={es === 'sleepy' ? 141 : 140} rx="10.5" ry={es === 'sleepy' ? 8 : 13.5} fill={iris} />
            <path d={`M${cx - 10} ${es === 'sleepy' ? 134 : 128} Q${cx} ${es === 'sleepy' ? 138 : 134} ${cx + 10} ${es === 'sleepy' ? 134 : 128} L${cx + 10} 146 Q${cx} 156 ${cx - 10} 146 Z`} fill={irisDark} opacity="0.35" />
            <ellipse cx={cx} cy={es === 'sleepy' ? 142 : 142} rx="5" ry={es === 'sleepy' ? 5 : 8} fill="#2a1d38" />
            <ellipse cx={cx - 4} cy={es === 'sleepy' ? 136 : 132} rx="4" ry="4.6" fill="#ffffff" />
            <circle cx={cx + 5} cy={es === 'sleepy' ? 146 : 148} r="2.2" fill="#ffffff" />
            {es === 'sparkle' && (
              <path d={`M${cx + 5} 133 l1.3 3.2 3.2 1.3 -3.2 1.3 -1.3 3.2 -1.3 -3.2 -3.2 -1.3 3.2 -1.3 Z`} fill={irisLight} />
            )}
            {es === 'cat' ? (
              <path d={`M${cx - 16} 137 Q${cx - 4} 119 ${cx + 14} 126 L${cx + 19} 120`} fill="none" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
            ) : (
              <path d={`M${cx - 15} 133 Q${cx} 118 ${cx + 15} 133`} fill="none" stroke={LINE} strokeWidth="3.8" strokeLinecap="round" />
            )}
            {es === 'sleepy' && (
              <path d={`M${cx - 15} 132 Q${cx} 126 ${cx + 15} 132 L${cx + 15} 138 Q${cx} 133 ${cx - 15} 138 Z`} fill={look.skin} stroke={LINE} strokeWidth="1.5" />
            )}
            <path d={`M${cx - 8} 155 Q${cx} 158 ${cx + 8} 155`} fill="none" stroke={LINE} strokeWidth="1.2" opacity="0.55" strokeLinecap="round" />
          </>
        )}
      </g>
    );
  };

  const brow = (cx: number, mirror = false) => {
    const flip = mirror ? `translate(${2 * cx},0) scale(-1,1)` : undefined;
    const d =
      look.brows === 'thin'
        ? `M${cx - 12} 108 Q${cx} 103 ${cx + 12} 108`
        : look.brows === 'straight'
          ? `M${cx - 12} 107 L${cx + 12} 107`
          : look.brows === 'arched'
            ? `M${cx - 12} 110 Q${cx} 100 ${cx + 12} 107`
            : `M${cx - 12} 109 Q${cx} 104 ${cx + 12} 108`;
    return <path key={cx} d={d} transform={flip} fill="none" stroke={browColor} strokeWidth={look.brows === 'thin' ? 1.8 : 2.6} strokeLinecap="round" />;
  };

  const blush = (cx: number) => {
    if (look.blush === 'none') return null;
    if (look.blush === 'lines')
      return (
        <g stroke="#f28da7" strokeWidth="2" strokeLinecap="round" opacity="0.8">
          <path d={`M${cx - 9} 158 l4 -7 M${cx - 2} 159 l4 -7 M${cx + 5} 158 l4 -7`} />
        </g>
      );
    if (look.blush === 'freckles')
      return (
        <g fill="#d98b78" opacity="0.7">
          <circle cx={cx - 7} cy="157" r="1.5" /><circle cx={cx} cy="160" r="1.5" /><circle cx={cx + 7} cy="156" r="1.5" />
          <circle cx={cx - 3} cy="153" r="1.2" /><circle cx={cx + 4} cy="162" r="1.2" />
        </g>
      );
    return <ellipse cx={cx} cy="158" rx="14" ry="7" fill="#ff8fb0" opacity={look.blush === 'bright' ? 0.6 : 0.34} />;
  };

  const mouth = () => {
    const m = look.mouth;
    if (m === 'open')
      return (
        <g>
          <path d="M172 168 Q180 180 188 168 Z" fill="#e06b86" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M174 172 Q180 176 186 172 Z" fill="#ff9db5" />
        </g>
      );
    if (m === 'small') return <path d="M176 170 Q180 173 184 170" fill="none" stroke="#b45d6d" strokeWidth="2" strokeLinecap="round" />;
    if (m === 'cat') return <path d="M172 168 Q176 174 180 170 Q184 174 188 168" fill="none" stroke="#b45d6d" strokeWidth="2" strokeLinecap="round" />;
    if (m === 'oh') return <ellipse cx="180" cy="171" rx="4.5" ry="5.5" fill="#e06b86" stroke={LINE} strokeWidth="1.5" />;
    if (m === 'smirk') return <path d="M173 171 Q181 174 188 167" fill="none" stroke="#b45d6d" strokeWidth="2" strokeLinecap="round" />;
    return <path d="M172 168 Q180 176 188 168" fill="none" stroke="#b45d6d" strokeWidth="2" strokeLinecap="round" />;
  };

  return (
    <g>
      {brow(155)}
      {brow(205, true)}
      {eye(155)}
      {eye(205, true)}
      {blush(138)}
      {blush(222)}
      <path d="M179 152 q2 2 0 3" fill="none" stroke={SKIN_LINE} strokeWidth="1.5" strokeLinecap="round" />
      {mouth()}
    </g>
  );
}

function Legs({ look }: { look: Look }) {
  const s = look.skin;
  const sh = shade(s, -0.1);
  return (
    <g>
      <path d="M142 348 C140 395 144 445 148 492 L150 548 Q162 555 174 548 L176 492 C178 445 179 395 180 348 Z" fill={s} stroke={SKIN_LINE} strokeWidth="1.6" />
      <path d="M218 348 C220 395 216 445 212 492 L210 548 Q198 555 186 548 L184 492 C182 445 181 395 180 348 Z" fill={s} stroke={SKIN_LINE} strokeWidth="1.6" />
      <path d="M148 430 Q160 440 175 432 M185 432 Q200 440 212 430" fill="none" stroke={sh} strokeWidth="1.4" opacity="0.45" />
      <ellipse cx="160" cy="554" rx="16" ry="10" fill={s} stroke={SKIN_LINE} strokeWidth="1.5" />
      <ellipse cx="200" cy="554" rx="16" ry="10" fill={s} stroke={SKIN_LINE} strokeWidth="1.5" />
    </g>
  );
}

function Stockings({ look, uid }: { look: Look; uid: string }) {
  const k = look.stockings;
  if (k === 'none') return null;
  const c = look.stockingsColor;
  const dark = shade(c, -0.16);
  const legShape = (topY: number, bottomY = 550) => (
    <>
      <path d={`M142 ${topY} C141 ${(topY + bottomY) / 2} 147 ${bottomY - 45} 150 ${bottomY} L174 ${bottomY} C176 ${bottomY - 45} 179 ${(topY + bottomY) / 2} 180 ${topY} Z`} fill={c} stroke={dark} strokeWidth="1.4" />
      <path d={`M218 ${topY} C219 ${(topY + bottomY) / 2} 213 ${bottomY - 45} 210 ${bottomY} L186 ${bottomY} C184 ${bottomY - 45} 181 ${(topY + bottomY) / 2} 180 ${topY} Z`} fill={c} stroke={dark} strokeWidth="1.4" />
      <path d={`M142 ${topY} Q160 ${topY + 5} 180 ${topY} Q200 ${topY + 5} 218 ${topY}`} fill="none" stroke={dark} strokeWidth="3" />
    </>
  );
  if (k === 'socks') return <g>{legShape(508)}</g>;
  if (k === 'knee') return <g>{legShape(446)}</g>;
  if (k === 'thigh') return <g>{legShape(382)}</g>;
  if (k === 'tights')
    return (
      <g>
        <path d="M140 336 Q180 344 220 336 L222 410 C222 460 214 512 210 550 L186 550 C184 500 182 420 180 378 C178 420 176 500 174 550 L150 550 C146 512 138 460 138 410 Z" fill={c} stroke={dark} strokeWidth="1.4" />
      </g>
    );
  if (k === 'fishnet')
    return (
      <g>
        <path d="M140 336 Q180 344 220 336 L222 410 C222 460 214 512 210 550 L186 550 C184 500 182 420 180 378 C178 420 176 500 174 550 L150 550 C146 512 138 460 138 410 Z" fill={c} opacity="0.28" />
        <path d="M140 336 Q180 344 220 336 L222 410 C222 460 214 512 210 550 L186 550 C184 500 182 420 180 378 C178 420 176 500 174 550 L150 550 C146 512 138 460 138 410 Z" fill={`url(#${uid}-fishnet)`} stroke={dark} strokeWidth="1.2" />
      </g>
    );
  return null;
}

function Torso({ look }: { look: Look }) {
  const s = look.skin;
  return (
    <g>
      <path
        d="M164 208 Q180 216 196 208 Q216 212 224 228 L220 266 Q214 288 214 306 Q220 330 226 350 Q228 360 218 364 L142 364 Q132 360 134 350 Q140 330 146 306 Q146 288 140 266 L136 228 Q144 212 164 208 Z"
        fill={s}
        stroke={SKIN_LINE}
        strokeWidth="1.6"
      />
      <path d="M164 212 Q180 224 196 212" fill="none" stroke={shade(s, -0.12)} strokeWidth="1.4" opacity="0.6" />
      <path d="M148 300 Q180 308 212 300" fill="none" stroke={shade(s, -0.1)} strokeWidth="1.4" opacity="0.45" />
      <path d="M156 236 Q164 244 176 242 M204 236 Q196 244 184 242" fill="none" stroke={shade(s, -0.13)} strokeWidth="1.5" opacity="0.4" />
    </g>
  );
}

function Arm({ side, look, uid }: { side: 'left' | 'right'; look: Look; uid: string }) {
  const s = look.skin;
  const pose = look.pose;
  const angle =
    side === 'left'
      ? pose === 'shy' ? 20 : pose === 'peace' ? -8 : -6
      : pose === 'wave' ? -150 : pose === 'peace' ? -132 : pose === 'shy' ? -20 : 6;
  const px = side === 'left' ? 138 : 222;
  const py = 226;
  const mirror = side === 'right' ? 'translate(360,0) scale(-1,1)' : undefined;
  const top = look.dress === 'none' ? look.top : 'none';
  const sleeveColor = look.topColor;
  const sleeveDark = shade(sleeveColor, -0.18);
  const sleeveKey = `top-${colorKey(look.topColor)}-${look.topPattern}`;

  const sleeve = () => {
    if (top === 'none' || top === 'cami' || top === 'bustier') return null;
    if (top === 'tee' || top === 'shirt')
      return <path d="M138 218 C124 220 118 234 120 250 L130 264 L150 254 L150 226 Z" fill={sleeveColor} stroke={sleeveDark} strokeWidth="1.6" />;
    if (top === 'sweater' || top === 'hoodie')
      return <path d="M138 216 C122 220 116 234 118 254 L124 322 Q136 330 150 322 L152 246 L150 224 Z" fill={sleeveColor} stroke={sleeveDark} strokeWidth="1.6" />;
    if (top === 'crop')
      return <path d="M138 218 C124 220 118 234 120 250 L130 262 L150 252 L150 226 Z" fill={sleeveColor} stroke={sleeveDark} strokeWidth="1.6" />;
    return null;
  };

  const dressSleeve = () => {
    const d = look.dress;
    if (d === 'none' || d === 'sundress' || d === 'evening') return null;
    const dc = look.dressColor;
    const dd = shade(dc, -0.18);
    if (d === 'lolita')
      return <path d="M138 216 C118 216 112 234 116 252 Q128 260 150 252 L150 224 Z" fill={dc} stroke={dd} strokeWidth="1.6" />;
    if (d === 'hoodiedress')
      return <path d="M138 216 C122 220 116 234 118 254 L124 318 Q136 324 150 318 L152 244 Z" fill={dc} stroke={dd} strokeWidth="1.6" />;
    return <path d="M138 218 C124 220 118 234 120 250 L130 262 L150 252 L150 226 Z" fill={dc} stroke={dd} strokeWidth="1.6" />;
  };

  return (
    <g transform={`rotate(${angle} ${px} ${py})`}>
      <g transform={mirror}>
        <path
          d="M138 220 C126 222 120 236 122 254 L128 326 C129 338 134 346 141 346 C148 346 152 339 151 327 L149 256 C149 238 147 224 138 220 Z"
          fill={s}
          stroke={SKIN_LINE}
          strokeWidth="1.6"
        />
        <circle cx="140" cy="352" r="9.5" fill={s} stroke={SKIN_LINE} strokeWidth="1.5" />
        {sleeve()}
        {sleeve() && look.topPattern !== 'none' && (
          <path d="M138 218 C124 220 118 234 120 250 L130 264 L150 254 L150 226 Z" fill={`url(#${uid}-${sleeveKey})`} opacity="0.55" />
        )}
        {dressSleeve()}
      </g>
    </g>
  );
}

function Bra({ look, uid }: { look: Look; uid: string }) {
  const k = look.bra;
  const c = look.braColor;
  const dark = shade(c, -0.22);
  const line = isDark(c) ? shade(c, 0.35) : shade(c, -0.35);
  const pat = look.braPattern !== 'none' ? `url(#${uid}-bra-${colorKey(look.braColor)}-${look.braPattern})` : undefined;

  const laceTrim = (
    <>
      {[150, 160, 170, 190, 200, 210].map((x) => (
        <circle key={x} cx={x} cy={x < 180 ? 247 + (x - 150) * 0.25 : 247 + (210 - x) * 0.25} r="4" fill={c} stroke={line} strokeWidth="1" />
      ))}
    </>
  );
  const bow = (cx: number, cy: number, scale = 1) => (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <path d="M0 0 Q-14 -10 -15 0 Q-14 10 0 0 Q14 -10 15 0 Q14 10 0 0 Z" fill={c} stroke={dark} strokeWidth="1.3" />
      <circle cx="0" cy="0" r="3" fill={dark} />
    </g>
  );

  return (
    <g>
      {k === 'classic' && (
        <>
          <path d="M152 220 L154 248 M208 220 L206 248" stroke={c} strokeWidth="4" strokeLinecap="round" />
          <path d="M146 248 Q158 240 179 254 L179 276 Q160 283 146 272 Z" fill={c} stroke={dark} strokeWidth="1.6" />
          <path d="M214 248 Q202 240 181 254 L181 276 Q200 283 214 272 Z" fill={c} stroke={dark} strokeWidth="1.6" />
          <path d="M144 272 Q180 281 216 272 L216 288 Q180 297 144 288 Z" fill={c} stroke={dark} strokeWidth="1.6" />
          {pat && <path d="M146 248 Q158 240 179 254 L179 276 Q160 283 146 272 Z M214 248 Q202 240 181 254 L181 276 Q200 283 214 272 Z M144 272 Q180 281 216 272 L216 288 Q180 297 144 288 Z" fill={pat} opacity="0.65" />}
          {bow(180, 266, 0.6)}
        </>
      )}
      {k === 'lace' && (
        <>
          <path d="M152 220 L154 248 M208 220 L206 248" stroke={c} strokeWidth="3" strokeLinecap="round" />
          <path d="M146 248 Q158 240 179 254 L179 276 Q160 283 146 272 Z" fill={c} stroke={dark} strokeWidth="1.5" />
          <path d="M214 248 Q202 240 181 254 L181 276 Q200 283 214 272 Z" fill={c} stroke={dark} strokeWidth="1.5" />
          <path d="M144 272 Q180 281 216 272 L216 288 Q180 297 144 288 Z" fill={c} stroke={dark} strokeWidth="1.5" />
          {laceTrim}
          <path d="M144 288 Q180 297 216 288" fill="none" stroke={line} strokeWidth="2" strokeDasharray="3 3" />
          {pat && <path d="M146 248 Q158 240 179 254 L179 276 Q160 283 146 272 Z M214 248 Q202 240 181 254 L181 276 Q200 283 214 272 Z M144 272 Q180 281 216 272 L216 288 Q180 297 144 288 Z" fill={pat} opacity="0.65" />}
          {bow(180, 266, 0.65)}
        </>
      )}
      {k === 'bralette' && (
        <>
          <path d="M152 220 L150 248 M208 220 L210 248" stroke={c} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M146 248 Q160 244 180 272 L178 280 Q158 282 146 276 Z" fill={c} stroke={dark} strokeWidth="1.5" />
          <path d="M214 248 Q200 244 180 272 L182 280 Q202 282 214 276 Z" fill={c} stroke={dark} strokeWidth="1.5" />
          <path d="M148 276 Q180 284 212 276" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" />
          {pat && <path d="M146 248 Q160 244 180 272 L178 280 Q158 282 146 276 Z M214 248 Q200 244 180 272 L182 280 Q202 282 214 276 Z" fill={pat} opacity="0.65" />}
        </>
      )}
      {k === 'sport' && (
        <>
          <path d="M148 222 L146 248 M212 222 L214 248" stroke={c} strokeWidth="9" strokeLinecap="round" />
          <path d="M142 244 Q180 266 218 244 L218 288 Q180 298 142 288 Z" fill={c} stroke={dark} strokeWidth="1.6" />
          <path d="M142 280 Q180 290 218 280" fill="none" stroke={line} strokeWidth="2" opacity="0.6" />
          {pat && <path d="M142 244 Q180 266 218 244 L218 288 Q180 298 142 288 Z" fill={pat} opacity="0.6" />}
        </>
      )}
      {k === 'bow' && (
        <>
          <path d="M152 220 L154 248 M208 220 L206 248" stroke={c} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M146 248 Q158 240 179 254 L179 276 Q160 283 146 272 Z" fill={c} stroke={dark} strokeWidth="1.6" />
          <path d="M214 248 Q202 240 181 254 L181 276 Q200 283 214 272 Z" fill={c} stroke={dark} strokeWidth="1.6" />
          <path d="M144 272 Q180 281 216 272 L216 288 Q180 297 144 288 Z" fill={c} stroke={dark} strokeWidth="1.6" />
          {pat && <path d="M146 248 Q158 240 179 254 L179 276 Q160 283 146 272 Z M214 248 Q202 240 181 254 L181 276 Q200 283 214 272 Z M144 272 Q180 281 216 272 L216 288 Q180 297 144 288 Z" fill={pat} opacity="0.6" />}
          {bow(180, 264, 1.15)}
        </>
      )}
      {k === 'cami' && (
        <>
          <path d="M154 218 L152 246 M206 218 L208 246" stroke={c} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M148 246 Q180 258 212 246 L214 316 Q180 324 146 316 Z" fill={c} stroke={dark} strokeWidth="1.6" />
          <path d="M148 310 Q180 318 212 310" fill="none" stroke={line} strokeWidth="2" strokeDasharray="3 3" />
          {pat && <path d="M148 246 Q180 258 212 246 L214 316 Q180 324 146 316 Z" fill={pat} opacity="0.65" />}
          {bow(180, 256, 0.55)}
        </>
      )}
    </g>
  );
}

function Panty({ look, uid }: { look: Look; uid: string }) {
  const k = look.panty;
  const c = look.pantyColor;
  const dark = shade(c, -0.22);
  const line = isDark(c) ? shade(c, 0.35) : shade(c, -0.35);
  const pat = look.pantyPattern !== 'none' ? `url(#${uid}-panty-${colorKey(look.pantyColor)}-${look.pantyPattern})` : undefined;
  const topY = k === 'highwaist' ? 306 : 324;
  const bow = (cx: number, cy: number, scale = 1) => (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <path d="M0 0 Q-14 -10 -15 0 Q-14 10 0 0 Q14 -10 15 0 Q14 10 0 0 Z" fill={c} stroke={dark} strokeWidth="1.3" />
      <circle cx="0" cy="0" r="3" fill={dark} />
    </g>
  );

  const body =
    k === 'shorts'
      ? `M140 ${topY} Q180 ${topY + 8} 220 ${topY} L224 378 Q204 386 184 380 L180 362 L176 380 Q156 386 136 378 Z`
      : `M140 ${topY} Q180 ${topY + 8} 220 ${topY} L222 350 Q216 368 198 372 Q186 372 180 360 Q174 372 162 372 Q144 368 138 350 Z`;
  const band = `M140 ${topY} Q180 ${topY + 8} 220 ${topY} L220 ${topY + 13} Q180 ${topY + 21} 140 ${topY + 13} Z`;

  return (
    <g>
      <path d={body} fill={c} stroke={dark} strokeWidth="1.6" />
      <path d={band} fill={c} stroke={dark} strokeWidth="1.4" />
      {pat && <path d={body} fill={pat} opacity="0.65" />}
      {k === 'lace' && (
        <>
          <path d={`M140 ${topY + 13} Q180 ${topY + 21} 220 ${topY + 13}`} fill="none" stroke={line} strokeWidth="2" strokeDasharray="3 3" />
          {[146, 156, 166, 194, 204, 214].map((x) => (
            <circle key={x} cx={x} cy={x < 180 ? 370 - Math.abs(x - 162) * 0.35 : 370 - Math.abs(x - 198) * 0.35} r="3.5" fill={c} stroke={line} strokeWidth="1" />
          ))}
        </>
      )}
      {k === 'frilly' && (
        <>
          {[146, 156, 166, 176, 186, 196, 206, 216].map((x) => (
            <circle key={x} cx={x} cy={topY + 14 + Math.sin((x - 140) / 80 * Math.PI) * 5} r="5" fill={shade(c, 0.12)} stroke={dark} strokeWidth="1" />
          ))}
          <path d="M142 356 Q150 365 158 370 M218 356 Q210 365 202 370" fill="none" stroke={line} strokeWidth="2" strokeDasharray="3 2" />
        </>
      )}
      {(k === 'bow' || k === 'frilly') && bow(180, topY + 16, 0.85)}
      {k === 'highwaist' && <path d={`M148 ${topY + 26} Q180 ${topY + 32} 212 ${topY + 26}`} fill="none" stroke={line} strokeWidth="1.6" opacity="0.6" />}
    </g>
  );
}

function Bottom({ look, uid }: { look: Look; uid: string }) {
  const k = look.bottom;
  if (k === 'none' || look.dress !== 'none') return null;
  const c = look.bottomColor;
  const dark = shade(c, -0.2);
  const pat = look.bottomPattern !== 'none' ? `url(#${uid}-bottom-${colorKey(look.bottomColor)}-${look.bottomPattern})` : undefined;
  const waist = `M142 314 Q180 322 218 314 L218 330 Q180 338 142 330 Z`;

  const skirt = (bottomY: number, halfW: number, d: string) => (
    <g>
      <path d={d} fill={c} stroke={dark} strokeWidth="1.7" />
      {pat && <path d={d} fill={pat} opacity="0.6" />}
      <path d={waist} fill={c} stroke={dark} strokeWidth="1.5" />
      {pat && <path d={waist} fill={pat} opacity="0.6" />}
      <path d={`M${180 - halfW * 0.5} 330 L${180 - halfW * 0.75} ${bottomY - 4} M180 334 L180 ${bottomY} M${180 + halfW * 0.5} 330 L${180 + halfW * 0.75} ${bottomY - 4}`} stroke={dark} strokeWidth="1.2" opacity="0.45" />
    </g>
  );

  return (
    <g>
      {k === 'pleated' && skirt(406, 70, 'M142 326 L218 326 L250 402 Q180 414 110 402 Z')}
      {k === 'pencil' && skirt(418, 44, 'M142 326 L218 326 L222 414 Q180 422 138 414 Z')}
      {k === 'frilly' &&
        skirt(392, 65, 'M142 326 L218 326 L244 372 Q232 380 224 374 Q216 388 204 382 Q192 396 180 388 Q168 396 156 382 Q144 388 136 374 Q128 380 116 372 Z')}
      {k === 'shorts' && (
        <g>
          <path d="M140 316 Q180 324 220 316 L224 378 Q204 386 184 380 L180 356 L176 380 Q156 386 136 378 Z" fill={c} stroke={dark} strokeWidth="1.7" />
          {pat && <path d="M140 316 Q180 324 220 316 L224 378 Q204 386 184 380 L180 356 L176 380 Q156 386 136 378 Z" fill={pat} opacity="0.6" />}
          <path d={waist} fill={c} stroke={dark} strokeWidth="1.5" />
          <path d="M180 340 L180 358" stroke={dark} strokeWidth="1.4" />
        </g>
      )}
      {k === 'skort' && (
        <g>
          <path d="M140 316 L220 316 L238 372 Q180 384 122 372 Z" fill={c} stroke={dark} strokeWidth="1.7" />
          {pat && <path d="M140 316 L220 316 L238 372 Q180 384 122 372 Z" fill={pat} opacity="0.6" />}
          <path d={waist} fill={c} stroke={dark} strokeWidth="1.5" />
          <path d="M162 374 L160 384 M198 374 L200 384" stroke={dark} strokeWidth="2" />
        </g>
      )}
      {k === 'jeans' && (
        <g>
          <path d="M140 316 Q180 324 220 316 L222 396 L214 546 L186 546 L180 374 L174 546 L146 546 L138 396 Z" fill={c} stroke={dark} strokeWidth="1.7" />
          {pat && <path d="M140 316 Q180 324 220 316 L222 396 L214 546 L186 546 L180 374 L174 546 L146 546 L138 396 Z" fill={pat} opacity="0.5" />}
          <path d={waist} fill={c} stroke={dark} strokeWidth="1.5" />
          <path d="M180 336 L180 374 M150 336 q8 20 18 16 M210 336 q-8 20 -18 16" fill="none" stroke={dark} strokeWidth="1.5" opacity="0.7" />
          <circle cx="180" cy="324" r="2.5" fill={dark} />
        </g>
      )}
    </g>
  );
}

function Top({ look, uid }: { look: Look; uid: string }) {
  const k = look.dress === 'none' ? look.top : 'none';
  if (k === 'none') return null;
  const c = look.topColor;
  const dark = shade(c, -0.2);
  const pat = look.topPattern !== 'none' ? `url(#${uid}-top-${colorKey(look.topColor)}-${look.topPattern})` : undefined;
  const collar = `M164 208 Q180 222 196 208 L190 224 Q180 232 170 224 Z`;

  const body =
    k === 'tee'
      ? 'M136 224 Q154 208 166 208 Q180 218 194 208 Q206 208 224 224 L220 254 L218 308 Q180 316 142 308 L140 254 Z'
      : k === 'shirt'
        ? 'M136 224 Q154 208 166 208 Q180 218 194 208 Q206 208 224 224 L220 254 L218 312 Q180 320 142 312 L140 254 Z'
        : k === 'sweater'
          ? 'M136 220 Q154 206 166 206 Q180 214 194 206 Q206 206 224 220 L222 264 L220 320 Q180 328 140 320 L138 264 Z'
          : k === 'crop'
            ? 'M136 224 Q154 208 166 208 Q180 218 194 208 Q206 208 224 224 L220 250 L218 272 Q180 280 142 272 L140 250 Z'
            : k === 'hoodie'
              ? 'M136 220 Q154 206 166 206 Q180 214 194 206 Q206 206 224 220 L222 264 L220 326 Q180 334 140 326 L138 264 Z'
              : k === 'cami'
                ? 'M148 246 Q180 258 212 246 L212 308 Q180 316 148 308 Z'
                : 'M148 236 Q180 248 212 236 L212 296 Q180 304 148 296 Z';

  return (
    <g>
      {(k === 'cami' || k === 'bustier') && (
        <path d="M154 216 L152 248 M206 216 L208 248" stroke={c} strokeWidth={k === 'cami' ? 3 : 5} strokeLinecap="round" />
      )}
      {k === 'hoodie' && (
        <path d="M156 210 Q180 190 204 210 Q196 226 180 226 Q164 226 156 210 Z" fill={shade(c, -0.12)} stroke={dark} strokeWidth="1.6" />
      )}
      <path d={body} fill={c} stroke={dark} strokeWidth="1.7" />
      {pat && <path d={body} fill={pat} opacity="0.6" />}
      {k === 'shirt' && (
        <>
          <path d={collar} fill="#ffffff" stroke={dark} strokeWidth="1.4" />
          <path d="M180 224 L180 312" stroke={dark} strokeWidth="1.3" opacity="0.65" />
          {[240, 258, 276, 294].map((y) => <circle key={y} cx="180" cy={y} r="2.2" fill={dark} />)}
        </>
      )}
      {(k === 'sweater' || k === 'hoodie') && (
        <path d="M140 308 Q180 316 220 308 L220 320 Q180 328 140 320 Z" fill={shade(c, -0.1)} stroke={dark} strokeWidth="1.2" />
      )}
      {k === 'hoodie' && (
        <>
          <path d="M150 280 L170 280 L168 302 L152 302 Z" fill={shade(c, -0.08)} stroke={dark} strokeWidth="1.2" />
          <path d="M190 280 L210 280 L208 302 L192 302 Z" fill={shade(c, -0.08)} stroke={dark} strokeWidth="1.2" />
          <path d="M170 224 L168 252 M190 224 L192 252" stroke={dark} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {k === 'bustier' && [158, 170, 190, 202].map((x) => (
        <path key={x} d={`M${x} 242 L${x} 296`} stroke={dark} strokeWidth="1.1" opacity="0.5" />
      ))}
      {k === 'tee' && <path d="M166 208 Q180 222 194 208" fill="none" stroke={dark} strokeWidth="1.5" />}
    </g>
  );
}

function Dress({ look, uid }: { look: Look; uid: string }) {
  const k = look.dress;
  if (k === 'none') return null;
  const c = look.dressColor;
  const dark = shade(c, -0.2);
  const pat = look.dressPattern !== 'none' ? `url(#${uid}-dress-${colorKey(look.dressColor)}-${look.dressPattern})` : undefined;

  const shape = (d: string) => (
    <>
      <path d={d} fill={c} stroke={dark} strokeWidth="1.7" />
      {pat && <path d={d} fill={pat} opacity="0.6" />}
    </>
  );

  return (
    <g>
      {k === 'sundress' && (
        <>
          <path d="M154 214 L152 246 M206 214 L208 246" stroke={c} strokeWidth="3.5" strokeLinecap="round" />
          {shape('M148 246 Q180 256 212 246 L216 316 L252 424 Q180 440 108 424 L144 316 Z')}
          <path d="M144 314 Q180 322 216 314" stroke={dark} strokeWidth="3" fill="none" />
        </>
      )}
      {k === 'sailor' && (
        <>
          {shape('M142 224 Q180 238 218 224 L218 316 L246 404 Q180 418 114 404 L142 316 Z')}
          <path d="M164 210 L180 232 L196 210 L222 224 L204 250 L180 238 L156 250 L138 224 Z" fill="#ffffff" stroke={dark} strokeWidth="1.5" />
          <path d="M180 238 L172 262 L180 270 L188 262 Z" fill="#e7659b" stroke={shade('#e7659b', -0.2)} strokeWidth="1.2" />
          <path d="M144 322 L120 400 M180 326 L180 408 M216 322 L240 400" stroke={dark} strokeWidth="1.1" opacity="0.4" />
        </>
      )}
      {k === 'lolita' && (
        <>
          {shape('M142 226 Q180 238 218 226 L216 314 L248 390 Q232 400 222 394 Q210 408 198 400 Q188 414 180 404 Q172 414 162 400 Q150 408 138 394 Q128 400 112 390 L144 314 Z')}
          <path d="M144 312 Q180 320 216 312 L220 324 Q180 332 140 324 Z" fill="#ffffff" stroke={dark} strokeWidth="1.3" />
          <path d="M142 376 Q180 390 218 376" fill="none" stroke="#ffffff" strokeWidth="6" />
          <path d="M180 232 Q168 248 180 256 Q192 248 180 232 Z" fill="#ffffff" stroke={dark} strokeWidth="1.2" />
          <circle cx="180" cy="318" r="5" fill="#e7659b" />
        </>
      )}
      {k === 'hoodiedress' && (
        <>
          <path d="M156 210 Q180 190 204 210 Q196 226 180 226 Q164 226 156 210 Z" fill={shade(c, -0.12)} stroke={dark} strokeWidth="1.6" />
          {shape('M136 220 Q154 206 166 206 Q180 214 194 206 Q206 206 224 220 L222 264 L220 326 L234 378 Q180 392 126 378 L140 326 L138 264 Z')}
          <path d="M152 282 L170 282 L168 302 L152 302 Z M190 282 L208 282 L208 302 L190 302 Z" fill={shade(c, -0.08)} stroke={dark} strokeWidth="1.2" />
        </>
      )}
      {k === 'evening' && (
        <>
          {shape('M146 236 Q180 250 214 236 L214 312 C226 378 246 460 258 552 Q180 568 102 552 C114 460 134 378 146 312 Z')}
          <path d="M146 310 Q180 320 214 310" stroke="#ffffff" strokeWidth="4" fill="none" opacity="0.75" />
          <path d="M180 252 Q172 266 180 274 Q188 266 180 252 Z" fill="#ffffff" opacity="0.8" />
        </>
      )}
    </g>
  );
}

function Shoes({ look }: { look: Look }) {
  const k = look.shoes;
  const c = look.shoesColor;
  const dark = shade(c, -0.24);
  const sole = shade(c, -0.35);

  const shoe = (cx: number) => {
    const flip = cx === 200 ? 'translate(360,0) scale(-1,1)' : undefined;
    return (
      <g transform={flip}>
        {k === 'sneakers' && (
          <>
            <path d="M142 544 Q162 540 178 548 L180 568 Q178 578 160 578 L130 578 Q124 576 126 568 L138 552 Z" fill={c} stroke={dark} strokeWidth="1.7" />
            <path d="M126 570 L180 570 L180 578 L126 578 Z" fill="#ffffff" stroke={sole} strokeWidth="1.2" />
            <path d="M150 550 l8 6 M158 548 l8 6" stroke={dark} strokeWidth="1.6" />
          </>
        )}
        {k === 'loafers' && (
          <>
            <path d="M142 546 Q162 542 176 550 L180 568 Q178 577 158 577 L130 577 Q124 574 126 566 L138 551 Z" fill={c} stroke={dark} strokeWidth="1.7" />
            <path d="M126 569 L180 569 L180 577 L126 577 Z" fill={sole} />
            <path d="M148 551 Q158 558 170 554" fill="none" stroke={dark} strokeWidth="2" />
          </>
        )}
        {k === 'boots' && (
          <>
            <path d="M144 468 L176 468 L178 560 L182 570 Q180 578 158 578 L128 578 Q122 574 126 566 L140 552 Z" fill={c} stroke={dark} strokeWidth="1.7" />
            <path d="M126 570 L182 570 L182 578 L126 578 Z" fill={sole} />
            <path d="M144 494 L176 494 M144 518 L176 518" stroke={dark} strokeWidth="1.4" opacity="0.6" />
          </>
        )}
        {k === 'heels' && (
          <>
            <path d="M144 548 Q162 542 176 550 L180 566 Q176 574 156 574 L128 574 Q124 570 128 564 L140 552 Z" fill={c} stroke={dark} strokeWidth="1.7" />
            <path d="M170 574 L176 574 L174 588 L168 588 Z" fill={dark} />
            <path d="M128 570 Q154 578 180 568" fill="none" stroke={sole} strokeWidth="2" />
          </>
        )}
        {k === 'sandals' && (
          <>
            <path d="M136 566 Q160 560 180 566 L180 576 Q160 580 130 576 Z" fill={c} stroke={dark} strokeWidth="1.6" />
            <path d="M142 552 Q156 544 172 552 M148 562 L150 572" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {k === 'platform' && (
          <>
            <path d="M142 540 Q162 536 178 546 L180 574 Q178 584 158 584 L128 584 Q122 580 124 570 L138 548 Z" fill={c} stroke={dark} strokeWidth="1.7" />
            <path d="M124 568 L180 568 L180 584 L124 584 Z" fill={sole} />
            <path d="M130 576 L178 576" stroke={dark} strokeWidth="1.5" />
          </>
        )}
      </g>
    );
  };
  return <g>{shoe(160)}{shoe(200)}</g>;
}

function Head({ look }: { look: Look }) {
  const s = look.skin;
  return (
    <g>
      <path d="M166 180 L194 180 L196 216 Q180 224 164 216 Z" fill={s} stroke={SKIN_LINE} strokeWidth="1.5" />
      <path d="M166 186 Q180 196 194 186" fill="none" stroke={shade(s, -0.14)} strokeWidth="2" opacity="0.55" />
      <ellipse cx="120" cy="142" rx="9" ry="14" fill={s} stroke={SKIN_LINE} strokeWidth="1.5" />
      <ellipse cx="240" cy="142" rx="9" ry="14" fill={s} stroke={SKIN_LINE} strokeWidth="1.5" />
      <path
        d="M180 58 C219 58 242 88 241 130 C240 162 224 186 198 195 C188 199 172 199 162 195 C136 186 120 162 119 130 C118 88 141 58 180 58 Z"
        fill={s}
        stroke={SKIN_LINE}
        strokeWidth="1.7"
      />
      <Face look={look} />
    </g>
  );
}

function Accessories({ look }: { look: Look }) {
  const c = look.headAccColor;
  const dark = shade(c, -0.22);
  const h = look.headAcc;
  const f = look.faceAcc;
  const n = look.neckAcc;

  return (
    <g>
      {n === 'ribbon' && (
        <g>
          <path d="M180 218 Q166 210 163 220 Q166 230 180 222 Q194 210 197 220 Q194 230 180 222 Z" fill="#e7659b" stroke={shade('#e7659b', -0.2)} strokeWidth="1.3" />
          <circle cx="180" cy="220" r="3.5" fill="#ff9cc3" />
        </g>
      )}
      {n === 'choker' && (
        <g>
          <path d="M164 204 Q180 210 196 204 L196 213 Q180 219 164 213 Z" fill="#3a3545" stroke="#241f2c" strokeWidth="1.2" />
          <circle cx="180" cy="213" r="3" fill="#ffe48a" />
        </g>
      )}
      {n === 'scarf' && (
        <g>
          <path d="M160 204 Q180 214 200 204 L204 224 Q180 234 156 224 Z" fill="#ff9cc3" stroke={shade('#ff9cc3', -0.2)} strokeWidth="1.5" />
          <path d="M190 222 L204 222 L208 264 L194 264 Z" fill="#ff9cc3" stroke={shade('#ff9cc3', -0.2)} strokeWidth="1.4" />
        </g>
      )}
      {n === 'pendant' && (
        <g>
          <path d="M166 208 Q180 232 194 208" fill="none" stroke="#e5b86a" strokeWidth="1.6" />
          <path d="M180 226 l4 6 -4 6 -4 -6 Z" fill="#ffe48a" stroke="#d4a247" strokeWidth="1" />
        </g>
      )}

      {h === 'beret' && (
        <g transform="rotate(-12 180 60)">
          <path d="M124 74 Q130 38 180 36 Q230 38 240 72 Q210 84 180 82 Q148 84 124 74 Z" fill={c} stroke={dark} strokeWidth="1.8" />
          <path d="M152 80 Q180 88 212 80" fill="none" stroke={dark} strokeWidth="3" />
          <circle cx="180" cy="34" r="5" fill={dark} />
        </g>
      )}
      {h === 'bow' && (
        <g transform="translate(232 74) rotate(18)">
          <path d="M0 0 Q-32 -22 -34 0 Q-32 22 0 0 Q32 -22 34 0 Q32 22 0 0 Z" fill={c} stroke={dark} strokeWidth="1.8" />
          <circle cx="0" cy="0" r="6" fill={shade(c, 0.15)} stroke={dark} strokeWidth="1.2" />
        </g>
      )}
      {h === 'cap' && (
        <g>
          <path d="M122 86 Q130 42 180 42 Q230 42 238 86 Z" fill={c} stroke={dark} strokeWidth="1.8" />
          <path d="M120 86 Q180 74 254 90 Q242 104 200 94 Q150 90 120 86 Z" fill={shade(c, -0.1)} stroke={dark} strokeWidth="1.6" />
          <circle cx="180" cy="44" r="4" fill={dark} />
        </g>
      )}
      {h === 'cat' && (
        <g>
          <path d="M126 88 L116 42 L156 70 Z" fill={c} stroke={dark} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M234 88 L244 42 L204 70 Z" fill={c} stroke={dark} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M130 80 L124 56 L146 72 Z M230 80 L236 56 L214 72 Z" fill="#ffd2e2" />
        </g>
      )}
      {h === 'headphones' && (
        <g>
          <path d="M114 130 Q114 46 180 44 Q246 46 246 130" fill="none" stroke={dark} strokeWidth="8" strokeLinecap="round" />
          <rect x="106" y="120" width="20" height="38" rx="9" fill={c} stroke={dark} strokeWidth="1.8" />
          <rect x="234" y="120" width="20" height="38" rx="9" fill={c} stroke={dark} strokeWidth="1.8" />
        </g>
      )}
      {h === 'flower' && (
        <g transform="translate(228 76)">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="0" cy="-12" rx="7" ry="12" transform={`rotate(${a})`} fill={c} stroke={dark} strokeWidth="1" />
          ))}
          <circle cx="0" cy="0" r="6" fill="#ffe48a" stroke="#d4a247" strokeWidth="1" />
        </g>
      )}
      {h === 'halo' && (
        <ellipse cx="180" cy="38" rx="42" ry="9" fill="none" stroke="#ffe48a" strokeWidth="5" opacity="0.95" />
      )}

      {f === 'glasses' && (
        <g fill="none" stroke="#4a3b52" strokeWidth="2.4">
          <circle cx="155" cy="139" r="19" fill="#ffffff" fillOpacity="0.25" />
          <circle cx="205" cy="139" r="19" fill="#ffffff" fillOpacity="0.25" />
          <path d="M174 137 Q180 133 186 137 M136 137 L119 133 M224 137 L241 133" />
        </g>
      )}
      {f === 'star' && (
        <path d="M223 153 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#ffe48a" stroke="#d4a247" strokeWidth="1" />
      )}
      {f === 'bandaid' && (
        <g transform="rotate(-18 222 148)">
          <rect x="212" y="144" width="20" height="8" rx="3" fill="#ffc29f" stroke="#d99878" strokeWidth="1" />
          <circle cx="217" cy="148" r="1" fill="#d99878" /><circle cx="222" cy="148" r="1" fill="#d99878" /><circle cx="227" cy="148" r="1" fill="#d99878" />
        </g>
      )}
    </g>
  );
}

export function Avatar({ look, className, withBackground = true, svgRef, portrait = false }: AvatarProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const uid = `av${rawId}`;
  const patEntries = [
    { key: `top-${colorKey(look.topColor)}-${look.topPattern}`, color: look.topColor, pattern: look.topPattern },
    { key: `bottom-${colorKey(look.bottomColor)}-${look.bottomPattern}`, color: look.bottomColor, pattern: look.bottomPattern },
    { key: `dress-${colorKey(look.dressColor)}-${look.dressPattern}`, color: look.dressColor, pattern: look.dressPattern },
    { key: `bra-${colorKey(look.braColor)}-${look.braPattern}`, color: look.braColor, pattern: look.braPattern },
    { key: `panty-${colorKey(look.pantyColor)}-${look.pantyPattern}`, color: look.pantyColor, pattern: look.pantyPattern },
  ];

  /* Формы тела: общий масштаб корпуса, отдельно верх (грудь/плечи) и низ (бёдра).
     Голова остаётся прежнего размера и сдвигается вместе с ростом фигуры. */
  const shape = bodyShapeOf(look);
  const sy = HEIGHT_FACTOR[look.height] || 1;
  const sx = shape.width;
  const upper = shape.chest * (BUST_FACTOR[look.bust] || 1);
  const arms = shape.chest;
  const lower = shape.hips;
  const bodyT = `translate(180 580) scale(${sx} ${sy}) translate(-180 -580)`;
  const headT = `translate(180 580) scale(${1 / sx} ${1 / sy}) translate(-180 -580) translate(0 ${440 * (1 - sy)})`;
  const xT = (f: number) => `translate(180 0) scale(${f} 1) translate(-180 0)`;

  const poseAngle = look.pose === 'shy' ? -3 : look.pose === 'wave' ? 2 : 0;

  return (
    <svg
      ref={svgRef}
      className={className}
      viewBox={portrait ? '96 40 168 210' : '0 0 360 620'}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Персонаж ${look.name}`}
    >
      <defs>
        <PatternDefs entries={patEntries} uid={uid} />
        <pattern id={`${uid}-fishnet`} width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 0 L12 12 M12 0 L0 12" stroke="#4a3b52" strokeWidth="0.9" opacity="0.45" />
        </pattern>
      </defs>
      {withBackground && <Background id={look.background} uid={uid} />}
      <ellipse cx="180" cy="582" rx="72" ry="11" fill="#4a3b52" opacity="0.13" />
      <g transform={`rotate(${poseAngle} 180 580)`}>
        <g transform={bodyT}>
          <g transform={headT}><BackHair look={look} uid={uid} /></g>
          <g transform={xT(lower)}><Legs look={look} /><Stockings look={look} uid={uid} /></g>
          <g transform={xT(upper)}><Torso look={look} /></g>
          <g transform={xT(arms)}><Arm side="left" look={look} uid={uid} /><Arm side="right" look={look} uid={uid} /></g>
          <g transform={xT(upper)}><Bra look={look} uid={uid} /></g>
          <g transform={xT(lower)}><Panty look={look} uid={uid} /><Bottom look={look} uid={uid} /></g>
          <g transform={xT(upper)}><Top look={look} uid={uid} /><Dress look={look} uid={uid} /></g>
          <g transform={xT(lower)}><Shoes look={look} /></g>
          <g transform={headT}>
            <Head look={look} />
            <FrontHair look={look} />
            <Accessories look={look} />
          </g>
        </g>
      </g>
    </svg>
  );
}
