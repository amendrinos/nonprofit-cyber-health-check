/*
 * "Hacked right now?" Six situations, each with what to do first. Plain data.
 * Order matters: the first step is always the one that cannot wait.
 */
(function (root) {
  "use strict";

  const IC3 = { name: "Report to the FBI at ic3.gov", url: "https://www.ic3.gov/" };
  const CISA = { name: "Report to CISA", url: "https://www.cisa.gov/report" };
  const BREACH = { name: "FTC: Data Breach Response guide", url: "https://www.ftc.gov/business-guidance/resources/data-breach-response-guide-business" };

  const INCIDENTS = [
    {
      id: "money", name: "Money was sent to a scammer", short: "Money sent", icon: "money",
      first: "Call your bank now. Use the number on your card or statement, and ask for the fraud team.",
      steps: [
        { do: "Say this to the bank", text: "“This payment was fraud. Please recall it now, and contact the bank that received it.” Ask what they need from you in writing. If you paid with gift cards, call the company on the card instead, and keep the cards and the receipt." },
        { do: "Report it at ic3.gov today", text: "Do it whatever the amount. Include the bank details the money went to, the date, the amount and the emails. The FBI can sometimes help freeze a payment, but only if it hears quickly.", links: [IC3] },
        { do: "Stop any more from leaving", text: "Hold other payments to the same payee. Check for new payees, changed payroll details and scheduled transfers." },
        { do: "Find out how it happened", text: "Call the person the message claimed to be from, on a number you already had. If their email or yours was broken into, follow “Someone is in our email or accounts” next." },
        { do: "Call your insurer", text: "Some policies cover payment fraud, and most have a time limit for telling them." },
        { do: "Keep everything", text: "Do not delete the emails. Save them, with the full sender address, and write down what happened and when." },
      ],
    },
    {
      id: "account", name: "Someone is in our email or accounts", short: "Account taken over", icon: "account",
      first: "From a different device, change the password on that account and sign out all other sessions.",
      steps: [
        { do: "Get back in, or shut it down", text: "Work email: ask your administrator to reset the password and sign the person out everywhere. If you are locked out of a personal account, use the official recovery page.",
          links: [{ name: "Google: Secure a hacked account", url: "https://support.google.com/accounts/answer/6294825?hl=en" }, { name: "Microsoft: Recover a hacked account", url: "https://support.microsoft.com/en-us/account-billing/how-to-recover-a-hacked-or-compromised-microsoft-account-24ca907d-bcdf-a44b-4656-47f0cd89c245" }, { name: "Facebook: Recover a hacked account", url: "https://www.facebook.com/help/105487009541643" }, { name: "Instagram: Hacked account", url: "https://www.instagram.com/hacked/" }] },
        { do: "Call your IT helper and your insurer", text: "Do this before you delete anything. They may need the sign-in records." },
        { do: "Turn on the second sign-in step", text: "First remove any phone number, app or recovery email that you do not recognize. The intruder may have added their own." },
        { do: "Look for what they left behind", text: "In email settings, check forwarding, filters or rules, and connected apps. A hidden rule that forwards or deletes mail is very common. Take a screenshot of anything odd, then remove it. Delete any app passwords too, because a new password does not always cancel them. If the account was an administrator, look for new users and new administrators." },
        { do: "Change other passwords", text: "Do the bank first, then anything that used the same password, then anything that sends its reset links to that email." },
        { do: "Warn people by phone or from another account", text: "Tell staff, donors and suppliers not to act on recent messages, above all about money." },
        { do: "Work out what they could see", text: "If the mailbox held personal details about clients, donors or staff, follow “Private information got out” as well." },
        { do: "Report it", text: "If money or personal details were involved, report it to the FBI.", links: [IC3] },
      ],
    },
    {
      id: "files", name: "Files are locked, or there is a ransom note", short: "Ransomware", icon: "files",
      first: "Disconnect the affected computers from Wi-Fi and network cables. Leave them switched on.",
      steps: [
        { do: "Check every other computer", text: "Disconnect any that look affected. If there are several, turn off the network itself. Switch a computer off only if you cannot disconnect it, because that destroys evidence." },
        { do: "Unplug your backups", text: "Disconnect backup drives now, and do not plug them into anything until a helper says it is safe." },
        { do: "Photograph the note", text: "Do not delete it, and do not reply to it. Write down which computers are affected and when you noticed." },
        { do: "Change the main passwords", text: "Use a device that was never affected. Start with administrator accounts and email, and sign out all other sessions." },
        { do: "Call your insurer, then your IT helper", text: "Use the phone. The insurer may send a specialist, and may not cover one you hire yourself." },
        { do: "Report it", text: "CISA and the FBI may know of a way to unlock the files, and they do not charge. CISA answers day and night on 1-844-729-2472.", links: [CISA, IC3, { name: "CISA: Ransomware checklist", url: "https://www.cisa.gov/stopransomware/ive-been-hit-ransomware" }], phone: { name: "Call CISA", number: "+18447292472" } },
        { do: "Do not rush to pay", text: "Paying does not guarantee that you get the files back. Talk to your insurer, a lawyer and the FBI first." },
        { do: "Clean first, then restore", text: "Rebuild the affected computers first. Restore from backup only when a helper says they are clean." },
        { do: "Assume a copy was taken", text: "Many attackers copy files before locking them. Follow “Private information got out” as well." },
      ],
    },
    {
      id: "clicked", name: "Someone clicked a bad link or gave a password", short: "Clicked a bad link", icon: "clicked",
      first: "Thank them for telling you. Then change the password they gave, from a different device.",
      steps: [
        { do: "If they typed a password, change it", text: "Change it everywhere it was used, and sign out all other sessions. If they also gave a code, or approved a prompt, treat it as “Someone is in our email or accounts”." },
        { do: "If they gave card or bank details, call the bank", text: "Ask the bank to block the card or watch the account." },
        { do: "If they opened a file or installed something, disconnect the computer", text: "Turn off Wi-Fi and leave the computer on. Run a full virus scan, or have your IT helper look at it, before it goes back online." },
        { do: "If they let someone control the screen, treat it as serious", text: "Disconnect the computer, and keep it off the internet until an IT helper has checked or reset it. Removing the program they used is not enough. Change passwords from another device. Call the bank, even if online banking was not open." },
        { do: "Report the message, and warn everyone", text: "Use the report button in your email. Then tell the team, because others probably got the same message." },
        { do: "Watch for a week", text: "Look out for sign-in alerts, odd sent messages and new email rules." },
      ],
    },
    {
      id: "device", name: "A laptop or phone is lost or stolen", short: "Lost device", icon: "device",
      first: "Lock it from another device now, while it may still be online.",
      steps: [
        { do: "Lock it and mark it as lost", text: "Do not remove it from your account, because that can switch off the lock that stops a thief using it.",
          links: [{ name: "iPhone, iPad or Mac: iCloud Find", url: "https://www.icloud.com/find" }, { name: "Android: Find Hub", url: "https://www.google.com/android/find" }, { name: "Windows: Your devices", url: "https://account.microsoft.com/devices" }] },
        { do: "If you are not likely to get it back, erase it", text: "Look for it on the map first. If it holds private details and it is not somewhere safe, erase it now. It has to be online and still signed in, and most devices cannot be located once erased." },
        { do: "Call the phone company", text: "If it is a phone, ask them to suspend the number, so that nobody can receive your codes. Do this after you have locked or erased it, because it may need a connection for that." },
        { do: "Change passwords", text: "Do this after you have locked or erased it, because signing it out can stop both from working. If you cannot lock it, do this at once. Start with the email on the device, then the password manager, then the bank." },
        { do: "Report a theft to the police", text: "Give them the serial number, and keep the report number for your insurer." },
        { do: "Work out what was on it", text: "If it was encrypted and locked, you are probably fine, but write that down. If it was not, and it held personal details, follow “Private information got out”." },
      ],
    },
    {
      id: "breach", name: "Private information got out", short: "Data exposed", icon: "breach",
      first: "Stop any more from getting out, and keep the evidence. Then call a lawyer before you tell people.",
      steps: [
        { do: "Close the gap", text: "Turn off the link, take down the page, or lock the account. If an email went to the wrong person, ask them to delete it and to confirm that they have." },
        { do: "Write down the facts", text: "What information, about whom, how many people, which states they live in, when it happened and when you found out." },
        { do: "Call your insurer and a lawyer", text: "Every state has a law about telling people, and many have deadlines. The states where the people live are usually the ones that count. Health records and card numbers have extra rules.",
          links: [{ name: "Privacy Rights Clearinghouse: Breach laws in every state", url: "https://privacyrights.org/resources-tools/reports/data-breach-notification-laws-50-state-survey-2026-edition" }] },
        { do: "Tell the police or the FBI", text: "Do this if it was a crime. Ask whether telling people now would harm the investigation.", links: [IC3] },
        { do: "Tell the people affected", text: "Say what happened, what information it was, what you are doing, and what they can do. Give them a name and number to call. If Social Security numbers were involved, point them to IdentityTheft.gov.", links: [BREACH, { name: "IdentityTheft.gov", url: "https://www.identitytheft.gov/" }] },
        { do: "Choose one person to speak", text: "Everyone else passes questions to them. Do not guess in public, and do not play it down." },
      ],
    },
  ];

  root.CheckIncidents = INCIDENTS;
  if (typeof module !== "undefined" && module.exports) module.exports = INCIDENTS;
})(typeof globalThis !== "undefined" ? globalThis : this);
