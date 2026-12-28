/*
 * The two things people take away as text: a summary to paste into an email,
 * and the action plan as a spreadsheet. Pure functions.
 */
(function (root) {
  "use strict";

  const STATUS = { todo: "Not started", doing: "In progress", done: "Done" };
  const ANSWER = { yes: "In place", partly: "Partly in place", no: "Not in place", unsure: "Not sure", na: "Does not apply" };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function longDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return `${MONTHS[m - 1]} ${d}, ${y}`;
  }

  /** "a", "a and b", "a, b and c" */
  function list(items) {
    return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
  }

  function summary({ org, date, result, questions, plan = {} }) {
    const byId = new Map(questions.map((q) => [q.id, q]));
    const lines = [
      `Cyber health report${org ? ` for ${org}` : ""}, ${longDate(date)}`,
      "",
      `Score: ${result.score} out of 100. Rating: ${result.band.name}.`,
      result.band.line,
      "",
      ...result.areas.map((a) => `${a.name}: ${a.possible ? `${a.percent}%` : "does not apply"}`),
    ];
    if (result.fixes.length) {
      const top = result.fixes.slice(0, 3);
      lines.push("", top.length === 1 ? "Fix this first:" : "Fix these first:");
      top.forEach((f, i) => {
        const q = byId.get(f.id);
        const p = plan[f.id] || {};
        const who = [p.owner && `Owner: ${p.owner}`, p.due && `Due: ${longDate(p.due)}`].filter(Boolean).join(". ");
        lines.push(`${i + 1}. ${q.fix.title} (${q.fix.time}).${who ? ` ${who}.` : ""}`);
      });
      lines.push("", `With ${top.length === 1 ? "that" : "those"} done, the score would be ${result.scoreAfterTop}.`);
      if (result.fixes.length > 3) {
        const more = result.fixes.length - 3;
        lines.push(`${more} more ${more === 1 ? "fix is" : "fixes are"} in the full report.`);
      }
    }
    lines.push("", "This is a self-assessment, not an audit. It lists our weak spots, so please do not forward it outside the organization.");
    return lines.join("\n");
  }

  /** Quotes a cell, and stops spreadsheet apps from running text as a formula. */
  function cell(value) {
    let s = String(value);
    if (/^[\s]*[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  }

  function planCsv({ result, questions, plan = {} }) {
    const byId = new Map(questions.map((q) => [q.id, q]));
    const rows = [["Priority", "Fix", "Today", "Points to gain", "Time", "Cost", "Suggested person", "Owner", "Target date", "Status", "Steps"]];
    result.fixes.forEach((f, i) => {
      const q = byId.get(f.id);
      const p = plan[f.id] || {};
      rows.push([
        i + 1, q.fix.title, ANSWER[f.answer], f.gain, q.fix.time, q.fix.cost, q.fix.who,
        p.owner || "", p.due || "", STATUS[p.status] || STATUS.todo,
        q.fix.steps.map((s, n) => `${n + 1}. ${s}`).join("\n"),
      ]);
    });
    return `\ufeff${rows.map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;
  }

  const api = { STATUS, ANSWER, longDate, list, summary, planCsv, cell };
  root.CheckReport = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
