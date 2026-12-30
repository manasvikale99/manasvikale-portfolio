import { useLayoutEffect, useRef } from 'react';
import { gsap, lockScroll, getLenis } from '../lib/motion';
import { nameIntroGate, releaseHero, NAME_INTRO_EVENT } from '../lib/intro';

// The name intro (chosen 2026-12-29, option B of three previews): on the first visit to the home page in a
// browser session, and again when the logo is clicked on the home page. About 3 s, no skip (the user's choice).
//   - the letters of "Manasvi Kale." rise one by one across the bottom of the screen (0.85 s each, 45 ms apart)
//   - a short hold, then the green lifts like a blind (1 s); the name is cream on the green and ink on
//     the linen, so it changes colour exactly where the edge passes
//   - at the same moment the name shrinks into the logo's place in the top bar (0.9 s), and the real logo
//     takes over (2026-12-29: it used to wait 0.15 s and glide in more slowly, which read as a lag)
// On a first visit the hero's entry starts once the name has passed it; on a replay the hero is shown as it is.
// A logo click first lowers the blind (0.6 s) and returns to the top under it.
const NAME = 'Manasvi Kale';
const SEEN_KEY = 'mk-name-intro';

function Letters() {
  return (
    <span className="ni-line">
      {[...NAME].map((c, i) => <span className="ni-ch" key={i}>{c === ' ' ? '\u00a0' : c}</span>)}
      <span className="ni-ch dot">.</span>
    </span>
  );
}

const fontsReady = () => Promise.race([
  Promise.all([
    document.fonts?.ready,
    document.fonts?.load('500 100px Gambetta'),
    document.fonts?.load('500 100px Fraunces'),
  ]).catch(() => null),
  new Promise((r) => setTimeout(r, 1500)),
]);

// The page sets itself up once the fonts are in (the portrait, the strips' lengths). Wait for that to
// finish so the letters don't stall as they start (2026-12-30: up to 0.2 s on a slow laptop).
const quiet = () => new Promise((r) => {
  const go = () => requestAnimationFrame(() => r());
  if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 400 });
  else setTimeout(go, 80);
});

export default function NameIntro() {
  const ref = useRef(null);
  const running = useRef(false);
  const tlRef = useRef(null);
  const refitOff = useRef(null);

  useLayoutEffect(() => {
    const root = ref.current;
    const html = document.documentElement;
    const cover = root.querySelector('.ni-cover');
    const names = [...root.querySelectorAll('.ni-name')];
    const main = root.querySelector('.ni-name.on-cover');
    let disposed = false;

    async function play(first) {
      if (running.current) return;
      running.current = true;
      root.hidden = false;
      html.classList.add('intro-on');
      lockScroll(true);
      gsap.set(names, { opacity: 0 });

      if (first) {
        try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* storage blocked */ }
        gsap.set(cover, { clipPath: 'inset(0% 0% 0% 0%)' });
      } else {
        // the blind comes down over the page, and the page goes back to the top under it
        gsap.set(cover, { clipPath: 'inset(0% 0% 100% 0%)' });
        await gsap.to(cover, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power3.inOut' });
        if (disposed) return;
        lockScroll(true);
        getLenis()?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
      }

      await fontsReady();
      await quiet();
      if (disposed) return;

      // Fit the name to the width, inside the page margins; a second pass because some serifs
      // change their letter widths with size.
      const W = window.innerWidth, H = window.innerHeight;
      const m = Math.max(20, (Math.min(W, 1440) * 80) / 1440);
      const setSize = (px) => names.forEach((n) => { n.style.fontSize = `${px}px`; });
      let fs = 100, fitW = 0;
      const fit = () => {
        setSize(100);
        fs = ((W - 2 * m) / main.offsetWidth) * 100;
        setSize(fs);
        fs *= (W - 2 * m) / main.offsetWidth;
        fs = Math.min(fs, (H * 0.4) / 1.25);
        setSize(fs);
        fitW = main.offsetWidth;
        gsap.set(names, { x: m, y: H - main.offsetHeight - m * 0.45 });
      };
      fit();
      // On a slow connection the logo font can arrive after this (2026-12-29) and change the name's
      // width: fit it again the moment that happens (before the frame is drawn), until it leaves for
      // the logo, so it never runs off the edge.
      let flying = false;
      const ro = new ResizeObserver(() => {
        if (!flying && !disposed && Math.abs(main.offsetWidth - fitW) > 1) fit();
      });
      ro.observe(main);
      const stopRefit = () => { flying = true; ro.disconnect(); };
      refitOff.current = stopRefit;

      // where the logo is, measured as the name sets off
      const logoEl = document.querySelector('.nav .logo');
      const logoBox = () => logoEl.getBoundingClientRect();

      const tl = gsap.timeline({
        onComplete: () => {
          running.current = false;
          html.classList.remove('intro-on');
          lockScroll(false);
          root.hidden = true;
          gsap.set(names, { clearProps: 'transform' });
        },
      });
      tlRef.current = tl;
      gsap.set(names, { scale: 1, opacity: 1 });
      names.forEach((n) => {
        const chs = n.querySelectorAll('.ni-ch');
        gsap.set(chs, { yPercent: 108 });
        tl.to(chs, { yPercent: 0, duration: 0.85, ease: 'power3.out', stagger: 0.045 }, 0.15);
      });
      tl.add('go', '+=0.3')
        .call(() => { stopRefit(); html.classList.remove('name-intro'); }, null, 'go')
        .to(cover, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.0, ease: 'power3.inOut' }, 'go')
        .to(names, {
          x: () => logoBox().left,
          y: () => logoBox().top,
          scale: () => parseFloat(getComputedStyle(logoEl).fontSize) / fs,
          duration: 0.9, ease: 'power2.inOut',
        }, 'go');
      if (first) tl.call(releaseHero, null, 'go+=0.55');
    }

    if (nameIntroGate) play(true);
    const onReplay = () => play(false);
    window.addEventListener(NAME_INTRO_EVENT, onReplay);
    return () => {
      disposed = true;
      window.removeEventListener(NAME_INTRO_EVENT, onReplay);
      tlRef.current?.kill();
      refitOff.current?.();
      if (running.current) {
        running.current = false;
        html.classList.remove('intro-on', 'name-intro');
        lockScroll(false);
        releaseHero();
      }
    };
  }, []);

  return (
    <div className="name-intro-layer" ref={ref} aria-hidden="true" hidden={!nameIntroGate}>
      <div className="ni-name ink"><Letters /></div>
      <div className="ni-cover">
        <div className="ni-name on-cover"><Letters /></div>
      </div>
    </div>
  );
}
