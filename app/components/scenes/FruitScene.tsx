'use client';

import { useRef } from 'react';
import type { CSSProperties } from 'react';
import { scrollToId, useCanvasScene, useSectionProgress, win } from '@/app/lib/motion';

const PIN = 3.8;

export default function FruitScene() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const eyebrow = useRef<HTMLParagraphElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);
  const mid = useRef<HTMLParagraphElement>(null);
  const tail = useRef<HTMLDivElement>(null);

  useCanvasScene(section, canvas, draw);
  useSectionProgress(section, (p) => {
    const set = (el: HTMLElement | null, k: number, dy = 42) => {
      if (!el) return;
      el.style.opacity = k.toFixed(3);
      el.style.transform = `translateY(${((1 - k) * dy).toFixed(1)}px)`;
    };
    set(eyebrow.current, win(p, 0.03, 0.1, 0.32, 0.4));
    set(headline.current, win(p, 0.06, 0.15, 0.34, 0.42));
    set(mid.current, win(p, 0.46, 0.53, 0.68, 0.75));
    set(tail.current, win(p, 0.82, 0.9, 2, 3));
  });

  return (
    <section
      id="fruit"
      ref={section}
      className="scene"
      style={{ '--pin': PIN } as CSSProperties}
      data-nav-theme="dark"
      aria-label="A grape falls, breaks, and its juice floods the frame"
    >
      <div className="scene-sticky">
        <canvas ref={canvas} className="scene-canvas" aria-hidden="true" />
        <div className="scene-ui">
          <div className="absolute inset-x-0 top-[16vh] u-wrap md:top-[20vh]">
            <p ref={eyebrow} className="eyebrow text-gold/90">02 — The Fruit</p>
            <h2 ref={headline} className="serif mt-5 max-w-2xl text-[clamp(2.2rem,5.4vw,4.6rem)] leading-[1.02] text-cream">
              Sunlight, caught and held.
            </h2>
          </div>
          <p ref={mid} className="absolute inset-x-0 bottom-[16vh] u-wrap serif text-center text-lg italic text-cream/80 md:text-2xl">
            One grape. One act of patience.
          </p>
          <div ref={tail} className="absolute inset-x-0 top-[16vh] u-wrap">
            <p className="eyebrow text-gold/90">04 — The Press</p>
            <p className="serif mt-5 max-w-2xl text-[clamp(2.2rem,5.4vw,4.6rem)] leading-[1.02] text-cream">
              The first pressing.
            </p>
          </div>
        </div>
      </div>
      <p className="vh">
        A cluster of grapes sways close to the camera. One grape detaches, falls, and breaks against
        the earth — its juice spreads and floods the screen, becoming the liquid that will one day be
        wine.
      </p>
    </section>
  );
}

/* ————— the painting ————— */

import { C, TAU, blurred, cluster, disc, glow, grape, linFill, rgba, rng, vignette } from '@/app/lib/art';
import { easeInQuad, easeInOut, easeOutCubic, lerp, seg } from '@/app/lib/motion';

function draw(p: number, t: number, ctx: CanvasRenderingContext2D, w: number, h: number) {
  const narrow = w < 768;
  const cx = w * 0.5;

  // act 1 — approach: vineyard backdrop loses focus as we close in
  const approach = seg(p, 0, 0.3);
  blurred(w, h, 3 + approach * 7, (bctx) => paintBackdrop(bctx, w, h, t), (img) => {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, 0, 0, w, h);
  });
  const dim = seg(p, 0.25, 0.6) * 0.72;
  ctx.fillStyle = `rgba(12,7,10,${dim.toFixed(3)})`;
  ctx.fillRect(0, 0, w, h);

  // hanging cluster fades as the single grape takes focus
  const clusterA = 1 - seg(p, 0.18, 0.34);
  if (clusterA > 0.01) {
    ctx.save();
    ctx.globalAlpha = clusterA;
    cluster(ctx, cx, h * 0.42, h * (0.16 + approach * 0.1), Math.sin(t * 0.5) * 0.02, 3);
    ctx.restore();
  }

  // act 2 — one grape grows, then falls
  const gr = lerp(h * 0.045, h * (narrow ? 0.1 : 0.085), easeOutCubic(seg(p, 0.2, 0.42)));
  const hangY = h * 0.4;
  const hangX = cx + Math.sin(t * 0.6) * 4;
  const fallK = seg(p, 0.42, 0.52);
  const stemFade = 1 - seg(p, 0.4, 0.44);
  if (stemFade > 0.01) {
    ctx.strokeStyle = rgba('#4a3018', 0.9 * stemFade);
    ctx.lineWidth = Math.max(1.5, h * 0.006);
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(hangX, hangY - gr);
    ctx.stroke();
  }
  const impactY = h * 0.78;
  if (fallK < 1) {
    grape(ctx, hangX, hangY + easeInQuad(fallK) * (impactY - hangY), gr);
  }

  // act 3 — impact, burst, the pool spreads
  const impactK = seg(p, 0.52, 0.78);
  if (p >= 0.52) {
    const flash = 1 - seg(p, 0.52, 0.56);
    if (flash > 0) {
      ctx.save();
      ctx.globalAlpha = flash;
      grape(ctx, cx, impactY - gr * 0.4, gr * 1.1);
      ctx.fillStyle = rgba(C.wineLit, flash * 0.5);
      ctx.beginPath();
      ctx.ellipse(cx, impactY, gr * 1.4 * (1 - flash), gr * 0.3 * (1 - flash), 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    if (impactK > 0) {
      drawSplashAt(ctx, cx, impactY, Math.min(w, h) * 0.2, impactK, t);
      const poolR = easeOutCubic(impactK) * Math.min(w, h) * (narrow ? 0.75 : 0.62);
      ctx.save();
      ctx.beginPath();
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const rr = poolR * (1 + Math.sin(a * 5 + t * 1.2) * 0.035 + Math.sin(a * 9 - t * 0.8) * 0.02);
        const px = cx + Math.cos(a) * rr * 1.25;
        const py = impactY + Math.sin(a) * rr * 0.42;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const pg = ctx.createRadialGradient(cx, impactY - poolR * 0.1, 0, cx, impactY, poolR * 1.3);
      pg.addColorStop(0, C.wineLit);
      pg.addColorStop(0.5, C.wine);
      pg.addColorStop(1, C.wineDeep);
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = rgba('#f0c9a8', 0.16);
      ctx.beginPath();
      ctx.ellipse(cx - poolR * 0.3, impactY - poolR * 0.08, poolR * 0.4, poolR * 0.05, -0.15, 0, TAU);
      ctx.fill();
    }
  }

  // act 4 — the dive: liquid floods the frame
  const dive = seg(p, 0.78, 1);
  if (dive > 0) {
    const yLine = h * 1.2 - easeInOut(dive) * h * 1.45;
    ctx.beginPath();
    ctx.moveTo(-10, h + 10);
    ctx.lineTo(-10, yLine);
    for (let x = -10; x <= w + 10; x += 14) {
      const y = yLine + Math.sin(x * 0.012 + t * 1.4) * 7 + Math.sin(x * 0.031 - t * 2.2) * 3.5 + Math.sin(x * 0.007 + t * 0.6) * 5.5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w + 10, h + 10);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, yLine - 12, 0, h);
    g.addColorStop(0, '#8a2a44');
    g.addColorStop(0.35, C.wine);
    g.addColorStop(1, '#160510');
    ctx.fillStyle = g;
    ctx.fill();
    if (dive > 0.75) {
      ctx.fillStyle = rgba('#160510', ((dive - 0.75) / 0.25) * 0.55);
      ctx.fillRect(0, 0, w, h);
    }
    ctx.save();
    ctx.globalAlpha = 0.8;
    ctx.translate(cx + Math.sin(t * 0.4) * 30, h * 0.35 + Math.cos(t * 0.3) * 14);
    ctx.rotate(Math.sin(t * 0.5) * 0.4);
    ctx.fillStyle = rgba('#3a1424', 0.9);
    ctx.beginPath();
    ctx.ellipse(0, 0, h * 0.05, h * 0.028, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  vignette(ctx, w, h, 0.5);
}

function drawSplashAt(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, k: number, t: number) {
  const ease = 1 - Math.pow(1 - k, 3);
  for (let i = 0; i < 3; i++) {
    const rr = r * (0.25 + 0.85 * ease * ((i + 1) / 3));
    ctx.strokeStyle = rgba(C.wineLit, Math.max(0, ((1 - ease) * 0.55) / (i + 1)));
    ctx.lineWidth = Math.max(1, r * 0.03);
    ctx.beginPath();
    ctx.ellipse(x, y, rr, rr * 0.32, 0, 0, TAU);
    ctx.stroke();
  }
  const r2 = rng(29);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.38 + (r2() - 0.5) * 0.2;
    const dist = r * (0.5 + 1.1 * ease) * (0.6 + r2() * 0.8);
    const dx = Math.cos(a) * dist;
    const dy = Math.sin(a) * dist + ease * ease * r * 0.9;
    disc(ctx, x + dx, y + dy, Math.max(0.8, r * (0.05 + r2() * 0.05) * (1 - ease * 0.4)), rgba(C.wine, 0.85));
  }
  glow(ctx, x, y, r * 1.4 * (0.4 + ease), '#f0c9a8', 0.1 + Math.sin(t * 3) * 0.02);
}

function paintBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const hor = h * 0.5;
  ctx.fillStyle = linFill(ctx, 0, 0, 0, hor, [[0, C.skyTop], [0.5, C.skyMid], [1, C.glow]]);
  ctx.fillRect(0, 0, w, hor);
  glow(ctx, w * 0.6, hor * 0.7, h * 0.4, C.sun, 0.5);
  ctx.fillStyle = linFill(ctx, 0, hor, 0, h, [[0, C.soilLight], [1, C.soilDark]]);
  ctx.fillRect(0, hor, w, h - hor);
  for (let i = 0; i < 4; i++) {
    const d = i / 3;
    const y = hor + (h - hor) * Math.pow(d, 1.5);
    ctx.fillStyle = rgba(C.leafDark, 0.8);
    for (let k = 0; k < 24; k++) {
      const x = (k / 24) * w + ((i * 37) % 20);
      ctx.beginPath();
      ctx.ellipse(x, y + Math.sin(t * 0.3 + i) * 2, 30 + d * 60, 10 + d * 26, 0, 0, TAU);
      ctx.fill();
    }
  }
}

