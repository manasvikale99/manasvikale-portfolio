// Paper and textile details: postmarks, a binder clip, masking tape, a rubber stamp and the ink filter they share.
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
export function Postmark({ city, country, date, className = '', ...rest }) {
  const top = nextId('pm-top');
  const bottom = nextId('pm-bottom');
  const [month, year] = date.split(' ');
  return (
    <svg className={`postmark ${className}`} viewBox="0 0 124 124" aria-hidden="true" focusable="false" {...rest}>
      <g filter="url(#ink)" fill="none" stroke="currentColor">
        <circle cx="62" cy="62" r="56" strokeWidth="2.6" />
        <circle cx="62" cy="62" r="35" strokeWidth="1.4" />
        <path id={top} d="M 18 62 A 44 44 0 0 1 106 62" stroke="none" />
        <path id={bottom} d="M 13 62 A 49 49 0 0 0 111 62" stroke="none" />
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

// A brass binder clip seen from the front, biting the sheet's top edge: the rolled spine sits above
// the paper, the jaw grips it, and the steel handles are folded down onto the paper. Redrawn 2026-12-27
// (the first one floated above the sheet with its handles up and no shadow, and looked pasted on).
export function BinderClip({ className = '' }) {
  const b = nextId('brass');
  const e = nextId('brass-edge');
  const w = nextId('wire');
  const sh = nextId('clip-shadow');
  return (
    <svg className={`binder-clip ${className}`} viewBox="0 0 100 82" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={b} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6E5527" />
          <stop offset="0.1" stopColor="#F4E2A8" />
          <stop offset="0.2" stopColor="#C9A45A" />
          <stop offset="0.55" stopColor="#9C7B3C" />
          <stop offset="0.9" stopColor="#7C6030" />
          <stop offset="1" stopColor="#E6CF8E" />
        </linearGradient>
        <linearGradient id={e} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.25" />
          <stop offset="0.18" stopColor="#000" stopOpacity="0" />
          <stop offset="0.82" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={w} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6F6A60" />
          <stop offset="0.4" stopColor="#F2EEE4" />
          <stop offset="0.6" stopColor="#C9C3B5" />
          <stop offset="1" stopColor="#5E594F" />
        </linearGradient>
        <filter id={sh} x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="1.6" /></filter>
      </defs>
      {/* the shadow the clip and its handles throw on the paper */}
      <path d="M10 24 L90 24 L87 50 L13 50 Z" fill="#2A1A08" opacity="0.38" transform="translate(2.5 4)" filter={`url(#${sh})`} />
      <path d="M24 16 L21.5 64 Q21.5 69 26.5 69 L32.5 69 Q37.5 69 37 64 L35 16 M65 16 L63 64 Q63 69 68 69 L74 69 Q79 69 78.5 64 L76 16" fill="none" stroke="#2A1A08" strokeWidth="2.6" opacity="0.3" transform="translate(2 3)" filter={`url(#${sh})`} />
      {/* body */}
      <path d="M5 13 Q5 7 11 7 L89 7 Q95 7 95 13 L90.5 48.5 Q90 51 87.5 51 L12.5 51 Q10 51 9.5 48.5 Z" fill={`url(#${b})`} />
      <path d="M5 13 Q5 7 11 7 L89 7 Q95 7 95 13 L90.5 48.5 Q90 51 87.5 51 L12.5 51 Q10 51 9.5 48.5 Z" fill={`url(#${e})`} />
      <path d="M7 17.5 L93 17.5" stroke="#4A3714" strokeOpacity="0.55" strokeWidth="1" />
      <path d="M10.5 49.6 L89.5 49.6" stroke="#FFF3CC" strokeOpacity="0.7" strokeWidth="0.9" />
      <rect x="21" y="10.5" width="17" height="5" rx="2.5" fill="#3B2B10" />
      <rect x="62" y="10.5" width="17" height="5" rx="2.5" fill="#3B2B10" />
      {/* steel handles, folded down */}
      <path d="M24 13 L21.5 64 Q21.5 69 26.5 69 L32.5 69 Q37.5 69 37 64 L35 13" fill="none" stroke={`url(#${w})`} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M65 13 L63 64 Q63 69 68 69 L74 69 Q79 69 78.5 64 L76 13" fill="none" stroke={`url(#${w})`} strokeWidth="2.6" strokeLinejoin="round" />
    </svg>
  );
}

// Two strips of kraft masking tape holding the sheet's top corners (the legal tech folder, 2026-12-27).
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
