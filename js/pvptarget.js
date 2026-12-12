'use strict';
/* =====================================================================
   pvptarget.js: Stand moves that pick a target work on other players too.
   Grabs, chokeholds, throat lunges, Knee Surgery, the ORA rush choke and
   the rest used to look only at NPCs. Now another player in front of you
   is a target like anyone else: the move plays out, they get lifted,
   pinned, knelt, choked or thrown, and everyone sees them posed that way.

   How: a PTgt stands in for the player and looks like an NPC to the kit
   code (pos, hum, chestPos, headPos, dead...). Damage goes to them as a
   player hit; status ops (grab, kneel, bleed, throw...) are sent to them
   ("pst" messages) and they hold themselves where the attacker says.
   ===================================================================== */
const ptV3 = (a, m) => V3(clamp(+a[0] || 0, -m, m), clamp(+a[1] || 0, -m, m), clamp(+a[2] || 0, -m, m));
const PT_POSE = { choke: 1, kneel: 2, contort: 3, clench: 4, combo: 5, impaled: 6, twitch: 7 };

class PTgt {
  constructor(rp) {
    this.rp = rp; this.peer = rp.peer; this.isPlayer = true; this.remote = false;
    this.id = -1000 - PT.n++; this.sx = null; this.maxHp = 100; this.type = 'player'; this.ow = 'player'; this.alert = true; this.state = 1;
  }
  get pos() { return this.rp.pos; }
  get hum() { return this.rp.hum; }
  get hp() { return this.rp.hp; }
  get dead() { const rp = this.rp; return !Coop.remotes.has(this.peer) || rp.hp <= 0 || !!rp.dn || !!rp.cv && !(CAR_TYPES[rp.cv[0]] && CAR_TYPES[rp.cv[0]].bike); }
  // NPCs face +z at yaw 0, players face -z: turn theirs round
  get yaw() { return (this.rp.yaw || 0) + Math.PI; }
  set yaw(v) { }
  get vel() { return this._v || (this._v = V3()); }
  chestPos() { return Coop.chest(this.rp); }
  headPos() { return Coop.chest(this.rp).add(V3(0, 0.45, 0)); }
  hit(d, o) { PT.damage(this, d, o || {}); }
  place() { }
}

const PT = {
  n: 0, map: new Map(), sendT: 0,
  on() { return typeof Coop !== 'undefined' && Coop.live() && Coop.remotes.size > 0; },
  of(rp) { let t = this.map.get(rp.peer); if (!t || t.rp !== rp) { t = new PTgt(rp); this.map.set(rp.peer, t); } return t; },
  list() { return this.on() ? Coop.targets().map(rp => this.of(rp)) : []; },
  /* the nearest player in a cone in front of me (like SK.front) */
  front(range, dot, filter) {
    if (!this.on()) return null;
    const f = StandCtl.fwd(), eye = R.camera.position; let best = null, bd = 1e9;
    for (const t of this.list()) {
      if (t.dead || (filter && !filter(t))) continue;
      const c = t.chestPos(), d = t.pos.clone().sub(Player.pos); if (Math.abs(d.y) > 1.8) continue; d.y = 0; const L = d.length();
      if (L > range || (L > 0.8 && d.normalize().dot(f) < dot)) continue;
      if (!losClear(eye, c)) continue;
      if (L < bd) { bd = L; best = t; }
    }
    return best;
  },
  cone(range, dot) {
    if (!this.on()) return [];
    const f = StandCtl.fwd(), eye = R.camera.position, out = [];
    for (const t of this.list()) {
      if (t.dead) continue;
      const d = t.pos.clone().sub(Player.pos); if (Math.abs(d.y) > 1.8) continue; d.y = 0; const L = d.length();
      if (L > range || (L > 1.1 && d.normalize().dot(f) < dot)) continue;
      if (!losClear(eye, t.chestPos())) continue;
      out.push(t);
    }
    return out;
  },
  /* a hit from a Stand move on a player */
  damage(t, d, o) {
    if (t.dead || !(d > 0)) return;
    if (typeof SK !== 'undefined' && SK.onDealt) SK.onDealt(d);
    const x = {};
    if (o.stun) x.st = o.stun;
    if (o.push) x.kb = [o.push.x, 0, o.push.z];
    else if (o.force >= 8 && o.dir) x.kb = [o.dir.x * o.force * 0.6, 3, o.dir.z * o.force * 0.6];
    t.rp._flT = 0.32;
    // a flurry of small hits (a choke being punched, a barrage) goes out a few times a second, not every hit
    if (d < 6 && !x.kb) { t._acc = (t._acc || 0) + d; t._accSt = Math.max(t._accSt || 0, x.st || 0); return; }
    Coop.hit(t.rp, d, 'stand', x);
  },
  send(t, data) { if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', Object.assign({ k: 'pst', to: t.peer }, data)); },
  st(t) { return t.sx || (t.sx = { pose: 0, pt: 0, pd: 0, dots: [], hold: null, mark: 0, markK: 1, by: null, sentAt: 0, wet: 0 }); },
  setPose(t, x, pose, dur, pc) {
    x.pose = pose; x.pt = 0; x.pd = dur;
    this.send(t, { pc: PT_POSE[pc] || 0, d: +dur.toFixed(2) });
    t.rp._pose = { pc: PT_POSE[pc] || 0, until: performance.now() + dur * 1000 };
  },
  endPose(t, x) {
    if (!x.pose) return;
    x.pose = 0; x.hold = null; x.dots = x.dots.filter(o => !o.choke);
    this.send(t, { rel: 1 }); t.rp._pose = null; t.rp._ovr = null;
  },
  launch(t, x, v) {
    x.pose = P_THROWN; x.pt = 0; x.pd = 1.2; x.hold = null; x.dots = x.dots.filter(o => !o.choke);
    t.rp._pose = null; t.rp._ovr = null;
    this.send(t, { rel: 1, kb: [+clamp(v.x, -20, 20).toFixed(1), +clamp(Math.max(v.y, 3), -20, 20).toFixed(1), +clamp(v.z, -20, 20).toFixed(1)] });
  },
  /* the kit asked for a status op on a player (SX.run) */
  apply(t, op, g) {
    const x = this.st(t);
    switch (op) {
      case 'grab': {
        if (x.pose && x.pose !== P_RISE) return;
        const d = clamp(+g.d || 3, 1, 6);
        this.setPose(t, x, P_GRAB, d + 0.8, 'choke'); x.dots.push({ dps: 8, t: d, acc: 0, choke: true }); x.by = 'hustle';
        break;
      }
      case 'spchoke': if (x.pose === P_THROWN) return; this.setPose(t, x, P_GRAB, clamp(+g.d || 4, 1, 6), 'choke'); x.by = 'sp'; break;
      case 'drop': if (x.pose === P_GRAB || x.pose === P_COMBO) this.endPose(t, x); break;
      case 'combo': if (x.pose === P_GRAB) { x.dots = x.dots.filter(o => !o.choke); this.setPose(t, x, P_COMBO, 2.2, 'combo'); x.by = 'hustle'; } break;
      case 'throw': case 'splaunch': { const v = Array.isArray(g.v) ? ptV3(g.v, 40) : V3(0, 4, 0); this.launch(t, x, v); break; }
      case 'spkneel': this.setPose(t, x, P_SPK, clamp(+g.d || 2.4, 0.5, 4), 'kneel'); break;
      case 'spknee': this.send(t, { st: 1.2, limp: 4 }); break;
      case 'mark': x.mark = 10; x.markK = +g.r ? 1.6 : 1; break;
      case 'contort': {
        if (!(x.mark > 0)) { x.mark = 0; Coop.hit(t.rp, 40 * (x.markK || 1), 'stand', { st: 0.6 }); return; }
        const k = clamp(+g.k || x.markK || 1, 1, 2); x.mark = 0;
        this.setPose(t, x, P_CONTORT, 2.0, 'contort'); x.dots.push({ dps: 40 * k, t: 2, acc: 0 });
        break;
      }
      case 'bleed': x.dots.push({ dps: 6, t: 6, acc: 0 }); if (!x.pose) this.setPose(t, x, P_CLENCH, 1.6, 'clench'); this.send(t, { bleed: 6 }); break;
      case 'flat': Coop.hit(t.rp, 70 * clamp(+g.k || 1, 0.5, 2), 'stand', { st: 1.2 }); break;
    }
  },
  /* every frame, after the Stand has moved: holds, timers and damage over time */
  tick(dt) {
    if (!this.map.size) return;
    const now = performance.now(), sendNow = (this.sendT -= dt) <= 0;
    if (sendNow) this.sendT = 0.06;
    const flush = (this.accT = (this.accT || 0) + dt) > 0.25; if (flush) this.accT = 0;
    for (const [peer, t] of this.map) {
      if (!Coop.remotes.has(peer)) { this.map.delete(peer); continue; }
      if (flush && t._acc > 0) { const a = t._acc; t._acc = 0; Coop.hit(t.rp, a, 'stand', { st: t._accSt || 0.3 }); t._accSt = 0; }
      const x = t.sx; if (!x) continue;
      x.pt += dt; if (x.mark > 0) x.mark -= dt;
      const p = x.pose;
      // the kit let go of them
      if ((p === P_GRAB && x.pt > 0.3 && !(HU.grab && HU.grab.e === t) && !(SPK.choke && SPK.choke.e === t && !SPK.choke.thrown))
        || (p === P_COMBO && x.pt > 0.3 && !(HU.combo && HU.combo.e === t))) this.endPose(t, x);
      else if (p && x.pd && x.pt > x.pd) { if (p === P_THROWN) x.pose = 0; else this.endPose(t, x); }
      // held where the Stand holds them: they snap there, and on my screen they're there right away
      const H = x.hold && SK.t - x.hold.at < 0.05 ? x.hold : null;
      if (H && x.pose) {
        t.rp._ovr = { p: H.p.clone(), yaw: H.yaw + Math.PI, until: now + 250 };
        if (sendNow) this.send(t, { h: [+H.p.x.toFixed(2), +H.p.y.toFixed(2), +H.p.z.toFixed(2), +(H.yaw + Math.PI).toFixed(2)] });
      }
      // damage over time, sent in chunks
      for (let i = x.dots.length - 1; i >= 0; i--) {
        const D = x.dots[i], s = Math.min(dt, D.t); D.t -= dt; D.acc += D.dps * s;
        if (D.acc >= 5 || D.t <= 0) { const a = D.acc; D.acc = 0; if (a > 0.5) Coop.hit(t.rp, a * Player.dmgMul, 'stand', { st: D.choke ? 0.7 : 0.3 }); }
        if (D.t <= 0) x.dots.splice(i, 1);
      }
    }
  },
  clear() { this.map.clear(); PHold.clear(); }
};

/* ---------------- me, being grabbed or pinned by someone ---------------- */
const PHold = {
  h: null, pc: 0, pcUntil: 0, limpT: 0, bleedT: 0,
  on(m, d) {
    const now = performance.now();
    if (d.rel) { this.h = null; this.pc = 0; this.pcUntil = 0; Stun.t = Math.min(Stun.t, 0.15); }
    if (d.pc != null && +d.pc > 0) { this.pc = clamp(d.pc | 0, 0, 9); this.pcUntil = now + clamp(+d.d || 1, 0.1, 8) * 1000; Stun.t = Math.max(Stun.t, clamp(+d.d || 1, 0.1, 6)); this.from = m.peer; }
    if (Array.isArray(d.h) && d.h.length === 4 && d.h.every(Number.isFinite)) {
      const p = V3(d.h[0], d.h[1], d.h[2]);
      if (p.distanceTo(Player.pos) < 12) { this.h = { p, yaw: d.h[3], at: now }; Stun.t = Math.max(Stun.t, 0.3); }
    }
    if (+d.st > 0) Stun.t = Math.max(Stun.t, clamp(+d.st, 0, 6));
    if (+d.limp > 0) this.limpT = clamp(+d.limp, 0, 6);
    if (+d.bleed > 0) this.bleedT = clamp(+d.bleed, 0, 8);
    if (Array.isArray(d.kb) && d.kb.length === 3) { this.h = null; this.pc = 0; const rp = Coop.remotes.get(m.peer); Stun.onHit({ kb: d.kb }, rp, rp ? rp.pos : Player.pos); }
  },
  /* after the frame's movement: stay where the Stand holds you */
  tick(dt) {
    const now = performance.now();
    if (this.limpT > 0) { this.limpT -= dt; if (!this.limpOn) { this.limpOn = true; Player.speedMul *= 0.55; } }
    else if (this.limpOn) { this.limpOn = false; Player.speedMul = Math.min(1, Player.speedMul / 0.55); }
    if (this.bleedT > 0) { this.bleedT -= dt; if (Math.random() < dt * 5) FX.blood && FX.blood(Player.pos.clone().add(V3(0, 1.45, 0)), V3(rand(-0.3, 0.3), -1, rand(-0.3, 0.3))); }
    if (this.pc && now > this.pcUntil) this.pc = 0;
    const H = this.h;
    if (!H) return;
    if (now - H.at > 300 || OpenWorld.downing || Player.hp <= 0) { this.h = null; return; }
    Player.pos.copy(H.p); Player.vel.x = Player.vel.z = 0; if (Player.vel.y > 0) Player.vel.y = 0;
  },
  code() { return this.pc && performance.now() < this.pcUntil ? this.pc : 0; },
  clear() { this.h = null; this.pc = 0; this.limpT = 0; this.bleedT = 0; }
};

/* how another player's body looks while a Stand has them (code from their presence) */
function ptPoseRemote(rp, pc, t) {
  const h = rp.hum, J = h.j;
  h.resetPose();
  switch (pc) {
    case 1: case 5: // held up by the throat, legs kicking
      J.hipL.rotation.set(-0.15 + Math.sin(t * 11) * 0.45, 0, 0.08); J.hipR.rotation.set(-0.15 - Math.sin(t * 11 + 0.8) * 0.45, 0, -0.08);
      J.kneeL.rotation.x = 0.35 + Math.max(0, Math.sin(t * 11 + 1.3)) * 0.6; J.kneeR.rotation.x = 0.35 + Math.max(0, -Math.sin(t * 11 + 0.5)) * 0.6;
      J.shL.rotation.set(-2.55, 0, -0.35); J.elL.rotation.set(-1.25, 0, 0); J.shR.rotation.set(-2.55, 0, 0.35); J.elR.rotation.set(-1.25, 0, 0);
      J.head.rotation.set(-0.35 + Math.sin(t * 17) * 0.06, Math.sin(t * 5) * 0.15, 0); J.spine.rotation.set(-0.12, 0, 0);
      if (pc === 5) { const j2 = Math.sin(t * 20) * 0.1; J.spine.rotation.x = 0.55 + j2; J.shL.rotation.set(-0.6 + j2, 0, 0.8); J.shR.rotation.set(-0.6 - j2, 0, -0.8); J.hipL.rotation.x = -0.8; J.hipR.rotation.x = -0.6; J.kneeL.rotation.x = 1.2; J.kneeR.rotation.x = 1.0; }
      break;
    case 2: Pose.kneel(h, 1); J.spine.rotation.x += 0.25; J.head.rotation.x += 0.3; J.shL.rotation.set(-0.5, 0, 0.3); J.shR.rotation.set(-0.5, 0, -0.3); break;
    case 3: {
      const n = (a, b) => Math.sin(t * a + b) * Math.sin(t * a * 0.37 + b * 2.1);
      J.spine.rotation.set(n(9, 1) * 0.8, n(7, 2) * 0.6, n(11, 3) * 0.6); J.neck.rotation.set(n(13, 4) * 0.6, n(8, 5) * 0.7, 0);
      for (const [s, q] of [[1, 'L'], [-1, 'R']]) {
        J['sh' + q].rotation.set(-1.2 + n(10, s * 6) * 1.8, n(6, s), s * (0.4 + n(12, s * 3) * 1.2));
        J['el' + q].rotation.set(-1.0 - Math.abs(n(14, s * 7)) * 1.5, 0, 0);
        J['hip' + q].rotation.set(-0.6 + n(9, s * 8) * 1.2, 0, s * n(7, s * 9) * 0.6); J['knee' + q].rotation.x = Math.abs(n(11, s * 10)) * 1.9;
      }
      break;
    }
    case 4: J.shL.rotation.set(-0.95, 0, -0.5); J.elL.rotation.set(-2.1, 0, 0); J.shR.rotation.set(-0.95, 0, 0.5); J.elR.rotation.set(-2.1, 0, 0); J.head.rotation.set(0.25 + Math.sin(t * 30) * 0.03, 0, 0); J.spine.rotation.x = 0.15; break;
    case 6: // run through: bent over the arm, limp
      J.spine.rotation.set(0.75, 0, 0); J.neck.rotation.x = 0.3; J.head.rotation.set(0.35, 0, 0);
      J.shL.rotation.set(0.25, 0, 0.35); J.elL.rotation.set(-0.3, 0, 0); J.shR.rotation.set(0.2, 0, -0.35); J.elR.rotation.set(-0.25, 0, 0);
      J.hipL.rotation.set(-0.2, 0, 0.06); J.hipR.rotation.set(0.15, 0, -0.06); J.kneeL.rotation.x = 0.3; J.kneeR.rotation.x = 0.4;
      break;
    case 7: // a twitch inside stopped time
      J.spine.rotation.set(Math.sin(t * 60) * 0.06, 0, 0); J.head.rotation.set(0, Math.sin(t * 47) * 0.12, 0); break;
  }
}

/* ---------------- wiring ---------------- */
{
  // targets: players are in the running for every "nearest in front" pick
  const front0 = SK.front;
  SK.front = function (range, dot, filter) {
    const e = front0.call(this, range, dot, filter), p = PT.front(range, dot, filter);
    if (!p) return e; if (!e) return p;
    return xzDist(p.pos, Player.pos) < xzDist(e.pos, Player.pos) ? p : e;
  };
  if (typeof SPK !== 'undefined') {
    const cl0 = SPK.coneList;
    SPK.coneList = function (range, dot) { return cl0.call(this, range, dot).concat(PT.cone(range, dot)); };
  }
  // the throat lunge checks people right in front of it as it flies
  if (typeof BM !== 'undefined') {
    const tl0 = BM.tickLunge;
    BM.tickLunge = function (dt) {
      const L = this.lunge;
      if (L && !L.hit) for (const t of PT.list()) {
        if (t.dead) continue; const d = t.pos.clone().sub(Player.pos); if (Math.abs(d.y) > 1.6) continue; d.y = 0; const dist = d.length();
        if (dist > 1.5 || (dist > 0.5 && d.normalize().dot(L.dir) < 0.3)) continue;
        L.hit = true;
        Combat.damageEnemy(t, (L.inv ? 85 : 25) * Player.dmgMul, { dir: L.dir.clone(), stun: 0.2 });
        SX.run(t, 'bleed', { d: [+L.dir.x.toFixed(2), +L.dir.z.toFixed(2)] });
        const nk = t.headPos().add(V3(0, -0.2, 0)); FX.blood(nk, L.dir.clone()); Sfx.flesh(t.pos);
        FX.text(t.headPos().add(V3(0, 0.35, 0)), L.inv ? 'GLEAM' : 'SLASH', L.inv ? '#ffffff' : '#ff7ad9', 0.36, 0.8);
        break;
      }
      return tl0.call(this, dt);
    };
  }
  // damage and status ops for a player target go to that player
  const cd0 = Combat.damageEnemy;
  Combat.damageEnemy = function (e, d, o = {}) { if (e && e.isPlayer) { PT.damage(e, d, o); return; } return cd0.call(this, e, d, o); };
  const sxr0 = SX.run;
  SX.run = function (e, op, g = {}) { if (e && e.isPlayer) { if (!e.dead) PT.apply(e, op, g); return; } return sxr0.call(this, e, op, g); };
  const esg0 = ES.get;
  ES.get = function (e) { if (e && e.isPlayer) return PT.st(e); return esg0.call(this, e); };

  // what I'm in the middle of, for everyone else's screen
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this);
    const pc = PHold.code(); if (pc) X.hd = pc;
    if (StandCtl.id) X.es = StandCtl.id;
    // where my Stand really is (behind someone for Knee Surgery, out on a slam...) so it moves the same for everyone
    const m = StandCtl.summoned && StandCtl.model;
    if (m) { const p = m.root.position; X.spos = [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +m.root.rotation.y.toFixed(2)]; }
    return X;
  };
  // their body, posed by what's being done to them
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const now = performance.now(), O = this._ovr;
    if (O && now < O.until) { this.net.copy(O.p); this.pos.copy(O.p); this.netYaw = O.yaw; this.yaw = O.yaw; }
    rpu0.call(this, dt);
    const X = this.X || {}, local = this._pose && now < this._pose.until ? this._pose.pc : 0;
    // their Stand goes where it really is on their screen
    const S = this.stand, sp = Array.isArray(X.spos) && X.spos.length === 4 && X.spos.every(Number.isFinite) ? X.spos : null;
    if (S && sp && this.st === 0 && !this._standFree) {
      const tp = V3(sp[0], sp[1], sp[2]);
      if (!this._spP || this._spP.distanceTo(tp) > 30) this._spP = tp.clone();
      this._spP.lerp(tp, 1 - Math.exp(-18 * dt));
      S.root.position.copy(this._spP); S.root.rotation.y = dampAngle(S.root.rotation.y, sp[3], 18, dt);
    }
    const pc = local || (X.hd | 0);
    if (pc && this.st === 0 && !this.rg) { ptPoseRemote(this, pc, this.t); if (this.tag) this.tag.visible = true; }
  };

  // messages for me
  const fx0 = Coop.onFx;
  Coop.onFx = function (m) {
    const d = m.data || {};
    if (d.k === 'pst') { if (!m.sameTab && d.to === this.me() && this.live() && !OpenWorld.downing) PHold.on(m, d); return; }
    return fx0.call(this, m);
  };
  // after everything has moved
  const owu0 = OpenWorld.update;
  OpenWorld.update = function (dt) {
    const r = owu0.apply(this, arguments);
    if (Game.mode === this) { try { PT.tick(dt); PHold.tick(dt); } catch (e) { console.warn('PT', e); } }
    return r;
  };
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { PT.clear(); return owx0.apply(this, arguments); };
}

/* the hits these moves deal now come from the moves themselves, so the old stand-ins go */
if (typeof StandPvp !== 'undefined') {
  const up0 = StandPvp.update;
  StandPvp.update = function (dt) {
    const S = StandCtl, a = S.summoned ? (S.act | 0) : 0, d = S.def(), kit = d && d.kit;
    // sp: 3 finisher, 4 choke, 5/6 Knee Surgery, 10 the toss · hustle: 3 throw, 7/8 combo, the grab · bm: 1 stab, 2 lunge
    const skip = (kit === 'sp' && [3, 4, 5, 6, 10].includes(a)) || (kit === 'hustle' && [3, 7, 8].includes(a)) || (kit === 'bm' && (a === 1 || a === 2));
    if (kit === 'hustle') { const K = S.kit && S.kit(); if (K && (K.grab || K.combo)) { this.a0 = a; this.grabbed = false; this.t += dt; return; } }
    if (skip) { if (a !== this.a0) { this.a0 = a; this.t = 0; this.tick = 0; this.did = new Set(); } this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
    return up0.call(this, dt);
  };
}
