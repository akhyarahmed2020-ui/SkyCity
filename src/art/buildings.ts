import { Px, dith } from './pixels';
import { ring } from '../construction/placement';
import { hash } from '../core/noise';

export const shd = (x, y) => dith(3.25, x, y),
  shd2 = (x, y) => dith(2.7, x, y),
  plank = (x, y) => (x % 3 === 0 ? 3 : 4),
  plankS = (x, y) => (x % 3 === 0 ? 2 : 3);
export const roofA = (x, y) => ((x + y) & 1 ? 3 : dith(3.35, x, y)),
  roofB = (x, y) => ((x + y) & 1 ? 2 : 3),
  roofC = (x, y) => ((x + y) & 1 ? 2 : 1),
  tin = (x, y) => (x % 3 === 0 ? 2 : 3),
  thatch = (x, y) => (hash(x, y >> 1) > 0.7 ? 2 : dith(3.4, x, y));
export const brick = (v, k = 0) => (x, y) => {
  const q = Math.floor(y + (k ? x / 2 : -x / 2));
  return ((q % 4) + 4) % 4 === 0 || (x + (Math.floor(q / 4) & 1) * 3) % 6 === 0 ? Math.max(1, Math.floor(v) - 1) : dith(v, x, y);
};
export const ROOF = [roofA, roofB, roofA, roofC];
// small windows: one dark block each, like tiny pixel towns
export const pane = (g, s, o, dx, dz, w = 2, h = 3) => g.rect(s, o, dx, dz, w, h, 1);
export const gridWin = (g, s, o, n, step, x0, z0, zn, zs, w = 2, h = 3) => {
  for (let a = 0; a < n; a++) for (let b = 0; b < zn; b++) pane(g, s, o, x0 + a * step, z0 + b * zs, w, h);
};
export const crop = (g, k, tall) => {
  for (let u = 0.07; u < 0.95; u += 0.075)
    for (let v = 0.07; v < 0.95; v += 0.055) {
      const p = g.P(u + (hash(u * 99, v * 99) - 0.5) * 0.02, v, 0);
      if (tall) {
        g.set(p[0], p[1], 1);
        g.set(p[0], p[1] - 1, 1);
        g.set(p[0] - 1, p[1] - 2, 2);
        g.set(p[0], p[1] - 3, 3);
        g.set(p[0] + 1, p[1] - 2, 1);
      } else {
        g.set(p[0], p[1], 1);
        g.set(p[0], p[1] - 1, 2);
      }
    }
};
export const fence = (g, x0, y0, x1, y1) => {
  const n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 12);
  for (let k = 0; k <= n; k++) {
    const p = g.P(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, 0);
    g.set(p[0], p[1], 1);
    g.set(p[0], p[1] - 1, 1);
    g.set(p[0], p[1] - 2, 1);
  }
  g.line(g.P(x0, y0, 2), g.P(x1, y1, 2), 1);
};
// Each entry draws one stage: (g, variant). Swap any of these for finished art later.
export const ART: Record<string, ((g: any, v?: any) => void)[]> = {
  house: [
    (g, v) => {
      const s = v & 1;
      g.box(0.24, 0.24, 0.76, 0.76, 0, 5, plank, plankS, 3);
      g.gable(0.24, 0.24, 0.76, 0.76, 5, 9, thatch, shd, s, 0.08);
      g.rect(s, g.P(...(s ? [0.76, 0.76] : [0.24, 0.76]), 0), 3, 0, 3, 4, 1);
      g.shadow(31, g.h - 10, 5);
    },
    (g, v) => {
      const s = v & 1,
        r = ROOF[v];
      g.box(0.14, 0.16, 0.86, 0.84, 0, 9, 4, shd, 3);
      g.box(0.3, 0.3, 0.42, 0.42, 14, 23, 4, 2, 1);
      g.gable(0.14, 0.16, 0.86, 0.84, 9, 9, r, s ? 4 : shd, s);
      const a = g.P(0.14, 0.84, 0),
        b = g.P(0.86, 0.84, 0);
      pane(g, 0, a, 2, 3);
      g.rect(0, a, 5, 0, 3, 6, 1);
      pane(g, 0, a, 9, 3);
      pane(g, 1, b, 2, 3);
      pane(g, 1, b, 7, 3);
      pane(g, s ? 0 : 1, s ? a : b, 5, 11, 2, 2);
      g.blob(7, g.h - 7, 3, 2.4);
    },
    (g, v) => {
      const s = v & 1,
        r = ROOF[v];
      g.box(0.12, 0.14, 0.88, 0.86, 0, 20, 4, shd, 3);
      g.box(0.28, 0.28, 0.4, 0.4, 24, 35, 4, 2, 1);
      g.gable(0.12, 0.14, 0.88, 0.86, 20, 10, r, s ? 4 : shd, s);
      const a = g.P(0.12, 0.86, 0),
        b = g.P(0.88, 0.86, 0);
      gridWin(g, 0, a, 3, 4, 1, 12, 1, 8);
      pane(g, 0, a, 1, 4);
      g.rect(0, a, 5, 0, 3, 7, 1);
      pane(g, 0, a, 9, 4);
      g.rect(0, a, 0, 9, 12, 1, 3);
      gridWin(g, 1, b, 3, 4, 1, 4, 2, 8);
      pane(g, s ? 0 : 1, s ? a : b, 5, 22, 2, 3);
      g.blob(36, g.h - 7, 3, 2.4);
    },
    (g, v) => {
      g.box(0.12, 0.12, 0.88, 0.88, 0, 8, 4, shd2, 3);
      g.box(0.17, 0.17, 0.83, 0.83, 8, 50, 4, shd, 4);
      const a = g.P(0.17, 0.83, 0),
        b = g.P(0.83, 0.83, 0);
      gridWin(g, 0, a, 3, 3, 1, 11, 6, 6, 2, 3);
      gridWin(g, 1, b, 3, 3, 2, 11, 6, 6, 2, 3);
      g.rect(0, g.P(0.12, 0.88, 0), 4, 0, 4, 6, 1);
      pane(g, 1, g.P(0.88, 0.88, 0), 3, 2, 6, 4);
      if (v & 1) {
        g.box(0.3, 0.3, 0.7, 0.7, 50, 56, 4, 2, 3);
        const p = g.P(0.5, 0.5, 56);
        g.line(p, [p[0], p[1] - 10], 1);
        g.set(p[0] - 1, p[1] - 7, 1);
        g.set(p[0] + 1, p[1] - 7, 1);
      } else g.pyr(0.13, 0.13, 0.87, 0.87, 50, 15, roofB, roofC);
    },
  ],
  shop: [
    (g) => {
      g.box(0.24, 0.3, 0.76, 0.74, 0, 5, 4, shd, 4);
      [0.2, 0.8].forEach((x) => g.line(g.P(x, 0.84, 0), g.P(x, 0.84, 9), 1));
      const P = (a, b, c) => g.P(a, b, c);
      g.poly([P(0.16, 0.88, 8), P(0.84, 0.88, 8), P(0.84, 0.2, 14), P(0.16, 0.2, 14)], (x, y) => ((x >> 1) % 3 === 0 ? 2 : 4));
      g.poly([P(0.84, 0.88, 8), P(0.84, 0.2, 14), P(0.84, 0.2, 9)], 2);
    },
    (g, v) => {
      g.box(0.12, 0.12, 0.88, 0.84, 0, 12, 4, shd, 3);
      g.box(0.2, 0.2, 0.55, 0.5, 12, 16, 4, 2, 3);
      const P = (a, b, c) => g.P(a, b, c),
        a = P(0.12, 0.84, 0),
        b = P(0.88, 0.84, 0);
      g.rect(0, a, 2, 1, 5, 4, 1);
      g.rect(0, a, 8, 0, 3, 5, 1);
      g.poly([P(0.1, 0.98, 6), P(0.9, 0.98, 6), P(0.9, 0.84, 9), P(0.1, 0.84, 9)], (x) => ((x >> 1) & 1 ? 2 : 4));
      pane(g, 1, b, 2, 3, 3, 4);
      pane(g, 1, b, 7, 3, 3, 4);
      g.rect(1, b, 3, 13, 7, 4, (x, y) => (x % 6 && y % 3 ? 4 : 1));
    },
    (g, v) => {
      g.box(0.08, 0.14, 0.92, 0.86, 0, 14, 4, shd, 3);
      const P = (a, b, c) => g.P(a, b, c),
        arc = (x) => {
          const o = [];
          for (let k = 0; k <= 8; k++) {
            const t = (k / 8) * Math.PI;
            o.push(P(x, 0.5 + Math.cos(t) * 0.38, 14 + Math.sin(t) * 11));
          }
          return o;
        },
        A = arc(0.08),
        B = arc(0.94);
      g.poly([...B.slice(0, 6), ...A.slice(0, 6).reverse()], v & 1 ? roofB : roofA);
      g.poly(B, shd);
      [2, 4].forEach((k) => g.line(A[k], B[k], 2));
      const a = P(0.08, 0.86, 0),
        b = P(0.92, 0.86, 0);
      for (let k = 0; k < 3; k++) g.rect(0, a, 1 + k * 4, 0, 3, 8, (x, y) => (y === 7 && x !== 1 ? 0 : 1));
      gridWin(g, 1, b, 3, 4, 1, 4, 1, 1, 2, 5);
      g.rect(1, b, 4, 15, 4, 4, 1);
    },
    (g, v) => {
      g.box(0.1, 0.1, 0.9, 0.9, 0, 22, 4, shd, 4);
      g.box(0.18, 0.18, 0.78, 0.78, 22, 42, 4, shd, 4);
      g.box(0.28, 0.28, 0.66, 0.66, 42, 56, 4, shd, 3);
      const a = g.P(0.1, 0.9, 0),
        b = g.P(0.9, 0.9, 0);
      for (let z = 9; z < 21; z += 4) {
        g.rect(0, a, 1, z, 11, 2, 1);
        g.rect(1, b, 1, z, 11, 2, 1);
      }
      g.rect(0, a, 2, 0, 9, 6, (x, y) => (x % 4 === 3 ? 4 : 1));
      g.rect(1, b, 2, 1, 9, 5, 1);
      const c = g.P(0.18, 0.78, 22),
        d = g.P(0.78, 0.78, 22);
      for (let z = 2; z < 18; z += 4) {
        g.rect(0, c, 1, z, 8, 2, 1);
        g.rect(1, d, 1, z, 8, 2, 1);
      }
      const e = g.P(0.66, 0.66, 44);
      g.rect(1, e, 1, 1, 4, 9, 1);
      g.rect(0, g.P(0.28, 0.66, 44), 1, 2, 4, 6, 2);
      const p = g.P(0.47, 0.47, 56);
      g.line(p, [p[0], p[1] - 12], 1);
      g.blob(p[0], p[1] - 13, 2, 2);
    },
  ],
  workshop: [
    (g) => {
      g.box(0.2, 0.16, 0.78, 0.6, 0, 13, 1, plankS, 3);
      const P = (a, b, c) => g.P(a, b, c);
      g.poly([P(0.14, 0.68, 12), P(0.84, 0.68, 12), P(0.84, 0.1, 22), P(0.14, 0.1, 22)], tin);
      g.poly([P(0.84, 0.68, 12), P(0.84, 0.1, 22), P(0.84, 0.1, 13)], plankS);
      [0.2, 0.8].forEach((x) => g.line(P(x, 0.66, 0), P(x, 0.66, 12), 1));
      g.box(0.22, 0.74, 0.38, 0.9, 0, 8, plank, 2, 4);
      g.box(0.48, 0.78, 0.6, 0.9, 0, 5, 4, 2, 3);
      g.box(0.86, 0.4, 0.96, 0.7, 0, 4, 4, 2, 3);
    },
    (g) => {
      g.box(0.1, 0.14, 0.86, 0.82, 0, 19, brick(3.9), brick(3, 1), 3);
      const P = (a, b, c) => g.P(a, b, c);
      for (let k = 0; k < 3; k++) {
        const x = 0.1 + k * 0.2533,
          e = x + 0.2533;
        g.poly([P(x, 0.82, 19), P(e, 0.82, 19), P(x, 0.82, 31)], 4);
        g.poly([P(x, 0.82, 31), P(e, 0.82, 19), P(e, 0.14, 19), P(x, 0.14, 31)], tin);
      }
      const a = P(0.1, 0.82, 0),
        b = P(0.86, 0.82, 0);
      g.win(0, a, 3, 6, 7, 7);
      g.rect(0, a, 13, 0, 9, 13, (x, y) => (x % 8 === 0 || y === 12 ? 1 : y % 3 ? 3 : 2));
      g.win(1, b, 3, 7, 5, 7);
      g.win(1, b, 12, 7, 5, 7);
      g.box(0.14, 0.86, 0.26, 0.97, 0, 6, plank, 2, 4);
      g.box(0.32, 0.88, 0.42, 0.97, 0, 4, plank, 2, 4);
    },
    (g) => {
      const P = (a, b, c) => g.P(a, b, c);
      [
        [0.1, 74],
        [0.4, 64],
      ].forEach(([x, h]) => {
        g.box(x, 0.06, x + 0.15, 0.21, 0, h, brick(3.7), brick(2.4, 1), 1);
        g.box(x - 0.02, 0.04, x + 0.17, 0.23, h - 6, h - 3, 4, 2, 3);
      });
      g.box(0.06, 0.3, 0.92, 0.88, 0, 26, brick(3.9), brick(3, 1), 3);
      for (let k = 0; k < 3; k++) {
        const x = 0.06 + k * 0.2866,
          e = x + 0.2866;
        g.poly([P(x, 0.88, 26), P(e, 0.88, 26), P(x, 0.88, 39)], 4);
        g.poly([P(x, 0.88, 39), P(e, 0.88, 26), P(e, 0.3, 26), P(x, 0.3, 39)], tin);
      }
      const a = P(0.06, 0.88, 0),
        b = P(0.92, 0.88, 0);
      g.rect(0, a, 3, 0, 10, 13, (x, y) => (x % 9 === 0 || y === 12 ? 1 : y % 3 ? 3 : 2));
      g.win(0, a, 16, 3, 8, 8);
      [3, 11, 19].forEach((d) => g.win(0, a, d, 16, 6, 7));
      [3, 10].forEach((d) => {
        g.win(1, b, d, 4, 5, 7);
        g.win(1, b, d, 15, 5, 7);
      });
    },
    (g) => {
      const P = (a, b, c) => g.P(a, b, c);
      g.box(0.06, 0.06, 0.94, 0.94, 0, 12, 4, shd, 4);
      const tank = (x, y) => {
        const p = P(x, y, 12);
        for (let z = 0; z < 16; z++)
          for (let q = -7; q <= 7; q++)
            g.set(
              p[0] + q,
              p[1] - z + Math.sqrt(49 - q * q) * 0.4,
              Math.abs(q) === 7 || z === 0 || z === 9 ? 1 : dith(3.6 - q * 0.2, q & 7, z),
            );
        g.blob(p[0], p[1] - 16, 7, 4, 0, 3.4);
      };
      g.box(0.26, 0.16, 0.74, 0.62, 12, 66, 4, shd, 4);
      const a = P(0.26, 0.62, 12),
        b = P(0.74, 0.62, 12);
      for (let z = 3; z < 50; z += 5) {
        g.rect(0, a, 2, z, 12, 3, 1);
        g.rect(1, b, 2, z, 11, 3, 1);
      }
      g.box(0.34, 0.24, 0.66, 0.54, 66, 76, 4, 2, 3);
      const p = P(0.5, 0.39, 76);
      g.line(p, [p[0], p[1] - 16], 1);
      [4, 8, 12].forEach((q, n) => g.line([p[0] - 3 + n, p[1] - q], [p[0] + 3 - n, p[1] - q], 1));
      tank(0.2, 0.82);
      tank(0.86, 0.82);
      const e = P(0.06, 0.94, 0),
        f = P(0.94, 0.94, 0);
      for (let k = 0; k < 4; k++) {
        pane(g, 0, e, 3 + k * 6, 3, 4, 5);
        pane(g, 1, f, 3 + k * 6, 3, 4, 5);
      }
    },
  ],
  farm: [
    (g) => {
      crop(g, 1, false);
      fence(g, 0.03, 0.97, 0.97, 0.97);
      fence(g, 0.97, 0.97, 0.97, 0.03);
      g.box(0.06, 0.06, 0.24, 0.24, 0, 6, plank, plankS, 3);
      g.gable(0.06, 0.06, 0.24, 0.24, 6, 5, thatch, shd);
    },
    (g) => {
      crop(g, 1, true);
      fence(g, 0.03, 0.97, 0.97, 0.97);
      fence(g, 0.97, 0.97, 0.97, 0.03);
      g.box(0.08, 0.08, 0.36, 0.32, 0, 9, plank, plankS, 3);
      g.gable(0.08, 0.08, 0.36, 0.32, 9, 8, roofB, shd);
    },
    (g) => {
      crop(g, 1, true);
      const P = (a, b, c) => g.P(a, b, c);
      g.box(0.08, 0.06, 0.44, 0.36, 0, 12, 4, shd, 3);
      g.gable(0.08, 0.06, 0.44, 0.36, 12, 10, roofB, shd);
      g.rect(0, P(0.08, 0.36, 0), 4, 0, 5, 7, 1);
      for (const y of [0.42, 0.7]) {
        const glass = (x, q) => (x % 5 === 0 ? 1 : dith(3.7, x, q));
        g.box(0.36, y, 0.92, y + 0.22, 0, 7, glass, glass, 4);
        g.gable(0.36, y, 0.92, y + 0.22, 7, 6, glass, 4, 0, 0.01);
      }
      fence(g, 0.03, 0.97, 0.97, 0.97);
      fence(g, 0.97, 0.97, 0.97, 0.03);
    },
    (g) => {
      crop(g, 1, true);
      fence(g, 0.03, 0.97, 0.97, 0.97);
      fence(g, 0.97, 0.97, 0.97, 0.03);
      let z = 0;
      for (let k = 0; k < 5; k++) {
        const q = 0.16 + k * 0.035;
        g.box(
          q,
          q,
          1 - q,
          1 - q,
          z,
          z + 9,
          (x) => (x % 5 === 0 ? 1 : 4),
          (x) => (x % 5 === 0 ? 1 : 3),
          4,
        );
        const n = 9 - k;
        for (let a = 0; a <= n; a++) {
          let p = g.P(q + ((1 - 2 * q) * a) / n, 1 - q, z + 10);
          g.blob(p[0], p[1], 2, 2.3);
          p = g.P(1 - q, q + ((1 - 2 * q) * a) / n, z + 10);
          g.blob(p[0], p[1], 2, 2.3, 0, 2.3);
        }
        z += 13;
      }
      g.box(0.4, 0.4, 0.6, 0.6, z - 4, z + 8, 4, 2, 3);
    },
  ],
  tree: [
    (g, v) => {
      const y = g.h - 8;
      [
        [-6, 1],
        [5, -2],
        [1, 4],
      ]
        .slice(0, 2 + (v & 1))
        .forEach(([x, d]) => {
          g.line([20 + x, y + d], [20 + x, y + d - 4], 1);
          g.blob(20 + x, y + d - 5, 2, 2);
        });
    },
    (g, v) => {
      const y = g.h - 7,
        x = 17 + v * 2;
      if (v & 1) g.pine(x, y, 5, 15);
      else {
        g.line([x, y], [x, y - 5], 1);
        g.blob(x, y - 11, 4.4, 7.4, 0.5);
      }
      g.shadow(x + 3, y, 4);
    },
    (g, v) => {
      const y = g.h - 6;
      const T = (x, d, p) => {
        if (p) g.pine(x, y + d, 5, 15);
        else {
          g.line([x, y + d], [x, y + d - 5], 1);
          g.blob(x, y + d - 11, 4.4, 7.4, 0.5);
        }
        g.shadow(x + 3, y + d, 4);
      };
      T(20, -7, v & 1);
      T(12, -2, v & 2);
      T(27, -2, !(v & 1));
      if (v > 1) T(20, 3, 0);
    },
    (g) => {
      const y = g.h - 6;
      g.shadow(22, y, 12);
      g.poly(
        [
          [16, y],
          [18, y - 16],
          [22, y - 16],
          [25, y],
        ],
        (a, b) => dith(3 - (a - 16) / 5, a, b),
      );
      g.blob(28, y - 21, 8, 7);
      g.blob(12, y - 22, 8, 8);
      g.blob(20, y - 33, 11, 11);
      g.blob(18, y - 19, 7, 5);
    },
  ],
  lake: [
    () => {},
    (g, v) => {
      [
        [14, -9],
        [24, -7],
        [19, -4],
        [21, -12],
      ].forEach(([x, y], k) => {
        y += g.h;
        g.line([x - 2, y], [x + 2, y], 4);
        g.line([x - 1, y + 1], [x + 2, y + 1], 3);
        if (k < 2) {
          g.set(x, y - 1, 4);
          g.set(x, y - 2, 3);
        }
      });
    },
    (g) => {
      const y = g.h - 8;
      g.poly(
        [
          [11, y - 1],
          [28, y - 1],
          [24, y + 3],
          [14, y + 3],
        ],
        (a, b) => (b > y ? 3 : 4),
      );
      g.line([19, y - 1], [19, y - 17], 4);
      g.poly(
        [
          [20, y - 16],
          [28, y - 4],
          [20, y - 4],
        ],
        4,
      );
      g.poly(
        [
          [18, y - 13],
          [13, y - 4],
          [18, y - 4],
        ],
        3,
      );
    },
    (g) => {
      const y = g.h - 8;
      for (let a = 0; a < 6.28; a += 0.08) {
        g.set(20 + Math.cos(a) * 9, y + Math.sin(a) * 4.5, 4);
        g.set(20 + Math.cos(a) * 9, y + 1 + Math.sin(a) * 4.5, 3);
      }
      g.line([19, y], [19, y - 8], 4);
      g.line([20, y], [20, y - 8], 3);
      for (let s = -1; s <= 1; s += 2)
        for (let k = 0; k < 16; k++) {
          const t = k / 15;
          g.set(19.5 + s * t * 8, y - 8 - Math.sin(t * 2.5) * 9 + t * 7, k % 3 ? 4 : 0);
        }
      for (let k = 0; k < 9; k++) g.set(19 + (k & 1), y - 9 - k, 4);
    },
  ],
  road: [() => {}],
};
// ---- Futuristic stages ----
export const glass =
  (d, k = 1) =>
  (x, y) => {
    const q = (((x * k + y * 1) % 17) + 17) % 17;
    return y % 5 === 0 ? 1 : q < 3 ? 4 : dith(d, x, y);
  };
export const neon = (x, y) => (y % 4 === 0 ? 4 : 1);
ART.house.push(
  (g, v) => {
    g.box(0.1, 0.1, 0.9, 0.9, 0, 5, 4, shd2, 3);
    g.box(0.17, 0.17, 0.83, 0.83, 5, 74 + v * 3, glass(3.2), glass(2, -1), 4);
    const z = 74 + v * 3;
    g.box(0.3, 0.3, 0.7, 0.7, z, z + 6, 4, 2, 3);
    const p = g.P(0.5, 0.5, z + 6);
    g.line(p, [p[0], p[1] - 8], 1);
    g.set(p[0] - 1, p[1] - 8, 1);
    g.set(p[0] + 1, p[1] - 8, 1);
    g.line(g.P(0.83, 0.83, 5), g.P(0.83, 0.83, z), 4);
  },
  (g, v) => {
    const c = g.P(0.5, 0.5, 0),
      x = c[0],
      y = c[1];
    g.disc(x, y - 3, 14, 4, 4, 2);
    [
      [9, 6, 34],
      [7, 40, 28],
      [5, 68, 20],
    ].forEach(([w, z, h]) => {
      for (let b = 0; b < h; b++)
        for (let a = -w; a <= w; a++)
          g.set(
            x + a,
            y - z - b + Math.sqrt(Math.max(0, w * w - a * a)) * 0.4,
            Math.abs(a) === w ? 1 : b % 5 === 0 ? 1 : a < -w * 0.35 ? 4 : dith(3 - (a / w) * 1.3, a & 7, b),
          );
      g.disc(x, y - z - h, w + 3, 2, 4, 2);
    });
    g.line([x, y - 90], [x, y - 108], 1);
    g.disc(x, y - 97, 5 + (v & 1), 1, 3, 1);
    g.set(x, y - 109, 1);
  },
);
ART.shop.push(
  (g) => {
    g.box(0.06, 0.06, 0.94, 0.94, 0, 24, neon, neon, 4);
    const a = g.P(0.06, 0.94, 0),
      b = g.P(0.94, 0.94, 0);
    g.rect(0, a, 3, 0, 9, 8, 4);
    g.rect(0, a, 5, 0, 5, 7, 1);
    g.rect(1, b, 2, 9, 11, 11, (x, y) => (x === 0 || y === 0 || x === 10 || y === 10 ? 4 : hash(x, y >> 1) > 0.5 ? 4 : 2));
    g.box(0.3, 0.3, 0.74, 0.74, 24, 52, glass(2.8), glass(1.9, -1), 3);
    g.rect(0, g.P(0.3, 0.74, 24), 1, 8, 6, 16, (x, y) => (x === 0 || x === 5 || y === 0 || y === 15 ? 1 : y % 4 < 2 ? 4 : 1));
    const p = g.P(0.52, 0.52, 52);
    g.line(p, [p[0], p[1] - 8], 1);
    g.disc(p[0], p[1] - 9, 5, 1, 4, 1);
  },
  (g) => {
    const c = g.P(0.5, 0.5, 0),
      x = c[0],
      y = c[1];
    g.disc(x, y - 4, 15, 5, 4, neon);
    g.disc(x, y - 9, 10, 4, 3, 2);
    g.dome(x, y - 14, 8, (a, b) => dith(3.4 - a * 0.15 + b * 0.03, a & 7, b & 7));
    for (let q = 0; q < 26; q++) {
      const w = Math.round(q * 0.42);
      g.set(x - w, y - 24 - q, q % 3 ? 3 : 0);
      g.set(x + w, y - 24 - q, q % 3 ? 2 : 0);
    }
    g.dome(x, y - 54, 11, (a, b) => ((a + 22) % 6 === 0 || (b + 22) % 6 === 0 ? 1 : dith(3.6 - a * 0.12, a & 7, b & 7)));
    for (let a = 0; a < 6.28; a += 0.05) if (Math.sin(a) > -0.3) g.set(x + Math.cos(a) * 17, y - 54 + Math.sin(a) * 5, 1);
  },
);
ART.farm.push(
  (g) => {
    crop(g, 1, true);
    fence(g, 0.03, 0.97, 0.97, 0.97);
    fence(g, 0.97, 0.97, 0.97, 0.03);
    const c = g.P(0.5, 0.5, 0),
      x = c[0],
      y = c[1];
    g.disc(x, y, 25, 4, 4, 2);
    [
      [-11, -2],
      [9, -4],
      [-1, 3],
      [0, -8],
    ].forEach(([a, b]) => {
      g.line([x + a, y + b], [x + a, y + b - 4], 1);
      g.blob(x + a, y + b - 8, 5, 6);
    });
    for (let a = 0; a < 6.3; a += 0.02) {
      g.set(x + Math.cos(a) * 23, y - 1 + (Math.sin(a) < 0 ? Math.sin(a) * 28 : Math.sin(a) * 11), 1);
    }
    [-12, 0, 12].forEach((q) => {
      for (let t = -28; t < 10; t++) {
        const k = Math.sqrt(Math.max(0, 1 - (t / 28) ** 2));
        if (t < 0 || q === 0) g.set(x + q * k, y - 1 + t, 1);
      }
    });
    for (let q = 0; q < 9; q++) {
      g.set(x - 15 + q * 0.5, y - 12 - q, 4);
      g.set(x - 14 + q * 0.5, y - 12 - q, 4);
    }
  },
  (g) => {
    const c = g.P(0.5, 0.5, 0),
      x = c[0],
      y = c[1];
    crop(g, 1, true);
    fence(g, 0.03, 0.97, 0.97, 0.97);
    fence(g, 0.97, 0.97, 0.97, 0.03);
    g.disc(x, y + 1, 13, 4, 4, 2);
    for (let z = 0; z < 88; z++) for (let a = -3; a <= 3; a++) g.set(x + a, y - z, Math.abs(a) === 3 ? 1 : a < 0 ? 4 : z % 4 === 0 ? 1 : 2);
    [
      [22, 26],
      [18, 54],
      [13, 82],
    ].forEach(([w, z]) => {
      g.disc(x, y - z, w, 4, (a, b) => dith(3.5, a & 7, b), neon);
      const n = Math.round(w / 3);
      for (let k = 0; k < n; k++) {
        const t = (k / n) * 6.28 + z,
          X = x + Math.cos(t) * w * 0.68,
          Y = y - z + Math.sin(t) * w * 0.32;
        g.blob(X, Y - 4, 4, 5);
      }
    });
  },
);
ART.workshop.push(
  (g) => {
    g.box(0.06, 0.06, 0.94, 0.94, 0, 16, 4, shd, 4);
    const a = g.P(0.06, 0.94, 0),
      b = g.P(0.94, 0.94, 0);
    g.rect(0, a, 3, 5, 24, 5, (x, y) => (y === 0 || y === 4 || x % 6 === 0 ? 1 : 3));
    g.rect(1, b, 4, 0, 9, 11, (x, y) => (x === 0 || x === 8 || y === 10 ? 1 : y % 3 ? 2 : 1));
    g.rect(1, b, 16, 5, 11, 5, 1);
    const c = g.P(0.36, 0.36, 16);
    g.disc(c[0], c[1], 16, 3, 4, 2);
    g.dome(c[0], c[1] - 1, 13, (x, y) => ((x + 26) % 7 === 0 ? 1 : dith(3.6 - x * 0.1, x & 7, y & 7)));
    const arm = (X, Y, s) => {
      g.line([X, Y], [X, Y - 17], 1);
      g.line([X + 1, Y], [X + 1, Y - 17], 3);
      g.line([X - 1, Y], [X - 1, Y - 17], 1);
      g.line([X, Y - 17], [X + 11 * s, Y - 24], 1);
      g.line([X, Y - 16], [X + 11 * s, Y - 23], 1);
      g.line([X + 11 * s, Y - 24], [X + 13 * s, Y - 14], 1);
      g.blob(X, Y - 17, 2.5, 2.5);
      g.blob(X + 11 * s, Y - 24, 2, 2);
    };
    const p = g.P(0.84, 0.3, 16),
      q = g.P(0.28, 0.86, 16);
    arm(p[0], p[1], -1);
    arm(q[0], q[1], 1);
    const e = g.P(0.36, 0.36, 30);
    g.line(e, [e[0], e[1] - 12], 1);
    g.disc(e[0], e[1] - 13, 4, 1, 4, 1);
  },
  (g) => {
    g.box(0.05, 0.05, 0.95, 0.95, 0, 10, 4, shd, 4);
    const a = g.P(0.05, 0.95, 0),
      b = g.P(0.95, 0.95, 0);
    for (let k = 0; k < 5; k++) {
      g.rect(0, a, 3 + k * 5, 3, 3, 4, 1);
      g.rect(1, b, 3 + k * 5, 3, 3, 4, 1);
    }
    [
      [0.14, 0.14],
      [0.86, 0.14],
      [0.14, 0.86],
      [0.86, 0.86],
    ].forEach(([u, v]) => {
      const p = g.P(u, v, 10);
      for (let z = 0; z < 48; z++)
        for (let q = -2; q <= 2; q++) g.set(p[0] + q, p[1] - z, Math.abs(q) === 2 || z % 8 === 0 ? 1 : q < 0 ? 4 : 3);
      g.blob(p[0], p[1] - 50, 3.5, 3.5);
    });
    const c = g.P(0.5, 0.5, 10),
      x = c[0],
      y = c[1];
    g.disc(x, y, 15, 3, 1, 2);
    g.dome(x, y - 34, 17, (p, q) => {
      const r = Math.hypot(p + 5, q + 6);
      return r < 4 ? 4 : dith(4.2 - r * 0.13, p & 7, q & 7);
    });
    const ring = (R, k, o) => {
      for (let t = 0; t < 6.28; t += 0.02) {
        const X = Math.cos(t) * R,
          Y = Math.sin(t) * R * 0.3 + X * k;
        if (Math.sin(t) > -0.1) {
          g.set(x + X, y - 30 + o + Y, 1);
          g.set(x + X, y - 29 + o + Y, 4);
          g.set(x + X, y - 28 + o + Y, 1);
        }
      }
    };
    ring(23, 0.22, 0);
    ring(23, -0.22, 0);
  },
);
ART.beacon = [
  (g) => {
    const c = g.P(0.5, 0.5, 0);
    g.disc(c[0], c[1], 6, 2, 4, 2);
    g.line(c, [c[0], c[1] - 15], 1);
    g.line([c[0] + 1, c[1]], [c[0] + 1, c[1] - 15], 1);
    g.box(0.4, 0.4, 0.6, 0.6, 15, 21, 4, 3, 1);
  },
  (g) => {
    [
      [0.28, 0.28],
      [0.72, 0.28],
      [0.28, 0.72],
      [0.72, 0.72],
    ].forEach(([a, b]) => g.line(g.P(a, b, 0), g.P(0.5 + (a - 0.5) * 0.75, 0.5 + (b - 0.5) * 0.75, 24), 1));
    g.line(g.P(0.28, 0.72, 2), g.P(0.68, 0.68, 20), 1);
    g.line(g.P(0.72, 0.72, 2), g.P(0.32, 0.68, 20), 1);
    g.line(g.P(0.72, 0.28, 2), g.P(0.68, 0.68, 20), 1);
    g.box(0.24, 0.24, 0.76, 0.76, 24, 33, plank, plankS, 3);
    g.pyr(0.18, 0.18, 0.82, 0.82, 33, 9, roofB, roofC);
    pane(g, 0, g.P(0.24, 0.76, 24), 3, 3, 3, 4);
  },
  (g) => lightTower(g, 7, 34, 0),
  (g) => {
    g.box(0.5, 0.1, 0.94, 0.5, 0, 9, 4, shd, 3);
    g.gable(0.5, 0.1, 0.94, 0.5, 9, 7, roofB, shd);
    lightTower(g, 8, 52, 1);
  },
  (g) => {
    lightTower(g, 8, 60, 2);
    const c = g.P(0.5, 0.5, 0);
    for (let k = 0; k < 14; k++) {
      g.set(c[0] - 6 - k, c[1] - 67 - k * 0.3, k % 2 ? 1 : 3);
      g.set(c[0] + 6 + k, c[1] - 67 - k * 0.3, k % 2 ? 1 : 3);
    }
  },
  (g) => {
    const c = g.P(0.5, 0.5, 0),
      x = c[0],
      y = c[1];
    g.disc(x, y - 2, 13, 5, 4, neon);
    [-9, 9].forEach((s) => {
      for (let z = 0; z < 48; z++) {
        const X = x + s * (1 - Math.sin((z / 48) * 1.6) * 0.1) + (z > 34 ? -Math.sign(s) * (z - 34) * 0.2 : 0);
        g.set(X - 1, y - 6 - z, 1);
        g.set(X, y - 6 - z, z % 6 ? 4 : 1);
        g.set(X + 1, y - 6 - z, 1);
      }
    });
    g.poly(
      [
        [x, y - 92],
        [x + 8, y - 72],
        [x, y - 44],
        [x - 8, y - 72],
      ],
      (a, b) => dith(a < x ? 4 : 2.3, a, b),
    );
    g.line([x, y - 92], [x, y - 44], 1);
    g.line([x - 8, y - 72], [x + 8, y - 72], 1);
    for (let a = 0; a < 6.28; a += 0.05) if (Math.sin(a) > -0.2) g.set(x + Math.cos(a) * 14, y - 70 + Math.sin(a) * 5, 1);
  },
];
export const lightTower = (g, w, h, k) => {
  const c = g.P(0.5, 0.5, 0),
    x = c[0],
    y = c[1];
  g.disc(x, y, w + 4, 3, 4, 2);
  for (let z = 0; z < h; z++) {
    const r = Math.round(w - (z / h) * w * 0.35);
    for (let a = -r; a <= r; a++) {
      const band = Math.floor(z / (h / 5)) & 1;
      g.set(
        x + a,
        y - z + Math.sqrt(Math.max(0, r * r - a * a)) * 0.45,
        Math.abs(a) === r ? 1 : band ? (a < 0 ? 2 : 1) : a < r * 0.3 ? 4 : 3,
      );
    }
  }
  const t = y - h;
  g.disc(x, t, w, 2, 4, 1);
  g.box;
  for (let z = 1; z < 9; z++) for (let a = -3; a <= 3; a++) g.set(x + a, t - z, Math.abs(a) === 3 || a === 0 ? 1 : 4);
  for (let z = 0; z < 5; z++) for (let a = -4 + z; a <= 4 - z; a++) g.set(x + a, t - 9 - z, 1);
  if (k === 2) g.disc(x, t - 16, 6, 1, 4, 1);
};
export const hoverBase = (g, w, z) => {
  const c = g.P(0.5, 0.5, 0),
    x = c[0],
    y = c[1];
  for (let a = -w; a <= w; a++)
    for (let b = -Math.floor(w / 2); b <= w / 2; b++) if (a * a + b * b * 4 < w * w * 0.8 && (a + b) & 1) g.set(x + a, y + b, 2);
  for (let k = 0; k < 4; k++) {
    g.set(x - 5 + k * 3, y - 3 - (k % 2) * 3, 1);
    g.set(x - 5 + k * 3, y - 4 - (k % 2) * 3, 3);
  }
  g.disc(x, y - z, w, 3, 4, neon);
  g.disc(x, y - z + 4, Math.round(w * 0.5), 3, 2, 1);
  g.disc(x, y - z, w, 3, 4, neon);
  return [x, y - z];
};
ART.hover = [
  (g) => {
    const [x, y] = hoverBase(g, 12, 16);
    g.dome(x, y - 1, 8, (a, b) => (b > -4 && b < -1 ? 1 : dith(3.8 - a * 0.15, a & 7, b & 7)));
  },
  (g) => {
    const [x, y] = hoverBase(g, 15, 20);
    g.dome(x - 3, y - 3, 7, (a, b) => (b > -4 && b < -1 ? 1 : dith(3.8 - a * 0.15, a & 7, b & 7)));
    for (let z = 0; z < 22; z++)
      for (let a = -4; a <= 4; a++) g.set(x + 5 + a, y - z, Math.abs(a) === 4 || z % 5 === 0 ? 1 : a < 0 ? 4 : 3);
    g.disc(x + 5, y - 22, 6, 2, 4, 2);
    g.blob(x - 9, y + 1, 3, 4);
  },
  (g) => {
    const [x, y] = hoverBase(g, 17, 24);
    [
      [-8, 26, 4],
      [8, 32, 4],
      [0, 46, 5],
    ].forEach(([d, h, w]) => {
      for (let z = 0; z < h; z++)
        for (let a = -w; a <= w; a++)
          g.set(x + d + a, y - z + (d ? 0 : 3), Math.abs(a) === w || z % 6 === 0 ? 1 : a < 0 ? 4 : dith(2.6, a & 7, z));
      for (let z = 0; z < 10; z++)
        for (let a = -Math.round(w - (z * w) / 10); a <= w - (z * w) / 10; a++) g.set(x + d + a, y - h - z + (d ? 0 : 3), a < 0 ? 3 : 1);
    });
    g.blob(x - 13, y + 2, 3, 4);
    g.blob(x + 13, y + 2, 3, 4);
  },
];
export const drawRock = (v) => {
  const g = new Px(76, 72, 32),
    by = 66;
  const peak = (cx, b, w, h, sd) => {
    for (let y = 0; y < h; y++) {
      const q = y / h,
        L = q * w * (0.92 + hash(y >> 2, sd) * 0.16),
        R = q * w * (0.92 + hash(y >> 2, sd + 5) * 0.16),
        m = Math.sin(y * 0.45 + sd) * 1.6 + (hash(y >> 1, sd + 9) - 0.5) * 2;
      for (let x = -Math.floor(L); x <= R; x++) {
        const e = x <= -L + 1 || x >= R - 1;
        const crack = hash((x + (y >> 1)) >> 1, (y >> 2) + sd * 7);
        g.set(
          cx + x,
          b - h + y,
          e ? 1 : x < m ? (crack > 0.86 ? 1 : dith(4.1 - q * 0.7, x & 7, y)) : crack > 0.7 ? 3 : dith(1.9 - q * 0.4, x & 7, y),
        );
      }
    }
  };
  if (v & 1) {
    peak(50, by - 8, 20, 34, 3 + v);
    peak(26, by - 4, 24, 50, 7 + v);
    peak(48, by, 14, 18, 2 + v);
  } else {
    peak(24, by - 9, 19, 32, 5 + v);
    peak(42, by - 4, 27, 56, 1 + v);
    peak(20, by + 1, 13, 17, 8 + v);
  }
  return g;
};
