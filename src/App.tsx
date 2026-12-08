import { motion } from "framer-motion";
import { CONFIG, fmtScore } from "./engine/data";
import { useGame } from "./engine/store";
import { Title } from "./screens/Title";
import { BlindSelect } from "./screens/BlindSelect";
import { Table } from "./screens/Table";
import { Shop } from "./screens/Shop";
import { Toasts } from "./components/Toasts";

function EndScreen() {
  const g = useGame();
  const win = g.phase === "victory";
  return (
    <div className="felt-bg grain flex h-[100dvh] w-full flex-col items-center justify-center px-6 text-cream">
      <motion.div
        className="w-full max-w-sm rounded-2xl border-[4px] border-ink bg-black/45 p-4 shadow-pop"
        initial={{ scale: 0.85, opacity: 0, rotate: -2 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 20 }}
      >
        <div
          className="text-center font-display text-4xl"
          style={{ color: win ? "#ffd93d" : "#ff3b30", WebkitTextStroke: "2px #1a1a1a" }}
        >
          {win ? CONFIG.texts.win : CONFIG.texts.lose}
        </div>
        <div className="mt-1 text-center text-xs font-bold text-cream/60">
          {win ? "八个学期熬过去了，泡面终于毕业" : g.gameOverReason || "这学期没过，生活费也没了"}
        </div>

        <div className="mt-3 space-y-1 text-sm font-bold">
          <Row label="到达学期" value={`${CONFIG.antes[Math.min(g.ante, 8) - 1]?.label ?? "大一上"}`} />
          <Row label="剩余生活费" value={`¥ ${g.money}`} />
          <Row label="出牌次数" value={`${g.stats.handsPlayed}`} />
          <Row label="弃牌次数" value={`${g.stats.discardsUsed}`} />
          <Row label="最高单手" value={fmtScore(g.stats.bestHand)} />
          <Row label="泡面牌" value={`${g.jokers.length} 张`} />
        </div>

        <div className="mt-4 flex gap-2">
          <button className="btn-noodle flex-1 py-2.5 text-base" onClick={() => g.startRun()}>
            {CONFIG.texts.restart}
          </button>
          <button className="btn-paper px-3 py-2.5 text-base" onClick={() => g.toMenu()}>
            主菜单
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-black/30 px-2 py-1">
      <span className="text-[11px] text-cream/55">{label}</span>
      <span className="font-display">{value}</span>
    </div>
  );
}

export default function App() {
  const phase = useGame((s) => s.phase);
  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0d1712]">
      {phase === "menu" && <Title />}
      {phase === "blindSelect" && <BlindSelect />}
      {(phase === "playing" || phase === "scoring") && <Table />}
      {phase === "shop" && <Shop />}
      {(phase === "gameOver" || phase === "victory") && <EndScreen />}
      <Toasts />
    </div>
  );
}
