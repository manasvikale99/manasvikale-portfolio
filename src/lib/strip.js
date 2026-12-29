import { useEffect, useState } from 'react';
import { gsap, ScrollTrigger, getLenis, prefersReducedMotion } from './motion';

// Sideways strips for the Path and Selected work (confirmed 2026-12-27).
// On screens at least 1024 wide and 760 tall the section pins under the nav and scrolling down
// carries its track sideways. Phones, smaller screens and reduced motion get a row you swipe or
// step through instead, so nothing is pinned for them.
const STRIP_QUERY = '(min-width: 1024px) and (min-height: 760px)';

const stripWanted = () =>
  typeof window !== 'undefined' && window.matchMedia(STRIP_QUERY).matches && !prefersReducedMotion();

export function useStripMode() {
  const [strip, setStrip] = useState(stripWanted);
  useEffect(() => {
    const a = window.matchMedia(STRIP_QUERY);
    const b = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setStrip(stripWanted());
    a.addEventListener('change', on);
    b.addEventListener('change', on);
    return () => { a.removeEventListener('change', on); b.removeEventListener('change', on); };
  }, []);
  return strip;
}

const navHeight = () => document.querySelector('.nav-shell')?.offsetHeight ?? 0;

// How wide the track's content is: the far edge of its last item plus the end padding.
// Not scrollWidth, which also counts overflow (tilted stamps, the drawn thread) and differs between browsers.
export function contentWidth(track) {
  let right = 0;
  for (const el of track.children) {
    if (getComputedStyle(el).position === 'absolute') continue;
    const left = el.offsetLeft - (el.offsetParent === track ? 0 : track.offsetLeft);
    right = Math.max(right, left + el.offsetWidth);
  }
  return right + (parseFloat(getComputedStyle(track).paddingRight) || 0);
}

// Pins `section` and moves `track` sideways by however far it overflows `view`.
// `onMove(left, max)` hears how far the track has moved, in pixels.
// `factor` stretches the scroll distance (1 = the track moves as far as the page scrolls).
// Returns controls to jump to a point, and a cleanup.
export function pinStrip({ section, view, track, onMove, factor = 1, priority = 0 }) {
  const max = () => Math.max(0, contentWidth(track) - view.clientWidth);
  const tween = gsap.to(track, {
    x: () => -max(),
    ease: 'none',
    // whole pixels only: text moved to a half-pixel position looks blurred when the strip stops (2026-12-29)
    modifiers: { x: (x) => `${Math.round(parseFloat(x))}px` },
    scrollTrigger: {
      trigger: section,
      pin: true,
      start: () => `top ${navHeight()}px`,
      end: () => `+=${Math.max(1, max() * factor)}`,
      scrub: true,
      invalidateOnRefresh: true,
      refreshPriority: priority,
      onUpdate: (self) => onMove(self.progress * max(), max()),
      onRefresh: (self) => onMove(self.progress * max(), max()),
    },
  });
  const st = tween.scrollTrigger;
  ScrollTrigger.sort();

  // Scroll the page so the track sits `left` pixels along.
  const scrollToLeft = (left, { immediate = false, duration = 0.7 } = {}) => {
    const m = max();
    const p = m ? Math.min(1, Math.max(0, left / m)) : 0;
    const y = st.start + p * (st.end - st.start);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, immediate ? { immediate: true } : { duration });
    else window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
  };

  return {
    st,
    max,
    scrollToLeft,
    left: () => st.progress * max(),
    kill: () => { st.kill(true); tween.kill(); gsap.set(track, { clearProps: 'transform' }); },
  };
}

// A swipe row: reports how far it has scrolled.
export function watchRow(view, onMove) {
  const update = () => onMove(view.scrollLeft, Math.max(0, view.scrollWidth - view.clientWidth));
  view.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
  return () => { view.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
}

// The chain-stitch progress line: sews across as the strip moves (no counter).
export function setStitch(el, left, max) {
  if (!el) return;
  el.style.setProperty('--p', max > 0 ? Math.min(1, Math.max(0, left / max)).toFixed(4) : '0');
}

// Postmarks land like a rubber stamp (0.25 s) the first time their chapter comes into view.
export function stampIn(els) {
  if (prefersReducedMotion()) {
    els.forEach((el) => el.classList.add('stamped'));
    return () => {};
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      io.unobserve(el);
      const tilt = parseFloat(el.dataset.tilt || '0');
      gsap.fromTo(el,
        { opacity: 0, scale: 1.22, rotation: tilt + 8, transformOrigin: '50% 50%' },
        {
          opacity: 1, scale: 1, rotation: tilt, duration: 0.25, ease: 'power3.in',
          onComplete: () => { el.classList.add('stamped'); gsap.set(el, { clearProps: 'opacity,transform' }); },
        });
    });
  }, { threshold: 0.6 });
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
