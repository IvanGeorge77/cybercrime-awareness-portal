/* CyberDome Operations Center – reusable officer dialogue component.
   One implementation for all five officers (and system notices), layered
   over the 3D scene. Continue advances lines and syncs officer animation
   via onLine; completion hands over to mission selection. */
(function () {
  'use strict';
  var current = null;

  function show(opts) {
    current = {
      lines: opts.lines || [],
      index: 0,
      onLine: opts.onLine || null,
      onDone: opts.onDone || null
    };
    var panel = document.getElementById('dialogue-panel');
    if (!panel) return;
    document.getElementById('dlg-officer').textContent = opts.officer || 'CyberDome Operations';
    document.getElementById('dlg-dept').textContent = opts.department || '';
    var avatar = document.getElementById('dlg-avatar');
    if (avatar) {
      avatar.textContent = (opts.letter || 'CD');
      avatar.style.background = opts.color || '#2878b5';
    }
    panel.classList.remove('hidden');
    paint();
    var btn = document.getElementById('dlg-continue');
    if (btn) btn.focus();
  }

  function paint() {
    if (!current) return;
    var textEl = document.getElementById('dlg-text');
    var stepEl = document.getElementById('dlg-step');
    var btn = document.getElementById('dlg-continue');
    if (textEl) textEl.textContent = current.lines[current.index] || '';
    if (stepEl) stepEl.textContent = 'Line ' + (current.index + 1) + ' of ' + current.lines.length;
    if (btn) btn.textContent = current.index >= current.lines.length - 1 ? 'Select a mission ↓' : 'Continue';
    if (current.onLine) current.onLine(current.index);
  }

  function advance() {
    if (!current) return;
    if (window.LabAudio) window.LabAudio.click();
    if (current.index < current.lines.length - 1) {
      current.index++;
      paint();
    } else {
      var done = current.onDone;
      hide();
      if (done) done();
    }
  }

  function hide() {
    var panel = document.getElementById('dialogue-panel');
    if (panel) panel.classList.add('hidden');
    current = null;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('dlg-continue');
    if (btn) btn.addEventListener('click', advance);
  });

  window.LabDialogue = { show: show, advance: advance, hide: hide };
})();
