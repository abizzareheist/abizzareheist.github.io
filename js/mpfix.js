'use strict';
/* =====================================================================
   mpfix.js: keeping Oahu the same for everyone in it.
   - Parked cars: every spot holds the same car on every screen (rolled
     from the spot and the hour), so the car you see is the car they see.
   - Taking a car: when someone gets into a shared car it leaves the kerb
     on everyone else's screen too, so nobody is left with a copy.
   - Leaving a car: it stays where its driver left it, for everyone,
     instead of vanishing the moment they step out.
   ===================================================================== */
const MPCars = {
  n: 0,
  rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  },
  hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; },
  /* run fn with every random roll coming from a generator all screens share */
  seeded(key, fn) { const r0 = Math.random; Math.random = this.rng(this.hash(key)); try { return fn(); } finally { Math.random = r0; } },
  hour() { return Math.floor(Date.now() / 3600000); },
  live() { return typeof Coop !== 'undefined' && Coop.live() && typeof OpenWorld !== 'undefined' && Game.mode === OpenWorld; },
  find(id) { return Traffic.cars.find(c => c.sid === id && !c.disposed); },
  okId(id) { return typeof id === 'string' && id.length > 1 && id.length < 80; },
  /* I got into a shared car: it's mine now, everywhere */
  take(c) { if (c && c.sid && this.live()) Coop.emit('fx', { k: 'ctake', id: c.sid }); },
  /* I got out: the car stays put for everyone */
  drop(c) {
    if (!this.live() || !c || c.disposed || c.wreck || c.driver || !Traffic.cars.includes(c)) return;
    if (!c.sid) c.sid = 'd' + Coop.me() + '.' + (++this.n);
    Coop.emit('fx', { k: 'cdrop', id: c.sid, t: c.type, col: c.color, p: [+c.pos.x.toFixed(2), +(c.y || 0).toFixed(2), +c.pos.z.toFixed(2)], yaw: +c.yaw.toFixed(3), hp: Math.round(c.hp) });
  },
  onTake(m, d) {
    if (!this.okId(d.id)) return;
    const C = Coop.cars.get(m.peer); if (C) C.m.root.visible = true;
    const c = this.find(d.id);
    if (c && c !== OpenWorld.car && c.driver !== 'player' && !c.driver) {
      if (c.spot) c.spot.used = true;
      Traffic.remove(c);
    }
    // a parked spot I haven't filled yet stays empty from now on
    const mt = /^p(\d+)$/.exec(d.id), S = OpenWorld.spots;
    if (mt && S && S[+mt[1]]) S[+mt[1]].used = true;
  },
  onDrop(m, d) {
    if (!this.okId(d.id) || !CAR_TYPES[d.t] || !Array.isArray(d.p) || d.p.length !== 3 || !d.p.every(Number.isFinite) || !Number.isFinite(+d.yaw)) return;
    const x = d.p[0], z = d.p[2];
    if (Math.hypot(x - Player.pos.x, z - Player.pos.z) > 260) return;
    // I was in the back: out of the door first, before the car turns solid around me
    if (typeof Ride !== 'undefined' && Ride.on && Ride.peer === m.peer) { const rp = Coop.remotes.get(m.peer); Ride.stop(`${rp ? rp.n : 'They'} got out of the car.`); }
    const C = Coop.cars.get(m.peer); if (C) C.m.root.visible = false;
    let c = this.find(d.id);
    if (c === OpenWorld.car) return;
    if (c) { c.pos.x = x; c.pos.z = z; c.yaw = +d.yaw; c.vel.set(0, 0, 0); return; }
    const col = typeof d.col === 'string' && /^#[0-9a-f]{3,8}$/i.test(d.col) ? d.col : undefined;
    c = Traffic.add(new Car(d.t, { x, z, yaw: +d.yaw, color: col, driver: null, locked: false, trunk: false }));
    c.sid = d.id; c.touched = true; c.parkBrake = true;
    if (Number.isFinite(+d.hp)) c.hp = clamp(+d.hp, 1, c.T.hp);
  },
  /* a shared car my Stand threw: my screen decides where it goes, everyone else's follows */
  mine: new Map(), sendT: 0,
  stream(dt) {
    if ((this.sendT -= dt) > 0) return; this.sendT = 0.1;
    const now = performance.now();
    if (typeof GF !== 'undefined') for (const c of GF.cars) if (c.sid && c._gf && c._gf.byMe && c !== OpenWorld.car) this.mine.set(c, now + 1500);
    if (!this.mine.size) return;
    const l = [];
    for (const [c, exp] of this.mine) {
      if (c.disposed || now > exp || c === OpenWorld.car || c.driver || !Traffic.cars.includes(c)) { this.mine.delete(c); continue; }
      if (l.length < 14) l.push([c.sid, +c.pos.x.toFixed(2), +(c.y || 0).toFixed(2), +c.pos.z.toFixed(2), +c.yaw.toFixed(3), +(c.pitch || 0).toFixed(3), +(c.roll || 0).toFixed(3), Math.round(c.wreck ? 0 : c.hp)]);
    }
    if (l.length && this.live()) Coop.emit('fx', { k: 'cpos', l });
  },
  onPos(m, d) {
    if (!Array.isArray(d.l)) return;
    const now = performance.now();
    for (const e of d.l.slice(0, 14)) {
      if (!Array.isArray(e) || e.length !== 8 || !this.okId(e[0]) || !e.slice(1).every(Number.isFinite)) continue;
      const c = this.find(e[0]); if (!c || c === OpenWorld.car || c.driver) continue;
      // their throw, not mine: my own sideways sim of it waits (it picks up again if I get in)
      this.mine.delete(c);
      c._mpTo = { x: e[1], y: clamp(e[2], -5, 400), z: e[3], yaw: e[4], pitch: clamp(e[5], -3.2, 3.2), roll: clamp(e[6], -3.2, 3.2), at: now };
      // the crash damage is theirs too: a car wrecked on their screen is wrecked on mine
      if (!c.wreck && e[7] < c.hp) { if (e[7] <= 0) c.hit(c.hp + 1, c.pos.clone(), { crash: true }); else c.hp = e[7]; }
    }
  },
  following(c) { return !!c._mpTo && performance.now() - c._mpTo.at < 700; },
  follow(dt) {
    const now = performance.now(), k = 1 - Math.exp(-12 * dt);
    for (const c of Traffic.cars) {
      const T = c._mpTo; if (!T) continue;
      if (now - T.at > 700 || c === OpenWorld.car || c.driver || c.disposed) { delete c._mpTo; continue; }
      if (Math.hypot(T.x - c.pos.x, T.z - c.pos.z) > 15) { c.pos.x = T.x; c.pos.z = T.z; c.y = T.y; }
      else { c.pos.x += (T.x - c.pos.x) * k; c.pos.z += (T.z - c.pos.z) * k; c.y += (T.y - c.y) * k; }
      c.yaw = dampAngle(c.yaw, T.yaw, 12, dt); c.pitch = dampAngle(c.pitch || 0, T.pitch, 12, dt); c.roll = dampAngle(c.roll || 0, T.roll, 12, dt);
      c.vel.set(0, 0, 0); c.vy = 0; c.air = true;
      if (c.tiltG) c.tiltG.rotation.set(c.pitch, 0, c.roll);
      c.place();
    }
  }
};

{
  const OW = OpenWorld;
  const en0 = OW.enterCar;
  OW.enterCar = function (c) { const r = en0.apply(this, arguments); if (c && this.car === c) MPCars.take(c); return r; };
  const ex0 = OW.exitCar;
  OW.exitCar = function () {
    const c = this.car; const r = ex0.apply(this, arguments);
    // a moment later, so a car that was taken off me (pulled out, blown up) isn't left behind
    if (c && !this.car && MPCars.live()) this.later(0.05, () => MPCars.drop(c));
    return r;
  };
  if (typeof Coop !== 'undefined') {
    const fx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'ctake' || d.k === 'cdrop' || d.k === 'cpos') {
        if (m.sameTab || !this.live() || Game.mode !== OpenWorld) return;
        try { if (d.k === 'ctake') MPCars.onTake(m, d); else if (d.k === 'cdrop') MPCars.onDrop(m, d); else MPCars.onPos(m, d); } catch (e) { console.warn('MPCars', e); }
        return;
      }
      return fx0.apply(this, arguments);
    };
  }
  // the streets: after traffic moves, cars someone else threw take the place their screen says
  const tu0 = Traffic.update;
  Traffic.update = function (dt) {
    const r = tu0.apply(this, arguments);
    if (Game.mode === OW) { try { MPCars.follow(dt); if (MPCars.live()) MPCars.stream(dt); } catch (e) { console.warn('MPCars', e); } }
    return r;
  };
  const sim0 = Car.prototype.sim;
  Car.prototype.sim = function () { if (MPCars.following(this) && this !== OW.car) return; return sim0.apply(this, arguments); };
  if (typeof GF !== 'undefined') {
    const gp0 = GF.carPreOne, gq0 = GF.carPostOne;
    GF.carPreOne = function (c) { if (MPCars.following(c)) return; return gp0.apply(this, arguments); };
    GF.carPostOne = function (c) { if (MPCars.following(c)) return; return gq0.apply(this, arguments); };
  }
}

/* =====================================================================
   Guests can grab people in a heist.
   The host runs every guard, so a guest's grab used to do nothing but the
   damage: the guard just stood there. Now the guest asks the host to hold
   them, sees it happen right away, and the host lets go by itself if the
   asking stops. This covers every Stand that grabs through G3.
   ===================================================================== */
const GHold = {
  host: new Map(), mine: new Set(),
  /* guest: hold x at p. Sent about twelve times a second, shown at once */
  ask(x, p, yaw, dur) {
    const s = ES.get(x), n = performance.now(); if (x.dead || s.rag) return;
    if (s.pose !== P_GRAB) { ES.clearPose(x, s, true); s.pose = P_GRAB; s.pt = 0; s.pd = 6; }
    s.hold = { p: p.clone(), yaw, at: SK.t }; x._gh = n; this.mine.add(x);
    if (n - (x._ghs || 0) > 80) { x._ghs = n; SX.run(x, 'g3h', { p: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], y: +yaw.toFixed(2), d: +clamp(dur, 0.2, 3).toFixed(2) }); }
  },
  let(x, o) { x._ghl = performance.now(); const was = performance.now() - (x._gh || 0) < 500 && x.sx && x.sx.hold, g = {}; x._gh = 0; x._ghs = 0; if (was) { g.p = was.p.toArray().map(q => +q.toFixed(2)); g.y = +was.yaw.toFixed(2); if (x.netPos) x.netPos.copy(was.p); } if (o.stun) g.s = +o.stun.toFixed(2); if (o.kb) g.k = [+o.kb.x.toFixed(2), +o.kb.y.toFixed(2), +o.kb.z.toFixed(2)]; SX.run(x, 'g3r', g); },
  tick(dt) {
    // host: ease them along between messages; no news for a moment means they were let go
    for (const [e, H] of this.host) {
      if (e.dead || !Enemies.list.includes(e) || SK.t - H.at > 0.4 || SK.t < H.at) { this.host.delete(e); continue; }
      H.cur.lerp(H.to, 1 - Math.exp(-16 * dt)); G3.hold(e, H.cur, H.yaw, 0.5);
    }
    // guest: if the host never agreed, stand them back up
    const n = performance.now();
    for (const x of this.mine) { const s = x.sx; if (x.dead || !s || s.pose !== P_GRAB) { if (n - Math.max(x._gh || 0, x._ghl || 0) > 700) this.mine.delete(x); continue; } if (n - Math.max(x._gh || 0, x._ghl || 0) > 700 && s.netPose !== P_GRAB) { ES.endPose(x, s); this.mine.delete(x); } }
  },
  net(e, op, g, by) {
    const ok = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite), rp = typeof Heist !== 'undefined' && Heist.remotes && Heist.remotes.get(by);
    if (e.dead || e.remote) return;
    if (op === 'g3h' || op === 'g3p') {
      if (!ok(g.p)) return; const p = V3(...g.p), yaw = Number.isFinite(+g.y) ? +g.y : e.yaw; if (p.distanceTo(e.pos) > 45 || (rp && p.distanceTo(rp.pos) > 45)) return;
      if (op === 'g3p') { this.host.delete(e); G3.put(e, p, yaw); return; }
      let H = this.host.get(e); if (!H) { H = { cur: e.pos.clone() }; this.host.set(e, H); } H.to = p; H.yaw = yaw; H.at = SK.t; if (!e.alert) e.alert = true;
    } else if (op === 'g3r') {
      this.host.delete(e); const st = clamp(+g.s || 0, 0, 6);
      if (ok(g.p)) { const p = V3(...g.p); if (p.distanceTo(e.pos) < 45 && (!rp || p.distanceTo(rp.pos) < 45)) { e.pos.copy(p); if (e.vel) e.vel.set(0, 0, 0); if (Number.isFinite(+g.y)) e.yaw = +g.y; Phys.resolve(e, Phys.boxes()); e.place(); } }
      if (ok(g.k)) { const k = V3(...g.k); if (k.length() > 32) k.setLength(32); G3.release(e, { kb: k }); if (Heist.active && Heist.host && !Heist.solo && e.sx && e.sx.rag) Net.pemit('fx', { k: 'erag', e: e.id, v: k.toArray().map(q => +q.toFixed(2)) }); }
      else G3.release(e, { stun: st });
    } else if (op === 'g3s') e.stun = Math.max(e.stun || 0, clamp(+g.s || 0, 0, 6));
  }
};
if (typeof G3 !== 'undefined' && typeof SX !== 'undefined' && typeof ES !== 'undefined') {
  const far = x => !!(x && x.remote && !x.isPlayer && x.id != null && typeof Heist !== 'undefined' && Heist.active);
  const h0 = G3.hold, r0 = G3.release, d0 = G3.held, p0 = G3.put, s0 = G3.stun, a0 = SX.apply, f0 = Game.frame;
  G3.hold = function (x, p, yaw, dur = 1) { if (!far(x)) return h0.apply(this, arguments); if (!x.dead) GHold.ask(x, p, yaw || 0, dur); };
  G3.release = function (x, o = {}) { if (!far(x)) return r0.apply(this, arguments); if (!x.dead) GHold.let(x, o || {}); };
  G3.held = function (x) { return far(x) ? performance.now() - (x._gh || 0) < 400 : d0.apply(this, arguments); };
  G3.put = function (x, p, yaw) { if (!far(x)) return p0.apply(this, arguments); if (!x.dead) { x.pos.copy(p); if (x.netPos) x.netPos.copy(p); SX.run(x, 'g3p', { p: p.toArray().map(q => +q.toFixed(2)), y: +(yaw != null ? yaw : x.yaw).toFixed(2) }); } };
  G3.stun = function (x, s) { if (!far(x)) return s0.apply(this, arguments); if (!x.dead && s > 0) SX.run(x, 'g3s', { s: +s.toFixed(2) }); };
  SX.apply = function (e, op, g, by) { if (op === 'g3h' || op === 'g3r' || op === 'g3p' || op === 'g3s') { GHold.net(e, op, g || {}, by); return; } return a0.apply(this, arguments); };
  Game.frame = function (dt) { try { if (GHold.host.size || GHold.mine.size) GHold.tick(dt); } catch (e) { console.warn('grab', e); } return f0.apply(this, arguments); };
}
