// Shared classroom scenery for the Learning Hub.
(() => {
  const {title, male} = classroomLesson;
  const femaleTeacher = `      <div class="class-teacher" aria-hidden="true">
        <svg viewBox="0 0 360 500" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <defs>
            <linearGradient id="hair" x2=".9" y2=".5">
              <stop stop-color="#692821"/><stop offset=".6" stop-color="#963b2d"/><stop offset="1" stop-color="#682823"/>
            </linearGradient>
            <linearGradient id="suit" x2="1" y2=".75">
              <stop stop-color="#415568"/><stop offset="1" stop-color="#24354a"/>
            </linearGradient>
            <linearGradient id="skin" x2=".1" y2="1">
              <stop stop-color="#f4a27c"/><stop offset=".5" stop-color="#ffcca2"/><stop offset="1" stop-color="#ffdab8"/>
            </linearGradient>
            <radialGradient id="blush">
              <stop stop-color="#ff846c" stop-opacity=".86"/><stop offset="1" stop-color="#ff846c" stop-opacity="0"/>
            </radialGradient>
            <g id="class-eye">
              <ellipse rx="18" ry="23" fill="#fffdf8"/>
              <ellipse cx="-3" cy="1" rx="12.8" ry="19" fill="#49232a"/>
              <ellipse cx="-4" cy="-2" rx="10.5" ry="15" fill="#201722"/>
              <circle cx="-8" cy="-9" r="4.9" fill="white"/><circle cx="2" cy="6" r="2.5" fill="white"/>
              <path d="M-18-1Q-16-28 4-23Q18-21 19-6Q9-23-3-19Q-14-17-18-1" fill="#321923"/>
              <path d="M-12-18l-6-5" stroke="#321923" stroke-width="3"/>
            </g>
            <g id="class-shoe">
              <path d="M-20 78Q-27 96-10 85L-5 80Q-1 91-11 96L-12 100H-17Q-44 113-38 99Z" fill="#28394a" stroke="#1e2f3a" stroke-width="2"/>
              <path d="M-34 100l9-2" stroke="#8293a1" stroke-width="2"/>
            </g>
          </defs>
          <ellipse cx="180" cy="486" rx="78" ry="8" fill="#542f1f" opacity=".17"/>
          <g id="class-body">
            <g transform="translate(158 381)"><g id="leg-a"><path class="stride-leg" fill="url(#skin)" stroke="#cf8168" stroke-width="2"/><use href="#class-shoe"/></g></g>
            <g transform="translate(202 381) scale(-1 1)"><g id="leg-b"><path class="stride-leg" fill="url(#skin)" stroke="#cf8168" stroke-width="2"/><use href="#class-shoe"/></g></g>
            <path fill="url(#hair)" d="M91 104Q110 119 83 145C47 175 84 205 105 201Q101 226 128 225Q134 245 165 235L222 233Q251 239 254 218Q285 219 283 196C328 182 305 143 281 139L272 82Z"/>
            <path d="M148 292Q136 325 146 386Q178 393 214 386Q225 329 212 291Z" fill="url(#suit)" stroke="#233346" stroke-width="3"/>
            <path d="M194 300Q208 352 195 387L214 385Q225 311 210 300Z" fill="#172539" opacity=".56"/>
            <path d="M147 217L167 205V184H195V205L214 216L207 288H151Z" fill="url(#skin)"/>
            <path d="M167 204Q180 210 195 202V184H167Z" fill="#bf6556" opacity=".55"/>
            <path d="M150 225Q177 239 208 225L207 293H150Z" fill="#60c7ed"/>
            <path d="M153 291H209" stroke="#182638" stroke-width="8"/>
            <path d="M171 288h16v7h-16z" stroke="#e5b568" stroke-width="2"/>
            <g id="class-gesture">
              <path d="M215 228L246 273L280 248" stroke="#1e3044" stroke-width="26"/>
              <path d="M215 227L246 271L279 247" stroke="url(#suit)" stroke-width="21"/>
              <path d="M269 244l12 16" stroke="#e2e8e9" stroke-width="6"/>
              <path d="M276 244Q278 229 295 225Q300 225 293 232L288 237L313 230Q320 230 316 235L303 241Q327 235 320 242Q314 247 298 250Q315 249 309 254Q291 258 282 253Z" fill="url(#skin)" stroke="#c3755d" stroke-width="2"/>
              <path d="M287 245q4-5 14-4" stroke="#ce8560" stroke-width="2"/>
            </g>
            <g id="class-point">
              <path d="M144 229L110 271L66 247" stroke="#1f2d40" stroke-width="26"/>
              <path d="M144 228L110 269L67 246" stroke="url(#suit)" stroke-width="21"/>
              <path d="M73 237l-11 18" stroke="#e4e9ee" stroke-width="6"/>
              <g id="class-wrist">
                <path d="M70 259L-31 118" stroke="#362126" stroke-width="5"/>
                <path d="M67 255l-21-30" stroke="#985126" stroke-width="7"/>
                <path d="M67 238L59 229Q47 220 43 227L39 234Q37 244 57 251L63 250Z" stroke="#be7655" fill="url(#skin)" stroke-width="2"/>
                <path d="M43 230l10 6m-12 0 9 5" stroke="#ce8363" stroke-width="2"/>
              </g>
            </g>
            <path d="M164 205L137 216Q127 219 135 246Q148 264 127 326Q149 330 167 313L171 267Z M198 205L219 214Q235 217 224 248Q209 268 232 325Q210 330 188 316L184 271Z" fill="url(#suit)" stroke="#213446" stroke-width="3"/>
            <path d="M164 204L141 226L152 228L145 238L170 274Z M198 204L217 226L205 228L213 239L184 274Z" fill="#52697a" stroke="#23354b" stroke-width="2"/>
            <path d="M140 305l17-3m43 0 17 3" stroke="#23354b" stroke-width="4"/>
            <g id="class-head">
              <path d="M94 151Q65 106 98 59Q120 19 163 26Q212-7 256 43Q277 62 270 139Z" fill="url(#hair)" stroke="#652820" stroke-width="3"/>
              <path d="M101 110Q98 40 171 46Q244 41 248 124Q275 108 276 137Q271 164 243 158Q221 198 166 196Q94 192 101 110Z" fill="url(#skin)" stroke="#79372b" stroke-width="3"/>
              <path d="M251 141q11-17 17-5" stroke="#d58366" stroke-width="4"/>
              <circle cx="253" cy="157" r="5" fill="#ffd56a" stroke="#a15a35" stroke-width="2"/>
              <path d="M110 90q12-16 28-7m50 2q17-9 28 6" stroke="#542527" stroke-width="6"/>
              <g id="class-eyes">
                <use href="#class-eye" x="128" y="120"/><use href="#class-eye" x="201" y="122"/>
              </g>
              <ellipse cx="122" cy="151" rx="22" ry="12" fill="url(#blush)"/>
              <ellipse cx="215" cy="152" rx="24" ry="13" fill="url(#blush)"/>
              <path d="M158 141q-6 6 3 7" stroke="#ce8267" stroke-width="2.6"/>
              <g id="class-mouth">
                <path d="M146 159Q166 163 185 158Q182 182 165 182Q149 182 146 159Z" fill="#692638" stroke="#7e3441" stroke-width="2"/>
                <path d="M149 160q16 3 33-1l-3 6q-15 3-28 0Z" fill="white"/>
                <path d="M153 176q11-9 24 0-11 10-24 0" fill="#f57a83"/>
              </g>
              <path d="M146 159q18 8 39-1" stroke="#82303b" stroke-width="3"/>
              <path d="M88 142Q71 77 106 47Q129 22 163 27Q213-9 255 41C286 76 273 117 304 102Q286 145 233 117C200 101 201 55 163 55Q106 53 96 142Z" fill="url(#hair)" stroke="#672b21" stroke-width="3"/>
              <path d="M103 91Q126 32 166 46Q189 38 213 77Q192 56 172 56Q129 49 103 91" fill="#51201d"/>
              <path d="M168 32Q217 9 245 55Q220 31 196 34Q183 31 168 32M105 63Q122 29 151 34Q126 40 105 63" fill="#be5941"/>
            </g>
          </g>
        </svg>
      </div>`;
  const maleTeacher = `<div class="class-teacher" aria-hidden="true">
    <svg viewBox="0 0 360 500" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="trousers" x2=".16" y2="1"><stop stop-color="#694037"/><stop offset="1" stop-color="#36212b"/></linearGradient>
        <linearGradient id="complexion" x2=".18" y2="1"><stop stop-color="#ffcd91"/><stop offset=".55" stop-color="#e4a478"/><stop offset="1" stop-color="#ad705c"/></linearGradient>
        <linearGradient id="quiff" x2=".23" y2="1"><stop stop-color="#b57742"/><stop offset=".47" stop-color="#754332"/><stop offset="1" stop-color="#39212a"/></linearGradient>
        <pattern id="checks" width="53" height="53" patternUnits="userSpaceOnUse" patternTransform="rotate(-3)">
          <rect width="53" height="53" fill="#bd8a4c"/><path d="M0 12H53" stroke="#814937" opacity=".7" stroke-width="21"/><path d="M12 0V53" stroke="#653d36" opacity=".62" stroke-width="23"/>
        </pattern>
        <g id="oxford"><g transform="scale(-1 1)"><path d="M-15 85h20l5 4 15 4q7 2 6 6h-49q-2-5 3-14" fill="#734832"/><path d="M-18 98q22 2 50-1v3q-22 2-50 0Z" fill="#29242a"/><path d="m2 88 7-2m-4 5 8-2" stroke="#35242a" stroke-width="1.4"/></g></g>
        <g id="iris"><ellipse rx="16" ry="18" fill="#fffaf1"/><ellipse cx="2" cy="1" rx="11" ry="14" fill="#69401e"/><circle cx="3" cy="2" r="8"/><circle cx="-1" cy="-4" r="3.5" fill="#fff"/></g>
      </defs>
      <ellipse cx="173" cy="481" rx="67" ry="4" fill="#543f34" opacity=".18"/>
      <g id="class-body"><g transform="scale(.5)">
        <g transform="translate(285 560) scale(1.82 4)"><g id="leg-a"><path class="stride-leg" fill="url(#trousers)"/><use href="#oxford"/></g></g>
        <g transform="translate(373 560) scale(-1.82 4)"><g id="leg-b"><path class="stride-leg" fill="url(#trousers)"/><use href="#oxford"/></g></g>
        <path d="M243 527H408L411 607Q372 615 333 600Q298 612 244 605Z" fill="url(#trousers)"/>
        <path d="M298 238H361L365 283L332 302L294 278Z" fill="url(#complexion)"/>
        <path d="M298 266Q248 275 233 302L242 545Q319 555 412 537L408 308Q397 282 361 268L335 291Z" fill="url(#checks)"/>
        <path d="m298 266 38 22-22 25-22-33m69-14-25 22 17 25 16-33" fill="#976d43"/>
        <path d="m328 292 9-8 10 9-7 10 17 201-12 18-15-15 4-205Z" fill="#2c2226"/>
        <path d="M243 539q78 10 168-3v16q-85 13-168 1Z" fill="#382524"/><rect x="331" y="542" width="25" height="17" rx="3" fill="none" stroke="#78858c" stroke-width="5"/>
        <g id="class-point">
          <path d="M391 305Q414 320 434 370Q457 433 544 410L555 455Q451 481 418 425Q393 392 378 347Z" fill="url(#checks)"/>
          <path d="M544 410Q558 401 573 378Q580 373 578 388L595 363Q607 356 602 371L586 408Q604 393 600 405L585 433L553 452Z" fill="url(#complexion)"/>
          <path d="m565 444 96-229" stroke="#302328" stroke-width="6"/>
        </g>
        <g id="class-gesture">
          <path d="m173 478 118-12q7-1 8 9l6 82q0 9-8 10l-108 3Z" fill="#2e2024"/><path d="m276 475 15-2 7 83q-2 7-15 5Z" fill="#ddaf65"/>
          <path d="M247 285Q193 310 169 402Q156 470 201 539L236 515Q204 460 213 419Q223 382 261 349Z" fill="url(#checks)"/>
          <path d="M201 536l33-23q19 8 39 31q5 12-7 8l-18-11q5 12 24 25q19 5 12 10l-17 3q-36-2-49-18Z" fill="url(#complexion)"/>
        </g>
        <g id="class-head">
          <path d="M253 169Q227 151 237 183Q244 204 260 201M397 164Q426 149 421 176Q418 197 400 199" fill="#e9957c"/>
          <path d="M251 147Q246 70 327 66Q411 65 408 148L401 193Q393 245 355 260Q318 275 281 245Q253 220 251 147Z" fill="url(#complexion)"/>
          <path d="M253 168Q244 121 260 87Q269 75 275 66L273 77Q292 52 342 50L326 57Q365 51 394 59Q391 77 382 84Q408 103 405 153L396 142Q393 110 376 95Q354 118 311 107Q296 104 283 95Q263 116 256 164Z" fill="url(#quiff)"/>
          <path d="M287 151q15-16 36-22l1 14Zm65-22q23 3 39 24l-37-10Z" fill="#42252a"/>
          <g id="class-eyes"><use href="#iris" x="309" y="173"/><use href="#iris" x="368" y="173"/></g>
          <path d="m253 165 22-7 56-8q2 44-23 47q-27 3-33-39m58 13q8-7 16-1m0-20 54 5q-3 42-28 41q-27 0-26-46" stroke="#322529" stroke-width="6" fill="none"/>
          <ellipse cx="343" cy="201" rx="13" ry="9" fill="#dc9073"/>
          <g id="class-mouth"><path d="M308 214q28 14 60 0q-3 29-28 30q-25 0-32-30Z" fill="#21191d"/><path d="M312 216q25 10 52 0q-8 12-25 12q-18-1-27-12Z" fill="#fff9eb"/></g>
          <path d="M309 215q28 14 58 0" fill="none" stroke="#6d433a" stroke-width="3"/>
        </g>
      </g></g>
    </svg>
  </div>`;
  const caseStage = document.querySelector('#upi-case #case-stage');
  if (caseStage) {
    // This teacher shares the phishing classroom rig and has independent SVG references.
    caseStage.insertAdjacentHTML('beforeend', femaleTeacher
      .replace(/id="/g, 'id="upi-')
      .replace(/href="#/g, 'href="#upi-')
      .replace(/url\(#/g, 'url(#upi-'));
  }
  document.body.insertAdjacentHTML('beforeend', `  <dialog id="classroom" aria-labelledby="class-title">
    <div class="class-view">
    <header>
      <div><span class="class-tag">Classroom</span><strong id="class-title">${title}</strong></div>
      <button type="button" id="class-language" hidden></button>
      <button type="button" id="class-close" aria-label="Close classroom" autofocus>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>
      </button>
    </header>
    <div class="class-stage">
      <div class="class-board">
        <div class="board-content">
          <div id="class-picker">
            <h2>${title}</h2>
            <p>Choose your language</p>
            <p lang="ml">ഭാഷ തിരഞ്ഞെടുക്കൂ</p>
            <div class="class-options">
              <button type="button" lang="ml" data-voice="ml">മലയാളം</button>
              <button type="button" lang="en" data-voice="en">English</button>
            </div>
          </div>
          <div id="class-slide" hidden>
            <small></small><h2></h2><p></p>
          </div>
        </div>
      </div>
${male ? maleTeacher : femaleTeacher}
    </div>
    <div class="class-player" hidden>
      <audio id="class-audio" preload="none" controls></audio>
      <button type="button" id="class-expand" aria-label="Full screen">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>
      </button>
    </div>
    <p id="class-error" role="alert" hidden></p>
    </div>
  </dialog>`);
})();
