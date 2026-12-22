/* CyberDome Operations Center – full-screen application controller.
   Wires the 3D office (or 2D fallback), officer dialogue, holographic
   table options (3D panels + accessible HTML controls), full-screen
   exercise workspaces, XP/achievement toasts, and Operation CyberShield.
   Existing portal keys are never touched; this lab uses only
   cd_practical_lab_progress (see progress.js). */
(function () {
  'use strict';

  var office = null;
  var selectedDept = null;
  var selectedMode = 'training';
  var STAGE_OFFICERS = ['phishing', 'mobile', 'password', 'forensics', 'network', 'network'];

  function $(id) { return document.getElementById(id); }
  function esc(s) { return window.LabUI ? window.LabUI.esc(s) : String(s); }
  function state() { return window.LabProgress.get(); }
  function deptById(id) {
    return window.LabData.DEPARTMENTS.filter(function (d) { return d.id === id; })[0] || null;
  }

  function toast(title, body) {
    var wrap = $('lab-toasts');
    if (!wrap) return;
    var t = document.createElement('div');
    t.className = 'lab-toast';
    t.setAttribute('role', 'status');
    t.innerHTML = '<strong>' + esc(title) + '</strong>' + (body ? '<div>' + esc(body) + '</div>' : '');
    wrap.appendChild(t);
    if (window.LabAudio) window.LabAudio.achievement();
    setTimeout(function () { t.classList.add('is-out'); }, 4200);
    setTimeout(function () { if (t.parentNode === wrap) wrap.removeChild(t); }, 4800);
  }

  function rankInfo() { return window.LabProgress.rankFor(state().xp); }

  function renderHUD() {
    var st = state();
    var r = rankInfo();
    var xpEl = $('hud-xp'); if (xpEl) xpEl.textContent = st.xp + ' XP';
    var rankEl = $('hud-rank'); if (rankEl) rankEl.textContent = r.current.name;
    var nextEl = $('hud-next');
    if (nextEl) nextEl.textContent = r.next ? ('Next: ' + r.next.name + ' at ' + r.next.xp + ' XP') : 'Highest rank reached';
    var bar = $('hud-xp-bar');
    if (bar) {
      var lo = r.current.xp, hi = r.next ? r.next.xp : r.current.xp;
      var pct = r.next ? Math.round(((st.xp - lo) / (hi - lo)) * 100) : 100;
      bar.style.width = pct + '%';
      var track = bar.parentElement;
      if (track) track.setAttribute('aria-valuenow', String(pct));
    }
    var achEl = $('hud-achievements');
    if (achEl) achEl.textContent = Object.keys(st.achievements).length + ' / ' + window.LabData.ACHIEVEMENTS.length + ' achievements';
    var achList = $('achievement-list');
    if (achList) {
      achList.innerHTML = window.LabData.ACHIEVEMENTS.map(function (a) {
        var owned = !!st.achievements[a.id];
        return '<li class="' + (owned ? 'is-owned' : '') + '"><strong>' + (owned ? '★ ' : '☆ ') + esc(a.name) + '</strong> — ' + esc(a.desc) + (owned ? ' <span class="ws-badge is-good">Unlocked</span>' : '') + '</li>';
      }).join('');
    }
    var muteBtn = $('hud-mute-btn');
    if (muteBtn) muteBtn.textContent = st.settings.muted ? '🔇 Sound off' : '🔊 Sound on';
    var rmBtn = $('hud-rm-btn');
    if (rmBtn) rmBtn.textContent = st.settings.reducedMotion ? 'Reduce motion: ON' : 'Reduce motion: OFF';
  }

  function hologramSummary() {
    var summary = {};
    window.LabData.DEPARTMENTS.forEach(function (d) {
      var p = window.LabData.deptProgress(state(), d.id);
      summary[d.id] = { text: p.done + '/' + p.total + ' complete', frac: p.total ? p.done / p.total : 0, locked: false };
    });
    var unlocked = window.LabProgress.allDepartmentsComplete();
    var cs = state().cybershield;
    summary['cybershield'] = {
      text: cs.completed ? 'COMPLETE ✓' : (unlocked ? 'Stage ' + Math.min(6, (cs.stage || 0) + 1) + ' of 6' : 'LOCKED'),
      frac: cs.completed ? 1 : (unlocked ? (cs.stage || 0) / 6 : 0),
      locked: !unlocked
    };
    return summary;
  }

  function renderChips() {
    var wrap = $('holo-chips');
    if (!wrap) return;
    var summary = hologramSummary();
    var html = window.LabData.DEPARTMENTS.map(function (d) {
      var info = summary[d.id];
      return '<button type="button" class="lab-chip" data-dept="' + d.id + '" style="--chip:' + d.color + '">' +
        '<span class="lab-chip-letter">' + d.letter + '</span><span><strong>' + esc(d.title) + '</strong><br><small>' + esc(d.officer) + ' · ' + esc(info.text) + '</small></span></button>';
    }).join('');
    var csInfo = summary['cybershield'];
    html += '<button type="button" class="lab-chip lab-chip-final' + (csInfo.locked ? ' is-locked' : '') + '" data-dept="cybershield">' +
      '<span class="lab-chip-letter">CS</span><span><strong>Operation CyberShield</strong><br><small>' + (csInfo.locked ? '🔒 Complete all 5 departments' : esc(csInfo.text)) + '</small></span></button>';
    wrap.innerHTML = html;
    wrap.querySelectorAll('[data-dept]').forEach(function (b) {
      b.addEventListener('click', function () { selectDepartment(b.getAttribute('data-dept')); });
    });
    var fb = $('fallback-grid');
    if (fb) {
      fb.innerHTML = window.LabData.DEPARTMENTS.map(function (d) {
        var info = summary[d.id];
        return '<article class="lab-fallback-card"><h3>' + esc(d.title) + '</h3><p>' + esc(d.short) + '</p>' +
          '<p class="ws-muted">' + esc(d.officer) + ' · ' + esc(d.role) + ' · ' + esc(info.text) + '</p>' +
          '<button type="button" class="lab-btn-primary" data-dept="' + d.id + '">Visit officer</button></article>';
      }).join('') +
        '<article class="lab-fallback-card lab-fallback-final"><h3>Operation CyberShield</h3><p>The integrated incident. ' + (csInfo.locked ? 'Locked — complete all five departments first.' : 'Unlocked: ' + esc(csInfo.text)) + '</p>' +
        '<button type="button" class="lab-btn-primary" data-dept="cybershield">Open final mission</button></article>';
      fb.querySelectorAll('[data-dept]').forEach(function (b) {
        b.addEventListener('click', function () { selectDepartment(b.getAttribute('data-dept')); });
      });
    }
    if (office && office.refreshHolograms) office.refreshHolograms(summary);
  }

  function renderExerciseList(dept) {
    var panel = $('dept-panel');
    if (!panel) return;
    var list = window.LabData.EXERCISES.filter(function (e) { return e.dept === dept.id; });
    var prog = window.LabData.deptProgress(state(), dept.id);
    panel.innerHTML =
      '<div class="lab-dept-head"><span class="lab-dept-badge" style="background:' + dept.color + '">' + dept.letter + '</span>' +
      '<div><h3>' + esc(dept.officer) + ' — ' + esc(dept.title) + ' exercises</h3>' +
      '<p class="ws-muted">' + prog.done + '/' + prog.total + ' complete · 100 XP each (awarded once)</p></div></div>' +
      '<fieldset class="lab-mode-select"><legend>Difficulty mode</legend>' +
      [['training', 'Training — step-by-step hints'], ['operations', 'Operations — fewer hints'], ['critical', 'Critical — hint limits + 5-min timer']].map(function (m) {
        return '<label><input type="radio" name="lab-mode" value="' + m[0] + '"' + (selectedMode === m[0] ? ' checked' : '') + ' /> ' + m[1] + '</label>';
      }).join('') + '</fieldset>' +
      '<div class="lab-ex-grid">' + list.map(function (e) {
        var done = !!state().completed[e.id];
        return '<button type="button" class="lab-ex-btn' + (done ? ' is-done' : '') + '" data-exercise="' + e.id + '">' +
          '<strong>' + (done ? '✓ ' : '') + esc(e.title) + '</strong><small>' + esc(e.objective) + '</small>' +
          '<small class="lab-ex-xp">' + (done ? 'Completed · replay for practice' : '100 XP') + '</small></button>';
      }).join('') + '</div>';
    panel.querySelectorAll('input[name="lab-mode"]').forEach(function (r) {
      r.addEventListener('change', function () { selectedMode = r.value; });
    });
    panel.querySelectorAll('[data-exercise]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ex = window.LabData.EXERCISES.filter(function (x) { return x.id === b.getAttribute('data-exercise'); })[0];
        openExercise(dept, ex);
      });
    });
    panel.classList.remove('hidden');
  }

  function renderFinalPanel() {
    var panel = $('dept-panel');
    if (!panel) return;
    var cs = state().cybershield;
    var stages = window.LabData.FINAL_MISSION.stages;
    panel.innerHTML =
      '<div class="lab-dept-head"><span class="lab-dept-badge" style="background:#e8b34b">CS</span>' +
      '<div><h3>Operation CyberShield — CyberCorp incident</h3>' +
      '<p class="ws-muted">' + (cs.completed ? 'Completed. Severity: ' + esc(cs.severity || 'High') + ' (contained). Replay the report stage anytime.'
        : 'Stage ' + Math.min(6, (cs.stage || 0) + 1) + ' of 6 · evidence and decisions carry across every stage.') + '</p></div></div>' +
      '<ol class="lab-stage-list">' + stages.map(function (s, i) {
        var cls = cs.completed || i < cs.stage ? 'is-done' : (i === cs.stage ? 'is-current' : '');
        return '<li class="' + cls + '">' + (cs.completed || i < cs.stage ? '✓ ' : '') + esc(s) + '</li>';
      }).join('') + '</ol>' +
      (cs.completed ? '' : '<button type="button" class="lab-btn-primary" id="cs-start">Continue Operation CyberShield — Stage ' + ((cs.stage || 0) + 1) + '</button>');
    var btn = $('cs-start');
    if (btn) btn.addEventListener('click', function () { openCyberShieldStage(); });
    panel.classList.remove('hidden');
  }

  function selectDepartment(id) {
    if (window.LabAudio) window.LabAudio.select();
    selectedDept = id;
    var panel = $('dept-panel');
    if (panel) panel.classList.add('hidden');
    if (id === 'cybershield') {
      if (office) office.flyTo('table');
      if (!window.LabProgress.allDepartmentsComplete()) {
        window.LabDialogue.show({
          officer: 'Sophia', department: 'Network Security · Operation CyberShield (locked)', letter: 'ND', color: '#8fb7ff',
          lines: ["CyberShield stays locked until all five departments are complete — the incident uses everything each team teaches.", 'Finish the remaining exercises on the holographic table, then return. I will keep the perimeter warm.'],
          onLine: function () { if (office) office.officerState('network', 'talking'); },
          onDone: function () { if (office) office.officerState('network', 'returning'); }
        });
        return;
      }
      window.LabDialogue.show({
        officer: 'All officers', department: 'Operation CyberShield', letter: 'CS', color: '#e8b34b',
        lines: ['CyberCorp emergency: phishing email, mobile payment lure, compromised account, suspicious traffic — one connected incident.', 'You are incident coordinator. Work the six stages; your evidence follows you. Shall we begin?'],
        onLine: function () { if (office) office.officerState(STAGE_OFFICERS[Math.min(5, state().cybershield.stage || 0)], 'talking'); },
        onDone: function () { renderFinalPanel(); }
      });
      return;
    }
    var dept = deptById(id);
    if (!dept) return;
    if (office) {
      office.flyTo(id);
      office.officerState(id, 'greet');
    }
    window.LabDialogue.show({
      officer: dept.officer, department: dept.role, letter: dept.letter, color: dept.color,
      lines: dept.dialogue,
      onLine: function () {
        if (!office) return;
        office.officerState(id, 'talking');
        setTimeout(function () { if (office && selectedDept === id) office.officerState(id, 'point'); }, 1600);
      },
      onDone: function () { renderExerciseList(dept); }
    });
  }

  function returnToTable() {
    if (window.LabAudio) window.LabAudio.click();
    window.LabDialogue.hide();
    var p = $('dept-panel'); if (p) p.classList.add('hidden');
    if (office) {
      office.flyTo('table');
      window.LabData.DEPARTMENTS.forEach(function (d) { office.officerState(d.id, 'returning'); });
    }
  }

  function openExercise(dept, exercise) {
    if (window.LabAudio) window.LabAudio.start();
    var ok = window.LabWorkspace.open(dept, exercise, selectedMode, {
      onReturn: function () {
        if (office) office.officerState(dept.id, 'returning');
        renderExerciseList(dept);
      }
    });
    if (ok && office) office.officerState(dept.id, 'greet');
    return ok;
  }

  function openCyberShieldStage() {
    var cs = state().cybershield;
    var stage = Math.min(5, cs.stage || 0);
    var officerId = STAGE_OFFICERS[stage];
    var dept = deptById(officerId);
    var pseudo = {
      id: 'cybershield',
      title: 'Operation CyberShield — ' + window.LabData.FINAL_MISSION.stages[stage],
      objective: 'Coordinated incident response across all five departments.',
      briefing: 'Fictional CyberCorp incident. Decisions and evidence from earlier stages are carried into this stage automatically.'
    };
    if (office) { office.flyTo(officerId); office.officerState(officerId, 'talking'); }
    if (window.LabAudio) window.LabAudio.start();
    window.LabWorkspace.open(dept, pseudo, selectedMode, {
      isFinal: true,
      onReturn: function () { renderFinalPanel(); }
    });
  }

  function handleExercisePass(exercise, dept, current) {
    if (exercise.id === 'cybershield') {
      var cs = state().cybershield;
      var stage = cs.stage || 0;
      if (office && dept) office.celebrate(dept.id);
      if (stage < 5) {
        cs.stage = stage + 1;
        window.LabProgress.save();
        toast('Stage ' + (stage + 1) + ' complete', 'Evidence filed. Continuing to Stage ' + (stage + 2) + '…');
        setTimeout(function () { openCyberShieldStage(); }, 900);
        return;
      }
      var res = window.LabProgress.awardOnce('cybershield', window.LabData.XP_FINAL);
      renderHUD(); renderChips();
      if (res.awarded) toast('Operation CyberShield complete', '+500 XP' + (res.newAchievements.length ? ' · Achievement: ' + res.newAchievements.map(function (a) { return a.name; }).join(', ') : ''));
      window.LabData.DEPARTMENTS.forEach(function (d, i) {
        setTimeout(function () { if (office) office.celebrate(d.id); }, i * 350);
      });
      return;
    }
    var firstTime = !state().completed[exercise.id];
    var res2 = window.LabProgress.awardOnce(exercise.id, window.LabData.XP_PER_EXERCISE);
    if (office && dept) office.celebrate(dept.id);
    if (res2.awarded) {
      toast('Mission complete +' + res2.awarded + ' XP', res2.newAchievements.length ? 'Achievement unlocked: ' + res2.newAchievements.map(function (a) { return a.name; }).join(', ') : (dept ? dept.officer + ' acknowledges your work.' : ''));
    } else if (!firstTime) {
      toast('Practice run complete', 'XP is awarded once per exercise — replay still sharpens your instincts.');
    }
    renderHUD(); renderChips();
    if (selectedDept && deptById(selectedDept)) renderExerciseList(deptById(selectedDept));
  }

  function showFallback(reason) {
    var container = $('lab-canvas-wrap');
    var fallback = $('lab-fallback');
    var loading = $('lab-loading'); if (loading) loading.classList.add('hidden');
    if (container) container.classList.add('hidden');
    if (fallback) fallback.classList.remove('hidden');
    var notice = $('lab-3d-notice');
    if (notice) notice.textContent = reason;
  }

  function initOffice() {
    var container = $('lab-canvas-wrap');
    if (!container) return;
    if (state().settings.force2D) { showFallback('2D mode is on — the full hub works here without the 3D view. Use “Use 3D office” in the HUD to switch back.'); return; }
    if (!window.THREE || !window.LabOffice3D) { showFallback('3D could not load on this device/browser — the full hub works here in 2D mode.'); return; }
    try {
      office = window.LabOffice3D.init(container, function (id) { selectDepartment(id); });
      var loading = $('lab-loading'); if (loading) loading.classList.add('hidden');
      office.refreshHolograms(hologramSummary());
      window.LabData.DEPARTMENTS.forEach(function (d) { office.officerState(d.id, 'typing'); });
    } catch (e) {
      office = null;
      showFallback('3D could not start here (' + e.message + ') — the full hub works here in 2D mode.');
    }
  }

  function initControls() {
    var mute = $('hud-mute-btn');
    if (mute) mute.addEventListener('click', function () {
      window.LabProgress.setSetting('muted', !state().settings.muted);
      renderHUD();
      if (!state().settings.muted && window.LabAudio) window.LabAudio.click();
    });
    var rm = $('hud-rm-btn');
    if (rm) rm.addEventListener('click', function () {
      window.LabProgress.setSetting('reducedMotion', !state().settings.reducedMotion);
      document.body.classList.toggle('lab-reduced-motion', state().settings.reducedMotion);
      renderHUD();
    });
    if (state().settings.reducedMotion) document.body.classList.add('lab-reduced-motion');
    var q = $('hud-quality-btn');
    if (q) q.addEventListener('click', function () {
      var low = q.getAttribute('data-low') !== 'true';
      q.setAttribute('data-low', String(low));
      q.textContent = low ? 'Quality: Performance' : 'Quality: Full';
      if (office && office.setQuality) office.setQuality(low);
    });
    var mode2d = $('hud-2d-btn');
    if (mode2d) mode2d.addEventListener('click', function () {
      window.LabProgress.setSetting('force2D', !state().settings.force2D);
      window.location.reload();
    });
    var back = $('hud-return-btn');
    if (back) back.addEventListener('click', returnToTable);
  }

  window.CyberLabApp = {
    selectDepartment: selectDepartment,
    openExercise: openExercise,
    openCyberShieldStage: openCyberShieldStage,
    handleExercisePass: handleExercisePass,
    returnToTable: returnToTable,
    getOffice: function () { return office; },
    is3DAvailable: function () { return !!office; }
  };

  document.addEventListener('DOMContentLoaded', function () {
    renderHUD();
    renderChips();
    initControls();
    initOffice();
    renderHUD();
    renderChips();
  });
})();
