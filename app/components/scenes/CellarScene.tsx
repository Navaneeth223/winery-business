'use client';

import { useRef } from 'react';
import type { CSSProperties } from 'react';
import { drawBarrel } from '@/app/lib/objects';
import { C, dust, glow, linFill, rgba, rng, vignette } from '@/app/lib/art';
import { useCanvasScene, useSectionProgress, win } from '@/app/lib/motion';

const PIN = 3;

export default function CellarScene() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const eyebrow = useRef<HTMLParagraphElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);
  const day = useRef<HTMLSpanElement>(null);
  const sub = useRef<HTMLParagraphElement>(null);

  useCanvasScene(section, canvas, draw);
  useSectionProgress(section, (p) => {
    const set = (el: HTMLElement | null, k: number) => {
      if (!el) return;
      el.style.opacity = k.toFixed(3);
      el.style.transform = `translateY(${((1 - k) * 42).toFixed(1)}px)`;
    };
    set(eyebrow.current, win(p, 0.02, 0.1, 2, 3));
    set(headline.current, win(p, 0.06, 0.14, 2, 3));
    set(sub.current, win(p, 0.14, 0.24, 2, 3));
    if (day.current) day.current.textContent = String(Math.round(seg453(p))).padStart(3, '0');
  });

  return (
    <section
      id="cellar"
      ref={section}
      className="scene"
      style={{ '--pin': PIN } as CSSProperties}
      data-nav-theme="dark"
      aria-label="Barrels resting in the dark cellar while the wine slowly ferments and ages"
    >
      <div className="scene-sticky">
        <canvas ref={canvas} className="scene-canvas" aria-hidden="true" />
        <div className="scene-ui">
          <div className="absolute inset-x-0 top-[14vh] u-wrap">
            <p ref={eyebrow} className="eyebrow text-gold/90">05 — The Cellar</p>
            <h2 ref={headline} className="serif mt-5 max-w-3xl text-[clamp(2.2rem,5.4vw,4.6rem)] leading-[1.02] text-cream">
              It becomes itself in the dark.
            </h2>
            <p ref={sub} className="mt-6 max-w-md text-sm leading-relaxed text-cream/65">
              Slowly, in cold and quiet, sugar becomes alcohol and harshness becomes perfume.
              We only open the door to listen.
            </p>
          </div>
          <div className="absolute inset-x-0 bottom-[12vh] u-wrap flex items-end justify-between">
            <p className="font-sans text-[11px] tracking-[0.3em] text-cream/55">
              DAY <span ref={day} className="tabular-nums text-gold">000</span> — OF 453
            </p>
            <p className="hidden text-[10px] tracking-[0.28em] text-cream/35 md:block">TEMP 13 °C · HUMIDITY 78%</p>
          </div>
        </div>
      </div>
      <p className="vh">The pressed juice rests in oak barrels in the dark cellar for 453 days, slowly becoming wine.</p>
    </section>
  );
}

const seg453 = (p: number) => Math.min(453, Math.max(0, (p - 0.18) / 0.64) * 453);

/* ————— the painting ————— */

function draw(p: number, t: number, ctx: CanvasRenderingContext2D, w: number, h: number) {
  const narrow = w < 768;
  ctx.fillStyle = linFill(ctx, 0, 0, 0, h, [[0, '#150d0a'], [0.55, '#0d0807'], [1, '#080505']]);
  ctx.fillRect(0, 0, w, h);

  // a single shaft of cellar light
  const sway = Math.sin(t * 0.12) * 20;
  const sh = ctx.createLinearGradient(w * 0.5, 0, w * 0.5, h * 0.92);
  sh.addColorStop(0, 'rgba(232,201,160,0.15)');
  sh.addColorStop(1, 'rgba(232,201,160,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.moveTo(w * 0.42 + sway, 0);
  ctx.lineTo(w * 0.58 + sway, 0);
  ctx.lineTo(w * 0.74 + sway * 2, h * 0.94);
  ctx.lineTo(w * 0.26 + sway * 2, h * 0.94);
  ctx.closePath();
  ctx.fill();

  const floorY = h * 0.74;
  // floor
  ctx.fillStyle = linFill(ctx, 0, floorY, 0, h, [[0, 'rgba(26,16,10,0.95)'], [1, 'rgba(8,5,3,1)']]);
  ctx.fillRect(0, floorY, w, h - floorY);

  // barrels resting
  drawBarrel(ctx, w * 0.24, floorY - h * 0.05, h * 0.19);
  drawBarrel(ctx, w * 0.81, floorY - h * 0.015, h * 0.15);
  glow(ctx, w * 0.5, floorY - h * 0.14, h * 0.35, C.gold, 0.07 + p * 0.04);
  drawBarrel(ctx, w * 0.52, floorY, h * 0.3);

  dust(ctx, w, h, narrow ? 10 : 20, t, 21, 'rgba(232,201,160,', { x: w * 0.32, y: 0, w: w * 0.36, h: h * 0.85 });
  vignette(ctx, w, h, 0.68);
}
