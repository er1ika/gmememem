export type PatternId = 'none' | 'dots' | 'stripes' | 'hearts' | 'stars' | 'lace' | 'plaid';

export interface Look {
  name: string;
  skin: string;
  body: string;
  bust: string;
  height: string;
  hairStyle: string;
  hairColor: string;
  hairHighlight: string;
  eyeStyle: string;
  eyeColor: string;
  brows: string;
  mouth: string;
  blush: string;
  top: string;
  topColor: string;
  topPattern: PatternId;
  bottom: string;
  bottomColor: string;
  bottomPattern: PatternId;
  dress: string;
  dressColor: string;
  dressPattern: PatternId;
  bra: string;
  braColor: string;
  braPattern: PatternId;
  panty: string;
  pantyColor: string;
  pantyPattern: PatternId;
  stockings: string;
  stockingsColor: string;
  shoes: string;
  shoesColor: string;
  headAcc: string;
  headAccColor: string;
  faceAcc: string;
  neckAcc: string;
  background: string;
  pose: string;
  sparkles: boolean;
}

export interface ItemDef {
  id: string;
  name: string;
  emoji?: string;
}

export interface SubTab {
  id: string;
  label: string;
  kind: 'items' | 'colors' | 'palette' | 'sets' | 'looks' | 'girls' | 'views';
  slot?: keyof Look;
  items?: ItemDef[];
  colors?: string[];
  includeNone?: boolean;
}
