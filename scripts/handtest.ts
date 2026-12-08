// 牌型判定回归测试：node scripts/handtest.ts（经 esbuild 打包后运行）
import { evaluateHand, NO_MODS } from "../src/engine/hands";
import type { PlayingCard, Suit } from "../src/engine/types";

const c = (rank: string, suit: Suit): PlayingCard => ({ uid: rank + suit, rank, suit });

const cases: [string, PlayingCard[], string[]][] = [
  ["AAA K 2 -> three", [c("A", "H"), c("A", "D"), c("A", "S"), c("K", "C"), c("2", "H")], ["three"]],
  ["AA KK Q -> twoPair", [c("A", "H"), c("A", "D"), c("K", "S"), c("K", "C"), c("Q", "H")], ["twoPair"]],
  ["AAA KK -> fullHouse", [c("A", "H"), c("A", "D"), c("A", "S"), c("K", "C"), c("K", "H")], ["fullHouse"]],
  ["AAA KKK (6张不可能) 跳过", [], []],
  ["AAAA K -> four", [c("A", "H"), c("A", "D"), c("A", "S"), c("A", "C"), c("K", "H")], ["four"]],
  ["AAAAA -> five", [c("A", "H"), c("A", "D"), c("A", "S"), c("A", "C"), c("A", "H")], ["five"]],
  ["23456 -> straight", [c("2", "H"), c("3", "D"), c("4", "S"), c("5", "C"), c("6", "H")], ["straight"]],
  ["A2345 -> straight", [c("A", "H"), c("2", "D"), c("3", "S"), c("4", "C"), c("5", "H")], ["straight"]],
  ["TJQKA -> straight", [c("10", "H"), c("J", "D"), c("Q", "S"), c("K", "C"), c("A", "H")], ["straight"]],
  ["5 hearts -> flush", [c("2", "H"), c("5", "H"), c("8", "H"), c("J", "H"), c("K", "H")], ["flush"]],
  ["9TJQK hearts -> straightFlush", [c("9", "H"), c("10", "H"), c("J", "H"), c("Q", "H"), c("K", "H")], ["straightFlush"]],
  ["AKQJ9 hearts -> flush（缺10不是顺子）", [c("A", "H"), c("K", "H"), c("Q", "H"), c("J", "H"), c("9", "H")], ["flush"]],
  ["AA -> pair", [c("A", "H"), c("A", "D")], ["pair"]],
  ["单张 -> highCard", [c("K", "H")], ["highCard"]],
  ["AAA 22 -> fullHouse", [c("A", "H"), c("A", "D"), c("A", "S"), c("2", "C"), c("2", "H")], ["fullHouse"]],
  ["AKQ hearts + 2 others -> flush", [c("A", "H"), c("K", "H"), c("Q", "H"), c("3", "S"), c("7", "D")], ["highCard"]],
];

let fail = 0;
for (const [name, cards, want] of cases) {
  if (!cards.length) continue;
  const res = evaluateHand(cards, NO_MODS);
  const ok = want.includes(res.type);
  if (!ok) fail++;
  console.log((ok ? "[OK]  " : "[FAIL]") + " " + name + " -> " + res.type + " (" + res.scoring.length + " 张计分)");
}

// 包含关系检查（泡面牌的「如果包含」判断）
const containsChecks: [string, PlayingCard[], string, boolean][] = [
  ["AAA K 2 包含三条，不包含葫芦", [c("A", "H"), c("A", "D"), c("A", "S"), c("K", "C"), c("2", "H")], "fullHouse", false],
  ["AAA K 2 包含对子", [c("A", "H"), c("A", "D"), c("A", "S"), c("K", "C"), c("2", "H")], "pair", true],
  ["AAA KK 包含葫芦", [c("A", "H"), c("A", "D"), c("A", "S"), c("K", "C"), c("K", "H")], "fullHouse", true],
  ["同花包含同花", [c("2", "H"), c("5", "H"), c("8", "H"), c("J", "H"), c("K", "H")], "flush", true],
];
for (const [name, cards, key, want] of containsChecks) {
  const got = !!evaluateHand(cards, NO_MODS).contains[key];
  const ok = got === want;
  if (!ok) fail++;
  console.log((ok ? "[OK]  " : "[FAIL]") + " " + name + " -> " + got);
}

// 特殊规则：捷径（允许隔 1 张）/ 四指（4 张即可同花或顺子）
const modCases: [string, PlayingCard[], boolean, string][] = [
  ["2 3 5 6 7 开捷径 -> straight", [c("2", "H"), c("3", "D"), c("5", "S"), c("6", "C"), c("7", "H")], true, "straight"],
  ["2 3 5 6 7 无捷径 -> highCard", [c("2", "H"), c("3", "D"), c("5", "S"), c("6", "C"), c("7", "H")], false, "highCard"],
  ["4 张同色 + 四指 -> flush", [c("2", "H"), c("5", "H"), c("8", "H"), c("J", "H")], true, "flush"],
  ["4 张同色 无四指 -> highCard", [c("2", "H"), c("5", "H"), c("8", "H"), c("J", "H")], false, "highCard"],
];
for (const [name, cards, four, want] of modCases) {
  const mods = { ...NO_MODS, shortcut: four, fourFingers: four } as typeof NO_MODS;
  const res = evaluateHand(cards, mods);
  const ok = res.type === want;
  if (!ok) fail++;
  console.log((ok ? "[OK]  " : "[FAIL]") + " " + name + " -> " + res.type);
}

console.log(fail === 0 ? "\nALL PASS" : "\n" + fail + " FAILED");
process.exit(fail === 0 ? 0 : 1);
