/*
 * Saves answers and the action plan in this browser, and nowhere else.
 * Whatever is read back is checked field by field before the app uses it.
 */
(function (root) {
  "use strict";

  const KEY = "nonprofit-cyber-health-check";
  const VERSION = 1;
  const LIMITS = { org: 80, owner: 60, history: 24 };

  const MAILS = ["google", "microsoft", "personal", "other"];
  const DEVICES = ["windows", "mac", "chromebook"];

  const emptyPlan = () => ({ owner: "", due: "", steps: [], was: "", doneOn: "" });
  const empty = () => ({ v: VERSION, org: "", setup: { mail: "", devices: [], asked: false }, answers: {}, finished: "", plan: {}, history: [] });

  const pad = (n) => String(n).padStart(2, "0");
  /** Today on the user's own clock, as YYYY-MM-DD. */
  const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  function isDate(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const [y, m, d] = s.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return y >= 2000 && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  }

  const text = (s, max) => (typeof s === "string" ? s.replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, max) : ""); // eslint-disable-line no-control-regex
  const isObject = (o) => Boolean(o) && typeof o === "object" && !Array.isArray(o);

  /** Turns anything into a valid state. Unknown or malformed fields are dropped. */
  function clean(raw, questions, engine) {
    const state = empty();
    if (!isObject(raw) || raw.v !== VERSION) return state;
    state.org = text(raw.org, LIMITS.org);
    if (isObject(raw.setup)) {
      state.setup = {
        mail: MAILS.includes(raw.setup.mail) ? raw.setup.mail : "",
        devices: Array.isArray(raw.setup.devices) ? DEVICES.filter((d) => raw.setup.devices.includes(d)) : [],
        asked: raw.setup.asked === true,
      };
    }
    state.answers = engine.cleanAnswers(questions, raw.answers);
    if (isDate(raw.finished) && engine.isComplete(questions, state.answers)) state.finished = raw.finished;
    if (isObject(raw.plan)) {
      for (const q of questions) {
        const p = Object.prototype.hasOwnProperty.call(raw.plan, q.id) ? raw.plan[q.id] : null;
        if (!isObject(p)) continue;
        state.plan[q.id] = {
          owner: text(p.owner, LIMITS.owner),
          due: isDate(p.due) ? p.due : "",
          /* Version 1 saved a status in place of steps. */
          steps: q.fix.steps.map((s) => s.id).filter((id) => p.status === "done" || (Array.isArray(p.steps) && p.steps.includes(id))),
          /* Set only while a fix is marked done: the answer to go back to, and the date. */
          was: state.answers[q.id] === "yes" && ["partly", "no", "unsure"].includes(p.was) ? p.was : "",
          doneOn: state.answers[q.id] === "yes" && isDate(p.doneOn) ? p.doneOn : "",
        };
      }
    }
    if (Array.isArray(raw.history)) {
      state.history = raw.history
        .filter((x) => isObject(x) && isDate(x.date) && Number.isInteger(x.score) && x.score >= 0 && x.score <= 100)
        .map((x) => ({ date: x.date, score: x.score }))
        .slice(-LIMITS.history);
    }
    return state;
  }

  /** Records a finished check. A second finish on the same day replaces the first. */
  function addToHistory(history, date, score) {
    return [...history.filter((x) => x.date !== date), { date, score }]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-LIMITS.history);
  }

  function open(storage, questions, engine) {
    return {
      load() {
        try {
          return clean(JSON.parse(storage.getItem(KEY)), questions, engine);
        } catch {
          return empty();
        }
      },
      /** Returns false when the browser refuses, for example in some private windows. */
      save(state) {
        try {
          storage.setItem(KEY, JSON.stringify(state));
          return true;
        } catch {
          return false;
        }
      },
      clear() {
        try {
          storage.removeItem(KEY);
        } catch { /* nothing was stored */ }
      },
    };
  }

  const api = { KEY, LIMITS, empty, emptyPlan, today, isDate, clean, addToHistory, open };
  root.CheckStore = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
