import { motion } from "framer-motion";
import type { ConsumableDef, JokerDef } from "../engine/types";
import { Svg } from "./Svg";

export const RARITY_LABEL: Record<string, string> = {
  common: "普通",
  uncommon: "罕见",
  rare: "稀有",
  legendary: "传奇",
  普通: "普通",
  罕见: "罕见",
  稀有: "稀有",
  传奇: "传奇",
};

export const RARITY_COLOR: Record<string, string> = {
  普通: "#b8b8b8",
  罕见: "#3d7bff",
  稀有: "#ff3b30",
  传奇: "#ffd93d",
  1: "#b8b8b8",
  2: "#3d7bff",
  3: "#ff3b30",
  4: "#ffd93d",
  common: "#b8b8b8",
  uncommon: "#3d7bff",
  rare: "#ff3b30",
  legendary: "#ffd93d",
};

export function editionClass(edition?: string) {
  switch (edition) {
    case "foil":
      return "edition-foil";
    case "holo":
      return "edition-holo";
    case "poly":
      return "edition-poly";
    case "negative":
      return "edition-negative";
    default:
      return "";
  }
}

export function JokerView({
  def,
  count,
  onClick,
  size = "md",
  active = false,
  selected = false,
  dim = false,
}: {
  def: JokerDef;
  count?: number;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
  active?: boolean;
  selected?: boolean;
  dim?: boolean;
}) {
  const ring = RARITY_COLOR[def.rarity] ?? "#b8b8b8";
  return (
    <motion.div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      className="group relative block w-full text-left outline-none"
      animate={{ y: selected ? -6 : active ? -8 : 0, scale: active ? 1.06 : 1, opacity: dim ? 0.5 : 1 }}
      whileHover={onClick ? { y: -5, rotate: -1.2 } : undefined}
      whileTap={onClick ? { scale: 0.97 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 24 }}
    >
      <div
        className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border-[3px] border-ink"
        style={{
          boxShadow: active ? `0 0 0 3px ${ring}, 0 0 20px ${ring}` : "0 3px 0 rgba(0,0,0,.5)",
        }}
      >
        <Svg html={def.svgContent} className="h-full w-full [&>svg]:h-full [&>svg]:w-full" />
        <div
          className="absolute inset-x-0 bottom-0 px-1 pb-[2px] pt-[1px] text-center"
          style={{ background: "linear-gradient(to top, rgba(10,8,6,.92) 20%, rgba(10,8,6,0))" }}
        >
          <div
            className={`truncate font-display tracking-tight text-cream ${size === "lg" ? "text-sm" : size === "sm" ? "text-[10px]" : "text-[11px]"}`}
            style={{ textShadow: "0 1px 0 #000" }}
          >
            {def.name}
          </div>
        </div>
        <div
          className="absolute left-0 top-0 rounded-br-md px-1 text-[8px] font-black text-ink"
          style={{ background: ring }}
        >
          {RARITY_LABEL[def.rarity] ?? def.rarity}
        </div>
        {def.badge && (
          <div className="absolute right-0 top-0 rounded-bl-md bg-ink/85 px-[3px] text-[8px] font-bold text-noodle">
            {def.badge}
          </div>
        )}
        {!!count && count > 1 && (
          <div className="absolute right-[2px] top-[14px] rounded bg-hot px-1 text-[9px] font-black text-white">
            ×{count}
          </div>
        )}
      </div>
    </motion.div>
  );
}

const KIND_STYLE: Record<string, { ring: string; label: string; bg: string }> = {
  tarot: { ring: "#b06bff", label: "候面牌", bg: "#2a1638" },
  planet: { ring: "#4aa8ff", label: "219牌", bg: "#0f2338" },
  spectral: { ring: "#ff5c8a", label: "社死牌", bg: "#2b1220" },
};

export function ConsumableView({
  def,
  onClick,
  size = "md",
  selected = false,
  dim = false,
}: {
  def: ConsumableDef;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
  selected?: boolean;
  dim?: boolean;
}) {
  const st = KIND_STYLE[def.kind] ?? KIND_STYLE.tarot;
  return (
    <motion.div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      className="group relative block w-full text-left outline-none"
      animate={{ y: selected ? -6 : 0, opacity: dim ? 0.5 : 1 }}
      whileHover={onClick ? { y: -5, rotate: 1.2 } : undefined}
      whileTap={onClick ? { scale: 0.97 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 24 }}
    >
      <div
        className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border-[3px]"
        style={{
          borderColor: "#1a1a1a",
          background: st.bg,
          boxShadow: selected ? `0 0 0 3px ${st.ring}` : "0 3px 0 rgba(0,0,0,.5)",
        }}
      >
        <Svg html={def.svgContent} className="h-full w-full [&>svg]:h-full [&>svg]:w-full" />
        <div
          className="absolute inset-x-0 bottom-0 px-1 pb-[2px] pt-[1px] text-center"
          style={{ background: "linear-gradient(to top, rgba(8,6,10,.94) 20%, rgba(8,6,10,0))" }}
        >
          <div
            className={`truncate font-display text-cream ${size === "lg" ? "text-sm" : size === "sm" ? "text-[10px]" : "text-[11px]"}`}
          >
            {def.name}
          </div>
        </div>
        <div
          className="absolute left-0 top-0 rounded-br-md px-1 text-[8px] font-black text-ink"
          style={{ background: st.ring }}
        >
          {st.label}
        </div>
      </div>
    </motion.div>
  );
}
