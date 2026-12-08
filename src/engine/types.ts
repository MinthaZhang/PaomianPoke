/** 泡面牌 · 核心类型定义 */

export type Suit = "H" | "S" | "D" | "C";
export type Enhancement = "bonus" | "mult" | "wild" | "glass" | "steel" | "gold" | "lucky";
export type Edition = "foil" | "holo" | "poly" | "negative";
export type Rarity = "common" | "uncommon" | "rare" | "legendary";
export type HandTypeId =
  | "highCard"
  | "pair"
  | "twoPair"
  | "three"
  | "straight"
  | "flush"
  | "fullHouse"
  | "four"
  | "straightFlush"
  | "five"
  | "flushHouse"
  | "flushFive";

export interface PlayingCard {
  uid: string;
  rank: string; // "2".."10" | "J" | "Q" | "K" | "A"
  suit: Suit;
  enhancement?: Enhancement;
  /** 局内临时标记：Boss 效果导致失效 */
  debuffed?: boolean;
}

export interface RankDef {
  rank: string;
  label: string;
  chips: number;
}

export interface HandDef {
  id: HandTypeId;
  name: string;
  /** 展示用：随大流(同花) */
  label: string;
  originalName: string;
  desc: string;
  baseChips: number;
  baseMult: number;
  levelChips: number;
  levelMult: number;
  secret: boolean;
}

export interface SuitDef {
  id: Suit;
  name: string;
  /** 展示用：♣阴暗 */
  label: string;
  desc: string;
  svg: string;
}

export interface BossEffect {
  type: "hook" | "debuffSuit" | "cardCost" | "noDiscards" | "oneHand" | "wall";
  cards?: number;
  suit?: Suit;
  money?: number;
  targetScale?: number;
}

export interface BossDef {
  id: string;
  name: string;
  desc: string;
  rule: string;
  effect: BossEffect;
  svg: string;
}

export interface JokerEffect {
  type: string;
  [key: string]: any;
}

export interface JokerDef {
  id: string;
  name: string;
  enabled: boolean;
  originalName: string;
  archetype: string;
  rarity: Rarity;
  cost: number;
  timing: string;
  desc: string;
  note: string;
  keywords: string;
  status: string;
  effect: JokerEffect;
  badge: string;
  isJoker: boolean;
  svgContent: string;
}

export type ConsumableKind = "tarot" | "planet" | "spectral";

export interface ConsumableDef {
  id: string;
  name: string;
  enabled: boolean;
  originalName: string;
  originalEffect: string;
  desc: string;
  kind: ConsumableKind;
  cost: number;
  effect: JokerEffect;
  requiresCards: boolean;
  maxTargets: number;
  svgContent: string;
}

export interface GameConfig {
  meta: {
    title: string;
    subtitle: string;
    version: string;
    character?: { name: string; tag: string; desc: string };
    faceNames?: Record<string, string>;
  };
  term: {
    chips: string;
    mult: string;
    money: string;
    currency: string;
    joker: string;
    consumable: string;
    tarot: string;
    planet: string;
    spectral: string;
    blind: Record<string, string>;
    score: string;
  };
  suits: SuitDef[];
  ranks: RankDef[];
  hands: HandDef[];
  antes: { ante: number; label: string; base: number; small: number; big: number; boss: number }[];
  blindScale: Record<string, number>;
  bosses: BossDef[];
  rules: {
    deckSize: number;
    handSize: number;
    hands: number;
    discards: number;
    maxSelect: number;
    jokerSlots: number;
    consumableSlots: number;
    shopSlots: number;
    startMoney: number;
    moneyFloor: number;
    interestPer: number;
    interestCap: number;
    blindReward: Record<string, number>;
    handReward: number;
    rerollBase: number;
    rerollStep: number;
    sellRatio: number;
  };
  enhancements: { id: Enhancement; name: string; desc: string; color: string }[];
  editions: { id: Edition; name: string; desc: string; color: string }[];
  art: { cardBack: string; blinds: Record<string, string>; faces?: Record<string, string> };
  texts: Record<string, string>;
}

export interface JokerInst {
  uid: string;
  id: string;
  edition?: Edition;
  state: Record<string, number>;
}

export interface ConsumableInst {
  uid: string;
  id: string;
}

export type BlindType = "small" | "big" | "boss";

export interface BlindInfo {
  type: BlindType;
  target: number;
  bossId?: string;
  name: string;
  desc: string;
  svg: string;
}

export type Phase =
  | "menu"
  | "blindSelect"
  | "playing"
  | "scoring"
  | "shop"
  | "gameOver"
  | "victory";

export interface ShopOffer {
  uid: string;
  kind: "joker" | "consumable" | "card";
  id?: string;
  card?: PlayingCard;
  price: number;
  sold?: boolean;
}

export type ScoreEventKind = "base" | "card" | "held" | "joker" | "note" | "money" | "destroy";

export interface ScoreEvent {
  kind: ScoreEventKind;
  chips: number;
  mult: number;
  chipDelta?: number;
  multDelta?: number;
  multX?: number;
  cardUid?: string;
  jokerUid?: string;
  label?: string;
  retrigger?: boolean;
}

export interface ScorePlan {
  events: ScoreEvent[];
  handType: HandTypeId;
  handName: string;
  scoringCards: string[];
  chips: number;
  mult: number;
  finalScore: number;
  moneyDelta: number;
  destroyed: string[];
  /** 需要移除增强效果的牌（吸血鬼） */
  stripped: string[];
  /** 计分后要写回的泡面牌状态 */
  jokerState: { uid: string; state: Record<string, number> }[];
  notes: string[];
}
