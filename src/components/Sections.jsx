import { useEffect, useRef } from 'react';
import { path, inspiration, references, footer, links } from '../content';
import { Postmark, StitchLine, Tape } from './Ephemera';
import { useStripMode, pinStrip, watchRow, setStitch, stampIn } from '../lib/strip';
import { ScrollTrigger, prefersReducedMotion } from '../lib/motion';
import { hangPrints } from '../lib/prints';

const TILTS = [-9, 6, -3];
// how each print hangs at rest, in degrees (the preview the user chose, 2026-12-29)
const HANG = [-3, 2.5, -1.5];

// The Path as a sideways strip (2026-12-27). On large screens the section pins and scrolling
// down slides the chapters across; elsewhere it is a row you swipe or step through.
// A dashed thread draws itself along the top as the strip moves, and each place's photos are hung on it
// as prints when it reaches them (lib/prints.js, 2026-12-29). Each postmark stamps in as its chapter
// arrives, and a chain-stitch line below fills to show how far along you are.
export function Path() {
  const strip = useStripMode();
  const section = useRef(null);
  const view = useRef(null);
  const track = useRef(null);
  const thread = useRef(null);
  const stitch = useRef(null);
  const ctl = useRef(null);
  const laidOut = useRef(false);

  useEffect(() => {
    const sec = section.current;
    const v = view.current;
    const t = track.current;
    const th = thread.current;
    // After a switch between strip and row (a window resized past the breakpoint), show all text at once.
    const relaid = laidOut.current;
    if (relaid) sec.querySelectorAll('.reveal:not(.in)').forEach((el) => el.classList.add('in'));
    laidOut.current = true;

    // The prints swing only in the pinned strip.
    const hang = hangPrints([...t.querySelectorAll('.print')], { swing: strip });
    if (relaid) hang.hangAll();

    // The thread runs from the first chapter to the end of the last one.
    let tLeft = 0;
    let tWidth = 1;
    const measure = () => {
      const chs = t.querySelectorAll('.chapter');
      if (!chs.length) return;
      const first = chs[0];
      const last = chs[chs.length - 1];
      tLeft = first.offsetLeft;
      tWidth = Math.max(1, last.offsetLeft + last.offsetWidth - tLeft);
      th.style.left = `${tLeft}px`;
      th.style.width = `${tWidth}px`;
      hang.measure();
    };
    const onMove = (left, max) => {
      setStitch(stitch.current, left, max);
      const drawn = Math.min(1, Math.max(0, (left + v.clientWidth * 0.72 - tLeft) / tWidth));
      th.style.setProperty('--draw', drawn.toFixed(4));
      hang.update(left, tLeft + drawn * tWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(t);

    let off;
    if (strip) {
      ctl.current = pinStrip({ section: sec, view: v, track: t, onMove, priority: 2 });
      off = () => ctl.current?.kill();
    } else {
      ctl.current = null;
      off = watchRow(v, onMove);
    }
    const unstamp = stampIn([...sec.querySelectorAll('.chapter-post:not(.stamped)')]);
    // Once the fonts are in, the chapters' widths change: measure again and let ScrollTrigger work out
    // the pinned lengths. A direct refresh, not a fake window resize, which also made the hero redraw
    // and stalled the name intro as it started on slow laptops (2026-12-30).
    let live = true;
    document.fonts?.ready.then(() => { if (!live) return; measure(); if (strip) ScrollTrigger.refresh(); });
    return () => { live = false; off(); unstamp(); ro.disconnect(); hang.dispose(); };
  }, [strip]);

  // Step through the row a panel at a time (row layout, screens with a mouse).
  const step = (dir) => {
    const v = view.current;
    const panel = track.current.querySelector('.chapter');
    const w = panel ? panel.offsetWidth + parseFloat(getComputedStyle(track.current).columnGap || '0') : v.clientWidth * 0.8;
    v.scrollBy({ left: dir * w, behavior: 'smooth' });
  };

  // Phones: the first time the row comes into view in a visit, it slides over and back once, so it
  // reads as something to swipe (chosen 2026-12-30, option D with the arrows above the row). Stops at
  // once if the person touches or scrolls the row first. Never with reduced motion.
  useEffect(() => {
    if (strip || prefersReducedMotion() || !window.matchMedia('(max-width: 760px)').matches) return;
    if (sessionStorage.getItem('mk-path-nudge')) return;
    const v = view.current;
    const t = track.current;
    let done = false;
    let anim = null;
    let timer = 0;
    const stop = () => { done = true; window.clearTimeout(timer); anim?.cancel(); };
    const onScroll = () => { if (v.scrollLeft > 4) stop(); };
    v.addEventListener('pointerdown', stop);
    v.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver(([e]) => {
      if (done || !e.isIntersecting || e.intersectionRatio < 0.6) return;
      done = true;
      io.disconnect();
      sessionStorage.setItem('mk-path-nudge', '1');
      timer = window.setTimeout(() => {
        anim = t.animate([
          { transform: 'translateX(0px)', easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
          { transform: 'translateX(-72px)', offset: 0.42, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          { transform: 'translateX(0px)' },
        ], { duration: 1300 });
      }, 450);
    }, { threshold: [0, 0.6, 1] });
    io.observe(v);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      anim?.cancel();
      v.removeEventListener('pointerdown', stop);
      v.removeEventListener('scroll', onScroll);
    };
  }, [strip]);

  const intro = (
    <div className="path-intro">
      <h2 className="section-title reveal rise" id="path-title">{path.title}</h2>
      <div className="path-intro-cols">
        <div>
          <p className="section-sub reveal">{path.sub}</p>
          <div className="scrolly-year reveal">{path.year}</div>
          <p className="scrolly-sub reveal">{path.intro}</p>
        </div>
        {strip && (
          <div className="mini-nav reveal">
            {path.chapters.map((ch) => (
              <div className="mn" key={ch.num}>
                <span className="lbl">{ch.mini}</span>
                <span className="yr">{ch.year}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section ref={section} className={`path weave ${strip ? 'is-strip' : 'is-row'}`} id="path" aria-labelledby="path-title">
      <div className="chain-stitch seam-top sew" aria-hidden="true" />
      {!strip && intro}
      {!strip && (
        // Phones: arrows above the photos, where the eye lands first (the ones under the row are off screen then)
        <div className="row-cue">
          <button className="arrow-btn" type="button" aria-label="Earlier chapter" onClick={() => step(-1)}>←</button>
          <button className="arrow-btn" type="button" aria-label="Later chapter" onClick={() => step(1)}>→</button>
        </div>
      )}
      <div className="strip-view" ref={view}>
        <div className="strip-track path-track" ref={track}>
          {strip && intro}
          <div className="path-thread" ref={thread} aria-hidden="true" />
          {path.chapters.map((ch, i) => (
            <article className="chapter" key={ch.num}>
              <Postmark {...ch.post} className={`chapter-post tilt-${i % 3}`} data-tilt={TILTS[i % 3]} />
              {ch.photos?.map((ph, k) => (
                <figure className={`print print-${k}`} key={ph.src} style={{ '--rot': `${HANG[(i + k) % 3]}deg` }}>
                  <span className="peg" aria-hidden="true" />
                  <img src={ph.src} alt={ph.alt} width="116" height="150" loading="lazy" decoding="async" />
                </figure>
              ))}
              <div className="chapter-text">
                <h3 className="reveal rise">{ch.title}</h3>
                <p className="org reveal">{ch.org}, {ch.place}</p>
                <p className="when reveal">{ch.when}</p>
                <p className="what reveal">
                  <span className="on-desk">{ch.what}</span>
                  <span className="on-phone">{ch.whatShort}</span>
                </p>
                <ChipRow chips={ch.chips} short={ch.chipsShort} />
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="strip-foot">
        <StitchLine ref={stitch} />
        {!strip && (
          <div className="row-arrows">
            <button className="arrow-btn" type="button" aria-label="Earlier chapter" onClick={() => step(-1)}>←</button>
            <button className="arrow-btn" type="button" aria-label="Later chapter" onClick={() => step(1)}>→</button>
          </div>
        )}
      </div>
    </section>
  );
}

// Women who inspire me, set as postage stamps: a section of its own after the Path (chosen 2026-12-30,
// layout A "stamp sheet": rows of four, the last row centred, every stamp in a row the same height).
export function Women() {
  return (
    <section className="women weave" id="inspiration" aria-labelledby="women-title">
      <div className="women-head">
        <h2 className="section-title reveal rise" id="women-title">{inspiration.title}</h2>
        <p className="women-sub reveal">{inspiration.sub}</p>
      </div>
      <ul className="stamps">
        {inspiration.people.map((p, i) => (
          <li className="reveal" key={p.name}>
            <div className={`stamp s-${p.color} st-${i % 4}`}>
              <div className="stamp-face">
                <h3 className="stamp-name">{p.name}</h3>
                <p className="stamp-role">{p.role}</p>
                <p className="stamp-bg">{p.background}</p>
                {p.line && <p className="stamp-line">{p.line}</p>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ChipRow({ chips, short }) {
  const row = (list) => list.map((c) => <span className="chip" key={c}>{c}</span>);
  if (!short) return <div className="chip-row reveal">{row(chips)}</div>;
  return (
    <>
      <div className="chip-row reveal on-desk">{row(chips)}</div>
      <div className="chip-row reveal on-phone">{row(short)}</div>
    </>
  );
}

// References (2026-12-28): four lines from LinkedIn recommendations, each on a strip of a typed letter
// taped to the linen. The person's name is the link (to the recommendations on LinkedIn, in a new tab),
// and it covers the whole strip, so the strip lifts a little on hover.
export function References() {
  return (
    <section className="refs weave" id="references" aria-labelledby="refs-title">
      <h2 className="section-title reveal rise" id="refs-title">{references.title}</h2>
      <ul className="letters">
        {references.people.map((p, i) => (
          <li className="reveal" key={p.name}>
            <div className={`letter lt-${i % 4} lc-${p.color}`}>
              <Tape />
              <div className="letter-paper">
                <blockquote className="letter-quote"><p>“{p.quote}”</p></blockquote>
                <p className="letter-from">
                  <a className="letter-name" href={references.link} target="_blank" rel="noopener noreferrer">
                    {p.name}<span className="sr-only"> on LinkedIn (opens in a new tab)</span>
                  </a>
                  <span className="letter-role">{p.role}</span>
                  <span className="letter-rel">{p.date}</span>
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <p className="refs-more reveal">
        <a href={references.link} target="_blank" rel="noopener noreferrer">{references.linkLabel}</a>
      </p>
    </section>
  );
}

export function Footer() {
  const elsewhere = [
    { label: 'LinkedIn', href: links.linkedin, external: true },
    { label: 'Read.cv', href: links.readcv, external: true },
    { label: 'Google Scholar', href: links.scholar, external: true },
    { label: 'Resume (PDF)', href: links.resume, download: true },
  ].filter((l) => l.href);
  const site = [
    { label: 'Selected work', href: '/#work' },
    { label: 'About', href: '/#path' },
    { label: 'Contact', href: '/#contact' },
    { label: 'Colophon', href: links.colophon },
  ].filter((l) => l.href);

  return (
    <div className="footer-wrap weave" id="contact">
      <div className="scallop-top" aria-hidden="true" />
      <footer className="footer">
        <div className="weave-dark" aria-hidden="true" />
        <div className="chain-stitch footer-chain sew" aria-hidden="true" />
        <div className="footer-inner">
          <div>
            <h2 className="reveal rise">{footer.title}</h2>
            <a className="email-btn reveal" href={`mailto:${links.email}`}>{links.email}</a>
          </div>
          <div className="footer-col reveal">
            <h3 className="h4">Elsewhere</h3>
            <ul>
              {elsewhere.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    {...(l.download ? { download: true } : {})}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col reveal">
            <h3 className="h4">Site</h3>
            <ul>
              {site.map((l) => (
                <li key={l.label}><a href={l.href}>{l.label}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-colophon">
          <span className="mark">Manasvi Kale<span>.</span></span>
          <span className="colophon-items">
            {footer.colophon.map((t) => <span key={t}>{t}</span>)}
          </span>
        </div>
      </footer>
    </div>
  );
}
