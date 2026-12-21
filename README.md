# Floating Islands

A calm focus game. Finish Pomodoro sessions to earn coins, and grow a small pixel-art island into a futuristic city.

This repository holds the interactive design schematic. The real game has not been started.

## What is here

- `schematic/Main.dc.html`: the whole schematic, for a Galaxy S24 Ultra screen (412×915). It is a Claude Design canvas file, so it plays inside Claude and not by opening it in a browser.
- `schematic/canvas.json`: the canvas layout and notes.
- `schematic/src/`: the editable source. `game.js` holds every building, level, price, rule and island shape, plus the pixel art. `comp.js` is the behaviour, `view.html` the screens and `icons.js` the icons.
- `schematic/build.py`: puts the source together into `Main.dc.html`. Run `python3 schematic/build.py` after an edit.

## How it works (version 4)

- **Two ways to grow:** outwards in 7 expansions, from about 100 to 2,500 squares, and upwards through 8 levels, from Camp to Sky City.
- **Every building has a job:** homes bring people, farms and shops support them from Village, and factories employ them from Town.
- **Coins only come from focus sessions.** Factories add a small, limited bonus. Nothing decays while you are away.
- **New islands:** each Sky City unlocks another island in a shape you choose. Earlier islands stay saved.

Art, prices and numbers are placeholders. Biomes are planned for later.

## Versions

Each version is a tag: `v1` first schematic, `v2` city-scale island, `v3` growing islands and levels, `v4` buildings with jobs.
