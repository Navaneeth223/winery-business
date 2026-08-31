'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WINES, money, wineById } from '@/app/lib/brand';
import { useShop } from '@/app/components/CartContext';
import { BottleCanvas } from '@/app/components/Shop';
import { lockScroll } from '@/app/lib/motion';

export default function ProductDetail() {
  const { detailId, setDetailId, add, wishlist, toggleWish } = useShop();
  const wine = wineById(detailId);
  const [qty, setQty] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    lockScroll(!!detailId);
    setQty(1);
    if (detailId) {
      closeRef.current?.focus();
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDetailId(null); };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [detailId, setDetailId]);

  const wished = wine ? wishlist.includes(wine.id) : false;
  const related = wine ? WINES.filter((w) => w.id !== wine.id).slice(0, 3) : [];

  return (
    <AnimatePresence>
      {wine && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-[100] overflow-y-auto bg-cream text-ink"
          role="dialog"
          aria-modal="true"
          aria-label={`${wine.name} ${wine.vintage}`}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink/10 bg-cream/90 px-5 py-3 backdrop-blur-md md:px-10">
            <p className="eyebrow text-wine">Clos Velane — {wine.vintage}</p>
            <button ref={closeRef} type="button" onClick={() => setDetailId(null)} aria-label="Close product detail" className="grid h-10 w-10 place-items-center text-2xl leading-none hover:opacity-60">×</button>
          </div>

          <div className="grid md:grid-cols-2">
            <div className="relative flex items-center justify-center bg-paper px-10 py-16 md:sticky md:top-[57px] md:h-[calc(100vh-57px)]">
              <motion.div
                animate={{ rotate: [-2.5, 2.5, -2.5] }}
                transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
              >
                <BottleCanvas wine={wine} height={420} className="w-full max-w-sm" />
              </motion.div>
              <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.3em] text-ink/40">
                {wine.alc} · {wine.size}
              </p>
            </div>

            <div className="px-6 py-12 md:px-12 md:py-16 lg:px-20">
              <p className="eyebrow text-wine">{wine.region}</p>
              <h2 className="serif mt-4 text-[clamp(2.6rem,6vw,4.6rem)] leading-[1]">{wine.name}</h2>
              <p className="mt-3 text-[11px] tracking-[0.3em] text-ink/55">
                {wine.vintage} · {wine.varietal.toUpperCase()}
              </p>
              <p className="serif mt-6 text-3xl">{money(wine.price)}</p>
              <p className="mt-6 max-w-lg text-sm italic leading-relaxed text-ink/70">{wine.tasting}</p>

              <div className="mt-8 max-w-lg space-y-6 border-t border-ink/15 pt-8 text-sm leading-relaxed text-ink/75">
                <p>{wine.story}</p>
                <p><span className="eyebrow block text-[9px] text-ink/45">Winemaking</span>{wine.method}</p>
                <p><span className="eyebrow block text-[9px] text-ink/45">At the table</span>{wine.pairing}</p>
                <p><span className="eyebrow block text-[9px] text-ink/45">Serving</span>{wine.serving}</p>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {wine.profile.map((n) => (
                  <span key={n} className="border border-ink/20 px-3 py-1 text-[10px] tracking-[0.18em] uppercase text-ink/65">{n}</span>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <span className="qty" aria-label="Quantity">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(12, q + 1))}>+</button>
                </span>
                <button type="button" className="btn btn-ink flex-1 sm:flex-none" onClick={() => add(wine.id, qty)}>
                  Add to cart — {money(wine.price * qty)}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWish(wine.id)}
                  aria-pressed={wished}
                  aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`grid h-11 w-11 place-items-center rounded-full border transition-colors ${wished ? 'border-wine bg-wine text-cream' : 'border-ink/25 text-ink/70 hover:border-ink'}`}
                >
                  <svg width="16" height="15" viewBox="0 0 16 15" fill={wished ? 'currentColor' : 'none'} aria-hidden="true">
                    <path d="M8 14S1 9.6 1 4.9C1 2.7 2.6 1 4.6 1 6 1 7.3 1.8 8 3c.7-1.2 2-2 3.4-2C13.4 1 15 2.7 15 4.9 15 9.6 8 14 8 14Z" stroke="currentColor" strokeWidth="1.1" />
                  </svg>
                </button>
              </div>

              <div className="mt-14 border-t border-ink/15 pt-10">
                <p className="eyebrow text-ink/45">Continue the slope</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {related.map((w) => (
                    <button key={w.id} type="button" onClick={() => setDetailId(w.id)} className="group border border-ink/10 bg-paper p-5 text-left transition-colors hover:border-ink/30">
                      <p className="serif text-xl leading-tight group-hover:underline">{w.name}</p>
                      <p className="mt-1 text-[10px] tracking-[0.24em] text-ink/55">{w.vintage} · {w.varietal.toUpperCase()}</p>
                      <p className="mt-3 text-sm text-ink/70">{money(w.price)}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

