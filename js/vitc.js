'use strict';
/* =====================================================================
   vitc.js: VITAMIN C (Legendary).
   A green jester-helmet head with a red face and spiral eyes, gold nuts
   on pink rings, and below the collar no body at all: a trailing mass
   of long pale arms, like a jellyfish.

   Its hands leave faint, squishy fingerprints on everything they touch.
   Touch a print (walk over it, lean on it, get slapped) and your body
   starts to go soft: you sag, slow down, hit weaker and take more damage.
   At 100 you melt into a puddle and can't move. Prints only work close
   to whoever made them; get far away and you firm back up.

     M1 Many Hands. A slap barrage that leaves prints on them.
     1  Handprint Room. Arms burst out and slap every surface around you.
     2  Long Reach. One arm shoots out: drag a person back to you, or pull
        yourself to a wall.
     3  Fold. On someone soft, the hands sink in and fold them like dough.
        On a puddle, they stretch it like taffy and slap it into a wall.
     4  Hands Everywhere. It dives into the ground, and for 6 seconds arms
        burst out of the floor, grabbing legs and printing everything.
        At the end anyone soft enough melts.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.vc = {
  name: 'Vitamin C', rarity: 'legendary', pal: ['#5cb83a', '#9a1c24', '#e8c440'], feat: 'vc9', kit: 'vc', cry: 'VITAMIN C!', ability: 'Softening', front: [],
  desc: "Its hands leave fingerprints, and anyone who touches one goes soft: slower, weaker, easier to hurt, and at 100 they melt into a puddle. Click to slap with many hands. 1 Handprint Room: print every surface around you. 2 Long Reach: drag someone to you, or pull yourself to a wall. 3 Fold: fold a softened person like dough, or slap a puddle into a wall. 4 Hands Everywhere: arms burst out of the ground for 6 seconds. You're immune to your own prints, and they stop working on anyone far from you."
};
if (!ARROW_POOL.includes('vc')) ARROW_POOL.push('vc');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.vc = '#5cb83a';
if (typeof BORROW !== 'undefined' && !BORROW.vc) BORROW.vc = BORROW.sp;
const VC_ARMS = 12, VC_SEG = 9, VC_RANGE = 30, VC_PRINT_LIFE = 30;
const _vcA = new THREE.Vector3(), _vcB = new THREE.Vector3(), _vcC = new THREE.Vector3(), _vcQ = new THREE.Quaternion(), _vcUp = new THREE.Vector3(0, 1, 0), _vcDn = new THREE.Vector3(0, -1, 0);
function vcBez(out, p0, p1, p2, p3, u) { const v = 1 - u; return out.set(0, 0, 0).addScaledVector(p0, v * v * v).addScaledVector(p1, 3 * v * v * u).addScaledVector(p2, 3 * v * u * u).addScaledVector(p3, u * u * u); }

/* ---------------- the look ---------------- */
const VCM = {
  _face: null, _print: null, _segGeo: null,
  faceTex() {
    if (this._face) return this._face;
    return (this._face = Tex.make(256, 256, (g, w, h) => {
      g.fillStyle = '#8e1b24'; g.fillRect(0, 0, w, h);
      const gr = g.createRadialGradient(128, 120, 20, 128, 128, 150); gr.addColorStop(0, 'rgba(255,90,90,0.18)'); gr.addColorStop(1, 'rgba(20,0,0,0.45)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      // drips running down from the eyes and the brow
      g.fillStyle = '#5c0d14';
      for (const [x, y, l] of [[70, 128, 70], [92, 140, 46], [164, 128, 66], [186, 140, 52], [128, 30, 40], [110, 172, 40], [146, 176, 36]]) { g.fillRect(x - 4, y, 8, l); g.beginPath(); g.arc(x, y + l, 6, 0, TAU); g.fill(); }
      // two orange spiral eyes
      for (const cx of [80, 176]) {
        g.fillStyle = '#ffd34a'; g.beginPath(); g.ellipse(cx, 104, 30, 26, 0, 0, TAU); g.fill();
        g.strokeStyle = '#e0641a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
        for (let a = 0; a < TAU * 2.6; a += 0.15) { const r = 2 + a * 3.6; const x = cx + Math.cos(a) * r, y = 104 + Math.sin(a) * r * 0.86; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
        g.stroke();
        g.strokeStyle = '#3a0508'; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, 104, 30, 26, 0, 0, TAU); g.stroke();
      }
      // a small pursed mouth
      g.fillStyle = '#2a0306'; g.beginPath(); g.ellipse(128, 196, 16, 7, 0, 0, TAU); g.fill();
    }));
  },
  // a handprint: palm, four fingers and a thumb, with ridge lines cut through it
  printTex() {
    if (this._print) return this._print;
    return (this._print = Tex.make(128, 128, (g) => {
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(64, 84, 26, 30, 0, 0, TAU); g.fill();
      for (const [x, y, l, a] of [[42, 46, 30, -0.18], [56, 38, 36, -0.06], [72, 38, 36, 0.06], [86, 46, 30, 0.18]]) { g.save(); g.translate(x, y + l / 2); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 7.5, l / 2 + 4, 0, 0, TAU); g.fill(); g.restore(); }
      g.save(); g.translate(96, 88); g.rotate(0.9); g.beginPath(); g.ellipse(0, 0, 8, 18, 0, 0, TAU); g.fill(); g.restore();
      g.globalCompositeOperation = 'destination-out'; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 1.6;
      for (let r = 4; r < 34; r += 4.5) { g.beginPath(); g.ellipse(64, 86, r, r * 1.1, 0, Math.PI * 1.1, Math.PI * 2.9); g.stroke(); }
      for (const [x, y] of [[42, 40], [56, 32], [72, 32], [86, 40]]) for (let r = 2; r < 9; r += 3) { g.beginPath(); g.ellipse(x, y, r, r * 1.3, 0, 0, TAU); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
    }));
  },
  segGeo() { return this._segGeo || (this._segGeo = new THREE.CylinderGeometry(1, 1, 1, 7, 1, true)); },
  // a hexagonal gold nut with a C cut into its face
  nut(par, X, r, x, y, z) {
    const g = grp(par, x, y, z);
    const n = mesh(new THREE.CylinderGeometry(r, r, r * 0.45, 6), X.gold, g); n.rotation.x = Math.PI / 2;
    const c = mesh(new THREE.TorusGeometry(r * 0.48, r * 0.13, 6, 16, Math.PI * 1.55), X.dark, g, 0, 0, r * 0.24); c.rotation.z = Math.PI * 0.22;
    return g;
  },
  // one long arm: a chain of stretchy segments with a hand on the end
  arm(par, X, k) {
    const segs = [];
    for (let i = 0; i < VC_SEG; i++) { const s = new THREE.Mesh(this.segGeo(), X.arm); s.userData.r = 0.046 - i * 0.0017; par.add(s); segs.push(s); }
    const hand = new THREE.Group(); par.add(hand);
    if (typeof handGeo === 'function') { const hm = new THREE.Mesh(handGeo(1.25, 1), X.arm); hm.rotation.y = Math.PI / 2; hand.add(hm); }
    else mesh(new THREE.SphereGeometry(0.05, 8, 6), X.arm, hand);
    return { segs, hand, p0: V3(), p1: V3(), p2: V3(), p3: V3(), end: V3(), k: 0, ph: rand(0, TAU), len: 0.78 + ((k * 7) % 5) * 0.11 };
  },
  // put an arm's segments along its curve
  lay(A) {
    let prev = vcBez(_vcA, A.p0, A.p1, A.p2, A.p3, 0).clone();
    for (let i = 0; i < VC_SEG; i++) {
      const nx = vcBez(_vcB, A.p0, A.p1, A.p2, A.p3, (i + 1) / VC_SEG), s = A.segs[i];
      _vcC.copy(nx).sub(prev); const L = Math.max(0.001, _vcC.length());
      s.position.copy(prev).add(nx).multiplyScalar(0.5);
      s.quaternion.setFromUnitVectors(_vcUp, _vcC.multiplyScalar(1 / L));
      const thin = 1 / Math.sqrt(Math.max(1, L / 0.14));   // stretched arms get thinner
      s.scale.set(s.userData.r * thin, L * 1.04, s.userData.r * thin);
      prev.copy(nx);
    }
    A.hand.position.copy(prev);
    _vcC.copy(A.p3).sub(A.p2); if (_vcC.lengthSq() < 1e-6) _vcC.set(0, -1, 0);
    A.hand.quaternion.setFromUnitVectors(_vcDn, _vcC.normalize());
  },
  model(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.05 }, o || {}));
    const X = {
      green: std(pal[0], { roughness: 0.42 }), dgreen: std('#2f6b2a', { roughness: 0.55 }), gold: std(pal[2], { metalness: 0.75, roughness: 0.28, emissive: pal[2], emissiveIntensity: 0.1 }),
      dark: std('#3a0a10', { roughness: 0.6 }), cyan: std('#68d6d8', { roughness: 0.4 }), pink: std('#f08cc0', { roughness: 0.45 }),
      arm: std('#d9f3f1', { roughness: 0.35, emissive: '#bff0ee', emissiveIntensity: 0.08 }),
      face: new THREE.MeshStandardMaterial({ map: this.faceTex(), roughness: 0.45 })
    };
    const root = new THREE.Group(), body = grp(root, 0, 0, 0), H = grp(body, 0, 1.28, 0);
    const E = (par, mat, x, y, z, sx, sy, sz) => { const m = mesh(new THREE.SphereGeometry(1, 22, 16), mat, par, x, y, z); m.scale.set(sx, sy, sz); return m; };
    // the helmet: long, green, rising to a point at the back
    E(H, X.green, 0, 0, 0, 0.17, 0.215, 0.19);
    const cr = E(H, X.green, 0, 0.17, -0.05, 0.085, 0.15, 0.11); cr.rotation.x = -0.4;
    // the red face plate
    const fp = mesh(new THREE.SphereGeometry(1, 24, 16, Math.PI / 2 - 0.95, 1.9, 0.72, 1.45), X.face, H, 0, -0.005, 0.004); fp.scale.set(0.173, 0.218, 0.193);
    // the gold hex on the brow
    const brow = this.nut(H, X, 0.045, 0, 0.13, 0.15); brow.rotation.x = -0.55;
    // two drooping jester horns, curling at the ends, with gold rings and hanging nuts
    const horns = [];
    for (const s of [1, -1]) {
      const g = grp(H, s * 0.11, 0.11, -0.03);
      const cv = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(s * 0.14, 0.12, -0.02), V3(s * 0.3, 0.08, -0.04), V3(s * 0.4, -0.08, 0), V3(s * 0.38, -0.22, 0.05), V3(s * 0.3, -0.27, 0.07)]);
      mesh(new THREE.TubeGeometry(cv, 30, 0.036, 9, false), X.green, g);
      const tip = cv.getPoint(1), ring = mesh(new THREE.TorusGeometry(0.035, 0.011, 6, 16), X.gold, g, tip.x, tip.y - 0.01, tip.z); ring.rotation.y = Math.PI / 2;
      const hang = grp(g, tip.x, tip.y - 0.04, tip.z);
      const pr = mesh(new THREE.TorusGeometry(0.03, 0.007, 6, 14), X.pink, hang, 0, -0.025, 0); pr.rotation.y = Math.PI / 2;
      this.nut(hang, X, 0.038, 0, -0.075, 0);
      horns.push({ g, hang, s });
    }
    // neck, collar and the gold C marks on it
    mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.18, 12), X.cyan, body, 0, 1.06, 0);
    const col = mesh(new THREE.CylinderGeometry(0.2, 0.11, 0.13, 16, 1, true), X.dgreen, body, 0, 0.96, 0); col.material = X.dgreen;
    mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), X.dgreen, body, 0, 0.9, 0);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5, c = mesh(new THREE.TorusGeometry(0.026, 0.007, 6, 14, Math.PI * 1.55), X.gold, body, Math.sin(a) * 0.17, 0.985, Math.cos(a) * 0.17); c.rotation.y = a; c.rotation.x = -0.5; }
    // a big gold nut on the chest, and nuts on pink rings around the collar
    const chest = this.nut(body, X, 0.06, 0, 0.84, 0.1); chest.rotation.x = 0.25;
    const danglers = [];
    for (const a of [-1.3, -0.65, 0.65, 1.3, Math.PI]) {
      const g = grp(body, Math.sin(a) * 0.19, 0.9, Math.cos(a) * 0.19);
      const pr = mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 14), X.pink, g, 0, -0.025, 0); pr.rotation.y = a + Math.PI / 2;
      this.nut(g, X, 0.032, 0, -0.07, 0).rotation.y = a;
      danglers.push(g);
    }
    // the green mantle over the arms: pointed plates with a big gold nut on each
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, g = grp(body, Math.sin(a) * 0.125, 0.885, Math.cos(a) * 0.125); g.rotation.set(0, a, 0); const p = grp(g, 0, 0, 0); p.rotation.x = -0.62; Buff.plate(p, X.dgreen, [[-0.058, 0.02], [0.058, 0.02], [0.074, -0.07], [0.045, -0.15], [0, -0.185], [-0.045, -0.15], [-0.074, -0.07]], 0.014, 0, 0, 0, 0.3); this.nut(p, X, 0.041, 0, -0.095, 0.016); }
    // the core the arms grow from
    E(body, X.arm, 0, 0.82, 0, 0.12, 0.09, 0.12);
    const arms = [];
    for (let i = 0; i < VC_ARMS; i++) { const A = this.arm(body, X, i); A.a = (i / VC_ARMS) * TAU; arms.push(A); }
    root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    return { root, body, head: H, horns, danglers, arms, X, M, wt: null, kit: 'vc', kind: 'vc', preview: { s: 0.8, y: 0.25 }, idle(t, dt) { VCM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 drifting · 1 slap barrage · 2 arms bursting out · 3 one arm shooting out · 4 kneading (Fold)
     5 diving into the ground · 6 underground */
  pose(m, act, t, dt) {
    if (!m.arms) return;
    const B = m.body;
    // the head floats and tilts; the whole thing sinks for the dive
    const bob = Math.sin(t * 1.6) * 0.04;
    const ty = act === 5 ? -1.6 : act === 6 ? -2.4 : 0, tp = act === 5 ? 1.2 : act === 1 || act === 4 ? 0.25 : 0;
    B.position.y = damp(B.position.y, ty + bob, act === 5 ? 5 : 8, dt); B.rotation.x = damp(B.rotation.x, tp, 6, dt);
    m.head.rotation.z = Math.sin(t * 0.9) * 0.08; m.head.rotation.x = act === 1 ? 0.15 : Math.sin(t * 1.3) * 0.05;
    for (const h of m.horns) h.g.rotation.z = Math.sin(t * 2.2 + h.s) * 0.06 * h.s;
    for (let i = 0; i < m.danglers.length; i++) m.danglers[i].rotation.x = Math.sin(t * 2.6 + i * 1.7) * 0.25;
    // arms: world targets from the kit (mine), or a generic shape for the move (everyone else's screen)
    const wt = m.wt; let inv = null;
    if (wt && wt.length) { m.root.updateMatrixWorld(true); inv = new THREE.Matrix4().copy(B.matrixWorld).invert(); }
    for (let i = 0; i < m.arms.length; i++) {
      const A = m.arms[i], a = A.a, ox = Math.sin(a), oz = Math.cos(a), w = t * 1.7 + A.ph;
      A.p0.set(ox * 0.08, 0.8, oz * 0.08);
      let tgt = null;
      const W = wt && wt.find(o => o.i === i);
      if (W) tgt = _vcA.copy(W.p).applyMatrix4(inv);
      else if (act === 1 && i % 4 < 3) { const k = (i % 4) - 1, ph = (t * 14 + i) % 1; tgt = _vcA.set(k * 0.35, 0.95 + Math.sin(i) * 0.2, 1.4 + Math.sin(ph * Math.PI) * 1.6); }
      else if (act === 2) { const r = 3.2 + (i % 3) * 1.1; tgt = _vcA.set(ox * r, -0.4 + (i % 4) * 0.9, oz * r); }
      else if (act === 3 && i === 0) tgt = _vcA.set(0, 1.0, 9);
      else if (act === 4 && i < 8) tgt = _vcA.set((i % 4 - 1.5) * 0.18 + Math.sin(t * 9 + i) * 0.06, 0.6 + (i >> 2) * 0.45 + Math.sin(t * 7 + i) * 0.08, 1.35);
      else if (act === 6) tgt = _vcA.set(ox * 0.3, -1.6, oz * 0.3);
      A.k = damp(A.k, tgt ? 1 : 0, tgt ? 18 : 7, dt);
      // hanging like a jellyfish's tentacles
      const L = A.len, sw = Math.sin(w) * 0.12, sw2 = Math.cos(w * 0.8) * 0.12;
      const hx = ox * (0.3 + L * 0.2) + sw * 1.4, hy = 0.8 - L * 0.9, hz = oz * (0.3 + L * 0.2) + sw2 * 1.4 - 0.12;
      if (tgt) A.end.copy(tgt); else A.end.set(hx, hy, hz);
      A.p3.set(lerp(hx, A.end.x, A.k), lerp(hy, A.end.y, A.k), lerp(hz, A.end.z, A.k));
      const d = _vcB.copy(A.p3).sub(A.p0), D = d.length();
      A.p1.copy(A.p0).add(_vcC.set(ox * 0.75, -0.55, oz * 0.75).multiplyScalar(0.26 + D * 0.12));
      A.p2.copy(A.p3).addScaledVector(d, -0.3).add(_vcC.set(Math.sin(w * 1.3) * 0.1, 0.05 + Math.cos(w) * 0.08, Math.cos(w * 1.1) * 0.1).multiplyScalar(1 + A.k * 2));
      VCM.lay(A);
    }
  }
};

/* ---------------- fingerprints ---------------- */
const VP = {
  list: [], _id: 0, mats: null, geo: null, acc: 0,
  mat(mine) {
    if (!this.mats) {
      const mk = (c, o) => new THREE.MeshBasicMaterial({ map: VCM.printTex(), color: c, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide });
      this.mats = { mine: mk('#8ff8f4', 0.7), other: mk('#e2f3ef', 0.3) };
      this.geo = new THREE.PlaneGeometry(0.34, 0.34);
    }
    return mine ? this.mats.mine : this.mats.other;
  },
  // one print at p, facing out along n
  add(p, n, by, quiet) {
    const m = new THREE.Mesh(this.geo || (this.mat(true), this.geo), this.mat(by === 'me'));
    m.position.copy(p).addScaledVector(n, 0.015); m.lookAt(_vcA.copy(m.position).add(n)); m.rotateZ(rand(0, TAU));
    m.renderOrder = 3; R.scene.add(m);
    const P = { id: ++this._id, p: p.clone(), n: n.clone(), t: 0, by, mesh: m, used: new Set() };
    this.list.push(P);
    while (this.list.length > 140) this.drop(this.list[0]);
    if (!quiet) FX.particles(p.clone().addScaledVector(n, 0.05), 2, FX.geo.spark, FX.mat('#c9fbf8', true), 1.2, 0.25, 0);
    return P;
  },
  drop(P) { const i = this.list.indexOf(P); if (i >= 0) this.list.splice(i, 1); R.scene.remove(P.mesh); },
  // print the ground under a point
  ground(p, by) { const f = floorUnder(_vcA.copy(p).add(V3(0, 1.2, 0))); const q = p.clone(); if (Number.isFinite(f)) q.y = f; return this.add(q, V3(0, 1, 0), by); },
  // my prints go out to everyone
  queue: [], _sendT: 0,
  share(P) { this.queue.push(P); },
  flush(dt) {
    if ((this._sendT -= dt) > 0 || !this.queue.length) return;
    this._sendT = 0.2;
    if (typeof Coop === 'undefined' || !Coop.live()) { this.queue.length = 0; return; }
    const q = this.queue.splice(0, 40).map(P => [P.p.x, P.p.y, P.p.z, P.n.x, P.n.y, P.n.z].map(v => +v.toFixed(2)));
    Coop.emit('fx', { k: 'vcp', p: q });
  },
  // anyone close enough to a print gets it on them, once per print
  touching(x, P, isMe) {
    const top = isMe ? Player.pos.y + 1.7 : x.pos.y + 1.75, bot = isMe ? Player.pos.y - 0.1 : x.pos.y - 0.1;
    const px = isMe ? Player.pos : x.pos;
    const y = clamp(P.p.y, bot, top), dx = P.p.x - px.x, dz = P.p.z - px.z, dy = P.p.y - y;
    return dx * dx + dz * dz + dy * dy < (P.n.y > 0.7 ? 0.36 : 0.5);
  },
  tick(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const P = this.list[i]; P.t += dt;
      if (P.t > VC_PRINT_LIFE) { this.drop(P); continue; }
      if (P.t > VC_PRINT_LIFE - 3) P.mesh.scale.setScalar(Math.max(0.05, (VC_PRINT_LIFE - P.t) / 3));   // fades by shrinking, no blinking
    }
    this.flush(dt);
    this.acc += dt; if (this.acc < 0.1 || !this.list.length) return; this.acc = 0;
    // me: someone else's prints
    if (!Player.downed && Player.enabled) for (const P of this.list) { if (P.by === 'me' || P.used.has('me')) continue; if (this.touching(null, P, true)) { P.used.add('me'); VS.addMe(18, P.by); } }
    // the people my game runs
    for (const e of Enemies.list) {
      if (e.dead || e.remote || !e.pos) continue;
      for (const P of this.list) { if (P.used.has(e)) continue; if (Math.abs(P.p.x - e.pos.x) > 1 || Math.abs(P.p.z - e.pos.z) > 1) continue; if (this.touching(e, P, false)) { P.used.add(e); VS.addNpc(e, 18, P.by); } }
    }
  },
  clear() { for (const P of [...this.list]) this.drop(P); this.queue.length = 0; }
};

/* where a puddle got slapped into a wall: the soft outline of a body pressed into it, with the hands' prints around it */
const VMark = {
  list: [], _tex: null,
  tex() {
    if (this._tex) return this._tex;
    return (this._tex = Tex.make(128, 224, (g) => {
      g.fillStyle = '#ffffff'; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.ellipse(64, 30, 19, 22, 0, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(64, 92, 30, 44, 0, 0, TAU); g.fill();
      g.strokeStyle = '#ffffff';
      for (const [a, b, c, d, w] of [[40, 66, 12, 18, 15], [88, 66, 116, 18, 15], [52, 128, 40, 212, 18], [76, 128, 88, 212, 18]]) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + (a < 64 ? -6 : 6), (b + d) / 2, c, d); g.stroke(); }
      // a wet rim
      g.globalCompositeOperation = 'source-atop'; const gr = g.createRadialGradient(64, 100, 10, 64, 100, 120); gr.addColorStop(0, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 224);
    }));
  },
  add(p, n) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.85), new THREE.MeshBasicMaterial({ map: this.tex(), color: '#e8a4b6', transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide }));
    m.position.copy(p).addScaledVector(n, 0.02); m.lookAt(_vcA.copy(m.position).add(n)); m.renderOrder = 3; R.scene.add(m);
    const r = V3(-n.z, 0, n.x);
    for (const [dx, dy] of [[-0.6, 0.5], [0.6, 0.55], [-0.45, -0.3], [0.5, -0.25]]) VP.add(p.clone().addScaledVector(r, dx).add(V3(0, dy, 0)), n, 'me', true);
    this.list.push({ m, t: 0 }); while (this.list.length > 8) this.drop(this.list[0]);
  },
  drop(M) { const i = this.list.indexOf(M); if (i >= 0) this.list.splice(i, 1); R.scene.remove(M.m); M.m.geometry.dispose(); M.m.material.dispose(); },
  tick(dt) { for (const M of [...this.list]) { M.t += dt; if (M.t > 30) this.drop(M); else if (M.t > 27) M.m.material.opacity = 0.62 * (30 - M.t) / 3; } },
  clear() { for (const M of [...this.list]) this.drop(M); }
};

/* ---------------- softness ---------------- */
const VS = {
  me: { v: 0, by: null, last: 0, puddleT: 0, told: false },
  _atk: 0, acc: 0, any: false,
  of(e) { if (!e._soft) { e._soft = { v: 0, by: null, last: 0, puddleT: 0, ph: rand(0, TAU) }; if (!e.sx) { try { ES.get(e); } catch (er) { } } } return e._soft; },
  softOf(x) { if (G3.isP(x)) { const X = (x.rp && x.rp.X) || {}; return clamp(+X.vs || 0, 0, 100); } return x._soft ? x._soft.v : 0; },
  casterPos(by) { if (by === 'me') return Player.pos; const rp = typeof Coop !== 'undefined' && Coop.remotes && Coop.remotes.get(by); return rp ? rp.pos : null; },
  addMe(n, by) {
    const M = this.me; if (Player.downed || !(n > 0)) return;
    if (M.puddleT > 0) return;
    M.v = Math.min(100, M.v + n); M.by = by; M.last = performance.now();
    if (!M.told) { M.told = true; UI.toast("A Vitamin C print: your body is going soft. Don't touch the handprints, and get away from whoever left them.", 'red', 4200); }
    if (M.v >= 100) { M.puddleT = 3; UI.toast('You melted into a puddle.', 'red', 2000); Sfx.noise({ type: 'lowpass', freq: 500, sweep: -300, q: 2, gain: 0.25, dur: 0.6 }); }
  },
  addNpc(e, n, by) {
    if (e.dead || !(n > 0)) return;
    const S = this.of(e); if (S.puddleT > 0) return;
    S.v = Math.min(100, S.v + n); S.by = by; S.last = performance.now();
    if (S.v >= 100 && !e.remote) { S.puddleT = 10; FX.text(G3.chest(e).add(V3(0, 0.6, 0)), 'MELTED', '#9ff8f2', 0.4, 1.2); Sfx.noise({ type: 'lowpass', freq: 420, sweep: -250, q: 2, gain: 0.2, dur: 0.5 }); }
    this.any = true;
  },
  tick(dt) {
    const M = this.me, now = performance.now();
    if (M.puddleT > 0) { M.puddleT -= dt; if (M.puddleT <= 0) { M.v = 70; M.last = now; } }
    else if (M.v > 0) {
      const cp = this.casterPos(M.by), far = !cp || cp.distanceTo(Player.pos) > VC_RANGE;
      if (far || now - M.last > 2500) M.v = Math.max(0, M.v - (far ? 15 : 3) * dt);
    }
    this.acc += dt; if (this.acc < 0.1) return; const s = this.acc; this.acc = 0;
    if (!this.any) return;
    let any = false;
    for (const e of Enemies.list) {
      const S = e._soft; if (!S) continue;
      if (e.dead) { continue; }
      any = true;
      if (S.puddleT > 0) { S.puddleT -= s; if (!e.remote) e.stun = Math.max(e.stun || 0, 0.3); if (S.puddleT <= 0) { S.v = 65; S.last = now; } continue; }
      const cp = this.casterPos(S.by), far = !cp || cp.distanceTo(e.pos) > VC_RANGE;
      if (far || now - S.last > 2500) S.v -= (far ? 15 : 3) * s;
      if (S.v <= 0) this.forget(e);
    }
    this.any = any;
  },
  forget(e) { delete e._soft; if (e.hum) VSVis.off(e.hum); },
  clear() { this.me.v = 0; this.me.puddleT = 0; for (const e of Enemies.list) if (e._soft) this.forget(e); this.any = false; }
};

/* what soft looks like: sagging, spreading, limp arms, a glossy wet look, and at 100 a puddle */
const VSVis = {
  _pud: null,
  pudGeo() { return this._pud || (this._pud = new THREE.CircleGeometry(0.5, 24)); },
  apply(hum, k, t, ph, puddle, fold) {
    if (!hum || !hum.j || !hum.root) return;
    if (!hum._vs0) hum._vs0 = { s: hum.root.scale.clone(), r: hum.skinMat ? hum.skinMat.roughness : null };
    const S0 = hum._vs0, J = hum.j, h = smooth(clamp(k, 0, 1)), wob = Math.sin(t * 6.5 + ph) * 0.05 * h;
    let sy = 1 - 0.3 * h - wob, sxz = 1 + 0.18 * h + wob * 0.8;
    if (puddle) { sy = 0.14 + Math.sin(t * 3 + ph) * 0.02; sxz = 1.7; }
    if (fold > 0) { const f = Math.sin(fold * 9); sy *= 0.75 + f * 0.25; sxz *= 1.15 - f * 0.15; }
    hum.root.scale.set(S0.s.x * sxz, S0.s.y * sy, S0.s.z * sxz); hum._vsOn = true;
    // limp: the arms hang, the head lolls, the body slumps
    const L = h * 0.75;
    J.shL.rotation.x = lerp(J.shL.rotation.x, 0.15, L); J.shL.rotation.z = lerp(J.shL.rotation.z, 0.05, L); J.shR.rotation.x = lerp(J.shR.rotation.x, 0.15, L); J.shR.rotation.z = lerp(J.shR.rotation.z, -0.05, L);
    J.elL.rotation.x = lerp(J.elL.rotation.x, -0.1, L); J.elR.rotation.x = lerp(J.elR.rotation.x, -0.1, L);
    J.spine.rotation.x += h * 0.22; J.spine.rotation.z += Math.sin(t * 2.3 + ph) * 0.12 * h; J.head.rotation.z += Math.sin(t * 1.9 + ph) * 0.25 * h; J.head.rotation.x += h * 0.2;
    if (k > 0.7 && J.kneeL) { const q = (k - 0.7) / 0.3; J.kneeL.rotation.x += q * 1.1; J.kneeR.rotation.x += q * 1.1; J.hipL.rotation.x -= q * 0.5; J.hipR.rotation.x -= q * 0.5; }
    if (hum.skinMat && S0.r != null) hum.skinMat.roughness = lerp(S0.r, 0.12, h);
    // the puddle spreading under them
    if (k > 0.55) {
      if (!hum._vsPud) { hum._vsPud = new THREE.Mesh(this.pudGeo(), new THREE.MeshStandardMaterial({ color: hum.skinMat ? hum.skinMat.color : '#c99', transparent: true, opacity: 0, roughness: 0.1, depthWrite: false })); hum._vsPud.rotation.x = -Math.PI / 2; R.scene.add(hum._vsPud); }
      const P = hum._vsPud; hum.root.getWorldPosition(P.position); P.position.y += 0.02; P.visible = true;
      const q = clamp((k - 0.55) / 0.45, 0, 1) * (puddle ? 1.6 : 1); P.scale.setScalar(0.5 + q * 1.1); P.material.opacity = 0.3 + q * 0.3;
    } else if (hum._vsPud) hum._vsPud.visible = false;
  },
  off(hum) {
    if (!hum || !hum._vs0) return;
    hum.root.scale.copy(hum._vs0.s); if (hum.skinMat && hum._vs0.r != null) hum.skinMat.roughness = hum._vs0.r;
    if (hum._vsPud) { R.scene.remove(hum._vsPud); hum._vsPud.material.dispose(); hum._vsPud = null; }
    hum._vs0 = null; hum._vsOn = false;
  }
};

/* ---------------- my screen ---------------- */
const SoftUI = {
  el: null, _t: 0,
  ui() {
    if (this.el) return;
    document.head.append(h('style', { id: 'vcCss' }, `
#vcSoft{position:fixed;left:20px;bottom:170px;z-index:11;pointer-events:none;width:236px;padding:8px 12px 9px;border-radius:10px;background:rgba(8,20,24,.8);border:1px solid rgba(143,248,244,.45);color:#e6fffd;font:700 12px/1.2 'Dela Gothic One',Arial,sans-serif;letter-spacing:.06em}
#vcSoft .r{display:flex;align-items:center;gap:8px}
#vcSoft svg{width:20px;height:20px;flex:none}
#vcSoft .bar{flex:1;height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden}
#vcSoft .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8ff8f4,#f08cc0)}
#vcSoft .n{min-width:28px;text-align:right}
#vcSoft .s{margin-top:5px;font:600 11px/1.25 Arial,sans-serif;letter-spacing:.02em;color:#c4ece9}`));
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 20 20');
    const add = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); svg.append(e); };
    add('ellipse', { cx: 10, cy: 13, rx: 4.6, ry: 5, fill: '#8ff8f4' });
    for (const [x, y, ry] of [[5.6, 7, 3.6], [8.4, 5.6, 4.2], [11.6, 5.6, 4.2], [14.4, 7, 3.6]]) add('ellipse', { cx: x, cy: y, rx: 1.4, ry, fill: '#8ff8f4' });
    add('ellipse', { cx: 15.6, cy: 13.4, rx: 1.4, ry: 3, fill: '#8ff8f4', transform: 'rotate(50 15.6 13.4)' });
    this.bar = h('i'); this.num = h('span', { class: 'n' }, '0'); this.sub = h('div', { class: 's' }, '');
    this.el = h('div', { id: 'vcSoft', hidden: true }, h('div', { class: 'r' }, svg, h('span', {}, 'SOFT'), h('div', { class: 'bar' }, this.bar), this.num), this.sub);
    document.body.append(this.el);
  },
  update(dt) {
    const M = VS.me, show = M.v > 0.5 && !Player.downed;
    if (!this.el && !show) return;
    this.ui(); this.el.hidden = !show; if (!show) return;
    if ((this._t -= dt) > 0) return; this._t = 0.1;
    this.bar.style.width = Math.round(M.v) + '%'; this.num.textContent = Math.round(M.v);
    this.sub.textContent = M.puddleT > 0 ? `You're a puddle: ${Math.ceil(M.puddleT)}s` : M.v > 70 ? 'Almost melting: keep away from the prints' : 'Firming up when you avoid the prints';
  },
  clear() { if (this.el) this.el.hidden = true; }
};

/* ---------------- arms bursting out of the ground (Hands Everywhere) ---------------- */
const VGA = {
  g: null, arms: [], X: null, on: false, t: 0, p: new THREE.Vector3(), by: 'me',
  ensure() {
    if (this.g) return;
    this.g = new THREE.Group(); R.scene.add(this.g);
    this.X = { arm: new THREE.MeshStandardMaterial({ color: '#b4ebe6', roughness: 0.3, emissive: '#7fe6df', emissiveIntensity: 0.28 }) };
    for (let i = 0; i < 14; i++) { const A = VCM.arm(this.g, this.X, i); A.x = null; A.k = 0; A.base = V3(); A.hidden = true; for (const s of A.segs) s.userData.r *= 1.25; this.arms.push(A); }
  },
  _me: { me: true, pos: null },
  start(p, by) { this.ensure(); this.on = true; this.t = 0; this.p.copy(p); this.by = by; this.g.visible = true; },
  stop() { this.on = false; if (this.g) this.g.visible = false; for (const A of this.arms) A.x = null; },
  update(dt) {
    if (!this.on) return;
    this.t += dt; if (this.t > 6.5) { this.stop(); return; }
    // grab the nearest people's legs
    const pool = G3.all().filter(x => !x.dead && x.pos.distanceTo(this.p) < 14 && !(this.by !== 'me' && G3.isP(x) && x.peer === this.by));
    if (this.by !== 'me' && !Player.downed && Player.pos.distanceTo(this.p) < 14) { this._me.pos = Player.pos; pool.push(this._me); }
    pool.sort((a, b) => a.pos.distanceToSquared(this.p) - b.pos.distanceToSquared(this.p));
    const T = this.t;
    // two arms for each of the nearest seven: up out of the floor and wrapped round their legs and waist
    for (let i = 0; i < this.arms.length; i++) {
      const A = this.arms[i], x = pool[i >> 1] || null;
      if (x !== A.x) { A.x = x; A.k = 0; if (x) { const a = rand(0, TAU) + (i & 1) * Math.PI; A.base.set(x.pos.x + Math.sin(a) * 0.5, x.pos.y, x.pos.z + Math.cos(a) * 0.5); const f = floorUnder(_vcA.copy(A.base).add(V3(0, 1, 0))); if (Number.isFinite(f)) A.base.y = f; FX.particles(A.base.clone().add(V3(0, 0.05, 0)), 4, FX.geo.chunk, FX.mat('#9a9a9a'), 2, 0.4); } }
      const vis = !!x; for (const s of A.segs) s.visible = vis; A.hand.visible = vis; if (!vis) continue;
      A.k = Math.min(1, A.k + dt * 3.5);
      const tp = x.pos, w = T * 5 + i * 1.7, up = (i & 1) ? 0.95 : 0.55;
      A.p0.copy(A.base).add(V3(0, -0.05, 0));
      A.p1.copy(A.p0).add(V3(0, 0.7 * A.k, 0));
      A.p2.set(tp.x + Math.sin(w + 1.5) * 0.32, tp.y + up * 0.5 * A.k, tp.z + Math.cos(w + 1.5) * 0.32);
      A.p3.set(tp.x + Math.sin(w) * 0.16, tp.y + lerp(0.1, up, A.k), tp.z + Math.cos(w) * 0.16);
      VCM.lay(A);
    }
  }
};

/* ---------------- the kit ---------------- */
const VCK = {
  act: 0, actT: 0, reach: null, fold: null, ult: null, room: null, spot: null, spotYaw: 0, told: {}, wt: [],
  keys: [['M1', 'Many Hands'], ['1', 'Handprint Room'], ['2', 'Long Reach'], ['3', 'Fold'], ['4', 'Hands Everywhere'], ['R', 'Return']],
  ckeys: [],
  reset() {
    if (this.fold && this.fold.x && !this.fold.x.dead) G3.release(this.fold.x, { stun: 0.5 });
    if (this.reach && this.reach.x && !this.reach.x.dead) G3.release(this.reach.x, { stun: 0.5 });
    this.reach = null; this.fold = null; this.room = null; if (this.ult) VGA.stop(); this.ult = null; this.act = 0; this.actT = 0; this.spot = null; this.wt = [];
  },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    return [
      ['M1', 'Many Hands', cd.vcm, 0.45],
      ['1', 'Handprint Room', cd.vcr, 18],
      ['2', 'Long Reach', this.reach ? 0 : cd.vcl, 10],
      ['3', 'Fold', this.fold ? 0 : cd.vcf, 12],
      ['4', this.ult && this.ult.ph === 'on' ? `Hands Everywhere · ${Math.max(0, Math.ceil(6 - this.ult.t))}s` : 'Hands Everywhere', this.ult ? 0 : cd.vcu, 40]];
  },
  busy() { return !!(this.reach || this.fold || this.room || (this.ult && this.ult.ph === 'dive')); },
  tell(k, s, ms = 3200) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (VS.me.puddleT > 0) return;
    if (Input.mouse.l && (cd.vcm || 0) <= 0 && !this.busy()) this.slap();
    if (Input.pressed('Ability1')) { if (!this.busy() && (cd.vcr || 0) <= 0) this.printRoom(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.vcl || 0) <= 0) this.startReach(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (!this.busy() && (cd.vcf || 0) <= 0) this.startFold(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && !this.ult && (cd.vcu || 0) <= 0) this.startUlt(); else Sfx.deny(); }
  },
  tick(dt) {
    this.wt = [];
    if (this.room) this.tickRoom(dt);
    if (this.reach) this.tickReach(dt);
    if (this.fold) this.tickFold(dt);
    if (this.ult) this.tickUlt(dt);
    if (this.slapT > 0) this.tickSlap(dt);
    StandCtl.act = this.ult ? (this.ult.ph === 'dive' ? 5 : 6) : this.reach ? 3 : this.fold ? 4 : this.room ? 2 : this.actT > 0 ? this.act : 0;
    const m = StandCtl.model; if (m && m.kind === 'vc') m.wt = this.wt;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (!StandCtl.summoned && (this.busy() || this.ult)) this.reset();
  },
  casing() { },
  /* i-frames: the burst, the reach, the fold, the dive */
  iframes() { return !!(this.room || this.reach || this.fold || (this.ult && this.ult.ph === 'dive')); },
  onDamage(d, from) { if (this.iframes()) { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; } return d; },
  preMove() { if (this.fold || this.room || (this.ult && this.ult.ph === 'dive') || (this.reach && this.reach.ph !== 'pull')) { Player.vel.x = 0; Player.vel.z = 0; } },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    if (this.spot) { m.root.position.lerp(this.spot, 1 - Math.exp(-14 * dt)); m.root.rotation.y = this.spotYaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    // it hangs just behind your shoulder, its arms trailing to the ground
    const f = S.fwd(), r = V3(-f.z, 0, f.x), front = this.act === 1 && this.actT > 0;
    const tg = Player.pos.clone().addScaledVector(r, front ? 0.35 : 0.55).addScaledVector(f, front ? 0.55 : -0.55); tg.y = Player.pos.y + 0.38;
    m.root.position.lerp(tg, 1 - Math.exp(-(front ? 20 : 9) * dt)); m.root.rotation.y = Math.atan2(f.x, f.z); m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); VCM.pose(m, act, t, dt); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, false, S.act, S.t); },
  /* soften someone, whoever runs them */
  softHit(x, n) {
    if (!x || x.dead || !(n > 0)) return;
    if (G3.isP(x)) { PT.send(x, { vcs: Math.round(n) }); return; }
    VS.addNpc(x, n, 'me');
    if (x.remote) SX.run(x, 'vcs', { n: Math.round(n) });
  },
  printOn(x) { const P = VP.ground(x.pos, 'me'); P.used.add(x); VP.share(P); },
  /* ---- M1: a slap barrage from three arms ---- */
  slapT: 0, slapX: [], slapN: 0,
  slap() {
    StandCtl.cd.vcm = 0.45; this.act = 1; this.actT = 0.35;
    this.slapX = G3.cone(4.5, 0.55).slice(0, 2); this.slapT = 0.3; this.slapN = 0;
    StandCtl.noise();
  },
  tickSlap(dt) {
    this.slapT -= dt; const f = StandCtl.fwd(), P = Player.pos;
    const k = Math.floor((0.3 - this.slapT) / 0.12);
    for (let i = 0; i < 3; i++) {
      const x = this.slapX[i % Math.max(1, this.slapX.length)];
      const p = x && !x.dead ? G3.chest(x).add(V3(Math.sin(this.slapT * 40 + i) * 0.2, Math.cos(this.slapT * 30 + i) * 0.2, 0)) : P.clone().addScaledVector(f, 2.6 + i * 0.4).add(V3(0, 1.0 + i * 0.15, 0));
      this.wt.push({ i: i * 4, p });
    }
    while (this.slapN < Math.min(2, k + 1)) {
      this.slapN++;
      Sfx.noise({ type: 'bandpass', freq: 2200, sweep: -900, q: 1.6, gain: 0.22, dur: 0.07 });
      for (const x of this.slapX) { if (x.dead) continue; G3.hurt(x, 9, { stun: 0.2, dir: f.clone(), force: 2 }); this.softHit(x, 6); Sfx.punch(x.pos); if (this.slapN === 1) this.printOn(x); }
    }
  },
  /* ---- 1: Handprint Room ---- */
  printRoom() {
    StandCtl.cd.vcr = 18;
    const P = Player.pos, o = P.clone().add(V3(0, 1.0, 0)), pts = [];
    // walls, cars and posts all around
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * TAU + rand(-0.1, 0.1), d = V3(Math.sin(a), rand(-0.25, 0.45), Math.cos(a)).normalize(), oo = o.clone().add(V3(0, rand(-0.5, 0.6), 0));
      const w = G3.wall(oo, d, 9);
      if (w < 9) pts.push({ p: oo.clone().addScaledVector(d, w), n: d.clone().negate().setY(0).normalize() });
    }
    // the ground
    for (let i = 0; i < 14; i++) { const a = rand(0, TAU), r = rand(1.2, 8.5); pts.push({ g: P.clone().add(V3(Math.sin(a) * r, 0, Math.cos(a) * r)) }); }
    this.room = { t: 0, pts, i: 0 };
    // anyone close: slapped directly
    for (const x of G3.all()) if (!x.dead && x.pos.distanceTo(P) < 9 && losClear(o, G3.chest(x))) { this.softHit(x, 20); this.printOn(x); }
    Sfx.noise({ type: 'bandpass', freq: 1800, sweep: -1200, q: 0.8, gain: 0.3, dur: 0.5 });
    this.tell('room', 'Handprint Room: anyone who touches these prints goes soft. You never do.');
  },
  tickRoom(dt) {
    const R0 = this.room; R0.t += dt;
    // a few prints land each frame as the arms slap out
    const want = Math.min(R0.pts.length, Math.floor(R0.t / 0.5 * R0.pts.length));
    while (R0.i < want) { const q = R0.pts[R0.i++]; const P = q.g ? VP.ground(q.g, 'me') : VP.add(q.p, q.n, 'me'); VP.share(P); }
    for (let i = 0; i < VC_ARMS; i++) { const q = R0.pts[(i * 3 + Math.floor(R0.t * 10)) % Math.max(1, R0.pts.length)]; if (q) this.wt.push({ i, p: q.g ? q.g.clone() : q.p.clone() }); }
    if (R0.t > 0.6) this.room = null;
  },
  /* ---- 2: Long Reach ---- */
  startReach() {
    const r = G3.ray(16, 0.7), m = StandCtl.model;
    const from = m ? m.root.position.clone().add(V3(0, 0.8, 0)) : Player.pos.clone().add(V3(0, 1.2, 0));
    if (r.x) this.reach = { ph: 'shoot', t: 0, x: r.x, to: G3.chest(r.x), from, d: r.t };
    else if (r.wall && r.t > 1.5) this.reach = { ph: 'shoot', t: 0, wall: r.point.clone(), to: r.point.clone(), from, d: r.t };
    else this.reach = { ph: 'shoot', t: 0, miss: true, to: from.clone().addScaledVector(Player.forward(), 16), from, d: 16 };
    StandCtl.cd.vcl = this.reach.miss ? 4 : 10;
    Sfx.whoosh ? Sfx.whoosh() : Sfx.noise({ type: 'bandpass', freq: 1200, sweep: 1400, q: 1, gain: 0.2, dur: 0.25 });
  },
  tickReach(dt) {
    const Q = this.reach; Q.t += dt;
    const tip = Q.x && !Q.x.dead ? G3.chest(Q.x) : Q.to;
    if (Q.ph === 'shoot') {
      const k = Math.min(1, Q.t / (0.1 + Q.d * 0.012));
      this.wt.push({ i: 0, p: Q.from.clone().lerp(tip, k) }); this.wt.push({ i: 6, p: Q.from.clone().lerp(tip, k * 0.92).add(V3(0, 0.15, 0)) });
      if (k < 1) return;
      if (Q.miss) { this.reach = null; return; }
      Q.t = 0;
      if (Q.x) {
        if (Q.x.dead) { this.reach = null; return; }
        Q.ph = 'drag'; Q.start = Q.x.pos.clone(); this.softHit(Q.x, 25); this.printOn(Q.x); Sfx.punch(Q.x.pos);
        FX.text(G3.head(Q.x).add(V3(0, 0.4, 0)), 'GOT YOU', '#9ff8f2', 0.34, 1);
      } else { Q.ph = 'pull'; const P = VP.add(Q.wall, Player.forward().negate().setY(0).normalize(), 'me'); VP.share(P); }
      return;
    }
    if (Q.ph === 'drag') {
      const x = Q.x; if (!x || x.dead) { this.reach = null; return; }
      const f = StandCtl.fwd(), end = Player.pos.clone().addScaledVector(f, 1.5), k = smooth(Math.min(1, Q.t / 0.55));
      const p = Q.start.clone().lerp(end, k); p.y = lerp(Q.start.y, Player.pos.y, k) + Math.sin(k * Math.PI) * 0.6;
      G3.hold(x, p, Math.atan2(-f.x, -f.z), 0.4, 'grab');
      this.wt.push({ i: 0, p: G3.chest(x) }); this.wt.push({ i: 6, p: G3.chest(x).add(V3(0, 0.2, 0)) });
      if (Q.t > 0.6) { G3.release(x, { stun: 0.9 }); this.reach = null; }
      return;
    }
    if (Q.ph === 'pull') {
      const goal = Q.wall.clone().addScaledVector(Player.forward().setY(0).normalize(), -0.9); goal.y = Math.max(Player.pos.y, Q.wall.y - 1.2);
      const d = goal.clone().sub(Player.pos), L = d.length();
      this.wt.push({ i: 0, p: Q.wall.clone() }); this.wt.push({ i: 6, p: Q.wall.clone().add(V3(0.15, 0.1, 0)) });
      if (L < 0.5 || Q.t > 1.0) { Player.vel.set(0, 0, 0); this.reach = null; return; }
      const st = Math.min(L, 24 * dt); Player.pos.addScaledVector(d.normalize(), st); Player.vel.set(0, 0, 0);
    }
  },
  /* ---- 3: Fold ---- */
  startFold() {
    const x = G3.cone(5, 0.6)[0]; if (!x) { Sfx.deny(); return; }
    const s = VS.softOf(x), puddle = s >= 99.5 || (x._soft && x._soft.puddleT > 0);
    StandCtl.cd.vcf = 12;
    this.fold = { x, t: 0, kind: puddle ? 'taffy' : s >= 50 ? 'fold' : 'slaps', s, n: 0 };
    if (this.fold.kind === 'fold') this.tell('fold', 'Fold: the softer they are, the harder it hits. Fold a puddle and you slap it into a wall.', 2800);
    if (this.fold.kind === 'slaps') this.tell('slaps', "They aren't soft enough to fold yet (50+). Your hands just slap them instead.", 2600);
  },
  nearestWall(from) {
    let best = null;
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, d = V3(Math.sin(a), 0, Math.cos(a)), w = G3.wall(from, d, 9); if (w < 9 && (!best || w < best.w)) best = { w, d, p: from.clone().addScaledVector(d, w) }; }
    return best;
  },
  tickFold(dt) {
    const F = this.fold, x = F.x; F.t += dt;
    if (!x || x.dead) { this.fold = null; return; }
    const f = StandCtl.fwd(), P = Player.pos, yaw = Math.atan2(-f.x, -f.z);
    if (F.kind === 'slaps') {
      G3.hold(x, P.clone().addScaledVector(f, 1.4), yaw, 0.3, 'grab');
      for (let i = 0; i < 6; i++) this.wt.push({ i: i * 2, p: G3.chest(x).add(V3(Math.sin(F.t * 30 + i) * 0.25, Math.cos(F.t * 25 + i * 2) * 0.3, 0)) });
      while (F.n < Math.min(4, Math.floor(F.t / 0.14) + 1)) { F.n++; G3.hurt(x, 6, { stun: 0.3, dir: f.clone() }); this.softHit(x, 8); Sfx.punch(x.pos); }
      if (F.t > 0.6) { G3.release(x, { stun: 0.5 }); this.fold = null; }
      return;
    }
    if (F.kind === 'fold') {
      G3.hold(x, P.clone().addScaledVector(f, 1.4), yaw, 0.4, 'grab'); x._vcFold = F.t;
      for (let i = 0; i < 8; i++) this.wt.push({ i, p: G3.chest(x).add(V3(Math.sin(F.t * 9 + i) * 0.2, (i % 4 - 1.5) * 0.25, Math.cos(F.t * 7 + i) * 0.15)) });
      if (Math.floor(F.t / 0.3) > F.n) { F.n++; Sfx.noise({ type: 'lowpass', freq: 380, sweep: -150, q: 3, gain: 0.22, dur: 0.18 }); }
      if (F.t > 1.3) {
        x._vcFold = 0;
        const d = 40 + F.s * 0.8; G3.hurt(x, d, { stun: 1.2, dir: f.clone(), force: 3 }); this.softHit(x, 15);
        FX.text(G3.head(x).add(V3(0, 0.5, 0)), 'FOLDED', '#9ff8f2', 0.4, 1.2); Sfx.punch(x.pos); Player.kick -= 0.03;
        if (!x.dead) G3.release(x, { stun: 1.2 });
        this.fold = null;
      }
      return;
    }
    // taffy: stretch the puddle up, then slap it into the nearest wall
    if (!F.wall) F.wall = this.nearestWall(P.clone().add(V3(0, 1, 0))) || { p: P.clone().addScaledVector(f, 4).add(V3(0, 1, 0)), d: f.clone(), w: 4, ground: true };
    x._vcTaffy = F.t;
    if (F.t < 1.0) {
      const p = P.clone().addScaledVector(f, 1.5); p.y += Math.min(1.2, F.t * 2);
      G3.hold(x, p, yaw, 0.4, 'grab');
      for (let i = 0; i < 8; i++) this.wt.push({ i, p: G3.chest(x).add(V3((i % 2 ? 0.3 : -0.3), (i >> 1) * 0.35 - 0.4, 0)) });
      return;
    }
    const k = Math.min(1, (F.t - 1.0) / 0.25), dst = F.wall.p.clone().addScaledVector(F.wall.d, -0.25); dst.y = Math.max(P.y, F.wall.p.y - 1.0);
    const p = P.clone().addScaledVector(f, 1.5).add(V3(0, 1.2, 0)).lerp(dst, k);
    G3.hold(x, p, Math.atan2(-F.wall.d.x, -F.wall.d.z), 0.4, 'grab');
    this.wt.push({ i: 0, p: G3.chest(x) }); this.wt.push({ i: 5, p: G3.chest(x) });
    if (k >= 1) {
      x._vcTaffy = 0;
      FX.ring(F.wall.p.clone(), '#9ff8f2', 1.6, 0.4); FX.particles(F.wall.p.clone(), 10, FX.geo.chunk, FX.mat('#9a9a9a'), 3, 0.5); if (Sfx.boom) Sfx.boom(F.wall.p); Player.kick -= 0.05;
      const n = F.wall.d.clone().negate(); const Pr = VP.add(F.wall.p, n.lengthSq() ? n : V3(0, 1, 0), 'me'); VP.share(Pr);
      // the shape of a soft body, pressed into the wall
      if (!F.wall.ground) { const q = F.wall.p.clone(); q.y = dst.y + 0.95; VMark.add(q, n); }
      if (G3.isP(x)) { G3.hurt(x, 60, { stun: 3, dir: F.wall.d.clone(), force: 2 }); }
      else {
        G3.hurt(x, (x.hp || 100) + 80, { stun: 2, dir: F.wall.d.clone().negate(), force: 1.3 });   // it slides off the wall
        FX.text(F.wall.p.clone().add(V3(0, 0.8, 0)), 'INTO THE WALL', '#9ff8f2', 0.4, 1.3);
      }
      if (typeof Coop !== 'undefined' && Coop.live() && !F.wall.ground) Coop.emit('fx', { k: 'vcw', p: [F.wall.p.x, dst.y + 0.95, F.wall.p.z, n.x, n.y, n.z].map(v => +v.toFixed(2)) });
      if (!x.dead) G3.release(x, { stun: 3 });
      this.fold = null;
    }
  },
  /* ---- 4: Hands Everywhere ---- */
  startUlt() {
    StandCtl.cd.vcu = 40;
    const f = StandCtl.fwd(), p = Player.pos.clone().addScaledVector(f, 1.2);
    this.ult = { ph: 'dive', t: 0, p, tick: 0 };
    this.spot = p.clone().add(V3(0, 0.38, 0)); this.spotYaw = Math.atan2(f.x, f.z);
    Sfx.noise({ type: 'lowpass', freq: 700, sweep: -500, q: 1, gain: 0.3, dur: 0.9 });
    this.tell('ult', 'Hands Everywhere: for 6 seconds arms burst out of the ground, grabbing legs. At the end, anyone 70+ soft melts.', 3000);
  },
  tickUlt(dt) {
    const U = this.ult; U.t += dt;
    if (U.ph === 'dive') {
      if (U.t > 1.0) {
        U.ph = 'on'; U.t = 0; this.spot = null;
        VGA.start(Player.pos, 'me'); U.p.copy(Player.pos);
        FX.ring(U.p.clone().add(V3(0, 0.05, 0)), '#9ff8f2', 14, 0.9);
        if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'vcu', p: [+U.p.x.toFixed(2), +U.p.y.toFixed(2), +U.p.z.toFixed(2)] });
      }
      return;
    }
    VGA.p.copy(Player.pos); U.p.copy(Player.pos);
    if ((U.tick -= dt) <= 0) {
      U.tick = 0.5;
      for (const x of G3.all()) if (!x.dead && x.pos.distanceTo(U.p) < 14) { this.softHit(x, 10); G3.stun(x, 0.6); if (Math.random() < 0.6) this.printOn(x); }
      for (let i = 0; i < 4; i++) { const a = rand(0, TAU), r = rand(1, 13); const Pr = VP.ground(U.p.clone().add(V3(Math.sin(a) * r, 0, Math.cos(a) * r)), 'me'); VP.share(Pr); }
      Sfx.noise({ type: 'bandpass', freq: 1500, sweep: -800, q: 1.4, gain: 0.12, dur: 0.12 });
    }
    if (U.t > 6) {
      let n = 0;
      for (const x of G3.all()) if (!x.dead && x.pos.distanceTo(U.p) < 14 && VS.softOf(x) >= 70) { this.softHit(x, 100); n++; }
      FX.ring(U.p.clone().add(V3(0, 0.1, 0)), '#f08cc0', 14, 0.7);
      if (n) FX.text(Player.pos.clone().add(V3(0, 2.4, 0)), 'MELTED x' + n, '#9ff8f2', 0.4, 1.3);
      VGA.stop(); this.ult = null;
    }
  }
};
Object.assign(KITS, { vc: VCK });

/* ---------------- wiring ---------------- */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'vc9') return VCM.model(standId, skinId); return mk0(standId, skinId); };
  // every frame: soft makes me slow and weak; a puddle can't move or attack
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const M = VS.me, on = M.v > 0.5 && !Player.downed, pud = on && M.puddleT > 0;
    let s0, d0, s1, d1, ip0, ml;
    if (on) { const k = M.v / 100; s0 = Player.speedMul; d0 = Player.dmgMul; s1 = Player.speedMul = pud ? 0 : s0 * (1 - 0.6 * k); d1 = Player.dmgMul = d0 * (1 - 0.5 * k); }
    if (pud) { ip0 = Input.pressed; Input.pressed = function (n) { return /^Ability|^Stand|^Jump/.test(n) ? false : ip0.call(this, n); }; ml = Input.mouse.l; Input.mouse.l = false; }
    let r;
    try { r = gf0.apply(this, arguments); }
    finally {
      if (on) { if (Player.speedMul === s1) Player.speedMul = s0; if (Player.dmgMul === d1) Player.dmgMul = d0; }
      if (pud) { Input.pressed = ip0; Input.mouse.l = ml; }
    }
    try { VP.tick(dt); VMark.tick(dt); VS.tick(dt); VGA.update(dt); SoftUI.update(dt); } catch (e) { console.warn('vitc', e); }
    return r;
  };
  // soft: the camera sinks and sways
  const pu0 = Player.update;
  Player.update = function (dt) {
    const r = pu0.apply(this, arguments);
    const M = VS.me;
    if (M.v > 1 && !this.downed && !this.camLock) { const k = smooth(M.v / 100), t = performance.now() / 1000; R.camera.position.y -= M.puddleT > 0 ? 1.25 : k * 0.35; R.camera.rotateZ(Math.sin(t * 1.8) * 0.05 * k); }
    return r;
  };
  // soft bodies take more damage; soft NPCs hit softer
  const pd0 = Player.damage;
  Player.damage = function (d) {
    let k = 1;
    if (VS.me.v > 0 && d > 0) k *= 1 + 0.5 * VS.me.v / 100;
    if (VS._atk > 0 && d > 0) k *= 1 - 0.5 * VS._atk;
    if (k !== 1) { const a = [...arguments]; a[0] = d * k; return pd0.apply(this, a); }
    return pd0.apply(this, arguments);
  };
  const de0 = Combat.damageEnemy;
  Combat.damageEnemy = function (e, d, o) { if (e && e._soft && e._soft.v > 0 && d > 0 && d < 9000) d *= 1 + 0.5 * e._soft.v / 100; return de0.call(this, e, d, o); };
  const prs0 = Player.reset;
  Player.reset = function () { const r = prs0.apply(this, arguments); VS.me.v = 0; VS.me.puddleT = 0; return r; };
  const clr0 = SK.clear;
  SK.clear = function () { VCK.reset(); return clr0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'vc') {
      if (VCK.ult) s = VCK.ult.ph === 'dive' ? 'HANDS EVERYWHERE' : 'HANDS EVERYWHERE · they melt at the end';
      else if (VCK.fold) s = VCK.fold.kind === 'taffy' ? 'TAFFY · into the wall' : VCK.fold.kind === 'fold' ? 'FOLD' : 'SLAPS';
      else if (VCK.reach) s = VCK.reach.ph === 'pull' ? 'LONG REACH · pulling you' : 'LONG REACH';
    }
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) {
      const S = StandCtl, d = S.def();
      if (d && d.kit === 'vc') { this.a0 = S.summoned ? (S.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  // NPCs: soft makes them slow and weak; then it shows on them
  const esp0 = ES.pre;
  ES.pre = function (e, x, dt) {
    const r = esp0.apply(this, arguments);
    const S = e._soft;
    VS._atk = 0;
    if (S && S.v > 0.5 && !e.remote && !e.dead) {
      const k = S.v / 100; e._vsS = e.speedMul;
      e.speedMul = S.puddleT > 0 ? 0 : (e.speedMul || 1) * (1 - 0.6 * k);
      VS._atk = k;
    }
    return r;
  };
  const esa0 = ES.after;
  ES.after = function (e, x, dt) {
    VS._atk = 0;
    if (e._vsS !== undefined) { e.speedMul = e._vsS; e._vsS = undefined; }
    const r = esa0.apply(this, arguments);
    if (e.hum && !e.isPlayer) {
      const S = e._soft;
      if (S && S.v > 0 && !e.dead) VSVis.apply(e.hum, S.v / 100, SK.t || performance.now() / 1000, S.ph, S.puddleT > 0, e._vcFold || 0);
      else if (e.hum._vsOn && !e.dead) VSVis.off(e.hum);
      if (e._vcTaffy > 0 && !e.dead) { const s0 = e.hum._vs0 ? e.hum._vs0.s : e.hum.root.scale; e.hum.root.scale.set(s0.x * 0.55, s0.y * 1.6, s0.z * 0.55); }
    }
    return r;
  };
  // a body goes back to its normal shape the moment it dies (the ragdoll takes it from there)
  const die0 = Enemy.prototype.die;
  Enemy.prototype.die = function (o) {
    if (this.hum && this.hum._vsOn) VSVis.off(this.hum);
    this._vcTaffy = 0; this._vcFold = 0;
    return die0.apply(this, arguments);
  };
  // what is happening to me, for everyone else's screen
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this);
    if (VS.me.v >= 1) { X.vs = Math.round(VS.me.v); if (VS.me.puddleT > 0) X.vp = 1; }
    return X;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const X = this.X || {}, v = clamp(+X.vs || 0, 0, 100);
    if (this.hum) { if (v > 0 && this.st === 0) VSVis.apply(this.hum, v / 100, performance.now() / 1000, 0, !!X.vp, 0); else if (this.hum._vsOn) VSVis.off(this.hum); }
    return r;
  };
  // messages for me: softness from someone's hands
  if (typeof PHold !== 'undefined') {
    const on0 = PHold.on;
    PHold.on = function (m, d) {
      const r = on0.apply(this, arguments);
      if (SK.iframed && SK.iframed()) return r;
      if (+d.vcs > 0) VS.addMe(clamp(+d.vcs, 0, 100), m.peer);
      return r;
    };
  }
  if (typeof SX !== 'undefined') {
    const sxa0 = SX.apply;
    SX.apply = function (e, op, g, by) {
      if (op === 'vcs') { if (!e.dead && !e.remote) VS.addNpc(e, clamp(+g.n || 0, 0, 100), by); return; }
      return sxa0.apply(this, arguments);
    };
  }
  if (typeof Coop !== 'undefined') {
    const ofx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'vcp') {
        if (m.sameTab || !this.live() || !Array.isArray(d.p)) return;
        for (const q of d.p.slice(0, 40)) {
          if (!Array.isArray(q) || q.length !== 6 || !q.every(Number.isFinite)) continue;
          const p = V3(q[0], q[1], q[2]); if (p.distanceTo(Player.pos) > 120) continue;
          const n = V3(q[3], q[4], q[5]); if (n.lengthSq() < 0.01) n.set(0, 1, 0);
          VP.add(p, n.normalize(), m.peer, true);
        }
        return;
      }
      if (d.k === 'vcw') {
        if (m.sameTab || !this.live() || !Array.isArray(d.p) || d.p.length !== 6 || !d.p.every(Number.isFinite)) return;
        const p = V3(d.p[0], d.p[1], d.p[2]), n = V3(d.p[3], d.p[4], d.p[5]); if (n.lengthSq() < 0.01 || p.distanceTo(Player.pos) > 120) return;
        VMark.add(p, n.normalize());
        return;
      }
      if (d.k === 'vcu') {
        if (m.sameTab || !this.live() || !Array.isArray(d.p) || d.p.length !== 3 || !d.p.every(Number.isFinite)) return;
        const p = V3(d.p[0], d.p[1], d.p[2]); if (p.distanceTo(Player.pos) < 150) VGA.start(p, m.peer);
        return;
      }
      return ofx0.apply(this, arguments);
    };
  }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { VCK.reset(); VP.clear(); VMark.clear(); VS.clear(); VGA.stop(); SoftUI.clear(); } catch (e) { } return owx0.apply(this, arguments); };
}
