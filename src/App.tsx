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
  future: Look[][];
}

type Action =
  | { type: 'patch'; patch: Partial<Look> }
  | { type: 'replace'; look: Look }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'select'; index: number }
  | { type: 'resetGirl'; index: number; look: Look };

export function reducer(state: GameState, action: Action): GameState {
  const i = state.active;
  const change = (look: Look): GameState => ({
    ...state,
    girls: state.girls.map((g, k) => (k === i ? look : g)),
    past: state.past.map((p, k) => (k === i ? [...p.slice(-29), state.girls[i]] : p)),
    future: state.future.map((f, k) => (k === i ? [] : f)),
  });
  switch (action.type) {
    case 'patch': return change({ ...state.girls[i], ...action.patch });
    case 'replace': return change(action.look);
    case 'undo': {
      const h = state.past[i];
      if (!h.length) return state;
      const prev = h[h.length - 1];
      return {
        ...state,
        girls: state.girls.map((g, k) => (k === i ? prev : g)),
        past: state.past.map((p, k) => (k === i ? p.slice(0, -1) : p)),
        future: state.future.map((f, k) => (k === i ? [...f, state.girls[i]] : f)),
      };
    }
    case 'redo': {
      const h = state.future[i];
      if (!h.length) return state;
      const next = h[h.length - 1];
      return {
        ...state,
        girls: state.girls.map((g, k) => (k === i ? next : g)),
        future: state.future.map((f, k) => (k === i ? f.slice(0, -1) : f)),
        past: state.past.map((p, k) => (k === i ? [...p, state.girls[i]] : p)),
      };
    }
    case 'select': return { ...state, active: action.index };
    case 'resetGirl':
      return {
        ...state,
        girls: state.girls.map((g, k) => (k === action.index ? action.look : g)),
        past: state.past.map((p, k) => (k === action.index ? [] : p)),
        future: state.future.map((f, k) => (k === action.index ? [] : f)),
      };
  }
}

function initialState(): GameState {
  const stored = loadRoster();
  if (stored) return { girls: stored.girls.map((g) => ({ ...DEFAULT_LOOK, ...g })), active: stored.active, past: [[], [], []], future: [[], [], []] };
  const previous = loadCurrent();
  return { girls: DEFAULT_GIRLS.map((g, i) => (i === 0 && previous ? { ...g, ...previous } : g)), active: 0, past: [[], [], []], future: [[], [], []] };
}

/* --------------------------------------------------------------- constants */

interface StyleControl { color: keyof Look; pattern?: keyof Look; palette: string[] }

const STYLE: Record<string, StyleControl> = {
  top: { color: 'topColor', pattern: 'topPattern', palette: CLOTHES_COLORS },
  bottom: { color: 'bottomColor', pattern: 'bottomPattern', palette: CLOTHES_COLORS },
  dress: { color: 'dressColor', pattern: 'dressPattern', palette: CLOTHES_COLORS },
  bra: { color: 'braColor', pattern: 'braPattern', palette: LINGERIE_COLORS },
  panty: { color: 'pantyColor', pattern: 'pantyPattern', palette: LINGERIE_COLORS },
  stockings: { color: 'stockingsColor', palette: CLOTHES_COLORS },
  shoes: { color: 'shoesColor', palette: CLOTHES_COLORS },
  headAcc: { color: 'headAccColor', palette: CLOTHES_COLORS },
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

interface GroupDef { id: string; label: string; icon: string; cats: string[] }

const GROUPS: GroupDef[] = [
  { id: 'body', label: 'Тело', icon: 'body', cats: ['body'] },
  { id: 'parts', label: 'Части тела', icon: 'face', cats: ['hair', 'face', 'acc'] },
  { id: 'clothing', label: 'Одежда', icon: 'shirt', cats: ['clothes', 'lingerie', 'shoes'] },
  { id: 'customize', label: 'Настройка', icon: 'palette', cats: ['scene'] },
  { id: 'presets', label: 'Образы', icon: 'bookmark', cats: ['looks'] },
];

const TAB_ICON: Record<string, string> = {
  style: 'hair', color: 'palette', highlight: 'sparkle', eyes: 'face', eyeColor: 'palette',
  skin: 'body', brows: 'face', mouth: 'face', blush: 'face',
  top: 'shirt', bottom: 'shirt', dress: 'shirt', bra: 'heart', panty: 'heart', sets: 'heart',
  stockings: 'shoe', shoes: 'shoe', head: 'sparkle', face: 'sparkle', neck: 'sparkle',
  background: 'image', pose: 'body', sparkles: 'sparkle', view: 'rotate',
  shape: 'body', bust: 'body', height: 'body', saved: 'bookmark', girls: 'body',
};

const VIEW_ANGLES = [
  { label: 'Спереди', a: 0 }, { label: 'Слева', a: Math.PI / 2 },
  { label: 'Справа', a: -Math.PI / 2 }, { label: 'Сзади', a: Math.PI },
];

/* --------------------------------------------------------------- small ui */

function Chip({ active, children, onClick, className = '' }: {
  active?: boolean; children: ReactNode; onClick: () => void; className?: string;
}) {
  return <button type="button" className={`chip ${active ? 'is-active' : ''} ${className}`} onClick={onClick}>{children}</button>;
}

/* ------------------------------------------------------------------- main */

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const look = state.girls[state.active];
  const [groupId, setGroupId] = useState('clothing');
  const [activeTabId, setActiveTabId] = useState('top');
  const [saved, setSaved] = useState<SavedLook[]>(() => loadSaved());
  const [toast, setToast] = useState<string | null>(null);
  const [modal, setModal] = useState<{ type: 'name' | 'save' | 'help' | 'settings' | 'filter'; value: string } | null>(null);
  const [hint, setHint] = useState(true);
  const [spin, setSpin] = useState(false);
  const [viewAngle, setViewAngle] = useState<number | undefined>(undefined);
  const [checkMode, setCheckMode] = useState(false);
  const [poseMode, setPoseMode] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const outerRef = useRef<Record<number, { top: string; bottom: string; dress: string }>>({});

  const group = GROUPS.find((g) => g.id === groupId) || GROUPS[0];
  const tabs: (SubTab & { catId: string })[] = useMemo(() => group.cats.flatMap((catId) => {
    const cat = CATEGORIES.find((c) => c.id === catId);
    return (cat?.tabs || []).map((t) => ({ ...t, catId }));
  }), [group]);
  const tab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const style = tab.kind === 'items' && tab.slot ? STYLE[String(tab.slot)] : undefined;
  const thumbKind = THUMB_KIND[tab.id] || tab.id;

  useEffect(() => saveRoster({ girls: state.girls, active: state.active }), [state.girls, state.active]);
  useEffect(() => persistSaved(saved), [saved]);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const t = window.setTimeout(() => setHint(false), 6500);
    return () => window.clearTimeout(t);
  }, []);

  const patch = (p: Partial<Look>) => dispatch({ type: 'patch', patch: p });
  const selectGroup = (id: string) => {
    const g = GROUPS.find((x) => x.id === id) || GROUPS[0];
    const first = (CATEGORIES.find((c) => c.id === g.cats[0])?.tabs || [])[0];
    setGroupId(id);
    if (first) setActiveTabId(first.id);
    setCheckMode(false);
  };
  const selectTab = (t: SubTab) => { setActiveTabId(t.id); setPoseMode(false); };
  const selectGirl = (index: number) => {
    if (index === state.active) return;
    dispatch({ type: 'select', index });
    setToast(`Теперь ${state.girls[index].name} 💕`);
  };
  const girlLabel = (g: Look) => `${bodyShapeOf(g).name} · ${HEIGHTS.find((h) => h.id === g.height)?.name || 'Средний'} рост`;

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
      case 'mouth': case 'blush': return '#ff8fb0';
      case 'faceAcc': case 'neckAcc': return '#ff9cc3';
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
    patch({ bra: set.bra, panty: set.panty, braColor: set.color, pantyColor: set.color, braPattern: set.pattern, pantyPattern: set.pattern });
    if (!isPeek) setToast(`«${set.name}» · жми «Показать бельё» ✨`);
  };

  const isPeek = look.top === 'none' && look.bottom === 'none' && look.dress === 'none';
  const togglePeek = () => {
    if (!isPeek) {
      outerRef.current[state.active] = { top: look.top, bottom: look.bottom, dress: look.dress };
      patch({ top: 'none', bottom: 'none', dress: 'none' });
      setToast('Бельё на виду ✨');
    } else {
      patch(outerRef.current[state.active] || { top: DEFAULT_LOOK.top, bottom: DEFAULT_LOOK.bottom, dress: 'none' });
      setToast('Одежда снова на месте');
    }
  };

  const saveLook = (title: string) => {
    const entry: SavedLook = {
      id: `look_${Date.now()}`, title: title.trim() || `Образ ${saved.length + 1}`,
      look: { ...look, name: title.trim() || look.name }, createdAt: Date.now(),
    };
    setSaved((prev) => [entry, ...prev]);
    setModal(null);
    setToast('Образ сохранён 💖');
  };

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `кастом-каст-${look.name || 'тянка'}.png`;
      a.click();
      setToast('Открытка сохранена 📸');
    } catch { setToast('Не получилось сохранить картинку'); }
  };

  const currentItemName = () => {
    if (tab.kind === 'palette' || tab.kind === 'colors') {
      const v = valueOf(tab.slot);
      return `${tab.label}: ${v === 'none' ? 'нет' : (COLOR_NAMES[v] || v)}`;
    }
    if (tab.kind === 'items') {
      const list = tab.slot === 'sparkles' ? SPARKLE_ITEMS : (tab.items || []);
      return list.find((i) => i.id === valueOf(tab.slot))?.name || tab.label;
    }
    return tab.label;
  };

  const colorLabel = style ? (COLOR_NAMES[String(look[style.color])] || String(look[style.color])) : '';
  const canUndo = !!state.past[state.active].length;
  const canRedo = !!state.future[state.active].length;
  const items = tab.kind === 'items' ? (tab.slot === 'sparkles' ? SPARKLE_ITEMS : (tab.items || [])) : [];
  const showPeek = ['bra', 'panty', 'sets'].includes(tab.id);

  /* --------------------------------------------------------------- render */

  return (
    <div className={`app-shell ${checkMode ? 'check' : ''}`}>
      <div className="app">
        <main className="stage">
          <Avatar3D look={look} className="avatar-svg" canvasRef={canvasRef} spinning={spin} angle={viewAngle} />
          {hint && !checkMode && <div className="hint">Крути модельку пальцем ↔ · два пальца — зум</div>}
          {!checkMode && <div className="stage-badge">3D · {group.label}</div>}
        </main>

        {!checkMode && (
          <>
            <div className="side-left">
              <button type="button" className="share-btn" aria-label="Поделиться открыткой" onClick={download}>
                <span className="share-dots"><i /><i /><i /></span>
              </button>
              <button type="button" className="help-btn" onClick={() => setModal({ type: 'help', value: '' })}>
                <b>?</b><span>Помощь</span>
              </button>
              <div className="girl-rail" aria-label="Три героини">
                {state.girls.map((g, i) => (
                  <button type="button" key={i} className={`girl-mini ${i === state.active ? 'is-active' : ''}`}
                    title={`${g.name} · ${girlLabel(g)}`} aria-label={`Выбрать ${g.name}`} aria-pressed={i === state.active}
                    onClick={() => selectGirl(i)}>
                    <Portrait3D look={g} className="girl-mini-img" />
                    <span>{g.name}</span>
                  </button>
                ))}
              </div>
              <button type="button" className={`play-btn ${spin ? 'is-on' : ''}`} onClick={() => setSpin((v) => !v)}>
                <span className="play-icon">{spin ? '❚❚' : '▶'}</span>
                <span>{spin ? 'Пауза' : 'Старт'}</span>
              </button>
              <div className="zoom-pair">
                <button type="button" aria-label="Приблизить" onClick={() => window.dispatchEvent(new CustomEvent('cc-zoom', { detail: -1 }))}>＋</button>
                <button type="button" aria-label="Отдалить" onClick={() => window.dispatchEvent(new CustomEvent('cc-zoom', { detail: 1 }))}>−</button>
              </div>
            </div>

            <div className="side-right">
              <button type="button" className="round-btn" disabled={!canUndo} onClick={() => dispatch({ type: 'undo' })} aria-label="Отменить">
                <Icon name="undo" size={22} /><span>Отмена</span>
              </button>
              <button type="button" className={`round-btn ${canRedo ? '' : 'is-off'}`} disabled={!canRedo}
                onClick={() => dispatch({ type: 'redo' })} aria-label="Повторить">
                <Icon name="redo" size={22} /><span>Повтор</span>
              </button>
              <button type="button" className="filter-btn" onClick={() => setModal({ type: 'filter', value: '' })}>
                <span className="funnel">▼</span><span>Поиск /<br />Фильтр</span>
              </button>
            </div>

            <div className="name-tag" onClick={() => setModal({ type: 'name', value: look.name })}>
              <span className="name-heart">♥</span><span>{look.name || 'Без имени'}</span><Icon name="edit" size={12} />
            </div>

            <section className="dock" aria-label="Гардероб">
              <div className="preset-row">
                {PRESET_LOOKS.map((p) => (
                  <button type="button" key={p.id} className="preset-card" title={p.name}
                    onClick={() => { dispatch({ type: 'replace', look: { ...p.look } }); setToast(`Образ «${p.name}»`); }}>
                    <Portrait3D look={p.look} className="preset-img" />
                  </button>
                ))}
              </div>

              <div className="item-bar">
                <span className="item-bar-title">{currentItemName()}</span>
                <div className="item-bar-actions">
                  {showPeek && <button type="button" className={`mini-chip ${isPeek ? 'is-on' : ''}`} onClick={togglePeek}>
                    {isPeek ? 'Надеть' : 'Бельё'}</button>}
                  <button type="button" className="display-all" onClick={() => setModal({ type: 'filter', value: '' })}>Показать все</button>
                </div>
              </div>

              {style && (
                <div className="customize">
                  <span className="cust-label">Цвет</span>
                  <div className="cust-scroll">
                    {style.palette.map((c) => (
                      <button type="button" key={c} className={`color-dot ${look[style.color] === c ? 'is-active' : ''}`}
                        style={{ background: c }} aria-label={COLOR_NAMES[c] || c}
                        onClick={() => patch({ [style.color]: c } as Partial<Look>)} />
                    ))}
                  </div>
                  <span className="cust-value">{colorLabel}</span>
                  {style.pattern && (
                    <div className="cust-patterns">
                      {PATTERNS.map((p) => (
                        <Chip key={p.id} active={look[style.pattern!] === p.id} className="pattern-chip"
                          onClick={() => patch({ [style.pattern!]: p.id } as Partial<Look>)}>{p.name}</Chip>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="item-grid" key={`${group.id}-${tab.id}`}>
                  {(tab.kind === 'items' || tab.kind === 'palette' || tab.kind === 'colors') && (
                    <>
                      <button type="button" className="item-card special" onClick={() => {
                        const none = items.find((i) => i.id === 'none');
                        if (none) applyItem(tab.slot, 'none');
                        else if (tab.colors?.includes('none')) applyItem(tab.slot, 'none');
                        else setToast('Убрать нельзя — выбери другой предмет');
                      }}><span className="glyph">⊘</span><span className="card-label">Нет</span></button>
                      <button type="button" className="item-card special" onClick={() => {
                        if (tab.kind === 'items') applyItem(tab.slot, items[Math.floor(Math.random() * items.length)].id);
                        else applyItem(tab.slot, (tab.colors || [])[Math.floor(Math.random() * (tab.colors || []).length)]);
                      }}><span className="glyph random-glyph">⤫</span><span className="card-label">Случайно</span></button>
                    </>
                  )}

                  {(tab.kind === 'palette' || tab.kind === 'colors') && (tab.colors || []).filter((c) => c !== 'none').map((c) => (
                    <button type="button" key={c} className={`item-card swatch-card ${valueOf(tab.slot) === c ? 'is-active' : ''}`}
                      onClick={() => applyItem(tab.slot, c)}>
                      <span className="swatch" style={{ background: c }} />
                      <span className="card-label">{COLOR_NAMES[c] || c}</span>
                    </button>
                  ))}

                  {tab.kind === 'items' && items.filter((i) => i.id !== 'none').map((item) => (
                    <button type="button" key={item.id} className={`item-card ${valueOf(tab.slot) === item.id ? 'is-active' : ''}`}
                      onClick={() => applyItem(tab.slot, item.id)}>
                      <Thumb kind={thumbKind} id={item.id} color={thumbColor()} pattern={activePattern} size={58} />
                      <span className="card-label">{item.name}</span>
                    </button>
                  ))}

                  {tab.kind === 'sets' && LINGERIE_SETS.map((set) => (
                    <button type="button" key={set.id} className="item-card" onClick={() => applySet(set)}>
                      <Thumb kind="set" id={set.id} color={set.color} pattern={set.pattern} size={58} />
                      <span className="card-label">{set.name}</span>
                    </button>
                  ))}

                  {tab.kind === 'views' && VIEW_ANGLES.map((v) => (
                    <button type="button" key={v.label} className="item-card" onClick={() => { setSpin(false); setViewAngle(v.a); }}>
                      <span className="glyph angle-glyph">↻</span><span className="card-label">{v.label}</span>
                    </button>
                  ))}

                  {tab.kind === 'looks' && (
                    <>
                      <button type="button" className="item-card special" onClick={() => setModal({ type: 'save', value: `${look.name} · новый образ` })}>
                        <span className="glyph">＋</span><span className="card-label">Сохранить</span>
                      </button>
                      {saved.map((s) => (
                        <div className="card-wrap" key={s.id}>
                          <button type="button" className="item-card" onClick={() => { dispatch({ type: 'replace', look: { ...s.look } }); setToast(`Образ «${s.title}»`); }}>
                            <Portrait3D look={s.look} className="card-portrait" /><span className="card-label">{s.title}</span>
                          </button>
                          <button type="button" className="card-delete" aria-label="Удалить" onClick={() => setSaved((prev) => prev.filter((x) => x.id !== s.id))}>
                            <Icon name="close" size={11} />
                          </button>
                        </div>
                      ))}
                    </>
                  )}

                  {tab.kind === 'girls' && state.girls.map((g, i) => (
                    <button type="button" key={i} className={`item-card ${i === state.active ? 'is-active' : ''}`} onClick={() => selectGirl(i)}>
                      <Portrait3D look={g} className="card-portrait" /><span className="card-label">{g.name}</span>
                    </button>
                  ))}
              </div>

              {poseMode && (
                <div className="pose-switch">
                  <button type="button" className="pose-btn" onClick={() => { setActiveTabId('pose'); setToast('Выбор позы'); }}>Поза</button>
                  <button type="button" className="pose-btn" onClick={() => { setActiveTabId('mouth'); setToast('Выбор эмоции'); }}>Эмоция</button>
                </div>
              )}

              <div className="category-strip" aria-label="Категории предметов">
                {tabs.map((t) => (
                  <button type="button" key={`${t.catId}-${t.id}`} className={`strip-card ${t.id === tab.id ? 'is-active' : ''}`}
                    onClick={() => selectTab(t)} title={t.label}>
                    <Icon name={TAB_ICON[t.id] || 'sparkle'} size={26} />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              <div className="gold-row">
                {GROUPS.map((g) => (
                  <button type="button" key={g.id} className={`gold-btn ${groupId === g.id && !poseMode ? 'is-active' : ''}`}
                    onClick={() => { selectGroup(g.id); setPoseMode(false); }}>
                    <Icon name={g.icon} size={21} /><span>{g.label}</span>
                  </button>
                ))}
                <button type="button" className="gold-btn" onClick={() => { dispatch({ type: 'replace', look: randomLook(look) }); setToast('Случайный образ! 🎲'); }}>
                  <Icon name="dice" size={21} /><span>Случайно</span>
                </button>
              </div>

              <div className="color-row">
                <button type="button" className="color-btn pink" onClick={() => setModal({ type: 'save', value: `${look.name} · новый образ` })}>
                  <Icon name="save" size={20} /><span>Сохранить / Выход</span>
                </button>
                <button type="button" className="color-btn blue" onClick={() => setModal({ type: 'settings', value: '' })}>
                  <Icon name="settings" size={20} /><span>Настройки</span>
                </button>
                <button type="button" className="color-btn green" onClick={() => { setCheckMode(true); setToast('Осмотр модели — нажми «Вернуться»'); }}>
                  <Icon name="check" size={20} /><span>Осмотр</span>
                </button>
                <button type="button" className="color-btn purple" onClick={() => { setGroupId('customize'); setActiveTabId('background'); setCheckMode(false); }}>
                  <Icon name="image" size={20} /><span>Фон</span>
                </button>
                <button type="button" className={`color-btn orange ${poseMode ? 'is-active' : ''}`}
                  onClick={() => { setPoseMode((v) => !v); if (!poseMode) { setGroupId('customize'); setActiveTabId('pose'); setCheckMode(false); } }}>
                  <Icon name="body" size={20} /><span>Позы / Эмоции</span>
                </button>
                <button type="button" className="color-btn gold is-active" onClick={() => { selectGroup('clothing'); setPoseMode(false); }}>
                  <Icon name="grid" size={20} /><span>Кастом</span>
                </button>
              </div>
            </section>
          </>
        )}

        {checkMode && (
          <button type="button" className="back-btn" onClick={() => setCheckMode(false)}>
            <Icon name="settings" size={18} /> Вернуться
          </button>
        )}

        {toast && <div className="toast">{toast}</div>}

        {modal && (
          <div className="modal-backdrop" onClick={() => setModal(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              {modal.type === 'help' && (
                <>
                  <h2>Помощь ✦</h2>
                  <p>Крути модельку пальцем влево-вправо, своди пальцы для зума. Нижние жёлтые кнопки — разделы гардероба, белые полоски — категории предметов. «Осмотр» скрывает интерфейс, «Позы / Эмоции» меняет позу и выражение лица. Бельё настраивается в разделе «Одежда» → «Бра и топы» / «Трусики» / «Комплекты».</p>
                </>
              )}
              {modal.type === 'settings' && (
                <>
                  <h2>Настройки ⚙</h2>
                  <div className="settings-list">
                    <button type="button" onClick={() => { setSpin((v) => !v); setToast('Авто-вращение переключено'); }}>
                      <Icon name="rotate" size={18} /> Авто-вращение <b>{spin ? 'вкл' : 'выкл'}</b>
                    </button>
                    <button type="button" onClick={() => { patch({ sparkles: !look.sparkles }); setToast('Блёстки переключены'); }}>
                      <Icon name="sparkle" size={18} /> Блёстки <b>{look.sparkles ? 'вкл' : 'выкл'}</b>
                    </button>
                    <button type="button" onClick={download}><Icon name="download" size={18} /> Скачать открытку</button>
                    <button type="button" onClick={() => { dispatch({ type: 'resetGirl', index: state.active, look: { ...DEFAULT_GIRLS[state.active] } }); setModal(null); setToast('Образ сброшен'); }}>
                      <Icon name="undo" size={18} /> Сбросить героиню
                    </button>
                  </div>
                </>
              )}
              {modal.type === 'filter' && (
                <>
                  <h2>Все разделы 🔎</h2>
                  <div className="filter-list">
                    {GROUPS.map((g) => (
                      <div key={g.id} className="filter-group">
                        <b>{g.label}</b>
                        <div>
                          {g.cats.flatMap((catId) => (CATEGORIES.find((c) => c.id === catId)?.tabs || []).map((t) => (
                            <Chip key={`${catId}-${t.id}`} active={t.id === tab.id}
                              onClick={() => { setGroupId(g.id); setActiveTabId(t.id); setPoseMode(false); setModal(null); }}>{t.label}</Chip>
                          )))} 
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {(modal.type === 'name' || modal.type === 'save') && (
                <>
                  <h2>{modal.type === 'name' ? 'Как зовут тянку?' : 'Название образа'}</h2>
                  <p>{modal.type === 'name' ? 'Имя появится на открытке.' : 'Так образ будет называться в коллекции.'}</p>
                  <input autoFocus maxLength={28} value={modal.value}
                    onChange={(e) => setModal({ ...modal, value: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') modal.type === 'name'
                        ? (patch({ name: modal.value.trim() || 'Тянка' }), setModal(null)) : saveLook(modal.value);
                      if (e.key === 'Escape') setModal(null);
                    }} />
                </>
              )}
              <div className="modal-actions">
                <button type="button" className="btn ghost" onClick={() => setModal(null)}>Закрыть</button>
                {(modal.type === 'name' || modal.type === 'save') && (
                  <button type="button" className="btn primary" onClick={() => modal.type === 'name'
                    ? (patch({ name: modal.value.trim() || 'Тянка' }), setModal(null)) : saveLook(modal.value)}>Готово</button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
