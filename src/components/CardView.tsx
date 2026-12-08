import { motion } from "framer-motion";
import type { PlayingCard } from "../engine/types";
import { CONFIG, SUIT_MAP } from "../engine/data";
import { Svg } from "./Svg";
import { SuitIcon } from "./Svg";

const SUIT_COLOR: Record<string, string> = {
  H: "#ff2f4b",
  D: "#ff2f4b",
  S: "#211a17",
  C: "#1f7a3d",
};

const ENH_COLOR: Record<string, string> = Object.fromEntries(
  (CONFIG.enhancements ?? []).map((e: { id: string; color: string }) => [e.id, e.color]),
);

export function CardView({
  card,
  selected = false,
  active = false,
  debuffed = false,
  dimmed = false,
  onPress,
  compact = false,
  size = "md",
}: {
  card: PlayingCard;
  selected?: boolean;
  active?: boolean;
  debuffed?: boolean;
  dimmed?: boolean;
  onPress?: () => void;
  compact?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const rankCls =
    size === "lg"
      ? "text-[19px]"
      : size === "sm" || compact
        ? "text-[10px]"
        : "text-[clamp(13px,3.6vw,18px)]";
  const suitCls =
    size === "lg" ? "h-4 w-4" : size === "sm" || compact ? "h-[9px] w-[9px]" : "h-[clamp(9px,2.7vw,14px)] w-[clamp(9px,2.7vw,14px)]";
  const suit = SUIT_MAP.get(card.suit);
  const color = SUIT_COLOR[card.suit] ?? "#211a17";
  const enh = card.enhancement;
  const enhColor = enh ? ENH_COLOR[enh] : undefined;
  const isFace = card.rank === "J" || card.rank === "Q" || card.rank === "K";

  return (
    <motion.button
      type="button"
      onClick={onPress}
      disabled={!onPress}
      aria-label={`${card.rank}${suit?.name ?? ""}`}
      className="relative aspect-[3/4] w-full shrink-0 rounded-[7px] outline-none"
      style={{ transformPerspective: 720, transformStyle: "preserve-3d" }}
      animate={{
        y: selected ? -12 : 0,
        rotate: selected ? -3 : 0,
        scale: active ? 1.1 : 1,
        filter: debuffed ? "grayscale(1) brightness(.7)" : "none",
        opacity: dimmed ? 0.45 : 1,
      }}
      whileHover={onPress ? { y: selected ? -18 : -7, rotateX: -9, rotateY: 7, scale: 1.05 } : undefined}
      whileTap={onPress ? { scale: 0.96 } : undefined}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
    >
      <div
        className="absolute inset-0 overflow-hidden rounded-[7px] border-[2.5px] border-ink"
        style={{
          background: enh
            ? `linear-gradient(160deg,#fffdf3 0%, #fff8e2 60%, ${enhColor}44 100%)`
            : "linear-gradient(160deg,#fffdf3 0%, #fff6e0 62%, #f4e2bb 100%)",
          boxShadow: active
            ? `0 0 0 3px ${enhColor ?? "#ffd93d"}, 0 0 18px rgba(255,217,61,.85)`
            : selected
              ? "0 6px 0 rgba(0,0,0,.45), 0 0 0 2px #ffd93d"
              : "0 3px 0 rgba(0,0,0,.45)",
        }}
      >
        {/* 左上角点数 */}
        <div className="absolute left-[3px] top-[1px] flex flex-col items-center leading-none" style={{ color }}>
          <span className={`font-num ${rankCls}`}>{card.rank}</span>
          <SuitIcon svg={suit?.svg ?? ""} className={suitCls} />
        </div>

        {/* 中央插画 */}
        {isFace ? (
          <>
            <Svg
              html={CONFIG.art.faces?.[card.rank] ?? ""}
              className="pointer-events-none absolute inset-0 h-full w-full [&>svg]:h-full [&>svg]:w-full"
            />
            <div className="absolute inset-x-0 bottom-[1px] flex justify-center">
              <span
                className={`rounded bg-ink/80 px-1 font-display leading-tight text-cream ${
                  size === "lg" ? "text-[11px]" : compact ? "text-[7px]" : "text-[9px]"
                }`}
                style={{ textShadow: "0 1px 0 #000" }}
              >
                {CONFIG.meta.faceNames?.[card.rank] ?? card.rank}
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-[24%] flex justify-center">
              <SuitIcon
                svg={suit?.svg ?? ""}
                className={size === "lg" ? "h-5 w-5" : compact ? "h-3 w-3" : "h-[clamp(11px,3.4vw,16px)] w-[clamp(11px,3.4vw,16px)]"}
              />
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-[2px]">
            <div
              className="opacity-95"
              style={{
                width: compact ? "58%" : "64%",
                height: compact ? "58%" : "64%",
                filter: "drop-shadow(0 1px 0 rgba(0,0,0,.25))",
              }}
            >
              <SuitIcon svg={suit?.svg ?? ""} className="h-full w-full" />
            </div>
          </div>
        )}
        {/* 强化标记 */}
        {enh && (
          <div
            className="absolute -right-[1px] top-[2px] rounded-l px-[3px] py-[1px] text-[7px] font-black text-ink"
            style={{ background: enhColor }}
          >
            {enh === "bonus" ? "+30" : enh === "mult" ? "+4" : enh === "wild" ? "★" : enh === "glass" ? "×2" : enh === "steel" ? "钢" : enh === "gold" ? "¥3" : "?"}
          </div>
        )}

        {/* 右下角倒置点数 */}
        <div
          className="absolute bottom-[1px] right-[3px] rotate-180 leading-none"
          style={{ color }}
        >
          <span className={`font-num ${rankCls}`}>{card.rank}</span>
        </div>

        {enh === "steel" && <div className="pointer-events-none absolute inset-0 rounded-[5px] bg-slate-300/25" />}
        {enh === "glass" && <div className="pointer-events-none absolute inset-0 rounded-[5px] bg-cyan-200/30" />}

        {debuffed && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-display text-xl text-hot drop-shadow">✕</span>
          </div>
        )}
      </div>
    </motion.button>
  );
}

export function CardMini({ card }: { card: PlayingCard }) {
  const suit = SUIT_MAP.get(card.suit);
  return (
    <div className="flex h-6 w-5 flex-col items-center justify-center rounded border border-ink/70 bg-cream text-[9px] font-bold leading-none text-ink">
      <span>{card.rank}</span>
      <SuitIcon svg={suit?.svg ?? ""} className="h-[7px] w-[7px]" />
    </div>
  );
}
