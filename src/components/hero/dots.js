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
  easeEdgeDepth(px, cols, rows, d);
  return { n, x, y, r, rn, d };
}

// The dots are printed on a paper cut-out of her figure, and the cut-out moves as one piece at the
// outline's depth (EDGE_DEPTH). So that no dot slides off the paper as she turns, dots near the outline
// ease to that depth; further in (the face, the front curls) they keep their own.
export const EDGE_DEPTH = 0.52; // median depth of the outline dots in portrait-dots.png
const EDGE_EASE = 10;           // grid steps over which the depth eases back to the dot's own

function easeEdgeDepth(px, cols, rows, d) {
  const idx = new Int32Array(cols * rows).fill(-1);
  let k = 0;
  for (let i = 0, c = 0; i < px.length; i += 4, c++) if (px[i + 1]) idx[c] = k++;
  const dist = new Int32Array(cols * rows).fill(-1);
  const queue = new Int32Array(cols * rows);
  let head = 0, tail = 0;
  const has = (row, col) => row >= 0 && col >= 0 && row < rows && col < cols && idx[row * cols + col] >= 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (!has(row, col)) continue;
      let edge = false;
      for (let dy = -1; dy <= 1 && !edge; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && !has(row + dy, col + dx)) { edge = true; break; }
      if (edge) { dist[row * cols + col] = 0; queue[tail++] = row * cols + col; }
    }
  }
  while (head < tail) {
    const c = queue[head++], row = (c / cols) | 0, col = c % cols;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!(dx || dy) || !has(row + dy, col + dx)) continue;
      const nc = (row + dy) * cols + col + dx;
      if (dist[nc] < 0) { dist[nc] = dist[c] + 1; queue[tail++] = nc; }
    }
  }
  for (let c = 0; c < cols * rows; c++) {
    const i = idx[c];
    if (i < 0) continue;
    let t = Math.min(1, dist[c] / EDGE_EASE);
    t = t * t * (3 - 2 * t);
    d[i] = EDGE_DEPTH + (d[i] - EDGE_DEPTH) * t;
  }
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

// Shift of a point at depth d for a cursor (or tilt) offset s (-1..1): the face and front curls move
// up to about 28 px, the hair at the back about 5 px ("turns and layers", chosen 2026-12-27).
export const depthShiftX = (s, d, scale) => s * (5 + 23 * d) * scale;
export const depthShiftY = (s, d, scale) => s * (3 + 13 * d) * scale;
// Room the canvas keeps round the figure for the largest shift
export const DEPTH_ROOM = 34;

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

  // The portrait, with the depth shift for a cursor or tilt offset (sx, sy in -1..1).
  drawFormed(sx = 0, sy = 0) {
    const { dots, scale, fx, fy, dpr } = this;
    const { n, x, y, d } = dots;
    const r = this.radii;
    const m = DEPTH_ROOM * scale + 2;   // room for the largest depth shift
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
