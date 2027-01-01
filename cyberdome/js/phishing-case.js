(() => {
  'use strict';
  const stage = document.querySelector('#case-stage');
  const section = stage.closest('section');
  const audio = document.querySelector('#case-audio');
  const error = document.querySelector('#case-error');
  const teacher = document.querySelector('#classroom .class-teacher').cloneNode(true);
  // Keep the two SVG illustrations independent, including their local paint and pose references.
  teacher.querySelectorAll('[id]').forEach(part => { part.id = 'case-' + part.id; });
  teacher.querySelectorAll('use').forEach(use => use.setAttribute('href', use.getAttribute('href').replace('#', '#case-')));
  teacher.querySelectorAll('[fill^="url"], [stroke^="url"]').forEach(part => {
    for (const name of ['fill', 'stroke']) {
      const paint = part.getAttribute(name);
      if (paint?.startsWith('url')) part.setAttribute(name, paint.replace('#', '#case-'));
    }
  });
  stage.append(teacher);
  const get = selector => stage.querySelector(selector);
  const jibin = get('.jibin');
  const feet = [...jibin.querySelectorAll('.stride-leg')].map(path => path.parentElement);
  const notes = get('.case-notes');
  const address = get('code');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const timing = {
    en: { enter: 12, exit: 87, lesson: 92.272, guest: [[20.04,26.57],[31.76,46.04],[51.8,63.45],[66.47,83.24]] },
    ml: { enter: 13, exit: 106, lesson: 112.342, guest: [[23.44,31.54],[37.36,54.78],[62.48,76.47],[80.49,101.3]] }
  };
  // Each cue starts at the English and Malayalam timestamps respectively.
  const interview = [
    [0,0,'KYC phishing','Jibin’s story','കെവൈസി തട്ടിപ്പ്','ജിബിന്റെ അനുഭവം'],
    [12,13,'Meet Jibin','Secretariat employee','ജിബിൻ','സെക്രട്ടേറിയറ്റ് ജീവനക്കാരൻ'],
    [27,32,'What happened?','The banking app wouldn’t open.','എന്താണ് സംഭവിച്ചത്?','ബാങ്കിന്റെ ആപ്പ് തുറക്കാൻ പറ്റിയില്ല.'],
    [38,46,'An urgent SMS','“Update KYC or your account will be blocked.”','ഒരു മെസേജ് വന്നു','“കെവൈസി പുതുക്കിയില്ലെങ്കിൽ അക്കൗണ്ട് ബ്ലോക്കാകും.”'],
    [53,63,'A fake website','It looked like the bank’s login page.','വ്യാജ വെബ്‌സൈറ്റ്','ബാങ്കിന്റെ പേജ് പോലെ തന്നെ തോന്നി.'],
    [60,73,'Personal details','Jibin entered his login details and PAN.','സ്വകാര്യ വിവരങ്ങൾ','ജിബിൻ ലോഗിൻ വിവരങ്ങളും പാൻ നമ്പറും നൽകി.'],
    [68,83,'−₹20,000','Jibin called the bank.','−₹20,000','ജിബിൻ ബാങ്കിൽ വിളിച്ചു.'],
    [77,94,'₹40,000 lost','Two withdrawals in minutes','₹40,000 നഷ്ടമായി','മിനിറ്റുകൾക്കുള്ളിൽ രണ്ടു തവണ പണം പോയി.'],
    [84,102,'Fear and urgency','A threat can make anyone rush.','പേടിയും തിടുക്കവും','പേടിച്ചാൽ നമ്മൾ ധൃതിയിൽ തീരുമാനമെടുത്തേക്കാം.']
  ];
  const inspection = [
    [0,0,'Check the SMS','“Your SBI account will be blocked today. Update KYC now.”','എസ്‌എംഎസ് നോക്കാം','“ഇന്ന് അക്കൗണ്ട് ബ്ലോക്കാകും. ഉടൻ കെവൈസി പുതുക്കൂ.”'],
    [13,12,'Example of a fake link','Look closely at the address.','വ്യാജ ലിങ്ക്','വിലാസം ശ്രദ്ധിക്കൂ.','link'],
    [26,23,'Find the domain','Read the highlighted part before /login.','ഡൊമെയ്ൻ നോക്കൂ','/login ന് മുമ്പുള്ള മഞ്ഞ ഭാഗം ശ്രദ്ധിക്കൂ.','domain'],
    [40,38,'Familiar words','Anyone can put “SBI” or “KYC” in a name.','പരിചയമുള്ള വാക്കുകൾ','SBI, KYC എന്നൊക്കെ ആർക്കും പേരിൽ ചേർക്കാം.','domain'],
    [45,45,'Current SBI portal','Compare the full address.','ഇപ്പോഴത്തെ SBI പോർട്ടൽ','മുഴുവൻ വിലാസവും ഒത്തുനോക്കൂ.','bank'],
    [57,58,'Check the spelling','Extra words are clues. A hyphen alone proves nothing.','അക്ഷരങ്ങൾ നോക്കൂ','അധിക വാക്കുകൾ ശ്രദ്ധിക്കൂ. ഹൈഫൻ മാത്രം കണ്ടാൽ തട്ടിപ്പെന്ന് ഉറപ്പിക്കാനാവില്ല.','domain'],
    [63,64,'Who sent it?','A familiar sender ID alone cannot confirm it’s your bank.','ആരാണ് അയച്ചത്?','പേര് മാത്രം നോക്കി ബാങ്കാണെന്ന് ഉറപ്പിക്കാനാവില്ല.'],
    [79,81,'A threat to block your account','Pause. Keep your PAN private.','അക്കൗണ്ട് ബ്ലോക്കാകുമെന്ന ഭീഷണി','തിടുക്കം വേണ്ട. പാൻ വിവരങ്ങൾ കൊടുക്കരുത്.'],
    [89,92,'Check independently','Open the official YONO app yourself.','നേരിട്ട് പരിശോധിക്കൂ','ഔദ്യോഗിക YONO ആപ്പ് തുറന്ന് നോക്കൂ.','bank']
  ];
  let lang, frame, lastCue;
  function board(cue) {
    if (cue === lastCue) return;
    lastCue = cue;
    const i = lang === 'en' ? 2 : 4;
    notes.querySelector('strong').textContent = cue[i];
    notes.querySelector('span').textContent = cue[i + 1];
    address.hidden = !cue[6];
    if (cue[6] === 'bank') address.textContent = 'onlinesbi.sbi.bank.in';
    else if (cue[6]) {
      const domain = document.createElement(cue[6] === 'domain' ? 'mark' : 'b');
      domain.textContent = 'onlinesbi-kyc-update.co.in';
      address.replaceChildren('https://', domain, '/login');
    }
  }
  function draw() {
    if (!lang) return;
    const t = audio.currentTime;
    const {enter, exit, lesson, guest} = timing[lang];
    const partTwo = t >= lesson;
    const elapsed = partTwo ? t - lesson : t;
    board((partTwo ? inspection : interview).findLast(c => elapsed >= c[lang === 'en' ? 0 : 1]));
    const progress = Math.max(0, Math.min(1, (t-enter)/3.5, (exit+3.5-t)/3.5));
    const walk = reduced.matches ? Math.round(progress) : progress;
    const leaving = t > exit;
    const span = walk > 0 && walk < 1 ? stage.clientWidth * 220 / jibin.clientHeight : 0;
    const gait = classMotion.walk(feet, leaving ? 1 - walk : walk, leaving ? -span : span, 6, true);
    const position = leaving ? 1 - gait.position : gait.position;
    const pulse = reduced.matches ? 0 : Math.sin(t * 2.2);
    stage.classList.toggle('interview', t >= enter && t < exit + 3.5);
    jibin.style.left = (-25 + 44 * position) + '%';
    jibin.style.transform = 'translateX(-50%)';
    get('.guest-body').setAttribute('transform','translate(0 ' + gait.bob + ')');
    const speaking = guest.some(([start,end]) => t >= start && t < end);
    const level = classMotion.voice(jibinSpeech[lang], audio);
    classMotion.speak(get('.guest-mouth'),152,163,speaking ? level : 0);
    classMotion.speak(get('#case-class-mouth'),166,159,speaking ? 0 : level);
    get('.guest-left').setAttribute('transform','rotate('+(gait.swing * 10 + (speaking ? 3 * pulse : 0))+' 102 228)');
    get('.guest-right').setAttribute('transform','rotate('+(-gait.swing * 10)+' 198 228)');
    get('.guest-head').setAttribute('transform','rotate('+pulse*(speaking ? 3 : 1)+' 150 195)');
    get('.guest-hand').setAttribute('transform','rotate('+(speaking ? 5*pulse : 35 + gait.weight*19)+' 225 302)');
    get('#case-class-head').setAttribute('transform','rotate('+pulse*2+' 176 200)');
    get('#case-class-point').setAttribute('transform','rotate('+(partTwo ? 7*pulse : -53+4*pulse)+' 144 227)');
    get('#case-class-gesture').setAttribute('transform','rotate('+pulse*8+' 215 228)');
  }
  function animate() {
    cancelAnimationFrame(frame);
    draw();
    if (!audio.paused && !section.hidden) frame = requestAnimationFrame(animate);
  }
  audio.onplaying = audio.onpause = audio.onseeked = animate;
  audio.onerror = () => {
    error.hidden = false;
    error.textContent = lang === 'ml' ? 'ഓഡിയോ തുറക്കാനായില്ല. വീണ്ടും ശ്രമിക്കൂ.' : 'Audio unavailable. Select a language to retry.';
  };
  section.querySelectorAll('[data-case]').forEach(button => {
    button.onclick = () => {
      audio.pause();
      lang = button.dataset.case;
      stage.lang = lang;
      lastCue = null;
      error.hidden = true;
      audio.hidden = false;
      audio.src = '../assets/classroom/jibin-' + lang + '.mp3';
      section.querySelectorAll('[data-case]').forEach(b => b.setAttribute('aria-pressed',b === button));
      draw();
      audio.play().catch(() => {}); // Native controls allow manual playback.
    };
  });
  new MutationObserver(() => { if (section.hidden) audio.pause(); })
    .observe(section,{attributes:true,attributeFilter:['hidden']});
  document.querySelector('#open-class').addEventListener('click', () => audio.pause());
  window.addEventListener('pagehide', () => audio.pause());
})();
