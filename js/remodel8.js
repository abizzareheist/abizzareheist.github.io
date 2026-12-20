/* =====================================================================
   remodel8.js: the Stands that live on your own body, sculpted again
   with the kit in standbody.js: Hermit Purple, DO the HUSTLE and Big
   Mouth Strikes Again. Same moves.
   ===================================================================== */

/* ======================= Hermit Purple ======================= */
{
  const m0 = VineK.mats; VineK.mats = function () {
    if (this._m2) return this._m2; const M = this._m2 = Object.assign({}, m0.call(this));
    M.vine = new THREE.MeshStandardMaterial({ color: '#a86cf0', roughness: 0.2, metalness: 0.05, emissive: '#5a1cb0', emissiveIntensity: 0.38, vertexColors: true }); M.thorn = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.18, emissive: '#4a148c', emissiveIntensity: 0.35 });
    // a thorn: a swollen foot, then a long hooked point that goes pale at the tip
    const g = new THREE.LatheGeometry([[0.0165, -0.006], [0.0135, 0.002], [0.009, 0.0085], [0.0055, 0.0185], [0.0025, 0.0335], [0.0002, 0.046]].map(p => new THREE.Vector2(p[0], p[1])), 9), p = g.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const y = clamp(p.getY(i) / 0.046, 0, 1); p.setX(i, p.getX(i) + 0.009 * y * y); const c = new THREE.Color('#7d3fd0').lerp(new THREE.Color('#f3e2ff'), Math.pow(y, 1.4)); C.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); M.thornGeo = Perf.shared(g); return M;
  };
}
/* the vine itself: one smooth thick stem and a thinner one wound round it, both tapering to a tip, drawn into the same buffers every time */
{
  const M = 8, W = M + 1, T = V3(), N = V3(), O = V3(), D = V3(), up = V3(0, 1, 0);
  Vine.prototype.setPath = function (pts, t = 0, o = {}) {
    if (pts.length < 2) { this.g.visible = false; return; } this.g.visible = true;
    const seg = Math.min(84, Math.max(12, pts.length * 2)), cv = new THREE.CatmullRomCurve3(pts), L = cv.getLength(), B = cv.getSpacedPoints(seg), tw = o.twist != null ? o.twist : 8, NN = this._n || (this._n = []); if (!(L > 0)) { this.g.visible = false; return; }
    // a frame that never flips along the path
    N.set(0.2, 1, 0.1); for (let i = 0; i <= seg; i++) { T.copy(B[Math.min(seg, i + 1)]).sub(B[Math.max(0, i - 1)]).normalize(); N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-6) N.set(1, 0, 0).addScaledVector(T, -T.x); N.normalize(); const q = NN[i] || (NN[i] = { n: V3(), o: V3(), t: V3() }); q.n.copy(N); q.t.copy(T); q.o.copy(T).cross(N); }
    for (let s = 0; s < this.strands; s++) {
      const m = this.tubes[s]; let g = m.geometry; if (!g.attributes.position || g.userData.seg !== seg) { g.dispose(); g = m.geometry = new THREE.BufferGeometry(); g.userData.seg = seg; const n = (seg + 1) * W, I = [], C = new Float32Array(n * 3); for (let i = 0; i <= seg; i++) for (let j = 0; j <= M; j++) { const k = (i * W + j) * 3, c = 0.8 + 0.2 * Math.cos(j / M * TAU) + 0.06 * Math.sin(i * 1.7); C[k] = C[k + 1] = C[k + 2] = s ? c * 0.8 : c; if (i < seg && j < M) { const a = i * W + j; I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); } } for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(I); }
      const P = g.attributes.position.array, Q = g.attributes.normal.array, R0 = this.r * (s ? 0.46 : 1);
      for (let i = 0; i <= seg; i++) {
        const k = i / seg, f = NN[i], b = B[i], a = k * L * tw + t * 1.5, off = s ? this.r * 1.18 : 0, cx = b.x + (f.n.x * Math.cos(a) + f.o.x * Math.sin(a)) * off, cy = b.y + (f.n.y * Math.cos(a) + f.o.y * Math.sin(a)) * off, cz = b.z + (f.n.z * Math.cos(a) + f.o.z * Math.sin(a)) * off, end = o.tip === false ? 1 : 0.2 + 0.8 * Math.min(1, (1 - k) * L / (this.r * 11)), r = R0 * Math.sqrt(end) * (1 + 0.1 * Math.sin(k * L * 38 + s));
        for (let j = 0; j <= M; j++) { const u = j / M * TAU, x = Math.cos(u), y = Math.sin(u), nx = f.n.x * x + f.o.x * y, ny = f.n.y * x + f.o.y * y, nz = f.n.z * x + f.o.z * y, q = (i * W + j) * 3; P[q] = cx + nx * r; P[q + 1] = cy + ny * r; P[q + 2] = cz + nz * r; Q[q] = nx; Q[q + 1] = ny; Q[q + 2] = nz; }
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    }
    const d = this._d, cnt = Math.min(this.n, Math.max(2, Math.floor(L / (this.r * 3.6)))), sc = clamp(this.r / 0.0155, 0.5, 1.4);
    for (let i = 0; i < this.n; i++) {
      if (i >= cnt) { d.scale.setScalar(0); d.updateMatrix(); this.thorns.setMatrixAt(i, d.matrix); continue; }
      const k = (i + 0.5) / cnt * seg, a = Math.min(seg - 1, Math.floor(k)), f = NN[a], b = i * 2.4; d.position.copy(B[a]).lerp(B[a + 1], k - a); D.copy(f.n).multiplyScalar(Math.cos(b)).addScaledVector(f.o, Math.sin(b));
      if (o.inward && o.center) { D.copy(o.center).sub(d.position); D.addScaledVector(f.t, -D.dot(f.t)).normalize(); } d.position.addScaledVector(D, this.r * 0.82); d.quaternion.setFromUnitVectors(up, D.addScaledVector(f.t, 0.22).normalize()); d.scale.setScalar(sc * (o.inward ? 1.2 : 0.85 + 0.3 * ((i * 7) % 5) / 4)); d.updateMatrix(); this.thorns.setMatrixAt(i, d.matrix);
    }
    this.thorns.instanceMatrix.needsUpdate = true;
  };
}
/* the vines as you see them on somebody: coiled down the forearm, looped round the hand, and reaching off into the air */
HPM.paths = function (t) {
  const A = [], fa = 0.27; for (let i = 0; i <= 64; i++) { const k = i / 64, a = k * TAU * 5.2 + 0.4, y = lerp(0.03, -fa - 0.02, Math.pow(k, 0.94)), r = 0.058 - 0.008 * k; A.push(V3(Math.cos(a) * r, y, Math.sin(a) * r)); } const e = A[A.length - 1], a0 = TAU * 5.2 + 0.4; void e;
  for (let i = 1; i <= 16; i++) { const k = i / 16, a = a0 + k * TAU * 1.45, r = 0.05 + 0.04 * Math.sin(k * Math.PI * 0.6); A.push(V3(Math.cos(a) * r, -fa - 0.02 - k * 0.13, Math.sin(a) * r)); } const l = A[A.length - 1]; for (let i = 1; i <= 5; i++) { const k = i / 5; A.push(V3(l.x + k * 0.07 + Math.sin(t * 1.7 + k * 3) * 0.014 * k, l.y - k * 0.11 + 0.05 * k * k, l.z + 0.05 * Math.sin(k * 3) + Math.cos(t * 1.4 + k * 2) * 0.016 * k)); }
  const B = []; for (let i = 0; i <= 20; i++) { const k = i / 20, a = -k * TAU * 1.5 + 2, r = 0.056 + 0.03 * k; B.push(V3(Math.cos(a) * r, lerp(-0.12, -fa - 0.1, k), Math.sin(a) * r)); } const q = B[B.length - 1]; for (let i = 1; i <= 5; i++) { const k = i / 5; B.push(V3(q.x - k * 0.1 + Math.sin(t * 1.3 + k * 4) * 0.016 * k, q.y - 0.05 * k - 0.1 * k * k, q.z + 0.07 * k + Math.sin(t * 1.9 + k * 3) * 0.014 * k)); } return [A, B];
};
HPM.model = function () {
  const root = new THREE.Group(), disp = grp(root), v = new Vine(disp, { r: 0.0135, thorns: 52, strands: 1 }), w = new Vine(disp, { r: 0.0085, thorns: 30, strands: 1 }), m = { root, disp, kit: 'hp', kind: 'hpv', vines: [v, w], worn: false, preview: { s: 3.1, y: 0.2 } };
  m.flow = t => { const P = HPM.paths(t); v.setPath(P[0], 0); w.setPath(P[1], 0); }; m.flow(0);
  // on its own (in the menus) it needs an arm to grow on: yours, reaching up with the fingers spread
  m.idle = t => {
    if (m.worn) { m.flow(t); return; } if (!m.arm) { const B = SBody, sk = B.mat(SF.skinHex(), { roughness: 0.55 }), g = m.arm = grp(disp), S = new SSurf(g, (a, v2) => { const y = lerp(-0.276, 0.06, v2), r = B.tab([[-0.276, 0.0335], [-0.24, 0.035], [-0.16, 0.044], [-0.06, 0.053], [0.0, 0.05], [0.04, 0.047], [0.06, 0.044]], y); return [Math.sin(a) * r * (1 + 0.06 * Math.cos(a * 2)), y, Math.cos(a) * r]; }, { nu: 30, nv: 24 }); S.skin(sk, { ink: 0.6 }); const cf = B.mat(typeof PLAYER_OUTFIT !== 'undefined' && PLAYER_OUTFIT.shirt || '#2a3350', { roughness: 0.8, side: THREE.DoubleSide }); S.shell(cf, 0.74, 1, { off: 0.009, openTop: true, nv: 8, puff: B.slouch(0.003, 3) }); const h = mesh(B.handGeo(1.36, -1, 'reach', {}), sk, g, 0, -0.268, 0); h.rotation.y = 0.5; B.fuse(g, new Set()); g.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = false; }); }
    m.arm.visible = true; disp.rotation.set(Math.PI - 0.12, 0.2 + Math.sin(t * 0.6) * 0.1, 0.16 + Math.sin(t * 0.9) * 0.04); m.flow(t);
  };
  root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); return m;
};
{ // on other people it is worn, and in the arrow's reveal it grows along your own raised arm
  const ru = RemotePlayer.prototype.update; RemotePlayer.prototype.update = function (dt) { const r = ru.apply(this, arguments), m = this.stand; if (m && m.kind === 'hpv') { if (!m.worn) { m.worn = true; if (m.arm) m.arm.visible = false; m.disp.rotation.set(0, 0, 0); } if (m.root.visible) m.flow(this.t || 0); } return r; };
  if (typeof Roll !== 'undefined' && Roll.standFx) { const sf = Roll.standFx; Roll.standFx = function (dt, t, k) { const st0 = this.stand; if (st0 && st0.kind === 'hpv') st0.worn = true; const r = sf.apply(this, arguments), st = this.stand; if (st && st.kind === 'hpv' && this.av) { const av = this.av, j = av.j, kk = smooth(clamp(this.standT / 0.45, 0, 1)) * (this.leaveT >= 0 ? 1 - clamp(this.leaveT / 0.3, 0, 1) : 1); if (this.leaveT < 0) { const F = { shR: [-1.5, 0.1, 0.12], elR: [-0.35, 0, 0], handR: [0.2, 0, 0], shL: [-0.35, 0, 0.35], elL: [-1.5, 0, 0], spine: [0.05, 0.35, 0], head: [0.05, -0.25, 0] }; for (const n in F) { const q = j[n].rotation, f = F[n]; q.set(lerp(q.x, f[0], kk), lerp(q.y, f[1], kk), lerp(q.z, f[2], kk)); } } st.disp.rotation.set(0, 0, 0); av.root.updateMatrixWorld(true); j.elR.getWorldPosition(st.root.position); j.elR.getWorldQuaternion(st.root.quaternion); st.root.scale.setScalar(Math.max(0.001, kk)); } return r; }; }
}

/* ======================= DO the HUSTLE ======================= */
/* a forearm whose muscles swell one at a time: one skin, with a swollen version of it for each muscle */
SF.bigArm = function (parent, mats, len, s = 1) {
  const { skin, vein, band, bandD } = mats, B = SBody; if (!skin.vertexColors) { skin.vertexColors = true; skin.needsUpdate = true; }
  const MU = [[0.5, 0.36, 0.85, 0.22, 0.024], [2.05, 0.34, 0.8, 0.2, 0.023], [-2.35, 0.38, 0.75, 0.22, 0.022], [-0.85, 0.3, 0.75, 0.19, 0.021], [1.25, 0.6, 0.42, 0.2, 0.011], [-1.6, 0.62, 0.4, 0.19, 0.01], [3.1, 0.62, 0.36, 0.2, 0.01]], y0 = -0.075, y1 = len + 0.006;
  const f = amp => (a, v) => { const y = lerp(y0, y1, v), u = y / len; let r = B.tab([[y0, 0.002], [y0 * 0.9, 0.032], [y0 * 0.6, 0.053], [-0.005, 0.064], [len * 0.2, 0.066], [len * 0.45, 0.062], [len * 0.7, 0.05], [len * 0.88, 0.0425], [y1, 0.041]], y); MU.forEach(([c, m, wa, wy, h], i) => { r += h * (1 + (amp === i ? 0.75 : 0)) * B.g(B.wrap(a * s - c), u, 0, m, wa, wy, 1.6); }); for (let i = 0; i < 4; i++) r -= 0.0075 * B.g(B.wrap(a * s - [1.3, -0.15, -1.55, 2.85][i]), u, 0, 0.34, 0.16, 0.25, 1); r += 0.007 * Math.sin(a * 9 + u * 5) * B.ss(0.6, 0.85, u) * 0.35; return [Math.sin(a) * r, y, Math.cos(a) * r * 0.9]; };
  const S = new SSurf(parent, f(-1), { nu: 46, nv: 44 }), sk0 = skin.userData.vc; skin.userData.vc = skin; const fore = S.skin(skin, { ink: 1.35 }); skin.userData.vc = sk0;
  { const g = fore.geometry, uv = g.attributes.uv, n = uv.count; g.morphAttributes.position = MU.map((_, i) => { const F = f(i), A = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const q = F((uv.getX(k) - 0.5) * TAU, uv.getY(k)); A[k * 3] = q[0]; A[k * 3 + 1] = q[1]; A[k * 3 + 2] = q[2]; } return new THREE.BufferAttribute(A, 3); }); fore.updateMorphTargets(); }
  const mus = MU.map((_, i) => ({ userData: { s0: V3(1, 1, 1) }, scale: { set(x) { fore.morphTargetInfluences[i] = clamp((x - 1) / 0.12, 0, 1.6); } } })), v = u => (u * len - y0) / (y1 - y0);
  // veins that fork
  for (const [P, R] of [[[[0.15, 0.02], [0.35, 0.16], [0.1, 0.3], [0.3, 0.46], [0.12, 0.62], [0.28, 0.78], [0.2, 0.9]], 0.0046], [[[0.1, 0.3], [-0.3, 0.42], [-0.42, 0.58], [-0.3, 0.76]], 0.0036], [[[0.3, 0.46], [0.75, 0.56], [0.7, 0.74]], 0.0033], [[[2.6, 0.06], [2.35, 0.24], [2.6, 0.42], [2.4, 0.6], [2.55, 0.8]], 0.0042], [[[2.6, 0.42], [3.0, 0.54], [2.9, 0.7]], 0.0032], [[[-1.4, 0.1], [-1.2, 0.28], [-1.45, 0.46], [-1.25, 0.66]], 0.0038], [[[1.3, 0.12], [1.55, 0.3], [1.3, 0.48]], 0.0034]]) S.line(vein, P.map(([a, u]) => [a * s, v(u)]), R, { n: P.length * 6, off: 0.0006 });
  const vb = v(0.86), bs = S.shell(band, vb, 1, { off: 0.0105, nu: 44, nv: 10, e: 0.16, puff: (u, t) => 0.0012 * Math.sin(u * TAU * 22) }); for (const q of [vb + 0.012, 0.985]) S.band(bandD, q, 0.0046, { off: 0.0085 }); S.band(bandD, (vb + 1) / 2, 0.0022, { off: 0.0115 });
  const fist = grp(parent, 0, len + 0.072, 0), g = SBody.handGeo(1.56, -s, 'fist', {}), hc = new Float32Array(g.attributes.position.count * 3).fill(1); { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const k = 0.9 + 0.1 * n.getY(i) * -1; hc[i * 3] = hc[i * 3 + 1] = hc[i * 3 + 2] = k; } } g.setAttribute('color', new THREE.BufferAttribute(hc, 3)); const hand = mesh(g, skin, fist, 0, -0.072, 0); hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0, 0, s), V3(0, -1, 0), V3(s, 0, 0)));
  for (let i = 0; i < 3; i++) { const z = [0.018, 0.0, -0.018][i] * 1.56; B.horn(hand, vein, [V3(-s * -0.0225 * 1.0, -0.02 * 1.56, z * 0.5), V3(-s * -0.026, -0.045 * 1.56, z * 0.85), V3(-s * -0.0225, -0.07 * 1.56, z)], 0.0026, 0.0014, { n: 8, r: 6 }); }
  return { fore, mus, fist, band: bs };
};
/* the muscles on a whole person: their own sleeves and skin, pumped up as one piece */
hustleOverlay = function (hum) {
  if (hum._hov) return hum._hov; const B = SBody, d = hum.dim, parts = [], skinHex = '#' + hum.skinMat.color.getHexString(), vein = SF.std(SF.dark(skinHex, 0.68), { roughness: 0.6 }), band = SF.std('#2a40c8', { roughness: 0.5 }), bandD = SF.std('#151f6a');
  const C = { d, J: hum.j, L: {}, R: {}, hands: {}, mus: 1.9 }, take = (par, fn, pump) => { const n = par.children.length; fn(); for (const m of par.children.slice(n)) { m.castShadow = false; m.receiveShadow = false; m.userData.s0 = m.scale.clone(); m.userData.pump = !!pump; m.userData.ph = parts.length; parts.push(m); } };
  for (const K of ['L', 'R']) {
    const s = K === 'L' ? 1 : -1, sh = hum.j['sh' + K], el = hum.j['el' + K], um = hum['upper' + K].material, fm = hum['fore' + K].material; B.arm(C, K, null, { k: 1.16, hk: 1.5 }); const U = C[K].U, F = C[K].F, sm = m => B.vc(m);
    take(sh, () => U.skin(sm(um), { ink: 1.2 }), true); take(el, () => F.skin(sm(fm), { ink: 1.3 }), true); take(el, () => { for (const P of [[[0.2, 0.12], [0.5, 0.26], [0.2, 0.42], [0.45, 0.58], [0.3, 0.72]], [[2.5, 0.16], [2.2, 0.34], [2.5, 0.52], [2.3, 0.68]], [[0.2, 0.42], [-0.35, 0.5], [-0.3, 0.64]]]) F.line(vein, P.map(([a, t]) => [a * s, F.y(t)]), d.fr * 0.06, { n: 22, off: 0.0005 }); }, true); take(sh, () => U.line(vein, [[0.35, 0.3], [0.2, 0.45], [0.4, 0.6], [0.25, 0.74]].map(([a, t]) => [a * s, U.y(t)]), d.ur * 0.05, { n: 20, off: 0.0005 }), true);
    take(el, () => { F.shell(band, F.y(1.0), F.y(0.84), { off: 0.011, nu: 34, nv: 8, e: 0.16 }); F.band(bandD, F.y(0.975), 0.0046, { off: 0.0085 }); F.band(bandD, F.y(0.865), 0.0046, { off: 0.0085 }); });
  }
  if (hum.torso.material !== hum.skinMat) for (const s of [-1, 1]) { const q = (mat, par, x, y, z, sx, sy, sz, rz, pump) => take(par, () => { const m = mesh(Buff.U, mat, par, x, y, z); m.scale.set(sx, sy, sz); m.rotation.z = rz; }, pump); q(hum.torso.material, hum.j.spine, s * 0.07, hum.spineY(0.8), hum.frontZ(0.8) - 0.03, 0.1, 0.055, 0.032, s * 0.12, true); q(hum.skinMat, hum.j.chest, s * 0.085, 0.0, -0.03, 0.075, 0.045, 0.06, 0, false); q(hum.torso.material, hum.j.spine, s * 0.115, hum.spineY(0.62), -0.02, 0.06, 0.12, 0.085, s * 0.2, true); }
  const hands = [hum.j.handL, hum.j.handR], o = hum._hov = { k: 0, parts, apply(t) { const k = this.k, on = k > 0.01; for (const m of parts) { m.visible = on; if (!on) continue; const p = m.userData.pump ? 1 + Math.max(0, Math.sin(t * 8 + m.userData.ph * 1.3)) * 0.07 : 1, a = Math.max(0.001, k), z = m.userData.s0; m.scale.set(z.x * a * p, z.y * a, z.z * a * p); } for (const hd of hands) hd.scale.setScalar(1 + 0.25 * k); } }; o.apply(0); return o;
};

/* ======================= Big Mouth Strikes Again ======================= */
/* the knife: a real ground blade, with a flat, a bevel down to the edge, a groove, teeth on the spine, and a ridged grip */
makeKnife = function (cols = {}) {
  const g = new THREE.Group(), B = SBody, E = B.E, bladeMat = SF.std(cols.blade || '#eef1f6', { metalness: 0.35, roughness: 0.16, emissive: '#4a505c', emissiveIntensity: 0.42, flatShading: true }), spineMat = SF.std('#3d404b', { metalness: 0.4, roughness: 0.4 }), guardMat = SF.std('#b4b8c2', { metalness: 0.5, roughness: 0.22, emissive: '#2a2c33', emissiveIntensity: 0.4 }), handleMat = SF.std(cols.handle || '#45464f', { roughness: 0.6 }), pomMat = SF.std('#8a8c96', { metalness: 0.5, roughness: 0.26, emissive: '#202228', emissiveIntensity: 0.4 });
  const L = 0.3, W = 0.038, y0 = 0.066;
  if (!SF._kg) {
    const P = [], N = 44, ring = k => { const y = y0 + L * k, sp = W / 2 - 0.0012 - 0.013 * B.ss(0.8, 1, k) ** 1.4 - 0.0146 * B.ss(0.955, 1, k), ed = k < 0.76 ? -W / 2 + 0.0016 * Math.sin(k / 0.76 * Math.PI) : lerp(-W / 2, -W * 0.22, Math.pow((k - 0.76) / 0.24, 2.1)), w = sp - ed, th = 0.0036 * Math.min(1, w / 0.02 + 0.06), mid = ed + w * 0.44; return [[sp, th * 0.8], [sp - w * 0.06, th], [mid, th], [ed, 0.0003], [ed, -0.0003], [mid, -th], [sp - w * 0.06, -th], [sp, -th * 0.8]].map(([x, z]) => [x, y, z]); };
    let a = ring(0); P.push(...[[0, 2, 1], [0, 3, 2], [0, 4, 3], [0, 5, 4], [0, 6, 5], [0, 7, 6]].flatMap(t => t.map(i => a[i]))); for (let i = 1; i <= N; i++) { const b = ring(i / N); for (let j = 0; j < 8; j++) { const q = (j + 1) % 8; P.push(a[j], a[q], b[j], a[q], b[q], b[j]); } a = b; } const G = new THREE.BufferGeometry(), A = P.flat(); // make sure every face looks outward
    for (let i = 0; i < A.length; i += 9) { const u = V3(A[i + 3] - A[i], A[i + 4] - A[i + 1], A[i + 5] - A[i + 2]), v = V3(A[i + 6] - A[i], A[i + 7] - A[i + 1], A[i + 8] - A[i + 2]), n = u.cross(v), cx = (A[i] + A[i + 3] + A[i + 6]) / 3 - 0.002, cy = i < 54 ? -1 : 0, cz = (A[i + 2] + A[i + 5] + A[i + 8]) / 3; if (n.x * cx * 0.1 + n.y * cy + n.z * cz < 0) for (let k = 0; k < 3; k++) { const t = A[i + 3 + k]; A[i + 3 + k] = A[i + 6 + k]; A[i + 6 + k] = t; } }
    G.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(A.length / 3 * 2), 2)); G.computeVertexNormals(); SF._kg = G;
    const s = new THREE.Shape(), r = 0.0022, l = L * 0.66; s.moveTo(-r, 0); s.lineTo(-r * 0.8, l); s.quadraticCurveTo(0, l + r * 3, r * 0.8, l); s.lineTo(r, 0); s.quadraticCurveTo(0, -r * 2, -r, 0); SF._kf = new THREE.ExtrudeGeometry(s, { depth: 0.0079, bevelEnabled: false, curveSegments: 6 }); SF._kf.translate(0, 0, -0.00395);
  }
  mesh(SF._kg, bladeMat, g); mesh(SF._kf, spineMat, g, W / 2 - 0.0085, y0 + L * 0.06, 0); for (let i = 0; i < 9; i++) { const t = mesh(new THREE.BoxGeometry(0.0034, 0.0036, 0.0074), spineMat, g, W / 2 - 0.0014, y0 + 0.014 + i * 0.0078, 0); t.rotation.z = 0.5; } mesh(roundedBox(0.03, 0.012, 0.0098, 0.0025), guardMat, g, 0.002, y0 + 0.004, 0);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.0034, L * 0.78, 0.0066), PRISM); edge.position.set(-W / 2 - 0.0004, y0 + L * 0.4, 0); edge.visible = false; edge.userData.dyn = true; g.add(edge);
  mesh(roundedBox(0.066, 0.0105, 0.0265, 0.0042), guardMat, g, 0.001, y0 - 0.006, 0); for (const x of [-0.033, 0.035]) { const c = mesh(new THREE.CylinderGeometry(0.0066, 0.0066, 0.0265, 18), guardMat, g, x, y0 - 0.0058, 0); c.rotation.x = Math.PI / 2; const d = mesh(new THREE.CylinderGeometry(0.0026, 0.0026, 0.0272, 12), spineMat, g, x, y0 - 0.0058, 0); d.rotation.x = Math.PI / 2; } mesh(roundedBox(0.034, 0.006, 0.0235, 0.0024), pomMat, g, 0.0005, y0 - 0.0135, 0);
  { const S = new SSurf(g, (a, v) => { const y = lerp(-0.058, 0.0535, v), k = (y + 0.058) / 0.1115, w = 0.0142 + 0.0016 * Math.sin(k * Math.PI) + 0.0011 * Math.cos(k * TAU * 3.5) * (Math.sin(a) < 0 ? 1.3 : 0.35), rb = 1 + 0.045 * Math.pow(Math.abs(Math.sin(k * Math.PI * 9)), 0.5), sa = Math.sin(a), ca = Math.cos(a); return [Math.sign(sa) * Math.pow(Math.abs(sa), 0.8) * w * rb, y, Math.sign(ca) * Math.pow(Math.abs(ca), 0.8) * 0.0105 * rb]; }, { nu: 28, nv: 60 }); S.skin(handleMat, { ink: 1.6 }); for (const z of [0, Math.PI]) for (const v of [0.16, 0.84]) { const q = S.on(z, v, 0.0004), c = mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.0022, 14), pomMat, q); c.rotation.x = Math.PI / 2; } }
  mesh(roundedBox(0.0375, 0.0185, 0.0275, 0.0048), pomMat, g, 0, -0.0665, 0); mesh(roundedBox(0.039, 0.0035, 0.029, 0.0016), spineMat, g, 0, -0.0595, 0); mesh(roundedBox(0.0175, 0.012, 0.0155, 0.003), pomMat, g, -0.005, -0.0795, 0); { const r = mesh(new THREE.TorusGeometry(0.0056, 0.0016, 7, 18), guardMat, g, 0.0105, -0.0795, 0); r.rotation.y = 0.5; }
  const tip = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); tip.position.set(-W * 0.22, y0 + L, 0); tip.scale.setScalar(0.1); tip.visible = false; g.add(tip); B.fuse(g, new Set()); SF.noShadow(g); const of = m => { const u = m.userData.vc || m; return u; }; return { g, edge, tip, mats: [bladeMat, spineMat, guardMat, of(handleMat), pomMat] };
};
if (typeof TWKnife !== 'undefined') { const k = makeKnife({ blade: '#eef1f6', handle: '#2c2622' }); k.g.remove(k.edge); k.g.remove(k.tip); TWKnife.clear(); for (const c of k.g.children.slice()) TWKnife.add(c); }
/* in the menus: a face of sand breaking up into shards behind the knife */
SF.shardFace = function (root, M, skinned) {
  const B = SBody, pal = M.pal, g = grp(root, -0.02, 1.36, -0.3), r = 0.46, C = { H: g, r, J: {}, hands: {}, d: { A: 1.3 }, L: {}, R: {}, mus: 1 }; g.rotation.set(0.05, -0.28, 0.05); const F = B.head(C, null, { jaw: 1.06, chin: 1.2, nose: 1.1, lips: 1.15, cheek: 1.2, hollow: 1.2, brow: 1.2, ears: false, ex: 0.33 });
  const std = (c, o) => B.mat(c, Object.assign({ roughness: 0.6, side: THREE.DoubleSide }, o || {})), sand = std(skinned ? SF.mix(pal[0], '#b89a80', 0.4) : '#b98e72', { roughness: 0.7 }), vio = std(skinned ? pal[1] : '#7c4f9c', { roughness: 0.6 }), gr = std(skinned ? pal[0] : '#9ad23e', { roughness: 0.4, emissive: '#3c6a08', emissiveIntensity: 0.3 }), ye = std(skinned ? SF.mix(pal[0], '#ffffff', 0.4) : '#e9eba0', { roughness: 0.4, emissive: '#6a6a20', emissiveIntensity: 0.25 }), dark = std('#1c0e3c', { roughness: 0.9, emissive: '#2a1260', emissiveIntensity: 0.5 });
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, f0 = F.f; F.f = (a, v) => { const q = f0(a, v); return [q[0] * 0.955, q[1] * 0.965, q[2] * 0.955]; }; F.skin(dark, { ink: 0.5, nu: 60, nv: 50 }); F.f = f0;
  const eW = std('#f6f3ec', { roughness: 0.2 }), eI = std('#8a3ae0', { roughness: 0.2, emissive: '#5a18b0', emissiveIntensity: 0.4 }), eP = std('#12081e', { roughness: 0.2 }); for (const s of [1, -1]) B.eye(C, s, { white: eW, iris: eI, pupil: eP, lid: s < 0 ? sand : dark, r: 0.155, look: [0.05, 0], ir: 0.56 });
  const NU = 21, NV = 19, grid = []; for (let j = 0; j <= NV; j++) { grid[j] = []; for (let i = 0; i <= NU; i++) { const e = i > 0 && i < NU && j > 0 && j < NV ? 1 : 0; grid[j][i] = [lerp(-2.05, 2.05, (i + (rnd() - 0.5) * 0.72 * e) / NU), lerp(F.vh(-1.06), F.vh(1.0), (j + (rnd() - 0.5) * 0.72 * e) / NV)]; } }
  const fl = []; for (let i = 0; i < 6; i++) fl.push({ g: grp(g), ph: i * 1.05, k: 0.6 + i * 0.12 });
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const Q = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]], ca = (Q[0][0] + Q[2][0]) / 2, cv = (Q[0][1] + Q[2][1]) / 2, c = F.p(ca, cv), X = c.x / r, Y = c.y / r; if (Math.hypot((Math.abs(X) - 0.33) / 0.2, (Y - 0.0) / 0.115) < 1) continue; const go = B.ss(-0.12, 1.15, X * 0.95 + Y * 0.28 + (rnd() - 0.5) * 0.75), loose = go > 0.18 && rnd() < 0.3 + go, P = [], I = [], nn = 3, n = F.n(ca, cv), sh = loose ? lerp(0.82, 0.5, go) : 0.955, th = r * 0.028;
    for (const side of [1, 0]) for (let b = 0; b <= nn; b++) for (let a = 0; a <= nn; a++) { const u = a / nn, w = b / nn, x0 = lerp(lerp(Q[0][0], Q[1][0], u), lerp(Q[3][0], Q[2][0], u), w), v0 = lerp(lerp(Q[0][1], Q[1][1], u), lerp(Q[3][1], Q[2][1], u), w), p = F.p(ca + (x0 - ca) * sh, cv + (v0 - cv) * sh, side ? 0 : -th).sub(c); P.push(p.x, p.y, p.z); }
    const m = nn + 1, o = m * m; for (let b = 0; b < nn; b++) for (let a = 0; a < nn; a++) { const k = b * m + a; I.push(k, k + 1, k + m, k + 1, k + m + 1, k + m, o + k, o + k + m, o + k + 1, o + k + 1, o + k + m, o + k + m + 1); } for (let a = 0; a < nn; a++) for (const [x, y] of [[a, a + 1], [nn * m + a + 1, nn * m + a], [(a + 1) * m, a * m], [a * m + nn, (a + 1) * m + nn]]) I.push(x, o + x, y, y, o + x, o + y);
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ge.setIndex(I); const fg = ge.toNonIndexed(); fg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(fg.attributes.position.count * 2), 2)); fg.computeVertexNormals();
    const par = loose ? fl[Math.floor(rnd() * 6)].g : g, q = mesh(fg, loose ? (rnd() < 0.55 ? gr : rnd() < 0.6 ? ye : vio) : go > 0.1 && rnd() < 0.35 ? vio : sand, par, c.x, c.y, c.z); if (loose) { const d = r * (0.08 + go * 0.75 * rnd() + 0.1 * rnd()); q.position.addScaledVector(n, d).add(V3(go * go * r * 0.7 * rnd(), (rnd() - 0.25) * go * r * 0.45, (rnd() - 0.3) * go * r * 0.3)); q.rotation.set((rnd() - 0.5) * 2.4 * go, (rnd() - 0.5) * 2.4 * go, (rnd() - 0.5) * 2 * go); }
  }
  for (const s of [-1]) B.brow(C, eP, s, [[0.14, 0.2], [0.34, 0.3], [0.58, 0.22]], { w: 0.06, off: 0.03 }); Buff.still(g); B.fuse(g, new Set(fl.map(f => f.g))); return { g, fl };
};
SF.bmModel = function (standId, skinId) {
  const M = standMats(standId, skinId), root = new THREE.Group(), kn = makeKnife(SF.knifeCols(M, !!skinId)), disp = grp(root, 0.02, 0.82, 0.24); disp.rotation.set(0.1, 0.1, -1.25); disp.scale.setScalar(3.1); disp.add(kn.g); kn.g.position.set(0, -0.14, 0); let face = null;
  return { root, kit: 'bm', kind: 'hand', M, knife: kn, disp, idle(t) {
    if (!face && kn.g.parent === disp) face = SF.shardFace(root, M, !!skinId); const gl = Math.sin(t * 1.3) > 0.9; kn.tip.visible = gl; kn.edge.visible = gl; if (gl) kn.tip.scale.setScalar(0.07 + Math.abs(Math.sin(t * 6)) * 0.05); disp.position.y = 0.82 + Math.sin(t * 2) * 0.03;
    if (face) for (const f of face.fl) { const k = Math.sin(t * f.k + f.ph); f.g.position.set((0.5 + 0.5 * k) * 0.03, k * 0.022, Math.cos(t * f.k * 0.8 + f.ph) * 0.016); f.g.rotation.set(0, k * 0.02, k * 0.02); } } };
};
