# Decisions

## Confirmed by Akhyar

- The app is called SkyCity. Its logo is a floating city with clouds on grey.
- It ships as an Android APK. The repository is public.
- Small starting island that grows in steps, plus civilisation levels.
- New islands in a chosen shape after Sky City, with earlier islands saved. Biomes come later.
- Buildings have jobs: homes, food and shops, and workers. Factory coins are limited and only paid after focus.

## Trial choices, easy to change

- **The game is drawn on a plain canvas, not with the Phaser engine.** The schematic already ran at 60 frames per second this way in a desktop browser with a full 2,500-square city. Revisit if a real phone is slower.
- **The first build has all levels, not only those up to Town,** because they already existed.
- The game code is TypeScript with loose type checks, since it grew out of the schematic. Tighten it system by system.
- Screens use Preact, and the Android shell is Capacitor.
- All prices, times, levels and art.
