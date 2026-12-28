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
      var passed = false;
      var unread = new Set();
      var readingStatus = document.createElement('p');
      readingStatus.setAttribute('role', 'status');

      function updateCompletion() {
        if (!passed) return;
        if (unread.size) {
          var heading = unread.values().next().value.querySelector('h2');
          var link = document.createElement('a');
          link.href = '#' + heading.id;
          link.textContent = heading.textContent;
          readingStatus.replaceChildren('Quiz passed. Finish reading the lesson, starting with ', link, '.');
          return;
        }
        if (!isComplete(slug)) markComplete(slug);
        readingStatus.textContent = isComplete(slug)
          ? 'Lesson completed and saved in My Progress.'
          : 'Lesson completed. Your browser could not save your progress.';
      }

      // Track sections as they come into view, without a timer or an extra click.
      if (!isComplete(slug) && 'IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            unread.delete(entry.target);
            observer.unobserve(entry.target);
          });
          updateCompletion();
        });
        form.closest('article').querySelectorAll('section').forEach(function (section) {
          if (!section.contains(form)) {
            unread.add(section);
            observer.observe(section);
          }
        });
      }

      form.addEventListener('submit', function (event) {
        event.preventDefault();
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
            (allCorrect ? '' : '<p>Review the lesson sections above and try again. There is no penalty for retrying.</p>');
          feedback.classList.remove('hidden');
        }
        if (allCorrect) {
          passed = true;
          if (feedback) feedback.appendChild(readingStatus);
          updateCompletion();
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
})();
