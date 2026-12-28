import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/motion';
import { Tape } from '../Ephemera';

// The polaroid a hero label opens (chosen 2026-12-28): it slides out from the label in about 0.3 s,
// taped at a slight angle, with up to three photos fanned behind one another. Clicking the photo brings
// the next one to the front. The caption and links are written on the polaroid's bottom margin.
// Upper labels open it downward, lower ones upward, so it stays on the page; on phones it opens in place.
// Hero.jsx closes it on Esc, on a click elsewhere, or when another label opens.
export default function CredMore({ id, more, open, up }) {
  const ref = useRef(null);
  const [front, setFront] = useState(0);
  const was = useRef(false);
  const photos = (more.photos || []).slice(0, 3);
  const n = photos.length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const reduced = prefersReducedMotion();
    let tween;
    if (open) {
      el.hidden = false;
      if (!reduced) {
        tween = gsap.fromTo(el, { opacity: 0, y: up ? 14 : -14, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power3.out', clearProps: 'transform,opacity' });
      }
    } else if (was.current) {
      if (reduced) el.hidden = true;
      else {
        tween = gsap.to(el, {
          opacity: 0, y: up ? 8 : -8, scale: 0.97, duration: 0.2, ease: 'power2.in',
          onComplete: () => { el.hidden = true; gsap.set(el, { clearProps: 'transform,opacity' }); },
        });
      }
    }
    was.current = open;
    return () => tween?.kill();
  }, [open, up]);

  const links = more.links?.length > 0 && (
    <ul className="pola-links">
      {more.links.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label}<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
  // the caption and links are written on the front polaroid's bottom margin
  const foot = (more.caption || links) && (
    <figcaption>
      {more.caption && <span className="pola-caption">{more.caption}</span>}
      {links}
    </figcaption>
  );

  return (
    <div className={`cred-more ${up ? 'opens-up' : 'opens-down'}`} id={id} ref={ref} hidden>
      <div className="pola-stack">
        {n === 0 && <figure className="pola" style={{ '--k': 0 }}><Tape />{foot}</figure>}
        {photos.map((p, i) => {
          const k = (i - front + n) % n; // 0 = in front
          return (
            <figure className="pola" key={p.src} style={{ '--k': k, zIndex: n - k }} aria-hidden={k !== 0 || undefined}>
              {k === 0 && <Tape />}
              {n > 1 && k === 0 ? (
                <button type="button" className="pola-next" onClick={() => setFront((front + 1) % n)} aria-label={`${p.alt}. Show the next photo (${front + 1} of ${n})`}>
                  <img src={p.src} alt="" />
                </button>
              ) : (
                <img src={p.src} alt={k === 0 ? p.alt : ''} />
              )}
              {k === 0 && foot}
            </figure>
          );
        })}
      </div>
    </div>
  );
}
