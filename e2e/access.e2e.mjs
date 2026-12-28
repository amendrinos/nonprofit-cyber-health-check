// Accessibility and layout checks, with axe-core.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { startServer } from "../scripts/serve.mjs";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");

let server, browser, base;
before(async () => {
  server = await startServer();
  base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  server?.close();
});

/** A fresh browser profile. Fails the test on any page error or outside request. */
async function open(hash = "", options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options });
  const page = await context.newPage();
  const problems = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("request", (r) => !r.url().startsWith(base) && !r.url().startsWith("blob:") && problems.push(`outside request: ${r.url()}`));
  await page.goto(base + hash);
  return { page, context, done: async () => { assert.deepEqual(problems, []); await context.close(); } };
}

for (const [label, options] of [["desktop", {}], ["phone", { viewport: { width: 320, height: 640 } }], ["dark", { colorScheme: "dark" }]]) {
  test(`no accessibility violations or sideways scroll: ${label}`, async () => {
    // axe is injected by the test, so the page's own content policy has to be bypassed here.
    const { page, context } = await open("", { ...options, bypassCSP: true, reducedMotion: "reduce" });
    for (const route of ["home", "sample", "about", "incident", "check"]) {
      await page.goto(`${base}#${route}`);
      await page.locator(".view:not([hidden]) h1").first().waitFor();
      if (route === "sample") await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
      if (route === "check") await page.locator("#a-partly").check();
      await page.addScriptTag({ path: axePath });
      const found = await page.evaluate(async () => (await globalThis.axe.run(document)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`));
      assert.deepEqual(found, [], route);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} scrolls sideways`);
    }
    await context.close();
  });
}
