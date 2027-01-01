// The three case study pages. Sources: Manasvi's résumé, her previous site (from the
// site audit, 2026-10-19) and, for case 01, Figure 1 of the HAI 2026 paper.
// Nothing here is invented: where a fact is still missing it is written [like this]
// and shows on the page as a marked gap until it is filled in.
//
// Section kinds: 'glance' (three cards under the hero), 'figure', 'steps', 'list',
// 'cards', 'table', 'findings', 'insights', or none (text only). Any section can
// also carry paras, after, stats, pivots and quote.

export const casePages = {
  'artists-genai': {
    // Written 2026-12-22 from the paper (HAI '26, pages 544 to 546). No participant quotes, by Manasvi's choice.
    lede: 'Interviews with five professional visual artists about how they use generative AI agents in their creative work. Accepted as a poster paper at HAI 2026 in Osaka.',
    facts: [
      ['My role', 'Second author: codebook, coding, analysis and writing'],
      ['Team', 'Jared Ren, Manasvi Kale, Hsiang-Yi Lung, So Eun Choi (University of Washington)'],
      ['Participants', 'Five professional visual artists'],
      ['Method', 'Semi-structured interviews, 60 minutes each; team thematic analysis'],
      ['Timeline', '2026'],
      ['Outcome', 'Poster paper, HAI 2026, Osaka'],
      ['Paper', '“I Can Talk to AI, but the Making Is Mine”: Professional Artists’ Use of Generative Agents for Creative Work', 'https://doi.org/10.1145/3841580.3845762'],
    ],
    sections: [
      {
        label: 'The question',
        title: 'The artists who do use it',
        paras: [
          'Surveys find that professional visual artists overwhelmingly dislike generative AI, yet many meet it in their working lives. Research on AI in creative work has looked at that rejection, at co-creation inside the tools, or at adoption under pressure. Much less is known about the artists who do let a generative agent into their work.',
          'We asked three questions. In which phases of the creative process do professional visual artists use a generative agent? How do they use it in each phase? And why do they use it in some phases and not others?',
        ],
        // Figures from the survey the paper cites (reference 3).
        stats: [
          {
            value: '99', unit: '%', label: 'of 378 professional visual artists in one survey said they dislike generative AI',
            source: { text: 'Jiang, Taylor and Agnew, CHI EA 2026', href: 'https://doi.org/10.1145/3772363.3799003' },
          },
          {
            value: '85', unit: '%', label: 'of the same artists never use it in their work',
            source: { text: 'Jiang, Taylor and Agnew, CHI EA 2026', href: 'https://doi.org/10.1145/3772363.3799003' },
          },
        ],
      },
      {
        label: 'Method',
        title: 'How we ran the study',
        kind: 'steps',
        items: [
          {
            title: 'Recruiting',
            text: 'Through art forums, personal networks and snowball sampling. Each artist made a living from their work and used generative AI in at least one part of it. Three worked in physical media, one in digital and one in both. Two used generative AI daily, three about three to four times a week.',
          },
          {
            title: 'Interviews',
            text: 'A 60-minute semi-structured video interview with each artist: their practice, where generative AI appears in it, and how they think about authorship and ownership, with follow-up questions on every use they described. Recorded and transcribed in full, with consent.',
          },
          {
            title: 'Analysis',
            text: 'Iterative team thematic analysis. Each of us coded the transcripts sentence by sentence, and we merged the codes into a shared codebook over team meetings. We then placed every reported use on the four phases of Mace and Ward’s model of the creative process.',
          },
        ],
      },
      {
        kind: 'figure',
        src: '/work/artists-genai-figure1.svg',
        fit: 'contain',
        alt: "Figure 1 from the paper: the four phases of Mace and Ward's model of the creative process. Artwork conception (idea conception, then information gathering and researching), idea development, making the artwork, finishing the artwork. Information gathering and idea development are marked in blue, where participants used agents.",
        caption: "Figure 1 from the paper: Mace and Ward's model of the creative process. The phases marked in blue, information gathering and idea development, are where the artists used AI agents.",
      },
      {
        label: 'Findings',
        title: 'Where the artists let AI in, and where they kept it out',
        paras: [
          'Every use fell in the first two phases. Within artwork conception, the artists separated the idea itself from the information gathered around it, and used the agent only for the information.',
        ],
        kind: 'findings',
        items: [
          {
            title: 'They used it to gather information',
            tags: ['Artwork conception'],
            paras: ['While conceiving a work, the artists used the agent to find technical, scholarly and legal information, such as how to make a material more solid or which papers to read. They described this as searching, not thinking, and they checked what came back: one tested the materials it suggested, another read the papers it found.'],
            why: 'To fill gaps in their own expertise, and to save time before the work began.',
          },
          {
            title: 'They used it to develop ideas they already had',
            tags: ['Idea development'],
            paras: ['The artists brought ideas that already existed and worked on them in text. They used the agent in three ways: talking through their own thoughts, generating quick visual options early in commercial projects, and mixing their own artwork into new directions. In every case they filtered what came back, and the visual options stayed as reference, never final work.'],
            why: 'To see past their own perspective and find options they had missed.',
          },
          {
            title: 'They kept the idea itself to themselves',
            tags: ['Artwork conception'],
            paras: ['The artists described the idea for a work as their own, worked out without the agent.'],
            why: 'Owning the concept decides whose work it is. One artist also wouldn’t show the agent a new sketch, for fear it would take the idea and train the model on it.',
          },
          {
            title: 'They made and finished the work themselves',
            tags: ['Making the artwork', 'Finishing the artwork'],
            paras: ['All five described making as work they do themselves. They said least about finishing, the point where a work is resolved and leaves the studio, and kept the agent out of that too.'],
            why: 'For making: originality, their identity as craftspeople and the value of their labour. For finishing: the output isn’t good enough for final work, finished work can be taken as training data, and a handmade object holds value of its own.',
          },
        ],
      },
      {
        label: 'Conclusion',
        title: 'What we concluded',
        paras: [
          'Across five practices, the artists let the agent in only where it fed their own thinking: gathering information and developing ideas. The idea itself, the making and the finishing stayed with them. Their reasons were mostly about authorship, craft and not wanting to feed the model, rather than what the agent could do.',
          'The paper is a close account of five practices while the tools, and the norms around them, are still taking shape.',
        ],
      },
      {
        label: 'Limits',
        title: 'What the study can’t tell us',
        paras: [
          'Five artists is a small group, and all of them already used generative AI, so this isn’t a picture of artists in general. The next step is to see whether the same pattern, including the split inside artwork conception, holds in larger and more varied groups of professionals.',
        ],
      },
    ],
  },

  'legal-tech': {
    lede: 'A moderated think-aloud study of an iOS app that gathers class action claims in one place. Five new users signed up, filed a claim and then looked for it. All five finished every task, after a lot of wrong turns and backtracking.',
    note: 'Under NDA, so the product isn’t named. The screens are wireframes recreated for this portfolio.',
    facts: [
      // added 2026-12-31 (Manasvi's choice: in the facts only); the company stays unnamed (NDA)
      ['Project', 'University of Washington course project, HCDE 517, with the company as sponsor'],
      ['My role', 'UX Researcher: planned and moderated the sessions, synthesised them, wrote the recommendations'],
      ['Team', 'Micah Roberton, Danica Martins, Layomi Akinrinade, Manasvi Kale'],
      ['Timeline', 'Jan 2026 - Mar 2026'],
      ['Method', 'Moderated think-aloud usability testing: 5 participants, 3 tasks'],
      // eight of ten since the report's two other Medium findings were added; Manasvi confirmed both were built (2026-12-31)
      ['Outcome', 'Eight of ten recommendations built into a redesign that shipped'],
    ],
    sections: [
      {
        kind: 'glance',
        items: [
          { k: 'The question', v: 'Can people new to the app find a class action and finish signing up for it, and how sure of themselves are they while they do?' },
          { k: 'What I did', v: 'Planned and moderated think-aloud sessions with five new users across three tasks, then led the synthesis with the team: an affinity map, with the numbers checked against what people said.' },
          { k: 'What changed', v: 'Four findings, each with the evidence, a fix and a priority. The product team built eight of the ten recommendations into a redesign that has shipped.' },
        ],
        // moved up from Impact on 2026-12-31 (Manasvi's choice), so people skimming see it
        quote: {
          text: 'The app’s main challenge isn’t helping people complete a claim. It’s helping them understand the system well enough to do it with confidence.',
          cite: 'From the study’s conclusion',
        },
      },
      {
        label: 'Context',
        title: 'One place for class action claims',
        paras: [
          'The app pulls class action claims from many filing websites into one hub. People can find settlements they might qualify for, read what a claim needs, and start filing from the app.',
          'The product team wanted to know whether new users could find a class action and complete its sign-up. We looked for where wayfinding broke down, where calls to action were unclear, and where people misread how filing works.',
          'Two research questions:',
        ],
        kind: 'list',
        items: [
          { text: 'Can a new user get from the home screen to a class action’s sign-up?' },
          { text: 'How sure of themselves do they feel while they do it?' },
        ],
      },
      {
        label: 'Method',
        title: 'Five new users, three tasks, thinking aloud',
        paras: [
          'We recruited five participants, mostly students, who had never used the app and might download it to look for settlements they could claim. I wrote the test plan and the tasks and moderated the sessions. Everyone signed in with a test account we provided, and looked for a class action the company had chosen. Each session was think-aloud, with the phone’s screen mirrored so we could see every tap. For each task we logged time, taps, wrong paths and backtracking.',
          // added 2026-12-31 (Manasvi's choice); the questionnaire's ratings are not reported yet
          'We judged how sure people felt from what they said aloud, where they hesitated, a short questionnaire about signing up, and follow-up questions.',
        ],
        kind: 'steps',
        items: [
          { title: 'Onboarding', text: 'Create an account and choose preferences.' },
          { title: 'Find and file a claim', text: 'Find a class action and start its sign-up.' },
          { title: 'Find the claim again', text: 'Locate the record of the claim they had just filed.' },
        ],
      },
      {
        label: 'Synthesis',
        title: 'From sticky notes to priorities',
        paras: [
          'After the five sessions I led the synthesis. We put our observations on sticky notes and grouped them on a whiteboard by task flow.',
          // from the team's data analysis slide (Manasvi's choice, 2026-12-31)
          'We coded what people said by theme, noted each hesitation and backtrack, and grouped the questionnaire and interview answers by sentiment.',
          'Then we triangulated: the numbers (time, taps, errors) against what people said aloud, where they hesitated and what they told us after each task. Patterns that showed up in both became findings.',
          // the levels as the team's severity slide defines them (2026-12-31)
          'Each finding got a priority of high, medium or low. High meant many people were affected and sign-up was held up. Medium meant some people were affected and sign-up could be held up. Low meant one person or none, and sign-up wasn’t held up.',
        ],
        video: {
          src: '/work/legaltech/synthesis.mp4',
          poster: '/work/legaltech/synthesis-poster.jpg',
          label: 'Video: the team grouping sticky notes on a whiteboard by task flow.',
          caption: 'Affinity mapping after the five sessions.',
        },
        // The wall recreated (chosen 2026-12-31): observations under the three themes, each finding pinned
        // to its theme. Notes are paraphrased observations, never participant quotes. task: the study task
        // each note came from (0 onboarding, 1 finding a class action, 2 the outside website, 3 finding the
        // claim again), the order the notes start in before they sort into themes.
        // Registration flow friction has no theme in the report; Manasvi put it under Trust (2026-12-31).
        wall: {
          caption: 'Recreated for this portfolio: observations from the sessions sorted into the three themes, each finding pinned to its theme.',
          themes: [
            { name: 'Discoverability', color: 'yellow', groups: [
              { finding: '“Me” didn’t say “my claims”', task: 3, notes: ['Didn’t think to open Me after filing', 'Expected Me to hold only profile settings'] },
              { finding: 'Misaligned card interactions', task: 1, notes: ['Unsure what Learn More would do'] },
              { finding: 'No status filters', task: 3, notes: ['No way to filter claims by status'] },
            ] },
            { name: 'Context and clarity', color: 'pink', groups: [
              { finding: 'People read the swipe as a scroll', task: 0, notes: ['Scrolled down instead of swiping sideways', 'Tapped the cards instead'] },
              { finding: 'Two pages looked the same', task: 1, notes: ['Went back and forth between Home and File Claims', 'Couldn’t tell where to start looking'] },
              { finding: 'Eligibility logic gap', task: 0, notes: ['Unsure what picking categories had to do with qualifying'] },
              { finding: 'Repetitive claim information', task: 1, notes: ['The claim page repeated the filing page'] },
            ] },
            { name: 'Trust', color: 'sage', groups: [
              { finding: 'Leaving the app made some people doubt it', task: 2, notes: ['Some trusted the official site more', 'Some asked why use the app at all'] },
              { finding: 'Redundant buttons', task: 1, notes: ['Two buttons went to the same outside website'] },
              { finding: 'Registration flow friction', task: 0, notes: ['Expected Google or Apple sign-in', 'Username and password on separate screens'] },
            ] },
          ],
        },
      },
      {
        label: 'Results',
        title: 'Every task finished, none of them smoothly',
        paras: [
          'All five participants completed every task. The wrong paths and backtracking show how often they weren’t sure where they were going.',
          'The second task is shown in two parts: finding the class action in the app, then signing up on the outside filing website.',
        ],
        kind: 'table',
        // Worked out from the five participants' own tables in the final report (2026-12-31). The report's
        // "averages" table repeats participant 3's row, so the times shown here before (6:53, 14:05, 2:27) were P3's.
        table: {
          caption: 'Averages across the five participants',
          cols: ['Task', 'Time', 'Taps', 'Wrong paths', 'Backtracks'],
          rows: [
            ['Onboarding', '6:36', '15', '1.6', '2.6'],
            ['Find a class action', '14:16', '15', '3.0', '6.8'],
            ['Sign up on the outside website', '0:52', '2.6', '0.0', '1.0'],
            ['Find the claim again', '2:25', '6', '3.0', '3.2'],
          ],
        },
        // definitions confirmed by Manasvi as how the team counted them (2026-12-31)
        // the questionnaire line: four forms kept, all Yes; Manasvi confirmed P5 also said Yes (2026-12-31)
        after: [
          'On the questionnaire afterwards, all five said they had felt unsure what to do next at some point.',
          'A wrong path is a tap into a part of the app that doesn’t lead to the task’s goal. A backtrack is a return to a screen already visited.',
        ],
      },
      {
        label: 'Findings',
        title: 'Four findings, each with a fix',
        paras: [
          'Three themes ran through the sessions: discoverability, context and clarity, and trust. Each finding comes with its evidence and the recommendation I wrote for it.',
        ],
        kind: 'findings',
        // The phone switches sides from one finding to the next. The cream sheet around each finding
        // looked too much (2027-01-01), so they sit on the page colour with a dashed line between them.
        alternate: true,
        // The four tasks, each wireframe pinned where people got stuck (chosen 2026-12-31). On 2027-01-01
        // Manasvi found the opening too full, so they open the Findings section instead of the page.
        journey: {
          caption: 'The four tasks, each on a wireframe recreated from the sessions, marked where people got stuck.',
          steps: [
            { task: 'Onboarding', note: 'People read the sideways swipe as a scroll.', stat: '10 to 18 taps to get through', img: '/work/legaltech/journey/onboarding.png', alt: 'Wireframe of the onboarding screen: rows of brands, products and interests, marked at the end of a row where more choices sit off screen.', pin: [91.5, 26.9] },
            { task: 'Find a class action', note: 'Home and File Claims showed the same cards.', stat: '6.8 backtracks on average', img: '/work/legaltech/journey/home.png', alt: 'Wireframe of the Home page with three claim cards, marked on the first card.', pin: [90.2, 39.8] },
            { task: 'Sign up on the outside website', note: 'Leaving the app made some people doubt it.', stat: '2 of 5 would trust it with a real claim', img: '/work/legaltech/journey/outside.png', alt: 'Wireframe of an outside filing website opened over the app, marked at its address bar.', pin: [75, 12.8] },
            { task: 'Find the claim again', note: 'People didn’t think to look under Me.', stat: '3 wrong paths in a task of 6 taps', img: '/work/legaltech/journey/again.png', alt: 'Wireframe of the File Claims page just after a claim was submitted, marked on the Me tab.', pin: [84.5, 87] },
          ],
        },
        items: [
          {
            title: 'People read the swipe as a scroll',
            tags: ['Clarity', 'High priority'],
            paras: ['During onboarding, people consistently read the sideways swipe through each category as a vertical scroll, or tapped the cards instead.'],
            // the range from the five participants' tables (the report's text says 10 to 16; its tables show 17 and 18)
            stat: { value: '10 to 18', label: 'taps to get through onboarding' },
            loop: { n: 1, label: 'Wireframe loop. As tested: on the onboarding screen a finger drags up and down and the rows of brands, products and interests don’t move. Recommended: a fade and an arrow at the end of each row; the finger swipes the brands row sideways and picks Brand D.' },
            rec: 'Add cues such as scroll arrows or a fade at the edge, so it’s clear each category has more to see.',
          },
          {
            title: 'Two pages looked the same',
            tags: ['Clarity', 'Discoverability', 'High priority'],
            paras: ['People couldn’t tell the Home page from the File Claims page, so they went back and forth between them looking for the right place to start. Finding a class action had the most backtracking of any task.'],
            stat: { value: '6.8', label: 'backtracks on average while finding a class action' },
            loop: { n: 2, label: 'Wireframe loop. As tested: a finger taps between the Home and File Claims tabs, and both pages show the same claim cards. Recommended: Home is headed Class Actions For You and File Claims is headed All Class Actions.' },
            rec: 'Name the pages for what they hold: “All Class Actions” and “Class Actions For You”. We also suggested going further: Home as a dashboard of your matches, and File Claims as a filterable list of every case.',
          },
          {
            title: '“Me” didn’t say “my claims”',
            tags: ['Discoverability', 'High priority'],
            paras: ['After filing, people didn’t think to look under the “Me” tab, where the app keeps submitted claims. They expected it to hold only profile settings, such as their name, email and password.'],
            stat: { value: '3', label: 'wrong paths on average while finding the claim again, in a task of 6 taps' },
            loop: { n: 3, label: 'Wireframe loop. As tested: after a claim is submitted, a finger searches the Home and File Claims pages for it. Recommended: the Me tab is renamed My Claims; the finger taps it and the claim is there.' },
            rec: 'Rename the tab “My Claims” or “Profile & Claims”.',
          },
          {
            title: 'Leaving the app made some people doubt it',
            tags: ['Trust', 'Clarity', 'High priority'],
            paras: ['The app hands people over to outside filing websites. All five were sent to one to file. Some trusted the app more because it sent them to the official site; others asked why they would use the app at all.'],
            // from the post-task questionnaire: 2 yes and 2 no on the four forms kept; P5's form is missing,
            // and Manasvi confirmed P5 answered No or Not sure (2026-12-31)
            stat: { value: '2', of: '5', label: 'said on the questionnaire afterwards that they would trust the app with a real claim' },
            loop: { n: 4, label: 'Wireframe loop. As tested: the claim page has two buttons, View official settlement and File a claim, and a finger taps File a claim; an outside settlement website opens over the app. Recommended: only File a claim is left, with an external-link icon, so the hand-off is expected.' },
            rec: 'Mark links that leave the app with an external-link icon, so the hand-off is expected.',
          },
        ],
        // The rest of the old findings table, kept short (chosen 2026-12-21). No participant quotes.
        more: {
          title: 'Six more findings',
          // As blocks (chosen 2026-12-31): a wireframe crop pinned at the problem, priority, whether it was
          // built, then the problem and the fix in a line each. built: from the impact list Manasvi confirmed.
          visual: true,
          items: [
            {
              title: 'Eligibility logic gap',
              img: '/work/legaltech/journey/s-elig.png', pins: [[47, 42.4]], built: false, alt: 'Wireframe crop of onboarding: an instruction to swipe each category, and a row of brands to pick.', fixShort: 'Say the choices stand for things you’ve bought, which the app uses to match you to cases.',
              tags: ['High priority', 'Clarity', 'Trust'],
              text: 'In onboarding, it wasn’t clear what picking categories had to do with qualifying for a claim.',
              rec: 'Say that the choices stand for things you’ve bought before, which the app uses to match you to cases.',
            },
            {
              title: 'Misaligned card interactions',
              img: '/work/legaltech/journey/s-card.png', pins: [[86.5, 61.7]], built: true, alt: 'Wireframe crop of a claim card with a Learn More button.', short: 'It wasn’t clear what Learn More on a claim card would do.',
              tags: ['High priority', 'Discoverability'],
              text: 'On a claim card, it wasn’t clear what the Learn More button would do.',
              rec: 'Make the whole card tappable, or add a clear File Claim button.',
            },
            {
              title: 'Redundant buttons',
              img: '/work/legaltech/journey/s-btns.png', pins: [[86, 33], [86, 85.6]], built: false, alt: 'Wireframe crop of the claim page with two buttons, View official settlement and File a claim.', short: 'Two separately labelled buttons took you to the same outside website.', lookShort: 'I’d keep both buttons and make each do what its label says.',
              tags: ['High priority', 'Trust'],
              text: 'The claim page had two separately labelled buttons, View Official Settlement and File a Claim, that both took you to the same outside website. That was frustrating and misleading.',
              rec: 'Keep one button on the page.',
              // Added 2026-12-22 at Manasvi's request: the study's fix stays, with what she'd do now.
              lookback: 'I’d keep both buttons and make each do what its label says: View Official Settlement would show the settlement details inside the app, and File a Claim would be the only button that leaves it.',
            },
            {
              title: 'No status filters',
              img: '/work/legaltech/journey/s-filter.png', pins: [[91.8, 15.4]], built: true, alt: 'Wireframe crop of the File Claims list with no filter.',
              tags: ['Medium priority', 'Discoverability'],
              text: 'There was no way to filter claims by status, such as completed.',
              rec: 'Add a Submitted or Active filter on the main claims screen.',
            },
            // The report's two other Medium findings, added 2026-12-31 at Manasvi's request. No participant quotes.
            {
              title: 'Registration flow friction',
              img: '/work/legaltech/journey/s-reg.png', pins: [[50.7, 50]], built: true, alt: 'Wireframe crop of sign-up split over two screens, username then password, with no Google or Apple sign-in.', short: 'No Google or Apple sign-in, and the username and password were on separate screens.',
              tags: ['Medium priority', 'Trust'],
              text: 'People were surprised there was no Google or Apple sign-in, and entering the username and password on separate screens added steps.',
              rec: 'Add Google and Apple sign-in, and put manual sign-up on one screen.',
            },
            {
              title: 'Repetitive claim information',
              img: '/work/legaltech/journey/s-rep.png', pins: [[71.1, 33.2]], built: true, alt: 'Wireframe crop of the claim information page: a heading, lines of text and an information box.', short: 'The claim page repeated the filing page and didn’t help people decide whether to file.', fixShort: 'Show a short summary: what the claim is about, what you could get, and why it matches you.',
              tags: ['Medium priority', 'Clarity'],
              text: 'The claim information page repeated what the filing page showed, so it didn’t help people understand a claim or decide whether to file.',
              rec: 'Replace the repeated text with a short summary of what the claim is about, what someone could get, and why it matches them.',
            },
          ],
        },
      },
      {
        label: 'Impact',
        title: 'How the team used it',
        kind: 'list',
        items: [
          { text: 'Developers and product managers worked from the report to agree on updates and how to build them.' },
          { text: 'The product team expected sign-up to be easy. The sessions showed where new users got stuck in it.' },
          { text: 'The product team built eight of the ten recommendations into a redesign that has shipped: the four above, tappable claim cards, a status filter, Google and Apple sign-in on one screen, and a short summary on each claim. I don’t have numbers from after the launch.' },
        ],
      },
      {
        label: 'Next steps',
        title: 'What the next version should get right',
        kind: 'cards',
        items: [
          { title: 'Clear page roles', text: 'A navigation hierarchy where each page has one distinct job.' },
          { title: 'Explicit labels', text: 'Labels that say what an action does and where it goes.' },
          { title: 'Onboarding with context', text: 'Show how the preferences people enter connect to the claims they’re matched with.' },
          { title: 'Trust cues', text: 'Explain what the app adds over filing directly on the official site.' },
        ],
      },
      {
        label: 'Reflection',
        title: 'What I’d keep, and what I’d change',
        kind: 'cards',
        items: [
          {
            title: 'What worked',
            list: [
              'Think-aloud with the screen mirrored: we saw each hesitation and heard the reason for it.',
              'Triangulating the numbers with what people said.',
              'A standard study kit, which kept the five sessions consistent.',
            ],
          },
          {
            title: 'What I’d change',
            list: [
              // reasons from the team's final report (chosen 2026-12-31)
              'Recruit beyond students, including older adults and people less used to technology.',
              'Add eye-tracking, for people who find it hard to think aloud.',
              'Test onboarding and discovery in separate sessions, because people spent their attention on onboarding before the main task.',
            ],
          },
        ],
      },
    ],
  },

  'aura-focus': {
    lede: 'A concept for an augmented reality task assistant for adults with ADHD. Tasks sit on the objects they belong to, are sorted by the energy they take, and roll over to tomorrow instead of failing. A survey, interviews and Wizard of Oz testing shaped it, and testing changed it three times.',
    facts: [
      ['My role', 'UX Researcher & Product Manager'],
      ['Team', 'Manasvi Kale, Sara Choi, Stella Mao, Kohji Andriani'],
      ['Timeline', '12 weeks, Sep 2025 - Dec 2025'],
      ['Methods', 'Survey (38), interviews (8), Wizard of Oz testing (5)'],
      ['Outcome', 'Interactive Figma prototype and a 27-page design spec'],
    ],
    sections: [
      {
        kind: 'glance',
        items: [
          { k: 'The question', v: 'How might we help people with ADHD organise their day and follow through on tasks, without adding to their cognitive load?' },
          { k: 'What I did', v: 'Ran the research: 8 interviews, a survey of 38 and Wizard of Oz testing with 5. As product manager, set the scope and wrote the 27-page spec.' },
          { k: 'What changed', v: 'Testing changed the concept three times: puzzles became a friends’ leaderboard, AI scheduling gained a manual override, and “failed” tasks became a neutral rollover.' },
        ],
      },
      {
        label: 'The problem',
        title: 'Tools that ask for the skills ADHD makes hard',
        paras: [
          'Adults with ADHD face persistent challenges with focusing, starting tasks, managing time and staying organised, and these spill over into work and relationships.',
          'Most productivity tools make this worse. They ask for rigid schedules, sustained attention and constant self-monitoring: the executive functions people with ADHD find hardest.',
        ],
        // Sourced 2026-12-21/22. The old site's "64% rise in adult diagnoses" is replaced by Truveta's
        // overall figure, chosen by Manasvi: first-time diagnoses went from 6.3 to 8.0 per 10,000,
        // January 2021 to October 2024 (64% holds only for adults aged 45 to 64).
        stats: [
          {
            value: '2.5', unit: '%', label: 'of adults have ADHD',
            source: { text: 'Simon et al., British Journal of Psychiatry, 2009', href: 'https://doi.org/10.1192/bjp.bp.107.048827' },
          },
          {
            value: '27', unit: '%', label: 'rise in first-time ADHD diagnoses across all ages, Jan 2021 - Oct 2024',
            source: { text: 'Truveta Research, 2024', href: 'https://www.truveta.com/blog/research/research-insights/first-time-adhd-diagnosis-rates/' },
          },
        ],
      },
      {
        label: 'Research',
        title: 'A survey of 38 and eight interviews',
        paras: [
          'We paired a survey on everyday habits with eight semi-structured interviews about living with ADHD, to understand why executive function breaks down, not only when. I synthesised the survey responses into 10 clusters through affinity mapping, and five insights came out of the research.',
        ],
        stats: [
          { value: '55', unit: '%', label: 'of respondents find current tools unhelpful' },
          { value: '53', unit: '%', label: 'of respondents struggle most with prioritising' },
        ],
      },
      {
        label: 'Insights to design',
        title: 'Five insights, six principles',
        paras: [
          'Each principle in the concept answers something we heard. Each mock-up plays on a loop.',
        ],
        kind: 'insights',
        items: [
          {
            insight: { n: 5, title: 'Environment as memory', text: 'People already use their space to remember: keys in a set place, sticky notes where they’ll see them.' },
            principle: {
              num: '01', name: 'Spatial anchors', loop: 1,
              text: 'Tasks float over the objects they relate to: “Start dishwasher” hovers above the dishwasher.',
              alt: 'Mock-up: in a kitchen, task cards open from dots on the oven, the fridge and the pantry.',
            },
          },
          {
            insight: {
              n: 1, title: 'Task initiation paralysis', text: 'Rigid tools add cognitive load, and to-do lists get abandoned.',
              stat: { value: '71', unit: '%', label: 'of the 38 people surveyed struggle with getting started on tasks' },
            },
            principle: {
              num: '02', name: 'Voice-first input', loop: 2,
              text: 'Say “Hey Aura, remind me to water the plants at 7 PM.” Aura picks up the time, the place and the energy level.',
              alt: 'Mock-up: a spoken reminder is transcribed, confirmed with its energy level and room, and set.',
            },
          },
          {
            insight: { n: 3, title: 'Time blindness', text: 'People can’t estimate how long tasks will take, and shifting energy makes follow-through unpredictable.' },
            principle: {
              num: '03', name: 'Energy-aware sorting', loop: 3,
              text: 'Tasks are tagged high, medium or low energy. Aura suggests an order that balances effort across the day, not just urgency.',
              alt: 'Mock-up: a task queue switches from sorting by urgency to sorting by energy balance.',
            },
          },
          {
            insight: { n: 4, title: 'Need for control', text: 'Tools that take away autonomy and dictate what to do raised stress. People wanted to see the reasoning and override it.' },
            principle: {
              num: '04', name: 'Adjustable assistance', loop: 4,
              text: 'A slider that goes from gentle guidance to step-by-step help, set by the user.',
              alt: 'Mock-up: an assistance level slider moves between low, medium and high.',
            },
          },
          {
            insight: {
              n: 2, title: 'Social motivation over abstract rewards', text: 'Seeing others’ progress kept people going more than solo gamification did.',
              stat: { value: '63', unit: '%', label: 'of the 38 people surveyed say collaboration helps' },
            },
            principle: {
              num: '05', name: 'Social motivation', loop: 5,
              text: 'An opt-in leaderboard with friends that counts effort, not the number of tasks done.',
              alt: 'Mock-up: a leaderboard of five friends, with your rank and the points to first place.',
            },
          },
          {
            from: 'Task initiation paralysis and Need for control',
            principle: {
              num: '06', name: 'Positive feedback', loop: 6,
              text: 'An end-of-day summary shows your “Golden Hours” of best focus. Unfinished tasks roll over to tomorrow, and nothing is marked failed.',
              alt: 'Mock-up: an end-of-day summary with tasks done, Golden Hours and tasks rolled over to tomorrow.',
            },
          },
        ],
      },
      {
        label: 'Testing',
        title: 'Testing by hand before building',
        paras: [
          'We faked the AR with a paper prototype, moving sticky notes by hand to mimic tasks reordering and notifications arriving (a Wizard of Oz test). Five participants tried it, so we could catch friction before building anything.',
        ],
        kind: 'steps',
        items: [
          {
            title: 'Paper prototype',
            text: 'Sticky notes stood in for AR task cards, and paper puzzle pieces tested gamification. People sorted their own tasks into columns to prioritise them.',
            learn: 'People found the puzzles unmotivating. They wanted social connection, not abstract rewards.',
          },
          {
            title: 'Testing and pivots',
            text: 'Three changes came out of testing, listed below.',
            learn: 'Trust comes from agency, not automation. People need to feel in control.',
          },
          {
            title: 'High-fidelity prototype',
            text: 'We turned the tested flows into an interactive Figma prototype with spatial anchors, voice input and smart prioritisation.',
            learn: 'Spatial anchoring clicked straight away: people understood tasks floating on physical objects.',
          },
        ],
        pivots: {
          title: 'What testing changed',
          items: [
            ['Puzzles as rewards', 'A leaderboard with friends'],
            ['AI that set the schedule', 'A manual override slot'],
            ['Tasks marked “failed”', 'A neutral rollover to tomorrow'],
          ],
        },
      },
      {
        label: 'My part',
        title: 'Research and product',
        kind: 'cards',
        items: [
          {
            title: 'UX Researcher',
            list: [
              'Led 8 semi-structured interviews about living with ADHD.',
              'Designed the survey, and synthesised 38 responses into 10 clusters through affinity mapping.',
              'Ran Wizard of Oz testing with 5 participants on paper prototypes.',
              'Turned the pain points into the design principles.',
            ],
          },
          {
            title: 'Product Manager',
            list: [
              'Defined the product scope and the AR hardware and software specifications.',
              'Prioritised features with criteria drawn from the research.',
              'Shaped the interactive MVP into a prototype with clear technical constraints.',
              'Wrote the 27-page design specification for engineering handoff.',
            ],
          },
        ],
      },
      {
        label: 'Reflection',
        title: 'Autonomy over automation',
        paras: [
          'Our first concept leaned on AI to set people’s schedules. Testing showed that people with ADHD need flexibility, not rigidity, and that trust comes from agency. So we stopped designing a system that manages the user, and designed one that supports them.',
          'Designing for time blindness and executive dysfunction also gave us ideas that help anyone in a high-distraction world: spatial anchors and energy-based sorting cut cognitive load for everyone.',
          'What I’d explore next:',
        ],
        kind: 'cards',
        items: [
          { title: 'Hardware ergonomics', text: 'Weight distribution and heat, so a headset is comfortable all day.' },
          { title: 'Predicting energy', text: 'Models that learn someone’s patterns and predict their energy without manual input.' },
          { title: 'Privacy architecture', text: 'How the headset handles camera and room data: what stays on the device, and what people can see and delete.' },
        ],
      },
    ],
  },
};
