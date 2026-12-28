# Nonprofit Cyber Health Check

A free cybersecurity self-check for small nonprofits. Fifteen plain-language questions, a score out of 100, and an action plan that starts with the three fixes that matter most.

**[Open the check](https://amendrinos.github.io/nonprofit-cyber-health-check/)** · [See a sample report](https://amendrinos.github.io/nonprofit-cyber-health-check/#sample) · [How the score works](docs/METHODOLOGY.md)

![Home page](docs/screenshot-home.png)

## Why

Small nonprofits hold donor, client and payment information, usually without anyone whose job is to protect it. Good public guidance exists, but most of it is written for people who already know the vocabulary. This tool turns that guidance into questions a director can answer in about ten minutes, and into a short list of jobs that someone can do this month.

## What it does

- **Asks 15 questions** in four areas: accounts, devices, email and payments, data and planning. "Not sure" is always an answer, with a way to find out.
- **Scores the answers** out of 100 and gives a rating. Five questions are essentials: if one is missing, the rating is held back however high the score is.
- **Ranks the fixes** and gives each one steps, a time estimate, a likely cost, a good person for it, and links to official guides.
- **Becomes a plan.** Give each fix a name, a date and a status. Print it or save it as a PDF, copy a summary for an email, or download a spreadsheet.
- **Shows progress** when you run it again.
- **Helps on a bad day.** A separate page covers what to do if you have been hacked right now.

![Report](docs/screenshot-report.png)

## Based on official guidance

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
npm run check                     # lint, 31 unit tests, 20 browser tests
```

The browser tests cover the full journey, keyboard use, saved progress, exports, two open tabs, blocked storage and the content policy. axe-core checks every screen on desktop, at 320 pixels wide and in dark mode. These automated checks do not replace testing with a real screen reader, which has not been done yet.

```
index.html          page structure and fixed text
css/styles.css      layout, dark mode, phone and print styles
js/content.js       questions, fixes, sources: edit wording here
js/engine.js        scoring and ranking (pure functions)
js/store.js         saving, and checking what is read back
js/report.js        email summary and spreadsheet
js/ui.js, js/app.js screens and navigation
```

### Publish on GitHub Pages

Settings, Pages, Source: *Deploy from a branch*, `main`, `/ (root)`, Save.

## How I used AI

I chose this project and set its direction: a cyber health check for small nonprofits, about 15 plain-language questions based on CISA guidance, a score, the top fixes, and a look professional enough for a large company to use. Claude (Anthropic) did the research, design, code, tests and writing, working on its own from that brief.

How the work was checked:

- **Research first.** Two AI agents gathered current guidance before any question was final. That changed the content. For example, CISA's goals moved to version 2.0 in December 2025, and Microsoft no longer gives a grace period when security defaults are turned on.
- **Separate reviewers.** Three more AI agents, which had not written the code, reviewed it for bugs and security, for clarity to a first-time user, and for accuracy.
- **What they caught.** Printed pages where text overlapped. Phone users who could not go back and change an answer. A privacy claim that promised more than a browser policy can deliver. Steps that could have locked staff out of email or lost mail when closing an account. All of these were fixed, and the behavior bugs have tests.

The tool itself contains no AI. The same answers always give the same score, and nothing is sent to a model.

**Still needs a person:** trying it with a real nonprofit, clicking through every outside link, and testing with a screen reader and on paper.

## License

MIT for the code and text. The Public Sans typeface is under the [SIL Open Font License](fonts/OFL.txt).
