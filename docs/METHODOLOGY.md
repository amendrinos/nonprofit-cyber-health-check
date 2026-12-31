# Method

How the questions were chosen, how the score works, and what it cannot tell you. The rules live in [`js/engine.js`](../js/engine.js), the questions and points in [`js/content.js`](../js/content.js), and the fixes in [`js/playbooks.js`](../js/playbooks.js). All are covered by tests.

## Choosing the questions

Each question had to pass three tests:

1. It is backed by current public guidance from CISA, NIST, the FTC or the FBI.
2. A director with no technical background can answer it, or can find out by asking one person.
3. A "no" leads to a fix that a team of about ten can carry out.

Thirteen of the 15 match a goal in CISA's Cross-Sector Cybersecurity Performance Goals 2.0 (December 2025). The other two, checking payment requests and knowing what data you hold, come from the FBI and from the FTC and NIST. The in-app page "About the score" lists the sources for every question.

## Points

| Area | Question | Points | Essential |
|---|---|---:|:-:|
| Accounts and sign-in | Two-step sign-in for email | 12 | yes |
| | Two-step sign-in elsewhere | 8 | |
| | Password manager | 9 | yes |
| | Closing old accounts | 6 | |
| | Administrator access | 5 | |
| Devices and updates | Software updates | 10 | yes |
| | Lost or stolen devices | 6 | |
| | Office Wi-Fi | 3 | |
| Email and payments | Spotting scam messages | 9 | yes |
| | Checking payment requests | 7 | |
| | Protecting your email name | 3 | |
| Data and planning | Backups that work | 10 | yes |
| | Knowing what you hold | 4 | |
| | Someone in charge | 4 | |
| | A plan for a bad day | 4 | |
| **Total** | | **100** | |

**The points are this project's own judgment.** No agency publishes or approves them. They follow two ideas: a control that stops common attacks counts for more than one that limits the damage, and the essentials hold half of all points.

The first four essentials are CISA's "Four Cybersecurity Essentials for Businesses": multifactor authentication, strong passwords, software updates and phishing training. Backups are this project's addition, because they decide whether a small organization can recover at all.

## Score

- "Yes" earns full points, the middle answer earns half, "No" and "Not sure" earn none.
- A question that does not apply is left out, and the rest are scaled to 100. Only three questions offer this.
- The score is rounded to a whole number.

"Not sure" earns nothing because an unknown control cannot be relied on. When four or more answers are "Not sure", the report says that the real picture may be better, and offers those questions as a message to send to whoever would know.

## Rating

| Rating | Score |
|---|---|
| Strong | 85 to 100 |
| Solid | 65 to 84 |
| Getting there | 40 to 64 |
| At risk | 0 to 39 |

A missing essential holds the rating at "Getting there" or below. A half-done essential holds it at "Solid" or below. The number itself is never changed, and the report explains when and why the rating is held. Without this rule, an organization with no backups could score 90 and be called strong.

## Order of fixes

Fixes are sorted by the points they would add, with essentials counted one and a half times. Ties go to the quicker job. The report can also sort by the quickest.

Marking a fix as done turns its answer to "Yes", so the score follows. It can be undone, which brings back the earlier answer.

## What would happen if

The report also looks at six situations: a stolen password, a fake invoice, ransomware, a lost laptop, someone pretending to be the organization, and a bad day with nobody in charge. Each has one or two main protections and some supporting ones, listed under `THREATS` in `js/content.js`.

- **Exposed:** a main protection is missing, or the answer was "Not sure".
- **Some gaps:** a main protection is only partly in place, or a supporting one is not in place.
- **Covered:** all of them are in place, or do not apply.

This is a reading aid, not a probability. The grouping is this project's own judgment.

## Limits

- It is a self-assessment. Nothing is scanned or verified, and people tend to be generous with themselves.
- It has not been tested against real incident data, and it has not yet been tried with a real nonprofit.
- It is not a compliance check for HIPAA, PCI DSS, state law or grant conditions.
- Times and costs are estimates for a team of about ten.

## Keeping it current

Vendor menus, support dates and guidance change. Review `js/content.js`, `js/playbooks.js`, `js/incidents.js` and `js/kit.js` at least twice a year, open every link, and update `REVIEWED`.

Review of December 31, 2026: AI research and review agents checked the instructions against web copies of the official pages, some of them weeks old. No one signed in to a live admin console to follow the paths. These points still need a person:

- **Google Workspace:** that mail for a suspended user reaches a colleague through the recipient address map. The guide tells people to send a test message.
- **Facebook business accounts:** the path came from a third-party page.
- **Menu names on Android, and in older versions of Windows and macOS,** which vary.
- CISA, Cross-Sector Cybersecurity Performance Goals 2.0 (the goal names were read in a copy hosted by NAESB), and the Google Jigsaw phishing quiz: neither page would open automatically.
