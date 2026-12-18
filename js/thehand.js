'use strict';
/* =====================================================================
   thehand.js: The Hand, a Mythical Stand.
     White and blue, a white tube mask with yellow eyes, gold spikes on
     blue shoulders, $ and ¥ marks, a gold chain belt and round pads on
     its palms. Every swing of its right hand leaves a big blue trail.
     Anyone it kills is simply gone: no body. Objects it erases vanish.
     M1 punches
     1 Erasure: a long wind-up, then the right hand swipes. Up close it
       does heavy damage; further out (a whole group) the space between
       you is erased and they land right in front of you
     2 Erasure Combo: the left hand grabs, a kick sends them off, the
       right hand erases them back, three punches, they stagger off, get
       erased back again and take a heavy blow that sends them flying
     3 You IDIOT!: a slow punch. Hit it while it's coming and it catches
       your hand and slaps you away
     4 Oi, I had an idea: a very long cooldown. The right hand swipes and
       whatever it touches is erased outright
   ===================================================================== */
STANDS.hand = {
  name: 'The Hand', rarity: 'mythical', pal: ['#f2f4f8', '#2549c8', '#e8b93a'], feat: 'hand9', kit: 'hand', cry: 'THE HAND!', ability: 'Erasure', front: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13],
  desc: 'Click to punch. 1 Erasure: wind up and swipe. Up close it hits hard; further out the space between you is erased and a whole group lands in front of you. 2 Erasure Combo: grab, kick, erase them back, three punches, erase them back again, heavy blow. 3 You IDIOT!: a slow punch; hit it while it comes and it catches your hand and slaps you away. 4 Oi, I had an idea: a very long cooldown; anything the swipe touches is erased. Anyone The Hand kills is simply gone.'
};
if (!ARROW_POOL.includes('hand')) ARROW_POOL.push('hand');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.hand = '#4f8ff0';

/* ---------------- the blue swipe trail ---------------- */
class SwipeTrail {
  constructor(n = 26) {
    this.n = n; this.pts = []; this.life = 0.26; this.seen = performance.now(); SwipeTrail.all.add(this);
    const pos = new Float32Array(n * 2 * 3), col = new Float32Array(n * 2 * 4), idx = [];
    for (let k = 0; k < n - 1; k++) { const a = 2 * k; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    this.layers = [];
    for (const [a0, a1, core] of [[0, 1, false], [0.5, 0.96, true]]) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos.slice(), 3)); g.setAttribute('color', new THREE.BufferAttribute(col.slice(), 4)); g.setIndex(idx);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: core ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false }));
      m.frustumCulled = false; m.renderOrder = 6; R.scene.add(m);
      this.layers.push({ m, g, a0, a1, core });
    }
  }
  push(outer, inner) { this.pts.unshift({ o: outer.clone(), i: inner.clone(), a: 0 }); if (this.pts.length > this.n) this.pts.pop(); }
  update(dt) {
    this.seen = performance.now(); for (const p of this.pts) p.a += dt;
    while (this.pts.length && this.pts[this.pts.length - 1].a > this.life) this.pts.pop();
    const L = this.pts.length;
    for (const Ly of this.layers) {
      const P = Ly.g.attributes.position.array, C = Ly.g.attributes.color.array;
      for (let k = 0; k < L; k++) {
        const p = this.pts[k], fade = Math.max(0, 1 - p.a / this.life) * Math.pow(1 - k / Math.max(L, 2), 0.6);
        const o = p.i.clone().lerp(p.o, Ly.a1), i = p.i.clone().lerp(p.o, Ly.a0);
        P.set([o.x, o.y, o.z, i.x, i.y, i.z], k * 6);
        if (Ly.core) C.set([0.8, 0.97, 1, fade * 0.9, 0.45, 0.85, 1, fade * 0.7], k * 8);
        else C.set([0.1, 0.62, 1, fade * 0.9, 0.04, 0.28, 0.92, fade * 0.6], k * 8);
      }
      Ly.g.attributes.position.needsUpdate = true; Ly.g.attributes.color.needsUpdate = true;
      Ly.g.setDrawRange(0, Math.max(0, L - 1) * 6);
      Ly.m.visible = L > 1;
    }
  }
  dispose() { SwipeTrail.all.delete(this); for (const Ly of this.layers) { R.scene.remove(Ly.m); Ly.g.dispose(); Ly.m.material.dispose(); } }
  /* a trail whose Stand stopped posing (put away, out of range) still fades out */
  static tick(dt) { const now = performance.now(); for (const T of SwipeTrail.all) if (now - T.seen > 50 && T.pts.length) T.update(dt); }
}
SwipeTrail.all = new Set();

/* ---------------- the model ---------------- */
const THM = {
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.42, metalness: 0.06 }, o || {}));
    return {
      M, white: std(pal[0], { roughness: 0.4 }), whiteD: std(SF.mix(pal[0], pal[1], 0.18), { roughness: 0.45 }),
      blue: std(pal[1], { roughness: 0.4, emissive: pal[1], emissiveIntensity: 0.12 }), blueD: std(SF.mix(pal[1], '#000000', 0.35), { roughness: 0.5 }),
      gold: std(pal[2], { metalness: 0.75, roughness: 0.28, emissive: pal[2], emissiveIntensity: 0.12 }),
      pad: std('#dfe8f6', { roughness: 0.75 }), towel: std('#f6f8fc', { roughness: 0.9 }), slot: std('#0c1020', { roughness: 0.6 }), cyan: std('#8fdcf4', { roughness: 0.4, emissive: '#3aa8d0', emissiveIntensity: 0.25 }), eye: new THREE.MeshStandardMaterial({ color: '#ffe14a', emissive: '#ffcf1f', emissiveIntensity: 1.4 })
    };
  },
  sign(ch, col) {
    const t = Tex.make(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = "bold 54px 'Dela Gothic One', Arial, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#123a80'; g.strokeText(ch, 32, 35); g.fillStyle = col; g.fillText(ch, 32, 35); }, { repeat: false });
    return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false });
  },
  /* under the helmet: white cheeks, a hard line either side of the nose, full pale lips */
  face(g, skin) {
    const W = 512, H = 256, cx = 128, my = 166;
    g.clearRect(0, 0, W, H); g.fillStyle = skin; g.fillRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, 110, 0, 215); gr.addColorStop(0, 'rgba(70,90,150,0.35)'); gr.addColorStop(0.35, 'rgba(120,140,190,0.08)'); gr.addColorStop(1, 'rgba(90,110,160,0.3)'); g.fillStyle = gr; g.fillRect(0, 100, W, 130);
    g.lineCap = 'round'; g.strokeStyle = '#33406a'; g.lineWidth = 2.2;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 13, 128); g.quadraticCurveTo(cx + s * 22, 146, cx + s * 30, my + 4); g.stroke(); g.beginPath(); g.moveTo(cx + s * 4, 142); g.quadraticCurveTo(cx + s * 8, 147, cx + s * 11, 141); g.stroke(); }
    g.fillStyle = '#d9deea'; g.beginPath(); g.moveTo(cx - 22, my); g.quadraticCurveTo(cx - 8, my - 9, cx, my - 5); g.quadraticCurveTo(cx + 8, my - 9, cx + 22, my); g.quadraticCurveTo(cx, my + 14, cx - 22, my); g.fill();
    g.strokeStyle = '#2b3558'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(cx - 22, my); g.quadraticCurveTo(cx, my + 2, cx + 22, my); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - 11, my + 14); g.quadraticCurveTo(cx, my + 18, cx + 11, my + 14); g.stroke();
  },
  /* The Hand: white and blue armour. A tall white helmet like a pair of blinders, open down the front over a dark
     face with two lamp eyes and white lips; big blue shoulders studded with gold spikes; a white towel round the neck
     with a $ on one end and a ¥ on the other; a segmented gold belt slung low; blue legs striped in pale cyan. The right
     hand is the one that matters: a web of lines across the palm round two raised pads. */
  web(col) {
    if (this._web) return this._web;
    const t = Tex.make(128, 128, (g, w) => {
      const c = w / 2; g.fillStyle = '#eef4fb'; g.fillRect(0, 0, w, w); g.strokeStyle = col; g.lineWidth = 2.6;
      for (const r of [14, 28, 42, 56]) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU, x = c + Math.cos(a) * r, y = c + Math.sin(a) * r; if (i) { const b = (i - 0.5) / 8 * TAU; g.quadraticCurveTo(c + Math.cos(b) * r * 0.82, c + Math.sin(b) * r * 0.82, x, y); } else g.moveTo(x, y); } g.stroke(); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * 64, c + Math.sin(a) * 64); g.stroke(); }
    }, { repeat: false });
    return (this._web = t);
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId), wc = X.M.pal[0];
    const hum = new Humanoid({
      skin: wc, skinMat: X.white, shirtMat: X.blue, pantsMat: X.blue, shoeMat: X.white, gloveMat: X.white, body: 'm', muscle: true,
      height: 1.1, bulk: 1.24, chestW: 1.14, arm: 1.32, leg: 1.08, sleeves: 'long', hair: 'Bald', hiFace: true,
      face: { skin: wc, eyes: 'Fierce', eyeColor: '#ffd21f', mouth: 'Neutral', hairColor: '#2f6fd6', browColor: '#2f6fd6', glow: true },
      headMat: tex => new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.12, roughness: 0.4 })
    });
    const J = hum.j, d = hum.dim, r = hum.headR, A = hum.accGroup, sp = J.spine, W = d.tw, E = Buff.E;
    { const ft = hum.faceTex, fg = (ft.canvas || ft.image).getContext('2d'), k = ft.faceScale || 1; fg.setTransform(k, 0, 0, k, 0, 0); THM.face(fg, wc); fg.setTransform(1, 0, 0, 1, 0, 0); ft.needsUpdate = true; }
    Buff.noEars(hum);
    const { fz } = Buff.body(hum, { mat: X.blue, arms: X.blue, legs: X.blue, line: X.blueD, waist: 0.64, chest: 1.05 });
    const ring = (par, mat, R0, tube, x, y, z) => { const t = mesh(new THREE.TorusGeometry(R0, tube, 8, 30), mat, par, x, y, z); t.rotation.x = Math.PI / 2; return t; };
    const on = (x, py) => { const y = hum.spineY(py); return V3(x, y, fz(x, y)); };
    /* ---- the helmet: two tall side walls, a flat lid, a dark slot between them ---- */
    {
      const g = grp(A, 0, 0.12 * r, 0);
      mesh(new THREE.CylinderGeometry(1.0 * r, 1.02 * r, 1.5 * r, 30, 1, false, Math.PI * 0.2, Math.PI * 1.6), X.white, g, 0, 0.35 * r, -0.04 * r);
      mesh(new THREE.CylinderGeometry(0.97 * r, 1.0 * r, 0.1 * r, 30), X.white, g, 0, 1.12 * r, -0.04 * r);
      ring(g, X.whiteD, 1.0 * r, 0.035 * r, 0, 1.08 * r, -0.04 * r);
      for (const s of [1, -1]) {
        const w = mesh(roundedBox(0.2 * r, 1.72 * r, 0.95 * r, 0.06 * r), X.white, g, s * 0.66 * r, 0.26 * r, 0.62 * r); w.rotation.y = s * 0.1;
        Buff.seam(g, X.whiteD, [V3(s * 0.77 * r, 1.05 * r, 0.75 * r), V3(s * 0.79 * r, 0.3 * r, 0.8 * r), V3(s * 0.77 * r, -0.52 * r, 0.75 * r)], 0.014 * r, 6);
        for (const x of [0.24, 0.44]) mesh(new THREE.BoxGeometry(0.05 * r, 0.5 * r, 0.05 * r), X.white, g, s * x * r, 0.83 * r, 0.98 * r);
        // cheek plates that close the jaw
        const ck = mesh(roundedBox(0.34 * r, 0.42 * r, 0.16 * r, 0.05 * r), X.white, g, s * 0.5 * r, -0.62 * r, 0.82 * r); ck.rotation.set(0.12, s * 0.5, s * 0.22);
        // the lamps
        const l = mesh(new THREE.SphereGeometry(0.17 * r, 18, 12), X.eye, g, s * 0.27 * r, 0.06 * r, 0.9 * r); l.scale.set(1, 0.66, 0.5); l.rotation.z = s * 0.24;
        ring(g, X.blueD, 0.18 * r, 0.028 * r, s * 0.27 * r, 0.06 * r, 0.93 * r).rotation.set(0, 0, s * 0.24);
      }
      mesh(new THREE.BoxGeometry(1.2 * r, 0.2 * r, 0.16 * r), X.white, g, 0, 1.05 * r, 0.93 * r);
      mesh(new THREE.BoxGeometry(1.16 * r, 1.05 * r, 0.1 * r), X.slot, g, 0, 0.42 * r, 0.84 * r);
      Buff.plate(g, X.white, [[-0.08 * r, 0.34 * r], [0.08 * r, 0.34 * r], [0.13 * r, -0.2 * r], [0, -0.3 * r], [-0.13 * r, -0.2 * r]], 0.08 * r, 0, 0, 0.97 * r);
    }
    /* ---- chest: a white panel down the front between blue sides, and the towel ---- */
    { const n = 10; for (let i = 0; i < n; i++) { const a = on(0, 0.08 + i * 0.075), b = on(0, 0.08 + (i + 1) * 0.075), w = W * lerp(0.36, 0.5, i / n), m = mesh(new THREE.BoxGeometry(w, a.distanceTo(b) * 1.08, 0.012), X.white, sp, 0, (a.y + b.y) / 2, (a.z + b.z) / 2 + 0.004); m.rotation.x = Math.atan2(b.z - a.z, b.y - a.y); } }
    const dol = THM.sign('$', '#e8b93a'), yen = THM.sign('¥', '#e8b93a'), pl = new THREE.PlaneGeometry(0.1, 0.1);
    for (const s of [1, -1]) {
      const pts = [V3(s * 0.2 * W, hum.spineY(1.0), -hum.surfZ(0.97, 0.2 * W) * 0.75 - 0.02), V3(s * 0.46 * W, hum.spineY(1.045), -0.01), on(s * 0.48 * W, 0.93).add(V3(0, 0, 0.034)), on(s * 0.43 * W, 0.78).add(V3(0, 0, 0.024)), on(s * 0.4 * W, 0.6).add(V3(0, 0, 0.03)), on(s * 0.4 * W, 0.47).add(V3(0, 0, 0.034))];
      Buff.tread(sp, X.towel, pts, 20, 0.115, 0.018, p => V3(p.x * 0.3, Math.max(0, p.y - 0.8 * d.L) * 2, p.z), 0.4);
      const e = on(s * 0.4 * W, 0.45); for (const y of [0.0, 0.016]) mesh(new THREE.BoxGeometry(0.117, 0.005, 0.02), X.blue, sp, e.x, e.y + 0.012 + y, e.z + 0.035);
      const q = on(s * 0.41 * W, 0.6), sg = mesh(pl, s > 0 ? dol : yen, sp, q.x, q.y, q.z + 0.047); sg.renderOrder = 2;
    }
    /* ---- the gold belt, slung low in segments ---- */
    const hp = J.hips, pw = d.pw, pd = d.pd;
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, m = mesh(roundedBox(0.056, 0.04, 0.026, 0.012), X.gold, hp, Math.sin(a) * pw * 0.6, 0.05 - 0.035 * (Math.cos(a) + 1) / 2, Math.cos(a) * pd * 0.68); m.rotation.y = a; }
    Buff.plate(hp, X.white, [[-0.075, 0.03], [0.075, 0.03], [0.03, -0.17], [-0.03, -0.17]], 0.03, 0, 0, pd * 0.62);
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', sh = J['sh' + k], el = J['el' + k], hand = J['hand' + k], ur = d.ur, ua = d.ua, fr = d.fr, fa = d.fa;
      // blue shoulders with gold spikes standing all over them
      E(sh, X.blue, s * ur * 0.3, ur * 0.35, 0, ur * 2.05, ur * 1.6, ur * 1.95);
      { const g = grp(sh, s * ur * 0.3, ur * 0.3, 0), t = ring(g, X.blueD, 1, 0.05, 0, -ur * 0.5, 0); t.scale.set(ur * 1.96, ur * 1.86, ur * 1.5); }
      for (const [a, b] of [[0.0, 0.35], [0.95, 0.75], [-0.95, 0.75], [0.5, 1.15], [-0.5, 1.15], [0, 0.95]]) { const n = V3(s * Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)), c = mesh(new THREE.ConeGeometry(0.018, 0.085, 10), X.gold, sh, s * ur * 0.3 + n.x * ur * 2.2, ur * 0.35 + n.y * ur * 1.78, n.z * ur * 2.1); c.quaternion.setFromUnitVectors(V3(0, 1, 0), n); }
      // a white stripe round the outside of the arm, white bands at the elbow, a gold cuff
      for (const [y, R0] of [[0.82, ur * 1.1], [0.92, ur * 1.06]]) ring(sh, X.white, R0, 0.011, 0, -ua * y, 0);
      for (let i = 0; i < 6; i++) { const y = -fa * (0.12 + i * 0.115), m = mesh(new THREE.BoxGeometry(0.02, fa * 0.12, fr * 1.2), X.white, el, s * (fr * (1.5 - i * 0.07)), y, 0); m.rotation.z = -s * 0.1; }
      { const c = grp(el, 0, -fa * 0.9, 0); mesh(new THREE.CylinderGeometry(fr * 1.34, fr * 1.28, 0.05, 22), X.gold, c); for (const y of [-0.026, 0.026]) ring(c, X.blue, fr * 1.33, 0.007, 0, y, 0); }
      // the palms. On the right hand two webbed pads stand out of it: this is what erases
      if (s === -1) {
        const wm = new THREE.MeshStandardMaterial({ map: THM.web('#4aa9d8'), roughness: 0.5 });
        for (const [y, R0] of [[-0.03, 0.03], [-0.078, 0.036]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(R0, 22, 12, 0, TAU, 0, Math.PI / 2), wm); p.scale.set(1.15, 0.6, 1); p.position.set(0.018, y, 0); p.rotation.z = -Math.PI / 2; { const uv = p.geometry.attributes.uv, ps = p.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + ps.getX(i) / R0 / 2, 0.5 + ps.getZ(i) / R0 / 2); } hand.add(p); }
      }
      // legs: pale stripes down blue armour, white knees and boots
      const hip = J['hip' + k], kn = J['knee' + k], ft = J['foot' + k], th = d.thigh, shn = d.shin, sr = d.sr, tr = d.tr;
      E(hip, X.white, -s * tr * 0.5, -th * 0.42, tr * 0.06, tr * 0.72, th * 0.42, tr * 0.86);
      for (const [x, z] of [[0.55, 1.02], [1.12, 0.4]]) Buff.seam(hip, X.cyan, [V3(s * tr * x, -th * 0.12, tr * z), V3(s * tr * (x + 0.06), -th * 0.45, tr * (z + 0.06)), V3(s * tr * x * 0.8, -th * 0.86, tr * z * 0.9)], 0.0075);
      E(kn, X.white, 0, 0.005, sr * 0.8, sr * 0.8, sr * 1.05, sr * 0.6);
      Buff.seam(kn, X.cyan, [V3(s * sr * 0.5, -shn * 0.12, sr * 0.98), V3(s * sr * 0.55, -shn * 0.35, sr * 0.95), V3(s * sr * 0.4, -shn * 0.6, sr * 0.95)], 0.0065);
      mesh(new THREE.CylinderGeometry(sr * 1.24, sr * 1.08, shn * 0.4, 20), X.white, kn, 0, -shn * 0.78, 0); ring(kn, X.gold, sr * 1.26, 0.01, 0, -shn * 0.58, 0);
      mesh(new THREE.BoxGeometry(0.104, 0.014, 0.255), X.blue, ft, 0, -0.07, 0.05);
    }
    Buff.still(hum.root); weldStand(hum.root);
    return { root: hum.root, hum, j: J, M: X.M, kit: 'hand', kind: 'thehand', side: 1, idle(t, dt) { THM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 idle · 1 punch · 2 wind-up · 3 swipe · 4 left grab · 5 kick · 7 rush punch · 8 heavy blow · 9 slow punch · 10 catch · 11 slap · 12 the big wind-up · 13 the big swipe */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    const s = m.side || 1, mir = P => Pose3.mir(P, s);
    const legs = { hipL: [-0.25, 0, 0.06], kneeL: [0.42], hipR: [-0.05, 0, -0.06], kneeR: [0.25] };
    let P, rate = 16;
    switch (act) {
      case 1: case 7: P = mir({ spine: [0.16, -0.34, 0], head: [-0.05, 0.25, 0], shR: [-1.62, 0, 0.12], elR: [-0.05], shL: [-0.75, 0, -0.3], elL: [-1.6], hipL: [-0.42], kneeL: [0.5], hipR: [0.15], kneeR: [0.25] }); rate = act === 7 ? 34 : 24; break;
      case 2: P = Object.assign({ spine: [-0.05, 0.42, 0.05], head: [0.05, -0.3, 0], shR: [-2.55, 0, -0.75], elR: [-0.55], handR: [0.3, 0, 0], shL: [-0.9, 0, 0.35], elL: [-1.2] }, legs); rate = 6; break;
      case 3: P = { spine: [0.32, -0.5, 0], head: [-0.1, 0.35, 0], shR: [-0.9, 0, 1.05], elR: [-0.12], handR: [-0.2, 0, 0], shL: [-0.3, 0, -0.4], elL: [-0.8], hipL: [-0.55], kneeL: [0.6], hipR: [0.2], kneeR: [0.3] }; rate = 30; break;
      case 4: P = Object.assign({ spine: [0.25, 0.2, 0], shL: [-1.55, 0, -0.05], elL: [-0.25], handL: [0.4, 0, 0], shR: [-0.6, 0, -0.4], elR: [-1.4] }, legs); rate = 24; break;
      case 5: P = { spine: [-0.32, 0, 0], head: [0.15, 0, 0], hipR: [-1.7, 0, -0.05], kneeR: [0.08], hipL: [0.1], kneeL: [0.2], shL: [-0.5, 0, 0.7], elL: [-0.6], shR: [-0.4, 0, -0.8], elR: [-0.6] }; rate = 26; break;
      case 8: P = { spine: [0.38, -0.55, 0], head: [-0.15, 0.4, 0], shR: [-1.68, 0, 0.08], elR: [0], handR: [0.2, 0, 0], shL: [-0.2, 0, -0.5], elL: [-1.2], hipL: [-0.9], kneeL: [0.9], hipR: [0.35], kneeR: [0.2] }; rate = 28; break;
      case 9: P = Object.assign({ spine: [0.08, 0.3, 0], head: [0, -0.2, 0], shL: [-1.55, 0, 0.0], elL: [-0.08], shR: [-0.7, 0, -0.35], elR: [-1.3] }, legs); rate = 3.2; break;
      case 10: P = Object.assign({ spine: [0.18, 0.25, 0], shL: [-1.5, 0, 0.05], elL: [-0.35], handL: [0.6, 0, 0], shR: [-1.5, 0, -1.25], elR: [-0.4] }, legs); rate = 22; break;
      case 11: P = Object.assign({ spine: [0.2, -0.55, 0], head: [0, 0.3, 0], shL: [-1.45, 0, 0.05], elL: [-0.35], shR: [-1.35, 0, 1.15], elR: [-0.2], handR: [0, 0.6, 0] }, legs); rate = 32; break;
      case 12: P = Object.assign({ spine: [-0.22, 0.25, 0], head: [-0.25, -0.15, 0], shR: [-3.05, 0, -0.25], elR: [-0.08], handR: [0.2, 0, 0], shL: [-0.4, 0, 1.0], elL: [-0.3] }, legs); rate = 4; break;
      case 13: P = { spine: [0.45, -0.6, 0], head: [-0.15, 0.4, 0], shR: [-0.75, 0, 1.15], elR: [-0.08], shL: [-0.2, 0, -0.6], elL: [-0.6], hipL: [-0.95], kneeL: [1.0], hipR: [0.35], kneeR: [0.2] }; rate = 34; break;
      default: P = Object.assign({ spine: [0.04, 0, 0], head: [0.05, 0, 0], shL: [-0.35, 0, 0.4], elL: [-0.9, -0.2, 0], shR: [-0.6, 0, -0.38], elR: [-1.25, 0.3, 0], handR: [0.5, 0, 0] }, legs);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
    // the right hand's trail: every swipe and every right-hand blow
    const right = act === 3 || act === 8 || act === 11 || act === 13 || ((act === 1 || act === 7) && s > 0);
    const T = m._trail || (right && m.root.visible ? (m._trail = new SwipeTrail(44)) : null);
    if (T && right && m.root.visible) {
      const hd = m.j.handR.getWorldPosition(V3()), el = m.j.elR.getWorldPosition(V3()), sh = m.j.shR.getWorldPosition(V3());
      const sw = act === 3 || act === 13, dir = hd.clone().sub(sh).normalize();
      const out = hd.clone().addScaledVector(dir, act === 13 ? 1.9 : sw ? 1.2 : 0.32), inn = sw ? hd.clone().addScaledVector(dir, -0.05) : el.lerp(hd, 0.5);
      T.life = sw ? 0.36 : 0.2;
      // fill in between frames so a fast swing still draws a smooth crescent
      const p0 = T.pts[0];
      if (p0 && p0.a < 0.05) { const gap = p0.o.distanceTo(out), n = Math.min(4, Math.floor(gap / 0.18)); for (let k = 1; k <= n; k++) { const u = k / (n + 1); T.push(p0.o.clone().lerp(out, u), p0.i.clone().lerp(inn, u)); } }
      T.push(out, inn);
    }
    if (T) T.update(dt);
    // a blue glow in the right palm while it winds up
    if (!m._glow) { m._glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex(), color: '#6fd8ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m._glow.scale.setScalar(0.01); m.j.handR.add(m._glow); m._glow.position.set(0, -0.06, 0.04); }
    const gw = act === 2 || act === 12 ? 0.35 + Math.sin(t * 30) * 0.05 + (act === 12 ? 0.25 : 0) : 0;
    m._glow.scale.setScalar(damp(m._glow.scale.x, gw + 0.001, 10, dt));
  }
};


/* the swipe as you see it: a big blue crescent sweeping across your view */
const HandSlash = {
  _tex: null,
  tex() {
    if (this._tex) return this._tex;
    return (this._tex = Tex.make(512, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const c = w / 2, R0 = w * 0.46, A0 = -Math.PI * 0.95, A1 = -Math.PI * 0.05, N = 90;
      // a crescent: thick in the middle of the arc, thin at the tips; a bright edge on the outside
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1), a = A0 + (A1 - A0) * u, th = Math.sin(u * Math.PI) * w * 0.12 + 2;
        const head = Math.pow(u, 0.7);
        for (const [k, col, al] of [[1, '40,120,255', 0.5], [0.55, '90,200,255', 0.75], [0.18, '225,250,255', 0.95]]) {
          g.strokeStyle = `rgba(${col},${(al * head).toFixed(3)})`; g.lineWidth = th * k;
          g.beginPath(); g.arc(c, c, R0 - th * (1 - k) * 0.5, a, a + (A1 - A0) / N * 1.6); g.stroke();
        }
      }
    }, { repeat: false }));
  },
  play(big) {
    if (!R.vmCam) return;
    // one mesh, reused: its texture and material stay put between swings
    const m = this.m || (this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.tex(), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0 })));
    m.renderOrder = 50; m.position.set(0.04, -0.16, -0.9);
    const S = big ? 1.45 : 1.05, life = big ? 0.42 : 0.32;
    // still showing the last one: start it over rather than adding the same mesh twice
    if (this.e && FX.vmList.includes(this.e)) { this.e.t = 0; this.e.life = life; this.e.S = S; return; }
    const e = FX.add(m, life, (e) => {
      const k = e.t / e.life, sw = smooth(Math.min(1, k * 2.6));
      e.obj.rotation.z = 0.9 - sw * 1.5;
      e.obj.scale.setScalar(e.S * (0.85 + sw * 0.2));
      e.obj.material.opacity = Math.min(1, k * 10) * (1 - smooth(clamp((k - 0.35) / 0.65, 0, 1)));
    }, true);
    e.keepGeo = true; e.S = S; this.e = e;
  }
};
/* ---------------- the kit ---------------- */
const HDK = {
  act: 0, actT: 0, side: 1, mv: null, chain: 0, chainT: 9,
  keys: [['M1', 'Punch'], ['1', 'Erasure'], ['2', 'Erasure Combo'], ['3', 'You IDIOT!'], ['4', 'Oi, I had an idea'], ['R', 'Return']],
  ckeys: [],
  reset() { if (this.mv && this.mv.x) G3.release(this.mv.x); this.mv = null; this.act = 0; this.actT = 0; this.dim(0); },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const k = this.mv && this.mv.k;
    return [
      ['M1', 'Punch', cd.hdm, 0.42],
      ['1', k === 'erase' ? 'Erasure · winding up' : 'Erasure', cd.hde, 9],
      ['2', 'Erasure Combo', cd.hdc, 12],
      ['3', k === 'idiot' ? 'You IDIOT! · hit me' : 'You IDIOT!', cd.hdi, 8],
      ['4', k === 'oi' ? 'Oi, I had an idea...' : 'Oi, I had an idea', cd.hdo, 90]];
  },
  busy() { return !!this.mv; },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.hdm || 0) <= 0 && !this.busy()) this.punch();
    if (Input.pressed('Ability1')) { if (!this.busy() && (cd.hde || 0) <= 0) this.start('erase', 9, 'hde'); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.hdc || 0) <= 0) this.startCombo(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (!this.busy() && (cd.hdi || 0) <= 0) this.start('idiot', 8, 'hdi'); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && (cd.hdo || 0) <= 0) this.start('oi', 90, 'hdo'); else Sfx.deny(); }
  },
  start(k, cdv, key) {
    StandCtl.cd[key] = cdv; this.mv = { k, t: 0, done: false }; StandCtl.noise();
    if (k === 'erase') { Sfx.tone({ freq: 140, to: 520, type: 'sawtooth', gain: 0.05, dur: 0.65 }); Sfx.noise({ type: 'bandpass', freq: 300, sweep: 2200, q: 3, gain: 0.12, dur: 0.65 }); }
    if (k === 'idiot') FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(StandCtl.fwd(), 1.4), 'COME ON THEN', '#9cc8ff', 0.28, 0.9);
    if (k === 'oi') {
      FX.text(Player.pos.clone().add(V3(0, 2.3, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'OI, I HAD AN IDEA', '#9cc8ff', 0.42, 1.6);
      Sfx.tone({ freq: 60, to: 240, type: 'sawtooth', gain: 0.08, dur: 1.4 }); Sfx.tone({ freq: 120, to: 480, type: 'triangle', gain: 0.05, dur: 1.4 });
    }
  },
  tick(dt) {
    if (this.chainT < 9) this.chainT += dt;
    const M = this.mv;
    if (M) {
      M.t += dt;
      if (M.k === 'erase') this.tickErase(M, dt);
      else if (M.k === 'combo') this.tickCombo(M, dt);
      else if (M.k === 'idiot') this.tickIdiot(M, dt);
      else if (M.k === 'oi') this.tickOi(M, dt);
    }
    StandCtl.act = M ? M.act || 0 : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (!StandCtl.summoned && this.mv) this.reset();
    if (this._dim > 0 && !(this.mv && this.mv.k === 'oi')) this.dim(Math.max(0, this._dim - dt * 2));
  },
  casing() { },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), act = S.act;
    if (standFrontAct('hand', act)) {
      const FS = standFrontSpot(Player.pos, f);
      m.root.position.lerp(FS.p, 1 - Math.exp(-24 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
      return;
    }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; THM.pose(m, act, t, dt); },
  punch() {
    if (this.chainT > 0.7) this.chain = 0;
    this.chain = (this.chain + 1) % 3; this.chainT = 0;
    const fin = this.chain === 0;
    StandCtl.cd.hdm = fin ? 0.6 : 0.36; this.act = 1; this.actT = 0.24; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 680, sweep: 240, q: 1, gain: 0.3, dur: 0.12 });
    const f = StandCtl.fwd(), hits = G3.cone(3.3, 0.55);
    for (const x of hits.slice(0, 3)) { G3.hurt(x, fin ? 30 : 22, { stun: 0.35, dir: f, force: fin ? 7 : 4, erase: true }); Sfx.punch(x.pos); FX.particles(G3.chest(x), 5, FX.geo.spark, FX.mat('#9cdcff', true), 3, 0.2, 4); }
    if (hits.length) Player.kick -= 0.016;
    StandCtl.noise();
  },
  dim(k) {
    this._dim = k;
    const el = this._dimEl || (this._dimEl = (() => { const d = h('div', { class: 'hand-dim' }); document.body.append(d); return d; })());
    el.style.opacity = k.toFixed(3); el.hidden = k <= 0.001;
  },
  /* ---- 1 · 4: the swipe ---- */
  tickErase(M) {
    M.act = M.t < 0.65 ? 2 : 3;
    if (M.t < 0.65 && Math.random() < 0.5) this.palmSpark();
    if (M.t >= 0.65 && !M.done) { M.done = true; this.swipe(false); }
    if (M.t > 1.0) this.mv = null;
  },
  tickOi(M, dt) {
    M.act = M.t < 1.25 ? 12 : 13;
    if (M.t < 1.25) { this.dim(Math.min(0.55, M.t * 0.6)); if (Math.random() < 0.8) this.palmSpark(); OpenWorld.shake && Game.mode === OpenWorld && OpenWorld.shake(0.05); }
    if (M.t >= 1.25 && !M.done) { M.done = true; this.swipe(true); }
    if (M.t > 1.8) { this.mv = null; }
  },
  palmSpark() {
    const m = StandCtl.model; if (!m || !m.j) return;
    const p = m.j.handR.getWorldPosition(V3()).add(V3(rand(-0.15, 0.15), rand(-0.15, 0.15), rand(-0.15, 0.15)));
    FX.particles(p, 1, FX.geo.spark, FX.mat('#8fe3ff', true), 0.6, 0.25, 0);
  },
  swipe(oi) {
    const f = StandCtl.fwd(), P = Player.pos;
    Sfx.noise({ type: 'bandpass', freq: 3200, sweep: -2900, q: 1.4, gain: oi ? 0.5 : 0.38, dur: oi ? 0.4 : 0.26 });
    if (StandCtl.id === 'hand') HandSlash.play(oi);
    Sfx.tone({ freq: oi ? 900 : 1300, to: 120, type: 'sine', gain: 0.1, dur: 0.25 });
    if (Game.mode === OpenWorld && OpenWorld.shake) OpenWorld.shake(oi ? 0.5 : 0.25);
    const near = G3.cone(oi ? 7.5 : 3.4, oi ? 0.3 : 0.5);
    let n = 0;
    for (const x of near) {
      if (oi) { G3.hurt(x, 999, { erase: true }); if (!G3.isP(x) && !x.dead) { Combat.damageEnemy(x, 99999, { byMe: true }); Erase.npc(x); } n++; }
      else { G3.hurt(x, 70, { stun: 0.6, dir: f, force: 7, erase: true }); n++; }
    }
    if (!oi) {
      // further out: the space in between is gone and they're right here
      const mid = G3.cone(17, 0.8).filter(x => !near.includes(x) && x.pos.distanceTo(P) > 3.4).slice(0, 6), offs = [0, -0.8, 0.8, -1.6, 1.6, 0];
      mid.forEach((x, i) => {
        const from = G3.chest(x), p = G3.front(i === 5 ? 3.2 : 2.3, offs[i]);
        Erase.fx(from, 0.9); this.gap(from, p.clone().add(V3(0, 1.1, 0)));
        G3.put(x, p, G3.faceMe(p)); G3.hurt(x, 8, { stun: 0.9, erase: true }); G3.stun(x, 0.9);
        n++;
      });
    }
    n += this.eraseThings(oi ? 7.5 : 3.6, oi ? 0.3 : 0.5);
    if (n) FX.text(P.clone().add(V3(0, 2, 0)).addScaledVector(f, 2), oi ? 'ERASED' : 'GAH!', '#9cdcff', oi ? 0.5 : 0.32, 0.9);
    StandCtl.noise();
  },
  /* a thin bright line where the space used to be, snapping shut */
  gap(a, b) {
    Perf.init();
    const L = a.distanceTo(b), m = new THREE.Mesh(Perf.unit.tube, new THREE.MeshBasicMaterial({ color: '#9ff0ff', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize());
    const e = FX.add(m, 0.28, (e) => { const k = e.t / e.life; e.obj.scale.set(0.05 * (1 - k), L * (1 - k * 0.95), 0.05 * (1 - k)); e.obj.material.opacity = 0.8 * (1 - k); });
    e.own = true;
  },
  /* loose things, props and cars the swipe touches are gone */
  eraseThings(range, dot) {
    if (Game.mode !== OpenWorld || !OpenWorld.W) return 0;
    const f = StandCtl.fwd(), P = Player.pos, inCone = (x, z, pad = 0) => { const dx = x - P.x, dz = z - P.z, L = Math.hypot(dx, dz); return L < range + pad && (L < 1 || (dx * f.x + dz * f.z) / L > dot); };
    let n = 0;
    if (typeof Loose !== 'undefined') for (const it of Loose.near(P.x, P.z, range)) {
      if (!it.alive || it.y > P.y + 2.4 || it.y < P.y - 1 || !inCone(it.x, it.z)) continue;
      if (typeof Grab !== 'undefined' && Grab.held === it) continue;
      if (n < 30) Erase.fx(V3(it.x, it.y + 0.15, it.z), 0.3); Loose.hide(it); n++;
    }
    const W = OpenWorld.W;
    for (const b of W.grid.near(P.x, P.z, range + 1)) {
      const Pr = b.prop; if (!Pr || !Pr.alive) continue;
      if (Pr.kind === 'loose' && Pr.loose) { const cx0 = (b.min.x + b.max.x) / 2, cz0 = (b.min.z + b.max.z) / 2; if (!inCone(cx0, cz0, 0.3) || b.min.y > P.y + 2.4) continue; Erase.fx(V3(cx0, (b.min.y + b.max.y) / 2, cz0), 0.4); Loose.hide(Pr.loose); n++; continue; }
      if (b.min.y > P.y + 2.4) continue;
      const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2; if (!inCone(cx, cz, 0.5)) continue;
      this.eraseProp(Pr);
      Erase.fx(V3(cx, (b.min.y + b.max.y) / 2, cz), 0.8); n++;
    }
    for (const c of [...Traffic.cars]) {
      if (c.disposed || c === OpenWorld.car || !inCone(c.pos.x, c.pos.z, 1.5)) continue;
      Erase.fx(c.pos.clone().add(V3(0, 1, 0)), 2.2);
      if (c.driver === 'ai' || c.driver === 'cop') OpenWorld.crime && OpenWorld.crime('smash');
      Traffic.remove(c); n++;
    }
    return n;
  },
  /* a prop gone without a trace: no debris, its transformer with it, the wires it held fall */
  eraseProp(Pr) {
    if (!Pr || !Pr.alive) return;
    Pr.alive = false; if (Pr.box) { Pr.box.min.set(1e6, 1e6, 1e6); Pr.box.max.set(1e6, 1e6, 1e6); }
    if (typeof Destruct === 'undefined') return;
    if (Pr.pieces) for (const pc of Pr.pieces) Destruct.hidePiece(pc);
    if (Pr.trans && Pr.trans.alive) { Erase.fx(V3(Pr.trans.x, (Pr.trans.y0 || 0) + (Pr.trans.h || 1) * 0.5, Pr.trans.z), 0.5); this.eraseProp(Pr.trans); }
    if (Pr.kind === 'pole' && Destruct.dropWires) try { Destruct.dropWires(Pr); } catch (e) { }
  },
  /* ---- 2: the combo ---- */
  startCombo() {
    const x = G3.cone(3.5, 0.5)[0];
    if (!x) { StandCtl.cd.hdc = 2.5; this.act = 4; this.actT = 0.35; Sfx.whoosh(); return; }
    StandCtl.cd.hdc = 12; StandCtl.noise();
    this.mv = { k: 'combo', t: 0, x, hits: new Set() };
    Sfx.whoosh();
  },
  tickCombo(M, dt) {
    const x = M.x, t = M.t, f = StandCtl.fwd();
    if (x.dead) { G3.release(x); this.mv = null; return; }
    const once = (k, fn) => { if (!M.hits.has(k)) { M.hits.add(k); fn(); } };
    const near = G3.front(2.15), far = G3.front(7), mid = G3.front(4);
    let p = near;
    if (t < 0.3) { M.act = 4; p = near; }
    else if (t < 0.6) { M.act = 5; once('kick', () => { G3.hurt(x, 10, { stun: 2 }); Sfx.punch(x.pos); Sfx.noise({ type: 'lowpass', freq: 240, gain: 0.35, dur: 0.12 }); }); const k = smooth((t - 0.3) / 0.3); p = near.clone().lerp(far, k); p.y += Math.sin(k * Math.PI) * 1.1; }
    else if (t < 0.82) { M.act = 3; p = t < 0.7 ? far : near; once('back1', () => { this.erasePull(x, far, near); }); }
    else if (t < 1.42) { M.act = 7; p = near; for (const [k, at] of [['p1', 0.92], ['p2', 1.12], ['p3', 1.32]]) if (t >= at) once(k, () => { this.side = -this.side; G3.hurt(x, 12, { stun: 2, erase: true }); Sfx.punch(x.pos); FX.particles(G3.chest(x), 5, FX.geo.spark, FX.mat('#9cdcff', true), 3, 0.2, 4); }); }
    else if (t < 1.62) { M.act = 5; const k = smooth((t - 1.42) / 0.2); p = near.clone().lerp(mid, k); }
    else if (t < 1.86) { M.act = 3; p = t < 1.7 ? mid : near; once('back2', () => { this.erasePull(x, mid, near); }); }
    else if (t < 2.3) { M.act = 8; p = near; if (t >= 2.02) once('heavy', () => {
      G3.hurt(x, 34, { dir: f, force: 12, erase: true }); G3.release(x, { kb: V3(f.x * 13, 5.5, f.z * 13) });
      Sfx.punch(x.pos); Sfx.noise({ type: 'lowpass', freq: 200, gain: 0.5, dur: 0.2 }); if (Game.mode === OpenWorld) OpenWorld.shake(0.3);
      FX.text(G3.head(x).add(V3(0, 0.4, 0)), 'HAH!', '#9cdcff', 0.36, 0.8);
    }); }
    else { this.mv = null; return; }
    if (!M.hits.has('heavy')) G3.hold(x, p, G3.faceMe(p), 2.6, 'combo');
  },
  erasePull(x, from, to) {
    Erase.fx(from.clone().add(V3(0, 1.1, 0)), 0.9); this.gap(from.clone().add(V3(0, 1.1, 0)), to.clone().add(V3(0, 1.1, 0)));
    Sfx.noise({ type: 'bandpass', freq: 3000, sweep: -2600, q: 1.4, gain: 0.3, dur: 0.18 });
  },
  /* ---- 3: You IDIOT! ---- */
  tickIdiot(M, dt) {
    if (M.x) {
      const x = M.x, ct = M.t - M.ct;
      if (x.dead) { this.mv = null; return; }
      const p = G3.front(2.1);
      if (ct < 0.26) { M.act = 10; G3.hold(x, p, G3.faceMe(p), 1, 'choke'); return; }
      if (ct < 0.6) {
        M.act = 11;
        if (!M.slapped && ct > 0.32) {
          M.slapped = true; const f = StandCtl.fwd(), r = SK.right(f), dir = f.clone().addScaledVector(r, -0.8).normalize();
          G3.hurt(x, 42, { dir, force: 10, erase: true }); G3.release(x, { kb: V3(dir.x * 11, 4, dir.z * 11) });
          Sfx.noise({ type: 'highpass', freq: 1800, gain: 0.45, dur: 0.07 }); Sfx.punch(x.pos);
          FX.text(G3.head(x).add(V3(0, 0.45, 0)), 'YOU IDIOT!', '#9cdcff', 0.42, 1.1);
        } else if (!M.slapped) G3.hold(x, p, G3.faceMe(p), 1, 'choke');
        return;
      }
      this.mv = null; return;
    }
    M.act = 9;
    if (M.t > 1.15) {
      // nobody took the bait: the slow punch lands on whoever is there
      for (const x of G3.cone(3.1, 0.6).slice(0, 1)) { G3.hurt(x, 22, { stun: 0.5, dir: StandCtl.fwd(), force: 5, erase: true }); Sfx.punch(x.pos); }
      this.mv = null;
    }
  },
  /* hit while the slow punch is coming: catch them */
  onDamage(d, from) {
    const M = this.mv;
    if (!M || M.k !== 'idiot' || M.x || M.t > 1.15) return d;
    let x = null;
    const hb = typeof Coop !== 'undefined' && Coop.hitBy;
    if (hb && performance.now() - hb.t < 80 && Coop.remotes.has(hb.peer) && typeof PT !== 'undefined') x = PT.of(Coop.remotes.get(hb.peer));
    if (!x && from) { let bd = 30; for (const e of Enemies.list) { if (e.dead) continue; const dd = e.pos.distanceTo(from); if (dd < bd) { bd = dd; x = e; } } }
    if (!x) return d;
    if (x.pos.distanceTo(Player.pos) > 3.5) { const p = G3.front(2.1); Erase.fx(G3.chest(x), 0.9); G3.put(x, p, G3.faceMe(p)); }
    M.x = x; M.ct = M.t; Sfx.punch(Player.pos);
    return 0;
  },
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm || !vm.R) return;
    const P = Player, t = S.t, intro = clamp(t * 4, 0, 1);
    for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) armSet(a, P.sway.x, Math.sin(t * 2.2 + s) * 0.01 - P.sway.y - (1 - intro) * 0.4, 0);
  }
};

/* ---------------- plug The Hand in ---------------- */
Object.assign(KITS, { hand: HDK });
{
  const _ms = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'hand9') return THM.model(standId, skinId); return _ms(standId, skinId); };
  const _clear = SK.clear;
  SK.clear = function () { HDK.reset(); return _clear.call(this); };
  const _des = StandCtl.desummon;
  StandCtl.desummon = function (silent) { if (this.summoned && this.id === 'hand') HDK.reset(); return _des.call(this, silent); };
  // the trail and glow go when the Stand does
  const _cm = StandCtl.clearModel;
  StandCtl.clearModel = function () { const m = this.model; if (m && m._trail) { m._trail.dispose(); m._trail = null; } return _cm.apply(this, arguments); };
  const rpd = RemotePlayer.prototype.dispose;
  RemotePlayer.prototype.dispose = function () { const m = this.stand; if (m && m._trail) { m._trail.dispose(); m._trail = null; } return rpd.apply(this, arguments); };
  const rps = RemotePlayer.prototype.sync;
  RemotePlayer.prototype.sync = function (pr) { const old = this.stand; const r = rps.apply(this, arguments); if (old && old !== this.stand && old._trail) { old._trail.dispose(); old._trail = null; } return r; };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { SwipeTrail.tick(Math.min(dt || 0.016, 0.05)); } catch (e) { } return r; };
  const css = document.createElement('style');
  css.textContent = `.hand-dim{position:fixed;inset:0;z-index:9;pointer-events:none;background:radial-gradient(ellipse at center,rgba(10,20,60,0) 30%,rgba(5,10,40,.85) 100%);opacity:0}`;
  document.head.append(css);
}
