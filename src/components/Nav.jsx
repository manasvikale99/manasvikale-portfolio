import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { links } from '../content';
import { lockScroll, onScroll, scrollToTarget, getLenis, prefersReducedMotion } from '../lib/motion';
import { replayNameIntro } from '../lib/intro';

const ITEMS = [
  { id: 'work', label: 'Work', target: '#work' },
  { id: 'about', label: 'About', target: '#path' },
  { id: 'contact', label: 'Contact', target: '#contact' },
];

// Nothing is underlined while the visitor is still in the hero (confirmed 2026-12-18).
const TOP_ACTIVE = null;

export default function Nav({ theme, onToggleTheme }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onHome = pathname === '/';
  const [stuck, setStuck] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(onHome ? TOP_ACTIVE : 'work');
  const menuBtn = useRef(null);
  const sheetRef = useRef(null);

  // Frosted bar once the page has scrolled 24px; the underline follows the section you're in.
  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      setStuck(y > 24);
      if (!onHome) return;
      const mid = window.innerHeight * 0.45;
      const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
      let current = TOP_ACTIVE;
      for (const [id, sel] of [['about', '#path'], ['work', '#work'], ['contact', '#contact']]) {
        const el = document.querySelector(sel);
        if (el && el.getBoundingClientRect().top <= mid) current = id;
      }
      if (atBottom) current = 'contact';
      setActive(current);
    };
    update();
    const off = onScroll(update);
    window.addEventListener('resize', update);
    return () => { off(); window.removeEventListener('resize', update); };
  }, [onHome]);

  // Full-screen sheet on phones
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const first = sheetRef.current?.querySelector('a');
    first?.focus({ preventScroll: true });
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
      menuBtn.current?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 761px)');
    const close = () => mq.matches && setOpen(false);
    mq.addEventListener('change', close);
    return () => mq.removeEventListener('change', close);
  }, []);

  const go = (target) => (e) => {
    e.preventDefault();
    setOpen(false);
    if (onHome) {
      // let the sheet start closing before the glide
      requestAnimationFrame(() => scrollToTarget(target));
    } else {
      navigate(`/${target}`);
    }
  };

  // On the home page the logo replays the name intro (chosen 2026-12-29); elsewhere it just goes home.
  const goTop = (e) => {
    setOpen(false);
    if (!onHome) return;
    e.preventDefault();
    if (!prefersReducedMotion()) {
      replayNameIntro();
      return;
    }
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.3 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLabel = theme === 'day' ? 'Day' : 'Night';
  const toggleAria = theme === 'day' ? 'Switch to Night mode' : 'Switch to Day mode';

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className={`nav-shell${stuck ? ' is-stuck' : ''}${open ? ' sheet-open' : ''}`}>
        <nav className="nav" aria-label="Main">
          <Link className="logo" to="/" onClick={goTop}>Manasvi Kale<span className="dot">.</span></Link>
          <div className="nav-links">
            {ITEMS.map((it) => (
              <a
                key={it.id}
                className={`nav-link${active === it.id ? ' active' : ''}`}
                href={`/${it.target}`}
                onClick={go(it.target)}
                aria-current={active === it.id ? 'true' : undefined}
              >
                {it.label}
              </a>
            ))}
            <button className="toggle" type="button" onClick={onToggleTheme} aria-label={toggleAria}>
              <span className="sw" aria-hidden="true" />{toggleLabel}
            </button>
          </div>
          <div className="nav-right">
            <button className="toggle-m" type="button" onClick={onToggleTheme} aria-label={toggleAria}>
              <span className="sw" aria-hidden="true" />{toggleLabel}
            </button>
            <button
              ref={menuBtn}
              className="menu-btn"
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="menu-sheet"
              onClick={() => setOpen((o) => !o)}
            >
              <span className="ic" aria-hidden="true"><span /><span /><span /></span>
            </button>
          </div>
        </nav>
      </header>

      <div
        id="menu-sheet"
        ref={sheetRef}
        className={`sheet${open ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
      >
        <ul>
          {ITEMS.map((it) => (
            <li key={it.id}>
              <a className="sheet-link" href={`/${it.target}`} onClick={go(it.target)} tabIndex={open ? 0 : -1}>{it.label}</a>
            </li>
          ))}
        </ul>
        <div className="sheet-foot">
          <a href={`mailto:${links.email}`} tabIndex={open ? 0 : -1}>{links.email}</a>
          <span>Seattle, WA</span>
        </div>
      </div>
    </>
  );
}
