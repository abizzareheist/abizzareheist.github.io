'use strict';
/* =====================================================================
   seats.js: people sit in cars properly.
     - Whoever drives is a real seated body that fits under the roof:
       you (as you look), other players (as they look) and NPCs (the same
       person who gets out when you pull them out). The old blank
       silhouette is only used for cars far away, sat lower so its head
       stays inside.
     - Hands on the wheel; your hands turn with the steering.
     - Other players' cars: on the driver's side you can pull them out
       and take the car; on the passenger side you can ride with them.
   ===================================================================== */
const Seat = {
  npc: new Set(), npcT: 0, MAX_NPC: 10, NPC_R: 55,
  /* how high the inside of the roof is, in car space */
  roof(T) { return T.body === 'truck' ? T.h - 0.74 : T.h - 0.1; },
  /* fit the far-away silhouette under the roof */
  fitSil(dummy) {
    const T = dummy.userData.T, tp = dummy.userData.tp, sil = dummy.userData.sil || [];
    const dy = Math.min(-0.3, this.roof(T) - 0.06 - tp.seat.y - 0.78);
    for (const m of sil) { m.position.y += dy; m.position.z -= 0.1; }
  },
  /* sat down: hips back in the seat, knees up, hands at the wheel (or resting) */
  pose(h, role, steer = 0, t = 0) {
    h.resetPose();
    const br = Math.sin(t * 1.7) * 0.012;
    h.set({
      spine: [-0.14 + br, 0, 0], chest: [0.04, 0, 0], neck: [0.1, 0, 0], head: [0.02, 0, 0],
      hipL: [-1.4, 0, 0.1], hipR: [-1.4, 0, -0.1], kneeL: [1.3, 0, 0], kneeR: [1.3, 0, 0], footL: [0.15, 0, 0], footR: [0.15, 0, 0]
    });
    if (role === 'driver') {
      const s = clamp(steer, -1, 1) * 0.3;
      h.set({ shL: [-1.18 + s, 0, 0.2], shR: [-1.18 - s, 0, -0.2], elL: [-0.62, 0, 0], elR: [-0.62, 0, 0], handL: [0.2, 0, 0], handR: [0.2, 0, 0], head: [0.02, s * 0.6, 0] });
    } else {
      h.set({ shL: [-0.42, 0, 0.12], shR: [-0.42, 0, -0.12], elL: [-1.05, 0, 0], elR: [-1.05, 0, 0], head: [0.05, -0.25 + Math.sin(t * 0.4) * 0.3, 0] });
    }
  },
  /* place a posed body on a seat group so its head clears the roof */
  fit(seat, dummy, hum) {
    const T = dummy.userData.T, tp = dummy.userData.tp;
    hum.root.position.set(0, 0, 0); hum.root.rotation.set(0, 0, 0); hum.root.scale.setScalar(1);
    if (hum.root.parent) hum.root.parent.remove(hum.root);
    hum.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(hum.root), above = Math.max(0.5, box.max.y - hum.legLen);
    const limit = this.roof(T) - 0.07 - tp.seat.y;
    let hipY = Math.min(-0.3, limit - above), s = 1;
    if (hipY < -0.55) { s = clamp((limit + 0.55) / above, 0.7, 1); hipY = -0.55; }
    hum.root.scale.setScalar(s);
    hum.root.position.set(0, hipY - hum.legLen * s, -0.12);
    seat.add(hum.root);
  },
  /* the passenger seat: the driver's seat mirrored */
  pseat(dummy) {
    if (dummy.userData.pseat) return dummy.userData.pseat;
    const g = grp(dummy.parent, -dummy.position.x, dummy.position.y, dummy.position.z);
    return (dummy.userData.pseat = g);
  },
  /* who's in which seat: dummy.userData.occ (driver) and .pas (passenger) */
  put(dummy, hum, who, role = 'driver', key = '') {
    const slot = role === 'driver' ? 'occ' : 'pas';
    this.clear(dummy, slot);
    hum.root.traverse(o => { o.castShadow = false; });
    if (hum.phone) hum.phone.visible = false;
    this.pose(hum, role, 0, Math.random() * 9);
    const seat = role === 'driver' ? dummy : this.pseat(dummy);
    this.fit(seat, dummy, hum);
    dummy.userData[slot] = { hum, who, key, t: Math.random() * 9 };
    this.show(dummy);
  },
  clear(dummy, slot = 'occ') {
    const o = dummy && dummy.userData[slot]; if (!o) return;
    dummy.userData[slot] = null;
    if (o.hum.root.parent) o.hum.root.parent.remove(o.hum.root);
    try { o.hum.dispose(); if (o.hum.faceTex && o.hum.faceTex.dispose) o.hum.faceTex.dispose(); } catch (e) { }
    this.show(dummy);
  },
  /* the silhouette only shows when there's a driver and no real body for them */
  show(dummy, wantSil) {
    const u = dummy.userData; if (!u.sil) return;
    if (wantSil != null) u.wantSil = wantSil;
    const real = !!u.occ;
    for (const m of u.sil) m.visible = !real;
    dummy.visible = real || !!u.wantSil;
  },
  avatar(ap, masked) {
    const hum = makePlayerAvatar(ap || DEFAULT_AP, {});
    if (masked && typeof maskTextureFromURL === 'function' && typeof applyMask === 'function')
      maskTextureFromURL(Save.data.maskImg || null).then(t => { if (hum.root.parent) applyMask(hum, t); }).catch(() => { });
    return hum;
  },

  /* ---- every frame in Oahu ---- */
  tick(dt) {
    const OW = OpenWorld;
    // my own car: me at the wheel, hands turning with it
    const c = OW.car;
    if (c && !c.T.bike && !c.disposed) {
      const u = c.dummy.userData;
      if (!u.occ || u.occ.who !== 'me') { this.put(c.dummy, this.avatar(Save.data.ap, Player.masked), 'me'); }
      const o = u.occ; o.t += dt; this.pose(o.hum, 'driver', (c.steer || 0) / 0.6, o.t);
    }
    // NPC drivers near you are real people; the rest stay silhouettes
    this.npcTick(dt);
    // other players at the wheel of their own cars
    if (typeof Coop !== 'undefined' && Coop.cars) for (const [peer, C] of Coop.cars) {
      if (C.T.bike) continue;
      const rp = Coop.remotes.get(peer), d = C.m.dummy, key = 'rp' + (rp ? JSON.stringify(rp.ap) : '');
      if (!d.userData.occ || d.userData.occ.key !== key) this.put(d, this.avatar(rp && rp.ap), 'rp', 'driver', key);
      const o = d.userData.occ; o.t += dt; this.pose(o.hum, 'driver', 0, o.t);
    }
    this.passengers(dt);
  },
  npcTick(dt) {
    if ((this.npcT -= dt) > 0) return; this.npcT = 0.3;
    const cam = R.camera.position, near = [];
    for (const c of Traffic.cars) {
      if (c.disposed || c.wreck || c.T.bike || (c.driver !== 'ai' && c.driver !== 'cop')) continue;
      const d = c.pos.distanceTo(cam); if (d < this.NPC_R) near.push([d, c]);
    }
    near.sort((a, b) => a[0] - b[0]);
    const keep = new Set(near.slice(0, this.MAX_NPC).map(n => n[1]));
    for (const c of [...this.npc]) {
      if (keep.has(c) && !c.disposed) continue;
      const o = c.dummy.userData.occ; if (o && o.who === 'npc') this.clear(c.dummy);
      this.npc.delete(c);
    }
    let built = 0;
    for (const c of keep) {
      if (this.npc.has(c) || built >= 2) continue;
      let hum; try { hum = c.driver === 'cop' && typeof makeOfficer === 'function' ? makeOfficer('cop', c.seed) : makeCivilian(c.seed, 'guest'); } catch (e) { continue; }
      this.put(c.dummy, hum, 'npc'); this.npc.add(c); built++;
    }
    for (const c of this.npc) { const o = c.dummy.userData.occ; if (o) { o.t += 0.3; this.pose(o.hum, 'driver', (c.steer || 0) / 0.6, o.t); } }
  },
  /* passengers: me riding with someone, or someone riding with me or with another player */
  passengers(dt) {
    const want = new Map();   // dummy -> {ap, key, masked}
    if (Ride.on) { const C = Coop.cars.get(Ride.peer); if (C) want.set(C.m.dummy, { ap: Save.data.ap, key: 'me' + JSON.stringify(Save.data.ap), masked: Player.masked }); }
    if (typeof Coop !== 'undefined' && Coop.live()) for (const rp of Coop.remotes.values()) {
      const rd = Ride.of(rp); if (!rd) continue;
      let d = null;
      if (rd === Coop.me()) { if (OpenWorld.car && !OpenWorld.car.T.bike) d = OpenWorld.car.dummy; }
      else { const C = Coop.cars.get(rd); if (C && !C.T.bike) d = C.m.dummy; }
      if (d) want.set(d, { ap: rp.ap, key: rp.peer + JSON.stringify(rp.ap || 0) });
    }
    for (const d of this.pasSet || []) if (!want.has(d) && d.userData.pas) this.clear(d, 'pas');
    for (const [d, w] of want) {
      if (!d.userData.pas || d.userData.pas.key !== w.key) this.put(d, this.avatar(w.ap, w.masked), 'pas', 'pas', w.key);
      const o = d.userData.pas; o.t += dt; this.pose(o.hum, 'pas', 0, o.t);
    }
    this.pasSet = new Set(want.keys());
  }
};

/* ---------------- riding with another player ---------------- */
const Ride = {
  on: false, peer: null, camOff: 0, camPitch: 0.15, camYaw: 0, camIdle: 0,
  of(rp) { const X = rp && rp.X; return X && typeof X.rd === 'string' && X.rd.length < 80 ? X.rd : null; },
  start(peer) {
    const C = Coop.cars.get(peer), rp = Coop.remotes.get(peer); if (!C || !rp || C.T.bike) return;
    this.on = true; this.peer = peer; this.camYaw = C.yaw; this.camOff = 0; this.camPitch = 0.15;
    Player.holster(true); StandCtl.desummon(true); R.vmOn = false; Player.camLock = true; Player.vel.set(0, 0, 0);
    HUD.show({ vitals: true, ammo: false, hotbar: false, xhair: false, stand: false });
    Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.35, dur: 0.12 }); Sfx.noise({ type: 'lowpass', freq: 300, gain: 0.4, dur: 0.1, delay: 0.35 });
    UI.toast(`Riding with ${rp.n}. Press E to get out.`, 'gold', 2600);
  },
  stop(why) {
    if (!this.on) return;
    const C = Coop.cars.get(this.peer);
    this.on = false; delete Input.down.KeyE;   // the same E must not "Ride with" them again
    if (C) { const ps = Seat.pseat(C.m.dummy).getWorldPosition(V3()), ds = C.m.dummy.getWorldPosition(V3()), out = V3(ps.x - ds.x, 0, ps.z - ds.z); if (out.lengthSq() < 1e-4) out.set(1, 0, 0); out.normalize(); const p = ps.addScaledVector(out, C.T.w / 2 + 0.5); Player.pos.set(p.x, C.m.root.position.y, p.z); Player.vel.set(C.vel.x * 0.4, 0, C.vel.z * 0.4); Player.yaw = Math.atan2(-out.x, -out.z); }
    this.peer = null;
    Player.pitch = -0.05; Player.camLock = false; Player.onGround = true;
    R.setFov(OpenWorld.fov || Save.data.settings.fov || 80);
    HUD.show({ vitals: true, ammo: true, hotbar: true, xhair: true, stand: !!StandCtl.id }); HUD.hotbar();
    if (why) UI.toast(why, '', 2400);
  },
  update(dt) {
    const C = Coop.cars.get(this.peer), rp = Coop.remotes.get(this.peer);
    if (!C || !rp || !Coop.live()) { const n = rp ? rp.n : 'They'; this.on = true; this.stop(rp ? `${n} got out of the car.` : 'The driver left.'); return; }
    const root = C.m.root, seat = Seat.pseat(C.m.dummy).getWorldPosition(V3());
    Player.pos.set(seat.x, root.position.y, seat.z); Player.vel.copy(C.vel); Player.yaw = C.yaw;
    const m = Input.mouse, sens = Save.data.settings.sens || 1, on = Player.enabled;
    if (on) { this.camOff -= m.dx * 0.0032 * sens; this.camPitch = clamp(this.camPitch + m.dy * 0.0022 * sens, -0.15, 0.7); }
    if (Math.abs(m.dx) + Math.abs(m.dy) < 0.5) this.camIdle += dt; else this.camIdle = 0;
    if (this.camIdle > 1.3) { this.camOff = damp(this.camOff, 0, 2.4, dt); this.camPitch = damp(this.camPitch, 0.15, 1.5, dt); }
    const head = (C.speed || 0) > 3 ? Math.atan2(C.vel.x, C.vel.z) : C.yaw;
    this.camYaw = dampAngle(this.camYaw, head, 3.2, dt);
    const T = C.T, y0 = root.position.y, yaw = this.camYaw + this.camOff, dist = T.cam + (C.speed || 0) * 0.05, hgt = T.h + 1.0 + this.camPitch * 4.5;
    const from = V3(root.position.x, y0 + T.h * 0.85, root.position.z), to = V3(from.x - Math.sin(yaw) * dist, y0 + hgt, from.z - Math.cos(yaw) * dist);
    const dv = to.clone().sub(from), L = dv.length(); dv.multiplyScalar(1 / L);
    let t = L; const W = World.cur;
    if (W && W.grid) for (const b of W.grid.near((from.x + to.x) / 2, (from.z + to.z) / 2, L / 2 + 1)) { if (b.car || b.max.y < 0.6) continue; const hit = rayBox(from, dv, b, t); if (hit < t) t = hit; }
    R.camera.position.copy(from).addScaledVector(dv, Math.max(0.8, t - 0.35));
    R.camera.lookAt(from.x + Math.sin(C.yaw) * 1.5, y0 + T.h * 0.7 + 0.3, from.z + Math.cos(C.yaw) * 1.5);
    if (on && Input.pressed('KeyE')) this.stop();
  }
};

/* ---------------- pulling another player out of their car ---------------- */
const PJack = {
  pending: null,
  ask(peer) {
    const rp = Coop.remotes.get(peer); if (!rp || this.pending) return;
    this.pending = { peer, at: performance.now() };
    Coop.emit('fx', { k: 'cjk', to: peer });
    Sfx.punch(Player.pos); OpenWorld.shake(0.2);
    OpenWorld.later(2.5, () => { if (this.pending && this.pending.peer === peer) { this.pending = null; UI.toast(`${rp.n} held on to the wheel.`, 'red', 2000); } });
  },
  /* someone grabbed my door */
  onAsk(m) {
    const OW = OpenWorld, c = OW.car, rp = Coop.remotes.get(m.peer);
    if (!c || c.disposed || OW.downing || !rp || c.speed > 6) { Coop.emit('fx', { k: 'cjno', to: m.peer }); return; }
    const st = [c.type, c.color, +c.pos.x.toFixed(2), +c.y.toFixed(2), +c.pos.z.toFixed(2), +c.yaw.toFixed(3), Math.round(c.hp), +c.vel.x.toFixed(2), +c.vel.z.toFixed(2)];
    const side = c.right(V3()).multiplyScalar(-1);
    OW.exitCar(true);
    Traffic.remove(c);
    Player.vel.addScaledVector(side, 4); Player.vel.y = 2;
    if (typeof Stun !== 'undefined') { Stun.t = Math.max(Stun.t, 1.1); if (Stun.paint) Stun.paint(); }
    Sfx.punch(Player.pos); OW.shake(0.4);
    UI.toast(`${rp.n} pulled you out and took your car!`, 'red', 3200);
    Coop.hitBy = { peer: m.peer, n: rp.n, t: performance.now() };
    Coop.emit('fx', { k: 'cjok', to: m.peer, car: st });
  },
  /* they let go: the car is mine */
  onOk(m, d) {
    if (!this.pending || this.pending.peer !== m.peer) return; this.pending = null;
    const s = d.car; if (!Array.isArray(s) || !CAR_TYPES[s[0]] || OpenWorld.car || OpenWorld.downing) return;
    const n = i => Number.isFinite(+s[i]) ? +s[i] : 0;
    if (Math.hypot(n(2) - Player.pos.x, n(4) - Player.pos.z) > 25) return;
    const c = Traffic.add(new Car(s[0], { x: n(2), z: n(4), yaw: n(5), color: typeof s[1] === 'string' ? s[1] : undefined, driver: null, locked: false }));
    c.hp = clamp(n(6) || c.T.hp, 1, c.T.hp); c.touched = true; c.vel.set(n(7), 0, n(8));
    OpenWorld.enterCar(c); OpenWorld.crime('carjack');
    const rp = Coop.remotes.get(m.peer); UI.toast(`You threw ${rp ? rp.n : 'them'} out of the car.`, 'gold', 2400);
  }
};

{
  /* every car remembers its type and seat; far silhouettes sit lower */
  const bc0 = buildCar;
  buildCar = function (type, color) {
    const m = bc0.apply(this, arguments), T = CAR_TYPES[type];
    m.dummy.userData.tp = m.tp; m.dummy.userData.T = T;
    if (!T.bike) { m.dummy.userData.sil = m.dummy.children.slice(); Seat.fitSil(m.dummy); m.dummy.userData.wantSil = true; }
    return m;
  };
  const sr0 = Car.prototype.setRider;
  Car.prototype.setRider = function (who) {
    const r = sr0.call(this, who);
    if (!this.T.bike) {
      const u = this.dummy.userData, o = u.occ;
      if (o && o.who === 'npc' && who !== 'ai' && who !== 'cop') { Seat.clear(this.dummy); Seat.npc.delete(this); }
      if (o && o.who === 'me' && OpenWorld.car !== this) Seat.clear(this.dummy);
      Seat.show(this.dummy, who === 'ai' || who === 'cop');
    }
    return r;
  };
  const cd0 = Car.prototype.dispose;
  Car.prototype.dispose = function () { if (!this.T.bike) { Seat.clear(this.dummy); Seat.clear(this.dummy, 'pas'); Seat.npc.delete(this); } return cd0.apply(this, arguments); };
  // getting out of my car: my body goes with me
  const ex0 = OpenWorld.exitCar;
  // the E that got you out is used up: the "Get in" prompt right beside the door must not put you straight back in
  OpenWorld.exitCar = function () { const c = this.car; const r = ex0.apply(this, arguments); if (c && !this.car) delete Input.down.KeyE; if (c && !c.T.bike) { const o = c.dummy.userData.occ; if (o && o.who === 'me') Seat.clear(c.dummy); Seat.clear(c.dummy, 'pas'); } return r; };
  // another player's car going away takes its people with it
  if (typeof Coop !== 'undefined') {
    const dc0 = Coop.dropCar;
    Coop.dropCar = function (C) { if (C && C.m && !C.T.bike) { Seat.clear(C.m.dummy); Seat.clear(C.m.dummy, 'pas'); } return dc0.apply(this, arguments); };
    // passengers are inside the car: bullets and fists don't reach them, a bomb does
    const tg0 = Coop.targets;
    Coop.targets = function () { return tg0.apply(this, arguments).filter(rp => !Ride.of(rp)); };
    const dm0 = Coop.onDmg;
    Coop.onDmg = function (m) { const d = (m && m.data) || {}; if (Ride.on && d.k !== 'boom') return; return dm0.apply(this, arguments); };
    const fx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'cjk' || d.k === 'cjok' || d.k === 'cjno') {
        if (m.sameTab || !this.live() || d.to !== this.me()) return;
        if (d.k === 'cjk') PJack.onAsk(m); else if (d.k === 'cjok') PJack.onOk(m, d);
        else if (PJack.pending && PJack.pending.peer === m.peer) { PJack.pending = null; UI.toast('They are not in a car any more.', '', 1800); }
        return;
      }
      return fx0.apply(this, arguments);
    };
    // their body is in the car, not standing in the road
    const rpu = RemotePlayer.prototype.update;
    RemotePlayer.prototype.update = function (dt) {
      const r = rpu.apply(this, arguments);
      if (Ride.of(this)) { this.root.visible = false; if (this.stand) this.stand.root.visible = false; if (this.tag) this.tag.visible = false; }
      return r;
    };
  }
  // what I'm doing for everyone else: riding with someone
  const pr0 = SK.presence;
  SK.presence = function () { const X = pr0.apply(this, arguments); if (Ride.on && Ride.peer) X.rd = Ride.peer; return X; };
  // riding replaces walking
  const pu0 = Player.update;
  Player.update = function (dt) { if (Ride.on && Game.mode === OpenWorld) return Ride.update(dt); return pu0.apply(this, arguments); };
  // a passenger is inside the car: nothing in the street can knock them over in there
  if (typeof StreetLife !== 'undefined' && StreetLife.startTumble) {
    const st0 = StreetLife.startTumble;
    StreetLife.startTumble = function () {
      if (Ride.on) return;
      // in a car you stay in your seat; off a bike you come off it properly before you roll
      const c = Game.mode === OpenWorld && OpenWorld.car;
      if (c) { if (!c.T.bike) return; OpenWorld.exitCar(true); }
      return st0.apply(this, arguments);
    };
  }
  // the doors of another player's car: driver's side pulls them out, passenger's side gets in with them
  const fo0 = OpenWorld.footOptions;
  OpenWorld.footOptions = function () {
    if (Ride.on) return null;
    const o = fo0.apply(this, arguments); if (o) return o;
    if (typeof Coop === 'undefined' || !Coop.live() || !Coop.cars) return null;
    const P = Player.pos;
    for (const [peer, C] of Coop.cars) {
      const rp = Coop.remotes.get(peer); if (!rp || rp.dn) continue;
      const dx = P.x - C.pos.x, dz = P.z - C.pos.z, cy = Math.cos(C.yaw), sy = Math.sin(C.yaw);
      const lx = dx * cy - dz * sy, lz = dx * sy + dz * cy;
      if (Math.abs(lz) > C.T.len / 2 + 0.6 || Math.abs(lx) > C.T.w / 2 + 1.3 || Math.abs(P.y - C.pos.y) > 2) continue;
      if ((C.speed || 0) > 4) return { id: 'fast' + peer, text: `${rp.n} is moving too fast`, fn: () => { } };
      if (lx > 0 || C.T.bike) return { id: 'pjk' + peer, text: `Pull ${rp.n} out`, fn: () => PJack.ask(peer) };
      return { id: 'ride' + peer, text: `Ride with ${rp.n}`, fn: () => Ride.start(peer) };
    }
    return null;
  };
  // after everything has moved
  const owu0 = OpenWorld.update;
  OpenWorld.update = function (dt) { const r = owu0.apply(this, arguments); if (Game.mode === OpenWorld) { try { Seat.tick(dt); } catch (e) { console.warn('seats', e); } } return r; };
  // leaving Oahu: out of anyone's car
  const ow0 = Game.setWorld;
  Game.setWorld = function () { if (Ride.on) { Ride.on = false; Ride.peer = null; Player.camLock = false; } Seat.npc.clear(); PJack.pending = null; return ow0.apply(this, arguments); };
}

/* hurt while sitting in a car or on a bike: Player.damage ignores you while you drive, so explosions come through here;
   a blow that would down you throws you out of the seat first */
Player.hurtInCar = function (d, from) {
  if (!(d > 0) || this.downed || this.out || this.god || this.protT > 0) return;
  const fatal = this.hp + (this.armor || 0) - d <= 0;
  if (fatal && OpenWorld.car) OpenWorld.exitCar(true);
  if (fatal && Ride.on) Ride.stop();
  const inSeat = !!OpenWorld.car, en = this.enabled; this.enabled = true;
  try { this.damage(d, from); } finally { if (inSeat && OpenWorld.car) this.enabled = en; }
};
