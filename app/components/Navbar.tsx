'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BRAND } from '@/app/lib/brand';
import { useShop } from '@/app/components/CartContext';
import { scrollToId } from '@/app/lib/motion';

const LINKS: Array<[string, string]> = [
  ['Story', 'story'],
  ['The Fruit', 'fruit'],
  ['Winemaking', 'making'],
  ['Estate', 'estate'],
  ['Visit', 'visit'],
  ['Shop', 'collection'],
];

export default function Navbar() {
  const { count, setCartOpen } = useShop();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const sections = useRef<HTMLElement[]>([]);

  useEffect(() => {
    sections.current = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-theme]'));
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      setScrolled(window.scrollY > 40);
      let current: 'dark' | 'light' = 'dark';
      for (const el of sections.current) {
        const r = el.getBoundingClientRect();
        if (r.top <= 48 && r.bottom > 48) {
          current = el.dataset.navTheme === 'light' ? 'light' : 'dark';
          break;
        }
      }
      setTheme(current);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const go = (id: string) => { setMenu(false); scrollToId(id); };
  const dark = theme === 'dark';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[80] transition-all duration-500 ease-cine ${
          scrolled
            ? dark
              ? 'border-b border-cream/10 bg-char/75 py-3 backdrop-blur-md'
              : 'border-b border-ink/10 bg-cream/85 py-3 backdrop-blur-md'
            : 'border-b border-transparent py-5'
        } ${dark ? 'text-cream' : 'text-ink'}`}
      >
        <div className="u-wrap flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => go('story')}
            className="serif text-lg tracking-[0.08em] md:text-xl"
            aria-label="Clos Velane — back to the beginning"
          >
            {BRAND.wordmark}
          </button>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
            {LINKS.map(([label, id]) => (
              <button
                key={id}
                type="button"
                onClick={() => go(id)}
                className="lnk text-[10px] font-semibold uppercase tracking-[0.26em] opacity-80 transition-opacity hover:opacity-100"
              >
                {label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-current/30 transition-transform duration-300 hover:scale-105"
              style={{ borderColor: 'currentColor' }}
            >
              <svg width="16" height="18" viewBox="0 0 16 18" fill="none" aria-hidden="true">
                <path d="M2 5.5h12l-1 11H3l-1-11Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                <path d="M5.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-gold text-[10px] font-bold text-ink"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button
              type="button"
              onClick={() => setMenu(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 place-items-center lg:hidden"
            >
              <span className="flex w-5 flex-col gap-1.5" aria-hidden="true">
                <i className="block h-px w-full bg-current" />
                <i className="block h-px w-full bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[100] flex flex-col bg-char text-cream"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="u-wrap flex items-center justify-between py-5">
              <span className="serif text-lg">{BRAND.wordmark}</span>
              <button type="button" onClick={() => setMenu(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center text-2xl leading-none">×</button>
            </div>
            <nav className="u-wrap mt-10 flex flex-col gap-7" aria-label="Mobile">
              {LINKS.map(([label, id], i) => (
                <motion.button
                  key={id}
                  type="button"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.06, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                  onClick={() => go(id)}
                  className="serif text-left text-4xl"
                >
                  {label}
                </motion.button>
              ))}
            </nav>
            <div className="u-wrap mt-auto pb-10 text-xs text-cream/50">
              <p>{BRAND.address}</p>
              <p className="mt-1">{BRAND.hours[0].v}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

