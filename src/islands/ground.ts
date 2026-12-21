import { BAY, Px, dith } from '../art/pixels';
import { hash, smooth } from '../core/noise';
import { GH, GW, HH, HW, N, OX, OY, V } from './geography';

export const seaTile = (fr) => {
  const W = 288,
    H = 180,
    cw = 36,
    ch = 20,
    nx = W / cw,
    ny = H / ch,
    g = new Px(W, H);
  const M = (a, n) => ((a % n) + n) % n;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const px = x + Math.sin((y * Math.PI * 2) / 45) * 3,
        py = y + Math.sin((x * Math.PI * 2) / 48) * 2.2,
        a0 = Math.floor(px / cw),
        b0 = Math.floor(py / ch);
      let f = [1e9, 1e9, 1e9];
      for (let a = a0 - 1; a <= a0 + 1; a++)
        for (let b = b0 - 1; b <= b0 + 1; b++) {
          const A = M(a, nx),
            B = M(b, ny),
            dx = (a + 0.1 + hash(A, B + 40) * 0.8) * cw - px,
            dy = ((b + 0.1 + hash(A + 60, B) * 0.8) * ch - py) * 1.7,
            D = Math.hypot(dx, dy);
          if (D < f[0]) f = [D, f[0], f[1]];
          else if (D < f[1]) f = [f[0], D, f[1]];
          else if (D < f[2]) f[2] = D;
        }
      const e = f[1] - f[0],
        knot = f[2] - f[0];
      g.d[y * W + x] =
        knot < 4.6 && (x + y + fr) & 1 ? 4 : e < 1.25 && (x + y * 2 + fr) % 3 !== 0 && hash(x >> 4, y >> 3) > 0.16 ? 3 + ((x + fr) & 1) : 1;
    }
  return g;
};
export const drawGround = (G, next) => {
  const g = new Px(GW, GH),
    at = (F, u, v) => {
      const i = Math.max(0, Math.min(N - 1, u | 0)),
        j = Math.max(0, Math.min(N - 1, v | 0)),
        p = u - i,
        q = v - j,
        k = i * V + j;
      return (F[k] * (1 - p) + F[k + V] * p) * (1 - q) + (F[k + 1] * (1 - p) + F[k + V + 1] * p) * q;
    };
  for (let Y = 0; Y < GH; Y++)
    for (let X = 0; X < GW; X++) {
      const x = X - OX,
        y = Y - OY,
        u = (x / HW + y / HH) / 2,
        v = (y / HH - x / HW) / 2;
      if (u < 0 || v < 0 || u >= N || v >= N) continue;
      const f = at(G.F, u, v);
      let c = 0;
      if (f < -2) {
        if (next) {
          const e = at(next.F, u, v);
          if (e > 0 && e < 0.16 && (X >> 2) & 1) g.d[Y * GW + X] = 3;
        }
        continue;
      }
      const d = f * 11 + (f < 2 ? (smooth(u * 1.3, v * 1.3) - 0.5) * 6 : 0),
        B = (BAY[(Y & 3) * 4 + (X & 3)] + 0.5) / 16;
      if (d < 0) {
        if (d > -1.6) c = 1;
        else if (B < 0.75 + d / 22) c = d > -8 ? 4 : 3;
        else if (next) {
          const e = at(next.F, u, v);
          if (e > 0 && e < 0.16 && (X >> 2) & 1) c = 3;
        }
      } else if (d < 2) c = 1;
      else if (d < 11 && B > d / 11 + 0.25) c = 3;
      else {
        c = 4;
        const h = hash(x >> 2, y >> 1);
        if (h > 0.972 && (x & 3) < 2) c = x & 3 ? 3 : 2;
        const p = u - Math.round(u),
          q = v - Math.round(v);
        if ((Math.abs(p) < 0.032 || Math.abs(q) < 0.032) && (x & 3) === 0) c = 3;
      }
      g.d[Y * GW + X] = c;
    }
  const cx = (G.gem.i - G.gem.j) * HW,
    cy = (G.gem.i + G.gem.j + 1) * HH;
  for (let y = -24; y <= 24; y++)
    for (let x = -47; x <= 47; x++) {
      const r = Math.hypot(x / 2, y),
        an = Math.atan2(y, x / 2);
      if (r > 22.6) continue;
      let c =
        r > 21.4
          ? 1
          : r > 18
            ? Math.floor(an * 8 + 40) & 1
              ? 4
              : 2
            : r > 16.8
              ? 1
              : r > 14.6
                ? 4
                : r > 11
                  ? Math.abs(Math.sin(an * 4)) > 0.92
                    ? 4
                    : 1
                  : r > 10
                    ? 4
                    : dith(1.2 + ((10 - r) / 10) * 1.5, x, y);
      g.set(OX + cx + x, OY + cy + y, c);
    }
  return g;
};
