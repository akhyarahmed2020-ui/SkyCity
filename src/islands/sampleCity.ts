import { BUILDS } from '../../config/buildings';
import { LANDS } from '../../config/levels';
import { hash, smooth } from '../core/noise';
import { N, V, geo, nearGem, onLand } from './geography';
import { wild } from './wild';

// A finished city for previewing, built inside the same rules a player follows
export const makeCity = (shape) => {
  const G = geo(shape, LANDS.length - 1),
    gm = G.gem,
    out = [],
    occ = new Uint8Array(N * N),
    R = new Uint8Array(N * N);
  let id = 1;
  const free = (i, j, s) => {
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) if (!onLand(G, i + a, j + b) || occ[(i + a) * N + j + b]) return false;
    return !nearGem(G, i, j, s);
  };
  const add = (t, i, j, l) => {
    const s = t === 'rock' ? 2 : BUILDS[t].size;
    if (!free(i, j, s)) return false;
    out.push({ id: id++, t, i, j, l });
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) occ[(i + a) * N + j + b] = 1;
    return true;
  };
  const inn = (i, j) => onLand(G, i, j) && G.F[i * V + j] > 2.2 && smooth(i / 6, j / 6 + 20) < 0.8,
    ri = (i) => (((i - gm.i + 2) % 9) + 9) % 9,
    on = (i) => {
      const q = ri(i);
      return q === 0 || q === 4;
    };
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++)
      if (inn(i, j) && smooth(i / 3.4 + 12, j / 3.4) > 0.8) add('lake', i, j, hash(i, j) > 0.92 ? 2 : hash(i, j) > 0.7 ? 1 : 0);
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) if ((on(i) || ri(j) === 0 || ri(j) === 5) && inn(i, j) && add('road', i, j, 0)) R[i * N + j] = 1;
  const side = (i, j, s) => {
      for (let k = 0; k < s; k++)
        if (R[(i + k) * N + j - 1] || R[(i + k) * N + j + s] || R[(i - 1) * N + j + k] || R[(i + s) * N + j + k]) return true;
      return false;
    },
    core = (i, j) => Math.hypot(i - gm.i, j - gm.j) + (hash(j, i) - 0.5) * 8,
    st = (c, h) =>
      c < 9
        ? h > 0.84
          ? 5
          : h > 0.68
            ? 4
            : h > 0.45
              ? 3
              : h > 0.25
                ? 2
                : 1
        : c < 17
          ? h > 0.95
            ? 4
            : h > 0.82
              ? 3
              : h > 0.5
                ? 2
                : 1
          : h > 0.93
            ? 3
            : h > 0.6
              ? 2
              : h > 0.25
                ? 1
                : 0;
  for (let i = 1; i < N - 2; i++)
    for (let j = 1; j < N - 2; j++) {
      if (!inn(i, j) || !side(i, j, 2)) continue;
      const h = hash(i + 7, j + 3),
        z = smooth(i / 7 + 5, j / 7),
        c = core(i, j);
      if (h > 0.6 && z > 0.56) add('workshop', i, j, Math.min(5, st(c, hash(i, j + 2))));
      else if (h > 0.6 && z < 0.4) add('farm', i, j, Math.min(5, st(c, hash(i, j + 2))));
    }
  for (let i = 1; i < N - 1; i++)
    for (let j = 1; j < N - 1; j++) {
      if (!inn(i, j) || !side(i, j, 1)) continue;
      const h = hash(i, j),
        q = hash(i + 31, j),
        c = core(i, j);
      const fr = i + j - gm.i - gm.j,
        open = fr > -2 && fr < 15 && Math.abs(i - j - gm.i + gm.j) < 7;
      if (h < 0.36) {
        if (hash(j + 9, i) > 0.3) add('tree', i, j, h > 0.2 ? 1 : 0);
      } else if (open) add('house', i, j, h > 0.8 ? 1 : 0);
      else if (q > 0.985) add('hover', i, j, 1);
      else if (q > 0.965) add('beacon', i, j, h > 0.5 ? 3 : 2);
      else if (q > 0.84) add('shop', i, j, st(c, h));
      else add('house', i, j, st(c, h));
    }
  return wild(G, geo(shape, 0), out);
};
