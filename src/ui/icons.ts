export const ICONS = {
  coin: '...XXXXXX...|..X......X..|.X...XX...X.|X...XXXX...X|X..XX..XX..X|X..XX......X|X..XX......X|X..XX..XX..X|X...XXXX...X|.X...XX...X.|..X......X..|...XXXXXX...',
  plus: '............|............|.....XX.....|.....XX.....|.....XX.....|..XXXXXXXX..|..XXXXXXXX..|.....XX.....|.....XX.....|.....XX.....|............|............',
  minus:
    '............|............|............|............|............|..XXXXXXXX..|..XXXXXXXX..|............|............|............|............|............',
  fit: '............|.XXXX..XXXX.|.XX......XX.|.X........X.|.X...XX...X.|....XXXX....|....XXXX....|.X...XX...X.|.X........X.|.XX......XX.|.XXXX..XXXX.|............',
  hammer:
    '...XXXXXX...|..XXXXXXXXX.|.XXXXXXXXXX.|..XXXXXX..X.|.....XX.....|.....XX.....|.....XX.....|.....XX.....|.....XX.....|.....XX.....|.....XX.....|.....XX.....',
  book: '............|.XXXX..XXXX.|X....XX....X|X.XX.XX.XX.X|X....XX....X|X.XX.XX.XX.X|X....XX....X|X.XX.XX.XX.X|X....XX....X|XXXX.XX.XXXX|....XXXX....|............',
  map: '............|..XX....XX..|.XXXX..XXXX.|XX.XXXXXX.XX|XX..XX.XX.XX|XX..XX..X.XX|XX.XX..XX.XX|XX.XX..XX.XX|XX.XXXXXX.XX|XXXX.XX.XXXX|.XX......XX.|............',
  up: '............|.....XX.....|....XXXX....|...XXXXXX...|..XXXXXXXX..|.XXXXXXXXXX.|....XXXX....|....XXXX....|....XXXX....|....XXXX....|....XXXX....|............',
  land: '............|............|.....XX.....|...XX..XX...|.XX......XX.|XX........XX|XXXX....XXXX|.XXXXXXXXXX.|...XXXXXX...|.....XX.....|............|............',
  x: '............|.XX......XX.|.XXX....XXX.|..XXX..XXX..|...XXXXXX...|....XXXX....|....XXXX....|...XXXXXX...|..XXX..XXX..|.XXX....XXX.|.XX......XX.|............',
  gem: '............|...XXXXXX...|..X.X..X.X..|.X..X..X..X.|XXXXXXXXXXXX|.X..X..X..X.|..X.X..X.X..|..X..XX..X..|...X.XX.X...|....XXXX....|.....XX.....|............',
  play: '............|..XX........|..XXXX......|..XXXXXX....|..XXXXXXXX..|..XXXXXXXXX.|..XXXXXXXXX.|..XXXXXXXX..|..XXXXXX....|..XXXX......|..XX........|............',
  pause:
    '............|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|..XXX..XXX..|............',
};
export const icPath = (s) =>
  s
    .split('|')
    .map((r, y) => [...r].map((c, x) => (c === 'X' ? `M${x} ${y}h1v1h-1z` : '')).join(''))
    .join('');
