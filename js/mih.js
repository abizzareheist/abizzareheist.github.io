'use strict';
/* =====================================================================
   mih.js: MADE IN HEAVEN (Beyonder). C-MOON, evolved by a Loca.
   Half horse, half humanoid: a white horse with gold clock faces, and a
   humanoid torso rising from its back holding the reins.
     M1 Punch (much quicker during Universal Reset).
     1  Unimaginable Speed. Run a circle so fast that whoever touches it is
        knocked away (or back inside). Then close in on someone inside and
        kick them so fast the blood only comes after.
     2  Let's Split. A straight dash. Whoever it lands on kneels, their head
        splits three quarters down, and they fall.
     3  Where Do You Think You're Going? Slow, then impossibly fast, for 10
        seconds (3 cancels). You can't be hurt; people are hit aside, cars
        break, walls keep a hole the shape of you. If you don't cancel it, it
        ends in a sweep so fast only the afterimages seem to do it.
     4  Universal Reset. Open world only. The sun and moon race for a minute,
        faster and faster, until they're streaks. Then, if you are still
        alive, everything falls into the centre of the map and the universe
        resets. Kill the user first and time slows back down.
   ===================================================================== */
STANDS.mih = {
  name: 'MADE IN HEAVEN', rarity: 'beyonder', pal: ['#eceef3', '#2c6b6a', '#e2b443'], feat: 'mih9', kit: 'mih', cry: 'MADE IN HEAVEN!', ability: 'Time', front: [1, 3, 4, 6], evolvedFrom: 'cmoon',
  desc: "C-MOON, evolved by a Loca. Half horse, half humanoid. Click to punch. 1 Unimaginable Speed: run a circle so fast it knocks people away (or back in), then kick someone inside so fast the blood comes after. 2 Let's Split: a straight dash. Whoever it lands on kneels and their head splits. 3 Where Do You Think You're Going?: 10 seconds of impossible speed (3 cancels). You can't be hurt, people are hit aside, cars break, walls keep your shape. Let it run out and it ends in a sweep. 4 Universal Reset (open world): the sun and moon race for a minute. If you're still alive at the end, the universe resets."
};
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.mih = '#e2b443';
if (typeof BORROW !== 'undefined' && !BORROW.mih) BORROW.mih = BORROW.sp;
if (typeof EVOLVE !== 'undefined') EVOLVE.cmoon = 'mih';
const _mhV = new THREE.Vector3(), _mhV2 = new THREE.Vector3(), _mhC = new THREE.Color();

/* ---------------- the look ---------------- */
const MIHM = {
  _clock: null,
  clockTex() {
    if (this._clock) return this._clock;
    return (this._clock = Tex.make(128, 128, (g, w) => {
      const c = w / 2;
      g.fillStyle = '#d8a93a'; g.beginPath(); g.arc(c, c, 62, 0, TAU); g.fill();
      g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(c, c, 50, 0, TAU); g.fill();
      g.strokeStyle = '#7a5a12'; g.lineWidth = 3;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r0 = i % 3 ? 42 : 36; g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * 48, c - Math.cos(a) * 48); g.stroke(); }
      g.lineCap = 'round'; g.strokeStyle = '#2a2a33'; g.lineWidth = 5; g.beginPath(); g.moveTo(c, c); g.lineTo(c + 20, c - 18); g.stroke();
      g.lineWidth = 3; g.beginPath(); g.moveTo(c, c); g.lineTo(c - 6, c - 40); g.stroke();
      g.fillStyle = '#2a2a33'; g.beginPath(); g.arc(c, c, 5, 0, TAU); g.fill();
    }, { repeat: false }));
  },
  face(g) {
    const cx = 128;
    g.fillStyle = '#2c6b6a'; g.fillRect(0, 0, 512, 256);
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    // a gold crest on the brow
    g.fillStyle = '#e2b443'; g.beginPath(); g.moveTo(cx, 46); g.lineTo(cx + 14, 76); g.lineTo(cx, 88); g.lineTo(cx - 14, 76); g.closePath(); g.fill();
    // calm pale eyes, long and narrow
    for (const s of [-1, 1]) {
      const x = cx + s * 30, y = 112;
      g.fillStyle = '#0f2a2a'; g.beginPath(); g.ellipse(x, y, 20, 9, s * 0.12, 0, TAU); g.fill();
      g.fillStyle = '#dff7f2'; g.beginPath(); g.ellipse(x, y, 16, 6, s * 0.12, 0, TAU); g.fill();
      g.fillStyle = '#e2b443'; g.beginPath(); g.arc(x + s * 2, y, 4, 0, TAU); g.fill();
    }
    // lines down the cheeks, a small set mouth
    g.strokeStyle = '#174746'; g.lineWidth = 3;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 30, 128); g.lineTo(cx + s * 34, 170); g.stroke(); }
    g.fillStyle = '#123d3c'; g.fillRect(cx - 14, 176, 28, 5);
  },
  model(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.4, metalness: 0.12 }, o || {}));
    const X = {
      coat: std(pal[0], { roughness: 0.32, metalness: 0.18 }), shade: std('#c9ccd6', { roughness: 0.4 }), gold: std(pal[2], { metalness: 0.85, roughness: 0.25, emissive: pal[2], emissiveIntensity: 0.1 }),
      blue: std('#3f7fd8', { metalness: 0.3, roughness: 0.2, emissive: '#1d4f9e', emissiveIntensity: 0.35 }), hoof: std('#3a3e4a', { roughness: 0.5 }), rein: std('#a3243a', { roughness: 0.6 }),
      teal: std(pal[1], { roughness: 0.45 }), feather: std('#f6c9da', { roughness: 0.7, side: THREE.DoubleSide }), fw: std('#ffffff', { roughness: 0.6, side: THREE.DoubleSide }),
      clock: new THREE.MeshStandardMaterial({ map: this.clockTex(), roughness: 0.35, metalness: 0.4, transparent: true })
    };
    const root = new THREE.Group(), H = grp(root, 0, 0, 0), S = 0.92; H.scale.setScalar(S);
    const U = new THREE.SphereGeometry(1, 16, 12);
    const E = (par, mat, x, y, z, sx, sy, sz) => { const m = mesh(U, mat, par, x, y, z); m.scale.set(sx, sy, sz); return m; };
    // the body: barrel, chest and rump
    const body = grp(H, 0, 0, 0);
    const bar = mesh(capsule(0.3, 0.72), X.coat, body, 0, 1.06, -0.04); bar.rotation.x = Math.PI / 2; bar.scale.x = 0.94;
    E(body, X.coat, 0, 1.08, 0.36, 0.29, 0.31, 0.3); E(body, X.coat, 0, 1.1, -0.5, 0.3, 0.3, 0.3);
    // gold harness round the chest with a blue stone
    const band = mesh(new THREE.TorusGeometry(0.31, 0.022, 8, 28), X.gold, body, 0, 1.07, 0.3); band.scale.y = 1.05;
    E(body, X.blue, 0, 1.02, 0.62, 0.05, 0.06, 0.03);
    // neck, head, ears, mane, clock faces
    const neck = grp(body, 0, 1.24, 0.46); neck.rotation.x = 0.55;
    mesh(capsule(0.13, 0.46), X.coat, neck, 0, 0.3, 0).scale.z = 0.85;
    for (let i = 0; i < 6; i++) { const mn = mesh(new THREE.BoxGeometry(0.035, 0.12, 0.09), X.shade, neck, 0, 0.1 + i * 0.09, -0.1); mn.rotation.x = -0.35; }
    const head = grp(neck, 0, 0.6, 0); head.rotation.x = 1.15;
    const skull = mesh(capsule(0.1, 0.3), X.coat, head, 0, 0.2, 0); skull.scale.z = 0.86;
    E(head, X.coat, 0, 0.38, 0.02, 0.085, 0.09, 0.075);
    for (const s of [-1, 1]) {
      const ear = mesh(new THREE.ConeGeometry(0.035, 0.12, 6), X.coat, head, s * 0.05, -0.02, -0.07); ear.rotation.x = -1.9; ear.rotation.z = s * 0.25;
      const ck = mesh(new THREE.CircleGeometry(0.075, 20), X.clock, head, s * 0.103, 0.12, 0); ck.rotation.y = s * Math.PI / 2;
      mesh(new THREE.TorusGeometry(0.076, 0.009, 6, 20), X.gold, head, s * 0.105, 0.12, 0).rotation.y = s * Math.PI / 2;
    }
    const fc = mesh(new THREE.CircleGeometry(0.06, 20), X.clock, head, 0, 0.08, -0.092); fc.rotation.x = Math.PI / 2; fc.rotation.z = Math.PI;
    const bit = grp(head, 0, 0.36, 0.04);
    for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), X.gold, head, s * 0.08, 0.34, 0.04).rotation.y = Math.PI / 2;
    // four legs, each with a hip, a knee and a hoof
    const legs = [];
    for (const [x, z, front] of [[0.16, 0.4, 1], [-0.16, 0.4, 1], [0.16, -0.52, 0], [-0.16, -0.52, 0]]) {
      const hip = grp(body, x, 1.0, z);
      mesh(capsule(front ? 0.07 : 0.085, 0.34), X.coat, hip, 0, -0.22, 0);
      const kn = grp(hip, 0, -0.44, 0);
      mesh(capsule(0.045, 0.3), X.coat, kn, 0, -0.18, 0);
      mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14), X.gold, kn, 0, -0.33, 0).rotation.x = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.08, 10), X.hoof, kn, 0, -0.4, 0.01);
      legs.push({ hip, kn, front, x });
    }
    // the tail
    const tail = grp(body, 0, 1.14, -0.8); tail.rotation.x = 0.5;
    for (let i = 0; i < 5; i++) { const tc = mesh(new THREE.ConeGeometry(0.035, 0.6, 6), X.shade, tail, (i - 2) * 0.025, -0.3, 0); tc.rotation.z = (i - 2) * 0.12; tc.rotation.x = Math.PI; }
    // the humanoid half: legs hidden, torso rising from the horse's back
    const hum = new Humanoid({
      skin: pal[0], skinMat: X.coat, shirtMat: X.coat, pantsMat: X.coat, shoeMat: X.coat, gloveMat: X.coat, body: 'm', muscle: true,
      height: 1.32, bulk: 1.18, chestW: 1.08, arm: 1.12, leg: 1.0, sleeves: 'none', hair: 'Bald', hiFace: true,
      face: { skin: pal[1], eyes: 'Calm', eyeColor: '#dff7f2', mouth: 'Neutral', hairColor: pal[1], browColor: pal[1] },
      headMat: tex => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
    });
    { const ft = hum.faceTex, fg = (ft.canvas || ft.image).getContext('2d'), k = ft.faceScale || 1; fg.setTransform(k, 0, 0, k, 0, 0); MIHM.face(fg); fg.setTransform(1, 0, 0, 1, 0, 0); ft.needsUpdate = true; }
    const J = hum.j, r = hum.headR, A = hum.accGroup;
    J.hipL.visible = false; J.hipR.visible = false;
    const rider = grp(body, 0, 1.26 - hum.legLen, 0.2); rider.add(hum.root);
    // a blue-gold sash where the two halves meet
    const sash = mesh(new THREE.TorusGeometry(hum.dim.pw * 0.58, 0.03, 8, 24), X.gold, J.hips, 0, 0.03, 0); sash.rotation.x = Math.PI / 2; sash.scale.y = hum.dim.pd / hum.dim.pw * 1.1;
    // the crown of feathers fanning out behind the head
    for (let i = 0; i < 11; i++) {
      const a = (i / 10 - 0.5) * 2.7, f = grp(A, 0, r * 0.1, -r * 0.5); f.rotation.set(-0.35, 0, a);
      E(f, i % 2 ? X.fw : X.feather, 0, r * 2.0, 0, r * 0.3, r * 1.45, r * 0.05);
      E(f, X.fw, 0, r * 3.3, 0, r * 0.2, r * 0.32, r * 0.045);
    }
    E(A, X.gold, 0, r * 0.75, r * 0.6, r * 0.12, r * 0.12, r * 0.06);
    // shoulder plates
    for (const s of [1, -1]) { const k = s === 1 ? 'L' : 'R'; E(J['sh' + k], X.shade, 0, -0.02, 0, hum.dim.ur * 1.6, hum.dim.ur * 1.1, hum.dim.ur * 1.5); mesh(new THREE.TorusGeometry(hum.dim.fr * 1.2, 0.012, 6, 14), X.gold, J['el' + k], 0, -hum.dim.fa * 0.85, 0).rotation.x = Math.PI / 2; }
    // the reins: hand to bit, kept straight every frame
    const RG = new THREE.CylinderGeometry(0.009, 0.009, 1, 5); RG.translate(0, 0.5, 0);
    const reins = [mesh(RG, X.rein, root), mesh(RG, X.rein, root)];
    root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    return { root, H, body, neck, head, bit, legs, tail, hum, j: J, M, X, reins, kit: 'mih', kind: 'mih', side: 1, preview: { s: 0.72, y: -0.05 }, idle(t, dt) { MIHM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 idle · 1 punch · 2 gallop · 3 rear and kick · 4 knife hand · 5 back kick · 6 arms up (Universal Reset) */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    const s = m.side || 1, mir = P => Pose3.mir(P, s);
    const reins = { shL: [-0.55, 0, 0.1], elL: [-0.9], handL: [0.2, 0, 0], shR: [-0.55, 0, -0.1], elR: [-0.9], handR: [0.2, 0, 0] };
    let P, rate = 14;
    switch (act) {
      case 1: P = mir({ spine: [0.1, -0.3, 0], head: [-0.05, 0.24, 0], shR: [-1.6, 0, 0.12], elR: [-0.05], shL: [-0.55, 0, 0.1], elL: [-0.9] }); rate = 26; break;
      case 2: P = Object.assign({ spine: [0.35, 0, 0], head: [-0.25, 0, 0] }, reins); rate = 12; break;
      case 3: P = { spine: [-0.15, 0, 0], head: [0.1, 0, 0], shL: [-0.9, 0, 0.5], elL: [-1.2], shR: [-0.9, 0, -0.5], elR: [-1.2] }; rate = 18; break;
      case 4: P = mir({ spine: [0.25, -0.5, 0], head: [-0.1, 0.45, 0], shR: [-1.55, 0, -0.55], elR: [0], handR: [0, 0, -0.3], shL: [-0.4, 0, 0.6], elL: [-0.6] }); rate = 36; break;
      case 5: P = { spine: [0.1, 0, 0], head: [0.15, 0, 0], shL: [-0.3, 0, 1.1], elL: [-0.3], shR: [-0.3, 0, -1.1], elR: [-0.3] }; rate = 24; break;
      case 6: P = { spine: [-0.25, 0, 0], head: [-0.45, 0, 0], shL: [-2.7, 0, 0.35], elL: [-0.2], shR: [-2.7, 0, -0.35], elR: [-0.2] }; rate = 8; break;
      default: P = Object.assign({ spine: [0.04, 0, 0], head: [0.05, 0, 0] }, reins);
    }
    Pose3.apply(m, P, dt, rate, act === 0 || act === 2, t);
    // the horse
    const L = m.legs, k = 1 - Math.exp(-(act === 2 ? 30 : 14) * dt);
    let bodyX = 0, bodyY = 0, neckX = 0.55;
    for (let i = 0; i < 4; i++) {
      const l = L[i]; let hx = 0, kx = 0;
      if (act === 2) { const ph = t * 15 + (l.front ? 0 : 2.2) + (l.x > 0 ? 0.45 : 0); hx = Math.sin(ph) * 0.75; kx = Math.max(0, -Math.cos(ph)) * (l.front ? -1.1 : 1.0); }
      else if (act === 3 || act === 6) { if (l.front) { const f = act === 3 ? Math.sin(t * 46 + (l.x > 0 ? Math.PI : 0)) : Math.sin(t * 5 + (l.x > 0 ? 1.5 : 0)) * 0.4; hx = -1.15 + f * 0.6; kx = -0.9 - f * 0.5; } else { hx = 0.5; kx = 0.15; } }
      else if (act === 5) { if (!l.front) { hx = 1.25; kx = 0.2; } else { hx = -0.15; kx = 0; } }
      else { hx = Math.sin(t * 0.8 + i) * 0.03; }
      l.hip.rotation.x += (hx - l.hip.rotation.x) * k; l.kn.rotation.x += (kx - l.kn.rotation.x) * k;
    }
    if (act === 2) { bodyX = Math.sin(t * 15) * 0.05; bodyY = Math.abs(Math.sin(t * 15)) * 0.06; neckX = 0.85; }
    else if (act === 3 || act === 6) { bodyX = act === 3 ? -0.62 : -0.38; bodyY = act === 3 ? 0.36 : 0.2; neckX = 0.2; }
    else if (act === 5) { bodyX = 0.35; bodyY = 0.05; neckX = 0.95; }
    const b = m.body; b.rotation.x += (bodyX - b.rotation.x) * k; b.position.y += (bodyY - b.position.y) * k;
    b.position.z += ((act === 3 || act === 6 ? -0.45 : 0) - b.position.z) * k;
    m.neck.rotation.x += (neckX - m.neck.rotation.x) * k;
    m.tail.rotation.x = 0.5 + (act === 2 ? 0.6 : 0) + Math.sin(t * (act === 2 ? 12 : 1.6)) * 0.12; m.tail.rotation.z = Math.sin(t * 1.1) * 0.15;
    // reins, hand to bit
    if (m.reins && m.root.parent) {
      m.root.updateMatrixWorld(true);
      const bw = m.bit.getWorldPosition(_mhV2);
      for (let i = 0; i < 2; i++) {
        const hw = (i ? m.j.handR : m.j.handL).getWorldPosition(_mhV), rn = m.reins[i];
        m.root.worldToLocal(hw); const bl = m.root.worldToLocal(bw.clone());
        bl.x += i ? -0.07 : 0.07;
        const d = bl.clone().sub(hw), len = d.length();
        rn.position.copy(hw); rn.scale.set(1, Math.max(0.01, len), 1);
        rn.quaternion.setFromUnitVectors(V3(0, 1, 0), d.multiplyScalar(1 / Math.max(len, 1e-4)));
      }
    }
  }
};

/* ---------------- afterimages, the trail, holes in walls, splitting ---------------- */
const MIHX = {
  ghosts: [], gi: 0, geo: null, decals: [], anims: [], falling: [], restores: [], _hole: null, _flesh: null,
  fleshMat() { return this._flesh || (this._flesh = new THREE.MeshStandardMaterial({ color: '#8e1420', roughness: 0.35, emissive: '#2a0006', emissiveIntensity: 0.4, side: THREE.DoubleSide })); },
  ghost(p, yaw, kick) {
    if (!this.geo) this.geo = { t: capsule(0.17, 0.36), h: new THREE.SphereGeometry(0.12, 10, 8), l: capsule(0.06, 0.46) };
    if (this.ghosts.length < 18) {
      const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: '#f6e9ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
      mesh(this.geo.t, mat, g, 0, 1.12, 0); mesh(this.geo.h, mat, g, 0, 1.6, 0);
      const parts = [];
      for (const [x, y, rx] of [[0.1, 0.5, 0.45], [-0.1, 0.5, -0.45], [0.24, 1.2, -0.7], [-0.24, 1.2, 0.7]]) { const pv = grp(g, x, y + 0.27, 0); mesh(this.geo.l, mat, pv, 0, -0.27, 0); pv.rotation.x = rx; parts.push(pv); }
      g.userData = { mat, parts, life: 0, t: 0, urKeep: true }; g.visible = false; this.ghosts.push(g);
    }
    const g = this.ghosts[this.gi++ % this.ghosts.length];
    if (g.parent !== R.scene) R.scene.add(g);
    g.position.copy(p); g.rotation.set(0, yaw, 0); g.visible = true;
    const u = g.userData; u.t = 0; u.life = kick ? 0.55 : 0.32; u.mat.opacity = kick ? 0.6 : 0.38; u.mat.color.set(kick ? '#ffe7a8' : '#f6e9ff');
    const P = u.parts; if (kick) { P[0].rotation.x = -1.3; P[1].rotation.x = 0.2; P[2].rotation.x = -1.5; P[3].rotation.x = 0.5; } else { P[0].rotation.x = 0.45; P[1].rotation.x = -0.45; P[2].rotation.x = -0.7; P[3].rotation.x = 0.7; }
    return g;
  },
  /* the trail ribbon behind you */
  trail: null,
  trailAdd(p) {
    if (!this.trail) {
      const N = 30, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 2 * 3), col = new Float32Array(N * 2 * 3), idx = [];
      for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
      m.frustumCulled = false; m.userData.urKeep = true;
      this.trail = { m, N, pts: [], idle: 0 };
    }
    const T = this.trail; if (T.m.parent !== R.scene) R.scene.add(T.m);
    T.pts.unshift(p.clone()); if (T.pts.length > T.N) T.pts.length = T.N; T.idle = 0; T.m.visible = true;
    this.trailDraw();
  },
  /* your own trail starts a little behind you, so it never sits on the camera */
  trailMe() {
    const v = _mhV.set(Player.vel.x, 0, Player.vel.z); if (v.lengthSq() < 1) return;
    v.normalize(); this.trailAdd(Player.pos.clone().addScaledVector(v, -1.1).add(V3(0, 0.85, 0)));
  },
  trailDraw() {
    const T = this.trail, pos = T.m.geometry.attributes.position, col = T.m.geometry.attributes.color, n = T.pts.length;
    for (let i = 0; i < T.N; i++) {
      const p = T.pts[Math.min(i, n - 1)], f = Math.pow(Math.max(0, 1 - i / Math.max(2, n - 1)), 1.4) * (T.fade == null ? 1 : T.fade), w = 0.5 * (1 - i / T.N) + 0.08;
      pos.setXYZ(i * 2, p.x, p.y + w, p.z); pos.setXYZ(i * 2 + 1, p.x, p.y - w, p.z);
      col.setXYZ(i * 2, 1.0 * f, 0.86 * f, 0.5 * f); col.setXYZ(i * 2 + 1, 0.45 * f, 0.9 * f, 1.0 * f);
    }
    pos.needsUpdate = true; col.needsUpdate = true;
  },
  /* the hole you leave in a wall */
  holeTex() {
    if (this._hole) return this._hole;
    return (this._hole = Tex.make(128, 256, (g, w, h) => {
      const body = () => {
        g.beginPath(); g.arc(64, 34, 20, 0, TAU);
        g.moveTo(40, 62); g.lineTo(88, 62); g.lineTo(118, 112); g.lineTo(106, 120); g.lineTo(86, 96); g.lineTo(84, 150);
        g.lineTo(102, 236); g.lineTo(80, 240); g.lineTo(64, 168); g.lineTo(48, 240); g.lineTo(26, 236); g.lineTo(44, 150); g.lineTo(42, 96); g.lineTo(22, 120); g.lineTo(10, 112); g.closePath();
      };
      g.lineJoin = 'round'; g.strokeStyle = 'rgba(90,86,80,0.95)'; g.lineWidth = 16; body(); g.stroke();
      g.strokeStyle = 'rgba(160,154,144,0.9)'; g.lineWidth = 7; body(); g.stroke();
      g.fillStyle = '#0a0a0c'; body(); g.fill();
      g.fillStyle = 'rgba(120,115,108,0.9)'; for (let i = 0; i < 60; i++) { const a = Math.random() * TAU, x = 64 + Math.cos(a) * rand(40, 62), y = 130 + Math.sin(a) * rand(80, 124); g.fillRect(x, y, rand(2, 6), rand(2, 6)); }
    }, { repeat: false }));
  },
  hole(p, n) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.1), new THREE.MeshBasicMaterial({ map: this.holeTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    m.position.copy(p).addScaledVector(n, 0.03); m.lookAt(p.clone().add(n));
    R.scene.add(m); this.decals.push(m);
    while (this.decals.length > 10) { const o = this.decals.shift(); if (o.parent) o.parent.remove(o); o.geometry.dispose(); o.material.dispose(); }
  },
  clearDecals() { for (const o of this.decals) { if (o.parent) o.parent.remove(o); o.geometry.dispose(); o.material.dispose(); } this.decals = []; },
  /* a part of a sphere whose texture still lines up with the whole one */
  partSphere(r, ws, hs, phS, phL, thS, thL) {
    const g = new THREE.SphereGeometry(r, ws, hs, phS, phL, thS, thL), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) { const ix = i % (ws + 1), iy = Math.floor(i / (ws + 1)); uv.setXY(i, (phS + ix / ws * phL) / TAU, 1 - (thS + iy / hs * thL) / Math.PI); }
    return g;
  },
  /* the head splits three quarters of the way down */
  splitHead(hum, keepMs) {
    if (!hum || !hum.headMesh || hum._mihHead) return;
    const hm = hum.headMesh, r = hm.geometry.parameters.radius, mat = hm.material;
    if (mat.map) { mat.map.wrapS = THREE.RepeatWrapping; mat.map.needsUpdate = true; }
    const hid = [hm, hum.hairGroup, hum.accGroup, hum.faceAcc].filter(o => o && o.visible);
    for (const o of hid) o.visible = false;
    const G = grp(hm.parent, hm.position.x, hm.position.y, hm.position.z); G.scale.copy(hm.scale);
    const th = 2 * Math.PI / 3, hy = -0.5 * r, fl = this.fleshMat();
    mesh(this.partSphere(r, 24, 4, 0, TAU, th, Math.PI - th), mat, G);
    const sh = new THREE.Shape(); sh.absarc(0, 0, r * 0.98, -Math.PI / 6, Math.PI * 7 / 6, false); sh.closePath();
    const cut = new THREE.ShapeGeometry(sh, 12), hinges = [];
    for (const s of [1, -1]) {
      const hg = grp(G, 0, hy, 0);
      mesh(this.partSphere(r, 16, 12, s > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, th), mat, hg, 0, -hy, 0);
      const cf = mesh(cut, fl, hg, s * 0.002, -hy, 0); cf.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
      hg.userData.s = s; hinges.push(hg);
    }
    hum._mihHead = { G, hid };
    this.anims.push({ hinges, t: 0, p: () => hm.parent ? hm.parent.getWorldPosition(V3()) : null });
    if (keepMs) this.restores.push({ at: performance.now() + keepMs, fn: () => this.unsplit(hum) });
  },
  /* cut in half at the waist: the top falls away */
  splitHalf(hum, dir, keepMs) {
    if (!hum || !hum.j || !hum.j.spine || hum._mihHalf) return;
    const sp = hum.j.spine;
    sp.updateWorldMatrix(true, true);
    const c = sp.clone(true); sp.matrixWorld.decompose(c.position, c.quaternion, c.scale);
    c.traverse(o => { if (o.isMesh) o.castShadow = false; });
    R.scene.add(c); sp.visible = false;
    const fl = this.fleshMat(), disc = new THREE.CircleGeometry(0.15, 16);
    const d1 = mesh(disc, fl, hum.j.hips, 0, 0.07, 0); d1.rotation.x = -Math.PI / 2; d1.scale.z = 0.8;
    const d2 = mesh(disc, fl, c, 0, 0, 0); d2.rotation.x = Math.PI / 2;
    const p = c.position.clone();
    for (let i = 0; i < 3; i++) FX.blood(p, dir || V3(0, 1, 0));
    this.falling.push({ o: c, v: (dir ? dir.clone().multiplyScalar(3.2) : V3()).add(V3(0, 2.2, 0)), w: V3(rand(-3, 3), rand(-2, 2), rand(-3, 3)), t: 0, floor: floorUnder(p.clone().add(V3(0, 0.5, 0))) });
    hum._mihHalf = { c, d1 };
    if (keepMs) this.restores.push({ at: performance.now() + keepMs, fn: () => this.unsplit(hum) });
  },
  unsplit(hum) {
    const H = hum._mihHead; if (H) { if (H.G.parent) H.G.parent.remove(H.G); for (const o of H.hid) o.visible = true; hum._mihHead = null; }
    const F = hum._mihHalf; if (F) { if (F.c.parent) F.c.parent.remove(F.c); if (F.d1.parent) F.d1.parent.remove(F.d1); hum.j.spine.visible = true; hum._mihHalf = null; }
  },
  tick(dt) {
    for (const g of this.ghosts) {
      const u = g.userData; if (!g.visible) continue;
      u.t += dt; u.mat.opacity = Math.max(0, u.mat.opacity - dt * (0.5 / u.life)); if (u.t >= u.life) g.visible = false;
    }
    const T = this.trail;
    if (T && T.m.visible) { T.idle += dt; T.fade = clamp(1 - (T.idle - 0.05) / 0.35, 0, 1); if (T.idle > 0.05) this.trailDraw(); if (T.idle > 0.45) { T.m.visible = false; T.pts.length = 0; T.fade = 1; } }
    for (let i = this.anims.length - 1; i >= 0; i--) {
      const a = this.anims[i]; a.t += dt; const o = 0.42 * smooth(clamp(a.t / 0.22, 0, 1));
      for (const hg of a.hinges) hg.rotation.z = -hg.userData.s * o;
      if (a.t < 0.5 && Math.random() < dt * 10) { const p = a.p(); if (p) FX.blood(p.add(V3(0, 0.15, 0)), V3(rand(-1, 1), 1, rand(-1, 1))); }
      if (a.t > 0.6) this.anims.splice(i, 1);
    }
    for (let i = this.falling.length - 1; i >= 0; i--) {
      const f = this.falling[i]; f.t += dt;
      if (!f.rest) {
        f.v.y -= 15 * dt; f.o.position.addScaledVector(f.v, dt);
        f.o.rotation.x += f.w.x * dt; f.o.rotation.z += f.w.z * dt;
        if (f.o.position.y < f.floor + 0.18) { f.o.position.y = f.floor + 0.18; f.rest = true; FX.particles(f.o.position.clone(), 6, FX.geo.drop, FX.mat('#8a0f12'), 2, 0.5); }
      }
      if (f.t > 9) { if (f.o.parent) f.o.parent.remove(f.o); this.falling.splice(i, 1); }
    }
    if (this.restores.length) { const now = performance.now(); for (let i = this.restores.length - 1; i >= 0; i--) if (now > this.restores[i].at) { const r = this.restores.splice(i, 1)[0]; try { r.fn(); } catch (e) { } } }
  },
  clear() {
    for (const g of this.ghosts) g.visible = false;
    if (this.trail) { this.trail.m.visible = false; this.trail.pts.length = 0; }
    for (const f of this.falling) if (f.o.parent) f.o.parent.remove(f.o);
    this.falling = []; this.anims = []; this.clearDecals();
    for (const r of this.restores) { try { r.fn(); } catch (e) { } } this.restores = [];
  }
};

/* ---------------- Universal Reset ---------------- */
const UR = {
  on: false, ph: '', t: 0, k: 0, b: 0, by: null, mine: false, ct: 0, spin: 0, hud: null, rings: null, hole: null, pivot: null, moved: null, pl: null, C: null, dmgT: 0, resetDeath: false, endAt: 0,
  speed(t) { return 0.25 * Math.pow(2, t / 6); },
  blend(k) { return smooth(clamp((k - 3) / 17, 0, 1)); },
  start(by, t0 = 0) {
    if (this.on || Game.mode !== OpenWorld) return false;
    this.on = true; this.ph = 'run'; this.t = t0; this.by = by; this.mine = by === 'me'; this.k = this.speed(t0); this.b = this.blend(this.k); this.ct = 0;
    this.ui(); this.hud.el.hidden = false;
    if (!this.mine) UI.toast('Time is speeding up. Somebody has Made in Heaven.', 'gold', 3200);
    Sfx.tone({ freq: 110, to: 220, type: 'sine', gain: 0.08, dur: 2.4 });
    return true;
  },
  decel() { if (!this.on || this.ph !== 'run') return; this.ph = 'decel'; if (this.mine) UI.toast('Made in Heaven fell. Time is slowing back down.', 'gold', 2600); else UI.toast('The Made in Heaven user is down. Time is slowing back down.', 'gold', 2600); },
  off() {
    this.on = false; this.ph = ''; this.mine = false; this.by = null; this.k = 0; this.b = 0;
    if (this.hud) this.hud.el.hidden = true;
    if (this.rings) for (const r of this.rings) r.visible = false;
  },
  /* the clock up top */
  ui() {
    if (this.hud) return this.hud;
    if (!$('#urCss')) document.head.append(h('style', { id: 'urCss' }, `#urHud{position:fixed;top:96px;left:50%;transform:translateX(-50%);z-index:9;pointer-events:none;display:flex;align-items:center;gap:12px;padding:8px 16px 8px 10px;border-radius:40px;background:rgba(10,8,22,.72);border:1px solid rgba(226,180,67,.55);font-family:'Dela Gothic One',Arial,sans-serif;color:#fff}
#urHud[hidden]{display:none}#urHud svg{width:58px;height:58px}#urHud .tm{font-size:26px;letter-spacing:.08em;min-width:92px;text-align:center}#urHud .sp{font-size:12px;letter-spacing:.18em;color:#e2b443}#urHud .nm{font-size:10px;letter-spacing:.3em;color:#c9c2ff;opacity:.85}
#owHud .big.reset b{color:#e8e2ff;font-size:min(7vw,64px);letter-spacing:.08em;text-shadow:0 5px 0 #1a1238,0 0 40px #000;font-weight:400;text-align:center}`));
    const svg = `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#1b1630" stroke="#e2b443" stroke-width="5"/><circle cx="60" cy="60" r="47" fill="#f7efd8"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, r0 = i % 3 ? 40 : 34; return `<line x1="${(60 + Math.sin(a) * r0).toFixed(1)}" y1="${(60 - Math.cos(a) * r0).toFixed(1)}" x2="${(60 + Math.sin(a) * 45).toFixed(1)}" y2="${(60 - Math.cos(a) * 45).toFixed(1)}" stroke="#6b5416" stroke-width="3"/>`; }).join('')}<circle class="bl" cx="60" cy="60" r="42" fill="#3a2f62" opacity="0"/><line class="hh" x1="60" y1="60" x2="60" y2="34" stroke="#1d1a2a" stroke-width="6" stroke-linecap="round"/><line class="mh" x1="60" y1="60" x2="60" y2="20" stroke="#1d1a2a" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="60" r="5" fill="#e2b443"/></svg>`;
    const el = h('div', { id: 'urHud', hidden: true });
    el.innerHTML = `${svg}<div><div class="tm">06:00</div><div class="sp">TIME SPEED 15x</div><div class="nm">UNIVERSAL RESET</div></div>`;
    document.body.append(el);
    return (this.hud = { el, tm: el.querySelector('.tm'), sp: el.querySelector('.sp'), nm: el.querySelector('.nm'), hh: el.querySelector('.hh'), mh: el.querySelector('.mh'), bl: el.querySelector('.bl'), last: '' });
  },
  hudTick() {
    const U = this.hud; if (!U || U.el.hidden) return;
    if ($('#hud') && $('#hud').hidden && Game.mode === OpenWorld && !Player.downed) { U.el.style.visibility = 'hidden'; return; } else U.el.style.visibility = '';
    const hr = Realism.hour, k = this.k;
    U.hh.setAttribute('transform', `rotate(${((hr % 12) / 12 * 360).toFixed(1)} 60 60)`); U.mh.setAttribute('transform', `rotate(${((hr % 1) * 360).toFixed(1)} 60 60)`);
    U.mh.style.opacity = k > 1.2 ? 0 : 1; U.hh.style.opacity = k > 12 ? 0 : 1;
    U.bl.setAttribute('opacity', clamp((k - 1.2) / 3, 0, 0.55) + clamp((k - 12) / 20, 0, 0.3));
    const H2 = Math.floor(hr), M2 = Math.floor((hr % 1) * 60), txt = this.ph === 'collapse' ? '--:--' : `${String(H2).padStart(2, '0')}:${String(M2).padStart(2, '0')}`;
    if (txt !== U.last) { U.tm.textContent = txt; U.last = txt; }
    U.tm.style.filter = `blur(${clamp(Math.log2(k + 1) - 1.2, 0, 7).toFixed(1)}px)`;
    U.sp.textContent = this.ph === 'collapse' ? 'THE UNIVERSE IS ENDING' : this.ph === 'decel' ? `SLOWING DOWN ${Math.max(1, Math.round(k * 60))}x` : `TIME SPEED ${Math.round(k * 60).toLocaleString()}x`;
    const left = Math.max(0, 60 - this.t);
    U.nm.textContent = this.ph === 'run' ? `UNIVERSAL RESET  ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}` : 'UNIVERSAL RESET';
  },
  /* the sun and moon as streaks: steady bands, never flashing */
  ringsMake() {
    if (this.rings) return this.rings;
    const mk = (r, tube, col) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 6, 120), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.userData.urKeep = true; m.frustumCulled = false; m.renderOrder = -1; return m; };
    return (this.rings = [mk(2350, 34, '#ffd27a'), mk(2560, 20, '#cfd8ff')]);
  },
  /* after the sky is worked out: pull it toward a steady twilight with both streaks */
  skyAfter() {
    const b = this.b, W = Realism.W, sk = Realism.sky; if (!W || !sk) return;
    const rings = this.ringsMake(), cam = R.camera.position;
    for (const r of rings) if (r.parent !== R.scene) R.scene.add(r);
    rings[0].position.set(cam.x, cam.y, cam.z + 1080); rings[1].position.set(cam.x, cam.y - 250, cam.z - 700);
    rings[0].material.opacity = 0.8 * b; rings[1].material.opacity = 0.55 * b; rings[0].visible = rings[1].visible = b > 0.01;
    if (b <= 0.001) return;
    W.sun.intensity = lerp(W.sun.intensity, 1.05, b); W.sun.color.lerp(_mhC.set('#ffb98c'), b);
    W.sunOff.lerp(_mhV.set(70, 120, 66), b);
    if (W.hemi) { W.hemi.intensity = lerp(W.hemi.intensity, 0.55, b); W.hemi.color.lerp(_mhC.set('#9c92d6'), b); }
    W.sky.material.color.lerp(_mhC.set('#4d4180'), b);
    if (W.scene.fog) { W.scene.fog.color.lerp(_mhC.set('#3e3568'), b); if (W.scene.background && W.scene.background.isColor) W.scene.background.copy(W.scene.fog.color); }
    if (W.sunDisc) { W.sunDisc.material.opacity *= 1 - b; W.sunDisc.visible = W.sunDisc.material.opacity > 0.01; }
    sk.moon.material.opacity *= 1 - b; sk.moon.visible = sk.moon.material.opacity > 0.01;
    sk.stars.material.opacity = Math.max(sk.stars.material.opacity, 0.6 * b); sk.stars.visible = true;
  },
  tick(dt) {
    if (!this.on) return;
    if (Game.mode !== OpenWorld) { if (this.ph === 'collapse') this.restore(); this.off(); return; }
    if (this.ph === 'run') {
      this.t += dt; this.k = this.speed(this.t);
      if (this.mine) {
        if (Player.downed || Player.hp <= 0) { this.decel(); if (Coop.live()) Coop.emit('fx', { k: 'ur', s: 0 }); }
        else if (this.t >= 60) { if (Coop.live()) Coop.emit('fx', { k: 'ur', s: 2 }); this.collapse(); }
      } else {
        const rp = Coop.remotes.get(this.by);
        if (!rp || !Coop.live()) this.decel();
        else if (this.t > 64) this.collapse();
      }
    } else if (this.ph === 'decel') {
      this.k = damp(this.k, 0, 0.45, dt);
      if (this.k < 0.02) { this.off(); return; }
    } else if (this.ph === 'collapse') this.collapseTick(dt);
    this.b = this.ph === 'collapse' ? 1 : this.blend(this.k);
    this.hudTick();
  },
  /* the end: everything falls into the centre of the map */
  collapse() {
    if (this.ph === 'collapse') return;
    const W = World.cur; if (!W || !W.bounds) { this.off(); return; }
    this.ph = 'collapse'; this.ct = 0; this.spin = 0; this.dmgT = 0; this.k = Math.max(this.k, 120); this.b = 1; this.killed = false;
    if (MIHK.run) MIHK.endRun(true, true);
    if (typeof CMK !== 'undefined' && CMK.busy()) CMK.reset();
    if (typeof GF !== 'undefined') GF.clear();
    const B = W.bounds, C = this.C = V3((B.minX + B.maxX) / 2, 26, (B.minZ + B.maxZ) / 2);
    // the hole
    const hole = this.hole = new THREE.Group(); hole.position.copy(C); hole.userData.urKeep = true;
    const core = mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshBasicMaterial({ color: '#000000', fog: false }), hole);
    const discT = Tex.make(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, w * 0.2, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.25, 'rgba(255,214,150,0.95)'); gr.addColorStop(0.5, 'rgba(230,110,80,0.7)'); gr.addColorStop(0.8, 'rgba(120,60,180,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, { repeat: false });
    const disc = mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: discT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), hole); disc.rotation.x = -Math.PI / 2 + 0.35;
    hole.userData.core = core; hole.userData.disc = disc; hole.scale.setScalar(0.01);
    R.scene.add(hole);
    // everything in the world goes onto one pivot (one transform to swirl it all: cheap)
    const keep = new Set([W.sky, W.sunDisc, Realism.sky && Realism.sky.moon, Realism.sky && Realism.sky.stars, hole]);
    for (const o of R.scene.children) if (o.isLight && o.target) keep.add(o.target);
    const pivot = this.pivot = new THREE.Group(), off = new THREE.Group(); pivot.position.copy(C); off.position.copy(C).negate(); pivot.add(off); pivot.userData.urKeep = true;
    this.moved = [];
    for (const o of [...R.scene.children]) { if (o.isLight || o.isCamera || keep.has(o) || (o.userData && o.userData.urKeep)) continue; this.moved.push(o); off.add(o); }
    R.scene.add(pivot);
    this.pl = Player.pos.clone();
    Sfx.tone({ freq: 60, to: 28, type: 'sawtooth', gain: 0.16, dur: 6 }); Sfx.noise({ type: 'lowpass', freq: 180, gain: 0.35, dur: 5 });
    UI.toast('The universe is collapsing.', 'red', 3000);
  },
  /* your spot in the swirling world */
  movePlayer(dt) {
    const C = this.C, s = this.pivot ? this.pivot.scale.x : 1, a = this.spin;
    this.pl.lerp(V3(C.x, this.pl.y, C.z), dt * 0.08);
    const dx = (this.pl.x - C.x) * s, dy = (this.pl.y - C.y) * s, dz = (this.pl.z - C.z) * s;
    const c = Math.cos(a), sn = Math.sin(a);
    Player.pos.set(C.x + dx * c + dz * sn, C.y + dy, C.z - dx * sn + dz * c);
    Player.vel.set(0, 0, 0); Player.onGround = true;
  },
  collapseTick(dt) {
    this.ct += dt; this.k = Math.min(this.k * (1 + dt * 0.4), 2000);
    const u = clamp(this.ct / 9, 0, 1);
    this.spin += dt * (0.12 + 2.4 * u * u);
    if (this.pivot) { this.pivot.rotation.y = this.spin; this.pivot.scale.setScalar(lerp(1, 0.004, smooth(u))); }
    if (this.hole) { const hs = 1 + 13 * smooth(clamp(this.ct / 6, 0, 1)); this.hole.scale.setScalar(hs); this.hole.userData.disc.rotation.z += dt * 2.2; this.hole.lookAt && this.hole.userData.core.scale.setScalar(1); }
    // rapid damage for everyone, then nothing survives
    this.dmgT -= dt;
    if (this.dmgT <= 0) {
      this.dmgT = 0.5;
      const dps = 6 + 46 * u * u;
      if (!Player.downed && Player.enabled) { this.resetDeath = true; Player.damage(dps * 0.5, this.C); }
      for (const e of Enemies.list.slice()) if (!e.dead && !e.remote) Combat.damageEnemy(e, dps * 0.5, {});
    }
    if (this.ct > 8.6 && !this.killed) {
      this.killed = true; this.resetDeath = true;
      if (!Player.downed) Player.damage(Player.hp + (Player.armor || 0) + 9999, this.C);
      for (const e of Enemies.list.slice()) if (!e.dead && !e.remote) Combat.damageEnemy(e, 99999, {});
    }
    if ((this.ct > 10.5 && !Player.downed) || this.ct > 24) this.restore();
  },
  restore() {
    if (this.pivot) {
      for (const o of this.moved) R.scene.add(o);
      if (this.pivot.parent) this.pivot.parent.remove(this.pivot);
      this.pivot = null; this.moved = null;
    }
    if (this.hole) { if (this.hole.parent) this.hole.parent.remove(this.hole); this.hole.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); this.hole = null; }
    // the universe starts again: fresh traffic, a fresh morning
    if (typeof Traffic !== 'undefined') for (const c of Traffic.cars.slice()) if (c !== OpenWorld.car && c.driver !== 'player') Traffic.remove(c);
    Realism.hour = 6.5; this.killed = false; this.pl = null;
    this.off();
  }
};

/* ---------------- the kit ---------------- */
const MIHK = {
  act: 0, actT: 0, side: 1, us: null, ls: null, run: null, later: [], spot: null, spotYaw: 0, fov0: 0,
  keys: [['M1', 'Punch'], ['1', 'Unimaginable Speed'], ['2', "Let's Split"], ['3', 'Where Do You Think You\'re Going?'], ['4', 'Universal Reset'], ['R', 'Return']],
  ckeys: [],
  reset() {
    if (this.run) this.endRun(true, true);
    if (this.us && this.us.x && G3.held(this.us.x)) G3.release(this.us.x, { stun: 0.3 });
    this.us = null; this.ls = null; this.act = 0; this.actT = 0; this.spot = null;
  },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    return [
      ['M1', 'Punch', cd.mhm, UR.on && UR.mine ? 0.09 : 0.32],
      ['1', 'Unimaginable Speed', this.us ? 0 : cd.mhu, 14],
      ['2', "Let's Split", this.ls ? 0 : cd.mhs, 30],
      ['3', this.run ? 'Where do you think you\'re going? · 3 stops' : "Where Do You Think You're Going?", this.run ? 0 : cd.mhr, 25],
      ['4', UR.on ? (UR.mine ? 'Universal Reset · stay alive' : 'Universal Reset · someone else\'s') : 'Universal Reset', UR.on ? 0 : cd.mur, 300]];
  },
  busy() { return !!(this.us || this.ls || this.run); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.mhm || 0) <= 0 && !this.busy()) this.punch();
    if (Input.pressed('Ability1')) { if (!this.busy() && (cd.mhu || 0) <= 0) this.startUS(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.mhs || 0) <= 0) this.startLS(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (this.run) this.endRun(true); else if (!this.busy() && (cd.mhr || 0) <= 0) this.startRun(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) {
      if (UR.on || this.busy() || (cd.mur || 0) > 0) Sfx.deny();
      else if (Game.mode !== OpenWorld) { Sfx.deny(); UI.toast('Universal Reset needs the open sky. Head out into Oahu.', '', 2400); }
      else this.startUR();
    }
  },
  tick(dt) {
    if (this.us) this.tickUS(dt);
    if (this.ls) this.tickLS(dt);
    if (this.run) this.tickRun(dt);
    StandCtl.act = this.run ? (this.run.sweep ? 5 : 2) : this.us ? this.us.act : this.ls ? this.ls.act : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    for (let i = this.later.length - 1; i >= 0; i--) { const q = this.later[i]; if ((q.t -= dt) <= 0) { this.later.splice(i, 1); try { q.fn(); } catch (e) { console.warn('mih', e); } } }
    // during your own Universal Reset everything you do comes ten times quicker (the reset itself excepted)
    if (UR.on && UR.mine && UR.ph === 'run') for (const k of ['mhm', 'mhu', 'mhs', 'mhr']) if (StandCtl.cd[k] > 0) StandCtl.cd[k] -= dt * 9;
    if (!StandCtl.summoned && this.busy()) this.reset();
  },
  casing() { },
  /* i-frames: nothing can hit you while one of the moves' animations plays (Universal Reset only while you cast it) */
  iframes() { return !!(this.run || this.us || this.ls || (this.act === 6 && this.actT > 0)); },
  onDamage(d, from) { if (this.iframes()) { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; } return d; },
  preMove() {
    const P = Player;
    const U = this.us;
    if (U) {
      if (U.ph === 'circle') {
        const want = V3(U.c.x + Math.sin(U.a) * U.R, P.pos.y, U.c.z + Math.cos(U.a) * U.R), dt = U.dt || 1 / 60;
        const v = want.sub(P.pos).multiplyScalar(1 / dt); v.y = 0; const L = v.length(); if (L > 70) v.multiplyScalar(70 / L);
        P.vel.x = v.x; P.vel.z = v.z;
        P.yaw = Math.atan2(-(U.c.x - P.pos.x), -(U.c.z - P.pos.z));
      } else if (U.ph === 'dash') { const d = V3(U.x.pos.x - P.pos.x, 0, U.x.pos.z - P.pos.z), L = d.length(); if (L > 1.5) { d.multiplyScalar(48 / L); P.vel.x = d.x; P.vel.z = d.z; } else { P.vel.x = 0; P.vel.z = 0; } }
      else { P.vel.x = 0; P.vel.z = 0; }
      return;
    }
    if (this.ls) {
      if (this.ls.ph === 'dash') { P.vel.x = this.ls.f.x * 40; P.vel.z = this.ls.f.z * 40; }
      else {
        P.vel.x = 0; P.vel.z = 0;
        const x = this.ls.x; if (x && x.pos) { const hp = G3.head(x), e = R.camera.position, dx = hp.x - e.x, dz = hp.z - e.z; P.yaw = dampAngle(P.yaw, Math.atan2(-dx, -dz), 10, 1 / 60); P.pitch = damp(P.pitch, Math.atan2(hp.y - 0.2 - e.y, Math.hypot(dx, dz)), 10, 1 / 60); }
      }
      return;
    }
    const Rn = this.run;
    if (Rn) {
      if (Rn.sweep) { P.vel.x = 0; P.vel.z = 0; return; }
      const f = StandCtl.fwd(); Rn.f.copy(f);
      Rn.sp = 7 + 35 * smooth(clamp(Rn.t / 1.7, 0, 1));
      P.vel.x = f.x * Rn.sp; P.vel.z = f.z * Rn.sp;
    }
  },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), r = SK.right(f);
    if (this.spot) { let k = 1 - Math.exp(-24 * dt); if (m.root.position.distanceTo(this.spot) > 4) k = 1; m.root.position.lerp(this.spot, k); m.root.rotation.y = this.spotYaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    if (this.run || (this.us && this.us.ph === 'circle')) {
      const dir = this.run ? this.run.f : V3(Player.vel.x, 0, Player.vel.z).normalize();
      const rr = SK.right(dir), p = Player.pos.clone().addScaledVector(rr, 1.05).addScaledVector(dir, -0.2);
      m.root.position.copy(p); m.root.rotation.y = this.run && this.run.sweep ? m.root.rotation.y + dt * 40 : Math.atan2(dir.x, dir.z); m.root.scale.setScalar(1);
      return;
    }
    if (this.act === 1) { const FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p.addScaledVector(r, 0.2), 1 - Math.exp(-22 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; MIHM.pose(m, act, t, dt); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, S.act !== 0, S.act, S.t); },
  hurtAll(x, d, o) { G3.hurt(x, d, o); },
  fling(x, v) {
    if (!x || x.dead) return;
    if (G3.isP(x)) { G3.release(x, { kb: v }); return; }
    if (!x.remote && x.hum) SX.run(x, 'splaunch', { v: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)] });
  },
  /* ---- M1 ---- */
  punch() {
    StandCtl.cd.mhm = UR.on && UR.mine && UR.ph === 'run' ? 0.09 : 0.32; this.act = 1; this.actT = 0.2; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 700, sweep: 260, q: 1, gain: 0.28, dur: 0.1 });
    const f = StandCtl.fwd(), xs = G3.cone(3.3, 0.55).slice(0, 2);
    for (const x of xs) { G3.hurt(x, 22, { stun: 0.22, force: 5, dir: f.clone() }); Sfx.punch(x.pos); FX.particles(G3.chest(x), 3, FX.geo.chunk, FX.mat('#ffe7a8', true), 3, 0.3, 0); }
    if (xs.length) Player.kick -= 0.015;
    StandCtl.noise();
  },
  /* ---- 1: Unimaginable Speed ---- */
  startUS() {
    StandCtl.cd.mhu = 14;
    const f = StandCtl.fwd(), c = Player.pos.clone().addScaledVector(f, 5.5);
    this.us = { ph: 'circle', t: 0, c, R: 5.5, a: Math.atan2(Player.pos.x - c.x, Player.pos.z - c.z), dirA: Math.random() < 0.5 ? 1 : -1, hit: new Set(), act: 2, gT: 0, x: null };
    Sfx.whoosh(); Sfx.tone({ freq: 300, to: 900, type: 'sine', gain: 0.05, dur: 1.2 });
    FX.text(Player.pos.clone().add(V3(0, 2.2, 0)).addScaledVector(f, 1.5), 'UNIMAGINABLE SPEED', '#ffe7a8', 0.34, 1);
  },
  tickUS(dt) {
    const U = this.us; U.t += dt; U.dt = dt;
    if (U.ph === 'circle') {
      U.a += U.dirA * dt * (TAU * 1.35 / 1.3);
      U.gT -= dt; if (U.gT <= 0) { U.gT = 0.035; MIHX.ghost(Player.pos.clone(), Math.atan2(Player.vel.x, Player.vel.z) + Math.PI, false); }
      MIHX.trailMe();
      for (const x of G3.all()) {
        if (x.dead || U.hit.has(x) || x.pos.distanceTo(Player.pos) > 1.7) continue;
        U.hit.add(x);
        const toC = V3(U.c.x - x.pos.x, 0, U.c.z - x.pos.z), dC = toC.length(); toC.normalize();
        const inside = dC < U.R - 0.4, v = toC.multiplyScalar(inside ? 11 : -13); v.y = 5;
        G3.hurt(x, 12, { stun: 0.8 }); this.fling(x, v); Sfx.punch(x.pos);
        FX.text(G3.head(x).add(V3(0, 0.5, 0)), inside ? 'BACK IN' : 'OUT', '#ffe7a8', 0.3, 0.6);
      }
      if (U.t > 1.3) {
        const inside = G3.all().filter(x => !x.dead && xzDist(x.pos, U.c) < U.R + 0.6 && Math.abs(x.pos.y - Player.pos.y) < 3);
        if (!inside.length) { this.us = null; return; }
        U.x = pick(inside); U.ph = 'dash'; U.t = 0; Sfx.whoosh();
      }
      return;
    }
    const x = U.x;
    if (!x || x.dead) { this.us = null; this.spot = null; return; }
    if (U.ph === 'dash') {
      MIHX.trailMe();
      if (xzDist(Player.pos, x.pos) < 1.6 || U.t > 0.35) { U.ph = 'kick'; U.t = 0; U.n = 0; G3.stun(x, 2); }
      return;
    }
    // the flurry: you hear the hooves first; the blood comes after
    const toMe = V3(Player.pos.x - x.pos.x, 0, Player.pos.z - x.pos.z).normalize();
    const hp = x.pos.clone().addScaledVector(toMe, 0); G3.hold(x, hp, Math.atan2(toMe.x, toMe.z), 1.0, 'twitch');
    this.spot = x.pos.clone().addScaledVector(toMe, 1.25); this.spot.y = Player.pos.y; this.spotYaw = Math.atan2(-toMe.x, -toMe.z); U.act = 3;
    const due = Math.floor(U.t / 0.05);
    while (U.n < due && U.n < 14) { U.n++; const c = G3.chest(x).add(V3(rand(-0.2, 0.2), rand(-0.3, 0.3), 0)); Sfx.punch(c); FX.particles(c, 2, FX.geo.spark, FX.mat('#fff3c8', true), 4, 0.15, 0); }
    if (U.t > 0.75) {
      const tx = x; this.us = null; this.spot = null; this.act = 3; this.actT = 0.3;
      if (G3.held(tx)) G3.release(tx);
      this.later.push({ t: 0.35, fn: () => {
        if (!tx || tx.dead) return;
        const c = G3.chest(tx), kb = V3(tx.pos.x - Player.pos.x, 0, tx.pos.z - Player.pos.z).normalize();
        for (let i = 0; i < 4; i++) FX.blood(c.clone().add(V3(rand(-0.25, 0.25), rand(-0.35, 0.3), rand(-0.1, 0.1))), kb);
        FX.particles(c, 12, FX.geo.drop, FX.mat('#8a0f12'), 4.5, 0.6, 9.8, kb);
        G3.hurt(tx, 70, { stun: 1.2 }); Sfx.noise({ type: 'lowpass', freq: 300, gain: 0.5, dur: 0.3 });
        FX.text(c.clone().add(V3(0, 0.7, 0)), 'TOO FAST TO BLEED', '#ff6b5c', 0.32, 1.2);
        const v = kb.multiplyScalar(10); v.y = 4; this.fling(tx, v);
      } });
    }
  },
  /* ---- 2: Let's Split ---- */
  startLS() {
    StandCtl.cd.mhs = 6;
    this.ls = { ph: 'dash', t: 0, f: StandCtl.fwd().clone(), x: null, act: 2 };
    Sfx.whoosh(); FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(this.ls.f, 1.4), "LET'S SPLIT", '#ffe7a8', 0.36, 0.9);
  },
  tickLS(dt) {
    const L = this.ls; L.t += dt;
    if (L.ph === 'dash') {
      MIHX.trailMe();
      for (const x of G3.all()) {
        if (x.dead) continue; const d = x.pos.clone().sub(Player.pos); if (Math.abs(d.y) > 1.6) continue; d.y = 0;
        if (d.length() < 1.4) { L.x = x; break; }
      }
      if (L.x) {
        L.ph = 'kneel'; L.t = 0; StandCtl.cd.mhs = 30; G3.stun(L.x, 3.5);
        if (!G3.isP(L.x) && !L.x.remote) { const s = ES.get(L.x); ES.setPose(L.x, s, P_KNEEL, 3); }
        else if (!G3.isP(L.x)) SX.run(L.x, 'mihkn', {});
        Sfx.noise({ type: 'bandpass', freq: 2400, sweep: -1800, q: 4, gain: 0.35, dur: 0.18 });
        FX.particles(G3.head(L.x), 6, FX.geo.spark, FX.mat('#fff3c8', true), 5, 0.2, 0);
      } else if (L.t > 0.24) this.ls = null;
      return;
    }
    const x = L.x;
    if (!x || (x.dead && L.ph !== 'done')) { this.ls = null; this.spot = null; return; }
    const toMe = V3(Player.pos.x - x.pos.x, 0, Player.pos.z - x.pos.z).normalize();
    if (G3.isP(x)) G3.hold(x, x.pos.clone(), Math.atan2(toMe.x, toMe.z), 1.2, 'kneel');
    this.spot = x.pos.clone().addScaledVector(toMe, 1.0).addScaledVector(SK.right(toMe), 0.6); this.spot.y = Player.pos.y; this.spotYaw = Math.atan2(-toMe.x, -toMe.z);
    L.act = L.t < 0.35 ? 4 : 0;
    if (L.ph === 'kneel' && L.t > 1.1) {
      L.ph = 'split';
      if (G3.isP(x)) { if (Coop.live()) Coop.emit('fx', { k: 'mihx', who: x.peer, how: 'head' }); if (x.rp && x.rp.hum) MIHX.splitHead(x.rp.hum, 7000); }
      else if (x.hum) { MIHX.splitHead(x.hum); if (Coop.live() && x.id != null) Coop.emit('fx', { k: 'mihx', e: x.id, how: 'head' }); }
      Sfx.noise({ type: 'bandpass', freq: 1200, sweep: -900, q: 3, gain: 0.45, dur: 0.22 });
      FX.text(G3.head(x).add(V3(0, 0.5, 0)), 'SPLIT', '#ff6b5c', 0.42, 1.2);
    }
    if (L.ph === 'split' && L.t > 1.6) {
      L.ph = 'done';
      if (G3.isP(x)) { if (G3.held(x)) G3.release(x); Coop.hit(x.rp, 999, 'mihk', {}); }
      else G3.hurt(x, 99999, { stun: 1 });
      this.ls = null; this.spot = null;
    }
  },
  /* ---- 3: Where do you think you're going? ---- */
  startRun() {
    this.run = { t: 0, sp: 7, f: StandCtl.fwd().clone(), hitT: new Map(), gT: 0, sweep: 0, last: null };
    this.fov0 = R.camera.fov;
    Sfx.tone({ freq: 140, to: 700, type: 'sawtooth', gain: 0.05, dur: 1.7 });
    FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(this.run.f, 1.5), "WHERE DO YOU THINK YOU'RE GOING?", '#ffe7a8', 0.3, 1.3);
  },
  tickRun(dt) {
    const Rn = this.run; Rn.t += dt;
    if (Rn.sweep) {
      Rn.sweep += dt;
      if (Rn.sweep > 0.55) this.endRun(false);
      return;
    }
    const k = clamp((Rn.sp - 7) / 35, 0, 1);
    R.camera.fov = damp(R.camera.fov, this.fov0 + 16 * k, 6, dt); R.camera.updateProjectionMatrix();
    Rn.gT -= dt; if (Rn.gT <= 0 && Rn.sp > 14) { Rn.gT = 0.045; MIHX.ghost(Player.pos.clone(), Math.atan2(Rn.f.x, Rn.f.z), false); }
    if (Rn.sp > 10) MIHX.trailMe();
    if (Math.random() < dt * 10 * k) Sfx.noise({ type: 'bandpass', freq: 500 + 900 * k, q: 0.8, gain: 0.08 * k, dur: 0.15 });
    // whoever you run into is hit aside
    const now = Rn.t;
    for (const x of G3.all()) {
      if (x.dead) continue; const d = x.pos.clone().sub(Player.pos); if (Math.abs(d.y) > 1.8) continue; d.y = 0;
      if (d.length() > 1.6 || (Rn.hitT.get(x) || -9) > now - 0.7) continue;
      Rn.hitT.set(x, now);
      const r = SK.right(Rn.f), side = d.dot(r) >= 0 ? 1 : -1, v = r.multiplyScalar(side * 11).addScaledVector(Rn.f, 4); v.y = 4.5;
      G3.hurt(x, 25, { stun: 0.8 }); this.fling(x, v); Sfx.punch(x.pos);
    }
    // cars just break
    if (typeof Traffic !== 'undefined') for (const c of Traffic.cars) if (!c.wreck && c !== OpenWorld.car && xzDist(c.pos, Player.pos) < 2.5 && Math.abs(c.y - Player.pos.y) < 2.5) { c.explode(true); FX.text(V3(c.pos.x, c.y + 2, c.pos.z), 'BROKEN', '#ff6b5c', 0.4, 0.9); }
    if (Rn.t >= 10) this.sweep();
  },
  /* called right after your move: did you just run into a wall? */
  afterRun(mx, mz, dt) {
    const Rn = this.run; if (!Rn || Rn.sweep || Rn.t < 0.25 || Rn.sp < 12) return;
    const f = Rn.f, moved = mx * f.x + mz * f.z;
    if (moved > Rn.sp * dt * 0.35) return;
    const o = Player.pos.clone().add(V3(0, 1.0, 0)), t = G3.wall(o, f, 2.5);
    const n = Math.abs(f.x) > Math.abs(f.z) ? V3(-Math.sign(f.x), 0, 0) : V3(0, 0, -Math.sign(f.z));
    const p = o.clone().addScaledVector(f, Math.min(t, 1.2) - 0.02); p.y = Player.pos.y + 1.05;
    if (t < 2.5) MIHX.hole(p, n);
    FX.particles(p, 14, FX.geo.chunk, FX.mat('#9b968c'), 4, 0.6); Sfx.noise({ type: 'lowpass', freq: 400, gain: 0.55, dur: 0.3 }); Player.kick -= 0.03;
    // off the wall and away
    if (n.x) f.x = -f.x; else f.z = -f.z;
    Player.yaw = Math.atan2(-f.x, -f.z);
  },
  sweep() {
    const Rn = this.run; Rn.sweep = 0.0001;
    const P = Player.pos.clone();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, g = MIHX.ghost(P.clone().add(V3(Math.sin(a) * 1.1, 0, Math.cos(a) * 1.1)), a, true); g.userData.life = 0.7; }
    FX.ring(P.clone().add(V3(0, 0.6, 0)), '#ffe7a8', 3.5, 0.45); FX.ring(P.clone().add(V3(0, 1.1, 0)), '#cfd8ff', 3.2, 0.4);
    Sfx.noise({ type: 'bandpass', freq: 1800, sweep: -1400, q: 2, gain: 0.5, dur: 0.25 }); Sfx.whoosh();
    for (const x of G3.all()) {
      if (x.dead || x.pos.distanceTo(P) > 3.5) continue;
      const dir = V3(x.pos.x - P.x, 0, x.pos.z - P.z).normalize();
      // another game decides whether they die, so tell from their health now whether this hit kills them
      const dmg = 80 * Player.dmgMul, isP = G3.isP(x), h0 = x.hp;
      const lethal = (isP || x.remote) && h0 > 0 && h0 <= (isP ? Math.min(80, dmg * (typeof PVP_K !== 'undefined' ? PVP_K : 1)) : dmg);
      if (lethal && isP) { if (G3.held(x)) G3.release(x); Coop.hit(x.rp, 999, 'mihk', {}); }
      else G3.hurt(x, lethal ? 99999 : 80, { stun: 1.2, dir });
      if (x.dead || lethal) {
        const dd = [+dir.x.toFixed(2), +dir.z.toFixed(2)];
        if (isP) { if (Coop.live()) Coop.emit('fx', { k: 'mihx', who: x.peer, how: 'half', d: dd }); if (x.rp && x.rp.hum) MIHX.splitHalf(x.rp.hum, dir, 7000); }
        else if (x.hum) { MIHX.splitHalf(x.hum, dir); if (Coop.live() && x.id != null) Coop.emit('fx', { k: 'mihx', e: x.id, how: 'half', d: dd }); }
        FX.text(G3.chest(x).add(V3(0, 0.6, 0)), 'IN HALF', '#ff6b5c', 0.4, 1);
      } else { const v = dir.clone().multiplyScalar(9); v.y = 4; this.fling(x, v); }
    }
  },
  endRun(cancel, quiet) {
    const Rn = this.run; this.run = null;
    if (this.fov0) { R.camera.fov = this.fov0; R.camera.updateProjectionMatrix(); this.fov0 = 0; }
    StandCtl.cd.mhr = cancel ? 18 : 25;
    if (!quiet && cancel) FX.text(Player.pos.clone().add(V3(0, 2, 0)).addScaledVector(StandCtl.fwd(), 1.3), 'STOP', '#ffe7a8', 0.3, 0.6);
  },
  /* ---- 4: Universal Reset ---- */
  startUR() {
    if (!UR.start('me', 0)) { Sfx.deny(); return; }
    StandCtl.cd.mur = 300; this.act = 6; this.actT = 2.2;
    if (Coop.live()) Coop.emit('fx', { k: 'ur', s: 1 });
    FX.text(Player.pos.clone().add(V3(0, 2.4, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'UNIVERSAL RESET', '#e8e2ff', 0.46, 1.6);
    UI.toast('Time is speeding up. Stay alive for one minute.', 'gold', 3200);
  }
};
Object.assign(KITS, { mih: MIHK });

/* ---------------- wiring ---------------- */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'mih9') return MIHM.model(standId, skinId); return mk0(standId, skinId); };
  const pm0 = Phys.move;
  Phys.move = function (e, dt) {
    if (e === Player && UR.ph === 'collapse' && UR.pl && !Player.downed && !UR.killed) { UR.movePlayer(dt); return; }
    if (e === Player && MIHK.run) { const bx = e.pos.x, bz = e.pos.z, r = pm0.apply(this, arguments); MIHK.afterRun(e.pos.x - bx, e.pos.z - bz, dt); return r; }
    return pm0.apply(this, arguments);
  };
  // the world stands still while it falls in
  if (typeof Traffic !== 'undefined') { const tu0 = Traffic.update; Traffic.update = function () { if (UR.ph === 'collapse') return; return tu0.apply(this, arguments); }; }
  const sk0 = Realism.skyUpdate;
  Realism.skyUpdate = function (dt) {
    if (!UR.on) { if (UR.rings) for (const r of UR.rings) r.visible = false; return sk0.apply(this, arguments); }
    const s = this.s, dn = s.dayNight;
    this.hour = ((this.hour + UR.k * dt) % 24 + 24) % 24; s.dayNight = true;
    try { sk0.apply(this, arguments); } finally { s.dayNight = dn; }
    UR.skyAfter();
  };
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try { UR.tick(dt); MIHX.tick(dt); } catch (e) { console.warn('mih', e); }
    return r;
  };
  const pu0 = Player.update;
  Player.update = function (dt) {
    const fast = UR.on && UR.mine && UR.ph === 'run' && StandCtl.id === 'mih';
    const sm = this.speedMul; if (fast) this.speedMul = sm * 2.2;
    const r = pu0.apply(this, arguments);
    if (fast) this.speedMul = sm;
    return r;
  };
  // throws during your own Universal Reset fly much faster
  if (typeof Grab !== 'undefined' && Grab.launch) { const gl0 = Grab.launch; Grab.launch = function (H, p, v, w) { if (UR.on && UR.mine && UR.ph === 'run' && v && v.multiplyScalar) v.multiplyScalar(3.5); return gl0.apply(this, arguments); }; }
  const clr0 = SK.clear;
  SK.clear = function () { MIHK.reset(); return clr0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'mih') {
      const K = MIHK;
      if (K.run) s = K.run.sweep ? 'SWEEP' : 'WHERE DO YOU THINK YOU\'RE GOING? · 3 stops';
      else if (K.us) s = 'UNIMAGINABLE SPEED';
      else if (K.ls) s = "LET'S SPLIT";
      else if (UR.on && UR.mine) s = UR.ph === 'collapse' ? 'THE UNIVERSE IS RESETTING' : 'UNIVERSAL RESET · stay alive';
    }
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) {
      const S = StandCtl, d = S.def();
      if (d && d.kit === 'mih') { this.a0 = S.summoned ? (S.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  // for everyone else's screen: the time, and the afterimages when you run
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this);
    if (UR.on && UR.mine && UR.ph === 'run') X.ur = Math.round(UR.t * 10) / 10;
    if (MIHK.run && StandCtl.id === 'mih') X.mr = 1;
    return X;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const X = this.X || {};
    if (X.mr === 1 && this.root) {
      this._mhG = (this._mhG || 0) - dt;
      if (this._mhG <= 0) { this._mhG = 0.06; MIHX.ghost(this.root.position.clone(), this.root.rotation.y, false); }
      MIHX.trailAdd(this.root.position.clone().add(V3(0, 1.0, 0)));
    }
    // joined late, or missed the start: catch up with somebody's Universal Reset
    if (Number.isFinite(X.ur) && X.ur > 0 && X.ur < 60 && Game.mode === OpenWorld && Coop.live()) {
      if (!UR.on) UR.start(this.peer, X.ur);
      else if (UR.by === this.peer && UR.ph === 'run' && Math.abs(UR.t - X.ur) > 2.5) { UR.t = X.ur; }
    }
    return r;
  };
  // the banner when the universe takes you, and no hospital bill
  const big0 = OWHud.big;
  OWHud.big = function (kind, sub) {
    const r = big0.apply(this, arguments);
    if (kind === 'wasted' && UR.resetDeath) {
      const b = this.bigEl; b.className = 'big reset show';
      $('b', b).textContent = 'THE UNIVERSE... HAS RESET.'; $('small', b).textContent = 'Everything starts again';
    }
    if (!kind && UR.resetDeath) UR.resetDeath = false;
    return r;
  };
  /* i-frames against other players too: while your own move's animation plays, their grabs, holds,
     pins and knockbacks don't take you (a release still goes through). Every kit that has iframes() gets this. */
  SK.iframed = function () { const K = StandCtl.kit(); return !!(K && K.iframes && StandCtl.summoned && K.iframes()); };
  if (typeof PHold !== 'undefined') {
    const pho0 = PHold.on;
    PHold.on = function (m, d) {
      if (d && !d.rel && SK.iframed()) return;
      return pho0.apply(this, arguments);
    };
  }
  /* the owner of a person makes them kneel when a teammate's Let's Split lands */
  if (typeof SX !== 'undefined') {
    const sxa0 = SX.apply;
    SX.apply = function (e, op, g, by) {
      if (op === 'mihkn') { if (!e.dead && !e.remote) { const s = ES.get(e); ES.setPose(e, s, P_KNEEL, 3); e.stun = Math.max(e.stun || 0, 3.5); } return; }
      return sxa0.apply(this, arguments);
    };
  }
  if (typeof Coop !== 'undefined') {
    const ko0 = Coop.takeKO;
    Coop.takeKO = function () { if (UR.resetDeath) return { n: 'The universe' }; return ko0.apply(this, arguments); };
    const od0 = Coop.onDmg;
    Coop.onDmg = function (m) {
      const d = (m && m.data) || {};
      if (!m.sameTab && d.t === this.me() && this.live() && !OpenWorld.downing) {
        if (SK.iframed && SK.iframed()) return;   // i-frames: any kit's animated move
        if (d.k === 'mihk') {
          const rp = this.remotes.get(m.peer); if (!rp) return;
          if (Player.protT > 0 && Player.protT < 5) return;
          this.hitBy = { peer: m.peer, n: rp.n, t: performance.now() };
          Player.damage(Player.hp + (Player.armor || 0) + 500, rp.pos.clone());
          return;
        }
      }
      return od0.apply(this, arguments);
    };
    const ofx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'ur') {
        if (m.sameTab || !this.live() || Game.mode !== OpenWorld) return;
        if (d.s === 1) UR.start(m.peer, 0);
        else if (d.s === 0 && UR.by === m.peer) UR.decel();
        else if (d.s === 2 && UR.by === m.peer) UR.collapse();
        return;
      }
      if (d.k === 'mihx') {
        if (m.sameTab || !this.live()) return;
        if (d.e != null) {
          const e = Enemies.byId && Enemies.byId.get(d.e | 0); if (!e || !e.hum || e.pos.distanceTo(Player.pos) > 150) return;
          if (d.how === 'head') MIHX.splitHead(e.hum);
          else if (d.how === 'half') { const dv = Array.isArray(d.d) ? V3(+d.d[0] || 0, 0, +d.d[1] || 0) : V3(1, 0, 0); MIHX.splitHalf(e.hum, dv.lengthSq() > 0.01 ? dv.normalize() : V3(1, 0, 0)); }
          return;
        }
        if (d.who === this.me()) return;
        const rp = this.remotes.get(d.who); if (!rp || !rp.hum) return;
        if (d.how === 'head') MIHX.splitHead(rp.hum, 7000);
        else if (d.how === 'half') { const dv = Array.isArray(d.d) ? V3(+d.d[0] || 0, 0, +d.d[1] || 0) : V3(1, 0, 0); MIHX.splitHalf(rp.hum, dv.lengthSq() > 0.01 ? dv.normalize() : V3(1, 0, 0), 7000); }
        return;
      }
      return ofx0.apply(this, arguments);
    };
  }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { if (UR.ph === 'collapse') UR.restore(); UR.off(); MIHX.clear(); if (MIHK.run) MIHK.endRun(true, true); } catch (e) { } return owx0.apply(this, arguments); };
}
