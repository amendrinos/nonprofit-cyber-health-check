"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { AREAS, QUESTIONS, SOURCES, HELP, SAMPLE, REVIEWED } = require("../js/content.js");
const { cleanAnswers, isComplete, assess } = require("../js/engine.js");
const { isDate } = require("../js/store.js");

test("there are 15 questions, with unique ids, worth 100 points", () => {
  assert.equal(QUESTIONS.length, 15);
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, 15);
  assert.equal(QUESTIONS.reduce((sum, q) => sum + q.points, 0), 100);
});

test("the page text agrees with the content: five essentials", () => {
  assert.equal(QUESTIONS.filter((q) => q.essential).length, 5);
});

test("questions are grouped in area order, so the progress bar and list line up", () => {
  const order = QUESTIONS.map((q) => AREAS.findIndex((a) => a.id === q.area));
  assert.ok(!order.includes(-1));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test("every question is complete", () => {
  for (const q of QUESTIONS) {
    for (const key of ["name", "ask", "hint", "why", "find"]) assert.ok(q[key], `${q.id}.${key}`);
    assert.match(q.ask, /\?$/, q.id);
    for (const key of ["yes", "partly", "no"]) assert.ok(q.options[key], `${q.id} option ${key}`);
    for (const key of ["title", "time", "cost", "who"]) assert.ok(q.fix[key], `${q.id}.fix.${key}`);
    assert.ok(q.fix.steps.length >= 3 && q.fix.steps.length <= 6, `${q.id} steps`);
    assert.ok([1, 2, 3].includes(q.effort), `${q.id} effort`);
    assert.ok(q.sources.length > 0, `${q.id} has a source`);
    for (const s of q.sources) assert.ok(SOURCES[s], `${q.id} source ${s}`);
  }
});

test("every link is https and every source is used", () => {
  const links = [...Object.values(SOURCES), ...HELP, ...QUESTIONS.flatMap((q) => q.fix.guides)];
  for (const l of links) {
    assert.equal(new URL(l.url).protocol, "https:");
    assert.ok(l.name);
  }
  const used = new Set(QUESTIONS.flatMap((q) => q.sources));
  assert.deepEqual(Object.keys(SOURCES).filter((s) => !used.has(s)), []);
});

test("the sample is a complete, valid report whose latest score matches its history", () => {
  assert.deepEqual(cleanAnswers(QUESTIONS, SAMPLE.answers), SAMPLE.answers);
  assert.ok(isComplete(QUESTIONS, SAMPLE.answers));
  const last = SAMPLE.history.at(-1);
  assert.equal(last.date, SAMPLE.date);
  assert.equal(last.score, assess(AREAS, QUESTIONS, SAMPLE.answers).score);
  assert.ok(isDate(REVIEWED));
});

test("no em dashes or straight quotes in the wording people read", () => {
  const shown = JSON.stringify([AREAS, QUESTIONS, HELP].map((x) => x));
  assert.ok(!shown.includes("\u2014"));
  assert.ok(!/[a-z]'[a-z]/.test(shown));
});

test("the page has a strict content policy and loads nothing from other sites", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /default-src 'none'/);
  assert.match(html, /connect-src 'none'/);
  assert.ok(!/unsafe-inline|unsafe-eval/.test(html));
  assert.ok(!/<(script|link|img)[^>]+(src|href)="https?:/.test(html));
  assert.ok(!/\sstyle="|\son[a-z]+="/.test(html));
});
