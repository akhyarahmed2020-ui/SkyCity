import { BONUS_CAP } from './economy';

export const RULES = [
  [
    'Keep one side open',
    'A building needs at least one side that is not another building. Grass, trees, roads and water all count as open.',
  ],
  ['Do not box in neighbours', 'You cannot place a building that closes the last open side of the one next door.'],
  ['Give the gemstone space', 'Nothing can be built on the squares around the gemstone.'],
  ['Stay on dry land', 'Everything goes on free squares of the island. The sea is off limits.'],
  ['Feed your people', 'From Village on, farms and shops decide how many homes can fill up. People already living here always stay.'],
  [
    'Factories need workers',
    'From Town on, every workshop and factory employs some of your people. Without enough it pauses until more arrive. Nothing is ever lost.',
  ],
  [
    'Factories pay you back',
    'From Town on, working ones add coins when you finish a focus session, up to ' +
      BONUS_CAP +
      ' for every 25 minutes. They earn nothing on their own.',
  ],
  [
    'Two ways to grow',
    'Level up with people, shops, farms and workshops. Grow your land with buildings and coins. Land can be one step ahead of your level.',
  ],
  [
    'Settle a new island',
    'Each Sky City earns you one new island. You choose its shape, and your other islands stay saved. Coins are shared.',
  ],
];
