import { motion } from "framer-motion";
import { CONFIG, JOKER_MAP, RULES, TERM, fmtNum } from "../engine/data";
import { useGame } from "../engine/store";
import { Svg } from "../components/Svg";
import { JokerView } from "../components/JokerView";
import { sfx } from "../audio/sfx";

const BLIND_LABEL: Record<string, string> = {
  small: "小测",
  big: "期中",
  boss: "期末",
};

export function BlindSelect() {
  const g = useGame();
  const ante = CONFIG.antes[Math.min(g.ante, 8) - 1];
  const blind = g.blind;
  if (!blind) return null;

  return (
    <div className="felt-bg grain relative flex h-[100dvh] w-full flex-col overflow-hidden text-cream">
      <header className="flex items-center gap-2 px-3 pt-3">
        <button className="rounded-lg border-[3px] border-ink bg-black/40 px-2 py-1 text-sm" onClick={() => g.toMenu()}>
          ← 菜单
        </button>
        <div className="chip border-cream/30 bg-black/40 text-cream">
          {ante.label} · {TERM.blind[blind.type]}
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="rounded-lg border-[3px] border-ink bg-coin px-2 py-0.5 font-display text-ink">¥ {g.money}</div>
          <div className="rounded-lg border-[3px] border-ink bg-black/40 px-2 py-0.5 text-xs font-bold">
            牌堆 {g.deck.length}
          </div>
        </div>
      </header>

      {/* 三个盲注进度 */}
      <div className="mx-3 mt-3 flex items-center gap-1.5">
        {["small", "big", "boss"].map((t, i) => {
          const done = i < g.blindIndex;
          const cur = i === g.blindIndex;
          return (
            <div
              key={t}
              className={`flex-1 rounded-lg border-[3px] px-1 py-1 text-center text-[11px] font-bold ${
                cur ? "border-noodle bg-noodle/20 text-noodle" : done ? "border-cream/20 bg-black/30 text-cream/40" : "border-cream/20 bg-black/25 text-cream/50"
              }`}
            >
              {done ? "✓ " : ""}
              {BLIND_LABEL[t]}
            </div>
          );
        })}
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-4">
        <motion.div
          className="w-full max-w-[300px] rounded-2xl border-[3px] border-ink bg-black/40 p-3 shadow-pop"
          initial={{ scale: 0.9, opacity: 0, rotate: -2 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        >
          <div className="text-center font-display text-lg leading-tight text-noodle">{blind.name}</div>
          <div className="mx-auto mt-1 w-[120px] sm:w-[140px]">
            <Svg html={blind.svg} className="[&>svg]:h-full [&>svg]:w-full" />
          </div>
          <div className="mt-1 flex items-center justify-between rounded-lg border-[2px] border-ink bg-black/50 px-2 py-1">
            <span className="text-[11px] font-bold text-cream/60">目标</span>
            <span className="font-display text-xl leading-none">{fmtNum(blind.target)}</span>
          </div>
          <div className="mt-1 flex items-center justify-center gap-2 text-[11px] font-bold">
            <span className="rounded bg-coin px-1.5 py-0.5 text-ink">过关 +¥{RULES.blindReward[blind.type] ?? 3}</span>
            <span className="rounded bg-black/40 px-1.5 py-0.5 text-cream/70">
              {RULES.hands} 次出牌 · {RULES.discards} 次弃牌
            </span>
          </div>
          {blind.desc && (
            <p className="mt-1.5 rounded-lg border-2 border-hot/60 bg-hot/15 px-2 py-1 text-[11px] font-bold leading-snug text-rose-100">
              <span className="text-hot">限制：</span>
              {blind.desc}
            </p>
          )}
        </motion.div>

        {/* 当前泡面牌 */}
        <div className="flex w-full max-w-[340px] items-center gap-1.5 overflow-x-auto pb-1">
          {g.jokers.length === 0 && <span className="text-[11px] text-cream/40">还没有泡面牌，打完这轮去小卖部买</span>}
          {g.jokers.map((j) => (
            <div key={j.uid} className="w-[52px] shrink-0">
              <JokerView def={JOKER_MAP.get(j.id)!} size="sm" />
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mb-3 w-full max-w-[340px] px-4 pb-[env(safe-area-inset-bottom)]">
        <button
          className="btn-noodle w-full py-3 text-xl"
          onClick={() => {
            sfx.play("start");
            g.selectBlind();
          }}
        >
          开始挑战
        </button>
      </div>
    </div>
  );
}
