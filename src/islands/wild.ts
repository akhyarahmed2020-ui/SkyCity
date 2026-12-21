import { BUILDS } from '../../config/buildings';
import { hash, smooth } from '../core/noise';
import { N, nearGem, onLand } from './geography';

// Wild trees and mountains that come with new land
export const wild = (G, old, items) => {
  const out = items.slice(),
    occ = new Uint8Array(N * N);
  let id = out.reduce((a, o) => Math.max(a, o.id), 0) + 1;
  out.forEach((o) => {
    const s = o.t === 'rock' ? 2 : BUILDS[o.t].size;
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) occ[(o.i + a) * N + o.j + b] = 1;
  });
  const fresh = (i, j, s) => {
      for (let a = 0; a < s; a++)
        for (let b = 0; b < s; b++)
          if (!onLand(G, i + a, j + b) || (old && onLand(old, i + a, j + b)) || occ[(i + a) * N + j + b]) return false;
      return !nearGem(G, i, j, s);
    },
    add = (t, i, j, l, s) => {
      out.push({ id: id++, t, i, j, l });
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) occ[(i + a) * N + j + b] = 1;
    };
  if (old)
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) if (smooth(i / 4 + 70, j / 4) > 0.74 && hash(i, j) > 0.5 && fresh(i, j, 2)) add('rock', i, j, 0, 2);
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const n = smooth(i / 4 + 30, j / 4),
        h = hash(i + 17, j + 5);
      if (fresh(i, j, 1)) {
        if (n > 0.66 && h > 0.35) add('tree', i, j, h > 0.7 ? 2 : 1, 1);
        else if (h > 0.955) add('tree', i, j, 1, 1);
      }
    }
  return out;
};
