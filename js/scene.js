/*
 * The building. Fifteen windows, one for each check, one floor for each area.
 * A window is lit when the protection is in place, half lit when it is partly
 * there, and dark when it is missing. The five essentials are the wide ones.
 */
(function (root) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const MARKS = {
    yes: "M-4.2.4-1.2 3.4 4.4-3.2", partly: "M-4 0H4", no: "M-3.4-3.4 3.4 3.4M3.4-3.4-3.4 3.4",
    unsure: "M-2.5-1.9C-2.4-3.6-1.3-4.5 0-4.5c1.5 0 2.6.9 2.6 2.3C2.6-.3 0-.2 0 1.6M0 4.3v.1", na: "M-3 3 3-3",
  };

  /** el("rect", { x: 1 }, child, [more]) */
  function el(tag, props, ...children) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(props || {})) if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v);
    node.append(...children.flat(3).filter(Boolean));
    return node;
  }
  const rect = (x, y, w, h, c, more) => el("rect", { x, y, width: w, height: h, class: c, ...more });
  const path = (d, c, more) => el("path", { d, class: c, ...more });
  const circle = (cx, cy, r, c) => el("circle", { cx, cy, r, class: c });

  /* ---------- what is inside each room, drawn from the sill (y = 0) upwards ---------- */

  const person = (x, s = 1) => el("g", { transform: `translate(${x} 0) scale(${s})` },
    circle(0, -41, 6.5, "thing"), path("M-11 0v-20q0-11 11-11t11 11V0z", "thing"));
  const seated = (x) => el("g", { transform: `translate(${x} 0)` }, circle(0, -30, 6, "thing"), path("M-10 0v-10q0-11 10-11t10 11V0z", "thing"));
  const desk = (x, w) => path(`M${x} -14h${w}v3h-3V0h-3v-11h-${w - 12}V0h-3v-11h-3z`, "thing");
  const screen = (x, w = 22) => path(`M${x} -34h${w}v15h-${w / 2 - 2}v5h-4v-5h-${w / 2 - 2}z`, "thing");
  const laptop = (x) => path(`M${x} -27h18v11h4v2h-26v-2h4z`, "thing");
  const plant = (x) => path(`M${x - 5} 0l-2-11h14l-2 11zM${x} -11q-12-4-11-17 9 2 11 12 1-14 9-18 4 14-7 23z`, "thing");
  const lamp = (x, h) => path(`M${x} -${h}v14M${x - 10} -${h - 21}q1-8 10-8t10 8z`, "thing hung");
  const shelf = (x, w, rows) => el("g", null, Array.from({ length: rows }, (_, r) => [
    rect(x, -16 * (r + 1) + 13, w, 3, "thing"),
    Array.from({ length: Math.floor((w - 4) / 8) }, (_, i) => ((i * 7 + r * 5) % 6 ? rect(x + 3 + i * 8, -16 * (r + 1) + 13 - (8 + ((i * 5 + r * 3) % 4)), 6, 8 + ((i * 5 + r * 3) % 4), "thing") : null)),
  ]));
  const board = (x, w) => el("g", null, rect(x, -50, w, 28, "thing"), path(`M${x + 6} -42h${w - 18}M${x + 6} -35h${w - 26}M${x + 6} -28h${w - 14}`, "chalk"));

  const ROOMS = {
    "mfa-email": (w) => [desk(8, w - 34), seated(26), screen(44), plant(w - 14), lamp(w / 2, 62)],
    "mfa-other": (w) => [shelf(8, w - 16, 2), lamp(w / 2, 62)],
    passwords: (w) => [person(20), desk(38, w - 48), laptop(w - 40), lamp(w - 28, 62)],
    leavers: (w) => [path(`M${w / 2} -50V0M${w / 2 - 9} 0h18M${w / 2 - 11} -44l11 6 11-6`, "line"), path(`M${w / 2 - 17} -40q6-5 9 2l2 22h-13z`, "thing")],
    admin: (w) => [person(w / 2), lamp(w - 14, 62)],
    updates: (w) => [desk(10, 74), screen(20), screen(52), seated(108), desk(124, w - 138), screen(140), lamp(w / 2, 62)],
    devices: (w) => [desk(12, w - 50), laptop(28), laptop(66), plant(w - 18), lamp(w / 2 - 12, 62)],
    network: (w) => [shelf(10, w - 44, 1), path(`M${w - 26} -4h20v4h-20zM${w - 22} -4v-12M${w - 10} -4v-12`, "thing line"), lamp(w / 2, 62)],
    phishing: (w) => [board(16, 62), person(94), seated(124), seated(150), seated(w - 14), lamp(w - 50, 66)],
    payments: (w) => [desk(10, w - 58), seated(34), screen(54), person(w - 24), lamp(w / 2 - 14, 62)],
    dmarc: (w) => [plant(18), shelf(38, w - 50, 2)],
    backups: (w) => [shelf(8, w - 48, 3), person(w - 22)],
    data: (w) => [path(`M10 -44h${w - 20}V0H10z`, "thing"), path(`M${w / 2 - 6} -36h12M${w / 2 - 6} -22h12M${w / 2 - 6} -8h12`, "chalk")],
    owner: (w) => [person(w / 2, 1.08)],
    plan: (w) => [board(8, w - 16), plant(w - 16)],
  };

  /* ---------- the plan of the front ---------- */

  const X0 = 128, WIDE = 464, TOP = 126, FLOOR = 101, H = 66;
  const FLOORS = [
    [["mfa-email", 26], ["mfa-other", 16], ["passwords", 26], ["leavers", 16], ["admin", 16]],
    [["updates", 45], ["devices", 32], ["network", 23]],
    [["phishing", 45], ["payments", 32], ["dmarc", 23]],
    [["backups", 35], ["data", 16], ["door", 17], ["owner", 16], ["plan", 16]],
  ];
  const GAP = 13;

  function places() {
    const out = [];
    FLOORS.forEach((floor, f) => {
      const room = WIDE - 40 - GAP * (floor.length - 1);
      const total = floor.reduce((s, x) => s + x[1], 0);
      let x = X0 + 20;
      for (const [id, share] of floor) {
        const w = Math.round((room * share) / total);
        out.push({ id, f, x, y: TOP + f * FLOOR + 22, w });
        x += w + GAP;
      }
    });
    return out;
  }

  function windowAt({ id, x, y, w }, answer, uid, marks, h = H) {
    const panes = w > 150 ? 4 : w > 105 ? 3 : 2;
    const clip = `${uid}-${id}`;
    return el("g", { class: `win is-${answer || "open"}`, "data-window": id, transform: `translate(${x} ${y})` },
      el("clipPath", { id: clip }, rect(0, 0, w, h)),
      rect(-4, -4, w + 8, h + 8, "frame"),
      rect(0, 0, w, h, "glass"),
      el("g", { "clip-path": `url(#${clip})` },
        rect(0, 0, w, h, "light", { fill: `url(#${uid}-glow)` }),
        el("g", { class: "room", transform: `translate(0 ${h})` }, ROOMS[id](w)),
        rect(0, 0, w, h * 0.52, "blind"),
        path(Array.from({ length: 6 }, (_, i) => `M0 ${5 + i * 5.6}H${w}`).join(""), "slats"),
        path(`M${w * 0.62} 0 ${w * 0.8} 0 ${w * 0.52} ${h} ${w * 0.34} ${h}z`, "shine")),
      path(Array.from({ length: panes - 1 }, (_, i) => `M${((i + 1) * w) / panes} 0V${h}`).join(""), "mullion"),
      rect(-7, h + 4, w + 14, 5, "sill"),
      marks && answer && el("g", { class: "mark", transform: `translate(${w - 2} 2)` }, el("circle", { r: 10.5 }), path(MARKS[answer])),
      rect(-6, -6, w + 12, h + 16, "ring"),
      );
  }

  function tree(x, y, s) {
    return el("g", { transform: `translate(${x} ${y}) scale(${s})` },
      rect(-4, -40, 8, 40, "trunk"),
      path("M0-150c26 0 40 20 38 42 16 10 14 40-8 46-10 14-50 14-60 0-22-6-24-36-8-46-2-22 12-42 38-42z", "leaf"),
      path("M0-150c26 0 40 20 38 42 16 10 14 40-8 46-8 11-34 13-50 6 34-4 44-24 34-44 6-22-2-40-14-50z", "leaf-lit"));
  }

  let count = 0;

  /**
   * answers: { id: "yes" | "partly" | "no" | "unsure" | "na" }
   * options: marks (status badges), focus (one window to point at), only (show just the floor that holds this window)
   */
  function building(answers, { marks = false, focus = null, only = "", label = "" } = {}) {
    count += 1;
    const uid = `b${count}`;
    const spots = places();
    const base = TOP + FLOOR * 4 + 8;
    const right = X0 + WIDE;
    const door = spots.find((s) => s.id === "door");
    const svg = el("svg", { viewBox: only ? `${X0} ${TOP + spots.find((s) => s.id === only).f * FLOOR + 9} ${WIDE} 92` : "0 0 720 590", class: `building${marks ? " marked" : ""}${only ? " one-floor" : ""}`, role: label ? "img" : null, "aria-label": label || null, "aria-hidden": label ? null : "true" },
      el("defs", null,
        el("linearGradient", { id: `${uid}-glow`, x1: 0, y1: 0, x2: 0, y2: 1 }, el("stop", { offset: 0, class: "glow-a" }), el("stop", { offset: 1, class: "glow-b" })),
        el("linearGradient", { id: `${uid}-wall`, x1: 0, y1: 0, x2: 1, y2: 0 }, el("stop", { offset: 0, class: "wall-a" }), el("stop", { offset: 1, class: "wall-b" }))),
      el("g", { class: "town" },
        path(`M0 ${base}V430h34v-40h46v26h40v${base - 416}zM${right + 10} ${base}V400h30v-34l24-18 24 18v60h40v${base - 426}z`, "far"),
        tree(58, base, 1.02), tree(690, base, 1.2)),
      /* roof */
      path(`M${X0 + 52} ${TOP - 12}v-40h74v40z`, "wall-dark"), path(`M${X0 + 46} ${TOP - 52}h86v7h-86z`, "cap"),
      rect(X0 + 72, TOP - 38, 34, 26, "door-top"),
      path(`M${right - 150} ${TOP - 12}v-58M${right - 62} ${TOP - 12}v-58`, "post"),
      rect(right - 176, TOP - 74, 140, 40, "sign"),
      el("text", { x: right - 106, y: TOP - 48, class: "sign-text", "text-anchor": "middle" }, "COMMUNITY"),
      /* wall */
      rect(X0, TOP - 4, WIDE, base - TOP + 4, "wall", { fill: `url(#${uid}-wall)` }),
      path(Array.from({ length: 26 }, (_, i) => `M${X0} ${TOP + 12 + i * 16}H${right}`).join(""), "course"),
      rect(X0 - 8, TOP - 14, WIDE + 16, 14, "cap"),
      [1, 2, 3].map((f) => rect(X0, TOP + f * FLOOR + 4, WIDE, 5, "band-line")),
      /* door */
      el("g", { transform: `translate(${door.x} ${door.y - 2})` },
        rect(-5, -5, door.w + 10, base - door.y + 7, "frame"), rect(0, 0, door.w, base - door.y + 2, "door-glass"),
        path(`M${door.w / 2} 0V${base - door.y + 2}M${door.w / 2 - 6} 40v14M${door.w / 2 + 6} 40v14`, "mullion"),
        path(`M-16 -5h${door.w + 32}l-6 -12h-${door.w + 20}z`, "awning")),
      spots.filter((s) => s.id !== "door").map((s) => windowAt(s, answers[s.id], uid, marks)),
      /* street */
      rect(-1600, base, 3920, 320, "street"), rect(-1600, base, 3920, 5, "kerb"),
      el("g", null,
        path(`M${right + 40} ${base}V${base - 118}q0-12 14-12h10`, "post"), path(`M${right + 56} ${base - 134}h20l4 9h-28z`, "lamp-head"),
        path(`M${right + 54} ${base - 125}h24l34 125h-92z`, "beam"),
        path(`M70 ${base - 3}h56M76 ${base - 14}h44M80 ${base - 14}v14M116 ${base - 14}v14M76 ${base - 24}h44`, "bench")));
    if (focus) {
      const g = svg.querySelector(`[data-window="${focus}"]`);
      if (g) g.classList.add("focus");
    }
    return svg;
  }

  /** Changes one window without drawing the whole building again. */
  function setWindow(svg, id, answer) {
    const g = svg.querySelector(`[data-window="${id}"]`);
    if (!g) return;
    const focus = g.classList.contains("focus");
    g.setAttribute("class", `win is-${answer || "open"}${focus ? " focus" : ""}`);
    const mark = g.querySelector(".mark path");
    if (mark && answer) mark.setAttribute("d", MARKS[answer]);
  }

  /** One window on its own, for a guide. `light` runs from 0 to 1 as steps are finished. */
  function room(id, light) {
    count += 1;
    const uid = `r${count}`;
    const w = places().find((s) => s.id === id).w;
    const pad = 22;
    const svg = el("svg", { viewBox: `${-pad} ${-pad} ${w + pad * 2} ${H + pad * 2 + 4}`, class: "building room-only", "aria-hidden": "true" },
      el("defs", null, el("linearGradient", { id: `${uid}-glow`, x1: 0, y1: 0, x2: 0, y2: 1 }, el("stop", { offset: 0, class: "glow-a" }), el("stop", { offset: 1, class: "glow-b" }))),
      rect(-pad, -pad, w + pad * 2, H + pad * 2 + 4, "wall-flat"),
      path(Array.from({ length: 8 }, (_, i) => `M${-pad} ${-pad + 8 + i * 16}H${w + pad}`).join(""), "course"),
      windowAt({ id, x: 0, y: 0, w }, "no", uid, false));
    setLight(svg, light);
    return svg;
  }

  function setLight(svg, light) {
    svg.style.setProperty("--light", light);
    svg.classList.toggle("full", light >= 1);
  }

  root.CheckScene = { building, setWindow, room, setLight };
})(globalThis);
