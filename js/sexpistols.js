'use strict';
/* =====================================================================
   sexpistols.js: Sex Pistols, an Epic Stand.
     Six tiny gunmen who live in your revolver, numbered 1, 2, 3, 5, 6
     and 7. There is no number 4: it's bad luck.
     M1 Shoot: one of them rides the bullet. If you miss, they kick it
       off its line and into whoever you meant, round a corner if they
       have to. They reload for you
     1 Take your place: send one of them to wait in the air where you
       aim (three at most). Bullets get passed from one to the next
       until somebody can be hit
     2 Bull ride: you ride a bullet with No.7 and steer it yourself
     3 Cover me: they circle you and kick bullets back to the shooter
     4 PASSPASSPASS: all six on one bullet. They split it into six
     F Lunch: they work for food. If they're hungry they go on strike
     No.5 always stays behind. Now and then he saves you from a bullet
   Also here: XG (small geometry helpers) and XMark (marks you can see
   through walls), shared with the other Stands of this update.
   ===================================================================== */
STANDS.sxp = {
  name: 'Sex Pistols', rarity: 'epic', pal: ['#eda22a', '#ffe23c', '#7a4fa8'], feat: 'sxp9', kit: 'sxp', cry: 'YEE-HAW!', ability: 'Bullet riders', stealthOk: false,
  desc: 'Six tiny gunmen who live in your revolver: numbers 1, 2, 3, 5, 6 and 7. Never 4, it is bad luck. Click to shoot: one of them rides the bullet, and if you would have missed he kicks it into whoever you meant, even round a corner. They reload for you. 1 Take your place: one of them waits in the air where you aim, and bullets get passed along from one to the next until someone can be hit. 2 Bull ride: sit on a bullet with No.7 and steer it yourself. 3 Cover me: they circle you and kick bullets back where they came from. 4 PASSPASSPASS: all six ride one bullet and split it into six. F feeds them. They work for food, so when they are hungry they go on strike. No.5 always stays with you, crying, and now and then he saves you from a bullet.'
};
if (!ARROW_POOL.includes('sxp')) ARROW_POOL.push('sxp');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.sxp = '#c99310';
if (typeof PILOT !== 'undefined') PILOT.sxp = {
  r: 45, eye: 0.2, H: 0.28, R: 0.12, back: 0.02, fly: true, need: { Ability2: 'The gun is in your hand. You have to be there.', Ability3: 'They have to be around you for that.', Ability4: 'The gun is in your hand. You have to be there.', KeyF: 'You have the food. You have to be there.' },
  hello: 'You are No.1. Click to kick off a bullet of your own. 1 sends the others to their places.'
};

/* ======================= shared: merging small shapes into one mesh with colours ======================= */
const XG = {
  _c: new THREE.Color(), _e: new THREE.Euler(), _q: new THREE.Quaternion(),
  /* [x, y, z, rx, ry, rz, sx, sy, sz] */
  m(t = []) { return new THREE.Matrix4().compose(V3(t[0] || 0, t[1] || 0, t[2] || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(t[3] || 0, t[4] || 0, t[5] || 0)), V3(t[6] == null ? 1 : t[6], t[7] == null ? (t[6] == null ? 1 : t[6]) : t[7], t[8] == null ? (t[6] == null ? 1 : t[6]) : t[8])); },
  /* from a to b, like a limb */
  seg(a, b) { const d = b.clone().sub(a); return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()), V3(1, 1, 1)); },
  /* list of [geometry, colour or (x,y,z,normal) => colour, placement] → one geometry, vertex colours */
  merge(list) {
    let nv = 0, ni = 0; for (const [g] of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), v = V3(), n = V3(), nm = new THREE.Matrix3(), c = this._c; let o = 0, io = 0;
    for (const [g, col, pl] of list) {
      const M = pl && pl.isMatrix4 ? pl : this.m(pl), p = g.attributes.position, nn = g.attributes.normal, u = g.attributes.uv; nm.getNormalMatrix(M); if (typeof col !== 'function') c.set(col);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i); if (typeof col === 'function') c.set(col(v.x, v.y, v.z)); v.applyMatrix4(M); n.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); const k = (o + i) * 3;
        P[k] = v.x; P[k + 1] = v.y; P[k + 2] = v.z; N[k] = n.x; N[k + 1] = n.y; N[k + 2] = n.z; C[k] = c.r; C[k + 1] = c.g; C[k + 2] = c.b; if (u) { U[(o + i) * 2] = u.getX(i); U[(o + i) * 2 + 1] = u.getY(i); }
      }
      const flip = M.determinant() < 0, cnt = g.index ? g.index.count : p.count; for (let i = 0; i < cnt; i += 3) for (let k = 0; k < 3; k++) { const q = flip && k ? 3 - k : k; I[io + i + k] = (g.index ? g.index.getX(i + q) : i + q) + o; }
      io += cnt; o += p.count;
    }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); out.setAttribute('uv', new THREE.BufferAttribute(U, 2)); out.setIndex(new THREE.BufferAttribute(I, 1)); out.computeBoundingSphere(); return out;
  },
  mat(o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.42, metalness: 0.05 }, o)); },
  hex(c, k) { return '#' + new THREE.Color(c).multiplyScalar(k).getHexString(); },
  /* a moment later, in game time */
  _q2: [],
  /* a shove, the way damage wants it: metres for people in the street, speed for players */
  push(x, dir, n) { return V3(dir.x, 0, dir.z).multiplyScalar(n * (G3.isP(x) ? 1.6 : 0.16)); },
  later(s, fn) { this._q2.push([s, fn]); },
  tick(dt) { const L = this._q2; for (let i = L.length - 1; i >= 0; i--) if ((L[i][0] -= dt) <= 0) { const f = L[i][1]; L.splice(i, 1); try { f(); } catch (e) { console.warn('later', e); } } }
};

/* ======================= shared: marks you can see through walls ======================= */
const XMark = {
  M: new Map(), _t: new Map(),
  tex(kind) {
    if (this._t.has(kind)) return this._t.get(kind);
    const t = Tex.make(96, 96, g => {
      g.lineCap = 'round'; g.lineJoin = 'round';
      if (kind === 'aim') { for (const [w, c] of [[13, '#2a1a04'], [7, '#ffd23a']]) { g.lineWidth = w; g.strokeStyle = c; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.arc(48, 48, 32, a - 0.45, a + 0.45); g.stroke(); } } g.fillStyle = '#2a1a04'; g.beginPath(); g.arc(48, 48, 8, 0, TAU); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(48, 48, 5, 0, TAU); g.fill(); }
      else if (kind === 'spot') { g.fillStyle = '#2a1a04'; g.beginPath(); g.moveTo(48, 84); g.lineTo(18, 34); g.quadraticCurveTo(48, 4, 78, 34); g.closePath(); g.fill(); g.fillStyle = '#ffb52e'; g.beginPath(); g.moveTo(48, 72); g.lineTo(27, 36); g.quadraticCurveTo(48, 15, 69, 36); g.closePath(); g.fill(); }
      else if (kind === 'prey') { for (const [w, c] of [[12, '#1c0f02'], [6, '#ffc92e']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(10, 48); g.quadraticCurveTo(48, 12, 86, 48); g.quadraticCurveTo(48, 84, 10, 48); g.stroke(); } g.fillStyle = '#1c0f02'; g.beginPath(); g.ellipse(48, 48, 9, 21, 0, 0, TAU); g.fill(); }
    }, { repeat: false }); this._t.set(kind, t); return t;
  },
  /* at: () => a place, or null when it's over */
  set(key, at, kind, life = 0.4, size = 0.34) {
    let m = this.M.get(key); if (m && m.kind !== kind) { this.drop(key); m = null; }
    if (!m) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex(kind), transparent: true, depthTest: false, depthWrite: false, fog: false })); s.renderOrder = 28; R.scene.add(s); m = { s, kind, t: 0 }; this.M.set(key, m); }
    m.at = at; m.left = life; m.size = size; return m;
  },
  drop(key) { const m = this.M.get(key); if (!m) return; this.M.delete(key); if (m.s.parent) m.s.parent.remove(m.s); m.s.material.dispose(); },
  clear() { for (const k of [...this.M.keys()]) this.drop(k); },
  update(dt) {
    for (const [k, m] of this.M) {
      m.left -= dt; m.t += dt; const p = m.left > 0 && m.at(); if (!p) { this.drop(k); continue; }
      if (m.s.parent !== R.scene) R.scene.add(m.s); const d = p.distanceTo(R.camera.position); m.s.position.copy(p); m.s.scale.setScalar(m.size * clamp(d / 9, 0.6, 7) * (1 + 0.6 * Math.max(0, 1 - m.t / 0.16))); m.s.material.opacity = Math.min(1, m.left / 0.25, m.t / 0.1); m.s.visible = d > 0.8;
    }
  }
};

/* ======================= what they look like ======================= */
const SXPN = [1, 2, 3, 5, 6, 7];
const SXPM = {
  _g: new Map(), _f: new Map(),
  /* ---- the faces: each one his own ---- */
  face(g, n, W, H, base) {
    const L = '#33270a', X = u => W * (0.5 + u), Y = v => H * (1 - v), k = W / 256;
    const bg = g.createRadialGradient(X(0), Y(0.36), W * 0.08, X(0), Y(0.4), W * 0.62); bg.addColorStop(0, XG.hex(base, 1.12)); bg.addColorStop(0.55, base); bg.addColorStop(1, XG.hex(base, 0.72)); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.lineCap = 'round'; g.lineJoin = 'round'; const ln = (w, pts, c = L) => { g.lineWidth = w * k; g.strokeStyle = c; g.beginPath(); pts.forEach((p, i) => i ? (p.length > 2 ? g.quadraticCurveTo(X(p[2]), Y(p[3]), X(p[0]), Y(p[1])) : g.lineTo(X(p[0]), Y(p[1]))) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); };
    // folds running up to the point, and the dark drop between them
    ln(3, [[-0.24, 0.5], [-0.06, 0.84, -0.16, 0.7]], XG.hex(base, 0.6)); ln(3, [[0.24, 0.5], [0.06, 0.84, 0.16, 0.7]], XG.hex(base, 0.6));
    g.fillStyle = L; g.beginPath(); g.moveTo(X(0), Y(0.93)); g.quadraticCurveTo(X(0.075), Y(0.73), X(0.012), Y(0.685)); g.quadraticCurveTo(X(0), Y(0.675), X(-0.012), Y(0.685)); g.quadraticCurveTo(X(-0.075), Y(0.73), X(0), Y(0.93)); g.fill();
    // the number
    g.fillStyle = L; g.font = `900 ${Math.round(84 * k)}px 'Dela Gothic One', Impact, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), X(0), Y(n === 2 ? 0.545 : 0.535));
    // eyes: white, spoked, ringed in black, a dot for a pupil
    const ex = 0.2, ey = n === 5 ? 0.335 : 0.345, er = n === 3 || n === 6 ? 0.105 : n === 5 ? 0.125 : 0.12;
    for (const s of [-1, 1]) {
      const cx = X(s * ex), cy = Y(ey), r = er * W, a = n === 3 || n === 6 ? s * 0.42 : n === 5 ? -s * 0.24 : 0; g.save(); g.translate(cx, cy); g.rotate(-a * -1); const ry = n === 3 ? r * 0.52 : n === 6 ? r * 0.62 : r;
      g.fillStyle = L; g.beginPath(); g.ellipse(0, 0, r + 10 * k, ry + 10 * k, 0, 0, TAU); g.fill(); g.fillStyle = '#fffdeb'; g.beginPath(); g.ellipse(0, 0, r, ry, 0, 0, TAU); g.fill();
      g.strokeStyle = '#8d8a72'; g.lineWidth = 2 * k; for (let i = 0; i < 10; i++) { const q = i / 10 * TAU + 0.2; g.beginPath(); g.moveTo(Math.cos(q) * r * 0.3, Math.sin(q) * ry * 0.3); g.lineTo(Math.cos(q) * r * 0.92, Math.sin(q) * ry * 0.92); g.stroke(); }
      g.fillStyle = L; g.beginPath(); g.arc(n === 5 ? 0 : -s * r * 0.12, n === 7 ? -r * 0.1 : 0, 5.5 * k, 0, TAU); g.fill();
      if (n === 1) { g.lineWidth = 6 * k; g.strokeStyle = L; g.beginPath(); g.moveTo(s * (r + 4 * k), -r * 0.5); g.lineTo(s * (r + 15 * k), -r * 0.95); g.moveTo(s * (r + 6 * k), -r * 0.1); g.lineTo(s * (r + 19 * k), -r * 0.3); g.stroke(); }
      g.restore();
    }
    if (n === 2) { ln(22, [[-0.09, 0.345], [0.09, 0.345]]); ln(14, [[-0.31, 0.36], [-0.4, 0.4]]); ln(14, [[0.31, 0.36], [0.4, 0.4]]); }
    if (n === 3) { ln(9, [[-0.34, 0.425], [-0.08, 0.385]]); ln(9, [[0.34, 0.425], [0.08, 0.385]]); }
    if (n === 6) { ln(15, [[-0.36, 0.475], [0, 0.375], [0.36, 0.475]]); ln(6, [[-0.04, 0.335], [0, 0.3], [0.04, 0.335]]); }
    if (n === 5) { ln(5, [[-0.3, 0.46], [-0.12, 0.48, -0.2, 0.5]]); ln(5, [[0.3, 0.46], [0.12, 0.48, 0.2, 0.5]]); for (const s of [-1, 1]) { g.fillStyle = '#bfe9ff'; g.strokeStyle = '#5f9dbd'; g.lineWidth = 2 * k; g.beginPath(); g.ellipse(X(s * 0.25), Y(0.215), 7 * k, 14 * k, 0, 0, TAU); g.fill(); g.stroke(); } }
    // nose
    if (n === 5) { g.fillStyle = L; g.beginPath(); g.arc(X(0), Y(0.262), 6.5 * k, 0, TAU); g.fill(); } else ln(4, [[-0.03, 0.262], [0, 0.245], [0.03, 0.262]]);
    // mouths full of square teeth
    const teeth = (y0, y1, hw, cv, up) => {
      g.beginPath(); g.moveTo(X(-hw), Y(y0 + up)); g.quadraticCurveTo(X(0), Y(y0 + cv), X(hw), Y(y0 + up)); g.quadraticCurveTo(X(hw * 0.95), Y(y1), X(0), Y(y1 + cv)); g.quadraticCurveTo(X(-hw * 0.95), Y(y1), X(-hw), Y(y0 + up)); g.closePath(); g.fillStyle = '#f4f2df'; g.fill(); g.save(); g.clip(); g.strokeStyle = '#6d6646'; g.lineWidth = 2.4 * k; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(X(i * hw / 4), Y(y0 + 0.1)); g.lineTo(X(i * hw / 4.4), Y(y1 - 0.1)); g.stroke(); } g.beginPath(); g.moveTo(X(-hw), Y((y0 + y1) / 2 + up * 0.5)); g.quadraticCurveTo(X(0), Y((y0 + y1) / 2 + cv), X(hw), Y((y0 + y1) / 2 + up * 0.5)); g.stroke(); g.restore(); g.lineWidth = 6 * k; g.strokeStyle = L; g.stroke();
    };
    if (n === 1) teeth(0.2, 0.06, 0.25, -0.02, 0.045); else if (n === 2) teeth(0.19, 0.075, 0.23, -0.015, 0.055); else if (n === 3) teeth(0.155, 0.085, 0.16, 0.025, -0.03); else if (n === 6) teeth(0.19, 0.075, 0.2, 0.0, 0.02);
    else if (n === 5) { g.fillStyle = '#4a120e'; g.beginPath(); g.moveTo(X(-0.15), Y(0.12)); g.quadraticCurveTo(X(0), Y(0.225), X(0.15), Y(0.12)); g.quadraticCurveTo(X(0.06), Y(0.1), X(0), Y(0.115)); g.quadraticCurveTo(X(-0.06), Y(0.1), X(-0.15), Y(0.12)); g.fill(); g.lineWidth = 6 * k; g.strokeStyle = L; g.stroke(); }
    else { g.fillStyle = '#4a120e'; g.beginPath(); g.moveTo(X(-0.21), Y(0.205)); g.quadraticCurveTo(X(0), Y(0.17), X(0.21), Y(0.205)); g.quadraticCurveTo(X(0.15), Y(0.045), X(0), Y(0.045)); g.quadraticCurveTo(X(-0.15), Y(0.045), X(-0.21), Y(0.205)); g.fill(); g.save(); g.clip(); g.fillStyle = '#f4f2df'; g.fillRect(X(-0.2), Y(0.21), W * 0.4, H * 0.045); g.fillStyle = '#d86a5a'; g.beginPath(); g.ellipse(X(0), Y(0.05), 26 * k, 17 * k, 0, 0, TAU); g.fill(); g.restore(); g.lineWidth = 6 * k; g.strokeStyle = L; g.stroke(); }
  },
  faceMat(n, pal, key) { const k = n + '|' + key; let m = this._f.get(k); if (!m) { const t = Tex.make(256, 384, (g, w, h) => this.face(g, n, w, h, pal[0]), { repeat: false }); m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, metalness: 0.06, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.12 }); this._f.set(k, m); } return m; },
  /* the same face as a picture, for the list on screen */
  icon(n) { const k = 'i' + n; if (!this._f.has(k)) { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const g = c.getContext('2d'); g.save(); g.beginPath(); g.moveTo(32, 1); g.bezierCurveTo(40, 26, 63, 40, 61, 62); g.bezierCurveTo(59, 84, 46, 94, 32, 95); g.bezierCurveTo(18, 94, 5, 84, 3, 62); g.bezierCurveTo(1, 40, 24, 26, 32, 1); g.clip(); this.face(g, n, 64, 96, STANDS.sxp.pal[0]); g.restore(); this._f.set(k, c.toDataURL()); } return this._f.get(k); },
  geos(pal, key) {
    if (this._g.has(key)) return this._g.get(key);
    const a = pal[0], y = pal[1], d = XG.hex(a, 0.5), dk = XG.hex(a, 0.28), sph = (r, w = 10, h = 8) => new THREE.SphereGeometry(r, w, h), cone = (r, h, n = 7) => new THREE.ConeGeometry(r, h, n), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8);
    const prof = [[0.001, -0.012], [0.07, 0], [0.125, 0.03], [0.166, 0.085], [0.186, 0.155], [0.182, 0.225], [0.158, 0.305], [0.122, 0.385], [0.084, 0.465], [0.046, 0.545], [0.017, 0.605], [0.001, 0.625]].map(p => new THREE.Vector2(p[0], p[1]));
    const bend = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 0.625; p.setZ(i, p.getZ(i) * 0.86 - h * h * 0.06); } g.computeVertexNormals(); return g; };
    const front = new THREE.LatheGeometry(prof, 22, -Math.PI * 0.56, Math.PI * 1.12), u = front.attributes.uv, p = front.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getX(i) / 0.4, clamp((p.getY(i) + 0.012) / 0.637, 0.002, 0.998)); bend(front);
    const back = bend(new THREE.LatheGeometry(prof, 12, Math.PI * 0.56, Math.PI * 0.88));
    const ears = []; for (const s of [-1, 1]) { ears.push([cone(0.072, 0.2, 10), a, [s * 0.188, 0.2, -0.04, -0.25, 0, -s * 0.55, 1, 1, 0.5]]); ears.push([cone(0.045, 0.14, 8), dk, [s * 0.194, 0.19, -0.013, -0.25, 0, -s * 0.55, 1, 1, 0.5]]); }
    const G = {
      front, head: XG.merge([[back, a], ...ears]),
      torso: XG.merge([[sph(0.088, 14, 10), a, [0, 0.215, 0, 0, 0, 0, 1.05, 0.95, 0.8]], [new THREE.TorusGeometry(0.05, 0.02, 6, 14), y, [0, 0.3, 0, Math.PI / 2, 0, 0]], [sph(0.062), XG.hex(a, 0.82), [0, 0.125, 0, 0, 0, 0, 1, 0.5, 0.85]], [sph(0.058), a, [0, 0.08, 0, 0, 0, 0, 1, 0.5, 0.85]], [sph(0.062), XG.hex(a, 0.82), [0, 0.035, 0, 0, 0, 0, 1, 0.5, 0.85]], [sph(0.072, 12, 8), a, [0, -0.012, 0, 0, 0, 0, 1, 0.7, 0.86]], [new THREE.BoxGeometry(0.012, 0.1, 0.02), dk, [0, 0.215, 0.066]]]),
      legU: XG.merge([[sph(0.042), a, [0, 0, 0]], [cap(0.032, 0.12), a, [0, -0.085, 0]], [new THREE.TorusGeometry(0.033, 0.006, 5, 10), dk, [0, -0.05, 0, Math.PI / 2, 0, 0]]]),
      legL: XG.merge([[sph(0.034), XG.hex(a, 0.82), [0, 0, 0]], [cone(0.03, 0.085), a, [0, 0.012, 0.042, 1.15, 0, 0]], [cap(0.027, 0.11), a, [0, -0.08, 0]], [new THREE.TorusGeometry(0.029, 0.006, 5, 10), dk, [0, -0.13, 0, Math.PI / 2, 0, 0]],
        [taperTube(new THREE.CatmullRomCurve3([V3(0, -0.14, -0.035), V3(0, -0.168, 0.03), V3(0, -0.172, 0.11), V3(0, -0.15, 0.19), V3(0, -0.095, 0.232), V3(0, -0.05, 0.215)]), 12, 8, q => 0.036 * (1 - q * 0.82), V3(1, 0, 0), 0.85), y, []]])
    };
    for (const s of [1, -1]) {
      const k = s > 0 ? 'L' : 'R';
      G['armU' + k] = XG.merge([[sph(0.04), a, [0, 0, 0]], [cone(0.034, 0.1), a, [s * 0.034, 0.034, 0, 0, 0, -s * 0.85]], [cap(0.023, 0.1), XG.hex(a, 0.86), [0, -0.075, 0]]]);
      const H = [[sph(0.03), XG.hex(a, 0.82), [0, 0, 0]], [cone(0.026, 0.08), a, [0, 0.006, -0.038, -1.2, 0, 0]], [cap(0.025, 0.085), a, [0, -0.068, 0]], [new THREE.TorusGeometry(0.028, 0.007, 5, 10), dk, [0, -0.11, 0, Math.PI / 2, 0, 0]], [sph(0.036), y, [0, -0.145, 0, 0, 0, 0, 0.62, 1, 1]]];
      for (let i = 0; i < 3; i++) H.push([cap(0.0105, 0.045), y, [0, -0.195, (i - 1) * 0.023, (1 - i) * 0.16, 0, 0]]); H.push([cap(0.0105, 0.035), y, [-s * 0.006, -0.155, 0.042, -0.8, 0, 0]]); G['armL' + k] = XG.merge(H);
    }
    this._g.set(key, G); return G;
  },
  mats(standId, skinId) {
    const key = standId + '|' + (skinId || ''); this._m = this._m || new Map(); if (this._m.has(key)) return this._m.get(key); const S = standMats(standId, skinId), pal = S.pal || STANDS.sxp.pal;
    const X = { key, pal, skin: XG.mat({ roughness: 0.36, metalness: 0.12, emissive: pal[0], emissiveIntensity: 0.06 }), lead: new THREE.MeshStandardMaterial({ color: pal[2], roughness: 0.16, metalness: 0.7, emissive: pal[2], emissiveIntensity: 0.3 }), brass: new THREE.MeshStandardMaterial({ color: '#d9b04c', roughness: 0.25, metalness: 0.8, emissive: '#5a4210', emissiveIntensity: 0.3 }) };
    this._m.set(key, X); return X;
  },
  /* one of them: 1.3 units tall before scaling, feet on the ground, facing +z */
  one(n, X, parent, scale = 0.1) {
    const G = this.geos(X.pal, X.key), g = grp(parent), B = grp(g, 0, 0.365, 0), T = grp(B), H = grp(T, 0, 0.32, 0.005), M = (geo, par, mat = X.skin) => mesh(geo, mat, par);
    g.scale.setScalar(scale); H.scale.setScalar(1.2); M(G.torso, T); M(G.head, H); M(G.front, H, this.faceMat(n, X.pal, X.key)); const o = { n, g, B, T, head: H, arms: [], J: {}, ph: n * 1.7, t: n };
    for (const s of [1, -1]) {
      const k = s > 0 ? 'L' : 'R', sh = grp(T, s * 0.108, 0.255, 0), el = grp(sh, 0, -0.15, 0), hand = grp(el, 0, -0.155, 0), hp = grp(B, s * 0.046, -0.02, 0), kn = grp(hp, 0, -0.17, 0);
      M(G['armU' + k], sh); M(G['armL' + k], el); M(G.legU, hp); M(G.legL, kn); o.arms.push({ s, sh, el, hand }); Object.assign(o.J, { ['a' + k]: sh, ['e' + k]: el, ['l' + k]: hp, ['k' + k]: kn });
    }
    Object.assign(o.J, { b: B, t: T, h: H }); return o;
  },
  /* how they hold themselves. Every joint: [x, y, z] */
  POSE: {
    stand: (t, o) => ({ b: [0.02, 0, 0], h: [0.05, Math.sin(t * 0.9 + o.ph) * 0.5, Math.sin(t * 1.3 + o.ph) * 0.08], aL: [0.1, 0, 0.42 + Math.sin(t * 2 + o.ph) * 0.06], aR: [0.1, 0, -0.42 - Math.sin(t * 2 + o.ph) * 0.06], eL: [-0.5], eR: [-0.5], lL: [0, 0, 0.12], lR: [0, 0, -0.12], kL: [0.05], kR: [0.05] }),
    sit: (t, o) => ({ y: -0.3, b: [-0.12, 0, 0], h: [0.1, Math.sin(t * 0.8 + o.ph) * 0.6, 0.06], aL: [0.45, 0, 0.35], aR: [0.45, 0, -0.35], eL: [-0.1], eR: [-0.1], lL: [-1.45, 0, 0.2], lR: [-1.45, 0, -0.2], kL: [1.1 + Math.sin(t * 3 + o.ph) * 0.3], kR: [1.1 - Math.sin(t * 3 + o.ph) * 0.3] }),
    cheer: (t, o) => ({ y: Math.abs(Math.sin(t * 8 + o.ph)) * 0.16, b: [0, Math.sin(t * 4) * 0.3, 0], h: [-0.25, 0, Math.sin(t * 8) * 0.15], aL: [-2.75 + Math.sin(t * 16) * 0.25, 0, 0.4], aR: [-2.75 - Math.sin(t * 16) * 0.25, 0, -0.4], eL: [-0.3], eR: [-0.3], lL: [-0.3, 0, 0.3], lR: [-0.3, 0, -0.3], kL: [0.7], kR: [0.7] }),
    fly: (t, o) => ({ b: [1.3, 0, Math.sin(t * 5 + o.ph) * 0.14], h: [-1.05, Math.sin(t * 3 + o.ph) * 0.15, 0], aL: [-2.85, 0, 0.25], aR: [-0.2, 0, -0.5], eL: [-0.1], eR: [-1.3], lL: [0.25 + Math.sin(t * 9) * 0.12, 0, 0.1], lR: [0.45 - Math.sin(t * 9) * 0.12, 0, -0.1], kL: [0.3], kR: [0.9] }),
    ride: (t, o) => ({ y: -0.17, b: [0.75, 0, Math.sin(t * 20) * 0.05], h: [-0.55, 0, 0], aL: [-1.35, 0, 0.12], aR: [-1.35, 0, -0.12], eL: [-0.25], eR: [-0.25], lL: [-1.75, 0, 0.5], lR: [-1.75, 0, -0.5], kL: [2.0], kR: [2.0] }),
    bull: (t, o) => ({ y: -0.2 + Math.sin(t * 13) * 0.03, b: [0.12 + Math.sin(t * 13) * 0.22, 0, Math.sin(t * 6.5) * 0.12], h: [-0.15 - Math.sin(t * 13) * 0.15, 0, 0], aL: [-0.75, 0, -0.1], eL: [-0.3], aR: [-2.7 + Math.sin(t * 9) * 0.5, 0, -0.5], eR: [-0.5], lL: [-1.1, 0, 0.85], lR: [-1.1, 0, -0.85], kL: [1.35], kR: [1.35] }),
    kick: (t, o) => ({ b: [-0.5, 0.35, 0], h: [0.3, 0, 0], aL: [-0.6, 0, 1.2], aR: [0.5, 0, -1.2], eL: [-0.4], eR: [-0.4], lR: [-2.0, 0, 0], kR: [0.05], lL: [0.35, 0, 0.1], kL: [0.35] }),
    cower: (t, o) => ({ y: -0.12, b: [0.55, 0, Math.sin(t * 34) * 0.03], h: [0.1, Math.sin(t * 2.2) * 0.35, 0], aL: [-2.5, 0, -0.35], aR: [-2.5, 0, 0.35], eL: [-1.35], eR: [-1.35], lL: [-1.0, 0, 0.05], lR: [-1.0, 0, -0.05], kL: [1.5], kR: [1.5] }),
    eat: (t, o) => ({ y: -0.28, b: [0.2 + Math.sin(t * 13 + o.ph) * 0.08, 0, 0], h: [0.15 + Math.sin(t * 13 + o.ph) * 0.2, 0, 0], aL: [-1.1, 0, -0.35], aR: [-1.1, 0, 0.35], eL: [-1.35 + Math.sin(t * 13 + o.ph) * 0.2], eR: [-1.35 + Math.sin(t * 13 + o.ph) * 0.2], lL: [-1.5, 0, 0.45], lR: [-1.5, 0, -0.45], kL: [0.5], kR: [0.5] }),
    sleep: (t, o) => ({ y: -0.3, b: [0.1 + Math.sin(t * 1.4 + o.ph) * 0.05, 0, 0.12], h: [0.55 + Math.sin(t * 1.4 + o.ph) * 0.07, 0, 0.35], aL: [0.1, 0, 0.12], aR: [0.1, 0, -0.12], eL: [-0.2], eR: [-0.2], lL: [-1.5, 0, 0.18], lR: [-1.5, 0, -0.18], kL: [0.1], kR: [0.1] }),
    argue: (t, o) => ({ b: [0.3, 0, 0], h: [-0.1, Math.sin(t * 15) * 0.12, 0], aL: [0.2, 0, 1.0], eL: [-1.9], aR: [-1.5 + Math.sin(t * 15) * 0.3, 0, 0], eR: [-0.15], lL: [-0.1, 0, 0.2], lR: [0.2, 0, -0.2], kL: [0.1], kR: [0.1] }),
    work: (t, o) => ({ b: [0.4 + Math.sin(t * 17 + o.ph) * 0.2, 0, 0], h: [-0.1, 0, 0], aL: [-1.9 + Math.sin(t * 17 + o.ph) * 0.5, 0, 0.1], aR: [-1.9 + Math.sin(t * 17 + o.ph) * 0.5, 0, -0.1], eL: [-0.4], eR: [-0.4], lL: [-0.4, 0, 0.15], lR: [0.3, 0, -0.15], kL: [0.5], kR: [0.3] })
  },
  pose(o, name, dt, snap) {
    o.t += dt; const p = (this.POSE[name] || this.POSE.stand)(o.t, o), k = snap || o.pn == null ? 1 : 1 - Math.exp(-(name === 'kick' ? 38 : 15) * dt); o.pn = name;
    for (const j in o.J) { const r = p[j] || [0], R0 = o.J[j].rotation; R0.set(lerp(R0.x, r[0] || 0, k), lerp(R0.y, r[1] || 0, k), lerp(R0.z, r[2] || 0, k)); } o.B.position.y = lerp(o.B.position.y, 0.365 + (p.y || 0), k);
  },
  bullet(X) { const g = new THREE.Group(), c = grp(g); const b = mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.05, 16), X.brass, c, 0, 0, -0.022); b.rotation.x = Math.PI / 2; const n = mesh(new THREE.SphereGeometry(0.021, 16, 10, 0, TAU, 0, Math.PI / 2), X.lead, c); n.rotation.x = Math.PI / 2; n.scale.set(1, 2.1, 1); for (const z of [-0.012, -0.036]) { const t = mesh(new THREE.TorusGeometry(0.0212, 0.0018, 5, 18), X.lead, c, 0, 0, z); t.receiveShadow = false; } return { g, c }; },
  model(standId, skinId) {
    const X = this.mats(standId, skinId), root = new THREE.Group(), P = SXPN.map(n => this.one(n, X, root, 0.1)), m = { root, kit: 'sxp', kind: 'sxp', P, X, preview: { s: 7.5, y: 0.55 } };
    // together, for a portrait: round a bullet as big as they are
    const b = this.bullet(X); b.g.scale.setScalar(2.1); b.g.position.set(0, 0.03, 0); b.g.rotation.y = 1.1; root.add(b.g); m.big = b.g;
    m.group = t => { b.g.visible = true; const at = [[-0.075, 0.075, 0.03, 0.4], [-0.02, 0.078, 0.01, 0.1], [0.05, 0.076, -0.02, -0.2], [0.13, -0.03, 0.05, -0.5], [-0.135, -0.03, 0.06, 0.6], [0.02, -0.03, 0.12, 0]], ps = ['sit', 'cheer', 'argue', 'cower', 'stand', 'cheer']; P.forEach((o, i) => { o.g.visible = true; o.g.position.set(at[i][0], at[i][1], at[i][2]); o.g.rotation.set(0, at[i][3], 0); o.g.scale.setScalar(0.1); this.pose(o, ps[i], 1 / 60); }); };
    m.idle = t => m.group(t); m.group(0); root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } }); return m;
  }
};

/* ======================= what they say ======================= */
const SXPL = {
  miss: [[3, 'You call that aiming?!'], [6, 'Were you even looking?'], [7, 'That wall had it coming.'], [5, 'I-it\'s okay! Try again...']],
  kick: [[1, 'PASS!'], [2, 'Got it!'], [3, 'Out of my way!'], [6, 'DIE!'], [7, 'YEE-HAW!']],
  kill: [[1, 'Direct hit! Nice work, everybody!'], [2, 'High five, No.1!'], [7, 'YEE-HAW! Again, again!'], [6, 'That\'s what you get.'], [3, 'All me. You\'re welcome.']],
  hungry: [[3, 'Hey! Where\'s lunch?!'], [1, 'Boss, we\'re starving over here.'], [7, 'No food, no bullets!'], [5, 'My tummy hurts...']],
  strike: [[3, 'We\'re on STRIKE!'], [6, 'Feed us. Then we talk.'], [1, 'Sorry, boss. Rules are rules. Food first.']],
  eat: [[3, 'That piece is MINE, No.5!'], [5, 'WAAAH! No.3 took my salami!'], [1, 'Share it properly, you two!'], [2, 'Is there any cheese?']],
  fed: [[7, 'I could ride a cannonball!'], [1, 'Okay! Everyone to your places!'], [2, 'Best lunch this week.']],
  save: [[5, 'WAAAH! That was so scary!'], [5, 'I did it?! I did it!'], [5, 'D-don\'t get shot again, please!']],
  post: [[2, 'In position!'], [3, 'Fine, fine, I\'m going.'], [6, 'I\'ll be waiting.'], [1, 'I can see everything from here!']],
  back: [[1, 'Everyone back to the gun!']],
  guard: [[1, 'Circle up! Nothing gets through!'], [6, 'Let them try.']],
  all: [[1, 'All six! PASSPASSPASS!']],
  bull: [[7, 'HOLD ON TIGHT!'], [7, 'Giddy up!']],
  idle: [[5, 'No.3 keeps poking me...'], [3, 'Quit crying, No.5!'], [2, 'Why isn\'t there a No.4?'], [1, 'Never say that number, No.2.'], [7, 'Can I ride the next one?'], [6, 'It\'s too quiet.']],
  four: [[1, 'FOUR bullets left?! Shoot one, quick! It\'s bad luck!']]
};
const SXPUI = {
  el: null, talkT: 0, q: 0,
  css() {
    if (this.el) return this.el;
    document.head.append(h('style', { id: 'sxpCss' }, `
#sxBar{position:absolute;left:50%;bottom:84px;transform:translateX(-50%);display:none;align-items:flex-end;gap:5px;pointer-events:none;z-index:4}
#sxBar.on{display:flex}
#sxBar .p{width:26px;height:39px;transition:transform .16s,opacity .16s,filter .16s}
#sxBar .p img{width:100%;height:100%;display:block;filter:drop-shadow(0 2px 0 #000a)}
#sxBar .p.out{opacity:.28;filter:grayscale(1);transform:translateY(5px) scale(.86)}
#sxBar .p.post{opacity:.75;transform:translateY(-6px)}
#sxBar .p.nx{transform:translateY(-4px) scale(1.12)}
#sxBar .gap{width:15px;align-self:center;text-align:center;font:900 10px/1.1 Nunito,sans-serif;color:#ffffff55;padding-bottom:4px}
#sxBar .f{display:flex;flex-direction:column;gap:3px;margin-left:8px;font:900 10px Nunito,Arial,sans-serif;letter-spacing:.1em;color:#ffe08a;text-shadow:0 1px 0 #000,0 0 3px #000}
#sxBar .f i{display:block;width:84px;height:7px;border-radius:4px;background:#000a;overflow:hidden}
#sxBar .f b{display:block;height:100%;background:#f6b53a;border-radius:4px}
#sxBar .f.low{color:#ff9d7a}#sxBar .f.low b{background:#ff5a36}
#sxBar .m{font:900 26px/1 Nunito,Arial,sans-serif;font-variant-numeric:tabular-nums;color:#fff;text-shadow:0 2px 0 #000,0 0 4px #000;margin-left:8px;min-width:22px;text-align:center}
#sxBar .m.four{color:#ff6b4a}
#sxTalk{position:absolute;left:50%;bottom:134px;transform:translateX(-50%) translateY(6px);display:flex;align-items:center;gap:8px;max-width:min(430px,80vw);padding:6px 14px 6px 8px;border-radius:14px;background:#171003e6;border:2px solid #f6b53a;color:#fff3c9;font:800 14px/1.25 Nunito,Arial,sans-serif;opacity:0;transition:opacity .16s,transform .16s;pointer-events:none;z-index:4}
#sxTalk.on{opacity:1;transform:translateX(-50%)}
#sxTalk img{width:22px;height:33px;flex:none}
@media (max-height:560px){#sxTalk{bottom:126px}}`));
    const hud = $('#hud') || document.body, mk = (n) => h('div', { class: 'p' }, h('img', { src: SXPM.icon(n), alt: 'No.' + n })); this.P = SXPN.map(mk);
    this.fl = h('span', {}, 'FED'); this.fb = h('b'); this.f = h('div', { class: 'f' }, this.fl, h('i', {}, this.fb)); this.m = h('div', { class: 'm' }, '6');
    this.el = h('div', { id: 'sxBar' }, ...this.P.slice(0, 3), h('div', { class: 'gap' }, 'no 4'), ...this.P.slice(3), this.f, this.m); this.tk = h('div', { id: 'sxTalk' }, this.ti = h('img', { alt: '' }), this.tt = h('span')); hud.append(this.el, this.tk); return this.el;
  },
  draw(K) {
    const el = this.css(); el.classList.add('on'); const nx = K.next(); K.P.forEach((p, i) => { const c = 'p' + (p.st === 'post' ? ' post' : p.st === 'home' || p.st === 'guard' ? '' : ' out') + (p === nx && !K.reload ? ' nx' : ''); if (this.P[i].className !== c) this.P[i].className = c; });
    const f = Math.round(K.food), t = K.strike ? 'ON STRIKE' : f < 30 ? 'HUNGRY' : f > 70 ? 'WELL FED' : 'FED'; if (this._f !== f + t) { this._f = f + t; this.fb.style.width = f + '%'; this.fl.textContent = t; this.f.className = 'f' + (f < 30 || K.strike ? ' low' : ''); } const m = K.reload ? '-' : String(K.mag); if (this._m !== m) { this._m = m; this.m.textContent = m; this.m.className = 'm' + (K.mag === 4 && !K.reload ? ' four' : ''); }
  },
  hide() { if (this.el) { this.el.classList.remove('on'); this.tk.classList.remove('on'); } this.talkT = 0; },
  /* force: say it even if someone is already talking */
  say(k, force) { if (this.talkT > 0.5 && !force) return; const L = SXPL[k]; if (!L) return; this.css(); let i = (Math.random() * L.length) | 0; if (L.length > 1 && this._l === k + i) i = (i + 1) % L.length; this._l = k + i; const [n, s] = L[i]; this.ti.src = SXPM.icon(n); this.tt.textContent = s; this.tk.classList.add('on'); this.talkT = clamp(1.2 + s.length * 0.045, 1.6, 3.6); HTalk.voice(s.length * 0.7, null, { pitch: n === 5 ? 640 : n === 6 ? 440 : n === 3 ? 480 : 560, gain: 0.55 }); },
  tick(dt) { if (this.talkT > 0 && (this.talkT -= dt) <= 0 && this.tk) this.tk.classList.remove('on'); }
};

/* ======================= bullets with somebody on them ======================= */
const SXPB = {
  L: [], SP: 56,
  foe(x) { if (!x || x.dead) return false; if (G3.isP(x)) return !(x.rp && x.rp.X && x.rp.X.iv); return x.ow !== 'ped' || x.ps === 'brawl'; },
  bystander(x) { return x && !x.dead && !G3.isP(x) && x.ow === 'ped'; },
  los(a, b) { return typeof losShort === 'function' && a.distanceTo(b) < 40 ? losShort(a, b) : losClear(a, b); },
  /* where a shot from here would end up: { x: who, pts: [turning points], who: [the Pistols who do the turning] } */
  plan(K) {
    const eye = R.camera.position.clone(), f = Player.forward(), A = PSweep.aim(90); if (A.x) return { x: A.x, pts: [], by: [], straight: true, p: A.p };
    const posts = K.P.filter(p => p.st === 'post' && p.set), all = []; for (const x of G3.all()) { const by = !this.foe(x); if (by && !this.bystander(x)) continue; const c = G3.chest(x), v = c.clone().sub(eye), d = v.length(); if (d > 75) continue; const dot = v.dot(f), a = Math.acos(clamp(dot / d, -1, 1)), off = v.addScaledVector(f, -dot).length(); if (by && !(a < 0.2 && d < 45) && !posts.length) continue; all.push({ x, c, d, a, dot, off, by }); }
    all.sort((a, b) => a.a - b.a || a.d - b.d); const wall = Math.min(A.p.distanceTo(eye), 48), reach = Math.max(0.6, wall - 0.3), nearPost = posts.find(p => { const v = p.p.clone().sub(eye), d = v.length(); return v.dot(f) / d > 0.975; });
    let best = null, bs = 1e9;
    if (!nearPost) for (const q of all.slice(0, 9)) {
      if (q.by && q.a > 0.2) continue; if (q.d > 55 || (q.a > 0.42 && q.off > 7) || q.dot < -1) continue;
      // the kick: somewhere along the line of fire with a clear view of them
      for (const s of [q.dot - 2.5, q.dot - 6, q.dot, q.dot * 0.5, reach, reach * 0.66, reach * 0.33, 1.4]) { const t = clamp(s, Math.min(1.2, reach), reach), k = eye.clone().addScaledVector(f, t), d = k.distanceTo(q.c); if (d > 26) continue; const sc = q.a * 2 + d * 0.02 + (q.by ? 0.22 : 0) + (Math.abs(t - s) > 0.1 ? 0.05 : 0); if (sc >= bs) continue; if (!this.los(k, q.c)) continue; bs = sc; best = { x: q.x, pts: [k], by: [null] }; break; }
    }
    if (best) return best;
    if (posts.length) {
      // passed from one to the next until somebody is in sight
      const start = posts.filter(p => this.los(eye, p.p)).map(p => [p]), seen = new Set(start.map(r => r[0])); if (!start.length && A.wall) { const k = eye.clone().addScaledVector(f, reach); for (const p of posts) if (this.los(k, p.p)) { start.push([{ p: k, ray: true }, p]); seen.add(p); } }
      for (let i = 0; i < start.length; i++) { const r = start[i], e = r[r.length - 1]; let b = null, bd = 1e9; for (const q of all) { const d = q.c.distanceTo(e.p), v = d + q.a * 5 + (q.by ? 60 : 0); if (d > (q.by ? 12 : 34) || v >= bd) continue; if (this.los(e.p, q.c)) { bd = v; b = q; } } if (b) return { x: b.x, pts: r.map(o => o.p.clone()), by: r.map(o => o.ray ? null : o), posts: true }; if (r.length < 4) for (const p of posts) if (!seen.has(p) && this.los(e.p, p.p)) { seen.add(p); start.push([...r, p]); } }
      if (nearPost && this.los(eye, nearPost.p)) return { x: null, pts: [nearPost.p.clone()], by: [nearPost], posts: true, p: A.p };
    }
    return { x: null, pts: [], by: [], p: A.p };
  },
  add(o) {
    const X = SXPM.mats('sxp', o.skin || null), b = SXPM.bullet(X), tr = new THREE.Mesh(FX.geo.tracer, new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
    const B = Object.assign({ p: V3(), d: V3(0, 0, 1), pts: [], i: 0, sp: this.SP, t: 0, go: 0, pause: 0, x: null, mine: false, dmg: 0, rider: null, n: 0, g: b.g, tr, kt: 9, left: 95, skip: new Set() }, o); B.g.position.copy(B.p); B.g.scale.setScalar(B.big || 1); R.scene.add(B.g, tr); tr.visible = false;
    if (!B.rider && B.n) { B.own = SXPM.one(B.n, X, R.scene, 0.12); B.own.g.traverse(q => { q.castShadow = false; }); } this.L.push(B); return B;
  },
  guy(B) { return B.own || (B.rider && B.rider.w) || null; },
  kick(B, by) {
    B.pause = 0.05; B.kt = 0; B.dmg *= by ? 1.22 : 1.1; const g = Sfx.distGain(B.p); Sfx.tone({ freq: 1900, to: 2900, type: 'triangle', gain: 0.1 * g, dur: 0.09 }); Sfx.noise({ type: 'bandpass', freq: 3200, q: 3, gain: 0.22 * g, dur: 0.05 });
    FX.particles(B.p.clone(), 6, FX.geo.spark, FX.mat('#ffe08a', true), 4, 0.25, 3); if (by) { by.kt = 0.3; FX.text(B.p.clone().add(V3(0, 0.28, 0)), 'PASS!', '#ffd23a', 0.24, 0.6); } else if (B.mine && Math.random() < 0.35) SXPUI.say('kick');
  },
  update(dt) {
    for (const B of this.L.slice()) {
      B.t += dt; B.kt += dt; if (B.pause > 0) { B.pause -= dt; this.look(B, dt); continue; }
      let left = Math.min(B.sp * dt, 4), done = false;
      for (let k = 0; k < 4 && left > 1e-3 && !done && !(B.pause > 0); k++) {
        const tgt = B.i < B.pts.length ? B.pts[B.i] : B.x && !B.x.dead && !B.lost ? G3.chest(B.x) : B.end || null; let L = left;
        if (tgt) { const v = tgt.clone().sub(B.p), D = v.length(); if (B.i < B.pts.length) { B.d.copy(v).normalize(); if (D <= left) { L = D; } } else if (B.x && D > 0.05) { v.divideScalar(D); B.d.lerp(v, B.home ? Math.min(1, dt * 14) : 1).normalize(); } else if (B.end) { if (D > 0.1) B.d.copy(v).normalize(); if (D <= left + 0.05) { B.end = null; } } }
        const a = B.p.clone(); if (B.mine ? this.sweep(B, a, B.d, L) : this.ghost(B, a, B.d, L)) { done = true; break; }
        B.p.addScaledVector(B.d, L); B.go += L; left -= L; if (tgt && B.i < B.pts.length && B.p.distanceTo(B.pts[B.i]) < 0.03) { const by = B.by && B.by[B.i]; B.i++; B.skip.clear(); this.kick(B, by || null); if (B.split && B.i >= B.pts.length) { B.split(B); done = true; } }
      }
      if (done || B.go > B.left || B.t > 3.2) { this.end(B, done); continue; } this.look(B, dt);
    }
  },
  /* does it hit something on this bit of its way? */
  sweep(B, a, d, L) {
    const W = World.cur; if (W && W.glass) for (const g of W.glass) if (g.alive && rayBox(a, d, g.box, L) < L) Game.breakGlass(g.i, true);
    const b = PSweep.body(a, d, L + 0.02, B.x && !B.lost ? 0.1 : 0.02, B.skip), w = PSweep.world(a, d, L + 0.02); let t = b ? b.t : 1e9, hit = !!b; if (w && w.t < t) { t = w.t; hit = true; }
    if (Game.mode === OpenWorld && OpenWorld.W) { for (const x of OpenWorld.W.explodables) if (x.alive && raySphere(a, d, x.pos, x.r) < Math.min(t, L)) hit = true; if (OpenWorld.heli && OpenWorld.heli.alive && raySphere(a, d, OpenWorld.heli.pos, 3.2) < Math.min(t, L)) hit = true; if (typeof SYT !== 'undefined' && SYT.T.size) { const h = SYT.hit(a, d, L); if (h && h.t < t) hit = true; } if (Coop.live() && typeof PvpShape !== 'undefined') for (const C of Coop.cars.values()) if (PvpShape.rayCar(C, a, d) < Math.min(t, L)) hit = true; }
    if (!hit) return false;
    const x = b && (!w || b.t <= w.t) ? b.x : null, was = x && x.dead, fr = FX.tracer; SXPB._on = B; FX.tracer = () => { };
    try { const bk = Math.min(0.25, B.go), from = a.clone().addScaledVector(d, -bk); Combat.playerShot(B.skip.size ? a.clone() : from, d.clone(), B.dmg * Player.dmgMul, from); } finally { FX.tracer = fr; SXPB._on = null; }
    if (x) { if (x.dead && !was) { B.K && B.K.killed(); } if (B.more > 0 && !this._refl) { const p = a.clone().addScaledVector(d, b.t), n = this.foes(p, 15).find(q => q !== x && !B.skip.has(q)); if (n) { B.more--; B.p.copy(p).addScaledVector(d, 0.35); B.skip = new Set([x]); B.x = n; B.lost = false; B.dmg *= 0.8; B.pts = []; B.i = 0; this.kick(B, null); return false; } } }
    else if (B.mine && B.solo && Math.random() < 0.3) SXPUI.say('miss'); if (w && !x) { const p = w.p; B.p.copy(p); } return true;
  },
  /* somebody else's: the pictures only */
  ghost(B, a, d, L) { const w = PSweep.world(a, d, L + 0.02), b = B.i >= B.pts.length && B.go > 1.5 && PSweep.body(a, d, L, 0.1); if (w && B.i >= B.pts.length) { FX.impact(w.p, d); B.p.copy(w.p); return true; } return !!b; },
  foes(p, r) { return G3.all().filter(x => this.foe(x) && x.pos.distanceTo(p) < r && this.los(p, G3.chest(x))).sort((a, b) => a.pos.distanceToSquared(p) - b.pos.distanceToSquared(p)); },
  look(B, dt) {
    const g = B.g; g.position.copy(B.p); g.lookAt(B.p.clone().add(B.d)); const L = Math.min(B.go, 2.2), o = this.guy(B); B.tr.visible = L > 0.3 && !(B.pause > 0); B.tr.scale.set(1.3, 1.3, L); B.tr.position.copy(B.p).addScaledVector(B.d, -L / 2 - 0.05); B.tr.lookAt(B.p);
    if (o) { o.g.visible = true; const kick = B.kt < 0.16; o.g.scale.setScalar(damp(o.g.scale.x, 0.125, 12, dt)); o.g.position.copy(g.position); o.g.quaternion.copy(g.quaternion); o.g.translateY(0.018); o.g.translateZ(kick ? -0.12 : -0.02); if (kick) o.g.rotateY(0.3); SXPM.pose(o, kick ? 'kick' : B.bull ? 'bull' : 'ride', dt); }
  },
  end(B, hit) {
    const i = this.L.indexOf(B); if (i >= 0) this.L.splice(i, 1); for (const o of [B.g, B.tr]) if (o.parent) o.parent.remove(o); B.tr.material.dispose(); B.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
    if (B.rider) SXPK.home(B.rider, B.p.clone()); if (B.own) { const o = B.own, p = B.p.clone(), up = p.clone().add(V3(rand(-0.4, 0.4), 0.9, rand(-0.4, 0.4))); FX.add(o.g, 0.55, e => { const k = e.t / 0.55; o.g.position.lerpVectors(p, up, smooth(k)); SXPM.pose(o, 'fly', 1 / 60); o.g.scale.setScalar(Math.max(0.001, 0.12 * (1 - Math.max(0, k - 0.6) / 0.4))); }); }
  },
  clear() { for (const B of this.L.slice()) { const i = this.L.indexOf(B); this.L.splice(i, 1); for (const o of [B.g, B.tr, B.own && B.own.g]) if (o && o.parent) o.parent.remove(o); } }
};

/* ======================= the kit ======================= */
const SXPK = {
  act: 0, mag: 6, food: 100, cdS: 0, reload: 0, P: [], mode: null, M: null, guard: 0, guardN: 0, five: 0, strike: false, idleT: 12, planT: 0, pl: null, kickV: 0, rec: 0, ham: 9, cyl: 0, order: 0, shots: 0, fx5: 0, scoutT: 0, cheer: 0,
  keys: [['M1', 'Shoot'], ['1', 'Take your place'], ['2', 'Bull ride'], ['3', 'Cover me'], ['4', 'PASSPASSPASS'], ['F', 'Lunch'], ['R', 'Return']],
  innate: true, ckeys: [['3', 'No.1 takes a look']],
  init() { if (this.P.length) return; this.P = SXPN.map(n => ({ n, st: 'home', p: V3(), yaw: 0, t: 0, kt: 0, w: null, v: null, set: false })); },
  guy(n) { return this.P.find(p => p.n === n); },
  reset(hard) {
    this.init(); if (this.mode === 'bull') this.endBull(true); this.mode = null; this.M = null; this.act = 0; this.guard = 0; this.pl = null; this.reload = 0; for (const p of this.P) { p.st = 'home'; p.set = false; p.w = null; p.v = null; } XMark.drop('sx'); SXPUI.hide(); if (hard) { this.mag = 6; this.food = 100; this.strike = false; }
  },
  rows(cd, mode) {
    if (mode === 'casing') return [['3', this.scoutT > 0 ? `No.1 is looking · ${Math.ceil(this.scoutT)}s` : 'No.1 takes a look', this.scoutT > 0 ? 0 : cd.sxc, 18]];
    if (mode !== 'battle') return []; const out = this.P.filter(p => p.st === 'post').length;
    return [['M1', this.reload > 0 ? 'They\'re reloading' : `Shoot · ${this.mag} left`, 0, 1], ['1', out >= 3 ? 'Call them back' : `Take your place · ${out} of 3`, cd.sxp, 1.2], ['2', this.mode === 'bull' ? 'Bull ride' : 'Bull ride', this.mode === 'bull' ? 0 : cd.sxr, 14], ['3', this.guard > 0 ? `Covering you · ${this.guard.toFixed(1)}s` : 'Cover me', this.guard > 0 ? 0 : cd.sxg, 20], ['4', 'PASSPASSPASS', this.mode === 'all' ? 0 : cd.sxa, 26], ['F', this.mode === 'eat' ? 'Lunch!' : this.strike ? 'Feed them. They\'re on strike' : 'Lunch', 0, 1]];
  },
  busy() { return this.mode === 'bull' || this.mode === 'all' || this.mode === 'eat'; },
  iframes() { return this.mode === 'all'; },
  next() { const L = [1, 2, 3, 6, 7]; for (let i = 0; i < 5; i++) { const p = this.guy(L[(this.order + i) % 5]); if (p && p.st === 'home') return p; } return null; },
  eat(n) { if (this.strike) return; this.food = Math.max(0, this.food - n); if (this.food < 30 && !this._hun) { this._hun = true; SXPUI.say('hungry', true); } if (this.food <= 0) { this.strike = true; SXPUI.say('strike', true); Sfx.deny(); for (const p of this.P) if (p.st === 'post') this.home(p, p.p.clone()); } },
  home(p, from) { if (!StandCtl.summoned) { p.st = 'home'; return; } p.st = 'back'; p.set = false; p.t = 0; if (from) p.p.copy(from); },
  killed() { this.cheer = 1.6; SXPUI.say('kill'); },
  battle(dt) {
    const cd = StandCtl.cd, no = () => Sfx.deny(), pl = typeof Pilot !== 'undefined' && Pilot.on; if (this.mode === 'bull') { if (Input.mouse.lDown && this.M && this.M.t > 0.2) this.spur(); if (Input.pressed('Ability2') && this.M.t > 0.2) this.endBull(); return; }
    const hungry = () => { if (!this.strike) return false; SXPUI.say('strike', true); no(); return true; };
    if (Input.mouse.l && !this.mode && this.cdS <= 0 && this.reload <= 0 && !Player.holdFire) this.fire(pl);
    if (Input.pressed('Ability1')) { if (this.mode || (cd.sxp || 0) > 0) no(); else if (!hungry()) this.sendOut(); }
    if (Input.pressed('Ability2')) { if (this.mode || (cd.sxr || 0) > 0 || this.reload > 0) no(); else if (!hungry()) this.startBull(); }
    if (Input.pressed('Ability3')) { if (this.mode || (cd.sxg || 0) > 0 || this.guard > 0) no(); else if (!hungry()) this.cover(); }
    if (Input.pressed('Ability4')) { if (this.mode || (cd.sxa || 0) > 0) no(); else if (!hungry()) this.startAll(); }
    if (Input.pressed('KeyF')) { if (this.mode || this.food > 96) { if (this.food > 96) UI.toast('They\'re full.', '', 1200); no(); } else this.startEat(); }
  },
  casing() { const cd = StandCtl.cd; if (Input.pressed('Ability3')) { if ((cd.sxc || 0) <= 0 && this.scoutT <= 0) { this.scoutT = 9; cd.sxc = 18; SXPUI.css(); SXPUI.say('post', true); Sfx.tone({ freq: 900, to: 1600, type: 'sine', gain: 0.05, dur: 0.14 }); } else Sfx.deny(); } },
  scout(dt) {
    if (!(this.scoutT > 0)) return; this.scoutT -= dt; if ((this._sc = (this._sc || 0) - dt) > 0) return; this._sc = 0.2; const P = Player.pos;
    for (const e of Enemies.list) if (!e.dead && e.pos.distanceTo(P) < 28) XMark.set('sc' + e.id, () => e.dead ? null : e.headPos().add(V3(0, 0.42, 0)), 'spot', 0.5);
  },
  /* ---- M1 ---- */
  muzzle() {
    if (typeof Pilot !== 'undefined' && Pilot.on) return R.camera.position.clone().add(Player.forward().multiplyScalar(0.25)).add(V3(0, -0.05, 0));
    return V3(0.12, -0.06, -0.6).applyQuaternion(R.camera.quaternion).add(R.camera.position);
  },
  fire(pl) {
    const g = this.next(), mz = this.muzzle(), P = Player; this.cdS = 0.3; this.mag--; this.shots++; if (!pl) { this.kickV += 1; this.ham = 0; this.cyl += TAU / 6; P.pitch += 0.012; P.kick += 0.016; if (StandCtl.vm && StandCtl.vm.flash) { StandCtl.vm.flash.material.opacity = 1; StandCtl.vm.flash.material.rotation = rand(0, TAU); } FX.muzzle(mz); }
    Sfx.shot('revolver'); const rider = this.strike ? null : g, pn = rider ? SXPB.plan(this) : { x: null, pts: [], by: [], p: PSweep.aim(90).p };
    const B = SXPB.add({ p: mz.clone(), d: (pn.pts[0] || (pn.x && pn.straight ? pn.p : null) || pn.p || (pn.x ? G3.chest(pn.x) : mz.clone().add(P.forward()))).clone().sub(mz).normalize(), pts: pn.pts, by: pn.by, x: pn.straight ? null : pn.x, end: pn.straight || !pn.x ? (pn.p ? pn.p.clone() : null) : null, mine: true, dmg: 27, rider: rider && !pl ? rider : null, n: rider && !pl ? 0 : pl && !this.strike ? 1 : 0, K: this, more: this.food > 70 && !this.strike ? 1 : 0, solo: !pn.x, skin: StandCtl.skin });
    if (B.rider) { B.rider.st = 'ride'; B.rider.w = null; this.order = (SXPN.indexOf(B.rider.n) + 1) % 5; } if (rider) this.eat(2.2);
    HNet.emit({ k: 'sxb', a: HNet.a(mz), q: pn.pts.slice(0, 5).map(HNet.a), e: pn.x ? HNet.a(G3.chest(pn.x)) : pn.p ? HNet.a(pn.p) : null, n: rider ? (pl ? 1 : rider.n) : 0, s: StandCtl.skin || undefined });
    if (Game.mode && Game.mode.onNoise) Game.mode.onNoise(P.pos, 'shot'); if (this.mag === 4 && Math.random() < 0.6) SXPUI.say('four'); if (this.mag <= 0) this.startReload();
  },
  startReload() { if (this.reload > 0) return; this.reload = this.strike ? 1.9 : 1.05; this.rl0 = this.reload; Sfx.noise({ type: 'bandpass', freq: 2000, q: 3, gain: 0.22, dur: 0.05 }); },
  /* ---- 1: places ---- */
  sendOut() {
    const out = this.P.filter(p => p.st === 'post'); if (out.length >= 3) { for (const p of out) this.home(p, p.p.clone()); SXPUI.say('back', true); StandCtl.cd.sxp = 1.2; Sfx.whoosh(); return; }
    const g = [2, 3, 6, 1, 7].map(n => this.guy(n)).find(p => p.st === 'home'); if (!g) { Sfx.deny(); return; } const A = PSweep.aim(36), eye = R.camera.position, d = A.p.clone().sub(eye), L = d.length(), p = A.p.clone(); if (A.wall) p.addScaledVector(A.wall.n, 0.35); else p.copy(eye).addScaledVector(d.normalize(), Math.min(L, 22)); const fy = floorUnder(p.clone().add(V3(0, 0.3, 0))); if (p.y < fy + 1.1 && !PSweep.world(V3(p.x, fy + 0.2, p.z), V3(0, 1, 0), 1.1)) p.y = fy + 1.35;
    g.st = 'post'; g.set = false; g.to = p; g.t = 0; g.life = 22; g.p.copy(typeof Pilot !== 'undefined' && Pilot.on ? R.camera.position : this.muzzle()); StandCtl.cd.sxp = out.length === 2 ? 0.4 : 0.5; this.eat(3); SXPUI.say('post'); Sfx.tone({ freq: 620, to: 1250, type: 'sine', gain: 0.07, dur: 0.16 });
    if (!this._t1) { this._t1 = 1; UI.toast('Shoot toward them. They pass the bullet along until somebody can be hit, round any corner.', 'gold', 4600); }
  },
  /* ---- 2: riding one yourself ---- */
  startBull() {
    if (typeof OpenWorld !== 'undefined' && OpenWorld.car) { Sfx.deny(); return; } const P = Player, g = this.guy(7), mz = this.muzzle(); if (g.st === 'post') this.home(g); g.st = 'ride'; this.mode = 'bull'; StandCtl.cd.sxr = 14; this.eat(9); if (this.mag > 0) this.mag--; this.kickV += 1.6; this.ham = 0;
    this.M = { t: 0, dur: 4.2, p: mz.clone().addScaledVector(P.forward(), 0.4), d: P.forward().clone(), yaw: P.yaw, pitch: P.pitch, sp: 21, cam: R.camera.position.clone(), hurt: 0, spur: 0, fov: R.camera.fov }; P.camLock = true; const X = SXPM.mats('sxp', StandCtl.skin), b = SXPM.bullet(X); this.M.b = b; R.scene.add(b.g); Sfx.shot('revolver'); SXPUI.say('bull', true); if (Game.mode && Game.mode.onNoise) Game.mode.onNoise(P.pos, 'shot');
    try { const hum = makePlayerAvatar(Save.data.ap, {}); hum.root.position.copy(P.pos); hum.root.rotation.y = P.yaw + Math.PI; hum.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); R.scene.add(hum.root); this.M.body = hum; gunToHand(hum, 'revolver'); } catch (e) { }
    if (!this._t2) { this._t2 = 1; UI.toast('Steer with the mouse. Click to kick it faster. 2 to jump off.', 'gold', 3600); }
  },
  spur() { const M = this.M; if (M.spur > 0.1) return; M.spur = 0.7; Sfx.tone({ freq: 1500, to: 2600, type: 'triangle', gain: 0.1, dur: 0.1 }); FX.particles(M.p.clone().addScaledVector(M.d, -0.1), 8, FX.geo.spark, FX.mat('#ffe08a', true), 4, 0.3); },
  tickBull(dt) {
    const M = this.M, P = Player, g = this.guy(7); M.t += dt; if (M.t > M.dur || P.downed || (typeof OpenWorld !== 'undefined' && OpenWorld.car)) { this.endBull(); return; } if (M.spur > 0) M.spur -= dt;
    const f = P.forward(); M.d.lerp(f, 1 - Math.exp(-9 * dt)).normalize(); M.sp = damp(M.sp, M.spur > 0 ? 44 : 21, 8, dt); let L = M.sp * dt; const B = { p: M.p, d: M.d, go: 2, dmg: 70, x: null, skip: new Set(), mine: true, K: this, solo: false };
    const n = Math.max(1, Math.ceil(L / 0.8)); for (let i = 0; i < n; i++) { if (SXPB.sweep(B, M.p.clone(), M.d, L / n + 0.05)) { FX.particles(M.p.clone(), 10, FX.geo.spark, FX.mat('#ffe08a', true), 5, 0.35); this.endBull(false, true); return; } M.p.addScaledVector(M.d, L / n); }
    const fy = floorUnder(M.p.clone().add(V3(0, 0.3, 0))); if (M.p.y < fy + 0.06) M.p.y = fy + 0.06; M.b.g.position.copy(M.p); M.b.g.lookAt(M.p.clone().add(M.d)); M.b.g.rotateZ(M.t * 3);
    const o = this.world(g); if (o) { o.g.visible = true; o.g.scale.setScalar(0.12); o.g.position.copy(M.p); o.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(M.d, V3(), V3(0, 1, 0))); o.g.translateY(0.02); o.g.translateZ(-0.02); SXPM.pose(o, 'bull', dt); } g.p.copy(M.p);
    const back = M.p.clone().add(V3(0, 0.13, 0)), w = PSweep.world(back, f.clone().negate(), 0.62), to = back.addScaledVector(f, -(w ? Math.max(0.12, w.t - 0.12) : 0.52)); M.cam.lerp(to, 1 - Math.exp(-(M.t < 0.35 ? 12 : 80) * dt)); if (M.cam.distanceTo(to) > 1.2 && M.t > 0.35) M.cam.copy(to); R.camera.position.copy(M.cam); R.camera.rotation.set(clamp(P.pitch, -1.5, 1.5), P.yaw, Math.sin(M.t * 9) * 0.02); if (StandCtl.vm) StandCtl.vm.root.visible = false;
    if (M.body) { const h = M.body; h.root.position.copy(P.pos); h.resetPose(); h.set({ shR: [-1.57, 0, 0.05], shL: [-1.35, 0, -0.55], elL: [-0.45, -0.3, 0] }); }
  },
  endBull(quiet, hit) { const M = this.M, P = Player; this.mode = null; this.M = null; if (!M) return; P.camLock = false; P.yaw = M.yaw; P.pitch = M.pitch; if (M.body && M.body.root.parent) { M.body.root.parent.remove(M.body.root); M.body.dispose(); } if (M.b.g.parent) M.b.g.parent.remove(M.b.g); if (StandCtl.vm) StandCtl.vm.root.visible = true; this.home(this.guy(7), M.p.clone()); if (!quiet) Sfx.whoosh(); if (this.mag <= 0) this.startReload(); },
  /* ---- 3: round you ---- */
  cover() { StandCtl.cd.sxg = 20; this.guard = 6; this.guardN = 0; this.eat(12); for (const p of this.P) if (p.st === 'home' || p.st === 'back') { p.st = 'guard'; p.p.copy(this.muzzle()); p.t = 0; } SXPUI.say('guard', true); Sfx.standSummon(); FX.ring(Player.pos, '#ffd23a', 2.2, 0.45); },
  /* somebody kicks the bullet that was meant for me */
  deflect(p, d, from, back) {
    const c = Player.pos.clone().add(V3(0, 1.2, 0)), v = V3(from.x - c.x, 0, from.z - c.z); if (v.lengthSq() < 0.01) v.copy(StandCtl.fwd()); v.normalize(); const at = c.clone().addScaledVector(v, 0.75).add(V3(0, rand(-0.15, 0.25), 0)); p.p.copy(at); p.kt = 0.3; p.look = Math.atan2(v.x, v.z); const o = this.world(p); if (o) o.g.visible = true;
    Sfx.tone({ freq: 2100, to: 3100, type: 'triangle', gain: 0.12, dur: 0.1 }); Sfx.noise({ type: 'bandpass', freq: 3000, q: 3, gain: 0.25, dur: 0.05 }); FX.particles(at, 8, FX.geo.spark, FX.mat('#ffe08a', true), 5, 0.3); let e = null, bd = 2.2, rp = null; for (const q of G3.all()) { const l = Math.hypot(q.pos.x - from.x, q.pos.z - from.z); if (l < bd) { bd = l; e = q; } }
    if (back && e) { const to = G3.chest(e); FX.tracer(at, to, '#ffe08a'); XG.later(0.09, () => { if (!e.dead) { if (G3.isP(e)) Coop.hit(e.rp, d * 0.8, 'shot', { dir: to.clone().sub(at).normalize() }); else { G3.hurt(e, Math.max(10, d * 1.6), { stun: 0.3, dir: to.clone().sub(at).normalize(), kind: 'bullet' }); FX.blood(to, V3()); } } }); } else FX.tracer(at, at.clone().addScaledVector(v, 4).add(V3(rand(-3, 3), rand(1, 3), rand(-3, 3))), '#ffe08a');
  },
  onDamage(d, from) {
    if (!StandCtl.summoned) return d; if (this.mode === 'all') { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; } const P = Player.pos, far = from && Math.hypot(from.x - P.x, from.z - P.z) > 2.9;
    if (this.mode === 'bull' && d > 0 && this.M.t > 0.2 && (this.M.hurt += d) >= 22) { this.endBull(); UI.toast('You were hit. Back in your own boots.', '', 1600); }
    if (!far || d <= 0 || this.strike) return d;
    if (this.guard > 0) { const g = this.P.filter(p => p.st === 'guard'); if (g.length) { const p = g[this.guardN++ % g.length]; this.deflect(p, d, from, true); return 0; } }
    const f = this.guy(5); if (this.five <= 0 && d >= 1.5 && f.st === 'home' && this.mode !== 'eat') { this.five = 12; f.st = 'guard'; f.t = 0; f.solo = 0.9; this.deflect(f, d, from, false); SXPUI.say('save', true); return 0; }
    return d;
  },
  /* ---- 4: all of them ---- */
  startAll() { this.mode = 'all'; this.M = { t: 0 }; StandCtl.cd.sxa = 26; for (const p of this.P) if (p.st !== 'ride') { p.st = 'home'; p.set = false; } this.cheer = 0.7; SXPUI.say('all', true); Sfx.standSummon(); this.mag = 6; for (let i = 0; i < 6; i++) Sfx.tone({ freq: 700 + i * 170, type: 'triangle', gain: 0.07, dur: 0.07, delay: i * 0.075 }); },
  tickAll(dt) {
    const M = this.M; M.t += dt; if (M.t < 0.62 || M.shot) { if (M.shot && M.t > 0.95) { this.mode = null; this.M = null; } return; } M.shot = true; const mz = this.muzzle(), A = PSweep.aim(60), eye = R.camera.position, L = A.p.distanceTo(eye), at = clamp(L * 0.62, 1.2, 15), sp = eye.clone().addScaledVector(Player.forward(), Math.min(at, Math.max(0.6, L - 0.4))), skin = StandCtl.skin; this.eat(16);
    this.kickV += 2.4; this.ham = 0; this.cyl += TAU / 6; Player.kick += 0.05; Sfx.shot('deagle'); Sfx.shot('revolver'); FX.muzzle(mz); if (StandCtl.vm && StandCtl.vm.flash) StandCtl.vm.flash.material.opacity = 1; for (const p of this.P) { p.st = 'ride'; p.w = null; } this.mag = 0; this.startReload(); if (Game.mode && Game.mode.onNoise) Game.mode.onNoise(Player.pos, 'shot');
    const foes = SXPB.foes(sp, 26), aim = A.x; let F = foes.filter(x => x !== aim); if (aim) F = [aim, ...F.slice(0, 5)]; if (!F.length) F = G3.all().filter(x => SXPB.bystander(x) && G3.chest(x).distanceTo(sp) < 9 && G3.chest(x).sub(eye).normalize().dot(Player.forward()) > 0.94 && SXPB.los(sp, G3.chest(x))).slice(0, 6); const cnt = new Map(), tg = SXPN.map((n, i) => { if (!F.length) return null; for (let k = 0; k < F.length; k++) { const x = F[(i + k) % F.length], c = cnt.get(x) || 0; if (G3.isP(x) && c >= 2) continue; cnt.set(x, c + 1); return x; } return null; });
    const fan = i => { const q = new THREE.Quaternion().setFromAxisAngle(Player.forward(), i / 6 * TAU); return Player.forward().clone().addScaledVector(V3(0, 1, 0).applyQuaternion(R.camera.quaternion).applyQuaternion(q), 0.22).normalize(); }, ends = tg.map((x, i) => x ? G3.chest(x) : sp.clone().addScaledVector(fan(i), 30));
    SXPB.add({ p: mz.clone(), d: sp.clone().sub(mz).normalize(), pts: [sp.clone()], mine: true, dmg: 30, n: 1, big: 1.5, K: this, skin, split: B => {
      const p = B.p.clone(), g = Sfx.distGain(p); FX.ring(p, '#ffd23a', 1.2, 0.3); FX.particles(p, 18, FX.geo.spark, FX.mat('#ffe08a', true), 7, 0.4); Sfx.noise({ type: 'highpass', freq: 3500, gain: 0.35 * g, dur: 0.12 }); FX.text(p.clone().add(V3(0, 0.5, 0)), 'PASSPASSPASS!', '#ffd23a', 0.34, 0.9); this.P.forEach((r, i) => SXPB.add({ p: p.clone(), d: fan(i), x: tg[i], home: true, mine: true, dmg: 24, rider: r, K: this, more: 0, skin, sp: 44, end: tg[i] ? null : ends[i].clone() })); } });
    HNet.emit({ k: 'sxa', a: HNet.a(mz), b: HNet.a(sp), e: ends.map(HNet.a), s: skin || undefined });
  },
  /* ---- F: lunch ---- */
  startEat() { for (const p of this.P) if (p.st === 'post' || p.st === 'guard') this.home(p, p.p.clone()); this.guard = 0; this.mode = 'eat'; this.M = { t: 0, n: 0 }; this.reload = 0; SXPUI.say('eat', true); Sfx.noise({ type: 'bandpass', freq: 900, q: 2, gain: 0.15, dur: 0.1 }); },
  tickEat(dt) { const M = this.M; M.t += dt; if (M.n < Math.floor(M.t / 0.16)) { M.n++; Sfx.noise({ type: 'bandpass', freq: rand(900, 1900), q: 5, gain: 0.1, dur: 0.05 }); } this.food = Math.min(100, this.food + dt * 62); if (M.t > 1.9 || Player.downed) { this.mode = null; this.M = null; if (M.t > 1.5) { this.food = 100; this.strike = false; this._hun = false; this.mag = 6; SXPUI.say('fed', true); this.cheer = 1.4; } } },
  always(dt) {
    this.init(); SXPUI.tick(dt); this.scout(dt); if (this.five > 0) this.five -= dt; if (this.cdS > 0) this.cdS -= dt; if (this.cheer > 0) this.cheer -= dt;
    if (!StandCtl.summoned) { if (this.mode || this.guard > 0 || this.P.some(p => p.st !== 'home')) this.reset(); else if (SXPUI.el && SXPUI.el.classList.contains('on')) { SXPUI.el.classList.remove('on'); XMark.drop('sx'); } if (this.food < 100 && !this.strike) this.food = Math.min(100, this.food + dt * 0.5); }
  },
  preMove() { const P = Player; if (this.mode === 'bull') { P.vel.x = 0; P.vel.z = 0; if (P.vel.y > 0) P.vel.y = 0; } else if (this.mode === 'all') { P.vel.x *= 0.5; P.vel.z *= 0.5; } else if (this.mode === 'eat') { P.sprint = false; P.vel.x *= 0.9; P.vel.z *= 0.9; } },
  tick(dt) {
    if (this.mode === 'bull') this.tickBull(dt); else if (this.mode === 'all') this.tickAll(dt); else if (this.mode === 'eat') this.tickEat(dt);
    if (this.guard > 0 && (this.guard -= dt) <= 0) for (const p of this.P) if (p.st === 'guard' && !p.solo) this.home(p);
    if (this.reload > 0 && (this.reload -= dt) <= 0) { this.mag = 6; Sfx.noise({ type: 'bandpass', freq: 1200, q: 2, gain: 0.3, dur: 0.06 }); Sfx.tone({ freq: 1300, type: 'square', gain: 0.03, dur: 0.03 }); }
    if ((this.idleT -= dt) <= 0) { this.idleT = rand(16, 34); if (!this.mode) SXPUI.say(this.strike ? 'strike' : this.food < 30 ? 'hungry' : 'idle'); }
    // who would it hit?
    if ((this.planT -= dt) <= 0) { this.planT = 0.12; this.pl = this.mode || this.strike || !SK.ctl() ? null : SXPB.plan(this); const x = this.pl && this.pl.x; if (x && !(this.pl.straight)) XMark.set('sx', () => x.dead ? null : G3.chest(x), 'aim', 0.3, 0.4); else XMark.drop('sx'); }
    StandCtl.act = this.act = this.mode === 'bull' ? 3 : this.mode === 'all' ? 4 : this.mode === 'eat' ? 5 : this.guard > 0 ? 2 : this.cdS > 0.1 ? 1 : 0; const pl = typeof Pilot !== 'undefined' && Pilot.on; if (pl) StandCtl.act = this.act = 0; SXPUI.draw(this);
  },
  /* the one in the world (not the one on your gun) */
  world(p) { const m = StandCtl.model; if (!m || !m.P) return null; return m.P[SXPN.indexOf(p.n)]; },
  place(dt) {
    const m = StandCtl.model; if (!m || !m.P) return; dt = Math.min(dt, 0.05); const pl = typeof Pilot !== 'undefined' && Pilot.on, P = Player, root = m.root; root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.setScalar(1); m.big.visible = false; const t = StandCtl.t; let gi = 0;
    for (const p of this.P) {
      const o = this.world(p); p.t += dt; if (p.kt > 0) p.kt -= dt; p.w = o; if (p.st === 'ride') { if (!(this.mode === 'bull' && p.n === 7) && !SXPB.L.some(B => B.rider === p)) this.home(p); continue; } if (p.st === 'home') { o.g.visible = false; continue; }
      o.g.visible = true; o.g.scale.setScalar(damp(o.g.scale.x, 0.125, 10, dt)); const c = V3(P.pos.x, P.pos.y + 1.2, P.pos.z);
      if (p.st === 'back') { const to = pl ? c : V3(0.12, -0.1, -0.5).applyQuaternion(R.camera.quaternion).add(R.camera.position), v = to.clone().sub(p.p), L = v.length(), s = Math.min(L, Math.max(13, L * 4.5) * dt); if (L > 0.01) p.p.addScaledVector(v.divideScalar(L), s); if (L < 0.35 || p.t > 1.6) { p.st = 'home'; p.pop = 0; o.g.visible = false; continue; } o.g.position.copy(p.p); o.g.lookAt(to); SXPM.pose(o, 'fly', dt); }
      else if (p.st === 'post') {
        if (!p.set) { const v = p.to.clone().sub(p.p), L = v.length(), s = Math.min(L, 20 * dt); if (L > 0.01) p.p.addScaledVector(v.divideScalar(L), s); o.g.position.copy(p.p); if (L > 0.05) o.g.lookAt(p.to); SXPM.pose(o, 'fly', dt); if (L < 0.12) { p.set = true; p.t = 0; FX.ring(p.p.clone(), '#ffd23a', 0.5, 0.3); } }
        else { p.life -= dt; o.g.position.copy(p.p).add(V3(0, -0.06 + Math.sin(p.t * 2.4 + p.n) * 0.03, 0)); const foe = (p.sT = (p.sT || 0) - dt) <= 0 ? (p.sT = 0.3, p.foe = SXPB.foes(p.p, 16)[0] || null) : p.foe; if (foe) XMark.set('po' + p.n, () => foe.dead || p.st !== 'post' ? null : G3.head(foe).add(V3(0, 0.4, 0)), 'spot', 0.5); const lk = foe && !foe.dead ? foe.pos : P.pos; o.g.rotation.set(0, dampAngle(o.g.rotation.y, Math.atan2(lk.x - p.p.x, lk.z - p.p.z), 8, dt), 0); SXPM.pose(o, p.kt > 0 ? 'kick' : foe ? 'argue' : 'stand', dt); if (p.life <= 0 || p.p.distanceTo(P.pos) > 70) this.home(p); } }
      else if (p.st === 'guard') {
        if (p.solo) { p.solo -= dt; if (p.solo <= 0) { p.solo = 0; this.home(p); continue; } } else if (!(p.kt > 0)) { const a = t * 2.6 + gi * TAU / 6, to = c.clone().add(V3(Math.cos(a) * 0.95, 0.12 + Math.sin(a * 2 + gi) * 0.18, Math.sin(a) * 0.95)); p.p.lerp(to, 1 - Math.exp(-14 * dt)); p.look = Math.atan2(Math.cos(a), Math.sin(a)); } gi++;
        o.g.position.copy(p.p).add(V3(0, -0.07, 0)); o.g.rotation.set(0, p.look || 0, 0); SXPM.pose(o, p.kt > 0 ? 'kick' : p.n === 5 ? 'cower' : 'stand', dt);
      }
    }
    if (pl) { const o = m.P[0]; root.position.copy(Pilot.S ? Pilot.at() : P.pos); for (const p of this.P) { const q = this.world(p); if (q.g.visible && q !== o) q.g.position.sub(root.position); } if (this.P[0].st === 'home') { o.g.visible = true; o.g.position.set(0, 0, 0); o.g.rotation.set(0, 0, 0); o.g.scale.setScalar(0.17); SXPM.pose(o, 'stand', dt); o.J.b.rotation.set(0, 0, 0); o.J.h.rotation.set(0, 0, 0); } }
  },
  pose() { },
  /* ---- on your gun ---- */
  SEAT: { 1: [0, 0.0735, -0.158, 2.6], 2: [0, 0.0735, -0.088, 0.5], 3: [0.027, 0.058, 0.02, 0.35], 5: [-0.03, 0.047, -0.012, 0.3], 6: [0, 0.0735, -0.122, 3.6], 7: [0.004, 0.078, 0.022, 0.1] },
  buildVM() {
    const vm = buildViewmodel('revolver', SF.skinHex(), PLAYER_OUTFIT.shirt), X = SXPM.mats('sxp', StandCtl.skin); vm.kind = 'sxp'; vm.P = SXPN.map(n => { const o = SXPM.one(n, X, vm.holder, 0.03), s = this.SEAT[n]; o.g.position.set(s[0], s[1], s[2]); o.g.rotation.y = s[3]; o.s = 1; return o; });
    // lunch: slices of salami and a wedge of cheese, on the palm of the other hand
    const f = vm.food = grp(vm.holder, -0.02, 0.075, -0.1), red = MAT.std('#b8433a', 0.6), fat = MAT.std('#efc9b4', 0.6), ch = MAT.std('#f6d25a', 0.5); for (let i = 0; i < 5; i++) { const s = grp(f, -0.02 + (i % 3) * 0.02, i * 0.002, -0.015 + (i % 2) * 0.03); s.rotation.set(rand(-0.15, 0.15), rand(0, 3), 0); mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.0022, 18), red, s); for (let k = 0; k < 5; k++) mesh(new THREE.SphereGeometry(0.0016, 6, 4), fat, s, Math.cos(k * 2.4) * 0.007 * (k / 4 + 0.2), 0.0011, Math.sin(k * 2.4) * 0.007 * (k / 4 + 0.2)); } const c = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 3), ch, f, 0.03, 0.005, -0.03); c.rotation.y = 0.4; f.visible = false;
    vm.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); return vm;
  },
  vm(dt) {
    const S = StandCtl, vm = S.vm, P = Player; if (!vm || vm.kind !== 'sxp') return; const t = S.t, H0 = vm.holder, base = vm.base, sp = Math.hypot(P.vel.x, P.vel.z), bk = P.onGround ? clamp(sp / 5, 0, 1.2) : 0.2, dr = 1 - smooth(clamp(t * 3.2, 0, 1));
    // kick and settle
    this.rv = (this.rv || 0) + (-210 * (this.rec || 0) - 20 * (this.rv || 0)) * Math.min(dt, 0.033) + this.kickV * 1.5; this.kickV = 0; this.rec += this.rv * Math.min(dt, 0.033); const r = this.rec, rl = this.reload > 0 ? 1 - this.reload / this.rl0 : 0, ro = this.reload > 0 ? smooth(clamp(rl / 0.16, 0, 1)) * (1 - smooth(clamp((rl - 0.84) / 0.16, 0, 1))) : 0, eat = this.mode === 'eat' ? smooth(clamp(this.M.t / 0.25, 0, 1)) * (1 - smooth(clamp((this.M.t - 1.6) / 0.3, 0, 1))) : 0, all = this.mode === 'all' && !this.M.shot ? smooth(clamp(this.M.t / 0.2, 0, 1)) : 0; this.spr = damp(this.spr || 0, P.sprint && !this.mode && this.cdS <= 0 ? 1 : 0, 8, dt);
    H0.position.set(base.x - 0.035 + P.sway.x + Math.cos(P.bob * 0.5) * 0.008 * bk - this.spr * 0.04 - eat * 0.05, base.y - P.sway.y - Math.abs(Math.sin(P.bob * 0.5)) * 0.01 * bk - dr * 0.3 - this.spr * 0.05 - eat * 0.015 + all * 0.02 + Math.sin(t * 1.3) * 0.0015, base.z + r * 0.3 - all * 0.02 + eat * 0.03);
    H0.rotation.set(r * 1.5 - dr * 0.9 - this.spr * 0.35 + ro * 0.5 + eat * 0.22 + all * 0.05 * Math.sin(t * 40), P.sway.x * 2 + this.spr * 0.7 + eat * 0.35, P.sway.x * 1.5 - ro * 0.5 + r * 0.2 + eat * 0.12); this.ham += dt;
    const w = vm.w; if (w.ham) w.ham.rotation.x = this.ham < 0.02 ? 0 : 0.62 * smooth(clamp((this.ham - 0.12) / 0.14, 0, 1)); if (w.cyl) w.cyl.rotation.z = damp(w.cyl.rotation.z, this.cyl + (ro > 0.5 ? t * 5 : 0), 18, dt); if (w.crane) w.crane.rotation.z = ro * 1.25; if (w.rounds) w.rounds.visible = !(this.reload > 0 && rl < 0.62 && rl > 0.14); if (vm.spare) vm.spare.visible = false;
    vm.flash.material.opacity = damp(vm.flash.material.opacity, 0, 40, dt); if (vm.light) vm.light.intensity = damp(vm.light.intensity, vm.flash.material.opacity > 0.5 ? 3 : 0, 38, dt); if (vm.petals) vm.petals.material.opacity = 0; vm.food.visible = eat > 0.05; vm.food.scale.setScalar(Math.max(0.01, eat * (1 - clamp(((this.M && this.M.t || 0) - 0.5) / 1.4, 0, 0.75))));
    this.P.forEach((p, i) => {
      const o = vm.P[i], on = p.st === 'home', s = this.SEAT[p.n]; o.s = damp(o.s, on ? 1 : 0, on ? 13 : 40, dt); o.g.visible = o.s > 0.04; if (!o.g.visible) return; let po = 'stand', x = s[0], y = s[1], z = s[2], ry = s[3];
      if (this.mode === 'eat') { const a = i / 6 * TAU; x = -0.012 + Math.cos(a) * 0.042; z = -0.1 + Math.sin(a) * 0.05; y = 0.0735; ry = Math.atan2(-Math.cos(a), -Math.sin(a)); po = p.n === 5 ? 'cower' : p.n === 3 ? 'argue' : 'eat'; if (p.n === 3) ry = 2.4; }
      else if (this.reload > 0 && ro > 0.2 && !this.strike) { const a = i / 6 * TAU + t * 2; x = -0.045 + Math.cos(a) * 0.028; y = 0.034 + Math.sin(a) * 0.012; z = 0.018; ry = Math.PI; po = 'work'; }
      else if (all > 0) { const k = smooth(clamp((this.M.t - i * 0.075) / 0.16, 0, 1)); x = lerp(x, 0, k); z = lerp(z, -0.03, k); y = y + Math.sin(k * Math.PI) * 0.05 - k * 0.03; po = 'fly'; o.g.scale.setScalar(0.03 * o.s * (1 - k * 0.9)); }
      else if (this.strike) po = i % 2 ? 'sleep' : 'sit'; else if (this.cheer > 0) po = p.n === 5 ? 'stand' : 'cheer'; else if (p.n === 5) po = 'cower'; else if (p.n === 7 || p.n === 2) po = 'sit'; else if (p.n === 3) po = (t + 3) % 11 < 4 ? 'argue' : 'stand';
      const k = 1 - Math.exp(-16 * dt); o.g.position.x = lerp(o.g.position.x, x, k); o.g.position.y = lerp(o.g.position.y, y, k); o.g.position.z = lerp(o.g.position.z, z, k); o.g.rotation.y = dampAngle(o.g.rotation.y, ry, 12, dt); if (!(all > 0)) o.g.scale.setScalar(0.03 * Math.max(0.05, o.s)); SXPM.pose(o, po, dt);
    });
  }
};
SXPK.init();
Object.assign(KITS, { sxp: SXPK });

/* ======================= everyone else's ======================= */
HNet.on.sxb = (d, peer, rp) => {
  const a = HNet.v(d.a), q = Array.isArray(d.q) ? d.q.slice(0, 5).map(HNet.v) : []; if (!a || q.some(x => !x) || a.distanceTo(Player.pos) > 160) return; const e = HNet.v(d.e), n = SXPN.includes(d.n) ? d.n : 0, o = rp && rp._sxm ? rp._sxm : a; FX.enemyFlash(o); FX.muzzle(o); Sfx.shot('revolver', a); if (rp) rp._sxaT = 0.5;
  SXPB.add({ p: o.clone(), d: (q[0] || e || a.clone().add(V3(0, 0, 1))).clone().sub(o).normalize(), pts: q, end: e && !q.length ? e : e || null, n, skin: STAND_SKINS[d.s] ? d.s : null });
};
HNet.on.sxa = (d, peer, rp) => {
  const a = HNet.v(d.a), b = HNet.v(d.b), e = Array.isArray(d.e) ? d.e.slice(0, 6).map(HNet.v) : []; if (!a || !b || e.some(x => !x) || a.distanceTo(Player.pos) > 160) return; const s = STAND_SKINS[d.s] ? d.s : null; FX.enemyFlash(a); FX.muzzle(a); Sfx.shot('deagle', a); if (rp) rp._sxaT = 0.7;
  SXPB.add({ p: a, d: b.clone().sub(a).normalize(), pts: [b], n: 1, big: 1.5, skin: s, split: B => { const p = B.p.clone(); FX.ring(p, '#ffd23a', 1.2, 0.3); FX.particles(p, 14, FX.geo.spark, FX.mat('#ffe08a', true), 7, 0.4); FX.text(p.clone().add(V3(0, 0.5, 0)), 'PASSPASSPASS!', '#ffd23a', 0.34, 0.9); e.forEach((q, i) => SXPB.add({ p: p.clone(), d: q.clone().sub(p).normalize(), end: q, n: SXPN[i], skin: s, sp: 44 })); } });
};
const SXPR = {
  spot: ['head', 'shL', 'shR', 'chest', 'elL', 'handR'],
  update(rp, m, dt) {
    const X = rp.X || {}, h = rp.hum, on = rp.st === 0 && (rp.root.visible || X.plt); m.root.visible = on; m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); m.root.scale.setScalar(1); m.big.visible = false; if (!rp._sxg) { rp._sxg = gunToHand(h, 'revolver'); } const bz = Array.isArray(X.sxr); rp._sxg.group.visible = on && rp.root.visible; if (rp.gun && rp.gun.group) rp.gun.group.visible = false; rp._sxaT = Math.max(0, (rp._sxaT || 0) - dt); if (!on) return;
    // the revolver in hand: up when it's firing
    if (!rp.rv) { const k = rp._sxk = damp(rp._sxk || 0, rp._sxaT > 0 || bz || rp.sa === 4 ? 1 : 0.32, 14, dt), J = h.j; J.shR.rotation.set(lerp(J.shR.rotation.x, -1.57 - rp.pitch, k), 0, 0.05); J.elR.rotation.set(-0.5 * (1 - k), 0, 0); if (k > 0.6) { J.shL.rotation.set(-1.35 - rp.pitch, 0, -0.55); J.elL.rotation.set(-0.45, -0.3, 0); } }
    h.root.updateMatrixWorld(true); rp._sxm = rp._sxg.muzzle.getWorldPosition(rp._sxm || V3()); const out = new Map(); if (Array.isArray(X.sxq)) for (const q of X.sxq.slice(0, 6)) if (Array.isArray(q) && q.length === 5 && q.every(Number.isFinite)) out.set(q[0] | 0, q); const f = V3(-Math.sin(rp.yaw), 0, -Math.cos(rp.yaw)), r = V3(-f.z, 0, f.x);
    m.P.forEach((o, i) => {
      const q = out.get(i); o.g.visible = true; o.g.scale.setScalar(damp(o.g.scale.x, 0.115, 8, dt)); const to = V3(), kick = q && q[1] === 3; let po = 'stand', ry = Math.atan2(f.x, f.z);
      if (bz && i === 5) { to.set(X.sxr[0], X.sxr[1], X.sxr[2]); po = 'bull'; ry = Math.atan2(X.sxr[3], X.sxr[5]); }
      else if (X.sxd) { const a = rp.t * 2.6 + i * TAU / 6; to.set(rp.pos.x + Math.cos(a) * 0.95, rp.pos.y + 1.25 + Math.sin(a * 2 + i) * 0.18, rp.pos.z + Math.sin(a) * 0.95); ry = Math.atan2(Math.cos(a), Math.sin(a)); po = i === 3 ? 'cower' : 'stand'; }
      else if (q) { to.set(q[2], q[3] - 0.06, q[4]); po = kick ? 'kick' : 'argue'; }
      else { const j = h.j[this.spot[i]] || h.j.chest; j.getWorldPosition(to); if (i === 0) to.y += h.headR * 2.15; else if (i === 1 || i === 2) to.y += 0.075; else if (i === 3) to.addScaledVector(f, -0.16).addScaledVector(r, -0.06).y += 0.05; else if (i === 4) to.y += 0.05; else to.addScaledVector(f, 0.12).y += 0.09; po = X.sxh ? (i % 2 ? 'sleep' : 'sit') : rp.sa === 5 ? 'eat' : i === 3 ? 'cower' : i === 1 ? 'argue' : i === 2 || i === 4 ? 'sit' : 'stand'; if (i === 4) ry += 0.8; if (i === 0) ry += Math.sin(rp.t * 0.5) * 0.8; }
      const L = o.g.position.distanceTo(to), fl = L > 1.2 && po !== 'bull'; if (L > 60) o.g.position.copy(to); else o.g.position.lerp(to, 1 - Math.exp(-(q || bz ? 14 : fl ? 7 : 30) * dt)); o.g.rotation.set(0, dampAngle(o.g.rotation.y, fl ? Math.atan2(to.x - o.g.position.x, to.z - o.g.position.z) : ry, 12, dt), 0); SXPM.pose(o, fl ? 'fly' : po, dt);
    });
    if (bz) { if (!rp._sxb) { rp._sxb = SXPM.bullet(m.X); R.scene.add(rp._sxb.g); } const g = rp._sxb.g; g.position.copy(m.P[5].g.position); g.lookAt(g.position.clone().add(V3(X.sxr[3], X.sxr[4], X.sxr[5]))); } else if (rp._sxb) { R.scene.remove(rp._sxb.g); rp._sxb = null; }
  },
  drop(rp) { if (rp._sxg) { if (rp._sxg.group.parent) rp._sxg.group.parent.remove(rp._sxg.group); rp._sxg = null; } if (rp._sxb) { R.scene.remove(rp._sxb.g); rp._sxb = null; } rp._sxm = null; }
};

/* ======================= wiring ======================= */
{
  const is = id => STANDS[id] && STANDS[id].feat === 'sxp9';
  const mk0 = makeStand; makeStand = function (standId, skinId) { return is(standId) ? SXPM.model(standId, skinId) : mk0(standId, skinId); };
  const bv0 = buildStandArmsVM; buildStandArmsVM = function (standId, skinId) { return is(standId) ? SXPK.buildVM() : bv0(standId, skinId); };
  const gf0 = Game.frame; Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { XG.tick(dt); XMark.update(dt); SXPB.update(Math.min(dt, 0.05)); if (StandCtl.id !== 'sxp' && (SXPK.mode || SXPUI.talkT > 0)) SXPK.reset(); } catch (e) { if (!SXPB._w || performance.now() - SXPB._w > 4000) { SXPB._w = performance.now(); console.warn('sex pistols', e); } } return r; };
  const wipe = () => { try { SXPK.reset(); SXPB.clear(); XMark.clear(); XG._q2.length = 0; SXPK.scoutT = 0; } catch (e) { console.warn('sex pistols', e); } };
  const sw0 = Game.setWorld; Game.setWorld = function () { wipe(); return sw0.apply(this, arguments); };
  const clr0 = SK.clear; SK.clear = function () { SXPK.reset(true); return clr0.apply(this, arguments); };
  const ds0 = StandCtl.desummon; StandCtl.desummon = function () { if (this.id === 'sxp' && this.summoned) SXPK.reset(); return ds0.apply(this, arguments); };
  const sm0 = StandCtl.summon; StandCtl.summon = function () { const was = this.summoned, r = sm0.apply(this, arguments); if (!was && this.summoned && this.id === 'sxp') { SXPK.init(); SXPK.cheer = 1.1; SXPK.idleT = 9; if (!SXPK._t0) { SXPK._t0 = 1; UI.toast('Aim near somebody, even behind cover. A gold mark shows who they\'ll put the bullet in.', 'gold', 5200); } } return r; };
  const tag0 = SK.tag; SK.tag = function () { const K = SXPK; let s = ''; if (StandCtl.id === 'sxp' && StandCtl.summoned) { if (K.mode === 'bull' && K.M) s = `RIDING NO.7'S BULLET · ${Math.max(0, K.M.dur - K.M.t).toFixed(1)}s`; else if (K.pl && K.pl.posts && K.pl.x && !K.mode) s = `PASS IT ON · ${K.pl.pts.length} ${K.pl.pts.length === 1 ? 'KICK' : 'KICKS'}`; } if (!s) return tag0.apply(this, arguments); const el = this.ui().tag; if ($('#hud').hidden) { el.style.display = 'none'; return; } el.style.display = 'block'; if (el.textContent !== s) el.textContent = s; };
  if (typeof StandPvp !== 'undefined') { const up0 = StandPvp.update; StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.kit === 'sxp') { this.a0 = 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); }; }
  const pr0 = SK.presence;
  SK.presence = function () { const X = pr0.call(this), K = SXPK, r2 = v => +v.toFixed(2); if (StandCtl.id !== 'sxp' || !StandCtl.summoned) return X; const q = []; K.P.forEach((p, i) => { if (p.st === 'post' || (p.st === 'guard' && p.solo)) q.push([i, p.kt > 0 ? 3 : 1, r2(p.p.x), r2(p.p.y), r2(p.p.z)]); }); if (typeof Pilot !== 'undefined' && Pilot.on) { const a = Pilot.at(); q.push([0, 1, r2(a.x), r2(a.y), r2(a.z)]); } if (q.length) X.sxq = q; if (K.guard > 0) X.sxd = 1; if (K.strike) X.sxh = 1; if (K.mode === 'bull' && K.M) X.sxr = [K.M.p.x, K.M.p.y, K.M.p.z, K.M.d.x, K.M.d.y, K.M.d.z].map(r2); return X; };
  const ru0 = RemotePlayer.prototype.update; RemotePlayer.prototype.update = function (dt) { const r = ru0.apply(this, arguments), m = this.stand; try { if (m && m.kind === 'sxp') SXPR.update(this, m, dt); else if (this._sxg || this._sxb) SXPR.drop(this); } catch (e) { if (!this._sxw) { this._sxw = 1; console.warn('sex pistols', e); } } return r; };
  const rd0 = RemotePlayer.prototype.dispose; RemotePlayer.prototype.dispose = function () { SXPR.drop(this); return rd0.apply(this, arguments); };
  if (typeof Heist !== 'undefined') { const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) wipe(); return r; }; }
  const ox0 = OpenWorld.exit; OpenWorld.exit = function () { wipe(); return ox0.apply(this, arguments); };
  // out of No.1's own eyes: only his hands
  if (typeof PilotFP !== 'undefined') {
    const ey0 = PilotFP.eyeOf, hd0 = PilotFP.hideOf, id0 = PilotFP.idle;
    PilotFP.eyeOf = function (m) { return m.kit === 'sxp' ? m.P[0].head : ey0.apply(this, arguments); };
    PilotFP.hideOf = function (m, eye) { if (m.kit !== 'sxp') return hd0.apply(this, arguments); const out = [m.big, ...m.P[0].arms.map(a => a.sh.children.find(c => c.isMesh)).filter(Boolean)], keep = new Set(m.P[0].arms.map(a => a.sh)), go = o => { if (keep.has(o)) return; if (o.isMesh) out.push(o); for (const c of o.children) go(c); }; m.P.forEach((o, i) => { if (i) out.push(o.g); else go(o.g); }); return out; };
    PilotFP.idle = function (G, m, dt, act, e) { if (m.kit !== 'sxp') return id0.apply(this, arguments); const t = Pilot.t, s1 = Math.sin(this.ph) * this.mv, k = SXPK.cdS > 0.1 ? 1 : 0; for (const a of m.P[0].arms) { const s = -a.s; this.arm(a.sh, a.el, a.hand, e, s * (0.045 - k * 0.02), -0.01 + Math.sin(t * 2 + s) * 0.0012 + this.fk * 0.004 + k * 0.003, -0.032 - this.fk * 0.01 + s1 * s * 0.004 - k * 0.006, s, 1); } };
  }
  // the arrow: all six come out at once, a good deal bigger than usual, and hang about you
  if (typeof Roll !== 'undefined' && Roll.standFx) {
    const sf0 = Roll.standFx; Roll.standFx = function (dt, t, k) {
      if (!is(this.id)) return sf0.apply(this, arguments); const av = this.av; this.once('stand', k >= ROLL_TL.clear, () => { try { const m = SXPM.model(this.id, (Save.data.eq.skins || {})[this.id] || null); m.big.visible = false; m.idle = () => { }; this.stand = m; this.standT = 0; this.W.scene.add(m.root); const p = av.root.getWorldPosition(V3()); m.P.forEach(o => { o.g.position.copy(p).add(V3(0, 1.1, 0)); o.g.scale.setScalar(0.01); }); try { m.gun = gunToHand(av, 'revolver'); } catch (e) { } FX.ring(p.add(V3(0, 1.1, 0)), '#ffd23a', 1.6, 0.5); for (let i = 0; i < 6; i++) Sfx.tone({ freq: 700 + i * 170, type: 'triangle', gain: 0.07, dur: 0.08, delay: i * 0.08 }); } catch (e) { console.warn('sex pistols reveal', e); this.stand = null; } });
      const m = this.stand; if (!m || !m.P) return; this.standT += dt; const u = this.standT, R0 = av.root.position, yw = av.root.rotation.y, go = this.leaveT >= 0;
      m.P.forEach((o, i) => { const a = clamp((u - i * 0.07) / 0.45, 0, 1), th = (i / 5 - 0.5) * 2.7, rr = 1.02, bob = Math.sin(u * 2.2 + i * 1.3) * 0.035, x = Math.sin(th) * rr, y = 1.12 + Math.cos(th) * 0.92 + bob, z = 0.24 + Math.cos(th) * -0.1, c = Math.cos(yw), s = Math.sin(yw); const to = V3(R0.x + x * c + z * s, R0.y + y, R0.z - x * s + z * c); if (a > 0) o.g.position.lerp(to, 1 - Math.exp(-(u < 1 ? 8 : 12) * dt)); o.g.scale.setScalar(Math.max(0.01, easeOutBack(a) * 0.3)); o.g.rotation.y = dampAngle(o.g.rotation.y, u < 0.7 ? u * 9 + i : yw - th * 0.12, 10, dt); SXPM.pose(o, u < 0.75 || go ? 'fly' : ['cheer', 'argue', 'stand', 'sit', 'cower', 'cheer'][i], dt); });
    };
  }
  if (typeof STAND_CALLS !== 'undefined') STAND_CALLS.sxp = ['sex pistols', 'six bullets', 'sekkusu pisutoruzu', 'セックスピストルズ'];
}
