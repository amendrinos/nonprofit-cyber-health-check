/* One fix, from start to finish. */
(function (root) {
  "use strict";

  const { App } = root;
  const { MAIL, DEVICES } = root.CheckContent;
  const report = root.CheckReport;
  const storage = root.CheckStore;
  const guide = root.CheckGuide;
  const scene = root.CheckScene;
  const { h, icon, link, pill, trail } = root.CheckUI;
  const { $, questionById, copyButton } = App;
  const KIT = new Map(root.CheckKit.map((k) => [k.id, k]));

  const value = (text, id) => h("div", { class: "value" }, h("code", null, text), id && copyButton(id, "Copy", () => text));

  /** Everything under a step's title. */
  function stepBody(step, setup, live) {
    const versions = guide.versionsFor(step, setup);
    const kit = step.kit && KIT.get(step.kit);
    return [
      h("p", null, step.text),
      step.copy && value(step.copy, live && `copy-${step.id}`),
      versions.map((v, i) => h("div", { class: "version" },
        /* The email system is already named above the steps. */
        v.label && !step.mail && h("p", { class: "version-name" }, v.label),
        v.path && trail(v.path),
        v.text && h("p", null, v.text),
        v.copy && value(v.copy, live && `copy-${step.id}-${i}`),
        live && v.link && h("p", { class: "go" }, link(v.link)))),
      kit && (live
        ? h("a", { class: "kit-link", href: `#kit/${kit.id}` }, icon(kit.sheet ? "sheet" : "page"), h("span", null, h("b", null, kit.title), h("small", null, `${kit.kind}, ready to use`)), icon("arrow"))
        : h("p", null, `Template: ${kit.title}.`)),
    ];
  }

  /** The guide on paper. */
  App.guidePaper = (book, q, rank) => {
    const { setup } = book.data;
    const plan = book.data.plan[q.id] || storage.emptyPlan();
    const mail = guide.usesMail(q.fix) && setup.mail !== "other" && MAIL.find((m) => m.id === setup.mail);
    return [
      h("h2", null, `${rank ? `${rank}. ` : ""}${q.fix.title}`),
      h("p", null, `${q.fix.result} Time: ${q.fix.time}. Cost: ${q.fix.cost}.`),
      mail && h("p", null, h("strong", null, `Steps for ${mail.name}.`)),
      h("ol", { class: "paper-steps" }, guide.stepsFor(q.fix, setup).map((s) =>
        h("li", { class: plan.steps.includes(s.id) ? "ticked" : null }, h("h3", null, s.do), stepBody(s, setup, false)))),
      h("p", null, h("strong", null, "How to check it worked. "), q.fix.check),
      h("p", null, h("strong", null, "Watch out for")),
      h("ul", null, guide.watchFor(q.fix, setup).map((w) => h("li", null, w.text))),
    ];
  };

  /** The choices that change the steps: email system, and kinds of computer. */
  function fitTo(book, q, redraw) {
    const { setup } = book.data;
    const choice = (type, name, item, checked, onchange) => {
      const input = h("input", { type, name, id: `${name}-${item.id}`, value: item.id, onchange });
      input.checked = checked;
      return h("label", null, input, h("span", null, item.name));
    };
    const mail = guide.usesMail(q.fix) && h("fieldset", { class: "segment" }, h("legend", null, "Show steps for"),
      MAIL.map((m) => choice("radio", "fit-mail", m, setup.mail === m.id, () => { setup.mail = m.id; redraw(`fit-mail-${m.id}`); })));
    const computers = guide.usesDevices(q.fix) && h("fieldset", { class: "segment" }, h("legend", null, mail ? "And these computers" : "Show steps for these computers"),
      DEVICES.map((d) => choice("checkbox", "fit-device", d, setup.devices.includes(d.id), () => {
        setup.devices = DEVICES.map((x) => x.id).filter((id) => $(`fit-device-${id}`).checked);
        redraw(`fit-device-${d.id}`);
      })));
    if (!mail && !computers) return null;
    return h("div", { class: "fit" }, mail, computers);
  }

  App.screens.guide = (book, id, { celebrate = null } = {}) => {
    const q = questionById.get(id);
    const { data } = book;
    const { setup } = data;
    const result = book.assess();
    const answer = data.answers[id];
    const plan = data.plan[id] || storage.emptyPlan();
    const place = result.fixes.findIndex((f) => f.id === id);
    const gap = place >= 0 ? result.fixes[place] : null;
    const steps = guide.stepsFor(q.fix, setup);
    const redraw = (focus, options) => {
      book.save();
      App.screens.guide(book, id, options);
      if (focus && $(focus)) $(focus).focus({ preventScroll: true });
    };

    const progress = () => guide.progress(q.fix, setup, data.plan[id]);
    const start = progress();
    const picture = scene.room(id, gap ? start.share : 1);
    const status = h("p", { class: "steps-done", role: "status" });
    const finishLabel = h("span", null);
    const finish = h("button", {
      type: "button", class: "button sun big", id: "finish",
      onclick: () => {
        const before = result.score;
        book.finishFix(id);
        App.screens.guide(book, id, { celebrate: { before, after: book.assess().score } });
        App.focusHeading($("view-guide"));
        App.say(`Marked as done. Your score is ${book.assess().score}.`);
      },
    }, icon("yes"), finishLabel);
    const refresh = () => {
      const p = progress();
      scene.setLight(picture, gap ? p.share : 1);
      status.textContent = `${p.ticked} of ${p.total} steps done`;
      const all = p.ticked === p.total;
      finishLabel.textContent = all ? "Mark this fix as done" : "We have finished this another way";
      finish.classList.toggle("sun", all);
      finish.classList.toggle("big", all);
    };
    refresh();

    const list = h("ol", { class: "steps" }, steps.map((s, i) => {
      const box = h("input", {
        type: "checkbox", id: `step-${s.id}`,
        onchange: (e) => {
          const p = book.plan(id);
          /* Keeps ticks on steps that are hidden for now. */
          p.steps = q.fix.steps.map((x) => x.id).filter((x) => (x === s.id ? e.target.checked : p.steps.includes(x)));
          item.classList.toggle("ticked", e.target.checked);
          book.save();
          refresh();
        },
      });
      box.checked = plan.steps.includes(s.id);
      const item = h("li", { class: `step${box.checked ? " ticked" : ""}` },
        h("label", { for: `step-${s.id}` }, box, h("span", { class: "step-n", "aria-hidden": "true" }, h("i", null, i + 1), icon("yes")), h("span", { class: "step-do" }, s.do)),
        h("div", { class: "step-body" }, stepBody(s, setup, true)));
      return item;
    }));

    const next = result.fixes.filter((f) => f.id !== id)[0];
    const banner = answer === "yes" && h("section", { class: "done-banner" },
      h("h2", null, celebrate ? "Done. That window is lit." : "This one is in place"),
      h("p", null, celebrate
        ? (celebrate.after > celebrate.before ? `Your score went from ${celebrate.before} to ${celebrate.after}.` : `Your score is ${celebrate.after}.`)
        : plan.doneOn ? `You finished it on ${report.longDate(plan.doneOn)}.` : "You can still use the guide to check the details."),
      h("div", { class: "tools" },
        next && h("a", { class: "button primary", href: `${book.base}/${next.id}` }, h("span", null, `Next: ${questionById.get(next.id).fix.title}`), icon("arrow")),
        h("a", { class: "button", href: book.base }, "Back to the report"),
        plan.doneOn && h("button", { type: "button", class: "button quiet", id: "undo", onclick: () => { book.reopenFix(id); App.screens.guide(book, id); App.focusHeading($("view-guide")); App.say("Not marked as done any more. Your ticks are kept."); } }, "Undo")));

    const calendar = h("button", {
      type: "button", class: "linklike", id: "add-date", hidden: !plan.due,
      onclick: () => root.CheckUI.download("cyber-fix.ics", "text/calendar;charset=utf-8",
        report.calendar({ items: [{ id, title: q.fix.title, time: q.fix.time, ...data.plan[id] }], stamp: `${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z` })),
    }, "Add this date to my calendar");
    const due = h("input", {
      type: "date", id: "due", value: plan.due,
      onchange: (e) => {
        const ok = storage.isDate(e.target.value);
        book.plan(id).due = ok ? e.target.value : "";
        calendar.hidden = !ok;
        book.save();
      },
    });
    const owner = h("input", { type: "text", id: "owner", maxlength: storage.LIMITS.owner, value: plan.owner, autocomplete: "off", placeholder: "Name or role", oninput: (e) => { book.plan(id).owner = e.target.value; book.save(); } });

    const official = guide.guidesFor(q.fix, setup);
    const aside = h("aside", { class: "beside", "aria-label": "About this fix" },
      h("section", { class: "own" }, h("h2", null, "Who and when"),
        h("label", { class: "field" }, h("span", null, "Who will do it"), owner),
        h("label", { class: "field" }, h("span", null, "Target date"), due), calendar,
        h("p", { class: "small" }, `Good person for it: ${q.fix.who[0].toLowerCase()}${q.fix.who.slice(1)}.`)),
      h("section", { class: "share" }, h("h2", null, "Hand it to someone"),
        h("p", { class: "small" }, "Send the whole guide by email or message."),
        h("div", { class: "tools" }, copyButton("copy-guide", "Copy guide", () => guide.asText(q, setup, App.address)),
          h("button", { type: "button", class: "button", id: "print-guide", onclick: () => App.print() }, icon("print"), h("span", null, "Print")))),
      official.length > 0 && h("section", null, h("h2", null, "Official guides"), h("ul", { class: "plain" }, official.map((g) => h("li", null, link(g))))));

    const others = gap ? [result.fixes[place - 1], result.fixes[place + 1]] : [];
    const step = (f, label, name) => (f ? h("a", { href: `${book.base}/${f.id}`, class: name }, h("small", null, label), h("span", null, questionById.get(f.id).fix.title)) : h("span"));

    $("view-guide").replaceChildren(...[
      h("section", { class: "guide-head night" }, h("div", { class: "wrap" },
        h("div", null,
          h("p", { class: "crumb" }, h("a", { href: book.base }, icon("back"), book.sample ? "Sample report" : "My report"), gap && h("span", null, `Fix ${place + 1} of ${result.fixes.length}`)),
          h("h1", { tabindex: "-1" }, q.fix.title),
          h("p", { class: "lead" }, q.fix.result),
          h("ul", { class: "facts" },
            h("li", null, pill(answer)),
            h("li", null, icon("clock"), q.fix.time), h("li", null, icon("money"), q.fix.cost),
            gap && h("li", null, icon("up"), `Worth ${gap.worth} ${gap.worth === 1 ? "point" : "points"}`))),
        h("div", { class: "guide-room" }, picture))),
      h("div", { class: "wrap guide" },
        h("div", { class: "main" },
          banner,
          answer === "unsure" && h("section", { class: "note" }, h("h2", null, "First, find out"), h("p", null, (q.finds && q.finds[setup.mail]) || q.find),
            !book.sample && h("p", null, h("a", { href: `#check/${id}` }, "Change my answer"))),
          gap && h("section", { class: "today" }, h("h2", null, "Start today"), h("p", null, q.fix.quick)),
          fitTo(book, q, redraw),
          h("section", { class: "do" }, h("div", { class: "do-head" }, h("h2", null, "Step by step"), status),
            guide.needsAdmin(q.fix, setup) && h("p", { class: "small needs" }, "Some of these pages open only for an administrator. If you are refused, ask whoever set up your email, or whoever pays the bill for it, to do those steps or to make you one."),
            list),
          h("section", { class: "proof" }, h("h2", null, "How to check it worked"), h("p", null, q.fix.check), gap && finish),
          h("section", { class: "watch" }, h("h2", null, "Watch out for"), h("ul", null, guide.watchFor(q.fix, setup).map((w) => h("li", null, w.text)))),
          h("section", { class: "reason" }, h("h2", null, "Why it matters"), h("p", null, q.why),
            !book.sample && answer !== "unsure" && h("p", null, `You answered: ${report.ANSWER[plan.was || answer].toLowerCase()}. `, h("a", { href: `#check/${id}` }, "Change my answer")))),
        aside),
      gap && result.fixes.length > 1 && h("nav", { class: "wrap turn", "aria-label": "Other fixes" }, step(others[0], "Previous fix", "prev"), step(others[1], "Next fix", "nextfix")),
      h("div", { class: "print-only wrap" }, App.guidePaper(book, q)),
    ].filter(Boolean));
  };

})(globalThis);
