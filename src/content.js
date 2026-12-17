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
    { side: 'left', label: 'London School of Economics and Political Science', desc: 'MSc Organisational & Social Psychology, Distinction' },
    { side: 'right', label: 'University of Washington', desc: 'MS Human Centered Design & Engineering, 2027' },
    { side: 'right', label: 'Venn Group, London', desc: '3.5 years in research consulting' },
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
  // PLACEHOLDER (open question): the last sentence describes the current sticky layout.
  sub: 'Mumbai, London, Seattle. Clinical psychology to organisational psychology to consulting to AI research. Scroll the path; the detail on the left stays put.',
  subShort: 'Mumbai, London, Seattle. Nine years, six roles, three cities.',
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
      chips: ['Clinical interviewing', 'DSM-5 case formulation', 'Research ethics (CITI)'],
      chipsShort: ['Clinical interviewing', 'Case formulation'],
    },
    {
      num: '02', em: true, color: 'eucalyptus', mini: 'MSc Org Psychology, LSE', year: '2020',
      title: 'MSc Organisational & Social Psychology',
      org: 'London School of Economics', place: 'London', when: '2020 — 2021 · Distinction',
      what: 'Dissertation on colourism and social identity in South Asian diasporas. First serious qualitative coding; first time I built a theory out of a stack of transcripts instead of handing one to a supervisor.',
      whatShort: 'Dissertation on colourism and social identity. First serious qualitative coding; first time I built a theory out of a stack of transcripts.',
      chips: ['Mixed methods', 'Thematic analysis', 'Identity theory'],
    },
    {
      num: '03', em: false, color: 'cocoa', mini: 'Co-Founder, Psymplified', year: '2020',
      title: 'Co-Founder',
      org: 'Psymplified.com', place: 'Remote', when: '2020 — 2021',
      what: 'Co-founded Psymplified to democratise access to psychology — concepts translated out of the jargon, workshops that met people where they were. Learned how a product has to earn the space its content asks for.',
      whatShort: 'Co-founded Psymplified to democratise access to psychology — concepts out of jargon, workshops that met people where they were.',
      chips: ['Content strategy', 'Community building', 'Instructional design'],
    },
    {
      num: '04', em: true, color: 'moss', mini: 'Exec Consultant, Venn Group', year: '2022',
      title: 'Executive Consultant',
      org: 'Venn Group / QX Global', place: 'London', when: 'Mar 2022 — Aug 2025',
      what: '3.5 years as a stakeholder-interview specialist for senior UK public-sector legal clients. 50+ in-depth interviews — general counsel, department heads, procurement leads — translated into decisions people actually acted on.',
      whatShort: '3.5 years as a stakeholder-interview specialist for senior UK public-sector legal clients. 50+ in-depth interviews, translated into decisions people acted on.',
      chips: ['Stakeholder research · n=50+', 'Regulated industries', 'Readout & synthesis'],
    },
    {
      num: '05', em: false, color: 'sage', mini: 'MS HCDE, UW', year: '2025',
      title: 'MS Human Centered Design & Engineering',
      org: 'University of Washington', place: 'Seattle', when: 'Sep 2025 — Jun 2027 · In progress',
      what: 'Deepening methods: generative research, usability evaluation, information visualisation. Capstone focus on enterprise and AI-shaped tools. Looking for a full-time UX Researcher role from 2027 — preferably on an enterprise platform or a regulated-industry team.',
      whatShort: 'Generative research, usability evaluation, information visualisation. Looking for a full-time UX Researcher role from 2027.',
      chips: ['Usability evaluation', 'Info visualisation', 'Generative research'],
    },
    {
      num: '06', em: true, color: 'forest', mini: 'Research Intern, Stanford HAI', year: '2026',
      title: 'Research Intern — HAI',
      org: 'Stanford Human-Centered AI', place: 'Palo Alto', when: 'Jul — Oct 2026',
      what: "Summer in Melissa Valentine's AI & Organizations Lab. Qualitative work on how teams actually adopt agentic AI at work, Dedoose coding toward a 2×2 framework of individual and collective capability. Second author on a HAI '26 poster paper.",
      whatShort: "Summer in Melissa Valentine's AI & Organizations Lab. Qualitative work on how teams adopt agentic AI; second author on a HAI '26 poster paper.",
      chips: ['Qualitative coding (Dedoose)', 'Framework building', 'Academic writing'],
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
      desc: 'Where does the line sit between a tool you use and a tool that uses you? Twelve working illustrators and designers on practice, livelihood and the thing they will not outsource.',
      descShort: 'Twelve working illustrators on practice, livelihood and the thing they will not outsource.',
      meta: ['n=12', '60 min', 'Depth interviews'],
    },
    {
      slug: 'legal-tech', color: 'cocoa', num: 'Case 02', year: '2024',
      title: { text: 'A legal-tech app the junior ', em: 'could actually use.' },
      desc: "Usability on matter-management software for a UK legal client. Eight paralegals tried to finish real tasks — and I watched the senior partner's assumptions walk straight into the wall.",
      descShort: 'Usability on matter-management software for a UK legal client. Eight paralegals tried to finish real tasks.',
      meta: ['n=8', '45 min', 'Think-aloud'],
    },
    {
      slug: 'aura-focus', color: 'blush', num: 'Case 03', year: '2025 — 26',
      title: { text: 'AuraFocus: an AR overlay ', em: 'that stops nagging you.' },
      desc: 'A graduate studio project. Fourteen diagnosed adults talked about the gap between "I know what to do" and "I am doing it" — and we designed an ambient, non-nagging overlay for the room they\'re already in.',
      descShort: 'Fourteen diagnosed adults talked about the gap between "I know what to do" and "I am doing it".',
      meta: ['n=14', 'Diary + concept test', '3 cities'],
    },
  ],
  coming: {
    color: 'moss',
    ribbon: 'Case 04 · Coming soon',
    title: 'A healthcare operations study, under NDA.',
    sub: "Writing up now — expected Spring 2027. Reach out if you'd like to hear about it sooner.",
  },
};

export const footer = {
  title: { text: "Let's talk about the ", em: "study you've been putting off." },
  colophon: 'Set in Gambetta & Instrument Sans · Seattle, WA · © 2026',
  colophonShort: 'Gambetta & Instrument Sans · Seattle · © 2026',
};
