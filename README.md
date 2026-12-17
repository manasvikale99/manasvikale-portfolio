# manasvikale.com

Portfolio of Manasvi Kale, UX researcher. Vite + React, GSAP, Lenis and plain CSS custom properties.

## Run it

```bash
npm install
```

```bash
npm run dev
```

`npm run build` writes the site to `dist/` (plus `404.html`, so deep links work on GitHub Pages).

## Where things live

| What | Where |
| --- | --- |
| All copy and links (résumé, LinkedIn, email…) | `src/content.js` (a link set to `null` is hidden) |
| Colours, type, Day and Night themes | `src/styles/tokens.css` |
| Page sections | `src/styles/site.css`, `src/components/` |
| Hero (annotated figure, name intro, dots) | `src/components/Hero.jsx`, `src/components/hero/dots.js`, `src/styles/hero.css` |
| Portrait dot data | `public/assets/portrait-dots.png` (see `scripts/portrait/`) |

## Deploy

`.github/workflows/deploy.yml` publishes to GitHub Pages on every push to `main` (custom domain in `public/CNAME`). Other branches never deploy.
