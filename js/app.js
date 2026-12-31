/* Navigation. The address decides the screen: #screen or #screen/item. */
(function (root) {
  "use strict";

  const { App } = root;
  const { QUESTIONS } = root.CheckContent;
  const engine = root.CheckEngine;
  const storage = root.CheckStore;
  const { $, mine, sample } = App;

  const VIEWS = { home: "home", check: "check", report: "report", sample: "report", kit: "kit", about: "about", incident: "incident" };
  App.address = location.origin + location.pathname;
  App.route = null;
  let shownHash = null;

  App.focusHeading = (view) => {
    window.scrollTo(0, 0);
    const heading = view.querySelector("h1");
    if (!heading) return;
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  };

  function read() {
    const [name, sub = ""] = location.hash.slice(1).split("/");
    const route = Object.prototype.hasOwnProperty.call(VIEWS, name) ? name : "home";
    if (route === "report" && !mine.data.finished) {
      history.replaceState(null, "", "#check");
      return { route: "check", sub: "" };
    }
    return { route, sub };
  }

  /** Draws the current address. Quiet means another tab changed something: keep the reader's place. */
  function show(quiet = false) {
    const { route, sub } = read();
    const isFix = (route === "report" || route === "sample") && App.questionById.has(sub);
    App.route = route;

    if (route === "check") App.screens.check(sub, quiet);
    if (route === "report" || route === "sample") App.screens[isFix ? "guide" : "report"](route === "sample" ? sample : mine, sub);
    if (route === "kit") App.screens.kit(sub);
    if (route === "incident") App.screens.incident(sub);
    if (route === "home" && !quiet) App.screens.home();

    const view = $(`view-${isFix ? "guide" : VIEWS[route]}`);
    document.querySelectorAll(".view").forEach((v) => { v.hidden = v !== view; });
    document.body.dataset.route = route;
    const heading = view.querySelector("h1");
    const title = route === "home" ? "" : route === "check" ? "Questions" : heading ? heading.textContent : "";
    document.title = title ? `${title} | Nonprofit Cyber Health Check` : "Nonprofit Cyber Health Check";

    const { finished, answers } = mine.data;
    const started = engine.answered(QUESTIONS, answers) > 0;
    document.querySelectorAll("[data-start]").forEach((a) => {
      a.textContent = finished ? "Open my report" : started ? "Continue the check" : "Start the check";
      a.setAttribute("href", finished ? "#report" : "#check");
    });
    document.querySelectorAll(".top nav a").forEach((a) => {
      if (a.getAttribute("href") === `#${route}`) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    $("menu").open = false;
    if (shownHash !== null && !quiet) App.focusHeading(view);
    shownHash = location.hash;
  }

  /* Another tab changed the saved answers: use the newest copy. */
  window.addEventListener("storage", (e) => {
    if (e.key !== storage.KEY && e.key !== null) return;
    mine.reload();
    if (App.route === "sample") return;
    const active = document.activeElement && document.activeElement.id;
    const top = window.scrollY;
    show(true);
    if (active && $(active)) $(active).focus({ preventScroll: true });
    window.scrollTo(0, top);
  });

  /* The address holds the screen, so the skip link moves focus without changing it. */
  document.querySelector(".skip").addEventListener("click", (e) => {
    e.preventDefault();
    $("main").focus();
  });
  document.addEventListener("click", (e) => { if (!e.target.closest("#menu summary")) $("menu").open = false; });
  $("menu").addEventListener("focusout", (e) => { if (e.relatedTarget && !$("menu").contains(e.relatedTarget)) $("menu").open = false; });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !$("menu").open) return;
    $("menu").open = false;
    $("menu").querySelector("summary").focus();
  });

  App.setup();
  window.addEventListener("hashchange", () => show());
  show();
})(globalThis);
