/* ==========================================================================
   CyberDome – Quiz & Assessment JavaScript
   18 challenging multiple-choice questions (3 per topic × 6 topics)
   Tests practical decision-making, not simple memorisation.
 ========================================================================== */

const quizQuestions = [
  /* ---------- Topic 1: Phishing attacks ---------- */
  {
    topic: 'Phishing attacks',
    question: 'You receive an email claiming to be from your university IT department. It says your account will be deleted in 30 minutes unless you click a link and enter your username and password. The sender address ends in @univ-security.net, but your university domain is @university.edu. What should you do?',
    options: [
      'Click the link immediately and enter your credentials to save your account',
      'Reply to the sender asking them to confirm it is legitimate',
      'Ignore the email, delete it, and report it to your official IT helpdesk using the contact details on the university website',
      'Forward the link to your classmates to ask if they received it too'
    ],
    correct: 2,
    explanation: 'Correct. The sender domain does not match the official university domain, and the urgency ("30 minutes") is a classic phishing tactic. Never enter credentials via an email link. Report it to your official IT helpdesk.',
  },
  {
    topic: 'Phishing attacks',
    question: 'Which of the following is the strongest indicator that a link in an email is malicious?',
    options: [
      'The email was sent during business hours',
      'The visible text says "Click here" but the actual URL (shown when you hover) points to a different, unfamiliar domain',
      'The email is addressed to your full name',
      'The email contains an attachment'
    ],
    correct: 1,
    explanation: 'Correct. A mismatch between the visible link text and the actual destination domain is a major red flag. Always hover over links to inspect the real URL before clicking.',
  },
  {
    topic: 'Phishing attacks',
    question: 'A colleague emails you from their personal Gmail account asking you to urgently transfer money to a new vendor, claiming they are in a meeting and cannot call. What is the safest response?',
    options: [
      'Transfer the money immediately to help your colleague',
      'Reply to the email asking for more details',
      'Call your colleague using a known phone number to verify the request',
      'Forward the request to your manager without verifying'
    ],
    correct: 2,
    explanation: 'Correct. This is a business email compromise (BEC) tactic. Always verify unusual financial requests through a separate, trusted channel (like a known phone number) before acting.',
  },

  /* ---------- Topic 2: UPI and online payment fraud ---------- */
  {
    topic: 'UPI and online payment fraud',
    question: 'You are selling your phone online. A buyer messages you saying they have sent a UPI collect request and asks you to enter your UPI PIN to "accept" the ₹20,000 payment. What should you do?',
    options: [
      'Enter your UPI PIN so the money is credited to your account',
      'Ask the buyer to share their OTP instead',
      'Reject the collect request and explain that receiving money never requires a UPI PIN',
      'Accept the request but cancel before entering the PIN'
    ],
    correct: 2,
    explanation: 'Correct. You never enter your UPI PIN to receive money. A collect request means the other party is asking you to pay them. The PIN only authorizes money you send.',
  },
  {
    topic: 'UPI and online payment fraud',
    question: 'Which statement about UPI PIN is true?',
    options: [
      'You enter your UPI PIN to both send and receive money',
      'You enter your UPI PIN only to send or authorize money',
      'You should share your UPI PIN with customer care for verification',
      'Your UPI PIN can be the same as your phone unlock pattern'
    ],
    correct: 1,
    explanation: 'Correct. A UPI PIN authorizes money leaving your account. You never need it to receive money, and you should never share it with anyone.',
  },
  {
    topic: 'UPI and online payment fraud',
    question: 'A message claims you won a lottery and asks you to pay a small "processing fee" via UPI to claim your prize. What is this an example of?',
    options: [
      'A legitimate promotional offer',
      'An advance-fee scam',
      'A government benefit scheme',
      'A cashback reward from your bank'
    ],
    correct: 1,
    explanation: 'Correct. Requesting an upfront fee to claim a prize is a classic advance-fee scam. Legitimate lotteries and rewards do not require you to pay money first.',
  },

  /* ---------- Topic 3: OTP scams ---------- */
  {
    topic: 'OTP scams',
    question: 'You receive a phone call from someone claiming to be from your bank. They say a fraudulent transaction is happening and ask you to read out the OTP just sent to your phone so they can "cancel" it. What should you do?',
    options: [
      'Read out the OTP so they can cancel the transaction',
      'Hang up and contact your bank through the official app or website',
      'Send the OTP via SMS to the number they provide',
      'Give them only the first half of the OTP'
    ],
    correct: 1,
    explanation: 'Correct. Banks never ask for your OTP over a call. Sharing an OTP gives the caller full access to authorize transactions on your account. Hang up and contact your bank through official channels.',
  },
  {
    topic: 'OTP scams',
    question: 'An OTP (One-Time Password) is designed to:',
    options: [
      'Be shared with family members for account recovery',
      'Authorize one specific login or transaction and expire quickly',
      'Be reused for all your online accounts',
      'Replace your password permanently'
    ],
    correct: 1,
    explanation: 'Correct. An OTP is a temporary code for a single session or transaction. It should never be shared, saved, or reused.',
  },
  {
    topic: 'OTP scams',
    question: 'You are logging into a shopping website and receive an OTP on your phone that you did not request. What should you do?',
    options: [
      'Enter the OTP to see what happens',
      'Ignore it, but change your account password through the official website and enable 2FA',
      'Share the OTP with customer care to verify your identity',
      'Use the OTP to log in on a friend\'s device'
    ],
    correct: 1,
    explanation: 'Correct. An unsolicited OTP means someone may be trying to access your account. Do not enter it. Change your password through the official site and enable two-factor authentication.',
  },

  /* ---------- Topic 4: Social engineering ---------- */
  {
    topic: 'Social engineering',
    question: 'Someone calls you claiming to be "Microsoft technical support" and says your computer has a virus. They ask you to install remote-access software so they can fix it. What should you do?',
    options: [
      'Install the software and let them access your computer',
      'Ask them which virus they found before deciding',
      'Hang up and contact your official IT support through a known number',
      'Give them your password so they can scan your files'
    ],
    correct: 2,
    explanation: 'Correct. This is a tech-support scam. Legitimate companies do not call you out of the blue to request remote access. Hang up and contact your official IT support through a trusted number.',
  },
  {
    topic: 'Social engineering',
    question: 'Which psychological tactic is most commonly used in social engineering attacks?',
    options: [
      'Sending emails with long subject lines',
      'Creating urgency, fear, or authority pressure to make you act without thinking',
      'Asking you to update your antivirus software',
      'Offering free computer training'
    ],
    correct: 1,
    explanation: 'Correct. Social engineers manipulate emotions—urgency, fear, or perceived authority—to bypass your critical thinking and trick you into unsafe actions.',
  },
  {
    topic: 'Social engineering',
    question: 'A person claiming to be from HR emails you from a personal Gmail address and asks for your bank details to "update payroll." What is the safest action?',
    options: [
      'Reply with your bank details so your salary is not delayed',
      'Call the HR department using the official office number to verify',
      'Send your bank details but ask them to delete the email afterward',
      'Ask a coworker if they also received the email'
    ],
    correct: 1,
    explanation: 'Correct. HR will never request bank details via a personal email address. Verify through official channels before sharing any sensitive information.',
  },

  /* ---------- Topic 5: Identity theft ---------- */
  {
    topic: 'Identity theft',
    question: 'Identity theft occurs when someone:',
    options: [
      'Sends you an unwanted marketing email',
      'Uses your personal information, such as your ID number or date of birth, without permission to commit fraud',
      'Forgets their own password',
      'Shares their phone number on social media'
    ],
    correct: 1,
    explanation: 'Correct. Identity theft is the unauthorized use of another person\'s personal information to obtain money, services, or commit fraud in their name.',
  },
  {
    topic: 'Identity theft',
    question: 'Which practice most reduces the risk of identity theft?',
    options: [
      'Using the same strong password for all accounts',
      'Sharing your ID number on social media so people know it is you',
      'Using strong, unique passwords and regularly reviewing financial statements',
      'Carrying all identity documents in your wallet at all times'
    ],
    correct: 2,
    explanation: 'Correct. Strong, unique passwords for each account and regular review of financial statements help you detect and limit identity theft early.',
  },
  {
    topic: 'Identity theft',
    question: 'If you suspect your identity has been stolen, which is the recommended first step?',
    options: [
      'Post your details publicly to warn others',
      'Report it to your bank and relevant authorities, and change your online account passwords',
      'Close all your accounts without telling anyone',
      'Ignore it and hope the issue resolves itself'
    ],
    correct: 1,
    explanation: 'Correct. Contact your bank and relevant authorities immediately, and change passwords for your online accounts to limit further damage.',
  },

  /* ---------- Topic 6: Cyberbullying ---------- */
  {
    topic: 'Cyberbullying',
    question: 'Cyberbullying is best described as:',
    options: [
      'Sending a polite email to a classmate',
      'Using digital platforms to repeatedly harass, threaten, or humiliate someone',
      'Playing online games with friends',
      'Sharing your own photos online'
    ],
    correct: 1,
    explanation: 'Correct. Cyberbullying is repeated, intentional harassment, threats, or humiliation carried out through digital devices and online platforms.',
  },
  {
    topic: 'Cyberbullying',
    question: 'If you are being cyberbullied, which is the safest first step?',
    options: [
      'Reply with threats to scare the bully into stopping',
      'Save evidence (screenshots), block the person, and report it to a trusted adult or the platform',
      'Delete all your social media accounts without telling anyone',
      'Share the bully\'s personal information online in retaliation'
    ],
    correct: 1,
    explanation: 'Correct. Do not retaliate. Save evidence, block the bully, and report the behavior to a trusted adult, school, or the platform where it occurred.',
  },
  {
    topic: 'Cyberbullying',
    question: 'Posting a classmate\'s private photo online without their consent to embarrass them is:',
    options: [
      'A harmless joke if no one complains',
      'A form of cyberbullying and may be illegal',
      'Acceptable if you delete it after one hour',
      'Only cyberbullying if the classmate sees it'
    ],
    correct: 1,
    explanation: 'Correct. Sharing private photos or messages without consent to embarrass or harm someone is cyberbullying and can have legal consequences.',
  },
];

let currentQuestion = 0;
let score = 0;
let answered = false;
let quizSubmitted = false;
let selectedAnswers = [];

/* ------------------------------------------------------------------ */
/*  Initialize Quiz                                                   */
/* ------------------------------------------------------------------ */
function initQuiz() {
  const quizForm = document.getElementById('quiz-form');
  const resultsCard = document.getElementById('quiz-results');
  const reviewList = document.getElementById('review-list');

  if (!quizForm) return;

  const startButton = document.getElementById('start-quiz');
  startButton.addEventListener('click', () => {
    renderQuestion();
    startButton.closest('.cd-card').hidden = true;
    document.querySelector('.quiz-progress-wrap').hidden = false;
    document.getElementById('quiz-card').hidden = false;
    document.getElementById('question-text').focus();
  }, { once: true });

  document.getElementById('submit-quiz').addEventListener('click', submitQuiz);
  document.getElementById('next-question').addEventListener('click', nextQuestion);
  document.getElementById('restart-quiz').addEventListener('click', restartQuiz);

  function renderQuestion() {
    const q = quizQuestions[currentQuestion];
    const isLast = currentQuestion === quizQuestions.length - 1;

    document.getElementById('current-topic').textContent = q.topic;
    document.getElementById('progress-text').textContent = `Question ${currentQuestion + 1} of ${quizQuestions.length}`;
    document.getElementById('progress-bar').style.width = `${(currentQuestion / quizQuestions.length) * 100}%`;

    document.getElementById('question-text').textContent = q.question;

    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';

    q.options.forEach((opt, index) => {
      const label = document.createElement('label');
      label.className = 'quiz-option';
      const isSelected = selectedAnswers[currentQuestion] === index;
      label.innerHTML = `
        <input type="radio" name="q${currentQuestion}" value="${index}" ${isSelected ? 'checked' : ''} />
        <span>${escapeHtml(opt)}</span>
      `;
      optionsContainer.appendChild(label);
    });

    // Restore answered state
    answered = selectedAnswers[currentQuestion] !== undefined;

    // Show/hide Next vs Submit button
    const nextBtn = document.getElementById('next-question');
    const submitBtn = document.getElementById('submit-quiz');
    if (isLast) {
      nextBtn.style.display = 'none';
      submitBtn.textContent = 'Finish Quiz';
      submitBtn.style.display = 'inline-flex';
    } else {
      nextBtn.style.display = answered ? 'inline-flex' : 'none';
      nextBtn.disabled = !answered;
      submitBtn.style.display = 'none';
    }

    document.getElementById('submit-quiz').disabled = false;

    const radios = optionsContainer.querySelectorAll('input[type="radio"]');
    radios.forEach(radio => {
      radio.addEventListener('change', () => {
        answered = true;
        selectedAnswers[currentQuestion] = parseInt(radio.value, 10);
        document.querySelectorAll('.quiz-option').forEach(opt => opt.classList.remove('selected'));
        radio.parentElement.classList.add('selected');

        const nextBtn = document.getElementById('next-question');
        const submitBtn = document.getElementById('submit-quiz');
        const isLast = currentQuestion === quizQuestions.length - 1;
        if (isLast) {
          submitBtn.style.display = 'inline-flex';
        } else {
          nextBtn.style.display = 'inline-flex';
          nextBtn.disabled = false;
        }
      });
    });
  }

  function nextQuestion() {
    if (!answered) return;
    currentQuestion++;
    renderQuestion();
  }

  function submitQuiz() {
    if (quizSubmitted) return;
    if (!answered) {
      alert('Please select an answer before submitting.');
      return;
    }

    // Save the current question's answer before submitting
    const currentRadio = document.querySelector(`input[name="q${currentQuestion}"]:checked`);
    if (currentRadio) {
      selectedAnswers[currentQuestion] = parseInt(currentRadio.value, 10);
    }

    quizSubmitted = true;

    const nextBtn = document.getElementById('next-question');
    const submitBtn = document.getElementById('submit-quiz');
    nextBtn.style.display = 'none';
    submitBtn.disabled = true;

    const selectedRadios = [];
    quizQuestions.forEach((q, idx) => {
      selectedRadios.push(selectedAnswers[idx] !== undefined ? selectedAnswers[idx] : null);
    });

    document.querySelectorAll('.quiz-option input').forEach(radio => {
      radio.disabled = true;
    });

    score = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (selectedRadios[idx] === q.correct) {
        score++;
        correctCount++;
      } else if (selectedRadios[idx] !== null) {
        incorrectCount++;
      }
    });

    quizQuestions.forEach((q, idx) => {
      const options = document.querySelectorAll(`input[name="q${idx}"]`);
      options.forEach((radio, optIdx) => {
        const label = radio.parentElement;
        if (optIdx === q.correct) {
          label.classList.add('correct');
        } else if (radio.checked && optIdx !== q.correct) {
          label.classList.add('wrong');
        }
      });
    });

    const pct = Math.round((score / quizQuestions.length) * 100);
    document.getElementById('final-score').textContent = `${score} / ${quizQuestions.length}`;
    document.getElementById('percentage').textContent = `${pct}%`;
    document.getElementById('performance').textContent = getPerformance(pct);

    // Add correct/incorrect counts
    const existingStats = document.getElementById('quiz-stats');
    if (existingStats) existingStats.remove();

    const scoreDisplay = document.getElementById('final-score');
    const statsHtml = `
      <div id="quiz-stats" style="margin:1rem 0; font-size:1rem; color:var(--cd-text-secondary);">
        <div><strong>Total Questions:</strong> ${quizQuestions.length}</div>
        <div><strong>Correct Answers:</strong> <span style="color:var(--cd-success);">${correctCount}</span></div>
        <div><strong>Incorrect Answers:</strong> <span style="color:var(--cd-danger);">${incorrectCount}</span></div>
        <div><strong>Final Score:</strong> ${score}</div>
        <div><strong>Percentage:</strong> ${pct}%</div>
        <div><strong>Performance:</strong> <span style="color:var(--cd-primary); font-weight:600;">${getPerformance(pct)}</span></div>
      </div>
    `;
    scoreDisplay.insertAdjacentHTML('afterend', statsHtml);

    resultsCard.style.display = 'block';
    resultsCard.scrollIntoView({ behavior: 'smooth' });

    buildReview(selectedRadios, reviewList);

    try {
      localStorage.setItem('cd_quiz_last_score', score);
      localStorage.setItem('cd_quiz_last_total', quizQuestions.length);
      localStorage.setItem('cd_quiz_last_pct', pct);
    } catch (e) { /* ignore */ }
  }

  function buildReview(selectedRadios, reviewList) {
    reviewList.innerHTML = '';
    quizQuestions.forEach((q, idx) => {
      const userAns = selectedRadios[idx];
      const isCorrect = userAns === q.correct;

      const item = document.createElement('div');
      item.className = 'review-item';
      item.innerHTML = `
        <h5>Q${idx + 1}. ${escapeHtml(q.question)}</h5>
        <div class="your-ans"><strong>Your answer:</strong> ${userAns !== null ? escapeHtml(q.options[userAns]) : 'Not answered'}</div>
        <div class="correct-ans"><strong>Correct answer:</strong> ${escapeHtml(q.options[q.correct])}</div>
        <div class="explanation">${escapeHtml(q.explanation)}</div>
      `;
      if (isCorrect) item.style.borderLeft = '4px solid #059669';
      else item.style.borderLeft = '4px solid var(--cd-danger)';

      reviewList.appendChild(item);
    });
  }

  function restartQuiz() {
    currentQuestion = 0;
    score = 0;
    answered = false;
    quizSubmitted = false;
    selectedAnswers = [];

    // Remove stats div if it exists
    const existingStats = document.getElementById('quiz-stats');
    if (existingStats) existingStats.remove();

    document.querySelectorAll('.quiz-option input').forEach(radio => {
      radio.disabled = false;
      radio.checked = false;
    });
    document.querySelectorAll('.quiz-option').forEach(opt => {
      opt.classList.remove('selected', 'correct', 'wrong');
    });

    document.getElementById('submit-quiz').disabled = false;
    document.getElementById('submit-quiz').textContent = 'Submit Quiz';
    document.getElementById('next-question').style.display = 'none';
    resultsCard.style.display = 'none';
    reviewList.innerHTML = '';
    renderQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
/*  DOM Ready                                                         */
/* ------------------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', initQuiz);
