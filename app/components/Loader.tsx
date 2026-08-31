'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BRAND } from '@/app/lib/brand';
import { lockScroll, useReducedMotion } from '@/app/lib/motion';

/** Elegant loading film: grape mark, progress line, “Preparing the harvest…” */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0);
  const [exiting, setExiting] = useState(false);
  const reduced = useReducedMotion();
  const doneRef = useRef(false);

  useEffect(() => {
    lockScroll(true);
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      setExiting(true);
      setTimeout(() => { lockScroll(false); onDone(); }, reduced ? 150 : 1050);
    };
    let ready = false;
    const markReady = () => { ready = true; };
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(markReady).catch(markReady);
    } else {
      markReady();
    }
    const safety = setTimeout(markReady, 1600);
    const D = reduced ? 250 : 1400;
    const t0 = performance.now();
    let raf = 0;
    const loop = () => {
      const e = Math.min(1, (performance.now() - t0) / D);
      const eased = 1 - Math.pow(1 - e, 3);
      const cap = ready ? 1 : 0.9;
      const v = Math.min(eased, cap);
      setPct(Math.round(v * 100));
      if (e >= 1 && ready) { finish(); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); clearTimeout(safety); lockScroll(false); };
  }, [onDone, reduced]);

  return (
    <motion.div
      className="fixed inset-0 z-[120] flex flex-col items-center justify-center"
      style={{ background: '#0f0a08', color: '#f3ebdd' }}
      initial={false}
      animate={exiting ? { y: '-100%' } : { y: 0 }}
      transition={{ duration: reduced ? 0.15 : 1, ease: [0.76, 0, 0.24, 1] }}
      role="status"
      aria-label="Loading the experience"
    >
      {/* grape mark */}
      <svg width="54" height="54" viewBox="0 0 54 54" fill="none" aria-hidden="true" className="mb-8">
        <circle cx="20" cy="24" r="7" stroke="#c6a15b" strokeWidth="1.1" />
        <circle cx="34" cy="24" r="7" stroke="#c6a15b" strokeWidth="1.1" />
        <circle cx="27" cy="35" r="7" stroke="#c6a15b" strokeWidth="1.1" />
        <path d="M27 17c0-5 3-8 8-9" stroke="#c6a15b" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
      <p className="serif text-2xl italic text-cream/90">{BRAND.name}</p>
      <p className="eyebrow mt-3 text-cream/50">Preparing the harvest…</p>
      <div className="mt-8 h-px w-44 overflow-hidden bg-cream/15">
        <div
          className="h-full bg-gold transition-[width] duration-150 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-3 font-sans text-[11px] tabular-nums tracking-[0.3em] text-cream/40">{pct}%</p>
    </motion.div>
  );
}
