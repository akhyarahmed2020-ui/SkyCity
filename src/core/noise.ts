// Repeatable randomness, so the same island always looks the same.
export const hash = (x, y) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const smooth = (x, y) => {
  const a = Math.floor(x),
    b = Math.floor(y),
    f = x - a,
    g = y - b,
    u = f * f * (3 - 2 * f),
    w = g * g * (3 - 2 * g);
  return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - w) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * w;
};
