'use strict';
/* =====================================================================
   echoes.js: ECHOES (Pinnacle), the Stand that grows up. Its bodies and
   the way they move; echoeskit.js has what they do.
     ACT1  a larva: one big green shell over a little face with a pink
           beak and gold ringed blinkers, two small arms, black wheels at
           the back and a long spotted tail ending in a gold hook.
     ACT2  a small green fighter whose head sits in a huge manta-ray
           collar studded with gold ovals, white boots with hearts and a
           long dark tail with a kunai stinger.
     ACT3  a white child-sized humanoid with green ribbed pods down its
           egg-shaped head, over its shoulders, arms and legs, orange slit
           eyes, a cloth apron with a big 3 and gold rings on its boots.
   A Mysterious Arrow gives ACT1. Loca grows it into ACT2, then ACT3, and
   every ACT you have grown stays yours: Q swaps between them.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.ec1 = {
  name: 'Echoes ACT1', rarity: 'pinnacle', pal: ['#5cae63', '#e2b03e', '#f28fb2'], feat: 'ec9', kit: 'ec1', cry: 'ECHOES!', ability: 'Sound Words',
  front: [99], lift: 0.78, stealthOk: true,
  desc: 'A larva with a shell for a head that writes sounds onto things. Click: tail whip. 1 Write: a sound word sticks to whoever or whatever you aim at, up to 50 m. A player with a word on them is linked to you by voice chat: you hear each other inside your heads from anywhere on the map, with an echo. 2 Echo: every word you wrote booms out, louder each time; guards turn to look, people stare, and anyone carrying one ends up stunned. 3 Change the word (or just say one into your mic and it booms from the mark). 4 Listen: everyone near your words shows through walls. F rubs the words out. Loca grows it into ACT2, then ACT3; Q swaps between the ACTs you have.'
};
STANDS.ec2 = {
  name: 'Echoes ACT2', rarity: 'beyonder', pal: ['#63b85a', '#c99a44', '#ff8fb6'], feat: 'ec9', kit: 'ec2', cry: 'ECHOES ACT 2!', ability: 'Living Sound Effects',
  front: [1, 6], lift: 0.18, stealthOk: true,
  desc: 'Echoes grown up: its tail shoots out a sound word that does what it says to whoever touches it. Click: tail stinger. 1 BOING: anyone who steps on it is bounced sky high. 2 BOOM: a blast that throws people across the street. 3 SIZZLE: it burns. 4 WHOOSH: a gale blows them away. Only one word at a time, as in the story. F: BOING under your own feet for a huge jump that you land softly from. Shout BOING, BOOM, SIZZLE or WHOOSH into your mic to fire it where you look. Q swaps back to ACT1.'
};
STANDS.ec3 = {
  name: 'Echoes ACT3', rarity: 'beyonder', pal: ['#e9edee', '#4fae5a', '#ff9a3a'], feat: 'ec9', kit: 'ec3', cry: 'ACT 3 FREEZE!', ability: '3 Freeze',
  front: [1, 2, 5], lift: 0, stealthOk: false,
  desc: 'The last ACT: a polite little fighter that calls you Master. Click: quick punches. 1 3 FREEZE: whoever you aim at gets so heavy they sink into the ground, can barely walk and cannot jump; a car slams down and stops. The closer you are the heavier it gets, and it breaks off if they get more than 9 m away. 2 Freeze Rush: a flurry of punches, harder on someone frozen. 3 Heavy Guard: shots from the front drop to the ground. 4 Full Weight: crush the frozen one. F lets go. Say "three freeze" into your mic to cast it. Q swaps between ACT1, 2 and 3.'
};
if (!ARROW_POOL.includes('ec1')) ARROW_POOL.push('ec1');
if (typeof VAULT_STAND_TAB !== 'undefined') Object.assign(VAULT_STAND_TAB, { ec1: '#7fd38a', ec2: '#9be07a', ec3: '#e9edee' });
if (typeof EVOLVE !== 'undefined') { EVOLVE.ec1 = 'ec2'; EVOLVE.ec2 = 'ec3'; }
if (typeof PILOT !== 'undefined') {
  PILOT.ec1 = { r: 50, eye: 0.95, H: 0.9, R: 0.3, back: 0.4, fly: true, need: {}, hello: 'Echoes can go fifty metres. Write words on people and walls, then echo them from right where you are.' };
  PILOT.ec2 = { r: 50, eye: 1.15, H: 1.2, back: 0.6, fly: true, need: { KeyF: 'The BOING goes under your own feet. Go back first.' }, hello: 'ACT2 still goes fifty metres. Plant one word and let them walk into it.' };
  PILOT.ec3 = { r: 9, eye: 1.2, H: 1.3, back: 0.8, need: {}, hello: 'ACT3 only goes a few metres from you, Master. 3 Freeze is strongest up close.' };
}
if (typeof PFP !== 'undefined') { PFP.ec1 = { hold: null, slide: 0.2 }; PFP.ec2 = { hold: 'open' }; PFP.ec3 = { hold: 'fists' }; }

/* ======================= the bodies ======================= */
const ECM = {
  mats(id, skin) {
    const M = standMats(id, skin), pal = M.pal, std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.05 }, o || {}));
    return {
      M, pal, std,
      a: std(pal[0], { emissive: pal[0], emissiveIntensity: 0.07, roughness: 0.38, side: THREE.DoubleSide }),
      aD: std(SF.mix(pal[0], '#04190a', 0.62), { roughness: 0.55, side: THREE.DoubleSide }),
      aL: std(SF.mix(pal[0], '#f2ffe8', 0.42), { roughness: 0.4 }),
      gold: std(pal[1], { metalness: 0.72, roughness: 0.26, emissive: pal[1], emissiveIntensity: 0.12 }),
      goldD: std(SF.mix(pal[1], '#4a2c06', 0.4), { metalness: 0.66, roughness: 0.32 }),
      c: std(pal[2], { emissive: pal[2], emissiveIntensity: 0.2, roughness: 0.35 }),
      dark: std('#101411', { roughness: 0.55 }),
      rub: std('#17191b', { roughness: 0.85 }),
      steel: std('#c9d2d4', { metalness: 0.8, roughness: 0.25 }),
      white: std('#f3f6f6', { roughness: 0.32, metalness: 0.1 }),
      line: std('#0b130d', { roughness: 0.7 })
    };
  },
  /* a ribbed pod lying along dir: thin at both ends, fat in the middle */
  loz(par, mat, at, dir, len, R, n = 5) {
    const d = dir.clone().normalize(), a = at.clone().addScaledVector(d, -len / 2), b = at.clone().addScaledVector(d, len / 2);
    return SBody.ribs(par, mat, [0, 0.25, 0.5, 0.75, 1].map(u => a.clone().lerp(b, u)), R, n, { k: u => 0.28 + 0.72 * Math.sin(Math.PI * u) });
  },
  /* the same spots and pods on every copy, so everybody sees the same Stand */
  rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; },
  /* a tail as a chain of beads; bend(u) is how much each one turns. The poses swing the chain */
  tail(par, o) {
    const L = [], R = this.rng(o.seed || 7); let g = par, pl = 0;
    for (let i = 0; i < o.n; i++) {
      const u = i / (o.n - 1), len = lerp(o.l0, o.l1, u), r = lerp(o.r0, o.r1, Math.pow(u, o.p || 1)), s = grp(g, 0, -pl, 0);
      s.rotation.x = o.bend(u);
      // long beads that overlap well, so the chain reads as one smooth tail
      SBody.E(s, o.mat, 0, -len * 0.5, 0, r, len * 0.9, r);
      if (o.under) SBody.E(s, o.under, 0, -len * 0.5, -r * 0.3, r * 0.84, len * 0.86, r * 0.78);
      if (o.spot) for (let k = 0; k < (o.spots || 2); k++) { const a = (R() - 0.5) * 3.6, q = grp(s, Math.sin(a) * r * 0.9, -len * (0.2 + R() * 0.6), Math.cos(a) * r * 0.9); q.rotation.set(0, a, (R() - 0.5) * 1.2); SBody.E(q, o.spot, 0, 0, 0, r * (0.34 + R() * 0.26), len * (0.26 + R() * 0.3), r * 0.14); }
      L.push({ g: s, len, r, b: s.rotation.x }); g = s; pl = len;
    }
    L.end = grp(g, 0, -pl, 0); return L;
  },
  /* swing a tail: a travelling wave on top of its own curl */
  wave(L, t, o = {}) {
    const n = L.length; for (let i = 0; i < n; i++) {
      const S = L[i], u = i / (n - 1), w = o.w || 2.4, A = (o.amp || 0.1) * (0.4 + u);
      S.g.rotation.x = S.b + (o.curl || 0) * (0.3 + u) + A * Math.sin(t * w - i * (o.ph || 0.55));
      S.g.rotation.z = (o.side || 0.08) * (0.3 + u) * Math.sin(t * w * 0.7 - i * 0.4 + 1);
    }
  },

  /* ---------------- ACT1 ---------------- */
  act1(id, skin) {
    const X = this.mats(id, skin), B = SBody, E = B.E, root = new THREE.Group(), body = grp(root, 0, 0, 0); body.scale.setScalar(1.25);
    // the shell: an egg wider at the back with a ridge down the middle and seams round it
    const sh = grp(body, 0, 0.1, -0.03); sh.rotation.x = 0.14;
    const D = B.dome(sh, 0.25, 0.21, 0.31, { to: 1.78, nu: 60, nv: 22, f: (a, v) => 0.05 * Math.exp(-(((Math.sin(a)) / 0.12) ** 2)) * v * v + 0.03 * Math.max(0, -Math.cos(a)) * (1 - v) });
    D.skin(X.a, { ink: 1.2, tint: (a, v) => [X.aD.color, 0.5 * B.ss(0.25, 0, v)] }); D.band(X.aD, 0.015, 0.012, { off: 0.002 });
    for (const s of [1, -1]) { D.line(X.aD, [[s * 0.7, 0.08], [s * 0.66, 0.4], [s * 0.4, 0.8], [s * 0.2, 0.96]], 0.006, { off: 0.002 }); D.line(X.aD, [[s * 2.1, 0.08], [s * 2.2, 0.45], [s * 2.6, 0.82]], 0.006, { off: 0.002 }); }
    { const g = D.on(Math.PI, 0.6, 0); mesh(new THREE.TorusGeometry(0.045, 0.013, 8, 22), X.gold, g, 0, 0, 0.004); const c = mesh(new THREE.ConeGeometry(0.036, 0.14, 16), X.gold, g, 0, 0, 0.07); c.rotation.x = Math.PI / 2; E(g, X.goldD, 0, 0, 0.0, 0.04, 0.04, 0.012); }
    // the little face under the front of the shell: a pink beak, gold ringed blinkers either side
    const face = grp(body, 0, 0.02, 0.2);
    E(face, X.aL, 0, 0, 0, 0.14, 0.085, 0.1); E(face, X.c, 0, -0.035, 0.09, 0.05, 0.032, 0.05); E(face, X.c, 0, -0.07, 0.075, 0.036, 0.022, 0.04); E(face, X.dark, 0, -0.052, 0.1, 0.03, 0.006, 0.02);
    for (const s of [1, -1]) {
      const g = grp(face, s * 0.11, 0.015, 0.035); g.rotation.y = s * 0.55;
      B.ribs(g, X.gold, [V3(0, 0, -0.05), V3(0, 0, -0.015), V3(0, 0, 0.02), V3(0, 0, 0.05)], 0.048, 4);
      E(g, X.goldD, 0, 0, 0.056, 0.042, 0.042, 0.01); E(g, X.dark, 0, 0, 0.06, 0.03, 0.03, 0.008);
      for (const y of [-0.012, 0.012]) mesh(roundedBox(0.05, 0.005, 0.006, 0.002), X.gold, g, 0, y, 0.066);
    }
    // under the shell: chest, belly, two small arms with gold joints
    E(body, X.a, 0, -0.06, 0.05, 0.12, 0.09, 0.13); E(body, X.aL, 0, -0.1, 0.09, 0.085, 0.055, 0.08);
    for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.075 - i * 0.012, 0.006, 6, 20), X.aD, body, 0, -0.07 - i * 0.03, 0.12 - i * 0.005).rotation.x = 1.2;
    const arms = [];
    for (const s of [1, -1]) {
      const U = grp(body, s * 0.1, -0.07, 0.13); U.rotation.set(-0.6, 0, s * 0.35); E(U, X.gold, 0, 0, 0, 0.027, 0.027, 0.027);
      mesh(capsule(0.019, 0.06, 8), X.a, U, 0, -0.045, 0); const F = grp(U, 0, -0.085, 0); F.rotation.x = -0.9; E(F, X.gold, 0, 0, 0, 0.022, 0.022, 0.022);
      mesh(capsule(0.017, 0.055, 8), X.a, F, 0, -0.04, 0); mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 14), X.gold, F, 0, -0.07, 0).rotation.x = Math.PI / 2;
      const hd = grp(F, 0, -0.085, 0); E(hd, X.a, 0, 0, 0, 0.022, 0.018, 0.02); for (let k = 0; k < 3; k++) { const q = grp(hd, (k - 1) * 0.013, -0.012, 0.006); q.rotation.x = -0.4; E(q, X.a, 0, -0.014, 0, 0.006, 0.016, 0.006); }
      arms.push({ U, F, s });
    }
    // the back: a dark underbelly where the tail starts, and the wheels
    E(body, X.aD, 0, -0.04, -0.17, 0.12, 0.085, 0.11); E(body, X.a, 0, -0.01, -0.22, 0.09, 0.075, 0.08);
    const wheels = [];
    for (const s of [1, -1]) for (const z of [-0.08, -0.2]) {
      const g = grp(body, s * 0.205, -0.03, z); g.rotation.z = Math.PI / 2; const w = grp(g); wheels.push(w);
      mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 22), X.rub, w); mesh(new THREE.TorusGeometry(0.044, 0.008, 6, 22), X.rub, w).rotation.x = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.046, 12), X.steel, w); for (let k = 0; k < 5; k++) mesh(roundedBox(0.008, 0.044, 0.006, 0.002), X.dark, w, Math.cos(k / 5 * TAU) * 0.046, 0, Math.sin(k / 5 * TAU) * 0.046).rotation.y = -k / 5 * TAU;
      mesh(capsule(0.009, 0.04, 6), X.gold, g, 0, s * 0.03, 0);
    }
    // the tail: out the back, down and round under the body, the gold hook at the end
    const tb = grp(body, 0, -0.04, -0.27); tb.rotation.x = 1.35;
    const tail = this.tail(tb, { n: 15, l0: 0.105, l1: 0.072, r0: 0.064, r1: 0.022, p: 0.9, mat: X.a, under: X.aD, spot: X.line, spots: 2, seed: 11, bend: u => -0.12 - 0.15 * u });
    { const e = tail.end; for (let i = 0; i < 4; i++) { const q = grp(e, 0, -0.02 - i * 0.03, 0); q.rotation.x = -0.18 * i; mesh(new THREE.TorusGeometry(0.022 - i * 0.002, 0.009, 7, 16), X.gold, q).rotation.x = Math.PI / 2; E(q, X.goldD, 0, 0, 0, 0.019 - i * 0.002, 0.012, 0.019 - i * 0.002); }
      B.horn(e, X.gold, [V3(0, -0.1, 0), V3(0, -0.15, 0.03), V3(0, -0.17, 0.08), V3(0, -0.14, 0.12), V3(0, -0.1, 0.12)], 0.022, 0.004, { p: 1.2 });
      B.horn(e, X.gold, [V3(0, -0.11, 0), V3(0, -0.16, -0.03), V3(0, -0.15, -0.07)], 0.016, 0.003); }
    root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
    return { root, kit: 'ec1', kind: 'ec1', X, body, shell: sh, face, arms, wheels, tail, tb, preview: { s: 1.25, y: -0.05 }, idle(t, dt) { ECM.pose1(this, 0, t, dt || 1 / 60); } };
  },
  pose1(m, act, t, dt) {
    const b = m.body, k = 1 - Math.exp(-10 * dt), tgt = act === 1 ? [0.35, 0, 0] : act === 2 ? [0.22, 0, 0] : act === 3 ? [-0.3, 0, 0] : act === 4 ? [0.05, Math.sin(t * 3) * 0.5, 0] : act === 5 ? [-0.45, 0, 0.3] : [0.06 * Math.sin(t * 1.3), 0.12 * Math.sin(t * 0.6), 0.05 * Math.sin(t * 0.9)];
    b.rotation.x = lerp(b.rotation.x, tgt[0], k); b.rotation.y = lerp(b.rotation.y, tgt[1], k); b.rotation.z = lerp(b.rotation.z, tgt[2], k);
    b.position.y = Math.sin(t * 2.1) * 0.03 + (act === 3 ? Math.sin(t * 40) * 0.01 : 0);
    for (const w of m.wheels) w.rotation.y += dt * (act ? 16 : 2.5);
    for (const A of m.arms) { const r = act === 2 ? -1.4 : act === 3 ? -0.2 : -0.6 + 0.12 * Math.sin(t * 2 + A.s); A.U.rotation.x = lerp(A.U.rotation.x, r, k); A.F.rotation.x = lerp(A.F.rotation.x, act === 2 ? -0.2 : -0.9, k); }
    if (act === 1) this.wave(m.tail, t, { w: 22, amp: 0.42, ph: 0.75, curl: 0.05 });
    else if (act === 3) this.wave(m.tail, t, { w: 9, amp: 0.2, ph: 0.4, curl: -0.05 });
    else this.wave(m.tail, t, { w: 2.2, amp: 0.1 });
  },

  /* ---------------- ACT2 ---------------- */
  act2(id, skin) {
    const X = this.mats(id, skin), B = SBody, E = B.E, C = B.rig({ height: 1.0, bulk: 1.0, chestW: 1.04, arm: 1.12, leg: 1.04 }), J = C.J, d = C.d, r = C.r, hp = J.hips; C.mus = 0.7;
    const dk = new THREE.Color(SF.mix(X.pal[0], '#06200c', 0.7)), sh = (a, v) => [dk, 0.5 * Math.max(0, -Math.cos(a))];
    const T = B.torso(C, X.a, { ink: 1.3, waist: 0.62, chest: 1.04, abs: 0.6, pecs: 0.6, tint: sh }); B.neck(C, X.aD, { k: 1.05 }); B.pelvis(C, X.a, { tint: sh });
    // armour over the chest and belly, gold-brown ovals set in it
    T.shell(X.aL, 0.62, 0.9, { a0: -1.0, a1: 1.0, off: 0.012, nu: 30, nv: 12, e: 0.22 }); T.shell(X.a, 0.14, 0.5, { a0: -0.7, a1: 0.7, off: 0.01, nu: 24, nv: 14, e: 0.25 });
    const oval = (g, s = 1) => { E(g, X.goldD, 0, 0, 0, 0.026 * s, 0.038 * s, 0.012 * s); E(g, X.gold, 0, 0.006 * s, 0.006 * s, 0.017 * s, 0.024 * s, 0.009 * s); };
    for (const s of [1, -1]) { oval(T.at(s * 0.5, 0.76, 0.02)); oval(T.at(s * 0.28, 0.33, 0.016), 0.8); }
    oval(T.at(0, 0.56, 0.014), 0.7);
    // the great collar: a manta ray over the shoulders, its wings pointed, rising up behind the head
    const mn = B.mantle(J.chest, { i: [0.11, 0.1, 0.05], o: [0.46, 0.25], ys: 0.24, yf: -0.04, yb: 0.27, up: 0.03, k: 0.85, N: 0.8, f: (a, t) => 0.5 * Math.pow(Math.abs(Math.sin(a)), 9) * t * t - 0.12 * Math.pow(Math.max(0, Math.cos(a)), 2) * t });
    mn.skin(X.a, { ink: 0.9, tint: (a, v) => [dk, 0.6 * B.ss(0.35, 0.02, v)] }); mn.band(X.aD, 0.012, 0.011);
    for (const s of [1, -1]) for (const [a, v, k] of [[s * 1.25, 0.45, 1], [s * 1.6, 0.28, 0.85], [s * 0.85, 0.6, 0.7], [s * 2.3, 0.5, 0.75]]) { const g = mn.on(a, v, 0.008); oval(g, 1.2 * k); }
    { const P = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; P.push(V3(Math.sin(a) * 0.1, 0.07 + 0.02 * Math.max(0, -Math.cos(a)), Math.cos(a) * 0.092)); } B.ribs(J.chest, X.aD, P, 0.016, 20, { closed: true }); }
    // the head, small in all that collar: a gold-brown oval over the brow, round eyes under a dark mask, a small mouth
    const F = B.head(C, X.a, { k: 1.12, w: 1.06, jaw: 0.8, chin: 0.5, nose: 0.12, lips: 0.2, brow: 0.5, socket: 0.5, ears: false, hollow: 0.3, top: 1.18, tint: (a, v, x, y, z) => [dk, z > 0 ? 0.55 * Math.exp(-((((y / r) - 0.05) / 0.22) ** 4)) : 0] }), H = C.H;
    { const g = F.at(0, 0.62, 0.01); E(g, X.goldD, 0, 0, 0, 0.27 * r, 0.42 * r, 0.06 * r); E(g, X.gold, 0, 0.04 * r, 0.035 * r, 0.18 * r, 0.3 * r, 0.04 * r); E(g, X.aL, -0.05 * r, 0.12 * r, 0.06 * r, 0.04 * r, 0.08 * r, 0.01 * r); }
    for (const s of [1, -1]) { const g = F.at(s * 0.36, 0.05, 0.0); g.rotation.z = s * 0.18; E(g, X.goldD, 0, 0, 0, 0.2 * r, 0.13 * r, 0.05 * r); E(g, X.c, 0, 0, 0.03 * r, 0.12 * r, 0.075 * r, 0.035 * r); E(g, X.dark, 0, 0, 0.05 * r, 0.05 * r, 0.05 * r, 0.02 * r); }
    { const g = F.at(0, -0.55, 0.02); mesh(roundedBox(0.2 * r, 0.06 * r, 0.04 * r, 0.02 * r), X.dark, g); for (const x of [-0.05, 0, 0.05]) mesh(roundedBox(0.012 * r, 0.05 * r, 0.03 * r, 0.004 * r), X.gold, g, x * r, 0, 0.01 * r); }
    F.band(X.aD, F.vh(-0.2), 0.012 * r, { off: 0.03 * r });
    // arms: gold ovals at the shoulder and elbow, raccoon hands
    for (const K of ['L', 'R']) {
      const s = K === 'L' ? 1 : -1, { U, F: Fa } = B.arm(C, K, X.a, { hk: 1.06, ink: 1.2, tint: sh });
      U.shell(X.aL, U.y(0.95), U.y(0.55), { off: 0.016, nu: 30, nv: 10, e: 0.3 }); oval(U.on(s * 1.57, U.y(0.75), 0.02), 0.9); Fa.shell(X.aL, Fa.y(0.85), Fa.y(0.15), { off: 0.013, nu: 30, nv: 12, e: 0.25 }); Fa.band(X.gold, Fa.y(0.12), 0.007, { off: 0.012 });
      E(J['el' + K], X.goldD, 0, 0, -d.fr * 0.9, d.fr * 0.7, d.fr * 0.7, d.fr * 0.5);
      B.hand(C, K, X.a, { k: 1.1, kind: 'open', dress: (g, kind, q, k) => { for (let i = 0; i < 4; i++) { const n = B.knuckle(k, q, kind, i, 3); E(g, X.dark, n.p.x, n.p.y, n.p.z, 0.006 * k, 0.008 * k, 0.006 * k); } } });
      const { T: Th, S: Sh } = B.leg(C, K, X.a, { ink: 1.2, tint: sh }); Th.shell(X.aL, Th.y(0.95), Th.y(0.35), { a0: -1.1, a1: 1.1, off: 0.014, nu: 24, nv: 12, e: 0.25 }); oval(Th.on(0, Th.y(0.62), 0.024), 1.1);
      oval(grp(J['knee' + K], 0, 0.01, d.sr * 1.05), 1.0);
      Sh.shell(X.white, Sh.y(0.55), Sh.y(0.0), { off: 0.016, nu: 40, nv: 14, e: 0.12 }); Sh.band(X.white, Sh.y(0.55), 0.009, { off: 0.016 });
      B.foot(C, K, X.white, { sole: X.aD, w: 1.0, len: 0.98, h: 1.1, point: 0.5 });
      { const g = C[K].B.on(0, 0.62, 0.004); E(g, X.c, -0.012, 0.006, 0.002, 0.014, 0.014, 0.006); E(g, X.c, 0.012, 0.006, 0.002, 0.014, 0.014, 0.006); const c = mesh(new THREE.ConeGeometry(0.02, 0.024, 4), X.c, g, 0, -0.01, 0.002); c.rotation.z = Math.PI; c.scale.z = 0.3; }
    }
    // the tail: long and dark underneath, a kunai stinger at the end
    const tb = grp(hp, 0, -0.02, -d.pd * 0.7); tb.rotation.x = 0.55;
    const tail = this.tail(tb, { n: 16, l0: 0.11, l1: 0.075, r0: 0.05, r1: 0.016, mat: X.a, under: X.dark, seed: 5, bend: u => 0.2 - 0.32 * u });
    { const e = tail.end; mesh(new THREE.TorusGeometry(0.016, 0.007, 6, 14), X.c, e, 0, -0.01, 0).rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(0.014, 0.006, 6, 14), X.c, e, 0, -0.025, 0).rotation.x = Math.PI / 2;
      mesh(capsule(0.009, 0.03, 6), X.dark, e, 0, -0.04, 0); const k = mesh(new THREE.OctahedronGeometry(0.05, 0), X.gold, e, 0, -0.1, 0); k.scale.set(0.55, 1.35, 0.22); mesh(new THREE.TorusGeometry(0.012, 0.004, 6, 12), X.gold, e, 0, -0.04, 0); }
    C.hum.root.scale.setScalar(0.8);
    return B.done(C, { wrap: true, live: [tb, ...tail.map(q => q.g), tail.end], fields: { X, kit: 'ec2', kind: 'ec2', tail, tb, preview: { s: 0.7, y: 0.1 }, idle(t, dt) { ECM.pose2(this, 0, t, dt || 1 / 60); } } });
  },
  pose2(m, act, t, dt) {
    if (!m.hum) return; const s = m.side || 1, mir = P => Pose3.mir(P, s); let P, rate = 16;
    switch (act) {
      case 1: P = mir({ spine: [0.3, -0.4, 0], head: [-0.1, 0.3, 0], shR: [-0.4, 0, 0.5], elR: [-0.9], shL: [-0.6, 0, -0.5], elL: [-1.2], hipL: [-0.6, 0, 0.1], kneeL: [0.9], hipR: [0.2, 0, -0.1], kneeR: [0.5] }); rate = 26; break;
      case 2: P = mir({ spine: [-0.2, 0.35, 0], head: [0.05, -0.25, 0], shR: [-1.55, 0, 0.2], elR: [-0.05], handR: [0.2, 0, 0], shL: [0.2, 0, -0.9], elL: [-0.4], hipL: [-0.4, 0, 0.2], kneeL: [0.7], hipR: [0.1], kneeR: [0.3] }); rate = 22; break;
      case 5: P = { spine: [0.5], head: [-0.4], shL: [0.4, 0, -0.9], shR: [0.4, 0, 0.9], elL: [-0.3], elR: [-0.3], hipL: [-1.6, 0, 0.1], kneeL: [2.2], hipR: [-1.6, 0, -0.1], kneeR: [2.2] }; rate = 18; break;
      case 6: P = { spine: [0.1], head: [0.1], shR: [-1.4, 0, 0.12], elR: [-0.1], shL: [-1.4, 0, -0.12], elL: [-0.1], hipL: [-0.3, 0, 0.1], kneeL: [0.6], hipR: [-0.1], kneeR: [0.3] }; rate = 30; break;
      default: P = SBody.stance('ec2', t);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
    if (m.tail) this.wave(m.tail, t, act === 1 ? { w: 26, amp: 0.5, ph: 0.6, curl: -0.08 } : act === 2 ? { w: 14, amp: 0.3, ph: 0.5, curl: 0.04 } : { w: 1.8, amp: 0.12, side: 0.14 });
  },

  /* ---------------- ACT3 ---------------- */
  act3(id, skin) {
    const X = this.mats(id, skin), B = SBody, E = B.E, C = B.rig({ height: 1.0, bulk: 1.06, chestW: 1.02, arm: 1.16, leg: 1.02 }), J = C.J, d = C.d, r = C.r, hp = J.hips; C.mus = 0.62;
    const wh = B.mat(X.pal[0], { roughness: 0.3, metalness: 0.18, emissive: X.pal[0], emissiveIntensity: 0.05 }), grn = X.std(X.pal[1], { roughness: 0.32, metalness: 0.1, emissive: X.pal[1], emissiveIntensity: 0.1 }), gD = X.std(SF.mix(X.pal[1], '#022008', 0.55), { roughness: 0.4 }), org = X.std(X.pal[2], { emissive: X.pal[2], emissiveIntensity: 0.45, roughness: 0.3 }), gold = X.std('#e2b347', { metalness: 0.72, roughness: 0.26, emissive: '#e2b347', emissiveIntensity: 0.1 }), grey = new THREE.Color(SF.mix(X.pal[0], '#7d8a90', 0.6)), cloth = X.std(SF.mix(X.pal[0], '#c8d2d4', 0.4), { roughness: 0.7, side: THREE.DoubleSide });
    const sh = (a, v) => [grey, 0.45 * Math.max(0, -Math.cos(a))];
    const T = B.torso(C, wh, { ink: 1.25, waist: 0.66, chest: 1.0, abs: 0.5, pecs: 0.5, tint: sh }); B.neck(C, wh, { k: 1.0 }); B.pelvis(C, wh, { tint: sh });
    { const P = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; P.push(V3(Math.sin(a) * 0.085, 0.09 + 0.012 * Math.max(0, -Math.cos(a)), Math.cos(a) * 0.08)); } B.ribs(J.chest, gD, P, 0.014, 20, { closed: true }); }
    const pod = (S, a, v, len, R, along = 'v', n = 5) => { const p = S.p(a, v, R * 0.55), q = along === 'v' ? S.p(a, Math.min(1, v + 0.02)).sub(S.p(a, Math.max(0, v - 0.02))) : S.p(a + 0.03, v).sub(S.p(a - 0.03, v)); return this.loz(S.par, grn, p, q, len * 1.4, R * 1.55, n); };
    // pods down the chest and at its sides, two lines of seams like the art
    for (const [x, y, L, R] of [[0, 0.66, 0.12, 0.028], [0.62, 0.5, 0.075, 0.018], [-0.62, 0.5, 0.075, 0.018]]) { const [a, v] = [T.ax(x, y), y / 1.02]; pod(T, a, v, L, R, 'v', 5); }
    for (const s of [1, -1]) { T.L(gD, [[s * 0.2, 0.92], [s * 0.45, 0.8], [s * 0.7, 0.82]], 0.0035, { off: 0.004 }); T.L(gD, [[s * 0.3, 0.62], [s * 0.55, 0.58]], 0.003, { off: 0.004 }); }
    // the head: a tall egg, a line of ribbed pods from the crown down between the eyes, more at the temples
    const F = B.head(C, wh, { k: 1.24, w: 0.9, top: 1.34, jaw: 0.86, chin: 0.7, nose: 0.32, lips: 0.32, brow: 0.25, socket: 0.7, ears: false, hollow: 0.5, ex: 0.32, ey: 0.08, tint: (a, v, x, y, z) => [grey, 0.4 * Math.max(0, -z / r)] }), H = C.H;
    for (const y of [1.18, 0.92, 0.66, 0.42]) { const p = F.P(0, y, 0.06), q = F.P(0, y + 0.06).sub(F.P(0, y - 0.06)); this.loz(H, grn, p, q, (y > 1 ? 0.27 : 0.24) * r, 0.13 * r, 5); }
    for (const s of [1, -1]) { const p = F.P(s * 0.9, 0.3, 0.04), q = F.P(s * 0.9, 0.4, 0).sub(F.P(s * 0.9, 0.2, 0)); this.loz(H, grn, p, q, 0.42 * r, 0.14 * r, 6); }
    for (const s of [1, -1]) { const g = F.at(s * 0.32, 0.08, 0.02); g.rotation.z = -s * 0.12; E(g, gD, 0, 0, 0, 0.22 * r, 0.1 * r, 0.05 * r); E(g, org, 0, 0, 0.02 * r, 0.19 * r, 0.075 * r, 0.04 * r); for (const y of [-0.025, 0.025]) mesh(roundedBox(0.34 * r, 0.012 * r, 0.02 * r, 0.004 * r), gD, g, 0, y * r, 0.05 * r); }
    for (const s of [1, -1]) F.L(gD, [[s * 0.18, -0.02], [s * 0.24, -0.3], [s * 0.22, -0.5]], 0.012, { off: 0.004 });
    // arms: ribbed pods on the shoulders, upper arms and forearms, gold nails
    for (const K of ['L', 'R']) {
      const s = K === 'L' ? 1 : -1, { U, F: Fa } = B.arm(C, K, wh, { hk: 1.1, ink: 1.2, tint: sh });
      { const g = grp(J['sh' + K], s * 0.02, 0.02, 0); g.rotation.z = s * 0.25; const D = B.dome(g, 0.075, 0.06, 0.07, { to: 1.6, nu: 40 }); D.skin(wh, { ink: 1 }); this.loz(g, grn, V3(s * 0.035, 0.04, 0), V3(0, 0, 1), 0.11, 0.032, 6); }
      pod(U, s * 1.57, U.y(0.55), 0.09, 0.02, 'v', 5); pod(Fa, s * 1.3, Fa.y(0.55), 0.085, 0.019, 'v', 5);
      Fa.band(gD, Fa.y(0.08), 0.006, { off: 0.008 });
      B.hand(C, K, wh, { k: 1.1, kind: 'fist', dress: (g, kind, q, k) => { for (let i = 0; i < 4; i++) { const n = B.knuckle(k, q, kind, i, 3); E(g, gold, n.p.x, n.p.y, n.p.z, 0.007 * k, 0.009 * k, 0.007 * k); } } });
      const { T: Th, S: Sh } = B.leg(C, K, wh, { ink: 1.2, tint: sh }); pod(Th, 0.2 * s, Th.y(0.55), 0.1, 0.022, 'v', 5); pod(Sh, 0, Sh.y(0.6), 0.09, 0.019, 'v', 5);
      Sh.band(gD, Sh.y(0.1), 0.007, { off: 0.01 });
      B.foot(C, K, wh, { sole: X.std('#9aa6aa', { roughness: 0.6 }), w: 1.12, len: 1.02, h: 1.15, point: 0.3 });
      for (let i = 0; i < 4; i++) { const g = C[K].B.on(s * 1.2, 0.32 + i * 0.07, 0.004); mesh(new THREE.TorusGeometry(0.009, 0.0028, 6, 14), gold, g, 0, 0, 0.003); }
    }
    // the apron: a cloth panel before and behind, a big 3 on the front
    B.skirt(hp, cloth, { top: [0.13, 0.11], bot: [0.17, 0.15], y0: 0.03, y1: -0.3, a0: -0.95, a1: 0.95, n: 5, fold: 0.008, nu: 30, nv: 8 });
    B.skirt(hp, cloth, { top: [0.13, 0.11], bot: [0.17, 0.15], y0: 0.03, y1: -0.26, a0: Math.PI - 0.95, a1: Math.PI + 0.95, n: 5, fold: 0.008, nu: 30, nv: 8 });
    { const m = mesh(new THREE.PlaneGeometry(0.15, 0.17), this.threeMat(X.pal[1]), hp, 0, -0.14, 0.152); m.rotation.x = -0.13; m.renderOrder = 2; }
    { const c = mesh(new THREE.ConeGeometry(0.02, 0.09, 10), wh, hp, 0, -0.05, -d.pd * 0.8); c.rotation.x = -2.4; }
    C.hum.root.scale.setScalar(0.76);
    return B.done(C, { wrap: true, fields: { X, kit: 'ec3', kind: 'ec3', preview: { s: 0.72, y: 0.06 }, idle(t, dt) { ECM.pose3(this, 0, t, dt || 1 / 60); } } });
  },
  threeMat(col) {
    const k = 'three' + col; if (this[k]) return this[k];
    const t = Tex.make(128, 144, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = "900 132px 'Arial Black', Arial, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#11351a'; g.strokeText('3', w / 2, h / 2 + 6); g.fillStyle = col; g.fillText('3', w / 2, h / 2 + 6); }, { repeat: false });
    return (this[k] = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
  },
  pose3(m, act, t, dt) {
    if (!m.hum) return; const s = m.side || 1, mir = P => Pose3.mir(P, s); let P, rate = 16;
    const legs = { hipL: [-0.35, 0, 0.1], kneeL: [0.5], hipR: [0.15, 0, -0.1], kneeR: [0.3] };
    switch (act) {
      case 1: P = mir({ spine: [0.14, -0.4, 0], head: [-0.05, 0.32, 0], shR: [-1.62, 0, 0.12], elR: [-0.04], handR: [0.1, 0, 0], shL: [-0.7, 0, -0.3], elL: [-1.7], ...legs }); rate = 30; break;
      case 2: { const a = Math.sin(t * 46); P = { spine: [0.22, a * 0.16, 0], head: [-0.06, -a * 0.12, 0], shR: [-1.58, 0, 0.14 + 0.08 * a], elR: [a > 0 ? -0.04 : -1.3], shL: [-1.58, 0, -0.14 + 0.08 * a], elL: [a > 0 ? -1.3 : -0.04], ...legs }; rate = 46; break; }
      case 3: P = { spine: [0.18, 0, 0], head: [0.1, 0, 0], shR: [-1.35, 0, 0.42], elR: [-0.5], handR: [0.4, 0, -0.5], shL: [-1.35, 0, -0.42], elL: [-0.5], handL: [0.4, 0, 0.5], hipL: [-0.5, 0, 0.14], kneeL: [0.8], hipR: [-0.1, 0, -0.14], kneeR: [0.4] }; rate = 20; break;
      case 4: P = { spine: [0.05], head: [0.12], shR: [-1.2, 0, -0.75], elR: [-1.9], shL: [-1.2, 0, 0.75], elL: [-1.9], hipL: [-0.2, 0, 0.12], kneeL: [0.3], hipR: [-0.1, 0, -0.12], kneeR: [0.25] }; rate = 22; break;
      case 5: P = { spine: [0.6], head: [-0.35], shR: [-2.8, 0, 0.2], elR: [-0.3], shL: [-2.8, 0, -0.2], elL: [-0.3], hipL: [-0.9, 0, 0.2], kneeL: [1.4], hipR: [-0.6, 0, -0.2], kneeR: [1.2] }; rate = 26; break;
      default: P = SBody.stance('ec3', t);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
  },
  model(id, skin) { const m = id === 'ec1' ? this.act1(id, skin) : id === 'ec2' ? this.act2(id, skin) : this.act3(id, skin); return m; }
};
SBody.stands({
  // gliding: the arms held out under the wings of its collar, the legs trailing
  ec2: { L: [0.78, -0.24, 0.2, 0.6, -0.6, 0], R: [0.78, -0.24, 0.2, 0.6, -0.6, 0], hl: 'open', hr: 'open', j: { spine: [0.12], chest: [0.04], head: [0.12], hipL: [-0.35, 0, 0.1], kneeL: [0.7], hipR: [-0.12, 0, -0.1], kneeR: [0.4], footL: [0.4], footR: [0.3] } },
  // the little boxer: one fist up by the face, the other low, hunched forward
  ec3: { L: [-0.28, 0.16, 0.5, 1, -0.5, 0], R: [0.12, -0.5, 0.36, 1, -0.2, -0.5], hl: 'fist', hr: 'fist', j: { spine: [0.2, 0.12, 0], chest: [0.06], head: [-0.06, -0.1, 0.06], hipL: [-0.32, 0, 0.12], kneeL: [0.55], hipR: [0.04, 0, -0.08], kneeR: [0.25] } }
});
{
  // SBody.hook wraps a module's pose(); these three share one module, so each wraps its own
  const p2 = ECM.pose2, p3 = ECM.pose3;
  ECM.pose2 = function (m, act, t, dt) { const r = p2.apply(this, arguments); if (m && m.hands) SBody.acts(m, act, 'ec2', { 1: ['claw', 'claw'], 2: ['open', 'point'], 5: ['fist', 'fist'], 6: ['open', 'open'] }); return r; };
  ECM.pose3 = function (m, act, t, dt) { const r = p3.apply(this, arguments); if (m && m.hands) SBody.acts(m, act, 'ec3', { 3: ['splay', 'splay'], 4: ['fist', 'fist'] }); return r; };
}
{
  const mk0 = makeStand;
  makeStand = function (id, skin) { const d = STANDS[id]; if (d && d.feat === 'ec9') return ECM.model(id, skin); return mk0.apply(this, arguments); };
}

/* ---- poses of its own: ACT1 has no human body, so each one sets its shell and tail; ACT2 and ACT3 hold human ones ---- */
if (typeof JPB !== 'undefined') {
  const t1 = (q, m, rx, ry, rz, curl) => { q.set(m.body, [rx, ry, rz]); m.tail.forEach((S, i) => q.set(S.g, [S.b + curl * (0.4 + i / m.tail.length), 0, 0])); };
  JPB.FREE.ec1 = [
    { n: 'perch', fl: { x: 0.55, f: -0.1, y: 1.05 }, f: (q, m) => t1(q, m, 0.25, 0.5, 0.08, -0.08) },
    { n: 'coil', fl: { x: 0, f: -0.85, y: 0.95 }, f: (q, m) => t1(q, m, -0.2, 0, 0, -0.18) },
    { n: 'listen', fl: { x: 0.85, f: -0.3, y: 0.7, yaw: 0.5 }, f: (q, m) => t1(q, m, 0.1, 0, 0.45, 0.05) },
    { n: 'dangle', fl: { x: 0.8, f: -0.2, y: 1.35, tx: 0.4 }, f: (q, m) => t1(q, m, 0.6, 0, 0, 0.14) }
  ];
  const HIP = [0.1, -0.72, -0.06, 1, 0, -0.7];
  JPB.SIG.ec2 = [
    { n: 'manta', L: [0.95, 0.1, 0.0, 0.3, -1, 0], R: [0.95, 0.1, 0.0, 0.3, -1, 0], hd: ['open', 'open'], j: { spine: [-0.1], head: [0.15], hipL: [-0.4, 0, 0.1], kneeL: [0.9], hipR: [-0.2, 0, -0.1], kneeR: [0.6] }, fl: { x: 0, f: -0.85, y: 0.55 } },
    { n: 'sting', R: [0.18, 0.08, 0.97, 0.4, -1, -0.3], L: HIP, hd: ['open', 'point'], j: { spine: [0.04, 0.45, 0], head: [0.04, -0.4, 0.08], hipL: [-0.5, 0, 0.16], kneeL: [0.6], hipR: [0.3, 0, -0.16], kneeR: [0.2] }, fl: { x: 0.85, f: -0.1, y: 0.25 } },
    { n: 'hover', L: [-0.36, 0.32, 0.34, 0.4, -1, 0.3], R: [0.1, -0.7, 0.2, 1, 0, -0.6], hd: ['open', 'claw'], j: { spine: [0.2, 0.2, 0], head: [-0.1, -0.2, 0.1], hipL: [-0.9, 0, 0.2], kneeL: [1.5], hipR: [-0.3, 0, -0.1], kneeR: [1.0] }, fl: { x: 0.7, f: -0.4, y: 0.7 } }
  ].map(d => JPIK.build(d));
  JPB.SIG.ec3 = [
    { n: 'master', R: [-0.3, -0.1, 0.4, 1, -0.6, 0.1], L: [0.2, -0.8, -0.3, 1, 0, -0.7], hd: ['open', 'fist'], j: { spine: [0.55], head: [0.2], hipL: [-0.05], hipR: [0.05] }, fl: { x: 0.85, f: -0.05, gnd: 1 } },
    { n: 'squat', L: [-0.5, 0.08, 0.5, 1, -0.7, 0], R: [-0.5, 0.0, 0.52, 1, -0.7, 0], hd: ['fist', 'fist'], j: { spine: [0.32], head: [-0.15], hipL: [-1.9, 0.3, 0.45], kneeL: [2.4], hipR: [-1.9, -0.3, -0.45], kneeR: [2.4], footL: [0.4], footR: [0.4] }, fl: { x: 0.9, f: -0.1, y: -0.32, gnd: 1 } },
    { n: 'freeze', L: [-0.08, -0.25, 0.9, 0.5, -1, 0], R: [-0.08, -0.25, 0.9, 0.5, -1, 0], hd: ['splay', 'splay'], j: { spine: [0.22], head: [0.12], hipL: [-0.6, 0, 0.16], kneeL: [0.9], hipR: [0.2, 0, -0.16], kneeR: [0.2] }, fl: { x: 0.85, f: -0.05, gnd: 1 } },
    { n: 'guard', L: [-0.42, 0.22, 0.48, 1, -0.6, 0], R: [-0.42, 0.12, 0.54, 1, -0.6, 0], hd: ['fist', 'fist'], j: { spine: [0.14, 0.1, 0], head: [0.18], hipL: [-0.4, 0, 0.16], kneeL: [0.6], hipR: [0.2, 0, -0.16], kneeR: [0.3] }, fl: { x: 0.8, f: -0.2, gnd: 1 } }
  ].map(d => JPIK.build(d));
}
