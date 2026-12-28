import { gsap, prefersReducedMotion, lockScroll } from './motion';

// Page changes between home and the case studies (confirmed 2026-12-18):
// opening a case, the clicked folder grows to fill the screen in its colour (0.6 s),
// then the case page fades in beneath it; leaving a case, it fades out (0.25 s) and
// the next page fades in. With reduced motion every change is instant.

let arrivedByFolderAt = -Infinity;
let leftCaseAt = -Infinity;
const recent = (t) => performance.now() - t < 1500;

export const arrivedByFolder = () => recent(arrivedByFolderAt);
export const cameFromCase = () => recent(leftCaseAt);

export function openFolder(tile, to, navigate) {
  const body = tile.querySelector('.folder-body');
  const paper = tile.querySelector('.tile-kraft');
  if (prefersReducedMotion() || !body || !paper) {
    navigate(to);
    return;
  }
  const r = body.getBoundingClientRect();
  const overlay = document.createElement('div');
  overlay.className = 'folder-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  Object.assign(overlay.style, {
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    backgroundColor: getComputedStyle(paper).backgroundColor,
    borderRadius: getComputedStyle(paper).borderRadius,
  });
  document.body.appendChild(overlay);
  lockScroll(true);

  gsap.to(overlay, {
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight,
    borderRadius: 0,
    duration: 0.6,
    ease: 'power3.inOut',
    onComplete: () => {
      arrivedByFolderAt = performance.now();
      lockScroll(false);
      navigate(to);
      // two frames: the case page has painted under the folder before it fades away
      requestAnimationFrame(() => requestAnimationFrame(() => {
        gsap.to(overlay, { opacity: 0, duration: 0.35, ease: 'power1.out', onComplete: () => overlay.remove() });
      }));
    },
  });
}

export function leaveCase(main, to, navigate) {
  leftCaseAt = performance.now();
  if (prefersReducedMotion() || !main) {
    navigate(to);
    return;
  }
  gsap.to(main, {
    opacity: 0,
    duration: 0.25,
    ease: 'power1.in',
    onComplete: () => {
      leftCaseAt = performance.now();
      navigate(to);
    },
  });
}

// The page that follows a case fades in (0.35 s).
export function fadeIn(main) {
  if (!main || prefersReducedMotion()) return;
  gsap.fromTo(main, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power1.out', clearProps: 'opacity' });
}
