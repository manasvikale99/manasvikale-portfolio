import { useEffect } from 'react';
import { prefersReducedMotion } from './motion';

// Fade-up reveals in both themes: headings (.rise) rise 24px over 0.45 s, content 18px over 0.4 s.
// Anything that arrives on screen together is staggered 33 ms apart, at most 0.1 s in all (2026-12-27).
// Cards (.tip) tip forward from 10° over 0.6 s, 80 ms apart (confirmed 2026-12-18);
// with reduced motion they only fade, and everything else is shown at once.
export function useReveals(deps = []) {
  useEffect(() => {
    const els = [...document.querySelectorAll('.reveal:not(.in)')];
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return undefined;
    }
    const reduce = prefersReducedMotion();
    const watch = reduce ? els.filter((el) => el.classList.contains('tip')) : els;
    if (reduce) {
      els.forEach((el) => { if (!el.classList.contains('tip')) el.classList.add('in'); });
      document.documentElement.classList.add('rm-fade');
    } else {
      document.documentElement.classList.add('js-motion');
    }
    // Chain-stitch borders sew themselves across, left to right, the first time they are fully in view.
    const sews = reduce ? [] : [...document.querySelectorAll('.sew:not(.in)')];
    const sio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        sio.unobserve(e.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
    sews.forEach((el) => sio.observe(el));

    const io = new IntersectionObserver((entries) => {
      let n = 0;
      let t = 0;
      entries
        .filter((e) => e.isIntersecting)
        .map((e) => e.target)
        .sort((a, b) => {
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          return ra.top - rb.top || ra.left - rb.left;
        })
        .forEach((el) => {
          const delay = el.classList.contains('tip') ? Math.min(t++, 8) * 80 : Math.min(n++, 3) * 33;
          el.style.setProperty('--rd', `${delay}ms`);
          el.classList.add('in');
          io.unobserve(el);
        });
    }, { threshold: 0.05, rootMargin: '0px 0px -6% 0px' });
    watch.forEach((el) => io.observe(el));
    return () => { io.disconnect(); sio.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
