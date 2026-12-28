// The portrait, drawn in dots on a Canvas 2D.
// Data: /assets/portrait-dots.png is a hex grid made from the photo (see scripts/README).
//   red   = Day dot radius × 128 (dark dots on linen: bigger where the photo is darker), figure units
//   green = depth from the iPhone portrait-mode depth map (1 far … 255 near; 0 = no dot)
//   blue  = Night dot radius × 128 (light dots on a dark ground: bigger where the photo is lighter)
// The figure is 620 × 826 figure units.

export const FIG_W = 620;
export const FIG_H = 826;
const STEP = 3.4;
const ROW_H = (STEP * Math.sqrt(3)) / 2;

export async function loadDots(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  let src = img;
  try {
    src = await createImageBitmap(img, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  } catch { /* older browsers: the PNG has no colour profile, so values come through unchanged */ }
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(src, 0, 0);
  const px = ctx.getImageData(0, 0, c.width, c.height).data;
  const cols = c.width;
  const rows = c.height;
  let n = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i + 1]) n++;
  const x = new Float32Array(n), y = new Float32Array(n), r = new Float32Array(n), rn = new Float32Array(n), d = new Float32Array(n);
  let k = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = (row * cols + col) * 4;
      if (!px[i + 1]) continue;
      x[k] = STEP / 2 + (row % 2 ? STEP / 2 : 0) + col * STEP;
      y[k] = STEP / 2 + row * ROW_H;
      r[k] = px[i] / 128;
      rn[k] = px[i + 2] / 128;
      d[k] = px[i + 1] / 255;
      k++;
    }
  }
  return { n, x, y, r, rn, d };
}

// Depth at a point of the figure: the nearest dot's depth.
export function depthAt(dots, fx, fy) {
  let best = 0.5, bd = Infinity;
  for (let i = 0; i < dots.n; i++) {
    const dx = dots.x[i] - fx, dy = dots.y[i] - fy;
    const dd = dx * dx + dy * dy;
    if (dd < bd) { bd = dd; best = dots.d[i]; }
  }
  return best;
}

// "Lean and reach" (chosen 2026-12-28).
// Lean: every dot moves toward the cursor (or the tilt) by its depth; s runs -1..1.
// The face and front curls move up to about 28 px, the hair at the back about 5 px.
export const depthShiftX = (s, d, scale) => s * (5 + 23 * d) * scale;
export const depthShiftY = (s, d, scale) => s * (3 + 13 * d) * scale;
// Reach: dots near the cursor reach toward it, at most REACH_MAX px about REACH_CORE px out from it,
// fading to nothing by REACH_R px (px at full size). The dot right under the cursor stays put, and dots
// that crowd together shrink to match, so her face keeps its tone while the grid bends toward the cursor.
export const REACH_R = 160;
export const REACH_CORE = 60;
export const REACH_MAX = 10;
const reachProfile = (r, R, c) => {
  const x = r / c, y = r / R, q = Math.sqrt(1 + x * x), w = 1 - y * y;
  return { s: x / q, h: w * w, ds: 1 / (c * q * q * q), dh: (-4 * y * w) / R, sOverR: 1 / (c * q) };
};
const REACH_NORM = (() => {
  let m = 0;
  for (let r = 0.5; r < REACH_R; r += 0.5) { const p = reachProfile(r, REACH_R, REACH_CORE); m = Math.max(m, p.s * p.h); }
  return m;
})();
// How far a point at (x, y) reaches toward the cursor at (cx, cy) with strength a (0..1),
// and how much a dot there shrinks [dx, dy, radius factor].
export function reachShift(x, y, cx, cy, a, scale) {
  const R = REACH_R * scale;
  if (a <= 0) return [0, 0, 1];
  const dx = cx - x, dy = cy - y, d2 = dx * dx + dy * dy;
  if (d2 >= R * R) return [0, 0, 1];
  const r = Math.sqrt(d2), p = reachProfile(r, R, REACH_CORE * scale);
  const K = (REACH_MAX * scale * a) / REACH_NORM;
  const f = K * p.s * p.h, df = K * (p.ds * p.h + p.s * p.dh), fr = K * p.sOverR * p.h;
  const shrink = Math.sqrt(Math.max(0.2, (1 - df) * (1 - fr)));
  return r < 1e-6 ? [0, 0, shrink] : [(dx / r) * f, (dy / r) * f, shrink];
}
// Room the canvas keeps round the figure for the largest lean plus reach
export const DEPTH_ROOM = 42;

// Little-endian RGBA as one 32-bit word, alpha in the top byte
function inkWord(hex) {
  const h = hex.replace('#', '');
  const v = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const r = (v >> 16) & 255, g = (v >> 8) & 255, b = v & 255;
  return (b << 16) | (g << 8) | r;
}

// Write anti-aliased discs straight into a pixel buffer. For 30,000 small dots this is
// about 2.5× faster than filling arcs, and it is the same cost on every device.
function raster(buf, bw, bh, n, xs, ys, rs, ink) {
  buf.fill(0);
  for (let i = 0; i < n; i++) {
    const rr = rs[i];
    if (rr <= 0) continue;
    const cx = xs[i], cy = ys[i];
    const ro = (rr + 0.5) * (rr + 0.5);
    const ri = rr > 0.5 ? (rr - 0.5) * (rr - 0.5) : -1;
    let x0 = (cx - rr - 0.5) | 0, x1 = (cx + rr + 0.5) | 0;
    let y0 = (cy - rr - 0.5) | 0, y1 = (cy + rr + 0.5) | 0;
    if (x1 < 0 || y1 < 0 || x0 >= bw || y0 >= bh) continue;
    if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0;
    if (x1 >= bw) x1 = bw - 1; if (y1 >= bh) y1 = bh - 1;
    for (let py = y0; py <= y1; py++) {
      const dy = py + 0.5 - cy, dy2 = dy * dy, row = py * bw;
      for (let px = x0; px <= x1; px++) {
        const dx = px + 0.5 - cx, d2 = dx * dx + dy2;
        if (d2 >= ro) continue;
        const a = d2 > ri ? ((rr + 0.5 - Math.sqrt(d2)) * 255) | 0 : 255;
        const k = row + px;
        if (buf[k] >>> 24 < a) buf[k] = ((a << 24) | ink) >>> 0;
      }
    }
  }
}

export class DotPortrait {
  constructor(canvas, dots) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dots = dots;
    this.radii = dots.r;
    this.inkHex = '#1C130F';
    this.inkW = inkWord(this.inkHex);
    this.w = 0; this.h = 0; this.dpr = 1;
    this.fx = 0; this.fy = 0; this.scale = 1;
    const n = dots.n;
    this.px = new Float32Array(n);   // per-frame device-px positions and radii
    this.py = new Float32Array(n);
    this.pr = new Float32Array(n);
    this.region = null;              // figure-sized pixel buffer
  }

  set ink(hex) {
    this.inkHex = hex;
    this.inkW = inkWord(hex);
  }

  get ink() { return this.inkHex; }

  // Night draws light dots on a dark ground, so it uses its own dot sizes (otherwise the photo reads as a negative).
  setNight(night) {
    this.radii = night ? this.dots.rn : this.dots.r;
  }

  resize(w, h) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = w; this.h = h;
    this.canvas.width = Math.max(1, Math.round(w * this.dpr));
    this.canvas.height = Math.max(1, Math.round(h * this.dpr));
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.region = null;
  }

  // Where the figure sits inside the canvas, and how big (scale 1 = 620 px wide)
  place(fx, fy, scale) {
    this.fx = fx; this.fy = fy; this.scale = scale;
    this.region = null;
  }

  buffer(key, bw, bh) {
    let b = this[key];
    if (!b || b.w !== bw || b.h !== bh) {
      const img = this.ctx.createImageData(bw, bh);
      b = this[key] = { w: bw, h: bh, img, buf: new Uint32Array(img.data.buffer) };
    }
    return b;
  }

  // The portrait, leaning toward a cursor or tilt offset (sx, sy in -1..1), and reaching toward the
  // cursor at (rx, ry) in canvas px with strength ra (0..1).
  drawFormed(sx = 0, sy = 0, rx = 0, ry = 0, ra = 0) {
    const { dots, scale, fx, fy, dpr } = this;
    const { n, x, y, d } = dots;
    const r = this.radii;
    const m = DEPTH_ROOM * scale + 2;   // room for the largest lean and reach
    const ox = Math.round((fx - m) * dpr), oy = Math.round((fy - m) * dpr);
    const bw = Math.ceil((620 * scale + 2 * m) * dpr), bh = Math.ceil((826 * scale + 2 * m) * dpr);
    const RR = ra > 0 ? (REACH_R * scale) ** 2 : 0; // only dots this close (squared) are worked out
    for (let i = 0; i < n; i++) {
      let X = fx + x[i] * scale + depthShiftX(sx, d[i], scale);
      let Y = fy + y[i] * scale + depthShiftY(sy, d[i], scale);
      let k = 1;
      if ((rx - X) * (rx - X) + (ry - Y) * (ry - Y) < RR) {
        const q = reachShift(X, Y, rx, ry, ra, scale);
        X += q[0]; Y += q[1]; k = q[2];
      }
      this.px[i] = X * dpr - ox;
      this.py[i] = Y * dpr - oy;
      this.pr[i] = r[i] * scale * dpr * k;
    }
    const b = this.buffer('region', bw, bh);
    raster(b.buf, b.w, b.h, n, this.px, this.py, this.pr, this.inkW);
    this.ctx.putImageData(b.img, ox, oy);
  }
}
