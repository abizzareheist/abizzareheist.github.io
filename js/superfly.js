/* =====================================================================
   SUPER FLY (Horrible)
   A 38 metre steel pylon that somebody turned into a home. It doesn't
   follow you, it can't be moved, and it always keeps one person.

     Its rules, for everyone, the owner too
       · Whoever is the last one inside can't leave. Step out and you turn
         into steel: you have a couple of seconds to get back in.
       · If somebody else is in there, you can walk out. Now it's them.
       · Hit the steel and the hit comes back at you.
       · Nobody inside: it rusts and falls over.
     Where it can't go: near the places people wake up, the boutique, shops
     and mission buildings, on roads, in the sea, or through anything.

     Owner   R  pick a spot, click to raise it
       M1  Nuts and bolts, shot out of the tower at where you aim
       Q   Rivet storm          1  Cable: ride to any beam or floor
       2   Haul someone in      3  Scratch: energy that runs the steel
       4   Home cooking (inside)
       On the steel: run along the beams, jump from beam to beam.
     Everyone: climb the ladder (hold W at it), and shoot the owner.
   ===================================================================== */
STANDS.sfy = {
  name: 'Super Fly', rarity: 'horrible', pal: ['#b3bac4', '#59616e', '#e3e8ee'], feat: 'sfy9', kit: 'sfy', cry: 'SUPER FLY!', ability: 'Always keeps one', stealthOk: false,
  desc: 'A 38 metre steel tower with a home inside. Press your Stand key, pick a spot and click to raise it; you get pulled in. It always keeps one person: the last one inside turns to steel if they step out, and that includes you. Anything that hits the steel comes back at whoever did it. Empty, it rusts and falls. Click to shoot nuts and bolts from the tower, Q rivet storm, 1 ride a cable to any beam, 2 haul someone inside so you can walk out, 3 send energy through the steel, 4 cook dinner. It can\'t be put up near spawns, buildings, missions or roads, and it doesn\'t fit in a heist.'
};
if (!ARROW_POOL.includes('sfy')) ARROW_POOL.push('sfy');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.sfy = '#a3b51f';
if (typeof PILOT !== 'undefined') PILOT.sfy = { no: 'Super Fly is a tower. It isn\'t going anywhere.' };

/* ======================= the steel itself ======================= */
/* N: [height, half width] at each ring of joints. decks: the rings that have a floor. lz: where the ladder stands */
const SYD = {
  full: { H: 38, lz: -0.55, arm: 3.5, decks: [1, 3, 5, 7, 9], N: [[0, 4.4], [4.2, 3.75], [8.4, 3.15], [12.6, 2.65], [16.8, 2.25], [21, 1.95], [25, 1.65], [28.6, 1.42], [31.8, 1.25], [34.4, 1.12]] },
  small: { H: 6.6, lz: -0.6, arm: 1.5, decks: [1, 2], N: [[0, 2.7], [2.5, 2.15], [4.3, 1.65], [5.5, 1.3]], small: true }
};
const SYG = {
  half(D, y) { const N = D.N; if (y <= 0) return N[0][1]; for (let i = 1; i < N.length; i++) if (y <= N[i][0]) return lerp(N[i - 1][1], N[i][1], (y - N[i - 1][0]) / (N[i][0] - N[i - 1][0])); return N[N.length - 1][1]; },
  c(D, i, s) { const [y, hw] = D.N[i]; s &= 3; return V3(s === 1 || s === 2 ? hw : -hw, y, s >= 2 ? hw : -hw); },
  inside(T, p, m = 0.2) { const x = p.x - T.p.x, y = p.y - T.p.y, z = p.z - T.p.z; if (y < -1 || y > T.D.H) return false; const w = this.half(T.D, y) + m; return Math.abs(x) < w && Math.abs(z) < w; },
  /* every beam: a, b, r (radius), k: leg, ring, brace, arm */
  beams(D) {
    if (D.beams) return D.beams; const B = [], q = D.small ? 0.5 : 1, add = (a, b, r, k) => B.push({ a, b, r: r * q, k }), n = D.N.length, mid = (a, b, t = 0.5) => a.clone().lerp(b, t);
    for (let i = 0; i < n - 1; i++) for (let s = 0; s < 4; s++) {
      const a = this.c(D, i, s), b = this.c(D, i, s + 1), A = this.c(D, i + 1, s), C = this.c(D, i + 1, s + 1), w = i < 4 ? 1 : 0.75; add(a, A, 0.15 * w, 'leg'); add(A, C, 0.09 * w, 'ring');
      if (!i) { // the ground storey stays open in the middle of each side, so people can walk in
        const m = mid(A, C), l = mid(a, A, 0.45), r = mid(b, C, 0.45); add(l, m, 0.075, 'brace'); add(r, m, 0.075, 'brace'); add(mid(l, m), mid(A, m), 0.05, 'brace'); add(mid(r, m), mid(C, m), 0.05, 'brace'); add(mid(l, m), A, 0.05, 'brace'); add(mid(r, m), C, 0.05, 'brace');
      } else {
        add(a, C, 0.065 * w, 'brace'); add(b, A, 0.065 * w, 'brace');
        if (i < 4 && !D.small) { const t = a.distanceTo(b) / (a.distanceTo(b) + A.distanceTo(C)), x = mid(a, C, t); add(mid(a, A, 0.5), mid(a, x, 0.55), 0.04, 'brace'); add(mid(a, A, 0.5), mid(x, A, 0.5), 0.04, 'brace'); add(mid(b, C, 0.5), mid(b, x, 0.55), 0.04, 'brace'); add(mid(b, C, 0.5), mid(x, C, 0.5), 0.04, 'brace'); }
      }
    }
    // the star on top
    const top = n - 1, y = D.N[top][0], apex = V3(0, D.H, 0); for (let s = 0; s < 4; s++) add(this.c(D, top, s), apex, 0.07, 'arm');
    for (let s = 0; s < 4; s++) { const a = this.c(D, top, s), b = this.c(D, top, s + 1), d = mid(a, b).setY(0).normalize(), e = d.clone().multiplyScalar(D.arm).setY(lerp(y, D.H, 0.5)), g = d.clone().multiplyScalar(D.arm * 0.45).setY(lerp(y, D.H, 0.78)); add(a, e, 0.06, 'arm'); add(b, e, 0.06, 'arm'); add(apex, e, 0.06, 'arm'); add(a, g, 0.04, 'arm'); add(b, g, 0.04, 'arm'); }
    return (D.beams = B);
  },
  /* the floors, with a hatch around the ladder: [x0, x1, y, z0, z1] */
  floors(D) {
    if (D.floors) return D.floors; const F = [], h0 = 0.62; for (const i of D.decks) { const [y, w0] = D.N[i], w = w0 - 0.06, z0 = D.lz - h0, z1 = D.lz + h0; F.push([-w, -h0, y, -w, w], [h0, w, y, -w, w], [-h0, h0, y, z1, w]); if (z0 > -w + 0.15) F.push([-h0, h0, y, -w, z0]); } return (D.floors = F);
  },
  joints(D) { if (!D.joints) { D.joints = []; for (let i = 1; i < D.N.length; i++) for (let s = 0; s < 4; s++) D.joints.push(this.c(D, i, s)); } return D.joints; },
  /* solid parts people bump into: floors stop everything, legs only stop bodies and cars */
  boxes(T) {
    const D = T.D, o = T.p, out = []; for (const [x0, x1, y, z0, z1] of this.floors(D)) { const b = new THREE.Box3(V3(o.x + x0, o.y + y - 0.12, o.z + z0), V3(o.x + x1, o.y + y, o.z + z1)); b.sfy = T; b.deck = true; out.push(b); }
    const r = D.small ? 0.1 : 0.2; for (let i = 0; i < D.N.length - 1; i++) { const a = D.N[i], b = D.N[i + 1], n = Math.ceil((b[0] - a[0]) / 2.2); for (let k = 0; k < n; k++) { const y0 = lerp(a[0], b[0], k / n), y1 = lerp(a[0], b[0], (k + 1) / n), w = lerp(a[1], b[1], (k + 0.5) / n); for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = new THREE.Box3(V3(o.x + sx * w - r, o.y + y0 - (i || k ? 0 : 0.5), o.z + sz * w - r), V3(o.x + sx * w + r, o.y + y1, o.z + sz * w + r)); q.noBullet = true; q.sfy = T; q.leg = !i && !k; out.push(q); } } }
    return out;
  },
  /* a line against one beam: how far along it passes within r of the beam */
  seg(o, d, a, b, r, max) {
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, wx = o.x - a.x, wy = o.y - a.y, wz = o.z - a.z, uu = ux * ux + uy * uy + uz * uz, ud = ux * d.x + uy * d.y + uz * d.z, uw = ux * wx + uy * wy + uz * wz, dw = d.x * wx + d.y * wy + d.z * wz, den = uu - ud * ud;
    let s = den > 1e-6 ? (uw - ud * dw) / den : 0.5; s = clamp(s, 0, 1); const t = s * ud - dw; if (t < 0 || t > max) return Infinity;
    const x = wx + d.x * t - ux * s, y = wy + d.y * t - uy * s, z = wz + d.z * t - uz * s; return x * x + y * y + z * z < r * r ? Math.max(0, t - r * 0.5) : Infinity;
  },
  /* the first bit of steel along a line. fat: how forgiving */
  ray(T, o, d, max, fat = 1) {
    if (!T.up) return null; const O = o.clone().sub(T.p), D = T.D, w = Math.max(D.N[0][1], D.arm) + 0.4; if (!D._bb) D._bb = new THREE.Box3(V3(-w, -0.5, -w), V3(w, D.H + 0.5, w)); const q = rayBox(O, d, D._bb, max); if (!(q < max)) return null;
    let t = max, hit = null; for (const b of this.beams(D)) { const k = this.seg(O, d, b.a, b.b, b.r * 1.2 * fat + 0.03 * fat, t); if (k < t) { t = k; hit = { beam: b }; } }
    for (const f of this.floors(D)) { const b = new THREE.Box3(V3(f[0], f[2] - 0.12, f[3]), V3(f[1], f[2], f[4])), k = rayBox(O, d, b, t); if (k < t && k >= 0) { t = k; hit = { deck: f }; } }
    if (!hit) return null; hit.t = t; hit.p = o.clone().addScaledVector(d, t); hit.T = T; return hit;
  }
};

/* ======================= what it looks like ======================= */
const SYM = {
  _m: {}, _tx: {},
  tx(id, w, hh, f, o) { return this._tx[id] || (this._tx[id] = Tex.make(w, hh, f, o)); },
  mat(id) {
    if (this._m[id]) return this._m[id]; const S = (c, r = 0.8, m = 0, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o)), D = { side: THREE.DoubleSide };
    const V = {
      steel: () => S('#b3bac4', 0.46, 0.62), dark: () => S('#6d7581', 0.55, 0.6),
      deck: () => S('#ffffff', 0.85, 0.05, { map: this.tx('deck', 256, 256, (g, w, hh) => { for (let i = 0; i < 6; i++) { const y = i * hh / 6; g.fillStyle = ['#9a7550', '#8b6743', '#a07c57', '#7f5d3c', '#947049', '#8a6845'][i]; g.fillRect(0, y, w, hh / 6); g.strokeStyle = 'rgba(40,24,10,.16)'; for (let k = 0; k < 7; k++) { g.beginPath(); const q = y + 4 + k * 5.4; g.moveTo(0, q); g.bezierCurveTo(80, q + 4, 170, q - 4, w, q + 1); g.stroke(); } g.fillStyle = '#2c1c0e'; g.fillRect(0, y, w, 2.5); g.beginPath(); g.arc(14, y + 21, 2.4, 0, 7); g.arc(w - 14, y + 21, 2.4, 0, 7); g.fill(); } }) }),
      tarp: () => S('#3f72c4', 0.6, 0, D), couch: () => S('#7a4a3a', 0.85), couch2: () => S('#94604c', 0.85), white: () => S('#f1efe8', 0.35), cloth: () => S('#e9edf4', 0.9, 0, D), quilt: () => S('#ffffff', 0.9, 0, Object.assign({ map: this.tx('quilt', 128, 128, (g, w, hh) => { g.fillStyle = '#e8edf6'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#6f8fc9'; g.lineWidth = 7; for (let i = 0; i < 5; i++) { g.strokeRect(i * 32 - 4, -10, 12, hh + 20); g.strokeRect(-10, i * 32 - 4, w + 20, 12); } }) }, D)),
      leaf: () => S('#4f8f3a', 0.75, 0, D), vine: () => S('#3c6b2c', 0.8), tomato: () => S('#d8402f', 0.35), egg: () => S('#4b2a63', 0.3), cuke: () => S('#3f8a3c', 0.5), soil: () => S('#4b3423', 0.95), wood: () => S('#8a5f3c', 0.85), pot: () => S('#b0603c', 0.8),
      drum: () => S('#2f62b4', 0.42, 0.1), drum2: () => S('#244d90', 0.5, 0.1), solar: () => S('#ffffff', 0.18, 0.4, { map: this.tx('solar', 128, 128, (g, w, hh) => { g.fillStyle = '#101c3c'; g.fillRect(0, 0, w, hh); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const q = g.createLinearGradient(i * 32, k * 32, i * 32 + 32, k * 32 + 32); q.addColorStop(0, '#1e3774'); q.addColorStop(1, '#142550'); g.fillStyle = q; g.fillRect(i * 32 + 2, k * 32 + 2, 28, 28); } g.strokeStyle = '#8ea3cf'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, hh); g.stroke(); } }) }),
      fish: () => S('#c98a6a', 0.55, 0.1), rope: () => S('#c8b083', 0.95), black: () => S('#23252a', 0.55, 0.2), red: () => S('#c23a30', 0.6), yellow: () => S('#e8b93a', 0.6), stone: () => S('#8f8d86', 0.95), rug: () => S('#7d2f3a', 0.95), glow: () => S('#ffd58a', 0.5, 0, { emissive: '#ffb347', emissiveIntensity: 1.1 }), screen: () => S('#9fc7d6', 0.25, 0.1, { emissive: '#5f93a8', emissiveIntensity: 0.5 })
    }; return (this._m[id] = (V[id] || V.steel)());
  },
  /* a collector: everything in one colour becomes one mesh */
  kit() {
    const L = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = V3(1, 1, 1), K = {
      L, put(m, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sc) { if (!g.attributes.uv) return; Q.setFromEuler(E.set(rx, ry, rz)); g.applyMatrix4(M.compose(V3(x, y, z), Q, sc || one)); (L[m] || (L[m] = [])).push(g); return g; },
      box(m, w, hh, d, x, y, z, rx, ry, rz) { return K.put(m, new THREE.BoxGeometry(w, hh, d), x, y, z, rx, ry, rz); }, rbox(m, w, hh, d, r, x, y, z, rx, ry, rz) { return K.put(m, roundedBox(w, hh, d, r), x, y, z, rx, ry, rz); },
      cyl(m, r0, r1, hh, x, y, z, rx, ry, rz, n = 14) { return K.put(m, new THREE.CylinderGeometry(r0, r1, hh, n), x, y, z, rx, ry, rz); }, sph(m, r, x, y, z, sc, n = 12) { return K.put(m, new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), x, y, z, 0, 0, 0, sc); },
      tor(m, r, t, x, y, z, rx, ry, rz, arc = Math.PI * 2) { return K.put(m, new THREE.TorusGeometry(r, t, 6, 18, arc), x, y, z, rx, ry, rz); }, tube(m, pts, r, n = 14, k = 6) { return K.put(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, k)); },
      /* an angle iron from a to b */
      iron(m, a, b, r, i = 0) { const d = b.clone().sub(a), l = d.length(); Q.setFromUnitVectors(V3(0, 1, 0), d.normalize()); const q = Q.clone(), tw = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), i * Math.PI / 2 + Math.PI / 4); q.multiply(tw); const c = a.clone().lerp(b, 0.5), w = r * 2, t = Math.max(0.018, r * 0.32), o = r - t / 2; for (const [x, z, sx, sz] of [[0, -o, w, t], [-o, 0, t, w]]) { const g = new THREE.BoxGeometry(sx, l, sz); g.translate(x, 0, z); g.applyMatrix4(M.compose(c, q, one)); (L[m] || (L[m] = [])).push(g); } }
    }; return K;
  },
  /* all its parts, built once per size. fat: thicker steel for the little model in the menus */
  parts(D, fat = 1) {
    const id = 'p' + fat; if (D[id]) return D[id]; const K = this.kit(), N = D.N, q = D.small ? 0.5 : 1;
    SYG.beams(D).forEach((b, i) => K.iron(b.k === 'brace' && b.r < 0.05 ? 'dark' : 'steel', b.a, b.b, b.r * fat, b.k === 'leg' ? i : 0));
    // gusset plates and rivets at the joints, concrete feet
    for (let i = 0; i < N.length; i++) for (let s = 0; s < 4; s++) { const c = SYG.c(D, i, s), w = (i < 4 ? 0.44 : 0.3) * q; if (!i) { K.put('stone', new THREE.CylinderGeometry(0.42 * q, 0.58 * q, 0.5, 4, 1).rotateY(Math.PI / 4), c.x, 0.06, c.z); continue; } const sx = Math.sign(c.x), sz = Math.sign(c.z); K.box('dark', w, w, 0.025, c.x - sx * w * 0.3, c.y, c.z + sz * 0.1 * q); K.box('dark', 0.025, w, w, c.x + sx * 0.1 * q, c.y, c.z - sz * w * 0.3); if (fat === 1 && !D.small) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.cyl('steel', 0.028, 0.028, 0.03, c.x - sx * w * 0.3 + u * w * 0.3, c.y + v * w * 0.3, c.z + sz * 0.125, Math.PI / 2, 0, 0, 6); }
    // floors and the ladder up through the hatches
    for (const [x0, x1, y, z0, z1] of SYG.floors(D)) { const w = x1 - x0, l = z1 - z0, g = new THREE.BoxGeometry(w, 0.1, l), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.max(0.3, w / 1.8), u.getY(i) * Math.max(0.3, l / 1.8)); K.put('deck', g, (x0 + x1) / 2, y - 0.05, (z0 + z1) / 2); K.box('dark', w, 0.07, 0.07, (x0 + x1) / 2, y - 0.1, z0 + 0.04); K.box('dark', w, 0.07, 0.07, (x0 + x1) / 2, y - 0.1, z1 - 0.04); }
    const ly = N[D.decks[D.decks.length - 1]][0] + 1.05, lz = D.lz - 0.3; for (const s of [-1, 1]) K.cyl('yellow', 0.028 * fat, 0.028 * fat, ly, s * 0.24, ly / 2, lz, 0, 0, 0, 8); for (let y = 0.3; y < ly; y += 0.34) K.cyl('yellow', 0.018 * fat, 0.018 * fat, 0.48, 0, y, lz, 0, 0, Math.PI / 2, 6);
    this.home(D, K); const out = []; for (const m in K.L) out.push({ m, g: mergeGeos(K.L[m]) }); return (D[id] = out);
  },
  couch(K, x, y, z, ry) { const c = Math.cos(ry), s = Math.sin(ry), P = (m, w, hh, d, r, a, b, e) => K.rbox(m, w, hh, d, r, x + a * c + e * s, y + b, z - a * s + e * c, 0, ry, 0); P('couch', 1.75, 0.32, 0.72, 0.08, 0, 0.24, 0); P('couch', 1.75, 0.62, 0.22, 0.09, 0, 0.6, -0.31); for (const k of [-1, 1]) { P('couch', 0.22, 0.52, 0.74, 0.09, k * 0.82, 0.36, 0); P('couch2', 0.66, 0.16, 0.56, 0.07, k * 0.34, 0.46, 0.04); P('couch2', 0.62, 0.36, 0.14, 0.06, k * 0.34, 0.7, -0.18); } },
  plant(K, x, y, z, k = 1, fruit = 'tomato') { K.cyl('pot', 0.16 * k, 0.12 * k, 0.24 * k, x, y + 0.12 * k, z); K.cyl('soil', 0.145 * k, 0.145 * k, 0.02, x, y + 0.235 * k, z); K.cyl('vine', 0.012 * k, 0.016 * k, 0.7 * k, x, y + 0.55 * k, z, 0.06, 0, 0.05, 6); for (let i = 0; i < 9; i++) { const a = i * 2.4, h0 = 0.34 + i * 0.065; K.put('leaf', new THREE.SphereGeometry(0.09 * k, 8, 5), x + Math.cos(a) * 0.12 * k, y + h0 * k, z + Math.sin(a) * 0.12 * k, 0.4, -a, 0.3, V3(1.2, 0.22, 0.7)); } for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.6; K.sph(fruit, 0.045 * k, x + Math.cos(a) * 0.14 * k, y + (0.42 + i * 0.12) * k, z + Math.sin(a) * 0.14 * k, fruit === 'tomato' ? null : V3(0.75, 2, 0.75), 10); } },
  vine(K, x, y, z, n, dz = 0.1) { const pts = []; for (let i = 0; i < 6; i++) pts.push(V3(x + Math.sin(i * 1.7) * 0.06, y - i / 5 * n, z + dz * Math.sin(i / 5 * 3))); K.tube('vine', pts, 0.012, 12, 5); for (let i = 0; i < n * 9; i++) { const u = i / (n * 9), s = i % 2 ? 1 : -1; K.put('leaf', new THREE.SphereGeometry(0.075, 7, 5), x + s * 0.07, y - u * n, z + dz * Math.sin(u * 3), 0.5, s * 0.8 + i, 0.2, V3(1, 0.2, 0.75)); if (i % 4 === 1) K.sph(['cuke', 'egg', 'tomato'][Math.floor(i / 4) % 3], 0.04, x - s * 0.05, y - u * n - 0.06, z + 0.05, Math.floor(i / 4) % 3 === 2 ? null : V3(0.75, 2.2, 0.75), 9); } },
  drape(K, m, x, y, z, w, l, ry, f = 5, amp = 0.09) { const g = new THREE.PlaneGeometry(w, l, 16, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, v = 0.5 - p.getY(i) / l; p.setZ(i, Math.sin(u * f * 2.2 + v * 1.4) * amp * (0.3 + v)); p.setY(i, p.getY(i) + Math.sin(u * Math.PI * 2) * 0.05 * v); } g.computeVertexNormals(); K.put(m, g, x, y - l / 2, z, 0, ry, 0); },
  drum(K, x, y, z, k = 1) { K.cyl('drum', 0.29 * k, 0.29 * k, 0.86 * k, x, y + 0.43 * k, z, 0, 0, 0, 18); for (const h0 of [0.03, 0.3, 0.57, 0.84]) K.tor('drum2', 0.292 * k, 0.018 * k, x, y + h0 * k, z, Math.PI / 2); K.cyl('white', 0.04 * k, 0.04 * k, 0.03 * k, x + 0.14 * k, y + 0.875 * k, z); },
  fish(K, x, y, z, k = 1) { K.tube('rope', [V3(x, y + 0.26 * k, z), V3(x, y + 0.1 * k, z)], 0.006, 2, 4); K.sph('fish', 0.07 * k, x, y - 0.06 * k, z, V3(0.8, 2.3, 0.36), 10); K.put('fish', new THREE.ConeGeometry(0.07 * k, 0.12 * k, 8), x, y - 0.25 * k, z, 0, 0, 0, V3(1, 1, 0.25)); K.sph('black', 0.009 * k, x + 0.03 * k, y + 0.05 * k, z + 0.022 * k, null, 6); },
  home(D, K) {
    const N = D.N, yd = i => N[i][0], hw = i => N[i][1];
    if (D.small) {
      let y = yd(1); this.couch(K, 1.2, y, 0.4, -Math.PI / 2); K.box('rug', 1.5, 0.015, 1.5, -0.1, y + 0.01, 0.95); this.plant(K, -1.5, y, 1.4, 0.9); K.box('wood', 0.5, 0.36, 0.4, -1.3, y + 0.18, -1.2); K.box('black', 0.42, 0.34, 0.3, -1.3, y + 0.53, -1.2); K.box('screen', 0.3, 0.24, 0.02, -1.3, y + 0.53, -1.04); this.drape(K, 'tarp', -hw(1) - 0.02, yd(2) - 0.1, 0.5, 1.6, 1.1, Math.PI / 2);
      y = yd(2); this.drum(K, 1.15, y, 1.1, 0.8); this.drum(K, 1.15, y, 0.5, 0.8); this.plant(K, -1.2, y, 1.15, 0.8, 'egg'); for (let i = 0; i < 3; i++) this.fish(K, -0.5 + i * 0.35, yd(3) - 0.35, hw(3), 0.8); return;
    }
    let y = yd(1), w = hw(1);
    // living room
    K.box('rug', 2.5, 0.015, 1.9, 1.5, y + 0.012, 1.55); this.couch(K, 1.5, y, 2.95, Math.PI); K.box('wood', 0.95, 0.06, 0.5, 1.5, y + 0.4, 1.75); for (const [a, b] of [[-0.4, -0.18], [0.4, -0.18], [-0.4, 0.18], [0.4, 0.18]]) K.box('wood', 0.05, 0.38, 0.05, 1.5 + a, y + 0.2, 1.75 + b); K.cyl('white', 0.035, 0.03, 0.09, 1.3, y + 0.475, 1.8); K.box('red', 0.3, 0.13, 0.1, 1.75, y + 0.49, 1.7); K.cyl('steel', 0.004, 0.004, 0.3, 1.86, y + 0.68, 1.7, 0, 0, 0.3, 4);
    K.box('wood', 0.8, 0.5, 0.45, 1.5, y + 0.25, 0.25); K.rbox('black', 0.66, 0.52, 0.46, 0.05, 1.5, y + 0.77, 0.25); K.rbox('screen', 0.46, 0.36, 0.03, 0.02, 1.45, y + 0.79, 0.49); K.box('black', 0.34, 0.24, 0.2, 2.6, y + 0.12, 0.2); K.box('red', 0.34, 0.05, 0.2, 2.6, y + 0.265, 0.2); K.tube('red', [V3(2.5, y + 0.29, 0.2), V3(2.3, y + 0.5, 0.25), V3(1.9, y + 0.1, 0.2), V3(1.75, y + 0.5, 0.1)], 0.012); K.tube('black', [V3(2.7, y + 0.29, 0.2), V3(2.75, y + 1.4, 0.1), V3(w - 0.1, y + 3, -0.4), V3(w - 0.35, yd(2), -1)], 0.012);
    this.plant(K, 3.1, y, 2.9, 1.2); this.plant(K, -0.6, y, 3.2, 1); K.cyl('wood', 0.24, 0.2, 0.45, -1.5, y + 0.225, 2.9); K.tor('dark', 0.232, 0.012, -1.5, y + 0.33, 2.9, Math.PI / 2); K.box('wood', 0.9, 0.5, 0.5, -2.7, y + 0.25, 1.4); for (let i = 0; i < 5; i++) K.box(['red', 'drum', 'yellow', 'leaf', 'couch'][i], 0.07, 0.24, 0.17, -3 + i * 0.09, y + 0.62, 1.4, 0, 0, i === 4 ? 0.25 : 0);
    K.cyl('steel', 0.01, 0.01, 1.2, 1.5, yd(2) - 0.6, 1.9, 0, 0, 0, 5); K.put('glow', new THREE.SphereGeometry(0.09, 12, 8), 1.5, yd(2) - 1.28, 1.9); K.put('red', new THREE.ConeGeometry(0.24, 0.18, 16, 1, true), 1.5, yd(2) - 1.2, 1.9);
    this.drape(K, 'tarp', -(hw(2) + 0.2), yd(2) + 0.1, 0.5, 4.2, 2.9, Math.PI / 2, 6, 0.13); this.drape(K, 'tarp', -1.7, yd(2) + 0.1, hw(2) + 0.18, 2.2, 1.9, 0, 5, 0.12);
    // the lift: a pulley, two ropes and a basket
    K.tor('dark', 0.16, 0.035, 2.6, y - 0.24, -2.4, 0, Math.PI / 2, 0); K.cyl('steel', 0.03, 0.03, 0.2, 2.6, y - 0.24, -2.4, 0, 0, Math.PI / 2, 8); for (const s of [-0.16, 0.16]) K.cyl('rope', 0.012, 0.012, 2.5, 2.6, y - 1.45, -2.4 + s, 0, 0, 0, 5); K.put('wood', new THREE.CylinderGeometry(0.36, 0.28, 0.34, 10, 1, true), 2.6, 1.35, -2.4); K.cyl('wood', 0.29, 0.28, 0.03, 2.6, 1.2, -2.4, 0, 0, 0, 10); K.sph('tomato', 0.08, 2.5, 1.4, -2.35); K.sph('egg', 0.07, 2.7, 1.42, -2.45, V3(0.9, 1.5, 0.9)); K.sph('cuke', 0.07, 2.62, 1.42, -2.25, V3(2, 0.8, 0.8));
    // garden and kitchen
    y = yd(3); w = hw(3); for (const z of [0.9, 1.75]) { K.box('wood', 1.5, 0.26, 0.42, 1.5, y + 0.13, z); K.box('soil', 1.42, 0.03, 0.34, 1.5, y + 0.262, z); for (let i = 0; i < 4; i++) this.plant(K, 0.95 + i * 0.37, y + 0.1, z, 0.8, ['tomato', 'egg', 'cuke', 'tomato'][i]); } for (let i = 0; i < 5; i++) this.vine(K, -2.1 + i * 1.05, y - 0.05, w - 0.02, 1.5 + (i % 3) * 0.5, 0.12); for (let i = 0; i < 4; i++) this.vine(K, w - 0.02, y - 0.05, -1.6 + i * 1, 1.3 + (i % 2) * 0.8, 0.1);
    K.box('stone', 0.6, 0.34, 0.5, -1.7, y + 0.17, 1.5); K.cyl('glow', 0.17, 0.17, 0.02, -1.7, y + 0.345, 1.5); K.cyl('black', 0.25, 0.2, 0.07, -1.7, y + 0.4, 1.5); K.cyl('black', 0.018, 0.022, 0.4, -1.32, y + 0.43, 1.5, 0, 0, Math.PI / 2, 6); K.sph('white', 0.1, -1.72, y + 0.43, 1.5, V3(1, 0.2, 0.9)); K.sph('yellow', 0.045, -1.72, y + 0.445, 1.5, V3(1, 0.6, 1)); K.cyl('wood', 0.26, 0.22, 0.5, -1.8, y + 0.25, 0.4); K.sph('stone', 0.15, -1.8, y + 0.55, 0.4, V3(1.2, 0.8, 1)); for (const h0 of [0.1, 0.4]) K.tor('rope', 0.25, 0.015, -1.8, y + h0, 0.4, Math.PI / 2);
    // washroom and bed
    y = yd(5); w = hw(5); K.rbox('white', 0.4, 0.4, 0.5, 0.09, 1.35, y + 0.2, 1.1); K.put('white', new THREE.CylinderGeometry(0.21, 0.17, 0.1, 18), 1.35, y + 0.43, 1.05, 0, 0, 0, V3(1, 1, 1.25)); K.rbox('white', 0.44, 0.4, 0.2, 0.05, 1.35, y + 0.62, 1.45); K.cyl('steel', 0.02, 0.02, 2.1, w - 0.15, y + 1.05, -1.2, 0, 0, 0, 6); K.cyl('steel', 0.02, 0.02, 0.4, w - 0.35, y + 2.05, -1.2, 0, 0, Math.PI / 2, 6); K.cyl('steel', 0.1, 0.03, 0.08, w - 0.55, y + 2, -1.2); this.drape(K, 'cloth', w - 0.75, y + 2, -1.2, 1, 1.7, Math.PI / 2, 8, 0.05);
    this.drape(K, 'quilt', -0.6, yd(6) + 0.06, hw(6) + 0.14, 1.5, 1.9, 0, 3, 0.05); K.rbox('cloth', 0.75, 0.12, 1.6, 0.05, -1.35, y + 0.07, 0.85); K.rbox('white', 0.5, 0.1, 0.28, 0.05, -1.35, y + 0.18, 1.45); K.tube('rope', [V3(-w, y + 2.1, w * 0.4), V3(0, y + 1.9, w * 0.4), V3(w, y + 2.1, w * 0.4)], 0.01, 10, 4); for (let i = 0; i < 3; i++) this.drape(K, ['red', 'cloth', 'yellow'][i], -1 + i * 0.75, y + 1.97, w * 0.4, 0.45, 0.6, 0, 4, 0.04);
    // rain water, fish, sun
    y = yd(7); w = hw(7); for (const [x, z] of [[0.95, 0.95], [0.95, 0.33], [0.35, 1.05], [-0.95, 0.95], [-0.95, 0.33]]) this.drum(K, x, y, z, 0.95); K.tube('white', [V3(0.95, y + 0.1, 0.95), V3(w, y - 0.6, 1.1), V3(w + 0.1, y - 4, 1.2), V3(hw(5) - 0.1, yd(5) + 2.1, -1.1)], 0.03, 20, 6); for (let i = 0; i < 5; i++) this.fish(K, -0.7 + i * 0.34, yd(8) - 0.36, hw(8) + 0.05, 1.15); for (const s of [-1, 1]) { K.box('solar', 1.1, 0.05, 1.5, s * (hw(6) + 0.45), yd(6) + 1.2, -0.3, 0, 0, -s * 0.7); K.box('dark', 1.16, 0.03, 1.56, s * (hw(6) + 0.43), yd(6) + 1.17, -0.3, 0, 0, -s * 0.7); }
    // the lookout: a stool, the frying pan rod, a bird trap out on the arm
    y = yd(9); w = hw(9); K.cyl('wood', 0.19, 0.19, 0.05, 0.6, y + 0.45, 0.55); for (const [a, b] of [[-0.1, -0.1], [0.1, -0.1], [0, 0.12]]) K.cyl('wood', 0.02, 0.02, 0.44, 0.6 + a, y + 0.22, 0.55 + b, 0, 0, 0, 5); K.cyl('black', 0.2, 0.15, 0.05, -0.75, y + 0.2, 0.75, 1.2); K.tube('black', [V3(-0.75, y + 0.3, 0.7), V3(-0.8, y + 1, 1), V3(-0.8, y + 1.5, 1.9)], 0.018); K.cyl('white', 0.004, 0.004, 2.2, -0.8, y + 0.4, 1.9, 0, 0, 0, 4); K.sph('stone', 0.17, 0, lerp(yd(9), D.H, 0.5) + 0.18, 2.6, V3(1.5, 0.7, 1.1)); K.tor('rope', 0.2, 0.01, 0.1, lerp(yd(9), D.H, 0.5) + 0.1, 3, Math.PI / 2);
  },
  /* a tower to put in the world. Its steel gets its own colours so it can rust */
  build(D, skin) {
    const root = new THREE.Group(), own = [], sk = skin && STAND_SKINS[skin]; for (const { m, g } of this.parts(D)) { let M = this.mat(m); if (m === 'steel' || m === 'dark' || m === 'deck') { M = M.clone(); if (sk && sk.pal && m !== 'deck') M.color.set(sk.pal[m === 'steel' ? 0 : 1] || M.color); M._c = M.color.clone(); own.push(M); } const q = new THREE.Mesh(g, M); q.castShadow = m !== 'glow' && m !== 'rope'; q.receiveShadow = true; root.add(q); }
    return { root, own };
  },
  /* the little one for menus */
  model(standId, skinId) {
    const D = SYD.full, root = new THREE.Group(), B = grp(root), k = 2.05 / D.H, sk = skinId && STAND_SKINS[skinId]; B.scale.setScalar(k); for (const { m, g } of this.parts(D, 1.7)) { let M = this.mat(m); if (sk && sk.pal && (m === 'steel' || m === 'dark')) { M = M.clone(); M.color.set(sk.pal[m === 'steel' ? 0 : 1] || M.color); } B.add(new THREE.Mesh(g, M)); } return { root, kind: 'sfy', kit: 'sfy', B, preview: { s: 1, y: -0.02 }, idle() { } };
  },
  /* the blueprint you place */
  ghost(D) { const pts = [], w = D.N[0][1]; for (const b of SYG.beams(D)) if (b.r > 0.03) pts.push(b.a, b.b); const line = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#19e04f', transparent: true, opacity: 1, depthWrite: false })), pad = new THREE.Mesh(new THREE.PlaneGeometry(w * 2 + 0.6, w * 2 + 0.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8fe08a', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })); pad.position.y = 0.05; const g = new THREE.Group(), tr = [], N = D.N; for (let i = 0; i < N.length - 1; i++) for (let s = 0; s < 4; s++) { const a = SYG.c(D, i, s), b = SYG.c(D, i, s + 1), c = SYG.c(D, i + 1, s), e = SYG.c(D, i + 1, s + 1); tr.push(a, b, c, b, e, c); } const skin = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints(tr), pad.material.clone()); skin.material.opacity = 0.16; skin.frustumCulled = false; g.add(line, pad, skin); for (let s = 0; s < 4; s++) { const a = SYG.c(D, 0, s), b = SYG.c(D, N.length - 1, s), d = b.clone().sub(a), l = d.length(), q = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, l, 6), pad.material); q.position.copy(a).lerp(b, 0.5); q.quaternion.setFromUnitVectors(V3(0, 1, 0), d.divideScalar(l)); g.add(q); } g.frustumCulled = false; line.frustumCulled = false; return { g, line, pad, skin, D }; },
  _nut: null,
  nut() { if (this._nut) return this._nut; const s = new THREE.Shape(), o = new THREE.Path(); for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 0.075, Math.sin(a) * 0.075); } o.absarc(0, 0, 0.038, 0, Math.PI * 2, true); s.holes.push(o); const n = new THREE.ExtrudeGeometry(s, { depth: 0.055, bevelEnabled: false, curveSegments: 8 }); n.translate(0, 0, -0.0275); const c = new THREE.CylinderGeometry(0.028, 0.028, 0.17, 10), c2 = new THREE.CylinderGeometry(0.062, 0.062, 0.05, 6); c2.translate(0, 0.1, 0); return (this._nut = [n, mergeGeos([c, c2])]); },
  nutMat: null
};

/* ======================= sounds ======================= */
const SYS = {
  clang(p, k = 1, f = 1) { const g = k * (p ? Sfx.distGain(p) : 1); if (g < 0.015) return; for (const [q, a, d] of [[523, 0.09, 0.5], [831, 0.06, 0.4], [1322, 0.045, 0.3], [2117, 0.03, 0.16]]) Sfx.tone({ freq: q * f * rand(0.97, 1.03), to: q * f * 0.985, type: 'triangle', gain: a * g, dur: d }); Sfx.noise({ type: 'bandpass', freq: 2600 * f, q: 2, gain: 0.16 * g, dur: 0.05 }); },
  shot(p) { const g = Sfx.distGain(p); if (g < 0.015) return; Sfx.noise({ type: 'bandpass', freq: 1900, sweep: 500, q: 1.4, gain: 0.2 * g, dur: 0.07 }); Sfx.tone({ freq: 900, to: 260, type: 'square', gain: 0.035 * g, dur: 0.07 }); },
  groan(p, k = 1) { const g = k * (p ? Sfx.distGain(p) : 1); if (g < 0.015) return; Sfx.tone({ freq: 92, to: 61, type: 'sawtooth', gain: 0.07 * g, dur: 0.9 }); Sfx.tone({ freq: 233, to: 187, type: 'triangle', gain: 0.05 * g, dur: 0.8 }); Sfx.noise({ type: 'bandpass', freq: 420, sweep: -180, q: 5, gain: 0.2 * g, dur: 0.8 }); },
  zip() { Sfx.noise({ type: 'bandpass', freq: 900, sweep: 2600, q: 2.5, gain: 0.24, dur: 0.4 }); Sfx.tone({ freq: 220, to: 760, type: 'sawtooth', gain: 0.03, dur: 0.4 }); }
};

/* ======================= people who turned to steel ======================= */
const SYStatue = {
  list: [], _c: new THREE.Color('#b9c0ca'), _r: new THREE.Color('#7a4426'),
  spawn(o) {
    const hum = o.hum; if (!hum) return; const root = hum.root, mats = new Map();
    root.traverse(m => { if (m.isSprite) m.visible = false; if (m.isMesh && m.material && !Array.isArray(m.material)) { let c = mats.get(m.material); if (!c) { c = m.material.clone(); c._c0 = c.color ? c.color.clone() : null; mats.set(m.material, c); } m.material = c; m.castShadow = true; } });
    root.position.copy(o.pos); root.rotation.set(0, o.yaw, 0); root.visible = true; R.scene.add(root); hum.resetPose(); hum.set({ shL: [-1.5, 0, 0.35], shR: [-2.1, 0, -0.2], elL: [-0.5, 0, 0], elR: [-0.25, 0, 0], spine: [0.22, 0.2, 0], head: [-0.25, 0.1, 0], hipL: [-0.7, 0, 0.05], hipR: [0.45, 0, -0.05], kneeL: [0.7, 0, 0], kneeR: [0.35, 0, 0] });
    const S = { root, hum, mats: [...mats.values()], t: 0, life: 15, n: 0 }; this.list.push(S); while (this.list.length > 8) this.kill(this.list[0]); const p = o.pos.clone().add(V3(0, 1, 0)); SYS.groan(p, 1.3); SYS.clang(p, 1, 0.6); FX.particles(p, 14, FX.geo.spark, FX.mat('#dfe6ee', true), 3, 0.5); return S;
  },
  update(dt) {
    for (const S of this.list.slice()) { S.t += dt; const k = smooth(clamp(S.t / 0.8, 0, 1)), r = clamp((S.t - S.life + 3) / 2.4, 0, 1); if (S.t < 1.1 || r > 0) for (const m of S.mats) { if (m._c0) m.color.copy(m._c0).lerp(this._c, k).lerp(this._r, r); if (m.map && k > 0.5) { m.map = null; m.needsUpdate = true; } if (m.emissive) m.emissive.multiplyScalar(1 - k); m.metalness = 0.82 * k * (1 - r * 0.7); m.roughness = lerp(0.8, 0.34, k) + r * 0.5; } if (S.t > S.life) { const u = clamp((S.t - S.life) / 0.7, 0, 1); S.root.scale.set(1 + u * 0.2, Math.max(0.01, 1 - u), 1 + u * 0.2); if (S.n++ % 4 === 0) FX.particles(S.root.position.clone().add(V3(0, 0.8 * (1 - u), 0)), 3, FX.geo.chunk, FX.mat('#7a4426'), 1.6, 0.6); if (u >= 1) this.kill(S); } }
  },
  kill(S) { const i = this.list.indexOf(S); if (i >= 0) this.list.splice(i, 1); if (S.root.parent) S.root.parent.remove(S.root); if (S.hum.dispose) try { S.hum.dispose(); } catch (e) { } },
  clear() { for (const S of this.list.slice()) this.kill(S); }
};

/* ======================= cables ======================= */
const SYCable = {
  list: [], g: null,
  add(a, b, life, o = {}) { if (!this.g) { this.g = new THREE.CylinderGeometry(1, 1, 1, 7); this.g.translate(0, 0.5, 0); } const m = new THREE.Mesh(this.g, o.mat || SYM.mat('dark')); R.scene.add(m); const C = { a, b, life, t: 0, m, r: o.r || 0.022, out: o.out || 0 }; this.list.push(C); this.put(C); return C; },
  put(C) { const a = C.a(), b = C.b(); if (!a || !b) { C.t = 1e9; return; } const d = b.clone().sub(a), l = d.length(), k = C.out ? clamp(C.t / C.out, 0, 1) : 1; C.m.visible = l > 0.05; if (!C.m.visible) return; C.m.position.copy(a); C.m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.divideScalar(l)); C.m.scale.set(C.r, l * k, C.r); },
  update(dt) { for (let i = this.list.length - 1; i >= 0; i--) { const C = this.list[i]; C.t += dt; if (C.t >= C.life || C.dead) { if (C.m.parent) C.m.parent.remove(C.m); this.list.splice(i, 1); } else this.put(C); } },
  clear() { for (const C of this.list) if (C.m.parent) C.m.parent.remove(C.m); this.list.length = 0; }
};

/* ======================= the towers standing in this world ======================= */
const SYT = {
  T: new Map(), acc: 0,
  mine() { return this.T.get('me') || null; },
  id(T) { return T.key === 'me' ? HNet.me() : T.key; },
  place() { return Game.mode === OpenWorld || Game.mode === Training; },
  hook(W) {
    if (!W || !W.grid || W.grid._sfy) return; W.grid._sfy = true; const n0 = W.grid.near;
    W.grid.near = function (x, z, r) { const out = n0.apply(this, arguments); for (const T of SYT.T.values()) if (T.boxes && Math.abs(x - T.p.x) < T.D.N[0][1] + 1 + (r || 2) && Math.abs(z - T.p.z) < T.D.N[0][1] + 1 + (r || 2)) for (const b of T.boxes) out.push(b); return out; };
  },
  add(key, p, small, o = {}) {
    this.kill(key); const D = small ? SYD.small : SYD.full, B = SYM.build(D, o.skin), T = { key, mine: key === 'me', p: p.clone(), D, root: B.root, own: B.own, t: o.age || 0, up: false, fall: 0, occ: { me: false, rp: [], npc: 0, n: 0 }, empty: 0, n: o.n || '', W: World.cur };
    T.root.position.copy(p); T.root.scale.set(1, 0.01, 1); R.scene.add(T.root); this.T.set(key, T); this.hook(World.cur); T.boxes = SYG.boxes(T); for (const b of T.boxes) World.cur.boxes.push(b); if (T.t < 0.5) { SYS.groan(p, 1.6); Sfx.noise({ type: 'lowpass', freq: 260, sweep: 500, gain: 0.5 * Sfx.distGain(p), dur: 1.1 }); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; FX.puff(p.clone().add(V3(Math.cos(a) * D.N[0][1] * 1.2, 0.3, Math.sin(a) * D.N[0][1] * 1.2)), '#b5aa98', 2.6, 1.3); } FX.ring(p, '#dfe6ee', D.N[0][1] * 2, 0.8); if (p.distanceTo(Player.pos) < 60) Player.kick -= 0.03; }
    return T;
  },
  unbox(T) { if (!T.boxes) return; const s = new Set(T.boxes), B = T.W && T.W.boxes; if (B) for (let i = B.length - 1; i >= 0; i--) if (s.has(B[i])) B.splice(i, 1); T.boxes = null; },
  /* it rusts, then comes down */
  drop(key, why) { const T = this.T.get(key); if (!T || T.fall) return; T.fall = 0.001; T.up = false; this.unbox(T); SYS.groan(T.p, 1.6); if (T.mine) { SYK.hang = SYK.zip = null; T.safe = 3; SYK.safe = 3; if (StandCtl.summoned && StandCtl.id === 'sfy' && !this._quiet) { this._quiet = true; try { StandCtl.desummon(true); } finally { this._quiet = false; } } if (why) UI.toast(why, '', 3600); } },
  kill(key) { const T = this.T.get(key); if (!T) return; this.unbox(T); if (T.root.parent) T.root.parent.remove(T.root); for (const m of T.own) m.dispose(); this.T.delete(key); },
  clear() { for (const k of [...this.T.keys()]) this.kill(k); },
  _rust: new THREE.Color('#7b4526'),
  anim(T, dt) {
    T.t += dt; const H = T.D.H;
    if (!T.fall) { const k = clamp(T.t / 1.15, 0, 1); T.root.scale.y = Math.max(0.01, k < 1 ? 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.04 : 1); if (T.t > 0.9) { if (!T.up) { T.up = true; SYS.clang(T.p, 1.4, 0.5); } } T.root.position.y = T.p.y + (T.shake > 0 ? Math.sin(T.t * 90) * 0.02 : 0); if (T.shake > 0) T.shake -= dt; return; }
    T.fall += dt; const r = clamp(T.fall / 0.9, 0, 1), f = clamp((T.fall - 0.8) / 1.5, 0, 1); for (const m of T.own) { m.color.copy(m._c).lerp(this._rust, r); m.roughness = lerp(0.5, 0.95, r); m.metalness = lerp(0.6, 0.1, r); }
    T.root.scale.set(1 + f * 0.25, Math.max(0.01, 1 - f * f), 1 + f * 0.25); T.root.rotation.z = Math.sin(f * 2) * 0.12; if (f > 0 && (T.dn = (T.dn || 0) - dt) <= 0) { T.dn = 0.1; const p = T.p.clone().add(V3(rand(-3, 3), rand(0.2, H * (1 - f * f) * 0.6), rand(-3, 3))); FX.puff(p, '#8a6a52', 3, 1.1); FX.particles(p, 5, FX.geo.chunk, FX.mat('#7b4526'), 4, 0.9); SYS.clang(p, 0.5, rand(0.4, 0.9)); } if (f >= 1) this.kill(T.key);
  },
  /* the first bit of steel along a line, over all towers */
  hit(o, d, max, fat) { let best = null; for (const T of this.T.values()) { const h0 = SYG.ray(T, o, d, best ? best.t : max, fat); if (h0 && (!best || h0.t < best.t)) best = h0; } return best; },
  at(p, m) { for (const T of this.T.values()) if (T.up && SYG.inside(T, p, m)) return T; return null; },
  /* ---- where it may go: null is fine, otherwise the reason ---- */
  small() { return Game.mode === Training; },
  OPEN: ['KALIHI WATERFRONT', 'AIRPORT INDUSTRIAL', 'KEEHI BEACH', 'KEEHI LAGOON'],
  /* the places people wake up: nobody's game accepts a tower there, whoever put it up */
  spawnish(x, z, sm) { const W = World.cur, r = sm ? 6.5 : 45; for (const s of [W.spawn, W.respawn]) if (s && Math.hypot(x - s.x, z - s.z) < r) return true; const S = W.safeZone; return !!(S && x > S.x0 - 32 && x < S.x1 + 32 && z > S.z0 - 32 && z < S.z1 + 32); },
  why(x, z, D) {
    const W = World.cur, sm = !!D.small, B = D.N[0][1]; if (!W || !this.place()) return 'It doesn\'t fit in here';
    if (this.spawnish(x, z, sm)) return 'Too close to where people wake up'; for (const T of this.T.values()) if (!T.fall && Math.abs(x - T.p.x) < B + T.D.N[0][1] + 1.5 && Math.abs(z - T.p.z) < B + T.D.N[0][1] + 1.5) return 'Another tower is in the way';
    const bd = W.bounds; if (bd && (x < bd.minX + B + 1 || x > bd.maxX - B - 1 || z < bd.minZ + B + 1 || z > bd.maxZ - B - 1)) return 'Too close to the edge';
    if (!sm) {
      if (typeof Sea !== 'undefined') for (const [a, b] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) if (Sea.surfaceAt(x + a * B, z + b * B) != null) return 'It would sink';
      for (const l of W.locs || []) if (!this.OPEN.includes(l.name) && x > l.x0 - B - 1.5 && x < l.x1 + B + 1.5 && z > l.z0 - B - 1.5 && z < l.z1 + B + 1.5) return 'Not next to ' + l.name.split(' · ')[0];
      if (typeof OAHU !== 'undefined') for (const r of OAHU.ROADS) { const q = OAHU.HW + B + 0.3; if (r.x != null ? Math.abs(x - r.x) < q && z > r.z0 - q && z < r.z1 + q : Math.abs(z - r.z) < q && x > r.x0 - q && x < r.x1 + q) return 'Not on the road'; }
      for (const d of W.doors || []) if (Math.hypot(d.x - x, d.z - z) < B + 3) return 'That would block a door';
    }
    const list = W.grid ? W.grid.near(x, z, B + 1.5) : W.boxes; for (const b of list) if (b.max.y > 0.55 && b.max.x > x - B - 0.25 && b.min.x < x + B + 0.25 && b.max.z > z - B - 0.25 && b.min.z < z + B + 0.25 && b.min.y < D.H && !(sm && b.min.y > D.H + 0.2)) return b.car ? 'A car is in the way' : 'Something is in the way'; return null;
  },
  /* the spot itself, or the closest good one around it */
  snap(x, z, D) { const w0 = this.why(x, z, D); if (!w0) return { x, z, why: null }; const m = D.small ? 4 : 11; for (let r = 1; r <= m; r += 1.25) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!this.why(X, Z, D)) return { x: X, z: Z, why: null }; } return { x, z, why: w0 }; },
  ground(x, z) { let y = Phys.base(x, z); const W = World.cur, l = W.grid ? W.grid.near(x, z, 1) : W.boxes; for (const b of l) if (b.max.y < 0.6 && b.max.y > y && x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z) y = b.max.y; return y; },
  /* ---- who is in there ---- */
  count(dt) {
    if ((this.acc -= dt) > 0) return; this.acc = 0.1; const R0 = HNet.remotes(), P = Player, here = !P.downed && !P.out && P.enabled !== null;
    for (const T of this.T.values()) {
      const O = T.occ; O.me = T.up && here && SYG.inside(T, P.pos); O.rp.length = 0; O.npc = 0; O.list = []; if (!T.up) { O.n = 0; continue; }
      for (const rp of R0.values()) if (!rp.dn && rp.st !== 2 && rp.pos && SYG.inside(T, rp.pos)) O.rp.push(rp);
      for (const e of Enemies.list) if (!e.dead && !e._erased && e.pos && Math.abs(e.pos.x - T.p.x) < 5 && Math.abs(e.pos.z - T.p.z) < 5 && SYG.inside(T, e.pos)) { O.npc++; O.list.push(e); if (e._sfB !== T) { e._sfB = T; e._sfK = 0; } }
      const id = this.id(T); O.far = 0; for (const rp of R0.values()) if (rp.X && ((Array.isArray(rp.X.sfi) && rp.X.sfi.includes(id)) || (rp.X.sfl && rp.X.sfl[0] === id))) O.far++; O.n = (O.me ? 1 : 0) + O.rp.length + O.npc + O.far;
    }
  },
  /* NPCs in my game live by the same rules */
  npcs(dt) {
    for (const e of Enemies.list) { const T = e._sfB; if (!T || e.dead) continue; if (!T.up || !this.T.has(T.key)) { e._sfB = null; continue; } if (SYG.inside(T, e.pos)) { e._sfK = Math.max(0, (e._sfK || 0) - dt); continue; } const O = T.occ, n = (O.me ? 1 : 0) + O.rp.length + O.npc - (O.list && O.list.includes(e) ? 1 : 0) + O.far; if (n > 0) { e._sfB = null; continue; } if (!e._sfK) SYCable.add(() => SYT.near(T, e.pos), () => e._sfB === T && !e.dead ? e.pos.clone().add(V3(0, 1.1, 0)) : null, 4, { r: 0.03, out: 0.15 }); e._sfK = (e._sfK || 0) + dt; T.hold = 0.5; e.stun = Math.max(e.stun || 0, 0.1); if (e._sfK > 1.5) { e._sfB = null; this.steelNPC(e, T); } }
  },
  near(T, p) { let b = null, bd = 1e9; for (const j of SYG.joints(T.D)) { const q = j.clone().add(T.p), d = q.distanceToSquared(p); if (d < bd) { bd = d; b = q; } } return b; },
  steelNPC(e, T) {
    const p = e.pos.clone(), y = e.yaw, mk = e.hum && e.hum._mk || null; HNet.emit({ k: 'sfyst', p: HNet.a(p), y: +y.toFixed(2), mk: mk || ['c', 0.37, 'guest'] }); SYStatue.spawn({ pos: p, yaw: y, hum: remakeNPC(mk) }); e._erased = true; Combat.damageEnemy(e, 99999, { byMe: !!T.mine, kind: 'stand', stun: 0, force: 0 }); if (!e.dead && !e.remote && e.die) { e.hp = 0; e.die({ byMe: !!T.mine, kind: 'stand' }); } e.deadT = Math.max(e.deadT || 0, 9); if (e.rag) e.rag.sleep = true; if (e.bar && e.bar.g) e.bar.g.visible = false; e.root.visible = false; if (T.mine) UI.toast('They tried to leave. Super Fly kept them.', 'gold', 2600);
  },
  frame(dt) {
    for (const T of [...this.T.values()]) this.anim(T, dt); if (!this.T.size) return; this.count(dt); this.npcs(dt); const T = this.mine(); if (!T || T.fall) return; if (T.hold > 0) T.hold -= dt;
    // nobody inside: it doesn't stand for long
    if (T.t > 3.5 && !T.occ.n && !(T.hold > 0) && !SYK.ride && !(SYP.bound === T && SYP.k > 0)) { T.empty += dt; if (T.empty > 1.5) this.drop('me', 'Nobody is inside. Super Fly rusted away.'); } else T.empty = 0;
  }
};

/* ======================= living in it: the rule, the ladder, being hauled ======================= */
const SYUI = {
  el: null,
  ui() {
    if (this.el) return this.el; document.head.append(h('style', {}, `
#sfEdge{position:fixed;inset:0;pointer-events:none;opacity:0;z-index:6}
#sfBar{position:fixed;left:50%;top:max(23%,188px);transform:translateX(-50%);pointer-events:none;display:none;flex-direction:column;align-items:center;gap:6px;z-index:8;font:900 13px Nunito,sans-serif;letter-spacing:.1em;color:#eef2f7;text-shadow:0 1px 3px #000;text-align:center}
#sfBar .b{width:220px;height:9px;border-radius:5px;background:#000a;border:1px solid #cfd6e066;overflow:hidden}#sfBar .b i{display:block;height:100%;width:0;background:linear-gradient(90deg,#6c7683,#e8eef5)}
#sfBar .s{font:800 12.5px Nunito,sans-serif;letter-spacing:.03em;opacity:.92}#sfBar.bad .t{color:#ff9a8a}#sfBar.good .t{color:#a9e6a0}
#sfHint{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);pointer-events:none;display:none;z-index:8;font:800 13px Nunito,sans-serif;color:#eef2f7;background:#14181ecc;border:1px solid #cfd6e055;border-radius:10px;padding:6px 14px;text-shadow:0 1px 2px #000;white-space:nowrap}#sfHint b{color:#d7e35a}`));
    const e = this.el = { edge: h('div', { id: 'sfEdge' }), bar: h('div', { id: 'sfBar' }), hint: h('div', { id: 'sfHint' }) }; e.t = h('div', { class: 't' }); e.i = h('i'); e.b = h('div', { class: 'b' }, e.i); e.s = h('div', { class: 's' }); e.bar.append(e.t, e.b, e.s); document.body.append(e.edge, e.bar, e.hint);
    e.edge.style.background = 'radial-gradient(ellipse at center,rgba(190,198,208,0) 46%,rgba(176,186,198,.62) 78%,rgba(120,130,144,.96) 100%),repeating-linear-gradient(90deg,rgba(255,255,255,0) 0 3px,rgba(255,255,255,.05) 3px 4px)'; return e;
  },
  edge(k) { if (!this.el && k <= 0) return; const e = this.ui(), s = clamp(k, 0, 1).toFixed(2); if (this._e !== s) { this._e = s; e.edge.style.opacity = s; } },
  bar(on, t, s, k, cls) { if (!this.el && !on) return; const e = this.ui(); const d = on ? 'flex' : 'none'; if (e.bar.style.display !== d) e.bar.style.display = d; if (!on) return; if (e.t.textContent !== t) e.t.textContent = t; if (e.s.textContent !== (s || '')) e.s.textContent = s || ''; e.b.style.display = k == null ? 'none' : 'block'; if (k != null) e.i.style.width = (clamp(k, 0, 1) * 100).toFixed(0) + '%'; if (e.bar.className !== (cls || '')) e.bar.className = cls || ''; },
  hint(html) { if (!this.el && !html) return; const e = this.ui(); if (this._h === html) return; this._h = html; e.hint.style.display = html ? 'block' : 'none'; if (html) e.hint.innerHTML = html; },
  hide() { if (!this.el) return; this.edge(0); this.bar(false); this.hint(''); }
};
const SYP = {
  bound: null, k: 0, lad: null, haul: null, last: null, tip: 0, huskT: 0, eat: 0,
  reset() { this.bound = null; this.k = 0; this.lad = null; this.haul = null; this.last = null; if (this.cab) this.cab.dead = true; this.cab = null; SYUI.hide(); },
  others(T) { const O = T.occ; return O.rp.length + O.npc + O.far; },
  /* run from inside Player.update, for everybody */
  pre(dt, fx, fz, control) {
    const P = Player, v = P.vel; if (!SYT.T.size || !SYT.place()) { this.lad = null; return; } if (typeof Pilot !== 'undefined' && Pilot.ctx === 1) return;
    const H = this.haul; if (H) { H.t += dt; const u = smooth(clamp((H.t - 0.22) / 0.85, 0, 1)), p = H.a.clone().lerp(H.b, u); p.y += Math.sin(u * Math.PI) * 1.4; P.pos.copy(p); v.set(0, 0, 0); if (H.t > 1.1) { this.haul = null; P.pos.copy(H.b); } return; }
    // being taken back slows you down
    if (this.bound && this.k > 0) { const q = 1 - 0.62 * this.k; v.x *= 1 - (1 - q) * Math.min(1, dt * 12); v.z *= 1 - (1 - q) * Math.min(1, dt * 12); const T = this.bound, d = V3(T.p.x - P.pos.x, 0, T.p.z - P.pos.z); if (d.lengthSq() > 0.1) v.addScaledVector(d.normalize(), dt * 7 * this.k); }
    // the ladder
    const T = SYT.at(P.pos, 0.3); if (T && control && !SYK.zip && !SYK.hang && !SYK.ride) {
      const lx = P.pos.x - T.p.x, lz = P.pos.z - (T.p.z + T.D.lz), y = P.pos.y - T.p.y, top = T.D.N[T.D.decks[T.D.decks.length - 1]][0], near = Math.abs(lx) < 0.62 && Math.abs(lz) < 0.62; if (!near || y > top + 0.05 && fz >= 0) { if (this.lad && y > top - 0.2) { const f = P.forward().setY(0).normalize(); v.set(f.x * 2.4, 2.4, f.z * 2.4); } this.lad = null; }
      else if (fz > 0 || (this.lad && fz !== 0)) { if (fz > 0 || y > 0.1) this.lad = T; }
      if (this.lad && fx !== 0 && fz === 0) this.lad = null; if (this.lad && Input.pressed('Space')) { this.lad = null; const f = P.forward(); v.x = f.x * 3.5; v.z = f.z * 3.5; v.y = 4; }
      if (this.lad) { const mine = T.mine, sp = mine ? 10 : 3.6; v.y = fz > 0 ? sp : fz < 0 ? -sp : 0; v.x = (T.p.x - P.pos.x) * 8; v.z = (T.p.z + T.D.lz + 0.02 - P.pos.z) * 8; P.onGround = false; if (fz < 0 && y < 0.15) this.lad = null; if (fz && (this.rung = (this.rung || 0) - dt * sp) <= 0) { this.rung = 0.75; Sfx.tone({ freq: rand(620, 760), to: 500, type: 'triangle', gain: 0.03, dur: 0.08 }); } }
      this.atLad = near;
    } else { this.lad = null; this.atLad = false; }
    const TM = SYT.mine(); if (TM && StandCtl.id === 'sfy' && StandCtl.summoned && (SYK.hang || SYG.inside(TM, P.pos, 1.7))) SYK.move(dt, fx, fz, control, TM);
  },
  frame(dt) {
    const P = Player, T0 = SYT.at(P.pos); if (!SYT.T.size) { if (this.bound || this.k || this.last) this.reset(); return; }
    const dead = P.downed || P.out || (Game.mode === OpenWorld && OpenWorld.downing), jump = this.last && this.last.distanceTo(P.pos) > 25; this.last = P.pos.clone();
    if (dead) { this.bound = null; this.k = 0; SYUI.edge(0); SYUI.bar(false); SYUI.hint(''); return; }
    if (this.bound && (!this.bound.up || !SYT.T.has(this.bound.key))) { this.bound = null; this.k = 0; if (!T0) UI.toast('The tower is gone. You\'re free.', 'gold', 2200); }
    if (jump && this.bound && !T0) { this.bound = null; this.k = 0; UI.toast('You slipped out faster than it could hold you.', 'gold', 2600); }
    if (T0 && !SYK.ride) { if (this.bound !== T0) { this.bound = T0; this.k = 0; if (!T0.mine && !T0.told) { T0.told = true; UI.toast(`This is ${T0.n ? T0.n + '\'s' : 'a'} Super Fly. The last one inside can't leave.`, 'gold', 4200); } } this.k = Math.max(0, this.k - dt * 0.9); }
    else if (this.bound && !T0) {
      const T = this.bound; if (this.others(T) > 0) { const who = T.occ.rp[0]; this.bound = null; this.k = 0; UI.toast(who ? `You're out. ${who.n} is stuck in there now.` : 'You\'re out. Somebody else is stuck in there now.', 'gold', 3200); SYS.clang(null, 0.7, 1.3); }
      else { if (!this.k) { SYS.groan(null, 1); SYS.clang(null, 0.5, 0.5); } this.k += dt / 2.5; T.hold = 0.5; if (!this.cab) { const me = T; this.cab = SYCable.add(() => SYT.near(me, P.pos), () => this.bound === me && this.k > 0 ? P.pos.clone().add(V3(0, 1.05, 0)) : null, 60, { r: 0.035, out: 0.18 }); } if (P.god || P.protT > 0) this.k = Math.min(this.k, 0.95); if (this.k >= 1) { this.absorb(T); return; } }
    }
    if (this.cab && (!this.bound || this.k <= 0)) { this.cab.dead = true; this.cab = null; }
    SYUI.edge(this.k > 0 ? 0.15 + this.k * 0.85 : 0);
    const B = this.bound; if (SYK.aim) { /* the placing screen has the words */ }
    else if (B && this.k > 0 && !T0) SYUI.bar(true, 'THE TOWER IS TAKING YOU BACK', 'You were the last one in. Get inside, or you turn to steel.', this.k, 'bad');
    else if (B && T0) { const o = this.others(T0); SYUI.bar(true, o ? 'YOU CAN WALK OUT' : 'YOU\'RE THE LAST ONE IN', o ? (T0.occ.rp[0] ? T0.occ.rp[0].n + ' is in here too. Leave first.' : 'Somebody else is in here. Leave first.') : T0.mine ? `It keeps one, even you. ${HUtil.key('Ability2')} hauls somebody in.` : 'If you step out you turn to steel. Somebody has to take your place.', this.k > 0.02 ? this.k : null, o ? 'good' : ''); }
    else SYUI.bar(false);
    SYUI.hint(this.atLad && !this.lad && T0 && !SYK.hang ? `<b>${HUtil.key('KeyW')}</b> climb the ladder` : this.lad ? `<b>${HUtil.key('KeyW')}</b> up · <b>${HUtil.key('KeyS')}</b> down · <b>${HUtil.key('KeyA')}</b>/<b>${HUtil.key('KeyD')}</b> step off` : SYK.hang ? `<b>${HUtil.key('KeyW')}</b> run along the beam · <b>${HUtil.key('Space')}</b> leap · <b>${HUtil.key('KeyC')}</b> let go` : '');
  },
  /* I stepped out and nobody took my place */
  absorb(T) {
    const P = Player, p = P.pos.clone(), y = P.yaw, rp = !T.mine && HNet.remotes().get(T.key); this.bound = null; this.k = 0; SYUI.hide(); if (rp && typeof Coop !== 'undefined') Coop.hitBy = { peer: rp.peer, n: rp.n, t: performance.now() };
    if (typeof CTNet !== 'undefined') CTNet.huskT = performance.now() + 8000; HNet.emit({ k: 'sfyst', p: HNet.a(p), y: +y.toFixed(2) }); UI.toast('You turned to steel. Super Fly always keeps one.', 'red', 4200); P.hp = 0; StandCtl.desummon(true); if (P.mode && P.mode.onPlayerDown) P.mode.onPlayerDown();
    if (typeof DeathCam !== 'undefined' && DeathCam.on && DeathCam.on.hum) DeathCam.on.hum.root.visible = false; SYStatue.spawn({ pos: p, yaw: y + Math.PI, hum: makePlayerAvatar(Save.data.ap || DEFAULT_AP, {}) });
  }
};

/* ======================= what hits the steel comes back ======================= */
const SYR = {
  q: [], cd: 0, fist: null,
  /* my shot hit it at p. from: where I shot from */
  shot(hit, from, dmg) {
    const p = hit.p, T = hit.T; FX.impact(p, p.clone().sub(from).normalize()); SYS.clang(p, 0.8, rand(1.1, 1.5)); FX.tracer(from, p);
    if (T.mine) { // you live here. You know every angle
      let best = null, bd = 1e9; const f = Player.forward(); for (const x of G3.all()) { const c = G3.chest(x), d = c.distanceTo(p); if (d > 60 || d < 0.4) continue; const a = c.clone().sub(R.camera.position).normalize().dot(f), s = d - a * 30; if (s < bd && !PSweep.world(p.clone().addScaledVector(c.clone().sub(p).normalize(), 0.3), c.clone().sub(p).normalize(), d - 0.7)) { bd = s; best = x; } }
      if (best) this.q.push({ t: 0.09, p, x: best, dmg: dmg * 0.9 }); return;
    }
    this.q.push({ t: 0.35, p, from: from.clone(), dmg: Math.min(45, dmg * 0.85), T }); HNet.emit({ k: 'sfyr', a: HNet.a(p), b: HNet.a(from) });
  },
  /* my fist hit it */
  punch(hit, dmg) { if (this.cd > 0) return; this.cd = 0.42; const p = hit.p, T = hit.T, a = p.clone(), to = R.camera.position.clone().add(V3(0, -0.12, 0)); SYS.clang(p, 1, 0.8); FX.particles(p, 8, FX.geo.spark, FX.mat('#dfe6ee', true), 3, 0.3); if (T.mine) return; this.q.push({ t: 0.16, fist: 1, p: a, to, dmg, T }); this.knuckle(a, to); HNet.emit({ k: 'sfyr', a: HNet.a(a), b: HNet.a(to), f: 1 }); },
  /* a steel fist grows out of the beam */
  knuckle(a, to) {
    if (!this.fist) { const K = SYM.kit(); K.rbox('steel', 0.17, 0.15, 0.17, 0.045, 0, 0, 0); for (let i = 0; i < 4; i++) K.rbox('steel', 0.04, 0.052, 0.09, 0.018, -0.063 + i * 0.042, 0.035, 0.09); K.rbox('steel', 0.1, 0.045, 0.05, 0.018, -0.03, -0.055, 0.09); K.cyl('steel', 0.058, 0.075, 0.9, 0, 0, -0.5, Math.PI / 2); this.fist = mergeGeos(K.L.steel); }
    const m = new THREE.Mesh(this.fist, SYM.mat('steel')), d = to.clone().sub(a), l = Math.max(0.2, d.length() - 0.3); d.normalize(); m.castShadow = true; m.lookAt(d); m.position.copy(a); FX.add(m, 0.55, e => { const u = e.t < 0.16 ? smooth(e.t / 0.16) : 1 - smooth(clamp((e.t - 0.26) / 0.29, 0, 1)); m.position.copy(a).addScaledVector(d, l * u - 0.35 * (1 - u)); m.scale.setScalar(Math.max(0.01, 0.5 + u * 0.7)); });
  },
  update(dt) {
    if (this.cd > 0) this.cd -= dt;
    for (const S of this.q.slice()) {
      if ((S.t -= dt) > 0) continue; this.q.splice(this.q.indexOf(S), 1);
      if (S.x) { if (S.x.dead) continue; const c = G3.chest(S.x); FX.tracer(S.p, c, '#e8f0ff'); SYS.clang(S.p, 0.3, 2); G3.hurt(S.x, S.dmg, { dir: c.clone().sub(S.p).normalize(), kind: 'bullet', force: 2 }); continue; }
      if (S.npc) { if (S.npc.dead) continue; FX.tracer(S.p, S.npc.chestPos(), '#e8f0ff'); Combat.damageEnemy(S.npc, S.dmg, { dir: S.npc.chestPos().sub(S.p).normalize(), byMe: !!S.T.mine, kind: 'bullet' }); continue; }
      const P = Player, eye = R.camera.position; if (P.downed || P.out || !P.enabled) continue; const own = !S.T.mine && HNet.remotes().get(S.T.key), mark = () => { if (own && typeof Coop !== 'undefined') Coop.hitBy = { peer: own.peer, n: own.n, t: performance.now() }; };
      if (S.fist) { if (eye.distanceTo(S.to) < 0.9) { mark(); P.damage(S.dmg, S.p); const d = P.pos.clone().sub(S.p).setY(0).normalize(); P.vel.addScaledVector(d, 7); P.vel.y = Math.max(P.vel.y, 2); P.kick += 0.08; Sfx.punch(P.pos); if (!this._t1) { this._t1 = 1; UI.toast('Whatever hits Super Fly comes back at you.', '', 3000); } } continue; }
      FX.tracer(S.p, S.from, '#e8f0ff'); if (eye.distanceTo(S.from) < 0.75 || P.pos.clone().add(V3(0, 1.2, 0)).distanceTo(S.from) < 0.75) { mark(); P.damage(S.dmg, S.p); if (!this._t2) { this._t2 = 1; UI.toast('Your shot came back. Move after you hit the steel, or miss it.', '', 3400); } } else Sfx.ric && Sfx.ric(P.pos);
    }
    // a Stand punching the steel
    if (SYT.T.size && this.cd <= 0 && StandCtl.summoned && !['sfy', 'ct', 'as'].includes(StandCtl.id) && (Input.mouse.l || this.flurry()) && SK.ctl() && !(typeof Pilot !== 'undefined' && Pilot.on)) { const o = R.camera.position.clone(), f = Player.forward(), hh = SYT.hit(o, f, 2.5); if (hh && !G3.cone(3.2, 0.5).length) this.punch(hh, 13); }
  },
  /* a barrage counts as hitting it too */
  flurry() { const K = KITS[StandCtl.id]; return !!(K && { sp: K.bar, tw: K.bar, bm: K.barr, mk: K.barr, sc: K.rush, ks: K.rush, sf: K.rush }[StandCtl.id]); },
  clear() { this.q.length = 0; }
};

/* ======================= nuts and bolts ======================= */
const SYB = {
  list: [],
  mat() { return SYM.nutMat || (SYM.nutMat = new THREE.MeshStandardMaterial({ color: '#cdd4de', metalness: 0.85, roughness: 0.28 })); },
  /* mine: does it hurt? */
  fire(o, to, mine, dmg = 7) {
    const d = to.clone().sub(o); if (d.lengthSq() < 0.01) return; d.normalize(); const m = new THREE.Group(), q = new THREE.Mesh(SYM.nut()[Math.random() < 0.5 ? 0 : 1], this.mat()), tl = new THREE.Mesh(this.tg || (this.tg = new THREE.CylinderGeometry(0.004, 0.035, 1, 6, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -0.5)), FX.mat('#ffe2a0', true)); q.rotation.set(rand(0, 6), rand(0, 6), 0); q.scale.setScalar(1.3); m.add(q, tl); m.position.copy(o); m.lookAt(o.clone().add(d)); tl.scale.z = 0.1; R.scene.add(m); this.list.push({ m, q, tl, p: o.clone(), v: d.multiplyScalar(74), t: 0, mine, dmg, n: 0, s: rand(14, 30) }); while (this.list.length > 110) this.kill(0);
    FX.particles(o, 2, FX.geo.spark, FX.mat('#ffe9b0', true), 2, 0.16); SYS.shot(o);
  },
  kill(i) { const B = this.list[i]; if (B.m.parent) B.m.parent.remove(B.m); this.list.splice(i, 1); },
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const B = this.list[i]; B.t += dt; if (B.lay) { if (B.t > B.lay) { const k = 1 - (B.t - B.lay) / 0.4; if (k <= 0) this.kill(i); else B.q.scale.setScalar(1.3 * k); } B.tl.visible = false; continue; }
      const L = B.v.length() * dt; if (L < 1e-4) { B.lay = B.t + 2; continue; } const d = B.v.clone().normalize(), w = PSweep.world(B.p, d, L), b = B.n < 2 ? PSweep.body(B.p, d, w ? w.t : L, 0.14) : null;
      if (b && !(b.x.dead)) { FX.particles(b.p, 4, FX.geo.spark, FX.mat('#ffe9b0', true), 3, 0.22); SYS.clang(b.p, 0.25, 2.2); if (B.mine) G3.hurt(b.x, B.dmg * (B.n ? 0.6 : 1), { dir: d, force: 1.6, kind: 'bolt', stun: 0.06 }); this.kill(i); continue; }
      if (w && !(B.t < 0.06 && w.b.sfy)) { B.p.copy(w.p).addScaledVector(w.n, 0.03); const q = B.v.dot(w.n); B.v.addScaledVector(w.n, -2 * q).multiplyScalar(B.n ? 0.35 : 0.55); B.n++; B.g = 1; FX.particles(B.p, 3, FX.geo.spark, FX.mat('#ffe9b0', true), 3, 0.2); if (B.n < 3) SYS.clang(B.p, 0.3, rand(1.6, 2.4)); if (B.n > 4 || B.v.length() < 2) B.lay = B.t + 2.2; }
      else B.p.addScaledVector(B.v, dt); if (B.g || B.t > 0.9) B.v.y -= 16 * dt; const fy = floorUnder(B.p); if (B.p.y < fy) { B.p.y = fy; if (Math.abs(B.v.y) < 2.5) B.lay = B.t + 2; B.v.y = Math.abs(B.v.y) * 0.35; B.v.x *= 0.5; B.v.z *= 0.5; B.n++; } B.m.position.copy(B.p); B.q.rotation.x += B.s * dt; B.q.rotation.y += B.s * 0.7 * dt; { const sp = B.v.length(); B.tl.visible = sp > 12; if (B.tl.visible) { B.m.lookAt(B.p.clone().add(B.v)); B.tl.scale.z = Math.min(2.4, B.t * sp); } } if (B.t > 4) this.kill(i);
    }
  },
  clear() { while (this.list.length) this.kill(0); }
};

/* ======================= the owner ======================= */
const SY_CD = { sq: 13, s1: 0.7, s2: 12, s3: 7, s4: 25 };
const SYK = {
  keys: [['M1', 'Nuts and bolts'], ['Q', 'Rivets'], ['1', 'Cable'], ['2', 'Haul'], ['3', 'Scratch'], ['4', 'Cook'], ['R', 'Put away']],
  aim: null, ride: null, zip: null, hang: null, gun: 0, storm: null, out: [], outT: 0, cook: 0, safe: 0, point: 0, RANGE: 70,
  reset() { Fist5.reset(); this.drop(); this.ride = this.zip = this.hang = this.storm = null; this.cook = 0; },
  drop() { if (this.aim) { if (this.aim.G.g.parent) this.aim.G.g.parent.remove(this.aim.G.g); this.aim.G.line.geometry.dispose(); this.aim = null; } },
  near() { const T = SYT.mine(); return !!T && T.up && Player.pos.distanceTo(V3(T.p.x, Player.pos.y, T.p.z)) < this.RANGE; },
  rows(cd) {
    const T = SYT.mine(); if (!T || T.fall) return [['M1', 'Raise it here', 0, 1], ['R', 'Never mind', 0, 1]]; if (!this.near()) return [['M1', 'Your own fists', 0, 1], ['R', 'Take it down', 0, 1]];
    return [['M1', 'Nuts and bolts', 0, 1], ['Q', 'Rivet storm', cd.sq, SY_CD.sq], ['1', 'Cable to a beam', cd.s1, SY_CD.s1], ['2', 'Haul someone in', cd.s2, SY_CD.s2], ['3', 'Scratch the steel', cd.s3, SY_CD.s3], ['4', 'Home cooking', cd.s4, SY_CD.s4]];
  },
  iframes() { return !!(this.ride || this.zip); },
  casing() { }, always(dt) { if (this.safe > 0) this.safe -= dt; },
  /* ---- putting it up ---- */
  start() {
    if (!SYT.place()) { UI.toast('A 38 metre tower doesn\'t fit in here.', '', 2600); Sfx.deny(); return false; } const D = SYT.small() ? SYD.small : SYD.full, G = SYM.ghost(D); R.scene.add(G.g); this.aim = { G, D, t: 0, s: null }; return true;
  },
  aiming(dt) {
    const A = this.aim, P = Player; A.t -= dt; if (A.t <= 0 || !A.s) {
      A.t = 0.1; const eye = R.camera.position.clone(), f = P.forward(), far = A.D.small ? 16 : 48; let p = null; const w = PSweep.world(eye, f, far); if (w && w.n.y > 0.5) p = w.p; else if (f.y < -0.02) { const t = (eye.y - 0.1) / -f.y; if (t < far && (!w || t < w.t + 0.5)) p = eye.clone().addScaledVector(f, t); } if (!p) { const l = w ? Math.max(1, w.t - 1) : A.D.small ? 9 : 26, q = V3(f.x, 0, f.z).normalize(); p = P.pos.clone().addScaledVector(q, Math.min(l, A.D.small ? 9 : 26)); } A.s = SYT.snap(p.x, p.z, A.D); A.y = SYT.ground(A.s.x, A.s.z);
    }
    const g = A.G.g, S = A.s, to = V3(S.x, A.y, S.z); if (!A.in) { A.in = 1; g.position.copy(to); } else g.position.lerp(to, 1 - Math.exp(-16 * dt)); const c = S.why ? '#ff3b2a' : '#19e04f'; A.G.line.material.color.set(c); A.G.pad.material.color.set(c); A.G.skin.material.color.set(c); SYUI.bar(true, S.why ? S.why.toUpperCase() : 'RAISE SUPER FLY HERE?', S.why ? 'Aim somewhere open, away from spawns, buildings and roads.' : `${HUtil.key('Mouse0')} to raise it. You get pulled inside, and the last one in can't leave.`, null, S.why ? 'bad' : 'good');
    if (SK.ctl() && Input.mouse.lDown) { Input.mouse.lDown = false; if (S.why) { Sfx.deny(); return; } const y = A.y, D = A.D, why = SYT.why(S.x, S.z, D); if (why) { A.t = 0; Sfx.deny(); return; } this.drop(); this.raise(V3(S.x, y, S.z), D); }
  },
  raise(p, D) {
    const T = SYT.add('me', p, !!D.small, { skin: StandCtl.skin }); T.hold = 3; SYUI.bar(false); StandCtl.noise(); const i = D.decks[0], y = D.N[i][0]; FX.text(p.clone().add(V3(0, Math.min(9, D.H * 0.8), 0)), 'SUPER FLY!', '#e3e8ee', D.small ? 0.5 : 1.6, 1.6);
    // a cable comes down and pulls you into the living room
    const a = Player.pos.clone(), b = V3(p.x + (D.small ? -0.2 : -1.3), p.y + y + 0.02, p.z + (D.small ? 1.1 : 1.7)); this.ride = { t: 0, a, b, T }; SYCable.add(() => this.ride ? b.clone().add(V3(0, 2.2, 0)) : null, () => this.ride ? Player.pos.clone().add(V3(0, 1.35, 0)) : null, 2, { r: 0.03, out: 0.2 }); SYS.zip();
  },
  /* ---- commands ---- */
  aimAt(range = 110) { const a = PSweep.aim(range); if (a.wall && a.wall.b && a.wall.b.sfy && a.wall.b.sfy.mine) { const o = a.p.clone().addScaledVector(Player.forward(), 0.3), w = PSweep.world(o, Player.forward(), range), b = PSweep.body(o, Player.forward(), w ? w.t : range, 0.05); return b ? { p: b.p, x: b.x } : { p: w ? w.p : o.addScaledVector(Player.forward(), range), x: null }; } return a; },
  /* a joint that can see the target, picked from a few */
  muzzle(T, to) { const J = SYG.joints(T.D); let best = null, bs = -1e9; for (let i = 0; i < 7; i++) { const j = pick(J).clone().add(T.p), d = to.clone().sub(j), l = d.length(); if (l < 0.6) continue; d.divideScalar(l); const w = PSweep.world(j.clone().addScaledVector(d, 0.3), d, l - 0.5), s = (w ? -100 : 0) - l * 0.25 + Math.random() * 8; if (s > bs) { bs = s; best = j; } } return best || pick(J).clone().add(T.p); },
  bolt(T, to, dmg) { const o = this.muzzle(T, to); SYB.fire(o, to, true, dmg); this.out.push([...HNet.a(o), ...HNet.a(to)]); },
  flush(dt) { if ((this.outT -= dt) > 0 || !this.out.length) return; this.outT = 0.2; HNet.emit({ k: 'sfyb', b: this.out.splice(0, 9) }); },
  battle(dt) {
    const T = SYT.mine(), cd = StandCtl.cd, P = Player; if (this.aim || !T || !T.up || this.ride) return; if (!this.near()) return;
    if (Input.mouse.l) { this.point = 0.35; if ((this.gun -= dt) <= 0) { this.gun = 0.115; const a = this.aimAt(), s = 0.012 * a.p.distanceTo(T.p); this.bolt(T, a.p.clone().add(V3(rand(-s, s), rand(-s, s), rand(-s, s)).multiplyScalar(0.5)), 7); T.shake = 0.05; } } else this.gun = Math.max(0, this.gun - dt);
    if (Input.pressed('KeyQ') && !(cd.sq > 0)) { cd.sq = SY_CD.sq; const a = this.aimAt(); this.storm = { t: 0, n: 0, p: a.p.clone(), x: a.x }; T.shake = 1.4; this.point = 1.2; SYS.groan(T.p, 1.4); UI.toast('RIVET STORM', 'gold', 1100); }
    if (Input.pressed('Ability1') && !(cd.s1 > 0)) this.cable(T); if (Input.pressed('Ability2') && !(cd.s2 > 0)) this.haul(T); if (Input.pressed('Ability3') && !(cd.s3 > 0)) this.scratch(T);
    if (Input.pressed('Ability4') && !(cd.s4 > 0)) { if (!SYG.inside(T, P.pos)) { UI.toast('The kitchen is inside the tower.', '', 1600); Sfx.deny(); } else if (P.hp >= P.maxHp) { UI.toast('You\'re not hungry.', '', 1400); Sfx.deny(); } else { cd.s4 = SY_CD.s4; this.cook = 3; UI.toast(pick(['Grilled fish and home-grown tomatoes.', 'Eggplant stir fry, straight off the frying pan.', 'Cucumber, dried fish, rain water. Delicious.']), 'gold', 2600); } }
  },
  cable(T) {
    const P = Player, o = R.camera.position.clone(), f = P.forward(); let hh = SYG.ray(T, o, f, 75, 3.2); if (hh && hh.t < 0.5) hh = SYG.ray(T, o.clone().addScaledVector(f, 0.7), f, 75, 3.2);
    if (!hh) { let bd = 0.965; for (const j of SYG.joints(T.D)) { const p = j.clone().add(T.p), d = p.clone().sub(o), l = d.length(), a = d.divideScalar(l).dot(f); if (l < 75 && l > 1.5 && a > bd) { bd = a; hh = { p, joint: j }; } } } if (!hh) { UI.toast('Aim at a beam or a floor.', '', 1200); Sfx.deny(); return; }
    StandCtl.cd.s1 = SY_CD.s1; const D = T.D; let to = null, beam = null, u = 0;
    if (hh.deck) { const [x0, x1, y, z0, z1] = hh.deck; to = V3(clamp(hh.p.x, T.p.x + x0 + 0.32, T.p.x + x1 - 0.32), T.p.y + y + 0.02, clamp(hh.p.z, T.p.z + z0 + 0.32, T.p.z + z1 - 0.32)); if (x1 - x0 < 0.7) to.x = T.p.x + (x0 + x1) / 2; if (z1 - z0 < 0.7) to.z = T.p.z + (z0 + z1) / 2; }
    else { beam = hh.beam || SYG.beams(D).find(b => b.k === 'ring' && b.a.distanceTo(hh.joint) < 0.05) || SYG.beams(D)[0]; const q = hh.p.clone().sub(T.p), ab = beam.b.clone().sub(beam.a); u = clamp(q.sub(beam.a).dot(ab) / ab.lengthSq(), 0, 1); to = beam.a.clone().addScaledVector(ab, u).add(T.p).add(V3(0, beam.r + 0.02, 0)); }
    const a = P.pos.clone(), L = a.distanceTo(to); this.hang = null; this.zip = { t: 0, dur: clamp(L / 34, 0.16, 0.9), a, b: to, beam, u }; P.onGround = false; const g = hh.p.clone(); SYCable.add(() => this.zip ? this.hand() : null, () => g, 1.5, { r: 0.016, out: 0.07 }); SYS.zip(); SYS.clang(g, 0.5, 1.2);
  },
  hand() { const C = R.camera, q = V3(0.22, -0.24, -0.5).applyQuaternion(C.quaternion); return C.position.clone().add(q); },
  haul(T) {
    const o = R.camera.position, f = Player.forward(); let x = null, bd = 0.93; const r = G3.ray(60, 0.9); if (r.x) x = r.x; else for (const e of G3.all()) { const c = G3.chest(e), d = c.clone().sub(o), l = d.length(), a = d.divideScalar(l).dot(f); if (l < 60 && a > bd && !PSweep.world(o.clone(), d, l - 0.8)) { bd = a; x = e; } }
    if (!x) { UI.toast('Aim at somebody to haul in.', '', 1300); Sfx.deny(); return; } if (x.pos.distanceTo(T.p) > 55) { UI.toast('Too far from the tower for the hook.', '', 1500); Sfx.deny(); return; } if (SYG.inside(T, x.pos, 0)) { UI.toast('They\'re already in here.', '', 1300); Sfx.deny(); return; }
    StandCtl.cd.s2 = SY_CD.s2; this.point = 0.8; const D = T.D, pl = V3(T.p.x, T.p.y + D.N[1][0] - 0.25, T.p.z), b = V3(T.p.x + rand(-0.5, 0.5) * D.N[0][1], T.p.y + 0.02, T.p.z + rand(0.15, 0.5) * D.N[0][1]), c = () => x.dead ? null : G3.chest(x); SYCable.add(() => pl, c, 1.15, { r: 0.03, out: 0.2 }); SYS.zip(); SYS.clang(pl, 0.8, 0.9);
    if (G3.isP(x)) { HNet.emit({ k: 'sfyh', to: x.peer, b: HNet.a(b) }); T.hold = 2.5; return; } HNet.emit({ k: 'sfyh', to: null, b: HNet.a(G3.chest(x)) }); this.hauling = { x, t: 0, a: x.pos.clone(), b }; T.hold = 2.5;
  },
  scratch(T) {
    StandCtl.cd.s3 = SY_CD.s3; this.point = 0.7; const a = this.aimAt(), J = SYG.joints(T.D), last = this.muzzle(T, a.p), pts = [SYT.near(T, Player.pos.clone().addScaledVector(Player.forward(), 3).add(V3(0, 2, 0)))]; for (let i = 0; i < 4; i++) pts.push(pick(J).clone().add(T.p)); pts.push(last, a.p.clone()); HNet.emit({ k: 'sfys', p: pts.map(p => HNet.a(p)) });
    this.zig(pts, () => { const p = a.x && !a.x.dead ? G3.chest(a.x) : a.p; if (p.distanceTo(a.p) < 4) a.p.copy(p); for (const x of G3.near(a.p.clone().add(V3(0, -1, 0)), 2.6)) G3.hurt(x, 30, { dir: x.pos.clone().sub(a.p).setY(0).normalize(), stun: 0.7, force: 5, kind: 'energy' }); });
  },
  /* a spark of energy bouncing from joint to joint */
  zig(pts, done) {
    const n = pts.length - 1, m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), FX.mat('#fff3b0', true)), LG = new THREE.CylinderGeometry(1, 1, 1, 6); LG.translate(0, 0.5, 0); let i = 0; SYS.clang(pts[0], 0.6, 1.8);
    const seg = k => { const a = pts[k], b = pts[k + 1], d = b.clone().sub(a), l = d.length(); if (l < 0.05) return; const q = new THREE.Mesh(LG, new THREE.MeshBasicMaterial({ color: '#ffe680', transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); q.position.copy(a); q.quaternion.setFromUnitVectors(V3(0, 1, 0), d.divideScalar(l)); const e = FX.add(q, 0.5, e => { const u = 1 - e.t / 0.5; q.scale.set(0.085 * u, l, 0.085 * u); q.material.opacity = 0.9 * u; }); q.scale.set(0.085, l, 0.085); e.own = true; };
    m.position.copy(pts[0]); FX.add(m, n * 0.075 + 0.02, e => { const k = Math.min(n, Math.floor(e.t / 0.075)); while (i < k) { seg(i); i++; SYS.clang(pts[i], 0.5, 1.1 + i * 0.18); FX.particles(pts[i], 5, FX.geo.spark, FX.mat('#ffe680', true), 4, 0.25); if (i === n) { FX.ring(pts[n], '#ffe680', 2.6, 0.45); FX.particles(pts[n], 18, FX.geo.spark, FX.mat('#ffe680', true), 7, 0.4); Sfx.noise({ type: 'bandpass', freq: 1400, sweep: -900, q: 1, gain: 0.4 * Sfx.distGain(pts[n]), dur: 0.25 }); if (done) done(); } } const u = e.t / 0.075 - k; if (k < n) m.position.lerpVectors(pts[k], pts[k + 1], clamp(u, 0, 1)); });
  },
  /* ---- getting around on the steel (from Player.update) ---- */
  move(dt, fx, fz, control, T) {
    const P = Player, v = P.vel, Hg = this.hang; if (this.ride || this.zip) return;
    if (Hg) {
      const b = Hg.beam, ab = b.b.clone().sub(b.a), L = ab.length(), dir = ab.clone().divideScalar(L), f = P.forward(), r = V3(Math.cos(P.yaw), 0, -Math.sin(P.yaw)), w = f.multiplyScalar(fz).addScaledVector(r, fx); v.set(0, 0, 0); P.onGround = false;
      if (control && Input.pressed('Space')) { this.hang = null; const l = P.forward(); v.copy(l).multiplyScalar(11.5); v.y = Math.max(v.y, 0) + 5; this.jumpT = 0.2; Sfx.whoosh(); SYS.clang(P.pos, 0.3, 1.5); return; } if (control && Input.pressed('KeyC')) { this.hang = null; return; }
      if (w.lengthSq() > 0.01) { const a = w.dot(dir); Hg.u += clamp(a * 1.5, -1, 1) * 9 * dt / L; if ((this.rung = (this.rung || 0) - dt) <= 0 && Math.abs(a) > 0.15) { this.rung = 0.16; Sfx.tone({ freq: rand(560, 720), to: 480, type: 'triangle', gain: 0.025, dur: 0.07 }); }
        if (Hg.u < 0 || Hg.u > 1) { const j = Hg.u < 0 ? b.a : b.b; Hg.u = clamp(Hg.u, 0, 1); let best = null, bs = 0.35; w.normalize(); for (const q of SYG.beams(T.D)) { if (q === b) continue; for (const [s, e, k] of [[q.a, q.b, 0], [q.b, q.a, 1]]) if (s.distanceToSquared(j) < 0.01) { const c = e.clone().sub(s).normalize().dot(w); if (c > bs) { bs = c; best = { beam: q, u: k }; } } } if (best) { Hg.beam = best.beam; Hg.u = best.u; } } }
      const q = Hg.beam, p = q.a.clone().lerp(q.b, Hg.u).add(T.p); p.y += q.r + 0.02; P.pos.lerp(p, 1 - Math.exp(-26 * dt)); return;
    }
    if (this.jumpT > 0) this.jumpT -= dt; if (P.onGround) { const q = Math.hypot(v.x, v.z); if (control && q > 0.5) { const s = P.sprint ? 10.2 : 7.2, k = Math.min(1.6, s / Math.max(q, 0.1)); v.x = damp(v.x, v.x * k, 9, dt); v.z = damp(v.z, v.z * k, 9, dt); } if (v.y > 5.2 && v.y < 5.7) v.y = 8; }
    else if (v.y > 5.2 && v.y < 5.7 && P.jumped !== this._j) { this._j = P.jumped; v.y = 8; } // a springier jump, off your own floors
    else if (control && Input.pressed('Space') && !(this.jumpT > 0)) { const g = this.grab(T, P.pos.clone().add(V3(0, 0.9, 0)), 1.5); if (g) { this.hang = g; SYS.clang(P.pos, 0.35, 1.3); } }
  },
  grab(T, p, r) { const q = p.clone().sub(T.p); let best = null, bd = r * r; for (const b of SYG.beams(T.D)) { const ab = b.b.clone().sub(b.a), u = clamp(q.clone().sub(b.a).dot(ab) / ab.lengthSq(), 0, 1), d = b.a.clone().addScaledVector(ab, u).distanceToSquared(q); if (d < bd) { bd = d; best = { beam: b, u }; } } return best; },
  tick(dt) {
    const T = SYT.mine(), P = Player; this.point = Math.max(0, this.point - dt); if (this.aim) { this.aiming(dt); return; } if (!T) { return; } this.flush(dt);
    const M = this.ride || this.zip; if (M) { M.t += dt; const d = this.ride ? 1.25 : M.dur, t0 = this.ride ? 0.3 : 0, u = clamp((M.t - t0) / (d - t0), 0, 1), e = this.ride ? smooth(u) : u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; P.pos.lerpVectors(M.a, M.b, e); if (this.ride) P.pos.y += Math.sin(u * Math.PI) * 2.2; P.vel.set(0, 0, 0); P.onGround = false; this.safe = 1.2; if (u >= 1) { P.pos.copy(M.b); if (this.zip && M.beam) this.hang = { beam: M.beam, u: M.u }; else SYS.clang(P.pos, 0.4, 0.8); const was = this.ride; this.ride = this.zip = null; if (was && !this._told) { this._told = true; UI.toast('Home. Click shoots nuts and bolts from the tower, and 1 takes you to any beam. You can\'t leave until somebody else is in here: 2 hauls them in.', 'gold', 8000); } } }
    if (this.hang && !T.up) this.hang = null; if (this.hang && !SYG.inside(T, P.pos, T.D.arm)) this.hang = null;
    const H = this.hauling; if (H) { H.t += dt; const x = H.x; if (x.dead) this.hauling = null; else if (H.t > 0.2) { const u = smooth(clamp((H.t - 0.2) / 0.85, 0, 1)); x.pos.lerpVectors(H.a, H.b, u); x.pos.y += Math.sin(u * Math.PI) * 1.2; if (x.vel) x.vel.set(0, 0, 0); x.stun = Math.max(x.stun || 0, 0.25); if (u >= 1) { x.stun = 2.4; this.hauling = null; Sfx.punch(x.pos); FX.puff(x.pos.clone().add(V3(0, 0.2, 0)), '#b5aa98', 1.2, 0.6); UI.toast('They\'re in. You can walk out now.', 'gold', 2600); } } }
    const S = this.storm; if (S) { S.t += dt; const N = 28; while (S.n < N && S.t > 0.3 + S.n * 0.042) { S.n++; const c = S.x && !S.x.dead ? G3.chest(S.x) : S.p, a = rand(0, 6.28), r = Math.sqrt(Math.random()) * 2.1; this.bolt(T, c.clone().add(V3(Math.cos(a) * r, rand(-0.5, 0.4), Math.sin(a) * r)), 8); } if (S.n >= N) this.storm = null; }
    if (this.cook > 0) { const a = Math.min(dt, this.cook); this.cook -= dt; P.hp = Math.min(P.maxHp, P.hp + 15 * a); if ((this.siz = (this.siz || 0) - dt) <= 0) { this.siz = 0.14; Sfx.noise({ type: 'highpass', freq: 5200, gain: 0.05, dur: 0.13 }); } }
  },
  place() { const m = StandCtl.model; if (m) m.root.visible = false; },
  pose() { },
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm) return; const T = SYT.mine(), far = T && !T.fall && !this.near() && !this.aim; if (far) { Fist5.update(dt, SK.ctl()); return; } const P = Player, t = S.t, i0 = clamp(t * 4, 0, 1), sw = P.sway, hold = this.zip || this.ride || this.hang, k = this._k = damp(this._k || 0, this.point > 0 ? 1 : 0, 14, dt), z = this._z = damp(this._z || 0, this.zip || this.ride ? 1 : hold ? 0.4 : 0, 14, dt);
    for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) if (a) { const c = s > 0 ? k : 0; armSet(a, sw.x - s * 0.02 * z - 0.05 * c, -sw.y + Math.sin(t * 2.1 + s) * 0.008 - (1 - i0) * 0.4 + 0.16 * z + 0.07 * c + (this.hang ? 0.02 : 0), -0.05 * z - 0.16 * c - (c && Input.mouse.l ? Math.abs(Math.sin(t * 27)) * 0.012 : 0), 0.35 * z + 0.12 * c, s * 0.05 * z, 0); }
  }
};
Object.assign(KITS, { sfy: SYK });

/* ======================= other players ======================= */
const SYNet = {
  draw() {
    const R0 = HNet.remotes(); for (const k of [...SYT.T.keys()]) if (k !== 'me' && !R0.has(k)) SYT.drop(k); if (!HNet.live()) return;
    for (const [peer, rp] of R0) {
      if (rp.stand && rp.stand.kind === 'sfy') rp.stand.root.visible = false; const a = rp.X && rp.X.sfy, T = SYT.T.get(peer), ok = Array.isArray(a) && a.length >= 4 && a.every(Number.isFinite) && Math.abs(a[0]) < 2000 && Math.abs(a[2]) < 2000 && Math.abs(a[1]) < 30 && !SYT.spawnish(a[0], a[2], false);
      if (!ok) { if (T && !T.fall) SYT.drop(peer); continue; } if (T && !T.fall && Math.hypot(T.p.x - a[0], T.p.z - a[2]) > 0.6) SYT.kill(peer); else if (T) continue; SYT.add(peer, V3(a[0], a[1], a[2]), false, { age: a[3] > 1.5 ? 5 : 0, n: rp.n, skin: STAND_SKINS[rp.X.sfs] ? rp.X.sfs : null });
    }
    for (const rp of R0.values()) { const l = rp.X && rp.X.sfl; if (Array.isArray(l) && l[1] > 0 && !rp.dn) { if (!rp._sfC || rp._sfC.dead || rp._sfC.t > 50) { const own = l[0], T = () => own === HNet.me() ? SYT.mine() : SYT.T.get(own); rp._sfC = SYCable.add(() => { const t = T(); return t && t.up ? SYT.near(t, rp.pos) : null; }, () => rp._sfC && !rp._sfC.dead ? rp.pos.clone().add(V3(0, 1.05, 0)) : rp.pos.clone(), 60, { r: 0.035, out: 0.18 }); } } else if (rp._sfC) { rp._sfC.dead = true; rp._sfC = null; } }
  },
  frame(dt) { this.draw(); SYT.frame(dt); SYP.frame(dt); SYR.update(dt); SYB.update(dt); SYCable.update(dt); SYStatue.update(dt); },
  clear() { SYK.reset(); SYT.clear(); SYP.reset(); SYR.clear(); SYB.clear(); SYCable.clear(); SYStatue.clear(); }
};
HNet.on.sfyb = (d, peer) => { if (!Array.isArray(d.b) || d.b.length > 12) return; d.b.forEach((b, i) => { if (!Array.isArray(b) || b.length !== 6) return; const o = HNet.v(b.slice(0, 3)), t = HNet.v(b.slice(3)); if (o && t) OpenWorld.later(i * 0.022 + 0.001, () => SYB.fire(o, t, false)); }); };
HNet.on.sfyr = d => { const a = HNet.v(d.a), b = HNet.v(d.b); if (!a || !b) return; SYS.clang(a, 0.8, d.f ? 0.8 : 1.3); FX.particles(a, 6, FX.geo.spark, FX.mat('#dfe6ee', true), 3, 0.3); if (d.f) SYR.knuckle(a, b); else OpenWorld.later(0.35, () => FX.tracer(a, b, '#e8f0ff')); };
HNet.on.sfyh = (d, peer, rp) => {
  const T = SYT.T.get(peer), b = HNet.v(d.b); if (!T || !T.up || !b) return; const pl = V3(T.p.x, T.p.y + T.D.N[1][0] - 0.25, T.p.z), me = d.to === HNet.me(), P = Player; SYS.clang(pl, 0.8, 0.9);
  if (!me) { const o = d.to && HNet.remotes().get(d.to); SYCable.add(() => pl, () => o ? o.pos.clone().add(V3(0, 1.1, 0)) : b, 1.1, { r: 0.03, out: 0.2 }); return; }
  const now = performance.now(), K = StandCtl.summoned && StandCtl.kit(); if (P.downed || P.out || !P.enabled || P.god || P.protT > 0 || OpenWorld.car || OpenWorld.downing || (SYP.hT || 0) > now || !SYG.inside(T, b, 0.5) || P.pos.distanceTo(T.p) > 62 || (K && K.iframes && K.iframes()) || (typeof CT !== 'undefined' && CT.S)) return; SYP.hT = now + 8000;
  if (typeof Pilot !== 'undefined' && Pilot.on) Pilot.back_('r'); SYP.haul = { t: 0, a: P.pos.clone(), b }; if (typeof Coop !== 'undefined' && rp) Coop.hitBy = { peer, n: rp.n, t: now }; SYCable.add(() => pl, () => SYP.haul ? P.pos.clone().add(V3(0, 1.1, 0)) : null, 1.2, { r: 0.03, out: 0.2 }); SYS.zip(); UI.toast(`${rp ? rp.n : 'Somebody'} hooked you into Super Fly. Get out while somebody else is still inside.`, 'red', 4200);
};
HNet.on.sfys = d => { if (!Array.isArray(d.p) || d.p.length < 2 || d.p.length > 9) return; const pts = d.p.map(HNet.v); if (pts.every(Boolean)) SYK.zig(pts); };
HNet.on.sfyst = (d, peer, rp) => {
  const p = HNet.v(d.p); if (!p || !Number.isFinite(d.y)) return; if (Array.isArray(d.mk)) { SYStatue.spawn({ pos: p, yaw: d.y, hum: remakeNPC(d.mk) }); return; } if (rp) { rp._ctHusk = performance.now() + 7000; Erase.players.set(peer, performance.now() + 9000); } SYStatue.spawn({ pos: p, yaw: d.y + Math.PI, hum: makePlayerAvatar((rp && rp.ap) || DEFAULT_AP, {}) });
};

/* ======================= wiring ======================= */
{
  const is = id => STANDS[id] && STANDS[id].feat === 'sfy9';
  const mk0 = makeStand; makeStand = function (standId, skinId) { return is(standId) ? SYM.model(standId, skinId) : mk0(standId, skinId); };
  const bv0 = buildStandArmsVM; buildStandArmsVM = function (standId, skinId) { return is(standId) ? SF.ownArms(SF.skinHex(), PLAYER_OUTFIT.shirt, { grip: false }) : bv0(standId, skinId); };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { if (SYT.place()) SYNet.frame(dt); else if (SYT.T.size || SYB.list.length || SYStatue.list.length) SYNet.clear(); } catch (e) { if (!SYNet._w || performance.now() - SYNet._w > 4000) { SYNet._w = performance.now(); console.warn('super fly', e); } } return r; };
  const sw0 = Game.setWorld; Game.setWorld = function () { try { SYNet.clear(); } catch (e) { console.warn('super fly', e); } return sw0.apply(this, arguments); };
  const owx0 = OpenWorld.exit; OpenWorld.exit = function () { try { SYNet.clear(); } catch (e) { } return owx0.apply(this, arguments); };
  // R: look for a spot, take it down, or be told why not
  const sm0 = StandCtl.summon;
  StandCtl.summon = function () {
    if (this.id !== 'sfy' || this.summoned) return sm0.apply(this, arguments); if (!SYT.place()) { UI.toast('There\'s nowhere to put a 38 metre tower in here.', '', 2600); Sfx.deny(); return; } const T = SYT.mine(); if (T) { if (!T.fall) SYT.drop('me'); return; }
    const r = sm0.apply(this, arguments); if (this.summoned) SYK.start(); return r;
  };
  const ds0 = StandCtl.desummon; StandCtl.desummon = function () { if (this.id === 'sfy' && this.summoned) { SYK.drop(); SYK.ride = SYK.zip = SYK.hang = SYK.storm = SYK.hauling = null; SYUI.bar(false); if (!SYT._quiet) { SYT._quiet = true; try { SYT.drop('me'); } finally { SYT._quiet = false; } } } return ds0.apply(this, arguments); };
  const tg0 = StandCtl.toggle;
  StandCtl.toggle = function () {
    const T = this.id === 'sfy' && this.summoned && SYT.mine(); if (T && T.up && SYP.bound === T && !SYP.others(T)) { UI.toast(`It won't come down with only you inside. Haul somebody in with ${HUtil.key('Ability2')} and walk out, or step out and turn to steel.`, 'red', 4200); Sfx.deny(); SYS.groan(null, 0.8); return; } return tg0.apply(this, arguments);
  };
  const pm0 = SK.preMove; SK.preMove = function (dt, fx, fz, control) { pm0.apply(this, arguments); SYP.pre(dt, fx, fz, control); }; Player.preMove = SK.preMove;
  if (typeof Realism !== 'undefined') { const l0 = Realism.landed; Realism.landed = function () { const T = SYT.mine(); if (SYK.safe > 0 || SYP.haul || (T && T.up && Math.hypot(Player.pos.x - T.p.x, Player.pos.z - T.p.z) < SYG.half(T.D, 0) + 14)) return; return l0.apply(this, arguments); }; if (Realism.tryMantle) { const t0 = Realism.tryMantle; Realism.tryMantle = function () { if (SYK.hang || SYK.zip || SYK.ride || SYP.lad) return false; return t0.apply(this, arguments); }; } }
  // bullets that hit the steel
  const ps0 = Combat.playerShot;
  Combat.playerShot = function (o, d, dmg, muzzle) { if (SYT.T.size) { const hh = SYT.hit(o, d, 120); if (hh && hh.t > 0.15) { let t = Combat.raycast(o, d).t; if (HNet.live() && typeof PvpShape !== 'undefined') for (const rp of Coop.targets()) { const r = PvpShape.ray(rp, o, d); if (r && r.t < t) t = r.t; } if (hh.t <= t + 0.03) { SYR.shot(hh, o, dmg); return; } } } return ps0.apply(this, arguments); };
  // bullets on their way to somebody in (or behind) the steel
  const ht0 = Combat.hurtTarget;
  Combat.hurtTarget = function (T, d, from) { if (T && T.local && SYT.T.size && from) { const a = V3(from.x, from.y + 1.4, from.z), c = Player.pos.clone().add(V3(0, 1.15, 0)), v = c.sub(a), L = v.length(); v.divideScalar(L || 1); const hh = L > 2 && SYT.hit(a, v, L - 0.3, 1.6); if (hh) { let e = null, bd = 1.6; for (const q of Enemies.list) if (!q.dead) { const l = q.pos.distanceTo(from); if (l < bd) { bd = l; e = q; } } SYS.clang(hh.p, 0.8, rand(1.1, 1.5)); FX.impact(hh.p, v); if (e) SYR.q.push({ t: 0.14, p: hh.p, npc: e, dmg: d * 1.1, T: hh.T }); return; } } return ht0.apply(this, arguments); };
  const pu0 = Player.punch; Player.punch = function () { const r = pu0.apply(this, arguments); if (SYT.T.size) { const hh = SYT.hit(R.camera.position.clone(), this.forward(), 1.8); if (hh && !G3.cone(2.2, 0.5).length) SYR.punch(hh, 8); } return r; };
  const bl0 = OpenWorld.blast; OpenWorld.blast = function (p, r, dmg, byPlayer) { const q = bl0.apply(this, arguments); if (byPlayer) for (const T of SYT.T.values()) if (T.up && !T.mine) { const a = V3(clamp(p.x, T.p.x - 4, T.p.x + 4), clamp(p.y, T.p.y + 1, T.p.y + T.D.H), clamp(p.z, T.p.z - 4, T.p.z + 4)); if (a.distanceTo(p) < r && Player.pos.distanceTo(p) < 80) { SYS.groan(T.p, 1.4); T.shake = 0.6; SYR.q.push({ t: 0.35, p: SYT.near(T, p), from: R.camera.position.clone(), dmg: Math.min(40, dmg * 0.35), T }); } } return q; };
  // a car that rams a leg gets thrown back the way it came
  if (typeof Car !== 'undefined') { const cs0 = Car.prototype.collideStatic; Car.prototype.collideStatic = function () { if (!SYT.T.size) return cs0.apply(this, arguments); const v = this.vel.clone(), r = cs0.apply(this, arguments), sp = Math.hypot(v.x, v.z); if (sp > 6 && v.distanceTo(this.vel) > 4 && !(this._sfT > performance.now())) for (const T of SYT.T.values()) if (T.boxes && T.boxes.some(b => b.leg && this.pos.x > b.min.x - this.T.len / 2 - 0.5 && this.pos.x < b.max.x + this.T.len / 2 + 0.5 && this.pos.z > b.min.z - this.T.len / 2 - 0.5 && this.pos.z < b.max.z + this.T.len / 2 + 0.5)) { this._sfT = performance.now() + 900; this.vel.set(-v.x * 1.05, 0, -v.z * 1.05); const f = this.fwd(V3()); this.vf = this.vel.x * f.x + this.vel.z * f.z; SYS.clang(this.pos, 1.6, 0.5); T.shake = 0.5; if (this.launch && sp > 12) this.launch(2.6, 0, 0, rand(-0.6, 0.6)); break; } return r; }; }
  if (typeof StandPvp !== 'undefined') { const up0 = StandPvp.update; StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.kit === 'sfy') { this.a0 = 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); }; }
  const pr0 = SK.presence;
  SK.presence = function () { const X = pr0.call(this), T = SYT.mine(); if (T && !T.fall) { X.sfy = [+T.p.x.toFixed(2), +T.p.y.toFixed(2), +T.p.z.toFixed(2), +Math.min(9, T.t).toFixed(1)]; if (StandCtl.skin) X.sfs = StandCtl.skin; } const I = []; for (const t of SYT.T.values()) if (t.up && (t.occ.npc || t.hold > 0 && [...Enemies.list].some(e => e._sfB === t && e._sfK > 0))) I.push(SYT.id(t)); if (I.length) X.sfi = I.slice(0, 4); if (SYP.bound && SYP.k > 0) X.sfl = [SYT.id(SYP.bound), +SYP.k.toFixed(1)]; return X; };
}
