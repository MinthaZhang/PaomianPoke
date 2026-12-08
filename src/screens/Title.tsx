import { useState } from "react";
import { motion } from "framer-motion";
import { CONFIG, ENABLED_JOKERS, ENABLED_CONSUMABLES, JOKER_MAP } from "../engine/data";
import { useGame } from "../engine/store";
import { Svg } from "../components/Svg";
import { Sheet } from "../components/Sheet";
import { sfx } from "../audio/sfx";
import { bgm } from "../audio/music";

export function Title() {
  const startRun = useGame((s) => s.startRun);
  const [help, setHelp] = useState<null | "rules" | "terms">(null);
  const [music, setMusic] = useState(bgm.playing || bgm.enabled);
  const mascot = JOKER_MAP.get("JK_01");
  const decoration = ["JK_02", "JK_07", "JK_09", "JK_13", "JK_17"]
    .map((id) => JOKER_MAP.get(id))
    .filter(Boolean);

  return (
    <div className="felt-bg grain relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 text-cream">
      {/* 背景漂浮的泡面牌（贴着两侧，别挡主视觉） */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.14]">
        {decoration.map((j, i) => {
          const pos = [
            { left: "-2%", top: "6%" },
            { right: "-3%", top: "4%" },
            { left: "-4%", bottom: "6%" },
            { right: "-2%", bottom: "10%" },
          ][i % 4];
          return (
            <motion.div
              key={j!.id}
              className="absolute w-[58px] sm:w-24"
              style={pos}
              animate={{ y: [0, -12, 0], rotate: [i % 2 ? 7 : -7, i % 2 ? 3 : -3, i % 2 ? 7 : -7] }}
              transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut" }}
            >
              <Svg html={j!.svgContent} className="[&>svg]:h-full [&>svg]:w-full" />
            </motion.div>
          );
        })}
      </div>

      <motion.div
        className="relative z-10 flex flex-col items-center"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 160, damping: 20 }}
      >
        <div className="mb-1 rounded-full border-[3px] border-ink bg-noodle px-3 py-0.5 font-display text-xs text-ink">
          {CONFIG.meta.subtitle}
        </div>
        <h1
          className="text-center font-display text-[clamp(48px,16vw,104px)] leading-[0.9] text-noodle"
          style={{ textShadow: "0 6px 0 #1a1a1a, 0 0 0 #000", WebkitTextStroke: "3px #1a1a1a" }}
        >
          泡面牌
        </h1>
        <div className="mt-1 flex items-center gap-2 text-[11px] font-bold text-cream/60">
          <span>{ENABLED_JOKERS.length} 张泡面牌</span>
          <span>·</span>
          <span>{ENABLED_CONSUMABLES.length} 张消耗品</span>
          <span>·</span>
          <span>8 个学期</span>
        </div>

        {mascot && (
          <motion.div
            className="my-3 w-[152px] sm:w-[176px]"
            animate={{ rotate: [-3, 3, -3], y: [0, -6, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Svg html={mascot.svgContent} className="[&>svg]:h-full [&>svg]:w-full" />
          </motion.div>
        )}

        <div className="mt-3 flex items-end gap-2">
          {(["J", "Q", "K"] as const).map((r) => (
            <div key={r} className="flex flex-col items-center">
              <div className="w-[54px] overflow-hidden rounded-lg border-[3px] border-ink bg-cream shadow-card">
                <Svg
                  html={CONFIG.art.faces?.[r] ?? ""}
                  className="[&>svg]:h-auto [&>svg]:w-full"
                />
              </div>
              <span className="mt-1 font-display text-[11px] text-cream/70">
                {CONFIG.meta.faceNames?.[r] ?? r}
              </span>
            </div>
          ))}
          <div className="mb-5 ml-1 text-left text-[10px] font-bold leading-relaxed text-cream/45">
            人头牌三巨头
            <br />
            学期末见真章
          </div>
        </div>

        <button
          className="btn-noodle mt-3 w-[220px] py-3 text-xl"
          onClick={() => {
            sfx.play("start");
            startRun();
          }}
        >
          开始游戏
        </button>
        <div className="mt-2 flex gap-2">
          <button className="btn-paper px-3 py-1.5 text-sm" onClick={() => setHelp("rules")}>
            玩法说明
          </button>
          <button className="btn-ghost px-3 py-1.5 text-sm" onClick={() => setHelp("terms")}>
            概念对照
          </button>
        </div>
      </motion.div>

      <button
        className="absolute bottom-7 right-3 rounded-full border-[3px] border-ink bg-black/45 px-2.5 py-1 text-xs leading-none"
        aria-label="BGM开关"
        onClick={() => {
          sfx.play("click");
          setMusic(bgm.toggle());
        }}
      >
        {music ? "🎵" : "🎶"}
      </button>

      <div className="absolute bottom-2 text-center text-[10px] text-cream/35">
        v{CONFIG.meta.version} · 数据来自 cards_design.xlsx · 纯前端 / 零外部图片
      </div>

      <Sheet open={help === "rules"} onClose={() => setHelp(null)} title="玩法说明" subtitle="本质是小丑牌，换了个泡面壳">
        <div className="space-y-2 text-sm font-bold leading-relaxed">
          <p>1. 每回合出一手牌（最多 5 张），系统按「牌型基础分 → 逐张结算 → 留手牌 → 泡面牌」的顺序算分。</p>
          <p>2. 得分 = 总{CONFIG.term.chips} × 总{CONFIG.term.mult}，达到目标分就过关。</p>
          <p>3. 出牌次数用完、分数没够就挂科；过关后进{CONFIG.texts.shop}买泡面牌和消耗品。</p>
          <p>4. 每回合结束：每存 ¥5 得 ¥1 利息（上限 ¥5），剩下的出牌次数每点换 ¥1。</p>
          <p>5. 花色：♥浪漫 ♠虚荣 ♦抠门 ♣阴暗；牌型见游戏内「牌型」按钮。</p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1 text-[11px] font-bold">
          <div className="rounded-md bg-chilly px-2 py-1 text-white">排面值 = Chips</div>
          <div className="rounded-md bg-hot px-2 py-1 text-white">嘴硬倍率 = Mult</div>
          <div className="rounded-md bg-coin px-2 py-1 text-ink">生活费 = 金币 $</div>
          <div className="rounded-md bg-plum px-2 py-1 text-white">泡面牌 = Joker</div>
        </div>
      </Sheet>

      <Sheet open={help === "terms"} onClose={() => setHelp(null)} title="概念对照" subtitle="原版术语 → 泡面牌术语">
        <div className="space-y-1.5 text-[13px] font-bold">
          {[
            ["筹码 Chips", CONFIG.term.chips, "#2f6bff"],
            ["倍率 Mult", CONFIG.term.mult, "#ff3b30"],
            ["金币 $", CONFIG.term.money, "#ffcf1b"],
            ["小丑牌 Joker", CONFIG.term.joker, "#7b2cbf"],
            ["塔罗牌 / 星球牌 / 幻灵牌", `${CONFIG.term.tarot} / ${CONFIG.term.planet} / ${CONFIG.term.spectral}`, "#2f6b3f"],
            ["小盲注 / 大盲注 / Boss 盲注", `${CONFIG.term.blind?.small ?? "小测"} / ${CONFIG.term.blind?.big ?? "期中"} / ${CONFIG.term.blind?.boss ?? "期末"}`, "#e09f3e"],
          ].map(([a, b, c]) => (
            <div key={a as string} className="flex items-center gap-2 rounded-lg border-[2.5px] border-ink bg-cream px-2 py-1.5 text-ink">
              <span className="flex-1">{a}</span>
              <span className="text-ink/40">→</span>
              <span className="rounded px-1.5 py-0.5 text-white" style={{ background: c as string }}>
                {b as string}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1.5 text-[12px] font-bold">
          {CONFIG.suits.map((s) => (
            <div key={s.id} className="flex items-center gap-1.5 rounded-lg border-[2.5px] border-ink bg-cream px-2 py-1 text-ink">
              <Svg html={`<svg viewBox="0 0 100 100">${s.svg}</svg>`} className="h-4 w-4 [&>svg]:h-full [&>svg]:w-full" />
              <span>{s.label ?? s.name}</span>
              <span className="ml-auto truncate text-[10px] font-normal text-ink/50">{s.desc}</span>
            </div>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
