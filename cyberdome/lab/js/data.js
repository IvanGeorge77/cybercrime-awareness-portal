/* ==========================================================================
   CyberDome Operations Center – catalog data
   Departments, officers, dialogue, exercise metadata, ranks, achievements.
   Exercise behaviour lives in exercises-*.js / cybershield.js and registers
   a mount() function per exercise id in window.LabExerciseImpl.
   All scenarios and data are fictional teaching material.
   ========================================================================== */
(function () {
  'use strict';

  var DEPARTMENTS = [
    {
      id: 'phishing', officer: 'Alex', role: 'Email Security Officer', title: 'Phishing Hunter',
      color: '#38bdf8', letter: 'PH',
      short: 'Investigate phishing emails, headers, URLs and attachments.',
      dialogue: [
        "Welcome to Email Security. I'm Alex. My department investigates phishing emails, suspicious attachments, malicious links, and email authentication problems.",
        "Every message here is a fictional training case. Inspect the evidence before you decide — then select a mission and let's investigate."
      ],
      intro: 'Email is still the most common way attackers reach people. Learn to read the evidence behind a message, not just its surface.'
    },
    {
      id: 'mobile', officer: 'Maya', role: 'Mobile Security Officer', title: 'SMS Scam Hunter',
      color: '#ffb454', letter: 'MS',
      short: 'Investigate SMS scams, QR codes, UPI fraud and mobile privacy.',
      dialogue: [
        "Welcome to Mobile Security. I'm Maya. Here, you'll learn to identify SMS scams, investigate suspicious QR codes, understand UPI fraud, and protect mobile devices.",
        "Your phone is a computer in your pocket — and a favourite target. Select a mission and let's examine the evidence together."
      ],
      intro: 'Scammers live on phones: fake deliveries, support impersonation and payment tricks. Slow down, inspect, then act.'
    },
    {
      id: 'password', officer: 'Ethan', role: 'Identity Security Officer', title: 'Password Fortress',
      color: '#7cf29c', letter: 'PF',
      short: 'Build strong passwords, master two-factor authentication, and secure accounts.',
      dialogue: [
        "Welcome to Identity Security. I'm Ethan. You'll learn how to create strong passwords, configure two-factor authentication, investigate account compromise, and protect digital identities.",
        "Weak and reused passwords are an open gate. Work through the fortress exercises and leave with accounts that are much harder to break into."
      ],
      intro: 'Passwords open everything. Length, uniqueness and a second factor turn a guessable secret into a fortress.'
    },
    {
      id: 'forensics', officer: 'Ryan', role: 'Digital Forensics Officer', title: 'Cybercrime Detective',
      color: '#ff8a8a', letter: 'CD',
      short: 'Collect evidence, hash files, analyse logs and reconstruct incidents.',
      dialogue: [
        "Welcome to Digital Forensics. I'm Ryan. We'll investigate suspicious websites, analyze digital evidence, inspect logs, calculate file hashes, and reconstruct cyber incidents.",
        "Detectives follow evidence, not hunches. Pick a case and let's build the timeline properly."
      ],
      intro: 'Preserve evidence, prove integrity with hashes, and let logs tell the story of what actually happened.'
    },
    {
      id: 'network', officer: 'Sophia', role: 'Network Security Officer', title: 'Network Defense',
      color: '#8fb7ff', letter: 'ND',
      short: 'Configure firewalls, identify ports, analyse packets and stop intrusions.',
      dialogue: [
        "Welcome to Network Security. I'm Sophia. We'll investigate network traffic, configure firewalls, understand ports, detect intrusions, and protect network infrastructure.",
        "Networks are defended rule by rule and packet by packet. Select a mission and let's harden the perimeter."
      ],
      intro: 'Every service you expose is a door. Learn what the doors are, which should be open, and who is knocking.'
    }
  ];

  var EXERCISES = [
    { id: 'ph-header', dept: 'phishing', title: 'Email Header Analysis', objective: 'Spot sender-identity inconsistencies in raw headers.', briefing: 'A suspicious “IT Services” email landed in a staff inbox. Open its headers and find where the story breaks.' },
    { id: 'ph-url', dept: 'phishing', title: 'URL Investigation', objective: 'Break a URL into components and judge its destination.', briefing: 'Four look-alike links. Dissect each one — HTTPS alone proves nothing about legitimacy.' },
    { id: 'ph-attach', dept: 'phishing', title: 'Attachment Analysis', objective: 'Assess a fictional attachment without opening it.', briefing: 'An unexpected invoice attachment arrived attached to an urgent email. Inspect its metadata safely.' },
    { id: 'ph-inbox', dept: 'phishing', title: 'Phishing Investigation', objective: 'Investigate a full inbox before classifying a message.', briefing: 'Six fictional emails are waiting. Open one, inspect sender, links and any attachment, collect your evidence, then decide.' },
    { id: 'ph-auth', dept: 'phishing', title: 'Email Authentication', objective: 'Interpret SPF, DKIM and DMARC results.', briefing: 'Three messages, three authentication outcomes. Read the results like an analyst.' },
    { id: 'ph-report', dept: 'phishing', title: 'Incident Reporting', objective: 'Turn an investigation into a usable incident report.', briefing: 'You investigated a phishing email in your queue. File the report your security team actually needs.' },
    { id: 'mo-sms', dept: 'mobile', title: 'SMS Scam Investigation', objective: 'Investigate suspicious texts in a phone inbox.', briefing: 'A phone full of texts: deliveries, banks, prizes and jobs. Find the scams before anyone taps a link.' },
    { id: 'mo-qr', dept: 'mobile', title: 'QR Code Safety', objective: 'Inspect where demonstration QR codes really lead.', briefing: 'Two demonstration QR codes, two very different destinations. Scan, inspect the URL, compare.' },
    { id: 'mo-upi', dept: 'mobile', title: 'UPI Scam Prevention', objective: 'Recognise collect-request and PIN tricks.', briefing: 'A simulated UPI app with incoming requests. Your PIN only ever sends money — act accordingly.' },
    { id: 'mo-perms', dept: 'mobile', title: 'App Permission Analysis', objective: 'Apply least-privilege permissions to apps.', briefing: 'A flashlight app wants your contacts, microphone and location. Decide what it actually needs.' },
    { id: 'mo-privacy', dept: 'mobile', title: 'Mobile Privacy Configuration', objective: 'Configure a phone’s security settings correctly.', briefing: 'Set up this fictional phone: screen lock, updates, unknown sources, notifications and more.' },
    { id: 'mo-social', dept: 'mobile', title: 'Social Engineering Simulation', objective: 'Respond safely inside manipulative chats.', briefing: 'Three chat conversations that push for urgent payments, OTPs and clicks. Choose protective responses.' },
    { id: 'pw-create', dept: 'password', title: 'Password Creation', objective: 'Create a strong fictional sample password.', briefing: 'Build a practice password and watch the meter. Use the generator if you wish — never a real password.' },
    { id: 'pw-strength', dept: 'password', title: 'Password Strength Testing', objective: 'Evaluate sample passwords against common weaknesses.', briefing: 'Test these fictional passwords and explain each rating before checking the verdict.' },
    { id: 'pw-2fa', dept: 'password', title: 'Two-Factor Authentication Setup', objective: 'Enable and verify 2FA on a demo account, three ways.', briefing: 'Open the fictional account’s security settings and configure SMS OTP, an authenticator app, and a security key — then test the login.' },
    { id: 'pw-factors', dept: 'password', title: 'MFA Factor Categories', objective: 'Categorise authentication factors correctly.', briefing: 'Something you know, have, or are. Sort each example — two passwords are still only one factor.' },
    { id: 'pw-otp', dept: 'password', title: 'OTP Verification Login', objective: 'Complete a simulated login with OTP, expiry and lockout.', briefing: 'Log in to the demo account: fictional password first, then the one-time code before it expires.' },
    { id: 'pw-totp', dept: 'password', title: 'Authenticator Application (TOTP)', objective: 'Understand time-based one-time passwords.', briefing: 'Pair a simulated authenticator with the demo account and verify live six-digit codes.' },
    { id: 'pw-recovery', dept: 'password', title: 'Account Recovery', objective: 'Recover an account safely using backup methods.', briefing: 'Locked out of the demo account? Work through recovery email, phone, backup codes and your security key.' },
    { id: 'pw-manager', dept: 'password', title: 'Password Manager', objective: 'Organise fictional vault entries and generate passwords.', briefing: 'A session-only demo vault: add, edit, delete and generate. Nothing real is stored anywhere.' },
    { id: 'pw-brute', dept: 'password', title: 'Brute-Force Defense', objective: 'Configure lockout controls against guessing attacks.', briefing: 'Tune the login defences, then run the simulated guessing attack and watch it fail.' },
    { id: 'fo-web', dept: 'forensics', title: 'Website Investigation', objective: 'Document a suspicious fictional website.', briefing: 'A browser window onto a fictional bank look-alike. Inspect domain, certificate and page cues.' },
    { id: 'fo-ip', dept: 'forensics', title: 'IP Investigation', objective: 'Interpret fictional IP records accurately.', briefing: 'Public, private, ISP, ASN, approximate location — what an IP address can and cannot tell you.' },
    { id: 'fo-evidence', dept: 'forensics', title: 'Digital Evidence Collection', objective: 'Build an evidence register with chain of custody.', briefing: 'Collect the artefacts from this fictional incident and register each one properly.' },
    { id: 'fo-hash', dept: 'forensics', title: 'File Hashing (SHA-256)', objective: 'Hash files locally and detect tampering.', briefing: 'Use the Web Crypto API to fingerprint a sample file — then change one character and watch the hash change.' },
    { id: 'fo-meta', dept: 'forensics', title: 'Metadata Analysis', objective: 'Read what fictional file metadata reveals.', briefing: 'Open the metadata of three fictional files and identify what it exposes.' },
    { id: 'fo-logs', dept: 'forensics', title: 'Log Analysis', objective: 'Filter and search login logs for an intrusion.', briefing: 'Twenty fictional login events. Filter, search and find the compromise pattern.' },
    { id: 'fo-network', dept: 'forensics', title: 'Network Investigation', objective: 'Inspect fictional packet records for suspicious flows.', briefing: 'Packet summaries from a fictional network. Find the exfiltration pattern hiding in plain sight.' },
    { id: 'fo-incident', dept: 'forensics', title: 'Incident Response Stages', objective: 'Sequence and choose correctly through an incident.', briefing: 'Work a fictional incident through identification, containment, recovery and reporting.' },
    { id: 'ne-firewall', dept: 'network', title: 'Firewall Configuration', objective: 'Write rules and test them against traffic.', briefing: 'Build the rule set, then run the simulated traffic tester and see what gets through.' },
    { id: 'ne-ports', dept: 'network', title: 'Port Identification', objective: 'Match services to ports and judge exposure.', briefing: 'FTP, SSH, DNS, RDP and friends. Match each service to its port, then flag the risky exposures.' },
    { id: 'ne-scan', dept: 'network', title: 'Network Scanning Simulation', objective: 'Read a fictional topology and find weaknesses.', briefing: 'An offline map of a fictional network: devices, services and open ports. Spot the soft targets.' },
    { id: 'ne-packets', dept: 'network', title: 'Packet Analysis', objective: 'Filter packet records and classify activity.', briefing: 'Inspect fictional packets, filter by protocol, and classify the suspicious flow.' },
    { id: 'ne-wifi', dept: 'network', title: 'Wi-Fi Security', objective: 'Configure a secure fictional wireless network.', briefing: 'Choose SSID visibility, authentication and encryption, set a strong passphrase, and enable a guest network.' },
    { id: 'ne-ids', dept: 'network', title: 'Intrusion Detection', objective: 'Triage fictional IDS alerts by severity and action.', briefing: 'An alert queue from the fictional IDS. Classify severity and recommend containment for each alert.' }
  ];

  var FINAL_MISSION = {
    id: 'cybershield', title: 'Operation CyberShield',
    stages: ['Initial Alert — Alex', 'Mobile Threat — Maya', 'Account Compromise — Ethan', 'Digital Forensics — Ryan', 'Network Containment — Sophia', 'Final Incident Report']
  };

  var RANKS = [
    { name: 'Cyber Cadet', xp: 0 },
    { name: 'Threat Hunter', xp: 500 },
    { name: 'Cyber Investigator', xp: 1200 },
    { name: 'Security Specialist', xp: 2500 },
    { name: 'Cyber Guardian', xp: 4000 }
  ];

  var ACHIEVEMENTS = [
    { id: 'phishing-expert', name: 'Phishing Expert', desc: 'Complete every Email Security exercise.', test: function (p) { return deptComplete(p, 'phishing'); } },
    { id: 'scam-spotter', name: 'Scam Spotter', desc: 'Complete every Mobile Security exercise.', test: function (p) { return deptComplete(p, 'mobile'); } },
    { id: 'password-master', name: 'Password Master', desc: 'Complete every Identity Security exercise.', test: function (p) { return deptComplete(p, 'password'); } },
    { id: 'mfa-specialist', name: 'MFA Specialist', desc: 'Complete the 2FA setup, OTP login and authenticator exercises.', test: function (p) { return p.completed['pw-2fa'] && p.completed['pw-otp'] && p.completed['pw-totp']; } },
    { id: 'digital-detective', name: 'Digital Detective', desc: 'Complete every Digital Forensics exercise.', test: function (p) { return deptComplete(p, 'forensics'); } },
    { id: 'network-guardian', name: 'Network Guardian', desc: 'Complete every Network Defense exercise.', test: function (p) { return deptComplete(p, 'network'); } },
    { id: 'incident-responder', name: 'Incident Responder', desc: 'Complete Operation CyberShield.', test: function (p) { return !!p.cybershield.completed; } },
    { id: 'cyber-guardian', name: 'Cyber Guardian', desc: 'Reach the Cyber Guardian rank (4000 XP).', test: function (p) { return p.xp >= 4000; } }
  ];

  function deptComplete(p, deptId) {
    return EXERCISES.filter(function (e) { return e.dept === deptId; }).every(function (e) { return !!p.completed[e.id]; });
  }
  function deptProgress(p, deptId) {
    var list = EXERCISES.filter(function (e) { return e.dept === deptId; });
    var done = list.filter(function (e) { return !!p.completed[e.id]; }).length;
    return { done: done, total: list.length, complete: done === list.length && list.length > 0 };
  }

  window.LabData = {
    DEPARTMENTS: DEPARTMENTS,
    EXERCISES: EXERCISES,
    FINAL_MISSION: FINAL_MISSION,
    RANKS: RANKS,
    ACHIEVEMENTS: ACHIEVEMENTS,
    deptComplete: deptComplete,
    deptProgress: deptProgress,
    XP_PER_EXERCISE: 100,
    XP_FINAL: 500
  };
})();
