import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CONFIG, JOKER_MAP, CONSUMABLE_MAP, RULES, TERM, fmtNum, fmtScore } from "../engine/data";
import { buildPlan } from "../engine/scoring";
import { useGame } from "../engine/store";
import type { PlayingCard } from "../engine/types";
import { CardView } from "../components/CardView";
import { JokerView, ConsumableView } from "../components/JokerView";
import { ConsumableDetail, DeckSheet, HandTypesSheet, JokerDetail } from "../components/Sheets";
import { sfx } from "../audio/sfx";
import { bgm } from "../audio/music";
import { Svg } from "../components/Svg";

function NumBox({ value, color, small }: { value: number; color: string; small?: boolean }) {
  return (
    <motion.div
      key={value}
      initial={{ scale: 0.86 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 18 }}
      className={`min-w-[68px] rounded-xl border-[3px] border-ink text-center font-display leading-none shadow-card ${
        small ? "px-2 py-1 text-lg" : "px-3 py-1.5 text-2xl sm:text-3xl"
      }`}
      style={{ background: color, color: "#fff", textShadow: "0 2px 0 rgba(0,0,0,.35)" }}
    >
      {fmtNum(value)}
    </motion.div>
  );
}

export function Table() {
  const g = useGame();
  const mascot = JOKER_MAP.get("JK_01");
  const [sheet, setSheet] = useState<null | "hands" | "deck">(null);
  const [jokerUid, setJokerUid] = useState<string | null>(null);
  const [consUid, setConsUid] = useState<string | null>(null);
  const [sound, setSound] = useState(sfx.enabled);
  const [music, setMusic] = useState(bgm.playing || bgm.enabled);

  const bossEffect = g.blind?.bossId ? CONFIG.bosses.find((b) => b.id === g.blind!.bossId)?.effect : undefined;
  const debuffSuit = bossEffect?.type === "debuffSuit" ? bossEffect.suit : null;

  const selectedCards = useMemo(
    () => g.selected.map((uid) => g.hand.find((c) => c.uid === uid)).filter((c): c is PlayingCard => !!c),
    [g.selected, g.hand],
  );
  const restHand = useMemo(() => g.hand.filter((c) => !g.selected.includes(c.uid)), [g.hand, g.selected]);

  const preview = useMemo(() => {
    if (!selectedCards.length) return null;
    return buildPlan({
      played: selectedCards,
      hand: restHand,
      jokers: g.jokers,
      handLevels: g.handLevels,
      money: g.money,
      deckSize: g.deck.length,
      discardsTotal: g.stats.discardsUsed,
      debuffSuit,
      boss: g.blind,
    });
  }, [selectedCards, restHand, g.jokers, g.handLevels, g.money, g.deck.length, g.stats.discardsUsed, debuffSuit, g.blind]);

  const scoring = g.phase === "scoring";
  const target = g.blind?.target ?? 0;
  const pct = target > 0 ? Math.min(100, (g.roundScore / target) * 100) : 0;
  const canPlay = g.selected.length > 0 && g.handsLeft > 0 && !scoring && !g.targeting;
  const canDiscard = g.selected.length > 0 && g.discardsLeft > 0 && !scoring && !g.targeting;

  const showingPlayed = scoring || g.played.length > 0;
  const chips = scoring || showingPlayed ? g.chipsShown : preview?.chips ?? 0;
  const mult = scoring || showingPlayed ? g.multShown : preview?.mult ?? 0;
  const activeJokerInst = g.jokers.find((j) => j.uid === jokerUid) ?? null;
  const activeConsInst = g.consumables.find((c) => c.uid === consUid) ?? null;
  const targetDef = g.targeting ? CONSUMABLE_MAP.get(g.consumables.find((c) => c.uid === g.targeting)?.id ?? "") : undefined;

  const isDebuffed = (c: PlayingCard) => !!c.debuffed || (!!debuffSuit && c.suit === debuffSuit);

  return (
    <div className="felt-bg grain relative flex h-[100dvh] w-full flex-col overflow-hidden text-cream">
      {/* 顶部信息条 */}
      <header className="flex items-center gap-1.5 px-2 pt-2">
        <div className="chip border-cream/40 bg-black/40 text-cream">
          <span className="text-noodle">{CONFIG.antes[Math.min(g.ante, 8) - 1]?.label}</span>
          <span className="opacity-60">·</span>
          <span>{g.blind?.name}</span>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="flex items-center gap-1 rounded-lg border-[3px] border-ink bg-coin px-2 py-0.5 font-display text-ink">
            <span className="text-sm">¥</span>
            <span className="text-base leading-none">{g.money}</span>
          </div>
          <button
            className="rounded-lg border-[3px] border-ink bg-black/40 px-2 py-1 text-sm leading-none"
            onClick={() => {
              const next = !sound;
              sfx.enabled = next;
              setSound(next);
              if (next) sfx.play("click");
            }}
            aria-label="音效开关"
          >
            {sound ? "🔊" : "🔇"}
          </button>
          <button
            className="rounded-lg border-[3px] border-ink bg-black/40 px-2 py-1 text-sm leading-none"
            onClick={() => {
              sfx.play("click");
              setMusic(bgm.toggle());
            }}
            aria-label="BGM开关"
          >
            {music ? "🎵" : "🎶"}
          </button>
          <button
            className="rounded-lg border-[3px] border-ink bg-black/40 px-2 py-1 text-sm leading-none"
            onClick={() => {
              sfx.play("click");
              g.toMenu();
            }}
            aria-label="主菜单"
          >
            ☰
          </button>
        </div>
      </header>

      {/* 目标 / 本轮 */}
      <div className="relative mx-2 mt-1.5 h-11 shrink-0 overflow-hidden rounded-xl border-[3px] border-ink bg-black/55">
        <motion.div
          className="absolute inset-y-0 left-0"
          style={{ background: "linear-gradient(90deg, rgba(47,107,255,.85), rgba(47,107,255,.35))" }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
        <div className="relative flex h-full items-center justify-between px-2.5">
          <div className="text-[11px] font-bold leading-tight">
            <div className="opacity-60">目标分数</div>
            <div className="font-num text-base leading-none">{fmtNum(target)}</div>
          </div>
          <div className="text-[11px] font-bold leading-tight text-right">
            <div className="opacity-60">本轮已得</div>
            <div className="font-num text-base leading-none text-noodle">{fmtScore(g.roundScore)}</div>
          </div>
        </div>
      </div>

      {/* 泡面牌槽 + 消耗品槽 */}
      <div className="mx-auto mt-1.5 grid w-full max-w-[600px] shrink-0 grid-cols-7 gap-1 px-2 md:max-w-[700px]">
        {Array.from({ length: RULES.jokerSlots }).map((_, i) => {
          const j = g.jokers[i];
          return (
            <div key={`j${i}`} className="aspect-[3/4]">
              {j ? (
                <JokerView
                  def={JOKER_MAP.get(j.id)!}
                  active={g.activeJoker === j.uid}
                  onClick={() => {
                    sfx.play("click");
                    setJokerUid(j.uid);
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed border-cream/25 bg-black/20 text-[10px] text-cream/30">
                  {i === 0 ? "空" : ""}
                </div>
              )}
            </div>
          );
        })}
        {Array.from({ length: RULES.consumableSlots }).map((_, i) => {
          const c = g.consumables[i];
          return (
            <div key={`c${i}`} className="aspect-[3/4]">
              {c ? (
                <ConsumableView
                  def={CONSUMABLE_MAP.get(c.id)!}
                  onClick={() => {
                    sfx.play("click");
                    setConsUid(c.uid);
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed border-plum/40 bg-black/20 text-[10px] text-cream/30">
                  {i === 0 ? "空" : ""}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 中央结算区 */}
      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-end gap-1.5 px-2 pb-1">
        {!scoring && g.played.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-[0.12]">
            {mascot && (
              <Svg html={mascot.svgContent} className="w-[88px] [&>svg]:h-full [&>svg]:w-full" />
            )}
            <span className="font-display text-xs tracking-wide text-cream">
              目标 {fmtScore(g.blind?.target ?? 0)}
            </span>
          </div>
        )}
        <AnimatePresence>
          {(scoring || g.played.length > 0) && (
            <motion.div
              className="flex items-end justify-center gap-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              {g.played.map((c) => (
                <div key={c.uid} className="w-[clamp(38px,10vw,58px)] md:w-[74px]">
                  <CardView
                    card={c}
                    active={g.activeCard === c.uid}
                    debuffed={isDebuffed(c)}
                    size="sm"
                    dimmed={false}
                  />
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-center gap-2">
          <NumBox value={chips} color="#2f6bff" />
          <span className="font-display text-xl text-cream/80">×</span>
          <NumBox value={mult} color="#ff3b30" />
        </div>

        <div className="flex min-h-[18px] items-center gap-2 text-center">
          {preview && !scoring && (
            <span className="rounded-md bg-cream px-2 py-0.5 font-display text-[13px] text-ink">
              {preview.handName}
              {preview.level > 1 && <span className="ml-1 text-[10px] text-ink/60">Lv.{preview.level}</span>}
              <span className="ml-1.5 font-num text-ink/60">≈ {fmtScore(preview.finalScore)}</span>
            </span>
          )}
          {!preview && !scoring && !showingPlayed && (
            <span className="text-[11px] font-bold text-cream/45">{CONFIG.texts.selectHint}</span>
          )}
          {!preview && !scoring && showingPlayed && g.lastScore > 0 && (
            <span className="rounded-md bg-cream px-2 py-0.5 font-display text-[13px] text-ink">
              本手 +{fmtScore(g.lastScore)}
            </span>
          )}
          {scoring && (
            <motion.span
              key={g.lastEvent?.label ?? g.lastScore}
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="rounded-md bg-ink/80 px-2 py-0.5 text-[12px] font-bold text-noodle"
            >
              {g.lastEvent?.label ?? (g.activeCard ? "结算中…" : "算分中…")}
            </motion.span>
          )}
        </div>

        {scoring && g.lastScore > 0 && (
          <motion.div
            key={`flash-${g.scoreFlash}`}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            className="pointer-events-none absolute inset-x-0 top-1 text-center font-display text-xl text-noodle drop-shadow"
            style={{ textShadow: "0 3px 0 #000" }}
          >
            +{fmtScore(g.lastScore)}
          </motion.div>
        )}
      </div>

      {/* 目标选取条 / 工具栏 */}
      <div className="mx-auto flex h-7 w-full max-w-[640px] shrink-0 items-center justify-between gap-1 px-2 md:max-w-[720px]">
        {g.targeting && targetDef ? (
          <div className="flex w-full items-center gap-1.5 rounded-lg border-[2px] border-plum bg-plum/30 px-2 py-0.5">
            <span className="truncate text-[11px] font-bold">
              {targetDef.name}：选 {g.targetSel.length}/{targetDef.maxTargets}
            </span>
            <button
              className="ml-auto rounded-md border-2 border-ink bg-noodle px-2 text-[11px] font-bold text-ink"
              onClick={() => g.confirmConsumable()}
            >
              确认
            </button>
            <button
              className="rounded-md border-2 border-ink bg-black/40 px-2 text-[11px] font-bold"
              onClick={() => g.cancelConsumable()}
            >
              取消
            </button>
          </div>
        ) : (
          <>
            <span className="rounded-md bg-black/35 px-1.5 py-0.5 text-[11px] font-bold text-cream/70">
              手牌 {g.hand.length}
            </span>
            <div className="flex items-center gap-1">
              <button className="rounded-md border-2 border-ink/70 bg-black/35 px-2 py-0.5 text-[11px] font-bold" onClick={() => { sfx.play("click"); g.sortHand("rank"); }}>
                排序
              </button>
              <button className="rounded-md border-2 border-ink/70 bg-black/35 px-2 py-0.5 text-[11px] font-bold" onClick={() => { sfx.play("click"); setSheet("hands"); }}>
                牌型
              </button>
              <button className="rounded-md border-2 border-ink/70 bg-black/35 px-2 py-0.5 text-[11px] font-bold" onClick={() => { sfx.play("click"); setSheet("deck"); }}>
                牌堆 {g.deck.length}
              </button>
            </div>
          </>
        )}
      </div>

      {/* 手牌：手机竖屏 4 列 2 行（够大、好点），横屏/桌面一行 8 张 */}
      <div className="mx-auto mt-1 grid w-full max-w-[430px] grid-cols-4 items-end gap-x-1.5 gap-y-1 px-1.5 pb-1 pt-2 md:max-w-[720px] md:grid-cols-8 md:gap-x-1.5 lg:max-w-[840px]">
        <AnimatePresence initial={false}>
          {g.hand.map((c, i) => (
            <motion.div
              key={c.uid}
              className="min-w-0"
              initial={{ opacity: 0, y: -26, rotate: -8 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: -30, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 320, damping: 26, delay: Math.min(i * 0.03, 0.18) }}
            >
              <CardView
                card={c}
                size={g.hand.length > 5 ? "md" : "lg"}
                selected={g.selected.includes(c.uid) || g.targetSel.includes(c.uid)}
                debuffed={isDebuffed(c)}
                onPress={() => g.toggleCard(c.uid)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 操作按钮 */}
      <div className="mx-auto mb-2 mt-1 flex w-full max-w-[640px] items-stretch gap-2 px-2 pb-[env(safe-area-inset-bottom)] md:max-w-[720px]">
        <button
          className="btn-noodle flex-1 flex-col gap-0 py-2.5 leading-none"
          disabled={!canPlay}
          onClick={() => void g.playHand()}
        >
          <span className="text-lg">{CONFIG.texts.play}</span>
          <span className="text-[10px] font-bold opacity-70">
            {g.handsLeft} 次 · {g.selected.length}/{RULES.maxSelect}
          </span>
        </button>
        <button
          className="btn-hot flex-1 flex-col gap-0 py-2.5 leading-none"
          disabled={!canDiscard}
          onClick={() => g.discardHand()}
        >
          <span className="text-lg">{CONFIG.texts.discard}</span>
          <span className="text-[10px] font-bold opacity-80">剩 {g.discardsLeft} 次</span>
        </button>
      </div>

      <HandTypesSheet open={sheet === "hands"} onClose={() => setSheet(null)} handLevels={g.handLevels} activeId={preview?.handTypeId} />
      <DeckSheet open={sheet === "deck"} onClose={() => setSheet(null)} deck={g.deck} />
      <JokerDetail
        open={!!activeJokerInst}
        onClose={() => setJokerUid(null)}
        inst={activeJokerInst}
        onSell={(uid) => {
          g.sellJoker(uid);
          setJokerUid(null);
        }}
      />
      <ConsumableDetail
        open={!!activeConsInst}
        onClose={() => setConsUid(null)}
        inst={activeConsInst}
        onUse={(uid) => {
          g.useConsumable(uid);
          setConsUid(null);
        }}
        onSell={(uid) => {
          g.sellConsumable(uid);
          setConsUid(null);
        }}
      />
    </div>
  );
}
