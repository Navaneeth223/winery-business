'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

/* ————— math ————— */
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** sub-progress of p between a..b, clamped 0..1 */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a || 1e-6));
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** opacity window: fade in a→b, stay, fade out c→d (pass c,d > 1 to never fade out) */
export const win = (p: number, a: number, b: number, c = 2, d = 3) => smooth(seg(p, a, b)) * (1 - smooth(seg(p, c, d)));
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInQuad = (t: number) => t * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ————— environment ————— */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/* ————— scroll engine ————— */

/** Calls cb(p) every frame while `ref` section is near the viewport; p goes 0→1 across the pinned span. */
export function useSectionProgress(ref: RefObject<HTMLElement | null>, cb: (p: number) => void) {
  const cbRef = useRef(cb);
  cbRef.current = cb;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '30% 0px' });
    io.observe(el);
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      cbRef.current(clamp(-r.top / span));
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [ref]);
}

export type SceneDraw = (p: number, t: number, ctx: CanvasRenderingContext2D, w: number, h: number) => void;

/**
 * The cinematic canvas driver: keeps a canvas sized to its element (DPR-aware),
 * paints every frame while the pinned section is visible, and hands the draw
 * function a scroll progress p (0..1), time t (seconds), context and CSS-pixel size.
 * Under prefers-reduced-motion it paints a single composed frame at `staticP` and no time.
 */
export function useCanvasScene(
  sectionRef: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  draw: SceneDraw,
  staticP = 0.5,
) {
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const reduced = useReducedMotion();
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let visible = true;
    const t0 = performance.now();
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      const W = Math.max(1, Math.round(cw * dpr));
      const H = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const r = section.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const p = reduced ? staticP : clamp(-r.top / span);
      const t = reduced ? 0 : (performance.now() - t0) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      drawRef.current(p, t, ctx, cw, ch);
    };
    raf = requestAnimationFrame(frame);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '15% 0px' });
    io.observe(section);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [sectionRef, canvasRef, reduced, staticP]);
}

/* ————— reveals ————— */
export function useReveal<T extends HTMLElement>(threshold = 0.16) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ————— utilities ————— */
export function lockScroll(lock: boolean) {
  if (typeof document === 'undefined') return;
  document.documentElement.style.overflow = lock ? 'hidden' : '';
}

export function scrollToId(id: string) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
