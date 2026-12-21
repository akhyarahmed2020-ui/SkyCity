// The countdown is always worked out from the saved start time, so it keeps going while the app is closed.
export const secondsLeft = (s: { left: number; at: number | null; fast: boolean }, now: number) =>
  Math.max(0, s.left - (s.at ? (Math.max(0, now - s.at) / 1000) * (s.fast ? 60 : 1) : 0));
// Extra coins from working factories. bonus is per 25 minutes of focus.
export const factoryCoins = (bonus: number, minutes: number) => Math.floor((bonus * minutes) / 25);
