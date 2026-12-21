import { Preferences } from '@capacitor/preferences';
import { type GameState, newest, toSave } from './saves';

// Two places: the web view's own storage, which is written at once, and Android's app storage, which survives the web view being cleared.
// The save from the last visit is kept as a third copy.
const KEY = 'game-save',
  LAST = 'game-save-last-visit';
const local = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const native = (key: string) =>
  Preferences.get({ key })
    .then((r) => r.value)
    .catch(() => null);

export const load = async () => {
  const copies = [local(KEY), await native(KEY), await native(LAST)],
    state = newest(copies);
  if (state) Preferences.set({ key: LAST, value: toSave(state, 0) }).catch(() => {}); // time 0: only used when the others cannot be read
  return state;
};

let last = '',
  waiting: ReturnType<typeof setTimeout> | null = null,
  text = '';
export const flush = () => {
  if (waiting) clearTimeout(waiting);
  waiting = null;
  if (text) Preferences.set({ key: KEY, value: text }).catch(() => {});
};
export const save = (s: GameState) => {
  const same = toSave(s, 0);
  if (same === last) return;
  last = same;
  text = toSave(s, Date.now());
  try {
    localStorage.setItem(KEY, text);
  } catch {
    /* the native copy still works */
  }
  waiting ??= setTimeout(flush, 400);
};
