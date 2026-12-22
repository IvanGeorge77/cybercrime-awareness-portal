/* CyberDome Operations Center – subtle WebAudio UI sounds. Lazy context on
   first gesture; never autoplays. Mute persisted in progress settings. */
(function () {
  'use strict';
  var ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) { ctx = null; }
    return ctx;
  }
  function tone(freq, t0, dur, type, gain) {
    var ac = ensure(); if (!ac) return;
    if (window.LabProgress && window.LabProgress.get().settings.muted) return;
    if (ac.state === 'suspended') ac.resume();
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    var start = ac.currentTime + (t0 || 0);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain || 0.06, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + (dur || 0.12));
    o.connect(g); g.connect(ac.destination);
    o.start(start); o.stop(start + (dur || 0.12) + 0.03);
  }
  window.LabAudio = {
    select: function () { tone(880, 0, 0.08, 'sine', 0.05); },
    click: function () { tone(520, 0, 0.06, 'triangle', 0.04); },
    start: function () { tone(440, 0, 0.09, 'sine', 0.05); tone(660, 0.09, 0.09, 'sine', 0.05); },
    success: function () { tone(523, 0, 0.1, 'sine', 0.06); tone(659, 0.09, 0.1, 'sine', 0.06); tone(784, 0.18, 0.16, 'sine', 0.06); },
    fail: function () { tone(220, 0, 0.14, 'triangle', 0.05); tone(185, 0.12, 0.18, 'triangle', 0.05); },
    achievement: function () { tone(659, 0, 0.12, 'triangle', 0.07); tone(880, 0.1, 0.12, 'triangle', 0.07); tone(1318, 0.2, 0.22, 'sine', 0.06); },
    unlock: function () { tone(392, 0, 0.12, 'sine', 0.06); tone(587, 0.1, 0.18, 'sine', 0.06); }
  };
})();
