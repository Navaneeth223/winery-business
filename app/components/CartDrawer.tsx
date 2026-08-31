'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { money, wineById } from '@/app/lib/brand';
import { useShop } from '@/app/components/CartContext';
import { BottleCanvas } from '@/app/components/Shop';
import { lockScroll } from '@/app/lib/motion';

export default function CartDrawer() {
  const { cartOpen, setCartOpen, lines, setQty, remove, subtotal, count } = useShop();
  const [notice, setNotice] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    lockScroll(cartOpen);
    if (cartOpen) {
      setNotice(false);
      closeRef.current?.focus();
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setCartOpen(false); };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [cartOpen, setCartOpen]);

  const freeShip = subtotal >= 150;

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[95] bg-char/55 backdrop-blur-[2px]"
            onClick={() => setCartOpen(false)}
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
            className="fixed inset-y-0 right-0 z-[96] flex w-full max-w-md flex-col bg-cream text-ink shadow-2xl"
            role="dialog" aria-modal="true" aria-label="Shopping cart"
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="serif text-2xl">Your case <span className="text-ink/40">({count})</span></h2>
              <button ref={closeRef} type="button" onClick={() => setCartOpen(false)} aria-label="Close cart" className="grid h-10 w-10 place-items-center text-2xl leading-none hover:opacity-60">×</button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <p className="serif text-2xl italic text-ink/70">Nothing gathered yet.</p>
                <p className="max-w-xs text-sm text-ink/55">The slope is patient — but the best vintages go first.</p>
                <button type="button" className="btn btn-ink mt-2" onClick={() => setCartOpen(false)}>Continue browsing</button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
                  {lines.map((line) => {
                    const wine = wineById(line.id);
                    if (!wine) return null;
                    return (
                      <li key={line.id} className="flex gap-4 py-5">
                        <div className="shrink-0 border border-ink/10 bg-paper px-2">
                          <BottleCanvas wine={wine} height={86} className="w-12" />
                        </div>
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="serif text-lg leading-tight">{wine.name}</p>
                              <p className="mt-1 text-[10px] tracking-[0.24em] text-ink/55">{wine.vintage} · {wine.varietal.toUpperCase()}</p>
                            </div>
                            <p className="text-sm">{money(wine.price * line.qty)}</p>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <span className="qty">
                              <button type="button" aria-label={`Decrease ${wine.name} quantity`} onClick={() => setQty(line.id, line.qty - 1)}>−</button>
                              <span aria-live="polite">{line.qty}</span>
                              <button type="button" aria-label={`Increase ${wine.name} quantity`} onClick={() => setQty(line.id, line.qty + 1)}>+</button>
                            </span>
                            <button type="button" onClick={() => remove(line.id)} className="lnk text-[10px] uppercase tracking-[0.2em] text-ink/60">Remove</button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="border-t border-ink/10 px-6 py-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink/60">Subtotal</span>
                    <span className="font-semibold">{money(subtotal)}</span>
                  </div>
                  <p className={`mt-2 text-xs ${freeShip ? 'text-wine' : 'text-ink/55'}`}>
                    {freeShip ? 'Complimentary shipping unlocked.' : `Complimentary shipping over ${money(150)}.`}
                  </p>
                  {notice && (
                    <p role="status" className="mt-3 border border-wine/30 bg-wine/5 px-3 py-2 text-xs text-wine">
                      This boutique is a demonstration — checkout is not connected. Your case is saved in this browser.
                    </p>
                  )}
                  <button type="button" className="btn btn-ink mt-4 w-full" onClick={() => setNotice(true)}>Checkout</button>
                  <button type="button" className="lnk mx-auto mt-4 block text-[11px] uppercase tracking-[0.22em] text-ink/60" onClick={() => setCartOpen(false)}>
                    Continue browsing
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
