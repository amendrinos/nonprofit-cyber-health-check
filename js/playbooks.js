/*
 * The fixes. One playbook for each question: what you get, a ten-minute start,
 * steps with the exact place to click, how to check it worked, and what tends
 * to go wrong. Plain data, no logic. Review the paths at least twice a year.
 *
 * A step has an id (ticks are saved against it), a short instruction (do) and
 * an explanation (text). `mail` holds versions for the email system in use,
 * `on` holds versions for each kind of device, and `each` lists named services.
 * Every version can have a path to click through, words, a value to copy and a link.
 */
(function (root) {
  "use strict";

  const ADMIN_G = { name: "Open the Google Admin console", url: "https://admin.google.com/" };
  const ADMIN_M = { name: "Open the Microsoft 365 admin center", url: "https://admin.cloud.microsoft/" };
  const ENTRA = { name: "Open the Microsoft Entra admin center", url: "https://entra.microsoft.com/" };
  const GOOGLE_ME = { name: "Open your Google Account", url: "https://myaccount.google.com/security" };
  const DEFENDER = { name: "Open the Microsoft Defender portal", url: "https://security.microsoft.com/" };

  const PLAYBOOKS = {
    "mfa-email": {
      title: "Require a second step to sign in to email",
      result: "A stolen password will no longer be enough to open anyone’s email.",
      time: "About 2 hours, spread over a week", cost: "Free", who: "Whoever manages your email",
      quick: "Turn it on for your own email today, and print the backup codes if it offers them. Then ask anyone who can move money to do the same.",
      steps: [
        { id: "list", do: "List every email account",
          text: "Include volunteers, shared inboxes such as info@, and accounts nobody has used for a while. If several people share one login, sort that out first: make it a shared mailbox or group that each person opens from their own account.",
          mail: {
            google: { path: ["Directory", "Users"], link: ADMIN_G },
            microsoft: { path: ["Users", "Active users"], link: ADMIN_M },
            personal: { text: "Write down each address people use for work. You cannot see or manage these in one place, so each person has to do their own." },
          } },
        { id: "spare", do: "Make sure you cannot lock yourself out",
          text: "Do this before you make it required for everyone.",
          mail: {
            google: { text: "Have two administrators, each with their own login. Each one turns on 2-Step Verification for themselves, then prints a set of backup codes and keeps them somewhere safe that is not their email." },
            microsoft: { text: "Have two administrators, each with their own login and their own phone, so that one can reset the other. Keep the sign-in method for one of them somewhere safe at the office." },
            personal: { text: "After turning on the second step, save the backup or recovery codes your provider gives you. Print them. Do not keep them in the same email account." },
            other: { text: "Have two people who can manage the email system. Save any backup or recovery codes on paper, away from the email account." },
          } },
        { id: "tell", do: "Give everyone a week’s notice",
          text: "Say what is changing, when, and who to ask. The message is written for you.", kit: "two-step" },
        { id: "setup", do: "Help each person set it up",
          text: "Doing it together at a staff meeting takes about ten minutes a person and saves a lot of messages.",
          mail: {
            google: { path: ["Security", "Authentication", "2-step verification"], link: ADMIN_G, text: "First tick “Allow users to turn on 2-Step Verification”, leave enforcement off, and save. Each person can then turn it on in their own Google Account, under Security & sign-in." },
            microsoft: { text: "Each person installs the free Microsoft Authenticator app and adds it on their security info page. Do this before the next step, because there is no grace period.", link: { name: "Open your security info page", url: "https://mysignins.microsoft.com/security-info" } },
            personal: { text: "Gmail: open your Google Account, then Security & sign-in, then Turn on 2-Step Verification. Outlook.com or Hotmail: go to account.microsoft.com/security, then Manage how I sign in, then Two-step verification. Other providers: look in the account’s security settings.", link: GOOGLE_ME },
            other: { text: "Look in your email system’s security settings for “two-factor”, “two-step” or “multi-factor”. An authenticator app is better than codes by text." },
          } },
        { id: "check-who", do: "See who has not done it yet",
          text: "Chase them before the start date, not after.",
          mail: {
            google: { path: ["Reporting", "User Reports", "Security"], link: ADMIN_G, text: "Look at the “2-Step Verification enrollment” column. It can be up to two days behind." },
            microsoft: { path: ["Entra ID", "Users", "Choose a person", "Authentication methods"], link: ENTRA, text: "Anyone with no app listed still has to set it up." },
            personal: { text: "Ask each person to show you the setting, or to send a screenshot of it." },
          } },
        { id: "require", do: "Make it required",
          text: "Until this step is done, it is optional, and the one person who skipped it is the way in.",
          mail: {
            google: { path: ["Security", "Authentication", "2-step verification", "Enforcement"], link: ADMIN_G, text: "Choose “Turn on enforcement from date” and pick your day. Give new users an enrollment period of one week. Anyone who has not set it up by then will not be able to sign in." },
            microsoft: { path: ["Entra ID", "Overview", "Properties", "Manage security defaults"], link: ENTRA, text: "First check your scanner and any old mail programs, because those that sign in with only a password will stop sending. Then choose Enabled and save. If the page says you are already protected, you are done. If it says you use Conditional Access, which is a set of custom sign-in rules, leave that on and ask your IT helper to require the second step there." },
            personal: { text: "Personal accounts cannot be made to use it. Agree it as a rule in writing. Better still, move to Google Workspace or Microsoft 365. Both have a free plan for nonprofits that qualify." },
            other: { text: "Find the setting that makes it compulsory for every user. If there is not one, agree it as a rule in writing." },
          } },
      ],
      check: "Open a private browser window and sign in to work email. After your password, you should be asked for a second step. Ask two other people to try the same thing.",
      watch: [
        { on: ["microsoft"], text: "Microsoft 365 does not ask for the second step every time. If it does not ask in your test, check that security defaults are on and that the person has the app set up." },
        { text: "Nobody genuine will ever ask for the code. If someone phones or texts asking for one, it is a scam." },
        { text: "Codes by text are weaker than an app, but far better than nothing. Use them where an app is not offered." },
      ],
      guides: [
        { name: "Google: Deploy 2-Step Verification", url: "https://knowledge.workspace.google.com/admin/security/deploy-2-step-verification", on: ["google"] },
        { name: "Microsoft: Security defaults in Microsoft Entra ID", url: "https://learn.microsoft.com/en-us/entra/fundamentals/security-defaults", on: ["microsoft"] },
        { name: "Google: Turn on 2-Step Verification", url: "https://support.google.com/accounts/answer/185839?hl=en", on: ["personal"] },
        { name: "Microsoft: Two-step verification for a personal account", url: "https://support.microsoft.com/en-us/accounts-billing/security/how-to-use-two-step-verification-with-your-microsoft-account", on: ["personal"] },
      ],
    },

    "mfa-other": {
      title: "Turn on a second step for money, donor and social accounts",
      result: "A leaked password will not reach your bank, your donors or your public pages.",
      time: "2 to 3 hours", cost: "Usually free", who: "Director or bookkeeper",
      quick: "Do the bank first. Sign in, open the security settings, and turn on the second step for your own login.",
      steps: [
        { id: "list", do: "List the accounts that would hurt to lose",
          text: "Bank, payroll, accounting, donation page, donor database, file storage, website, the company where your web address is registered, and every social media page. Note who has a login to each." },
        { id: "bank", do: "Start with the bank and payroll",
          text: "Turn on the second step for every person with a login. While you are there, ask the bank to turn on alerts for new payees, transfers and sign-ins from new devices." },
        { id: "rest", do: "Work down the rest of the list",
          text: "The setting is nearly always under Security or Sign-in. Choose an authenticator app where you can. These are the usual places:",
          each: [
            { name: "PayPal", path: ["Settings", "Security", "2-step verification", "Set Up"] },
            { name: "QuickBooks", path: ["Intuit Account", "Sign in & security", "2-step verification"], text: "Each person has to turn on their own." },
            { name: "Gusto", path: ["Settings", "My profile", "Security"], text: "The primary administrator can require it for the other administrators." },
            { name: "Facebook business account", path: ["Meta Business Suite", "Settings", "Business portfolio info", "Business options"], text: "Set two-factor authentication to Everyone. You need full control of the account to see it." },
          ] },
        { id: "own", do: "Give each person their own login",
          text: "A shared login means a shared code, and nobody can tell who did what. Most services let you add users at no cost. Where they do not, keep the login in a password manager." },
        { id: "refuse", do: "Deal with any that do not offer it",
          text: "Ask the provider in writing when they will. Until then use a long password that is used nowhere else, and note it as a known risk." },
      ],
      check: "Sign out of the bank, payroll and donor database, then sign in again. Each one should ask for a second step.",
      watch: [
        { text: "Do not tie every account to one person’s phone. If that phone is lost, so is your access. Set up a second administrator on each service." },
        { text: "Type the bank’s address yourself or use a bookmark. Fake sign-in pages turn up in search ads, and a second step will not protect you if you type the code into one." },
      ],
      guides: [
        { name: "PayPal: Set up 2-step verification", url: "https://www.paypal.com/us/cshelp/article/help167" },
        { name: "Intuit: Two-step verification", url: "https://quickbooks.intuit.com/learn-support/en-us/help-article/security-risk/verify-account-multi-factor-authentication/L2Xp0GNiT_US_en_US" },
        { name: "Gusto: Set up 2-step verification", url: "https://support.gusto.com/article/106622317100000/set-up-manage-and-troubleshoot-2-step-verification" },
      ],
    },

    passwords: {
      title: "Move the team to a password manager",
      result: "Every account gets its own long password, and nobody has to remember them.",
      time: "3 to 4 hours, spread over two weeks", cost: "Usually a small monthly fee per person", who: "Director, with one helper",
      quick: "Change the passwords for your email and your bank to ones you use nowhere else. Four or more random words in a row works well.",
      steps: [
        { id: "choose", do: "Choose one made for teams",
          text: "You need shared folders and an administrator view, so that access can be removed when someone leaves. 1Password, NordPass and Proton Pass all advertise nonprofit pricing. We have no link to any of them. Ask for the price for your number of people before you decide." },
        { id: "own", do: "Set it up with two administrators",
          text: "Use a master password of at least 15 characters, and turn on a second sign-in step for the manager itself. Print the recovery or emergency kit and lock it away." },
        { id: "try", do: "Try it with two people for a few days",
          text: "Install it on their computers and phones. Fix the snags now, so that the rest of the team gets a smooth start." },
        { id: "shared", do: "Move the shared logins in first",
          text: "Bank, social media, website, Wi-Fi. Put each one in a shared folder that only the right people can open. As you add each one, change its password and let the manager create the new one." },
        { id: "team", do: "Bring in everyone else",
          text: "Send the message below, then sit down with each person for fifteen minutes. Ask them to replace a password each time they sign in somewhere, starting with email.", kit: "password-manager" },
        { id: "old", do: "Get rid of the old lists",
          text: "Shred the notebook, delete the spreadsheet, and turn off password saving in the browser. If you exported passwords to a file to move them, delete that file and empty the trash, because anyone can read it." },
      ],
      check: "Ask two people to sign in to a shared account. They should open the password manager, not a drawer, a spreadsheet or a message.",
      watch: [
        { text: "The master password usually cannot be reset by the company. That is why you need the printed kit and a second administrator." },
        { text: "Do not make people change passwords on a schedule. U.S. government guidance is to change one when there is a sign it was exposed. Forced changes lead to weaker passwords." },
      ],
      guides: [
        { name: "1Password for nonprofits", url: "https://1password.com/for-non-profits/" },
        { name: "NordPass for nonprofits", url: "https://nordpass.com/nonprofit-password-manager/" },
        { name: "Proton: Nonprofit discount", url: "https://proton.me/business/nonprofit-discount" },
      ],
    },

    leavers: {
      title: "Close accounts on the day someone leaves",
      result: "Nobody keeps a way in after they have gone.",
      time: "1 hour to set up, then up to 1 hour per person", cost: "Free", who: "Whoever handles onboarding",
      quick: "Open the user list in your email system. If you see anyone who has left, block their sign-in today.",
      steps: [
        { id: "review", do: "Find the accounts that should not be there",
          text: "Check email first, then the donor database, file storage, website, web address account and social media.",
          mail: {
            google: { path: ["Directory", "Users"], link: ADMIN_G },
            microsoft: { path: ["Users", "Active users"], link: ADMIN_M },
          } },
        { id: "keep", do: "Decide who gets their email and files",
          text: "Decide this before the last day if you can, because donors and partners will keep writing to the old address. If someone leaves suddenly or on bad terms, block them first and decide afterwards." },
        { id: "block", do: "Block their sign-in",
          text: "Block first. Delete only after you have saved what you need.",
          mail: {
            google: { path: ["Directory", "Users", "More options", "Suspend user"], link: ADMIN_G, text: "This stops them signing in, and keeps their files and email. Reset their password too, so that open sessions end. New email to a suspended account is refused, so do the next step the same day." },
            microsoft: { path: ["Users", "Active users", "Choose the person"], link: ADMIN_M, text: "In this order: Reset password, then Sign out of all sessions (on the Account tab), then Block sign-in. Blocking alone can take up to a day." },
            personal: { text: "You cannot close a personal account. Remove it from shared files, calendars, groups and mailing lists, and tell your contacts the new address. This is a good reason to move to work accounts." },
            other: { text: "Reset the password, sign the person out of all devices, then turn the account off." },
          } },
        { id: "mail", do: "Send their new email to someone else",
          text: "Tell that person to expect it, and to look out for payment or donor messages.",
          mail: {
            google: { path: ["Apps", "Google Workspace", "Gmail", "Routing", "Email forwarding using recipient address map"], link: ADMIN_G, text: "Add the old address and the address that should get the mail. Send a test message to check that it arrives." },
            microsoft: { path: ["Users", "Active users", "Choose the person", "Mail", "Convert to shared mailbox"], link: ADMIN_M, text: "Do this while they still have a license. Then give a colleague access to the shared mailbox. Do not delete the account afterwards, because the mailbox depends on it." },
          } },
        { id: "shared", do: "Change every shared password they knew",
          text: "Bank, social media, Wi-Fi, alarm code. Collect keys and devices, and remove work email from their own phone." },
        { id: "routine", do: "Make it routine",
          text: "Print the checklist and use it on every last day, including volunteers, interns and board members.", kit: "leaving" },
      ],
      check: "Compare the user list with your current staff and volunteer list. Every name on the first should be on the second.",
      watch: [
        { on: ["google"], text: "Deleting a user also deletes files you have not moved to someone else. A deleted user can be brought back for only 20 days." },
        { on: ["microsoft"], text: "If you remove the license without converting the mailbox, the email is erased for good after 30 days." },
        { text: "If the person is leaving on bad terms, or there may be a legal dispute, keep everything and speak to a lawyer before deleting." },
      ],
      guides: [
        { name: "Google: Suspend a user temporarily", url: "https://knowledge.workspace.google.com/admin/users/suspend-a-user-temporarily", on: ["google"] },
        { name: "Google: Redirect or forward a user’s mail", url: "https://knowledge.workspace.google.com/admin/gmail/advanced/redirect-or-forward-gmail-messages-to-another-user", on: ["google"] },
        { name: "Microsoft: Remove a former employee and secure data", url: "https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/remove-former-employee?view=o365-worldwide", on: ["microsoft"] },
      ],
    },

    admin: {
      title: "Limit administrator access and keep it separate",
      result: "One careless click on an everyday account cannot take over everything.",
      time: "About 1 hour", cost: "Usually free. A second account may need a license", who: "Whoever manages your email",
      quick: "Look at the list of administrators in your email system. Make sure you know every name on it.",
      steps: [
        { id: "list", do: "See who has administrator access",
          text: "Check email first, then files, website, donor database, accounting and social media.",
          mail: {
            google: { path: ["Account", "Admin roles", "Super Admin", "View admins"], link: ADMIN_G },
            microsoft: { path: ["Role assignments", "Global Administrator", "Assigned"], link: ADMIN_M },
          } },
        { id: "two", do: "Keep two named people",
          text: "Two, so that one can cover for the other. Check that both can sign in before you change anyone else." },
        { id: "remove", do: "Move everyone else to ordinary access",
          text: "They keep their email and files. They lose only the power to change other people’s accounts.",
          mail: {
            google: { path: ["Directory", "Users", "Choose the person", "Admin roles and privileges"], link: ADMIN_G, text: "Turn the role off and save. You cannot remove your own, so the other administrator does that." },
            microsoft: { path: ["Users", "Active users", "Choose the person", "Manage roles"], link: ADMIN_M, text: "Clear every administrator role, so the person is an ordinary user again, and save." },
          } },
        { id: "separate", do: "Give each administrator an everyday account",
          text: "They use the everyday one for email and browsing, and sign in as administrator only to change a setting. Name it clearly, such as admin-sam@." },
        { id: "protect", do: "Protect the administrator accounts",
          text: "Require the second sign-in step. Use an app or a security key rather than codes by text. Add a recovery email and phone that belong to that person alone." },
        { id: "laptops", do: "Do the same on laptops",
          text: "First create a separate administrator account on the computer, and sign in to it once to prove that it works. Then change the everyday account so that it cannot install software.",
          on: {
            windows: { path: ["Settings", "Accounts", "Other users"], text: "Choose the person, then Change account type." },
            mac: { path: ["System Settings", "Users & Groups"], text: "Select the info button beside the person, and turn off “Allow this user to administer this computer”." },
          } },
      ],
      check: "The list shows two names, both of them expected, and both use a different account for daily email.",
      watch: [
        { text: "Never remove the last working administrator. Sign in with the second account first, to prove that it works." },
        { text: "Outside IT companies often have administrator access. Ask them for one named account per person, with a second sign-in step." },
      ],
      guides: [
        { name: "Google: Security best practices for administrator accounts", url: "https://knowledge.workspace.google.com/admin/users/security-best-practices-for-administrator-accounts", on: ["google"] },
        { name: "Microsoft: About admin roles", url: "https://learn.microsoft.com/en-us/microsoft-365/admin/add-users/about-admin-roles?view=o365-worldwide", on: ["microsoft"] },
      ],
    },

    updates: {
      title: "Turn on automatic updates and retire old devices",
      result: "The holes criminals already know about get closed without anyone thinking about it.",
      time: "10 to 15 minutes per device", cost: "Free, unless a device needs replacing", who: "Each person, with one helper",
      quick: "Update the device you are using now, and restart it.",
      steps: [
        { id: "list", do: "List every device used for work",
          text: "Computers, phones and tablets, including personal ones. Note who has it and which system it runs. One row per device is enough.", kit: "devices" },
        { id: "computers", do: "Turn on automatic updates on computers",
          text: "Do this on each one. Browsers such as Chrome and Edge update themselves, but only finish when they are closed and reopened.",
          on: {
            windows: { path: ["Settings", "Windows Update"], text: "Install anything waiting. Turn on “Get the latest updates as soon as they’re available”. Under Advanced options, also turn on updates for other Microsoft products." },
            mac: { path: ["System Settings", "General", "Software Update", "Automatic Updates"], text: "Select the info button, then turn on downloading and installing updates, and Security Responses." },
            chromebook: { path: ["Settings", "About ChromeOS", "Additional details"], text: "Chromebooks update themselves when restarted. This page shows the date when updates end for that model." },
          } },
        { id: "phones", do: "Do the same on phones and tablets",
          text: "Any phone that opens work email counts.",
          on: {
            iphone: { path: ["Settings", "General", "Software Update", "Automatic Updates"] },
            android: { path: ["Settings", "System", "Software updates"], text: "The names vary by maker. Look for “Software update”." },
          } },
        { id: "old", do: "Find the devices that no longer get updates",
          text: "They cannot be made safe, however carefully they are used.",
          on: {
            windows: { path: ["Settings", "System", "About"], text: "If it says Windows 10, regular support ended on October 14, 2025. See whether the computer can move to Windows 11. If it cannot yet, enroll it in Extended Security Updates while you plan a replacement. For computers that people own themselves, that runs to October 12, 2027 and can be free. Computers joined to your organization’s systems need the paid version." },
            mac: { path: ["Apple menu", "About This Mac"], text: "If Software Update offers nothing newer and the Mac is more than about seven years old, plan to replace it." },
          } },
        { id: "restart", do: "Agree a weekly restart",
          text: "Updates often wait for one. Friday afternoon is a good habit." },
      ],
      check: "Pick three devices at random. Each should say it is up to date, with a check in the past week.",
      watch: [
        { text: "Real updates come from the device’s own settings. A web page that says you need an update is a trick." },
        { text: "Do not forget the website. If it runs on WordPress, turn on automatic updates there too, and remove plugins you do not use." },
      ],
      guides: [
        { name: "Microsoft: Windows 10 Extended Security Updates", url: "https://www.microsoft.com/en-us/windows/extended-security-updates", device: ["windows"] },
        { name: "Apple: Software Update settings on Mac", url: "https://support.apple.com/guide/mac-help/software-update-settings-on-mac-mchla7037245/mac", device: ["mac"] },
        { name: "Google: Chromebook update schedule", url: "https://support.google.com/chromebook/answer/9367166?hl=en", device: ["chromebook"] },
        { name: "Apple: Update your iPhone or iPad", url: "https://support.apple.com/en-us/118575" },
        { name: "Google: Check and update your Android version", url: "https://support.google.com/android/answer/7680439?hl=en" },
      ],
    },

    devices: {
      title: "Lock and encrypt every laptop and phone",
      result: "A lost laptop costs you a laptop, and not your donors’ details.",
      time: "15 to 20 minutes per device", cost: "Free on most devices", who: "Each person, with one helper",
      quick: "Set a PIN or fingerprint on your phone and your laptop, with an automatic lock after five minutes.",
      steps: [
        { id: "lock", do: "Set a lock on every device",
          text: "A PIN, password, fingerprint or face, with the screen locking itself after five minutes or less." },
        { id: "keys", do: "Decide where recovery keys will be kept",
          text: "Encryption comes with a long recovery key. If the password and the key are both lost, the files are gone for good. Keep the keys in your password manager, or on paper in a locked drawer. Back up important files before you start." },
        { id: "encrypt", do: "Turn on encryption",
          text: "It runs in the background, and people will not notice a difference. Phones do it by themselves once they have a passcode.",
          on: {
            windows: { path: ["Settings", "Privacy & security", "Device encryption"], text: "If you do not see it, sign in as the computer’s administrator and look again. On Pro editions, search the Start menu for “Manage BitLocker”. Then check that you can find the key: aka.ms/myrecoverykey for a personal account, or aka.ms/aadrecoverykey for a work account." },
            mac: { path: ["System Settings", "Privacy & Security", "FileVault"], text: "Follow the choice your Mac offers for the recovery key, and make sure you can find it before you move on." },
            chromebook: { text: "Chromebooks are encrypted already. There is nothing to turn on." },
          } },
        { id: "find", do: "Turn on “find my device”",
          text: "This has to be on before the device goes missing. It lets you lock or erase it from somewhere else. On devices you own, use an account that the organization controls where you can.",
          on: {
            windows: { path: ["Settings", "Privacy & security", "Find my device"], text: "It works only with a personal Microsoft account. If the laptop uses a work account, skip this. Encryption is what protects you." },
            mac: { path: ["System Settings", "Your name", "iCloud", "See All", "Find My Mac"] },
            iphone: { path: ["Settings", "Your name", "Find My"], text: "Also turn on Stolen Device Protection, under Face ID & Passcode." },
            android: { path: ["Settings", "Security", "Find Hub"], text: "Check that “Allow device to be located” is on. The place varies a little by maker." },
          } },
        { id: "virus", do: "Check virus protection on Windows",
          text: "It is built in and free. You need only one antivirus program, so remove old trial versions.",
          on: { windows: { path: ["Windows Security", "Virus & threat protection"], text: "Real-time protection should be on." } }, only: ["windows"] },
        { id: "note", do: "Write it down",
          text: "Add “locked”, “encrypted” and “where the key is” to your device list.", kit: "devices" },
      ],
      check: "Open the same settings again on each laptop. Encryption should say it is on, and you should be able to put your hand on the recovery key.",
      watch: [
        { text: "Never save the recovery key only on the computer it unlocks." },
        { text: "Files on USB sticks and external drives are not protected by any of this. If you must use one for donor or client records, encrypt it or lock it away." },
      ],
      guides: [
        { name: "Microsoft: Device encryption in Windows", url: "https://support.microsoft.com/en-us/windows/security/encryption/device-encryption-in-windows", device: ["windows"] },
        { name: "Microsoft: Find your BitLocker recovery key", url: "https://support.microsoft.com/en-us/windows/security/encryption/find-your-bitlocker-recovery-key", device: ["windows"] },
        { name: "Apple: Protect data on your Mac with FileVault", url: "https://support.apple.com/guide/mac-help/protect-data-on-your-mac-with-filevault-mh11785/mac", device: ["mac"] },
        { name: "Apple: Stolen Device Protection for iPhone", url: "https://support.apple.com/en-us/120340" },
      ],
    },

    network: {
      title: "Secure the router and give visitors their own Wi-Fi",
      result: "A visitor’s laptop, or a password printed on a sticker, no longer reaches your files.",
      time: "About 1 hour", cost: "Free, unless the router is too old", who: "A tech-minded volunteer, or your internet provider",
      quick: "Photograph the label on the router. It shows the model, the address to sign in, and the password that needs changing.",
      steps: [
        { id: "in", do: "Sign in to the router",
          text: "Use the app from your internet provider or the router’s maker, or type the address from the label into a browser. If you cannot get in, call the provider. They can usually do all of this with you by phone." },
        { id: "admin", do: "Change the administrator password",
          text: "This is the password for the router’s settings, not the one for the Wi-Fi. Save the new one in your password manager." },
        { id: "age", do: "Update it, and check its age",
          text: "Turn on automatic updates if there is a choice. Search the web for the model number and “end of life”. If the maker has stopped updating it, replace it. The FBI has warned that criminals look for routers like these." },
        { id: "wifi", do: "Lock down the staff Wi-Fi",
          text: "Set the security to WPA3, or WPA2 if that is the best it has. Choose a long new password, and give it only to staff." },
        { id: "guest", do: "Turn on the guest network",
          text: "Give it its own name and password. Use it for visitors, volunteers’ own phones, and gadgets such as TVs and cameras." },
        { id: "off", do: "Turn off what you do not need",
          text: "Look for three switches in the settings and turn them off: remote management, WPS and UPnP. They make connecting easier, for strangers too." },
      ],
      check: "Join the guest Wi-Fi with a phone. You should reach the internet, but not the office printer or shared files.",
      watch: [
        { text: "Everyone gets disconnected when the Wi-Fi password changes. Pick a quiet time, and do not forget the printer." },
        { text: "Pressing the reset button on the router brings the factory password back. Check it again after any reset." },
      ],
      guides: [
        { name: "FTC: How To Secure Your Home Wi-Fi Network", url: "https://consumer.ftc.gov/articles/how-secure-your-home-wi-fi-network" },
        { name: "FBI: Criminals target end-of-life routers", url: "https://www.ic3.gov/PSA/2025/PSA250507" },
      ],
    },

    phishing: {
      title: "Run a 30-minute session on scam messages",
      result: "People spot more of them, and tell you at once when one gets through.",
      time: "1 hour to prepare, 30 minutes together", cost: "Free", who: "Director, or any confident volunteer",
      quick: "Send the team one line: “If a message seems odd, or you clicked something, tell me right away. You will never be in trouble for it.”",
      steps: [
        { id: "person", do: "Decide who people tell",
          text: "One name, a backup, and a phone number. Write it where everyone can see it." },
        { id: "collect", do: "Collect three real examples",
          text: "Ask the team to send you screenshots of odd messages they have had. Your own examples work far better than stock ones." },
        { id: "run", do: "Run the session",
          text: "The outline has timings, what to say, and five signs to look for. You do not need to be an expert.", kit: "session" },
        { id: "button", do: "Show everyone the report button",
          text: "Have each person find it on their own screen before they leave.",
          mail: {
            google: { path: ["Open the message", "More (three dots, beside Reply)", "Report phishing"], text: "This is Gmail on a computer." },
            microsoft: { path: ["Select the message", "Report", "Report phishing"], text: "This is in current versions of Outlook, on computers and phones." },
            personal: { text: "Gmail on a computer: open the message, choose the three dots beside Reply, then Report phishing. Outlook: select the message, then Report, then Report phishing." },
          } },
        { id: "filter", do: "Turn up the built-in filters",
          text: "Your email system can warn people about look-alike senders and risky attachments.",
          mail: {
            google: { path: ["Apps", "Google Workspace", "Gmail", "Safety"], link: ADMIN_G, text: "Turn on the options under Attachments, Links and Spoofing, and let future recommended settings apply automatically." },
            microsoft: { path: ["Email & collaboration", "Policies & rules", "Threat policies", "Preset Security Policies"], link: DEFENDER, text: "Turn on Standard protection for all recipients." },
            personal: { text: "Personal accounts filter messages for you, and there is little more to set." },
          } },
        { id: "repeat", do: "Put the next one in the calendar",
          text: "Once a year, and as part of welcoming anyone new." },
      ],
      check: "A week later, ask someone who was there: “Who do you tell if you clicked a bad link?” They should answer without thinking.",
      watch: [
        { text: "Never shame anyone for clicking. The person who stays quiet costs you far more than the person who clicks." },
        { text: "Good spelling proves nothing now. Teach people to question the request: is it urgent, secret, about money, or asking for a password or code?" },
      ],
      guides: [
        { name: "Google: Avoid and report phishing emails", url: "https://support.google.com/mail/answer/8253?hl=en", on: ["google", "personal"] },
        { name: "Microsoft: Report messages in Outlook", url: "https://learn.microsoft.com/en-us/defender-office-365/submissions-outlook-report-messages", on: ["microsoft"] },
        { name: "Google Jigsaw: Phishing quiz", url: "https://phishingquiz.withgoogle.com/" },
      ],
    },

    payments: {
      title: "Make “call before you pay” a rule",
      result: "A convincing email is no longer enough to move your money.",
      time: "About 1 hour", cost: "Free", who: "Director and bookkeeper",
      quick: "Tell whoever pays the bills: “Never change bank details because of an email, even one from me. Call first.”",
      steps: [
        { id: "rule", do: "Adopt the one-page rule",
          text: "Put in your names and your limit, and have everyone who handles money sign it.", kit: "payment-rule" },
        { id: "numbers", do: "Build a list of trusted phone numbers",
          text: "Take them from contracts and old invoices, not from recent emails. Include suppliers, payroll, the bank, and your own director and board treasurer." },
        { id: "second", do: "Ask for a second approver",
          text: "Pick an amount that would hurt, such as $1,000. Many banks can require two people for transfers online. Ask yours to turn it on." },
        { id: "alerts", do: "Turn on bank alerts",
          text: "New payee, transfer sent, changed contact details. Send them to two people." },
        { id: "practice", do: "Try it once",
          text: "Send your bookkeeper a pretend “please update our bank details” email, after telling them that a test is coming this month. Thank them when they call." },
      ],
      check: "Ask your bookkeeper what they would do if a supplier emailed new bank details today. The answer should be: “Call the number we already have.”",
      watch: [
        { text: "The number in the message belongs to the scammer. So does the number in the signature." },
        { text: "A voice on the phone can be faked too. You make the call, to a number you already had." },
        { text: "If money has gone, call your bank’s fraud team at once and ask for a recall. Then report it at ic3.gov. Report it whatever the amount." },
      ],
      guides: [
        { name: "FBI: Business Email Compromise", url: "https://www.ic3.gov/CrimeInfo/BEC" },
      ],
    },

    dmarc: {
      title: "Stop strangers sending email in your name",
      result: "Fakes that use your exact address get blocked, and your real email is more likely to arrive.",
      time: "2 to 4 hours of work, spread over 4 to 8 weeks", cost: "Free", who: "An IT helper or your web host",
      quick: "Send the ready-made message to whoever looks after your website address. They will know what it means.",
      steps: [
        { id: "ask", do: "Ask for help with this one",
          text: "It means changing settings where your web address is registered. A mistake can stop your email, so it is worth having someone who has done it before. Your part is steps 1 and 2. The rest is written for them.", kit: "email-helper" },
        { id: "senders", do: "List everything that sends email as you",
          text: "Newsletter, donation page, event tickets, website forms, accounting. Miss one and its messages may be blocked later." },
        { id: "spf", do: "Publish one SPF record",
          text: "It lists who may send for you. You can have only one. If there is one already, edit it. Add only the services that tell you to, because too many will break it. The limit is ten lookups, which a free online SPF checker will count.",
          mail: {
            google: { text: "For Google alone, the record is a TXT record on your main address:", copy: "v=spf1 include:_spf.google.com ~all" },
            microsoft: { text: "For Microsoft 365 alone, the record is a TXT record on your main address. Add your other senders before you use it.", copy: "v=spf1 include:spf.protection.outlook.com -all" },
          } },
        { id: "dkim", do: "Turn on DKIM signing",
          text: "It adds a seal that shows a message is really yours. Turn it on in each sending service too.",
          mail: {
            google: { path: ["Apps", "Google Workspace", "Gmail", "Authenticate email"], link: ADMIN_G, text: "Generate a 2048-bit record, add it where your web address is registered, then come back and choose Start authentication." },
            microsoft: { path: ["Email & collaboration", "Policies & rules", "Threat policies", "Email authentication settings", "DKIM"], link: DEFENDER, text: "Copy the two records it shows, add them where your web address is registered, then turn signing on. Copy them exactly, because they differ for every organization." },
          } },
        { id: "watch", do: "Wait two days, then start DMARC in watch mode",
          text: "This asks other mail systems to report who is sending as you. It blocks nothing yet. If there is a DMARC record already, change that one, because a second one breaks both. If not, add a TXT record named _dmarc, with your own reporting address:",
          copy: "v=DMARC1; p=none; rua=mailto:dmarc@example.org" },
        { id: "enforce", do: "After a few weeks, start blocking",
          text: "When the reports show that all your real senders pass, change p=none to p=quarantine, which sends fakes to spam. Move to p=reject only when nothing genuine is failing, because rejected mail never arrives." },
      ],
      check: "Send a message to a Gmail address you do not normally write to. Open it on a computer, choose the three dots, then “Show original”. SPF, DKIM and DMARC should all say PASS.",
      watch: [
        { text: "This stops your exact address being copied. It does not stop look-alikes, such as a swapped letter, so keep the “call before you pay” rule." },
        { text: "If you add a new newsletter or ticket service later, add it to these records first." },
      ],
      guides: [
        { name: "Google: Recommended DMARC rollout", url: "https://knowledge.workspace.google.com/admin/security/recommended-dmarc-rollout", on: ["google"] },
        { name: "Google: Set up DKIM", url: "https://knowledge.workspace.google.com/admin/security/set-up-dkim", on: ["google"] },
        { name: "Microsoft: Set up DKIM", url: "https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dkim-configure", on: ["microsoft"] },
        { name: "Microsoft: Set up DMARC", url: "https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dmarc-configure", on: ["microsoft"] },
      ],
    },

    backups: {
      title: "Set up a separate backup and test it",
      result: "Ransomware, a spill or a wrong click becomes a bad afternoon, not the end of your records.",
      time: "2 to 4 hours, then 30 minutes for each test", cost: "A drive, or a monthly service", who: "Whoever looks after your files",
      quick: "Copy your donor list, accounts and grant files to an external drive, and lock it in a drawer, because anyone who finds it can read it. It is a stopgap until the steps below are done.",
      steps: [
        { id: "list", do: "List what you could not run without",
          text: "Donor records, accounts, grant files, client records, contracts, photos. Note where each one is kept, including anything on one person’s laptop." },
        { id: "cloud", do: "Back up your email and shared files",
          text: "Files in the cloud are copied to all your devices, and so are mistakes. You need a copy that a deletion cannot reach.",
          mail: {
            google: { path: ["Data", "Data import & export", "Data export"], link: ADMIN_G, text: "This copies most of your organization’s data. You need to be a super administrator with 2-Step Verification on. It usually takes about three days, and can take two weeks. Download it within 60 days of starting, because Google deletes it. For a daily copy, use a paid backup service made for Google Workspace." },
            microsoft: { text: "Use a paid backup service made for Microsoft 365. Microsoft sells one, charged by the amount stored, and there are others. “Restore your OneDrive” can undo the past 30 days, which helps but is not a backup." },
            personal: { text: "Gmail and Google Drive: use Google Takeout to download a copy, and repeat it every few months. Other providers have a similar export.", link: { name: "Open Google Takeout", url: "https://takeout.google.com/" } },
            other: { text: "Ask your provider how far back they can restore a deleted file, and how you take your own copy." },
          } },
        { id: "computers", do: "Back up the computers that hold files",
          text: "Skip this if everything really is in the cloud. Use an external drive at least twice the size of the computer’s storage.",
          on: {
            windows: { path: ["Control Panel", "System and Security", "File History"], text: "Plug in the drive first, then turn File History on. It covers Documents, Pictures, Desktop and similar folders." },
            mac: { path: ["System Settings", "General", "Time Machine", "Add Backup Disk"], text: "Choose to encrypt the backup and save that password. The drive may be erased when you set it up, so use an empty one." },
            chromebook: { text: "Keep files in Google Drive, and use the step above." },
          } },
        { id: "apart", do: "Keep one copy out of reach",
          text: "Unplug the drive when the backup finishes, and keep it in another building if you can. Ransomware looks for backups it can reach." },
        { id: "other", do: "Do not forget your other systems",
          text: "Export the donor database and the accounts once a month. Ask your web host how the website is backed up." },
        { id: "test", do: "Test it",
          text: "Restore one file and one folder to a different place, and open them. Write down the date and how long it took. Do this at least once a year." },
      ],
      check: "You have opened a file that came from the backup, and you know the date of the last good copy.",
      watch: [
        { text: "A drive that stays plugged in can be locked by ransomware along with everything else." },
        { text: "Backups hold the same private details as the originals. Encrypt them, or lock them away." },
      ],
      guides: [
        { name: "CISA: Back up business data", url: "https://www.cisa.gov/audiences/small-and-medium-businesses/secure-your-business/back-up-business-data" },
        { name: "Google: Export all your organization’s data", url: "https://knowledge.workspace.google.com/admin/migrate/export-all-your-organizations-data", on: ["google"] },
        { name: "Microsoft: Restore your OneDrive", url: "https://support.microsoft.com/en-us/onedrive/restore-your-onedrive", on: ["microsoft"] },
        { name: "Apple: Back up your Mac with Time Machine", url: "https://support.apple.com/en-us/104984", device: ["mac"] },
      ],
    },

    data: {
      title: "List your sensitive data and keep less of it",
      result: "You know what you hold, who can see it, and there is less of it to lose.",
      time: "2 to 3 hours", cost: "Free", who: "Director, with program leads",
      quick: "Think of the most private thing you hold about someone. Go and see who can open it.",
      steps: [
        { id: "list", do: "Fill in the data list",
          text: "One row for each kind of record: what it is, where it is, who can open it, and how long you need it. Include paper and personal laptops.", kit: "data-list" },
        { id: "links", do: "Find files that anyone with the link can open",
          text: "Old sharing links are a common way for private files to get out.",
          mail: {
            google: { path: ["Reporting", "User Reports", "Security"], link: ADMIN_G, text: "The “Anyone with link” column shows who shares this way. Ask them to open those files, choose Share, and change General access to Restricted." },
            microsoft: { path: ["SharePoint admin center", "Policies", "Sharing"], link: ADMIN_M, text: "Set External sharing to “New and existing guests” to stop “Anyone” links. Existing ones may stop working, so tell people first." },
            personal: { text: "In Google Drive or OneDrive, open your most sensitive folders, choose Share, and check who is listed." },
          } },
        { id: "keep", do: "Check what you must keep",
          text: "The IRS says to keep your exemption letter, bylaws and board minutes for good, payroll tax records for at least four years, and most other tax records for at least three. Grant agreements and state law may ask for longer. Keep anything connected to a lawsuit, complaint, audit or investigation, however old." },
        { id: "clear", do: "Delete or shred the rest",
          text: "Start with old client files, copies of ID, and spreadsheets saved in email. Empty the trash. Use a cross-cut shredder for paper." },
        { id: "stop", do: "Stop collecting what you never use",
          text: "Take Social Security numbers, birth dates and ID copies off forms unless a law or funder requires them." },
        { id: "vendors", do: "Ask the companies that hold your data",
          text: "Your donor database and payroll company hold more than you do. Send them the six questions.", kit: "vendor" },
      ],
      check: "Someone asks where client records are kept and who can see them. You can answer from one page.",
      watch: [
        { text: "Deleting a file does not remove it from backups, phones or other people’s email. Aim for less, not zero." },
        { text: "Health records, card numbers and children’s information have their own laws. If you hold any of these, ask a lawyer what applies." },
      ],
      guides: [
        { name: "FTC: Protecting Personal Information", url: "https://www.ftc.gov/business-guidance/resources/protecting-personal-information-guide-business" },
        { name: "IRS: Compliance guide for public charities (records)", url: "https://www.irs.gov/pub/irs-pdf/p4221pc.pdf" },
      ],
    },

    owner: {
      title: "Name a person in charge of cybersecurity",
      result: "There is one name to go to, and the rest of this list actually gets done.",
      time: "30 minutes, then about 1 hour a month", cost: "Free", who: "Director or board chair",
      quick: "Decide who it is, and tell the team by email today.",
      steps: [
        { id: "choose", do: "Choose one person and a backup",
          text: "They do not need to be technical. They need to be organized, trusted, and willing to chase people." },
        { id: "write", do: "Put it in writing",
          text: "The memo says what they decide, what they can ask of others, and how much time they get.", kit: "owner-memo" },
        { id: "handover", do: "Give them this report",
          text: "Ask them to pick the next three fixes, and put a name and date on each." },
        { id: "monthly", do: "Meet for 15 minutes a month",
          text: "Three questions: what got done, what is stuck, and did anything odd happen?" },
        { id: "board", do: "Tell the board once a year",
          text: "Use the printed report and the board note. It takes five minutes on the agenda.", kit: "board" },
      ],
      check: "Ask three people who is in charge of cybersecurity. You hear the same name three times.",
      watch: [
        { text: "Naming someone does not make it their fault when something goes wrong. Say so out loud, or nobody will accept the job." },
        { text: "If an outside company looks after your computers, you still need a name inside. The company does the work. Your person makes sure it happens." },
      ],
      guides: [
        { name: "CISA: Cyber guidance for small businesses", url: "https://www.cisa.gov/cyber-guidance-small-businesses" },
      ],
    },

    plan: {
      title: "Write a one-page incident plan",
      result: "On the worst day, nobody has to work out who to call.",
      time: "About 2 hours, plus a 30-minute practice", cost: "Free", who: "Director and the person in charge of cybersecurity",
      quick: "Write four phone numbers on a card: your bank’s fraud line, your IT helper, your insurer, and your director. Photograph it.",
      steps: [
        { id: "fill", do: "Fill in the one-page plan",
          text: "Most of it is written. You add names, numbers and account references.", kit: "incident-plan" },
        { id: "bank", do: "Find the bank’s fraud number",
          text: "It is on the back of your card. Save it in two phones. With a payment scam, minutes matter." },
        { id: "insurer", do: "Check your insurance",
          text: "See whether you have cyber cover, what it asks you to have in place, and who to call first. Some policies pay only if you use their people." },
        { id: "law", do: "Look up your state’s breach law",
          text: "Every state has one. Write down who has to be told, and how fast. If you hold health records or card numbers, ask what else applies." },
        { id: "print", do: "Print it and share it",
          text: "Keep one copy at the office and one at home with each leader. You may not be able to open a file on the day you need it." },
        { id: "practice", do: "Practice once",
          text: "Take 30 minutes. Read out a story, such as “The director’s email is sending strange messages to donors”, and talk through who does what. Fix the gaps you find." },
      ],
      check: "Two different people can put their hands on a paper copy within a minute.",
      watch: [
        { text: "Do not wipe or throw away an infected computer. It may be evidence, and your insurer may want to see it." },
        { text: "If your email may be hacked, do not use it to talk about the hack. Call instead." },
      ],
      guides: [
        { name: "CISA: I’ve Been Hit By Ransomware!", url: "https://www.cisa.gov/stopransomware/ive-been-hit-ransomware" },
        { name: "FTC: Data Breach Response guide", url: "https://www.ftc.gov/business-guidance/resources/data-breach-response-guide-business" },
        { name: "CISA: Incident Response Plan basics", url: "https://www.cisa.gov/resources-tools/resources/incident-response-plan-irp-basics" },
      ],
    },
  };

  root.CheckPlaybooks = PLAYBOOKS;
  if (typeof module !== "undefined" && module.exports) module.exports = PLAYBOOKS;
})(typeof globalThis !== "undefined" ? globalThis : this);
