import { SHAPES } from '../../config/islands';
import { LANDS } from '../../config/levels';
import { smooth } from '../core/noise';

// ---- Island shape and growth ----
export const N = 88,
  HW = 16,
  HH = 8,
  C = 44,
  V = N + 1;
export const toXY = (u, v) => [((u - v) / 1.414) * 1.2, (u + v - 2 * C) / 1.414 / 1.2],
  toUV = (x, y) => {
    const a = y * 1.2 * 1.414,
      b = (x / 1.2) * 1.414;
    return [C + (a + b) / 2, C + (a - b) / 2];
  };
export const GEO = {},
  BASE = {};
export const countLand = (F): [Uint8Array, number] => {
  const L = new Uint8Array(N * N);
  let n = 0;
  for (let i = 1; i < N - 1; i++)
    for (let j = 1; j < N - 1; j++)
      if (F[i * V + j] > 0.4 && F[(i + 1) * V + j] > 0.4 && F[i * V + j + 1] > 0.4 && F[(i + 1) * V + j + 1] > 0.4) {
        L[i * N + j] = 1;
        n++;
      }
  return [L, n];
};
export const baseOf = (shape) => {
  if (BASE[shape]) return BASE[shape];
  const S = SHAPES[shape],
    F = new Float32Array(V * V),
    W = new Float32Array(V * V);
  for (let i = 0; i < V; i++)
    for (let j = 0; j < V; j++) W[i * V + j] = (smooth(i / 6 + 3, j / 6 + 8) - 0.5) * 6 + (smooth(i / 2.2, j / 2.2) - 0.5) * 1.6;
  let lo = 0.6,
    hi = 1.6;
  for (let k = 0; k < 14; k++) {
    const z = (lo + hi) / 2;
    for (let i = 0; i < V; i++)
      for (let j = 0; j < V; j++) {
        const [x, y] = toXY(i, j);
        F[i * V + j] = S.f(x / z, y / z) * z + W[i * V + j];
      }
    countLand(F)[1] < LANDS[LANDS.length - 1].squares ? (lo = z) : (hi = z);
  }
  const g = toUV(S.gem[0] * hi, S.gem[1] * hi).map(Math.round),
    gem = { i: g[0], j: g[1], r: 1 },
    D = new Float32Array(V * V).fill(1e6);
  D[gem.i * V + gem.j] = 0;
  const wet = S.hop ? 1.15 : 5; // walking distance from the gemstone decides what appears first
  for (let more = true, pass = 0; more && pass < 60; pass++) {
    more = false;
    for (let a = 0; a < V * V; a++) {
      const q = pass & 1 ? V * V - 1 - a : a,
        i = (q / V) | 0,
        j = q % V,
        m = F[q] > 0 ? 1 : wet;
      for (let di = -1; di <= 1; di++)
        for (let dj = -1; dj <= 1; dj++) {
          const x = i + di,
            y = j + dj;
          if (x < 0 || y < 0 || x >= V || y >= V || (!di && !dj)) continue;
          const d = D[x * V + y] + (di && dj ? 1.414 : 1) * m;
          if (d < D[q] - 1e-4) {
            D[q] = d;
            more = true;
          }
        }
    }
  }
  for (let i = 0; i < V; i++)
    for (let j = 0; j < V; j++) {
      const near = Math.min(1, D[i * V + j] / 8);
      D[i * V + j] += (smooth(i / 4 + 50, j / 4) - 0.5) * 4 * near;
    }
  return (BASE[shape] = { F, D, gem });
};
export const geo = (shape, k) => {
  const key = shape + k;
  if (GEO[key]) return GEO[key];
  const b = baseOf(shape),
    last = k >= LANDS.length - 1,
    F = new Float32Array(V * V),
    fill = (R) => {
      for (let q = 0; q < V * V; q++) F[q] = Math.min(b.F[q], R - b.D[q]);
    };
  if (last) F.set(b.F);
  else {
    let lo = 3,
      hi = 140;
    for (let n = 0; n < 16; n++) {
      const R = (lo + hi) / 2;
      fill(R);
      countLand(F)[1] < LANDS[k].squares ? (lo = R) : (hi = R);
    }
    fill(hi);
  }
  const [land, n] = countLand(F);
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++)
      if (land[i * N + j]) {
        const x = (i - j) * HW,
          y = (i + j + 1) * HH;
        x0 = Math.min(x0, x - 16);
        x1 = Math.max(x1, x + 16);
        y0 = Math.min(y0, y - 8);
        y1 = Math.max(y1, y + 8);
      }
  return (GEO[key] = { land, n, F, gem: b.gem, box: [x0, y0, x1, y1] });
};
export const onLand = (g, i, j) => i >= 0 && j >= 0 && i < N && j < N && g.land[i * N + j] === 1;
export const nearGem = (g, i, j, s) =>
  i + s > g.gem.i - g.gem.r && i <= g.gem.i + g.gem.r && j + s > g.gem.j - g.gem.r && j <= g.gem.j + g.gem.r;
export const OX = 850,
  OY = 60,
  GW = 1700,
  GH = 1420;
