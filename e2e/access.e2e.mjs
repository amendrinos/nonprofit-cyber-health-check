// Accessibility and layout checks, with axe-core, on every kind of screen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { every, finished, setup } from "./helpers.mjs";

const site = setup();
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const ROUTES = ["home", "sample", "sample/mfa-email", "sample/admin", "report", "report/dmarc", "kit", "kit/payment-rule", "kit/devices", "about", "incident", "incident/files", "check", "check/backups"];
const SIZES = [["desktop", {}], ["phone", { viewport: { width: 320, height: 640 } }], ["dark", { colorScheme: "dark" }]];

test("no accessibility violations or sideways scroll", { concurrency: true }, async (t) => {
  await Promise.all(SIZES.map(([label, options]) => t.test(label, async () => {
    // axe is injected by the test, so the page's own content policy has to be bypassed here.
    const { page, context } = await site.open("", { ...options, bypassCSP: true, saved: finished(every("unsure"), { setup: { mail: "", devices: [], asked: false } }) });
    for (const route of ROUTES) {
      await page.goto(`${site.base}#${route}`);
      await page.locator(".view:not([hidden]) h1").first().waitFor();
      await page.addScriptTag({ path: axePath });
      const found = await page.evaluate(async () => (await globalThis.axe.run(document)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`));
      assert.deepEqual(found, [], route);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} scrolls sideways`);
    }
    await context.close();
  })));
});

test("the phone menu opens, closes with Escape, and closes after a choice", async () => {
  const { page, done } = await site.open("", { viewport: { width: 390, height: 844 } });
  await page.locator("#menu summary").click();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#menu").evaluate((d) => d.open), false);
  await page.locator("#menu summary").click();
  await page.locator("#menu a", { hasText: "Templates" }).click();
  await page.getByRole("heading", { level: 1, name: "Templates" }).waitFor();
  assert.equal(await page.locator("#menu").evaluate((d) => d.open), false);
  await done();
});
