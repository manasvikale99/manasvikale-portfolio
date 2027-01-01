import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import Work from '../components/Work';
import { Path, Women, References, Footer } from '../components/Sections';
import { useReveals } from '../lib/useReveals';
import { scrollToTarget, ScrollTrigger } from '../lib/motion';
import { cameFromCase, fadeIn } from '../lib/pageTransition';

export default function Home() {
  const { hash } = useLocation();
  const main = useRef(null);
  useReveals();

  // Back from a case study, home fades in (0.35 s) and opens where you left it.
  useLayoutEffect(() => {
    if (cameFromCase()) fadeIn(main.current);
  }, []);

  // Arriving with a section in the address (e.g. /#work): glide there, or jump when back from a case.
  useEffect(() => {
    if (!hash) return;
    const immediate = cameFromCase();
    const go = () => scrollToTarget(hash, { immediate: true });
    const t = setTimeout(() => scrollToTarget(hash, { immediate }), immediate ? 0 : 60);
    // The pinned strips can change height once fonts and images settle; aim again after that.
    ScrollTrigger.addEventListener('refresh', go);
    const stop = setTimeout(() => ScrollTrigger.removeEventListener('refresh', go), 2500);
    return () => { clearTimeout(t); clearTimeout(stop); ScrollTrigger.removeEventListener('refresh', go); };
  }, [hash]);

  // In-page links like "/#path" use the same glide as the nav.
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest('a[href^="/#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      scrollToTarget(a.getAttribute('href').slice(1));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <main id="main" ref={main}>
      <Hero />
      <Path />
      <Work />
      {/* After the projects, before the reference letters (Manasvi's choice, 2027-01-01) */}
      <Women />
      <References />
      <Footer />
    </main>
  );
}
