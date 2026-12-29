# Where these skills come from

These are the twelve skills named in the AI Builder Space article "23 tools to build websites that aren't AI slop" (install list dated 14 December 2026). They were copied into this repo on 29 December 2026, at Manasvi's request, so every Claude Code session on this repo has them. They are other people's work, under the licences in `_licenses/`. Nothing here is part of the website: Vite builds only `src/` and `public/`.

Each skill was copied from the commit below, not installed with `npx skills`, so that each folder could be checked first. No skill has hooks. The genjutsu skills (`cast`, `paint`, `bunshin`, `kai`) let Claude run their listed tools without asking while they are in use.

| Skill folder(s) | Source | Commit or release | Licence |
| --- | --- | --- | --- |
| `hallmark` | github.com/Nutlope/hallmark, `skills/hallmark` | 04977e15f3dfd6ee4b74c887dac3eb52665d6c92 | MIT |
| `frontend-design` | github.com/anthropics/skills, `skills/frontend-design` | 719bc4d770751e89b8937629f83a2f87bcdef070 | Apache 2.0 |
| `design-taste-frontend` | github.com/Leonxlnx/taste-skill, release v2.6.0 `design-taste-frontend-2.6.0.zip` (SHA-256 9b7262eb51a2d6c08e924ccf037743f3dc72870dd9405ddf4d73c56a29e67c02, matches the release's SHA256SUMS.txt) | v2.6.0 | MIT |
| `ui-ux-pro-max` | github.com/nextlevelbuilder/ui-ux-pro-max-skill, `.claude/skills/ui-ux-pro-max` | 336a501bafa5d34c3d91f39b45d35636d410252b | MIT |
| `superdesign` | github.com/superdesigndev/superdesign-skill, `skills/superdesign` | f9f05cd988c247dce6c072eaf9ac6b162f2ffc4b | MIT |
| `cast`, `paint`, `bunshin`, `kai`, `_jutsu` (their shared modules) | github.com/AThevon/genjutsu, `skills/` | 49f988cbb1a81b83ce9637debc15b025e660a179 | MIT |
| `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-utils`, `gsap-react`, `gsap-frameworks`, `gsap-performance` | github.com/greensock/gsap-skills, `skills/` | aed9cfd3277740755f6bfc1155c7aa645403b760 | MIT |
| `emil-design-eng`, `improve-animations`, `animation-vocabulary`, `choreograph`, `gestures`, `fix-layout-shift`, `break-ui`, `apple-design`, `learn-taste`, `ui-research`, `prototype`, `pick-ui-library`, `ask-emil`, `ask-sonner`, `animate-expo`, `mobile-native`, `write-swift` | github.com/emilkowalski/skills, `skills/` | 3ee2f065beba5b627beba0217d79d17b9c2a8423 | MIT |
| `threejs-*` (18 folders) | github.com/cloudai-x/threejs-skills, `skills/` | 9dd1234d3a3bbc23be6d0d46bce63c2962b940c6 | MIT |
| `no-ai-design-slop`, `audit-ai-design-slop`, `design-first-ui-prompting`, `segmented-field-menu`, `slipstream-captions`, `shade-glass-button-press`, `black-liquid-glass`, `moss-glass-controls`, `refract-liquid-glass` | github.com/MengTo/Skills, `agent-skills/ui/` | e822e1e038c94172ed35ecf986c81249795bb7a8 | MIT |
| `unslop-anything` | github.com/erkamyaman/unslop-anything, `skills/unslop-anything` | 88984cfcf2a0245c0eb69c746100238d306060a0 | MIT |
| `impeccable` | github.com/pbakaus/impeccable, `.claude/skills/impeccable` | 5b8a57f563a217cdae9328ffe7adaae972be7b5c | Apache 2.0 (see `_licenses/impeccable-NOTICE.md`) |

## Left out

- Meng To's other 301 skills (web-design effects, 3D, games, video, illustration and more, over 200 MB). There are too many to list as skills, and the effects are meant to be picked one at a time. Add a single effect folder from `agent-skills/web-design/` when it is wanted.
- UI UX Pro Max's six side skills (brand, design, design-system, banner-design, slides, ui-styling). Its own install line adds only `ui-ux-pro-max`.
- Taste Copywriting. The Taste design build above already includes the same writing guide.
- Taste's full clone (assets, older kit and a Stop hook). The v2.6.0 release build is the one its README recommends for a project.

## Needs something extra to use

- `superdesign` runs the Superdesign CLI (`@superdesign/cli`) and a Superdesign account, so designs would go to their service. Ask Manasvi first.
- `hallmark` can make images only with a Together AI key (`TOGETHER_API_KEY`). Without one it uses type or placeholders.
- Several skills check pages in a local Chromium. Their scripts are run only after they have been read.

## To update

Copy the folder again from the source's latest commit, read what changed, and update the table.
