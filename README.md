# Clos Velane — Cinematic Winery Experience

A standalone, production-quality winery website built as a scroll-driven cinematic film:
**FRUIT → HARVEST → CRUSH → JUICE → FERMENTATION → WINE → BOTTLE → POUR → GLASS → EXPERIENCE → PURCHASE.**

All visuals are procedurally painted on `<canvas>` (vineyard, grapes, juice, cellar, bottle,
glass, pour) so every asset shares one lighting language, one camera language and one bottle —
asset continuity by construction. No stock photos, no generic templates.

## Stack

- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS 3 (design tokens in `app/globals.css` + `tailwind.config.ts`)
- Framer Motion — loader, cart drawer, product detail, micro-interactions
- GSAP + ScrollTrigger — editorial DOM choreography
- Custom rAF scroll engine — per-scene canvas cinematography (sticky pinning, zero scroll libs)

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Structure

```
app/
  layout.tsx            fonts (Fraunces + Inter) & metadata
  globals.css           design system: tokens, type, buttons, grain, scene primitives
  page.tsx              assembles the experience
  lib/
    brand.ts            brand + wine collection data (single source of truth)
    motion.ts           scroll engine: progress hooks, easing, reduced-motion, media queries
    art.ts              canvas primitives: sky, glow, hills, mist, dust, vignette, fake-DOF
    objects.ts          the film's cast: bottle, glass, pour stream, splash, barrel, grapes
  components/
    Experience.tsx      scene assembly
    scenes/             HeroScene, FruitScene, CellarScene, BottleScene, PourScene
    Shop.tsx            collection grid, product cards, bottle renderer
    CartContext.tsx     cart + wishlist + UI state (persisted to localStorage)
    CartDrawer.tsx      mini-cart
    ProductDetail.tsx   full-screen product experience
    Navbar.tsx          transforming navigation + mobile menu
    Loader.tsx          “Preparing the harvest…”
    Editorial.tsx       the making, the table, craft quote
    Closing.tsx         estate/visit, final moment, footer
```

## Brand

Fictional estate **Clos Velane** — all copy, wines and data live in `app/lib/brand.ts` and are
structured for painless replacement by a real brand.
