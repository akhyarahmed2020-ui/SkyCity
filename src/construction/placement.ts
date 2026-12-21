import { BUILDS } from '../../config/buildings';
import { nearGem, onLand } from '../islands/geography';

// Why a building cannot stand on a square, in words for the player. Empty text means it can.
export const ring = (i, j, s) => {
  const r = [];
  for (let k = 0; k < s; k++) r.push([i + k, j - 1], [i + k, j + s], [i - 1, j + k], [i + s, j + k]);
  return r;
};
export const checkPlacement = (G, at, find, t, i, j, id = 0) => {
  const b = BUILDS[t],
    s = b.size;
  const inside = (x, y) => x >= i && x < i + s && y >= j && y < j + s;
  for (let a = 0; a < s; a++)
    for (let c = 0; c < s; c++) {
      if (!onLand(G, i + a, j + c)) return 'That is off the island';
      const o = at(i + a, j + c);
      if (o && o !== id) return 'Something is already there';
    }
  if (nearGem(G, i, j, s)) return 'Give the gemstone some space';
  if (!b.solid) return '';
  const solid = (o) => {
      const q = o && o !== id && find(o);
      return q && q.t !== 'rock' && BUILDS[q.t].solid;
    },
    R = ring(i, j, s);
  if (R.every(([x, y]) => solid(at(x, y)))) return 'A building needs one open side';
  for (const [x, y] of R) {
    const o = at(x, y);
    if (!solid(o)) continue;
    const q = find(o);
    if (ring(q.i, q.j, BUILDS[q.t].size).every(([c, d]) => inside(c, d) || solid(at(c, d))))
      return 'That would box in the building next door';
  }
  return '';
};
