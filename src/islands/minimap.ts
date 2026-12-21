import { PAL } from '../../config/palette';
import { hash } from '../core/noise';
import { N, geo } from './geography';

export const MINI = new Map();
export const mini = (shape, k, items = null) => {
  const key = items || shape + k;
  if (MINI.has(key)) return MINI.get(key);
  const G = geo(shape, k),
    [x0, y0, x1, y1] = G.box,
    X0 = x0 / 16,
    Y0 = y0 / 16,
    w = Math.ceil((x1 - x0) / 16) + 2,
    h = Math.ceil((y1 - y0) / 16) + 2,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d'),
    put = (i, j, f, s = 1) => {
      x.fillStyle = f;
      x.fillRect(Math.round(i - j - 1 - X0) + 1, Math.floor((i + j) / 2 - Y0) + 1, 2 * s, s);
    };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (G.land[i * N + j]) put(i, j, PAL[4]);
  (items || []).forEach((o) =>
    put(
      o.i,
      o.j,
      o.t === 'road'
        ? PAL[4]
        : o.t === 'lake'
          ? PAL[1]
          : o.t === 'tree' || o.t === 'rock'
            ? PAL[3]
            : hash(o.i, o.j) > 0.6
              ? PAL[2]
              : PAL[3],
    ),
  );
  put(G.gem.i, G.gem.j, PAL[1], 2);
  const q = Math.min(2, 150 / w, 92 / h),
    r = { src: c.toDataURL(), w: Math.round(w * q) + 'px', h: Math.round(h * q) + 'px' };
  if (MINI.size > 40) MINI.clear();
  MINI.set(key, r);
  return r;
};
