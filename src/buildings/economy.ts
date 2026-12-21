import { BUILDS, STAGE_RANK } from '../../config/buildings';
import { BONUS_CAP, FOOD_LEVEL, FREE_PEOPLE, WORK_LEVEL } from '../../config/economy';

// How an island runs. q is an island: { items, lv, free }. Homes fill up to what farms and shops support (from FOOD_LEVEL),
// then workers are shared out, oldest workplace first (from WORK_LEVEL). free: people who are always supported.
export const RUNS = new WeakMap();
export const sums = (items) => {
  if (RUNS.has(items)) return RUNS.get(items);
  const r = { homes: 0, holds: 0, builds: 0, work: [], n: {} };
  items.forEach((o) => {
    const b = BUILDS[o.t];
    r.n[o.t] = (r.n[o.t] || 0) + 1;
    if (!b) return;
    if (b.solid) r.builds++;
    if (b.people) r.homes += b.people[o.l];
    if (b.holds) r.holds += b.holds[o.l];
    if (b.workers) r.work.push(o);
  });
  RUNS.set(items, r);
  return r;
};
export const freeFor = (items) => {
  const q = sums(items);
  return Math.max(FREE_PEOPLE, q.homes - q.holds);
}; // set when food begins, so nobody ever leaves
export const runOf = ({ items, lv, free }) => {
  const q = sums(items),
    fed = lv >= FOOD_LEVEL,
    works = lv >= WORK_LEVEL,
    holds = (free || FREE_PEOPLE) + q.holds,
    people = fed ? Math.min(q.homes, holds) : q.homes,
    idle = new Set();
  let spare = people,
    jobs = 0,
    sum = 0,
    busy = 0;
  if (works)
    q.work.forEach((o) => {
      const b = BUILDS.workshop,
        w = b.workers[o.l];
      jobs += w;
      if (w > spare) return idle.add(o.id);
      spare -= w;
      busy++;
      sum += b.bonus[o.l];
    });
  return {
    fed,
    works,
    homes: q.homes,
    holds,
    people,
    jobs,
    spare,
    busy,
    idle,
    bonus: Math.min(BONUS_CAP, sum),
    full: sum >= BONUS_CAP,
    short: fed ? Math.max(0, q.homes - holds) : 0,
  };
};
export const tally = (isle) => {
  const q = sums(isle.items);
  return { ...q.n, people: runOf(isle).people, builds: q.builds };
};
export const stageRank = (t, l) => (BUILDS[t].stageRank ? BUILDS[t].stageRank[l] : Math.max(BUILDS[t].rank, STAGE_RANK[l]));
