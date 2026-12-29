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

  // The portrait at rest. She moves as a whole (Hero.jsx moves her slot), so the dots never move on their own.
  // mult(i), when given, scales dot i's size (0 to 1): the hero uses it to unprint her as the page scrolls.
  drawFormed(mult) {
    const { dots, scale, fx, fy, dpr } = this;
    const { n, x, y } = dots;
    const r = this.radii;
    const ox = Math.round((fx - 2) * dpr), oy = Math.round((fy - 2) * dpr);
    const bw = Math.ceil((FIG_W * scale + 4) * dpr), bh = Math.ceil((FIG_H * scale + 4) * dpr);
    for (let i = 0; i < n; i++) {
      this.px[i] = (fx + x[i] * scale) * dpr - ox;
      this.py[i] = (fy + y[i] * scale) * dpr - oy;
      this.pr[i] = r[i] * scale * dpr * (mult ? mult(i) : 1);
    }
    const b = this.buffer('region', bw, bh);
    raster(b.buf, b.w, b.h, n, this.px, this.py, this.pr, this.inkW);
    this.ctx.putImageData(b.img, ox, oy);
  }
}
