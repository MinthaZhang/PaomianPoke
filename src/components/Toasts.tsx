import { AnimatePresence, motion } from "framer-motion";
import { useGame } from "../engine/store";

export function Toasts() {
  const toasts = useGame((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[104px] z-[80] flex flex-col items-center gap-1 px-3">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ y: 18, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 10, opacity: 0, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className={`pointer-events-none max-w-[92vw] rounded-xl border-[3px] border-ink px-3 py-1.5 text-center text-sm font-bold shadow-pop ${
              t.kind === "good" ? "bg-noodle text-ink" : t.kind === "bad" ? "bg-hot text-white" : "bg-paper text-ink"
            }`}
          >
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
