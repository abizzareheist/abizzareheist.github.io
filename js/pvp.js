/* =====================================================================
   pvp.js: fighting other players in Oahu, and a few world fixes.
   - RagSync:  when you're knocked flat or killed, everyone sees the same
               ragdoll you do, and can keep shooting it.
   - PvpShape: hit shapes for other players: standing, crouched, on a
               motorcycle, or lying in a heap; and their cars.
   - Stun:     hits from other players stagger you (a full fist or Stand
               M1 chain can't be walked out of), knock you flat, jam your
               gun or book you. Shot while down: you get up 50% faster.
   - StandPvp: every Stand move hurts other players, not just punches.
   - CarPvp:   other players' cars run you over, and bump into your car
               and your traffic.
   - PvpBike:  on a motorcycle you're out in the open: five hits and
               you're knocked off. Bikes are quicker to steal.
   - Stars come 25% slower, and cars and people no longer pop in where
     you can see them.
   ===================================================================== */

/* ---------------- what the camera can see ---------------- */
const PvpView = {
  fr: new THREE.Frustum(), m: new THREE.Matrix4(), s: new THREE.Sphere(),
  upd() { const c = R.camera; c.updateMatrixWorld(); this.m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.m); },
  /* on screen and not hidden behind a building */
  seen(x, y, z, r = 3) {
    this.s.center.set(x, y + 1, z); this.s.radius = r;
    if (!this.fr.intersectsSphere(this.s)) return false;
    const eye = R.camera.position;
    return losClear(eye, V3(x, y + 1.3, z)) || losClear(eye, V3(x, y + 0.3, z));
  }
};

/* ---------------- ragdolls everyone can see ---------------- */
const PVP_RAG_KEYS = ['pelvis', 'chest', 'head', 'shL', 'shR', 'elL', 'elR', 'haL', 'haR', 'hipL', 'hipR', 'knL', 'knR', 'ftL', 'ftR'];
const RagSync = {
  map: new Map(),
  src() {
    if (Game.mode !== OpenWorld) return null;
    if (typeof StreetLife !== 'undefined' && StreetLife.tum) return StreetLife.tum.rag;
    const D = typeof DeathCam !== 'undefined' ? DeathCam.on : null;
    return D && D.rag ? D.rag : null;
  },
  active() { return !!this.src(); },
  /* the pelvis where it is, every other point relative to it: 45 numbers */
  points() {
    const r = this.src(); if (!r) return 0;
    const P = r.P, pe = P.pelvis, out = [+pe.x.toFixed(2), +pe.y.toFixed(2), +pe.z.toFixed(2)];
    for (let i = 1; i < PVP_RAG_KEYS.length; i++) { const q = P[PVP_RAG_KEYS[i]]; out.push(+(q.x - pe.x).toFixed(2), +(q.y - pe.y).toFixed(2), +(q.z - pe.z).toFixed(2)); }
    return out;
  },
  of(rp) { const g = this.map.get(rp.peer); return g && g.live ? g : null; },
  /* their body lies where their ragdoll lies; the real model is hidden meanwhile */
  show(rp, dt) {
    let g = this.map.get(rp.peer);
    const rg = rp.rg;
    if (!rg || Game.mode !== OpenWorld) {
      if (g) { this.clear(rp); if (!rp.dn && !rp.cv) rp.root.visible = true; }
      return;
    }
    const want = {}, bx = rg[0], by = rg[1], bz = rg[2];
    want.pelvis = V3(bx, by, bz);
    for (let i = 1; i < PVP_RAG_KEYS.length; i++) want[PVP_RAG_KEYS[i]] = V3(bx + rg[i * 3], by + rg[i * 3 + 1], bz + rg[i * 3 + 2]);
    if (!g) {
      const hum = makePlayerAvatar(rp.ap || DEFAULT_AP, {});
      hum.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
      R.scene.add(hum.root);
      const rag = Object.create(Ragdoll.prototype); rag.hum = hum; rag.P = {};
      for (const k of PVP_RAG_KEYS) rag.P[k] = want[k].clone();
      g = { hum, rag, P: rag.P, live: true }; this.map.set(rp.peer, g);
    }
    // glide toward the newest pose; snap if it jumped (a respawn, a teleport)
    const jump = g.P.pelvis.distanceTo(want.pelvis) > 4, k = 1 - Math.exp(-18 * dt);
    for (const key of PVP_RAG_KEYS) { if (jump) g.P[key].copy(want[key]); else g.P[key].lerp(want[key], k); }
    g.rag.apply(); g.hum.root.updateMatrixWorld(true);
    rp.root.visible = false; if (rp.stand) rp.stand.root.visible = false;
  },
  clear(rp) {
    const g = this.map.get(rp.peer); if (!g) return;
    if (g.hum.root.parent) g.hum.root.parent.remove(g.hum.root); if (g.hum.dispose) g.hum.dispose();
    this.map.delete(rp.peer);
  },
  clearAll() { for (const peer of [...this.map.keys()]) { const rp = Coop.remotes.get(peer); if (rp) this.clear(rp); else { const g = this.map.get(peer); if (g.hum.root.parent) g.hum.root.parent.remove(g.hum.root); this.map.delete(peer); } } }
};

/* ---------------- where other players can be hit ---------------- */
const PVP_BALLS = [['head', 0.17, 1], ['chest', 0.22], ['pelvis', 0.2], ['shL', 0.11], ['shR', 0.11], ['elL', 0.09], ['elR', 0.09], ['haL', 0.08], ['haR', 0.08], ['hipL', 0.12], ['hipR', 0.12], ['knL', 0.1], ['knR', 0.1], ['ftL', 0.09], ['ftR', 0.09]];
const PVP_MIDS = [['pelvis', 'chest', 0.21], ['hipL', 'knL', 0.11], ['hipR', 'knR', 0.11], ['knL', 'ftL', 0.09], ['knR', 'ftR', 0.09], ['shL', 'elL', 0.09], ['shR', 'elR', 0.09], ['chest', 'head', 0.13]];
const PvpShape = {
  rider(rp) {
    if (!rp.cv || !CAR_TYPES[rp.cv[0]] || !CAR_TYPES[rp.cv[0]].bike) return null;
    const C = Coop.cars.get(rp.peer); return C && C.rider ? C.rider : null;
  },
  chest(rp) {
    const g = RagSync.of(rp); if (g) return g.P.chest.clone();
    const rd = this.rider(rp); if (rd) return rd.j.chest.getWorldPosition(V3());
    const k = rp._crK || 0; return V3(rp.pos.x, rp.pos.y + 1.25 - 0.42 * k, rp.pos.z);
  },
  /* the nearest hit along a ray: { t, head } or null */
  ray(rp, o, d) {
    let best = Infinity, head = false;
    const ball = (c, r, hd) => { const t = raySphere(o, d, c, r); if (t < best) { best = t; head = !!hd; } };
    const g = RagSync.of(rp);
    if (g) {
      const P = g.P, m = V3();
      for (const [k, r, hd] of PVP_BALLS) ball(P[k], r, hd);
      for (const [a, b, r] of PVP_MIDS) ball(m.copy(P[a]).add(P[b]).multiplyScalar(0.5), r);
      return best < Infinity ? { t: best, head } : null;
    }
    const rd = this.rider(rp);
    if (rd) {
      const J = rd.j, v = V3();
      ball(J.head.getWorldPosition(v), 0.17, 1); ball(J.chest.getWorldPosition(v), 0.26); ball(J.hips.getWorldPosition(v), 0.25);
      ball(J.kneeL.getWorldPosition(v), 0.12); ball(J.kneeR.getWorldPosition(v), 0.12);
      return best < Infinity ? { t: best, head } : null;
    }
    // standing or crouched: a cylinder for the body, a ball for the head (a head graze still counts)
    const hp = rp.hum.j.head.getWorldPosition(V3()), k = rp._crK || 0;
    const th = raySphere(o, d, hp, 0.17), tb = rayCylY(o, d, rp.pos.x, rp.pos.z, 0.32, rp.pos.y, rp.pos.y + 1.52 - 0.45 * k);
    if (th < Infinity && th <= tb + 0.35) return { t: th, head: true };
    return tb < Infinity ? { t: tb, head: false } : null;
  },
  /* a ray against another player's car (a box turned with it); motorcycles are just the rider */
  rayCar(C, o, d) {
    const T = C.T; if (!T || T.bike) return Infinity;
    const p = C.m.root.position, c = Math.cos(C.yaw), s = Math.sin(C.yaw);
    const ox = o.x - p.x, oz = o.z - p.z;
    const lo = [ox * c - oz * s, o.y - p.y, ox * s + oz * c], ld = [d.x * c - d.z * s, d.y, d.x * s + d.z * c];
    const mn = [-T.w / 2, 0.2, -T.len / 2], mx = [T.w / 2, T.h, T.len / 2];
    let t0 = 0, t1 = 400;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(ld[i]) < 1e-8) { if (lo[i] < mn[i] || lo[i] > mx[i]) return Infinity; continue; }
      let a = (mn[i] - lo[i]) / ld[i], b = (mx[i] - lo[i]) / ld[i]; if (a > b) { const q = a; a = b; b = q; }
      t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return Infinity;
    }
    return t0 > 0 ? t0 : Infinity;
  },
  /* is a point inside their car (a little padding)? */
  inCar(C, x, z, pad) {
    const p = C.m.root.position, c = Math.cos(C.yaw), s = Math.sin(C.yaw), ox = x - p.x, oz = z - p.z;
    const lx = ox * c - oz * s, lz = ox * s + oz * c;
    return Math.abs(lx) < C.T.w / 2 + pad && Math.abs(lz) < C.T.len / 2 + pad ? { lx, lz } : null;
  }
};

/* ---------------- what other players' hits do to me ---------------- */
const PVP_LOCK_KEYS = ['Ability1', 'Ability2', 'Ability3', 'Ability4', 'Util1', 'Util2', 'Util3', 'Honk', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'KeyE', 'KeyQ', 'KeyR', 'KeyF', 'KeyG', 'KeyH', 'KeyB', 'KeyX', 'KeyC', 'KeyZ', 'KeyV',
  'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const Stun = {
  t: 0, jam: 0, book: 0, _ui: null,
  reset() { this.t = 0; this.jam = 0; this.book = 0; this.paint(); },
  onHit(d, rp, from) {
    const OW = OpenWorld, c = OW.car;
    const dir = V3(Player.pos.x - from.x, 0, Player.pos.z - from.z); if (dir.lengthSq() < 1e-4) dir.set(rand(-1, 1), 0, rand(-1, 1)); dir.normalize();
    if (d.k === 'fist' || d.k === 'stand') { Sfx.punch(Player.pos); OW.shake(0.18); }
    // on a motorcycle: five hits and you're off
    if (c) { if (c.T.bike && d.k !== 'boom') PvpBike.hit(dir); return; }
    // already on the ground: being hit gets you up faster, and the body jerks with it
    const T = StreetLife.tum;
    if (T) {
      T.fast = true;
      if (!T.rag.sleep) for (const k of ['chest', 'pelvis', 'head', 'shL', 'shR']) T.rag.prev[k].addScaledVector(dir, -0.018);
      return;
    }
    if (StreetLife.getUp) StreetLife.getUp.fast = true;
    if (+d.st > 0) this.t = Math.max(this.t, clamp(+d.st, 0, 6));
    if (+d.jam > 0) this.jam = Math.max(this.jam, clamp(+d.jam, 0, 5));
    if (+d.book > 0) this.book = Math.max(this.book, clamp(+d.book, 0, 8));
    if (Array.isArray(d.kb) && d.kb.length === 3) {
      const x = clamp(+d.kb[0] || 0, -20, 20), y = clamp(+d.kb[1] || 0, -20, 20), z = clamp(+d.kb[2] || 0, -20, 20);
      const swim = typeof Sea !== 'undefined' && Sea.swimming;
      if (y > 2 && !swim && !OW.downing && Player.hp > 0) { this.t = 0; StreetLife.startTumble({ from: Player.pos.clone(), vel: V3(x, 0, z), yaw: Player.yaw, side: V3(), dmg: 0 }); }
      else { Player.vel.x += x; Player.vel.z += z; }
    }
  },
  tick(dt) {
    const OW = OpenWorld;
    if (OW.downing || Player.downed || OW.car || Game.mode !== OW) { this.t = 0; this.jam = 0; }
    if (this.t > 0) this.t -= dt; if (this.jam > 0) this.jam -= dt; if (this.book > 0) this.book -= dt;
    this.paint();
  },
  ui() {
    if (this._ui) return this._ui;
    const el = h('div', { id: 'pvpStun' });
    el.style.cssText = 'position:fixed;left:50%;top:61%;transform:translateX(-50%);font:900 14px/1.5 system-ui,Arial,sans-serif;letter-spacing:.2em;color:#ff7a66;text-shadow:0 2px 6px #000,0 0 2px #000;pointer-events:none;opacity:0;transition:opacity .1s;z-index:30;text-align:center;white-space:nowrap';
    document.body.append(el); return (this._ui = el);
  },
  paint() {
    const lines = [];
    if (this.t > 0) lines.push('STAGGERED');
    if (this.jam > 0) lines.push('GUN JAMMED');
    if (this.book > 0) lines.push('BOOKED: YOU TAKE MORE DAMAGE');
    const el = this._ui || (lines.length ? this.ui() : null); if (!el) return;
    const txt = lines.join('\n'); if (el._t !== txt) { el._t = txt; el.textContent = ''; lines.forEach((l, i) => { if (i) el.append(h('br')); el.append(l); }); }
    el.style.opacity = lines.length ? 1 : 0;
  },
  /* while staggered, movement and attack keys do nothing (the camera still turns) */
  masked(fn) {
    const K = Input.keys, D = Input.down, M = Input.mouse, ml = M.l, mr = M.r, md = M.lDown;
    const k2 = Object.assign({}, K), d2 = Object.assign({}, D);
    const gunOnly = !(this.t > 0);
    if (!gunOnly) { for (const c of PVP_LOCK_KEYS) { delete k2[c]; delete d2[c]; } M.r = false; }
    M.l = false; M.lDown = false;
    Input.keys = k2; Input.down = d2;
    try { return fn(); }
    finally {
      // keys pressed or released during the frame are kept
      for (const c in Input.keys) if (!(c in K) || Input.keys[c] !== k2[c]) K[c] = Input.keys[c];
      Input.keys = K; Input.down = D; M.l = ml; M.r = mr; M.lDown = md;
    }
  }
};

/* ---------------- Stand moves hit other players ---------------- */
const SS_COL = { smash: '#ffd36b', heal: '#7ee08a', erase: '#5b7fd8', freeze: '#9be08f', book: '#f4efe2', bomb: '#ff8a2a', rain: '#62d0ff', shift: '#c38bff', buff: '#3faa5a', wait: '#ff9fc0' };
const StandPvp = {
  a0: 0, t: 0, tick: 0, did: null, wet: new Map(), grabbed: null, rainT: 0, rains: [],
  /* other players in a cone in front of me, nearest first */
  cone(range, dot) {
    const out = [], f = StandCtl.fwd(), P = Player.pos, eye = R.camera.position;
    for (const rp of Coop.targets()) {
      const c = Coop.chest(rp), dv = c.clone().sub(P); if (Math.abs(dv.y - 1) > 2.4) continue; dv.y = 0; const L = dv.length();
      if (L > range || (L > 1.1 && dv.normalize().dot(f) < dot)) continue;
      if (!losClear(eye, c)) continue;
      out.push({ rp, c, L });
    }
    return out.sort((a, b) => a.L - b.L);
  },
  around(p, r) {
    const out = [];
    for (const rp of Coop.targets()) { const c = Coop.chest(rp), L = c.distanceTo(p); if (L <= r && losClear(V3(p.x, p.y + 0.6, p.z), c)) out.push({ rp, c, L }); }
    return out;
  },
  hit(o, dmg, x, spark = '#ffd36b') {
    Coop.hit(o.rp, dmg * Player.dmgMul, 'stand', x);
    FX.particles(o.c, 3, FX.geo.spark, FX.mat(spark, true), 3, 0.2, 4); Sfx.punch(o.rp.pos);
  },
  launch(f, out = 5, up = 3.4) { return [f.x * out, up, f.z * out]; },
  away(from, o, out = 6, up = 3.4) { const d = V3(o.c.x - from.x, 0, o.c.z - from.z); if (d.lengthSq() < 1e-4) d.copy(StandCtl.fwd()); d.normalize(); return [d.x * out, up, d.z * out]; },
  /* every frame, after the Stand has moved */
  update(dt) {
    const S = StandCtl, a = S.summoned ? (S.act | 0) : 0;
    const live = Coop.live() && Coop.remotes.size > 0;
    this.rainTick(dt, live);
    for (const [peer, w] of this.wet) { w.t -= dt; if (w.t <= 0) this.wet.delete(peer); }
    const start = a !== this.a0; this.a0 = a;
    if (start) { this.t = 0; this.tick = 0; this.did = new Set(); } else this.t += dt;
    if (!a || !live) return;
    const d = S.def(), kit = d && d.kit, K = S.kit ? S.kit() : null, f = S.fwd();
    this.tick += dt;
    const every = s => { if (this.tick >= s) { this.tick = 0; return true; } return false; };
    const once = (o, fn) => { if (this.did.has(o.rp.peer)) return; this.did.add(o.rp.peer); fn(o); };
    if (kit === 'nr') {
      if (a === 1 && every(0.2)) for (const o of this.cone(9, 0.88)) { this.hit(o, 3, { st: 0.25 }, '#9fdcff'); const w = this.wet.get(o.rp.peer) || { n: 0, t: 0 }; w.n = Math.min(3, w.n + 0.25); w.t = 8; this.wet.set(o.rp.peer, w); }
      if (a === 3 && start) {
        for (const o of this.cone(16, -1)) {
          const w = this.wet.get(o.rp.peer), n = w ? Math.floor(w.n) : 0;
          if (n >= 3) this.hit(o, 95, { st: 2.6 }, '#62d0ff'); else if (n >= 2) this.hit(o, 45, { st: 2.5 }, '#62d0ff'); else if (n >= 1) this.hit(o, 20, { st: 1.5 }, '#62d0ff'); else if (o.L < 8) this.hit(o, 12, { st: 1 }, '#62d0ff');
          this.wet.delete(o.rp.peer);
        }
      }
    } else if (kit === 'hustle') {
      const grab = K && K.grab, combo = K && K.combo, run = K && K.run;
      if (grab && !this.grabbed) { const o = this.cone(2.4, 0.45)[0]; if (o) { this.grabbed = o.rp; this.hit(o, 20, { st: 2.2 }, '#ffd23f'); this.chokeT = 0; } else this.grabbed = false; }
      if (!grab && !combo) this.grabbed = null;
      if ((grab || combo) && this.grabbed) {
        const rp = this.grabbed, o = { rp, c: Coop.chest(rp), L: Coop.chest(rp).distanceTo(Player.pos) };
        if (o.L > 3.8 || !Coop.remotes.has(rp.peer)) this.grabbed = null;
        else if ((this.chokeT = (this.chokeT || 0) + dt) > 0.5) { this.chokeT = 0; Coop.hit(rp, (combo ? 10 : 6) * Player.dmgMul, 'stand', { st: combo ? 0.9 : 0.6 }); }
      }
      if (a === 3 && start) for (const o of this.cone(3.2, 0.45).slice(0, 1)) this.hit(o, 16, { st: 0.6, kb: this.launch(f, 7, 3.2) });
      if ((a === 7 || a === 8) && start) for (const o of this.cone(3, 0.4).slice(0, 1)) this.hit(o, a === 8 ? 14 : 10, { st: 0.7 });
      if (a === 4 && run) for (const o of this.cone(1.9, 0.2)) once(o, o => this.hit(o, run.rage ? 34 : 26, { kb: this.launch(f, 6, 3) }, '#e23b32'));
      if (a === 5 && start) for (const o of this.around(Player.pos, 4.2)) this.hit(o, 30, { kb: this.away(Player.pos, o, 6, 3.6) }, '#ffd23f');
    } else if (kit === 'bm') {
      if (a === 1 && start) for (const o of this.cone(2.6, 0.55).slice(0, 1)) this.hit(o, 18, { st: 0.62 }, '#ff7ad9');
      if (a === 2) for (const o of this.cone(5, 0.5).slice(0, 1)) once(o, o => this.hit(o, 55, { st: 1 }, '#ff7ad9'));
    } else if (kit === 'mk') {
      const D = K && K.drone;
      if (D && D.pos && (D.mode === 'peck' || D.mode === 'jump') && every(0.25)) {
        for (const rp of Coop.targets()) { const c = Coop.chest(rp); if (c.distanceTo(D.pos) < 1.7) this.hit({ rp, c }, 5, { st: 0.5 }, '#ff8a2a'); }
      }
    } else if (kit === 'sop') {
      if (a === 3) for (const o of this.cone(2.2, 0)) once(o, o => this.hit(o, 30, { st: 2.5 }, '#f4c63a'));
      if (a === 6 && start) for (const o of this.cone(25, 0.9).slice(0, 1)) this.hit(o, 30, { st: 0.4 }, '#f4c63a');
    } else if (kit === 'sp') {
      if (a === 3 && start) for (const o of this.cone(3.4, 0.45).slice(0, 1)) this.hit(o, 30, { kb: this.launch(f, 6, 3.4) }, '#7262d2');
      if (a === 4) {
        if (start) { const o = this.cone(2.4, 0.45)[0]; this.grabbed = o ? o.rp : null; if (o) this.hit(o, 15, { st: 3.2 }, '#7262d2'); this.chokeT = 0; }
        else if (this.grabbed && (this.chokeT = (this.chokeT || 0) + dt) > 0.5) { this.chokeT = 0; Coop.hit(this.grabbed, 4 * Player.dmgMul, 'stand', { st: 0.7 }); }
      }
      if (a === 10 && start) { const rp = this.grabbed; if (rp && Coop.remotes.has(rp.peer)) this.hit({ rp, c: Coop.chest(rp) }, 40, { kb: this.launch(f, 9, 4) }, '#7262d2'); this.grabbed = null; }
      if (a === 5 && start) for (const o of this.cone(2.6, 0.45).slice(0, 1)) this.hit(o, 22, { st: 2.6 }, '#e8b93a');
      if (a === 6 && start) for (const o of this.cone(3, 0.45).slice(0, 1)) this.hit(o, 30, { kb: this.launch(f, 3, 2.6) }, '#e8b93a');
      if (a === 7 && every(0.3)) for (const o of this.cone(12, 0.5)) { const v = V3(Player.pos.x - o.c.x, 0, Player.pos.z - o.c.z); if (v.length() > 1.6) { v.normalize().multiplyScalar(2.4); Coop.hit(o.rp, 1, 'stand', { st: 0.35, kb: [v.x, 0, v.z] }); } }
      if (a === 8 && start) for (const o of this.around(Player.pos, 4.2)) this.hit(o, 40, { kb: this.away(Player.pos, o, 5, 3.4) }, '#7262d2');
      if (a === 9 && start) {
        const o = R.camera.position.clone(), dd = Player.forward(); let best = null, bt = 12;
        for (const rp of Coop.targets()) { const r = PvpShape.ray(rp, o, dd); if (r && r.t < bt) { bt = r.t; best = rp; } }
        if (best && bt < Combat.raycast(o, dd, 12).t) this.hit({ rp: best, c: o.clone().addScaledVector(dd, bt) }, 30, { st: 0.5 }, '#e8b93a');
      }
    } else if (kit) {
      // any other Stand kit: its big moves land once on whoever is in front
      if (a > 2 && start) for (const o of this.cone(3.2, 0.45).slice(0, 1)) this.hit(o, 18, { st: 0.4 });
    }
  },
  /* the simple Stands' specials */
  special(kind, def) {
    if (!Coop.live() || !Coop.remotes.size) return;
    const f = StandCtl.fwd(), P = Player.pos;
    if (kind === 'smash') for (const o of this.cone(3.8, 0.45)) this.hit(o, 70, { st: 1, kb: this.launch(f, 5, 3.2) });
    else if (kind === 'erase') for (const o of this.cone(14, 0.75)) { const v = P.clone().addScaledVector(f, 1.8).sub(o.c); v.y = 0; v.multiplyScalar(1.4); this.hit(o, 45, { st: 0.6, kb: [v.x, 0, v.z] }, '#5b7fd8'); }
    else if (kind === 'freeze') for (const o of this.cone(12, 0.55)) this.hit(o, 10, { st: 4 }, '#9be08f');
    else if (kind === 'book') {
      const o = R.camera.position.clone(), dd = Player.forward(); let best = null, bt = 60;
      for (const rp of Coop.targets()) { const r = PvpShape.ray(rp, o, dd); if (r && r.t < bt) { bt = r.t; best = rp; } }
      if (best && bt < Combat.raycast(o, dd, 60).t) this.hit({ rp: best, c: Coop.chest(best) }, 15, { st: 6, book: 6 }, '#f4efe2');
    }
    else if (kind === 'shift') for (const o of this.cone(10, 0.55)) { const v = V3(o.c.x - P.x, 0, o.c.z - P.z).normalize().multiplyScalar(6); this.hit(o, 15, { st: 1.2, jam: 3, kb: [v.x, 0, v.z] }, '#c38bff'); }
    else if (kind === 'wait') for (const o of this.around(P, 16)) this.hit(o, 5, { st: 3 }, '#ff9fc0');
    // the others see the move happen
    const ex = kind === 'rain' && StandCtl.extra ? [+StandCtl.extra.x.toFixed(2), +StandCtl.extra.y.toFixed(2), +StandCtl.extra.z.toFixed(2)] : 0;
    Coop.emit('fx', { k: 'ss', kind, ab: String((def && def.ability) || 'Special').slice(0, 28), x: +P.x.toFixed(2), y: +P.y.toFixed(2), z: +P.z.toFixed(2), ex });
  },
  /* rain from my Stand keeps falling on whoever stands in it */
  rainTick(dt, live) {
    const S = StandCtl;
    if (live && S.extraT > 0 && S.extra && (this.rainT += dt) > 0.16) {
      this.rainT = 0;
      for (const o of this.around(S.extra, 4.4)) Coop.hit(o.rp, 6 * Player.dmgMul, 'stand', { st: 0.35 });
    }
    // and rain from theirs, drawn on my screen
    for (let i = this.rains.length - 1; i >= 0; i--) {
      const r = this.rains[i]; r.t -= dt; if (r.t <= 0) { this.rains.splice(i, 1); continue; }
      if ((r.acc = (r.acc || 0) + dt) > 0.05) { r.acc = 0; FX.particles(V3(r.p.x + rand(-4, 4), r.p.y + 6, r.p.z + rand(-4, 4)), 2, FX.geo.drop, FX.mat('#9fdcff'), 1, 0.6, 22); }
    }
  },
  /* another player used a Stand special: show it */
  remoteFx(m, d) {
    if (d.k !== 'ss') return;
    const rp = Coop.remotes.get(m.peer), p = V3(+d.x, +d.y, +d.z);
    if (!rp || ![p.x, p.y, p.z].every(Number.isFinite) || p.distanceTo(R.camera.position) > 220) return;
    const kind = String(d.kind || ''), col = SS_COL[kind] || '#ffd36b', f = V3(Math.sin(rp.yaw || 0), 0, Math.cos(rp.yaw || 0));
    const name = String(d.ab || 'Special').replace(/[^\w '!?.-]/g, '').slice(0, 28).toUpperCase() || 'SPECIAL';
    FX.text(p.clone().add(V3(0, 2.1, 0)), name + '!', col, 0.4, 1.2);
    Sfx.whoosh();
    if (kind === 'smash') FX.ring(p.clone().addScaledVector(f, 1.5), col, 3, 0.5);
    else if (kind === 'heal' || kind === 'buff') FX.ring(p, col, 3);
    else if (kind === 'erase') FX.ring(p, col, 6);
    else if (kind === 'wait') FX.ring(p, col, 16, 0.9);
    else if (kind === 'freeze' || kind === 'shift') FX.ring(p.clone().addScaledVector(f, 4), col, 5, 0.6);
    else if (kind === 'rain' && Array.isArray(d.ex)) {
      const e = V3(+d.ex[0], +d.ex[1], +d.ex[2]);
      if ([e.x, e.y, e.z].every(Number.isFinite) && e.distanceTo(p) < 80) { FX.ring(e, col, 4.2, 2.6); this.rains.push({ p: e, t: 2.6 }); }
    }
  },
  clear() { this.a0 = 0; this.grabbed = null; this.wet.clear(); this.rains.length = 0; }
};

/* ---------------- other players look like they're fighting ---------------- */
const PvpLook = {
  tick(rp, dt) {
    const h = rp.hum; if (!h || rp.cv || rp.dn || rp.rg) return;
    // they threw a punch: swing the arm (left, right, left...)
    if (rp.pnNet != null && rp.pnNet !== rp._pn0) { if (rp._pn0 != null) { rp._puT = 0.26; rp._puR = !rp._puR; } rp._pn0 = rp.pnNet; }
    if (rp._puT > 0) {
      rp._puT -= dt; const k = Math.sin(Math.PI * clamp(1 - rp._puT / 0.26, 0, 1));
      const sh = rp._puR ? h.j.shR : h.j.shL, el = rp._puR ? h.j.elR : h.j.elL;
      sh.rotation.x = lerp(sh.rotation.x, -1.55, k); sh.rotation.z = lerp(sh.rotation.z, 0, k); el.rotation.x = lerp(el.rotation.x, -0.08, k);
      if (h.j.chest) h.j.chest.rotation.y += (rp._puR ? 0.32 : -0.32) * k;
    }
    // I hit them: they flinch
    if (rp._flT > 0) {
      rp._flT -= dt; const k = Math.sin(Math.PI * clamp(rp._flT / 0.32, 0, 1));
      if (h.j.spine) h.j.spine.rotation.x -= 0.38 * k; if (h.j.neck) h.j.neck.rotation.x -= 0.3 * k;
    }
  }
};

/* ---------------- motorcycles: you're out in the open ---------------- */
const PvpBike = {
  hits: 0, t: 0,
  hit(dir) {
    this.hits++; this.t = 5;
    if (this.hits >= 5) { this.hits = 0; UI.toast('Knocked off your bike!', 'red', 1800); this.knockOff(dir.clone().multiplyScalar(3)); }
    else if (this.hits >= 3) OWHud.note(`Hit on your bike (${this.hits}/5)`);
  },
  knockOff(vec) {
    const OW = OpenWorld, c = OW.car; if (!c || !c.T.bike || OW.downing || Player.hp <= 0) return;
    const v = c.vel.clone();
    OW.exitCar(true);
    if (!StreetLife.tum && !OW.car) StreetLife.startTumble({ from: Player.pos.clone().add(V3(0, 0.5, 0)), vel: V3(v.x * 0.5 + vec.x, 0, v.z * 0.5 + vec.z), yaw: Player.yaw, side: V3(), dmg: 0 });
  },
  tick(dt) { if (this.t > 0 && (this.t -= dt) <= 0) this.hits = 0; }
};

/* ---------------- other players' cars are solid ---------------- */
const CarPvp = {
  cd: new Map(),
  circlesOf(C) {
    const T = C.T, r = T.w / 2, n = Math.max(1, Math.round(T.len / T.w)), p = C.m.root.position, fx = Math.sin(C.yaw), fz = Math.cos(C.yaw), out = [];
    for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : -T.len / 2 + r + (T.len - 2 * r) * i / (n - 1); out.push(p.x + fx * t, p.z + fz * t, t); }
    return out;
  },
  /* my car (or one of my traffic cars) against theirs: only mine moves here; their game moves theirs */
  bump(a, C, rp) {
    const ca = a.circles(), cb = this.circlesOf(C), ra = a.T.w / 2, rb = C.T.w / 2;
    let hit = 0, nx = 0, nz = 0, px = 0, pz = 0;
    const ma = a.T.mass * (a.wreck ? 1.5 : 1), mb = C.T.mass;
    for (let i = 0; i < ca.length; i += 3) for (let j = 0; j < cb.length; j += 3) {
      const dx = ca[i] - cb[j], dz = ca[i + 1] - cb[j + 1], d2 = dx * dx + dz * dz, Rr = ra + rb;
      if (d2 >= Rr * Rr || d2 < 1e-8) continue;
      const d = Math.sqrt(d2), push = Rr - d, ux = dx / d, uz = dz / d, wa = mb / (ma + mb);
      a.pos.x += ux * push * wa; a.pos.z += uz * push * wa;
      hit++; nx += ux; nz += uz; px += cb[j] + ux * rb; pz += cb[j + 1] + uz * rb;
    }
    if (!hit) return 0;
    const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; px /= hit; pz /= hit;
    const rax = px - a.pos.x, raz = pz - a.pos.z;
    const vax = a.vel.x + a.yawRate * raz, vaz = a.vel.z - a.yawRate * rax;
    const rv = (vax - C.vel.x) * nx + (vaz - C.vel.z) * nz;
    if (rv >= 0) return 0;
    const Ia = ma * a.kI, rna = raz * nx - rax * nz;
    const j = -(1.25) * rv / (1 / ma + 1 / mb + rna * rna / Ia);
    a.vel.x += nx * j / ma; a.vel.z += nz * j / ma; a.yawRate = clamp(a.yawRate + rna * j / Ia, -6, 6);
    const f = a.fwd(); a.vf = a.vel.x * f.x + a.vel.z * f.z;
    const v = -rv;
    if (v > 2.5) {
      const other = { driver: a === OpenWorld.car ? 'remote' : 'player', pos: C.pos, vel: C.vel, T: C.T };
      a.impact(v * Math.sqrt(mb / (ma + mb)) * 1.3, other);
      a.dentAt(px, a.y + 0.6, pz, nx, nz, v * 1.2);
      if (v > 7 && typeof Destruct !== 'undefined') Destruct.sparks(V3(px, a.y + 0.6, pz), Math.round(v));
      if (a === OpenWorld.car && rp) Coop.hitBy = { peer: rp.peer, n: rp.n, t: performance.now() };
      // a hard hit on a motorcycle throws you off
      if (a === OpenWorld.car && a.T.bike && v > 9) PvpBike.knockOff(V3(nx, 0, nz).multiplyScalar(4));
    }
    return v;
  },
  update(dt) {
    const OW = OpenWorld; if (!Coop.live() || !Coop.cars.size) return;
    for (const [peer, t] of this.cd) if (t - dt <= 0) this.cd.delete(peer); else this.cd.set(peer, t - dt);
    const me = OW.car, riding = typeof Ride !== 'undefined' && Ride.on, foot = !me && !riding && !OW.downing && !StreetLife.tum && Player.hp > 0 && !(typeof Sea !== 'undefined' && Sea.swimming);
    for (const [peer, C] of Coop.cars) {
      const rp = Coop.remotes.get(peer); if (!rp || !rp.cv) continue;
      const p = C.m.root.position;
      // they drove into me
      if (foot && Math.abs(Player.pos.y - p.y) < 1.6) {
        const box = PvpShape.inCar(C, Player.pos.x, Player.pos.z, 0.35);
        if (box) {
          const sp = Math.hypot(C.vel.x - Player.vel.x, C.vel.z - Player.vel.z);
          if (C.speed > 4.5 && !this.cd.has(peer)) {
            this.cd.set(peer, 1.2);
            const dmg = clamp((sp - 3.5) * 4.5, 6, 95) * (C.T.bike ? 0.6 : 1);
            Coop.hitBy = { peer, n: rp.n, t: performance.now() };
            Player.damage(dmg, p.clone());
            Sfx.noise({ type: 'lowpass', freq: 380, gain: 0.7, dur: 0.18 }); Sfx.punch(Player.pos); OW.shake(0.6);
            const side = V3(Player.pos.x - p.x, 0, Player.pos.z - p.z); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize();
            if (Player.hp > 0 && !OW.downing) StreetLife.startTumble({ from: Player.pos.clone(), vel: V3(C.vel.x * 0.85 + side.x * 2, 0, C.vel.z * 0.85 + side.z * 2), yaw: Player.yaw, side: side.multiplyScalar(0.6), dmg: 0 });
            Coop.emit('fx', { k: 'run', to: peer });
          } else {
            // slow: just shoved out of the way
            const c = Math.cos(C.yaw), s = Math.sin(C.yaw), hw = C.T.w / 2 + 0.36, hl = C.T.len / 2 + 0.36;
            let { lx, lz } = box;
            if (hw - Math.abs(lx) < hl - Math.abs(lz)) lx = Math.sign(lx || 1) * hw; else lz = Math.sign(lz || 1) * hl;
            Player.pos.x = p.x + lx * c + lz * s; Player.pos.z = p.z - lx * s + lz * c;
          }
        }
      }
      // car against car
      if (me && !me.wreck) this.bump(me, C, rp);
      // their car pushes my traffic about
      for (const a of Traffic.cars) {
        if (a === me || a.disposed || Math.abs(a.pos.x - p.x) > 7 || Math.abs(a.pos.z - p.z) > 7) continue;
        this.bump(a, C, null);
      }
    }
    // I drove into them: thump
    if (me && me.speed > 4.5) for (const rp of Coop.remotes.values()) {
      if (rp.cv || rp.dn || rp.rg || (typeof Ride !== 'undefined' && Ride.of(rp)) || this.cd.has('me' + rp.peer)) continue;
      const c = Math.cos(me.yaw), s = Math.sin(me.yaw), ox = rp.pos.x - me.pos.x, oz = rp.pos.z - me.pos.z;
      if (Math.abs(ox * c - oz * s) < me.T.w / 2 + 0.35 && Math.abs(ox * s + oz * c) < me.T.len / 2 + 0.35 && Math.abs(rp.pos.y - me.y) < 1.6) {
        this.cd.set('me' + rp.peer, 1.2); Sfx.noise({ type: 'lowpass', freq: 380, gain: 0.6, dur: 0.16 }); OW.shake(0.35); me.vel.multiplyScalar(0.88);
      }
    }
  }
};

/* ---------------- wiring ---------------- */
{
  const OW = OpenWorld;

  // the whole frame: staggered players can't move or attack; then the PvP checks
  const up0 = OW.update;
  OW.update = function (dt) {
    if (Game.mode !== this || !this.W) return up0.apply(this, arguments);
    Stun.tick(dt);
    const lock = (Stun.t > 0 || (Stun.jam > 0 && Player.slot === 1)) && !this.car && !StreetLife.tum && !this.downing;
    const r = lock ? Stun.masked(() => up0.apply(this, arguments)) : up0.apply(this, arguments);
    if (Game.mode === this && this.W) {
      PvpBike.tick(dt);
      try { CarPvp.update(dt); } catch (e) { console.warn('CarPvp', e); }
      if (this.car && typeof Crouch !== 'undefined' && Crouch.on) Crouch.set(false, true);
    }
    return r;
  };
  const en0 = OW.enter, ex0 = OW.exit;
  OW.enter = function () { Stun.reset(); StandPvp.clear(); RagSync.clearAll(); CarPvp.cd.clear(); PvpBike.hits = 0; return en0.apply(this, arguments); };
  OW.exit = function () { Stun.reset(); StandPvp.clear(); RagSync.clearAll(); return ex0.apply(this, arguments); };
  const down0 = OW.down;
  OW.down = function () { Stun.reset(); return down0.apply(this, arguments); };

  // Stands
  const su0 = StandCtl.update;
  StandCtl.update = function (dt) {
    const r = su0.apply(this, arguments);
    if (Game.mode === OW) { try { StandPvp.update(dt); } catch (e) { console.warn('StandPvp', e); } }
    return r;
  };
  const sp0 = StandCtl.special;
  StandCtl.special = function () {
    const r = sp0.apply(this, arguments);
    if (Game.mode === OW) { const d = this.def(); try { StandPvp.special(d && (d.kind || 'smash'), d); } catch (e) { console.warn('StandPvp', e); } }
    return r;
  };
  // a Stand's bomb hurts other players too (the blast itself is only a noise for the police)
  const sb0 = StandCtl.boom;
  StandCtl.boom = function (p) {
    const r = sb0.apply(this, arguments);
    if (Game.mode === OW && Coop.live() && p) Coop.emit('fx', { k: 'boom', x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), r: 4.5, dmg: 140, pv: 90, on: 0, bp: 1 });
    return r;
  };

  // shot or hit while down: up 50% sooner
  const tu0 = StreetLife.tumbleUpdate;
  StreetLife.tumbleUpdate = function (dt) {
    const T = this.tum;
    if (T && T.fast) { T.t += dt * 0.5; if (T.rag.still > 0) T.rag.still += dt * 0.5; }
    return tu0.apply(this, arguments);
  };
  const gu0 = StreetLife.getUpTick;
  StreetLife.getUpTick = function (dt) {
    if (this.getUp && this.getUp.fast) this.getUp.t += dt * 0.5;
    return gu0.apply(this, arguments);
  };

  // motorcycles are 50% quicker to steal: a shorter lock pick, one less key to pull a rider off
  const fo0 = OW.footOptions;
  OW.footOptions = function () {
    const o = fo0.apply(this, arguments);
    if (o && typeof o.id === 'string' && o.id.startsWith('pick') && o.hold) {
      const c = Traffic.cars.find(c => 'pick' + c.id === o.id);
      if (c && c.T.bike) o.hold = +(o.hold / 1.5).toFixed(2);
    }
    return o;
  };
  const sj0 = StreetLife.startJack;
  StreetLife.startJack = function (c) {
    const r = sj0.apply(this, arguments);
    const Q = this.qte;
    if (Q && Q.c === c && c.T.bike && Q.keys.length > 1 && Q.caps && Q.caps.length === Q.keys.length) {
      Q.keys.pop(); const cap = Q.caps.pop(); if (cap && cap.remove) cap.remove();
      Q.win *= 1.15;
    }
    return r;
  };

  // stars come 25% slower
  const wa0 = Wanted.add;
  Wanted.add = function (heat, why, o) { return wa0.call(this, heat * 0.75, why, o); };

  /* no more cars and people appearing out of thin air in front of you */
  const sw0 = OW.spawner;
  OW.spawner = function (dt) { if (this.spT - dt <= 0) PvpView.upd(); return sw0.apply(this, arguments); };

  OW.spawnTraffic = function (P, minD, maxD, type, driver = 'ai') {
    const W = this.W, early = this.t - (this._fillT || 0) < 3;
    if (!type && !early) minD = Math.max(minD, 80);
    let looks = 0;
    for (let k = 0; k < 14; k++) {
      const e = pick(W.net.edges); if (e.len < 30) continue;
      const dir = Math.random() < 0.5 ? 1 : -1, s = rand(12, e.len - 14);
      const from = dir > 0 ? e.a : e.b, to = dir > 0 ? e.b : e.a, ux = Math.sign(to.x - from.x), uz = Math.sign(to.z - from.z);
      const x = from.x + ux * s - uz * OAHU.LANE, z = from.z + uz * s + ux * OAHU.LANE, d = Math.hypot(x - P.x, z - P.z);
      if (d < minD || d > maxD || !Traffic.clearAt(x, z, 10)) continue;
      // only where you can't see it appear (or far enough that it fades in out of the haze)
      if (!early && d < 150 && looks++ < 8 && PvpView.seen(x, OAHU.SLAB, z, 3)) continue;
      let ty = type; if (!ty) { const r = Math.random(); ty = r < 0.5 ? 'compact' : r < 0.71 ? 'suv' : r < 0.83 ? 'truck' : r < 0.94 ? 'moto' : 'cruiser'; }
      const c = Traffic.spawnOnEdge(e, dir, s, ty, { driver: ty === 'cruiser' ? 'cop' : driver });
      c.ai = new TrafficAI(c, e, dir); this.syncAI(c);
      return c;
    }
    return null;
  };

  /* parked cars: the street fills up while the screen fades in, after that only out of sight */
  OW.parkedTick = function (P, maxN = 4) {
    const early = this.t - (this._fillT || 0) < 3;
    let have = 0;
    for (const s of this.spots) {
      if (!s.car) continue;
      const c = s.car, d = Math.hypot(s.x - P.x, s.z - P.z);
      if (d > 110 && !c.touched && !c.driver && Math.hypot(c.pos.x - s.x, c.pos.z - s.z) < 2 && !PvpView.seen(c.pos.x, c.y || 0, c.pos.z)) { Traffic.remove(c); continue; }
      have++;
    }
    const room = Math.min(early ? 26 : maxN, 26 - have); if (room <= 0) return;
    const near = [];
    for (const s of this.spots) { if (s.car || s.used) continue; const d = Math.hypot(s.x - P.x, s.z - P.z); if (d < 95 && (early || d > 22)) near.push([d, s]); }
    near.sort((a, b) => a[0] - b[0]);
    let added = 0, looks = 0;
    for (const [, s] of near) {
      if (added >= room) break;
      if (!early) { if (looks++ > 10) break; if (PvpView.seen(s.x, OAHU.SLAB, s.z, 3)) continue; }
      // every screen rolls the same car for the same spot (see MPCars in mpfix.js), so the street looks the same to everyone
      const idx = this.spots.indexOf(s);
      const mk = () => {
        const r = Math.random(), type = s.type || (s.types ? pick(s.types) : r < 0.56 ? 'compact' : r < 0.82 ? 'suv' : r < 0.9 && s.kind !== 'street' ? 'truck' : 'moto');
        const fam = s.fixed && s.type === 'compact';
        s.car = Traffic.add(new Car(type, { x: s.x, z: s.z, yaw: s.yaw, color: s.color, driver: null, spot: s, locked: fam ? false : undefined }));
        if (fam) s.car.family = true;
      };
      if (typeof MPCars !== 'undefined') MPCars.seeded('spot' + idx + ':' + MPCars.hour(), mk); else mk();
      s.car.sid = 'p' + idx;
      added++;
    }
  };

  const sped0 = OW.spawnPed;
  OW.spawnPed = function (P, minD = 35, maxD = 85) {
    const early = this.t - (this._fillT || 0) < 3;
    if (early) return sped0.call(this, P, minD, maxD);
    for (let k = 0; k < 6; k++) {
      const s = this.ringPoint(P, minD, maxD); if (!s) return null;
      if (Math.hypot(s.x - P.x, s.z - P.z) < 70 && PvpView.seen(s.x, OAHU.SLAB, s.z, 1)) continue;
      const e = Enemies.add(new Ped(V3(s.x, OAHU.SLAB, s.z), { ring: s.ring, ri: s.ri, dir: 1, yaw: rand(-3, 3) }));
      if (Math.random() < 0.5) { e.dir = -1; e.ri = (s.ri - 1 + s.ring.pts.length) % s.ring.pts.length; }
      return e;
    }
    return null;
  };
}
