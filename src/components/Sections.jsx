import { path, inspiration, footer, links } from '../content';
import { Postmark } from './Ephemera';

export function Path() {
  return (
    <section className="path weave" id="path" aria-labelledby="path-title">
      <div className="chain-stitch seam-top" aria-hidden="true" />
      <div className="path-head">
        <h2 className="section-title reveal rise" id="path-title">{path.title}</h2>
        <p className="section-sub reveal">
          <span className="on-desk">{path.sub}</span>
          <span className="on-phone">{path.subShort}</span>
        </p>
      </div>

      <div className="scrolly">
        <aside className="scrolly-sticky">
          <div className="scrolly-year reveal">{path.year}</div>
          <h3 className="path-big reveal rise">{path.bigShort}</h3>
          <p className="scrolly-sub reveal">{path.intro}</p>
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
          {path.chapters.map((ch, i) => (
            <article className="chapter" key={ch.num}>
              <div className="thread" aria-hidden="true" />
              <Postmark {...ch.post} className={`chapter-post tilt-${i % 3}`} />
              <div className="chapter-body">
                <div className="num reveal">{ch.num}</div>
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

// Closing panel of the Path: four women who came to tech from the humanities and social sciences,
// set as postage stamps.
function Inspiration() {
  return (
    <article className="inspiration" aria-labelledby="inspiration-title">
      <h3 className="inspiration-title reveal rise" id="inspiration-title">{inspiration.title}</h3>
      <p className="inspiration-sub reveal">{inspiration.sub}</p>
      <ul className="stamps">
        {inspiration.people.map((p, i) => (
          <li className="reveal" key={p.name}>
            <div className={`stamp s-${p.color} st-${i % 4}`}>
              <div className="stamp-face">
                <h4 className="stamp-name">{p.name}</h4>
                <p className="stamp-role">{p.role}</p>
                <p className="stamp-bg">{p.background}</p>
                {p.line && <p className="stamp-line">{p.line}</p>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </article>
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
        <div className="chain-stitch footer-chain" aria-hidden="true" />
        <div className="footer-inner">
          <div>
            <h2 className="reveal rise">{footer.title}</h2>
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
