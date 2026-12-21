// Island shapes. f(x, y) is above 0 on land, in squares seen from above; gem is where you start.
export const SHAPES = {
  round: { name: 'Round', line: 'Open and easy', gem: [0, 4], f: (x, y) => 29 - Math.hypot(x, y) },
  crescent: {
    name: 'Crescent',
    line: 'Arms round a bay',
    gem: [-22, 0],
    f: (x, y) => Math.min(36 - Math.hypot(x, y), Math.hypot(x - 17, y) - 25),
  },
  ridge: {
    name: 'Long ridge',
    line: 'Narrow and tall',
    gem: [0, 24],
    f: (x, y) => 15 - Math.hypot(x + Math.sin(y / 13) * 6, Math.max(0, Math.abs(y) - 30)),
  },
  ring: { name: 'Lagoon ring', line: 'Land round a lake', gem: [0, 25], f: (x, y) => 9 - Math.abs(Math.hypot(x, y) - 25) },
  isles: {
    name: 'Isles',
    line: 'One big, many small',
    gem: [0, 3],
    hop: true,
    f: (x, y) =>
      Math.max(
        15 - Math.hypot(x, y),
        11.5 - Math.hypot(x - 25, y + 13),
        11.5 - Math.hypot(x + 25, y + 11),
        12 - Math.hypot(x - 17, y - 25),
        11 - Math.hypot(x + 18, y - 25),
        9 - Math.hypot(x, y + 27),
      ),
  },
};
export const NAMES = ['Grey Island', 'Second Island', 'Third Island', 'Fourth Island', 'Fifth Island', 'Sixth Island'];
