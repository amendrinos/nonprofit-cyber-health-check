"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { QUESTIONS, MAIL, DEVICES } = require("../js/content.js");
const guide = require("../js/guide.js");

const fix = (id) => QUESTIONS.find((q) => q.id === id).fix;
const setup = (mail = "", devices = []) => ({ mail, devices, asked: true });

test("every fix makes sense for every email system and computer", () => {
  for (const q of QUESTIONS) {
    for (const mail of ["", ...MAIL.map((m) => m.id)]) {
      for (const devices of [[], ...DEVICES.map((d) => [d.id])]) {
        const s = setup(mail, devices);
        const steps = guide.stepsFor(q.fix, s);
        assert.ok(steps.length >= 3, `${q.id} ${mail} ${devices}`);
        for (const step of steps) for (const v of guide.versionsFor(step, s)) assert.ok(v.path || v.text || v.copy, `${q.id}/${step.id}`);
        const text = guide.asText(q, s, "https://example.org/");
        assert.ok(!/undefined|null|\[object/.test(text), `${q.id} ${mail}`);
        assert.ok(!/\.\.(?!\.)|: \.|, \./.test(text), `${q.id} ${mail}: ${(text.match(/.{20}(\.\.|: \.|, \.).{10}/) || [])[0]}`);
      }
    }
  }
});

test("only the chosen email system is shown", () => {
  const step = fix("mfa-email").steps.find((s) => s.mail && s.mail.google && s.mail.microsoft);
  assert.equal(guide.versionsFor(step, setup("google")).length, 1);
  assert.equal(guide.versionsFor(step, setup("google"))[0].label, "Google Workspace");
  assert.equal(guide.versionsFor(step, setup("microsoft"))[0].label, "Microsoft 365");
});

test("only the chosen computers are shown, and all of them when none is chosen", () => {
  const step = fix("devices").steps.find((s) => s.on && s.on.windows && s.on.mac);
  const names = (devices) => guide.versionsFor(step, setup("", devices)).map((v) => v.label);
  assert.ok(names(["mac"]).includes("Mac") && !names(["mac"]).includes("Windows"));
  assert.ok(names([]).includes("Mac") && names([]).includes("Windows"));
});

test("progress counts only the steps that apply", () => {
  const f = fix("devices");
  const only = f.steps.find((s) => s.only);
  assert.ok(only);
  const p = guide.progress(f, setup("", ["mac"]), { steps: [only.id, f.steps[0].id] });
  assert.equal(p.total, f.steps.length - 1);
  assert.equal(p.ticked, 1);
  assert.deepEqual(guide.progress(f, setup(), undefined).ticked, 0);
});
