'use client';

import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { BRAND } from '@/app/lib/brand';
import { C, glow, linFill, rgba } from '@/app/lib/art';
import { drawBottle } from '@/app/lib/objects';
import { scrollToId, useCanvasScene, useReveal } from '@/app/lib/motion';

/** 11 — The Estate / Plan your visit */
export function EstateSection() {
  const { ref, inView } = useReveal<HTMLDivElement>();
  return (
    <section id="estate" className="bg-cream text-ink" data-nav-theme="light" aria-label="The estate and visiting information">
      <div className="u-wrap py-24 md:py-36">
        <div ref={ref} className={`reveal ${inView ? 'in' : ''}`}>
          <p className="eyebrow text-wine">11 — The Estate</p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <h2 className="serif max-w-2xl text-[clamp(2.6rem,6vw,5.4rem)] leading-[1]">A wall, a slope, forty rows.</h2>
            <p className="max-w-sm text-sm leading-relaxed text-ink/60">
              The clos has been farmed the same way since {BRAND.est.replace('Est. ', '')} — by hand,
              without hurry, and always with the weather in the room.
            </p>
          </div>
        </div>
        <div id="visit" className="mt-16 grid gap-px overflow-hidden border border-ink/15 bg-ink/15 md:grid-cols-3">
          {BRAND.hours.map((h) => (
            <div key={h.k} className="bg-cream p-8 transition-colors duration-500 hover:bg-paper">
              <p className="eyebrow text-[9px] text-wine">{h.k}</p>
              <p className="serif mt-4 text-2xl leading-snug">{h.v}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-ink/15 pt-10">
          <div className="text-sm leading-relaxed text-ink/70">
            <p>{BRAND.address}</p>
            <p className="mt-1">{BRAND.phone} · {BRAND.email}</p>
          </div>
          <a className="btn btn-gold" href={`mailto:${BRAND.email}?subject=A%20visit%20to%20the%20clos`}>Plan your visit</a>
        </div>
      </div>
    </section>
  );
}

/** 12 — The final moment: FROM EARTH. TO BOTTLE. TO MOMENT. */
export function FinalScene() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { ref, inView } = useReveal<HTMLDivElement>();

  useCanvasScene(section, canvas, draw, 0.35);

  return (
    <section
      id="final"
      ref={section}
      className="scene"
      style={{ '--pin': 2.2 } as CSSProperties}
      data-nav-theme="dark"
      aria-label="The final statement of the brand"
    >
      <div className="scene-sticky">
        <canvas ref={canvas} className="scene-canvas" aria-hidden="true" />
        <div className="scene-ui">
          <div ref={ref} className={`reveal absolute inset-0 ${inView ? 'in' : ''}`}>
            <div className="u-wrap flex h-full flex-col items-center justify-center text-center">
              <p className="eyebrow text-gold/80">12 — The Final Moment</p>
              <p className="serif mt-8 text-[clamp(2.4rem,7vw,6.4rem)] leading-[1.04] text-cream">
                FROM EARTH.<br />TO BOTTLE.<br />TO MOMENT.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <button type="button" className="btn btn-gold" onClick={() => scrollToId('collection')}>Explore the collection</button>
                <button type="button" className="btn btn-ghost" onClick={() => scrollToId('visit')}>Plan your visit</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="vh">From earth, to bottle, to moment. Explore the collection or plan your visit to the estate.</p>
    </section>
  );
}

/* ————— the painting ————— */

function draw(p: number, t: number, ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = linFill(ctx, 0, 0, 0, h, [[0, '#120b09'], [0.6, '#0d0807'], [1, '#090605']]);
  ctx.fillRect(0, 0, w, h);
  // candle-warm backlight behind a dark silhouette of the bottle
  const bx = w * 0.5;
  const by = h * 0.9;
  const bh = h * 0.62;
  glow(ctx, bx, by - bh * 0.55, bh * 0.85, C.gold, 0.16 + Math.sin(t * 0.7) * 0.025);
  glow(ctx, bx, by - bh * 0.3, bh * 0.4, '#e8b36a', 0.12);
  drawBottle(ctx, bx, by, bh, Math.sin(t * 0.25) * 0.012, { silhouette: true });
  // faint stars of dust
  const r1 = 0.5 + 0.5 * Math.sin(t * 1.1);
  ctx.fillStyle = rgba('#e8c9a0', 0.1 + r1 * 0.08);
  ctx.beginPath();
  ctx.arc(w * 0.22, h * 0.24, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w * 0.78, h * 0.32, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w * 0.68, h * 0.18, 1, 0, Math.PI * 2);
  ctx.fill();
}

/** The final frame of the film — an editorial footer */
export function Footer() {
  const { ref, inView } = useReveal<HTMLElement>();
  const [subscribed, setSubscribed] = useState<'idle' | 'done'>('idle');

  return (
    <footer ref={ref} className={`reveal ${inView ? 'in' : ''} border-t border-cream/10 bg-char text-cream`} data-nav-theme="dark">
      <div className="u-wrap py-20 md:py-28">
        <div className="grid gap-14 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div>
            <p className="serif text-3xl leading-tight">{BRAND.name}</p>
            <p className="mt-4 max-w-xs text-sm italic leading-relaxed text-cream/60">{BRAND.tagline}</p>
            <p className="mt-6 text-[10px] tracking-[0.28em] text-cream/40">{BRAND.est} · {BRAND.region.toUpperCase()}</p>
          </div>
          <nav aria-label="Footer — explore">
            <p className="eyebrow text-[9px] text-cream/40">Explore</p>
            <ul className="mt-5 space-y-3 text-sm">
              {[['Story', 'story'], ['The Fruit', 'fruit'], ['Winemaking', 'making'], ['The Table', 'table']].map(([l, id]) => (
                <li key={id}><button type="button" onClick={() => scrollToId(id)} className="lnk text-cream/75 hover:text-cream">{l}</button></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Footer — boutique">
            <p className="eyebrow text-[9px] text-cream/40">Boutique</p>
            <ul className="mt-5 space-y-3 text-sm">
              {[['The Collection', 'collection'], ['The Estate', 'estate'], ['Plan a Visit', 'visit']].map(([l, id]) => (
                <li key={id}><button type="button" onClick={() => scrollToId(id)} className="lnk text-cream/75 hover:text-cream">{l}</button></li>
              ))}
              <li><a href={`mailto:${BRAND.email}`} className="lnk text-cream/75 hover:text-cream">Contact</a></li>
            </ul>
          </nav>
          <div>
            <p className="eyebrow text-[9px] text-cream/40">Letters from the cellar</p>
            {subscribed === 'done' ? (
              <p role="status" className="mt-5 border border-gold/40 px-4 py-3 text-sm text-gold">Welcome to the list. We write rarely, and only when there is news worth ageing.</p>
            ) : (
              <form
                className="mt-5 flex border-b border-cream/25 focus-within:border-gold"
                onSubmit={(e) => { e.preventDefault(); setSubscribed('done'); }}
              >
                <label className="vh" htmlFor="newsletter">Email address</label>
                <input
                  id="newsletter"
                  type="email"
                  required
                  placeholder="your@address.com"
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-cream/35"
                />
                <button type="submit" className="lnk shrink-0 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">Join</button>
              </form>
            )}
            <div className="mt-8 flex gap-5 text-[10px] tracking-[0.22em] text-cream/50">
              {['Instagram', 'Journal', 'Trade'].map((s) => (
                <a key={s} href="#" onClick={(e) => e.preventDefault()} className="lnk hover:text-cream">{s}</a>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-cream/10 pt-8 text-[11px] text-cream/40">
          <p>© {new Date().getFullYear()} {BRAND.name} — a fictional estate, poured for demonstration.</p>
          <p>Please enjoy responsibly. Never pour and drive.</p>
        </div>
      </div>
    </footer>
  );
}

