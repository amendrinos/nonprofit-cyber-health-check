/* Screens and navigation. Scoring lives in engine.js and wording in content.js. */
(function () {
  "use strict";

  const { AREAS, QUESTIONS, SOURCES, HELP, SAMPLE, REVIEWED } = globalThis.CheckContent;
  const engine = globalThis.CheckEngine;
  const storage = globalThis.CheckStore;
  const report = globalThis.CheckReport;
  const { h, icon, link, scale, areaRows, legend, download, copy } = globalThis.CheckUI;

  const $ = (id) => document.getElementById(id);
  const areaOf = (q) => AREAS.find((a) => a.id === q.area);
  const questionById = new Map(QUESTIONS.map((q) => [q.id, q]));

  let browserStorage = null;
  try {
    browserStorage = globalThis.localStorage;
  } catch { /* blocked; answers last until the tab closes */ }
  const store = storage.open(browserStorage, QUESTIONS, engine);
  let state = store.load();
  let current = 0;

  function save() {
    const ok = store.save(state);
    const notice = $("notice");
    notice.hidden = ok;
    if (!ok) notice.textContent = "This browser is not saving your answers. They will be lost when you close this tab, so print or download your report before you leave.";
  }

  function say(message) {
    $("live").textContent = "";
    setTimeout(() => { $("live").textContent = message; }, 50);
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

  /* ---------- questions ---------- */

  const firstOpen = () => QUESTIONS.findIndex((q) => !state.answers[q.id]);

  function renderCheck() {
    const q = QUESTIONS[current];
    const area = areaOf(q);
    const answer = state.answers[q.id];
    const last = current === QUESTIONS.length - 1;
    const reachable = firstOpen();
    const options = [
      ["yes", q.options.yes], ["partly", q.options.partly], ["no", q.options.no],
      ["unsure", "Not sure"], ...(q.options.na ? [["na", q.options.na]] : []),
    ];
    const complete = engine.isComplete(QUESTIONS, state.answers);
    const finishing = last && [-1, current].includes(reachable);
    const finder = h("p", { class: "finder", id: "q-finder", role: "status" }, answer === "unsure" && `To find out: ${q.find}`);
    const error = h("p", { class: "error", id: "q-error", hidden: true }, "Choose an answer to continue. If you do not know, choose “Not sure”.");

    const form = h("form", { novalidate: true, onsubmit: next },
      h("p", { class: "where" }, h("span", null, `Question ${current + 1} of ${QUESTIONS.length}`), h("span", null, area.name)),
      h("fieldset", { "aria-describedby": "q-hint q-error" },
        h("legend", null, h("h1", { tabindex: "-1" }, q.ask)),
        h("p", { class: "hint", id: "q-hint" }, q.hint),
        h("div", { class: "options" }, options.map(([value, label]) => {
          const input = h("input", { type: "radio", name: "answer", id: `a-${value}`, value, onchange: () => choose(q, value, error, finder) });
          input.checked = answer === value;
          return h("label", { class: `option${value === "unsure" || value === "na" ? " minor" : ""}` }, input, h("span", null, label));
        })),
        finder, error),
      h("div", { class: "move" },
        h("button", { type: "button", class: "button quiet", onclick: back }, icon("back"), current === 0 ? "Leave" : "Back"),
        complete && !last && h("button", { type: "button", class: "button quiet", id: "to-report", onclick: finish }, "See my report"),
        h("button", { type: "submit", class: "button primary big" }, finishing ? "See my report" : "Next", icon("arrow"))),
      h("div", { class: "context" },
        h("section", null, h("h2", null, "Why it matters"), h("p", null, q.why)),
        h("section", null, h("h2", null, "How to find out"), h("p", null, q.find))));

    const rail = h("nav", { class: "rail", "aria-label": "Questions" }, AREAS.map((a) =>
      h("div", null, h("h2", null, a.name), h("ol", null, QUESTIONS.map((item, i) => {
        if (item.area !== a.id) return null;
        const done = Boolean(state.answers[item.id]);
        const open = done || i === current || i === reachable;
        const inner = [h("span", { class: `dot${done ? " done" : ""}` }, done && icon("yes")), h("span", null, item.name), done && h("span", { class: "sr" }, " (answered)")];
        return h("li", null, open
          ? h("button", { type: "button", "aria-current": i === current ? "step" : null, onclick: () => go(i) }, inner)
          : h("span", { class: "later" }, inner));
      })))));

    const done = engine.answered(QUESTIONS, state.answers);
    const bar = h("div", { class: "progress", role: "progressbar", "aria-label": "Questions answered", "aria-valuemin": 0, "aria-valuemax": QUESTIONS.length, "aria-valuenow": done },
      AREAS.map((a) => h("div", null, QUESTIONS.map((item, i) => item.area === a.id &&
        h("span", { class: [state.answers[item.id] && "done", i === current && "now"].filter(Boolean).join(" ") })))));
    bar.childNodes.forEach((group, i) => { group.style.flexGrow = QUESTIONS.filter((x) => x.area === AREAS[i].id).length; });

    $("view-check").replaceChildren(h("div", { class: "wrap" }, bar, h("div", { class: "check" }, rail, form)));
  }

  function choose(q, value, error, finder) {
    /* A gap that comes back is not "done" any more. */
    const wasFixed = ["yes", "na"].includes(state.answers[q.id]);
    if (wasFixed && !["yes", "na"].includes(value)) reopen(q.id);
    state.answers[q.id] = value;
    error.hidden = true;
    finder.textContent = value === "unsure" ? `To find out: ${q.find}` : "";
    $("view-check").querySelector("fieldset").removeAttribute("aria-invalid");
    if (state.finished) record();
    else save();
    const bar = $("view-check").querySelector(".progress");
    bar.setAttribute("aria-valuenow", engine.answered(QUESTIONS, state.answers));
    bar.querySelector(".now").classList.add("done");
  }

  function reopen(id) {
    const p = state.plan[id];
    if (p && p.status === "done") Object.assign(p, { status: "todo", due: "" });
  }

  function go(index) {
    current = index;
    renderCheck();
    focusHeading($("view-check"));
  }

  function next(event) {
    event.preventDefault();
    const q = QUESTIONS[current];
    if (!state.answers[q.id]) {
      const error = $("q-error");
      error.hidden = false;
      $("a-yes").focus();
      $("view-check").querySelector("fieldset").setAttribute("aria-invalid", "true");
      say(error.textContent);
      return;
    }
    if (current < QUESTIONS.length - 1) go(current + 1);
    else if (engine.isComplete(QUESTIONS, state.answers)) finish();
    else go(firstOpen());
  }

  function back() {
    if (current === 0) location.hash = "#home";
    else go(current - 1);
  }

  /** Dates the report today and keeps the score for next time. */
  function record() {
    const date = storage.today();
    state.finished = date;
    state.history = storage.addToHistory(state.history, date, engine.assess(AREAS, QUESTIONS, state.answers).score);
    save();
  }

  function finish() {
    /* Later changes are recorded as they are made, so looking again does not re-date the report. */
    if (!state.finished) record();
    location.hash = "#report";
  }

  /* ---------- report ---------- */

  function planFor(target, id) {
    target.plan[id] = target.plan[id] || { owner: "", due: "", status: "todo" };
    return target.plan[id];
  }

  /** What the closed row says, such as "Bookkeeper, by January 22, 2027. In progress." */
  function assignment(p) {
    const who = [p.owner.trim(), p.due && `by ${report.longDate(p.due)}`].filter(Boolean).join(", ");
    const how = p.status === "todo" ? "" : report.STATUS[p.status];
    return [who, how].filter(Boolean).join(". ");
  }

  function fixItem(target, fix, rank, onChange, isSample) {
    const q = questionById.get(fix.id);
    const p = target.plan[q.id] || { owner: "", due: "", status: "todo" };
    const field = (label, control) => h("label", { class: "field" }, h("span", null, label), control);
    const update = (key) => (e) => {
      const value = key === "due" && !storage.isDate(e.target.value) ? "" : e.target.value;
      planFor(target, q.id)[key] = value;
      if (key === "due") e.target.toggleAttribute("data-blank", !value);
      assigned.textContent = assignment(target.plan[q.id]);
      onChange();
    };
    const assigned = h("span", { class: "assigned" }, assignment(p));
    const status = h("select", { id: `status-${q.id}`, onchange: update("status") },
      storage.STATUSES.map((s) => h("option", { value: s }, report.STATUS[s])));
    status.value = p.status;

    return h("li", { class: "fix" },
      h("details", { open: rank <= (matchMedia("(max-width: 600px)").matches ? 1 : 3), "data-fix": q.id },
        h("summary", null,
          h("span", { class: "rank" }, rank),
          h("span", { class: "fix-title" },
            h("h3", null, q.fix.title),
            h("span", { class: "meta" },
              h("span", { class: `pill is-${fix.answer}` }, icon(fix.answer), report.ANSWER[fix.answer]),
              q.essential && h("span", { class: "tag" }, "Essential"),
              h("span", null, q.fix.time), assigned)),
          icon("down")),
        h("div", { class: "fix-body" },
          h("div", { class: "how" },
            h("p", null, q.why),
            fix.answer === "unsure" && h("p", { class: "first" }, h("strong", null, "First, find out. "), q.find),
            h("ol", { class: "steps" }, q.fix.steps.map((s) => h("li", null, s))),
            q.fix.guides.length > 0 && h("div", { class: "guides" }, h("h4", null, "Step-by-step guides"), h("ul", null, q.fix.guides.map((g) => h("li", null, link(g))))),
            h("div", { class: "own" },
              field("Who will do it", h("input", { type: "text", id: `owner-${q.id}`, maxlength: storage.LIMITS.owner, value: p.owner, autocomplete: "off", placeholder: "Name or role", oninput: update("owner") })),
              field("Target date", h("input", { type: "date", id: `due-${q.id}`, value: p.due, "data-blank": !p.due, onchange: update("due") })),
              field("Status", status))),
          h("dl", { class: "facts-list" },
            h("div", null, h("dt", null, "Cost"), h("dd", null, q.fix.cost)),
            h("div", null, h("dt", null, "Good person for it"), h("dd", null, q.fix.who)),
            h("div", null, h("dt", null, "Worth"), h("dd", null, `${fix.worth} ${fix.worth === 1 ? "point" : "points"}`)),
            !isSample && h("div", { class: "revisit" }, h("button", { type: "button", class: "linklike", onclick: () => { jump = QUESTIONS.indexOf(q); location.hash = "#check"; } }, "Change this answer"))))));
  }

  function historyChart(history) {
    const shown = history.slice(-6);
    return h("section", { class: "history" },
      h("h2", null, "Your score over time"),
      h("ul", null, shown.map((x) => {
        const bar = h("span", { class: "bar" });
        bar.style.setProperty("--w", x.score);
        return h("li", null, h("span", null, report.longDate(x.date)), h("span", { class: "track" }, bar), h("strong", null, x.score));
      })));
  }

  function renderReport(target, isSample) {
    const result = engine.assess(AREAS, QUESTIONS, target.answers);
    const date = target.finished;
    const top = result.fixes.slice(0, 3);
    const rest = result.fixes.slice(3);
    const used = engine.VALUES.filter((v) => Object.values(result.answers).includes(v));
    const keep = isSample ? () => {} : save;

    const doneCount = h("p", { class: "done-count" });
    const refresh = () => {
      const done = result.fixes.filter((f) => (target.plan[f.id] || {}).status === "done").length;
      doneCount.replaceChildren(done === 0 ? "This week: choose who will do the first fix, set a date, and send them this report." : `${done} of ${result.fixes.length} done. `);
      if (done > 0 && !isSample) doneCount.append(h("a", { href: "#check" }, "Update your answers"), " to refresh the score.");
      keep();
    };
    refresh();

    const orgInput = h("input", {
      type: "text", id: "org", maxlength: storage.LIMITS.org, value: target.org, placeholder: "Add your organization’s name", autocomplete: "organization",
      oninput: (e) => { target.org = e.target.value; printedOrg.textContent = target.org; keep(); },
    });
    const printedOrg = h("p", { class: "print-org" }, target.org);
    const payload = () => ({ org: target.org.trim(), date, result, questions: QUESTIONS, plan: target.plan });

    const tools = h("div", { class: "tools" },
      h("button", { type: "button", class: "button", id: "print", onclick: () => window.print() }, icon("print"), h("span", null, "Print", h("span", { class: "long" }, " or save as PDF"))),
      h("button", { type: "button", class: "button", id: "copy", onclick: async (e) => { const b = e.currentTarget; flash(b, (await copy(report.summary(payload()))) ? "Copied" : "Could not copy"); } }, icon("copy"), h("span", null, "Copy", h("span", { class: "long" }, " summary"))),
      result.fixes.length > 0 && h("button", { type: "button", class: "button", id: "csv", onclick: (e) => { download(`cyber-action-plan-${date}.csv`, "text/csv;charset=utf-8", report.planCsv(payload())); flash(e.currentTarget, "Downloaded"); } }, icon("sheet"), h("span", null, "Download", h("span", { class: "long" }, " plan"))));

    const earlier = target.history.filter((x) => x.date < date).pop();
    const change = earlier && result.score - earlier.score;

    const head = h("section", { class: "result" }, h("div", { class: "wrap" },
      isSample && h("p", { class: "sample" }, h("strong", null, "Sample report. "), "The organization and its answers are made up. Changes here are not saved. ", h("a", { href: "#check" }, "Start your own check")),
      h("div", { class: "result-top" },
        h("div", null,
          h("h1", { tabindex: "-1" }, "Cyber health report"),
          h("label", { class: "org" }, h("span", { class: "sr" }, "Organization name"), orgInput), printedOrg,
          h("p", { class: "date" }, report.longDate(date)),
          h("p", { class: "confidential" }, "Confidential. This report lists security gaps. Self-assessment, not an audit or professional advice.")),
        tools),
      h("div", { class: "result-main" },
        h("p", { class: "number" }, h("strong", null, result.score), h("span", null, "out of 100")),
        h("div", { class: "verdict" },
          h("p", { class: "band-name" }, result.band.name),
          h("p", null, report.verdict(result)),
          result.band.held && h("p", { class: "held" }, report.heldReason(result, QUESTIONS)),
          change !== undefined && h("p", null, change === 0 ? `No change since ${report.longDate(earlier.date)}.` : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)} ${Math.abs(change) === 1 ? "point" : "points"} since ${report.longDate(earlier.date)}.`)),
        h("div", { class: "scale-box" }, scale(result, engine.BANDS),
          top.length > 0 && h("p", null, `${top.length === 1 ? "Closing the last gap" : `Finishing the first ${top.length === 2 ? "two" : "three"} fixes`} would bring you to ${result.scoreAfterTop}.`)))));

    const breakdown = h("section", { class: "wrap band breakdown" },
      h("div", { class: "heading" }, h("h2", null, "Where the points went"), h("p", null, "Each block is one question. Wider blocks carry more points.")),
      areaRows(result, QUESTIONS, report.ANSWER), legend(report.ANSWER, used));

    const askHelper = result.manyUnsure && h("section", { class: "wrap ask" }, h("div", null,
      h("h2", null, `Find out the ${result.unsure.length} you were not sure about`),
      h("p", null, "They count as gaps for now. Copy them into an email to whoever looks after your computers, then update your answers."),
      h("button", { type: "button", class: "button", id: "copy-unsure", onclick: async (e) => { const b = e.currentTarget; flash(b, (await copy(report.unknowns(result, QUESTIONS))) ? "Copied" : "Could not copy"); } }, icon("copy"), h("span", null, "Copy these questions"))));

    const glance = top.length > 0 && h("section", { class: "glance" }, h("h2", null, top.length === 1 ? "Fix this first" : "Fix these first"),
      h("ol", null, top.map((f) => h("li", null, questionById.get(f.id).fix.title))));

    const plan = result.fixes.length
      ? h("section", { class: "wrap plan" },
        h("div", { class: "heading" }, h("h2", null, top.length === 1 ? "Fix this first" : "Fix these first"), doneCount),
        h("ol", { class: "fixes" }, top.map((f, i) => fixItem(target, f, i + 1, refresh, isSample))),
        rest.length > 0 && h("div", { class: "heading then" }, h("h2", null, "Then work through these"), h("p", null, "Open a fix to see its steps. Any that are open are included when you print.")),
        rest.length > 0 && h("ol", { class: "fixes" }, rest.map((f, i) => fixItem(target, f, i + 4, refresh, isSample))))
      : h("section", { class: "wrap plan" }, h("h2", null, "No gaps in these 15 checks"), h("p", null, "Every one that applies to you is in place. Set a reminder to run this again in six months, or when people, systems or suppliers change."));

    const strengths = result.strengths.length > 0 && h("section", null,
      h("h2", null, "Already in place"),
      h("ul", { class: "ticks-list" }, result.strengths.map((id) => h("li", null, icon("yes"), questionById.get(id).name))));

    const help = h("section", { class: "help" },
      h("h2", null, "Free and low-cost help"),
      h("ul", null, HELP.map((x) => h("li", null, h("h3", null, link(x)), h("p", null, x.what)))));

    const remove = twoStep("delete", "danger", "Delete my answers from this device", "Select again to delete everything", () => {
      store.clear();
      state = storage.empty();
      current = 0;
      location.hash = "#home";
      say("Your answers were deleted from this device.");
    });

    const after = h("section", { class: "after" },
      h("h2", null, "Keep this report private"),
      h("p", null, "It lists your weak spots. Share it with your board, your team and the people who help with your IT. Do not post it or pass it on more widely. This is a self-assessment, not an audit or professional advice."),
      !isSample && h("div", { class: "tools" },
        h("a", { class: "button", href: "#check" }, "Change my answers"),
        twoStep("again", "", "Start a new check", "Select again to clear your answers", startAgain),
        remove));

    $("view-report").replaceChildren(head, breakdown, ...[glance, askHelper].filter(Boolean), plan,
      h("div", { class: `pale band${strengths || target.history.length > 1 ? "" : " screen-only"}` }, h("div", { class: "wrap endnotes" },
        h("div", null, strengths, target.history.length > 1 && historyChart(target.history), after), help)));
  }

  /** Clears the answers but keeps the plan, the name and past scores. */
  function startAgain() {
    QUESTIONS.forEach((q) => reopen(q.id));
    state.answers = {};
    state.finished = "";
    current = 0;
    save();
    location.hash = "#check";
  }

  function sampleState() {
    return {
      ...storage.empty(), org: SAMPLE.org, answers: { ...SAMPLE.answers }, finished: SAMPLE.date,
      plan: JSON.parse(JSON.stringify(SAMPLE.plan)), history: SAMPLE.history.map((x) => ({ ...x })),
    };
  }

  /* ---------- fixed pages ---------- */

  function renderHome() {
    const result = engine.assess(AREAS, QUESTIONS, SAMPLE.answers);
    $("hero-report").replaceChildren(
      h("span", { class: "paper-head" }, h("strong", null, SAMPLE.org), h("a", { href: "#sample" }, "Sample report")),
      h("span", { class: "paper-score" }, h("strong", null, result.score), h("span", null, h("b", null, result.band.name), h("br"), "out of 100")),
      scale(result, engine.BANDS),
      areaRows(result, QUESTIONS, report.ANSWER),
      h("span", { class: "paper-first" }, h("b", null, "Fix these first"),
        result.fixes.slice(0, 3).map((f, i) => h("span", null, h("i", null, i + 1), questionById.get(f.id).fix.title))));
    /* The rest is a picture of a report; the real one is behind the link. */
    [...$("hero-report").children].slice(1).forEach((c) => c.setAttribute("aria-hidden", "true"));

    $("home-checks").replaceChildren(...AREAS.map((a) => h("section", null,
      h("h3", null, a.name), h("p", null, a.about),
      h("ul", null, QUESTIONS.filter((q) => q.area === a.id).map((q) => h("li", null, q.name, q.essential && [" ", h("span", { class: "tag" }, "Essential")]))))));
  }

  function renderAbout() {
    $("reviewed").textContent = report.longDate(REVIEWED);
    const bands = engine.BANDS;
    document.querySelector("#bands-table tbody").replaceChildren(...bands.map((b, i) =>
      h("tr", null, h("td", null, b.name), h("td", null, `${b.min} to ${i === 0 ? 100 : bands[i - 1].min - 1}`))));
    $("about-questions").replaceChildren(...AREAS.map((a) => h("section", null, h("h3", null, a.name),
      h("ul", { class: "sources" }, QUESTIONS.filter((q) => q.area === a.id).map((q) => h("li", null,
        h("div", null, h("strong", null, q.name), q.essential && [" ", h("span", { class: "tag" }, "Essential")], h("span", { class: "pts" }, `${q.points} points`)),
        h("p", null, q.goal ? `CISA performance goal: ${q.goal}.` : "No matching CISA performance goal.", q.csf && ` NIST CSF 2.0: ${q.csf}.`),
        h("ul", null, q.sources.map((s) => h("li", null, link({ url: SOURCES[s].url, name: SOURCES[s].short || SOURCES[s].name }))))))))));
  }

  /* ---------- navigation ---------- */

  function focusHeading(view) {
    window.scrollTo(0, 0);
    const heading = view.querySelector("h1");
    if (!heading) return;
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }

  const ROUTES = { home: "home", check: "check", report: "report", sample: "report", about: "about", incident: "incident" };
  let shown = null;
  let jump = null;

  /** Draws the current address. Quiet means another tab changed something: keep the reader's place. */
  function show(quiet = false) {
    let route = location.hash.slice(1);
    if (!Object.prototype.hasOwnProperty.call(ROUTES, route)) route = "home";
    if (route === "report" && !state.finished) {
      history.replaceState(null, "", "#check");
      route = "check";
    }
    if (route === "check") {
      if (jump !== null) current = jump;
      else if (!quiet) current = Math.max(firstOpen(), 0);
      jump = null;
      renderCheck();
    }
    if (route === "report") renderReport(state, false);
    if (route === "sample") renderReport(sampleState(), true);

    const view = $(`view-${ROUTES[route]}`);
    document.querySelectorAll(".view").forEach((v) => { v.hidden = v !== view; });
    document.body.dataset.route = route;
    const title = route === "sample" ? "Sample report" : view.dataset.title;
    document.title = title ? `${title} | Nonprofit Cyber Health Check` : "Nonprofit Cyber Health Check";

    const started = engine.answered(QUESTIONS, state.answers) > 0;
    const label = state.finished ? "Open my report" : started ? "Continue the check" : "Start the check";
    for (const a of [$("top-action"), $("home-start"), ...document.querySelectorAll("[data-start]")]) {
      a.textContent = label;
      a.setAttribute("href", state.finished ? "#report" : "#check");
    }
    document.querySelectorAll(".top nav a").forEach((a) => {
      if (a.getAttribute("href") === `#${route}`) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (shown !== null && !quiet) focusHeading(view);
    shown = route;
  }

  /* Another tab changed the saved answers: use the newest copy. */
  window.addEventListener("storage", (e) => {
    if (e.key !== storage.KEY && e.key !== null) return;
    state = store.load();
    const active = document.activeElement && document.activeElement.id;
    const top = window.scrollY;
    const open = new Set([...document.querySelectorAll("[data-fix][open]")].map((d) => d.dataset.fix));
    if (shown === "sample") return;
    show(true);
    if (shown === "report") document.querySelectorAll("[data-fix]").forEach((d) => { d.open = open.has(d.dataset.fix); });
    if (active && $(active)) $(active).focus({ preventScroll: true });
    window.scrollTo(0, top);
  });

  /* The address holds the screen, so the skip link moves focus without changing it. */
  document.querySelector(".skip").addEventListener("click", (e) => {
    e.preventDefault();
    $("main").focus();
  });

  renderHome();
  renderAbout();
  window.addEventListener("hashchange", () => show());
  show();
})();
