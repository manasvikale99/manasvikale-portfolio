// The portrait, drawn in dots on a Canvas 2D.
// Data: /assets/portrait-dots.png is a hex grid made from the photo (see scripts/README).
//   red   = Day dot radius × 128 (dark dots on linen: bigger where the photo is darker), figure units
//   green = depth from the iPhone portrait-mode depth map (1 far … 255 near; 0 = no dot); only used
//           now to say where there is a dot, since she moves as a whole (2026-12-28)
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
  const x = new Float32Array(n), y = new Float32Array(n), r = new Float32Array(n), rn = new Float32Array(n);
  let k = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = (row * cols + col) * 4;
      if (!px[i + 1]) continue;
      x[k] = STEP / 2 + (row % 2 ? STEP / 2 : 0) + col * STEP;
      y[k] = STEP / 2 + row * ROW_H;
      r[k] = px[i] / 128;
      rn[k] = px[i + 2] / 128;
      k++;
    }
  }
  return { n, x, y, r, rn };
}

// How far each point round the figure is from her nearest dot, in figure units, on a grid of CELL-unit
// squares reaching PAD units past the figure. Used to tell whether the cursor is on her or around her.
const CELL = 4;
const PAD = 240;
export function distanceField(dots) {
  const cols = Math.ceil((FIG_W + 2 * PAD) / CELL), rows = Math.ceil((FIG_H + 2 * PAD) / CELL);
  const f = new Float32Array(cols * rows).fill(1e9);
  for (let i = 0; i < dots.n; i++) {
    const c = ((dots.x[i] + PAD) / CELL) | 0, r = ((dots.y[i] + PAD) / CELL) | 0;
    f[r * cols + c] = 0;
  }
  // two-pass chamfer distance (steps of 1 and √2 cells), close enough for a 200-unit zone
  const D = Math.SQRT2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = r * cols + c; let v = f[k];
    if (c > 0) v = Math.min(v, f[k - 1] + 1);
    if (r > 0) {
      v = Math.min(v, f[k - cols] + 1);
      if (c > 0) v = Math.min(v, f[k - cols - 1] + D);
      if (c < cols - 1) v = Math.min(v, f[k - cols + 1] + D);
    }
    f[k] = v;
  }
  for (let r = rows - 1; r >= 0; r--) for (let c = cols - 1; c >= 0; c--) {
    const k = r * cols + c; let v = f[k];
    if (c < cols - 1) v = Math.min(v, f[k + 1] + 1);
    if (r < rows - 1) {
      v = Math.min(v, f[k + cols] + 1);
      if (c < cols - 1) v = Math.min(v, f[k + cols + 1] + D);
      if (c > 0) v = Math.min(v, f[k + cols - 1] + D);
    }
    f[k] = v;
  }
  let sx = 0, sy = 0;
  for (let i = 0; i < dots.n; i++) { sx += dots.x[i]; sy += dots.y[i]; }
  return {
    // distance in figure units from (fx, fy) to her nearest dot; Infinity beyond the grid
    at(fx, fy) {
      const c = Math.floor((fx + PAD) / CELL), r = Math.floor((fy + PAD) / CELL);
      if (c < 0 || r < 0 || c >= cols || r >= rows) return Infinity;
      return f[r * cols + c] * CELL;
    },
    cx: sx / dots.n, // her centre, in figure units
    cy: sy / dots.n,
  };
}

// Little-endian RGBA as one 32-bit word, alpha in the top byte
function inkWord(hex) {
  const h = hex.replace('#', '');
  const v = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const r = (v >> 16) & 255, g = (v >> 8) & 255, b = v & 255;
  return (b << 16) | (g << 8) | r;
}

// Write anti-aliased discs for dots i0 … i1-1 straight into a pixel buffer, touching only rows
// ylo … yhi-1. For 30,000 small dots this is about 2.5× faster than filling arcs, and it is the
// same cost on every device. The buffer is not cleared here.
function raster(buf, bw, i0, i1, xs, ys, rs, ink, ylo, yhi) {
  for (let i = i0; i < i1; i++) {
    const rr = rs[i];
    if (rr <= 0) continue;
    const cx = xs[i], cy = ys[i];
    const ro = (rr + 0.5) * (rr + 0.5);
    const ri = rr > 0.5 ? (rr - 0.5) * (rr - 0.5) : -1;
    let x0 = (cx - rr - 0.5) | 0, x1 = (cx + rr + 0.5) | 0;
    let y0 = (cy - rr - 0.5) | 0, y1 = (cy + rr + 0.5) | 0;
    if (x1 < 0 || y1 < ylo || x0 >= bw || y0 >= yhi) continue;
    if (x0 < 0) x0 = 0; if (y0 < ylo) y0 = ylo;
    if (x1 >= bw) x1 = bw - 1; if (y1 >= yhi) y1 = yhi - 1;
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

// First dot index whose device y is at least v (the dots run top to bottom, row by row).
function firstAtOrBelow(ys, n, v) {
  let lo = 0, hi = n;
  while (lo < hi) { const m = (lo + hi) >> 1; if (ys[m] < v) lo = m + 1; else hi = m; }
  return lo;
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
    this.px = new Float32Array(n);   // device-px positions and full radii, worked out once per layout
    this.py = new Float32Array(n);
    this.pr = new Float32Array(n);
    this.rr = new Float32Array(n);   // radii while she is unprinting
    this.geo = null;                 // where the figure's pixel box sits in the canvas
    this.full = null;                // the whole print, kept so the unprint only redraws its band
    this.work = null;                // what is on the canvas now
    this.shown = null;               // the band last drawn: [top, bottom) rows; everything above is
                                     // empty and everything below is the whole print
    this.unprint = null;             // { key, band, jit } from setUnprint()
  }

  set ink(hex) {
    this.inkHex = hex;
    this.inkW = inkWord(hex);
    this.full = null;
  }

  get ink() { return this.inkHex; }

  // Night draws light dots on a dark ground, so it uses its own dot sizes (otherwise the photo reads as a negative).
  setNight(night) {
    const r = night ? this.dots.rn : this.dots.r;
    if (r !== this.radii) { this.radii = r; this.geo = null; }
  }

  // Returns false when nothing changed, so the caller can skip a redraw (setting a canvas's
  // size clears it, even to the same size).
  resize(w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w === this.w && h === this.h && dpr === this.dpr) return false;
    this.dpr = dpr;
    this.w = w; this.h = h;
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.geo = null;
    return true;
  }

  // Where the figure sits inside the canvas, and how big (scale 1 = 620 px wide)
  place(fx, fy, scale) {
    if (fx === this.fx && fy === this.fy && scale === this.scale && this.geo) return false;
    this.fx = fx; this.fy = fy; this.scale = scale;
    this.geo = null;
    return true;
  }

  // When each dot goes as the page scrolls (0 top … 1 bottom), and how wide the soft band is.
  setUnprint(key, band) {
    const { n, y } = this.dots;
    let jit = 0;
    for (let i = 0; i < n; i++) jit = Math.max(jit, Math.abs(key[i] - y[i] / FIG_H));
    this.unprint = { key, band, jit };
  }

  prepare() {
    if (this.geo) return this.geo;
    const { dots, scale, fx, fy, dpr } = this;
    const { n, x, y } = dots;
    const r = this.radii;
    const ox = Math.round((fx - 2) * dpr), oy = Math.round((fy - 2) * dpr);
    const bw = Math.ceil((FIG_W * scale + 4) * dpr), bh = Math.ceil((FIG_H * scale + 4) * dpr);
    let rmax = 0;
    for (let i = 0; i < n; i++) {
      this.px[i] = (fx + x[i] * scale) * dpr - ox;
      this.py[i] = (fy + y[i] * scale) * dpr - oy;
      this.pr[i] = r[i] * scale * dpr;
      if (this.pr[i] > rmax) rmax = this.pr[i];
    }
    const mk = () => { const img = this.ctx.createImageData(bw, bh); return { img, buf: new Uint32Array(img.data.buffer) }; };
    this.full = mk();
    this.work = mk();
    this.geo = { ox, oy, bw, bh, rmax: rmax + 1, built: false };
    return this.geo;
  }

  fullPrint() {
    const g = this.prepare();
    if (!g.built || !this.full) {
      if (!this.full) this.full = { img: this.ctx.createImageData(g.bw, g.bh) };
      this.full.buf = new Uint32Array(this.full.img.data.buffer);
      this.full.buf.fill(0);
      raster(this.full.buf, g.bw, 0, this.dots.n, this.px, this.py, this.pr, this.inkW, 0, g.bh);
      g.built = true;
      this.shown = null;
    }
    return this.full;
  }

  // The portrait at a point of leaving the hero: s = 0 whole … 1 gone. She moves as a whole
  // (Hero.jsx moves her slot), so the dots never move on their own; only their size changes.
  // Dots above the soft band are gone, those below it are whole, so only the band's rows are
  // drawn again and only the rows that changed since the last frame are sent to the canvas.
  draw(s = 0) {
    const g = this.prepare();
    const full = this.fullPrint();
    const W = g.bw, H = g.bh;
    let top = 0, bot = 0; // the band in device rows
    let lo = 0, hi = 0;
    const u = this.unprint;
    if (s > 0 && u) {
      hi = s * (1 + u.band);
      lo = hi - u.band;
      const row = (f) => (this.fy + f * FIG_H * this.scale) * this.dpr - g.oy;
      top = Math.max(0, Math.min(H, Math.floor(row(lo - u.jit) - g.rmax)));
      bot = Math.max(top, Math.min(H, Math.ceil(row(hi + u.jit) + g.rmax)));
    }
    const buf = this.work.buf;
    const prev = this.shown;
    // rows that may differ from what is on the canvas
    const d0 = prev ? Math.min(prev[0], top) : 0;
    const d1 = prev ? Math.max(prev[1], bot) : H;
    if (d1 <= d0 && prev) return;
    if (top > d0) buf.fill(0, d0 * W, top * W);
    if (d1 > bot) buf.set(full.buf.subarray(bot * W, d1 * W), bot * W);
    if (bot > top) {
      buf.fill(0, top * W, bot * W);
      const { key, band } = u;
      const i0 = firstAtOrBelow(this.py, this.dots.n, top - g.rmax);
      const i1 = firstAtOrBelow(this.py, this.dots.n, bot + g.rmax);
      const rr = this.rr;
      for (let i = i0; i < i1; i++) {
        const t = (hi - key[i]) / band;
        rr[i] = t <= 0 ? this.pr[i] : t >= 1 ? 0 : this.pr[i] * (1 - t) * (1 - t) * (1 - t);
      }
      raster(buf, W, i0, i1, this.px, this.py, rr, this.inkW, top, bot);
    }
    if (d1 > d0) this.ctx.putImageData(this.work.img, g.ox, g.oy, 0, d0, W, d1 - d0);
    this.shown = [top, bot];
  }

  // Draw again from scratch (after a resize, a theme change or a new ink).
  redraw(s = 0) {
    this.shown = null;
    this.draw(s);
  }
}
