import type { ItemDef, Look, PatternId, SubTab } from '../types';

export const SKIN_COLORS = [
  { id: '#fff0e6', name: 'Фарфор' },
  { id: '#ffe2d2', name: 'Светлая' },
  { id: '#f8cdb4', name: 'Персик' },
  { id: '#e9b694', name: 'Тёплая' },
  { id: '#cc916f', name: 'Загар' },
  { id: '#9e664b', name: 'Глубокий' },
];

export const HAIR_COLORS = [
  { id: '#2b2236', name: 'Ночной фиолет' },
  { id: '#4a322f', name: 'Шоколад' },
  { id: '#714534', name: 'Каштан' },
  { id: '#b47a52', name: 'Карамель' },
  { id: '#eac483', name: 'Мёд' },
  { id: '#f3e8de', name: 'Платина' },
  { id: '#f49cc3', name: 'Розовый' },
  { id: '#ffc4db', name: 'Сакура' },
  { id: '#bda1ea', name: 'Лаванда' },
  { id: '#8adcc7', name: 'Мята' },
  { id: '#8cc3ef', name: 'Небо' },
  { id: '#d95360', name: 'Вишня' },
  { id: '#cfd5e6', name: 'Серебро' },
  { id: '#ffb79a', name: 'Персик' },
];

export const EYE_COLORS = [
  { id: '#8a68d8', name: 'Аметист' },
  { id: '#e778aa', name: 'Роза' },
  { id: '#55a6ea', name: 'Сапфир' },
  { id: '#47c3b5', name: 'Бирюза' },
  { id: '#7cc76d', name: 'Изумруд' },
  { id: '#e5a64b', name: 'Янтарь' },
  { id: '#df5d6c', name: 'Рубин' },
  { id: '#8290a8', name: 'Графит' },
  { id: '#8b5a44', name: 'Орех' },
  { id: '#f3cf62', name: 'Золото' },
];

export const CLOTHES_COLORS = [
  '#ffffff', '#fff2df', '#ffd2e2', '#ff9cc3', '#e7659b', '#ff8f85',
  '#e85a6a', '#d8c2ff', '#a985e6', '#a9dcff', '#6aa7e8', '#b3ecd9',
  '#8fd6a3', '#ffe48a', '#ffc29f', '#b98b6e', '#c9ccd9', '#425074', '#3a3545',
];

export const LINGERIE_COLORS = [
  '#fff9fb', '#fff0e6', '#ffd7e4', '#ff9fc6', '#e86aa4', '#e4526a',
  '#d9bfff', '#b58be6', '#b7e2ff', '#b8f0dc', '#ffe9a8', '#ffc4aa',
  '#8d5c52', '#3c3442',
];

export const PATTERNS: { id: PatternId; name: string }[] = [
  { id: 'none', name: 'Гладкий' },
  { id: 'dots', name: 'Горошек' },
  { id: 'stripes', name: 'Полоска' },
  { id: 'hearts', name: 'Сердечки' },
  { id: 'stars', name: 'Звёзды' },
  { id: 'lace', name: 'Кружево' },
  { id: 'plaid', name: 'Клетка' },
];

const it = (id: string, name: string): ItemDef => ({ id, name });

export const HAIR_STYLES: ItemDef[] = [
  it('long', 'Длинные прямые'),
  it('wavy', 'Волнистые'),
  it('bob', 'Короткий боб'),
  it('twintails', 'Два хвостика'),
  it('ponytail', 'Высокий хвост'),
  it('buns', 'Пучки'),
  it('pixie', 'Пикси'),
  it('curls', 'Кудряшки'),
];

export const EYE_STYLES: ItemDef[] = [
  it('classic', 'Большие аниме'),
  it('sparkle', 'Искрящиеся'),
  it('cat', 'Кошачьи'),
  it('sleepy', 'Сонные'),
  it('gentle', 'Нежные'),
  it('happy', 'Улыбчивые'),
  it('wink', 'Подмигивание'),
];

export const BROW_STYLES: ItemDef[] = [
  it('soft', 'Мягкие'),
  it('thin', 'Тонкие'),
  it('straight', 'Прямые'),
  it('arched', 'Дугообразные'),
];

export const MOUTH_STYLES: ItemDef[] = [
  it('smile', 'Улыбка'),
  it('open', 'Открытая улыбка'),
  it('small', 'Маленький ротик'),
  it('cat', 'Котик :3'),
  it('oh', 'Удивление'),
  it('smirk', 'Уверенная'),
];

export const BLUSH_STYLES: ItemDef[] = [
  it('none', 'Без румян'),
  it('soft', 'Мягкий румянец'),
  it('bright', 'Пылающий'),
  it('lines', 'Штрихи'),
  it('freckles', 'Веснушки'),
];

export const TOPS: ItemDef[] = [
  it('none', 'Без верха'),
  it('tee', 'Футболка оверсайз'),
  it('shirt', 'Рубашка'),
  it('sweater', 'Свитер'),
  it('crop', 'Кроп-топ'),
  it('hoodie', 'Худи'),
  it('cami', 'Тонкий топ'),
  it('bustier', 'Бюстье'),
];

export const BOTTOMS: ItemDef[] = [
  it('none', 'Без низа'),
  it('pleated', 'Плиссированная юбка'),
  it('pencil', 'Юбка-карандаш'),
  it('shorts', 'Шорты'),
  it('jeans', 'Джинсы'),
  it('frilly', 'Юбка с рюшами'),
  it('skort', 'Юбка-шорты'),
];

export const DRESSES: ItemDef[] = [
  it('none', 'Без платья'),
  it('sundress', 'Сарафан'),
  it('sailor', 'Матросское платье'),
  it('lolita', 'Платье-лолита'),
  it('hoodiedress', 'Платье-худи'),
  it('evening', 'Вечернее платье'),
  it('bunny', 'Наряд зайки'),
];

export const BRAS: ItemDef[] = [
  it('classic', 'Классический бра'),
  it('lace', 'Кружевной бра'),
  it('bralette', 'Бралетт'),
  it('sport', 'Спортивный топ'),
  it('bow', 'Бра с бантиком'),
  it('cami', 'Комбинация'),
];

export const PANTIES: ItemDef[] = [
  it('classic', 'Классические'),
  it('lace', 'Кружевные'),
  it('shorts', 'Шортики'),
  it('frilly', 'С рюшами'),
  it('bow', 'С бантиком'),
  it('highwaist', 'Высокие'),
];

export const LINGERIE_SETS: {
  id: string;
  name: string;
  bra: string;
  panty: string;
  color: string;
  pattern: PatternId;
}[] = [
  { id: 'set_milk', name: 'Молочный персик', bra: 'lace', panty: 'lace', color: '#fff9fb', pattern: 'lace' },
  { id: 'set_sakura', name: 'Лепестки сакуры', bra: 'bow', panty: 'frilly', color: '#ffd7e4', pattern: 'hearts' },
  { id: 'set_lavender', name: 'Лавандовый сон', bra: 'bralette', panty: 'classic', color: '#d9bfff', pattern: 'stars' },
  { id: 'set_mint', name: 'Мятный крем', bra: 'cami', panty: 'shorts', color: '#b8f0dc', pattern: 'dots' },
  { id: 'set_berry', name: 'Ягодный вечер', bra: 'lace', panty: 'lace', color: '#e4526a', pattern: 'lace' },
  { id: 'set_night', name: 'Ночная звезда', bra: 'bow', panty: 'bow', color: '#3c3442', pattern: 'stars' },
  { id: 'set_sky', name: 'Голубая мечта', bra: 'classic', panty: 'highwaist', color: '#b7e2ff', pattern: 'stripes' },
  { id: 'set_cocoa', name: 'Тёплое какао', bra: 'bralette', panty: 'shorts', color: '#8d5c52', pattern: 'plaid' },
];

/* ------------------------------------------------------------- forms of body */

export interface BodyShape {
  id: string;
  name: string;
  desc: string;
  width: number;   // общая ширина корпуса
  chest: number;   // ширина плеч и грудной клетки
  hips: number;    // ширина бёдер
}

export const BODY_SHAPES: BodyShape[] = [
  { id: 'slim', name: 'Стройная', desc: 'Тонкая, узкие плечи', width: 0.94, chest: 0.95, hips: 0.94 },
  { id: 'standard', name: 'Обычная', desc: 'Классические пропорции', width: 1, chest: 1, hips: 1 },
  { id: 'soft', name: 'Мягкая', desc: 'Мягкие округлые формы', width: 1.08, chest: 1.04, hips: 1.12 },
  { id: 'curvy', name: 'Пышная', desc: 'Выраженные бёдра и талия', width: 1.04, chest: 1.06, hips: 1.2 },
  { id: 'sport', name: 'Спортивная', desc: 'Шире плечи, подтянутая', width: 1.02, chest: 1.13, hips: 0.97 },
];

export const BUST_SIZES: ItemDef[] = [
  it('small', 'Маленькая'),
  it('medium', 'Средняя'),
  it('large', 'Большая'),
];

export const HEIGHTS: ItemDef[] = [
  it('mini', 'Мини'),
  it('normal', 'Средний'),
  it('tall', 'Высокий'),
];

export const BUST_FACTOR: Record<string, number> = { small: 0.94, medium: 1, large: 1.1 };
export const HEIGHT_FACTOR: Record<string, number> = { mini: 0.93, normal: 1, tall: 1.07 };

export function bodyShapeOf(look: Look): BodyShape {
  return BODY_SHAPES.find((b) => b.id === look.body) || BODY_SHAPES[1];
}

export const STOCKINGS: ItemDef[] = [
  it('none', 'Без чулок'),
  it('socks', 'Низкие носки'),
  it('knee', 'Гольфы'),
  it('thigh', 'Чулки до бедра'),
  it('tights', 'Колготки'),
  it('fishnet', 'Сетчатые'),
];

export const SHOES: ItemDef[] = [
  it('sneakers', 'Кроссовки'),
  it('loafers', 'Лоферы'),
  it('boots', 'Ботинки'),
  it('heels', 'Туфли на каблуке'),
  it('sandals', 'Сандалии'),
  it('platform', 'Платформа'),
];

export const HEAD_ACC: ItemDef[] = [
  it('none', 'Без аксессуара'),
  it('beret', 'Берет'),
  it('bow', 'Большой бант'),
  it('cap', 'Кепка'),
  it('cat', 'Кошачьи ушки'),
  it('headphones', 'Наушники'),
  it('flower', 'Цветок'),
  it('halo', 'Ореол'),
  it('bunny', 'Заячьи ушки'),
];

export const FACE_ACC: ItemDef[] = [
  it('none', 'Без аксессуара'),
  it('glasses', 'Круглые очки'),
  it('star', 'Звёздочка на щеке'),
  it('bandaid', 'Пластырь'),
  it('eyepatch', 'Повязка на глаз'),
];

export const NECK_ACC: ItemDef[] = [
  it('none', 'Без аксессуара'),
  it('ribbon', 'Шейный бантик'),
  it('choker', 'Чокер'),
  it('scarf', 'Шарф'),
  it('pendant', 'Кулон'),
];

export const BACKGROUNDS: ItemDef[] = [
  it('sakura', 'Сакура'),
  it('candy', 'Конфетный'),
  it('lavender', 'Лаванда'),
  it('mint', 'Мятный сад'),
  it('night', 'Звёздная ночь'),
  it('beach', 'Летний пляж'),
  it('room', 'Уютная комната'),
  it('studio', 'Студия'),
  it('black', 'Чёрный'),
  it('mono', 'Монохром'),
];

export const POSES: ItemDef[] = [
  it('stand', 'Стоит'),
  it('wave', 'Машет рукой'),
  it('peace', 'Знак мира'),
  it('shy', 'Застенчивая'),
  it('handsUp', 'Руки вверх'),
  it('contrapposto', 'Наклон'),
  it('point', 'Показывает'),
  it('jump', 'Прыжок'),
  it('side', 'В профиль'),
  it('twirl', 'Поворот'),
];

export interface CategoryDef {
  id: string;
  label: string;
  icon: string;
  color: string;
  tabs: SubTab[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'hair', label: 'Волосы', icon: 'hair', color: '#ff9cc3',
    tabs: [
      { id: 'style', label: 'Причёска', kind: 'items', slot: 'hairStyle', items: HAIR_STYLES },
      { id: 'color', label: 'Цвет', kind: 'palette', slot: 'hairColor', colors: HAIR_COLORS.map((c) => c.id) },
      { id: 'highlight', label: 'Блики', kind: 'palette', slot: 'hairHighlight', colors: ['none', ...HAIR_COLORS.slice(4, 14).map((c) => c.id)] },
    ],
  },
  {
    id: 'face', label: 'Лицо', icon: 'face', color: '#ffb79a',
    tabs: [
      { id: 'eyes', label: 'Глаза', kind: 'items', slot: 'eyeStyle', items: EYE_STYLES },
      { id: 'eyeColor', label: 'Цвет глаз', kind: 'palette', slot: 'eyeColor', colors: EYE_COLORS.map((c) => c.id) },
      { id: 'skin', label: 'Тон кожи', kind: 'palette', slot: 'skin', colors: SKIN_COLORS.map((c) => c.id) },
      { id: 'brows', label: 'Брови', kind: 'items', slot: 'brows', items: BROW_STYLES },
      { id: 'mouth', label: 'Ротик', kind: 'items', slot: 'mouth', items: MOUTH_STYLES },
      { id: 'blush', label: 'Румянец', kind: 'items', slot: 'blush', items: BLUSH_STYLES },
    ],
  },
  {
    id: 'clothes', label: 'Одежда', icon: 'shirt', color: '#a9dcff',
    tabs: [
      { id: 'top', label: 'Верх', kind: 'items', slot: 'top', items: TOPS, includeNone: true },
      { id: 'bottom', label: 'Низ', kind: 'items', slot: 'bottom', items: BOTTOMS, includeNone: true },
      { id: 'dress', label: 'Платья', kind: 'items', slot: 'dress', items: DRESSES, includeNone: true },
    ],
  },
  {
    id: 'lingerie', label: 'Бельё', icon: 'heart', color: '#ff8fb8',
    tabs: [
      { id: 'bra', label: 'Бра и топы', kind: 'items', slot: 'bra', items: BRAS },
      { id: 'panty', label: 'Трусики', kind: 'items', slot: 'panty', items: PANTIES },
      { id: 'sets', label: 'Комплекты', kind: 'sets' },
    ],
  },
  {
    id: 'body', label: 'Тело', icon: 'body', color: '#b3d9ff',
    tabs: [
      { id: 'shape', label: 'Фигура', kind: 'items', slot: 'body', items: BODY_SHAPES.map((b) => ({ id: b.id, name: b.name })) },
      { id: 'bust', label: 'Грудь', kind: 'items', slot: 'bust', items: BUST_SIZES },
      { id: 'height', label: 'Рост', kind: 'items', slot: 'height', items: HEIGHTS },
      { id: 'skin', label: 'Тон кожи', kind: 'palette', slot: 'skin', colors: SKIN_COLORS.map((c) => c.id) },
    ],
  },
  {
    id: 'shoes', label: 'Обувь', icon: 'shoe', color: '#d8c2ff',
    tabs: [
      { id: 'stockings', label: 'Чулки', kind: 'items', slot: 'stockings', items: STOCKINGS, includeNone: true },
      { id: 'shoes', label: 'Обувь', kind: 'items', slot: 'shoes', items: SHOES },
    ],
  },
  {
    id: 'acc', label: 'Аксессуары', icon: 'sparkle', color: '#ffe48a',
    tabs: [
      { id: 'head', label: 'На голову', kind: 'items', slot: 'headAcc', items: HEAD_ACC, includeNone: true },
      { id: 'face', label: 'На лицо', kind: 'items', slot: 'faceAcc', items: FACE_ACC, includeNone: true },
      { id: 'neck', label: 'На шею', kind: 'items', slot: 'neckAcc', items: NECK_ACC, includeNone: true },
    ],
  },
  {
    id: 'scene', label: 'Фон', icon: 'image', color: '#b3ecd9',
    tabs: [
      { id: 'background', label: 'Декорации', kind: 'items', slot: 'background', items: BACKGROUNDS },
      { id: 'pose', label: 'Поза', kind: 'items', slot: 'pose', items: POSES },
      { id: 'sparkles', label: 'Блёстки', kind: 'items', slot: 'sparkles' },
      { id: 'view', label: 'Поворот', kind: 'views' },
    ],
  },
  {
    id: 'looks', label: 'Образы', icon: 'bookmark', color: '#ffc29f',
    tabs: [{ id: 'saved', label: 'Мои образы', kind: 'looks' }, { id: 'girls', label: 'Героини', kind: 'girls' }],
  },
];

export const DEFAULT_LOOK: Look = {
  name: 'Мия',
  skin: '#fff0e6',
  body: 'standard',
  bust: 'medium',
  height: 'normal',
  hairStyle: 'long',
  hairColor: '#1c1a22',
  hairHighlight: 'none',
  eyeStyle: 'classic',
  eyeColor: '#5b4150',
  brows: 'soft',
  mouth: 'smile',
  blush: 'soft',
  top: 'shirt',
  topColor: '#f2f1ee',
  topPattern: 'none',
  bottom: 'pleated',
  bottomColor: '#2b3048',
  bottomPattern: 'none',
  dress: 'none',
  dressColor: '#ffd2e2',
  dressPattern: 'none',
  bra: 'lace',
  braColor: '#fff9fb',
  braPattern: 'lace',
  panty: 'lace',
  pantyColor: '#fff9fb',
  pantyPattern: 'lace',
  stockings: 'thigh',
  stockingsColor: '#2a2731',
  shoes: 'sneakers',
  shoesColor: '#26242d',
  headAcc: 'cat',
  headAccColor: '#2b2833',
  faceAcc: 'eyepatch',
  neckAcc: 'ribbon',
  background: 'black',
  pose: 'stand',
  sparkles: true,
};

export const PRESET_LOOKS: { id: string; name: string; look: Look }[] = [
  { id: 'preset_miya', name: 'Мия · Сакура', look: DEFAULT_LOOK },
  {
    id: 'preset_luna', name: 'Луна · Лунная ночь', look: {
      ...DEFAULT_LOOK, name: 'Луна', skin: '#fff0e6', body: 'curvy', bust: 'large', height: 'tall', hairStyle: 'twintails', hairColor: '#bda1ea',
      hairHighlight: '#f3e8de', eyeStyle: 'cat', eyeColor: '#55a6ea', brows: 'thin', mouth: 'cat',
      blush: 'soft', top: 'cami', topColor: '#d8c2ff', bottom: 'frilly', bottomColor: '#a985e6',
      dress: 'none', bra: 'bow', braColor: '#d9bfff', braPattern: 'stars', panty: 'frilly',
      pantyColor: '#d9bfff', pantyPattern: 'stars', stockings: 'thigh', stockingsColor: '#ffffff',
      shoes: 'platform', shoesColor: '#3a3545', headAcc: 'cat', headAccColor: '#bda1ea',
      faceAcc: 'star', neckAcc: 'choker', background: 'night', pose: 'peace',
    },
  },
  {
    id: 'preset_alice', name: 'Алиса · Лолita', look: {
      ...DEFAULT_LOOK, name: 'Алиса', skin: '#fff0e6', body: 'slim', bust: 'small', height: 'mini', hairStyle: 'curls', hairColor: '#eac483',
      hairHighlight: '#fff2df', eyeStyle: 'classic', eyeColor: '#7cc76d', brows: 'arched', mouth: 'small',
      top: 'none', bottom: 'none', dress: 'lolita', dressColor: '#ffd2e2', dressPattern: 'dots',
      bra: 'lace', braColor: '#fff9fb', braPattern: 'lace', panty: 'lace', pantyColor: '#fff9fb',
      pantyPattern: 'lace', stockings: 'tights', stockingsColor: '#ffffff', shoes: 'heels',
      shoesColor: '#3a3545', headAcc: 'bow', headAccColor: '#e7659b', faceAcc: 'none',
      neckAcc: 'ribbon', background: 'room', pose: 'shy',
    },
  },
  {
    id: 'preset_mint', name: 'Юки · Мятный день', look: {
      ...DEFAULT_LOOK, name: 'Юки', skin: '#ffe2d2', body: 'sport', bust: 'medium', height: 'normal', hairStyle: 'bob', hairColor: '#8adcc7',
      hairHighlight: 'none', eyeStyle: 'gentle', eyeColor: '#47c3b5', brows: 'straight', mouth: 'open',
      top: 'tee', topColor: '#b3ecd9', topPattern: 'stripes', bottom: 'shorts', bottomColor: '#a9dcff',
      dress: 'none', bra: 'sport', braColor: '#b8f0dc', braPattern: 'none', panty: 'shorts',
      pantyColor: '#b8f0dc', pantyPattern: 'dots', stockings: 'socks', stockingsColor: '#ffffff',
      shoes: 'sneakers', shoesColor: '#ffffff', headAcc: 'cap', headAccColor: '#8fd6a3',
      faceAcc: 'none', neckAcc: 'none', background: 'mint', pose: 'wave',
    },
  },
  {
    id: 'preset_star', name: 'Рэй · Звезда', look: {
      ...DEFAULT_LOOK, name: 'Рэй', skin: '#e9b694', body: 'standard', bust: 'medium', height: 'tall', hairStyle: 'ponytail', hairColor: '#2b2236',
      hairHighlight: '#d95360', eyeStyle: 'sleepy', eyeColor: '#e5a64b', brows: 'soft', mouth: 'smirk',
      top: 'hoodie', topColor: '#425074', topPattern: 'none', bottom: 'jeans', bottomColor: '#6aa7e8',
      dress: 'none', bra: 'bralette', braColor: '#e4526a', braPattern: 'hearts', panty: 'bow',
      pantyColor: '#e4526a', pantyPattern: 'hearts', stockings: 'none', stockingsColor: '#ffffff',
      shoes: 'sneakers', shoesColor: '#e85a6a', headAcc: 'headphones', headAccColor: '#ff9cc3',
      faceAcc: 'glasses', neckAcc: 'pendant', background: 'studio', pose: 'peace',
    },
  },
  {
    id: 'preset_bunny', name: 'Коко · Зайка', look: {
      ...DEFAULT_LOOK, name: 'Коко', body: 'slim', bust: 'medium', height: 'tall',
      hairStyle: 'long', hairColor: '#17151c', eyeStyle: 'sleepy', eyeColor: '#4b3640',
      top: 'none', bottom: 'none', dress: 'bunny', dressColor: '#211f2a', dressPattern: 'none',
      bra: 'lace', braColor: '#f7f5f2', braPattern: 'none', panty: 'lace',
      pantyColor: '#f7f5f2', pantyPattern: 'none', stockings: 'fishnet', stockingsColor: '#191820',
      shoes: 'heels', shoesColor: '#211f2a', headAcc: 'bunny', headAccColor: '#211f2a',
      faceAcc: 'none', neckAcc: 'choker', background: 'mono', pose: 'handsUp',
    },
  },
  {
    id: 'preset_kusa', name: 'Ая · KUSA', look: {
      ...DEFAULT_LOOK, name: 'Ая', body: 'slim', bust: 'small', height: 'normal',
      hairStyle: 'long', hairColor: '#191720', eyeStyle: 'wink', eyeColor: '#5b4150',
      top: 'tee', topColor: '#1f1d25', topPattern: 'none', bottom: 'none',
      dress: 'none', bra: 'cami', braColor: '#fff9fb', braPattern: 'none',
      panty: 'shorts', pantyColor: '#fff9fb', pantyPattern: 'none',
      stockings: 'thigh', stockingsColor: '#24222c', shoes: 'sneakers', shoesColor: '#f5f3f0',
      headAcc: 'cat', headAccColor: '#191720', faceAcc: 'none', neckAcc: 'none',
      background: 'black', pose: 'handsUp',
    },
  },
  {
    id: 'preset_peach', name: 'Хару · Персик', look: {
      ...DEFAULT_LOOK, name: 'Хару', skin: '#f8cdb4', body: 'soft', bust: 'large', height: 'mini', hairStyle: 'wavy', hairColor: '#ffb79a',
      hairHighlight: '#f3e8de', eyeStyle: 'classic', eyeColor: '#e778aa', brows: 'thin', mouth: 'oh',
      top: 'none', bottom: 'none', dress: 'sundress', dressColor: '#ffc29f', dressPattern: 'plaid',
      bra: 'cami', braColor: '#fff0e6', braPattern: 'dots', panty: 'highwaist',
      pantyColor: '#fff0e6', pantyPattern: 'dots', stockings: 'knee', stockingsColor: '#fff0e6',
      shoes: 'sandals', shoesColor: '#b98b6e', headAcc: 'flower', headAccColor: '#ffd2e2',
      faceAcc: 'none', neckAcc: 'pendant', background: 'beach', pose: 'wave',
    },
  },
];

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function randomLook(current: Look): Look {
  return {
    ...current,
    skin: pick(SKIN_COLORS).id,
    hairStyle: pick(HAIR_STYLES).id,
    hairColor: pick(HAIR_COLORS).id,
    hairHighlight: Math.random() < 0.35 ? pick(HAIR_COLORS).id : 'none',
    eyeStyle: pick(EYE_STYLES).id,
    eyeColor: pick(EYE_COLORS).id,
    brows: pick(BROW_STYLES).id,
    mouth: pick(MOUTH_STYLES).id,
    blush: pick(BLUSH_STYLES).id,
    top: pick(TOPS).id,
    topColor: pick(CLOTHES_COLORS),
    topPattern: pick(PATTERNS).id,
    bottom: pick(BOTTOMS).id,
    bottomColor: pick(CLOTHES_COLORS),
    bottomPattern: pick(PATTERNS).id,
    dress: 'none',
    dressColor: pick(CLOTHES_COLORS),
    dressPattern: pick(PATTERNS).id,
    bra: pick(BRAS).id,
    braColor: pick(LINGERIE_COLORS),
    braPattern: pick(PATTERNS).id,
    panty: pick(PANTIES).id,
    pantyColor: pick(LINGERIE_COLORS),
    pantyPattern: pick(PATTERNS).id,
    stockings: pick(STOCKINGS).id,
    stockingsColor: pick(CLOTHES_COLORS),
    shoes: pick(SHOES).id,
    shoesColor: pick(CLOTHES_COLORS),
    headAcc: pick(HEAD_ACC).id,
    headAccColor: pick(CLOTHES_COLORS),
    faceAcc: pick(FACE_ACC).id,
    neckAcc: pick(NECK_ACC).id,
    background: pick(BACKGROUNDS).id,
    pose: pick(POSES).id,
  };
}

/** Три героини — у каждой свой персонаж, форма тела и гардероб. */
export const DEFAULT_GIRLS: Look[] = [
  PRESET_LOOKS[0].look,
  PRESET_LOOKS.find((p) => p.id === 'preset_bunny')!.look,
  PRESET_LOOKS.find((p) => p.id === 'preset_kusa')!.look,
];
