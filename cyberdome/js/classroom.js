(() => {
  'use strict';

  const dialog = document.querySelector('#classroom');
  const get = selector => dialog.querySelector(selector);
  const player = get('.class-player');
  const audio = get('audio');
  const picker = get('#class-picker');
  const change = get('#class-language');
  const slide = get('#class-slide');
  const expand = get('#class-expand');
  const error = get('#class-error');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-width: 620px) and (orientation: portrait)');

  // These are board summaries. Each recording has its own timeline.
  // [start in seconds, topic, heading, takeaway, walk across the board]
  const config = typeof classroomLesson === 'undefined' ? null : classroomLesson;
  const slug = config?.slug || 'phishing';
  const male = Boolean(config?.male);
  const mouthX = male ? 338 : 166;
  const mouthY = male ? 214 : 159;
  const lessons = config?.slides || {
    en: [
      [0, 'Cyber safety', 'Phishing', 'How would you spot a fake message?'],
      [12, 'The trick', 'A familiar name', 'Scammers pretend to be someone you trust.'],
      [30, 'SMS & WhatsApp', 'Real or fake?', '“Update KYC now or your account will be blocked.”', true],
      [43, 'Traffic fines', 'Check the source', 'Open the official portal yourself.'],
      [50, 'Attachments', 'Watch for .apk', 'A wedding card or a receipt should not install an app.'],
      [60, 'Warning signs', 'Fear. Urgency. Greed.', 'The message wants you to act before you think.', true],
      [70, 'What’s at risk?', 'Your money and data', 'A fake site can steal details. A harmful app can access your phone.'],
      [84, '01  /  Stay safe', 'Pause and check', 'Verify the message in the official app or call a number you trust.'],
      [105, '02  /  Stay safe', 'Skip unknown apps', 'Don’t download APK files sent over WhatsApp.', true],
      [117, '03  /  Stay safe', 'Keep codes private', 'Never share your OTP, PIN or password with a caller.'],
      [134, 'Lost money?', 'Act quickly', 'Tell someone you trust. Call your bank immediately.', true],
      [142, 'Report fraud in India', 'Call 1930', 'cybercrime.gov.in'],
      [157, 'Remember', 'Pause. Check. Report.', 'Share these tips with your family.']
    ],
    ml: [
      [0, 'സൈബർ സുരക്ഷ', 'ഫിഷിംഗ്', 'വ്യാജ മെസേജ് എങ്ങനെ തിരിച്ചറിയാം?'],
      [14, 'എന്താണ് ഫിഷിംഗ്?', 'പരിചയമുള്ള പേര്', 'ബാങ്കിന്റെയോ സർക്കാർ സ്ഥാപനത്തിന്റെയോ പേരിൽ തട്ടിപ്പുകാർ മെസേജ് അയക്കാം.'],
      [36, 'എസ്‌എംഎസ് • വാട്സ്ആപ്പ്', 'ഇത് സത്യമാണോ?', '“ഉടൻ കെവൈസി പുതുക്കൂ. ഇല്ലെങ്കിൽ അക്കൗണ്ട് ബ്ലോക്കാകും.”', true],
      [50, 'ട്രാഫിക് പിഴ', 'ലിങ്ക് തുറക്കണോ?', 'പിഴയുണ്ടോ എന്ന് ഔദ്യോഗിക സൈറ്റിൽ നേരിട്ട് നോക്കൂ.'],
      [58, 'ഫയലുകൾ', '.apk ശ്രദ്ധിക്കൂ', 'കല്യാണക്കുറി കാണാൻ ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യേണ്ടതില്ല.'],
      [68, 'അപകട സൂചനകൾ', 'എന്തിനാ ഇത്ര തിടുക്കം?', 'പേടിപ്പിച്ചോ മോഹിപ്പിച്ചോ നമ്മളെക്കൊണ്ട് ലിങ്കിൽ ക്ലിക്ക് ചെയ്യിക്കും.', true],
      [84, 'എന്താണ് അപകടം?', 'പണം നഷ്ടപ്പെടാം', 'ബാങ്ക് വിവരങ്ങൾ തട്ടിപ്പുകാരുടെ കയ്യിൽ എത്താം.'],
      [100, 'സുരക്ഷിതരാകാം', 'ആദ്യം പരിശോധിക്കൂ', 'ബാങ്കിന്റെ ആപ്പ് തുറന്ന് നോക്കൂ. സംശയമുണ്ടെങ്കിൽ നേരിട്ട് വിളിക്കൂ.', true],
      [126, 'സുരക്ഷിതരാകാം', 'അറിയാത്ത ആപ്പുകൾ വേണ്ട', 'വാട്സ്ആപ്പിൽ വരുന്ന APK ഫയലുകൾ ഡൗൺലോഡ് ചെയ്യരുത്.'],
      [134, 'ഓർത്തിരിക്കൂ', 'ഒടിപിയും പിന്നും', 'ആരോടും പറയരുത്. പണം പോയാൽ ഉടൻ ബാങ്കിൽ വിളിക്കൂ.'],
      [143, 'പണം നഷ്ടപ്പെട്ടാൽ', '1930 ൽ വിളിക്കൂ', 'cybercrime.gov.in', true],
      [161, 'ജാഗ്രത പാലിക്കൂ', 'വീട്ടിലും പറയൂ', 'എല്ലാവർക്കും നന്ദി.']
    ]
  };

  const teacher = get('.class-teacher');
  const body = get('#class-body');
  const mouth = get('#class-mouth');
  const eyes = get('#class-eyes');
  const head = get('#class-head');
  const point = get('#class-point');
  const gesture = get('#class-gesture');
  const legs = [get('#leg-a'), get('#leg-b')];
  const turn = (part, angle, x, y) => part.setAttribute('transform', `rotate(${angle} ${x} ${y})`);
  let language, lastSlide, frame;

  function draw() {
    const time = audio.currentTime;
    const cues = lessons[language];
    const index = cues.findLastIndex(cue => time >= cue[0]);
    const [at, topic, title, advice, crossing] = cues[index];
    const left = cues.slice(0, index + 1).filter(cue => cue[4]).length % 2 === 1;
    const travel = !reduced.matches && crossing ? Math.min(1, (time - at) / 4) : 1;
    const walking = travel < 1;

    const toward = left ? -1 : 1;
    const distance = portrait.matches ? 26 : 29;
    const span = walking ? teacher.parentElement.clientWidth * distance * 10 / teacher.clientHeight : 0;
    const gait = classMotion.walk(legs, travel, toward * span / (male ? .91 : 1), 8, false, male);
    const position = 50 + toward * distance * (2 * gait.position - 1);
    teacher.style.left = position + '%';
    teacher.style.transform = 'translateX(-50%)';
    dialog.classList.toggle('class-left', left);
    slide.style.opacity = walking ? Math.max(0, travel * 6 - 5) : 1;
    if (lastSlide !== index) {
      slide.querySelector('small').textContent = topic;
      slide.querySelector('h2').textContent = title;
      slide.querySelector('p').textContent = advice;
      lastSlide = index;
    }
    const {swing, weight: stride, bob} = gait;
    const energy = classMotion.voice((config?.speech || phishingSpeech)[language], audio);
    classMotion.speak(mouth, mouthX, mouthY, energy);
    body.setAttribute('transform', `translate(0 ${bob})`);
    // Lower the pointer while crossing, then gesture with the hand nearest the board.
    const presentingRight = position < 50;
    const pulse = reduced.matches ? 0 : Math.sin(time * 2.3);
    const blink = !reduced.matches && time % 4.7 > 4.55;
    const eyeY = male ? 173 : 119;
    eyes.setAttribute('transform', blink ? `translate(0 ${eyeY}) scale(1 .09) translate(0 ${-eyeY})` : '');
    turn(head, reduced.matches ? 0 : pulse * 2 + energy * 2, male ? 334 : 176, male ? 253 : 200);
    if (male) {
      // Mirror the whole figure at rest so the raised pointer faces the board.
      const facing = position < 50 ? 1 : -1;
      body.setAttribute('transform', `translate(${facing === 1 ? 0 : 340} ${bob}) scale(${facing} 1)`);
      turn(point, 3 * pulse + stride * 8 + swing * 5, 396, 315);
      turn(gesture, 2 * pulse - swing * 5, 246, 302);
      return;
    }
    const pointerAngle = presentingRight ? -62 + pulse * 3 : 7 + pulse * 6;
    turn(point, (1 - stride) * pointerAngle - 63 * stride + swing * 10, 144, 227);
    turn(gesture, (1 - stride) * -pulse * 10 + 47 * stride - swing * 13, 215, 228);
  }

  function animate() {
    if (!language) return;
    draw();
    if (!audio.paused && !audio.ended) frame = requestAnimationFrame(animate);
  }

  function stand() {
    classMotion.walk(legs, 0, 0, 8, false, male);
    classMotion.speak(mouth, mouthX, mouthY, 0);
  }
  stand();

  function reset() {
    cancelAnimationFrame(frame);
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    language = lastSlide = null;
    dialog.classList.remove('class-left');
    picker.hidden = false;
    change.hidden = slide.hidden = player.hidden = error.hidden = true;
    teacher.removeAttribute('style');
    for (const part of [body, eyes, head, point, gesture]) part.removeAttribute('transform');
    stand();
  }

  const choices = document.querySelector('#phishing-choices');
  const lessonContent = document.querySelector('#phishing-content');
  function revealLesson() {
    choices.hidden = true;
    lessonContent.hidden = false;
  }
  document.querySelector('#open-reading').onclick = () => {
    revealLesson();
    const heading = document.querySelector('#sec-intro-' + slug);
    heading.tabIndex = -1;
    heading.focus();
  };
  document.querySelector('#open-class').onclick = () => {
    dialog.classList.add('class-session');
    dialog.showModal();
    if (document.fullscreenEnabled) get('.class-view').requestFullscreen().catch(() => {});
  };
  get('#class-close').onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    dialog.close();
  };
  dialog.addEventListener('close', reset);
  window.addEventListener('pagehide', () => dialog.close());
  change.onclick = () => {
    reset();
    picker.querySelector('button').focus();
  };
  for (const button of picker.querySelectorAll('[data-voice]')) {
    button.onclick = () => {
      language = button.dataset.voice;
      slide.lang = change.lang = language;
      change.textContent = language === 'ml' ? 'മലയാളം' : 'English';
      change.setAttribute('aria-label', language === 'ml' ? 'ഭാഷ മാറ്റുക' : 'Change language');
      picker.hidden = true;
      player.hidden = slide.hidden = change.hidden = false;
      audio.src = '../assets/classroom/' + slug + '-' + language + '.mp3';
      audio.setAttribute('aria-label', get('#class-title').textContent);
      draw();
      audio.focus({preventScroll: true});
      audio.play().catch(e => {
        if (e.name === 'AbortError' || !language) return;
        error.textContent = language === 'ml' ? 'ക്ലാസ് തുടങ്ങാൻ പ്ലേ അമർത്തൂ.' : 'Press Play to start the class.';
        error.hidden = false;
      });
    };
  }
  audio.onplaying = () => {
    error.hidden = true;
    cancelAnimationFrame(frame);
    animate();
  };
  audio.onpause = audio.onended = audio.onseeked = () => { if (language) draw(); };
  audio.onended = async () => {
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    dialog.close();
    revealLesson();
    lessonContent.querySelector('.learn-step-nav button:last-child').click();
  };
  audio.onerror = () => {
    if (!language || !audio.hasAttribute('src')) return;
    error.textContent = language === 'ml' ? 'ഓഡിയോ തുറക്കാനായില്ല. ഭാഷ വീണ്ടും തിരഞ്ഞെടുക്കൂ.' :
      'Audio could not load. Select the language again to retry.';
    error.hidden = false;
  };
  // Fullscreen the scene inside the modal. A native dialog itself cannot request fullscreen.
  expand.hidden = !document.fullscreenEnabled;
  expand.onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await dialog.querySelector('.class-view').requestFullscreen();
  };
  document.addEventListener('fullscreenchange', () => {
    expand.setAttribute('aria-label', document.fullscreenElement ? 'Exit full screen' : 'Full screen');
  });
})();
