'use strict';
/* =====================================================================
   chilipepper.js: RED HOT CHILI PEPPER (Mythical).
   A Stand made of electricity. Where there's a wire, there's a way in.
   Full of power it shines gold and hits like a truck. Run it flat and
   it turns to rust.
     M1 Jabs with a current in them. The shock jumps to whoever is near.
     1  Wire dive: you turn to current and come out of whatever you aim
        at: a wall socket, a street light, a car.
     2  Drain (hold): pull power out of lights, cars, walls and people.
     3  Into the wires: grab someone, drag them down the cable with you,
        and spit them out where you're looking.
     4  Encore: a guitar solo that takes the whole block's power. Lights
        and cameras go dark and the lightning comes down.
     F  Hotwire: shock a parked or moving car and send it where you aim.
        In a building it fries the cameras around you instead.
   Water is the end of it. Everything is drawn from code: no images, no
   emoji, and the guitar is synthesised here.
   ===================================================================== */
STANDS.rhc = {
  name: 'Red Hot Chili Pepper', rarity: 'mythical', pal: ['#f5b51c', '#7c3f18', '#58c8ff'], feat: 'rhc9', kit: 'rhc', cry: 'RED HOT CHILI PEPPER', ability: 'Living Current', stealthOk: true,
  front: [1, 2, 3, 4, 5, 7], lift: 0.05,
  desc: 'A Stand made of electricity. The more power it holds, the harder it hits: gold when it\'s full, rust when it\'s empty. Click: jabs whose shock jumps to whoever stands near. 1 Wire Dive: turn to current and come out of the wall, street light or car you aim at. 2 Drain (hold): pull power out of lights, cars, walls and people. 3 Into the Wires: drag someone down the cable and spit them out where you look. 4 Encore: a guitar solo that puts the block in the dark and brings down the lightning. F Hotwire: shock a car and send it where you aim, or fry the cameras near you in a building. Stay out of the sea.'
};
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.rhc = '#e0a91a';
if (typeof PILOT !== 'undefined') PILOT.rhc = { r: 100, eye: 1.55, H: 1.6, back: 1.0, need: { Ability4: 'The guitar is in your hands, not its. Go back first.' }, hello: 'Red Hot Chili Pepper can go a hundred metres. Power sources light up. Keep it out of the sea.' };
if (typeof PFP !== 'undefined') PFP.rhc = { hold: 'open' };

/* ======================= the look ======================= */
const RHM = {
  mats(standId, skinId) {
    const M = standMats(standId, skinId), p = M.pal, std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.22, metalness: 0.6, emissive: c, emissiveIntensity: 0.2 }, o || {}));
    const X = { M, pal: p, gold: std(p[0]), deep: std(SF.mix(p[0], '#8a5208', 0.42), { roughness: 0.3 }), line: std(SF.mix(p[0], '#2c1602', 0.82), { roughness: 0.6, metalness: 0.1, emissiveIntensity: 0.05 }), beak: std(SF.mix(p[0], '#b8661a', 0.6), { roughness: 0.3 }), dark: std('#2a1508', { roughness: 0.7, metalness: 0.1, emissiveIntensity: 0 }), white: std('#fbf7ec', { roughness: 0.2, metalness: 0, emissive: '#ffffff', emissiveIntensity: 0.18 }), red: std('#d8402a', { roughness: 0.2, metalness: 0, emissive: '#c02010', emissiveIntensity: 0.6 }), redD: std('#5a0f08', { metalness: 0 }), mouth: std('#1d3a1a', { metalness: 0, emissiveIntensity: 0 }), elec: new THREE.MeshBasicMaterial({ color: p[2], toneMapped: false }) };
    X.tint = ['gold', 'deep', 'beak'].map(k => ({ m: X[k], c: X[k].color.clone(), r: new THREE.Color(SF.mix('#' + X[k].color.getHexString(), p[1], 0.8)) })); return X;
  },
  wave(par, mat, n, f, R, seg = 64, closed = true) { const P = []; for (let i = 0; i < seg; i++) P.push(f(i / seg * TAU, n)); return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, closed), seg * 2, R, 6, closed), mat, par); },
  head(A, X, r) {
    const g = grp(A, 0, 0.035, 0), E = Buff.E, onS = (a, y, k = 1) => { const q = Math.sqrt(Math.max(0, 1 - ((y - 0.28 * r) / (1.12 * r)) ** 2)); return V3(Math.sin(a) * q * 1.0 * r * k, y, Math.cos(a) * q * 1.06 * r * k - 0.02 * r); };
    E(g, X.gold, 0, 0.28 * r, -0.02 * r, 1.0 * r, 1.12 * r, 1.06 * r); E(g, X.gold, 0, -0.36 * r, 0.16 * r, 0.7 * r, 0.56 * r, 0.76 * r); E(g, X.gold, 0, -0.3 * r, -0.22 * r, 0.74 * r, 0.58 * r, 0.66 * r);
    // the shell: a scalloped helmet with studs along its edge
    const rim = a => 0.32 * r + Math.cos(a) * 0.09 * r - Math.cos(a * 11) * 0.06 * r, N = 48, K = 12, P = [], I = []; for (let k = 0; k <= K; k++) for (let i = 0; i <= N; i++) { const a = i / N * TAU, u = k / K, y = lerp(rim(a), 1.4 * r, Math.sin(u * Math.PI / 2)), v = onS(a, Math.min(y, 1.399 * r), 1.07); if (k === K) { v.x = 0; v.z = -0.02 * r; } v.y = y + 0.05 * r * u; P.push(v.x, v.y, v.z); } for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) { const a = k * (N + 1) + i, b = a + N + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); sg.setIndex(I); sg.computeVertexNormals(); mesh(sg, X.gold, g);
    this.wave(g, X.deep, 0, a => onS(a, rim(a), 1.06), 0.05 * r, 88); for (const [y0, n, amp, ph] of [[0.74, 7, 0.07, 0.4], [1.06, 5, 0.06, 1.2]]) this.wave(g, X.line, 0, a => { const y = y0 * r + Math.sin(a * n + ph) * amp * r, v = onS(a, y, 1.072); v.y += 0.05 * r * clamp((y - 0.4 * r) / r, 0, 1); return v; }, 0.014 * r, 60);
    for (let i = 0; i < 11; i++) { const a = (i + 0.5) / 11 * TAU, p = onS(a, rim(a) + 0.02 * r, 1.07), o = V3(Math.sin(a), 0.12, Math.cos(a)).normalize(); E(g, X.deep, p.x, p.y, p.z, 0.1 * r, 0.1 * r, 0.1 * r); const c = mesh(new THREE.ConeGeometry(0.092 * r, 0.22 * r, 12), X.gold, g, p.x + o.x * 0.11 * r, p.y + o.y * 0.11 * r, p.z + o.z * 0.11 * r); c.quaternion.setFromUnitVectors(V3(0, 1, 0), o); }
    // scowling eyes with ringed red irises
    for (const s of [1, -1]) {
      E(g, X.dark, s * 0.36 * r, -0.02 * r, 0.82 * r, 0.24 * r, 0.15 * r, 0.14 * r, 0, s * 0.32, s * 0.2); const e = grp(g, s * 0.37 * r, -0.025 * r, 0.86 * r); e.rotation.set(0, s * 0.34, s * 0.18); E(e, X.white, 0, 0, 0, 0.2 * r, 0.118 * r, 0.11 * r); E(e, X.red, -s * 0.02 * r, 0, 0.055 * r, 0.098 * r, 0.098 * r, 0.07 * r); E(e, X.redD, -s * 0.02 * r, 0, 0.1 * r, 0.052 * r, 0.052 * r, 0.032 * r); E(e, X.white, -s * 0.05 * r, 0.04 * r, 0.12 * r, 0.018 * r, 0.018 * r, 0.012 * r);
      E(g, X.gold, s * 0.34 * r, 0.17 * r, 0.78 * r, 0.36 * r, 0.13 * r, 0.2 * r, 0.1, s * 0.3, s * 0.36); E(g, X.gold, s * 0.4 * r, -0.2 * r, 0.74 * r, 0.26 * r, 0.1 * r, 0.16 * r, 0, s * 0.3, s * 0.12); Buff.seam(g, X.line, [V3(s * 0.12 * r, 0.05 * r, 1.0 * r), V3(s * 0.34 * r, 0.1 * r, 1.0 * r), V3(s * 0.6 * r, 0.2 * r, 0.82 * r)], 0.015 * r, 10); Buff.seam(g, X.line, [V3(s * 0.16 * r, -0.14 * r, 0.98 * r), V3(s * 0.4 * r, -0.2 * r, 0.94 * r), V3(s * 0.6 * r, -0.08 * r, 0.8 * r)], 0.011 * r, 10);
    }
    // the beak: short, hooked, ribbed
    const B = [], bi = [], top = [[0.06, 0.86, 0.07, 0.14], [-0.08, 0.96, 0.17, 0.24], [-0.24, 1.06, 0.29, 0.34], [-0.38, 1.12, 0.33, 0.38], [-0.5, 1.16, 0.25, 0.32], [-0.62, 1.2, 0.12, 0.18], [-0.74, 1.2, 0.004, 0.02]]; top.forEach(([y, z, w, d]) => { for (let j = 0; j <= 14; j++) { const a = -1.9 + j / 14 * 3.8; B.push((Math.sin(a) * 0.55 + a / 1.9 * 0.45) * w * r * 1.3, (y + Math.abs(a) * 0.035) * r, (z - 0.15 + (Math.cos(a) * 0.45 + (1 - Math.abs(a)) * 0.55) * d) * r); } }); for (let k = 0; k < top.length - 1; k++) for (let j = 0; j < 14; j++) { const a = k * 15 + j, b = a + 15; bi.push(a, b, a + 1, a + 1, b, b + 1); } const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(B, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(B.length / 3 * 2), 2)); bg.setIndex(bi); bg.computeVertexNormals(); X.beak.side = THREE.DoubleSide; mesh(bg, X.beak, g);
    Buff.seam(g, X.gold, [V3(0, 0.07 * r, 0.86 * r), V3(0, -0.08 * r, 1.05 * r), V3(0, -0.24 * r, 1.25 * r), V3(0, -0.38 * r, 1.35 * r), V3(0, -0.52 * r, 1.33 * r), V3(0, -0.66 * r, 1.23 * r), V3(0, -0.75 * r, 1.07 * r)], 0.034 * r, 18);
    { const at = (u, a) => { const q = clamp(u, 0, 1) * (top.length - 1.001), k = q | 0, f = q - k, [y, z, w, d] = top[k].map((v, n) => lerp(v, top[k + 1][n], f)); return V3((Math.sin(a) * 0.55 + a / 1.9 * 0.45) * w * r * 1.32, (y + Math.abs(a) * 0.035) * r, (z - 0.145 + (Math.cos(a) * 0.45 + (1 - Math.abs(a)) * 0.55) * d) * r); }; for (let i = 0; i < 6; i++) for (const s of [1, -1]) Buff.seam(g, X.line, [0.12, 0.5, 0.9, 1.3, 1.7].map(a => at(0.24 + i * 0.12 - a * 0.1, a * s)), 0.011 * r, 10); }
    const lo = grp(g, 0, -0.6 * r, 0.6 * r); lo.name = 'jaw'; E(lo, X.mouth, 0, 0.02 * r, 0.22 * r, 0.22 * r, 0.1 * r, 0.26 * r); E(lo, X.beak, 0, -0.13 * r, 0.16 * r, 0.22 * r, 0.1 * r, 0.3 * r, 0.16); for (const s of [1, -1]) { Buff.seam(g, X.line, [V3(s * 0.34 * r, -0.24 * r, 0.9 * r), V3(s * 0.46 * r, -0.46 * r, 0.76 * r), V3(s * 0.34 * r, -0.74 * r, 0.7 * r)], 0.012 * r, 9); Buff.seam(g, X.line, [V3(s * 0.44 * r, -0.26 * r, 0.83 * r), V3(s * 0.57 * r, -0.5 * r, 0.62 * r), V3(s * 0.44 * r, -0.82 * r, 0.56 * r)], 0.01 * r, 9); }
    return { g, lo };
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId), E = Buff.E;
    const hum = new Humanoid({ skin: '#e8c02a', skinMat: X.gold, shirtMat: X.gold, pantsMat: X.gold, shoeMat: X.gold, gloveMat: X.gold, body: 'm', muscle: false, height: 0.98, bulk: 0.86, chestW: 0.98, arm: 1.02, leg: 1.04, sleeves: 'long', hair: 'Bald', hiFace: false, face: { skin: '#e8c02a', eyes: 'Classic', eyeColor: '#000000', mouth: 'Neutral', hairColor: '#000000', browColor: '#000000' } });
    const J = hum.j, d = hum.dim, r = hum.headR * 1.16, A = hum.accGroup, sp = J.spine, hp = J.hips, W = d.tw, L = d.torsoLen; Buff.noEars(hum); hum.headMesh.visible = false; slimTorso(hum, Buff.prof(0.52, 1.0));
    const Y = py => hum.spineY(py), F = (x, py) => hum.surfZ(py, x); const h = this.head(A, X, r);
    /* neck with its hollow, chest plate with a curved lower edge, a rounder plate under it */
    for (let i = 0; i < 3; i++) { const t = mesh(new THREE.TorusGeometry(0.055 + (2 - i) * 0.005, 0.011, 8, 20), X.deep, J.neck, 0, -0.005 + i * 0.026, 0.004); t.rotation.x = Math.PI / 2; } E(J.neck, X.gold, 0, 0.03, 0, 0.052, 0.085, 0.052);
    for (const s of [1, -1]) { E(sp, X.gold, s * 0.36 * W, Y(0.765), F(0.4 * W, 0.76) - 0.026, 0.64 * W, 0.19 * L, 0.036, -0.1, s * 0.16, s * 0.06); E(sp, X.gold, s * 0.46 * W, Y(0.93), 0, 0.46 * W, 0.075 * L, 0.26 * W, 0, 0, -s * 0.3); E(sp, X.dark, s * 0.3 * W, Y(0.955), F(0.3 * W, 0.93) - 0.03, 0.17 * W, 0.022 * L, 0.04, 0.3, 0, -s * 0.36); Buff.seam(sp, X.gold, [V3(s * 0.08 * W, Y(0.9), F(0.08 * W, 0.91) + 0.004), V3(s * 0.4 * W, Y(0.95), F(0.4 * W, 0.93) - 0.004), V3(s * 0.8 * W, Y(0.97), 0.03)], 0.012, 10); E(sp, X.gold, s * 0.4 * W, Y(0.74), -F(0.4 * W, 0.74) + 0.022, 0.44 * W, 0.2 * L, 0.05); }
    const ch = (x, py, o = 0.01) => V3(x * W, Y(py), F(Math.abs(x) * W, py) + o + (Math.abs(x) > 0.08 && py > 0.62 ? 0.018 * Math.sin(clamp(Math.abs(x) / 0.9, 0, 1) * Math.PI) : 0)); Buff.seam(sp, X.deep, [ch(-0.96, 0.74, -0.01), ch(-0.72, 0.615), ch(-0.38, 0.6, 0.016), ch(-0.18, 0.66), ch(0, 0.69, 0.012), ch(0.18, 0.66), ch(0.38, 0.6, 0.016), ch(0.72, 0.615), ch(0.96, 0.74, -0.01)], 0.0135, 34); Buff.seam(sp, X.line, [ch(-0.95, 0.715, -0.004), ch(-0.7, 0.592), ch(-0.38, 0.578, 0.018), ch(-0.17, 0.638, 0.016), ch(0, 0.665, 0.018), ch(0.17, 0.638, 0.016), ch(0.38, 0.578, 0.018), ch(0.7, 0.592), ch(0.95, 0.715, -0.004)], 0.004, 34);
    E(sp, X.gold, 0, Y(0.56), F(0, 0.56) - 0.028, 0.46 * W, 0.12 * L, 0.048); Buff.seam(sp, X.line, [ch(-0.44, 0.55, 0.004), ch(-0.22, 0.46, 0.008), ch(0, 0.435, 0.01), ch(0.22, 0.46, 0.008), ch(0.44, 0.55, 0.004)], 0.005, 18); Buff.seam(sp, X.line, [V3(0, Y(0.9), F(0, 0.9) + 0.006), V3(0.01, Y(0.8), F(0, 0.8) + 0.006), V3(0, Y(0.7), F(0, 0.7) + 0.012)], 0.003, 8); for (const s of [1, -1]) Buff.seam(sp, X.line, [ch(s * 0.3, 0.9, -0.004), ch(s * 0.4, 0.83, 0.002), ch(s * 0.54, 0.84, 0.0), ch(s * 0.62, 0.76, -0.002), ch(s * 0.8, 0.77, -0.012)], 0.003, 14);
    for (let i = 0; i < 5; i++) { const py = 0.02 + i * 0.088, t = mesh(new THREE.TorusGeometry(0.56 * W, 0.03 * L, 10, 30), i % 2 ? X.deep : X.gold, sp, 0, Y(py), 0); t.rotation.x = Math.PI / 2; t.scale.set(0.96 + i * 0.015, F(0, py) / (0.56 * W) * 0.94, 1); } for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const py = 0.5 + i * 0.07; Buff.seam(sp, X.line, [V3(s * (0.78 + i * 0.06) * W, Y(py), -0.02), V3(s * (0.7 + i * 0.05) * W, Y(py - 0.03), F(0.6 * W, py) * 0.7), V3(s * 0.5 * W, Y(py - 0.045), F(0.5 * W, py) + 0.002)], 0.004, 8); }
    /* spikes down the back */
    for (let i = 0; i < 6; i++) { const py = 0.94 - i * 0.16, c = mesh(new THREE.ConeGeometry(0.034, 0.075, 10), X.gold, sp, 0, Y(py), -F(0, clamp(py, 0.05, 1)) - 0.018); c.rotation.x = -Math.PI / 2 - 0.25; const t = mesh(new THREE.TorusGeometry(0.034, 0.006, 6, 16), X.line, sp, 0, Y(py), -F(0, clamp(py, 0.05, 1)) + 0.012); t.visible = true; }
    /* hips: plates, and a ribbed flap hanging in front */
    E(hp, X.gold, 0, 0.0, 0, d.pw * 0.56, 0.1, d.pd * 0.66); const bt = mesh(new THREE.TorusGeometry(d.pw * 0.52, 0.021, 8, 34), X.deep, hp, 0, 0.076, 0); bt.rotation.x = Math.PI / 2; bt.scale.y = d.pd / d.pw * 1.18; for (const s of [1, -1]) { E(hp, X.gold, s * d.pw * 0.36, 0.0, d.pd * 0.3, 0.075, 0.07, 0.06, 0, 0, s * 0.5); Buff.seam(hp, X.line, [V3(s * d.pw * 0.12, 0.05, d.pd * 0.7), V3(s * d.pw * 0.3, -0.03, d.pd * 0.66), V3(s * d.pw * 0.54, -0.075, d.pd * 0.2)], 0.0045, 10); }
    for (let i = 0; i < 6; i++) { const w = 0.05 - i * 0.0052, y = 0.05 - i * 0.041; E(hp, i % 2 ? X.deep : X.gold, 0, y, d.pd * 0.66 + Math.sin(i * 0.5) * 0.01, w, 0.026, 0.03); } const tip = mesh(new THREE.ConeGeometry(0.023, 0.05, 10), X.gold, hp, 0, -0.205, d.pd * 0.66); tip.rotation.x = Math.PI;
    for (const s of [1, -1]) {
      const K = s > 0 ? 'L' : 'R', sh = J['sh' + K], el = J['el' + K], hd = J['hand' + K], ft = J['foot' + K], hip = J['hip' + K], kn = J['knee' + K], ur = d.ur, fr = d.fr, ua = d.ua, fa = d.fa, tr = d.tr, sr = d.sr, th = d.thigh, sn = d.shin;
      const UA = [[-ua * 1.0, ur * 0.86], [-ua * 0.5, ur * 1.06], [-ua * 0.1, ur * 1.14], [ur * 0.4, ur * 0.8]], FA = [[-fa * 0.98, fr * 0.9], [-fa * 0.6, fr * 1.08], [-fa * 0.22, fr * 1.34], [0, fr * 1.1], [fr * 0.5, fr * 0.7]]; KCM.limb(sh, X.gold, UA); KCM.limb(el, X.gold, FA);
      // capped shoulders
      E(sh, X.gold, s * ur * 0.28, ur * 0.35, 0, ur * 1.66, ur * 1.75, ur * 1.75, 0, 0, -s * 0.12); const rm = mesh(new THREE.TorusGeometry(ur * 1.55, ur * 0.24, 8, 30), X.deep, sh, s * ur * 0.24, -ur * 0.72, 0); rm.rotation.set(Math.PI / 2, s * 0.14, 0); for (const z of [1, -1]) Buff.seam(sh, X.line, [V3(s * ur * 0.4, ur * 2.08, z * ur * 0.3), V3(s * ur * 1.1, ur * 1.3, z * ur * 1.15), V3(s * ur * 1.0, ur * 0.6, z * ur * 1.5), V3(s * ur * 1.5, ur * 0.1, z * ur * 1.16)], 0.0032, 14);
      E(el, X.deep, 0, 0.004, -fr * 0.2, fr * 1.34, fr * 1.28, fr * 1.36); mesh(new THREE.SphereGeometry(fr * 0.62, 12, 10), X.gold, el, 0, 0, -fr * 1.1); Buff.seam(el, X.line, [V3(s * fr * 1.3, -fa * 0.16, 0), V3(s * fr * 0.9, -fa * 0.3, fr * 0.95), V3(s * fr * 1.2, -fa * 0.42, fr * 0.2), V3(s * fr * 0.7, -fa * 0.58, fr * 0.85)], 0.0032, 12);
      const cf = mesh(new THREE.CylinderGeometry(fr * 1.34, fr * 1.22, fa * 0.26, 20), X.gold, el, 0, -fa * 0.82, 0); void cf; for (const y of [-0.69, -0.95]) { const t = mesh(new THREE.TorusGeometry(fr * (y > -0.8 ? 1.34 : 1.22), fr * 0.14, 8, 22), X.deep, el, 0, fa * y, 0); t.rotation.x = Math.PI / 2; } for (let i = 0; i < 4; i++) for (const y of [-0.072, -0.094]) Buff.seam(hd, X.line, [V3((i - 1.5) * 0.0185 - 0.008, y, 0.0165), V3((i - 1.5) * 0.0185 + 0.008, y, 0.0165)], 0.0016, 2);
      /* legs */
      const TH = [[-th * 1.0, tr * 0.74], [-th * 0.66, tr * 0.92], [-th * 0.26, tr * 1.14], [0, tr * 1.12], [tr * 0.5, tr * 0.7]], SN = [[-sn * 0.97, sr * 0.98], [-sn * 0.62, sr * 1.12], [-sn * 0.28, sr * 1.5], [0, tr * 0.72], [tr * 0.3, tr * 0.5]]; KCM.limb(hip, X.gold, TH); KCM.limb(kn, X.gold, SN); Buff.seam(hip, X.line, [V3(s * tr * 0.9, -th * 0.06, tr * 0.6), V3(s * tr * 0.2, -th * 0.2, tr * 1.12), V3(s * tr * 0.8, -th * 0.34, tr * 0.72), V3(s * tr * 0.1, -th * 0.52, tr * 1.02), V3(s * tr * 0.7, -th * 0.66, tr * 0.58)], 0.0036, 18); Buff.seam(kn, X.line, [V3(s * sr * 1.3, -sn * 0.16, sr * 0.5), V3(s * sr * 0.3, -sn * 0.32, sr * 1.42), V3(s * sr * 1.0, -sn * 0.48, sr * 0.76), V3(s * sr * 0.2, -sn * 0.66, sr * 1.12)], 0.0034, 14);
      const kt = mesh(new THREE.TorusGeometry(tr * 0.86, tr * 0.12, 8, 24), X.deep, hip, 0, -th * 0.9, 0); kt.rotation.x = Math.PI / 2 - 0.16; Buff.plate(kn, X.gold, [[0, tr * 0.78], [tr * 0.56, tr * 0.05], [0, -tr * 0.72], [-tr * 0.56, tr * 0.05]], 0.03, 0, 0.0, tr * 0.6); Buff.seam(kn, X.line, [V3(0, tr * 0.66, tr * 0.98), V3(tr * 0.44, tr * 0.05, tr * 0.92), V3(0, -tr * 0.6, tr * 0.94), V3(-tr * 0.44, tr * 0.05, tr * 0.92), V3(0, tr * 0.66, tr * 0.98)], 0.003, 16); E(kn, X.gold, 0, 0, tr * 0.2, tr * 0.8, tr * 0.8, tr * 0.6);
      // chunky shoes with side plates
      E(ft, X.gold, 0, -0.018, 0.05, 0.052, 0.054, 0.12); E(ft, X.gold, 0, -0.03, 0.135, 0.05, 0.04, 0.074); E(ft, X.gold, 0, 0.0, -0.02, 0.047, 0.06, 0.062); mesh(roundedBox(0.098, 0.022, 0.27, 0.008), X.dark, ft, 0, -0.068, 0.058); Buff.plate(ft, X.deep, [[-0.03, 0.05], [0.03, 0.05], [0.042, 0], [0.026, -0.05], [-0.026, -0.05], [-0.042, 0]], 0.02, 0, 0.034, 0.082).rotation.x = -1.0; for (const q of [1, -1]) { const t = mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.016, 16), X.deep, ft, q * 0.05, -0.012, 0.06); t.rotation.z = Math.PI / 2; } const at = mesh(new THREE.TorusGeometry(sr * 1.16, sr * 0.2, 8, 20), X.deep, kn, 0, -sn * 0.95, 0); at.rotation.x = Math.PI / 2;
    }
    weldStand(hum.root); const root = new THREE.Group(); root.add(hum.root); const m = { root, hum, j: J, X, kit: 'rhc', kind: 'rhc', side: 1, head: h, q: 1, tk: 0 };
    this.tail(m); m.charge = k => { for (const t of X.tint) { t.m.color.copy(t.r).lerp(t.c, k); t.m.emissive.copy(t.m.color); t.m.emissiveIntensity = lerp(0.03, 0.2, k); t.m.roughness = lerp(0.7, 0.24, k); } };
    m.preview = (t, dt) => this.pose(m, 0, t, dt || 1 / 60); m.idle = t => this.pose(m, 0, t, 1 / 60); this.pose(m, 0, 0, 1); return m;
  },
  /* the long heavy tail: one skin, bent along a moving curve */
  tail(m) {
    const N = 34, K = 12, g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * (K + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((N + 1) * (K + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((N + 1) * (K + 1) * 2), 2)); for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + K + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(I); const me = mesh(g, m.X.gold, m.j.hips); me.frustumCulled = false; const sk = []; for (let i = 0; i < 6; i++) { const c = mesh(new THREE.ConeGeometry(0.03 - i * 0.002, 0.07 - i * 0.005, 10), m.X.gold, m.j.hips); sk.push(c); }
    m.T = { g, me, N, K, sk, P: [0, 1, 2, 3, 4, 5, 6, 7].map(() => V3()), c: null, u: [V3(), V3(), V3(), V3()] }; m.T.c = new THREE.CatmullRomCurve3(m.T.P);
  },
  REST: [[0, 0.02, -0.06], [0.02, 0.0, -0.26], [0.2, -0.16, -0.46], [0.5, -0.46, -0.5], [0.64, -0.74, -0.28], [0.34, -0.83, -0.2], [-0.2, -0.72, -0.38], [-0.72, -0.5, -0.36]],
  FLY: [[0, 0.02, -0.06], [0.0, 0.05, -0.28], [0.03, 0.1, -0.52], [0.08, 0.1, -0.78], [0.1, 0.04, -1.02], [0.04, -0.02, -1.26], [-0.05, 0.04, -1.48], [-0.1, 0.16, -1.68]],
  tailGo(m, t, dt, fly) {
    const T = m.T; if (!T) return; m.tk = lerp(m.tk, fly, 1 - Math.exp(-5 * dt)); for (let i = 0; i < 8; i++) { const a = this.REST[i], b = this.FLY[i], k = m.tk, w = i / 7, s = Math.sin(t * 1.5 - i * 0.75) * 0.09 * w * (1 + k); T.P[i].set(lerp(a[0], b[0], k) + s * (0.35 + k * 0.8), lerp(a[1], b[1], k) + Math.sin(t * 1.15 - i * 0.6) * 0.045 * w, lerp(a[2], b[2], k) + s * 0.5 * (1 - k)); } T.c.needsUpdate = true; T.c.updateArcLengths && (T.c.cacheArcLengths = null);
    const p = T.g.attributes.position.array, n = T.g.attributes.normal.array, [c, d, a, b] = T.u, up = KCG._u; let q = 0; for (let i = 0; i <= T.N; i++) { const u = i / T.N; T.c.getPoint(u, c); T.c.getTangent(u, d); a.crossVectors(up, d); if (a.lengthSq() < 1e-4) a.set(1, 0, 0); a.normalize(); b.crossVectors(d, a); const R = u > 0.995 ? 0.002 : lerp(0.098, 0.016, u ** 0.85) * (u < 0.06 ? 0.7 + u * 5 : 1); for (let j = 0; j <= T.K; j++) { const h = j / T.K * TAU, x = Math.cos(h), y = Math.sin(h); for (let k = 0; k < 3; k++) { const v = a.getComponent(k) * x + b.getComponent(k) * y; n[q + k] = v; p[q + k] = c.getComponent(k) + v * R; } q += 3; } if (i % 3 === 2 && i < 20) { const s = T.sk[(i - 2) / 3]; if (s) { s.position.copy(c).addScaledVector(b, R + 0.02); s.quaternion.setFromUnitVectors(up, b); } } } T.g.attributes.position.needsUpdate = true; T.g.attributes.normal.needsUpdate = true;
  },
  /* 0 crouched and twitchy · 1 a jab · 2 arms out: draining · 3 grab · 4 the solo · 5 arms up: lightning · 6 diving into the wire · 7 hotwire point */
  pose(m, act, t, dt) {
    if (!m.hum) return; const s = m.side || 1, br = Math.sin(t * 2.2) * 0.02, tw = Math.sin(t * 9) > 0.96 ? 0.08 : 0; let P, rate = 14, mir = false, fly = 0;
    switch (act) {
      case 1: P = { spine: [0.24, 0.72, 0], head: [-0.16, -0.6, 0], shR: [-1.42, 0, -0.66], elR: [-0.08], shL: [0.3, 0, 0.4], elL: [-1.9], hipL: [-0.5, 0, 0.1], kneeL: [0.62], hipR: [0.36, 0, -0.1], kneeR: [0.3] }; rate = 36; mir = s < 0; break;
      case 2: P = { spine: [-0.08, 0, 0], head: [-0.2, 0, 0], shL: [-1.2 + br, 0, 0.5], elL: [-0.4], handL: [-0.5, 0, 0], shR: [-1.2 - br, 0, -0.5], elR: [-0.4], handR: [-0.5, 0, 0], hipL: [-0.4, 0, 0.16], kneeL: [0.6], hipR: [-0.1, 0, -0.16], kneeR: [0.4] }; rate = 12; break;
      case 3: P = { spine: [0.4, 0.2, 0], head: [-0.34, -0.1, 0], shL: [-1.4, 0, 0.12], elL: [-0.3], shR: [-1.45, 0, -0.12], elR: [-0.22], hipL: [-0.8, 0, 0.1], kneeL: [0.9], hipR: [0.5], kneeR: [0.6] }; rate = 24; fly = 1; break;
      case 4: P = { spine: [-0.24 + Math.sin(t * 8.4) * 0.05, 0.1, 0], head: [-0.28 + Math.sin(t * 8.4) * 0.12, 0.1, 0], shL: [-1.0, 0, 0.62], elL: [-1.35], shR: [-0.5, 0, -0.3], elR: [-1.35 + Math.sin(t * 16.8) * 0.2], hipL: [-0.5, 0, 0.22], kneeL: [0.7], hipR: [-0.1, 0, -0.26], kneeR: [0.5] }; rate = 22; break;
      case 5: P = { spine: [-0.2, 0, 0], head: [-0.42, 0, 0], shL: [-2.7, 0, 0.5 + br], elL: [-0.3], shR: [-2.7, 0, -0.5 - br], elR: [-0.3], hipL: [-0.4, 0, 0.18], kneeL: [0.6], hipR: [0.1, 0, -0.16], kneeR: [0.3] }; rate = 14; break;
      case 6: P = { spine: [0.66, 0, 0], head: [-0.5, 0, 0], shL: [-2.7, 0, 0.1], elL: [-0.1], shR: [-2.7, 0, -0.1], elR: [-0.1], hipL: [0.3], kneeL: [0.5], hipR: [0.5], kneeR: [0.3] }; rate = 30; fly = 1; break;
      case 7: P = { spine: [0.1, 0.5, 0], head: [-0.08, -0.4, 0], shR: [-1.5, 0, -0.5], elR: [-0.05], handR: [-0.3, 0, 0], shL: [-0.3, 0, 0.4], elL: [-1.4], hipL: [-0.4, 0, 0.1], kneeL: [0.5], hipR: [0.2], kneeR: [0.3] }; rate = 22; break;
      default: P = { spine: [0.3 + br, 0.16, 0], head: [-0.3 + tw, -0.12 + tw, 0.02], shL: [0.1, 0, 0.34 + br], elL: [-0.9], handL: [-0.2, 0, 0.1], shR: [-0.34, 0, -0.26 - br], elR: [-1.15 + tw], handR: [-0.3, 0, 0], hipL: [-0.56, 0, 0.16], kneeL: [0.78], hipR: [-0.16, 0, -0.18], kneeR: [0.6] };
    }
    Pose3.apply(m, mir ? Pose3.mir(P, -1) : P, dt, rate, true, t); this.tailGo(m, t, dt, fly); if (m.head.lo) m.head.lo.rotation.x = act === 4 || act === 5 ? 0.3 : 0.02;
  }
};

/* ======================= sounds ======================= */
const RHS = {
  g(p) { return p ? Sfx.distGain(p) : 1; },
  zap(p, k = 1) { const g = this.g(p) * k; Sfx.noise({ type: 'bandpass', freq: 3200, sweep: 900, q: 1.6, gain: 0.32 * g, dur: 0.1 }); Sfx.tone({ freq: 1500, to: 140, type: 'sawtooth', gain: 0.07 * g, dur: 0.09 }); },
  jab(p) { const g = this.g(p); Sfx.noise({ type: 'lowpass', freq: 900, gain: 0.35 * g, dur: 0.07 }); Sfx.tone({ freq: 190, to: 80, type: 'square', gain: 0.09 * g, dur: 0.07 }); },
  dive(p) { const g = this.g(p); Sfx.tone({ freq: 220, to: 2400, type: 'sawtooth', gain: 0.08 * g, dur: 0.22 }); Sfx.noise({ type: 'bandpass', freq: 900, sweep: 5200, q: 2, gain: 0.34 * g, dur: 0.28 }); },
  hum(p, k = 1) { const g = this.g(p) * k; for (const f of [60, 120, 180]) Sfx.tone({ freq: f, to: f * 1.02, type: 'sawtooth', gain: 0.05 * g, dur: 0.3 }); },
  strike(p) { const g = this.g(p); Sfx.noise({ type: 'highpass', freq: 1900, gain: 0.45 * g, dur: 0.08 }); Sfx.noise({ type: 'lowpass', freq: 420, sweep: 70, gain: 0.7 * g, dur: 0.6, delay: 0.03 }); },
  /* a power chord through a cheap amp */
  chord(p, f, d, w = 0, k = 1) { const g = this.g(p) * k; for (const [m, a, t] of [[1, 0.1, 'sawtooth'], [1.006, 0.08, 'sawtooth'], [1.498, 0.08, 'sawtooth'], [2, 0.05, 'square']]) Sfx.tone({ freq: f * m, to: f * m * 0.996, type: t, gain: a * g, dur: d, delay: w, attack: 0.004 }); Sfx.noise({ type: 'bandpass', freq: 1900, q: 0.8, gain: 0.07 * g, dur: 0.04, delay: w }); },
  lead(p, f, to, d, w, k = 1) { const g = this.g(p) * k; Sfx.tone({ freq: f, to, type: 'sawtooth', gain: 0.11 * g, dur: d, delay: w, attack: 0.005 }); Sfx.tone({ freq: f * 1.004, to: to * 1.004, type: 'square', gain: 0.045 * g, dur: d, delay: w, attack: 0.005 }); },
  /* eight bars of nobody's song: written for this */
  solo(p) {
    const n = s => 82.41 * 2 ** (s / 12), B = 0.178; [[0, 0, 1.6], [2, 0, 0.8], [3, 3, 1.6], [5, 5, 1.4], [8, 0, 1.6], [10, 7, 0.8], [11, 5, 1.6], [13, 3, 2.6], [16, 0, 6]].forEach(([b, s, d]) => this.chord(p, n(s), d * B, b * B, 0.85));
    [[4, 24, 24, 0.9], [5, 27, 27, 0.9], [6, 29, 31, 1.6], [8, 31, 31, 0.8], [9, 34, 34, 0.8], [10, 36, 36, 0.8], [11, 34, 36, 1.8], [13, 39, 39, 0.5], [13.5, 36, 36, 0.5], [14, 39, 39, 0.5], [14.5, 41, 41, 0.5], [15, 43, 43, 0.6], [15.6, 43, 48, 4.4]].forEach(([b, a, z, d]) => this.lead(p, n(a), n(z), d * B, b * B, 0.8));
  }
};

/* ======================= lightning ======================= */
const RHB = {
  mat(c) { const k = this.m || (this.m = {}); return k[c] || (k[c] = new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); },
  /* a jagged line from a to b */
  path(a, b, j) { const d = b.clone().sub(a), L = d.length(), n = clamp(Math.round(L * 1.6), 3, 34), P = [a.clone()], s = V3(), u = V3(d.x, d.y, d.z).normalize(), x = V3(0, 1, 0).cross(u); if (x.lengthSq() < 0.01) x.set(1, 0, 0); x.normalize(); const y = V3().crossVectors(u, x); for (let i = 1; i < n; i++) { const t = i / n, w = j * Math.min(1, L * 0.16) * (0.35 + Math.sin(t * Math.PI) * 0.65); s.copy(a).addScaledVector(d, t).addScaledVector(x, rand(-w, w)).addScaledVector(y, rand(-w, w)); P.push(s.clone()); } P.push(b.clone()); return P; },
  strip(P, w, out) { const c = R.camera.position, d = V3(), s = V3(), v = V3(), base = out.p.length / 3; P.forEach((p, i) => { d.subVectors(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]); v.subVectors(c, p); s.crossVectors(d, v).normalize().multiplyScalar(w * (i === P.length - 1 ? 0.35 : 1) * Math.min(1, v.length() * 0.28)); out.p.push(p.x + s.x, p.y + s.y, p.z + s.z, p.x - s.x, p.y - s.y, p.z - s.z); if (i) { const k = base + i * 2; out.i.push(k - 2, k - 1, k, k, k - 1, k + 1); } }); },
  add(strips, col, life, op) { const o = { p: [], i: [] }; for (const [P, w] of strips) this.strip(P, w, o); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setIndex(o.i); const mt = this.mat(col).clone(); mt.opacity = op; const m = new THREE.Mesh(g, mt); m.frustumCulled = false; m.renderOrder = 7; m.userData.zg = true; R.scene.add(m); const e = FX.add(m, life, e => { mt.opacity = op * Math.max(0, 1 - e.t / life) ** 1.4; }); if (e) e.own = true; return m; },
  /* one arc of current. o.w thickness, o.f forks, o.t life */
  arc(a, b, o = {}) { const w = o.w || 0.02, P = this.path(a, b, o.j != null ? o.j : 0.55), S = [[P, w]], F = []; for (let i = 0; i < (o.f || 0); i++) { const k = 1 + (Math.random() * (P.length - 2) | 0), q = P[k], d = b.clone().sub(a).normalize().multiplyScalar(rand(0.4, 1.6)).add(V3(rand(-1, 1), rand(-0.8, 0.4), rand(-1, 1)).multiplyScalar(rand(0.4, 1.3))); F.push([this.path(q, q.clone().add(d), 0.5), w * 0.55]); } const t = o.t || 0.2; this.add([...S, ...F], '#fff6d8', t, 0.95); this.add([...S, ...F].map(([p, v]) => [p, v * 4.2]), o.c || '#58c8ff', t * 1.15, 0.42); return P; },
  sparks(p, n = 8, v = 4) { FX.particles(p, n, FX.geo.spark, FX.mat('#ffe27a', true), v, 0.4, 9); },
  /* from the sky, or from the ceiling */
  strike(p) { const o = p.clone().add(V3(0, 0.4, 0)), w = PSweep.world(o, V3(0, 1, 0), 22), top = w ? w.p.clone().add(V3(0, -0.05, 0)) : p.clone().add(V3(rand(-3, 3), 22, rand(-3, 3))); this.arc(top, p, { w: 0.055, f: 5, t: 0.34, j: 1.1 }); FX.ring(p.clone().add(V3(0, 0.06, 0)), '#bfe9ff', 1.9, 0.32); this.sparks(p, 12, 6); RHS.strike(p); }
};

/* ======================= where the power is, and where it isn't ======================= */
const RHX = {
  Z: [], cams: new Map(), dk: 0, pool: [],
  ground(x, y, z) { return Math.max(ZG.groundAt(x, y, z), Phys.base(x, z)); },
  stand(p) { const g = this.ground(p.x, p.y + 0.6, p.z); return ZG.free(p.x, Math.max(p.y, g), p.z); },
  lamps() { const W = World.cur; return (W && W.lampHeads) || []; },
  live(l) { return !l.P || l.P.alive !== false; },
  cover() { let m = this.pool.find(x => !x.parent); if (!m) { if (this.pool.length > 60) return null; m = new THREE.Mesh(this.cg || (this.cg = new THREE.BoxGeometry(0.68, 0.16, 0.68)), this.cm || (this.cm = new THREE.MeshBasicMaterial({ color: '#15130f' }))); m.userData.zg = true; this.pool.push(m); } return m; },
  /* this light is out for a while */
  off(l, s) { const W = World.cur, L = this.lamps(), i = L.indexOf(l); if (i < 0) return; L.splice(i, 1); const m = this.cover(); if (m) { m.position.copy(l.p); m.position.y += 0.1; R.scene.add(m); } this.Z.push({ l, W, m, t: s }); },
  /* everything in this circle loses power */
  zone(p, r, s) { for (const l of this.lamps().slice()) if (l.p.distanceTo(p) < r) this.off(l, s * rand(0.9, 1.15)); this.Z.push({ p: p.clone(), r, t: s }); },
  dark(p) { for (const z of this.Z) if (z.p && Math.hypot(z.p.x - p.x, z.p.z - p.z) < z.r && Math.abs(z.p.y - p.y) < 9) return true; return false; },
  camOff(c) { const u = this.cams.get(c); if (u > 0) return true; return this.Z.length > 0 && !!c.pos && this.dark(c.pos); },
  cam(c, s) { this.cams.set(c, Math.max(s, this.cams.get(c) || 0)); const p = c.head.getWorldPosition(V3()); RHB.sparks(p, 14, 3.5); RHS.zap(p); },
  at(p) { let b = null, bd = 1.2; for (const l of this.lamps()) { const d = l.p.distanceTo(p); if (d < bd) { bd = d; b = l; } } return b; },
  update(dt) {
    let near = 0; for (let i = this.Z.length - 1; i >= 0; i--) { const z = this.Z[i]; z.t -= dt; if (z.p && Math.hypot(z.p.x - R.camera.position.x, z.p.z - R.camera.position.z) < z.r) near = Math.max(near, clamp(z.t / 1.5, 0, 1)); if (z.t > 0) continue; this.back(z); this.Z.splice(i, 1); } for (const [c, t] of this.cams) { if (t - dt <= 0) this.cams.delete(c); else this.cams.set(c, t - dt); } this.dk = damp(this.dk, near, 4, dt); if (this.dk < 0.004) this.dk = 0;
    if (this.cams.size || this.Z.length) { const W = World.cur; if (W && W.cams) for (const c of W.cams) if (c.led && !c.dead && this.camOff(c)) c.led.material.color.set('#101010'); }
  },
  back(z) { if (z.m && z.m.parent) z.m.parent.remove(z.m); if (z.l && World.cur === z.W && z.W.lampHeads && !z.W.lampHeads.includes(z.l)) { z.W.lampHeads.push(z.l); if (this.live(z.l) && z.l.p.distanceTo(Player.pos) < 40) RHB.sparks(z.l.p, 4, 1.5); } },
  clear() { for (const z of this.Z) { z.t = 0; if (z.m && z.m.parent) z.m.parent.remove(z.m); if (z.l && z.W && z.W.lampHeads && !z.W.lampHeads.includes(z.l)) z.W.lampHeads.push(z.l); } this.Z.length = 0; this.cams.clear(); this.dk = 0; },
  /* what you are aiming at that has power in it */
  source() {
    const e = R.camera.position, f = Player.forward(), out = { d: 99, s: 9 }, see = p => { const v = p.clone().sub(e), d = v.length(), w = PSweep.world(e, v.divideScalar(d), d - 0.5); return !w; }; const tr = (kind, o, p, R0, w, bias = 0) => { const v = p.clone().sub(e), d = v.length(); if (d > R0) return; const a = Math.acos(clamp(v.dot(f) / d, -1, 1)); if (a > w + 0.5 / Math.max(1, d)) return; const s = a + d * 0.004 + bias; if (s < out.s && see(p)) { out.s = s; out.kind = kind; out.o = o; out.p = p; out.d = d; } };
    for (const l of this.lamps()) if (this.live(l) && Math.abs(l.p.x - e.x) < 20 && Math.abs(l.p.z - e.z) < 20) tr('light', l, l.p.clone(), 20, 0.16); if (typeof Traffic !== 'undefined' && Game.mode === OpenWorld) for (const c of Traffic.cars) if (!c.disposed && !c.wreck && Math.abs(c.pos.x - e.x) < 15 && Math.abs(c.pos.z - e.z) < 15) { const p = V3(c.pos.x, (c.y || 0) + 0.8, c.pos.z), v = p.clone().sub(e), d = v.length(); if (d < 14) { const a = Math.acos(clamp(v.dot(f) / d, -1, 1)); if (a < 0.14 + 1.6 / Math.max(2, d) && a + 0.05 < out.s) { const w = PSweep.world(e, v.divideScalar(d), d); if (!w || w.b.car === c || w.t > d - 2.6) { out.s = a + 0.05; out.kind = 'car'; out.o = c; out.p = w ? w.p.clone() : p; out.d = d; } } } }
    for (const x of G3.all()) if (!x.dead) tr('body', x, G3.chest(x), 10, 0.14, -0.03); if (!out.kind) { const w = PSweep.world(e, f, 5.5); if (w && Math.abs(w.n.y) < 0.5 && w.b.max.y - w.b.min.y > 1.4) { out.kind = 'wall'; out.o = w.b; out.p = w.p; out.d = w.t; } } return out.kind ? out : null;
  }
};

/* ======================= the guitar ======================= */
const RHG = {
  make() {
    const g = new THREE.Group(), std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.25, metalness: 0.2 }, o || {})), body = std('#d8261c', { emissive: '#500602', emissiveIntensity: 0.3 }), white = std('#f5efe2'), wood = std('#6b3d1c', { roughness: 0.55 }), dark = std('#141216', { roughness: 0.5 }), met = std('#d9dde4', { metalness: 0.85 });
    Buff.plate(g, body, [[-0.2, 0.02], [-0.19, 0.13], [-0.06, 0.11], [0.02, 0.1], [0.14, 0.18], [0.22, 0.17], [0.13, 0.07], [0.11, -0.02], [0.2, -0.13], [0.11, -0.13], [0.0, -0.09], [-0.08, -0.11], [-0.18, -0.12]], 0.045, 0, 0, 0); Buff.plate(g, white, [[-0.1, 0.05], [0.07, 0.065], [0.09, -0.0], [0.05, -0.065], [-0.08, -0.07]], 0.01, 0, 0, 0.028); mesh(roundedBox(0.6, 0.042, 0.026, 0.008), wood, g, 0.4, 0.02, 0.026); for (let i = 0; i < 12; i++) mesh(new THREE.BoxGeometry(0.004, 0.042, 0.003), met, g, 0.16 + i * 0.044, 0.02, 0.041); Buff.plate(g, body, [[0, -0.035], [0.14, -0.02], [0.17, 0.03], [0.12, 0.05], [0, 0.035]], 0.02, 0.69, 0.02, 0.018); for (let i = 0; i < 6; i++) { mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), met, g, 0.71 + i * 0.02, 0.06, 0.02); mesh(new THREE.BoxGeometry(0.78, 0.0016, 0.0016), met, g, 0.31, 0.006 + i * 0.0056, 0.043); } for (const x of [-0.05, 0.0, 0.05]) mesh(roundedBox(0.018, 0.055, 0.014, 0.004), dark, g, x, 0.012, 0.035); mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 12), met, g, -0.12, -0.05, 0.034).rotation.x = Math.PI / 2; g.traverse(o => { if (o.isMesh) o.castShadow = false; }); return g;
  },
  vm(on, t) { if (!this.g && on) { this.g = this.make(); this.g.scale.set(-0.9, 0.9, 0.9); } const g = this.g; if (!g) return; if (!on) { if (g.parent) g.parent.remove(g); return; } if (!g.parent) R.vmCam.add(g); g.position.set(0.1, -0.3 + Math.sin(t * 8.4) * 0.008, -0.56); g.rotation.set(-0.5, -0.18, -0.24 - Math.sin(t * 8.4) * 0.03); },
  /* on somebody else, at the hip */
  wear(rp, on) { if (!on) { if (rp._rhg && rp._rhg.parent) rp._rhg.parent.remove(rp._rhg); return; } if (!rp._rhg) { rp._rhg = this.make(); rp._rhg.position.set(-0.06, 0.06, 0.24); rp._rhg.rotation.set(0, 0, 0.36); } if (!rp._rhg.parent && rp.hum && rp.hum.j) rp.hum.j.spine.add(rp._rhg); const J = rp.hum.j, t = performance.now() / 1000; J.shL.rotation.set(-0.9, 0, 0.5); J.elL.rotation.x = -1.3; J.shR.rotation.set(-0.5, 0, -0.2); J.elR.rotation.x = -1.3 + Math.sin(t * 16.8) * 0.2; J.head.rotation.x = Math.sin(t * 8.4) * 0.2; }
};

/* ======================= the battery on screen ======================= */
const RHUI = {
  el: null, s: '',
  bar(dt) {
    const on = StandCtl.id === 'rhc' && StandCtl.summoned && !$('#hud').hidden; if (!this.el) { if (!on) return; document.head.append(h('style', {}, `
#rhBar{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);width:214px;height:18px;pointer-events:none;z-index:6;opacity:0;transition:opacity .25s;display:flex;gap:3px;padding:3px;border-radius:7px;background:rgba(14,10,6,.72);box-shadow:0 0 0 2px rgba(255,210,90,.35)}
#rhBar:after{content:'';position:absolute;right:-7px;top:5px;width:5px;height:8px;border-radius:0 3px 3px 0;background:rgba(255,210,90,.55)}
#rhBar i{flex:1;border-radius:3px;background:#3a2616;transition:background .2s}
#rhBar i.y{background:linear-gradient(#ffe98a,#f0a912)}#rhBar i.o{background:linear-gradient(#e08a4a,#93481c)}
#rhWash{position:fixed;inset:0;pointer-events:none;z-index:7;opacity:0;transition:opacity .3s;background:radial-gradient(ellipse at 50% 50%,rgba(190,235,255,.28) 0,rgba(70,170,255,.5) 45%,rgba(16,50,120,.92) 100%)}`)); this.el = h('div', { id: 'rhBar' }); for (let i = 0; i < 12; i++) this.el.append(h('i')); document.body.append(this.el); }
    this.el.style.opacity = on ? 1 : 0; if (!on) return; const n = Math.ceil(RHK.q / 100 * 12 - 0.02), s = n + (RHK.q < 25 ? 'o' : 'y'); if (s === this.s) return; this.s = s; [...this.el.children].forEach((e, i) => { e.className = i < n ? (RHK.q < 25 ? 'o' : 'y') : ''; });
  },
  wash(ms) { let e = $('#rhWash'); if (!e) { this.bar(0); e = h('div', { id: 'rhWash' }); document.body.append(e); if (!this.el) { const on = StandCtl.summoned; void on; } } e.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:7;transition:opacity .3s;background:radial-gradient(ellipse at 50% 50%,rgba(190,235,255,.28) 0,rgba(70,170,255,.5) 45%,rgba(16,50,120,.92) 100%);opacity:' + (ms ? 1 : 0); clearTimeout(this._w); if (ms) this._w = setTimeout(() => { e.style.opacity = 0; }, ms); }
};

/* ======================= the kit ======================= */
const RHK = {
  q: 70, act: 0, actT: 0, side: 1, n: 0, jt: 0, mode: null, M: null, dr: 0, dt0: 0, cars: [], told: {}, outT: 0, mx: 100,
  innate: true, keys: [['M1', 'Shock jabs'], ['1', 'Wire dive'], ['2', 'Drain (hold)'], ['3', 'Into the wires'], ['4', 'Encore'], ['F', 'Hotwire'], ['R', 'Return']], ckeys: [['3', 'Cut a camera\'s power']],
  reset() { if (this.M && this.M.hid) this.show(this.M.hid); if (this.mode === 'dive') RHUI.wash(0); this.mode = null; this.M = null; this.act = 0; this.actT = 0; this.dr = 0; RHG.vm(false); if (this.hidden) { this.hidden = false; if (StandCtl.vm) StandCtl.vm.root.visible = true; } },
  show(x) { const u = x && x.hum && x.hum.root; if (u) u.visible = true; },
  pw() { return 0.6 + 0.8 * this.q / 100; },
  rows(cd, mode) {
    if (mode === 'casing') return [['3', 'Cut a camera\'s power', cd.rhk, 18]]; if (mode !== 'battle') return []; const b = `${Math.round(this.q)}%`; return [['M1', `Shock jabs · power ${b}`, 0, 1], ['1', 'Wire dive', cd.rh1, 3.5], ['2', this.dr > 0 ? 'Draining' : 'Drain (hold)', 0, 1], ['3', 'Into the wires', cd.rh3, 15], ['4', 'Encore', cd.rh4, 45], ['F', this.city() ? 'Hotwire a car' : 'Fry the cameras', cd.rhf, 14]];
  },
  city() { return typeof OpenWorld !== 'undefined' && Game.mode === OpenWorld; },
  busy() { return !!this.mode; }, iframes() { return !!this.mode; },
  tell(k, s, ms = 4200) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  use(n) { this.q = clamp(this.q - n, 0, this.mx); },
  battle(dt) {
    const cd = StandCtl.cd, no = () => Sfx.deny(); if (this.mode) return; if (Input.held('Ability2')) { this.drain(dt); return; } if (this.dr > 0) { this.dr = 0; this.act = 0; }
    if (Input.mouse.l) { if ((this.jt -= dt) <= 0) { this.jt = 0.15; this.jab(); } } else this.jt = Math.max(0, this.jt - dt);
    if (Input.pressed('Ability1')) { if ((cd.rh1 || 0) > 0) no(); else this.dive(); } else if (Input.pressed('Ability3')) { if ((cd.rh3 || 0) > 0) no(); else this.grab(); } else if (Input.pressed('Ability4')) { if ((cd.rh4 || 0) > 0) no(); else this.encore(); } else if (Input.pressed('KeyF')) { if ((cd.rhf || 0) > 0) no(); else this.hotwire(); }
  },
  /* ---- M1 ---- */
  jab() {
    this.side = -this.side; this.act = 1; this.actT = 0.24; this.n++; const f = StandCtl.fwd(), L = G3.cone(3.2, 0.55).slice(0, 2), k = this.pw(); StandCtl.noise(); if (!L.length) { Sfx.noise({ type: 'bandpass', freq: 900, sweep: 1800, gain: 0.12, dur: 0.07 }); return; }
    for (const x of L) { const pl = G3.isP(x), c = G3.chest(x); G3.hurt(x, (pl ? 6 : 11) * k, { stun: 0.22, dir: f, force: 1.6, push: XG.push(x, f, 0.7), kind: 'shock' }); RHS.jab(c); if (this.n % 2) RHB.sparks(c, 3, 3); } if (this.q > 4) this.use(0.5); if (this.n % 4 === 0 && this.q > 8) { const a = L[0], o = G3.near(a.pos, 6).filter(y => y !== a && !L.includes(y) && SXPB.foe(y) && SXPB.los(G3.chest(a), G3.chest(y))).slice(0, 2); for (const y of o) { RHB.arc(G3.chest(a), G3.chest(y), { f: 1 }); G3.hurt(y, (G3.isP(y) ? 6 : 14) * k, { stun: 0.35, kind: 'shock' }); this.send(G3.chest(a), G3.chest(y)); } if (o.length) RHS.zap(null, 0.7); this.use(1); }
  },
  /* let the others see an arc, a few a second at most */
  send(a, b, big) { const n = performance.now(); if (!big && n - (this.sn || 0) < 130) return; this.sn = n; HNet.emit({ k: 'rha', a: HNet.a(a), b: HNet.a(b), w: big ? 1 : 0 }); },
  /* ---- 1 ---- */
  dive() {
    const P = Player, e = R.camera.position.clone(), f = P.forward(), far = this.city() ? 48 : 24; if (this.q < 6) { Sfx.deny(); UI.toast('Not enough power. Hold 2 on a light, a car or a wall.', '', 2000); return; } let to = null, out = null; const s = (() => { let b = null, bs = 0.12; for (const l of RHX.lamps()) { if (!RHX.live(l)) continue; const v = l.p.clone().sub(e), d = v.length(); if (d > far) continue; const a = Math.acos(clamp(v.dot(f) / d, -1, 1)); if (a < bs && !PSweep.world(e, v.divideScalar(d), d - 0.6)) { bs = a; b = l; } } return b; })();
    if (s) { out = s.p.clone(); to = V3(s.p.x, 0, s.p.z); to.addScaledVector(V3(f.x, 0, f.z).normalize(), 0.5); to.y = s.p.y - 2.2; if (!RHX.stand(to)) to = null; } if (!to) { const w = PSweep.world(e, f, far); if (w) { out = w.p.clone(); const car = w.b.car; if (w.n.y > 0.6 && !car) { to = w.p.clone(); } else if (car) { const v = V3(f.x, 0, f.z).normalize(); for (const k of [3.2, -2.6]) { const q = V3(car.pos.x + v.x * k, 0, car.pos.z + v.z * k); q.y = RHX.ground(q.x, (car.y || 0) + 1, q.z); if (RHX.stand(q)) { to = q; break; } } } else { const q = w.p.clone().addScaledVector(w.n, 0.62); q.y = Math.max(RHX.ground(q.x, q.y + 0.2, q.z), q.y - 1.3); if (RHX.stand(q)) to = q; } } }
    if (!to || to.distanceTo(P.pos) < 1.2) { Sfx.deny(); UI.toast('Aim at a wall, a street light or a car.', '', 1600); return; } if (typeof Pilot !== 'undefined' && Pilot.on && Pilot.C && to.distanceTo(Pilot.B.pos) > Pilot.C.r - 2) { Sfx.deny(); UI.toast('Too far from your body.', '', 1500); return; }
    to.y = Math.max(to.y, RHX.ground(to.x, to.y + 0.6, to.z)) + 0.02; StandCtl.cd.rh1 = 3.5; this.use(7); this.mode = 'dive'; const a = P.pos.clone(); this.M = { t: 0, a, to, dur: clamp(0.14 + a.distanceTo(to) / 110, 0.16, 0.5) }; this.act = 6; this.hidden = true; RHS.dive(null); RHUI.wash(this.M.dur * 1000); const c0 = a.clone().add(V3(0, 1.1, 0)); RHB.arc(c0, out || to, { w: 0.035, f: 3, t: 0.4 }); RHB.sparks(c0, 12, 5); HNet.emit({ k: 'rhd', a: HNet.a(c0), b: HNet.a(out || to), p: HNet.a(to) }); this.tell('dv', 'Aim at walls, street lights, roofs and cars to travel through them.', 3600);
  },
  tickDive(dt) {
    const M = this.M, P = Player; M.t += dt; const u = clamp(M.t / M.dur, 0, 1); P.vel.set(0, 0, 0); if (StandCtl.vm) StandCtl.vm.root.visible = false; if (u < 1) { P.pos.lerpVectors(M.a, M.to, smooth(u)); if (P.fallY != null) P.fallY = P.pos.y; if (Math.random() < dt * 40) RHB.sparks(P.pos.clone().add(V3(0, 1, 0)), 2, 2); return; }
    P.pos.copy(M.to); P.vel.set(0, 0, 0); if (P.fallY != null) P.fallY = P.pos.y; if (StandCtl.model) StandCtl.model.root.position.copy(M.to); const c = M.to.clone().add(V3(0, 1, 0)); RHB.sparks(c, 16, 5); FX.ring(c, '#9fdcff', 1.8, 0.28); RHS.zap(null); for (const x of G3.near(M.to, 3)) if (SXPB.foe(x)) { G3.hurt(x, (G3.isP(x) ? 12 : 24) * this.pw(), { stun: 0.7, kind: 'shock', push: XG.push(x, V3(x.pos.x - M.to.x, 0, x.pos.z - M.to.z).normalize(), 2) }); RHB.arc(c, G3.chest(x), { f: 1 }); } this.mode = null; this.M = null; this.act = 1; this.actT = 0.2; this.hidden = false; if (StandCtl.vm) StandCtl.vm.root.visible = true;
  },
  /* ---- 2 ---- */
  drain(dt) {
    const s = RHX.source(); if (!s) { if (this.dr > 0 || Input.pressed('Ability2')) { if (!(this.ndT > performance.now())) { this.ndT = performance.now() + 1600; UI.toast('Nothing with power in front of you.', '', 1300); Sfx.deny(); } } this.dr = 0; this.act = 0; return; } this.dr += dt; this.act = 2; this.actT = 0.2; const body = s.kind === 'body', rate = s.kind === 'light' ? 34 : s.kind === 'car' ? 30 : s.kind === 'wall' ? 20 : 15; this.q = Math.min(this.mx, this.q + rate * dt);
    if ((this.dt0 -= dt) <= 0) { this.dt0 = 0.15; const m = StandCtl.model, h2 = m && m.j ? (this.side = -this.side) > 0 ? m.j.handL : m.j.handR : null, b = h2 ? h2.getWorldPosition(V3()) : Player.pos.clone().add(V3(0, 1.2, 0)); RHB.arc(s.p, b, { w: 0.032, f: 2, t: 0.26, c: '#ffc02a' }); if (Math.random() < 0.5) RHB.sparks(s.p, 2, 2); this.send(s.p, b); RHS.hum(null, 0.8); if (body) { const x = s.o; G3.hurt(x, G3.isP(x) ? 2 : 6, { stun: 0.3, kind: 'shock' }); } else if (s.kind === 'car') { const c = s.o; if (c.driver === 'ai' && c.vel) c.vel.multiplyScalar(0.8); c._rhq = (c._rhq || 0) + 0.15; } else if (s.kind === 'light') { const l = s.o; l._rhq = (l._rhq || 0) + 0.15; if (l._rhq > 1.1) { l._rhq = 0; RHX.off(l, 40); RHB.sparks(l.p, 10, 3); RHS.zap(l.p); HNet.emit({ k: 'rhl', p: HNet.a(l.p) }); } } } if (this.q >= this.mx && !this.told.full) this.tell('full', 'Full power. It hits more than twice as hard like this.', 3000);
  },
  /* ---- 3 ---- */
  grab() {
    const x = KCK.aim(5.2); if (!x) { Sfx.deny(); UI.toast('Aim at someone within 5 metres.', '', 1500); return; } if (this.q < 10) { Sfx.deny(); UI.toast('Not enough power. Hold 2 on a light, a car or a wall.', '', 2000); return; } StandCtl.cd.rh3 = 15; this.use(12); this.mode = 'grab'; this.M = { t: 0, x, pl: G3.isP(x), p: x.pos.clone(), y: Math.atan2(Player.pos.x - x.pos.x, Player.pos.z - x.pos.z) }; this.act = 3; Sfx.whoosh(); StandCtl.noise();
  },
  tickGrab(dt) {
    const M = this.M, x = M.x; M.t += dt; if (!x.pos || (x.dead && !M.out)) { this.show(x); this.mode = null; this.M = null; this.act = 0; return; } const up = V3(0, 1.1, 0);
    if (M.t < 0.4) { G3.hold(x, M.p, M.y, 0.5); if ((M.z = (M.z || 0) - dt) <= 0) { M.z = 0.1; RHB.arc(G3.chest(x).add(V3(rand(-0.4, 0.4), rand(-0.6, 0.6), rand(-0.4, 0.4))), G3.chest(x), { f: 1, j: 0.9 }); RHS.zap(x.pos, 0.6); } return; }
    if (!M.to) { const e = R.camera.position.clone(), f = Player.forward(), w = PSweep.world(e, f, 24), n = w ? w.n : f.clone().negate(), q = w ? w.p.clone().addScaledVector(w.n, 0.7) : e.clone().addScaledVector(f, 24); const g = RHX.ground(q.x, q.y + 0.3, q.z); q.y = clamp(q.y - 1.1, g + 0.02, Math.max(g + 0.02, M.p.y + 7)); if (!RHX.stand(q)) q.copy(M.p); M.to = q; M.n = n; M.d = clamp(0.16 + q.distanceTo(M.p) / 70, 0.18, 0.5); this.act = 6; G3.hurt(x, (M.pl ? 14 : 24) * this.pw(), { kind: 'shock' }); RHB.arc(M.p.clone().add(up), w ? w.p : q, { w: 0.045, f: 4, t: 0.5 }); RHS.dive(x.pos); this.send(M.p.clone().add(up), q.clone().add(up), true); if (M.pl) HNet.emit({ k: 'rhv', to: x.peer }); else if (x.hum && x.hum.root && !x.dead) { x.hum.root.visible = false; M.hid = x; } }
    const u = clamp((M.t - 0.4) / M.d, 0, 1), c = M.p.clone().lerp(M.to, smooth(u)); if (u < 1) { if (!x.dead) G3.hold(x, c, M.y, 0.4); if (M.hid && M.hid.hum) M.hid.hum.root.visible = false; if (Math.random() < dt * 50) RHB.sparks(c.clone().add(up), 3, 2.5); return; }
    if (!M.out) { M.out = M.t; this.show(M.hid); M.hid = null; const o = M.to.clone().add(up), dir = V3(M.n.x, 0, M.n.z); if (dir.lengthSq() < 0.1) dir.set(rand(-1, 1), 0, rand(-1, 1)); dir.normalize(); G3.hurt(x, (M.pl ? 34 : 70) * this.pw(), { stun: 1.2, dir, force: 4, kind: 'shock' }); if (!x.dead) G3.release(x, { kb: dir.multiplyScalar(6.5).add(V3(0, 3.6, 0)) }); RHB.sparks(o, 20, 6); FX.ring(o, '#9fdcff', 2.6, 0.35); RHS.strike(o); for (const y of G3.near(M.to, 4)) if (y !== x && SXPB.foe(y)) { RHB.arc(o, G3.chest(y), { f: 1 }); G3.hurt(y, (G3.isP(y) ? 12 : 28) * this.pw(), { stun: 0.6, kind: 'shock' }); } }
    if (M.t > M.out + 0.2) { this.mode = null; this.M = null; this.act = 0; }
  },
  /* ---- 4 ---- */
  encore() {
    if (this.q < 20) { Sfx.deny(); UI.toast('It needs at least 20% power to start.', '', 1800); return; } StandCtl.cd.rh4 = 45; this.mode = 'solo'; this.M = { t: 0, n: 0, p: Player.pos.clone() }; this.act = 4; RHS.solo(null); RHX.zone(Player.pos, 42, 12); this.q = this.mx; HNet.emit({ k: 'rhe', p: HNet.a(Player.pos) }); FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(StandCtl.fwd(), 3.4), 'ENCORE', '#ffd75a', 0.36, 1.4); StandCtl.noise();
  },
  tickSolo(dt) {
    const M = this.M, B = 0.178; M.t += dt; const b = Math.floor(M.t / B); this.q = clamp(100 - Math.max(0, M.t - 0.4) * 17, 40, 100); if (M.t > 2.75 && this.act !== 5) this.act = 5;
    const due = M.n < 3 ? 2 + M.n * 3 : 11 + (M.n - 3); if (b >= due && M.n < 10) { M.n++; const o = Player.pos, L = G3.near(o, 17).filter(x => SXPB.foe(x)).sort((p, q) => (M.hits && M.hits.get(p) || 0) - (M.hits && M.hits.get(q) || 0) || p.pos.distanceTo(o) - q.pos.distanceTo(o)), x = L[0]; (M.hits || (M.hits = new Map())); let p; if (x) { M.hits.set(x, (M.hits.get(x) || 0) + 1); p = x.pos.clone(); G3.hurt(x, G3.isP(x) ? 17 : 46, { stun: 0.8, kind: 'shock', force: 2 }); } else { const a = rand(0, TAU), d = rand(5, 13); p = V3(o.x + Math.cos(a) * d, o.y, o.z + Math.sin(a) * d); p.y = RHX.ground(p.x, o.y + 1, p.z); } RHB.strike(p); HNet.emit({ k: 'rhs', p: HNet.a(p) }); if (this.city() && OpenWorld.shake) OpenWorld.shake(0.22); Player.kick -= 0.012; }
    if (M.t > 3.75) { const o = Player.pos.clone().add(V3(0, 0.1, 0)); FX.ring(o, '#ffd75a', 9, 0.6); for (const x of G3.near(Player.pos, 8)) if (SXPB.foe(x)) { G3.hurt(x, G3.isP(x) ? 20 : 50, { stun: 1.1, kind: 'shock', push: XG.push(x, V3(x.pos.x - o.x, 0, x.pos.z - o.z).normalize(), 5) }); RHB.arc(o.clone().add(V3(0, 1.2, 0)), G3.chest(x), { f: 2, w: 0.03 }); } RHS.strike(null); this.mode = null; this.M = null; this.act = 0; }
  },
  /* ---- F ---- */
  hotwire() {
    const e = R.camera.position, f = Player.forward(); if (this.q < 12) { Sfx.deny(); UI.toast('Not enough power. Hold 2 on a light, a car or a wall.', '', 2000); return; }
    if (this.city()) {
      let b = null, bs = 9; for (const c of Traffic.cars) { if (c.disposed || c.wreck || c === OpenWorld.car || c.driver === 'player' || (typeof MPCars !== 'undefined' && MPCars.following(c))) continue; const v = V3(c.pos.x - e.x, (c.y || 0) + 0.7 - e.y, c.pos.z - e.z), d = v.length(); if (d > 34) continue; const a = Math.acos(clamp(v.dot(f) / d, -1, 1)); if (a > 0.12 + 2.2 / Math.max(3, d)) continue; const s = a + d * 0.006; if (s < bs) { const w = PSweep.world(e.clone(), v.clone().divideScalar(d), d); if (w && w.b.car !== c && w.t < d - 3) continue; bs = s; b = c; } } if (!b) { b = Traffic.cars.filter(c => !c.disposed && !c.wreck && c !== OpenWorld.car && c.driver !== 'player' && !(typeof MPCars !== 'undefined' && MPCars.following(c)) && Math.hypot(c.pos.x - Player.pos.x, c.pos.z - Player.pos.z) < 9).sort((p, q) => Math.hypot(p.pos.x - Player.pos.x, p.pos.z - Player.pos.z) - Math.hypot(q.pos.x - Player.pos.x, q.pos.z - Player.pos.z))[0] || null; } if (!b) { Sfx.deny(); UI.toast('No car close enough. Look at one within 30 metres.', '', 1800); return; }
      StandCtl.cd.rhf = 14; this.use(14); this.act = 7; this.actT = 0.6; const h2 = StandCtl.model ? StandCtl.model.j.handR.getWorldPosition(V3()) : Player.pos.clone().add(V3(0, 1.2, 0)), p = V3(b.pos.x, (b.y || 0) + 0.8, b.pos.z); RHB.arc(h2, p, { w: 0.03, f: 3, t: 0.4 }); RHB.sparks(p, 16, 5); RHS.strike(p); this.send(h2, p, true); b.driver = null; b.ai = null; b.parkBrake = false; b.lastHitByPlayer = true; b.touched = true; if (b.spot) b.spot.used = true; b._rhc = { t: 0, hit: new Set() }; if (!this.cars.includes(b)) this.cars.push(b); if (typeof MPCars !== 'undefined' && MPCars.live()) { if (!b.sid) MPCars.drop(b); MPCars.mine.set(b, performance.now() + 6000); } this.tell('hw', 'The car drives where you look. It goes off when it hits something.', 3600); StandCtl.noise(); return;
    }
    const W = World.cur, L = W && W.cams ? W.cams.filter(c => !c.dead && !Stealth.camOff(c) && c.head.getWorldPosition(V3()).distanceTo(e) < 14) : []; if (!L.length) { Sfx.deny(); UI.toast('No cars or cameras near you to run current through.', '', 1800); return; } StandCtl.cd.rhf = 14; this.use(14); this.act = 5; this.actT = 0.6; const o = StandCtl.model ? StandCtl.model.root.position.clone().add(V3(0, 1.6, 0)) : e.clone(); for (const c of L) { const p = c.head.getWorldPosition(V3()); RHB.arc(o, p, { f: 2, w: 0.02, t: 0.35 }); RHX.cam(c, 22); HNet.emit({ k: 'rhk', i: c.i, s: 22 }); } UI.toast(L.length === 1 ? 'One camera is dead for 20 seconds.' : `${L.length} cameras are dead for 20 seconds.`, 'gold', 2400);
  },
  tickCars(dt) {
    for (let i = this.cars.length - 1; i >= 0; i--) {
      const c = this.cars[i], Q = c._rhc; if (!Q) { this.cars.splice(i, 1); continue; } Q.t += dt; const end = boom => { this.cars.splice(i, 1); c._rhc = null; if (c.disposed) return; c.vel.multiplyScalar(0.35); c.parkBrake = true; const p = V3(c.pos.x, (c.y || 0) + 0.7, c.pos.z); RHB.sparks(p, 22, 7); FX.ring(p, '#9fdcff', 4, 0.4); RHS.strike(p); for (const x of G3.near(p, 5.2)) if (SXPB.foe(x)) { RHB.arc(p, G3.chest(x), { f: 1 }); G3.hurt(x, (G3.isP(x) ? 15 : 36), { stun: 0.9, kind: 'shock' }); } HNet.emit({ k: 'rhs', p: HNet.a(p), c: 1 }); if (boom && !c.wreck) c.hit(c.T.hp * 0.45, p, { byPlayer: true, crash: true }); };
      if (c.disposed || c.wreck || c === OpenWorld.car || c.driver) { this.cars.splice(i, 1); c._rhc = null; continue; } if (typeof MPCars !== 'undefined' && MPCars.live()) MPCars.mine.set(c, performance.now() + 2500);
      const e = R.camera.position, f = Player.forward(), r0 = StandCtl.id === 'rhc' ? G3.ray(46, 1.3) : null; if (r0 && r0.x && !Q.hit.has(r0.x)) { Q.x = r0.x; Q.xt = 1.1; } if (Q.xt > 0) Q.xt -= dt; const w = StandCtl.id === 'rhc' ? PSweep.world(e.clone(), f, 60) : null, at = Q.x && Q.xt > 0 && !Q.x.dead && !Q.hit.has(Q.x) ? Q.x.pos : null, aim = at ? at : w && w.b.car !== c ? w.p : e.clone().addScaledVector(f, 60), dx = aim.x - c.pos.x, dz = aim.z - c.pos.z, want = Math.atan2(dx, dz); const sp = Math.hypot(c.vel.x, c.vel.z); if (Q.t < 0.25) continue; const dy = angDiff(c.yaw, want); c.yaw += clamp(dy * 3, -1, 1) * (Math.abs(dy) > 0.6 ? 3.6 : 2.2) * dt; const v = Math.min(Math.abs(dy) > 0.7 ? 5 : 26, Math.max(Q.v || 4, 4) + 19 * dt), gone = Q.lp ? Math.hypot(c.pos.x - Q.lp.x, c.pos.z - Q.lp.z) : 9; Q.lp = c.pos.clone(); Q.st = gone < (Q.v || 0) * dt * 0.4 ? (Q.st || 0) + dt : 0; if (Q.v > 7 && (sp < Q.v * 0.45 || Q.st > 0.12)) { end(Q.v > 11); continue; } Q.v = v; c.vel.set(Math.sin(c.yaw) * v, 0, Math.cos(c.yaw) * v); c.vf = v; c.vr = 0; c.yawRate = 0;
      if ((Q.z = (Q.z || 0) - dt) <= 0) { Q.z = 0.12; const p = c.toWorld ? V3(c.pos.x + rand(-1, 1), (c.y || 0) + rand(0.4, 1.4), c.pos.z + rand(-1, 1)) : c.pos; RHB.arc(p, p.clone().add(V3(rand(-1.2, 1.2), rand(-0.6, 0.9), rand(-1.2, 1.2))), { w: 0.014, t: 0.2 }); }
      for (const x of G3.near(c.pos, 3.4)) { if (Q.hit.has(x) || Math.abs(x.pos.y - (c.y || 0)) > 2.2) continue; const a = x.pos.x - c.pos.x, b = x.pos.z - c.pos.z, s = Math.sin(c.yaw), k = Math.cos(c.yaw), al = a * s + b * k, la = Math.abs(a * k - b * s); if (Math.abs(al) > c.T.len / 2 + 0.6 || la > (c.T.w || 1.8) / 2 + 0.5) continue; Q.hit.add(x); const d = V3(s, 0, k); G3.hurt(x, G3.isP(x) ? 56 : 30, { stun: 1, dir: d, force: 8, push: XG.push(x, d, 8), kind: 'shock' }); if (!G3.isP(x) && !x.dead) G3.release(x, { kb: d.multiplyScalar(9).add(V3(0, 4, 0)) }); RHB.sparks(G3.chest(x), 10, 5); RHS.strike(x.pos); }
      if (Q.t > 5.5) end(false);
    }
  },
  /* ---- sneaking ---- */
  casing() {
    if (!Input.pressed('Ability3')) return; const cd = StandCtl.cd, W = World.cur; if ((cd.rhk || 0) > 0) { Sfx.deny(); return; } if (typeof Heist === 'undefined' || !Heist.active || !W || !W.cams) { UI.toast('No cameras here.', '', 1600); Sfx.deny(); return; } const e = R.camera.position; let b = null, bd = 18; for (const c of W.cams) { if (Stealth.camOff(c)) continue; const p = c.head.getWorldPosition(V3()), d = p.distanceTo(e); if (d < bd && losClear(e, p.clone().add(V3(0, -0.12, 0)))) { bd = d; b = c; } } if (!b) { UI.toast('Get within sight of a working camera first.', '', 1800); Sfx.deny(); return; } cd.rhk = 18; RHX.cam(b, 30); HNet.emit({ k: 'rhk', i: b.i, s: 30 }); UI.toast('A little current down the cable. That camera is blind for 30 seconds.', 'gold', 2600);
  },
  onDamage(d) { if (!StandCtl.summoned) return d; return this.iframes() ? 0 : d; },
  always(dt) {
    if (this.q < this.mx && !this.mode) this.q = Math.min(this.mx, this.q + (StandCtl.summoned ? 0.8 : 2) * dt); if (this.cars.length) this.tickCars(dt); if (!StandCtl.summoned && this.mode) this.reset(); if (typeof Pilot !== 'undefined' && Pilot.on) { const p = Pilot.S.pos; if (StandCtl.id === 'rhc' && p && typeof Sea !== 'undefined' && this.wet(p)) { this.q = 0; UI.toast('The sea swallowed the current. Red Hot Chili Pepper is scattered.', 'red', 3000); RHB.sparks(p.clone().add(V3(0, 0.5, 0)), 24, 6); RHS.strike(p); StandCtl.desummon(true); } return; } if (StandCtl.summoned && typeof Sea !== 'undefined' && (Sea.swimming || Sea.wading > 0.7)) { this.q = 0; UI.toast('The water swallowed the current. Red Hot Chili Pepper is scattered.', 'red', 3000); RHS.strike(null); RHB.sparks(Player.pos.clone().add(V3(0, 0.6, 0)), 20, 6); StandCtl.desummon(); }
  },
  wet(p) { if (!this.city() || !Sea.surfaceAt) return false; const y = Sea.surfaceAt(p.x, p.z); return y != null && p.y < y - 0.2; },
  preMove() { if (!StandCtl.summoned) return; if (this.mode) { Player.vel.x = 0; Player.vel.z = 0; if (this.mode === 'dive') Player.vel.y = 0; } },
  tick(dt) { if (this.actT > 0 && (this.actT -= dt) <= 0 && !this.mode && !this.dr) this.act = 0; if (this.mode === 'dive') this.tickDive(dt); else if (this.mode === 'grab') this.tickGrab(dt); else if (this.mode === 'solo') this.tickSolo(dt); StandCtl.act = this.act; const m = StandCtl.model; if (m && m.charge && Math.abs((m.cq == null ? -9 : m.cq) - this.q) > 1.5) { m.cq = this.q; m.charge(clamp(this.q / 70, 0, 1)); } if (m && this.q > 60 && Math.random() < dt * 1.6) { const J = m.j, a = J[pick(['handL', 'handR', 'elL', 'elR', 'head', 'shL', 'shR', 'kneeL'])].getWorldPosition(V3()), b = a.clone().add(V3(rand(-0.4, 0.4), rand(-0.4, 0.4), rand(-0.4, 0.4))); RHB.arc(a, b, { w: 0.006, t: 0.16, j: 0.8 }); } },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return; const f = S.fwd(), M = this.M; m.root.visible = !this.hidden && !(this.mode === 'grab' && M && M.to && !M.out); m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
    if (this.mode === 'grab' && M && M.p) { const b = M.to && M.out ? M.to : M.p, d = V3(Player.pos.x - M.p.x, 0, Player.pos.z - M.p.z).normalize(); m.root.position.lerp(b.clone().addScaledVector(d, 0.62), M.to ? 1 : 1 - Math.exp(-24 * dt)); m.root.rotation.set(0, Math.atan2(-d.x, -d.z), 0); return; }
    if (this.mode === 'solo') { const p = Player.pos.clone().addScaledVector(f, 2.3).addScaledVector(SK.right(f), -1.15); p.y = Math.max(RHX.ground(p.x, Player.pos.y + 0.6, p.z), Player.pos.y - 1) + (this.act === 5 ? 0.5 : 0); m.root.position.lerp(p, 1 - Math.exp(-9 * dt)); m.root.rotation.set(0, Math.atan2(-f.x, -f.z) + 0.5, 0); return; }
    if (standFrontAct('rhc', S.act)) { const Q = standFrontSpot(Player.pos, f); m.root.position.lerp(Q.p, 1 - Math.exp(-22 * dt)); m.root.rotation.set(0, Q.yaw, 0); return; } m.root.rotation.x = 0; S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { if (m === StandCtl.model) m.side = this.side; RHM.pose(m, act, t, Pose3.dt(m, t)); },
  vm(dt) { const S = StandCtl, solo = this.mode === 'solo'; RHG.vm(solo && !(typeof Pilot !== 'undefined' && Pilot.on), S.t); standOwnHands(S.vm, standFrontAct('rhc', S.act), S.act, S.t); void dt; }
};
Object.assign(KITS, { rhc: RHK });
if (!ARROW_POOL.includes('rhc')) ARROW_POOL.push('rhc');
if (typeof BORROW !== 'undefined') BORROW.rhc = { name: 'Wire dive', start() { RHK.q = Math.max(RHK.q, 20); RHK.dive(); return RHK.mode === 'dive' ? { t: 0, act: 6 } : null; }, tick(s, dt) { s.t += dt; if (RHK.mode === 'dive') RHK.tickDive(dt); return RHK.mode !== 'dive' || s.t > 1; } };
if (typeof PSense !== 'undefined') PSense.rhc = function (dt) {
  const o = Pilot.S.pos; let n = 0; for (const l of RHX.lamps()) { if (!RHX.live(l)) continue; const d = l.p.distanceTo(o); if (d > 70) continue; n++; if (n < 26) this.mark('glow', l.p, '#ffd75a', 0.5, this.fade(d, 70) * 0.8); } if (RHK.city()) { let k = 0; for (const c of Traffic.cars) { if (c.disposed || c.wreck) continue; const d = Math.hypot(c.pos.x - o.x, c.pos.z - o.z); if (d > 60) continue; n++; if (++k < 18) this.mark('glow', V3(c.pos.x, (c.y || 0) + 0.8, c.pos.z), '#58c8ff', 0.55, this.fade(d, 60) * 0.7); } } else { const W = World.cur; if (W && W.cams) for (const c of W.cams) { if (c.dead || Stealth.camOff(c)) continue; const p = c.head.getWorldPosition(V3()), d = p.distanceTo(o); if (d < 40) { n++; this.mark('glow', p, '#58c8ff', 0.4, this.fade(d, 40)); } } } for (const B of this.people(dt, 24)) this.mark('glow', G3.chest(B.x), '#ff9a5a', 0.34, this.fade(B.d, 24) * 0.5); return `Power ${Math.round(RHK.q)}% · ${n} thing${n === 1 ? '' : 's'} with current in reach`;
};

/* ======================= for everyone else ======================= */
HNet.on.rha = d => { const a = HNet.v(d.a), b = HNet.v(d.b); if (!a || !b || a.distanceTo(Player.pos) > 70 || a.distanceTo(b) > 60) return; RHB.arc(a, b, d.w ? { w: 0.04, f: 4, t: 0.42 } : { w: 0.018, f: 1, t: 0.22 }); RHS.zap(a, d.w ? 1 : 0.5); if (d.w) RHB.sparks(b, 12, 5); };
HNet.on.rhd = (d, peer, rp) => { const a = HNet.v(d.a), b = HNet.v(d.b), p = HNet.v(d.p); if (!a || !b || !p || !rp || a.distanceTo(Player.pos) > 110 || a.distanceTo(b) > 70) return; RHB.arc(a, b, { w: 0.035, f: 3, t: 0.4 }); RHB.sparks(a, 12, 5); RHS.dive(a); rp._rhh = 0.16 + a.distanceTo(p) / 110; XG.later(rp._rhh, () => { RHB.sparks(p.clone().add(V3(0, 1, 0)), 14, 5); RHS.zap(p); rp.pos.copy(p); if (rp.net && rp.net.copy) rp.net.copy(p); }); };
HNet.on.rhl = d => { const p = HNet.v(d.p), l = p && RHX.at(p); if (l) { RHX.off(l, 40); RHB.sparks(l.p, 8, 3); } };
HNet.on.rhv = d => { if (d.to !== HNet.me() || Player.downed) return; RHUI.wash(650); RHS.dive(null); };
HNet.on.rhe = (d, peer, rp) => { const p = HNet.v(d.p); if (!p || p.distanceTo(Player.pos) > 130) return; RHS.solo(p); RHX.zone(p, 42, 12); FX.text(p.clone().add(V3(0, 2.6, 0)), 'ENCORE', '#ffd75a', 0.5, 1.6); void rp; };
HNet.on.rhs = d => { const p = HNet.v(d.p); if (!p || p.distanceTo(Player.pos) > 90) return; if (d.c) { RHB.sparks(p, 22, 7); FX.ring(p, '#9fdcff', 4, 0.4); RHS.strike(p); } else RHB.strike(p); };
HNet.on.rhk = d => { const W = World.cur, c = W && W.cams && W.cams[d.i | 0]; if (c && !c.dead) RHX.cam(c, clamp(+d.s || 0, 0, 40)); };

/* ======================= wiring ======================= */
{
  const warn = e => { if (!RHK._w || performance.now() - RHK._w > 4000) { RHK._w = performance.now(); console.warn('chili pepper', e); } };
  const mk0 = makeStand; makeStand = function (id, sk) { return STANDS[id] && STANDS[id].feat === 'rhc9' ? RHM.model(id, sk) : mk0(id, sk); };
  const gf0 = Game.frame; Game.frame = function (dt) { const r = gf0.apply(this, arguments), d = Math.min(dt, 0.05); try { RHX.update(d); RHUI.bar(d); if (RHK.cars.length && !(StandCtl.id === 'rhc')) RHK.tickCars(d); } catch (e) { warn(e); } return r; };
  // a block without power is a darker block
  const rr0 = R.render; R.render = function () { const k = RHX.dk; if (!k) return rr0.apply(this, arguments); const r = R.renderer, e = r.toneMappingExposure; r.toneMappingExposure = e * (1 - 0.42 * k); try { return rr0.apply(this, arguments); } finally { r.toneMappingExposure = e; } };
  if (typeof Stealth !== 'undefined' && Stealth.camOff) { const c0 = Stealth.camOff; Stealth.camOff = function (c) { return c0.apply(this, arguments) || ((RHX.cams.size > 0 || RHX.Z.length > 0) && RHX.camOff(c)); }; }
  const wipe = () => { try { RHK.reset(); RHX.clear(); for (const c of RHK.cars) c._rhc = null; RHK.cars.length = 0; } catch (e) { warn(e); } };
  const sw0 = Game.setWorld; Game.setWorld = function () { wipe(); RHK.q = Math.max(RHK.q, 70); return sw0.apply(this, arguments); };
  const clr0 = SK.clear; SK.clear = function () { RHK.reset(); return clr0.apply(this, arguments); };
  const ds0 = StandCtl.desummon; StandCtl.desummon = function () { if (this.id === 'rhc' && this.summoned) RHK.reset(); return ds0.apply(this, arguments); };
  const iv0 = SK.invisT; SK.invisT = function (t) { return iv0.call(this, t) || !!(t.local && RHK.mode === 'dive'); };
  if (typeof StandPvp !== 'undefined') { const up0 = StandPvp.update; StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.kit === 'rhc') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); }; }
  const pr0 = SK.presence; SK.presence = function () { const X = pr0.apply(this, arguments); if (StandCtl.id !== 'rhc') return X; if (StandCtl.summoned) X.rhq = Math.round(RHK.q / 10); if (RHK.mode === 'solo') X.rhg = 1; if ((RHK.mode === 'grab' || RHK.mode === 'solo') && StandCtl.model) { const p = StandCtl.model.root.position; X.rhx = [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +StandCtl.model.root.rotation.y.toFixed(2)]; } return X; };
  const ru0 = RemotePlayer.prototype.update; RemotePlayer.prototype.update = function (dt) {
    const r = ru0.apply(this, arguments), X = this.X || {}; try {
      if (this._rhh > 0) { this._rhh -= dt; const v = this._rhh <= 0; this.root.visible = v; if (this.stand) this.stand.root.visible = v; } const m = this.stand; if (m && m.kind === 'rhc') { if (m.charge && X.rhq != null && m.cq !== X.rhq) { m.cq = X.rhq; m.charge(clamp(X.rhq / 7, 0, 1)); } const a = X.rhx; if (Array.isArray(a) && a.length === 4 && a.every(Number.isFinite) && Math.hypot(a[0] - this.pos.x, a[2] - this.pos.z) < 30) { this._rx = (this._rx || m.root.position.clone()).lerp(V3(a[0], a[1], a[2]), 1 - Math.exp(-18 * dt)); m.root.position.copy(this._rx); m.root.rotation.set(0, a[3], 0); } else this._rx = null; }
      if (X.rhg) { RHG.wear(this, true); this._rg = 1; } else if (this._rg) { this._rg = 0; RHG.wear(this, false); this.hum.j.head.rotation.x = 0; }
    } catch (e) { warn(e); } return r;
  };
  if (typeof Heist !== 'undefined') { const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) wipe(); return r; }; }
  const ox0 = OpenWorld.exit; OpenWorld.exit = function () { wipe(); return ox0.apply(this, arguments); };
  const tg0 = SK.tag; SK.tag = function () { let s = ''; if (StandCtl.id === 'rhc' && StandCtl.summoned) { if (RHK.mode === 'solo') s = 'ENCORE'; else if (RHK.dr > 0.1) s = `DRAINING · ${Math.round(RHK.q)}%`; else if (RHK.q < 25) s = `LOW POWER · ${Math.round(RHK.q)}% · hold 2 on a light, a car or a wall`; } if (!s) return tg0.apply(this, arguments); const el = this.ui().tag; if ($('#hud').hidden) { el.style.display = 'none'; return; } el.style.display = 'block'; if (el.textContent !== s) el.textContent = s; };
  if (typeof STAND_CALLS !== 'undefined') STAND_CALLS.rhc = ['red hot chili pepper', 'red hot chili peppers', 'chili pepper', 'reddo hotto chiri peppaa', 'レッド ホット チリ ペッパー', 'レッドホットチリペッパー', 'チリペッパー'];
}
