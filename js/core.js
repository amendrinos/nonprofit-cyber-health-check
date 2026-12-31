/* What every screen shares: the saved state, changes to it, and small page helpers. */
(function (root) {
  "use strict";

  const { AREAS, QUESTIONS, SAMPLE } = root.CheckContent;
  const engine = root.CheckEngine;
  const storage = root.CheckStore;
  const { h } = root.CheckUI;

  const $ = (id) => document.getElementById(id);
  const questionById = new Map(QUESTIONS.map((q) => [q.id, q]));
  const areaOf = (q) => AREAS.find((a) => a.id === q.area);

  let browserStorage = null;
  try {
    browserStorage = root.localStorage;
  } catch { /* blocked; answers last until the tab closes */ }
  const store = storage.open(browserStorage, QUESTIONS, engine);

  function sampleData() {
    const plan = {};
    for (const [id, p] of Object.entries(SAMPLE.plan)) plan[id] = { ...storage.emptyPlan(), ...p, steps: [...p.steps] };
    return {
      ...storage.empty(), org: SAMPLE.org, setup: { ...SAMPLE.setup, asked: true }, answers: { ...SAMPLE.answers },
      finished: SAMPLE.date, plan, history: SAMPLE.history.map((x) => ({ ...x })),
    };
  }

  function say(message) {
    $("live").textContent = "";
    setTimeout(() => { $("live").textContent = message; }, 50);
  }

  /** The reader's own check, or the made-up one. Both have the same operations; only one is saved. */
  function book(sample) {
    const me = {
      sample,
      base: sample ? "#sample" : "#report",
      data: sample ? sampleData() : store.load(),
      save() {
        if (sample) return;
        const ok = store.save(me.data);
        const notice = $("notice");
        notice.hidden = ok;
        if (!ok) notice.textContent = "This browser is not saving your answers. They will be lost when you close this tab, so print or download your report before you leave.";
      },
      reload() { me.data = sample ? sampleData() : store.load(); },
      assess: () => engine.assess(AREAS, QUESTIONS, me.data.answers),
      plan(id) {
        me.data.plan[id] = me.data.plan[id] || storage.emptyPlan();
        return me.data.plan[id];
      },
      /** Dates the report today and keeps the score for next time. */
      record() {
        const date = sample ? me.data.finished : storage.today();
        me.data.finished = date;
        me.data.history = storage.addToHistory(me.data.history, date, me.assess().score);
        me.save();
      },
      answer(id, value) {
        const p = me.data.plan[id];
        const before = me.data.answers[id];
        me.data.answers[id] = value;
        if (p) {
          Object.assign(p, { was: "", doneOn: "" });
          /* A gap that comes back starts again. */
          if (before === "yes" && value !== "yes") Object.assign(p, { steps: [], due: "" });
        }
        if (me.data.finished) me.record();
        else me.save();
      },
      /** Finishing a fix turns its answer to yes, so the score follows. */
      finishFix(id) {
        const p = me.plan(id);
        Object.assign(p, { was: me.data.answers[id], doneOn: sample ? me.data.finished : storage.today() });
        me.data.answers[id] = "yes";
        me.record();
      },
      reopenFix(id) {
        const p = me.plan(id);
        me.data.answers[id] = p.was || "no";
        Object.assign(p, { was: "", doneOn: "" });
        me.record();
      },
      /** Clears the answers but keeps the name, the owners and past scores. */
      startAgain() {
        for (const p of Object.values(me.data.plan)) Object.assign(p, { steps: [], due: "", was: "", doneOn: "" });
        me.data.answers = {};
        me.data.finished = "";
        me.save();
      },
      clear() {
        store.clear();
        me.data = storage.empty();
      },
    };
    return me;
  }

  /** Shows a result on the button itself for a moment, and to screen readers. */
  function flash(button, message) {
    const label = button.querySelector("span");
    button.label = button.label || [...label.childNodes];
    label.textContent = message;
    say(message);
    clearTimeout(button.timer);
    button.timer = setTimeout(() => label.replaceChildren(...button.label), 2500);
  }

  /** A button that copies the text made by `make`. */
  function copyButton(id, label, make, kind = "") {
    const { copy, icon } = root.CheckUI;
    return h("button", {
      type: "button", class: `button ${kind}`, id,
      onclick: async (e) => {
        const b = e.currentTarget;
        flash(b, (await copy(make())) ? "Copied" : "Could not copy");
      },
    }, icon("copy"), h("span", null, label));
  }

  /** A button that needs a second, separate press. A double-click does not count as two. */
  function twoStep(id, kind, text, question, action) {
    const label = h("span", null, text);
    let armedAt = 0;
    return h("button", {
      type: "button", class: `button ${kind}`, id,
      onclick: () => {
        const now = Date.now();
        if (armedAt && now - armedAt < 600) return;
        if (armedAt) {
          action();
          return;
        }
        armedAt = now;
        label.textContent = question;
        say(question);
        setTimeout(() => { armedAt = 0; label.textContent = text; }, 6000);
      },
    }, label);
  }

  /** Prints, with an optional class on the page while it does. */
  function print(mode) {
    if (mode) document.body.classList.add(mode);
    /* Phones can return from print() before the page is drawn, so wait to be told. */
    if (mode) root.addEventListener("afterprint", () => document.body.classList.remove(mode), { once: true });
    root.print();
  }

  root.App = { $, questionById, areaOf, mine: book(false), sample: book(true), say, flash, copyButton, twoStep, print, screens: {} };
})(globalThis);
