/* ==========================================================================
   CyberDome – Simulation Lab JavaScript
   Handles: Compromised University Account, UPI Collect Request Fraud
   Decision-based interactive scenarios with scoring and consequences.
 ========================================================================== */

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
/*  SIMULATION A: COMPROMISED UNIVERSITY ACCOUNT                      */
/*  File: simulations/phishing.html                                   */
/* ------------------------------------------------------------------ */
const universityScenario = {
  title: 'Compromised University Account',
  intro: 'You receive an email that appears to come from your university IT department. Investigate carefully and decide how to respond.',
  email: {
    senderName: 'University IT Helpdesk',
    sender: 'it-helpdesk@univ-secure-portal.net',
    subject: 'IMMEDIATE ACTION REQUIRED: Account Compromise Detected',
    body: 'Dear Student,\n\nOur security systems have detected that your university account was accessed from an unknown location.\n\nTo prevent permanent account deletion, you must verify your identity immediately by entering your university username and password on the secure verification page below:\n\nhttps://univ-secure-portal.net/account/verify\n\nYou have 30 minutes to act, or your account will be suspended and all coursework access will be revoked.\n\nRegards,\nUniversity IT Helpdesk',
  },
  decisionPoints: [
    {
      id: 'inspect',
      title: 'Step 1: Investigate the Email',
      question: 'Before doing anything else, what is the first thing you should check?',
      options: [
        { text: 'Click the verification link immediately to secure your account', correct: false, points: 0, feedback: 'Dangerous. Clicking the link may take you to a fake login page designed to steal your credentials.' },
        { text: 'Reply to the sender asking for proof it is legitimate', correct: false, points: 0, feedback: 'Unsafe. Replying confirms your email address is active and may lead to more targeted attacks.' },
        { text: 'Inspect the sender address and the link domain carefully', correct: true, points: 25, feedback: 'Correct. Always inspect the sender domain and hover over links before clicking. "univ-secure-portal.net" is not the official university domain.' },
        { text: 'Forward it to all your classmates to warn them', correct: false, points: 0, feedback: 'Not recommended. Forwarding a suspicious email can expose others to the same phishing link.' },
      ],
    },
    {
      id: 'respond',
      title: 'Step 2: Choose Your Response',
      question: 'After inspecting the email, what is the safest action to take?',
      options: [
        { text: 'Enter your username and password on the verification page', correct: false, points: 0, feedback: 'Extremely unsafe. Never enter your credentials on a page reached through an unexpected email link.' },
        { text: 'Ignore the email and delete it', correct: false, points: 10, feedback: 'Partially correct, but you should also report it so the university can block similar messages.' },
        { text: 'Log in to the official university portal directly by typing the address', correct: true, points: 35, feedback: 'Correct. Visit the official university website by typing the address yourself. Check your account status there and report the suspicious email to IT.' },
        { text: 'Call the phone number listed in the email', correct: false, points: 0, feedback: 'Unsafe. The phone number in the email may belong to the attacker. Use the official IT helpdesk number from the university website.' },
      ],
    },
  ],
  learningPoints: [
    'Always check the sender email domain. Attackers use domains that look similar to real ones.',
    'Never enter your username or password on a page reached through an unexpected email link.',
    'Urgency and threats ("30 minutes or account deleted") are common phishing tactics.',
    'When in doubt, visit the official website by typing the address yourself.',
    'Report suspicious emails to your IT department so they can protect others.',
  ],
};

let uniStep = 0;
let uniScore = 0;
let uniAnswered = false;

function initUniversitySim() {
  const container = document.getElementById('uni-sim-container');
  const resultCard = document.getElementById('uni-sim-result');
  const stepTitle = document.getElementById('uni-step-title');
  const stepQuestion = document.getElementById('uni-step-question');
  const optionsList = document.getElementById('uni-options-list');
  const feedbackEl = document.getElementById('uni-feedback');
  const nextBtn = document.getElementById('uni-next');
  const progressText = document.getElementById('uni-progress-text');
  const progressBar = document.getElementById('uni-progress-bar');

  if (!container) return;

  // Render email
  document.getElementById('uni-sender').textContent = `${universityScenario.email.senderName} <${universityScenario.email.sender}>`;
  document.getElementById('uni-subject').textContent = universityScenario.email.subject;
  document.getElementById('uni-body').textContent = universityScenario.email.body;

  function renderStep() {
    const step = universityScenario.decisionPoints[uniStep];
    progressText.textContent = `Step ${uniStep + 1} of ${universityScenario.decisionPoints.length}`;
    progressBar.style.width = `${((uniStep) / universityScenario.decisionPoints.length) * 100}%`;

    stepTitle.textContent = step.title;
    stepQuestion.textContent = step.question;
    optionsList.innerHTML = '';
    feedbackEl.innerHTML = '';
    feedbackEl.className = 'feedback';
    nextBtn.style.display = 'none';
    uniAnswered = false;

    step.options.forEach((opt, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sim-action-btn';
      btn.textContent = opt.text;
      btn.dataset.index = index;
      btn.addEventListener('click', () => handleDecision(index, btn));
      optionsList.appendChild(btn);
    });
  }

  const buttons = optionsList.querySelectorAll('.sim-action-btn');

  function handleDecision(index, clickedBtn) {
    if (uniAnswered) return;
    uniAnswered = true;

    const opt = universityScenario.decisionPoints[uniStep].options[index];
    uniScore += opt.points;

    // Disable all
    optionsList.querySelectorAll('.sim-action-btn').forEach(b => (b.disabled = true));

    // Mark correct/wrong
    optionsList.querySelectorAll('.sim-action-btn').forEach((b, i) => {
      const o = universityScenario.decisionPoints[uniStep].options[i];
      if (o.correct) b.classList.add('correct');
      if (b === clickedBtn && !opt.correct) b.classList.add('wrong');
    });

    feedbackEl.className = `feedback ${opt.correct ? 'correct' : 'wrong'}`;
    feedbackEl.innerHTML = `
      <h5>${opt.correct ? 'Correct Decision!' : 'Risky Choice'}</h5>
      <p>${escapeHtml(opt.feedback)}</p>
      <p style="margin-top:0.75rem; font-size:0.9rem; color:var(--text-muted);">Points awarded: ${opt.points}</p>
    `;

    nextBtn.style.display = 'inline-flex';
    nextBtn.disabled = false;
  }

  nextBtn.addEventListener('click', () => {
    uniStep++;
    if (uniStep < universityScenario.decisionPoints.length) {
      renderStep();
    } else {
      showResult();
    }
  });

  document.getElementById('uni-restart').addEventListener('click', () => {
    uniStep = 0;
    uniScore = 0;
    uniAnswered = false;
    container.style.display = 'block';
    resultCard.style.display = 'none';
    renderStep();
  });

  renderStep();

  function showResult() {
    container.style.display = 'none';
    resultCard.style.display = 'block';
    document.getElementById('uni-final-score').textContent = uniScore;
    const max = 60;
    const pct = Math.round((uniScore / max) * 100);
    document.getElementById('uni-percent').textContent = pct;
    document.getElementById('uni-performance').textContent = getPerformance(pct);

    const pointsList = document.getElementById('uni-learning-points');
    pointsList.innerHTML = universityScenario.learningPoints.map(p => `<li>${escapeHtml(p)}</li>`).join('');

    try {
      const prev = parseInt(localStorage.getItem('cd_sim_uni_best') || '0', 10);
      if (uniScore > prev) localStorage.setItem('cd_sim_uni_best', uniScore);
    } catch (e) { /* ignore */ }
  }
}

/* ------------------------------------------------------------------ */
/*  SIMULATION B: UPI COLLECT REQUEST FRAUD                           */
/*  File: simulations/upi.html                                        */
/* ------------------------------------------------------------------ */
const upiScenario = {
  title: 'UPI Collect Request Fraud',
  intro: 'You are selling your second-hand laptop online. A buyer contacts you and claims to have sent payment. Investigate the UPI request carefully.',
  scenario: {
    buyer: 'rajesh.kumar@upi',
    amount: '₹45,000',
    message: 'Hi, I want to buy your laptop. I have initiated a payment of ₹45,000. Please check your UPI app for a collect request and enter your UPI PIN to accept the money.',
  },
  decisionPoints: [
    {
      id: 'understand',
      title: 'Step 1: Understand the Request',
      question: 'The buyer asks you to enter your UPI PIN to accept the money. Is this correct?',
      options: [
        { text: 'Yes, you need your UPI PIN to receive money', correct: false, points: 0, feedback: 'Incorrect. You never enter your UPI PIN to receive money. The PIN only authorizes money you send.' },
        { text: 'No, receiving money does not require a UPI PIN', correct: true, points: 25, feedback: 'Correct. A UPI collect request asking for your PIN is a scam. To receive money, you only need to share your UPI ID.' },
        { text: 'Only if the amount is small', correct: false, points: 0, feedback: 'Incorrect. The amount does not matter. You never enter your PIN to receive money.' },
        { text: 'Ask the buyer to cancel and resend', correct: false, points: 0, feedback: 'Not the best first step. The request itself is fraudulent regardless of amount.' },
      ],
    },
    {
      id: 'action',
      title: 'Step 2: Decide What to Do',
      question: 'What is the safest action regarding this collect request?',
      options: [
        { text: 'Approve the collect request and enter your UPI PIN', correct: false, points: 0, feedback: 'Extremely unsafe. This would authorize money to leave your account or expose your PIN to the attacker.' },
        { text: 'Share your OTP with the buyer to verify the transaction', correct: false, points: 0, feedback: 'Extremely unsafe. Never share your OTP with anyone. This gives the buyer full access to your account.' },
        { text: 'Reject the collect request and block/report the buyer', correct: true, points: 35, feedback: 'Correct. Reject the request, block the buyer, and report the profile on the marketplace platform.' },
        { text: 'Ask the buyer to send money via a different app', correct: false, points: 0, feedback: 'Risky. The buyer may use the same scam on another platform. Deal only through official, verified channels.' },
      ],
    },
  ],
  learningPoints: [
    'You never enter your UPI PIN to receive money. The PIN authorizes payments you send.',
    'A UPI collect request means the other party is asking you to pay them.',
    'Never share your UPI PIN, OTP, or MPIN with anyone, including buyers or customer care.',
    'If selling online, confirm payment in your bank/UPI app balance before handing over goods.',
    'Report suspicious buyers and collect requests to the platform and your bank.',
  ],
};

let upiStep = 0;
let upiScore = 0;
let upiAnswered = false;

function initUPISim() {
  const container = document.getElementById('upi-sim-container');
  const resultCard = document.getElementById('upi-sim-result');
  const stepTitle = document.getElementById('upi-step-title');
  const stepQuestion = document.getElementById('upi-step-question');
  const optionsList = document.getElementById('upi-options-list');
  const feedbackEl = document.getElementById('upi-feedback');
  const nextBtn = document.getElementById('upi-next');
  const progressText = document.getElementById('upi-progress-text');
  const progressBar = document.getElementById('upi-progress-bar');

  if (!container) return;

  // Render scenario
  document.getElementById('upi-buyer').textContent = upiScenario.scenario.buyer;
  document.getElementById('upi-amount').textContent = upiScenario.scenario.amount;
  document.getElementById('upi-message').textContent = upiScenario.scenario.message;

  function renderStep() {
    const step = upiScenario.decisionPoints[upiStep];
    progressText.textContent = `Step ${upiStep + 1} of ${upiScenario.decisionPoints.length}`;
    progressBar.style.width = `${((upiStep) / upiScenario.decisionPoints.length) * 100}%`;

    stepTitle.textContent = step.title;
    stepQuestion.textContent = step.question;
    optionsList.innerHTML = '';
    feedbackEl.innerHTML = '';
    feedbackEl.className = 'feedback';
    nextBtn.style.display = 'none';
    upiAnswered = false;

    step.options.forEach((opt, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sim-action-btn';
      btn.textContent = opt.text;
      btn.dataset.index = index;
      btn.addEventListener('click', () => handleDecision(index, btn));
      optionsList.appendChild(btn);
    });
  }

  function handleDecision(index, clickedBtn) {
    if (upiAnswered) return;
    upiAnswered = true;

    const opt = upiScenario.decisionPoints[upiStep].options[index];
    upiScore += opt.points;

    optionsList.querySelectorAll('.sim-action-btn').forEach(b => (b.disabled = true));

    optionsList.querySelectorAll('.sim-action-btn').forEach((b, i) => {
      const o = upiScenario.decisionPoints[upiStep].options[i];
      if (o.correct) b.classList.add('correct');
      if (b === clickedBtn && !opt.correct) b.classList.add('wrong');
    });

    feedbackEl.className = `feedback ${opt.correct ? 'correct' : 'wrong'}`;
    feedbackEl.innerHTML = `
      <h5>${opt.correct ? 'Correct Decision!' : 'Risky Choice'}</h5>
      <p>${escapeHtml(opt.feedback)}</p>
      <p style="margin-top:0.75rem; font-size:0.9rem; color:var(--text-muted);">Points awarded: ${opt.points}</p>
    `;

    nextBtn.style.display = 'inline-flex';
    nextBtn.disabled = false;
  }

  nextBtn.addEventListener('click', () => {
    upiStep++;
    if (upiStep < upiScenario.decisionPoints.length) {
      renderStep();
    } else {
      showResult();
    }
  });

  document.getElementById('upi-restart').addEventListener('click', () => {
    upiStep = 0;
    upiScore = 0;
    upiAnswered = false;
    container.style.display = 'block';
    resultCard.style.display = 'none';
    renderStep();
  });

  renderStep();

  function showResult() {
    container.style.display = 'none';
    resultCard.style.display = 'block';
    document.getElementById('upi-final-score').textContent = upiScore;
    const max = 60;
    const pct = Math.round((upiScore / max) * 100);
    document.getElementById('upi-percent').textContent = pct;
    document.getElementById('upi-performance').textContent = getPerformance(pct);

    const pointsList = document.getElementById('upi-learning-points');
    pointsList.innerHTML = upiScenario.learningPoints.map(p => `<li>${escapeHtml(p)}</li>`).join('');

    try {
      const prev = parseInt(localStorage.getItem('cd_sim_upi_best') || '0', 10);
      if (upiScore > prev) localStorage.setItem('cd_sim_upi_best', upiScore);
    } catch (e) { /* ignore */ }
  }
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
function getPerformance(pct) {
  if (pct >= 90) return 'Excellent – Security Expert';
  if (pct >= 75) return 'Proficient – Well Done';
  if (pct >= 60) return 'Developing – Keep Practicing';
  return 'Beginner – Review the Lessons';
}

/* ------------------------------------------------------------------ */
/*  Page Initialization                                               */
/* ------------------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('uni-sim-container')) initUniversitySim();
  if (document.getElementById('upi-sim-container')) initUPISim();
});
