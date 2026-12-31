// Answering the questions.
import { test } from "node:test";
import assert from "node:assert/strict";
import { answerAll, begin, every, finished, question, QUESTIONS, saved, score, setup } from "./helpers.mjs";

const site = setup();

test("a person can go from the home page to a report", async () => {
  const { page, done } = await site.open();
  await page.locator(".hero [data-start]").click();
  await page.getByRole("radio", { name: /Microsoft 365/ }).check();
  await page.getByRole("checkbox", { name: "Mac" }).check();
  await begin(page);
  await answerAll(page, (q) => (q.id === "backups" ? "no" : q.id === "dmarc" ? "unsure" : "yes"));
  assert.equal(await score(page), "87");
  assert.equal(await page.locator(".band-name").textContent(), "Getting there");
  assert.match(await page.locator(".held").textContent(), /one essential is missing: backups that work/);
  assert.deepEqual(await page.locator(".row h3").allTextContents(), ["2. Stop strangers sending email in your name"]);
  assert.equal(await page.locator(".next h3").textContent(), "1. Set up a separate backup and test it");
  assert.deepEqual((await saved(page)).setup, { mail: "microsoft", devices: ["mac"], asked: true });
  await page.locator(".next .button").click();
  assert.ok(await page.locator("#fit-mail-microsoft").isChecked());
  await done();
});

test("a tap moves to the next question by itself, and lights the window", async () => {
  const { page, done } = await site.open("#check");
  await begin(page);
  await page.locator("label.option.is-yes").click();
  assert.match(await page.locator(`.side [data-window=${QUESTIONS[0].id}]`).getAttribute("class"), /is-yes/);
  await question(page, QUESTIONS[1]);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), "H1");
  await page.locator("label.option.is-unsure").click();
  await page.waitForTimeout(700);
  await question(page, QUESTIONS[1]);
  assert.match(await page.locator("#q-finder").textContent(), /^That is fine\. To find out later: /);
  await done();
});

test("a tap corrected to Not sure stays on the question, with the help showing", async () => {
  const { page, done } = await site.open("#check");
  await begin(page);
  await page.locator("label.option.is-yes").click();
  await page.locator("label.option.is-unsure").click();
  await page.waitForTimeout(700);
  await question(page, QUESTIONS[0]);
  assert.ok(await page.locator("#q-finder").isVisible());
  assert.ok(await page.getByRole("heading", { name: "How to find out" }).isHidden(), "the same help is not shown twice");
  await done();
});

test("the address follows the question, so a reload or another tab keeps the place", async () => {
  const { page, context, done } = await site.open(`#check/${QUESTIONS[0].id}`, { saved: finished() });
  await page.locator("#view-check button[type=submit]").click();
  await page.locator("#view-check button[type=submit]").click();
  await question(page, QUESTIONS[2]);
  const other = await context.newPage();
  await other.goto(`${site.base}#report`);
  await other.locator("#org").fill("Pantry");
  await page.waitForTimeout(200);
  await question(page, QUESTIONS[2]);
  await page.reload();
  await question(page, QUESTIONS[2]);
  await done();
});

test("a tap followed at once by Next moves only one question", async () => {
  const { page, done } = await site.open("#check");
  await begin(page);
  await page.locator("label.option.is-yes").click();
  await page.locator("#view-check button[type=submit]").click();
  await page.waitForTimeout(700);
  await question(page, QUESTIONS[1]);
  await done();
});

test("Next needs an answer, says so, and clears the message", async () => {
  const { page, done } = await site.open("#check");
  await begin(page);
  await page.locator("button[type=submit]").click();
  assert.ok(await page.locator("#q-error").isVisible());
  assert.equal(await page.evaluate(() => document.activeElement.id), "a-yes");
  await page.locator("#a-unsure").check();
  assert.ok(await page.locator("#q-error").isHidden());
  await done();
});

test("the whole check works from the keyboard, where nothing moves by itself", async () => {
  const { page, done } = await site.open("#check");
  await begin(page);
  await page.locator("#a-yes").focus();
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(700);
  await question(page, QUESTIONS[0]);
  for (const q of QUESTIONS) {
    await question(page, q);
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
  const { page, done } = await site.open("#check");
  await begin(page);
  for (let i = 0; i < 3; i += 1) {
    await page.locator("#a-partly").check();
    await page.locator("button[type=submit]").click();
  }
  await page.reload();
  await page.getByText("Question 4 of 15").waitFor();
  await page.getByRole("button", { name: "Back" }).click();
  assert.ok(await page.locator("#a-partly").isChecked());
  await page.goto(`${site.base}#home`);
  assert.equal(await page.locator("#top-action").textContent(), "Continue the check");
  await page.goto(`${site.base}#report`);
  await page.getByText("Question 4 of 15").waitFor();
  await done();
});

test("changing an answer afterwards updates the report and today’s saved score", async () => {
  const { page, done } = await site.open("#check");
  await begin(page);
  await answerAll(page);
  await page.goto(`${site.base}#check/${QUESTIONS[0].id}`);
  await page.locator("label.option.is-no").click();
  await page.waitForTimeout(700);
  await question(page, QUESTIONS[0]);
  await page.locator("#to-report").click();
  assert.equal(await score(page), "88");
  assert.deepEqual((await saved(page)).history.map((x) => x.score), [88]);
  await done();
});

test("on a phone, the row of windows opens any question", async () => {
  const { page, done } = await site.open("#check", { viewport: { width: 390, height: 844 }, saved: finished() });
  await page.getByRole("button", { name: /^Backups that work/ }).click();
  await page.getByText("Question 12 of 15").waitFor();
  await page.locator("#a-no").check();
  await page.locator("#to-report").click();
  assert.equal(await score(page), "90");
  await done();
});

test("looking at an old report does not change its date", async () => {
  const { page, done } = await site.open("#check", { saved: finished({}, { finished: "2026-06-01", history: [{ date: "2026-06-01", score: 100 }] }) });
  await page.locator("#to-report").click();
  assert.equal(await page.locator(".date").textContent(), "June 1, 2026");
  await done();
});

test("many unknowns can be copied as questions for a helper", async () => {
  const { page, context, done } = await site.open("#report", { saved: finished(every("unsure")) });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  assert.match(await page.locator(".verdict").textContent(), /not sure about 15 questions/);
  await page.locator("#copy-unsure").click();
  await page.getByText("Copied", { exact: true }).first().waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /15\. Do you have a written plan/);
  await done();
});

test("the page warns when the browser will not save", async () => {
  const context = await site.browser.newContext();
  const page = await context.newPage();
  await page.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); });
  await page.goto(`${site.base}#check`);
  await begin(page);
  await page.locator("#a-yes").check();
  assert.match(await page.locator("#notice").textContent(), /not saving your answers/);
  await answerAll(page);
  assert.equal(await score(page), "100");
  await context.close();
});

test("the skip link and odd addresses do not break the screen", async () => {
  const { page, done } = await site.open("#check");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => location.hash + document.activeElement.id), "#checkmain");
  for (const hash of ["#constructor", "#__proto__", "#main", "#%"]) {
    await page.goto(site.base + hash);
    assert.ok(await page.locator("#view-home").isVisible(), hash);
  }
  for (const [hash, name] of [["#sample/nope", "Cyber health report"], ["#kit/nope", "Templates"], ["#incident/constructor", "Hacked right now?"]]) {
    await page.goto(site.base + hash);
    await page.getByRole("heading", { level: 1, name }).waitFor();
  }
  await done();
});

test("the content policy blocks sending data out", async () => {
  const { page, context } = await site.open();
  assert.equal(await page.evaluate(() => fetch("/index.html").then(() => false, () => true)), true);
  await context.close();
});
