import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { hero, links } from '../content';
import { gsap, prefersReducedMotion, finePointer, onScroll, scrollToTarget } from '../lib/motion';
import { DotPortrait, loadDots, depthAt, depthShiftX, depthShiftY, reachShift, FIG_W, DEPTH_ROOM } from './hero/dots';

// Where each label's line meets the figure, in figure units (620 × 826), from the approved sketch.
const ANCHORS = [
  { x: 160.5, y: 356.5 }, // Stanford HAI
  { x: 119.5, y: 484.5 }, // LSE
  { x: 543.5, y: 356.5 }, // University of Washington
  { x: 565.5, y: 484.5 }, // Venn Group
];

// "Lean and reach" and "sit back slightly" (chosen 2026-12-28); labels "floating at depth" (2026-12-27).
// The dots lean toward the cursor by depth and reach toward it close by (hero/dots.js).
const BACK = 6;              // px at full size: the linen and both headline lines move this far the other way
const LABEL_FLOAT = [1.15, 1.3, 1.2, 1.35]; // each label floats a little in front of its point, at its own depth

const DESKTOP_MQ = '(min-width: 1180px) and (min-height: 600px)';
const INTRO_KEY = 'mk-intro-seen';
const TILT_KEY = 'mk-tilt';
const dotsPromise = typeof window !== 'undefined' ? loadDots('/assets/portrait-dots.png').catch(() => null) : null;

const inkColor = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--dots-ink').trim() || '#1C130F';
const isNight = () => document.documentElement.getAttribute('data-theme') === 'night';
const clamp1 = (v) => Math.max(-1, Math.min(1, v));

// iPhone asks for permission before a page may read the tilt, and only from a tap.
const tiltNeedsAsking = () =>
  typeof window !== 'undefined' &&
  typeof window.DeviceOrientationEvent !== 'undefined' &&
  typeof window.DeviceOrientationEvent.requestPermission === 'function';

export default function Hero() {
  // The entry plays once per browser session, never with reduced motion (decided in index.html before paint).
  const [playIntro] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('intro-pending'),
  );
  const [tiltAsk, setTiltAsk] = useState(false);

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const slotRef = useRef(null);
  const linenRef = useRef(null);
  const startTiltRef = useRef(null);
  const state = useRef({
    portrait: null,
    ready: false,
    desktop: false,
    heroH: 0,
    scale: 1,
    shift: { x: 0, y: 0, tx: 0, ty: 0 },
    reach: { x: 0, y: 0, tx: 0, ty: 0, a: 0, ta: 0 }, // cursor in canvas px, and how present the reach is
    margin: 0,
    parallax: 0,
    raf: 0,
    lineLen: [0, 0, 0, 0],
    anchorDepth: ANCHORS.map(() => 0.5),
  });

  // Hide what the entry brings in before the first paint.
  useLayoutEffect(() => {
    if (!playIntro) return;
    const stage = stageRef.current;
    gsap.set(stage.querySelectorAll('.ht-in'), { opacity: 0 });
    gsap.set(slotRef.current, { opacity: 0, '--lift': 1 });
    gsap.set(stage.querySelectorAll('.hero-fade'), { opacity: 0, y: 18 });
    gsap.set(stage.querySelectorAll('.cred-line'), { '--draw': 0 });
    gsap.set(stage.querySelectorAll('.cred-ring'), { '--ring': 0 });
  }, [playIntro]);

  useEffect(() => {
    const st = state.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const slot = slotRef.current;
    const linen = linenRef.current;
    const htLeft = stage.querySelector('.ht-left');
    const htRight = stage.querySelector('.ht-right');
    const rows = [...stage.querySelectorAll('.cred')];
    const lines = rows.map((r) => r.querySelector('.cred-line'));
    const ringEls = rows.map((r) => r.querySelector('.cred-ring'));
    const reduced = prefersReducedMotion();
    const mq = window.matchMedia(DESKTOP_MQ);
    const coarse = window.matchMedia('(pointer: coarse)').matches;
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
        stage.style.setProperty('--ux', `${ux}px`);
        stage.style.setProperty('--uy', `${uy}px`);
        stage.style.setProperty('--u', `${u}px`);
        stage.style.setProperty('--fx', `${fx}px`);
        stage.style.setProperty('--fy', `${fy}px`);
        stage.style.setProperty('--hero-h', `${H}px`);
      } else {
        ['--ux', '--uy', '--u', '--fx', '--fy', '--hero-h'].forEach((p) => stage.style.removeProperty(p));
      }
      // offsetWidth/Height ignore transforms, so this is the figure's resting size
      const fw = slot.offsetWidth, fh = slot.offsetHeight;
      st.scale = fw / FIG_W;
      st.heroH = stage.offsetHeight;
      st.lineLen = lines.map((l) => l.offsetWidth || 1);
      // The dots' canvas covers the figure, with room round it for the lean and the reach
      const m = DEPTH_ROOM * st.scale + 2;
      st.margin = m;
      canvas.style.left = `${-m}px`;
      canvas.style.top = `${-m}px`;
      if (st.portrait) {
        st.portrait.resize(fw + 2 * m, fh + 2 * m);
        st.portrait.place(m, m, st.scale);
      }
      apply();
    }

    // ----- One frame: the dots lean and reach, the linen and headline sit back, the labels follow -----
    function apply() {
      const { x: sx, y: sy } = st.shift;
      const rc = st.reach;
      const k = st.scale;
      const back = `translate3d(${-sx * BACK * k}px, ${-sy * BACK * k}px, 0)`;
      htLeft.style.transform = back;
      htRight.style.transform = back;
      linen.style.transform = back;
      st.portrait?.drawFormed(sx, sy, rc.x, rc.y, rc.a);
      updateLabels();
    }

    // ----- Labels: each floats a little in front of its point on her, like an AR tag, and its line stays attached -----
    function updateLabels() {
      const { x: sx, y: sy } = st.shift;
      const rc = st.reach;
      const k = st.scale, m = st.margin;
      rows.forEach((row, i) => {
        const line = lines[i];
        if (!st.desktop) {
          row.style.removeProperty('transform');
          line.style.removeProperty('--rot');
          line.style.removeProperty('--sx');
          ringEls[i].style.removeProperty('--dx');
          ringEls[i].style.removeProperty('--dy');
          return;
        }
        const d = st.anchorDepth[i];
        // where the anchor's dot is drawn now: leaning, and reaching if the cursor is close
        const lx = depthShiftX(sx, d, k), ly = depthShiftY(sy, d, k);
        const [qx, qy] = reachShift(m + ANCHORS[i].x * k + lx, m + ANCHORS[i].y * k + ly, rc.x, rc.y, rc.a, k);
        const rdx = lx + qx, rdy = ly + qy + st.parallax;
        // the label leans with its point, a little more, as it floats in front of her
        const ldx = lx * LABEL_FLOAT[i], ldy = ly * LABEL_FLOAT[i];
        row.style.transform = `translate3d(${ldx}px, ${ldy}px, 0)`;
        // the ring and line, relative to the label
        const dx = rdx - ldx, dy = rdy - ldy;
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

    function tick() {
      const s = st.shift, rc = st.reach;
      s.x += (s.tx - s.x) * 0.08;
      s.y += (s.ty - s.y) * 0.08;
      // the reach follows the cursor quickly and springs back when it moves on or leaves
      rc.x += (rc.tx - rc.x) * 0.2;
      rc.y += (rc.ty - rc.y) * 0.2;
      rc.a += (rc.ta - rc.a) * 0.12;
      const settled =
        Math.abs(s.tx - s.x) < 0.002 && Math.abs(s.ty - s.y) < 0.002 &&
        Math.abs(rc.tx - rc.x) < 0.3 && Math.abs(rc.ty - rc.y) < 0.3 && Math.abs(rc.ta - rc.a) < 0.01;
      if (settled) { s.x = s.tx; s.y = s.ty; rc.x = rc.tx; rc.y = rc.ty; rc.a = rc.ta; }
      apply();
      st.raf = settled ? 0 : requestAnimationFrame(tick);
    }
    const kick = () => { if (!st.raf) st.raf = requestAnimationFrame(tick); };
    const aim = (tx, ty) => {
      const s = st.shift;
      if (Math.abs(tx - s.tx) < 0.004 && Math.abs(ty - s.ty) < 0.004) return;
      s.tx = tx; s.ty = ty;
      kick();
    };

    // ----- Cursor: anywhere in the hero she leans toward it, and the dots close to it reach for it;
    //       leaving the hero eases everything back -----
    function onPointer(e) {
      if (!st.ready) return;
      const r = stage.getBoundingClientRect();
      const rc = st.reach;
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        rc.ta = 0;
        aim(0, 0);
        kick();
        return;
      }
      const cx = r.left + slot.offsetLeft + slot.offsetWidth / 2;
      const cy = r.top + slot.offsetTop + Math.min(slot.offsetHeight, r.height - slot.offsetTop) * 0.4;
      const c = canvas.getBoundingClientRect();
      rc.tx = e.clientX - c.left;
      rc.ty = e.clientY - c.top;
      if (rc.a < 0.02) { rc.x = rc.tx; rc.y = rc.ty; } // arriving: start the reach where the cursor is
      rc.ta = 1;
      aim(clamp1((e.clientX - cx) / (r.width / 2)), clamp1((e.clientY - cy) / (r.height / 2)));
      kick();
    }
    const onLeave = () => { st.reach.ta = 0; aim(0, 0); kick(); };

    // ----- Phones: tilting the phone leans her the same way -----
    let beta0 = null;
    let tiltOn = false;
    let heroInView = true;
    let gotTilt = false;
    function onOrient(e) {
      if (e.gamma == null || e.beta == null) return;
      gotTilt = true;
      if (!st.ready) return;
      const angle = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      let gx = e.gamma, by = e.beta;
      if (angle === 90) { gx = e.beta; by = -e.gamma; }
      else if (angle === -90 || angle === 270) { gx = -e.beta; by = e.gamma; }
      if (beta0 === null) beta0 = by;
      beta0 += (by - beta0) * 0.01; // the resting angle follows slowly, so holding the phone differently re-centres her
      aim(clamp1(gx / 22), clamp1((by - beta0) / 22));
    }
    const listenTilt = (on) => {
      if (on) window.addEventListener('deviceorientation', onOrient);
      else { window.removeEventListener('deviceorientation', onOrient); aim(0, 0); }
    };
    function startTilt() {
      tiltOn = true;
      if (heroInView) listenTilt(true);
    }
    startTiltRef.current = async () => {
      setTiltAsk(false);
      try {
        const answer = await window.DeviceOrientationEvent.requestPermission();
        if (answer === 'granted') startTilt();
        else {
          try { localStorage.setItem(TILT_KEY, 'off'); } catch { /* private mode */ }
        }
      } catch { /* not allowed here */ }
    };
    const io = new IntersectionObserver(([en]) => {
      heroInView = en.isIntersecting;
      if (tiltOn) listenTilt(heroInView);
    });
    io.observe(stage);

    // ----- Leaving the hero: the portrait rises a little slower than the page and fades -----
    function onPageScroll() {
      if (!st.desktop || reduced || !finePointer()) return;
      const y = window.scrollY;
      const h = st.heroH || 1;
      const yy = Math.min(y, h * 1.2);
      st.parallax = yy * 0.25;
      slot.style.setProperty('--par', `${st.parallax}px`);
      slot.style.setProperty('--fig-fade', Math.max(0, 1 - yy / (h * 0.8)));
      // The pointer lines let go early, before the figure has drifted far from them.
      stage.style.setProperty('--fig-o', Math.max(0, 1 - yy / (h * 0.15)));
      updateLabels();
    }

    function onTheme() {
      if (!st.portrait) return;
      st.portrait.ink = inkColor();
      st.portrait.setNight(isNight());
      const rc = st.reach;
      st.portrait.drawFormed(st.shift.x, st.shift.y, rc.x, rc.y, rc.a);
    }

    const ro = new ResizeObserver(() => layout());
    ro.observe(stage);
    mq.addEventListener('change', layout);
    window.addEventListener('resize', layout);
    window.addEventListener('mk-theme', onTheme);
    if (!reduced && finePointer()) {
      window.addEventListener('pointermove', onPointer, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    // Android sends the tilt straight away. iPhone sends nothing until the visitor allows it, so the
    // "Tap to tilt" button appears only if no reading has come in after a second.
    let askTimer = 0;
    if (!reduced && coarse && 'DeviceOrientationEvent' in window) {
      startTilt();
      let declined = false;
      try { declined = localStorage.getItem(TILT_KEY) === 'off'; } catch { /* private mode */ }
      if (tiltNeedsAsking() && !declined) {
        askTimer = window.setTimeout(() => { if (!gotTilt && !disposed) setTiltAsk(true); }, 1000);
      }
    }
    const offScroll = onScroll(onPageScroll);
    layout();

    // ----- Entry: "The human" rises behind her hair, the dots settle in from slightly larger and lighter,
    //       then "in the loop." slides in beside her (about 1.2 s) -----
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
        st.ready = true;
        return;
      }

      try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* private mode */ }
      document.documentElement.classList.remove('intro-pending');
      const k = st.scale;
      tl = gsap.timeline({
        onComplete: () => {
          gsap.set(stage.querySelectorAll('.hero-fade, .ht-in'), { clearProps: 'opacity,transform' });
          gsap.set(slot, { clearProps: 'opacity' });
          st.ready = true;
        },
      });
      tl.fromTo(htLeft.querySelector('.ht-in'), { yPercent: 34, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0)
        .to(slot, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 0.1)
        .to(slot, { '--lift': 0, duration: 0.6, ease: 'power3.out' }, 0.1)
        .fromTo(htRight.querySelector('.ht-in'), { x: 70 * k, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, 0.55)
        .to(stage.querySelectorAll('.hero-fade'), { opacity: 1, y: 0, duration: 0.4, stagger: 0.03, ease: 'power2.out' }, 0.65)
        .to(lines, { '--draw': 1, duration: 0.25, stagger: 0.06, ease: 'power2.out' }, 0.8)
        .to(ringEls, { '--ring': 1, duration: 0.18, stagger: 0.05, ease: 'back.out(2.2)' }, 0.95);
    }
    run();

    return () => {
      disposed = true;
      window.clearTimeout(askTimer);
      tl?.kill();
      cancelAnimationFrame(st.raf);
      ro.disconnect();
      io.disconnect();
      mq.removeEventListener('change', layout);
      window.removeEventListener('resize', layout);
      window.removeEventListener('mk-theme', onTheme);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('deviceorientation', onOrient);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      offScroll();
      startTiltRef.current = null;
      if (playIntro) document.documentElement.classList.remove('intro-pending');
    };
  }, [playIntro]);

  const goWork = (e) => {
    e.preventDefault();
    scrollToTarget('#work');
  };

  return (
    <section className="hero weave" id="top" aria-labelledby="hero-title">
      {/* the linen, as its own layer so it can sit back as she turns */}
      <div className="hero-linen" ref={linenRef} aria-hidden="true" />
      <div className="hero-stage" ref={stageRef}>
        {/* "The human" stands behind her; "in the loop." crosses in front (chosen 2026-12-27) */}
        <h1 className="hero-title" id="hero-title">
          <span className="ht-left"><span className="ht-in">{hero.headLeft}</span></span>{' '}
          <span className="ht-right"><span className="ht-in">{hero.headRight}</span></span>
        </h1>

        <div className="hero-slot" ref={slotRef} role="img" aria-label="Portrait of Manasvi Kale, drawn in small dots">
          <canvas className="hero-dots" ref={canvasRef} aria-hidden="true" />
        </div>

        {tiltAsk && (
          <button type="button" className="tilt-ask" onClick={() => startTiltRef.current?.()}>
            Tap to tilt
          </button>
        )}

        <ul className="creds" aria-label="Background">
          {hero.credentials.map((c, i) => (
            <li
              key={c.label}
              className={`cred cred-${c.side}`}
              style={{ '--ax': ANCHORS[i].x, '--ay': ANCHORS[i].y }}
            >
              <div className="cred-text hero-fade">
                <span className="cred-label">
                  {c.labelLines ? c.labelLines.map((l, j) => <span key={l}>{j > 0 && <br className="desk-br" />}{j > 0 ? ' ' : ''}{l}</span>) : c.label}
                </span>
                <span className="cred-desc">{c.desc}</span>
              </div>
              <span className="cred-line" aria-hidden="true" />
              <span className="cred-ring" aria-hidden="true" />
            </li>
          ))}
        </ul>

        <div className="hero-cta-left">
          <p className="availability hero-fade">{hero.availability}</p>
          <a
            className="btn-outline hero-fade"
            href={links.resume ?? '#'}
            {...(links.resume ? { download: true } : { 'aria-disabled': 'true', onClick: (e) => e.preventDefault(), title: 'Résumé coming soon' })}
          >
            Download resume (PDF)
          </a>
        </div>

        <a className="btn hero-cta-right hero-fade" href="#work" onClick={goWork}>
          See selected work
        </a>
      </div>
    </section>
  );
}
