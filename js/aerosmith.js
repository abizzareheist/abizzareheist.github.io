'use strict';
/* =====================================================================
   aerosmith.js: Aerosmith, a Legendary Stand.
     A toy-sized fighter plane that circles over your head. You never
     throw a punch: it does the fighting from the air, and it hunts by
     breath.
     Radar (always on): a little screen by your right eye shows everyone
       who is breathing, through walls, invisible or not. Running and
       fighting make a bigger blip; crouching and keeping still makes
       none. Fires hide people
     M1 Wing guns: hold to fire both guns at whatever you aim at
     1 Bomb run: it flies over the spot you aim at and lets its bomb go
     2 Hunt: it locks on to one person's breath and chases them down by
       itself, round corners and through doors, following the trail they
       leave. They are told, and can hide by crouching and keeping still
     3 Take the stick: fly it yourself for 12 seconds, guns and bomb and
       all. Your body stays behind, and getting hit brings you back
     4 VOLA VOLA VOLA: a close burst, the propeller straight through,
       the bomb on top, and home to land on your arm
   ===================================================================== */
STANDS.as = {
  name: 'Aerosmith', rarity: 'legendary', pal: ['#b3202e', '#c9ced6', '#d9a43a'], feat: 'as9', kit: 'as', cry: 'VOLA VOLA!', ability: 'Breath radar', stealthOk: false,
  desc: 'A toy fighter plane that circles over your head and hunts by breath. Its radar shows everyone who is breathing, through walls, even people who are invisible: running makes a big blip, crouching and keeping still makes none, and fires hide people. Click: hold to fire both wing guns where you aim. 1 Bomb run: it flies over and drops its bomb where you aim. 2 Hunt: it locks on to someone\'s breath and chases them down by itself, round corners and through doors. 3 Take the stick: fly it yourself for 12 seconds, with the guns and the bomb. Your body stays behind, and too many hits bring you back. 4 VOLA VOLA VOLA: a close burst, the propeller straight through them, the bomb on top, and a landing on your arm.'
};
if (!ARROW_POOL.includes('as')) ARROW_POOL.push('as');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.as = '#b3202e';

/* ======================= the plane ======================= */
const ASM = {
  _m: new Map(),
  mats(standId, skinId) {
    const k = standId + '|' + (skinId || ''); if (this._m.has(k)) return this._m.get(k);
    const S0 = standMats(standId, skinId), pal = S0.pal || STANDS.as.pal;
    const red = SF.std(pal[0], 0.3, 0.15), X = {
      pal, red, redD: SF.std(SF.dark(pal[0], 0.45), 0.5, 0.1), silver: SF.std(pal[1], 0.26, 0.85), gold: SF.std(pal[2], 0.28, 0.85), goldD: SF.std(SF.dark(pal[2], 0.5), 0.5, 0.6),
      dark: SF.std('#17181c', 0.55, 0.3), steel: SF.std('#5d636c', 0.35, 0.8), rub: SF.std('#1c1c1f', 0.9),
      glass: new THREE.MeshStandardMaterial({ color: '#bfe3f2', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.42, depthWrite: false }),
      blur: new THREE.MeshBasicMaterial({ color: pal[2], transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })
    };
    this._m.set(k, X); return X;
  },
  /* a smooth skin over oval cross-sections: each one is { p: middle, c: half depth (z), t: half height }, lying across the line they make */
  loft(L, n = 14) {
    const P = [], I = [], N = L.length;
    for (let i = 0; i < N; i++) {
      const a = L[Math.max(0, i - 1)].p, b = L[Math.min(N - 1, i + 1)].p, d = b.clone().sub(a).normalize(), z = V3(0, 0, 1), up = z.clone().cross(d).normalize(), fw = d.clone().cross(up).normalize();
      for (let k = 0; k <= n; k++) { const q = k / n * TAU, c = Math.cos(q), s = Math.sin(q), th = L[i].t * (0.62 + 0.38 * c); P.push(L[i].p.x + fw.x * c * L[i].c + up.x * s * th, L[i].p.y + fw.y * c * L[i].c + up.y * s * th, L[i].p.z + fw.z * c * L[i].c + up.z * s * th); }
    }
    const W = n + 1; for (let i = 0; i + 1 < N; i++) for (let k = 0; k < n; k++) { const a = i * W + k, b = a + 1, c = a + W, d = c + 1; I.push(a, c, b, b, c, d); }
    for (const [i, f] of [[0, 1], [N - 1, 0]]) { const o = P.length / 3, p = L[i].p; P.push(p.x, p.y, p.z); for (let k = 0; k < n; k++) f ? I.push(o, i * W + k, i * W + k + 1) : I.push(o, i * W + k + 1, i * W + k); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    // both ends of each ring share a place: share the shading too, so there's no line along the wing
    const nn = g.attributes.normal; for (let i = 0; i < N; i++) { const a = i * W, b = a + n, x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b), l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); }
    return g;
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId), root = new THREE.Group(), tilt = grp(root, 0, 0, 0), B = grp(tilt, 0, 0, 0), M = (g, m, x = 0, y = 0, z = 0, par = B) => mesh(g, m, par, x, y, z);
    // the body: a fat round engine cowling that thins out to the back
    const prof = [[0.072, 0.2], [0.1, 0.19], [0.118, 0.165], [0.125, 0.12], [0.124, 0.06], [0.116, -0.02], [0.1, -0.1], [0.078, -0.18], [0.052, -0.26], [0.024, -0.32], [0.001, -0.335]];
    { const g = new THREE.LatheGeometry(prof.slice().reverse().map(p => new THREE.Vector2(p[0], p[1])), 34); g.rotateX(Math.PI / 2); M(g, X.red).scale.set(1, 1, 1); }
    for (const [z, r] of [[0.1, 0.1255], [0.0, 0.119], [-0.11, 0.098]]) { const t = M(new THREE.TorusGeometry(r, 0.0022, 6, 40), X.redD, 0, 0, z); t.castShadow = false; }
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, l = M(new THREE.BoxGeometry(0.0028, 0.0028, 0.085), X.redD, Math.cos(a) * 0.1245, Math.sin(a) * 0.1245, 0.06); l.castShadow = false; }
    // the nose: gold collar, dark intake, silver boss with a red button
    M(new THREE.TorusGeometry(0.083, 0.013, 12, 36), X.gold, 0, 0, 0.198);
    { const d = M(new THREE.CircleGeometry(0.08, 30), X.dark, 0, 0, 0.199); d.castShadow = false; }
    const prop = grp(B, 0, 0, 0.215); prop.userData.dyn = true;
    { const s = M(new THREE.SphereGeometry(0.058, 26, 16, 0, TAU, 0, Math.PI / 2), X.silver, 0, 0, -0.006, prop); s.rotation.x = Math.PI / 2; s.scale.set(1, 1.35, 1); M(new THREE.TorusGeometry(0.057, 0.007, 8, 30), X.gold, 0, 0, -0.004, prop); M(new THREE.SphereGeometry(0.017, 14, 10), X.red, 0, 0, 0.07, prop).scale.z = 0.7; }
    const blades = grp(prop, 0, 0, 0.02);
    for (const s of [1, -1]) {
      const L = []; for (let i = 0; i <= 10; i++) { const u = i / 10, w = 0.017 + 0.021 * Math.sin(Math.PI * Math.min(1, u * 1.05 + 0.08)) * (1 - u * 0.25); L.push({ p: V3(0, s * (0.04 + u * 0.235), 0), c: w * (u > 0.93 ? 0.55 : 1), t: 0.0055 * (1 - u * 0.55) }); }
      const g = this.loft(L, 10), b = M(g, X.gold, 0, 0, 0, blades); b.rotation.y = s * 1.15;
    }
    const blur = M(new THREE.CircleGeometry(0.275, 40), X.blur, 0, 0, 0.022, prop); blur.castShadow = false; blur.userData.dyn = true;
    // gold grille and stub pipes round the cowling
    for (const s of [1, -1]) {
      const q = grp(B, s * 0.112, 0.03, 0.125); q.rotation.y = s * 0.2; M(roundedBox(0.024, 0.062, 0.085, 0.008), X.gold, 0, 0, 0, q); for (let i = 0; i < 4; i++) M(new THREE.BoxGeometry(0.004, 0.048, 0.01), X.goldD, s * 0.0118, 0, -0.027 + i * 0.018, q);
      const e = grp(B, s * 0.066, 0.104, 0.1); e.rotation.z = -s * 0.56; M(new THREE.SphereGeometry(0.022, 16, 10), X.gold, 0, 0, 0, e).scale.set(1, 0.55, 1.8); for (let i = 0; i < 3; i++) M(new THREE.BoxGeometry(0.02, 0.006, 0.006), X.dark, 0, 0.0105, -0.016 + i * 0.016, e);
      // the red spikes that stick out behind the wings
      const k = M(new THREE.ConeGeometry(0.016, 0.2, 10), X.red, s * 0.135, 0.05, -0.15); k.rotation.set(-Math.PI / 2 - 0.1, 0, -s * 0.62); M(new THREE.SphereGeometry(0.019, 12, 8), X.silver, s * 0.092, 0.035, -0.075);
    }
    // the canopy, and somebody small and dark inside it
    { const c = grp(B, 0, 0.1, -0.02); const g = M(new THREE.SphereGeometry(0.062, 26, 14, 0, TAU, 0, Math.PI / 2), X.glass, 0, 0, 0, c); g.scale.set(0.95, 1.0, 1.75); g.castShadow = false; g.renderOrder = 2; g.userData.dyn = true;
      for (const z of [0.052, -0.004, -0.06]) { const r = 0.059 * Math.sqrt(Math.max(0.05, 1 - (z / 0.109) ** 2)), t = M(new THREE.TorusGeometry(r, 0.0042, 6, 20, Math.PI), X.gold, 0, 0, z, c); t.scale.y = 1.06; }
      const rim = M(new THREE.TorusGeometry(0.061, 0.006, 8, 34), X.gold, 0, 0.002, 0, c); rim.rotation.x = Math.PI / 2; rim.scale.set(0.97, 1.75, 1);
      M(new THREE.SphereGeometry(0.02, 12, 10), X.dark, 0, 0.03, -0.015, c); M(new THREE.SphereGeometry(0.03, 12, 8), X.dark, 0, 0.0, -0.018, c).scale.set(1, 0.9, 0.7); }
    const guns = [], gear = [];
    for (const s of [1, -1]) {
      const at = (x, y, z, c, t) => ({ p: V3(s * x, y, z), c, t });
      // down to the elbow, then up and out to the tip
      M(this.loft([at(0.08, -0.02, 0.035, 0.088, 0.024), at(0.16, -0.055, 0.035, 0.082, 0.022), at(0.25, -0.09, 0.034, 0.078, 0.021)]), X.red);
      M(this.loft([at(0.29, -0.088, 0.032, 0.076, 0.02), at(0.4, -0.03, 0.022, 0.064, 0.016), at(0.52, 0.04, 0.008, 0.048, 0.011), at(0.6, 0.09, -0.004, 0.034, 0.007)]), X.red);
      M(this.loft([at(0.598, 0.0885, -0.004, 0.0345, 0.0075), at(0.63, 0.109, -0.01, 0.022, 0.005), at(0.66, 0.128, -0.017, 0.004, 0.0012)]), X.silver);
      M(this.loft([at(0.075, -0.018, 0.035, 0.094, 0.029), at(0.125, -0.04, 0.035, 0.091, 0.028)]), X.silver);
      M(this.loft([at(0.235, -0.085, 0.034, 0.085, 0.027), at(0.27, -0.097, 0.033, 0.085, 0.028), at(0.315, -0.076, 0.03, 0.079, 0.025)]), X.silver);
      // the seam of the flaps
      const fl = M(this.loft([at(0.33, -0.066, -0.0255, 0.0016, 0.019), at(0.56, 0.064, -0.029, 0.0012, 0.0085)], 6), X.redD); fl.castShadow = false;
      // a drum of barrels under each elbow
      { const g = grp(B, s * 0.275, -0.165, 0.045); M(new THREE.CylinderGeometry(0.012, 0.016, 0.07, 10), X.steel, 0, 0.045, -0.012, g); const c = (r, l, m, z, n = 22) => { const q = M(new THREE.CylinderGeometry(r, r, l, n), m, 0, 0, z, g); q.rotation.x = Math.PI / 2; return q; };
        c(0.028, 0.15, X.steel, -0.055); c(0.043, 0.05, X.gold, 0.03); c(0.046, 0.012, X.gold, 0.052); c(0.038, 0.004, X.goldD, 0.058);
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c(0.0075, 0.005, X.dark, 0.0605, 10).position.set(Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0.0605); } c(0.0075, 0.005, X.dark, 0.0605, 10); const mz = new THREE.Object3D(); mz.position.set(0, 0, 0.07); g.add(mz); guns.push(mz); }
      // wheels: they fold back when it's going fast
      { const g = grp(B, s * 0.2, -0.085, 0.06); g.userData.dyn = true; const a = M(new THREE.CylinderGeometry(0.0085, 0.0085, 0.13, 10), X.steel, 0, -0.065, 0, g); a.castShadow = true; const w = M(new THREE.TorusGeometry(0.026, 0.013, 10, 20), X.rub, s * 0.016, -0.135, 0, g); w.rotation.y = Math.PI / 2; const hb = M(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 14), X.silver, s * 0.016, -0.135, 0, g); hb.rotation.z = Math.PI / 2; gear.push(g); }
      // a thin boom back to each tail, and the tail: a tall fin with a hook of red leaning out from the top
      { const a = V3(s * 0.085, 0.02, -0.11), b = V3(s * 0.15, 0.06, -0.47), d = b.clone().sub(a), q = M(new THREE.CylinderGeometry(0.008, 0.012, d.length(), 10), X.silver, 0, 0, 0); q.position.copy(a).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
        const f = [{ p: V3(s * 0.15, 0.045, -0.445), c: 0.045, t: 0.0075 }, { p: V3(s * 0.158, 0.12, -0.475), c: 0.036, t: 0.0065 }, { p: V3(s * 0.168, 0.2, -0.515), c: 0.026, t: 0.0055 }]; M(this.loft(f, 10), X.red);
        M(this.loft([{ p: V3(s * 0.164, 0.195, -0.512), c: 0.027, t: 0.0085 }, { p: V3(s * 0.22, 0.205, -0.5), c: 0.02, t: 0.007 }, { p: V3(s * 0.265, 0.2, -0.485), c: 0.008, t: 0.004 }], 10), X.red);
        M(new THREE.SphereGeometry(0.013, 12, 8), X.silver, s * 0.15, 0.058, -0.465); }
    }
    { const L = [{ p: V3(-0.15, 0.052, -0.455), c: 0.026, t: 0.0055 }, { p: V3(0, 0.052, -0.45), c: 0.028, t: 0.006 }, { p: V3(0.15, 0.052, -0.455), c: 0.026, t: 0.0055 }]; M(this.loft(L, 10), X.red); }
    const bomb = this.bomb(X); bomb.position.set(0, -0.165, 0.03); bomb.userData.dyn = true; B.add(bomb); M(new THREE.BoxGeometry(0.014, 0.05, 0.05), X.steel, 0, -0.122, 0.02);
    B.traverse(o => { if (o.isMesh && o.material !== X.glass && o.material !== X.blur) { if (o.castShadow !== false) o.castShadow = true; o.receiveShadow = true; } });
    if (typeof weldStand === 'function') weldStand(B);
    const m = { root, tilt, B, prop, blades, blur, guns, gear, bomb, X, spin: 0, rpm: 1, gk: 0, kit: 'as', kind: 'as', preview: { s: 1.15, y: 0.95 }, idle(t, dt) { ASM.pose(this, t, dt || 1 / 60, { roll: Math.sin(t * 0.9) * 0.22, pitch: -0.06 + Math.sin(t * 1.3) * 0.05 }); } };
    return m;
  },
  bomb(X) {
    const g = new THREE.Group(), a = new THREE.Mesh(new THREE.LatheGeometry([[0.001, -0.075], [0.018, -0.07], [0.033, -0.035], [0.04, 0.01], [0.034, 0.045], [0.02, 0.07], [0.001, 0.078]].map(p => new THREE.Vector2(p[0], p[1])), 22), X.gold); a.rotation.x = Math.PI / 2; g.add(a);
    const c = new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.004, 6, 24), X.goldD); c.position.z = 0.015; g.add(c);
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(roundedBox(0.008, 0.052, 0.05, 0.003), X.gold), q = new THREE.Group(); f.position.set(0, 0.034, -0.07); q.rotation.z = i / 4 * TAU + Math.PI / 4; q.add(f); g.add(q); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
  },
  /* o: roll, pitch, fast (0 slow .. 1), bomb (does it still have it) */
  pose(m, t, dt, o = {}) {
    m.rpm = damp(m.rpm, 0.65 + (o.fast || 0) * 0.5, 4, dt); m.spin += dt * 27 * m.rpm; m.prop.rotation.z = m.spin;
     if (o.roll != null) m.tilt.rotation.z = damp(m.tilt.rotation.z, o.roll, 9, dt); if (o.pitch != null) m.tilt.rotation.x = damp(m.tilt.rotation.x, o.pitch, 10, dt);
    m.gk = damp(m.gk, o.gear != null ? 1 - o.gear : (o.fast || 0) > 0.35 ? 1 : 0, 5, dt); for (const g of m.gear) g.rotation.x = m.gk * 1.5; if (o.bomb != null) m.bomb.visible = !!o.bomb;
    m.tilt.position.y = Math.sin(t * 9) * 0.004; m.tilt.position.x = Math.sin(t * 7.3) * 0.003;
  }
};

/* ======================= what it can smell ======================= */
const ASR = {
  R: 42, seen: new Map(), pool: [], _at: 0, sweep: 0,
  /* how hard something is breathing, 0 (nothing) to 1 */
  breath(x, dt) {
    let q = this.seen.get(x); const p = x.pos; if (!q) { q = { p: p.clone(), v: 0, b: 0.4, still: 0, ph: Math.random() * 6 }; this.seen.set(x, q); }
    if (dt > 0) { const v = Math.hypot(p.x - q.p.x, p.z - q.p.z) / dt; q.p.copy(p); if (v < 40) q.v = damp(q.v, v, 5, dt); }
    q.at = performance.now(); q.still = q.v < 0.5 ? q.still + dt : 0;
    let b = 0.34 + clamp(q.v / 7, 0, 1) * 0.6; const G = G3.isP(x);
    if (!G && x.alert) b += 0.12; if (x.hp != null && x.maxHp && x.hp < x.maxHp * 0.5) b += 0.12;
    // crouched and keeping still: holding your breath
    if (G && (x.rp._crK || 0) > 0.6 && q.still > 0.8) b = 0;
    q.b = damp(q.b, Math.min(1, b), 3, dt); if (b === 0 && q.b < 0.12) q.b = 0; return q;
  },
  /* everything breathing near a point */
  list(o, dt) {
    const L = G3.all(), out = [], now = performance.now();
    if (typeof Heist !== 'undefined' && Heist.active) { for (const c of Heist.civs || []) if (c && c.alive && c.pos) L.push(c); }
    for (const x of L) { if (!x.pos || x.dead) continue; const dx = x.pos.x - o.x, dz = x.pos.z - o.z, dy = x.pos.y - o.y; if (dx * dx + dz * dz > this.R * this.R || Math.abs(dy) > 26) continue; const q = this.breath(x, dt); out.push({ x, q, dx, dy, dz, d: Math.hypot(dx, dz) }); }
    for (const [x, q] of this.seen) if (now - q.at > 2500) this.seen.delete(x);
    return out;
  },
  fires(o) {
    const out = []; if (typeof Burn !== 'undefined' && Burn.patches) for (const P of Burn.patches) { const p = P.p || P.pos; if (p && Math.hypot(p.x - o.x, p.z - o.z) < this.R) out.push({ dx: p.x - o.x, dz: p.z - o.z, r: 4 }); }
    if (typeof Traffic !== 'undefined') for (const c of Traffic.cars) if (c.burnT > 0 && !c.disposed && Math.hypot(c.pos.x - o.x, c.pos.z - o.z) < this.R) out.push({ dx: c.pos.x - o.x, dz: c.pos.z - o.z, r: 6 });
    return out;
  },
  /* a soft ring of breath hanging where they are, seen through walls */
  tex() {
    if (this._t) return this._t; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const a = g.createRadialGradient(64, 64, 6, 64, 64, 62); a.addColorStop(0, 'rgba(255,255,255,0.55)'); a.addColorStop(0.3, 'rgba(255,255,255,0.2)'); a.addColorStop(0.62, 'rgba(255,255,255,0.06)'); a.addColorStop(0.8, 'rgba(255,255,255,0.34)'); a.addColorStop(0.9, 'rgba(255,255,255,0.12)'); a.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = a; g.fillRect(0, 0, 128, 128); return (this._t = new THREE.CanvasTexture(c));
  },
  marks(L, lock, on) {
    const t = performance.now() / 1000; let n = 0;
    if (on) for (const B of L) {
      if (n >= 22 || B.q.b < 0.06 || (B.d > 34 && B.x !== lock)) continue;
      let s = this.pool[n]; if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex(), transparent: true, depthTest: false, depthWrite: false })); s.userData.zg = true; s.renderOrder = 30; this.pool[n] = s; }
      if (s.parent !== R.scene) R.scene.add(s); n++;
      const me = B.x === lock, h = B.x.headPos ? B.x.headPos() : G3.head(B.x), br = 0.5 + 0.5 * Math.sin(t * (1.6 + B.q.b * 2.6) + B.q.ph);
      s.visible = true; s.position.copy(h); s.position.y -= 0.12; s.scale.setScalar((0.5 + B.q.b * 0.75) * (0.86 + br * 0.2) * (1 + B.d * 0.012)); s.material.color.set(me ? '#ff5a3c' : '#7dffb0'); s.material.opacity = (me ? 0.75 : 0.42) * (0.65 + br * 0.35) * clamp(1.25 - B.d / 40, 0.3, 1);
    }
    for (let i = n; i < this.pool.length; i++) this.pool[i].visible = false;
  },
  /* the little screen on its arm, by the right eye */
  el() {
    if (this._el) return this._el;
    document.head.append(h('style', {}, '#asRadar{position:fixed;right:26px;top:clamp(86px,15vh,150px);width:clamp(132px,25vh,204px);aspect-ratio:1;z-index:8;pointer-events:none;opacity:0;transform:translateX(30px) scale(.94);transition:opacity .25s,transform .3s}#asRadar.on{opacity:1;transform:none}#asRadar canvas{width:100%;height:100%;display:block}#asRadar i{position:absolute;right:-30px;top:47%;width:36px;height:12px;border-radius:4px;background:linear-gradient(#e7bd5c,#8d651b);box-shadow:0 2px 5px rgba(0,0,0,.5)}#asRadar b{position:absolute;left:0;right:0;bottom:-19px;text-align:center;font:800 11px Nunito,Arial,sans-serif;letter-spacing:.08em;color:#b9ffd2;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.7);white-space:nowrap}#asRadar.hot b{color:#ffb19f}#asWarn{position:fixed;left:50%;top:19%;transform:translateX(-50%);z-index:12;pointer-events:none;opacity:0;transition:opacity .3s;padding:8px 16px;background:rgba(40,8,8,.82);border:2px solid #d9a43a;color:#ffe9c9;font:800 14px Nunito,Arial,sans-serif;text-align:center;max-width:80vw}#asWarn.on{opacity:1}#asWarn small{display:block;font-weight:700;font-size:12px;color:#ffcf8a;margin-top:2px}'));
    const c = h('canvas', { width: 300, height: 300 }), lb = h('b'), el = h('div', { id: 'asRadar' }, h('i'), c, lb); document.body.append(el); this._el = { el, c, g: c.getContext('2d'), lb, s: '' }; return this._el;
  },
  show(on) { if (!on && !this._el) return; this.el().el.classList.toggle('on', !!on); },
  draw(L, F, o, yaw, lock, dt) {
    const E = this.el(), g = E.g, C = 150, RR = 128, k = RR / this.R, t = performance.now() / 1000; this.sweep = (this.sweep + dt * 1.7) % TAU;
    g.clearRect(0, 0, 300, 300); g.save();
    // brass rim and green glass
    g.beginPath(); g.arc(C, C, 147, 0, TAU); const rim = g.createLinearGradient(0, 0, 300, 300); rim.addColorStop(0, '#f2d27c'); rim.addColorStop(0.5, '#a8761f'); rim.addColorStop(1, '#e6bd5b'); g.fillStyle = rim; g.fill();
    g.beginPath(); g.arc(C, C, 134, 0, TAU); g.fillStyle = '#071a12'; g.fill(); g.clip();
    const gl = g.createRadialGradient(C, C - 30, 10, C, C, 140); gl.addColorStop(0, 'rgba(50,150,96,.5)'); gl.addColorStop(1, 'rgba(6,28,18,.15)'); g.fillStyle = gl; g.fillRect(0, 0, 300, 300);
    g.strokeStyle = 'rgba(125,255,176,.22)'; g.lineWidth = 1.6; for (const q of [0.33, 0.66, 1]) { g.beginPath(); g.arc(C, C, RR * q, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(C - RR, C); g.lineTo(C + RR, C); g.moveTo(C, C - RR); g.lineTo(C, C + RR); g.stroke();
    // the part you can see in front of you
    g.fillStyle = 'rgba(125,255,176,.07)'; g.beginPath(); g.moveTo(C, C); g.arc(C, C, RR, -Math.PI / 2 - 0.7, -Math.PI / 2 + 0.7); g.fill();
    // a hand going slowly round
    for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(150,255,190,${0.26 * (1 - i / 16)})`; g.lineWidth = 3; g.beginPath(); g.moveTo(C, C); const a = this.sweep - i * 0.045; g.lineTo(C + Math.cos(a) * RR, C + Math.sin(a) * RR); g.stroke(); }
    const cs = Math.cos(yaw), sn = Math.sin(yaw), at = (dx, dz) => [C + (dx * cs - dz * sn) * k, C + (dx * sn + dz * cs) * k];
    for (const f of F) { const [x, y] = at(f.dx, f.dz), r = f.r * k * (1 + 0.08 * Math.sin(t * 2.2 + f.dx)), q = g.createRadialGradient(x, y, 0, x, y, r * 1.6); q.addColorStop(0, 'rgba(255,190,90,.75)'); q.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 1.6, 0, TAU); g.fill(); }
    let n = 0;
    for (const B of L) {
      if (B.q.b < 0.06) continue; n++; const [x, y] = at(B.dx, B.dz), me = B.x === lock, br = 0.5 + 0.5 * Math.sin(t * (1.6 + B.q.b * 2.6) + B.q.ph), r = (5 + B.q.b * 13) * (0.85 + br * 0.25), c = me ? '255,110,80' : G3.isP(B.x) ? '255,214,120' : '140,255,180';
      const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},.98)`); q.addColorStop(0.45, `rgba(${c},.6)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      // above or below you
      if (Math.abs(B.dy) > 2.4) { g.fillStyle = `rgba(${c},.95)`; g.beginPath(); const s = B.dy > 0 ? -1 : 1; g.moveTo(x - 5, y + s * (r * 0.6 + 3)); g.lineTo(x + 5, y + s * (r * 0.6 + 3)); g.lineTo(x, y + s * (r * 0.6 + 11)); g.fill(); }
      if (me) { g.strokeStyle = '#ff7a5a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 4; i++) { const a = t * 1.4 + i * TAU / 4; g.moveTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); g.arc(x, y, 17, a, a + 0.9); } g.stroke(); }
    }
    g.fillStyle = '#fff3cf'; g.beginPath(); g.moveTo(C, C - 8); g.lineTo(C + 6, C + 6); g.lineTo(C, C + 3); g.lineTo(C - 6, C + 6); g.fill();
    g.restore(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(C, C, 134, 0, TAU); g.stroke();
    const lk = lock && L.find(B => B.x === lock), s = lk ? `TRACKING · ${Math.round(lk.d)} m` : n ? `${n} BREATHING` : 'NO BREATH'; if (E.s !== s) { E.s = s; E.lb.textContent = s; } E.el.classList.toggle('hot', !!lk);
  },
  warn(n) {
    if (!this._w) { if (!n) return; this.el(); this._w = h('div', { id: 'asWarn' }); document.body.append(this._w); }
    if (n) { this._w.innerHTML = ''; this._w.append(`${n}'s plane is following your breath`, h('small', {}, 'Crouch and keep still to lose it')); } this._w.classList.toggle('on', !!n);
  },
  clear() { for (const s of this.pool) { if (s.parent) s.parent.remove(s); } this.seen.clear(); this.show(false); this.warn(''); }
};

/* ======================= the engine you can hear ======================= */
const ASnd = {
  m: new Map(),
  set(key, p, fast = 0, vol = 1) {
    const C = Sfx.ctx; if (!C) return; let q = this.m.get(key);
    if (!q) {
      if (this.m.size > 3) return; const o = C.createOscillator(), o2 = C.createOscillator(), f = C.createBiquadFilter(), g = C.createGain(), l = C.createOscillator(), lg = C.createGain();
      o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 92; o2.frequency.value = 46.5; f.type = 'lowpass'; f.frequency.value = 620; f.Q.value = 1.2; g.gain.value = 0; l.frequency.value = 23; lg.gain.value = 9; l.connect(lg); lg.connect(o.frequency); o.connect(f); o2.connect(f); f.connect(g); g.connect(Sfx.master); o.start(); o2.start(); l.start();
      q = { o, o2, f, g, l, at: 0 }; this.m.set(key, q);
    }
    q.at = performance.now(); const t = C.currentTime, k = Sfx.distGain(p); q.g.gain.setTargetAtTime(0.034 * vol * k * k * (0.7 + fast * 0.6), t, 0.08); q.o.frequency.setTargetAtTime(86 + fast * 58, t, 0.12); q.o2.frequency.setTargetAtTime(43 + fast * 29, t, 0.12); q.f.frequency.setTargetAtTime(480 + fast * 700, t, 0.12);
  },
  drop(key) { const q = this.m.get(key); if (!q) return; this.m.delete(key); try { const t = Sfx.ctx.currentTime; q.g.gain.setTargetAtTime(0, t, 0.06); for (const o of [q.o, q.o2, q.l]) o.stop(t + 0.5); } catch (e) { } },
  update() { const now = performance.now(); for (const [k, q] of this.m) if (now - q.at > 400) this.drop(k); },
  gun(p) { const k = Sfx.distGain(p); Sfx.noise({ type: 'bandpass', freq: 2600, sweep: 900, q: 0.7, gain: 0.3 * k, dur: 0.06 }); Sfx.tone({ freq: 210, to: 90, gain: 0.16 * k, dur: 0.05 }); }
};

/* ======================= telling the others ======================= */
const ANet = {
  KEYS: ['asb', 'asw'],
  send(d) { if (Coop.live()) Coop.emit('fx', d); else if (typeof Heist !== 'undefined' && Heist.active && !Heist.solo) Net.pemit('fx', d); },
  recv(d, remotes, me, peer) {
    const ok = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
    if (d.k === 'asb') { if (!ok(d.p) || !ok(d.v)) return; const p = V3(...d.p), v = V3(...d.v); if (p.distanceTo(Player.pos) > 160 || v.length() > 60) return; ABomb.drop(p, v, false); }
    else if (d.k === 'asw' && d.to === me) { const rp = remotes && remotes.get(peer); if (d.on) { ASK.hunted = { peer, n: (rp && rp.n) || 'Someone', t: 14 }; Sfx.tone({ freq: 720, to: 980, type: 'triangle', gain: 0.08, dur: 0.2 }); } else if (ASK.hunted && ASK.hunted.peer === peer) ASK.hunted = null; }
  }
};

/* ---- the bomb, falling ---- */
const ABomb = {
  list: [],
  drop(p, v, mine, mul = 1) {
    const X = ASM.mats('as', null), g = ASM.bomb(X); g.position.copy(p); g.scale.setScalar(1.5); g.userData.zg = true; R.scene.add(g); this.list.push({ g, v: v.clone(), t: 0, mine, mul });
    Sfx.tone({ freq: 1500, to: 380, type: 'sine', gain: 0.07 * Sfx.distGain(p), dur: 0.55 }); Sfx.noise({ type: 'bandpass', freq: 1800, q: 2, gain: 0.14 * Sfx.distGain(p), dur: 0.06 });
  },
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i], p = b.g.position; b.t += dt; b.v.y -= 17 * dt; const L = b.v.length() * dt, d = b.v.clone().normalize(), w = PSweep.world(p, d, L + 0.08), h0 = b.mine ? PSweep.body(p, d, L + 0.08, 0.16) : null, fy = floorUnder(p.clone().add(V3(0, 0.3, 0)));
      let at = null; if (h0 && (!w || h0.t < w.t)) at = h0.p; else if (w) at = w.p.clone().addScaledVector(w.n, 0.12); else if (p.y - L < fy + 0.05 && b.v.y < 0) at = V3(p.x, fy + 0.1, p.z); else if (b.t > 4) at = p.clone();
      if (at) { if (b.g.parent) b.g.parent.remove(b.g); this.list.splice(i, 1); if (b.mine) this.burst(at); continue; }
      p.addScaledVector(b.v, dt); b.g.lookAt(p.clone().add(b.v));
    }
  },
  /* StandCtl.boom does the damage and tells everyone in Oahu */
  burst(p) { StandCtl.boom(p); FX.ring(p.clone(), '#ffb347', 4.4, 0.5); Player.kick -= clamp(0.05 - p.distanceTo(Player.pos) * 0.002, 0, 0.05); },
  clear() { for (const b of this.list) if (b.g.parent) b.g.parent.remove(b.g); this.list.length = 0; }
};

/* ======================= the kit ======================= */
const ASK = {
  act: 0, p: null, d: null, roll: 0, sp: 0, mode: null, M: null, heat: 0, shotT: 0, gi: 0, told: {}, hunted: null, bombT: 0, land: 0, L: [], F: [], rT: 0, orb: 0,
  keys: [['M1', 'Wing guns'], ['1', 'Bomb run'], ['2', 'Hunt by breath'], ['3', 'Take the stick'], ['4', 'VOLA VOLA VOLA'], ['R', 'Return']],
  ckeys: [],
  reset() { if (this.mode === 'fly') this.endFly(true); if (this.mode === 'hunt') this.endHunt(); if (this.mode === 'rush') this.endRush(false); this.mode = null; this.M = null; this.act = 0; this.p = null; this.land = 0; ASR.show(false); ASR.marks([], null, false); },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const m = this.mode, M = this.M;
    return [['M1', m === 'hunt' ? 'It is out hunting' : 'Wing guns · hold', 0, 1], ['1', m === 'fly' || m === 'hunt' ? 'Drop the bomb' : 'Bomb run', cd.asb, 11], ['2', m === 'hunt' ? `Call it back · ${Math.max(0, M.dur - M.t).toFixed(1)}s` : 'Hunt by breath', m === 'hunt' ? 0 : cd.ash, 15], ['3', m === 'fly' ? `Let go · ${Math.max(0, M.dur - M.t).toFixed(1)}s` : 'Take the stick', m === 'fly' ? 0 : cd.asf, 16], ['4', 'VOLA VOLA VOLA', m === 'rush' ? 0 : cd.asr, 24]];
  },
  busy() { return !!this.mode; },
  tell(k, s, ms = 3800) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  battle(dt) {
    const cd = StandCtl.cd, m = this.mode, no = () => Sfx.deny();
    if (Input.pressed('Ability1')) { if ((cd.asb || 0) > 0 || (m && m !== 'fly' && m !== 'hunt')) no(); else if (m === 'fly') this.letGo(); else if (m === 'hunt') this.M.wantBomb = true; else this.startBomb(); }
    if (Input.pressed('Ability2')) { if (m === 'hunt') this.endHunt(); else if (m || (cd.ash || 0) > 0) no(); else this.startHunt(); }
    if (Input.pressed('Ability3')) { if (m === 'fly') this.endFly(); else if (m || (cd.asf || 0) > 0) no(); else this.startFly(); }
    if (Input.pressed('Ability4')) { if (m || (cd.asr || 0) > 0) no(); else this.startRush(); }
  },
  tick(dt) { StandCtl.act = this.act = this.mode === 'fly' ? 4 : this.mode === 'rush' ? 5 : this.mode === 'hunt' ? 3 : this.mode === 'bomb' ? 2 : this.firing ? 1 : 0; },
  always(dt) {
    ABomb.update(dt); ASnd.update();
    if (this.hunted) { const H = this.hunted; H.t -= dt; if (H.t <= 0 || Player.downed) this.hunted = null; } ASR.warn(this.hunted ? this.hunted.n : '');
    if (!StandCtl.summoned || StandCtl.id !== 'as') { if (this.p || this.mode) this.reset(); return; }
    if (this.bombT > 0) this.bombT -= dt;
  },
  casing() { },
  iframes() { return this.mode === 'rush'; },
  onDamage(d, from) {
    if (this.iframes()) { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; }
    if (d > 0 && this.mode === 'fly' && this.M.t > 0.3) { const M = this.M; M.hurt = (M.hurt || 0) + d; if (M.hurt >= 26) { this.endFly(); UI.toast('You took too many hits. Back in your own body.', '', 1700); } else if (!M.warned) { M.warned = true; UI.toast('Someone is hitting your body!', '', 1400); } }
    return d;
  },
  preMove() { const P = Player; if (this.mode === 'fly' || this.mode === 'rush') { P.vel.x = 0; P.vel.z = 0; if (P.vel.y > 0) P.vel.y = 0; } },

  /* ---------------- flying ---------------- */
  /* one step of real flight toward g: it turns, it banks, it doesn't go through walls */
  fly(g, dt, speed, turn = 5) {
    const p = this.p, d = this.d, want = g.clone().sub(p), L = want.length(); if (L > 1e-3) want.divideScalar(L); else want.copy(d);
    const a = Math.acos(clamp(d.dot(want), -1, 1)), k = a < 1e-3 ? 1 : Math.min(1, turn * dt / a), y0 = Math.atan2(d.x, d.z);
    if (a > 3.05) d.add(V3(-d.z, 0.1, d.x).multiplyScalar(0.2)); d.lerp(want, k).normalize();
    let dy = Math.atan2(d.x, d.z) - y0; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU;
    this.roll = damp(this.roll, clamp(-dy / Math.max(dt, 1e-3) * 0.3, -1.25, 1.25), 7, dt); this.sp = damp(this.sp, speed, 4, dt); this.go(d, this.sp * dt); return L;
  },
  go(d, len) {
    const p = this.p; let hit = null;
    for (let i = 0; i < 3 && len > 1e-4; i++) { const w = PSweep.world(p, d, len + 0.28); if (!w) { p.addScaledVector(d, len); break; } hit = w; const st = Math.max(0, w.t - 0.28); p.addScaledVector(d, Math.min(st, len)); len -= st; const n = w.n, v = d.dot(n); if (v < 0) d.addScaledVector(n, -v * 1.15).normalize(); p.addScaledVector(n, 0.02); }
    const fy = floorUnder(p.clone().add(V3(0, 0.4, 0))); if (p.y < fy + 0.3 && this.mode !== 'land') { p.y = fy + 0.3; if (d.y < 0) { d.y = 0.06; d.normalize(); } } return hit;
  },
  /* where it waits: circling over your head */
  home(dt) { this.orb = (this.orb + dt * 1.75) % TAU; const P = Player.pos, c = this.ceil(P); return { c: V3(P.x, P.y + c, P.z), g: V3(P.x + Math.cos(this.orb) * 1.05, P.y + c + Math.sin(this.orb * 2) * 0.1, P.z + Math.sin(this.orb) * 1.05) }; },
  ceil(p) { if ((this._cT = (this._cT || 0) - 1) <= 0) { this._cT = 12; const w = PSweep.world(p.clone().add(V3(0, 1.2, 0)), V3(0, 1, 0), 2.2); this._c = w ? clamp(1.2 + w.t - 0.35, 1.5, 2.45) : 2.45; } return this._c; },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return; const P = Player; dt = Math.min(dt, 0.05);
    if (!this.p) { const f = S.fwd(); this.p = P.pos.clone().add(V3(0, 1.5, 0)).addScaledVector(f, 0.6); this.d = f.clone(); this.sp = 6; this.tell('radar', 'The screen on the right shows everyone who is breathing, even through walls.'); }
    this.firing = false;
    const M = this.M, md = this.mode, tgt = Input.mouse.l && SK.ctl() && !md && !P.holdFire;
    if (md === 'fly') this.tickFly(dt); else if (md === 'hunt') this.tickHunt(dt); else if (md === 'bomb') this.tickBomb(dt); else if (md === 'rush') this.tickRush(dt);
    else if (tgt) {
      // guns: it drops to your shoulder and points where you look
      const f = P.forward(), ff = S.fwd(), r = SK.right(ff), A = PSweep.aim(70), to = P.pos.clone().addScaledVector(ff, 1.25).addScaledVector(r, 0.86); to.y += 1.84 + Math.max(-0.5, f.y * 0.8);
      const w = PSweep.world(P.pos.clone().add(V3(0, 1.6, 0)), to.clone().sub(P.pos).setY(0).normalize(), 1.8); if (w) to.addScaledVector(ff, -1);
      this.p.lerp(to, 1 - Math.exp(-13 * dt)); this.d.lerp(A.p.clone().sub(this.p).normalize(), 1 - Math.exp(-18 * dt)).normalize(); this.roll = damp(this.roll, Math.sin(S.t * 3) * 0.05, 8, dt); this.sp = 3;
      if (this.p.distanceTo(to) < 1.1) this.shoot(A.p, dt, 0.1, 5.2);
    } else { const H = this.home(dt), L = this.p.distanceTo(H.c); if (L > 3.2) this.fly(H.c, dt, clamp(L * 2.2, 8, 24), 7); else { const b = this.p.clone(); this.p.lerp(H.g, 1 - Math.exp(-4.2 * dt)); const v = this.p.clone().sub(b); if (v.lengthSq() > 1e-7) { v.normalize(); this.d.lerp(v, 1 - Math.exp(-7 * dt)).normalize(); } this.roll = damp(this.roll, 0.42, 4, dt); this.sp = 4; } if (L > 60) { this.p.copy(H.c); } }
    if (!this.p || !S.model) return;
    // it's a toy up close, but it swells when it goes off to fight, so you can see what it's doing
    this.big = damp(this.big || 1, md === 'rush' ? (M && M.ph === 'home' ? 1 : 1.75) : md === 'hunt' || md === 'bomb' ? 1.5 : 1, 5, dt); const sc = Math.min(1, 0.01 + S.t * 4) * this.big; m.root.position.copy(this.p); m.root.scale.setScalar(sc); m.root.rotation.set(0, Math.atan2(this.d.x, this.d.z), 0); m.root.visible = true;
    const fast = clamp((this.sp - 4) / 12, 0, 1); ASM.pose(m, S.t, dt, { roll: this.roll, pitch: -Math.asin(clamp(this.d.y, -1, 1)), fast, bomb: (S.cd.asb || 0) <= 0, gear: this.mode === 'rush' && M && M.ph === 'home' ? 1 : undefined });
    ASnd.set('me', this.p, fast, this.mode === 'fly' ? 1.1 : this.mode ? 1 : 0.55);
    // the radar, a few times a second
    const o = this.mode === 'fly' ? this.p : P.pos; this.rT -= dt; this.rAcc = (this.rAcc || 0) + dt; if (this.rT <= 0) { this.rT = 0.05; this.L = ASR.list(o, this.rAcc); this.rAcc = 0; this.fT = (this.fT || 0) - 1; if (this.fT <= 0) { this.fT = 8; this.F = ASR.fires(P.pos); } const hud = $('#hud'), on = !(hud && hud.hidden); ASR.show(on); if (on) ASR.draw(this.L, this.F, o, P.yaw, this.lock(), 0.05); }
    for (const B of this.L) if (B.x.dead) B.q.b = 0; ASR.marks(this.L, this.lock(), true);
  },
  lock() { return this.mode === 'hunt' && this.M ? this.M.x : this.mode === 'rush' && this.M ? this.M.x : null; },
  pose() { },
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm || !vm.R) return; const fl = this.mode === 'fly'; vm.root.visible = !fl; if (fl) return;
    const P = Player, t = S.t, intro = clamp(t * 4, 0, 1), M = this.M, up = M && M.ph === 'home' ? ZG.sm(clamp(M.pt / 0.35, 0, 1)) * (1 - ZG.sm(clamp((M.pt - 1.15) / 0.3, 0, 1))) : 0;
    for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) armSet(a, P.sway.x - s * up * 0.04, Math.sin(t * 2.2 + s) * 0.01 - P.sway.y - (1 - intro) * 0.4 - up * 0.03, -up * 0.1, up * 0.1, -s * up * 0.12, 0);
  },

  /* ---------------- guns ---------------- */
  muzzle(i) { const m = StandCtl.model, g = m && m.guns[i & 1]; if (!g) return this.p.clone(); g.updateWorldMatrix(true, false); return V3().setFromMatrixPosition(g.matrixWorld); },
  shoot(at, dt, gap, dmg, spread = 0.012) {
    this.firing = true; this.at = at; this.shotT -= dt; let n = 0;
    while (this.shotT <= 0 && n < 3) {
      n++; this.shotT += gap; const a = this.muzzle(this.gi++), d = at.clone().sub(a).normalize(); d.x += rand(-spread, spread); d.y += rand(-spread, spread); d.z += rand(-spread, spread); d.normalize();
      // start just behind the wing, so someone right in front of the plane is hit too
      this._auto = this.mode === 'hunt'; try { Combat.playerShot(a, d, dmg * Player.dmgMul, a); } finally { this._auto = false; } if (this.gi % 2) { ASnd.gun(a); if (this.mode !== 'fly') Player.kick -= 0.0012; } this.flash(a, d);
    }
    if (this.shotT < 0) this.shotT = 0; if ((this.nT = (this.nT || 0) - dt) <= 0) { this.nT = 0.5; StandCtl.noise(); }
  },
  flash(a, d) { const s = new THREE.Mesh(FX.geo.spark, FX.mat('#ffd98a', true)); s.position.copy(a).addScaledVector(d, 0.06); s.lookAt(a.clone().addScaledVector(d, 2)); s.scale.set(1.6, 1.6, 1.5); FX.add(s, 0.05, () => { }); },

  /* ---------------- 1: the bomb run ---------------- */
  spot() { const A = PSweep.aim(48); if (A.x) return { p: A.x.pos.clone(), x: A.x }; const p = A.p.clone(); if (A.wall && Math.abs(A.wall.n.y) < 0.5) p.addScaledVector(A.wall.n, 0.5); p.y = Math.min(p.y, floorUnder(p.clone().add(V3(0, 0.2, 0)))) ; return { p: Number.isFinite(p.y) ? p : A.p.clone() }; },
  startBomb() { const T = this.spot(); if (T.p.distanceTo(Player.pos) < 3) { Sfx.deny(); UI.toast('Too close. Aim further away.', '', 1500); return; } this.mode = 'bomb'; this.M = { t: 0, x: T.x || null, p: T.p, h: this.over(T.p) }; StandCtl.cd.asb = 0; Sfx.whoosh(); FX.ring(T.p.clone().add(V3(0, 0.06, 0)), '#ff7a5a', 2.2, 0.7); StandCtl.noise(); },
  over(p) { const w = PSweep.world(p.clone().add(V3(0, 0.5, 0)), V3(0, 1, 0), 4.2); return w ? Math.max(1.1, 0.5 + w.t - 0.45) : 4.2; },
  tickBomb(dt) {
    const M = this.M; M.t += dt; if (M.x && !M.x.dead) M.p.copy(M.x.pos);
    const g = M.p.clone(); g.y += M.h; if (M.out) { this.fly(M.out, dt, 18, 5); if (M.t > M.outT + 0.6) { this.mode = null; this.M = null; } return; }
    const dx = Math.hypot(g.x - this.p.x, g.z - this.p.z), hh = Math.max(0.6, this.p.y - M.p.y), tf = Math.sqrt(2 * hh / 17); this.fly(g, dt, 20, 8);
    if (dx < Math.max(1.2, this.sp * tf * 0.75) || M.t > 3.2) { this.release(M.p, tf); M.out = this.p.clone().addScaledVector(this.d, 8).add(V3(0, 4, 0)); M.outT = M.t; }
  },
  /* let the bomb go so it lands on p (or just straight down and ahead) */
  release(p, tf) {
    const a = this.p.clone().add(V3(0, -0.2, 0)), v = p ? V3((p.x - a.x) / tf, 0, (p.z - a.z) / tf) : this.d.clone().multiplyScalar(this.sp * 0.8); if (v.length() > 26) v.setLength(26); if (!p && v.y > 0) v.y = 0;
    StandCtl.cd.asb = 11; ABomb.drop(a, v, true); ANet.send({ k: 'asb', p: a.toArray().map(q => +q.toFixed(2)), v: v.toArray().map(q => +q.toFixed(2)) });
  },
  letGo() { this.release(null, 1); Player.kick -= 0.01; },

  /* ---------------- 2: hunting by breath ---------------- */
  startHunt() {
    const o = R.camera.position, f = Player.forward(); let best = null, bs = 1e9;
    for (const B of this.L) { if (B.x.dead || B.q.b < 0.06 || !(B.x.hit || G3.isP(B.x)) || (typeof Civilian !== 'undefined' && B.x instanceof Civilian)) continue; const c = G3.chest(B.x).sub(o), d = c.length(), a = Math.acos(clamp(c.divideScalar(d || 1).dot(f), -1, 1)), s = a < 0.45 ? a * 14 + d * 0.12 : 20 + a * 6 + d * 0.5; if (s < bs) { bs = s; best = B; } }
    if (!best) { Sfx.deny(); UI.toast('It can\'t smell anyone breathing nearby.', '', 1800); return; }
    const x = best.x; this.mode = 'hunt'; this.M = { x, t: 0, dur: 11, trail: [], tT: 0, lostT: 0, brk: 0, stuck: 0, last: this.p.clone() }; StandCtl.cd.ash = 15; StandCtl.noise(); Sfx.tone({ freq: 620, to: 930, type: 'triangle', gain: 0.08, dur: 0.16 }); Sfx.tone({ freq: 930, type: 'triangle', gain: 0.08, dur: 0.14, delay: 0.17 });
    FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'LOCKED ON', '#ff9a7a', 0.3, 1); this.tell('hunt', 'It follows their breath by itself. Press 1 to drop the bomb on them, 2 to call it back.');
    if (G3.isP(x)) ANet.send({ k: 'asw', to: x.peer, on: 1 });
  },
  endHunt(why) { const M = this.M; this.mode = null; this.M = null; if (M && M.x && G3.isP(M.x)) ANet.send({ k: 'asw', to: M.x.peer, on: 0 }); if (why) UI.toast(why, '', 1700); },
  tickHunt(dt) {
    const M = this.M, x = M.x; M.t += dt; if (M.t > M.dur) return this.endHunt(); if (!x || x.dead || !x.pos) return this.endHunt(x && x.dead ? 'They stopped breathing.' : 'It lost them.');
    if (x.pos.distanceTo(Player.pos) > 75) return this.endHunt('Too far. It turned back.');
    const q = ASR.breath(x, 0), c = G3.chest(x); if (q.b < 0.06) { M.lostT += dt; if (M.lostT > 1.1) return this.endHunt('They are holding their breath. It lost them.'); } else M.lostT = 0;
    // the trail of breath they leave behind them
    if ((M.tT -= dt) <= 0) { M.tT = 0.22; const L = M.trail[M.trail.length - 1]; if (!L || L.distanceTo(c) > 0.7) { M.trail.push(c.clone()); if (M.trail.length > 90) M.trail.shift(); } if (Math.random() < 0.8) FX.puff(c.clone().add(V3(0, 0.35, 0)), '#9dffc4', 0.28, 1.1); }
    // are they under a roof? then it stays low and close, and comes through the wall sooner
    if ((M.inT = (M.inT || 0) - dt) <= 0) { M.inT = 0.4; M.inside = !!PSweep.world(c, V3(0, 1, 0), 7); }
    const see = a => losClear(this.p, a), clear = see(c), D = this.p.distanceTo(c); let g, sp = 15, tr = 6;
    if (M.brk > 0) { M.brk -= dt; g = M.away; sp = 17; tr = 5; if (this.p.distanceTo(g) < 1) M.brk = 0; }
    else if (clear) { g = c.clone().add(V3(0, D > 5 ? 0.9 : 0.15, 0)); tr = 7.5; M.trail.length = Math.min(M.trail.length, 90); M.i = M.trail.length; if (D < 1.7) { const u = this.over(x.pos), a = rand(-1.1, 1.1), f = this.d.clone().setY(0).normalize().applyAxisAngle(V3(0, 1, 0), a); M.brk = rand(0.5, 0.85); const aw = PSweep.world(c, f, 7); M.away = c.clone().addScaledVector(f, aw ? Math.max(1.2, aw.t - 0.5) : 6.5); M.away.y = x.pos.y + u * rand(0.75, 1); } }
    else {
      // follow the trail: head for the newest bit of it that can be seen from here
      g = null; for (let i = M.trail.length - 1; i >= 0; i--) if (see(M.trail[i])) { g = M.trail[i]; break; }
      if (g && this.p.distanceTo(g) < 0.7) g = null;
      if (!g) {
        sp = 14; tr = 8; const nav = World.cur && World.cur.nav;
        if (nav && nav.next) { const w = nav.next(V3(this.p.x, floorUnder(this.p.clone().add(V3(0, 0.2, 0))), this.p.z), x.pos); if (w) g = V3(w.x, w.y + 1.35, w.z); if (g && this.p.distanceTo(g) < 0.5) g = null; }
        if (!g && M.inside) { g = V3(c.x, this.p.y + (c.y + 0.5 - this.p.y) * 0.4, c.z); sp = 15; }
        if (!g) {
          // over the top: how high is whatever stands between here and there?
          if ((M.altT = (M.altT || 0) - dt) <= 0) { M.altT = 0.35; const dh = V3(c.x - this.p.x, 0, c.z - this.p.z), L = dh.length(); let h = Math.max(c.y + 0.6, 2); if (L > 0.5) { dh.divideScalar(L); for (let i = 0; i < 14; i++) { const w = PSweep.world(V3(this.p.x, h, this.p.z), dh, L); if (!w) break; h = w.b.max.y + 1; } } M.alt = Math.min(h, x.pos.y + 45); }
          g = this.p.y < M.alt - 0.5 ? V3(this.p.x + (c.x - this.p.x) * 0.06, this.p.y + 4, this.p.z + (c.z - this.p.z) * 0.06) : V3(c.x, M.alt, c.z); sp = 19;
        }
      } else { sp = 14; tr = 10; }
    }
    this.fly(g, dt, sp, tr);
    // it can't get there: it comes out of the wall on their side (it is a Stand, after all)
    M.blind = clear ? 0 : (M.blind || 0) + dt;
    if (this.p.distanceTo(M.last) > 1.2 && M.blind < (M.inside ? 0.9 : 2.6)) { M.last.copy(this.p); M.stuck = 0; } else if ((M.stuck += dt) > (M.blind >= (M.inside ? 0.9 : 2.6) ? 0 : 1.2)) { M.stuck = 0; M.blind = 0; const a = c.clone().add(V3(0, 0.7, 0)), v = this.p.clone().sub(a).setY(0).normalize(), w = PSweep.world(a, v, 3.5); FX.puff(this.p.clone(), '#c9ced6', 0.6, 0.5); this.p.copy(a).addScaledVector(v, w ? Math.max(0.2, w.t - 0.4) : 3.5); FX.puff(this.p.clone(), '#c9ced6', 0.6, 0.5); M.last.copy(this.p); }
    if (clear && D < 20 && this.d.dot(c.clone().sub(this.p).normalize()) > 0.86) this.shoot(c, dt, 0.1, G3.isP(x) ? 3.6 : 5.5, 0.03);
    if (M.wantBomb && (StandCtl.cd.asb || 0) <= 0 && clear && Math.hypot(c.x - this.p.x, c.z - this.p.z) < 5) { M.wantBomb = false; this.release(x.pos, Math.sqrt(2 * Math.max(0.6, this.p.y - x.pos.y) / 17)); }
  },

  /* ---------------- 3: you fly it ---------------- */
  startFly() {
    if (typeof OpenWorld !== 'undefined' && OpenWorld.car) { Sfx.deny(); return; }
    const P = Player; this.mode = 'fly'; this.M = { t: 0, dur: 12, yaw: P.yaw, pitch: P.pitch, body: null, cam: R.camera.position.clone(), vel: 12, far: 0 }; StandCtl.cd.asf = 16; P.camLock = true; P.pitch = clamp(P.pitch + 0.08, -0.3, 0.5); this.d.copy(P.forward()); Sfx.whoosh(); StandCtl.noise();
    // me, standing there with my arms out
    try { const hum = makePlayerAvatar(Save.data.ap, {}); hum.root.position.copy(P.pos); hum.root.rotation.y = P.yaw + Math.PI; hum.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); R.scene.add(hum.root); this.M.body = hum; ASK.arms(hum, 0); } catch (e) { }
    this.tell('fly', 'Steer with the mouse. W faster, S slower. Click for guns, 1 for the bomb, 3 to let go.');
  },
  /* steering it with your arms held out like wings */
  arms(hum, roll) { hum.resetPose(); hum.set({ shL: [-0.15, 0, 1.42 + roll * 0.4], elL: [-0.12, 0, 0], shR: [-0.15, 0, -1.42 + roll * 0.4], elR: [-0.12, 0, 0], spine: [0.1, 0, roll * 0.16], head: [0, 0, roll * 0.12] }); },
  tickFly(dt) {
    const M = this.M, P = Player; M.t += dt; if (M.t > M.dur || P.downed || (typeof OpenWorld !== 'undefined' && OpenWorld.car)) { this.endFly(); return; }
    const want = Input.held('KeyW') || Input.held('ShiftLeft') ? 21 : Input.held('KeyS') ? 6.5 : 13; M.vel = damp(M.vel, want, 3, dt); const y0 = Math.atan2(this.d.x, this.d.z), f = P.forward();
    // too far from your body: it won't go on
    const away = this.p.clone().sub(P.pos), D = away.length(); if (D > 68) { if (!M.far) { M.far = 1; UI.toast('That\'s as far as it goes.', '', 1400); } const o = away.normalize(), v = f.dot(o); if (v > 0) f.addScaledVector(o, -v * clamp((D - 68) / 6, 0, 1)); if (f.lengthSq() < 0.01) f.set(0, 0.2, 0); f.normalize(); } else if (D < 60) M.far = 0;
    this.d.lerp(f, 1 - Math.exp(-6 * dt)).normalize(); let dy = Math.atan2(this.d.x, this.d.z) - y0; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU; this.roll = damp(this.roll, clamp(-dy / Math.max(dt, 1e-3) * 0.34, -1.15, 1.15), 6, dt); this.sp = M.vel;
    const dir = this.d.clone(), w = this.go(dir, this.sp * dt); if (w) { this.d.lerp(dir, 0.6).normalize(); M.vel *= 0.82; if (!M.bump || SK.t - M.bump > 0.4) { M.bump = SK.t; Sfx.punch(this.p); FX.particles(this.p.clone(), 5, FX.geo.spark, FX.mat('#ffd36b', true), 3, 0.25); } }
    // the propeller cuts whoever it flies into
    if ((M.cutT = (M.cutT || 0) - dt) <= 0) for (const x of G3.near(this.p.clone().add(V3(0, -1.1, 0)), 1.0)) { M.cutT = 0.45; G3.hurt(x, 14, { stun: 0.4, dir: this.d.clone(), force: 4 }); Sfx.noise({ type: 'bandpass', freq: 2100, q: 3, gain: 0.3, dur: 0.16 }); FX.particles(G3.chest(x), 8, FX.geo.spark, FX.mat('#ffd36b', true), 4, 0.3); break; }
    if (Input.mouse.l && M.t > 0.25) { const o = R.camera.position.clone(), fw = P.forward(), c = PSweep.world(o, fw, 70), b = PSweep.body(o.clone().addScaledVector(fw, 1.1), fw, (c ? c.t : 70) - 1.1, 0.12); this.shoot(b ? b.p : c ? c.p : o.addScaledVector(fw, 70), dt, 0.085, 4.6, 0.01); }
    // the view rides behind it
    const fw = P.forward(), back = this.p.clone().add(V3(0, 0.34, 0)), u = PSweep.world(back, fw.clone().negate(), 1.75), to = back.addScaledVector(fw, -(u ? Math.max(0.25, u.t - 0.2) : 1.55)); M.cam.lerp(to, 1 - Math.exp(-(M.t < 0.5 ? 7 : 22) * dt)); R.camera.position.copy(M.cam); R.camera.rotation.set(clamp(P.pitch + P.kick, -1.5, 1.5), P.yaw, this.roll * 0.14);
    if (M.body) { M.body.root.position.copy(P.pos); this.arms(M.body, this.roll); }
  },
  endFly(quiet) { const M = this.M; this.mode = null; this.M = null; if (!M) return; const P = Player; P.camLock = false; P.yaw = M.yaw; P.pitch = M.pitch; if (M.body && M.body.root.parent) { M.body.root.parent.remove(M.body.root); if (M.body.dispose) M.body.dispose(); } if (StandCtl.vm && StandCtl.vm.root) StandCtl.vm.root.visible = true; if (!quiet) Sfx.whoosh(); },

  /* ---------------- 4: VOLA VOLA VOLA ---------------- */
  startRush() {
    let x = PSweep.aim(24).x || G3.cone(18, 0.86)[0]; if (!x || x.pos.distanceTo(Player.pos) < 1.2) x = x || G3.cone(6, 0.5)[0]; if (!x) { Sfx.deny(); UI.toast('Aim at someone first.', '', 1600); return; }
    const f = x.pos.clone().sub(Player.pos).setY(0); if (f.lengthSq() < 0.01) f.copy(StandCtl.fwd()); f.normalize();
    StandCtl.cd.asr = 24; this.mode = 'rush'; this.M = { x, t: 0, pt: 0, ph: 'in', f, at: x.pos.clone(), n: 0, back: 0 }; StandCtl.noise(); Sfx.whoosh(); FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'VOLA VOLA VOLA', '#ffd36b', 0.3, 1.4);
  },
  hold() { const M = this.M, x = M.x; if (x && !x.dead) { const p = M.at.clone(); p.y = x.pos.y; G3.hold(x, p, Math.atan2(-M.f.x, -M.f.z), 0.5, 'contort'); } },
  tickRush(dt) {
    const M = this.M, x = M.x, f = M.f, r = V3(-f.z, 0, f.x); M.t += dt; M.pt += dt; const gone = !x || x.dead, ph = p => { M.ph = p; M.pt = 0; };
    if (M.ph === 'in' || M.ph === 'vola') {
      if (gone) ph('home');
      else {
        // it hangs in the air in front of them and empties both guns, pushing them back
        const c = G3.chest(x), to = M.at.clone().addScaledVector(f, -2.5).addScaledVector(r, Math.sin(M.t * 5) * 0.35); to.y = x.pos.y + 1.45 + Math.sin(M.t * 7) * 0.12; const L = this.p.distanceTo(to);
        if (M.ph === 'in') { this.fly(to, dt, 34, 14); if (L < 1.4 || M.pt > 1.1) ph('vola'); if (x.pos.distanceTo(Player.pos) < 24) this.hold(); }
        else {
          this.p.lerp(to, 1 - Math.exp(-16 * dt)); this.d.lerp(c.clone().sub(this.p).normalize(), 1 - Math.exp(-20 * dt)).normalize(); this.roll = damp(this.roll, Math.sin(M.t * 5) * -0.3, 8, dt); this.sp = 8; this.firing = true; this.at = c;
          const w = PSweep.world(x.pos.clone().add(V3(0, 1, 0)), f, 0.7); if (!w) M.at.addScaledVector(f, 1.1 * dt); this.hold();
          while (M.n < Math.floor(M.pt / 0.05)) { M.n++; const a = this.muzzle(M.n), b = c.clone().add(V3(rand(-0.2, 0.2), rand(-0.45, 0.4), rand(-0.2, 0.2))); FX.tracer(a, b.clone().addScaledVector(f, 1.5)); this.flash(a, f); if (M.n % 2) { G3.hurt(x, 3, { stun: 0.4, kind: 'bullet' }); ASnd.gun(a); } if (M.n % 3 === 0) FX.particles(b, 2, FX.geo.spark, FX.mat('#ffd36b', true), 3, 0.2); if (M.n % 7 === 0) FX.text(c.clone().add(V3(rand(-0.9, 0.9), rand(0.2, 1), 0)), 'VOLA', '#ffd36b', 0.26, 0.55); }
          if (M.pt > 1.35) { ph('pull'); }
        }
      }
    } else if (M.ph === 'pull') { this.hold(); const to = M.at.clone().addScaledVector(f, -4.2).addScaledVector(r, 0.5); to.y = M.at.y + 1.9; this.p.lerp(to, 1 - Math.exp(-9 * dt)); this.roll = damp(this.roll, 0.5, 7, dt); this.sp = 18; if (M.pt > 0.32) { ph('cut'); Sfx.noise({ type: 'bandpass', freq: 500, sweep: 2600, q: 1.4, gain: 0.4, dur: 0.35 }); } }
    else if (M.ph === 'cut') {
      // straight through them, nose first
      if (!gone) this.hold(); const c = M.at.clone(); c.y += 1.2; const to = c.clone().addScaledVector(f, 3.2); this.d.lerp(to.clone().sub(this.p).normalize(), 1 - Math.exp(-26 * dt)).normalize(); this.p.addScaledVector(this.d, 24 * dt); this.roll += dt * 13; this.sp = 24;
      if (!M.cut && this.p.clone().sub(c).dot(f) > -0.5) { M.cut = true; if (!gone) G3.hurt(x, 24, { stun: 1.6, dir: f.clone(), force: 3 }); Sfx.noise({ type: 'bandpass', freq: 2300, sweep: 900, q: 2.5, gain: 0.5, dur: 0.3 }); Sfx.punch(c); Player.kick -= 0.03; FX.particles(c, 20, FX.geo.spark, FX.mat('#ffd36b', true), 6, 0.5, 6); FX.ring(M.at.clone().add(V3(0, 0.05, 0)), '#ffd36b', 2.2, 0.4); }
      if (this.p.clone().sub(c).dot(f) > 2.4 || M.pt > 0.7) ph('loop');
    } else if (M.ph === 'loop') {
      // up and over, and the bomb comes down on top of them
      if (!gone) this.hold(); const u = clamp(M.pt / 0.62, 0, 1), top = Math.min(3.4, this.over(M.at)), a = u * Math.PI * 0.9; this.roll = damp(this.roll, 0, 6, dt); const c = M.at.clone(), q = c.clone().addScaledVector(f, 2.4 * Math.cos(a)); q.y = c.y + 1.2 + (top - 1.2) * Math.sin(Math.min(a, Math.PI / 2)); const b = this.p.clone(); this.p.lerp(q, 1 - Math.exp(-16 * dt)); const v = this.p.clone().sub(b); if (v.lengthSq() > 1e-7) this.d.lerp(v.normalize(), 1 - Math.exp(-14 * dt)).normalize(); this.sp = 18;
      if (u > 0.55 && !M.bomb) { M.bomb = true; const p0 = this.p.clone().add(V3(0, -0.2, 0)), tf = 0.3, e = M.at.clone().add(V3(0, 1, 0)); M.boomT = tf; const g = ASM.bomb(ASM.mats('as', null)); g.scale.setScalar(1.6); g.position.copy(p0); FX.add(g, tf, k => { const s = k.t / tf; g.position.lerpVectors(p0, e, s * s); g.lookAt(e); }); Sfx.tone({ freq: 1500, to: 500, type: 'sine', gain: 0.07, dur: 0.3 }); }
      if (M.bomb && (M.boomT -= dt) <= 0) { if (!gone) { G3.release(x, { stun: 1 }); } const c2 = M.at.clone().add(V3(0, 0.9, 0)); this.blast(c2, x); ph('home'); }
    } else {
      // home: wheels down, on to your arm
      const P = Player, ff = StandCtl.fwd(), rr = SK.right(ff), to = P.pos.clone().addScaledVector(ff, 1.0).addScaledVector(rr, 0.1); to.y += 1.36; const L = this.p.distanceTo(to); if (L > 1.4 && M.pt < 1) { this.fly(to, dt, clamp(L * 3, 9, 26), 9); M.land = 0; if (M.pt > 0.9) this.p.copy(to); M.pt = Math.min(M.pt, 0.34); M.ht = (M.ht || 0) + dt; if (M.ht > 1.1) this.p.lerp(to, 0.3); }
      else { this.p.lerp(to, 1 - Math.exp(-9 * dt)); this.d.lerp(ff.clone().multiplyScalar(-1).addScaledVector(rr, -0.5).normalize(), 1 - Math.exp(-5 * dt)).normalize(); this.roll = damp(this.roll, 0, 8, dt); this.sp = damp(this.sp, 1, 5, dt); if (M.pt > 1.25) this.endRush(true); }
    }
    if (M.t > 7) this.endRush(false);
  },
  /* the last bomb of the rush: most of it for them, some for whoever is beside them */
  blast(p, x) {
    FX.explosion(p, 3.6); Sfx.boom(p); FX.ring(p.clone(), '#ffb347', 4, 0.5); Player.kick -= 0.05;
    for (const y of G3.near(p.clone().add(V3(0, -0.9, 0)), 3.4)) { const d = y === x ? 40 : 24, k = y.pos.clone().sub(p).setY(0); if (k.lengthSq() < 0.01) k.copy(this.M.f); k.normalize(); G3.hurt(y, d, { stun: 1, dir: k.clone(), force: 9, kind: 'boom' }); if (!y.dead) G3.release(y, { kb: k.multiplyScalar(6).add(V3(0, 7, 0)) }); }
    if (Coop.live()) Coop.emit('fx', { k: 'asx', p: p.toArray().map(q => +q.toFixed(2)) }); else if (typeof Heist !== 'undefined' && Heist.active && !Heist.solo) Net.pemit('fx', { k: 'asx', p: p.toArray().map(q => +q.toFixed(2)) });
    if (Game.mode && Game.mode.onNoise) Game.mode.onNoise(p, 'stand');
  },
  endRush(ok) { const M = this.M; this.mode = null; this.M = null; if (M && M.x && !M.x.dead && !ok) G3.release(M.x, { stun: 0.3 }); }
};
ANet.KEYS.push('asx');
{ const r0 = ANet.recv; ANet.recv = function (d) { if (d.k === 'asx') { if (Array.isArray(d.p) && d.p.length === 3 && d.p.every(Number.isFinite)) { const p = V3(...d.p); if (p.distanceTo(Player.pos) < 200) { FX.explosion(p, 3.6); Sfx.boom(p); } } return; } return r0.apply(this, arguments); }; }
Object.assign(KITS, { as: ASK });

/* a plane that isn't out: for the move other Stands can borrow */
if (typeof BORROW !== 'undefined') BORROW.as = {
  name: 'Bomb Run',
  start() {
    const T = ASK.spot(); if (T.p.distanceTo(Player.pos) < 3) { UI.toast('Too close. Aim further away.', '', 1500); return { t: 9 }; }
    const m = ASM.model('as', null), f = T.p.clone().sub(Player.pos).setY(0).normalize(), hh = ASK.over(T.p), a = Player.pos.clone().addScaledVector(f, -3).add(V3(0, 2.6, 0)), b = T.p.clone().add(V3(0, hh, 0)), c = b.clone().addScaledVector(f, 14).add(V3(0, 5, 0)), tf = Math.sqrt(2 * hh / 17), T1 = Math.max(0.4, a.distanceTo(b) / 22); let done = false; m.root.rotation.y = Math.atan2(f.x, f.z);
    FX.add(m.root, T1 + 0.7, (e, dt) => { const t = e.t; if (t < T1) m.root.position.lerpVectors(a, b, t / T1); else m.root.position.lerpVectors(b, c, (t - T1) / 0.7); ASM.pose(m, t, dt || 1 / 60, { fast: 1, roll: 0, pitch: t < T1 ? 0.1 : -0.3, bomb: !done }); ASnd.set('bor', m.root.position, 1, 1); if (!done && t > T1 - tf * 0.8) { done = true; const p = m.root.position.clone(), v = V3((T.p.x - p.x) / tf, 0, (T.p.z - p.z) / tf); ABomb.drop(p, v, true); ANet.send({ k: 'asb', p: p.toArray().map(q => +q.toFixed(2)), v: v.toArray().map(q => +q.toFixed(2)) }); } });
    return { t: 0, act: 0 };
  },
  tick(s, dt) { s.t += dt; return s.t > 0.3; }
};

/* ======================= wiring ======================= */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'as9') return ASM.model(standId, skinId); return mk0(standId, skinId); };
  // your own hands
  const bv0 = buildStandArmsVM;
  buildStandArmsVM = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'as9') return SF.ownArms(SF.skinHex(), PLAYER_OUTFIT.shirt, { grip: false }); return bv0(standId, skinId); };
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try { if (StandCtl.id !== 'as') { ABomb.update(dt); ASnd.update(); if (ASK.p || ASK.mode) ASK.reset(); if (ASK.hunted && ((ASK.hunted.t -= dt) <= 0 || Player.downed)) ASK.hunted = null; ASR.warn(ASK.hunted ? ASK.hunted.n : ''); } else if (!StandCtl.summoned && (ASK.p || ASK.mode)) ASK.reset(); } catch (e) { console.warn('aerosmith', e); }
    return r;
  };
  const sw0 = Game.setWorld;
  Game.setWorld = function () { try { ASK.reset(); ABomb.clear(); ASR.clear(); ASK.hunted = null; } catch (e) { console.warn('aerosmith', e); } return sw0.apply(this, arguments); };
  // when it aims by itself it doesn't get headshots: those are for when you do the aiming
  const de0 = Combat.damageEnemy; Combat.damageEnemy = function (e, d, o) { if (ASK._auto && o && o.head) { o.head = false; d /= 2; } return de0.call(this, e, d, o); };
  if (typeof CityLife !== 'undefined' && CityLife.partOf) { const po0 = CityLife.partOf; CityLife.partOf = function () { const p = po0.apply(this, arguments); return ASK._auto && p === 'head' ? 'chest' : p; }; }
  const clr0 = SK.clear; SK.clear = function () { ASK.reset(); return clr0.apply(this, arguments); };
  const ds0 = StandCtl.desummon; StandCtl.desummon = function () { if (StandCtl.id === 'as') { ASK.reset(); ASnd.drop('me'); } return ds0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = ''; const M = ASK.M;
    if (StandCtl.id === 'as' && StandCtl.summoned && M) { if (ASK.mode === 'fly') s = `FLYING · ${Math.max(0, M.dur - M.t).toFixed(1)}s · 3 to let go`; else if (ASK.mode === 'hunt') s = M.lostT > 0.2 ? 'LOSING THE SCENT' : `HUNTING · ${Math.max(0, M.dur - M.t).toFixed(1)}s`; else if (ASK.mode === 'rush' && M.ph !== 'home') s = 'VOLA VOLA VOLA'; }
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag; if ($('#hud').hidden) { el.style.display = 'none'; return; } el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.kit === 'as') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); };
  }
  // where the plane really is, which way it points, and what it's shooting at
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this), K = ASK, r2 = v => +v.toFixed(2);
    if (StandCtl.id === 'as' && StandCtl.summoned && K.p && K.d) { X.asp = [r2(K.p.x), r2(K.p.y), r2(K.p.z), r2(K.d.x), r2(K.d.y), r2(K.d.z), r2(K.roll % TAU), (StandCtl.cd.asb || 0) <= 0 ? 1 : 0]; if (K.firing && K.at) X.asf = [r2(K.at.x), r2(K.at.y), r2(K.at.z)]; if (K.mode === 'fly' && K.M) X.asy = r2(K.M.yaw); }
    return X;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments), X = this.X || {}, m = this.stand, key = 'r' + this.peer, a = X.asp;
    if (m && m.kind === 'as' && Array.isArray(a) && a.length === 8 && a.every(Number.isFinite)) {
      const p = V3(a[0], a[1], a[2]), d = V3(a[3], a[4], a[5]); if (p.distanceTo(this.pos) > 110 || d.lengthSq() < 0.2) return r; d.normalize();
      if (!this._asP || this._asP.distanceTo(p) > 14) { this._asP = p.clone(); this._asD = d.clone(); }
      const b = this._asP.clone(), k = 1 - Math.exp(-11 * dt); this._asP.lerp(p, k); this._asD.lerp(d, k).normalize(); const sp = this._asP.distanceTo(b) / Math.max(dt, 1e-3), fast = clamp((sp - 3) / 12, 0, 1); this._asF = damp(this._asF || 0, fast, 4, dt);
      m.root.visible = this.root.visible || !!X.iv; m.root.position.copy(this._asP); m.root.rotation.set(0, Math.atan2(this._asD.x, this._asD.z), 0); this._asB = damp(this._asB || 1, this.sa === 5 ? 1.75 : this.sa === 2 || this.sa === 3 ? 1.5 : 1, 5, dt); m.root.scale.setScalar(Math.min(1, 0.01 + (this.st_t || 1) * 4) * this._asB); ASM.pose(m, this.st_t || 0, dt, { roll: a[6], pitch: -Math.asin(clamp(this._asD.y, -1, 1)), fast: this._asF, bomb: !!a[7] }); ASnd.set(key, this._asP, this._asF, 0.9);
      const f = X.asf; if (Array.isArray(f) && f.length === 3 && f.every(Number.isFinite)) { this._asS = (this._asS || 0) - dt; if (this._asS <= 0) { this._asS = 0.085; const at = V3(f[0], f[1], f[2]); if (at.distanceTo(this._asP) < 90) { this._asI = (this._asI || 0) + 1; const g = m.guns[this._asI & 1]; g.updateWorldMatrix(true, false); const o = V3().setFromMatrixPosition(g.matrixWorld), e = at.add(V3(rand(-0.15, 0.15), rand(-0.15, 0.15), rand(-0.15, 0.15))); FX.tracer(o, e); ASK.flash(o, e.clone().sub(o).normalize()); if (this._asI % 2) ASnd.gun(o); } } }
      // flying it: their body stands there with its arms out
      if (Number.isFinite(X.asy) && this.st === 0 && this.hum) { this.root.rotation.y = X.asy + Math.PI; ASK.arms(this.hum, a[6]); if (this.gun && this.gun.group) this.gun.group.visible = false; }
    } else if (this._asP) { this._asP = null; ASnd.drop(key); }
    return r;
  };
  const rpd0 = RemotePlayer.prototype.dispose;
  RemotePlayer.prototype.dispose = function () { ASnd.drop('r' + this.peer); if (ASK.hunted && ASK.hunted.peer === this.peer) ASK.hunted = null; return rpd0.apply(this, arguments); };
  const ofx0 = Coop.onFx;
  Coop.onFx = function (m) { const d = (m && m.data) || {}; if (ANet.KEYS.includes(d.k)) { if (!m.sameTab && this.live()) ANet.recv(d, this.remotes, this.me(), m.peer); return; } return ofx0.apply(this, arguments); };
  const sfx0 = SK.onFx;
  SK.onFx = function (d, peer) { if (d && ANet.KEYS.includes(d.k)) { if (typeof Heist !== 'undefined' && Heist.active) ANet.recv(d, Heist.remotes, Net.myPeer, peer); return; } return sfx0.apply(this, arguments); };
  if (typeof Heist !== 'undefined') { const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) try { ASK.reset(); ABomb.clear(); ASR.clear(); ASK.hunted = null; ASR.warn(''); } catch (e) { } return r; }; }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { ASK.reset(); ABomb.clear(); ASR.clear(); ASK.hunted = null; } catch (e) { } return owx0.apply(this, arguments); };
}
