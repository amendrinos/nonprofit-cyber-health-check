/* The questions, with the building lighting up beside them. */
(function (root) {
  "use strict";

  const { App } = root;
  const { AREAS, QUESTIONS, MAIL, DEVICES } = root.CheckContent;
  const engine = root.CheckEngine;
  const scene = root.CheckScene;
  const { h, icon, pane, WORDS } = root.CheckUI;
  const { $, areaOf, mine } = App;

  let current = 0;
  let asking = "question";
  let picture = null;
  let floor = null;
  let pointerAt = 0;
  let timer = 0;

  const answers = () => mine.data.answers;
  const firstOpen = () => QUESTIONS.findIndex((q) => !answers()[q.id]);
  const complete = () => engine.isComplete(QUESTIONS, answers());

  function choiceGroup(type, name, items, chosen, onchange) {
    return h("div", { class: `options${type === "checkbox" ? " chips" : ""}` }, items.map((x) => {
      const input = h("input", { type, name, id: `${name}-${x.id}`, value: x.id, onchange });
      input.checked = chosen.includes(x.id);
      return h("label", { class: "option" }, input, h("span", null, h("b", null, x.name), x.hint && h("small", null, x.hint)));
    }));
  }

  /** What people use, so that the steps later on match. */
  function setupForm() {
    const setup = mine.data.setup;
    return h("form", { class: "ask", novalidate: true, onsubmit: (e) => { e.preventDefault(); setup.asked = true; mine.save(); go(current); } },
      h("p", { class: "where" }, h("span", null, "Before you start")),
      h("h1", { tabindex: "-1" }, "What does your team use?"),
      h("p", { class: "hint" }, "Your instructions will show the exact places to click. You can skip this and choose later."),
      h("fieldset", null, h("legend", null, "Work email"),
        h("p", { class: "small" }, "Look at the page where you read it. Does it say Gmail or Outlook?"),
        choiceGroup("radio", "mail", MAIL, [setup.mail], (e) => { setup.mail = e.target.value; mine.save(); })),
      h("fieldset", null, h("legend", null, "Computers"),
        choiceGroup("checkbox", "device", DEVICES, setup.devices, () => {
          setup.devices = DEVICES.map((d) => d.id).filter((id) => $(`device-${id}`).checked);
          mine.save();
        })),
      h("div", { class: "move" },
        h("a", { class: "button quiet", href: "#home" }, icon("back"), "Leave"),
        h("button", { type: "submit", class: "button primary big" }, "Go to question 1", icon("arrow"))));
  }

  function questionForm() {
    const q = QUESTIONS[current];
    const answer = answers()[q.id];
    const last = current === QUESTIONS.length - 1;
    const finishing = last && [-1, current].includes(firstOpen());
    const editing = Boolean(mine.data.finished);
    const find = (q.finds && q.finds[mine.data.setup.mail]) || q.find;
    const options = [
      ["yes", q.options.yes], ["partly", q.options.partly], ["no", q.options.no],
      ["unsure", "Not sure"], ...(q.options.na ? [["na", q.options.na]] : []),
    ];
    const error = h("p", { class: "error", id: "q-error", hidden: true }, "Choose an answer to continue. If you do not know, choose “Not sure”.");
    const finder = h("p", { class: "finder", id: "q-finder", role: "status" }, answer === "unsure" && `That is fine. To find out later: ${find}`);

    /* The box above says the same once "Not sure" is chosen. */
    const howTo = h("section", { hidden: answer === "unsure" }, h("h2", null, "How to find out"), h("p", null, find));

    const choose = (value) => {
      mine.answer(q.id, value);
      error.hidden = true;
      finder.textContent = value === "unsure" ? `That is fine. To find out later: ${find}` : "";
      $("view-check").querySelector("fieldset").setAttribute("aria-describedby", "q-hint");
      howTo.hidden = value === "unsure";
      for (const x of [picture, floor]) scene.setWindow(x, q.id, value);
      drawStrip();
      drawCount();
    };

    return h("form", { class: "ask", novalidate: true, onsubmit: next },
      h("p", { class: "where" }, h("span", null, `Question ${current + 1} of ${QUESTIONS.length}`), h("span", null, areaOf(q).name)),
      h("fieldset", { "aria-describedby": "q-hint" },
        h("legend", null, h("h1", { tabindex: "-1" }, q.ask)),
        h("p", { class: "hint", id: "q-hint" }, q.hint),
        h("div", { class: "options" }, options.map(([value, label]) => {
          const input = h("input", {
            type: "radio", name: "answer", id: `a-${value}`, value, onchange: () => choose(value),
            /* A tap or click moves on by itself. The keyboard uses Next, because arrow keys change the answer. */
            onclick: () => {
              clearTimeout(timer);
              const tapped = Date.now() - pointerAt < 1200;
              pointerAt = 0;
              if (!tapped || editing || value === "unsure") return;
              const from = current;
              timer = setTimeout(() => { if (App.route === "check" && current === from && asking === "question") next(); }, 520);
            },
          });
          input.checked = answer === value;
          return h("label", { class: `option is-${value}`, onpointerdown: () => { pointerAt = Date.now(); } }, input, h("span", null, label));
        })),
        finder, error),
      h("div", { class: "move" },
        h("button", { type: "button", class: "button quiet", onclick: back }, icon("back"), "Back"),
        complete() && !last && h("button", { type: "button", class: "button", id: "to-report", onclick: finish }, "See my report"),
        h("button", { type: "submit", class: "button primary big" }, finishing ? "See my report" : "Next", icon("arrow"))),
      h("div", { class: "context" },
        h("section", null, h("h2", null, "Why it matters"), h("p", null, q.why)),
        howTo));
  }

  function stripItems() {
    const reach = firstOpen();
    return AREAS.map((a) => h("div", null, h("span", { class: "strip-name" }, a.name), h("ol", null, QUESTIONS.map((item, i) => {
      if (item.area !== a.id) return null;
      const given = answers()[item.id];
      const label = `${item.name}: ${given ? WORDS[given] : "not answered"}`;
      const open = given || i === current || i === reach;
      return h("li", null, h("button", {
        type: "button", title: item.name, disabled: !open, "aria-current": asking === "question" && i === current ? "step" : null, onclick: () => go(i),
      }, pane(given), h("span", { class: "sr" }, label)));
    }))));
  }

  function drawStrip() {
    const strip = $("view-check").querySelector(".strip");
    const focus = document.activeElement;
    if (strip && !strip.contains(focus)) strip.replaceChildren(...stripItems());
  }

  function drawCount() {
    const done = engine.answered(QUESTIONS, answers());
    const lit = QUESTIONS.filter((q) => answers()[q.id] === "yes").length;
    $("view-check").querySelector(".count").replaceChildren(
      h("strong", null, `${done} of ${QUESTIONS.length} answered`),
      h("span", null, done === 0 ? "Each window is one protection. It lights up when you have it." : `${lit} ${lit === 1 ? "window is" : "windows are"} fully lit.`));
  }

  function draw(focus) {
    clearTimeout(timer);
    const id = asking === "question" ? QUESTIONS[current].id : null;
    picture = scene.building(answers(), { focus: id });
    /* On a phone the whole building does not fit beside the question, so the floor stands in for it. */
    floor = id && scene.building(answers(), { focus: id, only: id });
    $("view-check").replaceChildren(
      h("nav", { class: "strip", "aria-label": "Questions" }, stripItems()),
      ...(floor ? [h("div", { class: "floor" }, floor)] : []),
      h("div", { class: `quiz is-${asking}` },
        h("div", { class: "side" }, h("p", { class: "count" }), h("div", { class: "stage" }, picture)),
        asking === "setup" ? setupForm() : questionForm()));
    drawCount();
    if (focus) App.focusHeading($("view-check"));
  }

  function go(index) {
    current = index;
    asking = "question";
    keepAddress(QUESTIONS[index].id);
    draw(true);
  }

  /* The address follows along, so a reload or a second tab does not lose the place. */
  const keepAddress = (sub) => history.replaceState(null, "", `#check/${sub}`);

  function next(event) {
    if (event) event.preventDefault();
    const q = QUESTIONS[current];
    if (!answers()[q.id]) {
      const error = $("q-error");
      error.hidden = false;
      $("a-yes").focus();
      $("view-check").querySelector("fieldset").setAttribute("aria-describedby", "q-hint q-error");
      App.say(error.textContent);
      return;
    }
    if (current < QUESTIONS.length - 1) go(current + 1);
    else if (complete()) finish();
    else go(firstOpen());
  }

  function back() {
    if (current > 0) {
      go(current - 1);
      return;
    }
    asking = "setup";
    keepAddress("setup");
    draw(true);
  }

  function finish() {
    /* Later changes are recorded as they are made, so looking again does not re-date the report. */
    if (!mine.data.finished) mine.record();
    location.hash = "#report";
  }

  /** sub is a question to open, "setup", or empty to carry on where they left off. */
  App.screens.check = (sub, quiet) => {
    const wanted = QUESTIONS.findIndex((q) => q.id === sub);
    if (wanted >= 0) {
      current = wanted;
      asking = "question";
    } else if (!quiet) {
      current = Math.max(firstOpen(), 0);
      asking = sub === "setup" || (!mine.data.setup.asked && engine.answered(QUESTIONS, answers()) === 0) ? "setup" : "question";
    }
    draw(false);
  };
})(globalThis);
