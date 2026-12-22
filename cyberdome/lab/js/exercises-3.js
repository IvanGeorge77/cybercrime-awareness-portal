/* CyberDome Operations Center – Digital Forensics (Ryan) + Network Defense (Sophia).
   All sites, IPs, logs and packets are fictional. Local hashing only. */
(function () {
  'use strict';
  var UI = window.LabUI;
  var impl = window.LabExerciseImpl = window.LabExerciseImpl || {};
  function setInstr(ctx, html) { var n = document.getElementById('ws-instructions'); if (n) n.innerHTML = html; }
  function pass(body) { return { passed: true, title: 'Mission complete', bodyHTML: body }; }
  function fail(body) { return { passed: false, title: 'Investigation incomplete', bodyHTML: body }; }

  /* ================= CYBERCRIME DETECTIVE ================= */

  impl['fo-web'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Investigate the fictional browser page below. Tick every suspicious indicator you can document, then submit your findings.');
    ctx.setHint('Domain age, certificate mismatch and pressure page-design are all documented here. A padlock icon alone proves nothing.');
    var items = [
      { label: 'Domain registered 6 days ago', bad: true },
      { label: 'Certificate issued to a different name than the page claims', bad: true },
      { label: 'Page asks for full card number + PIN together', bad: true },
      { label: 'Countdown timer pressuring “verify in 04:59”', bad: true },
      { label: 'Footer links go to unrelated third-party sites', bad: true },
      { label: 'Page loads over HTTPS', bad: false },
      { label: 'Site has a visible logo', bad: false }
    ];
    root.innerHTML =
      '<div class="ws-browser"><div class="ws-browser-bar"><span class="ws-dot"></span><span class="ws-dot"></span><span class="ws-dot"></span><span class="ws-mono">https://secure-bank-verify.example/login</span></div>' +
      '<div class="ws-browser-body"><h3>SecureBank — Verify your account NOW</h3><p>Your account will be closed in <strong>04:59</strong>. Enter card number, PIN and internet password to continue.</p></div></div>' +
      '<div class="ws-panel"><h3>Investigation dossier</h3>' +
      UI.fieldsTable([
        ['Domain', 'secure-bank-verify.example'],
        ['Registered', '6 days ago · privacy-protected registrant'],
        ['Certificate', 'Issued to “verify-services.example” — name mismatch'],
        ['Hosting', 'Shared server also hosting 40+ unrelated look-alike pages'],
        ['Page behaviour', 'Countdown pressure · credential form · dead official links']
      ]) + '<h4 style="margin:1rem 0 0.4rem;">Suspicious indicators documented</h4>' + UI.indicatorList('web', items) + '</div>';
    root.querySelector('[data-checklist="web"]').addEventListener('change', function () { ctx.addEvidence({ title: 'Website dossier opened', detail: 'secure-bank-verify.example' }); });
    ctx.setValidator(function () {
      var r = UI.checklistResult(root, 'web', items);
      return r.perfect ? pass('<p>Documented like a detective: newborn domain, mismatched certificate, PIN harvesting and manufactured urgency. HTTPS and a logo were correctly ignored as evidence.</p>')
        : fail('<p>Indicators: ' + r.hits + '/' + r.totalBad + (r.falseAlarms ? ', plus false alarms (HTTPS/logo are not evidence either way)' : '') + '. Work the dossier fields one by one.</p>');
    });
  } };

  impl['fo-ip'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Classify each fictional IP record and answer the interpretation question. Approximate geolocation is a city-level guess — never a person-finder.');
    ctx.setHint('10.*, 172.16–31.* and 192.168.* are private. Everything else here is public. An ASN names a network, not a culprit.');
    var ips = [
      { ip: '192.168.1.24', a: 1, why: '192.168.* is private — home/office LAN only, not routable on the internet.' },
      { ip: '203.0.113.44', a: 0, why: 'Public-range address (documentation range used for training).' },
      { ip: '10.0.0.8', a: 1, why: '10.* is private RFC1918 space.' },
      { ip: '198.51.100.9', a: 0, why: 'Public-range documentation address (training).' }
    ];
    root.innerHTML = ips.map(function (r, i) {
      return '<div class="ws-panel"><h3 class="ws-mono">' + r.ip + '</h3>' +
        '<p class="ws-muted">ISP (fictional): ExampleNet · ASN 64500 · Approx. location: a nearby city (coarse) · IPv4</p>' +
        UI.choiceGroup('ip' + i, ['Public IP', 'Private IP'], r.a, { legend: 'Classification' }) + '</div>';
    }).join('') +
      UI.choiceGroup('ip-geo', ['GeoIP pinpointed the exact building and person', 'GeoIP is approximate and an IP alone never identifies a person'], 1, { legend: 'What does the location field prove?' });
    ctx.setValidator(function () {
      var ok = true, notes = [];
      ips.forEach(function (r, i) { if (UI.selectedValue(root, 'ip' + i) !== r.a) { ok = false; notes.push('<li>' + UI.esc(r.why) + '</li>'); } });
      if (UI.selectedValue(root, 'ip-geo') !== 1) { ok = false; notes.push('<li>Geolocation databases map IP blocks to approximate areas; behind NAT/VPNs they can be wrong by hundreds of kilometres, and they never name a person.</li>'); }
      return ok ? pass('<p>Correct classifications and the key caveat: IPs identify network endpoints approximately — evidence still needs corroboration.</p>') : fail('<ul>' + notes.join('') + '</ul>');
    });
  } };

  impl['fo-evidence'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Collect the artefacts from this fictional incident into the evidence register. Each collected item gets an ID, description and timestamp automatically — that paper trail is the chain of custody.');
    ctx.setHint('Collect everything, then describe what each item proves. Deleting “duplicates” before registering breaks integrity.');
    var items = [
      { id: 'EV-01', name: 'Screenshot — phishing email', desc: 'Shows sender, subject and link' },
      { id: 'EV-02', name: 'Email headers (.eml export)', desc: 'Authentication-Results for analysis' },
      { id: 'EV-03', name: 'Login log extract', desc: 'Failed/successful logins 02:00–03:00' },
      { id: 'EV-04', name: 'File invoice_8841.pdf.exe (quarantined copy)', desc: 'SHA-256 recorded at seizure' },
      { id: 'EV-05', name: 'Chat export with “support” impersonator', desc: 'OTP request conversation' }
    ];
    var collected = {};
    root.innerHTML =
      '<div class="ws-panel"><h3>Artefact tray (fictional incident)</h3>' +
      items.map(function (it) {
        return '<div class="ws-row ws-evrow"><span><span class="ws-mono">' + it.id + '</span> — ' + UI.esc(it.name) + '</span>' +
          '<button type="button" class="ws-btn ws-ghost" data-collect="' + it.id + '">Collect & register</button></div>';
      }).join('') +
      '<h4 style="margin:1.2rem 0 0.4rem;">Evidence register</h4><table class="ws-table"><thead><tr><th>Evidence ID</th><th>Description</th><th>Collected (simulated)</th><th>Custody</th></tr></thead><tbody id="fo-reg"><tr><td colspan="4" class="ws-muted">Nothing registered yet.</td></tr></tbody></table></div>';
    root.querySelectorAll('[data-collect]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-collect');
        if (collected[id]) return;
        collected[id] = items.filter(function (x) { return x.id === id; })[0];
        b.disabled = true; b.textContent = 'Registered ✓';
        var tbody = root.querySelector('#fo-reg');
        if (tbody.querySelector('.ws-muted')) tbody.innerHTML = '';
        var tr = document.createElement('tr');
        tr.innerHTML = '<td class="ws-mono">' + id + '</td><td>' + UI.esc(collected[id].desc) + '</td><td>' + new Date().toLocaleTimeString() + '</td><td>Held by investigator (training)</td>';
        tbody.appendChild(tr);
        ctx.addEvidence({ title: id + ' collected', detail: collected[id].name });
      });
    });
    ctx.setValidator(function () {
      var n = Object.keys(collected).length;
      return n === items.length ? pass('<p>Full register built with IDs, descriptions and timestamps. Integrity comes from that unbroken, documented trail — a hash (next mission) proves content did not change along the way.</p>')
        : fail('<p>Registered ' + n + '/' + items.length + ' artefacts. Collect every item before submitting the register.</p>');
    });
  } };

  impl['fo-hash'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Hash a sample (or your own local file — it never leaves this page), then alter one character and hash again. Matching hashes = identical content; any change flips the fingerprint.');
    ctx.setHint('SHA-256 is one-way: you cannot reconstruct the file from the hash, but equal files always give equal hashes.');
    root.innerHTML =
      '<div class="ws-panel"><h3>SHA-256 fingerprinting (Web Crypto, local only)</h3>' +
      '<label class="ws-label">Sample text A <input class="ws-input ws-mono" id="fh-a" value="evidence-file-contents-v1" /></label>' +
      '<div class="ws-row"><button type="button" class="ws-btn ws-secondary" id="fh-hash-a">Hash A</button><span class="ws-mono" id="fh-out-a">—</span></div>' +
      '<label class="ws-label">Sample text B (try changing one character) <input class="ws-input ws-mono" id="fh-b" value="evidence-file-contents-v1" /></label>' +
      '<div class="ws-row"><button type="button" class="ws-btn ws-secondary" id="fh-hash-b">Hash B</button><span class="ws-mono" id="fh-out-b">—</span></div>' +
      '<p id="fh-verdict" aria-live="polite"></p>' +
      '<label class="ws-label">Or hash a local file you choose <input type="file" class="ws-input" id="fh-file" /></label>' +
      '<p class="ws-mono" id="fh-file-out"></p>' +
      UI.choiceGroup('fh-q', ['Same SHA-256 hash ⇒ files are identical (for practical purposes)', 'Different hashes can still mean identical files', 'Hashes can be reversed to recover the file'], 0, { legend: 'Hash fact check' }) + '</div>';
    function $(id) { return root.querySelector('#' + String(id).replace(/^#/, '')); }
    async function sha(text) {
      if (window.crypto && crypto.subtle) {
        var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      }
      /* Minimal synchronous SHA-256 fallback for non-secure contexts */
      var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
      var bytes = new TextEncoder().encode(text), l = bytes.length, words = [], i;
      for (i = 0; i < l; i++) words[i >> 2] |= bytes[i] << (24 - (i % 4) * 8);
      words[l >> 2] |= 0x80 << (24 - (l % 4) * 8);
      words[(((l + 8) >> 6) << 4) + 15] = l * 8;
      var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
      function r(n, s) { return (n >>> s) | (n << (32 - s)); }
      for (i = 0; i < words.length; i += 16) {
        var W = new Array(64), t;
        for (t = 0; t < 16; t++) W[t] = words[i + t] | 0;
        for (t = 16; t < 64; t++) W[t] = ((r(W[t-2],17)^r(W[t-2],19)^(W[t-2]>>>10)) + W[t-7] + (r(W[t-15],7)^r(W[t-15],18)^(W[t-15]>>>3)) + W[t-16]) | 0;
        var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
        for (t = 0; t < 64; t++) {
          var t1 = (h + (r(e,6)^r(e,11)^r(e,25)) + ((e&f)^((~e)&g)) + K[t] + W[t]) | 0;
          var t2 = ((r(a,2)^r(a,13)^r(a,22)) + ((a&b)^(a&c)^(b&c))) | 0;
          h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
        }
        H = [(H[0]+a)|0,(H[1]+b)|0,(H[2]+c)|0,(H[3]+d)|0,(H[4]+e)|0,(H[5]+f)|0,(H[6]+g)|0,(H[7]+h)|0];
      }
      return H.map(function (v) { return (v >>> 0).toString(16).padStart(8, '0'); }).join('');
    }
    var doneA = false, doneB = false, matchSeen = false, mismatchSeen = false;
    async function refreshVerdict() {
      if (doneA && doneB) {
        var a = $('#fh-out-a').textContent, b = $('#fh-out-b').textContent;
        if (a === b) matchSeen = true; else mismatchSeen = true;
        $('#fh-verdict').textContent = a === b ? '✓ Hashes MATCH — content is identical.' : '✗ Hashes DIFFER — content changed (even one character).';
      }
    }
    $('#fh-hash-a').addEventListener('click', async function () { $('#fh-out-a').textContent = await sha($('#fh-a').value); doneA = true; refreshVerdict(); });
    $('#fh-hash-b').addEventListener('click', async function () { $('#fh-out-b').textContent = await sha($('#fh-b').value); doneB = true; refreshVerdict(); });
    $('#fh-file').addEventListener('change', async function () {
      var f = $('#fh-file').files[0]; if (!f) return;
      var buf = await f.arrayBuffer();
      var digest = await crypto.subtle.digest('SHA-256', buf);
      var hex = Array.prototype.map.call(new Uint8Array(digest), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      $('#fh-file-out').textContent = f.name + ' · ' + f.size + ' bytes · SHA-256 ' + hex;
      ctx.addEvidence({ title: 'Local file hashed', detail: f.name + ' (' + f.size + ' bytes)' });
    });
    ctx.setValidator(function () {
      var q = UI.selectedValue(root, 'fh-q');
      if (doneA && doneB && matchSeen && mismatchSeen && q === 0) return pass('<p>You proved it both ways: identical inputs match, a single-character change produces a completely different fingerprint. That is how investigators detect tampering.</p>');
      var missing = [];
      if (!doneA || !doneB) missing.push('hash both samples');
      else if (!matchSeen) missing.push('leave B identical once and hash to see a MATCH');
      else if (!mismatchSeen) missing.push('change one character in B and hash again to see a DIFFER');
      if (q !== 0) missing.push('answer the fact check');
      return fail('<p>Still to demonstrate: ' + missing.join('; ') + '.</p>');
    });
  } };

  impl['fo-meta'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Inspect three fictional files’ metadata. Tick the fields that <strong>reveal sensitive or identifying information</strong>.');
    ctx.setHint('GPS coordinates, author names, device models and software paths are classic leaks. File size alone is not sensitive.');
    var files = [
      { name: 'holiday-photo.jpg', rows: [['Camera', 'PixelPhone 8'], ['GPS coordinates', '48.8566, 2.3522 (home street)'], ['Taken', '14 Jul 2024, 18:02'], ['Software', 'PhotoEditor 5.1'], ['File size', '4.2 MB']] },
      { name: 'essay-final.docx', rows: [['Author', 'A. Morgan (student ID in properties)'], ['Last saved by', 'a.morgan@university.edu'], ['Created', '03 Sep 2024'], ['Template path', 'C:\\Users\\amorgan\\Documents…'], ['Words', '2,431']] },
      { name: 'invoice.pdf', rows: [['Producer', 'BrowserPrint 2.0'], ['Creation date', '01 Sep 2024'], ['Title metadata', 'Untitled'], ['Encrypted', 'No'], ['Pages', '2']] }
    ];
    var items = [
      { label: 'EXIF GPS coordinates pinpointing a home street', bad: true },
      { label: 'Camera/device model in EXIF', bad: true },
      { label: 'Document author name + student email in properties', bad: true },
      { label: 'Local file path in template metadata (C:\\Users\\…)', bad: true },
      { label: 'Creation timestamps', bad: false },
      { label: 'File size / page count', bad: false },
      { label: 'Software version strings', bad: false }
    ];
    root.innerHTML = '<div class="ws-grid2">' + files.map(function (f) {
      return '<div class="ws-panel"><h3 class="ws-mono">' + UI.esc(f.name) + '</h3>' + UI.fieldsTable(f.rows) + '</div>';
    }).join('') + '</div><div class="ws-panel"><h3>Fields that leak identifying information</h3>' + UI.indicatorList('meta', items) + '</div>';
    ctx.setValidator(function () {
      var r = UI.checklistResult(root, 'meta', items);
      return r.perfect ? pass('<p>Location, identity and local paths are exactly what metadata leaks. Scrub EXIF/properties before sharing photos and documents publicly.</p>')
        : fail('<p>Found ' + r.hits + '/' + r.totalBad + (r.falseAlarms ? ' with false alarms — sizes and dates alone are not identifying' : '') + '. Re-read the EXIF and document-properties values.</p>');
    });
  } };

  impl['fo-logs'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Search and filter the login log, then identify the intrusion pattern below. Use the search box — analysts live in filters.');
    ctx.setHint('Filter “fail” then look at 02:00–03:00 from one foreign IP, ending in a success. That arc is the story.');
    var rows = [
      ['08:45', '203.0.113.10', 'a.morgan', 'success', 'Campus Wi-Fi'], ['09:12', '203.0.113.10', 'a.morgan', 'success', 'Campus Wi-Fi'],
      ['09:40', '203.0.113.10', 'a.morgan', 'success', 'Campus Wi-Fi'], ['10:05', '203.0.113.10', 'j.patel', 'success', 'Campus Wi-Fi'],
      ['10:07', '203.0.113.10', 'j.patel', 'fail', 'Campus Wi-Fi'], ['10:08', '203.0.113.10', 'j.patel', 'success', 'Campus Wi-Fi'],
      ['11:20', '203.0.113.18', 's.kim', 'success', 'Lab PC-04'], ['13:44', '203.0.113.22', 'a.morgan', 'success', 'Library PC'],
      ['14:15', '203.0.113.14', 'm.chen', 'success', 'Campus Wi-Fi'], ['16:50', '203.0.113.10', 'a.morgan', 'success', 'Campus Wi-Fi'],
      ['18:20', '203.0.113.10', 'a.morgan', 'success', 'Campus Wi-Fi'], ['21:05', '203.0.113.30', 'r.singh', 'success', 'Home VPN'],
      ['02:11', '185.220.99.4', 'a.morgan', 'fail', 'Unknown device'], ['02:13', '185.220.99.4', 'a.morgan', 'fail', 'Unknown device'],
      ['02:16', '185.220.99.4', 'a.morgan', 'fail', 'Unknown device'], ['02:19', '185.220.99.4', 'a.morgan', 'fail', 'Unknown device'],
      ['02:23', '185.220.99.4', 'a.morgan', 'success', 'Unknown device'], ['02:31', '185.220.99.4', 'a.morgan', 'password-change', 'Unknown device'],
      ['07:55', '203.0.113.10', 'a.morgan', 'fail', 'Campus Wi-Fi'], ['08:02', '203.0.113.18', 's.kim', 'success', 'Lab PC-04']
    ];
    root.innerHTML =
      '<div class="ws-panel"><h3>Authentication log (fictional)</h3>' +
      '<div class="ws-row"><input class="ws-input" id="lg-q" type="search" placeholder="Search IP, user, device…" aria-label="Search logs" />' +
      '<select class="ws-input" id="lg-filter" aria-label="Filter by result"><option value="">All results</option><option value="fail">Failures only</option><option value="success">Success only</option><option value="password-change">Password changes</option></select></div>' +
      '<table class="ws-table" id="lg-table"><thead><tr><th>Time</th><th>IP</th><th>User</th><th>Result</th><th>Device</th></tr></thead><tbody>' +
      rows.map(function (r, i) { return '<tr data-row="' + i + '"><td>' + r[0] + '</td><td class="ws-mono">' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + r[4] + '</td></tr>'; }).join('') +
      '</tbody></table><p class="ws-muted" id="lg-count"></p>' +
      UI.choiceGroup('lg-pattern', [
        'Normal use all day — nothing to see',
        'Repeated failures (02:11–02:19) from one unknown IP/device, then a success and password change at 02:23–02:31',
        'A single failed login at 10:07'
      ], 1, { legend: 'Intrusion pattern' }) + '</div>';
    function $(id) { return root.querySelector('#' + String(id).replace(/^#/, '')); }
    function apply() {
      var q = ($('#lg-q').value || '').toLowerCase();
      var f = $('#lg-filter').value;
      var shown = 0;
      rows.forEach(function (r, i) {
        var hay = r.join(' ').toLowerCase();
        var show = (!q || hay.indexOf(q) !== -1) && (!f || r[3] === f);
        var tr = root.querySelector('[data-row="' + i + '"]');
        if (tr) tr.style.display = show ? '' : 'none';
        if (show) shown++;
      });
      $('#lg-count').textContent = 'Showing ' + shown + ' of ' + rows.length + ' events.';
    }
    $('#lg-q').addEventListener('input', apply);
    $('#lg-filter').addEventListener('change', apply);
    apply();
    ctx.setValidator(function () {
      var v = UI.selectedValue(root, 'lg-pattern');
      if (v === 1) { ctx.addEvidence({ title: 'Intrusion pattern in logs', detail: '185.220.99.4 · 02:11–02:31 · fail×4 → success → password-change' }); }
      return v === 1 ? pass('<p>Found it: four failures, one success, then a password change — all from an unknown device at 02:23. Filtering did the heavy lifting.</p>')
        : fail('<p>Not the pattern. Filter failures from 185.220.99.4 and watch what happens next.</p>');
    });
  } };

  impl['fo-network'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Inspect the fictional packet summaries. Filter by protocol, then identify the suspicious flow.');
    ctx.setHint('A trickle of identical small packets to one external IP for an hour is uploading, not browsing. Watch destination and timing.');
    var pkts = [
      ['09:02', '203.0.113.10', '93.184.216.34', '443', 'TCP', '1,204 B', 'HTTPS to university portal'],
      ['09:03', '203.0.113.10', '203.0.113.53', '53', 'UDP', '84 B', 'DNS query'],
      ['02:05', '203.0.113.10', '185.220.99.4', '8443', 'TCP', '512 B', 'TLS-like session opens'],
      ['02:06', '203.0.113.10', '185.220.99.4', '8443', 'TCP', '512 B', 'same size, same flow'],
      ['02:20', '203.0.113.10', '185.220.99.4', '8443', 'TCP', '512 B', 'same size, same flow'],
      ['02:47', '203.0.113.10', '185.220.99.4', '8443', 'TCP', '512 B', 'same size, same flow'],
      ['11:15', '203.0.113.10', '172.217.14.206', '443', 'TCP', '3,900 B', 'HTTPS to mail provider']
    ];
    root.innerHTML =
      '<div class="ws-panel"><h3>Packet summaries (fictional)</h3>' +
      '<div class="ws-row"><label>Protocol filter <select class="ws-input" id="pkf"><option value="">All</option><option>TCP</option><option>UDP</option></select></label></div>' +
      '<table class="ws-table" id="pkt-table"><thead><tr><th>Time</th><th>Source</th><th>Destination</th><th>DPort</th><th>Proto</th><th>Size</th><th>Note</th></tr></thead><tbody>' +
      pkts.map(function (p, i) { return '<tr data-p="' + i + '">' + p.map(function (c, j) { return '<td' + (j === 1 || j === 2 ? ' class="ws-mono"' : '') + '>' + UI.esc(String(c)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table>' +
      UI.choiceGroup('pk-pattern', [
        'Ordinary browsing all day',
        'Steady 512-byte uploads to 185.220.99.4:8443 from 02:05 onwards — likely exfiltration over a covert channel',
        'One DNS query looks suspicious'
      ], 1, { legend: 'Suspicious flow' }) + '</div>';
    root.querySelector('#pkf').addEventListener('change', function () {
      var v = this.value;
      pkts.forEach(function (p, i) {
        var tr = root.querySelector('[data-p="' + i + '"]');
        if (tr) tr.style.display = (!v || p[4] === v) ? '' : 'none';
      });
    });
    ctx.setValidator(function () {
      var v = UI.selectedValue(root, 'pk-pattern');
      return v === 1 ? pass('<p>Right call: metronomic 512-byte uploads to an unusual port at 2 a.m. is a textbook covert channel pattern. Timing + destination + uniformity told the story.</p>')
        : fail('<p>Look again at the 02:05–02:47 rows: same destination, same port, same size, regular intervals.</p>');
    });
  } };

  impl['fo-incident'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Work the fictional incident in order. For each stage pick the correct first action — sequence matters, and containment before evidence collection can destroy your proof.');
    ctx.setHint('Identify → collect evidence → assess severity → contain → recover → report. Containing first feels decisive but spoliates evidence.');
    var stages = [
      { stage: '1 · Identification', q: 'Alerts show a password-change at 02:31 from an unknown device. First move?', opts: ['Ignore it — probably the user', 'Confirm the alert is real and scope which account/device is involved'], correct: 1 },
      { stage: '2 · Evidence collection', q: 'Before touching the account, you should…', opts: ['Snapshot logs and preserve the device state for analysis', 'Immediately wipe the device to be safe'], correct: 0 },
      { stage: '3 · Severity assessment', q: 'One student account, no other systems touched. Severity?', opts: ['Critical — shut down the whole university', 'Moderate — single account, contained scope, escalate per policy'], correct: 1 },
      { stage: '4 · Containment', q: 'Contain by…', opts: ['Revoking sessions and forcing a password reset + MFA enrolment', 'Waiting a week to see if it happens again'], correct: 0 },
      { stage: '5 · Recovery', q: 'Recovery means…', opts: ['Hand the account back with the old password', 'Verified reset, review activity, confirm no persistence remains'], correct: 1 },
      { stage: '6 · Reporting', q: 'Lessons-learned report should…', opts: ['Blame the user and close the ticket', 'Document timeline, evidence, decisions and preventive fixes'], correct: 1 }
    ];
    root.innerHTML = stages.map(function (s, i) {
      return '<div class="ws-panel"><h3>' + UI.esc(s.stage) + '</h3>' + UI.choiceGroup('inc' + i, s.opts, s.correct, { legend: s.q }) + '</div>';
    }).join('');
    ctx.setValidator(function () {
      var ok = true, missed = [];
      stages.forEach(function (s, i) { if (UI.selectedValue(root, 'inc' + i) !== s.correct) { ok = false; missed.push(s.stage); } });
      return ok ? pass('<p>Textbook response sequence. Preserve first, contain second, recover cleanly, then report so the next team learns.</p>')
        : fail('<p>Review the stage order — missed on: ' + missed.join(', ') + '. Evidence before containment; verification before recovery.</p>');
    });
  } };

  /* ================= NETWORK DEFENSE ================= */

  impl['ne-firewall'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Add rules (lower priority number = checked first in this simulator), then run the traffic tester. Block the attacker flows, allow the legitimate ones.');
    ctx.setHint('Deny 185.220.99.4 entirely at top priority, deny inbound RDP from the internet, allow HTTPS/DNS out. Order matters: specific denies before broad allows.');
    var rules = [];
    var nextRuleId = 1;
    var traffic = [
      { name: 'Student → university portal (HTTPS)', src: '203.0.113.10', port: '443', proto: 'TCP', expect: 'allow' },
      { name: 'Student → DNS resolver', src: '203.0.113.10', port: '53', proto: 'UDP', expect: 'allow' },
      { name: 'Attacker exfiltration upload', src: '185.220.99.4', port: '8443', proto: 'TCP', expect: 'deny' },
      { name: 'Internet → RDP on office PC', src: '198.51.100.77', port: '3389', proto: 'TCP', expect: 'deny' }
    ];
    root.innerHTML =
      '<div class="ws-panel"><h3>Target network policy</h3>' +
      '<table class="ws-table"><thead><tr><th>Flow</th><th>Source IP</th><th>Dest port</th><th>Proto</th><th>Required</th></tr></thead><tbody>' +
      traffic.map(function (p) {
        return '<tr><td>' + UI.esc(p.name) + '</td><td class="ws-mono">' + p.src + '</td><td class="ws-mono">' + p.port + '</td><td>' + p.proto + '</td><td><strong>' + p.expect.toUpperCase() + '</strong></td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<div class="ws-panel"><h3>Rule builder</h3>' +
      '<div class="ws-row ws-wrap">' +
      '<label>Source IP <input class="ws-input ws-mono" id="fw-src" placeholder="203.0.113.10 or ANY" /></label>' +
      '<label>Dest port <input class="ws-input" id="fw-port" placeholder="443 / 53 / 3389 / ANY" /></label>' +
      '<label>Protocol <select class="ws-input" id="fw-proto"><option>TCP</option><option>UDP</option><option>ANY</option></select></label>' +
      '<label>Action <select class="ws-input" id="fw-act"><option value="allow">ALLOW</option><option value="deny">DENY</option></select></label>' +
      '<label>Priority <input class="ws-input" id="fw-pri" type="number" value="10" min="1" max="999" /></label>' +
      '<button type="button" class="ws-btn ws-primary" id="fw-add">Add rule</button></div>' +
      '<ul class="ws-rules" id="fw-list"><li class="ws-muted">No rules yet — implicit deny-all at the end.</li></ul>' +
      '<div class="ws-row"><button type="button" class="ws-btn ws-secondary" id="fw-test">Run traffic tester</button></div>' +
      '<pre class="ws-log" id="fw-out" aria-live="polite">Tester output will appear here…</pre></div>';
    function $(id) { return root.querySelector('#' + String(id).replace(/^#/, '')); }
    function paint() {
      var list = $('#fw-list');
      var sorted = rules.slice().sort(function (a, b) { return a.pri - b.pri; });
      list.innerHTML = sorted.length ? sorted.map(function (r) {
        return '<li><span class="ws-mono">#' + r.pri + ' ' + r.act.toUpperCase() + ' src=' + UI.esc(r.src) + ' dport=' + UI.esc(r.port) + ' proto=' + UI.esc(r.proto) + '</span> <button type="button" class="ws-btn ws-ghost" data-rm="' + r.id + '">Remove</button></li>';
      }).join('') : '<li class="ws-muted">No rules yet — implicit deny-all at the end.</li>';
      list.querySelectorAll('[data-rm]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = parseInt(b.getAttribute('data-rm'), 10);
          rules = rules.filter(function (r) { return r.id !== id; });
          paint();
        });
      });
    }
    $('#fw-add').addEventListener('click', function () {
      var src = $('#fw-src').value.trim() || 'ANY';
      var port = $('#fw-port').value.trim() || 'ANY';
      rules.push({ id: nextRuleId++, src: src, port: port, proto: $('#fw-proto').value, act: $('#fw-act').value, pri: parseInt($('#fw-pri').value, 10) || 10 });
      ctx.addEvidence({ title: 'Firewall rule added', detail: $('#fw-act').value.toUpperCase() + ' src=' + src + ' dport=' + port });
      paint();
    });
    function verdict(pkt) {
      var sorted = rules.slice().sort(function (a, b) { return a.pri - b.pri; });
      for (var i = 0; i < sorted.length; i++) {
        var r = sorted[i];
        var srcOk = r.src === 'ANY' || r.src === pkt.src;
        var portOk = r.port === 'ANY' || r.port === pkt.port;
        var protoOk = r.proto === 'ANY' || r.proto === pkt.proto;
        if (srcOk && portOk && protoOk) return r.act;
      }
      return 'deny';
    }
    function runTester() {
      var lines = [], ok = true;
      traffic.forEach(function (p) {
        var v = verdict(p);
        var good = v === p.expect;
        if (!good) ok = false;
        lines.push((good ? '✓' : '✗') + ' ' + p.name + ' → ' + v.toUpperCase() + ' (expected ' + p.expect.toUpperCase() + ')');
      });
      $('#fw-out').textContent = lines.join('\n');
      return ok;
    }
    $('#fw-test').addEventListener('click', function () { runTester(); ctx.addEvidence({ title: 'Traffic tester run', detail: rules.length + ' rule(s) active' }); });
    paint();
    ctx.setValidator(function () {
      var ok = runTester();
      return ok ? pass('<p>Rule set verified: legitimate HTTPS/DNS flows pass, exfiltration and inbound RDP are denied. Specific high-priority denies before broad allows is the pattern that works.</p>')
        : fail('<p>The tester shows mismatches above. Tighten denies for the attacker source and inbound port 3389, and allow 443/53 outbound.</p>');
    });
  } };

  impl['ne-ports'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Match each service to its well-known port, then flag which exposures are risky to leave open to the internet.');
    ctx.setHint('SSH is 22, DNS 53, HTTPS 443, RDP 3389. FTP still uses 20/21. MySQL hides on 3306 — databases should never face the internet.');
    var services = [
      ['FTP (active/passive data+control)', '20/21'],
      ['SSH secure shell', '22'],
      ['SMTP mail relay', '25'],
      ['DNS name lookups', '53'],
      ['HTTP web', '80'],
      ['HTTPS secure web', '443'],
      ['MySQL database', '3306'],
      ['RDP remote desktop', '3389']
    ];
    var portChoices = ['20/21', '22', '25', '53', '80', '443', '3306', '3389'];
    var risky = { '3389': true, '3306': true, '20/21': true };
    root.innerHTML = '<div class="ws-panel"><div class="ws-table-scroll"><table class="ws-table"><thead><tr><th>Service</th><th>Well-known port</th><th>Risky internet exposure?</th></tr></thead><tbody>' +
      services.map(function (s, i) {
        return '<tr><td><strong>' + UI.esc(s[0]) + '</strong></td>' +
          '<td><select class="ws-input" name="port' + i + '" aria-label="Port for ' + UI.esc(s[0]) + '"><option value="">Select port…</option>' +
          portChoices.map(function (p) { return '<option value="' + p + '">' + p + '</option>'; }).join('') +
          '</select></td>' +
          '<td><label class="ws-option"><input type="checkbox" name="risk' + i + '" value="1" /> <span>Risky if exposed</span></label></td></tr>';
      }).join('') +
      '</tbody></table></div></div>';
    ctx.setValidator(function () {
      var portOk = true;
      services.forEach(function (s, i) {
        var sel = root.querySelector('select[name="port' + i + '"]');
        if (!sel || sel.value !== s[1]) portOk = false;
      });
      var riskOk = true;
      services.forEach(function (s, i) {
        var ticked = !!root.querySelector('input[name="risk' + i + '"]:checked');
        var should = !!risky[s[1]];
        if (ticked !== should) riskOk = false;
      });
      if (portOk && riskOk) return pass('<p>Ports matched and exposures judged: databases (3306), remote desktop (3389) and legacy plaintext FTP (21) should never face the internet without strict controls.</p>');
      return fail('<p>' + (!portOk ? 'Some port matches are wrong or unselected — check the hint list order. ' : '') + (!riskOk ? 'Exposure flags are off: think databases, remote desktop and plaintext FTP. ' : '') + '</p>');
    });
  } };

  impl['ne-scan'] = { mount: function (root, ctx) {
    setInstr(ctx, 'This is an <strong>offline fictional topology</strong> — nothing was scanned. Inspect each device and tick the genuine weaknesses.');
    ctx.setHint('Internal-only services in the DMZ, a database reachable from the internet, and an unpatched server are the findings. A printer is not a crisis.');
    var devices = [
      { name: 'WEB-01 (203.0.113.20)', rows: [['Services', '80/http, 443/https'], ['Status', 'Patched, WAF enabled']] },
      { name: 'DB-01 (203.0.113.21)', rows: [['Services', '3306/MySQL reachable from internet'], ['Status', 'No firewall rule limiting sources']] },
      { name: 'FILE-01 (internal)', rows: [['Services', '445/SMB internal only'], ['Status', 'Segmented correctly']] },
      { name: 'LEGACY-01 (203.0.113.22)', rows: [['Services', '21/FTP plaintext, 23/Telnet'], ['Status', 'Unpatched for 14 months']] },
      { name: 'PRINTER-02 (internal)', rows: [['Services', '9100 print'], ['Status', 'Unused default password (internal)']] }
    ];
    var items = [
      { label: 'DB-01 MySQL (3306) exposed to the internet with no source restriction', bad: true },
      { label: 'LEGACY-01 running plaintext FTP/Telnet and unpatched for 14 months', bad: true },
      { label: 'WEB-01 serving HTTPS with a WAF', bad: false },
      { label: 'FILE-01 SMB correctly internal-only', bad: false },
      { label: 'Printer default password on the internal network', bad: true },
      { label: 'Devices have IP addresses', bad: false }
    ];
    root.innerHTML = '<div class="ws-grid2">' + devices.map(function (d) {
      return '<div class="ws-panel"><h3 class="ws-mono">' + UI.esc(d.name) + '</h3>' + UI.fieldsTable(d.rows) + '</div>';
    }).join('') + '</div><div class="ws-panel"><h3>Weaknesses found</h3>' + UI.indicatorList('scan', items) + '</div>';
    ctx.setValidator(function () {
      var r = UI.checklistResult(root, 'scan', items);
      return r.perfect ? pass('<p>Real findings, correctly scoped: internet-facing database and legacy plaintext services are the emergencies; the printer password is a quick internal fix. Everything else was healthy.</p>')
        : fail('<p>Findings: ' + r.hits + '/' + r.totalBad + (r.falseAlarms ? ' with false alarms — healthy segmented services are not weaknesses' : '') + '. Re-read each device card.</p>');
    });
  } };

  impl['ne-packets'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Filter the fictional packet records and classify the highlighted flow. DNS tunnels hide in long subdomains — measure before you accuse.');
    ctx.setHint('The 02:00 flow asks for very long, random-looking DNS names every few seconds. Browsing does not look like that.');
    var pkts = [
      ['09:01', '203.0.113.10', '203.0.113.53', '53', 'UDP', 'DNS A mail.university.edu'],
      ['09:02', '203.0.113.10', '93.184.216.34', '443', 'TCP', 'GET /courses HTTP/1.1'],
      ['02:00', '203.0.113.10', '203.0.113.53', '53', 'UDP', 'DNS TXT aGVsbG8gd29ybGQtdGhpcyBpcyB…(long encoded labels)'],
      ['02:01', '203.0.113.10', '203.0.113.53', '53', 'UDP', 'DNS TXT bGV2ZWxseS1…(long encoded labels)'],
      ['02:03', '203.0.113.10', '203.0.113.53', '53', 'UDP', 'DNS TXT …(another long encoded label set)'],
      ['10:20', '203.0.113.10', '172.217.14.206', '443', 'TCP', 'GET / HTTP/1.1']
    ];
    root.innerHTML =
      '<div class="ws-panel"><h3>Packet records (fictional)</h3>' +
      '<div class="ws-row"><input class="ws-input" id="np-q" type="search" placeholder="Search IP, port, payload…" aria-label="Filter packets" />' +
      '<select class="ws-input" id="np-proto" aria-label="Filter by protocol"><option value="">All protocols</option><option>TCP</option><option>UDP</option></select></div>' +
      '<div class="ws-table-scroll"><table class="ws-table"><thead><tr><th>Time</th><th>Source</th><th>Destination</th><th>DPort</th><th>Proto</th><th>Payload hint</th></tr></thead><tbody>' +
      pkts.map(function (p, i) { return '<tr data-np="' + i + '">' + p.map(function (c, j) { return '<td' + (j === 1 || j === 2 ? ' class="ws-mono"' : '') + '>' + UI.esc(String(c)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="ws-muted" id="np-count"></p>' +
      UI.choiceGroup('pkt2', [
        'Normal DNS + web browsing',
        'DNS tunnelling: data encoded in long TXT queries to one resolver at 02:00–02:03',
        'A port scan is underway'
      ], 1, { legend: 'Classification' }) + '</div>';
    function applyNpFilter() {
      var q = (root.querySelector('#np-q').value || '').toLowerCase();
      var pr = root.querySelector('#np-proto').value;
      var shown = 0;
      pkts.forEach(function (p, i) {
        var show = (!q || p.join(' ').toLowerCase().indexOf(q) !== -1) && (!pr || p[4] === pr);
        var tr = root.querySelector('[data-np="' + i + '"]');
        if (tr) tr.style.display = show ? '' : 'none';
        if (show) shown++;
      });
      root.querySelector('#np-count').textContent = 'Showing ' + shown + ' of ' + pkts.length + ' packets.';
    }
    root.querySelector('#np-q').addEventListener('input', applyNpFilter);
    root.querySelector('#np-proto').addEventListener('change', applyNpFilter);
    applyNpFilter();
    ctx.setValidator(function () {
      var v = UI.selectedValue(root, 'pkt2');
      return v === 1 ? pass('<p>DNS tunnelling identified: long encoded TXT labels at machine-like regularity. Blocking the strings would be whack-a-mole — the host needs investigation.</p>')
        : fail('<p>Compare the 09:01 DNS query with the 02:00 ones: length, encoding and repetition tell the story.</p>');
    });
  } };

  impl['ne-wifi'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Configure the fictional access point securely, then submit. Legacy encryption and shared guest access are the usual traps.');
    ctx.setHint('WPA3 (or WPA2-AES) with a long unique passphrase, SSID broadcast is optional, and guests belong on an isolated network.');
    root.innerHTML =
      '<div class="ws-panel"><h3>Wireless settings — fictional AP</h3>' +
      '<label class="ws-label">SSID <input class="ws-input" id="wf-ssid" value="HomeWiFi" /></label>' +
      UI.choiceGroup('wf-auth', ['WEP (legacy)', 'WPA2-AES', 'WPA3'], 2, { legend: 'Authentication / encryption' }) +
      '<label class="ws-label">Passphrase <input class="ws-input ws-mono" id="wf-pass" type="text" data-expected="Xk9#mQ2$vL8!pR4zw" placeholder="Long unique passphrase (fictional)" /></label>' +
      UI.toggleRow('wf-guest', 'Guest network isolated from LAN', 'Visitors get internet only', false) +
      UI.toggleRow('wf-broadcast', 'Broadcast SSID name', 'A hidden SSID is not security either way', true) +
      '<p class="ws-muted">Router admin password stays unchanged in this exercise — in real life, change the factory default too.</p></div>';
    ctx.setValidator(function () {
      var auth = UI.selectedValue(root, 'wf-auth');
      var pw = (root.querySelector('#wf-pass').value || '');
      var strong = pw.length >= 12;
      var guest = UI.toggleState(root, 'wf-guest');
      if (auth === 2 && strong && guest) return pass('<p>Secure profile: WPA3, a long passphrase and an isolated guest network. WEP would have fallen in minutes; WPA2-AES would also have passed as a fallback in older homes.</p>');
      var missing = [];
      if (auth !== 2) missing.push('choose WPA3 (WPA2-AES is the acceptable fallback on old hardware)');
      if (!strong) missing.push('use a 12+ character passphrase');
      if (!guest) missing.push('enable the isolated guest network');
      return fail('<p>Fix: ' + missing.join('; ') + '.</p>');
    });
  } };

  impl['ne-ids'] = { mount: function (root, ctx) {
    setInstr(ctx, 'Triage each fictional IDS alert: choose severity and the right first action.');
    ctx.setHint('Successful credential theft outranks noisy scans. “Monitor” is for low-severity unknowns; confirmed compromise gets containment now.');
    var alerts = [
      { title: 'ALERT-1 · Port scan sweep', desc: 'One external host probed 40 ports in 2 minutes. No successful connections.', why: 'Noisy scanning without entry is low severity; watch for follow-up.' },
      { title: 'ALERT-2 · Impossible travel + success', desc: 'Student account logged in from campus, then another country 20 minutes later. Password then changed.', why: 'Confirmed account compromise pattern: High severity, contain now (revoke sessions, reset, MFA).' },
      { title: 'ALERT-3 · DNS tunnelling pattern', desc: 'Long encoded TXT queries every few seconds from one workstation (see Packet Analysis).', why: 'Active covert channel = high severity and immediate isolation.' }
    ];
    var fullOpts = [
      ['Low — log and monitor', 'High — shut down the network', 'Ignore completely'],
      ['Medium — email the user next week', 'High — revoke sessions, force reset + MFA, investigate', 'Low — impossible travel is always innocent'],
      ['Low — probably normal DNS', 'High — isolate the host and investigate', 'Medium — block the resolver for everyone']
    ];
    var sevCorrect = [0, 1, 1];
    var actCorrect = [0, 1, 1];
    root.innerHTML = alerts.map(function (a, i) {
      return '<div class="ws-panel"><h3>' + UI.esc(a.title) + '</h3><p>' + UI.esc(a.desc) + '</p>' +
        UI.choiceGroup('ids-sev' + i, ['Low', 'Medium', 'High'], sevCorrect[i], { legend: 'Severity' }) +
        UI.choiceGroup('ids-act' + i, fullOpts[i], actCorrect[i], { legend: 'First action' }) + '</div>';
    }).join('');
    ctx.setValidator(function () {
      var ok = true, notes = [];
      alerts.forEach(function (a, i) {
        if (UI.selectedValue(root, 'ids-sev' + i) === sevCorrect[i] && UI.selectedValue(root, 'ids-act' + i) === actCorrect[i]) notes.push('<li><strong>' + UI.esc(a.title) + ':</strong> correct — ' + UI.esc(a.why) + '</li>');
        else { ok = false; notes.push('<li><strong>' + UI.esc(a.title) + ':</strong> ' + UI.esc(a.why) + '</li>'); }
      });
      return ok ? pass('<ul>' + notes.join('') + '</ul><p>Good triage matches severity to evidence: scans are noise until they succeed; successful compromise is containment-first.</p>') : fail('<ul>' + notes.join('') + '</ul>');
    });
  } };
})();
