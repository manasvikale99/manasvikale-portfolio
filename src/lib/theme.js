import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from './motion';

const KEY = 'mk-theme';
const THEME_COLOR = { day: '#F1EBDD', night: '#2A241B' };

const current = () =>
  (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme')) || 'day';

// "Threads sweep in" (confirmed 2026-12-27): the new theme arrives in thin horizontal threads,
// like weft on a loom. Alternate threads cross from opposite sides, top ones first, about 0.8 s
// in all. With reduced motion, or a browser without view transitions, the switch is instant.
const SWEEP_MS = 800;
const THREAD_PX = 14;
const FRAMES = 36;

const easeInOut = (q) => (q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2);

function threadFrames(w, h) {
  const n = Math.ceil(h / THREAD_PX);
  const spread = 0.38; // the last thread starts this far into the sweep
  const run = 1 - spread; // how long each thread takes to cross
  const frames = [];
  for (let k = 0; k < FRAMES; k++) {
    const t = k / (FRAMES - 1);
    let d = '';
    for (let i = 0; i < n; i++) {
      const start = (i / Math.max(1, n - 1)) * spread;
      const e = easeInOut(Math.min(1, Math.max(0, (t - start) / run)));
      const y0 = i * THREAD_PX;
      const y1 = Math.min(h, y0 + THREAD_PX + 0.5); // a hair of overlap so no seam shows
      const x0 = i % 2 ? w * (1 - e) : 0;
      const x1 = i % 2 ? w : w * e;
      d += `M${x0.toFixed(1)} ${y0}H${x1.toFixed(1)}V${y1}H${x0.toFixed(1)}Z`;
    }
    frames.push({ clipPath: `path('${d}')` });
  }
  return frames;
}

function sweep() {
  document.documentElement.animate(threadFrames(window.innerWidth, window.innerHeight), {
    duration: SWEEP_MS,
    easing: 'linear',
    fill: 'both',
    pseudoElement: '::view-transition-new(root)',
  });
}

// Day by default; the visitor's choice is remembered.
export function useTheme() {
  const [theme, setTheme] = useState(current);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
    window.dispatchEvent(new CustomEvent('mk-theme', { detail: theme }));
  }, [theme]);

  const toggle = useCallback(() => {
    const next = current() === 'day' ? 'night' : 'day';
    try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
    const apply = () => {
      flushSync(() => setTheme(next));
      document.documentElement.setAttribute('data-theme', next);
    };
    if (prefersReducedMotion() || typeof document.startViewTransition !== 'function') {
      setTheme(next);
      return;
    }
    const vt = document.startViewTransition(apply);
    vt.ready.then(sweep).catch(() => {});
  }, []);

  return [theme, toggle];
}
