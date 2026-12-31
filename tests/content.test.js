"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { AREAS, QUESTIONS, SOURCES, HELP, SAMPLE, REVIEWED, THREATS, MAIL, DEVICES, PHONES } = require("../js/content.js");
const KIT = require("../js/kit.js");
const INCIDENTS = require("../js/incidents.js");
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
    for (const key of ["title", "result", "time", "cost", "who", "quick", "check"]) assert.ok(q.fix[key], `${q.id}.fix.${key}`);
    assert.ok(q.fix.steps.length >= 4 && q.fix.steps.length <= 7, `${q.id} steps`);
    assert.ok(q.fix.watch.length > 0, `${q.id} watch`);
    assert.ok([1, 2, 3].includes(q.effort), `${q.id} effort`);
    assert.ok(q.sources.length > 0, `${q.id} has a source`);
    for (const s of q.sources) assert.ok(SOURCES[s], `${q.id} source ${s}`);
  }
});

const versions = (s) => [...Object.values(s.mail || {}), ...Object.values(s.on || {}), ...(s.each || [])];
const allSteps = QUESTIONS.flatMap((q) => q.fix.steps.map((s) => ({ ...s, from: q.id })));

test("every step is complete, and its versions name real systems", () => {
  const mails = MAIL.map((m) => m.id);
  const devices = [...DEVICES, ...PHONES].map((d) => d.id);
  for (const q of QUESTIONS) assert.equal(new Set(q.fix.steps.map((s) => s.id)).size, q.fix.steps.length, `${q.id} step ids`);
  for (const s of allSteps) {
    const where = `${s.from}/${s.id}`;
    assert.ok(s.do && s.text, where);
    assert.ok([s.mail, s.on, s.each].filter(Boolean).length <= 1, `${where} has one kind of version`);
    for (const m of Object.keys(s.mail || {})) assert.ok(mails.includes(m), where);
    for (const d of [...Object.keys(s.on || {}), ...(s.only || [])]) assert.ok(devices.includes(d), where);
    for (const v of versions(s)) {
      assert.ok(v.text || v.path || v.copy, `${where} version says something`);
      if (v.path) assert.ok(v.path.every((p) => typeof p === "string" && p && !p.includes(">")), where);
    }
    if (s.kit) assert.ok(KIT.some((k) => k.id === s.kit), `${where} template ${s.kit}`);
  }
});

test("every template belongs to a fix, and a step in that fix offers it", () => {
  assert.equal(new Set(KIT.map((k) => k.id)).size, KIT.length);
  for (const k of KIT) {
    assert.ok(k.title && k.kind && k.use && (k.body || k.sheet), k.id);
    assert.ok(QUESTIONS.some((q) => q.id === k.fix), k.id);
    assert.ok(allSteps.some((s) => s.kit === k.id), `${k.id} is offered somewhere`);
    if (k.sheet) assert.ok(k.sheet.every((r) => r.length === k.sheet[0].length), `${k.id} is square`);
  }
});

test("every threat is guarded by real questions", () => {
  const ids = QUESTIONS.map((q) => q.id);
  const used = THREATS.flatMap((t) => [...t.main, ...t.also]);
  for (const t of THREATS) {
    assert.ok(t.main.length > 0, t.id);
    assert.equal(new Set([...t.main, ...t.also]).size, t.main.length + t.also.length, t.id);
  }
  for (const id of used) assert.ok(ids.includes(id), id);
});

test("every emergency starts with one action and has steps", () => {
  assert.equal(INCIDENTS.length, 6);
  for (const x of INCIDENTS) {
    assert.ok(x.name && x.short && x.first && x.icon, x.id);
    assert.ok(x.steps.length >= 4 && x.steps.every((s) => s.do && s.text), x.id);
    for (const s of x.steps) if (s.phone) assert.match(s.phone.number, /^\+1\d{10}$/);
    for (const name of JSON.stringify(x).matchAll(/ollow “([^”]+)”/g)) assert.ok(INCIDENTS.some((i) => i.name === name[1]), name[1]);
  }
});

test("every icon the content asks for is in the page", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const wanted = [...INCIDENTS.map((x) => x.icon)];
  for (const f of fs.readdirSync(path.join(__dirname, "..", "js"))) {
    const js = fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
    for (const m of js.matchAll(/\bicon\("([a-z]+)"\)/g)) wanted.push(m[1]);
  }
  for (const name of new Set(wanted)) assert.ok(html.includes(`id="i-${name}"`), name);
});

test("every link is https and every source is used", () => {
  const links = [...Object.values(SOURCES), ...HELP, ...QUESTIONS.flatMap((q) => q.fix.guides), ...allSteps.flatMap(versions).map((v) => v.link).filter(Boolean), ...INCIDENTS.flatMap((x) => x.steps.flatMap((s) => s.links || []))];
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
  const shown = JSON.stringify([AREAS, QUESTIONS, HELP, THREATS, KIT, INCIDENTS]);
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
