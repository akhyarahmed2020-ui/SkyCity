# SkyCity

A calm focus game. Finish Pomodoro sessions to earn coins, and grow a small pixel-art island into a futuristic city.

![SkyCity logo](docs/logo.png)

## What is here

- **The game:** `src/` for code and `config/` for every building, price, level, rule and island shape.
- **The Android app:** `android/`, built by the "Build Android APK" workflow.
- **The design schematic it grew from:** `schematic/`. It plays inside Claude, not by opening the file in a browser.
- **Notes:** `docs/` and `CHANGELOG.md`.

To run it in a browser: `npm install`, then `npm run dev`.

## How it works

- **Two ways to grow:** outwards in 7 expansions, from about 100 to 2,500 squares, and upwards through 8 levels, from Camp to Sky City.
- **Every building has a job:** homes bring people, farms and shops support them from Village, and factories employ them from Town.
- **Coins only come from focus sessions.** Factories add a small, limited bonus. Nothing decays while you are away.
- **New islands:** each Sky City unlocks another island in a shape you choose. Earlier islands stay saved.

Art, prices and numbers are placeholders. Biomes are planned for later.

## Schematic versions

Each one is a tag: `v1` first schematic, `v2` city-scale island, `v3` growing islands and levels, `v4` buildings with jobs.

The font is Jersey 15, used under the SIL Open Font License 1.1.
