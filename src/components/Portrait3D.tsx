import type { Look } from '../types';
import { shade } from '../utils/color';

/** Миниатюра-портрет для карточек гардероба (2D-иконка, чтобы не грузить второй WebGL). */
export function Portrait3D({ look, className }: { look: Look; className?: string }) {
  const hair = look.hairColor;
  const hairDark = shade(hair, -0.3);
  const eye = look.eyeColor;
  const skin = look.skin;
  const long = look.hairStyle === 'long' || look.hairStyle === 'wavy' || look.hairStyle === 'twintails';
  const wink = look.eyeStyle === 'wink' || look.eyeStyle === 'happy';
  const id = `${hair.replace('#', '')}${eye.replace('#', '')}${skin.replace('#', '')}`;
  return (
    <svg className={className} viewBox="0 0 80 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a2433" />
          <stop offset="100%" stopColor="#100e16" />
        </linearGradient>
        <linearGradient id={`hg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={shade(hair, 0.18)} />
          <stop offset="60%" stopColor={hair} />
          <stop offset="100%" stopColor={hairDark} />
        </linearGradient>
      </defs>
      <rect width="80" height="100" fill={`url(#bg${id})`} />
      <circle cx="40" cy="46" r="34" fill={shade(hair, -0.45)} opacity="0.45" />
      {/* волосы сзади */}
      {long && <path d="M14 42 C12 8 68 8 66 42 L70 100 L10 100 Z" fill={`url(#hg${id})`} />}
      {!long && <path d="M16 42 C14 10 66 10 64 42 L66 68 L14 68 Z" fill={`url(#hg${id})`} />}
      {look.hairStyle === 'twintails' && <>
        <path d="M16 30 C2 36 4 76 12 88 Q20 88 20 76 Q16 52 22 34 Z" fill={`url(#hg${id})`} />
        <path d="M64 30 C78 36 76 76 68 88 Q60 88 60 76 Q64 52 58 34 Z" fill={`url(#hg${id})`} />
      </>}
      {/* шея и плечи */}
      <path d="M34 66 L46 66 L46 78 L34 78 Z" fill={shade(skin, -0.1)} />
      <path d="M14 100 C16 82 30 76 40 76 C50 76 64 82 66 100 Z" fill={look.topColor} />
      <path d="M32 77 Q40 86 48 77 L46 74 L34 74 Z" fill={shade(look.topColor, -0.2)} />
      {/* лицо */}
      <path d="M23 32 C23 20 57 20 57 32 L57 52 C57 68 48 76 40 76 C32 76 23 68 23 52 Z" fill={skin} />
      {/* глаза */}
      {wink
        ? <><path d="M48 49 Q53 43 58 49" fill="none" stroke="#3a2c3a" strokeWidth="2.2" strokeLinecap="round" />
          <g><ellipse cx="32" cy="49" rx="5.5" ry="7" fill="#fff" /><ellipse cx="32" cy="50" rx="3.6" ry="5.6" fill={eye} /><circle cx="30.5" cy="47.5" r="1.6" fill="#fff" /><path d="M26 43 Q32 38 38 43" fill="none" stroke="#3a2c3a" strokeWidth="2" strokeLinecap="round" /></g></>
        : [-1, 1].map((s) => (
          <g key={s}>
            <ellipse cx={40 + s * 8} cy="49" rx="5.5" ry="7" fill="#fff" />
            <ellipse cx={40 + s * 8} cy="50" rx="3.6" ry="5.6" fill={eye} />
            <circle cx={40 + s * 8 - 1.5} cy="47.5" r="1.6" fill="#fff" />
            <path d={`M${40 + s * 8 - 6} 43 Q${40 + s * 8} 38 ${40 + s * 8 + 6} 43`} fill="none" stroke="#3a2c3a" strokeWidth="2" strokeLinecap="round" />
          </g>
        ))}
      {look.faceAcc === 'eyepatch' && <>
        <path d="M20 36 L64 50" stroke="#211d29" strokeWidth="2.5" />
        <ellipse cx="48" cy="49" rx="7" ry="8" fill="#211d29" />
      </>}
      {look.blush !== 'none' && <>
        <ellipse cx="27" cy="59" rx="5" ry="2.4" fill="#ff8fb0" opacity="0.5" />
        <ellipse cx="53" cy="59" rx="5" ry="2.4" fill="#ff8fb0" opacity="0.5" />
      </>}
      <path d="M36 64 Q40 67 44 64" fill="none" stroke="#c9667f" strokeWidth="1.6" strokeLinecap="round" />
      {/* чёлка */}
      <path d="M21 38 C19 12 61 12 59 38 Q54 30 49 34 Q45 40 40 42 Q35 39 31 33 Q26 30 21 38 Z" fill={`url(#hg${id})`} />
      <path d="M40 14 Q48 22 46 38" fill="none" stroke={shade(hair, 0.22)} strokeWidth="1.2" opacity="0.55" />
      {/* ушки */}
      {(look.headAcc === 'cat' || look.headAcc === 'bunny') && [-1, 1].map((s) => (
        <g key={s}>
          <path d={look.headAcc === 'bunny'
            ? `M${40 + s * 12} 20 Q${40 + s * 16} -2 ${40 + s * 8} -2 Q${40 + s * 4} 8 ${40 + s * 8} 20 Z`
            : `M${40 + s * 20} 24 L${40 + s * 24} 8 L${40 + s * 8} 20 Z`}
            fill={look.headAccColor} stroke={shade(look.headAccColor, -0.3)} strokeWidth="1" />
          <path d={look.headAcc === 'bunny'
            ? `M${40 + s * 12} 18 Q${40 + s * 14} 4 ${40 + s * 9} 4 Q${40 + s * 7} 10 ${40 + s * 10} 18 Z`
            : `M${40 + s * 19} 22 L${40 + s * 21} 12 L${40 + s * 11} 20 Z`}
            fill="#e8a9b6" />
        </g>
      ))}
    </svg>
  );
}
