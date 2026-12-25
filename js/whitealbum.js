'use strict';
/* =====================================================================
   whitealbum.js: White Album, a Mythical Stand.
     A suit of ice you wear. You don't walk in it, you skate, on
     streets, up to speed with cars, and straight out over the sea: the
     water freezes under your blades. Friends can follow on the ice.
     Bullets bounce off it everywhere but one place: the air hole at the
     back of the neck.
     M1 Frost fists: every punch freezes them a little more. Frozen
       solid, one more punch shatters the ice
     1 Flash freeze: a wave of ice along the ground. It freezes people
       and cars, and lays a road over water
     2 Skate kick: a dash that ends in a blade
     3 Ice wall: a wall of ice, for hiding behind. It melts
     4 Gently Weeps: you freeze the air itself. Every bullet flies back
   ===================================================================== */
STANDS.wa = {
  name: 'White Album', rarity: 'mythical', pal: ['#e3eef7', '#5aa5dc', '#e367af'], feat: 'wa9', kit: 'wa', cry: 'WHITE ALBUM!', ability: 'Absolute zero', stealthOk: false,
  desc: 'A suit of ice that you wear. You skate everywhere in it, faster the longer you keep going, and the sea freezes under your blades so you can skate right out over it. Friends can walk on the ice you leave, and people who run over it slip. Bullets bounce off, except at the air hole on the back of your neck, so do not turn your back on anyone with a gun. Click for frost fists: each punch freezes them a little more, and once they are frozen solid the next punch shatters the ice. 1 Flash freeze: a wave of ice that freezes people and cars, or lays a road over water. 2 Skate kick: a dash that ends in a blade. 3 Ice wall. 4 Gently Weeps: the air itself freezes around you, the hole in your neck is covered, and every bullet flies back at whoever fired it.'
};
if (!ARROW_POOL.includes('wa')) ARROW_POOL.push('wa');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.wa = '#8fb9dc';
if (typeof PILOT !== 'undefined') PILOT.wa = { no: 'You are wearing it. It goes where you go.' };

/* ======================= the suit ======================= */
const WAM = {
  _g: new Map(), _m: new Map(), full: 0,
  /* hairline cracks, like ice that has been hit */
  crack() {
    return this._ct || (this._ct = Tex.make(512, 512, (g, w) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, w); for (let i = 0; i < 26; i++) { const x = rand(0, w), y = rand(0, w), r = rand(30, 90), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(150,185,225,.22)'); q.addColorStop(1, 'rgba(150,185,225,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
      g.lineJoin = 'round'; g.lineCap = 'round';
      for (let i = 0; i < 30; i++) { let x = rand(0, w), y = rand(0, w), a = rand(0, TAU); const P = [[x, y]]; for (let k = 0; k < 7; k++) { a += rand(-1.3, 1.3); x += Math.cos(a) * rand(5, 17); y += Math.sin(a) * rand(5, 17); P.push([x, y]); } g.strokeStyle = 'rgba(38,52,78,.62)'; g.lineWidth = rand(0.9, 1.9); for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { g.beginPath(); P.forEach((p, k) => k ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy)); g.stroke(); } }
    }));
  },
  mats(standId, skinId) {
    const key = standId + '|' + (skinId || ''); if (this._m.has(key)) return this._m.get(key); const S = standMats(standId, skinId), pal = S.pal || STANDS.wa.pal, t = this.crack();
    const X = { key, pal, arm: new THREE.MeshStandardMaterial({ vertexColors: true, map: t, roughness: 0.2, metalness: 0.06, emissive: '#6f9cc8', emissiveIntensity: 0.1, envMapIntensity: 1.1 }), hand: new THREE.MeshStandardMaterial({ color: pal[0], map: t, roughness: 0.24, metalness: 0.06, emissive: '#6f9cc8', emissiveIntensity: 0.1 }),
      helm: new THREE.MeshStandardMaterial({ map: this.helmTex(pal), roughness: 0.2, metalness: 0.06, alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#6f9cc8', emissiveIntensity: 0.1 }), visor: new THREE.MeshStandardMaterial({ map: this.visorTex(pal), transparent: true, depthWrite: false, roughness: 0.05, metalness: 0.1 }) };
    this._m.set(key, X); return X;
  },
  /* the front of the helmet: two eyes of clear ice that run together down to the chin */
  hole(g, cx, cy, k, pad = 0) { const X = x => cx + x * k, Y = y => cy + y * k, p = pad; g.beginPath(); g.moveTo(X(0), Y(-14 + p)); g.bezierCurveTo(X(-14), Y(-46 - p), X(-40), Y(-66 - p), X(-66), Y(-64 - p)); g.bezierCurveTo(X(-100 - p), Y(-60), X(-104 - p), Y(-16), X(-88 - p), Y(14)); g.bezierCurveTo(X(-72 - p), Y(52), X(-44 - p), Y(96), X(-24), Y(116 + p)); g.quadraticCurveTo(X(0), Y(128 + p), X(24), Y(116 + p)); g.bezierCurveTo(X(44 + p), Y(96), X(72 + p), Y(52), X(88 + p), Y(14)); g.bezierCurveTo(X(104 + p), Y(-16), X(100 + p), Y(-60), X(66), Y(-64 - p)); g.bezierCurveTo(X(40), Y(-66 - p), X(14), Y(-46 - p), X(0), Y(-14 + p)); g.closePath(); },
  helmTex(pal) {
    const t = Tex.make(1024, 512, (g, w, h) => {
      const c = this.crack().canvas || this.crack().image; g.fillStyle = pal[0]; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.drawImage(c, 0, 0, 512, 512); g.drawImage(c, 512, 0, 512, 512); g.globalCompositeOperation = 'source-over';
      // the black seam under the ears, down to the jaw
      g.fillStyle = '#14161d'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 150, 258); g.quadraticCurveTo(256 + s * 128, 330, 256 + s * 92, 392); g.lineTo(256 + s * 120, 412); g.quadraticCurveTo(256 + s * 158, 340, 256 + s * 168, 268); g.closePath(); g.fill(); }
      this.hole(g, 256, 262, 1.12, 13); g.fillStyle = '#14161d'; g.fill(); this.hole(g, 256, 262, 1.12, 6); g.fillStyle = XG.hex(pal[1], 0.55); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; this.hole(g, 256, 262, 1.12, 0); g.fill(); g.restore();
      // the one place that isn't armour: the air hole at the back of the neck
      g.fillStyle = '#14161d'; g.beginPath(); g.ellipse(768, 352, 26, 17, 0, 0, TAU); g.fill();
    }, { repeat: false }); t.wrapS = THREE.RepeatWrapping; return t;
  },
  visorTex(pal) {
    const t = Tex.make(1024, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h); this.hole(g, 256, 262, 1.12, 8); g.fillStyle = 'rgba(190,225,255,.13)'; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 86, 188); g.lineTo(256 + s * 6, 296); g.stroke(); } g.restore();
      for (const s of [-1, 1]) { g.lineCap = 'round'; const cx = 256 + s * 84, cy = 208; g.fillStyle = pal[1]; g.beginPath(); g.arc(cx, cy, 22, 0, TAU); g.fill(); g.strokeStyle = XG.hex(pal[1], 0.42); g.lineWidth = 4; g.stroke(); g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU * 2.1 * s, r = 2 + i / 40 * 16; i ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : g.moveTo(cx, cy); } g.stroke(); }
    }, { repeat: false }); t.wrapS = THREE.RepeatWrapping; return t;
  },
  /* one shape per body, kept and shared */
  build(hum, pal) {
    const D = hum.dim, key = [D.H, D.B, D.A, D.LG, hum.body, hum.headR.toFixed(3), D.tw.toFixed(3), hum.bustAmt.toFixed(3), hum.torsoZ.toFixed(2), pal.join()].join('|'); if (this._g.has(key)) return this._g.get(key);
    const A = pal[0], V = pal[1], PK = pal[2], DC = SF.mix(V, '#6a3fcf', 0.6), K = '#14161d', ST = '#aebccb', A2 = SF.mix(A, '#7fa2c4', 0.32), S = new THREE.SphereGeometry(1, 14, 10), G = {}, put = (k, l) => (G[k] = G[k] || []).push(...l);
    /* an oval vent lying on a round limb: a = angle from the front, rx/rz = how thick it is there */
    const vent = (a, y, rx, rz, w, h, tilt = 0, col = V) => { const sx = Math.sin(a), cz = Math.cos(a), ry = Math.atan2(sx / rx, cz / rz), x = sx * rx, z = cz * rz, nx = Math.sin(ry), nz = Math.cos(ry); return [[S, K, [x, y, z, 0, ry, tilt, w * 1.24, h * 1.42, 0.008]], [S, col, [x + nx * 0.003, y, z + nz * 0.003, 0, ry, tilt, w, h, 0.0105]]]; };
    const disc = (a, y, rx, rz, r, h = r) => { const sx = Math.sin(a), cz = Math.cos(a), ry = Math.atan2(sx / rx, cz / rz), x = sx * rx, z = cz * rz, nx = Math.sin(ry), nz = Math.cos(ry); return [[S, A, [x, y, z, 0, ry, 0, r * 1.45, h * 1.4, 0.016]], [S, K, [x + nx * 0.008, y, z + nz * 0.008, 0, ry, 0, r * 1.14, h * 1.12, 0.012]], [S, DC, [x + nx * 0.012, y, z + nz * 0.012, 0, ry, 0, r, h, 0.014]], [S, SF.mix(DC, '#ffffff', 0.35), [x + nx * 0.0215 - r * 0.25 * nz, y + h * 0.35, z + nz * 0.0215 + r * 0.25 * nx, 0, ry, 0.5, r * 0.34, h * 0.2, 0.005]]]; };
    const tube = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);
    // ---- body: chest plates, ribs, shoulder blades
    const L = D.L, sy = py => py * L - 0.02, PR = [[0.9, -0.06], [0.9, 0.02], [0.83, 0.12], [0.77, 0.25], [0.82, 0.38], [0.94, 0.52], [1.04, 0.64], [1.08, 0.75], [1.05, 0.85], [0.92, 0.92], [0.66, 0.97], [0.42, 1.0]], gs = (v, w) => Math.exp(-v * v / (w * w)), R0 = (py, a) => { const fr = Math.cos(a), sd = Math.abs(Math.sin(a)), fe = hum.female ? 0.25 : 1; let r = profR(PR, py) * D.tw * (hum.female ? 0.95 : 1) + 0.012; if (fr > 0) { const pec = gs(sd - 0.42, 0.34) * (py > 0.71 ? gs(py - 0.71, 0.15) : gs(py - 0.71, 0.085)); r += 0.024 * pec * fe - 0.009 * gs(sd, 0.07) * gs(py - 0.6, 0.28); for (const q of [0.17, 0.3, 0.43]) r += 0.0075 * gs(sd - 0.2, 0.14) * gs(py - q, 0.05); } else r += 0.026 * gs(py - 0.74, 0.2) * gs(sd - 0.52, 0.3) - 0.01 * gs(sd, 0.08) * gs(py - 0.5, 0.4); return r; }, ink = (x, y, z) => { const py = (y + 0.02) / L, q = Math.max(0.05, R0(Math.min(py, 0.98), z > 0 ? 0.5 : 2.6)), sd = Math.min(1, Math.abs(x) / q), b = z > 0 ? Math.max(gs(sd, 0.045) * gs(py - 0.58, 0.24), gs(py - 0.6 - 0.05 * sd, 0.016) * gs(sd - 0.42, 0.36) * 1.1, gs(sd, 0.4) * Math.max(gs(py - 0.235, 0.012), gs(py - 0.365, 0.012)) * 0.7) : Math.max(gs(sd, 0.05) * gs(py - 0.5, 0.4), 0); return SF.mix(A, '#54708f', Math.min(0.85, b)); };
    const rows = [-0.04, 0.02, 0.07, 0.12, 0.165, 0.2, 0.235, 0.27, 0.3, 0.335, 0.365, 0.4, 0.43, 0.47, 0.51, 0.55, 0.58, 0.6, 0.62, 0.64, 0.67, 0.71, 0.76, 0.81, 0.86, 0.9, 0.935, 0.965, 0.985, 1.0], C = 64, P = [], U = [], I = []; rows.forEach((py, r) => { for (let c = 0; c <= C; c++) { const a = c / C * TAU, q = R0(py, a) * (py > 0.99 ? 0.9 : 1), x = Math.sin(a) * q, z = Math.cos(a) * q * hum.torsoZ * 1.04 + (Math.cos(a) > 0 ? hum.bustDZ(py, x) : 0); P.push(x, sy(py), z); U.push(c / C * 3, py * 2); if (r && c) { const b = r * (C + 1) + c; I.push(b - C - 2, b - C - 1, b, b - C - 2, b, b - 1); } } });
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); tg.setIndex(I); tg.computeVertexNormals();
    const tv = (a, py, w, h, tilt) => { const q = R0(py, a), rz = q * hum.torsoZ * 1.04, l = vent(a, sy(py), q, rz, w, h, tilt), dz = Math.cos(a) > 0 ? hum.bustDZ(py, Math.sin(a) * q) : 0; for (const e of l) e[2][2] += dz; return l; };
    put('spine', [[tg, ink, []]]); for (const s of [1, -1]) { put('spine', [...tv(s * 0.8, 0.76, 0.02, 0.05, s * 0.12), ...tv(s * 0.42, 0.565, 0.046, 0.015, s * 0.16), ...tv(s * 1.12, 0.5, 0.036, 0.0125, s * 0.2), ...tv(s * 1.12, 0.415, 0.034, 0.012, s * 0.2), ...tv(s * 1.12, 0.33, 0.03, 0.011, s * 0.2), ...tv(s * 0.36, 0.36, 0.03, 0.011, 0)]); for (let i = 0; i < 4; i++) put('spine', tv(Math.PI - s * (0.6 - i * 0.03), 0.8 - i * 0.12, 0.05 - i * 0.004, 0.0165, s * 0.12)); put('spine', [[new THREE.ConeGeometry(0.066, 0.3, 14), A, [s * D.tw * 0.52, sy(0.9), -D.tw * 0.62, -0.32, 0, s * 0.14, 1, 1, 0.42]]]); }
    put('spine', [[new THREE.TorusGeometry(D.tw * 0.37, 0.023, 8, 28), A2, [0, sy(1.0) + 0.004, 0, Math.PI / 2, 0, 0, 1, 0.8, 1]]]);
    put('neck', [[new THREE.CylinderGeometry(0.066 * D.sq, 0.076 * D.sq, 0.12, 16), K, [0, 0.03, 0]], [new THREE.TorusGeometry(0.068 * D.sq, 0.007, 6, 20), A2, [0, 0.012, 0, Math.PI / 2, 0, 0]], [new THREE.TorusGeometry(0.066 * D.sq, 0.007, 6, 20), A2, [0, 0.04, 0, Math.PI / 2, 0, 0]]]);
    put('hips', [[S, A, [0, 0.005, -0.004, 0, 0, 0, D.pw * 0.5 + 0.018, 0.11, D.pd * 0.5 + 0.03]], [S, K, [0, -0.045, 0, 0, 0, 0, D.pw * 0.36, 0.09, D.pd * 0.5 + 0.012]], [new THREE.TorusGeometry(D.tw * 0.86 + 0.01, 0.013, 8, 30), K, [0, 0.055, 0, Math.PI / 2, 0, 0, 1, hum.torsoZ * 1.1, 1]]]);
    // ---- limbs
    for (const s of [1, -1]) {
      const k = s > 0 ? 'L' : 'R', q = D.ur / 0.05, f = D.fr / 0.043, t = D.tr / 0.074, c = D.sr / 0.058, ua = D.ua / 0.28, fa = D.fa / 0.26, th = D.thigh / 0.43, sh = D.shin / 0.41;
      put('sh' + k, [[S, A, [s * 0.008, 0.004, 0, 0, 0, 0, 0.084 * q, 0.082 * q, 0.084 * q]], ...disc(s * 1.28, -0.004, 0.078 * q, 0.078 * q, 0.04 * q, 0.047 * q), [tube([[0.001, -0.275 * ua], [0.047 * q, -0.272 * ua], [0.057 * q, -0.22 * ua], [0.068 * q, -0.15 * ua], [0.066 * q, -0.09 * ua], [0.055 * q, -0.03 * ua], [0.04, 0]]), A, []], ...[-0.115, -0.158, -0.2].flatMap((y, i) => vent(s * 0.62, y * ua, (0.067 - i * 0.003) * q, (0.067 - i * 0.003) * q, 0.03, 0.0125, s * 0.12))]);
      put('el' + k, [[S, K, [0, 0, 0, 0, 0, 0, 0.05 * f, 0.05 * f, 0.05 * f]], ...disc(s * Math.PI / 2, 0, 0.044 * f, 0.044 * f, 0.023 * f), [tube([[0.001, -0.258 * fa], [0.039 * f, -0.255 * fa], [0.044 * f, -0.2 * fa], [0.057 * f, -0.12 * fa], [0.058 * f, -0.07 * fa], [0.05 * f, -0.025 * fa], [0.03, -0.01]]), A, []], ...[-0.066, -0.108, -0.148].flatMap((y, i) => vent(s * 0.85, y * fa, (0.0585 - i * 0.004) * f, (0.0585 - i * 0.004) * f, 0.026, 0.0115, s * 0.1)), [new THREE.TorusGeometry(0.042 * f, 0.01, 8, 18), K, [0, -0.235 * fa, 0, Math.PI / 2, 0, 0]], [new THREE.TorusGeometry(0.043 * f, 0.01, 8, 18), A, [0, -0.252 * fa, 0, Math.PI / 2, 0, 0]]]);
      put('hip' + k, [[S, A, [0, -0.005, 0, 0, 0, 0, 0.098 * t, 0.1 * t, 0.1 * t]], ...disc(s * 0.95, -0.02, 0.092 * t, 0.096 * t, 0.047 * t, 0.058 * t), [tube([[0.001, -0.405 * th], [0.06 * t, -0.4 * th], [0.074 * t, -0.34 * th], [0.092 * t, -0.23 * th], [0.1 * t, -0.13 * th], [0.095 * t, -0.04 * th], [0.07 * t, 0.02]], 18), A, []], ...[-0.135, -0.19, -0.245].flatMap((y, i) => vent(s * 0.42, y * th, (0.099 - i * 0.004) * t, (0.099 - i * 0.004) * t, 0.044 - i * 0.003, 0.0165, -s * 0.12)), ...[-0.16, -0.22].flatMap(y => vent(s * 1.75, y * th, 0.096 * t, 0.096 * t, 0.026, 0.013, 0))]);
      put('knee' + k, [[S, K, [0, 0, 0, 0, 0, 0, 0.066 * c, 0.066 * c, 0.066 * c]], ...disc(0, 0.004, 0.062 * c, 0.062 * c, 0.036 * c, 0.04 * c), [tube([[0.001, -0.4 * sh], [0.045 * c, -0.395 * sh], [0.048 * c, -0.32 * sh], [0.063 * c, -0.21 * sh], [0.075 * c, -0.125 * sh], [0.071 * c, -0.07 * sh], [0.056 * c, -0.03 * sh], [0.03, -0.015]], 18), A, []], ...[-0.108, -0.158].flatMap((y, i) => vent(s * 0.55, y * sh, (0.0745 - i * 0.003) * c, (0.0745 - i * 0.003) * c, 0.034, 0.0155, -s * 0.14)), [new THREE.TorusGeometry(0.05 * c, 0.012, 8, 18), A2, [0, -0.375 * sh, 0, Math.PI / 2, 0, 0]]]);
      // ---- boots, and a long blade under each
      const bl = new THREE.Shape(); bl.moveTo(-0.185, -0.1); bl.quadraticCurveTo(-0.2, -0.128, -0.17, -0.13); bl.lineTo(0.2, -0.13); bl.quadraticCurveTo(0.285, -0.128, 0.312, -0.05); bl.lineTo(0.3, -0.045); bl.quadraticCurveTo(0.268, -0.103, 0.2, -0.106); bl.closePath(); const bg = new THREE.ExtrudeGeometry(bl, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 1, curveSegments: 10 }); bg.translate(0, 0, -0.003); bg.rotateY(-Math.PI / 2);
      put('foot' + k, [...disc(Math.PI / 2, 0.016, 0.044, 0.044, 0.02), ...disc(-Math.PI / 2, 0.016, 0.044, 0.044, 0.02), [S, A, [0, -0.018, 0.0, 0, 0, 0, 0.056, 0.06, 0.066]], [S, A, [0, -0.04, 0.078, 0.12, 0, 0, 0.054, 0.043, 0.115]], [S, A2, [0, -0.052, 0.145, 0.1, 0, 0, 0.043, 0.026, 0.06]], [new THREE.TorusGeometry(0.05, 0.005, 5, 18), K, [0, -0.03, 0.065, 0.35, 0, 0, 1, 0.8, 1]], [S, K, [0, -0.071, 0.045, 0, 0, 0, 0.044, 0.01, 0.14]], [new THREE.CylinderGeometry(0.011, 0.008, 0.04, 8), ST, [0, -0.09, -0.05]], [new THREE.CylinderGeometry(0.011, 0.008, 0.04, 8), ST, [0, -0.09, 0.12]], [bg, (x, y) => y < -0.122 ? '#f2f8ff' : ST, []]]);
    }
    // ---- helmet
    const hr = hum.headR, SX = 0.92 * 1.15 * hr, SY = 1.12 * 1.12 * hr, SZ = 0.98 * 1.17 * hr, cy = hr * 1.02, at = (lon, lat, off = 0) => { const cl = Math.cos(lat), n = lat < 0 ? 1 - 0.46 * Math.pow(-lat / 1.57, 1.25) : 1; return V3(Math.sin(lon) * cl * (SX + off) * n, cy + Math.sin(lat) * (SY + off), Math.cos(lon) * cl * (SZ + off) * (lat < 0 ? 1 - 0.1 * Math.pow(-lat / 1.57, 2) : 1)); };
    const ball = (off, n0, n1, t0, t1) => { const g = new THREE.SphereGeometry(1, n0, n1, 0, TAU, t0, t1), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const v = V3().fromBufferAttribute(p, i), q = at(Math.atan2(v.x, v.z), Math.asin(clamp(v.y, -1, 1)), off); p.setXYZ(i, q.x, q.y, q.z); uv.setY(i, 1 - Math.acos(clamp(v.y, -1, 1)) / Math.PI); } g.computeVertexNormals(); return g; };
    G.helm = ball(0, 56, 34, 0, Math.PI * 0.86); G.visor = ball(-0.004, 56, 26, Math.PI * 0.22, Math.PI * 0.6);
    const ln = []; for (let i = 0; i <= 14; i++) ln.push(at(0, lerp(2.3, 0.5, i / 14), 0.003)); const c0 = at(0, 0.315, 0.006), up = at(0, 0.45, 0.006).sub(c0).normalize(), nr = V3(0, 0.3, 1).normalize(), rt = V3().crossVectors(up, nr).normalize(); for (let i = 0; i <= 34; i++) { const u = i / 34, a = Math.PI / 2 + u * TAU * 1.85, r = lerp(0.0215, 0.002, u) * hr / 0.123; ln.push(c0.clone().addScaledVector(rt, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r).addScaledVector(nr, 0.003 + u * 0.004)); }
    const hd = [[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ln), 130, 0.0045 * hr / 0.123, 6), PK, []], [S, A, [c0.x, c0.y, c0.z - 0.008, 0.3, 0, 0, 0.026 * hr / 0.123, 0.026 * hr / 0.123, 0.009]]];
    for (const s of [1, -1]) { const e = at(s * 0.95, 0.82, -0.006), w = hr / 0.123; hd.push([new THREE.ConeGeometry(0.04 * w, 0.092 * w, 9), A, [e.x, e.y + 0.026 * w, e.z - 0.018, -0.18, 0, -s * 0.42, 1, 1, 0.8]], [new THREE.ConeGeometry(0.029 * w, 0.062 * w, 3), K, [e.x + s * 0.003, e.y + 0.021 * w, e.z - 0.002, -0.18, 0, -s * 0.42, 1, 1, 0.8]], [new THREE.ConeGeometry(0.02 * w, 0.045 * w, 3), PK, [e.x + s * 0.003, e.y + 0.02 * w, e.z + 0.008, -0.18, 0, -s * 0.42, 1, 1, 0.8]]); }
    const nh = at(Math.PI, -0.585, 0.002); hd.push([new THREE.TorusGeometry(0.021 * hr / 0.123, 0.006, 8, 20), A2, [nh.x, nh.y, nh.z, 0.55, 0, 0, 1.25, 0.85, 1]]);
    const out = { helm: G.helm, visor: G.visor, j: {}, hole: nh, lift: 0.058 }; delete G.helm; delete G.visor; G.head = hd; for (const j in G) out.j[j] = XG.merge(G[j]); this._g.set(key, out); return out;
  },
  /* put it on somebody. Their own clothes are hidden underneath, and come back when it comes off */
  wear(hum, standId, skinId) {
    if (!hum || !hum.j || !hum.dim) return null; const X = this.mats(standId || 'wa', skinId), B = this.build(hum, X.pal), W = { hum, on: [], hid: [], hands: [], lift: B.lift, X }, js = new Set(Object.values(hum.j)); js.add(hum.root);
    hum.root.traverse(o => { if (!o.isMesh || o === hum.headMesh || o.userData.hl) return; let q = o.parent; if (q === hum.hairGroup || q === hum.accGroup || (q && (q.parent === hum.hairGroup || q.parent === hum.accGroup))) { W.hid.push([o, o.visible]); return; } if (!js.has(q)) return; if (q === hum.j.handL || q === hum.j.handR) { if (!W.hands.some(h => h[0].parent === q)) W.hands.push([o, o.material]); return; } W.hid.push([o, o.visible]); });
    for (const h of W.hid) h[0].visible = false; for (const h of W.hands) h[0].material = X.hand;
    for (const j in B.j) if (hum.j[j]) W.on.push(mesh(B.j[j], X.arm, hum.j[j])); W.on.push(mesh(B.helm, X.helm, hum.j.head)); const v = mesh(B.visor, X.visor, hum.j.head); v.castShadow = v.receiveShadow = false; v.renderOrder = 2; W.on.push(v);
    W.off = () => { for (const m of W.on) if (m.parent) m.parent.remove(m); for (const h of W.hid) h[0].visible = h[1]; for (const h of W.hands) h[0].material = h[1]; W.on.length = 0; W.hid.length = 0; W.hands.length = 0; }; return W;
  },
  /* `full`: with somebody inside, for portraits. Otherwise there's nothing to see: it's worn */
  model(standId, skinId) {
    if (!this.full) return { root: new THREE.Group(), kit: 'wa', kind: 'wa', idle() { } };
    let hum; try { hum = makePlayerAvatar(Save.data.ap, {}); } catch (e) { hum = new Humanoid({ skin: '#e0b48a', hair: 'Buzz', outfit: [] }); } const W = this.wear(hum, standId, skinId), root = new THREE.Group(), m = { root, kit: 'wa', kind: 'wa', body: hum, suit: W, preview: { s: 1, y: 0.1 } }; root.add(hum.root); hum.root.position.y = W.lift;
    m.idle = (t) => { hum.resetPose(); WAM.stance(hum, t); }; m.idle(0); return m;
  },
  stance(h, t) { const s = Math.sin(t * 1.5) * 0.03; h.set({ spine: [0.22 + s, 0.15, 0], chest: [0.06, 0.1, 0], head: [-0.2 - s, -0.2, 0], hipL: [-0.42, 0, 0.16], kneeL: [0.62, 0, 0], footL: [-0.1, 0, -0.1], hipR: [0.06, 0, -0.2], kneeR: [0.3, 0, 0], footR: [-0.1, 0, 0.12], shL: [-0.35, 0, 0.75 + s], elL: [-1.25, -0.3, 0], shR: [0.35, 0, -0.65 - s], elR: [-0.9, 0.2, 0] }); h.j.hips.position.y = h.rest.hips.y - 0.05; },
  /* skating: low, long pushes to each side */
  skate(h, ph, sp, cr) {
    const k = clamp(sp / 9, 0, 1), s = Math.sin(ph), a = Math.max(0, s), b = Math.max(0, -s); h.resetPose();
    h.set({ spine: [0.25 + 0.55 * k + cr * 0.2, s * 0.22 * k, s * 0.1 * k], chest: [0.1 * k, s * 0.12 * k, 0], head: [-0.3 * k - 0.1, 0, 0], hipL: [-0.75 * k - 0.1 + a * 0.75 * k, 0, 0.08 + a * 0.62 * k], kneeL: [1.0 * k + 0.2 - a * 0.65 * k, 0, 0], footL: [-0.25 * k, 0, -a * 0.3 * k], hipR: [-0.75 * k - 0.1 + b * 0.75 * k, 0, -0.08 - b * 0.62 * k], kneeR: [1.0 * k + 0.2 - b * 0.65 * k, 0, 0], footR: [-0.25 * k, 0, b * 0.3 * k], shL: [0.2 - s * 1.15 * k, 0, 0.25 + 0.2 * k], elL: [-0.55 * k - 0.15, 0, 0], shR: [0.2 + s * 1.15 * k, 0, -0.25 - 0.2 * k], elR: [-0.55 * k - 0.15, 0, 0] });
    h.j.hips.position.y = h.rest.hips.y - 0.13 * k;
  }
};

/* ======================= ice: trails, floes, spikes, walls ======================= */
const WAI = {
  P: [], F: [], W: [], S: [], N: 150, NF: 110, NS: 90, _o: new THREE.Object3D(),
  ice(op = 0.72, c = '#bfe4fb') { const k = op + c; this._im = this._im || {}; return this._im[k] || (this._im[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.08, metalness: 0.05, transparent: true, opacity: op, emissive: '#2f6c9c', emissiveIntensity: 0.28, depthWrite: op > 0.6 })); },
  blob(n, h, seed) { const g = h ? new THREE.CylinderGeometry(1, 0.82, h, n, 1) : new THREE.CircleGeometry(1, n); if (!h) g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 0.01) continue; const a = Math.atan2(x, z), k = 1 + 0.17 * Math.sin(a * 3 + seed) + 0.11 * Math.sin(a * 5 + seed * 2.3); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; },
  need() {
    if (!this.mp) { this.mp = new THREE.InstancedMesh(this.blob(16, 0, 1), this.ice(0.5, '#d3edff'), this.N); this.mp.material.polygonOffset = true; this.mp.material.polygonOffsetFactor = -2; this.mf = new THREE.InstancedMesh(this.blob(13, 0.2, 2.2), this.ice(0.88, '#d9f0ff'), this.NF); const sp = new THREE.ConeGeometry(0.16, 1, 6); sp.translate(0, 0.5, 0); this.ms = new THREE.InstancedMesh(sp, this.ice(0.78, '#c6e8fd'), this.NS); for (const m of [this.mp, this.mf, this.ms]) { m.frustumCulled = false; m.count = 0; m.castShadow = false; m.receiveShadow = true; } }
    for (const m of [this.mp, this.mf, this.ms]) if (m.parent !== R.scene) R.scene.add(m);
  },
  patch(p, r, mine) { this.P.push({ p: p.clone(), r, a: rand(0, TAU), t: 0, life: 11, mine }); if (this.P.length > this.N) this.P.shift(); },
  floe(p, r, life = 16) { const n = this.F.find(f => Math.hypot(f.p.x - p.x, f.p.z - p.z) < 0.5); if (n) { n.t = Math.min(n.t, 0.5); n.life = Math.max(n.life, life); n.r = Math.max(n.r, r); return; } this.F.push({ p: p.clone(), r, a: rand(0, TAU), t: 0, life }); if (this.F.length > this.NF) this.F.shift(); },
  spike(p, h, yaw, lean, delay = 0, life = 2.6) { this.S.push({ p: p.clone(), h, yaw, lean, t: -delay, life, w: rand(0.7, 1.35) }); if (this.S.length > this.NS) this.S.shift(); },
  /* the top of a floe here, if there is one big enough to stand on */
  stand(x, z) { for (let i = this.F.length - 1; i >= 0; i--) { const f = this.F[i]; if (f.t > 0.12 && f.life - f.t > 0.6 && Math.hypot(f.p.x - x, f.p.z - z) < f.r * 0.98) { const s = Sea.surfaceAt(x, z); return s == null ? null : s + 0.07; } } return null; },
  sea(x, z) { if (typeof Sea === 'undefined' || !World.cur || !World.cur.seaFloor || Game.mode !== OpenWorld) return null; const s = Sea.surfaceAt(x, z); if (s == null || (s === SEA_Y && z > SEA_SAFE_Z + 6)) return null; return s; },
  /* ---- the wall ---- */
  wall(p, yaw, mine) {
    const W = World.cur; if (!W) return; const f = V3(-Math.sin(yaw), 0, -Math.cos(yaw)), r = V3(-f.z, 0, f.x), g = new THREE.Group(), w = { g, t: 0, life: 13, c: [], p: p.clone() }; this._cg = this._cg || [0, 1, 2].map(i => { const q = new THREE.CylinderGeometry(0.3, 0.42, 1, 6, 3), a = q.attributes.position; for (let k = 0; k < a.count; k++) { const y = a.getY(k); a.setX(k, a.getX(k) * (1 + 0.16 * Math.sin(k * 2.1 + i * 3))); a.setZ(k, a.getZ(k) * (0.82 + 0.16 * Math.cos(k * 1.7 + i))); if (y > 0.49) a.setY(k, y + 0.09 * Math.sin(k * 1.9 + i * 2)); } q.translate(0, 0.5, 0); return XG.merge([[q, (x, y) => y > 0.9 ? '#ffffff' : y < 0.12 ? '#9cc9ea' : '#cfeaff', []]]).toNonIndexed(); }); for (const q of this._cg) if (!q._n) { q.computeVertexNormals(); q._n = 1; } if (!this._wm) { this._wm = this.ice(0.8, '#e2f3ff').clone(); this._wm.vertexColors = true; this._wm.flatShading = true; }
    const who = G3.all().map(x => x.pos).concat([Player.pos]); if (typeof Coop !== 'undefined') for (const q of HNet.remotes().values()) if (q.pos) who.push(q.pos);
    for (let i = -4; i <= 4; i++) { const u = i / 4, q = p.clone().addScaledVector(r, i * 0.56).addScaledVector(f, -u * u * 0.7), y = this.foot(q), h = 2.75 - Math.abs(i) * 0.14 + Math.sin(i * 2.4) * 0.16; if (y == null || who.some(o => Math.hypot(o.x - q.x, o.z - q.z) < 0.62 && Math.abs(o.y - y) < 2)) continue; const m = mesh(this._cg[(i + 6) % 3], this._wm, g, q.x, y, q.z); m.rotation.y = yaw + i * 0.3; m.rotation.x = Math.sin(i * 1.7) * 0.05; m.scale.set(1.05, 0.01, 0.95); const b = new THREE.Box3(V3(q.x - 0.29, y, q.z - 0.29), V3(q.x + 0.29, y + h * 0.96, q.z + 0.29)); b._ice = true; w.c.push({ m, h, b, dl: Math.abs(i) * 0.035, y }); W.boxes.push(b); if (W.grid && W.grid.dyn) W.grid.dyn.push(b); for (let k = 0; k < 2; k++) this.spike(q.clone().setY(y).addScaledVector(f, rand(0.15, 0.4) * (k ? 1 : -1)), rand(0.3, 0.8), rand(0, TAU), rand(0.15, 0.5), Math.abs(i) * 0.035, 12); }
    w.W = W; R.scene.add(g); this.W.push(w); const s = Sfx.distGain(p); Sfx.noise({ type: 'highpass', freq: 2600, gain: 0.35 * s, dur: 0.4 }); Sfx.noise({ type: 'lowpass', freq: 300, gain: 0.5 * s, dur: 0.35 }); for (let i = 0; i < 5; i++) Sfx.tone({ freq: rand(1400, 3200), type: 'triangle', gain: 0.04 * s, dur: 0.1, delay: i * 0.05 }); while (this.W.length > 4) this.dropWall(this.W[0]);
  },
  dropWall(w) { const i = this.W.indexOf(w); if (i >= 0) this.W.splice(i, 1); for (const c of w.c) { let k = w.W.boxes.indexOf(c.b); if (k >= 0) w.W.boxes.splice(k, 1); if (w.W.grid && w.W.grid.dyn) { k = w.W.grid.dyn.indexOf(c.b); if (k >= 0) w.W.grid.dyn.splice(k, 1); } } if (w.g.parent) w.g.parent.remove(w.g); },
  /* the ground (or the sea) below a point */
  foot(p) { const s = this.sea(p.x, p.z); if (s != null) { const h = PSweep.world(V3(p.x, p.y + 1.2, p.z), V3(0, -1, 0), 4); return h && h.p.y > s ? h.p.y : s; } const h = PSweep.world(V3(p.x, p.y + 1.2, p.z), V3(0, -1, 0), 4); return h ? Math.max(h.p.y, p.y - 2.5) : floorUnder(V3(p.x, p.y + 0.3, p.z)) - 0.01; },
  /* a wave of ice going out along the ground */
  wave(p, yaw, over) {
    const f = V3(-Math.sin(yaw), 0, -Math.cos(yaw)), r = V3(-f.z, 0, f.x); for (let d = 1.1; d < 10.5; d += 0.62) { const w = 0.3 + d * 0.28, n = d < 3 ? 2 : 3; for (let i = 0; i < n; i++) { const q = p.clone().addScaledVector(f, d + rand(-0.2, 0.2)).addScaledVector(r, rand(-w, w)), y = this.foot(q); if (y == null || Math.abs(y - p.y) > 2.2) continue; if (this.sea(q.x, q.z) != null && y <= this.sea(q.x, q.z)) continue; q.y = y - 0.04; this.spike(q, rand(0.35, 0.6) + d * 0.055, yaw + rand(-0.5, 0.5), rand(0.3, 0.75), d * 0.028, 2.4); } if (d % 1.24 < 0.62) { const q = p.clone().addScaledVector(f, d); q.y = this.foot(q) + 0.012; if (this.sea(q.x, q.z) == null) this.patch(q, 0.5 + d * 0.16, false); } }
    if (over) for (let d = 0.8; d < 19; d += 1.25) { const q = p.clone().addScaledVector(f, d), s = this.sea(q.x, q.z); if (s == null) continue; q.y = s; this.floe(q, 1.75, 24); }
    const g = Sfx.distGain(p); Sfx.noise({ type: 'highpass', freq: 3000, gain: 0.4 * g, dur: 0.5 }); Sfx.noise({ type: 'bandpass', freq: 700, sweep: 300, q: 1, gain: 0.35 * g, dur: 0.4 }); for (let i = 0; i < 7; i++) Sfx.tone({ freq: rand(1200, 3600), type: 'triangle', gain: 0.045 * g, dur: 0.09, delay: i * 0.045 });
  },
  update(dt) {
    if (!this.P.length && !this.F.length && !this.S.length && !this.W.length) { if (this.mp && this.mp.count + this.mf.count + this.ms.count) this.mp.count = this.mf.count = this.ms.count = 0; return; } this.need(); const o = this._o, age = L => { for (let i = L.length - 1; i >= 0; i--) if ((L[i].t += dt) > L[i].life) L.splice(i, 1); }; age(this.P); age(this.F); age(this.S); let n = 0;
    for (const q of this.P) { const k = Math.min(1, q.t / 0.12) * Math.min(1, (q.life - q.t) / 2); o.position.copy(q.p); o.rotation.set(0, q.a, 0); o.scale.set(q.r * k, 1, q.r * k); o.updateMatrix(); this.mp.setMatrixAt(n++, o.matrix); } this.mp.count = n; this.mp.instanceMatrix.needsUpdate = true; n = 0;
    for (const q of this.F) { const k = Math.min(1, q.t / 0.2) * Math.min(1, (q.life - q.t) / 2.5), s = Sea.surfaceAt(q.p.x, q.p.z); o.position.set(q.p.x, (s == null ? q.p.y : s) - 0.03 - (1 - k) * 0.12, q.p.z); o.rotation.set(0, q.a, 0); o.scale.set(q.r * k, 1, q.r * k); o.updateMatrix(); this.mf.setMatrixAt(n++, o.matrix); } this.mf.count = n; this.mf.instanceMatrix.needsUpdate = true; n = 0;
    for (const q of this.S) { if (q.t < 0) continue; const k = easeOutBack(clamp(q.t / 0.16, 0, 1)) * clamp((q.life - q.t) / 0.7, 0, 1); if (k <= 0.01) continue; o.position.copy(q.p); o.rotation.set(0, 0, 0); o.rotation.order = 'YXZ'; o.rotation.set(-q.lean, q.yaw, 0); o.scale.set(q.w * (0.5 + 0.5 * k), q.h * k, q.w * (0.5 + 0.5 * k)); o.updateMatrix(); this.ms.setMatrixAt(n++, o.matrix); } o.rotation.order = 'XYZ'; this.ms.count = n; this.ms.instanceMatrix.needsUpdate = true;
    for (const w of this.W.slice()) { w.t += dt; if (w.t > w.life || w.W !== World.cur) { this.dropWall(w); continue; } const m = clamp((w.life - w.t) / 1.4, 0, 1); for (const c of w.c) { const k = easeOutBack(clamp((w.t - c.dl) / 0.24, 0, 1)) * smooth(m); c.m.scale.y = Math.max(0.01, c.h * k); c.m.scale.x = 1.05 * (0.6 + 0.4 * m); if (m < 0.45) c.b.max.y = c.y + Math.max(0.02, c.h * k); } }
  },
  /* people who run over the ice go down */
  slip(dt) {
    if ((this.sT = (this.sT || 0) - dt) > 0) return; this.sT = 0.16; const now = performance.now(); for (const x of Enemies.list) { if (x.dead || x.kd || x.remote || (x._waS && now < x._waS) || x.stun > 0) continue; const o = x._waP, p = x.pos; x._waP = (o || V3()).copy(p); if (!o) continue; let hit = null; for (let i = this.P.length - 1; i >= 0 && !hit; i--) { const q = this.P[i]; if (q.mine && q.t > 0.4 && Math.abs(q.p.y - p.y) < 0.6 && Math.hypot(q.p.x - p.x, q.p.z - p.z) < q.r + 0.12) hit = q; } if (!hit) continue; const v = V3().subVectors(p, x._waO || p); x._waO = (x._waO || V3()).copy(p); if (v.lengthSq() < 0.012) continue; x._waS = now + 6000; if (Math.random() < 0.4 && x.ow !== 'ped') continue; if (x.ow === 'ped' && Math.random() < 0.6) continue; v.y = 0; v.normalize(); if (x.knockDown) x.knockDown(v, 2.8, { up: 1.1, dur: rand(1.2, 2), from: Player.pos.clone(), flee: false }); else G3.stun(x, 1.3); Sfx.noise({ type: 'highpass', freq: 2500, gain: 0.12 * Sfx.distGain(p), dur: 0.2 }); }
  },
  clear() { this.P.length = this.F.length = this.S.length = 0; for (const w of this.W.slice()) this.dropWall(w); if (this.mp) for (const m of [this.mp, this.mf, this.ms]) { m.count = 0; if (m.parent) m.parent.remove(m); } }
};

/* ======================= frozen people ======================= */
const WAF = {
  M: new Map(), B: new Map(), me: 0, _sh: null,
  key(x) { return G3.isP(x) ? 'p' + x.peer : x; },
  shellGeo() {
    if (this._sh) return this._sh; const b = new THREE.IcosahedronGeometry(1, 1), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const v = V3().fromBufferAttribute(p, i), k = 1 + 0.13 * Math.sin(v.x * 7 + v.y * 5) + 0.1 * Math.cos(v.z * 8 - v.y * 4); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } const L = [[b, '#d8f0ff', [0, 0.98, 0, 0, 0, 0, 0.47, 1.02, 0.42]]]; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, r = 0.34 + (i % 3) * 0.07; L.push([new THREE.ConeGeometry(0.1, 0.5 + (i % 4) * 0.16, 5), i % 2 ? '#ffffff' : '#bfe2fa', [Math.cos(a) * r, 0.18, Math.sin(a) * r, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]]); }
    const g = XG.merge(L).toNonIndexed(); g.computeVertexNormals(); return (this._sh = g);
  },
  shell() { if (!this._sm) { this._sm = WAI.ice(0.62, '#cfe9ff').clone(); this._sm.vertexColors = true; this._sm.flatShading = true; this._sm.depthWrite = false; } const m = new THREE.Mesh(this.shellGeo(), this._sm); m.castShadow = m.receiveShadow = false; m.renderOrder = 3; return m; },
  snap(h) { const s = []; for (const k in h.j) s.push([h.j[k], h.j[k].rotation.clone(), h.j[k].position.clone()]); return s; },
  put(s) { for (const [j, r, p] of s) { j.rotation.copy(r); j.position.copy(p); } },
  frozen(x) { const b = this.B.get(this.key(x)); return b && b.t < b.dur ? b : null; },
  /* each touch adds frost; at 1 they're solid */
  add(x, n) { if (!x || x.dead || this.frozen(x)) return; const k = this.key(x), m = this.M.get(k) || { v: 0 }; m.v += n; m.t = 0; this.M.set(k, m); const c = G3.chest(x); FX.particles(c, 5, FX.geo.chunk, FX.mat('#dff3ff'), 1.6, 0.5, 4); if (m.v >= 1) { this.M.delete(k); this.freeze(x); } else if (m.v > 0.45 && !G3.isP(x)) x.stun = Math.max(x.stun || 0, 0.3); },
  freeze(x, dur) {
    if (!x || x.dead || this.frozen(x)) return; const pl = G3.isP(x); dur = dur || (pl ? 1.6 : x.hp > 350 ? 1.8 : 3.4); if (pl && (this.imm = this.imm || new Map()).get(x.peer) > performance.now()) return; if (pl) this.imm.set(x.peer, performance.now() + dur * 1000 + 4500);
    if (pl) PT.send(x, { st: +dur.toFixed(2) }); else G3.stun(x, dur); this.show(x, dur); HNet.emit({ k: 'waf', e: pl ? null : x.id, p: pl ? x.peer : null, d: +dur.toFixed(2) });
  },
  /* the block of ice, on every screen */
  show(x, dur) {
    const k = this.key(x), o = this.B.get(k); if (o) this.drop(k); const m = this.shell(), h = G3.isP(x) ? x.rp && x.rp.hum : x.hum; if (!h) return; m.position.copy(x.pos); m.rotation.y = rand(0, TAU); R.scene.add(m); this.B.set(k, { x, m, t: 0, dur, h, s: this.snap(h), p: x.pos.clone(), y: h.root.rotation.y });
    const g = Sfx.distGain(x.pos); Sfx.noise({ type: 'highpass', freq: 3400, gain: 0.32 * g, dur: 0.3 }); for (let i = 0; i < 4; i++) Sfx.tone({ freq: 2200 + i * 480, type: 'triangle', gain: 0.05 * g, dur: 0.08, delay: i * 0.04 }); FX.ring(x.pos, '#bfe8ff', 1.4, 0.4);
  },
  drop(k) { const b = this.B.get(k); if (!b) return; this.B.delete(k); if (b.m.parent) b.m.parent.remove(b.m); },
  burst(p) { const g = Sfx.distGain(p), c = p.clone().add(V3(0, 1, 0)); FX.particles(c, 26, FX.geo.shard, FX.mat('#dff3ff'), 5.5, 0.9, 10); FX.particles(c, 16, FX.geo.chunk, FX.mat('#bfe4fb'), 4.5, 0.8, 10); FX.ring(p, '#dff3ff', 2, 0.35); Sfx.noise({ type: 'highpass', freq: 2400, gain: 0.55 * g, dur: 0.22 }); for (let i = 0; i < 7; i++) Sfx.tone({ freq: 3400 - i * 330 + rand(-120, 120), type: 'triangle', gain: 0.06 * g, dur: 0.12, delay: i * 0.028 }); },
  /* one more punch */
  shatter(x) { const b = this.frozen(x); if (!b) return false; const pl = G3.isP(x), p = x.pos.clone(), k = this.key(x), d = StandCtl.fwd(); this.drop(k); this.burst(p); HNet.emit({ k: 'wab', e: pl ? null : x.id, p: pl ? x.peer : null }); if (!pl) x.stun = 0; G3.hurt(x, pl ? 26 : 62, { stun: pl ? 0.3 : 0.7, dir: d, force: 5, kind: 'fist' }); FX.text(G3.head(x).add(V3(0, 0.45, 0)), 'SHATTERED', '#dff3ff', 0.34, 0.8); Player.kick -= 0.03; return true; },
  /* after everybody has moved: hold the frozen ones still */
  hold(dt) {
    for (const [k, b] of this.B) { b.t += dt; const x = b.x, gone = x.dead || (b.rp && !b.rp.root.parent); if (gone && b.t < b.dur) { this.burst(b.p); this.drop(k); continue; } if (b.t >= b.dur) { this.burst(b.p); this.drop(k); continue; } const pl = G3.isP(x); this.put(b.s); if (!pl) { x.pos.x = b.p.x; x.pos.z = b.p.z; if (x.vel && x.vel.set) x.vel.set(0, 0, 0); b.p.y = x.pos.y; b.h.root.position.x = b.p.x; b.h.root.position.z = b.p.z; b.h.root.rotation.y = b.y; } else if (x.rp) { b.p.copy(x.rp.pos); b.h.root.rotation.y = b.y; } if (b.m.parent !== R.scene) R.scene.add(b.m); b.m.position.copy(b.p); const u = easeOutBack(clamp(b.t / 0.14, 0, 1)), w = b.dur - b.t < 0.4 ? Math.sin(b.t * 60) * 0.012 : 0; b.m.scale.setScalar(Math.max(0.01, u)); b.m.position.x += w; }
    for (const [k, m] of this.M) { m.t += dt; if (m.t > 1.6) { m.v -= dt * 0.35; if (m.v <= 0) this.M.delete(k); } } if (this.me > 0) { this.me -= dt; WAUI.ice(clamp(this.me / 0.3, 0, 1)); }
  },
  clear() { for (const k of [...this.B.keys()]) this.drop(k); this.M.clear(); this.me = 0; WAUI.ice(0); }
};

/* ======================= what you see from inside ======================= */
const WAUI = {
  css() {
    if (this.el) return; document.head.append(h('style', { id: 'waCss' }, `
#waVis{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s;z-index:1}
#waVis.on{opacity:1}
#waVis svg{position:absolute;inset:0;width:100%;height:100%}
#waVis .fr{position:absolute;inset:0;box-shadow:inset 0 0 8vmin #cfe9ff3a}
#waIce{position:absolute;inset:0;pointer-events:none;opacity:0;z-index:2;background:radial-gradient(ellipse at center,#d8f0ff22 20%,#bfe4fbb0 78%,#f2faff 100%)}
#waSpd{position:absolute;left:50%;bottom:92px;transform:translateX(-50%);display:none;flex-direction:column;align-items:center;gap:3px;font:900 11px Nunito,Arial,sans-serif;letter-spacing:.12em;color:#d7efff;text-shadow:0 1px 0 #000,0 0 4px #000;pointer-events:none;z-index:4}
#waSpd.on{display:flex}#waSpd i{display:block;width:150px;height:6px;border-radius:4px;background:#000a;overflow:hidden}#waSpd b{display:block;height:100%;background:linear-gradient(90deg,#5aa5dc,#e8f6ff)}`));
    const hud = $('#hud') || document.body; this.el = h('div', { id: 'waVis' }, h('div', { class: 'fr' })); const d = document.createElement('div'); d.innerHTML = '<svg viewBox="0 0 160 90" preserveAspectRatio="none"><defs><linearGradient id="waG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f9ff"/><stop offset="1" stop-color="#a9cbe8"/></linearGradient></defs><path d="M0 0H160V17C157 6.5 142 2.4 118 2.1C99 1.9 86 3 80 7C74 3 61 1.9 42 2.1C18 2.4 3 6.5 0 17Z" fill="url(#waG)" opacity=".7"/><path d="M0 17C3 6.5 18 2.4 42 2.1C61 1.9 74 3 80 7C86 3 99 1.9 118 2.1C142 2.4 157 6.5 160 17" fill="none" stroke="#1a2433" stroke-width=".5" opacity=".6"/><path d="M0 76C1 83 6 88 14 90H0ZM160 76C159 83 154 88 146 90H160Z" fill="url(#waG)" opacity=".55"/></svg>'; this.el.append(d.firstChild);
    this.ie = h('div', { id: 'waIce' }); this.st = h('span'); this.sb = h('b'); this.sp = h('div', { id: 'waSpd' }, this.st, h('i', {}, this.sb)); hud.prepend(this.el); hud.append(this.ie, this.sp);
  },
  ice(v) { if (!this.ie && v <= 0) return; this.css(); const o = (v * 0.95).toFixed(2); if (this._i !== o) { this._i = o; this.ie.style.opacity = o; } },
  draw(on, v, word) { if (!on && !this.el) return; this.css(); this.el.classList.toggle('on', on); this.sp.classList.toggle('on', on); if (!on) return; const w = Math.round(clamp(v / 15, 0, 1) * 100), k = Math.round(v * 5.5) + ' KM/H' + (word ? ' · ' + word : ''); if (this._w !== w) { this._w = w; this.sb.style.width = w + '%'; } if (this._k !== k) { this._k = k; this.st.textContent = k; } }
};

/* ======================= the frozen air of Gently Weeps ======================= */
const WAW = {
  make() { const g = new THREE.Group(), q = new THREE.CircleGeometry(0.15, 6), m = new THREE.InstancedMesh(q, new THREE.MeshStandardMaterial({ color: '#e6f6ff', roughness: 0.03, metalness: 0.35, transparent: true, opacity: 0.42, side: THREE.DoubleSide, emissive: '#9ad4ff', emissiveIntensity: 0.35, depthWrite: false }), 54); m.frustumCulled = false; m.castShadow = m.receiveShadow = false; g.add(m); const L = []; for (let i = 0; i < 54; i++) L.push({ a: i * 2.399, r: 1.15 + (i % 6) * 0.24, y: 0.15 + (i % 11) * 0.21, w: 0.35 + (i % 5) * 0.1, s: 0.6 + (i % 4) * 0.28, t: i }); return { g, m, L, k: 0 }; },
  tick(W, p, t, on, dt) { W.k = damp(W.k, on ? 1 : 0, 6, dt); W.g.visible = W.k > 0.02; if (!W.g.visible) return; if (W.g.parent !== R.scene) R.scene.add(W.g); W.g.position.copy(p); const o = WAI._o; W.L.forEach((q, i) => { const a = q.a + t * q.w; o.position.set(Math.cos(a) * q.r * (1.5 - 0.5 * W.k), q.y + Math.sin(t * 1.1 + q.t) * 0.08, Math.sin(a) * q.r * (1.5 - 0.5 * W.k)); o.rotation.set(Math.sin(q.t * 3) * 0.7, -a + Math.PI / 2 + Math.sin(t * 0.8 + q.t) * 0.5, t * 0.3 + q.t); o.scale.setScalar(q.s * W.k); o.updateMatrix(); W.m.setMatrixAt(i, o.matrix); }); W.m.instanceMatrix.needsUpdate = true; if (Math.random() < dt * 14) FX.particles(p.clone().add(V3(rand(-2, 2), rand(1, 2.4), rand(-2, 2))), 1, FX.geo.chunk, FX.mat('#f2faff'), 0.3, 1.2, 0.8); },
  off(W) { if (W && W.g.parent) W.g.parent.remove(W.g); }
};

/* ======================= the kit ======================= */
const WAK = {
  act: 0, V: V3(), mode: null, M: null, weep: 0, W: null, rowT: 0, roll: 0, ph: 0, str: 0, onSea: false, trail: V3(), over: false, bmp: 0, neckT: 0, autoT: 0, fl: 0, sT: 0,
  keys: [['M1', 'Frost fists'], ['1', 'Flash freeze'], ['2', 'Skate kick'], ['3', 'Ice wall'], ['4', 'Gently Weeps'], ['R', 'Return']],
  innate: true, ckeys: [['3', 'Freeze a camera']],
  reset() { this.mode = null; this.M = null; this.act = 0; this.weep = 0; if (this.W) { WAW.off(this.W); this.W = null; } this.V.set(0, 0, 0); if (this.roll) { Player.camFx.roll = 0; this.roll = 0; } this.onSea = false; this.over = false; this.bmp = 0; Fist5.reset(); WAUI.draw(false); },
  rows(cd, mode) {
    if (mode === 'casing') return [['3', 'Freeze a camera in sight', cd.wac, 20]]; if (mode !== 'battle') return [];
    return [['M1', 'Frost fists', 0, 1], ['1', this.onSea ? 'Ice road' : 'Flash freeze', cd.wa1, 10], ['2', 'Skate kick', cd.wa2, 6.5], ['3', 'Ice wall', cd.wa3, 14], ['4', this.weep > 0 ? `Gently Weeps · ${this.weep.toFixed(1)}s` : 'Gently Weeps', this.weep > 0 ? 0 : cd.wa4, 38]];
  },
  busy() { return !!this.mode; },
  iframes() { return this.mode === 'kick' || (this.mode === 'weep' && this.M && this.M.t < 0.7); },
  battle(dt) {
    const cd = StandCtl.cd, no = () => Sfx.deny(); if (this.mode) return;
    if (Input.pressed('Ability1')) { if ((cd.wa1 || 0) > 0) no(); else this.flash(); } else if (Input.pressed('Ability2')) { if ((cd.wa2 || 0) > 0) no(); else this.kick(); } else if (Input.pressed('Ability3')) { if ((cd.wa3 || 0) > 0) no(); else this.wall(); } else if (Input.pressed('Ability4')) { if ((cd.wa4 || 0) > 0 || this.weep > 0) no(); else this.gently(); }
  },
  casing() { if (!Input.pressed('Ability3')) return; const cd = StandCtl.cd, W = World.cur; if ((cd.wac || 0) > 0) { Sfx.deny(); return; } if (!Heist.active || !W || !W.cams) { UI.toast('No cameras here.', '', 1600); Sfx.deny(); return; } const eye = R.camera.position; let b = null, bd = 13; for (const c of W.cams) { if (Stealth.camOff(c)) continue; const p = c.head.getWorldPosition(V3()), d = p.distanceTo(eye); if (d < bd && losClear(eye, p.clone().add(V3(0, -0.12, 0)))) { bd = d; b = c; } } if (!b) { UI.toast('Get within sight of a working camera first.', '', 1800); Sfx.deny(); return; } cd.wac = 20; const p = b.head.getWorldPosition(V3()), m = mesh(new THREE.IcosahedronGeometry(0.24, 0), WAI.ice(0.6, '#d9f0ff'), null); m.position.copy(p); R.scene.add(m); FX.add(m, 9, e => { m.scale.setScalar(Math.max(0.01, easeOutBack(clamp(e.t / 0.2, 0, 1)) * clamp((9 - e.t) / 1.5, 0, 1))); }); Sfx.noise({ type: 'highpass', freq: 3400, gain: 0.2, dur: 0.3 }); XG.later(0.35, () => { if (Heist.active) Stealth.killCam(b.i, true); }); UI.toast('Frozen solid. That camera is done.', 'gold', 2200); },
  /* ---- 1 ---- */
  flash() {
    const P = Player, yaw = P.yaw, o = P.pos.clone(), s = WAI.sea(o.x + StandCtl.fwd().x * 3, o.z + StandCtl.fwd().z * 3), over = this.onSea || s != null; this.mode = 'cast'; this.M = { t: 0, dur: 0.5 }; this.act = 2; StandCtl.cd.wa1 = over ? 6 : 10; WAI.wave(o, yaw, over); HNet.emit({ k: 'waw', p: HNet.a(o), y: +yaw.toFixed(3), o: over ? 1 : 0 }); P.kick -= 0.03; const f = StandCtl.fwd();
    for (const x of G3.cone(10.2, 0.8, { dy: 2.6 })) { const L = x.pos.distanceTo(o); XG.later(0.06 + L * 0.028, () => { if (x.dead || !StandCtl.summoned) return; WAF.freeze(x); G3.hurt(x, 16, { stun: 0.2, dir: f, kind: 'ice' }); }); }
    if (typeof Traffic !== 'undefined' && Game.mode === OpenWorld) for (const c of Traffic.cars) { if (c.disposed || c.driver === 'player') continue; const v = V3(c.pos.x - o.x, 0, c.pos.z - o.z), L = v.length(); if (L < 13 && v.normalize().dot(f) > 0.78) this.ice(c, 5); } if (HNet.live()) for (const rp of HNet.remotes().values()) { if (!rp.cv) continue; const v = V3(rp.pos.x - o.x, 0, rp.pos.z - o.z), L = v.length(); if (L < 13 && v.normalize().dot(f) > 0.78) { HNet.emit({ k: 'wac', p: rp.peer }); this.iceR(rp.peer); } }
    if (!this._t1 && over) { this._t1 = 1; UI.toast('An ice road. Anyone can walk on it, until it melts.', 'gold', 3200); }
  },
  iceR(peer) { const C = typeof Coop !== 'undefined' && Coop.cars.get(peer); if (!C) return; C.root = C.m.root; this.ice(C, 4); },
  ice(c, s) { c._waI = Math.max(c._waI || 0, s); if (!c._waM) { const L = c.T && c.T.len || 4, w = c.T && c.T.w || 1.8, g = c._waM = new THREE.Group(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, m = mesh(WAF.shellSpike || (WAF.shellSpike = new THREE.ConeGeometry(0.22, 0.9, 5)), WAI.ice(0.78, '#c6e8fd'), g, Math.cos(a) * (w / 2 + 0.1), 0.28, Math.sin(a) * (L / 2)); m.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); m.castShadow = false; } c.root.add(g); } },
  /* ---- 2 ---- */
  kick() { const P = Player, f = StandCtl.fwd(); this.mode = 'kick'; this.M = { t: 0, dur: 0.62, d: f, hit: new Set(), y: P.yaw }; this.act = 3; StandCtl.cd.wa2 = 6.5; Sfx.whoosh(); Sfx.noise({ type: 'highpass', freq: 2800, gain: 0.3, dur: 0.5 }); if (P.vel.y < 0) P.vel.y = 0.5; HNet.emit({ k: 'wak', p: HNet.a(P.pos), d: HNet.a(f) }); },
  tickKick(dt) {
    const M = this.M, P = Player, reach = G3.all().filter(x => !M.hit.has(x) && Math.abs(x.pos.y - P.pos.y) < 2 && Math.hypot(x.pos.x - P.pos.x, x.pos.z - P.pos.z) < (M.t > 0.3 ? 2.5 : 1.7)); for (const x of reach) { const v = V3(x.pos.x - P.pos.x, 0, x.pos.z - P.pos.z).normalize(); if (v.dot(M.d) < (M.t > 0.3 ? -0.1 : 0.2)) continue; M.hit.add(x); if (!WAF.shatter(x)) { G3.hurt(x, G3.isP(x) ? 28 : 46, { stun: 0.7, dir: M.d, force: 6, push: XG.push(x, M.d, 2.6), kind: 'blade' }); WAF.add(x, 0.5); } FX.blood(G3.chest(x), M.d); this.arc(G3.chest(x)); Sfx.noise({ type: 'highpass', freq: 4200, gain: 0.4, dur: 0.09 }); Sfx.punch(x.pos); P.kick -= 0.03; }
    if ((M.t += dt) > M.dur) { this.mode = null; this.M = null; this.act = 0; this.V.multiplyScalar(0.72); }
  },
  arc(p) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.02, 5, 30, 2.2), new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.9, depthWrite: false })); m.position.copy(p); m.rotation.set(Math.PI / 2 + rand(-0.3, 0.3), rand(-0.3, 0.3), rand(0, TAU)); R.scene.add(m); FX.add(m, 0.22, e => { m.material.opacity = 0.9 * (1 - e.t / 0.22); m.scale.setScalar(1 + e.t * 2); }); },
  /* ---- 3 ---- */
  wall() { const P = Player, f = StandCtl.fwd(), p = P.pos.clone().addScaledVector(f, 2.9); this.mode = 'cast'; this.M = { t: 0, dur: 0.42, up: 1 }; this.act = 4; StandCtl.cd.wa3 = 14; WAI.wall(p, P.yaw, true); for (const x of G3.near(p, 1.9)) if (!G3.isP(x)) WAF.add(x, 0.5); HNet.emit({ k: 'wal', p: HNet.a(p), y: +P.yaw.toFixed(3) }); },
  /* ---- 4 ---- */
  gently() { this.weep = 9; this.mode = 'weep'; this.M = { t: 0, dur: 0.75 }; this.act = 5; StandCtl.cd.wa4 = 38; if (!this.W) this.W = WAW.make(); FX.ring(Player.pos, '#dff3ff', 4.6, 0.7); Sfx.standSummon(); [523, 587, 698, 880, 784].forEach((f, i) => Sfx.tone({ freq: f, type: 'sine', gain: 0.07, dur: 0.5, delay: i * 0.12 })); FX.text(Player.pos.clone().add(V3(0, 2, 0)).addScaledVector(StandCtl.fwd(), 3.4), 'GENTLY WEEPS', '#dff3ff', 0.34, 1.4); if (!this._t4) { this._t4 = 1; UI.toast('The air around you is ice. Every bullet goes back to whoever fired it.', 'gold', 3600); } },
  tickWeep(dt) { const P = Player; if ((this.sT -= dt) > 0) return; this.sT = 0.3; for (const x of G3.near(P.pos, 4.6)) { if (x.dead || WAF.frozen(x) || (x.ow === 'ped' && x.ps !== 'brawl')) continue; WAF.add(x, G3.isP(x) ? 0.1 : 0.14); G3.hurt(x, 2, { stun: G3.isP(x) ? 0.08 : 0.15, dir: V3(0, 0, 0), kind: 'ice' }); } },
  reflect(d, from) {
    const c = Player.pos.clone().add(V3(0, 1.2, 0)), v = V3(from.x - c.x, 0, from.z - c.z).normalize(), at = c.clone().addScaledVector(v, 1.3); FX.particles(at, 8, FX.geo.shard, FX.mat('#eaf7ff'), 3, 0.5, 6); FX.ring(at, '#eaf7ff', 0.7, 0.25); Sfx.tone({ freq: 3200, to: 2100, type: 'triangle', gain: 0.12, dur: 0.14 }); let e = null, bd = 2.2; for (const q of G3.all()) { const l = Math.hypot(q.pos.x - from.x, q.pos.z - from.z); if (l < bd) { bd = l; e = q; } } const to = e ? G3.chest(e) : at.clone().addScaledVector(v, 14); FX.tracer(at, to, '#dff3ff'); if (!e) return;
    XG.later(0.08, () => { if (e.dead) return; const dir = to.clone().sub(at).normalize(); if (G3.isP(e)) Coop.hit(e.rp, clamp(d * 0.9, 4, 40), 'shot', { dir }); else { G3.hurt(e, Math.max(14, d * 2.2), { stun: 0.3, dir, kind: 'bullet' }); FX.blood(to, dir); } });
  },
  /* bullets bounce off. Except from behind */
  onDamage(d, from) {
    if (!StandCtl.summoned) return d; if (this.iframes()) { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; } if (!from || d <= 0) return d; const P = Player.pos, v = V3(from.x - P.x, 0, from.z - P.z), L = v.length(); if (L < 0.05) return d * 0.7; v.divideScalar(L); const f = StandCtl.fwd(), back = v.dot(f) < -0.84, far = L > 2.9;
    if (far && this.weep > 0) { this.reflect(d, from); return 0; } if (back && this.weep <= 0) { if (performance.now() - this.neckT > 2500) { this.neckT = performance.now(); UI.toast('They found the hole in your neck. Turn around!', 'red', 1800); } Sfx.noise({ type: 'bandpass', freq: 900, q: 2, gain: 0.3, dur: 0.12 }); return d * 1.25; }
    if (far) { const at = P.clone().add(V3(rand(-0.2, 0.2), rand(0.8, 1.6), rand(-0.2, 0.2))).addScaledVector(v, 0.35); FX.particles(at, 5, FX.geo.spark, FX.mat('#dff3ff', true), 4, 0.25); Sfx.tone({ freq: rand(1500, 2400), to: 3200, type: 'triangle', gain: 0.07, dur: 0.07 }); return Math.min(d, 45) * 0.12 + Math.max(0, d - 45) * 0.7; } return d * 0.6;
  },
  always(dt) { if (!StandCtl.summoned) { if (this.mode || this.weep > 0 || this.roll || this.V.lengthSq() > 0.01) this.reset(); else if (WAUI.el && WAUI.el.classList.contains('on')) WAUI.draw(false); } },
  /* ---- everything on skates ---- */
  preMove(dt, fx, fz, control) {
    const P = Player, V = this.V, p = P.pos; if (!StandCtl.summoned || (Game.mode === OpenWorld && OpenWorld.car)) { V.set(0, 0, 0); return; } const sn = Math.sin(P.yaw), cs = Math.cos(P.yaw); let wx = control ? fx * cs - fz * sn : 0, wz = control ? -fx * sn - fz * cs : 0; const wl = Math.hypot(wx, wz); if (wl > 1) { wx /= wl; wz /= wl; }
    if (this.mode === 'kick') { const M = this.M, k = M.t < 0.34 ? 27 : 27 * (1 - (M.t - 0.34) / 0.28 * 0.7); V.set(M.d.x * k, 0, M.d.z * k); if (P.vel.y < 0) P.vel.y *= 0.6; }
    else {
      const sp = Math.hypot(V.x, V.z), run = control && Input.held('ShiftLeft') && wl > 0.1, top = (run ? 15 : 10) * (P.carry ? 0.8 : 1) * (this.weep > 0 ? 0.85 : 1) * (P.speedMul || 1), g = P.onGround || this.onSea;
      if (wl > 0.1) { const dot = sp > 0.1 ? (V.x * wx + V.z * wz) / sp : 1; if (g && dot < -0.35 && sp > 1) { const k = Math.max(0, sp - 22 * dt) / sp; V.x *= k; V.z *= k; if (sp > 5 && (this.brk = (this.brk || 0) - dt) < 0) { this.brk = 0.12; FX.particles(p.clone().add(V3(0, 0.05, 0)), 4, FX.geo.chunk, FX.mat('#eef8ff'), 2.4, 0.4, 5); Sfx.noise({ type: 'highpass', freq: 2600, gain: 0.14, dur: 0.12 }); } } else { const a = (g ? (sp < 5 ? 15 : 7.5) : 3) * dt; V.x += wx * a; V.z += wz * a; const ns = Math.hypot(V.x, V.z), tu = 1 - Math.exp(-(g ? 3.4 : 0.8) * dt), tx = wx * ns, tz = wz * ns; V.x += (tx - V.x) * tu; V.z += (tz - V.z) * tu; const n2 = Math.hypot(V.x, V.z); if (n2 > top) { const k = Math.max(top, n2 - 9 * dt) / n2; V.x *= k; V.z *= k; } } }
      else if (g) { const k = Math.exp(-(control ? 0.75 : 2.5) * dt); V.x *= k; V.z *= k; if (sp < 0.25) V.set(0, 0, 0); }
    }
    // over a fence you keep your speed. Up onto a ledge you don't
    const mn = typeof Realism !== 'undefined' && Realism.mant; this.over = !!mn; if (mn && !mn.vault) { const l = Math.hypot(V.x, V.z); if (l > 3) V.multiplyScalar(3 / l); }
    if (!P.canMove || !P.enabled) V.multiplyScalar(Math.exp(-5 * dt)); P.vel.x = V.x; P.vel.z = V.z; if (P.vel.y > 4.7 && P.vel.y < 5.65 && !this.air) { P.vel.y = 7; this.air = true; Sfx.noise({ type: 'highpass', freq: 3000, gain: 0.12, dur: 0.1 }); } else if (P.onGround || this.onSea) this.air = false;
    // the sea freezes before your blades touch it
    const s = WAI.sea(p.x, p.z); this.onSea = false; if (s != null && p.y <= s + 0.16 && p.y > s - 1.0 && P.vel.y <= 0.6 && !(Sea.climb)) { p.y = s + 0.07; P.vel.y = 0; this.onSea = true; if (Sea.swimming) Sea.setSwim(false); if (Math.hypot(p.x - this.trail.x, p.z - this.trail.z) > 0.85) { this.trail.copy(p); WAI.floe(V3(p.x, s, p.z).addScaledVector(V, 0.05), 1.5); if (!this._ts) { this._ts = 1; UI.toast('The sea freezes under you. Keep going.', 'gold', 2600); } } }
  },
  /* right after the move: whatever a wall took off me is gone, and the rest carries on along it.
     It has to be measured here, against the same frame that moved me. Frames are never the same length twice */
  postMove(dt, b) {
    const P = Player, V = this.V, vl = Math.hypot(V.x, V.z), il = Math.hypot(P.vel.x, P.vel.z); if (!StandCtl.summoned || !(dt > 1e-4) || vl < 0.5 || il < 0.5 || (Game.mode === OpenWorld && OpenWorld.car)) return;
    if (this.over) { P.vel.x = V.x; P.vel.z = V.z; return; }
    if (typeof Sea !== 'undefined' && Sea.swimming) { V.x = P.vel.x; V.z = P.vel.z; return; }
    const ax = (P.pos.x - b.x) / dt, az = (P.pos.z - b.z) / dt, got = (ax * P.vel.x + az * P.vel.z) / il; if (got > il * 0.985) return;
    if (vl > 8 && got < il * 0.3 && !(this.bmp > StandCtl.t)) { this.bmp = StandCtl.t + 0.35; Sfx.noise({ type: 'lowpass', freq: 300, gain: 0.35, dur: 0.15 }); P.kick -= 0.03; }
    if (got <= 0) V.set(0, 0, 0); else { const k = Math.min(vl / il, vl / Math.max(0.01, Math.hypot(ax, az))); V.x = ax * k; V.z = az * k; } P.vel.x = V.x; P.vel.z = V.z;
  },
  tick(dt) {
    const P = Player, V = this.V, sp = Math.hypot(V.x, V.z); if (this.mode === 'kick') this.tickKick(dt); else if (this.mode) { if ((this.M.t += dt) > this.M.dur) { this.mode = null; this.M = null; this.act = 0; } } if (this.weep > 0) { this.weep -= dt; this.tickWeep(dt); if (this.weep <= 0) Sfx.tone({ freq: 700, to: 300, type: 'sine', gain: 0.07, dur: 0.5 }); } if (this.W) { WAW.tick(this.W, P.pos, StandCtl.t, this.weep > 0, dt); if (this.weep <= 0 && this.W.k < 0.03) { WAW.off(this.W); this.W = null; } }
    if (this.onSea) P.onGround = true; const g = P.onGround; if (g && sp > 1.5) { const o = this.ph; this.ph += dt * (2.2 + sp * 0.3); if (Math.floor(this.ph / Math.PI) !== Math.floor(o / Math.PI)) { Sfx.noise({ type: 'bandpass', freq: 3600, sweep: 1400, q: 1.2, gain: 0.07 + sp * 0.004, dur: 0.22 }); } if (!this.onSea && Math.hypot(P.pos.x - this.trail.x, P.pos.z - this.trail.z) > 0.62) { this.trail.copy(P.pos); const y = WAI.foot(P.pos); if (Math.abs(y - P.pos.y) < 0.3) WAI.patch(V3(P.pos.x, y + 0.014, P.pos.z), 0.42, true); } } WAI.slip(dt);
    // lean into the turn
    const sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), side = V.x * cs - V.z * sn; this.roll = damp(this.roll, clamp(-side * 0.012, -0.12, 0.12) + (g ? Math.sin(this.ph) * 0.012 * Math.min(1, sp / 8) : 0) + (this.mode === 'kick' ? -0.22 * Math.sin(clamp(this.M.t / this.M.dur, 0, 1) * Math.PI) : 0), 8, dt); P.camFx.roll = this.roll; P.bob = P.bob % 1e5; if (sp > 2) P.bob -= dt * (P.sprint ? 13 : 9.5) * 0.86 * (P.onGround ? 1 : 0); StandCtl.act = this.act || (Fist5.busy() ? 1 : 0); WAUI.draw(true, sp, this.weep > 0 ? 'GENTLY WEEPS' : this.onSea ? 'OVER THE SEA' : '');
  },
  place() { const m = StandCtl.model; if (m) { m.root.visible = false; m.root.position.copy(Player.pos); } },
  pose() { },
  buildVM() {
    const X = WAM.mats('wa', StandCtl.skin), A = SF.ownArms(X.pal[0], X.pal[0], { grip: false }), V = X.pal[1], K = '#14161d', AC = X.pal[0], DC = SF.mix(V, '#6a3fcf', 0.6), S = new THREE.SphereGeometry(1, 14, 10); A.kind = 'wa'; A.skin.map = WAM.crack(); A.skin.roughness = 0.2; A.skin.emissive = new THREE.Color('#6f9cc8'); A.skin.emissiveIntensity = 0.12; A.skin.needsUpdate = true;
    for (const [a, s] of [[A.R, 1], [A.L, -1]]) {
      const w = V3(s * 0.12, -0.13, -0.3), e = V3(s * 0.25, -0.33, 0), d = w.clone().sub(e), L = d.length(), g = grp(a.arm, e.x, e.y, e.z), q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); g.quaternion.copy(q); const up = V3(-s * 0.25, 1, 0.75).applyQuaternion(q.clone().invert()), a0 = Math.atan2(up.x, up.z), T = [[new THREE.LatheGeometry([[0.05, -0.12], [0.062, -0.02], [0.066, L * 0.2], [0.062, L * 0.42], [0.05, L * 0.7], [0.041, L * 0.9], [0.044, L * 0.94]].map(p => new THREE.Vector2(p[0], p[1])), 20), AC, []], [new THREE.TorusGeometry(0.041, 0.0105, 8, 20), K, [0, L * 0.9, 0, Math.PI / 2, 0, 0]], [new THREE.TorusGeometry(0.0435, 0.0105, 8, 20), AC, [0, L * 0.945, 0, Math.PI / 2, 0, 0]]];
      for (let i = 0; i < 3; i++) { const y = L * (0.3 + i * 0.16), r = 0.0645 - i * 0.0062, sx = Math.sin(a0), cz = Math.cos(a0); T.push([S, K, [sx * r, y, cz * r, 0, a0, 0.1 * s, 0.032, 0.0155, 0.008]], [S, V, [sx * (r + 0.003), y, cz * (r + 0.003), 0, a0, 0.1 * s, 0.0255, 0.0108, 0.0105]]); } const a1 = a0 + s * 1.5; T.push([S, AC, [Math.sin(a1) * 0.06, 0.02, Math.cos(a1) * 0.06, 0, a1, 0, 0.038, 0.04, 0.016]], [S, DC, [Math.sin(a1) * 0.07, 0.02, Math.cos(a1) * 0.07, 0, a1, 0, 0.026, 0.028, 0.014]]); const m = mesh(XG.merge(T), X.arm, g); m.castShadow = m.receiveShadow = false;
    }
    // the boot that comes round at the end of a skate kick
    const bd = new THREE.Group(); try { const hum = new Humanoid({ skin: '#ffffff', hair: 'Bald', outfit: [] }), B = WAM.build(hum, X.pal), f = mesh(B.j.footR, X.arm, bd), k = mesh(B.j.kneeR, X.arm, bd, 0, 0.41, 0); f.castShadow = k.castShadow = false; hum.dispose(); } catch (e) { } bd.visible = false; A.root.add(bd); A.leg = bd; return A;
  },
  vm(dt) {
    const S = StandCtl, vm = S.vm, P = Player; if (!vm || vm.kind !== 'wa') return; const t = S.t, intro = 1 - clamp(t * 4, 0, 1), sp = Math.hypot(this.V.x, this.V.z), k = clamp(sp / 9, 0, 1) * (P.onGround ? 1 : 0.4), s1 = Math.sin(this.ph);
    if (this.mode && this.mode !== 'kick' && this.M) { if (Fist5.busy()) Fist5.reset(); const u = clamp(this.M.t / this.M.dur, 0, 1), q = Math.sin(Math.min(1, u * 1.25) * Math.PI), up = this.mode === 'weep'; armSet(vm.R, -q * (up ? -0.1 : 0.1), (up ? 0.26 : this.M.up ? 0.16 : 0.1) * q, -0.16 * q * (up ? 0.3 : 1), (up ? 1.1 : this.M.up ? 0.5 : 0.1) * q, 0.2 * q, up ? -0.4 * q : 0.15 * q); if (up || this.M.up) armSet(vm.L, q * (up ? -0.1 : 0.1), (up ? 0.26 : 0.16) * q, -0.16 * q * (up ? 0.3 : 1), (up ? 1.1 : 0.5) * q, -0.2 * q, up ? 0.4 * q : -0.15 * q); else armSet(vm.L, 0, 0, 0, 0, 0, 0); }
    else { Fist5.update(dt, SK.ctl() && !this.busy()); if (!Fist5.busy()) for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) { const w = s1 * s * k; a.arm.position.x += -s * 0.03 * k - Math.max(0, w) * s * 0.06; a.arm.position.y += w * 0.05 - 0.03 * k; a.arm.position.z += -w * 0.15; a.arm.rotation.x += w * 0.22; } }
    if (intro > 0) for (const a of [vm.R, vm.L]) a.arm.position.y -= intro * 0.4; const L = vm.leg; if (L) { const on = this.mode === 'kick' && this.M.t > 0.22; L.visible = on; if (on) { const u = clamp((this.M.t - 0.22) / 0.4, 0, 1), a = lerp(1.15, -1.35, smooth(u)); L.position.set(Math.sin(a) * 0.62, -0.12 + Math.sin(u * Math.PI) * 0.1, -0.55 - Math.cos(a) * 0.25); L.rotation.set(0, 0, 0); L.rotation.order = 'YXZ'; L.rotation.set(-1.25, -a * 0.9, 1.35); L.scale.setScalar(0.95); } }
  }
};
Object.assign(KITS, { wa: WAK });

/* ======================= everyone else's ======================= */
HNet.on.waw = (d) => { const p = HNet.v(d.p); if (p && Number.isFinite(d.y) && p.distanceTo(Player.pos) < 130) WAI.wave(p, d.y, !!d.o); };
HNet.on.wal = (d) => { const p = HNet.v(d.p); if (p && Number.isFinite(d.y) && p.distanceTo(Player.pos) < 200) WAI.wall(p, d.y, false); };
HNet.on.wak = (d, peer, rp) => { const p = HNet.v(d.p), v = HNet.v(d.d); if (!p || !v || p.distanceTo(Player.pos) > 90) return; if (rp) rp._waK = 0.62; Sfx.noise({ type: 'highpass', freq: 2800, gain: 0.3 * Sfx.distGain(p), dur: 0.5 }); };
HNet.on.wac = d => { if (d.p !== HNet.me()) { WAK.iceR(d.p); return; } if (Game.mode !== OpenWorld || !OpenWorld.car) return; WAK.ice(OpenWorld.car, 4); UI.toast('Your wheels are frozen to the road.', 'red', 2200); };
HNet.on.waf = (d, peer, rp) => {
  const s = clamp(+d.d || 1, 0.3, 5); if (d.p) { if (d.p === HNet.me()) { if (Player.downed || !Player.enabled) return; WAF.me = s; WAUI.ice(1); Sfx.noise({ type: 'highpass', freq: 3400, gain: 0.35, dur: 0.35 }); UI.toast('Frozen solid. One more punch and it shatters.', 'red', 1600); return; } const q = HNet.remotes().get(d.p); if (q && typeof PT !== 'undefined') WAF.show(PT.of(q), s); return; }
  if (d.e != null && HNet.heist()) { const e = Enemies.byId.get(d.e); if (e && !e.dead) { if (!e.remote) e.stun = Math.max(e.stun || 0, s); WAF.show(e, s); } }
};
HNet.on.wab = d => { if (d.p) { if (d.p === HNet.me()) { WAF.me = 0; WAUI.ice(0); WAF.burst(Player.pos.clone()); return; } const k = 'p' + d.p, b = WAF.B.get(k); if (b) { WAF.burst(b.p); WAF.drop(k); } return; } for (const [k, b] of WAF.B) if (b.x && b.x.id === d.e && !G3.isP(b.x)) { WAF.burst(b.p); WAF.drop(k); } };
const WAR = {
  update(rp, m, dt) {
    const h = rp.hum, X = rp.X || {}, on = rp.st === 0 && rp.root.visible && !rp.cv; m.root.visible = false; if (!on) { this.off(rp); return; } if (!rp._waS || rp._waS.hum !== h) { this.off(rp); rp._waS = WAM.wear(h, 'wa', (rp._sk || '').split('|')[1] || null); FX.ring(rp.pos, '#dff3ff', 1.2, 0.4); } rp._waL = rp._waL || rp.pos.clone(); const v = V3().subVectors(rp.pos, rp._waL); v.y = 0; rp._waL.copy(rp.pos); rp._waV = damp(rp._waV || 0, Math.min(30, v.length() / Math.max(dt, 1e-3)), 8, dt); const sp = rp._waV; rp.root.position.y += rp._waS.lift; rp._waP = (rp._waP || 0) + dt * (2.2 + sp * 0.3); rp._waK = Math.max(0, (rp._waK || 0) - dt);
    if (!WAF.B.has('p' + rp.peer) && !rp.rv && !(rp._pose && rp._pose.until > performance.now())) { const J = h.j; if (rp._waK > 0) { const u = 1 - rp._waK / 0.62, a = smooth(clamp((u - 0.3) / 0.5, 0, 1)); h.resetPose(); h.set({ spine: [0.2, 0.9 - a * 1.8, -0.35], hipR: [-1.5, 0, -0.5 - a * 0.4], kneeR: [0.35 * (1 - a), 0, 0], hipL: [-0.5, 0, 0.1], kneeL: [0.9, 0, 0], shL: [-0.5, 0, 1.2], shR: [0.4, 0, -1.2], elL: [-0.5], elR: [-0.5] }); rp.root.rotation.y += (0.9 - a * 1.6); } else { const w = rp.sa === 1; WAM.skate(h, rp._waP, sp, 0); if (sp < 0.8) WAM.stance(h, rp.t); if (w) { const q = Math.sin(rp.t * 17); J.shL.rotation.set(-1.45 - Math.max(0, q) * 0.15, 0, 0.1); J.elL.rotation.set(-1.7 + Math.max(0, q) * 1.6, 0, 0); J.shR.rotation.set(-1.45 - Math.max(0, -q) * 0.15, 0, -0.1); J.elR.rotation.set(-1.7 + Math.max(0, -q) * 1.6, 0, 0); } else if (rp.sa === 2) { J.shR.rotation.set(-1.5, 0, 0); J.elR.rotation.set(-0.1, 0, 0); } else if (rp.sa === 4) { J.shL.rotation.set(-1.9, 0, 0.3); J.shR.rotation.set(-1.9, 0, -0.3); J.elL.rotation.set(-0.4, 0, 0); J.elR.rotation.set(-0.4, 0, 0); } else if (rp.sa === 5) { J.shL.rotation.set(-0.4, 0, 1.9); J.shR.rotation.set(-0.4, 0, -1.9); J.elL.rotation.set(-0.5, 0, 0); J.elR.rotation.set(-0.5, 0, 0); J.head.rotation.x = -0.35; } } }
    // the ice they leave behind them
    const s = WAI.sea(rp.pos.x, rp.pos.z), T = rp._waT || (rp._waT = rp.pos.clone()); if (s != null && rp.pos.y < s + 0.4) { if (Math.hypot(T.x - rp.pos.x, T.z - rp.pos.z) > 0.85 || !WAI.F.length) { T.copy(rp.pos); WAI.floe(V3(rp.pos.x, s, rp.pos.z).addScaledVector(v.normalize(), 0.5), 1.5); } } else if (sp > 1.5 && Math.hypot(T.x - rp.pos.x, T.z - rp.pos.z) > 0.62) { T.copy(rp.pos); const y = WAI.foot(rp.pos); if (Math.abs(y - rp.pos.y) < 0.25) WAI.patch(V3(rp.pos.x, y + 0.014, rp.pos.z), 0.42, false); }
    const wp = !!X.wag; if (wp && !rp._waW) rp._waW = WAW.make(); if (rp._waW) { WAW.tick(rp._waW, rp.pos, rp.t, wp, dt); if (!wp && rp._waW.k < 0.03) { WAW.off(rp._waW); rp._waW = null; } }
  },
  off(rp) { if (rp._waS) { rp._waS.off(); rp._waS = null; } if (rp._waW) { WAW.off(rp._waW); rp._waW = null; } }
};

/* ======================= wiring ======================= */
{
  const is = id => STANDS[id] && STANDS[id].feat === 'wa9', lite = f => function () { const o = WAM.full; WAM.full = 0; try { return f.apply(this, arguments); } finally { WAM.full = o; } };
  const mk0 = makeStand; makeStand = function (standId, skinId) { return is(standId) ? WAM.model(standId, skinId) : mk0(standId, skinId); };
  // anywhere but in play there's somebody inside it
  WAM.full = 1; StandCtl.summon = lite(StandCtl.summon); RemotePlayer.prototype.sync = lite(RemotePlayer.prototype.sync);
  const bv0 = buildStandArmsVM; buildStandArmsVM = function (standId, skinId) { return is(standId) ? WAK.buildVM() : bv0(standId, skinId); };
  const eu0 = Enemies.update; Enemies.update = function (dt) { const r = eu0.apply(this, arguments); if (WAF.B.size) { WAF._did = true; try { WAF.hold(dt); } catch (e) { console.warn('white album', e); WAF.clear(); } } return r; };
  const gf0 = Game.frame; Game.frame = function (dt) {
    const r = gf0.apply(this, arguments); try { if (!WAF._did) WAF.hold(Math.min(dt, 0.05)); WAF._did = false; WAI.update(Math.min(dt, 0.05)); if (StandCtl.id !== 'wa' && (WAK.mode || WAK.weep > 0 || WAK.roll)) WAK.reset();
      if (typeof Traffic !== 'undefined') for (const c of [...Traffic.cars, ...(typeof Coop !== 'undefined' ? Coop.cars.values() : [])]) if (c._waI) { c._waI -= dt; c.vel.multiplyScalar(0); if (c._waM) c._waM.scale.setScalar(Math.max(0.01, Math.min(1, c._waI / 0.6))); if (c._waI <= 0 || c.disposed) { c._waI = 0; if (c._waM) { if (c._waM.parent) c._waM.parent.remove(c._waM); c._waM = null; } } } }
    catch (e) { if (!WAK._w || performance.now() - WAK._w > 4000) { WAK._w = performance.now(); console.warn('white album', e); } } return r;
  };
  if (typeof Traffic !== 'undefined') { const tu0 = Traffic.update; Traffic.update = function () { for (const c of this.cars) if (c._waI > 0) { c.vel.multiplyScalar(0); c.vf = 0; } return tu0.apply(this, arguments); }; }
  // a punch: shatter them if they're frozen, or freeze them a little more
  const pu0 = Player.punch; Player.punch = function (mv) {
    if (StandCtl.id !== 'wa' || !StandCtl.summoned) return pu0.apply(this, arguments); const near = G3.cone(mv && mv.fin ? 2.4 : 2.25, 0.5).sort((a, b) => a.pos.distanceToSquared(this.pos) - b.pos.distanceToSquared(this.pos))[0]; if (near && WAF.shatter(near)) { Sfx.punch(near.pos); return; }
    const l0 = this.launchHit; this.launchHit = function () { }; let r; try { r = pu0.apply(this, arguments); } finally { this.launchHit = l0; } if (near && !near.dead) WAF.add(near, mv && mv.fin ? 0.42 : 0.21); return r;
  };
  const wipe = () => { try { WAK.reset(); WAI.clear(); WAF.clear(); } catch (e) { console.warn('white album', e); } };
  const sw0 = Game.setWorld; Game.setWorld = function () { wipe(); return sw0.apply(this, arguments); };
  const clr0 = SK.clear; SK.clear = function () { WAK.reset(); return clr0.apply(this, arguments); };
  const ds0 = StandCtl.desummon; StandCtl.desummon = function () { if (this.id === 'wa' && this.summoned) { const v = WAK.V.clone(); WAK.reset(); Player.vel.x = v.x; Player.vel.z = v.z; } return ds0.apply(this, arguments); };
  const sm0 = StandCtl.summon; StandCtl.summon = function () { const was = this.summoned, r = sm0.apply(this, arguments); if (!was && this.summoned && this.id === 'wa') { WAK.V.set(Player.vel.x, 0, Player.vel.z); WAK.trail.set(0, 0, 0); FX.ring(Player.pos, '#dff3ff', 1.8, 0.5); Sfx.noise({ type: 'highpass', freq: 3200, gain: 0.25, dur: 0.4 }); if (!WAK._t0) { WAK._t0 = 1; UI.toast('You\'re on skates. Keep moving to go faster, and hold Shift to go faster still. Bullets bounce off, but guard your back.', 'gold', 5200); } } return r; };
  Player.postMove = function (dt, b) { if (StandCtl.id === 'wa') WAK.postMove(dt, b); };
  // the ice on the water holds anybody up
  const pm0 = SK.preMove; SK.preMove = function (dt) { if (WAI.F.length && !(StandCtl.id === 'wa' && StandCtl.summoned) && Game.mode === OpenWorld && !OpenWorld.car) { const P = Player, p = P.pos, y = WAI.stand(p.x, p.z); if (y != null && p.y <= y + 0.06 && p.y > y - (Sea.swimming ? 1.9 : 0.5) && P.vel.y <= 0.5 && (!Sea.swimming || Input.held('Space'))) { if (Sea.swimming) Sea.setSwim(false); p.y = y + 0.01; P.vel.y = 0; WAI.on = true; } } return pm0.apply(this, arguments); }; Player.preMove = SK.preMove;
  const su0 = StandCtl.update; StandCtl.update = function () { if (WAI.on) { Player.onGround = true; WAI.on = false; } return su0.apply(this, arguments); };
  if (typeof StandPvp !== 'undefined') { const up0 = StandPvp.update; StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.kit === 'wa') { this.a0 = StandCtl.summoned ? StandCtl.act : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); }; }
  const pr0 = SK.presence; SK.presence = function () { const X = pr0.call(this); if (StandCtl.id === 'wa' && StandCtl.summoned && WAK.weep > 0) X.wag = 1; return X; };
  const ru0 = RemotePlayer.prototype.update; RemotePlayer.prototype.update = function (dt) { const r = ru0.apply(this, arguments), m = this.stand; try { if (m && m.kind === 'wa') WAR.update(this, m, dt); else if (this._waS || this._waW) WAR.off(this); const b = WAF.B.size && WAF.B.get('p' + this.peer); if (b) { WAF.put(b.s); this.root.rotation.y = b.y; } } catch (e) { if (!this._waE) { this._waE = 1; console.warn('white album', e); } } return r; };
  const rd0 = RemotePlayer.prototype.dispose; RemotePlayer.prototype.dispose = function () { WAR.off(this); WAF.drop('p' + this.peer); return rd0.apply(this, arguments); };
  if (typeof Heist !== 'undefined') { const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) wipe(); return r; }; }
  const ox0 = OpenWorld.exit; OpenWorld.exit = function () { wipe(); return ox0.apply(this, arguments); };
  // the arrow: it freezes onto you
  if (typeof Roll !== 'undefined' && Roll.standFx) {
    const sf0 = Roll.standFx; Roll.standFx = function (dt, t, k) {
      if (!is(this.id)) return sf0.apply(this, arguments); const av = this.av; this.once('stand', k >= ROLL_TL.clear, () => { try { this.stand = { root: new THREE.Group(), suit: WAM.wear(av, this.id, null), idle() { } }; this.standT = 0; const p = av.root.getWorldPosition(V3()); av.root.position.y += this.stand.suit.lift; FX.ring(p, '#dff3ff', 1.8, 0.6); FX.particles(p.clone().add(V3(0, 1.1, 0)), 24, FX.geo.shard, FX.mat('#e8f6ff'), 3, 0.8, 5); for (let i = 0; i < 6; i++) Sfx.tone({ freq: 2600 - i * 260, type: 'triangle', gain: 0.05, dur: 0.1, delay: i * 0.05 }); } catch (e) { console.warn('white album reveal', e); this.stand = null; } });
      const st = this.stand; if (!st || !st.suit) return; this.standT += dt; const s = Math.max(0.6, easeOutBack(clamp(this.standT / 0.35, 0, 1))); for (const m of st.suit.on) m.scale.setScalar(s); WAM.stance(av, t);
    };
  }
  if (typeof STAND_CALLS !== 'undefined') STAND_CALLS.wa = ['white album', 'howaito arubamu', 'ホワイトアルバム'];
}
