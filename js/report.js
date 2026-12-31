/*
 * What people take away as a file or as text: a summary to paste into an email,
 * the action plan as a spreadsheet, dates for a calendar, and the templates.
 * Pure functions.
 */
(function (root) {
  "use strict";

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

  /** The sentence under the rating. */
  function verdict(result) {
    if (!result.manyUnsure) return result.band.line;
    return `You were not sure about ${result.unsure.length} questions, so the real picture may be better than this. Find those out first.`;
  }

  /** Why the rating is lower than the score suggests, or an empty string. */
  function heldReason(result, questions) {
    const { held, heldBy, heldFor, name, wouldBe } = result.band;
    if (!held) return "";
    const names = list(questions.filter((q) => heldBy.includes(q.id)).map((q) => q.name.toLowerCase()));
    const one = heldBy.length === 1;
    const what = `${one ? "one essential is" : `${heldBy.length} essentials are`} ${heldFor === "missing" ? "missing" : "only partly in place"}`;
    return `A score of ${result.score} would normally be ${wouldBe}. The rating is held at ${name} because ${what}: ${names}.`;
  }

  /** The “Not sure” questions, ready to send to whoever would know. */
  function unknowns(result, questions) {
    const open = questions.filter((q) => result.unsure.includes(q.id));
    return ["Hi, I am checking our cybersecurity basics and need your help with these questions:", "",
      ...open.map((q, i) => `${i + 1}. ${q.ask}\n   How to check: ${q.find}`), "", "Thank you!"].join("\n");
  }

  function summary({ org, date, result, questions, plan = {} }) {
    const byId = new Map(questions.map((q) => [q.id, q]));
    const lines = [
      `Cyber health report${org ? ` for ${org}` : ""}, ${longDate(date)}`,
      "",
      `Score: ${result.score} out of 100. Rating: ${result.band.name}.`,
      verdict(result),
      ...(result.band.held ? [heldReason(result, questions)] : []),
      "",
      ...result.areas.map((a) => `${a.name}: ${a.possible ? `${a.percent}%` : "does not apply"}`),
    ];
    if (result.fixes.length) {
      const top = result.fixes.slice(0, 3);
      lines.push("", top.length === 1 ? "Fix this first:" : "Fix these first:");
      top.forEach((f, i) => {
        const q = byId.get(f.id);
        const p = plan[f.id] || {};
        const who = [p.owner && `Who: ${p.owner}`, p.due && `Due: ${longDate(p.due)}`].filter(Boolean).join(". ");
        lines.push(`${i + 1}. ${q.fix.title} (${q.fix.time}).${who ? ` ${who}.` : ""}`);
      });
      lines.push("", `With ${top.length === 1 ? "that" : "those"} done, the score would be ${result.scoreAfterTop}.`);
      if (result.fixes.length > 3) {
        const more = result.fixes.length - 3;
        lines.push(`${more} more ${more === 1 ? "fix is" : "fixes are"} in the full report.`);
      }
    }
    lines.push("", "This is a self-assessment, not an audit or professional advice. It lists our weak spots, so please share it only with people who help run or protect the organization.");
    return lines.join("\n");
  }

  /** Quotes a cell, and stops spreadsheet apps from running text as a formula. */
  function cell(value) {
    let s = String(value);
    if (/^[\s]*[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  }

  const csv = (rows) => `\ufeff${rows.map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;

  /** steps(q) gives the steps that apply, and ticked(q) how many are finished. */
  function planCsv({ result, questions, plan = {}, steps, ticked }) {
    const byId = new Map(questions.map((q) => [q.id, q]));
    const rows = [["Priority", "Fix", "Today", "Points to gain", "Time", "Cost", "Suggested person", "Who will do it", "Target date", "Status", "Steps"]];
    result.fixes.forEach((f, i) => {
      const q = byId.get(f.id);
      const p = plan[f.id] || {};
      rows.push([
        i + 1, q.fix.title, ANSWER[f.answer], f.worth, q.fix.time, q.fix.cost, q.fix.who,
        p.owner || "", p.due || "", ticked(q) ? `${ticked(q)} of ${steps(q).length} steps done` : "Not started",
        steps(q).map((s, n) => `${n + 1}. ${s.do}`).join("\n"),
      ]);
    });
    return csv(rows);
  }

  /** A calendar line may hold 75 bytes, so longer ones are folded. */
  function fold(line) {
    const out = [];
    let part = "";
    let size = 0;
    for (const ch of line) {
      const n = new TextEncoder().encode(ch).length;
      if (size + n > 74) {
        out.push(part);
        part = " ";
        size = 1;
      }
      part += ch;
      size += n;
    }
    return [...out, part].join("\r\n");
  }

  /** One all-day entry for each fix that has a target date. */
  function calendar({ items, stamp }) {
    const safe = (s) => s.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");
    const day = (iso) => iso.replace(/-/g, "");
    const after = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Nonprofit Cyber Health Check//EN",
      ...items.flatMap((x) => ["BEGIN:VEVENT", `UID:${x.id}@nonprofit-cyber-health-check`, `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${day(x.due)}`, `DTEND;VALUE=DATE:${day(after(x.due))}`,
        `SUMMARY:${safe(`Finish: ${x.title}`)}`, `DESCRIPTION:${safe(`${x.owner ? `Who: ${x.owner}\n` : ""}Allow: ${x.time}`)}`, "END:VEVENT"]),
      "END:VCALENDAR", ""].map(fold).join("\r\n");
  }

  const fill = (line, org) => {
    const name = org.trim() || "our organization";
    return line.startsWith("{org}") ? name[0].toUpperCase() + name.slice(1) + line.slice(5).replaceAll("{org}", () => name) : line.replaceAll("{org}", () => name);
  };

  /** A template as text that pastes cleanly into an email or a document. */
  function kitText(doc, org) {
    const out = [];
    let before = "";
    for (const raw of doc.body) {
      const line = fill(raw, org);
      const kind = line.startsWith("# ") ? "head" : line.startsWith("- ") ? "item" : line.startsWith("[ ] ") ? "box" : /: \$?____$/.test(line) ? "blank" : "text";
      if (out.length && !(kind === before && kind !== "text" && kind !== "head") && before !== "head") out.push("");
      out.push(kind === "head" ? line.slice(2).toUpperCase() : kind === "item" ? `• ${line.slice(2)}` : kind === "box" ? `☐ ${line.slice(4)}` : line.replaceAll("____", "______________"));
      before = kind;
    }
    return out.join("\n");
  }

  const api = { fill, kitText, calendar, csv, ANSWER, longDate, list, verdict, heldReason, unknowns, summary, planCsv, cell };
  root.CheckReport = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
