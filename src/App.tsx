import { useEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Avatar3D } from './components/Avatar3D';
import { Portrait3D } from './components/Portrait3D';
import { Icon } from './components/Icons';
import { Thumb } from './components/Thumb';
import {
  CATEGORIES, CLOTHES_COLORS, DEFAULT_GIRLS, DEFAULT_LOOK, EYE_COLORS, HAIR_COLORS,
  LINGERIE_COLORS, LINGERIE_SETS, PATTERNS, PRESET_LOOKS, SKIN_COLORS,
  HEIGHTS, bodyShapeOf, randomLook,
} from './data/catalog';
import type { ItemDef, Look, PatternId, SubTab } from './types';
import { shade } from './utils/color';
import { loadCurrent, loadRoster, loadSaved, persistSaved, saveRoster, type SavedLook } from './utils/storage';

/* ------------------------------------------------------------------ state */

interface GameState {
  girls: Look[];
  active: number;
  past: Look[][];
}

type Action =
  | { type: 'patch'; patch: Partial<Look> }
  | { type: 'replace'; look: Look }
  | { type: 'undo' }
  | { type: 'select'; index: number }
  | { type: 'resetGirl'; index: number; look: Look };

const changeGirl = (state: GameState, look: Look): GameState => ({
  ...state,
  girls: state.girls.map((g, i) => (i === state.active ? look : g)),
  past: state.past.map((p, i) => (i === state.active ? [...p.slice(-29), state.girls[state.active]] : p)),
});

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'patch':
      return changeGirl(state, { ...state.girls[state.active], ...action.patch });
    case 'replace':
      return changeGirl(state, action.look);
    case 'resetGirl':
      return {
        ...state,
        girls: state.girls.map((g, i) => (i === action.index ? action.look : g)),
        past: state.past.map((p, i) => (i === action.index ? [] : p)),
      };
    case 'undo': {
      const history = state.past[state.active];
      if (!history.length) return state;
      return {
        ...state,
        girls: state.girls.map((g, i) => (i === state.active ? history[history.length - 1] : g)),
        past: state.past.map((p, i) => (i === state.active ? p.slice(0, -1) : p)),
      };
    }
    case 'select':
      return { ...state, active: action.index };
  }
}

function initialState(): GameState {
  const stored = loadRoster();
  if (stored) {
    return {
      girls: stored.girls.map((g) => ({ ...DEFAULT_LOOK, ...g })),
      active: stored.active,
      past: [[], [], []],
    };
  }
  const previous = loadCurrent();
  const girls = DEFAULT_GIRLS.map((g, i) => (i === 0 && previous ? { ...g, ...previous } : g));
  return { girls, active: 0, past: [[], [], []] };
}

/* --------------------------------------------------------------- constants */

interface StyleControl {
  color: keyof Look;
  pattern?: keyof Look;
  palette: string[];
}

const STYLE: Record<string, StyleControl> = {
  top: { color: 'topColor', pattern: 'topPattern', palette: CLOTHES_COLORS },
  bottom: { color: 'bottomColor', pattern: 'bottomPattern', palette: CLOTHES_COLORS },
  dress: { color: 'dressColor', pattern: 'dressPattern', palette: CLOTHES_COLORS },
  bra: { color: 'braColor', pattern: 'braPattern', palette: LINGERIE_COLORS },
  panty: { color: 'pantyColor', pattern: 'pantyPattern', palette: LINGERIE_COLORS },
  stockings: { color: 'stockingsColor', palette: CLOTHES_COLORS },
  shoes: { color: 'shoesColor', palette: CLOTHES_COLORS },
  head: { color: 'headAccColor', palette: CLOTHES_COLORS },
};

const THUMB_KIND: Record<string, string> = {
  style: 'hair', head: 'headAcc', face: 'faceAcc', neck: 'neckAcc',
};

const COLOR_NAMES: Record<string, string> = Object.fromEntries(
  [...SKIN_COLORS, ...HAIR_COLORS, ...EYE_COLORS].map((c) => [c.id, c.name]),
);

const SPARKLE_ITEMS: ItemDef[] = [
  { id: 'true', name: 'Блёстки', emoji: '✨' },
  { id: 'false', name: 'Без блёсток' },
];

/* --------------------------------------------------------------- small ui */

function ColorDot({ color, active, onClick, size = 30 }: {
  color: string; active?: boolean; onClick?: () => void; size?: number;
}) {
  const Tag = onClick ? 'button' : 'span';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      className={`color-dot ${active ? 'is-active' : ''} ${color === 'none' ? 'is-none' : ''}`}
      style={{ width: size, height: size, background: color === 'none' ? undefined : color }}
      onClick={onClick}
      aria-label={COLOR_NAMES[color] || color}
      aria-pressed={onClick ? active : undefined}
    >
      {color === 'none' && <span className="none-slash" />}
      {active && <Icon name="check" size={14} stroke={color === 'none' ? '#8b7a99' : (parseInt(color.slice(1, 3), 16) < 120 ? '#fff' : '#5b4463')} />}
    </Tag>
  );
}

function Chip({ active, children, onClick, className = '' }: {
  active?: boolean; children: ReactNode; onClick: () => void; className?: string;
}) {
  return (
    <button type="button" className={`chip ${active ? 'is-active' : ''} ${className}`} onClick={onClick}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------- main */

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const look = state.girls[state.active];
  const [activeCat, setActiveCat] = useState('clothes');
  const [tabByCat, setTabByCat] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<SavedLook[]>(() => loadSaved());
  const [toast, setToast] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);
  const [modal, setModal] = useState<{ type: 'name' | 'save'; value: string } | null>(null);
  const [hint, setHint] = useState(true);
  const [spin, setSpin] = useState(false);
  const [viewAngle, setViewAngle] = useState<number | undefined>(undefined);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const outerRef = useRef<Record<number, { top: string; bottom: string; dress: string }>>({});

  const category = CATEGORIES.find((c) => c.id === activeCat) || CATEGORIES[0];
  const tab: SubTab = category.tabs.find((t) => t.id === (tabByCat[activeCat] ?? category.tabs[0].id)) || category.tabs[0];
  const style = tab.kind === 'items' && tab.slot ? STYLE[String(tab.slot)] : undefined;
  const thumbKind = THUMB_KIND[tab.id] || tab.id;

  useEffect(() => saveRoster({ girls: state.girls, active: state.active }), [state.girls, state.active]);
  useEffect(() => persistSaved(saved), [saved]);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const t = window.setTimeout(() => setHint(false), 7000);
    return () => window.clearTimeout(t);
  }, []);

  const patch = (p: Partial<Look>) => dispatch({ type: 'patch', patch: p });
  const selectCat = (id: string) => { setActiveCat(id); setPanelOpen(true); };
  const selectGirl = (index: number) => {
    if (index === state.active) return;
    dispatch({ type: 'select', index });
    setToast(`Теперь ${state.girls[index].name} 💕`);
  };
  const girlLabel = (g: Look) => `${bodyShapeOf(g).name} · ${HEIGHTS.find((h) => h.id === g.height)?.name || 'Средний'} рост`;
  const selectTab = (id: string) => setTabByCat((prev) => ({ ...prev, [activeCat]: id }));

  const valueOf = (slot?: keyof Look) => {
    if (!slot) return '';
    const v = look[slot];
    return typeof v === 'boolean' ? String(v) : String(v);
  };

  const applyItem = (slot: keyof Look | undefined, value: string) => {
    if (!slot) return;
    if (slot === 'sparkles') patch({ sparkles: value === 'true' });
    else patch({ [slot]: value } as Partial<Look>);
  };

  const thumbColor = (): string => {
    if (style) return String(look[style.color]);
    switch (thumbKind) {
      case 'hair': return look.hairColor;
      case 'eyes': return look.eyeColor;
      case 'brows': return shade(look.hairColor, -0.3);
      case 'mouth':
      case 'blush': return '#ff8fb0';
      case 'faceAcc':
      case 'neckAcc': return '#ff9cc3';
      case 'pose': return look.topColor;
      case 'shape': return '#dfb2ef';
      case 'bust': return '#ffb3d1';
      case 'height': return '#a9c8ff';
      case 'sparkles': return '#ffe48a';
      case 'background': return '#ffffff';
      default: return '#ffd2e2';
    }
  };

  const activePattern = style?.pattern ? (look[style.pattern] as PatternId) : 'none';

  const applySet = (set: typeof LINGERIE_SETS[number]) => {
    patch({
      bra: set.bra, panty: set.panty,
      braColor: set.color, pantyColor: set.color,
      braPattern: set.pattern, pantyPattern: set.pattern,
    });
    if (!isPeek) setToast(`«${set.name}» · жми «Показать бельё» ✨`);
  };

  const isPeek = look.top === 'none' && look.bottom === 'none' && look.dress === 'none';
  const togglePeek = () => {
    if (!isPeek) {
      outerRef.current[state.active] = { top: look.top, bottom: look.bottom, dress: look.dress };
      patch({ top: 'none', bottom: 'none', dress: 'none' });
      setToast('Бельё на виду ✨');
    } else {
      const outer = outerRef.current[state.active] || { top: DEFAULT_LOOK.top, bottom: DEFAULT_LOOK.bottom, dress: 'none' };
      patch(outer);
      setToast('Одежда снова на месте');
    }
  };

  const saveLook = (title: string) => {
    const entry: SavedLook = {
      id: `look_${Date.now()}`,
      title: title.trim() || `Образ ${saved.length + 1}`,
      look: { ...look, name: title.trim() || look.name },
      createdAt: Date.now(),
    };
    setSaved((prev) => [entry, ...prev]);
    setModal(null);
    setToast('Образ сохранён 💖');
  };

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `кастом-каст-${look.name || 'тянка'}.png`;
      a.click();
      setToast('Открытка сохранена 📸');
    } catch {
      setToast('Не получилось сохранить картинку');
    }
  };

  const swatches = useMemo(() => style?.palette || [], [style]);
  const colorLabel = style ? (COLOR_NAMES[String(look[style.color])] || String(look[style.color])) : '';

  /* --------------------------------------------------------------- render */

  return (
    <div className="app-shell">
      <div className="app">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark">✦</span>
            <div className="brand-text">
              <h1>Кастом Каст <span className="brand-sparkle">✨</span></h1>
              <p>создай свою тянку</p>
            </div>
          </div>
          <div className="top-actions">
            <button type="button" className="icon-btn" title="Отменить" aria-label="Отменить"
              disabled={!state.past[state.active].length} onClick={() => dispatch({ type: 'undo' })}>
              <Icon name="undo" size={19} />
            </button>
            <button type="button" className="icon-btn" title="Случайный образ" aria-label="Случайный образ"
              onClick={() => { dispatch({ type: 'replace', look: randomLook(look) }); setToast('Новый образ! 🎲'); }}>
              <Icon name="dice" size={19} />
            </button>
            <button type="button" className="icon-btn" title="Сохранить образ" aria-label="Сохранить образ"
              onClick={() => setModal({ type: 'save', value: `${look.name} · новый образ` })}>
              <Icon name="save" size={19} />
            </button>
            <button type="button" className={`icon-btn ${spin ? 'accent' : ''}`} title="Вращать" aria-label="Вращать"
              aria-pressed={spin} onClick={() => setSpin((v) => !v)}>
              <Icon name="rotate" size={19} />
            </button>
            <button type="button" className="icon-btn accent" title="Скачать открытку" aria-label="Скачать открытку" onClick={download}>
              <Icon name="download" size={19} />
            </button>
          </div>
        </header>

        <main className="stage">
          <div className="stage-glow" />
          <div className="girls-rail" aria-label="Три героини">
            {state.girls.map((g, i) => (
              <button type="button" key={i}
                className={`girl-chip ${i === state.active ? 'is-active' : ''}`}
                onClick={() => selectGirl(i)}
                title={`${g.name} · ${girlLabel(g)}`}
                aria-label={`Выбрать героиню ${g.name}`} aria-pressed={i === state.active}>
                <Portrait3D look={g} className="girl-chip-avatar" />
                <span className="girl-chip-name">{g.name}</span>
                {i === state.active && <span className="girl-chip-dot" />}
              </button>
            ))}
          </div>
          <div className="avatar-frame">
            <Avatar3D look={look} className="avatar-svg" canvasRef={canvasRef} spinning={spin} angle={viewAngle} interactive />
            <div className="corner-deco top-left">✿</div>
            <div className="corner-deco top-right">✧</div>
          </div>
          <button type="button" className="name-tag" onClick={() => setModal({ type: 'name', value: look.name })}>
            <span className="name-heart">♥</span>
            <span>{look.name || 'Без имени'}</span>
            <Icon name="edit" size={14} />
          </button>
          {hint && <div className="hint">Крути тянку пальцем ↔ · гардероб внизу <span>↓</span></div>}
          <div className="stage-badge">3D · {(category.label)}</div>
        </main>

        <section className={`panel ${panelOpen ? '' : 'is-closed'}`} aria-label="Гардероб">
          <div className="panel-handle-row">
            <span className="panel-handle" />
            <span className="panel-title">Гардероб</span>
            <button type="button" className="panel-toggle" onClick={() => setPanelOpen((v) => !v)} aria-label={panelOpen ? 'Свернуть гардероб' : 'Открыть гардероб'}>
              <span className={`chevron ${panelOpen ? '' : 'up'}`} />
            </button>
          </div>

          <nav className="cats" aria-label="Категории">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c.id}
                className={`cat ${activeCat === c.id ? 'is-active' : ''}`}
                style={{ '--cat-color': c.color } as CSSProperties}
                onClick={() => selectCat(c.id)}
              >
                <span className="cat-icon"><Icon name={c.icon} size={21} /></span>
                <span className="cat-label">{c.label}</span>
              </button>
            ))}
          </nav>

          {panelOpen && (
            <>
              <div className="tabs">
                {category.tabs.map((t) => (
                  <Chip key={t.id} active={t.id === tab.id} onClick={() => selectTab(t.id)}>{t.label}</Chip>
                ))}
                {activeCat === 'lingerie' && (
                  <Chip active={isPeek} className="peek-chip" onClick={togglePeek}>
                    {isPeek ? 'Надеть одежду' : 'Показать бельё'}
                  </Chip>
                )}
              </div>

              {style && (
                <div className="customize">
                  <div className="cust-row">
                    <span className="cust-label">Цвет</span>
                    <div className="cust-scroll">
                      {swatches.map((c) => (
                        <ColorDot key={c} color={c} size={28} active={look[style.color] === c}
                          onClick={() => patch({ [style.color]: c } as Partial<Look>)} />
                      ))}
                    </div>
                    <span className="cust-value">{colorLabel}</span>
                  </div>
                  {style.pattern && (
                    <div className="cust-row">
                      <span className="cust-label">Узор</span>
                      <div className="cust-scroll">
                        {PATTERNS.map((p) => (
                          <Chip key={p.id} active={look[style.pattern!] === p.id}
                            className="pattern-chip" onClick={() => patch({ [style.pattern!]: p.id } as Partial<Look>)}>
                            {p.name}
                          </Chip>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid-area" key={`${activeCat}-${tab.id}`}>
                {tab.id === 'shape' && (
                  <p className="grid-note">Сейчас: {bodyShapeOf(look).desc.toLowerCase()}. Фигура меняется у каждой тянки отдельно ✨</p>
                )}
                {/* colors / palette */}
                {(tab.kind === 'palette' || tab.kind === 'colors') && (
                  <div className="grid">
                    {(tab.colors || []).map((c) => (
                      <button type="button" key={c}
                        className={`item-card swatch-card ${valueOf(tab.slot) === c ? 'is-active' : ''}`}
                        onClick={() => applyItem(tab.slot, c)}>
                        <span className="swatch-card-inner">
                          <ColorDot color={c} size={42} active={valueOf(tab.slot) === c} />
                        </span>
                        <span className="item-name">{c === 'none' ? 'Без бликов' : (COLOR_NAMES[c] || c)}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* ordinary item lists */}
                {tab.kind === 'items' && (
                  <div className="grid">
                    {(tab.slot === 'sparkles' ? SPARKLE_ITEMS : (tab.items || [])).map((item) => (
                      <button type="button" key={item.id}
                        className={`item-card ${valueOf(tab.slot) === item.id ? 'is-active' : ''}`}
                        onClick={() => applyItem(tab.slot, item.id)}>
                        <span className="thumb-wrap">
                          <Thumb kind={thumbKind} id={item.id} color={thumbColor()} pattern={activePattern} size={62} />
                          {item.emoji && <span className="thumb-emoji">{item.emoji}</span>}
                          {valueOf(tab.slot) === item.id && <span className="item-check"><Icon name="check" size={12} stroke="#fff" /></span>}
                        </span>
                        <span className="item-name">{item.name}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* lingerie sets */}
                {tab.kind === 'sets' && (
                  <>
                    <p className="grid-note">Готовые комплекты — бра и трусики сразу вместе 💕</p>
                    <div className="grid">
                      {LINGERIE_SETS.map((set) => (
                        <button type="button" key={set.id} className="item-card" onClick={() => applySet(set)}>
                          <span className="thumb-wrap">
                            <Thumb kind="set" id={set.id} color={set.color} pattern={set.pattern} size={62} />
                          </span>
                          <span className="item-name">{set.name}</span>
                        </button>
                      ))}
                    </div>
                    <p className="grid-note soft">Цвет и узор каждого предмета можно поменять во вкладках «Бра и топы» и «Трусики».</p>
                  </>
                )}

                {/* поворот камеры */}
                {tab.kind === 'views' && (
                  <>
                    <p className="grid-note">Тянка настоящая 3D — крути пальцем прямо на сцене, ставь ракурс или включай авто-вращение 🔄</p>
                    <div className="view-buttons">
                      {[
                        { label: 'Спереди', a: 0, emoji: '◉' },
                        { label: 'Слева', a: Math.PI / 2, emoji: '◀' },
                        { label: 'Справа', a: -Math.PI / 2, emoji: '▶' },
                        { label: 'Сзади', a: Math.PI, emoji: '◎' },
                      ].map((v) => (
                        <button type="button" key={v.label} className="view-btn"
                          onClick={() => { setSpin(false); setViewAngle(v.a); setToast(`Ракурс «${v.label}»`); }}>
                          <span className="view-emoji">{v.emoji}</span>
                          {v.label}
                        </button>
                      ))}
                    </div>
                    <button type="button" className={`save-look-btn ${spin ? 'is-on' : ''}`}
                      onClick={() => { setSpin((v) => !v); setViewAngle(undefined); }}>
                      <Icon name="rotate" size={18} /> {spin ? 'Остановить вращение' : 'Включить авто-вращение'}
                    </button>
                    <p className="grid-note soft">Сведи/разведи два пальца или покрути колесо мыши, чтобы приблизить персонажа.</p>
                  </>
                )}

                {/* three girls */}
                {tab.kind === 'girls' && (
                  <>
                    <p className="grid-note">Три героини, три характера — у каждой своя фигура и свой гардероб 💕</p>
                    <div className="girl-cards">
                      {state.girls.map((g, i) => (
                        <div className={`girl-card ${i === state.active ? 'is-active' : ''}`} key={i}>
                          <button type="button" className="girl-card-main" onClick={() => selectGirl(i)}>
                            <Portrait3D look={g} className="girl-card-avatar" />
                            <span className="girl-card-name">{g.name}</span>
                            <span className="girl-card-meta">{girlLabel(g)}</span>
                            {i === state.active && <span className="girl-card-flag">Выбрана</span>}
                          </button>
                          <button type="button" className="girl-reset"
                            onClick={() => {
                              dispatch({ type: 'resetGirl', index: i, look: { ...DEFAULT_GIRLS[i] } });
                              setToast(`${DEFAULT_GIRLS[i].name}: образ сброшен`);
                            }}>
                            Сбросить
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="grid-note soft">Все три сохраняются отдельно — переключайся кнопками слева от персонажа и одевай каждую по своему вкусу.</p>
                  </>
                )}

                {/* saved & preset looks */}
                {tab.kind === 'looks' && (
                  <>
                    <button type="button" className="save-look-btn"
                      onClick={() => setModal({ type: 'save', value: `${look.name} · новый образ` })}>
                      <Icon name="save" size={18} /> Сохранить текущий образ
                    </button>
                    <p className="grid-note">Готовые образы</p>
                    <div className="grid looks-grid">
                      {PRESET_LOOKS.map((p) => (
                        <button type="button" key={p.id} className="look-card"
                          onClick={() => { dispatch({ type: 'replace', look: { ...p.look } }); setToast(`Образ «${p.name}»`); }}>
                          <Portrait3D look={p.look} className="look-avatar" />
                          <span className="item-name">{p.name}</span>
                        </button>
                      ))}
                    </div>
                    <p className="grid-note">Мои образы {saved.length ? `· ${saved.length}` : ''}</p>
                    {saved.length === 0 ? (
                      <p className="grid-note soft">Пока пусто — нажми «Сохранить текущий образ», и он появится здесь.</p>
                    ) : (
                      <div className="grid looks-grid">
                        {saved.map((s) => (
                          <div className="look-card-wrap" key={s.id}>
                            <button type="button" className="look-card"
                              onClick={() => { dispatch({ type: 'replace', look: { ...s.look } }); setToast(`Образ «${s.title}»`); }}>
                              <Portrait3D look={s.look} className="look-avatar" />
                              <span className="item-name">{s.title}</span>
                            </button>
                            <button type="button" className="look-delete" aria-label="Удалить образ"
                              onClick={() => { setSaved((prev) => prev.filter((x) => x.id !== s.id)); setToast('Образ удалён'); }}>
                              <Icon name="trash" size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </section>

        {toast && <div className="toast">{toast}</div>}

        {modal && (
          <div className="modal-backdrop" onClick={() => setModal(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>{modal.type === 'name' ? 'Как зовут тянку?' : 'Название образа'}</h2>
              <p>{modal.type === 'name' ? 'Имя появится на открытке.' : 'Так образ будет называться в коллекции.'}</p>
              <input
                autoFocus
                maxLength={28}
                value={modal.value}
                onChange={(e) => setModal({ ...modal, value: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') modal.type === 'name' ? (patch({ name: modal.value.trim() || 'Тянка' }), setModal(null)) : saveLook(modal.value);
                  if (e.key === 'Escape') setModal(null);
                }}
              />
              <div className="modal-actions">
                <button type="button" className="btn ghost" onClick={() => setModal(null)}>Отмена</button>
                <button type="button" className="btn primary"
                  onClick={() => modal.type === 'name'
                    ? (patch({ name: modal.value.trim() || 'Тянка' }), setModal(null))
                    : saveLook(modal.value)}>
                  Готово
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
