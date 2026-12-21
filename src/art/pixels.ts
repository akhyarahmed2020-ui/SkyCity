import { PAL } from '../../config/palette';
import { hash } from '../core/noise';

// ---- Pixel art engine: 4 greys, light from the left, 32x16 squares ----
export const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dith = (v, x, y) => Math.max(1, Math.min(4, Math.floor(v + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16)));
export const RGB = PAL.map((p) => (p ? parseInt(p.slice(1), 16) : 0));
export class Px {
  w: number;
  h: number;
  k: number;
  s: number;
  d: Uint8Array;
  top?: number; // first row with a drawing in it, found when first needed
  constructor(w, h, k = 16, s = 1) {
    this.w = w;
    this.h = h;
    this.k = k;
    this.s = s;
    this.d = new Uint8Array(w * h);
  }
  set(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
  }
  get(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0;
  }
  P(x, y, z) {
    return [this.w / 2 + (x - y) * this.k, this.h - 1 - this.k * this.s + ((x + y) * this.k) / 2 - z];
  }
  line(a, b, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) this.set(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, c);
  }
  poly(pts, pat, edge = 1) {
    const f = typeof pat === 'function' ? pat : () => pat,
      ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k],
          b = pts[(k + 1) % pts.length];
        if (a[1] <= y + 0.01 !== b[1] <= y + 0.01) xs.push(a[0] + ((y + 0.01 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          const c = f(x, y);
          if (c) this.set(x, y, c);
        }
    }
    if (edge) pts.forEach((p, k) => this.line(p, pts[(k + 1) % pts.length], edge));
  }
  box(x0, y0, x1, y1, z0, z1, l, r, t) {
    const P = (a, b, c) => this.P(a, b, c);
    this.poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], l);
    this.poly([P(x1, y1, z0), P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1)], r);
    this.poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], t);
  }
  // pitched roof. side 0: slope faces left, 1: slope faces right
  gable(x0, y0, x1, y1, z, h, roof, wall, side = 0, o = 0.06) {
    const sw = side ? (a, b, c) => this.P(b, a, c) : (a, b, c) => this.P(a, b, c);
    if (side) [x0, y0, x1, y1] = [y0, x0, y1, x1];
    const m = (y0 + y1) / 2,
      dz = (o * this.k) / 5;
    this.poly([sw(x1, y0, z), sw(x1, y1, z), sw(x1, m, z + h)], wall);
    this.poly([sw(x0 - o, y1 + o, z - dz), sw(x1 + o, y1 + o, z - dz), sw(x1 + o, m, z + h + 1), sw(x0 - o, m, z + h + 1)], roof);
    this.line(sw(x1 + o, m, z + h + 1), sw(x1 + o, y0 - o, z - dz), 1);
  }
  pyr(x0, y0, x1, y1, z, h, l, r) {
    const P = (a, b, c) => this.P(a, b, c),
      t = P((x0 + x1) / 2, (y0 + y1) / 2, z + h);
    this.poly([P(x0, y1, z), P(x1, y1, z), t], l);
    this.poly([P(x1, y1, z), P(x1, y0, z), t], r);
  }
  rect(side, o, dx, dz, w, h, f) {
    for (let a = 0; a < w; a++)
      for (let b = 0; b < h; b++) {
        const c = typeof f === 'function' ? f(a, b) : f;
        if (c) this.set(Math.round(o[0]) + dx + a, Math.round(o[1]) + Math.floor((dx + a) / 2) * (side ? -1 : 1) - dz - b, c);
      }
  }
  win(side, o, dx, dz, w = 5, h = 6) {
    this.rect(side, o, dx, dz, w, h, (a, b) =>
      a === 0 || b === 0 || a === w - 1 || b === h - 1 ? 1 : a === w >> 1 ? 4 : b === h - 2 ? 3 : 2,
    );
  }
  blob(cx, cy, rx, ry, tip = 0, base = 3.1) {
    const inn = (x, y) => {
      const v = (y - cy) / ry;
      const k = rx * (1 - (v < 0 ? tip * -v : 0));
      const u = (x - cx) / Math.max(0.8, k);
      return u * u + v * v <= 1;
    };
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (inn(x, y)) {
          const e = !(inn(x - 1, y) && inn(x + 1, y) && inn(x, y - 1) && inn(x, y + 1));
          this.set(x, y, e ? 1 : dith(base - ((x - cx) / rx) * 1.35 - ((y - cy) / ry) * 0.7 + (hash(x, y) - 0.5) * 0.7, x, y));
        }
  }
  disc(cx, cy, rx, h, top, side) {
    const ry = rx / 2;
    for (let x = -rx; x <= rx; x++) {
      const e = Math.sqrt(Math.max(0, 1 - (x * x) / rx / rx)) * ry;
      for (let y = Math.round(cy - e); y <= cy + e + h; y++) {
        const on = y <= cy + e;
        this.set(
          cx + x,
          y,
          Math.abs(x) >= rx - 0.5 || y < cy - e + 1 || y > cy + e + h - 1 || (on && y > cy + e - 1)
            ? 1
            : on
              ? typeof top === 'function'
                ? top(x, y)
                : top
              : typeof side === 'function'
                ? side(x, y)
                : side,
        );
      }
    }
  }
  dome(cx, cy, r, f) {
    for (let x = -r; x <= r; x++) {
      const t = Math.sqrt(r * r - x * x),
        b = Math.sqrt(Math.max(0, r * r - x * x)) / 2;
      for (let y = Math.round(cy - t); y <= cy + b; y++)
        this.set(cx + x, y, Math.abs(x) >= r - 0.5 || y < cy - t + 1 || y > cy + b - 1 ? 1 : f(x, y - cy));
    }
  }
  pine(cx, by, w, h, t = 0) {
    // layered fir tree
    for (let y = 0; y < h; y++) {
      const q = y / h,
        r = Math.max(0.6, (((y % 5) / 5) * 0.45 + q * 0.75) * w);
      for (let x = -Math.floor(r); x <= r; x++)
        this.set(cx + x, by - 2 - h + y, Math.abs(x) > r - 1.1 ? 1 : x < -r * 0.15 ? dith(3.3, x & 7, y) : dith(1.7 + t, x & 7, y));
    }
    this.set(cx, by - 1, 1);
    this.set(cx, by - 2, 1);
    this.set(cx, by, 1);
  }
  shadow(cx, cy, rx) {
    for (let y = -Math.ceil(rx / 2); y <= rx / 2; y++)
      for (let x = -rx; x <= rx; x++)
        if (x * x + y * y * 4 <= rx * rx && (x + y) & 1) {
          const X = Math.round(cx + x),
            Y = Math.round(cy + y);
          if (!this.get(X, Y)) this.set(X, Y, 3);
        }
  }
  canvas() {
    const c = document.createElement('canvas');
    c.width = this.w;
    c.height = this.h;
    const x = c.getContext('2d'),
      im = x.createImageData(this.w, this.h),
      D = im.data;
    for (let k = 0; k < this.d.length; k++) {
      const v = this.d[k];
      if (v) {
        const n = RGB[v];
        D[k * 4] = n >> 16;
        D[k * 4 + 1] = (n >> 8) & 255;
        D[k * 4 + 2] = n & 255;
        D[k * 4 + 3] = 255;
      }
    }
    x.putImageData(im, 0, 0);
    return c;
  }
}
