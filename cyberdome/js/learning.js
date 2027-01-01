/* ==========================================================================
   CyberDome – Learning Hub interactions
   Lesson completion is stored per lesson in this browser only:
     cd_learn_complete_<slug> = ISO date string of completion
   Completion requires viewing the lesson sections and passing the knowledge check.
   The Learning Hub overview shows each lesson's status from the same keys,
   which progress.js also reads. No accounts or server are involved.
   ========================================================================== */
(function () {
  'use strict';

  var LESSON_SLUGS = ['phishing', 'upi-fraud', 'otp-scams', 'social-engineering', 'identity-theft', 'cyberbullying'];

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }
  function isComplete(slug) {
    return storageGet('cd_learn_complete_' + slug) !== null;
  }
  function completionDate(slug) {
    return storageGet('cd_learn_complete_' + slug);
  }
  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function markComplete(slug) {
    if (!slug) return;
    if (!isComplete(slug)) storageSet('cd_learn_complete_' + slug, new Date().toISOString());
    paintStatus();
    document.dispatchEvent(new Event('cd-progress-change'));
  }

  function paintStatus() {
    var simulationNext = document.querySelector('[data-simulation-next]');
    if (simulationNext) simulationNext.hidden = !LESSON_SLUGS.every(isComplete);
    document.querySelectorAll('[data-lesson-status]').forEach(function (el) {
      var slug = el.getAttribute('data-lesson-status');
      if (el.tagName === 'SPAN' && el.classList.contains('cd-status-pill')) {
        if (isComplete(slug)) {
          el.classList.add('is-complete');
          el.textContent = '✓ Completed';
        } else {
          el.classList.remove('is-complete');
          el.textContent = 'Not completed';
        }
      } else {
        el.textContent = isComplete(slug)
          ? 'Completed' + (completionDate(slug) ? ' on ' + formatDate(completionDate(slug)) : '')
          : 'Not completed yet';
      }
    });
    document.querySelectorAll('[data-lesson-current-status]').forEach(function (el) {
      var slug = el.getAttribute('data-lesson-current-status');
      if (isComplete(slug)) {
        el.classList.add('is-complete');
        el.textContent = 'Lesson completed' + (completionDate(slug) ? ' on ' + formatDate(completionDate(slug)) : '') + '. Well done — this is saved in your My Progress page.';
      } else {
        el.classList.remove('is-complete');
        el.textContent = 'Read each section and pass the quiz to complete this lesson.';
      }
    });
  }

  function initKnowledgeChecks() {
    document.querySelectorAll('[data-knowledge-check]').forEach(function (form) {
      var slug = form.getAttribute('data-lesson-slug');
      var feedback = form.querySelector('[data-check-feedback]');
      var article = form.closest('article');
      var caseStudy = article.querySelector('.learn-case-study');
      var recording = caseStudy.querySelector('audio');
      var caseFinished = !recording;
      var quiz = form.closest('section');
      var reading = Array.from(article.querySelectorAll('section')).filter(function (section) {
        return section !== caseStudy && section !== quiz;
      });
      var steps = [reading, [caseStudy], [quiz]];
      var step = 0;
      var controls = document.createElement('nav');
      controls.className = 'learn-step-nav';
      controls.setAttribute('aria-label', 'Lesson steps');
      var back = document.createElement('button');
      back.type = 'button';
      back.className = 'cd-btn cd-btn-secondary';
      var next = document.createElement('button');
      next.type = 'button';
      next.className = 'cd-btn cd-btn-primary';
      controls.append(back, next);
      article.appendChild(controls);
      var onward = document.querySelector('.learn-lesson-nav .cd-btn-primary');

      function showStep(index, moveFocus) {
        if (index === 2 && !caseFinished) return;
        step = index;
        steps.forEach(function (sections, number) {
          sections.forEach(function (section) { section.hidden = number !== step; });
        });
        back.hidden = step === 0;
        back.textContent = step === 2 ? 'Back to case study' : 'Back to reading';
        next.hidden = step === 2;
        next.disabled = step === 1 && !caseFinished;
        next.textContent = step === 0 ? 'Next: Case study' : 'Next: Quiz';
        if (onward) onward.hidden = step !== 2 || !isComplete(slug);
        if (moveFocus) {
          var heading = steps[step][0].querySelector('h2');
          heading.tabIndex = -1;
          heading.focus();
          heading.scrollIntoView({block: 'center'});
        }
      }
      back.onclick = function () { showStep(step - 1, true); };
      if (recording) recording.addEventListener('ended', function () {
        if (caseFinished || !recording.ended) return;
        var played = recording.played;
        var watchedUntil = 0;
        for (var i = 0; i < played.length; i++) {
          if (played.start(i) > watchedUntil + 0.25) break;
          watchedUntil = played.end(i);
        }
        var status = caseStudy.querySelector('#case-progress');
        var malayalam = caseStudy.querySelector('[data-case="ml"]').getAttribute('aria-pressed') === 'true';
        if (watchedUntil < recording.duration - 0.25) {
          recording.currentTime = watchedUntil;
          status.textContent = malayalam ? 'കാണാതെ പോയ ഭാഗം ഇവിടെ തുടങ്ങുന്നു. തുടരാൻ പ്ലേ അമർത്തൂ.' : 'Press Play to continue from the first part you skipped.';
          return;
        }
        caseFinished = true;
        next.disabled = false;
        status.textContent = malayalam ? 'കേസ് സ്റ്റഡി പൂർത്തിയായി. ഇനി ക്വിസിലേക്ക് പോകാം.' : 'Case study complete. You can now start the quiz.';
      });
      next.onclick = function () { showStep(step + 1, true); };
      showStep(0, false);

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (step !== 2) return;
        var fieldsets = form.querySelectorAll('fieldset[data-correct]');
        var correctCount = 0;
        var lines = [];
        fieldsets.forEach(function (fs, idx) {
          var correctValue = fs.getAttribute('data-correct');
          var selected = form.querySelector('input[name="' + fs.getAttribute('data-question') + '"]:checked');
          var ok = !!selected && selected.value === correctValue;
          if (ok) correctCount++;
          var explanation = fs.getAttribute('data-explanation') || '';
          lines.push('<li><strong>Question ' + (idx + 1) + ':</strong> ' + (ok ? 'Correct.' : 'Not correct — the answer is the option marked by the explanation below.') + (explanation ? ' ' + explanation : '') + '</li>');
        });
        var allCorrect = correctCount === fieldsets.length && fieldsets.length > 0;
        if (feedback) {
          feedback.className = 'learn-check-feedback ' + (allCorrect ? 'is-pass' : 'is-fail');
          feedback.innerHTML = '<strong>' + (allCorrect ? 'Knowledge check passed' : 'Knowledge check: ' + correctCount + ' of ' + fieldsets.length + ' correct') + '.</strong>' +
            '<ul>' + lines.join('') + '</ul>' +
            (allCorrect ? '' : '<p>You can go back to review the lesson and try again. There is no penalty for retrying.</p>');
          feedback.classList.remove('hidden');
        }
        if (allCorrect) {
          if (!isComplete(slug)) markComplete(slug);
          if (onward) onward.hidden = false;
          if (feedback) {
            var result = document.createElement('span');
            result.className = 'cd-status-pill is-complete';
            result.textContent = isComplete(slug) ? '✓ Completed' : 'Completed for this visit';
            feedback.appendChild(result);
          }
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initKnowledgeChecks();
    paintStatus();
    /* Expose slug list for consistency checks/debugging (read-only use). */
    window.CD_LESSON_SLUGS = LESSON_SLUGS;
  });
  window.addEventListener('pageshow', paintStatus);
  window.addEventListener('storage', paintStatus);
})();
