'use strict';
/* =====================================================================
   death13.js: DEATH 13 (Mythical).
   A grinning reaper that only exists in dreams: a dark purple cloak with
   no body inside, gold shoulders and three gold rings at the collar, a
   pink fishnet front and pink hem, gold gauntlets, a white clown mask
   with empty upturned eyes, a red nose and a fixed smile, a tall mitre
   with a gold rim and a gold ladder plate, and a huge silver scythe on a
   gold pole.
   Out in the world there is no Stand at all. R gives you a sleep spray:
   hold click on someone for about six seconds and they fold up asleep.
   Sleepers can't be hurt by anyone. E beside a sleeper: you lie down
   too, and you're both in their dream, a pastel carnival. Find them. R
   there summons Death 13. They can't call their Stand in a dream, and
   anything can happen. The dream lasts 15 seconds and every wound comes
   back with them.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.d13 = {
  name: 'Death 13', rarity: 'mythical', pal: ['#8a4cc4', '#e1b43c', '#ff7fbf'], feat: 'd139', kit: 'd13', cry: 'LALI-HO!', ability: 'Dream World',
  front: [1], lift: 0.25, stealthOk: true,
  desc: "A grinning reaper that only exists in dreams. R: no Stand comes out, you get a sleep spray. Hold click on someone for about six seconds and they collapse asleep, and nobody can hurt a sleeper. Press E beside them to enter their dream: your body sleeps too. In their dream, a carnival, find them and press R to summon Death 13. They can't call their Stand there, and anything can happen: birdcages, claw machines, a giant scythe. The dream lasts 15 seconds and every wound comes back with them."
};
if (!ARROW_POOL.includes('d13')) ARROW_POOL.push('d13');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.d13 = '#9b5bd6';
const _dV = new THREE.Vector3(), _dW = new THREE.Vector3(), D13_UP = 700, D13_R = 25, D13_LEN = 15;
const D13_SPRAY = 6, D13_SLEEP = 25;

function d13Rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const d13Basic = (() => { const c = {}; return (col, o) => { if (o) return new THREE.MeshBasicMaterial(Object.assign({ color: col }, o)); return c[col] || (c[col] = new THREE.MeshBasicMaterial({ color: col })); }; })();
/* canvas textures, drawn once */
const D13T = {
  c: {},
  make(key, w, h, draw, rep) {
    if (this.c[key]) return this.c[key];
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv); if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    t.anisotropy = 4; return (this.c[key] = t);
  },
  checker() { return this.make('chk', 128, 128, (x, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#ffaad6' : '#fff1de'; x.fillRect(i * 32, j * 32, 32, 32); } }, [26, 26]); },
  stripes(a, b, n = 8) { return this.make('st' + a + b + n, 128, 8, (x, w, h) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * w / n, 0, w / n + 1, h); } }); },
  spiral(a, b) { return this.make('sp' + a + b, 128, 128, (x) => { x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.strokeStyle = b; x.lineWidth = 9; x.beginPath(); for (let t = 0; t < 26; t += 0.08) { const r = t * 2.4, px = 64 + Math.cos(t) * r, py = 64 + Math.sin(t) * r; t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }); },
  fishnet() { return this.make('fn', 64, 64, (x) => { x.clearRect(0, 0, 64, 64); x.strokeStyle = '#ff7fbf'; x.lineWidth = 2.2; for (let i = -64; i < 128; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke(); } }, [3, 4]); }
};

/* ======================= Death 13 ======================= */
const D13M = {
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.04, emissive: c, emissiveIntensity: 0.28 }, o || {}));
    return {
      M, pal,
      robe: std(SF.mix(pal[0], '#12041c', 0.55), { side: THREE.DoubleSide, roughness: 0.75 }),
      robeIn: std('#14061e', { side: THREE.DoubleSide, emissiveIntensity: 0.05 }),
      gold: std(pal[1], { metalness: 0.7, roughness: 0.3, emissiveIntensity: 0.25 }),
      pink: std(pal[2], { roughness: 0.5, emissiveIntensity: 0.3 }),
      net: new THREE.MeshStandardMaterial({ map: D13T.fishnet(), transparent: true, side: THREE.DoubleSide, color: '#ffffff', emissive: pal[2], emissiveIntensity: 0.4, alphaTest: 0.3 }),
      mask: std('#f6efe2', { roughness: 0.35, emissiveIntensity: 0.32 }),
      hole: std('#07030a', { emissiveIntensity: 0 }),
      red: std('#d4202a', { roughness: 0.3, emissiveIntensity: 0.3 }),
      cheek: std('#ff9cc8', { roughness: 0.5, emissiveIntensity: 0.3 }),
      silver: std('#dfe3ec', { metalness: 0.85, roughness: 0.18, emissive: '#9aa3b8', emissiveIntensity: 0.25, side: THREE.DoubleSide }),
      hat: std(SF.mix(pal[0], '#6a2a9a', 0.35), { roughness: 0.6 })
    };
  },
  bladeGeo: null, mitreGeo: null,
  model(standId, skinId) {
    const X = this.mats(standId, skinId), U = new THREE.SphereGeometry(1, 20, 14);
    const E = (par, mat, x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0, geo = U) => { const o = mesh(geo, mat, par, x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(ax, ay, az); return o; };
    const root = new THREE.Group(), B = grp(root, 0, 0, 0);
    // the cloak: open down the front, a fishnet panel over the dark inside
    const prof = [[0.0, 1.66], [0.13, 1.66], [0.27, 1.58], [0.31, 1.42], [0.33, 1.15], [0.38, 0.82], [0.45, 0.5], [0.53, 0.26]].map(([r, y]) => new THREE.Vector2(r, y));
    mesh(new THREE.LatheGeometry(prof, 30, 0.42, TAU - 0.84), X.robe, B, 0, 0, 0);
    mesh(new THREE.LatheGeometry(prof.map(v => new THREE.Vector2(v.x * 0.9, v.y)), 18, 0, TAU), X.robeIn, B, 0, 0, 0).castShadow = false;
    mesh(new THREE.LatheGeometry(prof, 6, -0.42, 0.84), X.net, B, 0, 0, 0).castShadow = false;
    // a pink hem: little triangles all round and a big one at the front
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; const c = mesh(new THREE.ConeGeometry(0.06, 0.16, 4), X.pink, B, Math.sin(a) * 0.52, 0.2, Math.cos(a) * 0.52); c.rotation.x = Math.PI; }
    const ft = mesh(new THREE.ConeGeometry(0.16, 0.34, 3), X.pink, B, 0, 0.12, 0.5); ft.rotation.set(Math.PI, 0, 0); ft.scale.z = 0.3;
    // gold shoulders and three gold rings at the collar
    const HS = new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2);
    for (const s of [-1, 1]) E(B, X.gold, s * 0.27, 1.55, 0, 0.15, 0.1, 0.15, 0, 0, s * -0.45, HS);
    [[1.64, 0.17], [1.72, 0.15], [1.8, 0.13]].forEach(([y, r]) => { const t = mesh(new THREE.TorusGeometry(r, 0.035, 8, 22), X.gold, B, 0, y, 0); t.rotation.x = Math.PI / 2; });
    // the head: a clown mask with empty upturned eyes, a red nose and a fixed smile
    const H = grp(B, 0, 2.0, 0.01);
    E(H, X.mask, 0, 0, 0, 0.15, 0.19, 0.14);
    for (const s of [-1, 1]) {
      E(H, X.hole, s * 0.058, 0.035, 0.12, 0.05, 0.03, 0.022, 0, 0, s * 0.42);
      E(H, X.cheek, s * 0.085, -0.045, 0.108, 0.03, 0.022, 0.012, 0, s * 0.5, 0);
      E(H, X.hole, s * 0.058, 0.07, 0.118, 0.035, 0.006, 0.01, 0, 0, s * -0.3);
    }
    E(H, X.red, 0, -0.01, 0.148, 0.034, 0.034, 0.034);
    const sm = mesh(new THREE.TorusGeometry(0.068, 0.011, 6, 18, Math.PI), X.red, H, 0, -0.07, 0.118); sm.rotation.set(0.25, 0, Math.PI); sm.scale.y = 0.75;
    // the mitre: tall and pointed, a gold rim and a gold ladder up the front
    if (!this.mitreGeo) {
      const s = new THREE.Shape(); s.moveTo(-0.15, 0); s.lineTo(0.15, 0); s.lineTo(0.15, 0.24); s.quadraticCurveTo(0.12, 0.42, 0, 0.52); s.quadraticCurveTo(-0.12, 0.42, -0.15, 0.24); s.lineTo(-0.15, 0);
      this.mitreGeo = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }); this.mitreGeo.translate(0, 0, -0.1);
    }
    const mi = grp(H, 0, 0.12, -0.01); mi.rotation.x = -0.08;
    mesh(this.mitreGeo, X.hat, mi, 0, 0, 0);
    mesh(new THREE.BoxGeometry(0.36, 0.06, 0.26), X.gold, mi, 0, 0.02, 0);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.016, 0.38, 0.012), X.gold, mi, s * 0.045, 0.25, 0.125);
    for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.09, 0.014, 0.012), X.gold, mi, 0, 0.1 + i * 0.058, 0.126);
    // arms: purple sleeves, gold gauntlets, clawed gold hands
    const arms = {};
    for (const s of [1, -1]) {
      const k = s > 0 ? 'L' : 'R', sh = grp(B, s * 0.3, 1.5, 0);
      mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.36, 10), X.robe, sh, 0, -0.18, 0);
      const el = grp(sh, 0, -0.36, 0);
      mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.3, 10), X.gold, el, 0, -0.15, 0);
      const cuff = mesh(new THREE.ConeGeometry(0.11, 0.1, 10, 1, true), X.gold, el, 0, -0.02, 0); cuff.rotation.x = Math.PI;
      const hd = grp(el, 0, -0.33, 0);
      E(hd, X.gold, 0, 0, 0, 0.06, 0.07, 0.04);
      for (let i = 0; i < 4; i++) { const c = mesh(new THREE.ConeGeometry(0.014, 0.1, 6), X.gold, hd, (i - 1.5) * 0.026, -0.1, 0.01); c.rotation.x = Math.PI + 0.3; }
      arms[k] = { sh, el, hd };
    }
    // the scythe, in the right hand: a gold pole, a gold block at the top, a big silver blade
    if (!this.bladeGeo) {
      const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.5, 0.22, 0.95, -0.2); s.quadraticCurveTo(0.52, 0.06, 0.02, -0.12); s.lineTo(0, 0);
      this.bladeGeo = new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false }); this.bladeGeo.translate(0, 0, -0.0075);
    }
    const scy = grp(arms.R.hd, 0, -0.02, 0.02);
    mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.3, 10), X.gold, scy, 0, 0.55, 0);
    mesh(new THREE.BoxGeometry(0.09, 0.15, 0.09), X.gold, scy, 0, 1.72, 0);
    mesh(new THREE.SphereGeometry(0.035, 10, 8), X.gold, scy, 0, -0.6, 0);
    const bl = mesh(this.bladeGeo, X.silver, scy, 0, 1.68, 0); bl.rotation.set(0, Math.PI, 0); bl.scale.setScalar(1.05);
    root.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
    return { root, B, H, arms, scy, X, kit: 'd13', kind: 'd13', side: 1, preview: { s: 0.62, y: 0.0 }, idle(t, dt) { D13M.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 floating, scythe up · 1 scythe slash · 2 arms up, conjuring · 3 scythe raised overhead · 4 the chop · 5 laughing */
  pose(m, act, t, dt) {
    if (!m.arms) return;
    const A = m.arms, s = m.side || 1, k = (o, x, y, z, r = 14) => { o.rotation.x = damp(o.rotation.x, x, r, dt); o.rotation.y = damp(o.rotation.y, y, r, dt); o.rotation.z = damp(o.rotation.z, z, r, dt); };
    let bob = Math.sin(t * 1.8) * 0.06, lean = 0, head = [Math.sin(t * 0.9) * 0.08, Math.sin(t * 0.6) * 0.3, Math.sin(t * 1.3) * 0.12];
    switch (act) {
      case 1: k(A.R.sh, -1.35, s * -1.15, -0.25, 30); k(A.R.el, -0.15, 0, 0, 30); k(m.scy, 1.2, 0, s * -0.3, 30); k(A.L.sh, -0.3, 0, 0.6, 20); k(A.L.el, -0.6, 0, 0, 20); lean = 0.15; break;
      case 2: k(A.R.sh, -2.5, 0, -0.35); k(A.R.el, -0.3, 0, 0); k(m.scy, 2.8, 0, 0); k(A.L.sh, -2.6, 0, 0.4); k(A.L.el, -0.3, 0, 0); head = [-0.35, 0, Math.sin(t * 9) * 0.1]; break;
      case 3: k(A.R.sh, -2.95, 0, -0.15, 18); k(A.R.el, -0.25, 0, 0, 18); k(m.scy, 2.6, Math.PI / 2, 0, 18); k(A.L.sh, -2.7, 0, 0.2, 18); k(A.L.el, -0.4, 0, 0, 18); lean = -0.2; head = [-0.3, 0, 0]; break;
      case 4: k(A.R.sh, -0.55, 0, -0.1, 34); k(A.R.el, -0.1, 0, 0, 34); k(m.scy, 2.2, Math.PI / 2, 0, 34); k(A.L.sh, -0.7, 0, 0.15, 34); k(A.L.el, -0.2, 0, 0, 34); lean = 0.45; head = [0.25, 0, 0]; break;
      case 5: bob += Math.abs(Math.sin(t * 18)) * 0.05; k(A.R.sh, -0.5, 0, -0.5); k(A.R.el, -1.0, 0, 0); k(m.scy, 1.5, 0, 0); k(A.L.sh, -0.3, 0, 1.0 + Math.sin(t * 18) * 0.1); k(A.L.el, -1.4, 0, 0); head = [-0.45, 0, Math.sin(t * 18) * 0.12]; break;
      default: k(A.R.sh, -0.45, 0.2, -0.3, 8); k(A.R.el, -0.9, 0, 0, 8); k(m.scy, 1.35, -0.5, 0.4, 8); k(A.L.sh, -0.2 + Math.sin(t * 1.4) * 0.1, 0, 0.45, 8); k(A.L.el, -0.55, 0, 0, 8);
    }
    m.B.position.y = damp(m.B.position.y, bob, 10, dt);
    m.B.rotation.x = damp(m.B.rotation.x, lean, 10, dt);
    k(m.H, head[0], head[1], head[2], 10);
  },
  /* the empty model while it's just a spray can */
  blank() { return { root: new THREE.Group(), kit: 'd13', kind: 'd13x', preview: { s: 1, y: 0 }, idle() { } }; }
};

/* ======================= the dream: a pastel carnival ======================= */
const D13W = {
  build(C, seed) {
    const rnd = d13Rng(seed), g = new THREE.Group(), own = [], anim = [], boxes = [];
    g.position.copy(C);
    const B = d13Basic, nm = (geo, mat, par, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); (par || g).add(o); own.push(geo); return o; };
    const col = (x0, y0, z0, x1, y1, z1) => { const b = new THREE.Box3(V3(C.x + x0, C.y + y0, C.z + z0), V3(C.x + x1, C.y + y1, C.z + z1)); boxes.push(b); return b; };
    const pastel = ['#ff9ccc', '#a8d8ff', '#ffe28a', '#b8f2c4', '#d4b8ff', '#ffb898'];
    // the sky: a dome fading from pink overhead to peach at the horizon
    const dg = new THREE.SphereGeometry(80, 32, 18), cs = [], top = new THREE.Color('#f7a8d8'), mid = new THREE.Color('#c8b4ff'), low = new THREE.Color('#ffe2c2'), pa = dg.attributes.position;
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i) / 80, c = y > 0.25 ? mid.clone().lerp(top, (y - 0.25) / 0.75) : low.clone().lerp(mid, clamp((y + 0.2) / 0.45, 0, 1)); cs.push(c.r, c.g, c.b); }
    dg.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
    const domeM = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }); own.push(domeM);
    const dome = nm(dg, domeM, g, 0, 0, 0); dome.renderOrder = -1;
    // a smiling crescent moon, and clouds
    const moonM = B('#fff3b0', { fog: false }); own.push(moonM);
    const moon = nm(new THREE.TorusGeometry(6, 1.6, 10, 30, Math.PI * 1.15), moonM, g, -30, 42, -52); moon.rotation.set(0.2, 0.5, 2.3);
    const cloudM = B('#ffffff', { fog: false, transparent: true, opacity: 0.92 }); own.push(cloudM);
    const SG = new THREE.SphereGeometry(1, 14, 10); own.push(SG);
    for (let i = 0; i < 12; i++) {
      const a = rnd() * TAU, r = 48 + rnd() * 16, cg = grp(g, Math.cos(a) * r, 14 + rnd() * 22, Math.sin(a) * r);
      for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(SG, cloudM); c.position.set((k - 1.5) * 2.4, rnd() * 1.2, rnd() * 1.5); c.scale.set(3 + rnd() * 2, 2 + rnd(), 2.5); cg.add(c); }
      anim.push({ o: cg, f: (o, t) => { o.position.y += Math.sin(t * 0.3 + i) * 0.004; } });
    }
    // under your feet: a checkered floor, a sea of cloud beyond the fence
    const fl = nm(new THREE.CircleGeometry(D13_R + 1, 72), new THREE.MeshBasicMaterial({ map: D13T.checker() }), g, 0, 0, 0); fl.rotation.x = -Math.PI / 2; own.push(fl.material);
    const sea = nm(new THREE.RingGeometry(D13_R + 0.9, 79, 72), B('#fff0f8', { fog: false }), g, 0, -0.4, 0); sea.rotation.x = -Math.PI / 2; own.push(sea.material);
    // the fence: candy-striped posts and a pink rope
    const postM = new THREE.MeshBasicMaterial({ map: D13T.stripes('#ffffff', '#ff6fae', 6) }); own.push(postM);
    const PG = new THREE.CylinderGeometry(0.09, 0.09, 1.3, 10), BG = new THREE.SphereGeometry(0.14, 10, 8); own.push(PG, BG);
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = Math.cos(a) * (D13_R + 0.4), z = Math.sin(a) * (D13_R + 0.4); const p = new THREE.Mesh(PG, postM); p.position.set(x, 0.65, z); g.add(p); const b = new THREE.Mesh(BG, B(pastel[i % 6])); b.position.set(x, 1.36, z); g.add(b); }
    const rope = nm(new THREE.TorusGeometry(D13_R + 0.4, 0.05, 6, 160), B('#ff6fae'), g, 0, 1.08, 0); rope.rotation.x = Math.PI / 2;
    // the Ferris wheel
    {
      const fw = grp(g, -13, 0, -11); fw.rotation.y = 0.65;
      const legM = B('#ffffff'), W = grp(fw, 0, 9.6, 0);
      for (const z of [-1.3, 1.3]) for (const s of [-1, 1]) { const L = nm(new THREE.BoxGeometry(0.28, 10.6, 0.28), legM, fw, s * 2.6, 4.8, z); L.rotation.z = s * 0.27; }
      nm(new THREE.CylinderGeometry(0.55, 0.55, 2.9, 14), B('#ff6fae'), W, 0, 0, 0).rotation.x = Math.PI / 2;
      for (const z of [-0.9, 0.9]) { nm(new THREE.TorusGeometry(8, 0.16, 8, 60), B('#ffffff'), W, 0, 0, z); nm(new THREE.TorusGeometry(7.3, 0.1, 6, 60), B('#ffc6e2'), W, 0, 0, z); }
      const cups = [];
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU, sp = nm(new THREE.BoxGeometry(0.12, 8, 0.12), B('#ffffff'), W, Math.cos(a) * 4, Math.sin(a) * 4, 0); sp.rotation.z = a - Math.PI / 2;
        const hang = grp(W, Math.cos(a) * 8, Math.sin(a) * 8, 0), cup = grp(hang, 0, -0.9, 0);
        nm(new THREE.CylinderGeometry(0.75, 0.6, 0.85, 14), B(pastel[i % 6]), cup, 0, 0, 0);
        nm(new THREE.ConeGeometry(0.85, 0.5, 14), B('#ffffff'), cup, 0, 1.0, 0);
        nm(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 6), B('#ffffff'), hang, 0, -0.2, 0);
        cups.push(hang);
      }
      anim.push({ o: W, f: (o, t) => { o.rotation.z = t * 0.18; for (const c of cups) c.rotation.z = -o.rotation.z; } });
      const fx = -13, fz = -11; col(fx - 3.2, 0, fz - 1.8, fx + 3.2, 1.2, fz + 1.8);
      void fx; void fz;
    }
    // the carousel
    {
      const cx = 12, cz = -8, ca = grp(g, cx, 0, cz), spin = grp(ca, 0, 0, 0);
      nm(new THREE.CylinderGeometry(4.3, 4.4, 0.45, 32), B('#ffd2ea'), ca, 0, 0.22, 0);
      nm(new THREE.CylinderGeometry(4.45, 4.45, 0.12, 32), B('#e8b84a'), ca, 0, 0.47, 0);
      nm(new THREE.CylinderGeometry(0.38, 0.38, 4.6, 14), B('#e8b84a'), spin, 0, 2.5, 0);
      const can = nm(new THREE.ConeGeometry(4.9, 1.9, 24, 1, true), new THREE.MeshBasicMaterial({ map: D13T.stripes('#ff7fbf', '#fff3f8', 24), side: THREE.DoubleSide }), spin, 0, 5.4, 0); own.push(can.material);
      nm(new THREE.CylinderGeometry(4.9, 4.9, 0.5, 24, 1, true), new THREE.MeshBasicMaterial({ map: D13T.stripes('#e8b84a', '#ff7fbf', 24), side: THREE.DoubleSide }), spin, 0, 4.25, 0);
      nm(new THREE.SphereGeometry(0.35, 12, 10), B('#e8b84a'), spin, 0, 6.5, 0);
      const horses = [];
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU, hg = grp(spin, Math.cos(a) * 3.2, 0, Math.sin(a) * 3.2); hg.rotation.y = -a;
        nm(new THREE.CylinderGeometry(0.05, 0.05, 3.9, 8), B('#e8b84a'), hg, 0, 2.4, 0);
        const h = this.horse(nm, B, pastel[i % 6], hg); h.position.y = 1.5; horses.push(h);
      }
      anim.push({ o: spin, f: (o, t) => { o.rotation.y = t * 0.45; horses.forEach((h, i) => { h.position.y = 1.4 + Math.sin(t * 2.2 + i * 1.3) * 0.32; }); } });
      col(cx - 3.05, 0, cz - 3.05, cx + 3.05, 0.5, cz + 3.05); col(cx - 0.4, 0, cz - 0.4, cx + 0.4, 5, cz + 0.4);
    }
    // the big top
    {
      const tx = 0, tz = -18.5, tg = grp(g, tx, 0, tz);
      const wall = nm(new THREE.CylinderGeometry(5.6, 5.6, 3.6, 30, 1, true), new THREE.MeshBasicMaterial({ map: D13T.stripes('#e8434f', '#fff3e8', 30), side: THREE.DoubleSide }), tg, 0, 1.8, 0); own.push(wall.material);
      const roof = nm(new THREE.ConeGeometry(6.2, 4.2, 30, 1, true), new THREE.MeshBasicMaterial({ map: D13T.stripes('#e8434f', '#fff3e8', 30), side: THREE.DoubleSide }), tg, 0, 5.7, 0); void roof;
      nm(new THREE.PlaneGeometry(2.2, 2.8), B('#3a1030'), tg, 0, 1.4, 5.62);
      nm(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), B('#ffffff'), tg, 0, 8.5, 0);
      const flag = nm(new THREE.PlaneGeometry(1.0, 0.6), B('#ff7fbf', { side: THREE.DoubleSide }), tg, 0.5, 9.0, 0); own.push(flag.material);
      anim.push({ o: flag, f: (o, t) => { o.rotation.y = Math.sin(t * 3) * 0.4; } });
      col(tx - 4, 0, tz - 4, tx + 4, 7.6, tz + 4);
    }
    // stalls round the edge
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 0.15 + i * 0.36 + (i > 2 ? Math.PI * 0.55 : 0), r = 19.5, x = Math.cos(a) * r, z = Math.sin(a) * r, sg = grp(g, x, 0, z); sg.rotation.y = -a - Math.PI / 2;
      nm(new THREE.BoxGeometry(2.6, 1.05, 1.0), B(pastel[(i + 2) % 6]), sg, 0, 0.52, 0);
      nm(new THREE.BoxGeometry(2.6, 2.6, 0.12), B('#fff6ec'), sg, 0, 1.3, -1.1);
      const aw = nm(new THREE.BoxGeometry(2.9, 0.1, 1.6), new THREE.MeshBasicMaterial({ map: D13T.stripes(pastel[i % 6], '#ffffff', 10) }), sg, 0, 2.7, -0.4); aw.rotation.x = 0.25; own.push(aw.material);
      for (let k = 0; k < 4; k++) nm(new THREE.SphereGeometry(0.2, 10, 8), B(pastel[(k + i) % 6]), sg, -0.9 + k * 0.6, 1.25, -0.2);
      col(C.x * 0 + x - 1.4, 0, z - 1.4, x + 1.4, 1.05, z + 1.4);
    }
    // giant lollipops
    for (let i = 0; i < 6; i++) {
      const a = rnd() * TAU, r = 9 + rnd() * 12, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.hypot(x + 13, z + 11) < 7 || Math.hypot(x - 12, z + 8) < 7 || Math.hypot(x, z + 18.5) < 8) continue;
      const lg = grp(g, x, 0, z);
      nm(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 8), B('#ffffff'), lg, 0, 1.6, 0);
      const disc = nm(new THREE.CylinderGeometry(0.95, 0.95, 0.16, 28), [B('#ff9ccc'), new THREE.MeshBasicMaterial({ map: D13T.spiral(pastel[i % 6], '#ffffff') }), new THREE.MeshBasicMaterial({ map: D13T.spiral(pastel[i % 6], '#ffffff') })], lg, 0, 3.6, 0);
      disc.rotation.x = Math.PI / 2; own.push(disc.material[1], disc.material[2]);
      anim.push({ o: disc, f: (o, t) => { o.rotation.y = t * 0.6 + i; } });
    }
    // teacups on a turning saucer
    {
      const sg = grp(g, -9, 0, 9), spin = grp(sg, 0, 0, 0);
      nm(new THREE.CylinderGeometry(4, 4, 0.2, 30), B('#bfe6ff'), sg, 0, 0.1, 0);
      const cups = [];
      for (let i = 0; i < 3; i++) {
        const a = i / 3 * TAU, cg = grp(spin, Math.cos(a) * 2.2, 0.2, Math.sin(a) * 2.2);
        const prof = [[0.0, 0], [0.75, 0.05], [1.05, 0.45], [1.15, 1.0], [1.08, 1.02]].map(([r, y]) => new THREE.Vector2(r, y));
        nm(new THREE.LatheGeometry(prof, 22), B(pastel[(i * 2) % 6], { side: THREE.DoubleSide }), cg, 0, 0, 0);
        nm(new THREE.TorusGeometry(0.32, 0.08, 6, 14), B('#ffffff'), cg, 1.2, 0.55, 0);
        cups.push(cg);
      }
      anim.push({ o: spin, f: (o, t) => { o.rotation.y = t * 0.5; cups.forEach((c, i) => { c.rotation.y = t * (1.3 + i * 0.3); }); } });
    }
    // balloons drifting everywhere
    const strM = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }); own.push(strM);
    for (let i = 0; i < 34; i++) {
      const a = rnd() * TAU, r = rnd() * (D13_R - 2), y = 4 + rnd() * 13, bg = grp(g, Math.cos(a) * r, y, Math.sin(a) * r);
      const b = new THREE.Mesh(SG, B(pastel[i % 6])); b.scale.set(0.42, 0.52, 0.42); bg.add(b);
      const sgeo = new THREE.BufferGeometry().setFromPoints([V3(0, -0.52, 0), V3(0.05, -1.4, 0.03), V3(-0.04, -2.1, 0)]); own.push(sgeo);
      bg.add(new THREE.Line(sgeo, strM));
      const y0 = y, ph = rnd() * TAU;
      anim.push({ o: bg, f: (o, t) => { o.position.y = y0 + Math.sin(t * 0.8 + ph) * 0.5; o.rotation.z = Math.sin(t * 0.6 + ph) * 0.1; } });
    }
    g.traverse(o => { if (o.isMesh || o.isLine) { o.castShadow = false; o.receiveShadow = false; o.userData.d13 = true; } });
    R.scene.add(g);
    return { g, C: C.clone(), R: D13_R, boxes, anim, own, seed, t: 0 };
  },
  /* a carousel horse (also the ones that stampede) */
  horse(nm, B, color, par) {
    const h = new THREE.Group(); par.add(h);
    const S = new THREE.SphereGeometry(1, 14, 10), body = new THREE.Mesh(S, B('#ffffff')); body.scale.set(0.3, 0.3, 0.62); h.add(body);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.22), B('#ffffff')); neck.position.set(0, 0.3, 0.52); neck.rotation.x = 0.5; h.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.42), B('#ffffff')); head.position.set(0, 0.55, 0.72); h.add(head);
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.2), B(color)); mane.position.set(0, 0.42, 0.42); mane.rotation.x = 0.5; h.add(mane);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.4), B(color)); saddle.position.set(0, 0.29, -0.02); h.add(saddle);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.5, 6), B(color)); tail.position.set(0, 0.05, -0.68); tail.rotation.x = -2.3; h.add(tail);
    h.legs = [];
    for (const [x, z] of [[-0.14, 0.38], [0.14, 0.38], [-0.14, -0.38], [0.14, -0.38]]) { const L = grp(h, x, -0.15, z); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.55, 6), B('#ffffff')); m.position.y = -0.27; L.add(m); L.rotation.x = z > 0 ? -0.8 : 0.7; h.legs.push(L); }
    if (nm) h.traverse(o => { if (o.isMesh) o.userData.d13 = true; });
    return h;
  },
  /* somewhere open to drop someone */
  spot(W, rnd) {
    for (let k = 0; k < 40; k++) {
      const a = rnd() * TAU, r = 10 + rnd() * 9, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.hypot(x + 13, z + 11) < 5 || Math.hypot(x - 12, z + 8) < 6 || Math.hypot(x, z + 18.5) < 7 || Math.hypot(x + 9, z - 9) < 5 || Math.hypot(x, z - 9) < 5) continue;
      return V3(W.C.x + x, W.C.y, W.C.z + z);
    }
    return V3(W.C.x, W.C.y, W.C.z - 8);
  },
  tick(W, dt) { W.t += dt; for (const A of W.anim) A.f(A.o, W.t); },
  dispose(W) {
    if (!W) return;
    if (W.g.parent) W.g.parent.remove(W.g);
    const seen = new Set();
    W.g.traverse(o => { if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); } });
    for (const x of W.own) if (x && x.dispose && !seen.has(x)) { seen.add(x); x.dispose(); }
  }
};
/* is this point inside a dream (mine, or the one I'm trapped in)? */
function d13World() { return (D13.dream && D13.dream.W) || D13V.world || null; }
function d13In(p, W = d13World()) { return !!W && Math.abs(p.y - W.C.y) < 80 && Math.hypot(p.x - W.C.x, p.z - W.C.z) < 90; }

/* ======================= little helpers ======================= */
function d13Z(p) {
  const s = makeSprite('Z', { size: 64, color: '#d9c6ff', stroke: '#2a1640', height: 0.24 }); s.position.copy(p);
  const dx = rand(-0.2, 0.2);
  const e = FX.add(s, 1.8, (e, dt) => { e.obj.position.y += dt * 0.45; e.obj.position.x += dx * dt; const k = e.t / e.life; e.obj.material.opacity = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8; e.obj.scale.multiplyScalar(1 + dt * 0.3); });
  e.own = true;
}
function d13Ring(p, color = '#ffd1ea', r = 2.4, life = 0.5) {
  const m = new THREE.Mesh(d13Ring.g || (d13Ring.g = new THREE.RingGeometry(0.8, 1, 40)), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.copy(p).add(V3(0, 0.05, 0));
  FX.add(m, life, (e) => { const k = e.t / e.life; e.obj.scale.setScalar(r * (0.12 + k)); e.obj.material.opacity = 0.85 * (1 - k); }).own = true;
}
function d13Slam(p, big = 1) {
  d13Ring(p, '#ffd1ea', 2.6 * big, 0.5);
  FX.particles(p.clone().add(V3(0, 0.2, 0)), Math.round(12 * big), FX.geo.chunk, FX.mat('#f4c6dd'), 4.5, 0.7, 12);
  FX.puff(p.clone().add(V3(0, 0.3, 0)), '#ffe6f2', 1.4 * big, 0.8);
  const k = Sfx.distGain(p);
  Sfx.noise({ type: 'lowpass', freq: 300, sweep: -140, q: 0.8, gain: 0.4 * k * big, dur: 0.45 }); Sfx.tone({ freq: 80, to: 40, type: 'sine', gain: 0.3 * k, dur: 0.35 });
  const d = Player.pos.distanceTo(p); if (d < 10) Player.kick -= 0.03 * (1 - d / 10);
}
function d13Jingle(n = 5, base = 880) { const sc = [0, 4, 7, 12, 7, 4, 9, 12]; for (let i = 0; i < n; i++) Sfx.tone({ freq: base * Math.pow(2, sc[i % 8] / 12), type: 'triangle', gain: 0.04, dur: 0.1, delay: i * 0.08 }); }
function d13Laugh(p) {
  FX.text(p.clone().add(V3(0, 0.4, 0)), 'LALI-HO!', '#e7a8ff', 0.46, 1.3);
  const k = p ? Sfx.distGain(p) : 1;
  for (let i = 0; i < 5; i++) Sfx.tone({ freq: 420 - i * 18, to: 300 - i * 10, type: 'sawtooth', gain: 0.045 * k, dur: 0.12, delay: i * 0.13 });
}
/* a sleeping body: lie it on its back with its arms at its sides */
function d13Lay(hum, p, dir, y) {
  hum.resetPose();
  const J = hum.j; J.shL.rotation.z = 0.12; J.shR.rotation.z = -0.12; J.elL.rotation.x = -0.25; J.elR.rotation.x = -0.25; J.head.rotation.y = 0.35;
  const head = V3(p.x + dir.x * 0.85, y, p.z + dir.z * 0.85);
  layBody(hum, head, dir, Math.PI, y, 0.1);
}
function d13Copy(root) { try { const c = root.clone(true); c.traverse(o => { if (o.isSprite) o.visible = false; }); return c; } catch (e) { return null; } }

/* ======================= drowsy, then asleep (the ones I spray) ======================= */
const D13Z = {
  m: new Map(), sendT: 0,
  rec(x) { let r = this.m.get(x); if (!r) { r = { x, z: 0, st: 'drowsy', last: 0, t: 0, yawn: 0, sp0: x.speedMul || 1, sentK: -1 }; this.m.set(x, r); } return r; },
  /* this frame's spray: everyone in the mist gets drowsier */
  spray(dt) {
    const xs = G3.cone(3.8, 0.55, { dy: 2.2 });
    for (const x of xs) {
      if (x.dead) continue;
      const r = this.rec(x); if (r.st !== 'drowsy') continue;
      r.z = Math.min(1, r.z + dt / D13_SPRAY); r.last = 0.25;
      if (!G3.isP(x) && !x.remote) {
        x.speedMul = r.sp0 * (1 - 0.6 * r.z);
        if (r.z > 0.3 && r.yawn < 1) { r.yawn = 1; this.yawn(x); }
        if (r.z > 0.7 && r.yawn < 2) { r.yawn = 2; this.yawn(x); }
        if (x.flinch && Math.random() < dt * 1.5 * r.z) x.flinch(null, false);
      }
      if (r.z >= 1) this.sleep(r);
    }
  },
  yawn(x) {
    if (x.ow === 'ped' && typeof StreetLife !== 'undefined') StreetLife.say(x, pick(['So... sleepy...', 'Mmh... what smells so sweet?', 'I just need... a little nap...', 'Why am I so tired...']), 'chat', 2);
    else FX.text(G3.head(x).add(V3(0, 0.35, 0)), 'yaaawn...', '#d9c6ff', 0.26, 1.2);
    Sfx.tone({ freq: 260, to: 150, type: 'sine', gain: 0.06 * Sfx.distGain(x.pos), dur: 0.8 });
  },
  sleep(r) {
    const x = r.x; r.st = 'sleep'; r.t = 0; r.z = 1;
    const f = x.pos.clone().sub(Player.pos); f.y = 0; if (f.lengthSq() < 0.01) f.set(0, 0, 1); f.normalize();
    r.dir = V3(-f.z, 0, f.x).multiplyScalar(Math.random() < 0.5 ? 1 : -1);
    FX.puff(x.pos.clone().add(V3(0, 0.4, 0)), '#e8dcff', 1, 0.8);
    Sfx.noise({ type: 'lowpass', freq: 200, q: 0.7, gain: 0.25 * Sfx.distGain(x.pos), dur: 0.3 });
    if (G3.isP(x)) { if (Coop.live()) Coop.emit('fx', { k: 'd13s', to: x.peer, ph: 'sleep' }); }
    else if (!x.remote) this.npcSleep(x, r);
    D13K.tell('sleep', 'Out cold. Nobody can hurt a sleeper. Stand next to them and press E to enter their dream.', 3800);
  },
  npcSleep(e, r) {
    e.speedMul = r.sp0; e.vel.set(0, 0, 0);
    r.u0 = Object.prototype.hasOwnProperty.call(e, 'update') ? e.update : null;
    r.h0 = Object.prototype.hasOwnProperty.call(e, 'hit') ? e.hit : null;
    e.update = function (dt) { D13Z.lie(e, r, dt); };
    e.hit = function () { };
    r.y = e.pos.y; r.p = e.pos.clone();
  },
  lie(e, r, dt) {
    r.zT = (r.zT || 0) - dt;
    e.vel.set(0, 0, 0); e.pos.copy(r.p);
    d13Lay(e.hum, e.pos, r.dir, r.y);
    if (r.zT <= 0) { r.zT = 1.3; d13Z(G3.head(e).clone().setY(r.y + 0.5)); }
    if ((r.sn = (r.sn || 0) - dt) <= 0) { r.sn = 2.6; Sfx.noise({ type: 'lowpass', freq: 240, sweep: 120, q: 0.6, gain: 0.05 * Sfx.distGain(e.pos), dur: 0.9 }); }
  },
  /* wake up (no dream, or back from one) */
  wake(r, groggy = 1.2) {
    const x = r.x; this.m.delete(x);
    if (G3.isP(x)) { if (Coop.live()) Coop.emit('fx', { k: 'd13s', to: x.peer, ph: 'wake' }); return; }
    if (x.remote) return;
    if (r.u0) x.update = r.u0; else delete x.update;
    if (r.h0) x.hit = r.h0; else delete x.hit;
    x.speedMul = r.sp0;
    if (x.dead) return;
    x.root.rotation.set(0, x.yaw, 0); x.root.scale.set(1, 1, 1); x.hum.resetPose(); x.place();
    x.stun = Math.max(x.stun || 0, groggy);
    if (x.ow === 'ped' && typeof StreetLife !== 'undefined') StreetLife.say(x, pick(['Huh? Did I doze off?', 'What a weird dream...', 'Why am I on the ground?', 'I was dreaming about... a carnival?']), 'chat', 2.4);
  },
  tick(dt) {
    this.sendT -= dt;
    const send = this.sendT <= 0; if (send) this.sendT = 0.25;
    for (const [x, r] of this.m) {
      const gone = x.dead || (G3.isP(x) ? !(x.rp && Coop.remotes.get(x.peer)) : !x.root || !x.root.parent);
      if (r.st === 'drowsy') {
        if (gone) { this.m.delete(x); if (!G3.isP(x) && !x.remote) x.speedMul = r.sp0; continue; }
        if ((r.last -= dt) <= 0) { r.z = Math.max(0, r.z - dt / 8); if (!G3.isP(x) && !x.remote) x.speedMul = r.sp0 * (1 - 0.6 * r.z); }
        if (G3.isP(x) && send && Coop.live() && Math.abs(r.z - r.sentK) > 0.02) { r.sentK = r.z; Coop.emit('fx', { k: 'd13z', to: x.peer, z: +r.z.toFixed(2) }); }
        if (r.z <= 0) { this.m.delete(x); if (!G3.isP(x) && !x.remote) x.speedMul = r.sp0; }
      } else if (r.st === 'sleep') {
        r.t += dt;
        if (gone && !x.dead) { this.m.delete(x); continue; }
        if (r.t > D13_SLEEP) this.wake(r);
      }
    }
  },
  /* the one I'm spraying hardest right now */
  best() { let b = null; for (const r of this.m.values()) if (r.st === 'drowsy' && r.last > 0 && (!b || r.z > b.z)) b = r; return b; },
  sleeper() { let b = null, bd = 2.7; for (const r of this.m.values()) { if (r.st !== 'sleep' || r.x.dead) continue; const d = Math.hypot(r.x.pos.x - Player.pos.x, r.x.pos.z - Player.pos.z); if (d < bd && Math.abs(r.x.pos.y - Player.pos.y) < 1.6) { bd = d; b = r; } } return b; },
  sleeping(x) { const r = this.m.get(x); return !!(r && r.st === 'sleep'); },
  clear() { for (const r of [...this.m.values()]) { if (r.st === 'sleep') this.wake(r, 0.3); else if (!G3.isP(r.x) && !r.x.remote) r.x.speedMul = r.sp0; } this.m.clear(); }
};

/* ======================= the dream (mine: I'm the one dreaming them) ======================= */
const D13 = {
  dream: null, seq: 0, myBody: null, _prompt: false, music: 0, mi: 0,
  /* E beside a sleeper */
  enter(r) {
    if (this.dream || !r || r.st !== 'sleep' || Player.downed || Player.out) return;
    const x = r.x, isP = G3.isP(x);
    if (isP && !Coop.live()) return;
    const body = x.pos.clone(), C = V3(Math.round(body.x), Math.round(body.y) + D13_UP, Math.round(body.z));
    const seed = (Math.random() * 1e9) | 0, id = SK.me() + ':d' + (this.seq++), rnd = d13Rng(seed ^ 0x5bd1);
    const W = D13W.build(C, seed), vsp = D13W.spot(W, rnd), msp = V3(C.x, C.y, C.z + 9);
    if (Math.hypot(vsp.x - msp.x, vsp.z - msp.z) < 7) msp.set(C.x - (vsp.x - C.x) * 0.6, C.y, C.z - (vsp.z - C.z) * 0.6);
    // my body stays here, asleep
    if (StandCtl.summoned) StandCtl.desummon(true);
    Player.holster(true);
    this.myBody = this.lieDown(Player.pos.clone(), Player.yaw);
    const D = this.dream = { id, W, t: 0, r, x, isP, seed, C, body, me: Player.pos.clone(), myYaw: Player.yaw, dbl: null, vsp, ended: false, deadT: 0 };
    // them
    if (isP) {
      Coop.emit('fx', { k: 'd13s', to: x.peer, ph: 'dream', id, c: C.toArray(), sd: seed, sp: vsp.toArray().map(q => +q.toFixed(2)) });
    } else {
      const e = x;
      D.dbl = d13Copy(e.root); if (D.dbl) R.scene.add(D.dbl);
      D.u0 = r.u0; D.h0 = r.h0;
      e.update = function (dt, targets) { D13N.tick(e, dt, targets); };
      delete e.hit; if (r.h0) e.hit = r.h0;
      e.root.rotation.set(0, 0, 0); e.hum.resetPose();
      e.pos.copy(vsp); e.vel.set(0, 0, 0); e.yaw = Math.atan2(msp.x - vsp.x, msp.z - vsp.z); e.place();
      r.st = 'dream';
      if (e.ow === 'ped' && typeof StreetLife !== 'undefined') setTimeout(() => { if (this.dream === D && !e.dead) StreetLife.say(e, pick(['Where... is this?', 'A carnival?', 'Hello? Anyone?', 'This place is so pretty...']), 'chat', 2.4); }, 900);
    }
    // me
    Player.pos.copy(msp); Player.vel.set(0, 0, 0); Player.yaw = Math.atan2(-(vsp.x - msp.x), -(vsp.z - msp.z)); Player.pitch = 0;
    D13Fade.go(); D13Hud.show(true); D13Sky.apply();
    d13Jingle(8, 660);
    D13K.tell('dream', 'Their dream. Find them, then press R to summon Death 13. You can\'t be hurt in here. 15 seconds.', 4200);
  },
  /* a copy of me lying where I fell asleep */
  lieDown(p, yaw) {
    let hum; try { hum = makePlayerAvatar(Save.data.ap, {}); } catch (e) { return null; }
    const dir = V3(-Math.sin(yaw), 0, -Math.cos(yaw)), y = floorUnder(p.clone().add(V3(0, 0.3, 0)));
    d13Lay(hum, p, V3(-dir.z, 0, dir.x), Number.isFinite(y) ? Math.min(y, p.y + 0.05) : p.y);
    hum.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    R.scene.add(hum.root);
    return { hum, p: p.clone(), yaw };
  },
  exit() {
    const D = this.dream; if (!D) return;
    D.ended = true; this.dream = null;
    if (StandCtl.summoned) StandCtl.desummon(true);
    D13P.clear(); if (D.isP && G3.held(D.x)) G3.release(D.x);
    if (D.isP) { if (Coop.live()) Coop.emit('fx', { k: 'd13s', to: D.x.peer, ph: 'wake', id: D.id }); D13Z.m.delete(D.x); }
    else {
      const e = D.x;
      if (!e.dead && !Enemies.list.includes(e)) { if (D.dbl && D.dbl.parent) D.dbl.parent.remove(D.dbl); D13Z.m.delete(e); }
      else if (!e.dead) {
        if (D.dbl && D.dbl.parent) D.dbl.parent.remove(D.dbl);
        e.pos.copy(D.body); e.vel.set(0, 0, 0);
        const s = e.sx; if (s && s.pose) { ES.clearPose(e, s); s.pose = 0; s.hold = null; s.grabBy = null; } D.r.st = 'sleep'; D13Z.wake(D.r, 1.6);
      } else {
        // they died in there: what's left of them is the body on the ground
        if (e.root && e.root.parent) e.root.parent.remove(e.root);
        D13Z.m.delete(e);
        if (D.dbl) { const dbl = D.dbl; FX.add(dbl, 40, (q) => { if (q.t > 38.5) dbl.position.y -= 0.004; }); }
      }
    }
    // me
    Player.pos.copy(this.myBody ? this.myBody.p : D.me); Player.vel.set(0, 0, 0); Player.yaw = D.myYaw;
    if (this.myBody && this.myBody.hum.root.parent) this.myBody.hum.root.parent.remove(this.myBody.hum.root);
    this.myBody = null;
    D13W.dispose(D.W); D13Sky.restore();
    StandCtl.cd.d13s = 30;
    D13Fade.go(); D13Hud.show(false);
    UI.toast(D.x.dead ? 'You wake up beside them. They won\'t.' : 'You wake up beside them. Whatever happened in there, happened.', 'gold', 2800);
  },
  tick(dt) {
    const D = this.dream; if (!D) return;
    D.t += dt;
    D13W.tick(D.W, dt); D13Sky.apply();
    this.tune(dt);
    const x = D.x;
    // the dream ends: time's up, they're gone, or they died in it
    const gone = D.isP ? !Coop.remotes.get(D.x.peer) : !Enemies.list.includes(x);
    if (x.dead) D.deadT += dt;
    if (D.t >= D13_LEN || gone || D.deadT > 1.6 || Player.downed) { this.exit(); return; }
    D13Hud.set(Math.ceil(D13_LEN - D.t), !StandCtl.summoned);
  },
  /* a little carnival waltz, quietly, while you're in there */
  tune(dt) {
    const N = [523, 659, 784, 659, 523, 392, 440, 523, 587, 523, 440, 392, 349, 440, 523, 440, 392, 330, 349, 392, 440, 392, 349, 330];
    if ((this.music -= dt) > 0) return;
    this.music = 0.27;
    const f = N[this.mi++ % N.length];
    Sfx.tone({ freq: f, type: 'triangle', gain: 0.03, dur: 0.22 });
    if (this.mi % 3 === 1) Sfx.tone({ freq: f / 2, type: 'sine', gain: 0.025, dur: 0.5 });
  },
  clear() {
    if (this.dream) { this.dream.t = D13_LEN; this.exit(); }
    if (this.myBody && this.myBody.hum.root.parent) this.myBody.hum.root.parent.remove(this.myBody.hum.root);
    this.myBody = null;
  }
};

/* someone in the street, trapped in my dream: they run from me */
const D13N = {
  tick(e, dt, targets) {
    const x = e.sx;
    if (e.dead || (x && x.pose) || e.stun > 0) { Object.getPrototypeOf(e).update.call(e, dt, []); return; }
    const C = D13.dream ? D13.dream.C : e.pos, me = Player.pos;
    const away = V3(e.pos.x - me.x, 0, e.pos.z - me.z); const L = away.length();
    if (L < 0.05) away.set(1, 0, 0); else away.multiplyScalar(1 / L);
    const rc = V3(e.pos.x - C.x, 0, e.pos.z - C.z), rl = rc.length();
    if (rl > D13_R - 5) { const tan = V3(-rc.z, 0, rc.x).normalize(); if (tan.dot(away) < 0) tan.negate(); away.lerp(tan, clamp((rl - (D13_R - 5)) / 4, 0, 1)).normalize(); }
    const sp = L < 14 ? 3.6 : 1.4;
    e.vel.x = damp(e.vel.x, away.x * sp, 6, dt); e.vel.z = damp(e.vel.z, away.z * sp, 6, dt); e.vel.y -= 18 * dt;
    Phys.move(e, dt);
    e.yaw = dampAngle(e.yaw, Math.atan2(e.vel.x, e.vel.z), 8, dt);
    if (e.anim) e.anim(dt, Math.hypot(e.vel.x, e.vel.z));
    e.place();
    if ((e._d13say = (e._d13say || 2) - dt) <= 0) { e._d13say = rand(2.5, 4); if (e.ow === 'ped' && typeof StreetLife !== 'undefined' && L < 12) StreetLife.say(e, pick(['Stay away from me!', 'What ARE you?!', 'Somebody wake me up!', 'This isn\'t real!']), 'shout', 1.8); }
  }
};

/* ======================= what Death 13 does in there (and what the dreamer sees) ======================= */
const D13P = {
  list: [],
  /* o: { x (who it's done to, on my side), me (it's being done to me), mine (I'm the one doing it), a (an angle) } */
  add(kind, o) {
    const P = Object.assign({ kind, t: 0, g: new THREE.Group(), done: false, fy: 0, a: 0 }, o);
    const W = d13World(); P.fy = W ? W.C.y : this.tp(P).y;
    R.scene.add(P.g); this.list.push(P);
    this['i_' + kind](P);
    return P;
  },
  tp(P) { return P.me ? Player.pos.clone() : P.x && P.x.pos ? P.x.pos.clone() : V3(); },
  hold(P, p, yaw = 0) { if (P.mine && P.x && !P.x.dead) G3.hold(P.x, p, yaw, 0.5); if (P.me) { Player.pos.lerp(p, 0.5); Player.vel.set(0, 0, 0); } },
  hurt(P, d, o) { if (P.mine && P.x && !P.x.dead) G3.hurt(P.x, d, o); },
  release(P, o) { if (P.mine && P.x && !P.x.dead) G3.release(P.x, o); },
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const P = this.list[i]; P.t += dt;
      if (P.mine && (!P.x || P.x.dead) && !P.keep) P.t = Math.max(P.t, P.end || 99);
      try { this['t_' + P.kind](P, dt); } catch (e) { console.warn('d13 prop', e); P.done = true; }
      if (P.done || P.t > 12) this.drop(i);
    }
  },
  drop(i) { const P = this.list[i]; if (P.fin) P.fin(); if (P.g.parent) P.g.parent.remove(P.g); P.g.traverse(o => { if (o.geometry && !o.userData.keepGeo) o.geometry.dispose(); }); this.list.splice(i, 1); },
  clear() { while (this.list.length) this.drop(0); },
  M(c) { return d13Basic(c); },
  /* ---- a birdcage drops on them ---- */
  i_cage(P) {
    const G = P.g, gold = this.M('#e8be4e'), dk = this.M('#b88a2a');
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.5, 6), gold); b.position.set(Math.cos(a) * 0.95, 1.25, Math.sin(a) * 0.95); G.add(b); }
    for (const y of [0.05, 1.2, 2.5]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.05, 6, 30), dk); t.rotation.x = Math.PI / 2; t.position.y = y; G.add(t); }
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.97, 18, 8, 0, TAU, 0, Math.PI / 2), gold); d.position.y = 2.5; d.scale.y = 0.6; G.add(d);
    const hk = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 16), dk); hk.position.y = 3.25; G.add(hk);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 24), dk); base.position.y = 0.04; G.add(base);
    const p = this.tp(P); G.position.set(p.x, P.fy + 16, p.z);
    Sfx.tone({ freq: 1600, to: 300, type: 'sine', gain: 0.07, dur: 0.6 });
  },
  t_cage(P) {
    const G = P.g;
    if (P.t < 0.55) { const p = this.tp(P); if (P.t < 0.4) { G.position.x = p.x; G.position.z = p.z; } const k = P.t / 0.55; G.position.y = P.fy + 16 * (1 - k * k); return; }
    if (!P.hit) { P.hit = true; G.position.y = P.fy; d13Slam(G.position.clone(), 1); Sfx.noise({ type: 'bandpass', freq: 2200, q: 2, gain: 0.15, dur: 0.3 }); this.hurt(P, 15, { stun: 0.6 }); P.c = G.position.clone(); }
    if (P.t < 3.9) {
      const q = P.c.clone().setY(P.fy);
      if (P.mine) this.hold(P, q, P.t * 0.6);
      if (P.me) { const d = V3(Player.pos.x - q.x, 0, Player.pos.z - q.z); if (d.length() > 0.55) { d.setLength(0.55); Player.pos.x = q.x + d.x; Player.pos.z = q.z + d.z; } }
      if ((P.rt = (P.rt || 0) - 1 / 60) <= 0) { P.rt = 0.9; Sfx.noise({ type: 'bandpass', freq: 3000, q: 3, gain: 0.05, dur: 0.12 }); }
      return;
    }
    if (!P.rel) { P.rel = true; this.release(P, { stun: 0.3 }); }
    G.position.y = P.fy + (P.t - 3.9) * 30;
    if (P.t > 4.5) P.done = true;
  },
  /* ---- a claw machine claw picks them up and drops them ---- */
  i_claw(P) {
    const G = P.g, ch = this.M('#e6e9f2'), pk = this.M('#ff7fbf');
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 30, 6), ch); cab.position.y = 15.2; G.add(cab);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.38, 14), pk); G.add(hub);
    P.prongs = [];
    for (let i = 0; i < 3; i++) {
      const pv = grp(G, 0, -0.15, 0); pv.rotation.y = i / 3 * TAU;
      const arm = grp(pv, 0, 0, 0.22);
      const up = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.6, 0.07), ch); up.position.set(0, -0.3, 0); arm.add(up);
      const tip = grp(arm, 0, -0.6, 0); const tm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.45, 0.07), ch); tm.position.y = -0.22; tip.add(tm); tip.rotation.x = -0.75;
      const bj = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), pk); bj.position.y = -0.6; arm.add(bj);
      P.prongs.push(arm);
    }
    const p = this.tp(P); G.position.set(p.x, P.fy + 22, p.z); P.open = 0.75;
    d13Jingle(6, 1046);
  },
  t_claw(P, dt) {
    const G = P.g, setOpen = k => { for (const a of P.prongs) a.rotation.x = k; };
    if (P.t < 0.8) { const p = this.tp(P); G.position.x = p.x; G.position.z = p.z; G.position.y = P.fy + 22 - 19.6 * smooth(P.t / 0.8); setOpen(0.75); return; }
    if (P.t < 1.0) { setOpen(0.75 - (P.t - 0.8) / 0.2 * 0.7); if (P.mine) this.hold(P, G.position.clone().setY(P.fy)); return; }
    if (!P.grab) { P.grab = true; Sfx.noise({ type: 'bandpass', freq: 1800, q: 2, gain: 0.2, dur: 0.1 }); P.x0 = G.position.x; P.z0 = G.position.z; }
    if (P.t < 2.9) {
      const k = smooth(clamp((P.t - 1) / 1.4, 0, 1)), sh = P.t > 2.4 ? Math.sin(P.t * 40) * 0.15 : 0;
      G.position.set(P.x0 + Math.sin(P.t * 3) * 0.3 + sh, P.fy + 2.4 + 13 * k, P.z0 + Math.cos(P.t * 2.4) * 0.2);
      setOpen(0.05);
      this.hold(P, G.position.clone().add(V3(0, -2.25, 0)), P.t);
      if (P.t > 2.4 && !P.jing) { P.jing = true; d13Jingle(8, 784); }
      return;
    }
    if (!P.fall) { P.fall = { y: G.position.y - 2.25, v: 0, x: G.position.x, z: G.position.z }; Sfx.tone({ freq: 1400, to: 200, type: 'sine', gain: 0.07, dur: 1.2 }); setOpen(0.8); }
    const F = P.fall;
    if (!F.land) {
      F.v += 24 * dt; F.y -= F.v * dt;
      if (F.y <= P.fy) { F.land = P.t; F.y = P.fy; d13Slam(V3(F.x, P.fy, F.z), 1.3); this.hurt(P, 30, { stun: 1.4 }); this.release(P, { stun: 1.4 }); }
      else this.hold(P, V3(F.x, F.y, F.z), P.t);
    }
    G.position.y += dt * 12;
    if (F.land && P.t > F.land + 0.6) P.done = true;
  },
  /* ---- anything can happen: a jack-in-the-box under their feet ---- */
  i_jack(P) {
    const G = P.g, cols = ['#ff7fbf', '#7fc8ff', '#ffe066', '#9be39b', '#c9a2ff', '#ffb070'];
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), cols.map(c => this.M(c))); box.position.y = 0.6; G.add(box);
    P.lid = grp(G, 0, 1.2, -0.6); const lid = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 1.26), this.M('#ff7fbf')); lid.position.z = 0.6; P.lid.add(lid);
    P.spring = grp(G, 0, 1.2, 0);
    for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 16), this.M('#d9dde6')); r.rotation.x = Math.PI / 2; r.position.y = i * 0.12; P.spring.add(r); }
    P.head = grp(P.spring, 0, 1.0, 0);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), this.M('#fff6ec')); P.head.add(hd);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), this.M('#e8243a')); nose.position.set(0, 0, 0.42); P.head.add(nose);
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 14, Math.PI), this.M('#e8243a')); smile.position.set(0, -0.12, 0.36); smile.rotation.z = Math.PI; P.head.add(smile);
    for (const s of [-1, 1]) { const ey = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), this.M('#1a0c16')); ey.position.set(s * 0.14, 0.12, 0.38); P.head.add(ey); }
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 12), this.M('#c9a2ff')); hat.position.y = 0.6; hat.rotation.z = 0.25; P.head.add(hat);
    P.spring.scale.y = 0.01; P.head.visible = false;
    const p = this.tp(P); G.position.set(p.x, P.fy - 1.3, p.z); P.x0 = p.x; P.z0 = p.z;
  },
  t_jack(P) {
    const G = P.g;
    if (P.t < 0.35) { G.position.y = P.fy - 1.3 + 1.3 * smooth(P.t / 0.35); this.hold(P, V3(P.x0, G.position.y + 1.2, P.z0)); return; }
    if (P.t < 0.6) { G.position.y = P.fy; this.hold(P, V3(P.x0, P.fy + 1.2, P.z0)); if (!P.tune) { P.tune = true; d13Jingle(4, 988); } G.rotation.z = Math.sin(P.t * 50) * 0.03; return; }
    if (!P.pop) {
      P.pop = true; G.rotation.z = 0; P.head.visible = true;
      Sfx.tone({ freq: 180, to: 900, type: 'square', gain: 0.08, dur: 0.25 }); S9.pop();
      this.release(P, { kb: V3(rand(-2, 2), 13, rand(-2, 2)) }); this.hurt(P, 16, { stun: 1.0 });
      FX.text(V3(P.x0, P.fy + 3.2, P.z0), 'BOING!', '#ffe066', 0.4, 0.9);
    }
    P.lid.rotation.x = damp(P.lid.rotation.x, -2.2, 18, 1 / 60);
    const s = P.t - 0.6, k = Math.min(1, s / 0.12) * (1 + Math.exp(-s * 4) * Math.sin(s * 22) * 0.35);
    P.spring.scale.y = Math.max(0.01, 2.6 * k);
    P.head.position.y = 0.96 * 1; P.head.rotation.z = Math.sin(s * 9) * Math.exp(-s * 1.5) * 0.5;
    if (P.t > 2.4) G.position.y = P.fy - (P.t - 2.4) * 4;
    if (P.t > 2.9) P.done = true;
  },
  /* ---- anything can happen: a strongman's mallet ---- */
  i_mallet(P) {
    const G = P.g, p = this.tp(P), a = P.a;
    G.position.set(p.x - Math.sin(a) * 4.3, P.fy + 0.9, p.z - Math.cos(a) * 4.3); G.rotation.y = a;
    P.arm = grp(G, 0, 0, 0);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 4.3, 10), this.M('#d9a066')); handle.rotation.x = Math.PI / 2; handle.position.z = 2.15; P.arm.add(handle);
    const hd = grp(P.arm, 0, 0, 4.3);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.0, 20), this.M('#e8434f')); head.rotation.z = Math.PI / 2; hd.add(head);
    for (const x of [-0.75, 0.75]) { const band = new THREE.Mesh(new THREE.CylinderGeometry(0.87, 0.87, 0.18, 20), this.M('#ffffff')); band.rotation.z = Math.PI / 2; band.position.x = x; hd.add(band); }
    G.scale.setScalar(0.01);
  },
  t_mallet(P) {
    const G = P.g;
    if (P.t < 0.45) { G.scale.setScalar(Math.min(1, P.t / 0.2)); P.arm.rotation.x = -0.3 - 1.6 * smooth(P.t / 0.45); return; }
    if (P.t < 0.62) { const k = (P.t - 0.45) / 0.17; P.arm.rotation.x = -1.9 * (1 - k * k); return; }
    if (!P.hit) {
      P.hit = true; P.arm.rotation.x = 0;
      const p = this.tp(P).setY(P.fy); d13Slam(p, 1.2);
      FX.text(p.clone().add(V3(0, 2.4, 0)), 'BONK!', '#ffe066', 0.5, 1.0);
      FX.particles(p.clone().add(V3(0, 1.2, 0)), 10, FX.geo.spark, FX.mat('#ffe066', true), 3, 0.6);
      this.hurt(P, 24, { stun: 1.6 });
      if (P.mine && P.x && !G3.isP(P.x) && !P.x.dead) { P.sq = P.x; P.x.root.scale.set(1.3, 0.3, 1.3); }
      if (P.me) Player.camFx.dy = -1.0;
    }
    const s = P.t - 0.62;
    if (P.sq && !P.sq.dead) { const k = clamp(s / 1.1, 0, 1), e = P.sq; e.root.scale.set(1.3 - 0.3 * k, 0.3 + 0.7 * k, 1.3 - 0.3 * k); }
    if (P.me) Player.camFx.dy = -1.0 * (1 - clamp(s / 1.0, 0, 1));
    if (P.t > 1.4) { P.arm.rotation.x = -1.2 * smooth(clamp((P.t - 1.4) / 0.4, 0, 1)); G.scale.setScalar(Math.max(0.01, 1 - (P.t - 1.6) / 0.4)); }
    if (P.t > 2.0) P.done = true;
  },
  /* ---- anything can happen: balloons carry them off, then pop ---- */
  i_balloon(P) {
    const G = P.g, cols = ['#ff7fbf', '#7fc8ff', '#ffe066', '#9be39b', '#c9a2ff', '#ffb070'], p = this.tp(P);
    G.position.set(p.x, P.fy, p.z); P.bs = [];
    const smat = new THREE.LineBasicMaterial({ color: '#ffffff' });
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU, b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), this.M(cols[i])); b.scale.y = 1.2;
      b.position.set(Math.cos(a) * 0.7, 3.6 + (i % 2) * 0.4, Math.sin(a) * 0.7); b.scale.setScalar(0.01); G.add(b);
      const sg = new THREE.BufferGeometry().setFromPoints([V3(0, 1.9, 0), b.position.clone()]); const ln = new THREE.Line(sg, smat); G.add(ln);
      P.bs.push({ b, ln });
    }
    P.x0 = p.x; P.z0 = p.z; P.fin = () => smat.dispose();
  },
  t_balloon(P, dt) {
    const G = P.g;
    if (P.t < 0.4) { const k = P.t / 0.4; for (const B of P.bs) B.b.scale.set(k, k * 1.2, k); this.hold(P, V3(P.x0, P.fy, P.z0)); return; }
    if (P.t < 2.6) {
      const k = smooth((P.t - 0.4) / 2.2);
      G.position.set(P.x0 + Math.sin(P.t * 1.7) * 0.6 * k, P.fy + 9.5 * k, P.z0 + Math.cos(P.t * 1.3) * 0.5 * k);
      for (const B of P.bs) B.b.position.y += Math.sin(P.t * 3 + B.b.position.x) * 0.002;
      this.hold(P, G.position.clone(), P.t * 0.5);
      return;
    }
    const nPop = Math.min(6, Math.floor((P.t - 2.6) / 0.1) + 1);
    for (let i = 0; i < nPop; i++) { const B = P.bs[i]; if (B.b.visible) { B.b.visible = false; B.ln.visible = false; S9.pop(); FX.particles(B.b.getWorldPosition(V3()), 6, FX.geo.shard, B.b.material, 2.5, 0.5, 6); } }
    if (nPop < 6) { this.hold(P, G.position.clone()); return; }
    if (!P.fall) P.fall = { y: G.position.y, v: 0 };
    const F = P.fall;
    if (!F.land) {
      F.v += 24 * dt; F.y -= F.v * dt;
      if (F.y <= P.fy) { F.land = P.t; d13Slam(V3(G.position.x, P.fy, G.position.z), 1.1); this.hurt(P, 22, { stun: 1.2 }); this.release(P, { stun: 1.2 }); }
      else this.hold(P, V3(G.position.x, F.y, G.position.z));
    }
    if (F.land && P.t > F.land + 0.3) P.done = true;
  },
  /* ---- anything can happen: the carousel horses bolt ---- */
  i_horse(P) {
    const p = this.tp(P), a = P.a, d = V3(Math.sin(a), 0, Math.cos(a));
    P.d = d; P.s0 = p.clone().addScaledVector(d, -13).setY(P.fy); P.hs = []; P.hitN = new Set();
    const cols = ['#ff9ccc', '#a8d8ff', '#ffe28a', '#d4b8ff'];
    for (let i = 0; i < 4; i++) {
      const h = D13W.horse(null, d13Basic, cols[i], P.g); h.rotation.y = a; h.visible = false; h.scale.setScalar(1.6);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), this.M('#e8b84a')); pole.position.y = 1.0; h.add(pole);
      P.hs.push({ h, lat: [-0.35, 0.35, -0.15, 0.15][i], hit: false });
    }
  },
  t_horse(P) {
    const tp = this.tp(P), side = V3(-P.d.z, 0, P.d.x);
    let all = true;
    P.hs.forEach((H, i) => {
      const tt = P.t - i * 0.28; if (tt < 0) { all = false; return; }
      if (tt > 2.2) { H.h.visible = false; return; }
      all = false; H.h.visible = true;
      const base = P.s0.clone().addScaledVector(P.d, 15 * tt);
      const want = V3(tp.x - base.x, 0, tp.z - base.z).dot(side);
      H.off = damp(H.off || H.lat, clamp(want, -1.5, 1.5) + H.lat, 3, 1 / 60);
      const p = base.addScaledVector(side, H.off);
      H.h.position.set(p.x, P.fy + 1.0 + Math.abs(Math.sin(tt * 11)) * 0.4, p.z);
      H.h.legs.forEach((L, k) => { L.rotation.x = Math.sin(tt * 22 + k * 1.6) * 0.8; });
      if ((H.st = (H.st || 0) - 1 / 60) <= 0) { H.st = 0.14; Sfx.noise({ type: 'lowpass', freq: 220, q: 0.8, gain: 0.08 * Sfx.distGain(p), dur: 0.08 }); }
      if (!H.hit && Math.hypot(p.x - tp.x, p.z - tp.z) < 1.0) { H.hit = true; this.hurt(P, 7, { stun: 0.6, dir: P.d.clone(), force: 7 }); Sfx.punch(tp); if (P.me) Player.kick -= 0.03; }
    });
    if (all && P.t > 1) P.done = true;
  },
  /* ---- LALI-HO: Death 13 rises up behind them, huge, and swings ---- */
  i_lali(P) {
    const m = P.m = D13M.model('d13', P.skin || null); P.g.add(m.root); m.root.scale.setScalar(0.01);
    const tp = this.tp(P), from = P.from || Player.pos, d = V3(tp.x - from.x, 0, tp.z - from.z); if (d.lengthSq() < 0.01) d.set(0, 0, 1); d.normalize();
    P.d = d; m.root.position.set(tp.x + d.x * 2.4, P.fy, tp.z + d.z * 2.4); m.root.rotation.y = Math.atan2(-d.x, -d.z);
    P.arc = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.4, 30, 1, 0, Math.PI * 0.8), new THREE.MeshBasicMaterial({ color: '#f3e8ff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    P.arc.position.set(tp.x, P.fy + 2.2, tp.z); P.arc.rotation.y = Math.atan2(d.x, d.z) + Math.PI / 2; P.g.add(P.arc);
    P.fin = () => { P.arc.material.dispose(); };
    if (P.hide) P.hide(true);
  },
  t_lali(P, dt) {
    const m = P.m, t = P.t;
    let act = 5, s = 2.6;
    if (t < 0.4) s = 0.01 + 2.6 * smooth(t / 0.4);
    else if (t < 0.95) act = 3;
    else if (t < 1.2) act = 4;
    else { act = 0; s = Math.max(0.01, 2.6 * (1 - (t - 1.2) / 0.4)); }
    m.root.scale.setScalar(s);
    D13M.pose(m, act, t, dt);
    if (t > 0.2 && !P.said) { P.said = true; d13Laugh(m.root.position.clone().add(V3(0, 6.5, 0))); }
    if (t > 0.95 && t < 1.25) { const k = (t - 0.95) / 0.3; P.arc.material.opacity = 0.8 * Math.sin(k * Math.PI); P.arc.rotation.z = -1.2 + k * 2.2; }
    else P.arc.material.opacity = 0;
    if (t > 1.05 && !P.hit) {
      P.hit = true;
      const tp = this.tp(P).setY(P.fy); d13Slam(tp, 1.6);
      Sfx.noise({ type: 'bandpass', freq: 900, sweep: -600, q: 0.7, gain: 0.3, dur: 0.4 });
      this.hurt(P, 45, { stun: 1.6, dir: P.d.clone().negate(), force: 9 });
      if (P.me || P.mine) Player.kick -= 0.06;
    }
    if (t > 1.6) { P.done = true; if (P.hide) P.hide(false); }
  }
};

/* ======================= when I'm the one asleep ======================= */
const D13V = {
  st: null, by: null, id: null, z: 0, zT: 0, body: null, world: null, t: 0, el: null, told: 0,
  ui() {
    if (this.el) return;
    document.head.append(h('style', {}, `
#d13Veil{position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;transition:opacity .25s}
#d13Lids{position:fixed;inset:0;pointer-events:none;z-index:7;display:none}
#d13Lids i{position:absolute;left:-10%;right:-10%;height:0;background:#07040c}
#d13Lids i:first-child{top:0;border-radius:0 0 50% 50%/0 0 40% 40%}
#d13Lids i:last-child{bottom:0;border-radius:50% 50% 0 0/40% 40% 0 0}
#d13Zz{position:fixed;left:50%;top:44%;transform:translate(-50%,-50%);z-index:8;pointer-events:none;color:#cdb8ff;font:900 30px/1 Arial,sans-serif;letter-spacing:6px;display:none;opacity:.8}`));
    this.el = h('div', { id: 'd13Veil' }); this.lids = h('div', { id: 'd13Lids' }, h('i'), h('i')); this.zz = h('div', { id: 'd13Zz' }); this.zz.textContent = 'z z z';
    document.body.append(this.el, this.lids, this.zz);
  },
  drowsy(z, by) {
    if (this.st === 'sleep' || this.st === 'dream') return;
    this.st = z > 0 ? 'drowsy' : null; this.z = z; this.zT = 1.2; this.by = by;
  },
  sleep(by) {
    if (this.st === 'sleep' || this.st === 'dream') return;
    this.ui();
    this.st = 'sleep'; this.by = by; this.t = 0; this.body = { p: Player.pos.clone(), yaw: Player.yaw };
    if (StandCtl.summoned) StandCtl.desummon(true);
    Player.holster(true); Player.canMove = false; Player.vel.set(0, 0, 0);
    UI.toast('So... sleepy...', '', 1800);
  },
  dream(d, by) {
    if (this.st !== 'sleep' || by !== this.by) return;
    const c = d.c, sp = d.sp;
    if (!Array.isArray(c) || c.length !== 3 || !c.every(Number.isFinite) || !Array.isArray(sp) || sp.length !== 3 || !sp.every(Number.isFinite)) return;
    const C = V3(...c); if (Math.hypot(C.x - this.body.p.x, C.z - this.body.p.z) > 40 || Math.abs(C.y - this.body.p.y - D13_UP) > 40) return;
    this.world = D13W.build(C, d.sd | 0);
    this.st = 'dream'; this.id = typeof d.id === 'string' ? d.id.slice(0, 60) : ''; this.t = 0;
    Player.canMove = true; this.camReset();
    Player.pos.set(sp[0], sp[1], sp[2]); Player.vel.set(0, 0, 0); D13Sky.apply();
    D13Fade.go();
    setTimeout(() => { if (this.st === 'dream') UI.toast('Where... is this? A carnival?', '', 2600); }, 700);
  },
  wake() {
    if (!this.st || this.st === 'drowsy') { this.st = null; return; }
    const wasDream = this.st === 'dream';
    this.st = null; this.by = null; this.id = null;
    D13P.clear();
    if (this.world) { D13W.dispose(this.world); this.world = null; D13Sky.restore(); }
    if (this.body) { Player.pos.copy(this.body.p); Player.vel.set(0, 0, 0); Player.yaw = this.body.yaw; }
    this.body = null; Player.canMove = true; this.camReset();
    if (typeof Stun !== 'undefined') Stun.t = Math.max(Stun.t, 0.8);
    if (wasDream) D13Fade.go();
    UI.toast(wasDream ? 'You wake up. You can\'t remember what you were dreaming about.' : 'You wake up. Did you doze off?', '', 2800);
  },
  camReset() { const F = Player.camFx; F.dy = 0; F.roll = 0; F.pitch = 0; },
  tick(dt) {
    if (!this.st) { if (this.el && this.el.style.opacity !== '0') this.paint(0, 0, 0); return; }
    this.ui(); this.t += dt;
    if (this.st === 'drowsy') {
      if ((this.zT -= dt) <= 0) { this.z = Math.max(0, this.z - dt / 3); if (this.z <= 0) { this.st = null; } }
      this.paint(this.z, this.z > 0.6 ? (this.z - 0.6) / 0.4 * 0.5 : 0, 0);
      return;
    }
    if (this.st === 'sleep') {
      if (Player.downed || this.t > D13_SLEEP + 6 || (this.by && Coop.live() && !Coop.remotes.get(this.by))) { this.wake(); return; }
      Player.vel.set(0, 0, 0); if (this.body) Player.pos.copy(this.body.p);
      const F = Player.camFx; F.dy = damp(F.dy, -1.3, 5, dt); F.roll = damp(F.roll, 1.35, 5, dt);
      this.paint(1, 0.92 + Math.sin(this.t * 1.3) * 0.04, 1);
      return;
    }
    if (this.st === 'dream') {
      if (this.world) { D13W.tick(this.world, dt); D13Sky.apply(); }
      if (this.t > D13_LEN + 3 || (this.by && Coop.live() && !Coop.remotes.get(this.by))) { this.wake(); return; }
      this.paint(0.35, 0, 0);
    }
  },
  paint(veil, lid, zz) {
    if (!this.el) return;
    this.el.style.opacity = veil.toFixed(2);
    this.el.style.background = this.st === 'dream' ? 'radial-gradient(ellipse at center, rgba(255,190,230,0) 45%, rgba(255,170,220,.55) 100%)' : 'radial-gradient(ellipse at center, rgba(40,20,70,.25) 20%, rgba(20,8,40,.92) 100%)';
    R.renderer.domElement.style.filter = this.st === 'drowsy' && this.z > 0.05 ? `blur(${(this.z * 1.8).toFixed(2)}px)` : (this.st === 'drowsy' || !this.st ? '' : R.renderer.domElement.style.filter);
    this.lids.style.display = lid > 0 ? 'block' : 'none';
    if (lid > 0) { const hh = (lid * 52).toFixed(1) + '%'; this.lids.children[0].style.height = hh; this.lids.children[1].style.height = hh; }
    this.zz.style.display = zz ? 'block' : 'none';
  },
  denyT: 0,
  deny(s) { if (performance.now() < this.denyT) return; this.denyT = performance.now() + 1800; UI.toast(s, '', 1800); Sfx.deny(); }
};

/* ======================= screens ======================= */
const D13Fade = {
  el: null,
  go() {
    if (!this.el) { this.el = h('div', { style: 'position:fixed;inset:0;z-index:12;pointer-events:none;background:#ffe3f3;opacity:0;transition:opacity .9s ease-out' }); document.body.append(this.el); }
    const el = this.el; el.style.transition = 'none'; el.style.opacity = '1';
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = 'opacity .9s ease-out'; el.style.opacity = '0'; }));
  }
};
/* the dream's own air: a soft pink haze instead of whatever fog the real world has */
const D13Sky = {
  s: null,
  apply() {
    const f = R.scene.fog; if (!f) return;
    if (!this.s || this.s.f !== f) { this.restore(); this.s = { f, c: f.color.clone(), n: f.near, fa: f.far, d: f.density }; }
    f.color.set('#f6dcef');
    if (f.isFog) { f.near = 45; f.far = 150; } else f.density = 0.004;
  },
  restore() {
    const s = this.s; if (!s) return; this.s = null;
    s.f.color.copy(s.c); if (s.f.isFog) { s.f.near = s.n; s.f.far = s.fa; } else s.f.density = s.d;
  }
};
const D13Hud = {
  el: null,
  show(on) {
    if (!this.el) {
      document.head.append(h('style', {}, `#d13Hud{position:fixed;right:18px;top:18px;z-index:11;pointer-events:none;display:flex;flex-direction:column;align-items:flex-end;gap:6px}
#d13Hud .p{display:flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:rgba(40,14,60,.82);border:1px solid #e7a8ff;color:#fff0fb;font:900 15px/1 Arial,sans-serif;letter-spacing:2px}
#d13Hud svg{width:20px;height:20px}
#d13Hud .h{padding:5px 11px;border-radius:8px;background:rgba(255,240,250,.9);color:#5a2070;font:800 13px/1 Arial,sans-serif}`));
      const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
      s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', 'M15.5 3.2A9 9 0 1 0 20.8 15 7.2 7.2 0 0 1 15.5 3.2z'); p.setAttribute('fill', '#ffe9a8'); s.append(p);
      this.n = h('span'); this.hint = h('div', { class: 'h' }); this.hint.textContent = 'R  Summon Death 13';
      this.el = h('div', { id: 'd13Hud' }, h('div', { class: 'p' }, s, h('span', {}, 'DREAM'), this.n), this.hint); document.body.append(this.el);
    }
    this.el.hidden = !on;
  },
  set(n, hint) { if (!this.el) return; this.el.hidden = $('#hud').hidden; const s = String(n); if (this.n.textContent !== s) this.n.textContent = s; this.hint.style.display = hint ? 'block' : 'none'; }
};

/* ======================= the kit ======================= */
const D13K = {
  act: 0, actT: 0, side: 1, told: {}, hiss: 0, mistT: 0, last3: '',
  keys: [['R', 'Sleep spray'], ['M1', 'Hold on someone'], ['E', 'Enter a sleeper\'s dream'], ['In the dream', 'R Death 13 · M1 Scythe · 1 Birdcage · 2 Claw Machine · 3 Anything Can Happen · 4 LALI-HO!']],
  ckeys: [],
  reset() { this.act = 0; this.actT = 0; },
  tell(k, s, ms = 3400) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    if (D13.dream) return [['M1', 'Scythe', cd.d13m, 0.55], ['1', 'Birdcage', cd.d131, 6], ['2', 'Claw Machine', cd.d132, 7], ['3', 'Anything Can Happen', cd.d133, 4], ['4', 'LALI-HO!', cd.d134, 9]];
    const b = D13Z.best(), s = D13Z.sleeper();
    return [['M1', b ? `Sleep Spray · ${Math.round(b.z * 100)}% asleep` : 'Sleep Spray (hold on someone)', cd.d13s, 30], ['E', s ? 'Enter their dream' : 'Enter a sleeper\'s dream', 0, 0]];
  },
  busy() { return D13P.list.some(P => P.mine && P.lock); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (!D13.dream) { if (Input.mouse.l && (cd.d13s || 0) <= 0) this.spray(dt); else this.hiss = 0; return; }
    const x = D13.dream.x;
    if (Input.mouse.l && (cd.d13m || 0) <= 0) this.slash();
    const go = (k, cdk, t, fn) => { if (!Input.pressed('Ability' + k)) return; if ((cd[cdk] || 0) > 0 || this.busy() || x.dead) { Sfx.deny(); return; } cd[cdk] = t; fn(); };
    go(1, 'd131', 6, () => this.move('cage', { lock: true }));
    go(2, 'd132', 7, () => this.move('claw', { lock: true }));
    go(3, 'd133', 4, () => { const L = ['jack', 'mallet', 'balloon', 'horse'].filter(k => k !== this.last3); const k = pick(L); this.last3 = k; this.move(k, { lock: k !== 'horse', a: rand(0, TAU) }); FX.text(Player.pos.clone().add(V3(0, 2.2, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'ANYTHING CAN HAPPEN!', '#e7a8ff', 0.36, 1.0); });
    go(4, 'd134', 9, () => this.move('lali', { lock: true, from: Player.pos.clone(), hide: on => { const m = StandCtl.model; if (m) m.root.visible = !on; } }));
  },
  /* one of the dream's tricks, done to them (and shown to them) */
  move(kind, o = {}) {
    const D = D13.dream; if (!D) return;
    this.act = kind === 'lali' ? 0 : 2; this.actT = 0.7;
    if (kind !== 'lali') d13Laugh(StandCtl.model ? StandCtl.model.root.position.clone().add(V3(0, 2.4, 0)) : Player.pos.clone().add(V3(0, 2.4, 0)));
    D13P.add(kind, Object.assign({ x: D.x, mine: true, skin: StandCtl.skin }, o));
    if (D.isP && Coop.live()) Coop.emit('fx', { k: 'd13x', to: D.x.peer, mv: kind, a: +(o.a || 0).toFixed(2), f: (o.from || Player.pos).toArray().map(q => +q.toFixed(2)) });
    StandCtl.noise();
  },
  slash() {
    StandCtl.cd.d13m = 0.55; this.act = 1; this.actT = 0.3; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 1500, sweep: -900, q: 0.8, gain: 0.25, dur: 0.18 });
    const f = StandCtl.fwd();
    for (const x of G3.cone(4, 0.45)) { G3.hurt(x, 14, { stun: 0.45, dir: f.clone(), force: 5 }); Sfx.punch(x.pos); FX.particles(G3.chest(x), 6, FX.geo.drop, FX.mat('#9a1b1b'), 3, 0.5, 9); }
  },
  /* ---- the spray ---- */
  spray(dt) {
    D13Z.spray(dt);
    this.act = 0;
    if ((this.mistT -= dt) <= 0) {
      this.mistT = 0.045;
      const cam = R.camera, f = Player.forward(), r = V3(-f.z, 0, f.x).normalize();
      const p = cam.position.clone().addScaledVector(f, 0.55).addScaledVector(r, 0.2).add(V3(0, -0.17, 0));
      this.mist(p, f);
    }
    if ((this.hiss -= dt) <= 0) { this.hiss = 0.09; Sfx.noise({ type: 'highpass', freq: 5200, q: 0.4, gain: 0.05, dur: 0.1 }); }
  },
  mist(p, f) {
    const m = new THREE.Mesh(D13K.mg || (D13K.mg = new THREE.SphereGeometry(1, 8, 6)), new THREE.MeshBasicMaterial({ color: "#e6d8ff", transparent: true, opacity: 0.35, depthWrite: false }));
    m.position.copy(p); m.scale.setScalar(0.06);
    const v = f.clone().multiplyScalar(rand(3.4, 4.4)).add(V3(rand(-0.4, 0.4), rand(-0.2, 0.35), rand(-0.4, 0.4)));
    const e = FX.add(m, 0.9, (e, dt) => { e.obj.position.addScaledVector(e.vel, dt); e.vel.multiplyScalar(1 - dt * 1.8); const k = e.t / e.life; e.obj.scale.setScalar(0.05 + k * 0.42); e.obj.material.opacity = 0.2 * (1 - k); });
    e.vel.copy(v); e.own = true;
  },
  tick(dt) { StandCtl.act = this.actT > 0 ? this.act : 0; },
  always(dt) { if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; } },
  casing() { },
  /* in the dream you can't be touched */
  iframes() { return !!D13.dream; },
  onDamage(d) { return D13.dream ? 0 : d; },
  preMove() { },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), r = SK.right(f);
    if (m.kind !== 'd13') { m.root.position.copy(Player.pos); return; }
    if (S.act === 1) { const p = Player.pos.clone().addScaledVector(f, 1.35).addScaledVector(r, 0.45); m.root.position.lerp(p, 1 - Math.exp(-20 * dt)); m.root.rotation.y = Math.atan2(f.x, f.z); m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 5)); return; }
    S.place(1 - Math.exp(-8 * dt));
  },
  pose(m, act, t) { if (m.kind !== 'd13') return; const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; D13M.pose(m, act, t, dt); },
  /* your own hands: in the dream they're empty; out here the right one holds the spray can */
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm || !vm.R) return;
    if (D13.dream) { standOwnHands(vm, S.act === 1, S.act, S.t); return; }
    const P = Player, t = S.t, intro = clamp(t * 4, 0, 1), on = Input.mouse.l && (S.cd.d13s || 0) <= 0;
    armSet(vm.R, P.sway.x - 0.02, -P.sway.y - (1 - intro) * 0.4 + (on ? 0.03 : 0) + Math.sin(t * 2) * 0.006, on ? -0.06 : 0, on ? 0.12 + Math.sin(t * 40) * 0.01 : 0, 0, 0);
    armSet(vm.L, P.sway.x, -P.sway.y - 0.5, 0, 0, 0, 0);
  }
};
Object.assign(KITS, { d13: D13K });

/* the spray can in your hand */
function d13Can() {
  const g = new THREE.Group();
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.13, 14), new THREE.MeshStandardMaterial({ color: '#b48aff', roughness: 0.3, metalness: 0.4 })); g.add(can);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0285, 0.0285, 0.035, 14), new THREE.MeshStandardMaterial({ color: '#ffe9f6', roughness: 0.5 })); band.position.y = 0.01; g.add(band);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.03, 12), new THREE.MeshStandardMaterial({ color: '#f4f4f8', roughness: 0.3 })); cap.position.y = 0.08; g.add(cap);
  const nz = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.014), new THREE.MeshStandardMaterial({ color: '#333' })); nz.position.set(0, 0.09, -0.016); g.add(nz);
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return g;
}
/* R out in the world: no Stand, just the can */
function d13SprayOn() {
  const S = StandCtl;
  if (Player.downed || Player.out) return;
  if ((S.cd.d13s || 0) > 0) { UI.toast(`The spray needs ${Math.ceil(S.cd.d13s)}s more.`, '', 1600); Sfx.deny(); return; }
  Player.holster(true);
  S.summoned = true; S.t = 0; S.act = 0; S.actT = 0;
  S.clearModel(); S.model = D13M.blank(); R.scene.add(S.model.root);
  S.vm = SF.ownArms(SF.skinHex(), PLAYER_OUTFIT.shirt, { grip: true });
  const c = d13Can(); S.vm.R.fist.add(c); c.scale.setScalar(0.62); c.position.set(0.0, 0.035, -0.02); c.rotation.set(-0.15, 0, 0);
  R.vmCam.add(S.vm.root); R.vmOn = true;
  Sfx.noise({ type: 'bandpass', freq: 2400, q: 2, gain: 0.12, dur: 0.08 }); Sfx.tone({ freq: 1200, type: 'triangle', gain: 0.03, dur: 0.05, delay: 0.05 });
  HUD.hotbar();
  D13K.tell('spray', 'Sleep spray. Hold click on someone for about six seconds and they\'ll fall asleep.', 3400);
}

/* ======================= wiring ======================= */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'd139') return D13M.model(standId, skinId); return mk0(standId, skinId); };
  // R: the spray out here; Death 13 itself only inside a dream; nobody's Stand while they're asleep
  const tg0 = StandCtl.toggle;
  StandCtl.toggle = function () {
    if (D13V.st === 'sleep' || D13V.st === 'dream') { D13V.deny('Your Stand won\'t come. Something is wrong...'); return; }
    if (this.id === 'd13') {
      if (D13.dream) { if (!this.summoned) return this.summon(); D13V.deny('Death 13 stays with you until the dream ends.'); return; }
      if (this.summoned) return this.desummon();
      return d13SprayOn();
    }
    return tg0.apply(this, arguments);
  };
  const ss0 = Player.selectSlot;
  Player.selectSlot = function (n) {
    if (n && (D13V.st === 'sleep' || (D13V.st === 'dream' && n === 1))) { D13V.deny('You reach for it, but it isn\'t there.'); return; }
    if (n === 1 && D13.dream) { D13V.deny('Nothing here but Death 13.'); return; }
    return ss0.apply(this, arguments);
  };
  // the dream's floor and edges; the world below doesn't exist in here
  const mv0 = Phys.move;
  let inDream = null;
  Phys.move = function (e, dt) {
    const W = d13World();
    if (W && d13In(e.pos, W)) {
      inDream = W; const cur = World.cur, bd = cur && cur.bounds; if (cur) cur.bounds = null;
      try { return mv0.call(this, e, dt); }
      finally {
        if (cur) cur.bounds = bd; inDream = null;
        const dx = e.pos.x - W.C.x, dz = e.pos.z - W.C.z, L = Math.hypot(dx, dz), RR = W.R - 0.4;
        if (L > RR) { e.pos.x = W.C.x + dx / L * RR; e.pos.z = W.C.z + dz / L * RR; }
        if (e.pos.y < W.C.y - 3) { e.pos.y = W.C.y; e.vel.y = 0; }
      }
    }
    return mv0.call(this, e, dt);
  };
  const pb0 = Phys.boxes;
  Phys.boxes = function () { if (inDream) return inDream.boxes; return pb0.apply(this, arguments); };
  const pba0 = Phys.base;
  Phys.base = function (x, z) { if (inDream) return inDream.C.y; return pba0.apply(this, arguments); };
  const fu0 = floorUnder;
  floorUnder = function (p) { const W = d13World(); if (W && d13In(p, W)) return W.C.y + 0.01; return fu0(p); };
  // bodies flung about in a dream land on the dream's floor
  const rs0 = Ragdoll.prototype.step;
  Ragdoll.prototype.step = function (dt) {
    const W = d13World(), c = this.P && this.P.pelvis;
    if (W && c && d13In(c, W)) { const was = inDream; inDream = W; try { return rs0.apply(this, arguments); } finally { inDream = was; } }
    return rs0.apply(this, arguments);
  };
  // sleepers can't be hurt; in a dream only the dreamer can hurt you, and the dreamer can't be hurt at all
  const pd0 = Player.damage;
  Player.damage = function (d, from) {
    if (D13.dream || D13.myBody) return;
    if (D13V.st === 'sleep') return;
    if (D13V.st === 'dream' && !D13V.allow) return;
    return pd0.apply(this, arguments);
  };
  if (typeof Coop !== 'undefined' && Coop.onDmg) {
    const od0 = Coop.onDmg;
    Coop.onDmg = function (m) {
      if (D13V.st === 'sleep') return;
      if (D13V.st === 'dream') { if (!m || m.peer !== D13V.by) return; D13V.allow = true; try { return od0.apply(this, arguments); } finally { D13V.allow = false; } }
      return od0.apply(this, arguments);
    };
  }
  const cde0 = Combat.damageEnemy;
  Combat.damageEnemy = function (e, d, o) { if (e && D13Z.sleeping(e)) return; return cde0.apply(this, arguments); };
  // drowsy: your legs go heavy
  const pu0 = Player.update;
  Player.update = function (dt) {
    const k = D13V.st === 'drowsy' ? 1 - 0.55 * D13V.z : D13.dream ? 1.5 : 1;
    if (k === 1) return pu0.apply(this, arguments);
    const s0 = this.speedMul; this.speedMul = s0 * k;
    try { return pu0.apply(this, arguments); } finally { if (this.speedMul === s0 * k) this.speedMul = s0; else this.speedMul /= k; }
  };
  // everything ticks
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try {
      D13Z.tick(dt); D13.tick(dt); D13V.tick(dt); D13P.update(dt);
      // E beside a sleeper (outside Oahu; Oahu goes through its own E list)
      if (typeof OpenWorld === 'undefined' || Game.mode !== OpenWorld) {
        const s = StandCtl.id === 'd13' && !D13.dream && D13Z.m.size ? D13Z.sleeper() : null;
        if (s) { HUD.interact('Enter their dream', null, 'E', false, null); D13._prompt = true; if (Input.pressed('KeyE')) D13.enter(s); }
        else if (D13._prompt) { D13._prompt = false; HUD.interact(null); }
      }
    } catch (e) { console.warn('death13', e); }
    return r;
  };
  if (typeof OpenWorld !== 'undefined' && OpenWorld.footOptions) {
    const fo0 = OpenWorld.footOptions;
    OpenWorld.footOptions = function () {
      const s = StandCtl.id === 'd13' && !D13.dream && D13Z.m.size ? D13Z.sleeper() : null;
      if (s) return { id: 'd13enter', text: 'Enter their dream', fn: () => D13.enter(s) };
      return fo0.apply(this, arguments);
    };
  }
  const clr0 = SK.clear;
  SK.clear = function () { D13K.reset(); return clr0.apply(this, arguments); };
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) {
      const d = StandCtl.def();
      if (d && d.kit === 'd13') { this.a0 = StandCtl.summoned && D13.dream ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  // what others see: no Stand while it's just a can; a sleeping body where a dreamer lies
  if (typeof Coop !== 'undefined') {
    const cp0 = Coop.presence;
    Coop.presence = function () {
      const o = cp0.apply(this, arguments);
      if (StandCtl.id === 'd13' && StandCtl.summoned && !D13.dream) { o.sd = 0; o.sa = 0; }
      return o;
    };
  }
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this);
    if (D13.dream && D13.myBody) { const b = D13.myBody; X.d13b = [b.p.x, b.p.y, b.p.z, b.yaw].map(q => +q.toFixed(2)); X.d13d = D13.dream.id; }
    else if ((D13V.st === 'sleep' || D13V.st === 'dream') && D13V.body) { const b = D13V.body; X.d13b = [b.p.x, b.p.y, b.p.z, b.yaw].map(q => +q.toFixed(2)); if (D13V.st === 'dream') X.d13d = D13V.id; }
    if (StandCtl.id === 'd13' && StandCtl.summoned && !D13.dream && Input.mouse.l && (StandCtl.cd.d13s || 0) <= 0) X.d13m = 1;
    return X;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const X = this.X || {}, b = X.d13b;
    const lying = Array.isArray(b) && b.length === 4 && b.every(Number.isFinite);
    const mine = lying && X.d13d && ((D13.dream && X.d13d === D13.dream.id) || (D13V.st === 'dream' && X.d13d === D13V.id));
    if (lying && !mine) {
      const yaw = b[3], dir = V3(Math.cos(yaw), 0, -Math.sin(yaw));
      d13Lay(this.hum, V3(b[0], b[1], b[2]), dir, b[1]);
      if (this.gun && this.gun.group) this.gun.group.visible = false;
      if (this.stand) this.stand.root.visible = false;
      this._d13lay = true;
      if ((this._d13z = (this._d13z || 0) - dt) <= 0) { this._d13z = 1.4; d13Z(V3(b[0], b[1] + 0.6, b[2])); }
    } else if (this._d13lay) {
      this._d13lay = false; this.root.rotation.set(0, this.yaw + Math.PI, 0); this.hum.resetPose(); if (this.stand) this.stand.root.visible = true;
    }
    // the mist from their can
    if (X.d13m && !lying && (this._d13mt = (this._d13mt || 0) - dt) <= 0) {
      this._d13mt = 0.07;
      const f = V3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)), p = this.pos.clone().add(V3(0, 1.4, 0)).addScaledVector(f, 0.5);
      D13K.mist(p, f);
    }
    return r;
  };
  if (typeof Coop !== 'undefined') {
    const ofx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'd13z' || d.k === 'd13s' || d.k === 'd13x') {
        if (m.sameTab || !this.live()) return;
        if (d.to !== this.me()) return;
        if (d.k === 'd13z') { const z = clamp(+d.z || 0, 0, 1); D13V.drowsy(z, m.peer); return; }
        if (d.k === 'd13s') {
          if (d.ph === 'sleep') { const rp = this.remotes.get(m.peer); if (!rp || rp.pos.distanceTo(Player.pos) > 12) return; D13V.sleep(m.peer); }
          else if (d.ph === 'dream') D13V.dream(d, m.peer);
          else if (d.ph === 'wake' && D13V.by === m.peer) D13V.wake();
          return;
        }
        if (d.k === 'd13x' && D13V.st === 'dream' && m.peer === D13V.by) {
          const mv = ['cage', 'claw', 'jack', 'mallet', 'balloon', 'horse', 'lali'].includes(d.mv) ? d.mv : null; if (!mv) return;
          const f = Array.isArray(d.f) && d.f.length === 3 && d.f.every(Number.isFinite) ? V3(...d.f) : Player.pos.clone();
          const rp = this.remotes.get(m.peer);
          D13P.add(mv, { me: true, mine: false, a: +d.a || 0, from: f, skin: rp && rp.sd ? rp.sd[1] : null, hide: on => { if (rp && rp.stand) rp.stand.root.visible = !on; } });
        }
        return;
      }
      return ofx0.apply(this, arguments);
    };
  }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { D13.clear(); D13Z.clear(); D13P.clear(); if (D13V.st) D13V.wake(); } catch (e) { } return owx0.apply(this, arguments); };
  const prs0 = Player.reset;
  Player.reset = function () { try { if (D13.dream) D13.clear(); } catch (e) { } return prs0.apply(this, arguments); };
}
