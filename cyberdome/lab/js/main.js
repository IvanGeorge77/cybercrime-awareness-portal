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
    var achCount = Object.keys(st.achievements).length;
    var achEl = $('hud-achievements');
    if (achEl) achEl.textContent = achCount + ' / ' + window.LabData.ACHIEVEMENTS.length;
    var ranksStrip = $('ranks-strip');
    if (ranksStrip) {
      ranksStrip.innerHTML = window.LabData.RANKS.map(function (rk) {
        var reached = st.xp >= rk.xp;
        return '<span class="lab-rank-pill' + (reached ? ' is-reached' : '') + '">' + (reached ? '✓ ' : '') + esc(rk.name) + ' (' + rk.xp + ' XP)</span>';
      }).join('');
    }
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
    var mode2dBtn = $('hud-2d-btn');
    if (mode2dBtn) mode2dBtn.textContent = st.settings.force2D ? 'Use 3D office' : 'Use 2D hub';
    var qBtn = $('hud-quality-btn');
    if (qBtn) qBtn.classList.toggle('hidden', !!st.settings.force2D || !office);
    var retBtn = $('hud-return-btn');
    if (retBtn) retBtn.textContent = (st.settings.force2D || !office) ? '⟲ Operations hub' : '⟲ Hologram table';
  }

  function hologramSummary() {
    var summary = {};
    window.LabData.DEPARTMENTS.forEach(function (d) {
      var p = window.LabData.deptProgress(state(), d.id);
      summary[d.id] = { text: p.done + '/' + p.total + ' complete', frac: p.total ? p.done / p.total : 0, locked: false };
    });
    var cs = state().cybershield;
    summary['cybershield'] = {
      text: cs.completed ? 'COMPLETE ✓' : ('Stage ' + Math.min(6, (cs.stage || 0) + 1) + ' of 6'),
      frac: cs.completed ? 1 : ((cs.stage || 0) / 6),
      locked: false
    };
    return summary;
  }

  function renderChips() {
    var wrap = $('holo-chips');
    if (!wrap) return;
    var summary = hologramSummary();
    var html = window.LabData.DEPARTMENTS.map(function (d) {
      var info = summary[d.id];
      return '<button type="button" class="lab-chip' + (selectedDept === d.id ? ' is-active' : '') + '" data-dept="' + d.id + '" style="--chip:' + d.color + '">' +
        '<span class="lab-chip-letter">' + d.letter + '</span><span><strong>' + esc(d.title) + '</strong><br><small>' + esc(d.officer) + ' · ' + esc(info.text) + '</small></span></button>';
    }).join('');
    var csInfo = summary['cybershield'];
    html += '<button type="button" class="lab-chip lab-chip-final' + (selectedDept === 'cybershield' ? ' is-active' : '') + '" data-dept="cybershield">' +
      '<span class="lab-chip-letter">CS</span><span><strong>Operation CyberShield</strong><br><small>' + esc(csInfo.text) + '</small></span></button>';
    wrap.innerHTML = html;
    wrap.querySelectorAll('[data-dept]').forEach(function (b) {
      b.addEventListener('click', function () { selectDepartment(b.getAttribute('data-dept')); });
    });

    var totalDone = Object.keys(state().completed).filter(function (k) { return k !== 'cybershield'; }).length;
    var fbSum = $('fallback-summary');
    if (fbSum) fbSum.textContent = totalDone + ' / ' + window.LabData.EXERCISES.length + ' missions complete · ' + state().xp + ' XP';

    var fb = $('fallback-grid');
    if (fb) {
      fb.innerHTML = window.LabData.DEPARTMENTS.map(function (d) {
        var info = summary[d.id];
        var pct = Math.round((info.frac || 0) * 100);
        return '<article class="lab-fallback-card" style="--chip:' + d.color + '">' +
          '<h3><span class="lab-chip-letter" style="background:' + d.color + ';width:30px;height:30px;font-size:0.85rem;">' + d.letter + '</span> ' + esc(d.title) + '</h3>' +
          '<p>' + esc(d.short) + '</p>' +
          '<p class="ws-muted">' + esc(d.officer) + ' · ' + esc(d.role) + ' · <strong>' + esc(info.text) + '</strong></p>' +
          '<div class="lab-fb-bar"><div class="lab-fb-fill" style="width:' + pct + '%"></div></div>' +
          '<button type="button" class="lab-btn-primary" data-dept="' + d.id + '">Visit ' + esc(d.officer) + '</button></article>';
      }).join('') +
        '<article class="lab-fallback-card lab-fallback-final">' +
        '<h3><span class="lab-chip-letter" style="background:#e8b34b;width:30px;height:30px;font-size:0.85rem;">CS</span> Operation CyberShield</h3>' +
        '<p>The integrated CyberCorp incident across all five departments. Status: <strong>' + esc(csInfo.text) + '</strong></p>' +
        '<div class="lab-fb-bar"><div class="lab-fb-fill" style="width:' + Math.round((csInfo.frac || 0) * 100) + '%;background:#e8b34b;"></div></div>' +
        '<button type="button" class="lab-btn-primary" data-dept="cybershield">Open Operation CyberShield</button></article>';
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
      '<div class="lab-dept-top">' +
        '<div class="lab-dept-head"><span class="lab-dept-badge" style="background:' + dept.color + '">' + dept.letter + '</span>' +
        '<div><h3>' + esc(dept.officer) + ' — ' + esc(dept.title) + '</h3>' +
        '<p class="ws-muted">' + prog.done + '/' + prog.total + ' complete · 100 XP each (awarded once)</p></div></div>' +
        '<button type="button" class="lab-icon-close" id="dept-close-btn" aria-label="Close department panel">✕</button>' +
      '</div>' +
      '<fieldset class="lab-mode-select"><legend>Difficulty mode</legend>' +
      [['training', 'Training — unlimited step-by-step hints'], ['operations', 'Operations — max 2 hints'], ['critical', 'Critical — 1 hint + 5-min timer']].map(function (m) {
        return '<label><input type="radio" name="lab-mode" value="' + m[0] + '"' + (selectedMode === m[0] ? ' checked' : '') + ' /> ' + m[1] + '</label>';
      }).join('') + '</fieldset>' +
      '<div class="lab-ex-grid">' + list.map(function (e) {
        var done = !!state().completed[e.id];
        return '<button type="button" class="lab-ex-btn' + (done ? ' is-done' : '') + '" data-exercise="' + e.id + '">' +
          '<strong>' + (done ? '✓ ' : '') + esc(e.title) + '</strong><small>' + esc(e.objective) + '</small>' +
          '<small class="lab-ex-xp">' + (done ? 'Completed · replay for practice' : '100 XP') + '</small></button>';
      }).join('') + '</div>';
    var closeBtn = $('dept-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', returnToTable);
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
      '<div class="lab-dept-top">' +
        '<div class="lab-dept-head"><span class="lab-dept-badge" style="background:#e8b34b">CS</span>' +
        '<div><h3>Operation CyberShield — CyberCorp incident</h3>' +
        '<p class="ws-muted">' + (cs.completed ? 'Completed. Severity: ' + esc(cs.severity || 'High') + ' (contained). Replay Stage 6 or restart anytime.'
          : 'Stage ' + Math.min(6, (cs.stage || 0) + 1) + ' of 6 · evidence and decisions carry across every stage.') + '</p></div></div>' +
        '<button type="button" class="lab-icon-close" id="dept-close-btn" aria-label="Close panel">✕</button>' +
      '</div>' +
      '<ol class="lab-stage-list">' + stages.map(function (s, i) {
        var cls = cs.completed || i < cs.stage ? 'is-done' : (i === cs.stage ? 'is-current' : '');
        return '<li class="' + cls + '">' + (cs.completed || i < cs.stage ? '✓ ' : '') + esc(s) + '</li>';
      }).join('') + '</ol>' +
      '<div class="lab-dept-actions">' +
      (cs.completed
        ? '<button type="button" class="lab-btn-primary" id="cs-start">Replay Final Report (Stage 6)</button>' +
          '<button type="button" class="lab-btn-secondary" id="cs-restart">Restart from Stage 1</button>'
        : '<button type="button" class="lab-btn-primary" id="cs-start">Continue Operation CyberShield — Stage ' + ((cs.stage || 0) + 1) + '</button>') +
      '</div>';
    var closeBtn = $('dept-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', returnToTable);
    var btn = $('cs-start');
    if (btn) btn.addEventListener('click', function () { openCyberShieldStage(); });
    var restartBtn = $('cs-restart');
    if (restartBtn) restartBtn.addEventListener('click', function () {
      window.LabProgress.resetCyberShield();
      renderChips();
      renderFinalPanel();
      openCyberShieldStage();
    });
    panel.classList.remove('hidden');
  }

  function selectDepartment(id) {
    if (window.LabAudio) window.LabAudio.select();
    selectedDept = id;
    renderChips();
    var hint = $('lab-canvas-hint');
    if (hint) hint.classList.add('is-hidden');
    var panel = $('dept-panel');
    if (panel) panel.classList.add('hidden');
    if (id === 'cybershield') {
      if (office) office.flyTo('table');
      window.LabDialogue.show({
        officer: 'All officers', department: 'Operation CyberShield', letter: 'CS', color: '#e8b34b',
        lines: ['CyberCorp emergency: phishing email, mobile payment lure, compromised account, suspicious traffic — one connected incident.', 'You are incident coordinator. Work the six stages; your evidence follows you. Shall we begin?'],
        onLine: function () { if (office) office.officerState(STAGE_OFFICERS[Math.min(5, state().cybershield.stage || 0)], 'talking'); },
        onDone: function () { renderFinalPanel(); },
        onCancel: returnToTable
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
      onDone: function () { renderExerciseList(dept); },
      onCancel: returnToTable
    });
  }

  function returnToTable() {
    if (window.LabAudio) window.LabAudio.click();
    selectedDept = null;
    renderChips();
    window.LabDialogue.hide();
    var p = $('dept-panel'); if (p) p.classList.add('hidden');
    var hint = $('lab-canvas-hint'); if (hint) hint.classList.remove('is-hidden');
    if (office) {
      office.flyTo('table');
      window.LabData.DEPARTMENTS.forEach(function (d) { office.officerState(d.id, 'returning'); });
    }
  }

  function nextExerciseInDept(dept, currentEx) {
    var list = window.LabData.EXERCISES.filter(function (e) { return e.dept === dept.id; });
    var idx = list.findIndex(function (e) { return e.id === currentEx.id; });
    for (var i = idx + 1; i < list.length; i++) {
      if (!state().completed[list[i].id]) return list[i];
    }
    return idx >= 0 && idx + 1 < list.length ? list[idx + 1] : null;
  }

  function openExercise(dept, exercise) {
    if (window.LabAudio) window.LabAudio.start();
    var nextEx = nextExerciseInDept(dept, exercise);
    var ok = window.LabWorkspace.open(dept, exercise, selectedMode, {
      nextLabel: nextEx ? ('Next: ' + nextEx.title + ' →') : '',
      onNext: nextEx ? function () { openExercise(dept, nextEx); } : null,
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

  function handleExercisePass(exercise, dept) {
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
      else toast('Final report filed', 'Operation CyberShield replay complete.');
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

  function toggleAchModal(open) {
    var modal = $('ach-modal'), back = $('ach-backdrop'), btn = $('hud-ach-btn');
    if (!modal || !back) return;
    var show = open === undefined ? modal.classList.contains('hidden') : !!open;
    modal.classList.toggle('hidden', !show);
    back.classList.toggle('hidden', !show);
    if (btn) {
      btn.setAttribute('aria-expanded', show ? 'true' : 'false');
      btn.classList.toggle('is-active', show);
    }
    if (show) {
      var closeBtn = $('ach-close-btn');
      if (closeBtn) closeBtn.focus();
    } else {
      var confirmBox = $('lab-reset-confirm');
      if (confirmBox) confirmBox.classList.add('hidden');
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
      var nextVal = !state().settings.reducedMotion;
      window.LabProgress.setSetting('reducedMotion', nextVal);
      document.body.classList.toggle('lab-reduced-motion', nextVal);
      if (office && office.setReducedMotion) office.setReducedMotion(nextVal);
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

    var achBtn = $('hud-ach-btn');
    var achClose = $('ach-close-btn');
    var achBack = $('ach-backdrop');
    if (achBtn) achBtn.addEventListener('click', function () { toggleAchModal(); });
    if (achClose) achClose.addEventListener('click', function () { toggleAchModal(false); });
    if (achBack) achBack.addEventListener('click', function () { toggleAchModal(false); });

    var resetBtn = $('lab-reset-btn');
    var resetConfirm = $('lab-reset-confirm');
    var resetYes = $('lab-reset-yes');
    var resetNo = $('lab-reset-no');
    if (resetBtn && resetConfirm) {
      resetBtn.addEventListener('click', function () { resetConfirm.classList.remove('hidden'); });
    }
    if (resetNo && resetConfirm) {
      resetNo.addEventListener('click', function () { resetConfirm.classList.add('hidden'); });
    }
    if (resetYes && resetConfirm) {
      resetYes.addEventListener('click', function () {
        window.LabProgress.resetAll();
        resetConfirm.classList.add('hidden');
        toggleAchModal(false);
        returnToTable();
        renderHUD();
        renderChips();
        toast('Progress reset', 'All Operations Center XP, missions, and achievements were cleared.');
      });
    }

    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      var ws = $('ws-section');
      if (ws && !ws.classList.contains('hidden')) { window.LabWorkspace.close(); return; }
      var ach = $('ach-modal');
      if (ach && !ach.classList.contains('hidden')) { toggleAchModal(false); return; }
      var dlg = $('dialogue-panel');
      var panel = $('dept-panel');
      if ((dlg && !dlg.classList.contains('hidden')) || (panel && !panel.classList.contains('hidden'))) {
        returnToTable();
      }
    });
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
    initOffice();
    initControls();
    renderHUD();
    renderChips();
  });
})();
