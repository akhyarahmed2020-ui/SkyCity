import { describe, expect, it } from 'vitest';
import { BUILDS } from '../config/buildings';
import { BONUS_CAP, FREE_PEOPLE } from '../config/economy';
import { SHAPES } from '../config/islands';
import { LANDS, LEVELS } from '../config/levels';
import { runOf } from '../src/buildings/economy';
import { checkPlacement } from '../src/construction/placement';
import { factoryCoins, secondsLeft } from '../src/generator/timer';
import { N, geo, nearGem, onLand } from '../src/islands/geography';
import { newest, toSave } from '../src/saves/saves';

const put = (t: string, i: number, j: number, l = 0, id = i * N + j) => ({ id, t, i, j, l });
const board = (items: any[]) => {
  const at = (x: number, y: number) =>
    items.find((o) => x >= o.i && y >= o.j && x < o.i + BUILDS[o.t].size && y < o.j + BUILDS[o.t].size)?.id || 0;
  return [at, (id: number) => items.find((o) => o.id === id)] as const;
};

describe('grid', () => {
  it.each(Object.keys(SHAPES))('%s only ever gains land, close to the planned size', (shape) => {
    for (let k = 0; k < LANDS.length; k++) {
      const G = geo(shape, k);
      expect(Math.abs(G.n - LANDS[k].squares)).toBeLessThanOrEqual(4);
      if (k) geo(shape, k - 1).land.forEach((on: number, q: number) => on && expect(G.land[q]).toBe(1));
    }
  });
});

describe('placement', () => {
  const G = geo('round', 3);
  let i = G.gem.i + 5,
    j = G.gem.j + 1;
  const check = (items: any[], t: string, x: number, y: number) => checkPlacement(G, ...board(items), t, x, y);
  it('allows open land and refuses the sea, the gemstone and taken squares', () => {
    expect(onLand(G, i, j) && !nearGem(G, i, j, 1)).toBe(true);
    expect(check([], 'house', i, j)).toBe('');
    expect(check([], 'house', 1, 1)).toMatch(/off the island/);
    expect(check([], 'house', G.gem.i, G.gem.j)).toMatch(/gemstone/);
    expect(check([put('house', i, j)], 'tree', i, j)).toMatch(/already/);
  });
  it('keeps one side of every building open', () => {
    const three = [put('house', i - 1, j), put('house', i, j - 1), put('house', i, j + 1)];
    expect(check(three, 'house', i, j)).toBe('');
    expect(check([...three, put('house', i + 1, j)], 'house', i, j)).toMatch(/open side/);
    expect(check([...three, put('house', i, j)], 'house', i + 1, j)).toMatch(/box in/);
    expect(check([...three, put('house', i, j)], 'tree', i + 1, j)).toBe('');
  });
});

describe('timer and pay', () => {
  it('counts from the saved start time, however long the app was closed', () => {
    const s = { left: 1500, at: 1_000_000, fast: false };
    expect(secondsLeft(s, 1_000_000 + 600_000)).toBe(900);
    expect(secondsLeft(s, 1_000_000 + 9_000_000)).toBe(0);
    expect(secondsLeft(s, 0)).toBe(1500); // the clock moved back
    expect(secondsLeft({ ...s, at: null }, 5e12)).toBe(1500);
  });
  it('pays factory coins only for whole shares of 25 minutes', () => {
    expect([factoryCoins(10, 25), factoryCoins(10, 50), factoryCoins(10, 5), factoryCoins(10, 0)]).toEqual([10, 20, 2, 0]);
  });
});

describe('how an island runs', () => {
  const homes = Array.from({ length: 30 }, (_, k) => put('house', 1 + k, 1, 1)), // room for 150
    works = Array.from({ length: 12 }, (_, k) => put('workshop', 1 + 2 * k, 5));
  it('starts food at Village and work at Town', () => {
    expect(runOf({ items: homes, lv: 1, free: FREE_PEOPLE }).people).toBe(150);
    expect(runOf({ items: homes, lv: 2, free: FREE_PEOPLE }).people).toBe(FREE_PEOPLE);
    expect(runOf({ items: [...homes, ...works], lv: 2, free: 150 }).bonus).toBe(0);
  });
  it('pauses workplaces without workers and limits their coins', () => {
    const r = runOf({ items: [...homes, ...works], lv: 3, free: FREE_PEOPLE });
    expect([r.busy, r.idle.size, r.bonus]).toEqual([5, 7, 5]);
    expect(runOf({ items: [...homes, ...works], lv: 3, free: 150 }).bonus).toBe(BONUS_CAP);
  });
  it('asks only for people, shops, farms and workshops', () =>
    LEVELS.forEach((q) => Object.keys(q.need).forEach((k) => expect(['people', 'shop', 'farm', 'workshop']).toContain(k))));
});

describe('saves', () => {
  const isle = { name: 'Grey Island', shape: 'round', ex: 2, lv: 1, free: 40, items: [{ id: 1, t: 'house', i: 40, j: 41, l: 2 }] };
  const state: any = {
    coins: 31,
    mins: 25,
    day: 'd',
    cur: 1,
    isles: [isle, { ...isle, shape: 'ring' }],
    fast: false,
    plan: 1,
    round: 2,
    phase: 'focus',
    left: 1500,
    at: 1234,
  };
  it('brings everything back, including a running session', () => expect(newest([toSave(state, 5)])).toEqual(state));
  it('uses the newest copy and skips damaged ones', () => {
    const old = toSave({ ...state, coins: 1 }, 1),
      now = toSave(state, 9);
    expect(newest([old, now]).coins).toBe(31);
    expect(newest([now.slice(0, 80), old]).coins).toBe(1);
    expect(newest([null, '{}', 'nonsense'])).toBe(null);
  });
});
