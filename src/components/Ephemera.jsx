// Paper and textile details: postmarks, masking tape, a rubber stamp and the ink filter they share.
// All are drawn in SVG so they stay sharp and take their colour from the theme (currentColor).

let uid = 0;
const nextId = (p) => `${p}-${++uid}`;

// One hidden SVG with the "ink" filter: roughens edges and lets the paper show through in patches.
export function InkDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="11" result="patch" />
          <feColorMatrix in="patch" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.45" result="cover" />
          <feComposite in="rough" in2="cover" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

// A round postmark: city along the top, country along the bottom, month and year in the middle.
// Only the rings are inked unevenly; the words and dates are printed solid so they always read (2026-12-28).
export function Postmark({ city, country, date, className = '', ...rest }) {
  const top = nextId('pm-top');
  const bottom = nextId('pm-bottom');
  const [month, year] = date.split(' ');
  return (
    <svg className={`postmark ${className}`} viewBox="0 0 124 124" aria-hidden="true" focusable="false" {...rest}>
      <g filter="url(#ink)" fill="none" stroke="currentColor">
        <circle cx="62" cy="62" r="56" strokeWidth="2.6" />
        <circle cx="62" cy="62" r="35" strokeWidth="1.4" />
      </g>
      <g>
        <path id={top} d="M 18 62 A 44 44 0 0 1 106 62" fill="none" stroke="none" />
        <path id={bottom} d="M 13 62 A 49 49 0 0 0 111 62" fill="none" stroke="none" />
        <g fill="currentColor" stroke="none" fontFamily="var(--sans)" fontWeight="700" letterSpacing="2.2">
          <text fontSize="11.5"><textPath href={`#${top}`} startOffset="50%" textAnchor="middle">{city.toUpperCase()}</textPath></text>
          <text fontSize="9.5"><textPath href={`#${bottom}`} startOffset="50%" textAnchor="middle">{country.toUpperCase()}</textPath></text>
          <text x="62" y="56" fontSize="11" textAnchor="middle" letterSpacing="1.5">{month.toUpperCase()}</text>
          <text x="62" y="75" fontSize="17" textAnchor="middle" letterSpacing="0.5">{year}</text>
        </g>
      </g>
    </svg>
  );
}

// Two strips of kraft masking tape holding a sheet's top corners (every folder and case figure, 2026-12-28).
export function Tape() {
  return (
    <>
      <span className="tape tape-l" aria-hidden="true" />
      <span className="tape tape-r" aria-hidden="true" />
    </>
  );
}

// The chain-stitch progress line under a sideways strip: a faint stitch, with a darker one
// sewn over it up to the visitor's place (--p, 0 to 1). No counter (2026-12-27).
export function StitchLine({ ref }) {
  return (
    <div className="stitch-line" ref={ref} aria-hidden="true">
      <div className="chain-stitch stitch-base" />
      <div className="chain-stitch stitch-fill" />
    </div>
  );
}
