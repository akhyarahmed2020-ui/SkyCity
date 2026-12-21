import { FREE_PEOPLE } from '../../config/economy';
import { freeFor } from '../buildings/economy';
import { packOf, unpack } from './pack';

// The shape of a save. Raise SAVE_VERSION when it changes, and add a step to MIGRATIONS that turns the old shape into the new one.
export const SAVE_VERSION = 1;
const MIGRATIONS: Record<number, (save: any) => any> = {};

export interface Island {
  name: string;
  shape: string;
  ex: number; // expansions done
  lv: number; // civilisation level
  free: number; // people who never need food
  items: any[];
}

export interface GameState {
  coins: number;
  mins: number; // minutes focused on `day`
  day: string;
  cur: number; // the island being shown
  isles: Island[];
  fast: boolean; // test switch: 1 second counts as 1 minute
  plan: number;
  round: number;
  phase: 'focus' | 'short' | 'long';
  left: number; // seconds left when the timer was last started or paused
  at: number | null; // when it was started, or null when paused
}

export const toSave = (s: GameState, now: number) =>
  JSON.stringify({ v: SAVE_VERSION, savedAt: now, ...s, isles: s.isles.map((q) => ({ ...q, items: packOf(q.items) })) });

const read = (text: string | null) => {
  if (!text) return null;
  try {
    let s = JSON.parse(text);
    while (s.v < SAVE_VERSION) s = { ...MIGRATIONS[s.v](s), v: s.v + 1 };
    if (s.v !== SAVE_VERSION || !Array.isArray(s.isles) || !s.isles[s.cur] || !Number.isFinite(s.coins)) return null;
    const { v, savedAt, ...rest } = s;
    const isles = s.isles.map((q) => {
      const items = unpack(q.items);
      return { ...q, free: q.free || freeFor(items) || FREE_PEOPLE, items };
    });
    return { savedAt: savedAt || 0, state: { ...rest, isles } as GameState };
  } catch {
    return null;
  }
};

// The newest copy that can be read. A damaged copy is skipped, so one bad write cannot lose the game.
export const newest = (copies: (string | null)[]) =>
  copies
    .map(read)
    .filter(Boolean)
    .sort((a, b) => b.savedAt - a.savedAt)[0]?.state || null;
