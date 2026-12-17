import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { hero, links } from '../content';
import { gsap, prefersReducedMotion, finePointer, lockScroll, onScroll, scrollToTarget } from '../lib/motion';
import { DotPortrait, loadDots, depthAt, depthShiftX, depthShiftY, FIG_W } from './hero/dots';
import DownloadIcon from './DownloadIcon';

// Where each pointer line meets the figure, in figure units (620 × 826), from the approved sketch.
const ANCHORS = [
  { x: 160.5, y: 356.5 }, // Stanford HAI
  { x: 119.5, y: 484.5 }, // LSE
  { x: 543.5, y: 356.5 }, // University of Washington
  { x: 565.5, y: 484.5 }, // Venn Group
];

const DESKTOP_MQ = '(min-width: 1180px) and (min-height: 600px)';
const INTRO_KEY = 'mk-intro-seen';
const dotsPromise = typeof window !== 'undefined' ? loadDots('/assets/portrait-dots.png').catch(() => null) : null;

const inkColor = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--dots-ink').trim() || '#1C130F';
const isNight = () => document.documentElement.getAttribute('data-theme') === 'night';

export default function Hero() {
  // The intro plays once per browser session, never with reduced motion (decided in index.html before paint).
  const [playIntro] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('intro-pending'),
  );
  const [introDone, setIntroDone] = useState(!playIntro);

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const slotRef = useRef(null);
  const introRef = useRef(null);
  const state = useRef({
    portrait: null,
    formed: false,
    desktop: false,
    heroH: 0,
    shift: { x: 0, y: 0, tx: 0, ty: 0 },
    parallax: 0,
    raf: 0,
    lineLen: [0, 0, 0, 0],
    anchorDepth: ANCHORS.map(() => 0.5),
  });

  // Hide the hero copy before the first paint when the intro is going to play.
  useLayoutEffect(() => {
    if (!playIntro) return;
    const stage = stageRef.current;
    gsap.set(stage.querySelectorAll('.hero-fade'), { opacity: 0, y: 18 });
    gsap.set(stage.querySelectorAll('.cred-line'), { '--draw': 0 });
    gsap.set(stage.querySelectorAll('.cred-ring'), { '--ring': 0 });
  }, [playIntro]);

  useEffect(() => {
    const st = state.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const slot = slotRef.current;
    const rows = [...stage.querySelectorAll('.cred')];
    const lines = rows.map((r) => r.querySelector('.cred-line'));
    const ringEls = rows.map((r) => r.querySelector('.cred-ring'));
    const reduced = prefersReducedMotion();
    const mq = window.matchMedia(DESKTOP_MQ);
    let disposed = false;
    let tl = null;

    // ----- Layout: the desktop composition scales from the 1440 × 900 sketch -----
    function layout() {
      st.desktop = mq.matches;
      stage.classList.toggle('is-desktop', st.desktop);
      if (st.desktop) {
        const W = stage.clientWidth;
        const H = Math.max(620, Math.min(window.innerHeight, 1000));
        const ux = W / 1440, uy = H / 900, u = Math.min(ux, uy);
        const fx = 690 * ux - 310 * u;
        const fy = H - 800 * u;
        Object.assign(st, { heroH: H, u, fx, fy });
        stage.style.setProperty('--ux', `${ux}px`);
        stage.style.setProperty('--uy', `${uy}px`);
        stage.style.setProperty('--u', `${u}px`);
        stage.style.setProperty('--fx', `${fx}px`);
        stage.style.setProperty('--fy', `${fy}px`);
        stage.style.setProperty('--hero-h', `${H}px`);
      } else {
        ['--ux', '--uy', '--u', '--fx', '--fy', '--hero-h'].forEach((p) => stage.style.removeProperty(p));
      }
      const sr = stage.getBoundingClientRect();
      const fr = slot.getBoundingClientRect();
      const scale = fr.width / FIG_W;
      st.heroH = sr.height;
      st.lineLen = lines.map((l) => l.offsetWidth || 1);
      if (st.portrait) {
        st.portrait.resize(sr.width, sr.height);
        st.portrait.place(fr.left - sr.left, fr.top - sr.top, scale);
        if (st.formed) st.portrait.drawFormed(st.shift.x, st.shift.y);
      }
      st.scale = scale;
      updateLines();
    }

    // ----- Pointer lines stay attached to the figure as it moves -----
    function updateLines() {
      rows.forEach((row, i) => {
        const line = lines[i];
        if (!st.desktop) {
          line.style.removeProperty('--rot');
          line.style.removeProperty('--sx');
          ringEls[i].style.removeProperty('--dx');
          ringEls[i].style.removeProperty('--dy');
          return;
        }
        const d = st.anchorDepth[i];
        const dx = depthShiftX(st.shift.x, d, st.scale || 1);
        const dy = depthShiftY(st.shift.y, d, st.scale || 1) + st.parallax;
        const L = st.lineLen[i];
        const left = row.classList.contains('cred-left');
        const vx = left ? L + dx : L - dx;
        const rot = left ? Math.atan2(dy, vx) : Math.atan2(-dy, vx);
        line.style.setProperty('--rot', `${rot}rad`);
        line.style.setProperty('--sx', `${Math.hypot(vx, dy) / L}`);
        ringEls[i].style.setProperty('--dx', `${dx}px`);
        ringEls[i].style.setProperty('--dy', `${dy}px`);
      });
    }

    // ----- Depth effect: the portrait turns a little toward a nearby cursor (desktop only) -----
    function tick() {
      const s = st.shift;
      s.x += (s.tx - s.x) * 0.09;
      s.y += (s.ty - s.y) * 0.09;
      const settled = Math.abs(s.tx - s.x) < 0.002 && Math.abs(s.ty - s.y) < 0.002;
      if (settled) { s.x = s.tx; s.y = s.ty; }
      st.portrait?.drawFormed(s.x, s.y);
      updateLines();
      st.raf = settled ? 0 : requestAnimationFrame(tick);
    }
    const kick = () => { if (!st.raf) st.raf = requestAnimationFrame(tick); };

    function onPointer(e) {
      if (!st.formed || !st.desktop || !st.portrait) return;
      const r = slot.getBoundingClientRect();
      const visibleBottom = Math.min(r.bottom, stage.getBoundingClientRect().bottom);
      const near =
        e.clientX > r.left - 150 && e.clientX < r.right + 150 &&
        e.clientY > r.top - 150 && e.clientY < visibleBottom + 150;
      const s = st.shift;
      if (near) {
        const cx = r.left + r.width / 2, cy = r.top + Math.min(r.height, visibleBottom - r.top) / 2;
        s.tx = Math.max(-1, Math.min(1, (e.clientX - cx) / (r.width / 2 + 150)));
        s.ty = Math.max(-1, Math.min(1, (e.clientY - cy) / (r.height / 2 + 150)));
      } else {
        s.tx = 0; s.ty = 0;
      }
      kick();
    }
    const onLeave = () => { st.shift.tx = 0; st.shift.ty = 0; kick(); };

    // ----- Leaving the hero: the portrait rises a little slower than the page and fades -----
    function onPageScroll() {
      if (!st.desktop || reduced || !finePointer()) return;
      const y = window.scrollY;
      const h = st.heroH || 1;
      const yy = Math.min(y, h * 1.2);
      st.parallax = yy * 0.25;
      const o = Math.max(0, 1 - yy / (h * 0.8));
      canvas.style.transform = `translate3d(0, ${st.parallax}px, 0)`;
      canvas.style.opacity = o;
      // The pointer lines let go early, before the figure has drifted far from them.
      stage.style.setProperty('--fig-o', Math.max(0, 1 - yy / (h * 0.15)));
      updateLines();
    }

    function onTheme() {
      if (!st.portrait) return;
      st.portrait.ink = inkColor();
      st.portrait.setNight(isNight());
      if (st.formed) st.portrait.drawFormed(st.shift.x, st.shift.y);
    }

    const ro = new ResizeObserver(() => layout());
    ro.observe(stage);
    mq.addEventListener('change', layout);
    window.addEventListener('resize', layout);
    window.addEventListener('mk-theme', onTheme);
    if (finePointer() && !reduced) {
      window.addEventListener('pointermove', onPointer, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    const offScroll = onScroll(onPageScroll);
    layout();

    // ----- Intro: name holds, bands part, name flies to the logo, dots drift in, lines draw -----
    async function run() {
      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      const [dots] = await Promise.all([
        dotsPromise,
        playIntro ? Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]) : null,
      ]);
      if (disposed) return;

      if (dots) {
        st.portrait = new DotPortrait(canvas, dots);
        st.portrait.ink = inkColor();
        st.portrait.setNight(isNight());
        st.anchorDepth = ANCHORS.map((a) => depthAt(dots, a.x, a.y));
        layout();
      }

      if (!playIntro) {
        st.formed = true;
        st.portrait?.drawFormed();
        return;
      }

      try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* private mode */ }
      const intro = introRef.current;
      const name = intro.querySelector('.intro-name');
      const nameDot = name.querySelector('.dot');
      const logo = document.querySelector('.nav .logo');
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      const nr = name.getBoundingClientRect();
      const lr = logo.getBoundingClientRect();
      const nameSize = parseFloat(getComputedStyle(name).fontSize);
      const logoSize = parseFloat(getComputedStyle(logo).fontSize);
      const scale = logoSize / nameSize;
      const dx = lr.left - nr.left;
      const dy = lr.top + lr.height / 2 - (nr.top + nr.height / 2);
      const drift = { p: 0 };

      tl = gsap.timeline({
        onComplete: () => {
          gsap.set(stage.querySelectorAll('.hero-fade'), { clearProps: 'opacity,transform' });
          setIntroDone(true);
        },
      });
      tl.fromTo(name, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 0)
        .fromTo(intro.querySelectorAll('.intro-stitch'), { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: 'power2.out' }, 0.05)
        .to(intro.querySelectorAll('.intro-stitch'), { opacity: 0, duration: 0.2 }, 0.5)
        .to(intro.querySelector('.band-top'), { yPercent: -101, duration: 0.9, ease: 'power3.inOut' }, 0.5)
        .to(intro.querySelector('.band-bottom'), { yPercent: 101, duration: 0.9, ease: 'power3.inOut' }, 0.5)
        .to(name, { x: dx, y: dy, scale, letterSpacing: '-0.01em', duration: 0.9, ease: 'power3.inOut' }, 0.5)
        .to(nameDot, { color: accent, duration: 0.5 }, 0.8)
        .call(() => {
          document.documentElement.classList.remove('intro-pending');
          intro.style.visibility = 'hidden';
          lockScroll(false);
        }, null, 1.4)
        .to(stage.querySelectorAll('.hero-fade'), { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 1.1)
        .to(lines, { '--draw': 1, duration: 0.32, stagger: 0.1, ease: 'power2.out' }, 1.4)
        .to(ringEls, { '--ring': 1, duration: 0.22, stagger: 0.1, ease: 'back.out(2.2)' }, 1.62);
      if (st.portrait) {
        tl.to(drift, {
          p: 1, duration: 1.05, ease: 'none',
          onUpdate: () => st.portrait.drawDrift(drift.p),
          onComplete: () => { st.formed = true; st.portrait.drawFormed(st.shift.x, st.shift.y); },
        }, 0.55);
      }
    }

    if (playIntro) {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.scrollTo(0, 0);
      lockScroll(true);
    }
    run();

    return () => {
      disposed = true;
      tl?.kill();
      cancelAnimationFrame(st.raf);
      ro.disconnect();
      mq.removeEventListener('change', layout);
      window.removeEventListener('resize', layout);
      window.removeEventListener('mk-theme', onTheme);
      window.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      offScroll();
      if (playIntro && tl) {
        lockScroll(false);
        document.documentElement.classList.remove('intro-pending');
      }
    };
  }, [playIntro]);

  const goWork = (e) => {
    e.preventDefault();
    scrollToTarget('#work');
  };

  return (
    <section className="hero weave" id="top" aria-labelledby="hero-title">
      <div className="hero-stage" ref={stageRef}>
        <canvas className="hero-dots" ref={canvasRef} aria-hidden="true" />

        <h1 className="hero-title hero-fade" id="hero-title">
          <span className="ht-left">
            {hero.headLeft.before}<em>{hero.headLeft.em}</em>
          </span>{' '}
          <span className="ht-right">{hero.headRight}</span>
        </h1>

        <div className="hero-slot" ref={slotRef} role="img" aria-label="Portrait of Manasvi Kale, drawn in small dots" />

        <ul className="creds" aria-label="Background">
          {hero.credentials.map((c, i) => (
            <li
              key={c.label}
              className={`cred cred-${c.side}`}
              style={{ '--ax': ANCHORS[i].x, '--ay': ANCHORS[i].y }}
            >
              <div className="cred-text hero-fade">
                <span className="cred-label">{c.label}</span>
                <span className="cred-desc">{c.desc}</span>
              </div>
              <span className="cred-line" aria-hidden="true" />
              <span className="cred-ring" aria-hidden="true" />
            </li>
          ))}
        </ul>

        <div className="hero-cta-left">
          <p className="availability hero-fade"><span className="d" aria-hidden="true" />{hero.availability}</p>
          <a
            className="btn-outline hero-fade"
            href={links.resume ?? '#'}
            {...(links.resume ? { download: true } : { 'aria-disabled': 'true', onClick: (e) => e.preventDefault(), title: 'Résumé coming soon' })}
          >
            <DownloadIcon />Download resume (PDF)
          </a>
        </div>

        <a className="btn hero-cta-right hero-fade" href="#work" onClick={goWork}>
          See selected work <span aria-hidden="true">→</span>
        </a>
      </div>

      {playIntro && !introDone && (
        <div className="intro" ref={introRef} aria-hidden="true">
          <div className="intro-band band-top" />
          <div className="intro-band band-bottom" />
          <span className="intro-stitch l" />
          <span className="intro-stitch r" />
          <div className="intro-name">Manasvi Kale<span className="dot">.</span></div>
        </div>
      )}
    </section>
  );
}
