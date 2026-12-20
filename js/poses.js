/* ================= JoJo poses =================
   P (rebindable) strikes a random pose. The camera swings out to a third-person shot so you can
   see it; moving, jumping, attacking or using anything ends it. P again (after a short hidden
   cooldown) changes to another random pose.
   If your Stand is out it floats into a pose of its own behind you, and a Stand summoned while
   you're already posing appears straight in its pose. Everyone sees everyone's poses.
   Poses take their cues from the series' style: exaggerated twists, hands on faces and heads,
   sharp points at the viewer, knees up, backs arched, held dead still after a snap into place.

   Arms are written as where the hand goes (relative to that shoulder, in arm lengths, x outward)
   plus which way the elbow points, and solved once at load into joint angles. */

const JP_CD = 1.0;

const JPIK = {
  /* hand target t and elbow pole p, x outward; side 1 = left arm, -1 = right arm.
     Returns [shoulder euler XYZ, elbow euler] that put the wrist at t. */
  solve(t, p, side) {
    const T = V3(t[0] * side, t[1], t[2]), P = V3(p[0] * side, p[1], p[2]).normalize();
    const ua = 0.52, fa = 0.48;   // the rig's upper/forearm split, total 1
    let d = T.length(); const dmax = (ua + fa) * 0.995, dmin = Math.abs(ua - fa) + 0.05;
    if (d > dmax) { T.multiplyScalar(dmax / d); d = dmax; } else if (d < dmin) { T.multiplyScalar(dmin / Math.max(d, 1e-4)); d = dmin; }
    const tn = T.clone().normalize();
    let n = P.clone().addScaledVector(tn, -P.dot(tn));
    if (n.lengthSq() < 1e-5) n = V3(0, -1, 0).addScaledVector(tn, -tn.y);
    if (n.lengthSq() < 1e-5) n = V3(side, 0, 0);
    n.normalize();
    const cosA = clamp((ua * ua + d * d - fa * fa) / (2 * ua * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
    const E = tn.clone().multiplyScalar(cosA * ua).addScaledVector(n, sinA * ua);
    const u = E.clone().normalize(), f = T.clone().sub(E).normalize();
    // local -y along the upper arm, local +z toward where the forearm folds (a clean hinge at the elbow)
    let z = f.clone().addScaledVector(u, -f.dot(u));
    if (z.lengthSq() < 1e-4) z = P.clone().addScaledVector(u, -P.dot(u)).negate();
    if (z.lengthSq() < 1e-4) z = V3(0, 0, 1).addScaledVector(u, -u.z);
    z.normalize();
    const y = u.clone().negate(), x = y.clone().cross(z).normalize();
    z = x.clone().cross(y).normalize();
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    const e = new THREE.Euler().setFromQuaternion(q, 'XYZ');
    const fl = f.clone().applyQuaternion(q.clone().invert());
    const el = Math.atan2(-fl.z, -fl.y);
    const r = v => +v.toFixed(4);
    return [[r(e.x), r(e.y), r(e.z)], [r(Math.min(0, el)), 0, 0]];
  },
  /* a pose written with L/R arm targets -> plain joint angles */
  build(def) {
    const j = Object.assign({}, def.j || {});
    if (def.L) { const s = this.solve(def.L.slice(0, 3), def.L.slice(3, 6), 1); j.shL = s[0]; j.elL = s[1]; }
    if (def.R) { const s = this.solve(def.R.slice(0, 3), def.R.slice(3, 6), -1); j.shR = s[0]; j.elR = s[1]; }
    return Object.assign({}, def, { J: j });
  },
  mirror(J) {
    const o = {};
    for (const k in J) {
      const v = J[k], nk = /L$/.test(k) ? k.slice(0, -1) + 'R' : /R$/.test(k) ? k.slice(0, -1) + 'L' : k;
      o[nk] = [v[0] || 0, -(v[1] || 0), -(v[2] || 0)];
    }
    return o;
  }
};

/* where hands go (arm lengths from that shoulder, x outward) */
const JH = {
  face: [-0.40, 0.42, 0.34], brow: [-0.28, 0.6, 0.3], top: [-0.36, 0.8, 0.02], back: [-0.3, 0.56, -0.22],
  hip: [0.1, -0.72, -0.06], chest: [-0.44, -0.2, 0.36], chin: [-0.42, 0.32, 0.34], up: [0.12, 0.99, 0.05],
  out: [1, 0.06, 0], fwd: [0.22, 0.1, 0.97]
};
const JE = { down: [0.4, -1, -0.3], out: [1, -0.3, 0.2], outUp: [1, 0.6, 0], back: [1, 0, -0.7], low: [0, -1, 0], fwd: [1, -0.4, 0.6] };
const A = (h, p) => h.concat(p);

/* ---------- your poses ---------- */
const JP_POSES = [
  // the point: one arm straight at the viewer, the other hand at the brim of a cap, torso wound up
  { n: 'point', turn: -0.4, R: A([0.25, 0.14, 0.96], JE.down), L: A(JH.brow, JE.fwd),
    j: { spine: [0.05, 0.38, 0], head: [0.12, -0.2, 0], hipL: [0.05, 0, 0.22], hipR: [-0.25, 0, -0.18], kneeR: [0.22] } },
  // arched far back, a hand splayed over the face, the other flung low behind
  { n: 'arch', turn: 0.3, R: A(JH.face, [1, -0.4, 0.3]), L: A([0.7, -0.55, -0.45], JE.low),
    j: { hips: [0, 0, -0.08], spine: [-0.36, 0.25, 0.12], chest: [-0.16, 0, 0], head: [-0.32, 0.35, 0.1], hipL: [-0.25, 0, 0.08], kneeL: [0.32], hipR: [0.18, 0, -0.12], kneeR: [0.1] } },
  // knee up high, one palm flat before the chest, the other reaching out open
  { n: 'knee', turn: 0.35, R: A([-0.42, 0.2, 0.38], JE.out), L: A([0.55, -0.3, 0.75], JE.down),
    j: { hips: [0, 0, 0.06], spine: [0.04, -0.25, -0.08], head: [-0.05, 0.2, 0.08], hipL: [-1.45, 0.2, 0.15], kneeL: [1.75], footL: [0.5] } },
  // forearms crossed in an X before the face
  { n: 'cross', turn: -0.25, L: A([-0.62, 0.4, 0.5], [1, -0.6, 0]), R: A([-0.62, 0.3, 0.56], [1, -0.6, 0]),
    j: { spine: [-0.12, 0.1, 0], head: [0.12, 0, 0], hipR: [0.32, 0, -0.05], kneeR: [0.38], footR: [0.55], hipL: [-0.05, 0, 0.1] } },
  // fixing the hair, hip thrown out, the other hand on it
  { n: 'hair', turn: 0.4, R: A([-0.08, 0.76, -0.04], [1, 0.3, 0.2]), L: A(JH.hip, JE.back),
    j: { hips: [0, 0, 0.14], spine: [0.04, 0.3, -0.22], head: [0.08, -0.3, 0.12], hipR: [-0.2, 0, -0.02], kneeR: [0.45], hipL: [0.02, 0, 0.12] } },
  // a leg kicked high, wrists crossed overhead
  { n: 'kick', turn: 0.3, L: A([-0.42, 0.9, 0.1], JE.outUp), R: A([-0.42, 0.86, 0.14], JE.outUp),
    j: { spine: [-0.18, 0.15, 0.2], head: [-0.15, 0, 0], hipR: [-1.55, 0, -0.55], kneeR: [0.25], footR: [0.6], hipL: [0, 0, 0.05] } },
  // a hand framing the eye, the other arm stretched behind, torso spun
  { n: 'eye', turn: -0.5, R: A([-0.26, 0.48, 0.34], [1, 0, -0.2]), L: A([0.35, -0.85, -0.38], JE.low),
    j: { spine: [0.08, 0.4, 0.1], head: [0.05, -0.35, -0.15], hipL: [-0.3, 0, 0.2], kneeL: [0.35], hipR: [0.1, 0, -0.12] } },
  // a crane: one knee raised out to the side, arms spread up like wings
  { n: 'crane', turn: 0, L: A([0.75, 0.62, -0.1], JE.low), R: A([0.75, 0.62, -0.1], JE.low),
    j: { spine: [-0.08, 0, 0.05], head: [-0.15, 0, 0], hipL: [-1.2, 0.3, 0.6], kneeL: [1.9], footL: [0.4] } },
  // one finger straight up to the sky, a fist on the hip, chest out
  { n: 'sky', turn: -0.3, R: A(JH.up, [1, 0, 0]), L: A(JH.hip, JE.back),
    j: { spine: [-0.15, -0.15, 0.06], head: [-0.12, 0.2, 0], hipL: [-0.12, 0, 0.12], hipR: [0.05, 0, -0.1] } },
  // lunging in to point right at the viewer, the other arm thrown back
  { n: 'lunge', turn: -0.2, R: A([0.05, 0.25, 0.97], JE.down), L: A([0.45, -0.5, -0.74], JE.low),
    j: { spine: [0.28, 0.25, 0], head: [-0.25, 0, 0], hipL: [-0.85, 0, 0.12], kneeL: [1.0], hipR: [0.4, 0, -0.12], kneeR: [0.3] } },
  // forearms crossed low at the chest, a sideways glance down
  { n: 'zip', turn: 0.45, L: A([-0.55, -0.15, 0.55], [1, -0.5, -0.2]), R: A([-0.58, -0.05, 0.52], [1, -0.5, -0.2]),
    j: { spine: [0.12, -0.3, 0.05], head: [0.2, 0.35, 0], hipL: [-0.1, 0, -0.12], kneeL: [0.15], hipR: [0.05, 0, 0.1] } },
  // stretching an arm across the chest, the other hand pulling it in
  { n: 'stretch', turn: 0.3, R: A([-0.95, 0.02, 0.3], JE.low), L: A([-0.38, -0.04, 0.27], [1, -0.5, 0]),
    j: { spine: [0.05, -0.4, 0.1], head: [0.1, 0.5, 0], hipL: [-0.2, 0.2, 0.15], kneeL: [0.25] } },
  // a hand clamped on top of the head, body wrung round, the other arm driven down and back
  { n: 'wring', turn: -0.6, L: A(JH.top, [1, 0.5, 0]), R: A([0.55, -0.7, -0.45], JE.low),
    j: { hips: [0, -0.3, 0], spine: [-0.05, 0.6, 0.12], head: [0.1, 0.4, -0.12], hipL: [-0.45, 0.25, 0.28], kneeL: [0.6], hipR: [0.15, 0, -0.05] } },
  // a hand clawed over the face, head tipped back
  { n: 'claw', turn: 0.2, R: A(JH.face, [1, -0.2, 0.3]), L: A([0.35, -0.9, 0.1], [0, -1, -1]),
    j: { spine: [-0.25, -0.1, 0], head: [-0.3, 0, 0], hipL: [-0.1, 0, 0.1], hipR: [0.1, 0, -0.08] } },
  // a deep bow, one hand across the waist, the other tucked behind
  { n: 'bow', turn: 0, R: A([-0.5, -0.35, 0.35], [1, -0.4, -0.3]), L: A([-0.3, -0.62, -0.3], [1, -0.5, -0.2]),
    j: { spine: [0.65, 0, 0], head: [-0.15, 0, 0], hipR: [0.12, 0, 0], hipL: [-0.1, 0, 0] } },
  // one arm thrown straight out, the other hand at the brow, legs crossed
  { n: 'spin', turn: 0.5, L: A(JH.out, JE.low), R: A(JH.brow, [1, 0, 0.5]),
    j: { spine: [-0.08, -0.2, -0.08], head: [0, 0.6, 0], hipR: [-0.05, 0, 0.18], hipL: [0.05, 0, -0.04], kneeL: [0.1] } },
  // both hands out like pistols, hips cocked
  { n: 'guns', turn: -0.35, L: A([0.5, 0.15, 0.85], JE.down), R: A([0.35, -0.05, 0.93], JE.down),
    j: { hips: [0, 0, -0.1], spine: [-0.12, 0.2, 0.18], head: [0, 0.2, 0.15], hipR: [-0.25, 0, -0.1], kneeR: [0.4], hipL: [0.05, 0, 0.1] } },
  // a deep lunge, torso twisted back round, one arm overhead
  { n: 'twist', turn: -0.7, R: A([0.25, 0.95, 0.15], [1, 0, 0]), L: A([0.35, -0.6, -0.7], JE.low),
    j: { spine: [0.12, 0.75, 0], head: [-0.1, -0.5, 0], hipL: [-1.15, 0, 0.18], kneeL: [1.35], hipR: [0.55, 0, -0.08], kneeR: [0.45], footR: [0.3] } },
  // a statue's lean: weight on one leg, a hand behind the head, the other on the hip
  { n: 'statue', turn: 0.25, L: A(JH.back, JE.outUp), R: A(JH.hip, JE.back),
    j: { hips: [0, 0, 0.15], spine: [0, 0.1, -0.3], chest: [0, 0, -0.1], head: [0.1, -0.2, 0.2], hipR: [-0.15, 0, 0], kneeR: [0.35], footR: [0.3], hipL: [0, 0, -0.1] } },
  // down on one knee, an elbow on the other, chin on the hand
  { n: 'think', turn: 0.4, L: A(JH.chin, [0.2, -1, 0.4]), R: A([0.05, -0.65, 0.55], [1, -0.5, -0.5]),
    j: { spine: [0.35, 0.25, 0], head: [-0.1, 0.2, 0], hipL: [-1.5, 0, 0.12], kneeL: [1.55], hipR: [0.05, 0, -0.1], kneeR: [2.25], footR: [-0.5] } },
  // both arms up in a V, back arched, face to the sky
  { n: 'vee', turn: 0, L: A([0.45, 0.88, 0.1], [1, 0, 0]), R: A([0.45, 0.88, 0.1], [1, 0, 0]),
    j: { spine: [-0.3, 0, 0], chest: [-0.1, 0, 0], head: [-0.4, 0, 0], hipR: [0.35, 0, -0.05], kneeR: [0.4], footR: [0.7] } },
  // a low wide squat, hands on knees, glaring up
  { n: 'squat', turn: 0.15, L: A([0.22, -0.38, 0.75], [1, -0.3, 0]), R: A([0.22, -0.38, 0.75], [1, -0.3, 0]),
    j: { spine: [0.55, 0, 0], head: [-0.65, 0, 0], hipL: [-1.25, 0.25, 0.45], kneeL: [1.95], hipR: [-1.25, -0.25, -0.45], kneeR: [1.95] } },
  // tugging a cuff, head cocked
  { n: 'cuff', turn: 0.5, L: A([-0.5, -0.2, 0.5], [1, -0.6, 0]), R: A([-0.42, -0.05, 0.58], [1, -0.6, 0]),
    j: { hips: [0, 0, -0.06], spine: [0.1, -0.35, 0.1], head: [0.25, 0.3, 0.15], hipL: [-0.12, 0, 0.08], kneeL: [0.2] } },
  // arms folded, chin up, a cold look down
  { n: 'fold', turn: -0.45, L: A([-0.48, -0.12, 0.42], [1, -0.5, 0]), R: A([-0.45, -0.04, 0.45], [1, -0.5, 0]),
    j: { spine: [-0.12, -0.25, 0], head: [-0.22, 0.4, 0], hipL: [-0.2, 0, 0.08], kneeL: [0.3], hipR: [0.02, 0, -0.1] } },
  // back to the viewer, looking over the shoulder, thumb jabbed back
  { n: 'over', turn: 2.6, L: A(JH.hip, JE.back), R: A([0.35, 0.25, -0.9], [0, -1, 0.3]),
    j: { spine: [-0.05, 0.55, 0], head: [0.05, 0.85, 0.1], hipR: [-0.15, 0, -0.06], kneeR: [0.3] } },
  // a hero landing: one knee down, a fist to the ground, the other arm swept back
  { n: 'land', turn: 0.3, R: A([0.12, -1, 0.22], [1, 0, -0.4]), L: A([0.4, 0.5, -0.75], JE.low),
    j: { spine: [0.6, 0, 0], head: [-0.5, 0, 0], hipL: [-1.4, 0, 0.3], kneeL: [1.9], hipR: [0.4, 0, -0.15], kneeR: [1.6], footR: [-0.4] } }
].map(d => JPIK.build(d));

/* ---------- what the Stand does meanwhile: filled in by standposes.js, once every Stand is there ---------- */
const JP_STAND = [], JP_FLOAT = [];

/* a quick rng from a seed, so everyone sees the same small variations */
function jpRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function jpVary(J, seed) {
  const r = jpRng(seed), o = {};
  for (const k in J) o[k] = J[k].map(v => Math.abs(v) > 0.04 ? v + (r() - 0.5) * 0.12 : v);
  return o;
}
const jpBack = x => { const c = 1.9, k = x - 1; return 1 + (c + 1) * k * k * k + c * k * k; };   // snaps past and settles

/* ---------- the menacing letters that drift up round a pose (drawn, not typed) ---------- */
const JPM = {
  tex: null, list: [],
  texture() {
    if (this.tex) return this.tex;
    this.tex = Tex.make(128, 128, (g, w, h) => {
      g.save(); g.translate(64, 66); g.transform(1, 0, -0.22, 1, 0, 0); g.translate(-64, -66);
      const strokes = gg => {
        gg.beginPath(); gg.moveTo(26, 36); gg.lineTo(90, 36); gg.lineTo(90, 100); gg.lineTo(26, 100); gg.stroke();
        gg.beginPath(); gg.moveTo(98, 12); gg.lineTo(104, 28); gg.stroke();
        gg.beginPath(); gg.moveTo(112, 8); gg.lineTo(118, 24); gg.stroke();
      };
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = '#140818'; g.lineWidth = 24; strokes(g);
      const gr = g.createLinearGradient(0, 10, 0, 110); gr.addColorStop(0, '#e48bff'); gr.addColorStop(1, '#7b2fc4');
      g.strokeStyle = gr; g.lineWidth = 13; strokes(g);
      g.restore();
    });
    return this.tex;
  },
  spawn(p, n) {
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.texture(), transparent: true, depthWrite: false, opacity: 0 }));
      const a = rand(0, TAU), r = rand(0.75, 1.25), sz = rand(0.32, 0.55);
      s.position.set(p.x + Math.cos(a) * r, p.y + rand(0.6, 2.1), p.z + Math.sin(a) * r); s.scale.setScalar(sz);
      R.scene.add(s); this.list.push({ s, t: 0, life: rand(1.6, 2.2), vx: rand(-0.12, 0.12), vy: rand(0.3, 0.5), sz });
    }
  },
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const m = this.list[i]; m.t += dt;
      const k = m.t / m.life;
      m.s.position.x += m.vx * dt; m.s.position.y += m.vy * dt;
      // fades in, holds, fades out (slowly: nothing flickers)
      m.s.material.opacity = 0.95 * Math.min(1, m.t / 0.3) * Math.min(1, (1 - k) / 0.35);
      m.s.scale.setScalar(m.sz * (0.85 + 0.15 * Math.min(1, m.t / 0.3)));
      if (k >= 1) { R.scene.remove(m.s); m.s.material.dispose(); this.list.splice(i, 1); }
    }
  }
};

/* ---------- poses on a body ---------- */
const JPB = {
  /* lay pose J (blending from prev) onto Humanoid h standing at pos facing yaw */
  body(h, J, prev, t, turn, pos, yaw) {
    const k = jpBack(clamp(t / 0.3, 0, 1));
    h.resetPose(); h.blend(prev || {}, J, k);
    const j = h.j;
    j.spine.rotation.z += Math.sin(t * 1.1) * 0.012;
    h.breathe(t, 0.7);
    h.root.position.copy(pos); h.root.rotation.set(0, yaw + Math.PI + turn * Math.min(1, k), 0);
    this.ground(h, pos.y);
  },
  /* the lowest foot, knee or hand rests on the floor */
  _v: null,
  ground(h, y0) {
    const v = this._v || (this._v = V3()), j = h.j;
    h.root.updateMatrixWorld(true);
    let lo = Infinity;
    for (const [n, d] of [['footL', 0.08], ['footR', 0.08], ['kneeL', 0.065], ['kneeR', 0.065], ['handL', 0.045], ['handR', 0.045]]) {
      if (!j[n]) continue; j[n].getWorldPosition(v); lo = Math.min(lo, v.y - d);
    }
    if (Number.isFinite(lo)) { h.root.position.y += y0 - lo; h.root.updateMatrixWorld(true); }
  },
  place(m, spot, snap, dt, S) {
    if (!S.sp || snap) S.sp = spot.p.clone(); else S.sp.lerp(spot.p, 1 - Math.exp(-7 * dt));
    m.root.position.copy(S.sp);
    m.root.rotation.order = 'YXZ';
    if (snap || S.syaw == null) S.syaw = spot.yaw; else S.syaw = dampAngle(S.syaw, spot.yaw, 7, dt);
    m.root.rotation.set(spot.tx, S.syaw, spot.tz);
    // tilts and tumbles turn about the middle of the body, not its feet
    if (spot.tx || spot.tz) { const c = V3(0, 0.9, 0), o = c.clone().applyEuler(m.root.rotation); m.root.position.add(c.sub(o)); }
  },
  unplace(m) { if (m && m.root) { m.root.rotation.order = 'XYZ'; m.root.rotation.x = 0; m.root.rotation.z = 0; } }
};

/* ---------- your pose ---------- */
const JPose = {
  s: null, cd: 0, last: -1, lastS: -1, n: 0, body: null, bodyKey: '', fxT: 0,
  pick(len, last) { let i = Math.floor(Math.random() * len); if (len > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (len - 1))) % len; return i; },
  can() {
    const P = Player;
    if (!Game.fps || !P.enabled || P.downed || P.out || P.camLock || UI.menuOpen) return false;
    if (typeof OpenWorld !== 'undefined' && OpenWorld.car) return false;
    if (typeof Sea !== 'undefined' && Sea.swimming) return false;
    if (StandCtl.summoned) {
      if (StandCtl.act) return false;
      const K = StandCtl.kit && StandCtl.kit();
      if (K && (K.act || (K.iframes && K.iframes()))) return false;
    }
    return true;
  },
  ensureBody() {
    const ap = Save.data.ap || DEFAULT_AP, key = JSON.stringify(ap) + (Player.masked ? '|m' : '');
    if (!this.body || this.bodyKey !== key) {
      if (this.body) { if (this.body.root.parent) this.body.root.parent.remove(this.body.root); this.body.dispose(); }
      this.body = makePlayerAvatar(ap, {}); this.bodyKey = key;
      if (Player.masked && typeof maskTextureFromURL === 'function') maskTextureFromURL(Save.data.maskImg || null).then(t => { if (this.body && this.bodyKey === key) applyMask(this.body, t); }).catch(() => { });
    }
    if (this.body.root.parent !== R.scene) R.scene.add(this.body.root);
    this.body.root.visible = true;
    return this.body;
  },
  /* a stand pose for whatever Stand is out (sets S.si / S.smir) */
  standPick(S) { JPB.choose(S, StandCtl.model); },
  start() {
    const prevS = this.s, S = this.s = {
      on: true, t: 0, n: ++this.n, pi: 0, mir: false, seed: (Math.random() * 1e9) | 0, si: -1, smir: false, sseed: 0,
      yaw: prevS ? prevS.yaw : Player.yaw, pitch: prevS ? prevS.pitch : Player.pitch,
      orb: prevS ? prevS.orb : 0, mo: prevS ? prevS.mo : 0, mp: prevS ? prevS.mp : 0, side: prevS ? prevS.side : (Math.random() < 0.5 ? -1 : 1), sd: prevS ? prevS.sd : null, cl: prevS ? prevS.cl : null,
      prev: prevS ? prevS.cur : null, sprev: prevS ? prevS.scur : null, st: 0, sp: prevS ? prevS.sp : null, syaw: prevS ? prevS.syaw : null,
      cam0: prevS ? null : { p: R.camera.position.clone(), q: R.camera.quaternion.clone() }, hp: Player.hp, spot: { p: V3(), yaw: 0, tx: 0, tz: 0 }
    };
    S.pi = this.last = this.pick(JP_POSES.length, this.last);
    S.mir = Math.random() < 0.5;
    const D = JP_POSES[S.pi];
    S.J = jpVary(S.mir ? JPIK.mirror(D.J) : D.J, S.seed); S.turn = (D.turn || 0) * (S.mir ? -1 : 1);
    S.model = StandCtl.summoned ? StandCtl.model : null;
    if (S.model) {
      const g = S.model.root, p = g.position; if (!S.sp && g.visible && p.distanceTo(Player.pos) < 4) { S.sp = p.clone(); S.syaw = g.rotation.y; }   // it glides over from where it was
      this.standPick(S); this.standTarget(S); S.model._pz = S;
    }
    this.cd = JP_CD;
    document.body.classList.add('jjPose');
    // the snap into place
    Sfx.whoosh(); Sfx.tone({ freq: 98, to: 73, type: 'sawtooth', gain: 0.07, dur: 0.6 }); Sfx.tone({ freq: 392, to: 370, type: 'triangle', gain: 0.035, dur: 0.4 });
    JPM.spawn(Player.pos, 3); this.fxT = 0.35;
  },
  standTarget(S) { JPB.target(S, StandCtl.model); },
  end() {
    const S = this.s; if (!S) return;
    this.s = null;
    JPB.undress(); if (this.body) this.body.root.visible = false;
    if (StandCtl.model) { StandCtl.model._pz = null; JPB.unplace(StandCtl.model); }
    document.body.classList.remove('jjPose');
  },
  /* anything that isn't standing still ends the pose */
  quit() {
    const I = Input, P = Player;
    if (!P.enabled || P.downed || P.out || P.camLock || !Game.fps) return true;
    if (typeof OpenWorld !== 'undefined' && OpenWorld.car) return true;
    if (P.hp < this.s.hp - 0.01) return true;
    this.s.hp = P.hp;
    for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyC']) if (I.held(k)) return true;
    for (const k of ['KeyE', 'Grab', 'KeyQ', 'KeyF', 'Ability1', 'Ability2', 'Ability3', 'Ability4', 'Util1', 'Util2', 'Util3', 'KeyX', 'Digit1', 'Digit2', 'Digit3', 'Digit4']) if (I.pressed(k)) return true;
    if (I.mouse.l) return true;
    return false;
  },
  pre(dt) {
    if (this.cd > 0) this.cd -= dt;
    if (this.s && this.quit()) this.end();
    if (Input.pressed('Pose') && this.cd <= 0 && this.can()) this.start();
  },
  post(dt, y0, p0) {
    JPM.update(dt);
    const S = this.s; if (!S) return;
    // the mouse swings the camera round you instead of turning you
    const dy = Player.yaw - y0, dp = Player.pitch - p0;
    Player.yaw = y0; Player.pitch = p0;
    S.mo += dy; S.mp = clamp(S.mp + dp, -0.5, 0.9);
    S.t += dt; S.st += dt;
    S.orb += dt * 0.06;
    const pos = Player.pos, b = this.ensureBody();
    JPB.body(b, S.J, S.prev, S.t, S.turn, pos, S.yaw);
    JPB.dress(b, S.t, dt);
    S.cur = S.J;
    // the Stand: posing too, and straight into it if it was summoned mid-pose
    const m = StandCtl.summoned ? StandCtl.model : null;
    if (m) {
      let snap = !S.sp;
      if (m !== S.model) {
        // summoned mid-pose: it arrives already posed, already in place
        this.standPick(S); this.standTarget(S);
        S.model = m; S.st = 1; S.sprev = null; snap = true;
      }
      m._pz = S;
      if (snap) StandCtl.poseModel(m, 0, StandCtl.t);
      JPB.finish(m, S, b, pos, S.yaw, dt, snap);
    } else if (S.model) { S.model = null; S.si = -1; S.sp = null; S.syaw = null; S.SJ = S.D = null; }
    this.camera(dt, m);
    if ((this.fxT -= dt) <= 0) { this.fxT = S.t < 2.5 ? rand(0.3, 0.45) : rand(0.8, 1.2); JPM.spawn(pos, 1 + (Math.random() < 0.5 ? 1 : 0)); }
  },
  camera(dt, m) {
    const S = this.s, pos = Player.pos;
    const look = V3(pos.x, pos.y + 0.95, pos.z);
    let dist = 3.1;
    if (m && !JPB.WORN[m.kind]) {
      // both of you in the picture: the higher or further off the Stand is, the further back the camera sits
      const q = m.root.position, fr = Math.hypot(q.x - pos.x, q.z - pos.z), far = fr > 4 ? 0 : fr, big = m.kind === 'sm', tall = { walker: 2.3, d13: 2.7, vc: 2, mih: 2.4, gd: 2.2 }[m.kind] || (m.hum ? 2 : 0.5), hi = big ? 3.1 : fr > 4 ? 2 : Math.max(1.9, q.y - pos.y + (S.fl && Math.abs(S.fl.tz) > 2.4 ? 0.1 : tall));
      if (far && !big) look.lerp(V3(q.x, look.y, q.z), 0.34); look.y = pos.y + Math.min(1.75, hi * 0.5 + 0.05);
      dist = big ? 4.8 : clamp(3.1 + (hi - 1.9) * 1.25 + Math.max(0, far - 0.7) * 0.6 - (m.kind === 'sxp' ? 0.6 : 0), 2.5, 6.4);
      if (S.cl && !S.cam0) { const k = 1 - Math.exp(-dt * 4); look.copy(S.cl.p.lerp(look, k)); dist = S.cl.d += (dist - S.cl.d) * k; } else S.cl = { p: look.clone(), d: dist };
    } else S.cl = null;
    // stand on whichever side shows the two of you apart
    if (m && S.D && S.D !== S.sideD && S.fl && !S.fl.at) { S.sideD = S.D; const sep = s => Math.abs((S.fl.x || 0) * Math.cos(0.55) + (S.fl.f || 0) * Math.sin(0.55) * s), a = sep(1) - sep(-1); if (Math.abs(a) > 0.05) S.side = a > 0 ? 1 : -1; }
    S.sd = S.sd == null ? S.side : damp(S.sd, S.side, 3, dt);
    const ang = S.yaw + S.sd * 0.55 + S.orb - S.mo, el = clamp(-0.05 + S.mp * 0.9, -0.25, 1.0);
    const dir = V3(-Math.sin(ang) * Math.cos(el), Math.sin(el), -Math.cos(ang) * Math.cos(el));
    const hit = G3.wall(look, dir, dist);
    if (hit < dist) dist = Math.max(0.7, hit - 0.25);
    const cp = look.clone().addScaledVector(dir, dist);
    const cam = R.camera;
    cam.position.copy(cp); cam.lookAt(look);
    // eases out of your eyes on the way in
    if (S.cam0) {
      const k = smooth(clamp(S.t / 0.45, 0, 1));
      if (k >= 1) S.cam0 = null;
      else { cam.position.lerpVectors(S.cam0.p, cp, k); const q = cam.quaternion.clone(); cam.quaternion.copy(S.cam0.q).slerp(q, k); }
    }
  },
  presence() {
    const S = this.s; if (!S) return 0;
    return [S.n, S.pi, S.mir ? 1 : 0, S.si, S.smir ? 1 : 0, S.seed % 1000000, S.sseed % 1000000, +S.yaw.toFixed(2)];
  }
};

/* ---------- wiring ---------- */
(function () {
  if (typeof Binds !== 'undefined' && !Binds.byId.Pose) {
    const a = { id: 'Pose', label: 'Strike a JoJo pose', def: 'KeyP', group: 'Other' };
    Binds.A.push(a); Binds.byId.Pose = a; Binds.ids.add('Pose'); Binds._map = null; Binds._src = undefined;
  }
  const st = document.createElement('style');
  st.textContent = 'body.jjPose #xhair{visibility:hidden}';
  document.head.appendChild(st);

  const gf0 = Game.frame;
  Game.frame = function (dt) {
    try { JPose.pre(dt); } catch (e) { console.error(e); JPose.end(); }
    const y0 = Player.yaw, p0 = Player.pitch;
    const r = gf0.apply(this, arguments);
    try { JPose.post(dt, y0, p0); } catch (e) { console.error(e); JPose.end(); }
    return r;
  };
  // your own screen-space hands hide while the camera is outside you
  const rr0 = R.render;
  R.render = function () {
    if (!JPose.s) return rr0.apply(this, arguments);
    const v = this.vmOn; this.vmOn = false;
    // a longer lens for the portrait, for this picture only
    const cam = this.camera, f0 = cam.fov, S = JPose.s, k = S.cam0 ? smooth(clamp(S.t / 0.45, 0, 1)) : 1;
    cam.fov = f0 + (Math.min(f0, 47) - f0) * k; cam.updateProjectionMatrix();
    try { return rr0.apply(this, arguments); } finally { this.vmOn = v; cam.fov = f0; cam.updateProjectionMatrix(); }
  };
  // a posing Stand takes its pose instead of its usual one
  const pm0 = StandCtl.poseModel;
  StandCtl.poseModel = function (m, act, t) {
    const S = m && m._pz;
    if (S && S.D && JPB.stand(m, S)) return;
    return pm0.apply(this, arguments);
  };
  const dsm0 = StandCtl.desummon;
  StandCtl.desummon = function () { if (this.model) { this.model._pz = null; JPB.unplace(this.model); } return dsm0.apply(this, arguments); };
  // tell everyone
  const pr0 = SK.presence;
  SK.presence = function () { const X = pr0.apply(this, arguments); const pz = JPose.presence(); if (pz) X.pz = pz; return X; };

  /* other players' poses */
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const X = this.X || {}, a = X.pz;
    const ok = Array.isArray(a) && a.length >= 8 && a.every(Number.isFinite) && JP_POSES[a[1] | 0] && this.st === 0;
    let S = this._jp;
    if (!ok) {
      if (S) { if (S.model) { S.model._pz = null; JPB.unplace(S.model); } this._jp = null; }
      return rpu0.apply(this, arguments);
    }
    if (!S || S.n !== a[0]) {
      const old = S;
      S = this._jp = { n: a[0], t: 0, st: 0, prev: old ? old.J : null, sprev: old ? old.SJ : null, sp: old ? old.sp : null, syaw: old ? old.syaw : null, spot: { p: V3(), yaw: 0, tx: 0, tz: 0 }, fxT: 0, model: old ? old.model : null, si: -1 };
      const D = JP_POSES[a[1] | 0], mir = !!a[2];
      S.J = jpVary(mir ? JPIK.mirror(D.J) : D.J, a[5] | 0); S.turn = (D.turn || 0) * (mir ? -1 : 1);
      S.yaw = a[7];
      JPM.spawn(this.pos, 3);
    }
    // the Stand's pose (also when it shows up mid-pose)
    const si = a[3] | 0, m = this.stand;
    if (m && JPB.spec(m, si)) {
      if (S.si !== si || S.model !== m) {
        const here = this._jpM === m, fresh = S.model !== m && !here; if (here && !S.sp && m.root.visible) { S.sp = m.root.position.clone(); S.syaw = m.root.rotation.y; }
        S.si = si; S.model = m; S.snap = fresh || !S.sp; S.smir = !!a[4]; S.sseed = a[6] | 0; JPB.target(S, m); if (fresh) S.st = 1;
      }
      m._pz = S;
    } else if (S.model) { S.model._pz = null; JPB.unplace(S.model); S.model = null; S.si = -1; S.sp = null; }
    const r = rpu0.apply(this, arguments);
    S.t += dt; S.st += dt;
    if (this.gun && this.gun.group) this.gun.group.visible = false;
    if ((S.fxT -= dt) <= 0) { S.fxT = S.t < 2.5 ? rand(0.3, 0.45) : rand(0.8, 1.2); JPM.spawn(this.pos, 1); }
    return r;
  };
})();
