/*
 * Fits a fix to the reader: which steps apply, which version of each step to
 * show, how far along it is, and the same guide as plain text. Pure functions.
 */
(function (root) {
  "use strict";

  const { MAIL, DEVICES, PHONES } = root.CheckContent || require("./content.js");
  const NAMES = Object.fromEntries([...MAIL, ...DEVICES, ...PHONES].map((x) => [x.id, x.name]));

  const devicesOf = (setup) => (setup.devices.length ? setup.devices : DEVICES.map((d) => d.id));

  /** Leaves out steps for devices nobody here uses. */
  function stepsFor(fix, setup) {
    return fix.steps.filter((s) => !s.only || s.only.some((d) => devicesOf(setup).includes(d)));
  }

  /** The versions of a step to show, each with a heading when there could be more than one. */
  function versionsFor(step, setup) {
    if (step.mail) {
      const own = step.mail[setup.mail] || step.mail.other;
      const name = step.mail[setup.mail] && setup.mail !== "other" ? NAMES[setup.mail] : "";
      return own ? [{ label: name, ...own }] : [];
    }
    if (step.on) {
      return [...devicesOf(setup), ...PHONES.map((p) => p.id)].filter((d) => step.on[d]).map((d) => ({ label: NAMES[d], ...step.on[d] }));
    }
    if (step.each) return step.each.map((x) => ({ label: x.name, ...x }));
    return [];
  }

  /** Whether a fix reads differently for each email system. */
  const usesMail = (fix) => fix.steps.some((s) => s.mail);
  const usesDevices = (fix) => fix.steps.some((s) => s.on);

  const fits = (item, setup) => (!item.on || item.on.includes(setup.mail)) && (!item.device || item.device.some((d) => devicesOf(setup).includes(d)));
  const watchFor = (fix, setup) => fix.watch.filter((w) => fits(w, setup));
  function guidesFor(fix, setup) {
    const own = fix.guides.filter((g) => fits(g, setup));
    /* With no email system chosen, offer every guide rather than none. */
    return setup.mail && setup.mail !== "other" ? own : fix.guides.filter((g) => g.on || fits(g, setup));
  }

  /** Whether any step needs the email system's administrator pages. */
  const needsAdmin = (fix, setup) => ["google", "microsoft"].includes(setup.mail) && fix.steps.some((s) => s.mail && s.mail[setup.mail] && s.mail[setup.mail].link && s.mail[setup.mail].path);

  function progress(fix, setup, plan) {
    const steps = stepsFor(fix, setup);
    const ticked = steps.filter((s) => plan && plan.steps.includes(s.id)).length;
    return { ticked, total: steps.length, share: steps.length ? ticked / steps.length : 0 };
  }

  /** The whole guide as text, to paste into an email to whoever will do it. */
  function asText(q, setup, address) {
    const fix = q.fix;
    const out = [fix.title, "", `What you get: ${fix.result}`, `Time: ${fix.time}. Cost: ${fix.cost}.`, "", `Start today: ${fix.quick}`, "", "Steps:"];
    stepsFor(fix, setup).forEach((s, i) => {
      out.push("", `${i + 1}. ${s.do}`, `   ${s.text}`);
      if (s.copy) out.push(`   ${s.copy}`);
      for (const v of versionsFor(s, setup)) {
        const line = [v.path && v.path.join(" > "), v.text, v.copy, v.link && v.link.url].filter(Boolean);
        out.push(`   ${v.label ? `${v.label}: ` : ""}${line.join(". ").replace(/([.:])\. /g, "$1 ")}`);
      }
    });
    out.push("", `How to check it worked: ${fix.check}`, "", "Watch out for:", ...watchFor(fix, setup).map((w) => `- ${w.text}`));
    const guides = guidesFor(fix, setup);
    if (guides.length) out.push("", "Official guides:", ...guides.map((g) => `- ${g.name}: ${g.url}`));
    out.push("", `From the Nonprofit Cyber Health Check: ${address}`);
    return out.join("\n");
  }

  const api = { needsAdmin, stepsFor, versionsFor, usesMail, usesDevices, watchFor, guidesFor, progress, asText };
  root.CheckGuide = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
