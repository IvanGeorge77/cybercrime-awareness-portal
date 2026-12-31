/* Progress counts completed lessons, saved simulation scores and one quiz attempt. */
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

  var SIMULATIONS = [
    { name: 'Stickman Adventure', href: '../simulations/stickman-game.html', key: 'cd_sim_stickman_best_285', previousKey: 'cd_sim_stickman_best' },
  ];

  var RESET_KEYS = [
    'cd_sim_stickman_best',
    'cd_sim_stickman_best_285',
    'cd_sim_stickman_best_275',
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

    var simsAttempted = 0;
    var simRows = SIMULATIONS.map(function (sim) {
      var best = scoreText(sim.key, ' / 285');
      var earlier = scoreText('cd_sim_stickman_best_275', ' / 275');
      var previous = scoreText(sim.previousKey, ' / 250');
      var attempted = best !== null || earlier !== null || previous !== null;
      if (attempted) simsAttempted++;
      return '<tr><td><a href="' + sim.href + '">' + escapeText(sim.name) + '</a></td><td>' +
        (best !== null ? '<strong>Best score: ' + escapeText(best) + '</strong>' : '') +
        (earlier !== null ? '<div>Previous edition: ' + escapeText(earlier) + '</div>' : '') +
        (previous !== null ? '<div>Previous edition: ' + escapeText(previous) + '</div>' : '') +
        (!attempted ? '<span class="cd-status-pill">Not attempted yet</span>' : '') + '</td></tr>';
    }).join('');

    var qScore = storageGet('cd_quiz_last_score');
    var qTotal = storageGet('cd_quiz_last_total');
    var qPct = storageGet('cd_quiz_last_pct');
    var quizAttempted = qScore !== null && qTotal !== null;
    var quizText = quizAttempted
      ? '<strong>Latest attempt: ' + escapeText(qScore) + ' / ' + escapeText(qTotal) + '</strong>' + (qPct !== null ? ' (' + escapeText(qPct) + '%)' : '') +
        '<div style="font-size:0.88rem; color:var(--cd-text-secondary); margin-top:0.25rem;">This is your most recent quiz attempt. CyberDome does not store a separate “best quiz score”.</div>'
      : '<span class="cd-status-pill">Not attempted yet</span>';

    var counted = lessonsDone + simsAttempted + (quizAttempted ? 1 : 0);
    var total = LESSONS.length + SIMULATIONS.length + 1;
    var overallPct = Math.round((counted / total) * 100);

    function setText(id, text) { var n = document.getElementById(id); if (n) n.textContent = text; }
    function setHtml(id, html) { var n = document.getElementById(id); if (n) n.innerHTML = html; }

    setText('pg-overall-pct', overallPct + '%');
    setText('pg-overall-count', counted + ' of ' + total + ' tracked items');
    setText('pg-lessons-summary', lessonsDone + ' of 6 lessons completed');
    setText('pg-sims-summary', simsAttempted ? 'Completed' : 'Not completed yet');
    setText('pg-quiz-summary', quizAttempted ? 'Latest attempt recorded' : 'No quiz attempt yet');
    var bar = document.getElementById('pg-overall-bar');
    if (bar) { bar.style.width = overallPct + '%'; bar.parentElement.setAttribute('aria-valuenow', String(overallPct)); }

    setHtml('pg-lessons-body', lessonRows);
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
        document.dispatchEvent(new Event('cd-progress-change'));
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
