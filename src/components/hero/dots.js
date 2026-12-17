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

// Shift of a point at depth d for a cursor offset s (-1..1): near parts move more (about 10px at most).
export const depthShiftX = (s, d, scale) => s * (2 + 8 * d) * scale;
export const depthShiftY = (s, d, scale) => s * (1 + 4 * d) * scale;

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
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
    this.sx = new Float32Array(n);   // scatter start, css px
    this.sy = new Float32Array(n);
    this.delay = new Float32Array(n);
    this.px = new Float32Array(n);   // per-frame device-px positions and radii
    this.py = new Float32Array(n);
    this.pr = new Float32Array(n);
    this.full = null;                // whole-canvas buffer, only while the dots drift
    this.region = null;              // figure-sized buffer for the formed portrait
    const rand = mulberry32(20260717);
    this.rand = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) this.rand[i] = rand();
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
    this.full = null;
    this.region = null;
  }

  // Where the figure sits inside the canvas, and how big (scale 1 = 620 px wide)
  place(fx, fy, scale) {
    this.fx = fx; this.fy = fy; this.scale = scale;
    this.region = null;
    // Scatter: each dot starts somewhere loose across the hero, biased a little toward its place.
    const { n, x, y } = this.dots;
    const R = this.rand;
    for (let i = 0; i < n; i++) {
      const tx = fx + x[i] * scale, ty = fy + y[i] * scale;
      const rx = R[i * 3] * this.w, ry = R[i * 3 + 1] * this.h;
      this.sx[i] = tx + (rx - tx) * 0.82;
      this.sy[i] = ty + (ry - ty) * 0.82;
      this.delay[i] = R[i * 3 + 2] * 0.28;
    }
  }

  buffer(key, bw, bh) {
    let b = this[key];
    if (!b || b.w !== bw || b.h !== bh) {
      const img = this.ctx.createImageData(bw, bh);
      b = this[key] = { w: bw, h: bh, img, buf: new Uint32Array(img.data.buffer) };
    }
    return b;
  }

  // Drift in from scatter. p runs 0 → 1; each dot eases to a stop on its own little delay.
  drawDrift(p) {
    const { dots, scale, fx, fy, dpr } = this;
    const { n, x, y } = dots;
    const r = this.radii;
    const span = 1 - 0.28;
    for (let i = 0; i < n; i++) {
      let t = (p - this.delay[i]) / span;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const e = 1 - (1 - t) * (1 - t) * (1 - t);
      const tx = fx + x[i] * scale, ty = fy + y[i] * scale;
      this.px[i] = (this.sx[i] + (tx - this.sx[i]) * e) * dpr;
      this.py[i] = (this.sy[i] + (ty - this.sy[i]) * e) * dpr;
      this.pr[i] = r[i] * scale * (0.45 + 0.55 * e) * dpr;
    }
    const b = this.buffer('full', this.canvas.width, this.canvas.height);
    raster(b.buf, b.w, b.h, n, this.px, this.py, this.pr, this.inkW);
    this.ctx.putImageData(b.img, 0, 0);
  }

  // The formed portrait, with the depth shift for a cursor offset (sx, sy in -1..1).
  drawFormed(sx = 0, sy = 0) {
    const { dots, scale, fx, fy, dpr } = this;
    const { n, x, y, d } = dots;
    const r = this.radii;
    if (this.full) {
      // leaving the drift: clear the whole canvas once, then only the figure's area is redrawn
      this.full = null;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    const m = 14 * scale + 2;   // room for the largest depth shift
    const ox = Math.round((fx - m) * dpr), oy = Math.round((fy - m) * dpr);
    const bw = Math.ceil((620 * scale + 2 * m) * dpr), bh = Math.ceil((826 * scale + 2 * m) * dpr);
    for (let i = 0; i < n; i++) {
      this.px[i] = (fx + x[i] * scale + depthShiftX(sx, d[i], scale)) * dpr - ox;
      this.py[i] = (fy + y[i] * scale + depthShiftY(sy, d[i], scale)) * dpr - oy;
      this.pr[i] = r[i] * scale * dpr;
    }
    const b = this.buffer('region', bw, bh);
    raster(b.buf, b.w, b.h, n, this.px, this.py, this.pr, this.inkW);
    this.ctx.putImageData(b.img, ox, oy);
  }
}
