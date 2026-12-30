import { prefersReducedMotion } from './motion';

// Prints hung on the Path's thread (chosen 2026-12-29, option B of three previews).
// - Each print is hung when the thread, drawing itself along, reaches its peg: it drops 12 px into
//   place (0.3 s) and, in the pinned strip, gives one small swing.
// - In the pinned strip the prints lean a little with the strip's speed and ease back to rest when it
//   stops. A print under the cursor stays upright (and lifts 4 px, in CSS).
// - Phones and the swipe row: prints are hung the same way, without the swing.
// - Reduced motion: every print is hung from the start, nothing moves.
// "Calm" (chosen 2026-12-30, after the user said the swinging could cause a headache): at most 3 degrees
// (was 9), and damped so a print never rocks back past rest; it settles in about a third of a second.
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'; // --ease-out
const MAX_SWING = 3; // degrees
const GAIN = 0.12; // degrees of lean per px of strip movement per frame (was 0.35)
const KICK = 1.0; // the little push a print gets as it is hung (was 1.6)
const PULL = 0.08; // how hard a print is pulled toward its target angle, per frame
const DAMP = 0.62; // how much of its swing a print keeps, per frame (0.82 rocked back and forth)
const FOLLOW = 0.25; // how quickly the felt speed follows the strip's speed, per frame
const FRAME = 1000 / 60;

export function hangPrints(prints, { swing = false } = {}) {
  const reduce = prefersReducedMotion();
  // a print already hung (before a switch between the strip and the row) stays hung
  const items = prints.map((el) => ({ el, peg: 0, hung: el.classList.contains('is-hung'), a: 0, v: 0, hover: false }));
  let left = 0;
  let seenLeft = null;
  let vel = 0;
  let raf = 0;
  let prev = 0;
  let disposed = false;

  const onEnter = (e) => { const it = items.find((i) => i.el === e.currentTarget); if (it) { it.hover = true; run(); } };
  const onLeave = (e) => { const it = items.find((i) => i.el === e.currentTarget); if (it) { it.hover = false; run(); } };
  if (swing) items.forEach(({ el }) => { el.addEventListener('pointerenter', onEnter); el.addEventListener('pointerleave', onLeave); });

  const show = (it, animate) => {
    it.hung = true;
    it.el.classList.add('is-hung');
    if (!animate || reduce) return;
    it.el.animate(
      [{ translate: '0 -12px', opacity: 0 }, { opacity: 1, offset: 0.4 }, { translate: '0 0', opacity: 1 }],
      { duration: 300, easing: EASE_OUT },
    );
    if (swing) {
      // the nudge goes the way the strip is moving, so it adds to the lean instead of rocking against it;
      // with the strip still, it goes against the print's own tilt
      const dir = Math.abs(vel) > 0.02 ? Math.sign(vel) : (parseFloat(getComputedStyle(it.el).getPropertyValue('--rot')) > 0 ? -1 : 1);
      it.v += dir * KICK;
      run();
    }
  };

  const step = (now) => {
    raf = 0;
    if (disposed) return;
    const dt = prev ? Math.min(3, (now - prev) / FRAME) : 1;
    prev = now;
    const dx = seenLeft === null ? 0 : -(left - seenLeft) / dt; // the track moves left as `left` grows
    seenLeft = left;
    vel += (dx - vel) * (1 - (1 - FOLLOW) ** dt);
    let moving = Math.abs(vel) > 0.02;
    for (const it of items) {
      if (!it.hung) continue;
      const target = it.hover ? 0 : Math.max(-MAX_SWING, Math.min(MAX_SWING, vel * GAIN));
      it.v = (it.v + (target - it.a) * PULL * dt) * DAMP ** dt;
      it.a += it.v * dt;
      if (Math.abs(it.v) > 0.004 || Math.abs(it.a - target) > 0.02) moving = true;
      it.el.style.setProperty('--swing', `${it.a.toFixed(2)}deg`);
    }
    if (moving) raf = requestAnimationFrame(step);
    else { prev = 0; items.forEach((it) => { if (it.hung && !it.hover) { it.a = 0; it.v = 0; it.el.style.setProperty('--swing', '0deg'); } }); }
  };
  const run = () => { if (swing && !reduce && !raf && !disposed) raf = requestAnimationFrame(step); };

  return {
    // Where each peg sits along the track, in the track's own pixels.
    measure() {
      items.forEach((it) => {
        const ch = it.el.offsetParent;
        it.peg = (ch ? ch.offsetLeft : 0) + it.el.offsetLeft + it.el.offsetWidth / 2;
      });
    },
    // `trackLeft`: how far the strip has moved; `threadEnd`: where the drawn thread ends, in track pixels.
    update(trackLeft, threadEnd, { animate = true } = {}) {
      left = trackLeft;
      items.forEach((it) => { if (!it.hung && (reduce || it.peg <= threadEnd)) show(it, animate); });
      run();
    },
    hangAll() { items.forEach((it) => { if (!it.hung) show(it, false); }); },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      if (swing) items.forEach(({ el }) => { el.removeEventListener('pointerenter', onEnter); el.removeEventListener('pointerleave', onLeave); el.style.removeProperty('--swing'); });
    },
  };
}
