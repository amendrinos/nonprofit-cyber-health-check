/*
 * Scoring and ranking. Pure functions: no page, no storage, no clock.
 * The rules are described for readers in docs/METHODOLOGY.md and on the
 * "About the score" page; keep all three in step.
 */
(function (root) {
  "use strict";

  const CREDIT = { yes: 1, partly: 0.5, no: 0, unsure: 0 };
  const VALUES = ["yes", "partly", "no", "unsure", "na"];

  const BANDS = [
    { id: "strong", min: 85, name: "Strong", line: "The basics are in place. Keep them that way and check again in six months." },
    { id: "solid", min: 65, name: "Solid", line: "You have a good base, with a few gaps worth closing." },
    { id: "building", min: 40, name: "Getting there", line: "Some protection is in place, but important gaps are open." },
    { id: "risk", min: 0, name: "At risk", line: "Common attacks would probably work today. The first fixes make the biggest difference." },
  ];
  /* From this many “Not sure” answers, the result says more about what is unknown than what is missing. */
  const MANY_UNSURE = 4;
  /* Used when the number alone would earn more than the essentials allow. */
  const HELD_LINE = {
    building: "Much is in place, but at least one essential is missing, and that is what attackers look for.",
    solid: "Nearly everything is in place. One or more essentials still need finishing.",
  };

  function isValid(question, value) {
    if (!VALUES.includes(value)) return false;
    return value !== "na" || Boolean(question.options.na);
  }

  /** Keeps only answers that belong to a real question and a real option. */
  function cleanAnswers(questions, answers) {
    const out = {};
    if (!answers || typeof answers !== "object") return out;
    for (const q of questions) {
      if (Object.prototype.hasOwnProperty.call(answers, q.id) && isValid(q, answers[q.id])) out[q.id] = answers[q.id];
    }
    return out;
  }

  const answered = (questions, answers) => questions.filter((q) => isValid(q, answers[q.id])).length;
  const isComplete = (questions, answers) => answered(questions, answers) === questions.length;

  function tally(questions, answers) {
    let earned = 0;
    let possible = 0;
    for (const q of questions) {
      const a = answers[q.id];
      if (a === "na") continue;
      possible += q.points;
      earned += q.points * (CREDIT[a] || 0);
    }
    return { earned, possible };
  }

  const percent = ({ earned, possible }) => (possible === 0 ? 0 : Math.round((earned / possible) * 100));

  /**
   * The rating follows the score, with a ceiling: a missing essential holds it
   * at "Getting there", and a half-done essential holds it at "Solid".
   */
  function rate(questions, answers, score) {
    const essentials = questions.filter((q) => q.essential && answers[q.id] !== "na");
    const missing = essentials.filter((q) => !CREDIT[answers[q.id]]);
    const partial = essentials.filter((q) => answers[q.id] === "partly");
    const byScore = BANDS.findIndex((b) => score >= b.min);
    const ceiling = missing.length ? 2 : partial.length ? 1 : 0;
    const index = Math.max(byScore, ceiling);
    const band = BANDS[index];
    const held = index > byScore;
    return {
      id: band.id, name: band.name, line: held ? HELD_LINE[band.id] : band.line,
      held, wouldBe: BANDS[byScore].name, heldFor: missing.length ? "missing" : "partly",
      heldBy: held ? (missing.length ? missing : partial).map((q) => q.id) : [],
    };
  }

  /**
   * Gaps in the order to fix them: points to gain, with essentials counted one
   * and a half times. Ties go to the quicker job, then to question order.
   */
  function rankFixes(questions, answers) {
    return questions
      .map((q, order) => ({ q, order, answer: answers[q.id] }))
      .filter(({ answer }) => answer === "no" || answer === "partly" || answer === "unsure")
      .map((g) => {
        const gain = g.q.points * (1 - CREDIT[g.answer]);
        return { ...g, gain, weight: gain * (g.q.essential ? 1.5 : 1) };
      })
      .sort((a, b) => b.weight - a.weight || a.q.effort - b.q.effort || a.order - b.order)
      .map(({ q, answer, gain }) => ({ id: q.id, answer, gain }));
  }

  function assess(areas, questions, rawAnswers) {
    const answers = cleanAnswers(questions, rawAnswers);
    const total = tally(questions, answers);
    const score = percent(total);
    /* What each fix adds to the score out of 100, to the nearest half point. */
    const fixes = rankFixes(questions, answers)
      .map((f) => ({ ...f, worth: Math.round((f.gain / total.possible) * 200) / 2 }));
    const top = fixes.slice(0, 3);
    const after = { ...answers };
    for (const f of top) after[f.id] = "yes";
    return {
      answers, score, earned: total.earned, possible: total.possible,
      band: rate(questions, answers, score),
      areas: areas.map((area) => {
        const own = questions.filter((q) => q.area === area.id);
        const t = tally(own, answers);
        return { id: area.id, name: area.name, ...t, percent: percent(t) };
      }),
      fixes,
      scoreAfterTop: percent(tally(questions, after)),
      strengths: questions.filter((q) => answers[q.id] === "yes").map((q) => q.id),
      unsure: questions.filter((q) => answers[q.id] === "unsure").map((q) => q.id),
      manyUnsure: questions.filter((q) => answers[q.id] === "unsure").length >= MANY_UNSURE,
    };
  }

  /**
   * How exposed each threat leaves you. Open: a main protection is missing.
   * Gaps: a main one is partly there, or another is not in place. Otherwise covered.
   */
  function exposure(threats, answers) {
    const inPlace = (id) => answers[id] === "yes" || answers[id] === "na";
    return threats.map((t) => {
      const level = t.main.some((id) => !inPlace(id) && answers[id] !== "partly") ? "open"
        : [...t.main, ...t.also].every(inPlace) ? "covered" : "gaps";
      return { id: t.id, level };
    });
  }

  const api = { exposure, BANDS, VALUES, CREDIT, isValid, cleanAnswers, answered, isComplete, assess };
  root.CheckEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
