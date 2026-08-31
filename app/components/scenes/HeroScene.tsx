'use client';

import { useRef } from 'react';
import type { CSSProperties } from 'react';
import { BRAND } from '@/app/lib/brand';
import { scrollToId, useCanvasScene, useSectionProgress } from '@/app/lib/motion';

const PIN = 3.2;

export default function HeroScene() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);

  useCanvasScene(section, canvas, draw);
  useSectionProgress(section, (p) => {
    if (copy.current) {
      copy.current.style.opacity = String(1 - Math.min(1, p * 4));
      copy.current.style.transform = `translateY(${-p * 140}px)`;
    }
    if (hint.current) hint.current.style.opacity = String(Math.max(0, 1 - p * 8));
  });

  return (
    <section
      id="story"
      ref={section}
      className="scene"
      style={{ '--pin': PIN } as CSSProperties}
      data-nav-theme="dark"
      aria-label="A cinematic vineyard at golden hour"
    >
      <div className="scene-sticky">
        <canvas ref={canvas} className="scene-canvas" aria-hidden="true" />
        <div className="scene-ui">
          <div ref={copy} className="absolute inset-0">
            <div className="u-wrap flex h-full flex-col justify-end pb-[13vh] md:justify-center md:pb-0">
              <div className="max-w-3xl">
                <p className="eyebrow rise text-cream/60" style={{ '--d': '0.15s' } as CSSProperties}>{BRAND.heroKicker}</p>
                <h1 className="serif mt-6 text-[clamp(3.2rem,9vw,7.6rem)] leading-[0.95] text-cream">
                  {BRAND.heroTitle.map((line, i) => (
                    <span key={i} className="rise block" style={{ '--d': `${0.28 + i * 0.12}s` } as CSSProperties}>{line}</span>
                  ))}
                </h1>
                <p className="rise mt-7 max-w-md text-sm leading-relaxed text-cream/70 md:text-base" style={{ '--d': '0.55s' } as CSSProperties}>
                  {BRAND.heroSub}
                </p>
                <div className="rise mt-10 flex flex-wrap gap-4" style={{ '--d': '0.7s' } as CSSProperties}>
                  <button className="btn btn-gold" onClick={() => scrollToId('fruit')}>Discover the journey</button>
                  <button className="btn btn-ghost" onClick={() => scrollToId('collection')}>Shop the collection</button>
                </div>
              </div>
            </div>
          </div>
          <div ref={hint} className="scroll-hint rise absolute bottom-8 left-1/2 -translate-x-1/2" style={{ '--d': '1.05s' } as CSSProperties}>
            <span className="eyebrow text-[9px] text-cream/50">Scroll</span>
            <i />
          </div>
        </div>
      </div>
      <p className="vh">
        Rows of vines at golden hour. As you scroll, the camera moves through the vineyard towards a
        single cluster of grapes — the beginning of every bottle of Clos Velane wine.
      </p>
    </section>
  );
}

/* ————— the painting ————— */

import { C, TAU, cluster, disc, dust, glow, hill, linFill, mist, rgba, rng, vignette } from '@/app/lib/art';
import { easeOutCubic } from '@/app/lib/motion';

function draw(p: number, t: number, ctx: CanvasRenderingContext2D, w: number, h: number) {
  const narrow = w < 768;
  const hor = h * 0.46;

  // sky
  ctx.fillStyle = linFill(ctx, 0, 0, 0, hor, [[0, C.skyTop], [0.38, C.skyMid], [0.66, C.skyLow], [0.86, C.horizon], [1, C.glow]]);
  ctx.fillRect(0, 0, w, hor + 1);

  // low sun + anamorphic streak
  const sx = w * (narrow ? 0.5 : 0.66);
  const sy = hor * 0.7;
  glow(ctx, sx, sy, h * 0.55, C.sun, 0.5);
  glow(ctx, sx, sy, h * 0.22, C.sunCore, 0.5);
  disc(ctx, sx, sy, h * 0.035, rgba('#ffe9c0', 0.9));
  const st = ctx.createLinearGradient(sx - w * 0.35, 0, sx + w * 0.35, 0);
  st.addColorStop(0, 'rgba(245,201,123,0)');
  st.addColorStop(0.5, 'rgba(245,201,123,0.16)');
  st.addColorStop(1, 'rgba(245,201,123,0)');
  ctx.fillStyle = st;
  ctx.fillRect(sx - w * 0.35, sy - h * 0.004, w * 0.7, h * 0.008);

  // hills
  hill(ctx, w, hor + 2, h * 0.035, 5, C.hillFar, p * 30);
  hill(ctx, w, hor + h * 0.02, h * 0.03, 9, C.hillNear, p * 60);

  // soil
  ctx.fillStyle = linFill(ctx, 0, hor, 0, h, [[0, C.soilLight], [0.5, '#2c1d10'], [1, C.soilDark]]);
  ctx.fillRect(0, hor, w, h - hor);

  mist(ctx, w, hor + 6, h * 0.1, t, 0.14);

  // vine rows — the dolly
  const n = narrow ? 5 : 7;
  const vpX = w * 0.5;
  for (let i = 0; i < n; i++) {
    const d = i / (n - 1);
    const baseY = hor + (h - hor) * Math.pow(d, 1.55);
    const baseS = 0.05 + Math.pow(d, 1.9) * 1.1;
    const factor = 1 + p * (0.1 + d * 0.85);
    const y = hor + (baseY - hor) * factor;
    const s = baseS * (1 + p * (0.08 + d * 0.6));
    drawRow(ctx, w, vpX, y, s, t, d, 100 + i * 37);
  }

  // foreground cluster — bridges into the fruit scene
  const fp = Math.max(0, (p - 0.55) / 0.45);
  if (fp > 0) {
    const s = h * 0.12 + easeOutCubic(fp) * h * 0.5;
    cluster(ctx, w * 0.82, h * 0.86, s, Math.sin(t * 0.5) * 0.02 + fp * 0.06, 3);
  }

  dust(ctx, w, h, narrow ? 14 : 26, t, 7);
  vignette(ctx, w, h, 0.42);
}

function drawRow(ctx: CanvasRenderingContext2D, w: number, vpX: number, y: number, s: number, t: number, d: number, seed: number) {
  const r = rng(seed);
  const spacing = w * (0.028 + s * 0.02);
  const count = Math.ceil(w / spacing) + 4;
  const sway = Math.sin(t * 0.35 + d * 3) * s * 2;
  ctx.fillStyle = rgba('#120b06', 0.35);
  ctx.fillRect(0, y, w, Math.max(1, 10 * s * 6));
  for (let k = -2; k < count; k++) {
    const x = (k - count / 2) * spacing + vpX + sway;
    const px = x + (r() - 0.5) * spacing * 0.3;
    const ph = (14 + r() * 8) * s * 8;
    const folR = (10 + r() * 9) * s * 8;
    ctx.fillStyle = rgba('#17100a', 0.9);
    ctx.fillRect(px - Math.max(0.7, s * 2.4), y - ph * 0.35, Math.max(1.4, s * 4.8), ph * 0.55);
    for (let b = 0; b < 3; b++) {
      const bx = px + (r() - 0.5) * spacing * 0.8;
      const by = y - ph * (0.45 + r() * 0.5);
      ctx.fillStyle = rgba(b % 2 ? C.leafDark : C.leaf, 0.75 + r() * 0.25);
      ctx.beginPath();
      ctx.ellipse(bx, by, folR * (0.7 + r() * 0.6), folR * (0.5 + r() * 0.4), 0, 0, TAU);
      ctx.fill();
    }
    if (d > 0.45) {
      const gn = Math.floor(r() * 3);
      for (let g2 = 0; g2 < gn; g2++) {
        disc(ctx, px + (r() - 0.5) * spacing * 0.5, y - ph * (0.2 + r() * 0.3), folR * 0.14, rgba('#2e1830', 0.9));
      }
    }
  }
}

