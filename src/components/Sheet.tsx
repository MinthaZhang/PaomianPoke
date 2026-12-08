import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] flex items-end justify-center bg-black/70 p-2 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="paper-bg relative flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border-[3px] border-ink text-ink shadow-pop"
            initial={{ y: 48, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b-[3px] border-ink bg-noodle px-3 py-2">
              <div className="min-w-0">
                <div className="font-display text-lg leading-tight">{title}</div>
                {subtitle && <div className="truncate text-[11px] font-bold text-ink/70">{subtitle}</div>}
              </div>
              <button className="btn-paper shrink-0 px-2 py-1 text-xs" onClick={onClose}>
                关闭
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">{children}</div>
            {footer && <div className="border-t-[3px] border-ink/30 px-3 py-2">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
