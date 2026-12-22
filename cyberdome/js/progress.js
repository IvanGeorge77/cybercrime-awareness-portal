/* ==========================================================================
   CyberDome – My Progress dashboard
   Reads the EXISTING activity score keys (never renamed):
     cd_practical_phishing_best   (campaign best out of 300; written by the
                                   phishing game only when all 3 levels have
                                   a completed attempt – see that game)
     cd_practical_sms_best
     cd_practical_password_best
     cd_case_best
     cd_sim_uni_best
     cd_sim_upi_best
     cd_quiz_last_score / cd_quiz_last_total / cd_quiz_last_pct  (LATEST quiz
                                   attempt, deliberately not a "best")
   Plus this portal's own keys:
     cd_learn_complete_<slug>     (one per Learning Hub lesson)
     cd_practical_phishing_best_<level> and cd_practical_phishing_levels
                                   (detail breakdown written by the phishing
                                   game; used to know a phishing attempt exists
                                   even before a full campaign is completed)

   Overall progress formula (documented on the page too):
     Tracked items = 6 lessons + 4 practical activities + 2 simulations
                     + 1 latest-quiz-attempt = 13 items
     An item counts when: a lesson is marked complete, an activity/simulation
     has any recorded best-score key, or a quiz attempt has been recorded.
     Overall % = counted items / 13 x 100 (rounded).

   Reset removes ONLY the CyberDome progress keys listed in RESET_KEYS below.
   It never calls localStorage.clear(), so unrelated data kept by other
   sites/tools in this browser is untouched. The sidebar-collapse UI
   preference is also kept (it is not learning progress).
   ========================================================================== */
(function () {
  'use strict';

  var LESSONS = [
    { slug: 'phishing', name: 'Phishing', href: '../learn/phishing.html' },
    { slug: 'upi-fraud', name: 'UPI and Online Payment Fraud', href: '../learn/upi-fraud.html' },
    { slug: 'otp-scams', name: 'OTP Scams', href: '../learn/otp-scams.html' },
    { slug: 'social-engineering', name: 'Social Engineering', href: '../learn/social-engineering.html' },
    { slug: 'identity-theft', name: 'Identity Theft', href: '../learn/identity-theft.html' },
    { slug: 'cyberbullying', name: 'Cyberbullying', href: '../learn/cyberbullying.html' },
  ];

  var PRACTICAL = [
    { name: 'Phishing Email Detection', href: '../practical/phishing-game.html', key: 'cd_practical_phishing_best', detailKeys: ['cd_practical_phishing_best_beginner', 'cd_practical_phishing_best_intermediate', 'cd_practical_phishing_best_advanced', 'cd_practical_phishing_levels'], suffix: ' / 300 (campaign best; set when all three levels are completed)' },
    { name: 'SMS Scam Detection', href: '../practical/sms-game.html', key: 'cd_practical_sms_best', detailKeys: [], suffix: '' },
    { name: 'Password Making Challenge', href: '../practical/password-game.html', key: 'cd_practical_password_best', detailKeys: [], suffix: '' },
    { name: 'Cybercrime Investigation Lab', href: '../practical/cyber-crime-cases.html', key: 'cd_case_best', detailKeys: [], suffix: '' },
  ];

  var SIMULATIONS = [
    { name: 'Compromised University Account', href: '../simulations/phishing.html', key: 'cd_sim_uni_best' },
    { name: 'UPI Collect Request Fraud', href: '../simulations/upi.html', key: 'cd_sim_upi_best' },
  ];

  var RESET_KEYS = [
    'cd_practical_phishing_best',
    'cd_practical_phishing_best_beginner',
    'cd_practical_phishing_best_intermediate',
    'cd_practical_phishing_best_advanced',
    'cd_practical_phishing_levels',
    'cd_practical_sms_best',
    'cd_practical_password_best',
    'cd_case_best',
    'cd_sim_uni_best',
    'cd_sim_upi_best',
    'cd_quiz_last_score',
    'cd_quiz_last_total',
    'cd_quiz_last_pct',
  ].concat(LESSONS.map(function (l) { return 'cd_learn_complete_' + l.slug; }));

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageRemove(key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }
  function hasAny(keys) {
    return keys.some(function (k) { return storageGet(k) !== null; });
  }
  function scoreText(key, suffix) {
    var raw = storageGet(key);
    if (raw === null || raw === '') return null;
    var n = parseInt(raw, 10);
    if (!Number.isFinite(n)) return null;
    return String(n) + (suffix || '');
  }
  function escapeText(s) { return String(s); }
  function formatDate(iso) {
    var d = new Date(iso);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function render() {
    var root = document.getElementById('pg-root');
    if (!root) return;

    var lessonsDone = 0;
    var lessonRows = LESSONS.map(function (lesson) {
      var raw = storageGet('cd_learn_complete_' + lesson.slug);
      var done = raw !== null;
      if (done) lessonsDone++;
      var status = done
        ? '<span class="cd-status-pill is-complete">✓ Completed</span>' + (formatDate(raw) ? ' <span>' + formatDate(raw) + '</span>' : '')
        : '<span class="cd-status-pill">Not completed</span>';
      return '<tr><td><a href="' + lesson.href + '">' + escapeText(lesson.name) + '</a></td><td>' + status + '</td></tr>';
    }).join('');

    var practicalAttempted = 0;
    var practicalRows = PRACTICAL.map(function (act) {
      var attempted = storageGet(act.key) !== null || hasAny(act.detailKeys);
      if (attempted) practicalAttempted++;
      var best = scoreText(act.key, act.suffix);
      var detail = '';
      if (act.name === 'Phishing Email Detection') {
        var perLevel = ['beginner', 'intermediate', 'advanced'].map(function (lvl) {
          var v = scoreText('cd_practical_phishing_best_' + lvl, '');
          return lvl + ': ' + (v === null ? 'no completed attempt' : v + ' / 100');
        }).join('; ');
        detail = '<div style="font-size:0.88rem; color:var(--cd-text-secondary); margin-top:0.25rem;">Per level bests — ' + escapeText(perLevel) + '</div>';
      }
      return '<tr><td><a href="' + act.href + '">' + escapeText(act.name) + '</a></td><td>' +
        (attempted ? ('<strong>Best score: ' + escapeText(best === null ? '—' : best) + '</strong>') : '<span class="cd-status-pill">Not attempted yet</span>') + detail + '</td></tr>';
    }).join('');

    var simsAttempted = 0;
    var simRows = SIMULATIONS.map(function (sim) {
      var best = scoreText(sim.key, '');
      var attempted = best !== null;
      if (attempted) simsAttempted++;
      return '<tr><td><a href="' + sim.href + '">' + escapeText(sim.name) + '</a></td><td>' +
        (attempted ? '<strong>Best score: ' + escapeText(best) + '</strong>' : '<span class="cd-status-pill">Not attempted yet</span>') + '</td></tr>';
    }).join('');

    var qScore = storageGet('cd_quiz_last_score');
    var qTotal = storageGet('cd_quiz_last_total');
    var qPct = storageGet('cd_quiz_last_pct');
    var quizAttempted = qScore !== null && qTotal !== null;
    var quizText = quizAttempted
      ? '<strong>Latest attempt: ' + escapeText(qScore) + ' / ' + escapeText(qTotal) + '</strong>' + (qPct !== null ? ' (' + escapeText(qPct) + '%)' : '') +
        '<div style="font-size:0.88rem; color:var(--cd-text-secondary); margin-top:0.25rem;">This is your most recent quiz attempt. CyberDome does not store a separate “best quiz score”.</div>'
      : '<span class="cd-status-pill">Not attempted yet</span>';

    var counted = lessonsDone + practicalAttempted + simsAttempted + (quizAttempted ? 1 : 0);
    var overallPct = Math.round((counted / 13) * 100);

    function setText(id, text) { var n = document.getElementById(id); if (n) n.textContent = text; }
    function setHtml(id, html) { var n = document.getElementById(id); if (n) n.innerHTML = html; }

    setText('pg-overall-pct', overallPct + '%');
    setText('pg-overall-count', counted + ' of 13 tracked items');
    setText('pg-lessons-summary', lessonsDone + ' of 6 lessons completed');
    setText('pg-practical-summary', practicalAttempted + ' of 4 activities attempted');
    setText('pg-sims-summary', simsAttempted + ' of 2 simulations attempted');
    setText('pg-quiz-summary', quizAttempted ? 'Latest attempt recorded' : 'No quiz attempt yet');
    var bar = document.getElementById('pg-overall-bar');
    if (bar) { bar.style.width = overallPct + '%'; bar.parentElement.setAttribute('aria-valuenow', String(overallPct)); }

    setHtml('pg-lessons-body', lessonRows);
    setHtml('pg-practical-body', practicalRows);
    setHtml('pg-sims-body', simRows);
    setHtml('pg-quiz-result', quizText);

    var empty = document.getElementById('pg-empty');
    if (empty) empty.classList.toggle('hidden', counted !== 0);
  }

  function initReset() {
    var resetBtn = document.getElementById('pg-reset-btn');
    var confirmBox = document.getElementById('pg-reset-confirm');
    var confirmBtn = document.getElementById('pg-reset-confirm-btn');
    var cancelBtn = document.getElementById('pg-reset-cancel-btn');
    if (!resetBtn || !confirmBox) return;

    resetBtn.addEventListener('click', function () {
      confirmBox.classList.remove('hidden');
      resetBtn.setAttribute('aria-expanded', 'true');
      if (confirmBtn) confirmBtn.focus();
    });
    if (cancelBtn) {
      cancelBtn.addEventListener('click', function () {
        confirmBox.classList.add('hidden');
        resetBtn.setAttribute('aria-expanded', 'false');
        resetBtn.focus();
      });
    }
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        RESET_KEYS.forEach(storageRemove);
        confirmBox.classList.add('hidden');
        resetBtn.setAttribute('aria-expanded', 'false');
        render();
        var done = document.getElementById('pg-reset-done');
        if (done) done.classList.remove('hidden');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();
    initReset();
  });
})();
