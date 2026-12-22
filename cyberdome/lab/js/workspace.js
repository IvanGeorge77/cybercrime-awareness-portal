/* CyberDome Operations Center – full-screen exercise workspace framework.
   One reusable shell for all 35 exercises and CyberShield stages.
   Exercise modules register mount(root, ctx) in window.LabExerciseImpl. */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }
  function choiceGroup(name, options, correctIndex, opts) {
    opts = opts || {};
    var type = opts.type || 'radio';
    return '<fieldset class="ws-fieldset" data-group="' + esc(name) + '">' +
      (opts.legend ? '<legend>' + esc(opts.legend) + '</legend>' : '') +
      options.map(function (o, i) {
        return '<label class="ws-option"><input type="' + type + '" name="' + esc(name) + '" value="' + i + '" data-correct="' + (i === correctIndex) + '" /> <span>' + o + '</span></label>';
      }).join('') + '</fieldset>';
  }
  function selectedValue(root, name) {
    var s = root.querySelector('input[name="' + name + '"]:checked');
    return s ? parseInt(s.value, 10) : null;
  }
  function indicatorList(name, items) {
    return '<div class="ws-checklist" data-checklist="' + esc(name) + '">' + items.map(function (it, i) {
      return '<label class="ws-option"><input type="checkbox" name="' + esc(name) + '" value="' + i + '" data-bad="' + !!it.bad + '" /> <span>' + (it.html || esc(it.label)) + '</span></label>';
    }).join('') + '</div>';
  }
  function checklistResult(root, name, items) {
    var checked = {};
    root.querySelectorAll('input[name="' + name + '"]:checked').forEach(function (cb) { checked[parseInt(cb.value, 10)] = true; });
    var hits = 0, falseAlarms = 0, missed = [];
    items.forEach(function (it, i) {
      if (it.bad && checked[i]) hits++;
      else if (it.bad && !checked[i]) missed.push(it.label || 'indicator');
      else if (!it.bad && checked[i]) falseAlarms++;
    });
    var totalBad = items.filter(function (i) { return i.bad; }).length;
    return { hits: hits, falseAlarms: falseAlarms, missed: missed, totalBad: totalBad, perfect: hits === totalBad && falseAlarms === 0 };
  }
  function fieldsTable(rows) {
    return '<table class="ws-table"><tbody>' + rows.map(function (r) {
      return '<tr><th scope="row">' + esc(r[0]) + '</th><td class="ws-mono">' + r[1] + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function toggleRow(id, label, desc, startOn) {
    return '<div class="ws-toggle-row"><div><strong>' + esc(label) + '</strong>' + (desc ? '<div class="ws-muted">' + esc(desc) + '</div>' : '') +
      '</div><button type="button" class="ws-switch' + (startOn ? ' is-on' : '') + '" role="switch" aria-checked="' + !!startOn + '" data-toggle="' + esc(id) + '" data-on="' + !!startOn + '" aria-label="' + esc(label) + '"><span class="ws-switch-knob"></span></button></div>';
  }
  function bindToggles(root) {
    root.querySelectorAll('[data-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var on = btn.getAttribute('data-on') !== 'true';
        btn.setAttribute('data-on', String(on));
        btn.setAttribute('aria-checked', String(on));
        btn.classList.toggle('is-on', on);
        btn.dispatchEvent(new CustomEvent('toggle-change', { bubbles: true, detail: { id: btn.getAttribute('data-toggle'), on: on } }));
      });
    });
  }
  function toggleState(root, id) {
    var b = root.querySelector('[data-toggle="' + id + '"]');
    return b ? b.getAttribute('data-on') === 'true' : false;
  }
  function setToggle(root, id, on) {
    var b = root.querySelector('[data-toggle="' + id + '"]');
    if (!b) return;
    b.setAttribute('data-on', String(on));
    b.setAttribute('aria-checked', String(on));
    b.classList.toggle('is-on', on);
  }

  window.LabUI = {
    esc: esc,
    choiceGroup: choiceGroup, selectedValue: selectedValue,
    indicatorList: indicatorList, checklistResult: checklistResult,
    fieldsTable: fieldsTable,
    toggleRow: toggleRow, bindToggles: bindToggles, toggleState: toggleState, setToggle: setToggle
  };

  var current = null;

  function dispatchCleanup(root) {
    if (!root) return;
    try { root.dispatchEvent(new CustomEvent('ws-cleanup')); } catch (e) { /* ignore */ }
  }

  function open(dept, exercise, mode, opts) {
    opts = opts || {};
    closeTimer();
    var impl = (window.LabExerciseImpl || {})[exercise.id];
    var root = document.getElementById('ws-main');
    var titleEl = document.getElementById('ws-title');
    if (!root || !impl) return false;

    dispatchCleanup(root);

    current = {
      exercise: exercise, dept: dept, mode: mode || 'training',
      validator: null, extra: null, hintText: opts.hint || '', hintsUsed: 0,
      evidence: [], evidenceKeys: {}, timerInt: null, deadline: null, submitted: false,
      onReturn: opts.onReturn || null, onPass: opts.onPass || null,
      onNext: opts.onNext || null, nextLabel: opts.nextLabel || 'Next mission →',
      isFinal: !!opts.isFinal
    };

    document.getElementById('ws-dept').textContent = dept ? (dept.officer + ' · ' + dept.role) : 'Operation CyberShield';
    titleEl.textContent = exercise.title;
    document.getElementById('ws-objective').textContent = exercise.objective || '';
    document.getElementById('ws-briefing').textContent = exercise.briefing || '';
    document.getElementById('ws-instructions').innerHTML = exercise.instructions || '';
    document.getElementById('ws-mode').textContent = ({ training: 'Training mode', operations: 'Operations mode', critical: 'Critical mode' })[current.mode] || 'Training mode';
    document.getElementById('ws-feedback').innerHTML = '';
    document.getElementById('ws-feedback').className = 'ws-feedback hidden';
    document.getElementById('ws-evidence-list').innerHTML = '<li class="ws-muted">No evidence collected yet. Inspect items in the workspace to add evidence.</li>';
    document.getElementById('ws-hint-box').classList.add('hidden');
    document.getElementById('ws-hint-btn').disabled = false;
    document.getElementById('ws-submit').disabled = false;
    var nextBtn = document.getElementById('ws-next-btn');
    if (nextBtn) nextBtn.classList.add('hidden');

    root.innerHTML = '';
    var ctx = {
      root: root,
      mode: current.mode,
      exercise: exercise,
      dept: dept,
      setValidator: function (fn) { current.validator = fn; },
      onSubmitExtra: function (fn) { current.extra = fn; },
      setHint: function (t) { current.hintText = t; },
      setInstructions: function (html) {
        var el = document.getElementById('ws-instructions');
        if (el) el.innerHTML = html || '';
      },
      addEvidence: function (item) {
        if (!current || !item) return false;
        var key = String(item.title || '') + '::' + String(item.detail || '');
        if (current.evidenceKeys[key]) return false;
        current.evidenceKeys[key] = true;
        current.evidence.push(item);
        var list = document.getElementById('ws-evidence-list');
        if (list.querySelector('.ws-muted')) list.innerHTML = '';
        var li = document.createElement('li');
        li.innerHTML = '<strong>' + esc(item.title) + '</strong>' + (item.detail ? '<div class="ws-mono">' + esc(item.detail) + '</div>' : '');
        list.appendChild(li);
        if (window.LabAudio) window.LabAudio.click();
        return true;
      },
      getEvidence: function () { return current ? current.evidence.slice() : []; }
    };
    current.ctx = ctx;
    try {
      impl.mount(root, ctx);
    } catch (e) {
      root.innerHTML = '<p class="ws-alert is-error">This exercise failed to load (' + esc(e.message) + '). Please return and try another mission.</p>';
    }
    bindToggles(root);

    if (current.mode === 'critical') startTimer();
    else document.getElementById('ws-timer').textContent = '';

    var section = document.getElementById('ws-section');
    section.classList.remove('hidden');
    section.scrollTop = 0;
    var submit = document.getElementById('ws-submit');
    if (titleEl) titleEl.setAttribute('tabindex', '-1');
    submit.focus();
    return true;
  }

  function startTimer() {
    var totalSec = 300;
    current.deadline = Date.now() + totalSec * 1000;
    var timerEl = document.getElementById('ws-timer');
    function tick() {
      var left = Math.max(0, Math.round((current.deadline - Date.now()) / 1000));
      var m = Math.floor(left / 60), s = left % 60;
      timerEl.textContent = '⏱ ' + m + ':' + (s < 10 ? '0' : '') + s;
      timerEl.classList.toggle('is-low', left <= 60);
      if (left <= 0) {
        closeTimer();
        showFeedback(false, 'Time expired', '<p>When a real incident is running, time pressure is exactly why preparation matters. Review the briefing and try again — in Training mode if you want to practise without the clock.</p>');
        document.getElementById('ws-submit').disabled = true;
      }
    }
    tick();
    current.timerInt = setInterval(tick, 1000);
  }
  function closeTimer() {
    if (current && current.timerInt) { clearInterval(current.timerInt); current.timerInt = null; }
  }
  function showFeedback(passed, title, bodyHTML) {
    var fb = document.getElementById('ws-feedback');
    fb.className = 'ws-feedback ' + (passed ? 'is-pass' : 'is-fail');
    fb.innerHTML = '<h4>' + esc(title) + '</h4>' + bodyHTML;
    fb.setAttribute('tabindex', '-1');
    fb.focus();
  }
  function submit() {
    if (!current || !current.validator || current.submitted) return;
    if (current.extra) { try { current.extra(); } catch (e) { /* surfaced by validator */ } }
    var result;
    try { result = current.validator(); }
    catch (e) { result = { passed: false, title: 'Something went wrong', bodyHTML: '<p>' + esc(e.message) + '</p>' }; }
    if (!result) return;
    showFeedback(result.passed, result.title || (result.passed ? 'Mission complete' : 'Not yet'), result.bodyHTML || '');
    if (window.LabAudio) { if (result.passed) window.LabAudio.success(); else window.LabAudio.fail(); }
    if (result.passed) {
      current.submitted = true;
      closeTimer();
      var submitBtn = document.getElementById('ws-submit');
      if (submitBtn) submitBtn.disabled = true;
      var nextBtn = document.getElementById('ws-next-btn');
      if (nextBtn && current.onNext) {
        nextBtn.textContent = current.nextLabel;
        nextBtn.classList.remove('hidden');
      }
      if (current.onPass) current.onPass(result, current);
      if (window.CyberLabApp) window.CyberLabApp.handleExercisePass(current.exercise, current.dept, current);
    }
  }
  function useHint() {
    if (!current) return;
    var limit = current.mode === 'training' ? Infinity : (current.mode === 'operations' ? 2 : 1);
    if (current.hintsUsed >= limit) {
      var fb = document.getElementById('ws-feedback');
      fb.className = 'ws-feedback is-info';
      fb.innerHTML = '<h4>Hint limit reached</h4><p>In ' + esc(current.mode) + ' mode you have used your available hints. Re-read the briefing and evidence — you can do this.</p>';
      return;
    }
    current.hintsUsed++;
    var box = document.getElementById('ws-hint-box');
    box.innerHTML = '<strong>Hint:</strong> ' + esc(current.hintText || 'Re-check the evidence panel items and the instructions above.');
    box.classList.remove('hidden');
  }
  function close() {
    closeTimer();
    var section = document.getElementById('ws-section');
    if (section) section.classList.add('hidden');
    var main = document.getElementById('ws-main');
    dispatchCleanup(main);
    if (main) main.innerHTML = '';
    var nextBtn = document.getElementById('ws-next-btn');
    if (nextBtn) nextBtn.classList.add('hidden');
    var cb = current && current.onReturn;
    current = null;
    if (cb) cb();
  }
  function next() {
    if (!current || !current.onNext) return;
    var go = current.onNext;
    closeTimer();
    var main = document.getElementById('ws-main');
    dispatchCleanup(main);
    if (main) main.innerHTML = '';
    current = null;
    go();
  }
  window.LabWorkspace = {
    open: open, submit: submit, useHint: useHint, close: close, next: next,
    current: function () { return current; }
  };
  document.addEventListener('DOMContentLoaded', function () {
    var s = document.getElementById('ws-submit');
    var h = document.getElementById('ws-hint-btn');
    var r = document.getElementById('ws-return-btn');
    var x = document.getElementById('ws-close-x');
    var n = document.getElementById('ws-next-btn');
    if (s) s.addEventListener('click', submit);
    if (h) h.addEventListener('click', useHint);
    if (r) r.addEventListener('click', close);
    if (x) x.addEventListener('click', close);
    if (n) n.addEventListener('click', next);
  });
})();
