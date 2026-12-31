// Redraws the PNG icons, the link preview and the README pictures.
// Usage: node scripts/make-images.mjs
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { startServer } from "./serve.mjs";

const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const server = await startServer();
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();

const svg = await readFile(at("icons/icon.svg"), "utf8");
for (const size of [180, 192, 512]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  // Square corners: phones round the icon themselves.
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px}</style>${svg.replace(' rx="6"', "")}`);
  await page.screenshot({ path: at(`icons/icon-${size}.png`) });
  await page.close();
}

async function shot(path, hash, options, clip) {
  const context = await browser.newContext({ reducedMotion: "reduce", ...options });
  const page = await context.newPage();
  await page.goto(base + hash);
  await page.evaluate(() => document.fonts.ready);
  await writeFile(at(path), await page.screenshot({ clip }));
  await context.close();
}
await shot("icons/share.png", "#home", { viewport: { width: 1500, height: 788 }, deviceScaleFactor: 0.8 }, { x: 0, y: 0, width: 1500, height: 787.5 });
await shot("docs/screenshot-home.png", "#home", { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
await shot("docs/screenshot-question.png", "#check/backups", { viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
await shot("docs/screenshot-report.png", "#sample", { viewport: { width: 1280, height: 1100 }, deviceScaleFactor: 2 });
await shot("docs/screenshot-guide.png", "#sample/mfa-email", { viewport: { width: 1280, height: 1100 }, deviceScaleFactor: 2 });
await shot("docs/screenshot-phone.png", "#sample", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });

await browser.close();
server.close();
