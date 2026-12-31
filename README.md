# Nonprofit Cyber Health Check

A free cybersecurity self-check for small nonprofits. Fifteen plain-language questions, a score out of 100, and a step-by-step guide for every fix.

**[Open the check](https://amendrinos.github.io/nonprofit-cyber-health-check/)** · [See a sample report](https://amendrinos.github.io/nonprofit-cyber-health-check/#sample) · [How the score works](docs/METHODOLOGY.md)

![Home page](docs/screenshot-home.png)

## Why

Small nonprofits hold donor, client and payment information, usually without anyone whose job is to protect it. Good public guidance exists, but most of it is written for people who already know the vocabulary. This tool turns that guidance into questions a director can answer in about ten minutes, and into a short list of jobs that someone can do this month.

## What it does

- **Asks 15 questions** in four areas: accounts, devices, email and payments, data and planning. Each one is a window in a building, and it lights up when that protection is in place. "Not sure" is always an answer, with a way to find out.
- **Scores the answers** out of 100 and gives a rating. Five questions are essentials: if one is missing, the rating is held back however high the score is.
- **Shows what would happen** if a password were stolen, a fake invoice arrived or a laptop went missing today.
- **Guides every fix.** Steps to tick off, with the exact places to click for Google Workspace, Microsoft 365, personal accounts, Windows, Mac, Chromebook and phones, a way to check that it worked, and what tends to go wrong.
- **Writes the awkward parts.** Twelve templates, such as the message to staff about two-step sign-in, a payment rule to sign, a leaver's checklist and a one-page incident plan.
- **Helps on a bad day.** "Hacked right now?" has six short guides that start with the one thing that cannot wait.
- **Becomes a plan.** Give each fix a name and a date, add the dates to a calendar, and print it, save it as a PDF, copy a summary or download a spreadsheet. The score rises as fixes are marked done.

![A report](docs/screenshot-report.png)

| A question | A fix |
|---|---|
| ![A question, with the building beside it](docs/screenshot-question.png) | ![A step-by-step guide](docs/screenshot-guide.png) |

The questions follow public guidance from CISA, NIST, the FTC and the FBI, including CISA's Cross-Sector Cybersecurity Performance Goals 2.0 and *Mitigating Cyber Threats with Limited Resources: Guidance for Civil Society*. Sources for every question are on the "About the score" page. The points are this project's own judgment, explained in [docs/METHODOLOGY.md](docs/METHODOLOGY.md).

This is an independent project. It is not affiliated with or endorsed by any of those agencies. It is general information, not an audit or professional advice.

## Privacy and security

A list of an organization's weak spots is sensitive, so the design avoids collecting it at all.

- **No server, account, cookies or tracking.** Answers are kept in the browser's `localStorage` and can be deleted from the report page.
- **Nothing is sent.** There is no code that transmits answers. A Content Security Policy with `connect-src 'none'` and no outside scripts, fonts or images backs that up, and a browser test fails on any outside request. The policy cannot block links that a person follows.
- **Safe rendering.** All text is added with `textContent`. ESLint fails the build on `innerHTML` and similar.
- **Saved data is not trusted.** Everything read back is checked field by field.
- **Safe exports.** Spreadsheet cells that begin like a formula are neutralized.

Known limits:

- Anyone who can use the browser profile can read the answers, so delete them on a shared computer.
- `localStorage` is shared by every site on the same `github.io` account. A custom domain would separate them.
- GitHub hosts the page and can log visits, as any host can.

## Run it yourself

Open `index.html` in a browser, or:

```bash
npm start            # http://localhost:8000, needs Node.js 20 or later
```

There is no build step and there are no runtime dependencies.

### Tests

```bash
npm ci
npx playwright install chromium   # once
npm run check                     # lint, 46 unit tests, 35 browser tests
```

The browser tests cover the full journey, keyboard use, saved progress, exports, two open tabs, blocked storage and the content policy. axe-core checks every screen on desktop, at 320 pixels wide and in dark mode. These automated checks do not replace testing with a real screen reader, which has not been done yet.

```
index.html          page structure and fixed text
css/                layout and dark mode, the building, and print
js/content.js       questions, points, sources, threats: edit wording here
js/playbooks.js     the 15 fixes, step by step
js/kit.js           the 12 templates
js/incidents.js     "Hacked right now?"
js/engine.js        scoring and ranking (pure functions)
js/guide.js         fits a fix to the email and computers in use (pure functions)
js/report.js        summary, spreadsheet, calendar (pure functions)
js/store.js         saving, and checking what is read back
js/scene.js         draws the building
js/core.js, js/ui.js, js/screen-*.js, js/app.js   screens and navigation
```

### Publish on GitHub Pages

Settings, Pages, Source: *Deploy from a branch*, `main`, `/ (root)`, Save.

## How I used AI

I chose this project and set its direction: a cyber health check for small nonprofits, about 15 plain-language questions based on CISA guidance, a score, the top fixes, and a look professional enough for a large company to use. Claude (Anthropic) did the research, design, code, tests and writing, working on its own from that brief.

After version 1 went live, I asked for a much better interface and better solutions. Version 2 is the result: a new design, and every fix rewritten as a guide with exact steps.

How the work was checked:

- **Research first.** AI agents gathered current guidance before the questions were final, and again before the fixes were rewritten. That changed the content. For example, CISA's goals moved to version 2.0 in December 2025, and Microsoft no longer gives a grace period when security defaults are turned on.
- **Separate reviewers.** For each version, three more AI agents that had not written it reviewed the code, the experience of a first-time user, and the accuracy of the advice.
- **What they caught.** Advice in a risky order: a lost phone could have been signed out before it was erased, and evidence deleted before anyone recorded it. Warnings printed after the step they were meant to protect. A tap that could not be corrected in time. A phone report that ran to eleven screens. All of these were fixed, and the behavior bugs have tests.

The tool itself contains no AI. The same answers always give the same score, and nothing is sent to a model.

**Still needs a person:** trying it with a real nonprofit, clicking through every outside link, and testing with a screen reader and on paper.

## License

MIT for the code and text. The Public Sans typeface is under the [SIL Open Font License](fonts/OFL.txt).
