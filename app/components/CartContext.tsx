'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { wineById, type Wine } from '@/app/lib/brand';

interface CartLine { id: string; qty: number }

interface ShopState {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  toast: string | null;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  detailId: string | null;
  setDetailId: (id: string | null) => void;
  wishlist: string[];
  toggleWish: (id: string) => void;
}

const Ctx = createContext<ShopState | null>(null);

export function useShop(): ShopState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useShop must be used inside <ShopProvider>');
  return v;
}

const CART_KEY = 'cv-cart-v1';
const WISH_KEY = 'cv-wishlist-v1';

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const hydrated = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const c = readJSON<CartLine[]>(CART_KEY, []).filter((l) => wineById(l.id) && l.qty > 0 && l.qty < 99);
    const w = readJSON<string[]>(WISH_KEY, []).filter((id) => !!wineById(id));
    setLines(c);
    setWishlist(w);
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try { localStorage.setItem(CART_KEY, JSON.stringify(lines)); } catch { /* private mode */ }
  }, [lines]);

  useEffect(() => {
    if (!hydrated.current) return;
    try { localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)); } catch { /* private mode */ }
  }, [wishlist]);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const add = useCallback((id: string, qty = 1) => {
    const wine = wineById(id);
    if (!wine) return;
    setLines((prev) => {
      const at = prev.findIndex((l) => l.id === id);
      if (at >= 0) {
        const next = [...prev];
        next[at] = { id, qty: Math.min(99, next[at].qty + qty) };
        return next;
      }
      return [...prev, { id, qty }];
    });
    flash(`${wine.name} ${wine.vintage} — added to your case`);
  }, [flash]);

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) => (qty <= 0
      ? prev.filter((l) => l.id !== id)
      : prev.map((l) => (l.id === id ? { ...l, qty: Math.min(99, qty) } : l))));
  }, []);

  const remove = useCallback((id: string) => setLines((prev) => prev.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const toggleWish = useCallback((id: string) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((w) => w !== id) : [...prev, id]));
  }, []);

  const { count, subtotal } = useMemo(() => {
    let c = 0;
    let s = 0;
    for (const l of lines) {
      const w: Wine | undefined = wineById(l.id);
      if (!w) continue;
      c += l.qty;
      s += l.qty * w.price;
    }
    return { count: c, subtotal: s };
  }, [lines]);

  const value = useMemo<ShopState>(() => ({
    lines, count, subtotal, add, setQty, remove, clear,
    toast, cartOpen, setCartOpen, detailId, setDetailId, wishlist, toggleWish,
  }), [lines, count, subtotal, add, setQty, remove, clear, toast, cartOpen, detailId, wishlist, toggleWish]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
