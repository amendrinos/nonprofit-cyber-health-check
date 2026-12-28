// Drives the real page in headless Chromium.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { startServer } from "../scripts/serve.mjs";

const require = createRequire(import.meta.url);
const { QUESTIONS } = require("../js/content.js");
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

async function answerAll(page, choose = () => "yes") {
  for (const q of QUESTIONS) {
    await page.getByRole("heading", { level: 1, name: q.ask }).waitFor();
    await page.locator(`#a-${choose(q)}`).check();
    await page.locator("#view-check button[type=submit]").click();
  }
  await page.getByRole("heading", { level: 1, name: "Cyber health report" }).waitFor();
}

const score = (page) => page.locator(".number strong").textContent();

test("a person can go from the home page to a report", async () => {
  const { page, done } = await open();
  await page.locator("#home-start").click();
  await answerAll(page, (q) => (q.id === "backups" ? "no" : q.id === "dmarc" ? "unsure" : "yes"));
  assert.equal(await score(page), "87");
  assert.equal(await page.locator(".band-name").textContent(), "Getting there");
  assert.match(await page.locator(".held").textContent(), /backups that work/);
  assert.deepEqual(await page.locator(".fix h3").allTextContents(), ["Set up a separate backup and test it", "Set up SPF, DKIM and DMARC"]);
  assert.match(await page.locator(".first").textContent(), /First, find out/);
  await done();
});

test("Next needs an answer, says so, and clears the message", async () => {
  const { page, done } = await open("#check");
  await page.locator("button[type=submit]").click();
  assert.ok(await page.locator("#q-error").isVisible());
  assert.equal(await page.evaluate(() => document.activeElement.id), "a-yes");
  await page.locator("#a-unsure").check();
  assert.ok(await page.locator("#q-error").isHidden());
  await done();
});

test("the whole check works from the keyboard", async () => {
  const { page, done } = await open("#check");
  for (const q of QUESTIONS) {
    await page.getByRole("heading", { level: 1, name: q.ask }).waitFor();
    await page.locator("#a-yes").focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
  }
  await page.locator(".number").waitFor();
  assert.equal(await score(page), "100");
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Cyber health report");
  await done();
});

test("progress survives a reload and carries on at the next open question", async () => {
  const { page, done } = await open("#check");
  for (let i = 0; i < 3; i += 1) {
    await page.locator("#a-partly").check();
    await page.locator("button[type=submit]").click();
  }
  await page.reload();
  await page.getByText("Question 4 of 15").waitFor();
  await page.getByRole("button", { name: "Back" }).click();
  assert.ok(await page.locator("#a-partly").isChecked());
  await page.goto(`${base}#home`);
  assert.equal(await page.locator("#top-action").textContent(), "Continue the check");
  await page.goto(`${base}#report`);
  await page.getByText("Question 4 of 15").waitFor();
  await done();
});

test("changing an answer afterwards updates the report and today’s saved score", async () => {
  const { page, done } = await open("#check");
  await answerAll(page);
  await page.goto(`${base}#check`);
  await page.locator("#a-no").check();
  await page.goto(`${base}#report`);
  assert.equal(await score(page), "88");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("nonprofit-cyber-health-check")));
  assert.deepEqual(saved.history.map((x) => x.score), [88]);
  await done();
});

test("the plan is saved, shown as text, and downloads as a safe spreadsheet", async () => {
  const { page, done } = await open("#check");
  await answerAll(page, () => "no");
  await page.locator("#org").fill("<img src=x onerror=alert(1)>");
  await page.locator("#owner-mfa-email").fill("=1+1");
  await page.locator("#due-mfa-email").fill("2027-01-15");
  await page.locator("#status-mfa-email").selectOption("done");
  assert.match(await page.locator(".done-count").textContent(), /1 of 15 done/);
  await page.reload();
  assert.equal(await page.locator("#org").inputValue(), "<img src=x onerror=alert(1)>");
  assert.equal(await page.locator(".print-org img").count(), 0);
  assert.equal(await page.locator(".fix .assigned").first().textContent(), "=1+1, by January 15, 2027. Done");
  const [file] = await Promise.all([page.waitForEvent("download"), page.locator("#csv").click()]);
  assert.match(file.suggestedFilename(), /^cyber-action-plan-\d{4}-\d\d-\d\d\.csv$/);
  assert.ok((await readFile(await file.path(), "utf8")).includes(`"'=1+1"`));
  await done();
});

test("copy puts the summary on the clipboard", async () => {
  const { page, context, done } = await open("#sample");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("#copy").click();
  await page.getByText("Copied", { exact: true }).first().waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /Harborside Community Table[\s\S]*Score: 55/);
  await done();
});

test("the sample never touches saved answers", async () => {
  const { page, done } = await open("#sample");
  await page.locator("#owner-mfa-email").fill("Changed");
  await page.locator("#org").fill("Changed");
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await page.goto(`${base}#home`);
  await page.goto(`${base}#sample`);
  assert.equal(await page.locator("#org").inputValue(), "Harborside Community Table");
  assert.equal(await page.locator("#delete").count(), 0);
  await done();
});

test("a new check keeps the history, and delete removes everything after a second click", async () => {
  const { page, done } = await open("#check");
  await answerAll(page, () => "partly");
  await page.evaluate(() => {
    const key = "nonprofit-cyber-health-check";
    const s = JSON.parse(localStorage.getItem(key));
    s.history.unshift({ date: "2026-01-02", score: 20 });
    localStorage.setItem(key, JSON.stringify(s));
  });
  await page.reload();
  assert.match(await page.locator(".verdict").textContent(), /Up 30 points since January 2, 2026/);
  await page.locator("#again").click();
  await answerAll(page);
  assert.equal(await page.locator(".history li").count(), 2);
  await page.locator("#delete").click();
  assert.ok(await page.evaluate(() => localStorage.length === 1));
  await page.locator("#delete").click();
  await page.locator("#home-start").waitFor();
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await done();
});

test("the page warns when the browser will not save", async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); });
  await page.goto(`${base}#check`);
  await page.locator("#a-yes").check();
  assert.match(await page.locator("#notice").textContent(), /not saving your answers/);
  await answerAll(page);
  assert.equal(await score(page), "100");
  await context.close();
});

test("the content policy blocks sending data out", async () => {
  const { page, context } = await open();
  const blocked = await page.evaluate(() => fetch("/index.html").then(() => false, () => true));
  assert.equal(blocked, true);
  await context.close();
});

for (const [label, options] of [["desktop", {}], ["phone", { viewport: { width: 360, height: 740 } }], ["dark", { colorScheme: "dark" }]]) {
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
