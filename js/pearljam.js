'use strict';
/* =====================================================================
   pearljam.js: PEARL JAM (Epic).
   A cook's Stand, not a fighter. A little crowd of tomato-shaped critters:
   glossy red bodies with a yellow cap running down in drips, a cream mask
   round green eyes and a wide mouth, a long striped green stem with a red
   bead on top, and little green arms. One big one and four small ones.
   It never hurts anyone.
     M1 A word from the chef: a compliment, or which dish to try first.
     1  Caprese Salad            2  Spaghetti alla Puttanesca
     3  Cold Popsicle            4  Lamb Chop with Apple Sauce
   Each dish is whipped up in a moment in front of you and thrown. Whoever
   it hits eats it: other players, people in the street, Howler. A dish
   that lands stays on the ground for a while and anyone can eat it (E),
   you too. The body reacts first, then the cure. The game doesn't warn
   anyone what the reaction is.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.pj = {
  name: 'Pearl Jam', rarity: 'epic', pal: ['#e2432a', '#5fae3a', '#f4b23c'], feat: 'pj9', kit: 'pj', cry: 'PEARL JAM!', ability: 'Healing Cuisine',
  front: [], lift: 1.18, stealthOk: true,
  desc: "A little crowd of tomato chefs that never hurts anyone. Click: a word from the chef. 1 Caprese Salad, 2 Spaghetti alla Puttanesca, 3 Cold Popsicle, 4 Lamb Chop with Apple Sauce: each dish is cooked in a moment and thrown. Whoever it hits eats it, friend or foe. A dish that lands can be eaten by anyone with E, you included. Every dish cures something. Trust the chef."
};
if (!ARROW_POOL.includes('pj')) ARROW_POOL.push('pj');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.pj = '#e2432a';
const _pjV = new THREE.Vector3(), _pjW = new THREE.Vector3();

/* the menu: what each dish is called, its key and cooldown, and what the chef plates on it */
const PJ_DISH = {
  salad: { n: 'Caprese Salad', cd: 'pj1', cdT: 9, fx: 'itch' },
  pasta: { n: 'Spaghetti alla Puttanesca', cd: 'pj2', cdT: 12, fx: 'teeth' },
  pop: { n: 'Cold Popsicle', cd: 'pj3', cdT: 14, fx: 'cry' },
  lamb: { n: 'Lamb Chop with Apple Sauce', cd: 'pj4', cdT: 28, fx: 'guts' }
};
const PJ_IDS = ['salad', 'pasta', 'pop', 'lamb'];
/* the chef's words: advice on what to eat first, and compliments */
const PJ_LINES = [
  'Start with the salad. The cheese goes with the tomato, always.',
  'You look tired. Have the popsicle first.',
  'Your shoulders are tight. Try the Caprese.',
  'The pasta is spicy. Eat it anyway.',
  'Save room for the lamb.',
  'Wash your hands before you eat.',
  'Chew slowly. Let us do our work.',
  'Your palm says you work too hard.',
  'What a strong jaw you have.',
  'You have a very kind face.',
  'Magnifico! You have excellent taste.',
  'Such good posture today.',
  'A popsicle after the pasta. Trust me.',
  'You deserve a good meal.'
];

/* ======================= the critters ======================= */
const PJM = {
  U: null,
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.02 }, o || {}));
    return {
      M, pal,
      body: std(pal[0], { emissive: pal[0], emissiveIntensity: 0.12, roughness: 0.28 }),
      cap: std(pal[2], { emissive: pal[2], emissiveIntensity: 0.12, roughness: 0.34 }),
      green: std(pal[1], { emissive: pal[1], emissiveIntensity: 0.1, roughness: 0.5 }),
      green2: std(SF.mix(pal[1], '#1d4a10', 0.45), { roughness: 0.5 }),
      mask: std('#f3ead2', { roughness: 0.42 }),
      eye: std('#d6ef6a', { emissive: '#b6d83a', emissiveIntensity: 0.4, roughness: 0.3 }),
      pupil: std('#24420f', { roughness: 0.3 }),
      mouth: std('#3a0c08', { roughness: 0.6 }),
      tongue: std('#86d24c', { roughness: 0.5 }),
      jewel: std('#d8262a', { emissive: '#d8262a', emissiveIntensity: 0.35, roughness: 0.18, metalness: 0.2 }),
      jring: std('#f2a23a', { roughness: 0.3, metalness: 0.35 })
    };
  },
  /* one critter, radius r, facing +z */
  critter(X, r) {
    const U = this.U || (this.U = new THREE.SphereGeometry(1, 20, 14));
    const g = new THREE.Group(), body = grp(g);
    const E = (par, mat, x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0) => { const o = mesh(U, mat, par, x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(ax, ay, az); o.castShadow = false; o.receiveShadow = false; return o; };
    // a round body a little wider at the top, coming to a soft point underneath
    E(body, X.body, 0, 0, 0, r, r * 0.9, r * 0.95);
    E(body, X.body, 0, -r * 0.5, r * 0.06, r * 0.6, r * 0.56, r * 0.58);
    // the yellow cap, running down the sides in drips
    const cap = mesh(new THREE.SphereGeometry(r * 1.02, 22, 10, 0, TAU, 0, Math.PI * 0.34), X.cap, body, 0, 0, 0); cap.castShadow = false;
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU + 0.3, L = 0.22 + ((i * 7) % 5) * 0.07, th = Math.PI * 0.34 + L * 0.5;
      const p = V3(Math.sin(th) * Math.sin(a), Math.cos(th), Math.sin(th) * Math.cos(a)).multiplyScalar(r * 0.985);
      const tg = V3(Math.cos(th) * Math.sin(a), -Math.sin(th), Math.cos(th) * Math.cos(a)).normalize();
      const d = E(body, X.cap, p.x, p.y, p.z, r * 0.1, r * L * 0.55, r * 0.1); d.quaternion.setFromUnitVectors(V3(0, 1, 0), tg);
      const end = V3(Math.sin(th + L * 0.5) * Math.sin(a), Math.cos(th + L * 0.5), Math.sin(th + L * 0.5) * Math.cos(a)).multiplyScalar(r * 0.98);
      E(body, X.cap, end.x, end.y, end.z, r * 0.11, r * 0.11, r * 0.11);
    }
    // the mask: almond eyes ringed in cream, and a wide cream-lipped mouth
    for (const s of [-1, 1]) {
      E(body, X.mask, s * 0.33 * r, 0.14 * r, 0.84 * r, 0.22 * r, 0.3 * r, 0.1 * r, 0, s * 0.38, s * -0.5);
      E(body, X.eye, s * 0.345 * r, 0.14 * r, 0.9 * r, 0.15 * r, 0.22 * r, 0.06 * r, 0, s * 0.38, s * -0.5);
      E(body, X.pupil, s * 0.355 * r, 0.14 * r, 0.945 * r, 0.04 * r, 0.12 * r, 0.03 * r, 0, s * 0.38, s * -0.5);
    }
    const mouth = grp(body, 0, -0.34 * r, 0.82 * r);
    const lip = mesh(new THREE.TorusGeometry(0.25 * r, 0.075 * r, 8, 22), X.mask, mouth, 0, 0, 0); lip.scale.set(1.2, 0.85, 1); lip.castShadow = false;
    E(mouth, X.mouth, 0, 0, 0.01 * r, 0.27 * r, 0.18 * r, 0.06 * r);
    E(mouth, X.tongue, 0, -0.08 * r, 0.03 * r, 0.14 * r, 0.06 * r, 0.05 * r);
    for (let i = 0; i < 5; i++) { const t = mesh(new THREE.BoxGeometry(0.06 * r, 0.07 * r, 0.03 * r), X.mask, mouth, (i - 2) * 0.075 * r, 0.12 * r, 0.03 * r); t.castShadow = false; }
    // the long striped stem with a red bead on top, leaning back a little
    const stem = grp(body, 0, r * 0.82, -r * 0.05); stem.rotation.x = -0.22;
    const sh = mesh(new THREE.CylinderGeometry(r * 0.13, r * 0.24, r * 1.15, 12), X.green, stem, 0, r * 0.55, 0); sh.castShadow = false;
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, st = mesh(new THREE.BoxGeometry(r * 0.05, r * 1.1, r * 0.05), X.green2, stem, Math.sin(a) * r * 0.17, r * 0.55, Math.cos(a) * r * 0.17); st.rotation.set(Math.cos(a) * 0.09, 0, -Math.sin(a) * 0.09); st.castShadow = false; }
    E(stem, X.green2, 0, r * 1.14, 0, r * 0.17, r * 0.07, r * 0.17);
    E(stem, X.jewel, 0, r * 1.27, 0, r * 0.15, r * 0.13, r * 0.15);
    const ring = mesh(new THREE.TorusGeometry(r * 0.15, r * 0.035, 6, 16), X.jring, stem, 0, r * 1.25, 0); ring.rotation.x = Math.PI / 2; ring.castShadow = false;
    // little green arms with three-fingered hands
    const arms = [];
    for (const s of [-1, 1]) {
      const sh2 = grp(body, s * 0.86 * r, -0.12 * r, 0.12 * r);
      const up = mesh(new THREE.CylinderGeometry(0.075 * r, 0.085 * r, 0.5 * r, 8), X.green, sh2, 0, -0.25 * r, 0); up.castShadow = false;
      const el = grp(sh2, 0, -0.5 * r, 0);
      const lo = mesh(new THREE.CylinderGeometry(0.07 * r, 0.075 * r, 0.42 * r, 8), X.green, el, 0, -0.21 * r, 0); lo.castShadow = false;
      const hd = grp(el, 0, -0.46 * r, 0);
      E(hd, X.green, 0, 0, 0, 0.12 * r, 0.1 * r, 0.08 * r);
      for (let i = 0; i < 3; i++) { const f = mesh(new THREE.CylinderGeometry(0.03 * r, 0.035 * r, 0.16 * r, 6), X.green, hd, (i - 1) * 0.07 * r, -0.1 * r, 0.02 * r); f.rotation.z = (i - 1) * 0.35; f.castShadow = false; }
      arms.push({ sh: sh2, el, s });
    }
    return { g, body, mouth, stem, arms, r };
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId);
    const root = new THREE.Group(), big = this.critter(X, 0.15), small = [];
    root.add(big.g);
    for (let i = 0; i < 4; i++) { const c = this.critter(X, 0.072); root.add(c.g); small.push(c); }
    return { root, big, small, X, kit: 'pj', kind: 'pj', preview: { s: 2.6, y: 1.0 }, idle(t, dt) { PJM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 floating at your shoulder · 1 talking · 2 cooking (a swirl round the plate) · 3 the throw */
  pose(m, act, t, dt) {
    const B = m.big, k = 1 - Math.exp(-12 * dt);
    const want = V3(0, Math.sin(t * 2.4) * 0.03, 0);
    if (act === 1) want.y += Math.abs(Math.sin(t * 9)) * 0.04;
    if (act === 3) want.z += 0.18;
    B.g.position.lerp(want, k);
    B.g.rotation.y = damp(B.g.rotation.y, act === 2 ? Math.sin(t * 6) * 0.5 : 0, 8, dt);
    B.g.rotation.x = damp(B.g.rotation.x, act === 3 ? 0.45 : 0, 10, dt);
    // the mouth flaps while it talks or cooks
    B.mouth.scale.y = damp(B.mouth.scale.y, act === 1 ? 0.6 + Math.abs(Math.sin(t * 16)) * 0.9 : act === 2 ? 0.8 + Math.abs(Math.sin(t * 11)) * 0.5 : 1, 20, dt);
    B.stem.rotation.z = Math.sin(t * 3.1) * 0.08;
    this.arms(B, act, t, dt, 0);
    m.small.forEach((c, i) => {
      const fast = act === 2, ang = (fast ? t * 8.5 : t * 0.9) + i / 4 * TAU, rr = fast ? 0.27 : act === 3 ? 0.42 : 0.3;
      const p = V3(Math.cos(ang) * rr, (fast ? 0.02 : 0.06) + Math.sin(t * 3 + i * 1.7) * 0.05 + (i % 2 ? 0.07 : -0.05), Math.sin(ang) * rr * (fast ? 1 : 0.7));
      c.g.position.lerp(p, 1 - Math.exp(-(fast ? 18 : 7) * dt));
      c.g.rotation.y = fast ? -ang + Math.PI : damp(c.g.rotation.y, Math.sin(t * 0.7 + i) * 0.6, 4, dt);
      c.mouth.scale.y = damp(c.mouth.scale.y, fast ? 0.7 + Math.abs(Math.sin(t * 14 + i)) * 0.6 : 1, 16, dt);
      this.arms(c, fast ? 2 : act === 1 ? 4 : 0, t, dt, i + 1);
    });
  },
  arms(c, act, t, dt, ph) {
    for (const A of c.arms) {
      let z = A.s * 0.55, x = 0, e = -0.3;
      if (act === 0 || act === 4) { z = A.s * (0.6 + Math.sin(t * 2.2 + ph + A.s) * 0.15); x = Math.sin(t * 1.8 + ph) * 0.15; e = -0.5 + Math.sin(t * 2.5 + ph) * 0.2; }
      if (act === 1 && A.s > 0) { z = 1.4; x = -1.2; e = -0.1; }                                   // pointing at you
      if (act === 2) { z = A.s * 1.1; x = -1.0 + Math.sin(t * 18 + A.s + ph) * 0.6; e = -1.2 + Math.cos(t * 18 + ph) * 0.4; }   // stirring
      if (act === 3) { z = A.s * 0.4; x = -2.4; e = -0.15; }                                         // flinging
      A.sh.rotation.z = damp(A.sh.rotation.z, z, 14, dt); A.sh.rotation.x = damp(A.sh.rotation.x, x, 14, dt); A.el.rotation.x = damp(A.el.rotation.x, e, 14, dt);
    }
  }
};

/* ======================= the dishes ======================= */
const PJD = {
  _m: null, _rx: null,
  mats() {
    if (this._m) return this._m;
    const s = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0 }, o || {}));
    return (this._m = {
      plate: s('#f7f4ee', { roughness: 0.22 }), rim: s('#cdbf9f', { roughness: 0.3, metalness: 0.2 }),
      tomato: s('#d8352a', { roughness: 0.32 }), tomIn: s('#f06a4a', { roughness: 0.4 }), mozz: s('#fbf8ef', { roughness: 0.55 }), basil: s('#3f8a2e', { roughness: 0.45 }), oil: s('#d8b63a', { roughness: 0.15, transparent: true, opacity: 0.75 }),
      pasta: s('#ecc56a', { roughness: 0.5 }), sauce: s('#b8281c', { roughness: 0.35 }), olive: s('#2a2320', { roughness: 0.25 }), caper: s('#6b8a3a', { roughness: 0.5 }), chili: s('#e2361e', { roughness: 0.3 }),
      ice: s('#bfe8ff', { roughness: 0.12, emissive: '#7fc8ff', emissiveIntensity: 0.18 }), ice2: s('#ffc2df', { roughness: 0.16, emissive: '#ff9ac8', emissiveIntensity: 0.12 }), stick: s('#d9b27a', { roughness: 0.75 }),
      lamb: s('#7e4024', { roughness: 0.6 }), sear: s('#4a2412', { roughness: 0.7 }), bone: s('#f2ead8', { roughness: 0.5 }), apple: s('#efd98a', { roughness: 0.4 }), mint: s('#58a84a', { roughness: 0.5 })
    });
  },
  /* a dish group sitting on y = 0, and the pieces that pop on one by one while it's cooked */
  build(id) {
    const M = this.mats(), g = new THREE.Group(), items = [];
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = mesh(geo, mat, g, x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.castShadow = false; items.push(o); return o; };
    const S = new THREE.SphereGeometry(1, 14, 10);
    if (id === 'pop') {
      add(new THREE.BoxGeometry(0.016, 0.1, 0.007), M.stick, 0, 0.05, 0);
      add(new THREE.CapsuleGeometry(0.034, 0.08, 6, 14), M.ice, 0, 0.16, 0, 0, 0, 0, 1, 1, 0.55);
      add(new THREE.CapsuleGeometry(0.0345, 0.02, 6, 14), M.ice2, 0, 0.215, 0, 0, 0, 0, 1, 1, 0.56);
      add(S, M.ice2, 0.012, 0.13, 0.019, 0, 0, 0, 0.012, 0.03, 0.004);
      return { g, items, flat: false };
    }
    const pl = mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.022, 28), M.plate, g, 0, 0.011, 0); pl.castShadow = false;
    const rim = mesh(new THREE.TorusGeometry(0.163, 0.011, 6, 28), M.rim, g, 0, 0.022, 0); rim.rotation.x = Math.PI / 2; rim.castShadow = false;
    if (id === 'salad') {
      const T = new THREE.CylinderGeometry(0.046, 0.046, 0.012, 16), Mz = new THREE.CylinderGeometry(0.043, 0.043, 0.015, 16);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, tom = i % 2 === 0; add(tom ? T : Mz, tom ? M.tomato : M.mozz, Math.sin(a) * 0.088, 0.03 + i * 0.002, Math.cos(a) * 0.088, 0.25 * Math.cos(a), 0, -0.25 * Math.sin(a)); }
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; add(S, M.basil, Math.sin(a) * 0.05, 0.05, Math.cos(a) * 0.05, 0, a, 0, 0.026, 0.006, 0.014); }
      add(T, M.tomIn, 0, 0.045, 0, 0, 0, 0, 0.7, 1.4, 0.7);
      add(new THREE.TorusGeometry(0.07, 0.004, 4, 24, Math.PI * 1.3), M.oil, 0, 0.056, 0, Math.PI / 2, 0, 0.6);
    } else if (id === 'pasta') {
      for (let i = 0; i < 7; i++) add(new THREE.TorusGeometry(0.05 + i * 0.006, 0.006, 6, 26), M.pasta, rand(-0.01, 0.01), 0.035 + i * 0.006, rand(-0.01, 0.01), Math.PI / 2 + rand(-0.5, 0.5), rand(0, TAU), rand(-0.5, 0.5));
      add(S, M.sauce, 0, 0.08, 0, 0, 0, 0, 0.06, 0.022, 0.06);
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.3; add(S, M.olive, Math.sin(a) * 0.04, 0.09, Math.cos(a) * 0.04, 0, 0, 0, 0.013, 0.011, 0.013); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; add(S, M.caper, Math.sin(a) * 0.065, 0.07, Math.cos(a) * 0.065, 0, 0, 0, 0.006, 0.006, 0.006); }
      add(new THREE.ConeGeometry(0.01, 0.06, 8), M.chili, 0.02, 0.1, -0.01, Math.PI / 2, 0.6, 0);
    } else if (id === 'lamb') {
      for (const s of [-1, 1]) {
        add(S, M.lamb, s * 0.05, 0.04, 0.01, 0, s * 0.4, 0, 0.058, 0.024, 0.044);
        add(S, M.sear, s * 0.05, 0.058, 0.01, 0, s * 0.4, 0, 0.04, 0.008, 0.03);
        add(new THREE.CylinderGeometry(0.008, 0.009, 0.075, 8), M.bone, s * 0.07, 0.045, -0.06, Math.PI / 2 - 0.15, s * 0.4, 0);
        add(S, M.bone, s * 0.085, 0.05, -0.098, 0, 0, 0, 0.012, 0.012, 0.012);
      }
      add(S, M.apple, 0, 0.04, 0.085, 0, 0, 0, 0.038, 0.02, 0.032);
      add(S, M.mint, 0.03, 0.06, 0.085, 0.3, 0.5, 0, 0.016, 0.004, 0.009);
    }
    return { g, items, flat: true };
  },
  /* the little critter that rides on a dish (in the Stand's own colours) */
  rider() {
    if (!this._rx) this._rx = PJM.mats('pj', null);
    return PJM.critter(this._rx, 0.05);
  }
};

/* a ring on the ground at p.y (FX.ring snaps to the map's floor, which is wrong up on a mezzanine) */
function pjRing(p, color, r = 1.5, life = 0.6) {
  const m = new THREE.Mesh(pjRing.geo || (pjRing.geo = new THREE.RingGeometry(0.85, 1, 40)), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.copy(p).add(V3(0, 0.05, 0));
  const e = FX.add(m, life, (e) => { const k = e.t / e.life; e.obj.scale.setScalar(r * (0.1 + k)); e.obj.material.opacity = 0.8 * (1 - k); });
  e.own = true;
}
/* sparkles that drift up (a cure taking hold) */
function pjSparkle(p, n = 12, color = '#fff2a8') {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(FX.geo.spark, FX.mat(color, true)); m.position.copy(p).add(V3(rand(-0.25, 0.25), rand(-0.2, 0.3), rand(-0.25, 0.25)));
    const e = FX.add(m, rand(0.5, 0.9), (e, dt) => { e.obj.position.y += dt * 0.9; e.obj.rotation.z += dt * 6; e.obj.scale.setScalar(1 - e.t / e.life); });
    e.own = false;
  }
}

/* ======================= dishes in the air, and on the ground ======================= */
const PJT = {
  list: [], plates: [], seq: 0,
  /* o: id, mine, by (peer that threw it) */
  spawn(d, p, v, o = {}) {
    const B = PJD.build(d), g = new THREE.Group(); g.add(B.g);
    const rd = PJD.rider(); rd.g.position.set(0.06, B.flat ? 0.08 : 0.04, -0.06); rd.g.rotation.y = 0.6; g.add(rd.g);
    g.position.copy(p); R.scene.add(g);
    const T = { d, g, B, rd, p: p.clone(), v: v.clone(), t: 0, id: o.id || ('pj' + (this.seq++)), mine: !!o.mine, by: o.by || null, spin: rand(7, 10) * (Math.random() < 0.5 ? -1 : 1) };
    this.list.push(T); return T;
  },
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const T = this.list[i]; T.t += dt;
      T.v.y -= 6.5 * dt;
      const step = T.v.clone().multiplyScalar(dt), len = step.length(), dir = step.clone().divideScalar(len || 1);
      const b = PSweep.body(T.p, dir, len + 0.05, 0.22);
      if (b && T.t > 0.05) { this.hit(T, b.x); this.kill(i); continue; }
      const w = PSweep.world(T.p, dir, len + 0.05);
      if (w) {
        if (w.n.y > 0.6) { T.p.copy(w.p).add(V3(0, 0.005, 0)); this.land(T); this.kill(i); continue; }
        // off a wall: it drops
        T.p.copy(w.p).addScaledVector(w.n, 0.12); T.v.set(w.n.x * 1.2, Math.min(T.v.y, 0), w.n.z * 1.2); continue;
      }
      T.p.add(step);
      const base = Phys.base(T.p.x, T.p.z);
      if (T.p.y <= base + 0.01) { T.p.y = base; this.land(T); this.kill(i); continue; }
      if (T.t > 6) { this.kill(i); continue; }
      T.g.position.copy(T.p);
      T.g.rotation.y += T.spin * dt;
      T.g.rotation.x = Math.sin(T.t * 3) * 0.12;
    }
    // plates on the ground: the critter on it waves; they go after a while
    for (let i = this.plates.length - 1; i >= 0; i--) {
      const P = this.plates[i]; P.t += dt;
      P.rd.g.position.y = P.y0 + Math.abs(Math.sin(P.t * 3.2)) * 0.02;
      P.rd.arms[1].sh.rotation.z = 1.6 + Math.sin(P.t * 9) * 0.5;
      if (P.t > 26) { const k = clamp((P.t - 26) / 1, 0, 1); P.g.scale.setScalar(1 - k); if (k >= 1) this.dropPlate(i); }
    }
  },
  kill(i) { this.list.splice(i, 1); },
  /* it hit someone: the food goes into their mouth */
  hit(T, x) {
    const g = T.g, from = g.position.clone(), tgt = () => G3.head(x).add(V3(0, -0.12, 0));
    FX.add(g, 0.22, (e) => { const k = e.t / e.life; g.position.copy(from).lerp(tgt(), k); g.scale.setScalar(1 - k * 0.9); }).own = true;
    S9.pop();
    if (!T.mine) return;
    const isP = G3.isP(x);
    if (isP) { if (Coop.live()) Coop.emit('fx', { k: 'pjf', id: T.id, d: T.d, to: x.peer }); PJFX.body(x.rp.hum, T.d, { rp: x.rp }); }
    else if (!x.remote) PJFX.npc(x, T.d);
    else PJFX.body(x.hum, T.d, { e: x });
  },
  /* it landed: a plate on the ground anyone can eat */
  land(T) {
    const g = T.g; g.position.copy(T.p); g.rotation.set(0, g.rotation.y, 0);
    if (!T.B.flat) { T.B.g.rotation.z = Math.PI / 2; T.B.g.position.y = 0.02; }
    T.rd.g.position.set(0.17, 0.05, 0); T.rd.g.rotation.y = Math.PI / 2;
    Sfx.noise({ type: 'bandpass', freq: 2400, q: 2, gain: 0.12 * Sfx.distGain(T.p), dur: 0.08 });
    this.plates.push({ id: T.id, d: T.d, g, rd: T.rd, p: T.p.clone(), t: 0, y0: 0.05 });
    if (this.plates.length > 12) this.dropPlate(0);
  },
  dropPlate(i) { const P = this.plates[i]; if (!P) return; if (P.g.parent) P.g.parent.remove(P.g); this.plates.splice(i, 1); },
  removeId(id) {
    for (let i = this.plates.length - 1; i >= 0; i--) if (this.plates[i].id === id) this.dropPlate(i);
    for (let i = this.list.length - 1; i >= 0; i--) if (this.list[i].id === id) { const T = this.list[i]; if (T.g.parent) T.g.parent.remove(T.g); this.list.splice(i, 1); }
  },
  /* the plate I could eat right now */
  near() {
    if (!Player.enabled || Player.downed || Player.out || (typeof OpenWorld !== 'undefined' && OpenWorld.car)) return null;
    let best = null, bd = 1.5;
    for (const P of this.plates) { const d = Math.hypot(P.p.x - Player.pos.x, P.p.z - Player.pos.z); if (d < bd && Math.abs(P.p.y - Player.pos.y) < 1.2) { bd = d; best = P; } }
    return best;
  },
  eat(P) {
    const i = this.plates.indexOf(P); if (i < 0) return;
    this.dropPlate(i);
    if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'pje', id: P.id, d: P.d });
    Sfx.noise({ type: 'lowpass', freq: 900, q: 0.6, gain: 0.18, dur: 0.15 });
    PJFX.me(P.d);
  },
  clear() { for (const T of this.list) if (T.g.parent) T.g.parent.remove(T.g); this.list.length = 0; while (this.plates.length) this.dropPlate(0); }
};

/* ======================= what a body goes through ======================= */
const PJFX = {
  runs: [], tubeMat: null, toothGeo: null, toothMat: null, flakeMat: null, dropMat: null,
  /* src: 'me', or { hum, e, rp } */
  start(kind, src, onDone) {
    const R0 = { kind, src, t: 0, dur: { cry: 2.75, teeth: 2.6, itch: 2.4, guts: 3.2 }[kind], acc: 0, n: 0, sob: 0, onDone, tube: null };
    this.runs.push(R0); return R0;
  },
  me(d) {
    const D = PJ_DISH[d]; if (!D) return;
    if (this.runs.some(r => r.src === 'me')) { PJB.give(d); return; }
    PJB.sideT = { cry: 2.75, teeth: 2.6, itch: 2.4, guts: 3.2 }[D.fx];
    this.start(D.fx, 'me', () => PJB.give(d));
  },
  body(hum, d, o = {}, then) {
    const D = PJ_DISH[d]; if (!D || !hum) return;
    const src = { hum, e: o.e || null, rp: o.rp || null };
    this.start(D.fx, src, () => { const p = this.pts(src).feet; pjRing(p, '#9df29a', 1.4, 0.6); pjSparkle(p.clone().add(V3(0, 1.2, 0)), 14); S9.gleam(); if (then) then(); });
  },
  /* someone in the street (mine to run): the cure lands when their body is done reacting */
  npc(e, d) { this.body(e.hum, d, { e }, () => { if (!e.dead) PJB.npcGive(e, d); }); },
  /* where things come out of a body */
  pts(src) {
    if (src === 'me') {
      const cam = R.camera, q = cam.quaternion, f = V3(0, 0, -1).applyQuaternion(q), r = V3(1, 0, 0).applyQuaternion(q), u = V3(0, 1, 0).applyQuaternion(q), c = cam.position;
      const ff = V3(f.x, 0, f.z).normalize(), rf = V3(-ff.z, 0, ff.x), P = Player.pos;
      return {
        fp: true, f, r, u, ff, rf,
        eyeL: c.clone().addScaledVector(r, -0.09).addScaledVector(f, 0.34).addScaledVector(u, -0.08), eyeR: c.clone().addScaledVector(r, 0.09).addScaledVector(f, 0.34).addScaledVector(u, -0.08),
        mouth: c.clone().addScaledVector(u, -0.15).addScaledVector(f, 0.3),
        belly: V3(P.x, P.y + 0.98, P.z).addScaledVector(ff, 0.22),
        shL: V3(P.x, P.y + 1.38, P.z).addScaledVector(rf, -0.24).addScaledVector(ff, 0.12), shR: V3(P.x, P.y + 1.38, P.z).addScaledVector(rf, 0.24).addScaledVector(ff, 0.12),
        feet: P.clone(), gy: P.y
      };
    }
    const hum = src.hum, J = hum.j, hr = hum.headR || 0.11;
    const hp = J.head.getWorldPosition(V3()), f = J.head.getWorldDirection(V3()); f.y *= 0.3; f.normalize();
    const r = V3(-f.z, 0, f.x), u = V3(0, 1, 0), hips = J.hips.getWorldPosition(V3());
    const head = hp.clone().addScaledVector(u, hr * 0.95);
    const gy = src.e ? src.e.pos.y : src.rp ? src.rp.pos.y : hips.y - 0.95;
    return {
      fp: false, f, r, u, ff: f, rf: r,
      eyeL: head.clone().addScaledVector(r, -hr * 0.38).addScaledVector(f, hr * 0.92).addScaledVector(u, hr * 0.12), eyeR: head.clone().addScaledVector(r, hr * 0.38).addScaledVector(f, hr * 0.92).addScaledVector(u, hr * 0.12),
      mouth: head.clone().addScaledVector(f, hr * 0.95).addScaledVector(u, -hr * 0.45),
      belly: J.spine.getWorldPosition(V3()).addScaledVector(u, 0.12).addScaledVector(f, 0.16),
      shL: J.shL.getWorldPosition(V3()), shR: J.shR.getWorldPosition(V3()),
      feet: V3(hips.x, gy, hips.z), gy
    };
  },
  drop(p, v, gy, color, sz = 1.4) {
    const m = new THREE.Mesh(FX.geo.drop, FX.mat(color)); m.position.copy(p); m.scale.set(sz, sz * 1.6, sz);
    const e = FX.add(m, 1.6, (e, dt) => {
      e.vel.y -= 9.8 * dt; e.obj.position.addScaledVector(e.vel, dt);
      if (e.obj.position.y < gy + 0.02) { if (Math.random() < 0.15) FX9.splash(e.obj.position.clone().setY(gy + 0.03), 2, 1.2); e.t = e.life; }
    });
    e.vel.copy(v); e.own = false;
  },
  tooth(p, v, gy) {
    if (!this.toothGeo) { this.toothGeo = new THREE.CapsuleGeometry(0.017, 0.024, 3, 8); this.toothMat = new THREE.MeshStandardMaterial({ color: '#fbf6e6', roughness: 0.3 }); }
    const m = new THREE.Mesh(this.toothGeo, this.toothMat); m.position.copy(p);
    const e = FX.add(m, 4.2, (e, dt) => {
      const o = e.obj;
      if (!e.rest) {
        e.vel.y -= 9.8 * dt; o.position.addScaledVector(e.vel, dt); o.rotation.x += e.spin * dt; o.rotation.z += e.spin * 0.7 * dt;
        if (o.position.y < gy + 0.012) {
          o.position.y = gy + 0.012;
          if (Math.abs(e.vel.y) > 1.2) { e.vel.y *= -0.38; e.vel.x *= 0.6; e.vel.z *= 0.6; Sfx.tone({ freq: rand(2600, 3600), type: 'triangle', gain: 0.025 * Sfx.distGain(o.position), dur: 0.04 }); }
          else { e.rest = true; o.rotation.x = Math.PI / 2; }
        }
      }
      if (e.t > e.life - 0.6) o.scale.setScalar((e.life - e.t) / 0.6);
    });
    e.vel.copy(v); e.spin = rand(-20, 20); e.own = false;
  },
  flake(p, v) {
    if (!this.flakeMat) this.flakeMat = new THREE.MeshBasicMaterial({ color: '#d9cdb6', side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false });
    const m = new THREE.Mesh(FX.geo.shard, this.flakeMat); m.position.copy(p); m.scale.setScalar(rand(0.25, 0.6));
    const e = FX.add(m, rand(0.6, 1.1), (e, dt) => { e.vel.y -= 2.5 * dt; e.vel.multiplyScalar(1 - dt * 1.5); e.obj.position.addScaledVector(e.vel, dt); e.obj.rotation.x += 9 * dt; e.obj.rotation.y += 7 * dt; });
    e.vel.copy(v); e.own = false;
  },
  /* the intestines: a pink tube from the belly, rebuilt every frame */
  tube(R0, P, k, t) {
    if (!this.tubeMat) this.tubeMat = new THREE.MeshStandardMaterial({ color: '#e7889a', emissive: '#a8405a', emissiveIntensity: 0.15, roughness: 0.32, metalness: 0.05 });
    if (!R0.tube) { R0.tube = new THREE.Mesh(new THREE.BufferGeometry(), this.tubeMat); R0.tube.frustumCulled = false; R0.tube.castShadow = false; R.scene.add(R0.tube); }
    const L = 1.6 * k, pts = [], n = 16, side = P.rf;
    for (let i = 0; i <= n; i++) {
      const u = i / n, s = u * L;
      const p = P.belly.clone().addScaledVector(P.ff, s * 0.85).addScaledVector(side, Math.sin(u * 13 + t * 9) * 0.3 * Math.min(1, u * 3) + Math.sin(t * 4) * 0.1 * u);
      p.y = Math.max(P.gy + 0.05, P.belly.y - s * 0.9 + Math.sin(u * 5 + t * 11) * 0.06 * u);
      pts.push(p);
    }
    R0.tube.geometry.dispose();
    R0.tube.geometry = L > 0.02 ? new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, 0.05, 7, false) : new THREE.BufferGeometry();
  },
  update(dt) {
    for (let i = this.runs.length - 1; i >= 0; i--) {
      const R0 = this.runs[i]; R0.t += dt;
      const src = R0.src;
      if (src !== 'me' && ((src.e && (src.e.dead || !src.e.root.parent)) || (src.rp && !src.rp.root.parent))) { this.end(R0, i, false); continue; }
      let P; try { P = this.pts(src); } catch (er) { this.end(R0, i, false); continue; }
      const t = R0.t, fp = P.fp, dg = fp ? 1 : Sfx.distGain(P.feet);
      if (R0.kind === 'cry') {
        if (t < 2.2) {
          R0.acc += dt * (fp ? 46 : 60);
          while (R0.acc >= 1) {
            R0.acc--;
            for (const [eye, s] of [[P.eyeL, -1], [P.eyeR, 1]]) {
              const v = P.f.clone().multiplyScalar(rand(4.1, 4.9)).addScaledVector(P.u, rand(0.9, 1.3)).addScaledVector(P.r, s * rand(0.3, 0.55)).add(V3(rand(-0.07, 0.07), rand(-0.05, 0.05), rand(-0.07, 0.07)));
              this.drop(eye, v, P.gy, '#9fdcff', fp ? 0.55 : 1.5);
            }
          }
          if (t > R0.sob) { R0.sob += 0.48; const k = 0.07 * dg; Sfx.tone({ freq: 720, to: 380, type: 'sawtooth', gain: k * 0.5, dur: 0.36 }); Sfx.tone({ freq: 540, to: 300, type: 'triangle', gain: k, dur: 0.4, delay: 0.02 }); Sfx.noise({ type: 'bandpass', freq: 1500, q: 0.7, gain: 0.05 * dg, dur: 0.3 }); }
        }
        if (t > 2.3 && !R0.pop) { R0.pop = true; S9.pop(); }
      } else if (R0.kind === 'teeth') {
        if (t < 0.9) {
          if ((R0.acc += dt) > 0.12) { R0.acc = 0; const h = P.mouth.clone().addScaledVector(P.u, 0.12); for (const s of [-1, 1]) FX.puff(h.clone().addScaledVector(P.r, s * 0.14), '#ffffff', 0.3, 0.6); Sfx.noise({ type: 'bandpass', freq: 900, q: 1.2, gain: 0.05 * dg, dur: 0.12 }); }
        } else if (t < 2.0) {
          while (R0.n < 12 && t >= 0.9 + R0.n * 0.09) {
            R0.n++;
            const v = P.f.clone().multiplyScalar(rand(4.5, 7)).addScaledVector(P.u, rand(1, 2.4)).addScaledVector(P.r, rand(-1.1, 1.1));
            this.tooth(P.mouth.clone(), v, P.gy);
            Sfx.tone({ freq: rand(2200, 3200), to: rand(1500, 2000), type: 'triangle', gain: 0.05 * dg, dur: 0.06 });
            if (fp) Player.kick -= 0.012;
          }
        } else if (!R0.grow) { R0.grow = true; pjSparkle(P.mouth, 14, '#ffffff'); S9.gleam(); }
      } else if (R0.kind === 'itch') {
        if (t < 2.2) {
          R0.acc += dt * 46;
          while (R0.acc >= 1) {
            R0.acc--;
            const sh = Math.random() < 0.5 ? P.shL : P.shR, s = sh === P.shL ? -1 : 1;
            this.flake(sh.clone().add(V3(rand(-0.08, 0.08), rand(-0.12, 0.08), rand(-0.08, 0.08))), P.r.clone().multiplyScalar(s * rand(0.5, 1.6)).addScaledVector(P.u, rand(0.3, 1.2)).addScaledVector(P.f, rand(0.2, 1.4)));
          }
          if ((R0.sob += dt) > 0.11) { R0.sob = 0; Sfx.noise({ type: 'bandpass', freq: rand(2600, 4200), q: 1.4, gain: 0.07 * dg, dur: 0.07 }); if (Math.random() < 0.35) FX.puff(P.shL.clone().lerp(P.shR, Math.random()).add(V3(0, 0.15, 0)), '#f4efe6', 0.35, 0.7); }
          if (src.e && Math.random() < dt * 6) src.e.flinch(null, false);
        } else if (!R0.ah) { R0.ah = true; Sfx.noise({ type: 'lowpass', freq: 700, sweep: -300, q: 0.5, gain: 0.12 * dg, dur: 0.6 }); }
      } else if (R0.kind === 'guts') {
        if (t < 0.8) { if ((R0.acc += dt) > 0.2) { R0.acc = 0; Sfx.tone({ freq: rand(55, 80), to: rand(35, 50), type: 'sawtooth', gain: 0.08 * dg, dur: 0.25 }); } }
        else if (t < 2.9) {
          if (!R0.burst) { R0.burst = true; Sfx.noise({ type: 'lowpass', freq: 600, sweep: -200, q: 0.8, gain: 0.3 * dg, dur: 0.35 }); FX.particles(P.belly, 8, FX.geo.drop, FX.mat('#e7889a'), 2.5, 0.5); }
          const k = t < 2.5 ? Math.min(1, (t - 0.8) / 0.3) : 1 - (t - 2.5) / 0.4;
          if (t >= 2.5 && !R0.slurp) { R0.slurp = true; Sfx.noise({ type: 'bandpass', freq: 500, sweep: 1600, q: 1.5, gain: 0.18 * dg, dur: 0.35 }); }
          this.tube(R0, P, clamp(k, 0, 1), t);
          if (src.e && Math.random() < dt * 4) src.e.flinch(null, false);
        } else if (R0.tube) { if (R0.tube.parent) R0.tube.parent.remove(R0.tube); R0.tube.geometry.dispose(); R0.tube = null; }
      }
      if (fp) PJScreen.run(R0, dt);
      if (R0.t >= R0.dur) this.end(R0, i, true);
    }
  },
  end(R0, i, ok) {
    this.runs.splice(i, 1);
    if (R0.tube) { if (R0.tube.parent) R0.tube.parent.remove(R0.tube); R0.tube.geometry.dispose(); R0.tube = null; }
    if (R0.src === 'me') { PJScreen.clear(); PJB.sideT = 0; }
    if (ok && R0.onDone) R0.onDone();
  },
  clear() { for (let i = this.runs.length - 1; i >= 0; i--) this.end(this.runs[i], i, false); }
};

/* ======================= my own screen while it happens ======================= */
const PJScreen = {
  el: null, lid: null, cv: null,
  ui() {
    if (this.el) return;
    document.head.append(h('style', { id: 'pjCss' }, `
#pjVeil{position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0}
#pjLid{position:fixed;inset:0;pointer-events:none;z-index:7;display:none}
#pjLid i{position:absolute;left:0;right:0;height:0;background:#0a0606}
#pjLid i:first-child{top:0;border-radius:0 0 50% 50%/0 0 30% 30%}
#pjLid i:last-child{bottom:0;border-radius:50% 50% 0 0/30% 30% 0 0}
#pjBuffs{position:fixed;left:20px;bottom:112px;z-index:11;pointer-events:none;display:flex;gap:6px}
#pjBuffs .b{width:48px;padding:5px 0 4px;border-radius:9px;background:rgba(22,14,10,.8);border:1px solid var(--c);display:flex;flex-direction:column;align-items:center;gap:2px;color:#fff;font:800 11px/1 Arial,sans-serif}
#pjBuffs .b svg{width:24px;height:24px}
#pjBuffs .b span{opacity:.9}
#pjSay{position:fixed;inset:0;pointer-events:none;z-index:9}
#pjSay .q{position:absolute;transform:translate(-50%,-100%);max-width:240px;padding:7px 10px;border-radius:12px;background:#fff8ea;color:#5a2410;border:2px solid #e2432a;font:700 13px/1.25 Arial,sans-serif;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.35)}
#pjSay .q:after{content:'';position:absolute;left:50%;bottom:-9px;margin-left:-7px;border:7px solid transparent;border-top-color:#e2432a;border-bottom:0}`));
    this.el = h('div', { id: 'pjVeil' }); this.lid = h('div', { id: 'pjLid' }, h('i'), h('i'));
    document.body.append(this.el, this.lid);
    this.cv = R.renderer.domElement;
  },
  run(R0, dt) {
    this.ui();
    const t = R0.t, E = this.el, F = Player.camFx;
    if (R0.kind === 'cry') {
      const w = t < 2.2 ? Math.min(1, t / 0.3) : Math.max(0, 1 - (t - 2.2) / 0.2);
      E.style.opacity = (0.85 * w).toFixed(2);
      E.style.background = 'radial-gradient(ellipse at center, rgba(160,215,255,0) 35%, rgba(120,190,255,.55) 100%)';
      this.cv.style.filter = w > 0.01 ? `blur(${(w * (1.6 + Math.sin(t * 9) * 0.7)).toFixed(2)}px)` : '';
      F.dy = Math.sin(t * 13) * 0.012 * w; F.pitch = -Math.abs(Math.sin(t * 6.5)) * 0.03 * w;
      // the eyes dry out, shrivel shut for a moment, then open fresh
      const lk = t > 2.2 && t < 2.62 ? Math.sin((t - 2.2) / 0.42 * Math.PI) : 0;
      this.lid.style.display = lk > 0 ? 'block' : 'none';
      if (lk > 0) { const hgt = (lk * 52).toFixed(1) + '%'; this.lid.children[0].style.height = hgt; this.lid.children[1].style.height = hgt; }
    } else if (R0.kind === 'teeth') {
      const w = t < 2.0 ? Math.min(1, t / 0.4) : Math.max(0, 1 - (t - 2.0) / 0.5);
      E.style.opacity = (0.7 * w).toFixed(2);
      E.style.background = 'radial-gradient(ellipse at center, rgba(255,90,40,0) 30%, rgba(255,60,20,.6) 100%)';
      this.cv.style.filter = w > 0.01 ? `saturate(${(1 + w * 0.8).toFixed(2)})` : '';
      F.roll = (t < 2 ? Math.sin(t * 31) * 0.012 : 0) * w; F.dy = Math.sin(t * 22) * 0.006 * w;
    } else if (R0.kind === 'itch') {
      const w = t < 2.2 ? Math.min(1, t / 0.3) : Math.max(0, 1 - (t - 2.2) / 0.2);
      E.style.opacity = (0.5 * w).toFixed(2);
      E.style.background = 'radial-gradient(ellipse at center, rgba(255,200,120,0) 40%, rgba(255,170,90,.5) 100%)';
      F.roll = Math.sin(t * 37) * 0.02 * w; F.pitch = Math.sin(t * 29) * 0.012 * w;
    } else if (R0.kind === 'guts') {
      const w = t < 0.8 ? t / 0.8 : t < 2.6 ? 1 : Math.max(0, 1 - (t - 2.6) / 0.5);
      E.style.opacity = (0.45 * w).toFixed(2);
      E.style.background = 'radial-gradient(ellipse at center, rgba(120,160,60,0) 35%, rgba(100,140,50,.55) 100%)';
      F.pitch = -0.62 * smooth(w) + Math.sin(t * 17) * 0.015 * w; F.roll = Math.sin(t * 11) * 0.015 * w;
    }
  },
  clear() {
    if (!this.el) return;
    this.el.style.opacity = 0; this.lid.style.display = 'none'; this.cv.style.filter = '';
    const F = Player.camFx; F.dy = 0; F.pitch = 0; F.roll = 0;
  },
  /* speech bubbles: the chef talking (mine, or another player's Pearl Jam) */
  says: [], sayEl: null,
  say(src, text) {
    this.ui();
    if (!this.sayEl) { this.sayEl = h('div', { id: 'pjSay' }); document.body.append(this.sayEl); }
    for (const S of this.says) if (S.src === src) S.t = 99;
    const el = h('div', { class: 'q' }); el.textContent = text; this.sayEl.append(el);
    this.says.push({ src, el, t: 0, life: 2.8 });
  },
  sayTick(dt) {
    if (!this.says.length) return;
    const cam = R.camera, W = innerWidth, Hh = innerHeight, hud = !$('#hud').hidden;
    for (let i = this.says.length - 1; i >= 0; i--) {
      const S = this.says[i]; S.t += dt;
      let p = null; try { p = S.src(); } catch (er) { p = null; }
      if (S.t > S.life || !p) { S.el.remove(); this.says.splice(i, 1); continue; }
      const q = p.clone().project(cam), vis = hud && q.z < 1 && q.z > -1 && Math.abs(q.x) < 1.2 && Math.abs(q.y) < 1.2;
      S.el.style.display = vis ? 'block' : 'none';
      if (vis) { S.el.style.left = ((q.x + 1) / 2 * W).toFixed(0) + 'px'; S.el.style.top = ((1 - q.y) / 2 * Hh).toFixed(0) + 'px'; }
      S.el.style.opacity = S.t > S.life - 0.4 ? ((S.life - S.t) / 0.4).toFixed(2) : 1;
    }
  }
};

/* ======================= the cures (my buffs, and people's) ======================= */
const PJ_BUFFS = {
  strong: { c: '#ff8a3d', svg: 'M12 2l2.6 6.2L21 9l-5 4.4L17.6 21 12 17.3 6.4 21 8 13.4 3 9l6.4-.8z', fill: true },
  speed: { c: '#ffd23f', svg: 'M4 5l7 7-7 7M12 5l7 7-7 7', fill: false },
  vigor: { c: '#ff5c8a', svg: 'M12 21s-7-4.4-9.3-9C1 8.5 3 5 6.5 5c2 0 3.6 1.2 4.5 2.6C11.9 6.2 13.5 5 15.5 5 19 5 21 8.5 19.3 12c-2.3 4.6-7.3 9-7.3 9z', fill: true },
  cool: { c: '#7fd0ff', svg: 'M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5', fill: false },
  guard: { c: '#9fb6ff', svg: 'M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z', fill: true },
  regen: { c: '#7cff6b', svg: 'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z', fill: true }
};
const PJB = {
  b: {}, sideT: 0, vig: 0, vigBase: 0, el: null, cells: {}, npcs: new Set(),
  has(k) { return (this.b[k] || 0) > 0; },
  add(k, secs) { this.b[k] = Math.max(this.b[k] || 0, secs); },
  speedK() { return (this.has('speed') ? 1.35 : 1) * (this.sideT > 0 ? 0.5 : 1); },
  /* what my dish does once the body has finished reacting */
  give(d) {
    const P = Player; if (P.downed || P.out) return;
    if (d === 'salad') { this.cleanse(false); this.add('strong', 15); P.heal(15); }
    else if (d === 'pasta') { this.add('speed', 15); this.vigor(20); P.heal(25); }
    else if (d === 'pop') { this.cleanse(true); this.add('cool', 12); P.heal(45); }
    else if (d === 'lamb') { this.cleanse(true); this.add('guard', 15); this.add('regen', 12); P.heal(20); }
    pjRing(P.pos.clone(), '#9df29a', 1.6, 0.7); pjSparkle(R.camera.position.clone().addScaledVector(Player.forward(), 0.6), 16); S9.gleam();
    Sfx.tone({ freq: 660, to: 990, type: 'triangle', gain: 0.06, dur: 0.25 }); Sfx.tone({ freq: 990, to: 1320, type: 'sine', gain: 0.05, dur: 0.3, delay: 0.12 });
  },
  /* fire and age go with the popsicle and the lamb; the salad loosens up stuns, limps and bleeding */
  cleanse(all) {
    if (typeof PHold !== 'undefined') { PHold.limpT = 0; PHold.bleedT = 0; }
    if (typeof Stun !== 'undefined' && Stun.t > 0) Stun.t = 0;
    if (all) {
      if (typeof Burn !== 'undefined') Burn.me.t = 0;
      if (typeof AGE !== 'undefined') { AGE.me.v = 0; AGE.me.dying = false; }
    }
  },
  vigor(secs) {
    if (!(this.vig > 0)) { this.vigBase = Player.maxHp; Player.maxHp += 40; Player.hp += 40; }
    this.vig = Math.max(this.vig, secs);
  },
  endVigor() {
    if (Player.maxHp === this.vigBase + 40) Player.maxHp = this.vigBase;
    Player.hp = Math.min(Player.hp, Player.maxHp); this.vig = 0;
  },
  tick(dt) {
    if (this.sideT > 0) this.sideT -= dt;
    for (const k in this.b) if (this.b[k] > 0) { this.b[k] -= dt; if (this.b[k] <= 0) delete this.b[k]; }
    if (this.vig > 0) { this.vig -= dt; if (this.vig <= 0) this.endVigor(); }
    if (this.has('regen') && !Player.downed && !Player.out && Player.hp > 0) Player.heal(5 * dt);
    if (this.has('cool') && typeof Burn !== 'undefined' && Burn.me.t > 0) Burn.me.t = 0;
    // people I fed
    for (const e of this.npcs) {
      const X = e._pj;
      if (!X || e.dead || !e.root.parent) { this.npcOff(e); continue; }
      let any = false;
      for (const k of ['strong', 'speed', 'guard', 'regen', 'cool']) if (X[k] > 0) { X[k] -= dt; any = true; if (X[k] <= 0) { if (k === 'strong') e.dmgMul = X.dm0; if (k === 'speed') e.speedMul = X.sp0; } }
      if (X.regen > 0) e.hp = Math.min(e.maxHp, e.hp + 5 * dt);
      if (!any) this.npcOff(e);
    }
    this.draw();
  },
  npcGive(e, d) {
    if (e.dead) return;
    const X = e._pj || (e._pj = { dm0: e.dmgMul, sp0: e.speedMul || 1 });
    const heal = { salad: 15, pasta: 25, pop: 45, lamb: 20 }[d] || 0;
    e.hp = Math.min(e.maxHp * (d === 'pasta' ? 1.4 : 1), e.hp + heal + (d === 'pasta' ? 40 : 0));
    if (d === 'salad') { X.strong = 15; e.dmgMul = X.dm0 * 1.35; e.stun = 0; }
    if (d === 'pasta') { X.speed = 15; e.speedMul = X.sp0 * 1.35; }
    if (d === 'pop' || d === 'lamb') { if (typeof Burn !== 'undefined' && e._bn > 0) Burn.out(e); if (typeof AGE !== 'undefined' && e._age) AGE.forget(e); }
    if (d === 'pop') X.cool = 12;
    if (d === 'lamb') { X.guard = 15; X.regen = 12; }
    try { const s = ES.get(e); s.bleedT = 0; s.slowT = 0; } catch (er) { }
    this.npcs.add(e);
    if (e.ow === 'ped' && typeof StreetLife !== 'undefined') StreetLife.say(e, pick(['I feel AMAZING!', 'What was IN that?', 'Magnifico...', 'I feel ten years younger!', 'Who cooked that?!']), 'chat', 2.4);
  },
  npcOff(e) { const X = e._pj; if (X) { if (X.strong > 0) e.dmgMul = X.dm0; if (X.speed > 0) e.speedMul = X.sp0; } delete e._pj; this.npcs.delete(e); },
  clear() {
    if (this.vig > 0) this.endVigor();
    this.b = {}; this.sideT = 0;
    for (const e of [...this.npcs]) this.npcOff(e);
    this.draw();
  },
  draw() {
    const keys = Object.keys(this.b).filter(k => this.b[k] > 0); if (this.vig > 0) keys.push('vigor');
    const show = keys.length > 0 && !$('#hud').hidden;
    if (!show) { if (this.el) this.el.hidden = true; return; }
    PJScreen.ui();
    if (!this.el) { this.el = h('div', { id: 'pjBuffs' }); document.body.append(this.el); }
    this.el.hidden = false;
    const age = $('#gdAge'); this.el.style.bottom = age && !age.hidden ? '182px' : '112px';
    for (const k in this.cells) if (!keys.includes(k)) { this.cells[k].el.remove(); delete this.cells[k]; }
    for (const k of keys) {
      let C = this.cells[k];
      if (!C) {
        const B = PJ_BUFFS[k], NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
        s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', B.svg);
        if (B.fill) p.setAttribute('fill', B.c); else { p.setAttribute('fill', 'none'); p.setAttribute('stroke', B.c); p.setAttribute('stroke-width', '2.4'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); }
        s.append(p);
        const n = h('span'); C = this.cells[k] = { el: h('div', { class: 'b', style: `--c:${B.c}` }, s, n), n };
        this.el.append(C.el);
      }
      const left = Math.ceil(k === 'vigor' ? this.vig : this.b[k]) + 's';
      if (C.n.textContent !== left) C.n.textContent = left;
    }
  }
};

/* ======================= the kit ======================= */
const PJK = {
  act: 0, actT: 0, cook: null, told: {}, n: 0,
  keys: [['M1', 'A word from the chef'], ['1', 'Caprese Salad'], ['2', 'Puttanesca'], ['3', 'Cold Popsicle'], ['4', 'Lamb Chop'], ['R', 'Return']],
  ckeys: [],
  reset() { if (this.cook && this.cook.B) { const g = this.cook.B.g; if (g.parent) g.parent.remove(g); } this.cook = null; this.act = 0; this.actT = 0; },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    return [['M1', 'A word from the chef', cd.pjm, 1.2]].concat(PJ_IDS.map((id, i) => [String(i + 1), PJ_DISH[id].n, this.cook && this.cook.d === id ? 0 : cd[PJ_DISH[id].cd], PJ_DISH[id].cdT]));
  },
  busy() { return !!this.cook; },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.pjm || 0) <= 0 && !this.busy()) this.speak();
    PJ_IDS.forEach((id, i) => { if (Input.pressed('Ability' + (i + 1))) { if (!this.busy() && (cd[PJ_DISH[id].cd] || 0) <= 0) this.startCook(id); else Sfx.deny(); } });
  },
  tick(dt) { if (this.cook) this.tickCook(dt); StandCtl.act = this.cook ? this.cook.act : this.actT > 0 ? this.act : 0; },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (!StandCtl.summoned && this.busy()) this.reset();
  },
  casing() { },
  iframes() { return false; },
  /* the cook spot: just in front of you at chest height */
  spot() { const f = StandCtl.fwd(); return Player.pos.clone().addScaledVector(f, 0.95).add(V3(0, 1.22, 0)); },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    if (this.cook) { m.root.position.lerp(this.spot().add(V3(0, 0.22, 0)), 1 - Math.exp(-16 * dt)); m.root.rotation.y = Math.atan2(S.fwd().x, S.fwd().z) + Math.PI; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    // at your right shoulder; it leans out to the side (never across your view) to talk
    const f = S.fwd(), r = SK.right(f), talk = S.act === 1;
    const tgt = Player.pos.clone().addScaledVector(r, talk ? 0.66 : 0.6).addScaledVector(f, talk ? 0.2 : -0.42);
    tgt.y = Player.pos.y + 1.4 + Math.sin(S.t * 2.2) * 0.05;
    m.root.position.lerp(tgt, 1 - Math.exp(-10 * dt));
    m.root.rotation.y = Math.atan2(f.x, f.z) + Math.PI * 0.85;   // the little ones look your way
    m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); PJM.pose(m, act, t, dt); },
  /* your own hands: up while it cooks, the right one swings out on the throw, and they scratch when you itch */
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm || !vm.R) return;
    const P = Player, t = S.t, intro = clamp(t * 4, 0, 1), C = this.cook;
    const itch = PJFX.runs.find(r => r.src === 'me' && r.kind === 'itch' && r.t < 2.2);
    for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) {
      let x = P.sway.x, y = Math.sin(t * 2.2 + s) * 0.01 - P.sway.y - (1 - intro) * 0.4, z = 0, rx = 0, ry = 0, rz = 0;
      if (itch) { x -= s * 0.16 + Math.sin(itch.t * 40 + s) * 0.03; y += 0.12 + Math.cos(itch.t * 36 + s) * 0.03; z -= 0.02; rz = s * 0.5; }
      else if (C && C.ph === 'cook') { x -= s * 0.04; y += 0.04; z -= 0.05; rx = 0.2; }
      else if (C && C.ph === 'throw' && s > 0) { const k = Math.sin(Math.min(1, C.t / 0.25) * Math.PI); y += 0.12 * k; z -= 0.3 * k; rx = 0.6 * k; }
      armSet(a, x, y, z, rx, ry, rz);
    }
  },
  /* ---- M1: a word from the chef ---- */
  speak() {
    StandCtl.cd.pjm = 1.2; this.act = 1; this.actT = 1.0;
    const i = (this.n++ + Math.floor(Math.random() * 3)) % PJ_LINES.length;
    PJScreen.say(() => { const m = StandCtl.model; return m && StandCtl.summoned ? m.big.g.getWorldPosition(V3()).add(V3(0, 0.32, 0)) : null; }, PJ_LINES[i]);
    for (let k = 0; k < 4; k++) Sfx.tone({ freq: rand(700, 1100), to: rand(500, 1300), type: 'triangle', gain: 0.035, dur: 0.07, delay: k * 0.075 });
    if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'pjw', l: i });
    // someone in front of you hears it too
    const r = G3.ray(14, 0.7), x = r.x;
    if (x && !G3.isP(x) && x.ow === 'ped' && x.ps !== 'flee' && typeof StreetLife !== 'undefined') StreetLife.say(x, pick(['Aw, thank you!', 'Who said that?', 'Grazie...?', 'Is my food talking?', 'Okay, I will!']), 'chat', 1.9);
  },
  /* ---- 1-4: whip it up, then throw it ---- */
  startCook(d) {
    const D = PJ_DISH[d]; StandCtl.cd[D.cd] = D.cdT;
    const B = PJD.build(d); B.items.forEach(o => o.scale.multiplyScalar(0.001)); B.sc = B.items.map(o => o.scale.clone().multiplyScalar(1000));
    B.g.scale.setScalar(0.01); R.scene.add(B.g);
    this.cook = { d, t: 0, ph: 'cook', act: 2, B, popped: 0, acc: 0 };
    Sfx.noise({ type: 'bandpass', freq: 3200, sweep: -1200, q: 0.6, gain: 0.07, dur: 0.5 });
  },
  tickCook(dt) {
    const C = this.cook; C.t += dt;
    const B = C.B, p = this.spot();
    if (C.ph === 'cook') {
      B.g.position.copy(p); B.g.scale.setScalar(Math.min(1, C.t / 0.12)); B.g.rotation.y += dt * 4;
      // the ingredients land one by one while the little ones swirl round it
      const n = B.items.length, want = Math.min(n, Math.floor(C.t / 0.36 * n) + 1);
      while (C.popped < want) { const i = C.popped++; B.items[i].scale.copy(B.sc[i]); if (i % 2 === 0) Sfx.tone({ freq: rand(900, 1400), type: 'triangle', gain: 0.025, dur: 0.04 }); }
      if ((C.acc += dt) > 0.09) { C.acc = 0; FX.puff(p.clone().add(V3(rand(-0.1, 0.1), 0.12, rand(-0.1, 0.1))), '#ffffff', 0.25, 0.5); Sfx.noise({ type: 'highpass', freq: 3800, q: 0.5, gain: 0.04, dur: 0.08 }); }
      if (C.t >= 0.42) {
        C.ph = 'throw'; C.t = 0; C.act = 3;
        B.items.forEach((o, i) => o.scale.copy(B.sc[i]));
        if (B.g.parent) B.g.parent.remove(B.g);
        const aim = PSweep.aim(40).p, o = p.clone(), v = aim.sub(o).normalize().multiplyScalar(17).add(V3(0, 1.4, 0));
        const id = SK.me() + ':' + (PJT.seq++);
        PJT.spawn(C.d, o, v, { mine: true, id });
        if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'pjd', id, d: C.d, a: [...o.toArray(), ...v.toArray()].map(q => +q.toFixed(2)) });
        Sfx.noise({ type: 'bandpass', freq: 1800, sweep: 2200, q: 1.4, gain: 0.16, dur: 0.16 });
        if (!this.told.throw) { this.told.throw = 1; UI.toast('Whoever it hits eats it. If it lands, walk up and press E to eat it yourself.', 'gold', 3600); }
        StandCtl.noise();
      }
      return;
    }
    if (C.t > 0.3) this.cook = null;
  }
};
Object.assign(KITS, { pj: PJK });
if (typeof BORROW !== 'undefined') BORROW.pj = {
  name: 'Cold Popsicle',
  start() { const o = R.camera.position.clone().addScaledVector(Player.forward(), 0.8), v = PSweep.aim(40).p.sub(o).normalize().multiplyScalar(17).add(V3(0, 1.4, 0)); PJT.spawn('pop', o, v, { mine: true, id: SK.me() + ':' + (PJT.seq++) }); return { t: 0, act: 1 }; },
  tick(s, dt) { s.t += dt; return s.t > 0.4; }
};

/* ======================= wiring ======================= */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'pj9') return PJM.model(standId, skinId); return mk0(standId, skinId); };
  // dishes, side effects, buffs, the chef's bubbles, and plates you can walk up to and eat
  let myPrompt = false;
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try {
      PJT.update(dt); PJFX.update(dt); PJB.tick(dt); PJScreen.sayTick(dt);
      if (typeof OpenWorld === 'undefined' || Game.mode !== OpenWorld) {
        const P = PJT.plates.length ? PJT.near() : null;
        if (P) { HUD.interact(`Eat the ${PJ_DISH[P.d].n}`, null, 'E', false, null); myPrompt = true; if (Input.pressed('KeyE')) PJT.eat(P); }
        else if (myPrompt) { myPrompt = false; HUD.interact(null); }
      }
    } catch (e) { console.warn('pearljam', e); }
    return r;
  };
  if (typeof OpenWorld !== 'undefined' && OpenWorld.footOptions) {
    const fo0 = OpenWorld.footOptions;
    OpenWorld.footOptions = function () { const P = PJT.plates.length ? PJT.near() : null; if (P) return { id: 'pjeat' + P.id, text: `Eat the ${PJ_DISH[P.d].n}`, fn: () => PJT.eat(P) }; return fo0.apply(this, arguments); };
  }
  // the cures: faster legs, harder hits, a thicker hide, and no catching fire
  const pu0 = Player.update;
  Player.update = function (dt) {
    const k = PJB.speedK();
    if (k === 1) return pu0.apply(this, arguments);
    const s0 = this.speedMul; this.speedMul = s0 * k;
    try { return pu0.apply(this, arguments); } finally { if (this.speedMul === s0 * k) this.speedMul = s0; else this.speedMul /= k; }
  };
  const pd0 = Player.damage;
  Player.damage = function (d, from) { if (PJB.has('guard')) d *= 0.6; return pd0.call(this, d, from); };
  const prs0 = Player.reset;
  Player.reset = function () { PJB.clear(); PJFX.clear(); PJScreen.clear(); return prs0.apply(this, arguments); };
  const cde0 = Combat.damageEnemy;
  Combat.damageEnemy = function (e, d, o = {}) {
    if (e && e._pj && e._pj.guard > 0) d *= 0.6;
    if (o.byMe !== false && PJB.has('strong')) d *= 1.35;
    return cde0.call(this, e, d, o);
  };
  if (typeof Coop !== 'undefined') {
    const ch0 = Coop.hit;
    Coop.hit = function (rp, dmg, kind, x) { if (PJB.has('strong')) dmg *= 1.35; return ch0.call(this, rp, dmg, kind, x); };
  }
  if (typeof Burn !== 'undefined') {
    const bim0 = Burn.igniteMe;
    Burn.igniteMe = function () { if (PJB.has('cool')) return; return bim0.apply(this, arguments); };
    const bn0 = Burn.npc;
    Burn.npc = function (e) { if (e && e._pj && e._pj.cool > 0) return; return bn0.apply(this, arguments); };
  }
  const clr0 = SK.clear;
  SK.clear = function () { PJK.reset(); return clr0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'pj' && StandCtl.summoned && PJK.cook) s = PJ_DISH[PJK.cook.d].n.toUpperCase();
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  // Pearl Jam never hits anyone, so the generic Stand-versus-player hits stay out of it
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) {
      const d = StandCtl.def();
      if (d && d.kit === 'pj') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  if (typeof Coop !== 'undefined') {
    const ofx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'pjd' || d.k === 'pjf' || d.k === 'pje' || d.k === 'pjw') {
        if (m.sameTab || !this.live()) return;
        const rp = this.remotes.get(m.peer), id = typeof d.id === 'string' ? d.id.slice(0, 60) : '', dish = PJ_DISH[d.d] ? d.d : null;
        if (d.k === 'pjd') {
          const a = d.a; if (!dish || !Array.isArray(a) || a.length !== 6 || !a.every(Number.isFinite)) return;
          const p = V3(a[0], a[1], a[2]); if (p.distanceTo(Player.pos) > 160) return;
          PJT.spawn(dish, p, V3(a[3], a[4], a[5]).clampLength(0, 30), { mine: false, id, by: m.peer });
        } else if (d.k === 'pjf') {
          if (id) PJT.removeId(id);
          if (!dish) return;
          if (d.to === this.me()) PJFX.me(dish);
          else { const v = this.remotes.get(d.to); if (v && v.hum) PJFX.body(v.hum, dish, { rp: v }); }
        } else if (d.k === 'pje') {
          if (id) PJT.removeId(id);
          if (dish && rp && rp.hum) PJFX.body(rp.hum, dish, { rp });
        } else if (d.k === 'pjw') {
          const i = d.l | 0; if (!rp || i < 0 || i >= PJ_LINES.length) return;
          PJScreen.say(() => rp.stand && rp.stand.kind === 'pj' && rp.root.parent ? rp.stand.big.g.getWorldPosition(V3()).add(V3(0, 0.32, 0)) : null, PJ_LINES[i]);
        }
        return;
      }
      return ofx0.apply(this, arguments);
    };
  }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { PJK.reset(); PJT.clear(); PJFX.clear(); PJScreen.clear(); PJB.clear(); } catch (e) { } return owx0.apply(this, arguments); };
}
