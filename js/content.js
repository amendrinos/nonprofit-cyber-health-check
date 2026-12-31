/*
 * The questions, what they protect against, sources and free help. Plain data.
 * The fixes are in playbooks.js. Points add up to 100. Edit wording here; the
 * tests check the structure. Review links and figures at least twice a year.
 */
(function (root) {
  "use strict";

  const REVIEWED = "2026-12-31";
  const PLAYBOOKS = root.CheckPlaybooks || require("./playbooks.js");

  const AREAS = [
    { id: "accounts", name: "Accounts and sign-in", about: "Who can get in, and how hard it is for someone else to." },
    { id: "devices", name: "Devices and updates", about: "The computers, phones and Wi-Fi your team works on." },
    { id: "email", name: "Email and payments", about: "Where most scams arrive, and where the money can leave." },
    { id: "data", name: "Data and planning", about: "What you hold, how you would recover, and who is in charge." },
  ];

  const SOURCES = {
    cpg: { short: "CISA performance goals (CPG 2.0)", name: "CISA, Cross-Sector Cybersecurity Performance Goals 2.0", url: "https://www.cisa.gov/cybersecurity-performance-goals-2-0-cpg-2-0" },
    essentials: { name: "CISA, Four Cybersecurity Essentials for Businesses", url: "https://www.cisa.gov/resources-tools/resources/four-cybersecurity-essentials-businesses" },
    small: { name: "CISA, Cyber Guidance for Small Businesses", url: "https://www.cisa.gov/cyber-guidance-small-businesses" },
    civil: { short: "CISA, FBI and partners, Guidance for Civil Society", name: "CISA, FBI and partners, Mitigating Cyber Threats with Limited Resources: Guidance for Civil Society", url: "https://www.ic3.gov/CSA/2024/240514.pdf" },
    wifi: { name: "CISA, Project Upskill Module 5: Securing Your Home Wi-Fi", url: "https://www.cisa.gov/audiences/high-risk-communities/projectupskill/module5" },
    backup: { name: "CISA, Back Up Business Data", url: "https://www.cisa.gov/audiences/small-and-medium-businesses/secure-your-business/back-up-business-data" },
    irp: { name: "CISA, Incident Response Plan (IRP) Basics", url: "https://www.cisa.gov/resources-tools/resources/incident-response-plan-irp-basics" },
    nist: { short: "NIST, Small Business Quick-Start Guide", name: "NIST, Cybersecurity Framework 2.0: Small Business Quick-Start Guide", url: "https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.1300.pdf" },
    nistpw: { name: "NIST, Digital Identity Guidelines (SP 800-63B-4)", url: "https://pages.nist.gov/800-63-4/sp800-63b.html" },
    ftc: { name: "FTC, Cybersecurity for Small Business", url: "https://www.ftc.gov/business-guidance/small-businesses/cybersecurity" },
    ftcdata: { name: "FTC, Protecting Personal Information: A Guide for Business", url: "https://www.ftc.gov/business-guidance/resources/protecting-personal-information-guide-business" },
    ftcbreach: { name: "FTC, Data Breach Response: A Guide for Business", url: "https://www.ftc.gov/business-guidance/resources/data-breach-response-guide-business" },
    fbi: { name: "FBI, Business Email Compromise", url: "https://www.ic3.gov/CrimeInfo/BEC" },
  };

  /*
   * essential: one of the five basics. A gap here limits the overall rating.
   * effort:    1 quick, 2 an afternoon, 3 a project. Breaks ties in the ranking.
   * finds:     how to find out, when we know which email system is in use.
   * goal:      the matching CISA CPG 2.0 goal, by name, where there is one.
   */
  const QUESTIONS = [
    {
      id: "mfa-email", area: "accounts", points: 12, essential: true, effort: 2,
      name: "Two-step sign-in for email",
      ask: "Does everyone need a second step to sign in to their work email?",
      hint: "A second step is a code, an app prompt or a security key, on top of the password.",
      why: "Email is the master key. Whoever gets into it can reset the password on almost everything else. A second step stops most break-ins that start with a stolen password.",
      find: "Sign in to work email from a device you have never used. If a password alone gets you in, the answer is no.",
      finds: { google: "In the Google Admin console, go to Security, Authentication, 2-step verification. If enforcement is off, the answer is “Some people”, or “No”.", microsoft: "In the Microsoft Entra admin center, go to Entra ID, Overview, Properties. It says whether security defaults protect your organization." },
      options: { yes: "Yes, it is required for everyone", partly: "Some people have it, or it is optional", no: "No, a password is enough" },
      goal: "Implement Multifactor Authentication (MFA)", csf: "PR.AA-03", sources: ["cpg", "essentials", "civil"],
    },
    {
      id: "mfa-other", area: "accounts", points: 8, essential: false, effort: 2,
      name: "Two-step sign-in elsewhere",
      ask: "Is a second step also turned on for your bank, donor database, payroll and social media?",
      hint: "Include file storage and your website login if you have them.",
      why: "These accounts hold your money, your donors’ details and your public voice. Losing any one of them can cost you funds or trust.",
      find: "Open the security settings in each account and look for “two-factor”, “two-step” or “multi-factor”.",
      options: { yes: "Yes, on all of them", partly: "On some of them", no: "No, or on none that I know of" },
      goal: "Implement Multifactor Authentication (MFA)", csf: "PR.AA-03", sources: ["cpg", "nist", "ftc"],
    },
    {
      id: "passwords", area: "accounts", points: 9, essential: true, effort: 3,
      name: "Password manager",
      ask: "Does your team use a password manager, with a different long password for every account?",
      hint: "A password manager is an app that creates and remembers passwords for you. The one built into Chrome, Edge or an iPhone counts as “some”.",
      why: "When one website is breached, criminals try the same passwords everywhere else. A different password for each account keeps one leak from becoming ten.",
      find: "Ask two or three people how they remember their work passwords. A spreadsheet, a notebook or “I use the same one” means no.",
      options: { yes: "Yes, everyone who has a work account", partly: "Some people do, or we let the browser save them", no: "No, people remember or write down their own" },
      goal: "Establish Minimum Password Strength; Create Unique Credentials", csf: "PR.AA-01", sources: ["cpg", "essentials", "nistpw"],
    },
    {
      id: "leavers", area: "accounts", points: 6, essential: false, effort: 1,
      name: "Closing old accounts",
      ask: "When a staff member or volunteer leaves, are their accounts closed right away?",
      hint: "This includes changing any shared passwords they knew. If nobody has left yet, answer for what you would do.",
      why: "Old accounts are easy to forget and nobody notices when they are misused. Nonprofits have more turnover than most, so the list grows quickly.",
      find: "Look at the user list for your email system. Is anyone on it who no longer works or volunteers with you?",
      finds: { google: "In the Google Admin console, go to Directory, Users. Is anyone on the list who no longer works or volunteers with you?", microsoft: "In the Microsoft 365 admin center, go to Users, Active users. Is anyone on the list who no longer works or volunteers with you?" },
      options: { yes: "Yes, we follow a checklist every time", partly: "Usually, but not always or not quickly", no: "No, there is no set process" },
      goal: "Revoke Credentials for Departing Staff", csf: "PR.AA-01", sources: ["cpg", "civil"],
    },
    {
      id: "admin", area: "accounts", points: 5, essential: false, effort: 1,
      name: "Administrator access",
      ask: "Is administrator access limited to the few people who need it?",
      hint: "Administrators can add users, reset passwords and change settings for everyone.",
      why: "A break-in to an ordinary account is a problem. A break-in to an administrator account is a crisis, because it controls all the others.",
      find: "In your email system’s admin page, look for the list of administrators. Two or three named people is normal for a small team.",
      finds: { google: "In the Google Admin console, go to Account, Admin roles, and choose “View admins” beside Super Admin. Two or three named people is normal for a small team.", microsoft: "In the Microsoft 365 admin center, go to Role assignments, then Global Administrator. Two or three named people is normal for a small team." },
      options: { yes: "Yes, and they use a separate account for daily work", partly: "It is limited, but they use the same account for everything", no: "No, many people have it", na: "We have no shared email system to administer" },
      goal: "Administrators Maintain Separate User and Privileged Accounts; Implement the Principles of Least Privilege", csf: "PR.AA-05", sources: ["cpg", "civil"],
    },
    {
      id: "updates", area: "devices", points: 10, essential: true, effort: 2,
      name: "Software updates",
      ask: "Do your computers, phones and apps update themselves?",
      hint: "Include personal devices that people use for work.",
      why: "Updates close holes that criminals already know about. Software that no longer gets updates, such as Windows 10 without extended security updates, stays open.",
      find: "Check two or three computers. On Windows 11: Settings, Windows Update. On a Mac: System Settings, General, Software Update.",
      options: { yes: "Yes, and nothing we use is too old to be updated", partly: "Most do, or we have old or personal devices we cannot vouch for", no: "No, updates are left to each person" },
      goal: "Mitigate Known Vulnerabilities", csf: "PR.PS-02", sources: ["cpg", "essentials", "civil"],
    },
    {
      id: "devices", area: "devices", points: 6, essential: false, effort: 2,
      name: "Lost or stolen devices",
      ask: "If a work laptop or phone were stolen, would the information on it be locked away?",
      hint: "That takes a screen lock and encryption. Encryption scrambles the contents so that only the owner can read them.",
      why: "Laptops get left in cars and on buses. With encryption on, a theft usually costs you only the laptop. Without it, you may have to notify everyone whose details were on it.",
      find: "Windows 11: Settings, Privacy & security, Device encryption. Mac: System Settings, Privacy & Security, FileVault. Modern phones encrypt themselves once they have a passcode.",
      options: { yes: "Yes, every device is locked and encrypted", partly: "Some are, or they have a screen lock only", no: "No" },
      goal: "Utilize Strong Encryption; Establish Malicious Code Detection", csf: "PR.DS-01, DE.CM-09", sources: ["cpg", "nist"],
    },
    {
      id: "network", area: "devices", points: 3, essential: false, effort: 1,
      name: "Office Wi-Fi",
      ask: "Has the router’s original password been changed, and do visitors use separate Wi-Fi?",
      hint: "The router is the box your internet connection comes through.",
      why: "Factory passwords are published online. And a visitor’s infected laptop should not be on the same network as your files.",
      find: "Look at the sticker on the router. If the admin password printed there still works, it has not been changed.",
      options: { yes: "Yes, both", partly: "One of the two", no: "Neither", na: "We have no office network, or the building runs it" },
      goal: "Change Default Passwords", csf: "PR.AA-01", sources: ["cpg", "nist", "wifi"],
    },
    {
      id: "phishing", area: "email", points: 9, essential: true, effort: 1,
      name: "Spotting scam messages",
      ask: "In the past year, has your team been shown how to spot and report a suspicious message?",
      hint: "Include volunteers who use email or handle donor information.",
      why: "Many attacks start with one convincing message. A team that knows what to look for, and is not afraid to speak up, is your best early warning.",
      find: "Ask someone: “If you clicked a bad link this morning, who would you tell?” A quick, confident answer is a good sign.",
      options: { yes: "Yes, everyone, and they know who to tell", partly: "Some people, or more than a year ago", no: "No" },
      goal: "Implement Cybersecurity Training", csf: "PR.AT-01", sources: ["cpg", "essentials", "civil"],
    },
    {
      id: "payments", area: "email", points: 7, essential: false, effort: 1,
      name: "Checking payment requests",
      ask: "Before acting on new bank details or an urgent payment request, does someone confirm it by phone or in person?",
      hint: "The call has to go to a number you already had, not one in the message.",
      why: "A common fraud is an email that looks like it is from your director or a supplier, asking for a payment or giving new bank details. One phone call usually stops it. Money sent by transfer is hard to get back unless the bank is told quickly.",
      find: "Ask your bookkeeper what they would do if a supplier emailed new bank details today.",
      options: { yes: "Yes, always, and it is a written rule", partly: "Usually, but it is not a rule", no: "No" },
      goal: null, csf: null, sources: ["fbi"],
    },
    {
      id: "dmarc", area: "email", points: 3, essential: false, effort: 3,
      name: "Protecting your email name",
      ask: "Is your email address protected so that strangers cannot easily send messages in your name?",
      hint: "Your IT helper would call this SPF, DKIM and DMARC. “Not sure” is a common answer here.",
      why: "Without these settings, a scammer can send your donors an email that appears to come from your exact address. The settings also help your real emails stay out of spam.",
      find: "Forward this question to whoever set up your email or website. Ask: “Is our DMARC policy set to quarantine or reject?”",
      options: { yes: "Yes, all three are on and fakes are blocked", partly: "Partly set up, or only monitoring", no: "No", na: "We use free addresses, such as gmail.com" },
      goal: "Enable Email Security", csf: "PR.DS-02", sources: ["cpg", "ftc"],
    },
    {
      id: "backups", area: "data", points: 10, essential: true, effort: 2,
      name: "Backups that work",
      ask: "Are your important files backed up automatically, and have you tested getting them back?",
      hint: "Syncing to OneDrive or Google Drive is not a full backup, because deletions and damage sync too.",
      why: "A backup turns ransomware, a spilled coffee or a mistaken delete into a bad day instead of a disaster. An untested backup is only a hope.",
      find: "Ask when a file was last restored from the backup. If there is a separate backup but nobody has tested it, choose the middle answer. If files are only in Google Drive or OneDrive, choose “No”.",
      options: { yes: "Yes, with a separate copy, and tested in the past year", partly: "Backed up, but not tested or not kept separately", no: "No, or we only sync files" },
      goal: "Maintain System Backups & Restoration Ability", csf: "PR.DS-11", sources: ["cpg", "backup", "nist"],
    },
    {
      id: "data", area: "data", points: 4, essential: false, effort: 2,
      name: "Knowing what you hold",
      ask: "Do you know what personal information you keep, where it is, and who can see it?",
      hint: "Think of donors, clients, volunteers and staff. Paper counts too.",
      why: "You can only protect what you know about. And nobody can steal the records you no longer keep.",
      find: "Try listing where client or donor details are stored. If you keep finding more places, choose the middle answer.",
      options: { yes: "Yes, it is written down and we delete what we do not need", partly: "Roughly, but it is not written down", no: "No" },
      goal: null, csf: "ID.AM-07", sources: ["ftcdata", "nist"],
    },
    {
      id: "owner", area: "data", points: 4, essential: false, effort: 1,
      name: "Someone in charge",
      ask: "Is one named person responsible for cybersecurity?",
      hint: "They do not need to be technical. They need time and the authority to follow up.",
      why: "When security is everyone’s job, it tends to be nobody’s. One person keeping the list moving makes every other fix more likely to happen.",
      find: "Ask three people who is in charge of cybersecurity. You should hear the same name three times. If it is just you, it is you: write it down.",
      options: { yes: "Yes, and leadership hears from them regularly", partly: "Informally, or it falls to whoever is around", no: "No" },
      goal: "Establish Cybersecurity Responsibilities; Manage Cybersecurity Oversight", csf: "GV.RR-02", sources: ["cpg", "small", "nist"],
    },
    {
      id: "plan", area: "data", points: 4, essential: false, effort: 2,
      name: "A plan for a bad day",
      ask: "Do you have a written plan for what to do if you are hacked?",
      hint: "“Hacked” includes a stolen account, a payment scam or locked files. One page is enough, as long as it says who to call.",
      why: "The first hour matters most, and it is the hardest time to think clearly. A page of phone numbers beats a perfect plan that nobody can find.",
      find: "Ask where the plan is kept. If it is only on a computer, you may not be able to open it when you need it.",
      options: { yes: "Yes, and we reviewed or practiced it in the past year", partly: "There is one, but it is old or untested", no: "No" },
      goal: "Maintain Incident Response Plans", csf: "ID.IM-04", sources: ["cpg", "irp", "ftcbreach"],
    },
  ];

  /* The fix for each question lives in playbooks.js. */
  for (const q of QUESTIONS) q.fix = PLAYBOOKS[q.id];

  /*
   * What the protections are for. If a main one is missing you are exposed. If a
   * main one is only partly there, or any other is not in place, there are gaps.
   */
  const THREATS = [
    { id: "password", name: "Someone steals a password", line: "They sign in as one of your team, read everything, and write to your donors.", main: ["mfa-email"], also: ["mfa-other", "passwords", "leavers", "admin"] },
    { id: "invoice", name: "A fake invoice arrives", line: "It looks like a supplier or your director, and asks for a payment or new bank details.", main: ["payments"], also: ["phishing", "mfa-email", "mfa-other"] },
    { id: "ransom", name: "Your files are locked for ransom", line: "One infected computer spreads, and nobody can open anything.", main: ["backups", "updates"], also: ["phishing", "admin", "plan"] },
    { id: "lost", name: "A laptop goes missing", line: "It was in a car, or on a bus, with client files on it.", main: ["devices"], also: ["backups", "data"] },
    { id: "imposter", name: "Someone pretends to be you", line: "Your donors get an appeal in your name, with someone else’s bank details.", main: ["dmarc"], also: ["mfa-email", "mfa-other"] },
    { id: "chaos", name: "It happens on a Friday night", line: "Nobody knows who decides, or who to call.", main: ["plan"], also: ["owner", "phishing"] },
  ];

  /* What the check asks first, so that the steps match what people use. */
  const MAIL = [
    { id: "google", name: "Google Workspace", hint: "Gmail with your own address" },
    { id: "microsoft", name: "Microsoft 365", hint: "Outlook with your own address" },
    { id: "personal", name: "Personal accounts", hint: "Such as gmail.com or yahoo.com" },
    { id: "other", name: "Something else, or not sure", hint: "You will see general steps. You can change this later" },
  ];
  const DEVICES = [
    { id: "windows", name: "Windows" },
    { id: "mac", name: "Mac" },
    { id: "chromebook", name: "Chromebook" },
  ];
  const PHONES = [{ id: "iphone", name: "iPhone and iPad" }, { id: "android", name: "Android" }];

  const HELP = [
    { name: "Consortium of Cybersecurity Clinics", what: "University students, supervised by faculty, who help local organizations for free. Contact a clinic near you to see if it is taking clients.", url: "https://cybersecurityclinics.org/" },
    { name: "TechSoup", what: "Donated and discounted software for eligible 501(c)(3) public charities.", url: "https://support.techsoup.org/hc/en-us/articles/360055217213-How-to-Join-TechSoup-U-S" },
    { name: "Google Workspace for Nonprofits", what: "Free email and file storage for organizations that qualify for Google for Nonprofits.", url: "https://knowledge.workspace.google.com/admin/getting-started/editions/google-workspace-for-nonprofits-edition" },
    { name: "Microsoft 365 for nonprofits", what: "A free basic plan for staff and discounted paid plans, for eligible nonprofits of up to 300 users.", url: "https://www.microsoft.com/en-us/microsoft-365/business/nonprofit-plans-and-pricing" },
    { name: "Global Cyber Alliance toolkit", what: "Free tools and training chosen for mission-based organizations.", url: "https://gcatoolkit.org/mission-based-orgs" },
    { name: "NTEN Cybersecurity Resource Hub", what: "Articles, templates and courses written for nonprofit staff. Some courses may charge a fee.", url: "https://www.nten.org/learn/resource-hubs/cybersecurity" },
  ];

  /* A made-up organization, used for the sample report and the picture on the home page. */
  const SAMPLE = {
    org: "Harborside Community Table",
    date: "2026-12-31",
    answers: {
      "mfa-email": "partly", "mfa-other": "no", passwords: "partly", leavers: "partly", admin: "yes",
      updates: "yes", devices: "partly", network: "yes",
      phishing: "yes", payments: "no", dmarc: "unsure",
      backups: "partly", data: "partly", owner: "yes", plan: "no",
    },
    setup: { mail: "google", devices: ["windows", "mac"] },
    plan: {
      "mfa-email": { owner: "Office manager", due: "2027-01-15", steps: ["list", "spare", "tell"] },
      "mfa-other": { owner: "Bookkeeper", due: "2027-01-22", steps: [] },
      backups: { owner: "IT volunteer", due: "2027-02-12", steps: ["list"] },
      leavers: { owner: "", due: "", steps: ["review", "keep"] },
    },
    history: [{ date: "2026-06-30", score: 41 }, { date: "2026-12-31", score: 55 }],
  };

  const api = { REVIEWED, AREAS, SOURCES, QUESTIONS, THREATS, MAIL, DEVICES, PHONES, HELP, SAMPLE };
  root.CheckContent = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
