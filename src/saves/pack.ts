// Placed items as short text, so even a full island makes a small save.
export const pack = (a) => a.map((o) => [o.t, o.i, o.j, o.l].join()).join(';'),
  unpack = (s) =>
    !s
      ? []
      : s.split(';').map((q, k) => {
          const [t, i, j, l] = q.split(',');
          return { id: k + 1, t, i: +i, j: +j, l: +l };
        });
export const PACKED = new WeakMap(),
  packOf = (items) => {
    if (!PACKED.has(items)) PACKED.set(items, pack(items));
    return PACKED.get(items);
  };
