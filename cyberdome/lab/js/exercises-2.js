/* CyberDome Operations Center – Identity Security (Ethan) exercises.
   Password Fortress. Everything is fictional and session-only where noted.
   TOTP follows RFC 6238 (HMAC-SHA1, 30-second window, 6 digits). */
(function () {
  'use strict';
  var UI = window.LabUI;
  var impl = window.LabExerciseImpl = window.LabExerciseImpl || {};

  function setInstr(ctx, html) { var n = document.getElementById('ws-instructions'); if (n) n.innerHTML = html; }
  function pass(body) { return { passed: true, title: 'Mission complete', bodyHTML: body }; }
  function fail(body) { return { passed: false, title: 'Not yet — keep going', bodyHTML: body }; }
  function drawQr(canvas, seed) {
    var g = canvas.getContext('2d'); var n = 25, cell = canvas.width / n; var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100) / 100; }
    g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.fillStyle = '#111827';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var f = (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
      if (!f && rnd() > 0.52) g.fillRect(x * cell, y * cell, cell, cell);
    }
    function finder(fx, fy) { g.fillStyle = '#111827'; g.fillRect(fx * cell, fy * cell, cell * 7, cell * 7); g.fillStyle = '#fff'; g.fillRect((fx + 1) * cell, (fy + 1) * cell, cell * 5, cell * 5); g.fillStyle = '#111827'; g.fillRect((fx + 2) * cell, (fy + 2) * cell, cell * 3, cell * 3); }
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
  }
  function randDigits(len) {
    var a = new Uint32Array(len);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    var s = ''; for (var i = 0; i < len; i++) s += String((a[i] || Math.floor(Math.random() * 10)) % 10);
    return s;
  }
  function genPassword(len) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';
    var a = new Uint32Array(len); if (crypto.getRandomValues) crypto.getRandomValues(a);
    var s = ''; for (var i = 0; i < len; i++) s += chars.charAt((a[i] || i * 7) % chars.length);
    return s;
  }
  function strength(pw) {
    var classes = 0;
    if (/[a-z]/.test(pw)) classes++;
    if (/[A-Z]/.test(pw)) classes++;
    if (/[0-9]/.test(pw)) classes++;
    if (/[^A-Za-z0-9]/.test(pw)) classes++;
    var common = /password|letmein|qwerty|admin|welcome|iloveyou|123456|dragon|monkey/i.test(pw);
    var score = pw.length * 2 + classes * 8 - (common ? 40 : 0);
    var level = pw.length === 0 ? '—' : (score < 25 || common ? 'Weak' : (score < 45 ? 'Moderate' : (score < 65 ? 'Strong' : 'Very Strong')));
    return { level: level, classes: classes, common: common, ok: level === 'Strong' || level === 'Very Strong' };
  }

  /* ---- RFC 6238 TOTP helpers ---- */
  function base32Encode(bytes) {
    var alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    var bits = 0, value = 0, out = '';
    bytes.forEach(function (b) {
      value = (value << 8) | b; bits += 8;
      while (bits >= 5) { out += alphabet.charAt((value >>> (bits - 5)) & 31); bits -= 5; }
    });
    if (bits > 0) out += alphabet.charAt((value << (5 - bits)) & 31);
    return out;
  }
  function hmacSha1Fallback(keyBytes, msgBytes) {
    function sha1(data) {
      var words = [], i;
      for (i = 0; i < data.length; i++) words[i >> 2] |= data[i] << (24 - (i % 4) * 8);
      words[data.length >> 2] |= 0x80 << (24 - (data.length % 4) * 8);
      words[(((data.length + 8) >> 6) << 4) + 15] = data.length * 8;
      var h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
      function rot(n, s) { return (n << s) | (n >>> (32 - s)); }
      for (i = 0; i < words.length; i += 16) {
        var w = new Array(80), t;
        for (t = 0; t < 16; t++) w[t] = words[i + t] | 0;
        for (t = 16; t < 80; t++) w[t] = rot(w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16], 1);
        var a = h0, b = h1, c = h2, d = h3, e = h4;
        for (t = 0; t < 80; t++) {
          var f = t < 20 ? ((b & c) | ((~b) & d)) : (t < 40 ? (b ^ c ^ d) : (t < 60 ? ((b & c) | (b & d) | (c & d)) : (b ^ c ^ d)));
          var k = t < 20 ? 0x5a827999 : (t < 40 ? 0x6ed9eba1 : (t < 60 ? 0x8f1bbcdc : 0xca62c1d6));
          var tmp = (rot(a, 5) + f + e + k + w[t]) | 0;
          e = d; d = c; c = rot(b, 30); b = a; a = tmp;
        }
        h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
      }
      var out = new Uint8Array(20);
      [h0, h1, h2, h3, h4].forEach(function (v, idx) {
        out[idx * 4] = (v >>> 24) & 0xff; out[idx * 4 + 1] = (v >>> 16) & 0xff;
        out[idx * 4 + 2] = (v >>> 8) & 0xff; out[idx * 4 + 3] = v & 0xff;
      });
      return out;
    }
    var key = keyBytes.length > 64 ? sha1(keyBytes) : keyBytes;
    var ipad = new Uint8Array(64 + msgBytes.length), opad = new Uint8Array(64 + 20);
    for (var i = 0; i < 64; i++) {
      var kb = i < key.length ? key[i] : 0;
      ipad[i] = kb ^ 0x36; opad[i] = kb ^ 0x5c;
    }
    ipad.set(msgBytes, 64);
    opad.set(sha1(ipad), 64);
    return sha1(opad);
  }
  async function totpCode(secretBytes, timeMs) {
    var counter = Math.floor((timeMs || Date.now()) / 30000);
    var msg = new Uint8Array(8);
    var c = counter;
    for (var i = 7; i >= 0; i--) { msg[i] = c & 0xff; c = Math.floor(c / 256); }
    var sig;
    if (window.crypto && crypto.subtle) {
      var key = await crypto.subtle.importKey('raw', secretBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
      sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
    } else {
      sig = hmacSha1Fallback(secretBytes, msg);
    }
    var offset = sig[sig.length - 1] & 0x0f;
    var code = ((sig[offset] & 0x7f) << 24) | ((sig[offset + 1] & 0xff) << 16) | ((sig[offset + 2] & 0xff) << 8) | (sig[offset + 3] & 0xff);
    return String(code % 1000000).padStart(6, '0');
  }
  async function totpMatches(secretBytes, input) {
    var clean = String(input || '').replace(/\s/g, '');
    if (!/^\d{6}$/.test(clean)) return false;
    var now = Date.now();
    var codes = await Promise.all([-30000, 0, 30000].map(function (d) { return totpCode(secretBytes, now + d); }));
    return codes.indexOf(clean) !== -1;
  }
  function newSecret() {
    var b = new Uint8Array(20);
    if (crypto.getRandomValues) crypto.getRandomValues(b);
    else for (var i = 0; i < 20; i++) b[i] = Math.floor(Math.random() * 256);
    return b;
  }

  /* ================= PASSWORD FORTRESS ================= */

  impl['pw-create'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Type a <strong>fictional practice password</strong> (never a real one) or use the generator, then submit when the meter reads Strong or Very Strong and the checklist is green.');
    ctx.setHint('Aim for 16+ characters mixing cases, digits and symbols, avoiding words and dates. Length does most of the work.');
    root.innerHTML =
      '<div class="ws-panel"><h3>Password creation lab</h3>' +
      '<label class="ws-label" for="pw-create-input">Sample password (fictional exercise only)</label>' +
      '<div class="ws-row"><input id="pw-create-input" type="text" class="ws-input ws-mono" data-expected="Xk9#mQ2$vL8!pR4zw" autocomplete="off" placeholder="Type a practice password…" />' +
      '<button type="button" class="ws-btn ws-ghost" id="pw-gen" data-action="generate">Generate strong password</button></div>' +
      '<div class="ws-meter"><div class="ws-meter-fill" id="pw-meter-fill"></div></div>' +
      '<p>Strength: <strong id="pw-meter-label">—</strong></p>' +
      '<ul class="ws-criteria" id="pw-criteria">' +
      '<li data-crit="len">At least 12 characters (16+ is better)</li>' +
      '<li data-crit="case">Mixes upper- and lower-case letters</li>' +
      '<li data-crit="digit">Contains a digit</li>' +
      '<li data-crit="symbol">Contains a symbol</li>' +
      '<li data-crit="common">Avoids common words/patterns</li></ul>' +
      '<p class="ws-muted">Nothing you type here is stored or sent anywhere. Close the tab and it is gone.</p></div>';
    var input = root.querySelector('#pw-create-input');
    function paint() {
      var pw = input.value || '';
      var st = strength(pw);
      root.querySelector('#pw-meter-label').textContent = st.level;
      var fill = root.querySelector('#pw-meter-fill');
      fill.style.width = Math.min(100, pw.length * 4) + '%';
      fill.className = 'ws-meter-fill level-' + st.level.toLowerCase().replace(' ', '-').replace('—', 'none');
      var checks = {
        len: pw.length >= 12, case: /[a-z]/.test(pw) && /[A-Z]/.test(pw),
        digit: /[0-9]/.test(pw), symbol: /[^A-Za-z0-9]/.test(pw), common: pw.length > 0 && !st.common
      };
      Object.keys(checks).forEach(function (k) {
        var li = root.querySelector('[data-crit="' + k + '"]');
        li.classList.toggle('is-met', !!checks[k]);
        li.innerHTML = (checks[k] ? '✓ ' : '• ') + li.textContent.replace(/^[✓•]\s*/, '');
      });
      return st;
    }
    input.addEventListener('input', paint);
    root.querySelector('#pw-gen').addEventListener('click', function () { input.value = genPassword(18); paint(); ctx.addEvidence({ title: 'Generated practice password', detail: '16+ chars, 4 character classes (shown once, not stored)' }); });
    paint();
    ctx.setValidator(function () {
      var st = paint();
      if (st.ok) return pass('<p>Strong practice password: long, varied and pattern-free. In real life, unique passwords like this belong in a password manager — never reused across accounts.</p>');
      return fail('<p>Current rating: <strong>' + st.level + '</strong>. ' + (st.common ? 'It contains a very common pattern. ' : '') + 'Lengthen it and mix character classes until the meter agrees.</p>');
    });
  } };

  impl['pw-strength'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Rate each <strong>fictional</strong> sample password Weak / Moderate / Strong. Dictionary patterns and reuse are weaknesses even with symbols sprinkled on.');
    ctx.setHint('“password123” fails on sight. Long mixed strings shine. A name plus a year is predictable no matter the capitalisation.');
    var samples = [
      { pw: 'password123', correct: 0, why: 'A top-ten common password with a trivial suffix.' },
      { pw: 'Xk9#mQ2$vL8!pR4zw', correct: 2, why: '16 chars, four classes, no dictionary pattern.' },
      { pw: 'Ananya2024', correct: 0, why: 'Name + birth-year style pattern: guessable in seconds for anyone who knows her.' },
      { pw: 'correct-horse-battery-staple-42', correct: 2, why: 'Long passphrase of unrelated words — length wins.' }
    ];
    root.innerHTML = samples.map(function (s, i) {
      return '<div class="ws-panel"><h3>Sample ' + (i + 1) + '</h3><p class="ws-mono ws-big">' + UI.esc(s.pw) + '</p>' +
        UI.choiceGroup('pws' + i, ['Weak', 'Moderate', 'Strong'], s.correct, { legend: 'Your rating' }) + '</div>';
    }).join('');
    ctx.setValidator(function () {
      var ok = true, notes = [];
      samples.forEach(function (s, i) {
        if (UI.selectedValue(root, 'pws' + i) === s.correct) notes.push('<li>Sample ' + (i + 1) + ': right — ' + UI.esc(s.why) + '</li>');
        else { ok = false; notes.push('<li>Sample ' + (i + 1) + ': ' + UI.esc(s.why) + '</li>'); }
      });
      return ok ? pass('<ul>' + notes.join('') + '</ul><p>Length + unpredictability beat clever substitutions. Attackers try dictionaries and patterns first.</p>') : fail('<ul>' + notes.join('') + '</ul>');
    });
  } };

  impl['pw-2fa'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Work through the demo account: open security settings, enable 2FA, configure <strong>all three</strong> methods (SMS, authenticator, security key), save backup codes, then test the login.');
    ctx.setHint('Each method panel has its own verify step. The authenticator code to copy is shown in its simulated app panel; it changes every 30 seconds.');
    var done = { sms: false, totp: false, key: false, backup: false, login: false };
    var secret = newSecret();
    var smsCode = randDigits(6);
    root.innerHTML =
      '<div class="ws-panel"><h3>Demo account — student.portal login</h3>' +
      '<div class="ws-row"><button type="button" class="ws-btn ws-secondary" id="m2-open">Open security settings</button>' +
      '<button type="button" class="ws-btn ws-primary" id="m2-enable" disabled>Enable two-factor authentication</button>' +
      '<span class="ws-badge" id="m2-state">2FA: OFF</span></div>' +
      '<div id="m2-methods" hidden>' +
      '<h4>Method 1 — SMS OTP</h4><div class="ws-row"><button type="button" class="ws-btn ws-ghost" id="m2-sms-send">Send demo SMS</button>' +
      '<span class="ws-sms-bubble" id="m2-sms" hidden>Fictional SMS: your code is <strong class="otp-code-text">' + smsCode + '</strong> (expires soon)</span></div>' +
      '<div class="ws-row"><input class="ws-input ws-mono" id="m2-sms-input" inputmode="numeric" placeholder="6-digit SMS code" aria-label="SMS OTP code" /><button type="button" class="ws-btn ws-ghost" id="m2-sms-verify">Verify SMS</button><span class="ws-badge" id="m2-sms-state">Not configured</span></div>' +
      '<h4>Method 2 — Authenticator application</h4>' +
      '<div class="ws-row"><button type="button" class="ws-btn ws-ghost" id="m2-totp-show">Show pairing details</button></div>' +
      '<div id="m2-totp-box" hidden><p>Secret (fictional, session-only): <span class="ws-mono" id="m2-secret"></span></p>' +
      '<canvas width="150" height="150" class="ws-qr" id="m2-qr" aria-label="Demonstration QR for authenticator pairing (fictional)"></canvas>' +
      '<p>Simulated authenticator app — current code: <strong class="ws-mono totp-now" id="m2-totp-now">------</strong> <span class="ws-muted" id="m2-totp-count"></span></p>' +
      '<div class="ws-row"><input class="ws-input ws-mono" id="m2-totp-input" inputmode="numeric" placeholder="6-digit app code" aria-label="Authenticator code" /><button type="button" class="ws-btn ws-ghost" id="m2-totp-verify">Verify app code</button><span class="ws-badge" id="m2-totp-state">Not configured</span></div></div>' +
      '<h4>Method 3 — Security key</h4><div class="ws-row"><button type="button" class="ws-btn ws-ghost" id="m2-key-touch">Touch security key (simulate)</button><span class="ws-badge" id="m2-key-state">Not plugged in</span></div>' +
      '<h4>Backup codes</h4><div class="ws-row"><button type="button" class="ws-btn ws-ghost" id="m2-backup-gen">Generate backup codes</button></div>' +
      '<ol class="ws-mono" id="m2-backup-list" hidden></ol>' +
      '<label class="ws-option"><input type="checkbox" id="m2-backup-saved" /> <span>I saved these backup codes somewhere safe (demo acknowledgement)</span></label>' +
      '<div class="ws-row" style="margin-top:1rem;"><button type="button" class="ws-btn ws-primary" id="m2-login">Test login with 2FA</button><span id="m2-login-result" aria-live="polite"></span></div>' +
      '</div></div>';
    function $(id) { return root.querySelector('#' + String(id).replace(/^#/, '')); }
    var totpTimer = null;
    function refreshTotp() {
      totpCode(secret).then(function (c) { var n = $('#m2-totp-now'); if (n) n.textContent = c; });
      var left = 30 - Math.floor(Date.now() / 1000) % 30;
      var cnt = $('#m2-totp-count'); if (cnt) cnt.textContent = '(refreshes in ' + left + 's)';
    }
    $('#m2-open').addEventListener('click', function () { $('#m2-methods').hidden = false; $('#m2-open').disabled = true; $('#m2-enable').disabled = false; ctx.addEvidence({ title: 'Security settings opened', detail: 'Demo account settings page' }); });
    $('#m2-enable').addEventListener('click', function () { $('#m2-state').textContent = '2FA: ON'; $('#m2-state').classList.add('is-good'); $('#m2-enable').disabled = true; });
    $('#m2-sms-send').addEventListener('click', function () { $('#m2-sms').hidden = false; });
    $('#m2-sms-verify').addEventListener('click', function () {
      if ($('#m2-sms-input').value.replace(/\s/g, '') === smsCode) { done.sms = true; $('#m2-sms-state').textContent = 'Configured ✓'; $('#m2-sms-state').classList.add('is-good'); }
      else { $('#m2-sms-state').textContent = 'Wrong code — check the fictional SMS'; }
    });
    $('#m2-totp-show').addEventListener('click', function () {
      $('#m2-totp-box').hidden = false;
      $('#m2-secret').textContent = base32Encode(secret);
      drawQr($('#m2-qr'), 'otpauth://totp/demo?secret=' + base32Encode(secret));
      refreshTotp();
      if (!totpTimer) totpTimer = setInterval(refreshTotp, 1000);
    });
    $('#m2-totp-verify').addEventListener('click', async function () {
      if (await totpMatches(secret, $('#m2-totp-input').value)) { done.totp = true; $('#m2-totp-state').textContent = 'Configured ✓'; $('#m2-totp-state').classList.add('is-good'); }
      else { $('#m2-totp-state').textContent = 'Code rejected — it may have rolled over; copy the current one'; }
    });
    $('#m2-key-touch').addEventListener('click', function () {
      var btn = $('#m2-key-touch'), st = $('#m2-key-state');
      if (done.key) return;
      btn.disabled = true;
      st.textContent = 'Waiting for touch…';
      setTimeout(function () { done.key = true; btn.disabled = false; st.textContent = 'Security key recognised ✓'; st.classList.add('is-good'); }, 700);
    });
    $('#m2-backup-gen').addEventListener('click', function () {
      var list = $('#m2-backup-list'); list.hidden = false; list.innerHTML = '';
      for (var i = 0; i < 8; i++) {
        var li = document.createElement('li'); li.textContent = randDigits(4) + '-' + randDigits(4); list.appendChild(li);
      }
      ctx.addEvidence({ title: 'Backup codes generated', detail: '8 fictional one-time recovery codes (session only)' });
    });
    $('#m2-login').addEventListener('click', function () {
      done.backup = $('#m2-backup-saved').checked;
      var missing = [];
      if (!done.sms) missing.push('SMS OTP');
      if (!done.totp) missing.push('Authenticator');
      if (!done.key) missing.push('Security key');
      if (missing.length) { $('#m2-login-result').textContent = 'Configure remaining method(s) first: ' + missing.join(', ') + '.'; return; }
      if (!done.backup) { $('#m2-login-result').textContent = 'Generate backup codes and tick the saved acknowledgement first.'; return; }
      done.login = true;
      $('#m2-login-result').textContent = 'Login approved with all 2FA methods configured ✓';
      ctx.addEvidence({ title: '2FA test login passed', detail: 'All 3 methods configured' });
    });
    root.addEventListener('ws-cleanup', function () { if (totpTimer) clearInterval(totpTimer); });
    ctx.setValidator(function () {
      var missing = [];
      if (!done.sms) missing.push('SMS OTP not verified');
      if (!done.totp) missing.push('authenticator not verified');
      if (!done.key) missing.push('security key not touched');
      if (!done.backup) missing.push('backup codes not generated/saved');
      if (!done.login) missing.push('test login not passed');
      if (!missing.length) return pass('<p>Full 2FA setup complete: SMS code, live TOTP and a hardware-key touch, plus backup codes and a passed test login. Authenticator apps and security keys resist phishing better than SMS because codes are time/site-bound and keys cannot be replayed from another site.</p>');
      return fail('<p>Still to do: ' + missing.join('; ') + '. Work down the panels top to bottom.</p>');
    });
  } };

  impl['pw-factors'] = { mount: function (root, ctx) {
    setInstr(ctx, 'For each item, choose <strong>Know</strong> (memory), <strong>Have</strong> (possession) or <strong>Are</strong> (biometric). Two items describe the <em>same</em> factor twice — spot the trap.');
    ctx.setHint('A second password is still “something you know”. Your phone holding a code is “something you have”, and your fingerprint is “something you are”.');
    var items = [
      { label: 'A password you memorised', correct: 'know' },
      { label: 'A PIN you memorised', correct: 'know' },
      { label: 'Phone receiving an SMS code', correct: 'have' },
      { label: 'Authenticator app generating codes', correct: 'have' },
      { label: 'Hardware security key in your bag', correct: 'have' },
      { label: 'Fingerprint scan', correct: 'are' },
      { label: 'Face unlock', correct: 'are' },
      { label: 'A second, different password', correct: 'know' }
    ];
    var picked = {};
    root.innerHTML = '<div class="ws-panel">' + items.map(function (it, i) {
      return '<div class="ws-sortrow"><span>' + UI.esc(it.label) + '</span><span class="ws-btnrow">' +
        ['know', 'have', 'are'].map(function (c) {
          return '<button type="button" class="ws-btn ws-ghost ws-cat" data-item="' + i + '" data-cat="' + c + '">' + (c === 'know' ? 'Know' : c === 'have' ? 'Have' : 'Are') + '</button>';
        }).join('') + '</span></div>';
    }).join('') + '</div>';
    root.querySelectorAll('.ws-cat').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = b.getAttribute('data-item');
        picked[i] = b.getAttribute('data-cat');
        root.querySelectorAll('[data-item="' + i + '"]').forEach(function (x) { x.classList.remove('is-sel'); });
        b.classList.add('is-sel');
      });
    });
    ctx.setValidator(function () {
      var wrong = items.filter(function (it, i) { return picked[i] !== it.correct; });
      if (Object.keys(picked).length < items.length) return fail('<p>Categorise every item first (' + Object.keys(picked).length + '/' + items.length + ' done).</p>');
      return wrong.length === 0 ? pass('<p>Perfect sorting — including the trap: two passwords still count as one factor. Real MFA combines different categories.</p>')
        : fail('<p>' + wrong.length + ' miscategorised. Revisit: memory = know, possession = have, body = are.</p>');
    });
  } };

  impl['pw-otp'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Log in to the demo account with the fictional credentials shown, then enter the OTP that arrives in the fake SMS — before it expires. Three wrong tries lock the account.');
    ctx.setHint('The “fictional SMS” panel is your phone. Read the code there, and watch the countdown.');
    var code = randDigits(6);
    var attempts = 3, loggedIn = false, locked = false, expired = false;
    root.innerHTML =
      '<div class="ws-panel"><h3>Demo login</h3>' +
      '<p class="ws-muted">Training credentials (fictional): username <span class="ws-mono">demo.student</span> · password <span class="ws-mono">Academy!Demo2026</span></p>' +
      '<label class="ws-label">Username <input class="ws-input" id="otp-user" value="demo.student" /></label>' +
      '<label class="ws-label">Password <input class="ws-input ws-mono" id="otp-pass" type="password" data-expected="Academy!Demo2026" placeholder="Fictional demo password" /></label>' +
      '<div class="ws-row"><button type="button" class="ws-btn ws-primary" id="otp-login">Log in</button></div>' +
      '<div id="otp-step2" hidden><p class="ws-sms-bubble">Fictional SMS: your login code is <strong class="otp-code-text">' + code + '</strong> · expires in <span id="otp-count">60</span>s</p>' +
      '<label class="ws-label">One-time code <input class="ws-input ws-mono" id="otp-input" inputmode="numeric" placeholder="6 digits" /></label>' +
      '<div class="ws-row"><button type="button" class="ws-btn ws-primary" id="otp-verify">Verify code</button><span id="otp-status" aria-live="polite">Attempts remaining: 3</span></div></div></div>';
    function $(id) { return root.querySelector('#' + String(id).replace(/^#/, '')); }
    var left = 60;
    var timer = setInterval(function () {
      left--;
      var c = $('#otp-count'); if (c) c.textContent = String(Math.max(0, left));
      if (left <= 0) { expired = true; clearInterval(timer); var st = $('#otp-status'); if (st) st.textContent = 'Code expired — request a new login.'; }
    }, 1000);
    root.addEventListener('ws-cleanup', function () { clearInterval(timer); });
    $('#otp-login').addEventListener('click', function () {
      if ($('#otp-pass').value === 'Academy!Demo2026') { $('#otp-step2').hidden = false; $('#otp-login').disabled = true; }
      else { $('#otp-login').textContent = 'Log in — wrong demo password'; }
    });
    $('#otp-verify').addEventListener('click', function () {
      var st = $('#otp-status'); if (!st) return;
      if (locked) { st.textContent = 'Account locked after too many attempts.'; return; }
      if (expired) { st.textContent = 'Code expired. Start the login again.'; return; }
      if ($('#otp-input').value.replace(/\s/g, '') === code) { loggedIn = true; clearInterval(timer); st.textContent = 'Login verified ✓ Welcome, demo student.'; }
      else {
        attempts--;
        if (attempts <= 0) { locked = true; clearInterval(timer); st.textContent = 'Too many wrong codes — account locked (demo).'; }
        else st.textContent = 'Wrong code. Attempts remaining: ' + attempts;
      }
    });
    ctx.setValidator(function () {
      if (loggedIn) return pass('<p>Secure login completed inside the code window. OTPs add a possession factor — but they expire and lockouts stop guessing, which is why both controls exist together.</p>');
      if (locked) return fail('<p>The demo account locked after repeated wrong codes. That lockout is the defence working — reopen the exercise and try again.</p>');
      if (expired) return fail('<p>The code expired before verification. Log in again and be prompt.</p>');
      return fail('<p>Complete the login: demo password first, then the SMS code while it is valid.</p>');
    });
  } };

  impl['pw-totp'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Pair the simulated authenticator (secret + demonstration QR), then copy the live code from the simulated app panel into the verifier before the 30-second window rolls over.');
    ctx.setHint('TOTP = HMAC(secret, time-step). Both sides compute the same number independently — which is why no SMS is needed.');
    var secret = newSecret();
    root.innerHTML =
      '<div class="ws-panel"><h3>Authenticator pairing (fictional)</h3>' +
      '<p>Secret key: <span class="ws-mono" id="totp-secret"></span></p>' +
      '<canvas width="150" height="150" class="ws-qr" id="totp-qr" aria-label="Demonstration pairing QR (fictional)"></canvas>' +
      '<p class="ws-meter"><span class="ws-meter-fill" id="totp-bar" style="width:50%;display:block"></span></p>' +
      '<p>Simulated authenticator app — current code: <strong class="ws-mono totp-now" id="totp-now">------</strong> · refreshes in <span id="totp-count"></span>s</p>' +
      '<div class="ws-row"><input class="ws-input ws-mono" id="totp-input" inputmode="numeric" placeholder="Paste the 6-digit code" aria-label="TOTP code" />' +
      '<button type="button" class="ws-btn ws-primary" id="totp-verify">Verify code</button><span id="totp-status" aria-live="polite"></span></div>' +
      '<p class="ws-muted">This demo implements RFC 6238 locally (HMAC-SHA1). The secret never leaves this page session.</p></div>';
    root.querySelector('#totp-secret').textContent = base32Encode(secret);
    drawQr(root.querySelector('#totp-qr'), 'otpauth://totp/CyberDomeDemo?secret=' + base32Encode(secret));
    function $(id) { return root.querySelector('#' + String(id).replace(/^#/, '')); }
    var verified = false;
    function refresh() {
      totpCode(secret).then(function (c) { var n = $('#totp-now'); if (n) n.textContent = c; });
      var left = 30 - Math.floor(Date.now() / 1000) % 30;
      var cnt = $('#totp-count'); if (cnt) cnt.textContent = String(left);
      var bar = $('#totp-bar'); if (bar) bar.style.width = (left / 30 * 100) + '%';
    }
    refresh();
    var timer = setInterval(refresh, 1000);
    root.addEventListener('ws-cleanup', function () { clearInterval(timer); });
    $('#totp-verify').addEventListener('click', async function () {
      var st = $('#totp-status');
      if (await totpMatches(secret, $('#totp-input').value)) { verified = true; st.textContent = 'Verified ✓ — codes match.'; }
      else st.textContent = 'Rejected — it may have just rolled over; copy the fresh code.';
    });
    ctx.setValidator(function () {
      return verified ? pass('<p>Verified against a live RFC 6238 TOTP. Change the secret and the codes change — possession of the secret is the second factor.</p>')
        : fail('<p>Copy the code currently shown in the simulated app into the verifier, then submit.</p>');
    });
  } };

  impl['pw-recovery'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Recover the locked demo account: verify by recovery email code, then set a new strong fictional password.');
    ctx.setHint('The recovery code appears in the mock email panel. Your new password must pass the same strength rules as Password Creation.');
    var code = randDigits(6);
    var emailDone = false;
    root.innerHTML =
      '<div class="ws-panel"><h3>Account recovery — demo.student</h3>' +
      '<div class="ws-row"><button type="button" class="ws-btn ws-ghost" id="rec-send">Send code to recovery email</button></div>' +
      '<p class="ws-sms-bubble" id="rec-mail" hidden>Mock email: your recovery code is <strong class="otp-code-text">' + code + '</strong></p>' +
      '<div class="ws-row"><input class="ws-input ws-mono" id="rec-input" inputmode="numeric" placeholder="Recovery code" aria-label="Recovery code" /><button type="button" class="ws-btn ws-ghost" id="rec-verify">Verify recovery email</button></div>' +
      '<label class="ws-label" style="margin-top:1rem;">New fictional password <div class="ws-row"><input class="ws-input ws-mono" id="rec-pass" type="password" data-expected="Xk9#mQ2$vL8!pR4zw" placeholder="New sample password" /><button type="button" class="ws-btn ws-ghost" id="rec-toggle">Show</button></div></label>' +
      '<p class="ws-muted">Strength: <strong id="rec-strength">—</strong></p>' +
      '<p id="rec-status" aria-live="polite"></p>' +
      '<p class="ws-muted">Keep backup codes and a security key as fallbacks — recovery paths are account-takeover targets, so they must be strong too.</p></div>';
    function $(id) { return root.querySelector('#' + String(id).replace(/^#/, '')); }
    $('#rec-toggle').addEventListener('click', function () {
      var inp = $('#rec-pass');
      var show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      this.textContent = show ? 'Hide' : 'Show';
    });
    $('#rec-pass').addEventListener('input', function () {
      $('#rec-strength').textContent = strength(this.value || '').level;
    });
    $('#rec-send').addEventListener('click', function () { $('#rec-mail').hidden = false; });
    $('#rec-verify').addEventListener('click', function () {
      if ($('#rec-input').value.replace(/\s/g, '') === code) { emailDone = true; $('#rec-status').textContent = 'Recovery email verified ✓'; }
      else $('#rec-status').textContent = 'Wrong code — check the mock email.';
    });
    ctx.setValidator(function () {
      var st = strength($('#rec-pass').value || '');
      if (!emailDone) return fail('<p>Verify the recovery-email code first.</p>');
      if (!st.ok) return fail('<p>Recovery verified, but the new password is rated <strong>' + st.level + '</strong>. Choose a long mixed sample password.</p>');
      return pass('<p>Account recovered safely: verified channel plus a strong new password. In real accounts, also review active sessions after recovery.</p>');
    });
  } };

  impl['pw-manager'] = { mount: function (root, ctx) {
    setInstr(ctx, 'In this <strong>session-only</strong> demo vault: add at least two fictional entries with generated unique passwords, edit one of them, then submit. Nothing is saved to disk.');
    ctx.setHint('Use Generate for each entry so passwords differ. Editing is how you rotate a password after a scare.');
    var entries = [];
    var editing = -1;
    root.innerHTML =
      '<div class="ws-panel"><h3>Demo password vault (session only)</h3>' +
      '<label class="ws-label">Site <input class="ws-input" id="pm-site" placeholder="e.g. practice-mail.example" /></label>' +
      '<label class="ws-label">Username <input class="ws-input" id="pm-user" placeholder="fictional user" /></label>' +
      '<div class="ws-row"><input class="ws-input ws-mono" id="pm-pass" type="text" placeholder="Generate or type a fictional password" /><button type="button" class="ws-btn ws-ghost" id="pm-gen" data-action="generate">Generate</button></div>' +
      '<div class="ws-row"><button type="button" class="ws-btn ws-primary" id="pm-add">Add entry</button><span id="pm-status" aria-live="polite"></span></div>' +
      '<ul class="ws-vault" id="pm-list"><li class="ws-muted">Vault is empty.</li></ul>' +
      '<p class="ws-muted">A real password manager encrypts this vault with your master password. Here it exists only in this page’s memory.</p></div>';
    function $(id) { return root.querySelector('#' + String(id).replace(/^#/, '')); }
    function paint() {
      var list = $('#pm-list');
      list.innerHTML = entries.length ? entries.map(function (e, i) {
        return '<li><strong>' + UI.esc(e.site) + '</strong> · ' + UI.esc(e.user) + ' · <span class="ws-mono">' + UI.esc(e.pass) + '</span> ' +
          '<button type="button" class="ws-btn ws-ghost" data-edit="' + i + '">Edit</button> <button type="button" class="ws-btn ws-ghost" data-del="' + i + '">Delete</button></li>';
      }).join('') : '<li class="ws-muted">Vault is empty.</li>';
      list.querySelectorAll('[data-edit]').forEach(function (b) {
        b.addEventListener('click', function () {
          editing = parseInt(b.getAttribute('data-edit'), 10);
          var e = entries[editing];
          $('#pm-site').value = e.site; $('#pm-user').value = e.user; $('#pm-pass').value = e.pass;
          $('#pm-add').textContent = 'Save edit';
        });
      });
      list.querySelectorAll('[data-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          var delIdx = parseInt(b.getAttribute('data-del'), 10);
          entries.splice(delIdx, 1);
          if (editing === delIdx) {
            editing = -1;
            $('#pm-add').textContent = 'Add entry';
            $('#pm-site').value = ''; $('#pm-user').value = ''; $('#pm-pass').value = '';
          } else if (editing > delIdx) {
            editing--;
          }
          paint();
        });
      });
    }
    $('#pm-gen').addEventListener('click', function () { $('#pm-pass').value = genPassword(16); });
    $('#pm-add').addEventListener('click', function () {
      var site = $('#pm-site').value.trim(), user = $('#pm-user').value.trim(), passw = $('#pm-pass').value.trim();
      if (!site || !user || !passw) { $('#pm-status').textContent = 'Fill site, username and password (generate one).'; return; }
      if (!strength(passw).ok) { $('#pm-status').textContent = 'Use a stronger password (12+ chars mixing classes, or click Generate).'; return; }
      $('#pm-status').textContent = '';
      if (editing >= 0) {
        entries[editing] = { site: site, user: user, pass: passw };
        ctx.addEvidence({ title: 'Vault entry edited', detail: site });
        editing = -1; $('#pm-add').textContent = 'Add entry';
      } else {
        entries.push({ site: site, user: user, pass: passw });
        ctx.addEvidence({ title: 'Vault entry added', detail: site });
      }
      $('#pm-site').value = ''; $('#pm-user').value = ''; $('#pm-pass').value = '';
      paint();
    });
    paint();
    ctx.setValidator(function () {
      var uniq = new Set(entries.map(function (e) { return e.pass; })).size === entries.length;
      var allStrong = entries.every(function (e) { return strength(e.pass).ok; });
      var edited = ctx.getEvidence().some(function (e) { return e.title === 'Vault entry edited'; });
      if (entries.length >= 2 && uniq && allStrong && edited) return pass('<p>Vault organised: unique generated passwords, one rotation edit completed. That uniqueness is what stops one breach becoming every breach.</p>');
      return fail('<p>Vault so far: ' + entries.length + ' entr' + (entries.length === 1 ? 'y' : 'ies') + (uniq ? ', passwords unique' : ', duplicate passwords present') + (allStrong ? '' : ', weak password present') + ', edited: ' + (edited ? 'yes' : 'no') + '. Add two strong unique entries and edit one.</p>');
    });
  } };

  impl['pw-brute'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Configure the login defences, run the <strong>simulated</strong> guessing attack, then submit a configuration that stops it. No real cracking happens — attempts are fictional log lines.');
    ctx.setHint('Low attempt limits, a real lockout, rate limits, alerts and an extra factor together make guessing pointless. Any one alone is weak.');
    root.innerHTML =
      '<div class="ws-panel"><h3>Login defence console (fictional)</h3>' +
      '<label class="ws-label">Max failed attempts before lockout <select class="ws-input" id="bf-max" data-expected="5"><option value="3">3</option><option value="5" selected>5</option><option value="10">10</option><option value="999">Unlimited</option></select></label>' +
      '<label class="ws-label">Lockout duration <select class="ws-input" id="bf-lock" data-expected="30"><option value="0">None</option><option value="5">5 minutes</option><option value="30" selected>30 minutes</option><option value="1440">24 hours</option></select></label>' +
      UI.toggleRow('bf-rate', 'Rate limiting (slow repeated tries)', 'Caps login attempts per minute', false) +
      UI.toggleRow('bf-notify', 'Security notifications on failures', 'Alert the account owner', false) +
      UI.toggleRow('bf-mfa', 'Require extra authentication after failures', 'Step-up check for risky logins', false) +
      '<div class="ws-row" style="margin-top:1rem;"><button type="button" class="ws-btn ws-secondary" id="bf-sim">Run simulated guessing attack</button></div>' +
      '<pre class="ws-log" id="bf-log" aria-live="polite">Attack log will appear here…</pre></div>';
    function $(id) { return root.querySelector('#' + String(id).replace(/^#/, '')); }
    function defenceScore() {
      var s = 0;
      var max = parseInt($('#bf-max').value, 10), lock = parseInt($('#bf-lock').value, 10);
      if (max <= 5) s += 2; else if (max <= 10) s += 1;
      if (lock >= 30) s += 2; else if (lock >= 5) s += 1;
      if (UI.toggleState(root, 'bf-rate')) s += 2;
      if (UI.toggleState(root, 'bf-notify')) s += 1;
      if (UI.toggleState(root, 'bf-mfa')) s += 2;
      return s;
    }
    $('#bf-sim').addEventListener('click', function () {
      var log = $('#bf-log'); log.textContent = '';
      var score = defenceScore();
      var max = parseInt($('#bf-max').value, 10);
      var allowed = Math.min(max, 12);
      var lines = [];
      for (var i = 1; i <= allowed; i++) lines.push('attempt ' + i + ': fictional password guess — FAILED');
      if (score >= 7) lines.push('LOCKOUT + rate limit engaged. Attacker progress: halted at attempt ' + allowed + '. Owner notified.');
      else if (score >= 4) lines.push('Attack slowed but not stopped. Tighten controls and run again.');
      else lines.push('WARNING: guessing continues almost unchecked. This configuration would fall.');
      log.textContent = lines.join('\n');
      ctx.addEvidence({ title: 'Simulated attack run', detail: 'Defence score ' + score + '/9' });
    });
    ctx.setValidator(function () {
      var score = defenceScore();
      return score >= 7 ? pass('<p>Defence score ' + score + '/9: the simulated attack was locked out and reported. Layered controls — limit, lockout, throttling, alerts, step-up — are what make online guessing futile.</p>')
        : fail('<p>Defence score ' + score + '/9 (need 7+). Set attempts ≤5, lockout ≥30 min, and switch on rate limiting, notifications and step-up authentication — then run the simulation.</p>');
    });
  } };
})();
