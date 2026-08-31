/* ————————————————————————————————————————————————
   CLOS VELANE · the cast
   One canonical bottle, one glass, one liquid.
   Every scene, card and cart thumbnail draws THE SAME
   bottle — asset continuity by construction (§32).
———————————————————————————————————————————————— */

import type { BottleTint } from './brand';
import { C, TAU, disc, rgba, rng } from './art';

interface GlassGrad { base: string; edge: string; hi: string }

const GLASS: Record<BottleTint, GlassGrad> = {
  rouge: { base: '#1c0e15', edge: '#080405', hi: '#eec696' },
  blanc: { base: '#152015', edge: '#070b07', hi: '#f0e2b4' },
  rose: { base: '#2a1420', edge: '#0b0508', hi: '#f4ccbe' },
  gold: { base: '#241a10', edge: '#0a0705', hi: '#f0d6a0' },
};

export interface BottleOpts {
  tint?: BottleTint;
  capsule?: string;
  label?: string;
  sub?: string;
  silhouette?: boolean;
}

/**
 * Canonical Bordeaux bottle.
 * (x, y) = centre of the foot · h = total height · tilt in radians.
 * Returns nothing; caller owns shadow/reflection composition.
 */
export function drawBottle(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, tilt = 0, o: BottleOpts = {}) {
  const g = GLASS[o.tint ?? 'rouge'];
  const bw = h * 0.26;
  const nw = bw * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // body + shoulder + neck silhouette
  ctx.beginPath();
  ctx.moveTo(-bw / 2, 0);
  ctx.lineTo(-bw / 2, -h * 0.6);
  ctx.bezierCurveTo(-bw / 2, -h * 0.7, -nw / 2, -h * 0.66, -nw / 2, -h * 0.74);
  ctx.lineTo(-nw / 2, -h * 0.92);
  ctx.lineTo(nw / 2, -h * 0.92);
  ctx.lineTo(nw / 2, -h * 0.74);
  ctx.bezierCurveTo(nw / 2, -h * 0.66, bw / 2, -h * 0.7, bw / 2, -h * 0.6);
  ctx.lineTo(bw / 2, 0);
  ctx.closePath();

  if (o.silhouette) {
    ctx.fillStyle = '#0a0705';
    ctx.fill();
    ctx.strokeStyle = rgba(C.gold, 0.8);
    ctx.lineWidth = Math.max(1, h * 0.004);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const bodyGrad = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
  bodyGrad.addColorStop(0, g.edge);
  bodyGrad.addColorStop(0.16, g.base);
  bodyGrad.addColorStop(0.32, rgba(g.hi, 0.75));
  bodyGrad.addColorStop(0.46, g.base);
  bodyGrad.addColorStop(0.82, '#0d0709');
  bodyGrad.addColorStop(1, g.edge);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // vertical sheen inside the body
  ctx.save();
  ctx.clip();
  const sheen = ctx.createLinearGradient(0, -h * 0.58, 0, -h * 0.04);
  sheen.addColorStop(0, rgba(g.hi, 0));
  sheen.addColorStop(0.5, rgba(g.hi, 0.16));
  sheen.addColorStop(1, rgba(g.hi, 0));
  ctx.fillStyle = sheen;
  ctx.fillRect(-bw * 0.34, -h * 0.58, bw * 0.12, h * 0.54);
  ctx.restore();

  // punt
  ctx.fillStyle = rgba('#000000', 0.5);
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.006, bw * 0.3, h * 0.011, 0, 0, TAU);
  ctx.fill();

  // capsule
  const capH = h * 0.1;
  const capW = nw * 1.18;
  const capGrad = ctx.createLinearGradient(-capW / 2, 0, capW / 2, 0);
  capGrad.addColorStop(0, rgba(o.capsule ?? '#4a1226', 1));
  capGrad.addColorStop(0.4, rgba(o.capsule ?? '#4a1226', 0.82));
  capGrad.addColorStop(1, '#1c0a10');
  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.moveTo(-capW / 2, -h * 0.9);
  ctx.lineTo(-capW / 2, -h + capH * 0.28);
  ctx.quadraticCurveTo(-capW / 2, -h, -capW * 0.28, -h);
  ctx.lineTo(capW * 0.28, -h);
  ctx.quadraticCurveTo(capW / 2, -h, capW / 2, -h + capH * 0.28);
  ctx.lineTo(capW / 2, -h * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = rgba(C.gold, 0.9);
  ctx.fillRect(-capW / 2, -h * 0.918, capW, Math.max(1, h * 0.006));

  // label
  const lw = bw * 0.78;
  const lh = h * 0.21;
  const ly = -h * 0.5;
  ctx.fillStyle = rgba(C.cream, 0.96);
  ctx.fillRect(-lw / 2, ly, lw, lh);
  ctx.strokeStyle = rgba(C.gold, 0.75);
  ctx.lineWidth = Math.max(0.8, h * 0.0035);
  ctx.strokeRect(-lw / 2 + lw * 0.06, ly + lh * 0.09, lw * 0.88, lh * 0.82);
  if (h > 150) {
    ctx.fillStyle = '#241a16';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ls = (ctx as unknown as { letterSpacing?: string });
    ls.letterSpacing = `${Math.max(1, h * 0.006)}px`;
    ctx.font = `600 ${Math.max(7, h * 0.038)}px Georgia, serif`;
    ctx.fillText('CLOS VELANE', 0, ly + lh * 0.34);
    ctx.font = `${Math.max(6, h * 0.03)}px Georgia, serif`;
    ctx.fillText((o.label ?? 'GRAND CLOS').toUpperCase(), 0, ly + lh * 0.6);
    ls.letterSpacing = '0px';
    ctx.fillStyle = rgba('#241a16', 0.75);
    ctx.font = `${Math.max(6, h * 0.026)}px Georgia, serif`;
    ctx.fillText(o.sub ?? '', 0, ly + lh * 0.8);
  } else {
    ctx.fillStyle = rgba('#241a16', 0.8);
    ctx.fillRect(-lw * 0.22, ly + lh * 0.42, lw * 0.44, Math.max(1, lh * 0.07));
  }
  ctx.restore();
}

/* ——— the pour ——— */

/** tapered wine stream with a living wobble; (x0,y0) lip → (x1,y1) surface */
export function drawStream(
  ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, t: number,
) {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const wob = Math.sin(t * 6.3) * w0 * 0.4;
  ctx.beginPath();
  ctx.moveTo(x0 - w0 / 2, y0);
  ctx.quadraticCurveTo(mx - w0 * 0.45 + wob, my, x1 - w1 / 2, y1);
  ctx.lineTo(x1 + w1 / 2, y1);
  ctx.quadraticCurveTo(mx + w0 * 0.45 + wob, my, x0 + w0 / 2, y0);
  ctx.closePath();
  const g = ctx.createLinearGradient(x0 - w0, 0, x0 + w0, 0);
  g.addColorStop(0, rgba(C.wineDeep, 0.92));
  g.addColorStop(0.35, rgba(C.wine, 0.95));
  g.addColorStop(0.55, rgba(C.wineLit, 0.95));
  g.addColorStop(0.8, rgba(C.wine, 0.95));
  g.addColorStop(1, rgba(C.wineDeep, 0.92));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = rgba('#f0c9a8', 0.32);
  ctx.lineWidth = Math.max(0.8, w1 * 0.32);
  ctx.beginPath();
  ctx.moveTo(x0 - w0 * 0.12, y0 + 2);
  ctx.quadraticCurveTo(mx + wob * 0.7, my, x1 - w1 * 0.12, y1);
  ctx.stroke();
}

/** impact splash: crown droplets + expanding ripple rings, driven by k (0..1) */
export function drawSplash(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, k: number) {
  const ease = 1 - Math.pow(1 - k, 3);
  // ripples
  for (let i = 0; i < 3; i++) {
    const rr = r * (0.25 + 0.85 * ease * ((i + 1) / 3));
    ctx.strokeStyle = rgba(C.wineLit, Math.max(0, (1 - ease) * 0.55 / (i + 1)));
    ctx.lineWidth = Math.max(1, r * 0.03);
    ctx.beginPath();
    ctx.ellipse(x, y, rr, rr * 0.32, 0, 0, TAU);
    ctx.stroke();
  }
  // crown droplets (deterministic)
  const r2 = rng(29);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.38 + (r2() - 0.5) * 0.2;
    const dist = r * (0.5 + 1.1 * ease) * (0.6 + r2() * 0.8);
    const dx = Math.cos(a) * dist;
    const dy = Math.sin(a) * dist + ease * ease * r * 0.9;
    const dr = r * (0.05 + r2() * 0.05) * (1 - ease * 0.4);
    disc(ctx, x + dx, y + dy, Math.max(0.8, dr), rgba(C.wine, 0.85));
  }
}

/** liquid surface with living harmonic waves; returns nothing, fills below `yLine` */
export function drawLiquidSurface(
  ctx: CanvasRenderingContext2D, w: number, h: number, yLine: number, t: number,
  top: string, bottom: string, amp = 6,
) {
  ctx.beginPath();
  ctx.moveTo(-10, h + 10);
  ctx.lineTo(-10, yLine);
  for (let x = -10; x <= w + 10; x += 14) {
    const y = yLine
      + Math.sin(x * 0.012 + t * 1.4) * amp
      + Math.sin(x * 0.031 - t * 2.2) * amp * 0.5
      + Math.sin(x * 0.007 + t * 0.6) * amp * 0.8;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w + 10, h + 10);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, yLine - amp * 2, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(0.35, C.wine);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fill();
}

/* ——— the cellar ——— */

/** oak barrel lying on a rack; (x, y) = centre, h = diameter */
export function drawBarrel(ctx: CanvasRenderingContext2D, x: number, y: number, h: number) {
  const L = h * 1.55;
  const ry = h / 2;
  ctx.save();
  // body
  ctx.beginPath();
  ctx.moveTo(x - L / 2, y - ry * 0.86);
  ctx.bezierCurveTo(x - L * 0.2, y - ry * 1.02, x + L * 0.2, y - ry * 1.02, x + L / 2, y - ry * 0.86);
  ctx.quadraticCurveTo(x + L / 2 + h * 0.14, y, x + L / 2, y + ry * 0.86);
  ctx.bezierCurveTo(x + L * 0.2, y + ry * 1.02, x - L * 0.2, y + ry * 1.02, x - L / 2, y + ry * 0.86);
  ctx.quadraticCurveTo(x - L / 2 - h * 0.14, y, x - L / 2, y - ry * 0.86);
  ctx.closePath();
  ctx.fillStyle = ctx.createLinearGradient(0, y - ry, 0, y + ry) as CanvasGradient;
  const g = ctx.fillStyle as CanvasGradient;
  g.addColorStop(0, C.barrel);
  g.addColorStop(0.5, '#3a2314');
  g.addColorStop(1, C.barrelDark);
  ctx.fill();
  // staves
  ctx.strokeStyle = rgba('#1a0f08', 0.35);
  ctx.lineWidth = Math.max(0.8, h * 0.012);
  for (let i = 1; i < 10; i++) {
    const sx = x - L / 2 + (L / 10) * i;
    ctx.beginPath();
    ctx.moveTo(sx, y - ry * (0.9 - Math.abs(i - 5) * 0.06));
    ctx.lineTo(sx, y + ry * (0.9 - Math.abs(i - 5) * 0.06));
    ctx.stroke();
  }
  // hoops
  for (const hx of [x - L * 0.3, x, x + L * 0.3]) {
    ctx.fillStyle = rgba(C.metal, 0.75);
    ctx.fillRect(hx - h * 0.024, y - ry * 0.95, h * 0.048, ry * 1.9);
    ctx.fillStyle = rgba('#141410', 0.5);
    ctx.fillRect(hx + h * 0.024, y - ry * 0.95, h * 0.01, ry * 1.9);
  }
  // bung
  disc(ctx, x, y - ry * 0.45, h * 0.05, rgba('#120a05', 0.9));
  ctx.restore();
}

/* ——— the glass ——— */

/** crystal wine glass; (x, y) = centre of foot, h = total height, fill01 = wine level 0..1 */
export function drawGlass(
  ctx: CanvasRenderingContext2D, x: number, y: number, h: number, fill01: number,
  o: { wine?: string; lit?: string } = {},
) {
  const bw = h * 0.62;
  const rimY = y - h;
  const bowlBot = y - h * 0.28;
  const wine = o.wine ?? C.wine;
  const lit = o.lit ?? C.wineLit;

  const bowl = new Path2D();
  bowl.moveTo(x - bw / 2, rimY);
  bowl.bezierCurveTo(x - bw / 2, rimY + (bowlBot - rimY) * 0.52, x - bw * 0.24, bowlBot - h * 0.05, x - h * 0.05, bowlBot);
  bowl.lineTo(x + h * 0.05, bowlBot);
  bowl.bezierCurveTo(x + bw * 0.24, bowlBot - h * 0.05, x + bw / 2, rimY + (bowlBot - rimY) * 0.52, x + bw / 2, rimY);
  bowl.closePath();

  // the wine, clipped inside the bowl
  if (fill01 > 0.01) {
    ctx.save();
    ctx.clip(bowl);
    const surfaceY = bowlBot - (bowlBot - rimY - h * 0.04) * fill01;
    const g = ctx.createLinearGradient(0, surfaceY, 0, bowlBot);
    g.addColorStop(0, lit);
    g.addColorStop(0.4, wine);
    g.addColorStop(1, C.wineDeep);
    ctx.fillStyle = g;
    ctx.fillRect(x - bw, surfaceY, bw * 2, bowlBot - surfaceY + 4);
    ctx.fillStyle = rgba('#d98a7e', 0.25);
    ctx.beginPath();
    ctx.ellipse(x, surfaceY, bw * (0.2 + 0.16 * fill01), h * 0.018, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // the glass itself
  const glassGrad = ctx.createLinearGradient(x - bw / 2, rimY, x + bw / 2, bowlBot);
  glassGrad.addColorStop(0, 'rgba(255,255,255,0.12)');
  glassGrad.addColorStop(0.3, 'rgba(255,255,255,0.03)');
  glassGrad.addColorStop(0.7, 'rgba(255,255,255,0.05)');
  glassGrad.addColorStop(1, 'rgba(255,255,255,0.1)');
  ctx.fillStyle = glassGrad;
  ctx.fill(bowl);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = Math.max(1, h * 0.006);
  ctx.stroke(bowl);

  // left specular streak
  ctx.save();
  ctx.clip(bowl);
  const streak = ctx.createLinearGradient(x - bw * 0.4, 0, x - bw * 0.16, 0);
  streak.addColorStop(0, 'rgba(255,255,255,0)');
  streak.addColorStop(0.5, 'rgba(255,255,255,0.3)');
  streak.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = streak;
  ctx.fillRect(x - bw * 0.42, rimY + h * 0.03, bw * 0.26, (bowlBot - rimY) * 0.8);
  ctx.restore();

  // stem + foot
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = Math.max(1.5, h * 0.018);
  ctx.beginPath();
  ctx.moveTo(x, bowlBot);
  ctx.lineTo(x, y - h * 0.02);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y - h * 0.015, h * 0.16, h * 0.024, 0, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
}


