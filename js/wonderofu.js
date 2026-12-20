'use strict';
/* =====================================================================
   wonderofu.js: WONDER OF U (Pinnacle).
   It walks around as a hospital's head doctor, and it never fights. It
   doesn't have to. Whoever goes after it, or after you, is struck by the
   flow of calamity: ordinary things, hitting them much too hard.
     Passive  Calamity. Chasing you, shooting at you, hitting you, or
        looking at the Stand's back adds stacks, up to ten. The more
        stacks, the bigger the thing that hits them: rain, a cigarette,
        a light bulb, an umbrella, a street sign, a stretcher, a car,
        and at ten something falls out of the sky. Big wounds come back
        a moment later, and pass on to whoever is standing close.
        Stand still and look away and the stacks drain.
     M1 Cane. Every hit is a stack.
     1  Vision: it appears where you look, with its back turned.
     2  Charge: whatever it touches is calamity now. Walk into it and see
     3  Hard rain: every drop goes through. Standing still is safe.
     4  The Flow of Calamity: everyone near you, all at once.
     F  Automatic: it goes for a walk by itself.
   Piloting: you are the doctor. Walls don't stop you. F changes faces.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.wou = {
  name: 'Wonder of U', rarity: 'pinnacle', pal: ['#2f49a6', '#3a1318', '#e9b149'], feat: 'wou9', kit: 'wou', cry: 'WONDER OF U', ability: 'Flow of Calamity', stealthOk: false,
  front: [1, 2, 3, 4, 5, 7], lift: 0,
  desc: 'It walks around as the head doctor, and it never needs to fight. Anyone who chases you, shoots at you, hits you or sees its back collects calamity, up to ten stacks, and ordinary things start hitting them: raindrops, a cigarette, a falling bulb, an umbrella, a street sign, a stretcher, a skidding car, and at ten something out of the sky. Big wounds strike again a moment later and pass on to whoever stands too close. Standing still and looking away drains it. Click: cane. 1 Vision: it appears where you look, back turned. 2 Charge: touch a place, a door, a car or a person with calamity. 3 Hard Rain: every drop goes through whoever moves. 4 The Flow of Calamity: everyone around you at once. F Automatic: it goes for a walk by itself. Pilot it and you are the doctor: walls do not stop you, and F changes faces.'
};
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.wou = '#4a63c8';
if (typeof PILOT !== 'undefined') PILOT.wou = { r: 130, eye: 1.78, H: 1.85, back: 1.0, need: {}, hello: 'You are the head doctor. Walk at a wall to go through it. F changes faces. Anyone who follows you gets calamity.' };
if (typeof PFP !== 'undefined') PFP.wou = { hold: 'low' };

/* ======================= the look ======================= */
const WOM = {
  _t: {},
  scarfTex() {
    return this._t.sc || (this._t.sc = Tex.make(128, 128, (g, w) => {
      g.fillStyle = '#cfa243'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(96,58,10,.2)'; for (let i = 0; i < 16; i++) g.fillRect(0, i * 8, w, 2);
      g.lineCap = 'round'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const px = x * 32 + (y % 2 ? 16 : 0) + 8, py = y * 32 + 16; g.strokeStyle = '#5c370a'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(px - 6, py); g.lineTo(px + 6, py); g.stroke(); g.strokeStyle = '#e8c670'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px - 6, py + 4); g.lineTo(px + 6, py + 4); g.stroke(); }
    }));
  },
  mats(standId, skinId) {
    const M = standMats(standId, skinId), p = M.pal, std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.02 }, o || {})), sk = !!skinId;
    const st = this.scarfTex(); if (sk) { }
    return {
      M, pal: p,
      face: std(p[0], { roughness: 0.3, metalness: 0.25, emissive: p[0], emissiveIntensity: 0.16 }), faceD: std(SF.mix(p[0], '#0c0626', 0.66), { roughness: 0.35, metalness: 0.25 }), faceP: std(SF.mix(p[0], '#a03a78', 0.5), { roughness: 0.35, metalness: 0.2, emissive: '#3a0f3a', emissiveIntensity: 0.25 }),
      redM: std('#a5323c', { roughness: 0.36, emissive: '#4a0e16', emissiveIntensity: 0.35 }),
      red: std('#e0424c', { roughness: 0.28, metalness: 0.15, emissive: '#8c1420', emissiveIntensity: 0.5 }), redD: std('#8c1f2c', { roughness: 0.4 }), eye: std('#ff5a62', { roughness: 0.16, emissive: '#e8303c', emissiveIntensity: 0.9 }), eyeC: std('#ffd7b0', { roughness: 0.2, emissive: '#ff8a6a', emissiveIntensity: 0.6 }),
      gold: std(p[2], { roughness: 0.28, metalness: 0.6, emissive: p[2], emissiveIntensity: 0.18 }), goldD: std(SF.mix(p[2], '#3a2206', 0.45), { roughness: 0.4, metalness: 0.5 }),
      coat: std(p[1], { roughness: 0.5, metalness: 0.06, side: THREE.DoubleSide, emissive: p[1], emissiveIntensity: 0.08 }), coatD: std(SF.mix(p[1], '#0c0408', 0.5), { roughness: 0.75, side: THREE.DoubleSide }), coatL: std(SF.mix(p[1], '#c9505a', 0.34), { roughness: 0.6 }), cuff: std(SF.mix(p[1], '#b8484c', 0.42), { roughness: 0.5 }),
      scarf: std(sk ? p[2] : '#c9b48a', { map: st, roughness: 0.82, side: THREE.DoubleSide }), glove: std(SF.mix(p[0], '#7a4ab8', 0.6), { roughness: 0.42, emissive: '#2a1456', emissiveIntensity: 0.25 }), knuck: std('#f0685e', { roughness: 0.35, emissive: '#7a1c18', emissiveIntensity: 0.35 }),
      hat: std('#17161d', { roughness: 0.62 }), hatD: std('#0c0b10', { roughness: 0.7 }), band: std(SF.mix(p[2], '#8e8e96', 0.45), { roughness: 0.4, metalness: 0.4 }), shoe: std('#6b3f2c', { roughness: 0.3, metalness: 0.08 }), sole: std('#c69a68', { roughness: 0.7 }),
      cane: std('#b3222c', { roughness: 0.25, metalness: 0.3, emissive: '#5c0a12', emissiveIntensity: 0.35 }),
      skin: std('#d3a884', { roughness: 0.62 }), skinD: std('#a8795c', { roughness: 0.7 }), hair: std('#6f6a64', { roughness: 0.8 }), hairL: std('#97928a', { roughness: 0.8 }), glass: new THREE.MeshStandardMaterial({ color: '#dff2ff', roughness: 0.05, transparent: true, opacity: 0.3, depthWrite: false }), ink: std('#2b1d18', { roughness: 0.8 })
    };
  },
  /* a disc with points all round it, like a child's drawing of the sun */
  sun(par, X, x, y, z, R0, n = 12) {
    const g = grp(par, x, y, z), pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, r = i % 2 ? R0 * 0.72 : R0; pts.push([Math.sin(a) * r, Math.cos(a) * r]); }
    Buff.plate(g, X.gold, pts, R0 * 0.22, 0, 0, 0); mesh(new THREE.TorusGeometry(R0 * 0.6, R0 * 0.07, 8, 24), X.goldD, g, 0, 0, R0 * 0.12); return g;
  },
  /* the true face: an egg built of slats, with two suns for eyes */
  machine(A, X, r) {
    const g = grp(A, 0, -0.1 * r, 0), E = Buff.E, N = 12; g.name = 'machine';
    E(g, X.faceD, 0, -0.04 * r, -0.04 * r, 0.9 * r, 1.12 * r, 0.82 * r);
    // round the sides and back: dark rings. Down the middle of the face: red and blue slats
    for (let i = 0; i < N; i++) { const u = i / (N - 1), y = lerp(-1.02, 0.66, u) * r, k = Math.sqrt(Math.max(0.05, 1 - Math.pow((y / r + 0.04) / 1.2, 2))); E(g, i % 2 ? X.faceD : X.face, 0, y, 0.0, 0.94 * r * k, 0.078 * r, 0.88 * r * k); }
    mesh(roundedBox(0.72 * r, 1.5 * r, 0.3 * r, 0.1 * r), X.faceD, g, 0, -0.12 * r, 0.72 * r);
    for (let i = 0; i < 7; i++) { const y = (0.36 - i * 0.135) * r, q = mesh(new THREE.CapsuleGeometry(0.043 * r, 0.5 * r, 5, 12), i % 3 === 1 ? X.faceP : i % 2 ? X.face : X.redM, g, 0, y, 0.9 * r); q.rotation.z = Math.PI / 2; }
    for (const s of [1, -1]) {
      // thick gold bars down both sides, two and two
      const b = mesh(roundedBox(0.15 * r, 1.62 * r, 0.2 * r, 0.05 * r), X.gold, g, s * 0.4 * r, -0.16 * r, 0.86 * r); b.rotation.set(0, s * 0.2, 0);
      const b2 = mesh(roundedBox(0.2 * r, 1.56 * r, 0.16 * r, 0.05 * r), X.gold, g, s * 0.62 * r, -0.14 * r, 0.72 * r); b2.rotation.set(0, s * 0.62, 0); mesh(roundedBox(0.035 * r, 1.5 * r, 0.1 * r, 0.012 * r), X.goldD, g, s * 0.51 * r, -0.15 * r, 0.87 * r).rotation.y = s * 0.4;
      // eyes: a red coin in a ring of gold rays, right under the brim
      const e = this.sun(g, X, s * 0.36 * r, 0.4 * r, 0.98 * r, 0.25 * r, 10); e.rotation.y = s * 0.14; const c = mesh(new THREE.CylinderGeometry(0.15 * r, 0.15 * r, 0.08 * r, 24), X.eye, e, 0, 0, 0.05 * r); c.rotation.x = Math.PI / 2; E(e, X.eye, 0, 0, 0.085 * r, 0.14 * r, 0.14 * r, 0.04 * r); E(e, X.eyeC, -0.04 * r, 0.045 * r, 0.118 * r, 0.035 * r, 0.035 * r, 0.012 * r);
      // red spikes out past the temples
      for (const [y, l, x] of [[0.34, 0.42, 0.9], [0.08, 0.5, 0.94], [-0.2, 0.36, 0.92]]) { const q = mesh(new THREE.ConeGeometry(0.075 * r, l * r, 10), X.redM, g, s * (x + l * 0.36) * r, y * r, 0.04 * r); q.rotation.z = -s * Math.PI / 2; E(g, X.redD, s * x * r, y * r, 0.04 * r, 0.06 * r, 0.1 * r, 0.1 * r); }
      E(g, X.faceD, s * 0.84 * r, 0.06 * r, 0.04 * r, 0.14 * r, 0.5 * r, 0.36 * r);
    }
    // the red jaw
    Buff.plate(g, X.redM, [[-0.3 * r, 0.13 * r], [0.3 * r, 0.13 * r], [0.32 * r, -0.08 * r], [0.2 * r, -0.24 * r], [-0.2 * r, -0.24 * r], [-0.32 * r, -0.08 * r]], 0.2 * r, 0, -0.74 * r, 0.84 * r); mesh(roundedBox(0.44 * r, 0.03 * r, 0.05 * r, 0.012 * r), X.redD, g, 0, -0.71 * r, 0.95 * r);
    return g;
  },
  /* the disguise: eighty-nine, pale, a monocle and a great spiky beard */
  doctor(A, X, r, hum) {
    const g = grp(A, 0, -0.04 * r, 0), E = Buff.E, rng = mulberry32(89); g.name = 'doctor';
    const sz = (x, y) => Math.sqrt(Math.max(0.05, 1 - x * x - (y / 1.06) ** 2)) * 0.96, L3 = (s, a, m, w) => Buff.seam(g, m, a.map(([x, y, o]) => V3(s * x * r, y * r, (sz(x, y) + (o || 0)) * r)), w * r, 8);
    E(g, X.skin, 0, 0, 0, 0.97 * r, 1.06 * r, 0.96 * r); E(g, X.skin, 0, -0.5 * r, 0.2 * r, 0.66 * r, 0.5 * r, 0.66 * r);
    // a long hooked nose
    E(g, X.skin, 0, 0.06 * r, 0.96 * r, 0.1 * r, 0.3 * r, 0.14 * r, 0.22); E(g, X.skin, 0, -0.16 * r, 1.1 * r, 0.14 * r, 0.13 * r, 0.15 * r); for (const s of [1, -1]) E(g, X.skinD, s * 0.12 * r, -0.2 * r, 1.0 * r, 0.08 * r, 0.07 * r, 0.09 * r);
    for (const s of [1, -1]) {
      E(g, X.skin, s * 0.44 * r, -0.16 * r, 0.74 * r, 0.22 * r, 0.17 * r, 0.16 * r, 0, 0, s * -0.3); E(g, X.skinD, s * 0.36 * r, 0.13 * r, 0.83 * r, 0.21 * r, 0.12 * r, 0.1 * r); E(g, X.skin, s * 0.98 * r, 0, -0.02 * r, 0.1 * r, 0.26 * r, 0.16 * r);
      // heavy lids over small eyes, bags under them, thick brows
      E(g, X.hairL, s * 0.35 * r, 0.12 * r, 0.9 * r, 0.1 * r, 0.05 * r, 0.04 * r); E(g, X.ink, s * 0.34 * r, 0.115 * r, 0.935 * r, 0.045 * r, 0.045 * r, 0.02 * r); E(g, X.skin, s * 0.35 * r, 0.2 * r, 0.88 * r, 0.17 * r, 0.06 * r, 0.09 * r, 0, 0, s * -0.16);
      for (let i = 0; i < 5; i++) { const c = mesh(new THREE.ConeGeometry(0.05 * r, 0.26 * r, 6), X.hairL, g, s * (0.2 + i * 0.085) * r, (0.33 + i * 0.02) * r, (0.94 - i * 0.035) * r); c.rotation.set(0.5, 0, -s * (1.15 + i * 0.05)); }
      L3(s, [[0.18, 0.0, 0.0], [0.35, -0.06, 0.01], [0.52, 0.0, 0.0]], X.skinD, 0.022); L3(s, [[0.2, -0.07], [0.37, -0.14, 0.02], [0.54, -0.08]], X.skinD, 0.018);
      L3(s, [[0.17, -0.22, 0.04], [0.3, -0.36, 0.04], [0.36, -0.54, 0.02]], X.skinD, 0.026); L3(s, [[0.5, -0.2, 0.05], [0.6, -0.36, 0.02], [0.58, -0.52]], X.skinD, 0.018);
      for (const y of [0.5, 0.6, 0.7]) L3(s, [[0.0, y - 0.02, 0.01], [0.22, y, 0.012], [0.5, y + 0.03, 0.01]], X.skinD, 0.014);
      // side hair like rows of little beads
      for (let i = 0; i < 26; i++) { const a = lerp(1.15, 2.7, rng()), y = lerp(-0.5, 0.46, rng()), k = Math.sqrt(1 - y * y * 0.7); E(g, rng() < 0.4 ? X.hairL : X.hair, s * Math.sin(a) * 1.02 * r * k, y * r, Math.cos(a) * 1.0 * r * k, 0.13 * r, 0.13 * r, 0.13 * r); }
      // the beard: long thin spikes fanning down and out, over the scarf
      for (let i = 0; i < 9; i++) { const u = i / 8, a = lerp(0.05, 1.25, u), L = lerp(1.35, 0.5, u) * r, c = mesh(new THREE.ConeGeometry(0.095 * r, L, 6), i % 2 ? X.hair : X.hairL, g, 0, 0, 0); const o = V3(s * Math.sin(a) * 0.74 * r, (-0.6 + u * 0.2) * r, Math.cos(a) * 0.86 * r), d = V3(s * Math.sin(a) * 0.45, -1, Math.cos(a) * 0.62).normalize(); c.position.copy(o).addScaledVector(d, L * 0.42); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d); }
      for (let i = 0; i < 3; i++) { const c = mesh(new THREE.ConeGeometry(0.065 * r, 0.46 * r, 6), X.hairL, g, s * (0.2 + i * 0.05) * r, (-0.34 - i * 0.05) * r, (1.0 - i * 0.02) * r); c.rotation.set(0.1, 0, s * (1.8 + i * 0.3)); }
    }
    for (let i = 0; i < 12; i++) { const a = (i / 11 - 0.5) * 3.6, y = (i % 3) * 0.2 - 0.46; E(g, X.hair, Math.sin(a + Math.PI) * 0.98 * r, y * r, Math.cos(a + Math.PI) * 0.94 * r, 0.16 * r, 0.14 * r, 0.14 * r); }
    Buff.seam(g, X.ink, [V3(-0.15 * r, -0.5 * r, 0.9 * r), V3(0, -0.48 * r, 0.94 * r), V3(0.15 * r, -0.5 * r, 0.9 * r)], 0.026 * r, 8);
    // monocle on his right eye, with its chain
    const mo = grp(g, -0.35 * r, 0.12 * r, 1.0 * r); mesh(new THREE.TorusGeometry(0.2 * r, 0.03 * r, 8, 26), X.gold, mo); const gl = mesh(new THREE.CircleGeometry(0.19 * r, 22), X.glass, mo); gl.userData.dyn = 1; mesh(new THREE.TorusGeometry(0.035 * r, 0.012 * r, 6, 10), X.gold, mo, -0.21 * r, -0.06 * r, 0);
    Buff.seam(g, X.gold, [V3(-0.57 * r, 0.04 * r, 0.98 * r), V3(-0.8 * r, -0.4 * r, 0.8 * r), V3(-0.74 * r, -0.95 * r, 0.56 * r)], 0.014 * r, 12);
    void hum; return g;
  },
  hat(A, X, r) {   // a bowler
    const g = grp(A, 0, 0.5 * r, -0.02 * r); g.rotation.x = 0.03;
    const dome = mesh(new THREE.SphereGeometry(1, 34, 18, 0, TAU, 0, Math.PI / 2), X.hat, g, 0, 0.14 * r, 0); dome.scale.set(0.98 * r, 0.98 * r, 1.02 * r);
    mesh(new THREE.CylinderGeometry(0.985 * r, 1.0 * r, 0.22 * r, 34), X.band, g, 0, 0.12 * r, 0).scale.z = 1.04; for (const y of [0.02, 0.23]) { const t = mesh(new THREE.TorusGeometry(0.995 * r, 0.022 * r, 8, 34), X.goldD, g, 0, y * r, 0); t.rotation.x = Math.PI / 2; t.scale.y = 1.04; }
    const brim = [[0.9, 0], [1.2, -0.03], [1.4, 0.0], [1.5, 0.07], [1.53, 0.13], [1.49, 0.15], [1.4, 0.07], [1.2, 0.03], [0.9, 0.06]].map(([a, b]) => new THREE.Vector2(a * r, b * r)), b = mesh(new THREE.LatheGeometry(brim, 40), X.hat, g, 0, 0, 0); b.scale.z = 1.1; return g;
  },
  cane(X) {
    const g = new THREE.Group(), L = 0.93; mesh(new THREE.CylinderGeometry(0.0155, 0.0125, L, 8), X.cane, g, 0, -L / 2 + 0.02, 0); mesh(new THREE.CylinderGeometry(0.0145, 0.016, 0.035, 10), X.goldD, g, 0, -L + 0.03, 0);
    const hd = mesh(roundedBox(0.026, 0.026, 0.21, 0.007), X.cane, g, 0, 0.026, 0.07); hd.rotation.x = -0.06; g.name = 'cane'; return g;
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId), E = Buff.E;
    const hum = new Humanoid({
      skin: '#2a2033', skinMat: X.faceD, shirtMat: X.coat, pantsMat: X.coatD, shoeMat: X.shoe, gloveMat: X.glove, body: 'm', muscle: false, height: 1.17, bulk: 1.1, chestW: 1.1, arm: 1.0, leg: 0.96, sleeves: 'long', hair: 'Bald', hiFace: false,
      face: { skin: '#2a2033', eyes: 'Classic', eyeColor: '#000000', mouth: 'Neutral', hairColor: '#000000', browColor: '#000000' }
    });
    const J = hum.j, d = hum.dim, r = hum.headR * 1.02, A = hum.accGroup, sp = J.spine, hp = J.hips, W = d.tw, L = d.torsoLen;
    Buff.noEars(hum); hum.headMesh.visible = false;
    const Y = py => hum.spineY(py), on = (x, py, up = 0) => V3(x, Y(py), hum.surfZ(py, x) + up);
    E(J.neck, X.faceD, 0, 0.02, 0, 0.066, 0.09, 0.062);

    /* ---- a plain dark jacket over a very deep chest, square in the shoulders ---- */
    const SH = [[0, Y(0.72), 0.01, W * 1.07, 0.33 * L, 0.575 * W], [0, Y(0.34), 0.004, W * 0.84, 0.44 * L, 0.5 * W], [0, Y(0.86), -0.004, W * 1.16, 0.12 * L, 0.46 * W]];
    for (const [x, y, z, a, b, c] of SH) E(sp, X.coat, x, y, z, a, b, c); E(sp, X.coat, 0, Y(0.78), -0.05, W * 0.96, 0.26 * L, 0.5 * W);
    const front = (x, py) => { const y = Y(py); let z = hum.surfZ(py, x); for (const [, cy, cz, sx, sy, sz] of SH) { const q = 1 - (x / sx) ** 2 - ((y - cy) / sy) ** 2; if (q > 0) z = Math.max(z, cz + sz * Math.sqrt(q)); } return z; };
    const F = (x, py, up = 0) => V3(x * W, Y(py), front(x * W, py) + up);
    // the edge where it buttons over, and the creases pulled in by the buttons
    Buff.seam(sp, X.coatD, [F(-0.12, 0.86, 0.003), F(-0.2, 0.6, 0.003), F(-0.22, 0.34, 0.003), F(-0.12, 0.04, 0.003)], 0.0042);
    for (const [a, b, c, e] of [[-0.5, 0.16, 0.0, 0.2], [0.5, 0.16, 0.0, 0.12], [-0.56, 0.24, -0.1, 0.3], [0.56, 0.24, 0.14, 0.28], [-0.7, 0.42, -0.4, 0.5], [0.7, 0.42, 0.4, 0.5]]) Buff.seam(sp, X.coatD, [F(a, b, 0.002), F((a + c) / 2, (b + e) / 2 - 0.02, 0.003), F(c, e, 0.002)], 0.003, 8);
    for (const s of [1, -1]) {
      const K = s > 0 ? 'L' : 'R', sh = J['sh' + K], el = J['el' + K], hd = J['hand' + K], ft = J['foot' + K], hip = J['hip' + K], kn = J['knee' + K], ur = d.ur, fr = d.fr, ua = d.ua, fa = d.fa;
      // shoulders: a padded slope out to a square corner, a seam where the sleeve starts
      E(sp, X.coat, s * W * 0.72, Y(0.935), 0, W * 0.52, 0.056 * L + 0.012, 0.36 * W, 0, 0, -s * 0.16); E(sh, X.coat, -s * 0.006, 0.004, 0, ur * 1.44, ur * 1.34, ur * 1.5); mesh(roundedBox(ur * 2.1, ur * 1.1, ur * 2.6, ur * 0.5), X.coat, sh, -s * ur * 0.16, ur * 0.62, 0).rotation.z = -s * 0.2;
      Buff.seam(sh, X.coatD, [V3(-s * ur * 0.5, ur * 1.16, -ur * 0.6), V3(s * ur * 0.5, ur * 1.1, 0), V3(-s * ur * 0.4, ur * 0.6, ur * 1.36), V3(-s * ur * 0.8, -ur * 0.4, ur * 1.44)], 0.004, 14);
      mesh(new THREE.CylinderGeometry(ur * 1.34, ur * 1.18, ua * 0.94, 18), X.coat, sh, 0, -ua * 0.5, 0); E(sh, X.coat, 0, -ua * 0.5, ur * 0.2, ur * 1.26, ua * 0.3, ur * 1.2); E(el, X.coat, 0, 0, 0, fr * 1.44, fr * 1.44, fr * 1.44); mesh(new THREE.CylinderGeometry(fr * 1.4, fr * 1.46, fa * 0.74, 18), X.coat, el, 0, -fa * 0.4, 0);
      for (const y of [0.06, -0.12, -0.3]) Buff.seam(el, X.coatD, [V3(-fr * 1.24, y * fa, fr * 0.7), V3(0, (y - 0.07) * fa, fr * 1.48), V3(fr * 1.24, (y + 0.03) * fa, fr * 0.7)], 0.0034, 8);
      // the cuffs, folded back wide and soft
      const cf = mesh(new THREE.CylinderGeometry(fr * 1.95, fr * 1.6, fa * 0.25, 24), X.cuff, el, 0, -fa * 0.78, 0); cf.rotation.z = s * 0.05; const q = mesh(new THREE.TorusGeometry(fr * 1.78, fr * 0.2, 8, 26), X.cuff, el, 0, -fa * 0.67, 0); q.rotation.set(Math.PI / 2, s * 0.05, 0); Buff.seam(el, X.coatD, [V3(s * fr * 1.5, -fa * 0.66, fr * 1.1), V3(s * fr * 1.62, -fa * 0.78, fr * 0.9), V3(s * fr * 1.4, -fa * 0.9, fr * 0.8)], 0.003, 6);
      // salmon knuckles that come to points
      for (let i = 0; i < 4; i++) { const c = mesh(new THREE.ConeGeometry(0.0105, 0.034, 5), X.knuck, hd, (i - 1.5) * 0.0185, -0.05, 0.028); c.rotation.x = Math.PI / 2; } E(hd, X.glove, 0, -0.03, 0.004, 0.04, 0.045, 0.026);
      // trousers with a few folds, brown dress shoes
      mesh(new THREE.CylinderGeometry(d.tr * 1.26, d.tr * 1.1, d.thigh * 0.94, 18), X.coat, hip, 0, -d.thigh * 0.5, 0); E(kn, X.coat, 0, 0, 0.004, d.tr * 1.08, d.tr * 1.08, d.tr * 1.1); mesh(new THREE.CylinderGeometry(d.tr * 1.06, d.sr * 1.62, d.shin * 0.96, 18), X.coat, kn, 0, -d.shin * 0.47, 0); const hm = mesh(new THREE.TorusGeometry(d.sr * 1.62, 0.005, 6, 24), X.coatD, kn, 0, -d.shin * 0.94, 0); hm.rotation.x = Math.PI / 2;
      Buff.seam(hip, X.coatD, [V3(0, -d.thigh * 0.1, d.tr * 1.27), V3(0, -d.thigh * 0.5, d.tr * 1.2), V3(0, -d.thigh * 0.94, d.tr * 1.12)], 0.0028, 8); Buff.seam(kn, X.coatD, [V3(0, -0.02, d.tr * 1.14), V3(0, -d.shin * 0.5, d.sr * 1.54), V3(0, -d.shin * 0.92, d.sr * 1.63)], 0.0028, 8);
      for (const [y, o] of [[-0.06, 0.02], [-0.12, -0.02], [-0.78, 0.02], [-0.86, -0.02]]) Buff.seam(kn, X.coatD, [V3(-d.sr * 1.3, (y + o) * d.shin, d.sr * 0.9), V3(0, y * d.shin, d.sr * (y > -0.5 ? 1.5 : 1.63)), V3(d.sr * 1.3, (y - o) * d.shin, d.sr * 0.9)], 0.003, 8);
      E(ft, X.shoe, 0, -0.03, 0.055, 0.055, 0.052, 0.135); E(ft, X.shoe, 0, -0.03, 0.165, 0.046, 0.035, 0.064); E(ft, X.shoe, 0, 0.012, -0.01, 0.048, 0.05, 0.07); mesh(roundedBox(0.1, 0.02, 0.3, 0.008), X.sole, ft, 0, -0.068, 0.062); mesh(roundedBox(0.086, 0.034, 0.08, 0.008), X.sole, ft, 0, -0.064, -0.052); for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.05, 6), X.ink, ft, 0, 0.016 - i * 0.004, 0.07 + i * 0.024).rotation.z = Math.PI / 2;
    }
    /* ---- the waist: two suns where the buttons should be ---- */
    E(hp, X.coat, 0, 0.06, 0, d.pw * 0.55, 0.1, d.pd * 0.68);
    for (const s of [1, -1]) { const g = this.sun(sp, X, s * W * 0.5, Y(0.15), front(s * W * 0.5, 0.15) + 0.012, 0.058, 12); g.rotation.set(0.05, s * 0.42, 0); E(g, X.redD, 0, 0, 0.004, 0.037, 0.037, 0.012); E(g, X.red, 0, 0, 0.01, 0.031, 0.031, 0.018); E(g, X.eyeC, -0.009, 0.01, 0.0255, 0.007, 0.007, 0.003); }

    /* ---- the jacket's skirt: one half each side, closed in front but for a small notch, moving with the leg under it ---- */
    const skirts = [];
    for (const s of [1, -1]) {
      const g = grp(hp, 0, 0.1, 0), U = 22, V = 8, P = [], uv = [], I = [], H = 0.345, rx = d.pw * 0.555, rz = d.pd * 0.7;
      for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
        const v = j / V, u = i / U, nt = 0.24 * Math.max(0, (v - 0.55) / 0.45), a = lerp(-0.05 + nt, Math.PI + 0.1, u), fl = 1 + 0.42 * v, fold = Math.sin(a * 6 + 0.4) * 0.009 * v, kx = rx * fl + fold, kz = rz * fl * (1 + 0.04 * v) + fold;
        P.push(s * Math.sin(a) * kx, -v * H, Math.cos(a) * kz + (s < 0 && u < 0.1 ? 0.003 : 0)); uv.push(u, v); if (i < U && j < V) { const q = j * (U + 1) + i; I.push(q, q + U + 1, q + 1, q + 1, q + U + 1, q + U + 2); }
      }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(s > 0 ? I : I.map((q, i) => I[i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i])); gg.computeVertexNormals(); const m = mesh(gg, X.coat, g); m.userData.dyn = 1;
      const hem = []; for (let i = 0; i <= U; i += 2) { const q = (V * (U + 1) + i) * 3; hem.push(V3(P[q], P[q + 1], P[q + 2])); } Buff.seam(g, X.coatD, hem, 0.0055, 30); const edge = []; for (let j = 0; j <= V; j++) { const q = j * (U + 1) * 3; edge.push(V3(P[q], P[q + 1], P[q + 2] + 0.002)); } Buff.seam(g, X.coatD, edge, 0.0045, 14);
      for (const a0 of [0.5, 1.1, 1.9]) Buff.seam(g, X.coatD, [0.05, 0.4, 0.95].map(v => { const a = a0 + v * 0.12, fl = 1 + 0.42 * v; return V3(s * Math.sin(a) * rx * fl * 1.006, -v * H, Math.cos(a) * rz * fl * 1.02); }), 0.003, 8);
      skirts.push({ g, s });
    }

    /* ---- the scarf: wound round the neck, and one broad end fanning out down the chest ---- */
    const loop = (y, R0, th, tilt, z = 0.012, k = 1.25) => { const t = mesh(new THREE.TorusGeometry(R0, th, 12, 34), X.scarf, sp, 0, y, z); t.rotation.set(Math.PI / 2 + tilt, 0, 0); t.scale.set(1.12, 1, k); t.geometry.attributes.uv.array.forEach((q, i, a) => { a[i] = i % 2 ? q * 1.2 : q * 6; }); return t; };
    loop(Y(0.975), 0.112, 0.032, 0.26, 0.022); loop(Y(1.005), 0.106, 0.028, 0.14, 0.002); loop(Y(0.94), 0.102, 0.03, 0.46, 0.034, 1.1);
    E(sp, X.scarf, 0.0, Y(0.885), front(0, 0.88) + 0.032, 0.062, 0.05, 0.04);
    const tail = grp(sp, 0.0, Y(0.89), front(0, 0.86) + 0.034); {
      // a pleated fan of cloth
      const U = 12, V = 8, P = [], uv = [], I = [], H = 0.3; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const v = j / V, u = i / U - 0.5, w = lerp(0.1, 0.2, Math.pow(v, 0.8)); P.push(u * w - 0.018 * v, -v * H + Math.abs(u) * 0.02 * v, 0.018 * Math.sin(v * 2.4) + Math.cos(u * 19) * 0.0085 * (0.4 + v) - u * u * 0.08); uv.push(u * 1.6 + 0.5, v * 2.1); if (i < U && j < V) { const q = j * (U + 1) + i; I.push(q, q + U + 1, q + 1, q + 1, q + U + 1, q + U + 2); } }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(I); gg.computeVertexNormals(); mesh(gg, X.scarf, tail).userData.dyn = 1; const hem = []; for (let i = 0; i <= U; i++) { const q = (V * (U + 1) + i) * 3; hem.push(V3(P[q], P[q + 1], P[q + 2])); } Buff.seam(tail, X.goldD, hem, 0.004, 24);
    }

    this.hat(A, X, r); Buff.still(hum.root); weldStand(hum.root);
    // the two heads, and the cane, stay apart so they can be swapped and swung
    const mk = fn => { const g = fn(); g.removeFromParent(); Buff.still(g); weldStand(g); A.add(g); return g; }, machine = mk(() => this.machine(A, X, r)), doctor = mk(() => this.doctor(A, X, r, hum)); doctor.visible = false;
    const cane = this.cane(X); Buff.still(cane); cane.position.set(0, -0.06, 0.012); J.handR.add(cane);
    const root = new THREE.Group(); root.add(hum.root);
    const m = { root, hum, j: J, X, kit: 'wou', kind: 'wou', side: 1, machine, doctor, cane, skirts, tail, dz: 0, cv: 1, preview: { s: 0.6, y: 0.05 }, idle(t, dt) { WOM.pose(this, 0, t, dt || 1 / 60); } };
    return m;
  },
  face(m, dz) { if (m.dz === dz) return; m.dz = dz; m.machine.visible = !dz; m.doctor.visible = !!dz; },
  /* 0 leaning on the cane · 1 cane across · 2 cane thrust · 3 a finger: look over there · 4 the touch · 5 arms open, the flow · 6 (walking, see gait) · 7 cane to the sky · 8 back turned, lifeless */
  pose(m, act, t, dt) {
    if (!m.hum) return; const s = m.side || 1, legs = { hipL: [-0.06, 0, 0.05], kneeL: [0.08], hipR: [0.05, 0.06, -0.07], kneeR: [0.05] }, br = Math.sin(t * 1.3) * 0.012; let P, rate = 13, cr = null, hook = 1;
    switch (act) {
      case 1: P = s > 0 ? { spine: [0.06, 0.62, 0], head: [0, -0.5, 0], shR: [-1.5, 0.2, 1.0], elR: [-0.2], shL: [0.15, 0, 0.25], elL: [-0.9], hipL: [-0.3, 0, 0.05], kneeL: [0.35], hipR: [0.2], kneeR: [0.1] } : { spine: [0.06, -0.62, 0], head: [0, 0.5, 0], shR: [-1.5, 0, -1.0], elR: [-0.3], shL: [0.1, 0, 0.25], elL: [-0.9], hipL: [0.15], kneeL: [0.1], hipR: [-0.3, 0, -0.05], kneeR: [0.35] }; rate = 26; cr = -0.3; break;
      case 2: P = { spine: [0.2, -0.5, 0], head: [-0.14, 0.42, 0], shR: [-1.62, 0, 0.1], elR: [-0.05], shL: [0.4, 0, 0.3], elL: [-0.5], hipL: [-0.5, 0, 0.06], kneeL: [0.6], hipR: [0.35], kneeR: [0.2] }; rate = 30; cr = -0.06; break;
      case 3: P = Object.assign({ spine: [-0.02, 0.28, 0], head: [0.06, -0.14, 0.05], shL: [-1.5, 0, 0.12], elL: [-0.08], handL: [-0.1, 0, 0], shR: [0.08, 0, -0.12], elR: [-0.2] }, legs); break;
      case 4: P = { spine: [0.12, 0.34, 0], head: [0.04, -0.22, 0], shL: [-1.36, 0, 0.1], elL: [-0.16], handL: [-1.2, 0, 0], shR: [0.12, 0, -0.16], elR: [-0.24], hipL: [-0.36, 0, 0.05], kneeL: [0.42], hipR: [0.2], kneeR: [0.12] }; rate = 18; break;
      case 5: { const k = Math.sin(t * 1.7) * 0.05; P = Object.assign({ spine: [-0.18 + k * 0.4, 0, 0], head: [-0.26, 0, 0], shL: [-0.35, 0, 1.32 + k], elL: [-0.28], handL: [-0.3, 0, 0], shR: [-0.35, 0, -1.32 - k], elR: [-0.28], handR: [0, 0, 0] }, legs); cr = 1.35; rate = 9; break; }
      case 7: P = Object.assign({ spine: [-0.14, -0.14, 0], head: [-0.36, 0.1, 0], shR: [-2.9, 0, -0.1], elR: [-0.08], shL: [0.1, 0, 0.2], elL: [-0.5] }, legs); cr = -0.12; rate = 11; break;
      case 8: P = { spine: [0.05, 0, 0.015], head: [0.2, 0, 0.04], shL: [0.06, 0, 0.07], elL: [-0.1], shR: [0.02, 0, -0.08], elR: [-0.14], hipL: [0, 0, 0.03], hipR: [0, 0, -0.03] }; break;
      default: P = Object.assign({ spine: [0.01, 0.07, 0], head: [0.05 + Math.sin(t * 0.6) * 0.02, -0.07 + Math.sin(t * 0.37) * 0.08, 0], shR: [-0.3, 0, -0.34], elR: [-0.32 + br], handR: [0, 0, 0], shL: [0.04, 0, 0.12], elL: [-0.26 - br] }, legs);
    }
    Pose3.apply(m, P, dt, rate, act !== 8, t); const J = m.hum.j;
    this.after(m, dt, t, cr); void hook;
  },
  /* cane, coat and scarf follow the body, whatever is moving it */
  after(m, dt, t, cr) {
    const J = m.hum.j, flat = cr == null, want = flat ? -(J.shR.rotation.x + J.elR.rotation.x + J.spine.rotation.x + J.handR.rotation.x) + 0.04 : cr; m._cr = m._cr == null ? want : damp(m._cr, want, flat ? 14 : 24, dt); m.cane.rotation.set(m._cr, 0, flat ? -J.shR.rotation.z * 0.9 : 0);
    for (const q of m.skirts) { const h = J[q.s > 0 ? 'hipL' : 'hipR'].rotation, k = h.x * 0.5; q.x = damp(q.x || 0, k, 14, dt); q.g.rotation.set(q.x, 0, q.s * (0.02 + Math.abs(q.x) * 0.1) + Math.sin(t * 1.1 + q.s) * 0.006); }
    m.tail.rotation.set(-J.spine.rotation.x * 0.7 + Math.sin(t * 1.5) * 0.03, 0, Math.sin(t * 0.9) * 0.025);
  }
};

/* ======================= sounds ======================= */
const WOS = {
  g(p) { return p ? Sfx.distGain(p) : 1; },
  bell(p, n = 1) { const k = this.g(p); if (k < 0.04) return; for (const [f, a] of [[196, 0.1], [293, 0.05], [587, 0.025]]) Sfx.tone({ freq: f * (1 + n * 0.04), to: f * 0.985, type: 'sine', gain: a * k, dur: 1.5 }); },
  step(p) { const k = this.g(p); if (k < 0.06) return; Sfx.noise({ type: 'lowpass', freq: 420, gain: 0.12 * k, dur: 0.06 }); },
  tap(p) { const k = this.g(p); if (k < 0.06) return; Sfx.tone({ freq: 1150, to: 900, type: 'triangle', gain: 0.05 * k, dur: 0.05 }); },
  drop(p) { const k = this.g(p); Sfx.noise({ type: 'highpass', freq: 5200, gain: 0.14 * k, dur: 0.05 }); Sfx.tone({ freq: 2300, to: 700, type: 'sine', gain: 0.05 * k, dur: 0.07 }); },
  clang(p) { const k = this.g(p); for (const f of [410, 655, 1030]) Sfx.tone({ freq: f, to: f * 0.97, type: 'square', gain: 0.028 * k, dur: 0.5 }); Sfx.noise({ type: 'bandpass', freq: 1600, q: 1, gain: 0.4 * k, dur: 0.14 }); },
  thud(p, b = 1) { const k = this.g(p); Sfx.noise({ type: 'lowpass', freq: 260, sweep: 60, gain: 0.8 * k * b, dur: 0.35 }); Sfx.tone({ freq: 74, to: 32, type: 'sine', gain: 0.4 * k * b, dur: 0.4 }); },
  skid(p) { const k = this.g(p); Sfx.noise({ type: 'bandpass', freq: 1900, sweep: 1300, q: 5, gain: 0.3 * k, dur: 0.7 }); Sfx.tone({ freq: 880, to: 700, type: 'sawtooth', gain: 0.03 * k, dur: 0.6 }); },
  whistle(p) { const k = this.g(p); Sfx.tone({ freq: 1500, to: 420, type: 'sine', gain: 0.05 * k, dur: 0.6 }); },
  ripple(p) { const k = this.g(p); Sfx.tone({ freq: 340, to: 150, type: 'sine', gain: 0.08 * k, dur: 0.3 }); Sfx.noise({ type: 'bandpass', freq: 600, sweep: 220, q: 2, gain: 0.15 * k, dur: 0.3 }); },
  flow(p) { const k = this.g(p); for (const [f, d] of [[98, 0], [147, 0.18], [196, 0.36], [233, 0.54]]) { Sfx.tone({ freq: f, to: f * 0.99, type: 'sine', gain: 0.13 * k, dur: 2.6, delay: d }); Sfx.tone({ freq: f * 2.01, to: f * 1.98, type: 'triangle', gain: 0.03 * k, dur: 1.8, delay: d }); } Sfx.noise({ type: 'lowpass', freq: 160, sweep: 420, gain: 0.35 * k, dur: 2.2 }); }
};

/* ======================= ordinary things ======================= */
const WOT = {
  K: ['drop', 'cig', 'bulb', 'pot', 'umb', 'sign', 'ac', 'bed', 'car', 'beam', 'door'],
  /* how each one arrives, how long it takes, what it does */
  D: {
    drop: { how: 'fly', T: 0.34, d: 10, h: 5, say: 'RAIN' }, cig: { how: 'fly', T: 0.42, d: 8, h: 1.2, say: 'A CIGARETTE' }, bulb: { how: 'fall', T: 0.5, d: 15, up: 1.45, say: 'A LIGHT BULB' }, pot: { how: 'fall', T: 0.6, d: 20, up: 1.4, say: 'A FLOWER POT' },
    umb: { how: 'fly', T: 0.5, d: 26, h: 1.6, say: 'AN UMBRELLA' }, sign: { how: 'fly', T: 0.55, d: 32, h: 1.3, say: 'A STREET SIGN' }, ac: { how: 'fall', T: 0.72, d: 38, r: 1.2, up: 0.7, say: 'AN AIR CONDITIONER' }, bed: { how: 'roll', T: 0.75, d: 36, r: 1.2, say: 'A STRETCHER' },
    car: { how: 'roll', T: 0.95, d: 58, r: 1.9, say: 'A CAR' }, beam: { how: 'fall', T: 1.0, d: 130, r: 2.6, big: 1, say: 'A CRANE\'S LOAD' }, door: { how: 'fall', T: 0.95, d: 130, r: 2.2, big: 1, say: 'A PLANE DOOR' }
  },
  _g: new Map(), _sh: null, L: [],
  geo(k) {
    if (this._g.has(k)) return this._g.get(k); const C = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), S = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), L = [], H = Math.PI / 2;
    // things that fly point at +z; things that fall or roll stand on y = 0
    if (k === 'drop') for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.16 + (i % 3) * 0.09 : 0; L.push([S(0.014, 8, 6), '#a8d4f4', [Math.cos(a) * r, Math.sin(a) * r, -(i % 4) * 0.24, 0, 0, 0, 1, 1, 13]]); }
    else if (k === 'cig') L.push([C(0.011, 0.011, 0.085, 10), '#f4f0e6', [0, 0, 0, H, 0, 0]], [C(0.0115, 0.0115, 0.03, 10), '#c98a4a', [0, 0, -0.055, H, 0, 0]], [S(0.013, 8, 6), '#ff6a2a', [0, 0, 0.046]]);
    else if (k === 'bulb') L.push([S(0.09, 18, 14), '#fff3c8', [0, 0.1, 0]], [C(0.05, 0.034, 0.07), '#fff3c8', [0, 0.2, 0]], [C(0.034, 0.034, 0.06), '#c8a24a', [0, 0.255, 0]], [C(0.014, 0.014, 0.02), '#2a2a2e', [0, 0.295, 0]]);
    else if (k === 'pot') { L.push([C(0.17, 0.115, 0.24, 18), '#b5603a', [0, 0.12, 0]], [C(0.19, 0.19, 0.05, 18), '#c46e45', [0, 0.25, 0]], [C(0.165, 0.165, 0.02, 18), '#3a261a', [0, 0.272, 0]]); for (let i = 0; i < 9; i++) { const a = i * 0.7, t = 0.5 + (i % 3) * 0.2; L.push([S(0.05, 8, 6), i % 2 ? '#3f8f45' : '#2f7538', [Math.cos(a) * 0.12, 0.42 + (i % 4) * 0.05, Math.sin(a) * 0.12, 0, 0, t * 0.6, 0.5, 2.6, 0.9]]); } L.push([S(0.06, 10, 8), '#e85a86', [0.02, 0.66, 0]]); }
    else if (k === 'umb') { L.push([C(0.062, 0.016, 0.66, 12), '#1f3552', [0, 0, 0.05, H, 0, 0]], [new THREE.ConeGeometry(0.014, 0.16, 8), '#c9ced6', [0, 0, 0.46, H, 0, 0]], [C(0.011, 0.011, 0.34, 8), '#8a5a30', [0, 0, -0.42, H, 0, 0]], [new THREE.TorusGeometry(0.05, 0.013, 8, 14, Math.PI), '#8a5a30', [0.05, 0, -0.59, H, 0, Math.PI]], [C(0.066, 0.066, 0.03, 12), '#e9b149', [0, 0, 0.2, H, 0, 0]]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; L.push([B(0.02, 0.02, 0.6), '#2c4a70', [Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0.06]]); } }
    else if (k === 'sign') { const o = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; o.push(new THREE.Vector2(Math.cos(a) * 0.42, Math.sin(a) * 0.42)); } const q = new THREE.ExtrudeGeometry(new THREE.Shape(o), { depth: 0.02, bevelEnabled: false }), q2 = new THREE.ExtrudeGeometry(new THREE.Shape(o.map(v => v.clone().multiplyScalar(0.88))), { depth: 0.03, bevelEnabled: false }); L.push([q, '#f2efe8', [0, 0, 0]], [q2, '#b3202a', [0, 0, -0.005]], [B(0.5, 0.11, 0.04), '#f2efe8', [0, 0, 0.01]], [C(0.03, 0.03, 1.3, 10), '#9aa0a8', [0, -0.95, -0.02]]); }
    else if (k === 'ac') { L.push([B(0.86, 0.52, 0.6), '#d9d6cb', [0, 0.26, 0]], [B(0.7, 0.4, 0.02), '#8f9298', [0, 0.26, 0.305]]); for (let i = 0; i < 9; i++) L.push([B(0.68, 0.014, 0.03), '#5c6068', [0, 0.09 + i * 0.042, 0.315]]); L.push([C(0.17, 0.17, 0.03, 20), '#3d4046', [0.14, 0.26, 0.32, H, 0, 0]], [B(0.9, 0.05, 0.64), '#b9b5a8', [0, 0.53, 0]]); }
    else if (k === 'bed') { const m = '#b9c0c9'; L.push([B(0.72, 0.1, 1.95), '#f3f5f7', [0, 0.8, 0]], [B(0.6, 0.1, 0.36), '#ffffff', [0, 0.89, -0.74]], [B(0.73, 0.04, 1.2), '#7fb8c9', [0, 0.86, 0.3]], [B(0.78, 0.04, 2.0), m, [0, 0.73, 0]]); for (const x of [-0.34, 0.34]) { L.push([B(0.03, 0.03, 1.7), m, [x, 0.98, 0]], [B(0.04, 0.04, 1.6), m, [x * 0.9, 0.3, 0]]); for (const z of [-0.8, 0.8]) L.push([C(0.018, 0.018, 0.6, 8), m, [x, 0.46, z]], [C(0.09, 0.09, 0.05, 14), '#2a2c31', [x, 0.09, z, 0, 0, H]], [C(0.014, 0.014, 0.26, 8), m, [x, 0.86, z]]); } L.push([C(0.014, 0.014, 1.1, 8), m, [0.36, 1.3, -0.9]], [B(0.14, 0.2, 0.05), '#d7f0ea', [0.36, 1.72, -0.9]]); }
    else if (k === 'beam') { const c = '#b4472c', d = '#8a3320'; for (const [x, y] of [[-0.32, 0], [0.02, 0], [0.34, 0.02], [-0.14, 0.34], [0.2, 0.34]]) L.push([B(0.3, 0.035, 4.6), c, [x, y + 0.02, 0]], [B(0.3, 0.035, 4.6), c, [x, y + 0.3, 0]], [B(0.035, 0.28, 4.6), d, [x, y + 0.16, 0]]); for (const z of [-1.1, 1.1]) { L.push([B(1.06, 0.05, 0.07), '#2d2f35', [0.02, 0.68, z]], [B(0.04, 0.68, 0.07), '#2d2f35', [-0.5, 0.33, z]], [B(0.04, 0.68, 0.07), '#2d2f35', [0.54, 0.33, z]]); L.push([C(0.018, 0.018, 1.7, 6), '#3a3c42', [0.02, 1.35, z * 0.5, -Math.sign(z) * 0.7, 0, 0]]); } L.push([S(0.16, 12, 10), '#e0b52e', [0.02, 2.0, 0]], [new THREE.TorusGeometry(0.12, 0.035, 8, 16, 4.4), '#4a4d55', [0.02, 2.3, 0]], [C(0.02, 0.02, 9, 6), '#3a3c42', [0.02, 6.6, 0]]); }
    else { const s = new THREE.Shape(), w = 0.62, h = 1.02, r = 0.34; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); const q = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 8 }); L.push([q, '#e8ebf0', [0, 0.2, 0, -H, 0, 0, 1.2]], [B(0.42, 0.05, 0.5), '#1c2c44', [0, 0.42, -0.5]], [B(0.5, 0.04, 0.58), '#c3c9d2', [0, 0.405, -0.5]], [B(0.3, 0.07, 0.09), '#c0392b', [0.34, 0.42, 0.25]], [B(1.4, 0.03, 0.14), '#2f6ab8', [0, 0.405, 0.02]]); for (let i = 0; i < 5; i++) L.push([B(0.1, 0.1, 0.16), '#8d939d', [(i % 2 ? 1 : -1) * 0.76, 0.26, -0.9 + i * 0.45]]); }
    const g = XG.merge(L); this._g.set(k, g); return g;
  },
  mat() { return this._m || (this._m = XG.mat({ roughness: 0.5, metalness: 0.12, side: THREE.DoubleSide })); },
  shade() {
    if (!this._sh) this._sh = Tex.make(96, 96, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(0,0,0,.75)'); q.addColorStop(0.6, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.clearRect(0, 0, w, w); g.fillStyle = q; g.fillRect(0, 0, w, w); }, { repeat: false });
    const m = new THREE.Mesh(this._pl || (this._pl = new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: this._sh, transparent: true, depthWrite: false, opacity: 0.7, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; return m;
  },
  /* a clear way in: the side something could come from, and how far away it can start */
  lane(p, want, seed = Math.random()) {
    let best = V3(0, 0, 1), bl = -1; const o = V3(p.x, p.y + 0.9, p.z); for (let i = 0; i < 10; i++) { const a = (i / 10 + seed) * TAU, d = V3(Math.sin(a), 0, Math.cos(a)), l = Math.min(want, G3.wall(o, d, want + 0.5) - 0.4); if (l > bl + 0.2) { bl = l; best = d; } if (l >= want - 0.1) break; } return { d: best, l: Math.max(0.6, bl) };
  },
  sky(p, want) { return clamp(G3.wall(V3(p.x, p.y + 1.9, p.z), V3(0, 1, 0), want) + 1.6, 2.1, want + 1.9); },
  /* send one. at(): where they are now (feet), or null · hit(p, dir): what happens when it gets there */
  go(k, at, o = {}) {
    const D = this.D[k], p = at(); if (!D || !p) return null; const g = new THREE.Group(); let own = null;
    if (k === 'car') { const C = buildCar(pick(['compact', 'compact', 'van', 'suv']), pick(['#b23a2f', '#2f5a8f', '#d9d6cb', '#2a2c31', '#d3a53a', '#3f7a5a'])); if (C.dummy) C.dummy.visible = false; g.add(C.root); own = C.own; g.userData.w = C.wheels; } else { const m = mesh(this.geo(k), this.mat(), g); m.castShadow = true; m.scale.setScalar({ drop: 1.3, cig: 2.2, bulb: 1.6, pot: 1.25, umb: 1.35, sign: 1.1 }[k] || 1); }
    const Q = { k, D, g, T: D.T, t: 0, at, p: p.clone(), hit: o.hit, own, spin: rand(0.4, 1) * (Math.random() < 0.5 ? -1 : 1), done: false, out: 0.9 };
    if (D.how === 'fall') { Q.h = o.h || this.sky(p, D.big ? 15 : 9); Q.sh = this.shade(); R.scene.add(Q.sh); Q.a = o.a != null ? o.a : rand(0, TAU); if (D.big || k === 'ac') WOS.whistle(p); }
    else { const L = o.f ? { d: o.f.clone().setY(0).normalize(), l: o.l || 8 } : this.lane(p, D.how === 'roll' ? (k === 'car' ? 15 : 10) : 8); Q.d = L.d; Q.l = L.l; if (k === 'car') WOS.skid(p); else if (k === 'bed') Sfx.noise({ type: 'bandpass', freq: 900, q: 3, gain: 0.2 * Sfx.distGain(p), dur: Q.T }); else if (k === 'sign' || k === 'umb') Sfx.whoosh(); }
    R.scene.add(g); this.L.push(Q); this.put(Q); return Q;
  },
  put(Q) {
    const { D, g, p } = Q, u = clamp(Q.t / Q.T, 0, 1), v = Math.max(0, Q.t - Q.T), gy = p.y;
    if (D.how === 'fall') {
      const r = (D.r || 0.5) * 2.1; g.position.set(p.x, u < 1 ? gy + (1 - u * u) * Math.max(0.1, Q.h - (D.up || 0)) + (D.up || 0) : gy + 0.02, p.z); g.rotation.set(0, Q.a, Q.spin * (D.big ? 0.12 * (1 - u) : u * 1.2 * (u < 1 ? 1 : 0)));
      if (Q.sh) { Q.sh.position.set(p.x, gy + 0.025, p.z); if (Q.k === 'beam') { Q.sh.scale.set(r * 0.6, r * 1.5, 1); Q.sh.rotation.z = Q.a; } else Q.sh.scale.setScalar(r * (0.5 + 0.5 * u)); Q.sh.material.opacity = 0.2 + 0.6 * u; }
    } else if (D.how === 'fly') {
      const L = Q.l * (1 - u) - v * Q.l / Q.T * 0.5, rain = Q.k === 'drop', y = lerp(gy + (rain ? 6.5 : 1.25 + D.h), gy + 1.22, rain ? u : u * u); g.position.set(p.x + Q.d.x * L, y - v * 2, p.z + Q.d.z * L);
      if (Q.k === 'sign') g.rotation.set(1.2, Math.atan2(Q.d.x, Q.d.z), Q.t * 15, 'YXZ'); else { if (!Q.done) g.lookAt(p.x, gy + (Q.k === 'cig' ? y - gy - 0.1 : 1.2), p.z); if (Q.k === 'cig') g.rotateX(Q.t * 26); else if (Q.k === 'umb') g.rotateZ(Q.t * 9); }
    } else {
      const L = Q.l * (1 - u) - (1 - Math.exp(-v * 1.6)) * (Q.k === 'car' ? 4.5 : 3), car = Q.k === 'car'; g.position.set(p.x + Q.d.x * L, gy, p.z + Q.d.z * L); g.rotation.y = Math.atan2(-Q.d.x, -Q.d.z) + (car ? Math.sin(Math.min(1.5, u * 1.1 + v * 0.5)) * 1.15 * Q.spin : Q.spin * (u * 0.4 + (1 - Math.exp(-v * 2)) * 0.9)); if (g.userData.w) for (const w of g.userData.w) if (w && w.rotation) w.rotation.x = -L * 3;
    }
  },
  update(dt) {
    for (let i = this.L.length - 1; i >= 0; i--) {
      const Q = this.L[i]; Q.t += dt; if (!Q.done) { const n = Q.at(); if (n && Q.t < Q.T - 0.1) { if (n.distanceTo(Q.p) < 6) Q.p.lerp(n, 1 - Math.exp(-22 * dt)); } if (!n) Q.lost = true; }
      this.put(Q);
      if (!Q.done && Q.t >= Q.T) {
        Q.done = true; this.put(Q); this.boom(Q); if (Q.hit && !Q.lost) try { Q.hit(Q.p, Q.d ? Q.d.clone().negate() : V3(rand(-1, 1), 0, rand(-1, 1)).normalize()); } catch (e) { console.warn('wou hit', e); }
        if (Q.sh) { R.scene.remove(Q.sh); Q.sh.material.dispose(); Q.sh = null; } if (Q.k === 'bulb' || Q.k === 'pot' || Q.k === 'drop') { this.end(i); continue; } Q.out = Q.D.big ? 2.2 : Q.k === 'car' ? 1.6 : 0.9;
      }
      if (Q.done) { const v = Q.t - Q.T, k = clamp((Q.out - v) / 0.35, 0, 1); if (k < 1) Q.g.scale.setScalar(Math.max(0.01, k)); if (v > Q.out) this.end(i); }
    }
  },
  end(i) { const Q = this.L[i]; this.L.splice(i, 1); if (Q.g.parent) Q.g.parent.remove(Q.g); if (Q.sh) { R.scene.remove(Q.sh); Q.sh.material.dispose(); } if (Q.own) for (const g of Q.own) try { g.dispose(); } catch (e) { } },
  clear() { while (this.L.length) this.end(this.L.length - 1); },
  boom(Q) {
    const c = V3(Q.p.x, Q.p.y + 1.1, Q.p.z), k = Q.k, dir = Q.d ? Q.d.clone().negate() : null;
    if (k === 'drop') { WOS.drop(c); for (let i = 0; i < 3; i++) FX.particles(c.clone().add(V3(rand(-0.2, 0.2), rand(-0.4, 0.4), rand(-0.2, 0.2))), 3, FX.geo.drop, FX.mat('#a8d4f4'), 2, 0.3); FX.tracer(c.clone().addScaledVector(Q.d, 1.6).add(V3(0, 1.4, 0)), c.clone().addScaledVector(Q.d, -1.6).add(V3(0, -1.1, 0)), '#bfe2ff'); }
    else if (k === 'cig') { FX.particles(c, 7, FX.geo.spark, FX.mat('#ff8a3a', true), 2.4, 0.35, 4, dir); Sfx.flesh(c); }
    else if (k === 'bulb') { FX.shards(V3(c.x, Q.p.y + 1.6, c.z), 14); Sfx.glass(c); }
    else if (k === 'pot') { const p = V3(c.x, Q.p.y + 1.5, c.z); FX.particles(p, 10, FX.geo.chunk, FX.mat('#b5603a'), 3, 0.6); FX.particles(p, 6, FX.geo.chunk, FX.mat('#3a261a'), 2.5, 0.6); FX.particles(p, 5, FX.geo.chunk, FX.mat('#3f8f45'), 2.2, 0.7); WOS.thud(c, 0.4); Sfx.glass(c); }
    else if (k === 'umb' || k === 'sign') { if (k === 'sign') WOS.clang(c); else Sfx.punch(c); Sfx.flesh(c); }
    else if (k === 'ac') { WOS.clang(c); WOS.thud(c); FX.puff(Q.p.clone().add(V3(0, 0.3, 0)), '#a8a49a', 1.8, 0.8); FX.particles(c, 12, FX.geo.chunk, FX.mat('#c9c5b8'), 4, 0.6); }
    else if (k === 'bed') { WOS.clang(c); Sfx.punch(c); }
    else if (k === 'car') { WOS.thud(c); WOS.clang(c); FX.shards(c, 10); FX.particles(c, 10, FX.geo.spark, FX.mat('#ffcf6b', true), 6, 0.5, 6); }
    else { WOS.thud(c, 1.4); WOS.clang(c); for (let i = 0; i < 7; i++) FX.puff(Q.p.clone().add(V3(rand(-1.6, 1.6), rand(0.1, 0.8), rand(-1.6, 1.6))), '#9a948a', 2.6, 1.5); FX.particles(c, 20, FX.geo.chunk, FX.mat('#8d877e'), 6, 0.8); FX.ring(Q.p.clone(), '#e9b149', 4, 0.6); if (Game.mode === OpenWorld && OpenWorld.shake) { const d = c.distanceTo(Player.pos); if (d < 24) OpenWorld.shake(0.5 * (1 - d / 24)); } }
  }
};

/* ======================= marks, the victim's bar, the dim sky ======================= */
const WOUI = {
  tx: [], S: new Map(), el: null, me: { n: 0, r: 0, t: 0 },
  tex(n) {
    if (this.tx[n]) return this.tx[n];
    return (this.tx[n] = Tex.make(128, 128, (g, w) => {
      const c = w / 2; g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(20,6,10,.78)'; g.beginPath(); g.arc(c, c, 40, 0, TAU); g.fill();
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2; g.save(); g.translate(c, c); g.rotate(a); g.fillStyle = i < n ? (n >= 7 ? '#ff5a4a' : n >= 4 ? '#ff9a3a' : '#ffd36b') : 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(42, -9); g.lineTo(60, 0); g.lineTo(42, 9); g.closePath(); g.fill(); g.restore(); }
      g.strokeStyle = n >= 7 ? '#ff5a4a' : '#e9b149'; g.lineWidth = 4; g.beginPath(); g.arc(c, c, 37, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.font = "40px 'Dela Gothic One', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), c, c + 3);
    }, { repeat: false }));
  },
  mark(x, n, dt) {
    let s = this.S.get(x); if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = 32; s.userData.zg = true; s.userData.k = 1.6; this.S.set(x, s); } if (s.parent !== R.scene) R.scene.add(s);
    if (s.userData.n !== n) { s.userData.n = n; s.material.map = this.tex(n); s.material.needsUpdate = true; s.userData.k = 1.5; } s.userData.k = damp(s.userData.k, 1, 9, dt);
    const p = G3.head(x), d = p.distanceTo(R.camera.position); s.position.set(p.x, p.y + 0.5, p.z); s.scale.setScalar((0.36 + d * 0.016) * s.userData.k); s.material.opacity = clamp(1.5 - d / 45, 0, 1); s.userData.at = performance.now();
  },
  sweep() { const n = performance.now(); for (const [x, s] of this.S) if (n - s.userData.at > 90) { if (s.parent) s.parent.remove(s); s.material.dispose(); this.S.delete(x); } },
  css() { if ($('#wouCss')) return; document.head.append(h('style', { id: 'wouCss' }, `
#wouBar{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:12;pointer-events:none;text-align:center;opacity:0;transition:opacity .35s;min-width:280px}
#wouBar.on{opacity:1}
#wouBar b{display:block;font:400 19px 'Dela Gothic One',Nunito,sans-serif;letter-spacing:.07em;color:#ffd36b;text-shadow:0 2px 0 #2a0a10,0 0 12px #000}
#wouBar .p{display:flex;gap:4px;justify-content:center;margin:6px 0 5px}
#wouBar .p i{width:20px;height:8px;border-radius:2px;background:#0009;border:1px solid #ffffff30;transform:skewX(-18deg)}
#wouBar .p i.o{background:#e9b149;border-color:#ffe6a8}#wouBar.hi .p i.o{background:#e8473c;border-color:#ffb0a0}
#wouBar span{font:800 13px Nunito,Arial,sans-serif;color:#fff;text-shadow:0 1px 3px #000}
#wouVig{position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;transition:opacity .9s;background:radial-gradient(ellipse at 50% 45%,rgba(40,8,14,0) 44%,rgba(58,12,20,.5) 82%,rgba(28,4,12,.82) 100%)}`)); },
  bar(dt) {
    const M = this.me; if (M.t > 0) M.t -= dt; const on = M.t > 0 && M.n > 0; if (!on && !this.el) return; this.css();
    if (!this.el) { const p = h('div', { class: 'p' }); for (let i = 0; i < 10; i++) p.append(h('i')); this.el = h('div', { id: 'wouBar' }, h('b', {}, 'CALAMITY'), p, h('span')); document.body.append(this.el); }
    const E = this.el; E.classList.toggle('on', on); if (!on) return; if (E._n !== M.n) { E._n = M.n; [...E.children[1].children].forEach((q, i) => q.classList.toggle('o', i < M.n)); E.classList.toggle('hi', M.n >= 7); } const s = M.r ? 'It comes for whoever goes after them. Stand still. Look away.' : 'It is draining. Keep still.'; if (E._s !== s) { E._s = s; E.children[2].textContent = s; }
  },
  vig(v) { if (!this.vg) { if (!v) return; this.css(); this.vg = h('div', { id: 'wouVig' }); document.body.append(this.vg); } if (this._v !== v) { this._v = v; this.vg.style.opacity = v; } },
  clear() { for (const s of this.S.values()) { if (s.parent) s.parent.remove(s); s.material.dispose(); } this.S.clear(); this.me.n = 0; this.me.t = 0; if (this.el) this.el.classList.remove('on'); this.vig(0); }
};

/* ======================= the flow of calamity ======================= */
const WOC = {
  M: new Map(), late: [], tk: 0, flow: 0, n: 0,
  TIER: [null, ['drop', 'cig'], ['drop', 'cig', 'bulb'], ['bulb', 'pot', 'drop'], ['bulb', 'pot', 'umb'], ['umb', 'sign', 'pot'], ['umb', 'sign', 'ac'], ['bed', 'sign', 'ac'], ['bed', 'car', 'ac'], ['car', 'bed', 'car'], ['beam', 'door']],
  up() { return StandCtl.id === 'wou' && StandCtl.summoned && Player.hp > 0 && !Player.downed && !Player.out; },
  /* where the Stand itself is, and which way it faces */
  stand() {
    if (typeof Pilot !== 'undefined' && Pilot.on) return { p: Pilot.S.pos, f: Pilot.face(Pilot.S.yaw), out: true };
    if (WOA.on) return { p: WOA.pos, f: V3(Math.sin(WOA.yaw), 0, Math.cos(WOA.yaw)), out: true };
    const m = StandCtl.model; return m ? { p: m.root.position, f: V3(Math.sin(m.root.rotation.y), 0, Math.cos(m.root.rotation.y)), out: false } : null;
  },
  body() { return typeof Pilot !== 'undefined' && Pilot.on && Pilot.ctx ? Pilot.B.pos : Player.pos; },
  get(x) { let q = this.M.get(x); if (!q) { q = { n: 0, k: 0, cd: 1.1, idle: 0, on: 0, p: x.pos.clone(), v: 0, cl: 0, cs: 0, sv: 0 }; this.M.set(x, q); } return q; },
  add(x, n = 1) {
    if (!x || x.dead || !this.up()) return; const q = this.get(x), a = q.n; q.n = Math.min(10, q.n + n); q.idle = 0; q.on = Math.max(q.on, 0.6);
    if (q.n > a) { WOS.bell(x.pos, q.n); if (q.n === 10) FX.text(G3.head(x).add(V3(0, 0.75, 0)), 'CALAMITY', '#ff6a55', 0.42, 1.3); } if (a === 0) WOK.tell('first', 'Calamity is on them. The more they come after you, the bigger the thing that hits them.');
  },
  /* are they after us? how many stacks a second */
  rate(x, q) {
    const P = this.body(), me = G3.isP(x), c = x.pos, d = c.distanceTo(P), S = this.stand(); let r = 0; if (!me && (!SXPB.foe(x) || x.alert === false || x.stun > 0.2)) return 0;
    if (me) { const rp = x.rp; if (rp.w === 1 && d < 45) { const y = rp.yaw, cp = Math.cos(rp.pitch || 0), f = V3(-Math.sin(y) * cp, Math.sin(rp.pitch || 0), -Math.cos(y) * cp), v = V3(P.x - c.x, P.y - c.y - 0.2, P.z - c.z).normalize(); if (f.dot(v) > 0.982) r = 0.8; } }
    else if ((x.state === 3 || x.state === 2) && d < 45) r = 0.75;
    if (q.cl > 0.7 && d < 26) r = Math.max(r, 0.6); if (S && S.out && q.cs > 0.7 && c.distanceTo(S.p) < 20) r = Math.max(r, 0.6);
    // its back: the Stand's own, and every vision's
    const see = (p, f) => { const v = V3(p.x - c.x, 0, p.z - c.z), L = v.length(); if (L > 22 || L < 0.4 || Math.abs(p.y - c.y) > 5) return false; v.divideScalar(L); if (f.dot(v) < 0.45) return false; const y = x.yaw; if (Math.sin(y) * v.x + Math.cos(y) * v.z < 0.72) return false; return SXPB.los(V3(c.x, c.y + 1.6, c.z), V3(p.x, p.y + 1.5, p.z)); };
    if (S && see(S.p, S.f)) r = Math.max(r, 1.1); else for (const V of WOV.mine()) if (V.t > 0.4 && see(V.p, V3(Math.sin(V.yaw), 0, Math.cos(V.yaw)))) { r = Math.max(r, 0.95); break; }
    if (this.flow > 0 && d < 34) r = Math.max(r * 2.2, 0.55); if (r && WOK.face === 0 && typeof Pilot !== 'undefined' && Pilot.on) r *= 1.6; return r;
  },
  /* standing still, looking elsewhere: it has no hold on them */
  still(x, q) { return q.v < 0.45 && q.sv <= 0.15 && this.flow <= 0; },
  update(dt) {
    if (!this.up()) { if (this.M.size || this.late.length) this.clear(); return; }
    if (this.flow > 0 && (this.flow -= dt) <= 0) { this.flow = 0; WOUI.vig(0); }
    if ((this.tk -= dt) <= 0) {
      const s = 0.12 - this.tk; this.tk = 0.12; const P = this.body(), S = this.stand();
      for (const x of G3.all()) {
        const d = x.pos.distanceTo(P), ds = S ? x.pos.distanceTo(S.p) : 1e9; if (d > 46 && ds > 24 && !this.M.has(x)) continue; const q = this.get(x), v = V3().subVectors(x.pos, q.p);
        if (v.length() < 8) { q.v = lerp(q.v, Math.hypot(v.x, v.z) / s, 0.4); const t = V3(P.x - x.pos.x, 0, P.z - x.pos.z).normalize(); q.cl = lerp(q.cl, (v.x * t.x + v.z * t.z) / s, 0.35); if (S) { const u = V3(S.p.x - x.pos.x, 0, S.p.z - x.pos.z).normalize(); q.cs = lerp(q.cs, (v.x * u.x + v.z * u.z) / s, 0.35); } } q.p.copy(x.pos);
        const r = q.sv = this.rate(x, q); if (r > 0) { q.on = 0.7; q.idle = 0; q.k += r * s; if (q.k >= 1) { q.k = 0; this.add(x, 1); } } else q.k = Math.max(0, q.k - s * 0.4);
      }
    }
    let n = 0; for (const [x, q] of this.M) {
      const pl = G3.isP(x), gone = x.dead || !x.pos || (pl ? !HNet.remotes().has(x.peer) : !Enemies.list.includes(x)); if (gone) { this.M.delete(x); continue; }
      if (q.on > 0) q.on -= dt; else { q.idle += dt; if (q.idle > 1.6 && q.n > 0) { q.idle -= 1.3; q.n--; } if (q.n === 0 && q.idle > 2) { this.M.delete(x); continue; } }
      if (q.n > 0) { n++; WOUI.mark(x, q.n, dt); if (q.on > 0 && (q.cd -= dt) <= 0) { q.cd = lerp(4.0, 1.7, q.n / 10) * (this.flow > 0 ? 0.55 : 1) * rand(0.85, 1.15); this.strike(x, q); } else if (q.on <= 0) q.cd = Math.max(q.cd, 0.7); }
      if (pl) { const sig = q.n + '|' + (q.on > 0 ? 1 : 0); if ((q.ms = (q.ms || 0) - dt) <= 0 && (sig !== q.sig || q.n > 0)) { q.ms = sig !== q.sig ? 0.15 : 1; q.sig = sig; HNet.emit({ k: 'wos', to: x.peer, n: q.n, r: q.on > 0 ? 1 : 0 }); } }
    } this.n = n;
    for (let i = this.late.length - 1; i >= 0; i--) { const L = this.late[i]; if ((L.t -= dt) > 0) continue; this.late.splice(i, 1); this.wound(L); }
  },
  /* something ordinary goes for them */
  strike(x, q, tier) {
    const t = clamp(tier || q.n, 1, 10), k = pick(this.TIER[t]), me = G3.isP(x), at = () => (x.dead || !x.pos ? null : V3(x.pos.x, x.pos.y, x.pos.z)), D = WOT.D[k], a = rand(0, TAU); let f = null, l = 0; if (!at()) return;
    if (D.how !== 'fall') { const L = WOT.lane(x.pos, D.how === 'roll' ? (k === 'car' ? 15 : 10) : 8); if (D.how === 'roll' && L.l < 4.5) return this.strike(x, q, 6); f = L.d; l = L.l; }
    const up = D.how === 'fall' ? WOT.sky(x.pos, D.big ? 15 : 9) : 0; WOT.go(k, at, { f, l, a, h: up || undefined, hit: (p, dir) => this.land(x, q, k, p, dir) });
    const m = { k: 'woc', q: WOT.K.indexOf(k), p: HNet.a(x.pos), l: +l.toFixed(1), u: +up.toFixed(1), a: +a.toFixed(2) }; if (me) m.h = x.peer; else m.e = x.id; if (f) m.f = [+f.x.toFixed(2), +f.z.toFixed(2)]; HNet.emit(m);
    if (q.n >= 10) q.n = 4;
  },
  land(x, q, k, p, dir) {
    const D = WOT.D[k]; if (!x.dead && this.still(x, q) && D.how !== 'fly') { FX.text(G3.head(x).add(V3(0, 0.5, 0)), 'A NEAR MISS', '#d8e4ff', 0.26, 1); return; }
    const L = [x]; if (D.r) for (const y of G3.near(p, D.r)) if (y !== x && (G3.isP(y) || SXPB.foe(y))) L.push(y);
    for (const y of L) { if (y.dead) continue; FX.blood(G3.chest(y), dir.clone()); G3.hurt(y, D.d * (y === x ? 1 : 0.6), { stun: D.big ? 1.6 : D.d > 20 ? 0.8 : 0.35, dir: dir.clone(), force: D.big ? 7 : D.d > 25 ? 5 : 2, push: D.how === 'roll' ? XG.push(y, dir, 7) : undefined }); }
    FX.text(G3.head(x).add(V3(0, 0.62, 0)), D.say, '#ffd36b', 0.26, 1.1); Sfx.flesh(p);
    // the bigger the thing, the more it comes back
    if (D.d >= 18) { if (!x.dead) this.late.push({ x, d: D.d * 0.45, t: rand(1.7, 2.5) }); else { const y = this.by(x); if (y) this.late.push({ x: y, d: D.d * 0.45, t: 0.9 }); } }
  },
  by(x) { let b = null, bd = 2.6; for (const y of G3.all()) { if (y === x || (!G3.isP(y) && !SXPB.foe(y))) continue; const d = y.pos.distanceTo(x.pos); if (d < bd) { bd = d; b = y; } } return b; },
  /* the wound that comes late, and goes to whoever is next to them */
  wound(L) {
    let x = L.x; const y = x.pos && this.by(x), say = (z, s) => FX.text(G3.head(z).add(V3(0, 0.6, 0)), s, '#ff9a8a', 0.26, 1.1); if (y) { FX.tracer(G3.chest(x), G3.chest(y), '#ff8a7a'); this.add(y, 1); x = y; say(x, 'IT PASSED ON'); } else if (x.dead) return; else say(x, 'IT COMES BACK');
    const c = G3.chest(x); G3.hurt(x, L.d, { stun: 0.5 }); FX.blood(c, V3(0, 1, 0)); FX.blood(c, V3(rand(-1, 1), 0.2, rand(-1, 1)).normalize()); Sfx.flesh(c);
  },
  clear() { this.M.clear(); this.late.length = 0; this.flow = 0; this.n = 0; WOUI.vig(0); }
};

/* ======================= visions, charged things, hard rain ======================= */
const WOV = {
  V: [], C: [], rain: null, pool: new Map(), R: 10,
  mine() { return this.V; },
  ground(x, y, z) { return Math.max(ZG.groundAt(x, y, z), Phys.base(x, z)); },
  /* ---- a vision: the same man, somewhere else, with his back to you ---- */
  body(skin) { const k = skin || '', L = this.pool.get(k) || []; this.pool.set(k, L); const m = L.pop() || WOM.model('wou', skin || null); m._skin = k; WOM.face(m, 0); m.root.visible = true; R.scene.add(m.root); return m; },
  free(m) { if (!m) return; if (m.root.parent) m.root.parent.remove(m.root); const L = this.pool.get(m._skin || ''); if (L && L.length < 4) L.push(m); },
  mk(p, yaw, skin) { const v = { p: p.clone(), yaw, t: 0, life: 14, m: this.body(skin) }; v.m.root.position.copy(p); v.m.root.rotation.set(0, yaw, 0); v.m.root.scale.setScalar(0.01); this.ripple(p, 1); WOS.bell(p, 2); return v; },
  ripple(p, b = 1) { const c = V3(p.x, p.y + 0.05, p.z); FX.ring(c, '#e9b149', 1.3 * b, 0.45); FX.puff(V3(p.x, p.y + 1, p.z), '#5a3a78', 0.8 * b, 0.5); WOS.ripple(p); },
  show(v, dt, left) { v.t += dt; const m = v.m, k = smooth(clamp(v.t / 0.25, 0, 1)) * smooth(clamp(left / 0.3, 0, 1)); m.root.position.copy(v.p); m.root.rotation.set(0, v.yaw, 0); m.root.scale.set(0.2 + 0.8 * k, Math.max(0.01, k), 0.2 + 0.8 * k); WOM.pose(m, 8, v.t + v.p.x, dt); },
  /* turned away from whoever is closest to it */
  away(v) { let b = null, bd = 24; for (const x of G3.all()) { if (!G3.isP(x) && !SXPB.foe(x)) continue; const d = x.pos.distanceTo(v.p); if (d < bd) { bd = d; b = x; } } return b ? Math.atan2(v.p.x - b.pos.x, v.p.z - b.pos.z) : null; },
  add() {
    const eye = R.camera.position.clone(), f = Player.forward(), w = PSweep.world(eye, f, 30), gy = f.y < -0.02 ? (Player.pos.y - eye.y) / f.y : 99, t = Math.min(w ? w.t : 30, gy, 26); const p = eye.clone().addScaledVector(f, Math.max(1.5, t)); if (w && w.t <= t + 0.01 && Math.abs(w.n.y) < 0.5) p.addScaledVector(w.n, 0.45);
    p.y = this.ground(p.x, p.y + 0.4, p.z); if (p.distanceTo(Player.pos) > 34) return null; const v = this.mk(p, Math.atan2(p.x - Player.pos.x, p.z - Player.pos.z), StandCtl.skin); const a = this.away(v); if (a != null) v.yaw = a; v.at = 0; while (this.V.length >= 3) this.pop(0); this.V.push(v); return v;
  },
  pop(i) { const v = this.V[i]; if (!v) return; this.V.splice(i, 1); this.ripple(v.p, 0.8); this.free(v.m); },
  /* ---- a charged thing ---- */
  sunTex() {
    return this._st || (this._st = Tex.make(128, 128, (g, w) => {
      const c = w / 2; g.clearRect(0, 0, w, w); g.translate(c, c); const q = g.createRadialGradient(0, 0, 6, 0, 0, 62); q.addColorStop(0, 'rgba(120,60,170,.75)'); q.addColorStop(1, 'rgba(60,20,90,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fill();
      g.fillStyle = '#e9b149'; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.beginPath(); g.moveTo(-8, -26); g.lineTo(0, -50); g.lineTo(8, -26); g.closePath(); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, 29, 0, TAU); g.fill(); g.fillStyle = '#7a1c24'; g.beginPath(); g.arc(0, 0, 23, 0, TAU); g.fill(); g.fillStyle = '#e8525c'; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill();
      g.strokeStyle = '#ffd9c8'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.28, r = 2 + i * 0.34; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke();
    }, { repeat: false }));
  },
  decal(p, n, size, op) { const m = new THREE.Mesh(this._dg || (this._dg = new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: this.sunTex(), transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 })); m.position.copy(p).addScaledVector(n, 0.03); m.quaternion.setFromUnitVectors(V3(0, 0, 1), n); m.scale.setScalar(size); m.renderOrder = 4; m.userData.zg = true; m.userData.s = size; R.scene.add(m); return m; },
  undecal(m) { if (!m) return; if (m.parent) m.parent.remove(m); m.material.dispose(); },
  charge(p, n, car) { const c = { p: p.clone(), n: n.clone(), car: car || null, off: car ? p.clone().sub(car.pos) : null, t: 0, life: 45, m: this.decal(p, n, car ? 0.8 : 1.05, 0.95), arm: 0.5 }; while (this.C.length >= 4) this.uncharge(0); this.C.push(c); return c; },
  uncharge(i) { const c = this.C[i]; if (!c) return; this.C.splice(i, 1); this.undecal(c.m); },
  /* ---- rain that goes through people ---- */
  mkRain(p, r, H) {
    const n = 520, P = new Float32Array(n * 6), g = new THREE.Group(), rng = mulberry32(7); for (let i = 0; i < n; i++) { const a = rng() * TAU, q = Math.sqrt(rng()) * r, x = Math.cos(a) * q, z = Math.sin(a) * q, y = rng() * H * 2, l = 0.5 + rng() * 0.7; P.set([x, y, z, x + 0.05, y + l, z], i * 6); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(P, 3)); const L = new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0, depthWrite: false })); L.frustumCulled = false; g.add(L);
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.16, r, 72), new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })), pool = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: '#1d2c44', transparent: true, opacity: 0, depthWrite: false })); for (const m of [ring, pool]) { m.rotation.x = -Math.PI / 2; m.position.y = m === ring ? 0.05 : 0.035; m.renderOrder = 2; g.add(m); }
    g.position.copy(p); g.userData.zg = true; R.scene.add(g); return { g, L, ring, pool, p: p.clone(), r, H, t: 0, sp: 0, sn: 0 };
  },
  rainTick(q, dt, left) {
    q.t += dt; const k = clamp(q.t / 0.6, 0, 1) * clamp(left / 0.8, 0, 1); q.L.position.y = -((q.t * 24) % q.H); q.L.material.opacity = 0.62 * k; q.ring.material.opacity = 0.4 * k; q.pool.material.opacity = 0.3 * k;
    q.sp -= dt; if (q.sp <= 0 && k > 0.3) { q.sp = 0.05; for (let i = 0; i < 3; i++) { const a = rand(0, TAU), d = Math.sqrt(Math.random()) * q.r, c = V3(q.p.x + Math.cos(a) * d, q.p.y + 0.06, q.p.z + Math.sin(a) * d); if (c.distanceTo(R.camera.position) < 26) FX.particles(c, 2, FX.geo.drop, FX.mat('#a8d4f4'), 1.4, 0.2); } }
    q.sn -= dt; if (q.sn <= 0) { q.sn = 0.24; const g = Sfx.distGain(q.p) * k * 1.3; if (g > 0.03) { Sfx.noise({ type: 'bandpass', freq: 2600, q: 0.6, gain: Math.min(0.2, 0.16 * g), dur: 0.34 }); Sfx.noise({ type: 'lowpass', freq: 500, gain: Math.min(0.14, 0.12 * g), dur: 0.34 }); } }
  },
  unrain(q) { if (!q) return; if (q.g.parent) q.g.parent.remove(q.g); q.g.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); },
  startRain(p) { this.unrain(this.rain); this.rain = this.mkRain(p, 12, 8); this.rain.life = 10; this.rain.hk = 0; },
  update(dt) {
    for (let i = this.V.length - 1; i >= 0; i--) { const v = this.V[i]; if (v.t > v.life) { this.pop(i); continue; } if ((v.at -= dt) <= 0) { v.at = 0.35; const a = this.away(v); if (a != null) v.to = a; } if (v.to != null) v.yaw = dampAngle(v.yaw, v.to, 5, dt); this.show(v, dt, v.life - v.t); }
    for (let i = this.C.length - 1; i >= 0; i--) {
      const c = this.C[i]; c.t += dt; if (c.t > c.life || (c.car && (!c.car.pos || (typeof Traffic !== 'undefined' && !Traffic.cars.includes(c.car) && c.car !== OpenWorld.car)))) { this.uncharge(i); continue; } if (c.car) { c.p.copy(c.car.pos).add(c.off); c.m.position.copy(c.p).addScaledVector(c.n, 0.03); }
      const s = c.m.userData.s * (1 + Math.sin(c.t * 2.4) * 0.05) * smooth(clamp(c.t / 0.3, 0, 1)); c.m.scale.setScalar(Math.max(0.01, s)); c.m.rotateZ(dt * 0.5); if (c.t < c.arm) continue;
      for (const x of G3.all()) { if (!G3.isP(x) && !SXPB.foe(x)) continue; const dx = x.pos.x - c.p.x, dz = x.pos.z - c.p.z, r = c.car ? 3.2 : 1.7; if (dx * dx + dz * dz > r * r || Math.abs(x.pos.y - c.p.y + (c.n.y > 0.5 ? 0 : 1)) > 2.6) continue; this.set(c, x); this.uncharge(i); break; }
    }
    const q = this.rain; if (q) { const left = q.life - q.t; if (left <= 0) { this.unrain(q); this.rain = null; } else { this.rainTick(q, dt, left); if ((q.hk -= dt) <= 0 && q.t > 0.5) { q.hk = 0.5; this.soak(q); } } }
  },
  /* somebody walked into it */
  set(c, x) { this.ripple(c.p, 1.6); WOC.add(x, 3); const q = WOC.get(x); WOC.strike(x, q, c.car ? 9 : clamp(q.n + 2, 5, 8)); if (c.car && typeof Destruct !== 'undefined' && c.car.hit) FX.shards(c.p, 8); FX.text(c.p.clone().add(V3(0, 1.2, 0)), 'IT WAS CHARGED', '#c9a2ff', 0.28, 1.2); },
  soak(q) { for (const x of G3.all()) { if (!G3.isP(x) && !SXPB.foe(x)) continue; const dx = x.pos.x - q.p.x, dz = x.pos.z - q.p.z; if (dx * dx + dz * dz > q.r * q.r || Math.abs(x.pos.y - q.p.y) > 7) continue; const w = WOC.get(x); if (w.v < 0.55) continue; const c = G3.chest(x); G3.hurt(x, 4, { stun: 0.12 }); WOS.drop(c); FX.tracer(c.clone().add(V3(rand(-0.3, 0.3), 2.2, rand(-0.3, 0.3))), c.clone().add(V3(0, -1, 0)), '#cfe8ff'); FX.blood(c, V3(0, -1, 0)); w.rs = (w.rs || 0) + 0.5; if (w.rs >= 1.4) { w.rs = 0; WOC.add(x, 1); } } },
  clear() { while (this.V.length) { const v = this.V.pop(); this.free(v.m); } while (this.C.length) this.uncharge(0); this.unrain(this.rain); this.rain = null; }
};

/* ======================= automatic: it goes for a walk by itself ======================= */
const WOA = {
  on: false, pos: V3(), yaw: 0, t: 0, x: null, ord: null, act: 0, actT: 0, sp: 0, cd: 0, rip: 0, st: 0, pk: 0, hi: 0, told: 0,
  LINES: ['Morning, Doctor.', 'Doctor! Good to see you.', 'Oh, hello, Doctor.', 'Doctor, about my knee...', 'Thank you for last week, Doctor.', 'Doctor? Out here?'],
  go() { const m = StandCtl.model; if (!m) return false; this.on = true; this.t = 0; this.x = null; this.ord = null; this.act = 0; this.cd = 1.5; this.sp = 0; this.pos.copy(m.root.position); this.pos.y = WOV.ground(this.pos.x, Player.pos.y + 0.5, this.pos.z); this.yaw = m.root.rotation.y; WOV.ripple(this.pos, 1); WOS.bell(this.pos, 1); WOK.face = 1; return true; },
  back(quiet) { if (!this.on) return; this.on = false; this.x = null; this.ord = null; WOK.face = 0; if (!quiet) { WOV.ripple(this.pos, 1.1); const m = StandCtl.model; if (m) { m.root.position.copy(Player.pos); } } },
  /* who it walks in front of: whoever you point at, or the closest one after you */
  pick() { if (this.ord && !this.ord.dead && this.ord.pos && this.ord.pos.distanceTo(this.pos) < 90) return this.ord; this.ord = null; let b = null, bs = 60; for (const x of G3.all()) { if (!G3.isP(x) && (!SXPB.foe(x) || x.alert === false)) continue; const q = WOC.M.get(x), d = x.pos.distanceTo(this.pos) - (q ? q.n * 2 : 0) - (x === this.x ? 5 : 0); if (d < bs && x.pos.distanceTo(Player.pos) < 110) { bs = d; b = x; } } return b; },
  tick(dt) {
    if (!this.on) return; this.t += dt; if (this.actT > 0 && (this.actT -= dt) <= 0) this.act = 0; this.cd -= dt; this.rip -= dt; const P = this.pos; if ((this.pk -= dt) <= 0) { this.pk = 0.4; this.x = this.pick(); } const x = this.x && !this.x.dead ? this.x : null; let g, face = null, sp = 3.3;
    if (x) { const f = V3(Math.sin(x.yaw), 0, Math.cos(x.yaw)); g = x.pos.clone().addScaledVector(f, 4.3); const d = x.pos.distanceTo(P); if (d < 9) face = Math.atan2(P.x - x.pos.x, P.z - x.pos.z); if (d > 16) sp = 6.2; else if (d > 8) sp = 4.6;
      if (d < 2.6 && this.cd <= 0 && this.act === 0) { this.cd = 5; this.act = 4; this.actT = 0.7; this.yaw = Math.atan2(x.pos.x - P.x, x.pos.z - P.z); XG.later(0.22, () => { if (this.on && !x.dead && x.pos.distanceTo(P) < 3.4) { WOC.add(x, 2); G3.hurt(x, 8, { stun: 0.4 }); WOV.ripple(x.pos, 0.9); WOC.get(x).cd = 0.4; } }); } }
    else { const f = StandCtl.fwd(), r = SK.right(f); g = Player.pos.clone().addScaledVector(f, -1.2).addScaledVector(r, 2.4); if (g.distanceTo(P) > 14) sp = 6; }
    const v = V3(g.x - P.x, 0, g.z - P.z), L = v.length(), want = this.act ? 0 : L > 0.5 ? Math.min(sp, L * 2.5) : 0; this.sp = damp(this.sp, want, 7, dt); if (L > 0.05) v.divideScalar(L);
    if (this.sp > 0.1) { const s = Math.min(L, this.sp * dt), w = G3.wall(V3(P.x, P.y + 1, P.z), v, 0.6); if (w < 0.55 && this.rip <= 0) { this.rip = 0.9; this.wall(V3(P.x + v.x * w, P.y, P.z + v.z * w), v); } P.x += v.x * s; P.z += v.z * s; }
    const gy = WOV.ground(P.x, P.y + 0.6, P.z), ty = Math.abs(g.y - gy) > 2.2 && L < 4 ? g.y : gy; P.y = Math.abs(ty - P.y) > 4 ? ty : damp(P.y, ty, 10, dt); if (this.act !== 4) this.yaw = dampAngle(this.yaw, face != null && this.sp < 5 ? face : this.sp > 0.6 ? Math.atan2(v.x, v.z) : face != null ? face : Player.yaw + Math.PI, 7, dt);
    this.st += this.sp * dt; if (this.st > 0.8) { this.st = 0; WOS.step(P); if (Math.random() < 0.5) WOS.tap(P); }
    this.greet(dt, P); if (Player.pos.distanceTo(P) > 125) { UI.toast('It walked too far away and came back.', '', 1800); this.back(); }
  },
  wall(p, v) { WOV.ripple(p, 0.9); const c = V3(p.x, p.y + 1.1, p.z); for (let i = 0; i < 3; i++) XG.later(i * 0.09, () => { const m = new THREE.Mesh(this._rg || (this._rg = new THREE.RingGeometry(0.82, 1, 40)), new THREE.MeshBasicMaterial({ color: '#8f74d8', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })); m.position.copy(c).addScaledVector(v, -0.04); m.lookAt(c.clone().add(v)); m.userData.zg = true; const e = FX.add(m, 0.5, q => { m.scale.setScalar(0.2 + q.t * 2.6); m.material.opacity = 0.55 * (1 - q.t / 0.5); }); e.own = true; }); },
  /* everybody knows the doctor */
  greet(dt, p) { if ((this.hi -= dt) > 0 || WOK.face !== 1 || Game.mode !== OpenWorld) return; this.hi = 1.2; for (const e of Enemies.list) { if (e.ow !== 'ped' || e.dead || !(e.ps === 'walk' || e.ps === 'idle' || e.ps === 'talk' || e.ps === 'sit') || e.pos.distanceTo(p) > 4.2 || e._wouHi > performance.now()) continue; e._wouHi = performance.now() + 60000; this.hi = 7; const s = pick(this.LINES); HTalk.say('wouhi', () => e.dead ? null : e.headPos().add(V3(0, 0.35, 0)), s, { life: 2.4 }); HTalk.voice(s.length, e.pos, { gain: 0.5, pitch: 190 }); if (e.set && e.ps === 'walk') { e.set('idle'); e.idleFor = 1.6; e.lookYaw = Math.atan2(p.x - e.pos.x, p.z - e.pos.z); } break; } }
};

/* ======================= the kit ======================= */
const WOK = {
  act: 0, actT: 0, side: 1, n: 0, cT: 0, sw: null, mode: null, mt: 0, face: 0, told: {}, pw: 0, wasP: false,
  keys: [['M1', 'Cane'], ['1', 'Vision'], ['2', 'Charge'], ['3', 'Hard rain'], ['4', 'The Flow'], ['F', 'Automatic'], ['R', 'Return']],
  reset() { this.act = 0; this.actT = 0; this.sw = null; this.mode = null; this.n = 0; this.face = 0; this.wasP = false; WOA.back(true); WOC.clear(); },
  rows(cd, mode) {
    if (mode !== 'battle') return []; const P = typeof Pilot !== 'undefined' && Pilot.on, A = WOA.on, f = WOC.flow;
    return [['M1', A ? 'Send it after someone' : this.n === 2 ? 'Cane thrust' : 'Cane', 0, 1], ['1', WOV.V.length ? `Vision · ${WOV.V.length} of 3 out` : 'Vision', cd.wo1, 4], ['2', WOV.C.length ? `Charge · ${WOV.C.length} of 4 set` : 'Charge', cd.wo2, 4], ['3', WOV.rain ? `Hard rain · ${Math.max(0, WOV.rain.life - WOV.rain.t).toFixed(1)}s` : 'Hard rain', WOV.rain ? 0 : cd.wo3, 30], ['4', f > 0 ? `The Flow · ${f.toFixed(1)}s` : 'The Flow', f > 0 ? 0 : cd.wo4, 75], ['F', P ? (this.face ? 'Show your real face' : 'Be the doctor again') : A ? 'Call it back' : 'Automatic', cd.wof, 2]];
  },
  busy() { return !!this.mode; },
  iframes() { return this.mode === 'flow'; },
  tell(k, s, ms = 4200) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  set(a, t) { this.act = a; this.actT = t; },
  battle() {
    const cd = StandCtl.cd, no = () => Sfx.deny(), P = typeof Pilot !== 'undefined' && Pilot.on; if (this.mode) return;
    if (Input.mouse.lDown && WOA.on) this.order(); else if (Input.mouse.l && !WOA.on && !this.sw) this.cane();
    if (Input.pressed('Ability1')) { if ((cd.wo1 || 0) > 0) no(); else this.vision(); } if (Input.pressed('Ability2')) { if ((cd.wo2 || 0) > 0) no(); else this.charge(); } if (Input.pressed('Ability3')) { if ((cd.wo3 || 0) > 0 || WOV.rain) no(); else this.hardRain(); }
    if (Input.pressed('Ability4')) { if ((cd.wo4 || 0) > 0 || WOC.flow > 0) no(); else this.flow(); } if (Input.pressed('KeyF')) { if ((cd.wof || 0) > 0) no(); else if (P) this.swap(); else this.auto(); }
  },
  /* ---- M1 ---- */
  cane() { const b = this.n === 2; this.side = this.n === 0 ? 1 : -1; this.sw = { t: 0, at: b ? 0.16 : 0.12, dur: b ? 0.56 : 0.38, b }; this.n = (this.n + 1) % 3; this.cT = 1.2; this.set(b ? 2 : 1, b ? 0.44 : 0.32); Sfx.noise({ type: 'bandpass', freq: b ? 900 : 1500, sweep: b ? 2600 : 500, q: 1.4, gain: 0.26, dur: 0.14 }); StandCtl.noise(); },
  hit(S) { const f = StandCtl.fwd(), L = G3.cone(S.b ? 3.9 : 3.1, S.b ? 0.8 : 0.45).slice(0, S.b ? 1 : 3); for (const x of L) { const pl = G3.isP(x); WOC.add(x, S.b ? 2 : 1); G3.hurt(x, S.b ? (pl ? 18 : 28) : pl ? 10 : 15, { stun: S.b ? 0.8 : 0.35, dir: f, force: S.b ? 6 : 2, push: XG.push(x, f, S.b ? 7 : 1) }); const c = G3.chest(x); Sfx.punch(x.pos); WOS.tap(c); FX.particles(c, 5, FX.geo.spark, FX.mat('#e9b149', true), 3.5, 0.25); } if (L.length) Player.kick -= S.b ? 0.035 : 0.012; },
  order() { const r = G3.ray(80, 1.1); if (r.x) { WOA.ord = r.x; WOA.x = r.x; Sfx.tone({ freq: 392, to: 294, type: 'sine', gain: 0.1, dur: 0.4 }); XMark.set('wouo', () => r.x.dead ? null : G3.head(r.x).add(V3(0, 0.95, 0)), 'spot', 2, 0.3); UI.toast('It will walk in front of them now.', 'gold', 1600); } else { WOA.ord = null; Sfx.deny(); } },
  /* ---- 1 ---- */
  vision() { const v = WOV.add(); if (!v) { Sfx.deny(); return; } StandCtl.cd.wo1 = 4; if (!WOA.on) this.set(3, 0.5); this.tell('vis', 'A vision. Anyone who looks at its back collects calamity. Put it where they are looking.'); },
  /* ---- 2 ---- */
  charge() {
    const r = G3.ray(14, 0.7), e = () => { if (!WOA.on) this.set(4, 0.5); StandCtl.cd.wo2 = 4; Sfx.tone({ freq: 210, to: 420, type: 'sine', gain: 0.12, dur: 0.35 }); StandCtl.noise(); }; if (r.x) { e(); WOC.add(r.x, 3); const q = WOC.get(r.x); q.cd = 0.5; q.on = 1.4; WOV.ripple(r.x.pos, 1); G3.hurt(r.x, 4, { stun: 0.3 }); return; }
    const eye = R.camera.position.clone(), f = Player.forward(), w = PSweep.world(eye, f, 14); let p = w && w.p, n = w && w.n; if (f.y < -0.05) { const t = (WOV.ground(Player.pos.x, Player.pos.y + 0.5, Player.pos.z) - eye.y) / f.y; if (t > 0 && t < (w ? w.t : 14)) { p = eye.clone().addScaledVector(f, t); n = V3(0, 1, 0); } } if (!p) { Sfx.deny(); UI.toast('Too far. Touch something within 14 metres.', '', 1600); return; }
    let car = null; if (Game.mode === OpenWorld && typeof Traffic !== 'undefined') for (const c of Traffic.cars) if (!c.dead && c.pos.distanceTo(p) < (c.T ? c.T.len * 0.62 : 2.8) && (!car || c.pos.distanceTo(p) < car.pos.distanceTo(p))) car = c; e(); WOV.charge(p, n, car); WOV.ripple(p, 0.6); this.tell('chg', car ? 'That car is charged now. It goes for whoever comes near it.' : 'Charged. Whoever steps on it gets three stacks and gets hit at once.');
  },
  /* ---- 3 ---- */
  hardRain() { const eye = R.camera.position.clone(), f = Player.forward(), w = PSweep.world(eye, f, 30), t = w ? w.t : 24, p = eye.addScaledVector(f, Math.max(2, t - 0.4)); p.y = WOV.ground(p.x, Math.min(p.y, Player.pos.y + 6) + 0.4, p.z); StandCtl.cd.wo3 = 30; if (!WOA.on) this.set(7, 0.8); WOV.startRain(p); WOS.bell(p, 5); Sfx.noise({ type: 'lowpass', freq: 120, sweep: 60, gain: 0.6, dur: 1.4 }); StandCtl.noise(); this.tell('rain', 'Every drop goes through whoever moves. Anyone who stands still stays dry.'); },
  /* ---- 4 ---- */
  flow() { this.mode = 'flow'; this.mt = 0; this.sw = null; StandCtl.cd.wo4 = 75; WOA.back(true); this.face = 0; this.set(5, 2); WOS.flow(Player.pos); HNet.emit({ k: 'wof' }); this.speak(() => { const m = StandCtl.model; return m ? m.root.position.clone().add(V3(0, 2.25, 0)) : null; }); StandCtl.noise(); },
  speak(at) { HTalk.say('wou', at, pick(['Everything flows toward calamity.', 'You pursued. The world answers.', 'Nothing here is an accident.']), { life: 2.6, loud: true }); },
  flowFx(p) { for (let i = 0; i < 5; i++) XG.later(i * 0.2, () => { FX.ring(V3(p.x, p.y + 0.08 + i * 0.02, p.z), i % 2 ? '#8f74d8' : '#e9b149', 8 + i * 6.5, 1.2); }); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = 3 + (i % 4) * 2.4; XG.later(0.2 + (i % 5) * 0.12, () => { const k = WOT.K[i % 6 + 1 > 5 ? 1 : i % 6], m = new THREE.Mesh(WOT.geo(k), WOT.mat()); m.position.set(p.x + Math.cos(a) * r, p.y + 0.2, p.z + Math.sin(a) * r); m.userData.zg = true; const e = FX.add(m, 2.4, q => { const u = q.t / 2.4, b = a + u * 2.2; m.position.set(p.x + Math.cos(b) * (r + u * 2), p.y + 0.2 + Math.sin(u * Math.PI) * (2.2 + (i % 3)), p.z + Math.sin(b) * (r + u * 2)); m.rotation.set(u * 5 + i, u * 7, i); m.scale.setScalar(Math.min(1, u * 8, (1 - u) * 6) + 0.01); }); if (e) e.own = false; }); } },
  /* ---- F ---- */
  auto() { StandCtl.cd.wof = 1.2; if (WOA.on) { WOA.back(); Sfx.whoosh(); return; } if (WOA.go()) { this.set(0, 0); this.sw = null; this.tell('auto', 'It walks by itself now, as the doctor. It goes through walls and walks in front of whoever is after you. Click someone to choose who. F calls it back.', 6000); } },
  swap() { StandCtl.cd.wof = 1; this.face = this.face ? 0 : 1; const p = Pilot.S.pos; WOV.ripple(p, 1); WOS.bell(p, this.face ? 1 : 6); UI.toast(this.face ? 'You are the doctor again.' : 'Your real face. Calamity comes faster now.', 'gold', 1800); },
  /* ---- damage ---- */
  who(from) { if (!from) return null; let b = null, bd = 2.2; for (const x of G3.all()) { const d = Math.hypot(x.pos.x - from.x, x.pos.z - from.z); if (d < bd) { bd = d; b = x; } } return b; },
  onDamage(d, from) {
    if (!StandCtl.summoned) return d; if (this.iframes()) return 0; const x = this.who(from); if (!x || (!G3.isP(x) && !SXPB.foe(x))) return d; const now = performance.now(), q = WOC.get(x); if (!q.hT || now - q.hT > 450) { q.hT = now; WOC.add(x, 2); }
    // the more calamity on them, the more often something gets in the way
    if (d < 70 && Math.random() < Math.min(0.5, q.n * 0.055)) { const c = Player.pos.clone().add(V3(0, 1.2, 0)), v = x.pos.clone().sub(Player.pos).setY(0).normalize(), a = c.addScaledVector(v, 0.8); FX.particles(a, 8, FX.geo.spark, FX.mat('#e9b149', true), 4, 0.3); WOS.tap(null); if (!this._dt || now - this._dt > 1200) { this._dt = now; FX.text(a.add(V3(0, 0.5, 0)), pick(['A COIN STOPPED IT', 'A BUTTON STOPPED IT', 'IT MISSED']), '#ffd36b', 0.2, 0.9); } return 0; } return d;
  },
  always() { if (!StandCtl.summoned && (this.mode || this.sw || WOA.on)) this.reset(); },
  preMove() { if (StandCtl.summoned && this.mode === 'flow') { Player.vel.x = 0; Player.vel.z = 0; } },
  tick(dt) {
    const P = typeof Pilot !== 'undefined' && Pilot.on; if (this.cT > 0 && (this.cT -= dt) <= 0) this.n = 0; if (this.actT > 0 && (this.actT -= dt) <= 0) this.act = 0; const S = this.sw; if (S) { S.t += dt; if (!S.did && S.t >= S.at) { S.did = 1; this.hit(S); } if (S.t >= S.dur) this.sw = null; }
    if (this.mode === 'flow') { const o = this.mt; this.mt += dt; if (o < 0.45 && this.mt >= 0.45) { this.flowFx(WOC.body()); WOC.flow = 12; WOUI.vig(1); for (const x of G3.all()) if ((G3.isP(x) || SXPB.foe(x)) && x.pos.distanceTo(WOC.body()) < 34) WOC.add(x, 2); } if (this.mt > 1.7) this.mode = null; }
    if (P !== this.wasP) { this.wasP = P; this.face = P ? 1 : 0; if (P) WOA.back(true); } if (P) this.pilot(dt); WOA.tick(dt); StandCtl.act = WOA.on ? WOA.act : this.act;
  },
  /* ---- piloting: the doctor walks through walls ---- */
  pilot(dt) {
    const S = Pilot.S, f = Pilot.face(S.yaw), p = S.pos; WOA.greet(dt, p); if (!Input.keys.KeyW || Pilot.ride > 0.4) { this.pw = 0; return; } const o = V3(p.x, p.y + 1, p.z), w = G3.wall(o, f, 1.2); if (w > 0.95) { this.pw = 0; return; }
    this.pw += dt; if (this.pw < 0.22) return; this.pw = -0.4; const ok = q => { for (const b of ZG.near(q.x, q.z, 1)) if (ZG.solid(b) && q.x > b.min.x - 0.34 && q.x < b.max.x + 0.34 && q.z > b.min.z - 0.34 && q.z < b.max.z + 0.34 && b.min.y < q.y + 1.7 && b.max.y > q.y + 0.4) return false; return true; }, W = World.cur && World.cur.bounds;
    for (let d = w + 0.5; d < 7.5; d += 0.2) { const q = V3(p.x + f.x * d, p.y + 0.02, p.z + f.z * d); if (W && W.minX != null && (q.x < W.minX || q.x > W.maxX || q.z < W.minZ || q.z > W.maxZ)) break; if (!ok(q)) continue; const g = WOV.ground(q.x, q.y + 0.5, q.z); if (q.y - g > 6 && !Pilot.fly) continue; WOA.wall(V3(p.x + f.x * w, p.y, p.z + f.z * w), f); p.copy(q); WOA.wall(q, f); Sfx.whoosh(); this.tell('wall', 'Walls do not stop you.'); return; }
    UI.toast('There is nothing behind this wall.', '', 1400);
  },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return; const sc = Math.min(1, 0.01 + S.t * 6); WOM.face(m, this.face); if (WOA.on) { m.root.visible = true; m.root.position.copy(WOA.pos); m.root.rotation.set(0, WOA.yaw, 0); m.root.scale.setScalar(sc); return; }
    const f = S.fwd(); if (standFrontAct('wou', S.act)) { const Q = standFrontSpot(Player.pos, f); m.root.position.lerp(Q.p, 1 - Math.exp(-20 * dt)); m.root.rotation.set(0, Q.yaw, 0); m.root.scale.setScalar(sc); return; } m.root.rotation.x = 0; S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t), me = m === StandCtl.model; if (me) m.side = this.side; WOM.pose(m, act, t, dt); if (me && WOA.on && !act) { PilotFP.gait(m, dt, WOA.sp, false, t); WOM.after(m, dt, t, null); } },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, !WOA.on && standFrontAct('wou', S.act), S.act, S.t); void dt; }
};
Object.assign(KITS, { wou: WOK });
if (!ARROW_POOL.includes('wou')) ARROW_POOL.push('wou');
if (typeof BORROW !== 'undefined') BORROW.wou = { name: 'Vision', start() { const v = WOV.add(); return { t: 0, act: 3, v }; }, tick(s, dt) { s.t += dt; return s.t > 0.4; } };

/* ======================= what it can sense when you pilot it ======================= */
if (typeof PSense !== 'undefined') PSense.wou = function (dt) {
  let n = 0, f = 0; for (const B of this.people(dt, 45)) { const q = WOC.M.get(B.x); if (!q) continue; if (q.n > 0) n++; if (q.on > 0 && q.sv > 0) { f++; const p = G3.chest(B.x); this.mark('wave', p, '#e9b149', 0.42, 0.6 * this.fade(B.d, 45)); } } const a = WOK.face ? 'The doctor' : 'Your real face'; return f ? `${a} · ${f} following you` : n ? `${a} · calamity on ${n}` : `${a} · nobody is following you`;
};

// behind its eyes the cane hangs straight down from your hand
if (typeof PilotFP !== 'undefined') { const id0 = PilotFP.idle, q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), eu = new THREE.Euler(); PilotFP.idle = function (G, m, dt, act) { const r = id0.apply(this, arguments); if (G.kit === 'wou' && m && m.cane && !act) { m.root.updateMatrixWorld(true); m.cane.parent.getWorldQuaternion(q1).invert(); m.root.getWorldQuaternion(q2); q3.setFromEuler(eu.set(0.08 + Math.sin(this.ph) * 0.12 * (this.mv || 0), 0.25, 0.06)); m.cane.quaternion.copy(q1.multiply(q2).multiply(q3)); } return r; }; }

/* ======================= everybody else's ======================= */
const WOR = {
  K: new Map(),
  get(peer) { let k = this.K.get(peer); if (!k) this.K.set(peer, (k = { V: [], C: [], rain: null, fl: 0 })); return k; },
  nums(a, n) { return Array.isArray(a) && a.length >= n && a.every(Number.isFinite); },
  skin(rp) { return (rp._sk || '').split('|')[1] || null; },
  update(dt) {
    const R0 = HNet.remotes(); for (const [peer, rp] of R0) {
      const X = rp.X || {}, on = X.wov || X.woc || X.wor; if (!on && !this.K.has(peer)) continue; const k = this.get(peer); const vs = Array.isArray(X.wov) ? X.wov.filter(a => this.nums(a, 5)).slice(0, 3) : [], cs = Array.isArray(X.woc) ? X.woc.filter(a => this.nums(a, 6)).slice(0, 4) : [];
      for (const a of vs) { let v = k.V.find(q => q.id === a[4]); if (!v) { v = WOV.mk(V3(a[0], a[1], a[2]), a[3], this.skin(rp)); v.id = a[4]; v.left = 9; k.V.push(v); } v.seen = 1; v.ny = a[3]; }
      for (let i = k.V.length - 1; i >= 0; i--) { const v = k.V[i]; if (!v.seen) v.left = Math.min(v.left, 0.3) - dt; v.seen = 0; if (v.left <= 0) { k.V.splice(i, 1); WOV.free(v.m); continue; } if (v.ny != null) v.yaw = dampAngle(v.yaw, v.ny, 6, dt); WOV.show(v, dt, v.left); }
      while (k.C.length > cs.length) WOV.undecal(k.C.pop().m); cs.forEach((a, i) => { const p = V3(a[0], a[1], a[2]), n = V3(a[3], a[4], a[5]); if (n.lengthSq() < 0.5) return; let c = k.C[i]; if (!c) c = k.C[i] = { m: WOV.decal(p, n, 0.85, 0.42), p: V3() }; if (c.p.distanceTo(p) > 0.05) { c.p.copy(p); c.m.position.copy(p).addScaledVector(n, 0.03); } });
      const r = this.nums(X.wor, 4) ? X.wor : null; if (r && !k.rain) k.rain = WOV.mkRain(V3(r[0], r[1], r[2]), 12, 8); if (k.rain) { k.rl = r ? r[3] : Math.min(k.rl || 0, 0.8) - dt; if (k.rl <= 0) { WOV.unrain(k.rain); k.rain = null; } else WOV.rainTick(k.rain, dt, k.rl); }
      if (!on && !k.V.length && !k.C.length && !k.rain) this.K.delete(peer);
    }
    for (const [peer, k] of this.K) if (!R0.has(peer)) this.drop(peer, k);
  },
  drop(peer, k = this.K.get(peer)) { if (!k) return; for (const v of k.V) WOV.free(v.m); for (const c of k.C) WOV.undecal(c && c.m); WOV.unrain(k.rain); this.K.delete(peer); },
  clear() { for (const [p, k] of [...this.K]) this.drop(p, k); },
  /* their Stand, walking about by itself */
  stand(rp, dt) {
    const m = rp.stand, X = rp.X || {}; if (!m || m.kind !== 'wou') { rp._woP = null; return; } WOM.face(m, X.wod ? 1 : 0); const a = X.woa; if (!this.nums(a, 6) || rp.st) { rp._woP = null; return; }
    const to = V3(a[0], a[1], a[2]); if (to.distanceTo(rp.pos) > 140) return; if (!rp._woP || rp._woP.distanceTo(to) > 10) { rp._woP = to.clone(); rp._woY = a[3]; } const o = rp._woP.clone(); rp._woP.lerp(to, 1 - Math.exp(-11 * dt)); rp._woY = dampAngle(rp._woY, a[3], 10, dt); const sp = Math.hypot(rp._woP.x - o.x, rp._woP.z - o.z) / Math.max(dt, 1e-3);
    m.root.visible = true; m.root.position.copy(rp._woP); m.root.rotation.set(0, rp._woY, 0); m.root.scale.setScalar(1); if (!a[4]) { PilotFP.gait(m, dt, Math.min(sp, 7), false, rp.t || 0); WOM.after(m, dt, rp.t || 0, null); }
  }
};
HNet.on.woc = (d, peer, rp) => { const k = WOT.K[d.q | 0], p = HNet.v(d.p); if (!k || !p || p.distanceTo(Player.pos) > 110) return; let at = () => p; if (d.h != null) { if (d.h === HNet.me()) at = () => Player.pos.clone(); else { const v = HNet.remotes().get(d.h); if (v) at = () => v.pos.clone(); } } else if (HNet.heist() && d.e != null) { const e = Enemies.byId.get(d.e); if (e) at = () => e.dead ? p : e.pos.clone(); } const f = Array.isArray(d.f) && d.f.every(Number.isFinite) ? V3(d.f[0], 0, d.f[1]) : null; if (f && f.lengthSq() < 0.2) return; WOT.go(k, at, { f, l: clamp(+d.l || 8, 0.6, 16), h: +d.u > 0 ? clamp(+d.u, 2, 18) : undefined, a: +d.a || 0 }); void rp; };
HNet.on.wos = (d, peer) => { if (d.to !== HNet.me()) return; const M = WOUI.me, n = clamp(d.n | 0, 0, 10); if (n > M.n && n) WOS.bell(null, n); M.n = n; M.r = d.r ? 1 : 0; M.t = 2.2; M.by = peer; if (n && !WOUI._t0) { WOUI._t0 = 1; UI.toast('You are collecting calamity. Stop chasing Wonder of U and do not look at its back.', 'red', 4200); } };
HNet.on.wof = (d, peer, rp) => { if (!rp || rp.pos.distanceTo(Player.pos) > 90) return; const p = (rp.X && WOR.nums(rp.X.plt, 3) ? V3(rp.X.plt[0], rp.X.plt[1], rp.X.plt[2]) : rp.pos.clone()); WOS.flow(p); WOK.flowFx(p); WOK.speak(() => (rp.stand ? rp.stand.root.position.clone().add(V3(0, 2.25, 0)) : null)); };

/* ======================= wiring ======================= */
{
  const warn = e => { if (!WOK._w || performance.now() - WOK._w > 4000) { WOK._w = performance.now(); console.warn('wonder of u', e); } };
  const mk0 = makeStand; makeStand = function (id, sk) { return STANDS[id] && STANDS[id].feat === 'wou9' ? WOM.model(id, sk) : mk0(id, sk); };
  const gf0 = Game.frame; Game.frame = function (dt) {
    const r = gf0.apply(this, arguments), d = Math.min(dt, 0.05); try { if (!(typeof TS !== 'undefined' && TS.on && TS.frozen)) { WOT.update(d); WOC.update(d); WOV.update(d); } WOR.update(d); WOUI.sweep(); WOUI.bar(d); WOR.dim(d); } catch (e) { warn(e); } return r;
  };
  // somebody else's flow: the sky goes dim for you too
  WOR.dim = function () { if (WOC.flow > 0) return; let v = 0; for (const [, rp] of HNet.remotes()) if (rp.X && rp.X.wol && rp.pos.distanceTo(Player.pos) < 38) v = 1; WOUI.vig(v); };
  const wipe = () => { try { WOK.reset(); WOV.clear(); WOT.clear(); WOR.clear(); WOUI.clear(); } catch (e) { warn(e); } };
  const sw0 = Game.setWorld; Game.setWorld = function () { wipe(); return sw0.apply(this, arguments); };
  const clr0 = SK.clear; SK.clear = function () { WOK.reset(); WOV.clear(); return clr0.apply(this, arguments); };
  const ds0 = StandCtl.desummon; StandCtl.desummon = function () { if (this.id === 'wou' && this.summoned) { if (WOA.on) WOV.ripple(WOA.pos, 1); WOK.reset(); while (WOV.V.length) WOV.pop(0); } return ds0.apply(this, arguments); };
  if (typeof StandPvp !== 'undefined') { const up0 = StandPvp.update; StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.kit === 'wou') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); }; }
  const r2 = v => +v.toFixed(2), pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.apply(this, arguments); if (StandCtl.id !== 'wou') return X; if (StandCtl.summoned && WOK.face) X.wod = 1; if (StandCtl.summoned && WOC.flow > 0) X.wol = 1; if (WOA.on) X.woa = [r2(WOA.pos.x), r2(WOA.pos.y), r2(WOA.pos.z), r2(WOA.yaw % TAU), WOA.act, r2(WOA.sp)];
    if (WOV.V.length) X.wov = WOV.V.map(v => [r2(v.p.x), r2(v.p.y), r2(v.p.z), r2(v.yaw % TAU), v.id || (v.id = 1 + Math.floor(Math.random() * 1e6))]); if (WOV.C.length) X.woc = WOV.C.map(c => [r2(c.p.x), r2(c.p.y), r2(c.p.z), r2(c.n.x), r2(c.n.y), r2(c.n.z)]); const q = WOV.rain; if (q) X.wor = [r2(q.p.x), r2(q.p.y), r2(q.p.z), r2(q.life - q.t)]; return X;
  };
  const ru0 = RemotePlayer.prototype.update; RemotePlayer.prototype.update = function (dt) { const r = ru0.apply(this, arguments); try { WOR.stand(this, dt); } catch (e) { warn(e); } return r; };
  const rd0 = RemotePlayer.prototype.dispose; RemotePlayer.prototype.dispose = function () { WOR.drop(this.peer); return rd0.apply(this, arguments); };
  if (typeof Heist !== 'undefined') { const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) wipe(); return r; }; }
  const ox0 = OpenWorld.exit; OpenWorld.exit = function () { wipe(); return ox0.apply(this, arguments); };
  const tg0 = SK.tag; SK.tag = function () {
    let s = ''; if (StandCtl.id === 'wou' && StandCtl.summoned) { if (WOC.flow > 0) s = `THE FLOW OF CALAMITY · ${WOC.flow.toFixed(1)}s`; else if (WOA.on) s = WOA.x ? 'AUTOMATIC · walking in front of someone' : 'AUTOMATIC · nobody to follow'; else if (WOC.n) s = `CALAMITY ON ${WOC.n}`; } if (!s) return tg0.apply(this, arguments);
    const el = this.ui().tag; if ($('#hud').hidden) { el.style.display = 'none'; return; } el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  if (typeof STAND_CALLS !== 'undefined') STAND_CALLS.wou = ['wonder of u', 'wonder of you', 'wandaa obu yuu', 'ワンダー オブ ユー', 'ワンダーオブユー'];
}
