'use strict';
/* =====================================================================
   sticky.js: STICKY FINGERS (Mythical).
   A close-range fighter in blue and white padding, hung with gold zips.
   Whatever it touches gets a zipper, and zippers open.
     M1 ARI punches. Every third one on the same person leaves a zipper
        that bursts open.
     1  Zip Through: a zipper runs up the wall you're looking at and opens
        a way clean through it. You see through it, walk through it and
        shoot through it, and so can everybody else. Look at it and press 1
        again to shut it: anyone inside is pinched.
     2  Long Zip: the arm comes off along a zipper and flies out. It drags
        people to you, or drags you to a wall or up onto a roof.
     3  Zip Dive: into the floor. You're a zipper racing along the ground:
        nobody can see or hit you. Come up under someone with an uppercut.
     4  ARI ARI ARI: a punch rush, then they come apart in zipped pieces.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.sf = {
  name: 'Sticky Fingers', rarity: 'mythical', pal: ['#e9edf2', '#2f6be0', '#e2a72e'], feat: 'sf9', kit: 'sf', cry: 'ARI ARI ARI!', ability: 'Zippers',
  front: [1, 2, 3, 4, 5, 7], lift: 0, stealthOk: false,
  desc: 'Puts a zipper on anything it touches, and opens it. Click: ARI punches; every third one on the same person leaves a zipper that bursts open. 1 Zip Through: a zipper runs up the wall you are looking at and opens a way clean through it: walk through, see through, shoot through, and your friends can follow. Look at it and press 1 again to shut it and pinch whoever is inside. 2 Long Zip: your arm flies out on a zipper and drags people to you, or drags you to a wall or up onto a roof. 3 Zip Dive: slip into the floor and race along it as a zipper. Nobody can see or hit you. Press 3 again to burst out with an uppercut. 4 ARI ARI ARI: a punch rush, then they come apart in zipped pieces.'
};
if (!ARROW_POOL.includes('sf')) ARROW_POOL.push('sf');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.sf = '#3f7bf0';

const _zgO = new THREE.Vector3(), _zgD = new THREE.Vector3(), _zgB = new THREE.Box3(), _zgM = new THREE.Matrix4();
/* where a ray is inside a box: [in, out] or null */
function zgSpan(o, d, b, pad = 0) {
  let t0 = -1e9, t1 = 1e9;
  for (const ax of ['x', 'y', 'z']) {
    const lo = b.min[ax] - pad, hi = b.max[ax] + pad, dv = d[ax], ov = o[ax];
    if (Math.abs(dv) < 1e-9) { if (ov < lo || ov > hi) return null; continue; }
    let a = (lo - ov) / dv, c = (hi - ov) / dv; if (a > c) { const q = a; a = c; c = q; }
    if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return null;
  }
  return [t0, t1];
}

const ZG = {
  list: [], W: 0.74, MAX: 34, LIFE: 16, seq: 0, _m: null,
  /* opening half-width at height v (0..1) with the pull at p */
  hw(v, p) { const u = Math.min(1, p), q = v / Math.max(0.02, u); return q >= 1 ? 0 : this.W * this.sm(p / 1.25) * Math.pow(Math.max(0, Math.sin(Math.PI * (q + 0.18) / 1.18)), 0.55); },
  sm(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); },
  near(x, z, r) { const W = World.cur; return W && W.grid ? W.grid.near(x, z, r) : Phys.boxes(); },
  solid(b) { return !b.car && !b.ks; },
  groundAt(x, y, z) { return Phys.ground({ pos: V3(x, y, z), R: 0.3, H: 1.7 }, this.near(x, z, 2)); },
  /* can a person stand at x, y, z? */
  free(x, y, z) { for (const b of this.near(x, z, 1)) { if (!this.solid(b) || b.max.y < y + 0.37 || b.min.y > y + 1.8) continue; if (x + 0.36 > b.min.x && x - 0.36 < b.max.x && z + 0.36 > b.min.z && z - 0.36 < b.max.z) return false; } return true; },
  /* work out a way through: hit = a PSweep.world result. Returns { p, f, L, h } or a string saying why not */
  plan(hit) {
    const n = hit.n, W = World.cur; if (!W || Math.abs(n.y) > 0.5) return 'Aim at a wall.';
    if (hit.b.car) return 'Aim at a wall, not a car.';
    const f = n.clone().negate(), top = hit.b.max.y;
    // a post or a pole: there's no wall either side of where you aimed
    { const rx = -n.z, rz = n.x; let w = 0; for (const s of [-0.42, 0.42]) { const x = hit.p.x + rx * s - n.x * 0.08, z = hit.p.z + rz * s - n.z * 0.08; for (const b of this.near(x, z, 1)) if (this.solid(b) && x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z && b.max.y > hit.p.y - 0.4 && b.min.y < hit.p.y + 0.4) { w++; break; } } if (w < 2) return 'Too narrow for a zipper. Aim at a wall.'; }
    // stand it on the floor in front of the wall, or where you aimed if that's far off the ground
    const g = this.groundAt(hit.p.x + n.x * 0.5, hit.p.y, hit.p.z + n.z * 0.5), y0 = hit.p.y - g < 2.5 ? g : hit.p.y - 1, hh = clamp(top - y0 - 0.04, 0.95, 2.3);
    const bd = W.bounds, p = V3(hit.p.x, y0, hit.p.z);
    let L = 0;
    for (let s = 0.12; s < this.MAX; s += 0.1) {
      const x = p.x + f.x * s, z = p.z + f.z * s;
      if (bd && (x < bd.minX + 0.5 || x > bd.maxX - 0.5 || z < bd.minZ + 0.5 || z > bd.maxZ - 0.5)) break;
      if (this.free(x, y0, z)) { L = Math.max(0.06, s - 0.36); break; }
    }
    if (!L) return "There's nothing on the other side of that.";
    return { p, f, L, h: hh };
  },
  open(o) {
    const { p, f, L, h: hh } = o, r = V3(-f.z, 0, f.x), G = { id: o.id, p: p.clone(), f: f.clone(), r, L, h: hh, mine: !!o.mine, t: 0, life: o.life || this.LIFE, pz: 0, set: new Set(), cuts: [], peer: o.peer || null };
    const a = p.clone().addScaledVector(r, -this.W), b = p.clone().addScaledVector(r, this.W).addScaledVector(f, L); b.y = p.y + hh;
    G.box = new THREE.Box3(V3(Math.min(a.x, b.x), p.y, Math.min(a.z, b.z)), V3(Math.max(a.x, b.x), b.y, Math.max(a.z, b.z)));
    for (const q of this.near(p.x + f.x * L / 2, p.z + f.z * L / 2, L / 2 + 2)) {
      if (!this.solid(q) || q.max.y < p.y + 0.38 || q.min.y > p.y + hh - 0.1) continue;
      if (q.max.x > G.box.min.x - 0.01 && q.min.x < G.box.max.x + 0.01 && q.max.z > G.box.min.z - 0.01 && q.min.z < G.box.max.z + 0.01) G.set.add(q);
    }
    this.build(G); this.list.push(G);
    if (o.delay) G.t = -o.delay; else this.start(G);
    return G;
  },
  start(G) { G.on = true; this.cut(G); this.sound(G.p.clone().add(V3(0, 1, 0)), 1); },
  shut(G, pinch) { if (G.closing != null) return; G.closing = 0; G.pinch = pinch; this.sound(G.p.clone().add(V3(0, 1, 0)), -1); },
  sound(p, up, big = 1) {
    const k = Sfx.distGain(p) * big; if (k < 0.02) return;
    Sfx.noise({ type: 'bandpass', freq: up > 0 ? 900 : 3000, sweep: up > 0 ? 3400 : 700, q: 1.7, gain: 0.3 * k, dur: 0.34 });
    for (let i = 0; i < 7; i++) setTimeout(() => Sfx.tone({ freq: (up > 0 ? 900 + i * 190 : 2200 - i * 190), type: 'square', gain: 0.022 * k, dur: 0.018 }), i * 42);
  },

  /* ---- the hole itself: the wall's own triangles are cut round the opening -----------------------
     Every mesh the opening passes through gets a stand-in geometry without the triangles in the way (it shares the
     original's buffers), and a small extra mesh draws what is left of those triangles outside the opening. When the
     zipper shuts, the original goes back. */
  cut(G) {
    const skip = new Set(), add = o => { if (o) skip.add(o); };
    for (const e of Enemies.list) { add(e.root); add(e.hum && e.hum.root); }
    if (typeof Coop !== 'undefined') for (const rp of Coop.remotes.values()) { add(rp.root); add(rp.hum && rp.hum.root); add(rp.stand && rp.stand.root); }
    if (typeof Heist !== 'undefined' && Heist.remotes) for (const rp of Heist.remotes.values()) { add(rp.root); add(rp.hum && rp.hum.root); }
    if (StandCtl.model) add(StandCtl.model.root);
    // things that move are never cut: only the building itself
    if (typeof Traffic !== 'undefined') for (const q of Traffic.cars) add(q.root);
    for (const q of FX.list) add(q.obj); if (typeof Grab !== 'undefined' && Grab.held) add(Grab.held.obj);
    const bx = G.box.clone(), ex = G.f.clone().multiplyScalar(-(G.zF + 0.12));
    bx.expandByPoint(G.p.clone().add(ex)); bx.expandByPoint(G.p.clone().addScaledVector(G.f, G.L + G.zB + 0.12)); bx.min.y += 0.03;
    const c = bx.getCenter(V3()), R0 = bx.getSize(V3()).length() / 2, sph = new THREE.Sphere();
    const walk = o => {
      if (!o.visible || skip.has(o) || o.userData.zg) return;
      const g = o.isMesh && !o.isSkinnedMesh && o.geometry;
      if (g && o.material && g.attributes.position && !g.attributes.position.isInterleavedBufferAttribute) {
        if (o.isInstancedMesh) this.cutInst(G, o, bx);
        else {
          if (!g.boundingSphere) g.computeBoundingSphere();
          sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
          if (sph.center.distanceTo(c) < sph.radius + R0) { const T = this.tris(o, bx); if (T.length) this.cutMesh(G, o, T); }
        }
      }
      for (const k of o.children) walk(k);
    };
    for (const k of R.scene.children) walk(k);
  },
  /* the triangles of a mesh that come into the box (as places in the index) */
  tris(o, bx) {
    const P = o.geometry.attributes.position, ix = o.geometry.index, b = _zgB.copy(bx).applyMatrix4(_zgM.copy(o.matrixWorld).invert()), A = P.array, st = P.itemSize, I = ix && ix.array, n = I ? I.length : P.count, out = [];
    const x0 = b.min.x, x1 = b.max.x, y0 = b.min.y, y1 = b.max.y, z0 = b.min.z, z1 = b.max.z;
    for (let i = 0; i + 2 < n; i += 3) {
      const a = (I ? I[i] : i) * st, q = (I ? I[i + 1] : i + 1) * st, c = (I ? I[i + 2] : i + 2) * st;
      const xa = A[a], xb = A[q], xc = A[c]; if ((xa < x0 && xb < x0 && xc < x0) || (xa > x1 && xb > x1 && xc > x1)) continue;
      const za = A[a + 2], zb = A[q + 2], zc = A[c + 2]; if ((za < z0 && zb < z0 && zc < z0) || (za > z1 && zb > z1 && zc > z1)) continue;
      const ya = A[a + 1], yb = A[q + 1], yc = A[c + 1]; if ((ya < y0 && yb < y0 && yc < y0) || (ya > y1 && yb > y1 && yc > y1)) continue;
      out.push(i);
    }
    return out;
  },
  cutMesh(G, o, T) {
    const g = o.geometry, I = g.index && g.index.array, nV = g.attributes.position.count, n = I ? I.length : nV, idx = nV > 65535 ? new Uint32Array(n) : new Uint16Array(n);
    if (I) idx.set(I); else for (let i = 0; i < n; i++) idx[i] = i;
    const src = T.map(i => ({ v: [idx[i], idx[i + 1], idx[i + 2]], m: 0 }));
    if (Array.isArray(o.material)) T.forEach((i, k) => { const gr = g.groups.find(q => i >= q.start && i < q.start + q.count); src[k].m = gr ? gr.materialIndex : 0; });
    for (const i of T) idx[i + 1] = idx[i + 2] = idx[i];   // they collapse to nothing (so everything after them stays where it was)
    const g2 = new THREE.BufferGeometry(); for (const k in g.attributes) g2.setAttribute(k, g.attributes[k]); g2.setIndex(new THREE.BufferAttribute(idx, 1)); for (const q of g.groups) g2.addGroup(q.start, q.count, q.materialIndex);
    g2.boundingSphere = g.boundingSphere.clone(); g2.boundingBox = g.boundingBox ? g.boundingBox.clone() : null; g2.drawRange = g.drawRange;
    // where each corner is, seen from the opening: s across, y up, a along
    const P = g.attributes.position, v = _zgO;
    for (const t of src) t.p = t.v.map((i, k) => { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).sub(G.p); const b = [0, 0, 0]; b[k] = 1; return { b, s: v.x * G.r.x + v.z * G.r.z, y: v.y, a: v.x * G.f.x + v.z * G.f.z }; });
    const meshes = new Map();
    for (const t of src) { if (!meshes.has(t.m)) { const m = new THREE.Mesh(new THREE.BufferGeometry(), Array.isArray(o.material) ? o.material[t.m] : o.material); m.frustumCulled = false; m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.userData.zg = true; m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.matrixWorld.copy(o.matrixWorld); R.scene.add(m); meshes.set(t.m, m); } }
    o.geometry = g2; G.cuts.push({ o, g, g2, src, meshes });
  },
  /* repeated things (windows, railings) that stand right in the way are just put aside */
  cutInst(G, o, bx) {
    const M = _zgM, w = new THREE.Vector3(), g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); let saved = null;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); _zgB.copy(g.boundingBox).applyMatrix4(M); if (!_zgB.intersectsBox(bx)) continue;
      _zgB.getCenter(w); const q = this.local(G, w); if (Math.abs(q.s) > this.W || q.y < 0 || q.y > G.h) continue;
      const m = new THREE.Matrix4(); o.getMatrixAt(i, m); (saved = saved || []).push([i, m.clone()]); o.setMatrixAt(i, m.makeScale(0, 0, 0));
    }
    if (saved) { o.instanceMatrix.needsUpdate = true; G.cuts.push({ o, saved }); }
  },
  /* the outline of the opening with the pull at p, anticlockwise */
  outline(G, p) {
    const u = Math.max(0.02, Math.min(1, p)), L = [], N = 12; for (let i = 0; i <= N; i++) L.push([this.hw(u * i / N, p), u * i / N * G.h]); for (let i = N; i >= 0; i--) L.push([-L[i][0], L[i][1]]);
    L[0][1] = L[L.length - 1][1] = 0.02; return L.filter((q, i) => { const r = L[(i + 1) % L.length]; return Math.hypot(q[0] - r[0], q[1] - r[1]) > 1e-4; });
  },
  recut(G, p) {
    const O0 = this.outline(G, p), a0 = -G.zF - 0.12, a1 = G.L + G.zB + 0.12, open0 = p > 0.03 && O0.length > 2;
    // cut a polygon by a line: [the side where d >= 0, the other side]
    const split = (poly, d) => {
      const A = [], B = [], n = poly.length; let pa = 0, pb = 0; for (let i = 0; i < n; i++) { const x = d(poly[i]); poly[i]._d = x; if (x > 1e-6) pa++; else if (x < -1e-6) pb++; }
      if (!pb) return [poly, null]; if (!pa) return [null, poly];
      for (let i = 0; i < n; i++) { const q = poly[i], r = poly[(i + 1) % n], x = q._d, y = r._d; if (x >= 0) A.push(q); if (x <= 0) B.push(q); if ((x > 0 && y < 0) || (x < 0 && y > 0)) { const t = x / (x - y), m = { b: [0, 1, 2].map(k => lerp(q.b[k], r.b[k], t)), s: lerp(q.s, r.s, t), y: lerp(q.y, r.y, t), a: lerp(q.a, r.a, t) }; A.push(m); B.push(m); } }
      return [A.length > 2 ? A : null, B.length > 2 ? B : null];
    };
    for (const C of G.cuts) {
      if (!C.src) continue;
      // something very detailed (a plant, a statue): cut it once, not every frame
      const big = C.src.length > 260; if (big && C.big === (p > 0.5)) continue; C.big = p > 0.5; const O = big ? this.outline(G, p > 0.5 ? 1.4 : 0) : O0, open = big ? p > 0.5 : open0;
      const by = new Map(); for (const k of C.meshes.keys()) by.set(k, []);
      for (const t of C.src) {
        const keep = by.get(t.m); let T = t.p; if (!open) { keep.push([t, T]); continue; }
        let r = split(T, q => q.a - a0); if (r[1]) keep.push([t, r[1]]); T = r[0]; if (!T) continue;
        r = split(T, q => a1 - q.a); if (r[1]) keep.push([t, r[1]]); T = r[0];
        for (let i = 0; T && i < O.length; i++) { const A = O[i], B = O[(i + 1) % O.length], ex = B[0] - A[0], ey = B[1] - A[1]; r = split(T, q => ex * (q.y - A[1]) - ey * (q.s - A[0])); if (r[1]) keep.push([t, r[1]]); T = r[0]; }
      }
      for (const [k, L] of by) {
        let n = 0; for (const q of L) n += (q[1].length - 2) * 3; const m = C.meshes.get(k), g = new THREE.BufferGeometry(); m.visible = n > 0; if (!n) continue;
        for (const name in C.g.attributes) {
          const S = C.g.attributes[name]; if (S.isInterleavedBufferAttribute) continue; const z = S.itemSize, A = S.array, D = new Float32Array(n * z), nz = S.normalized ? (A instanceof Uint8Array ? 1 / 255 : A instanceof Uint16Array ? 1 / 65535 : A instanceof Int8Array ? 1 / 127 : 1 / 32767) : 1; let w = 0;
          for (const [t, poly] of L) for (let i = 1; i + 1 < poly.length; i++) for (const q of [poly[0], poly[i], poly[i + 1]]) for (let e = 0; e < z; e++) D[w++] = (A[t.v[0] * z + e] * q.b[0] + A[t.v[1] * z + e] * q.b[1] + A[t.v[2] * z + e] * q.b[2]) * nz;
          g.setAttribute(name, new THREE.BufferAttribute(D, z));
        }
        const old = m.geometry; m.geometry = g; old.dispose();
      }
    }
  },
  mend(G) {
    for (const C of G.cuts) {
      if (C.saved) { for (const [i, m] of C.saved) C.o.setMatrixAt(i, m); C.o.instanceMatrix.needsUpdate = true; continue; }
      // (the stand-in shares the original's buffers, so let go of them before throwing it away)

      if (C.o.geometry === C.g2) C.o.geometry = C.g; C.g2.attributes = {}; C.g2.dispose(); for (const m of C.meshes.values()) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); }
    }
    G.cuts.length = 0;
  },

  /* ---- how it looks: teeth, tape, the pull, and the dark lining between the two sides ---- */
  look() {
    if (this._m) return this._m;
    const space = Tex.make(256, 256, (g, w, hh) => {
      const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#0b0f26'); gr.addColorStop(0.5, '#141a3e'); gr.addColorStop(1, '#0a0d20'); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
      const rr = mulberry32(11);
      for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${170 + rr() * 80 | 0},${180 + rr() * 60 | 0},255,${0.12 + rr() * 0.4})`; g.fillRect(rr() * w, rr() * hh, 1 + rr() * 1.6, 1 + rr() * 1.6); }
      // little closed zippers drifting in the dark
      for (let k = 0; k < 7; k++) { const x = 16 + rr() * (w - 32), y = 20 + rr() * (hh - 70), L = 24 + rr() * 34; g.save(); g.translate(x, y); g.rotate((rr() - 0.5) * 1.2); g.fillStyle = 'rgba(214,160,60,.55)'; for (let i = 0; i < L; i += 4) g.fillRect(i % 8 ? -3 : 0, i, 3, 2.4); g.fillRect(-2, L, 5, 7); g.restore(); }
    });
    return (this._m = {
      tooth: new THREE.BoxGeometry(0.075, 0.03, 0.034),
      gold: new THREE.MeshStandardMaterial({ color: '#e2a72e', metalness: 0.7, roughness: 0.28, emissive: '#8a5a08', emissiveIntensity: 0.45 }),
      tape: new THREE.MeshStandardMaterial({ color: '#1d2748', roughness: 0.8, side: THREE.DoubleSide }),
      space: new THREE.MeshBasicMaterial({ map: space, side: THREE.DoubleSide, fog: false }),
      black: new THREE.MeshBasicMaterial({ color: '#070917', side: THREE.DoubleSide, fog: false })
    });
  },
  pullGeo() {
    if (this._pg) return this._pg;
    const s = new THREE.Shape(); s.moveTo(-0.034, 0); s.lineTo(0.034, 0); s.lineTo(0.056, -0.26); s.absarc(0, -0.27, 0.056, 0, Math.PI, true); s.lineTo(-0.034, 0);
    const hole = new THREE.Path(); hole.absarc(0, -0.265, 0.026, 0, TAU, false); s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1, curveSegments: 10 });
    return (this._pg = g);
  },
  mkPull(par, scale = 1) {
    const M = this.look(), g = grp(par), b = mesh(roundedBox(0.12, 0.13, 0.06, 0.02), M.gold, g, 0, 0, 0.02), t = mesh(this.pullGeo(), M.gold, g, 0, -0.02, 0.05);
    b.castShadow = t.castShadow = false; g.scale.setScalar(scale); g.tab = t; return g;
  },
  NV: 26,
  build(G) {
    const M = this.look(), N = this.NV, g = G.g = new THREE.Group(); g.userData.zg = true; g.position.copy(G.p); g.rotation.y = Math.atan2(-G.f.x, -G.f.z); // +z faces whoever opened it
    G.zF = 0; G.zB = 0;
    // sit the zipper on what you can actually see: the drawn wall can stand a little proud of the solid one
    for (const [k, s] of [['zF', -1], ['zB', 1]]) { let best = 0; for (const v of [0.35, 0.7]) { const q = G.p.clone().add(V3(0, G.h * v, 0)); if (s > 0) q.addScaledVector(G.f, G.L); best = Math.max(best, this.proud(q, G.f.clone().multiplyScalar(s))); } G[k] = best + 0.025; }
    G.teeth = new THREE.InstancedMesh(M.tooth, M.gold, (N + 1) * 4); G.teeth.frustumCulled = false; G.teeth.castShadow = false; g.add(G.teeth);
    const geo = (cols, rows) => { const b = new THREE.BufferGeometry(), idx = []; b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cols * rows * 3), 3)); b.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(cols * rows * 2), 2)); for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const a = j * cols + i; idx.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols); } b.setIndex(idx); return b; };
    G.tape = []; G.line = [];
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(geo(2, N + 1), M.tape); m.frustumCulled = false; m.receiveShadow = false; g.add(m); G.tape.push(m); m.geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((N + 1) * 6).map((_, i) => (i % 3 === 2 ? (k < 2 ? 1 : -1) : 0)), 3)); }
    for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(geo(2, N + 1), M.space); m.frustumCulled = false; g.add(m); G.line.push(m); }
    G.floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), G.L > 1.4 ? M.space : M.black); G.floor.rotation.x = -Math.PI / 2; G.floor.position.set(0, 0.016, -G.L / 2); g.add(G.floor);
    { const uv = G.floor.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * Math.max(1, G.L / 1.6)); }
    G.pulls = [this.mkPull(g), this.mkPull(g)]; G.pulls[1].rotation.y = Math.PI;
    // a long way through: hoops of teeth every few metres so it reads as the inside of a zipper
    G.hoops = [];
    for (let z = 1.8; z < G.L - 1.2 && G.hoops.length < 14; z += 2.1) { const im = new THREE.InstancedMesh(M.tooth, M.gold, 28); im.frustumCulled = false; im.castShadow = false; im.position.z = -z; g.add(im); G.hoops.push(im); }
    R.scene.add(g); this.shape(G, 0);
  },
  /* how far the drawn surface stands out from the solid wall at p, along n */
  proud(p, n) {
    const RC = this._rc || (this._rc = new THREE.Raycaster()), sph = this._sp || (this._sp = new THREE.Sphere()), o = p.clone().addScaledVector(n, 0.95), hits = [];
    RC.set(o, n.clone().negate()); RC.near = 0; RC.far = 1.3;
    const walk = q => { if (!q.visible || q.userData.zg) return; if (q.isMesh && !q.isInstancedMesh && !q.isSkinnedMesh && q.geometry && q.material && !q.material.transparent) { const b = q.geometry; if (!b.boundingSphere) b.computeBoundingSphere(); sph.copy(b.boundingSphere).applyMatrix4(q.matrixWorld); if (sph.distanceToPoint(p) < 0.95 && (b.index ? b.index.count : b.attributes.position.count) < 240000) { try { q.raycast(RC, hits); } catch (e) { } } } for (const c of q.children) walk(c); };
    for (const c of R.scene.children) walk(c);
    let best = null; for (const x of hits) if (best == null || x.distance < best) best = x.distance;
    return best == null ? 0 : clamp(0.95 - best, 0, 0.8);
  },
  /* move every tooth to where it belongs with the pull at p (0 closed at the floor, 1.4 fully open) */
  shape(G, p) {
    const N = this.NV, hh = G.h, M = _zgM, q = this._q || (this._q = new THREE.Quaternion()), e = this._e || (this._e = new THREE.Euler()), sc = V3(1, 1, 1), ps = V3(), zF = G.zF, zB = -G.L - G.zB, shown = Math.min(1, p + 0.02);
    let i = 0;
    const X = []; for (let k = 0; k <= N; k++) X.push(this.hw(k / N, p));
    for (let f = 0; f < 2; f++) for (const s of [1, -1]) for (let k = 0; k <= N; k++) {
      const v = k / N, x = X[k], dx = (X[Math.min(N, k + 1)] - X[Math.max(0, k - 1)]), dy = hh / N * (k === 0 || k === N ? 1 : 2);
      // closed, the two rows mesh; open, each row follows its own edge. Above the pull they're still shut
      const vis = v <= shown ? 1 : 0.0001; ps.set(s * (x + 0.012), Math.min(v * hh + (s > 0 ? 0.014 : 0), hh), f ? zB : zF); q.setFromEuler(e.set(0, 0, -s * Math.atan2(dx, dy))); sc.setScalar(vis);
      G.teeth.setMatrixAt(i++, M.compose(ps, q, sc));
    }
    G.teeth.instanceMatrix.needsUpdate = true;
    for (let k = 0; k < 4; k++) {
      const a = G.tape[k].geometry.attributes.position, s = k % 2 ? -1 : 1, z = (k < 2 ? zF - 0.012 : zB + 0.012);
      for (let j = 0; j <= N; j++) { const v = Math.min(j / N, shown), x = this.hw(v, p); a.setXYZ(j * 2, s * x, v * hh, z); a.setXYZ(j * 2 + 1, s * (x + 0.095 * Math.min(1, (shown - v) * 8 + 0.25)), v * hh + (j === N ? 0.04 : 0), z); }
      a.needsUpdate = true;
    }
    for (let k = 0; k < 2; k++) {
      const geo = G.line[k].geometry, a = geo.attributes.position, uv = geo.attributes.uv, s = k ? -1 : 1, rep = Math.max(0.3, G.L / 1.8);
      for (let j = 0; j <= N; j++) { const v = Math.min(j / N, shown), x = this.hw(v, p); a.setXYZ(j * 2, s * x, v * hh, zF); a.setXYZ(j * 2 + 1, s * x, v * hh, zB); uv.setXY(j * 2, 0, v); uv.setXY(j * 2 + 1, rep, v); }
      a.needsUpdate = true; uv.needsUpdate = true;
    }
    const w0 = X[0]; G.floor.visible = w0 > 0.02; G.floor.scale.set(Math.max(0.01, w0 * 2), G.L + G.zF + G.zB, 1);
    const py = clamp(p, 0, 1) * hh; G.pulls.forEach((P, k) => { P.position.set(0, py, k ? zB - 0.01 : zF + 0.01); P.visible = p > 0.001; });
    for (const H of G.hoops) { for (let j = 0; j < 28; j++) { const s = j < 14 ? 1 : -1, v = (j % 14 + 0.5) / 14, x = this.hw(v, p); ps.set(s * Math.max(0, x - 0.02), v * hh, 0); const d = this.hw(v + 0.03, p) - this.hw(v - 0.03, p); q.setFromEuler(e.set(0, 0, -s * Math.atan2(d, 0.06 * hh))); sc.setScalar(p > v ? 1 : 0.0001); H.setMatrixAt(j, M.compose(ps, q, sc)); } H.instanceMatrix.needsUpdate = true; }
  },

  /* ---- who's inside ---- */
  local(G, p) { const dx = p.x - G.p.x, dz = p.z - G.p.z; return { a: dx * G.f.x + dz * G.f.z, s: dx * G.r.x + dz * G.r.z, y: p.y - G.p.y }; },
  inside(G, p, pad = 0.1) { const q = this.local(G, p); return q.a > -pad && q.a < G.L + pad && Math.abs(q.s) < this.W + 0.1 && q.y > -0.6 && q.y < G.h; },
  /* a way out of the nearer end */
  exitOf(G, p) { const q = this.local(G, p), back = q.a < G.L / 2, a = back ? -0.55 : G.L + 0.55, o = G.p.clone().addScaledVector(G.f, a); o.y = Math.max(G.p.y, this.groundAt(o.x, G.p.y + 0.3, o.z)); return { p: o, d: G.f.clone().multiplyScalar(back ? -1 : 1) }; },
  passable(G) { return G.on && G.pz > 0.55; },
  update(dt) {

    for (let i = this.list.length - 1; i >= 0; i--) {
      const G = this.list[i]; G.t += dt;
      if (!G.on) { if (G.t >= 0) { G.t = 0; this.start(G); } continue; }
      let p;
      if (G.closing != null) { G.closing += dt; p = 1.4 * (1 - this.sm(G.closing / 0.3)); } else { p = 1.4 * this.sm(G.t / 0.42); if (G.t > G.life) this.shut(G, G.mine); }
      const was = G.pz; G.pz = p;
      if (Math.abs(p - G.sp) > 1e-4 || G.sp == null) { this.shape(G, p); this.recut(G, p); G.sp = p; }
      for (const P of G.pulls) if (P.visible) P.tab.rotation.x = 0.1 + Math.sin(G.t * 3.1) * 0.06;
      if (G.closing != null && was > 0.5 && p <= 0.5) this.squeeze(G);
      if (G.closing > 0.32) { this.remove(G); continue; }
    }
  },
  /* it closes on whoever is in it */
  squeeze(G) {
    G.set.clear();
    if (this.inside(G, Player.pos, 0.3) && !Player.out) { const E = this.exitOf(G, Player.pos); Player.pos.copy(E.p); Player.vel.copy(E.d.multiplyScalar(5)); Player.vel.y = 2; Player.onGround = false; Sfx.whoosh(); }
    if (!G.mine) return;
    for (const x of G3.all()) {
      if (x.dead || !this.inside(G, x.pos, 0.35)) continue;
      const E = this.exitOf(G, x.pos); FX.text(G3.head(x).add(V3(0, 0.4, 0)), 'ZIPPED!', '#ffd36b', 0.42, 0.9); Sfx.punch(x.pos);
      G3.put(x, E.p, Math.atan2(E.d.x, E.d.z)); G3.hurt(x, G.pinch ? 46 : 18, { stun: 1.5, dir: E.d, force: 6 });
    }
  },
  /* put every wall back (last cut first), then cut again round the zippers that are still open */
  remove(G) { const i = this.list.indexOf(G), L = this.list.filter(X => X.cuts.length); for (const X of L.reverse()) this.mend(X); if (i >= 0) this.list.splice(i, 1); for (const X of this.list) if (X.on) { this.cut(X); this.recut(X, X.pz); } if (G.g.parent) G.g.parent.remove(G.g); for (const m of [...G.tape, ...G.line, G.floor]) m.geometry.dispose(); G.teeth.dispose(); for (const H of G.hoops) H.dispose(); },
  clear() { for (const G of [...this.list]) this.remove(G); },
  byId(id) { return this.list.find(G => G.id === id); },
  /* one of my open zippers right in front of my eyes */
  looking() { const o = R.camera.position, d = Player.forward(); let best = null, bt = 7; for (const G of this.list) { if (!G.mine || G.closing != null || !G.on || this.inside(G, Player.pos, 0)) continue; const s = zgSpan(o, d, G.box, 0.12); if (s && s[1] > 0 && s[0] < bt) { bt = s[0]; best = G; } } return best; }
};
/* a zipper racing over the ground from a to b */
function zipTrail(a, b, dur = 0.16, life = 0.75) {
  const M = ZG.look(), d = b.clone().sub(a), L = d.length(); if (L < 0.5) return; d.normalize();
  const n = Math.min(160, Math.ceil(L / 0.07)), im = new THREE.InstancedMesh(M.tooth, M.gold, n * 2), g = new THREE.Group(), m4 = new THREE.Matrix4(), z = V3(0.0001, 0.0001, 0.0001), ps = V3(), q = new THREE.Quaternion(), one = V3(0.8, 0.8, 0.8);
  g.userData.zg = true; im.frustumCulled = false; im.castShadow = false; g.add(im); g.position.copy(a); g.position.y += 0.02; g.quaternion.setFromUnitVectors(V3(0, 1, 0), d); { const up = V3(0, 0, 1).applyQuaternion(g.quaternion); void up; }
  // lie it flat: teeth run along +y, facing up
  const bas = new THREE.Matrix4().makeBasis(V3().crossVectors(d, V3(0, 1, 0)).normalize(), d, V3(0, 1, 0)); if (Math.abs(d.y) < 0.95) g.quaternion.setFromRotationMatrix(bas);
  const P = ZG.mkPull(g, 1); const step = L / n;
  for (let i = 0; i < n * 2; i++) im.setMatrixAt(i, m4.compose(ps.set(0, 0, 0), q, z));
  FX.add(g, life, e => {
    const u = clamp(e.t / dur, 0, 1), k = Math.floor(u * n), fade = clamp((e.t - dur) / (life - dur), 0, 1), w = 0.016 + Math.sin(Math.min(1, e.t / life) * Math.PI) * 0.075;
    for (let i = 0; i < n; i++) for (let s = 0; s < 2; s++) { const on = i < k && i / n >= fade; m4.compose(ps.set((s ? -1 : 1) * w * Math.min(1, (k - i) / 8), (i + (s ? 0.5 : 0)) * step, 0), q, on ? one : z); im.setMatrixAt(i * 2 + s, m4); }
    im.instanceMatrix.needsUpdate = true; P.position.set(0, u * L, 0.01); P.visible = fade < 0.9;
    if (e.t >= life - 0.02) im.dispose();
  });
}

/* ======================= walls with a way through ======================= */
{
  const rb0 = rayBox;
  rayBox = function (o, d, b, maxT = Infinity) {
    const t = rb0(o, d, b, maxT);
    if (!ZG.list.length || !(t <= maxT) || t === Infinity) return t;
    for (const G of ZG.list) {
      if (!ZG.passable(G) || !G.set.has(b)) continue;
      const h = zgSpan(o, d, G.box), w = zgSpan(o, d, b); if (!h || !w) continue;
      const tin = Math.max(0, w[0]);
      if (h[0] > tin + 0.04 || h[1] < tin) continue;        // it goes in beside the opening
      if (h[1] >= w[1] - 0.04) return Infinity;              // and out the far side: nothing in the way
      return h[1] <= maxT ? h[1] : Infinity;                 // it hits the lining
    }
    return t;
  };
  const rs0 = Phys.resolve;
  Phys.resolve = function (e, boxes) {
    if (ZG.list.length) for (const G of ZG.list) {
      if (!ZG.passable(G)) continue;
      const q = ZG.local(G, e.pos), R0 = e.R || 0.3;
      if (q.a < -R0 - 0.35 || q.a > G.L + R0 + 0.35 || Math.abs(q.s) > ZG.W || q.y < -0.6 || q.y > G.h - 0.5) continue;
      rs0.call(this, e, boxes.filter(b => !G.set.has(b)));
      const k = ZG.local(G, e.pos), lim = ZG.W - 0.26;
      if (k.a > -0.05 && k.a < G.L + 0.05) {
        if (Math.abs(k.s) > lim) { const d = clamp(k.s, -lim, lim) - k.s; e.pos.x += G.r.x * d; e.pos.z += G.r.z * d; }
        if (G.L > 0.9 && e.pos.y + e.H > G.p.y + G.h) { e.pos.y = Math.max(G.p.y, G.p.y + G.h - e.H); if (e.vel && e.vel.y > 0) e.vel.y = 0; }
      }
      return;
    }
    return rs0.apply(this, arguments);
  };
}

/* ======================= the Stand ======================= */
const SFM = {
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal, std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.02 }, o || {}));
    return {
      M, pal,
      white: std(pal[0], { roughness: 0.42, emissive: pal[0], emissiveIntensity: 0.05 }), whiteD: std(SF.mix(pal[0], '#2a3350', 0.28), { roughness: 0.5 }), line: std(SF.mix(pal[0], '#202840', 0.62), { roughness: 0.6 }),
      blue: std(pal[1], { roughness: 0.34, emissive: pal[1], emissiveIntensity: 0.12 }), blueD: std(SF.mix(pal[1], '#050a20', 0.5), { roughness: 0.45 }),
      gold: std(pal[2], { metalness: 0.78, roughness: 0.25, emissive: pal[2], emissiveIntensity: 0.14 }), dark: std('#11131c', { roughness: 0.55 })
    };
  },
  /* a zipper sewn along pts: a dark tape with two rows of meshed gold teeth. out(p) = which way is outward */
  zip(par, X, pts, out, o = {}) {
    const c = new THREE.CatmullRomCurve3(pts), len = c.getLength(), st = o.step || 0.0105, n = Math.max(4, Math.round(len / st)), w = o.w || 0.011, g = this._tg || (this._tg = new THREE.BoxGeometry(1, 1, 1));
    if (o.tape !== false) Buff.tread(par, X.dark, pts, Math.max(5, Math.round(len / 0.03)), w * 2.6, 0.006, out, 0.2);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, p = c.getPointAt(u), t = c.getTangentAt(u), z = out(p); z.addScaledVector(t, -z.dot(t)).normalize(); const x = V3().crossVectors(t, z).normalize(), s = i % 2 ? 1 : -1;
      const m = mesh(g, X.gold, par, p.x + x.x * s * w * 0.42 + z.x * 0.004, p.y + x.y * s * w * 0.42 + z.y * 0.004, p.z + x.z * s * w * 0.42 + z.z * 0.004);
      m.scale.set(w * 1.15, st * 0.62, 0.009); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, t, z)); m.castShadow = false;
    }
  },
  pull(par, X, x, y, z, s, rx = 0, ry = 0, rz = 0) {
    const g = grp(par, x, y, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(s);
    mesh(roundedBox(0.1, 0.11, 0.05, 0.018), X.gold, g, 0, 0, 0.01); mesh(ZG.pullGeo(), X.gold, g, 0, -0.03, 0.03);
    mesh(new THREE.BoxGeometry(0.022, 0.15, 0.006), X.dark, g, 0, -0.125, 0.052); return g;
  },
  face(g, skin) {
    const W = 512, H = 256, cx = 128; g.clearRect(0, 0, W, H); g.fillStyle = skin; g.fillRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, 110, 0, 215); gr.addColorStop(0, 'rgba(40,52,96,0.45)'); gr.addColorStop(0.4, 'rgba(120,140,190,0.06)'); gr.addColorStop(1, 'rgba(80,96,140,0.3)'); g.fillStyle = gr; g.fillRect(0, 100, W, 130);
    g.lineCap = 'round'; g.strokeStyle = '#4a5474'; g.lineWidth = 2;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 12, 132); g.quadraticCurveTo(cx + s * 20, 150, cx + s * 30, 172); g.stroke(); g.beginPath(); g.moveTo(cx + s * 3, 146); g.quadraticCurveTo(cx + s * 7, 150, cx + s * 9, 145); g.stroke(); }
    // gold lips with a dark line
    g.fillStyle = '#c98a1e'; g.beginPath(); g.moveTo(cx - 19, 168); g.quadraticCurveTo(cx - 8, 160, cx, 164); g.quadraticCurveTo(cx + 8, 160, cx + 19, 168); g.quadraticCurveTo(cx, 182, cx - 19, 168); g.fill();
    g.fillStyle = 'rgba(255,224,140,.75)'; g.beginPath(); g.ellipse(cx, 174, 8, 2.4, 0, 0, TAU); g.fill(); g.strokeStyle = '#3a2408'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx - 19, 168); g.quadraticCurveTo(cx, 171, cx + 19, 168); g.stroke();
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId), pal = X.pal, wc = pal[0];
    const hum = new Humanoid({
      skin: wc, skinMat: X.white, shirtMat: X.white, pantsMat: X.blue, shoeMat: X.white, gloveMat: X.blue, body: 'm', muscle: true,
      height: 1.13, bulk: 1.06, chestW: 1.04, arm: 1.1, leg: 1.12, sleeves: 'long', hair: 'Bald', hiFace: true,
      face: { skin: wc, eyes: 'Fierce', eyeColor: '#2a3350', mouth: 'Neutral', hairColor: pal[1], browColor: pal[1] }
    });
    const J = hum.j, d = hum.dim, r = hum.headR, A = hum.accGroup, sp = J.spine, W = d.tw, E = Buff.E;
    { const ft = hum.faceTex, fg = (ft.canvas || ft.image).getContext('2d'), k = ft.faceScale || 1; fg.setTransform(k, 0, 0, k, 0, 0); this.face(fg, wc); fg.setTransform(1, 0, 0, 1, 0, 0); ft.needsUpdate = true; }
    Buff.noEars(hum);
    const { fz } = Buff.body(hum, { mat: X.white, arms: X.blue, legs: X.blue, hips: X.white, line: X.line, waist: 0.6, chest: 1.02, k: 0.96 });
    const ring = (par, mat, R0, tube, x, y, z, sq = 1) => { const t = mesh(new THREE.TorusGeometry(R0, tube, 9, 28), mat, par, x, y, z); t.rotation.x = Math.PI / 2; t.scale.set(1, sq, 1); return t; };
    const on = (x, py, up = 0) => { const y = hum.spineY(py); return V3(x, y, fz(x, y) + up); }, fwd = () => V3(0, 0, 1);

    /* ---- the helmet: smooth blue right down over the eyes, a seam down the middle and a row of gold spikes ---- */
    {
      const g = grp(A, 0, 0, 0), dome = mesh(new THREE.SphereGeometry(1.09 * r, 40, 26, 0, TAU, 0, Math.PI * 0.545), X.blue, g, 0, 0.1 * r, -0.02 * r); dome.scale.set(0.98, 1.12, 1.06);
      // the front edge dips to a point over the nose
      Buff.plate(g, X.blue, [[-0.86 * r, 0.12 * r], [0.86 * r, 0.12 * r], [0.74 * r, -0.16 * r], [0.2 * r, -0.2 * r], [0, -0.36 * r], [-0.2 * r, -0.2 * r], [-0.74 * r, -0.16 * r]], 0.07 * r, 0, 0.0, 0.83 * r).rotation.x = 0.06;
      for (const s of [1, -1]) {
        const ch = mesh(roundedBox(0.1 * r, 0.62 * r, 0.9 * r, 0.04 * r), X.blue, g, s * 0.98 * r, -0.14 * r, 0.12 * r); ch.rotation.set(0, s * -0.06, s * 0.05);
        Buff.seam(g, X.blueD, [V3(s * 0.12 * r, -0.2 * r, 0.93 * r), V3(s * 0.46 * r, 0.25 * r, 0.98 * r), V3(s * 0.62 * r, 0.8 * r, 0.74 * r), V3(s * 0.5 * r, 1.14 * r, 0.1 * r), V3(s * 0.42 * r, 0.95 * r, -0.66 * r)], 0.018 * r, 18);
        // the zip on each cheek
        this.zip(g, X, [V3(s * 0.62 * r, -0.2 * r, 0.76 * r), V3(s * 0.58 * r, -0.42 * r, 0.74 * r), V3(s * 0.46 * r, -0.66 * r, 0.68 * r)], p => V3(p.x, 0, p.z), { w: 0.007, step: 0.008 });
      }
      for (let i = 0; i < 7; i++) {
        const a = lerp(0.95, -0.95, i / 6), y = Math.cos(a) * 1.22 * r + 0.1 * r, z = Math.sin(a) * 1.15 * r - 0.02 * r, c = mesh(new THREE.ConeGeometry(0.12 * r, (0.4 + 0.2 * Math.sin(i / 6 * Math.PI)) * r, 14), X.gold, g, 0, y + Math.cos(a) * 0.15 * r, z + Math.sin(a) * 0.15 * r); c.rotation.x = a;
        E(g, X.gold, 0, y - Math.cos(a) * 0.01 * r, z, 0.11 * r, 0.04 * r, 0.11 * r, a);
      }
      Buff.tread(g, X.blueD, [V3(0, 0.1 * r, 1.14 * r), V3(0, 0.75 * r, 0.98 * r), V3(0, 1.3 * r, 0.1 * r), V3(0, 0.9 * r, -0.95 * r), V3(0, 0.1 * r, -1.14 * r)], 22, 0.05 * r, 0.03 * r, p => V3(0, p.y - 0.1 * r, p.z), 0.3);
    }

    /* ---- round the neck: a padded cord with a gold pull on it ---- */
    { const n = 20; for (let i = 0; i < n; i++) { const a = i / n * TAU, f = (Math.cos(a) + 1) / 2, m = E(sp, X.white, Math.sin(a) * W * 0.52, hum.spineY(1.0) - f * 0.075, Math.cos(a) * 0.092 + 0.012 + f * 0.018, 0.022, 0.019, 0.019); m.rotation.y = a; } ring(J.neck, X.whiteD, 0.066, 0.008, 0, 0.03, -0.004); }
    { const q = on(0, 0.84, 0.026); this.pull(sp, X, 0, q.y + 0.03, q.z, 0.34, 0.16); }

    /* ---- the long zip from the throat to the belly, two more across the ribs ---- */
    this.zip(sp, X, [0.8, 0.68, 0.56, 0.42, 0.28, 0.14, 0.04].map(py => on(0, py, 0.005)), fwd, { w: 0.013 });
    for (const s of [1, -1]) this.zip(sp, X, [on(s * 0.08 * W, 0.6, 0.004), on(s * 0.34 * W, 0.56, 0.004), on(s * 0.6 * W, 0.6, 0.004)], fwd, { w: 0.008, step: 0.009 });

    /* ---- the open blue vest ---- */
    for (const s of [1, -1]) {
      const pts = [V3(s * 0.5 * W, hum.spineY(0.93), -hum.surfZ(0.9, 0.5 * W) - 0.004), V3(s * 0.68 * W, hum.spineY(1.02), -0.02), on(s * 0.74 * W, 0.9, 0.018), on(s * 0.74 * W, 0.72, 0.014), on(s * 0.66 * W, 0.5, 0.01), on(s * 0.5 * W, 0.3, 0.008), on(s * 0.44 * W, 0.14, 0.008)];
      mesh(taperTube(new THREE.CatmullRomCurve3(pts), 34, 14, u => 0.05 - 0.012 * u, V3(0, 0, 1), 0.36), X.blue, sp);
      Buff.seam(sp, X.blueD, pts.slice(2).map(p => p.clone().add(V3(-s * 0.036, 0, 0.013))), 0.0046, 20);
      E(sp, X.blue, s * 0.4 * W, hum.spineY(0.7), -hum.surfZ(0.7, 0.3 * W) + 0.012, 0.5 * W, 0.28 * d.L, 0.066, 0.05, 0, -s * 0.12);
    }
    E(sp, X.blue, 0, hum.spineY(0.52), -hum.surfZ(0.5, 0) + 0.018, 0.56 * W, 0.36 * d.L, 0.056); Buff.seam(sp, X.blueD, [0.86, 0.7, 0.5, 0.28].map(py => V3(0, hum.spineY(py), -hum.surfZ(py, 0) - 0.048)), 0.0046, 16);

    /* ---- quilted white round the waist, and the biggest zipper pull of all ---- */
    const hp = J.hips, pw = d.pw, pd = d.pd;
    for (const [y, k, n] of [[0.07, 0.475, 16], [0.028, 0.51, 16], [-0.016, 0.535, 16]]) for (let i = 0; i < n; i++) { const a = (i + (y === 0.028 ? 0.5 : 0)) / n * TAU, m = mesh(roundedBox(pw * 0.235, 0.05, 0.034, 0.016), X.white, hp, Math.sin(a) * pw * k, y, Math.cos(a) * pd * (k + 0.06)); m.rotation.y = a; }
    E(hp, X.white, 0, 0.03, 0, pw * 0.5, 0.1, pd * 0.6);
    Buff.plate(hp, X.white, [[-0.085, 0.0], [0.085, 0.0], [0.034, -0.15], [-0.034, -0.15]], 0.03, 0, -0.02, pd * 0.6);
    this.zip(hp, X, [V3(pw * 0.02, 0.1, pd * 0.72), V3(pw * 0.02, 0.02, pd * 0.74), V3(pw * 0.02, -0.06, pd * 0.72)], fwd, { w: 0.012 });
    this.pull(hp, X, pw * 0.24, 0.035, pd * 0.76, 1.12, -0.1, 0.24, 0.16);

    for (const s of [1, -1]) {
      const K = s === 1 ? 'L' : 'R', sh = J['sh' + K], el = J['el' + K], hd = J['hand' + K], hip = J['hip' + K], kn = J['knee' + K], ft = J['foot' + K], ur = d.ur, ua = d.ua, fr = d.fr, fa = d.fa, tr = d.tr, th = d.thigh, sr = d.sr, sn = d.shin;
      // shoulders: three fat white rolls
      for (const [y, k] of [[0.38, 1.72], [-0.35, 1.9], [-1.15, 1.72]]) { const m = E(sh, X.white, s * ur * 0.3, y * ur, 0, ur * k, ur * 0.62, ur * k); m.rotation.z = s * 0.14; }
      for (const y of [0.02, -0.76]) ring(sh, X.whiteD, ur * 1.66, ur * 0.09, s * ur * 0.3, y * ur, 0);
      E(sh, X.blue, 0, -ua * 0.66, 0, ur * 1.28, ua * 0.36, ur * 1.28);
      Buff.seam(sh, X.blueD, [V3(s * ur * 0.5, -ua * 0.42, ur * 1.1), V3(s * ur * 0.15, -ua * 0.62, ur * 1.34), V3(s * ur * 0.3, -ua * 0.9, ur * 1.1)], 0.004);
      // forearms: a long quilted guard with a zip down it and a pull at the elbow end
      for (let i = 0; i < 5; i++) { const y = -fa * (0.1 + i * 0.165), R0 = fr * (1.68 - i * 0.07); E(el, X.white, 0, y, 0, R0, fa * 0.105, R0); if (i < 4) ring(el, X.whiteD, R0 * 0.9, fr * 0.06, 0, y - fa * 0.083, 0); }
      this.zip(el, X, [V3(s * fr * 1.72, -fa * 0.02, fr * 0.25), V3(s * fr * 1.66, -fa * 0.4, fr * 0.25), V3(s * fr * 1.5, -fa * 0.8, fr * 0.25)], () => V3(s, 0, 0.15), { w: 0.009, step: 0.009 });
      this.pull(el, X, s * fr * 1.78, -fa * 0.02, fr * 0.25, 0.4, 0, s * Math.PI / 2, Math.PI * 0.94);
      ring(hd, X.white, fr * 1.12, 0.014, 0, 0.012, 0); ring(hd, X.blueD, fr * 1.0, 0.006, 0, -0.012, 0);
      for (let i = 0; i < 4; i++) E(hd, X.blueD, (i - 1.5) * 0.017, -0.052, 0.026, 0.008, 0.009, 0.007);
      // thighs: blue with a dark flank
      Buff.seam(hip, X.blueD, [V3(s * tr * 1.12, -th * 0.08, tr * 0.2), V3(s * tr * 1.2, -th * 0.45, tr * 0.3), V3(s * tr * 0.9, -th * 0.9, tr * 0.4)], 0.009, 16);
      E(hip, X.white, 0, -0.01, 0, tr * 1.22, 0.055, tr * 1.2);
      // knees: round white caps with two grooves
      E(kn, X.white, 0, 0.012, sr * 0.62, sr * 1.16, sr * 1.3, sr * 0.98); ring(kn, X.white, sr * 1.16, sr * 0.26, 0, -sn * 0.1, 0.006);
      for (const x of [-0.4, 0.4]) Buff.seam(kn, X.line, [V3(x * sr, sr * 0.98, sr * 1.2), V3(x * sr * 1.25, 0.012, sr * 1.56), V3(x * sr, -sr * 0.86, sr * 1.28)], 0.0046, 10);
      // shins: white plates either side of a black strip with a gold zip
      for (const q of [1, -1]) { const m = mesh(roundedBox(sr * 1.0, sn * 0.66, sr * 2.0, 0.018), X.white, kn, q * sr * 0.72, -sn * 0.47, 0.0); m.rotation.z = q * 0.05; }
      mesh(roundedBox(sr * 0.8, sn * 0.68, sr * 2.1, 0.016), X.dark, kn, 0, -sn * 0.47, 0.004); mesh(new THREE.CylinderGeometry(sr * 1.12, sr * 0.96, sn * 0.66, 20), X.white, kn, 0, -sn * 0.47, -sr * 0.28);
      this.zip(kn, X, [V3(0, -sn * 0.16, sr * 1.16), V3(0, -sn * 0.48, sr * 1.17), V3(0, -sn * 0.8, sr * 1.14)], fwd, { w: 0.012, tape: false });
      E(kn, X.white, 0, -sn * 0.3, -sr * 0.42, sr * 1.3, sn * 0.31, sr * 1.14); ring(kn, X.white, sr * 1.06, sr * 0.24, 0, -sn * 0.87, 0.0); ring(kn, X.whiteD, sr * 0.96, sr * 0.1, 0, -sn * 0.95, 0.0);
      // pointed white boots with a pull on the instep
      const bt = mesh(new THREE.ConeGeometry(0.052, 0.15, 18), X.white, ft, 0, -0.036, 0.14); bt.rotation.x = Math.PI / 2; bt.scale.set(1, 1, 0.62);
      mesh(new THREE.BoxGeometry(0.092, 0.014, 0.2), X.blueD, ft, 0, -0.068, 0.03);
      this.pull(ft, X, s * 0.012, 0.028, 0.07, 0.36, -1.15, 0, 0.1);
    }
    Buff.still(hum.root); weldStand(hum.root);
    const root = new THREE.Group(); root.add(hum.root);
    return { root, hum, j: J, X, kit: 'sf', kind: 'sf', side: 1, preview: { s: 0.62, y: 0.05 }, idle(t, dt) { SFM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 arms folded · 1 ARI punch · 2 dragging a zipper up a wall · 3 the arm flying out · 4 the rush · 5 Arrivederci (a flick, and it all comes open) · 6 into the floor · 7 uppercut */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    const s = m.side || 1, mir = P => Pose3.mir(P, s), legs = { hipL: [-0.1, 0, 0.07], kneeL: [0.14], hipR: [0.06, 0.1, -0.1], kneeR: [0.08] };
    let P, rate = 16;
    switch (act) {
      case 1: P = mir({ spine: [0.14, -0.38, 0], head: [-0.06, 0.32, 0], shR: [-1.62, 0, 0.1], elR: [-0.04], handR: [0.1, 0, 0], shL: [-0.65, 0, -0.3], elL: [-1.65], hipL: [-0.42, 0, 0.06], kneeL: [0.5], hipR: [0.2], kneeR: [0.2] }); rate = 34; break;
      case 2: P = { spine: [-0.06, -0.3, 0], head: [-0.24, 0.22, 0], shR: [-2.65, 0, 0.12], elR: [-0.1], handR: [-0.5, 0, 0], shL: [-0.35, 0, -0.4], elL: [-1.2], hipL: [-0.34, 0, 0.06], kneeL: [0.4], hipR: [0.2], kneeR: [0.15] }; rate = 15; break;
      case 3: P = { spine: [0.14, -0.5, 0], head: [-0.05, 0.42, 0], shR: [-1.58, 0, 0.14], elR: [0], handR: [0, 0, 0], shL: [-0.3, 0, -0.55], elL: [-1.3], hipL: [-0.5, 0, 0.08], kneeL: [0.6], hipR: [0.3], kneeR: [0.15] }; rate = 30; break;
      case 4: {
        const a = Math.sin(t * 46);
        P = { spine: [0.2, a * 0.16, 0], head: [-0.08, -a * 0.12, 0], shR: [-1.56, 0, 0.12 + 0.1 * a], elR: [a > 0 ? -0.04 : -1.4], shL: [-1.56, 0, -0.12 + 0.1 * a], elL: [a > 0 ? -1.4 : -0.04], hipL: [-0.46, 0, 0.1], kneeL: [0.55], hipR: [0.22, 0, -0.08], kneeR: [0.26] };
        rate = 46; break;
      }
      case 5: P = { spine: [-0.1, 0.5, 0.04], head: [-0.12, -0.42, 0], shR: [-1.5, 0, -1.25], elR: [-0.35], handR: [-0.5, 0.4, 0], shL: [-0.4, 0, 0.5], elL: [-1.7, 0.3, 0], hipL: [-0.12, 0, 0.12], kneeL: [0.14], hipR: [0.1, 0, -0.14], kneeR: [0.1] }; rate = 22; break;
      case 6: P = { spine: [0.7, 0, 0], head: [0.1, 0, 0], shR: [-1.0, 0, -0.1], elR: [-0.1], shL: [-1.0, 0, 0.1], elL: [-0.1], hipL: [-1.3, 0, 0.1], kneeL: [1.7], hipR: [-0.7, 0, -0.1], kneeR: [1.6] }; rate = 26; break;
      case 7: P = { spine: [-0.22, -0.45, 0], head: [-0.35, 0.25, 0], shR: [-2.95, 0, 0.08], elR: [-0.12], shL: [-0.3, 0, -0.35], elL: [-1.5], hipL: [-0.95, 0, 0.06], kneeL: [1.3], hipR: [0.22], kneeR: [0.1] }; rate = 34; break;
      default: {
        // arms folded low across the front, weight on one leg, a look from side to side
        const b = Math.sin(t * 1.5) * 0.02;
        P = Object.assign({ spine: [-0.06 + b, 0.1, 0.02], head: [0.08, -0.08 + Math.sin(t * 0.5) * 0.24, 0.05], shL: [-0.5 + b, 0, 0.1], elL: [-1.42, -1.05, 0], handL: [0, 0, -0.1], shR: [-0.66 + b, 0, -0.1], elR: [-1.3, 1.05, 0], handR: [0, 0, 0.1] }, legs); rate = 10;
      }
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
  }
};

/* ======================= the arm on a zipper ======================= */
const ZArm = {
  list: new Map(),
  mat() {
    if (this._m) return this._m;
    const t = Tex.make(64, 64, (g, w, hh) => { g.clearRect(0, 0, w, hh); g.fillStyle = '#182040'; g.fillRect(10, 0, 44, hh); g.fillStyle = '#e8b038'; for (let y = 0; y < hh; y += 16) { g.fillRect(18, y + 1, 17, 7); g.fillRect(29, y + 9, 17, 7); } g.fillStyle = 'rgba(255,238,180,.8)'; for (let y = 0; y < hh; y += 16) { g.fillRect(18, y + 1, 17, 2); g.fillRect(29, y + 9, 17, 2); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return (this._m = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.35, metalness: 0.3, emissive: '#6a4a10', emissiveIntensity: 0.4 }));
  },
  get(key) {
    let A = this.list.get(key); if (A) return A;
    const g = new THREE.Group(), geo = new THREE.PlaneGeometry(0.13, 1, 1, 1); geo.translate(0, 0.5, 0); geo.rotateX(Math.PI / 2); g.userData.zg = true;
    const m = this.mat().clone(); m.map = this.mat().map.clone(); m.map.needsUpdate = true; const a = new THREE.Mesh(geo, m), b = new THREE.Mesh(geo, m); b.rotation.z = Math.PI / 2; const ch = new THREE.Group(); ch.add(a, b); g.add(ch);
    const f = new THREE.Group(), bl = SF.std('#2f6be0', { roughness: 0.35, emissive: '#1a3a8a', emissiveIntensity: 0.2 }), wh = SF.std('#e9edf2'); mesh(roundedBox(0.1, 0.1, 0.13, 0.035), bl, f, 0, 0, 0.02); for (let i = 0; i < 4; i++) mesh(roundedBox(0.022, 0.05, 0.05, 0.01), bl, f, (i - 1.5) * 0.024, 0.02, 0.085);
    for (let i = 0; i < 3; i++) { const r = mesh(new THREE.TorusGeometry(0.05, 0.02, 8, 18), wh, f, 0, 0, -0.06 - i * 0.045); void r; } mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 14), wh, f, 0, 0, -0.1).rotation.x = Math.PI / 2; g.add(f);
    R.scene.add(g); A = { g, ch, f, m }; this.list.set(key, A); return A;
  },
  /* from the shoulder (a) to the fist (b) */
  set(key, a, b) {
    const A = this.get(key), d = b.clone().sub(a), L = Math.max(0.05, d.length()); A.ch.position.copy(a); A.ch.lookAt(b); A.ch.scale.set(1, 1, L); A.m.map.repeat.set(1, L / 0.42); A.f.position.copy(b); A.f.lookAt(b.clone().add(d)); A.at = performance.now();
  },
  drop(key) { const A = this.list.get(key); if (!A) return; this.list.delete(key); if (A.g.parent) A.g.parent.remove(A.g); A.m.map.dispose(); A.m.dispose(); A.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); },
  update() { const now = performance.now(); for (const [k, A] of this.list) if (now - A.at > 260) this.drop(k); },
  clear() { for (const k of [...this.list.keys()]) this.drop(k); }
};

/* ======================= a zipper running along the floor ======================= */
const ZRun = {
  list: new Map(), N: 22,
  get(key) {
    let Q = this.list.get(key); if (Q) return Q;
    const M = ZG.look(), g = new THREE.Group(); g.userData.zg = true; const im = new THREE.InstancedMesh(M.tooth, M.gold, this.N * 2); im.frustumCulled = false; im.castShadow = false;
    const slit = new THREE.Mesh(new THREE.BufferGeometry(), M.space); slit.frustumCulled = false; const n = this.N, ix = []; slit.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); slit.geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 4).map((_, i) => (i % 2 ? (i >> 2) / 6 : (i >> 1) % 2)), 2)); for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } slit.geometry.setIndex(ix);
    const P = ZG.mkPull(g, 1.5); g.add(im, slit); R.scene.add(g); Q = { g, im, slit, P, pts: [], at: 0, yaw: 0 }; this.list.set(key, Q); return Q;
  },
  set(key, p, dt) {
    const Q = this.get(key), y = Math.max(ZG.groundAt(p.x, p.y + 0.3, p.z), Phys.base(p.x, p.z)) + 0.02; Q.at = performance.now();
    const q = V3(p.x, y, p.z), l = Q.pts[0];
    if (!l || l.distanceTo(q) > 0.11) { if (l && l.distanceTo(q) > 4) Q.pts.length = 0; Q.pts.unshift(q); if (Q.pts.length > this.N) Q.pts.pop(); }
    const L = Q.pts, n = L.length, m4 = _zgM, ps = V3(), qt = new THREE.Quaternion(), e = new THREE.Euler(), sc = V3(), a = Q.slit.geometry.attributes.position;
    for (let i = 0; i < this.N; i++) {
      const c = L[Math.min(i, n - 1)], b = L[Math.min(i + 1, n - 1)], f = i === 0 ? q : L[Math.min(i - 1, n - 1)], dx = f.x - b.x, dz = f.z - b.z, l2 = Math.hypot(dx, dz) || 1, rx = -dz / l2, rz = dx / l2, w = 0.16 * Math.sin(clamp(i / Math.max(6, n - 1), 0, 1) * Math.PI), on = i < n && n > 2;
      for (const s of [1, -1]) { ps.set(c.x + rx * s * (w + 0.02), c.y + 0.008, c.z + rz * s * (w + 0.02)); qt.setFromEuler(e.set(-Math.PI / 2, 0, Math.atan2(dx, dz) + Math.PI, 'YXZ')); e.set(0, Math.atan2(dx, dz), 0); qt.setFromEuler(e); sc.set(on ? 0.8 : 0.0001, on ? 1 : 0.0001, on ? 1 : 0.0001); Q.im.setMatrixAt(i * 2 + (s > 0 ? 0 : 1), m4.compose(ps, qt, sc)); }
      a.setXYZ(i * 2, c.x + rx * w, c.y - 0.004, c.z + rz * w); a.setXYZ(i * 2 + 1, c.x - rx * w, c.y - 0.004, c.z - rz * w);
    }
    a.needsUpdate = true; Q.im.instanceMatrix.needsUpdate = true;
    if (n > 1) { const h0 = Math.atan2(q.x - L[Math.min(3, n - 1)].x, q.z - L[Math.min(3, n - 1)].z); if (q.distanceTo(L[Math.min(3, n - 1)]) > 0.05) Q.yaw = h0; }
    Q.P.position.copy(q); Q.P.rotation.set(-Math.PI / 2, 0, 0); Q.P.quaternion.setFromEuler(e.set(0, Q.yaw, 0)).multiply(qt.setFromAxisAngle(_zgD.set(1, 0, 0), -Math.PI / 2)); Q.P.position.y += 0.03; void dt;
  },
  drop(key) { const Q = this.list.get(key); if (!Q) return; this.list.delete(key); if (Q.g.parent) Q.g.parent.remove(Q.g); Q.slit.geometry.dispose(); Q.im.dispose(); },
  update() { const now = performance.now(); for (const [k, Q] of this.list) if (now - Q.at > 220) this.drop(k); },
  clear() { for (const k of [...this.list.keys()]) this.drop(k); }
};

/* ======================= coming apart ======================= */
const ZSplit = {
  list: [],
  /* x: whoever it is; hum: the body they wear; dead(): are they done for? */
  start(hum, dead, f) {
    if (!hum || !hum.j || this.list.some(S => S.hum === hum)) return null;
    const S = { hum, dead, t: 0, parts: [], done: false, root: hum.root }, J = hum.j, M = ZG.look(); hum.root.updateMatrixWorld(true);
    const ring = (par, R0) => { const t = mesh(new THREE.TorusGeometry(R0, 0.013, 6, 20), M.gold, par, 0, 0, 0), k = mesh(new THREE.CircleGeometry(R0, 18), M.black, par, 0, 0, 0); t.rotation.x = k.rotation.x = Math.PI / 2; t.castShadow = k.castShadow = false; t.userData.zg = k.userData.zg = true; return [t, k]; };
    for (const [k, R0, out] of [['head', 0.07, V3(0, 1, 0.1)], ['shL', 0.07, V3(1, 0.45, 0)], ['shR', 0.07, V3(-1, 0.45, 0)], ['hipL', 0.085, V3(0.55, -0.2, 0.2)], ['hipR', 0.085, V3(-0.55, -0.2, 0.2)]]) {
      const src = J[k]; if (!src || !src.visible) continue;
      const g = new THREE.Group(); let c; try { c = src.clone(true); } catch (e) { continue; }
      src.matrixWorld.decompose(g.position, g.quaternion, g.scale); c.position.set(0, 0, 0); c.quaternion.identity(); c.scale.set(1, 1, 1); g.add(c); ring(g, R0); R.scene.add(g);
      const cap = ring(src.parent, R0); for (const q of cap) q.position.copy(src.position);
      src.visible = false;
      const v = out.clone().applyQuaternion(hum.root.getWorldQuaternion(new THREE.Quaternion())).multiplyScalar(2.6).addScaledVector(f, 1.6); v.y += 2.2;
      S.parts.push({ k, src, g, c, cap, v, w: V3(rand(-5, 5), rand(-5, 5), rand(-5, 5)), p0: g.position.clone(), rest: false });
    }
    this.list.push(S); return S;
  },
  END: 1.55, BACK: 1.05,
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const S = this.list[i]; S.t += dt; const gone = !S.root.parent, dead = S.dead();
      if (!dead && !gone && S.t > this.BACK) {
        // zipping back together
        const k = clamp((S.t - this.BACK) / (this.END - this.BACK), 0, 1), e = k * k * (3 - 2 * k);
        S.root.updateMatrixWorld(true);
        for (const P of S.parts) { if (!P.b0) { P.b0 = P.g.position.clone(); P.q0 = P.g.quaternion.clone(); } P.src.matrixWorld.decompose(_zgO, ZSplit._q || (ZSplit._q = new THREE.Quaternion()), _zgD); P.g.position.copy(P.b0).lerp(_zgO, e); P.g.quaternion.copy(P.q0).slerp(ZSplit._q, e); }
        if (k >= 1) { for (const P of S.parts) ZG.sound(P.g.position, -1, 0.25); this.end(S, i); }
        continue;
      }
      for (const P of S.parts) {
        if (P.rest) continue; P.v.y -= 12 * dt; P.g.position.addScaledVector(P.v, dt); P.g.rotateX(P.w.x * dt); P.g.rotateY(P.w.y * dt); P.g.rotateZ(P.w.z * dt);
        const fy = floorUnder(P.g.position) + 0.1; if (P.g.position.y < fy) { P.g.position.y = fy; if (P.v.y < -2) { P.v.y *= -0.35; P.v.x *= 0.6; P.v.z *= 0.6; P.w.multiplyScalar(0.5); } else { P.v.set(0, 0, 0); P.w.set(0, 0, 0); if (dead) P.rest = true; } }
      }
      if (gone || S.t > 9) this.end(S, i);
    }
  },
  end(S, i) { this.list.splice(i, 1); for (const P of S.parts) { P.src.visible = true; if (P.g.parent) P.g.parent.remove(P.g); for (const q of P.cap) { if (q.parent) q.parent.remove(q); q.geometry.dispose(); } } },
  clear() { for (let i = this.list.length - 1; i >= 0; i--) this.end(this.list[i], i); }
};
/* what it's like when it happens to you: your head's on the floor for a second */
const SFMe = {
  t: 0,
  go() { this.t = 1.5; UI.toast('You came apart! Zipping back together...', '', 1600); },
  tick(dt) { if (!(this.t > 0)) return; this.t -= dt; const F = Player.camFx, u = 1.5 - this.t, k = ZG.sm(u / 0.35) * (1 - ZG.sm((u - 1.05) / 0.4)); if (this.t <= 0 || Player.downed) { this.t = 0; F.dy = 0; F.roll = 0; return; } F.dy = -1.35 * k; F.roll = 1.2 * k; }
};

/* ======================= the kit ======================= */
const SFK = {
  act: 0, actT: 0, side: 1, told: {}, arm: null, dive: null, rush: null, hop: null, marks: new Map(),
  keys: [['M1', 'ARI punch'], ['1', 'Zip Through'], ['2', 'Long Zip'], ['3', 'Zip Dive'], ['4', 'ARI ARI ARI'], ['R', 'Return']],
  ckeys: [],
  reset() { this.arm = null; this.hop = null; if (this.dive) this.endDive(false); this.rush = null; this.act = 0; this.actT = 0; },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const G = ZG.looking();
    return [['M1', 'ARI punch', cd.sfm, 0.34], ['1', G ? `Shut the zipper · ${Math.ceil(G.life - G.t)}s` : 'Zip Through', G ? 0 : cd.sf1, 3.5], ['2', 'Long Zip', cd.sf2, 5], ['3', this.dive ? `Burst out · ${Math.max(0, this.dive.dur - this.dive.t).toFixed(1)}s` : 'Zip Dive', this.dive ? 0 : cd.sf3, 11], ['4', 'ARI ARI ARI', this.rush ? 0 : cd.sf4, 24]];
  },
  busy() { return !!(this.arm || this.rush || this.dive); },
  tell(k, s, ms = 3600) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (this.dive) { if (Input.pressed('Ability3') || (Input.mouse.l && this.dive.t > 0.35)) this.endDive(true); return; }
    if (Input.mouse.l && (cd.sfm || 0) <= 0 && !this.busy()) this.punch();
    if (Input.pressed('Ability1')) { const G = ZG.looking(); if (G && !this.busy()) this.shut(G); else if (!this.busy() && (cd.sf1 || 0) <= 0) this.zipWall(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { const hg = this.arm && this.arm.ph === 'hang'; if (hg || (!this.busy() && (cd.sf2 || 0) <= 0)) this.throwArm(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (!this.busy() && (cd.sf3 || 0) <= 0) this.startDive(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && (cd.sf4 || 0) <= 0) this.startRush(); else Sfx.deny(); }
  },
  tick(dt) { if (this.rush) this.tickRush(dt); StandCtl.act = this.rush ? this.rush.act : this.arm ? 3 : this.dive ? 6 : this.actT > 0 ? this.act : 0; },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.arm) this.tickArm(dt); if (this.hop && ((this.hop.t -= dt) <= 0 || (Player.onGround && this.hop.t < 0.4))) this.hop = null;
    if (this.dive) this.tickDive(dt);
    for (const [x, q] of this.marks) if (x.dead || SK.t - q.at > 6) this.marks.delete(x);
    if (!StandCtl.summoned) { this.hop = null; if (this.rush) this.endRush(false); if (this.dive) this.endDive(false); this.arm = null; }
  },
  casing() { },
  iframes() { return !!(this.rush || this.dive); },
  onDamage(d, from) { if (this.iframes()) { if (from && !this.dive && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; } return d; },
  preMove() {
    const P = Player;
    if (this.rush) { P.vel.x = 0; P.vel.z = 0; }
    if (this.dive) { const v = Math.hypot(P.vel.x, P.vel.z); if (v > 0.4) { const k = 11.5 / v; P.vel.x *= k; P.vel.z *= k; } if (P.vel.y > 0) P.vel.y = 0; }
    const A = this.arm; if (A && A.ph === 'pull' && A.v) P.vel.copy(A.v); else if (A && A.ph === 'hang') P.vel.set(0, 0, 0);
    const H = this.hop; if (H) { P.vel.x = H.x; P.vel.z = H.z; }
  },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), r = SK.right(f), sc = Math.min(1, 0.01 + S.t * 6);
    m.root.visible = !this.dive || this.dive.t < 0.12; if (S.vm && S.vm.root) S.vm.root.visible = !this.dive;
    if (this.rush) { const p = Player.pos.clone().addScaledVector(f, 0.95).addScaledVector(r, 0.06); m.root.position.lerp(p, 1 - Math.exp(-20 * dt)); m.root.rotation.y = Math.atan2(f.x, f.z); m.root.scale.setScalar(sc); return; }
    if (this.arm) { const p = Player.pos.clone().addScaledVector(f, 0.55).addScaledVector(r, 0.62); p.y -= 0.1; m.root.position.lerp(p, 1 - Math.exp(-22 * dt)); m.root.rotation.y = Math.atan2(f.x, f.z); m.root.scale.setScalar(sc); return; }
    if (standFrontAct('sf', S.act)) { const Q = standFrontSpot(Player.pos, f); m.root.position.lerp(Q.p, 1 - Math.exp(-22 * dt)); m.root.rotation.y = Q.yaw; m.root.scale.setScalar(sc); return; }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; SFM.pose(m, act, t, dt); if (m.hum) { const h0 = m.hum.j.elR; if (h0) h0.visible = act !== 3 || !m._armOut; } },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, standFrontAct('sf', S.act), S.act, S.t); },
  shoulder() { const m = StandCtl.model; if (m && m.hum && m.root.visible) { const J = m.hum.j.elR; J.updateWorldMatrix(true, false); return V3().setFromMatrixPosition(J.matrixWorld); } return Player.pos.clone().add(V3(0, 1.3, 0)).addScaledVector(StandCtl.fwd(), 0.5); },

  /* ---- M1: every third punch on the same person leaves a zipper, and it opens ---- */
  punch() {
    StandCtl.cd.sfm = 0.34; this.act = 1; this.actT = 0.23; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 680, sweep: 260, q: 0.9, gain: 0.26, dur: 0.11 });
    const f = StandCtl.fwd(), x = G3.cone(3.2, 0.55)[0];
    if (x) {
      const q = this.marks.get(x) || { n: 0 }; q.n++; q.at = SK.t; this.marks.set(x, q); Sfx.punch(x.pos); Player.kick -= 0.012;
      if (q.n >= 3) { q.n = 0; G3.hurt(x, 22, { stun: 0.8, dir: f.clone(), force: 5 }); this.burstZip(x, f); }
      else G3.hurt(x, 9, { stun: 0.25, dir: f.clone(), force: 3 });
    }
    StandCtl.noise();
  },
  burstZip(x, f) {
    const c = G3.chest(x), n = R.camera.position.clone().sub(c).normalize(); ZG.sound(c, 1, 0.7); this.slash(c.clone().addScaledVector(n, 0.24), n); void f;
    FX.particles(c, 9, FX.geo.spark, FX.mat('#ffd36b', true), 4, 0.35, 6); FX.text(G3.head(x).add(V3(0, 0.35, 0)), 'ZIP!', '#ffd36b', 0.36, 0.7);
    ZNet.send({ k: 'sfs', p: [...c.toArray(), ...n.toArray()].map(q => +q.toFixed(2)) });
  },
  /* a zipper tearing open in the air in front of somebody */
  slash(p, n, size = 0.5) {
    const M = ZG.look(), g = new THREE.Group(), im = new THREE.InstancedMesh(M.tooth, M.gold, 28), hole = new THREE.Mesh(new THREE.CircleGeometry(1, 24), M.black), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), ps = V3(), sc = V3(0.6, 0.6, 0.6); g.userData.zg = true;
    im.frustumCulled = false; im.castShadow = false; g.add(im, hole); g.position.copy(p); g.lookAt(p.clone().add(n)); g.rotateZ(rand(-0.6, 0.6)); const P = ZG.mkPull(g, 0.6);
    FX.add(g, 0.5, e => { const u = clamp(e.t / 0.16, 0, 1), w = 0.11 * u * (1 - clamp((e.t - 0.34) / 0.16, 0, 1)); for (let i = 0; i < 28; i++) { const s = i < 14 ? 1 : -1, v = (i % 14 + 0.5) / 14; ps.set(s * (w * Math.sin(v * Math.PI) + 0.008), (v - 0.5) * size, 0); im.setMatrixAt(i, m4.compose(ps, q, v < u + 0.02 ? sc : ps.clone().set(1e-4, 1e-4, 1e-4))); } im.instanceMatrix.needsUpdate = true; hole.scale.set(Math.max(0.001, w), size * 0.47, 1); P.position.set(0, (u - 0.5) * size, 0.01); });
  },

  /* ---- 1: a way through the wall ---- */
  zipWall(free) {
    const w = PSweep.world(R.camera.position.clone(), Player.forward(), 18);
    if (!w) { Sfx.deny(); UI.toast('Too far. Aim at a wall within 18 metres.', '', 1700); return false; }
    const o = ZG.plan(w); if (typeof o === 'string') { Sfx.deny(); UI.toast(o, '', 1800); return false; }
    const mine = ZG.list.filter(G => G.mine && G.closing == null); while (mine.length >= 2) this.shut(mine.shift());
    const id = SK.me() + ':z' + (ZG.seq++), a = Player.pos.clone(); a.y = ZG.groundAt(a.x, a.y + 0.2, a.z); const d = a.distanceTo(o.p), delay = d > 1.5 ? Math.min(0.26, d / 60) : 0;
    if (!free) { StandCtl.cd.sf1 = 3.5; this.act = 2; this.actT = 0.55; }
    if (d > 1.5 && Math.abs(a.y - o.p.y) < 1.2) zipTrail(a, o.p, delay || 0.1);
    ZG.open(Object.assign({ id, mine: true, delay }, o));
    ZNet.send({ k: 'sfz', id, a: [o.p.x, o.p.y, o.p.z, o.f.x, o.f.z, o.L, o.h, delay, a.x, a.y, a.z].map(q => +q.toFixed(2)) });
    this.tell('gate', o.L > 3 ? 'A way right through the building. Walk in. Your friends can use it too.' : 'Walk through. Look at it and press 1 again to shut it on anyone inside.');
    StandCtl.noise && !free && StandCtl.noise();
    return true;
  },
  shut(G) { ZG.shut(G, true); this.act = 5; this.actT = 0.32; ZNet.send({ k: 'sfc', id: G.id }); },

  /* ---- 2: the arm flies out on a zipper ---- */
  throwArm() {
    StandCtl.cd.sf2 = 5;
    const o = this.shoulder(), aim = PSweep.aim(30), d = aim.p.clone().sub(o).normalize();
    this.arm = { ph: 'out', t: 0, tip: o.clone(), d, L: 0, x: null, hit: null, stuck: 0, last: Player.pos.clone() };
    ZG.sound(o, 1, 0.8); Sfx.whoosh(); StandCtl.noise();
  },
  tickArm(dt) {
    const A = this.arm, o = this.shoulder(), m = StandCtl.model; A.t += dt; if (m) m._armOut = true;
    const back = () => { A.ph = 'back'; A.t = 0; A.v = null; };
    if (A.ph === 'out') {
      const step = 62 * dt, w = PSweep.world(A.tip, A.d, step + 0.1), b = PSweep.body(A.tip, A.d, (w ? w.t : step) + 0.1, 0.28);
      if (b && A.L > 0.2) {
        A.x = b.x; A.tip.copy(b.p); A.ph = 'drag'; A.t = 0; G3.hurt(b.x, 16, { stun: 1 }); Sfx.punch(b.x.pos); Player.kick -= 0.02; A.p = b.x.pos.clone(); FX.particles(b.p, 6, FX.geo.spark, FX.mat('#ffd36b', true), 3, 0.3);
      } else if (w) {
        A.tip.copy(w.p); A.hit = w; A.t = 0;
        if (w.b.car || A.L + w.t < 2.2) back();
        else { A.ph = 'pull'; const top = this.topOf(w), up = top - w.p.y; A.over = Math.abs(w.n.y) < 0.5 && up < 3.2; A.to = w.p.clone().addScaledVector(w.n, 0.55); if (w.n.y > 0.5) A.to.y = w.p.y + 0.05; else A.to.y = A.over ? top + 0.25 : Math.max(w.p.y - 1.1, 0.1); Sfx.punch(w.p); FX.particles(w.p.clone().addScaledVector(w.n, 0.1), 8, FX.geo.chunk, FX.mat('#8d877e'), 3, 0.5, 9, w.n); A.last.copy(Player.pos); }
      } else { A.tip.addScaledVector(A.d, step); A.L += step; if (A.L > 28) back(); }
    } else if (A.ph === 'drag') {
      const x = A.x, f = StandCtl.fwd(), to = Player.pos.clone().addScaledVector(f, 1.8); if (!x || x.dead || A.t > 1.4) { if (x && !x.dead) G3.release(x, { stun: 0.6 }); back(); }
      else {
        const v = to.clone().sub(A.p), L = v.length(), s = 30 * dt;
        if (L < 0.5) { G3.release(x, { stun: 1.1 }); Sfx.punch(x.pos); back(); }
        else { A.p.addScaledVector(v.divideScalar(L), Math.min(s, L)); A.p.y = Math.max(A.p.y, floorUnder(A.p) - 0.01); G3.hold(x, A.p, Math.atan2(-f.x, -f.z), 0.4); A.tip.copy(A.p).add(V3(0, 1.15, 0)); }
      }
    } else if (A.ph === 'pull') {
      const P = Player, v = A.to.clone().sub(P.pos), L = v.length(); if (P.downed || A.t > 1.7) { this.land(A, false); back(); }
      else {
        A.v = v.divideScalar(L || 1).multiplyScalar(Math.min(30, 12 + L * 5)); P.onGround = false;
        if (P.pos.distanceTo(A.last) < 0.03 && A.t > 0.12) A.stuck += dt; else A.stuck = 0; A.last.copy(P.pos);
        if (L < 0.75 || A.stuck > 0.16) { if (A.over || A.hit.n.y > 0.5 || P.pos.y < 1.2) { this.land(A, true); back(); } else { A.ph = 'hang'; A.t = 0; A.v = null; P.vel.set(0, 0, 0); StandCtl.cd.sf2 = 0; Sfx.punch(P.pos); this.tell('hang', 'Hanging on. Press 2 to zip higher, jump to leap off, or crouch to drop.'); } }
      }
    } else if (A.ph === 'hang') {
      const P = Player; P.onGround = false; if (P.fallY != null) P.fallY = P.pos.y;
      if (P.downed || A.t > 5 || Input.pressed('KeyC')) back();
      else if (Input.pressed('Space')) { const n = A.hit.n, d = StandCtl.fwd(), out = d.dot(n) > -0.2; this.hop = out ? { t: 0.5, x: d.x * 8, z: d.z * 8 } : { t: 0.5, x: n.x * 2, z: n.z * 2 }; P.vel.y = 8; StandCtl.cd.sf2 = 0.4; Sfx.whoosh(); back(); }
    } else { A.tip.lerp(o, 1 - Math.exp(-16 * dt)); if (A.t > 0.2) { this.arm = null; if (m) { m._armOut = false; m.hum.j.elR.visible = true; } ZArm.drop('me'); return; } }
    ZArm.set('me', o, A.tip); A.net = [o, A.tip];
  },
  /* how high the wall really goes: a window band or a parapet stacked on top counts too */
  topOf(w) { let y = w.b.max.y; const x = w.p.x - w.n.x * 0.25, z = w.p.z - w.n.z * 0.25, L = ZG.near(x, z, 1); for (let k = 0; k < 8; k++) { let up = false; for (const b of L) if (ZG.solid(b) && x > b.min.x - 0.05 && x < b.max.x + 0.05 && z > b.min.z - 0.05 && z < b.max.z + 0.05 && b.min.y < y + 0.6 && b.max.y > y + 0.05) { y = b.max.y; up = true; } if (!up) break; } return y; },
  /* arriving at the wall: over the edge if the edge is close, else a hop */
  land(A, ok) { const P = Player, n = A.hit.n; if (A.over) { P.vel.y = ok ? 6.2 : 4; this.hop = { t: 0.55, x: -n.x * 5, z: -n.z * 5 }; } else P.vel.set(n.x * 1.5, n.y > 0.5 ? 1 : 4.5, n.z * 1.5); P.onGround = false; if (P.fallY != null) P.fallY = P.pos.y; },

  /* ---- 3: into the floor ---- */
  startDive() {
    if (!Player.onGround) { Sfx.deny(); UI.toast('You have to be on the ground.', '', 1400); return; }
    this.dive = { t: 0, dur: 4.5 }; StandCtl.cd.sf3 = 11; ZG.sound(Player.pos, 1); Sfx.whoosh(); FX.ring(Player.pos.clone().add(V3(0, 0.05, 0)), '#ffd36b', 1.4, 0.35);
    this.tell('dive', 'You are in the floor. Nobody can see or hit you. Press 3 under someone to burst out.');
  },
  tickDive(dt) {
    const D = this.dive, F = Player.camFx; D.t += dt; F.dy = damp(F.dy, -1.34, 14, dt); Player.holdFire = true;
    ZRun.set('me', Player.pos, dt); D.tk = (D.tk || 0) - dt; const v = Math.hypot(Player.vel.x, Player.vel.z);
    if (D.tk <= 0 && v > 2) { D.tk = 0.075; Sfx.tone({ freq: 1300 + rand(0, 500), type: 'square', gain: 0.018, dur: 0.02 }); Sfx.noise({ type: 'bandpass', freq: 2300, q: 2, gain: 0.06, dur: 0.05 }); }
    this.dark(1); if (D.t > D.dur) this.endDive(true);
  },
  endDive(hit) {
    const D = this.dive; this.dive = null; if (!D) return; const P = Player; P.camFx.dy = 0; this.dark(0); ZRun.drop('me'); if (StandCtl.model) StandCtl.model.root.visible = true; if (StandCtl.vm && StandCtl.vm.root) StandCtl.vm.root.visible = true;
    if (!hit) return;
    this.act = 7; this.actT = 0.4; const f = StandCtl.fwd(); let n = 0; ZG.sound(P.pos, 1); FX.puff(P.pos.clone().add(V3(0, 0.2, 0)), '#8d877e', 1.2, 0.6); this.slash(P.pos.clone().addScaledVector(f, 1.2).add(V3(0, 1.1, 0)), f.clone().negate(), 1.6);
    for (const x of G3.near(P.pos.clone().addScaledVector(f, 0.5), 2.7)) { if (x.dead) continue; n++; G3.hurt(x, 36, { stun: 1, dir: f.clone(), force: 5 }); if (!x.dead) G3.release(x, { kb: f.clone().multiplyScalar(3).add(V3(0, 9, 0)) }); Sfx.punch(x.pos); }
    P.vel.y = 4.5; P.onGround = false; if (n) Player.kick -= 0.05;
    ZNet.send({ k: 'sfs', p: [P.pos.x + f.x, P.pos.y + 1.1, P.pos.z + f.z, -f.x, 0, -f.z].map(q => +q.toFixed(2)), b: 1 });
  },
  dark(v) { if (!this.el) { if (!v) return; document.head.append(h('style', {}, '#sfDive{position:fixed;inset:0;pointer-events:none;z-index:9;opacity:0;transition:opacity .18s;background:radial-gradient(ellipse at 50% 42%,rgba(10,14,40,0) 34%,rgba(8,11,34,.72) 78%,rgba(5,7,24,.94) 100%)}#sfDive i{position:absolute;left:0;right:0;height:15px;background:repeating-linear-gradient(90deg,#e2a72e 0 15px,transparent 15px 30px)}#sfDive i:first-child{top:0}#sfDive i:last-child{bottom:0;background-position:15px 0}')); this.el = h('div', { id: 'sfDive' }, h('i'), h('i')); document.body.append(this.el); } this.el.style.opacity = v; },

  /* ---- 4: ARI ARI ARI ... Arrivederci ---- */
  startRush() {
    const x = G3.cone(3.8, 0.5)[0]; if (!x) { Sfx.deny(); UI.toast('Get close to someone first.', '', 1600); return; }
    StandCtl.cd.sf4 = 24; this.rush = { x, t: 0, act: 4, n: 0, f: StandCtl.fwd().clone() };
    FX.text(Player.pos.clone().add(V3(0, 2.2, 0)).addScaledVector(this.rush.f, 1.4), 'ARI ARI ARI ARI', '#ffd36b', 0.3, 1.3); StandCtl.noise();
  },
  tickRush(dt) {
    const U = this.rush, x = U.x, f = U.f; U.t += dt;
    if (!U.cut && (x.dead || !x.pos)) { this.endRush(false); return; }
    if (U.t < 1.5) {
      G3.hold(x, Player.pos.clone().addScaledVector(f, 1.95), Math.atan2(-f.x, -f.z), 0.6);
      while (U.n < Math.floor(U.t / 0.07)) {
        U.n++; G3.hurt(x, 2.3, { stun: 0.35 }); const c = G3.chest(x).add(V3(rand(-0.22, 0.22), rand(-0.45, 0.45), rand(-0.1, 0.1))), n = f.clone().negate();
        if (U.n % 2) Sfx.punch(c); if (U.n % 4 === 1) { this.slash(c.addScaledVector(n, 0.26), n, 0.34); Sfx.noise({ type: 'bandpass', freq: 1500, sweep: 3200, q: 1.6, gain: 0.12, dur: 0.1 }); } if (U.n % 5 === 0) { Player.kick -= 0.008; FX.text(Player.pos.clone().addScaledVector(f, 1.9).add(V3(rand(-0.8, 0.8), 1.4 + rand(0, 0.7), 0)), 'ARI', '#ffd36b', 0.3, 0.5); }
      }
      return;
    }
    if (!U.cut) {
      U.cut = true; U.act = 5; const hum = G3.isP(x) ? (x.rp && x.rp.hum) || x.hum : x.hum;
      FX.text(Player.pos.clone().add(V3(0, 2.3, 0)).addScaledVector(f, 1.5), 'ARRIVEDERCI!', '#ffd36b', 0.34, 1.3); ZG.sound(x.pos, 1, 1.2); Sfx.punch(x.pos); Player.kick -= 0.05;
      G3.hurt(x, 48, { stun: 1.8, dir: f.clone(), force: 2 }); if (!x.dead) G3.release(x, { stun: 1.8 });
      ZSplit.start(hum, () => !!x.dead, f); FX.particles(G3.chest(x), 18, FX.geo.spark, FX.mat('#ffd36b', true), 5, 0.5, 6);
      ZNet.send(G3.isP(x) ? { k: 'sfa', to: x.peer, f: [+f.x.toFixed(2), +f.z.toFixed(2)] } : { k: 'sfa', e: x.id, p: x.pos.toArray().map(q => +q.toFixed(1)), f: [+f.x.toFixed(2), +f.z.toFixed(2)], d: x.dead ? 1 : 0 });
    }
    if (U.t > 1.95) this.endRush(true);
  },
  endRush(ok) { const U = this.rush; this.rush = null; if (U && !ok && U.x && !U.x.dead) G3.release(U.x, { stun: 0.4 }); }
};
Object.assign(KITS, { sf: SFK });
if (typeof BORROW !== 'undefined') BORROW.sf = { name: 'Zip Through', start() { SFK.zipWall(true); return { t: 0, act: 2 }; }, tick(s, dt) { s.t += dt; return s.t > 0.35; } };

/* ---- telling the others: the same four messages in the open world and in a heist ---- */
const ZNet = {
  KEYS: ['sfz', 'sfc', 'sfs', 'sfa'],
  send(d) { if (Coop.live()) Coop.emit('fx', d); else if (typeof Heist !== 'undefined' && Heist.active && !Heist.solo) Net.pemit('fx', d); },
  recv(d, remotes, me) {
    const nums = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
    if (d.k === 'sfz') {
      const a = d.a, id = typeof d.id === 'string' ? d.id.slice(0, 60) : ''; if (!id || !nums(a, 11) || ZG.byId(id)) return; const p = V3(a[0], a[1], a[2]), f = V3(a[3], 0, a[4]); if (p.distanceTo(Player.pos) > 260 || f.lengthSq() < 0.5) return;
      const who = id.split(':z')[0], L = ZG.list.filter(G => G.peer === who && G.closing == null); while (L.length >= 2) ZG.shut(L.shift(), false);
      const s = V3(a[8], a[9], a[10]); if (s.distanceTo(p) > 1.5 && s.distanceTo(p) < 24 && Math.abs(s.y - p.y) < 1.2) zipTrail(s, p, Math.max(0.05, clamp(a[7], 0, 0.4)));
      ZG.open({ id, p, f: f.normalize(), L: clamp(a[5], 0.06, ZG.MAX + 1), h: clamp(a[6], 0.9, 2.3), delay: clamp(a[7], 0, 0.4), mine: false, peer: who });
    } else if (d.k === 'sfc') { const G = typeof d.id === 'string' && ZG.byId(d.id.slice(0, 60)); if (G && !G.mine) ZG.shut(G, false); }
    else if (d.k === 'sfs') { if (!nums(d.p, 6)) return; const p = V3(d.p[0], d.p[1], d.p[2]); if (p.distanceTo(Player.pos) > 90) return; SFK.slash(p, V3(d.p[3], d.p[4], d.p[5] || 0.01).normalize(), d.b ? 1.6 : 0.5); ZG.sound(p, 1, 0.7); }
    else if (d.k === 'sfa') {
      const f = nums(d.f, 2) ? V3(d.f[0], 0, d.f[1]) : V3(0, 0, 1);
      if (d.to != null) { if (d.to === me) { if (!SK.iframed || !SK.iframed()) SFMe.go(); return; } const v = remotes && remotes.get(d.to); if (v && v.hum) { ZSplit.start(v.hum, () => false, f); ZG.sound(v.pos, 1); } }
      else if (nums(d.p, 3)) { const p = V3(...d.p), e = Enemies.byId.get(d.e); if (e && e.pos && e.pos.distanceTo(p) < 3.5 && e.hum) { ZSplit.start(e.hum, () => !!e.dead, f); ZG.sound(p, 1); } }
    }
  }
};

/* ======================= wiring ======================= */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'sf9') return SFM.model(standId, skinId); return mk0(standId, skinId); };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { ZG.update(dt); ZArm.update(); ZRun.update(); ZSplit.update(dt); SFMe.tick(dt); } catch (e) { console.warn('sticky', e); } return r; };
  // a new place: the old walls are gone
  const sw0 = Game.setWorld;
  Game.setWorld = function () { try { ZG.clear(); ZArm.clear(); ZRun.clear(); ZSplit.clear(); } catch (e) { console.warn('sticky', e); } return sw0.apply(this, arguments); };
  const clr0 = SK.clear; SK.clear = function () { SFK.reset(); return clr0.apply(this, arguments); };
  const ds0 = StandCtl.desummon; StandCtl.desummon = function () { if (StandCtl.id === 'sf') { if (SFK.dive) SFK.endDive(false); if (SFK.rush) SFK.endRush(false); SFK.arm = null; ZArm.drop('me'); } return ds0.apply(this, arguments); };
  // in the floor nobody can see you
  const iv0 = SK.invisT; SK.invisT = function (t) { return iv0.call(this, t) || !!(t.local && SFK.dive); };
  const lf0 = SK.localFlags; SK.localFlags = function () { const o = lf0.apply(this, arguments); if (SFK.dive) o.iv = true; return o; };
  const rf0 = SK.remoteFlags; SK.remoteFlags = function (rp) { const o = rf0.apply(this, arguments); if (rp && rp.X && rp.X.sfd) o.iv = true; return o; };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'sf' && StandCtl.summoned) { if (SFK.rush) s = SFK.rush.cut ? 'ARRIVEDERCI!' : 'ARI ARI ARI ARI'; else if (SFK.dive) s = `IN THE FLOOR · 3 to burst out · ${Math.max(0, SFK.dive.dur - SFK.dive.t).toFixed(1)}s`; else { const G = ZG.looking(); if (G) s = '1 to shut the zipper'; } }
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag; if ($('#hud').hidden) { el.style.display = 'none'; return; } el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.kit === 'sf') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); };
  }
  const pr0 = SK.presence;
  SK.presence = function () { const X = pr0.call(this); if (SFK.dive) X.sfd = 1; if (SFK.arm && SFK.arm.net) X.sfr = [...SFK.arm.net[0].toArray(), ...SFK.arm.net[1].toArray()].map(q => +q.toFixed(2)); return X; };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments), X = this.X || {}, key = 'r' + this.peer;
    if (X.sfd) { this.root.visible = false; if (this.stand) this.stand.root.visible = false; this._sfd = true; ZRun.set(key, this.pos, dt); }
    else if (this._sfd) { this._sfd = false; this.root.visible = true; if (this.stand) this.stand.root.visible = true; ZRun.drop(key); FX.puff(this.pos.clone().add(V3(0, 0.2, 0)), '#8d877e', 1, 0.5); ZG.sound(this.pos, 1); }
    const a = X.sfr; if (Array.isArray(a) && a.length === 6 && a.every(Number.isFinite)) {
      const o = V3(a[0], a[1], a[2]), t = V3(a[3], a[4], a[5]); if (o.distanceTo(this.pos) < 6 && t.distanceTo(o) < 34) { if (!this._sfT || this._sfT.distanceTo(t) > 12) this._sfT = o.clone(); this._sfT.lerp(t, 1 - Math.exp(-22 * dt)); const m = this.stand; let s = o; if (m && m.hum && m.hum.j.elR) { m.hum.j.elR.updateWorldMatrix(true, false); s = V3().setFromMatrixPosition(m.hum.j.elR.matrixWorld); m._armOut = true; } ZArm.set(key, s, this._sfT); }
    } else if (this._sfT) { this._sfT = null; ZArm.drop(key); if (this.stand && this.stand.hum) { this.stand._armOut = false; this.stand.hum.j.elR.visible = true; } }
    return r;
  };
  const rpd0 = RemotePlayer.prototype.dispose;
  RemotePlayer.prototype.dispose = function () { ZRun.drop('r' + this.peer); ZArm.drop('r' + this.peer); return rpd0.apply(this, arguments); };
  const ofx0 = Coop.onFx;
  Coop.onFx = function (m) { const d = (m && m.data) || {}; if (ZNet.KEYS.includes(d.k)) { if (!m.sameTab && this.live()) ZNet.recv(d, this.remotes, this.me()); return; } return ofx0.apply(this, arguments); };
  const sfx0 = SK.onFx;
  SK.onFx = function (d) { if (d && ZNet.KEYS.includes(d.k)) { if (typeof Heist !== 'undefined' && Heist.active) ZNet.recv(d, Heist.remotes, Net.myPeer); return; } return sfx0.apply(this, arguments); };
  if (typeof Heist !== 'undefined') { const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) try { SFK.reset(); ZArm.clear(); ZRun.clear(); SFMe.t = 0; } catch (e) { } return r; }; }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { SFK.reset(); ZG.clear(); ZArm.clear(); ZRun.clear(); ZSplit.clear(); SFMe.t = 0; } catch (e) { } return owx0.apply(this, arguments); };
}
