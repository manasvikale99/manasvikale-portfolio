import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { work } from '../content';
import { gsap, finePointer, prefersReducedMotion, onScroll } from '../lib/motion';
import { useStripMode, pinStrip, watchRow, setStitch, contentWidth } from '../lib/strip';
import { StitchLine, Tape } from './Ephemera';
import { openFolder } from '../lib/pageTransition';

// Folders lift and tilt a little toward the cursor, then spring back on leave (guide §04).
// Changed 2026-12-28 so the text never blurs: no zoom, and the text never turns. The paper (tab, folder
// and taped image) tilts about the folder's centre as one sheet, while the text rises with the folder
// but stays flat, so it is always drawn crisp.
const TILT_X = 6; // degrees across the folder's height (3 up, 3 down)
const TILT_Y = 8; // degrees across its width
function useTilt(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || prefersReducedMotion()) return;
    const parts = [...el.querySelectorAll('.folder-tab, .tile-kraft, .artefact')];
    const turn = { rx: 0, ry: 0 };
    const render = () => {
      const t = turn.rx || turn.ry ? `perspective(1100px) rotateX(${turn.rx}deg) rotateY(${turn.ry}deg)` : '';
      parts.forEach((p) => { p.style.transform = t; });
    };
    // every part turns about the same point, the folder's centre, so they move together
    const centre = () => {
      const W = el.offsetWidth, H = el.offsetHeight;
      parts.forEach((p) => {
        let x = 0, y = 0;
        for (let n = p; n && n !== el; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
        p.style.transformOrigin = `${W / 2 - x}px ${H / 2 - y}px`;
      });
    };
    const rx = gsap.quickTo(turn, 'rx', { duration: 0.5, ease: 'power3.out', onUpdate: render });
    const ry = gsap.quickTo(turn, 'ry', { duration: 0.5, ease: 'power3.out', onUpdate: render });

    const enter = () => {
      centre();
      gsap.killTweensOf(el, 'y');
      gsap.to(el, { y: -6, duration: 0.4, ease: 'power3.out', snap: { y: 0.5 } });
    };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * TILT_X);
      ry(px * TILT_Y);
    };
    const leave = () => {
      gsap.to(turn, { rx: 0, ry: 0, duration: 1.1, ease: 'elastic.out(1, 0.45)', overwrite: 'auto', onUpdate: render });
      gsap.to(el, { y: 0, duration: 1.1, ease: 'elastic.out(1, 0.45)', overwrite: 'auto', snap: { y: 0.5 } });
    };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.killTweensOf(turn);
    };
  }, [ref]);
}

// The slot a real image from the project goes into, held on by two strips of masking tape (on every
// folder since 2026-12-28: the brass clips looked unnatural). Until an image is supplied it shows an empty sheet.
function Artefact({ artefact }) {
  return (
    <div className="artefact">
      <Tape />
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
            <Artefact artefact={c.artefact} />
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
    const max = Math.max(0, contentWidth(el) - view.clientWidth);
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
