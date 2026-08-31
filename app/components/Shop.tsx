'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { BRAND, WINES, money, type Wine } from '@/app/lib/brand';
import { useShop } from '@/app/components/CartContext';
import { drawBottle } from '@/app/lib/objects';
import { rgba } from '@/app/lib/art';
import { useReveal } from '@/app/lib/motion';

/** Static, DPR-aware render of THE canonical bottle — used by cards, cart, detail. */
export function BottleCanvas({ wine, height = 240, className }: { wine: Wine; height?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const paint = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = cv.clientWidth || 200;
      const ch = cv.clientHeight || height;
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      const bh = ch * 0.88;
      const y = ch * 0.95;
      ctx.fillStyle = rgba('#17110e', 0.16);
      ctx.beginPath();
      ctx.ellipse(cw / 2, y, bh * 0.2, bh * 0.025, 0, 0, Math.PI * 2);
      ctx.fill();
      drawBottle(ctx, cw / 2, y, bh, 0, { tint: wine.glass, capsule: wine.capsule, label: wine.name, sub: String(wine.vintage) });
    };
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(cv);
    return () => ro.disconnect();
  }, [wine, height]);
  return <canvas ref={ref} className={className} style={{ height }} aria-hidden="true" />;
}

export function CollectionScene() {
  const { ref, inView } = useReveal<HTMLDivElement>();
  return (
    <section id="collection" className="bg-cream text-ink" data-nav-theme="light" aria-label="The wine collection">
      <div className="u-wrap py-24 md:py-36">
        <div ref={ref} className={`reveal ${inView ? 'in' : ''}`}>
          <p className="eyebrow text-wine">09 — The Collection</p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <h2 className="serif max-w-2xl text-[clamp(2.6rem,6vw,5.4rem)] leading-[1]">Six wines. One slope.</h2>
            <p className="max-w-sm text-sm leading-relaxed text-ink/60">{BRAND.intro}</p>
          </div>
        </div>
        <div className="mt-16 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {WINES.map((wine, i) => (
            <ProductCard key={wine.id} wine={wine} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductCard({ wine, index }: { wine: Wine; index: number }) {
  const { add, setDetailId } = useShop();
  const { ref, inView } = useReveal<HTMLElement>();
  return (
    <article ref={ref} className={`reveal group ${inView ? 'in' : ''}`} style={{ '--d': `${(index * 0.06).toFixed(2)}s` } as CSSProperties}>
      <div className="relative border border-ink/10 bg-paper transition-colors duration-500 group-hover:border-ink/25">
        {wine.featured && (
          <span className="eyebrow absolute left-4 top-4 z-10 text-[9px] text-wine">Estate favourite</span>
        )}
        <button
          type="button"
          aria-label={`View ${wine.name} ${wine.vintage}`}
          className="block w-full cursor-pointer"
          onClick={() => setDetailId(wine.id)}
        >
          <div className="px-10 pt-10 transition-transform duration-700 ease-cine group-hover:-translate-y-2 group-hover:rotate-[-3deg]">
            <BottleCanvas wine={wine} height={230} className="w-full" />
          </div>
        </button>
        <div className="h-px w-full bg-ink/10" />
        <div className="flex items-start justify-between gap-4 px-6 pt-5">
          <div>
            <h3 className="serif text-2xl leading-none">{wine.name}</h3>
            <p className="mt-2 text-[10px] tracking-[0.28em] text-ink/55">{wine.vintage} · {wine.varietal.toUpperCase()}</p>
          </div>
          <p className="font-sans text-sm">{money(wine.price)}</p>
        </div>
        <p className="mt-3 px-6 text-xs leading-relaxed text-ink/60">{wine.tasting}</p>
        <div className="mt-5 flex items-center justify-between border-t border-ink/10 px-6 py-4 max-md:opacity-100 md:opacity-0 md:transition-all md:duration-500 md:group-hover:opacity-100">
          <button
            type="button"
            className="lnk text-[11px] font-semibold uppercase tracking-[0.22em]"
            onClick={() => setDetailId(wine.id)}
          >
            Details
          </button>
          <button type="button" className="btn btn-ink btn-sm" onClick={() => add(wine.id)}>
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}

/** 10 — The Table: pairings, dark editorial strip */
export function TableSection() {
  const { ref, inView } = useReveal<HTMLDivElement>();
  const { add } = useShop();
  const rows = [
    { wine: WINES[0], dish: 'Duck roasted with dark cherries' },
    { wine: WINES[1], dish: 'Lobster in warm butter' },
    { wine: WINES[5], dish: 'Oysters, and the first cold evening' },
  ];
  return (
    <section id="table" className="bg-ink text-cream" data-nav-theme="dark" aria-label="Wine and food pairings">
      <div className="u-wrap py-24 md:py-32">
        <div ref={ref} className={`reveal ${inView ? 'in' : ''}`}>
          <p className="eyebrow text-gold/90">10 — The Table</p>
          <h2 className="serif mt-6 max-w-3xl text-[clamp(2.4rem,5.4vw,4.8rem)] leading-[1.02]">
            Made for the table, not the shelf.
          </h2>
        </div>
        <ul className="mt-14 divide-y divide-cream/10 border-y border-cream/10">
          {rows.map(({ wine, dish }, i) => (
            <li key={wine.id} className="flex flex-wrap items-center justify-between gap-4 py-7">
              <div className="flex items-baseline gap-6">
                <span className="font-sans text-[10px] tracking-[0.3em] text-cream/40">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <p className="serif text-2xl md:text-3xl">{wine.name} <span className="text-cream/50">{wine.vintage}</span></p>
                  <p className="mt-1 text-xs italic text-cream/55">{dish}</p>
                </div>
              </div>
              <div className="flex items-center gap-5">
                <p className="text-sm text-cream/80">{money(wine.price)}</p>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => add(wine.id)}>Add</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}


