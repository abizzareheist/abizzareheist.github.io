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
  room: null, joining: null, list: [], joinedAt: 0, newN: 0,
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
      cv: c ? [c.type, c.color, +c.yaw.toFixed(2)] : 0, dn: OW.downing ? 1 : 0,
      sw: typeof Sea !== 'undefined' && Sea.swimming ? 1 : 0,
      X: typeof SK !== 'undefined' && SK.presence ? SK.presence() : 0
    };
  },
  /* ---- every frame in Oahu ---- */
  update(dt) {
    // came online (or the first try failed) while already in Oahu: join now
    if (this.on && !this.room && !this.joining && Net.room && performance.now() > (this.retryAt || 0)) this.joinOahu();
    if (!this.live()) { if (this.remotes.size) for (const peer of [...this.remotes.keys()]) this.drop(peer, true); return; }
    if ((this.sendT -= dt) <= 0) { this.sendT = 0.1; this.room.presence(this.presence()).catch(() => { }); }
    const seen = new Set(), burst = performance.now() - this.joinedAt < 3000;
    for (const p of this.list) {
      const pr = p.presence;
      if (p.sameTab || !pr || pr.ow !== 1 || !Array.isArray(pr.p) || Net.isBanned(p.by)) continue;
      seen.add(p.peer);
      let rp = this.remotes.get(p.peer);
      if (!rp) {
        rp = new RemotePlayer(p.peer, pr); this.remotes.set(p.peer, rp);
        rp.tag.material.depthTest = false; rp.tag.renderOrder = 20; rp._tagS = rp.tag.scale.clone();
        // just walked in: everyone already here arrives at once, so they share one toast
        if (burst) this.newN++;
        else UI.toast(`${rp.n} came out to Oahu.`, 'gold', 3000);
      }
      rp.sync(pr);
      rp.dn = !!pr.dn; rp.sw = !!pr.sw; if (pr.ap) rp.ap = pr.ap; rp.cv = Array.isArray(pr.cv) && CAR_TYPES[pr.cv[0]] ? pr.cv : null;
    }
    if (!burst && this.newN) {
      const n = this.newN; this.newN = 0;
      UI.toast(n === 1 ? '1 other player is out in Oahu. Their name shows through walls.' : `${n} other players are out in Oahu. Names show through walls.`, 'gold', 4200);
    }
    for (const peer of [...this.remotes.keys()]) if (!seen.has(peer)) this.drop(peer);
    const cam = R.camera.position;
    for (const rp of this.remotes.values()) {
      rp.update(dt);
      rp.hl.set(false);
      // they just went down: their body falls over in my game too
      if (rp.dn && !rp._dn0 && typeof DeathCam !== 'undefined') DeathCam.remoteFall(rp);
      rp._dn0 = rp.dn;
      // driving or respawning: the body is hidden (a driver shows as their car)
      if (rp.dn || rp.cv) { rp.root.visible = false; if (rp.stand) rp.stand.root.visible = false; }
      else if (rp.sw && typeof Sea !== 'undefined') Sea.remoteSwim(rp, dt);
      const C = this.carFor(rp, dt);
      // the name tag grows with distance so you can always find each other
      const tag = C ? C.tag : rp.tag, s0 = C ? C.tagS : rp._tagS, far = (C ? C.m.root.position : rp.pos).distanceTo(cam);
      tag.scale.copy(s0).multiplyScalar(Math.max(1, Math.min(far, 160) / 14));
      rp.tag.visible = !rp.dn && far < 320;
    }
    this.standWatch();
  },
  /* another player's car: just the body, driven by their position */
  carFor(rp, dt) {
    const want = rp.cv ? rp.cv[0] + '|' + rp.cv[1] : '';
    let C = this.cars.get(rp.peer);
    if (C && C.key !== want) { R.scene.remove(C.m.root); this.cars.delete(rp.peer); C = null; }
    if (!want) return null;
    if (!C) {
      const m = buildCar(rp.cv[0], rp.cv[1]); R.scene.add(m.root);
      const tag = makeSprite(rp.n, { size: 44, color: '#ffffff', stroke: '#000', height: 0.22 });
      tag.position.y = 2.4; tag.material.depthTest = false; tag.renderOrder = 20; m.root.add(tag);
      C = { key: want, m, yaw: rp.cv[2] || 0, tag, tagS: tag.scale.clone() }; this.cars.set(rp.peer, C);
      m.root.position.copy(rp.net);
    }
    C.m.root.position.lerp(rp.net, 1 - Math.exp(-12 * dt));
    C.yaw = dampAngle(C.yaw, rp.cv[2] || 0, 12, dt); C.m.root.rotation.y = C.yaw;
    return C;
  },
  drop(peer, quiet) {
    const rp = this.remotes.get(peer);
    if (rp) { if (!quiet) UI.toast(`${rp.n} left Oahu.`, '', 2400); rp.dispose(); this.remotes.delete(peer); }
    const C = this.cars.get(peer); if (C) { R.scene.remove(C.m.root); this.cars.delete(peer); }
  },
  /* players I can hit right now: on foot, standing, in view */
  targets() {
    const out = []; if (!this.live() || OpenWorld.car || OpenWorld.downing) return out;
    for (const rp of this.remotes.values()) if (!rp.dn && !rp.cv && rp.hp > 0) out.push(rp);
    return out;
  },
  hit(rp, dmg, kind) {
    dmg = Math.round(dmg * PVP_K); if (dmg <= 0) return;
    const P = OpenWorld.pos();
    this.emit('pdmg', { t: rp.peer, d: dmg, x: +P.x.toFixed(1), z: +P.z.toFixed(1), k: kind });
    HUD.hitmark(rp.hp - dmg <= 0);
  },
  chest(rp) { return V3(rp.pos.x, rp.pos.y + 1.25, rp.pos.z); },
  /* a Stand strike that isn't a plain punch (slams, knees, specials) hits whoever is in front */
  standStrike(dmg, range = 3.2) {
    const T = this.targets(); if (!T.length || !StandCtl.summoned) return;
    const f = StandCtl.fwd(), P = Player.pos, eye = R.camera.position;
    for (const rp of T) {
      const dv = rp.pos.clone().sub(P); if (Math.abs(dv.y) > 1.8) continue; dv.y = 0; const L = dv.length();
      if (L > range || (L > 1.1 && dv.normalize().dot(f) < 0.45)) continue;
      if (!losClear(eye, this.chest(rp))) continue;
      this.hit(rp, dmg * Player.dmgMul, 'stand');
      Sfx.punch(rp.pos); FX.particles(this.chest(rp), 3, FX.geo.spark, FX.mat('#ffd36b', true), 3, 0.18, 4);
    }
  },
  standWatch() {
    const S = StandCtl, a = S.summoned ? (S.act | 0) : 0;
    if (a !== this.act0) {
      // punches and barrages go through hitCone; everything else lands once when it starts
      if (a > 2) this.standStrike(18);
      this.act0 = a;
    }
  },
  /* ---- another player hit me ---- */
  onDmg(m) {
    const d = m.data || {};
    if (m.sameTab || d.t !== this.me() || !this.live() || OpenWorld.downing || OpenWorld.car) return;
    const rp = this.remotes.get(m.peer); if (!rp) return;
    const dmg = clamp(+d.d || 0, 0, d.k === 'boom' ? 160 : 60); if (!dmg) return;
    this.hitBy = { peer: m.peer, n: rp.n, t: performance.now() };
    Player.damage(dmg, V3(+d.x || rp.pos.x, 0, +d.z || rp.pos.z));
  },
  onFx(m) {
    const d = m.data || {};
    if (m.sameTab || !this.live()) return;
    if ((d.k === 'boom' || d.k === 'c4on') && typeof Boom !== 'undefined') { Boom.remote(m, d); return; }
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

  /* guns: a bullet that reaches another player before any wall or person */
  const ps = Combat.playerShot;
  Combat.playerShot = function (o, d, dmg, muzzle) {
    const T = Coop.targets();
    if (T.length) {
      let best = Infinity, who = null, head = false; const hp = V3();
      for (const rp of T) {
        rp.hum.j.head.getWorldPosition(hp);
        // a ray through the head counts as a headshot even if it grazes the body cylinder first
        const th = raySphere(o, d, hp, 0.17), tb = rayCylY(o, d, rp.pos.x, rp.pos.z, 0.32, rp.pos.y, rp.pos.y + 1.52);
        if (th < Infinity && th <= tb + 0.35) { if (th < best) { best = th; who = rp; head = true; } }
        else if (tb < best) { best = tb; who = rp; head = false; }
      }
      if (who && best < 150 && best < Combat.raycast(o, d).t) {
        const p = o.clone().addScaledVector(d, best);
        FX.tracer(muzzle, p); FX.blood(p, d.clone().multiplyScalar(0.5));
        Coop.hit(who, dmg * (head ? 1.6 : 1), 'shot');
        return;
      }
    }
    return ps.apply(this, arguments);
  };

  /* fists */
  const pu = Player.punch;
  Player.punch = function (mv) {
    const r = pu.apply(this, arguments);
    const T = Coop.targets(); if (!T.length) return r;
    mv = mv || FIST_CHAIN[0];
    const eye = R.camera.position, fwd = this.forward();
    let best = null, bd = 9;
    for (const rp of T) { const dv = Coop.chest(rp).sub(eye), L = dv.length(); if (L > (mv.fin ? 2.35 : 2.2) || (L > 0.6 && dv.normalize().dot(fwd) < 0.5)) continue; if (L < bd) { bd = L; best = rp; } }
    if (best) { Coop.hit(best, mv.dmg * this.dmgMul, 'fist'); Sfx.punch(best.pos); FX.particles(Coop.chest(best).add(V3(0, 0.1, 0)), mv.fin ? 9 : 4, FX.geo.spark, FX.mat('#ffe2a0', true), 2, 0.22, 4); }
    return r;
  };

  /* Stand punches and barrages: every Stand's hits go through hitCone */
  const hc = StandCtl.hitCone;
  StandCtl.hitCone = function (range, dot, dmg, o) {
    const hits = hc.apply(this, arguments);
    const T = Coop.targets();
    if (T.length) {
      const f = this.fwd(), P = Player.pos, eye = R.camera.position;
      for (const rp of T) {
        const dv = rp.pos.clone().sub(P); if (Math.abs(dv.y) > 1.8) continue; dv.y = 0; const L = dv.length();
        if (L > range || (L > 1.1 && dv.normalize().dot(f) < dot)) continue;
        if (!losClear(eye, Coop.chest(rp))) continue;
        Coop.hit(rp, dmg * Player.dmgMul, 'stand');
        FX.particles(Coop.chest(rp), 2, FX.geo.spark, FX.mat('#ffd36b', true), 3, 0.18, 4);
        if (!hits.length) Sfx.punch(rp.pos);
      }
    }
    return hits;
  };
}
