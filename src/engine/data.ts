import jokersRaw from "../data/jokers.json?raw";
import consumablesRaw from "../data/consumables.json?raw";
import configRaw from "../data/gameConfig.json?raw";
import type {
  ConsumableDef,
  GameConfig,
  HandTypeId,
  JokerDef,
  PlayingCard,
  RankDef,
  Suit,
} from "./types";

export const CONFIG = JSON.parse(configRaw) as GameConfig;
export const JOKERS = (JSON.parse(jokersRaw) as { list: JokerDef[] }).list;
export const CONSUMABLES = (JSON.parse(consumablesRaw) as { list: ConsumableDef[] }).list;

export const JOKER_MAP = new Map(JOKERS.map((j) => [j.id, j]));
export const CONSUMABLE_MAP = new Map(CONSUMABLES.map((c) => [c.id, c]));
export const HAND_MAP = new Map(CONFIG.hands.map((h) => [h.id, h]));
export const SUIT_MAP = new Map(CONFIG.suits.map((s) => [s.id, s]));
export const RANK_MAP = new Map(CONFIG.ranks.map((r) => [r.rank, r]));

export const ENABLED_JOKERS = JOKERS.filter((j) => j.enabled);
export const ENABLED_CONSUMABLES = CONSUMABLES.filter((c) => c.enabled);

export const RANKS: string[] = CONFIG.ranks.map((r) => r.rank);
export const SUITS: Suit[] = CONFIG.suits.map((s) => s.id);

export const TERM = CONFIG.term;
export const RULES = CONFIG.rules;

export function rankDef(rank: string): RankDef {
  return RANK_MAP.get(rank) ?? { rank, label: rank, chips: 10 };
}

export function rankChips(rank: string): number {
  return rankDef(rank).chips;
}

export function jokerDef(j: { id: string } | undefined | null): JokerDef | null {
  if (!j) return null;
  return JOKER_MAP.get(j.id) ?? null;
}

export function handDef(id: HandTypeId) {
  return HAND_MAP.get(id)!;
}

export function handDisplayName(id: HandTypeId): string {
  const h = HAND_MAP.get(id);
  return h?.label ?? h?.name ?? id;
}

/** 花色展示名，永远带符号：♣阴暗 */
export function suitLabel(id: Suit | string): string {
  const s = SUIT_MAP.get(id as Suit);
  return s?.label ?? s?.name ?? String(id);
}

/** 稀有度中文名 */
export function rarityLabel(r: string) {
  return r === "common" ? "普通" : r === "uncommon" ? "罕见" : r === "rare" ? "稀有" : "传奇";
}

export function fmtNum(n: number): string {
  if (!isFinite(n)) return "0";
  const r = Math.round(n * 100) / 100;
  return Number.isInteger(r) ? String(r) : r.toFixed(r * 10 % 1 === 0 ? 1 : 2).replace(/\.0+$/, "");
}

export function fmtScore(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e4) return `${(n / 1e4).toFixed(2)}万`;
  return String(Math.round(n));
}

export function handTypeOfCard(c: PlayingCard) {
  return rankDef(c.rank);
}
