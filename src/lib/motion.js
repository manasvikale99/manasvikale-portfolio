import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

let lenis = null;

// Smooth scrolling. Lenis runs its own frame loop, which sleeps while nothing is scrolling and wakes
// on the wheel or a scrollTo (2026-12-30: on GSAP's clock it ran every frame even at rest, costing
// a laptop's battery for nothing). ScrollTrigger still hears every scroll step.
export function startLenis() {
  if (lenis || prefersReducedMotion()) return lenis;
  lenis = new Lenis({ lerp: 0.2, autoRaf: true });
  lenis.on('scroll', ScrollTrigger.update);
  return lenis;
}

export const getLenis = () => lenis;

// While locked, the page keeps the width it had with its scrollbar (2026-12-29): where the browser
// shows a scrollbar, hiding it would widen the page and shift everything centred on it sideways,
// and it would shift back when the scrollbar returns.
export function lockScroll(lock) {
  const root = document.documentElement;
  if (lock) {
    lenis?.stop();
    if (root.dataset.scrollLocked) return;
    const bar = window.innerWidth - root.clientWidth;
    root.dataset.scrollLocked = '1';
    root.style.overflow = 'hidden';
    if (bar > 0) root.style.paddingRight = `${bar}px`;
  } else {
    delete root.dataset.scrollLocked;
    root.style.overflow = '';
    root.style.paddingRight = '';
    lenis?.start();
  }
}

// Glide to a section (1.3 s with Lenis), leaving room for the sticky nav.
export function scrollToTarget(target, { immediate = false } = {}) {
  let el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  // A pinned section is aimed at where its pin starts, not where it sits now.
  if (el.parentElement?.classList.contains('pin-spacer')) el = el.parentElement;
  const navH = document.querySelector('.nav-shell')?.offsetHeight ?? 0;
  if (lenis) {
    lenis.scrollTo(el, immediate ? { offset: -navH + 1, immediate: true } : { offset: -navH + 1, duration: 1.3 });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY - navH + 1;
    window.scrollTo({ top: y, behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' });
  }
}

export function onScroll(fn) {
  if (lenis) {
    lenis.on('scroll', fn);
    return () => lenis?.off('scroll', fn);
  }
  window.addEventListener('scroll', fn, { passive: true });
  return () => window.removeEventListener('scroll', fn);
}
