/* CyberDome Operations Center – Operation CyberShield (integrated finale).
   Six stages, one shared mission state persisted in
   cd_practical_lab_progress.cybershield. Evidence and decisions from each
   stage feed the next stage and the generated final incident report. */
(function () {
  'use strict';
  var UI = window.LabUI;
  var impl = window.LabExerciseImpl = window.LabExerciseImpl || {};

  function setInstr(ctx, html) { var n = document.getElementById('ws-instructions'); if (n) n.innerHTML = html; }
  function pass(body) { return { passed: true, title: 'Stage complete', bodyHTML: body }; }
  function fail(body) { return { passed: false, title: 'Stage incomplete', bodyHTML: body }; }
  function cs() { return window.LabProgress.get().cybershield; }
  function record(stageKey, summary, correct) {
    var s = cs();
    s.decisions[stageKey] = { summary: summary, correct: !!correct, at: new Date().toISOString() };
    if (typeof s.decisions.attempts !== 'number') s.decisions.attempts = 0;
    window.LabProgress.save();
  }
  function recordAttempt() {
    var s = cs();
    s.decisions.attempts = (s.decisions.attempts || 0) + 1;
    window.LabProgress.save();
  }
  function addTimeline(text) {
    var s = cs();
    s.timeline.push({ text: text, at: new Date().toISOString() });
    window.LabProgress.save();
  }
  function evidenceIntro(ctx) {
    var ev = cs().evidence;
    if (!ev.length) return '';
    ev.forEach(function (e) { ctx.addEvidence({ title: e.title, detail: e.detail || '' }); });
    return '<div class="ws-panel"><h3>Evidence carried into this stage</h3><ul>' +
      ev.map(function (e) { return '<li><strong>' + UI.esc(e.title) + '</strong> — ' + UI.esc(e.detail || '') + '</li>'; }).join('') + '</ul></div>';
  }
  function pushEvidence(title, detail) {
    var s = cs();
    if (!s.evidence.some(function (e) { return e.title === title; })) s.evidence.push({ title: title, detail: detail || '' });
    window.LabProgress.save();
  }

  impl['cybershield'] = { mount: function (root, ctx) {
    var stage = cs().stage || 0;

    if (stage === 0) {
      setInstr(ctx, '<strong>Stage 1 of 6 — Alex (Email Security):</strong> inspect the reported email, identify its indicators, and classify it. Your evidence carries forward.');
      ctx.setHint('Sender domain, SPF/DMARC and the link destination are in the header block. Tick the true indicators only.');
      var items = [
        { label: 'Sender domain does not match the claimed university domain', bad: true },
        { label: 'SPF and DMARC alignment fail', bad: true },
        { label: 'Link destination is a look-alike domain over HTTP', bad: true },
        { label: 'Credential verification demanded under a 2-hour threat', bad: true },
        { label: 'Message has a subject line', bad: false }
      ];
      root.innerHTML =
        '<div class="ws-panel"><h3>Reported email — headers</h3>' +
        UI.fieldsTable([
          ['From', 'University IT Services &lt;it-support@univ-verification.example&gt;'],
          ['Reply-To', 'alerts@mail-relay-88.example'],
          ['Authentication-Results', 'spf=fail dmarc=fail header.from=university.edu'],
          ['Link in body', 'http://univ-portal-verify.student-login.example (plain HTTP)']
        ]) + UI.indicatorList('cs1', items) +
        UI.choiceGroup('cs1-dec', ['Legitimate university notice', 'Phishing — credential harvesting'], 1, { legend: 'Classification' }) + '</div>';
      ctx.setValidator(function () {
        var r = UI.checklistResult(root, 'cs1', items);
        var dec = UI.selectedValue(root, 'cs1-dec');
        if (r.perfect && dec === 1) {
          record('email', 'Classified phishing; sender/SPF/link evidence collected.', true);
          pushEvidence('CS-01 Email headers', 'univ-verification.example · SPF/DMARC fail · hostile link domain');
          addTimeline('01:58 — Employee received the phishing email (Stage 1: Alex)');
          ctx.addEvidence({ title: 'CS-01 Email headers', detail: 'SPF/DMARC fail · hostile link domain' });
          return pass('<p>Stage 1 evidence secured and handed to Maya. The incident record now exists.</p>');
        }
        recordAttempt();
        return fail('<p>Indicators: ' + r.hits + '/' + r.totalBad + (r.falseAlarms ? ' with false alarms' : '') + '. This one is not legitimate — re-read the authentication line.</p>');
      });
    }

    else if (stage === 1) {
      setInstr(ctx, '<strong>Stage 2 of 6 — Maya (Mobile Security):</strong> the employee also received a payment message. Judge both the collect request and the QR destination.');
      ctx.setHint('PIN = sending. The QR destination domain tells you who really receives attention here.');
      root.innerHTML = evidenceIntro(ctx) +
        '<div class="ws-panel"><h3>Suspicious payment request</h3><p>“Buyer” collect request received, message: <em>enter your PIN to receive the $84.50 refund</em>.</p>' +
        UI.choiceGroup('cs2a', ['Enter PIN to receive refund', 'Reject — receiving never needs a PIN'], 1, { legend: 'Collect request' }) +
        '<p style="margin-top:1rem;">QR poster destination: <span class="ws-mono">http://prize-claim-winner.example/claim</span></p>' +
        UI.choiceGroup('cs2b', ['Safe destination', 'Suspicious destination (prize lure, look-alike domain)'], 1, { legend: 'QR destination' }) + '</div>';
      ctx.setValidator(function () {
        var a = UI.selectedValue(root, 'cs2a'), b = UI.selectedValue(root, 'cs2b');
        if (a === 1 && b === 1) {
          record('mobile', 'Rejected PIN-for-refund collect request; QR lure identified.', true);
          pushEvidence('CS-02 Mobile/UPI lure', 'Collect-request PIN trick + prize QR to prize-claim-winner.example');
          addTimeline('02:05 — Mobile payment lure sent to the employee (Stage 2: Maya)');
          ctx.addEvidence({ title: 'CS-02 Mobile/UPI lure', detail: 'PIN-for-refund trick rejected' });
          return pass('<p>Mobile threat neutralised and logged. Ethan picks up the account thread next.</p>');
        }
        recordAttempt();
        return fail('<p>Remember: entering a PIN authorises sending. And read the QR destination domain literally.</p>');
      });
    }

    else if (stage === 2) {
      setInstr(ctx, '<strong>Stage 3 of 6 — Ethan (Identity Security):</strong> the account shows attack traces. Interpret the login pattern and apply the account-security actions.');
      ctx.setHint('Four failures then a success from an unknown device is compromise, not forgetfulness. Reset, revoke, enrol MFA.');
      root.innerHTML = evidenceIntro(ctx) +
        '<div class="ws-panel"><h3>Login activity (fictional)</h3><p class="ws-mono">02:11–02:19 · 185.220.99.4 · 4 failed logins (unknown device)<br>02:23 · same IP · SUCCESS · 02:31 · password changed</p>' +
        UI.choiceGroup('cs3a', ['User forgot password twice', 'Credential-stuffing/guessing attack succeeded at 02:23 — account compromised'], 1, { legend: 'Pattern' }) +
        '<h4 style="margin:1rem 0 0.4rem;">Account actions</h4>' +
        UI.toggleRow('cs-reset', 'Force password reset', 'New strong password required', false) +
        UI.toggleRow('cs-revoke', 'Revoke all existing sessions', 'Kill attacker access immediately', false) +
        UI.toggleRow('cs-mfa', 'Enrol in 2FA (authenticator)', 'Second factor for future logins', false) +
        UI.toggleRow('cs-keep', 'Let old sessions stay signed in', 'Convenience over containment', true) +
        '</div>';
      ctx.setValidator(function () {
        var pat = UI.selectedValue(root, 'cs3a');
        var ok = pat === 1 && UI.toggleState(root, 'cs-reset') && UI.toggleState(root, 'cs-revoke') && UI.toggleState(root, 'cs-mfa') && !UI.toggleState(root, 'cs-keep');
        if (ok) {
          record('account', 'Compromise confirmed; reset + session revocation + authenticator MFA applied.', true);
          pushEvidence('CS-03 Account compromise', '185.220.99.4 success 02:23 · password changed 02:31 · sessions revoked, MFA enrolled');
          addTimeline('02:23–02:31 — Account compromised; password changed by attacker (Stage 3: Ethan)');
          ctx.addEvidence({ title: 'CS-03 Account actions', detail: 'Reset forced · sessions revoked · MFA enrolled' });
          return pass('<p>Account secured: attacker sessions killed, credentials reset, second factor on. Ryan now rebuilds the full timeline from your evidence.</p>');
        }
        recordAttempt();
        return fail('<p>Actions needed: force reset ON, revoke sessions ON, enrol MFA ON, and let old sessions stay OFF. Pattern: failures then success = compromise.</p>');
      });
    }

    else if (stage === 3) {
      setInstr(ctx, '<strong>Stage 4 of 6 — Ryan (Digital Forensics):</strong> build the incident timeline by clicking events in the order they happened, using all evidence collected so far.');
      ctx.setHint('Email 01:58 → mobile lure → login failures → success → password change → exfiltration. The register timestamps tell the story.');
      var events = [
        { key: 'exfil', text: '02:47 — Suspicious upload flow detected to 185.220.99.4:8443' },
        { key: 'email', text: '01:58 — Employee opens phishing email' },
        { key: 'pwchange', text: '02:31 — Password changed from unknown device' },
        { key: 'fails', text: '02:11 — Repeated failed logins begin (unknown device)' },
        { key: 'mobile', text: '02:05 — Mobile payment lure sent to employee' },
        { key: 'success', text: '02:23 — Successful login from unknown device' }
      ];
      var correctOrder = ['email', 'mobile', 'fails', 'success', 'pwchange', 'exfil'];
      var picked = [];
      root.innerHTML = evidenceIntro(ctx) +
        '<div class="ws-panel"><h3>Build the timeline (click in order)</h3>' +
        '<ol id="cs-tl" class="ws-timeline"><li class="ws-muted">No events placed yet.</li></ol>' +
        '<div class="ws-row"><button type="button" class="ws-btn ws-ghost" id="cs-tl-reset">Reset order</button></div>' +
        '<div class="ws-btncol">' + events.map(function (e) {
          return '<button type="button" class="ws-btn ws-ghost ws-tlev" data-ev="' + e.key + '">' + UI.esc(e.text) + '</button>';
        }).join('') + '</div>' +
        UI.choiceGroup('cs4-ip', ['185.220.99.4 is a private LAN address', '185.220.99.4 is a public external address used by the attacker'], 1, { legend: 'Attacker IP type' }) + '</div>';
      root.querySelector('#cs-tl-reset').addEventListener('click', function () {
        picked = [];
        root.querySelector('#cs-tl').innerHTML = '<li class="ws-muted">No events placed yet.</li>';
        root.querySelectorAll('[data-ev]').forEach(function (b) { b.disabled = false; b.classList.remove('is-done'); });
      });
      root.querySelectorAll('[data-ev]').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = b.getAttribute('data-ev');
          if (picked.indexOf(k) !== -1) return;
          picked.push(k); b.disabled = true; b.classList.add('is-done');
          var ol = root.querySelector('#cs-tl');
          if (ol.querySelector('.ws-muted')) ol.innerHTML = '';
          var li = document.createElement('li');
          li.textContent = b.textContent;
          ol.appendChild(li);
        });
      });
      ctx.setValidator(function () {
        var orderOk = picked.length === correctOrder.length && picked.every(function (k, i) { return k === correctOrder[i]; });
        var ipOk = UI.selectedValue(root, 'cs4-ip') === 1;
        if (orderOk && ipOk) {
          record('forensics', 'Timeline rebuilt (6 events); attacker IP classified public/external.', true);
          pushEvidence('CS-04 Timeline', '01:58 email → 02:05 lure → 02:11 fails → 02:23 success → 02:31 pw… → 02:47 exfil');
          addTimeline('Full timeline reconstructed (Stage 4: Ryan)');
          ctx.addEvidence({ title: 'CS-04 Incident timeline', detail: '6 events in sequence' });
          return pass('<p>Timeline proven from evidence, not guesses. Sophia acts on the network pattern next.</p>');
        }
        recordAttempt();
        return fail('<p>Timeline so far: ' + picked.join(' → ') + '. Correct sequence starts with the email, then the mobile lure, failures, success, password change, exfiltration.</p>');
      });
    }

    else if (stage === 4) {
      setInstr(ctx, '<strong>Stage 5 of 6 — Sophia (Network Security):</strong> identify the suspicious flow and apply containment at the firewall.');
      ctx.setHint('Steady 512-byte uploads to 185.220.99.4:8443 from 02:05. Block that source at the highest priority; keep HTTPS/DNS working.');
      root.innerHTML = evidenceIntro(ctx) +
        '<div class="ws-panel"><h3>Network flow summary (fictional)</h3>' +
        '<p class="ws-mono">02:05–02:47 · 203.0.113.10 → 185.220.99.4:8443 · TCP · 512 B every ~30s<br>09:02 · same host → university portal :443 HTTPS (normal)</p>' +
        UI.choiceGroup('cs5a', ['Normal browsing', 'Covert exfiltration channel to the attacker IP:8443'], 1, { legend: 'Flow classification' }) +
        UI.choiceGroup('cs5b', ['Deny 185.220.99.4 at highest priority; keep 443/53 allowed; isolate host for imaging', 'Allow all traffic and monitor for a few weeks'], 0, { legend: 'Containment' }) +
        '</div>';
      ctx.setValidator(function () {
        var a = UI.selectedValue(root, 'cs5a'), b = UI.selectedValue(root, 'cs5b');
        if (a === 1 && b === 0) {
          record('network', 'Exfiltration flow identified; attacker source blocked, host isolated, legitimate traffic preserved.', true);
          pushEvidence('CS-05 Network containment', 'Deny 185.220.99.4 (top priority) · host isolated for imaging');
          addTimeline('02:47 — Exfiltration blocked; host isolated (Stage 5: Sophia)');
          ctx.addEvidence({ title: 'CS-05 Firewall containment', detail: '185.220.99.4 denied' });
          return pass('<p>Channel cut without breaking legitimate traffic. All officers now compile the final report from your decisions.</p>');
        }
        recordAttempt();
        return fail('<p>The 512-byte metronome to an odd port is the exfiltration. Containment = deny that source first, isolate the host, keep business traffic alive.</p>');
      });
    }

    else {
      setInstr(ctx, '<strong>Stage 6 of 6 — Final Incident Report:</strong> assess severity from the accumulated evidence and choose the recommendations you would actually ship.');
      ctx.setHint('Confirmed compromise + attempted exfiltration + blocked channel = High severity, contained. Blaming the employee teaches nothing.');
      var s = cs();
      var attempts = (s.decisions && s.decisions.attempts) || 0;
      var outcome = attempts <= 4 ? 'Swift, evidence-led containment' : (attempts <= 10 ? 'Effective containment after review' : 'Contained, but with slow, retry-heavy decisions');
      var recs = [
        { label: 'Organisation-wide authenticator MFA enrolment', good: true },
        { label: 'Punish the employee who clicked, close the ticket', good: false },
        { label: 'Block look-alike domains and add mail authentication enforcement (DMARC reject)', good: true },
        { label: 'Password-manager licences + phishing simulations for staff', good: true },
        { label: 'Keep the old password valid “for convenience”', good: false }
      ];
      root.innerHTML = evidenceIntro(ctx) +
        '<div class="ws-panel"><h3>Incident record assembled from your decisions</h3>' +
        '<p><strong>Outcome quality:</strong> ' + UI.esc(outcome) + ' (stage retries recorded: ' + attempts + ')</p>' +
        '<p><strong>Timeline:</strong></p><ol>' + (s.timeline || []).map(function (t) { return '<li>' + UI.esc(t.text) + '</li>'; }).join('') + '</ol>' +
        UI.choiceGroup('cs6-sev', ['Low — nothing happened', 'Medium — single account issue', 'High — confirmed account compromise with attempted data exfiltration, now contained'], 2, { legend: 'Final severity' }) +
        '<h4 style="margin:1rem 0 0.4rem;">Recommendations to ship</h4>' + UI.indicatorList('cs6-rec', recs.map(function (r) { return { label: r.label, bad: r.good }; })) +
        '<p class="ws-muted">Tick the recommendations you would actually implement.</p></div>';
      ctx.setValidator(function () {
        var sev = UI.selectedValue(root, 'cs6-sev');
        var r = UI.checklistResult(root, 'cs6-rec', recs.map(function (x) { return { label: x.label, bad: x.good }; }));
        if (sev === 2 && r.hits >= 2 && r.falseAlarms === 0) {
          record('report', 'Severity: High (contained). Structural recommendations filed.', true);
          pushEvidence('CS-06 Final report', 'Severity High · outcome: ' + outcome);
          var s2 = cs();
          s2.completed = true;
          s2.severity = 'High';
          window.LabProgress.save();
          ctx.addEvidence({ title: 'CS-06 Final incident report', detail: 'Severity: High · ' + outcome });
          return pass('<p><strong>Operation CyberShield complete.</strong> Final severity: <strong>High — contained</strong>. The report reflects your actual evidence chain: phishing email → mobile lure → account compromise → forensic timeline → network containment.</p>');
        }
        recordAttempt();
        return fail('<p>Severity must match the evidence (confirmed compromise + exfiltration attempt = High), and tick only recommendations you would ship — never blame-and-close or keep weak passwords.</p>');
      });
    }
  } };
})();
