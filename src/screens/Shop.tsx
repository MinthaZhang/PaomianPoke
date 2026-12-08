import { useState } from "react";
import { motion } from "framer-motion";
import { CONFIG, JOKER_MAP, CONSUMABLE_MAP, RULES, fmtNum } from "../engine/data";
import { Svg } from "../components/Svg";
import { useGame } from "../engine/store";
import { CardView } from "../components/CardView";
import { ConsumableView, JokerView } from "../components/JokerView";
import { ConsumableDetail, JokerDetail, ShopDetail } from "../components/Sheets";
import { sfx } from "../audio/sfx";

export function Shop() {
  const g = useGame();
  const [detail, setDetail] = useState<{ kind: "joker" | "consumable"; id: string; price: number } | null>(null);
  const [jokerUid, setJokerUid] = useState<string | null>(null);
  const [consUid, setConsUid] = useState<string | null>(null);
  const rerollCost = RULES.rerollBase + g.rerolls * RULES.rerollStep;
  const interest = Math.min(RULES.interestCap, Math.floor(Math.max(0, g.money) / RULES.interestPer));
  const slots = g.slots();

  return (
    <div className="felt-bg grain relative flex h-[100dvh] w-full flex-col overflow-hidden text-cream">
      <header className="flex items-center gap-2 px-3 pt-3">
        <div
          className="shrink-0 font-display text-lg text-noodle"
          style={{ textShadow: "0 2px 0 #1a1a1a, 1px 0 0 #1a1a1a, -1px 0 0 #1a1a1a" }}
        >
          {CONFIG.texts.shop}
        </div>
        <div className="rounded-lg border-[3px] border-ink bg-coin px-2 py-0.5 font-display text-ink">¥ {g.money}</div>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            className="btn-paper px-2.5 py-1 text-xs"
            disabled={g.money < rerollCost}
            onClick={() => g.rerollShop()}
          >
            刷新 ¥{rerollCost}
          </button>
          <button className="btn-noodle px-2.5 py-1 text-xs" onClick={() => g.leaveShop()}>
            下一关 →
          </button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[680px] flex-1 flex-col gap-2 overflow-y-auto px-2.5 py-2">
        {/* 商店货架 */}
        <div className="flex items-center justify-between text-[11px] font-bold text-cream/60">
          <span>本店今日货（点开看详情）</span>
          <span>{g.shop.filter((o) => !o.sold).length} 件在售</span>
        </div>
        {g.shop.length === 0 && (
          <div className="rounded-xl border-2 border-dashed border-cream/25 px-3 py-6 text-center text-xs font-bold text-cream/50">
            货架空了，点右上角「刷新」再进一批货
          </div>
        )}
        <div className="grid grid-cols-3 gap-1.5">
          {g.shop.map((o) => {
            const joker = o.kind === "joker" ? JOKER_MAP.get(o.id!) : undefined;
            const cons = o.kind === "consumable" ? CONSUMABLE_MAP.get(o.id!) : undefined;
            const sold = o.sold;
            return (
              <motion.div
                key={o.uid}
                className="relative flex flex-col"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
              >
                <button
                  data-testid="offer"
                  className="relative w-full"
                  disabled={sold}
                  onClick={() => {
                    sfx.play("click");
                    if (o.kind === "card") {
                      g.buyOffer(o.uid);
                    } else {
                      setDetail({ kind: o.kind as "joker" | "consumable", id: o.id!, price: o.price });
                    }
                  }}
                  style={{ opacity: sold || g.money < o.price ? 0.45 : 1 }}
                >
                  {joker && <JokerView def={joker} />}
                  {cons && <ConsumableView def={cons} />}
                  {o.kind === "card" && o.card && (
                    <div className="rounded-lg border-[3px] border-ink bg-ink/40 p-1">
                      <CardView card={o.card} />
                    </div>
                  )}
                  {sold && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/65">
                      <span className="rotate-[-8deg] font-display text-lg text-hot">已售出</span>
                    </div>
                  )}
                </button>
                <button
                  className="btn-paper mt-1 py-1 text-xs"
                  disabled={sold || g.money < o.price}
                  onClick={() => g.buyOffer(o.uid)}
                >
                  ¥{o.price}
                </button>
              </motion.div>
            );
          })}
        </div>

        <div className="rounded-lg border-2 border-cream/15 bg-black/25 px-2 py-1 text-[11px] font-bold text-cream/60">
          每存 ¥{RULES.interestPer} 得 ¥1 利息（当前可领 ¥{interest}，上限 ¥{RULES.interestCap}）
        </div>

        {/* 我的泡面牌 */}
        <div>
          <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-cream/60">
            <span>
              我的泡面牌 {g.jokers.length}/{slots.jokers}
            </span>
            <span>点开可卖</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {Array.from({ length: slots.jokers }).map((_, i) => {
              const j = g.jokers[i];
              return (
                <div key={`mj${i}`}>
                  {j ? (
                    <JokerView def={JOKER_MAP.get(j.id)!} size="sm" onClick={() => setJokerUid(j.uid)} />
                  ) : (
                    <div className="flex aspect-[3/4] items-center justify-center rounded-lg border-2 border-dashed border-cream/20" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 我的消耗品 */}
        <div>
          <div className="mb-1 text-[11px] font-bold text-cream/60">
            我的消耗品 {g.consumables.length}/{slots.consumables}
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {g.consumables.map((c) => (
              <ConsumableView key={c.uid} def={CONSUMABLE_MAP.get(c.id)!} size="sm" onClick={() => setConsUid(c.uid)} />
            ))}
            {Array.from({ length: Math.max(0, slots.consumables - g.consumables.length) }).map((_, i) => (
              <div key={`ec${i}`} className="aspect-[3/4] rounded-lg border-2 border-dashed border-cream/20" />
            ))}
          </div>
        </div>

        {/* 下一关预告 */}
        {g.blind && (
          <div className="flex items-center gap-2.5 rounded-xl border-2 border-cream/15 bg-black/25 px-2.5 py-2">
            <div className="h-[52px] w-[38px] shrink-0 overflow-hidden rounded-md">
              <Svg
                html={CONFIG.art.blinds[g.blind.type] ?? CONFIG.art.blinds.small}
                className="[&>svg]:h-full [&>svg]:w-full"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-cream/55">下一关</div>
              <div className="truncate font-display text-sm text-noodle">
                {CONFIG.antes[Math.min(g.ante, 8) - 1]?.label} · {g.blind.name}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-bold text-cream/55">目标</div>
              <div className="font-display text-sm">{fmtNum(g.blind.target)}</div>
            </div>
          </div>
        )}

        {/* 牌堆信息 */}
        <div className="mt-auto rounded-lg border-2 border-cream/15 bg-black/25 px-2 py-1 text-[11px] font-bold text-cream/60">
          牌堆 {g.deck.length} 张 · 已出牌 {g.stats.handsPlayed} 次 · 弃牌 {g.stats.discardsUsed} 次 · 最高单手{' '}
          {g.stats.bestHand.toLocaleString("en-US")}
        </div>
      </div>

      <ShopDetail
        open={!!detail}
        onClose={() => setDetail(null)}
        kind={detail?.kind ?? "joker"}
        id={detail?.id ?? ""}
        price={detail?.price ?? 0}
        canAfford={!!detail && g.money >= detail.price}
        onBuy={() => {
          if (!detail) return;
          const offer = g.shop.find((o) => o.id === detail.id && !o.sold);
          if (offer) g.buyOffer(offer.uid);
          setDetail(null);
        }}
      />
      <JokerDetail
        open={!!jokerUid}
        onClose={() => setJokerUid(null)}
        inst={g.jokers.find((j) => j.uid === jokerUid) ?? null}
        onSell={(uid) => {
          g.sellJoker(uid);
          setJokerUid(null);
        }}
      />
      <ConsumableDetail
        open={!!consUid}
        onClose={() => setConsUid(null)}
        inst={g.consumables.find((c) => c.uid === consUid) ?? null}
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
