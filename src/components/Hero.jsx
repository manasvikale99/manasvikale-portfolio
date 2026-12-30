import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { hero, links } from '../content';
import { gsap, prefersReducedMotion, finePointer, onScroll, scrollToTarget } from '../lib/motion';
import { DotPortrait, loadDots, distanceField, FIG_W, FIG_H } from './hero/dots';
import CredMore from './hero/CredMore';
import { nameIntroGate } from '../lib/intro';

// Where each label's line meets the figure, in figure units (620 × 826). Every ring sits just inside
// her outline, and each line is long enough that its label stands about 75 units off her (2026-12-28);
// Stanford's is longer because her arm widens below its ring.
const ANCHORS = [
  { x: 153.5, y: 356.5, line: 98 }, // Stanford HAI
  { x: 119.5, y: 484.5 }, // LSE
  { x: 543.5, y: 356.5 }, // University of Washington
  { x: 565.5, y: 484.5 }, // Venn Group
];

// She moves as a whole (chosen 2026-12-28, replacing "lean and reach"): while the cursor is around her,
// within about 200 px of her outline, the portrait moves up to 12 px toward it (8 px until 2026-12-29,
// when the user asked for it a little more prominent). With the cursor on her, or far off, she glides
// back to rest. Her labels move with her; the headline and the linen stay still.
const MOVE = 12;   // px at full size, at most, toward the cursor
const TILT = 8;    // px at full size, at most, when a phone tilts (unchanged)
const ON = 4;      // figure units: nearer than this to one of her dots counts as on her
const RAMP = 40;   // the movement builds up over this distance off her outline
const NEAR = 120;  // full movement out to here
const ZONE = 200;  // and none beyond here
const smooth = (t) => t * t * (3 - 2 * t);

// Leaving the hero (chosen 2026-12-29): her dots shrink away from the top of her hair down, a soft
// band about a sixth of her height wide with a slightly uneven edge, while the two headline lines
// slide apart. Scrolling back up prints her in again.
const UNPRINT_BAND = 0.16;
const UNPRINT_END = 0.75;  // fully gone after this share of the hero's height
const PART = 110;          // each headline line slides this far, in figure units
// The four experiences come in newest first, clockwise around her: Stanford HAI, University of Washington,
// Venn Group, then London School of Economics and Political Science (chosen 2026-12-30). Indexes into
// hero.credentials.
const NEWEST_FIRST = [0, 2, 3, 1];
const hash01 = (i) => {
  let h = Math.imul(i + 1, 2654435761) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519) >>> 0;
  return (h & 4095) / 4095;
};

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

// Which side of a label's line she is on: on desktop the left labels reach to her on their right; on phones
// every ring sits on the left.
const herSide = (stage, row) => (stage.classList.contains('is-desktop') && row.classList.contains('cred-left') ? 'right' : 'left');
// A label's line, clipped away to nothing at her end; the entry opens it out from her.
const lineFromHer = (side) => (side === 'right' ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)');

// The desktop composition scales from the 1440 × 900 sketch. Returns whether it applies.
function placeStage(stage, mq) {
  const desktop = mq.matches;
  stage.classList.toggle('is-desktop', desktop);
  if (desktop) {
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
  return desktop;
}

export default function Hero() {
  // The entry plays once per browser session, never with reduced motion (decided in index.html before paint).
  const [playIntro] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('intro-pending'),
  );
  const [tiltAsk, setTiltAsk] = useState(false);
  const [openCred, setOpenCred] = useState(null); // which label's polaroid is open

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const slotRef = useRef(null);
  const startTiltRef = useRef(null);
  const state = useRef({
    portrait: null,
    ready: false,
    desktop: false,
    heroH: 0,
    scale: 1,
    field: null,                      // distance from her outline (hero/dots.js)
    shift: { x: 0, y: 0, tx: 0, ty: 0 }, // how far she has moved, in px
    ox: 0,                            // the same, in whole device pixels
    oy: 0,
    parallax: 0,
    raf: 0,
    lineLen: [0, 0, 0, 0],
    leave: -1,                        // the scroll share last drawn
  });

  // Lay the stage out before the first paint, so a return visit never shows a frame of the phone
  // layout before the desktop one (2026-12-30).
  useLayoutEffect(() => {
    placeStage(stageRef.current, window.matchMedia(DESKTOP_MQ));
  }, []);

  // Hide what the entry brings in before the first paint.
  useLayoutEffect(() => {
    if (!playIntro) return;
    const stage = stageRef.current;
    gsap.set(stage.querySelectorAll('.ht-in'), { opacity: 0 });
    gsap.set(slotRef.current, { opacity: 0, '--lift': 1 });
    gsap.set(stage.querySelectorAll('.hero-fade'), { opacity: 0, y: 18 });
    gsap.set(stage.querySelectorAll('.cred-logo, .cred-label, .cred-desc'), { opacity: 0 });
    stage.querySelectorAll('.cred').forEach((row) => {
      gsap.set(row.querySelector('.cred-line'), { clipPath: lineFromHer(herSide(stage, row)) });
    });
    gsap.set(stage.querySelectorAll('.cred-ring'), { '--ring': 0 });
  }, [playIntro]);

  useEffect(() => {
    const st = state.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const slot = slotRef.current;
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
      st.desktop = placeStage(stage, mq);
      // offsetWidth/Height ignore transforms, so this is the figure's resting size
      const fw = slot.offsetWidth, fh = slot.offsetHeight;
      st.scale = fw / FIG_W;
      st.heroH = stage.offsetHeight;
      st.lineLen = lines.map((l) => l.offsetWidth || 1);
      // The dots' canvas covers the figure, with a sliver round it for the dots on the edge
      const m = 2;
      canvas.style.left = `${-m}px`;
      canvas.style.top = `${-m}px`;
      if (st.portrait) {
        // drawn by onPageScroll below, and only if the size or place changed
        st.portrait.resize(fw + 2 * m, fh + 2 * m);
        st.portrait.place(m, m, st.scale);
      }
      apply();
      st.leave = -1;
      onPageScroll();
    }

    // ----- One frame: she and her labels move together, in whole device pixels so nothing blurs -----
    function apply() {
      const dpr = window.devicePixelRatio || 1;
      st.ox = Math.round(st.shift.x * dpr) / dpr;
      st.oy = Math.round(st.shift.y * dpr) / dpr;
      slot.style.setProperty('--mx', `${st.ox}px`);
      slot.style.setProperty('--my', `${st.oy}px`);
      updateLabels();
    }

    // ----- Labels: each moves with her, and its ring stays on its point as the page scroll lifts her away -----
    function updateLabels() {
      rows.forEach((row, i) => {
        const line = lines[i];
        if (!st.desktop) {
          row.style.removeProperty('transform');
          line.style.removeProperty('--rot');
          line.style.removeProperty('--sx');
          ringEls[i].style.removeProperty('--dy');
          return;
        }
        row.style.transform = `translate(${st.ox}px, ${st.oy}px)`;
        const dy = st.parallax;
        const L = st.lineLen[i];
        const rot = row.classList.contains('cred-left') ? Math.atan2(dy, L) : Math.atan2(-dy, L);
        line.style.setProperty('--rot', `${rot}rad`);
        line.style.setProperty('--sx', `${Math.hypot(L, dy) / L}`);
        ringEls[i].style.setProperty('--dy', `${dy}px`);
      });
    }

    function tick() {
      const s = st.shift;
      s.x += (s.tx - s.x) * 0.08;
      s.y += (s.ty - s.y) * 0.08;
      const settled = Math.abs(s.tx - s.x) < 0.05 && Math.abs(s.ty - s.y) < 0.05;
      if (settled) { s.x = s.tx; s.y = s.ty; }
      apply();
      st.raf = settled ? 0 : requestAnimationFrame(tick);
    }
    const kick = () => { if (!st.raf) st.raf = requestAnimationFrame(tick); };
    const aim = (tx, ty) => {
      const s = st.shift;
      if (Math.abs(tx - s.tx) < 0.02 && Math.abs(ty - s.ty) < 0.02) return;
      s.tx = tx; s.ty = ty;
      kick();
    };

    // ----- Cursor: around her she moves toward it; on her, or far off, she glides back -----
    function onPointer(e) {
      if (!st.ready || !st.field) return;
      const r = stage.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        aim(0, 0);
        return;
      }
      const k = st.scale;
      // the cursor in figure units, measured from where she rests
      const fx = (e.clientX - r.left - slot.offsetLeft) / k;
      const fy = (e.clientY - r.top - slot.offsetTop - st.parallax) / k;
      const d = st.field.at(fx, fy);
      let w = 0;
      if (d > ON && d < ZONE) {
        w = Math.min(1, (d - ON) / RAMP) * (d <= NEAR ? 1 : 1 - smooth((d - NEAR) / (ZONE - NEAR)));
      }
      const vx = fx - st.field.cx, vy = fy - st.field.cy, len = Math.hypot(vx, vy) || 1;
      aim((vx / len) * MOVE * k * w, (vy / len) * MOVE * k * w);
    }
    const onLeave = () => aim(0, 0);

    // ----- Phones: tilting the phone moves her the same way, as a whole -----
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
      aim(clamp1(gx / 22) * TILT * st.scale, clamp1((by - beta0) / 22) * TILT * st.scale);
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

    // ----- Leaving the hero: the portrait rises a little slower than the page and unprints from the top,
    //       and the headline lines part -----
    function onPageScroll() {
      const on = st.desktop && !reduced && finePointer();
      const y = on ? window.scrollY : 0;
      const h = st.heroH || 1;
      const yy = Math.min(y, h * 1.2);
      const s = Math.min(1, yy / (h * UNPRINT_END));
      if (on || st.leave !== 0) {
        st.parallax = yy * 0.25;
        slot.style.setProperty('--par', `${st.parallax}px`);
        // The pointer lines let go early, before the figure has drifted far from them.
        stage.style.setProperty('--fig-o', Math.max(0, 1 - yy / (h * 0.15)));
        if (s === 0) {
          htLeft.style.removeProperty('transform');
          htRight.style.removeProperty('transform');
        } else {
          const d = Math.round(PART * st.scale * s); // whole pixels, so the headline stays sharp
          htLeft.style.transform = `translate3d(${-d}px, 0, 0)`;
          htRight.style.transform = `translate3d(${d}px, 0, 0)`;
        }
        updateLabels();
      }
      if (s === st.leave) return;
      st.leave = s;
      // only the soft band's rows are drawn again (hero/dots.js), so this stays light on slow laptops
      st.portrait?.draw(s);
    }

    function onTheme() {
      if (!st.portrait) return;
      st.portrait.ink = inkColor();
      st.portrait.setNight(isNight());
      st.portrait.redraw(Math.max(0, st.leave));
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

    // ----- Entry (chosen 2026-12-30, "Close in"): the scroll exit played backwards. The two headline lines
    //       start apart and close in on her while her dots settle in from slightly larger and lighter. Then
    //       each experience is drawn out from her, newest first: the ring lands on her outline, the line runs
    //       out from it, the words slide out at its end, the logo comes last. About 2.3 s. -----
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
        st.field = distanceField(dots);
        const key = new Float32Array(dots.n);
        for (let i = 0; i < dots.n; i++) key[i] = dots.y[i] / FIG_H + (hash01(i) - 0.5) * 0.035;
        st.portrait.setUnprint(key, UNPRINT_BAND);
        layout();
      }

      if (!playIntro) {
        st.ready = true;
        return;
      }
      // On a first ever visit the name intro plays first; the entry starts once the name has passed.
      if (nameIntroGate) {
        await nameIntroGate;
        if (disposed) return;
      }

      try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* private mode */ }
      document.documentElement.classList.remove('intro-pending');
      // how far apart the lines start: the scroll exit's distance on desktop, a little on phones
      const d = st.desktop ? Math.round(PART * st.scale) : Math.round(Math.min(48, window.innerWidth * 0.1));
      tl = gsap.timeline({
        onComplete: () => {
          // back to plain, untransformed text, so everything rests sharp
          gsap.set(stage.querySelectorAll('.hero-fade, .ht-in, .cred-logo, .cred-label, .cred-desc'), { clearProps: 'opacity,transform' });
          gsap.set(lines, { clearProps: 'clipPath' });
          gsap.set(slot, { clearProps: 'opacity' });
          st.ready = true;
        },
      });
      tl.to(slot, { opacity: 1, duration: 0.9, ease: 'sine.out' }, 0.1)
        .to(slot, { '--lift': 0, duration: 1.05, ease: 'power2.out' }, 0.1)
        .fromTo(htLeft.querySelector('.ht-in'), { x: -d, opacity: 0 }, { x: 0, opacity: 1, duration: 1.25, ease: 'power3.out' }, 0)
        .fromTo(htRight.querySelector('.ht-in'), { x: d, opacity: 0 }, { x: 0, opacity: 1, duration: 1.25, ease: 'power3.out' }, 0.22);
      NEWEST_FIRST.forEach((i, j) => {
        const row = rows[i];
        const side = herSide(stage, row);
        const away = side === 'right' ? -1 : 1; // which way is away from her
        const words = [row.querySelector('.cred-label'), row.querySelector('.cred-desc')].filter(Boolean);
        const logo = row.querySelector('.cred-logo');
        const t = 0.95 + j * 0.13;
        tl.to(ringEls[i], { '--ring': 1, duration: 0.3, ease: 'back.out(1.8)' }, t)
          // a clip, not a change of pivot, so a scroll mid-entry cannot make the line jump
          .fromTo(lines[i], { clipPath: lineFromHer(side) }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45, ease: 'power2.inOut' }, t + 0.1)
          .fromTo(words, { opacity: 0, x: -away * 14 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out' }, t + 0.42);
        if (logo) tl.fromTo(logo, { opacity: 0, x: -away * 8 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' }, t + 0.56);
      });
      tl.to(stage.querySelectorAll('.hero-fade'), { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' }, 1.55);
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

  // An open polaroid closes on Esc (focus goes back to its label) or on a click anywhere else.
  useEffect(() => {
    if (openCred === null) return undefined;
    const row = stageRef.current.querySelectorAll('.cred')[openCred];
    const onDown = (e) => { if (!row.contains(e.target)) setOpenCred(null); };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpenCred(null);
      row.querySelector('.cred-open')?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [openCred]);

  const goWork = (e) => {
    e.preventDefault();
    scrollToTarget('#work');
  };

  return (
    <section className="hero weave" id="top" aria-labelledby="hero-title">
      {/* the linen, as its own layer behind the stage */}
      <div className="hero-linen" aria-hidden="true" />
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
              className={`cred cred-${c.side}${openCred === i ? ' is-open' : ''}`}
              style={{ '--ax': ANCHORS[i].x, '--ay': ANCHORS[i].y, '--line': ANCHORS[i].line ?? 84 }}
            >
              <div className="cred-text">
                <span className="cred-head">
                  {c.logo && (
                    <img className="cred-logo" src={c.logo.src} alt="" style={{ aspectRatio: c.logo.ratio, '--lh': c.logo.h }} />
                  )}
                  <span className="cred-label">
                    {c.more ? (
                      <button
                        type="button"
                        className="cred-open"
                        aria-expanded={openCred === i}
                        aria-controls={`cred-more-${i}`}
                        onClick={() => setOpenCred(openCred === i ? null : i)}
                      >
                        <CredLabel c={c} />
                      </button>
                    ) : <CredLabel c={c} />}
                  </span>
                </span>
                <span className="cred-desc">{c.desc}</span>
              </div>
              <span className="cred-line" aria-hidden="true" />
              <span className="cred-ring" aria-hidden="true" />
              {c.more && <CredMore id={`cred-more-${i}`} more={c.more} open={openCred === i} up={ANCHORS[i].y > 420} />}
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

// A label's name; on desktop the Stanford one breaks after the comma.
function CredLabel({ c }) {
  if (!c.labelLines) return c.label;
  return c.labelLines.map((l, j) => <span key={l}>{j > 0 && <br className="desk-br" />}{j > 0 ? ' ' : ''}{l}</span>);
}
