/* ————————————————————————————————————————————————
   CLOS VELANE · canvas primitives
   The shared "camera & light" language of the film.
   Every scene paints through these helpers so the
   grading stays continuous from vineyard to glass.
———————————————————————————————————————————————— */

export const TAU = Math.PI * 2;

export const C = {
  skyTop: '#221417', skyMid: '#4e2b22', skyLow: '#a55e33', horizon: '#d99a5b', glow: '#e8b36a',
  sun: '#f5c97b', sunCore: '#fbe3b0',
  hillFar: '#3a241c', hillNear: '#2c1b14',
  soilLight: '#4a301c', soilDark: '#1b120c',
  leafDark: '#243018', leaf: '#31401f', leafLit: '#57573b',
  grapeSkin: '#3b1f33', grapeLight: '#6e3b5c', grapeDark: '#1e0f1c', grapeHi: '#f8e8d8',
  wine: '#4a1226', wineDeep: '#2b0a16', wineLit: '#7a2140',
  cream: '#f3ebdd', ink: '#17110e', gold: '#c6a15b', gold2: '#e3c98f',
  barrel: '#4a2e1c', barrelDark: '#2a1a10', metal: '#6a6258',
} as const;

export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/** deterministic, seedable PRNG — every scene paints identically on every load */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const linFill = (
  ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number,
  stops: Array<[number, string]>,
) => {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
};

export const disc = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
};

export const glow = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
};

export const vignette = (ctx: CanvasRenderingContext2D, w: number, h: number, strength = 0.5, rgb = '10,6,4') => {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.74);
  g.addColorStop(0, `rgba(${rgb},0)`);
  g.addColorStop(1, `rgba(${rgb},${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
};

/** drifting soft mist band (scaled-space gradient gives soft ellipses) */
export function mist(ctx: CanvasRenderingContext2D, w: number, y: number, h: number, t: number, alpha = 0.1, tint = '232,179,106') {
  const r = rng(11);
  for (let i = 0; i < 5; i++) {
    const speed = 12 + r() * 30;
    const x = ((r() * w + t * speed) % (w + 400)) - 200;
    const rx = w * (0.16 + r() * 0.22);
    const ry = rx * (0.12 + r() * 0.2);
    const a = alpha * (0.5 + r() * 0.5);
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 0.2 + i) * 4);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(${tint},${a.toFixed(3)})`);
    g.addColorStop(1, `rgba(${tint},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

/** floating pollen / cellar dust */
export function dust(
  ctx: CanvasRenderingContext2D, w: number, h: number, n: number, t: number, seed = 7,
  rgbaPrefix = 'rgba(232,201,160,', box?: { x: number; y: number; w: number; h: number },
) {
  const r = rng(seed);
  const bx = box?.x ?? 0, by = box?.y ?? 0, bw = box?.w ?? w, bh = box?.h ?? h;
  for (let i = 0; i < n; i++) {
    const ox = r() * bw, oy = r() * bh, ph = r() * TAU;
    const sp = 0.25 + r() * 0.5, sz = 0.6 + r() * 1.6, tw = 0.4 + r() * 0.9;
    const x = bx + ox + Math.sin(t * sp + ph) * 14;
    const y = by + oy + Math.cos(t * sp * 0.8 + ph) * 9;
    const a = 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(t * tw + ph));
    ctx.fillStyle = rgbaPrefix + a.toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(x, y, sz, 0, TAU);
    ctx.fill();
  }
}

/** rolling hill silhouette; shift = parallax offset in px */
export function hill(ctx: CanvasRenderingContext2D, w: number, yBase: number, amp: number, seed: number, fill: string, shift = 0) {
  const r = rng(seed);
  const f1 = 1.2 + r() * 1.2, f2 = 2.6 + r() * 2, f3 = 5 + r() * 3;
  const p1 = r() * TAU, p2 = r() * TAU, p3 = r() * TAU;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-6, 4000);
  ctx.lineTo(-6, yBase);
  for (let x = -6; x <= w + 6; x += 10) {
    const u = (x + shift) / w;
    const y = yBase
      + Math.sin(u * f1 * TAU + p1) * amp * 0.55
      + Math.sin(u * f2 * TAU + p2) * amp * 0.3
      + Math.sin(u * f3 * TAU + p3) * amp * 0.15;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w + 6, 4000);
  ctx.closePath();
  ctx.fill();
}

/* fake depth-of-field: paint into a small offscreen, upscale = cheap gaussian-ish blur */
const scratch = typeof document !== 'undefined' ? document.createElement('canvas') : null;

export function blurred(
  w: number, h: number, factor: number,
  paint: (c: CanvasRenderingContext2D, w: number, h: number) => void,
  render: (canvas: HTMLCanvasElement) => void,
) {
  if (!scratch) return;
  const bw = Math.max(1, Math.floor(w / factor));
  const bh = Math.max(1, Math.floor(h / factor));
  if (scratch.width !== bw) scratch.width = bw;
  if (scratch.height !== bh) scratch.height = bh;
  const bctx = scratch.getContext('2d');
  if (!bctx) return;
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.clearRect(0, 0, bw, bh);
  bctx.setTransform(bw / w, 0, 0, bh / h, 0, 0);
  paint(bctx, w, h);
  render(scratch);
}

/* ——— the fruit ——— */

/** one grape: subsurface gradient, frost bloom, specular, warm rim light */
export function grape(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, C.grapeLight);
  g.addColorStop(0.55, C.grapeSkin);
  g.addColorStop(1, C.grapeDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = rgba('#8a5a78', 0.22);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.86, 0, TAU);
  ctx.fill();
  ctx.fillStyle = rgba(C.grapeHi, 0.55);
  ctx.beginPath();
  ctx.ellipse(x - r * 0.34, y - r * 0.42, r * 0.18, r * 0.12, -0.6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = rgba('#e8b36a', 0.35);
  ctx.lineWidth = Math.max(0.7, r * 0.08);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.9, TAU * 0.05, TAU * 0.32);
  ctx.stroke();
}

export function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, angle: number, fill: string = C.leaf) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(s * 0.5, -s * 0.45, s, 0);
  ctx.quadraticCurveTo(s * 0.5, s * 0.45, 0, 0);
  ctx.fill();
  ctx.strokeStyle = rgba('#0e1208', 0.5);
  ctx.lineWidth = Math.max(0.6, s * 0.03);
  ctx.beginPath();
  ctx.moveTo(s * 0.12, 0);
  ctx.lineTo(s * 0.88, 0);
  ctx.stroke();
  ctx.restore();
}

/** hanging grape cluster; s ≈ overall size, angle = sway in radians */
export function cluster(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, angle: number, seed = 3, n = 28) {
  const r = s * 0.15;
  const r2 = rng(seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = Math.max(1, s * 0.03);
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.55);
  ctx.lineTo(0, -r * 0.8);
  ctx.stroke();
  const rows = Math.ceil(Math.sqrt(n * 1.4));
  let i = 0;
  for (let row = 0; row < rows && i < n; row++) {
    const count = Math.max(1, rows - row);
    for (let k = 0; k < count && i < n; k++, i++) {
      const gx = (k - (count - 1) / 2) * r * 1.85 + (r2() - 0.5) * r * 0.5;
      const gy = row * r * 1.7 + (r2() - 0.5) * r * 0.4;
      grape(ctx, gx, gy, r * (0.86 + r2() * 0.24));
    }
  }
  leaf(ctx, s * 0.34, -s * 0.44, s * 0.55, -0.5 + r2() * 0.4, C.leafDark);
  leaf(ctx, -s * 0.3, -s * 0.5, s * 0.45, -2.4 + r2() * 0.3, C.leaf);
  ctx.restore();
}


