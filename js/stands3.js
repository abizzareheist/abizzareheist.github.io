'use strict';
/* =====================================================================
   stands3.js: shared pieces for Hermit Purple, The Hand and White Snake.
     G3     everyone a move can reach (people, cops and other players)
            and what it does to them: hurt, hold up, drag, let go, erase
     Fist5  Stands without a body to punch with use your own fists, and
            get a fifth hit on the chain
     Vine   a purple thorny vine between two points, rebuilt each frame
     Pose3  smooth pose blending for the new humanoid Stands
   ===================================================================== */
const P_G3 = 31;   // a player held by one of these moves (their side poses them by code)

const G3 = {
  me() { return typeof SK !== 'undefined' ? SK.me() : null; },
  isP(x) { return !!(x && x.isPlayer); },
  /* NPCs plus other players, as NPC-like things */
  all() {
    const out = [];
    for (const e of Enemies.list) if (!e.dead && !e._erased) out.push(e);
    if (typeof PT !== 'undefined') for (const t of PT.list()) if (!t.dead) out.push(t);
    return out;
  },
  chest(x) { return x.chestPos(); },
  head(x) { return x.headPos ? x.headPos() : x.chestPos().add(V3(0, 0.45, 0)); },
  /* in front of me: range, cone (dot) and a clear line */
  cone(range, dot = 0.5, o = {}) {
    const f = StandCtl.fwd(), P = Player.pos, eye = R.camera.position, out = [];
    for (const x of this.all()) {
      const d = x.pos.clone().sub(P); if (Math.abs(d.y) > (o.dy || 1.9)) continue; d.y = 0; const L = d.length();
      if (L > range || (L > 0.9 && d.normalize().dot(f) < dot)) continue;
      if (typeof losShort === 'function' ? !losShort(eye, this.chest(x)) : !losClear(eye, this.chest(x))) continue;
      out.push(x);
    }
    out.sort((a, b) => a.pos.distanceToSquared(P) - b.pos.distanceToSquared(P));
    return out;
  },
  /* the first one along where I'm aiming (a rope or a beam): up to range, within width of the line */
  ray(range, width = 0.6) {
    const eye = R.camera.position.clone(), fw = Player.forward();
    const wall = this.wall(eye, fw, range);
    let best = null, bt = 1e9;
    for (const x of this.all()) {
      const c = this.chest(x), v = c.clone().sub(eye), t = v.dot(fw);
      if (t < 0.3 || t > wall + 0.3 || t > range) continue;
      const off = v.addScaledVector(fw, -t).length();
      if (off > width + (t > 8 ? 0.25 : 0)) continue;
      if (t < bt) { bt = t; best = x; }
    }
    return { x: best, t: best ? bt : wall, point: best ? this.chest(best) : eye.clone().addScaledVector(fw, wall), wall: !best && wall < range };
  },
  /* how far until a wall, a post or a car along a line */
  wall(o, d, max) {
    const W = World.cur; let t = max; if (!W) return t;
    const mid = o.clone().addScaledVector(d, max / 2), near = W.grid ? W.grid.near(mid.x, mid.z, max / 2 + 2) : W.boxes;
    for (const b of near) { if (b.noBullet && !b.car) continue; const h = rayBox(o, d, b, t); if (h < t) t = h; }
    return t;
  },
  near(p, r) { return this.all().filter(x => x.pos.distanceTo(p) < r); },
  /* damage. o: stun, dir, force, push, kind, erase (dies → vanishes) */
  hurt(x, d, o = {}) {
    if (!x || x.dead || !(d > 0)) return;
    if (this.isP(x)) {
      if (o.erase && d >= 999) { Coop.hit(x.rp, 999, 'erase', {}); Coop.emit('fx', { k: 'h3x', p: x.peer }); Erase.player(x.rp); return; }
      PT.damage(x, d * Player.dmgMul, { stun: o.stun, dir: o.dir, force: o.force, push: o.push });
      return;
    }
    Combat.damageEnemy(x, d * Player.dmgMul, { dir: o.dir, force: o.force, stun: o.stun, push: o.push, byMe: true, kind: o.kind });
    if (x.dead && o.erase) Erase.npc(x);
  },
  stun(x, s) {
    if (!x || x.dead) return;
    if (this.isP(x)) { PT.send(x, { st: +s.toFixed(2) }); return; }
    x.stun = Math.max(x.stun || 0, s);
  },
  /* hold them at p (feet), facing yaw (NPC convention: +z at 0). Call every frame while it lasts */
  hold(x, p, yaw, dur = 1, pc = 'choke') {
    if (!x || x.dead) return;
    if (this.isP(x)) {
      const s = PT.st(x);
      if (s.pose !== P_G3) PT.setPose(x, s, P_G3, dur, pc);
      s.pd = Math.max(s.pd, s.pt + 0.4);
      s.hold = { p: p.clone(), yaw, at: SK.t };
      return;
    }
    if (x.remote) return;
    const s = ES.get(x);
    if (s.pose !== P_GRAB || s.grabBy !== 'g3') { ES.setPose(x, s, P_GRAB, dur); s.grabBy = 'g3'; }
    s.pd = Math.max(s.pd, s.pt + 0.4);
    s.hold = { p: p.clone(), yaw, at: SK.t };
  },
  held(x) {
    if (!x) return false;
    const s = this.isP(x) ? x.sx : x.sx;
    return !!(s && (s.pose === P_G3 || (s.pose === P_GRAB && s.grabBy === 'g3')));
  },
  /* let go: o.stun, o.kb (a velocity: they fly) */
  release(x, o = {}) {
    if (!x) return;
    if (this.isP(x)) {
      const s = PT.st(x);
      if (o.kb) PT.launch(x, s, o.kb);
      else { PT.endPose(x, s); if (o.stun) PT.send(x, { st: +o.stun.toFixed(2) }); }
      return;
    }
    if (x.remote) return;
    const s = ES.get(x);
    if (s.pose === P_GRAB && s.grabBy === 'g3') { s.dots = s.dots.filter(d => !d.choke); s.grabBy = null; if (o.kb) { ES.clearPose(x, s); s.pose = 0; } else ES.endPose(x, s); }
    if (x.dead) return;
    if (o.kb) {
      const k = o.kb.clone(), fl = V3(k.x, 0, k.z), sp = fl.length(); fl.normalize();
      if (x.knockDown) x.knockDown(fl, sp, { up: Math.max(1.5, k.y), dur: rand(1.6, 2.4), from: Player.pos.clone(), flee: true });
      else { ES.clearPose(x, s); ES.startRag(x, s, k, P_THROWN); s.pd = 2.4; }
    } else if (o.stun) x.stun = Math.max(x.stun || 0, o.stun);
  },
  /* a drain while they're held: the NPC side counts it, the player side sends it in chunks */
  drain(x, total, dur) {
    if (!x || x.dead) return;
    if (this.isP(x)) { const s = PT.st(x); s.dots.push({ dps: total / dur * Player.dmgMul, t: dur, acc: 0, choke: true }); return; }
    if (x.remote) { Combat.damageEnemy(x, total * Player.dmgMul, { stun: dur }); return; }
    const s = ES.get(x); ES.addDot(s, total * Player.dmgMul, dur, this.me(), { choke: true });
  },
  /* drop them somewhere right away (The Hand closing the gap) */
  put(x, p, yaw) {
    if (!x || x.dead) return;
    if (this.isP(x)) {
      x.rp._ovr = { p: p.clone(), yaw: yaw + Math.PI, until: performance.now() + 250 };
      PT.send(x, { h: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +(yaw + Math.PI).toFixed(2)], st: 0.5 });
      return;
    }
    if (x.remote) return;
    x.pos.copy(p); x.vel && x.vel.set(0, 0, 0); if (yaw != null) x.yaw = yaw;
    Phys.resolve(x, Phys.boxes()); x.place && x.place();
  },
  /* yaw for an NPC to face me from p */
  faceMe(p) { return Math.atan2(Player.pos.x - p.x, Player.pos.z - p.z); },
  /* a point in front of me, on the floor */
  front(dist, side = 0) {
    const f = StandCtl.fwd(), r = SK.right(f), p = Player.pos.clone().addScaledVector(f, dist).addScaledVector(r, side);
    const fy = floorUnder(p.clone().add(V3(0, 1, 0))); p.y = Math.abs(fy - Player.pos.y) < 1.2 ? fy : Player.pos.y;
    return p;
  },
  /* the camera-space point where my right hand is, in the world */
  hand(side = 1, fwdK = 0.45) {
    const cam = R.camera, q = cam.quaternion;
    return V3(side * 0.22, -0.2, -fwdK).applyQuaternion(q).add(cam.position);
  }
};

/* ---------------- erased: no body, nothing left ---------------- */
const Erase = {
  fx(p, r = 0.9) {
    Perf.init();
    // a thin bright slice that closes up, and a few square flecks
    const m = new THREE.Mesh(Perf.unit.ring, new THREE.MeshBasicMaterial({ color: '#7fe8ff', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.copy(p); m.lookAt(R.camera.position);
    const e = FX.add(m, 0.35, (e) => { const k = e.t / e.life; e.obj.scale.set(r * (1 - k * 0.9), r * 1.6 * (1 - k), 1); e.obj.material.opacity = 0.9 * (1 - k); });
    e.own = true;
    FX.particles(p, 14, FX.geo.chunk, FX.mat('#bff6ff', true), 2.5, 0.35, 0);
    Sfx.tone({ freq: 1800, to: 300, type: 'sine', gain: 0.08, dur: 0.18 });
  },
  npc(e) {
    if (!e || e._erased) return; e._erased = true;
    this.fx(e.chestPos(), 1.1);
    e.root.visible = false; if (e.bar && e.bar.g) e.bar.g.visible = false;
    e.deadT = Math.max(e.deadT || 0, 9);
    if (e.rag) e.rag.sleep = true;
  },
  players: new Map(),
  player(rp) { if (!rp) return; this.players.set(rp.peer, performance.now() + 9000); this.fx(Coop.chest(rp), 1.1); },
  meUntil: 0,
  tick() {
    const now = performance.now();
    if (typeof Coop !== 'undefined' && Coop.remotes) for (const [peer, until] of this.players) {
      const rp = Coop.remotes.get(peer);
      if (!rp || now > until || (!rp.dn && rp.hp > 0 && now > until - 8000)) { if (!rp || now > until) this.players.delete(peer); continue; }
      rp.root.visible = false; if (rp.stand) rp.stand.root.visible = false;
      if (rp._rag && rp._rag.root) rp._rag.root.visible = false;
    }
  }
};

/* ---------------- five-hit fists for Stands without arms ---------------- */
const FIST_CHAIN5 = [
  { kind: 'jab', side: -1, dur: 0.24, at: 0.36, cd: 0.27, dmg: 10 },
  { kind: 'cross', side: 1, dur: 0.27, at: 0.38, cd: 0.3, dmg: 12 },
  { kind: 'hook', side: -1, dur: 0.31, at: 0.42, cd: 0.33, dmg: 13 },
  { kind: 'body', side: 1, dur: 0.3, at: 0.4, cd: 0.33, dmg: 14 },
  { kind: 'upper', side: -1, dur: 0.44, at: 0.45, cd: 0.62, dmg: 21, fin: true }
];
FIST_CHAIN5.forEach((m, i) => { const nx = FIST_CHAIN5[i + 1]; m.stun = m.fin ? 0.5 : +(m.cd + nx.dur * nx.at + 0.14).toFixed(2); });
const Fist5 = {
  _four: null,
  /* run the fist chain on the Stand's own-arms view model */
  update(dt, control) {
    const P = Player, vm = StandCtl.vm; if (!vm || !vm.R || !vm.L) return;
    if (!this._four) this._four = FIST_CHAIN.slice();
    const fvm = P.fvm, slot = P.slot;
    FIST_CHAIN.length = 0; FIST_CHAIN.push(...FIST_CHAIN5);
    P.fvm = vm; if (P.drawT < 1) P.drawT = 1;
    try { P.updateFists(dt, Math.hypot(P.vel.x, P.vel.z), control); }
    finally { FIST_CHAIN.length = 0; FIST_CHAIN.push(...this._four); P.fvm = fvm; P.slot = slot; }
  },
  busy() { const F = Player.fist; return F.t > 0; },
  reset() { const F = Player.fist; F.n = 0; F.t = 0; F.buf = 0; F.mv = null; }
};

/* ---------------- a purple thorny vine ---------------- */
const VineK = {
  _m: null,
  mats() {
    if (this._m) return this._m;
    const tex = Tex.make(64, 256, (g, w, h) => {
      g.fillStyle = '#7a3bb5'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(${40 + (y * 7) % 50},10,${70 + (y * 13) % 60},${0.25 + ((y * 31) % 10) / 40})`; g.fillRect(0, y, w, 1); }
      for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(210,160,255,0.35)'; g.lineWidth = 1; g.beginPath(); const x = (i * 37) % w, y = (i * 53) % h; g.moveTo(x, y); g.lineTo(x + 6, y + 14); g.stroke(); }
    }, { repeat: true });
    this._m = {
      vine: new THREE.MeshStandardMaterial({ color: '#9b5bd6', map: tex, roughness: 0.55, metalness: 0.05, emissive: '#4a1a78', emissiveIntensity: 0.35 }),
      thorn: new THREE.MeshStandardMaterial({ color: '#2e1240', roughness: 0.5, emissive: '#1a0628', emissiveIntensity: 0.3 }),
      thornGeo: Perf.shared(new THREE.ConeGeometry(0.009, 0.04, 4).translate(0, 0.02, 0))
    };
    return this._m;
  },
  /* a helix of n turns around an axis from a to b at radius r */
  helix(a, b, r, turns, n = 48, ph = 0) {
    const ax = b.clone().sub(a), L = ax.length(), u = ax.clone().normalize();
    const t1 = Math.abs(u.y) < 0.9 ? V3(0, 1, 0).cross(u).normalize() : V3(1, 0, 0).cross(u).normalize(), t2 = u.clone().cross(t1);
    const pts = [];
    for (let i = 0; i <= n; i++) { const k = i / n, a2 = ph + k * turns * TAU; pts.push(a.clone().addScaledVector(u, k * L).addScaledVector(t1, Math.cos(a2) * r).addScaledVector(t2, Math.sin(a2) * r)); }
    return pts;
  }
};
class Vine {
  constructor(parent, o = {}) {
    const M = VineK.mats();
    this.g = new THREE.Group(); (parent || R.scene).add(this.g);
    this.r = o.r || 0.016; this.n = o.thorns || 28; this.strands = o.strands || 2;
    this.tubes = []; for (let i = 0; i < this.strands; i++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), M.vine); m.frustumCulled = false; this.g.add(m); this.tubes.push(m); }
    this.thorns = new THREE.InstancedMesh(M.thornGeo, M.thorn, this.n); this.thorns.frustumCulled = false; this.g.add(this.thorns);
    this._d = new THREE.Object3D();
  }
  /* pts: the path. inward: thorns point at the axis (digging in) instead of out */
  setPath(pts, t = 0, o = {}) {
    if (pts.length < 2) { this.g.visible = false; return; }
    this.g.visible = true;
    const curve = new THREE.CatmullRomCurve3(pts), segs = Math.min(64, Math.max(8, pts.length * 2));
    const L = curve.getLength(), tw = o.twist != null ? o.twist : 9;
    for (let s = 0; s < this.strands; s++) {
      // each strand winds round the path
      const sp = [], n = segs;
      for (let i = 0; i <= n; i++) {
        const k = i / n, p = curve.getPointAt(k), tg = curve.getTangentAt(k);
        const n1 = Math.abs(tg.y) < 0.9 ? V3(0, 1, 0).cross(tg).normalize() : V3(1, 0, 0).cross(tg).normalize(), n2 = tg.clone().cross(n1);
        const a = k * L * tw + s * Math.PI + t * 1.5, rr = this.strands > 1 ? this.r * 0.9 : 0;
        sp.push(p.addScaledVector(n1, Math.cos(a) * rr).addScaledVector(n2, Math.sin(a) * rr));
      }
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), segs, this.r * (s ? 0.75 : 1), 5, false);
      this.tubes[s].geometry.dispose(); this.tubes[s].geometry = geo;
    }
    const d = this._d, cnt = Math.min(this.n, Math.max(2, Math.floor(L / 0.07)));
    for (let i = 0; i < this.n; i++) {
      if (i >= cnt) { d.scale.setScalar(0); d.updateMatrix(); this.thorns.setMatrixAt(i, d.matrix); continue; }
      const k = (i + 0.5) / cnt, p = curve.getPointAt(k), tg = curve.getTangentAt(k);
      const n1 = Math.abs(tg.y) < 0.9 ? V3(0, 1, 0).cross(tg).normalize() : V3(1, 0, 0).cross(tg).normalize();
      const a = i * 2.4, dir = n1.applyAxisAngle(tg, a);
      if (o.inward && o.center) { dir.copy(o.center).sub(p); dir.addScaledVector(tg, -dir.dot(tg)).normalize(); }
      d.position.copy(p).addScaledVector(dir, this.r * 0.8);
      d.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.clone().addScaledVector(tg, 0.35).normalize());
      d.scale.setScalar(o.inward ? 1.25 : 1); d.updateMatrix(); this.thorns.setMatrixAt(i, d.matrix);
    }
    this.thorns.instanceMatrix.needsUpdate = true;
  }
  /* a rope from a to b: k is how far it has reached (0..1), sag droops it, wob makes it whip */
  rope(a, b, t, k = 1, o = {}) {
    const n = 14, pts = [], end = a.clone().lerp(b, k), L = a.distanceTo(end), sag = (o.sag != null ? o.sag : 0.08) * L, wob = o.wob || 0;
    const side = V3(b.z - a.z, 0, a.x - b.x).normalize();
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = a.clone().lerp(end, u);
      p.y -= Math.sin(u * Math.PI) * sag;
      if (wob) p.addScaledVector(side, Math.sin(u * 9 - t * 18) * wob * Math.sin(u * Math.PI));
      pts.push(p);
    }
    this.setPath(pts, t, o);
  }
  set visible(v) { this.g.visible = v; }
  dispose() { if (this.g.parent) this.g.parent.remove(this.g); for (const m of this.tubes) m.geometry.dispose(); this.thorns.dispose(); }
}

/* ---------------- smooth pose blending for the new humanoid Stands ---------------- */
const Pose3 = {
  mir(P, s) { if (s > 0) return P; const o = {}; for (const k in P) { const v = P[k], k2 = k.endsWith('L') ? k.slice(0, -1) + 'R' : k.endsWith('R') ? k.slice(0, -1) + 'L' : k; o[k2] = [v[0] || 0, -(v[1] || 0), -(v[2] || 0)]; } return o; },
  apply(m, P, dt, rate = 16, breathe = false, t = 0) {
    const hum = m.hum; if (!hum) return;
    const cur = m._pp || (m._pp = {}), k = 1 - Math.exp(-rate * (dt || 1 / 60));
    const keys = new Set([...Object.keys(cur), ...Object.keys(P)]);
    for (const key of keys) { const a = cur[key] || (cur[key] = [0, 0, 0]), b = P[key] || [0, 0, 0]; for (let i = 0; i < 3; i++) a[i] = lerp(a[i], b[i] || 0, k); }
    hum.resetPose(); hum.set(cur);
    if (breathe) hum.breathe(t);
  },
  dt(m, t) { const d = clamp(m._lt != null ? t - m._lt : 1 / 60, 0, 0.1) || 1 / 60; m._lt = t; return d; }
};

{
  // the fourth punch of the five: a low straight to the body
  // (play.js draws unknown kinds as the uppercut, so teach it this one)
  const uf0 = Player.updateFists;
  Player.updateFists = function (dt, speed, control) {
    const r = uf0.apply(this, arguments);
    const F = this.fist, mv = F.mv, vm = this.fvm;
    if (mv && mv.kind === 'body' && F.t > 0 && vm) {
      const u = 1 - F.t / F.dur, ext = u < mv.at ? 1 - Math.pow(1 - u / mv.at, 3) : 1 - smooth((u - mv.at) / (1 - mv.at)), s = mv.side;
      const arm = s > 0 ? vm.R : vm.L;
      arm.arm.position.set(arm.base.x + this.sway.x - s * 0.1 * ext, arm.base.y - this.sway.y - 0.08 * ext, arm.base.z - 0.34 * ext);
      arm.arm.rotation.set(0.12 * ext, s * 0.3 * ext, s * 0.18 * ext);
    }
    return r;
  };
  // players killed by The Hand: nothing of them is left on anyone's screen
  const fx0 = Coop.onFx;
  Coop.onFx = function (m) {
    const d = (m && m.data) || {};
    if (d.k === 'h3x') { if (m.sameTab || !this.live()) return; if (d.p === this.me()) Erase.meUntil = performance.now() + 9000; else Erase.player(this.remotes.get(d.p)); return; }
    return fx0.apply(this, arguments);
  };
  const dm0 = Coop.onDmg;
  Coop.onDmg = function (m) {
    const d = (m && m.data) || {};
    if (d.k === 'erase') {
      if (m.sameTab || d.t !== this.me() || !this.live() || OpenWorld.downing) return;
      const rp = this.remotes.get(m.peer); if (!rp) return;
      if (Player.protT > 0 && Player.protT < 5) return;
      this.hitBy = { peer: m.peer, n: rp.n, t: performance.now() };
      Erase.meUntil = performance.now() + 9000;
      Player.damage(Player.hp + (Player.armor || 0) + 500, rp.pos.clone());
      return;
    }
    return dm0.apply(this, arguments);
  };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { Erase.tick(); } catch (e) { } return r; };
}
