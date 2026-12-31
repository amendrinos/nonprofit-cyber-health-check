// Shared by the browser tests, which drive the real page in headless Chromium.
import { after, before } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { startServer } from "../scripts/serve.mjs";

const require = createRequire(import.meta.url);
export const { QUESTIONS } = require("../js/content.js");
export const KEY = "nonprofit-cyber-health-check";

/** Starts a server and a browser for one file. */
export function setup() {
  const site = {};
  let server;
  before(async () => {
    server = await startServer();
    site.base = `http://127.0.0.1:${server.address().port}/`;
    site.browser = await chromium.launch();
  });
  after(async () => {
    await site.browser?.close();
    server?.close();
  });

  /** A fresh browser profile. done() fails the test on any page error or outside request. */
  site.open = async (hash = "", { saved, ...options } = {}) => {
    const context = await site.browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", ...options });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const problems = [];
    page.on("pageerror", (e) => problems.push(String(e)));
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    page.on("request", (r) => !r.url().startsWith(site.base) && !r.url().startsWith("blob:") && problems.push(`outside request: ${r.url()}`));
    if (saved) {
      await page.goto(site.base);
      await page.evaluate(([key, value]) => localStorage.setItem(key, value), [KEY, JSON.stringify(saved)]);
      await page.reload();
    }
    await page.goto(site.base + hash);
    return { page, context, done: async () => { assert.deepEqual(problems, []); await context.close(); } };
  };
  return site;
}

/** A finished check, ready to be put in storage. */
export function finished(changes = {}, more = {}) {
  const answers = { ...Object.fromEntries(QUESTIONS.map((q) => [q.id, "yes"])), ...changes };
  return { v: 1, org: "", setup: { mail: "google", devices: ["windows"], asked: true }, answers, finished: "2026-12-01", plan: {}, history: [], ...more };
}
export const every = (value) => Object.fromEntries(QUESTIONS.map((q) => [q.id, value]));

export const saved = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);
export const score = (page) => page.locator(".number strong:visible").textContent();
export const question = (page, q) => page.getByRole("heading", { level: 1, name: q.ask }).waitFor();

/** Past "What does your team use?" if it is showing. */
export async function begin(page) {
  await page.getByRole("button", { name: "Go to question 1" }).click();
  await question(page, QUESTIONS[0]);
}

export async function answerAll(page, choose = () => "yes") {
  for (const q of QUESTIONS) {
    await question(page, q);
    await page.locator(`#a-${choose(q)}`).focus();
    await page.keyboard.press("Space");
    await page.locator("#view-check button[type=submit]").click();
  }
  await page.getByRole("heading", { level: 1, name: "Cyber health report" }).waitFor();
}
