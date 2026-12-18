'use strict';
/* =====================================================================
   cmoon.js: C-MOON (Beyonder). White Snake, evolved by a Loca.
     M1 Punch.
     1  Gravity Shift. Tap: gravity turns sideways for everyone near you,
        cars and loose things too. They fall sideways until they hit a
        wall, and the further they fall the more it hurts. Hold 1 to flip
        yourself as well (you can walk on the wall you land on; Space pushes
        off). Press 1 again: gravity goes back to normal for everyone near
        you and everyone you flipped, and they drop.
     2  Up. Grab someone, C-Moon's left eye flashes green, the world turns
        upside down and you fall up into the sky with them. Then gravity
        comes back and it throws them down head first.
     3  Karate. A punch, then the two of you square up and circle. Five
        rounds: a key flashes up, the first to press it lands a punch to the
        head. You hit harder, and a lot harder if either of you is flipped.
     4  Invert. Lunge. Land it and you see their body: one second to click
        where C-Moon hits. Legs, hands, arms, the head, or the torso.
   ===================================================================== */
STANDS.cmoon = {
  name: 'C-MOON', rarity: 'beyonder', pal: ['#7dbb55', '#c6bfe3', '#cfd34c'], feat: 'cm9', kit: 'cmoon', cry: 'C-MOON!', ability: 'Gravity', front: [1, 2, 4, 6, 7, 8, 9], evolvedFrom: 'ws',
  desc: "White Snake, evolved by a Loca. Click to punch. 1 Gravity Shift: tap and gravity turns sideways for everyone near you (cars and loose things too). They fall sideways into the nearest wall, and the further they fall the more it hurts. Hold 1 to flip yourself too. Press 1 again and gravity comes back for all of them. 2 Up: grab someone and fall up into the sky with them upside down, then throw them down head first. 3 Karate: square up for five rounds. Press the key that flashes up first to land a punch to the head (much harder while gravity is flipped). 4 Invert: lunge, then pick where it hits in one second. Legs, hands, arms, the head or the torso."
};
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.cmoon = '#7dbb55';
if (typeof BORROW !== 'undefined' && !BORROW.cmoon) BORROW.cmoon = BORROW.sp;
if (typeof EVOLVE !== 'undefined') EVOLVE.ws = 'cmoon';
if (typeof PT_POSE !== 'undefined') PT_POSE.karate = 8;
const _cmY = new THREE.Vector3(0, 1, 0), _cmQ = new THREE.Quaternion(), _cmQ2 = new THREE.Quaternion(), _cmV = new THREE.Vector3(), _cmV2 = new THREE.Vector3();

/* ---------------- the look ---------------- */
const CMM = {
  _band: null,
  band() {
    if (this._band) return this._band;
    const t = Tex.make(512, 64, (g, w, h) => {
      g.fillStyle = '#f1f0f6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#3a3f52'; g.font = "bold 34px 'Dela Gothic One', Arial, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < 4; i++) {
        const x = i * 128 + 64; g.fillText('ACTG', x + 10, h / 2 + 2);
        g.beginPath(); g.moveTo(x - 50, 42); g.lineTo(x - 40, 22); g.lineTo(x - 30, 42); g.closePath(); g.lineWidth = 3; g.strokeStyle = '#3a3f52'; g.stroke();
      }
    }, { repeat: true });
    return (this._band = t);
  },
  face(g) {
    const cx = 128;
    g.fillStyle = '#76b54e'; g.fillRect(0, 0, 512, 256);
    const gr = g.createLinearGradient(cx - 110, 0, cx + 110, 0); gr.addColorStop(0, 'rgba(40,80,30,0.45)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,80,30,0.45)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    // the bands over the top of the head
    g.fillStyle = '#4c5a46'; g.fillRect(cx - 74, 14, 148, 10); g.fillRect(cx - 62, 32, 124, 7);
    // a gold squiggle on the forehead
    g.strokeStyle = '#d8b13a'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(cx - 18, 74); g.bezierCurveTo(cx - 6, 50, cx + 6, 94, cx + 20, 64); g.stroke();
    g.beginPath(); g.arc(cx - 20, 77, 4.5, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx + 22, 61, 3, 0, TAU); g.stroke();
    // red eyes, rings inside, spiky yellow lashes
    for (const s of [-1, 1]) {
      const x = cx + s * 31, y = 110;
      g.fillStyle = '#1d2a14'; g.beginPath(); g.ellipse(x, y, 18, 15, 0, 0, TAU); g.fill();
      g.fillStyle = '#e0392c'; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill();
      g.strokeStyle = '#7a1410'; g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x, y, 2.5 + i * 2.6, 0, TAU); g.stroke(); }
      g.strokeStyle = '#f2d23a'; g.lineWidth = 3;
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * 0.14); g.beginPath(); g.moveTo(x + Math.cos(a) * 16, y + Math.sin(a) * 13); g.lineTo(x + Math.cos(a) * 27, y + Math.sin(a) * 23); g.stroke(); }
    }
    // the grin: two rows of square teeth
    g.fillStyle = '#1d2a14'; g.fillRect(cx - 32, 150, 64, 28);
    g.fillStyle = '#f4f1e6'; for (let i = 0; i < 6; i++) { g.fillRect(cx - 29 + i * 10, 152.5, 8.5, 11); g.fillRect(cx - 29 + i * 10, 165, 8.5, 11); }
  },
  arrowGeo: null,
  /* a stubby green arrow, pointing +y */
  arrow(par, mat, x, y, z, rx, rz, s = 1) {
    if (!this.arrowGeo) { const a = new THREE.ConeGeometry(0.03, 0.06, 4); a.translate(0, 0.07, 0); const b = new THREE.BoxGeometry(0.018, 0.05, 0.012); b.translate(0, 0.025, 0); this.arrowGeo = [a, b]; }
    const g = grp(par, x, y, z); g.rotation.set(rx, 0, rz); g.scale.setScalar(s);
    const h1 = mesh(this.arrowGeo[0], mat, g); h1.rotation.y = Math.PI / 4; mesh(this.arrowGeo[1], mat, g);
    return g;
  },
  model(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.05 }, o || {}));
    const X = {
      body: std(pal[1], { roughness: 0.42 }), green: std(pal[0], { roughness: 0.55 }), dgreen: std('#4c8636', { roughness: 0.6 }), skirt: std(pal[2], { roughness: 0.75, side: THREE.DoubleSide }),
      gold: std('#e2b443', { metalness: 0.8, roughness: 0.25, emissive: '#e2b443', emissiveIntensity: 0.12 }), fuzz: std('#6aa548', { roughness: 0.98 }), dark: std('#3e4a39', { roughness: 0.5 }),
      band: std('#ffffff', { map: this.band(), roughness: 0.5 })
    };
    const hum = new Humanoid({
      skin: pal[1], skinMat: X.body, shirtMat: X.body, pantsMat: X.body, shoeMat: X.body, gloveMat: X.body, body: 'm', muscle: true,
      height: 1.12, bulk: 1.04, chestW: 1.02, arm: 1.3, leg: 1.2, sleeves: 'none', hair: 'Bald', hiFace: true,
      face: { skin: '#76b54e', eyes: 'Fierce', eyeColor: '#e0392c', mouth: 'Neutral', hairColor: '#4c8636', browColor: '#4c8636' },
      headMat: tex => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })
    });
    const J = hum.j, d = hum.dim, r = hum.headR, A = hum.accGroup;
    { const ft = hum.faceTex, fg = (ft.canvas || ft.image).getContext('2d'), k = ft.faceScale || 1; fg.setTransform(k, 0, 0, k, 0, 0); CMM.face(fg); fg.setTransform(1, 0, 0, 1, 0, 0); ft.needsUpdate = true; }
    const U = new THREE.SphereGeometry(1, 14, 10);
    const E = (par, mat, x, y, z, sx, sy, sz) => { const m = mesh(U, mat, par, x, y, z); m.scale.set(sx, sy, sz); return m; };
    // the crest down the middle of the head and the horn on top
    E(A, X.green, 0, r * 0.86, -r * 0.08, r * 0.12, r * 0.26, r * 0.86);
    const hn = grp(A, 0, r * 0.98, r * 0.32); hn.rotation.x = 0.35;
    mesh(new THREE.ConeGeometry(r * 0.13, r * 0.95, 8), X.green, hn, 0, r * 0.42, 0);
    for (const z of [r * 0.22, -r * 0.14]) { const b = mesh(new THREE.TorusGeometry(r * 1.01, r * 0.045, 6, 22, Math.PI), X.dark, A, 0, r * 0.06, z); b.rotation.y = 0; }
    // the left eye glows green when it turns gravity
    const eye = new THREE.Sprite(new THREE.SpriteMaterial({ map: CMX.glowTex(), color: '#7dff6a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    eye.scale.setScalar(0.32); eye.position.set(r * 0.33, r * 0.12, r * 0.95); A.add(eye);
    // the yoke over the shoulders, ringed with arrows
    Buff.noEars(hum);
    const { fz } = Buff.body(hum, { mat: X.body, arms: X.green, line: std('#6d6a94', { roughness: 0.7 }), glutes: false, waist: 0.56, chest: 1.04 });
    const sp = J.spine, ny = hum.spineY(0.95);
    const yk = mesh(new THREE.CylinderGeometry(d.tw * 0.66, d.tw * 0.8, 0.075, 30, 1), X.green, sp, 0, ny + 0.004, 0); yk.scale.z = 0.8;
    for (let i = 0; i < 12; i++) {
      const a = (i / 11 - 0.5) * 2.5, side = Math.sin(a) >= 0 ? 1 : -1;
      CMM.arrow(sp, X.green, Math.sin(a) * d.tw * 0.74, ny + 0.02, Math.cos(a) * d.tw * 0.5 * (i % 2 ? 1 : -1), 0.15 * (i % 2 ? 1 : -1), -side * (0.3 + Math.abs(Math.sin(a)) * 0.5), 1.1);
    }
    // straps across the chest and the ACTG band
    for (const s of [1, -1]) { const st = mesh(new THREE.BoxGeometry(0.042, d.torsoLen * 0.6, 0.014), X.green, sp, s * 0.056, hum.spineY(0.68), fz(0.09, hum.spineY(0.74)) + 0.004); st.rotation.z = s * 0.5; }
    const bd = mesh(new THREE.CylinderGeometry(d.tw * 0.5, d.tw * 0.5, 0.06, 28, 1, true), X.band, sp, 0, hum.spineY(0.8), 0.006); bd.scale.z = (fz(0.1, hum.spineY(0.78)) + 0.012) / (d.tw * 0.5);
    // the fuzzy belt with a gold buckle and an arrow under it; the skirt
    const hp = J.hips, pw = d.pw, pd = d.pd;
    const belt = mesh(new THREE.TorusGeometry(1, 0.17, 8, 28), X.fuzz, hp, 0, 0.06, 0); belt.rotation.x = Math.PI / 2; belt.scale.set(pw * 0.6, pd * 0.68, 0.16);
    mesh(new THREE.BoxGeometry(0.08, 0.06, 0.02), X.gold, hp, 0.03, 0.06, pd * 0.72);
    CMM.arrow(hp, X.green, 0.03, 0.0, pd * 0.72, Math.PI, 0, 0.9);
    const sk = mesh(new THREE.CylinderGeometry(pw * 0.6, pw * 0.78, 0.2, 22, 1, true), X.skirt, hp, 0, -0.06, 0); sk.scale.z = pd / pw * 1.05; sk.rotation.z = 0.06;
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', sh = J['sh' + k], el = J['el' + k];
      // green sleeves from the shoulder to the wrist, bands, arrows down the outside
      mesh(capsule(d.ur * 1.14, d.ua * 0.62), X.green, sh, 0, -d.ua * 0.48, 0);
      mesh(capsule(d.fr * 1.16, d.fa * 0.6), X.green, el, 0, -d.fa * 0.45, 0);
      for (const y of [-d.ua * 0.94, -d.fa * 0.06]) mesh(new THREE.TorusGeometry(d.ur * 1.12, 0.012, 6, 16), X.dgreen, y < -d.ua * 0.5 ? sh : el, 0, y, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++) CMM.arrow(sh, X.green, s * d.ur * 1.05, -d.ua * (0.25 + i * 0.25), 0, 0, s * 1.2, 0.85);
      CMM.arrow(el, X.green, s * d.fr * 1.1, -d.fa * 0.4, 0, 0, s * 1.3, 0.75);
      // knee pads and white shoes with green arrows on the toes
      E(J['knee' + k], X.body, 0, 0.01, d.sr * 0.9, d.sr * 1.15, d.sr * 1.3, d.sr * 0.8);
      const ft = J['foot' + k];
      if (ft) CMM.arrow(ft, X.green, 0, 0.03, 0.08, Math.PI / 2 - 0.2, 0, 0.9);
    }
    hum.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); weldStand(hum.root);
    return { root: hum.root, hum, j: J, M, X, eye, kit: 'cmoon', kind: 'cmoon', side: 1, idle(t, dt) { CMM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 idle · 1 punch · 2 grab · 3 holding them up · 4 throwing them down · 5 karate stance · 6 karate punch
     7 lunge · 8 arm through the torso · 9 turning gravity */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    const s = m.side || 1, mir = P => Pose3.mir(P, s);
    const legs = { hipL: [-0.12, 0, 0.06], kneeL: [0.22], hipR: [-0.02, 0, -0.06], kneeR: [0.12] };
    let P, rate = 16;
    switch (act) {
      case 1: P = mir({ spine: [0.14, -0.3, 0], head: [-0.05, 0.24, 0], shR: [-1.6, 0, 0.12], elR: [-0.05], shL: [-0.8, 0, -0.3], elL: [-1.6], hipL: [-0.4], kneeL: [0.5], hipR: [0.14], kneeR: [0.25] }); rate = 24; break;
      case 2: P = Object.assign({ spine: [0.3, -0.15, 0], head: [-0.1, 0.1, 0], shR: [-1.65, 0, 0.05], elR: [-0.1], handR: [0.2, 0, 0], shL: [-0.5, 0, -0.3], elL: [-1.1] }, legs); rate = 26; break;
      case 3: P = Object.assign({ spine: [-0.1, 0, 0], head: [-0.3, 0, 0], shR: [-2.85, 0, 0.12], elR: [-0.25], handR: [0.3, 0, 0], shL: [-0.6, 0, 0.9], elL: [-0.4] }, legs); rate = 14; break;
      case 4: P = Object.assign({ spine: [0.55, 0, 0], head: [0.2, 0, 0], shR: [-0.35, 0, 0.2], elR: [-0.1], shL: [-0.2, 0, 0.6], elL: [-0.3], hipL: [-0.6], kneeL: [0.7] }, legs); rate = 30; break;
      case 5: P = { spine: [0.16, 0.42, 0], head: [-0.05, -0.38, 0], shL: [-1.05, 0, -0.3], elL: [-1.95], shR: [-0.65, 0, 0.4], elR: [-2.15], hipL: [-0.55, 0, 0.18], kneeL: [0.75], hipR: [-0.1, 0, -0.2], kneeR: [0.5] }; rate = 12; break;
      case 6: P = mir({ spine: [0.12, -0.35, 0], head: [-0.1, 0.3, 0], shR: [-1.75, 0, 0.05], elR: [-0.04], shL: [-1.0, 0, -0.3], elL: [-1.9], hipL: [-0.5], kneeL: [0.6], hipR: [0.1], kneeR: [0.3] }); rate = 34; break;
      case 7: P = { spine: [0.45, 0, 0], head: [-0.25, 0, 0], shL: [-1.55, 0, -0.15], elL: [-0.25], shR: [-1.55, 0, 0.15], elR: [-0.25], handL: [-0.6, 0, 0], handR: [-0.6, 0, 0], hipL: [-0.9], kneeL: [0.6], hipR: [0.35], kneeR: [0.2] }; rate = 26; break;
      case 8: P = { spine: [0.32, -0.42, 0], head: [-0.1, 0.35, 0], shR: [-1.62, 0, 0.02], elR: [0], handR: [-0.1, 0, 0], shL: [-0.4, 0, -0.5], elL: [-1.4], hipL: [-0.75], kneeL: [0.7], hipR: [0.3], kneeR: [0.2] }; rate = 40; break;
      case 9: P = Object.assign({ spine: [-0.12, 0, 0], head: [-0.25, 0, 0], shL: [-0.35, 0, 1.35], elL: [-0.35], handL: [0, 0, 0.5], shR: [-0.35, 0, -1.35], elR: [-0.35], handR: [0, 0, -0.5] }, legs); rate = 12; break;
      default: P = Object.assign({ spine: [0.02, 0, 0], head: [0.05, 0, 0], shL: [-0.12, 0, 0.42], elL: [-0.32, 0, 0], handL: [0, 0, 0.35], shR: [-0.12, 0, -0.42], elR: [-0.32, 0, 0], handR: [0, 0, -0.35] }, legs);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
    if (m.eye) m.eye.material.opacity = Math.max(0, (m.eyeT || 0) - t) > 0 ? 0.9 + Math.sin(t * 40) * 0.1 : damp(m.eye.material.opacity, 0, 8, dt);
  }
};

/* ---------------- effects ---------------- */
const CMX = {
  /* a hit that i-frames stopped: a small pale flash where it would have landed */
  _blkT: 0,
  block(p) {
    const now = performance.now(); if (now - this._blkT < 180) return; this._blkT = now;
    FX.ring(p.clone().add(V3(0, 1.1, 0)), '#e8fff0', 0.7, 0.22);
  },
  _glow: null,
  glowTex() {
    if (this._glow) return this._glow;
    return (this._glow = Tex.make(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, { repeat: false }));
  },
  eye(m, dur = 1.2) { if (m) m.eyeT = (m._lt || 0) + dur; },
  tint(on, col = 'rgba(80,255,110,0.28)') {
    let el = $('#cmTint');
    if (!el) { el = h('div', { id: 'cmTint', style: 'position:fixed;inset:0;pointer-events:none;z-index:7;opacity:0;transition:opacity .35s;mix-blend-mode:screen' }); document.body.append(el); }
    el.style.background = `radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, ${col} 100%)`; el.style.opacity = on ? 1 : 0;
  },
  wave(p, col = '#7dff6a') {
    FX.ring(p.clone().add(V3(0, 0.1, 0)), col, GF.R, 0.7);
    FX.ring(p.clone().add(V3(0, 1.2, 0)), col, GF.R * 0.6, 0.5);
    FX.particles(p.clone().add(V3(0, 1, 0)), 24, FX.geo.chunk, FX.mat(col, true), 9, 0.7, 0);
    Sfx.tone({ freq: 70, to: 40, type: 'sawtooth', gain: 0.12, dur: 0.9 }); Sfx.tone({ freq: 520, to: 260, type: 'sine', gain: 0.05, dur: 0.6, delay: 0.05 });
  },
  dust(p, n = 10) { FX.particles(p, n, FX.geo.chunk, FX.mat('#b9b2a4'), 3.2, 0.7); },
  thud(p, k) { Sfx.noise({ type: 'lowpass', freq: 260, gain: clamp(0.2 + k * 0.4, 0, 0.7) * (Sfx.distGain ? Sfx.distGain(p) : 1), dur: 0.25 }); },
  /* a beating heart, on the outside of a chest */
  heart() {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#c0182c', roughness: 0.25, metalness: 0.1, emissive: '#3a0008', emissiveIntensity: 0.5 });
    const dk = MAT.std('#6e0b18', 0.5);
    for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.05, 12, 10), m, g, s * 0.032, 0.02, 0); b.scale.set(1, 1.05, 0.85); }
    const c = mesh(new THREE.ConeGeometry(0.07, 0.1, 12), m, g, 0, -0.04, 0); c.rotation.x = Math.PI; c.scale.z = 0.8;
    for (const [x, rz] of [[-0.02, 0.3], [0.025, -0.2], [0.0, 0.05]]) { const v = mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.07, 6), dk, g, x, 0.07, -0.01); v.rotation.z = rz; }
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });
    return g;
  }
};

/* ---------------- gravity, sideways ----------------
   Anyone with _gf falls along g (horizontal) instead of down. Hooked into the one
   move every body shares (Phys.move), so NPCs, street people and you all do it the same way. */
const GF = {
  R: 16, list: new Set(), cars: new Set(), bodies: new Set(), peers: new Set(), roll: 0, MAX: 25,
  _lat: new THREE.Vector3(), _fw: new THREE.Vector3(), _rt: new THREE.Vector3(),
  dir(from, to, fb) { const d = V3(to.x - from.x, 0, to.z - from.z); if (d.lengthSq() < 0.25) d.set(fb.x, 0, fb.z); if (d.lengthSq() < 1e-6) d.set(0, 0, 1); return d.normalize(); },
  /* someone else's copy of a person: tilt it so it looks sideways; the owner moves it for real */
  vis(e, g, by) {
    if (!e || e.dead || !e.root) return;
    if (!e.sx) ES.get(e);
    const now = performance.now();
    e._gfV = { g: V3(g.x, 0, g.z).normalize(), until: now + 9500, t0: now, landed: false, by };
  },
  /* a gravity shift cast on another client: flip the people this client owns, tilt the rest */
  npcs(p, r, fb, on, by) {
    for (const e of Enemies.list) {
      if (e.dead || !e.pos || e._erased) continue;
      const near = e.pos.distanceTo(p) < r;
      if (e.remote) {
        if (on && near) this.vis(e, this.dir(p, e.pos, fb), by);
        else if (!on && e._gfV && (near || e._gfV.by === by)) delete e._gfV;
        continue;
      }
      if (on && near) { this.flipE(e, this.dir(p, e.pos, fb), false); if (e._gf) e._gf.by = by; }
      else if (!on && e._gf && (near || e._gf.by === by)) this.unflipE(e);
    }
  },
  flipE(e, g, byMe) {
    if (!e || e.dead) return;
    if (e !== Player) { if (e.remote || !e.pos) return; ES.get(e); e.stun = Math.max(e.stun || 0, 0.3); }
    if (e === Player && Player._gf) this.unflipE(Player);
    e._gf = { g: V3(g.x, 0, g.z).normalize(), fv: 0, dist: 0, landed: false, t: 0, lift: 2.6, byMe: !!byMe };
    delete e._gfR; this.list.add(e);
    if (e === Player) {
      // the view turns with gravity: the wall you fall toward becomes the floor, and you keep looking where you were looking
      this.ease = { from: R.camera.quaternion.clone(), t: 0 };
      this.lookTo(_cmQ.setFromUnitVectors(_cmY, _cmV.copy(e._gf.g).negate()).invert());
      UI.toast(byMe ? 'Gravity is sideways for you too. Walk on the wall, Space to push off.' : 'Your gravity just turned sideways!', 'gold', 2400);
    }
  },
  unflipE(e) {
    const F = e._gf; if (!F) return;
    delete e._gf; this.list.delete(e);
    e._gfR = { y0: e.pos.y, t: 0, byMe: F.byMe };
    if (e !== Player && e.root) { e.root.rotation.x = 0; e.root.rotation.z = 0; }
    if (e.vel) e.vel.y = Math.min(e.vel.y, 0);
    if (e === Player) { this.ease = { from: R.camera.quaternion.clone(), t: 0 }; this.lookTo(_cmQ.setFromUnitVectors(_cmY, _cmV.copy(F.g).negate())); }
  },
  /* re-express where you are looking in another frame (q takes the old frame to the new one) */
  lookTo(q) {
    const d = _cmV2.set(0, 0, -1).applyEuler(new THREE.Euler(Player.pitch, Player.yaw, 0, 'YXZ')).applyQuaternion(q);
    Player.yaw = Math.atan2(-d.x, -d.z); Player.pitch = clamp(Math.asin(clamp(d.y, -1, 1)), -1.5, 1.5);
  },
  /* after the player's own camera is set: turn it into the sideways frame, ease any change */
  cam(dt) {
    const F = Player._gf, q = R.camera.quaternion;
    if (Player.camLock) { CMK.camLocked(dt); return; }
    if (F) q.premultiply(_cmQ.setFromUnitVectors(_cmY, _cmV.copy(F.g).negate()));
    CMK.camRoll = dampAngle(CMK.camRoll, CMK.camRollWant, 6, dt);
    let roll = CMK.camRoll;
    if (CMI.st && CMI.st.dizzyUntil > performance.now()) roll += Math.sin(performance.now() / 600) * 0.16;
    if (Math.abs(roll) > 1e-4) q.multiply(_cmQ2.setFromAxisAngle(_cmV.set(0, 0, 1), roll));
    if (this.ease) { this.ease.t += dt; const k = smooth(clamp(this.ease.t / 0.45, 0, 1)); if (k < 1) q.slerpQuaternions(this.ease.from, q.clone(), k); else this.ease = null; }
    if (F) { R.camera.position.y -= Player.eye * 0.45; R.camera.position.addScaledVector(F.g, F.landed ? -1.0 : -0.6); }
    if (CMI.st && CMI.st.dizzyUntil > performance.now()) { const t = performance.now() / 1000; R.camera.position.x += Math.sin(t * 1.3) * 0.05; R.camera.position.y += Math.sin(t * 2.1) * 0.03; }
  },
  mine() { for (const e of this.list) if (e._gf.byMe) return true; if (this.peers.size) return true; for (const e of Enemies.list) if (e._gfV && e._gfV.by === 'me') return true; for (const c of this.cars) if (c._gf.byMe) return true; return false; },
  /* every body's move, when its gravity is sideways */
  move(e, dt, pm0) {
    const F = e._gf, g = F.g; F.t += dt;
    const lat = this._lat.set(0, 0, 0);
    if (e === Player && Player.enabled && !Player.downed && !(typeof Stun !== 'undefined' && Stun.t > 0) && !Player.camLock) {
      const fz = (Input.held('KeyW') ? 1 : 0) - (Input.held('KeyS') ? 1 : 0), fx = (Input.held('KeyD') ? 1 : 0) - (Input.held('KeyA') ? 1 : 0);
      if ((fx || fz) && !(CMI.st && CMI.st.l >= 2)) {
        const fw = Player.forward(this._fw), rt = this._rt.set(1, 0, 0).applyQuaternion(R.camera.quaternion);
        lat.addScaledVector(fw, fz).addScaledVector(rt, fx); lat.addScaledVector(g, -lat.dot(g)); if (!F.landed) lat.y = 0;
        const L = lat.length(); if (L > 1e-3) lat.multiplyScalar((Input.held('ShiftLeft') ? 6.5 : 4.2) * (CMI.st && CMI.st.l ? 0.45 : 1) / L);
      }
      if (F.landed && Input.pressed('Space')) { F.fv = -6; F.landed = false; F.dist = 0; Sfx.whoosh && Sfx.whoosh(); }
    }
    if (!F.landed) F.fv = Math.min(F.fv + 17 * dt, 32);
    F.lift = damp(F.lift, 0, 1.6, dt);
    const along = F.landed ? 1.5 : F.fv;
    e.vel.set(g.x * along + lat.x, F.lift + lat.y, g.z * along + lat.z);
    const bx = e.pos.x, bz = e.pos.z;
    pm0.call(Phys, e, dt);
    const moved = (e.pos.x - bx) * g.x + (e.pos.z - bz) * g.z;
    if (!F.landed) {
      if (moved > 0) F.dist += moved;
      if (F.fv > 2 && moved < F.fv * dt * 0.3) this.land(e);
      else if (F.dist > 85 || F.t > 9) this.unflipE(e);   // nothing out there to land on: gravity gives up on them
    } else if (moved > along * dt * 0.7) { F.landed = false; F.fv = along; }  // walked off the edge of the wall
    if (F && e._gf && F.t > this.MAX) this.unflipE(e);
  },
  land(e) {
    const F = e._gf, d = F.dist, dmg = clamp((d - 2.5) * 3.4, 0, 95);
    F.landed = true; F.fv = 0; F.dist = 0;
    const p = e.pos.clone().add(V3(0, 0.9, 0)).addScaledVector(F.g, 0.4);
    CMX.dust(p, 6 + Math.min(14, d | 0)); CMX.thud(p, d / 25);
    if (dmg > 0.5) { this.hurt(e, dmg, p, F.byMe); if (dmg > 30) FX.text(p.clone().add(V3(0, 0.6, 0)), 'SPLAT', '#ff6b5c', 0.4, 0.9); }
  },
  hurt(e, dmg, p, byMe) {
    if (e === Player) { Player.damage(dmg, p); Player.kick -= Math.min(0.08, dmg * 0.002); return; }
    if (e.remote || e.dead) return;
    if (byMe) G3.hurt(e, dmg, { stun: 0.8 }); else Combat.damageEnemy(e, dmg, { stun: 0.8 });
  },
  /* after a normal-gravity move: the drop once gravity came back */
  drop(e) {
    const R2 = e._gfR; R2.t += 1 / 60; R2.y0 = Math.max(R2.y0, e.pos.y);
    if (e.onGround || R2.t > 6) {
      const h2 = R2.y0 - e.pos.y; delete e._gfR;
      if (h2 > 3) { const p = e.pos.clone().add(V3(0, 0.3, 0)); this.hurt(e, clamp((h2 - 3) * 5, 0, 90), p, R2.byMe); CMX.dust(p, 8); CMX.thud(p, h2 / 12); }
    }
  },
  /* cars: off the road and sideways into whatever is there */
  flipCar(c, g, byMe, by) {
    if (!c || c.disposed) return;
    c._gf = { g: V3(g.x, 0, g.z).normalize(), fv: 0, dist: 0, landed: false, t: 0, y0: c.y, byMe: !!byMe, by: by || null };
    this.cars.add(c); c.air = true; c.vy = 0; c.vel.set(0, 0, 0); c.parkBrake = false;
    if (c === OpenWorld.car) UI.toast('Gravity turned sideways, car and all!', 'gold', 2200);
  },
  unflipCar(c) { if (!c._gf) return; delete c._gf; this.cars.delete(c); c.air = true; c.vy = 0; c.vel.multiplyScalar(0.2); },
  /* the car I'm driving isn't moved by Traffic: it falls in driveUpdate, the same way */
  mineCar(c) { return c === OpenWorld.car; },
  carPre(dt) {
    for (const c of this.cars) {
      if (c.disposed || !Traffic.cars.includes(c)) { this.cars.delete(c); if (c._gf) delete c._gf; continue; }
      if (!this.mineCar(c)) this.carPreOne(c, dt);
    }
  },
  carPreOne(c, dt) {
    const F = c._gf; F.t += dt; c.air = true;
    if (!F.landed) F.fv = Math.min(F.fv + 17 * dt, 30);
    const v = F.landed ? 0.4 : F.fv;
    c.vel.set(F.g.x * v, 0, F.g.z * v);
    c.vy = 21 * dt + clamp(F.y0 + 1.1 - c.y, -1, 1) * 2.5;
    c.yawRate = 0; c.pitchV = 0; c.rollV = 0;
    const f = c.fwd(_cmV), rgt = c.right(_cmV2), gf = F.g.dot(f), gr = F.g.dot(rgt);
    let tp = 0, tr = 0; if (Math.abs(gf) > Math.abs(gr)) tp = gf > 0 ? -Math.PI / 2 : Math.PI / 2; else tr = -gr > 0 ? Math.PI / 2 : -Math.PI / 2;
    c.pitch = damp(c.pitch, tp, 5, dt); c.roll = damp(c.roll, tr, 5, dt);
    F.px = c.pos.x; F.pz = c.pos.z;
  },
  carPost(dt) {
    for (const c of this.cars) if (c._gf && !this.mineCar(c)) this.carPostOne(c, dt);
  },
  carPostOne(c, dt) {
    const F = c._gf; if (!F || F.px == null) return;
    const moved = (c.pos.x - F.px) * F.g.x + (c.pos.z - F.pz) * F.g.z, mine = this.mineCar(c);
    if (!F.landed) {
      if (moved > 0) F.dist += moved;
      if (F.fv > 2 && moved < F.fv * dt * 0.3) {
        F.landed = true; const p = V3(c.pos.x, c.y + 1, c.pos.z), dmg = clamp((F.dist - 2) * 9, 0, 500);
        // whoever owns the car decides what the crash does to it: the caster for traffic, me for the car I'm in
        if (mine && F.by && Coop.remotes.get(F.by)) Coop.hitBy = { peer: F.by, n: Coop.remotes.get(F.by).n, t: performance.now() };
        if (F.byMe || mine || !Coop.live()) c.hit(dmg, p, { crash: true, byPlayer: F.byMe });
        if (c.impact) try { c.impact(Math.min(20, F.fv), null); } catch (e) { }
        if (mine && OpenWorld.car === c && dmg > 20 && Player.hurtInCar) Player.hurtInCar(clamp(dmg * 0.12, 0, 45), p);
        CMX.dust(p, 14); CMX.thud(p, 0.8); F.fv = 0; F.dist = 0;
      } else if (F.dist > 85 || F.t > 9) this.unflipCar(c);
    }
    if (c._gf && F.t > this.MAX) this.unflipCar(c);
  },
  /* loose things: street furniture breaks free, debris and dropped goods fly too */
  flipBody(B, g, byMe) { if (!B || B._gf) return; B._gf = { g: V3(g.x, 0, g.z).normalize(), t: 0, byMe: !!byMe }; this.bodies.add(B); if (B.wake) B.wake(); B.life = Math.max(B.life, B.t + 40); },
  bodyPre(dt) {
    if (!this.bodies.size) return;
    const all = Destruct.bodies;
    for (const B of this.bodies) {
      if (!all.includes(B)) { this.bodies.delete(B); continue; }
      const F = B._gf; F.t += dt;
      B.v.y += 19 * dt; B.v.addScaledVector(F.g, 15 * dt);
      const sp = B.v.length(); if (sp > 26) B.v.multiplyScalar(26 / sp);
      if (B.wake && B.sleep) B.wake();
      if (F.t > 10) { delete B._gf; this.bodies.delete(B); }
    }
  },
  /* flip, or put back, the cars and things in a radius (mine, or a message about someone else's) */
  things(p, r, fb, on, byMe, by) {
    if (typeof Traffic !== 'undefined' && Traffic.cars) for (const c of Traffic.cars) {
      // putting gravity back also reaches the cars that caster threw, however far they went
      if (xzDist(c.pos, p) > r + 2 && !(!on && c._gf && by && c._gf.by === by)) continue;
      if (on) this.flipCar(c, this.dir(p, c.pos, fb), byMe, by); else this.unflipCar(c);
    }
    if (typeof Destruct === 'undefined' || !Destruct.bodies) return;
    if (on) {
      const W = World.cur, props = (W && W.props) || [];
      let n = 0;
      for (const P of props) {
        if (!P.alive || n > 24 || Math.hypot(P.x - p.x, P.z - p.z) > r) continue;
        const g = this.dir(p, V3(P.x, 0, P.z), fb), B = Destruct.breakProp(P, g.clone().multiplyScalar(3).add(V3(0, 1, 0)), { byPlayer: byMe });
        if (B) { this.flipBody(B, g, byMe); n++; }
      }
      for (const B of Destruct.bodies) if (B.p.distanceTo(p) < r && this.bodies.size < 60) this.flipBody(B, this.dir(p, B.p, fb), byMe);
    } else for (const B of [...this.bodies]) if (B.p.distanceTo(p) < r + 30) { delete B._gf; this.bodies.delete(B); }
  },
  tick(dt) {
    for (const e of this.list) {
      if (e === Player) { if (Player.downed || Player.hp <= 0 || Game.mode !== OpenWorld) this.unflipE(e); continue; }
      if (e.dead || !Enemies.list.includes(e)) { this.list.delete(e); delete e._gf; }
    }
    if (Player._gfR && Game.mode !== OpenWorld) delete Player._gfR;
  },
  clear() {
    for (const e of [...this.list]) this.unflipE(e);
    for (const c of [...this.cars]) this.unflipCar(c);
    for (const B of this.bodies) delete B._gf;
    this.bodies.clear(); this.peers.clear(); delete Player._gfR; this.roll = 0;
  }
};

/* ---------------- Karate: the prompt, on both screens ---------------- */
const KRT_KEYS = { KeyW: 'W', KeyA: 'A', KeyS: 'S', KeyD: 'D' };
const KRTUI = {
  el: null,
  ui() {
    if (this.el) return this.el;
    if (!$('#krtCss')) document.head.append(h('style', { id: 'krtCss' }, `#krt{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:30;pointer-events:none;text-align:center;font-family:'Dela Gothic One',Arial,sans-serif;color:#fff}
#krt[hidden]{display:none}#krt .rd{font-size:15px;letter-spacing:.3em;color:#bff7a8;text-shadow:0 2px 0 #000}
#krt .k{margin:10px auto 8px;width:96px;height:96px;border-radius:18px;background:rgba(20,30,18,.88);border:3px solid #7dff6a;display:grid;place-items:center;font-size:58px;line-height:1;box-shadow:0 0 30px rgba(125,255,106,.45)}
#krt .k.wait{border-color:#56635a;color:#56635a;box-shadow:none}#krt .k.win{border-color:#ffd36b;color:#ffd36b}#krt .k.lose{border-color:#ff5f6d;color:#ff5f6d}
#krt .bar{width:220px;height:7px;margin:0 auto;border-radius:4px;background:rgba(0,0,0,.6);overflow:hidden}#krt .bar i{display:block;height:100%;background:#7dff6a}
#krt .sc{margin-top:8px;font-size:14px;letter-spacing:.12em;text-shadow:0 2px 0 #000}#krt .msg{margin-top:6px;font-size:22px;min-height:28px;text-shadow:0 3px 0 #000}`));
    const el = this.el = h('div', { id: 'krt', hidden: true });
    el.append(this.rd = h('div', { class: 'rd' }), this.k = h('div', { class: 'k wait' }, ''), h('div', { class: 'bar' }, this.bar = h('i')), this.sc = h('div', { class: 'sc' }), this.msg = h('div', { class: 'msg' }));
    document.body.append(el);
    return el;
  },
  show(o) {
    this.ui(); this.el.hidden = false;
    this.rd.textContent = `ROUND ${o.round} / 5`;
    this.k.textContent = o.key || ''; this.k.className = 'k ' + (o.cls || (o.key ? '' : 'wait'));
    this.bar.style.width = (clamp(o.left || 0, 0, 1) * 100).toFixed(0) + '%';
    this.sc.textContent = o.score || ''; this.msg.textContent = o.msg || '';
  },
  hide() { if (this.el) this.el.hidden = true; }
};
/* me, made to fight by someone's Karate */
const KRTV = {
  s: null,
  on(m, d) {
    const q = d.kq; if (!q || typeof q !== 'object') return;
    if (q.end) { this.s = null; KRTUI.hide(); return; }
    const by = m.peer, now = performance.now();
    if (Player._gf) GF.unflipE(Player);
    if (!this.s || this.s.by !== by) this.s = { by, r: 0, key: null, until: 0, done: true, score: '' };
    const S = this.s;
    S.score = typeof q.sc === 'string' ? q.sc.slice(0, 40) : S.score;
    if ((q.r | 0) !== S.r || q.key) { S.r = clamp(q.r | 0, 0, 5); S.key = KRT_KEYS['Key' + q.key] ? 'Key' + q.key : null; S.until = now + clamp(+q.d || 3, 0.5, 4) * 1000; S.done = !S.key; S.msg = q.msg || ''; }
    if (q.msg) S.msg = String(q.msg).slice(0, 30);
    Stun.t = Math.max(Stun.t, 1.2);
  },
  tick() {
    const S = this.s; if (!S) return;
    const now = performance.now(), rp = Coop.remotes.get(S.by);
    if (!rp || !Coop.live() || Player.hp <= 0) { this.s = null; KRTUI.hide(); return; }
    // you look them in the face
    const hp = Coop.chest(rp).add(V3(0, 0.45, 0)), e = R.camera.position, dx = hp.x - e.x, dz = hp.z - e.z, dy = hp.y - e.y;
    Player.yaw = Math.atan2(-dx, -dz); Player.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    if (S.key && !S.done) {
      for (const c in KRT_KEYS) if (Input.pressed(c)) { S.done = true; Coop.emit('fx', { k: 'kqa', to: S.by, r: S.r, ok: c === S.key ? 1 : 0 }); break; }
      if (now > S.until) S.done = true;
    }
    KRTUI.show({ round: Math.max(1, S.r), key: S.key && !S.done ? KRT_KEYS[S.key] : S.key ? KRT_KEYS[S.key] : '', cls: S.key ? (S.done ? 'wait' : '') : 'wait', left: S.key && !S.done ? (S.until - now) / 3000 : 0, score: S.score, msg: S.msg });
  }
};

/* ---------------- Invert: what it did to me ---------------- */
const CMI = {
  st: null, _supp: false, _ml: false, _n: 0, filt: '',
  on(d) {
    const q = d.cmi; if (!q || typeof q !== 'object') return;
    const now = performance.now();
    const S = this.st || (this.st = { l: 0, h: 0, a: 0, until: 0, blurUntil: 0, dizzyUntil: 0, heartUntil: 0 });
    S.l = clamp(q.l | 0, 0, 2); S.h = clamp(q.h | 0, 0, 2); S.a = clamp(q.a | 0, 0, 2); S.until = now + 10000;
    if (q.hd) S.blurUntil = now + 10000;
    if (q.t) { S.blurUntil = Math.max(S.blurUntil, now + 8000); S.dizzyUntil = now + 8000; S.heartUntil = now + 8000; Stun.t = Math.max(Stun.t, 3); PHold.bleedT = Math.max(PHold.bleedT || 0, 8); }
    const bits = [];
    if (S.l) bits.push(S.l > 1 ? "you can't walk" : 'you limp'); if (S.h) bits.push(S.h > 1 ? "you can't punch or shoot" : 'your punches miss'); if (S.a) bits.push("you can't use moves or pick things up");
    if (q.hd) bits.push('everything is a blur'); if (q.t) bits.push('your heart is outside your chest');
    UI.toast('Inverted: ' + bits.join(', ') + '.', 'red', 3200);
  },
  active() { const S = this.st; return !!(S && (S.until > performance.now() || S.blurUntil > performance.now() || S.dizzyUntil > performance.now())); },
  bits() { const S = this.st, now = performance.now(); if (!S || S.until < now && S.heartUntil < now) return 0; return (S.l & 3) | ((S.h & 3) << 2) | ((S.a & 3) << 4) | (S.heartUntil > now ? 64 : 0); },
  /* before anything reads the input this frame */
  filter() {
    const S = this.st; if (!S) return;
    const now = performance.now();
    if (S.until > now) {
      const m = Input.mouse;
      if (S.h >= 2) { m.l = false; m.lDown = false; }
      else if (S.h === 1) {
        if (m.l && !this._ml) { this._n++; this._supp = this._n % 5 === 1 || this._n % 5 === 3; }
        this._ml = m.l; if (this._supp) { if (!m.l) this._supp = false; m.l = false; m.lDown = false; }
      }
      if (S.a) for (const k of ['Ability1', 'Ability2', 'Ability3', 'Ability4']) { delete Input.down[k]; delete Input.keys[k]; }
      if (S.l >= 2) delete Input.down.Space;
    }
  },
  tick() {
    const S = this.st; if (!S) return;
    const now = performance.now(), cv = R.renderer.domElement;
    const blur = S.blurUntil > now ? (S.heartUntil > now ? 3.2 : 2.4) * clamp((S.blurUntil - now) / 1500, 0.35, 1) : 0;
    const f = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '';
    if (f !== this.filt) { cv.style.filter = f; this.filt = f; }
    if (S.until < now && S.blurUntil < now && S.dizzyUntil < now && S.heartUntil < now) { this.clear(); return; }
  },
  clear() { this.st = null; this._supp = false; if (this.filt) { R.renderer.domElement.style.filter = ''; this.filt = ''; } }
};

/* ---------------- the kit ---------------- */
const CMK = {
  act: 0, actT: 0, side: 1, hold1: null, up: null, kar: null, lunge: null, inv: null, cut: null, invT: 0, spot: null, spotYaw: 0, camRoll: 0, camRollWant: 0, falls: [], _ml: false, floatDown: null,
  keys: [['M1', 'Punch'], ['1', 'Gravity Shift'], ['2', 'Up'], ['3', 'Karate'], ['4', 'Invert'], ['R', 'Return']],
  ckeys: [],
  reset() {
    this.hold1 = null; this.act = 0; this.actT = 0; this.invT = 0; this.spot = null;
    if (this.up) this.endUp(); if (this.kar) this.endKarate(true); if (this.inv) this.closeInv(); if (this.cut) this.endCut();
    this.lunge = null; this.camRollWant = 0; CMX.tint(false);
  },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const on = GF.mine();
    return [
      ['M1', 'Punch', cd.cmm, 0.42],
      ['1', this.hold1 ? 'Gravity Shift · keep holding: you too' : on ? 'Gravity back to normal' : 'Gravity Shift · tap, or hold: you too', this.hold1 || on ? 0 : cd.cmg, 16],
      ['2', 'Up', this.up ? 0 : cd.cmu, 15],
      ['3', this.kar ? `Karate · round ${Math.max(1, this.kar.round)} / 5` : 'Karate', this.kar ? 0 : cd.cmk, 18],
      ['4', this.inv ? 'Invert · click where it hits' : 'Invert', this.inv || this.lunge || this.cut ? 0 : cd.cmi, 22]];
  },
  busy() { return !!(this.hold1 || this.up || this.kar || this.lunge || this.inv || this.cut); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.cmm || 0) <= 0 && !this.busy()) this.punch();
    if (Input.pressed('Ability1')) {
      if (this.busy()) Sfx.deny();
      else if (GF.mine()) this.restore();
      else if ((cd.cmg || 0) <= 0) { this.hold1 = { t: 0 }; Sfx.tone({ freq: 160, to: 320, type: 'sine', gain: 0.05, dur: 0.5 }); }
      else Sfx.deny();
    }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.cmu || 0) <= 0) this.startUp(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (!this.busy() && (cd.cmk || 0) <= 0) this.startKarate(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && (cd.cmi || 0) <= 0) this.startLunge(); else Sfx.deny(); }
  },
  tick(dt) {
    if (this.hold1) {
      this.hold1.t += dt;
      if (this.hold1.t > 0.12) FX.ring && Math.random() < dt * 8 && FX.ring(Player.pos.clone().add(V3(0, 0.1, 0)), '#7dff6a', 0.6 + this.hold1.t * 2, 0.25);
      if (!Input.held('Ability1') && !Input.keys.Ability1 || this.hold1.t >= 0.5) { const me = this.hold1.t >= 0.5; this.hold1 = null; this.cast(me); }
    }
    if (this.up) this.tickUp(dt);
    if (this.kar) this.tickKarate(dt);
    if (this.lunge) this.tickLunge(dt);
    if (this.inv) this.tickInv(dt);
    if (this.cut) this.tickCut(dt);
    const a = this.up ? this.up.act : this.kar ? this.kar.act : this.cut ? 8 : this.inv ? 5 : this.lunge ? 7 : this.actT > 0 ? this.act : 0;
    StandCtl.act = a;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.invT > 0) this.invT -= dt;
    for (let i = this.falls.length - 1; i >= 0; i--) {
      const f = this.falls[i]; f.t -= dt;
      if (f.t <= 0) {
        this.falls.splice(i, 1);
        const p = f.x && f.x.pos ? f.x.pos.clone() : f.p; p.y = floorUnder(p.clone().add(V3(0, 0.5, 0)));
        if (f.x && !f.x.dead) G3.hurt(f.x, 22, { stun: 1.2 });
        CMX.dust(p.clone().add(V3(0, 0.2, 0)), 22); FX.ring(p.clone().add(V3(0, 0.05, 0)), '#cfc6b4', 2.4, 0.45);
        Sfx.boom ? Sfx.boom(p) : CMX.thud(p, 1); FX.text(p.clone().add(V3(0, 1.4, 0)), 'CRACK', '#ff6b5c', 0.45, 1);
      }
    }
    if (!StandCtl.summoned && this.busy()) this.reset();
  },
  casing() { },
  /* i-frames: nothing outside the move can hit you while one of its animations plays. Losing a Karate round still hurts. */
  iframes() { return !!(this.invT > 0 || this.up || this.floatDown || this.kar || this.lunge || this.inv || this.cut); },
  onDamage(d, from) { if (this._selfHit) return d; if (this.iframes()) { if (from) CMX.block(Player.pos); return 0; } return d; },
  preMove() {
    const P = Player;
    // coming back down after Up: quick, but slow at the very end so the landing doesn't hurt
    if (this.floatDown) {
      if (P.onGround || this.floatDown.t > 8) this.floatDown = null;
      else { this.floatDown.t += 1 / 60; const h2 = P.pos.y - floorUnder(P.pos.clone().add(V3(0, 0.3, 0))); P.vel.y = Math.max(P.vel.y, h2 > 3.5 ? -24 : -5.5); if (P.vel.y > 0) P.vel.y = Math.min(P.vel.y, 2); }
    }
    if (this.lunge) { P.vel.x = this.lunge.f.x * 15; P.vel.z = this.lunge.f.z * 15; return; }
    const U = this.up;
    if (U) {
      if (U.ph === 'grab') { P.vel.set(0, 0, 0); }
      else if (U.ph === 'rise') { P.vel.set(0, 12.5, 0); }
      return;
    }
    if (this.kar) {
      const K = this.kar, want = K.c.clone().add(V3(Math.sin(K.a) * K.rad, 0, Math.cos(K.a) * K.rad));
      P.vel.x = (want.x - P.pos.x) * 8; P.vel.z = (want.z - P.pos.z) * 8;
      const hp = G3.head(K.x), e = R.camera.position, dx = hp.x - e.x, dz = hp.z - e.z, dy = hp.y - e.y;
      P.yaw = Math.atan2(-dx, -dz); P.pitch = Math.atan2(dy, Math.hypot(dx, dz));
      return;
    }
    if (this.inv || this.cut) { P.vel.x = 0; P.vel.z = 0; if (this.inv) { P.yaw = this.inv.yaw; P.pitch = this.inv.pitch; } }
  },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd();
    if (this.spot) {
      let k = 1 - Math.exp(-22 * dt); if (m.root.position.distanceTo(this.spot) > 5) k = 1;
      m.root.position.lerp(this.spot, k); m.root.rotation.y = this.spotYaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
      return;
    }
    if (this.act === 1 || this.act === 9 || this.lunge) { const FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p, 1 - Math.exp(-22 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; CMM.pose(m, act, t, dt); },
  vm(dt) {
    const S = StandCtl, vm = S.vm;
    standOwnHands(vm, S.act !== 0, S.act, S.t);
    if (!vm || !vm.R) return;
  },
  /* ---- M1 ---- */
  punch() {
    StandCtl.cd.cmm = 0.42; this.act = 1; this.actT = 0.24; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 650, sweep: 220, q: 1, gain: 0.3, dur: 0.12 });
    const f = StandCtl.fwd(), xs = G3.cone(3.3, 0.55).slice(0, 2);
    for (const x of xs) { G3.hurt(x, 26, { stun: 0.25, force: 5, dir: f.clone() }); Sfx.punch(x.pos); FX.particles(G3.chest(x), 4, FX.geo.chunk, FX.mat('#d6ffc8', true), 3, 0.3, 0); }
    if (xs.length) Player.kick -= 0.018;
    StandCtl.noise();
  },
  /* ---- 1: Gravity Shift ---- */
  cast(me) {
    const P = Player.pos, f = StandCtl.fwd(), R2 = GF.R;
    StandCtl.cd.cmg = 0.8; this.act = 9; this.actT = 0.7;
    CMX.eye(StandCtl.model, 0.9); CMX.wave(P.clone());
    let n = 0;
    for (const x of G3.all()) {
      if (x.dead || x.pos.distanceTo(P) > R2) continue;
      const g = GF.dir(P, x.pos, f);
      if (G3.isP(x)) { PT.send(x, { gf: [+g.x.toFixed(3), +g.z.toFixed(3)] }); GF.peers.add(x.peer); n++; continue; }
      if (x.remote) { GF.vis(x, g, 'me'); n++; continue; }
      GF.flipE(x, g, true); n++;
    }
    GF.things(P, R2, f, true, true);
    if (me) GF.flipE(Player, V3(f.x, 0, f.z), true);
    if (Coop.live()) Coop.emit('fx', { k: 'cmgf', p: [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2)], r: R2, f: [+f.x.toFixed(2), +f.z.toFixed(2)], s: 1 });
    FX.text(P.clone().add(V3(0, 2.2, 0)).addScaledVector(f, 1.4), 'GRAVITY SHIFT', '#7dff6a', 0.38, 1.1);
  },
  restore() {
    const P = Player.pos, R2 = GF.R;
    for (const e of [...GF.list]) if (e._gf.byMe || e === Player || e.pos.distanceTo(P) < R2) GF.unflipE(e);
    for (const t of PT.list()) if (GF.peers.has(t.peer) || t.pos.distanceTo(P) < R2) PT.send(t, { gf: 0 });
    GF.peers.clear();
    for (const e of Enemies.list) if (e._gfV && (e._gfV.by === 'me' || e.pos.distanceTo(P) < R2)) delete e._gfV;
    for (const c of [...GF.cars]) if (c._gf.byMe || xzDist(c.pos, P) < R2 + 2) GF.unflipCar(c);
    for (const B of [...GF.bodies]) { delete B._gf; GF.bodies.delete(B); }
    if (Coop.live()) Coop.emit('fx', { k: 'cmgf', p: [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2)], r: R2, s: 0 });
    StandCtl.cd.cmg = 16; this.act = 9; this.actT = 0.5;
    CMX.wave(P.clone(), '#d6ffc8');
    FX.text(P.clone().add(V3(0, 2.2, 0)).addScaledVector(StandCtl.fwd(), 1.4), 'DOWN IS DOWN', '#d6ffc8', 0.34, 1);
  },
  /* ---- 2: Up ---- */
  startUp() {
    const x = G3.cone(3.2, 0.5)[0];
    this.act = 2; this.actT = 0.35;
    if (!x) { StandCtl.cd.cmu = 3; Sfx.whoosh(); return; }
    StandCtl.cd.cmu = 15; this.invT = 3; if (Player._gf) GF.unflipE(Player);
    GF.flipE && x._gf && GF.unflipE(x);
    this.up = { x, t: 0, ph: 'grab', act: 2 };
    G3.stun(x, 3.2);
    CMX.eye(StandCtl.model, 1.6);
    if (Coop.live()) Coop.emit('fx', { k: 'cmeye', d: 1.6 });
    Sfx.tone({ freq: 880, to: 1760, type: 'sine', gain: 0.06, dur: 0.4 }); Sfx.tone({ freq: 55, to: 30, type: 'sawtooth', gain: 0.1, dur: 1.4 });
    FX.text(G3.head(x).add(V3(0, 0.5, 0)), 'UP', '#7dff6a', 0.5, 1);
  },
  tickUp(dt) {
    const U = this.up, x = U.x; U.t += dt;
    const lost = !x || x.dead;
    const f = StandCtl.fwd(), r = SK.right(f);
    if (U.ph === 'grab' || U.ph === 'rise') {
      if (lost) { this.endUp(); return; }
      const p = Player.pos.clone().addScaledVector(f, 1.35); p.y = Player.pos.y + (U.ph === 'rise' ? 0.5 : 0.25);
      G3.hold(x, p, G3.faceMe(p), 1.2, 'choke');
      if (!G3.isP(x)) x._cmUpInv = true;
      this.spot = Player.pos.clone().addScaledVector(r, 0.7).addScaledVector(f, 0.9); this.spot.y = p.y - 0.4; this.spotYaw = Math.atan2(f.x, f.z);
      U.act = 3;
      if (U.ph === 'grab' && U.t > 0.45) { U.ph = 'rise'; U.rt = 0; this.camRollWant = Math.PI; CMX.tint(true); Sfx.whoosh(); }
      if (U.ph === 'rise') { U.rt += dt; if (Math.random() < dt * 20) FX.particles(Player.pos.clone().add(V3(rand(-1, 1), -0.5, rand(-1, 1))), 1, FX.geo.chunk, FX.mat('#7dff6a', true), 1, 0.5, 0); if (U.rt > 1.3) this.slam(); }
      return;
    }
    // after the throw
    U.act = 4;
    if (U.t > U.endAt) this.endUp();
  },
  slam() {
    const U = this.up, x = U.x;
    U.ph = 'slam'; U.endAt = U.t + 0.6; this.camRollWant = 0; CMX.tint(false);
    Player.vel.y = 0; this.floatDown = { t: 0 };
    if (!G3.isP(x)) x._cmUpInv = false;
    const c = G3.chest(x), h2 = Math.max(0, x.pos.y - floorUnder(x.pos.clone().add(V3(0, 0.3, 0))));
    G3.hurt(x, 40, { stun: 1.6 });
    if (G3.isP(x)) { G3.release(x); PT.send(x, { vy: -24, st: 1.4 }); }
    else if (!x.dead && !x.remote) { if (G3.held(x)) G3.release(x); SX.run(x, 'splaunch', { v: [0, -26, 0] }); }
    this.falls.push({ x: x.dead ? null : x, p: x.pos.clone(), t: clamp(h2 / 24, 0.12, 1.4) });
    FX.ring(c, '#7dff6a', 1.6, 0.3); Sfx.punch(c); Sfx.noise({ type: 'lowpass', freq: 220, gain: 0.45, dur: 0.25 });
    FX.text(c.clone().add(V3(0, 0.6, 0)), 'DOWN YOU GO', '#ffd36b', 0.4, 0.9);
    this.spot = null;
  },
  endUp() {
    const U = this.up; this.up = null; this.spot = null; this.camRollWant = 0; CMX.tint(false);
    if (U && U.x) { U.x._cmUpInv = false; if (U.ph !== 'slam' && G3.held(U.x)) G3.release(U.x, { stun: 0.5 }); }
  },
  /* ---- 3: Karate ---- */
  startKarate() {
    const x = G3.cone(3.2, 0.5)[0];
    this.act = 1; this.actT = 0.25; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 650, sweep: 220, q: 1, gain: 0.3, dur: 0.12 });
    if (!x) { StandCtl.cd.cmk = 3; return; }
    StandCtl.cd.cmk = 18;
    G3.hurt(x, 10, { stun: 0.6 }); Sfx.punch(x.pos);
    if (x.dead) return;
    const flip = !!(x._gf || x._gfV || Player._gf || GF.mine() || (G3.isP(x) && x.rp && x.rp.X && x.rp.X.gf));
    if (x._gf && !G3.isP(x)) GF.unflipE(x);
    if (!G3.isP(x) && !x.remote) ES.get(x);
    if (Player._gf) GF.unflipE(Player);
    const c = Player.pos.clone().add(x.pos).multiplyScalar(0.5); c.y = Player.pos.y;
    const rad = clamp(xzDist(Player.pos, x.pos) / 2, 0.85, 1.25);
    this.kar = { x, c, a: Math.atan2(Player.pos.x - c.x, Player.pos.z - c.z), rad, round: 0, ph: 'intro', t: 0, key: null, until: 0, wins: 0, losses: 0, flip, npcT: 9, npcWrong: false, act: 5, msg: '', ans: null };
    FX.text(G3.head(x).add(V3(0, 0.5, 0)), 'KARATE', '#7dff6a', 0.45, 1);
    Sfx.tone({ freq: 196, to: 98, type: 'triangle', gain: 0.08, dur: 0.6 });
    if (G3.isP(x)) PT.send(x, { kq: { r: 0, sc: this.score() } });
  },
  score() { const K = this.kar; return K ? `YOU ${K.wins}  ·  THEM ${K.losses}` : ''; },
  scoreFor() { const K = this.kar; return K ? `YOU ${K.losses}  ·  THEM ${K.wins}` : ''; },
  tickKarate(dt) {
    const K = this.kar, x = K.x; K.t += dt;
    if (!x || x.dead || (G3.isP(x) && !Coop.remotes.has(x.peer)) || Player.hp <= 0) { this.endKarate(true); return; }
    K.a += dt * 0.42;
    // they stand across from you, guard up, circling too
    const opp = K.c.clone().add(V3(-Math.sin(K.a) * K.rad, 0, -Math.cos(K.a) * K.rad)); opp.y = x.pos.y;
    const yaw = Math.atan2(Player.pos.x - opp.x, Player.pos.z - opp.z);
    if (G3.isP(x)) G3.hold(x, opp, yaw, 1.0, 'karate');
    else if (!x.remote) { x.stun = Math.max(x.stun || 0, 0.3); x.pos.x = damp(x.pos.x, opp.x, 8, dt); x.pos.z = damp(x.pos.z, opp.z, 8, dt); x.yaw = yaw; x._krt = performance.now() + 200; }
    // the Stand stands at your shoulder in its stance
    const f = V3(x.pos.x - Player.pos.x, 0, x.pos.z - Player.pos.z).normalize(), r = SK.right(f);
    this.spot = Player.pos.clone().addScaledVector(r, 0.75).addScaledVector(f, 0.25); this.spotYaw = Math.atan2(f.x, f.z);
    if (K.ph !== 'hit') K.act = 5;
    const now = performance.now(), toP = (o) => { if (G3.isP(x)) PT.send(x, { kq: Object.assign({ r: K.round, sc: this.scoreFor() }, o) }); };
    switch (K.ph) {
      case 'intro': if (K.t > 0.9) { K.ph = 'wait'; K.t = 0; K.round++; K.wait = rand(0.5, 1.3); K.msg = ''; toP({}); } break;
      case 'wait':
        if (K.t > K.wait) {
          K.ph = 'prompt'; K.t = 0; K.key = pick(Object.keys(KRT_KEYS)); K.ans = null;
          K.npcT = Math.random() < 0.2 ? 9 : rand(0.42, 1.5); K.npcWrong = Math.random() < 0.12;
          Sfx.tone({ freq: 988, type: 'square', gain: 0.05, dur: 0.08 });
          toP({ key: KRT_KEYS[K.key], d: 3 });
        }
        break;
      case 'prompt': {
        let res = null;
        for (const c in KRT_KEYS) if (Input.pressed(c)) { res = c === K.key ? 'me' : 'them'; K.msg = c === K.key ? '' : 'WRONG KEY'; break; }
        if (!res && K.ans) res = K.ans.ok ? 'them' : 'me';
        if (!res && !G3.isP(x) && K.t > K.npcT) res = K.npcWrong ? 'me' : 'them';
        if (!res && K.t > 3) res = 'none';
        if (res) this.karHit(res);
        break;
      }
      case 'hit':
        if (K.t > 0.75) {
          if (K.round >= 5) { this.endKarate(false); return; }
          K.ph = 'wait'; K.t = 0; K.round++; K.wait = rand(0.4, 1.1); K.key = null; K.msg = ''; toP({});
        }
        break;
    }
    KRTUI.show({ round: Math.max(1, K.round), key: K.key ? KRT_KEYS[K.key] : '', cls: K.ph === 'prompt' ? '' : K.ph === 'hit' ? (K.res === 'me' ? 'win' : K.res === 'them' ? 'lose' : 'wait') : 'wait', left: K.ph === 'prompt' ? 1 - K.t / 3 : 0, score: this.score() + (K.flip ? '  ·  FLIPPED: x2.6' : ''), msg: K.msg });
  },
  karHit(res) {
    const K = this.kar, x = K.x; K.ph = 'hit'; K.t = 0; K.res = res;
    if (res === 'me') {
      K.wins++; K.act = 6; this.side = -this.side;
      const dmg = 14 * (K.flip ? 2.6 : 1), hp = G3.head(x);
      G3.hurt(x, dmg, { stun: 0.6 }); Sfx.punch(hp); FX.particles(hp, 6, FX.geo.chunk, FX.mat('#d6ffc8', true), 3, 0.3, 0);
      FX.text(hp.clone().add(V3(0, 0.4, 0)), K.flip ? 'SMASH' : 'HIT', '#ffd36b', 0.4, 0.7); K.msg = K.flip ? 'SMASH' : 'HIT';
      Player.kick -= 0.02;
    } else if (res === 'them') {
      K.losses++; K.act = 5;
      this._selfHit = true; try { Player.damage(7, x.pos.clone()); } finally { this._selfHit = false; } Player.kick -= 0.04; K.msg = K.msg || 'TOO SLOW';
      if (x.hum && !G3.isP(x)) x._krtP = performance.now() + 300;
      Sfx.punch(Player.pos);
    } else { K.msg = 'NOBODY MOVED'; }
    if (G3.isP(x)) PT.send(x, { kq: { r: K.round, sc: this.scoreFor(), msg: res === 'me' ? 'TOO SLOW' : res === 'them' ? 'HIT' : 'NOBODY MOVED' } });
    if (x.dead) { this.endKarate(false); }
  },
  endKarate(cancel) {
    const K = this.kar; this.kar = null; this.spot = null; KRTUI.hide();
    if (!K) return;
    const x = K.x;
    if (x && G3.isP(x)) { PT.send(x, { kq: { end: 1 } }); if (G3.held(x)) G3.release(x, { stun: 0.4 }); }
    if (x) delete x._krt;
    if (!cancel && x && !x.dead) {
      const f = V3(x.pos.x - Player.pos.x, 0, x.pos.z - Player.pos.z).normalize();
      FX.text(G3.head(x).add(V3(0, 0.6, 0)), `${K.wins} - ${K.losses}`, '#7dff6a', 0.45, 1.2);
      if (K.wins > K.losses) { const kb = f.clone().multiplyScalar(9); kb.y = 4; G3.hurt(x, 10, { dir: f }); if (!x.dead) { if (G3.isP(x)) G3.release(x, { kb }); else if (!x.remote && x.hum) SX.run(x, 'splaunch', { v: [+kb.x.toFixed(2), 4, +kb.z.toFixed(2)] }); } }
    }
  },
  /* ---- 4: Invert ---- */
  startLunge() {
    if (Player._gf) GF.unflipE(Player);
    StandCtl.cd.cmi = 22; this.lunge = { t: 0, f: StandCtl.fwd().clone() };
    Sfx.whoosh(); FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(this.lunge.f, 1.4), 'INVERT', '#7dff6a', 0.36, 0.9);
  },
  tickLunge(dt) {
    const L = this.lunge; L.t += dt;
    for (const x of G3.all()) {
      if (x.dead) continue;
      const d = x.pos.clone().sub(Player.pos); if (Math.abs(d.y) > 1.6) continue; d.y = 0; const dist = d.length();
      if (dist > 1.5 || (dist > 0.5 && d.normalize().dot(L.f) < 0.25)) continue;
      this.lunge = null; this.openInv(x); return;
    }
    if (L.t > 0.34) { this.lunge = null; StandCtl.cd.cmi = 5; }
  },
  invCss() {
    if ($('#cmInvCss')) return;
    document.head.append(h('style', { id: 'cmInvCss' }, `#cmInv{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:radial-gradient(ellipse at center,rgba(8,30,10,.55),rgba(0,0,0,.82));font-family:'Dela Gothic One',Arial,sans-serif;color:#eaffdf}
#cmInv .card{text-align:center}#cmInv .t{font-size:30px;letter-spacing:.25em;color:#7dff6a;text-shadow:0 0 18px rgba(125,255,106,.6)}#cmInv .s{font-family:Nunito,Arial,sans-serif;font-weight:800;font-size:14px;margin:4px 0 8px;opacity:.85}
#cmInv svg{width:min(42vh,320px);height:auto;filter:drop-shadow(0 0 12px rgba(125,255,106,.35))}#cmInv .z{fill:rgba(214,211,232,.18);stroke:#bfe8b0;stroke-width:2.5;transition:fill .08s}
#cmInv .z.hov{fill:rgba(125,255,106,.35)}#cmInv .z.on{fill:rgba(255,70,70,.75);stroke:#ff9a9a}#cmInv .bar{width:260px;height:8px;margin:10px auto 0;border-radius:4px;background:rgba(0,0,0,.6);overflow:hidden}#cmInv .bar i{display:block;height:100%;background:#7dff6a}
#cmInv .cur{position:fixed;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid #fff;border-radius:50%;pointer-events:none;box-shadow:0 0 8px #7dff6a}#cmInv .cur:after{content:'';position:absolute;left:8px;top:8px;width:2px;height:2px;background:#fff}`));
  },
  openInv(x) {
    this.invCss();
    G3.stun(x, 2.2); this.invT = 1.5;
    const svg = `<svg viewBox="0 0 200 330" xmlns="http://www.w3.org/2000/svg">
<circle class="z" data-z="head" cx="100" cy="38" r="27"/>
<path class="z" data-z="torso" d="M68 74 Q100 66 132 74 L128 168 Q100 176 72 168 Z"/>
<path class="z" data-z="armR" d="M64 76 L44 82 L36 160 L52 162 L60 104 Z"/>
<path class="z" data-z="armL" d="M136 76 L156 82 L164 160 L148 162 L140 104 Z"/>
<circle class="z" data-z="handR" cx="43" cy="178" r="13"/><circle class="z" data-z="handL" cx="157" cy="178" r="13"/>
<path class="z" data-z="legR" d="M73 174 L98 178 L96 312 L74 312 Z"/><path class="z" data-z="legL" d="M102 178 L127 174 L126 312 L104 312 Z"/>
</svg>`;
    const el = h('div', { id: 'cmInv' });
    el.innerHTML = `<div class="card"><div class="t">INVERT</div><div class="s">Click where C-MOON hits. The torso ends it at once.</div>${svg}<div class="bar"><i></i></div></div><div class="cur"></div>`;
    document.body.append(el);
    this.inv = { x, t: 0, el, picks: new Set(), cx: innerWidth / 2, cy: innerHeight / 2, yaw: Player.yaw, pitch: Player.pitch, ml: Input.mouse.l };
    Sfx.tone({ freq: 1320, to: 660, type: 'sine', gain: 0.06, dur: 0.3 });
  },
  tickInv(dt) {
    const I = this.inv, x = I.x; I.t += dt;
    if (!x || x.dead) { this.closeInv(); return; }
    const p = G3.front(1.3); G3.hold(x, p, G3.faceMe(p), 1.2, 'clench');
    const f = StandCtl.fwd(); this.spot = Player.pos.clone().addScaledVector(SK.right(f), 0.8).addScaledVector(f, 0.4); this.spotYaw = Math.atan2(f.x, f.z);
    // your own cursor on the diagram (the mouse stays locked)
    const m = Input.mouse; I.cx = clamp(I.cx + m.dx * 1.1, 0, innerWidth); I.cy = clamp(I.cy + m.dy * 1.1, 0, innerHeight);
    const cur = I.el.querySelector('.cur'); cur.style.left = I.cx + 'px'; cur.style.top = I.cy + 'px';
    const hit = document.elementFromPoint(I.cx, I.cy), z = hit && hit.closest ? hit.closest('[data-z]') : null;
    I.el.querySelectorAll('.z').forEach(e => e.classList.toggle('hov', e === z));
    const click = (m.lDown || (m.l && !I.ml)); I.ml = m.l;
    if (click && z) {
      const id = z.getAttribute('data-z');
      if (id === 'torso') { this.closeInv(); this.startCut(x); return; }
      if (!I.picks.has(id)) { I.picks.add(id); z.classList.add('on'); Sfx.tone({ freq: 440 + I.picks.size * 110, type: 'square', gain: 0.05, dur: 0.06 }); }
    }
    I.el.querySelector('.bar i').style.width = (clamp(1 - I.t, 0, 1) * 100).toFixed(0) + '%';
    if (I.t >= 1) { const picks = I.picks; this.closeInv(); this.applyInv(x, picks); }
  },
  closeInv() { const I = this.inv; this.inv = null; this.spot = null; if (I && I.el) I.el.remove(); if (I && I.x && G3.held(I.x)) G3.release(I.x, { stun: 0.3 }); },
  /* C-Moon hits every part you picked, and turns it inside out */
  applyInv(x, picks) {
    if (!x || x.dead) return;
    const n = k => (picks.has(k + 'L') ? 1 : 0) + (picks.has(k + 'R') ? 1 : 0);
    const L = n('leg'), Hn = n('hand'), A = n('arm'), hd = picks.has('head');
    if (!L && !Hn && !A && !hd) { FX.text(G3.head(x).add(V3(0, 0.5, 0)), 'MISSED', '#bfe8b0', 0.34, 0.8); return; }
    this.act = 7; this.actT = 0.5;
    const c = G3.chest(x), hp = G3.head(x);
    let i = 0;
    for (const k of picks) {
      const at = k === 'head' ? hp : k.startsWith('leg') ? x.pos.clone().add(V3(0, 0.5, 0)) : c.clone();
      setTimeout(() => { Sfx.punch(at); FX.particles(at, 6, FX.geo.chunk, FX.mat('#7dff6a', true), 3, 0.35, 0); Sfx.noise({ type: 'bandpass', freq: 1800, sweep: -1200, q: 3, gain: 0.3, dur: 0.1 }); }, i++ * 70);
    }
    G3.hurt(x, 8 * picks.size + (hd ? 60 : 0), { stun: 0.8 });
    const bits = [];
    if (L) bits.push(L > 1 ? 'NO LEGS' : 'LIMP'); if (Hn) bits.push(Hn > 1 ? 'NO HANDS' : 'WEAK HAND'); if (A) bits.push('NO ARMS'); if (hd) bits.push('HEAD');
    FX.text(hp.clone().add(V3(0, 0.5, 0)), 'INVERTED: ' + bits.join(' · '), '#7dff6a', 0.32, 1.4);
    if (G3.isP(x)) { PT.send(x, { cmi: { l: L, h: Hn, a: A, hd: hd ? 1 : 0 } }); return; }
    if (x.dead) return;
    if (x.remote) { if (!x.sx) ES.get(x); x._cmi = { l: L, h: Hn, a: A, hd, t: 0, until: performance.now() + 10000, vis: true }; SX.run(x, 'cmi', { l: L, h: Hn, a: A, hd: hd ? 1 : 0 }); return; }
    this.npcInv(x, { l: L, h: Hn, a: A, hd, t: 0, until: performance.now() + 10000 });
  },
  npcInv(x, o) {
    const old = x._cmi; if (old) this.npcInvEnd(x);
    ES.get(x);
    x._cmi = o; o.sp = x.speedMul; o.dm = x.dmgMul;
    if (o.l === 1) x.speedMul = (x.speedMul || 1) * 0.42; else if (o.l >= 2) { x.speedMul = 0.0001; o.pin = x.pos.clone(); }
    if (o.h === 1 && x.dmgMul != null) x.dmgMul *= 0.6;
    if (o.hd) x.staggerT = Math.max(x.staggerT || 0, 3);
  },
  npcInvEnd(x) { const o = x._cmi; if (!o) return; delete x._cmi; if (o.sp != null) x.speedMul = o.sp; if (o.dm != null) x.dmgMul = o.dm; },
  /* the torso: a cutscene. Its arm goes through them; their heart ends up outside */
  startCut(x) {
    this.cut = { x, t: 0, hit: false, side: Math.random() < 0.5 ? 1 : -1 };
    this.invT = 2.2; G3.stun(x, 3.5);
    Player.camLock = true;
    Sfx.tone({ freq: 60, to: 40, type: 'sawtooth', gain: 0.12, dur: 1.2 });
  },
  tickCut(dt) {
    const C = this.cut, x = C.x; C.t += dt;
    if (!x) { this.endCut(); return; }
    const toMe = V3(Player.pos.x - x.pos.x, 0, Player.pos.z - x.pos.z).normalize();
    const p = x.pos.clone().addScaledVector(toMe, 1.25); if (!x.dead) G3.hold(x, p.clone().addScaledVector(toMe, -1.25), Math.atan2(toMe.x, toMe.z), 1.2, 'clench');
    this.spot = x.pos.clone().addScaledVector(toMe, C.t < 0.45 ? 1.0 : 0.62); this.spot.y = x.pos.y; this.spotYaw = Math.atan2(-toMe.x, -toMe.z);
    if (!C.hit && C.t > 0.55) {
      C.hit = true;
      const c = G3.chest(x);
      Sfx.noise({ type: 'bandpass', freq: 900, sweep: -600, q: 2, gain: 0.55, dur: 0.18 }); Sfx.punch(c); Sfx.noise({ type: 'lowpass', freq: 180, gain: 0.5, dur: 0.35, delay: 0.05 });
      if (FX.blood) { FX.blood(c, toMe.clone().negate()); FX.blood(c, toMe.clone().negate()); }
      FX.particles(c, 14, FX.geo.chunk, FX.mat('#a8121e'), 4, 0.6);
      FX.text(c.clone().add(V3(0, 0.9, 0)), 'INVERTED', '#ff4d5e', 0.5, 1.4);
      G3.hurt(x, 30, { stun: 3 });
      if (G3.isP(x)) { PT.send(x, { cmi: { t: 1 }, st: 3 }); const s = PT.st(x); s.dots.push({ dps: 90 / 8, t: 8, acc: 0 }); }
      else if (!x.remote && !x.dead) { const s = ES.get(x); ES.addDot(s, 90 * Player.dmgMul, 8, SK.me()); x._cmHeart = performance.now() + 8000; x.stun = Math.max(x.stun || 0, 3); }
      else if (x.remote && !x.dead) { if (!x.sx) ES.get(x); x._cmHeart = performance.now() + 8000; SX.run(x, 'cmh', {}); }
    }
    if (C.t > 1.7) this.endCut();
  },
  endCut() { this.cut = null; this.spot = null; Player.camLock = false; },
  /* the side-on camera for the cutscene */
  camLocked(dt) {
    const C = this.cut; if (!C || !C.x) return;
    const x = C.x, c = G3.chest(x), toMe = V3(Player.pos.x - x.pos.x, 0, Player.pos.z - x.pos.z).normalize(), side = V3(-toMe.z, 0, toMe.x).multiplyScalar(C.side);
    const k = smooth(clamp(C.t / 0.35, 0, 1)), want = c.clone().addScaledVector(side, 2.3).addScaledVector(toMe, 0.4).add(V3(0, 0.25 - C.t * 0.1, 0));
    R.camera.position.lerp(want, k > 0.99 ? 1 - Math.exp(-8 * dt) : k);
    R.camera.up.set(0, 1, 0); R.camera.lookAt(c.clone().addScaledVector(toMe, 0.25));
  }
};
Object.assign(KITS, { cmoon: CMK });

/* ---------------- wiring ---------------- */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'cm9') return CMM.model(standId, skinId); return mk0(standId, skinId); };
  // the one move every body makes: sideways when its gravity is
  const pm0 = Phys.move;
  Phys.move = function (e, dt) {
    if (e && e._gf && e.vel && e.pos) return GF.move(e, dt, pm0);
    const r = pm0.apply(this, arguments);
    if (e && e._gfR) GF.drop(e);
    return r;
  };
  if (typeof Traffic !== 'undefined') { const tu0 = Traffic.update; Traffic.update = function (dt) { if (GF.cars.size) GF.carPre(dt); const r = tu0.apply(this, arguments); if (GF.cars.size) GF.carPost(dt); return r; }; }
  // the car I'm driving falls sideways too, with me in it: the wheel and pedals do nothing until it lands
  if (typeof Car !== 'undefined') {
    const sim0 = Car.prototype.sim;
    Car.prototype.sim = function (dt, thr, st, hand) {
      if (!this._gf || this !== OpenWorld.car || !GF.cars.has(this)) return sim0.apply(this, arguments);
      GF.carPreOne(this, dt);
      const F = this._gf, r = sim0.call(this, dt, F && F.landed ? thr * 0.15 : 0, F && F.landed ? st * 0.3 : 0, false);
      if (this._gf) GF.carPostOne(this, dt);
      return r;
    };
  }
  if (typeof Destruct !== 'undefined') { const du0 = Destruct.update; Destruct.update = function (dt) { try { GF.bodyPre(dt); } catch (e) { } return du0.apply(this, arguments); }; }
  // every frame: input first (Invert can take some of it away), then the camera and the clean-up
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    try { CMI.filter(); } catch (e) { }
    const r = gf0.apply(this, arguments);
    try { GF.tick(dt); CMI.tick(dt); KRTV.tick(dt); } catch (e) { console.warn('cmoon', e); }
    return r;
  };
  const pu0 = Player.update;
  Player.update = function (dt) {
    const S = CMI.st, now = performance.now(), slow = S && S.until > now && S.l && !this._gf;
    const sm = this.speedMul; if (slow) this.speedMul = sm * (S.l >= 2 ? 0 : 0.45);
    const r = pu0.apply(this, arguments);
    if (slow) this.speedMul = sm;
    try { GF.cam(dt); } catch (e) { }
    return r;
  };
  // Invert took your arms: no picking things up
  if (typeof Grab !== 'undefined') { const tk0 = Grab.take; Grab.take = function () { if (CMI.st && CMI.st.a && CMI.st.until > performance.now()) { Sfx.deny(); UI.toast("Your arms are inside out. You can't pick that up.", 'red', 1600); return; } return tk0.apply(this, arguments); }; }
  const clr0 = SK.clear;
  SK.clear = function () { CMK.reset(); return clr0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'cmoon') {
      const K = CMK;
      if (K.hold1) s = K.hold1.t > 0.25 ? 'GRAVITY SHIFT · you too' : 'GRAVITY SHIFT · let go for just them';
      else if (K.up) s = 'UP';
      else if (K.kar) s = 'KARATE · press the key that flashes up';
      else if (K.inv) s = 'INVERT · click where it hits';
      else if (GF.mine()) s = 'GRAVITY IS SIDEWAYS · 1 puts it back';
    }
    if (!s && Player._gf) s = Player._gf.landed ? 'ON THE WALL · Space to push off' : 'FALLING SIDEWAYS';
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) {
      const S = StandCtl, d = S.def();
      if (d && d.kit === 'cmoon') { this.a0 = S.summoned ? (S.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  // NPCs: sideways bodies, upside down in Up, guard up in Karate, inside out after Invert, a heart outside
  const esa0 = ES.after;
  ES.after = function (e, x, dt) {
    const r = esa0.apply(this, arguments);
    if (e.isPlayer || !e.root) return r;
    const now = performance.now();
    let F = e._gf;
    if (!F && e._gfV) { if (e._gfV.until > now) { F = e._gfV; if (!F.landed && now - F.t0 > 1400) F.landed = true; } else delete e._gfV; }
    if (F && !e.dead) {
      const up = _cmV.copy(F.g).negate();
      _cmQ.setFromUnitVectors(_cmY, up); _cmQ2.setFromAxisAngle(_cmY, e.yaw || 0); e.root.quaternion.copy(_cmQ).multiply(_cmQ2);
      e.root.position.copy(e.pos).addScaledVector(F.g, 0.3); e.root.position.y += 0.55;
      if (e.hum && !F.landed) { const J = e.hum.j, t = now / 1000; J.shL.rotation.set(-2.5 + Math.sin(t * 13) * 0.5, 0, 0.7); J.shR.rotation.set(-2.5 - Math.sin(t * 13) * 0.5, 0, -0.7); J.hipL.rotation.x = Math.sin(t * 11) * 0.6; J.hipR.rotation.x = -Math.sin(t * 11) * 0.6; }
      e._gfWas = true; e.stun = Math.max(e.stun || 0, 0.15);
    } else if (e._gfWas) { e._gfWas = false; e.root.rotation.x = 0; e.root.rotation.z = 0; }
    if (e._cmUpInv && !e.dead) { e.root.rotateZ(Math.PI); e.root.position.y += 1.75; }
    if (e._krt && e._krt > now && !e.dead && e.hum && !x.pose) {
      e.place && e.place();
      const J = e.hum.j, hit = e._krtP && e._krtP > now;
      J.spine.rotation.set(0.15, 0.35, 0); J.head.rotation.set(-0.05, -0.3, 0);
      J.shL.rotation.set(-1.05, 0, -0.3); J.elL.rotation.set(-1.95, 0, 0); J.shR.rotation.set(hit ? -1.7 : -0.65, 0, hit ? 0.05 : 0.4); J.elR.rotation.set(hit ? -0.05 : -2.1, 0, 0);
      J.hipL.rotation.set(-0.5, 0, 0.16); J.kneeL.rotation.x = 0.7; J.hipR.rotation.set(-0.1, 0, -0.18); J.kneeR.rotation.x = 0.45;
    }
    const I = e._cmi;
    if (I) {
      if (now > I.until || e.dead) CMK.npcInvEnd(e);
      else {
        if (I.l >= 2 && I.pin && !x.pose && !x.rag) { e.pos.x = I.pin.x; e.pos.z = I.pin.z; if (e.vel) { e.vel.x = 0; e.vel.z = 0; } e.place && e.place(); }
        if (I.h >= 2 || I.a) { e.jam = Math.max(e.jam || 0, 0.3); e.punchCd = Math.max(e.punchCd || 0, 0.3); }
        if (e.hum && !x.rag) {
          const J = e.hum.j;
          if (I.l) { J.kneeL.rotation.x = -1.0; if (I.l > 1) J.kneeR.rotation.x = -1.0; }
          if (I.a) { J.elL.rotation.x = 1.1; if (I.a > 1) J.elR.rotation.x = 1.1; }
          if (I.h) { if (J.handL) J.handL.rotation.x = 2.4; if (I.h > 1 && J.handR) J.handR.rotation.x = 2.4; }
        }
      }
    }
    if (e._cmHeart) {
      if (now > e._cmHeart || !e.hum) { if (e._cmHeartM && e._cmHeartM.parent) e._cmHeartM.parent.remove(e._cmHeartM); e._cmHeartM = null; e._cmHeart = 0; }
      else {
        if (!e._cmHeartM) { const hm = e._cmHeartM = CMX.heart(); e.hum.j.spine.add(hm); hm.position.set(0.03, e.hum.spineY(0.7), e.hum.surfZ(0.7, 0.03) + 0.05); }
        const b = Math.pow(Math.max(0, Math.sin(now / 1000 * 7.5)), 6); e._cmHeartM.scale.setScalar(1 + b * 0.22);
        if (Math.random() < dt * 4 && FX.blood) FX.blood(e._cmHeartM.getWorldPosition(V3()), V3(rand(-0.3, 0.3), -1, rand(-0.3, 0.3)));
      }
    }
    return r;
  };
  // what is happening to me, for everyone else's screen
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this);
    if (Player._gf) { const g = Player._gf.g; X.gf = [+g.x.toFixed(2), +g.z.toFixed(2)]; }
    const b = CMI.bits(); if (b) X.cmi = b;
    if (KRTV.s) X.hd = PT_POSE.karate;
    return X;
  };
  const kp0 = ptPoseRemote;
  ptPoseRemote = function (rp, pc, t) {
    if (pc !== 8) return kp0.apply(this, arguments);
    const J = rp.hum.j; rp.hum.resetPose();
    J.spine.rotation.set(0.15, 0.35, 0); J.head.rotation.set(-0.05, -0.3, 0);
    J.shL.rotation.set(-1.05, 0, -0.3); J.elL.rotation.set(-1.95, 0, 0); J.shR.rotation.set(-0.65, 0, 0.4); J.elR.rotation.set(-2.1, 0, 0);
    J.hipL.rotation.set(-0.5, 0, 0.16); J.kneeL.rotation.x = 0.7; J.hipR.rotation.set(-0.1, 0, -0.18); J.kneeR.rotation.x = 0.45;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const X = this.X || {}, g = Array.isArray(X.gf) && X.gf.length === 2 && X.gf.every(Number.isFinite) ? X.gf : null;
    if (g && this.st === 0) {
      const gv = _cmV2.set(g[0], 0, g[1]); if (gv.lengthSq() > 0.01) {
        gv.normalize(); _cmQ.setFromUnitVectors(_cmY, _cmV.copy(gv).negate()); _cmQ2.setFromAxisAngle(_cmY, this.root.rotation.y);
        this.root.quaternion.copy(_cmQ).multiply(_cmQ2); this.root.position.addScaledVector(gv, 0.3); this.root.position.y += 0.55; this._gfOn = true;
      }
    } else if (this._gfOn) { this._gfOn = false; this.root.rotation.x = 0; this.root.rotation.z = 0; }
    const b = X.cmi | 0;
    if (b && this.hum && this.st === 0) {
      const J = this.hum.j;
      if (b & 3) { J.kneeL.rotation.x = -1.0; if ((b & 3) > 1) J.kneeR.rotation.x = -1.0; }
      if ((b >> 4) & 3) { J.elL.rotation.x = 1.1; if (((b >> 4) & 3) > 1) J.elR.rotation.x = 1.1; }
      if ((b >> 2) & 3) { if (J.handL) J.handL.rotation.x = 2.4; if (((b >> 2) & 3) > 1 && J.handR) J.handR.rotation.x = 2.4; }
    }
    if (b & 64 && this.hum) {
      if (!this._cmHeartM) { const hm = this._cmHeartM = CMX.heart(); this.hum.j.spine.add(hm); hm.position.set(0.03, this.hum.spineY(0.7), this.hum.surfZ(0.7, 0.03) + 0.05); }
      this._cmHeartM.scale.setScalar(1 + Math.pow(Math.max(0, Math.sin(performance.now() / 1000 * 7.5)), 6) * 0.22);
    } else if (this._cmHeartM) { if (this._cmHeartM.parent) this._cmHeartM.parent.remove(this._cmHeartM); this._cmHeartM = null; }
    return r;
  };
  // messages for me: my gravity, a throw down, Karate, Invert
  if (typeof PHold !== 'undefined') {
    const on0 = PHold.on;
    PHold.on = function (m, d) {
      const r = on0.apply(this, arguments);
      if (Array.isArray(d.gf) && d.gf.length === 2 && d.gf.every(Number.isFinite)) {
        // in a car (or on a bike) the whole thing goes sideways with me in it
        const myCar = Game.mode === OpenWorld && OpenWorld.car;
        if (myCar) { if (!myCar._gf) GF.flipCar(myCar, V3(d.gf[0], 0, d.gf[1]), false, m.peer); }
        else GF.flipE(Player, V3(d.gf[0], 0, d.gf[1]), false);
      }
      else if (d.gf === 0) { if (Player._gf) GF.unflipE(Player); if (OpenWorld.car && OpenWorld.car._gf) GF.unflipCar(OpenWorld.car); }
      if (Number.isFinite(+d.vy) && d.vy !== undefined && d.vy !== null) { if (Player._gf) GF.unflipE(Player); this.h = null; Player.vel.y = clamp(+d.vy, -40, 20); Player.onGround = false; }
      if (d.kq) KRTV.on(m, d);
      if (d.cmi) CMI.on(d);
      return r;
    };
    const cl0 = PHold.clear;
    PHold.clear = function () { if (KRTV.s) { KRTV.s = null; KRTUI.hide(); } return cl0.apply(this, arguments); };
  }
  /* the owner of a person applies what a teammate's C-Moon did to them */
  if (typeof SX !== 'undefined') {
    const sxa0 = SX.apply;
    SX.apply = function (e, op, g, by) {
      if (op === 'cmi') {
        if (e.dead || e.remote) return;
        CMK.npcInv(e, { l: clamp(g.l | 0, 0, 2), h: clamp(g.h | 0, 0, 2), a: g.a ? 1 : 0, hd: !!g.hd, t: 0, until: performance.now() + 10000 });
        return;
      }
      if (op === 'cmh') {
        if (e.dead || e.remote) return;
        const s = ES.get(e); ES.addDot(s, 90, 8, by); e._cmHeart = performance.now() + 8000; e.stun = Math.max(e.stun || 0, 3);
        return;
      }
      return sxa0.apply(this, arguments);
    };
  }
  if (typeof Coop !== 'undefined') {
    const v3ok = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
    const ofx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'cmgf') {
        if (m.sameTab || !this.live() || !v3ok(d.p)) return;
        const p = V3(d.p[0], d.p[1], d.p[2]); if (p.distanceTo(Player.pos) > 150) return;
        const f = Array.isArray(d.f) ? V3(+d.f[0] || 0, 0, +d.f[1] || 1) : V3(0, 0, 1);
        GF.things(p, clamp(+d.r || 16, 4, 20), f, !!d.s, false, m.peer);
        GF.npcs(p, clamp(+d.r || 16, 4, 20), f, !!d.s, m.peer);
        if (d.s) CMX.wave(p, '#7dff6a'); return;
      }
      if (d.k === 'cmeye') { if (m.sameTab || !this.live()) return; const rp = this.remotes.get(m.peer); if (rp && rp.stand) CMX.eye(rp.stand, clamp(+d.d || 1, 0.2, 3)); return; }
      if (d.k === 'kqa') {
        if (m.sameTab || !this.live() || d.to !== this.me()) return;
        const K = CMK.kar; if (K && G3.isP(K.x) && K.x.peer === m.peer && (d.r | 0) === K.round && K.ph === 'prompt' && !K.ans) K.ans = { ok: !!d.ok };
        return;
      }
      return ofx0.apply(this, arguments);
    };
  }
  // leaving the island puts gravity back
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { GF.clear(); CMI.clear(); KRTV.s = null; KRTUI.hide(); } catch (e) { } return owx0.apply(this, arguments); };
}
