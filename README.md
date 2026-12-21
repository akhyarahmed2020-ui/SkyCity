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

- [Version 1](https://github.com/akhyarahmed2020-ui/SkyCity/tree/f486e0f4753372b00f2e16e5f9e0854cc9e42df1): first schematic
- [Version 2](https://github.com/akhyarahmed2020-ui/SkyCity/tree/bd09a6e0376b2075c0a09d3824673c20ff2b27ed): city-scale island
- [Version 3](https://github.com/akhyarahmed2020-ui/SkyCity/tree/8b8ae388880fdd6a441bbc8a4f558fa5a56aee73): growing islands and levels
- [Version 4](https://github.com/akhyarahmed2020-ui/SkyCity/tree/ec5b773b4ac285cbc7cb99635ded0136198f2db6): buildings with jobs, which became the app

The font is Jersey 15, used under the SIL Open Font License 1.1.
