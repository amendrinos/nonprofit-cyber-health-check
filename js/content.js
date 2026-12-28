/*
 * Everything the check says: areas, questions, fixes, sources and free help.
 * Plain data, no logic. Points add up to 100. Edit wording here; the tests
 * check the structure. Review the links and figures at least twice a year.
 */
(function (root) {
  "use strict";

  const REVIEWED = "2026-12-28";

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
      options: { yes: "Yes, it is required for everyone", partly: "Some people have it, or it is optional", no: "No, a password is enough" },
      fix: {
        title: "Require a second step to sign in to email",
        time: "1 to 2 hours, plus a week’s notice to staff", cost: "Free", who: "Whoever manages your email",
        steps: [
          "Pick a start date and tell everyone, including volunteers with an account. Ask them to set up an authenticator app first.",
          "Google Workspace: in the Admin console, go to Security, Authentication, 2-step verification. Allow it now, and turn on enforcement from your date.",
          "Microsoft 365: have everyone set up the authenticator app before you switch this on, because there is no grace period. Check for scanners or old mail programs that sign in with only a password, because they will stop working. Then, in the Entra admin center, go to Entra ID, Overview, Properties, Manage security defaults, and choose Enabled. If you already use Conditional Access, leave it on and ask your IT helper to require the second step there.",
          "Personal Gmail or similar: each person turns on two-step sign-in in their own account’s security settings. Consider moving to Google Workspace for Nonprofits, which is free if you qualify.",
          "Make sure nobody gets locked out. On Google, each person saves their backup codes somewhere other than their email. On Microsoft, keep two administrators, so that one can reset the other.",
          "Prefer an app or a security key to texted codes. Where only texted codes are offered, they are still much better than nothing.",
        ],
        guides: [
          { name: "Google: Deploy 2-Step Verification", url: "https://knowledge.workspace.google.com/admin/security/deploy-2-step-verification" },
          { name: "Microsoft: Security defaults in Microsoft Entra ID", url: "https://learn.microsoft.com/en-us/entra/fundamentals/security-defaults" },
        ],
      },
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
      fix: {
        title: "Turn on a second step for money, donor and social accounts",
        time: "2 to 3 hours", cost: "Usually free", who: "Director or bookkeeper",
        steps: [
          "List every account that holds money, donor details or your public voice.",
          "Start with the bank and payroll. Open the security settings and turn on the second step for every user.",
          "Give each person their own login where the service allows it.",
          "If a provider does not offer a second step, ask them for it in writing and note it as a risk.",
        ],
        guides: [],
      },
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
      fix: {
        title: "Move the team to a password manager",
        time: "3 to 4 hours over two weeks", cost: "Often a small monthly fee per person", who: "Director, with one helper",
        steps: [
          "Choose a manager that has shared folders and an administrator view. Several offer nonprofit pricing, so ask.",
          "Protect it with a long master password and a second sign-in step. Name two administrators.",
          "Move shared logins in first. Change any password that was emailed, reused or written down.",
          "Let the manager create passwords of 16 characters or more.",
          "Skip forced password changes every few months. Change a password when there is a sign it was exposed.",
        ],
        guides: [],
      },
      goal: "Establish Minimum Password Strength; Create Unique Credentials", csf: "PR.AA-01", sources: ["cpg", "essentials", "nistpw"],
    },
    {
      id: "leavers", area: "accounts", points: 6, essential: false, effort: 1,
      name: "Closing old accounts",
      ask: "When a staff member or volunteer leaves, are their accounts closed right away?",
      hint: "This includes changing any shared passwords they knew. If nobody has left yet, answer for what you would do.",
      why: "Old accounts are easy to forget and nobody notices when they are misused. Nonprofits have more turnover than most, so the list grows quickly.",
      find: "Look at the user list for your email system. Is anyone on it who no longer works or volunteers with you?",
      options: { yes: "Yes, we follow a checklist every time", partly: "Usually, but not always or not quickly", no: "No, there is no set process" },
      fix: {
        title: "Close accounts on the day someone leaves",
        time: "1 hour to write the checklist, then up to 1 hour per person", cost: "Free", who: "Whoever handles onboarding",
        steps: [
          "Today: review the user list in your email, donor and file systems. Block anyone who has left, once you have decided who will receive their email.",
          "Write a one-page leaving checklist: accounts, shared passwords, keys, devices, mailing lists.",
          "Google Workspace: suspend the user, then transfer their files. New email to a suspended account is not delivered, so send it to a colleague instead. Keep the account until files and email are saved.",
          "Microsoft 365: reset the password, sign out all sessions, then block sign-in, in that order. Save or share the mailbox before you remove the license, because the email is deleted for good 30 days later.",
          "Replace shared logins with one login per person wherever you can.",
        ],
        guides: [
          { name: "Google: Suspend a user temporarily", url: "https://knowledge.workspace.google.com/admin/users/suspend-a-user-temporarily" },
          { name: "Microsoft: Remove a former employee and secure data", url: "https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/remove-former-employee?view=o365-worldwide" },
        ],
      },
      goal: "Revoke Credentials for Departing Staff", csf: "PR.AA-01", sources: ["cpg", "civil"],
    },
    {
      id: "admin", area: "accounts", points: 5, essential: false, effort: 1,
      name: "Administrator access",
      ask: "Is administrator access limited to the few people who need it?",
      hint: "Administrators can add users, reset passwords and change settings for everyone.",
      why: "A break-in to an ordinary account is a problem. A break-in to an administrator account is a crisis, because it controls all the others.",
      find: "In your email system’s admin page, look for the list of administrators. Two or three named people is normal for a small team.",
      options: { yes: "Yes, and they use a separate account for daily work", partly: "It is limited, but they use the same account for everything", no: "No, many people have it", na: "We have no shared email system to administer" },
      fix: {
        title: "Limit administrator access and keep it separate",
        time: "About 1 hour", cost: "Usually free. A second account may need a license", who: "Whoever manages your email",
        steps: [
          "List everyone who is an administrator of your email, files, website and donor database.",
          "Keep two named people, so one can cover for the other. Check that both can sign in, then move everyone else to ordinary access.",
          "Give each administrator a separate everyday account for email and browsing.",
          "Require the second sign-in step on every administrator account. On laptops, do everyday work without administrator rights.",
          "Put a reminder in the calendar to check the list twice a year.",
        ],
        guides: [
          { name: "Google: Security best practices for administrator accounts", url: "https://knowledge.workspace.google.com/admin/users/security-best-practices-for-administrator-accounts" },
          { name: "Microsoft: Best practices for Microsoft Entra roles", url: "https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/best-practices" },
        ],
      },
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
      fix: {
        title: "Turn on automatic updates and retire old devices",
        time: "10 to 15 minutes per device", cost: "Free, unless a device needs replacing", who: "Each person, with one helper",
        steps: [
          "Make a simple list of every computer, phone and tablet used for work, with its operating system.",
          "Turn on automatic updates on each one, and for web browsers and office apps.",
          "Restart computers at least once a week so that updates finish installing.",
          "Flag Windows 10 computers. Regular support ended on October 14, 2025, so upgrade or replace them. Until then, enroll them in Extended Security Updates. Personal computers can enroll at little or no cost until October 12, 2027. Computers managed by your organization need the paid version.",
        ],
        guides: [
          { name: "Microsoft: Windows end of support", url: "https://www.microsoft.com/en-us/windows/end-of-support" },
          { name: "Apple: Software Update settings on Mac", url: "https://support.apple.com/guide/mac-help/software-update-settings-on-mac-mchla7037245/mac" },
          { name: "Apple: Update your iPhone or iPad", url: "https://support.apple.com/en-us/118575" },
          { name: "Google: Check and update your Android version", url: "https://support.google.com/android/answer/7680439?hl=en" },
        ],
      },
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
      fix: {
        title: "Lock and encrypt every laptop and phone",
        time: "15 to 20 minutes per device", cost: "Free on most devices", who: "Each person, with one helper",
        steps: [
          "Set a PIN, password or fingerprint on every device, with an automatic lock after five minutes.",
          "Before you turn on encryption, back up the files and decide where recovery keys will be kept. Choose somewhere the organization controls and can open from another device. Without the password or the key, the files are gone for good.",
          "Windows: turn on Device encryption, or BitLocker on Pro editions. Mac: turn on FileVault. Save each recovery key as soon as it is created. On Windows, check which Microsoft account holds it.",
          "Windows: open Windows Security and check that real-time virus protection is on.",
        ],
        guides: [
          { name: "Microsoft: Device encryption in Windows", url: "https://support.microsoft.com/en-us/windows/security/encryption/device-encryption-in-windows" },
          { name: "Apple: Protect data on your Mac with FileVault", url: "https://support.apple.com/guide/mac-help/protect-data-on-your-mac-with-filevault-mh11785/mac" },
          { name: "Microsoft: Windows Security app", url: "https://support.microsoft.com/en-us/windows/security/windows-security/stay-protected-with-the-windows-security-app" },
        ],
      },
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
      fix: {
        title: "Secure the router and give visitors their own Wi-Fi",
        time: "About 1 hour", cost: "Free", who: "A tech-minded volunteer, or your internet provider",
        steps: [
          "Sign in to the router’s settings and change the administrator password. Save it in your password manager.",
          "Turn on the guest network with its own password, and use it for all visitors.",
          "Install any router update, and set the Wi-Fi security to WPA3 or WPA2.",
          "Turn off remote management.",
        ],
        guides: [
          { name: "FTC: How To Secure Your Home Wi-Fi Network", url: "https://consumer.ftc.gov/articles/how-secure-your-home-wi-fi-network" },
        ],
      },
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
      fix: {
        title: "Run a 30-minute session on scam messages",
        time: "1 hour to prepare, 30 minutes with the team", cost: "Free", who: "Director or any confident volunteer",
        steps: [
          "Collect three or four real scam messages your team has received. Talk through what gives each one away.",
          "Agree one rule: report it straight away, and nobody is blamed, even if they clicked.",
          "Name the person to tell, and a backup.",
          "Show everyone the “Report phishing” option in their email.",
          "Repeat every year, and as part of welcoming new people.",
        ],
        guides: [
          { name: "Google: Avoid and report phishing emails", url: "https://support.google.com/mail/answer/8253?hl=en" },
          { name: "Microsoft: Phishing and suspicious behavior in Outlook", url: "https://support.microsoft.com/en-us/office/phishing-and-suspicious-behavior-in-outlook-0d882ea5-eedc-4bed-aebc-079ffa1105a3" },
          { name: "Google Jigsaw: Phishing quiz", url: "https://phishingquiz.withgoogle.com/" },
        ],
      },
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
      fix: {
        title: "Make “call before you pay” a rule",
        time: "About 1 hour", cost: "Free", who: "Director and bookkeeper",
        steps: [
          "Write it down: no change to bank details, payroll or payees on the strength of an email or text alone.",
          "Confirm by calling a number already on file, or in person.",
          "Ask for a second approver above an amount you choose.",
          "Tell staff that you will never ask for gift cards or a secret payment by message.",
          "If money has already gone, call your bank first, then report it at ic3.gov.",
        ],
        guides: [],
      },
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
      fix: {
        title: "Stop strangers sending email in your name",
        time: "2 to 4 hours of work, spread over 4 to 8 weeks", cost: "Free", who: "An IT helper or your web host",
        steps: [
          "List every service that sends email as you: newsletter, donation page, event tickets.",
          "Keep one SPF record that covers all of them. If you already have one, edit it, because a second one breaks both. Turn on DKIM in your email system and in each sending service.",
          "Wait at least 48 hours, then publish a DMARC record that only monitors (p=none). Read the reports for a few weeks.",
          "Fix any genuine sender that fails, then move to quarantine. Move to reject only when the reports show no real mail failing, because rejected mail never arrives.",
        ],
        guides: [
          { name: "Google: Recommended DMARC rollout", url: "https://knowledge.workspace.google.com/admin/security/recommended-dmarc-rollout" },
          { name: "Microsoft: Set up DMARC", url: "https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dmarc-configure" },
        ],
      },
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
      fix: {
        title: "Set up a separate backup and test it",
        time: "2 to 4 hours, then 30 minutes for each test", cost: "Usually a drive or a monthly service", who: "Whoever looks after your files",
        steps: [
          "List what you could not run without: donor records, accounts, grant files, client records.",
          "Keep three copies, on two kinds of storage, with one away from the office.",
          "Use an automatic backup service, or a drive that you unplug when the backup is finished.",
          "Test it: restore one file and one folder to a different place, and open them.",
          "Write down the date and how long it took. Repeat at least once a year, and more often if you can.",
        ],
        guides: [],
      },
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
      fix: {
        title: "List your sensitive data and keep less of it",
        time: "2 to 3 hours", cost: "Free", who: "Director, with program leads",
        steps: [
          "List each kind of personal information you hold, where it is, and who can open it. Include paper and personal laptops.",
          "Check grant, tax and legal retention rules. Keep anything connected to a lawsuit, complaint, audit or investigation, however old. Then delete or shred what you no longer need.",
          "Limit what is left to the people who use it.",
          "Ask each company that holds your data how it protects it, and how soon it would tell you about a breach.",
          "Stop collecting details you never use, such as Social Security numbers on old forms.",
        ],
        guides: [],
      },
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
      fix: {
        title: "Name a person in charge of cybersecurity",
        time: "30 minutes, then about 1 hour a month", cost: "Free", who: "Director or board chair",
        steps: [
          "Choose one person and a backup, and put it in writing.",
          "Give them this report and time to work on it.",
          "Have them give the director a short update every month.",
          "Put cybersecurity on the board’s agenda at least once a year.",
        ],
        guides: [],
      },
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
      fix: {
        title: "Write a one-page incident plan",
        time: "About 2 hours, plus a 30-minute practice", cost: "Free", who: "Director and the person in charge of cybersecurity",
        steps: [
          "List phone numbers: director, IT helper, bank fraud line, insurer, lawyer.",
          "Write the first-hour steps: disconnect the device from the network but leave it switched on (turn it off only if you cannot disconnect it), call instead of emailing, and change passwords from a clean device.",
          "Add where to report: ic3.gov for crime, and CISA at 1-844-729-2472.",
          "Note that every state has a law on telling people about a data breach. Find out what yours says.",
          "Print it. Talk through one pretend incident every year.",
        ],
        guides: [
          { name: "CISA: I’ve Been Hit By Ransomware!", url: "https://www.cisa.gov/stopransomware/ive-been-hit-ransomware" },
        ],
      },
      goal: "Maintain Incident Response Plans", csf: "ID.IM-04", sources: ["cpg", "irp", "ftcbreach"],
    },
  ];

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
    date: "2026-12-28",
    answers: {
      "mfa-email": "partly", "mfa-other": "no", passwords: "partly", leavers: "partly", admin: "yes",
      updates: "yes", devices: "partly", network: "yes",
      phishing: "yes", payments: "no", dmarc: "unsure",
      backups: "partly", data: "partly", owner: "yes", plan: "no",
    },
    plan: {
      "mfa-email": { owner: "Office manager", due: "2027-01-15", status: "doing" },
      "mfa-other": { owner: "Bookkeeper", due: "2027-01-22", status: "todo" },
      backups: { owner: "IT volunteer", due: "2027-02-12", status: "todo" },
    },
    history: [{ date: "2026-06-30", score: 41 }, { date: "2026-12-28", score: 55 }],
  };

  const api = { REVIEWED, AREAS, SOURCES, QUESTIONS, HELP, SAMPLE };
  root.CheckContent = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
