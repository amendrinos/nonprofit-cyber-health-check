"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { AREAS, QUESTIONS, THREATS } = require("../js/content.js");
const { assess, cleanAnswers, isComplete, exposure, BANDS } = require("../js/engine.js");

const all = (value, changes = {}) => ({ ...Object.fromEntries(QUESTIONS.map((q) => [q.id, value])), ...changes });
const run = (answers) => assess(AREAS, QUESTIONS, answers);

test("all yes is 100 and Strong, with nothing to fix", () => {
  const r = run(all("yes"));
  assert.equal(r.score, 100);
  assert.equal(r.band.id, "strong");
  assert.equal(r.band.held, false);
  assert.deepEqual(r.fixes, []);
  assert.equal(r.scoreAfterTop, 100);
});

test("all no is 0, all partly is 50, not sure counts the same as no", () => {
  assert.equal(run(all("no")).score, 0);
  assert.equal(run(all("partly")).score, 50);
  assert.equal(run(all("unsure")).score, 0);
  assert.equal(run(all("no")).band.id, "risk");
});

test("a question that does not apply is left out and the rest scale to 100", () => {
  const r = run(all("yes", { network: "na", dmarc: "na" }));
  assert.equal(r.score, 100);
  assert.equal(r.possible, 94);
  assert.equal(run(all("yes", { network: "na", dmarc: "na", "mfa-email": "no" })).fixes[0].worth, 13, "worth is out of 100, to the nearest half");
  assert.ok(!r.fixes.some((f) => f.id === "network"));
  assert.equal(run(all("no", { network: "na", dmarc: "yes" })).score, Math.round((3 / 97) * 100));
});

test("does not apply is only accepted where it is offered", () => {
  assert.deepEqual(cleanAnswers(QUESTIONS, { backups: "na", network: "na" }), { network: "na" });
});

test("one missing essential holds the rating at Getting there", () => {
  for (const q of QUESTIONS.filter((x) => x.essential)) {
    for (const value of ["no", "unsure"]) {
      const r = run(all("yes", { [q.id]: value }));
      assert.ok(r.score >= 85, `${q.id} still scores ${r.score}`);
      assert.equal(r.band.id, "building");
      assert.deepEqual(r.band.heldBy, [q.id]);
    }
  }
});

test("a half-done essential holds the rating at Solid", () => {
  const r = run(all("yes", { backups: "partly" }));
  assert.equal(r.score, 95);
  assert.equal(r.band.id, "solid");
  assert.deepEqual(r.band.heldBy, ["backups"]);
});

test("a missing extra does not hold the rating, and a low score is never raised", () => {
  assert.equal(run(all("yes", { dmarc: "no" })).band.id, "strong");
  assert.equal(run(all("no", { "mfa-email": "yes" })).band.id, "risk");
  assert.equal(run(all("no", { "mfa-email": "yes" })).band.held, false);
});

test("bands meet with no gaps", () => {
  const essentials = Object.fromEntries(QUESTIONS.filter((q) => q.essential).map((q) => [q.id, "yes"]));
  assert.equal(run(all("no", essentials)).score, 50);
  assert.deepEqual(BANDS.map((b) => b.min), [85, 65, 40, 0]);
});

test("fixes are ranked by weighted gain, then the quicker job", () => {
  const ids = run(all("no")).fixes.map((f) => f.id);
  assert.equal(ids.length, 15);
  assert.deepEqual(ids.slice(0, 5), ["mfa-email", "updates", "backups", "phishing", "passwords"]);
  assert.ok(ids.indexOf("owner") < ids.indexOf("data"), "equal points: quicker first");
});

test("the projected score is what you get by doing the first three fixes", () => {
  const start = all("no", { updates: "partly", network: "na" });
  const r = run(start);
  const after = { ...start };
  for (const f of r.fixes.slice(0, 3)) after[f.id] = "yes";
  assert.equal(r.scoreAfterTop, run(after).score);
});

test("better answers never lower the score", () => {
  const steps = ["no", "partly", "yes"];
  for (const base of steps) {
    for (const q of QUESTIONS) {
      const scores = steps.map((s) => run(all(base, { [q.id]: s })).score);
      assert.ok(scores[0] <= scores[1] && scores[1] <= scores[2], q.id);
    }
  }
});

test("junk answers are dropped, including inherited names", () => {
  assert.deepEqual(cleanAnswers(QUESTIONS, null), {});
  assert.deepEqual(cleanAnswers(QUESTIONS, { updates: "YES", backups: 1, constructor: "yes", nope: "yes" }), {});
  assert.deepEqual(cleanAnswers(QUESTIONS, Object.create({ updates: "yes" })), {});
  assert.equal(isComplete(QUESTIONS, {}), false);
});

test("many unknowns are flagged at four", () => {
  assert.equal(run(all("yes", { data: "unsure", owner: "unsure", plan: "unsure" })).manyUnsure, false);
  assert.equal(run(all("yes", { data: "unsure", owner: "unsure", plan: "unsure", dmarc: "unsure" })).manyUnsure, true);
});

test("a threat is open without its main protection, has gaps without the rest, and is covered with all of it", () => {
  const level = (answers, id) => exposure(THREATS, answers).find((x) => x.id === id).level;
  for (const t of THREATS) {
    assert.equal(level(all("yes"), t.id), "covered", t.id);
    assert.equal(level(all("no"), t.id), "open", t.id);
    assert.equal(level(all("partly"), t.id), "gaps", t.id);
    for (const value of ["no", "unsure"]) assert.equal(level(all("yes", { [t.main[0]]: value }), t.id), "open", t.id);
    if (t.also.length) assert.equal(level(all("yes", { [t.also[0]]: "no" }), t.id), "gaps", t.id);
  }
});

test("a protection that does not apply does not leave a gap", () => {
  const answers = all("yes", { admin: "na", network: "na", dmarc: "na" });
  for (const x of exposure(THREATS, answers)) assert.equal(x.level, "covered", x.id);
});
