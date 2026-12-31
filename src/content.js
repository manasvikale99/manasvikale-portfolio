// All site copy and links in one place.
// A link set to null is hidden on the site until it is filled in, so visitors never meet a dead link.

import { casePages } from './cases';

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
  // Upright and one colour, no italic word (2026-12-23).
  headLeft: 'The human',
  headRight: 'in the loop.',
  availability: 'Open to full-time UX Researcher positions 2027',
  // Each label can open a taped polaroid (2026-12-28): `more` holds up to three photos, a caption under
  // the first, and links, e.g.
  //   more: { photos: [{ src: '/photos/stanford-lab.jpg', alt: '...' }], caption: '...', links: [{ label: 'Visit the lab', href: '...' }] }
  // A label with more: null is plain text, not clickable.
  // Logos (2026-12-28): shown in their own colours (an ink-coloured version looked made up, Manasvi said).
  // `src` is a PNG or SVG, `ratio` its width / height, `h` its height in hero units (set by eye so the
  // four marks look the same size: the wide W shorter, the narrow S taller). logo: null shows the name alone.
  // LSE was rebuilt sharp from a small screenshot; Venn Group is the square cut from its share image.
  credentials: [
    // lab name as on the résumé (2026-12-28); on desktop the label breaks after the comma
    { side: 'left', label: 'Stanford HAI, AI and Organizations Lab', labelLines: ['Stanford HAI,', 'AI and Organizations Lab'], desc: 'Research Intern, 2026', more: null,
      // the Block S from Stanford's one-colour university logo, sent by Manasvi
      logo: { src: '/logos/stanford-s.png', ratio: 0.6667, h: 41 } },
    { side: 'left', label: 'London School of Economics and Political Science', desc: 'MSc Organisational & Social Psychology, 2021', more: null,
      logo: { src: '/logos/lse.png', ratio: 1, h: 32 } },
    { side: 'right', label: 'University of Washington', desc: 'MS Human Centered Design & Engineering, 2027', more: null,
      logo: { src: '/logos/uw-w.png', ratio: 1.4844, h: 27 } },
    { side: 'right', label: 'Venn Group, London', desc: '3.5 years consulting, 50+ stakeholder interviews', more: null,
      logo: { src: '/logos/venn-group.png', ratio: 1, h: 32 } },
  ],
};

export const path = {
  title: 'From the clinic, through consulting, into research.',
  sub: 'A non-linear path, led by curiosity. Whenever a question about people caught me, I went all the way in.',
  year: 'Aug 2017 - Present',
  intro: 'Each step bought a method, a type of participant, or a kind of argument I can now make.',
  // Newest first, always (Manasvi, 2026-12-28)
  // photos: prints hung on the Path's thread (chosen 2026-12-29), at most two a place, Manasvi's own photos
  // (location data removed), shown as 116 x 150 pictures
  chapters: [
    {
      num: '01', post: { city: 'Stanford', country: 'CA, USA', date: 'Jul 2026' }, mini: 'Research Intern, Stanford HAI', year: '2026',
      title: 'Research Intern, Stanford HAI',
      // Place confirmed by Manasvi, 2026-12-22.
      org: 'Stanford Institute for Human-Centered AI', place: 'Stanford, CA', when: 'Jul 2026 - Sep 2026',
      what: 'A summer in the AI and Organizations Lab, researching agentic AI adoption with Google DeepMind teams. I coded the full dataset with the PI and built a framework for how individual gains from agentic tools become team capability, then interviewed for a second study.',
      whatShort: 'Researched agentic AI adoption with Google DeepMind teams. Coded the full dataset and built a framework for how individual gains become team capability.',
      chips: ['Reflexive thematic analysis', '228-code codebook', 'Interviews (n=6+)'],
      photos: [
        { src: '/path/stanford-hoover-tower.webp', alt: 'Manasvi at Stanford, with Hoover Tower behind her' },
        { src: '/path/stanford-main-quad.webp', alt: 'Manasvi walking through the Main Quad at Stanford' },
      ],
    },
    {
      num: '02', post: { city: 'Seattle', country: 'WA, USA', date: 'Sep 2025' }, mini: 'MS HCDE, University of Washington', year: '2025',
      title: 'MS Human Centered Design & Engineering',
      org: 'University of Washington', place: 'Seattle', when: 'Sep 2025 - Jun 2027, in progress',
      what: 'Generative interviews, moderated usability testing, a mixed-methods study across three test cycles, and second author on a poster paper accepted to HAI 2026 in Osaka. Looking for a full-time UX Researcher role from 2027, preferably on an enterprise platform or a regulated-industry team.',
      whatShort: 'Generative interviews, usability testing, mixed methods, and a poster paper at HAI 2026. Looking for a full-time UX Researcher role from 2027.',
      chips: ['Moderated usability testing', 'Mixed methods', 'Generative interviews'],
      photos: [
        { src: '/path/uw-drumheller-fountain.webp', alt: 'Manasvi by Drumheller Fountain at the University of Washington' },
        { src: '/path/uw-suzzallo-reading-room.webp', alt: 'The reading room of Suzzallo Library at the University of Washington' },
      ],
    },
    {
      num: '03', post: { city: 'London', country: 'U.K.', date: 'Mar 2022' }, mini: 'Executive Business Consultant, Venn Group', year: '2022',
      title: 'Executive Business Consultant',
      org: 'Venn Group via QX Global Group', place: 'London', when: 'Mar 2022 - Aug 2025',
      what: '3.5 years managing 20+ UK public-sector legal client accounts worth $1.6M a year. 50+ stakeholder interviews uncovered workflow pain points; clients adopted new service models, and accounts renewed or expanded.',
      whatShort: '20+ UK public-sector legal accounts, $1.6M a year. 50+ stakeholder interviews found the pain points; clients adopted new service models.',
      chips: ['Stakeholder interviews (n=50+)', 'Competitive analysis', 'Research synthesis'],
      photos: [
        { src: '/path/venn-group.webp', alt: 'Manasvi’s Venn Group profile photo' },
        { src: '/path/london-tower-bridge.webp', alt: 'Tower Bridge and the Thames from above, London' },
      ],
    },
    {
      num: '04', post: { city: 'London', country: 'U.K.', date: 'Sep 2020' }, mini: 'MSc Org Psychology, London School of Economics and Political Science', year: '2020',
      title: 'MSc Organisational & Social Psychology',
      org: 'London School of Economics', place: 'London', when: 'Sep 2020 - Sep 2021',
      what: 'Dissertation on colourism and social identity: 15 in-depth interviews, read with inductive thematic analysis. The first time I built a theory out of a stack of transcripts instead of handing one to a supervisor.',
      whatShort: 'Dissertation on colourism and social identity: 15 in-depth interviews, inductive thematic analysis. The first time I built a theory out of transcripts.',
      chips: ['In-depth interviews (n=15)', 'Inductive thematic analysis', 'Social identity'],
      photos: [
        { src: '/path/lse-old-building.webp', alt: 'Manasvi graduating outside the Old Building, London School of Economics and Political Science' },
        { src: '/path/lse-letters.webp', alt: 'Manasvi beside the large red LSE letters on the London School of Economics and Political Science campus' },
      ],
    },
    {
      num: '05', post: { city: 'London', country: 'U.K.', date: 'May 2020' }, mini: 'Co-Founder, Psymplified', year: '2020',
      title: 'Co-Founder & UX Content Lead',
      org: 'Psymplified', place: 'London', when: 'May 2020 - Mar 2021',
      what: 'Co-founded a psychology education platform. My user interviews and web intercept surveys reshaped what we published and in what format, and weekly engagement rose 20% afterwards. Learned how a product has to earn the space its content asks for.',
      whatShort: 'Co-founded a psychology education platform. User interviews and intercept surveys reshaped our content; weekly engagement rose 20% afterwards.',
      chips: ['User interviews', 'Web intercept surveys', 'UX content'],
      photos: [
        { src: '/path/london-st-pauls-cathedral.webp', alt: 'Manasvi in front of St Paul’s Cathedral, London' },
        { src: '/path/psymplified.webp', alt: 'The Psymplified logo' },
      ],
    },
    {
      num: '06', post: { city: 'Mumbai', country: 'India', date: 'Aug 2017' }, mini: 'BSc Clinical Psychology, Amity University', year: '2017',
      title: 'BSc Clinical Psychology',
      org: 'Amity University', place: 'Mumbai', when: 'Aug 2017 - Jul 2020',
      what: "Three years listening to people describe pain they couldn't fully name. The clinical interview is where I learned that what people say first is rarely what they mean, and that the second answer is worth waiting for.",
      whatShort: "Three years listening to people describe pain they couldn't name. The clinical interview is where I learned that what people say first is rarely what they mean.",
      chips: ['Clinical interviewing'],
      photos: [
        { src: '/path/amity-university-mumbai.webp', alt: 'Manasvi at the lectern at Amity University Mumbai' },
        { src: '/path/amity-university-building.webp', alt: 'An Amity University building' },
      ],
    },
  ],
};

// LinkedIn recommendations, quoted word for word, newest first (lines chosen by Manasvi, 2026-12-28).
// LinkedIn has no link to a single recommendation, so every letter opens the list of them.
// Each note shows the person's title, company and the date (no relationship line, Manasvi's choice).
// Paper colours are the stamp colours.
// Avtar's line starts part-way through his sentence, hence the ellipsis.
export const references = {
  title: 'In the words of people I’ve worked with',
  link: 'https://www.linkedin.com/in/manasvi-kale/details/recommendations/?detailScreenTabIndex=0',
  linkLabel: 'Read the full recommendations on LinkedIn',
  people: [
    {
      name: 'Jade Gorrod', role: 'Senior Manager, Venn Group', date: 'October 2025', color: 'eucalyptus',
      quote: 'One of Manasvi’s greatest strengths is her ability to deeply understand stakeholder needs, often asking the right questions early on to ensure clarity and alignment.',
    },
    {
      name: 'Avtar Singh', role: 'Executive Director, Venn Group', date: 'August 2025', color: 'blush',
      quote: '…I regularly received positive feedback about her creative problem-solving, clear communication, and ability to manage complex tasks with precision.',
    },
    {
      name: 'Ryan Warren', role: 'Specialist Interim Legal Talent Executive, Venn Group', date: 'July 2025', color: 'cocoa',
      quote: 'Manasvi approaches every task with a research-driven mindset and great attention to detail.',
    },
    {
      name: 'Marissa Chan', role: 'Senior Solutions Designer, MindGym', date: 'September 2020', color: 'moss',
      quote: 'Her ability to simplify academic theories and translate scientific terms into digestible messages for the general public is truly commendable.',
    },
  ],
};

// "Women who inspire me", a section of its own after the Path since 2026-12-30 (it closed the Path strip before).
// Backgrounds checked against published sources on 2026-12-18 (Fei-Fei Li on 2026-12-30).
// `line` is why each one inspires Manasvi, chosen and edited by her from drafts on 2026-12-30.
// Order chosen by Manasvi: Fei-Fei Li (Stanford HAI), then Melissa Valentine, whose lab she worked in.
export const inspiration = {
  title: 'Women who inspire me',
  // Institutions in full, never abbreviated (Manasvi, 2026-12-28).
  // Seven since Fei-Fei Li joined (2026-12-30); she came from physics and engineering, hence "most of whom".
  sub: 'Seven women in technology, most of whom came to it from the humanities and social sciences.',
  people: [
    {
      // added 2026-12-30
      // Title in Manasvi's words, as HAI's people directory gives it; degrees from Stanford Engineering's profile.
      name: 'Fei-Fei Li', color: 'moss',
      role: 'Founding Director and Senior Fellow, Stanford HAI. Often called the godmother of AI.',
      background: 'Physics, Princeton University; PhD in electrical engineering, California Institute of Technology',
      line: 'She founded Stanford HAI so that AI would be built around people. I got to do my own research inside the institute she built.',
    },
    {
      // added 2026-12-28; Stanford's profile gives no PhD field, the MS&E news piece gives the dissertation topic
      name: 'Melissa Valentine', color: 'cocoa',
      role: 'Studies AI and how organisations are designed, Stanford University',
      background: 'PhD on teamwork in hospital emergency rooms, Harvard Business School',
      line: 'She studies how teams and organisations change when AI enters the workplace, the question I care about most. Working closely with her in her lab at Stanford HAI showed me how to turn it into research that holds up.',
    },
    {
      name: 'Daniela Amodei', color: 'eucalyptus',
      role: 'Co-Founder and President, Anthropic',
      background: 'Literature, University of California, Santa Cruz',
      line: 'She studied literature and went on to co-found Anthropic. I came to tech through psychology, and she is the clearest example I know that understanding people is central to building AI.',
    },
    {
      // added 2026-12-28; she studied at UWA and left to start Canva, so no degree is claimed
      name: 'Melanie Perkins', color: 'blush',
      role: 'Co-Founder and CEO, Canva',
      background: 'Studied communications, psychology and commerce, University of Western Australia',
      line: 'She got the idea for Canva while teaching students design software that was hard to learn. Finding the moment where people get stuck is what I do as a researcher, and she showed how far one of those moments can go.',
    },
    {
      name: 'Susan Wojcicki', color: 'cocoa',
      role: 'CEO of YouTube, Feb 2014 - Feb 2023',
      background: 'History and Literature, Harvard University',
      line: 'She studied history and literature, joined Google as its sixteenth employee and ran YouTube for nine years. Her career shows that a humanities background belongs at the centre of tech.',
    },
    {
      name: 'Susan Kare', color: 'moss',
      role: 'Designed the original Macintosh icons and fonts',
      background: 'Art, Mount Holyoke College; PhD in fine arts, New York University',
      line: 'She came from fine art and sketched the first Macintosh icons on graph paper. Those icons made computers easy to understand for people who had never used one.',
    },
    {
      name: 'Susan Weinschenk', color: 'eucalyptus',
      role: 'Behavioural scientist; author of 100 Things Every Designer Needs to Know About People',
      background: 'PhD in psychology, Pennsylvania State University',
      line: 'Her book, 100 Things Every Designer Needs to Know About People, showed me how directly psychology shapes good design. It joins the field I trained in with the work I do now.',
    },
  ],
};

export const work = {
  title: 'Selected work',
  cases: [
    {
      slug: 'artists-genai', color: 'eucalyptus', num: 'Case 01', year: '2026',
      title: 'Generative AI and creative identity',
      desc: 'Where does the line sit between a tool you use and a tool that uses you? Interviews with five professional visual artists, now a poster paper at HAI 2026.',
      descShort: 'Interviews with five professional visual artists. Poster paper, HAI 2026.',
      meta: ['n=5', 'Interviews', 'HAI 2026 poster'],
      // Figure 1 of the HAI '26 paper, cropped to the diagram. 'contain' keeps a diagram whole on the sheet.
      artefact: {
        src: '/work/artists-genai-figure1.svg',
        fit: 'contain',
        alt: "Figure 1 from the paper: the four phases of Mace and Ward's model of the creative process. Artwork conception (idea conception, then information gathering and researching), idea development, making the artwork, finishing the artwork. Information gathering and idea development are marked in blue, where participants used agents.",
      },
      page: casePages['artists-genai'],
    },
    {
      slug: 'legal-tech', color: 'cocoa', num: 'Case 02', year: '2026',
      title: 'Usability testing a legal claims app',
      desc: "Moderated think-aloud testing on an iOS app's multi-step legal claims workflow. Five participants surfaced four critical navigation and trust barriers; the product team built six of the eight recommendations into a redesign.",
      descShort: 'Think-aloud testing on a multi-step legal claims workflow. Four critical barriers found; six of eight fixes built into the redesign.',
      meta: ['n=5', 'Think-aloud', 'iOS app'],
      // Two recreated wireframes with the recommended headings (2026-12-21); the app is under NDA.
      artefact: {
        src: '/work/legaltech/folder.png',
        fit: 'contain',
        alt: 'Wireframes recreated from the study: the Home page headed Class Actions For You beside the File Claims page headed All Class Actions.',
      },
      page: casePages['legal-tech'],
    },
    {
      slug: 'aura-focus', color: 'blush', num: 'Case 03', year: '2025',
      title: 'AuraFocus: AR task management for adults with ADHD',
      desc: 'A survey, interviews and three test cycles: "failed" labels became rollover and Golden Hours, and silent AI scheduling gained a manual override with visible reasoning.',
      descShort: 'A survey, interviews and three test cycles led to three concept changes.',
      meta: ['Survey n=38', 'Interviews n=8', '3 test cycles'],
      // A still from mock-up 1, spatial anchors (chosen 2026-12-21).
      artefact: {
        src: '/work/aurafocus/folder.jpg',
        alt: 'AuraFocus mock-up: a task card, Start the Roast Chicken, tomorrow at 3 PM, medium energy, floats over the oven in a kitchen.',
      },
      page: casePages['aura-focus'],
    },
  ],
};

export const footer = {
  title: 'Get in touch',
  // Shown as separate items with space between them, no dots (2026-12-23).
  colophon: ['Set in Gambetta and Instrument Sans', 'Seattle, WA', '© 2026'],
};
