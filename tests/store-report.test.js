"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { AREAS, QUESTIONS, SAMPLE } = require("../js/content.js");
const engine = require("../js/engine.js");
const store = require("../js/store.js");
const report = require("../js/report.js");

const complete = Object.fromEntries(QUESTIONS.map((q) => [q.id, "yes"]));
const clean = (raw) => store.clean(raw, QUESTIONS, engine);
const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
};

test("a saved state comes back the same", () => {
  const s = store.open(memory(), QUESTIONS, engine);
  const state = { v: 1, org: "Test Pantry", answers: complete, finished: "2026-12-28", plan: { backups: { owner: "Sam", due: "2027-01-05", status: "doing" } }, history: [{ date: "2026-12-28", score: 100 }] };
  assert.equal(s.save(state), true);
  assert.deepEqual(s.load(), state);
  s.clear();
  assert.deepEqual(s.load(), store.empty());
});

test("blocked, full or corrupt storage does not break the app", () => {
  const blocked = store.open(null, QUESTIONS, engine);
  assert.deepEqual(blocked.load(), store.empty());
  assert.equal(blocked.save(store.empty()), false);
  blocked.clear();
  const bad = memory();
  bad.setItem(store.KEY, "{not json");
  assert.deepEqual(store.open(bad, QUESTIONS, engine).load(), store.empty());
});

test("tampered data is dropped field by field", () => {
  assert.deepEqual(clean([]), store.empty());
  assert.deepEqual(clean({ v: 99, org: "x" }), store.empty());
  const s = clean({
    v: 1, org: "A\u0000B".padEnd(500, "x"), answers: { updates: "yes", evil: "yes" }, finished: "2026-12-28",
    plan: { updates: { owner: 5, due: "2026-02-31", status: "hacked" }, constructor: { owner: "x" } },
    history: [{ date: "2026-12-28", score: 1e9 }, { date: "nope", score: 5 }, { date: "2026-01-02", score: 40, extra: 1 }],
  });
  assert.equal(s.org.length, store.LIMITS.org);
  assert.ok(s.org.startsWith("A B"));
  assert.deepEqual(s.answers, { updates: "yes" });
  assert.equal(s.finished, "", "not finished unless every question is answered");
  assert.deepEqual(s.plan, { updates: { owner: "", due: "", status: "todo" } });
  assert.deepEqual(s.history, [{ date: "2026-01-02", score: 40 }]);
});

test("dates: real days only, and today uses the local clock", () => {
  assert.ok(store.isDate("2028-02-29"));
  for (const d of ["2027-02-29", "2026-13-01", "26-1-1", "", null, 5]) assert.equal(store.isDate(d), false, String(d));
  assert.equal(store.today(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
});

test("history keeps one score a day, in order, up to the limit", () => {
  let h = store.addToHistory([{ date: "2026-02-01", score: 40 }], "2026-01-01", 30);
  assert.deepEqual(h.map((x) => x.score), [30, 40]);
  h = store.addToHistory(h, "2026-02-01", 55);
  assert.deepEqual(h.map((x) => x.score), [30, 55]);
  for (let i = 1; i <= 28; i += 1) h = store.addToHistory(h, `2027-02-${String(i).padStart(2, "0")}`, i);
  assert.equal(h.length, store.LIMITS.history);
  assert.equal(h.at(-1).score, 28);
});

const result = engine.assess(AREAS, QUESTIONS, SAMPLE.answers);

test("the summary says the score, the first fixes, owners and what is left", () => {
  const text = report.summary({ org: "Test Pantry", date: "2026-12-28", result, questions: QUESTIONS, plan: SAMPLE.plan });
  assert.match(text, /^Cyber health report for Test Pantry, December 28, 2026/);
  assert.match(text, /Score: 55 out of 100. Rating: Getting there\./);
  assert.match(text, /1\. Require a second step to sign in to email .*Who: Office manager\. Due: January 15, 2027\./);
  assert.match(text, /the score would be 74/);
  assert.match(text, /7 more fixes are in the full report/);
});

test("the summary reads well with one gap and with none", () => {
  const one = engine.assess(AREAS, QUESTIONS, { ...complete, backups: "no" });
  assert.match(report.summary({ date: "2026-12-28", result: one, questions: QUESTIONS }), /Fix this first:\n1\. .*\n\nWith that done, the score would be 100\.\n\n/);
  const none = engine.assess(AREAS, QUESTIONS, complete);
  assert.ok(!report.summary({ date: "2026-12-28", result: none, questions: QUESTIONS }).includes("Fix"));
});

test("the spreadsheet has one row per fix and neutralizes formulas", () => {
  const plan = { "mfa-email": { owner: '=HYPERLINK("http://x")', due: "", status: "done" } };
  const csv = report.planCsv({ result, questions: QUESTIONS, plan });
  assert.ok(csv.startsWith("\ufeff"));
  assert.ok(csv.includes(`"'=HYPERLINK(""http://x"")"`));
  assert.equal(csv.split("\r\n").length, result.fixes.length + 2);
  for (const s of ["=1", "+1", "-1", "@x", " =1", "\t=1"]) assert.ok(report.cell(s).startsWith(`"'`), s);
  assert.equal(report.cell("Sam"), '"Sam"');
});

test("a held rating is explained by the essentials that hold it", () => {
  const why = (changes) => report.heldReason(engine.assess(AREAS, QUESTIONS, { ...complete, ...changes }), QUESTIONS);
  assert.equal(why({}), "");
  assert.equal(why({ backups: "no" }), "A score of 90 would normally be Strong. The rating is held at Getting there because one essential is missing: backups that work.");
  assert.equal(why({ backups: "partly", updates: "partly" }), "A score of 90 would normally be Strong. The rating is held at Solid because 2 essentials are only partly in place: software updates and backups that work.");
});

test("unknowns become a message with the question and how to check", () => {
  const r = engine.assess(AREAS, QUESTIONS, { ...complete, dmarc: "unsure", backups: "unsure" });
  const text = report.unknowns(r, QUESTIONS);
  assert.match(text, /1\. Is your email address protected[^\n]*\n {3}How to check: /);
  assert.match(text, /2\. Are your important files/);
  const all = engine.assess(AREAS, QUESTIONS, Object.fromEntries(QUESTIONS.map((q) => [q.id, "unsure"])));
  assert.match(report.verdict(all), /not sure about 15 questions/);
});
