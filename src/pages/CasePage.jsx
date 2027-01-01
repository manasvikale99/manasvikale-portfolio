import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { work } from '../content';
import { useReveals } from '../lib/useReveals';
import { onScroll, prefersReducedMotion } from '../lib/motion';
import { arrivedByFolder, fadeIn, leaveCase } from '../lib/pageTransition';
import { Tape } from '../components/Ephemera';

// A finding's tags as one plain line under its headline (2026-12-23): "High priority. Clarity, discoverability."
function tagLine(tags = []) {
  const pri = tags.filter((t) => /priority$/i.test(t));
  const themes = tags.filter((t) => !/priority$/i.test(t)).map((t, i) => (i ? t.toLowerCase() : t));
  return [...pri.map((t) => `${t}.`), themes.length ? `${themes.join(', ')}.` : ''].filter(Boolean).join(' ');
}

// Text in [square brackets] is still to be written by Manasvi: shown as a marked gap.
function Fill({ text }) {
  if (typeof text !== 'string') return text ?? null;
  return text.split(/(\[[^\]]+\])/).map((part, i) =>
    /^\[.*\]$/.test(part) ? <span key={i} className="fill">{part}</span> : part,
  );
}

const Paras = ({ paras = [] }) => paras.map((p, i) => <p key={i}><Fill text={p} /></p>);

function Quote({ q, callout = false }) {
  if (!q) return null;
  return (
    <figure className={`${callout ? 'quote-callout' : 'q-card'} reveal`}>
      <blockquote><Fill text={q.text} /></blockquote>
      {q.cite && <figcaption><Fill text={q.cite} /></figcaption>}
    </figure>
  );
}

// Stats count up once from 0 as the tile arrives, over 1.2 s with an ease-out
// (confirmed 2026-12-18). The digits on screen are hidden from screen readers,
// which get the real figure; the real figure is also what's in the page until the
// count starts. Reduced motion: the figure is simply shown.
function CountUp({ value, of, unit }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    // Only a plain number counts up; a range such as "10 to 18" is shown as written.
    const target = /^\d+(\.\d+)?$/.test(String(value)) ? parseFloat(value) : NaN;
    if (!el || !Number.isFinite(target) || prefersReducedMotion() || !('IntersectionObserver' in window)) return undefined;
    const dec = (String(value).split('.')[1] || '').length;
    let raf = 0;
    // Starts with the tile's fade-in (same trigger as the reveals), so the swap to 0 is never seen.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // Pin the number's right edge where the final figure ends, so the unit or "/5" after it stays
      // still while it counts (2026-12-30). Digits differ in width, so a passing figure can be wider
      // than the final one: right to left, it spills leftwards instead of pushing the unit along.
      el.style.width = `${el.getBoundingClientRect().width}px`;
      el.style.minWidth = '0';
      el.style.direction = 'rtl';
      const t0 = performance.now();
      el.textContent = (0).toFixed(dec);
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / 1200);
        el.textContent = (target * (1 - (1 - p) ** 3)).toFixed(dec);
        if (p < 1) raf = requestAnimationFrame(tick);
        else { el.style.width = ''; el.style.minWidth = ''; el.style.direction = ''; }
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.05, rootMargin: '0px 0px -6% 0px' });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.textContent = value; el.style.width = ''; el.style.minWidth = ''; el.style.direction = ''; };
  }, [value]);
  return (
    <>
      <span className="big" aria-hidden="true">
        <span ref={ref}>{value}</span>
        {unit && <span className="unit">{unit}</span>}
        {of && <span className="of">/{of}</span>}
      </span>
      <span className="sr-only">{value}{unit}{of ? ` of ${of}` : ''}</span>
    </>
  );
}

function StatTile({ stat }) {
  return (
    <div className="stat-tile tip reveal">
      {stat.tag && <p className="tag"><Fill text={stat.tag} /></p>}
      <p className="stat-fig"><CountUp value={stat.value} of={stat.of} unit={stat.unit} /></p>
      <p className="lab"><Fill text={stat.label} /></p>
      {stat.source && (
        <p className="src">Source: <a href={stat.source.href} target="_blank" rel="noopener noreferrer">{stat.source.text}</a></p>
      )}
    </div>
  );
}

// A figure from the project, taped to a sheet of paper.
function Figure({ s }) {
  return (
    <figure className="case-figure reveal">
      <Tape />
      <div className="case-figure-sheet">
        <img className={s.fit === 'contain' ? 'fit-contain' : undefined} src={s.src} alt={s.alt} loading="lazy" />
      </div>
      {s.caption && <figcaption><Fill text={s.caption} /></figcaption>}
    </figure>
  );
}

// A live mock-up in a sandboxed iframe, drawn at a fixed canvas size and scaled to fit its box.
// It runs only while on screen; with reduce motion on, a still frame shows instead.
function LiveLoop({ src, still, stillSmall, w, h, wSmall, label, sandbox, className }) {
  const box = useRef(null);
  const [live, setLive] = useState(false);
  const [still0] = useState(() => prefersReducedMotion());
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const size = () => {
      const cw = wSmall && window.matchMedia('(max-width: 760px)').matches ? wSmall : w;
      el.style.setProperty('--lw', `${cw}px`);
      el.style.setProperty('--lh', `${h}px`);
      el.style.setProperty('--ls', String(el.clientWidth / cw));
      el.style.aspectRatio = `${cw} / ${h}`;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    if (still0 || !('IntersectionObserver' in window)) return () => ro.disconnect();
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, [still0, w, h, wSmall]);
  return (
    <figure className={`live-loop ${className} reveal`} ref={box} role="img" aria-label={label}>
      <picture>
        {stillSmall && <source media="(max-width: 760px)" srcSet={stillSmall} />}
        <img className="loop-still" src={still} alt="" loading="lazy" />
      </picture>
      {live && <iframe src={src} title={label} aria-hidden="true" tabIndex={-1} sandbox={sandbox} />}
    </figure>
  );
}

// AuraFocus: the six AR mock-ups, live (confirmed 2026-12-18): 720 x 680 canvas, 560 wide on phones. They need scripts.
function ArLoop({ loop, label }) {
  return (
    <LiveLoop
      className="ar-loop" label={label} sandbox="allow-scripts"
      src={`/work/aurafocus/loop-${loop}.html`} w={720} wSmall={560} h={680}
      still={`/work/aurafocus/still-${loop}.jpg`} stillSmall={`/work/aurafocus/still-${loop}-s.jpg`}
    />
  );
}

// Legal tech: wireframes recreated from the study (2026-12-21): problem, then the fix, 9 s.
// CSS only, 380 x 760 canvas, so the sandbox allows no scripts at all.
function WireLoop({ loop, label }) {
  return (
    <LiveLoop
      className="wire-loop" label={label} sandbox=""
      src={`/work/legaltech/loop-${loop}.html`} w={380} h={760}
      still={`/work/legaltech/still-${loop}.png`}
    />
  );
}

// A silent video that plays on a loop only while on screen; with reduce motion on it waits
// on its poster frame, with controls to play it.
function LoopVideo({ v }) {
  const ref = useRef(null);
  const [rm] = useState(() => prefersReducedMotion());
  useEffect(() => {
    const el = ref.current;
    if (!el || rm || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [rm]);
  return (
    <figure className="loop-video reveal">
      <video ref={ref} src={v.src} poster={v.poster} muted loop playsInline preload={rm ? 'none' : 'metadata'} controls={rm} aria-label={v.label} />
      {v.caption && <figcaption><Fill text={v.caption} /></figcaption>}
    </figure>
  );
}

function Glance({ s }) {
  return (
    <section className="case-band case-glance" aria-label="At a glance">
      <div className="case-wrap">
        <dl className="glance-grid">
          {s.items.map((it) => (
            <div className="glance reveal" key={it.k}>
              <dt>{it.k}</dt>
              <dd><Fill text={it.v} /></dd>
            </div>
          ))}
        </dl>
        <Quote q={s.quote} callout />
      </div>
    </section>
  );
}

function Table({ t }) {
  return (
    <div className="table-wrap reveal">
      <table className="case-table">
        {t.caption && <caption><Fill text={t.caption} /></caption>}
        <thead>
          <tr>{t.cols.map((c) => <th scope="col" key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {t.rows.map((r) => (
            <tr key={r[0]}>
              <th scope="row">{r[0]}</th>
              {r.slice(1).map((v, i) => <td key={i}>{v}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SectionBody({ s }) {
  switch (s.kind) {
    case 'steps':
      return (
        <ol className="method-grid">
          {s.items.map((it, i) => (
            <li className="method-card reveal" key={i}>
              <h3><Fill text={it.title} /></h3>
              <p><Fill text={it.text} /></p>
              {it.learn && (
                <p className="learn"><span className="learn-k">What we learned</span> <Fill text={it.learn} /></p>
              )}
            </li>
          ))}
        </ol>
      );
    case 'list':
      return (
        <ol className="contribution-list">
          {s.items.map((it, i) => (
            <li className="contrib reveal" key={i}>
              <p className="ct">{it.title && <><strong><Fill text={it.title} /></strong> </>}<Fill text={it.text} /></p>
            </li>
          ))}
        </ol>
      );
    case 'cards':
      return (
        <div className={`refl-grid n-${s.items.length}`}>
          {s.items.map((it, i) => (
            <div className="refl reveal" key={i}>
              <h3><Fill text={it.title} /></h3>
              {it.text && <p><Fill text={it.text} /></p>}
              {it.list && (
                <ul className="refl-list">
                  {it.list.map((li, j) => <li key={j}><Fill text={li} /></li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      );
    case 'table':
      return <Table t={s.table} />;
    default:
      return null;
  }
}

// Before and after: what testing changed in the concept.
function Pivots({ p }) {
  return (
    <div className="pivots reveal">
      <p className="pivots-k"><Fill text={p.title} /></p>
      <ol>
        {p.items.map(([from, to]) => (
          <li key={from}>
            <span className="pv-from"><Fill text={from} /></span>
            <span className="pv-arr" aria-hidden="true">→</span>
            <span className="sr-only">became</span>
            <span className="pv-to"><Fill text={to} /></span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Finding → evidence → recommendation.
function Findings({ s }) {
  return s.items.map((f, i) => {
    // A finding with no loop or stat puts its Why box in the right-hand column.
    const whySide = Boolean(f.why && !f.loop && !f.stat);
    const why = f.why && (
      <div className={`rec why${whySide ? ' reveal' : ''}`}>
        <p className="rec-k">Why</p>
        <p><Fill text={f.why} /></p>
      </div>
    );
    const layout = f.loop ? ' has-loop' : whySide ? ' has-why' : f.stat ? '' : ' no-stat';
    return (
      <div className="finding-block" id={`${s.id}-f${i}`} key={i}>
        <div className={`finding${layout}`}>
          <div className="finding-text reveal">
            <h3><Fill text={f.title} /></h3>
            {f.tags && <p className="f-meta">{tagLine(f.tags)}</p>}
            <Paras paras={f.paras} />
            {f.loop && f.stat && <StatTile stat={{ tag: 'Evidence', ...f.stat }} />}
            {!whySide && why}
            {f.rec && (
              <div className="rec">
                <p className="rec-k">Recommendation</p>
                <p><Fill text={f.rec} /></p>
              </div>
            )}
          </div>
          {f.loop
            ? <WireLoop loop={f.loop.n} label={f.loop.label} />
            : f.stat ? <StatTile stat={{ tag: 'Evidence', ...f.stat }} /> : whySide && why}
        </div>
        <Quote q={f.quote} callout />
      </div>
    );
  });
}

// The four tasks, each wireframe pinned where people got stuck (2026-12-31); since 2027-01-01 they
// open the Findings section. Motion (confirmed 2026-12-31): the screens settle in 0.1 s apart, then
// each pin's dashed line draws out to its label, about 0.9 s in all, as it comes into view. Slide and fade only.
function Journey({ j }) {
  return (
    <figure className="journey reveal">
      <ol className="jr-steps">
        {j.steps.map((st, i) => (
          <li className={`jr-step${i % 2 ? ' low' : ''}`} key={st.task} style={{ '--px': st.pin[0], '--py': st.pin[1], '--i': i }}>
            <div className="jr-phone">
              <img src={st.img} alt={st.alt} width="656" height="1316" />
              <span className="jr-ring" aria-hidden="true" />
              <span className="jr-lead" aria-hidden="true" />
            </div>
            <p className="jr-note">
              <span className="jr-task">{st.task}</span>
              <span className="jr-text"><Fill text={st.note} /></span>
              {st.stat && <span className="jr-stat"><Fill text={st.stat} /></span>}
            </p>
          </li>
        ))}
      </ol>
      {j.caption && <figcaption className="jr-cap"><Fill text={j.caption} /></figcaption>}
    </figure>
  );
}

// The affinity wall recreated (2026-12-31): observations on sticky notes under the three themes,
// each finding pinned to its theme. As it scrolls through the window the notes start in task order,
// as the real wall was grouped, and slide into their theme columns (confirmed 2026-12-31). On
// 2027-01-01 Manasvi found it over too soon, so every note also starts 64 px lower and 28 px to one
// side, and the sort runs until the board reaches the top of the screen (about a third more scroll).
// They only translate, by whole pixels, and rest with no transform. Where the board is one column
// (tablets and phones) a note's slot would be a long way off, so the notes slide in 48 px from the
// side and 28 px from below instead.
// Reduced motion: the notes are simply in place.
function Wall({ w }) {
  const board = useRef(null);
  useEffect(() => {
    const el = board.current;
    if (!el || prefersReducedMotion()) return undefined;
    const notes = [...el.querySelectorAll('.sticky')];
    let offsets = notes.map(() => [0, 0]);
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.83)));
      const k = 1 - p * p * (3 - 2 * p);
      notes.forEach((n, i) => {
        const [dx, dy] = offsets[i];
        n.style.transform = k > 0 && (dx || dy) ? `translate3d(${Math.round(dx * k)}px, ${Math.round(dy * k)}px, 0)` : '';
      });
    };
    const measure = () => {
      notes.forEach((n) => { n.style.transform = ''; });
      if (window.matchMedia('(min-width: 1181px)').matches) {
        const rects = notes.map((n) => n.getBoundingClientRect());
        const byTask = notes.map((_, i) => i).sort((a, b) => Number(notes[a].dataset.task) - Number(notes[b].dataset.task) || a - b);
        offsets = notes.map(() => [0, 0]);
        byTask.forEach((ni, slot) => { offsets[ni] = [rects[slot].left - rects[ni].left + (ni % 2 ? 28 : -28), rects[slot].top - rects[ni].top + 64]; });
      } else {
        offsets = notes.map((_, i) => [(i % 2 ? 1 : -1) * 48, 28]);
      }
      update();
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    measure();
    const off = onScroll(queue);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { off(); ro.disconnect(); cancelAnimationFrame(raf); notes.forEach((n) => { n.style.transform = ''; }); };
  }, []);
  return (
    <figure className="wall reveal">
      <div className="wall-board paper" ref={board}>
        {w.themes.map((t) => (
          <div className={`wall-col wc-${t.color}`} key={t.name}>
            <h3 className="wall-theme">{t.name}</h3>
            {t.groups.map((g) => (
              <div className="wall-group" key={g.finding}>
                <p className="wall-card"><span className="pin" aria-hidden="true" /><Fill text={g.finding} /></p>
                <ul className="wall-notes">
                  {g.notes.map((n) => <li className="sticky" data-task={g.task} key={n}><Fill text={n} /></li>)}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
      {w.caption && <figcaption><Fill text={w.caption} /></figcaption>}
    </figure>
  );
}

// Further findings as blocks (2026-12-31): a wireframe crop pinned at the problem, the priority and
// whether the redesign built it, then the problem and the fix in a line each.
function MoreVisual({ m, sid }) {
  return (
    <div className="more-findings mv-wrap">
      <h3 className="mf-title reveal"><Fill text={m.title} /></h3>
      <ul className="mv-grid">
        {m.items.map((it, j) => {
          const level = ((it.tags || []).find((t) => /priority$/i.test(t)) || '').replace(/ priority$/i, '');
          return (
            <li className="mv paper reveal" id={`${sid}-m${j}`} key={it.title}>
              <div className="mv-shot">
                <img src={it.img} alt={it.alt} width="564" height="376" loading="lazy" />
                {(it.pins || []).map((p, k) => <span className="mv-ring" key={k} style={{ left: `${p[0]}%`, top: `${p[1]}%` }} aria-hidden="true" />)}
              </div>
              <h4><Fill text={it.title} /></h4>
              <p className="mv-ind">
                <span className={`mv-pri lv-${level.toLowerCase()}`}><i aria-hidden="true" />{level} priority</span>
                {typeof it.built === 'boolean' && (
                  <span className={`mv-built${it.built ? ' yes' : ''}`}>
                    {it.built
                      ? <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><path d="M2.5 7l3 3 5-6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      : <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><path d="M3 6.5h7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>}
                    {it.built ? 'Built in the redesign' : 'Not built'}
                  </span>
                )}
              </p>
              <p className="mv-prob"><Fill text={it.short ?? it.text} /></p>
              <p className="mv-fix"><span className="mv-k">Fix</span><Fill text={it.fixShort ?? it.rec} /></p>
              {it.lookShort && <p className="mv-fix"><span className="mv-k">Looking back</span><Fill text={it.lookShort} /></p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Each research insight, the design principle it led to, and that principle's mock-up.
function Insights({ s }) {
  return (
    <div className="insight-rows">
      {s.items.map((it, i) => (
        <article className={`ins-row${i % 2 ? ' flip' : ''}`} key={i} aria-labelledby={`${s.id}-p${i}`}>
          <div className="ins-text">
            {it.insight ? (
              <div className="ins-card tip reveal">
                <p className="ins-k">Insight</p>
                <h3><Fill text={it.insight.title} /></h3>
                <p><Fill text={it.insight.text} /></p>
                {it.insight.stat && (
                  <div className="ins-stat">
                    <p className="ins-fig"><CountUp value={it.insight.stat.value} unit={it.insight.stat.unit} /></p>
                    <p className="ins-lab"><Fill text={it.insight.stat.label} /></p>
                  </div>
                )}
              </div>
            ) : null}
            <div className="principle reveal">
              <p className="pr-k">From: <Fill text={it.insight ? it.insight.title : it.from} /></p>
              <h3 id={`${s.id}-p${i}`}><Fill text={it.principle.name} /></h3>
              <p><Fill text={it.principle.text} /></p>
            </div>
          </div>
          <ArLoop loop={it.principle.loop} label={it.principle.alt} />
        </article>
      ))}
    </div>
  );
}

// Further findings, one short entry each, under the main ones.
function MoreFindings({ m, sid }) {
  return (
    <div className="more-findings">
      <h3 className="mf-title reveal"><Fill text={m.title} /></h3>
      <ul className="mf-list">
        {m.items.map((it, j) => (
          <li className="mf reveal" id={`${sid}-m${j}`} key={it.title}>
            <h4><Fill text={it.title} /></h4>
            {it.tags && <p className="f-meta">{tagLine(it.tags)}</p>}
            <p><Fill text={it.text} /></p>
            <p className="mf-rec"><span className="rec-k">Recommendation</span><Fill text={it.rec} /></p>
            {it.lookback && <p className="mf-look"><span className="rec-k">Looking back</span><Fill text={it.lookback} /></p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Section({ s }) {
  if (s.kind === 'figure') {
    return <section className="case-band case-band-figure"><div className="case-wrap"><Figure s={s} /></div></section>;
  }
  if (s.kind === 'glance') return <Glance s={s} />;
  return (
    <section className={`case-band k-${s.kind ?? 'text'}${s.alternate ? ' alt' : ''}`} aria-labelledby={s.id}>
      <div className="case-wrap band-grid">
        <div className="band-body">
          <h2 className="band-title reveal rise" id={s.id}><Fill text={s.title} /></h2>
          {s.video ? (
            <div className="band-split">
              <div className="band-text reveal"><Paras paras={s.paras} /></div>
              <LoopVideo v={s.video} />
            </div>
          ) : s.paras && <div className="band-text reveal"><Paras paras={s.paras} /></div>}
          <SectionBody s={s} />
          {s.pivots && <Pivots p={s.pivots} />}
          {s.after && <div className="band-text after reveal"><Paras paras={s.after} /></div>}
          <Quote q={s.quote} />
        </div>
      </div>
      {s.stats && (
        <div className="case-wrap">
          <div className={`stat-row n-${s.stats.length}`}>
            {s.stats.map((st, i) => <StatTile stat={st} key={i} />)}
          </div>
        </div>
      )}
      {s.wall && <div className="case-wrap"><Wall w={s.wall} /></div>}
      {s.kind === 'findings' && (
        <div className="case-wrap">
          {s.journey && <Journey j={s.journey} />}
          <div className="finding-list"><Findings s={s} /></div>
          {s.more && (s.more.visual ? <MoreVisual m={s.more} sid={s.id} /> : <MoreFindings m={s.more} sid={s.id} />)}
        </div>
      )}
      {s.kind === 'insights' && <div className="case-wrap"><Insights s={s} /></div>}
    </section>
  );
}

// A stitch under the navigation fills left to right as you read (confirmed 2026-12-18).
function ReadProgress() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.setProperty('--p', p.toFixed(4));
    };
    update();
    const off = onScroll(update);
    window.addEventListener('resize', update);
    return () => { off(); window.removeEventListener('resize', update); };
  }, []);
  return <div ref={ref} className="read-progress" aria-hidden="true"><span /></div>;
}

export default function CasePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const main = useRef(null);
  const i = work.cases.findIndex((x) => x.slug === slug);
  const c = work.cases[i];
  const next = c ? work.cases[(i + 1) % work.cases.length] : null;
  useReveals([slug]);

  // The page, the nav and the overscroll take the case's colour.
  useLayoutEffect(() => {
    if (!c) return undefined;
    const root = document.documentElement;
    root.dataset.case = c.color;
    if (!arrivedByFolder()) fadeIn(main.current);
    return () => { delete root.dataset.case; };
  }, [c]);

  // The tab and bookmarks name the case; the home title comes back on leaving.
  useEffect(() => {
    if (!c) return undefined;
    const home = document.title;
    document.title = `${c.title} · Manasvi Kale`;
    return () => { document.title = home; };
  }, [c]);

  // Leaving by any link on the site: the case fades out first.
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.closest('.sheet')) return;
      const href = a.getAttribute('href');
      if (!href.startsWith('/') || href.startsWith('//')) return;
      e.preventDefault();
      e.stopPropagation();
      leaveCase(main.current, href, navigate);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [navigate]);

  if (!c) {
    return (
      <main id="main" ref={main} className="case-missing">
        <h1 className="section-title">Case study not found.</h1>
        <p><Link className="btn" to="/#work">Back to selected work</Link></p>
      </main>
    );
  }

  const page = c.page ?? { facts: [], sections: [] };
  return (
    <main id="main" ref={main} className={`case weave case-${c.color}`}>
      <ReadProgress />
      <header className="case-hero">
        <div className="case-wrap">
          <Link className="back" to="/#work">All case studies</Link>
          <h1 className="case-title">{c.title}</h1>
          <p className="case-lede"><Fill text={page.lede ?? c.desc} /></p>
          {page.note && <p className="case-note"><Fill text={page.note} /></p>}
          <dl className={`facts n-${page.facts.length}`}>
            {page.facts.map(([k, v, href]) => (
              <div className="fact" key={k}>
                <dt>{k}</dt>
                <dd>{href ? <a href={href} target="_blank" rel="noopener noreferrer"><Fill text={v} /></a> : <Fill text={v} />}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {page.sections.map((s, n) => <Section s={{ id: `${c.slug}-s${n}`, ...s }} key={n} />)}

      {next && (
        <div className="next-wrap">
          <div className="next-scallop" aria-hidden="true" />
          <Link className="next-study" to={`/work/${next.slug}`}>
            <span className="next-weave" aria-hidden="true" />
            <span className="next-inner">
              <span className="next-text">
                <span className="next-title">{next.title}</span>
                <span className="np">{next.descShort}</span>
              </span>
              <span className="next-btn">Read the next case</span>
            </span>
          </Link>
        </div>
      )}
    </main>
  );
}
