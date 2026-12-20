'use strict';
/* ============================================================
   STAND PILOTING: what you see
   PilotFP: the view out of the Stand's own eyes. A second copy of the Stand hangs in front of the camera and copies,
   joint by joint, whatever the real one is doing this frame, with its head where the camera is. So every move any
   Stand has gets a first-person view, and it always matches what everyone else sees.
   PSense: what that Stand can sense that a person can't (Aerosmith's sonar, Star Platinum's eyesight, Hierophant's strings...)
   ============================================================ */

/* ---------------- how each Stand holds itself when it isn't doing anything ----------------
   the arms bend to put the hands there, whatever size the Stand is */
const PFP_HOLD = {
  // where the right hand rests, seen from the eyes [right, up, ahead], and where the left one does
  fists: { r: [0.23, -0.2, -0.5], l: [-0.2, -0.22, -0.62] },
  low: { r: [0.34, -0.3, -0.52], l: [-0.34, -0.31, -0.5] },
  open: { r: [0.27, -0.23, -0.56], l: [-0.29, -0.25, -0.5] },
  reach: { r: [0.2, -0.21, -0.62], l: [-0.24, -0.24, -0.5] },
  sword: { r: [0.24, -0.24, -0.5], l: [-0.34, -0.3, -0.36] },
  claws: { r: [0.46, -0.52, -0.86], l: [-0.46, -0.52, -0.86], hx: 0.95 }
};
const PFP = {
  sp: { hold: 'fists' }, sptw: { hold: 'fists' }, kq: { hold: 'fists' }, sf: { hold: 'fists' },
  tw: { hold: 'low' }, ws: { hold: 'open' }, hand: { hold: 'open' }, cmoon: { hold: 'reach' }, mr: { hold: 'open' },
  ks: { hold: 'fists' }, hg: { hold: 'reach' }, sc: { hold: 'sword' }, gd: { hold: 'claws', wide: 0.72 }, mih: { hold: null, slide: 0.2 }
};

const PilotFP = {
  _e: new THREE.Vector3(), _h: new THREE.Vector3(), rigs: new Map(), cur: null, w: 0, ph: 0, pa: -1, sy: 0, bl: 1,
  /* ---- build (once per look) ---- */
  build(id, skin) {
    const kit = STANDS[id].kit, hold = new THREE.Group();
    const G = { id, kit, hold, m: null, pairs: null, hid: [], snap: null };
    if (kit === 'bm') G.lid = this.lid();
    else {
      const m = G.m = makeStand(id, skin); hold.add(m.root);
      m.root.traverse(o => { o.frustumCulled = false; if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    }
    return G;
  },
  show(id, skin) {
    const key = id + '|' + (skin || ''); let G = this.rigs.get(key);
    if (!G) { G = this.build(id, skin); this.rigs.set(key, G); while (this.rigs.size > 4) { const k = this.rigs.keys().next().value; if (k === key) break; this.rigs.delete(k); } }
    this.cur = G; G.of = null; this.w = 1; this.ph = 0; this.pa = -1; this.sy = 0; this.bl = 1; this.inn = 0;
    R.vmCam.add(G.hold); G.hold.visible = true; R.vmOn = true;
    if (G.lid) { G.lid.el.classList.add('on'); G.lid.next = 2; }
  },
  hide() { const G = this.cur; this.cur = null; if (!G) return; if (G.hold.parent) G.hold.parent.remove(G.hold); if (G.lid) G.lid.el.classList.remove('on'); if (G.real) this.unreal(G); R.vmOn = Player.slot > 0 || StandCtl.summoned; },
  /* the two copies come out of the same factory, so their parts line up one to one */
  link(G, m) {
    const sk = new Set(); for (const q of [m, G.m]) if (q.hands) for (const K of ['L', 'R']) { const H = q.hands[K]; if (H && H.made) for (const n in H.made) sk.add(H.made[n]); }     // the shapes a hand can take are built as they're needed, so those two lists don't line up: grips() sees to them
    const kids = o => sk.size ? o.children.filter(c => !sk.has(c)) : o.children, out = [], go = (a, b) => { out.push(a, b); if (a.isMesh && b.isMesh) b.material = a.material; const A = kids(a), B = kids(b), n = Math.min(A.length, B.length); for (let i = 0; i < n; i++) if (A[i].type === B[i].type) go(A[i], B[i]); };
    go(m.root, G.m.root); G.pairs = out; G.of = m; G.eye = this.eyeOf(G.m); G.hide = this.hideOf(G.m, G.eye); G.near = [];
    if (G.m.hum && G.kit !== 'mih') for (const K of ['L', 'R']) { const j = G.m.hum.j, sh = j['sh' + K], el = j['el' + K], hd = j['hand' + K]; if (!sh) continue; const A = { K, el, up: [], fo: [], hd: [] }, go = (o, l) => { if (o === el) l = A.fo; else if (o === hd) l = A.hd; if (o.isMesh && !o.children.length && o.geometry) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); l.push(o); } for (const c of o.children) go(c, l); }; go(sh, A.up); G.near.push(A); }
  },
  /* its hands open, close and point just as the real one's do */
  grips(G, m) {
    const A = m.hands, B = G.m.hands; if (!A || !B) return; for (const K of ['L', 'R']) {
      const a = A[K], b = B[K]; if (!a || !b || !b.show || !a.now) continue; if (b.now !== a.now) b.show(a.now); const g = b.made && b.made[b.now], s = a.made && a.made[a.now]; if (!g) continue; g.visible = true; if (g._fp === m) continue; g._fp = m;
      const N = G.near.find(q => q.K === K), go = (o, p) => { if (o.isMesh) { o._hm = true; o.frustumCulled = false; if (p && p.isMesh) o.material = p.material; if (N && !N.hd.includes(o) && o.geometry) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); N.hd.push(o); } } o.children.forEach((c, i) => go(c, p && p.children[i])); }; go(g, s);
    }
  },
  eyeOf(m) {
    if (m.kit === 'nr') return m.head; if (m.kit === 'mk') return m.j.head; if (m.kit === 'sop') return m.ops[0].head; if (m.kit === 'pj') return m.big.g; if (m.kit === 'd13') return m.H || m.root;
    if (m.kit === 'as') return m.B; if (m.kit === 'vc') return m.head; return m.hum ? m.hum.j.head : m.j && m.j.head ? m.j.head : m.root;
  },
  /* the head is where the camera is, and the chest would only get in the way: what's left is what you'd see of yourself, arms and legs */
  hideOf(m, eye) {
    if (m.kit === 'as') return []; const out = [eye];
    // the little ones and the long one: nothing but what they reach out with
    const keep = m.kit === 'mk' ? m.j.arms.map(a => a.sh) : m.kit === 'sop' ? m.ops[0].arms.map(a => a.sh) : m.kit === 'nr' ? m.legs.filter(l => l.kind === 'blade').map(l => l.g) : m.kit === 'pj' ? m.big.arms.map(a => a.sh).concat(m.small.map(c => c.g)) : null;
    if (keep) { const S = new Set(keep), go = o => { if (S.has(o)) return; if (o.isMesh || o.isSprite || o.isPoints || o.isLine) out.push(o); for (const c of o.children) go(c); }; go(m.root); return out.filter(o => !o.children.some(c => S.has(c))).filter(o => o !== eye || !keep.some(k => { for (let p = k; p; p = p.parent) if (p === eye) return true; return false; })); }
    if (m.hum) { const j = m.hum.j, stop = new Set([j.shL, j.shR, j.hipL, j.hipR]), go = o => { if (stop.has(o)) return; if (o.isMesh || o.isSprite || o.isPoints) out.push(o); for (const c of o.children) go(c); }; go(j.hips || m.hum.root); }
    if (m.kit === 'd13') for (const c of m.B.children) if (c.isMesh) out.push(c);
    return out;
  },

  /* ---- every frame, after the real one has been posed ---- */
  update(dt, act) {
    const G = this.cur, m = StandCtl.model; if (!G || !m) return; this.inn = Math.min(1, (this.inn || 0) + dt * 4);
    if (G.lid) { this.lidTick(G, dt); return; }
    if (G.kit === 'vc') { this.realHead(G, m, dt); return; }
    if (G.of !== m) this.link(G, m);
    const P = G.pairs, rig = G.m, root = rig.root;
    // a new move: ease out of the old pose instead of snapping
    if (act !== this.pa) { this.pa = act; this.take(G); this.bl = 0; } this.bl = Math.min(1, this.bl + dt / 0.11);
    for (let i = 2; i < P.length; i += 2) { const a = P[i], b = P[i + 1]; b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); b.visible = a.visible; } this.grips(G, m);
    root.position.set(0, 0, 0); root.quaternion.identity(); root.scale.setScalar(Math.max(0.2, m.root.scale.x)); root.visible = true;
    const S = Pilot.S, sp = Math.hypot(S.vel.x, S.vel.z), fly = Pilot.fly, mv = clamp(sp / 5, 0, 1.4);
    this.ph += dt * (fly ? 1.6 : 2 + sp * 1.75); this.mv = damp(this.mv || 0, fly ? 0 : S.ground ? mv : mv * 0.3, 9, dt); this.fk = damp(this.fk || 0, fly ? clamp(Math.hypot(sp, S.vel.y) / 6, 0, 1) : 0, 6, dt);
    // arms hanging by its sides or swept back in a dash: from in here you'd see nothing, so it keeps its guard up instead
    G.hold.position.set(0, 0, 0); G.hold.rotation.set(0, Math.PI, 0); G.hold.updateMatrixWorld(true); const e = this.eyeAt(G, rig, this._e), busy = !!act && this.hands(rig).some(q => { const p = q.getWorldPosition(this._v[0]).sub(e); return p.z < -0.26 || p.y > -0.12; });
    this.w = damp(this.w, busy ? 0 : 1, busy ? 26 : 11, dt); if (this.w < 0.004) this.w = 0;
    this.idle(G, rig, dt, act, e);
    if (this.bl < 1 && G.snap) this.ease(G, smooth(this.bl));
    if (G.kit === 'as' && rig.prop) rig.prop.rotation.z = Pilot.t * 2.4;      // turning lazily: at full speed this close it would only flicker
    for (const o of G.hide) o.visible = false;
    // legs only when it's kicking with them
    if (rig.hum && G.kit !== 'mih') for (const s of ['L', 'R']) { const j = rig.hum.j, ft = j['foot' + s] || j['knee' + s], hp = j['hip' + s]; if (!ft || !hp) continue; const p = ft.getWorldPosition(this._v[0]).sub(e); hp.visible = !!act && p.z < -0.35 && p.y > -1.05; }
    this.frame(G, rig, dt, act);
    // a shoulder plate swinging round right in front of its eyes would be all you could see. A sleeve goes as one piece: half of one and you'd be looking down the inside of it
    for (const A of G.near) { let n = 0; for (const l of [A.up, A.hd]) for (const o of l) { if (o._hm) o.visible = true; const r = this.closeTo(o); if (r) { o.visible = false; if (l === A.up && r > 0.05) n++; } } if (n) for (const o of A.up) o.visible = false; if (A.el && A.el.getWorldPosition(this._v[0]).length() < 0.2) for (const o of A.fo) o.visible = false; }
    if (G.kit === 'mih' && rig.head) { const p = rig.head.getWorldPosition(this._v[0]), up = p.y + Math.abs(p.z) * 0.62; if (up > 0) { G.hold.position.y -= up; G.hold.updateMatrixWorld(true); } }     // it looks out over its own horse: that mustn't rear up into the way
  },
  closeTo(o) { if (!o.visible) return 0; const b = o.geometry.boundingSphere, M = o.matrixWorld.elements, p = this._v[0].copy(b.center).applyMatrix4(o.matrixWorld), r = b.radius * Math.sqrt(Math.max(M[0] * M[0] + M[1] * M[1] + M[2] * M[2], M[4] * M[4] + M[5] * M[5] + M[6] * M[6], M[8] * M[8] + M[9] * M[9] + M[10] * M[10])); return p.z - r < -0.02 && p.length() - r * 0.85 < 0.28 ? r : 0; },
  take(G) { const J = this.joints(G.m); G.snap = J.map(o => [o, o.quaternion.clone()]); },
  ease(G, k) { for (const [o, q] of G.snap) { _plQ.copy(o.quaternion); o.quaternion.slerpQuaternions(q, _plQ, k); } },
  joints(m) {
    if (m.hum) { const j = m.hum.j; return [j.spine, j.chest, j.shL, j.shR, j.elL, j.elR, j.handL, j.handR].filter(Boolean); }
    if (m.kit === 'mk') return m.j.arms.flatMap(a => [a.sh, a.el, a.hand]); if (m.kit === 'd13' && m.arms) return [m.arms.L.sh, m.arms.L.el, m.arms.R.sh, m.arms.R.el]; return [];
  },
  mix(o, x, y, z, w) { _plQ.setFromEuler(_plE.set(x, y, z, 'XYZ')); o.quaternion.slerp(_plQ, w); },
  /* the point between its eyes, in the holder */
  eyeAt(G, m, out) { const e = G.eye.getWorldPosition(out); if (m.hum) e.y += (m.hum.headR || 0.12) * 1.05 * m.hum.root.scale.x * m.root.scale.x; return e; },
  /* bend one arm so its hand is at T (seen from the eyes), elbow down and out */
  _v: [0, 1, 2, 3, 4, 5, 6].map(() => new THREE.Vector3()), _q: [0, 1, 2].map(() => new THREE.Quaternion()),
  arm(sh, el, hd, e, x, y, z, side, w, hx = 0) {
    if (!sh || !el || !hd) return; const [d, h0, b, e1, p, ax, t] = this._v, [q, q2, qi] = this._q, par = sh.parent;
    d.set(e.x + x, e.y + y, e.z + z); par.worldToLocal(d); d.sub(sh.position); const L1 = el.position.length(), L2 = hd.position.length(), D = clamp(d.length(), Math.abs(L1 - L2) + 0.02, (L1 + L2) * 0.998); d.normalize();
    const th = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1)), qe = qi.setFromAxisAngle(ax.set(1, 0, 0), -th); h0.copy(el.position).add(b.copy(hd.position).applyQuaternion(qe)).normalize();
    el.quaternion.slerp(qe, w); q.setFromUnitVectors(h0, d); e1.copy(el.position).applyQuaternion(q); p.set(side * 0.7, -1, 0.1); par.getWorldQuaternion(q2).invert(); p.applyQuaternion(q2);
    e1.addScaledVector(d, -e1.dot(d)); p.addScaledVector(d, -p.dot(d)); const an = Math.atan2(t.crossVectors(e1, p).dot(d), e1.dot(p)); q2.setFromAxisAngle(d, an); q.premultiply(q2); sh.quaternion.slerp(q, w); this.mix(hd, hx, 0, 0, w);
  },
  /* standing about, walking, running, flying */
  idle(G, m, dt, act, e) {
    const w = this.w; if (!w) return; const t = Pilot.t, s1 = Math.sin(this.ph), mv = this.mv, fk = this.fk, br = Math.sin(t * 1.9) * 0.006, H = PFP[G.kit] && PFP_HOLD[PFP[G.kit].hold];
    if (m.kit === 'nr') {     // the two crescent blades reach out ahead of it instead of hanging to the floor
      const up = act === 3 ? 0.62 : act === 1 ? 0.1 : 0; this.nu = damp(this.nu || 0, up, 8, dt);
      for (const L of m.legs) { if (L.kind !== 'blade') continue; const o = L.s > 0 ? 0 : Math.PI; L.g.visible = true; L.g.rotation.set(-m.B.rotation.x - 1.4 - this.nu - fk * 0.1 + Math.sin(this.ph * 0.5 + o) * 0.13 * mv + br * 2, L.s * 1.0, -L.s * (0.24 - this.nu * 0.2)); } return;
    }
    if (m.kit === 'mk' || m.kit === 'sop') { const k = m.kit === 'mk', A = k ? m.j.arms : m.ops[0].arms; for (const a of A) { const s = -a.s, sw = s1 * s * mv; if (k) this.arm(a.sh, a.el, a.hand, e, s * (0.135 + fk * 0.05), -0.135 + br + Math.sin(t * 3 + a.s) * 0.008, -0.1 + sw * 0.014 + fk * 0.03, s, w); else this.arm(a.sh, a.el, a.hand, e, s * 0.062, -0.095 + br * 0.6 - Math.abs(sw) * 0.006, -0.095 + sw * 0.016, s, w); } return; }
    if (m.kit === 'pj') {     // its own little arms, and the four small ones flying alongside
      for (const A of m.big.arms) { const s = -A.s; A.sh.position.x *= 1.2; A.sh.position.y -= 0.13; A.sh.position.z -= 0.05; A.sh.scale.setScalar(1.15); this.arm(A.sh, A.el, A.hd || A.el.children[A.el.children.length - 1], e, s * 0.085, -0.075 + br * 0.5, -0.085 + s1 * s * 0.012 * mv, s, w); }
      m.small.forEach((c, i) => { const s = i % 2 ? 1 : -1, far = i > 1; c.g.position.set(s * (far ? 0.62 : 0.5), (far ? 0.2 : -0.12) + Math.sin(t * 2.6 + i * 1.7) * 0.03, (far ? 1.35 : 0.95) + Math.sin(t * 1.3 + i) * 0.05 - fk * 0.1); c.g.rotation.set(0, s * 0.35 + Math.sin(t * 0.9 + i) * 0.25, 0); }); return;
    }
    if (m.kit === 'd13' && m.arms) { for (const s of [1, -1]) { const A = m.arms[s > 0 ? 'R' : 'L']; this.arm(A.sh, A.el, A.hd, e, s * 0.32, -0.26 + br, -0.55 + s1 * s * 0.04 * mv, s, w); } return; }
    if (!m.hum || !H) return; const j = m.hum.j;
    for (const s of [1, -1]) {
      const T = s > 0 ? H.r : H.l, sw = s1 * s * mv; let x = T[0], y = T[1] + br * s, z = T[2];
      if (G.kit === 'gd') { const a = this.ph * 0.5 + (s > 0 ? 0 : Math.PI), k = Math.min(1, mv); z += Math.cos(a) * 0.2 * k; y += Math.max(0, Math.sin(a)) * 0.2 * k - 0.03 * k; }     // it drags itself along on its hands
      else { z += sw * 0.07; y += -Math.abs(sw) * 0.02; }
      x += s * fk * 0.07; y -= fk * 0.05; z += fk * 0.05;
      this.arm(s > 0 ? j.shR : j.shL, s > 0 ? j.elR : j.elL, s > 0 ? j.handR : j.handL, e, x, y, z, s, w, H.hx || 0);
    }
  },

  /* put its eyes where the camera is, and keep its hands in view when the pose would leave them out of it */
  frame(G, m, dt, act) {
    const root = m.root, hold = G.hold, C = PFP[G.kit] || {}; hold.updateMatrixWorld(true);
    const e = this.eyeAt(G, m, _plA), o = this.off(G, m); root.position.x += e.x; root.position.y -= e.y; root.position.z += e.z;   // the holder is turned round: its x and z run the other way
    // whichever hand is doing the most is the one you should see: slide the whole body until it's in view
    let wx = 0, wy = 0, wz = 0; const hs = act && this.w < 0.5 ? this.hands(m) : [];
    if (hs.length) {
      let best = null, bs = 0.12; for (const h of hs) { const p = h.getWorldPosition(this._v[0]), s = -p.z + Math.max(0, p.y) * 0.8 + Math.max(0, p.y + 0.6) * 0.25; if (s > bs) { bs = s; best = this._h.copy(p); } }
      if (best && C.wide && hs.length > 1 && hs[0].getWorldPosition(this._v[0]).x * hs[1].getWorldPosition(this._v[1]).x < 0 && Math.abs(Math.abs(this._v[0].x) - Math.abs(this._v[1].x)) < 0.3) best = null; if (best) { if (best.z > -0.42) wz = -0.42 - best.z; const D = Math.max(0.42, -best.z), ly = D * 0.5, lx = ly * Math.min(1.8, innerWidth / innerHeight) * 0.72; wy = clamp(best.y < -ly * 0.45 ? -ly * 0.45 - best.y : best.y > ly * 0.55 ? ly * 0.55 - best.y : 0, -0.75, 0.62); wx = clamp(best.x > lx ? lx - best.x : best.x < -lx ? -lx - best.x : 0, -(C.wide || 0.3), C.wide || 0.3); wz = Math.max(-0.5, wz); if (C.slide != null) { wx *= C.slide; wy *= C.slide; wz *= C.slide; } }
    }
    const kk = act ? 15 : 8; this.sy = damp(this.sy, wy, kk, dt); this.sx = damp(this.sx || 0, wx, kk, dt); this.sz = damp(this.sz || 0, wz, kk, dt);
    const sw = Player.sway || { x: 0, y: 0 }, mv = this.mv, inn = 1 - smooth(this.inn);
    hold.position.set(o[0] + this.sx + (sw.x || 0) * 0.9 + Math.cos(this.ph * 0.5) * 0.012 * mv, o[1] + this.sy - (sw.y || 0) * 0.9 - Math.abs(Math.sin(this.ph * 0.5)) * 0.014 * mv + Math.sin(Pilot.t * 1.9) * 0.004 - inn * 0.5, o[2] + this.sz);
    hold.rotation.z = -(Pilot.bank || 0) * 0.8; hold.updateMatrixWorld(true);
  },
  hands(m) {
    if (m.hum) return [m.hum.j.handL, m.hum.j.handR]; if (m.kit === 'mk') return m.j.arms.map(a => a.hand); if (m.kit === 'sop') return m.ops[0].arms.map(a => a.hand); if (m.kit === 'd13' && m.arms) return [m.arms.L.hd, m.arms.R.hd]; return [];
  },
  /* how the body sits against the eyes: right, up, ahead (negative) */
  off(G, m) {
    switch (G.kit) {
      case 'nr': return [0, 0.2, -0.22]; case 'as': return [0, -0.2, -0.42]; case 'mk': return [0, 0.03, -0.24]; case 'sop': return [0, 0.02, -0.15]; case 'pj': return [0, 0.01, -0.17]; case 'mih': return [0, 0.17, 0.06];
      default: return [0, 0, -0.06];
    }
  },

  /* Vitamin C's arms stretch to real places in the world, so you look out of the real one with its head gone */
  realHead(G, m, dt) {
    G.hold.visible = false; m.root.visible = true; if (G.real !== m) { G.real = m; G.was = [m.head, ...(m.horns ? [].concat(m.horns) : [])].filter(o => o && o.isObject3D); } for (const o of G.was) o.visible = false;
    m.root.updateMatrixWorld(true); const e = m.head.getWorldPosition(_plA), E = Pilot.eye(_plB); m.root.position.add(E.sub(e)); m.root.position.addScaledVector(Pilot.face(Pilot.S.yaw, _plA), -0.04); this.vcArms(G, m, dt); m.root.updateMatrixWorld(true);
  },
  /* its arms only hang there when it isn't using them: in here four of the hands float up ahead of you, where you can see them */
  vcArms(G, m, dt) {
    const N = m.arms.length, t = Pilot.t, S = Pilot.S, mv = clamp(Math.hypot(S.vel.x, S.vel.z) / 6, 0, 1), y = m.head.position.y;
    [[1, 1, 0.25, -0.24, 0.66], [2, 1, 0.43, -0.36, 0.5], [N - 1, -1, 0.25, -0.27, 0.62], [N - 2, -1, 0.44, -0.38, 0.52]].forEach(([i, s, x, dy, z], n) => {
      const A = m.arms[i]; if (!A) return; const on = !(m.wt && m.wt.some(o => o.i === i)) && A.k < 0.35; A.fk = damp(A.fk || 0, on ? 1 : 0, on ? 7 : 30, dt); if (A.fk < 0.02) return;
      const w = t * (1.5 + n * 0.2) + n * 1.9, e = _plA.set(s * x + Math.sin(w) * 0.022, y + dy + Math.cos(w * 0.8) * 0.024 - mv * 0.03, z - mv * 0.1 + Math.sin(w * 1.2) * 0.02); A.p3.lerp(e, A.fk);
      A.p1.lerp(_plB.set(s * (x + 0.16), 0.74, 0.16), A.fk); A.p2.lerp(_plB.set(e.x + s * 0.07, e.y - 0.15, e.z - 0.2), A.fk); VCM.lay(A);
    });
  },
  unreal(G) { for (const o of G.was || []) o.visible = true; G.real = null; },

  /* Bad Dream... the skin can't leave you, but an eye can. Lids that close now and then, and the nerve trailing behind */
  lid() {
    document.head.append(h('style', { id: 'pilotLid' }, '#pLid{position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .3s}#pLid.on{opacity:1}#pLid i{position:absolute;left:-12vw;right:-12vw;height:62vh;background:radial-gradient(ellipse at 50% 100%,#4a1526 0,#1d0710 58%,#0a0206 100%);transition:transform .16s ease-in-out}#pLid .a{top:0;border-radius:0 0 50% 50%/0 0 46% 46%;transform:translateY(-82%)}#pLid .b{bottom:0;border-radius:50% 50% 0 0/46% 46% 0 0;transform:translateY(86%) }#pLid.shut .a{transform:translateY(-14%)}#pLid.shut .b{transform:translateY(16%)}#pLid u{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 52%,rgba(60,8,24,.5) 88%,rgba(20,2,8,.9) 112%)}'));
    const el = h('div', { id: 'pLid' }, h('u'), h('i', { class: 'a' }), h('i', { class: 'b' })); document.body.append(el); return { el, next: 3, shut: 0 };
  },
  lidTick(G, dt) { const L = G.lid; G.hold.visible = false; L.next -= dt; if (L.shut > 0) { L.shut -= dt; if (L.shut <= 0) L.el.classList.remove('shut'); } else if (L.next <= 0) { L.next = rand(3.5, 7); L.shut = 0.17; L.el.classList.add('shut'); } },
  /* the eye itself, for everyone who looks at it */
  eyeball() {
    const g = new THREE.Group(), U = new THREE.SphereGeometry(1, 20, 14), M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.2 }, o || {}));
    const w = mesh(U, M('#f6efe6'), g); w.scale.setScalar(0.085); const i = mesh(U, M('#3aa27a', { emissive: '#14503a', emissiveIntensity: 0.4 }), g, 0, 0, 0.062); i.scale.set(0.042, 0.042, 0.027); const p = mesh(U, M('#08080a'), g, 0, 0, 0.077); p.scale.set(0.02, 0.02, 0.014);
    const T = []; for (let k = 0; k < 7; k++) { const q = mesh(U, M('#c03a4c', { roughness: 0.5 }), g, 0, 0, -0.08 - k * 0.045); q.scale.setScalar(0.022 - k * 0.0022); T.push(q); } g.userData.nerve = T; return g;
  },

  /* ---- someone else's piloted Stand (and the flight home): legs that walk, a body that leans into flying ---- */
  gait(m, dt, sp, fly, t) {
    m._plk = damp(m._plk || 0, clamp(sp / 5, 0, 1), 8, dt); const k = m._plk; m._plph = (m._plph || 0) + dt * (2 + sp * 2.1);
    if (m.kit === 'nr') { m.wk = fly ? 0 : clamp(sp / 2.2, 0, 1); m.ph = (m.ph || 0) + sp / 1.25 * Math.PI * dt; return; } if (m.kit === 'sop') { m.spd = sp; return; }
    if (!m.hum || m.kit === 'mih' || m.kit === 'gd') return; m.root.rotation.x = fly ? k * 0.55 : k * 0.08; if (!fly && k > 0.08) { try { m.hum.walk(m._plph, k); } catch (e) { } }
    else if (fly && k > 0.2) { const j = m.hum.j; j.hipL.rotation.x = 0.1 + Math.sin(t * 5) * 0.07; j.hipR.rotation.x = 0.1 - Math.sin(t * 5) * 0.07; j.kneeL.rotation.x = 0.35; j.kneeR.rotation.x = 0.2; }
  }
};

/* ======================= what each Stand can sense ======================= */
const PSense = {
  pool: [], tx: {}, it: [], lt: 0, n: 0, t: 0, scan: 0, L: [], pings: [], rings: [], ext: 0, zoom: 1, dark: 0,
  /* ---- little soft pictures that show through walls ---- */
  tex(k) {
    if (this.tx[k]) return this.tx[k]; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), T = TAU; g.translate(64, 64); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#fff';
    const glow = (r, a) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(0.5, `rgba(255,255,255,${a * 0.35})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, T); g.fill(); g.fillStyle = '#fff'; };
    if (k === 'ping') { glow(60, 0.5); g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 40, 0, T); g.stroke(); g.globalAlpha = 0.5; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 54, 0, T); g.stroke(); g.globalAlpha = 1; g.beginPath(); g.arc(0, 0, 11, 0, T); g.fill(); }
    else if (k === 'glow') glow(62, 0.95);
    else if (k === 'flame') { glow(60, 0.4); g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(8, -24, 30, -12, 26, 14); g.bezierCurveTo(24, 36, 8, 44, 0, 44); g.bezierCurveTo(-12, 44, -28, 34, -26, 10); g.bezierCurveTo(-25, -4, -14, -8, -12, -20); g.bezierCurveTo(-6, -12, -3, -24, 0, -46); g.fill(); }
    else if (k === 'heart') { glow(58, 0.35); g.beginPath(); g.moveTo(0, 34); g.bezierCurveTo(-44, 4, -34, -32, -14, -32); g.bezierCurveTo(-4, -32, 0, -22, 0, -18); g.bezierCurveTo(0, -22, 4, -32, 14, -32); g.bezierCurveTo(34, -32, 44, 4, 0, 34); g.fill(); }
    else if (k === 'bomb') { glow(60, 0.4); g.beginPath(); g.arc(0, 8, 25, 0, T); g.fill(); g.fillRect(-7, -28, 14, 14); g.lineWidth = 5; g.beginPath(); g.moveTo(0, -28); g.quadraticCurveTo(4, -44, 20, -42); g.stroke(); }
    else if (k === 'disc') { glow(58, 0.3); g.lineWidth = 20; g.beginPath(); g.arc(0, 0, 27, 0, T); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 7, 0, T); g.stroke(); }
    else if (k === 'wave') { for (const [r, a] of [[16, 1], [32, 0.6], [50, 0.3]]) { g.globalAlpha = a; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, r, r * 0.36, 0, 0, T); g.stroke(); } g.globalAlpha = 1; }
    else if (k === 'ghost') { glow(60, 0.3); g.beginPath(); g.arc(0, -36, 12, 0, T); g.fill(); g.beginPath(); g.moveTo(-18, -18); g.quadraticCurveTo(0, -26, 18, -18); g.lineTo(14, 12); g.lineTo(11, 48); g.lineTo(2, 48); g.lineTo(0, 20); g.lineTo(-2, 48); g.lineTo(-11, 48); g.lineTo(-14, 12); g.closePath(); g.fill(); }
    else if (k === 'hand') { glow(58, 0.28); g.beginPath(); g.ellipse(0, 18, 19, 22, 0, 0, T); g.fill(); g.lineWidth = 9; for (const [x, y] of [[-30, -4], [-16, -28], [-3, -34], [11, -29], [25, -14]]) { g.beginPath(); g.moveTo(x * 0.4, 8); g.lineTo(x, y); g.stroke(); } }
    else if (k === 'zip') { glow(56, 0.25); g.lineWidth = 4; g.beginPath(); g.moveTo(0, -42); g.lineTo(0, 42); g.stroke(); for (let i = -3; i <= 3; i++) { g.fillRect(i % 2 ? 2 : -14, i * 12 - 3, 12, 6); } }
    else if (k === 'lip') { glow(58, 0.25); g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(-18, -24, 0, -10); g.quadraticCurveTo(18, -24, 40, 0); g.quadraticCurveTo(0, 36, -40, 0); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 4; g.beginPath(); g.moveTo(-32, 0); g.quadraticCurveTo(0, 9, 32, 0); g.stroke(); g.globalCompositeOperation = 'source-over'; }
    else if (k === 'drop') { glow(58, 0.3); g.beginPath(); g.moveTo(0, -40); g.bezierCurveTo(10, -14, 26, 0, 26, 18); g.arc(0, 18, 26, 0, Math.PI); g.bezierCurveTo(-26, 0, -10, -14, 0, -40); g.fill(); }
    else if (k === 'loot') { glow(56, 0.35); g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * T / 4 + T / 8; g.moveTo(Math.cos(a - 0.45) * 40, Math.sin(a - 0.45) * 40); g.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); g.lineTo(Math.cos(a + 0.45) * 40, Math.sin(a + 0.45) * 40); } g.stroke(); }
    else if (k === 'ring') { g.lineWidth = 8; g.globalAlpha = 0.35; g.beginPath(); g.arc(0, 0, 44, 0, T); g.stroke(); g.globalAlpha = 1; }
    return (this.tx[k] = new THREE.CanvasTexture(c));
  },
  /* one mark this frame */
  mark(k, p, col, size, op, sx = 1) {
    if (this.n > 60 || op < 0.02) return; let s = this.pool[this.n]; if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = 31; s.userData.zg = true; this.pool[this.n] = s; } this.n++;
    if (s.parent !== R.scene) R.scene.add(s); const t = this.tex(k); if (s.material.map !== t) { s.material.map = t; s.material.needsUpdate = true; }
    s.visible = true; s.position.copy(p); const d = p.distanceTo(R.camera.position); s.scale.set(size * (1 + d * 0.022) * sx, size * (1 + d * 0.022), 1); s.material.color.set(col); s.material.opacity = Math.min(1, op);
  },
  /* words over someone's head */
  say: new Map(),
  words(x, s, col = '#fff') {
    let el = this.box; if (!el) { document.head.append(h('style', {}, '#psWords{position:fixed;inset:0;pointer-events:none;z-index:8}#psWords b{position:absolute;left:0;top:0;font:800 11.5px Nunito,Arial,sans-serif;padding:2px 8px;border-radius:9px;background:rgba(10,8,18,.72);color:#fff;white-space:nowrap;text-shadow:0 1px 2px #000;will-change:transform}')); el = this.box = h('div', { id: 'psWords' }); document.body.append(el); this.wp = []; }
    const p = G3.head(x).add(V3(0, 0.42, 0)), d = p.distanceTo(R.camera.position); p.project(R.camera); if (p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05 || this.wn > 13) return;
    let b = this.wp[this.wn]; if (!b) { b = h('b'); el.append(b); this.wp.push(b); } this.wn++; b.hidden = false; if (b._s !== s) { b._s = s; b.textContent = s; } if (b._c !== col) { b._c = col; b.style.color = col; } b.style.opacity = clamp(1.2 - d / 34, 0.35, 1).toFixed(2);
    b.style.transform = `translate(${((p.x + 1) / 2 * innerWidth).toFixed(0)}px,${((1 - p.y) / 2 * innerHeight).toFixed(0)}px) translate(-50%,-100%)`;
  },
  /* ---- a look darker at the edges: blinkers, or a place your own eyes can't reach ---- */
  shade(css) { let e = this.sh; if (!e) { if (!css) return; e = this.sh = h('div', { style: 'position:fixed;inset:0;pointer-events:none;z-index:4;transition:opacity .35s;opacity:0' }); document.body.append(e); } if (css && e._c !== css) { e._c = css; e.style.background = css; } },
  shadeK(k) { if (this.sh) this.sh.style.opacity = k.toFixed(2); },

  off() {
    for (const s of this.pool) { if (s.parent) s.parent.remove(s); s.visible = false; } this.n = 0; if (this.wp) for (const b of this.wp) b.hidden = true; this.pings.length = 0; this.L = []; this.shadeK(0); this.dark = 0; this.seen = new Map();
    if (R.camera.zoom !== 1) { R.camera.zoom = 1; R.camera.updateProjectionMatrix(); } this.zoom = 1; this.ext = 0; this.lt = this.wt = this.scan = 0; this.it = []; this.last = this.wave = null; this.blind = false;
    if (typeof ASR !== 'undefined' && Pilot.kit === 'as') ASR.marks([], null, false);
  },
  seen: new Map(),
  /* everyone near the Stand, a few times a second, with how fast they're really moving */
  people(dt, r) {
    this.scan -= dt; if (this.scan > 0) return this.L; this.scan = 0.1; const o = Pilot.S.pos, now = performance.now() / 1000, out = [];
    const all = G3.all(); if (typeof Heist !== 'undefined' && Heist.active) for (const c of Heist.civs || []) if (c && c.alive && c.pos) all.push(c);
    for (const x of all) {
      if (!x.pos || x.dead) continue; const d = x.pos.distanceTo(o); if (d > r) continue; let q = this.seen.get(x); if (!q) { q = { p: x.pos.clone(), v: V3(), at: now, ph: Math.random() * 6 }; this.seen.set(x, q); }
      const k = now - q.at; if (k > 0.02) { _plA.subVectors(x.pos, q.p).divideScalar(k); if (_plA.length() < 40) q.v.lerp(_plA, 0.5); else q.v.set(0, 0, 0); q.p.copy(x.pos); q.at = now; } out.push({ x, d, q, sp: Math.hypot(q.v.x, q.v.z) });
    }
    if (this.seen.size > 160) for (const [x, q] of this.seen) if (now - q.at > 3) this.seen.delete(x);
    out.sort((a, b) => a.d - b.d); return (this.L = out);
  },
  update(dt) {
    this.n = 0; this.wn = 0; this.t += dt; const f = this[Pilot.kit]; let s = ''; try { if (f) s = f.call(this, dt) || ''; } catch (e) { if (!this._e) { this._e = 1; console.warn('sense', e); } }
    for (let i = this.n; i < this.pool.length; i++) this.pool[i].visible = false; if (this.wp) for (let i = this.wn; i < this.wp.length; i++) this.wp[i].hidden = true; PilotUI.sub(s);
  },
  fade(d, r) { return clamp(1.25 - d / r, 0.15, 1); },

  /* ---------------- Aerosmith: every few seconds a wave goes out, and whoever is breathing answers ---------------- */
  as(dt) {
    const o = ASK.p || Pilot.S.pos, R0 = ASR.R; this.ext -= dt; this.wt = (this.wt || 0) - dt;
    if (this.wt <= 0) { this.wt = 3; this.wave = { p: o.clone(), r: 0, hit: new Set(), n: 0 }; this.sonar(o.clone(), R0); }
    const W = this.wave; if (W) {
      W.r += dt * 46; for (const B of ASK.L) { if (B.x.dead || B.q.b < 0.06 || W.hit.has(B.x)) continue; const p = G3.head(B.x); p.y -= 0.12; if (p.distanceTo(W.p) > W.r) continue; W.hit.add(B.x); W.n++; this.pings.push({ p, t: 0, b: B.q.b, me: G3.isP(B.x), x: B.x }); if (W.n < 7) { const k = clamp(1 - B.d / 50, 0.2, 1); Sfx.tone({ freq: 1180 + B.q.b * 500, type: 'sine', gain: 0.035 * k, dur: 0.09 }); } }
      if (W.r > R0 + 4) { this.last = W.n; this.wave = null; }
    }
    for (let i = this.pings.length - 1; i >= 0; i--) { const P = this.pings[i]; P.t += dt; if (P.t > 2.9) { this.pings.splice(i, 1); continue; } const k = 1 - P.t / 2.9, d = P.p.distanceTo(o), lk = ASK.lock() === P.x; this.mark('ping', P.p, lk ? '#ff6a48' : P.me ? '#ffd46b' : '#7dffb0', (0.7 + P.b * 0.6) * (1 + (1 - k) * 0.3), k * k * 1.1 * this.fade(d, 46)); }
    return this.last != null ? `Sonar: ${this.last} breathing nearby` : 'Sonar: listening';
  },
  /* the wave itself, spreading over the ground and up the walls */
  sonar(p, R0) {
    const k = Sfx.distGain ? 1 : 1; Sfx.tone({ freq: 880, to: 840, type: 'sine', gain: 0.07 * k, dur: 0.5 }); Sfx.tone({ freq: 1760, to: 1690, type: 'sine', gain: 0.02, dur: 0.35 });
    const mk = (op, rot) => { const m = new THREE.Mesh(this._rg || (this._rg = new THREE.RingGeometry(0.93, 1, 72)), new THREE.MeshBasicMaterial({ color: '#7dffb0', transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.set(rot ? 0 : -Math.PI / 2, 0, 0); return m; };
    const g = mk(0.5, false); g.position.copy(p); g.userData.zg = true; const T = R0 / 46, e = FX.add(g, T, q => { const u = q.t / T; g.scale.setScalar(0.5 + u * R0); g.material.opacity = 0.42 * (1 - u) * (1 - u); }); e.own = true;
    const s = new THREE.Mesh(this._sg || (this._sg = new THREE.SphereGeometry(1, 28, 18)), new THREE.MeshBasicMaterial({ color: '#4fe08c', transparent: true, opacity: 0.1, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(p); s.userData.zg = true; const e2 = FX.add(s, T, q => { const u = q.t / T; s.scale.setScalar(0.5 + u * R0); s.material.opacity = 0.11 * (1 - u); }); e2.own = true;
  },

  /* ---------------- Star Platinum: eyes that can count the hairs on a fly. Hold right click to look far ---------------- */
  eyes(dt, max) {
    const on = Input.mouse.r && !UI.menuOpen; this.zoom = damp(this.zoom, on ? max : 1, on ? 7 : 12, dt); if (!on && this.zoom < 1.01) this.zoom = 1; if (Math.abs(R.camera.zoom - this.zoom) > 1e-3) { R.camera.zoom = this.zoom; R.camera.updateProjectionMatrix(); }
    if (this.zoom > 1.4) { const L = this.people(dt, 140), k = clamp((this.zoom - 1.4) / 2, 0, 1); let n = 0; for (const B of L) { if (n > 12) break; if (!losClear(R.camera.position, G3.chest(B.x))) continue; n++; const p = G3.chest(B.x); this.mark('loot', p, B.x.alert ? '#ff8d6b' : '#bfa8ff', 1.5, 0.6 * k, 0.8); } return `Looking ${this.zoom.toFixed(1)}x closer`; }
    return 'Hold right click to see far away';
  },
  sp(dt) { return this.eyes(dt, 5.5); },
  sptw(dt) { return this.eyes(dt, 5.5); },

  /* ---------------- The World: it hears hearts beating ---------------- */
  tw(dt) { const L = this.people(dt, 16); let n = 0; for (const B of L) { n++; const r = 1.1 + Math.min(1.4, B.sp * 0.25) + (B.x.alert ? 0.5 : 0), b = Math.pow(Math.max(0, Math.sin(this.t * r * Math.PI + B.q.ph)), 6), p = G3.chest(B.x); p.y += 0.12; this.mark('heart', p, '#ff3b4e', 0.3 + b * 0.16, (0.35 + b * 0.5) * this.fade(B.d, 18)); } return n ? `${n} heart${n > 1 ? 's' : ''} beating close by` : 'No hearts beating near you'; },

  /* ---------------- Killer Queen: everything it has touched ---------------- */
  kq() {
    const now = KQ.clock; let n = 0; const on = (p, big) => { n++; this.mark('bomb', p, '#ff7ccb', big ? 0.55 : 0.42, 0.7 + 0.25 * Math.sin(this.t * 3 + n)); };
    for (const M of KQ.marks) if (M.until > now) on(KQ.where(M), 1); for (const it of KQ.items) if (it.alive && it.mark > now) on(KQ.where({ kind: 'l', ref: it })); for (const r of KQ.rocks) on(KQ.where({ kind: 'r', ref: r }));
    if (typeof Destruct !== 'undefined') for (const B of Destruct.bodies) if (B.kqMark > now) on(B.p.clone()); return n ? `${n} bomb${n > 1 ? 's' : ''} ready. You can feel every one` : 'You can feel every bomb you set, through walls';
  },

  /* ---------------- The Hand: blinkers. It only sees what's right in front ---------------- */
  hand() { this.shade('linear-gradient(90deg,#02030af5 0,#02030ae6 7%,transparent 23%,transparent 77%,#02030ae6 93%,#02030af5 100%)'); this.shadeK(1); return 'Its blinkers only let you see straight ahead'; },

  /* ---------------- Whitesnake: the discs inside everyone's head ---------------- */
  ws(dt) {
    const L = this.people(dt, 22); let n = 0; for (const B of L) { const p = G3.head(B.x); p.y += 0.02; const pl = G3.isP(B.x); n++; this.mark('disc', p, pl ? '#ffd46b' : '#cfd6ff', 0.34, 0.65 * this.fade(B.d, 24), 0.5 + 0.5 * Math.abs(Math.cos(this.t * 1.1 + B.q.ph))); if (pl) { const rp = B.x.rp, id = rp && rp._sk ? rp._sk.split('|')[0] : ''; this.words(B.x, STANDS[id] ? 'Disc: ' + STANDS[id].name : 'Memory disc', '#ffe2a0'); } else if (B.d < 9) this.words(B.x, 'Memory disc', '#dfe4ff'); }
    return n ? `${n} disc${n > 1 ? 's' : ''} within reach of you` : 'You can see the discs in people\'s heads';
  },

  /* ---------------- C-MOON: it feels everything that has weight ---------------- */
  cmoon(dt) { const L = this.people(dt, 24); let n = 0; for (const B of L) { if (B.sp < 0.4 && Math.abs(B.q.v.y) < 0.6) continue; n++; const p = B.x.pos.clone(); p.y += 0.06; const u = (this.t * 0.9 + B.q.ph) % 1; this.mark('wave', p, '#8dff7a', 0.9 + u * 1.2, (1 - u) * 0.85 * this.fade(B.d, 26)); } return n ? `You feel ${n} moving weight${n > 1 ? 's' : ''}` : 'Shifted gravity can\'t touch you'; },

  /* ---------------- Made in Heaven: where they'll be in a moment ---------------- */
  mih(dt) { const L = this.people(dt, 26); let n = 0; for (const B of L) { if (B.sp < 0.5) continue; n++; for (let i = 1; i <= 2; i++) { const p = G3.chest(B.x).addScaledVector(B.q.v, i * 0.5); this.mark('ghost', p, '#ffd9f2', 1.15, (i === 2 ? 0.55 : 0.25) * this.fade(B.d, 30), 0.8); } } return n ? 'You see where they will be a second from now' : 'You\'re faster than everything here'; },

  /* ---------------- The Grateful Dead: warm things age faster, and it can tell ---------------- */
  heat(dt, r, col, hot, tx) { const L = this.people(dt, r); let n = 0; for (const B of L) { n++; const w = clamp(0.35 + B.sp / 6, 0, 1), p = G3.chest(B.x); if (tx) { const f = 0.5 + 0.5 * Math.sin(this.t * 7 + B.q.ph); this.mark(tx, p, w > 0.6 ? hot : col, 0.5 + w * 0.4 + f * 0.06, (0.4 + w * 0.5) * this.fade(B.d, r + 4)); } else this.mark('glow', p, w > 0.6 ? hot : col, 1.5 + w * 0.6, (0.22 + w * 0.5) * this.fade(B.d, r + 4), 0.6); } return n; },
  gd(dt) { const n = this.heat(dt, 24, '#b98bff', '#ff9a5c'); return n ? `${n} warm bod${n > 1 ? 'ies' : 'y'}. The warmer they are, the faster they age` : 'Nobody warm nearby'; },

  /* ---------------- Magician's Red: six little flames that lean toward anyone alive ---------------- */
  mr(dt) { const n = this.heat(dt, 20, '#ffb45c', '#ff5a3c', 'flame'); return n ? `The life flame feels ${n} ${n > 1 ? 'people' : 'person'}` : 'The life flame is still. Nobody is near'; },

  /* ---------------- Hierophant Green: threads on the floor feel every step ---------------- */
  hg(dt) { const L = this.people(dt, 34); let n = 0; for (const B of L) { if (B.sp < 0.35) continue; n++; const p = B.x.pos.clone(); p.y += 0.05; const st = (this.t * (1.2 + B.sp * 0.35) + B.q.ph) % 1; this.mark('wave', p, '#58ff9c', 0.7 + st * 1.5, (1 - st) * this.fade(B.d, 36)); if (B.d > 6) { const c = G3.chest(B.x); this.mark('glow', c, '#2bff74', 0.9, 0.35 * this.fade(B.d, 36), 0.55); } } return n ? `Your threads feel ${n} ${n > 1 ? 'people' : 'person'} walking` : 'Your threads are still. Nobody is moving'; },

  /* ---------------- Silver Chariot: it has no eyes of its own. It only sees what you can see ---------------- */
  sc(dt) {
    this.lt = (this.lt || 0) - dt; if (this.lt <= 0) { this.lt = 0.12; const a = Pilot.bodyEye(V3()), b = Pilot.eye(V3()), d = b.clone().sub(a), L = d.length(); this.blind = L > 1.2 && G3.wall(a, d.divideScalar(L), L) < L - 0.25; }
    this.shade('radial-gradient(ellipse at center,rgba(4,5,12,.72) 0,rgba(2,3,8,.93) 48%,#010206 100%)'); this.dark = damp(this.dark, this.blind ? 1 : 0, 6, dt); this.shadeK(this.dark);
    return this.blind ? 'You can\'t see it from where you stand, so it can\'t see either' : 'It only sees what your own eyes can reach';
  },

  /* ---------------- Vitamin C: who has gone soft ---------------- */
  vc(dt) { const L = this.people(dt, 22); let n = 0; for (const B of L) { const v = VS.softOf(B.x); if (v < 1) continue; n++; this.mark('hand', G3.chest(B.x), '#9ff8f2', 0.5 + v * 0.004, (0.4 + v * 0.006) * this.fade(B.d, 24)); this.words(B.x, Math.round(v) + '% soft', '#b9fff8'); } return n ? `${n} ${n > 1 ? 'people are' : 'person is'} going soft` : 'You can feel anyone who has touched your prints'; },

  /* ---------------- Kiss: every sticker, and what's stuck to what ---------------- */
  ks() { let n = 0; for (const C of KS.mine()) { const p = this.spot(C); if (!p) continue; n++; this.mark('lip', p, '#ff5f9e', 0.34, 0.65 + 0.2 * Math.sin(this.t * 2.6 + n)); } return n ? `${n} sticker${n > 1 ? 's' : ''} still on` : 'You can feel every sticker you put on'; },
  spot(C) { const g = C.x && C.x.pos ? G3.chest(C.x) : C.p && C.p.isVector3 ? C.p.clone() : C.m && C.m.getWorldPosition ? C.m.getWorldPosition(V3()) : C.g && C.g.getWorldPosition ? C.g.getWorldPosition(V3()) : null; return g; },

  /* ---------------- Sticky Fingers: every zipper ---------------- */
  sf() { let n = 0; for (const G of ZG.list) { if (!G.on) continue; n++; this.mark('zip', G.p.clone().add(V3(0, 1, 0)), G.mine ? '#ffd36b' : '#8fc4ff', 0.6, 0.6); } return n ? `${n} zipper${n > 1 ? 's' : ''} open` : 'You can feel every zipper you open'; },

  /* ---------------- November Rain: anything wet ---------------- */
  nr(dt) { const L = this.people(dt, 22); let n = 0; for (const B of L) { const w = B.x.sx ? B.x.sx.wet || 0 : 0; if (w < 0.05) continue; n++; this.mark('drop', G3.chest(B.x), '#6fc8ff', 0.34 + w * 0.12, (0.5 + w * 0.15) * this.fade(B.d, 24)); } return n ? `${n} ${n > 1 ? 'people are' : 'person is'} soaked` : 'You can feel anyone your rain has touched'; },

  /* ---------------- Matte Kudasai: it hears what people want ---------------- */
  WANT: ['a cold soda', 'shaved ice', 'to sit down', 'a nap', 'new slippers', 'the bus to hurry up', 'a better boss', 'spam musubi', 'shade', 'to go home', 'a raise', 'fresh malasadas', 'someone to call', 'their keys', 'five more minutes', 'a day off', 'a bigger boat', 'quiet', 'sunscreen', 'a ukulele'],
  mk(dt) { const L = this.people(dt, 18); let n = 0; for (const B of L) { if (n > 8) break; if (!B.q.want) B.q.want = pick(this.WANT); n++; this.words(B.x, 'wants ' + B.q.want, '#d9ffb8'); } return n ? 'You can hear what people want' : 'Nobody here wants anything'; },

  /* ---------------- Smooth Operators: small things worth carrying off ---------------- */
  sop(dt) {
    this.lt = (this.lt || 0) - dt; if (this.lt <= 0) {
      this.lt = 0.35; const o = Pilot.S.pos; this.it = []; if (typeof Loose !== 'undefined') for (const it of Loose.near(o.x, o.z, 12)) this.it.push(Loose.centre(it, V3())); if (typeof Heist !== 'undefined' && Heist.active) for (const l of Heist.loot || []) if (l && !l.taken && l.pos && l.pos.distanceTo(o) < 30) this.it.push(l.pos.clone().add(V3(0, 0.3, 0)));
      this.it.sort((a, b) => a.distanceToSquared(o) - b.distanceToSquared(o)); this.it.length = Math.min(this.it.length, 26);
    }
    for (const p of this.it) this.mark('loot', p, '#ffd36b', 0.26, 0.6 * this.fade(p.distanceTo(Pilot.S.pos), 16)); return this.it.length ? `${this.it.length} thing${this.it.length > 1 ? 's' : ''} small enough to carry` : 'Nothing worth carrying near you';
  },

  /* ---------------- Pearl Jam: it can taste what's wrong with people ---------------- */
  pj(dt) { const L = this.people(dt, 18); let n = 0; for (const B of L) { if (n > 10) break; const x = B.x, hp = x.hp != null && x.maxHp ? clamp(x.hp / x.maxHp, 0, 1) : G3.isP(x) && x.rp ? clamp((x.rp.hp || 0) / 100, 0, 1) : 1; n++; const bad = hp < 0.99; if (!B.q.ache) B.q.ache = pick(['stiff shoulders', 'tired eyes', 'a sore knee', 'a cavity', 'a dry throat', 'not enough sleep', 'a bad back', 'an empty stomach', 'feeling great']); this.words(x, bad ? `${Math.round(hp * 100)}% healthy` : B.q.ache, hp < 0.5 ? '#ff9d8a' : bad ? '#ffe08a' : '#d6ffb0'); } return n ? 'You can taste what\'s wrong with them' : 'Nobody hungry nearby'; },

  /* ---------------- a loose eye ---------------- */
  bm(dt) { this.eyes(dt, 3); return this.zoom > 1.3 ? `Looking ${this.zoom.toFixed(1)}x closer` : 'A loose eye. Hold right click to look closer'; },
  /* ---------------- Death 13: everyone who's dreaming ---------------- */
  d13(dt) { const L = this.people(dt, 80); let n = 0; for (const B of L) { n++; this.mark('glow', G3.chest(B.x), '#ff9cf0', 1.3, 0.45 * this.fade(B.d, 80), 0.6); } return n ? `${n} dreamer${n > 1 ? 's' : ''} in here with you` : 'This dream is yours'; }
};

/* ======================= Aerosmith flies itself when you're in it ======================= */
if (typeof ASK !== 'undefined') {
  const pl0 = ASK.place, bt0 = ASK.battle, rw0 = ASK.rows, if0 = ASK.iframes, in_ = () => Pilot.on && Pilot.C && Pilot.C.plane;
  Object.assign(ASK, {
    boost: 0,
    battle() {
      if (!in_()) return bt0.apply(this, arguments); const cd = StandCtl.cd, m = this.mode;
      // in the cockpit the bomb just drops, and the third move is the throttle
      if (Input.pressed('Ability1')) { if ((cd.asb || 0) > 0 || (m && m !== 'hunt')) Sfx.deny(); else if (m === 'hunt') this.M.wantBomb = true; else this.letGo(); }
      if (Input.pressed('Ability2')) { if (m === 'hunt') this.endHunt(); else if (m || (cd.ash || 0) > 0) Sfx.deny(); else this.startHunt(); }
      if (Input.pressed('Ability3')) { if (this.boost > 0) this.boost = 0; else if (m || (cd.asf || 0) > 0) Sfx.deny(); else { this.boost = 6; cd.asf = 16; Pilot.fly = true; Sfx.whoosh(); StandCtl.noise(); } }
      if (Input.pressed('Ability4')) { if (m || (cd.asr || 0) > 0) Sfx.deny(); else this.startRush(); }
    },
    rows(cd, mode) { const r = rw0.apply(this, arguments); if (in_() && mode === 'battle') { r[1] = ['1', 'Drop the bomb', cd.asb, 11]; r[3] = ['3', this.boost > 0 ? `Full throttle · ${this.boost.toFixed(1)}s` : 'Full throttle', this.boost > 0 ? 0 : cd.asf, 16]; } return r; },
    place(dt) {
      if (!in_()) return pl0.apply(this, arguments);
      const S = StandCtl, m = S.model, P = Player, C = Pilot.C; if (!m) return; dt = Math.min(dt, 0.05); const ey = C.eye - 0.02; if (!this.d) this.d = S.fwd(); if (this.boost > 0) this.boost = Math.max(0, this.boost - dt);
      if (!this.p) this.p = V3(); const was = this.mode; this.firing = false;
      if (!was) this.p.set(P.pos.x, P.pos.y + ey, P.pos.z);
      if (was === 'hunt') this.tickHunt(dt); else if (was === 'bomb') { this.mode = null; this.M = null; } else if (was === 'rush') { if (this.M.ph === 'home') this.endRush(true); else this.tickRush(dt); }
      else if (Input.mouse.l && SK.ctl() && !P.holdFire) { const A = PSweep.aim(70); this.shoot(A.p, dt, 0.1, 5.2); }
      if (was) {
        // it's flying itself: you're along for the ride, looking down its nose
        const b = Pilot.B.pos, o = this.p.clone().sub(b), L = o.length(); if (L > C.r + 8) { this.p.copy(b).addScaledVector(o.divideScalar(L), C.r + 8); if (this.mode === 'hunt') this.endHunt('Too far. It turned back.'); }
        P.pos.set(this.p.x, this.p.y - ey, this.p.z); Pilot._v0.copy(Pilot.S.pos); const y = Math.atan2(-this.d.x, -this.d.z), pt = Math.asin(clamp(this.d.y, -1, 1)), M = this.M, c = M && M.ph && M.ph !== 'in' && M.at ? V3(M.at.x, M.at.y + 1.1, M.at.z).sub(this.p) : null, close = c && c.length() > 1.6;
        P.yaw = dampAngle(P.yaw, close ? Math.atan2(-c.x, -c.z) : y, 6, dt); P.pitch = damp(P.pitch, clamp(close ? Math.atan2(c.y, Math.hypot(c.x, c.z)) : pt, -1.3, 1.3), 6, dt); P.vel.set(0, 0, 0); Pilot.sp = Math.min(8, this.sp);
        Pilot.S.auto = { y: P.yaw, p: P.pitch };
      }
      const v = this.d; m.root.position.copy(this.p); m.root.scale.setScalar(1); m.root.rotation.set(0, Math.atan2(v.x, v.z), 0); m.root.visible = true; this.big = 1;
      const fast = clamp((this.sp - 4) / 12, 0, 1); ASM.pose(m, S.t, dt, { roll: clamp(this.roll, -1.2, 1.2), pitch: 0, fast, bomb: (S.cd.asb || 0) <= 0, gear: Pilot.fly ? undefined : 1 }); ASnd.set('me', this.p, fast, 0.8);
      // what it smells, from where it is
      this.rT -= dt; this.rAcc = (this.rAcc || 0) + dt; if (this.rT <= 0) { this.rT = 0.05; this.L = ASR.list(this.p, this.rAcc); this.rAcc = 0; this.fT = (this.fT || 0) - 1; if (this.fT <= 0) { this.fT = 8; this.F = ASR.fires(this.p); } const hud = $('#hud'), on = !(hud && hud.hidden); ASR.show(on); if (on) ASR.draw(this.L, this.F, this.p, P.yaw, this.lock(), 0.05); } for (const B of this.L) if (B.x.dead) B.q.b = 0; ASR.marks([], null, false);
    },
    iframes() { return Pilot.on ? false : if0.apply(this, arguments); }
  });
  PILOT.as.need = {}; PILOT.as.hello = 'Every few seconds a wave goes out. Anyone breathing shows up, even behind walls.';
}

/* the arms of my real self aren't there while I'm away, and nothing kicks or shakes a body that isn't holding anything */
{
  const oh = standOwnHands; standOwnHands = function (vm) { if (Pilot.on) { if (vm && vm.root) vm.root.visible = false; return; } return oh.apply(this, arguments); };
  // someone else's eye, floating about on its own
  const ru = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = ru.apply(this, arguments), X = this.X || {}, on = X.plt && this.stand && this.stand.kit === 'bm' && this._plP && !this.st;
    if (on) { if (!this._eye) this._eye = PilotFP.eyeball(); const e = this._eye; if (e.parent !== R.scene) R.scene.add(e); e.position.copy(this._plP); e.position.y += 0.16; e.rotation.set(-(X.plt[4] || 0), this._plY + Math.PI, 0, 'YXZ'); const T = e.userData.nerve; T.forEach((q, i) => { q.position.x = Math.sin(this.t * 4 - i * 0.6) * 0.006 * i; q.position.y = Math.cos(this.t * 3.3 - i * 0.5) * 0.005 * i; }); this.stand.root.visible = false; }
    else if (this._eye && this._eye.parent) this._eye.parent.remove(this._eye);
    return r;
  };
  const rd = RemotePlayer.prototype.dispose; RemotePlayer.prototype.dispose = function () { if (this._eye && this._eye.parent) this._eye.parent.remove(this._eye); return rd.apply(this, arguments); };
}
