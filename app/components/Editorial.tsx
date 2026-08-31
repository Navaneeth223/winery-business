'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND } from '@/app/lib/brand';
import { C, cluster, disc, glow, hill, leaf, linFill, rgba, rng } from '@/app/lib/art';
import { drawBarrel, drawBottle } from '@/app/lib/objects';
import { useReveal } from '@/app/lib/motion';

type VignetteKind = 'land' | 'fruit' | 'harvest' | 'press' | 'cellar' | 'craft';

/** small, consistent painterly vignettes for the making-of rail */
function Vignette({ kind }: { kind: VignetteKind }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const paint = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = cv.clientWidth || 260;
      const ch = cv.clientHeight || 170;
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      paintVignette(ctx, cw, ch, kind);
    };
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(cv);
    return () => ro.disconnect();
  }, [kind]);
  return <canvas ref={ref} className="h-[130px] w-[200px] md:h-[170px] md:w-[260px]" aria-hidden="true" />;
}

function paintVignette(ctx: CanvasRenderingContext2D, w: number, h: number, kind: VignetteKind) {
  const r = rng(kind.length * 7 + 3);
  if (kind === 'land' || kind === 'fruit') {
    const hor = h * 0.52;
    ctx.fillStyle = linFill(ctx, 0, 0, 0, hor, [[0, C.skyTop], [0.6, C.skyMid], [1, C.glow]]);
    ctx.fillRect(0, 0, w, hor);
    glow(ctx, w * 0.7, hor * 0.75, h * 0.5, C.sun, 0.5);
    hill(ctx, w, hor, h * 0.05, 5, C.hillFar);
    ctx.fillStyle = linFill(ctx, 0, hor, 0, h, [[0, C.soilLight], [1, C.soilDark]]);
    ctx.fillRect(0, hor, w, h - hor);
    if (kind === 'land') {
      for (let i = 0; i < 3; i++) {
        const y = hor + (h - hor) * (0.25 + i * 0.3);
        ctx.fillStyle = rgba(C.leafDark, 0.85);
        for (let k = 0; k < 9; k++) {
          ctx.beginPath();
          ctx.ellipse((k / 9) * w, y, 16 + i * 12, 5 + i * 4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      cluster(ctx, w * 0.42, h * 0.34, h * 0.5, 0, 3);
    }
  } else if (kind === 'harvest') {
    ctx.fillStyle = linFill(ctx, 0, 0, 0, h, [[0, '#2c1b12'], [1, '#1b120c']]);
    ctx.fillRect(0, 0, w, h);
    // basket
    ctx.fillStyle = '#3a2314';
    ctx.beginPath();
    ctx.moveTo(w * 0.3, h * 0.55);
    ctx.lineTo(w * 0.7, h * 0.55);
    ctx.lineTo(w * 0.63, h * 0.88);
    ctx.lineTo(w * 0.37, h * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba('#17100a', 0.6);
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(w * (0.3 + i * 0.08), h * 0.55);
      ctx.lineTo(w * (0.37 + i * 0.065), h * 0.88);
      ctx.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const gx = w * (0.33 + r() * 0.34);
      const gy = h * (0.44 + r() * 0.12);
      const g2 = h * (0.05 + r() * 0.025);
      const col = r() > 0.4 ? C.grapeSkin : C.grapeLight;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(gx, gy, g2, 0, Math.PI * 2);
      ctx.fill();
    }
    leaf(ctx, w * 0.66, h * 0.4, h * 0.16, -0.5);
  } else if (kind === 'press') {
    ctx.fillStyle = linFill(ctx, 0, 0, 0, h, [[0, '#1c1210'], [1, '#120b0a']]);
    ctx.fillRect(0, 0, w, h);
    const cy = h * 0.68;
    ctx.fillStyle = C.wineDeep;
    ctx.beginPath();
    ctx.ellipse(w / 2, cy, w * 0.34, h * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.wine;
    ctx.beginPath();
    ctx.ellipse(w / 2, cy - 2, w * 0.3, h * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba('#f0c9a8', 0.2);
    ctx.beginPath();
    ctx.ellipse(w * 0.4, cy - 6, w * 0.12, h * 0.03, -0.1, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      disc(ctx, w * (0.3 + r() * 0.4), cy - 10 - r() * 20, 2 + r() * 2, rgba(C.wine, 0.7));
    }
  } else if (kind === 'cellar') {
    ctx.fillStyle = linFill(ctx, 0, 0, 0, h, [[0, '#150d0a'], [1, '#0a0706']]);
    ctx.fillRect(0, 0, w, h);
    glow(ctx, w * 0.5, 0, h * 0.5, '#e8c9a0', 0.12);
    drawBarrel(ctx, w * 0.52, h * 0.62, h * 0.42);
  } else {
    // craft — the bottle
    ctx.fillStyle = linFill(ctx, 0, 0, 0, h, [[0, '#1b100c'], [1, '#0d0807']]);
    ctx.fillRect(0, 0, w, h);
    glow(ctx, w * 0.5, h * 0.45, h * 0.55, '#caa06a', 0.14);
    drawBottle(ctx, w * 0.5, h * 0.92, h * 0.8, 0, { tint: 'rouge', capsule: '#4a1226', label: 'Grand Clos', sub: '2021' });
  }
  ctx.fillStyle = rgba('#0a0605', 0.25);
  ctx.fillRect(0, 0, w, h);
}

const ACTS: Array<{ n: string; kind: VignetteKind; title: string; copy: string }> = [
  { n: '01', kind: 'land', title: 'The Land', copy: 'Clay over limestone, a wall to hold the morning sun. The slope decides everything before we arrive.' },
  { n: '02', kind: 'fruit', title: 'The Fruit', copy: 'Pinot Noir on old, low-yielding vines. Small berries, thick skins, and no interest in haste.' },
  { n: '03', kind: 'harvest', title: 'The Harvest', copy: 'Picked by hand into small baskets, at first light, while the fruit is still cold from the night.' },
  { n: '04', kind: 'press', title: 'The Press', copy: 'Whole clusters, pressed gently. The juice runs dark and sweet — the vintage is already speaking.' },
  { n: '05', kind: 'cellar', title: 'The Cellar', copy: '453 days in old oak at thirteen degrees. Nothing to add. Nothing to hurry. Everything to wait for.' },
  { n: '06', kind: 'craft', title: 'The Craft', copy: 'Bottled unfiltered at the moon’s wane, by hand, in batches small enough to argue over.' },
];

/** The making, in six acts — GSAP ScrollTrigger draws the progress hairline. */
export function MakingRail() {
  const { ref, inView } = useReveal<HTMLDivElement>();
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    const line = lineRef.current;
    if (!line) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: line.parentElement, start: 'top 60%', end: 'bottom 75%', scrub: 0.4 },
        },
      );
      gsap.utils.toArray<HTMLElement>('[data-act]').forEach((el) => {
        gsap.fromTo(
          el.querySelector('[data-act-copy]'),
          { y: 40, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 78%' },
          },
        );
      });
    });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { ctx.revert(); line.style.transform = 'none'; }
    return () => ctx.revert();
  }, []);

  return (
    <section id="making" className="bg-paper text-ink" data-nav-theme="light" aria-label="How the wine is made, in six acts">
      <div className="u-wrap py-24 md:py-36">
        <div ref={ref} className={`reveal ${inView ? 'in' : ''}`}>
          <p className="eyebrow text-wine">Winemaking</p>
          <h2 className="serif mt-6 max-w-3xl text-[clamp(2.6rem,6vw,5.2rem)] leading-[1]">The making, in six acts.</h2>
        </div>
        <div className="relative mt-20">
          <div className="absolute bottom-0 left-[7px] top-0 w-px bg-ink/15 md:left-1/2" aria-hidden="true">
            <div ref={lineRef} className="h-full w-full origin-top bg-wine" style={{ transform: 'scaleY(0)' }} />
          </div>
          <ol className="space-y-16 md:space-y-24">
            {ACTS.map((act) => (
              <li key={act.n} data-act className="relative grid gap-6 pl-10 md:grid-cols-2 md:gap-16 md:pl-0">
                <span className="absolute left-0 top-2 grid h-4 w-4 place-items-center rounded-full border border-wine bg-paper md:left-1/2 md:-translate-x-1/2" aria-hidden="true">
                  <i className="h-1.5 w-1.5 rounded-full bg-wine" />
                </span>
                <div data-act-copy className={`max-w-md ${'md:text-right md:ml-auto'}`}>
                  <p className="serif text-5xl text-wine/35">{act.n}</p>
                  <h3 className="serif mt-2 text-3xl">{act.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink/65">{act.copy}</p>
                </div>
                <div className="md:pt-2">
                  <Vignette kind={act.kind} />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** The craft — a pull-quote with slow parallax */
export function CraftQuote() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, { yPercent: 8 }, {
        yPercent: -8, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      });
    });
    return () => ctx.revert();
  }, []);
  return (
    <section className="overflow-hidden bg-ink text-cream" data-nav-theme="dark" aria-label="The philosophy of the estate">
      <div ref={ref} className="u-wrap flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
        <p className="eyebrow text-gold/80">The Craft</p>
        <blockquote className="serif mt-8 max-w-4xl text-[clamp(1.9rem,4.4vw,3.8rem)] leading-[1.15]">
          {BRAND.philosophy.map((line) => (
            <span key={line} className="block">{line}</span>
          ))}
        </blockquote>
        <p className="mt-10 text-xs tracking-[0.3em] text-cream/55">
          {BRAND.winemaker.name.toUpperCase()} — {BRAND.winemaker.title.toUpperCase()}
        </p>
      </div>
    </section>
  );
}

