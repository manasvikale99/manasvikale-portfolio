import { useEffect } from 'react';
import { prefersReducedMotion } from './motion';

// Fade-up reveals in both themes: headings (.rise) rise 48px, content rises 18px.
// Anything that arrives on screen together is staggered 70 ms apart.
export function useReveals(deps = []) {
  useEffect(() => {
    const els = [...document.querySelectorAll('.reveal:not(.in)')];
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return undefined;
    }
    document.documentElement.classList.add('js-motion');
    const io = new IntersectionObserver((entries) => {
      const arriving = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      arriving
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
        .forEach((el, i) => {
          el.style.setProperty('--rd', `${Math.min(i, 8) * 70}ms`);
          el.classList.add('in');
          io.unobserve(el);
        });
    }, { threshold: 0.05, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
