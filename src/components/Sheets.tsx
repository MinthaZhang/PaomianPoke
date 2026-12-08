import { CONFIG, HAND_MAP, JOKER_MAP, CONSUMABLE_MAP, fmtNum } from "../engine/data";
import type { ConsumableInst, JokerInst, PlayingCard } from "../engine/types";
import { CardView } from "./CardView";
import { ConsumableView, JokerView, RARITY_COLOR } from "./JokerView";
import { RARITY_LABEL } from "./JokerView";
import { Sheet } from "./Sheet";
import { Svg } from "./Svg";

export function ChipsBadge({ chips, mult, size = "md" }: { chips: number; mult: number; size?: "sm" | "md" | "lg" }) {
  const t = size === "lg" ? "text-2xl" : size === "sm" ? "text-[13px]" : "text-lg";
  return (
    <div className="flex items-center gap-1">
      <span
        className={`rounded border-[2px] border-ink px-1.5 font-num leading-none ${t}`}
        style={{ background: "#2f6bff", color: "#eaf1ff" }}
      >
        {fmtNum(chips)}
      </span>
      <span className="text-sm font-black text-ink/70">×</span>
      <span
        className={`rounded border-[2px] border-ink px-1.5 font-display leading-none ${t}`}
        style={{ background: "#ff3b30", color: "#fff" }}
      >
        {fmtNum(mult)}
      </span>
    </div>
  );
}

export function HandTypesSheet({
  open,
  onClose,
  handLevels,
  activeId,
}: {
  open: boolean;
  onClose: () => void;
  handLevels: Record<string, number>;
  activeId?: string;
}) {
  return (
    <Sheet open={open} onClose={onClose} title="牌型表" subtitle="等级越高，底分与倍率越高">
      <div className="space-y-1">
        {CONFIG.hands.map((h) => {
          const lv = handLevels[h.id] ?? 1;
          const chips = h.baseChips + (lv - 1) * h.levelChips;
          const mult = h.baseMult + (lv - 1) * h.levelMult;
          return (
            <div
              key={h.id}
              className={`flex items-center gap-2 rounded-lg border-2 px-2 py-1 ${
                h.id === activeId ? "border-hot bg-hot/10" : "border-ink/15 bg-black/5"
              } ${h.secret ? "opacity-70" : ""}`}
            >
              <div className="w-24 shrink-0">
                <div className="font-display text-[15px] leading-tight">{h.label ?? h.name}</div>
                <div className="text-[10px] font-bold text-ink/50">Lv.{lv}{h.secret ? " · 隐藏" : ""}</div>
              </div>
              <div className="ml-auto flex items-center gap-1">
                <span className="rounded bg-chilly px-1.5 font-num text-sm text-white">{fmtNum(chips)}</span>
                <span className="text-xs font-black text-ink/60">×</span>
                <span className="rounded bg-hot px-1.5 font-num text-sm text-white">{fmtNum(mult)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}

export function DeckSheet({ open, onClose, deck }: { open: boolean; onClose: () => void; deck: PlayingCard[] }) {
  const counts = CONFIG.suits.map((s) => ({ s, n: deck.filter((c) => c.suit === s.id).length }));
  return (
    <Sheet open={open} onClose={onClose} title="牌堆" subtitle={`共 ${deck.length} 张`}>
      <div className="mb-2 flex flex-wrap gap-1">
        {counts.map(({ s, n }) => (
          <span key={s.id} className="chip bg-white text-ink">
            <Svg html={s.svg} className="h-3 w-3 [&>svg]:h-3 [&>svg]:w-3" />
            {s.label ?? s.name} {n}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-9 gap-1">
        {deck.map((c) => (
          <div key={c.uid} className="aspect-[3/4]">
            <CardView card={c} compact />
          </div>
        ))}
      </div>
    </Sheet>
  );
}

export function JokerDetail({
  open,
  onClose,
  inst,
  onSell,
  onUse,
  footerNote,
}: {
  open: boolean;
  onClose: () => void;
  inst: JokerInst | null;
  onSell?: (uid: string) => void;
  onUse?: (uid: string) => void;
  footerNote?: string;
}) {
  const def = inst ? JOKER_MAP.get(inst.id) : undefined;
  if (!def || !inst) return null;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={def.name}
      subtitle={`${RARITY_LABEL[def.rarity] ?? def.rarity} · ¥${def.cost}${inst.edition ? ` · ${inst.edition}` : ""}`}
      footer={
        <div className="flex gap-2">
          {onUse && (
            <button className="btn-blue flex-1" onClick={() => onUse(inst.uid)}>
              使用
            </button>
          )}
          {onSell && (
            <button className="btn-hot flex-1" onClick={() => onSell(inst.uid)}>
              卖掉（+¥{Math.max(1, Math.floor(def.cost / 2))}）
            </button>
          )}
        </div>
      }
    >
      <div className="flex gap-3">
        <div className="w-24 shrink-0">
          <JokerView def={def} />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-sm font-bold leading-snug">{def.desc}</p>
          {def.originalName && (
            <p className="text-[11px] leading-snug text-ink/55">
              原型：{def.originalName}　{def.timing ? `时机：${def.timing}` : ""}
            </p>
          )}
          {footerNote && <p className="text-[11px] font-bold text-hot">{footerNote}</p>}
        </div>
      </div>
    </Sheet>
  );
}

export function ConsumableDetail({
  open,
  onClose,
  inst,
  onUse,
  onSell,
}: {
  open: boolean;
  onClose: () => void;
  inst: ConsumableInst | null;
  onUse?: (uid: string) => void;
  onSell?: (uid: string) => void;
}) {
  const def = inst ? CONSUMABLE_MAP.get(inst.id) : undefined;
  if (!def || !inst) return null;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={def.name}
      subtitle={`${def.kind === "tarot" ? "候面牌" : def.kind === "planet" ? "219牌" : "社死牌"} · ¥${def.cost}`}
      footer={
        <div className="flex gap-2">
          {onUse && (
            <button className="btn-blue flex-1" onClick={() => onUse(inst.uid)}>
              {def.requiresCards ? "选牌使用" : "使用"}
            </button>
          )}
          {onSell && (
            <button className="btn-hot flex-1" onClick={() => onSell(inst.uid)}>
              卖掉（+¥{Math.max(1, Math.floor(def.cost / 2))}）
            </button>
          )}
        </div>
      }
    >
      <div className="flex gap-3">
        <div className="w-24 shrink-0">
          <ConsumableView def={def} />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-sm font-bold leading-snug">{def.desc}</p>
          {def.requiresCards && <p className="text-[11px] font-bold text-hot">使用前需要选择牌（最多 {def.maxTargets} 张）</p>}
          <p className="text-[11px] leading-snug text-ink/50">原型：{def.originalName}</p>
        </div>
      </div>
    </Sheet>
  );
}

export function ShopDetail({
  open,
  onClose,
  kind,
  id,
  onBuy,
  price,
  canAfford,
}: {
  open: boolean;
  onClose: () => void;
  kind: "joker" | "consumable";
  id: string;
  price: number;
  canAfford: boolean;
  onBuy: () => void;
}) {
  const joker = kind === "joker" ? JOKER_MAP.get(id) : undefined;
  const cons = kind === "consumable" ? CONSUMABLE_MAP.get(id) : undefined;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={joker?.name ?? cons?.name ?? ""}
      subtitle={
        joker
          ? `${RARITY_LABEL[joker.rarity] ?? joker.rarity} · ¥${price}`
          : `${cons?.kind === "tarot" ? "候面牌" : cons?.kind === "planet" ? "219牌" : "社死牌"} · ¥${price}`
      }
      footer={
        <button className="btn-noodle w-full" disabled={!canAfford} onClick={onBuy}>
          {canAfford ? `买下（¥${price}）` : "生活费不够"}
        </button>
      }
    >
      <div className="flex gap-3">
        <div className="w-24 shrink-0">
          {joker ? <JokerView def={joker} /> : cons ? <ConsumableView def={cons} /> : null}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-sm font-bold leading-snug">{joker?.desc ?? cons?.desc}</p>
          {joker && (
            <p className="text-[11px] leading-snug text-ink/50">
              时机：{joker.timing || "—"}　原型：{joker.originalName}
            </p>
          )}
          {joker && (
            <span className="chip" style={{ background: RARITY_COLOR[joker.rarity] ?? "#ccc" }}>
              {RARITY_LABEL[joker.rarity] ?? joker.rarity}
            </span>
          )}
        </div>
      </div>
    </Sheet>
  );
}
