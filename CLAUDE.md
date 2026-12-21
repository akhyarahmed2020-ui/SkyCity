# SkyCity

A calm pixel-art focus game for Android. Read `docs/game-design.md` for the game and `docs/decisions.md` for choices already made.

- **Run:** `npm install`, then `npm run dev`. **Check:** `npm test` and `npm run build` (which also checks types).
- **Numbers live in `config/`:** buildings, prices, levels, land, island shapes, rules, timers and the four greys. Change them there, not in `src/`.
- **Code lives in `src/`,** one folder per system: `core` (the game itself and its canvas), `islands`, `generator` (timer), `construction` (placement), `buildings` (how an island runs), `saves`, `art` and `ui`.
- **Saves:** if the shape of a save changes, raise `SAVE_VERSION` in `src/saves/saves.ts` and add a migration. Never break an existing save.
- **App icon:** drawn by `tools/icon.html`. See `tools/icon.mjs`.
- **This repository is public.** Never commit the signing key, passwords or the style reference screenshots.
- Ask Akhyar before adding a major feature. Put ideas in `docs/ideas.md`.
