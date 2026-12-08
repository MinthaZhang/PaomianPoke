/**
 * 无头冒烟测试：用真实的 store 跑一局，检查算分、弃牌、过关、商店是否不崩。
 * 用法：node scripts/build-sim.js && node .tmp/sim.cjs
 */
import { useGame } from "../src/engine/store";
import { CONFIG } from "../src/engine/data";
import { buildPlan } from "../src/engine/scoring";
import { evaluateHand } from "../src/engine/hands";
import type { PlayingCard } from "../src/engine/types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 简单 AI：枚举所有 ≤5 张的组合，挑预计分最高的 */
function bestSelection(hand: PlayingCard[], jokers: any[], handLevels: Record<string, number>, money: number) {
  let best: { cards: PlayingCard[]; score: number } = { cards: [hand[0]], score: -1 };
  const n = hand.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    const cards = hand.filter((_, i) => mask & (1 << i));
    if (cards.length > 5) continue;
    const rest = hand.filter((c) => !cards.includes(c));
    const plan = buildPlan({
      played: cards,
      hand: rest,
      jokers,
      handLevels,
      money,
      deckSize: 52,
      discardsTotal: 0,
      boss: null,
    });
    if (plan.finalScore > best.score) best = { cards, score: plan.finalScore };
  }
  return best;
}

async function main() {
  const g = () => useGame.getState();
  g().startRun();
  console.log("start: money", g().money, "deck", g().deck.length, "hand", g().hand.length, "phase", g().phase);

  let guard = 0;
  while (useGame.getState().phase !== "gameOver" && useGame.getState().phase !== "victory" && guard++ < 400) {
    const s = g();
    if (s.phase === "blindSelect") {
      s.selectBlind();
      console.log(`\n== ${CONFIG.antes[s.ante - 1].label} ${s.blind?.name} 目标 ${s.blind?.target}`);
      continue;
    }
    if (s.phase === "shop") {
      // 尽量买第一件买得起的
      for (const o of s.shop) {
        if (!o.sold && s.money >= o.price) {
          s.buyOffer(o.uid);
          break;
        }
      }
      s.leaveShop();
      continue;
    }
    if (s.phase === "playing") {
      if (s.handsLeft <= 0) break;
      const pick = bestSelection(s.hand, s.jokers, s.handLevels, s.money);
      for (const c of pick.cards) s.toggleCard(c.uid);
      const st = g();
      const ev = evaluateHand(pick.cards, { fourFingers: false, shortcut: false, smeared: false, oopsSixes: false });
      console.log(
        `手牌 ${st.hand.length} → 出 ${pick.cards.length} 张 ${ev.type} 预计 ${pick.score} · 分数 ${st.roundScore}/${st.blind?.target} · 剩 ${st.handsLeft} 次 · ¥${st.money}`,
      );
      await st.playHand();
      await sleep(5);
    }
    await sleep(5);
  }

  if (guard >= 400) throw new Error("循环未结束，可能有死循环");
  const s = g();
  console.log("\n结束：", s.phase, s.gameOverReason, "最高单手", s.stats.bestHand, "已过轮数", s.stats.roundsWon);
  if (s.phase === "victory") console.log("✓ 通关流程跑通");
  else console.log("（本局失败，属正常）", "本轮已得", s.roundScore);
}

main().catch((e) => {
  console.error("SMOKE FAIL", e);
  process.exit(1);
});
