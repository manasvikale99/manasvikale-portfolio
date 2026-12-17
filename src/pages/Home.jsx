import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import Work from '../components/Work';
import { MetaStrip, Path, Footer } from '../components/Sections';
import { useReveals } from '../lib/useReveals';
import { scrollToTarget } from '../lib/motion';

export default function Home() {
  const { hash } = useLocation();
  useReveals();

  // Arriving with a section in the address (e.g. /#work from a case page): glide there.
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => scrollToTarget(hash), 60);
    return () => clearTimeout(t);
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
    <main id="main">
      <Hero />
      <MetaStrip />
      <Path />
      <Work />
      <Footer />
    </main>
  );
}
