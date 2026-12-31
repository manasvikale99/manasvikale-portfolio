import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from './motion';

const KEY = 'mk-theme';
const THEME_COLOR = { day: '#F1EBDD', night: '#2A241B' };

const current = () =>
  (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme')) || 'day';

// Dissolve (chosen 2026-12-31 from previews of a blind, dye soaking in, a dissolve and calmer threads;
// the earlier "threads sweep in" cut the page into stripes and looked like a glitch). The new theme
// fades in over the old one, which stays fully visible underneath, so nothing dips or flashes.
// Opacity only, so text is never cut or blurred. With reduced motion, or a browser without view
// transitions, the switch is instant.
const DISSOLVE_MS = 500;

function dissolve() {
  document.documentElement.animate({ opacity: [0, 1] }, {
    duration: DISSOLVE_MS,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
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
    // The page's own colour transitions (body, nav, buttons) are paused while the dissolve runs, so
    // the new theme fades in already in its final colours instead of fading a second time inside it.
    const root = document.documentElement;
    root.classList.add('theme-vt');
    const vt = document.startViewTransition(apply);
    vt.ready.then(dissolve).catch(() => {});
    vt.finished.finally(() => root.classList.remove('theme-vt'));
  }, []);

  return [theme, toggle];
}
