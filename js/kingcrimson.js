'use strict';
/* =====================================================================
   kingcrimson.js: KING CRIMSON (Pinnacle).
   It doesn't punch fast. It doesn't need to. It looks a few seconds
   ahead, cuts those seconds out of the world, and is standing behind
   you when they're gone.
     M1 Chop. One heavy blow at a time.
     1  Donut: an arm straight through them.
     2  Epitaph: for six seconds you see where everyone is about to be.
        The next three hits were never going to land, and your next chop
        is worth two.
     3  Blood blind: a flick of your own blood in their eyes.
     4  Erase time: the world falls away. Everybody keeps walking and
        remembers none of it. Nothing can touch you. Click to end it
        with one blow.
     F  Skip: half a second, gone. You were in front, now you're behind.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.kc = {
  name: 'King Crimson', rarity: 'pinnacle', pal: ['#b81436', '#b8b2c8', '#63d24a'], feat: 'kc9', kit: 'kc', cry: 'KING CRIMSON', ability: 'Time Erasure', stealthOk: false,
  front: [1, 2, 3, 4, 5, 7], lift: 0,
  desc: 'It sees the future and cuts out the parts it doesn\'t like. Click: one heavy chop at a time. 1 Donut: an arm straight through whoever you aim at. 2 Epitaph: for six seconds you see where everyone is about to be, the next three hits miss you, and your next chop counts twice. 3 Blood Blind: a flick of your own blood in their eyes. 4 Erase Time: for six seconds the world falls away. Everyone keeps moving and remembers nothing, nobody can see or touch you, and a click ends it with one enormous blow. F Skip: half a second is gone, and you are behind them.'
};
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.kc = '#c81f3f';
if (typeof PILOT !== 'undefined') PILOT.kc = { r: 5, eye: 1.8, H: 1.9, back: 1.0, need: { Ability2: 'Epitaph shows the future to you, not to your Stand. Go back first.', Ability4: 'Only you can step out of time. Go back first.', KeyF: 'Only you can step out of time. Go back first.' }, hello: 'King Crimson is strong but close. It can only go five metres.' };
if (typeof PFP !== 'undefined') PFP.kc = { hold: 'open' };

/* ======================= the look ======================= */
const KCM = {
  mats(standId, skinId) {
    const M = standMats(standId, skinId), p = M.pal, std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.42, metalness: 0.05 }, o || {}));
    return {
      M, pal: p, red: std(p[0], { roughness: 0.34, emissive: p[0], emissiveIntensity: 0.16 }), redD: std(SF.mix(p[0], '#1a0210', 0.55), { roughness: 0.5 }),
      lace: std(SF.mix(p[1], '#ffffff', 0.45), { roughness: 0.35, emissive: '#8a8494', emissiveIntensity: 0.22 }),
      sil: std(p[1], { roughness: 0.3, metalness: 0.28, emissive: p[1], emissiveIntensity: 0.07, side: THREE.DoubleSide }), silD: std(SF.mix(p[1], '#3b3550', 0.5), { roughness: 0.4, metalness: 0.35, side: THREE.DoubleSide }), gun: std(SF.mix(p[1], '#2b2740', 0.68), { roughness: 0.36, metalness: 0.45 }),
      face: std(SF.mix(p[1], '#c8b8cc', 0.35), { roughness: 0.45 }), faceD: std(SF.mix(p[1], '#5d4d68', 0.6), { roughness: 0.6 }), yel: std('#d8b25a', { roughness: 0.35, metalness: 0.3 }),
      pink: std('#ee93b4', { roughness: 0.4, emissive: '#6a2440', emissiveIntensity: 0.25 }), pinkD: std('#a14b70', { roughness: 0.5 }), gem: std(p[2], { roughness: 0.16, emissive: p[2], emissiveIntensity: 0.5 }), eye: std(p[2], { roughness: 0.14, emissive: p[2], emissiveIntensity: 0.75 }), white: std('#f6f3ee', { roughness: 0.3 }), ink: std('#120812', { roughness: 0.7 })
    };
  },
  at(prof, y) { for (let i = 1; i < prof.length; i++) if (y <= prof[i][0]) { const a = prof[i - 1], b = prof[i], u = clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1); return lerp(a[1], b[1], smooth(u) * 0.5 + u * 0.5); } return prof[prof.length - 1][1]; },
  /* a limb turned on a lathe: prof is [height, radius] from the bottom up */
  limb(par, mat, prof, sx = 1, sz = 1, n = 24) { const P = [], y0 = prof[0][0], y1 = prof[prof.length - 1][0]; for (let i = 0; i <= 18; i++) { const y = lerp(y0, y1, i / 18); P.push(new THREE.Vector2(Math.max(0.001, this.at(prof, y)), y)); } const m = mesh(new THREE.LatheGeometry(P, n), mat, par); m.scale.set(sx, 1, sz); return m; },
  /* the raised diamond lattice, winding both ways round a limb */
  lace(par, mat, prof, n, turn, R, o = {}) {
    const y0 = o.y0 != null ? o.y0 : prof[0][0], y1 = o.y1 != null ? o.y1 : prof[prof.length - 1][0], sx = o.sx || 1, sz = o.sz || 1, N = 22;
    for (const d of [1, -1]) for (let i = 0; i < n; i++) { let L = []; const end = () => { if (L.length > 2) Buff.seam(par, mat, L, R, L.length * 2); L = []; }; for (let k = 0; k <= N; k++) { const u = k / N, y = lerp(y0, y1, u), a = (o.ph || 0) + i / n * TAU + d * turn * (u - 0.5) * TAU, r = this.at(prof, y) + R * 0.35, q = ((a + Math.PI) % TAU + TAU) % TAU - Math.PI; if (o.skip && o.skip(q, y)) { end(); continue; } L.push(V3(Math.sin(a) * r * sx, y, Math.cos(a) * r * sz)); } end(); }
  },
  /* a padded roll whose thickness follows k(0..1) */
  hose(par, mat, pts, R, k) { const c = new THREE.CatmullRomCurve3(pts), n = pts.length * 7, g = new THREE.TubeGeometry(c, n, R, 12, false), p = g.attributes.position, v = V3(); for (let i = 0; i <= n; i++) { const o = c.getPointAt(i / n), q = k(i / n); for (let j = 0; j <= 12; j++) { const a = i * 13 + j; v.fromBufferAttribute(p, a).sub(o).multiplyScalar(q).add(o); p.setXYZ(a, v.x, v.y, v.z); } } g.computeVertexNormals(); for (const e of [0, 1]) { const o = c.getPointAt(e), s = R * k(e); Buff.E(par, mat, o.x, o.y, o.z, s, s, s); } return mesh(g, mat, par); },
  ribbon(par, mat, A, B, n = 30) { const a = new THREE.CatmullRomCurve3(A), b = new THREE.CatmullRomCurve3(B), P = [], uv = [], I = []; for (let i = 0; i <= n; i++) { const p = a.getPoint(i / n), q = b.getPoint(i / n), m = p.clone().lerp(q, 0.5); m.x *= 1.1; m.z *= 1.08; [p, m, q].forEach((v, k) => { P.push(v.x, v.y, v.z); uv.push(i / n, k / 2); }); if (i < n) for (let k = 0; k < 2; k++) { const s = i * 3 + k; I.push(s, s + 3, s + 1, s + 1, s + 3, s + 4); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); return mesh(g, mat, par); },
  head(A, X, r) {
    const g = grp(A, 0, 0, 0), E = Buff.E, H = [[-1.02 * r, 0.5 * r], [-0.7 * r, 0.76 * r], [-0.2 * r, 0.92 * r], [0.4 * r, 1.0 * r], [0.9 * r, 1.02 * r], [1.14 * r, 0.96 * r], [1.28 * r, 0.8 * r], [1.35 * r, 0.001]]; this.limb(g, X.red, H, 0.95, 1.0, 30);
    this.lace(g, X.lace, H, 5, 0.46, 0.044 * r, { y0: -0.85 * r, y1: 1.2 * r, sx: 0.95, ph: Math.PI, skip: (a, y) => Math.abs(a) < (y > 0.4 * r ? 0.5 : 0.86) && y < 1.22 * r }); for (const s of [1, -1]) Buff.seam(g, X.lace, [V3(-0.7 * r, 1.2 * r, s * 0.42 * r), V3(-0.4 * r, 1.33 * r, s * 0.22 * r), V3(0, 1.365 * r, 0), V3(0.4 * r, 1.33 * r, -s * 0.22 * r), V3(0.7 * r, 1.2 * r, -s * 0.42 * r)], 0.042 * r, 14);
    // the long bare face
    E(g, X.face, 0, -0.3 * r, 0.24 * r, 0.72 * r, 0.96 * r, 0.8 * r); E(g, X.face, 0, -0.86 * r, 0.5 * r, 0.36 * r, 0.34 * r, 0.42 * r); for (const s of [1, -1]) { E(g, X.face, s * 0.36 * r, -0.2 * r, 0.64 * r, 0.3 * r, 0.26 * r, 0.26 * r, 0, 0, s * -0.4); }
    // nose, lips, clenched teeth, the black mark on the chin
    E(g, X.face, 0, -0.1 * r, 1.0 * r, 0.1 * r, 0.26 * r, 0.14 * r, 0.16); E(g, X.face, 0, -0.26 * r, 1.08 * r, 0.14 * r, 0.1 * r, 0.12 * r); for (const s of [1, -1]) E(g, X.faceD, s * 0.1 * r, -0.29 * r, 1.04 * r, 0.06 * r, 0.05 * r, 0.06 * r);
    E(g, X.ink, 0, -0.53 * r, 0.93 * r, 0.24 * r, 0.12 * r, 0.08 * r); for (let i = 0; i < 6; i++) for (const s of [1, -1]) mesh(roundedBox(0.07 * r, 0.085 * r, 0.05 * r, 0.015 * r), X.white, g, (i - 2.5) * 0.072 * r, (-0.53 + s * 0.046) * r, (1.0 - Math.abs(i - 2.5) * 0.012) * r);
    for (const s of [1, -1]) Buff.seam(g, X.faceD, [V3(-0.25 * r, (-0.53 + s * 0.03) * r, 0.93 * r), V3(-0.12 * r, (-0.53 + s * 0.125) * r, 1.01 * r), V3(0, (-0.53 + s * 0.11) * r, 1.04 * r), V3(0.12 * r, (-0.53 + s * 0.125) * r, 1.01 * r), V3(0.25 * r, (-0.53 + s * 0.03) * r, 0.93 * r)], 0.032 * r, 14);
    Buff.plate(g, X.ink, [[-0.12 * r, 0.06 * r], [0, 0.02 * r], [0.12 * r, 0.06 * r], [0, -0.12 * r]], 0.05 * r, 0, -0.84 * r, 0.93 * r);
    // deep dark sockets slanting in, round green eyes with a hard stare
    for (const s of [1, -1]) {
      E(g, X.ink, s * 0.33 * r, 0.12 * r, 0.83 * r, 0.27 * r, 0.16 * r, 0.14 * r, 0, s * 0.3, s * 0.34); const e = grp(g, s * 0.36 * r, 0.13 * r, 0.93 * r); e.rotation.y = s * 0.22; E(e, X.white, 0, 0, 0, 0.145 * r, 0.145 * r, 0.1 * r); E(e, X.eye, 0, 0, 0.045 * r, 0.12 * r, 0.12 * r, 0.075 * r); E(e, X.ink, 0, 0, 0.098 * r, 0.045 * r, 0.045 * r, 0.03 * r); E(e, X.white, -0.04 * r, 0.05 * r, 0.112 * r, 0.02 * r, 0.02 * r, 0.012 * r); mesh(new THREE.TorusGeometry(0.15 * r, 0.02 * r, 6, 22), X.gem, e, 0, 0, 0.01 * r);
      Buff.seam(g, X.ink, [V3(s * 0.24 * r, 0.0, 0.98 * r), V3(s * 0.28 * r, -0.16 * r, 0.96 * r), V3(s * 0.22 * r, -0.3 * r, 0.95 * r)], 0.02 * r, 8); Buff.seam(g, X.faceD, [V3(s * 0.46 * r, -0.04 * r, 0.9 * r), V3(s * 0.5 * r, -0.3 * r, 0.84 * r), V3(s * 0.4 * r, -0.66 * r, 0.8 * r)], 0.02 * r, 8);
      // the steel brow that holds the second face
      const b = Buff.plate(g, X.gun, [[0, -0.14 * r], [s * 0.56 * r, 0.2 * r], [s * 0.62 * r, 0.44 * r], [s * 0.4 * r, 0.5 * r], [0, 0.2 * r]], 0.16 * r, 0, 0.24 * r, 0.86 * r); b.rotation.x = -0.12; Buff.seam(g, X.silD, [V3(0, 0.12 * r, 1.0 * r), V3(s * 0.3 * r, 0.3 * r, 0.97 * r), V3(s * 0.58 * r, 0.46 * r, 0.8 * r), V3(s * 0.6 * r, 0.8 * r, 0.78 * r), V3(s * 0.44 * r, 1.14 * r, 0.8 * r), V3(s * 0.16 * r, 1.27 * r, 0.74 * r)], 0.05 * r, 20);
    }
    /* ---- Epitaph: a small pink face in the forehead ---- */
    const e = grp(g, 0, 0.68 * r, 0.8 * r); e.rotation.x = -0.12; e.scale.setScalar(1.12); e.name = 'epitaph'; E(e, X.pink, 0, 0.08 * r, 0, 0.44 * r, 0.52 * r, 0.34 * r); const c = mesh(new THREE.ConeGeometry(0.27 * r, 0.5 * r, 14), X.pink, e, 0, -0.38 * r, 0.05 * r); c.rotation.x = Math.PI; c.scale.z = 0.8;
    for (const s of [1, -1]) { E(e, X.pinkD, s * 0.17 * r, 0.1 * r, 0.28 * r, 0.1 * r, 0.07 * r, 0.06 * r, 0, 0, s * 0.3); E(e, X.white, s * 0.17 * r, 0.11 * r, 0.31 * r, 0.065 * r, 0.065 * r, 0.04 * r); E(e, X.eye, s * 0.17 * r, 0.11 * r, 0.335 * r, 0.05 * r, 0.05 * r, 0.03 * r); E(e, X.ink, s * 0.17 * r, 0.11 * r, 0.36 * r, 0.02 * r, 0.02 * r, 0.012 * r); Buff.seam(e, X.pinkD, [V3(s * 0.08 * r, 0.02 * r, 0.34 * r), V3(s * 0.15 * r, -0.1 * r, 0.3 * r), V3(s * 0.12 * r, -0.26 * r, 0.26 * r)], 0.013 * r, 6); }
    E(e, X.pink, 0, 0.0, 0.34 * r, 0.04 * r, 0.1 * r, 0.05 * r); E(e, X.ink, 0, -0.16 * r, 0.31 * r, 0.09 * r, 0.045 * r, 0.03 * r); mesh(roundedBox(0.12 * r, 0.025 * r, 0.02 * r, 0.006 * r), X.white, e, 0, -0.155 * r, 0.335 * r); Buff.plate(e, X.ink, [[0, 0.1 * r], [0.045 * r, 0], [0, -0.09 * r], [-0.045 * r, 0]], 0.03 * r, 0, 0.34 * r, 0.3 * r);
    return { g, e };
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId), E = Buff.E;
    const hum = new Humanoid({ skin: '#2a1620', skinMat: X.silD, shirtMat: X.red, pantsMat: X.gun, shoeMat: X.sil, gloveMat: X.sil, body: 'm', muscle: false, height: 1.17, bulk: 1.12, chestW: 1.12, arm: 1.04, leg: 1.0, sleeves: 'long', hair: 'Bald', hiFace: false, face: { skin: '#2a1620', eyes: 'Classic', eyeColor: '#000000', mouth: 'Neutral', hairColor: '#000000', browColor: '#000000' } });
    const J = hum.j, d = hum.dim, r = hum.headR * 0.94, A = hum.accGroup, sp = J.spine, hp = J.hips, W = d.tw, L = d.torsoLen; Buff.noEars(hum); hum.headMesh.visible = false; slimTorso(hum, Buff.prof(0.6, 1.08));
    const Y = py => hum.spineY(py), EL = [], T = (x, py, sx, sy, sz, sink, ax = 0, az = 0, mat = X.red) => { const y = Y(py), z = hum.surfZ(py, x) - sz * sink; EL.push([x, y, z, sx, sy, sz]); return E(sp, mat, x, y, z, sx, sy, sz, ax, 0, az); };
    const front = (x, py) => { const y = Y(py); let z = hum.surfZ(py, x); for (const [cx, cy, cz, sx, sy, sz] of EL) { const q = 1 - ((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2; if (q > 0) z = Math.max(z, cz + sz * Math.sqrt(q)); } return z; };
    /* ---- chest: red, with a raised white lattice all round ---- */
    for (const s of [1, -1]) { T(s * 0.42 * W, 0.75, 0.5 * W, 0.15 * L, 0.066, 0.4, -0.1, s * 0.12); E(sp, X.red, s * 0.44 * W, Y(0.95), -0.01, 0.5 * W, 0.09 * L, 0.32 * W, 0, 0, -s * 0.36); E(sp, X.red, s * 0.82 * W, Y(0.66), -0.015, 0.24 * W, 0.26 * L, 0.4 * W, 0, 0, -s * 0.3); E(sp, X.red, s * 0.4 * W, Y(0.72), -hum.surfZ(0.72, 0.4 * W) + 0.02, 0.44 * W, 0.22 * L, 0.05); }
    Buff.seam(sp, X.redD, [V3(0, Y(0.92), front(0, 0.92) + 0.001), V3(0, Y(0.76), front(0, 0.76) + 0.001), V3(0, Y(0.62), front(0, 0.62) + 0.001)], 0.005); for (const s of [1, -1]) Buff.seam(sp, X.redD, [V3(s * 0.02, Y(0.63), front(0.02, 0.63)), V3(s * 0.4 * W, Y(0.605), front(0.4 * W, 0.605) + 0.002), V3(s * 0.84 * W, Y(0.7), front(0.84 * W, 0.7))], 0.006);
    for (const bk of [0, 1]) for (const dd of [1, -1]) for (const x0 of [-1.5, -0.95, -0.4, 0.15, 0.7, 1.25]) { let Q = []; const end = () => { if (Q.length > 2) Buff.seam(sp, X.lace, Q, 0.0078, Q.length * 2); Q = []; }; for (let i = 0; i <= 18; i++) { const py = lerp(0.46, 0.97, i / 18), x = (x0 + 0.12 + (py - 0.46) * 2.1) * dd * W, lim = W * (py < 0.75 ? lerp(0.74, 1.04, (py - 0.46) / 0.29) : lerp(1.04, 0.62, (py - 0.75) / 0.22)); if (Math.abs(x) > lim) { end(); continue; } Q.push(V3(x, Y(py), bk ? -hum.surfZ(py, x) - (Math.abs(x) > 0.1 * W ? 0.018 : 0.006) : front(x, py) + 0.004)); } end(); }
    /* ---- the belly: four steel bands under an arch ---- */
    { const k = hum.surfZ(0.3, 0) / (0.6 * W), B = []; B.push([Y(-0.02), 0.54 * W]); [[0.02, 0.13, 0.6], [0.14, 0.25, 0.62], [0.26, 0.37, 0.66], [0.38, 0.49, 0.71]].forEach(([a, b, w]) => B.push([Y(a), w * W * 1.0], [Y((a + b) / 2 - 0.01), w * W * 1.1], [Y(b), w * W * 1.0])); B.push([Y(0.53), 0.7 * W]); const P = B.map(([y, r]) => new THREE.Vector2(r, y)), m = mesh(new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(60), 34), X.sil, sp); m.scale.z = k * 1.02; for (const py of [0.135, 0.255, 0.375]) { const q = mesh(new THREE.TorusGeometry(this.at(B, Y(py)) * 0.995, 0.0045, 6, 40), X.gun, sp, 0, Y(py), 0); q.rotation.x = Math.PI / 2; q.scale.y = k * 1.02; } }
    E(sp, X.sil, 0, Y(0.5), front(0, 0.5) - 0.022, 0.4 * W, 0.11 * L, 0.04); Buff.seam(sp, X.gun, [V3(-0.42 * W, Y(0.44), front(0.42 * W, 0.44)), V3(-0.26 * W, Y(0.57), front(0.26 * W, 0.57) + 0.012), V3(0, Y(0.615), front(0, 0.615) + 0.012), V3(0.26 * W, Y(0.57), front(0.26 * W, 0.57) + 0.012), V3(0.42 * W, Y(0.44), front(0.42 * W, 0.44))], 0.006, 18); Buff.seam(sp, X.silD, [V3(0, Y(0.58), front(0, 0.5) + 0.016), V3(0, Y(0.3), 0.56 * W), V3(0, Y(0.08), 0.5 * W)], 0.004);
    /* ---- collar: high and padded behind, open in front ---- */
    const top = [[-0.1, 0.9, 0.1], [-0.142, 1.0, 0.075], [-0.158, 1.1, 0.0], [-0.12, 1.17, -0.098], [0, 1.2, -0.14], [0.12, 1.17, -0.098], [0.158, 1.1, 0.0], [0.142, 1.0, 0.075], [0.1, 0.9, 0.1]].map(([x, y, z]) => V3(x, Y(y), z)), bot = [[-0.105, 0.84, 0.1], [-0.14, 0.87, 0.06], [-0.15, 0.91, -0.01], [-0.11, 0.94, -0.09], [0, 0.94, -0.12], [0.11, 0.94, -0.09], [0.15, 0.91, -0.01], [0.14, 0.87, 0.06], [0.105, 0.84, 0.1]].map(([x, y, z]) => V3(x, Y(y), z));
    this.ribbon(sp, X.sil, top, bot, 44); this.hose(sp, X.sil, top, 0.027, u => 0.42 + 0.58 * Math.sin(Math.PI * clamp(u, 0, 1)) ** 0.5); for (const s of [1, -1]) { const l = this.hose(sp, X.sil, [V3(s * 0.1, Y(0.92), 0.1), V3(s * 0.096, Y(0.84), front(0.096, 0.84) + 0.012), V3(s * 0.13, Y(0.79), front(0.13, 0.79) + 0.012), V3(s * 0.19, Y(0.8), front(0.16, 0.8) - 0.01), V3(s * 0.22, Y(0.86), 0.04)], 0.019, () => 1); void l; E(sp, X.silD, s * 0.15, Y(0.87), 0.066, 0.05, 0.04, 0.034, 0, 0, s * 0.4); }
    E(J.neck, X.silD, 0, 0.03, 0.0, 0.066, 0.1, 0.066); for (const s of [1, -1]) Buff.seam(J.neck, X.ink, [V3(s * 0.03, -0.03, 0.062), V3(s * 0.034, 0.03, 0.064), V3(s * 0.04, 0.08, 0.06)], 0.006, 6);
    const h = this.head(A, X, r);
    /* ---- pelvis: a rolled belt that dips in front, dark steel under it ---- */
    E(hp, X.gun, 0, 0.0, 0.0, d.pw * 0.6, 0.12, d.pd * 0.72); const belt = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, c = Math.cos(a); belt.push(V3(Math.sin(a) * d.pw * 0.6, 0.1 - Math.max(0, c) ** 2 * 0.052 + Math.abs(Math.sin(a)) * 0.016, c * d.pd * 0.72)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(belt, true), 60, 0.026, 10, true), X.sil, hp);
    Buff.plate(hp, X.silD, [[-0.075, 0.05], [0.075, 0.05], [0.05, -0.05], [0, -0.125], [-0.05, -0.05]], 0.05, 0, -0.015, d.pd * 0.62); Buff.seam(hp, X.gun, [V3(0, 0.04, d.pd * 0.74), V3(0, -0.04, d.pd * 0.72), V3(0, -0.12, d.pd * 0.6)], 0.004); for (const s of [1, -1]) { { const y = Buff.plate(hp, X.yel, [[-0.03, 0.03], [0.034, 0.03], [0.02, -0.05], [-0.014, -0.05]], 0.012, s * d.pw * 0.43, 0.045, d.pd * 0.56); y.rotation.set(0, s * 0.62, s * 0.3); } E(hp, X.silD, s * d.pw * 0.34, -0.03, d.pd * 0.42, 0.055, 0.085, 0.05, 0, 0, s * 0.4); E(hp, X.gun, s * d.pw * 0.3, -0.03, -d.pd * 0.36, 0.075, 0.085, 0.07); }
    for (const s of [1, -1]) {
      const K = s > 0 ? 'L' : 'R', sh = J['sh' + K], el = J['el' + K], hd = J['hand' + K], ft = J['foot' + K], hip = J['hip' + K], kn = J['knee' + K], ur = d.ur, fr = d.fr, ua = d.ua, fa = d.fa, tr = d.tr, sr = d.sr, th = d.thigh, sn = d.shin;
      const UA = [[-ua * 1.0, ur * 0.96], [-ua * 0.62, ur * 1.3], [-ua * 0.32, ur * 1.36], [0, ur * 1.24], [ur * 0.4, ur * 0.8]], FA = [[-fa * 0.98, fr * 1.0], [-fa * 0.62, fr * 1.18], [-fa * 0.24, fr * 1.58], [0, fr * 1.34], [fr * 0.5, fr * 0.8]]; this.limb(sh, X.red, UA); this.limb(el, X.red, FA); this.lace(sh, X.lace, UA, 4, 0.42, 0.0078, { y0: -ua * 0.97, y1: -ua * 0.04, ph: 0.4 }); this.lace(el, X.lace, FA, 4, 0.46, 0.0074, { y0: -fa * 0.76, y1: -fa * 0.02, ph: 0.4 });
      // round steel shoulders with rolled edges
      E(sh, X.sil, s * ur * 0.5, ur * 0.55, 0, ur * 1.95, ur * 1.62, ur * 2.05, 0, 0, -s * 0.18); const rim = mesh(new THREE.TorusGeometry(ur * 1.86, ur * 0.26, 10, 34), X.sil, sh, s * ur * 0.44, -ur * 0.16, 0); rim.rotation.set(Math.PI / 2, s * 0.2, 0); rim.scale.set(1.03, 1.08, 0.9); const in_ = mesh(new THREE.TorusGeometry(ur * 1.5, ur * 0.24, 10, 30), X.sil, sh, -s * ur * 0.78, ur * 0.62, 0); in_.rotation.y = Math.PI / 2 - s * 0.2; in_.scale.set(1.1, 1, 1); for (const z of [1, -1]) E(sh, X.silD, -s * ur * 0.5, -ur * 0.2, z * ur * 1.6, ur * 0.5, ur * 0.62, ur * 0.3, 0, 0, s * 0.5); for (let i = 0; i < 3; i++) Buff.seam(sh, X.silD, [V3(s * ur * (1.5 + i * 0.2), ur * (1.5 - i * 0.22), ur * 0.9), V3(s * ur * (1.9 + i * 0.12), ur * (1.1 - i * 0.2), ur * 0.8), V3(s * ur * (2.2 + i * 0.04), ur * (0.5 - i * 0.12), ur * 0.7)], 0.0022, 8);
      // pointed elbow guards and wrist cuffs
      const eg = mesh(new THREE.ConeGeometry(fr * 1.95, fr * 2.5, 4), X.sil, el, 0, fr * 0.1, -fr * 1.2); eg.rotation.set(-Math.PI / 2, 0, Math.PI / 4, 'XZY'); const eb = mesh(new THREE.TorusGeometry(fr * 1.46, fr * 0.2, 8, 24), X.silD, el, 0, 0, 0); eb.rotation.x = Math.PI / 2 + 0.3;
      mesh(new THREE.CylinderGeometry(fr * 1.16, fr * 1.5, fa * 0.2, 20), X.silD, el, 0, -fa * 0.84, 0); const cr = mesh(new THREE.TorusGeometry(fr * 1.24, fr * 0.2, 8, 24), X.sil, el, 0, -fa * 0.74, 0); cr.rotation.x = Math.PI / 2; const wp = mesh(new THREE.ConeGeometry(fr * 1.7, fr * 1.5, 4), X.sil, el, s * fr * 0.9, -fa * 0.86, fr * 0.5); wp.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(s * 0.86, 0.1, 0.5).normalize());
      // green stones along the fingers
      for (let i = 0; i < 4; i++) { const g = mesh(new THREE.OctahedronGeometry(0.0135), X.gem, hd, (i - 1.5) * 0.0195, -0.062 - (i === 1 || i === 2 ? 0.005 : 0), 0.026); g.scale.set(0.72, 1.35, 0.6); } E(hd, X.sil, 0, -0.03, 0.004, 0.042, 0.046, 0.027);
      /* legs */
      const TH = [[-th * 1.0, tr * 0.9], [-th * 0.7, tr * 1.04], [-th * 0.34, tr * 1.24], [-th * 0.05, tr * 1.26], [tr * 0.5, tr * 0.8]], SN = [[-sn * 0.96, sr * 1.08], [-sn * 0.66, sr * 1.24], [-sn * 0.28, sr * 1.86], [0, tr * 0.86], [tr * 0.3, tr * 0.6]]; this.limb(hip, X.red, TH); this.limb(kn, X.red, SN); this.lace(hip, X.lace, TH, 4, 0.52, 0.0086, { y0: -th * 0.9, y1: -th * 0.02, ph: 0.4 }); this.lace(kn, X.lace, SN, 4, 0.55, 0.0078, { y0: -sn * 0.88, y1: -sn * 0.12, ph: 0.4 });
      const kg = grp(kn, 0, 0.01, tr * 0.62); const k1 = mesh(new THREE.ConeGeometry(tr * 0.82, tr * 1.1, 4), X.sil, kg, 0, 0.02, 0.004); k1.rotation.set(Math.PI / 2, Math.PI / 4, 0, 'XYZ'); k1.scale.set(1, 1, 1.35); Buff.plate(kg, X.yel, [[0, tr * 0.95], [tr * 0.36, tr * 0.3], [0, tr * 0.12], [-tr * 0.36, tr * 0.3]], 0.014, 0, 0.01, tr * 0.22).rotation.x = -0.32; const kb = mesh(new THREE.TorusGeometry(tr * 0.95, tr * 0.14, 8, 24), X.silD, kn, 0, -tr * 0.16, 0); kb.rotation.x = Math.PI / 2 - 0.2;
      E(ft, X.sil, 0, -0.026, 0.045, 0.056, 0.05, 0.12); E(ft, X.sil, 0, -0.034, 0.15, 0.048, 0.034, 0.085); E(ft, X.sil, 0, 0.012, -0.018, 0.05, 0.055, 0.066); mesh(roundedBox(0.1, 0.018, 0.3, 0.007), X.gun, ft, 0, -0.068, 0.07); mesh(roundedBox(0.082, 0.05, 0.07, 0.01), X.gun, ft, 0, -0.058, -0.056); const tg = Buff.plate(ft, X.sil, [[-0.044, -0.05], [0.044, -0.05], [0.056, 0.075], [0.02, 0.088], [-0.02, 0.088], [-0.056, 0.075]], 0.022, 0, 0.072, 0.058); tg.rotation.x = -0.3; Buff.plate(ft, X.yel, [[-0.03, 0], [0.03, 0], [0.034, 0.05], [-0.034, 0.05]], 0.012, 0, 0.082, 0.073).rotation.x = -0.3; Buff.seam(ft, X.silD, [V3(-0.05, -0.02, 0.07), V3(0, 0.026, 0.1), V3(0.05, -0.02, 0.07)], 0.005, 8); Buff.seam(ft, X.silD, [V3(-0.047, -0.03, 0.13), V3(0, 0.004, 0.16), V3(0.047, -0.03, 0.13)], 0.004, 8); E(ft, X.silD, s * 0.05, 0.03, -0.01, 0.016, 0.024, 0.024);
    }
    weldStand(hum.root); const root = new THREE.Group(); root.add(hum.root); const m = { root, hum, j: J, X, kit: 'kc', kind: 'kc', side: 1, head: h };
    m.preview = (t, dt) => this.pose(m, 0, t, dt || 1 / 60); m.idle = t => this.pose(m, 0, t, 1 / 60); this.pose(m, 0, 0, 1); return m;
  },
  /* 0 waiting, one hand raised · 1 the chop · 2 the arm goes through · 3 hand to the forehead · 4 a flick of blood · 5 arms wide: time is gone · 6 the dash · 7 the blow that ends it */
  pose(m, act, t, dt) {
    if (!m.hum) return; const s = m.side || 1, br = Math.sin(t * 1.5) * 0.015, legs = { hipL: [-0.2, 0, 0.1], kneeL: [0.22], hipR: [0.14, 0.1, -0.12], kneeR: [0.14] }; let P, rate = 14, mir = false;
    switch (act) {
      case 1: P = { spine: [0.28, 0.6, 0.05], head: [-0.16, -0.5, 0], shR: [-1.15, 0.1, -0.2], elR: [-0.22], handR: [0.1, 0, 0], shL: [0.3, 0, 0.4], elL: [-1.2], hipL: [-0.5, 0, 0.1], kneeL: [0.56], hipR: [0.36, 0, -0.08], kneeR: [0.2] }; rate = 30; mir = s < 0; break;
      case 2: P = { spine: [0.2, 0.95, 0], head: [-0.1, -0.85, 0], shR: [-1.3, 0, -0.93], elR: [-0.02], handR: [-0.05, 0, 0], shL: [0.75, 0, 0.36], elL: [-1.5], hipL: [-0.72, 0, 0.08], kneeL: [0.82], hipR: [0.52, 0, -0.06], kneeR: [0.26] }; rate = 26; break;
      case 3: P = Object.assign({ spine: [-0.04, 0.12, 0], head: [0.2, -0.1, 0.04], shR: [-1.85 + br, 0.5, 0.35], elR: [-2.05], handR: [0.2, 0, 0], shL: [-0.4, 0, 0.34], elL: [-1.3] }, legs); rate = 11; break;
      case 4: P = { spine: [0.04, 0.62, 0], head: [0, -0.5, 0], shR: [-1.45, 0, -0.92], elR: [-0.12], handR: [-0.4, 0, 0], shL: [0.2, 0, 0.3], elL: [-0.9], hipL: [-0.24, 0, 0.1], kneeL: [0.3], hipR: [0.2], kneeR: [0.14] }; rate = 30; break;
      case 5: P = Object.assign({ spine: [-0.22, 0, 0], head: [-0.24, 0, 0], shL: [-0.5, 0, 1.12 + br], elL: [-0.62], handL: [-0.4, 0, 0], shR: [-0.5, 0, -1.12 - br], elR: [-0.62], handR: [-0.4, 0, 0] }, legs); rate = 9; break;
      case 6: P = { spine: [0.5, 0.1, 0], head: [-0.42, 0, 0], shR: [0.7, 0, -0.3], elR: [-0.5], shL: [0.7, 0, 0.3], elL: [-0.5], hipL: [-0.8, 0, 0.04], kneeL: [1.0], hipR: [0.5], kneeR: [0.5] }; rate = 26; break;
      case 7: P = { spine: [0.42, 0.7, 0], head: [-0.3, -0.6, 0], shR: [-1.05, 0, -0.45], elR: [-0.08], handR: [0.1, 0, 0], shL: [0.6, 0, 0.5], elL: [-1.1], hipL: [-0.8, 0, 0.12], kneeL: [0.95], hipR: [0.5, 0, -0.1], kneeR: [0.4] }; rate = 22; break;
      default: P = Object.assign({ spine: [0.02, 0.3, 0], head: [0.04 + Math.sin(t * 0.5) * 0.02, -0.28, 0], shR: [-0.62 + br, 0.1, 0.18], elR: [-1.72 - br], handR: [-0.25, 0, 0], shL: [0.16, 0, 0.26], elL: [-0.5 - br] }, legs);
    }
    Pose3.apply(m, mir ? Pose3.mir(P, -1) : P, dt, rate, true, t);
  }
};

/* ======================= sounds ======================= */
const KCS = {
  g(p) { return p ? Sfx.distGain(p) : 1; },
  swing(p) { const k = this.g(p); Sfx.noise({ type: 'bandpass', freq: 420, sweep: 1300, q: 1.1, gain: 0.34 * k, dur: 0.16 }); Sfx.tone({ freq: 120, to: 70, type: 'sine', gain: 0.12 * k, dur: 0.16 }); },
  blow(p, b = 1) { const k = this.g(p); Sfx.noise({ type: 'lowpass', freq: 900, sweep: 120, gain: 0.75 * k * b, dur: 0.22 }); Sfx.tone({ freq: 96, to: 36, type: 'sine', gain: 0.42 * k * b, dur: 0.3 }); Sfx.noise({ type: 'highpass', freq: 2600, gain: 0.2 * k * b, dur: 0.06 }); },
  wet(p) { const k = this.g(p); Sfx.noise({ type: 'lowpass', freq: 700, sweep: 240, gain: 0.55 * k, dur: 0.26 }); Sfx.noise({ type: 'bandpass', freq: 1500, q: 3, gain: 0.16 * k, dur: 0.1, delay: 0.05 }); },
  crack(p) { const k = this.g(p); for (let i = 0; i < 6; i++) Sfx.noise({ type: 'highpass', freq: 2400 + i * 700, gain: 0.16 * k, dur: 0.07, delay: i * 0.03 }); for (const f of [2093, 2794, 3520]) Sfx.tone({ freq: f, to: f * 0.94, type: 'triangle', gain: 0.035 * k, dur: 0.5, delay: 0.04 }); Sfx.tone({ freq: 55, to: 41, type: 'sawtooth', gain: 0.12 * k, dur: 0.9 }); },
  drone() { for (const [f, a] of [[49, 0.16], [73.6, 0.09], [98.5, 0.05]]) Sfx.tone({ freq: f, to: f * 1.012, type: 'sine', gain: a, dur: 1.5 }); Sfx.noise({ type: 'bandpass', freq: 320, sweep: 520, q: 3, gain: 0.05, dur: 1.4 }); },
  tick() { Sfx.tone({ freq: 1240, to: 1180, type: 'triangle', gain: 0.035, dur: 0.045 }); },
  sight() { for (const [f, d] of [[330, 0], [415, 0.1], [494, 0.2], [622, 0.3]]) Sfx.tone({ freq: f, to: f * 1.01, type: 'sine', gain: 0.07, dur: 0.7, delay: d }); }
};

/* ======================= people as they were, people as they will be ======================= */
const KCG = {
  N: 72, K: 12, L: [], im: null, i: 0, _m: new THREE.Matrix4(), _q: new THREE.Quaternion(), _c: new THREE.Color(), _a: new THREE.Vector3(), _b: new THREE.Vector3(), _d: new THREE.Vector3(), _s: new THREE.Vector3(), _u: new THREE.Vector3(0, 1, 0),
  SEG: [['hips', 'neck', 0.15], ['neck', 'head', 0.07], ['head', null, 0.125], ['shL', 'elL', 0.06], ['elL', 'handL', 0.048], ['shR', 'elR', 0.06], ['elR', 'handR', 0.048], ['shL', 'shR', 0.075], ['hipL', 'kneeL', 0.082], ['kneeL', 'footL', 0.062], ['hipR', 'kneeR', 0.082], ['kneeR', 'footR', 0.062]],
  mesh() {
    if (!this.im) { const g = new THREE.SphereGeometry(1, 9, 7), m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }); const im = this.im = new THREE.InstancedMesh(g, m, this.N * this.K); im.frustumCulled = false; im.renderOrder = 6; im.userData.zg = true; this._m.makeScale(0, 0, 0); this._c.set(0); for (let i = 0; i < this.N * this.K; i++) { im.setMatrixAt(i, this._m); im.setColorAt(i, this._c); } im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    if (this.im.parent !== R.scene) R.scene.add(this.im); return this.im;
  },
  hum(x) { return G3.isP(x) ? x.rp && x.rp.hum : x.hum; },
  /* leave one copy of this body where it is, or moved by off */
  put(hum, col, life, off, k = 1) {
    if (!hum || !hum.j) return; const im = this.mesh(), n = this.i; this.i = (n + 1) % this.N; const J = hum.j, A = this._a, B = this._b, D = this._d, S = this._s; let q = 0;
    for (const [a, b, r] of this.SEG) {
      const i = n * this.K + q++, ja = J[a], jb = b ? J[b] : null; if (!ja || (b && !jb)) { this._m.makeScale(0, 0, 0); im.setMatrixAt(i, this._m); continue; } A.setFromMatrixPosition(ja.matrixWorld); if (jb) B.setFromMatrixPosition(jb.matrixWorld); else { B.copy(A); B.y += 0.14; A.y += 0.06; } if (off) { A.add(off); B.add(off); }
      D.subVectors(B, A); const L = D.length(); if (L > 2) { this._m.makeScale(0, 0, 0); im.setMatrixAt(i, this._m); continue; } this._q.setFromUnitVectors(this._u, L > 1e-4 ? D.divideScalar(L) : D.set(0, 1, 0)); A.add(B).multiplyScalar(0.5); S.set(r, L * 0.5 + r * 0.55, r); this._m.compose(A, this._q, S); im.setMatrixAt(i, this._m);
    }
    im.instanceMatrix.needsUpdate = true; this.L[n] = { t: 0, life, col, k };
  },
  update(dt) {
    if (!this.im) return; let any = false; for (let n = 0; n < this.N; n++) { const q = this.L[n]; if (!q) continue; q.t += dt; const u = q.t / q.life, f = u >= 1 ? 0 : (1 - u) * Math.min(1, u * 12 + 0.25) * q.k; this._c.set(q.col).multiplyScalar(f); for (let i = 0; i < this.K; i++) this.im.setColorAt(n * this.K + i, this._c); if (u >= 1) { this.L[n] = null; this._m.makeScale(0, 0, 0); for (let i = 0; i < this.K; i++) this.im.setMatrixAt(n * this.K + i, this._m); this.im.instanceMatrix.needsUpdate = true; } else any = true; } this.im.instanceColor.needsUpdate = true; this.im.visible = any;
  },
  clear() { for (let n = 0; n < this.N; n++) if (this.L[n]) this.L[n].t = 99; this.update(0); if (this.im && this.im.parent) this.im.parent.remove(this.im); }
};

/* ======================= the place where the time used to be ======================= */
const KCV = {
  k: 0, dome: null, q: null, A: [], el: null, ep: 0, _f: {}, _c: new THREE.Color(), _v: new THREE.Color('#2a0410'),
  build() {
    const g = this.dome = new THREE.Group(), sg = new THREE.SphereGeometry(36, 40, 24), p = sg.attributes.position, C = new Float32Array(p.count * 3), c = new THREE.Color(), a = new THREE.Color('#a01a3c'), b = new THREE.Color('#2a0a20'), d = new THREE.Color('#05010a'); g.userData.zg = true;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 36, t = Math.atan2(p.getX(i), p.getZ(i)), n = 0.5 + 0.5 * Math.sin(t * 3 + y * 7) * Math.sin(t * 2 - y * 5 + 1); c.copy(b).lerp(a, clamp(1 - Math.abs(y + 0.05) * 1.9, 0, 1) * (0.45 + 0.55 * n)).lerp(d, clamp(y * 1.1, 0, 0.85)); C.set([c.r, c.g, c.b], i * 3); } sg.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const s = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false })); s.frustumCulled = false; s.renderOrder = -5; g.add(s);
    const N = 900, P = new Float32Array(N * 3), Q = new Float32Array(N * 3), r = mulberry32(5); for (let i = 0; i < N; i++) { const u = r() * 2 - 1, t = r() * TAU, k = Math.sqrt(1 - u * u), R0 = 34.5, w = 0.35 + r() * 0.65, pk = r(); P.set([Math.cos(t) * k * R0, u * R0, Math.sin(t) * k * R0], i * 3); Q.set([w, w * (pk < 0.3 ? 0.55 : 0.9), w * (pk < 0.3 ? 0.65 : 1)], i * 3); } const sp = new THREE.BufferGeometry(); sp.setAttribute('position', new THREE.BufferAttribute(P, 3)); sp.setAttribute('color', new THREE.BufferAttribute(Q, 3)); const st = this.stars = new THREE.Points(sp, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, toneMapped: false })); st.frustumCulled = false; st.renderOrder = 7; g.add(st); const ti = new THREE.Mesh(new THREE.SphereGeometry(33, 16, 10), new THREE.MeshBasicMaterial({ color: '#b0405a', side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, blending: THREE.MultiplyBlending })); ti.frustumCulled = false; ti.renderOrder = 5; g.add(ti);
    // pieces of the world, coming loose
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.3, 0, 0.6, -0.1, 0, 0, 0.55, 0], 3)); tri.setIndex([0, 1, 2]); tri.computeVertexNormals(); const im = this.sh = new THREE.InstancedMesh(tri, new THREE.MeshBasicMaterial({ color: '#ff5a78', transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), 130); im.frustumCulled = false; im.renderOrder = 7; this.S = []; for (let i = 0; i < 130; i++) { const t = r() * TAU, d2 = 3 + r() * 20; this.S.push({ x: Math.cos(t) * d2, z: Math.sin(t) * d2, y: r() * 9 - 0.5, v: 0.25 + r() * 0.7, s: 0.1 + r() * r() * 0.75, a: r() * 6, w: r() * 1.6 - 0.8 }); } this.im = im;
  },
  glow(v) { const m = StandCtl.model, X = m && m.kind === 'kc' && m.X; if (!X) return; for (const k in X) { const q = X[k]; if (!q || !q.isMeshStandardMaterial) continue; if (q._e0 == null) { q._e0 = q.emissiveIntensity; q._ec = q.emissive.clone(); } if (v) { q.emissive.copy(q.color); q.emissiveIntensity = 1.2; } else { q.emissive.copy(q._ec); q.emissiveIntensity = q._e0; } q.transparent = !!v; } m.root.traverse(o => { if (o.isMesh) o.renderOrder = v ? 8 : 0; }); },
  on(v) { this.glow(v); if (v) { if (!this.dome) this.build(); this.k = 1; this.o = Player.pos.clone(); R.scene.add(this.dome); R.scene.add(this.im); } else { this.k = 0; if (this.dome && this.dome.parent) this.dome.parent.remove(this.dome); if (this.im && this.im.parent) this.im.parent.remove(this.im); } },
  update(dt) {
    if (this.k > 0) { const t = this.t = (this.t || 0) + dt, m = KCG._m, q = KCG._q, e = this._e || (this._e = new THREE.Euler()); if (this.dome.parent !== R.scene) { R.scene.add(this.dome); R.scene.add(this.im); } this.stars.rotation.y = t * 0.03; this.S.forEach((s, i) => { s.y += s.v * dt; if (s.y > 9) s.y = -0.6; q.setFromEuler(e.set(s.a + t * s.w, t * s.w * 0.7 + i, 0)); m.compose(KCG._a.set(this.o.x + s.x, this.o.y + s.y, this.o.z + s.z), q, KCG._s.setScalar(s.s * clamp((s.y + 0.6) * 2, 0, 1) * clamp((9 - s.y) * 0.7, 0, 1))); this.im.setMatrixAt(i, m); }); this.im.instanceMatrix.needsUpdate = true; this.o.lerp(Player.pos, 1 - Math.exp(-0.6 * dt)); }
    this.shards(dt);
  },
  /* for this one picture, the fog is the void */
  before() { if (this.k <= 0) return false; const f = R.scene.fog, o = this._f, b = R.scene.background; this.dome.position.copy(R.camera.position); this.dome.updateMatrixWorld(); o.f = f; if (f) { o.n = f.near; o.r = f.far; o.d = f.density; this._c.copy(f.color); f.color.copy(this._v); if (f.isFog) { f.near = 2; f.far = 21; } else f.density = 0.09; } void b; const r = R.renderer; o.e = r.toneMappingExposure; r.toneMappingExposure = o.e * 0.34; if (!this.vmh) { this.vmh = 1; const V = R.vmScene, b0 = V.onBeforeRender; V.onBeforeRender = function () { if (KCV.in) r.toneMappingExposure = KCV._f.e; return b0.apply(this, arguments); }; } this.in = true; return true; },
  after() { const f = this._f.f, o = this._f; this.in = false; R.renderer.toneMappingExposure = o.e; if (f) { f.color.copy(this._c); if (f.isFog) { f.near = o.n; f.far = o.r; } else f.density = o.d; } },
  /* the picture on screen breaks like glass and falls away */
  shatter(o = {}) { this.q = { T: o.T || 0.85, tint: o.tint || null, cx: o.cx != null ? o.cx : 0.5, cy: o.cy != null ? o.cy : 0.52 }; if (o.now === false) return; try { R.render(); } catch (e) { this.q = null; } },
  snap() {
    const q = this.q; this.q = null; if (!q) return; try {
      const s = R.renderer.domElement, w = Math.min(960, s.width), hh = Math.round(w * s.height / s.width); if (!this.el) { this.el = h('canvas', { id: 'kcGlass', style: 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5' }); document.body.append(this.el); this.sn = document.createElement('canvas'); } const E = this.el, S = this.sn; E.width = S.width = w; E.height = S.height = hh; const g = S.getContext('2d'); g.drawImage(s, 0, 0, w, hh); if (q.tint) { g.globalAlpha = 0.35; g.fillStyle = q.tint; g.fillRect(0, 0, w, hh); g.globalAlpha = 1; }
      // cracks: spokes out from the middle, crossed by rings
      const X = q.cx * w, Y = q.cy * hh, M = Math.hypot(w, hh) * 0.75, n = 11, an = [], rs = [0, 0.1, 0.24, 0.46, 1]; for (let i = 0; i < n; i++) an.push((i + rand(-0.3, 0.3)) / n * TAU); const pt = rs.map((u, k) => an.map(a => { const l = u * M * (k === 0 || k === 4 ? 1 : rand(0.82, 1.2)); return [X + Math.cos(a) * l, Y + Math.sin(a) * l]; })); this.A = [];
      for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, P = k ? [pt[k][i], pt[k + 1][i], pt[k + 1][j], pt[k][j]] : [[X, Y], pt[1][i], pt[1][j]], c = [0, 0]; for (const v of P) { c[0] += v[0] / P.length; c[1] += v[1] / P.length; } this.A.push({ P, c, v: [(c[0] - X) * rand(0.5, 1.1), (c[1] - Y) * rand(0.3, 0.8) - hh * 0.12], r: rand(-1.4, 1.4), d: 0.06 + k * 0.05 + rand(0, 0.06) }); } this.gt = 0; this.gT = q.T; this.draw();
    } catch (e) { this.A = []; }
  },
  shards(dt) { if (!this.A.length) return; this.gt += dt; if (this.gt > this.gT) { this.A = []; this.el.getContext('2d').clearRect(0, 0, this.el.width, this.el.height); this.el.style.display = 'none'; return; } this.draw(); },
  draw() { const E = this.el, g = E.getContext('2d'), H = E.height; E.style.display = 'block'; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, E.width, H); for (const a of this.A) { const t = Math.max(0, this.gt - a.d), u = clamp(t / (this.gT - a.d), 0, 1), k = 1 - u * 0.55; g.globalAlpha = clamp(1.7 - u * 1.9, 0, 1); if (g.globalAlpha <= 0) continue; g.setTransform(1, 0, 0, 1, 0, 0); g.translate(a.c[0] + a.v[0] * u * 1.3, a.c[1] + a.v[1] * u + H * 1.1 * u * u); g.rotate(a.r * u); g.scale(k * Math.cos(u * 1.1), k); g.translate(-a.c[0], -a.c[1]); g.beginPath(); a.P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.save(); g.clip(); g.drawImage(this.sn, 0, 0); g.restore(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,225,232,.75)'; g.stroke(); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; },
  css() { if ($('#kcCss')) return; document.head.append(h('style', { id: 'kcCss' }, `
#kcEp{position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .4s;background:radial-gradient(ellipse at 50% 48%,rgba(255,120,170,0) 52%,rgba(214,52,110,.26) 84%,rgba(96,8,44,.6) 100%),repeating-linear-gradient(0deg,rgba(255,170,205,.05) 0 2px,transparent 2px 5px)}
#kcBl{position:fixed;inset:0;pointer-events:none;z-index:8;opacity:0;transition:opacity .5s}
#kcBl canvas{width:100%;height:100%}
#kcTx{position:fixed;left:0;right:0;top:38%;text-align:center;pointer-events:none;z-index:9;opacity:0;transition:opacity .5s;font:400 clamp(20px,3.4vw,38px) 'Dela Gothic One',Nunito,sans-serif;letter-spacing:.06em;color:#ffd9e2;text-shadow:0 2px 0 #4a0418,0 0 22px #000}`)); },
  layer(id) { this.css(); let e = $('#' + id); if (!e) { e = h('div', { id }); document.body.append(e); } return e; },
  sight(v) { if (!v && !$('#kcEp')) return; this.layer('kcEp').style.opacity = v ? 1 : 0; },
  words(s, ms = 1500) { const e = this.layer('kcTx'); e.textContent = s; e.style.opacity = 1; clearTimeout(this._w); this._w = setTimeout(() => { e.style.opacity = 0; }, ms); },
  /* somebody's blood across your eyes */
  blind(ms = 3000) {
    const e = this.layer('kcBl'); e.innerHTML = ''; const c = document.createElement('canvas'); c.width = 800; c.height = 450; const g = c.getContext('2d'), dot = (x, y, r, k) => { g.beginPath(); g.ellipse(x, y, r, r * k, rand(0, 3), 0, TAU); g.fill(); };
    const v = g.createRadialGradient(400, 225, 120, 400, 225, 460); v.addColorStop(0, 'rgba(60,0,8,.25)'); v.addColorStop(1, 'rgba(52,0,8,.92)'); g.fillStyle = v; g.fillRect(0, 0, 800, 450);
    for (let i = 0; i < 15; i++) {
      const x = i < 5 ? rand(220, 580) : rand(-20, 820), y = i < 5 ? rand(90, 330) : rand(-20, 420), r = rand(26, 62), n = 16 + (Math.random() * 10 | 0); g.fillStyle = i % 2 ? 'rgba(92,4,14,.97)' : 'rgba(116,8,22,.96)'; const P = []; for (let k = 0; k < n; k++) { const a = k / n * TAU, l = r * (k % 2 ? rand(0.72, 0.9) : rand(1.0, 1.55)); P.push([x + Math.cos(a) * l, y + Math.sin(a) * l * 0.9]); }
      g.beginPath(); P.forEach((p, k) => { const q = P[(k + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; k ? g.quadraticCurveTo(p[0], p[1], mx, my) : g.moveTo(mx, my); }); g.closePath(); g.fill(); for (let k = 0; k < 11; k++) { const a = rand(0, TAU), l = r * rand(1.4, 2.8); dot(x + Math.cos(a) * l, y + Math.sin(a) * l, rand(1.5, 7), rand(0.6, 1)); }
      for (let k = 0; k < 2; k++) { const w = rand(3, 6), dx = x + rand(-0.6, 0.6) * r, l = rand(60, 170); g.fillRect(dx - w / 2, y, w, l); dot(dx, y + l, w * 0.95, 1.25); } g.fillStyle = 'rgba(190,40,56,.35)'; dot(x - r * 0.3, y - r * 0.35, r * 0.2, 0.5);
    }
    e.append(c); e.style.transition = 'opacity .08s'; e.style.opacity = 1; clearTimeout(this._b); this._b = setTimeout(() => { e.style.transition = 'opacity 1.6s'; e.style.opacity = 0; }, ms);
  },
  clear() { this.on(0); this.sight(0); this.A = []; this.q = null; if (this.el) this.el.style.display = 'none'; const b = $('#kcBl'); if (b) b.style.opacity = 0; const t = $('#kcTx'); if (t) t.style.opacity = 0; }
};

/* ======================= the kit ======================= */
const KCK = {
  act: 0, actT: 0, side: 1, sw: null, mode: null, M: null, er: 0, ep: 0, epN: 0, two: false, gt: 0, told: {}, seen: new Map(), skT: 0, out: 0,
  keys: [['M1', 'Chop'], ['1', 'Donut'], ['2', 'Epitaph'], ['3', 'Blood blind'], ['4', 'Erase time'], ['F', 'Skip'], ['R', 'Return']],
  reset() { if (this.er > 0) this.endErase(true); this.mode = null; this.M = null; this.sw = null; this.act = 0; this.actT = 0; if (this.ep > 0) { this.ep = 0; KCV.sight(0); } this.two = false; this.epN = 0; this.skT = 0; },
  rows(cd, mode) {
    if (mode !== 'battle') return []; const e = this.er > 0; return [['M1', e ? 'End it with one blow' : this.two ? 'Chop · counts twice' : 'Chop', 0, 1], ['1', 'Donut', cd.kc1, 14], ['2', this.ep > 0 ? `Epitaph · ${this.ep.toFixed(1)}s · ${this.epN} dodges` : 'Epitaph', this.ep > 0 ? 0 : cd.kc2, 22], ['3', 'Blood blind', cd.kc3, 12], ['4', e ? `Erased time · ${this.er.toFixed(1)}s` : 'Erase time', e ? 0 : cd.kc4, 40], ['F', 'Skip', cd.kcf, 9]];
  },
  busy() { return !!this.mode || this.er > 0; },
  iframes() { return this.er > 0 || !!this.mode || this.skT > 0; },
  tell(k, s, ms = 4200) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  set(a, t) { this.act = a; this.actT = t; },
  battle() {
    const cd = StandCtl.cd, no = () => Sfx.deny(); if (this.mode) return;
    if (this.er > 0) { if (Input.mouse.lDown && this.er < 5.6) this.endErase(false); else if (Input.pressed('Ability4') && this.er < 5.6) this.endErase(true); else if (Input.pressed('Ability1') || Input.pressed('Ability2') || Input.pressed('Ability3') || Input.pressed('KeyF')) no(); return; }
    if (Input.mouse.l && !this.sw && (cd.kcm || 0) <= 0) this.chop();
    if (Input.pressed('Ability1')) { if ((cd.kc1 || 0) > 0) no(); else this.donut(); } if (Input.pressed('Ability2')) { if ((cd.kc2 || 0) > 0 || this.ep > 0) no(); else this.epitaph(); } if (Input.pressed('Ability3')) { if ((cd.kc3 || 0) > 0) no(); else this.blood(); } if (Input.pressed('Ability4')) { if ((cd.kc4 || 0) > 0) no(); else this.erase(); } if (Input.pressed('KeyF')) { if ((cd.kcf || 0) > 0) no(); else this.skip(); }
  },
  aim(R0) { const eye = R.camera.position, f = Player.forward(); let b = null, ba = 1; for (const x of G3.all()) { const c = G3.chest(x), v = c.clone().sub(eye), d = v.length(); if (d > R0) continue; const a = Math.acos(clamp(v.dot(f) / d, -1, 1)), lim = 0.1 + 0.6 / Math.max(1.4, d); if (a > lim) continue; const s = a + (SXPB.foe(x) ? 0 : 0.12); if (s < ba && SXPB.los(eye, c)) { ba = s; b = x; } } return b; },
  /* ---- M1 ---- */
  chop() { this.side = -this.side; StandCtl.cd.kcm = 0.62; this.sw = { t: 0, at: 0.15, dur: 0.46 }; this.set(1, 0.44); KCS.swing(null); StandCtl.noise(); },
  hit() {
    const f = StandCtl.fwd(), k = this.two ? 2 : 1, L = G3.cone(3.4, 0.5).slice(0, 3); for (const x of L) { const pl = G3.isP(x), c = G3.chest(x); G3.hurt(x, (pl ? 20 : 36) * k, { stun: 0.6 * k, dir: f, force: 5, push: XG.push(x, f, 3 * k) }); FX.blood(c, f); KCS.blow(x.pos); FX.ring(c, '#ff5a78', 0.9 * k, 0.22); } if (L.length) { Player.kick -= 0.03 * k; if (this.two) { this.two = false; FX.text(G3.head(L[0]).add(V3(0, 0.6, 0)), 'FORESEEN', '#ff9ab0', 0.34, 1); } } else { const w = PSweep.world(R.camera.position.clone(), Player.forward(), 2.6); if (w) { FX.impact(w.p, Player.forward()); KCS.blow(w.p, 0.4); } }
  },
  /* ---- 1 ---- */
  donut() { const x = this.aim(6.8); if (!x) { Sfx.deny(); UI.toast('Aim at someone within 6 metres.', '', 1500); return; } StandCtl.cd.kc1 = 14; this.sw = null; this.mode = 'donut'; const f = V3(x.pos.x - Player.pos.x, 0, x.pos.z - Player.pos.z).normalize(); this.M = { t: 0, x, f, pl: G3.isP(x), p: x.pos.clone() }; this.set(6, 9); KCS.swing(null); KCG.put(StandCtl.model && StandCtl.model.hum, '#ff3a5c', 0.5); StandCtl.noise(); },
  tickDonut(dt) {
    const M = this.M, x = M.x; M.t += dt; if (!M.hit) { if (x.dead || !x.pos) { this.mode = null; this.set(0, 0); return; } M.p.copy(x.pos); if (M.t > 0.1) this.act = 2; if (M.t >= 0.24) { M.hit = 1; const c = G3.chest(x); G3.hurt(x, M.pl ? 52 : 95, { stun: 1.3, dir: M.f, force: 3 }); KCS.blow(c, 1.1); KCS.wet(c); for (let i = 0; i < 5; i++) FX.blood(c.clone().addScaledVector(M.f, 0.2), M.f.clone().add(V3(rand(-0.4, 0.4), rand(-0.1, 0.6), rand(-0.4, 0.4))).normalize()); FX.ring(c, '#ff3a5c', 1.7, 0.3); Player.kick -= 0.07; HNet.emit({ k: 'kcd', p: HNet.a(c), f: [+M.f.x.toFixed(2), +M.f.z.toFixed(2)] }); if (Game.mode === OpenWorld && OpenWorld.shake) OpenWorld.shake(0.25); } }
    else { if (!x.dead && M.t < 0.86) G3.hold(x, M.p, Math.atan2(-M.f.x, -M.f.z), 0.4); if (M.t > 0.86 && !M.out) { M.out = 1; KCS.wet(M.p); FX.blood(M.p.clone().add(V3(0, 1.2, 0)), M.f.clone().negate()); if (!x.dead) G3.release(x, { kb: M.f.clone().multiplyScalar(5).add(V3(0, 2.4, 0)) }); } } if (M.t > 1.0) { this.mode = null; this.M = null; this.set(0, 0); }
  },
  /* ---- 2 ---- */
  epitaph() { StandCtl.cd.kc2 = 22; this.ep = 6; this.epN = 3; this.two = true; this.set(3, 0.7); KCS.sight(); KCV.sight(1); HNet.emit({ k: 'kcp' }); this.tell('ep', 'The pink shapes are where they will be. The next three hits miss you, and your next chop counts twice.', 5000); },
  tickEp(dt) { this.ep -= dt; if ((this.gt -= dt) <= 0) { this.gt = 0.1; const now = performance.now(); for (const x of G3.all()) { if (x.pos.distanceTo(Player.pos) > 30) continue; let q = this.seen.get(x); if (!q) { this.seen.set(x, (q = { p: x.pos.clone(), v: V3(), at: now })); continue; } const s = (now - q.at) / 1000; if (s > 0.02) { const v = x.pos.clone().sub(q.p).divideScalar(s); if (v.length() < 25) q.v.lerp(v, 0.4); else q.v.set(0, 0, 0); q.p.copy(x.pos); q.at = now; } const sp = Math.hypot(q.v.x, q.v.z); if (sp < 0.35) continue; const hum = KCG.hum(x), o = q.v.clone(); o.y = 0; KCG.put(hum, '#ff86b4', 0.16, o.clone().multiplyScalar(0.45), 0.42); KCG.put(hum, '#8f5cff', 0.16, o.clone().multiplyScalar(0.95), 0.3); } } if (this.ep <= 0) { this.ep = 0; this.epN = 0; KCV.sight(0); this.seen.clear(); } },
  /* ---- 3 ---- */
  blood() { StandCtl.cd.kc3 = 12; this.set(4, 0.42); const P = Player, f = P.forward(), o = R.camera.position.clone().addScaledVector(f, 0.6).add(V3(0, -0.15, 0)); if (P.hp > 12) P.hp -= 5; for (let i = 0; i < 9; i++) FX.particles(o, 4, FX.geo.drop, FX.mat('#8a0f1e'), 9, 0.5, 8, f.clone().add(V3(rand(-0.3, 0.3), rand(-0.1, 0.25), rand(-0.3, 0.3))).normalize()); KCS.wet(null); Sfx.whoosh(); const L = G3.cone(6.5, 0.6); for (const x of L) { if (G3.isP(x)) { HNet.emit({ k: 'kcb', to: x.peer }); G3.hurt(x, 4, { stun: 0.35 }); } else { G3.hurt(x, 6, { stun: 2.2, dir: f, force: 1 }); if (x.jam != null) x.jam = Math.max(x.jam || 0, 3); } FX.blood(G3.head(x), V3(0, 0.3, 0)); FX.text(G3.head(x).add(V3(0, 0.45, 0)), 'BLINDED', '#ff8aa0', 0.28, 1.1); } HNet.emit({ k: 'kcf', p: HNet.a(o), f: [+f.x.toFixed(2), +f.y.toFixed(2), +f.z.toFixed(2)] }); StandCtl.noise(); },
  /* ---- 4 ---- */
  erase() { StandCtl.cd.kc4 = 40; this.sw = null; this.mode = 'cast'; this.M = { t: 0 }; this.set(5, 1.2); Sfx.tone({ freq: 60, to: 110, type: 'sawtooth', gain: 0.12, dur: 0.45 }); KCV.words('KING CRIMSON', 900); StandCtl.noise(); },
  go() { KCV.shatter({ T: 0.95 }); this.mode = null; this.M = null; this.er = 6; this.dr = 0; this.tk = 1; KCV.on(1); KCS.crack(null); Player.speedMul *= 1.45; this.fast = true; HNet.emit({ k: 'kce', s: 1, p: HNet.a(Player.pos), y: +Player.yaw.toFixed(2) }); this.tell('er', 'This time does not exist. Nobody can see you or touch you. Walk where you like, then click to end it with one blow.', 5200); },
  tickErase(dt) {
    this.er -= dt; if ((this.dr -= dt) <= 0) { this.dr = 1.1; KCS.drone(); } if (this.er < this.tk * 1 && this.er < 3) { this.tk = Math.ceil(this.er) - 1 || 0.001; } if ((this.gt -= dt) <= 0) { this.gt = 0.2; for (const x of G3.all()) { if (x.pos.distanceTo(Player.pos) < 27) KCG.put(KCG.hum(x), '#ff2a4c', 1.5, null, 0.4); } if (typeof Heist !== 'undefined' && Heist.active) for (const c of SK.civs()) if (c.hum && c.pos.distanceTo(Player.pos) < 20) KCG.put(c.hum, '#b0204a', 1.1, null, 0.3); } const s = Math.ceil(this.er); if (s !== this.ls) { this.ls = s; if (s <= 3 && s > 0) KCS.tick(); } if (this.er <= 0) this.endErase(true);
  },
  endErase(quiet) {
    if (this.er <= 0 && !this.fast) return; this.er = 0; if (this.fast) { this.fast = false; Player.speedMul = Math.max(0.2, Player.speedMul / 1.45); } KCV.shatter({ T: 0.75, tint: '#a01030' }); KCV.on(0); for (const q of KCG.L) if (q) q.life = Math.min(q.life, q.t + 0.2); KCS.crack(null); this.skT = 0.35; const P = Player.pos; HNet.emit({ k: 'kce', s: 0, p: HNet.a(P) });
    if (!StandCtl.summoned) return; for (const x of G3.all()) if (!G3.isP(x) && SXPB.foe(x) && x.pos.distanceTo(P) < 14) { G3.stun(x, 0.9); FX.text(G3.head(x).add(V3(0, 0.45, 0)), '?', '#ffd9e2', 0.36, 1.2); } if (quiet) return; this.mode = 'end'; const x = this.aim(4.6) || G3.cone(4.2, 0.1)[0] || null; this.M = { t: 0, x, f: x ? V3(x.pos.x - P.x, 0, x.pos.z - P.z).normalize() : StandCtl.fwd() }; this.set(7, 0.75); KCS.swing(null); StandCtl.noise();
  },
  tickEnd(dt) { const M = this.M; M.t += dt; if (!M.hit && M.t > 0.14) { M.hit = 1; const L = M.x && !M.x.dead ? [M.x] : []; for (const y of G3.cone(3.8, 0.35)) if (!L.includes(y)) L.push(y); for (const x of L.slice(0, 4)) { const pl = G3.isP(x), c = G3.chest(x), m = x === M.x ? 1 : 0.5; G3.hurt(x, (pl ? 80 : 170) * m, { stun: 1.4, dir: M.f, force: 8, push: XG.push(x, M.f, 6) }); KCS.blow(c, 1.2); for (let i = 0; i < 4; i++) FX.blood(c, M.f.clone().add(V3(rand(-0.5, 0.5), rand(0, 0.7), rand(-0.5, 0.5))).normalize()); FX.ring(c, '#ff2a4c', 2.4, 0.35); } if (L.length) { Player.kick -= 0.09; if (Game.mode === OpenWorld && OpenWorld.shake) OpenWorld.shake(0.4); HNet.emit({ k: 'kcd', p: HNet.a(G3.chest(L[0])), f: [+M.f.x.toFixed(2), +M.f.z.toFixed(2)] }); } else KCS.blow(null, 0.5); } if (M.t > 0.62) { this.mode = null; this.M = null; this.set(0, 0); } },
  /* ---- F ---- */
  skip() {
    const P = Player, x = this.aim(11), f0 = StandCtl.fwd(), a = P.pos.clone(); let q = null, yaw = P.yaw; const free = p => { const g = WOV.ground(p.x, p.y + 0.6, p.z); if (Math.abs(g - p.y) > 1.6) return null; const b = { pos: V3(p.x, g + 0.02, p.z), vel: V3(), R: 0.32, H: 1.7, onGround: true }; for (const s of ZG.near(p.x, p.z, 1)) if (ZG.solid(s) && p.x > s.min.x - 0.3 && p.x < s.max.x + 0.3 && p.z > s.min.z - 0.3 && p.z < s.max.z + 0.3 && s.min.y < g + 1.7 && s.max.y > g + 0.4) return null; return b.pos; };
    if (x) { const d = V3(x.pos.x - a.x, 0, x.pos.z - a.z).normalize(); for (const [k, r] of [[1.5, 0], [1.2, 0.5], [1.2, -0.5], [1.0, 1.1], [1.0, -1.1]]) { const v = d.clone().applyAxisAngle(V3(0, 1, 0), r), p = free(V3(x.pos.x + v.x * k, x.pos.y, x.pos.z + v.z * k)); if (p && G3.wall(V3(x.pos.x, x.pos.y + 1.1, x.pos.z), v, k) >= k - 0.02) { q = p; break; } } if (q) yaw = Math.atan2(-(x.pos.x - q.x), -(x.pos.z - q.z)); }
    if (!q) { const l = Math.min(6.5, G3.wall(V3(a.x, a.y + 1, a.z), f0, 7) - 0.5); for (let d = l; d > 1 && !q; d -= 0.6) q = free(a.clone().addScaledVector(f0, d)); } if (!q) { Sfx.deny(); return; }
    StandCtl.cd.kcf = 9; this.skT = 0.4; this.sw = null; const y0 = P.yaw; KCV.shatter({ T: 0.5 }); KCG.put(StandCtl.model && StandCtl.model.hum, '#ff2a4c', 0.9); KCS.crack(null); P.pos.copy(q); P.vel.set(0, 0, 0); P.yaw = yaw; if (x) P.pitch = clamp(P.pitch, -0.2, 0.1); if (P.fallY != null) P.fallY = q.y; if (StandCtl.model) StandCtl.model.root.position.copy(q); StandCtl.cd.kcm = 0; for (const z of G3.near(q, 12)) if (!G3.isP(z) && SXPB.foe(z)) G3.stun(z, 0.55); HNet.emit({ k: 'kcs', a: HNet.a(a), b: HNet.a(q), y: +y0.toFixed(2) }); if (x) FX.text(G3.head(x).add(V3(0, 0.5, 0)), '?', '#ffd9e2', 0.34, 0.9); this.tell('sk', 'Half a second is gone. Hit them now.', 2600);
  },
  /* ---- damage ---- */
  onDamage(d) {
    if (!StandCtl.summoned) return d; if (this.iframes()) return 0; if (this.ep > 0 && this.epN > 0) { const now = performance.now(); if (this.lh && now - this.lh < 260) return 0; this.lh = now; this.epN--; const r = SK.right(StandCtl.fwd()), s = Math.random() < 0.5 ? 1 : -1; Player.vel.addScaledVector(r, s * 7); KCS.tick(); Sfx.whoosh(); FX.text(R.camera.position.clone().addScaledVector(Player.forward(), 2.4).add(V3(0, 0.35, 0)), this.epN ? 'ALREADY SAW IT' : 'LAST ONE', '#ff9ab0', 0.18, 0.8); HNet.emit({ k: 'kcg' }); return 0; } return d * 0.85;
  },
  always(dt) { if (this.skT > 0) this.skT -= dt; if (!StandCtl.summoned && (this.mode || this.er > 0 || this.ep > 0 || this.sw)) this.reset(); },
  preMove() { if (!StandCtl.summoned) return; if (this.mode) { Player.vel.x = 0; Player.vel.z = 0; } },
  tick(dt) {
    if (this.actT > 0 && (this.actT -= dt) <= 0) this.act = 0; const S = this.sw; if (S) { S.t += dt; if (!S.did && S.t >= S.at) { S.did = 1; this.hit(); } if (S.t >= S.dur) this.sw = null; }
    if (this.mode === 'donut') this.tickDonut(dt); else if (this.mode === 'end') this.tickEnd(dt); else if (this.mode === 'cast') { this.M.t += dt; if (this.M.t > 0.5) this.go(); } if (this.er > 0) this.tickErase(dt); if (this.ep > 0) this.tickEp(dt); if (typeof Pilot !== 'undefined' && Pilot.on && this.ep > 0) { this.ep = 0; KCV.sight(0); } StandCtl.act = this.act;
  },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return; const f = S.fwd(), sc = Math.min(1, 0.01 + S.t * 6); m.root.visible = true; m.root.scale.setScalar(sc);
    if ((this.mode === 'donut' || this.mode === 'end') && this.M && this.M.x && this.M.x.pos) { const M = this.M, t = (M.p || M.x.pos).clone().addScaledVector(M.f, this.mode === 'donut' ? (M.hit ? -0.52 : -0.95) : -1.1); t.addScaledVector(SK.right(M.f), this.mode === 'donut' ? -0.17 : -0.2); m.root.position.lerp(t, 1 - Math.exp(-26 * dt)); m.root.rotation.set(0, Math.atan2(M.f.x, M.f.z), 0); return; }
    if (standFrontAct('kc', S.act)) { const Q = standFrontSpot(Player.pos, f); m.root.position.lerp(Q.p, 1 - Math.exp(-22 * dt)); m.root.rotation.set(0, Q.yaw, 0); return; } m.root.rotation.x = 0; S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { if (m === StandCtl.model) m.side = this.side; KCM.pose(m, act, t, Pose3.dt(m, t)); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, standFrontAct('kc', S.act), S.act, S.t); void dt; }
};
Object.assign(KITS, { kc: KCK });
if (!ARROW_POOL.includes('kc')) ARROW_POOL.push('kc');
if (typeof BORROW !== 'undefined') BORROW.kc = { name: 'Skip', start() { KCK.skip(); return { t: 0, act: 6 }; }, tick(s, dt) { s.t += dt; return s.t > 0.3; } };
if (typeof PSense !== 'undefined') PSense.kc = function (dt) { let n = 0; for (const B of this.people(dt, 22)) { if (B.sp < 0.4) continue; n++; if (n < 10 && Math.random() < dt * 9) KCG.put(KCG.hum(B.x), '#ff86b4', 0.2, V3(B.q.v.x, 0, B.q.v.z).multiplyScalar(0.5), 0.3); } return n ? `Half a second ahead · ${n} moving` : 'Half a second ahead · nobody is moving'; };

/* ======================= for everyone else ======================= */
HNet.on.kce = (d, peer, rp) => {
  const p = HNet.v(d.p); if (!p || !rp) return; const near = p.distanceTo(Player.pos); if (d.s) { KCG.put(rp.hum, '#ff2a4c', 2.2, null, 0.6); return; } if (near > 60) return; KCS.crack(p); FX.ring(p.clone().add(V3(0, 0.1, 0)), '#ff2a4c', 2.6, 0.45); if (near < 26 && !Player.downed && Player.enabled) { KCV.shatter({ T: 0.7, tint: '#a01030' }); KCV.words('Time skipped', 1100); }
};
HNet.on.kcs = (d, peer, rp) => { const a = HNet.v(d.a), b = HNet.v(d.b); if (!a || !b || !rp) return; KCG.put(rp.hum, '#ff2a4c', 0.9); if (a.distanceTo(b) < 16) { rp.pos.copy(b); if (rp.tpos) rp.tpos.copy(b); } if (b.distanceTo(Player.pos) < 14 && !Player.downed) { KCV.shatter({ T: 0.45 }); KCS.crack(b); } };
HNet.on.kcd = d => { const p = HNet.v(d.p), f = Array.isArray(d.f) && d.f.every(Number.isFinite) ? V3(d.f[0], 0, d.f[1]) : V3(0, 0, 1); if (!p || p.distanceTo(Player.pos) > 80) return; KCS.blow(p, 1.1); KCS.wet(p); for (let i = 0; i < 4; i++) FX.blood(p, f.clone().add(V3(rand(-0.4, 0.4), rand(0, 0.6), rand(-0.4, 0.4))).normalize()); FX.ring(p, '#ff3a5c', 1.7, 0.3); };
HNet.on.kcf = d => { const p = HNet.v(d.p), f = HNet.v(d.f); if (!p || !f || p.distanceTo(Player.pos) > 60) return; for (let i = 0; i < 6; i++) FX.particles(p, 4, FX.geo.drop, FX.mat('#8a0f1e'), 9, 0.5, 8, f.clone().add(V3(rand(-0.3, 0.3), rand(-0.1, 0.25), rand(-0.3, 0.3))).normalize()); KCS.wet(p); };
HNet.on.kcb = d => { if (d.to !== HNet.me() || Player.downed || (SK.iframed && SK.iframed())) return; KCV.blind(3000); KCS.wet(null); UI.toast('Blood in your eyes.', 'red', 1600); };
HNet.on.kcp = (d, peer, rp) => { if (rp && rp.pos.distanceTo(Player.pos) < 40) FX.ring(rp.pos.clone().add(V3(0, 1.9, 0)), '#ff86b4', 1, 0.5); };
HNet.on.kcg = (d, peer, rp) => { if (rp && rp.pos.distanceTo(Player.pos) < 50) { KCG.put(rp.hum, '#ff86b4', 0.6); Sfx.whoosh(); } };

/* ======================= wiring ======================= */
{
  const warn = e => { if (!KCK._w || performance.now() - KCK._w > 4000) { KCK._w = performance.now(); console.warn('king crimson', e); } };
  const mk0 = makeStand; makeStand = function (id, sk) { return STANDS[id] && STANDS[id].feat === 'kc9' ? KCM.model(id, sk) : mk0(id, sk); };
  const gf0 = Game.frame; Game.frame = function (dt) { const r = gf0.apply(this, arguments), d = Math.min(dt, 0.05); try { KCG.update(d); KCV.update(d); } catch (e) { warn(e); } return r; };
  const rr0 = R.render; R.render = function () { let on = false; try { on = KCV.before(); } catch (e) { warn(e); } try { return rr0.apply(this, arguments); } finally { if (on) KCV.after(); if (KCV.q) KCV.snap(); } };
  const wipe = () => { try { KCK.reset(); KCG.clear(); KCV.clear(); KCK.seen.clear(); } catch (e) { warn(e); } };
  const sw0 = Game.setWorld; Game.setWorld = function () { wipe(); return sw0.apply(this, arguments); };
  const clr0 = SK.clear; SK.clear = function () { KCK.reset(); return clr0.apply(this, arguments); };
  const ds0 = StandCtl.desummon; StandCtl.desummon = function () { if (this.id === 'kc' && this.summoned) KCK.reset(); return ds0.apply(this, arguments); };
  // in erased time nobody can see you
  const iv0 = SK.invisT; SK.invisT = function (t) { return iv0.call(this, t) || !!(t.local && KCK.er > 0); };
  const lf0 = SK.localFlags; SK.localFlags = function () { const o = lf0.apply(this, arguments); if (KCK.er > 0) o.iv = true; return o; };
  const rf0 = SK.remoteFlags; SK.remoteFlags = function (rp) { const o = rf0.apply(this, arguments); if (rp && rp.X && rp.X.kce) o.iv = true; return o; };
  if (typeof StandPvp !== 'undefined') { const up0 = StandPvp.update; StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.kit === 'kc') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); }; }
  const pr0 = SK.presence; SK.presence = function () { const X = pr0.apply(this, arguments); if (StandCtl.id === 'kc' && KCK.er > 0) X.kce = 1; if (StandCtl.id === 'kc' && StandCtl.summoned && (KCK.mode === 'donut' || KCK.mode === 'end') && KCK.M && StandCtl.model) { const p = StandCtl.model.root.position; X.kcx = [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +StandCtl.model.root.rotation.y.toFixed(2)]; } return X; };
  const ru0 = RemotePlayer.prototype.update; RemotePlayer.prototype.update = function (dt) {
    const r = ru0.apply(this, arguments), X = this.X || {}; try { if (X.kce) { this.root.visible = false; if (this.stand) this.stand.root.visible = false; this._kce = true; } else if (this._kce) { this._kce = false; this.root.visible = true; if (this.stand) this.stand.root.visible = true; KCG.put(this.hum, '#ff2a4c', 0.8); } const a = X.kcx; if (this.stand && this.stand.kind === 'kc' && Array.isArray(a) && a.length === 4 && a.every(Number.isFinite) && Math.hypot(a[0] - this.pos.x, a[2] - this.pos.z) < 12) { const m = this.stand.root; this._kx = (this._kx || m.position.clone()).lerp(V3(a[0], a[1], a[2]), 1 - Math.exp(-18 * dt)); m.position.copy(this._kx); m.rotation.set(0, a[3], 0); } else this._kx = null; } catch (e) { warn(e); } return r;
  };
  if (typeof Heist !== 'undefined') { const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) wipe(); return r; }; }
  const ox0 = OpenWorld.exit; OpenWorld.exit = function () { wipe(); return ox0.apply(this, arguments); };
  const tg0 = SK.tag; SK.tag = function () { let s = ''; if (StandCtl.id === 'kc' && StandCtl.summoned) { if (KCK.er > 0) s = `ERASED TIME · ${KCK.er.toFixed(1)}s · click to end it`; else if (KCK.ep > 0) s = `EPITAPH · ${KCK.ep.toFixed(1)}s · ${KCK.epN} left to dodge`; } if (!s) return tg0.apply(this, arguments); const el = this.ui().tag; if ($('#hud').hidden) { el.style.display = 'none'; return; } el.style.display = 'block'; if (el.textContent !== s) el.textContent = s; };
  if (typeof STAND_CALLS !== 'undefined') STAND_CALLS.kc = ['king crimson', 'kingu kurimuzon', 'キング クリムゾン', 'キングクリムゾン'];
}
