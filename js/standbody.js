/* =====================================================================
   standbody.js: the sculpting kit the Stands are built with.
   Every body is made of continuous surfaces (a torso, two upper arms,
   two thighs, a head...) whose muscles and features are raised out of the
   surface itself. Clothes, straps, studs and painted lines are then laid
   on that exact surface, so nothing floats or sinks.
   The skeleton is the usual Humanoid one, so every pose still works.
   ===================================================================== */

/* a surface: f(a, v) gives a point. a is the angle round it (0 = front, + toward +x), v runs 0 (bottom) to 1 (top) */
class SSurf {
  constructor(par, f, o = {}) { this.par = par; this.f = f; this.nu = o.nu || 40; this.nv = o.nv || 30; this.warp = o.warp || (u => (u - 0.5) * TAU); this._a = [0, 0, 0]; this.flip = !!o.flip; }
  p(a, v, off = 0) { const q = this.f(a, v), P = V3(q[0], q[1], q[2]); if (off) P.addScaledVector(this.n(a, v), off); return P; }
  n(a, v) {
    const e = 0.012, v0 = Math.max(0, v - e), v1 = Math.min(1, v + e), A = this.f(a - e, v), B = this.f(a + e, v), C = this.f(a, v0), D = this.f(a, v1);
    const n = V3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), t = V3(D[0] - C[0], D[1] - C[1], D[2] - C[2]); n.cross(t); if (n.lengthSq() < 1e-14) n.set(0, v > 0.5 ? 1 : -1, 0); if (this.flip) n.negate(); return n.normalize();
  }
  /* the v at which the surface reaches height y */
  vy(y) { let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (this.f(0, m)[1] < y) a = m; else b = m; } return (a + b) / 2; }
  /* the whole surface as a mesh, with the hollows between the muscles darkened like inked shading */
  skin(mat, o = {}) {
    const nu = o.nu || this.nu, nv = o.nv || this.nv, W = nu + 1, P = new Float32Array(W * (nv + 1) * 3), U = new Float32Array(W * (nv + 1) * 2), I = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * W + i, q = this.f(this.warp(i / nu), j / nv); P[k * 3] = q[0]; P[k * 3 + 1] = q[1]; P[k * 3 + 2] = q[2]; U[k * 2] = i / nu; U[k * 2 + 1] = j / nv; if (i < nu && j < nv) { if (this.flip) I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); else I.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const N = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * W, b = a + nu, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
    const C = new Float32Array(W * (nv + 1) * 3), K = o.ink != null ? o.ink : 1, at = (i, j) => (clamp(j, 0, nv) * W + ((i % nu) + nu) % nu) * 3, R = 2;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = at(i, j), n = (j * W + i) * 3; let d = 0, s = 0; for (const [di, dj] of [[R, 0], [-R, 0], [0, R], [0, -R], [R, R], [-R, R], [R, -R], [-R, -R]]) { const q = at(i + di, j + dj), x = P[q] - P[k], y = P[q + 1] - P[k + 1], z = P[q + 2] - P[k + 2]; d += x * N.array[n] + y * N.array[n + 1] + z * N.array[n + 2]; s += Math.hypot(x, y, z); }
      const c = s > 1e-6 ? clamp(d / s * 5.2, -0.35, 1) : 0, q = clamp(c > 0 ? 1 - 0.72 * K * c : 1 - 0.3 * K * c, 0.22, 1.12); C[n] = C[n + 1] = C[n + 2] = q; if (o.tint) { const z = o.tint(this.warp(i / nu), j / nv, P[k], P[k + 1], P[k + 2]); if (z) { const b = mat.color, u = z[1]; C[n] *= lerp(1, z[0].r / Math.max(b.r, 0.02), u); C[n + 1] *= lerp(1, z[0].g / Math.max(b.g, 0.02), u); C[n + 2] *= lerp(1, z[0].b / Math.max(b.b, 0.02), u); } }
    }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return mesh(g, SBody.vc(mat), this.par);
  }
  /* a layer lying on the surface with rounded edges. a0/a1 may depend on t (0..1 up the layer), v0/v1 on the angle; puff(u, t) adds folds */
  shell(mat, v0, v1, o = {}) {
    const off = o.off != null ? o.off : 0.008, full = o.a0 == null, F = (x, q) => typeof x === 'function' ? x(q) : x, A0 = full ? -Math.PI : o.a0, A1 = full ? Math.PI : o.a1, nu = o.nu || (full ? 40 : 18), nv = o.nv || 10, e = o.e || 0.16, W = nu + 1, P = [], U = [], I = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, t = j / nv, a = lerp(F(A0, t), F(A1, t), u), v = o.vt ? o.vt(t) : lerp(F(v0, a), F(v1, a), t), q = Math.min(full ? 1 : Math.min(u, 1 - u) / e, o.open ? 1 : t / e, o.openTop ? 1 : (1 - t) / e, 1), h = -0.0012 + (off + 0.0012) * Math.sqrt(Math.max(0, 1 - (1 - q) ** 2)) + (o.puff ? o.puff(u, t, a) : 0), p = this.p(a, clamp(v, 0, 1), h); P.push(p.x, p.y, p.z); U.push(u, t); if (i < nu && j < nv) { const k = j * W + i; if (this.flip) I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); else I.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return mesh(g, mat, this.par);
  }
  /* a raised line through [a, v] points */
  line(mat, pts, R = 0.004, o = {}) { const L = [], n = o.n || Math.max(8, pts.length * 6), c = new THREE.CatmullRomCurve3(pts.map(([a, v]) => V3(a, v, 0)), !!o.closed); for (let i = 0; i <= n; i++) { const q = c.getPoint(i / n); L.push(this.p(q.x, clamp(q.y, 0, 1), o.off != null ? o.off : R * 0.25)); } const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L, !!o.closed), n, R, o.r || 6, !!o.closed), mat, this.par); m.castShadow = false; return m; }
  /* a ring round it at height v */
  band(mat, v, R, o = {}) { const L = []; for (let i = 0; i < 32; i++) { const a = -Math.PI + i / 32 * TAU; L.push(this.p(a, clamp(typeof v === 'function' ? v(a) : v, 0, 1), o.off || 0)); } return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L, true), 44, R, o.r || 8, true), mat, this.par); }
  /* a group standing on the surface, its z pointing straight out and y up along it */
  on(a, v, off = 0) { const n = this.n(a, v), p = this.p(a, v, off), g = grp(this.par, p.x, p.y, p.z), x = V3(0, 1, 0).cross(n); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize(); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n.clone().cross(x), n)); return g; }
  stud(mat, a, v, r, k = 0.6) { const n = this.n(a, v), p = this.p(a, v, r * k * 0.15), m = mesh(SBody.SG, mat, this.par, p.x, p.y, p.z); m.scale.set(r, r, r * k); m.quaternion.setFromUnitVectors(V3(0, 0, 1), n); return m; }
  spike(mat, a, v, r, len, o = {}) { const n = this.n(a, v); if (o.up) n.add(V3(0, o.up, 0)).normalize(); const p = this.p(a, v, -len * 0.04).addScaledVector(n, len * 0.46), m = mesh(new THREE.ConeGeometry(r, len, o.n || 12), mat, this.par, p.x, p.y, p.z); m.quaternion.setFromUnitVectors(V3(0, 1, 0), n); return m; }
  /* a picture wrapped onto the surface round [a, v], w by h across, turned by rot and swelling out in the middle */
  decal(mat, a, v, w, h, o = {}) {
    const e = 0.01, ea = o.ea || e, A = this.p(a - ea, v), B = this.p(a + ea, v), C = this.p(a, clamp(v - e, 0, 1)), D = this.p(a, clamp(v + e, 0, 1)), ka = 2 * ea / Math.max(A.distanceTo(B), 1e-5), kv = (clamp(v + e, 0, 1) - clamp(v - e, 0, 1)) / Math.max(C.distanceTo(D), 1e-5), n = o.n || 8, c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0), P = [], U = [], I = [], O = this.p(a, v);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i / n * 2 - 1, y = j / n * 2 - 1, p = x * w / 2, q = y * h / 2, b = (o.bulge || 0) * Math.sqrt(Math.max(0, 1 - x * x * 0.98)) * Math.sqrt(Math.max(0, 1 - y * y * 0.98)), z = this.p(a + (p * c - q * s) * ka, clamp(v + (p * s + q * c) * kv, 0, 1), (o.off != null ? o.off : 0.002) + b).sub(O); P.push(z.x, z.y, z.z); U.push(i / n, j / n); if (i < n && j < n) { const k = j * (n + 1) + i; if (this.flip) I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); else I.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return mesh(g, mat, this.par, O.x, O.y, O.z);
  }
  /* the nearest [a, v] to a point, and points pulled onto the surface */
  find(p) { let A = 0, V = 0.5, best = 1e9; const q = V3(), go = (a0, a1, v0, v1, n) => { let ba = A, bv = V; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const a = lerp(a0, a1, i / n), v = clamp(lerp(v0, v1, j / n), 0, 1), f = this.f(a, v), d = q.set(f[0], f[1], f[2]).distanceToSquared(p); if (d < best) { best = d; ba = a; bv = v; } } A = ba; V = bv; }; go(-Math.PI, Math.PI, 0, 1, 26); go(A - 0.25, A + 0.25, V - 0.04, V + 0.04, 8); go(A - 0.05, A + 0.05, V - 0.008, V + 0.008, 6); return [A, V]; }
  snap(pts, off = 0) { return pts.map(p => { const [a, v] = this.find(p); return this.p(a, v, off); }); }
}

const SBody = {
  SG: new THREE.SphereGeometry(1, 14, 10), _hg: new Map(),
  mat(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.04 }, o || {})); },
  vc(mat) { if (mat.vertexColors) return mat; const u = mat.userData; if (!u.vc) { u.vc = mat.clone(); u.vc.userData = {}; u.vc.vertexColors = true; } return u.vc; },
  ss(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); },
  /* a smooth curve through [x, y] rows */
  tab(T, x) {
    const n = T.length; if (x <= T[0][0]) return T[0][1]; if (x >= T[n - 1][0]) return T[n - 1][1]; let i = 1; while (x > T[i][0]) i++; const a = T[i - 1], b = T[i], h = b[0] - a[0], t = (x - a[0]) / h, s = (b[1] - a[1]) / h, sl = j => (j <= 0 || j >= n - 1) ? s : (() => { const l = (T[j][1] - T[j - 1][1]) / (T[j][0] - T[j - 1][0]), r = (T[j + 1][1] - T[j][1]) / (T[j + 1][0] - T[j][0]); return l * r <= 0 ? 0 : 2 * l * r / (l + r); })();
    const m0 = sl(i - 1), m1 = sl(i), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * h * m1;
  },
  /* a mound: centre, radii, tilt, height, how flat its top is */
  g(x, y, cx, cy, rx, ry, p = 1, tilt = 0) { let dx = x - cx, dy = y - cy; if (tilt) { const c = Math.cos(tilt), s = Math.sin(tilt), q = dx * c + dy * s; dy = -dx * s + dy * c; dx = q; } const q = (dx / rx) ** 2 + (dy / ry) ** 2; return q > 9 ? 0 : Math.exp(-Math.pow(q, p)); },
  /* a groove or ridge along a line */
  seg(x, y, x0, y0, x1, y1, w) { const dx = x1 - x0, dy = y1 - y0, t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1), a = x - x0 - dx * t, b = y - y0 - dy * t, q = (a * a + b * b) / (w * w); return q > 9 ? 0 : Math.exp(-q); },
  wrap(a) { return a - TAU * Math.round(a / TAU); },

  /* the bare skeleton, with nothing on it */
  rig(o) {
    const K = SF.std('#222'), hum = new Humanoid(Object.assign({ skin: '#222222', skinMat: K, shirtMat: K, pantsMat: K, shoeMat: K, gloveMat: K, body: 'm', muscle: false, sleeves: 'long', hair: 'Bald', hiFace: false, face: { skin: '#222222', eyes: 'Classic', eyeColor: '#000000', mouth: 'Neutral', hairColor: '#000000', browColor: '#000000' } }, o));
    const gone = []; hum.root.traverse(m => { if (m.isMesh) { if (m === hum.headMesh || m === hum.torso) m.visible = false; else gone.push(m); } }); for (const m of gone) { m.geometry.dispose(); m.parent.remove(m); }
    const J = hum.j, d = hum.dim, r = hum.headR, sx = d.tw * (o.shw || 1.0) + 0.012 * d.A; for (const k of ['L', 'R']) { J['sh' + k].position.set((k === 'L' ? 1 : -1) * sx, o.shy || -0.085, -0.004); hum.rest['sh' + k].copy(J['sh' + k].position); }
    return { hum, J, d, r, H: grp(J.head, 0, r * 1.02, 0), L: {}, R: {}, hands: {}, mus: 1 };
  },

  /* ---- torso: in spine space, x measured in chest half-widths, v the height from hips to neck ---- */
  torso(C, mat, o = {}) {
    const d = C.d, W = d.tw, L = d.L, mu = o.mus != null ? o.mus : C.mus, wa = o.waist || 0.64, ch = o.chest || 1.04, g = this.g, S = this.ss, seg = this.seg, N = 2 / (o.sq || 2.35), dp = o.deep || 1, ab = o.abs != null ? o.abs : 1, pc = o.pecs != null ? o.pecs : 1;
    const TW = o.TW || [[0, wa * 1.04], [0.08, wa * 1.03], [0.22, wa * 0.96], [0.36, lerp(wa, ch, 0.22)], [0.52, lerp(wa, ch, 0.64)], [0.66, ch * 0.96], [0.78, ch], [0.86, ch * 0.97], [0.92, ch * 0.8], [0.965, 0.54], [1.0, 0.36], [1.02, 0.3]];
    const TF = [[0, wa * 0.66], [0.2, wa * 0.68], [0.36, 0.49], [0.55, 0.53], [0.72, 0.55], [0.84, 0.48], [0.93, 0.34], [1.02, 0.24]], TB = [[0, wa * 0.66], [0.16, wa * 0.58], [0.34, 0.42], [0.56, 0.5], [0.74, 0.56], [0.86, 0.48], [0.95, 0.32], [1.02, 0.24]];
    const front = (x, y) => {
      const X = Math.abs(x); let h = 0;
      if (y > 0.5) { // chest
        const yb = 0.655 + 0.02 * S(0.1, 0.4, X) + 0.11 * S(0.5, 0.95, X); let q = S(yb - 0.022, yb + 0.05, y) * (1 - S(0.79, 0.93, y)) * S(0.0, 0.13, X) * (1 - S(0.72, 1.02, X)); q = Math.sqrt(q + 1e-6) - 0.001; h += pc * 0.105 * mu * q * (1 - 0.25 * S(0.7, 0.9, y));
        h -= 0.02 * mu * pc * seg(X, y, 0.06, 0.655, 0.5, 0.655, 0.03); h += 0.03 * mu * seg(X, y, 0.12, 0.925, 0.75, 0.945, 0.022); h -= 0.02 * mu * seg(X, y, 0.18, 0.895, 0.7, 0.905, 0.03);
      }
      if (ab && y < 0.66) {
        for (let i = 0; i < 4; i++) { const cy = 0.16 + i * 0.12 + (i === 0 ? -0.02 : 0), w = i === 0 ? 0.15 : 0.165; h += ab * 0.052 * mu * Math.sqrt(g(X, y, 0.18, cy, w, i === 0 ? 0.085 : 0.056, 2.2)); }
        for (let i = 0; i < 3; i++) h += ab * 0.04 * mu * g(X, y, 0.66 + i * 0.05, 0.475 + i * 0.062, 0.13, 0.026, 1.4, 0.45);
        h += ab * 0.035 * mu * g(X, y, 0.53, 0.26, 0.15, 0.14, 1.5, 0.12); h -= ab * 0.03 * mu * seg(X, y, 0.14, 0.02, 0.56, 0.17, 0.045); h -= ab * 0.018 * mu * seg(X, y, 0.36, 0.1, 0.37, 0.5, 0.035); h += ab * 0.03 * mu * seg(X, y, 0.1, 0.615, 0.5, 0.5, 0.03);
      }
      return h;
    };
    const back = (x, y) => {
      const X = Math.abs(x); let h = 0; h += 0.055 * mu * g(X, y, 0.16, 0.84, 0.28, 0.17, 1.3, -0.3); h += 0.06 * mu * Math.sqrt(g(X, y, 0.52, 0.74, 0.27, 0.1, 1.8, -0.25)); h += 0.03 * mu * g(X, y, 0.78, 0.68, 0.13, 0.06, 1.4, 0.4); h += 0.055 * mu * g(X, y, 0.52, 0.47, 0.26, 0.2, 1.5, -0.35); h += 0.05 * mu * g(X, y, 0.15, 0.22, 0.11, 0.26, 1.4);
      h -= 0.05 * mu * g(x, y, 0, 0.42, 0.06, 0.46, 1); h -= 0.025 * mu * seg(X, y, 0.28, 0.66, 0.75, 0.6, 0.035); return h;
    };
    const f = (a, v) => {
      const sa = Math.sin(a), ca = Math.cos(a), y = v * 1.02, w = this.tab(TW, y), x = Math.sign(sa) * Math.pow(Math.abs(sa), N), zz = Math.sign(ca) * Math.pow(Math.abs(ca), N), F = ca >= 0, D = this.tab(F ? TF : TB, y) * dp, k = S(0, 0.45, Math.abs(zz));
      let h = (F ? front(x * w, y) : back(x * w, y)) * k; if (o.f) h += o.f(x * w, y, F) * k; const lat = (o.lat != null ? o.lat : 0.05) * mu * (1 - k) * g(0, y, 0, 0.56, 1, 0.17);
      return [x * w * W * (1 + h * 0.12 + lat), y * L - 0.02, (zz * D + (F ? h : -h)) * W];
    };
    const T = new SSurf(C.J.spine, f, { nu: o.nu || 84, nv: o.nv || 64 }); C.T = T; T.W = W;
    /* the angle at which the surface is x chest-widths from the middle at height py */
    T.ax = (x, py, bk) => { const w = this.tab(TW, py), a = Math.asin(clamp(Math.pow(Math.min(1, Math.abs(x) / w), 1 / N), 0, 1)) * Math.sign(x || 1); return bk ? Math.PI * Math.sign(x || 1) - a : a; };
    T.L = (m, pts, R, q = {}) => T.line(m, pts.map(([x, py]) => [T.ax(x, py, q.back), py / 1.02]), R, q); T.at = (x, py, off, bk) => T.on(T.ax(x, py, bk), py / 1.02, off); T.S = (m, x, py, r, k, bk) => T.stud(m, T.ax(x, py, bk), py / 1.02, r, k); T.z = (x, py, bk) => T.p(T.ax(x, py, bk), py / 1.02);
    if (mat) { const m = T.skin(mat, o); C.hum.torso.parent.remove(C.hum.torso); C.hum.torso = m; } return T;
  },
  neck(C, mat, o = {}) { const k = (o.k || 1) * Math.sqrt(C.d.B), S = new SSurf(C.J.neck, (a, v) => { const y = lerp(-0.1, 0.115, v), w = this.tab([[-0.1, 0.12], [-0.055, 0.088], [0, 0.066], [0.06, 0.06], [0.115, 0.066]], y) * k, s = Math.abs(this.wrap(a)), st = 0.006 * this.g(s, y, 0.55 - (y + 0.05) * 3.4, y, 0.2, 1) * (o.mus != null ? o.mus : 1), w2 = w * (1 + 0.06 * this.g(s, 0, Math.PI, 0, 0.9, 1)) * (1 - 0.3 * this.ss(-0.02, -0.07, y) * Math.max(0, -Math.cos(a))) + st; return [Math.sin(a) * w2, y, Math.cos(a) * w2 * 0.96 - 0.008 + (y > 0.04 ? (y - 0.04) * 0.12 : 0)]; }, { nu: 32, nv: 14 }); C.N = S; if (mat) S.skin(mat, { ink: 0.8 }); return S; },
  /* ---- hips ---- */
  pelvis(C, mat, o = {}) {
    const d = C.d, tb = C.T ? C.T.f(Math.PI / 2, 0)[0] : 0, tf = C.T ? C.T.f(0, 0)[2] : 0, W = (o.w || 1) * d.pw * 0.51, D = (o.d || 1) * d.pd * 0.6, w0 = o.top || (tb ? tb * 1.015 / W : 0.92), dz = tf && !o.top ? tf / D / Math.pow(w0, 0.7) : 1, S = new SSurf(C.J.hips, (a, v) => {
      const y = lerp(-0.155, 0.1, v), u = this.tab([[-0.155, 0.1], [-0.14, 0.42], [-0.1, 0.8], [-0.05, 0.98], [0.0, 1], [0.05, w0 * 0.98 + 0.02], [0.1, w0]], y), sa = Math.sin(a), ca = Math.cos(a), N = 0.86, x = Math.sign(sa) * Math.pow(Math.abs(sa), N), z = Math.sign(ca) * Math.pow(Math.abs(ca), N);
      let h = 0; const X = Math.abs(x * u); if (ca < 0) { h += 0.3 * this.ss(0.05, 0.5, -z) * this.g(X, y, 0.44, -0.045, 0.42, 0.075, 1.4) * (o.glute != null ? o.glute : 1); h -= 0.1 * this.g(x * u, y, 0, -0.04, 0.07, 0.09); } else { h += 0.12 * this.g(x * u, y, 0, -0.085, 0.3, 0.06) * (o.front != null ? o.front : 1); h -= 0.07 * this.seg(X, y, 0.15, -0.13, 0.95, 0.03, 0.05); }
      return [x * u * W, y, (z * Math.pow(u, 0.7) * lerp(1, dz, this.ss(0.02, 0.1, y)) + (ca < 0 ? -h : h)) * D];
    }, { nu: 56, nv: 26 }); C.P = S; S.W = W; S.D = D; if (mat) S.skin(mat, o); return S;
  },

  /* ---- limbs. side: +1 left (K = 'L'), -1 right; angle 0 front, +90 degrees is always the outside ---- */
  limb(par, s, y0, y1, T, B, o = {}) {
    const f = (a, v) => { const q = this.wrap(a * s), e = o.dome != null ? o.dome : 0.6, u = lerp(v, Math.sin(v * Math.PI / 2), e), y = lerp(y0, y1, u); let r = this.tab(T, y); for (const b of B) r += b[4] * this.g(this.wrap(q - b[0]), y, 0, b[1], b[2], b[3], b[5] || 1.2, b[6] || 0); return [Math.sin(a) * r * (o.sx || 1), y, Math.cos(a) * r * (o.sz || 1) + (o.z ? o.z(y) : 0)]; };
    const S = new SSurf(par, f, { nu: o.nu || 34, nv: o.nv || 30 }); S.s = s; S.A = a => a * s; return S;
  },
  arm(C, K, mat, o = {}) {
    const d = C.d, s = K === 'L' ? 1 : -1, ur = d.ur * (o.k || 1), fr = d.fr * (o.k || 1), ua = d.ua, fa = d.fa, m = o.mus != null ? o.mus : C.mus, J = C.J, dl = o.delt != null ? o.delt : 1;
    const U = this.limb(J['sh' + K], s, -ua * 1.04, ur * 1.35, [[-ua * 1.04, ur * 0.74], [-ua * 0.94, ur * 0.96], [-ua * 0.6, ur * 1.0], [-ua * 0.25, ur * 1.06], [0, ur * 1.22], [ur * 0.7, ur * 1.08], [ur * 1.15, ur * 0.62], [ur * 1.35, ur * 0.02]],
      [[1.45, -ua * 0.13, 1.35, ua * 0.21, ur * 0.6 * m * dl, 1.5], [1.5, -ua * 0.38, 0.5, ua * 0.12, ur * 0.3 * m * dl, 1.2], [0.7, -ua * 0.1, 0.3, ua * 0.2, -ur * 0.1 * m, 1], [2.3, -ua * 0.12, 0.3, ua * 0.2, -ur * 0.1 * m, 1], [-0.12, -ua * 0.6, 0.72, ua * 0.25, ur * 0.48 * m, 1.6], [2.55, -ua * 0.48, 0.6, ua * 0.28, ur * 0.4 * m, 1.5], [-2.75, -ua * 0.56, 0.6, ua * 0.25, ur * 0.3 * m, 1.4], [1.3, -ua * 0.74, 0.4, ua * 0.14, ur * 0.14 * m, 1.2], [Math.PI, -ua * 0.86, 0.4, ua * 0.12, -ur * 0.1 * m, 1]], { nu: 40, nv: 34, dome: 0.5 });
    const hk = (o.hk || Math.sqrt(d.A) * 1.08) * 0.0268, F = this.limb(J['el' + K], s, -fa * 1.0, fr * 1.35, [[-fa * 1.0, hk], [-fa * 0.92, hk * 1.02], [-fa * 0.72, lerp(hk, fr, 0.5)], [-fa * 0.36, fr * 1.06], [-fa * 0.12, fr * 1.04], [fr * 0.25, fr * 0.94], [fr * 0.95, fr * 0.56], [fr * 1.35, fr * 0.02]],
      [[0.8, -fa * 0.25, 0.8, fa * 0.21, fr * 0.36 * m, 1.35], [-0.95, -fa * 0.29, 0.8, fa * 0.21, fr * 0.34 * m, 1.35], [2.25, -fa * 0.33, 0.6, fa * 0.24, fr * 0.28 * m, 1.4], [-2.6, -fa * 0.38, 0.5, fa * 0.28, fr * 0.2 * m, 1.3], [Math.PI, -fr * 0.1, 0.5, fr * 0.8, fr * 0.26, 1.2], [-0.1, -fa * 0.62, 0.22, fa * 0.2, -fr * 0.08 * m, 1]], { nu: 34, nv: 30, dome: 0.4, sx: o.flat || 0.94, sz: 1.08 });
    C[K].U = U; C[K].F = F; U.y = t => U.vy(-ua * t); F.y = t => F.vy(-fa * t); if (mat) { U.skin(mat, o); F.skin(o.fore || mat, o); } return C[K];
  },
  leg(C, K, mat, o = {}) {
    const d = C.d, s = K === 'L' ? 1 : -1, tr = d.tr * (o.k || 1), sr = d.sr * (o.k || 1) * (o.kc || 1), th = d.thigh, sn = d.shin, m = o.mus != null ? o.mus : C.mus, J = C.J;
    const T = this.limb(J['hip' + K], s, -th * 1.03, tr * 0.95, [[-th * 1.03, tr * 0.66], [-th * 0.95, tr * 0.84], [-th * 0.75, tr * 0.92], [-th * 0.45, tr * 1.1], [-th * 0.12, tr * 1.22], [tr * 0.25, tr * 1.1], [tr * 0.75, tr * 0.62], [tr * 0.95, tr * 0.02]],
      [[0.12, -th * 0.4, 0.55, th * 0.36, tr * 0.2 * m, 1.5], [1.15, -th * 0.5, 0.65, th * 0.36, tr * 0.22 * m, 1.5], [-0.75, -th * 0.76, 0.5, th * 0.14, tr * 0.26 * m, 1.5], [0.85, -th * 0.8, 0.4, th * 0.12, tr * 0.12 * m, 1.3], [-1.4, -th * 0.22, 0.6, th * 0.22, tr * 0.14 * m, 1.3], [2.6, -th * 0.5, 0.5, th * 0.34, tr * 0.2 * m, 1.4], [-2.6, -th * 0.5, 0.5, th * 0.34, tr * 0.2 * m, 1.4], [1.85, -th * 0.5, 0.18, th * 0.34, -tr * 0.07 * m, 1]], { nu: 40, nv: 34, dome: 0.35, z: y => y > -th * 0.6 ? 0 : 0 });
    const S = this.limb(J['knee' + K], s, -sn * 1.0, sr * 1.35, [[-sn * 1.0, sr * 0.74], [-sn * 0.88, sr * 0.7], [-sn * 0.65, sr * 0.86], [-sn * 0.3, sr * 1.1], [-sn * 0.08, sr * 1.04], [sr * 0.2, sr * 1.04], [sr * 0.9, sr * 0.72], [sr * 1.35, sr * 0.02]],
      [[0, sr * 0.1, 0.6, sr * 0.62, sr * 0.24, 1.8], [0, -sr * 0.95, 0.3, sr * 0.35, sr * 0.12, 1.2], [-2.45, -sn * 0.27, 0.72, sn * 0.18, sr * 0.6 * m, 1.6], [2.4, -sn * 0.25, 0.68, sn * 0.165, sr * 0.52 * m, 1.6], [Math.PI, -sn * 0.27, 0.16, sn * 0.18, -sr * 0.14 * m, 1], [0.55, -sn * 0.36, 0.4, sn * 0.26, sr * 0.16 * m, 1.3], [Math.PI, -sn * 0.85, 0.35, sn * 0.14, sr * 0.1, 1], [1.5, -sn * 0.97, 0.4, sr * 0.4, sr * 0.14, 1.4], [-1.5, -sn * 0.95, 0.4, sr * 0.4, sr * 0.14, 1.4]], { nu: 38, nv: 34, dome: 0.4 });
    C[K].T = T; C[K].S = S; T.y = t => T.vy(-th * t); S.y = t => S.vy(-sn * t); if (mat) { T.skin(mat, o); S.skin(o.shin || mat, o); } return C[K];
  },

  /* ---- hands: wrist at the origin, fingers down, palm toward the body, thumb forward ---- */
  HK: {
    open: { c: [[0.16, 0.3, 0.2], [0.22, 0.36, 0.24], [0.28, 0.42, 0.28], [0.34, 0.46, 0.3]], sp: [0.07, 0.02, -0.03, -0.09], t: [[-0.01, -0.028, 0.032], [-0.02, -0.058, 0.052], [-0.028, -0.084, 0.056]] },
    fist: { c: [[1.42, 1.62, 1.1], [1.48, 1.66, 1.1], [1.5, 1.66, 1.1], [1.5, 1.62, 1.1]], sp: [0, 0, 0, 0], t: [[-0.012, -0.03, 0.034], [-0.034, -0.06, 0.038], [-0.05, -0.08, 0.014]] },
    point: { c: [[0.02, 0.05, 0.03], [1.4, 1.66, 1.1], [1.5, 1.66, 1.1], [1.5, 1.62, 1.1]], sp: [0.02, 0, 0, 0], t: [[-0.012, -0.03, 0.034], [-0.034, -0.06, 0.036], [-0.05, -0.078, 0.01]] },
    splay: { c: [[-0.06, 0.12, 0.1], [-0.02, 0.12, 0.08], [0, 0.14, 0.1], [0.04, 0.16, 0.12]], sp: [0.3, 0.09, -0.12, -0.34], t: [[-0.006, -0.024, 0.032], [-0.014, -0.04, 0.066], [-0.016, -0.052, 0.096]] },
    claw: { c: [[0.12, 0.85, 0.75], [0.1, 0.9, 0.75], [0.14, 0.9, 0.78], [0.2, 0.9, 0.8]], sp: [0.24, 0.07, -0.1, -0.28], t: [[-0.01, -0.028, 0.032], [-0.03, -0.044, 0.062], [-0.052, -0.06, 0.066]] },
    grip: { c: [[1.1, 1.25, 0.9], [1.14, 1.3, 0.9], [1.16, 1.3, 0.9], [1.18, 1.28, 0.9]], sp: [0, 0, 0, 0], t: [[-0.014, -0.03, 0.034], [-0.042, -0.056, 0.034], [-0.062, -0.076, 0.012]] }
  },
  handGeo(k, s, kind, o = {}) {
    const gl = o.part === 'glove', gk = gl ? 1.13 : 1, key = [k.toFixed(3), s, kind, o.thin || 1, gl ? 'g' + (o.seg || 1) : 0].join('|'); if (this._hg.has(key)) return this._hg.get(key).clone();
    const D = this.HK[kind], parts = [], I = new THREE.Quaternion(), up = V3(0, 1, 0), th = o.thin || 1, blob = (p, sx, sy, sz, q) => parts.push({ geo: new THREE.SphereGeometry(1, 12, 9), m: new THREE.Matrix4().compose(p.clone().multiplyScalar(k), q || I, V3(sx * k, sy * k, sz * k)) });
    const bone = (a, b, r0, r1) => { const v = b.clone().sub(a), l = v.length(), g = new THREE.CylinderGeometry(r1 * k, r0 * k, l * k, 10, 1, true); parts.push({ geo: g, m: new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5 * k), new THREE.Quaternion().setFromUnitVectors(up, v.normalize()), V3(1, 1, 1)) }); };
    // palm: one smooth slab, wider at the knuckles
    { const P = [], U = [], X = [], nu = 22, nv = 12; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, a = i / nu * TAU, y = lerp(0.016, -0.094, v), e = Math.sqrt(Math.max(0.0001, 1 - Math.pow(Math.abs(v * 2 - 1), 7))), hz = this.tab([[0, 0.023], [0.25, 0.026], [0.6, 0.0355], [0.86, 0.0385], [1, 0.037]], v) * e * gk, hx = this.tab([[0, 0.019], [0.3, 0.0165], [0.75, 0.0145], [1, 0.0125]], v) * e * (gl ? 1.2 : 1), sa = Math.sin(a), ca = Math.cos(a), x = Math.sign(sa) * Math.pow(Math.abs(sa), 0.8) * hx, z = Math.sign(ca) * Math.pow(Math.abs(ca), 0.8) * hz; P.push(x * k, y * k, (z - 0.001) * k); U.push(i / nu, v); if (i < nu && j < nv) { const q = j * (nu + 1) + i; X.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(X); g.computeVertexNormals(); parts.push({ geo: g, m: new THREE.Matrix4() }); }
    blob(V3(-s * 0.007, -0.042, 0.02), 0.0145, 0.03, 0.016); blob(V3(-s * 0.006, -0.05, -0.02), 0.0125, 0.034, 0.014);
    const Z = [0.0275, 0.0095, -0.0088, -0.0262], R = [0.0094, 0.0098, 0.0093, 0.0083], LN = [[0.037, 0.024, 0.02], [0.041, 0.028, 0.021], [0.038, 0.026, 0.021], [0.031, 0.02, 0.018]], YK = [-0.085, -0.088, -0.0865, -0.081];
    const tips = []; for (let i = 0; i < 4; i++) { let p = V3(s * 0.001, YK[i], Z[i]), a = 0; blob(p.clone().add(V3(s * 0.003, 0.002, 0)), R[i] * 1.12, R[i] * 1.15, R[i] * 1.02); for (let q = 0; q < (gl ? (o.seg || 1) : 3); q++) { a += D.c[i][q]; const n = p.clone().addScaledVector(V3(-s * Math.sin(a), -Math.cos(a), D.sp[i] * (q ? 0.7 : 1)), LN[i][q] * (o.len || 1)), r0 = R[i] * th * (1 - q * 0.08) * (gl ? 1.22 : 1), r1 = R[i] * th * (0.94 - q * 0.1) * (gl ? 1.22 : 1); if (gl && q === (o.seg || 1) - 1) n.lerp(p, 0.3); bone(p, n, r0, r1); blob(n, r1 * 1.02, gl ? r1 * 0.3 : r1 * 1.02, r1 * 1.02); p = n; } tips.push(p); }
    const t = D.t.map(([x, y, z]) => V3(s * x, y, z)); bone(t[0], t[1], 0.0132, 0.0112); blob(t[1], 0.0113, 0.0113, 0.0113); if (!gl) { bone(t[1], t[2], 0.0108, 0.0092); blob(t[2], 0.0093, 0.0093, 0.0093); } else blob(t[0].clone().lerp(t[1], 0.6), 0.0148, 0.016, 0.0148);
    const g = mergeParts(parts); this._hg.set(key, g); return g.clone();
  },
  /* where the knuckles and finger joints are, for rings and studs */
  knuckle(k, s, kind, i, q = 0) { const D = this.HK[kind], Z = [0.0275, 0.0095, -0.0088, -0.0262], LN = [[0.037, 0.024, 0.02], [0.041, 0.028, 0.021], [0.038, 0.026, 0.021], [0.031, 0.02, 0.018]], YK = [-0.085, -0.088, -0.0865, -0.081], p = V3(s * 0.001, YK[i], Z[i]), v = V3(0, -1, 0); let a = 0; for (let j = 0; j < Math.max(1, q); j++) { a += D.c[i][j]; v.set(-s * Math.sin(a), -Math.cos(a), D.sp[i] * (j ? 0.7 : 1)); if (j < q) p.addScaledVector(v, LN[i][j]); } const n = V3(s * Math.cos(a), -Math.sin(a), 0); return { p: p.multiplyScalar(k), n, v: v.clone() }; },
  /* a hand that can change shape: dress(group, kind, s, k) adds gloves, rings and studs to each shape */
  hand(C, K, mat, o = {}) {
    const s = K === 'L' ? 1 : -1, k = o.k || Math.sqrt(C.d.A) * 1.08, H = C.hands[K] = { par: C.J['hand' + K], made: {}, now: null, s, k }; H.show = kind => {
      if (H.now === kind) return; if (H.now && H.made[H.now]) H.made[H.now].visible = false; let g = H.made[kind];
      if (!g) { g = H.made[kind] = grp(H.par); const m = mesh(this.handGeo(k, s, kind, o), mat, g); void m; if (o.dress) o.dress(g, kind, s, k); g.traverse(q => { if (q.isMesh) { q.castShadow = false; q.receiveShadow = false; } }); H.par.updateWorldMatrix(true, false); this.fuse(g, new Set()); }
      g.visible = true; H.now = kind;
    }; H.show(o.kind || 'open'); return H;
  },
  grip(m, L, R) { const H = m.hands; if (!H) return; if (H.L && L) H.L.show(L); if (H.R && R) H.R.show(R); },

  /* ---- feet: a shoe turned along its length ---- */
  foot(C, K, mat, o = {}) {
    const s = K === 'L' ? 1 : -1, len = (o.len || 1) * 0.275, w = (o.w || 1) * 0.051, hh = (o.h || 1) * 0.1, par = C.J['foot' + K], pt = o.point != null ? o.point : 0.35, lift = o.heel || 0, g0 = -0.075;
    const TW = [[0, 0.5], [0.04, 0.74], [0.16, 0.84], [0.36, 0.72], [0.6, 0.96], [0.78, 1.02 - pt * 0.12], [0.9, 0.86 - pt * 0.36], [0.97, 0.56 - pt * 0.34], [1, 0.1]], TH = [[0, 0.6], [0.05, 0.86], [0.2, 1], [0.34, 0.94], [0.5, 0.66], [0.68, 0.48], [0.85, 0.36], [0.96, 0.24], [1, 0.1]];
    const S = new SSurf(par, (a, v) => { const z = lerp(-0.088, len - 0.088, v < 0.5 ? v : v), W = this.tab(TW, v) * w, H = this.tab(TH, v) * hh, sa = Math.sin(a), ca = Math.cos(a), base = g0 + 0.008 + lift * this.ss(0.62, 0.28, v) + (o.curl || 0) * this.ss(0.8, 1, v), x = Math.sign(sa) * Math.pow(Math.abs(sa), 0.72) * W * (ca > 0 ? 1 - 0.28 * ca * this.ss(0.15, 0.45, v) : 1), y = ca > 0 ? base + H * Math.pow(ca, 0.8) : base + 0.012 * ca * 0.5; return [x + s * 0.012 * this.ss(0.3, 0.75, v) * (1 - this.ss(0.9, 1, v) * pt) - s * 0.004, y, z]; }, { nu: 30, nv: 26, flip: true }); C[K].B = S;
    const m = S.skin(mat, { ink: 0.5 }); if (o.sole) { const P = [], n = 18, sh = new THREE.Shape(); for (let i = 0; i <= n; i++) { const v = i / n, q = S.f(Math.PI * 0.56, v); P.push([q[0], q[2]]); } for (let i = n; i >= 0; i--) { const q = S.f(-Math.PI * 0.56, i / n); P.push([q[0], q[2]]); } P.forEach(([x, z], i) => i ? sh.lineTo(x * 1.06, z) : sh.moveTo(x * 1.06, z)); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.011, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.003, bevelSegments: 1, curveSegments: 6 }); g.rotateX(Math.PI / 2); if (lift) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = (p.getZ(i) + 0.088) / len; p.setY(i, p.getY(i) + lift * this.ss(0.62, 0.28, v)); } g.computeVertexNormals(); } mesh(g, o.sole, par, 0, g0 + 0.012, 0); if (o.block !== false) { const hb = mesh(roundedBox(w * 1.5, 0.018 + lift, 0.07, 0.006), o.sole, par, -s * 0.002, g0 + (lift - 0.004) / 2, -0.05); void hb; } }
    return m;
  },

  /* ---- heads. Everything is measured in head radii; x across, y up, the face looks along +z ---- */
  head(C, mat, o = {}) {
    const r = C.r * (o.k || 1), S = this.ss, g = this.g, seg = this.seg, jw = o.jaw || 1, w = o.w || 1, cn = o.chin != null ? o.chin : 1, br = o.brow != null ? o.brow : 1, ns = o.nose != null ? o.nose : 1, lp = o.lips != null ? o.lips : 1, ck = o.cheek != null ? o.cheek : 1, sk = o.socket != null ? o.socket : 1, top = o.top || 1.12, hc = o.hollow != null ? o.hollow : 1, ex = o.ex || 0.34, ey = o.ey != null ? o.ey : 0.06;
    const TX = o.TX || [[-1.12, 0.16], [-1.04, 0.36 * jw], [-0.86, 0.56 * jw], [-0.55, 0.72 * jw], [-0.2, 0.84], [0.15, 0.9], [0.5, 0.92], [0.8, 0.8], [0.98, 0.56], [top, 0.02]], TF = o.TF || [[-1.12, 0.5], [-1.04, 0.72], [-0.86, 0.83], [-0.5, 0.85], [0, 0.9], [0.4, 0.94], [0.72, 0.82], [0.96, 0.5], [top, 0.02]], TB = o.TB || [[-1.12, -0.1], [-1.0, 0.0], [-0.8, 0.25], [-0.5, 0.6], [-0.1, 0.9], [0.3, 1.02], [0.65, 0.92], [0.95, 0.54], [top, 0.02]];
    const feat = (x, y) => {
      const X = Math.abs(x); let h = 0; h += 0.085 * br * seg(X, y, 0.08, 0.2, 0.52, 0.26, 0.1); h -= 0.02 * br * g(x, y, 0, 0.24, 0.06, 0.08); h -= 0.15 * sk * g(X, y, ex, ey, 0.21, 0.125, 1.5, 0.08); h -= 0.05 * sk * g(X, y, 0.15, 0.02, 0.07, 0.12);
      if (ns) { const u = S(0.2, -0.26, y), q = y > -0.34 ? 1 - S(-0.255, -0.335, y) : 0; h += ns * q * lerp(0.03, 0.3, Math.pow(u, 1.15)) * g(x, 0, 0, 0, lerp(0.085, 0.135, u), 1, 1.3) * S(0.3, 0.12, y); h += ns * 0.1 * g(X, y, 0.115, -0.235, 0.065, 0.065, 1.3); }
      h += 0.085 * ck * g(X, y, 0.53, -0.14, 0.2, 0.13, 1.1, -0.35); h -= 0.065 * hc * g(X, y, 0.5, -0.5, 0.15, 0.2); h -= 0.03 * hc * seg(X, y, 0.17, -0.26, 0.31, -0.5, 0.045);
      if (lp) { h += 0.075 * lp * g(X, y, 0.045, -0.475, 0.16, 0.042, 1.4); h += 0.085 * lp * g(x, y, 0, -0.588, 0.165, 0.05, 1.5); h -= 0.065 * lp * seg(X, y, 0, -0.53, 0.25, -0.54, 0.024); h -= 0.018 * lp * g(x, y, 0, -0.39, 0.035, 0.05); h -= 0.045 * lp * g(x, y, 0, -0.7, 0.16, 0.05); }
      h += 0.115 * cn * g(x, y, 0, -0.88, 0.22, 0.13, 1.3); h -= 0.03 * cn * g(x, y, 0, -0.92, 0.03, 0.08) * (o.cleft || 0); h -= 0.04 * g(X, y, 0.72, 0.24, 0.1, 0.16); return h;
    };
    const f = (a, v) => { const t = lerp(v, (1 - Math.cos(v * Math.PI)) / 2, 0.45), y = lerp(-1.12, top, t), sa = Math.sin(a), ca = Math.cos(a), N = o.N || 0.88, x = Math.sign(sa) * Math.pow(Math.abs(sa), N) * this.tab(TX, y) * w, z = Math.sign(ca) * Math.pow(Math.abs(ca), N), D = this.tab(ca > 0 ? TF : TB, y); let h = 0, dx = 0; if (ca > 0) { h = (feat(x, y)) * S(0, 0.35, z); } if (o.f) { const q = o.f(x, y, ca > 0, a); if (typeof q === 'number') h += q * S(0, 0.35, Math.abs(z)); else { h += q[0]; dx = q[1] || 0; } } return [(x + dx) * r, y * r, (z * D + (ca > 0 ? h : -h)) * r]; };
    const Q = new SSurf(C.H, f, { nu: o.nu || 88, nv: o.nv || 72, warp: u => { const t = (u - 0.5) * 2; return Math.PI * (0.55 * t + 0.45 * t * t * t); } }); C.F = Q; Q.r = r; Q.ex = ex; Q.ey = ey;
    Q.vh = y => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2, t = lerp(m, (1 - Math.cos(m * Math.PI)) / 2, 0.45); if (lerp(-1.12, top, t) < y) a = m; else b = m; } return (a + b) / 2; };
    Q.av = (x, y, bk) => { const W = this.tab(TX, y) * w, a = Math.asin(clamp(Math.pow(Math.min(1, Math.abs(x) / W), 1 / (o.N || 0.88)), 0, 1)) * Math.sign(x || 1); return [bk ? Math.PI * Math.sign(x || 1) - a : a, Q.vh(y)]; };
    Q.P = (x, y, off = 0, bk) => { const [a, v] = Q.av(x, y, bk); return Q.p(a, v, off * r); }; Q.L = (m, pts, R, q = {}) => Q.line(m, pts.map(([x, y]) => Q.av(x, y, q.back)), R * r, q); Q.at = (x, y, off = 0, bk) => { const [a, v] = Q.av(x, y, bk); return Q.on(a, v, off * r); };
    if (mat) Q.skin(mat, { ink: o.ink != null ? o.ink : 0.85, tint: o.tint }); if (mat && o.ears !== false) for (const s of [1, -1]) this.ear(C, o.earMat || mat, s, o.ear || 1); return Q;
  },
  ear(C, mat, s, k = 1) { const r = C.r, g = grp(C.H, s * 0.86 * r, -0.06 * r, -0.04 * r); g.rotation.set(0.12, s * 0.42, s * -0.06); SBody.E(g, mat, 0, 0, 0, 0.07 * r * k, 0.24 * r * k, 0.14 * r * k); const t = mesh(new THREE.TorusGeometry(0.15 * r * k, 0.035 * r * k, 7, 20, 4.4), mat, g, s * 0.045 * r * k, 0.05 * r * k, -0.01 * r); t.rotation.set(0, Math.PI / 2, 0.9); t.scale.set(0.85, 1.15, 1); SBody.E(g, mat, s * 0.02 * r, -0.2 * r * k, 0.04 * r, 0.05 * r * k, 0.08 * r * k, 0.07 * r * k); return g; },
  /* an eyeball set in the socket with real lids */
  eye(C, s, o = {}) {
    const Q = C.F, r = Q.r, R = (o.r || 0.17) * r, x = o.x != null ? o.x : Q.ex, y = o.y != null ? o.y : Q.ey, p = Q.P(s * x, y), g = grp(C.H, p.x, p.y, p.z - R * (o.sink != null ? o.sink : 0.42)); g.rotation.set(o.pitch || 0, s * (o.yaw != null ? o.yaw : 0.2), s * (o.tilt != null ? o.tilt : 0.1), 'YXZ'); g.scale.set(o.sx || 1.18, o.sy || 0.86, 1);
    const E = Buff.E; E(g, o.white, 0, 0, 0, R, R, R); if (o.iris) { const l = o.look || [0, 0], q = grp(g, 0, 0, 0); q.rotation.set(-l[1], l[0] * 1, 0); const i = o.ir || 0.5; E(q, o.iris, 0, 0, R * 0.62, R * i, R * i, R * 0.42); if (o.pupil) E(q, o.pupil, 0, 0, R * 0.84, R * i * (o.slit || 0.42), R * i * (o.slit ? 0.85 : 0.42), R * 0.215); if (o.glint !== false) E(q, o.glint || o.white, -R * 0.16, R * 0.18, R * 1.0, R * 0.09, R * 0.09, R * 0.06); }
    if (o.lid) { const up = mesh(new THREE.SphereGeometry(R * 1.1, 22, 10, 0, TAU, 0, Math.PI * 0.5), o.lid, g); up.rotation.x = o.open != null ? o.open : -0.42; const lo = mesh(new THREE.SphereGeometry(R * 1.08, 22, 10, 0, TAU, 0, Math.PI * 0.5), o.lid, g); lo.rotation.x = Math.PI - (o.low != null ? o.low : -0.36); if (o.lash) { const c = []; const b = up.rotation.x; for (let i = 0; i <= 12; i++) { const a = -1.25 + i / 12 * 2.5; c.push(V3(Math.sin(a) * R * 1.11, 0, Math.cos(a) * R * 1.11).applyEuler(new THREE.Euler(b, 0, 0))); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 14, R * (o.lw || 0.1), 6, false), o.lash, g); } }
    return g;
  },
  brow(C, mat, s, pts, o = {}) { const Q = C.F, r = Q.r, P = pts.map(([x, y]) => Q.P(s * x, y, o.off != null ? o.off : 0.02)); return mesh(taperTube(new THREE.CatmullRomCurve3(P), 12, 7, u => r * (o.w || 0.055) * (0.35 + 0.65 * Math.sin(Math.PI * clamp(0.16 + u * 0.8, 0, 1))), V3(0, 0, 1), 0.6), mat, C.H); },

  /* ---- cloth and hair ---- */
  /* a hanging cloth between a top edge and a bottom edge (functions of u 0..1), with folds */
  drape(par, mat, A, B, o = {}) {
    const nu = o.nu || 34, nv = o.nv || 14, P = [], U = [], I = [], W = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, t = j / nv, a = A(u), b = B(u), p = a.clone().lerp(b, t); const fo = o.fold ? o.fold(u, t) : 0, n = o.out ? o.out(u, t) : V3(0, 0, 1); p.addScaledVector(n, fo + (o.bow || 0) * Math.sin(Math.PI * t)); P.push(p.x, p.y, p.z); U.push(u, t); if (i < nu && j < nv) { const k = j * W + i; I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return mesh(g, mat, par);
  },
  /* a tapering lock, horn or tail through points */
  horn(par, mat, pts, r0, r1 = 0.001, o = {}) { return mesh(taperTube(new THREE.CatmullRomCurve3(pts), o.n || pts.length * 5, o.r || 9, u => lerp(r0, r1, Math.pow(u, o.p || 1)) * (o.bul ? 1 + o.bul * Math.sin(Math.PI * u) : 1), o.axis || V3(0, 0, 1), o.flat || 1), mat, par); },
  /* a ribbed hose: rings along a curve */
  ribs(par, mat, pts, R, n, o = {}) { const c = new THREE.CatmullRomCurve3(pts, !!o.closed), N = n * 5, g = new THREE.TubeGeometry(c, N, 1, 10, !!o.closed), p = g.attributes.position, v = V3(); for (let i = 0; i <= N; i++) { const u = i / N, q = c.getPointAt(Math.min(u, 1)), k = R * (o.k ? o.k(u) : 1) * (0.84 + 0.16 * Math.pow(Math.abs(Math.sin(u * n * Math.PI)), 0.6)); for (let j = 0; j <= 10; j++) { const a = i * 11 + j; v.fromBufferAttribute(p, a).sub(q).multiplyScalar(k).add(q); p.setXYZ(a, v.x, v.y, v.z); } } g.computeVertexNormals(); if (!o.closed) for (const e of [0, 1]) { const q = c.getPointAt(e), s = R * (o.k ? o.k(e) : 1) * 0.86; SBody.E(par, mat, q.x, q.y, q.z, s, s, s); } return mesh(g, mat, par); },
  /* round plate with a raised rim, facing +z */
  disc(par, mat, r, th, o = {}) { const m = mesh(new THREE.CylinderGeometry(r, r * 1.04, th, o.n || 28), o.face || mat, par); m.rotation.x = Math.PI / 2; const t = mesh(new THREE.TorusGeometry(r * 0.94, th * 0.42, 7, 30), mat, par, 0, 0, th * 0.5); return [m, t]; },

  /* ---- armour and dress pieces ---- */
  /* part of an ellipsoid, rim at v = 0, crown at v = 1 */
  dome(par, rx, ry, rz, o = {}) { const t0 = o.to || Math.PI * 0.5; return new SSurf(par, (a, v) => { const th = lerp(t0, 0.001, v), k = o.f ? 1 + o.f(a, v) : 1, e = o.sq ? Math.pow(Math.abs(Math.cos(a)) ** o.sq + Math.abs(Math.sin(a)) ** o.sq, -1 / o.sq) : 1; return [Math.sin(a) * Math.sin(th) * rx * k * e, Math.cos(th) * ry * k, Math.cos(a) * Math.sin(th) * rz * k * e]; }, { nu: o.nu || 40, nv: o.nv || 18 }); },
  /* a shape spun round from a profile of [height, radius], squashed sx / sz */
  spin(par, mat, prof, sx = 1, sz = 1, n = 32, seg = 26) { const P = [], y0 = prof[0][0], y1 = prof[prof.length - 1][0]; for (let i = 0; i <= seg; i++) { const y = lerp(y0, y1, i / seg); P.push(new THREE.Vector2(Math.max(0.0008, this.tab(prof, y)), y)); } const m = mesh(new THREE.LatheGeometry(P, n), mat, par); m.scale.set(sx, 1, sz); return m; },
  /* a scarf or cowl: one roll of cloth round the neck that sags in front, its folds twisting round it */
  cowl(par, mat, o = {}) { const rx = o.rx || 0.115, rz = o.rz || 0.1, R = o.r || 0.04, dr = o.drop || 0.05, fw = o.fwd || 0.03; const S = new SSurf(par, (a, v) => { const b = v * TAU, c = Math.cos(a), fr = Math.max(0, c) ** 2, k = R * (1 + (o.full || 0.35) * fr) * (1 + 0.13 * Math.sin(b * 3 + Math.sin(a * 2 + (o.ph || 0)) * 2.4 + a) + 0.05 * Math.sin(b * 7 + a * 5)), q = (rx + Math.cos(b) * k), z = (rz + Math.cos(b) * k + fw * fr); return [Math.sin(a) * q, (o.y || 0) + Math.sin(b) * k * (1.15 + 0.4 * fr) - dr * fr + (o.up || 0) * Math.max(0, -c), c * z + (o.z || 0)]; }, { nu: 64, nv: 30 }); S.skin(mat, { ink: 1 }); return S; },
  /* hair in clumps: [how far down the skull, which way, the path it takes, how thick] all in head radii */
  locks(C, mat, list, o = {}) { const r = C.r, out = []; for (const [th, phi, ctl, w] of list) { const bi = th < 0.5 ? 0 : 1 + Math.floor(((phi / TAU + 1.0625) % 1) * 8), Q = out[bi] || (out[bi] = { g: grp(C.H), ph: rand(0, TAU) }); const n = V3(Math.sin(th) * Math.sin(phi), Math.cos(th), Math.sin(th) * Math.cos(phi)), b = V3(n.x * 0.86, n.y * 1.0, n.z * 0.92).multiplyScalar(r * (o.in || 0.9)), g = grp(Q.g, b.x, b.y, b.z), P = [V3(0, 0, 0)]; let p = V3(); for (const c of ctl) { p = p.clone().add(V3(c[0] * r, c[1] * r, c[2] * r)); P.push(p); } mesh(taperTube(new THREE.CatmullRomCurve3(P), o.n || 16, 7, u => r * w * (u < 0.3 ? lerp(0.8, 1, u / 0.3) : Math.pow(1 - (u - 0.3) / 0.7, 0.85) + 0.02), n, o.flat || 0.5), mat, g); } return out.filter(Boolean); },
  ghostArms(C, a, b) { const G = [], W = C.d.tw; for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, g = grp(C.J.chest, s * (W + 0.05), -0.08 - (i >> 1) * 0.06, 0.02), m = mesh(capsule(0.06, 0.42, 8), a, g, 0, 0, 0.25); m.rotation.x = Math.PI / 2; mesh(new THREE.SphereGeometry(0.07, 10, 8), b, g, 0, 0, 0.52); g.visible = false; G.push({ g, s, ph: rand(0, TAU), rz: rand(-0.25, 0.25) }); } return G; },
  /* a cape or wide collar lying over the shoulders: i = [rx, rz, y] round the neck, o = [rx, rz] at the rim, ys / yf / yb = how high the rim sits at the sides, front and back */
  mantle(par, o = {}) { const I = o.i || [0.1, 0.095, 0.045], R = o.o || [0.36, 0.2], N = o.N || 0.85, ys = o.ys != null ? o.ys : 0.02, yf = o.yf != null ? o.yf : -0.13, yb = o.yb != null ? o.yb : -0.12; return new SSurf(par, (a, v) => { const t = 1 - v, sa = Math.sin(a), ca = Math.cos(a), k = Math.pow(t, o.k || 1), x = Math.sign(sa) * Math.pow(Math.abs(sa), N) * lerp(I[0], R[0], k), z = Math.sign(ca) * Math.pow(Math.abs(ca), N) * lerp(I[1], R[1], Math.pow(t, 0.7)), w = Math.abs(ca) ** 1.6, yr = lerp(ys, ca > 0 ? yf : yb, w), h = o.f ? o.f(a, t) : 0; return [x * (1 + h), lerp(I[2], yr, Math.pow(t, o.e || 1.5)) + h * 0.12 + (o.up || 0) * Math.sin(Math.PI * t), z * (1 + h) + (o.z || 0)]; }, { nu: o.nu || 64, nv: o.nv || 16 }); },
  /* a skirt: top and bottom are [rx, rz]; y0 and y1 may depend on the angle */
  skirt(par, mat, o) { const a0 = o.a0 != null ? o.a0 : -Math.PI, a1 = o.a1 != null ? o.a1 : Math.PI, N = o.N || 0.88, F = (f, a) => typeof f === 'function' ? f(a) : f, q = (R, y) => u => { const a = lerp(a0, a1, u), s = Math.sin(a), c = Math.cos(a), k = o.k ? o.k(a) : 1; return V3(Math.sign(s) * Math.pow(Math.abs(s), N) * R[0] * k, F(y, a), Math.sign(c) * Math.pow(Math.abs(c), N) * R[1] * k + (o.z || 0)); }; return this.drape(par, mat, q(o.top, o.y0), q(o.bot, o.y1), { nu: o.nu || 64, nv: o.nv || 12, bow: o.bow != null ? o.bow : 0.012, out: u => { const a = lerp(a0, a1, u); return V3(Math.sin(a), 0, Math.cos(a)); }, fold: (u, t) => (o.fold != null ? o.fold : 0.01) * t ** 0.8 * Math.sin(lerp(a0, a1, u) * Math.round(o.n || 12) + Math.sin(lerp(a0, a1, u) * 3) * 1.2) + (o.puff ? o.puff(lerp(a0, a1, u), t) : 0) }); },
  /* a strap across the torso from [x, py] to [x, py] */
  sash(T, mat, p0, p1, w, o = {}) { if (p0[1] > p1[1]) [p0, p1] = [p1, p0]; const X = t => lerp(p0[0], p1[0], t), Y = t => lerp(p0[1], p1[1], t) + (o.sag || 0) * Math.sin(Math.PI * t), d = o.back ? -1 : 1; return T.shell(mat, 0, 1, Object.assign({ off: 0.01, nu: 10, nv: 26, e: 0.14, strap: 1 }, o, { v0: null, a0: t => T.ax(X(t) - w * d, Y(t), o.back), a1: t => T.ax(X(t) + w * d, Y(t), o.back), vt: t => Y(t) / 1.02 })); },
  /* a solid arrow pointing +y */
  arrow(par, mat, len, w = 0.5, th = 0.3) { const k = JSON.stringify([len, w, th]); let g = this._hg.get(k); if (!g) { const s = new THREE.Shape(), a = len * w / 2, b = a * 0.42, h = len * 0.46; s.moveTo(-b, 0); s.lineTo(b, 0); s.lineTo(b * 0.9, h); s.lineTo(a, h); s.lineTo(0, len); s.lineTo(-a, h); s.lineTo(-b * 0.9, h); s.closePath(); g = new THREE.ExtrudeGeometry(s, { depth: len * th * 0.6, bevelEnabled: true, bevelThickness: len * th * 0.2, bevelSize: len * 0.03, bevelSegments: 2 }); g.translate(0, 0, -len * th * 0.3); this._hg.set(k, g); } return mesh(g, mat, par); },
  /* wrinkled leather or cloth round a limb */
  slouch(k = 0.004, n = 5, ph = 0) { return (u, t, a) => k * (Math.sin(t * n * TAU + Math.sin(a * 2 + ph) * 1.5 + ph) + 0.5 * Math.sin(t * n * 1.7 * TAU + a * 3 + ph * 2)) * Math.sin(Math.PI * clamp(t, 0, 1)); },

  _S: [new THREE.SphereGeometry(1, 8, 6), new THREE.SphereGeometry(1, 13, 9), new THREE.SphereGeometry(1, 22, 16)],
  /* an ellipsoid, as fine as its size needs */
  E(par, mat, x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0) { const R = Math.max(sx, sy, sz), m = mesh(SBody._S[R < 0.0135 ? 0 : R < 0.045 ? 1 : 2], mat, par, x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(ax, ay, az); return m; },
  /* ---- how each Stand waits: a held stance of its own, arms given as hand targets (see poses.js), breathing lightly ---- */
  idle: {}, stands(o) { for (const k in o) { const d = o[k]; this.idle[k] = { J: JPIK.build(d).J, L: d.hl || 'open', R: d.hr || 'open' }; } },
  stance(k, t) { const S = this.idle[k], P = {}; for (const j in S.J) P[j] = S.J[j].slice(); const b = Math.sin(t * 1.4) * 0.022, c = Math.sin(t * 0.7 + 1) * 0.03; for (const [j, i, v] of [['shL', 0, b], ['shR', 0, -b * 0.8], ['shL', 2, b * 0.6], ['shR', 2, -b * 0.6], ['elL', 0, -b], ['elR', 0, b], ['head', 1, c], ['spine', 1, -c * 0.4], ['hipL', 0, b * 0.5], ['kneeL', 0, -b * 0.6]]) { if (!P[j]) P[j] = [0, 0, 0]; P[j][i] = (P[j][i] || 0) + v; } return P; },
  /* the shape of the hands for each act: [left, right]; anything not listed is a fist */
  acts(m, act, k, tab) { const S = this.idle[k], q = tab && tab[act]; if (act === 0 || act == null) this.grip(m, S.L, S.R); else if (q) { const f = (m.side || 1) < 0 && q[2]; this.grip(m, f ? q[1] : q[0], f ? q[0] : q[1]); } else this.grip(m, 'fist', 'fist'); },

  /* give a Stand's poses the right hand shapes */
  hook(M, k, tab) { const p = M.pose; M.pose = function (m, act, t, dt) { const r = p.apply(this, arguments); if (m && m.hands) SBody.acts(m, act, k, tab); if (m && m.sway) for (const q of m.sway) { if (q.r0 == null) q.r0 = q.g.rotation[q.ax]; q.g.rotation[q.ax] = q.r0 + Math.sin(t * q.w + q.ph) * q.k; } return r; }; },
  /* bake every part into the nearest thing that moves, one mesh per material */
  fuse(root, live) {
    root.updateMatrixWorld(true); const jobs = new Map(), bin = [];
    root.traverse(o => {
      if (!o.isMesh || !o.visible || o.isInstancedMesh || o.children.length || o.userData.dyn || Array.isArray(o.material) || !o.geometry.attributes.uv || !o.geometry.attributes.normal) return;
      let n = o.parent, ok = true; while (n && n !== root && !live.has(n)) { if (!n.visible) ok = false; n = n.parent; } if (!ok || !n || o.matrixWorld.determinant() < 0) return;
      const k = o.material.uuid + (o.geometry.attributes.color ? 'c' : '') + o.renderOrder; let q = jobs.get(n); if (!q) jobs.set(n, q = new Map()); if (!q.has(k)) q.set(k, []); q.get(k).push(o);
    });
    for (const [n, q] of jobs) { const inv = n.matrixWorld.clone().invert(); for (const L of q.values()) { if (L.length < 2) continue; const G = L.map(o => o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld))), col = G[0].attributes.color ? G.map(g => g.attributes.color.array.slice()) : null, g = mergeGeos(G), m = new THREE.Mesh(g, L[0].material); if (col) { const A = new Float32Array(g.attributes.position.count * 3); let i = 0; for (const c of col) { A.set(c, i); i += c.length; } g.setAttribute('color', new THREE.BufferAttribute(A, 3)); } m.renderOrder = L[0].renderOrder; for (const o of L) bin.push(o); n.add(m); } }
    for (const o of bin) { let p = o.parent; p.remove(o); while (p && p !== root && !live.has(p) && !p.children.length && p.parent) { const a = p.parent; a.remove(p); p = a; } } return root;
  },
  /* close it up: merge what never moves and hand back the model */
  done(C, o = {}) {
    Buff.still(C.hum.root); const live = new Set(Object.values(C.J)), see = x => { if (!x || typeof x !== 'object') return; if (x.isObject3D) live.add(x); else if (x.g && x.g.isObject3D) live.add(x.g); }; for (const v of [...Object.values(o.fields || {}), ...(o.live || [])]) { see(v); if (Array.isArray(v)) v.forEach(see); } for (const K in C.hands) for (const k in C.hands[K].made) live.add(C.hands[K].made[k]); this.fuse(C.hum.root, live); let root = C.hum.root; if (o.wrap) { root = new THREE.Group(); root.add(C.hum.root); }
    return Object.assign({ root, hum: C.hum, j: C.J, hands: C.hands, side: 1 }, o.fields || {});
  }
};
