# Method

How the questions were chosen, how the score works, and what it cannot tell you. The rules live in [`js/engine.js`](../js/engine.js), the wording and points in [`js/content.js`](../js/content.js), and both are covered by tests.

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

Fixes are sorted by the points they would add, with essentials counted one and a half times. Ties go to the quicker job.

## Limits

- It is a self-assessment. Nothing is scanned or verified, and people tend to be generous with themselves.
- It has not been tested against real incident data, and it has not yet been tried with a real nonprofit.
- It is not a compliance check for HIPAA, PCI DSS, state law or grant conditions.
- Times and costs are estimates for a team of about ten.

## Keeping it current

Vendor menus, support dates and guidance change. Review `js/content.js` at least twice a year, open every link, and update `REVIEWED`.

Review of December 28, 2026: the advice was checked against the cited pages by AI research and review agents reading web copies of them. These links could not be opened automatically, or were seen only in search results, and still need a person to click them:

- CISA, Cross-Sector Cybersecurity Performance Goals 2.0 (the goal names were read in a copy of the report hosted by NAESB)
- Google Jigsaw phishing quiz (the page exists, but the quiz itself did not load)
