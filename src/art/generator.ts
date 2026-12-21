import { Px, dith } from './pixels';
import { ring } from '../construction/placement';

// ---- The Generator: a floating, slowly turning gemstone ----
export const GF = 16;
export const drawGem = (fr) => {
  const g = new Px(72, 100),
    cx = 36,
    n = 8,
    th = ((fr / GF) * Math.PI * 2) / n,
    ring = (r, y) =>
      Array.from({ length: n }, (_, k) => {
        const a = th + (k * Math.PI * 2) / n;
        return [cx + Math.cos(a) * r, y + Math.sin(a) * r * 0.32, Math.sin(a), a];
      });
  const crown = ring(15, 15),
    girdle = ring(26, 35),
    tip = [cx, 96],
    fc = (pts, a, up) => {
      if (Math.sin(a) < -0.08) return;
      const li = Math.cos(a - 2.35),
        v = 2.75 + li * 1.45 + up;
      g.poly(pts, (x, y) => ((x * 2 + y) % 23 === 0 && v > 2.6 ? 4 : dith(v, x, y)), 1);
    };
  for (let k = 0; k < n; k++) {
    const j = (k + 1) % n,
      a = th + ((k + 0.5) * Math.PI * 2) / n;
    fc([girdle[k], girdle[j], tip], a, -0.25);
    fc([crown[k], crown[j], girdle[j], girdle[k]], a, 0.35);
  }
  g.poly(crown, (x, y) => dith(4.2 - (x - cx + 15) / 34, x, y));
  const c = ring(7, 15);
  g.poly(c, 4, 3);
  return g.canvas();
};
export const drawShard = () => {
  const g = new Px(9, 15);
  g.poly(
    [
      [4, 0],
      [8, 5],
      [4, 14],
      [0, 5],
    ],
    (x) => (x < 4 ? 4 : 2),
  );
  g.line([4, 0], [4, 14], 1);
  return g.canvas();
};
