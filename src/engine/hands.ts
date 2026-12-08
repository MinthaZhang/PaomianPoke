import { RANKS, SUITS } from "./data";
import type { HandTypeId, PlayingCard, Suit } from "./types";
import type { Rng } from "./rng";

export interface Mods {
  fourFingers: boolean;
  shortcut: boolean;
  smeared: boolean;
  oopsSixes: boolean;
}

export const NO_MODS: Mods = { fourFingers: false, shortcut: false, smeared: false, oopsSixes: false };

export function buildDeck(rng: Rng): PlayingCard[] {
  const cards: PlayingCard[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      cards.push({ uid: `${rank}${suit}-${Math.floor(rng.next() * 1e9).toString(36)}`, rank, suit });
    }
  }
  return rng.shuffle(cards);
}

const FACE = new Set(["J", "Q", "K"]);
export function isFace(c: PlayingCard) {
  return FACE.has(c.rank);
}

export function cardValue(rank: string): number {
  if (rank === "A") return 14;
  if (rank === "K") return 13;
  if (rank === "Q") return 12;
  if (rank === "J") return 11;
  return parseInt(rank, 10);
}

/** 一张牌实际生效的花色（万能牌 / 油渍床单） */
export function suitsOf(card: PlayingCard, mods: Mods): Suit[] {
  if (card.enhancement === "wild") return ["H", "S", "D", "C"];
  if (mods.smeared) return card.suit === "H" || card.suit === "D" ? ["H", "D"] : ["S", "C"];
  return [card.suit];
}

export function matchesSuit(card: PlayingCard, suit: Suit, mods: Mods): boolean {
  return suitsOf(card, mods).includes(suit);
}

function combos<T>(arr: T[], k: number): number[][] {
  const out: number[][] = [];
  const idx: number[] = [];
  const walk = (start: number) => {
    if (idx.length === k) {
      out.push(idx.slice());
      return;
    }
    for (let i = start; i < arr.length; i++) {
      idx.push(i);
      walk(i + 1);
      idx.pop();
    }
  };
  walk(0);
  return out;
}

/** 判断这些点数能否连成顺子（A 可当 1 或 14） */
function straightOk(values: number[], maxGap: number): boolean {
  const uniq = [...new Set(values)].sort((a, b) => a - b);
  if (uniq.length !== values.length) return false;
  for (let i = 1; i < uniq.length; i++) {
    const d = uniq[i] - uniq[i - 1];
    if (d < 1 || d > maxGap) return false;
  }
  return true;
}

function straightValues(cards: PlayingCard[]): number[] {
  return cards.map((c) => cardValue(c.rank));
}

function tryStraight(cards: PlayingCard[], need: number, maxGap: number): PlayingCard[] | null {
  if (cards.length < need) return null;
  // 优先全用，其次任意子集（四指：4 张也可成顺）
  if (cards.length === need) {
    const v = straightValues(cards);
    if (straightOk(v, maxGap)) return cards;
    const withAceLow = v.map((x) => (x === 14 ? 1 : x));
    if (straightOk(withAceLow, maxGap)) return cards;
    return null;
  }
  for (const idx of combos(cards, need)) {
    const sub = idx.map((i) => cards[i]);
    const v = straightValues(sub);
    if (straightOk(v, maxGap) || straightOk(v.map((x) => (x === 14 ? 1 : x)), maxGap)) {
      return sub;
    }
  }
  return null;
}

function flushCards(cards: PlayingCard[], need: number, mods: Mods): { suit: Suit; cards: PlayingCard[] } | null {
  for (const suit of SUITS) {
    const match = cards.filter((c) => matchesSuit(c, suit, mods));
    if (match.length >= need) return { suit, cards: match.slice(0, 5) };
  }
  return null;
}

export interface HandEval {
  type: HandTypeId;
  scoring: PlayingCard[];
  contains: Record<string, boolean>;
  level?: number;
}

/** 牌型判定：返回最强牌型、计分牌与包含关系 */
export function evaluateHand(cards: PlayingCard[], mods: Mods): HandEval {
  const needs = mods.fourFingers ? 4 : 5;
  const maxGap = mods.shortcut ? 2 : 1;
  const n = cards.length;

  const byRank = new Map<string, PlayingCard[]>();
  for (const c of cards) {
    const arr = byRank.get(c.rank) ?? [];
    arr.push(c);
    byRank.set(c.rank, arr);
  }
  const groups = [...byRank.values()].sort((a, b) => b.length - a.length);
  const pairs = groups.filter((g) => g.length >= 2);
  const duos = groups.filter((g) => g.length === 2);
  const trips = groups.filter((g) => g.length >= 3);
  const quads = groups.filter((g) => g.length >= 4);
  // 葫芦必须是「三条 + 另一组对子（或两组三条）」，AAA K 2 不算葫芦
  const isFullHouse = (trips.length >= 2 || (trips.length >= 1 && duos.length >= 1)) && n >= 5;

  const flush = flushCards(cards, needs, mods);
  const straight = tryStraight(cards, needs, maxGap);
  const straightFlush =
    flush && straight && straight.every((c) => matchesSuit(c, flush.suit, mods)) ? straight : null;

  const contains: Record<string, boolean> = {
    highCard: true,
    pair: pairs.length > 0,
    twoPair: pairs.length >= 2,
    three: trips.length > 0,
    straight: !!straight,
    flush: !!flush,
    fullHouse: isFullHouse,
    four: quads.length > 0,
    straightFlush: !!straightFlush,
    five: n === 5 && groups[0]?.length === 5,
    flushHouse: isFullHouse && !!flush,
    flushFive: n === 5 && groups[0]?.length === 5 && !!flush,
  };

  const all = () => cards.slice();

  if (contains.flushFive) return { type: "flushFive", scoring: all(), contains };
  if (contains.flushHouse) return { type: "flushHouse", scoring: all(), contains };
  if (contains.five) return { type: "five", scoring: all(), contains };
  if (contains.straightFlush && straight) return { type: "straightFlush", scoring: straight, contains };
  if (contains.four) return { type: "four", scoring: quads[0].slice(0, 5), contains };
  if (contains.fullHouse) return { type: "fullHouse", scoring: all(), contains };
  if (flush) return { type: "flush", scoring: flush.cards, contains };
  if (straight) return { type: "straight", scoring: straight, contains };
  if (contains.three) return { type: "three", scoring: trips[0].slice(0, 3), contains };
  if (pairs.length >= 2) return { type: "twoPair", scoring: [...pairs[0], ...pairs[1]], contains };
  if (pairs.length === 1) return { type: "pair", scoring: pairs[0].slice(0, 2), contains };

  const best = cards.reduce((a, b) => (cardValue(b.rank) > cardValue(a.rank) ? b : a), cards[0]);
  return { type: "highCard", scoring: [best], contains };
}
