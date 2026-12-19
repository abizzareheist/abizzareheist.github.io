'use strict';
/* ============================================================
   STAND PILOTING
   With your Stand out, press the summon key twice and you are the Stand: you see through its eyes and move it
   around on its own, as far as that Stand can go. Your real body stays where you left it, standing still, and it
   is the thing that gets hurt. Press the summon key again, or take more than a tenth of your health in hits,
   and the Stand flies back to your side and fades.

   How it works: everything in the game that asks "where is the player" still gets your real body. Only while the
   movement code and the Stand's own moves run does Player turn into the Stand for a moment (Pilot.enter/leave).
   pilotview.js draws the first-person view and each Stand's own senses.
   ============================================================ */

/* ---------------- every Stand: how far it goes, how it moves, what needs you there ----------------
   r: metres it can go from your body · eye/H/R: its size · back: how far behind its eyes the moves are measured from
   (a Stand fights a step in front of you) · need: moves that need your own body, with the reason · fly: starts in the air
   no: can't be piloted at all, with the reason */
const PILOT_ME = 'That one needs you there in person.';
const PILOT = {
  sp: { r: 8, need: {} },
  sptw: { r: 9, need: { Ability1: 'You have to be there to blink with it.', Ability3: 'They have to hit you, and you are over there.' } },
  tw: { r: 10, need: { Ability2: 'The knives are yours to throw. You have to be there.' } },
  kq: { r: 8, need: {} },
  hand: { r: 7, need: { Ability3: 'They have to hit you, and you are over there.' } },
  ws: { r: 20, need: { Ability4: 'The disc goes in your own head. You have to be there.' } },
  cmoon: { r: 20, need: {}, tap: { Ability1: 1 } },
  mih: { r: 12, eye: 1.95, need: { Ability2: 'The knives are yours to throw. You have to be there.', Ability3: 'You run that one together. You have to be there.', Ability4: 'The whole world turns around you. You have to be there.' } },
  gd: { r: 28, eye: 1.12, H: 1.5, need: {} },
  vc: { r: 14, eye: 1.5, back: 0.3, need: {} },
  mr: { r: 11, need: {} },
  hg: { r: 100, R: 0.16, H: 0.7, need: {} },
  sc: { r: 12, need: {} },
  ks: { r: 9, need: { Ability3: 'That sticker goes on you. You have to be there.' } },
  sf: { r: 8, need: { Ability3: 'You dive into the floor with it. You have to be there.' } },
  nr: { r: 10, eye: 1.95, H: 2.1, back: 0.5, need: { Ability1: 'It has to stand over you to keep you dry.' } },
  mk: { r: 26, eye: 0.34, H: 0.4, R: 0.2, back: 0.5, fly: true, need: {} },
  sop: { r: 14, eye: 0.36, H: 0.42, R: 0.2, back: 0.4, need: { Ability2: 'They have to hang on to your arms for that.' } },
  pj: { r: 26, eye: 0.3, H: 0.36, R: 0.16, back: 0.3, fly: true, need: { Ability1: 'You do the cooking. You have to be there.', Ability2: 'You do the cooking. You have to be there.', Ability3: 'You do the cooking. You have to be there.', Ability4: 'You do the cooking. You have to be there.' } },
  bm: { r: 16, eye: 0.16, H: 0.22, R: 0.12, back: 0.3, fly: true, eyeball: true, need: { Mouse0: 'It is only an eye. The knife is on your body.', Ability1: 'It is only an eye. Come back for that.', Ability2: 'It is only an eye. Come back for that.', Ability3: 'It is only an eye. Come back for that.' } },
  as: { r: 60, eye: 0.16, H: 0.34, R: 0.22, back: 0, fly: true, plane: true, need: { Ability3: 'You are already flying it.' } },
  d13: { r: 60, eye: 2.0, need: {}, dream: true },
  hustle: { no: 'DO the HUSTLE is your own muscles. It can\'t leave you.' },
  hp: { no: 'Hermit Purple grows out of your hands. It can\'t leave you.' },
  mandom: { no: 'Mandom is wrapped around you. It can\'t leave you.' },
  dud: { no: 'This isn\'t your Stand. It won\'t listen that well.' }
};

const _plA = new THREE.Vector3(), _plB = new THREE.Vector3(), _plQ = new THREE.Quaternion(), _plE = new THREE.Euler();

const Pilot = {
  TAP: 0.27, SPEED: 1.1,
  on: false, ret: null, ctx: 0, id: null, kit: null, C: null, t: 0, fly: false, hurt: 0, tapT: 0, pend: null, L: 0, far: 0, denyT: 0, told: {},
  S: null, B: null, kp: new THREE.Vector3(), ky: 0, ride: 0, rideP: new THREE.Vector3(), av: null, cam0: null, avT: 0, lit: null,
  blank() { return { pos: V3(), vel: V3(), yaw: 0, pitch: 0, ground: true, bob: 0, step: 0, dy: 0, cp: 0, roll: 0, lock: false, can: true, sprint: false, R: 0.32, H: 1.75, eye: 1.62, slow: 1, carry: null, land: null, gf: undefined }; },
  /* what a Stand can do when you pilot it */
  conf(id = StandCtl.id) { const d = STANDS[id]; return d ? PILOT[d.kit] || PILOT[id] || null : null; },
  /* why not, or '' */
  why() {
    const S = StandCtl, P = Player, C = this.conf(), d = S.def();
    if (!S.summoned || !d) return '-';
    if (!C) return 'This Stand can\'t be piloted.';
    if (C.no) return C.no;
    if (C.dream && !(typeof D13 !== 'undefined' && D13.dream)) return 'Death 13 only exists inside a dream.';
    if (!P.enabled || P.downed || P.out) return '-';
    if (Game.mode === Tutorial) return '-';
    if (P.camLock || (typeof JPose !== 'undefined' && JPose.s)) return 'Not right now.';
    if (typeof OpenWorld !== 'undefined' && (OpenWorld.car || (typeof Ride !== 'undefined' && Ride.on) || (typeof StreetLife !== 'undefined' && StreetLife.tum))) return 'Not right now.';
    if (typeof Sea !== 'undefined' && (Sea.swimming || Sea.climb)) return 'Get out of the water first.';
    if (P._gf) return 'Your own gravity is sideways. Get your feet down first.';
    const K = S.kit && S.kit();
    if (S.act || (K && ((!C.dream && K.iframes && K.iframes()) || (K.busy && K.busy())))) return 'Let it finish that move first.';
    return '';
  },

  /* ================= swapping who "Player" is ================= */
  _get(o) {
    const P = Player, F = P.camFx;
    o.pos.copy(P.pos); o.vel.copy(P.vel); o.yaw = P.yaw; o.pitch = P.pitch; o.ground = P.onGround; o.bob = P.bob; o.step = P.stepPh; o.dy = F.dy; o.cp = F.pitch; o.roll = F.roll;
    o.lock = P.camLock; o.can = P.canMove; o.sprint = P.sprint; o.R = P.R; o.H = P.H; o.eye = P.eye; o.slow = P.armorSlow; o.carry = P.carry; o.land = P.onLand; o.gf = P._gf;
  },
  _put(o) {
    const P = Player, F = P.camFx;
    P.pos.copy(o.pos); P.vel.copy(o.vel); P.yaw = o.yaw; P.pitch = o.pitch; P.onGround = o.ground; P.bob = o.bob; P.stepPh = o.step; F.dy = o.dy; F.pitch = o.cp; F.roll = o.roll;
    P.camLock = o.lock; P.canMove = o.can; P.sprint = o.sprint; P.R = o.R; P.H = o.H; P.eye = o.eye; P.armorSlow = o.slow; P.carry = o.carry; P.onLand = o.land;
    if (o.gf === undefined) { if (P._gf !== undefined) delete P._gf; } else P._gf = o.gf;
  },
  /* m: 1 moving (Player is exactly the Stand) · 2 its moves (Player is a step behind it, where you would be) */
  enter(m) {
    if (this.ctx || !this.on) return false;
    this._get(this.B); this._put(this.S); this.ctx = m;
    if (m === 2) { const f = this.face(this.S.yaw, _plA); Player.pos.addScaledVector(f, -this.back()); this._v0.copy(Player.pos); }
    return true;
  },
  leave() {
    if (!this.ctx) return; const m = this.ctx, S = this.S;
    if (this.on) {
      if (m === 2) {
        // a move that shifted "you" shifted the Stand. A big jump is a teleport: that spot is where the Stand is now
        const d = _plA.subVectors(Player.pos, this._v0), L = d.length();
        if (L > 0.9) { /* stays */ } else Player.pos.copy(S.pos).add(d);
      }
      this._get(S); S.gf = undefined;
    }
    this.ctx = 0; this._put(this.B);
    if (!this.on) this.eyes();
    if (this.pend) { const w = this.pend; this.pend = null; if (this.on) this.back_(w); }
  },
  /* run something as the Stand */
  as(m, fn) { if (!this.enter(m)) return fn(); try { return fn(); } finally { this.leave(); } },
  _v0: new THREE.Vector3(),
  back() { return this.C && this.C.back != null ? this.C.back : 1.12; },
  face(yaw, out = V3()) { return out.set(-Math.sin(yaw), 0, -Math.cos(yaw)); },
  /* where the Stand is, if you're piloting it; otherwise you */
  at() { return this.on ? (this.ctx === 1 ? Player.pos : this.S.pos) : Player.pos; },
  eye(out = V3()) { const S = this.S; return out.set(S.pos.x, S.pos.y + S.eye, S.pos.z); },
  bodyEye(out = V3()) { const o = this.ctx ? this.B : null, p = o ? o.pos : Player.pos, e = o ? o.eye : Player.eye; return out.set(p.x, p.y + e, p.z); },
  /* my own camera back on my own shoulders, this very frame */
  eyes() { const P = Player; R.camera.position.set(P.pos.x, P.pos.y + P.eye + P.camFx.dy, P.pos.z); R.camera.rotation.set(clamp(P.pitch, -1.5, 1.5), P.yaw, 0); R.camera.updateMatrixWorld(); },

  /* ================= in and out ================= */
  start() {
    const why = this.why();
    if (why) { if (why !== '-') { UI.toast(why, '', 2400); Sfx.deny(); } return false; }
    const St = StandCtl, P = Player, C = this.C = this.conf(); if (!this.S) { this.S = this.blank(); this.B = this.blank(); }
    const S = this.S; this._get(S); S.gf = undefined;
    this.id = St.id; this.kit = STANDS[St.id].kit; this.t = 0; this.hurt = 0; this.far = 0; this.L = 0; this.ride = 0; this.pend = null; this.fly = !!C.fly; this.sp = 0;
    S.R = C.R || 0.32; S.H = C.H || 1.75; S.eye = C.eye || 1.62; S.slow = 1; S.carry = null; S.bob = S.step = S.dy = S.cp = S.roll = 0; S.lock = false; S.can = true; S.vel.set(0, 0, 0);
    S.land = v => { if (!this.fly) Sfx.noise({ type: 'lowpass', freq: 260, gain: 0.1, dur: 0.09 }); };
    // it starts a step ahead of you, or as near to that as there's room for
    const f = this.face(P.yaw), o = V3(P.pos.x, P.pos.y + 1.0, P.pos.z), w = G3.wall(o, f, 1.6), d = clamp(w - 0.5, 0, 1.05);
    S.pos.addScaledVector(f, d);
    if (C.fly) S.pos.y += C.plane ? 1.6 : C.eyeball ? 1.5 : 1.2;
    const m = St.model;
    if (C.plane && ASK.p) { S.pos.copy(ASK.p); S.pos.y -= S.eye; }
    this.kp.copy(m ? m.root.position : S.pos);
    this.cam0 = R.camera.position.clone();
    this.on = true;
    this.body(true);
    if (St.vm) St.vm.root.visible = false;
    PilotFP.show(St.id, St.skin);
    PilotUI.show(true);
    Sfx.whoosh(); Sfx.tone({ freq: 190, to: 620, type: 'sine', gain: 0.07, dur: 0.35 }); Sfx.tone({ freq: 95, to: 48, type: 'triangle', gain: 0.1, dur: 0.5 });
    if (!this.told.go) { this.told.go = 1; UI.toast(`You are ${STANDS[St.id].name} now. ${Binds.label('Space')} to fly, ${Binds.label('KeyR')} to go back. Your body can still be hurt.`, 'gold', 5200); }
    if (C.hello && !this.told[this.kit]) { this.told[this.kit] = 1; setTimeout(() => { if (this.on) UI.toast(C.hello, 'gold', 4200); }, 5400); }
    HUD.hotbar();
    return true;
  },
  /* my body, standing where I left it */
  body(on) {
    if (on) {
      if (!this.av) { try { this.av = makePlayerAvatar(Save.data.ap, {}); this.av.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); if (Player.masked && typeof maskTextureFromURL === 'function') maskTextureFromURL(Save.data.maskImg || null).then(t => { if (this.av) applyMask(this.av, t); }).catch(() => { }); } catch (e) { console.warn('pilot body', e); this.av = null; } }
      if (this.av) R.scene.add(this.av.root);
      this.avT = 0;
    } else if (this.av) { if (this.av.root.parent) this.av.root.parent.remove(this.av.root); try { this.av.dispose(); } catch (e) { } this.av = null; }
  },
  bodyPose(dt) {
    const h = this.av; if (!h) return; const P = Player; this.avT += dt;
    if (h.root.parent !== R.scene) R.scene.add(h.root);
    h.root.position.copy(P.pos); h.root.rotation.y = P.yaw + Math.PI; h.resetPose(); h.breathe(this.avT);
    const J = h.j, s = Math.sin(this.avT * 1.1) * 0.015; J.shL.rotation.set(0.04 + s, 0, 0.1); J.shR.rotation.set(0.04 - s, 0, -0.1); J.elL.rotation.x = -0.14; J.elR.rotation.x = -0.14; J.head.rotation.x += 0.08;
    // the light in your eyes goes a little distant: your head drifts
    J.head.rotation.y = Math.sin(this.avT * 0.43) * 0.12;
    h.root.visible = R.camera.position.distanceTo(_plA.set(P.pos.x, P.pos.y + 1.5, P.pos.z)) > 0.55;
  },
  /* stop piloting without the trip back (you went down, got in a car, the world changed) */
  drop() {
    if (!this.on && !this.ret) return;
    const m = this.ret && this.ret.m; if (m && m.root.parent) m.root.parent.remove(m.root);
    const was = this.on; this.on = false; this.ret = null; this.pend = null; this.tapT = 0;
    this.unfp(); this.body(false);
    if (was && !this.ctx) this.eyes();
  },
  unfp() {
    PilotFP.hide(); PilotUI.show(false); if (typeof PSense !== 'undefined') PSense.off();
    const St = StandCtl; if (St.model) { St.model.root.visible = true; } if (St.vm) St.vm.root.visible = true;
    Player.holdFire = false;
  },
  /* the Stand flies back to your side and fades; the view goes with it */
  back_(why) {
    if (!this.on) return;
    if (this.ctx) { this.pend = why || 'r'; return; }
    const St = StandCtl, S = this.S, m = St.model, P = Player, cam = R.camera.position.clone(), q = R.camera.quaternion.clone();
    const from = this.ride > 0.4 ? this.rideP.clone() : S.pos.clone(), yaw = S.yaw, L = from.distanceTo(P.pos);
    this.on = false; this.unfp(); this.eyes();
    // clean up whatever it was doing, but keep the model for the flight home
    St.model = null; this._quiet = true;
    try { St.desummon(true); } finally { this._quiet = false; }
    if (m) { if (m.kit === 'sop') try { S2.opsWorld(m, false); } catch (e) { } if (!m.root.parent) R.scene.add(m.root); m.root.visible = true; m.root.position.copy(from); m.root.rotation.set(0, yaw + Math.PI, 0); m.root.scale.setScalar(this.kit === 'nr' ? m.root.scale.x || 1 : 1); if (m.hum && m.hum.j && m.hum.j.hips) m.hum.j.hips.visible = true; }
    R.camera.position.copy(cam); R.camera.quaternion.copy(q);
    this.ret = { m, t: 0, T: clamp(0.5 + L / 90, 0.55, 1.1), from, yaw, cam, q, why, L, st: St.t, puff: 0, done: 0 };
    if (why === 'hit') { UI.toast('You\'re being hit! Your Stand snapped back to you.', 'red', 2600); if (Game.mode === OpenWorld) OpenWorld.shake(0.35); Sfx.tone({ freq: 620, to: 120, type: 'sawtooth', gain: 0.09, dur: 0.4 }); }
    else if (why === 'sea') UI.toast('Your body is in the water. Your Stand came back.', '', 2200);
    Sfx.whoosh(); Sfx.noise({ type: 'bandpass', freq: 500, sweep: 2600, q: 1.1, gain: 0.26, dur: this.ret.T + 0.1 });
  },
  /* one frame of the trip home */
  tickRet(dt) {
    const Q = this.ret, P = Player, m = Q.m; Q.t += dt; const k = clamp(Q.t / Q.T, 0, 1), f = this.face(P.yaw), r = SK.right(f);
    if (P.downed || P.out || !P.enabled && Game.state === 'hub') { this.drop(); return; }
    // you're back behind your own eyes first, so you see it coming. Then it rushes in and stops at your side
    const side = P.pos.clone().addScaledVector(r, 1.0).addScaledVector(f, 1.15); side.y += 0.1; const c = smooth(clamp(k / 0.5, 0, 1)), q = clamp((k - 0.2) / 0.8, 0, 1), e = q * q * (2.2 - 1.2 * q);
    if (m && m.root.parent) {
      m.root.position.lerpVectors(Q.from, side, Math.min(1, e)); m.root.rotation.y = dampAngle(m.root.rotation.y, Math.atan2(f.x, f.z), 9, dt);
      if (m.hum) { m.root.rotation.x = -Math.sin(q * Math.PI) * 0.5; } StandCtl.poseModel(m, 0, Q.st + Q.t);
      if ((Q.puff -= dt) <= 0 && Q.L > 3) { Q.puff = 0.035; const c = STANDS[this.id] && STANDS[this.id].pal[0] || '#c9a7ff'; FX.puff(m.root.position.clone().add(V3(0, 1, 0)), c, 0.7, 0.35); }
    }
    this.bodyPose(dt);
    const be = this.bodyEye(); R.camera.position.lerpVectors(Q.cam, be, c); if (Q.L > 2) R.camera.position.y += Math.sin(c * Math.PI) * Math.min(1.2, Q.L * 0.06);
    _plQ.setFromEuler(_plE.set(clamp(P.pitch, -1.5, 1.5), P.yaw, 0, 'YXZ')); R.camera.quaternion.slerpQuaternions(Q.q, _plQ, smooth(clamp((c - 0.1) / 0.9, 0, 1)));
    // never from inside its own head, nor mine
    if (this.av) this.av.root.visible = be.distanceTo(R.camera.position) > 1.0;
    if (m && m.root.parent) { _plA.copy(m.root.position); _plA.y += m.hum ? 1.5 : 0; m.root.visible = _plA.distanceTo(R.camera.position) > (k < 0.6 ? 1.15 : 0.75); }
    if (k >= 1) {
      this.ret = null; this.body(false); this.eyes();
      if (m && m.root.parent) { const s0 = m.root.scale.x; m.root.rotation.x = 0; FX.add(m.root, 0.3, o => m.root.scale.setScalar(Math.max(0.01, s0 * (1 - o.t / 0.3)))); }
      Sfx.whoosh(); HUD.hotbar();
    }
  },

  /* ================= every frame ================= */
  /* my real body: it can still fall, slide and get knocked about, but nobody is steering it */
  bodyStep(dt) {
    if (this.still()) return;
    const P = Player, v = P.vel; if (typeof TS !== 'undefined' && TS.frozen && !(TS.mover && TS.mover())) return;
    v.x = damp(v.x, 0, P.onGround ? 9 : 1.5, dt); v.z = damp(v.z, 0, P.onGround ? 9 : 1.5, dt); v.y -= 17 * dt; P.sprint = false;
    // it moves under its own name: the Stand's dashes grab hold of whatever is called Player
    const o = this.dum || (this.dum = {}); o.pos = P.pos; o.vel = v; o.R = P.R; o.H = P.H; o.onGround = P.onGround; o.onLand = s => { if (P.onLand) P.onLand(s); };
    Phys.move(o, dt); P.onGround = o.onGround;
  },
  /* things that end it from outside */
  /* someone else stopped time: neither of us moves */
  still() { return typeof TS !== 'undefined' && !!((TS.frozen && !TS.mover()) || (typeof TSC !== 'undefined' && TSC.on)); },
  broken() {
    const P = Player;
    if (P.downed || P.out || !StandCtl.summoned || StandCtl.id !== this.id) return 'x';
    if (typeof OpenWorld !== 'undefined' && Game.mode === OpenWorld && (OpenWorld.car || OpenWorld.downing || (typeof StreetLife !== 'undefined' && StreetLife.tum) || (typeof Ride !== 'undefined' && Ride.on))) return 'x';
    if (this.C.dream && !(typeof D13 !== 'undefined' && D13.dream)) return 'x';
    if (P._gf) return 'hit'; if (typeof UR !== 'undefined' && UR.ph === 'rise') return 'x';
    if (typeof Sea !== 'undefined' && Sea.surfaceAt && Game.mode === OpenWorld) { const s = Sea.surfaceAt(P.pos.x, P.pos.z); if (s != null && P.pos.y < s - 0.9) return 'sea'; }
    return '';
  },
  /* flying, called from the movement code after the kit had its say */
  steer(dt, fx, fz, control, kitMoved) {
    const P = Player, v = P.vel, C = this.C;
    if (!this.fly) return;
    if (C.plane) return this.plane(dt, fx, fz, control);
    P.onGround = false;
    if (kitMoved) { v.y += 17 * dt; return; }           // a dash or a lunge is steering: just no gravity
    const base = (P.sprint ? 7.0 : 4.6) * P.speedMul, cp = Math.cos(P.pitch), sn = Math.sin(P.yaw), cs = Math.cos(P.yaw);
    const up = control ? (Input.held('KeyE') ? 1 : 0) - (Input.held('KeyC') ? 1 : 0) : 0;
    const w = _plB.set(-sn * cp * fz + cs * fx, Math.sin(P.pitch) * fz + up * 0.85, -cs * cp * fz - sn * fx); const L = w.length(); if (L > 1) w.divideScalar(L);
    w.multiplyScalar(base); v.y += 17 * dt;
    v.x = damp(v.x, w.x, 7, dt); v.y = damp(v.y, w.y + (L < 0.05 ? Math.sin(this.t * 1.9) * 0.05 : 0), 7, dt); v.z = damp(v.z, w.z, 7, dt);
  },
  /* Aerosmith: a plane keeps going forward. W opens it up, S slows it right down, and it banks into its turns */
  plane(dt, fx, fz, control) {
    const P = Player, v = P.vel, S = this.S, K = ASK; P.onGround = false;
    const auto = K.mode && K.mode !== 'fly', f = _plB.set(-Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(P.yaw) * Math.cos(P.pitch));
    const bo = K.boost > 0, want = bo ? 19 : !control ? 2.5 : fz > 0 ? (P.sprint ? 7.0 : 4.6) * P.speedMul : fz < 0 ? 0.8 : 3; this.sp = damp(this.sp, want, bo ? 2 : 3.2, dt);
    if (!K.d) K.d = f.clone(); if (auto) { v.set(0, 0, 0); return; }
    const y0 = Math.atan2(K.d.x, K.d.z); K.d.lerp(f, 1 - Math.exp(-7 * dt)).normalize(); let dy = Math.atan2(K.d.x, K.d.z) - y0; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU;
    K.roll = damp(K.roll, clamp(-dy / Math.max(dt, 1e-3) * 0.3 - fx * 0.35, -0.95, 0.95), 5, dt); K.sp = this.sp;
    const cs = Math.cos(P.yaw), sn = Math.sin(P.yaw);
    v.set(K.d.x * this.sp + cs * fx * 2.6, K.d.y * this.sp + (control ? (Input.held('KeyE') ? 3 : 0) - (Input.held('KeyC') ? 3 : 0) : 0), K.d.z * this.sp - sn * fx * 2.6);
  },
  /* as far as it goes */
  leash(dt) {
    const P = Player, d = _plA.subVectors(P.pos, this.B.pos), L = d.length(), R0 = this.C.r; this.L = L; this.far = Math.max(0, this.far - dt);
    if (L <= R0 || L < 1e-3) return;
    const over = L - R0; d.divideScalar(L);
    const vn = P.vel.dot(d); if (vn > 0) P.vel.addScaledVector(d, -vn);
    if (over > 0.6 && StandCtl.act) return;             // let a lunge finish, then it's pulled back in
    P.pos.addScaledVector(d, -(over < 0.7 ? over : Math.min(over, 18 * dt))); Phys.resolve(P, Phys.boxes());
    if (!this.told.far) { this.told.far = 1; UI.toast(`That's as far as ${STANDS[this.id].name} can go from you.`, '', 2200); }
    if (!this.far) { this.far = 0.9; Sfx.tone({ freq: 130, to: 96, type: 'triangle', gain: 0.05, dur: 0.18 }); PilotUI.bump(); }
  },
  /* a move that needs me: say so */
  deny(k) {
    const n = performance.now(); if (n - this.denyT < 900) return; this.denyT = n;
    Sfx.deny(); UI.toast(this.C.need[k] || PILOT_ME, '', 2000);
  },
  /* the keys, as the kit sees them while I'm piloting */
  mask(fn) {
    const C = this.C, I = Input, p0 = I.pressed, h0 = I.held, ml = I.mouse.l, md = I.mouse.lDown, need = C.need, tap = C.tap || {};
    I.pressed = function (k) { if (need[k]) { if (p0.call(this, k)) Pilot.deny(k); return false; } return p0.apply(this, arguments); };
    I.held = function (k) { return need[k] || tap[k] ? false : h0.apply(this, arguments); };
    if (need.Mouse0) { if (md) this.deny('Mouse0'); I.mouse.l = false; }
    try { return fn(); } finally { I.pressed = p0; I.held = h0; if (need.Mouse0) I.mouse.l = ml; }
  },
  /* after the Stand's own update: put its model at its eyes, work out where the view is, draw my body */
  after(dt) {
    const St = StandCtl, m = St.model, S = this.S, C = this.C; if (!m) return;
    this.t += dt; const act = St.act | 0, f = this.face(S.yaw), v = S.pos.clone().addScaledVector(f, -this.back());
    if (!C.plane) {
      if (act) this.kp.copy(m.root.position), this.ky = m.root.rotation.y;
      else { const Q = standFrontSpot(v, f); this.kp.copy(Q.p); this.ky = Q.yaw; }
    }
    // some moves send the Stand off on its own (a slam, a donut, up into the sky): then the view rides along with it
    const dx = Math.hypot(this.kp.x - S.pos.x, this.kp.z - S.pos.z), dyy = this.kp.y - S.pos.y, big = !C.plane && !C.eyeball && m.hum && act && this.t > 0.2 && (dx > 2.0 || dyy > 0.85 || dyy < -1.1);
    this.ride = damp(this.ride, big ? 1 : 0, big ? 16 : 12, dt); if (this.ride < 0.01) this.ride = 0;
    if (big) this.rideP.copy(this.kp);
    if (St.vm) St.vm.root.visible = false;
    // where the hands really are, so fire, emeralds and strings come out of them
    if (!C.plane) { m.root.position.copy(S.pos).lerp(this.rideP, this.ride); m.root.position.y -= m.hum ? 0.1 : 0; m.root.rotation.y = Math.atan2(f.x, f.z); if (this.ride > 0.5) m.root.rotation.y = this.ky; m.root.visible = false; m.root.updateMatrixWorld(true); }
    if (C.plane) m.root.visible = false;        // you are looking out of it: the one around your head would be all you could see
    if (!S.lock) {
      const cam = R.camera;
      if (this.ride > 0) { const h = V3(this.rideP.x, this.rideP.y + S.eye + 0.1, this.rideP.z), o = cam.position.clone(), d = h.clone().sub(o), L = d.length(); if (L > 0.05) { const w = G3.wall(o, d.divideScalar(L), L + 0.3); if (w < L + 0.3) h.copy(o).addScaledVector(d, Math.max(0, w - 0.3)); } cam.position.lerp(h, this.ride); }
      if (this.t < 0.32 && this.cam0) cam.position.lerpVectors(this.cam0, cam.position.clone(), smooth(this.t / 0.32));
      if (C.plane) { cam.rotation.z = ASK.roll * 0.5; }
      else if (this.fly) { const side = S.vel.x * Math.cos(S.yaw) - S.vel.z * Math.sin(S.yaw); this.bank = damp(this.bank || 0, clamp(-side * 0.008, -0.05, 0.05), 6, dt); cam.rotation.z += this.bank; }
      cam.updateMatrixWorld();
    }
    this.bodyPose(dt);
    PilotFP.update(dt, act);
    if (typeof PSense !== 'undefined') PSense.update(dt);
    PilotUI.update(dt);
  }
};

/* ---------------- on screen: how far you are, what the keys do, and where you left yourself ---------------- */
const PilotUI = {
  el: null,
  css() {
    if ($('#pilotCss')) return;
    document.head.append(h('style', { id: 'pilotCss' }, `
#pilotHud{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);z-index:11;pointer-events:none;width:min(330px,70vw);padding:9px 14px 10px;border-radius:12px;background:#0d0a16d9;border:1px solid #ffffff24;text-align:center;opacity:0;transition:opacity .25s}
#pilotHud.on{opacity:1}
#pilotHud .n{font:900 14px 'Dela Gothic One',Nunito,sans-serif;letter-spacing:.04em;color:var(--c);text-shadow:0 2px 0 #000;display:flex;justify-content:space-between;align-items:baseline;gap:10px}
#pilotHud .n span{font:800 12px Nunito,Arial,sans-serif;color:#e9e2f5;font-variant-numeric:tabular-nums;text-shadow:none;white-space:nowrap}
#pilotHud .b{position:relative;height:6px;border-radius:4px;background:#ffffff1c;margin:6px 0 7px;overflow:hidden}
#pilotHud .b i{position:absolute;inset:0 auto 0 0;width:0;border-radius:4px;background:var(--c)}
#pilotHud.edge .b i{background:#ff7a5a}
#pilotHud .k{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 12px;font:700 11.5px Nunito,Arial,sans-serif;color:#cfc7dd;white-space:nowrap}
#pilotHud .k b{display:inline-block;padding:1px 6px;margin-right:4px;border-radius:5px;background:#ffffff22;color:#fff;font-size:11px}
#pilotHud .s{font:700 11.5px Nunito,Arial,sans-serif;color:#a9dcc0;margin-top:5px}
#pilotHud .s:empty{display:none}
@media (max-width:1120px){#pilotHud{bottom:auto;top:14px;left:calc(50% + 12px);width:min(290px,34vw);padding:7px 11px 8px}#pilotHud .n{font-size:12.5px}#pilotHud .k{gap:4px 8px;font-size:10.5px}body.plt #toasts{top:152px}}
#pilotYou{position:absolute;left:0;top:0;z-index:9;pointer-events:none;opacity:0;transition:opacity .2s;display:flex;flex-direction:column;align-items:center;font:800 11px Nunito,Arial,sans-serif;color:#ffe9b8;text-shadow:0 1px 3px #000;will-change:transform}
#pilotYou.on{opacity:.95}
#pilotYou svg{width:20px;height:26px;filter:drop-shadow(0 1px 2px #000)}
#pilotYou.hit{color:#ff8a78}#pilotYou.hit svg path{fill:#ff6b5c}
#pilotVig{position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(ellipse at center,transparent 58%,var(--c) 135%)}
#pilotVig.on{opacity:.34}
#standHud .sp2r.lk{opacity:.4}#standHud .sp2r.lk .n{text-decoration:line-through;text-decoration-color:#ffffff66}#standHud .sp2r.lk .c{color:#ff9d8a}#standHud .sp2r.lk .sp2b{visibility:hidden}
#standHud .sp2p{margin-top:7px;font-size:11.5px;color:#bdb6c8}#standHud .sp2p b{display:inline-block;padding:1px 5px;margin-right:3px;border-radius:5px;background:#ffffff1f;color:#fff;font-size:10.5px}
`));
  },
  ui() {
    if (this.el) return this.el; this.css();
    const hud = $('#hud') || document.body, nm = h('div', { class: 'n' }, h('em', { style: 'font-style:normal' }), h('span')), bar = h('i'), keys = h('div', { class: 'k' }), sub = h('div', { class: 's' });
    const el = h('div', { id: 'pilotHud' }, nm, h('div', { class: 'b' }, bar), keys, sub), you = h('div', { id: 'pilotYou' }), vig = h('div', { id: 'pilotVig' });
    you.innerHTML = '<svg viewBox="0 0 20 26"><path d="M10 1.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 12.5c0-1 1-2 2.2-2h7.6c1.2 0 2.2 1 2.2 2V19h-2.4v5.5H6.4V19H4z" fill="#ffd98a" stroke="#1a1206" stroke-width="1.2"/></svg><span></span>';
    hud.append(el, you); document.body.append(vig);
    return (this.el = { el, nm: nm.firstChild, d: nm.lastChild, bar, keys, sub, you, yt: you.querySelector('span'), vig, sig: '', bt: 0 });
  },
  show(on) {
    if (!on && !this.el) return; const E = this.ui(), d = STANDS[Pilot.id || StandCtl.id], c = (d && d.pal && d.pal[0]) || '#c9a7ff';
    document.body.classList.toggle('plt', on); E.el.classList.toggle('on', on); E.vig.classList.toggle('on', on); if (!on) E.you.classList.remove('on', 'hit');
    if (on) { const lc = this.light(c); E.el.style.setProperty('--c', lc); E.vig.style.setProperty('--c', c); E.nm.textContent = d.name; E.sig = ''; E._s = ''; E.sub.textContent = ''; }
  },
  /* a dark Stand colour still has to be readable */
  light(c) { const q = new THREE.Color(c), o = {}; q.getHSL(o); return o.l < 0.62 ? '#' + q.setHSL(o.h, o.s, 0.68).getHexString() : c; },
  bump() { const E = this.ui(); E.bt = 0.4; },
  sub(s) { const E = this.ui(); if (E._s !== s) { E._s = s; E.sub.textContent = s || ''; } },
  update(dt) {
    const E = this.ui(), P = Pilot, C = P.C, r = C.r, L = Math.min(r, Player.pos.distanceTo(P.S.pos)), hid = $('#hud') && $('#hud').hidden;
    E.bar.style.width = (L / r * 100).toFixed(1) + '%'; const t = `${L < 10 && r < 40 ? L.toFixed(1) : Math.round(L)} / ${r} m`; if (E._d !== t) { E._d = t; E.d.textContent = t; }
    E.bt = Math.max(0, E.bt - dt); E.el.classList.toggle('edge', L > r * 0.94 || E.bt > 0);
    const sig = (P.fly ? 1 : 0) + '|' + P.kit + '|' + Binds.label('Space') + Binds.label('KeyR') + Binds.label('KeyE') + Binds.label('KeyC');
    if (E.sig !== sig) {
      E.sig = sig; E.keys.innerHTML = ''; const k = (b, s) => E.keys.append(h('span', {}, h('b', {}, b), s));
      k(Binds.label('Space'), C.plane ? (P.fly ? 'Land' : 'Take off') : P.fly ? 'Stop flying' : 'Fly'); if (P.fly) { k(Binds.label('KeyE'), 'Up'); k(Binds.label('KeyC'), 'Down'); } k(Binds.label('KeyR'), 'Return');
    }
    // where you left yourself
    const p = _plA.set(Player.pos.x, Player.pos.y + 2.05, Player.pos.z), cam = R.camera, far = p.distanceTo(cam.position); p.project(cam);
    const beh = p.z > 1; let x = p.x, y = p.y; if (beh) { x = -x; y = -y; } const m = Math.max(Math.abs(x) / 0.94, Math.abs(y) / 0.86), off = beh || m > 1; if (off) { const q = Math.max(m, 1e-3); x /= q; y /= q; if (beh) { x = (x < 0 ? -1 : 1) * 0.95; y = 0.02; } }
    const W = innerWidth, H = innerHeight; E.you.style.transform = `translate(${((x + 1) / 2 * W).toFixed(0)}px,${((1 - y) / 2 * H).toFixed(0)}px) translate(-50%,-50%)`;
    E.you.classList.toggle('on', !hid && far > 3); const ht = performance.now() / 1000 - Player.lastHurt < 1.2; E.you.classList.toggle('hit', ht);
    const s = ht ? 'HIT' : far > 3 ? Math.round(far) + ' m' : 'YOU'; if (E._y !== s) { E._y = s; E.yt.textContent = s; }
  }
};

/* ======================= plugged into the game ======================= */
{
  /* ---- the summon key: once puts it away, twice takes you inside it ---- */
  const tg0 = StandCtl.toggle;
  StandCtl.toggle = function () {
    const P = Pilot;
    if (P.ret) return;
    if (P.on) { P.back_('r'); return; }
    const C = this.summoned && P.conf();
    if (!C || Game.mode === Tutorial) return tg0.apply(this, arguments);
    if (P.tapT > 0) { P.tapT = 0; if (!P.start() && P.why() !== '-') { /* said why; the Stand stays out */ } return; }
    P.tapT = P.TAP;
  };
  /* ---- moving ---- */
  const pu0 = Player.update;
  Player.update = function (dt) {
    const P = Pilot;
    if (P.ret) { P.bodyStep(dt); return; }
    if (!P.on) return pu0.apply(this, arguments);
    const why = P.broken(); if (why) { if (why === 'x') { P.drop(); if (StandCtl.summoned) StandCtl.desummon(true); } else P.back_(why); return P.ret ? undefined : pu0.apply(this, arguments); }
    P.bodyStep(dt);
    if (!P.enter(1)) return;
    const D = Input.down, ctl = this.enabled && this.canMove && !UI.menuOpen && !P.still(), y0 = this.pos.y;
    // Space: flying on and off. C goes down, so no crouching
    if (D.Space && ctl) { P.fly = !P.fly; PilotUI.ui().sig = ''; this.vel.y = P.fly ? Math.max(this.vel.y, P.C.plane ? 2 : 2.4) : Math.min(this.vel.y, 0); Sfx.noise({ type: 'bandpass', freq: P.fly ? 500 : 900, sweep: P.fly ? 900 : -500, q: 1, gain: 0.14, dur: 0.22 }); }
    const sp = D.Space, c = D.KeyC, e = D.KeyE; D.Space = D.KeyC = D.KeyE = false;
    const sm = this.speedMul, sm2 = this.speedMul = sm * P.SPEED;
    try { return pu0.apply(this, arguments); }
    finally {
      if (this.speedMul === sm2) this.speedMul = sm; void sp; void c; void e; void y0;
      if (P.on) { if (P.fly) { this.bob = 0; this.stepPh = 0; } P.leash(dt); }
      P.leave();
    }
  };
  const pm0 = SK.preMove;
  SK.preMove = function (dt, fx, fz, control) {
    const P = Pilot; if (!P.on || P.ctx !== 1) return pm0.apply(this, arguments);
    const v = Player.vel, x = v.x, y = v.y, z = v.z; pm0.apply(this, arguments);
    P.steer(dt, fx, fz, control, Math.abs(v.x - x) + Math.abs(v.z - z) > 0.02 || Math.abs(v.y - y) > 0.02);
  };
  Player.preMove = SK.preMove;
  // a Stand doesn't swim, and doesn't stop to climb ledges
  if (typeof Sea !== 'undefined') { const s0 = Sea.preMove; Sea.preMove = function () { if (Pilot.ctx === 1) return; return s0.apply(this, arguments); }; }
  if (typeof Realism !== 'undefined' && Realism.tryMantle) { const t0 = Realism.tryMantle; Realism.tryMantle = function () { if (Pilot.on || Pilot.ret) return false; return t0.apply(this, arguments); }; }
  if (typeof SC !== 'undefined' && SC.tryVault) { const v0 = SC.tryVault; SC.tryVault = function () { if (Pilot.on || Pilot.ret) return; return v0.apply(this, arguments); }; }

  /* ---- its moves ---- */
  const su0 = StandCtl.update;
  StandCtl.update = function (dt) {
    const P = Pilot;
    if (P.ret) { const r = su0.apply(this, arguments); P.tickRet(dt); return r; }
    if (!P.on) {
      const r = su0.apply(this, arguments);
      if (P.tapT > 0 && (P.tapT -= dt) <= 0) { P.tapT = 0; if (this.summoned) tg0.call(this); }
      return r;
    }
    const why = P.broken(); if (why === 'x') { P.drop(); if (this.summoned) this.desummon(true); return su0.apply(this, arguments); }
    P.enter(2);
    try { return P.mask(() => su0.apply(this, arguments)); }
    finally {
      P.leave();
      if (P.on) P.after(dt);
      // nothing else gets to use these while I'm away from my body
      const D = Input.down; D.KeyE = D.KeyG = D.KeyC = false;
    }
  };
  // a kit eases its model toward a spot: give it back the place it left it at, not the one I moved it to
  for (const k in KITS) { const K = KITS[k]; if (!K || !K.place) continue; const p0 = K.place; K.place = function () { if (Pilot.on && Pilot.ctx === 2 && StandCtl.model && !Pilot.C.plane) StandCtl.model.root.position.copy(Pilot.kp); return p0.apply(this, arguments); }; }
  { const p0 = StandCtl.place; if (p0) StandCtl.place = function () { if (Pilot.on && Pilot.ctx === 2 && this.model && !Pilot.C.plane) this.model.root.position.copy(Pilot.kp); return p0.apply(this, arguments); }; }
  // November Rain walks beside you on its own: while you are it, it stands where you stand
  if (KITS.nr && KITS.nr.place) { const p0 = KITS.nr.place; KITS.nr.place = function (dt) { if (!Pilot.on || Pilot.ctx !== 2) return p0.apply(this, arguments); const m = StandCtl.model, S = Pilot.S; if (!m || !m.B) return; const sp = Pilot.fly ? 0 : Math.hypot(S.vel.x, S.vel.z); m.wk = damp(m.wk || 0, clamp(sp / 2.2, 0, 1), 8, dt); m.ph = (m.ph || 0) + sp / 1.25 * Math.PI * dt; m.root.position.copy(S.pos); m._p = S.pos.clone(); m.root.rotation.y = m.yaw = S.yaw + Math.PI; m.root.scale.setScalar(1); }; }
  // hits on my body: the Stand isn't there to block them
  for (const k in KITS) { const K = KITS[k]; if (!K || !K.onDamage) continue; const d0 = K.onDamage; K.onDamage = function (d) { return Pilot.on ? d : d0.apply(this, arguments); }; }
  const pd0 = Player.damage;
  Player.damage = function (d, from) {
    const P = Pilot; if (!P.on) return pd0.apply(this, arguments);
    if (SK.iframed()) return;
    const h0 = this.hp + this.armor, r = pd0.apply(this, arguments), lost = h0 - (this.hp + this.armor);
    if (P.on && lost > 0) { P.hurt += lost; if (P.hurt > this.maxHp * 0.1) P.back_('hit'); }
    return r;
  };

  /* ---- stopping time from inside The World: no camera out in front, you watch it happen through its eyes ---- */
  if (typeof TSQ !== 'undefined') { const c0 = TS.cast; TS.cast = function () { if (Pilot.on) { const K = TSQ.K; TSQ.K = { BURST: 0.9, WHITE: 1.45, SHRINK: 1.75, CTRL: 1.85, DOME_END: 2.5 }; try { TSQ.begin(); } finally { TSQ.K = K; } } return c0.apply(this, arguments); }; }

  /* ---- leaving ---- */
  const ds0 = StandCtl.desummon;
  StandCtl.desummon = function () { const P = Pilot; P.tapT = 0; if (P.on && !P._quiet) P.drop(); return ds0.apply(this, arguments); };
  const sm0 = StandCtl.summon; StandCtl.summon = function () { if (Pilot.ret) return; return sm0.apply(this, arguments); };
  const cl0 = SK.clear; SK.clear = function () { Pilot.drop(); return cl0.apply(this, arguments); };
  const rs0 = Player.reset; Player.reset = function () { Pilot.drop(); return rs0.apply(this, arguments); };
  const sw0 = Game.setWorld; Game.setWorld = function () { Pilot.drop(); return sw0.apply(this, arguments); };
  if (typeof Heist !== 'undefined') { const f0 = Heist.finish; Heist.finish = function () { Pilot.drop(); return f0.apply(this, arguments); }; }
  if (typeof OpenWorld !== 'undefined') { const x0 = OpenWorld.exit; OpenWorld.exit = function () { Pilot.drop(); return x0.apply(this, arguments); }; }

  /* ---- my hands are over there: no doors, no loot, no prompts, no poses ---- */
  const away = () => Pilot.on || !!Pilot.ret;
  if (typeof OpenWorld !== 'undefined') { const i0 = OpenWorld.interactUpdate; OpenWorld.interactUpdate = function () { if (away()) { HUD.interact(null); return; } return i0.apply(this, arguments); }; }
  if (typeof Heist !== 'undefined') { const i0 = Heist.updateInteract; Heist.updateInteract = function () { if (away()) { HUD.interact(null); return; } return i0.apply(this, arguments); }; }
  { const i0 = HUD.interact; HUD.interact = function (t) { if (t && away()) return i0.call(this, null); return i0.apply(this, arguments); }; }
  if (typeof JPose !== 'undefined') { const c0 = JPose.can; JPose.can = function () { return away() ? false : c0.apply(this, arguments); }; }
  { const s0 = Player.selectSlot; Player.selectSlot = function (n) { if (n && away()) { Sfx.deny(); return; } return s0.apply(this, arguments); }; }

  /* ---- things around a Stand, not around me ---- */
  const from = (o, n, m = 2) => { if (!o || typeof o[n] !== 'function') return; const f0 = o[n]; o[n] = function () { const a = arguments; return Pilot.on && !Pilot.ctx ? Pilot.as(m, () => f0.apply(this, a)) : f0.apply(this, a); }; };
  from(typeof GAS !== 'undefined' && GAS, 'tick', 1); from(typeof ZG !== 'undefined' && ZG, 'update', 1); from(typeof KQ !== 'undefined' && KQ, 'update', 1); from(typeof OpenWorld !== 'undefined' && OpenWorld, 'decorCull', 1);
  if (typeof VS !== 'undefined') { const c0 = VS.casterPos; VS.casterPos = function (by) { return by === 'me' && Pilot.on ? Pilot.at() : c0.apply(this, arguments); }; }
  // the sun's shadows follow whoever is looking
  if (typeof OpenWorld !== 'undefined') { const d0 = OpenWorld.decorCull; OpenWorld.decorCull = function () { const r = d0.apply(this, arguments); if (Pilot.on && Pilot.L > 12 && this.W && this.W.sun) { const W = this.W, p = Pilot.S.pos, x = Math.round(p.x / 4) * 4, z = Math.round(p.z / 4) * 4; W.sun.position.set(x + W.sunOff.x, W.sunOff.y, z + W.sunOff.z); W.sun.target.position.set(x, 0, z); W.sun.target.updateMatrixWorld(); } return r; }; }

  /* ---- the Stand panel: which moves need you, and how to get in ---- */
  const pn0 = SK.panel;
  SK.panel = function (el, K) {
    const r = pn0.apply(this, arguments), P = Pilot;
    try {
      const C = P.on ? P.C : null, rows = el._rows || [], key = { M1: 'Mouse0', 1: 'Ability1', 2: 'Ability2', 3: 'Ability3', 4: 'Ability4' };
      if (rows.length && StandCtl.summoned) {
        const L = K.rows(StandCtl.cd, 'battle');
        L.forEach((q, i) => { const w = rows[i]; if (!w) return; const lk = !!(C && C.need[key[q[0]]]); w.row.classList.toggle('lk', lk); if (lk) w.cd.textContent = 'needs you'; });
      }
      const C2 = StandCtl.summoned && !P.on ? P.conf() : null, want = C2 && !C2.no && !(C2.dream && !D13.dream) ? Binds.label('KeyR') : '';
      let p = el._pl; if (want) { if (!p || p.parentNode !== el) { p = el._pl = h('div', { class: 'sp2p' }); el.append(p); p._k = ''; } if (p._k !== want) { p._k = want; p.innerHTML = ''; p.append(h('b', {}, want), h('b', {}, want), 'Pilot it yourself'); } } else if (p) { if (p.parentNode) p.parentNode.removeChild(p); el._pl = null; }
    } catch (e) { }
    return r;
  };

  /* ---- for everyone else: where my Stand is while I'm in it ---- */
  const pr0 = SK.presence, r2 = v => +v.toFixed(2);
  SK.presence = function () {
    const X = pr0.apply(this, arguments), P = Pilot;
    if (P.on) { const p = P.ride > 0.5 ? P.rideP : P.S.pos; X.plt = [r2(p.x), r2(p.y), r2(p.z), r2(P.S.yaw % TAU), r2(P.S.pitch), P.fly ? 1 : 0]; }
    return X;
  };
  const ok = a => Array.isArray(a) && a.length >= 6 && a.every(Number.isFinite);
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments), X = this.X || {}, m = this.stand, a = X.plt;
    if (!m || !ok(a) || this.st) { this._plP = null; return r; }
    const to = _plA.set(a[0], a[1], a[2]); if (to.distanceTo(this.pos) > 130) return r;
    if (!this._plP || this._plP.distanceTo(to) > 12) { this._plP = to.clone(); this._plY = a[3]; }
    const b = _plB.copy(this._plP); this._plP.lerp(to, 1 - Math.exp(-12 * dt)); this._plY = dampAngle(this._plY, a[3], 12, dt);
    if (m.kind === 'as') return r;                       // Aerosmith already says where it is
    const f = Pilot.face(this._plY), rt = m.root, sp = Math.hypot(this._plP.x - b.x, this._plP.z - b.z) / Math.max(dt, 1e-3);
    if (m.world && typeof S2 !== 'undefined') S2.opsWorld(m, false);
    rt.position.copy(this._plP); if (m.hum) rt.position.y -= 0.06 - (a[5] ? Math.sin(this.t * 2.1) * 0.05 : 0); rt.rotation.y = Math.atan2(f.x, f.z); rt.scale.setScalar(m.kind === 'walker' ? rt.scale.x : 1);
    rt.visible = !(X.iv && m.kind === 'bm');
    if (!this.sa) PilotFP.gait(m, dt, sp, !!a[5], this.t);
    return r;
  };
  // what a piloted Stand does happens where the Stand is, not where its user stands
  const there = (rp, fn) => {
    const a = rp && rp.X && rp.X.plt; if (!ok(a)) return fn();
    const p = rp.pos.clone(), y = rp.yaw, f = Pilot.face(a[3]); rp.pos.set(a[0], a[1], a[2]).addScaledVector(f, -1.12); rp.yaw = a[3];
    try { return fn(); } finally { rp.pos.copy(p); rp.yaw = y; }
  };
  Pilot.there = there;
  if (typeof Coop !== 'undefined') { const x0 = Coop.onFx; Coop.onFx = function (m) { const rp = m && m.peer && this.remotes && this.remotes.get(m.peer); return there(rp, () => x0.apply(this, arguments)); }; }
  { const x0 = SK.onFx; SK.onFx = function (d, peer) { const rp = typeof Heist !== 'undefined' && Heist.active && Heist.remotes && Heist.remotes.get(peer); return there(rp, () => x0.apply(this, arguments)); }; }
  // and so do the hits, holds and noise it sends to whoever is running the heist
  if (typeof Heist !== 'undefined') { const a0 = Heist.apply; Heist.apply = function (a, peer) { const rp = a && (a.a === 'hit' || a.a === 'hits' || a.a === 'sx' || (a.a === 'noise' && a.k === 'stand')) && this.remotes && this.remotes.get(peer); return rp ? there(rp, () => a0.apply(this, arguments)) : a0.apply(this, arguments); }; }
}
PilotUI.css();
