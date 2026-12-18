// All site copy and links in one place.
// A link set to null is hidden on the site until it is filled in, so visitors never meet a dead link.

export const links = {
  email: 'manasvikale79@gmail.com',
  linkedin: 'https://www.linkedin.com/in/manasvi-kale/',
  // PLACEHOLDER: add the résumé PDF to /public and set its path here, e.g. '/Manasvi-Kale-Resume.pdf'.
  resume: null,
  // PLACEHOLDER: no URLs yet. These stay hidden until filled in.
  readcv: null,
  scholar: null,
  colophon: null,
};

export const hero = {
  headLeft: { before: 'The ', em: 'human' },
  headRight: 'in the loop.',
  availability: 'Open to full-time UX Researcher positions 2027',
  credentials: [
    { side: 'left', label: 'Stanford HAI', desc: 'Research intern, 2026' },
    { side: 'left', label: 'London School of Economics and Political Science', desc: 'MSc Organisational & Social Psychology, 2021' },
    { side: 'right', label: 'University of Washington', desc: 'MS Human Centered Design & Engineering, 2027' },
    { side: 'right', label: 'Venn Group, London', desc: '3.5 years consulting, 50+ stakeholder interviews' },
  ],
};

export const metaStrip = [
  'Currently at University of Washington',
  'Previously Stanford HAI, Venn Group',
  'Open to full-time UX Researcher positions 2027',
];

export const path = {
  tag: '01 — Path',
  title: { text: 'From the clinic, through consulting, ', em: 'into research.' },
  sub: 'A non-linear path, led by curiosity. Whenever a question about people caught me, I went all the way in.',
  subShort: 'A non-linear path, led by curiosity. Whenever a question about people caught me, I went all the way in.',
  year: '2017 — Present',
  big: { before: 'Nine years, ', em: 'six roles,', after: ' three cities.' },
  bigShort: { before: 'Non-linear ', em: 'by design.' },
  intro: 'The path is non-linear by design. Each step bought a method, a type of participant, or a kind of argument I can now make.',
  chapters: [
    {
      num: '01', em: false, color: 'blush', mini: 'BSc Clinical Psychology, Amity', year: '2017',
      title: 'BSc Clinical Psychology',
      org: 'Amity University', place: 'Mumbai', when: '2017 — 2020',
      what: "Three years listening to people describe pain they couldn't fully name. The clinical interview is where I learned that what people say first is rarely what they mean — and that the second answer is worth waiting for.",
      whatShort: "Three years listening to people describe pain they couldn't name. The clinical interview is where I learned that what people say first is rarely what they mean.",
      chips: ['Clinical interviewing'],
    },
    {
      num: '02', em: true, color: 'eucalyptus', mini: 'MSc Org Psychology, LSE', year: '2020',
      title: 'MSc Organisational & Social Psychology',
      org: 'London School of Economics', place: 'London', when: 'Sep 2020 — Sep 2021',
      what: 'Dissertation on colourism and social identity: 15 in-depth interviews, read with inductive thematic analysis. The first time I built a theory out of a stack of transcripts instead of handing one to a supervisor.',
      whatShort: 'Dissertation on colourism and social identity: 15 in-depth interviews, inductive thematic analysis. The first time I built a theory out of transcripts.',
      chips: ['In-depth interviews · n=15', 'Inductive thematic analysis', 'Social identity'],
    },
    {
      num: '03', em: false, color: 'cocoa', mini: 'Co-Founder, Psymplified', year: '2020',
      title: 'Co-Founder & UX Content Lead',
      org: 'Psymplified', place: 'London', when: 'May 2020 — Mar 2021',
      what: 'Co-founded a psychology education platform. My user interviews and web intercept surveys reshaped what we published and in what format, and weekly engagement rose 20% afterwards. Learned how a product has to earn the space its content asks for.',
      whatShort: 'Co-founded a psychology education platform. User interviews and intercept surveys reshaped our content; weekly engagement rose 20% afterwards.',
      chips: ['User interviews', 'Web intercept surveys', 'UX content'],
    },
    {
      num: '04', em: true, color: 'moss', mini: 'Business Consultant, Venn Group', year: '2022',
      title: 'Executive Business Consultant',
      org: 'Venn Group via QX Global Group', place: 'London', when: 'Mar 2022 — Aug 2025',
      what: '3.5 years managing 20+ UK public-sector legal client accounts worth $1.6M a year. 50+ stakeholder interviews uncovered workflow pain points; clients adopted new service models, and accounts renewed or expanded.',
      whatShort: '20+ UK public-sector legal accounts, $1.6M a year. 50+ stakeholder interviews found the pain points; clients adopted new service models.',
      chips: ['Stakeholder interviews · n=50+', 'Competitive analysis', 'Research synthesis'],
    },
    {
      num: '05', em: false, color: 'sage', mini: 'MS HCDE, UW', year: '2025',
      title: 'MS Human Centered Design & Engineering',
      org: 'University of Washington', place: 'Seattle', when: 'Sep 2025 — Jun 2027 · In progress',
      what: 'Generative interviews, moderated usability testing, a mixed-methods study across three test cycles, and second author on a poster paper accepted to HAI 2026 in Osaka. Looking for a full-time UX Researcher role from 2027 — preferably on an enterprise platform or a regulated-industry team.',
      whatShort: 'Generative interviews, usability testing, mixed methods, and a poster paper at HAI 2026. Looking for a full-time UX Researcher role from 2027.',
      chips: ['Moderated usability testing', 'Mixed methods', 'Generative interviews'],
    },
    {
      num: '06', em: true, color: 'forest', mini: 'Research Intern, Stanford HAI', year: '2026',
      title: 'Research Intern — HAI',
      // CONFIRM: the résumé gives no place for this role. 'Stanford, CA' is where HAI is.
      org: 'Stanford Institute for Human-Centered AI', place: 'Stanford, CA', when: 'Jul — Sep 2026',
      what: 'A summer in the AI and Organizations Lab, researching agentic AI adoption with Google DeepMind teams. I coded the full dataset with the PI and built a framework for how individual gains from agentic tools become team capability, then interviewed for a second study.',
      whatShort: 'Researched agentic AI adoption with Google DeepMind teams. Coded the full dataset and built a framework for how individual gains become team capability.',
      chips: ['Reflexive thematic analysis', '228-code codebook', 'Interviews · n=6+'],
    },
  ],
};

// The closing panel of the Path. Backgrounds checked against published sources on 2026-12-18.
// `line` is Manasvi's own sentence about each woman; a card with line: null shows no line yet.
export const inspiration = {
  title: { text: 'The women who ', em: 'showed me the way.' },
  sub: 'Four women who came to technology from the humanities and social sciences.',
  people: [
    {
      name: 'Daniela Amodei', color: 'eucalyptus',
      role: 'Co-founder and President, Anthropic',
      background: 'Literature, UC Santa Cruz',
      line: null,
    },
    {
      name: 'Susan Wojcicki', color: 'cocoa',
      role: 'CEO of YouTube, 2014 — 2023',
      background: 'History and Literature, Harvard',
      line: null,
    },
    {
      name: 'Susan Kare', color: 'blush',
      role: 'Designed the original Macintosh icons and fonts',
      background: 'Art, Mount Holyoke; PhD in fine arts, NYU',
      line: null,
    },
    {
      name: 'Susan Weinschenk', color: 'moss',
      role: 'Behavioural scientist; author of 100 Things Every Designer Needs to Know About People',
      background: 'PhD in psychology, Penn State',
      line: null,
    },
  ],
};

export const work = {
  tag: '02 — Selected work',
  title: { text: 'Four studies I keep ', em: 'thinking about.' },
  sub: 'Swipe through. Each one took something I believed at the start and bent it by the end.',
  subShort: 'Swipe through. Each one bent something I believed at the start.',
  cases: [
    {
      slug: 'artists-genai', color: 'eucalyptus', num: 'Case 01', year: '2026',
      title: { text: 'Professional artists make peace ', em: "(and don't)", after: ' with GenAI.' },
      desc: 'Where does the line sit between a tool you use and a tool that uses you? Interviews with five professional visual artists on generative AI and creative identity, now a poster paper at HAI 2026.',
      descShort: 'Five professional visual artists on generative AI and creative identity. Poster paper, HAI 2026.',
      meta: ['n=5', 'Interviews', 'HAI 2026 poster'],
    },
    {
      // CONFIRM: year. The résumé lists this under UW projects, so it can't be 2024.
      slug: 'legal-tech', color: 'cocoa', num: 'Case 02', year: '2025 — 26',
      title: { text: 'A legal-claims app people ', em: 'could actually finish.' },
      desc: "Moderated think-aloud testing on an iOS app's multi-step legal claims workflow. Five participants surfaced five critical navigation and trust barriers; the product team built four of the recommendations into a redesign.",
      descShort: 'Think-aloud testing on a multi-step legal claims workflow. Five critical barriers found; four fixes built into the redesign.',
      meta: ['n=5', 'Think-aloud', 'iOS app'],
    },
    {
      slug: 'aura-focus', color: 'blush', num: 'Case 03', year: '2025 — 26',
      title: { text: 'AuraFocus: an AR overlay ', em: 'that stops nagging you.' },
      desc: 'AR task management for adults with ADHD. A survey, interviews and three test cycles: "failed" labels became rollover and Golden Hours, and silent AI scheduling gained a manual override with visible reasoning.',
      descShort: 'AR task management for adults with ADHD. A survey, interviews and three test cycles, three concept changes.',
      meta: ['Survey n=35', 'Interviews n=8', '3 test cycles'],
    },
  ],
  coming: {
    color: 'moss',
    ribbon: 'Case 04 · Coming soon',
    // CONFIRM: replaces 'A healthcare operations study, under NDA', which is not on the résumé.
    title: 'AlignMoney, a personal finance app.',
    sub: "Generative interviews that surfaced an unmet need and shaped the app concept. Reach out if you'd like to hear about it sooner.",
  },
};

export const footer = {
  title: { text: "Let's talk about the ", em: "study you've been putting off." },
  colophon: 'Set in Gambetta & Instrument Sans · Seattle, WA · © 2026',
  colophonShort: 'Gambetta & Instrument Sans · Seattle · © 2026',
};
