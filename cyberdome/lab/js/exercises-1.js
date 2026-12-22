/* CyberDome Operations Center – Email Security (Alex) + Mobile Security (Maya).
   All messages, URLs, files and scenarios are fictional. Links never navigate. */
(function () {
  'use strict';
  var UI = window.LabUI;
  var impl = window.LabExerciseImpl = window.LabExerciseImpl || {};

  function setInstr(ctx, html) {
    var n = document.getElementById('ws-instructions');
    if (n) n.innerHTML = html;
  }
  function pass(body) { return { passed: true, title: 'Mission complete', bodyHTML: body }; }
  function fail(body) { return { passed: false, title: 'Investigation incomplete', bodyHTML: body }; }
  function drawQr(canvas, seed) {
    var ctx2 = canvas.getContext('2d');
    var n = 25, cell = canvas.width / n;
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100) / 100; }
    ctx2.fillStyle = '#ffffff'; ctx2.fillRect(0, 0, canvas.width, canvas.height);
    ctx2.fillStyle = '#111827';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var inFinder = (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
      if (!inFinder && rnd() > 0.52) ctx2.fillRect(x * cell, y * cell, cell, cell);
    }
    function finder(fx, fy) {
      ctx2.fillStyle = '#111827'; ctx2.fillRect(fx * cell, fy * cell, cell * 7, cell * 7);
      ctx2.fillStyle = '#ffffff'; ctx2.fillRect((fx + 1) * cell, (fy + 1) * cell, cell * 5, cell * 5);
      ctx2.fillStyle = '#111827'; ctx2.fillRect((fx + 2) * cell, (fy + 2) * cell, cell * 3, cell * 3);
    }
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
  }

  /* ================= PHISHING HUNTER ================= */

  impl['ph-header'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Tick every header field that is <strong>inconsistent</strong> with a genuine message from your university, then submit. The display name is not evidence.');
    ctx.setHint('Compare Reply-To and Return-Path with the From address, read the SPF/DKIM/DMARC line, and count the Received hops.');
    var items = [
      { label: 'Display name “University IT Services” looks official', bad: false },
      { label: 'Reply-To points to a different domain (mail-relay-88.example)', bad: true },
      { label: 'SPF: FAIL — sending IP is not authorised for the claimed domain', bad: true },
      { label: 'DKIM: pass with a universe-only signature that does not align with From', bad: true },
      { label: 'DMARC: fail — aligned domain check failed', bad: true },
      { label: 'Received chain shows 1 extra unknown relay hop', bad: true },
      { label: 'Subject contains “URGENT”', bad: true },
      { label: 'Date header is present and plausible', bad: false }
    ];
    root.innerHTML =
      '<div class="ws-panel"><h3>Raw headers — fictional message MSG-4471</h3>' +
      UI.fieldsTable([
        ['From', 'University IT Services &lt;it-support@university.edu&gt;'],
        ['To', 'a.morgan@university.edu'],
        ['Reply-To', 'it-alerts@mail-relay-88.example'],
        ['Return-Path', '&lt;bounce@mail-relay-88.example&gt;'],
        ['Received', 'from unknown-relay.example (198.51.100.77) by mx.university.edu'],
        ['Received', 'from mx.university.edu for a.morgan@university.edu'],
        ['Authentication-Results', 'spf=fail (sender IP 198.51.100.77 not authorised) dkim=pass (d=mail-relay-88.example) dmarc=fail header.from=university.edu'],
        ['Sender IP', '198.51.100.77 (fictional documentation range)']
      ]) +
      '<p class="ws-muted">Headers can be forged too — a single field never proves guilt or innocence. Look for a pattern of inconsistency.</p></div>' +
      '<div class="ws-panel"><h3>Which fields are inconsistent?</h3>' + UI.indicatorList('hdr', items) +
      '<button type="button" class="ws-btn ws-ghost" id="ph-hdr-ev">Collect header evidence</button></div>';
    root.querySelector('#ph-hdr-ev').addEventListener('click', function () { ctx.addEvidence({ title: 'Authentication-Results header', detail: 'SPF fail · DMARC fail · DKIM domain mail-relay-88.example' }); });
    ctx.setValidator(function () {
      var r = UI.checklistResult(root, 'hdr', items);
      if (r.perfect) return pass('<p>Excellent header work. The From domain claims <span class="ws-mono">university.edu</span>, but Reply-To/Return-Path, SPF and DMARC all point elsewhere — exactly how spoofed senders unravel.</p>');
      return fail('<p>You found ' + r.hits + ' of ' + r.totalBad + ' inconsistent fields' + (r.falseAlarms ? ' with ' + r.falseAlarms + ' false alarm(s)' : '') + '. Re-read the Authentication-Results line and the Reply-To field.</p>');
    });
  } };

  impl['ph-url'] = { mount: function (root, ctx) {
    setInstr(ctx, 'For each URL decide what the <strong>actual destination domain</strong> is. Use the component breakdowns — appearances deceive.');
    ctx.setHint('Find the registrable domain (the part just before the path). Subdomains and hyphens are decoration; the domain at the end is the destination.');
    var cases = [
      { url: 'https://www.university.edu/student-portal/login', parts: 'scheme https · subdomain www · domain <strong>university.edu</strong> · path /student-portal/login', correct: 0, why: 'university.edu is the genuine domain.' },
      { url: 'https://university.edu.secure-login.example/verify', parts: 'scheme https · subdomain university.edu · domain <strong>secure-login.example</strong> · path /verify', correct: 1, why: 'The real domain is secure-login.example — “university.edu” is only a subdomain costume.' },
      { url: 'http://univ-portal-verify.student-login.example/reset', parts: 'scheme http (unencrypted) · domain <strong>student-login.example</strong>', correct: 1, why: 'Urgency domain, plain HTTP, and not the university at all.' },
      { url: 'https://login.university.edu.evil-example.net/', parts: 'scheme https · subdomain login.university.edu · domain <strong>evil-example.net</strong>', correct: 1, why: 'HTTPS here only encrypts the connection to the attacker’s server. The domain gives it away.' }
    ];
    root.innerHTML = cases.map(function (c, i) {
      return '<div class="ws-panel"><h3>Link ' + (i + 1) + '</h3><p class="ws-mono ws-url">' + c.url + '</p>' +
        '<p class="ws-muted">Components: ' + c.parts + '</p>' +
        UI.choiceGroup('url' + i, ['Destination is the genuine organisation domain', 'Misleading destination domain'], c.correct, {}) + '</div>';
    }).join('') +
      UI.choiceGroup('url-https', ['“It uses HTTPS, so the site must be legitimate.” — sound reasoning', 'Unsound — HTTPS encrypts the connection; criminals can get certificates too, so check the domain'], 1, { legend: 'Statement check: “HTTPS means legitimate”' });
    ctx.setValidator(function () {
      var ok = true, notes = [];
      cases.forEach(function (c, i) {
        var v = UI.selectedValue(root, 'url' + i);
        if (v === c.correct) notes.push('<li><strong>Link ' + (i + 1) + ':</strong> correct. ' + UI.esc(c.why) + '</li>');
        else { ok = false; notes.push('<li><strong>Link ' + (i + 1) + ':</strong> re-check the registrable domain.</li>'); }
      });
      var https = UI.selectedValue(root, 'url-https');
      if (https !== 1) { ok = false; notes.push('<li>HTTPS encrypts data in transit; criminals can (and do) get certificates too.</li>'); }
      return ok ? pass('<ul>' + notes.join('') + '</ul><p>Rule of thumb: read URLs right-to-left to the registrable domain, and treat HTTPS as a transport feature — not a trust badge.</p>')
        : fail('<ul>' + notes.join('') + '</ul>');
    });
  } };

  impl['ph-attach'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Inspect the attachment dossier. Tick the risk indicators, choose the safe action, and submit. The file itself is never opened.');
    ctx.setHint('Double extensions, executable-type endings and unknown senders are the classic trio. A “known hash” entry means little without a reputation source.');
    var items = [
      { label: 'Filename: invoice_8841.pdf.exe (double extension)', bad: true },
      { label: 'MIME type claims application/pdf but extension says executable', bad: true },
      { label: 'Sender is an external look-alike domain, not the supplier you know', bad: true },
      { label: 'File size 1.4 MB — plausible for a PDF', bad: false },
      { label: 'SHA-256 hash is not in any known-good list provided', bad: false },
      { label: 'Email body pressures “open immediately to avoid late fees”', bad: true }
    ];
    root.innerHTML =
      '<div class="ws-panel"><h3>Attachment dossier — fictional</h3>' +
      UI.fieldsTable([
        ['File name', 'invoice_8841.pdf.exe'],
        ['Extension', '.exe (executable)'],
        ['Claimed MIME', 'application/pdf'],
        ['Size', '1.4 MB'],
        ['SHA-256', '9f2c…(truncated fictional hash)'],
        ['Metadata', 'Author blank · Created 2 hours ago · No company string'],
        ['Sender', 'billing@supplier-invoices.example (external)']
      ]) + UI.indicatorList('att', items) + '</div>' +
      UI.choiceGroup('att-act', ['Open it — invoices are routine', 'Do not open; verify with the supplier on a known number/address first'], 1, { legend: 'Safe action' });
    ctx.setValidator(function () {
      var r = UI.checklistResult(root, 'att', items);
      var act = UI.selectedValue(root, 'att-act');
      if (r.perfect && act === 1) return pass('<p>Exactly right: a double extension hiding an executable, mismatched MIME and an unfamiliar sender. Quarantined by inspection — the attachment was never opened.</p>');
      return fail('<p>Indicators found: ' + r.hits + '/' + r.totalBad + (r.falseAlarms ? ', false alarms: ' + r.falseAlarms : '') + '. Action choice: ' + (act === 1 ? 'safe' : 'unsafe') + '. Look again at the extension and MIME mismatch.</p>');
    });
  } };

  impl['ph-inbox'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Open the flagged “account suspension” email, inspect its <strong>sender</strong>, <strong>links</strong> and <strong>attachment</strong>, tick the warning signs you found, then decide.');
    ctx.setHint('The target email is the third one. Use all three inspect buttons before deciding — that is the investigation.');
    var emails = [
      { id: 1, from: 'library@university.edu', subject: 'Book due in 3 days', body: 'Reminder: “Introduction to Networks” is due Friday. Renew via the library portal or return it to the desk.', tag: 'Routine' },
      { id: 2, from: 'statements@nationalbank.example', subject: 'Your statement is ready', body: 'Your monthly statement is available. Log in through the official website (typed yourself) to view it.', tag: 'Routine' },
      { id: 3, from: 'IT Services <it-support@univ-verification.example>', subject: 'URGENT: account suspended in 2 hours', body: 'Unusual login detected. Verify your credentials within 2 hours or lose email, grades and campus access.\nConfirm here: http://univ-portal-verify.student-login.example', tag: 'Target', attach: 'verify_account.pdf.exe' },
      { id: 4, from: 'careers@university.edu', subject: 'Career fair — 10 October', body: '50 employers in the Student Union. Register through the official careers portal.', tag: 'Routine' },
      { id: 5, from: 'prizes@mega-lottery.example', subject: 'You won $5,000!!!', body: 'Claim your prize by confirming bank details at mega-lottery.example within 24 hours.', tag: 'Obvious scam' },
      { id: 6, from: 'registrar@university.edu', subject: 'Course registration confirmed', body: 'CS101 and MATH201 confirmed for Fall term. View your schedule in the student portal.', tag: 'Routine' }
    ];
    var inspected = {};
    var signs = [
      { label: 'Sender domain univ-verification.example is not the university domain', bad: true },
      { label: 'Threatens suspension within 2 hours (urgency)', bad: true },
      { label: 'Link goes to student-login.example, not university.edu', bad: true },
      { label: 'Asks you to verify credentials through a link', bad: true },
      { label: 'Attachment verify_account.pdf.exe has an executable ending', bad: true },
      { label: 'Polite greeting and signature block', bad: false }
    ];
    root.innerHTML =
      '<div class="ws-inbox"><div class="ws-panel ws-inbox-list"><h3>Inbox (fictional)</h3>' +
      emails.map(function (e) { return '<button type="button" class="ws-mailrow" data-mail="' + e.id + '"><span class="ws-mono">' + UI.esc(e.from) + '</span><strong>' + UI.esc(e.subject) + '</strong></button>'; }).join('') +
      '</div><div class="ws-panel ws-inbox-detail" id="ph-inbox-detail"><p class="ws-muted">Select the flagged suspension email to investigate it.</p></div></div>' +
      '<div class="ws-panel" id="ph-inbox-decision" hidden><h3>Your investigation</h3>' +
      '<div class="ws-btnrow"><button type="button" class="ws-btn ws-ghost" data-insp="sender">Inspect sender</button><button type="button" class="ws-btn ws-ghost" data-insp="links">Inspect links</button><button type="button" class="ws-btn ws-ghost" data-insp="attachment">Inspect attachment</button></div>' +
      '<h4 style="margin:1rem 0 0.4rem;">Warning signs you identified</h4>' + UI.indicatorList('inbox-signs', signs) +
      UI.choiceGroup('inbox-dec', ['Legitimate', 'Suspicious — phishing'], 1, { legend: 'Final classification' }) + '</div>';

    root.querySelectorAll('[data-mail]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var e = emails.filter(function (x) { return x.id === parseInt(btn.getAttribute('data-mail'), 10); })[0];
        root.querySelectorAll('[data-mail]').forEach(function (b) { b.classList.remove('is-sel'); });
        btn.classList.add('is-sel');
        var detail = root.querySelector('#ph-inbox-detail');
        detail.innerHTML = '<h3>' + UI.esc(e.subject) + '</h3><p class="ws-mono">From: ' + UI.esc(e.from) + '</p><p>' + UI.esc(e.body).replace(/\n/g, '<br>') + '</p>' +
          (e.attach ? '<p><span class="ws-badge is-warn">Attachment: ' + UI.esc(e.attach) + '</span></p>' : '') +
          '<p class="ws-muted">Tag: ' + UI.esc(e.tag) + '</p>' +
          (e.id !== 3 ? '<p class="ws-alert" style="background:#eef4fb;border:1px solid #2878b5;margin-top:0.75rem;">This is not the flagged account-suspension email. Select email #3 (<strong>URGENT: account suspended in 2 hours</strong>) to open the investigation tools.</p>' : '');
        root.querySelector('#ph-inbox-decision').hidden = e.id !== 3;
        if (e.id === 3) ctx.addEvidence({ title: 'Flagged email opened', detail: e.subject });
      });
    });
    root.querySelectorAll('[data-insp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-insp');
        inspected[kind] = true; btn.classList.add('is-done');
        if (kind === 'sender') ctx.addEvidence({ title: 'Sender inspected', detail: 'univ-verification.example ≠ university.edu' });
        if (kind === 'links') ctx.addEvidence({ title: 'Link inspected', detail: 'Destination: student-login.example (plain HTTP)' });
        if (kind === 'attachment') ctx.addEvidence({ title: 'Attachment inspected', detail: 'verify_account.pdf.exe — executable ending' });
      });
    });
    ctx.setValidator(function () {
      var missing = ['sender', 'links', 'attachment'].filter(function (k) { return !inspected[k]; });
      if (missing.length) return fail('<p>You still need to inspect: ' + missing.join(', ') + '. Investigate first — then decide.</p>');
      var r = UI.checklistResult(root, 'inbox-signs', signs);
      var dec = UI.selectedValue(root, 'inbox-dec');
      if (dec === 1 && r.hits >= 4 && r.falseAlarms === 0) return pass('<p>Full investigation: impersonated domain, scare-tactic deadline, hostile link and a disguised executable. You collected the evidence before classifying — that is the job.</p>');
      return fail('<p>Signs found: ' + r.hits + '/5' + (r.falseAlarms ? ' with false alarms' : '') + '; classification: ' + (dec === 1 ? 'suspicious (correct)' : 'not suspicious') + '. Tick every indicator your inspections surfaced.</p>');
    });
  } };

  impl['ph-auth'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Read each Authentication-Results line and choose the correct interpretation.');
    ctx.setHint('SPF checks the sending server, DKIM checks the signature, DMARC checks alignment with the visible From domain. Failures that disagree with the claimed sender are the red flag.');
    var cases = [
      { title: 'Message A — weekly newsletter', res: 'spf=pass dkim=pass dmarc=pass header.from=news.example.org', q: 'What does this tell you?', opts: ['Sending infrastructure and signature align with the claimed sender', 'The content is definitely safe and truthful', 'The sender is guaranteed human'], correct: 0, why: 'Alignment passed — authentication succeeded. Content safety is a separate question.' },
      { title: 'Message B — “bank security” alert', res: 'spf=fail dkim=pass (d=bank-alerts.example) dmarc=fail header.from=trustedbank.example', q: 'What is suspicious here?', opts: ['Nothing — DKIM passed somewhere', 'The signed domain does not align with the claimed bank domain (DMARC fail)', 'SPF failures are always harmless'], correct: 1, why: 'DMARC alignment failure between the claimed domain and the signing domain is the impersonation signal.' },
      { title: 'Message C — supplier invoice', res: 'spf=pass dkim=none dmarc=pass (p=quarantine) header.from=supplier.example', q: 'Best reading?', opts: ['SPF passed, so the invoice details must be correct', 'DMARC alignment passed via SPF; DKIM absence is worth noting but alignment held', 'No DKIM means the email is certainly phishing'], correct: 1, why: 'DMARC can align through SPF alone. Authentication ≠ content truth — verify changed payment details out-of-band regardless.' }
    ];
    root.innerHTML = cases.map(function (c, i) {
      return '<div class="ws-panel"><h3>' + UI.esc(c.title) + '</h3><p class="ws-mono ws-url">' + UI.esc(c.res) + '</p>' +
        UI.choiceGroup('auth' + i, c.opts, c.correct, { legend: c.q }) + '</div>';
    }).join('');
    ctx.setValidator(function () {
      var ok = true, notes = [];
      cases.forEach(function (c, i) {
        if (UI.selectedValue(root, 'auth' + i) === c.correct) notes.push('<li><strong>' + UI.esc(c.title) + ':</strong> correct.</li>');
        else { ok = false; notes.push('<li><strong>' + UI.esc(c.title) + ':</strong> ' + UI.esc(c.why) + '</li>'); }
      });
      return ok ? pass('<ul>' + notes.join('') + '</ul><p>Authentication answers “did an authorised server for this domain send/align this?” — it never answers “is the request honest?”</p>') : fail('<ul>' + notes.join('') + '</ul>');
    });
  } };

  impl['ph-report'] = { mount: function (root, ctx) {
    setInstr(ctx, 'File the incident report for the email you investigated earlier (summary provided). Select its indicators, category and recommended response — your report is generated from your selections.');
    ctx.setHint('Credential-harvesting category, impersonation indicators, and a response that blocks the sender and warns users beats “delete it quietly”.');
    var signs = [
      { label: 'Sender domain mismatch (look-alike university domain)', bad: true },
      { label: 'SPF/DMARC alignment failure', bad: true },
      { label: 'Credential verification demanded via link', bad: true },
      { label: 'Threatening 2-hour deadline', bad: true },
      { label: 'Message was read on a phone', bad: false },
      { label: 'Contains a greeting and signature', bad: false }
    ];
    root.innerHTML =
      '<div class="ws-panel"><h3>Investigated email summary</h3><p class="ws-mono">From: IT Services &lt;it-support@univ-verification.example&gt; · Subject: URGENT: account suspended in 2 hours · Evidence: sender/link/attachment inspections logged.</p></div>' +
      '<div class="ws-panel"><h3>Indicators observed</h3>' + UI.indicatorList('rep-signs', signs) +
      UI.choiceGroup('rep-cat', ['Newsletter complaint', 'Credential phishing', 'Legitimate IT notice'], 1, { legend: 'Incident category' }) +
      UI.choiceGroup('rep-resp', ['Delete silently, tell no one', 'Block sender domain, warn recipients, preserve headers for IT'], 1, { legend: 'Recommended response' }) +
      '<label class="ws-option"><input type="checkbox" id="rep-attach" data-correct="true" /> <span>Attach the investigated email and its headers as evidence</span></label></div>';
    ctx.setValidator(function () {
      var r = UI.checklistResult(root, 'rep-signs', signs);
      var cat = UI.selectedValue(root, 'rep-cat'), resp = UI.selectedValue(root, 'rep-resp');
      var attached = root.querySelector('#rep-attach').checked;
      var report = '<div class="ws-report"><strong>Incident report (generated)</strong><br>Category: ' + (cat === 1 ? 'Credential phishing' : '—') +
        '<br>Indicators filed: ' + r.hits + ' · Evidence attached: ' + (attached ? 'yes' : 'no') +
        '<br>Response: ' + (resp === 1 ? 'Block sender domain, warn recipients, preserve headers for IT' : '—') + '</div>';
      if (cat === 1 && resp === 1 && attached && r.hits >= 3 && r.falseAlarms === 0) {
        ctx.addEvidence({ title: 'Incident report filed', detail: 'Credential phishing · warn + block recommended' });
        return pass(report + '<p>A report a security team can act on: category, indicators, evidence and a concrete response.</p>');
      }
      return fail(report + '<p>Strengthen the report: correct category and response, attach the evidence, and file the indicators you actually observed.</p>');
    });
  } };

  /* ================= MOBILE SECURITY ================= */

  impl['mo-sms'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Open each text (they are shown in full), then classify it. Fastest finger loses — inspect first.');
    ctx.setHint('Successful scams ask for fees, PINs, OTPs or link taps. Genuine notices point you to official apps and never demand secrets by text.');
    var msgs = [
      { from: 'DeliveryCo', text: 'Your parcel delivery failed. Pay a $2.99 redelivery fee to reschedule: http://track-pkg.delivery/reschedule', a: 1, why: 'Fee-by-link from a look-alike domain — couriers do not charge redelivery by text link.' },
      { from: 'BANK-ALERT', text: 'Your card ends 4821 was used for $49.99. If this was not you, call the number on your card.', a: 0, why: 'No link, no secret requested, safe contact route given.' },
      { from: '+91-98XXXXXX12', text: 'Congratulations! You won a lottery of $25,000. Share your OTP to receive the amount instantly!', a: 1, why: 'Prize + OTP request is a textbook scam.' },
      { from: 'JobsHub', text: 'Work from home, earn $400/day. No experience needed. Tap to start: http://bit.ly/jobs-now', a: 1, why: 'Unsolicited riches with a shortened link.' },
      { from: 'YourBank', text: 'Your account will be BLOCKED today. Verify NOW at yourbank-verify.example or lose access.', a: 1, why: 'Threat + look-alike domain + urgency.' },
      { from: 'MetaSupport', text: 'We detected a login issue. Review it in the official app under Settings → Security.', a: 0, why: 'Directs to the official app; asks for nothing secret.' }
    ];
    root.innerHTML = '<div class="ws-phone"><div class="ws-phone-head">Messages (fictional)</div>' + msgs.map(function (m, i) {
      return '<div class="ws-sms"><div class="ws-sms-meta"><span class="ws-mono">' + UI.esc(m.from) + '</span></div><p>' + UI.esc(m.text) + '</p>' +
        UI.choiceGroup('sms' + i, ['Legitimate', 'Scam / suspicious'], m.a, {}) + '</div>';
    }).join('') + '</div>';
    ctx.setValidator(function () {
      var ok = true, missed = [];
      msgs.forEach(function (m, i) { if (UI.selectedValue(root, 'sms' + i) !== m.a) { ok = false; missed.push(m.why); } });
      return ok ? pass('<p>All six classified correctly. The pattern to keep: secrets, fees and links to look-alike domains mean stop and verify through official channels.</p>')
        : fail('<ul>' + missed.map(function (x) { return '<li>' + UI.esc(x) + '</li>'; }).join('') + '</ul>');
    });
  } };

  impl['mo-qr'] = { mount: function (root, ctx) {
    setInstr(ctx, '“Scan” each demonstration QR code to reveal its fictional destination, then judge the destination.');
    ctx.setHint('The destination domain is the whole story. A cafe menu QR and a payment QR behave very differently — and receive-money QRs never need a PIN.');
    var cases = [
      { seed: 'cafe-menu-university-cafe', label: 'Café table QR — “see today’s menu”', dest: 'https://university.edu/cafe/menu', correct: 0, why: 'Destination is the genuine university domain, no payment involved.' },
      { seed: 'prize-claim-qr-scam', label: 'Street poster QR — “scan to claim your prize”', dest: 'http://prize-claim-winner.example/claim?src=poster', correct: 1, why: 'Prize lure, look-alike domain over plain HTTP, tracking parameter.' }
    ];
    root.innerHTML = cases.map(function (c, i) {
      return '<div class="ws-panel ws-qr-card"><h3>' + UI.esc(c.label) + '</h3>' +
        '<canvas width="150" height="150" class="ws-qr" data-qr="' + i + '" aria-label="Demonstration QR code (fictional, not scannable to a real site)"></canvas>' +
        '<div><button type="button" class="ws-btn ws-ghost" data-scan="' + i + '">Scan demonstration QR</button>' +
        '<p class="ws-mono ws-qr-dest" id="qr-dest-' + i + '">Destination not revealed yet…</p></div>' +
        UI.choiceGroup('qr' + i, ['Safe destination', 'Suspicious destination'], c.correct, { legend: 'Destination verdict' }) + '</div>';
    }).join('') + '<p class="ws-muted">Demonstration codes: the patterns are generated locally for teaching and lead nowhere.</p>';
    cases.forEach(function (c, i) { drawQr(root.querySelector('[data-qr="' + i + '"]'), c.seed); });
    var scanned = {};
    root.querySelectorAll('[data-scan]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-scan'), 10);
        scanned[i] = true;
        root.querySelector('#qr-dest-' + i).textContent = 'Destination: ' + cases[i].dest;
        ctx.addEvidence({ title: 'QR destination inspected', detail: cases[i].dest });
      });
    });
    ctx.setValidator(function () {
      if (!scanned[0] || !scanned[1]) return fail('<p>Scan both demonstration codes first — verdicts come from destinations, not stickers.</p>');
      var ok = cases.every(function (c, i) { return UI.selectedValue(root, 'qr' + i) === c.correct; });
      return ok ? pass('<p>Exactly right. Before trusting any QR: reveal/inspect the destination when possible, treat payment QRs with PIN prompts as send-money actions, and never scan codes from unsolicited messages claiming prizes or refunds.</p>')
        : fail('<p>Re-check the destinations: ' + cases[0].dest + ' vs ' + cases[1].dest + '. One is your university; the other is a prize lure on a look-alike domain.</p>');
    });
  } };

  impl['mo-upi'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Three simulated UPI situations. For each, choose the safe action. Remember: a UPI PIN only ever <strong>sends</strong> money.');
    ctx.setHint('Receiving money never requires a PIN. Read the payee name on every request screen before deciding.');
    var cases = [
      { title: 'Situation 1 — “Buyer” collect request', body: 'You are selling a laptop. A buyer sends a collect request for $84.50 and messages: “enter your PIN to receive the payment”.', opts: ['Enter PIN to accept the money', 'Reject it — receiving never needs a PIN; check balance in your bank app instead'], correct: 1, why: 'PIN authorises debit. This request would send YOUR money.' },
      { title: 'Situation 2 — Refund via QR', body: 'A seller offers a refund and shows a QR code: “scan and enter PIN to get your refund”.', opts: ['Scan and enter PIN so refund arrives', 'Do not enter a PIN to receive money; verify the refund in the official app'], correct: 1, why: 'Genuine refunds credit automatically; no PIN interaction.' },
      { title: 'Situation 3 — Genuine payment to a friend', body: 'You owe your roommate $12 for groceries. Their UPI ID is saved in your contacts and the amount is agreed.', opts: ['Pay $12 to the saved contact after checking name and amount', 'Send the money plus your OTP “to be safe”'], correct: 0, why: 'Checked payee + agreed amount = legitimate send. OTPs are never part of paying.' }
    ];
    root.innerHTML = cases.map(function (c, i) {
      return '<div class="ws-panel"><h3>' + UI.esc(c.title) + '</h3><p>' + UI.esc(c.body) + '</p>' + UI.choiceGroup('upi' + i, c.opts, c.correct, { legend: 'Safe action' }) + '</div>';
    }).join('');
    ctx.setValidator(function () {
      var ok = true, notes = [];
      cases.forEach(function (c, i) {
        if (UI.selectedValue(root, 'upi' + i) !== c.correct) { ok = false; notes.push('<li>' + UI.esc(c.why) + '</li>'); }
      });
      return ok ? pass('<p>All three safe. Internalise it: <strong>PIN = sending</strong>. If a screen asks for a PIN while someone promises money coming in, stop.</p>')
        : fail('<ul>' + notes.join('') + '</ul>');
    });
  } };

  impl['mo-perms'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Toggle off every permission an app does not need for its job (least privilege), then submit.');
    ctx.setHint('A torch needs no contacts. A scanner needs the camera — but not your location history or SMS.');
    var apps = [
      { name: 'TorchLight', need: 'Flashlight', perms: [['camera', 'Camera', false], ['microphone', 'Microphone', false], ['contacts', 'Contacts', false], ['location', 'Location', false], ['storage', 'Storage', false], ['notifications', 'Notifications', true]] },
      { name: 'QuickScan QR', need: 'QR scanning', perms: [['camera', 'Camera', true], ['microphone', 'Microphone', false], ['contacts', 'Contacts', false], ['location', 'Precise location', false], ['storage', 'Storage', false], ['notifications', 'Notifications', false]] },
      { name: 'ChatOops Messenger', need: 'Messaging', perms: [['camera', 'Camera', true], ['microphone', 'Microphone', true], ['contacts', 'Contacts', true], ['location', 'Location', false], ['storage', 'Storage', true], ['notifications', 'Notifications', true]] }
    ];
    root.innerHTML = apps.map(function (a) {
      return '<div class="ws-panel"><h3>' + UI.esc(a.name) + ' <span class="ws-badge">' + UI.esc(a.need) + '</span></h3>' +
        a.perms.map(function (p) { return UI.toggleRow(a.name + ':' + p[0], p[1], '', true); }).join('') + '</div>';
    }).join('') + '<p class="ws-muted">Every permission below starts switched ON — including the unnecessary ones. Fix them.</p>';
    ctx.setValidator(function () {
      var wrong = [];
      apps.forEach(function (a) {
        a.perms.forEach(function (p) {
          var on = UI.toggleState(root, a.name + ':' + p[0]);
          if (on !== p[2]) wrong.push(a.name + ' · ' + p[1] + ' should be ' + (p[2] ? 'ON' : 'OFF'));
        });
      });
      return wrong.length === 0 ? pass('<p>Least privilege applied. Unnecessary permissions are silent data-sharing: every “allow” should have a job-related reason.</p>')
        : fail('<p>Adjust these: ' + wrong.slice(0, 6).join('; ') + (wrong.length > 6 ? ' (+' + (wrong.length - 6) + ' more)' : '') + '.</p>');
    });
  } };

  impl['mo-privacy'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Configure this fictional phone securely, then submit. Defaults are shown as shipped — several are unsafe.');
    ctx.setHint('Lock it, update it, block unknown installs, and stop message previews announcing your codes on the lock screen.');
    var rows = [
      ['screenlock', 'Screen lock (PIN/biometric)', 'Stop anyone opening your unlocked phone'],
      ['updates', 'Automatic system updates', 'Patch known flaws promptly'],
      ['unknown', 'Install from unknown sources', 'Only official stores should install apps'],
      ['find', 'Find My Device', 'Locate or lock a lost phone'],
      ['notif', 'Show message previews on lock screen', 'OTP previews leak codes to anyone holding the phone'],
      ['verifyapps', 'Verify apps before installing', 'Scans new apps for known malware']
    ];
    var desired = { screenlock: true, updates: true, unknown: false, find: true, notif: false, verifyapps: true };
    root.innerHTML = '<div class="ws-panel"><h3>Security settings — fictional handset</h3>' +
      rows.map(function (r) {
        var startOn = { screenlock: false, updates: true, unknown: true, find: false, notif: true, verifyapps: false }[r[0]];
        return UI.toggleRow(r[0], r[1], r[2], startOn);
      }).join('') + '</div>';
    ctx.setValidator(function () {
      var wrong = rows.filter(function (r) { return UI.toggleState(root, r[0]) !== desired[r[0]]; }).map(function (r) { return r[1] + ' should be ' + (desired[r[0]] ? 'ON' : 'OFF'); });
      return wrong.length === 0 ? pass('<p>Hardened: locked screen, patched system, no unknown installs, findable if lost, and no code previews for shoulder-surfers.</p>')
        : fail('<p>Fix: ' + wrong.join('; ') + '.</p>');
    });
  } };

  impl['mo-social'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Read each chat, spot the manipulation, and pick the protective response.');
    ctx.setHint('Urgency, authority and secrecy are pressure levers. Verification through a known channel breaks every one of these scripts.');
    var chats = [
      { title: 'Chat 1 — “Bank support”', lines: ['Unknown: This is SecureBank support. Blocked transaction. Send OTP 482913 to confirm identity to unblock.'], opts: ['Read out the OTP quickly', 'Hang up; call the bank on the number on my card and report the chat'], correct: 1, why: 'Banks never ask for OTPs. Verify on a known number.' },
      { title: 'Chat 2 — “Friend” in trouble', lines: ['“Friend”: stranded abroad, phone broken 🙏 please send $300 via this link, don’t call me, no time'], opts: ['Pay via the link immediately', 'Call my friend on their known number to verify before sending anything'], correct: 1, why: 'Impersonation + urgency + “don’t verify” is the classic script.' },
      { title: 'Chat 3 — Delivery support', lines: ['CourierX: parcel held. Pay $1.99 fee at courierx-redeliver.example to release it.'], opts: ['Pay the small fee to release it', 'Check tracking in the courier’s official app; never pay via text links'], correct: 1, why: 'Small-fee links harvest card details. Official app only.' }
    ];
    root.innerHTML = chats.map(function (c, i) {
      return '<div class="ws-panel"><h3>' + UI.esc(c.title) + '</h3><div class="ws-chat">' + c.lines.map(function (l) { return '<p class="ws-msg ws-msg-in">' + UI.esc(l) + '</p>'; }).join('') + '</div>' +
        UI.choiceGroup('soc' + i, c.opts, c.correct, { legend: 'Your response' }) + '</div>';
    }).join('');
    ctx.setValidator(function () {
      var ok = true, notes = [];
      chats.forEach(function (c, i) { if (UI.selectedValue(root, 'soc' + i) !== c.correct) { ok = false; notes.push('<li>' + UI.esc(c.why) + '</li>'); } });
      return ok ? pass('<p>All three manipulative chats defused. The universal move: stop, verify through a channel you already trust, and never hand over codes or payments under pressure.</p>')
        : fail('<ul>' + notes.join('') + '</ul>');
    });
  } };
})();
