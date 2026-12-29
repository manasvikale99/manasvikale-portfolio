// The name intro (chosen 2026-12-29). index.html sets html.name-intro before the first paint on a
// visitor's first visit to the home page in a browser session (not with reduced motion, not on a link to a section).
// The hero's own entry waits until the name has passed (Hero.jsx awaits nameIntroGate).
let open = null;
export const nameIntroGate =
  typeof document !== 'undefined' && document.documentElement.classList.contains('name-intro')
    ? new Promise((resolve) => { open = resolve; })
    : null;

export const releaseHero = () => { open?.(); open = null; };

// The logo in the top bar replays it, on the home page only (Nav.jsx).
export const NAME_INTRO_EVENT = 'mk-name-intro';
export const replayNameIntro = () => window.dispatchEvent(new Event(NAME_INTRO_EVENT));
