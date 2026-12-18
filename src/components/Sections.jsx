import { metaStrip, path, inspiration, footer, links } from '../content';

export function MetaStrip() {
  // PLACEHOLDER (open question): the availability line now also appears in the hero.
  return (
    <div className="meta-strip">
      {metaStrip.map((t) => (
        <span className="ms" key={t}><span className="d" aria-hidden="true" />{t}</span>
      ))}
    </div>
  );
}

const SWATCHES = ['blush', 'eucalyptus', 'cocoa', 'moss', 'sage', 'forest'];

export function Path() {
  return (
    <section className="path" id="path" aria-labelledby="path-title">
      <div className="path-head">
        <div className="section-tag reveal">{path.tag}</div>
        <div>
          <h2 className="section-title reveal rise" id="path-title">
            {path.title.text}<em>{path.title.em}</em>
          </h2>
          <p className="section-sub reveal">
            <span className="on-desk">{path.sub}</span>
            <span className="on-phone">{path.subShort}</span>
          </p>
        </div>
      </div>

      <div className="scrolly">
        <aside className="scrolly-sticky">
          <div className="scrolly-year reveal">{path.year}</div>
          <h3 className="scrolly-big reveal rise">
            {path.big.before}<em>{path.big.em}</em>{path.big.after}
          </h3>
          <h3 className="path-big reveal rise">
            {path.bigShort.before}<em>{path.bigShort.em}</em>
          </h3>
          <p className="scrolly-sub reveal">{path.intro}</p>
          <div className="chip-strip reveal" aria-hidden="true">
            {SWATCHES.map((c) => <span key={c} className={`sw c-${c}${c === 'forest' ? ' forest' : ''}`} />)}
          </div>
          <div className="mini-nav reveal">
            {path.chapters.map((ch) => (
              <div className="mn" key={ch.num}>
                <span className="num">{ch.num}</span>
                <span className="lbl">{ch.mini}</span>
                <span className="yr">{ch.year}</span>
              </div>
            ))}
          </div>
        </aside>

        <div className="chapters">
          {path.chapters.map((ch) => (
            <article className="chapter" key={ch.num}>
              <div className={`accent-bar c-${ch.color}`} aria-hidden="true" />
              <div className="chapter-body">
                <div className="num reveal">{ch.em ? <em>{ch.num}</em> : ch.num}</div>
                <div className="chapter-text">
                  <h3 className="reveal rise">{ch.title}</h3>
                  <p className="org reveal">{ch.org}<span className="sep">·</span>{ch.place}</p>
                  <p className="when reveal">{ch.when}</p>
                  <p className="what reveal">
                    <span className="on-desk">{ch.what}</span>
                    <span className="on-phone">{ch.whatShort}</span>
                  </p>
                  <ChipRow chips={ch.chips} short={ch.chipsShort} />
                </div>
              </div>
            </article>
          ))}
          <Inspiration />
        </div>
      </div>
    </section>
  );
}

// Closing panel of the Path: four women who came to tech from the humanities and social sciences.
function Inspiration() {
  return (
    <article className="inspiration" aria-labelledby="inspiration-title">
      <h3 className="inspiration-title reveal rise" id="inspiration-title">
        {inspiration.title.text}<em>{inspiration.title.em}</em>
      </h3>
      <p className="inspiration-sub reveal">{inspiration.sub}</p>
      <ul className="inspiration-grid">
        {inspiration.people.map((p) => (
          <li className="muse reveal" key={p.name}>
            <span className={`muse-sw c-${p.color}`} aria-hidden="true" />
            <h4 className="muse-name">{p.name}</h4>
            <p className="muse-role">{p.role}</p>
            <p className="muse-bg">{p.background}</p>
            {p.line && <p className="muse-line">{p.line}</p>}
          </li>
        ))}
      </ul>
    </article>
  );
}

function ChipRow({ chips, short }) {
  const row = (list) => list.map((c) => <span className="chip" key={c}><span className="d" aria-hidden="true" />{c}</span>);
  if (!short) return <div className="chip-row reveal">{row(chips)}</div>;
  return (
    <>
      <div className="chip-row reveal on-desk">{row(chips)}</div>
      <div className="chip-row reveal on-phone">{row(short)}</div>
    </>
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
    <div className="footer-wrap" id="contact">
      <div className="scallop-top" aria-hidden="true" />
      <footer className="footer">
        <div className="weave-dark" aria-hidden="true" />
        <div className="footer-inner">
          <div>
            <h2 className="reveal rise">{footer.title.text}<em>{footer.title.em}</em></h2>
            <a className="email-btn reveal" href={`mailto:${links.email}`}>{links.email} <span aria-hidden="true">→</span></a>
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
                    {l.label} <span className="arr" aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col reveal">
            <h3 className="h4">Site</h3>
            <ul>
              {site.map((l) => (
                <li key={l.label}><a href={l.href}>{l.label} <span className="arr" aria-hidden="true">→</span></a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-colophon">
          <span className="mark">Manasvi Kale<span>.</span></span>
          <span className="on-desk">{footer.colophon}</span>
          <span className="on-phone">{footer.colophonShort}</span>
        </div>
      </footer>
    </div>
  );
}
