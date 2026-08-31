'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '@/app/components/CartContext';

export default function Toast() {
  const { toast, setCartOpen, setDetailId } = useShop();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[110] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            className="pointer-events-auto flex items-center gap-5 border border-cream/15 bg-char px-5 py-3.5 text-cream shadow-2xl"
            role="status"
          >
            <span className="text-xs">{toast}</span>
            <button
              type="button"
              onClick={() => { setDetailId(null); setCartOpen(true); }}
              className="lnk shrink-0 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold"
            >
              View cart
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

