// Redraws the app icon: node tools/icon.mjs (start `npx vite --port 4180` first and let it settle, and Playwright with Chrome).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.goto('http://localhost:4180/tools/icon.html');
await page.waitForFunction('window.draw');
const files = {}; // written at the end, because the dev server reloads the page when files change
const write = async (file, ...a) => (files[file] = await page.evaluate((a) => window.draw(...a), a));
const res = 'android/app/src/main/res/';
for (const [d, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  await write(`${res}mipmap-${d}/ic_launcher_foreground.png`, 108 * k, false);
  await write(`${res}mipmap-${d}/ic_launcher.png`, 48 * k, true, 1.5, 0.2);
  await write(`${res}mipmap-${d}/ic_launcher_round.png`, 48 * k, true, 1.5, 0.5);
}
mkdirSync('docs', { recursive: true });
await write('docs/logo.png', 864, true, 1.3333, 0.22);
await browser.close();
for (const f in files) writeFileSync(f, Buffer.from(files[f], 'base64'));
