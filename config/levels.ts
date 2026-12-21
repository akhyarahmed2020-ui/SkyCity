// Path 1, upwards. Each level lists what you need to reach it.
export const LEVELS = [
  { name: 'Camp', gives: 'Houses, shops, farms, trees, lakes and roads', need: {} },
  { name: 'Hamlet', gives: 'Workshops', need: { people: 10 } },
  { name: 'Village', gives: 'Stage 3 buildings. Food starts to matter', need: { people: 30, shop: 2, farm: 1 } },
  { name: 'Town', gives: 'Stage 4: towers. Factories start to earn', need: { people: 65, shop: 4, farm: 2, workshop: 1 } },
  { name: 'City', gives: 'Beacons, a new building', need: { people: 120, shop: 6, farm: 3, workshop: 2 } },
  { name: 'Metropolis', gives: 'Stage 5: glass towers and more', need: { people: 200, shop: 8, farm: 4, workshop: 4 } },
  { name: 'Neon City', gives: 'Stage 6: sky spires and more', need: { people: 320, shop: 10, farm: 5, workshop: 6 } },
  { name: 'Sky City', gives: 'Hover homes, and a new island', need: { people: 480, shop: 12, farm: 6, workshop: 8 } },
];
// Path 2, outwards. level: the level you need first, one step behind the land.
export const LANDS = [
  { squares: 100 },
  { squares: 196, builds: 6, coins: 20, level: 0 },
  { squares: 324, builds: 14, coins: 40, level: 1 },
  { squares: 529, builds: 24, coins: 70, level: 2 },
  { squares: 784, builds: 36, coins: 110, level: 3 },
  { squares: 1156, builds: 50, coins: 160, level: 4 },
  { squares: 1681, builds: 66, coins: 220, level: 5 },
  { squares: 2500, builds: 84, coins: 300, level: 6 },
];
