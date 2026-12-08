import { CONFIG, JOKER_MAP, SUIT_MAP, handDef, rankChips } from "./data";
import { NO_MODS, evaluateHand, isFace, suitsOf, type Mods } from "./hands";
import type {
  BlindInfo,
  HandTypeId,
  JokerInst,
  PlayingCard,
  ScoreEvent,
  ScorePlan,
  Suit,
} from "./types";

export function computeMods(jokers: JokerInst[]): Mods {
  const mods: Mods = { ...NO_MODS };
  for (const j of jokers) {
    const t = JOKER_MAP.get(j.id)?.effect.type;
    if (t === "fourFingers") mods.fourFingers = true;
    if (t === "shortcut") mods.shortcut = true;
    if (t === "smeared") mods.smeared = true;
    if (t === "oopsSixes") mods.oopsSixes = true;
  }
  return mods;
}

export function sellValue(j: JokerInst): number {
  const cost = JOKER_MAP.get(j.id)?.cost ?? 0;
  return Math.max(1, Math.floor(cost * CONFIG.rules.sellRatio));
}

/** 泡面牌的初始运行时状态 */
export function initJokerState(id: string): Record<string, number> {
  const t = JOKER_MAP.get(id)?.effect.type;
  switch (t) {
    case "rideTheBus":
      return { stacks: 0 };
    case "ceremonialDagger":
      return { mult: 0 };
    case "vampire":
    case "madness":
    case "hologram":
      return { x: 1 };
    default:
      return {};
  }
}

function effectiveAt(jokers: JokerInst[], i: number): { src: JokerInst; joker: JokerInst } {
  const src = jokers[i];
  const t = JOKER_MAP.get(src.id)?.effect.type;
  let target: JokerInst | undefined;
  if (t === "blueprint") target = jokers[i + 1];
  else if (t === "brainstorm") target = jokers.length > 1 ? jokers[0] : undefined;
  if (!target || target.uid === src.uid) return { src, joker: src };

  let cur = target;
  const seen = new Set<string>([src.uid, cur.uid]);
  for (let d = 0; d < 3; d++) {
    const ct = JOKER_MAP.get(cur.id)?.effect.type;
    let nx: JokerInst | undefined;
    if (ct === "blueprint") {
      const idx = jokers.findIndex((x) => x.uid === cur.uid);
      nx = jokers[idx + 1];
    } else if (ct === "brainstorm") {
      nx = jokers[0];
    } else break;
    if (!nx || seen.has(nx.uid)) break;
    seen.add(nx.uid);
    cur = nx;
  }
  return { src, joker: cur };
}

export interface PlanInput {
  played: PlayingCard[];
  hand: PlayingCard[];
  jokers: JokerInst[];
  handLevels: Record<string, number>;
  money: number;
  deckSize: number;
  discardsTotal: number;
  debuffSuit?: Suit | null;
  boss?: BlindInfo | null;
}

export interface PlanOutput extends ScorePlan {
  baseChips: number;
  baseMult: number;
  level: number;
  contains: Record<string, boolean>;
  playedCount: number;
  handTypeId: HandTypeId;
  moneyNotes: string[];
}

/** 核心算分流水线：牌型基础分 → 逐张计分 → 留手牌 → 泡面牌 */
export function buildPlan(input: PlanInput): PlanOutput {
  const mods = computeMods(input.jokers);
  const ev = evaluateHand(input.played, mods);
  const def = handDef(ev.type);
  const level = input.handLevels[ev.type] ?? 1;
  const baseChips = def.baseChips + (level - 1) * def.levelChips;
  const baseMult = def.baseMult + (level - 1) * def.levelMult;

  let chips = baseChips;
  let mult = baseMult;
  let moneyDelta = 0;
  const destroyed: string[] = [];
  const stripped: string[] = [];
  const notes: string[] = [];
  const moneyNotes: string[] = [];

  const stateMap = new Map<string, Record<string, number>>();
  for (const j of input.jokers) {
    stateMap.set(j.uid, { ...initJokerState(j.id), ...(j.state ?? {}) });
  }
  const st = (uid2: string) => stateMap.get(uid2) ?? {};

  const events: ScoreEvent[] = [];
  const push = (e: Omit<ScoreEvent, "chips" | "mult"> & { chips?: number; mult?: number }) => {
    events.push({ chips, mult, ...e } as ScoreEvent);
  };

  // ① 牌型基础分
  push({ kind: "base", label: `${def.name} Lv.${level}` });

  const addChips = (n: number, e: Partial<ScoreEvent>) => {
    if (!n) return;
    chips += n;
    push({ kind: "card", chipDelta: n, ...e });
  };
  const addMult = (n: number, e: Partial<ScoreEvent>) => {
    if (!n) return;
    mult += n;
    push({ kind: "card", multDelta: n, ...e });
  };
  const mulMult = (x: number, e: Partial<ScoreEvent>) => {
    if (x === 1) return;
    mult *= x;
    push({ kind: "card", multX: x, ...e });
  };

  const debuffSuit = input.debuffSuit ?? null;
  const isDebuffed = (c: PlayingCard) => {
    if (!debuffSuit) return false;
    if (c.enhancement === "wild") return true;
    return c.suit === debuffSuit;
  };

  // 计分牌按出牌顺序排列
  const order = new Map(input.played.map((c, i) => [c.uid, i]));
  const scoring = ev.scoring
    .slice()
    .sort((a, b) => (order.get(a.uid) ?? 0) - (order.get(b.uid) ?? 0));

  const sockCount = input.jokers.reduce((acc, j) => {
    const e = JOKER_MAP.get(j.id)?.effect;
    return acc + (e?.type === "sockAndBuskin" ? 1 : 0);
  }, 0);
  const chadCount = input.jokers.reduce((acc, j) => {
    const e = JOKER_MAP.get(j.id)?.effect;
    return acc + (e?.type === "hangingChad" ? 1 : 0);
  }, 0);

  // ② 打出的手牌从左到右逐张结算
  scoring.forEach((card, ci) => {
    const debuffed = isDebuffed(card);
    let times = 1;
    if (sockCount && isFace(card)) times += sockCount; // 讨要十元
    if (chadCount && ci === 0) times += 2 * chadCount; // 情侣衫

    for (let r = 0; r < times; r++) {
      const retrig = r > 0;
      if (debuffed) {
        push({ kind: "note", cardUid: card.uid, label: "牌效失效" });
        continue;
      }
      // 基础排面值
      const cv = rankChips(card.rank);
      if (cv) {
        const suitName = SUIT_MAP.get(card.suit)?.label ?? "";
        addChips(cv, {
          cardUid: card.uid,
          retrigger: retrig,
          label: `${card.rank} ${suitName} +${cv} 排面值`,
        });
      }

      // 增强牌效果
      switch (card.enhancement) {
        case "bonus":
          addChips(30, { cardUid: card.uid, retrigger: retrig, label: "奖励牌 +30" });
          break;
        case "mult":
          addMult(4, { cardUid: card.uid, retrigger: retrig, label: "嘴硬牌 +4" });
          break;
        case "glass":
          mulMult(2, { cardUid: card.uid, retrigger: retrig, label: "玻璃牌 ×2" });
          if (Math.random() < (mods.oopsSixes ? 2 / 4 : 1 / 4)) {
            destroyed.push(card.uid);
            push({ kind: "destroy", cardUid: card.uid, label: "玻璃碎了" });
            notes.push("一张玻璃牌碎裂");
          }
          break;
        case "lucky": {
          if (Math.random() < (mods.oopsSixes ? 2 / 5 : 1 / 5)) {
            addMult(20, { cardUid: card.uid, retrigger: retrig, label: "幸运 +20" });
          }
          if (Math.random() < (mods.oopsSixes ? 2 / 15 : 1 / 15)) {
            moneyDelta += 20;
            moneyNotes.push("幸运牌 +¥20");
            push({ kind: "money", cardUid: card.uid, label: "幸运牌 +¥20" });
          }
          break;
        }
        default:
          break;
      }

      // 逐张触发的泡面牌
      for (let i = 0; i < input.jokers.length; i++) {
        const ab = effectiveAt(input.jokers, i);
        const eff = JOKER_MAP.get(ab.joker.id)?.effect;
        if (!eff) continue;
        const jname = JOKER_MAP.get(ab.joker.id)?.name ?? "";
        if (eff.type === "suitMult") {
          if (suitsOf(card, mods).includes(eff.suit as Suit)) {
            addMult(eff.mult, { cardUid: card.uid, jokerUid: ab.joker.uid, retrigger: retrig, label: jname });
          }
        } else if (eff.type === "rankMult") {
          if ((eff.ranks as string[]).includes(card.rank)) {
            addMult(eff.mult, { cardUid: card.uid, jokerUid: ab.joker.uid, retrigger: retrig, label: jname });
          }
        } else if (eff.type === "faceChips") {
          if (isFace(card)) {
            addChips(eff.chips, { cardUid: card.uid, jokerUid: ab.joker.uid, retrigger: retrig, label: jname });
          }
        } else if (eff.type === "vampire" && card.enhancement) {
          const s = st(ab.joker.uid);
          s.x = Math.round(((s.x ?? 1) + eff.xPerCard) * 100) / 100;
          stateMap.set(ab.joker.uid, s);
          if (!stripped.includes(card.uid)) {
            stripped.push(card.uid);
            notes.push(`${jname} 吸走了一张增强牌的效果`);
            push({ kind: "note", cardUid: card.uid, jokerUid: ab.joker.uid, label: `${jname} ×${s.x.toFixed(2)}` });
          }
        }
      }
    }
  });

  // ③ 留在手里的牌（钢铁牌 / 男爵）
  const mimeCount = input.jokers.reduce((acc, j) => {
    const e = JOKER_MAP.get(j.id)?.effect;
    return acc + (e?.type === "mime" ? 1 : 0);
  }, 0);
  const heldTimes = 1 + mimeCount;
  for (const card of input.hand) {
    if (card.enhancement !== "steel") continue;
    for (let r = 0; r < heldTimes; r++) {
      mulMult(1.5, { kind: "held", cardUid: card.uid, label: "钢铁牌 ×1.5" });
    }
  }
  for (const j of input.jokers) {
    const eff = JOKER_MAP.get(j.id)?.effect;
    if (!eff || eff.type !== "heldRankXMult") continue;
    const n = input.hand.filter((c) => c.rank === eff.rank).length;
    for (let i = 0; i < n; i++) {
      mulMult(eff.x, { kind: "held", jokerUid: j.uid, label: JOKER_MAP.get(j.id)?.name });
    }
  }

  // ④ 泡面牌从左到右逐张触发
  for (let i = 0; i < input.jokers.length; i++) {
    const inst = input.jokers[i];
    if (!inst) continue;
    const ab = effectiveAt(input.jokers, i);
    const defJ = JOKER_MAP.get(ab.joker.id);
    const eff = defJ?.effect;
    if (!defJ || !eff) continue;
    const jname = defJ.name;
    const s = st(ab.joker.uid);
    let dChips = 0;
    let dMult = 0;
    let x = 1;

    switch (eff.type) {
      case "flatMult":
        dMult = eff.mult;
        break;
      case "handMult":
        if (ev.contains[eff.hand]) dMult = eff.mult;
        break;
      case "handChips":
        if (ev.contains[eff.hand]) dChips = eff.chips;
        break;
      case "smallHandMult":
        if (input.played.length <= eff.maxCards) dMult = eff.mult;
        break;
      case "flatMultDestroy":
        dMult = eff.mult;
        break;
      case "xMultDestroy":
        x = eff.x;
        break;
      case "perJokerMult":
        dMult = eff.mult * input.jokers.length;
        break;
      case "moneyMult":
      case "moneyMultPer":
        dMult = Math.floor(Math.max(input.money, 0) / eff.per) * eff.mult;
        break;
      case "moneyChips":
        dChips = Math.max(input.money, 0) * eff.perDollar;
        break;
      case "ceremonialDagger":
        dMult = s.mult ?? 0;
        break;
      case "vampire":
      case "madness":
      case "hologram":
        x = s.x ?? 1;
        break;
      case "yorick":
        x = 1 + Math.floor(input.discardsTotal / eff.perDiscards) * eff.x;
        break;
      case "erosion":
        dMult = Math.max(0, 52 - input.deckSize) * eff.mult;
        break;
      case "misprint":
        dMult = Math.floor(Math.random() * (eff.max - eff.min + 1)) + eff.min;
        break;
      case "rideTheBus":
        dMult = s.stacks ?? 0;
        break;
      case "creditCard":
      case "fourFingers":
      case "shortcut":
      case "smeared":
      case "oopsSixes":
      case "sockAndBuskin":
      case "hangingChad":
      case "mime":
      case "heldRankXMult":
      case "suitMult":
      case "rankMult":
      case "faceChips":
        break;
      default:
        break;
    }

    // 版本加成
    if (inst.edition === "foil") dChips += 50;
    if (inst.edition === "holo") dMult += 10;
    if (inst.edition === "poly") x *= 1.5;

    const triggered = dChips !== 0 || dMult !== 0 || x !== 1 || ab.joker.uid !== inst.uid;
    if (!triggered) continue;

    if (dChips) {
      chips += dChips;
      push({ kind: "joker", chipDelta: dChips, jokerUid: ab.joker.uid, label: jname });
    }
    if (dMult) {
      mult += dMult;
      push({ kind: "joker", multDelta: dMult, jokerUid: ab.joker.uid, label: jname });
    }
    if (x !== 1) {
      mult *= x;
      push({ kind: "joker", multX: x, jokerUid: ab.joker.uid, label: jname });
    }
  }

  const finalChips = Math.max(0, chips);
  const finalMult = Math.max(0, Math.round(mult * 100) / 100);
  const finalScore = Math.round(finalChips * finalMult);

  return {
    events,
    handType: ev.type,
    handTypeId: ev.type,
    handName: def.label ?? def.name,
    scoringCards: scoring.map((c) => c.uid),
    chips: finalChips,
    mult: finalMult,
    finalScore,
    moneyDelta,
    destroyed,
    stripped,
    jokerState: [...stateMap.entries()].map(([uid2, state]) => ({ uid: uid2, state })),
    notes,
    moneyNotes,
    baseChips,
    baseMult,
    level,
    contains: ev.contains,
    playedCount: input.played.length,
  };
}
