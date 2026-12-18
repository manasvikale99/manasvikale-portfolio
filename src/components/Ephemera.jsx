// Paper and textile details: postmarks, a binder clip, a rubber stamp and the ink filter they share.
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
export function Postmark({ city, country, date, className = '' }) {
  const top = nextId('pm-top');
  const bottom = nextId('pm-bottom');
  const [month, year] = date.split(' ');
  return (
    <svg className={`postmark ${className}`} viewBox="0 0 124 124" aria-hidden="true" focusable="false">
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

// A rubber stamp with a double border, e.g. "Coming soon".
export function RubberStamp({ children, className = '' }) {
  return (
    <span className={`rubber-stamp ${className}`}>
      <svg viewBox="0 0 220 64" aria-hidden="true" focusable="false">
        <g filter="url(#ink)" fill="none" stroke="currentColor">
          <rect x="3" y="3" width="214" height="58" rx="5" strokeWidth="3" />
          <rect x="9" y="9" width="202" height="46" rx="3" strokeWidth="1.2" />
          <text x="110" y="41" fill="currentColor" stroke="none" fontFamily="var(--sans)" fontWeight="700" fontSize="21" letterSpacing="3" textAnchor="middle">
            {String(children).toUpperCase()}
          </text>
        </g>
      </svg>
      <span className="sr-only">{children}</span>
    </span>
  );
}

// A brass binder clip seen from the front, its two wire handles folded up.
export function BinderClip({ className = '' }) {
  const g = nextId('brass');
  const w = nextId('wire');
  return (
    <svg className={`binder-clip ${className}`} viewBox="0 0 100 96" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E3CF98" />
          <stop offset="0.22" stopColor="#C2A465" />
          <stop offset="0.6" stopColor="#8F7442" />
          <stop offset="0.86" stopColor="#7A6237" />
          <stop offset="1" stopColor="#A88E58" />
        </linearGradient>
        <linearGradient id={w} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7E7258" />
          <stop offset="0.45" stopColor="#E2D9C0" />
          <stop offset="1" stopColor="#746850" />
        </linearGradient>
      </defs>
      {/* wire handles, folded up */}
      <path d="M20 46 L15.5 11 Q15 4.5 21.5 4.5 L31.5 4.5 Q38 4.5 37.5 11 L33 46" fill="none" stroke={`url(#${w})`} strokeWidth="3" strokeLinejoin="round" />
      <path d="M67 46 L62.5 11 Q62 4.5 68.5 4.5 L78.5 4.5 Q85 4.5 84.5 11 L80 46" fill="none" stroke={`url(#${w})`} strokeWidth="3" strokeLinejoin="round" />
      {/* clip body: the rolled spine on top, the jaw at the bottom */}
      <path d="M6 47 Q6 42 11 42 L89 42 Q94 42 94 47 L90.5 87 Q90 91.5 85.5 91.5 L14.5 91.5 Q10 91.5 9.5 87 Z" fill={`url(#${g})`} />
      <path d="M9 50 L91 50" stroke="#F3E6BE" strokeOpacity="0.75" strokeWidth="1.4" />
      <path d="M11 86.5 L89 86.5" stroke="#4F3F22" strokeOpacity="0.5" strokeWidth="1.6" />
      <rect x="17" y="43.5" width="19" height="6.5" rx="3.2" fill="#5F4D2B" />
      <rect x="64" y="43.5" width="19" height="6.5" rx="3.2" fill="#5F4D2B" />
    </svg>
  );
}
