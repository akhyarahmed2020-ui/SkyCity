// =====================================================================
// GAME DATA. Add a building, level, rank, rule or island here and the
// build menu, game guide and unlock rules pick it up. Trial values.
// =====================================================================
const BUILDS = { // rank: level that unlocks it. people: homes at each stage. holds: people it feeds or serves. workers and bonus: jobs, and extra coins per 25 minutes of focus
  house:    { name: 'House', size: 1, solid: true, rank: 0, cost: [4, 8, 16, 40, 100, 200], people: [2, 5, 12, 30, 70, 150], stages: ['Hut', 'Cottage', 'Town house', 'Tower', 'Glass tower', 'Sky spire'], note: 'Homes for people, who drive your levels' },
  shop:     { name: 'Shop', size: 1, solid: true, rank: 0, cost: [6, 12, 24, 50, 110, 220], holds: [6, 12, 24, 45, 80, 130], stages: ['Stall', 'Shop', 'Market hall', 'Trade tower', 'Neon mall', 'Holo plaza'], note: 'Serves people, so more can live here' },
  farm:     { name: 'Farm', size: 2, solid: true, rank: 0, cost: [6, 12, 24, 60, 130, 260], holds: [14, 28, 55, 110, 190, 300], stages: ['Plot', 'Crop field', 'Greenhouse', 'Farm tower', 'Hydro dome', 'Sky garden'], note: 'Feeds people, so more can live here' },
  tree:     { name: 'Tree', size: 1, solid: false, rank: 0, cost: [1, 2, 4, 10], stages: ['Sapling', 'Tree', 'Grove', 'Giant tree'], note: 'Keeps a side open and green' },
  lake:     { name: 'Lake', size: 1, solid: false, rank: 0, water: true, cost: [3, 4, 8, 15], stages: ['Pond', 'Lily pond', 'Boat lake', 'Fountain'], note: 'Squares join into one lake' },
  road:     { name: 'Road', size: 1, solid: false, rank: 0, cost: [1], stages: ['Road'], note: 'Links up by itself' },
  workshop: { name: 'Workshop', size: 2, solid: true, rank: 1, cost: [10, 20, 40, 80, 160, 320], workers: [8, 18, 35, 65, 110, 160], bonus: [1, 2, 3, 5, 7, 10], stages: ['Shed', 'Workshop', 'Factory', 'Tech tower', 'Robot works', 'Fusion core'], note: 'Needs workers, then earns extra coins' },
  beacon:   { name: 'Beacon', size: 1, solid: true, rank: 4, cost: [20, 30, 50, 80, 140, 240], stages: ['Lamp', 'Lookout', 'Lighthouse', 'Grand light', 'Laser light', 'Star beacon'], note: 'A landmark to show off' },
  hover:    { name: 'Hover home', size: 1, solid: true, rank: 7, stageRank: [7, 7, 7], cost: [150, 250, 400], people: [100, 200, 350], stages: ['Hover pod', 'Hover villa', 'Hover palace'], note: 'Floats above the ground' }
};
// Path 1, upwards. Each level lists what you need to reach it.
const LEVELS = [
  { name: 'Camp', gives: 'Houses, shops, farms, trees, lakes and roads', need: {} },
  { name: 'Hamlet', gives: 'Workshops', need: { people: 10 } },
  { name: 'Village', gives: 'Stage 3 buildings. Food starts to matter', need: { people: 30, shop: 2, farm: 1 } },
  { name: 'Town', gives: 'Stage 4: towers. Factories start to earn', need: { people: 65, shop: 4, farm: 2, workshop: 1 } },
  { name: 'City', gives: 'Beacons, a new building', need: { people: 120, shop: 6, farm: 3, workshop: 2 } },
  { name: 'Metropolis', gives: 'Stage 5: glass towers and more', need: { people: 200, shop: 8, farm: 4, workshop: 4 } },
  { name: 'Neon City', gives: 'Stage 6: sky spires and more', need: { people: 320, shop: 10, farm: 5, workshop: 6 } },
  { name: 'Sky City', gives: 'Hover homes, and a new island', need: { people: 480, shop: 12, farm: 6, workshop: 8 } }
];
const STAGE_RANK = [0, 0, 2, 3, 5, 6]; // level needed for each upgrade stage
// Path 2, outwards. level: the level you need first, one step behind the land.
const LANDS = [
  { squares: 100 }, { squares: 196, builds: 6, coins: 20, level: 0 }, { squares: 324, builds: 14, coins: 40, level: 1 }, { squares: 529, builds: 24, coins: 70, level: 2 },
  { squares: 784, builds: 36, coins: 110, level: 3 }, { squares: 1156, builds: 50, coins: 160, level: 4 }, { squares: 1681, builds: 66, coins: 220, level: 5 }, { squares: 2500, builds: 84, coins: 300, level: 6 }
];
// Island shapes. f(x, y) is above 0 on land, in squares seen from above; gem is where you start.
const SHAPES = {
  round:    { name: 'Round', line: 'Open and easy', gem: [0, 4], f: (x, y) => 29 - Math.hypot(x, y) },
  crescent: { name: 'Crescent', line: 'Arms round a bay', gem: [-22, 0], f: (x, y) => Math.min(36 - Math.hypot(x, y), Math.hypot(x - 17, y) - 25) },
  ridge:    { name: 'Long ridge', line: 'Narrow and tall', gem: [0, 24], f: (x, y) => 15 - Math.hypot(x + Math.sin(y / 13) * 6, Math.max(0, Math.abs(y) - 30)) },
  ring:     { name: 'Lagoon ring', line: 'Land round a lake', gem: [0, 25], f: (x, y) => 9 - Math.abs(Math.hypot(x, y) - 25) },
  isles:    { name: 'Isles', line: 'One big, many small', gem: [0, 3], hop: true, f: (x, y) => Math.max(15 - Math.hypot(x, y), 11.5 - Math.hypot(x - 25, y + 13), 11.5 - Math.hypot(x + 25, y + 11), 12 - Math.hypot(x - 17, y - 25), 11 - Math.hypot(x + 18, y - 25), 9 - Math.hypot(x, y + 27)) }
};
const FREE_PEOPLE = 40, BONUS_CAP = 10, FOOD_LEVEL = 2, WORK_LEVEL = 3; // people who need no food, most extra coins per 25 minutes, levels where food and work begin
const RULES = [
  ['Keep one side open', 'A building needs at least one side that is not another building. Grass, trees, roads and water all count as open.'],
  ['Do not box in neighbours', 'You cannot place a building that closes the last open side of the one next door.'],
  ['Give the gemstone space', 'Nothing can be built on the squares around the gemstone.'],
  ['Stay on dry land', 'Everything goes on free squares of the island. The sea is off limits.'],
  ['Feed your people', 'From Village on, farms and shops decide how many homes can fill up. People already living here always stay.'],
  ['Factories need workers', 'From Town on, every workshop and factory employs some of your people. Without enough it pauses until more arrive. Nothing is ever lost.'],
  ['Factories pay you back', 'From Town on, working ones add coins when you finish a focus session, up to ' + BONUS_CAP + ' for every 25 minutes. They earn nothing on their own.'],
  ['Two ways to grow', 'Level up with people, shops, farms and workshops. Grow your land with buildings and coins. Land can be one step ahead of your level.'],
  ['Settle a new island', 'Each Sky City earns you one new island. You choose its shape, and your other islands stay saved. Coins are shared.']
];
const TIMERS = [{ name: 'Short', focus: 15, rest: 3, long: 10 }, { name: 'Classic', focus: 25, rest: 5, long: 15 }, { name: 'Deep', focus: 50, rest: 10, long: 20 }];
const ROUNDS = 4, START_COINS = 12, KEY = 'idle-island-schematic-grow-1', NAMES = ['Grey Island', 'Second Island', 'Third Island', 'Fourth Island', 'Fifth Island', 'Sixth Island'];
const PAL = ['', '#3a3a3a', '#5a5a5a', '#989898', '#dcdcdc'];

// ---- Pixel art engine: 4 greys, light from the left, 32x16 squares ----
const BAY = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const dith = (v, x, y) => Math.max(1, Math.min(4, Math.floor(v + (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16)));
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (x, y) => { const a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, u = f * f * (3 - 2 * f), w = g * g * (3 - 2 * g); return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - w) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * w; };
const RGB = PAL.map(p => p ? parseInt(p.slice(1), 16) : 0);
class Px {
  constructor(w, h, k = 16, s = 1) { this.w = w; this.h = h; this.k = k; this.s = s; this.d = new Uint8Array(w * h); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  P(x, y, z) { return [this.w / 2 + (x - y) * this.k, this.h - 1 - this.k * this.s + (x + y) * this.k / 2 - z]; }
  line(a, b, c) { const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let k = 0; k <= n; k++) this.set(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, c); }
  poly(pts, pat, edge = 1) {
    const f = typeof pat === 'function' ? pat : () => pat, ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = []; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; if ((a[1] <= y + .01) !== (b[1] <= y + .01)) xs.push(a[0] + (y + .01 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) { const c = f(x, y); if (c) this.set(x, y, c); }
    }
    if (edge) pts.forEach((p, k) => this.line(p, pts[(k + 1) % pts.length], edge));
  }
  box(x0, y0, x1, y1, z0, z1, l, r, t) {
    const P = (a, b, c) => this.P(a, b, c);
    this.poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], l);
    this.poly([P(x1, y1, z0), P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1)], r);
    this.poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], t);
  }
  // pitched roof. side 0: slope faces left, 1: slope faces right
  gable(x0, y0, x1, y1, z, h, roof, wall, side = 0, o = .06) {
    const sw = side ? (a, b, c) => this.P(b, a, c) : (a, b, c) => this.P(a, b, c); if (side) [x0, y0, x1, y1] = [y0, x0, y1, x1];
    const m = (y0 + y1) / 2, dz = o * this.k / 5;
    this.poly([sw(x1, y0, z), sw(x1, y1, z), sw(x1, m, z + h)], wall);
    this.poly([sw(x0 - o, y1 + o, z - dz), sw(x1 + o, y1 + o, z - dz), sw(x1 + o, m, z + h + 1), sw(x0 - o, m, z + h + 1)], roof);
    this.line(sw(x1 + o, m, z + h + 1), sw(x1 + o, y0 - o, z - dz), 1);
  }
  pyr(x0, y0, x1, y1, z, h, l, r) { const P = (a, b, c) => this.P(a, b, c), t = P((x0 + x1) / 2, (y0 + y1) / 2, z + h); this.poly([P(x0, y1, z), P(x1, y1, z), t], l); this.poly([P(x1, y1, z), P(x1, y0, z), t], r); }
  rect(side, o, dx, dz, w, h, f) { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { const c = typeof f === 'function' ? f(a, b) : f; if (c) this.set(Math.round(o[0]) + dx + a, Math.round(o[1]) + Math.floor((dx + a) / 2) * (side ? -1 : 1) - dz - b, c); } }
  win(side, o, dx, dz, w = 5, h = 6) { this.rect(side, o, dx, dz, w, h, (a, b) => a === 0 || b === 0 || a === w - 1 || b === h - 1 ? 1 : a === (w >> 1) ? 4 : b === h - 2 ? 3 : 2); }
  blob(cx, cy, rx, ry, tip = 0, base = 3.1) {
    const inn = (x, y) => { const v = (y - cy) / ry; const k = rx * (1 - (v < 0 ? tip * -v : 0)); const u = (x - cx) / Math.max(.8, k); return u * u + v * v <= 1; };
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (inn(x, y)) {
      const e = !(inn(x - 1, y) && inn(x + 1, y) && inn(x, y - 1) && inn(x, y + 1));
      this.set(x, y, e ? 1 : dith(base - (x - cx) / rx * 1.35 - (y - cy) / ry * .7 + (hash(x, y) - .5) * .7, x, y));
    }
  }
  disc(cx, cy, rx, h, top, side) { const ry = rx / 2; for (let x = -rx; x <= rx; x++) { const e = Math.sqrt(Math.max(0, 1 - x * x / rx / rx)) * ry; for (let y = Math.round(cy - e); y <= cy + e + h; y++) { const on = y <= cy + e; this.set(cx + x, y, Math.abs(x) >= rx - .5 || y < cy - e + 1 || y > cy + e + h - 1 || (on && y > cy + e - 1) ? 1 : on ? (typeof top === 'function' ? top(x, y) : top) : (typeof side === 'function' ? side(x, y) : side)); } } }
  dome(cx, cy, r, f) { for (let x = -r; x <= r; x++) { const t = Math.sqrt(r * r - x * x), b = Math.sqrt(Math.max(0, r * r - x * x)) / 2; for (let y = Math.round(cy - t); y <= cy + b; y++) this.set(cx + x, y, Math.abs(x) >= r - .5 || y < cy - t + 1 || y > cy + b - 1 ? 1 : f(x, y - cy)); } }
  pine(cx, by, w, h, t = 0) { // layered fir tree
    for (let y = 0; y < h; y++) { const q = y / h, r = Math.max(.6, (((y % 5) / 5) * .45 + q * .75) * w); for (let x = -Math.floor(r); x <= r; x++) this.set(cx + x, by - 2 - h + y, Math.abs(x) > r - 1.1 ? 1 : x < -r * .15 ? dith(3.3, x & 7, y) : dith(1.7 + t, x & 7, y)); }
    this.set(cx, by - 1, 1); this.set(cx, by - 2, 1); this.set(cx, by, 1);
  }
  shadow(cx, cy, rx) { for (let y = -Math.ceil(rx / 2); y <= rx / 2; y++) for (let x = -rx; x <= rx; x++) if ((x * x + y * y * 4) <= rx * rx && ((x + y) & 1)) { const X = Math.round(cx + x), Y = Math.round(cy + y); if (!this.get(X, Y)) this.set(X, Y, 3); } }
  canvas() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const x = c.getContext('2d'), im = x.createImageData(this.w, this.h), D = im.data; for (let k = 0; k < this.d.length; k++) { const v = this.d[k]; if (v) { const n = RGB[v]; D[k * 4] = n >> 16; D[k * 4 + 1] = n >> 8 & 255; D[k * 4 + 2] = n & 255; D[k * 4 + 3] = 255; } } x.putImageData(im, 0, 0); return c; }
}
const shd = (x, y) => dith(3.25, x, y), shd2 = (x, y) => dith(2.7, x, y), plank = (x, y) => x % 3 === 0 ? 3 : 4, plankS = (x, y) => x % 3 === 0 ? 2 : 3;
const roofA = (x, y) => (x + y) & 1 ? 3 : dith(3.35, x, y), roofB = (x, y) => (x + y) & 1 ? 2 : 3, roofC = (x, y) => (x + y) & 1 ? 2 : 1, tin = (x, y) => x % 3 === 0 ? 2 : 3, thatch = (x, y) => hash(x, y >> 1) > .7 ? 2 : dith(3.4, x, y);
const brick = (v, k) => (x, y) => { const q = Math.floor(y + (k ? x / 2 : -x / 2)); return ((q % 4) + 4) % 4 === 0 || (x + (Math.floor(q / 4) & 1) * 3) % 6 === 0 ? Math.max(1, Math.floor(v) - 1) : dith(v, x, y); };
const ROOF = [roofA, roofB, roofA, roofC];
// small windows: one dark block each, like tiny pixel towns
const pane = (g, s, o, dx, dz, w = 2, h = 3) => g.rect(s, o, dx, dz, w, h, 1);
const gridWin = (g, s, o, n, step, x0, z0, zn, zs, w = 2, h = 3) => { for (let a = 0; a < n; a++) for (let b = 0; b < zn; b++) pane(g, s, o, x0 + a * step, z0 + b * zs, w, h); };
const crop = (g, k, tall) => { for (let u = .07; u < .95; u += .075) for (let v = .07; v < .95; v += .055) { const p = g.P(u + (hash(u * 99, v * 99) - .5) * .02, v, 0); if (tall) { g.set(p[0], p[1], 1); g.set(p[0], p[1] - 1, 1); g.set(p[0] - 1, p[1] - 2, 2); g.set(p[0], p[1] - 3, 3); g.set(p[0] + 1, p[1] - 2, 1); } else { g.set(p[0], p[1], 1); g.set(p[0], p[1] - 1, 2); } } };
const fence = (g, x0, y0, x1, y1) => { const n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 12); for (let k = 0; k <= n; k++) { const p = g.P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, 0); g.set(p[0], p[1], 1); g.set(p[0], p[1] - 1, 1); g.set(p[0], p[1] - 2, 1); } g.line(g.P(x0, y0, 2), g.P(x1, y1, 2), 1); };
// Each entry draws one stage: (g, variant). Swap any of these for finished art later.
const ART = {
  house: [
    (g, v) => { const s = v & 1; g.box(.24, .24, .76, .76, 0, 5, plank, plankS, 3); g.gable(.24, .24, .76, .76, 5, 9, thatch, shd, s, .08); g.rect(s, g.P(...(s ? [.76, .76] : [.24, .76]), 0), 3, 0, 3, 4, 1); g.shadow(31, g.h - 10, 5); },
    (g, v) => { const s = v & 1, r = ROOF[v]; g.box(.14, .16, .86, .84, 0, 9, 4, shd, 3); g.box(.3, .3, .42, .42, 14, 23, 4, 2, 1); g.gable(.14, .16, .86, .84, 9, 9, r, s ? 4 : shd, s); const a = g.P(.14, .84, 0), b = g.P(.86, .84, 0); pane(g, 0, a, 2, 3); g.rect(0, a, 5, 0, 3, 6, 1); pane(g, 0, a, 9, 3); pane(g, 1, b, 2, 3); pane(g, 1, b, 7, 3); pane(g, s ? 0 : 1, s ? a : b, 5, 11, 2, 2); g.blob(7, g.h - 7, 3, 2.4); },
    (g, v) => { const s = v & 1, r = ROOF[v]; g.box(.12, .14, .88, .86, 0, 20, 4, shd, 3); g.box(.28, .28, .4, .4, 24, 35, 4, 2, 1); g.gable(.12, .14, .88, .86, 20, 10, r, s ? 4 : shd, s); const a = g.P(.12, .86, 0), b = g.P(.88, .86, 0); gridWin(g, 0, a, 3, 4, 1, 12, 1, 8); pane(g, 0, a, 1, 4); g.rect(0, a, 5, 0, 3, 7, 1); pane(g, 0, a, 9, 4); g.rect(0, a, 0, 9, 12, 1, 3); gridWin(g, 1, b, 3, 4, 1, 4, 2, 8); pane(g, s ? 0 : 1, s ? a : b, 5, 22, 2, 3); g.blob(36, g.h - 7, 3, 2.4); },
    (g, v) => { g.box(.12, .12, .88, .88, 0, 8, 4, shd2, 3); g.box(.17, .17, .83, .83, 8, 50, 4, shd, 4); const a = g.P(.17, .83, 0), b = g.P(.83, .83, 0); gridWin(g, 0, a, 3, 3, 1, 11, 6, 6, 2, 3); gridWin(g, 1, b, 3, 3, 2, 11, 6, 6, 2, 3); g.rect(0, g.P(.12, .88, 0), 4, 0, 4, 6, 1); pane(g, 1, g.P(.88, .88, 0), 3, 2, 6, 4);
      if (v & 1) { g.box(.3, .3, .7, .7, 50, 56, 4, 2, 3); const p = g.P(.5, .5, 56); g.line(p, [p[0], p[1] - 10], 1); g.set(p[0] - 1, p[1] - 7, 1); g.set(p[0] + 1, p[1] - 7, 1); } else g.pyr(.13, .13, .87, .87, 50, 15, roofB, roofC); }
  ],
  shop: [
    g => { g.box(.24, .3, .76, .74, 0, 5, 4, shd, 4); [.2, .8].forEach(x => g.line(g.P(x, .84, 0), g.P(x, .84, 9), 1)); const P = (a, b, c) => g.P(a, b, c); g.poly([P(.16, .88, 8), P(.84, .88, 8), P(.84, .2, 14), P(.16, .2, 14)], (x, y) => (x >> 1) % 3 === 0 ? 2 : 4); g.poly([P(.84, .88, 8), P(.84, .2, 14), P(.84, .2, 9)], 2); },
    (g, v) => { g.box(.12, .12, .88, .84, 0, 12, 4, shd, 3); g.box(.2, .2, .55, .5, 12, 16, 4, 2, 3); const P = (a, b, c) => g.P(a, b, c), a = P(.12, .84, 0), b = P(.88, .84, 0); g.rect(0, a, 2, 1, 5, 4, 1); g.rect(0, a, 8, 0, 3, 5, 1); g.poly([P(.1, .98, 6), P(.9, .98, 6), P(.9, .84, 9), P(.1, .84, 9)], x => (x >> 1) & 1 ? 2 : 4); pane(g, 1, b, 2, 3, 3, 4); pane(g, 1, b, 7, 3, 3, 4); g.rect(1, b, 3, 13, 7, 4, (x, y) => x % 6 && y % 3 ? 4 : 1); },
    (g, v) => { g.box(.08, .14, .92, .86, 0, 14, 4, shd, 3); const P = (a, b, c) => g.P(a, b, c), arc = x => { const o = []; for (let k = 0; k <= 8; k++) { const t = k / 8 * Math.PI; o.push(P(x, .5 + Math.cos(t) * .38, 14 + Math.sin(t) * 11)); } return o; }, A = arc(.08), B = arc(.94); g.poly([...B.slice(0, 6), ...A.slice(0, 6).reverse()], v & 1 ? roofB : roofA); g.poly(B, shd); [2, 4].forEach(k => g.line(A[k], B[k], 2)); const a = P(.08, .86, 0), b = P(.92, .86, 0); for (let k = 0; k < 3; k++) g.rect(0, a, 1 + k * 4, 0, 3, 8, (x, y) => y === 7 && x !== 1 ? 0 : 1); gridWin(g, 1, b, 3, 4, 1, 4, 1, 1, 2, 5); g.rect(1, b, 4, 15, 4, 4, 1); },
    (g, v) => { g.box(.1, .1, .9, .9, 0, 22, 4, shd, 4); g.box(.18, .18, .78, .78, 22, 42, 4, shd, 4); g.box(.28, .28, .66, .66, 42, 56, 4, shd, 3); const a = g.P(.1, .9, 0), b = g.P(.9, .9, 0); for (let z = 9; z < 21; z += 4) { g.rect(0, a, 1, z, 11, 2, 1); g.rect(1, b, 1, z, 11, 2, 1); } g.rect(0, a, 2, 0, 9, 6, (x, y) => x % 4 === 3 ? 4 : 1); g.rect(1, b, 2, 1, 9, 5, 1); const c = g.P(.18, .78, 22), d = g.P(.78, .78, 22); for (let z = 2; z < 18; z += 4) { g.rect(0, c, 1, z, 8, 2, 1); g.rect(1, d, 1, z, 8, 2, 1); } const e = g.P(.66, .66, 44); g.rect(1, e, 1, 1, 4, 9, 1); g.rect(0, g.P(.28, .66, 44), 1, 2, 4, 6, 2); const p = g.P(.47, .47, 56); g.line(p, [p[0], p[1] - 12], 1); g.blob(p[0], p[1] - 13, 2, 2); }
  ],
  workshop: [
    g => { g.box(.2, .16, .78, .6, 0, 13, 1, plankS, 3); const P = (a, b, c) => g.P(a, b, c); g.poly([P(.14, .68, 12), P(.84, .68, 12), P(.84, .1, 22), P(.14, .1, 22)], tin); g.poly([P(.84, .68, 12), P(.84, .1, 22), P(.84, .1, 13)], plankS); [.2, .8].forEach(x => g.line(P(x, .66, 0), P(x, .66, 12), 1)); g.box(.22, .74, .38, .9, 0, 8, plank, 2, 4); g.box(.48, .78, .6, .9, 0, 5, 4, 2, 3); g.box(.86, .4, .96, .7, 0, 4, 4, 2, 3); },
    g => { g.box(.1, .14, .86, .82, 0, 19, brick(3.9), brick(3, 1), 3); const P = (a, b, c) => g.P(a, b, c); for (let k = 0; k < 3; k++) { const x = .1 + k * .2533, e = x + .2533; g.poly([P(x, .82, 19), P(e, .82, 19), P(x, .82, 31)], 4); g.poly([P(x, .82, 31), P(e, .82, 19), P(e, .14, 19), P(x, .14, 31)], tin); } const a = P(.1, .82, 0), b = P(.86, .82, 0); g.win(0, a, 3, 6, 7, 7); g.rect(0, a, 13, 0, 9, 13, (x, y) => x % 8 === 0 || y === 12 ? 1 : y % 3 ? 3 : 2); g.win(1, b, 3, 7, 5, 7); g.win(1, b, 12, 7, 5, 7); g.box(.14, .86, .26, .97, 0, 6, plank, 2, 4); g.box(.32, .88, .42, .97, 0, 4, plank, 2, 4); },
    g => { const P = (a, b, c) => g.P(a, b, c); [[.1, 74], [.4, 64]].forEach(([x, h]) => { g.box(x, .06, x + .15, .21, 0, h, brick(3.7), brick(2.4, 1), 1); g.box(x - .02, .04, x + .17, .23, h - 6, h - 3, 4, 2, 3); }); g.box(.06, .3, .92, .88, 0, 26, brick(3.9), brick(3, 1), 3); for (let k = 0; k < 3; k++) { const x = .06 + k * .2866, e = x + .2866; g.poly([P(x, .88, 26), P(e, .88, 26), P(x, .88, 39)], 4); g.poly([P(x, .88, 39), P(e, .88, 26), P(e, .3, 26), P(x, .3, 39)], tin); } const a = P(.06, .88, 0), b = P(.92, .88, 0); g.rect(0, a, 3, 0, 10, 13, (x, y) => x % 9 === 0 || y === 12 ? 1 : y % 3 ? 3 : 2); g.win(0, a, 16, 3, 8, 8); [3, 11, 19].forEach(d => g.win(0, a, d, 16, 6, 7)); [3, 10].forEach(d => { g.win(1, b, d, 4, 5, 7); g.win(1, b, d, 15, 5, 7); }); },
    g => { const P = (a, b, c) => g.P(a, b, c); g.box(.06, .06, .94, .94, 0, 12, 4, shd, 4); const tank = (x, y) => { const p = P(x, y, 12); for (let z = 0; z < 16; z++) for (let q = -7; q <= 7; q++) g.set(p[0] + q, p[1] - z + Math.sqrt(49 - q * q) * .4, Math.abs(q) === 7 || z === 0 || z === 9 ? 1 : dith(3.6 - q * .2, q & 7, z)); g.blob(p[0], p[1] - 16, 7, 4, 0, 3.4); }; g.box(.26, .16, .74, .62, 12, 66, 4, shd, 4); const a = P(.26, .62, 12), b = P(.74, .62, 12); for (let z = 3; z < 50; z += 5) { g.rect(0, a, 2, z, 12, 3, 1); g.rect(1, b, 2, z, 11, 3, 1); } g.box(.34, .24, .66, .54, 66, 76, 4, 2, 3); const p = P(.5, .39, 76); g.line(p, [p[0], p[1] - 16], 1); [4, 8, 12].forEach((q, n) => g.line([p[0] - 3 + n, p[1] - q], [p[0] + 3 - n, p[1] - q], 1)); tank(.2, .82); tank(.86, .82); const e = P(.06, .94, 0), f = P(.94, .94, 0); for (let k = 0; k < 4; k++) { pane(g, 0, e, 3 + k * 6, 3, 4, 5); pane(g, 1, f, 3 + k * 6, 3, 4, 5); } }
  ],
  farm: [
    g => { crop(g, 1, false); fence(g, .03, .97, .97, .97); fence(g, .97, .97, .97, .03); g.box(.06, .06, .24, .24, 0, 6, plank, plankS, 3); g.gable(.06, .06, .24, .24, 6, 5, thatch, shd); },
    g => { crop(g, 1, true); fence(g, .03, .97, .97, .97); fence(g, .97, .97, .97, .03); g.box(.08, .08, .36, .32, 0, 9, plank, plankS, 3); g.gable(.08, .08, .36, .32, 9, 8, roofB, shd); },
    g => { crop(g, 1, true); const P = (a, b, c) => g.P(a, b, c); g.box(.08, .06, .44, .36, 0, 12, 4, shd, 3); g.gable(.08, .06, .44, .36, 12, 10, roofB, shd); g.rect(0, P(.08, .36, 0), 4, 0, 5, 7, 1); for (const y of [.42, .7]) { const glass = (x, q) => (x % 5 === 0) ? 1 : dith(3.7, x, q); g.box(.36, y, .92, y + .22, 0, 7, glass, glass, 4); g.gable(.36, y, .92, y + .22, 7, 6, glass, 4, 0, .01); } fence(g, .03, .97, .97, .97); fence(g, .97, .97, .97, .03); },
    g => { crop(g, 1, true); fence(g, .03, .97, .97, .97); fence(g, .97, .97, .97, .03); let z = 0; for (let k = 0; k < 5; k++) { const q = .16 + k * .035; g.box(q, q, 1 - q, 1 - q, z, z + 9, x => x % 5 === 0 ? 1 : 4, x => x % 5 === 0 ? 1 : 3, 4); const n = 9 - k; for (let a = 0; a <= n; a++) { let p = g.P(q + (1 - 2 * q) * a / n, 1 - q, z + 10); g.blob(p[0], p[1], 2, 2.3); p = g.P(1 - q, q + (1 - 2 * q) * a / n, z + 10); g.blob(p[0], p[1], 2, 2.3, 0, 2.3); } z += 13; } g.box(.4, .4, .6, .6, z - 4, z + 8, 4, 2, 3); }
  ],
  tree: [
    (g, v) => { const y = g.h - 8; [[-6, 1], [5, -2], [1, 4]].slice(0, 2 + (v & 1)).forEach(([x, d]) => { g.line([20 + x, y + d], [20 + x, y + d - 4], 1); g.blob(20 + x, y + d - 5, 2, 2); }); },
    (g, v) => { const y = g.h - 7, x = 17 + v * 2; if (v & 1) g.pine(x, y, 5, 15); else { g.line([x, y], [x, y - 5], 1); g.blob(x, y - 11, 4.4, 7.4, .5); } g.shadow(x + 3, y, 4); },
    (g, v) => { const y = g.h - 6; const T = (x, d, p) => { if (p) g.pine(x, y + d, 5, 15); else { g.line([x, y + d], [x, y + d - 5], 1); g.blob(x, y + d - 11, 4.4, 7.4, .5); } g.shadow(x + 3, y + d, 4); }; T(20, -7, v & 1); T(12, -2, v & 2); T(27, -2, !(v & 1)); if (v > 1) T(20, 3, 0); },
    g => { const y = g.h - 6; g.shadow(22, y, 12); g.poly([[16, y], [18, y - 16], [22, y - 16], [25, y]], (a, b) => dith(3 - (a - 16) / 5, a, b)); g.blob(28, y - 21, 8, 7); g.blob(12, y - 22, 8, 8); g.blob(20, y - 33, 11, 11); g.blob(18, y - 19, 7, 5); }
  ],
  lake: [ () => {},
    (g, v) => { [[14, -9], [24, -7], [19, -4], [21, -12]].forEach(([x, y], k) => { y += g.h; g.line([x - 2, y], [x + 2, y], 4); g.line([x - 1, y + 1], [x + 2, y + 1], 3); if (k < 2) { g.set(x, y - 1, 4); g.set(x, y - 2, 3); } }); },
    g => { const y = g.h - 8; g.poly([[11, y - 1], [28, y - 1], [24, y + 3], [14, y + 3]], (a, b) => b > y ? 3 : 4); g.line([19, y - 1], [19, y - 17], 4); g.poly([[20, y - 16], [28, y - 4], [20, y - 4]], 4); g.poly([[18, y - 13], [13, y - 4], [18, y - 4]], 3); },
    g => { const y = g.h - 8; for (let a = 0; a < 6.28; a += .08) { g.set(20 + Math.cos(a) * 9, y + Math.sin(a) * 4.5, 4); g.set(20 + Math.cos(a) * 9, y + 1 + Math.sin(a) * 4.5, 3); } g.line([19, y], [19, y - 8], 4); g.line([20, y], [20, y - 8], 3); for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 16; k++) { const t = k / 15; g.set(19.5 + s * t * 8, y - 8 - Math.sin(t * 2.5) * 9 + t * 7, k % 3 ? 4 : 0); } for (let k = 0; k < 9; k++) g.set(19 + (k & 1), y - 9 - k, 4); }
  ],
  road: [() => {}]
};
// ---- Futuristic stages ----
const glass = (d, k = 1) => (x, y) => { const q = ((x * k + y * 1) % 17 + 17) % 17; return y % 5 === 0 ? 1 : q < 3 ? 4 : dith(d, x, y); };
const neon = (x, y) => y % 4 === 0 ? 4 : 1;
ART.house.push(
  (g, v) => { g.box(.1, .1, .9, .9, 0, 5, 4, shd2, 3); g.box(.17, .17, .83, .83, 5, 74 + v * 3, glass(3.2), glass(2, -1), 4); const z = 74 + v * 3; g.box(.3, .3, .7, .7, z, z + 6, 4, 2, 3); const p = g.P(.5, .5, z + 6); g.line(p, [p[0], p[1] - 8], 1); g.set(p[0] - 1, p[1] - 8, 1); g.set(p[0] + 1, p[1] - 8, 1); g.line(g.P(.83, .83, 5), g.P(.83, .83, z), 4); },
  (g, v) => { const c = g.P(.5, .5, 0), x = c[0], y = c[1]; g.disc(x, y - 3, 14, 4, 4, 2); [[9, 6, 34], [7, 40, 28], [5, 68, 20]].forEach(([w, z, h]) => { for (let b = 0; b < h; b++) for (let a = -w; a <= w; a++) g.set(x + a, y - z - b + Math.sqrt(Math.max(0, w * w - a * a)) * .4, Math.abs(a) === w ? 1 : b % 5 === 0 ? 1 : a < -w * .35 ? 4 : dith(3 - a / w * 1.3, a & 7, b)); g.disc(x, y - z - h, w + 3, 2, 4, 2); }); g.line([x, y - 90], [x, y - 108], 1); g.disc(x, y - 97, 5 + (v & 1), 1, 3, 1); g.set(x, y - 109, 1); });
ART.shop.push(
  g => { g.box(.06, .06, .94, .94, 0, 24, neon, neon, 4); const a = g.P(.06, .94, 0), b = g.P(.94, .94, 0); g.rect(0, a, 3, 0, 9, 8, 4); g.rect(0, a, 5, 0, 5, 7, 1); g.rect(1, b, 2, 9, 11, 11, (x, y) => x === 0 || y === 0 || x === 10 || y === 10 ? 4 : hash(x, y >> 1) > .5 ? 4 : 2); g.box(.3, .3, .74, .74, 24, 52, glass(2.8), glass(1.9, -1), 3); g.rect(0, g.P(.3, .74, 24), 1, 8, 6, 16, (x, y) => x === 0 || x === 5 || y === 0 || y === 15 ? 1 : y % 4 < 2 ? 4 : 1); const p = g.P(.52, .52, 52); g.line(p, [p[0], p[1] - 8], 1); g.disc(p[0], p[1] - 9, 5, 1, 4, 1); },
  g => { const c = g.P(.5, .5, 0), x = c[0], y = c[1]; g.disc(x, y - 4, 15, 5, 4, neon); g.disc(x, y - 9, 10, 4, 3, 2); g.dome(x, y - 14, 8, (a, b) => dith(3.4 - a * .15 + b * .03, a & 7, b & 7)); for (let q = 0; q < 26; q++) { const w = Math.round(q * .42); g.set(x - w, y - 24 - q, q % 3 ? 3 : 0); g.set(x + w, y - 24 - q, q % 3 ? 2 : 0); } g.dome(x, y - 54, 11, (a, b) => (a + 22) % 6 === 0 || (b + 22) % 6 === 0 ? 1 : dith(3.6 - a * .12, a & 7, b & 7)); for (let a = 0; a < 6.28; a += .05) if (Math.sin(a) > -.3) g.set(x + Math.cos(a) * 17, y - 54 + Math.sin(a) * 5, 1); });
ART.farm.push(
  g => { crop(g, 1, true); fence(g, .03, .97, .97, .97); fence(g, .97, .97, .97, .03); const c = g.P(.5, .5, 0), x = c[0], y = c[1]; g.disc(x, y, 25, 4, 4, 2); [[-11, -2], [9, -4], [-1, 3], [0, -8]].forEach(([a, b]) => { g.line([x + a, y + b], [x + a, y + b - 4], 1); g.blob(x + a, y + b - 8, 5, 6); }); for (let a = 0; a < 6.3; a += .02) { g.set(x + Math.cos(a) * 23, y - 1 + (Math.sin(a) < 0 ? Math.sin(a) * 28 : Math.sin(a) * 11), 1); } [-12, 0, 12].forEach(q => { for (let t = -28; t < 10; t++) { const k = Math.sqrt(Math.max(0, 1 - (t / 28) ** 2)); if (t < 0 || q === 0) g.set(x + q * k, y - 1 + t, 1); } }); for (let q = 0; q < 9; q++) { g.set(x - 15 + q * .5, y - 12 - q, 4); g.set(x - 14 + q * .5, y - 12 - q, 4); } },
  g => { const c = g.P(.5, .5, 0), x = c[0], y = c[1]; crop(g, 1, true); fence(g, .03, .97, .97, .97); fence(g, .97, .97, .97, .03); g.disc(x, y + 1, 13, 4, 4, 2); for (let z = 0; z < 88; z++) for (let a = -3; a <= 3; a++) g.set(x + a, y - z, Math.abs(a) === 3 ? 1 : a < 0 ? 4 : z % 4 === 0 ? 1 : 2); [[22, 26], [18, 54], [13, 82]].forEach(([w, z]) => { g.disc(x, y - z, w, 4, (a, b) => dith(3.5, a & 7, b), neon); const n = Math.round(w / 3); for (let k = 0; k < n; k++) { const t = k / n * 6.28 + z, X = x + Math.cos(t) * w * .68, Y = y - z + Math.sin(t) * w * .32; g.blob(X, Y - 4, 4, 5); } }); });
ART.workshop.push(
  g => { g.box(.06, .06, .94, .94, 0, 16, 4, shd, 4); const a = g.P(.06, .94, 0), b = g.P(.94, .94, 0); g.rect(0, a, 3, 5, 24, 5, (x, y) => y === 0 || y === 4 || x % 6 === 0 ? 1 : 3); g.rect(1, b, 4, 0, 9, 11, (x, y) => x === 0 || x === 8 || y === 10 ? 1 : y % 3 ? 2 : 1); g.rect(1, b, 16, 5, 11, 5, 1); const c = g.P(.36, .36, 16); g.disc(c[0], c[1], 16, 3, 4, 2); g.dome(c[0], c[1] - 1, 13, (x, y) => (x + 26) % 7 === 0 ? 1 : dith(3.6 - x * .1, x & 7, y & 7)); const arm = (X, Y, s) => { g.line([X, Y], [X, Y - 17], 1); g.line([X + 1, Y], [X + 1, Y - 17], 3); g.line([X - 1, Y], [X - 1, Y - 17], 1); g.line([X, Y - 17], [X + 11 * s, Y - 24], 1); g.line([X, Y - 16], [X + 11 * s, Y - 23], 1); g.line([X + 11 * s, Y - 24], [X + 13 * s, Y - 14], 1); g.blob(X, Y - 17, 2.5, 2.5); g.blob(X + 11 * s, Y - 24, 2, 2); }; const p = g.P(.84, .3, 16), q = g.P(.28, .86, 16); arm(p[0], p[1], -1); arm(q[0], q[1], 1); const e = g.P(.36, .36, 30); g.line(e, [e[0], e[1] - 12], 1); g.disc(e[0], e[1] - 13, 4, 1, 4, 1); },
  g => { g.box(.05, .05, .95, .95, 0, 10, 4, shd, 4); const a = g.P(.05, .95, 0), b = g.P(.95, .95, 0); for (let k = 0; k < 5; k++) { g.rect(0, a, 3 + k * 5, 3, 3, 4, 1); g.rect(1, b, 3 + k * 5, 3, 3, 4, 1); } [[.14, .14], [.86, .14], [.14, .86], [.86, .86]].forEach(([u, v]) => { const p = g.P(u, v, 10); for (let z = 0; z < 48; z++) for (let q = -2; q <= 2; q++) g.set(p[0] + q, p[1] - z, Math.abs(q) === 2 || z % 8 === 0 ? 1 : q < 0 ? 4 : 3); g.blob(p[0], p[1] - 50, 3.5, 3.5); }); const c = g.P(.5, .5, 10), x = c[0], y = c[1]; g.disc(x, y, 15, 3, 1, 2); g.dome(x, y - 34, 17, (p, q) => { const r = Math.hypot(p + 5, q + 6); return r < 4 ? 4 : dith(4.2 - r * .13, p & 7, q & 7); }); const ring = (R, k, o) => { for (let t = 0; t < 6.28; t += .02) { const X = Math.cos(t) * R, Y = Math.sin(t) * R * .3 + X * k; if (Math.sin(t) > -.1) { g.set(x + X, y - 30 + o + Y, 1); g.set(x + X, y - 29 + o + Y, 4); g.set(x + X, y - 28 + o + Y, 1); } } }; ring(23, .22, 0); ring(23, -.22, 0); });
ART.beacon = [
  g => { const c = g.P(.5, .5, 0); g.disc(c[0], c[1], 6, 2, 4, 2); g.line(c, [c[0], c[1] - 15], 1); g.line([c[0] + 1, c[1]], [c[0] + 1, c[1] - 15], 1); g.box(.4, .4, .6, .6, 15, 21, 4, 3, 1); },
  g => { [[.28, .28], [.72, .28], [.28, .72], [.72, .72]].forEach(([a, b]) => g.line(g.P(a, b, 0), g.P(.5 + (a - .5) * .75, .5 + (b - .5) * .75, 24), 1)); g.line(g.P(.28, .72, 2), g.P(.68, .68, 20), 1); g.line(g.P(.72, .72, 2), g.P(.32, .68, 20), 1); g.line(g.P(.72, .28, 2), g.P(.68, .68, 20), 1); g.box(.24, .24, .76, .76, 24, 33, plank, plankS, 3); g.pyr(.18, .18, .82, .82, 33, 9, roofB, roofC); pane(g, 0, g.P(.24, .76, 24), 3, 3, 3, 4); },
  g => lightTower(g, 7, 34, 0), g => { g.box(.5, .1, .94, .5, 0, 9, 4, shd, 3); g.gable(.5, .1, .94, .5, 9, 7, roofB, shd); lightTower(g, 8, 52, 1); },
  g => { lightTower(g, 8, 60, 2); const c = g.P(.5, .5, 0); for (let k = 0; k < 14; k++) { g.set(c[0] - 6 - k, c[1] - 67 - k * .3, k % 2 ? 1 : 3); g.set(c[0] + 6 + k, c[1] - 67 - k * .3, k % 2 ? 1 : 3); } },
  g => { const c = g.P(.5, .5, 0), x = c[0], y = c[1]; g.disc(x, y - 2, 13, 5, 4, neon); [-9, 9].forEach(s => { for (let z = 0; z < 48; z++) { const X = x + s * (1 - Math.sin(z / 48 * 1.6) * .1) + (z > 34 ? -Math.sign(s) * (z - 34) * .2 : 0); g.set(X - 1, y - 6 - z, 1); g.set(X, y - 6 - z, z % 6 ? 4 : 1); g.set(X + 1, y - 6 - z, 1); } }); g.poly([[x, y - 92], [x + 8, y - 72], [x, y - 44], [x - 8, y - 72]], (a, b) => dith(a < x ? 4 : 2.3, a, b)); g.line([x, y - 92], [x, y - 44], 1); g.line([x - 8, y - 72], [x + 8, y - 72], 1); for (let a = 0; a < 6.28; a += .05) if (Math.sin(a) > -.2) g.set(x + Math.cos(a) * 14, y - 70 + Math.sin(a) * 5, 1); }
];
const lightTower = (g, w, h, k) => { const c = g.P(.5, .5, 0), x = c[0], y = c[1]; g.disc(x, y, w + 4, 3, 4, 2); for (let z = 0; z < h; z++) { const r = Math.round(w - z / h * w * .35); for (let a = -r; a <= r; a++) { const band = Math.floor(z / (h / 5)) & 1; g.set(x + a, y - z + Math.sqrt(Math.max(0, r * r - a * a)) * .45, Math.abs(a) === r ? 1 : band ? (a < 0 ? 2 : 1) : a < r * .3 ? 4 : 3); } } const t = y - h; g.disc(x, t, w, 2, 4, 1); g.box; for (let z = 1; z < 9; z++) for (let a = -3; a <= 3; a++) g.set(x + a, t - z, Math.abs(a) === 3 || a === 0 ? 1 : 4); for (let z = 0; z < 5; z++) for (let a = -4 + z; a <= 4 - z; a++) g.set(x + a, t - 9 - z, 1); if (k === 2) g.disc(x, t - 16, 6, 1, 4, 1); };
const hoverBase = (g, w, z) => { const c = g.P(.5, .5, 0), x = c[0], y = c[1]; for (let a = -w; a <= w; a++) for (let b = -Math.floor(w / 2); b <= w / 2; b++) if (a * a + b * b * 4 < w * w * .8 && ((a + b) & 1)) g.set(x + a, y + b, 2); for (let k = 0; k < 4; k++) { g.set(x - 5 + k * 3, y - 3 - k % 2 * 3, 1); g.set(x - 5 + k * 3, y - 4 - k % 2 * 3, 3); } g.disc(x, y - z, w, 3, 4, neon); g.disc(x, y - z + 4, Math.round(w * .5), 3, 2, 1); g.disc(x, y - z, w, 3, 4, neon); return [x, y - z]; };
ART.hover = [
  g => { const [x, y] = hoverBase(g, 12, 16); g.dome(x, y - 1, 8, (a, b) => b > -4 && b < -1 ? 1 : dith(3.8 - a * .15, a & 7, b & 7)); },
  g => { const [x, y] = hoverBase(g, 15, 20); g.dome(x - 3, y - 3, 7, (a, b) => b > -4 && b < -1 ? 1 : dith(3.8 - a * .15, a & 7, b & 7)); for (let z = 0; z < 22; z++) for (let a = -4; a <= 4; a++) g.set(x + 5 + a, y - z, Math.abs(a) === 4 || z % 5 === 0 ? 1 : a < 0 ? 4 : 3); g.disc(x + 5, y - 22, 6, 2, 4, 2); g.blob(x - 9, y + 1, 3, 4); },
  g => { const [x, y] = hoverBase(g, 17, 24); [[-8, 26, 4], [8, 32, 4], [0, 46, 5]].forEach(([d, h, w]) => { for (let z = 0; z < h; z++) for (let a = -w; a <= w; a++) g.set(x + d + a, y - z + (d ? 0 : 3), Math.abs(a) === w || z % 6 === 0 ? 1 : a < 0 ? 4 : dith(2.6, a & 7, z)); for (let z = 0; z < 10; z++) for (let a = -Math.round(w - z * w / 10); a <= w - z * w / 10; a++) g.set(x + d + a, y - h - z + (d ? 0 : 3), a < 0 ? 3 : 1); }); g.blob(x - 13, y + 2, 3, 4); g.blob(x + 13, y + 2, 3, 4); }
];
const drawRock = v => { const g = new Px(76, 72, 32), by = 66; const peak = (cx, b, w, h, sd) => { for (let y = 0; y < h; y++) { const q = y / h, L = q * w * (.92 + hash(y >> 2, sd) * .16), R = q * w * (.92 + hash(y >> 2, sd + 5) * .16), m = Math.sin(y * .45 + sd) * 1.6 + (hash(y >> 1, sd + 9) - .5) * 2; for (let x = -Math.floor(L); x <= R; x++) { const e = x <= -L + 1 || x >= R - 1; const crack = hash((x + (y >> 1)) >> 1, (y >> 2) + sd * 7); g.set(cx + x, b - h + y, e ? 1 : x < m ? (crack > .86 ? 1 : dith(4.1 - q * .7, x & 7, y)) : (crack > .7 ? 3 : dith(1.9 - q * .4, x & 7, y))); } } };
  if (v & 1) { peak(50, by - 8, 20, 34, 3 + v); peak(26, by - 4, 24, 50, 7 + v); peak(48, by, 14, 18, 2 + v); } else { peak(24, by - 9, 19, 32, 5 + v); peak(42, by - 4, 27, 56, 1 + v); peak(20, by + 1, 13, 17, 8 + v); } return g; };
// ---- The Generator: a floating, slowly turning gemstone ----
const GF = 16;
const drawGem = fr => { const g = new Px(72, 100), cx = 36, n = 8, th = fr / GF * Math.PI * 2 / n, ring = (r, y) => Array.from({ length: n }, (_, k) => { const a = th + k * Math.PI * 2 / n; return [cx + Math.cos(a) * r, y + Math.sin(a) * r * .32, Math.sin(a), a]; });
  const crown = ring(15, 15), girdle = ring(26, 35), tip = [cx, 96], fc = (pts, a, up) => { if (Math.sin(a) < -.08) return; const li = Math.cos(a - 2.35), v = 2.75 + li * 1.45 + up; g.poly(pts, (x, y) => ((x * 2 + y) % 23 === 0 && v > 2.6) ? 4 : dith(v, x, y), 1); };
  for (let k = 0; k < n; k++) { const j = (k + 1) % n, a = th + (k + .5) * Math.PI * 2 / n; fc([girdle[k], girdle[j], tip], a, -.25); fc([crown[k], crown[j], girdle[j], girdle[k]], a, .35); }
  g.poly(crown, (x, y) => dith(4.2 - (x - cx + 15) / 34, x, y)); const c = ring(7, 15); g.poly(c, 4, 3); return g.canvas(); };
const drawShard = () => { const g = new Px(9, 15); g.poly([[4, 0], [8, 5], [4, 14], [0, 5]], x => x < 4 ? 4 : 2); g.line([4, 0], [4, 14], 1); return g.canvas(); };
// ---- Island shape and growth ----
const N = 88, HW = 16, HH = 8, C = 44, V = N + 1;
const toXY = (u, v) => [(u - v) / 1.414 * 1.2, (u + v - 2 * C) / 1.414 / 1.2], toUV = (x, y) => { const a = y * 1.2 * 1.414, b = x / 1.2 * 1.414; return [C + (a + b) / 2, C + (a - b) / 2]; };
const GEO = {}, BASE = {};
const countLand = F => { const L = new Uint8Array(N * N); let n = 0; for (let i = 1; i < N - 1; i++) for (let j = 1; j < N - 1; j++) if (F[i * V + j] > .4 && F[(i + 1) * V + j] > .4 && F[i * V + j + 1] > .4 && F[(i + 1) * V + j + 1] > .4) { L[i * N + j] = 1; n++; } return [L, n]; };
const baseOf = shape => { if (BASE[shape]) return BASE[shape]; const S = SHAPES[shape], F = new Float32Array(V * V), W = new Float32Array(V * V); for (let i = 0; i < V; i++) for (let j = 0; j < V; j++) W[i * V + j] = (smooth(i / 6 + 3, j / 6 + 8) - .5) * 6 + (smooth(i / 2.2, j / 2.2) - .5) * 1.6;
  let lo = .6, hi = 1.6; for (let k = 0; k < 14; k++) { const z = (lo + hi) / 2; for (let i = 0; i < V; i++) for (let j = 0; j < V; j++) { const [x, y] = toXY(i, j); F[i * V + j] = S.f(x / z, y / z) * z + W[i * V + j]; } countLand(F)[1] < LANDS[LANDS.length - 1].squares ? lo = z : hi = z; }
  const g = toUV(S.gem[0] * hi, S.gem[1] * hi).map(Math.round), gem = { i: g[0], j: g[1], r: 1 }, D = new Float32Array(V * V).fill(1e6); D[gem.i * V + gem.j] = 0; const wet = S.hop ? 1.15 : 5; // walking distance from the gemstone decides what appears first
  for (let more = true, pass = 0; more && pass < 60; pass++) { more = false; for (let a = 0; a < V * V; a++) { const q = pass & 1 ? V * V - 1 - a : a, i = (q / V) | 0, j = q % V, m = F[q] > 0 ? 1 : wet; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const x = i + di, y = j + dj; if (x < 0 || y < 0 || x >= V || y >= V || (!di && !dj)) continue; const d = D[x * V + y] + (di && dj ? 1.414 : 1) * m; if (d < D[q] - 1e-4) { D[q] = d; more = true; } } } }
  for (let i = 0; i < V; i++) for (let j = 0; j < V; j++) { const near = Math.min(1, D[i * V + j] / 8); D[i * V + j] += (smooth(i / 4 + 50, j / 4) - .5) * 4 * near; }
  return BASE[shape] = { F, D, gem }; };
const geo = (shape, k) => { const key = shape + k; if (GEO[key]) return GEO[key]; const b = baseOf(shape), last = k >= LANDS.length - 1, F = new Float32Array(V * V), fill = R => { for (let q = 0; q < V * V; q++) F[q] = Math.min(b.F[q], R - b.D[q]); }; if (last) F.set(b.F); else { let lo = 3, hi = 140; for (let n = 0; n < 16; n++) { const R = (lo + hi) / 2; fill(R); countLand(F)[1] < LANDS[k].squares ? lo = R : hi = R; } fill(hi); }
  const [land, n] = countLand(F); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (land[i * N + j]) { const x = (i - j) * HW, y = (i + j + 1) * HH; x0 = Math.min(x0, x - 16); x1 = Math.max(x1, x + 16); y0 = Math.min(y0, y - 8); y1 = Math.max(y1, y + 8); }
  return GEO[key] = { land, n, F, gem: b.gem, box: [x0, y0, x1, y1] }; };
const onLand = (g, i, j) => i >= 0 && j >= 0 && i < N && j < N && g.land[i * N + j] === 1;
const nearGem = (g, i, j, s) => i + s > g.gem.i - g.gem.r && i <= g.gem.i + g.gem.r && j + s > g.gem.j - g.gem.r && j <= g.gem.j + g.gem.r;
const OX = 850, OY = 60, GW = 1700, GH = 1420;
const seaTile = fr => { const W = 288, H = 180, cw = 36, ch = 20, nx = W / cw, ny = H / ch, g = new Px(W, H); const M = (a, n) => ((a % n) + n) % n;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const px = x + Math.sin(y * Math.PI * 2 / 45) * 3, py = y + Math.sin(x * Math.PI * 2 / 48) * 2.2, a0 = Math.floor(px / cw), b0 = Math.floor(py / ch); let f = [1e9, 1e9, 1e9]; for (let a = a0 - 1; a <= a0 + 1; a++) for (let b = b0 - 1; b <= b0 + 1; b++) { const A = M(a, nx), B = M(b, ny), dx = (a + .1 + hash(A, B + 40) * .8) * cw - px, dy = ((b + .1 + hash(A + 60, B) * .8) * ch - py) * 1.7, D = Math.hypot(dx, dy); if (D < f[0]) f = [D, f[0], f[1]]; else if (D < f[1]) f = [f[0], D, f[1]]; else if (D < f[2]) f[2] = D; }
    const e = f[1] - f[0], knot = f[2] - f[0]; g.d[y * W + x] = knot < 4.6 && ((x + y + fr) & 1) ? 4 : e < 1.25 && (x + y * 2 + fr) % 3 !== 0 && hash(x >> 4, y >> 3) > .16 ? 3 + ((x + fr) & 1) : 1; }
  return g; };
const drawGround = (G, next) => { const g = new Px(GW, GH), at = (F, u, v) => { const i = Math.max(0, Math.min(N - 1, u | 0)), j = Math.max(0, Math.min(N - 1, v | 0)), p = u - i, q = v - j, k = i * V + j; return (F[k] * (1 - p) + F[k + V] * p) * (1 - q) + (F[k + 1] * (1 - p) + F[k + V + 1] * p) * q; };
  for (let Y = 0; Y < GH; Y++) for (let X = 0; X < GW; X++) { const x = X - OX, y = Y - OY, u = (x / HW + y / HH) / 2, v = (y / HH - x / HW) / 2; if (u < 0 || v < 0 || u >= N || v >= N) continue; const f = at(G.F, u, v); let c = 0;
    if (f < -2) { if (next) { const e = at(next.F, u, v); if (e > 0 && e < .16 && ((X >> 2) & 1)) g.d[Y * GW + X] = 3; } continue; }
    const d = f * 11 + (f < 2 ? (smooth(u * 1.3, v * 1.3) - .5) * 6 : 0), B = (BAY[(Y & 3) * 4 + (X & 3)] + .5) / 16;
    if (d < 0) { if (d > -1.6) c = 1; else if (B < .75 + d / 22) c = d > -8 ? 4 : 3; else if (next) { const e = at(next.F, u, v); if (e > 0 && e < .16 && ((X >> 2) & 1)) c = 3; } }
    else if (d < 2) c = 1; else if (d < 11 && B > d / 11 + .25) c = 3;
    else { c = 4; const h = hash(x >> 2, y >> 1); if (h > .972 && (x & 3) < 2) c = (x & 3) ? 3 : 2; const p = u - Math.round(u), q = v - Math.round(v); if ((Math.abs(p) < .032 || Math.abs(q) < .032) && (x & 3) === 0) c = 3; }
    g.d[Y * GW + X] = c; }
  const cx = (G.gem.i - G.gem.j) * HW, cy = (G.gem.i + G.gem.j + 1) * HH; for (let y = -24; y <= 24; y++) for (let x = -47; x <= 47; x++) { const r = Math.hypot(x / 2, y), an = Math.atan2(y, x / 2); if (r > 22.6) continue; let c = r > 21.4 ? 1 : r > 18 ? (Math.floor(an * 8 + 40) & 1 ? 4 : 2) : r > 16.8 ? 1 : r > 14.6 ? 4 : r > 11 ? (Math.abs(Math.sin(an * 4)) > .92 ? 4 : 1) : r > 10 ? 4 : dith(1.2 + (10 - r) / 10 * 1.5, x, y); g.set(OX + cx + x, OY + cy + y, c); }
  return g; };
// Wild trees and mountains that come with new land
const wild = (G, old, items) => { const out = items.slice(), occ = new Uint8Array(N * N); let id = out.reduce((a, o) => Math.max(a, o.id), 0) + 1; out.forEach(o => { const s = o.t === 'rock' ? 2 : BUILDS[o.t].size; for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) occ[(o.i + a) * N + o.j + b] = 1; });
  const fresh = (i, j, s) => { for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) if (!onLand(G, i + a, j + b) || (old && onLand(old, i + a, j + b)) || occ[(i + a) * N + j + b]) return false; return !nearGem(G, i, j, s); }, add = (t, i, j, l, s) => { out.push({ id: id++, t, i, j, l }); for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) occ[(i + a) * N + j + b] = 1; };
  if (old) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (smooth(i / 4 + 70, j / 4) > .74 && hash(i, j) > .5 && fresh(i, j, 2)) add('rock', i, j, 0, 2);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const n = smooth(i / 4 + 30, j / 4), h = hash(i + 17, j + 5); if (fresh(i, j, 1)) { if (n > .66 && h > .35) add('tree', i, j, h > .7 ? 2 : 1, 1); else if (h > .955) add('tree', i, j, 1, 1); } } return out; };
// A finished city for previewing, built inside the same rules a player follows
const makeCity = shape => { const G = geo(shape, LANDS.length - 1), gm = G.gem, out = [], occ = new Uint8Array(N * N), R = new Uint8Array(N * N); let id = 1; const free = (i, j, s) => { for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) if (!onLand(G, i + a, j + b) || occ[(i + a) * N + j + b]) return false; return !nearGem(G, i, j, s); };
  const add = (t, i, j, l) => { const s = t === 'rock' ? 2 : BUILDS[t].size; if (!free(i, j, s)) return false; out.push({ id: id++, t, i, j, l }); for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) occ[(i + a) * N + j + b] = 1; return true; };
  const inn = (i, j) => onLand(G, i, j) && G.F[i * V + j] > 2.2 && smooth(i / 6, j / 6 + 20) < .8, ri = i => ((i - gm.i + 2) % 9 + 9) % 9, on = i => { const q = ri(i); return q === 0 || q === 4; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (inn(i, j) && smooth(i / 3.4 + 12, j / 3.4) > .8) add('lake', i, j, hash(i, j) > .92 ? 2 : hash(i, j) > .7 ? 1 : 0);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if ((on(i) || ri(j) === 0 || ri(j) === 5) && inn(i, j) && add('road', i, j, 0)) R[i * N + j] = 1;
  const side = (i, j, s) => { for (let k = 0; k < s; k++) if (R[(i + k) * N + j - 1] || R[(i + k) * N + j + s] || R[(i - 1) * N + j + k] || R[(i + s) * N + j + k]) return true; return false; }, core = (i, j) => Math.hypot(i - gm.i, j - gm.j) + (hash(j, i) - .5) * 8, st = (c, h) => c < 9 ? (h > .84 ? 5 : h > .68 ? 4 : h > .45 ? 3 : h > .25 ? 2 : 1) : c < 17 ? (h > .95 ? 4 : h > .82 ? 3 : h > .5 ? 2 : 1) : h > .93 ? 3 : h > .6 ? 2 : h > .25 ? 1 : 0;
  for (let i = 1; i < N - 2; i++) for (let j = 1; j < N - 2; j++) { if (!inn(i, j) || !side(i, j, 2)) continue; const h = hash(i + 7, j + 3), z = smooth(i / 7 + 5, j / 7), c = core(i, j); if (h > .6 && z > .56) add('workshop', i, j, Math.min(5, st(c, hash(i, j + 2)))); else if (h > .6 && z < .4) add('farm', i, j, Math.min(5, st(c, hash(i, j + 2)))); }
  for (let i = 1; i < N - 1; i++) for (let j = 1; j < N - 1; j++) { if (!inn(i, j) || !side(i, j, 1)) continue; const h = hash(i, j), q = hash(i + 31, j), c = core(i, j); const fr = i + j - gm.i - gm.j, open = fr > -2 && fr < 15 && Math.abs(i - j - gm.i + gm.j) < 7; if (h < .36) { if (hash(j + 9, i) > .3) add('tree', i, j, h > .2 ? 1 : 0); } else if (open) add('house', i, j, h > .8 ? 1 : 0); else if (q > .985) add('hover', i, j, 1); else if (q > .965) add('beacon', i, j, h > .5 ? 3 : 2); else if (q > .84) add('shop', i, j, st(c, h)); else add('house', i, j, st(c, h)); }
  return wild(G, geo(shape, 0), out); };
const pack = a => a.map(o => [o.t, o.i, o.j, o.l].join()).join(';'), unpack = s => !s ? [] : s.split(';').map((q, k) => { const [t, i, j, l] = q.split(','); return { id: k + 1, t, i: +i, j: +j, l: +l }; });
// How an island runs. q is an island: { items, lv, free }. Homes fill up to what farms and shops support (from FOOD_LEVEL),
// then workers are shared out, oldest workplace first (from WORK_LEVEL). free: people who are always supported.
const many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const RUNS = new WeakMap();
const sums = items => { if (RUNS.has(items)) return RUNS.get(items); const r = { homes: 0, holds: 0, builds: 0, work: [], n: {} }; items.forEach(o => { const b = BUILDS[o.t]; r.n[o.t] = (r.n[o.t] || 0) + 1; if (!b) return; if (b.solid) r.builds++; if (b.people) r.homes += b.people[o.l]; if (b.holds) r.holds += b.holds[o.l]; if (b.workers) r.work.push(o); }); RUNS.set(items, r); return r; };
const freeFor = items => { const q = sums(items); return Math.max(FREE_PEOPLE, q.homes - q.holds); }; // set when food begins, so nobody ever leaves
const runOf = ({ items, lv, free }) => { const q = sums(items), fed = lv >= FOOD_LEVEL, works = lv >= WORK_LEVEL, holds = (free || FREE_PEOPLE) + q.holds, people = fed ? Math.min(q.homes, holds) : q.homes, idle = new Set(); let spare = people, jobs = 0, sum = 0, busy = 0;
  if (works) q.work.forEach(o => { const b = BUILDS.workshop, w = b.workers[o.l]; jobs += w; if (w > spare) return idle.add(o.id); spare -= w; busy++; sum += b.bonus[o.l]; });
  return { fed, works, homes: q.homes, holds, people, jobs, spare, busy, idle, bonus: Math.min(BONUS_CAP, sum), full: sum >= BONUS_CAP, short: fed ? Math.max(0, q.homes - holds) : 0 }; };
const tally = isle => { const q = sums(isle.items); return { ...q.n, people: runOf(isle).people, builds: q.builds }; };
const stageRank = (t, l) => BUILDS[t].stageRank ? BUILDS[t].stageRank[l] : Math.max(BUILDS[t].rank, STAGE_RANK[l]);
const MINI = new Map();
const mini = (shape, k, items) => { const key = items || shape + k; if (MINI.has(key)) return MINI.get(key); const G = geo(shape, k), [x0, y0, x1, y1] = G.box, X0 = x0 / 16, Y0 = y0 / 16, w = Math.ceil((x1 - x0) / 16) + 2, h = Math.ceil((y1 - y0) / 16) + 2, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), put = (i, j, f, s = 1) => { x.fillStyle = f; x.fillRect(Math.round(i - j - 1 - X0) + 1, Math.floor((i + j) / 2 - Y0) + 1, 2 * s, s); };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (G.land[i * N + j]) put(i, j, PAL[4]); (items || []).forEach(o => put(o.i, o.j, o.t === 'road' ? PAL[4] : o.t === 'lake' ? PAL[1] : o.t === 'tree' || o.t === 'rock' ? PAL[3] : hash(o.i, o.j) > .6 ? PAL[2] : PAL[3])); put(G.gem.i, G.gem.j, PAL[1], 2); const q = Math.min(2, 150 / w, 92 / h), r = { src: c.toDataURL(), w: Math.round(w * q) + 'px', h: Math.round(h * q) + 'px' }; if (MINI.size > 40) MINI.clear(); MINI.set(key, r); return r; };
const PACKED = new WeakMap(), packOf = items => { if (!PACKED.has(items)) PACKED.set(items, pack(items)); return PACKED.get(items); };
