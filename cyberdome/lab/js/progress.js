/* CyberDome Operations Center – progression persistence.
   Single versioned key: cd_practical_lab_progress (v1), fully separate from
   existing portal keys. Never stores real passwords/OTP secrets. */
(function () {
  'use strict';
  var KEY = 'cd_practical_lab_progress';
  var VERSION = 1;
  function defaultState() {
    return {
      version: VERSION, xp: 0, completed: {}, achievements: {},
      settings: { muted: false, reducedMotion: false, force2D: false },
      cybershield: { stage: 0, evidence: [], decisions: {}, timeline: [], completed: false, severity: null },
      savedAt: null
    };
  }
  function validate(raw) {
    var s = defaultState();
    if (!raw || typeof raw !== 'object') return s;
    if (typeof raw.xp === 'number' && isFinite(raw.xp) && raw.xp >= 0) s.xp = Math.floor(raw.xp);
    if (raw.completed && typeof raw.completed === 'object') s.completed = raw.completed;
    if (raw.achievements && typeof raw.achievements === 'object') s.achievements = raw.achievements;
    if (raw.settings && typeof raw.settings === 'object') {
      s.settings.muted = !!raw.settings.muted;
      s.settings.reducedMotion = !!raw.settings.reducedMotion;
      s.settings.force2D = !!raw.settings.force2D;
    }
    if (raw.cybershield && typeof raw.cybershield === 'object') {
      var cs = raw.cybershield;
      s.cybershield.stage = typeof cs.stage === 'number' ? cs.stage : 0;
      s.cybershield.evidence = Array.isArray(cs.evidence) ? cs.evidence : [];
      s.cybershield.decisions = (cs.decisions && typeof cs.decisions === 'object') ? cs.decisions : {};
      s.cybershield.timeline = Array.isArray(cs.timeline) ? cs.timeline : [];
      s.cybershield.completed = !!cs.completed;
      s.cybershield.severity = cs.severity || null;
    }
    return s;
  }
  var state = load();
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      return validate(JSON.parse(raw));
    } catch (e) { return defaultState(); }
  }
  function save() {
    state.savedAt = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* keep playing in-memory */ }
  }
  function get() { return state; }
  function rankFor(xp) {
    var ranks = window.LabData.RANKS;
    var current = ranks[0], next = null;
    for (var i = 0; i < ranks.length; i++) {
      if (xp >= ranks[i].xp) current = ranks[i];
      if (xp < ranks[i].xp) { next = ranks[i]; break; }
    }
    return { current: current, next: next };
  }
  function checkAchievements() {
    var newly = [];
    window.LabData.ACHIEVEMENTS.forEach(function (a) {
      if (!state.achievements[a.id] && a.test(state)) {
        state.achievements[a.id] = new Date().toISOString();
        newly.push(a);
      }
    });
    if (newly.length) save();
    return newly;
  }
  function awardOnce(id, xp) {
    if (state.completed[id]) return { awarded: 0, total: state.xp, newAchievements: [] };
    state.completed[id] = { xp: xp, at: new Date().toISOString() };
    state.xp += xp;
    var unlocked = checkAchievements();
    save();
    return { awarded: xp, total: state.xp, newAchievements: unlocked };
  }
  function setSetting(k, v) { state.settings[k] = !!v; save(); }
  function allDepartmentsComplete() {
    return window.LabData.DEPARTMENTS.every(function (d) { return window.LabData.deptComplete(state, d.id); });
  }
  function resetCyberShield() {
    state.cybershield = { stage: 0, evidence: [], decisions: {}, timeline: [], completed: false, severity: null };
    save();
  }
  function resetAll() {
    var keepSettings = state.settings;
    state = defaultState();
    state.settings = keepSettings;
    save();
    return state;
  }
  window.LabProgress = {
    KEY: KEY, get: get, save: save,
    reload: function () { state = load(); return state; },
    rankFor: rankFor, awardOnce: awardOnce, checkAchievements: checkAchievements,
    setSetting: setSetting, allDepartmentsComplete: allDepartmentsComplete,
    resetCyberShield: resetCyberShield, resetAll: resetAll
  };
})();
