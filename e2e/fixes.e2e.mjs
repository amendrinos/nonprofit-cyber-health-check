// The report, the fixes, the templates and the emergency guides.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { every, finished, saved, score, setup } from "./helpers.mjs";

const site = setup();
const download = async (page, selector) => {
  const [file] = await Promise.all([page.waitForEvent("download"), page.locator(selector).click()]);
  return { name: file.suggestedFilename(), text: await readFile(await file.path(), "utf8") };
};

test("ticking steps is saved, and finishing a fix raises the score", async () => {
  const { page, done } = await site.open("#report/backups", { saved: finished({ backups: "no", dmarc: "no" }) });
  assert.match(await page.locator(".steps-done").textContent(), /^0 of 6/);
  assert.equal(await page.locator("#finish").textContent(), "We have finished this another way");
  const boxes = page.locator(".steps input");
  await boxes.first().check();
  await page.reload();
  assert.match(await page.locator(".steps-done").textContent(), /^1 of 6/);
  for (let i = 1; i < 6; i += 1) await boxes.nth(i).check();
  assert.equal(await page.locator("#finish").textContent(), "Mark this fix as done");
  await page.locator("#finish").click();
  assert.match(await page.locator(".done-banner").textContent(), /from 87 to 97/);
  await page.waitForFunction(() => /Your score is 97/.test(document.getElementById("live").textContent));
  assert.match(await page.locator(".done-banner .primary").textContent(), /Next: Stop strangers/);
  await page.goto(`${site.base}#report`);
  assert.equal(await score(page), "97");
  assert.match(await page.locator("#done-list").textContent(), /Backups that work/);
  await done();
});

test("Undo puts a finished fix back the way it was", async () => {
  const { page, done } = await site.open("#report/backups", { saved: finished({ backups: "partly" }) });
  await page.locator(".steps input").first().check();
  await page.locator("#finish").click();
  await page.locator("#undo").click();
  assert.match(await page.locator(".steps-done").textContent(), /^1 of 6/);
  const state = await saved(page);
  assert.equal(state.answers.backups, "partly");
  assert.equal(state.plan.backups.doneOn, "");
  await done();
});

test("choosing another email system changes the steps and is remembered", async () => {
  const { page, done } = await site.open("#report/mfa-email", { saved: finished({ "mfa-email": "no" }) });
  assert.match(await page.locator(".steps").textContent(), /Google Admin console/);
  await page.locator("#fit-mail-microsoft").check();
  assert.doesNotMatch(await page.locator(".steps").textContent(), /Google Admin console/);
  assert.equal(await page.evaluate(() => document.activeElement.id), "fit-mail-microsoft");
  assert.equal((await saved(page)).setup.mail, "microsoft");
  await done();
});

test("names and dates are saved as text, and download safely", async () => {
  const { page, done } = await site.open("#report", { saved: finished(every("no")) });
  await page.locator("#org").fill("<img src=x onerror=alert(1)>");
  await page.goto(`${site.base}#report/mfa-email`);
  await page.locator("#owner").fill("=1+1");
  await page.locator("#due").fill("2027-01-15");
  const one = await download(page, "#add-date");
  assert.match(one.text, /DTSTART;VALUE=DATE:20270115/);
  await page.goto(`${site.base}#report`);
  await page.reload();
  assert.equal(await page.locator("#org").inputValue(), "<img src=x onerror=alert(1)>");
  assert.equal(await page.locator(".print-org img").count(), 0);
  await page.getByRole("radio", { name: "Quickest first" }).check();
  await page.locator("#more").click();
  assert.equal(await page.locator(".row .assigned").textContent(), "=1+1, by January 15, 2027");
  const plan = await download(page, "#csv");
  assert.match(plan.name, /^cyber-action-plan-\d{4}-\d\d-\d\d\.csv$/);
  assert.ok(plan.text.includes(`"'=1+1"`));
  const dates = await download(page, "#ics");
  assert.equal(dates.text.match(/BEGIN:VEVENT/g).length, 1);
  await done();
});

test("the list starts after the first fix, opens in full, and sorts by the quickest", async () => {
  const { page, done } = await site.open("#sample");
  assert.match(await page.locator(".next h3").textContent(), /^1\. /);
  assert.match(await page.locator(".row h3").first().textContent(), /^2\. /);
  assert.equal(await page.locator(".row").count(), 5);
  await page.locator("#more").click();
  assert.equal(await page.locator(".row").count(), 9);
  assert.match(await page.evaluate(() => document.activeElement.textContent), /^7\. /);
  await page.getByRole("radio", { name: "Quickest first" }).check();
  assert.equal(await page.locator(".row").count(), 10);
  await done();
});

test("a guide for something already in place reads as finished", async () => {
  const { page, done } = await site.open("#sample/admin");
  const text = await page.locator("#view-guide").innerText();
  assert.doesNotMatch(text, /null|undefined|Start today/);
  assert.match(text, /This one is in place/);
  await done();
});

test("ticks on steps for other computers are kept while they are hidden", async () => {
  const { page, done } = await site.open("#report/devices", { saved: finished({ devices: "no" }) });
  await page.locator("#step-virus").check();
  await page.locator("#fit-device-mac").check();
  await page.locator("#fit-device-windows").uncheck();
  assert.equal(await page.locator("#step-virus").count(), 0);
  await page.locator("#step-lock").check();
  await page.locator("#fit-device-windows").check();
  assert.ok(await page.locator("#step-virus").isChecked());
  await done();
});

test("copy puts the summary, or a whole guide, on the clipboard", async () => {
  const { page, context, done } = await site.open("#sample");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("#copy").click();
  await page.getByText("Copied", { exact: true }).first().waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /Harborside Community Table[\s\S]*Score: 55/);
  await page.goto(`${site.base}#sample/mfa-email`);
  await page.locator("#copy-guide").click();
  await page.locator("#copy-guide", { hasText: "Copied" }).waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^Require a second step[\s\S]*6\. Make it required[\s\S]*Security > Authentication/);
  await done();
});

test("the sample never touches saved answers", async () => {
  const { page, done } = await site.open("#sample");
  await page.locator("#org").fill("Changed");
  await page.goto(`${site.base}#sample/backups`);
  await page.locator("#owner").fill("Changed");
  await page.locator(".steps input").last().check();
  await page.locator("#finish").click();
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await page.goto(`${site.base}#home`);
  await page.reload();
  await page.goto(`${site.base}#sample`);
  assert.equal(await page.locator("#org").inputValue(), "Harborside Community Table");
  assert.equal(await score(page), "55");
  assert.equal(await page.locator("#delete").count(), 0);
  await done();
});

test("a new check keeps the history, and delete removes everything after a second click", async () => {
  const history = [{ date: "2026-01-02", score: 20 }, { date: "2026-12-01", score: 50 }];
  const { page, done } = await site.open("#report", { saved: finished(every("partly"), { history }) });
  assert.match(await page.locator(".verdict").textContent(), /Up 30 points since January 2, 2026/);
  assert.equal(await page.locator(".history li").count(), 2);
  await page.locator("#again").dblclick();
  assert.ok(await page.locator(".number").isVisible(), "a double-click does not count as two presses");
  await page.waitForTimeout(700);
  await page.locator("#again").click();
  await page.locator("#view-check h1").waitFor();
  assert.equal((await saved(page)).history.length, 2);
  await done();

  const two = await site.open("#report", { saved: finished() });
  await two.page.locator("#delete").click();
  assert.equal(await two.page.evaluate(() => localStorage.length), 1);
  await two.page.waitForTimeout(700);
  await two.page.locator("#delete").click();
  await two.page.locator("#view-home h1").waitFor();
  assert.equal(await two.page.evaluate(() => localStorage.length), 0);
  await two.done();
});

test("a gap that comes back is not still marked done", async () => {
  const { page, done } = await site.open("#report/backups", { saved: finished({ backups: "no" }) });
  await page.locator("#finish").click();
  await page.goto(`${site.base}#check/backups`);
  await page.locator("#a-no").check();
  await page.locator("#to-report").click();
  assert.equal(await page.locator("#done-list").count(), 0);
  assert.equal((await saved(page)).plan.backups.doneOn, "");
  await done();
});

test("a second tab keeps its place when the first one saves", async () => {
  const { page, context, done } = await site.open("#report/plan", { saved: finished({ plan: "no" }) });
  const other = await context.newPage();
  await other.goto(`${site.base}#report/plan`);
  await other.locator("#owner").focus();
  await page.locator("#owner").fill("Sam");
  await other.waitForFunction(() => document.getElementById("owner").value === "Sam");
  assert.equal(await other.evaluate(() => document.activeElement.id), "owner");
  await done();
});

test("templates take the organization’s name, copy, and download", async () => {
  const { page, context, done } = await site.open("#kit");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  assert.equal(await page.locator(".sheets a").count(), 12);
  await page.goto(`${site.base}#kit/payment-rule`);
  await page.locator("#kit-org").fill("<b>Pantry</b>");
  assert.match(await page.locator(".paper-doc").textContent(), /<b>Pantry<\/b>/);
  assert.equal(await page.locator(".paper-doc b").count(), 0);
  await page.locator("#copy-doc").click();
  await page.getByText("Copied", { exact: true }).first().waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /<b>Pantry<\/b>/);
  await page.goto(`${site.base}#kit/devices`);
  const sheet = await download(page, "#get-sheet");
  assert.equal(sheet.name, "devices.csv");
  await done();
});

test("the emergency guides open from the home page", async () => {
  const { page, done } = await site.open();
  await page.locator("#home-incidents a").first().click();
  await page.getByText("Do this first").waitFor();
  await page.locator(".steps input").first().check();
  assert.equal(await page.locator(".step.ticked").count(), 1);
  await page.locator(".step-body a", { hasText: "Someone is in our email or accounts" }).click();
  await page.getByRole("heading", { level: 1, name: "Someone is in our email or accounts" }).waitFor();
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  await done();
});

test("print shows the plan and three guides, or every guide", async () => {
  const { page, done } = await site.open("#sample");
  await page.evaluate(() => { window.print = () => { window.printed = document.body.className; }; });
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator(".paper-guide:visible").count(), 3);
  assert.ok(await page.locator(".paper-plan").isVisible());
  assert.ok(await page.locator(".top").isHidden());
  await page.emulateMedia({ media: "screen" });
  await page.locator("#print-all").click();
  assert.match(await page.evaluate(() => window.printed), /with-all/);
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  assert.doesNotMatch(await page.evaluate(() => document.body.className), /with-all/);
  await done();
});
