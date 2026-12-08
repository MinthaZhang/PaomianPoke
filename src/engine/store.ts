import { create } from "zustand";
import { sfx } from "../audio/sfx";
import { CONFIG, CONSUMABLE_MAP, ENABLED_CONSUMABLES, ENABLED_JOKERS, JOKER_MAP, RANKS, RULES, SUITS, TERM } from "./data";
import { buildDeck, isFace } from "./hands";
import { buildPlan, computeMods, initJokerState, sellValue } from "./scoring";
import { makeRng, uid, type Rng } from "./rng";
import type {
  BlindInfo,
  BlindType,
  ConsumableInst,
  Edition,
  Enhancement,
  HandTypeId,
  JokerInst,
  Phase,
  PlayingCard,
  ScoreEvent,
  ShopOffer,
  Suit,
} from "./types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const BLIND_TYPES: BlindType[] = ["small", "big", "boss"];

export function computeBlind(ante: number, blindIndex: number): BlindInfo {
  const a = CONFIG.antes[Math.min(ante, CONFIG.antes.length) - 1];
  const type = BLIND_TYPES[blindIndex];
  const base = type === "small" ? a.small : type === "big" ? a.big : a.boss;
  const boss = type === "boss" ? CONFIG.bosses[(ante - 1) % CONFIG.bosses.length] : null;
  let target = base;
  if (boss?.effect.type === "wall") target = Math.round(base * (boss.effect.targetScale ?? 2));
  if (boss?.effect.type === "oneHand") target = Math.round(base * (boss.effect.targetScale ?? 0.6));
  return {
    type,
    target,
    bossId: boss?.id,
    name: boss ? boss.name : TERM.blind[type],
    desc: boss ? boss.desc : "",
    svg: boss ? boss.svg : CONFIG.art.blinds[type] ?? "",
  };
}

interface Toast {
  id: number;
  text: string;
  kind?: "good" | "bad" | "info";
}

export interface GameStore {
  phase: Phase;
  seed: number;
  ante: number;
  blindIndex: number;
  blind: BlindInfo | null;
  money: number;
  deck: PlayingCard[];
  drawPile: PlayingCard[];
  discardPile: PlayingCard[];
  hand: PlayingCard[];
  played: PlayingCard[];
  selected: string[];
  handsLeft: number;
  discardsLeft: number;
  handSize: number;
  slotBonus: number;
  handLevels: Record<string, number>;
  jokers: JokerInst[];
  consumables: ConsumableInst[];
  roundScore: number;
  chipsShown: number;
  multShown: number;
  activeCard: string | null;
  activeJoker: string | null;
  lastEvent: ScoreEvent | null;
  lastScore: number;
  shop: ShopOffer[];
  rerolls: number;
  lastConsumable: string | null;
  targeting: string | null;
  targetSel: string[];
  toasts: Toast[];
  stats: { handsPlayed: number; discardsUsed: number; cardsAdded: number; roundsWon: number; bestHand: number };
  gameOverReason: string;
  scoreFlash: number;

  startRun: () => void;
  toMenu: () => void;
  selectBlind: () => void;
  toggleCard: (uid: string) => void;
  clearSelection: () => void;
  sortHand: (by?: "rank" | "suit") => void;
  playHand: () => Promise<void>;
  discardHand: () => void;
  useConsumable: (uid: string) => void;
  toggleTarget: (uid: string) => void;
  confirmConsumable: () => void;
  cancelConsumable: () => void;
  buyOffer: (uid: string) => void;
  rerollShop: () => void;
  sellJoker: (uid: string) => void;
  sellConsumable: (uid: string) => void;
  leaveShop: () => void;
  toast: (text: string, kind?: "good" | "bad" | "info") => void;
  slots: () => { jokers: number; consumables: number };
  refill: () => void;
  settleRound: (won: boolean) => Promise<void>;
  grantConsumable: (id: string) => void;
  applyConsumable: (cuid: string, targets: string[]) => void;
}

let toastId = 0;

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function jokerInst(id: string, edition?: Edition): JokerInst {
  return { uid: uid("j"), id, edition, state: initJokerState(id) };
}

function makeShop(rng: Rng, ownedJokerIds: string[]): ShopOffer[] {
  const out: ShopOffer[] = [];
  const n = RULES.shopSlots;
  for (let i = 0; i < n; i++) {
    const roll = Math.random();
    if (roll < 0.58) {
      const pool = ENABLED_JOKERS.filter((j) => !ownedJokerIds.includes(j.id));
      const def = (pool.length ? pool : ENABLED_JOKERS)[Math.floor(Math.random() * (pool.length ? pool.length : ENABLED_JOKERS.length))];
      out.push({ uid: uid("o"), kind: "joker", id: def.id, price: Math.max(3, def.cost) });
    } else if (roll < 0.9) {
      const pool = ENABLED_CONSUMABLES;
      const def = pool[Math.floor(Math.random() * pool.length)];
      out.push({ uid: uid("o"), kind: "consumable", id: def.id, price: def.cost });
    } else {
      const enh = (["bonus", "mult", "wild", "glass", "steel", "gold", "lucky"] as Enhancement[])[Math.floor(Math.random() * 7)];
      const suit = SUITS[Math.floor(Math.random() * 4)];
      const rank = RANKS[Math.floor(Math.random() * RANKS.length)];
      out.push({
        uid: uid("o"),
        kind: "card",
        card: { uid: uid("c"), rank, suit, enhancement: enh },
        price: 4,
      });
    }
  }
  return out;
}

export const useGame = create<GameStore>((set, get) => ({
  phase: "menu",
  seed: 0,
  ante: 1,
  blindIndex: 0,
  blind: null,
  money: 0,
  deck: [],
  drawPile: [],
  discardPile: [],
  hand: [],
  played: [],
  selected: [],
  handsLeft: 0,
  discardsLeft: 0,
  handSize: RULES.handSize,
  slotBonus: 0,
  handLevels: {},
  jokers: [],
  consumables: [],
  roundScore: 0,
  chipsShown: 0,
  multShown: 0,
  activeCard: null,
  activeJoker: null,
  lastEvent: null,
  lastScore: 0,
  shop: [],
  rerolls: 0,
  lastConsumable: null,
  targeting: null,
  targetSel: [],
  toasts: [],
  stats: { handsPlayed: 0, discardsUsed: 0, cardsAdded: 0, roundsWon: 0, bestHand: 0 },
  gameOverReason: "",
  scoreFlash: 0,

  slots: () => {
    const s = get();
    return {
      jokers: RULES.jokerSlots + s.slotBonus + s.jokers.filter((j) => j.edition === "negative").length,
      consumables: RULES.consumableSlots + s.slotBonus,
    };
  },

  toast: (text, kind = "info") => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts, { id, text, kind }].slice(-4) }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2600);
  },

  startRun: () => {
    const seed = Math.floor(Math.random() * 2 ** 31);
    const rng = makeRng(seed);
    const deck = buildDeck(rng);
    set({
      phase: "blindSelect",
      seed,
      ante: 1,
      blindIndex: 0,
      blind: computeBlind(1, 0),
      money: RULES.startMoney,
      deck,
      drawPile: shuffle(deck.slice()),
      discardPile: [],
      hand: [],
      played: [],
      selected: [],
      handsLeft: RULES.hands,
      discardsLeft: RULES.discards,
      handSize: RULES.handSize,
      slotBonus: 0,
      handLevels: {},
      jokers: [],
      consumables: [],
      roundScore: 0,
      chipsShown: 0,
      multShown: 0,
      activeCard: null,
      activeJoker: null,
      lastEvent: null,
      lastScore: 0,
      shop: [],
      rerolls: 0,
      lastConsumable: null,
      targeting: null,
      targetSel: [],
      stats: { handsPlayed: 0, discardsUsed: 0, cardsAdded: 0, roundsWon: 0, bestHand: 0 },
      gameOverReason: "",
      scoreFlash: 0,
    });
    sfx.play("start");
  },

  toMenu: () => set({ phase: "menu" }),

  selectBlind: () => {
    const s = get();
    const blind = computeBlind(s.ante, s.blindIndex);
    let handsLeft = RULES.hands;
    let discardsLeft = RULES.discards;
    let jokers = s.jokers.map((j) => ({ ...j, state: { ...j.state } }));
    const boss = blind.bossId ? CONFIG.bosses.find((b) => b.id === blind.bossId) : null;

    if (boss?.effect.type === "noDiscards") discardsLeft = 0;
    if (boss?.effect.type === "oneHand") handsLeft = 1;

    // 盲注选择时触发的泡面牌
    if (blind.type !== "boss") {
      jokers.forEach((j, idx) => {
        const eff = JOKER_MAP.get(j.id)?.effect;
        if (eff?.type === "madness") {
          j.state = { ...j.state, x: Math.round(((j.state.x ?? 1) + eff.x) * 100) / 100 };
        }
        if (eff?.type === "ceremonialDagger") {
          const right = jokers[idx + 1];
          if (right && right.id !== j.id) {
            const gain = sellValue(right) * (eff.sellMultiplier ?? 2);
            j.state = { ...j.state, mult: (j.state.mult ?? 0) + gain };
            jokers = jokers.filter((x) => x.uid !== right.uid);
            get().toast(`${JOKER_MAP.get(j.id)?.name} 吞掉了 ${JOKER_MAP.get(right.id)?.name}，+${gain} 嘴硬值`, "good");
          }
        }
      });
    }

    // 发牌
    const drawP = shuffle(s.deck.slice());
    const hand = drawP.splice(0, s.handSize);

    set({
      phase: "playing",
      blind,
      handsLeft,
      discardsLeft,
      hand,
      drawPile: drawP,
      discardPile: [],
      selected: [],
      played: [],
      roundScore: 0,
      chipsShown: 0,
      multShown: 0,
      jokers,
      activeCard: null,
      activeJoker: null,
      lastEvent: null,
      lastScore: 0,
      targeting: null,
      targetSel: [],
    });
    sfx.play("deal");
  },

  toggleCard: (id) => {
    const s = get();
    if (s.phase !== "playing") return;
    if (s.targeting) {
      // 选择消耗品目标
      const list = CONSUMABLE_MAP.get(s.consumables.find((c) => c.uid === s.targeting)?.id ?? "");
      const max = list?.maxTargets ?? 1;
      if (s.targetSel.includes(id)) {
        set({ targetSel: s.targetSel.filter((x) => x !== id) });
        sfx.play("click");
      } else if (s.targetSel.length < max) {
        set({ targetSel: [...s.targetSel, id] });
        sfx.play("click");
      }
      return;
    }
    if (s.selected.includes(id)) {
      set({ selected: s.selected.filter((x) => x !== id) });
      sfx.play("click");
    } else {
      if (s.selected.length >= RULES.maxSelect) {
        get().toast(`最多出 ${RULES.maxSelect} 张牌`, "bad");
        return;
      }
      set({ selected: [...s.selected, id] });
      sfx.play("click");
    }
  },

  clearSelection: () => set({ selected: [], targetSel: [] }),

  sortHand: (by = "rank") => {
    const s = get();
    const order = (c: PlayingCard) =>
      by === "rank" ? RANKS.indexOf(c.rank) * 10 + SUITS.indexOf(c.suit) : SUITS.indexOf(c.suit) * 100 + RANKS.indexOf(c.rank);
    set({ hand: s.hand.slice().sort((a, b) => order(a) - order(b)) });
  },

  playHand: async () => {
    const s = get();
    if (s.phase !== "playing" || s.selected.length === 0) return;
    const played = s.selected
      .map((id) => s.hand.find((c) => c.uid === id))
      .filter((c): c is PlayingCard => !!c);
    if (!played.length) return;

    const restHand = s.hand.filter((c) => !s.selected.includes(c.uid));
    const boss = s.blind?.bossId ? CONFIG.bosses.find((b) => b.id === s.blind!.bossId) : null;
    let money = s.money;
    if (boss?.effect.type === "cardCost") {
      money -= (boss.effect.money ?? 1) * played.length;
    }

    const plan = buildPlan({
      played,
      hand: restHand,
      jokers: s.jokers,
      handLevels: s.handLevels,
      money,
      deckSize: s.deck.length,
      discardsTotal: s.stats.discardsUsed,
      debuffSuit: boss?.effect.type === "debuffSuit" ? (boss.effect.suit as Suit) : null,
    });

    set({
      phase: "scoring",
      played,
      hand: restHand,
      selected: [],
      money,
      chipsShown: plan.baseChips,
      multShown: plan.baseMult,
      activeCard: null,
      activeJoker: null,
      lastEvent: { kind: "base", chips: plan.baseChips, mult: plan.baseMult, label: plan.handName },
      stats: { ...s.stats, handsPlayed: s.stats.handsPlayed + 1 },
    });
    sfx.play("play");

    const fast = plan.events.length > 26;
    for (const e of plan.events) {
      set({
        chipsShown: e.chips,
        multShown: e.mult,
        activeCard: e.cardUid ?? null,
        activeJoker: e.jokerUid ?? null,
        lastEvent: e,
      });
      if (e.kind === "joker") sfx.play("joker");
      else if (e.kind === "destroy") sfx.play("destroy");
      else if (e.chipDelta || e.multDelta || e.multX !== undefined) sfx.play("chip");
      await sleep(e.kind === "base" ? 420 : fast ? 55 : e.kind === "joker" ? 230 : e.kind === "destroy" ? 240 : 135);
    }

    // 结算完成
    const next = get();
    const roundScore = next.roundScore + plan.finalScore;
    set({
      roundScore,
      lastScore: plan.finalScore,
      scoreFlash: Date.now(),
      chipsShown: plan.chips,
      multShown: plan.mult,
      activeCard: null,
      activeJoker: null,
      stats: { ...next.stats, bestHand: Math.max(next.stats.bestHand, plan.finalScore) },
    });
    sfx.play(plan.finalScore > 0 ? "score" : "fail");

    // 写回泡面牌状态
    const jokerStates = new Map(plan.jokerState.map((j) => [j.uid, j.state]));
    let jokers = get().jokers.map((j) => (jokerStates.has(j.uid) ? { ...j, state: jokerStates.get(j.uid)! } : j));

    // 践踏：连续无头像牌累计
    jokers = jokers.map((j) => {
      const eff = JOKER_MAP.get(j.id)?.effect;
      if (eff?.type !== "rideTheBus") return j;
      const hasFace = plan.scoringCards.some((id) => {
        const c = played.find((x) => x.uid === id);
        return !!c && isFace(c);
      });
      const stacks = hasFace ? 0 : (j.state.stacks ?? 0) + (eff.perHand ?? 1);
      return { ...j, state: { ...j.state, stacks } };
    });

    // 玻璃碎裂 / 吸血鬼剥离
    let deck = get().deck.filter((c) => !plan.destroyed.includes(c.uid));
    if (plan.stripped.length) deck = deck.map((c) => (plan.stripped.includes(c.uid) ? { ...c, enhancement: undefined } : c));
    let discardPile = [...get().discardPile, ...played].filter((c) => !plan.destroyed.includes(c.uid));
    discardPile = discardPile.map((c) => (plan.stripped.includes(c.uid) ? { ...c, enhancement: undefined } : c));

    set({ deck, discardPile, jokers, money: get().money + plan.moneyDelta });

    // Boss：出牌后钩手牌
    let hand = get().hand;
    if (boss?.effect.type === "hook" && hand.length) {
      const n = Math.min(boss.effect.cards ?? 2, hand.length);
      const removed: PlayingCard[] = [];
      const rest = hand.slice();
      for (let i = 0; i < n; i++) {
        const idx = Math.floor(Math.random() * rest.length);
        removed.push(rest.splice(idx, 1)[0]);
      }
      hand = rest;
      set({ discardPile: [...get().discardPile, ...removed] });
      get().toast(`被钩走 ${n} 张手牌`, "bad");
    }

    const won = roundScore >= (get().blind?.target ?? Infinity);
    const handsLeft = get().handsLeft - 1;

    if (won) {
      set({ hand, handsLeft: Math.max(0, handsLeft), phase: "playing" });
      await get().settleRound(true);
      return;
    }

    if (handsLeft <= 0) {
      const anteLabel = CONFIG.antes[Math.min(get().ante, 8) - 1]?.label ?? "";
      set({
        hand,
        handsLeft: 0,
        phase: "gameOver",
        gameOverReason: `${anteLabel}的${get().blind?.name ?? "考试"}差 ${Math.max(0, (get().blind?.target ?? 0) - roundScore)} 分没到线，出牌次数用完了`,
      });
      sfx.play("lose");
      return;
    }

    set({ hand, handsLeft, phase: "playing" });
    // 补牌
    get().refill();
    // 流浪汉：出牌时钱 ≤4 给一张候面牌
    const vag = get().jokers.find((j) => JOKER_MAP.get(j.id)?.effect.type === "vagabond");
    if (vag && get().money <= 4) {
      const pool = ENABLED_CONSUMABLES.filter((c) => c.kind === "tarot");
      const def = pool[Math.floor(Math.random() * pool.length)];
      if (def) get().grantConsumable(def.id);
    }
  },

  discardHand: () => {
    const s = get();
    if (s.phase !== "playing" || s.discardsLeft <= 0 || s.selected.length === 0) return;
    const removed = s.hand.filter((c) => s.selected.includes(c.uid));
    const hand = s.hand.filter((c) => !s.selected.includes(c.uid));
    set({
      hand,
      discardPile: [...s.discardPile, ...removed],
      discardsLeft: s.discardsLeft - 1,
      selected: [],
      stats: { ...s.stats, discardsUsed: s.stats.discardsUsed + removed.length },
    });
    sfx.play("discard");
    get().refill();
  },

  refill: () => {
    const s = get();
    let drawPile = [...s.drawPile];
    let discardPile = [...s.discardPile];
    const hand = [...s.hand];
    while (hand.length < s.handSize) {
      if (drawPile.length === 0) {
        if (discardPile.length === 0) break;
        drawPile = shuffle(discardPile);
        discardPile = [];
      }
      hand.push(drawPile.shift()!);
    }
    set({ hand, drawPile, discardPile });
  },

  grantConsumable: (id: string) => {
    const s = get();
    const slots = get().slots();
    if (s.consumables.length >= slots.consumables) {
      get().toast("消耗品槽位已满", "bad");
      return;
    }
    set({ consumables: [...s.consumables, { uid: uid("c"), id }] });
    sfx.play("buy");
  },

  settleRound: async (won: boolean) => {
    const s = get();
    if (!won || !s.blind) return;
    const type = s.blind.type;
    const gold = s.hand.filter((c) => c.enhancement === "gold").length * 3;
    const delayed = s.jokers.reduce((acc, j) => {
      const eff = JOKER_MAP.get(j.id)?.effect;
      return acc + (eff?.type === "delayedGratification" ? eff.perDiscard * s.discardsLeft : 0);
    }, 0);
    const interest = Math.min(RULES.interestCap, Math.floor(Math.max(0, s.money) / RULES.interestPer));
    const reward = (RULES.blindReward[type] ?? 3) + s.handsLeft * RULES.handReward;
    const prevAnte = s.ante;
    const nextBlindIndex = s.blindIndex + 1;
    const passedAnte = nextBlindIndex > 2;

    let jokers = s.jokers;
    // 廉价华硕主板 / 售后换新的华硕主板 自毁
    const oops = computeMods(jokers).oopsSixes;
    jokers = jokers.filter((j) => {
      const eff = JOKER_MAP.get(j.id)?.effect;
      if (eff?.type === "flatMultDestroy" || eff?.type === "xMultDestroy") {
        const oneIn = (eff.chance ?? 1000) / (oops ? 2 : 1);
        if (Math.random() < 1 / oneIn) {
          get().toast(`${JOKER_MAP.get(j.id)?.name} 自毁了`, "bad");
          return false;
        }
      }
      return true;
    });

    const money = s.money + reward + interest + gold + delayed;
    set({
      money,
      jokers,
      stats: { ...s.stats, roundsWon: s.stats.roundsWon + 1 },
      phase: "shop",
      shop: makeShop(makeRng(Date.now() >>> 0), jokers.map((j) => j.id)),
      rerolls: 0,
      ante: passedAnte ? prevAnte + 1 : prevAnte,
      blindIndex: passedAnte ? 0 : nextBlindIndex,
      blind: passedAnte ? computeBlind(prevAnte + 1, 0) : computeBlind(prevAnte, nextBlindIndex),
      played: [],
    });
    sfx.play("win");
    const parts = [`过关奖励 ¥${reward}`];
    if (interest) parts.push(`利息 ¥${interest}`);
    if (gold) parts.push(`黄金牌 ¥${gold}`);
    if (delayed) parts.push(`下月再买 ¥${delayed}`);
    get().toast(parts.join(" · "), "good");

    if (prevAnte >= 8 && passedAnte) {
      set({ phase: "victory" });
      sfx.play("win");
    }
  },

  leaveShop: () => {
    const s = get();
    set({ phase: "blindSelect", blind: computeBlind(s.ante, s.blindIndex), shop: [] });
    sfx.play("click");
  },

  buyOffer: (offerUid) => {
    const s = get();
    const offer = s.shop.find((o) => o.uid === offerUid);
    if (!offer || offer.sold) return;
    if (s.money < offer.price) {
      get().toast("生活费不够", "bad");
      return;
    }
    const slots = get().slots();
    if (offer.kind === "joker") {
      if (s.jokers.length >= slots.jokers) {
        get().toast("泡面牌槽位已满", "bad");
        return;
      }
      const def = JOKER_MAP.get(offer.id!);
      set({
        jokers: [...s.jokers, jokerInst(offer.id!)],
        money: s.money - offer.price,
        shop: s.shop.map((o) => (o.uid === offerUid ? { ...o, sold: true } : o)),
      });
      get().toast(`入手 ${def?.name}`, "good");
    } else if (offer.kind === "consumable") {
      if (s.consumables.length >= slots.consumables) {
        get().toast("消耗品槽位已满", "bad");
        return;
      }
      set({
        consumables: [...s.consumables, { uid: uid("c"), id: offer.id! }],
        money: s.money - offer.price,
        shop: s.shop.map((o) => (o.uid === offerUid ? { ...o, sold: true } : o)),
      });
      get().toast(`入手 ${CONSUMABLE_MAP.get(offer.id!)?.name}`, "good");
    } else if (offer.kind === "card" && offer.card) {
      set({
        deck: [...s.deck, offer.card],
        money: s.money - offer.price,
        shop: s.shop.map((o) => (o.uid === offerUid ? { ...o, sold: true } : o)),
        stats: { ...s.stats, cardsAdded: s.stats.cardsAdded + 1 },
      });
      const holo = s.jokers.find((j) => JOKER_MAP.get(j.id)?.effect.type === "hologram");
      if (holo) {
        set({
          jokers: get().jokers.map((j) =>
            j.uid === holo.uid ? { ...j, state: { ...j.state, x: Math.round(((j.state.x ?? 1) + 0.25) * 100) / 100 } } : j,
          ),
        });
      }
      get().toast(`入手一张增强牌`, "good");
    }
    sfx.play("buy");
  },

  rerollShop: () => {
    const s = get();
    const cost = RULES.rerollBase + s.rerolls * RULES.rerollStep;
    if (s.money < cost) {
      get().toast("生活费不够刷新", "bad");
      return;
    }
    set({
      money: s.money - cost,
      rerolls: s.rerolls + 1,
      shop: makeShop(makeRng(Date.now() >>> 0), s.jokers.map((j) => j.id)),
    });
    sfx.play("click");
  },

  sellJoker: (juid) => {
    const s = get();
    const j = s.jokers.find((x) => x.uid === juid);
    if (!j) return;
    const price = sellValue(j);
    set({
      jokers: s.jokers.filter((x) => x.uid !== juid),
      money: s.money + price,
      consumables: s.consumables,
    });
    get().toast(`卖出 ${JOKER_MAP.get(j.id)?.name} +¥${price}`, "info");
    sfx.play("sell");
  },

  sellConsumable: (cuid) => {
    const s = get();
    const c = s.consumables.find((x) => x.uid === cuid);
    if (!c) return;
    const price = Math.max(1, Math.floor((CONSUMABLE_MAP.get(c.id)?.cost ?? 3) * 0.5));
    set({ consumables: s.consumables.filter((x) => x.uid !== cuid), money: s.money + price });
    get().toast(`卖出 ${CONSUMABLE_MAP.get(c.id)?.name} +¥${price}`, "info");
    sfx.play("sell");
  },

  useConsumable: (cuid) => {
    const s = get();
    const inst = s.consumables.find((c) => c.uid === cuid);
    if (!inst) return;
    const def = CONSUMABLE_MAP.get(inst.id);
    if (!def) return;
    if (def.requiresCards) {
      set({ targeting: cuid, targetSel: [] });
      get().toast("选择要改造的手牌", "info");
      return;
    }
    get().applyConsumable(cuid, []);
  },

  toggleTarget: (id) => {
    const s = get();
    if (!s.targeting) return;
    if (s.targetSel.includes(id)) set({ targetSel: s.targetSel.filter((x) => x !== id) });
    else set({ targetSel: [...s.targetSel, id] });
    sfx.play("click");
  },

  confirmConsumable: () => {
    const s = get();
    if (!s.targeting) return;
    const inst = s.consumables.find((c) => c.uid === s.targeting);
    const def = inst ? CONSUMABLE_MAP.get(inst.id) : null;
    if (!def) {
      set({ targeting: null, targetSel: [] });
      return;
    }
    if (def.requiresCards && s.targetSel.length === 0) {
      get().toast("至少选一张牌", "bad");
      return;
    }
    if (def.effect.type === "copyCard" && s.targetSel.length !== 2) {
      get().toast("需要选中 2 张牌", "bad");
      return;
    }
    const targets = s.targetSel;
    set({ targeting: null, targetSel: [] });
    get().applyConsumable(inst!.uid, targets);
  },

  cancelConsumable: () => set({ targeting: null, targetSel: [] }),

  applyConsumable: (cuid: string, targets: string[]) => {
    const s = get();
    const inst = s.consumables.find((c) => c.uid === cuid);
    if (!inst) return;
    const def = CONSUMABLE_MAP.get(inst.id);
    if (!def) return;
    const eff = def.effect;
    let deck = s.deck.map((c) => ({ ...c }));
    let hand = s.hand.map((c) => ({ ...c }));
    let money = s.money;
    let jokers = s.jokers.map((j) => ({ ...j, state: { ...j.state } }));
    let consumables = s.consumables.filter((c) => c.uid !== cuid);
    let handLevels = { ...s.handLevels };
    let slotBonus = s.slotBonus;
    let handSize = s.handSize;

    const inTargets = (c: PlayingCard) => targets.includes(c.uid);
    const applyTo = (fn: (c: PlayingCard) => PlayingCard) => {
      deck = deck.map((c) => (inTargets(c) ? fn(c) : c));
      hand = hand.map((c) => (inTargets(c) ? fn(c) : c));
    };

    switch (eff.type) {
      case "enhance":
        applyTo((c) => ({ ...c, enhancement: eff.enhancement as Enhancement }));
        break;
      case "suitChange":
        applyTo((c) => ({ ...c, suit: eff.suit as Suit }));
        break;
      case "rankUp":
        applyTo((c) => {
          const i = RANKS.indexOf(c.rank);
          return { ...c, rank: RANKS[(i + 1) % RANKS.length] };
        });
        break;
      case "destroy":
        deck = deck.filter((c) => !inTargets(c));
        hand = hand.filter((c) => !inTargets(c));
        break;
      case "copyCard": {
        if (targets.length === 2) {
          const srcCard = hand.find((c) => c.uid === targets[0]) ?? deck.find((c) => c.uid === targets[0]);
          const tgt = targets[1];
          if (srcCard) {
            deck = deck.map((c) => (c.uid === tgt ? { ...c, rank: srcCard.rank, suit: srcCard.suit, enhancement: srcCard.enhancement } : c));
            hand = hand.map((c) => (c.uid === tgt ? { ...c, rank: srcCard.rank, suit: srcCard.suit, enhancement: srcCard.enhancement } : c));
          }
        }
        break;
      }
      case "doubleMoney":
        money += Math.min(eff.cap ?? 20, Math.max(0, money));
        break;
      case "sellValueMoney": {
        const total = jokers.reduce((acc, j) => acc + sellValue(j), 0);
        money += Math.min(eff.cap ?? 50, total);
        break;
      }
      case "wheelEdition": {
        if (jokers.length && Math.random() < 1 / (eff.chance ?? 4)) {
          const i = Math.floor(Math.random() * jokers.length);
          jokers[i] = { ...jokers[i], edition: "foil" };
          get().toast(`${JOKER_MAP.get(jokers[i].id)?.name} 获得了闪箔版本`, "good");
        } else {
          get().toast("命运之轮没有转动…", "bad");
        }
        break;
      }
      case "createTarots": {
        const pool = ENABLED_CONSUMABLES.filter((c) => c.kind === "tarot" && c.id !== "TR_01");
        const add: ConsumableInst[] = [];
        for (let i = 0; i < (eff.count ?? 1); i++) {
          const d = pool[Math.floor(Math.random() * pool.length)];
          if (d) add.push({ uid: uid("c"), id: d.id });
        }
        consumables = [...consumables, ...add];
        break;
      }
      case "upgradeHand": {
        const h = eff.hand as HandTypeId;
        handLevels[h] = (handLevels[h] ?? 1) + (eff.levels ?? 1);
        break;
      }
      case "legendary": {
        const pool = ENABLED_JOKERS.filter((j) => j.rarity === "legendary" || j.rarity === "rare");
        const d = pool[Math.floor(Math.random() * pool.length)];
        if (d) consumables = [...consumables, { uid: uid("c"), id: "TR_01" }];
        jokers = get().jokers.length < get().slots().jokers && d ? [...jokers, jokerInst(d.id)] : jokers;
        break;
      }
      case "blackHole":
        for (const h of CONFIG.hands) handLevels[h.id] = (handLevels[h.id] ?? 1) + 1;
        break;
      case "ectoplasm": {
        if (jokers.length) {
          const i = Math.floor(Math.random() * jokers.length);
          jokers[i] = { ...jokers[i], edition: "negative" };
          handSize -= 1;
        }
        break;
      }
      case "ankh": {
        if (jokers.length) {
          const keep = jokers[Math.floor(Math.random() * jokers.length)];
          jokers = [{ ...keep, uid: uid("j") }, { ...keep, uid: uid("j") }];
        }
        break;
      }
      case "immolate": {
        const n = Math.min(eff.destroy ?? 5, deck.length);
        const idx = shuffle(deck.map((_, i) => i)).slice(0, n);
        deck = deck.filter((_, i) => !idx.includes(i));
        money += eff.money ?? 20;
        break;
      }
      case "fool": {
        if (s.lastConsumable) consumables = [...consumables, { uid: uid("c"), id: s.lastConsumable }];
        break;
      }
      default:
        get().toast("这张牌的效果还没有实现", "bad");
        break;
    }

    set({ deck, hand, money, jokers, consumables, handLevels, slotBonus, handSize, lastConsumable: inst.id });
    sfx.play("buy");
    get().toast(`使用了 ${def.name}`, "good");
  },
}));
