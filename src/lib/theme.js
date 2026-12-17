import { useCallback, useEffect, useState } from 'react';

const KEY = 'mk-theme';
const THEME_COLOR = { day: '#F1EBDD', night: '#2A241B' };

const current = () =>
  (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme')) || 'day';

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
    setTheme((t) => {
      const next = t === 'day' ? 'night' : 'day';
      try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
      return next;
    });
  }, []);

  return [theme, toggle];
}
