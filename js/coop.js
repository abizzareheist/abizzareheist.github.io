'use strict';
/* =========================================================
   coop.js — everyone out in Oahu free roam.
   Every online player who is in Oahu joins one shared room,
   "oahu", and shows up in everyone else's game: their body,
   name, gun, Stand and the car they drive. No party needed.
   You can fight anyone with guns, fists, Stands and explosives.
   Each player's streets (people, traffic, police) stay their own.
   Hits are decided by the attacker and sent on the Oahu room's
   "pdmg" topic; the one who gets hit applies the damage.
   ========================================================= */
const PVP_K = 0.6;          // player-vs-player damage scale, so fights last a few seconds
const OAHU_ROOM = 'oahu';
const Coop = {
  remotes: new Map(), cars: new Map(), on: false, sendT: 0, hitBy: null, act0: 0, barT: 0, punchAt: 0,
  room: null, joining: null, list: [], joinedAt: 0, newN: 0, gone: new Map(), STALE_MS: 5000,
  live() { return !!(this.on && this.room && Game.mode === OpenWorld && OpenWorld.active); },
  start() {
    this.on = true; this.hitBy = null; this.act0 = 0; this.barT = 0; this.sendT = 0;
    this.joinOahu();
  },
  stop() {
    if (!this.on) return;
    this.on = false;
    for (const peer of [...this.remotes.keys()]) this.drop(peer, true);
    this.leaveOahu();
  },
  /* the shared Oahu room: joined on the way in, left on the way out */
  joinOahu() {
    if (this.room || this.joining || !Net.room) return;
    const go = this.joining = (async () => {
      let r = null;
      // P2P: the Oahu room can get big, so it uses the same scaling as the lobby
      try { r = await (Net.mode === 'p2p' ? Net.room.join(OAHU_ROOM, true) : Net.room.join(OAHU_ROOM)); } catch (e) { r = null; }
      if (this.joining !== go || !this.on) { if (r) r.leave().catch(() => { }); return; }
      this.joining = null;
      if (!r) { this.retryAt = performance.now() + 15000; return; }
      this.room = r; this.list = []; this.joinedAt = performance.now(); this.newN = 0;
      r.on('pdmg', m => this.onDmg(m), () => { });
      r.on('fx', m => this.onFx(m), () => { });
      r.onPeers(ch => { this.list = ch.peers || []; }, () => { });
      if (typeof r.peers === 'function') { try { this.list = r.peers() || this.list; } catch (e) { } }
    })();
  },
  leaveOahu() {
    this.joining = null;
    const r = this.room; this.room = null; this.list = [];
    if (r) { r.presence({ n: Net.name(), ow: 0 }).catch(() => { }); r.leave().catch(() => { }); }
  },
  emit(topic, data) { if (this.room) return this.room.emit(topic, data).catch(() => { }); },
  /* my id in the Oahu room */
  me() { const s = this.list.find(p => p.sameTab); return s ? s.peer : Net.myPeer; },
  /* how many players are out in Oahu right now, me included */
  count() { return this.live() ? 1 + this.remotes.size : 0; },
  /* ---- what I send: where I am, what I hold, my Stand, my car ---- */
  presence() {
    const s = Save.data, OW = OpenWorld, c = OW.car, P = c ? c.pos : Player.pos;
    return {
      ow: 1, n: s.username, ap: s.ap, uid: Net.uid || null, wid: Player.gun ? Player.gun.def.id : 'pistol',
      p: [+P.x.toFixed(2), +(c ? c.y : P.y).toFixed(2), +P.z.toFixed(2)], r: +Player.yaw.toFixed(2), pi: +Player.pitch.toFixed(2),
      hp: Math.round(Player.hp), st: 0, w: Player.slot, sh: Player.shots, bag: 0, bt: 0, rv: 0, mk: 0,
      sd: StandCtl.summoned ? [StandCtl.id, StandCtl.skin || ''] : 0, sa: StandCtl.summoned ? StandCtl.act : 0,
      cv: c ? [c.type, c.color, +c.yaw.toFixed(2), +c.vel.x.toFixed(1), +c.vel.z.toFixed(1), +(c.pitch || 0).toFixed(2), +(c.roll || 0).toFixed(2)] : 0, dn: OW.downing ? 1 : 0,
      sw: typeof Sea !== 'undefined' && Sea.swimming ? 1 : 0,
      // knocked flat or dead: where every limb of the ragdoll is, so others see the same fall
      rg: typeof RagSync !== 'undefined' ? RagSync.points() : 0,
      pn: this.pn, q: (this.seq = (this.seq || 0) + 1),
      X: typeof SK !== 'undefined' && SK.presence ? SK.presence() : 0
    };
  },
  pn: 0,
  /* ---- every frame in Oahu ---- */
  update(dt) {
    // came online (or the first try failed) while already in Oahu: join now
    if (this.on && !this.room && !this.joining && Net.room && performance.now() > (this.retryAt || 0)) this.joinOahu();
    if (!this.live()) { if (this.remotes.size) for (const peer of [...this.remotes.keys()]) this.drop(peer, true); return; }
    // a little faster while you're tumbling, so the fall looks smooth on everyone else's screen
    if ((this.sendT -= dt) <= 0) { this.sendT = typeof RagSync !== 'undefined' && RagSync.active() ? 0.07 : 0.1; this._sentAt = performance.now(); this.room.presence(this.presence()).catch(() => { }); }
    const now = performance.now(), seen = new Set(), away = new Set(), burst = now - this.joinedAt < 3000;
    // my own game was paused or in the background: give everyone a fresh few seconds before calling them gone
    if (now - (this._tickAt || now) > 1000) for (const rp of this.remotes.values()) rp._netAt = now;
    this._tickAt = now;
    for (const p of this.list) {
      const pr = p.presence;
      if (p.sameTab || !pr || Net.isBanned(p.by)) continue;
      if (pr.ow !== 1 || !Array.isArray(pr.p)) { if (pr.aw === 1) away.add(p.peer); continue; }
      // went quiet (or said goodbye): stays gone until their game sends something new
      if (pr.q != null && this.gone.get(p.peer) === pr.q) continue;
      this.gone.delete(p.peer);
      seen.add(p.peer);
      let rp = this.remotes.get(p.peer);
      if (!rp) {
        rp = new RemotePlayer(p.peer, pr); this.remotes.set(p.peer, rp);
        rp.tag.material.depthTest = false; rp.tag.renderOrder = 20; rp._tagS = rp.tag.scale.clone();
        // just walked in: everyone already here arrives at once, so they share one toast
        if (burst) this.newN++;
        else UI.toast(`${rp.n} came out to Oahu.`, 'gold', 3000);
      }
      if (pr.q == null || pr.q !== rp._q) {
        // a fresh update from them: note when, for smoothing their car between updates
        rp._q = pr.q; rp._netAt = performance.now();
        rp.sync(pr);
        rp.dn = !!pr.dn; rp.sw = !!pr.sw; if (pr.ap) rp.ap = pr.ap; rp.cv = Array.isArray(pr.cv) && CAR_TYPES[pr.cv[0]] ? pr.cv : null;
        rp.rg = Array.isArray(pr.rg) && pr.rg.length === 45 && pr.rg.every(Number.isFinite) ? pr.rg : null;
        rp.pnNet = pr.pn | 0;
      }
    }
    if (!burst && this.newN) {
      const n = this.newN; this.newN = 0;
      UI.toast(n === 1 ? '1 other player is out in Oahu. Their name shows through walls.' : `${n} other players are out in Oahu. Names show through walls.`, 'gold', 4200);
    }
    // a game that stopped sending (tab closed, browser killed, connection lost) is gone:
    // no frozen copy left standing that nothing can hurt
    for (const [peer, rp] of this.remotes) if (seen.has(peer) && rp._q != null && now - rp._netAt > this.STALE_MS) { seen.delete(peer); this.gone.set(peer, rp._q); this.drop(peer, true); UI.toast(`${rp.n} lost connection.`, '', 2600); }
    for (const peer of [...this.remotes.keys()]) if (!seen.has(peer)) { const rp = this.remotes.get(peer); if (away.has(peer)) { this.drop(peer, true); UI.toast(`${rp.n} stepped away.`, '', 2400); } else this.drop(peer); }
    if (this.gone.size > 64) for (const k of [...this.gone.keys()].slice(0, 32)) this.gone.delete(k);
    const cam = R.camera.position;
    for (const rp of this.remotes.values()) {
      rp.update(dt);
      rp.hl.set(false);
      // they just went down: their body falls over in my game too (their own ragdoll if they send it)
      if (rp.dn && !rp._dn0 && !rp.rg && typeof DeathCam !== 'undefined') DeathCam.remoteFall(rp);
      rp._dn0 = rp.dn;
      // driving or respawning: the body is hidden (a driver shows as their car)
      if (rp.dn || rp.cv) { rp.root.visible = false; if (rp.stand) rp.stand.root.visible = false; }
      else if (rp.sw && typeof Sea !== 'undefined') Sea.remoteSwim(rp, dt);
      if (typeof PvpLook !== 'undefined') PvpLook.tick(rp, dt);
      if (typeof RagSync !== 'undefined') RagSync.show(rp, dt);
      const C = this.carFor(rp, dt);
      // the name tag grows with distance so you can always find each other
      const tag = C ? C.tag : rp.tag, s0 = C ? C.tagS : rp._tagS, far = (C ? C.m.root.position : rp.pos).distanceTo(cam);
      tag.scale.copy(s0).multiplyScalar(Math.max(1, Math.min(far, 160) / 14));
      rp.tag.visible = !rp.dn && !rp.rg && far < 320;
    }
  },
  /* another player's car: the body, moved by their position and speed so it glides between updates,
     wheels turning, and on a motorcycle the rider sat on it (a bike rider is out in the open) */
  carFor(rp, dt) {
    const want = rp.cv ? rp.cv[0] + '|' + rp.cv[1] : '';
    let C = this.cars.get(rp.peer);
    if (C && C.key !== want) { this.dropCar(C); this.cars.delete(rp.peer); C = null; }
    if (!want) return null;
    const T = CAR_TYPES[rp.cv[0]];
    if (!C) {
      const m = buildCar(rp.cv[0], rp.cv[1]); R.scene.add(m.root);
      m.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
      const tag = makeSprite(rp.n, { size: 44, color: '#ffffff', stroke: '#000', height: 0.22 });
      tag.position.y = 2.4; tag.material.depthTest = false; tag.renderOrder = 20; m.root.add(tag);
      C = { key: want, m, yaw: rp.cv[2] || 0, tag, tagS: tag.scale.clone(), T, peer: rp.peer, vel: V3(), pos: V3(), spin: 0, rider: null };
      this.cars.set(rp.peer, C);
      m.root.position.copy(rp.net); C.pos.copy(rp.net);
      if (T.bike) {
        try { const hum = makePlayerAvatar(rp.ap || DEFAULT_AP, {}); poseRider(hum); hum.root.position.set(0, 0.085 - hum.legLen, 0.02); hum.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); m.dummy.add(hum.root); m.dummy.visible = true; C.rider = hum; } catch (e) { }
      }
    }
    // where they should be now: the last position they sent, carried on at the speed they sent
    const vx = +rp.cv[3] || 0, vz = +rp.cv[4] || 0, age = Math.min(0.3, (performance.now() - (rp._netAt || 0)) / 1000);
    C.vel.set(vx, 0, vz);
    const want3 = V3(rp.net.x + vx * age, rp.net.y, rp.net.z + vz * age), root = C.m.root;
    if (root.position.distanceTo(want3) > 12) root.position.copy(want3);
    else root.position.lerp(want3, 1 - Math.exp(-16 * dt));
    C.pos.copy(root.position);
    const yawNow = rp.cv[2] || 0;
    C.yaw = dampAngle(C.yaw, yawNow, 14, dt); root.rotation.y = C.yaw;
    // tipped over or thrown sideways: the body leans the way theirs does
    const pW = clamp(+rp.cv[5] || 0, -3.2, 3.2), rW = clamp(+rp.cv[6] || 0, -3.2, 3.2);
    C.pitch = dampAngle(C.pitch || 0, pW, 10, dt); C.roll = dampAngle(C.roll || 0, rW, 10, dt);
    if (C.m.tilt) C.m.tilt.rotation.set(C.pitch, 0, C.roll);
    // the wheels roll with the road
    const sp = Math.hypot(vx, vz), fwd = vx * Math.sin(C.yaw) + vz * Math.cos(C.yaw);
    C.spin += fwd / Math.max(0.2, T.wr) * dt;
    for (const w of C.m.wheels) w.rotation.x = C.spin;
    C.speed = sp;
    return C;
  },
  dropCar(C) {
    if (C.m.root.parent) C.m.root.parent.remove(C.m.root);
    if (C.rider) { if (C.rider.root.parent) C.rider.root.parent.remove(C.rider.root); C.rider.dispose(); C.rider = null; }
  },
  drop(peer, quiet) {
    const rp = this.remotes.get(peer);
    if (rp) { if (!quiet) UI.toast(`${rp.n} left Oahu.`, '', 2400); if (typeof RagSync !== 'undefined') RagSync.clear(rp); rp.dispose(); this.remotes.delete(peer); }
    const C = this.cars.get(peer); if (C) { this.dropCar(C); this.cars.delete(peer); }
  },
  /* players I can hit right now: anyone out in Oahu who isn't dead or respawning.
     Someone knocked flat can still be hit (their body is where their ragdoll is);
     a car keeps its driver safe from bullets and fists, a motorcycle doesn't */
  targets() {
    const out = []; if (!this.live() || OpenWorld.downing) return out;
    for (const rp of this.remotes.values()) {
      if (rp.dn || rp.hp <= 0) continue;
      if (rp.cv && !(CAR_TYPES[rp.cv[0]] && CAR_TYPES[rp.cv[0]].bike)) continue;
      out.push(rp);
    }
    return out;
  },
  /* x: extra effects for the one who gets hit: st stun (seconds), kb knockback velocity [x, y, z] (y > 2 knocks them flat),
     jam (can't shoot), book (takes more damage), pull */
  hit(rp, dmg, kind, x) {
    dmg = Math.round(dmg * PVP_K); if (dmg <= 0) return;
    const P = OpenWorld.pos(), m = { t: rp.peer, d: dmg, x: +P.x.toFixed(1), z: +P.z.toFixed(1), k: kind };
    if (x) {
      if (x.st) m.st = +clamp(x.st, 0, 6).toFixed(2);
      if (x.kb) m.kb = x.kb.map(v => +clamp(v, -20, 20).toFixed(1));
      if (x.jam) m.jam = +clamp(x.jam, 0, 5).toFixed(1);
      if (x.book) m.book = +clamp(x.book, 0, 8).toFixed(1);
    }
    this.emit('pdmg', m);
    HUD.hitmark(rp.hp - dmg <= 0);
    rp._flT = 0.32; rp._flDir = V3(rp.pos.x - P.x, 0, rp.pos.z - P.z);
  },
  /* the middle of their body, wherever it is: standing, crouched, on a bike, or lying in a heap */
  chest(rp) { return typeof PvpShape !== 'undefined' ? PvpShape.chest(rp) : V3(rp.pos.x, rp.pos.y + 1.25, rp.pos.z); },
  /* ---- another player hit me ---- */
  onDmg(m) {
    const d = m.data || {};
    if (m.sameTab || d.t !== this.me() || !this.live() || OpenWorld.downing) return;
    const rp = this.remotes.get(m.peer); if (!rp) return;
    const from = V3(+d.x || rp.pos.x, 0, +d.z || rp.pos.z), car = OpenWorld.car;
    // shots into my car: the car takes them
    if (d.k === 'car') { if (car && !car.wreck) { car.hit(clamp(+d.d || 0, 0, 200), null, { bullet: true }); this.hitBy = { peer: m.peer, n: rp.n, t: performance.now() }; } return; }
    // a car keeps you safe from bullets, fists and Stands; a motorcycle doesn't
    const riding = typeof Ride !== 'undefined' && Ride.on;
    if ((riding || (car && !car.T.bike)) && d.k !== 'boom') return;
    if (car && !car.T.bike && d.k === 'boom' && !car.wreck) car.hit(clamp(+d.d || 0, 0, 160) * 0.8, null, { bullet: false });
    let dmg = clamp(+d.d || 0, 0, d.k === 'boom' ? 160 : 80); if (!dmg) return;
    if (typeof Stun !== 'undefined' && Stun.book > 0) dmg *= 1.5;
    this.hitBy = { peer: m.peer, n: rp.n, t: performance.now() };
    if ((car || riding) && Player.hurtInCar) Player.hurtInCar(dmg, from); else Player.damage(dmg, from);
    if (typeof Stun !== 'undefined' && !riding) Stun.onHit(d, rp, from);
  },
  onFx(m) {
    const d = m.data || {};
    if (m.sameTab || !this.live()) return;
    // they closed the game: gone now, not when the connection times out
    if (d.k === 'bye') { const rp = this.remotes.get(m.peer); if (rp) { this.gone.set(m.peer, rp._q); this.drop(m.peer); } return; }
    if ((d.k === 'boom' || d.k === 'c4on') && typeof Boom !== 'undefined') { Boom.remote(m, d); return; }
    if ((d.k === 'sfx' || d.k === 'ss') && typeof StandPvp !== 'undefined') { StandPvp.remoteFx(m, d); return; }
    if (d.k === 'run' && d.to === this.me()) {
      const rp = this.remotes.get(m.peer);
      UI.toast(`You ran ${rp ? rp.n : 'them'} over.`, 'gold', 1800); Sfx.punch(OpenWorld.pos()); HUD.hitmark(false);
      return;
    }
    if (d.k === 'ko' && d.to === this.me()) {
      const rp = this.remotes.get(m.peer);
      UI.toast(`You knocked out ${rp ? rp.n : cleanName(d.n)}!`, 'gold', 3200); Sfx.cash();
    }
  },
  /* called once when I go down: was it another player? tell them they won */
  takeKO() {
    const h = this.hitBy; this.hitBy = null;
    if (!h || !this.live() || performance.now() - h.t > 5000) return null;
    this.emit('fx', { k: 'ko', to: h.peer, n: Net.name() });
    return h;
  }
};

{
  /* Oahu: start, stop and tick everyone else */
  const en = OpenWorld.enter, ex = OpenWorld.exit, up = OpenWorld.update;
  OpenWorld.enter = function () { const r = en.apply(this, arguments); Coop.start(); return r; };
  OpenWorld.exit = function () { Coop.stop(); return ex.apply(this, arguments); };
  OpenWorld.update = function (dt) { const r = up.apply(this, arguments); if (Game.mode === this) Coop.update(dt); return r; };

  /* the minimap: a dot for every other player, and how many are online in Oahu */
  const dm = OWHud.drawMap;
  OWHud.drawMap = function (W) {
    dm.apply(this, arguments);
    if (!this.oc) {
      this.oc = h('div', { style: 'position:absolute;left:6px;top:6px;padding:2px 7px 2px 5px;border-radius:9px;background:#000b;font-size:11px;font-weight:800;letter-spacing:.06em;color:#ffd36b;display:flex;align-items:center;gap:4px' });
      this.mapEl.append(this.oc);
    }
    const n = Coop.count(), on = Net.mode !== 'offline' && !!Net.room;
    this.oc.hidden = !on;
    if (on) {
      const txt = Coop.live() ? `${n} IN OAHU` : 'CONNECTING';
      if (this.oc._t !== txt) {
        this.oc._t = txt; this.oc.textContent = '';
        const cv = h('canvas', { width: 28, height: 28, style: 'width:14px;height:14px' }); Icon.draw(cv.getContext('2d'), 'people', 14, 14, 24, '#ffd36b');
        this.oc.append(cv, txt);
      }
    }
    if (!Coop.remotes.size) return;
    const cv = this.mapCv, g = cv.getContext('2d'), sz = cv.width, OW = OpenWorld, c = OW.car;
    const px = c ? c.pos.x : Player.pos.x, pz = c ? c.pos.z : Player.pos.z;
    const v = R.camera.getWorldDirection(V3()), th = Math.atan2(-v.x, -v.z), k = sz / 190 * 0.92;
    g.save(); g.translate(sz / 2, sz * 0.56); g.rotate(th); g.scale(k, k); g.translate(-px, -pz);
    for (const rp of Coop.remotes.values()) {
      const C = Coop.cars.get(rp.peer), P = C ? C.m.root.position : rp.pos;
      g.beginPath(); g.arc(P.x, P.z, 4 / k, 0, TAU); g.fillStyle = rp.dn ? '#777' : '#ffd36b'; g.fill();
      g.lineWidth = 1.6 / k; g.strokeStyle = '#120d0a'; g.stroke();
    }
    g.restore();
  };

  /* guns: a bullet that reaches another player (standing, crouched, on a bike, or knocked flat)
     or another player's car before any wall or person */
  const ps = Combat.playerShot;
  Combat.playerShot = function (o, d, dmg, muzzle) {
    if (Coop.live() && typeof PvpShape !== 'undefined') {
      let best = Infinity, who = null, head = false, car = null;
      for (const rp of Coop.targets()) { const r = PvpShape.ray(rp, o, d); if (r && r.t < best) { best = r.t; who = rp; head = r.head; } }
      for (const C of Coop.cars.values()) { const t = PvpShape.rayCar(C, o, d); if (t < best) { best = t; car = C; who = null; } }
      if ((who || car) && best < 150 && best < Combat.raycast(o, d).t) {
        const p = o.clone().addScaledVector(d, best);
        FX.tracer(muzzle, p);
        if (who) { FX.blood(p, d.clone().multiplyScalar(0.5)); Coop.hit(who, dmg * (head ? 1.6 : 1), 'shot', { dir: d }); }
        else { FX.impact(p, d); Sfx.noise({ type: 'highpass', freq: 3000, gain: 0.12 * Sfx.distGain(p), dur: 0.05 }); Coop.emit('pdmg', { t: car.peer, d: Math.round(dmg), k: 'car' }); HUD.hitmark(false); }
        return;
      }
    }
    return ps.apply(this, arguments);
  };

  /* fists: every hit in the chain stuns just long enough for the next one to land; the uppercut knocks them flat */
  const pu = Player.punch;
  Player.punch = function (mv) {
    const r = pu.apply(this, arguments);
    Coop.pn = (Coop.pn + 1) % 1000;
    const T = Coop.targets(); if (!T.length) return r;
    mv = mv || FIST_CHAIN[0];
    const eye = R.camera.position, fwd = this.forward();
    let best = null, bd = 9;
    for (const rp of T) { const dv = Coop.chest(rp).sub(eye), L = dv.length(); if (L > (mv.fin ? 2.35 : 2.2) || (L > 0.6 && dv.normalize().dot(fwd) < 0.5)) continue; if (L < bd) { bd = L; best = rp; } }
    if (best) {
      const flat = V3(fwd.x, 0, fwd.z).normalize();
      Coop.hit(best, mv.dmg * this.dmgMul, 'fist', mv.fin ? { st: 0.6, kb: [flat.x * 4.3, 3.6, flat.z * 4.3] } : { st: (mv.stun || 0.5) + 0.1 });
      Sfx.punch(best.pos); FX.particles(Coop.chest(best).add(V3(0, 0.1, 0)), mv.fin ? 9 : 4, FX.geo.spark, FX.mat('#ffe2a0', true), 2, 0.22, 4);
    }
    return r;
  };

  /* Stand punches and barrages: every Stand's hits go through hitCone.
     An M1 stuns long enough for the next M1 to land, on people and on players */
  const STAND_M1_STUN = 0.62;
  const standM1 = () => StandCtl.summoned && StandCtl.act === 1;
  const hc = StandCtl.hitCone;
  StandCtl.hitCone = function (range, dot, dmg, o = {}) {
    const m1 = standM1();
    if (m1) o = Object.assign({}, o, { stun: Math.max(o.stun || 0, STAND_M1_STUN) });
    const hits = hc.call(this, range, dot, dmg, o);
    const T = Coop.targets();
    if (T.length) {
      const f = this.fwd(), P = Player.pos, eye = R.camera.position;
      for (const rp of T) {
        const c = Coop.chest(rp), dv = c.clone().sub(P); if (Math.abs(dv.y - 1) > 2.2) continue; dv.y = 0; const L = dv.length();
        if (L > range || (L > 1.1 && dv.normalize().dot(f) < dot)) continue;
        if (!losClear(eye, c)) continue;
        const x = { st: m1 ? STAND_M1_STUN + 0.08 : (o.stun || 0) };
        if (o.push) x.kb = [o.push.x, 0, o.push.z];
        else if (o.force && o.force >= 8) x.kb = [f.x * o.force * 0.6, 3, f.z * o.force * 0.6];
        Coop.hit(rp, dmg * Player.dmgMul, 'stand', x);
        FX.particles(c, 2, FX.geo.spark, FX.mat('#ffd36b', true), 3, 0.18, 4);
        if (!hits.length) Sfx.punch(rp.pos);
      }
    }
    return hits;
  };
}
