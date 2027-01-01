(() => {
  'use strict';

  const scene = document.querySelector('#scene');
  // Each header step has its own entry point, independent of the current dialogue.
  const stages = [
    { title: 'Introduction', start: intro },
    { title: 'Password', start: password, award: 'password' },
    { title: 'Two-step verification', start: verification, award: 'verification' },
    { title: 'New email', start: inbox },
    { title: 'Investigation', start: inspect, award: 'report' },
    { title: 'Scene 9 · WhatsApp', start: moneyRequest, award: 'whatsapp' },
    { title: 'Scene 10 · Video call', start: videoStory, award: 'decline' },
    { title: 'Scene 11 · Online blackmail', start: () => videoStory('threat'), award: 'safety' },
    { title: 'Scene 12 · Digital arrest', start: digitalArrest, award: 'arrest' },
    { title: 'Scene 13 · Wedding cards', start: weddingCards, award: 'wedding' },
    { title: 'Scene 14 · KYC message', start: kycMessage, award: 'kyc' },
    { title: 'Scene 15 · Courier call', start: courierCall, award: 'courier' },
    { title: 'Scene 16 · Fake traffic fine', start: trafficFine, award: 'challan' }
  ];
  const nextScene = document.querySelector('#next-scene');
  const skipped = new Set();
  document.querySelector('.track').innerHTML = '<i></i>'.repeat(stages.length);
  // Award each safe outcome once. Longer checks and multi-step decisions earn more.
  const awards = {
    password: 20, verification: 10, report: 30, whatsapp: 35,
    decline: 10, inspectedDecline: 5, safety: 35, arrest: 30, wedding: 25, kyc: 25, courier: 25,
    challan: 35
  };
  const maximum = Object.values(awards).reduce((sum, points) => sum + points, 0);
  document.querySelector('#maximum').textContent = maximum;
  const earned = new Set();
  let triedPrizeLink = false;
  let triedPayment = false;

  function markUnsafeChoice(button) {
    button.disabled = true;
    button.classList.add('unsafe-choice');
    button.prepend('✗ ');
  }
  const pointsCheer = new Audio('../assets/points-cheer.mp3');
  let displayedScore = 0;
  const score = () => [...earned].reduce((sum, key) => sum + awards[key], 0);
  const pointsFor = key => earned.has(key) ? awards[key] : 0;
  const callPoints = () => pointsFor('decline') + pointsFor('inspectedDecline');
  const icon = name => `<svg class="icon" viewBox="0 0 80 80" aria-hidden="true"><use href="#${name}"/></svg>`;
  const next = `<button class="next" type="button">Continue
    <svg viewBox="0 0 32 22" aria-hidden="true"><path d="M2 11Q15 10 30 11M20 2L30 11 20 20"/></svg>
    </button>`;
  const find = selector => scene.querySelector(selector);
  const gameEmail = 'stick••••@gmail.com';

  function t(key, ...values) {
    const text = document.documentElement.lang === 'ml' ? stickmanMalayalam[key] ?? key : key;
    return values.length ? text.replace(/\{(\d+)\}/g, (_, i) => values[i]) : text;
  }

  // Translate the game's static template text before display. Leave input values,
  // element IDs and events alone. Variable messages use t() when they are built.
  function translateTemplate(root) {
    if (document.documentElement.lang !== 'ml') return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const key = node.data.trim();
      if (key && Object.hasOwn(stickmanMalayalam, key)) {
        node.data = node.data.replace(key, () => t(key));
      }
    }
    for (const attr of ['aria-label', 'placeholder']) {
      root.querySelectorAll(`[${attr}]`).forEach(el => el.setAttribute(attr, t(el.getAttribute(attr))));
    }
  }

  function setLanguage(language) {
    document.documentElement.lang = language;
    document.title = t('Stickman Adventure') + ' | CyberDome';
    document.querySelector('main').setAttribute('aria-label', t('Stickman Adventure'));
    document.querySelector('#lab-label').textContent = t('Simulation Lab');
    document.querySelector('#score-label').textContent = t('Score');
  }

  function updateNavigation(stage, finished) {
    nextScene.hidden = !stage || finished;
    nextScene.onclick = null;
    if (nextScene.hidden) return;

    const current = stages[stage - 1];
    const following = stages[stage];
    nextScene.querySelector('span').textContent = t(following ? 'Next' : 'Results');
    nextScene.title = following ? t('Next scene') + ' · ' + t(following.title) : t('See my score');
    nextScene.setAttribute('aria-label', nextScene.title);
    nextScene.onclick = () => {
      if (current.award && !earned.has(current.award)) skipped.add(current.award);
      if (following) following.start();
      else results();
    };
  }

  function clearPassword() {
    const field = find('#password');
    if (field) {
      field.value = '';
      field.type = 'password';
    }
  }
  window.addEventListener('pagehide', clearPassword);
  window.addEventListener('pageshow', event => {
    if (event.persisted && find('#password')) password();
  });

  function bubble(line) {
    return `<div class="bubble">${document.querySelector('#cloud').innerHTML}<div>${t(line)}</div></div>`;
  }

  // Only authored markup enters the scene. The practice password stays in the input.
  function show(stage, layout, pose, line, { screen = '', note = '', after, extra = '' } = {}) {
    clearPassword();
    const total = score();
    if (total > displayedScore) {
      pointsCheer.currentTime = 0;
      pointsCheer.play().catch(() => {});
    }
    displayedScore = total;
    document.querySelector('#score').textContent = total;
    updateNavigation(stage, layout === 'results');
    const title = stage ? t(stages[stage - 1].title) : '';
    document.querySelector('#stage').textContent = layout === 'results'
      ? t(skipped.size ? 'Practice score' : 'Adventure complete') : !stage || stage >= 6 ? title
        : t('Stage {0} of {1} · {2}', stage, stages.length, title);
    document.querySelectorAll('.track i').forEach((bar, i) => {
      bar.className = i < stage ? 'filled' : '';
    });
    scene.className = layout;
    scene.innerHTML = `
      ${screen ? `<section class="phone" aria-label="Game phone">
        <div class="screen">${screen}</div></section>` : ''}
      <div class="player ${pose}">
        <div class="speech" aria-live="polite">${bubble(line)}${extra}</div>
        ${document.querySelector('#actor').innerHTML}
        ${after ? next : ''}
      </div>
      ${note ? `<section class="paper">${note}</section>` : ''}`;
    translateTemplate(scene);
    if (after) find('.next').addEventListener('click', after);
    scene.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function react(pose, message) {
    find('.player').className = 'player ' + pose;
    find('.speech').innerHTML = bubble(message);
  }

  function clueItem(title, index, className = '', attributes = '') {
    return `<div class="clue-item" ${index ? 'hidden' : ''}>
      <button type="button" class="clue ${className}" ${attributes}
        aria-expanded="false" aria-controls="clue-detail-${index}" data-number="${index + 1}">
        <span>${index + 1}</span>${title}</button>
      <div class="finding" id="clue-detail-${index}" role="status" hidden></div>
    </div>`;
  }

  function revealReviewedClues(reviewed) {
    const last = reviewed.size ? Math.max(...reviewed) + 1 : 0;
    scene.querySelectorAll('.clue-item').forEach((item, index) => {
      item.hidden = index > last;
    });
  }

  function guideNextClue() {
    scene.querySelectorAll('.clue.guided').forEach(button => button.classList.remove('guided'));
    const nextClue = [...scene.querySelectorAll('.clue-item:not([hidden]) .clue')]
      .find(button => !button.classList.contains('met')
        && !button.hasAttribute('aria-current') && !button.dataset.opened);
    nextClue?.classList.add('guided');
  }

  function explainClue(button, text, markCompleted = true) {
    const previous = find('.clue[aria-current]');
    if (previous) {
      previous.removeAttribute('aria-current');
      previous.setAttribute('aria-expanded', 'false');
      previous.closest('.clue-item').querySelector('.finding').hidden = true;
      if (markCompleted) {
        previous.classList.add('met');
        previous.firstElementChild.textContent = '✓';
      }
    }
    button.setAttribute('aria-current', 'true');
    button.setAttribute('aria-expanded', 'true');
    button.dataset.opened = 'true';
    if (markCompleted) {
      button.classList.remove('met');
      button.firstElementChild.textContent = button.dataset.number;
    }
    const finding = button.closest('.clue-item').querySelector('.finding');
    finding.textContent = t(text);
    finding.hidden = false;
    const following = button.closest('.clue-item').nextElementSibling;
    if (following?.classList.contains('clue-item')) following.hidden = false;
    guideNextClue();
    finding.scrollIntoView({ block: 'nearest' });
  }

  function chooseLanguage() {
    setLanguage('en');
    earned.clear();
    triedPrizeLink = false;
    triedPayment = false;
    skipped.clear();
    show(0, 'intro language', 'greet',
      'Choose your language<br><span lang="ml">ഭാഷ തിരഞ്ഞെടുക്കൂ</span>');
    find('.player').insertAdjacentHTML('beforeend', `
      <div class="languages" role="group" aria-label="Choose your language / ഭാഷ തിരഞ്ഞെടുക്കൂ">
        <button type="button" lang="en" data-lang="en">English</button>
        <button type="button" lang="ml" data-lang="ml">മലയാളം</button>
      </div>`);
    scene.querySelectorAll('[data-lang]').forEach(button => {
      button.onclick = () => {
        setLanguage(button.dataset.lang);
        intro();
      };
    });
  }

  function intro() {
    show(1, 'intro hello', 'greet', 'Hi <mark>there!</mark>', { after: pickup });
  }

  function pickup() {
    show(1, 'intro pickup', 'hold', 'I’m setting up my email.', {
      extra: bubble('Can you help me keep it safe?'), after: password
    });
  }

  function unpredictable(value) {
    const lower = value.toLowerCase();
    const compact = lower.replace(/[^a-z0-9]/g, '');
    if (!value || /(.)\1{3}|(.{2,})\2\2/u.test(lower) || /^(.+)\1$/u.test(lower)) return false;
    const words = lower.replace(/[@4]/g, 'a').replace(/0/g, 'o').replace(/[$5]/g, 's').replace(/[^a-z]/g, '');
    if (/password|letmein|welcome|iloveyou|admin|changeme|monkey|football|qwerty/.test(words)) return false;
    return ['01234567890', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm']
      .every(row => {
        const reverse = [...row].reverse().join('');
        for (let i = 0; i <= compact.length - 4; i++) {
          const part = compact.slice(i, i + 4);
          if (row.includes(part) || reverse.includes(part)) return false;
        }
        return true;
      });
  }

  const rules = [
    ['14 or more characters', value => [...value].length >= 14,
      'Make the password at least 14 characters long. Each letter, number or symbol counts as one.'],
    ['A capital letter', value => /\p{Lu}/u.test(value),
      'Include at least one capital letter, like A, B or C.'],
    ['A small letter', value => /\p{Ll}/u.test(value),
      'Include at least one small letter, like a, b or c.'],
    ['A number', value => /\p{Nd}/u.test(value),
      'Include at least one digit from 0 to 9.'],
    ['A symbol', value => /[\p{P}\p{S}]/u.test(value),
      'Include a symbol like !, @ or #. A space does not count as a symbol.'],
    ['No common patterns', unpredictable,
      'Try a few unrelated words. Avoid common passwords, repeated letters like aaaa and patterns like 1234 or abcd.']
  ];

  function password() {
    const prompt = 'Can you make a password that’s hard to guess?';
    show(2, 'work password', 'point', prompt, {
      screen: `${icon('padlock')}
        <h1>Create Your Password</h1>
        <b>${t('Game account · {0}', gameEmail)}</b>
        <p id="hint">Make up a password for the game. Never use your real one.</p>
        <label for="password">Game password</label>
        <div class="entry">
          <input type="password" id="password" maxlength="256" autocomplete="off"
            spellcheck="false" autocapitalize="none" autocorrect="off" aria-describedby="hint strength">
          <button id="reveal">Show</button>
        </div>
        <meter min="0" max="6" low="4" high="5.5" optimum="6" value="0" aria-label="Password checks passed"></meter>
        <div id="strength" role="status"></div>
        <button id="submit">Submit</button>`,
      note: `<h2>Password checks</h2>
        <div class="clues">${rules.map(([text], i) => clueItem(text, i)).join('')}</div>`
    });
    const field = find('#password');
    scene.querySelectorAll('.clue-item').forEach(item => { item.hidden = false; });
    const items = scene.querySelectorAll('.clue');
    items.forEach((button, i) => {
      button.onclick = () => explainClue(button, rules[i][2], false);
    });
    let attempted = false;

    function check() {
      let count = 0;
      rules.forEach(([, test], i) => {
        const met = test(field.value);
        if (met) count++;
        items[i].classList.toggle('met', met);
        items[i].classList.toggle('missing', attempted && !met);
        items[i].firstElementChild.textContent = met ? '✓' : attempted ? '×' : '';
      });
      const level = !field.value ? 'Strength' : count === 6 ? 'Strong' : count >= 4 ? 'Fair' : 'Weak';
      find('meter').value = count;
      find('#strength').textContent = t('{0} · {1} of 6 checks passed', t(level), count);
      guideNextClue();
      return count === rules.length;
    }

    function submit() {
      attempted = true;
      if (check()) {
        success('password');
      } else {
        react('sad', 'Tap a red × to see what’s missing.');
        field.focus();
      }
    }
    check();
    field.addEventListener('input', () => {
      const valid = check();
      if (!attempted) return;
      if (valid && !find('.point')) react('point', 'All six checks passed! Tap Submit.');
      if (!valid && !find('.sad')) react('sad', 'Tap a red × for help.');
    });
    field.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.isComposing) submit();
    });
    find('#submit').addEventListener('click', submit);
    find('#reveal').addEventListener('click', event => {
      const hidden = field.type === 'password';
      field.type = hidden ? 'text' : 'password';
      event.currentTarget.textContent = t(hidden ? 'Hide' : 'Show');
      field.focus();
    });
  }

  function verification() {
    const question = 'Should I use a code as well as my password?';
    show(3, 'verify', 'hold', question, {
      screen: `<div class="code-notice" role="status">${icon('shield')}</div>
        <h1 id="decision">Turn on two-step verification?</h1>
        <div class="verification-actions">
          <button id="enable">YES – Turn on</button>
          <button id="skip">NO – Skip</button>
        </div>`
    });
    find('#enable').onclick = enterVerificationCode;
    find('#skip').onclick = () => show(3, 'skipped', 'hold concerned', 'I’ll skip it for now.', {
      screen: `<div class="caution" aria-hidden="true">!</div>
        <h1>Two-step verification is off</h1>
        <p>Someone who knows your password could get into your email.</p>`,
      after: inbox
    });
  }

  function enterVerificationCode() {
    // Fictional, local to this attempt. No SMS or device OTP APIs.
    const code = String(1000 + Math.floor(Math.random() * 9000));
    find('.code-notice').innerHTML = `<div class="notification">
      ${icon('envelope')}<span>Your code <strong>${code}</strong></span></div>`;
    find('#decision').outerHTML = `<h1>Two-Step Verification</h1>
      <p id="instructions">Enter the four numbers above, one in each box.</p>
      <div class="digits" role="group" aria-labelledby="instructions">
        ${[1, 2, 3, 4].map(n => `<input type="text" inputmode="numeric" autocomplete="off"
          maxlength="1" aria-label="${t('Digit {0} of 4', n)}">`).join('')}
      </div>
      <small>Only use the code shown here. Never enter a real code from your phone.</small>
      <div role="alert"></div>`;
    translateTemplate(scene);

    const boxes = [...scene.querySelectorAll('.digits input')];
    const action = find('#enable');
    const error = find('[role="alert"]');

    function clearError() {
      if (!error.textContent) return;
      error.textContent = '';
      react('hold', 'Let’s try that code again.');
    }

    boxes.forEach((box, i) => {
      box.onfocus = box.onclick = () => box.select();
      box.onbeforeinput = event => {
        if (event.data && !/^[0-9]$/.test(event.data)) event.preventDefault();
      };
      box.oninput = () => {
        box.value = box.value.replace(/[^0-9]/g, '').slice(0, 1);
        clearError();
        if (box.value) boxes[i + 1]?.focus();
      };
      box.onkeydown = event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          if (!event.repeat) submit();
        } else if (event.key === 'Backspace' && !box.value && i > 0) {
          event.preventDefault();
          boxes[i - 1].value = '';
          boxes[i - 1].focus();
          clearError();
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          boxes[i + (event.key === 'ArrowLeft' ? -1 : 1)]?.focus();
        }
      };
      box.onpaste = event => {
        event.preventDefault();
        const text = event.clipboardData.getData('text');
        if (!/^[0-9]{1,4}$/.test(text) || i + text.length > 4) return;
        clearError();
        [...text].forEach((digit, offset) => { boxes[i + offset].value = digit; });
        boxes[Math.min(i + text.length, 3)].focus();
      };
    });

    function submit() {
      if (!action.isConnected) return;
      if (boxes.map(box => box.value).join('') === code) {
        success('verification');
        return;
      }
      const empty = boxes.find(box => !box.value);
      react('hold confused', 'Let’s check the numbers again.');
      error.textContent = t(empty ? 'Fill in all four boxes.' : 'That code doesn’t match. Try again.');
      (empty || boxes[0]).focus();
    }

    action.textContent = t('Submit code');
    action.onclick = submit;
    boxes[0].focus();
    react('hold', 'Here’s my code!');
  }

  // Display the practice address as text only. Copy and paste stay inside the game.
  const offerDomain = 'festive-rewards.in';
  const offerLink = `https://flipkart.com.${offerDomain}/claim?gift=5000`;
  const weddingDomain = 'weddingproofs.in';
  const weddingLink = `https://${weddingDomain}/preview`;
  const wallNumber = '+91 94979 64163';
  const wallLabel = () => `${t('Cyber Wall')} · ${wallNumber}`;
  const email = `
    <div class="notification">${icon('envelope')} New email</div>
    <div class="mail">
      <div data-part="sender"><b>Flipkart Rewards</b><br>gifts@${offerDomain}</div>
      <h1 data-part="urgent">You have 10 minutes to claim ₹5,000!</h1>
      <p>You won a Flipkart gift voucher.</p>
      <p data-part="request">Open the link and enter the code (OTP) sent to your phone to get your gift.</p>
      <span data-part="link">${offerLink}</span>
    </div>`;

  function inbox() {
    show(4, 'inbox', 'alert', 'I won ₹5,000? I didn’t enter a contest!', {
      screen: email + `<div class="choices">
        <button id="click">Click link</button>
        <button id="inspect">Inspect link</button>
      </div>`
    });
    find('#click').onclick = () => warning(false);
    if (triedPrizeLink) markUnsafeChoice(find('#click'));
    find('#inspect').onclick = inspect;
  }

  // Display only. Never navigate to the SMS address or send account data.
  const kycLink = 'https://yonoretail.sbii.bank.in/accounts/kyc/kyc-entry?srcChn=RINBB';
  // Only the current scene's practice link can be scored. The weights illustrate the story clues.
  function parsePracticeLink(text, link) {
    if (text.trim() !== link) return null;
    const url = new URL(link);
    const host = url.hostname;
    const reasons = [];
    if (link === offerLink) {
      if (host !== 'flipkart.com' && !host.endsWith('.flipkart.com')) {
        reasons.push([60, t('The website address ends in {0}. It isn’t Flipkart’s site.', offerDomain)]);
      }
      if (host.startsWith('flipkart.com.')) reasons.push([25, 'The link puts flipkart.com at the start to fool you.']);
      if (url.pathname === '/claim' && url.searchParams.has('gift')) reasons.push([10, 'The gift is a trick to make you click.']);
    } else if (link === weddingLink) {
      if (host !== 'accounts.google.com') reasons.push([60, 'The card website asks for your Gmail password.']);
      if (url.pathname === '/preview') reasons.push([20, 'You expected a card but got a sign-in form.']);
      reasons.push([15, 'Neither of you recognised the sender’s number.']);
    } else if (link === kycLink) {
      if (host.endsWith('.sbii.bank.in')) reasons.push([65, 'The address says sbii with an extra i.']);
      reasons.push([30, 'The SMS threatens to block your account today.']);
    } else return null;
    const safety = Math.max(0, 100 - reasons.reduce((sum, [points]) => sum + points, 0));
    return { host, reasons, safety };
  }

  function inspect() {
    const clues = [
      ['Who sent the email?', 'sender', t('Anyone can use the name “Flipkart Rewards”. Look after the @ sign. The email came from {0}.', offerDomain)],
      ['Where does the link go?', 'link', t('Look before /claim. The website address ends in {0}. The words “flipkart.com” at the start are a trick.', offerDomain)],
      ['Are they rushing me?', 'urgent', 'They give you just 10 minutes so you’ll click without checking. Take your time.'],
      ['Do they want a code?', 'request', 'An OTP is a one-time code. Someone could use it to sign in or make a payment. Never share it to get a prize.'],
      ['Any files attached?', null, 'An attachment is a file sent with an email. This email has no files, but the link can still trick you.'],
      ['Check the Flipkart app', null, 'Open the app yourself and look for the voucher. In this game, there’s no such offer in your account.'],
      [wallLabel(), 'wall']
    ];
    const seen = new Set();
    const cyberWall = createWallCheck(5, offerLink, 'From the voucher email',
      'Don’t open the link. Check for the offer in the Flipkart app.');
    const wallIndex = clues.findIndex(([, part]) => part === 'wall');

    function review(result) {
      show(5, 'work inspect offer', 'point', 'Let’s check the email first.', {
        screen: email,
        note: `<h2>Check the email</h2>
          <div class="clues">${clues.map(([title, part], i) =>
            clueItem(title, i, part === 'wall' ? 'wall-contact' : '')).join('')}</div>
          <div class="choices" hidden>
            <button id="click" disabled>Click link</button>
            <button id="report" disabled>Reject and report</button>
          </div>`
      });
      const buttons = scene.querySelectorAll('.clue');
      if (triedPrizeLink) markUnsafeChoice(find('#click'));
      revealReviewedClues(seen);
      function update() {
        seen.forEach(i => {
          buttons[i].classList.add('met');
          buttons[i].firstElementChild.textContent = '✓';
        });
        if (seen.size === clues.length) {
          find('.choices').hidden = false;
          find('#click').disabled = triedPrizeLink;
          find('#report').disabled = false;
          react('hold', 'The offer looks fake. What should I do?');
        }
        guideNextClue();
      }
      buttons.forEach((button, i) => {
        button.onclick = () => {
          find('.highlight')?.classList.remove('highlight');
          if (i === wallIndex) return cyberWall(review);
          const [, part, explanation] = clues[i];
          seen.add(i);
          if (part) find(`[data-part="${part}"]`).classList.add('highlight');
          update();
          explainClue(button, explanation);
        };
      });
      if (result) {
        seen.add(wallIndex);
      }
      update();
      if (result) explainWall(buttons[wallIndex], result);
      find('#click').onclick = () => warning(true);
      find('#report').onclick = () => {
        if (seen.size === clues.length) success('report');
      };
    }

    review();
  }

  function explainWall(button, result) {
    explainClue(button, t('Cyber Wall safety score · {0}/100. This link is risky. Don’t use it.', result.safety));
  }

  // Each inspection has its own simulated clipboard and result.
  function createWallCheck(stage, link, source, advice) {
    let result;
    let copied = '';
    return function cyberWall(review) {
      const header = `<div class="chat-header"><span class="portrait">CW</span>
        <div><h1>Cyber Wall</h1><small>${wallNumber} · ${t('WhatsApp')}</small></div></div>`;
      show(stage, 'chat wall', 'hold', result ? 'That’s a low score. I’ll stay away!' : 'I’ll copy the link, paste it and tap Send.', {
        screen: header + (result ? `
          <div class="messages wall-result">
            <p class="outgoing">${link}</p>
            <p><b>${t('Safety score · {0}/100', result.safety)}</b><strong>High risk</strong>
              <small>A low score means more danger. This score is for the link only.</small>
              <small>${t('Website · {0}', result.host)}</small>
              ${result.reasons.map(([points, reason]) => `<small>−${points} · ${t(reason)}</small>`).join('')}
            </p>
            <p>${advice}</p>
          </div>` : `
          <div class="messages">
            <p>Send me the link below. I’ll check it without opening it.</p>
            <div class="wall-source"><b>${source}</b>
              <div id="source-url">${link}</div>
              <button id="copy-link">Copy link</button>
            </div>
          </div>
          <div class="composer">
            <textarea id="wall-message" rows="2" aria-label="Message Cyber Wall" placeholder="Paste the link" autocomplete="off" spellcheck="false" maxlength="128"></textarea>
            <div role="status">Nothing leaves the game.</div>
            <button id="paste-link">Paste</button><button id="send-link">Send</button>
          </div>`) + '<button id="back-to-email">Back to the checks</button>'
      });
      find('#back-to-email').onclick = () => review(result);
      if (result) return;

      const input = find('#wall-message');
      const status = find('.composer [role="status"]');
      find('#copy-link').onclick = () => {
        copied = find('#source-url').textContent;
        status.textContent = t('Copied. Tap Paste, then Send.');
        find('#copy-link').textContent = t('✓ Copied');
      };
      find('#paste-link').onclick = () => {
        if (!copied) {
          status.textContent = t('Tap Copy link above first.');
          return;
        }
        input.value = copied;
        status.textContent = t('Tap Send to check the link.');
      };
      function send() {
        result = parsePracticeLink(input.value, link);
        if (!result) {
          status.textContent = t('Use the full link above. Tap Copy link, then Paste.');
          return;
        }
        cyberWall(review);
      }
      input.onkeydown = event => {
        if (event.key === 'Enter' && !event.isComposing) {
          event.preventDefault();
          send();
        }
      };
      find('#send-link').onclick = send;
    };
  }

  const hacker = `<svg class="hacker" viewBox="0 0 160 145" aria-hidden="true">
          <path fill="#050815" stroke="#ff6366" stroke-width="3" d="M4 140L14 98 46 83 32 69Q46 4 80 4T128 69L114 83 146 98 156 140Z"/>
          <path fill="#ff6366" d="M48 51L74 62Q56 74 48 51M112 51L86 62Q104 74 112 51"/>
          <path fill="#252b40" stroke="#ff6366" stroke-width="3" d="M26 89H134L124 141H36Z"/>
          <path d="M76 107l8 15m0 -15 -8 15" stroke="#ff6366" stroke-width="4"/>
        </svg>`;

  function warning(inspected) {
    triedPrizeLink = true;
    show(inspected ? 5 : 4, 'danger', 'scared', 'Oh no! That prize was a trick!', {
      screen: `${hacker}<h1>Watch out for fake prizes</h1>
        <p>A fake website can trick you into sharing your password or a code from your phone.</p>
        <p>Close the page. Open the Flipkart app yourself to check the offer.</p>
        <strong>No real website opened.</strong>`,
      after: inbox
    });
    find('.next').textContent = t('Retry');
  }

  const moneyClues = [
    ['Is this unusual for Rahul?', 'amount',
      'Rahul has never asked for money this way before. Check with him before you pay.'],
    ['Are they rushing me?', 'pressure',
      'Words like “immediately” and “don’t delay” push you to send money before you can check the story.'],
    ['Who gets the money?', 'recipient',
      'The payment number could belong to someone else. Seeing Rahul’s name in the chat doesn’t tell you who gets the money.'],
    ['Is it really Rahul?', '',
      'Someone else may be using Rahul’s account. A reply in the same chat could come from that person too.'],
    ['Call Rahul’s mother', 'call',
      'Rahul’s mother said he didn’t ask for money. Calling her saved number helped you spot the scam.'],
    ['Wait before paying', '',
      'Only send money once you know who needs it and who will receive it. If you’re unsure, don’t pay.']
  ];

  const conversation = [
    ['mother', 'Hello, who’s calling?'],
    ['friend', 'Hi, aunty. I’m Rahul’s friend. Did he ask me for ₹1,000 on WhatsApp?'],
    ['mother', 'No, he’s here with me. He didn’t ask for money.'],
    ['friend', 'Then who sent that message?'],
    ['mother', 'Someone else may be using his account. Please don’t pay.'],
    ['friend', 'I won’t. Thanks, aunty!']
  ];

  const chat = `
    <div class="chat-header"><span class="portrait">R</span>
      <div><small>WhatsApp</small><h1>Rahul (Friend)</h1></div>
    </div>
    <div class="messages">
      <p data-part="amount">Hey bro! I urgently need ₹1,000.<time>4:21 pm</time></p>
      <p>Please send ₹1,000 to this number immediately.
        <b data-part="recipient">UPI / Phone number: 98XXXXXX21</b><time>4:21 pm</time></p>
      <p data-part="pressure">It's urgent! I'll return it later. Please don't delay!<time>4:22 pm</time></p>
    </div>`;

  // Scene 9 owns its progress for one playthrough. Only a completed call checks the call clue.
  function moneyRequest() {
    const checked = new Set();
    const callIndex = moneyClues.findIndex(([, part]) => part === 'call');
    const ready = () => checked.size === moneyClues.length;
    const pay = '<button id="pay">Pay ₹1,000</button>';

    function message(final = false) {
      const options = final
        ? `${pay}<button id="report-money">Reject and report</button>`
        : `${pay}<button id="inspect-money">Inspect message</button>`;
      show(6, final ? 'chat final-choice' : 'chat incoming', final ? 'hold' : 'hold confused',
        final ? 'Rahul didn’t ask for money. What now?' : 'Why does Rahul need ₹1,000?', {
          screen: `${final ? '' : '<div class="chat-notice" role="status">WhatsApp · Rahul (Friend)<small>3 new messages</small></div>'}
            ${chat}<div class="choices">${options}</div>`
        });
      find('#pay').onclick = () => payment(final);
      if (triedPayment) markUnsafeChoice(find('#pay'));
      if (final) {
        find('#report-money').onclick = () => {
          if (ready() && !earned.has('whatsapp')) success('whatsapp');
        };
      } else {
        find('#inspect-money').onclick = investigate;
      }
    }

    function payment(final) {
      triedPayment = true;
      show(6, 'loss', 'scared', 'Oh no! Rahul didn’t get the money!', {
        screen: `<div class="processing">Sending money…</div>
          <div class="lost">−₹1,000</div><h1>The scammer got the money</h1>
          <p>${final ? 'Rahul’s mother said he didn’t ask for money. Reject the message and report it.'
            : 'Someone else can use a friend’s account. Call your friend before you pay.'}</p>
          <strong>No real money was sent.</strong>`,
        after: () => message(final)
      });
    }

    function investigate() {
      show(6, 'work inspect chat money-check', 'point', 'Is this message really from Rahul?', {
        screen: chat,
        note: `<h2>Before sending money</h2>
          <div class="clues">${moneyClues.map(([title, part], i) =>
            clueItem(title, i, '', `data-check="${part}"`)).join('')}</div>
          <button id="decide" disabled>Make a decision</button>`
      });
      const buttons = [...scene.querySelectorAll('.clue')];
      revealReviewedClues(checked);
      const decide = find('#decide');
      function update() {
        buttons.forEach((button, i) => {
          if (checked.has(i)) {
            button.classList.add('met');
            button.firstElementChild.textContent = '✓';
          }
        });
        decide.disabled = !ready();
        decide.textContent = ready() ? t('Make a decision') : t('{0} of 6 checks complete', checked.size);
        guideNextClue();
      }
      function select(i) {
        const [, part, explanation] = moneyClues[i];
        find('.highlight')?.classList.remove('highlight');
        if (i === callIndex && !checked.has(callIndex)) return call();
        checked.add(i);
        if (part && part !== 'call') find(`[data-part="${part}"]`).classList.add('highlight');
        update();
        explainClue(buttons[i], explanation);
        if (ready()) decide.scrollIntoView({ block: 'nearest' });
      }
      buttons.forEach((button, i) => { button.onclick = () => select(i); });
      update();
      if (checked.has(callIndex)) {
        select(callIndex);
        react('hold', 'His mother says it’s fake. Let’s finish the checks.');
      }
      decide.onclick = () => { if (ready()) message(true); };
    }

    function call() {
      show(6, 'dialing', 'hold', 'I’ll call Rahul’s mother on her saved number.', {
        screen: `<small>Saved contact</small><div class="portrait">M</div>
          <h1>Rahul's Mother</h1><div class="ring" role="status">Calling…</div>
          <p>Let’s ask if Rahul really needs ₹1,000.</p>`
      });
      const ringing = find('.ring');
      setTimeout(() => {
        if (ringing.isConnected) conversationScene();
      }, 1550);
    }

    function conversationScene() {
      phoneConversation("Rahul's Mother", "M", conversation, () => {
        checked.add(callIndex);
        show(6, 'success verified', 'hold', 'I’m glad I called first!', {
          screen: `${icon('shield')}<h1>Rahul didn’t ask for money</h1>
            <p>Someone else may be using his WhatsApp. Don’t send money.</p>`,
          after: () => ready() ? message(true) : investigate()
        });
      });
    }
    message();
  }

  function phoneConversation(contact, initial, lines, onEnd, incoming = false) {
    const actor = document.querySelector('#actor').innerHTML;
    scene.className = 'conversation answering' + (incoming ? ' incoming-cousin' : '');
    scene.innerHTML = `
      <div class="call-line" aria-live="polite"></div>
      <div class="caller friend hold">${actor}<b>You</b></div>
      <div class="phone call-phone">
        <div class="screen">
          <div class="portrait">${initial}</div><b>${contact}</b>
          <div class="call-state" role="status">Ringing…</div>
          <div class="sound" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        </div>
      </div>
      <div class="caller mother hold">${actor}<b>${contact}</b></div>
      ${next}`;
    translateTemplate(scene);
    let turn = 0;
    const advance = find('.next');
    const speech = find('.call-line');
    function speak() {
      const [speaker, line] = lines[turn];
      speech.className = 'call-line ' + speaker + '-line';
      speech.innerHTML = bubble(line);
      find('.speaking')?.classList.remove('speaking');
      find('.' + speaker).classList.add('speaking');
      find('.mother').classList.toggle('worried', incoming || turn === 1 || turn === 3);
      if (turn === lines.length - 1) advance.textContent = t('End call');
    }
    speech.classList.add(incoming ? 'friend-line' : 'mother-line');
    speech.innerHTML = bubble('Incoming call…');
    advance.disabled = true;
    setTimeout(() => {
      if (!advance.isConnected) return;
      scene.classList.remove('answering');
      find('.call-state').textContent = t('Connected');
      speak();
      advance.disabled = false;
    }, 1050);
    scene.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    advance.onclick = () => {
      if (++turn < lines.length) {
        speak();
        return;
      }
      advance.disabled = true;
      scene.classList.add('ending');
      find('.speaking').classList.remove('speaking');
      find('.call-state').textContent = t('Call ended');
      setTimeout(() => {
        if (!advance.isConnected) return;
        onEnd();
      }, 950);
    };
  }

  const callChecks = [
    ['Do I know the caller?', 'You’ve only seen Mira’s message. You haven’t met her or spoken to her before.'],
    ['Was I expecting a call?', 'Mira asked for a video call just after her first message. You can say no to an unexpected call.'],
    ['Am I being rushed?', 'Mira wants you to answer “right now”. Take time to decide. You don’t have to pick up.'],
    ['Could the photo be fake?', 'Anyone can copy a name and photo. The person calling could be someone else.'],
    ['Can they record me?', 'Yes. Someone can take a picture or record the call without telling you.'],
    ['Do I feel comfortable?', 'If you feel uneasy, keep your camera off. You can end the call at any time.'],
    ['How can I check?', 'If the caller says you know them, call back on a number you already have. If you’re unsure, decline.']
  ];

  const safetyChecks = [
    ['Stop replying', 'It’s normal to feel scared. Put the phone down for a moment and ask someone you trust to sit with you.'],
    ['Don’t pay', 'Paying may lead to more demands. The person can keep threatening you even after you send money.'],
    ['Keep photos private', 'Don’t send more photos, videos or personal details. The person could use them to threaten you again.'],
    ['Save the threats', 'Keep the threatening text, the date and the account name. Don’t save or share private images.'],
    ['Report and block', 'After saving the threats, use the app’s Report button. Then block the account to stop more messages from it.'],
    ['Tell someone you trust', 'Talk to a parent, teacher or another trusted adult. This is not your fault. If they don’t help, tell someone else.'],
    ['Report the crime', 'In India, you can report the threats at cybercrime.gov.in. Ask a trusted adult to help. This game sends no report.']
  ];

  function reviewConditions(stage, title, items, screen, finish, cyberWall, settings) {
    const [layout, prompt, takeaway, action = 'Choose a response'] = settings || {
      7: ['video-phone', 'What should I check first?', 'I don’t know her. I can say no.', 'Return to call'],
      8: ['threat', 'Who can help me?', 'This isn’t my fault. I can ask for help.'],
      9: ['arrest-review', 'Was he really a police officer?', 'He was pretending! Where can I report him?'],
      10: ['wedding-review', 'Why ask for my email password?', 'This page is fake. I’ll go back.', 'Go back to WhatsApp']
    }[stage];
    const checked = new Set();
    const labels = items.map(([text]) => text);
    const wallIndex = labels.length;
    if (cyberWall) labels.push(wallLabel());

    function review(result) {
      if (result) checked.add(wallIndex);
      show(stage, 'work inspect guidance ' + layout, 'point', prompt, {
        screen,
        note: `<h2>${title}</h2>
          <div class="clues">${labels.map((text, i) =>
            clueItem(text, i, i === wallIndex ? 'wall-contact' : '')).join('')}</div>
          <button class="review-done" disabled></button>`
      });
      const done = find('.review-done');
      const buttons = scene.querySelectorAll('.clue');
      revealReviewedClues(checked);
      function update() {
        checked.forEach(i => {
          buttons[i].classList.add('met');
          buttons[i].firstElementChild.textContent = '✓';
        });
        if (checked.size === labels.length) {
          done.disabled = false;
          done.textContent = t(action);
          react('hold', takeaway);
        } else {
          done.textContent = t('{0} of {1} reviewed', checked.size, labels.length);
        }
        guideNextClue();
      }
      buttons.forEach((button, index) => {
        button.onclick = () => {
          scene.querySelectorAll('.call-notes li').forEach((row, i) => row.classList.toggle('highlight', i === index));
          if (index === wallIndex) return cyberWall(review);
          checked.add(index);
          update();
          explainClue(button, items[index][1]);
          if (!done.disabled) done.scrollIntoView({ block: 'nearest' });
        };
      });
      update();
      if (result) {
        explainWall(buttons[wallIndex], result);
        if (!done.disabled) done.scrollIntoView({ block: 'nearest' });
      }
      done.onclick = () => { if (checked.size === labels.length) finish(); };
    }
    review();
  }

  function videoStory(entry) {
    let inspected = false;
    const avatar = `<svg class="avatar" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#e2ddff"/>
      <circle cx="50" cy="39" r="18" fill="#6556a8"/>
      <path d="M17 81C22 51 78 51 83 81Q50 110 17 81" fill="#6556a8"/>
    </svg>`;
    const profile = `<span class="stranger">${avatar}<span><b>Mira</b><small>Unknown contact</small></span></span>`;
    const invitation = 'Can we have a video call?';
    const caller = `<small>Video call</small>${avatar}<h1>Mira</h1><p>Unknown contact</p>`;
    const ringing = `${caller}<b class="ringing">Incoming video call…</b>`;
    const threat = `${profile}
      <div class="threat-text">I took pictures of you on the call. Pay me now or I’ll send a fake private photo of you to your family!</div>
      <div class="warning-tile"><b aria-hidden="true">!</b>Image hidden</div>`;
    const completed = new Set();

    if (entry === 'threat') return blackmail(!earned.has('decline'));

    show(7, 'browsing', 'hold', 'Who’s Mira? I don’t know her.', {
      screen: `<button type="button" class="new-chat">${profile}<span class="chat-preview">That view is amazing! Where did you take it?</span>
          <span class="chat-tap-hint"><span aria-hidden="true">↑</span> Tap Mira’s message to open the chat</span></button>
        <div class="photo-feed-title"><i aria-hidden="true"></i><b>Instagram</b></div>
        <div class="post">
          <div class="post-author"><span aria-hidden="true">S</span><strong>@stickman</strong></div>
          <svg viewBox="0 0 280 185" aria-hidden="true">
            <rect width="280" height="185" fill="#bde6ff"/>
            <circle cx="213" cy="44" r="25" fill="#ffcf48"/>
            <path d="M0 122L76 36 165 130 231 79 280 118V185H0Z" fill="#648abc"/>
            <path d="M47 69L76 36 107 69 80 61 70 73Z" fill="white"/>
            <path d="M0 102Q128 176 280 113V185H0Z" fill="#399979"/>
            <path d="M0 168Q140 115 280 145V185H0Z" fill="#81cfb0"/>
          </svg>
          <div class="post-reactions" aria-hidden="true">♡ &nbsp; ◯ &nbsp; ↗</div>
          <b>Weekend hike</b><p>Made it to the top!</p>
        </div>`
    });
    find('.new-chat').onclick = chatRequest;

    function chatRequest() {
      show(7, 'invitation', 'hold', 'We just met. She wants a video call already?', {
        screen: `${profile}<div class="messages">
          <p>That view is amazing! Where did you take it?<time>5:12 pm</time></p>
          <p>${invitation}<time>5:13 pm</time></p>
          <p>Can you pick up right now?<time>5:13 pm</time></p>
        </div>`,
        after: incoming
      });
    }

    function incoming() {
      show(7, 'video-phone incoming-video', 'hold', inspected
        ? 'She’s rushing me. Should I answer?'
        : 'Should I answer this video call?', {
        screen: `${ringing}
          <div class="video-options">
            <button id="accept">Accept</button>
            <button id="decline">Decline</button>
            <button id="inspect-video">${inspected ? 'Review clues' : 'Inspect'}</button>
          </div>`
      });
      find('#inspect-video').onclick = () => reviewConditions(7,
        'Before you answer', callChecks, ringing, () => {
          inspected = true;
          incoming();
        });
      find('#accept').onclick = accept;
      find('#decline').onclick = decline;
    }

    function accept() {
      show(7, 'video-phone connecting', 'hold tapping shocked', 'Could she be recording me?', {
        screen: `<div class="connecting-label">Connecting…</div>
          <div class="live-view">
            <small>Video call</small>
            <div class="call-video" role="img" aria-label="A blurred adult figure moving on the video call">
              <svg class="call-figure" viewBox="0 0 280 210" aria-hidden="true">
                <defs>
                  <linearGradient id="caller-light" x2="1" y2=".4">
                    <stop stop-color="#ffcfaa"/><stop offset=".56" stop-color="#e69778"/>
                    <stop offset="1" stop-color="#a85258"/>
                  </linearGradient>
                </defs>
                <path fill="#302036" d="M81 159Q59 133 79 78C84 53 78 9 125 6Q179 0 181 65Q182 88 197 118L173 183Z"/>
                <path fill="url(#caller-light)" d="M114 78L112 101C107 118 66 109 57 134L39 218H78L83 169L92 221H169L177 165L190 201L214 182L199 135C192 111 155 117 147 101L146 78Z"/>
                <path fill="#a34d4a" opacity=".55" d="M113 85L147 81L147 97L117 111L112 102Z"/>
                <g class="caller-face">
                  <path fill="url(#caller-light)" d="M94 44Q104 10 148 24Q174 37 163 71Q158 92 134 99Q107 97 99 73Z"/>
                  <path fill="#392438" d="M87 66Q78 3 131 9Q181 7 174 73Q160 54 142 32Q131 51 97 59L91 112Z"/>
                  <path stroke="#602f36" stroke-width="4" fill="none" d="M106 63Q114 60 120 63M140 62Q148 59 154 62"/>
                  <path fill="#9b4050" d="M122 83Q132 81 143 82Q133 91 122 83"/>
                </g>
                <path fill="#392438" d="M83 68Q102 72 96 115Q88 141 112 164Q72 155 75 123Z"/>
                <g class="caller-wave" fill="url(#caller-light)">
                  <path d="M185 180Q182 205 206 202Q222 198 225 164L233 103L213 101Z"/>
                  <path d="M213 109L199 87Q196 79 202 81L211 89L207 62Q207 54 213 58L219 78L220 53Q223 46 226 54L226 78L232 57Q236 52 238 60L234 81L243 69Q250 65 248 74L232 110Z"/>
                </g>
              </svg>
              <div class="privacy-veil" aria-hidden="true"></div>
              <b class="blur-label">Blurred for privacy</b>
            </div>
            <h1>Mira</h1><p>Unknown contact</p>
            <div class="capture">Someone could record this call</div>
            <small>The game doesn’t use your camera or microphone.</small>
          </div>`
      });
      const call = find('.live-view');
      setTimeout(() => {
        if (!call.isConnected) return;
        show(7, 'invitation disconnected', 'hold concerned', 'She hung up. Now she wants money!', {
          screen: `<b class="ended">Video call ended</b>${profile}
            <div class="threat-text">I recorded you. Pay me or I’ll share a fake photo of you!</div>`,
          after: () => blackmail(true)
        });
      }, 5200);
    }

    function decline() {
      earned.add('decline');
      if (inspected) earned.add('inspectedDecline');
      show(7, 'declined', 'hold tapping', inspected
        ? 'I checked first and said no.'
        : 'I’m glad I didn’t answer.', {
          screen: `<div class="decline-icon"><div class="dismissed">${avatar}</div>
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="37" fill="#fff" stroke="currentColor" stroke-width="3"/>
              <path d="M16 28H48V52H16ZM48 37L63 29V51L48 43Z" fill="currentColor"/>
              <path d="M14 14L66 66" stroke="#fff" stroke-width="9"/>
              <path d="M14 14L66 66" stroke="currentColor" stroke-width="4"/>
            </svg></div>
          <h1>Call declined</h1>
          <strong class="call-reward">${t('+{0} points', callPoints())}</strong>
          <b>${t('+{0} for saying no', awards.decline)}${inspected ? ' · ' + t('+{0} for checking first', awards.inspectedDecline) : ''}</b>
          <p>${inspected
            ? 'You didn’t know Mira. She wanted you to answer right away.'
            : t('You can say no to a stranger. Tap Inspect before you decline to learn the warning signs and earn {0} more points.', awards.inspectedDecline)}</p>
          <p>If a caller says you know them, call back on a number you already have.</p>`,
        after: () => show(7, 'decline-lesson', 'hold', 'What if she says she recorded me?', {
          screen: `${icon('shield')}<h1>Your camera stayed off</h1>
            <p>Someone can record a video call if you answer. You didn’t answer this one.</p>
            <b>If Mira says she recorded this call, she’s lying.</b>`,
          after: () => blackmail(false)
        })
      });
    }

    function blackmail(answered) {
      show(8, 'threat first-threat', 'hold shocked', answered
        ? 'She says she’ll share a fake photo of me!' : 'She’s lying. I didn’t answer!', {
        screen: threat,
        after: () => show(8, 'lesson', 'hold concerned', 'This is scary. I need help.', {
          screen: `<h1>What is blackmail?</h1>
            <p>Someone threatens you to make you pay or do what they want. That’s blackmail.</p>
            <p>They may pretend to like you first. This trick is called a honey trap.</p>
            <p>They may demand money to keep a private photo secret. This is called sextortion. The photo can be fake.</p>
            <b>This is not your fault. Don’t pay. Tell someone you trust.</b>`,
          after: () => reviewConditions(8, 'If someone threatens you', safetyChecks, threat, actions)
        })
      });
    }

    function actions() {
      if (completed.has('report') && completed.has('adult')) {
        success('safety');
        return;
      }
      const choices = [
        ['pay', 'Send money', 'They may ask for more money. Stop replying and tell someone you trust.', 'Don’t pay'],
        ['photos', 'Send more photos', 'They could use another photo to threaten you again. Stop replying.', 'Keep your photos private'],
        ['delete', 'Delete everything', 'Keep the threatening words and the sender’s name for your report. Don’t copy or share private photos.', 'Save the threats'],
        ['report', 'Save the threats and report'],
        ['adult', 'Tell a trusted adult']
      ];
      show(8, 'safety-actions', 'hold', completed.size ? 'What else can I do?' : 'What should I do now?', {
        screen: `<h1>What can help?</h1>
          <p>${completed.size ? 'Choose one more safe step.' : 'Choose two safe steps, one at a time.'}</p>
          ${choices.map(([id, text]) => `<button data-action="${id}" ${completed.has(id) ? 'disabled' : ''}>
            ${completed.has(id) ? '✓ ' : ''}${t(text)}</button>`).join('')}`
      });
      choices.forEach(([id, , reason, warning]) => {
        find(`[data-action="${id}"]`).onclick = () => {
          if (id === 'report') report();
          else if (id === 'adult') support();
          else show(8, 'unsafe ' + id, 'confused', 'Let’s try a safer choice.', {
            screen: `<div class="caution" aria-hidden="true">${id === 'pay' ? '₹' : '!'}</div>
              <h1>${warning}</h1>
              <p>${reason}</p><small>Nothing was sent or deleted.</small>`,
            after: actions
          });
        };
      });
    }

    function report() {
      show(8, 'success evidence', 'hold tapping', 'I saved the threats and reported her.', {
        screen: `<div class="receipt">✓ Threats saved<br>✓ Name and time saved</div>
          ${icon('shield')}<h1>Account blocked and reported</h1>
          <p>No real report was filed.</p>`,
        after: () => { completed.add('report'); actions(); }
      });
    }

    function support() {
      show(8, 'support', 'hold', 'I’ll tell my teacher.', {
        screen: `<h1>My teacher</h1><div class="messages">
          <p>Someone is threatening me for money. Can you help?</p>
          <p>I’m glad you told me. This isn’t your fault.</p>
          <p>I’ll stay with you. We can get help together.</p>
        </div><b>Asking for help was the right thing to do.</b>`,
        after: () => { completed.add('adult'); actions(); }
      });
    }
  }

  function digitalArrest() {
    const checks = [
      ['Is he really a police officer?', 'Anyone can wear a uniform and set up a fake office. You can’t tell who he is by his clothes.', 'Uniform and police cap'],
      ['Is the parcel really mine?', 'He gave no proof that the parcel was yours. Don’t share personal details to prove you did nothing wrong.', '“A parcel in your name”'],
      ['Can he arrest me on video?', 'No. In India, police cannot arrest you on a video call. You can hang up.', '“You’re under digital arrest”'],
      ['Why stay on camera?', 'He wants to keep you on the call so you can’t check his story. End the call.', '“Stay on camera”'],
      ['Why keep it secret?', 'He wants to stop you from asking for help. Talk to someone you trust. Find the local police number yourself.', '“Tell no one”'],
      ['Why is he asking for money?', 'Police won’t ask you to pay ₹25,000 on a video call to avoid arrest. Don’t send money or share a secret code.', '“Send ₹25,000 now”']
    ];

    function retry(message, back) {
      show(9, 'unsafe arrest-warning', 'confused', 'Wait. Is that safe?', {
        screen: `<div class="caution" aria-hidden="true">!</div><h1>Stop and check</h1>
          <p>${message}</p><small>No money or information was sent.</small>`,
        after: back
      });
    }

    function demand() {
      show(9, 'arrest-call', 'hold shocked', 'Can the police arrest me on a video call?', {
        screen: `<div class="police-feed">
            <small>Video call</small>
            ${document.querySelector('#impostor').innerHTML}
            <b>Police Officer</b>
          </div>
          <p>“We found something illegal in a parcel in your name. You’re under <strong>digital arrest</strong>! Stay on camera. Tell no one.”</p>
          <p class="demand">“Send ₹25,000 now or we’ll come to your house!”</p>
          <div class="arrest-options">
            <button id="hang-up">End call</button>
            <button id="transfer">Pay ₹25,000</button>
          </div>`
      });
      find('#transfer').onclick = () => retry('He’s trying to scare you into paying. Hang up. Don’t send money.', demand);
      find('#hang-up').onclick = () => reviewConditions(9, 'Check the police call', checks,
        `<b class="ended">Call ended</b><h1>What I noticed</h1>
          <ul class="call-notes">${checks.map(([, , detail]) => `<li>${detail}</li>`).join('')}</ul>
          <small>Save the caller’s number and threats so you can report them.</small>`, respond);
    }

    function respond() {
      show(9, 'safety-actions arrest-actions', 'hold', 'I’ve asked for help. Where do we report this?', {
        screen: `<div class="receipt">✓ Call details saved in the game</div>
          <h1>Report the fake officer</h1>
          <p>Which option is safe in India?</p>
          <button id="callback">Call him back</button>
          <button id="official">Report at cybercrime.gov.in</button>
          <button id="caller-link">Use the link he sent</button>
          <small>No real calls or links.</small>`
      });
      find('#callback').onclick = () => retry('You could reach the same scammer. Look up the police number yourself.', respond);
      find('#caller-link').onclick = () => retry('His link could go to a fake website. Type cybercrime.gov.in yourself.', respond);
      find('#official').onclick = () => success('arrest');
    }

    demand();
  }

  function weddingCards() {
    const verified = earned.has('verification');
    let retrying = false;
    const onCall = `<div class="on-call">
      <span class="sound" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
      On call with Nila</div>`;
    const designer = `<div class="chat-header"><span class="portrait" aria-hidden="true">✿</span>
      <div><small>WhatsApp · Unknown number</small><h1>Wedding Card Designer</h1></div></div>`;
    const samples = document.querySelector('#card-samples').innerHTML;

    function couple(layout, screen, line, reply) {
      show(10, 'couple ' + layout, 'caller hold speaking', line, { screen });
      scene.insertAdjacentHTML('beforeend', `<div class="player caller partner hold speaking">
        <div class="speech">${bubble(reply)}</div>${document.querySelector('#actor').innerHTML}
      </div>`);
    }

    couple('wedding-call', `<h1>Before the wedding</h1>
      <svg class="rings" viewBox="0 0 180 100" aria-hidden="true"><use href="#rings"/></svg>
      ${onCall}
      <div class="designer-notice">
        <small>WhatsApp · now</small><b>Wedding Card Designer</b>
        <p>2 wedding cards and a link</p>
        <button id="open-whatsapp">Open WhatsApp</button>
      </div>`,
      'Nila, have you picked our wedding card?',
      'Not yet. Did the designer send you any?');
    find('#open-whatsapp').onclick = () => {
      couple('chat wedding-chat', `${onCall}${designer}
        <div class="messages">
          <p>Here are two designs for your wedding invitation.</p>
          ${samples}
          <p>See both cards with your names here.<time>6:14 pm</time></p>
          <button id="card-link">Open card link <span>${weddingLink}</span></button>
        </div>`,
        'I’ll tap the link to see our names!',
        'I like the blue one. Do we know this number?');
      find('#card-link').onclick = preview;
    };

    // These buttons represent the account created earlier. No credentials are read or retained.
    function preview() {
      const fields = [
        ['Gmail', 'Use game email', gameEmail],
        ['Password', 'Use Stage 2 password', '••••••••••••••']
      ];
      if (verified) {
        const digits = String(Math.floor(1000 + Math.random() * 9000));
        fields.push(['Two-step verification', 'Use game code',
          `<span class="game-code">${[...digits].map(n => `<b>${n}</b>`).join('')}</span>`]);
      }
      const prompt = retrying
        ? 'This time I’ll check the page first.'
        : 'Nila, why do they need my Gmail password?';
      show(10, retrying ? 'card-login retrying' : 'card-login', 'hold confused', prompt, {
        screen: `${onCall}<div class="preview-address">${weddingDomain}/preview</div>
          <h1>Sign in to view your cards</h1>
          <small>Tap to fill with game details.</small>
          ${fields.map(([label, action]) => `<button class="game-field">
            <b>${label}</b><span>${action}</span></button>`).join('')}
          ${verified ? '' : '<div class="verification-off"><b>Two-step verification</b>Off · Skipped in Stage 3</div>'}
          <div class="card-options">
            <button id="card-signin" disabled>Sign in</button>
            <button id="inspect-login">Inspect page</button>
          </div>`
      });
      const submit = find('#card-signin');
      const buttons = [...scene.querySelectorAll('.game-field')];
      buttons.forEach((button, i) => {
        button.onclick = () => {
          button.lastElementChild.innerHTML = fields[i][2];
          button.disabled = true;
          if (buttons.every(field => field.disabled)) {
            submit.disabled = false;
            react('hold concerned', 'Should I sign in or check first?');
          }
        };
      });
      find('#inspect-login').onclick = investigate;
      submit.onclick = exposed;
      if (retrying) find('#inspect-login').focus();
    }

    function investigate() {
      const clues = [
        ['Who sent the cards?', 'Neither of you knows this number. Call the designer using the number on your receipt.', 'Unknown WhatsApp number'],
        ['Is this a Google page?', t('The address says {0}. Why would a wedding card website need your Gmail password? Close the page.', weddingDomain), `${weddingDomain}/preview`],
        ['What could I lose?', verified
          ? 'Someone could use your password and one-time code to get into your email. Keep both private.'
          : 'You skipped two-step verification. Someone who gets your password could get into your email.',
          verified ? 'Gmail password and verification code' : 'Gmail password · Two-step verification off']
      ];
      const cyberWall = createWallCheck(10, weddingLink, 'From the wedding card designer',
        'Close the page and call the designer using a number you trust.');
      reviewConditions(10, 'Check the sign-in page', clues,
        `${onCall}${icon('padlock')}<h1>Card preview</h1>
          <ul class="call-notes">${clues.map(([, , detail]) => `<li>${detail}</li>`).join('')}</ul>
          <small>You can leave without signing in.</small>`, goBack, cyberWall);
    }

    function goBack() {
      earned.add('wedding');
      show(10, 'chat wedding-chat success wedding-won', 'happy', 'I closed the page. Let’s call the designer!', {
        screen: `${onCall}${designer}
          <div class="messages">${samples}
            <div class="safe-return">${icon('shield')}<h2>Fake page closed!</h2>
              <p>${t(retrying ? 'You spotted the trick this time!' : 'You kept your password safe.')} ${t('Call the number on your receipt.')}</p>
              <strong>${t('+{0} points', awards.wedding)}</strong>
            </div>
          </div>`,
        // On tablets, Continue can appear under the previous button during a double-click.
        after: event => { if (event.detail < 2) kycMessage(); }
      });
    }

    function exposed() {
      retrying = true;
      show(10, 'danger card-exposed', 'scared', 'Oh no! That sign-in page was fake!', {
        screen: `${hacker}<h1>They tricked me!</h1>
          <p>${verified ? 'The scammer got my game email, password and verification code.'
            : 'The scammer got my game email and password.'}</p>
          <strong>0 points this time<br>Nothing left the game.</strong>
          <p>In real life, go straight to your Google Account. Change your password right away. Sign out of devices you don’t know.</p>`,
        after: preview
      });
      find('.next').innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true">
        <path d="M4 11A10.5 10.5 0 1 1 6 21M4 4V11H11"/></svg>${t('Retry')}`;
    }
  }

  function kycMessage() {
    const address = '<div class="preview-address">yonoretail.sbii.bank.in</div>';
    show(11, 'kyc-sms', 'hold confused', 'SBI? Will they really block my account today?', {
      screen: `<div class="kyc-sender">${icon('envelope')}<b>SBI · SMS</b></div>
        <div class="kyc-message">
          <p>Dear customer, your SBI bank account will be blocked today due to incomplete KYC. Update immediately via this link or call 98XXXXXXXX.</p>
          <button id="kyc-link">${kycLink}</button>
        </div>
        <small>Tap the link to see what happens in the game. In real life, open your bank app yourself.</small>`
    });
    find('#kyc-link').onclick = openPage;

    function openPage() {
      const fields = [['Account number', '•••• 4821'], ['Banking password', '••••••••'], ['OTP', '••••••']];
      show(11, 'card-login kyc-form', 'hold confused', 'Why do they want my password and OTP?', {
        screen: `${address}<h1>Update KYC</h1>
          <small>Tap to fill with game details.</small>
          ${fields.map(([label]) => `<button class="game-field"><b>${label}</b><span>Tap to fill</span></button>`).join('')}
          <button id="kyc-submit" disabled>Submit details</button>
          <button id="inspect-kyc">Inspect page</button>`
      });
      const buttons = [...scene.querySelectorAll('.game-field')];
      const submit = find('#kyc-submit');
      buttons.forEach((button, i) => {
        button.onclick = () => {
          button.lastElementChild.textContent = fields[i][1];
          button.disabled = true;
          submit.disabled = !buttons.every(field => field.disabled);
          if (!submit.disabled) react('hold confused', 'Wait… should I check before sending?');
        };
      });
      find('#inspect-kyc').onclick = inspectKyc;
      submit.onclick = lostMoney;
    }

    function inspectKyc() {
      const checks = [
        ['What is KYC?', 'KYC is how a bank checks who you are. A scammer can use the bank’s name to fool you.'],
        ['Why the hurry?', '“Blocked today” is meant to scare you. Don’t call the number in the SMS.'],
        ['Is the spelling right?', 'Look closely. SBI is written as sbii with an extra i. A familiar-looking address can be fake.'],
        ['Why ask for an OTP?', 'An OTP can approve a payment. Never enter your password or OTP on a page from an SMS.']
      ];
      const wall = createWallCheck(11, kycLink, 'From the KYC message', 'Close this page. Check with your bank directly.');
      reviewConditions(11, 'Check the KYC message', checks,
        `${address}<h1>Update KYC</h1><ul class="call-notes">
          <li>SBI · SMS</li><li>Account blocked today?</li>
          <li>yonoretail.sb<mark>ii</mark>.bank.in</li><li>Banking password + OTP</li></ul>`,
        safe, wall, ['wedding-review', 'Is this really my bank?', 'That extra i! I’ll close this page.', 'Close the fake page']);
    }

    function safe() {
      earned.add('kyc');
      show(11, 'success', 'happy', 'I’ll check with my bank directly.', {
        screen: `${icon('shield')}<h1>Fake page closed!</h1>
          <p>You closed the page without sending any details. Open the official YONO app yourself or visit your branch to check your KYC.</p>
          <strong>${t('+{0} points', awards.kyc)}</strong>`,
        after: courierCall
      });
    }

    function lostMoney() {
      show(11, 'danger card-exposed', 'scared', '₹5,000 gone! What do I do now?', {
        screen: `${hacker}<h1>−₹5,000</h1>
          <p>The scammer used the bank details and OTP to take money from the stickman’s account.</p>
          <strong>Only in the game. No real money moved.</strong>
          <p>Call your bank and 1930 immediately. Ask someone you trust to stay with you.</p>`,
        after: recovery
      });
      find('.next').textContent = t('What can I do now?');
    }

    function recovery() {
      const steps = [
        ['Call the bank now', 'Use the number on your bank card. Report the payment, ask the bank to block access and get a complaint number.'],
        ['Call 1930 right away', 'In India, call 1930 immediately. Tell them the amount, time and transaction ID. Keep the complaint number. Don’t wait to collect every screenshot.'],
        ['Save the evidence', 'Keep the SMS, sender number, screenshots and bank alert. Save the transaction ID. Never share passwords, PINs or OTPs.'],
        ['Report to cyber police', 'Use your complaint number to complete the report at cybercrime.gov.in within 24 hours. Take the evidence to your local cyber police station for help.'],
        ['Protect your account', 'Change your banking password through the official app. Check for other payments. Don’t pay anyone who promises to get your money back.'],
        ['Talk to someone', 'You don’t have to face this alone. Tell a friend or family member what happened. Ask them to help you make the calls.']
      ];
      reviewConditions(11, 'What to do now', steps,
        `<h1>Bank alert</h1><div class="kyc-debit">−₹5,000</div>
          <p>Account ••4821 · 10:42 AM</p><b>Transaction ID · GAME4821</b>
          <p>Call the bank and 1930 now.</p><b>cybercrime.gov.in</b>
          <small>This game makes no calls or reports.</small>`,
        courierCall, null, ['wedding-review', 'I’m scared. Can someone help me?', 'I can ask for help and report it.', 'Continue']);
    }
  }

  function courierCall() {
    // Only masked text appears in the story. No phone links or device actions.
    const codes = '<b class="courier-codes">*401*98XXXXXXXX<br>*21*98XXXXXXXX</b>';
    const caller = `<svg class="actor red-caller" viewBox="0 0 300 370" aria-hidden="true">
      <path stroke-width="2" opacity=".6" d="M38 346Q155 338 265 346M75 352H235M112 358H179"/>
      <path d="M151 135L149 232Q126 263 95 337L79 338M149 232Q180 265 199 337L215 338"/>
      <path d="M150 166Q88 221 69 117M151 166Q219 225 226 176"/>
      <path fill="currentColor" stroke-width="3" d="M159 136Q199 152 264 119L250 138L280 148Q217 169 159 148Z"/>
      <path fill="#210f28" d="M83 107Q92 38 147 16Q206 35 222 108Q157 174 83 107Z"/>
      <path fill="#0b0d23" d="M97 109Q111 65 148 57Q188 60 207 111Q151 178 97 109Z"/>
      <path fill="currentColor" stroke="none" d="M115 83L144 95Q123 112 115 83M187 83L158 95Q179 112 187 83"/>
      <path stroke-width="4" d="M135 113Q151 127 169 109"/>
      <path stroke-width="4" fill="currentColor" d="M118 133Q152 150 182 132L184 149Q151 163 117 149Z"/>
      <g transform="rotate(-18 76 100)" stroke-width="4">
        <rect x="59" y="66" width="34" height="65" rx="6" fill="#16152b"/>
        <circle cx="69" cy="76" r="2"/><path d="M24 93H40M29 70L42 78M28 114L42 107"/>
      </g>
      <g transform="rotate(9 223 175)" stroke-width="4" fill="#391a30">
        <rect x="191" y="150" width="68" height="53" rx="3"/><path d="M216 151V172L225 166L234 172V151M200 192H215"/>
      </g>
    </svg>`;
    const lines = [
      ['A parcel for me?', 'Hello, sir! Flipkart delivery. I have your cash-on-delivery order.'],
      ['But I didn’t order anything!', 'I’ll come this afternoon. Can you give me your full address?'],
      ['A code to cancel a parcel?', 'No problem, sir. I’ll cancel it. Just dial one of these codes to confirm.']
    ];
    show(12, 'dialing', 'hold', 'Who’s calling me?', {
      screen: `<div class="portrait">?</div><h1>Unknown caller</h1><div class="ring">Incoming call…</div>
        <button id="answer-courier">Answer call</button>`
    });
    find('#answer-courier').onclick = () => talk(0);

    function talk(i) {
      const [reply, request] = lines[i];
      const last = i === lines.length - 1;
      scene.className = 'courier-split';
      scene.innerHTML = `
        <div class="courier-side hold confused">
          <div class="speech">${bubble(reply)}</div>${document.querySelector('#actor').innerHTML}
          <b>You</b>
        </div>
        <div class="courier-side scammer">
          <div class="speech">${bubble(request)}</div>${caller}
          <b>Fake courier</b>
        </div>
        <div class="courier-controls">
          ${last ? codes : '<div class="sound" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'}
          ${next}
        </div>`;
      translateTemplate(scene);
      const button = find('.next');
      if (last) button.textContent = t('End call');
      button.onclick = () => last ? decide() : talk(i + 1);
      scene.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }

    function decide() {
      show(12, 'courier-choice', 'hold confused', 'Should I dial the code he gave me?', {
        screen: `<b class="ended">Call ended</b><h1>Cancel delivery?</h1>${codes}
          <small>Game only. Never try these codes on your phone.</small>
          <button id="dial-courier">Dial the code</button>
          <button id="check-orders">Check my Flipkart orders</button>`
      });
      find('#check-orders').onclick = () => {
        earned.add('courier');
        show(12, 'success', 'happy', 'No order. Nothing to cancel!', {
          screen: `${icon('shield')}<h1>My orders</h1><b>No deliveries due</b>
            <p>You checked the app yourself. You kept your address private and didn’t dial the code.</p>
            <strong>${t('+{0} points', awards.courier)}</strong>`,
          after: () => explain(false)
        });
      };
      find('#dial-courier').onclick = forwardedCall;
    }

    function forwardedCall() {
      scene.className = 'courier-split forwarded-call';
      scene.innerHTML = `
        <div class="bank-route">
          <h1>Bank OTP call</h1>
          <div class="call-path" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <path fill="currentColor" d="M5 3H11L14 11L10 14Q12 19 18 22L21 18L29 21V27Q29 30 24 29Q5 25 3 7Q3 3 5 3Z"/>
            </svg>
          </div>
        </div>
        <div class="courier-side hold confused">
          <div class="speech">${bubble('Why didn’t my phone ring?')}</div>
          ${document.querySelector('#actor').innerHTML}
          <b>Your phone · Silent</b>
        </div>
        <div class="courier-side scammer">
          <div class="speech">${bubble('I can hear his bank’s OTP!')}</div>
          ${caller}
          <b>Scammer · Call answered</b>
        </div>
        <div class="courier-controls">
          <p>With call forwarding on, the bank’s call went to the scammer instead of you.</p>
          <small>0 points. Your real phone settings haven’t changed.</small>
          <button id="replay-forward">Watch again</button>${next}
        </div>`;
      translateTemplate(scene);
      find('#replay-forward').onclick = forwardedCall;
      find('.next').onclick = () => explain(true);
      scene.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }

    function explain(dialed) {
      const checks = [
        ['Did I order anything?', 'Open Flipkart yourself and check My Orders. If you need help, use support in the app. Keep your address private.'],
        ['What was the trick?', 'The caller wanted to turn on call forwarding. If it’s on for all calls, your calls go to another number. Codes vary and may not work.'],
        ['Which codes are at risk?', 'A scammer could hear a bank OTP or WhatsApp code read out in a call. Call forwarding alone doesn’t redirect SMS messages.'],
        ['What if I dialed it?', 'Check Call forwarding in your phone’s call settings. Turn off any forwarding you didn’t set up. Ask your mobile operator for help and have a friend call to test it.'],
        ['What if money is missing?', 'Call your bank and 1930 immediately. Save the caller’s number and report the fraud at cybercrime.gov.in.']
      ];
      if (dialed) checks.unshift(checks.splice(3, 1)[0]);
      reviewConditions(12, 'The courier trick', checks,
        `<b class="ended">Call ended</b><h1>Call forwarding</h1>
          <p>Someone else could receive your calls.</p>
          <b>Never dial a code to cancel a delivery.</b>`,
        trafficFine, null, ['wedding-review', dialed ? 'How do I get my calls back?' : 'What was he trying to do?',
          'I’ll check my orders in the app.', 'Continue']);
    }
  }

  // Scene 16. All files, permissions, vehicle records and reports are props.
  function trafficFine() {
    const file = 'MVD_eChallan_KL11.apk';
    const stamp = time => `<b class="fine-time">${time}</b>`;
    const sender = `<div class="chat-header">
      <span class="mvd-badge" aria-label="Kerala MVD">★<b>MVD</b></span>
      <div><h1>+91 98XXX XXXXX</h1><small>WhatsApp · Unknown number</small></div></div>`;
    const time = '9:31 PM';
    const cancel = '<button class="fine-cancel">Cancel</button>';

    // All device screens are game artwork. No file, Android intent or device permissions.
    function room(night, step = 0) {
      const events = [
        ['A silent phone', 'Stickman is asleep. The hidden app is still running. He also allowed it to read messages and notifications.'],
        ['A payment he never made', 'Far away, a scammer uses stolen payment details to start a transfer. The bank sends Stickman a six-digit code.'],
        ['The missing SMS', 'The app shares the bank code with the scammer and hides the message. Stickman sees no alert.'],
        ['Three payments', 'Three payments of ₹15,000 each leave his account. He loses ₹45,000 while he sleeps.'],
        ['The file spreads', 'The scammer uses his WhatsApp account to send the same APK to 20 people in his family group.']
      ];
      const [title, detail] = night ? events[step] : [
        'After dinner', 'Stickman is reading a book.'];
      const evidence = ['', '₹15,000', 'OTP · ••••••', '−₹45,000', file + ' × 20'];
      show(13, 'fine-room ' + (night ? 'fine-night' : 'fine-evening'), '', '');
      scene.innerHTML = `
        <div class="fine-picture">
          ${document.querySelector(night ? '#fine-bedroom' : '#fine-lounge').innerHTML}
        </div>
        <div class="fine-story" aria-live="polite">
          ${stamp(night ? '2:15 AM' : '9:30 PM')}
          ${night ? hacker : ''}
          <h1>${title}</h1><p>${detail}</p>
          ${night && step ? `<b class="fine-evidence">${evidence[step]}</b>` : ''}
          ${next}
        </div>`;
      translateTemplate(scene);
      const button = find('.next');
      if (!night) {
        const picture = find('.fine-picture');
        button.hidden = true;
        button.textContent = t('Read message');
        setTimeout(() => {
          if (!picture.isConnected) return;
          scene.classList.add('fine-buzz');
          find('.fine-time').textContent = time;
          find('.fine-story p').textContent = t('His phone buzzes on the coffee table. A new WhatsApp message!');
          button.hidden = false;
        }, 2600);
        button.onclick = () => {
          button.disabled = true;
          scene.classList.replace('fine-buzz', 'fine-pickup');
          setTimeout(() => { if (picture.isConnected) message(); }, 1050);
        };
      } else {
        button.onclick = step === events.length - 1 ? morning : () => room(true, step + 1);
      }
    }

    function message() {
      show(13, 'chat fine-chat', 'hold confused', 'What? I didn’t jump a signal today. Let me see the photo.', {
        screen: `${sender}<div class="messages">
          <div class="fine-notice">
            <b>NOTICE: Traffic Violation Alert</b>
            <span>Vehicle Reg: KL-11-XX-XXXX</span>
            <span>Offense: Signal Jumping / Over-speeding</span>
            <strong>Fine Amount: ₹1,500</strong>
            <span>Download the attached official challan receipt to view photographic evidence and pay within 24 hours to avoid license suspension.</span>
            <span class="fine-hint" id="fine-hint">Tap the APK below to see the phone warning.</span>
            <button id="fine-file" aria-describedby="fine-hint"><b>${file}</b> · 3.8 MB</button>
            <small>${time}</small>
          </div>
          <button id="fine-inspect">Inspect message</button></div>`
      });
      find('#fine-file').onclick = warningScreen;
      find('#fine-inspect').onclick = inspectFine;
    }

    function inspectFine() {
      const checks = [
        ['Who sent this?', 'The number is unknown. Anyone can copy the MVD badge and use it as a profile picture.'],
        ['Where is the photo?', 'The file ends in .apk. It installs an Android app. It isn’t a photo or a PDF.'],
        ['Why only 24 hours?', 'The threat of losing your licence is meant to make you rush. Stop and check first.'],
        ['Why change my settings?', 'A traffic photo should never need permission to install an app. Cancel the warning and leave unknown installs off.'],
        ['How do I check the fine?', 'Type echallan.parivahan.gov.in into your browser yourself. Check your vehicle there before paying anything.']
      ];
      reviewConditions(13, 'Check the challan', checks,
        `${sender}<ul class="call-notes"><li>+91 98XXX XXXXX</li><li>MVD_eChallan_KL11<mark>.apk</mark></li>
          <li>Pay within 24 hours</li><li>Install unknown apps</li><li>KL-11-XX-XXXX · ₹1,500</li></ul>`,
        () => {
          earned.add('challan');
          show(13, 'success', 'happy', 'Good catch! I’ll check the official site myself.', {
            screen: `${icon('shield')}<h1>Fake challan rejected</h1>
              <p>You didn’t install the app. Block and report the sender on WhatsApp.</p>
              <b>echallan.parivahan.gov.in</b><strong>${t('+{0} points', awards.challan)}</strong>`,
            after: results
          });
        }, null, ['wedding-review fine-check', 'Is this really from the MVD?', 'That’s an app, not a photo!', 'Reject message']);
    }

    function warningScreen() {
      show(13, 'fine-device', 'hold concerned', 'Why would a government file need extra settings?', {
        screen: `${stamp(time)}<b class="fine-alert">!</b><h1>Install unknown apps</h1>
          <p>For your security, your phone is not allowed to install unknown apps from this source.</p>
          <div class="choices">${cancel}<button id="fine-settings">Settings</button></div>`
      });
      find('.fine-cancel').onclick = inspectFine;
      find('#fine-settings').onclick = settings;
    }

    function settings() {
      show(13, 'fine-device', 'hold confused', 'I only wanted to see a photo…', {
        screen: `${stamp(time)}<h1>Install unknown apps</h1><b>WhatsApp</b>
          <button id="fine-toggle" role="switch" aria-checked="false">Allow from this source</button>
          <small>Changing this setting can put your phone at risk. This game cannot change it.</small>
          <div class="fine-access" hidden><b>${file}</b><p>This app also asks to read messages and notifications.</p></div>
          <div class="choices">${cancel}<button id="fine-install" disabled>Install</button></div>`
      });
      const toggle = find('#fine-toggle');
      const install = find('#fine-install');
      toggle.onclick = () => {
        const on = toggle.getAttribute('aria-checked') !== 'true';
        toggle.setAttribute('aria-checked', String(on));
        install.disabled = !on;
        find('.fine-access').hidden = !on;
      };
      find('.fine-cancel').onclick = inspectFine;
      install.onclick = installed;
    }

    function installed() {
      show(13, 'fine-device', 'hold', 'Let’s see that photo.', {
        screen: `${stamp('9:33 PM')}<h1>App installed</h1><b>${file}</b>
          <button id="fine-open">Open</button>`
      });
      find('#fine-open').onclick = () => {
        show(13, 'fine-device fine-login', 'hold', 'Is it signing me in?', {
          screen: `<div class="mvd-badge">★<b>MVD</b></div>
            <h1>MVD e-Challan</h1><b>Vehicle login</b>
            <div class="fine-plate">KL-11-XX-XXXX</div>
            <div class="fine-spinner" aria-hidden="true"></div><p role="status">Signing in…</p>`
        });
        const login = find('.fine-spinner');
        setTimeout(() => { if (login.isConnected) homeScreen(); }, 3000);
      };
    }

    function homeScreen() {
      const apps = [
        ['Camera', 'camera'], ['Clock', 'clock'], ['Contacts', 'person'], ['Files', 'folder'],
        ['Gallery', 'picture'], ['Gmail', 'mail'], ['Maps', 'pin'], ['Messages', 'message'],
        ['Music', 'music'], ['Phone', 'phone'], ['Settings', 'settings'], ['WhatsApp', 'chat']
      ];
      const tile = ([label, id]) => `<div class="app-tile">
        <svg viewBox="0 0 48 48" aria-hidden="true"><use href="#app-${id}"/></svg>
        <span>${label}</span></div>`;
      const status = `<div class="fine-status"><b>9:33</b><svg viewBox="0 0 62 15" aria-hidden="true">
        <path fill="currentColor" d="M0 13L13 1V13ZM18 5Q26-2 35 5L26 14Z"/>
        <rect x="41" y="3" width="17" height="10" rx="2" fill="none" stroke="currentColor"/>
        <path stroke="currentColor" stroke-width="6" d="M43 8h12m4 0h2"/></svg></div>`;
      show(13, 'fine-home', 'hold confused', 'It closed! Where’s the MVD app?', {
        screen: `${status}<div class="fine-clock">9:33<small>PM</small></div>
          <div class="fine-apps">${[4, 5, 6, 10].map(i => tile(apps[i])).join('')}</div>
          <button id="fine-drawer">Check all apps</button>
          <div class="fine-apps fine-dock">${[9, 7, 11, 0].map(i => tile(apps[i])).join('')}</div>`
      });
      find('#fine-drawer').onclick = () => {
        show(13, 'fine-drawer', 'hold confused', 'Where is it?', {
          screen: `${status}<h1>All apps</h1>
            <div class="fine-apps">${apps.map(tile).join('')}</div>
            <div class="fine-search" role="status">Looking for MVD…</div>`
        });
        const search = find('.fine-search');
        setTimeout(() => {
          if (!search.isConnected) return;
          search.textContent = t('No MVD icon found');
          react('hold concerned', 'No MVD icon? I think the app is deleted.');
          find('.player').insertAdjacentHTML('beforeend', next);
          translateTemplate(find('.next'));
          find('.next').onclick = bedtime;
        }, 1800);
      };
    }

    function bedtime() {
      show(13, 'fine-room fine-night fine-bedtime', '', '');
      scene.innerHTML = `<div class="fine-picture">${document.querySelector('#fine-bedroom').innerHTML}</div>
        <div class="fine-story">${stamp('10:00 PM')}<h1>Time for bed</h1>
          <p>Stickman locks his phone and goes to sleep.</p>${next}</div>`;
      translateTemplate(scene);
      find('.next').onclick = () => room(true);
    }

    function morning() {
      show(13, 'fine-device fine-morning', 'scared', '₹45,000 gone? I was asleep!', {
        screen: `${stamp('7:00 AM')}<h1>Inbox · Bank alerts</h1><p>Over morning tea, Stickman sees three emails.</p>
          <div class="fine-debits">${['2:15', '2:16', '2:17'].map(at => `<b>${at} AM <span>−₹15,000</span></b>`).join('')}</div>
          <strong>−₹45,000</strong><button id="fine-cousin">Cousin calling…</button>`
      });
      find('#fine-cousin').onclick = () => phoneConversation('Your cousin', 'C', [
        ['mother', 'Hey, did you send an MVD file to our family group last night?'],
        ['friend', 'No! I was asleep. Did anyone open it?'],
        ['mother', 'I didn’t. Has your phone been hacked?'],
        ['friend', 'I installed a traffic fine app. Now ₹45,000 is missing!'],
        ['mother', 'I’ll warn the family. Use Nila’s phone to call your bank and 1930 now.'],
        ['friend', 'Thanks! I’ll call right away.']
      ], recovery, true);
    }

    function recovery() {
      const steps = [
        ['Stop the connection', 'Turn off mobile data and Wi-Fi on the affected phone. Use another trusted phone for the next steps. Ask someone to help you.'],
        ['Call the bank and 1930 now', 'Tell the bank about all three payments. Ask it to block further payments. Call 1930 right away and keep the complaint number.'],
        ['Warn the family', 'Call your family from a safe phone. Ask everyone to avoid the attachment and stop sharing it. Anyone who installed it should get help too.'],
        ['Keep proof and report', 'Save the sender’s number, message, alerts and transaction IDs. Report at cybercrime.gov.in or take the evidence to the cyber police.'],
        ['Secure your accounts', 'On a safe device, change your banking and email passwords. Review WhatsApp linked devices and sign out any you don’t recognise.'],
        ['Clean the phone', 'Turn off unknown app installs. Check installed apps in Settings and run Google Play Protect. Get trusted help removing the app before banking on this phone again.'],
        ['Where could I have stopped?', 'A missing icon doesn’t mean the app is gone. Cancel the install warning and check echallan.parivahan.gov.in yourself.']
      ];
      reviewConditions(13, 'What to do now', steps,
        `<h1>Fake challan</h1><b>−₹45,000</b><p>Use another phone. Call your bank and 1930 now.</p>
          <b>cybercrime.gov.in</b><small>This game makes no calls or reports.</small>`,
        results, null, ['wedding-review', 'Nila, can you help me report this?', 'We can do this together.', 'See my score']);
    }
    room(false);
  }

  function success(key) {
    earned.add(key);
    const scenes = {
      password: [2, 'My password passed all six checks!', 'Strong password', verification],
      verification: [3, 'Now I need a code and my password.', 'Two-step verification is on', inbox],
      report: [5, 'I checked the link and reported the email.', 'Fake prize spotted!', moneyRequest],
      whatsapp: [6, 'One call helped me keep my ₹1,000!', 'Fake request reported', videoStory],
      safety: [8, 'I reported the threats and asked for help.', 'You took both safe steps', digitalArrest],
      arrest: [9, 'I hung up and reported the fake officer.', 'You kept your money safe', weddingCards]
    };
    const [stage, line, title, after] = scenes[key];
    show(stage, 'success ' + key + '-won', 'happy', line, {
      screen: `${key === 'report' ? `<div class="blocked">${icon('envelope')}</div>` : ''}
        ${icon('shield')}<h1>${title}</h1>
        ${key === 'report' ? '<p>A fake message that tries to steal your details is called phishing.</p>' : ''}
        ${key === 'whatsapp' ? '<p>You called Rahul’s mother and reported the scam.</p>' : ''}
        ${key === 'arrest' ? '<p>In India, report scams at cybercrime.gov.in. If you lost money, call 1930 right away. This game sends no report.</p>' : ''}
        <strong>${t('+{0} points', awards[key])}</strong>`,
      after
    });
  }

  function saveBestScore() {
    try {
      // Keep earlier scores on their original scales.
      const key = 'cd_sim_stickman_best_285';
      const best = localStorage.getItem(key);
      if (best === null || score() > Number(best)) localStorage.setItem(key, String(score()));
    } catch {
      // The game can still finish when browser storage is disabled.
    }
  }

  function results() {
    const practice = skipped.size > 0;
    if (!practice) saveBestScore();

    function lesson(key, title, advice) {
      // Some lessons combine separate decisions into one score.
      const keys = Array.isArray(key) ? key : [key];
      const earnedPoints = keys.reduce((sum, id) => sum + pointsFor(id), 0);
      const possible = keys.reduce((sum, id) => sum + awards[id], 0);
      const label = skipped.has(keys[0]) ? t('{0} · Skipped', t(title)) : title;
      return `<dt>${label}<b>${earnedPoints} / ${possible}</b></dt><dd>${advice}</dd>`;
    }
    show(stages.length, 'results', 'happy', practice ? 'Let’s review the scenes!' : 'We did it! Let’s see what we learned.', {
      note: `<h1>${practice ? 'Practice score' : 'Your score'}</h1>
        ${practice ? '<p>You skipped a scored scene. This run won’t change your saved progress.</p>' : ''}
        <div class="total">${score()} / ${maximum}</div>
        <h2>What to remember</h2>
        <dl>
          ${lesson('password', 'Strong password', 'Use a different long password for each account.')}
          ${lesson('verification', 'Two-step verification', earned.has('verification')
            ? 'Keep your sign-in code private.'
            : 'You skipped this step. A code adds protection if someone gets your password.')}
          ${lesson('report', 'Fake prize email', 'Check the offer in the app. Report the fake email.')}
          ${lesson('whatsapp', 'Money request', 'Call your friend on a saved number before sending money.')}
          ${lesson(['decline', 'inspectedDecline'], skipped.has('decline') ? 'Video call' : earned.has('decline') ? 'Video call declined' : 'Video call answered',
            t('Decline the stranger’s call for {0} points. Check the clues first for {1} more.', awards.decline, awards.inspectedDecline))}
          ${lesson('safety', 'Blackmail', 'Save the threats, report them and tell someone you trust.')}
          ${lesson('arrest', 'Fake police call', 'Hang up. Don’t pay. Report the caller.')}
          ${lesson('wedding', 'Wedding card link', 'Close the fake sign-in page. Call the designer on a number you trust.')}
          ${lesson('kyc', 'Fake KYC message', earned.has('kyc')
            ? 'Skip SMS links. Check KYC in your bank app or at your branch.'
            : 'If money is taken, call your bank and 1930 immediately. Save the evidence and report it at cybercrime.gov.in.')}
          ${lesson('courier', 'Fake courier call', 'Check orders in the app. Never dial a code for a caller. Check call forwarding if you already did.')}
          ${lesson('challan', 'Fake traffic fine', 'Never install a WhatsApp APK to check a fine. Visit echallan.parivahan.gov.in yourself.')}
        </dl>
        <button id="replay">Play again</button><a href="index.html">Return to Simulation Lab</a>`
    });
    find('#replay').onclick = chooseLanguage;
  }

  chooseLanguage();
})();
