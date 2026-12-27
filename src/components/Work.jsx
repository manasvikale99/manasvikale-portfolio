import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { work } from '../content';
import { gsap, finePointer, prefersReducedMotion, onScroll } from '../lib/motion';
import { useStripMode, pinStrip, watchRow, setStitch } from '../lib/strip';
import { BinderClip, StitchLine, Tape } from './Ephemera';
import { openFolder } from '../lib/pageTransition';

// Case tiles tilt toward the cursor (guide §04): slight lift, inner content shifts for depth,
// and the tile springs back with an elastic wobble on leave.
function useTilt(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || prefersReducedMotion()) return;
    const inner = el.querySelector('.tile-inner');
    gsap.set(el, { transformPerspective: 1100 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    const ix = gsap.quickTo(inner, 'x', { duration: 0.5, ease: 'power3.out' });
    const iy = gsap.quickTo(inner, 'y', { duration: 0.5, ease: 'power3.out' });

    const enter = () => {
      gsap.killTweensOf(el, 'y,scale');
      gsap.to(el, { y: -6, scale: 1.015, duration: 0.4, ease: 'power3.out' });
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * 9);
      ry(px * 11);
      ix(-px * 10);
      iy(-py * 8);
    };
    const leave = () => {
      gsap.to(el, { rotationX: 0, rotationY: 0, y: 0, scale: 1, duration: 1.1, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      gsap.to(inner, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [ref]);
}

// The slot a real image from the project goes into, held by a binder clip or, where content.js
// says hold: 'tape', by masking tape. Until an image is supplied (artefact: null) it shows an empty sheet.
function Artefact({ artefact, hold = 'clip' }) {
  return (
    <div className={`artefact hold-${hold}`}>
      {hold === 'tape' ? <Tape /> : <BinderClip />}
      <div className="artefact-sheet">
        {artefact
          ? <img className={artefact.fit === 'contain' ? 'fit-contain' : undefined} src={artefact.src} alt={artefact.alt} loading="lazy" />
          : <span className="artefact-empty">Image from the project</span>}
      </div>
    </div>
  );
}

function CaseTile({ c }) {
  const ref = useRef(null);
  const navigate = useNavigate();
  useTilt(ref);
  const to = `/work/${c.slug}`;
  // The folder opens into the case page (a new tab or window opens it plainly).
  const open = (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openFolder(ref.current, to, navigate);
  };
  return (
    <Link ref={ref} className={`tile folder f-${c.color}`} to={to} onClick={open}>
      <span className="folder-tab">{c.year}</span>
      <div className="folder-body">
        <div className="tile-kraft" aria-hidden="true" />
        <div className="tile-inner">
          <div>
            <Artefact artefact={c.artefact} hold={c.hold} />
            <h3>{c.title}</h3>
            <p className="tile-desc">
              <span className="on-desk">{c.desc}</span>
              <span className="on-phone">{c.descShort}</span>
            </p>
          </div>
          <div>
            <div className="tile-meta">
              {c.meta.map((m) => <span key={m}>{m}</span>)}
            </div>
            <span className="tile-link">Read the case</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// Selected work (2026-12-27): on large screens the section pins and scrolling down carries the
// folders across, settling on each one; elsewhere it is a row you swipe or step through.
// A chain-stitch line below fills to show how far along you are.
export default function Work() {
  const strip = useStripMode();
  const section = useRef(null);
  const wrap = useRef(null);
  const scroller = useRef(null);
  const stitch = useRef(null);
  const ctl = useRef(null);
  const [index, setIndex] = useState(0);
  const count = work.cases.length;

  // Where the track sits when folder i is settled: centred, or as far as the track can go.
  const settleLefts = () => {
    const el = scroller.current;
    const view = wrap.current;
    const max = Math.max(0, el.scrollWidth - view.clientWidth);
    return [...el.querySelectorAll('.tile')].map((t) =>
      Math.min(max, Math.max(0, t.offsetLeft + t.offsetWidth / 2 - view.clientWidth / 2)));
  };
  const nearest = (left, lefts) => lefts.reduce((b, x, i) => (Math.abs(x - left) < Math.abs(lefts[b] - left) ? i : b), 0);

  useEffect(() => {
    const sec = section.current;
    const el = scroller.current;
    if (strip) {
      const onMove = (left, max) => {
        setStitch(stitch.current, left, max);
        setIndex(nearest(left, settleLefts()));
      };
      const c = pinStrip({ section: sec, view: wrap.current, track: el, onMove, factor: 1.4, priority: 1 });
      ctl.current = c;

      // When scrolling stops part-way, glide to the nearest folder.
      let timer;
      const settle = () => {
        const y = window.scrollY;
        if (y <= c.st.start + 2 || y >= c.st.end - 2) return;
        const lefts = settleLefts();
        const target = lefts[nearest(c.left(), lefts)];
        if (Math.abs(target - c.left()) > 3) c.scrollToLeft(target, { duration: 0.6 });
      };
      const off = onScroll(() => { clearTimeout(timer); timer = setTimeout(settle, 160); });

      // A folder reached with Tab is brought into view.
      const onFocus = (e) => {
        const t = e.target.closest('.tile');
        if (!t) return;
        const i = [...el.querySelectorAll('.tile')].indexOf(t);
        c.scrollToLeft(settleLefts()[i], { immediate: true });
      };
      el.addEventListener('focusin', onFocus);
      return () => { clearTimeout(timer); off(); el.removeEventListener('focusin', onFocus); c.kill(); ctl.current = null; };
    }

    const offRow = watchRow(el, (left, max) => {
      setStitch(stitch.current, left, max);
      const tiles = el.querySelectorAll('.tile');
      const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
      let best = 0, bd = Infinity;
      tiles.forEach((t, i) => {
        const d = Math.abs(t.offsetLeft - pad - left);
        if (d < bd) { bd = d; best = i; }
      });
      if (left >= max - 4) best = tiles.length - 1;
      setIndex(best);
    });
    return offRow;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strip]);

  const goTo = (i) => {
    const j = Math.max(0, Math.min(count - 1, i));
    if (strip && ctl.current) {
      ctl.current.scrollToLeft(settleLefts()[j]);
      return;
    }
    const el = scroller.current;
    const t = el.querySelectorAll('.tile')[j];
    if (!t) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    el.scrollTo({ left: t.offsetLeft - pad, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <section ref={section} className={`work weave ${strip ? 'is-strip' : 'is-row'}`} id="work" aria-labelledby="work-title">
      <div className="work-head">
        <div>
          <h2 className="section-title reveal rise" id="work-title">{work.title}</h2>
        </div>
        <div className="arrows">
          <button className="arrow-btn" type="button" aria-label="Previous case" onClick={() => goTo(index - 1)} disabled={index === 0}>←</button>
          <button className="arrow-btn" type="button" aria-label="Next case" onClick={() => goTo(index + 1)} disabled={index === count - 1}>→</button>
        </div>
      </div>

      <div className="scroller-wrap" ref={wrap}>
        <div className="scroller" ref={scroller}>
          {work.cases.map((c) => <CaseTile key={c.slug} c={c} />)}
        </div>
      </div>

      <div className="strip-foot work-foot">
        <StitchLine ref={stitch} />
      </div>
    </section>
  );
}
