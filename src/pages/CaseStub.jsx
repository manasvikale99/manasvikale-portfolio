import { Link, useParams } from 'react-router-dom';
import { work } from '../content';
import { Footer } from '../components/Sections';
import { useReveals } from '../lib/useReveals';

// PLACEHOLDER: the three case study pages are the next build step.
export default function CaseStub() {
  const { slug } = useParams();
  const c = work.cases.find((x) => x.slug === slug);
  useReveals([slug]);
  return (
    <main id="main" className="case-stub">
      <section className="path">
        <div className="section-tag reveal">{c ? c.num : 'Case study'}</div>
        <h1 className="section-title reveal rise">
          {c ? <>{c.title.text}<em>{c.title.em}</em>{c.title.after}</> : 'Case study not found.'}
        </h1>
        <p className="section-sub reveal">This case study page is being built.</p>
        <p className="reveal" style={{ marginTop: 32 }}>
          <Link className="btn" to="/#work">Back to selected work <span aria-hidden="true">→</span></Link>
        </p>
      </section>
      <Footer />
    </main>
  );
}
