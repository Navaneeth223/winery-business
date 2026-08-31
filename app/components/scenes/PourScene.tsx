'use client';

import { useRef } from 'react';
import type { CSSProperties } from 'react';
import { C, dust, glow, linFill, rgba, vignette } from '@/app/lib/art';
import { drawBottle, drawGlass, drawSplash, drawStream } from '@/app/lib/objects';
import { easeInOut, easeOutCubic, lerp, seg, useCanvasScene, useSectionProgress, win } from '@/app/lib/motion';

const PIN = 3.4;

export default function PourScene() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const eyebrow = useRef<HTMLParagraphElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);
  const sub = useRef<HTMLParagraphElement>(null);

  useCanvasScene(section, canvas, draw);
  useSectionProgress(section, (p) => {
    const set = (el: HTMLElement | null, k: number) => {
      if (!el) return;
      el.style.opacity = k.toFixed(3);
      el.style.transform = `translateY(${((1 - k) * 42).toFixed(1)}px)`;
    };
    set(eyebrow.current, win(p, 0.04, 0.11, 0.5, 0.6));
    set(headline.current, win(p, 0.07, 0.15, 0.54, 0.64));
    set(sub.current, win(p, 0.28, 0.36, 0.62, 0.72));
  });

  return (
    <section
      id="pour"
      ref={section}
      className="scene"
      style={{ '--pin': PIN } as CSSProperties}
      data-nav-theme="dark"
      aria-label="Wine pours from the bottle into a crystal glass; as the glass fills, light floods the frame"
    >
      <div className="scene-sticky">
        <canvas ref={canvas} className="scene-canvas" aria-hidden="true" />
        <div className="scene-ui">
          <div className="absolute inset-x-0 top-[12vh] u-wrap">
            <p ref={eyebrow} className="eyebrow text-gold/90">08 — The Pour</p>
            <h2 ref={headline} className="serif mt-5 max-w-3xl text-[clamp(2.2rem,5.4vw,4.6rem)] leading-[1.02] text-cream">
              Forty-five seconds of patience.
            </h2>
            <p ref={sub} className="mt-5 max-w-md text-sm leading-relaxed text-cream/65">
              Then the glass does what the vineyard could not — it waits no longer.
            </p>
          </div>
        </div>
      </div>
      <p className="vh">
        The bottle tilts and wine pours into a crystal glass. As the glass fills, the frame floods
        with warm light and hands you over to the wine collection.
      </p>
    </section>
  );
}

/* ————— the painting ————— */

function draw(p: number, t: number, ctx: CanvasRenderingContext2D, w: number, h: number) {
  const narrow = w < 768;
  ctx.fillStyle = linFill(ctx, 0, 0, 0, h, [[0, '#181009'], [0.6, '#0f0a08'], [1, '#0b0706']]);
  ctx.fillRect(0, 0, w, h);

  const gx = w * (narrow ? 0.5 : 0.46);
  const gBase = h * 0.88;
  const gh = h * 0.34;
  const bh = h * 0.42;
  const tilt = lerp(0.12, 1.15, easeInOut(seg(p, 0.05, 0.4)));
  const bxc = w * (narrow ? 0.66 : 0.62);
  const byc = h * 0.17;

  glow(ctx, bxc, h * 0.2, h * 0.5, '#caa06a', 0.1);
  glow(ctx, gx, gBase - gh * 0.6, h * 0.4, C.gold, 0.06);

  drawBottle(ctx, bxc, byc, bh, tilt, { tint: 'rouge', capsule: '#4a1226', label: 'Grand Clos', sub: '2021' });

  const pour = seg(p, 0.18, 0.88);
  const fill = seg(p, 0.24, 0.9) * 0.82;
  const rimY = gBase - gh;
  const surfaceY = rimY + (1 - fill) * gh * 0.55;

  if (pour > 0 && pour < 1) {
    // the bottle's lip in world space (rotated about its foot point)
    const lipX = bxc + bh * Math.sin(tilt);
    const lipY = byc - bh * Math.cos(tilt);
    drawStream(ctx, lipX, lipY, gx, surfaceY + 4, h * 0.006 + pour * h * 0.003, h * 0.009, t);
    drawSplash(ctx, gx, surfaceY, h * 0.022, (t * 1.3) % 1);
  }

  drawGlass(ctx, gx, gBase, gh, fill);

  // as the glass fills, light floods — the hand-over to the collection
  const bloom = seg(p, 0.84, 1);
  if (bloom > 0) {
    const rr = easeOutCubic(bloom) * Math.max(w, h) * 1.35;
    const bg = ctx.createRadialGradient(gx, gBase - gh * 0.55, 0, gx, gBase - gh * 0.55, rr);
    bg.addColorStop(0, 'rgba(243,235,221,1)');
    bg.addColorStop(0.55, 'rgba(243,235,221,0.97)');
    bg.addColorStop(1, 'rgba(243,235,221,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  }

  if (bloom < 0.02) {
    dust(ctx, w, h, narrow ? 8 : 14, t, 41);
    vignette(ctx, w, h, 0.5);
  }
}
