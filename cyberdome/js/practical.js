/* ==========================================================================
   CyberDome – Practical Lab JavaScript
   Activities: Phishing Detection (10), SMS Scam Detection (10), Password Builder
   All checks run locally. No real passwords are stored or transmitted.
 ========================================================================== */

/* ------------------------------------------------------------------ */
/*  Utility                                                           */
/* ------------------------------------------------------------------ */
function escapeHtml(text) {
  if (!text) return text;
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ------------------------------------------------------------------ */
/*  ACTIVITY A: PHISHING EMAIL DETECTION – 10 Challenges              */
/* ------------------------------------------------------------------ */
const phishingChallenges = [
  {
    id: 1,
    difficulty: 'beginner',
    senderName: 'University IT Services',
    sender: 'it-support@univ-verification.edu',
    subject: 'URGENT: Your university account will be suspended',
    body: 'Dear Student,\n\nOur system has detected unusual login activity on your university portal account. To prevent immediate suspension, you must verify your credentials within the next 2 hours.\n\nClick the secure link below to confirm your identity:\n\nhttp://univ-portal-verify.student-login.com\n\nFailure to verify will result in permanent loss of access to your email, grades, and campus services.\n\nRegards,\nIT Services Team',
    answer: 'suspicious',
    warningSigns: [
      'Sender domain "univ-verification.edu" does not match the official university domain.',
      'Urgency tactic: threats immediate suspension within 2 hours.',
      'Misleading link: the URL does not match the official university website.',
      'Requests credential verification via email link.'
    ],
    hint: 'Check the sender email domain carefully. Does it match the official university domain?',
  },
  {
    id: 2,
    difficulty: 'beginner',
    senderName: 'National Bank Security',
    sender: 'security@nationalbank.com',
    subject: 'Security Verification Required',
    body: 'Dear Valued Customer,\n\nAs part of our routine security review, we ask you to confirm your recent login from a new device.\n\nPlease log in to your account through our official website at www.nationalbank.com and complete the verification in your account settings.\n\nIf you did not initiate this login, contact our fraud department immediately using the number on the back of your card.\n\nThank you,\nNational Bank Security Team',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'Look for urgency, suspicious links, and requests for credentials. This email directs you to the official website, not a link.',
  },
  {
    id: 3,
    difficulty: 'intermediate',
    senderName: 'Scholarship Foundation',
    sender: 'awards@global-scholarship-aid.org',
    subject: 'Congratulations! Your Scholarship Has Been Approved',
    body: 'Dear Applicant,\n\nWe are pleased to inform you that your scholarship application has been approved for $5,000.\n\nTo release the funds, please confirm your banking details by clicking below:\n\nhttp://scholarship-aid.org/confirm-banking\n\nPlease respond within 48 hours or the offer will be withdrawn.\n\nBest regards,\nScholarship Award Committee',
    answer: 'suspicious',
    warningSigns: [
      'Unexpected scholarship award you may not have applied for.',
      'Requests banking details via an email link.',
      'Urgency: offer withdrawn within 48 hours.',
      'Domain uses a generic org domain rather than an official institution.',
    ],
    hint: 'Legitimate scholarships do not ask for banking details via an email link.',
  },
  {
    id: 4,
    difficulty: 'intermediate',
    senderName: 'Prof. Sarah Mitchell',
    sender: 'sarah.mitchell.professor@gmail.com',
    subject: 'Research Assistant Opportunity',
    body: 'Dear Student,\n\nI am Professor Sarah Mitchell from the Computer Science Department. I have an urgent research assistant position available with immediate payment.\n\nPlease reply with your phone number and WhatsApp details so we can discuss further.\n\nRegards,\nProf. Sarah Mitchell\nDepartment of Computer Science',
    answer: 'suspicious',
    warningSigns: [
      'Sender uses a personal Gmail address instead of an official university email.',
      'Requests personal contact details (phone/WhatsApp) via email.',
      'Impersonates a faculty member.',
      'Offers immediate payment for vague work.',
    ],
    hint: 'Official university professors use official university email addresses, not personal Gmail accounts.',
  },
  {
    id: 5,
    difficulty: 'intermediate',
    senderName: 'Cloud Storage Support',
    sender: 'notify@cloudstorage-full.net',
    subject: 'Your Cloud Storage Is Almost Full',
    body: 'Dear User,\n\nYour cloud storage is 98% full. You will not be able to upload new files until you upgrade your plan.\n\nClick here to upgrade now and avoid losing access to your files:\n\nhttp://cloudstorage-full.net/upgrade-plan\n\nUpgrade now to keep your files safe.\n\nCloud Storage Support Team',
    answer: 'suspicious',
    warningSigns: [
      'Sender domain does not match a known cloud storage provider.',
      'Creates fear of losing access to files.',
      'Link leads to a non-official domain for payment/upgrade.',
      'Generic greeting "Dear User" instead of your name.',
    ],
    hint: 'Hover over the link. Does the domain match the real cloud storage provider you use?',
  },
  {
    id: 6,
    difficulty: 'intermediate',
    senderName: 'Talent Acquisition Team',
    sender: 'recruitment@globaltalent-hire.com',
    subject: 'Job Interview Invitation – Software Developer',
    body: 'Hello,\n\nWe received your application and would like to invite you to an interview for the Software Developer role.\n\nPlease confirm your attendance by clicking the link below:\n\nhttp://globaltalent-hire.com/interview-schedule\n\nYou will be asked to complete a short assessment before the interview.\n\nBest,\nTalent Acquisition Team',
    answer: 'suspicious',
    warningSigns: [
      'You may not have applied to this company.',
      'Link leads to a hiring-domain you do not recognise.',
      'Requests you to complete an assessment via an external site.',
      'Generic recruiter domain rather than a company domain.',
    ],
    hint: 'Did you apply to this company? Legitimate interviews come from official company email domains.',
  },
  {
    id: 7,
    difficulty: 'advanced',
    senderName: 'Online Store Refunds',
    sender: 'refunds@shopsecure-support.com',
    subject: 'Your Refund of $84.50 Is Ready',
    body: 'Hello,\n\nWe processed a refund request for your recent order #ORD-77291.\n\nThe amount of $84.50 will be credited back to your original payment method.\n\nTo confirm the refund, please log in to your account here:\n\nhttps://shopsecure-support.com/refund-confirm\n\nRegards,\nCustomer Refunds Team',
    answer: 'suspicious',
    warningSigns: [
      'Refund for an order you may not remember.',
      'Link domain does not match the store where you shopped.',
      'Asks you to log in via an email link to "confirm" a refund.',
      'Refunds are usually automatic; no login link is needed.',
    ],
    hint: 'Legitimate refunds do not require you to log in through an email link.',
  },
  {
    id: 8,
    difficulty: 'advanced',
    senderName: 'Human Resources Department',
    sender: 'hr@company-payroll-services.net',
    subject: 'Action Required: Direct Deposit Update',
    body: 'Dear Employee,\n\nOur payroll system is being updated. To ensure your salary is deposited correctly, please confirm your bank details by clicking below:\n\nhttp://company-payroll-services.net/deposit-update\n\nThis must be completed by end of day tomorrow.\n\nRegards,\nHR Department',
    answer: 'suspicious',
    warningSigns: [
      'Requests bank details via an email link.',
      'Urgency: must be completed by tomorrow.',
      'Sender domain is a third-party payroll service, not the company domain.',
      'HR will never ask for bank details via email link.',
    ],
    hint: 'HR departments never request bank details through an email link.',
  },
  {
    id: 9,
    difficulty: 'advanced',
    senderName: 'Account Security',
    sender: 'no-reply@secure-account-reset.com',
    subject: 'Password Reset Requested',
    body: 'Hello,\n\nWe received a request to reset your password. If you did not request this, please secure your account immediately by clicking below:\n\nhttp://secure-account-reset.com/reset-password\n\nEnter your current password and create a new one.\n\nAccount Security Team',
    answer: 'suspicious',
    warningSigns: [
      'Password reset you did not request.',
      'Asks you to enter your current password to set a new one.',
      'Sender domain does not match any known service.',
      'Link leads to an external reset page.',
    ],
    hint: 'Legitimate password resets never ask you to enter your current password.',
  },
  {
    id: 10,
    difficulty: 'advanced',
    senderName: 'Vendor Payments',
    sender: 'payments@supplier-invoices.co',
    subject: 'Updated Payment Instructions – Invoice INV-4421',
    body: 'Dear Accounts Team,\n\nPlease note that our banking details have changed for all future payments.\n\nKindly update your records and send the outstanding payment for invoice INV-4421 to the new account:\n\nAccount: Global Suppliers Ltd\nBank: International Trust Bank\nSort Code: 12-34-56\nAccount: 87654321\n\nRegards,\nSupplier Payments Department',
    answer: 'suspicious',
    warningSigns: [
      'Requests a change of payment details via email (classic BEC scam).',
      'Provides full bank account details in the email.',
      'Sender domain does not match the known supplier domain.',
      'No independent verification method provided.',
    ],
    hint: 'Always verify payment instruction changes through a known, trusted phone number – never by replying to the email.',
  },
  {
    id: 11,
    difficulty: 'beginner',
    senderName: 'University Registrar',
    sender: 'registrar@university.edu',
    subject: 'Course Registration Confirmation – Fall 2024',
    body: 'Dear Student,\n\nThis confirms your course registration for Fall 2024.\n\nCourses:\n- CS101: Introduction to Computing (Mon/Wed 9:00 AM)\n- MATH201: Calculus I (Tue/Thu 11:00 AM)\n\nTotal fees: $1,250.00\nPayment due: 15 September 2024\n\nYou can view your schedule and pay fees through the official student portal: https://university.edu/student-portal\n\nRegards,\nUniversity Registrar\'s Office',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'This email comes from the official university domain, references specific courses you registered for, and directs you to the official student portal – no urgent credential requests.',
  },
  {
    id: 12,
    difficulty: 'beginner',
    senderName: 'National Bank',
    sender: 'statements@nationalbank.com',
    subject: 'Your Monthly Statement Is Ready',
    body: 'Dear Valued Customer,\n\nYour monthly account statement for August 2024 is now available.\n\nLog in to your account through our official website at www.nationalbank.com to view and download your statement.\n\nIf you did not expect this statement, please contact us using the number on the back of your card.\n\nThank you,\nNational Bank Customer Service',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'Legitimate bank statements direct you to log in via the official website, not through an email link. No urgency or credential requests.',
  },
  {
    id: 13,
    difficulty: 'intermediate',
    senderName: 'Campus Library',
    sender: 'library@university.edu',
    subject: 'Book Due Reminder – "Introduction to Cybersecurity"',
    body: 'Dear Student,\n\nThis is a reminder that the following book is due in 3 days:\n\nTitle: Introduction to Cybersecurity\nAuthor: M. Goodwin\nDue Date: 20 September 2024\n\nYou can renew online through the library portal or return it to the circulation desk.\n\nNo fines will accrue if returned by the due date.\n\nRegards,\nUniversity Library',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'A standard library reminder from the official university domain with no payment requests, no urgency, and no suspicious links.',
  },
  {
    id: 14,
    difficulty: 'intermediate',
    senderName: 'Career Services Office',
    sender: 'careerservices@university.edu',
    subject: 'Campus Career Fair – 10 October 2024',
    body: 'Dear Student,\n\nThe annual Campus Career Fair will be held on 10 October 2024 from 10:00 AM to 4:00 PM in the Student Union Building.\n\nOver 50 employers will be attending, including tech firms, banks, and government agencies.\n\nRegister through the career services portal: https://university.edu/careers\n\nWe look forward to seeing you there.\n\nRegards,\nCareer Services Team',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'Official university domain, event details are specific and verifiable, registration goes through the official portal – no credential requests via email.',
  },
  {
    id: 15,
    difficulty: 'advanced',
    senderName: 'Scholarship Committee',
    sender: 'scholarships@university.edu',
    subject: 'Scholarship Disbursement Notification – Academic Excellence Award',
    body: 'Dear Student,\n\nWe are pleased to notify you that your Academic Excellence Scholarship of $2,000 has been approved and will be disbursed to your student account on 30 September 2024.\n\nNo further action is required from you. The funds will be applied automatically to your tuition balance.\n\nYou can view your financial aid details through the official student portal.\n\nCongratulations on your achievement.\n\nRegards,\nUniversity Scholarship Committee',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'Comes from the official university domain, states no action is required, and directs you to the official portal – classic sign of legitimate correspondence.',
  },
];

let phishingIndex = 0;
let phishingScore = 0;
let phishingAnswered = false;

function initPhishingGame() {
  const container = document.getElementById('phishing-container');
  const scoreEl = document.getElementById('phishing-score');
  const progressText = document.getElementById('phishing-progress-text');
  const progressBar = document.getElementById('phishing-progress-bar');
  const resultCard = document.getElementById('phishing-result');

  if (!container) return;

  function render() {
    const challenge = phishingChallenges[phishingIndex];
    progressText.textContent = `Challenge ${phishingIndex + 1} of ${phishingChallenges.length}`;
    progressBar.style.width = `${((phishingIndex) / phishingChallenges.length) * 100}%`;
    scoreEl.textContent = phishingScore;

    container.innerHTML = `
      <div class="difficulty-badge difficulty-${challenge.difficulty}">${challenge.difficulty} Level</div>
      <div class="email-display">
        <div class="email-header-grid">
          <span class="email-label">From</span>
          <span class="email-value">${escapeHtml(challenge.senderName)} &lt;${escapeHtml(challenge.sender)}&gt;</span>
          <span class="email-label">Subject</span>
          <span class="email-value">${escapeHtml(challenge.subject)}</span>
        </div>
        <div class="email-body">${escapeHtml(challenge.body)}</div>
      </div>
      <div class="options">
        <button type="button" class="option-btn" data-ans="legitimate">Legitimate</button>
        <button type="button" class="option-btn" data-ans="suspicious">Suspicious</button>
      </div>
      <div class="hint-bar">
        <button type="button" class="hint-btn" id="phishing-hint-btn">Show Hint</button>
        <div class="hint-content" id="phishing-hint-content">${escapeHtml(challenge.hint)}</div>
      </div>
      <div class="feedback" id="phishing-feedback"></div>
      <div class="actions-row" style="display:flex; gap:0.75rem; justify-content:center;">
        <button type="button" class="btn btn-primary" id="phishing-next" style="display:none;">Next Challenge</button>
      </div>
    `;

    const hintBtn = document.getElementById('phishing-hint-btn');
    const hintContent = document.getElementById('phishing-hint-content');
    hintBtn.addEventListener('click', () => {
      hintContent.classList.toggle('show');
      hintBtn.textContent = hintContent.classList.contains('show') ? 'Hide Hint' : 'Show Hint';
    });

    const feedback = document.getElementById('phishing-feedback');
    const buttons = container.querySelectorAll('.option-btn');
    const nextBtn = document.getElementById('phishing-next');

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (phishingAnswered) return;
        phishingAnswered = true;
        const selected = btn.dataset.ans;
        const correct = challenge.answer;

        buttons.forEach(b => {
          b.disabled = true;
          if (b.dataset.ans === correct) b.classList.add('correct');
          if (b.dataset.ans === selected && selected !== correct) b.classList.add('wrong');
          if (b.dataset.ans === selected && selected === correct) b.classList.add('correct');
        });

        feedback.className = `feedback ${selected === correct ? 'correct' : 'wrong'}`;
        feedback.innerHTML = `
          <h5>${selected === correct ? 'Correct!' : 'Incorrect'}</h5>
          <p>${escapeHtml(challenge.answer === 'suspicious' ? 'This is a suspicious phishing email.' : 'This is a legitimate email.')}</p>
          <div class="warning-signs">
            <h6>Warning Signs:</h6>
            <ul>${challenge.warningSigns.map(s => `<li>${escapeHtml(s)}</li>`).join('') || '<li>No major warning signs found.</li>'}</ul>
          </div>
        `;

        if (selected === correct) {
          phishingScore += challenge.difficulty === 'beginner' ? 10 : challenge.difficulty === 'intermediate' ? 15 : 20;
          scoreEl.textContent = phishingScore;
        }

        if (phishingIndex < phishingChallenges.length - 1) {
          nextBtn.style.display = 'inline-flex';
          nextBtn.disabled = false;
        } else {
          showPhishingResult();
        }
      });
    });

    nextBtn.addEventListener('click', () => {
      phishingAnswered = false;
      phishingIndex++;
      render();
    });
  }

  function showPhishingResult() {
    container.style.display = 'none';
    document.getElementById('phishing-next').style.display = 'none';
    resultCard.style.display = 'block';
    document.getElementById('phishing-final-score').textContent = phishingScore;
    const max = phishingChallenges.length * 20;
    const pct = Math.round((phishingScore / max) * 100);
    document.getElementById('phishing-percent').textContent = pct;
    document.getElementById('phishing-performance').textContent = getPerformance(pct);

    try {
      const prev = parseInt(localStorage.getItem('cd_practical_phishing_best') || '0', 10);
      if (phishingScore > prev) localStorage.setItem('cd_practical_phishing_best', phishingScore);
    } catch (e) { /* ignore */ }
  }

  document.getElementById('phishing-restart').addEventListener('click', () => {
    phishingIndex = 0;
    phishingScore = 0;
    phishingAnswered = false;
    container.style.display = 'block';
    resultCard.style.display = 'none';
    render();
  });

  render();
}

/* ------------------------------------------------------------------ */
/*  ACTIVITY B: SMS SCAM DETECTION – 10 Challenges                    */
/* ------------------------------------------------------------------ */
const smsChallenges = [
  {
    id: 1,
    difficulty: 'beginner',
    sender: 'Delivery Service',
    content: 'Your parcel delivery failed. Pay a $2.99 redelivery fee to reschedule: http://track-pkg.delivery/reschedule',
    answer: 'suspicious',
    warningSigns: [
      'Fake delivery failure notice.',
      'Asks for a small redelivery fee via link.',
      'Link domain does not match a real courier.',
      'Real couriers do not request redelivery fees by SMS.',
    ],
    hint: 'Real delivery companies do not ask for payment by SMS link.',
  },
  {
    id: 2,
    difficulty: 'beginner',
    sender: 'National Bank',
    content: 'Your bank account has been blocked due to suspicious activity. Verify immediately: http://secure-bank-alert.net/unblock',
    answer: 'suspicious',
    warningSigns: [
      'Urgency: account blocked warning.',
      'Link to a non-official banking domain.',
      'Requests verification via SMS link.',
      'Banks do not unblock accounts via SMS links.',
    ],
    hint: 'Contact your bank through their official app or website, not an SMS link.',
  },
  {
    id: 3,
    difficulty: 'intermediate',
    sender: 'TechRecruit Solutions',
    content: 'Congratulations! You have been shortlisted for a remote job. WhatsApp our recruiter at +1-555-0199 to start: http://bit.ly/job-offer-now',
    answer: 'suspicious',
    warningSigns: [
      'Unsolicited job offer you did not apply for.',
      'Asks to move conversation to WhatsApp.',
      'Shortened/hidden link.',
      'Common job scam tactic.',
    ],
    hint: 'Legitimate recruiters do not hire via WhatsApp from unsolicited SMS messages.',
  },
  {
    id: 4,
    difficulty: 'intermediate',
    sender: 'Mobile Carrier',
    content: 'Your SIM card will be deactivated today. Click here to re-verify your SIM: http://sim-verify.mobile-carrier.net',
    answer: 'suspicious',
    warningSigns: [
      'SIM deactivation threat creates urgency.',
      'Link to a suspicious domain.',
      'Mobile carriers do not deactivate SIMs via SMS with verification links.',
      'Could be a SIM-swapping attempt.',
    ],
    hint: 'Contact your mobile carrier through their official app or store, not an SMS link.',
  },
  {
    id: 5,
    difficulty: 'intermediate',
    sender: 'UPI Payment Service',
    content: 'You received a UPI collect request of ₹3,000 from ravi.sharma@upi. Enter your UPI PIN to accept the money.',
    answer: 'suspicious',
    warningSigns: [
      'You never enter your UPI PIN to receive money.',
      'UPI PIN authorizes sending money, not receiving.',
      'Collect request from an unknown sender.',
      'Classic UPI fraud scenario.',
    ],
    hint: 'You never need your UPI PIN to receive money. Decline the request.',
  },
  {
    id: 6,
    difficulty: 'intermediate',
    sender: 'Customer Care',
    content: 'Dear customer, your account needs KYC verification. Call our customer care at +1-555-0188 or share your OTP to verify.',
    answer: 'suspicious',
    warningSigns: [
      'Asks you to call an unknown number.',
      'Requests OTP sharing.',
      'Customer care never asks for OTPs.',
      'Classic social engineering via SMS.',
    ],
    hint: 'Never share your OTP with anyone, including customer care.',
  },
  {
    id: 7,
    difficulty: 'advanced',
    sender: 'Electricity Board',
    content: 'Your electricity bill is overdue. Your power will be disconnected in 2 hours. Pay now: http://ebill-pay.utility.net',
    answer: 'suspicious',
    warningSigns: [
      'Urgency: disconnection in 2 hours.',
      'Payment link to a non-official utility domain.',
      'Real utility companies send formal notices, not urgent SMS threats.',
      'No account number or official reference.',
    ],
    hint: 'Check your electricity provider\'s official website or app for your bill status.',
  },
  {
    id: 8,
    difficulty: 'advanced',
    sender: 'Govt Benefits',
    content: 'You are eligible for a government benefit of ₹10,000. Click to claim: http://govt-benefit-claim.net/form',
    answer: 'suspicious',
    warningSigns: [
      'Unexpected government benefit you never applied for.',
      'Link to a non-government domain.',
      'Asks to claim money via SMS link.',
      'Government benefits require official portals, not SMS links.',
    ],
    hint: 'Government schemes are announced through official channels, not unsolicited SMS.',
  },
  {
    id: 9,
    difficulty: 'advanced',
    sender: 'Instagram Support',
    content: 'Your Instagram account will be suspended for copyright violation. Verify your account now: http://instagram-verify.support.net',
    answer: 'suspicious',
    warningSigns: [
      'Account suspension threat.',
      'Link to a fake Instagram support domain.',
      'Social media platforms do not suspend accounts via SMS.',
      'Phishing attempt to steal credentials.',
    ],
    hint: 'Instagram will never ask you to verify via an SMS link.',
  },
  {
    id: 10,
    difficulty: 'advanced',
    sender: 'FastLoan Approvals',
    content: 'Your loan of ₹50,000 has been pre-approved. Pay a processing fee of ₹500 to receive funds: http://fastloan-fee.net/pay',
    answer: 'suspicious',
    warningSigns: [
      'Pre-approved loan you never applied for.',
      'Asks for an upfront processing fee.',
      'Link to a suspicious lending domain.',
      'Classic advance-fee loan scam.',
    ],
    hint: 'Legitimate lenders never ask for upfront fees before disbursing a loan.',
  },
  {
    id: 11,
    difficulty: 'beginner',
    sender: 'City Dental Clinic',
    content: 'Reminder: Your dental checkup is tomorrow at 3:00 PM. Reply CANCEL to opt out of these reminders.',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'A normal appointment reminder from a known provider with no links, no urgency, and no request for personal information or payment.',
  },
  {
    id: 12,
    difficulty: 'beginner',
    sender: 'National Bank',
    content: 'A transaction of ₹2,500.00 was made on your debit card ending in 4421 at Grocery Store on 14 Sep 2024. Not you? Call 1800-XXX-XXXX.',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'Standard bank transaction alert with no links, no OTP request, and provides an official phone number to call if fraudulent.',
  },
  {
    id: 13,
    difficulty: 'intermediate',
    sender: 'SpeedPost Courier',
    content: 'Your package (tracking: SP-884421) is out for delivery today. Expected delivery: 2:00 PM – 5:00 PM. Track: speedpost.in/track/SP-884421',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'Delivery notification with a tracking number and a known courier domain. No payment request and no urgency.',
  },
  {
    id: 14,
    difficulty: 'intermediate',
    sender: 'University Portal',
    content: 'Your verification code is 729481. Do not share this code with anyone. It expires in 10 minutes.',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'A standard 2FA code from a known service. No links, no request to reply with the code, and includes a security warning.',
  },
  {
    id: 15,
    difficulty: 'advanced',
    sender: 'Campus Library',
    content: 'Your reserved book "Introduction to Cybersecurity" is now available for pickup. Please collect by 25 Sep 2024.',
    answer: 'legitimate',
    warningSigns: [],
    hint: 'Standard library notification from a known service. No links, no payment request, and no personal information requested.',
  },
];

let smsIndex = 0;
let smsScore = 0;
let smsAnswered = false;

function initSMSGame() {
  const container = document.getElementById('sms-container');
  const scoreEl = document.getElementById('sms-score');
  const progressText = document.getElementById('sms-progress-text');
  const progressBar = document.getElementById('sms-progress-bar');
  const resultCard = document.getElementById('sms-result');

  if (!container) return;

  function render() {
    const challenge = smsChallenges[smsIndex];
    progressText.textContent = `Challenge ${smsIndex + 1} of ${smsChallenges.length}`;
    progressBar.style.width = `${((smsIndex) / smsChallenges.length) * 100}%`;
    scoreEl.textContent = smsScore;

    container.innerHTML = `
      <div class="difficulty-badge difficulty-${challenge.difficulty}">${challenge.difficulty} Level</div>
      <div class="sms-display">
        <div class="sms-meta">
          <span>From: ${escapeHtml(challenge.sender)}</span>
        </div>
        <div class="sms-bubble">${escapeHtml(challenge.content)}</div>
      </div>
      <div class="options">
        <button type="button" class="option-btn" data-ans="legitimate">Legitimate</button>
        <button type="button" class="option-btn" data-ans="suspicious">Suspicious</button>
      </div>
      <div class="hint-bar">
        <button type="button" class="hint-btn" id="sms-hint-btn">Show Hint</button>
        <div class="hint-content" id="sms-hint-content">${escapeHtml(challenge.hint)}</div>
      </div>
      <div class="feedback" id="sms-feedback"></div>
      <div class="actions-row" style="display:flex; gap:0.75rem; justify-content:center;">
        <button type="button" class="btn btn-primary" id="sms-next" style="display:none;">Next Challenge</button>
      </div>
    `;

    const hintBtn = document.getElementById('sms-hint-btn');
    const hintContent = document.getElementById('sms-hint-content');
    hintBtn.addEventListener('click', () => {
      hintContent.classList.toggle('show');
      hintBtn.textContent = hintContent.classList.contains('show') ? 'Hide Hint' : 'Show Hint';
    });

    const feedback = document.getElementById('sms-feedback');
    const buttons = container.querySelectorAll('.option-btn');
    const nextBtn = document.getElementById('sms-next');

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (smsAnswered) return;
        smsAnswered = true;
        const selected = btn.dataset.ans;
        const correct = challenge.answer;

        buttons.forEach(b => {
          b.disabled = true;
          if (b.dataset.ans === correct) b.classList.add('correct');
          if (b.dataset.ans === selected && selected !== correct) b.classList.add('wrong');
          if (b.dataset.ans === selected && selected === correct) b.classList.add('correct');
        });

        feedback.className = `feedback ${selected === correct ? 'correct' : 'wrong'}`;
        feedback.innerHTML = `
          <h5>${selected === correct ? 'Correct!' : 'Incorrect'}</h5>
          <p>${escapeHtml(challenge.answer === 'suspicious' ? 'This is a suspicious SMS scam.' : 'This is a legitimate message.')}</p>
          <div class="warning-signs">
            <h6>Warning Signs:</h6>
            <ul>${challenge.warningSigns.map(s => `<li>${escapeHtml(s)}</li>`).join('') || '<li>No major warning signs found.</li>'}</ul>
          </div>
        `;

        if (selected === correct) {
          smsScore += challenge.difficulty === 'beginner' ? 10 : challenge.difficulty === 'intermediate' ? 15 : 20;
          scoreEl.textContent = smsScore;
        }

        if (smsIndex < smsChallenges.length - 1) {
          nextBtn.style.display = 'inline-flex';
          nextBtn.disabled = false;
        } else {
          showSMSResult();
        }
      });
    });

    nextBtn.addEventListener('click', () => {
      smsAnswered = false;
      smsIndex++;
      render();
    });
  }

  function showSMSResult() {
    container.style.display = 'none';
    document.getElementById('sms-next').style.display = 'none';
    resultCard.style.display = 'block';
    document.getElementById('sms-final-score').textContent = smsScore;
    const max = smsChallenges.length * 20;
    const pct = Math.round((smsScore / max) * 100);
    document.getElementById('sms-percent').textContent = pct;
    document.getElementById('sms-performance').textContent = getPerformance(pct);

    try {
      const prev = parseInt(localStorage.getItem('cd_practical_sms_best') || '0', 10);
      if (smsScore > prev) localStorage.setItem('cd_practical_sms_best', smsScore);
    } catch (e) { /* ignore */ }
  }

  document.getElementById('sms-restart').addEventListener('click', () => {
    smsIndex = 0;
    smsScore = 0;
    smsAnswered = false;
    container.style.display = 'block';
    resultCard.style.display = 'none';
    render();
  });

  render();
}

/* ------------------------------------------------------------------ */
/*  ACTIVITY C: PASSWORD MAKING CHALLENGE – Build a Strong Password   */
/* ------------------------------------------------------------------ */
const passwordScenarios = [
  {
    title: 'Student Portal Account',
    scenario: 'You are creating a new password for your college student portal, which contains your grades, personal details, and fee records.',
    goal: 'Create a passphrase with at least 14 characters that avoids personal info and common patterns.',
    minLength: 14,
    criteria: [
      { id: 'length', label: 'At least 14 characters long', check: p => p.length >= 14 },
      { id: 'noPersonal', label: 'Avoids common personal info patterns', check: p => !/(123456|password|qwerty|admin|iloveyou|yourname|student|college|university)/i.test(p) },
      { id: 'variety', label: 'Uses mixed case, numbers, or symbols', check: p => /[a-z]/.test(p) && /[A-Z]/.test(p) && (/[0-9]/.test(p) || /[^a-zA-Z0-9]/.test(p)) },
      { id: 'noSequence', label: 'Avoids keyboard sequences', check: p => !/(1234|abcd|qwerty|asdf)/i.test(p) },
    ],
  },
  {
    title: 'Email Account',
    scenario: 'You are securing your personal email account. Email is often the gateway to resetting other accounts, so it needs a strong, unique password.',
    goal: 'Create a passphrase of 16+ characters with high complexity and no dictionary words alone.',
    minLength: 16,
    criteria: [
      { id: 'length', label: 'At least 16 characters long', check: p => p.length >= 16 },
      { id: 'noPersonal', label: 'No common passwords or personal info', check: p => !/(123456|password|qwerty|admin|iloveyou|email|gmail|outlook)/i.test(p) },
      { id: 'variety', label: 'Uses uppercase, lowercase, numbers, and symbols', check: p => /[a-z]/.test(p) && /[A-Z]/.test(p) && /[0-9]/.test(p) && /[^a-zA-Z0-9]/.test(p) },
      { id: 'noSequence', label: 'No simple sequences or repeated chars', check: p => !/(.)\1{2,}/.test(p) && !/(1234|abcd|qwerty)/i.test(p) },
    ],
  },
  {
    title: 'Banking App',
    scenario: 'You are setting up access to your mobile banking app. This password protects your money and must never be reused anywhere else.',
    goal: 'Create a unique passphrase of 15+ characters that you have not used elsewhere.',
    minLength: 15,
    criteria: [
      { id: 'length', label: 'At least 15 characters long', check: p => p.length >= 15 },
      { id: 'noPersonal', label: 'No names, birthdays, or common words', check: p => !/(123456|password|qwerty|admin|bank|money|account|pin)/i.test(p) },
      { id: 'variety', label: 'Mixes character types', check: p => /[a-z]/.test(p) && /[A-Z]/.test(p) && (/[0-9]/.test(p) || /[^a-zA-Z0-9]/.test(p)) },
      { id: 'noSequence', label: 'No repeating or sequential characters', check: p => !/(.)\1{2,}/.test(p) && !/(1234|abcd)/i.test(p) },
    ],
  },
];

let pwdScenarioIndex = 0;
let pwdScore = 0;
let pwdChallengeComplete = false;

function initPasswordGame() {
  const container = document.getElementById('password-container');
  const scoreEl = document.getElementById('password-score');
  const resultCard = document.getElementById('password-result');
  const input = document.getElementById('password-input');
  const strengthFill = document.getElementById('strength-fill');
  const strengthLabel = document.getElementById('strength-label');

  if (!container) return;

  const scenario = passwordScenarios[pwdScenarioIndex];

  document.getElementById('pwd-scenario-title').textContent = scenario.title;
  document.getElementById('pwd-scenario-text').textContent = scenario.scenario;
  document.getElementById('pwd-goal-text').textContent = scenario.goal;

  const criteriaList = document.getElementById('pwd-criteria-list');
  criteriaList.innerHTML = scenario.criteria.map(c => `
    <li class="criteria-item unmet" id="pwd-crit-${c.id}">
      <span class="criteria-icon">&#10003;</span>
      <span class="criteria-text" id="pwd-crit-text-${c.id}">${escapeHtml(c.label)}</span>
    </li>
  `).join('');

  /* ------------------------------------------------------------------ */
  /*  Password Strength Evaluation – Transparent local heuristic        */
  /* ------------------------------------------------------------------ */
  const COMMON_PASSWORDS = [
    'password','password123','password@123','admin','admin123','admin@123',
    'welcome','welcome123','qwerty','qwerty123','qwerty123!','abcd1234',
    'abcd@1234','iloveyou','iloveyou123','cyberdome','cyberdome123',
    'cyberdome@123','123456','12345678','123456789','1234567890',
    'letmein','monkey','dragon','baseball','football','superman','batman',
    'trustno1','sunshine','princess','azerty','master','root','login',
    'test','guest','hello','world'
  ];

  const COMMON_WORDS = [
    'password','welcome','admin','user','login','root','test','guest',
    'hello','world','computer','internet','website','database','server',
    'network','security','cyber','dome','cyberdome','student','college',
    'university','email','gmail','outlook','yahoo','facebook','twitter',
    'instagram','linkedin','amazon','google','microsoft','apple','samsung',
    'nokia','motorola','android','iphone'
  ];

  const LEET_MAP = {
    'a':['4','@'],'e':['3'],'i':['1','!'],'o':['0'],'s':['5','$'],
    't':['7','+'],'l':['1','|'],'g':['6','9'],'b':['8'],'c':['('],
    'd':['|)'],'f':['ph'],'h':['|-|'],'k':['|<'],'m':['|\\/|'],
    'n':['|\\|'],'p':['|*'],'q':['9'],'r':['|2'],'u':['|_|'],
    'v':['\\/'],'w':['\\/\\/'],'x':['><'],'y':['\\/'],'z':['2']
  };

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function normalizePassword(pw) {
    let n = pw.toLowerCase();
    for (const [letter, reps] of Object.entries(LEET_MAP)) {
      for (const rep of reps) {
        try {
          n = n.replace(new RegExp(escapeRegex(rep), 'g'), letter);
        } catch (e) {
          // Skip invalid regex patterns safely
        }
      }
    }
    return n;
  }

  function hasSequentialChars(pw) {
    const lower = pw.toLowerCase();
    for (let i = 0; i < lower.length - 2; i++) {
      const c1 = lower.charCodeAt(i), c2 = lower.charCodeAt(i+1), c3 = lower.charCodeAt(i+2);
      if (c2 === c1 + 1 && c3 === c1 + 2) return true;
      if (c2 === c1 - 1 && c3 === c1 - 2) return true;
    }
    return false;
  }

  function hasRepeatedChars(pw) {
    return /(.)\1{2,}/.test(pw);
  }

  function hasKeyboardPattern(pw) {
    const lower = pw.toLowerCase();
    const patterns = ['qwerty','asdf','zxcv','poiu','mnbv','qaz','wsx','edc','rfv','tgb','yhn','ujm','ik,','ol.'];
    return patterns.some(p => lower.includes(p));
  }

  function hasCommonWord(pw) {
    const n = normalizePassword(pw);
    return COMMON_WORDS.some(w => n.includes(w));
  }

  function isCommonPassword(pw) {
    const lower = pw.toLowerCase();
    const n = normalizePassword(pw);
    return COMMON_PASSWORDS.includes(lower) || COMMON_PASSWORDS.includes(n);
  }

  function hasSymbolOnlyAtEnd(pw) {
    const m = pw.match(/[^a-zA-Z0-9]+$/);
    if (!m) return false;
    const before = pw.slice(0, -m[0].length);
    return /[a-zA-Z]/.test(before) && before.length > 0;
  }

  function evaluatePassword(password) {
    if (!password || password.length === 0) {
      return { level: 'Weak', score: 0, feedback: ['Enter a sample password to evaluate.'], meetsCriteria: false };
    }

    let issues = [];
    let strengths = [];
    let score = 0;

    // Length
    if (password.length < 8) {
      issues.push('Password is too short.');
    } else if (password.length >= 16) {
      strengths.push('Good length (16+ characters).');
      score += 3;
    } else if (password.length >= 14) {
      strengths.push('Good length (14+ characters).');
      score += 2;
    } else if (password.length >= 10) {
      strengths.push('Adequate length.');
      score += 1;
    }

    // Common password
    if (isCommonPassword(password)) {
      issues.push('This is a common, easily guessed password.');
      score -= 3;
    }

    // Sequential
    if (hasSequentialChars(password)) {
      issues.push('Avoid sequential characters (e.g., 1234, abcd).');
      score -= 2;
    }

    // Repeated
    if (hasRepeatedChars(password)) {
      issues.push('Avoid repeated characters (e.g., aaa, 111).');
      score -= 2;
    }

    // Keyboard pattern
    if (hasKeyboardPattern(password)) {
      issues.push('Avoid common keyboard patterns (e.g., qwerty, asdf).');
      score -= 2;
    }

    // Common dictionary word
    if (hasCommonWord(password)) {
      issues.push('Avoid common dictionary words, even with substitutions.');
      score -= 2;
    }

    // Symbol only at end
    if (hasSymbolOnlyAtEnd(password) && password.length < 16) {
      issues.push('Adding a symbol to the end of a common word does not make it secure.');
      score -= 1;
    }

    // Variety
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasDigit = /[0-9]/.test(password);
    const hasSymbol = /[^a-zA-Z0-9]/.test(password);
    const varietyCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;

    if (varietyCount >= 4) {
      strengths.push('Uses mixed character types.');
      score += 2;
    } else if (varietyCount >= 3) {
      strengths.push('Uses multiple character types.');
      score += 1;
    }

    // Determine level
    let level;
    if (score <= 0 || isCommonPassword(password) || password.length < 8) {
      level = 'Weak';
    } else if (score <= 2) {
      level = 'Moderate';
    } else if (score <= 4) {
      level = 'Strong';
    } else {
      level = 'Very Strong';
    }

    // Long password with common pattern should not be Very Strong
    if (password.length < 14 && level === 'Very Strong') level = 'Strong';

    // Build feedback
    const feedback = [];
    if (issues.length > 0) feedback.push(...issues);
    if (strengths.length > 0 && level !== 'Weak') feedback.push(strengths.join(' '));
    if (feedback.length === 0) feedback.push('No obvious weaknesses detected.');

    // Meets challenge criteria: at least Strong and length >= scenario minLength
    const meetsCriteria = (level === 'Strong' || level === 'Very Strong') && password.length >= scenario.minLength;

    return { level, score, feedback, meetsCriteria };
  }

  function updateUI() {
    const password = input.value || '';
    let result;
    try {
      result = evaluatePassword(password);
    } catch (e) {
      result = { level: 'Weak', score: 0, feedback: ['Error evaluating password.'], meetsCriteria: false };
    }

    strengthFill.style.width = `${Math.min((password.length / 20) * 100, 100)}%`;
    strengthFill.className = `strength-fill ${result.level.toLowerCase().replace(' ', '-')}`;
    strengthLabel.textContent = `Strength: ${result.level}`;

    // Update criteria checklist based on scenario requirements
    scenario.criteria.forEach((c) => {
      const el = document.getElementById(`pwd-crit-${c.id}`);
      const textEl = document.getElementById(`pwd-crit-text-${c.id}`);
      const icon = document.getElementById(`pwd-crit-${c.id}`).querySelector('.criteria-icon');
      const met = c.check(password);
      if (met) {
        el.classList.remove('unmet');
        el.classList.add('met');
        textEl.style.color = '#6ee7b7';
        icon.textContent = '&#10003;';
      } else {
        el.classList.remove('met');
        el.classList.add('unmet');
        textEl.style.color = '';
        icon.textContent = '&#10007;';
      }
    });

    // Enable submit when there is any input; disable when complete
    const submitBtn = document.getElementById('pwd-submit-btn');
    submitBtn.disabled = password.length === 0 || pwdChallengeComplete;

    return result;
  }

  input.addEventListener('input', updateUI);
  updateUI();

  // Enter key submission
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const btn = document.getElementById('pwd-submit-btn');
      if (!btn.disabled) btn.click();
    }
  });

  document.getElementById('pwd-submit-btn').addEventListener('click', () => {
    try {
      if (pwdChallengeComplete) return;
      const result = updateUI();

      // Display strength result immediately
      const feedbackDiv = document.getElementById('pwd-feedback');
      const levelColor = result.level === 'Weak' ? '#fca5a5' :
                         result.level === 'Moderate' ? '#fcd34d' :
                         result.level === 'Strong' ? '#6ee7b7' : '#34d399';

      feedbackDiv.innerHTML = `
        <div class="feedback" style="border-left:4px solid ${levelColor};">
          <h5 style="color:${levelColor};">Strength: ${result.level}</h5>
          <ul style="margin:0.5rem 0 0 0; padding-left:1.25rem; color:var(--text-main); font-size:0.9rem; line-height:1.6;">
            ${result.feedback.map(f => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
        </div>
      `;
      feedbackDiv.style.display = 'block';

      // Award points only if password genuinely meets challenge criteria
      if (result.meetsCriteria) {
        // Congratulatory popup
        alert('🎉 Congratulations! You created a strong, secure sample password.\n\nRemember: Never use this for a real account. Use a password manager and enable multi-factor authentication for your actual accounts.');

        pwdChallengeComplete = true;
        pwdScore += 25;
        scoreEl.textContent = pwdScore;

        input.disabled = true;
        document.getElementById('pwd-submit-btn').style.display = 'none';
        feedbackDiv.innerHTML += `
          <p style="margin-top:1rem; color:#6ee7b7; font-weight:600;">Challenge Complete! Points awarded.</p>
        `;
        document.getElementById('pwd-next').style.display = 'inline-flex';

        try {
          const prev = parseInt(localStorage.getItem('cd_practical_password_best') || '0', 10);
          if (pwdScore > prev) localStorage.setItem('cd_practical_password_best', pwdScore);
        } catch (e) { /* ignore */ }
      } else {
        // Add hint for improvement
        feedbackDiv.innerHTML += `<p style="margin-top:0.75rem; color:var(--text-muted); font-size:0.9rem;">Keep working on it — aim for a Strong or Very Strong rating that meets the challenge criteria above.</p>`;
      }
    } catch (e) {
      console.error('Password submit error:', e);
      const feedbackDiv = document.getElementById('pwd-feedback');
      feedbackDiv.innerHTML = `
        <div class="feedback" style="border-left:4px solid #fca5a5;">
          <h5 style="color:#fca5a5;">Strength: Weak</h5>
          <ul style="margin:0.5rem 0 0 0; padding-left:1.25rem; color:var(--text-main); font-size:0.9rem; line-height:1.6;">
            <li>Error processing password. Please try again.</li>
          </ul>
        </div>
      `;
      feedbackDiv.style.display = 'block';
    }
  });

  document.getElementById('pwd-next').addEventListener('click', () => {
    pwdScenarioIndex++;
    if (pwdScenarioIndex >= passwordScenarios.length) {
      showPasswordResult();
      return;
    }
    const scenario = passwordScenarios[pwdScenarioIndex];
    pwdChallengeComplete = false;
    input.value = '';
    input.disabled = false;
    document.getElementById('pwd-submit-btn').style.display = 'inline-flex';
    document.getElementById('pwd-next').style.display = 'none';
    document.getElementById('pwd-feedback').style.display = 'none';

    document.getElementById('pwd-scenario-title').textContent = scenario.title;
    document.getElementById('pwd-scenario-text').textContent = scenario.scenario;
    document.getElementById('pwd-goal-text').textContent = scenario.goal;

    criteriaList.innerHTML = scenario.criteria.map(c => `
      <li class="criteria-item unmet" id="pwd-crit-${c.id}">
        <span class="criteria-icon">&#10007;</span>
        <span class="criteria-text" id="pwd-crit-text-${c.id}">${escapeHtml(c.label)}</span>
      </li>
    `).join('');

    updateUI();
  });

  document.getElementById('password-restart').addEventListener('click', () => {
    pwdScenarioIndex = 0;
    pwdScore = 0;
    pwdChallengeComplete = false;
    input.value = '';
    input.disabled = false;
    scoreEl.textContent = '0';

    document.getElementById('pwd-submit-btn').style.display = 'inline-flex';
    document.getElementById('pwd-next').style.display = 'none';
    document.getElementById('pwd-feedback').style.display = 'none';
    resultCard.style.display = 'none';
    container.style.display = 'block';

    const scenario = passwordScenarios[0];
    document.getElementById('pwd-scenario-title').textContent = scenario.title;
    document.getElementById('pwd-scenario-text').textContent = scenario.scenario;
    document.getElementById('pwd-goal-text').textContent = scenario.goal;

    criteriaList.innerHTML = scenario.criteria.map(c => `
      <li class="criteria-item unmet" id="pwd-crit-${c.id}">
        <span class="criteria-icon">&#10007;</span>
        <span class="criteria-text" id="pwd-crit-text-${c.id}">${escapeHtml(c.label)}</span>
      </li>
    `).join('');

    updateUI();
  });

  function showPasswordResult() {
    container.style.display = 'none';
    resultCard.style.display = 'block';
    document.getElementById('pwd-final-score').textContent = pwdScore;
    const max = passwordScenarios.length * 25;
    const pct = Math.round((pwdScore / max) * 100);
    document.getElementById('pwd-percent').textContent = pct;
    document.getElementById('pwd-performance').textContent = getPerformance(pct);
  }
}

/* ------------------------------------------------------------------ */
/*  Performance helper                                                */
/* ------------------------------------------------------------------ */
function getPerformance(pct) {
  if (pct >= 90) return 'Excellent – Security Expert';
  if (pct >= 75) return 'Proficient – Well Done';
  if (pct >= 60) return 'Developing – Keep Practicing';
  return 'Beginner – Review the Lessons';
}

/* ------------------------------------------------------------------ */
/*  CYBERCRIME INVESTIGATION LAB – Real-world inspired cases          */
/* ------------------------------------------------------------------ */
const cyberCrimeCases = [
  /* ---------- Case 1: University Fee Discount Scam (Beginner) ---------- */
  {
    id: 1,
    title: 'University Fee Discount Scam',
    difficulty: 'beginner',
    realCaseLabel: 'Based on a real reported case',
    background: 'A final-year university student receives an email claiming they qualify for a 50% "merit fee discount" if tuition is paid within 24 hours through a special payment portal. The email looks official but has subtle warning signs.',
    evidence: [
      {
        type: 'email',
        label: 'Evidence 1 – Email Received',
        content: 'From: accounts@univ-fee-discount.net\nSubject: URGENT: 50% Merit Fee Discount – Expires in 24 Hours\n\nDear Student,\n\nCongratulations! You have been selected for a special 50% tuition fee discount based on academic merit.\n\nTo avail this offer, pay your discounted fees immediately through our secure portal:\n\nhttps://univ-fee-payment-secure.net/pay\n\nOffer expires in 24 hours. After that, the discount will be withdrawn and full fees will apply.\n\nAct now to secure your future!\n\nRegards,\nAccounts Department\nXYZ University',
      },
      {
        type: 'sms',
        label: 'Evidence 2 – SMS Follow-up',
        content: 'From: UNIV-FEE\nYour fee discount of 50% expires today. Pay now at http://univ-fee-pay.link to avoid losing the scholarship. Reply STOP to opt out.',
      },
    ],
    questions: [
      {
        question: 'The sender email domain is "univ-fee-discount.net". The official university domain is "university.edu". What should you conclude?',
        options: [
          'The email is legitimate because it mentions the university name',
          'The domain does not match the official university domain, so it is suspicious',
          'The discount offer is real because it has a deadline',
          'It is safe to click the payment link to check the offer',
        ],
        correct: 1,
        explanation: 'Legitimate university communications come from official domains (e.g., @university.edu). A different domain like "univ-fee-discount.net" is a classic impersonation tactic.',
      },
      {
        question: 'The email demands payment within 24 hours or the discount will be lost. What does this indicate?',
        options: [
          'A normal university deadline for early-bird discounts',
          'An urgency tactic to pressure quick payment without verification',
          'Proof that the discount is genuine and time-limited',
          'Nothing suspicious — all fee payments have deadlines',
        ],
        correct: 1,
        explanation: 'Creating artificial urgency ("24 hours or lose the discount") is a common scam technique to prevent victims from verifying the offer through official channels.',
      },
      {
        question: 'The email includes a payment link that does not match the university\'s official website. What is the safest action?',
        options: [
          'Click the link to see if the discount is real',
          'Pay a small amount first to test the portal',
          'Ignore the link and check fee details on the official university website or portal',
          'Forward the link to classmates to see if they received it too',
        ],
        correct: 2,
        explanation: 'Always verify fee-related communications through the official university website or student portal. Never click payment links in unexpected emails.',
      },
    ],
    safetyLesson: 'Universities never offer large fee discounts through unsolicited emails with external payment links. Always verify fee and scholarship offers through the official student portal or accounts office.',
  },

  /* ---------- Case 2: Digital Arrest and Fake Police Impersonation (Intermediate) ---------- */
  {
    id: 2,
    title: 'Digital Arrest and Fake Police Impersonation',
    difficulty: 'intermediate',
    realCaseLabel: 'Based on a real reported case',
    background: 'A person receives a WhatsApp call from someone claiming to be from the "Cyber Crime Department." The caller says their Aadhaar-linked bank account is connected to money laundering and threatens "digital arrest" unless a verification fee is paid immediately.',
    evidence: [
      {
        type: 'call',
        label: 'Evidence 1 – Call Transcript',
        content: 'Caller: "This is Officer Rajesh from the Cyber Crime Department. Your Aadhaar number is linked to a money laundering case. A digital arrest warrant has been issued against you. To avoid arrest, you must pay a verification fee of ₹10,000 immediately to this UPI ID: verify.crime@upi."\n\nVictim: "But I haven\'t done anything wrong."\nCaller: "That is for the court to decide. Pay now or police will come to your house in 2 hours."',
      },
      {
        type: 'message',
        label: 'Evidence 2 – WhatsApp Message',
        content: 'Cyber Crime Dept (WhatsApp): Your Aadhaar is linked to illegal transactions. Pay ₹10,000 to verify.crime@upi to clear your name. Failure to pay will result in immediate digital arrest and seizure of assets.',
      },
      {
        type: 'document',
        label: 'Evidence 3 – Fake Document',
        content: 'A PDF titled "Digital Arrest Notice" with a fake police logo, case number CC-2024-8842, and a demand to pay via UPI to avoid arrest.',
      },
    ],
    questions: [
      {
        question: 'The caller claims to be from the "Cyber Crime Department" and threatens immediate arrest. What is the most likely reality?',
        options: [
          'A legitimate police officer conducting an official investigation',
          'A scammer impersonating police to extort money',
          'A court official delivering a legal notice',
          'A bank representative verifying suspicious transactions',
        ],
        correct: 1,
        explanation: 'Police do not demand payment over WhatsApp calls or threaten "digital arrest" to extort money. This is a known impersonation scam.',
      },
      {
        question: 'The caller asks for payment via a UPI ID to "clear your name." What should you know?',
        options: [
          'Police routinely collect fines via UPI during phone calls',
          'Paying via UPI will immediately cancel the arrest warrant',
          'No legitimate law enforcement agency asks for money via UPI or phone calls',
          'It is safe to pay a small amount to verify if the case is real',
        ],
        correct: 2,
        explanation: 'Legitimate police or government agencies never ask for payments via phone calls, WhatsApp, or UPI IDs to avoid arrest. Legal proceedings follow official court processes.',
      },
      {
        question: 'You receive such a call. What is the safest response?',
        options: [
          'Pay the demanded amount to avoid arrest',
          'Ask for more details and pay partially to test',
          'Hang up, block the number, and report to the actual police cyber cell through official channels',
          'Call the number back to confirm the officer\'s identity',
        ],
        correct: 2,
        explanation: 'Do not engage with the caller. Hang up, block the number, and report the incident to your local police cyber crime cell or national cyber crime reporting portal through official channels.',
      },
    ],
    safetyLesson: 'There is no such thing as "digital arrest" where police demand money over a phone call to avoid arrest. Legitimate legal actions are served through official court documents and police stations, not WhatsApp or phone calls.',
  },

  /* ---------- Case 3: Fake UPI Cashback and QR Code Scam (Intermediate) ---------- */
  {
    id: 3,
    title: 'Fake UPI Cashback and QR Code Scam',
    difficulty: 'intermediate',
    realCaseLabel: 'Based on a real reported case',
    background: 'A person selling a second-hand mobile phone online is contacted by a "buyer" who claims to have sent payment. The buyer sends a QR code and asks the seller to scan it to "receive the cashback/payment."',
    evidence: [
      {
        type: 'chat',
        label: 'Evidence 1 – Buyer Chat',
        content: 'Buyer: Hi, I want to buy your phone for ₹15,000. I have initiated the payment. Please scan this QR code to receive the cashback amount of ₹500 as a promotional offer.\n\nSeller: Is this safe?\nBuyer: Yes, just scan the QR and enter your UPI PIN to receive the money.',
      },
      {
        type: 'upi',
        label: 'Evidence 2 – UPI Screen',
        content: 'A UPI collect request screen showing: "Collect request from buyer.upi.id for ₹2,000. Enter your UPI PIN to authorize payment."',
      },
      {
        type: 'image',
        label: 'Evidence 3 – QR Code Description',
        content: 'A QR code image that, when scanned, opens a UPI payment screen asking the seller to PAY ₹2,000 (not receive money) to the buyer\'s UPI ID.',
      },
    ],
    questions: [
      {
        question: 'The buyer asks you to scan a QR code and enter your UPI PIN to "receive" money. Is this correct?',
        options: [
          'Yes, entering UPI PIN is required to receive money',
          'Yes, if the buyer promises a cashback offer',
          'No, you never enter your UPI PIN to receive money — it only authorizes sending money',
          'Only if the amount is small (under ₹1,000)',
        ],
        correct: 2,
        explanation: 'A UPI PIN authorizes money you SEND, not money you receive. Scammers use QR codes and collect requests to trick victims into paying them instead of receiving payment.',
      },
      {
        question: 'The QR code shows a "collect request" for ₹2,000 from the buyer. What does this mean?',
        options: [
          'The buyer is sending ₹2,000 to you',
          'The buyer is requesting you to pay them ₹2,000',
          'It is a cashback of ₹2,000 being sent to you',
          'It is a bank verification step',
        ],
        correct: 1,
        explanation: 'A UPI collect request means the other party is asking YOU to pay them. Scanning it and entering your PIN would send money to the scammer, not receive money from them.',
      },
      {
        question: 'You are selling an item online. What is the safest way to confirm payment?',
        options: [
          'Scan any QR code the buyer sends and enter your PIN',
          'Check your bank/UPI app balance directly to confirm the money has arrived',
          'Ask the buyer to send the payment via a different app',
          'Accept the collect request and pay a small amount first',
        ],
        correct: 1,
        explanation: 'Always verify that money has actually been credited to your own bank or UPI app balance before handing over goods. Never rely on screenshots or QR codes sent by the buyer.',
      },
    ],
    safetyLesson: 'You never need to enter your UPI PIN or scan a QR code to receive money. QR codes and collect requests are used to send money TO someone, not receive it. Always verify payments in your own app before delivering goods.',
  },

  /* ---------- Case 4: University Payment Verification Fraud (Expert) ---------- */
  {
    id: 4,
    title: 'University Payment Verification Fraud',
    difficulty: 'expert',
    realCaseLabel: 'Based on a real reported case',
    background: 'A university finance department receives an email from what appears to be a regular vendor, requesting that all future fee payments be sent to a new bank account due to an "internal banking system upgrade."',
    evidence: [
      {
        type: 'email',
        label: 'Evidence 1 – Vendor Email',
        content: 'From: billing@eduvendor-services.net\nSubject: URGENT: Bank Account Update – Fee Payments\n\nDear Finance Team,\n\nDue to an internal banking system upgrade, our account details have changed. All future university fee payments should be sent to:\n\nAccount: EduVendor Solutions Pvt Ltd\nBank: Global Trust Bank\nIFSC: GTBX0001234\nAccount Number: 9876543210\n\nPlease update your records and process the pending invoice INV-2024-5521 to the new account.\n\nRegards,\nBilling Department\nEduVendor Services',
      },
      {
        type: 'invoice',
        label: 'Evidence 2 – Invoice',
        content: 'Invoice INV-2024-5521 for ₹5,00,000 (software licensing fees), dated 10 September 2024, from EduVendor Services.',
      },
      {
        type: 'call',
        label: 'Evidence 3 – Follow-up Call',
        content: 'A caller claiming to be from EduVendor Services asks the finance officer to confirm the bank detail change and urgently process the pending invoice.',
      },
    ],
    questions: [
      {
        question: 'The email requests a change of bank account details for vendor payments. What type of fraud is this?',
        options: [
          'A routine banking system update notification',
          'Business Email Compromise (BEC) / vendor payment fraud',
          'A legitimate accounts payable procedure',
          'A government tax compliance notice',
        ],
        correct: 1,
        explanation: 'Requests to change payment details via email, especially with urgency, are classic Business Email Compromise (BEC) tactics used to divert funds to attacker-controlled accounts.',
      },
      {
        question: 'The sender domain is "eduvendor-services.net." What should the finance team verify first?',
        options: [
          'Process the payment immediately to avoid delays',
          'Call the vendor using a previously known phone number (not from the email) to verify',
          'Reply to the email asking for confirmation',
          'Forward the email to all department staff',
        ],
        correct: 1,
        explanation: 'Always verify bank detail changes through a known, trusted phone number or in-person contact — never through email or phone numbers provided in the suspicious message.',
      },
      {
        question: 'The follow-up caller pressures for urgent invoice processing. What should be done?',
        options: [
          'Process the payment since the caller confirmed the details',
          'Refuse and report the incident; verify through official vendor contact channels',
          'Ask the caller to send the details via WhatsApp',
          'Pay half the amount as a test',
        ],
        correct: 1,
        explanation: 'Urgency and pressure to process payments are red flags. Verify through independent channels and follow the organization\'s established payment verification procedures.',
      },
    ],
    safetyLesson: 'Never change payment details based solely on an email. Always verify through known, trusted contact channels. Implement multi-person approval for vendor payment changes.',
  },

  /* ---------- Case 5: Fake Online Job and Investment Task Scam (Intermediate) ---------- */
  {
    id: 5,
    title: 'Fake Online Job and Investment Task Scam',
    difficulty: 'intermediate',
    realCaseLabel: 'Based on a real reported case',
    background: 'A person receives a WhatsApp message offering a part-time online job: "like and rate videos" for ₹300 per task. After completing initial tasks and receiving small payments, they are asked to invest money to unlock higher-paying tasks.',
    evidence: [
      {
        type: 'message',
        label: 'Evidence 1 – Recruiter Message',
        content: 'WhatsApp: Hi, we are hiring part-time workers for online video rating tasks. Earn ₹300 per task, 2-3 hours daily. No experience needed. Start here: http://bit.ly/job-task-start\n\nContact: "HR Manager" +91-XX-XXXX-XXXX',
      },
      {
        type: 'chat',
        label: 'Evidence 2 – Task Chat',
        content: 'Supervisor: You have completed 5 tasks and earned ₹1,500. To unlock "premium tasks" paying ₹2,000 each, you need to deposit ₹5,000 as a security fee. Pay via UPI to task-unlock@upi.',
      },
      {
        type: 'screenshot',
        label: 'Evidence 3 – Earnings Dashboard',
        content: 'A fake website dashboard showing "₹1,500 earned, ₹12,000 pending, withdrawal blocked until security deposit is paid."',
      },
    ],
    questions: [
      {
        question: 'The job offer promises easy money for simple tasks like rating videos. What is this a sign of?',
        options: [
          'A legitimate part-time work-from-home opportunity',
          'A task-based investment scam that starts with small payments to build trust',
          'A government employment scheme',
          'A university internship program',
        ],
        correct: 1,
        explanation: 'Task-based scams often pay small amounts initially to gain trust, then ask for larger "investments" or "security deposits" to unlock higher earnings — which are never returned.',
      },
      {
        question: 'The supervisor asks for a ₹5,000 "security fee" to unlock premium tasks. What should you do?',
        options: [
          'Pay the fee to access higher-paying tasks',
          'Ask for a payment plan to pay in installments',
          'Refuse — legitimate jobs never ask you to pay money to work',
          'Pay only half the fee to test',
        ],
        correct: 2,
        explanation: 'Legitimate employers never ask job candidates or employees to pay money to get work, unlock tasks, or withdraw earnings. Any upfront payment demand is a scam.',
      },
      {
        question: 'The recruitment happened entirely on WhatsApp with no interview or official offer letter. What does this indicate?',
        options: [
          'Modern companies hire exclusively through WhatsApp',
          'A legitimate fast hiring process',
          'A red flag — real jobs have formal applications, interviews, and offer letters',
          'Nothing suspicious if the pay is good',
        ],
        correct: 2,
        explanation: 'Legitimate recruitment involves formal processes — job postings, applications, interviews, and official offer letters from company domains. WhatsApp-only hiring with no interview is a major red flag.',
      },
    ],
    safetyLesson: 'Never pay money to get a job, unlock tasks, or withdraw earnings. Legitimate employers pay you — you never pay them. Be wary of WhatsApp-only job offers with high pay for simple tasks.',
  },

  /* ---------- Case 6: Fake Government Legal Notice (Expert) ---------- */
  {
    id: 6,
    title: 'Fake Government Legal Notice',
    difficulty: 'expert',
    realCaseLabel: 'Based on a real reported case',
    background: 'A person receives an email claiming to be from the "Income Tax Department" or "District Court" with a legal notice attachment. The email demands immediate payment of a "penalty" to avoid legal action.',
    evidence: [
      {
        type: 'email',
        label: 'Evidence 1 – Legal Notice Email',
        content: 'From: notices@incometax-alerts.com\nSubject: LEGAL NOTICE – Income Tax Penalty – Immediate Action Required\n\nDear Taxpayer,\n\nDuring scrutiny of your PAN-based transactions, a discrepancy of ₹2,50,000 has been identified. A legal notice has been issued under Section 271(1)(c).\n\nPay the penalty of ₹25,000 within 48 hours to avoid prosecution and account freezing.\n\nPayment link: https://it-penalty-pay.net/settle\n\nRegards,\nIncome Tax Department\nGovernment of India',
      },
      {
        type: 'attachment',
        label: 'Evidence 2 – Attachment Description',
        content: 'A PDF titled "Legal_Notice_ITD_8842.pdf" with government-style formatting, official-looking seals, and a demand for penalty payment.',
      },
      {
        type: 'sms',
        label: 'Evidence 3 – SMS Alert',
        content: 'Income Tax: Legal notice issued against your PAN. Pay ₹25,000 penalty within 48 hours at http://it-pay.link or face account freezing and legal action.',
      },
    ],
    questions: [
      {
        question: 'The email sender domain is "incometax-alerts.com." The official Income Tax Department domain is "incometax.gov.in." What should you conclude?',
        options: [
          'The email is legitimate because it mentions the Income Tax Department',
          'The domain does not match the official government domain, so it is suspicious',
          'The penalty is real because a legal notice is attached',
          'It is safe to pay through the link to avoid prosecution',
        ],
        correct: 1,
        explanation: 'Indian government departments use official ".gov.in" or ".nic.in" domains. A ".com" domain impersonating a government department is a clear sign of fraud.',
      },
      {
        question: 'The email threatens account freezing and prosecution within 48 hours if a penalty is not paid. What does this indicate?',
        options: [
          'Standard tax department procedure for all taxpayers',
          'An urgency tactic to pressure immediate payment without verification',
          'Proof that the tax discrepancy is real',
          'A normal deadline for tax penalty payments',
        ],
        correct: 1,
        explanation: 'Government tax departments do not demand immediate penalty payments via email links with 48-hour threats. Official tax notices are sent through registered post or the official e-filing portal.',
      },
      {
        question: 'You receive such a legal notice email. What is the safest action?',
        options: [
          'Pay the penalty immediately through the email link',
          'Open the attachment to see the details',
          'Verify through the official Income Tax e-filing portal or contact your tax advisor',
          'Reply to the email asking for more time',
        ],
        correct: 2,
        explanation: 'Always verify tax notices through the official Income Tax e-filing portal (incometax.gov.in) or consult a qualified tax professional. Never click links or open attachments from unexpected tax-related emails.',
      },
    ],
    safetyLesson: 'Government legal notices are never sent via unsolicited emails with payment links. Official tax communication comes through the e-filing portal or registered post. Always verify through official government websites.',
  },
];

let caseIndex = 0;
let caseScore = 0;

function initCyberCrimeCases() {
  const container = document.getElementById('case-container');
  const resultCard = document.getElementById('case-result');

  if (!container) return;

  function renderCase() {
    const c = cyberCrimeCases[caseIndex];
    const isLast = caseIndex === cyberCrimeCases.length - 1;

    container.innerHTML = `
      <div class="challenge-header">
        <div class="challenge-meta">
          <span id="case-progress-text">Case ${caseIndex + 1} of ${cyberCrimeCases.length}</span>
          <span class="difficulty-badge difficulty-${c.difficulty}">${c.difficulty} Level</span>
        </div>
        <div class="score-pill" id="case-score">0 points</div>
      </div>
      <div class="progress-container">
        <div class="progress-bar" id="case-progress-bar"></div>
      </div>

      <div style="margin-bottom:1.5rem;">
        <h2 style="color:#fff; margin-bottom:0.5rem;">${escapeHtml(c.title)}</h2>
        <span style="display:inline-block; background:rgba(100,255,218,0.15); color:#6ee7b7; border:1px solid rgba(100,255,218,0.3); padding:0.2rem 0.6rem; border-radius:4px; font-size:0.8rem; font-weight:700; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:0.5rem;">${escapeHtml(c.realCaseLabel)}</span>
        <p style="color:var(--text-muted); line-height:1.7;">${escapeHtml(c.background)}</p>
      </div>

      <h3 style="color:#fff; margin-bottom:1rem;">Case Evidence</h3>
      <div class="evidence-panel" style="display:flex; flex-direction:column; gap:1rem; margin-bottom:1.5rem;">
        ${c.evidence.map((e, idx) => `
          <div class="card" style="padding:1.25rem;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.75rem;">
              <strong style="color:#64ffda;">${escapeHtml(e.label)}</strong>
              <span style="background:var(--bg-input); border:1px solid var(--border); padding:0.15rem 0.5rem; border-radius:4px; font-size:0.75rem; color:var(--text-muted); text-transform:uppercase;">${e.type}</span>
            </div>
            <div class="email-body" style="color:var(--text-main); font-size:0.9rem; line-height:1.7; white-space:pre-line; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;">${escapeHtml(e.content)}</div>
          </div>
        `).join('')}
      </div>

      <h3 style="color:#fff; margin-bottom:1rem;">Investigation Questions</h3>
      <div id="case-questions-container"></div>

      <div class="feedback" id="case-feedback"></div>

      <div style="display:flex; gap:0.75rem; justify-content:center; margin-top:1rem;">
        ${!isLast ? '<button type="button" class="btn btn-primary" id="case-next" style="display:none;">Next Case</button>' : ''}
        <button type="button" class="btn btn-primary" id="case-submit-all" style="display:none;">Submit All Answers</button>
      </div>
    `;

    const questionsContainer = document.getElementById('case-questions-container');
    questionsContainer.innerHTML = '';

    c.questions.forEach((q, qIdx) => {
      const questionEl = document.createElement('div');
      questionEl.className = 'question-block';
      questionEl.innerHTML = `
        <h4 class="question-text" style="margin-bottom:0.75rem;">Q${qIdx + 1}. ${escapeHtml(q.question)}</h4>
        <div class="quiz-options" id="case-q-options-${caseIndex}-${qIdx}"></div>
        <div class="feedback" id="case-q-feedback-${caseIndex}-${qIdx}" style="margin-top:0.75rem;"></div>
      `;
      questionsContainer.appendChild(questionEl);

      const optionsContainer = document.getElementById(`case-q-options-${caseIndex}-${qIdx}`);
      q.options.forEach((opt, optIdx) => {
        const label = document.createElement('label');
        label.className = 'quiz-option';
        label.innerHTML = `
          <input type="radio" name="case-q${caseIndex}-${qIdx}" value="${optIdx}" />
          <span>${escapeHtml(opt)}</span>
        `;
        optionsContainer.appendChild(label);
      });

      const radios = optionsContainer.querySelectorAll('input[type="radio"]');
      radios.forEach(radio => {
        radio.addEventListener('change', () => {
          document.querySelectorAll('#case-q-options-' + caseIndex + '-' + qIdx + ' .quiz-option').forEach(opt => opt.classList.remove('selected'));
          radio.parentElement.classList.add('selected');
          document.getElementById('case-submit-all').style.display = 'inline-flex';
        });
      });
    });

    document.getElementById('case-submit-all').addEventListener('click', () => {
      // Check all questions answered
      let allAnswered = true;
      c.questions.forEach((q, qIdx) => {
        const selected = document.querySelector(`input[name="case-q${caseIndex}-${qIdx}"]:checked`);
        if (!selected) allAnswered = false;
      });

      if (!allAnswered) {
        alert('Please answer all questions before submitting.');
        return;
      }

      let caseCorrect = 0;

      c.questions.forEach((q, qIdx) => {
        const selectedRadio = document.querySelector(`input[name="case-q${caseIndex}-${qIdx}"]:checked`);
        const selectedIdx = parseInt(selectedRadio.value, 10);
        const correctIdx = q.correct;
        const isCorrect = selectedIdx === correctIdx;

        if (isCorrect) caseCorrect++;

        // Disable inputs and mark correct/wrong
        document.querySelectorAll(`input[name="case-q${caseIndex}-${qIdx}"]`).forEach(radio => {
          radio.disabled = true;
        });
        document.querySelectorAll(`#case-q-options-${caseIndex}-${qIdx} .quiz-option`).forEach((label, idx) => {
          if (idx === correctIdx) label.classList.add('correct');
          if (idx === selectedIdx && !isCorrect) label.classList.add('wrong');
        });

        // Show feedback
        const feedbackDiv = document.getElementById(`case-q-feedback-${caseIndex}-${qIdx}`);
        feedbackDiv.innerHTML = `
          <div class="feedback ${isCorrect ? 'correct' : 'wrong'}">
            <h5 style="margin:0;">${isCorrect ? 'Correct!' : 'Incorrect'}</h5>
            <p style="margin:0.3rem 0 0 0;">${escapeHtml(q.explanation)}</p>
          </div>
        `;
        feedbackDiv.style.display = 'block';
      });

      caseScore += caseCorrect * 20;
      document.getElementById('case-score').textContent = caseScore + ' points';

      document.getElementById('case-submit-all').style.display = 'none';

      if (!isLast) {
        document.getElementById('case-next').style.display = 'inline-flex';
        document.getElementById('case-next').disabled = false;
      } else {
        showCaseResult();
      }
    });

    document.getElementById('case-next').addEventListener('click', () => {
      caseIndex++;
      renderCase();
    });
  }

  function showCaseResult() {
    container.style.display = 'none';
    resultCard.style.display = 'block';
    document.getElementById('case-final-score').textContent = caseScore;
    const max = cyberCrimeCases.length * 3 * 20;
    const pct = Math.round((caseScore / max) * 100);
    document.getElementById('case-score-msg').textContent = `You scored ${pct}% across ${cyberCrimeCases.length} investigations.`;
    document.getElementById('case-performance').textContent = getPerformance(pct);

    // Show safety lesson of the last case (or rotate)
    const lastCase = cyberCrimeCases[cyberCrimeCases.length - 1];
    document.getElementById('case-safety-lesson').textContent = lastCase.safetyLesson;

    try {
      const prev = parseInt(localStorage.getItem('cd_case_best') || '0', 10);
      if (caseScore > prev) localStorage.setItem('cd_case_best', caseScore);
    } catch (e) { /* ignore */ }
  }

  document.getElementById('case-restart').addEventListener('click', () => {
    caseIndex = 0;
    caseScore = 0;
    container.style.display = 'block';
    resultCard.style.display = 'none';
    renderCase();
  });

  renderCase();
}

/* ------------------------------------------------------------------ */
/*  Page Initialization                                               */
/* ------------------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('phishing-container')) initPhishingGame();
  if (document.getElementById('sms-container')) initSMSGame();
  if (document.getElementById('password-container')) initPasswordGame();
  if (document.getElementById('case-container')) initCyberCrimeCases();
});
