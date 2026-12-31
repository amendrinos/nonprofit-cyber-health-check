/* The report: the result, what it means, and the list of fixes. */
(function (root) {
  "use strict";

  const { App } = root;
  const { QUESTIONS, THREATS, HELP } = root.CheckContent;
  const engine = root.CheckEngine;
  const report = root.CheckReport;
  const guide = root.CheckGuide;
  const scene = root.CheckScene;
  const { h, icon, link, scale, pane, pill, WORDS, download } = root.CheckUI;
  const { $, questionById, copyButton, twoStep } = App;

  const LEVELS = { open: "Exposed", gaps: "Some gaps", covered: "Covered" };

  /** "Bookkeeper, by January 22, 2027" */
  const assignment = (p) => (p ? [p.owner.trim(), p.due && `by ${report.longDate(p.due)}`].filter(Boolean).join(", ") : "");

  function head(book, result) {
    const { data, sample } = book;
    const date = data.finished;
    const earlier = data.history.filter((x) => x.date < date).pop();
    const change = earlier && result.score - earlier.score;
    const top = result.fixes.slice(0, 3);
    const printed = h("p", { class: "print-org" }, data.org);
    const org = h("input", {
      type: "text", id: "org", maxlength: root.CheckStore.LIMITS.org, value: data.org, placeholder: "Add your organization’s name", autocomplete: "organization",
      oninput: (e) => { data.org = e.target.value; printed.textContent = data.org; book.save(); },
    });
    const used = engine.VALUES.filter((v) => Object.values(result.answers).includes(v));
    const lit = result.strengths.length;

    return h("section", { class: "result night" }, h("div", { class: "wrap" },
      h("div", { class: "result-text" },
        sample && h("p", { class: "sample" }, h("strong", null, "Sample report. "), "The organization is made up, and changes here are not saved. ", h("a", { href: "#check" }, "Start your own check")),
        h("h1", { tabindex: "-1" }, "Cyber health report"),
        h("label", { class: "org" }, h("span", { class: "sr" }, "Organization name"), org), printed,
        h("p", { class: "date" }, report.longDate(date)),
        h("p", { class: "confidential" }, "Confidential. This report lists security gaps. Self-assessment, not an audit or professional advice."),
        h("div", { class: "score" },
          h("p", { class: "number" }, h("strong", null, result.score), h("span", null, "out of 100")),
          h("div", { class: "verdict" },
            h("p", { class: "band-name" }, result.band.name),
            h("p", null, report.verdict(result)),
            change !== undefined && h("p", { class: "change" }, change === 0 ? `No change since ${report.longDate(earlier.date)}.` : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)} ${Math.abs(change) === 1 ? "point" : "points"} since ${report.longDate(earlier.date)}.`))),
        h("div", { class: "scale-box" }, scale(result, engine.BANDS),
          top.length > 0 && h("p", null, `${top.length === 1 ? "Closing the last gap" : `Finishing the first ${top.length === 2 ? "two" : "three"} fixes`} would bring you to ${result.scoreAfterTop}.`)),
        result.band.held && h("p", { class: "held" }, report.heldReason(result, QUESTIONS))),
      h("figure", { class: "stage" },
        scene.building(result.answers, { marks: true, label: `Your building. ${lit} of ${QUESTIONS.length} windows are fully lit.` }),
        h("figcaption", null, h("ul", { class: "legend" }, used.map((a) => h("li", null, pane(a), WORDS[a])))))));
  }

  function toolbar(book, result) {
    const { data } = book;
    const date = data.finished;
    const steps = (q) => guide.stepsFor(q.fix, data.setup);
    const ticked = (q) => guide.progress(q.fix, data.setup, data.plan[q.id]).ticked;
    const payload = () => ({ org: data.org.trim(), date, result, questions: QUESTIONS, plan: data.plan, steps, ticked });
    const dated = () => result.fixes.filter((f) => data.plan[f.id] && data.plan[f.id].due);
    const button = (id, name, label, onclick) => h("button", { type: "button", class: "button", id, onclick }, icon(name), h("span", null, label));
    return h("div", { class: "bar-tools" }, h("div", { class: "wrap tools" },
      button("print", "print", "Print or save as PDF", () => App.print()),
      copyButton("copy", "Copy summary", () => report.summary(payload())),
      result.fixes.length > 0 && button("csv", "sheet", "Download plan", (e) => { download(`cyber-action-plan-${date}.csv`, "text/csv;charset=utf-8", report.planCsv(payload())); App.flash(e.currentTarget, "Downloaded"); }),
      dated().length > 0 && button("ics", "calendar", "Add dates to calendar", (e) => {
        const items = dated().map((f) => ({ id: f.id, title: questionById.get(f.id).fix.title, time: questionById.get(f.id).fix.time, ...data.plan[f.id] }));
        download("cyber-fixes.ics", "text/calendar;charset=utf-8", report.calendar({ items, stamp: `${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z` }));
        App.flash(e.currentTarget, "Downloaded");
      })));
  }

  function nextFix(book, fix) {
    const q = questionById.get(fix.id);
    const p = guide.progress(q.fix, book.data.setup, book.data.plan[q.id]);
    return h("section", { class: "next" },
      h("div", { class: "next-text" },
        h("p", { class: "next-label" }, p.ticked ? "Carry on with this one" : "Start here"),
        h("h3", null, h("a", { href: `${book.base}/${q.id}` }, `1. ${q.fix.title}`)),
        h("p", null, q.fix.result),
        h("p", { class: "quick" }, h("strong", null, "Today: "), q.fix.quick),
        h("p", { class: "next-go" },
          h("a", { class: "button sun big", href: `${book.base}/${q.id}` }, "Open the guide", icon("arrow")),
          h("span", null, `${p.ticked ? `${p.ticked} of ${p.total} steps done` : `${p.total} steps`}. ${q.fix.time}.`))),
      h("div", { class: "next-room" }, scene.room(q.id, p.share)));
  }

  function fixRow(book, fix, rank) {
    const q = questionById.get(fix.id);
    const plan = book.data.plan[q.id];
    const p = guide.progress(q.fix, book.data.setup, plan);
    const who = assignment(plan);
    return h("li", { class: "row", "data-fix": q.id },
      h("span", { class: "row-room" }, scene.room(q.id, p.share)),
      h("div", { class: "row-text" },
        h("h3", null, h("a", { href: `${book.base}/${q.id}` }, h("span", { class: "rank" }, `${rank}. `), q.fix.title)),
        h("p", { class: "meta" }, pill(fix.answer), q.essential && h("span", { class: "tag" }, "Essential"), h("span", null, q.fix.time), h("span", null, q.fix.cost)),
        who && h("p", { class: "assigned" }, who)),
      h("div", { class: "row-end" },
        h("strong", null, `+${fix.worth}`), h("span", null, fix.worth === 1 ? "point" : "points"),
        h("span", { class: "row-steps" }, `${p.ticked} of ${p.total} steps`)),
      icon("arrow"));
  }

  const SHOW = 5;
  let order = "impact";
  let showAll = false;

  function planSection(book, result) {
    if (!result.fixes.length) {
      return h("section", { class: "wrap band plan" }, h("h2", null, "No gaps in these 15 checks"),
        h("p", null, "Every one that applies to you is in place. Set a reminder to run this again in six months, or when people, systems or suppliers change."));
    }
    const rank = new Map(result.fixes.map((f, i) => [f.id, i + 1]));
    const list = h("ol", { class: "rows" });
    const fillList = () => {
      const sorted = order === "impact" ? result.fixes : [...result.fixes].sort((a, b) => questionById.get(a.id).effort - questionById.get(b.id).effort || rank.get(a.id) - rank.get(b.id));
      /* The first fix has its own panel above. A long list opens on request. */
      const rows = order === "impact" ? sorted.slice(1) : sorted;
      const shown = showAll || rows.length <= SHOW + 2 ? rows : rows.slice(0, SHOW);
      list.replaceChildren(...shown.map((f) => fixRow(book, f, rank.get(f.id))));
      list.hidden = rows.length === 0;
      more.hidden = shown.length === rows.length;
      more.querySelector("span").textContent = `Show the other ${rows.length - shown.length} fixes`;
    };
    const more = h("button", {
      type: "button", class: "button", id: "more",
      onclick: () => {
        const from = list.children.length;
        showAll = true;
        fillList();
        list.children[from].querySelector("a").focus();
      },
    }, h("span"));
    fillList();
    const choice = (value, label) => {
      const input = h("input", { type: "radio", name: "order", id: `order-${value}`, value, onchange: () => { order = value; fillList(); App.say(`Sorted by ${label.toLowerCase()}`); } });
      input.checked = order === value;
      return h("label", null, input, h("span", null, label));
    };
    return h("section", { class: "wrap band plan" },
      h("div", { class: "heading" }, h("h2", null, result.fixes.length === 1 ? "One fix to go" : `Your ${result.fixes.length} fixes, in order`),
        h("p", null, "In order of the points they add, with essentials counted more. Each one opens a guide with every step.")),
      nextFix(book, result.fixes[0]),
      result.fixes.length > 2 && h("fieldset", { class: "segment" }, h("legend", { class: "sr" }, "Sort the fixes"), choice("impact", "Most points first"), choice("quick", "Quickest first")),
      list, more);
  }

  function threatSection(book, result) {
    const levels = new Map(engine.exposure(THREATS, result.answers).map((x) => [x.id, x.level]));
    const gaps = new Set(result.fixes.map((f) => f.id));
    return h("section", { class: "pale band threats" }, h("div", { class: "wrap" },
      h("div", { class: "heading" }, h("h2", null, "What would happen if"), h("p", null, "Six things that happen to small nonprofits, and what stands in the way today.")),
      h("ul", { class: "threat-list" }, THREATS.map((t) => h("li", { class: `is-${levels.get(t.id)}` },
        h("div", null, h("h3", null, t.name), h("p", null, t.line)),
        h("ul", { class: "guards" }, [...t.main, ...t.also].map((id) => {
          const inside = [pane(result.answers[id]), h("span", null, questionById.get(id).name), h("span", { class: "sr" }, `: ${WORDS[result.answers[id]]}`)];
          return h("li", null, gaps.has(id) ? h("a", { href: `${book.base}/${id}` }, inside) : h("span", null, inside));
        })),
        h("p", { class: "level" }, LEVELS[levels.get(t.id)]))))));
  }

  function areaSection(result) {
    return h("section", null, h("h2", null, "Score by area"),
      h("ul", { class: "areas" }, result.areas.map((a) => {
        const bar = h("span", { class: "bar" });
        bar.style.setProperty("--w", a.percent);
        return h("li", null, h("span", null, a.name), h("strong", null, a.possible ? `${a.percent}%` : "n/a"), h("span", { class: "track" }, bar));
      })));
  }

  function historySection(history) {
    return h("section", { class: "history" }, h("h2", null, "Your score over time"),
      h("ul", { class: "areas" }, history.slice(-6).map((x) => {
        const bar = h("span", { class: "bar" });
        bar.style.setProperty("--w", x.score);
        return h("li", null, h("span", null, report.longDate(x.date)), h("strong", null, x.score), h("span", { class: "track" }, bar));
      })));
  }

  function rest(book, result) {
    const { data, sample } = book;
    const done = result.strengths.filter((id) => data.plan[id] && data.plan[id].doneOn);
    const place = result.strengths.filter((id) => !done.includes(id));
    const list = (ids, note) => h("ul", { class: "ticks-list" }, ids.map((id) => h("li", null, pane("yes"), h("a", { href: `${book.base}/${id}` }, questionById.get(id).name), note && h("span", null, note(id)))));

    return h("section", { class: "wrap band endnotes" },
      h("div", null,
        done.length > 0 && h("section", { id: "done-list" }, h("h2", null, "Fixed since your check"), list(done, (id) => report.longDate(data.plan[id].doneOn))),
        place.length > 0 && h("section", null, h("h2", null, "Already in place"), list(place)),
        areaSection(result),
        data.history.length > 1 && historySection(data.history)),
      h("div", null,
        h("section", { class: "help" }, h("h2", null, "Free and low-cost help"),
          h("ul", null, HELP.map((x) => h("li", null, h("h3", null, link(x)), h("p", null, x.what))))),
        h("section", { class: "after" }, h("h2", null, "Keep this report private"),
          h("p", null, "It lists your weak spots. Share it with your board, your team and the people who help with your IT, and nobody else. This is a self-assessment, not an audit or professional advice."),
          !sample && h("div", { class: "tools" },
            h("a", { class: "button", href: `#check/${QUESTIONS[0].id}` }, "Change my answers"),
            twoStep("again", "", "Start a new check", "Select again to clear your answers", () => { book.startAgain(); location.hash = "#check"; }),
            twoStep("delete", "danger", "Delete my answers", "Select again to delete everything", () => {
              book.clear();
              location.hash = "#home";
              App.say("Your answers were deleted from this device.");
            })))));
  }

  /** On paper: the list as a table, and later the first three guides in full, or all of them. */
  function paperPlan(book, result) {
    return result.fixes.length > 0 && h("section", { class: "print-only paper-plan" }, h("h2", null, "Action plan"),
      h("table", null, h("thead", null, h("tr", null, ["Fix", "Today", "Time", "Who and when"].map((x) => h("th", { scope: "col" }, x)))),
        h("tbody", null, result.fixes.map((f, i) => {
          const q = questionById.get(f.id);
          return h("tr", null, h("td", null, `${i + 1}. ${q.fix.title}`), h("td", null, WORDS[f.answer]), h("td", null, q.fix.time), h("td", null, assignment(book.data.plan[f.id])));
        }))));
  }
  const paperGuides = (book, result) => h("div", { class: "print-only" },
    result.fixes.map((f, i) => h("div", { class: `paper-guide${i > 2 ? " extra" : ""}` }, App.guidePaper(book, questionById.get(f.id), i + 1))));

  App.screens.report = (book) => {
    const result = book.assess();
    const ask = result.manyUnsure && h("section", { class: "wrap unknown" }, h("div", null,
      h("h2", null, `Find out the ${result.unsure.length} you were not sure about`),
      h("p", null, "They count as gaps for now. Copy them into an email to whoever looks after your computers, then update your answers."),
      copyButton("copy-unsure", "Copy these questions", () => report.unknowns(result, QUESTIONS))));
    const all = result.fixes.length > 3 && h("p", { class: "wrap print-all" },
      h("button", { type: "button", class: "button", id: "print-all", onclick: () => App.print("with-all") }, icon("print"), h("span", null, "Print the report with every guide")));

    $("view-report").replaceChildren(...[head(book, result), toolbar(book, result), paperPlan(book, result), ask, planSection(book, result), all, threatSection(book, result), rest(book, result), paperGuides(book, result)].filter(Boolean));
  };
})(globalThis);
