'use client';

import { useRef } from 'react';
import type { CSSProperties } from 'react';
import { FEATURED_WINE_ID, money, wineById } from '@/app/lib/brand';
import { useShop } from '@/app/components/CartContext';
import { C, disc, dust, glow, linFill, rgba, rng, vignette } from '@/app/lib/art';
import { drawBottle } from '@/app/lib/objects';
import { useCanvasScene, useSectionProgress, win } from '@/app/lib/motion';

const PIN = 3;

export default function BottleScene() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const { add, setDetailId } = useShop();
  const wine = wineById(FEATURED_WINE_ID);

  useCanvasScene(section, canvas, draw);
  useSectionProgress(section, (p) => {
    const set = (el: HTMLElement | null, k: number) => {
      if (!el) return;
      el.style.opacity = k.toFixed(3);
      el.style.transform = `translateY(${((1 - k) * 36).toFixed(1)}px)`;
    };
    set(info.current, win(p, 0.3, 0.45, 2, 3));
    set(caption.current, win(p, 0.55, 0.66, 0.9, 1));
  });

  return (
    <section
      id="bottle"
      ref={section}
      className="scene"
      style={{ '--pin': PIN } as CSSProperties}
      data-nav-theme="dark"
      aria-label="The finished bottle of Grand Clos 2021 presented under a spotlight"
    >
      <div className="scene-sticky">
        <canvas ref={canvas} className="scene-canvas" aria-hidden="true" />
        <div className="scene-ui">
          <div ref={info} className="absolute inset-y-0 right-0 flex w-full items-center u-wrap md:w-[46%] md:justify-end">
            <div className="w-full max-w-md text-center md:text-left">
              <p className="eyebrow text-gold/90">07 — The Bottle</p>
              <h2 className="serif mt-4 text-[clamp(2.6rem,6vw,5.2rem)] leading-[1] text-cream">{wine?.name ?? 'Grand Clos'}</h2>
              <p className="mt-3 text-[11px] tracking-[0.3em] text-cream/60">
                {wine ? `${wine.vintage} · ${wine.varietal.toUpperCase()} · ${wine.region.toUpperCase()}` : ''}
              </p>
              <p className="mt-5 text-sm italic leading-relaxed text-cream/70">{wine?.tasting}</p>
              <p className="mt-6 font-sans text-lg text-cream">{wine ? money(wine.price) : ''} <span className="text-xs text-cream/50">· {wine?.size}</span></p>
              <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
                <button className="btn btn-gold" onClick={() => wine && add(wine.id)}>Add to cart</button>
                <button className="btn btn-ghost" onClick={() => wine && setDetailId(wine.id)}>View the wine</button>
              </div>
            </div>
          </div>
          <p ref={caption} className="absolute bottom-[10vh] left-0 u-wrap max-w-xs text-xs leading-relaxed text-cream/55">
            22 months in old oak. Bottled unfiltered, at the moon’s wane.
          </p>
        </div>
      </div>
      <p className="vh">
        The finished wine is presented as a luxury product: dark bottle, gold light, condensation on
        the glass. Grand Clos 2021, Pinot Noir from the Val-Roman hills. You can add it to your cart here.
      </p>
    </section>
  );
}

/* ————— the painting ————— */

function draw(p: number, t: number, ctx: CanvasRenderingContext2D, w: number, h: number) {
  const narrow = w < 768;
  ctx.fillStyle = linFill(ctx, 0, 0, 0, h, [[0, '#1b100c'], [0.6, '#100a08'], [1, '#0a0705']]);
  ctx.fillRect(0, 0, w, h);

  const bx = w * (narrow ? 0.5 : 0.34);
  const floorY = h * 0.8;
  const bh = h * 0.52;

  // spotlight
  glow(ctx, bx, h * 0.36, h * 0.72, '#caa06a', 0.15);
  glow(ctx, bx, floorY, w * 0.4, '#8a5a3a', 0.1);
  glow(ctx, bx, floorY - bh * 0.55, bh * 0.52, C.gold, 0.1 + segSlow(p) * 0.08);

  const tilt = Math.sin(t * 0.4) * 0.018 + (p - 0.5) * 0.1;
  const opts = { tint: 'rouge' as const, capsule: '#4a1226', label: 'Grand Clos', sub: '2021 · Pinot Noir' };

  // floor first, then reflection, then bottle
  ctx.fillStyle = linFill(ctx, 0, floorY, 0, h, [[0, 'rgba(22,13,9,0.95)'], [1, 'rgba(8,5,4,1)']]);
  ctx.fillRect(0, floorY, w, h - floorY);

  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.translate(0, 2 * floorY);
  ctx.scale(1, -1);
  drawBottle(ctx, bx, floorY, bh, tilt, opts);
  ctx.restore();
  const fade = ctx.createLinearGradient(0, floorY, 0, floorY + h * 0.38);
  fade.addColorStop(0, 'rgba(12,8,6,0)');
  fade.addColorStop(1, 'rgba(12,8,6,1)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, floorY, w, h * 0.4);

  drawBottle(ctx, bx, floorY, bh, tilt, opts);

  // condensation
  const r = rng(17);
  for (let i = 0; i < 12; i++) {
    const dx = bx + (r() - 0.5) * bh * 0.2;
    const dy = floorY - bh * (0.08 + r() * 0.4);
    disc(ctx, dx, dy, 1 + r() * 1.6, rgba('#e8d8c0', 0.32));
    disc(ctx, dx - 0.5, dy - 0.5, 0.5, rgba('#fff8ea', 0.5));
  }

  dust(ctx, w, h, narrow ? 10 : 18, t, 33);
  vignette(ctx, w, h, 0.55);
}

const segSlow = (p: number) => Math.min(1, Math.max(0, (p - 0.2) / 0.5));
