'use strict';
/* =====================================================================
   echoes.js: ECHOES (Pinnacle), the Stand that grows up. Its bodies and
   the way they move; echoeskit.js has what they do.
     ACT1  a larva in three parts: a big domed shell for a head with a
           gold spike on top, gold ribbed blinkers over the face and a
           small beak below, two clawed arms, a round body, a black wheel
           either side at the back and a flat spotted ribbon of a tail
           that curls into a gold rattle and hook.
     ACT2  a child-sized humanoid: a big masked head with yellow eyes in
           a kite-shaped manta hood (S2 on the back), light armour plates
           with brown pods, hearts on its knees, white boots and a long
           tail with a kunai blade.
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
      s.rotation.x = o.bend(u); if (o.twist) s.rotation.y = o.twist;
      if (o.flat) {
        // a ribbon: wide across (x), thin through (z), spots on the +z face, the dark side on -z
        // each piece is a flattened tapering cylinder that runs into the next one, so the edges stay smooth
        const th = r * o.flat, rn = lerp(o.r0, o.r1, Math.pow(Math.min(1, (i + 1) / (o.n - 1)), o.p || 1)), cg = new THREE.CylinderGeometry(r, rn, len * 1.06, 22, 1, false);
        const c1 = mesh(cg, o.mat, s, 0, -len * 0.5, 0); c1.scale.z = o.flat;
        if (o.under) { const c2 = mesh(cg, o.under, s, -0.0, -len * 0.5, -th * 0.3); c2.scale.set(0.96, 0.99, o.flat * 0.75); }
        if (i === 0 || i === o.n - 1) { const e = SBody.E(s, o.mat, 0, i ? -len : 0, 0, i ? rn : r, (i ? rn : r) * 0.5, (i ? rn : r) * o.flat); e.scale.y = Math.max(0.004, e.scale.y); }
        if (o.spot) for (let k = 0; k < (o.spots || 2); k++) { const x = (R() - 0.5) * 1.3 * r, q = grp(s, x, -len * (0.15 + R() * 0.7), th * Math.sqrt(Math.max(0, 1 - (x / r) ** 2)) * 0.97); q.rotation.z = (R() - 0.5) * 2.4; SBody.E(q, o.spot, 0, 0, 0, r * (0.2 + R() * 0.18), len * (0.22 + R() * 0.25), th * 0.16); }
        L.push({ g: s, len, r, b: s.rotation.x, tw: s.rotation.y }); g = s; pl = len; continue;
      }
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

  /* ---------------- ACT1 ----------------
     A three-part alien larva. The big front part is the head: a domed shell with a gold
     spike through a ring on top and a wavy rim, two thick gold ribbed blinkers across the
     face and only a small beak (pink mouth) showing under them, two shelled arms. Then a
     round shelled body with a dark belly, then the back part with a black wheel either side.
     The tail is a long flat ribbon, green with dark swirls on top and dark brown underneath,
     ending in a gold rattle that curls like a hook. */
  act1(id, skin) {
    const X = this.mats(id, skin), B = SBody, E = B.E, root = new THREE.Group(), body = grp(root, 0, 0, 0); body.scale.setScalar(1.25);
    const beak = X.std(SF.mix(X.pal[1], '#f6dc8e', 0.5), { roughness: 0.35, metalness: 0.2 }), camo = X.std(SF.mix(X.pal[0], '#021a08', 0.72), { roughness: 0.5 }), brn = X.std(SF.mix(X.pal[0], '#2a1206', 0.82), { roughness: 0.6, side: THREE.DoubleSide });
    // 1 the head: a big shell, tipped back so the face shows under its front rim
    const hd = grp(body, 0, 0.03, 0.1);
    const sh = grp(hd, 0, 0.0, -0.01); sh.rotation.x = -0.32;
    const D = B.dome(sh, 0.25, 0.22, 0.27, { to: 1.86, nu: 64, nv: 24, f: (a, v) => 0.05 * Math.sin(a * 7) * Math.pow(1 - v, 4) + 0.025 * Math.exp(-((Math.sin(a) / 0.14) ** 2)) * v * v });
    D.skin(X.a, { ink: 1.1, tint: (a, v) => [X.aD.color, 0.55 * B.ss(0.3, 0.0, v)] });
    D.band(X.aD, 0.01, 0.012, { off: 0.0 });
    // a paler cap on top and the seams running down from it
    { const P = []; for (let i = 0; i < 24; i++) P.push([-Math.PI + i / 24 * TAU, 0.72]); D.line(X.aD, P, 0.006, { off: 0.003, closed: true }); }
    D.shell(X.aL, 0.74, 1, { off: 0.006, nu: 40, nv: 8 });
    for (const a of [0.5, 1.6, 2.6, -0.5, -1.6, -2.6]) D.line(X.aD, [[a, 0.12], [a * 1.02, 0.4], [a, 0.7]], 0.006, { off: 0.003 });
    { const g = D.on(Math.PI * 0.96, 0.84, 0); mesh(new THREE.TorusGeometry(0.04, 0.014, 8, 22), X.gold, g, 0, 0, 0.006); E(g, X.dark, 0, 0, 0.0, 0.034, 0.034, 0.012); const c = mesh(new THREE.ConeGeometry(0.032, 0.15, 16), X.gold, g, 0, 0, 0.075); c.rotation.x = Math.PI / 2; }
    // the face under the rim: a dark head, the two ribbed blinkers meeting over the middle, the beak below them
    const face = grp(hd, 0, -0.07, 0.06);
    E(face, X.aD, 0, 0, 0, 0.17, 0.1, 0.15);
    for (const s of [1, -1]) {
      const P = [V3(s * 0.012, 0.012, 0.16), V3(s * 0.07, 0.016, 0.15), V3(s * 0.13, 0.016, 0.11), V3(s * 0.175, 0.012, 0.045)];
      B.ribs(face, X.gold, P, 0.05, 7, { k: u => 0.86 + 0.14 * Math.sin(Math.PI * u) });
      const g = grp(face, s * 0.188, 0.012, 0.03); g.rotation.y = s * 1.15; E(g, X.goldD, 0, 0, 0, 0.044, 0.044, 0.014); E(g, X.dark, 0, 0, 0.008, 0.024, 0.024, 0.01);
    }
    const bk = grp(face, 0, -0.06, 0.14); bk.rotation.x = 0.25;
    E(bk, beak, 0, 0.012, 0.02, 0.05, 0.026, 0.055); E(bk, beak, 0, -0.026, 0.012, 0.042, 0.018, 0.045);
    E(bk, X.c, 0, -0.008, 0.024, 0.038, 0.016, 0.042); E(bk, X.dark, 0, -0.006, 0.05, 0.026, 0.008, 0.018);
    // two shelled arms that come out from under the head, gold joints, three clawed fingers
    const arms = [];
    for (const s of [1, -1]) {
      const U = grp(hd, s * 0.15, -0.1, 0.04); U.rotation.set(-0.6, 0, s * 0.3); E(U, X.gold, 0, 0, 0, 0.03, 0.03, 0.03);
      E(U, X.a, 0, -0.05, 0, 0.024, 0.05, 0.024); mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 14), X.gold, U, 0, -0.08, 0).rotation.x = Math.PI / 2;
      const F = grp(U, 0, -0.1, 0); F.rotation.x = -0.9; E(F, X.gold, 0, 0, 0, 0.025, 0.025, 0.025);
      E(F, X.a, 0, -0.05, 0, 0.021, 0.05, 0.021); for (const y of [-0.03, -0.075]) mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 14), X.gold, F, 0, y, 0).rotation.x = Math.PI / 2;
      const hn = grp(F, 0, -0.1, 0); E(hn, X.a, 0, 0, 0, 0.026, 0.02, 0.022);
      for (let k = 0; k < 3; k++) { const q = grp(hn, (k - 1) * 0.016, -0.014, 0.006); q.rotation.set(-0.35, 0, (k - 1) * 0.3); E(q, X.a, 0, -0.016, 0, 0.007, 0.018, 0.007); const c = mesh(new THREE.ConeGeometry(0.006, 0.02, 8), X.gold, q, 0, -0.04, 0.002); c.rotation.x = Math.PI; }
      arms.push({ U, F, s });
    }
    // 2 the body: a round shelled middle with a dark belly, a ring of skin between it and the head
    mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 28), X.aD, body, 0, -0.03, -0.08).rotation.x = Math.PI / 2 - 0.4;
    const mid = grp(body, 0, -0.04, -0.17);
    const M2 = B.dome(mid, 0.155, 0.13, 0.14, { to: 2.4, nu: 40, nv: 16 }); M2.skin(X.a, { ink: 1.1, tint: (a, v) => [X.aD.color, 0.6 * B.ss(0.35, 0.0, v)] }); M2.band(X.aD, 0.5, 0.006, { off: 0.003 });
    E(mid, X.aD, 0, -0.06, 0.01, 0.13, 0.07, 0.12);
    // 3 the back: a smaller shelled part, a black wheel either side on a steel axle
    const rear = grp(body, 0, -0.03, -0.32);
    mesh(new THREE.TorusGeometry(0.085, 0.018, 8, 24), X.aD, body, 0, -0.03, -0.26).rotation.x = Math.PI / 2 - 0.3;
    const M3 = B.dome(rear, 0.12, 0.105, 0.12, { to: 2.5, nu: 36, nv: 14 }); M3.skin(X.a, { ink: 1.1, tint: (a, v) => [X.aD.color, 0.6 * B.ss(0.35, 0.0, v)] });
    E(rear, X.aD, 0, -0.05, 0, 0.1, 0.06, 0.1);
    const wheels = [];
    for (const s of [1, -1]) {
      const g = grp(rear, s * 0.13, -0.03, 0.0); g.rotation.z = Math.PI / 2; const w = grp(g); wheels.push(w);
      mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.055, 26), X.rub, w); for (const y of [-0.028, 0.028]) mesh(new THREE.TorusGeometry(0.062, 0.01, 6, 26), X.rub, w, 0, y, 0).rotation.x = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 16), X.steel, w, 0, s * 0.004, 0); mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.1, 10), X.steel, g, 0, s * 0.03, 0);
      for (let k = 0; k < 6; k++) mesh(roundedBox(0.01, 0.058, 0.008, 0.002), X.dark, w, Math.cos(k / 6 * TAU) * 0.066, 0, Math.sin(k / 6 * TAU) * 0.066).rotation.y = -k / 6 * TAU;
    }
    // the tail: a wide flat ribbon up out of the back, arching over and down, the rattle at the end
    const tb = grp(rear, 0, 0.02, -0.1); tb.rotation.x = 2.45;
    const tail = this.tail(tb, { n: 22, l0: 0.072, l1: 0.052, r0: 0.095, r1: 0.03, p: 0.9, flat: 0.3, mat: X.a, under: brn, spot: camo, spots: 3, seed: 11, twist: 0.055, bend: u => -0.1 - 0.16 * u });
    { const e = tail.end; let q = e;
      for (let i = 0; i < 5; i++) { q = grp(q, 0, i ? -0.032 + i * 0.002 : -0.012, 0); q.rotation.x = i ? -0.34 : 0; const k = 0.03 - i * 0.003; E(q, X.gold, 0, -0.014, 0, k, 0.02, k * 0.9); mesh(new THREE.TorusGeometry(k * 0.9, 0.006, 6, 16), X.goldD, q, 0, -0.002, 0).rotation.x = Math.PI / 2; }
      const b = grp(q, 0, -0.045, 0); E(b, X.gold, 0, 0, 0, 0.034, 0.042, 0.032); E(b, X.aL, -0.012, 0.012, 0.022, 0.008, 0.012, 0.004);
      B.horn(b, X.gold, [V3(0, -0.02, 0), V3(0, -0.06, 0.01), V3(0, -0.075, 0.045), V3(0, -0.06, 0.075)], 0.018, 0.003, { p: 1.1 }); }
    root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
    return { root, kit: 'ec1', kind: 'ec1', X, body, shell: sh, face, arms, wheels, tail, tb, preview: { s: 1.05, y: -0.02 }, idle(t, dt) { ECM.pose1(this, 0, t, dt || 1 / 60); } };
  },
  pose1(m, act, t, dt) {
    const b = m.body, k = 1 - Math.exp(-10 * dt), tgt = act === 1 ? [0.35, 0, 0] : act === 2 ? [0.22, 0, 0] : act === 3 ? [-0.3, 0, 0] : act === 4 ? [0.05, Math.sin(t * 3) * 0.5, 0] : act === 5 ? [-0.45, 0, 0.3] : [0.06 * Math.sin(t * 1.3), 0.12 * Math.sin(t * 0.6), 0.05 * Math.sin(t * 0.9)];
    b.rotation.x = lerp(b.rotation.x, tgt[0], k); b.rotation.y = lerp(b.rotation.y, tgt[1], k); b.rotation.z = lerp(b.rotation.z, tgt[2], k);
    b.position.y = Math.sin(t * 2.1) * 0.03 + (act === 3 ? Math.sin(t * 40) * 0.01 : 0);
    for (const w of m.wheels) w.rotation.y += dt * (act ? 16 : 2.5);
    for (const A of m.arms) { const r = act === 2 ? -1.4 : act === 3 ? -0.2 : -0.6 + 0.12 * Math.sin(t * 2 + A.s); A.U.rotation.x = lerp(A.U.rotation.x, r, k); A.F.rotation.x = lerp(A.F.rotation.x, act === 2 ? -0.2 : -0.9, k); }
    if (act === 1) this.wave(m.tail, t, { w: 22, amp: 0.36, ph: 0.75, curl: 0.05, side: 0.03 });
    else if (act === 3) this.wave(m.tail, t, { w: 9, amp: 0.2, ph: 0.4, curl: -0.05, side: 0.03 });
    else this.wave(m.tail, t, { w: 2.2, amp: 0.08, side: 0.03 });
  },

  /* a raised heart (the knee caps): a shape on the xy plane, extruded a little */
  heart() {
    if (this._heart) return this._heart;
    const s = new THREE.Shape(); s.moveTo(0, -1); s.bezierCurveTo(0.25, -0.72, 1, -0.38, 1, 0.18); s.bezierCurveTo(1, 0.74, 0.36, 0.98, 0, 0.5); s.bezierCurveTo(-0.36, 0.98, -1, 0.74, -1, 0.18); s.bezierCurveTo(-1, -0.38, -0.25, -0.72, 0, -1);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.2, bevelSegments: 4, curveSegments: 14 }); g.center();
    return (this._heart = g);
  },
  /* the letters on the back of ACT2's collar */
  textMat(txt, col, line) {
    const k = 'txt' + txt + col; if (this[k]) return this[k];
    const t = Tex.make(256, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = "900 132px 'Arial Black', Arial, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = line; g.strokeText(txt, w / 2, h / 2 + 6); g.fillStyle = col; g.fillText(txt, w / 2, h / 2 + 6); }, { repeat: false });
    return (this[k] = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.4, metalness: 0.3, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide }));
  },
  /* ACT2's high collar: one sheet from the left wing tip, up over the back of the head,
     down to the right wing tip. a runs across it (-PI at the left tip, PI at the right),
     v from the lower edge (0, over the shoulders and upper back) to the upper edge (1) */
  collar(par, top, bot, cup) {
    const mir = H => [...H.slice(1).reverse().map(p => V3(-p.x, p.y, p.z)), ...H], T = new THREE.CatmullRomCurve3(mir(top), false, 'centripetal'), Bc = new THREE.CatmullRomCurve3(mir(bot), false, 'centripetal'), q = V3(), w = V3();
    return new SSurf(par, (a, v) => { const t = clamp((a / Math.PI + 1) / 2, 0, 1), u = Math.abs(a / Math.PI); Bc.getPoint(t, q); T.getPoint(t, w); q.lerp(w, v); q.z -= cup * Math.sin(Math.PI * v) * (1 - u * u); return [q.x, q.y, q.z]; }, { nu: 90, nv: 22 });
  },

  /* ---------------- ACT2 ----------------
     A standing raccoon of a kid, much smaller than ACT1 in the story: a big head in a high
     collar that spreads into two pointed manta wings, armour all over with brown striped
     pods, raccoon hands, white hearts on its knees, white pointed boots, and a long tail
     (green on top, black underneath) with a kunai stinger it can throw. */
  act2(id, skin) {
    const X = this.mats(id, skin), B = SBody, E = B.E, C = B.rig({ height: 0.84, bulk: 1.2, chestW: 1.06, arm: 0.94, leg: 0.9, headScale: 1.68 }), J = C.J, d = C.d, r = C.r, hp = J.hips; C.mus = 0.35;
    const dk = new THREE.Color(SF.mix(X.pal[0], '#06200c', 0.66)), sh = (a, v) => [dk, 0.45 * Math.max(0, -Math.cos(a))];
    const brn = X.std(SF.mix(X.pal[1], '#5a3210', 0.35), { roughness: 0.38, metalness: 0.22, emissive: X.pal[1], emissiveIntensity: 0.05 }), brnD = X.std(SF.mix(X.pal[1], '#2a1404', 0.6), { roughness: 0.5 });
    const eyeM = X.std(SF.mix(X.pal[1], '#ffe23a', 0.6), { emissive: '#f2c62a', emissiveIntensity: 0.4, roughness: 0.3, metalness: 0.3 }), mask = X.std(SF.mix(X.pal[0], '#020a04', 0.82), { roughness: 0.4 }), pur = X.std('#7a52d6', { emissive: '#5a2fb8', emissiveIntensity: 0.25, roughness: 0.3, metalness: 0.3 });
    const pod = (S, a, v, len, R, n = 5, mat = brn) => { const p = S.p(a, v, R * 0.5), q = S.p(a, Math.min(1, v + 0.02)).sub(S.p(a, Math.max(0, v - 0.02))); return this.loz(S.par, mat, p, q, len, R, n); };
    // a chunky armoured body: a pointed plate down the chest, brown under it, a striped pod at the crotch
    const T = B.torso(C, X.a, { ink: 1.2, waist: 0.82, chest: 1.0, abs: 0.2, pecs: 0.35, tint: sh }); B.neck(C, mask, { k: 1.05 }); B.pelvis(C, X.a, { tint: sh });
    T.shell(X.aL, 0.62, 0.97, { a0: t => -lerp(0.06, 0.62, t), a1: t => lerp(0.06, 0.62, t), off: 0.016, nu: 24, nv: 14, e: 0.2 });
    T.shell(X.aL, 0.7, 0.97, { a0: 0.75, a1: 1.45, off: 0.012, nu: 14, nv: 10, e: 0.3 }); T.shell(X.aL, 0.7, 0.97, { a0: -1.45, a1: -0.75, off: 0.012, nu: 14, nv: 10, e: 0.3 });
    T.shell(brn, 0.49, 0.6, { a0: -1.35, a1: 1.35, off: 0.01, nu: 30, nv: 6, e: 0.2 }); for (let i = -3; i <= 3; i++) T.L(brnD, [[i * 0.17, 0.51], [i * 0.17, 0.6]], 0.005, { off: 0.012 });
    this.loz(hp, brn, V3(0, -0.05, d.pd * 0.52), V3(0, 1, -0.25), 0.16, 0.04, 5);
    // the collar: rises behind the head to a point, spreads into the two wing tips over the shoulders
    const hy = 0.055 + r * 1.02, top = [V3(0, hy + r * 1.78, -r * 0.5), V3(r * 0.55, hy + r * 1.46, -r * 0.42), V3(r * 1.25, hy + r * 0.8, -r * 0.14), V3(0.42, hy - r * 0.1, 0.0), V3(0.64, -0.05, 0.05)], bot = [V3(0, -0.12, -0.2), V3(0.1, -0.02, -0.17), V3(0.2, 0.0, -0.1), V3(0.34, -0.02, -0.02), V3(0.64, -0.05, 0.05)];
    const CO = this.collar(J.chest, top, bot, 0.05);
    CO.skin(X.a, { ink: 0.8, tint: (a, v) => [dk, 0.5 * B.ss(0.5, 0.0, v)] });
    const rim = v => { const P = []; for (let i = 0; i <= 60; i++) P.push([-Math.PI + i / 60 * TAU, v]); return P; };
    CO.line(X.aL, rim(1), 0.012, { off: 0 }); CO.line(X.aD, rim(0), 0.01, { off: 0 });
    const front = (a, v, off) => { const n = CO.n(a, v); if (n.z < 0) n.negate(); return CO.p(a, v).addScaledVector(n, off); };
    for (const s of [1, -1]) {
      // a striped brown pod lying along each wing, and a smaller one nearer the head
      const a = s * Math.PI * 0.66, p = front(a, 0.5, 0.02), q = front(a + s * 0.25, 0.5, 0.02).sub(front(a - s * 0.25, 0.5, 0.02));
      this.loz(J.chest, brn, p, q, 0.13, 0.032, 6);
      const p2 = front(s * Math.PI * 0.4, 0.45, 0.016), q2 = front(s * Math.PI * 0.4, 0.6, 0.016).sub(front(s * Math.PI * 0.4, 0.3, 0.016));
      this.loz(J.chest, brn, p2, q2, 0.08, 0.022, 4);
    }
    { const n = CO.n(0, 0.55); if (n.z > 0) n.negate(); const p = CO.p(0, 0.55).addScaledVector(n, 0.006), m = mesh(new THREE.PlaneGeometry(0.19, 0.12), this.textMat('S2', SF.mix(X.pal[1], '#ffe9a8', 0.3), '#1a1206'), J.chest, p.x, p.y, p.z); m.lookAt(J.chest.localToWorld(p.clone().add(n))); m.renderOrder = 2; }
    // the big head: a green helmet with a gold-brown oval on the brow, a dark face with striped yellow eyes, a nose and a little robot mouth
    const F = B.head(C, X.a, { k: 1, w: 1.02, top: 1.24, jaw: 0.84, chin: 0.35, nose: 0, lips: 0, brow: 0.15, socket: 0.25, ears: false, hollow: 0.1, cheek: 0.4, ex: 0.36, ey: 0.06, tint: (a, v, x, y, z) => { const X0 = Math.abs(x) / r, Y0 = y / r; return [mask.color, z > 0 ? B.ss(0.42, 0.28, Y0) * B.ss(0.86, 0.66, X0 + Math.max(0, 0.2 - Y0) * 0.25) : 0]; } }), H = C.H;
    F.L(X.aL, [[-0.88, -0.75], [-0.8, -0.1], [-0.66, 0.32], [-0.3, 0.42], [0, 0.44], [0.3, 0.42], [0.66, 0.32], [0.8, -0.1], [0.88, -0.75]], 0.03, { off: 0.012 });
    { const g = F.at(0, 0.8, 0.02); E(g, brnD, 0, 0, 0, 0.36 * r, 0.54 * r, 0.08 * r); E(g, X.gold, -0.05 * r, 0.03 * r, 0.05 * r, 0.22 * r, 0.44 * r, 0.06 * r); E(g, brn, 0.12 * r, -0.03 * r, 0.06 * r, 0.14 * r, 0.4 * r, 0.05 * r); }
    for (const s of [1, -1]) {
      const p = F.P(s * 0.38, 0.08, 0.07), q = F.P(s * 0.52, 0.2, 0.07).sub(F.P(s * 0.24, -0.02, 0.07));
      E(F.at(s * 0.38, 0.08, 0.0), mask, 0, 0, 0, 0.24 * r, 0.14 * r, 0.06 * r).rotation.z = s * 0.55;
      this.loz(H, eyeM, p, q, 0.34 * r, 0.12 * r, 5);
    }
    this.loz(H, X.aL, F.P(0, -0.2, 0.08), F.P(0, -0.1, 0.08).sub(F.P(0, -0.3, 0.08)), 0.2 * r, 0.07 * r, 3);
    { const g = F.at(0, -0.5, 0.04); mesh(roundedBox(0.26 * r, 0.12 * r, 0.06 * r, 0.03 * r), X.aD, g); for (const x of [-0.08, -0.027, 0.027, 0.08]) mesh(roundedBox(0.022 * r, 0.09 * r, 0.04 * r, 0.008 * r), X.aL, g, x * r, 0, 0.022 * r); }
    // arms: thick and armoured, striped pods on the shoulder and forearm, little raccoon hands
    for (const K of ['L', 'R']) {
      const s = K === 'L' ? 1 : -1, { U, F: Fa } = B.arm(C, K, X.a, { k: 1.18, hk: 0.95, ink: 1.1, tint: sh });
      U.shell(X.aL, U.y(1.0), U.y(0.45), { off: 0.016, nu: 30, nv: 10, e: 0.3 }); pod(U, s * 1.4, U.y(0.62), 0.1, 0.026);
      Fa.shell(X.aL, Fa.y(0.88), Fa.y(0.2), { off: 0.014, nu: 30, nv: 12, e: 0.25 }); pod(Fa, s * 1.3, Fa.y(0.5), 0.09, 0.022);
      B.hand(C, K, X.a, { k: 0.92, kind: 'splay', dress: (g, kind, q, k) => { for (let i = 0; i < 4; i++) { const n = B.knuckle(k, q, kind, i, 3); E(g, X.dark, n.p.x, n.p.y, n.p.z, 0.005 * k, 0.008 * k, 0.005 * k); } } });
      // thick thighs, a white heart on each knee, green shins, white pointed boots
      const { T: Th, S: Sh } = B.leg(C, K, X.a, { k: 1.22, ink: 1.1, tint: sh });
      Th.shell(X.aL, Th.y(0.92), Th.y(0.3), { a0: -1.2, a1: 1.2, off: 0.016, nu: 24, nv: 12, e: 0.25 }); pod(Th, s * 1.5, Th.y(0.5), 0.1, 0.024);
      { const g = grp(J['knee' + K], 0, 0.02, d.sr * 1.3); const m = mesh(this.heart(), X.white, g); m.scale.setScalar(0.034); m.rotation.x = -0.15; }
      Sh.shell(X.aL, Sh.y(0.85), Sh.y(0.4), { a0: -1.0, a1: 1.0, off: 0.012, nu: 20, nv: 10, e: 0.3 });
      B.foot(C, K, X.white, { sole: X.steel, w: 1.05, len: 1.0, h: 1.15, point: 0.9 });
    }
    // the tail: out of the small of the back, thick, black underneath, green on top, the kunai at the end
    const tb = grp(hp, 0, -0.05, -d.pd * 0.55); tb.rotation.x = 0.5;
    const tail = this.tail(tb, { n: 18, l0: 0.13, l1: 0.085, r0: 0.07, r1: 0.022, p: 0.8, mat: X.a, under: X.dark, seed: 5, bend: u => 0.02 + 0.16 * u });
    { const e = tail.end; for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.02 - i * 0.002, 0.008, 7, 16), pur, e, 0, -0.012 - i * 0.016, 0).rotation.x = Math.PI / 2;
      E(e, pur, 0, -0.03, 0, 0.016, 0.03, 0.016); mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 14), X.gold, e, 0, -0.066, 0).rotation.x = Math.PI / 2;
      const k = mesh(new THREE.OctahedronGeometry(0.085, 0), X.gold, e, 0, -0.17, 0); k.scale.set(0.62, 1.4, 0.2); const k2 = mesh(new THREE.OctahedronGeometry(0.085, 0), X.goldD, e, 0, -0.17, 0); k2.scale.set(0.2, 1.3, 0.32); }
    C.hum.root.scale.setScalar(0.86);
    return B.done(C, { wrap: true, live: [tb, ...tail.map(q => q.g), tail.end], fields: { X, kit: 'ec2', kind: 'ec2', tail, tb, preview: { s: 0.66, y: 0.12 }, idle(t, dt) { ECM.pose2(this, 0, t, dt || 1 / 60); } } });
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
    if (m.tail) this.wave(m.tail, t, act === 1 ? { w: 26, amp: 0.5, ph: 0.6, curl: -0.08 } : act === 2 ? { w: 14, amp: 0.3, ph: 0.5, curl: 0.04 } : { w: 1.8, amp: 0.1, side: 0.035 });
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
  // floating like the art: arms out and down, little raccoon fingers spread, knees a bit bent, toes pointing down
  ec2: { L: [0.58, -0.68, 0.16, 0.2, 0.3, -1], R: [0.58, -0.68, 0.16, 0.2, 0.3, -1], hl: 'splay', hr: 'splay', j: { spine: [0.04], chest: [0.02], head: [0.06], hipL: [-0.3, 0, 0.16], kneeL: [0.55], hipR: [-0.18, 0, -0.16], kneeR: [0.45], footL: [0.55], footR: [0.5] } },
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
  const t1 = (q, m, rx, ry, rz, curl) => { q.set(m.body, [rx, ry, rz]); m.tail.forEach((S, i) => q.set(S.g, [S.b + curl * (0.4 + i / m.tail.length), S.tw || 0, 0])); };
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
