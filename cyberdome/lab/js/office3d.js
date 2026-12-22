/* CyberDome Operations Center – Three.js office scene (full-screen hub).
   Low-poly procedural scene: one reusable cartoon-officer builder creating
   five distinct characters (skin tone, hairstyle, outfit, accessories)
   with procedural facial animation (blink, pupil look, brows, mouth),
   workstations with canvas-texture monitors, central holographic mission
   table with six clickable hologram panels, smooth camera flights.
   No shadows, capped pixel ratio, pauses when hidden/off-screen. */
(function () {
  'use strict';

  function makeCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  var OFFICER_LOOKS = {
    phishing: { skin: 0xe8b08a, hair: 0x2b2118, style: 'short', jacket: 0x1d3a5f },
    mobile:   { skin: 0xa86a42, hair: 0x17100c, style: 'bun', jacket: 0x14424a },
    password: { skin: 0xf0c8a0, hair: 0x4a3421, style: 'sweep', jacket: 0x2c3440 },
    forensics:{ skin: 0x8d5524, hair: 0x100c08, style: 'curly', jacket: 0x3a2c22 },
    network:  { skin: 0xf5d3b8, hair: 0x6b4a2b, style: 'ponytail', jacket: 0x27305e }
  };

  function screenTexture(dept) {
    var c = makeCanvas(512, 300), g = c.getContext('2d');
    g.fillStyle = '#0a1626'; g.fillRect(0, 0, 512, 300);
    g.fillStyle = dept.color; g.fillRect(0, 0, 512, 44);
    g.fillStyle = '#04101f'; g.font = 'bold 24px monospace'; g.fillText(dept.title.toUpperCase(), 18, 31);
    g.strokeStyle = 'rgba(120,180,230,0.25)';
    for (var y = 70; y < 280; y += 26) { g.beginPath(); g.moveTo(16, y); g.lineTo(496, y); g.stroke(); }
    for (var i = 0; i < 16; i++) {
      var bh = 20 + ((i * 37) % 90);
      g.fillStyle = i % 4 === 0 ? '#ffb454' : dept.color;
      g.fillRect(24 + i * 29, 270 - bh, 16, bh);
    }
    g.strokeStyle = '#7cf29c'; g.lineWidth = 3; g.beginPath();
    for (var j = 0; j <= 12; j++) { var x = 20 + j * 40, yy = 120 + Math.sin(j * 1.3) * 26 - j * 2; if (j === 0) g.moveTo(x, yy); else g.lineTo(x, yy); }
    g.stroke();
    g.fillStyle = '#9fc4e8'; g.font = '16px monospace';
    g.fillText('THREAT LEVEL: GUARDED', 18, 66);
    g.fillText('ALERTS (FICTIONAL): 2 LOW · 0 CRITICAL', 18, 292);
    return new THREE.CanvasTexture(c);
  }

  function wallTexture(title, mode) {
    var c = makeCanvas(640, 300), g = c.getContext('2d');
    g.fillStyle = '#081426'; g.fillRect(0, 0, 640, 300);
    g.fillStyle = '#7dd8f8'; g.font = 'bold 26px monospace'; g.fillText(title, 20, 38);
    if (mode === 'map') {
      g.fillStyle = 'rgba(90,200,250,0.55)';
      var seed = 7;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      for (var i = 0; i < 260; i++) {
        var x = rnd() * 600 + 20, y = 70 + rnd() * 200;
        if (Math.sin(x * 0.012) + Math.cos(y * 0.02) > 0.35) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); }
      }
      g.fillStyle = '#ffb454';
      [[150, 130], [330, 110], [480, 180]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 6, 0, 7); g.fill(); });
      g.strokeStyle = 'rgba(255,180,84,0.7)'; g.setLineDash([6, 5]);
      g.beginPath(); g.moveTo(150, 130); g.quadraticCurveTo(240, 70, 330, 110); g.quadraticCurveTo(410, 150, 480, 180); g.stroke();
      g.setLineDash([]);
      g.fillStyle = '#9fc4e8'; g.font = '16px monospace'; g.fillText('FICTIONAL NETWORK ACTIVITY', 20, 292);
    } else if (mode === 'alerts') {
      var rows = [['10:42', 'LOW', 'Port scan probe (blocked)'], ['10:39', 'MED', 'Unusual login location'], ['10:31', 'LOW', 'Repeated DNS failures'], ['10:18', 'INFO', 'Patch compliance 96%']];
      rows.forEach(function (r, i) {
        var y = 92 + i * 48;
        g.fillStyle = '#9fc4e8'; g.font = '20px monospace';
        g.fillText(r[0], 20, y); g.fillText(r[2], 210, y);
        g.fillStyle = r[1] === 'MED' ? '#ffb454' : (r[1] === 'LOW' ? '#7cf29c' : '#8fb7ff');
        g.fillText(r[1], 120, y);
      });
      g.fillStyle = '#5d86ab'; g.font = '16px monospace'; g.fillText('TRAINING FEED — SIMULATED DATA', 20, 292);
    } else {
      for (var b = 0; b < 18; b++) {
        var bh = 30 + ((b * 53) % 150);
        g.fillStyle = b % 5 === 0 ? '#ffb454' : '#38bdf8';
        g.fillRect(24 + b * 34, 260 - bh, 20, bh);
      }
      g.fillStyle = '#9fc4e8'; g.font = '16px monospace'; g.fillText('THREAT TREND (FICTIONAL)', 20, 292);
    }
    return new THREE.CanvasTexture(c);
  }

  function hologramTexture(deptLike, progressText, locked) {
    var c = makeCanvas(512, 320), g = c.getContext('2d');
    g.clearRect(0, 0, 512, 320);
    g.fillStyle = locked ? 'rgba(30,28,24,0.88)' : 'rgba(6,26,44,0.88)';
    g.fillRect(8, 8, 496, 304);
    g.strokeStyle = locked ? '#8a7a55' : deptLike.color; g.lineWidth = 5;
    g.strokeRect(10, 10, 492, 300);
    g.fillStyle = locked ? '#8a7a55' : deptLike.color;
    g.fillRect(34, 36, 84, 84);
    g.fillStyle = '#06121f'; g.font = 'bold 36px monospace'; g.textAlign = 'center';
    g.fillText(locked ? '🔒' : deptLike.letter, 76, 90);
    g.textAlign = 'left';
    g.fillStyle = '#e8f6ff'; g.font = 'bold 32px Arial';
    var words = deptLike.title.split(' ');
    var line = '', y = 64;
    words.forEach(function (w) {
      if ((line + ' ' + w).trim().length > 13) { g.fillText(line.trim(), 136, y); y += 38; line = w; }
      else line += ' ' + w;
    });
    g.fillText(line.trim(), 136, y);
    g.font = '21px Arial'; g.fillStyle = '#9fc4e8';
    g.fillText(locked ? 'Complete all 5 departments' : (deptLike.officer ? deptLike.officer + ' · ' + deptLike.role : 'Final integrated mission'), 34, 168);
    g.font = 'bold 26px monospace'; g.fillStyle = locked ? '#c9a86a' : '#7dd8f8';
    g.fillText(progressText, 34, 212);
    g.strokeStyle = 'rgba(160,210,250,0.5)'; g.lineWidth = 2; g.strokeRect(34, 236, 444, 18);
    if (!locked && deptLike.frac != null) {
      g.fillStyle = deptLike.color;
      g.fillRect(36, 238, 440 * Math.max(0, Math.min(1, deptLike.frac)), 14);
    }
    g.fillStyle = '#7fa8c9'; g.font = '19px Arial';
    g.fillText(locked ? 'LOCKED' : 'Click to select', 34, 292);
    return new THREE.CanvasTexture(c);
  }

  function init(container, onSelect) {
    if (!window.THREE) throw new Error('Three.js unavailable');
    var T = window.THREE;
    var renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    var reduced = window.LabProgress && window.LabProgress.get().settings.reducedMotion;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, reduced ? 1 : 1.75));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label', '3D cybersecurity operations centre. Use the holographic table controls below the view to select a department.');

    var scene = new T.Scene();
    scene.background = new T.Color(0x081120);
    scene.fog = new T.Fog(0x081120, 18, 34);
    var camera = new T.PerspectiveCamera(55, 1.6, 0.1, 100);
    camera.position.set(0, 4.1, 9.4);

    scene.add(new T.AmbientLight(0x8fb8dd, 0.62));
    var dir = new T.DirectionalLight(0xd6ecff, 0.8);
    dir.position.set(3, 7, 5);
    scene.add(dir);
    var tableLight = new T.PointLight(0x38cfdf, 0.9, 13);
    tableLight.position.set(0, 3.1, 0);
    scene.add(tableLight);
    /* soft frontal fill so faces read clearly on camera */
    var faceLight = new T.PointLight(0xbfd9ff, 0.55, 22);
    faceLight.position.set(0, 2.6, 5.5);
    scene.add(faceLight);

    /* ---------- shared geometry/materials ---------- */
    var G = {
      head: new T.SphereGeometry(0.24, 18, 14),
      ear: new T.SphereGeometry(0.05, 8, 6),
      nose: new T.ConeGeometry(0.032, 0.09, 8),
      eyeWhite: new T.SphereGeometry(0.055, 12, 10),
      pupil: new T.SphereGeometry(0.027, 10, 8),
      brow: new T.BoxGeometry(0.105, 0.02, 0.022),
      mouth: new T.SphereGeometry(0.05, 12, 8),
      torso: new T.CylinderGeometry(0.17, 0.21, 0.52, 14),
      pelvis: new T.BoxGeometry(0.34, 0.17, 0.21),
      limb: new T.CylinderGeometry(1, 1, 1, 10),
      collar: new T.TorusGeometry(0.135, 0.03, 8, 20),
      stripe: new T.BoxGeometry(0.37, 0.055, 0.22),
      badge: new T.BoxGeometry(0.09, 0.11, 0.015),
      pad: new T.SphereGeometry(0.085, 10, 8),
      hand: new T.SphereGeometry(0.062, 10, 8),
      shoe: new T.BoxGeometry(0.11, 0.06, 0.2),
      hairCap: new T.SphereGeometry(0.257, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58)
    };
    var darkMetal = new T.MeshStandardMaterial({ color: 0x101c2c, roughness: 0.45, metalness: 0.55 });
    var deskMat = new T.MeshStandardMaterial({ color: 0x1b3049, roughness: 0.6, metalness: 0.3 });
    var trouserMat = new T.MeshStandardMaterial({ color: 0x232c3a, roughness: 0.7, metalness: 0.2 });
    var whiteMat = new T.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.35 });
    var pupilMat = new T.MeshStandardMaterial({ color: 0x14181f, roughness: 0.3 });
    var mouthMat = new T.MeshStandardMaterial({ color: 0x7a2e2e, roughness: 0.55 });

    function limb(r, len, mat) {
      var pivot = new T.Group();
      var m = new T.Mesh(G.limb, mat);
      m.scale.set(r, len, r);
      m.position.y = -len / 2;
      pivot.add(m);
      return pivot;
    }

    function buildHair(style, hairMat, accentMat) {
      var grp = new T.Group();
      var cap = new T.Mesh(G.hairCap, hairMat);
      cap.position.set(0, 0.035, -0.015);
      cap.rotation.x = -0.32;
      grp.add(cap);
      if (style === 'short') {
        var fringe = new T.Mesh(new T.BoxGeometry(0.3, 0.07, 0.06), hairMat);
        fringe.position.set(0, 0.17, 0.19); fringe.rotation.x = 0.5;
        grp.add(fringe);
      } else if (style === 'bun') {
        var bun = new T.Mesh(new T.SphereGeometry(0.105, 12, 10), hairMat);
        bun.position.set(0, 0.26, -0.13);
        grp.add(bun);
        var back = new T.Mesh(new T.BoxGeometry(0.36, 0.52, 0.08), hairMat);
        back.position.set(0, -0.08, -0.21); back.rotation.x = 0.12;
        grp.add(back);
        [-1, 1].forEach(function (s) {
          var side = new T.Mesh(new T.BoxGeometry(0.07, 0.3, 0.06), hairMat);
          side.position.set(0.22 * s, -0.02, 0.1);
          grp.add(side);
        });
      } else if (style === 'sweep') {
        cap.scale.set(1, 0.78, 1);
        cap.position.x = 0.035;
        var sweep = new T.Mesh(new T.BoxGeometry(0.3, 0.06, 0.09), hairMat);
        sweep.position.set(0.03, 0.19, 0.17); sweep.rotation.set(0.55, 0, -0.18);
        grp.add(sweep);
      } else if (style === 'curly') {
        for (var i = 0; i < 9; i++) {
          var a = (i / 9) * Math.PI * 2;
          var puff = new T.Mesh(new T.SphereGeometry(0.075, 10, 8), hairMat);
          puff.position.set(Math.cos(a) * 0.14, 0.2 + (i % 3) * 0.035, Math.sin(a) * 0.14 - 0.02);
          grp.add(puff);
        }
        var top = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), hairMat);
        top.position.set(0, 0.28, -0.02);
        grp.add(top);
      } else if (style === 'ponytail') {
        var tie = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), accentMat);
        tie.position.set(0, 0.24, -0.18);
        grp.add(tie);
        var tail = new T.Mesh(new T.CylinderGeometry(0.045, 0.085, 0.52, 10), hairMat);
        tail.position.set(0, 0.0, -0.24); tail.rotation.x = 0.38;
        grp.add(tail);
      }
      return grp;
    }

    function buildOfficer(dept) {
      var look = OFFICER_LOOKS[dept.id];
      var skinMat = new T.MeshStandardMaterial({ color: look.skin, roughness: 0.65 });
      var hairMat = new T.MeshStandardMaterial({ color: look.hair, roughness: 0.75 });
      var jacketMat = new T.MeshStandardMaterial({ color: look.jacket, roughness: 0.55, metalness: 0.15 });
      var accentMat = new THREE_REF_MAT(dept.color);
      function THREE_REF_MAT(hex) {
        return new T.MeshStandardMaterial({ color: new T.Color(hex), emissive: new T.Color(hex), emissiveIntensity: 0.9, roughness: 0.4 });
      }

      var rootG = new T.Group();
      var body = new T.Group();
      rootG.add(body);

      var pelvis = new T.Mesh(G.pelvis, trouserMat);
      body.add(pelvis);

      var torsoPivot = new T.Group();
      torsoPivot.position.y = 0.06;
      body.add(torsoPivot);
      var torso = new T.Mesh(G.torso, jacketMat);
      torso.position.y = 0.26;
      torsoPivot.add(torso);
      var stripe = new T.Mesh(G.stripe, accentMat);
      stripe.position.y = 0.38;
      torsoPivot.add(stripe);
      var collar = new T.Mesh(G.collar, whiteMat);
      collar.position.y = 0.5; collar.rotation.x = Math.PI / 2;
      torsoPivot.add(collar);
      var badge = new T.Mesh(G.badge, whiteMat);
      badge.position.set(-0.11, 0.32, 0.185); badge.rotation.x = -0.18;
      torsoPivot.add(badge);
      var badgeDot = new T.Mesh(new T.BoxGeometry(0.05, 0.03, 0.008), accentMat);
      badgeDot.position.set(-0.11, 0.345, 0.196); badgeDot.rotation.x = -0.18;
      torsoPivot.add(badgeDot);

      var neck = new T.Group();
      neck.position.y = 0.54;
      torsoPivot.add(neck);
      var neckMesh = new T.Mesh(new T.CylinderGeometry(0.055, 0.06, 0.09, 10), skinMat);
      neckMesh.position.y = 0.02;
      neck.add(neckMesh);

      var headPivot = new T.Group();
      headPivot.position.y = 0.08;
      neck.add(headPivot);
      var head = new T.Mesh(G.head, skinMat);
      head.position.y = 0.17;
      headPivot.add(head);
      [-1, 1].forEach(function (s) {
        var ear = new T.Mesh(G.ear, skinMat);
        ear.position.set(0.235 * s, 0.17, 0);
        headPivot.add(ear);
      });
      var nose = new T.Mesh(G.nose, skinMat);
      nose.position.set(0, 0.13, 0.245); nose.rotation.x = Math.PI / 2;
      headPivot.add(nose);
      headPivot.add(buildHair(look.style, hairMat, accentMat));
      headPivot.children[headPivot.children.length - 1].position.y += 0.17;

      function makeEye(side) {
        var eyeG = new T.Group();
        eyeG.position.set(0.092 * side, 0.2, 0.205);
        var white = new T.Mesh(G.eyeWhite, whiteMat);
        white.scale.set(1, 1.18, 0.55);
        eyeG.add(white);
        var pupilG = new T.Group();
        var pupil = new T.Mesh(G.pupil, pupilMat);
        pupil.position.z = 0.032;
        pupilG.add(pupil);
        var glint = new T.Mesh(new T.SphereGeometry(0.009, 6, 5), new T.MeshBasicMaterial({ color: 0xffffff }));
        glint.position.set(0.01, 0.012, 0.052);
        pupilG.add(glint);
        eyeG.add(pupilG);
        headPivot.add(eyeG);
        var brow = new T.Mesh(G.brow, hairMat);
        brow.position.set(0.095 * side, 0.315, 0.215);
        headPivot.add(brow);
        return { group: eyeG, pupil: pupilG, brow: brow, side: side };
      }
      var eyeL = makeEye(-1), eyeR = makeEye(1);

      var mouth = new T.Mesh(G.mouth, mouthMat);
      mouth.position.set(0, 0.055, 0.205);
      mouth.scale.set(1.05, 0.45, 0.32);
      headPivot.add(mouth);

      function arm(side) {
        var sh = new THREE_REF_Group();
        function THREE_REF_Group() { return new T.Group(); }
        sh.position.set(0.205 * side, 0.46, 0);
        torsoPivot.add(sh);
        var pad = new T.Mesh(G.pad, accentMat);
        pad.scale.set(1, 0.72, 1);
        sh.add(pad);
        var upper = limb(0.062, 0.3, jacketMat);
        sh.add(upper);
        var el = new T.Group();
        el.position.y = -0.3;
        upper.add(el);
        var fore = limb(0.052, 0.27, jacketMat);
        el.add(fore);
        var cuff = new T.Mesh(new T.CylinderGeometry(0.058, 0.058, 0.05, 10), whiteMat);
        cuff.position.y = -0.24;
        fore.add(cuff);
        var hand = new T.Mesh(G.hand, skinMat);
        hand.position.y = -0.29;
        fore.add(hand);
        return { shoulder: sh, upper: upper, elbow: el, fore: fore };
      }
      var armL = arm(-1), armR = arm(1);

      function leg(side) {
        var hip = new T.Group();
        hip.position.set(0.1 * side, -0.05, 0);
        body.add(hip);
        var thigh = limb(0.07, 0.4, trouserMat);
        hip.add(thigh);
        var knee = new T.Group();
        knee.position.y = -0.4;
        thigh.add(knee);
        var shin = limb(0.055, 0.72, trouserMat);
        knee.add(shin);
        var shoe = new T.Mesh(G.shoe, darkMetal);
        shoe.position.set(0, -0.73, 0.045);
        shin.add(shoe);
        return { hip: hip, thigh: thigh, knee: knee, shin: shin };
      }
      var legL = leg(-1), legR = leg(1);

      var ud = {
        dept: dept, body: body, torsoPivot: torsoPivot, neck: neck, headPivot: headPivot,
        eyeL: eyeL, eyeR: eyeR, mouth: mouth,
        armL: armL, armR: armR, legL: legL, legR: legR,
        state: 'typing', pose: 1, targetPose: 1, xOff: 0, targetXOff: 0, zOff: 0, targetZOff: 0,
        phase: Math.random() * 10, celebrateT: 0,
        nextBlink: 1.5 + Math.random() * 2.5, blinkT: 0,
        browL: 0, browR: 0, browY: 0, mouthX: 1.05, mouthY: 0.45,
        pupilX: 0, pupilY: 0
      };
      rootG.userData.officer = ud;
      return rootG;
    }

    function poseOfficer(ud, t, dt) {
      ud.pose += (ud.targetPose - ud.pose) * Math.min(1, dt * 3.2);
      ud.xOff += (ud.targetXOff - ud.xOff) * Math.min(1, dt * 3.2);
      ud.zOff += (ud.targetZOff - ud.zOff) * Math.min(1, dt * 3.2);
      var p = ud.pose;
      var pelvisY = 0.78 + (1 - p) * 0.34;
      var bob = 0;
      if (ud.state === 'typing') bob = Math.sin(t * 1.7 + ud.phase) * 0.008;
      if (ud.state === 'celebrate') bob = Math.abs(Math.sin(t * 7)) * 0.09;
      ud.body.position.x = ud.xOff;
      ud.body.position.y = pelvisY + bob;
      ud.body.position.z = ud.zOff;
      ud.torsoPivot.rotation.x = 0.14 * p + (ud.state === 'typing' ? Math.sin(t * 1.3 + ud.phase) * 0.02 : 0);
      ud.neck.rotation.x = 0.3 * p - (1 - p) * 0.05 + (ud.state === 'talking' ? Math.sin(t * 2.2 + ud.phase) * 0.06 : 0);
      ud.neck.rotation.y = ud.state === 'typing' ? Math.sin(t * 0.4 + ud.phase) * 0.16 : Math.sin(t * 0.8 + ud.phase) * 0.08;
      ud.headPivot.rotation.y = ud.state === 'typing' ? Math.sin(t * 0.55 + ud.phase) * 0.14 : 0;

      [ud.legL, ud.legR].forEach(function (leg) {
        leg.hip.rotation.x = -1.48 * p;
        leg.knee.rotation.x = 1.48 * p;
      });

      var aL = ud.armL, aR = ud.armR;
      if (ud.state === 'typing') {
        var s1 = Math.sin(t * 9 + ud.phase), s2 = Math.sin(t * 9 + ud.phase + Math.PI);
        aL.upper.rotation.x = -0.95 + s1 * 0.1; aL.elbow.rotation.x = -0.55 + s2 * 0.14;
        aR.upper.rotation.x = -0.95 + s2 * 0.1; aR.elbow.rotation.x = -0.55 + s1 * 0.14;
        aL.upper.rotation.z = 0.16; aR.upper.rotation.z = -0.16;
      } else if (ud.state === 'talking' || ud.state === 'greet') {
        var g = Math.sin(t * 2.4 + ud.phase);
        aR.upper.rotation.x = -0.55 + g * 0.22; aR.elbow.rotation.x = -0.5 + Math.cos(t * 2.4 + ud.phase) * 0.25;
        aL.upper.rotation.x = -0.25; aL.elbow.rotation.x = -0.35;
        aR.upper.rotation.z = -0.3; aL.upper.rotation.z = 0.14;
      } else if (ud.state === 'point') {
        aR.upper.rotation.x = -1.25; aR.elbow.rotation.x = -0.12;
        aR.upper.rotation.z = -0.15 - Math.sin(t * 1.4 + ud.phase) * 0.08;
        aL.upper.rotation.x = -0.2; aL.elbow.rotation.x = -0.3;
      } else if (ud.state === 'celebrate') {
        var w = Math.sin(t * 10) * 0.25;
        aL.upper.rotation.x = -2.6 + w; aL.elbow.rotation.x = -0.3;
        aR.upper.rotation.x = -2.6 - w; aR.elbow.rotation.x = -0.3;
        aL.upper.rotation.z = 0.5; aR.upper.rotation.z = -0.5;
      } else {
        aL.upper.rotation.x = -0.12; aL.elbow.rotation.x = -0.18;
        aR.upper.rotation.x = -0.12 + Math.sin(t * 1.1 + ud.phase) * 0.04; aR.elbow.rotation.x = -0.18;
        aL.upper.rotation.z = 0.1; aR.upper.rotation.z = -0.1;
      }

      /* ---- facial animation ---- */
      /* blink cycle */
      if (t > ud.nextBlink) { ud.blinkT = 0.14; ud.nextBlink = t + 2.2 + (Math.sin(ud.phase * 7.3) * 0.5 + 0.5) * 2.4; }
      var blinkK = 1;
      if (ud.blinkT > 0) { ud.blinkT -= dt; blinkK = 0.12 + 0.88 * Math.abs(ud.blinkT / 0.14 - 0.5) * 2 * 0.5 + 0.05; blinkK = Math.max(0.1, Math.min(1, blinkK)); }
      [ud.eyeL, ud.eyeR].forEach(function (e) { e.group.scale.y = blinkK; });

      /* expression targets by state */
      var happy = ud.state === 'greet' || ud.state === 'celebrate';
      var talking = ud.state === 'talking' || ud.state === 'greet' || ud.state === 'point';
      var serious = ud.state === 'typing' || ud.state === 'point';
      var browTargetL = happy ? 0.22 : (serious ? -0.3 : -0.05);
      var browTargetR = happy ? -0.22 : (serious ? 0.3 : 0.05);
      var browYTarget = happy ? 0.028 : (serious ? -0.012 : 0);
      var mouthXTarget = happy ? 1.55 : (serious ? 0.8 : 1.05);
      var mouthYTarget = 0.45;
      var pupilXTarget = 0, pupilYTarget = 0;
      if (ud.state === 'typing') { pupilXTarget = Math.sin(t * 0.55 + ud.phase) * 0.014; pupilYTarget = -0.016; }
      else if (ud.state === 'point') { pupilXTarget = 0.016; pupilYTarget = 0.006; }
      var k = Math.min(1, dt * 8);
      ud.browL += (browTargetL - ud.browL) * k;
      ud.browR += (browTargetR - ud.browR) * k;
      ud.browY += (browYTarget - ud.browY) * k;
      ud.mouthX += (mouthXTarget - ud.mouthX) * k;
      ud.pupilX += (pupilXTarget - ud.pupilX) * k;
      ud.pupilY += (pupilYTarget - ud.pupilY) * k;
      ud.eyeL.brow.rotation.z = ud.browL;
      ud.eyeR.brow.rotation.z = ud.browR;
      ud.eyeL.brow.position.y = 0.315 + ud.browY;
      ud.eyeR.brow.position.y = 0.315 + ud.browY;
      if (talking) {
        var talkOpen = 0.4 + Math.abs(Math.sin(t * 7.5 + ud.phase)) * 0.5;
        ud.mouth.scale.set(ud.mouthX, talkOpen, 0.32);
      } else {
        ud.mouthY += (mouthYTarget - ud.mouthY) * k;
        ud.mouth.scale.set(ud.mouthX, ud.mouthY, 0.32);
      }
      [ud.eyeL, ud.eyeR].forEach(function (e) { e.pupil.position.set(ud.pupilX, ud.pupilY, 0); });
    }

    /* ---------- room ---------- */
    var floor = new T.Mesh(new T.PlaneGeometry(26, 18), new T.MeshStandardMaterial({ color: 0x0c1624, roughness: 0.85, metalness: 0.2 }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);
    var grid = new T.GridHelper(26, 26, 0x1d3a52, 0x122538);
    grid.position.y = 0.012;
    grid.material.transparent = true; grid.material.opacity = 0.5;
    scene.add(grid);

    function wall(w, h, x, y, z, ry) {
      var m = new T.Mesh(new T.BoxGeometry(w, h, 0.3), new T.MeshStandardMaterial({ color: 0x101e30, roughness: 0.8 }));
      m.position.set(x, y, z); m.rotation.y = ry;
      scene.add(m);
      return m;
    }
    wall(26, 5, 0, 2.5, -7.6, 0);
    wall(18, 5, -9.6, 2.5, 0.5, Math.PI / 2);
    wall(18, 5, 9.6, 2.5, 0.5, -Math.PI / 2);

    var wallScreens = [
      { x: -5.4, title: 'GLOBAL THREAT MAP', mode: 'map' },
      { x: 0, title: 'SECURITY ALERTS', mode: 'alerts' },
      { x: 5.4, title: 'THREAT TREND', mode: 'chart' }
    ];
    wallScreens.forEach(function (ws) {
      var tex = wallTexture(ws.title, ws.mode);
      var scr = new T.Mesh(new T.PlaneGeometry(4.4, 2.05), new T.MeshBasicMaterial({ map: tex }));
      scr.position.set(ws.x, 3.1, -7.42);
      scene.add(scr);
      var frame = new T.Mesh(new T.BoxGeometry(4.55, 2.2, 0.06), darkMetal);
      frame.position.set(ws.x, 3.1, -7.47);
      scene.add(frame);
    });

    var stripMat = new T.MeshBasicMaterial({ color: 0xbfe6ff });
    [-6, -2, 2, 6].forEach(function (x) {
      var s = new T.Mesh(new T.BoxGeometry(2.6, 0.05, 0.18), stripMat);
      s.position.set(x, 4.85, -2);
      scene.add(s);
    });

    var pGeo = new T.BufferGeometry();
    var pCount = reduced ? 60 : 200;
    var pPos = new Float32Array(pCount * 3);
    for (var pi = 0; pi < pCount; pi++) {
      pPos[pi * 3] = (Math.random() - 0.5) * 16;
      pPos[pi * 3 + 1] = Math.random() * 4 + 0.4;
      pPos[pi * 3 + 2] = (Math.random() - 0.5) * 12 - 1;
    }
    pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3));
    var particles = new T.Points(pGeo, new T.PointsMaterial({ color: 0x6fd3f2, size: 0.045, transparent: true, opacity: 0.5 }));
    scene.add(particles);

    /* ---------- central holographic table ---------- */
    var table = new T.Group();
    var base = new T.Mesh(new T.CylinderGeometry(1.45, 1.85, 0.92, 24), darkMetal);
    base.position.y = 0.46;
    table.add(base);
    var topDisc = new T.Mesh(new T.CylinderGeometry(1.72, 1.72, 0.09, 28), new T.MeshStandardMaterial({ color: 0x0e2238, emissive: 0x18b8cc, emissiveIntensity: 0.32, roughness: 0.35 }));
    topDisc.position.y = 0.96;
    table.add(topDisc);
    var ring = new T.Mesh(new T.TorusGeometry(1.72, 0.035, 8, 48), new T.MeshBasicMaterial({ color: 0x54e0f2 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 1.0;
    table.add(ring);
    var cone = new T.Mesh(
      new T.ConeGeometry(2.5, 2.1, 28, 1, true),
      new T.MeshBasicMaterial({ color: 0x38c8e8, transparent: true, opacity: 0.055, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })
    );
    cone.position.y = 2.05;
    table.add(cone);
    var spinRing = new T.Mesh(new T.TorusGeometry(1.05, 0.02, 6, 40), new T.MeshBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0.8 }));
    spinRing.rotation.x = Math.PI / 2.4; spinRing.position.y = 1.55;
    table.add(spinRing);
    scene.add(table);

    var HOLO = [];
    var holoDefs = window.LabData.DEPARTMENTS.map(function (d) { return { id: d.id, title: d.title, letter: d.letter, color: d.color, officer: d.officer, role: d.role }; });
    holoDefs.push({ id: 'cybershield', title: 'Operation CyberShield', letter: 'CS', color: '#e8b34b', officer: null, role: '', final: true });
    holoDefs.forEach(function (def, i) {
      var angle = (-62 + i * 25) * Math.PI / 180;
      var tex = hologramTexture(def, 'Select to begin', false);
      var mat = new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide });
      var panel = new T.Mesh(new T.PlaneGeometry(1.62, 1.02), mat);
      var x = Math.sin(angle) * 3.1, z = -Math.cos(angle) * 1.85 - 0.55;
      panel.position.set(x, 2.62, z);
      panel.lookAt(x * 0.55, 2.4, 8);
      panel.userData.holo = { id: def.id, def: def, baseY: 2.62, phase: i * 0.9 };
      scene.add(panel);
      HOLO.push(panel);
    });

    /* ---------- workstations + officers ---------- */
    var OFFICERS = {};
    var CLICKABLES = HOLO.slice();
    var DESK_POS = {
      phishing: [-5.7, -3.1], mobile: [-2.9, -4.1], password: [0, -4.5], forensics: [2.9, -4.1], network: [5.7, -3.1]
    };
    window.LabData.DEPARTMENTS.forEach(function (dept) {
      var pos = DESK_POS[dept.id];
      var x = pos[0], z = pos[1];
      var grp = new T.Group();
      var deskTop = new T.Mesh(new T.BoxGeometry(2.1, 0.09, 0.85), deskMat);
      deskTop.position.set(x, 0.8, z);
      grp.add(deskTop);
      [-0.95, 0.95].forEach(function (dx) {
        var legM = new T.Mesh(new T.BoxGeometry(0.09, 0.8, 0.7), darkMetal);
        legM.position.set(x + dx, 0.4, z);
        grp.add(legM);
      });
      var strip = new T.Mesh(new T.BoxGeometry(2.1, 0.04, 0.05), new T.MeshBasicMaterial({ color: new T.Color(dept.color) }));
      strip.position.set(x, 0.76, z + 0.44);
      grp.add(strip);
      var plateTex = (function () {
        var c = makeCanvas(256, 64), g = c.getContext('2d');
        g.fillStyle = '#0b1c30'; g.fillRect(0, 0, 256, 64);
        g.fillStyle = dept.color; g.font = 'bold 26px Arial'; g.textAlign = 'center';
        g.fillText(dept.officer.toUpperCase() + ' · ' + dept.letter, 128, 42);
        return new T.CanvasTexture(c);
      })();
      var plate = new T.Mesh(new T.PlaneGeometry(0.9, 0.22), new T.MeshBasicMaterial({ map: plateTex, side: T.DoubleSide }));
      plate.position.set(x, 0.9, z + 0.46);
      grp.add(plate);
      var tex = screenTexture(dept);
      [[-0.66, 0.5], [0.66, -0.5]].forEach(function (off, mi) {
        var mon = new T.Group();
        mon.position.set(x + off[0], 1.32, z + 0.22);
        mon.rotation.y = Math.PI + off[1];
        var frameM = new T.Mesh(new T.BoxGeometry(mi === 0 ? 1.05 : 0.8, mi === 0 ? 0.62 : 0.48, 0.05), darkMetal);
        mon.add(frameM);
        var scrM = new T.Mesh(new T.PlaneGeometry(mi === 0 ? 0.98 : 0.73, mi === 0 ? 0.55 : 0.41), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }));
        scrM.position.z = 0.03;
        mon.add(scrM);
        var stand = new T.Mesh(new T.BoxGeometry(0.08, 0.42, 0.06), darkMetal);
        stand.position.y = -0.5;
        mon.add(stand);
        grp.add(mon);
      });
      var kb = new T.Mesh(new T.BoxGeometry(0.85, 0.04, 0.3), darkMetal);
      kb.position.set(x, 0.87, z - 0.12);
      grp.add(kb);
      var chair = new T.Group();
      chair.position.set(x, 0, z - 0.95);
      var seat = new T.Mesh(new T.BoxGeometry(0.52, 0.07, 0.5), deskMat);
      seat.position.y = 0.74; chair.add(seat);
      var back = new T.Mesh(new T.BoxGeometry(0.5, 0.62, 0.06), deskMat);
      back.position.set(0, 1.12, -0.26); chair.add(back);
      var stem = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.7, 8), darkMetal);
      stem.position.y = 0.37; chair.add(stem);
      var cbase = new T.Mesh(new T.CylinderGeometry(0.3, 0.34, 0.05, 12), darkMetal);
      cbase.position.y = 0.03; chair.add(cbase);
      grp.add(chair);
      scene.add(grp);

      var officer = buildOfficer(dept);
      officer.scale.set(1.18, 1.18, 1.18);
      officer.position.set(x, 0, z - 0.95);
      scene.add(officer);
      OFFICERS[dept.id] = officer;

      [grp, officer].forEach(function (g) {
        g.traverse(function (obj) {
          if (obj.isMesh) { obj.userData.pickDeptId = dept.id; CLICKABLES.push(obj); }
        });
      });
    });

    /* ---------- camera controller ---------- */
    var VIEWS = {
      overview: { pos: new T.Vector3(0, 4.1, 9.4), tgt: new T.Vector3(0, 1.35, -1.8) },
      table: { pos: new T.Vector3(0, 2.9, 6.0), tgt: new T.Vector3(0, 2.0, -0.6) }
    };
    window.LabData.DEPARTMENTS.forEach(function (d) {
      var p = DESK_POS[d.id];
      VIEWS[d.id] = {
        pos: new T.Vector3(p[0] * 0.82, 2.0, p[1] + 3.0),
        tgt: new T.Vector3(p[0], 1.55, p[1] - 0.5)
      };
    });
    var camAnim = null;
    var currentView = 'overview';
    var currentTarget = VIEWS.overview.tgt.clone();
    var baseCamPos = VIEWS.overview.pos.clone();
    var lookYaw = 0, lookPitch = 0, targetYaw = 0, targetPitch = 0;
    camera.lookAt(currentTarget);
    function flyTo(viewName) {
      currentView = viewName;
      var v = VIEWS[viewName] || VIEWS.overview;
      targetYaw = 0; targetPitch = 0;
      camAnim = {
        t: 0, dur: reduced ? 0.05 : 1.35,
        fromPos: baseCamPos.clone(), toPos: v.pos.clone(),
        fromTgt: currentTarget.clone(), toTgt: v.tgt.clone()
      };
    }
    function easeInOut(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

    /* ---------- interaction (holograms, officers & drag-to-look) ---------- */
    var raycaster = new T.Raycaster();
    var pointer = new T.Vector2();
    var hoveredHolo = null;
    var drag = { down: false, moved: false, lastX: 0, lastY: 0, startX: 0, startY: 0 };

    function pickTarget(ev) {
      var rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      var hits = raycaster.intersectObjects(CLICKABLES, false);
      if (!hits.length) return null;
      var obj = hits[0].object;
      if (obj.userData && obj.userData.holo) return { id: obj.userData.holo.id, holo: obj };
      if (obj.userData && obj.userData.pickDeptId) return { id: obj.userData.pickDeptId, holo: null };
      return null;
    }

    function onPointerDown(ev) {
      drag.down = true;
      drag.moved = false;
      drag.startX = drag.lastX = ev.clientX;
      drag.startY = drag.lastY = ev.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    }
    function onPointerMove(ev) {
      if (drag.down) {
        var dx = ev.clientX - drag.lastX;
        var dy = ev.clientY - drag.lastY;
        drag.lastX = ev.clientX;
        drag.lastY = ev.clientY;
        if (Math.hypot(ev.clientX - drag.startX, ev.clientY - drag.startY) > 6) drag.moved = true;
        targetYaw = Math.max(-0.55, Math.min(0.55, targetYaw - dx * 0.0032));
        targetPitch = Math.max(-0.22, Math.min(0.28, targetPitch + dy * 0.0024));
        return;
      }
      var picked = pickTarget(ev);
      var hitHolo = picked ? picked.holo : null;
      if (hoveredHolo && hoveredHolo !== hitHolo) hoveredHolo.scale.set(1, 1, 1);
      hoveredHolo = hitHolo;
      if (hitHolo) hitHolo.scale.set(1.07, 1.07, 1);
      renderer.domElement.style.cursor = picked ? 'pointer' : 'grab';
    }
    function onPointerUp(ev) {
      if (!drag.down) return;
      var wasMoved = drag.moved;
      drag.down = false;
      var picked = pickTarget(ev);
      renderer.domElement.style.cursor = picked ? 'pointer' : 'grab';
      if (!wasMoved && picked && typeof onSelect === 'function') onSelect(picked.id);
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    function officerState(id, state) {
      var o = OFFICERS[id];
      if (!o) return;
      var ud = o.userData.officer;
      ud.state = state;
      if (state === 'talking' || state === 'greet' || state === 'point') {
        ud.targetPose = 0; ud.targetXOff = 0.46; ud.targetZOff = -0.08;
      } else if (state === 'typing' || state === 'returning') {
        ud.targetPose = 1; ud.targetXOff = 0; ud.targetZOff = 0;
        if (state === 'returning') ud.state = 'typing';
      } else if (state === 'celebrate') {
        ud.targetPose = 0; ud.targetXOff = 0.46; ud.targetZOff = -0.08; ud.celebrateT = 1.8;
      } else {
        ud.targetPose = 1; ud.targetXOff = 0; ud.targetZOff = 0;
      }
    }

    function refreshHolograms(summary) {
      HOLO.forEach(function (panel) {
        var def = panel.userData.holo.def;
        var info = summary[def.id] || {};
        var locked = !!info.locked;
        var oldMap = panel.material.map;
        var tex = hologramTexture(
          { title: def.title, letter: def.letter, color: def.color, officer: def.officer, role: def.role, frac: info.frac },
          locked ? 'LOCKED' : (info.text || ''),
          locked
        );
        panel.material.map = tex;
        panel.material.needsUpdate = true;
        if (oldMap && oldMap.dispose) oldMap.dispose();
      });
    }

    function resize() {
      var w = container.clientWidth || window.innerWidth || 800;
      var hgt = container.clientHeight || window.innerHeight || 480;
      renderer.setSize(w, hgt, false);
      camera.aspect = w / hgt;
      camera.updateProjectionMatrix();
    }
    resize();
    var ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(resize); ro.observe(container); }
    window.addEventListener('resize', resize);
    var visible = true;
    document.addEventListener('visibilitychange', function () { visible = !document.hidden; });
    var onScreen = true;
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; }, { threshold: 0.05 }).observe(container);
    }

    var clock = new T.Clock();
    var raf = null;
    var camOffsetVec = new T.Vector3();
    function animate() {
      raf = requestAnimationFrame(animate);
      if (!visible || !onScreen) return;
      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.elapsedTime;
      if (camAnim) {
        camAnim.t += dt;
        var k = Math.min(1, camAnim.t / camAnim.dur);
        var e = easeInOut(k);
        baseCamPos.lerpVectors(camAnim.fromPos, camAnim.toPos, e);
        currentTarget.lerpVectors(camAnim.fromTgt, camAnim.toTgt, e);
        if (k >= 1) camAnim = null;
      }
      var lookK = Math.min(1, dt * 7);
      lookYaw += (targetYaw - lookYaw) * lookK;
      lookPitch += (targetPitch - lookPitch) * lookK;
      camOffsetVec.copy(baseCamPos).sub(currentTarget);
      if (Math.abs(lookYaw) > 0.0005 || Math.abs(lookPitch) > 0.0005) {
        var r = camOffsetVec.length();
        var theta = Math.atan2(camOffsetVec.x, camOffsetVec.z) + lookYaw;
        var phi = Math.acos(Math.max(-0.99, Math.min(0.99, camOffsetVec.y / r))) + lookPitch;
        phi = Math.max(0.25, Math.min(Math.PI * 0.48, phi));
        camOffsetVec.set(
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi),
          r * Math.sin(phi) * Math.cos(theta)
        );
      }
      camera.position.copy(currentTarget).add(camOffsetVec);
      camera.lookAt(currentTarget);
      if (!reduced) particles.rotation.y = t * 0.012;
      spinRing.rotation.z = t * 0.5;
      ring.material.color.setHSL(0.52, 0.85, 0.55 + Math.sin(t * 1.6) * 0.06);
      var holoTargetOpacity = (currentView === 'overview' || currentView === 'table') ? 1 : 0.14;
      HOLO.forEach(function (panel) {
        var ud = panel.userData.holo;
        panel.position.y = ud.baseY + (reduced ? 0 : Math.sin(t * 0.9 + ud.phase) * 0.06);
        panel.material.opacity += (holoTargetOpacity - panel.material.opacity) * Math.min(1, dt * 4);
      });
      window.LabData.DEPARTMENTS.forEach(function (d) {
        var o = OFFICERS[d.id];
        var ud = o.userData.officer;
        if (ud.state === 'celebrate') {
          ud.celebrateT -= dt;
          if (ud.celebrateT <= 0) officerState(d.id, 'returning');
        }
        poseOfficer(ud, t, dt);
      });
      renderer.render(scene, camera);
    }
    animate();

    return {
      flyTo: flyTo,
      officerState: officerState,
      celebrate: function (id) { officerState(id, 'celebrate'); },
      refreshHolograms: refreshHolograms,
      setReducedMotion: function (val) {
        reduced = !!val;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, reduced ? 1 : 1.75));
        resize();
      },
      setQuality: function (low) {
        renderer.setPixelRatio(low ? 1 : Math.min(window.devicePixelRatio || 1, reduced ? 1 : 1.75));
        particles.visible = !low;
        resize();
      },
      dispose: function () {
        if (raf) cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        if (ro) ro.disconnect();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
      },
      isReducedMotion: function () { return reduced; }
    };
  }

  window.LabOffice3D = { init: init };
})();
