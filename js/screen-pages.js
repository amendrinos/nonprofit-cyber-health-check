/* Home, templates, "Hacked right now?" and About. */
(function (root) {
  "use strict";

  const { App } = root;
  const { AREAS, QUESTIONS, SOURCES, SAMPLE, THREATS, REVIEWED } = root.CheckContent;
  const KIT = root.CheckKit;
  const INCIDENTS = root.CheckIncidents;
  const engine = root.CheckEngine;
  const report = root.CheckReport;
  const scene = root.CheckScene;
  const { h, icon, link, pane, trail, WORDS, download } = root.CheckUI;
  const { $, questionById, copyButton } = App;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- home ---------- */

  let lights = 0;

  function renderHome() {
    const lit = Object.fromEntries(QUESTIONS.map((q) => [q.id, "yes"]));
    const picture = scene.building(calm() ? lit : {});
    $("home-building").replaceChildren(picture);
    const caption = $("home-caption");
    const tell = (e) => {
      const w = e.target.closest("[data-window]");
      if (!w) return;
      const q = questionById.get(w.dataset.window);
      picture.querySelectorAll(".focus").forEach((x) => x.classList.remove("focus"));
      w.classList.add("focus");
      caption.replaceChildren(h("strong", null, q.name), ` ${q.why.split(". ")[0].replace(/\.$/, "")}.`);
    };
    picture.addEventListener("pointerover", tell);
    picture.addEventListener("click", tell);

    /* How it works, shown with the real thing. */
    const q = questionById.get("backups");
    const result = engine.assess(AREAS, QUESTIONS, SAMPLE.answers);
    const levels = engine.exposure(THREATS, SAMPLE.answers);
    const step = questionById.get("mfa-email").fix.steps.find((s) => s.id === "require");
    $("how-ask").replaceChildren(h("p", { class: "demo-ask" }, q.ask),
      ...["yes", "partly", "no"].map((a) => h("p", { class: `demo-option${a === "partly" ? " on" : ""}` }, h("i"), q.options[a])));
    $("how-see").replaceChildren(h("p", { class: "demo-score" }, h("strong", null, result.score), h("span", null, result.band.name)),
      ...levels.slice(0, 3).map((l, i) => h("p", { class: `demo-threat is-${l.level}` }, h("span", null, THREATS[i].name), h("b", null, l.level === "open" ? "Exposed" : l.level === "gaps" ? "Some gaps" : "Covered"))));
    $("how-fix").replaceChildren(h("p", { class: "demo-step" }, h("i", null, icon("yes")), "Give everyone a week’s notice"),
      h("p", { class: "demo-step now" }, h("i", null, "6"), step.do), trail(step.mail.google.path));

    $("home-checks").replaceChildren(...AREAS.map((a) => h("section", null,
      h("h3", null, a.name), h("p", null, a.about),
      h("ul", null, QUESTIONS.filter((x) => x.area === a.id).map((x) => h("li", null, h("a", { href: `#sample/${x.id}` }, x.name), x.essential && h("span", { class: "tag" }, "Essential")))))));
    $("home-incidents").replaceChildren(...INCIDENTS.map((x) => h("li", null, h("a", { href: `#incident/${x.id}` }, icon(x.icon), h("span", null, x.name)))));
  }

  /** Lights the windows one after another when the home page opens. */
  App.screens.home = () => {
    clearTimeout(lights);
    if (calm()) return;
    const picture = $("home-building").firstElementChild;
    const ids = QUESTIONS.map((q) => q.id);
    ids.forEach((id) => scene.setWindow(picture, id, null));
    const order = [5, 12, 1, 8, 14, 3, 6, 10, 0, 11, 4, 9, 2, 7, 13];
    let i = 0;
    const nextLight = () => {
      if (i >= order.length || App.route !== "home") return;
      scene.setWindow(picture, ids[order[i]], "yes");
      i += 1;
      lights = setTimeout(nextLight, 130);
    };
    lights = setTimeout(nextLight, 350);
  };

  /* ---------- templates ---------- */

  function docLine(raw, org) {
    const line = report.fill(raw, org);
    if (line.startsWith("# ")) return ["h3", h("h3", null, line.slice(2))];
    if (line.startsWith("- ")) return ["ul", h("li", null, line.slice(2).replaceAll("____", "__________"))];
    if (line.startsWith("[ ] ")) return ["boxes", h("li", null, line.slice(4))];
    const blank = line.match(/^(.*: \$?)____$/);
    if (blank) return ["blank", h("p", { class: "blank" }, h("span", null, blank[1]), h("i"))];
    return ["p", h("p", null, line)];
  }

  function docBody(doc, org) {
    if (doc.sheet) {
      return [h("div", { class: "tablewrap", tabindex: "0", role: "region", "aria-label": doc.title }, h("table", null,
        h("thead", null, h("tr", null, doc.sheet[0].map((x) => h("th", { scope: "col" }, x)))),
        h("tbody", null, doc.sheet.slice(1).map((r) => h("tr", null, r.map((x, i) => h("td", { "data-label": doc.sheet[0][i] }, x)))))))];
    }
    const out = [];
    for (const raw of doc.body) {
      const [kind, node] = docLine(raw, org);
      const last = out[out.length - 1];
      if (kind === "ul" || kind === "boxes") {
        if (last && last.dataset.kind === kind) last.append(node);
        else {
          const list = h("ul", { class: kind }, node);
          list.dataset.kind = kind;
          out.push(list);
        }
      } else {
        node.dataset.kind = kind;
        out.push(node);
      }
    }
    return out;
  }

  /** A small picture of the page, with its headings, boxes, blanks or columns where they really are. */
  function thumbnail(k) {
    if (k.sheet) return h("span", { class: "sheet-page is-table", "aria-hidden": "true" }, Array.from({ length: 28 }, () => h("i")));
    return h("span", { class: "sheet-page", "aria-hidden": "true" }, h("i", { class: "top-line" }), k.body.slice(0, 11).map((l) => {
      const kind = l.startsWith("# ") ? "head" : l.startsWith("[ ] ") ? "box" : l.startsWith("- ") ? "dot" : l.endsWith("____") ? "line" : "";
      const line = h("i", { class: kind });
      line.style.setProperty("--w", Math.min(100, Math.max(28, l.length)));
      return line;
    }));
  }

  /** Text with the names of other emergencies turned into links. */
  const withLinks = (text) => text.split(/“([^”]+)”/).map((part, i) => {
    const other = i % 2 && INCIDENTS.find((x) => x.name === part);
    return other ? h("a", { href: `#incident/${other.id}` }, part) : i % 2 ? `“${part}”` : part;
  });

  App.screens.kit = (sub) => {
    const doc = KIT.find((k) => k.id === sub);
    if (!doc) {
      $("view-kit").replaceChildren(h("div", { class: "wrap page" },
        h("h1", { tabindex: "-1" }, "Templates"),
        h("p", { class: "lead" }, "The messages, rules and checklists the fixes ask for, already written. Copy one, fill in the brackets, and use it as your own."),
        h("ul", { class: "sheets" }, KIT.map((k) => h("li", null, h("a", { href: `#kit/${k.id}` },
          thumbnail(k),
          h("span", { class: "sheet-kind" }, k.kind), h("strong", null, k.title), h("span", { class: "sheet-use" }, k.use)))))));
      return;
    }
    const me = App.mine;
    const page = h("article", { class: `paper-doc${doc.sheet ? " wide" : ""}` });
    const drawDoc = () => page.replaceChildren(h("h2", null, doc.title), ...docBody(doc, me.data.org));
    drawDoc();
    const q = questionById.get(doc.fix);
    const org = h("input", { type: "text", id: "kit-org", maxlength: root.CheckStore.LIMITS.org, value: me.data.org, autocomplete: "organization", placeholder: "Your organization", oninput: (e) => { me.data.org = e.target.value; me.save(); drawDoc(); } });
    $("view-kit").replaceChildren(h("div", { class: "wrap page doc" },
      h("div", { class: "doc-side" },
        h("p", { class: "crumb" }, h("a", { href: "#kit" }, icon("back"), "All templates")),
        h("h1", { tabindex: "-1" }, doc.title),
        h("p", null, doc.use),
        doc.body && doc.body.some((l) => l.includes("{org}")) && h("label", { class: "field" }, h("span", null, "Organization name"), org),
        h("div", { class: "tools" },
          doc.sheet
            ? h("button", { type: "button", class: "button primary", id: "get-sheet", onclick: (e) => { download(`${doc.id}.csv`, "text/csv;charset=utf-8", report.csv(doc.sheet)); App.flash(e.currentTarget, "Downloaded"); } }, icon("sheet"), h("span", null, "Download spreadsheet"))
            : copyButton("copy-doc", "Copy text", () => report.kitText(doc, me.data.org), "primary"),
          h("button", { type: "button", class: "button", id: "print-doc", onclick: () => App.print() }, icon("print"), h("span", null, "Print"))),
        h("p", { class: "small" }, "Part of the fix ", h("a", { href: `${me.data.finished ? "#report" : "#sample"}/${q.id}` }, q.fix.title), ".")),
      page));
  };

  /* ---------- hacked right now ---------- */

  App.screens.incident = (sub) => {
    const x = INCIDENTS.find((i) => i.id === sub);
    const choices = h("ul", { class: "situations" }, INCIDENTS.map((i) => h("li", null,
      h("a", { href: `#incident/${i.id}`, "aria-current": i === x ? "page" : null }, icon(i.icon), h("span", null, x ? i.short : i.name)))));
    if (!x) {
      $("view-incident").replaceChildren(
        h("section", { class: "alarm" }, h("div", { class: "wrap" },
          h("h1", { tabindex: "-1" }, "Hacked right now?"),
          h("p", { class: "lead" }, "Choose what happened. You will get the first thing to do, then the rest in order."), choices)),
        h("section", { class: "wrap band calm" },
          h("div", null, h("h2", null, "Whatever happened"), h("ul", null,
            h("li", null, "Call people. Do not use email if someone may be reading it."),
            h("li", null, "Do not delete or wipe anything. It may be evidence."),
            h("li", null, "Write down what you see, with times. Take photos of screens."),
            h("li", null, "Do not blame whoever reported it. You need them to keep talking."))),
          h("div", null, h("h2", null, "People who can help, day or night"), h("ul", { class: "plain" },
            h("li", null, h("a", { href: "tel:+18447292472" }, "CISA: 1-844-729-2472")),
            h("li", null, link({ name: "FBI: report at ic3.gov", url: "https://www.ic3.gov/" })),
            h("li", null, "Your bank’s fraud line: on the back of your card"),
            h("li", null, "In danger, or a crime happening now: 911")))));
      return;
    }
    $("view-incident").replaceChildren(
      h("section", { class: "alarm one" }, h("div", { class: "wrap" },
        h("p", { class: "crumb" }, h("a", { href: "#incident" }, icon("back"), "All situations")),
        h("h1", { tabindex: "-1" }, x.name),
        h("p", { class: "first" }, h("strong", null, "Do this first"), x.first))),
      h("div", { class: "wrap band incident" },
        h("ol", { class: "steps" }, x.steps.map((s, i) => {
          const box = h("input", { type: "checkbox", id: `do-${i}`, onchange: (e) => e.target.closest(".step").classList.toggle("ticked", e.target.checked) });
          return h("li", { class: "step" },
            h("label", { for: `do-${i}` }, box, h("span", { class: "step-n", "aria-hidden": "true" }, h("i", null, i + 1), icon("yes")), h("span", { class: "step-do" }, s.do)),
            h("div", { class: "step-body" }, h("p", null, withLinks(s.text)),
              s.phone && h("p", null, h("a", { class: "button", href: `tel:${s.phone.number}` }, s.phone.name)),
              s.links && h("ul", { class: "plain" }, s.links.map((l) => h("li", null, link(l))))));
        })),
        h("aside", { class: "beside" },
          h("section", null, h("h2", null, "Something else happened?"), choices),
          h("section", null, h("div", { class: "tools" }, h("button", { type: "button", class: "button", id: "print-incident", onclick: () => App.print() }, icon("print"), h("span", null, "Print these steps")))),
          h("section", null, h("p", { class: "small" }, "General information, not legal advice. The ticks here are not saved.")))));
  };

  /* ---------- about ---------- */

  function renderAbout() {
    $("reviewed").textContent = report.longDate(REVIEWED);
    const bands = engine.BANDS;
    document.querySelector("#bands-table tbody").replaceChildren(...bands.map((b, i) =>
      h("tr", null, h("td", null, b.name), h("td", null, `${b.min} to ${i === 0 ? 100 : bands[i - 1].min - 1}`))));
    $("about-legend").replaceChildren(...engine.VALUES.map((a) => h("li", null, pane(a), WORDS[a])));
    $("about-questions").replaceChildren(...AREAS.map((a) => h("section", null, h("h3", null, a.name),
      h("ul", { class: "sources" }, QUESTIONS.filter((q) => q.area === a.id).map((q) => h("li", null,
        h("div", null, h("strong", null, q.name), q.essential && [" ", h("span", { class: "tag" }, "Essential")], h("span", { class: "pts" }, `${q.points} points`)),
        h("p", null, q.goal ? `CISA performance goal: ${q.goal}.` : "No matching CISA performance goal.", q.csf && ` NIST CSF 2.0: ${q.csf}.`),
        h("ul", null, q.sources.map((s) => h("li", null, link({ url: SOURCES[s].url, name: SOURCES[s].short || SOURCES[s].name }))))))))));
  }

  App.setup = () => {
    renderHome();
    renderAbout();
  };
})(globalThis);
