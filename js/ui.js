/* Small helpers for building the page. Text always goes in as text, never as HTML. */
(function (root) {
  "use strict";

  /** h("p", { class: "x", onclick: fn }, "text", child, [more]) */
  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value === false || value === null || value === undefined) continue;
      if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
      else if (key === "value") el.value = value;
      else el.setAttribute(key, value === true ? "" : value);
    }
    el.append(...children.flat(3).filter((c) => c !== null && c !== undefined && c !== false));
    return el;
  }

  function icon(name) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(ns, "use");
    use.setAttribute("href", `#i-${name}`);
    svg.append(use);
    return svg;
  }

  /** An outside link. The last word and the icon stay on one line. */
  function link(item) {
    const words = item.name.split(" ");
    const last = words.pop();
    return h("a", { href: item.url, target: "_blank", rel: "noopener noreferrer" },
      words.length > 0 && `${words.join(" ")} `, h("span", { class: "together" }, last, icon("out")), h("span", { class: "sr" }, " (opens in a new tab)"));
  }

  /** The 0 to 100 line, with a pin at the score and an open pin at what comes next. */
  function scale(result, bands) {
    const ordered = [...bands].reverse();
    const next = result.scoreAfterTop > result.score ? result.scoreAfterTop : null;
    const el = h("div", { class: "scale", role: "img", "aria-label": `${result.score} on a scale of 0 to 100${next ? `, rising to ${next} after the first fixes` : ""}` },
      h("div", { class: "line" },
        next && h("span", { class: "reach" }),
        next && h("span", { class: "pin next" }),
        h("span", { class: "pin" })),
      h("div", { class: "ticks" }, ordered.map((b) => h("span", { class: "tick" }, b.name))));
    el.style.setProperty("--score", result.score);
    if (next) el.style.setProperty("--next", next);
    el.querySelectorAll(".tick").forEach((t, i) => {
      t.style.flexGrow = (ordered[i + 1] ? ordered[i + 1].min : 100) - ordered[i].min;
    });
    return el;
  }

  /** One row per area. Each block is a question, as wide as the points it carries. */
  function areaRows(result, questions, words) {
    return h("ul", { class: "areas" }, result.areas.map((area) => {
      const own = questions.filter((q) => q.area === area.id);
      return h("li", null,
        h("span", { class: "area-name" }, area.name),
        h("span", { class: "area-score" }, area.possible ? `${area.percent}%` : "n/a"),
        h("span", { class: "blocks" }, own.map((q) => {
          const a = result.answers[q.id];
          const block = h("span", { class: `block is-${a}`, title: `${q.name}: ${words[a]}` }, icon(a), h("span", { class: "sr" }, `${q.name}: ${words[a]}. `));
          block.style.flexGrow = q.points;
          return block;
        })));
    }));
  }

  function legend(words, used) {
    return h("ul", { class: "legend", "aria-hidden": "true" },
      used.map((a) => h("li", null, h("span", { class: `block is-${a}` }, icon(a)), words[a])));
  }

  function download(name, type, content) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = h("a", { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  /** Copies text, with a fallback for browsers that block the clipboard. */
  async function copy(content) {
    try {
      await navigator.clipboard.writeText(content);
      return true;
    } catch {
      const box = h("textarea", { class: "sr", readonly: true, "aria-hidden": "true", tabindex: "-1" });
      box.value = content;
      const before = document.activeElement;
      document.body.append(box);
      box.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch { /* reported below */ }
      box.remove();
      if (before) before.focus();
      return ok;
    }
  }

  root.CheckUI = { h, icon, link, scale, areaRows, legend, download, copy };
})(globalThis);
