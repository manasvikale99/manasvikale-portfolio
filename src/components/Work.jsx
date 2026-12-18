import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { work } from '../content';
import { gsap, finePointer, prefersReducedMotion } from '../lib/motion';
import { BinderClip, RubberStamp } from './Ephemera';
import { openFolder } from '../lib/pageTransition';

// Case tiles tilt toward the cursor (guide §04): slight lift, inner content shifts for depth,
// a glow follows the cursor, and the tile springs back with an elastic wobble on leave.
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
      el.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
      el.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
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

// The slot a real image from the project goes into, held by a binder clip.
// Until one is supplied (content.js, artefact: null) it shows an empty sheet.
function Artefact({ artefact }) {
  return (
    <div className="artefact">
      <BinderClip />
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
        <div className="tile-glow" aria-hidden="true" />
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
            <span className="tile-link">Read the case <span className="arr" aria-hidden="true">→</span></span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function ComingTile() {
  const ref = useRef(null);
  useTilt(ref);
  const c = work.coming;
  return (
    <div ref={ref} className={`tile folder coming f-${c.color}`} aria-label={`${c.title}, coming soon`}>
      <span className="folder-tab">Soon</span>
      <div className="folder-body">
        <div className="tile-kraft" aria-hidden="true" />
        <div className="tile-glow" aria-hidden="true" />
        <div className="tile-inner">
          <RubberStamp className="coming-stamp">{c.stamp}</RubberStamp>
          <h3>{c.title}</h3>
          <p className="coming-sub">{c.sub}</p>
        </div>
      </div>
    </div>
  );
}

export default function Work() {
  const scroller = useRef(null);
  const [index, setIndex] = useState(0);
  const count = work.cases.length + 1;

  useEffect(() => {
    const el = scroller.current;
    const onScroll = () => {
      const tiles = el.querySelectorAll('.tile');
      const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
      let best = 0, bd = Infinity;
      tiles.forEach((t, i) => {
        const d = Math.abs(t.offsetLeft - pad - el.scrollLeft);
        if (d < bd) { bd = d; best = i; }
      });
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) best = tiles.length - 1;
      setIndex(best);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const goTo = (i) => {
    const el = scroller.current;
    const t = el.querySelectorAll('.tile')[Math.max(0, Math.min(count - 1, i))];
    if (!t) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    el.scrollTo({ left: t.offsetLeft - pad, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <section className="work weave" id="work" aria-labelledby="work-title">
      <div className="work-head">
        <div>
          <h2 className="section-title reveal rise" id="work-title">{work.title}</h2>
          <p className="section-sub reveal">
            <span className="on-desk">{work.sub}</span>
            <span className="on-phone">{work.subShort}</span>
          </p>
        </div>
        <div className="arrows">
          <button className="arrow-btn" type="button" aria-label="Previous case" onClick={() => goTo(index - 1)} disabled={index === 0}>←</button>
          <button className="arrow-btn" type="button" aria-label="Next case" onClick={() => goTo(index + 1)} disabled={index === count - 1}>→</button>
        </div>
      </div>

      <div className="scroller-wrap">
        <div className="scroller" ref={scroller}>
          {work.cases.map((c) => <CaseTile key={c.slug} c={c} />)}
          <ComingTile />
        </div>
      </div>

      <div className="pagination" role="group" aria-label="Choose a case">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            className={i === index ? 'on' : ''}
            aria-label={`Case ${String(i + 1).padStart(2, '0')}`}
            aria-current={i === index ? 'true' : undefined}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </section>
  );
}
