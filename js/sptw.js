'use strict';
/* =========================================================
   Star Platinum: The World (Beyonder). Star Platinum after a Loca.
     M1 punch · 1 Time Blitz · 2 Panic Time Stop · 3 I'm Wide Open · 4 Yare Yare Daze
   Also here: grabs follow where you look (up and down, not just left and right),
   for every grab (HUSTLE, Star Platinum, Hermit Purple, The Hand...), on NPCs and players.
   ========================================================= */

STANDS.sptw = {
  name: 'Star Platinum: The World', rarity: 'beyonder', pal: ['#8d78e6', '#f2efe6', '#e8b93a'], feat: 'sp9', kit: 'sptw', cry: 'STAR PLATINUM: THE WORLD!', ability: 'Time Blitz', front: [1, 11, 12], evolvedFrom: 'sp',
  desc: "Star Platinum, evolved by a Loca. Click to punch. Hold 1 to aim a Time Blitz and let go to blink there in a flash of stopped time: whoever is in the way gets held up by the neck for 3 seconds (put it away, move, shoot or punch them) and then kicked away. 2 stops time for 1.5 seconds. 3: I'm Wide Open. Brace, and when a bullet or punch hits you, you appear behind them; it punches their back and breaks it with a knee (they never walk again; players for 8 seconds). 4: Yare Yare Daze. Dash in and grab them, it punches their face, drop kicks them away, then you appear above them and it spikes them into the ground."
};
if (typeof BORROW !== 'undefined' && BORROW.sp && !BORROW.sptw) BORROW.sptw = BORROW.sp;

/* ---------------- the look: white wraps, scarf and boots, big orange knee pads, blue shins ---------------- */
{
  const mats0 = SPM.mats;
  SPM.mats = function (standId, skinId) {
    const X = mats0.call(this, standId, skinId);
    if (standId === 'sptw') {
      const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.05 }, o || {}));
      X.green = std('#f3f0e8', { roughness: 0.72, emissive: '#3a3a46', emissiveIntensity: 0.14 });
      X.scarf = std('#f7f4ee', { roughness: 0.8, side: THREE.DoubleSide, emissive: '#40404c', emissiveIntensity: 0.14 });
      X.dark = std('#f1ede4', { roughness: 0.62, emissive: '#2c2c34', emissiveIntensity: 0.08 });
      X.orange = std('#ea8a2c', { metalness: 0.35, roughness: 0.32, emissive: '#7a3a08', emissiveIntensity: 0.28 });
      X.blue = std('#4a72dc', { roughness: 0.44, emissive: '#1b2c6a', emissiveIntensity: 0.14 });
      X.ghostF = new THREE.MeshBasicMaterial({ color: '#e8f2ff', transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending });
    }
    SPM._lastX = X;
    return X;
  };
  const model0 = SPM.model;
  SPM.model = function (standId, skinId) {
    const m = model0.call(this, standId, skinId);
    if (standId !== 'sptw') return m;
    const X = SPM._lastX, J = m.hum.j, shn = m.hum.dim.shin;
    m.kit = 'sptw'; m.kind = 'sptw';
    for (const k of ['L', 'R']) {
      const kn = J['knee' + k];
      kn.traverse(o => { if (o.isMesh && o.material === X.skin) o.material = X.blue; });
      const pad = mesh(new THREE.SphereGeometry(0.09, 26, 16), X.orange, kn, 0, -0.012, 0.055); pad.scale.set(1.05, 1.12, 0.62);
      const rim = mesh(new THREE.TorusGeometry(0.088, 0.013, 8, 30), X.gold, kn, 0, -0.012, 0.052); rim.scale.set(1.05, 1.12, 1);
      mesh(new THREE.SphereGeometry(0.022, 10, 8), X.gold, kn, 0, -0.012, 0.11);
      mesh(new THREE.CylinderGeometry(0.076, 0.067, shn * 0.48, 22), X.dark, kn, 0, -shn * 0.76, 0.004);
      for (const y of [0.6, 0.7, 0.93]) mesh(new THREE.CylinderGeometry(0.08, 0.079, 0.018, 22), X.orange, kn, 0, -shn * y, 0.004);
    }
    return m;
  };
}

/* ---------------- effects: the stopped-time flash, the streak, the crater ---------------- */
const SPTWX = {
  ov: null,
  geo: null,
  screen() {
    let o = this.ov;
    if (!o) {
      const a = h('div', { style: 'position:fixed;inset:0;pointer-events:none;z-index:7;background:#fff;mix-blend-mode:difference;opacity:0' });
      const b = h('div', { style: 'position:fixed;inset:0;pointer-events:none;z-index:7;backdrop-filter:grayscale(1) contrast(1.2);-webkit-backdrop-filter:grayscale(1) contrast(1.2);opacity:0' });
      document.body.append(a, b); o = this.ov = { a, b };
    }
    clearTimeout(o.t1); clearTimeout(o.t2);
    o.a.style.transition = 'none'; o.b.style.transition = 'none'; o.a.style.opacity = '1'; o.b.style.opacity = '0';
    void o.a.offsetWidth;
    o.t1 = setTimeout(() => { o.a.style.transition = 'opacity .16s'; o.a.style.opacity = '0'; o.b.style.opacity = '1'; }, 70);
    o.t2 = setTimeout(() => { o.b.style.transition = 'opacity .4s'; o.b.style.opacity = '0'; }, 260);
  },
  /* time stops for a blink and starts again: the crack, the dome, the colours drain and come back */
  flash(c, remote) {
    const near = c.distanceTo(Player.pos);
    if (remote && near > 45) return;
    const k = remote ? clamp(1 - near / 45, 0.15, 1) : 1;
    Sfx.noise({ type: 'lowpass', freq: 5000, sweep: 180, gain: 0.42 * k, dur: 0.55 });
    Sfx.tone({ freq: 1320, to: 1300, type: 'triangle', gain: 0.06 * k, dur: 0.8 });
    Sfx.tone({ freq: 1980, to: 1960, type: 'sine', gain: 0.03 * k, dur: 0.7 });
    Sfx.tone({ freq: 70, to: 28, type: 'sine', gain: 0.4 * k, dur: 0.5 });
    const g = this.geo || (this.geo = new THREE.SphereGeometry(1, 36, 22));
    const dome = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#e4fbff', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    dome.position.copy(c); dome.frustumCulled = false;
    const e = FX.add(dome, 0.55, e => {
      const u = e.t / e.life, r = u < 0.3 ? 8 * Math.pow(u / 0.3, 0.7) : 8 * Math.pow(1 - (u - 0.3) / 0.7, 2.2);
      e.obj.scale.setScalar(Math.max(0.01, r)); e.obj.material.opacity = 0.5 * (1 - u * 0.5);
    });
    e.own = true;
    if (!remote || near < 16) this.screen();
    if (!remote && typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'sptwfx', p: [+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2)] });
  },
  streak(a, b) {
    const d = b.clone().sub(a), L = d.length(); if (L < 0.6) return;
    const box = this.box || (this.box = new THREE.BoxGeometry(1, 1, 1));
    const s = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: '#e9fffb', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.copy(a).add(b).multiplyScalar(0.5); s.position.y += 1.0; s.scale.set(0.5, 1.6, L); s.rotation.y = Math.atan2(d.x, d.z);
    const e = FX.add(s, 0.3, e => { const u = e.t / e.life; e.obj.material.opacity = 0.5 * (1 - u); e.obj.scale.x = 0.5 * (1 - u) + 0.02; });
    e.own = true;
  },
  craterTex() {
    return this._ct || (this._ct = Tex.make(256, 256, (g, w, hh) => {
      const c = w / 2, R0 = w / 2, gr = g.createRadialGradient(c, c, 0, c, c, R0);
      gr.addColorStop(0, 'rgba(16,13,11,0.96)'); gr.addColorStop(0.42, 'rgba(44,37,31,0.92)'); gr.addColorStop(0.7, 'rgba(66,58,50,0.78)'); gr.addColorStop(0.86, 'rgba(110,100,88,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, hh);
      const r = rkRand(77); g.strokeStyle = 'rgba(8,6,5,0.85)'; g.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        let a = r() * TAU, x = c + Math.cos(a) * R0 * 0.28, y = c + Math.sin(a) * R0 * 0.28;
        g.lineWidth = 1 + r() * 2.6; g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 6; k++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * R0 * 0.11; y += Math.sin(a) * R0 * 0.11; g.lineTo(x, y); }
        g.stroke();
      }
    }, { repeat: false }));
  },
  /* spiked into the floor: a dark cracked bowl with a broken rim, rubble and dust. Stays a while */
  crater(p, remote) {
    const fy = remote ? p.y : floorUnder(p.clone().add(V3(0, 0.6, 0)));
    const c = V3(p.x, fy + 0.015, p.z), g = new THREE.Group(); g.position.copy(c);
    const disc = mesh(new THREE.CircleGeometry(2.1, 48), new THREE.MeshStandardMaterial({ map: this.craterTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }), g);
    disc.rotation.x = -Math.PI / 2; disc.castShadow = false;
    const rock = MAT.std('#77706a', 0.95), r = rkRand((Math.random() * 1e6) | 0);
    const rim = mesh(new THREE.TorusGeometry(1.7, 0.15, 7, 36), rock, g, 0, 0.02, 0); rim.rotation.x = -Math.PI / 2; rim.scale.set(1, 1, 0.55);
    for (let i = 0; i < 14; i++) {
      const a = r() * TAU, d = 1.45 + r() * 0.55, s = 0.07 + r() * 0.16;
      const ch = mesh(new THREE.DodecahedronGeometry(s, 0), rock, g, Math.cos(a) * d, s * 0.4, Math.sin(a) * d); ch.rotation.set(r() * 3, r() * 3, r() * 3);
    }
    const e = FX.add(g, 25, e => {
      const left = e.life - e.t;
      if (left < 2.5) { disc.material.opacity = Math.max(0, left / 2.5); g.scale.y = Math.max(0.05, left / 2.5); }
      if (left < 0.05 && !e.gone) { e.gone = true; g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); disc.material.dispose(); rock.dispose(); }
    });
    FX.particles(c.clone().add(V3(0, 0.25, 0)), 18, FX.geo.chunk, FX.mat('#8a847a'), 6.5, 0.9, 12);
    FX.particles(c.clone().add(V3(0, 0.4, 0)), 12, FX.geo.spark, FX.mat('#d9d2c4', true), 4, 0.5, 2);
    FX.ring(c.clone().add(V3(0, 0.06, 0)), '#d8d2c4', 3.4, 0.5);
    Sfx.noise({ type: 'lowpass', freq: 190, gain: 0.7, dur: 0.5 }); Sfx.tone({ freq: 62, to: 24, type: 'sine', gain: 0.55, dur: 0.6 });
    if (c.distanceTo(Player.pos) < 12) Player.kick -= 0.05;
    if (!remote && typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'sptwc', p: [+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2)] });
  }
};

/* ---------------- grabs follow your aim ----------------
   Holds were placed level in front of you, so looking up or down left them floating where they were.
   Now the hold point rises and sinks with your view (floor to a little above your head), and the
   Stand doing the holding moves with them. Works on players too: their client is pinned to it. */
const GrabAim = {
  y: 0, lastT: -9, _gl: 0, _glM: null,
  want() { return clamp(Math.tan(clamp(Player.pitch, -1.2, 1.2)) * 1.6, -1.6, 2.2); },
  active() { return typeof SK !== 'undefined' && SK.t - this.lastT < 0.15; },
  apply(p) {
    this.lastT = SK.t;
    if (Math.abs(this.y) < 0.004) return p;
    const fy = floorUnder(p.clone().add(V3(0, 0.6, 0)));
    p.y = clamp(p.y + this.y, Math.min(p.y, fy), Math.max(p.y, Player.pos.y + 2.6));
    return p;
  },
  near(p) { return p && Math.hypot(p.x - Player.pos.x, p.z - Player.pos.z) < 3.4; }
};
{
  const hold0 = G3.hold;
  G3.hold = function (x, p, yaw, dur, pc) {
    const r = hold0.apply(this, arguments);
    if (x && !x.dead && GrabAim.near(p)) {
      const s = this.isP(x) ? PT.st(x) : x.sx;
      if (s && s.hold && s.hold.at === SK.t) GrabAim.apply(s.hold.p);
    }
    return r;
  };
  const ha0 = HU.holdAt;
  HU.holdAt = function (e, dist, up) { const r = ha0.apply(this, arguments); const x = ES.get(e); if (x && x.hold) GrabAim.apply(x.hold.p); return r; };
  const tc0 = SPK.tickChoke;
  SPK.tickChoke = function (dt) {
    const r = tc0.apply(this, arguments);
    const C = this.choke; if (C && !C.thrown && C.e && !C.e.dead) { const x = ES.get(C.e); if (x && x.hold && x.hold.at === SK.t) GrabAim.apply(x.hold.p); }
    return r;
  };
}

/* ---------------- a quick time stop (Panic Time Stop): same stop, no cinematic ---------------- */
const TSQ = {
  K: { BURST: 0.08, WHITE: 0.22, SHRINK: 0.55, CTRL: 0.05, DOME_END: 0.85 },
  saved: null,
  begin() { if (!this.saved) this.saved = { BURST: TS.BURST, WHITE: TS.WHITE, SHRINK: TS.SHRINK, CTRL: TS.CTRL, DOME_END: TS.DOME_END }; Object.assign(TS, this.K); TS._quick = true; },
  restore() { if (this.saved) Object.assign(TS, this.saved); this.saved = null; TS._quick = false; }
};
{
  const bi0 = TS.beginIntro;
  TS.beginIntro = function () { if (this._quick) { this.yaw0 = Player.yaw; return; } return bi0.apply(this, arguments); };
  const im0 = TS.introMe;
  TS.introMe = function () { if (this._quick) return false; return im0.apply(this, arguments); };
  const ei0 = TS.endIntro;
  TS.endIntro = function () { if (this._quick && !this.av) { R.vmOn = Player.slot > 0 || StandCtl.summoned; return; } return ei0.apply(this, arguments); };
  const end0 = TS.end;
  TS.end = function () { const r = end0.apply(this, arguments); if (this._quick && !this.on) TSQ.restore(); return r; };
  // Star Platinum: The World doesn't have to fight its way in: it moves in anyone's stopped time
  const spt0 = TS.spTick;
  TS.spTick = function (dt) {
    if (this.on && this.by !== 'me' && !this.meIn && StandCtl.id === 'sptw' && this.t >= this.CTRL + 0.2 && !Player.downed && !(typeof OpenWorld !== 'undefined' && OpenWorld.downing)) {
      this.meIn = true; this.movers.add('me'); this.camFz = null; this.mashUi(false);
      if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'tsin' });
      UI.toast('Star Platinum: The World moves in stopped time.', 'gold', 2200); Sfx.standSummon();
      return;
    }
    return spt0.apply(this, arguments);
  };
}

/* ---------------- the kit ---------------- */
const SPTW_POSE = {
  // bracing: arms crossed in front of the face, knees bent
  11: { spine: [0.22, 0, 0], neck: [0.1, 0, 0], head: [0.12, 0, 0], shL: [-1.3, 0, -0.62], elL: [-1.75, 0, 0], shR: [-1.3, 0, 0.62], elR: [-1.75, 0, 0], hipL: [-0.6, 0, 0.16], kneeL: [0.95, 0, 0], hipR: [-0.2, 0, -0.16], kneeR: [0.55, 0, 0] },
  // the knee: both hands drag them down onto the right knee driven up into their back
  12: { spine: [0.38, 0, 0], head: [0.25, 0, 0], shL: [-1.15, 0, -0.2], elL: [-1.25, 0, 0], shR: [-1.15, 0, 0.2], elR: [-1.25, 0, 0], hipR: [-1.8, 0, -0.05], kneeR: [2.05, 0, 0], footR: [0.4, 0, 0], hipL: [0.18, 0, 0.05], kneeL: [0.3, 0, 0] },
  // the drop kick: both feet out, leaning way back
  13: { spine: [-0.72, 0, 0], neck: [0.2, 0, 0], head: [0.38, 0, 0], shL: [0.65, 0, 0.95], elL: [-0.3, 0, 0], shR: [0.65, 0, -0.95], elR: [-0.3, 0, 0], hipL: [-1.6, 0, 0.12], kneeL: [0.08, 0, 0], hipR: [-1.48, 0, -0.12], kneeR: [0.12, 0, 0], footL: [0.5, 0, 0], footR: [0.5, 0, 0] },
  // holding someone up by the throat with the left hand, the right fist cocked
  14: { spine: [-0.06, -0.15, 0], head: [-0.12, -0.2, 0], shL: [-1.5, 0, -0.1], elL: [-0.1, 0, 0], handL: [0.5, 0, 0], shR: [-0.5, 0, 0.38], elR: [-1.95, 0, 0], hipL: [-0.2, 0, 0.06], kneeL: [0.3, 0, 0], hipR: [-0.05, 0, -0.06], kneeR: [0.2, 0, 0] }
};
const SPTWK = {
  act: 0, actT: 0, side: 1, hk: 0, inv: 0, aim: null, hold: null, brace: null, mv: null, yare: null, holder: null, afx: null, _mod: false,
  keys: [['M1', 'Punch'], ['1', 'Time Blitz'], ['2', 'Panic Time Stop'], ['3', "I'm Wide Open"], ['4', 'Yare Yare Daze'], ['R', 'Return']],
  ckeys: [],
  reset() {
    this.aimFx(false); this.aim = null; this.brace = null; this.mv = null;
    if (this.yare && this.yare.x && G3.held(this.yare.x)) G3.release(this.yare.x);
    this.yare = null; this.inv = 0; this.hk = 0; this.act = 0; this.actT = 0;
    if (this.hold) this.endHold();
    if (this._mod) { Player.speedMul = 1; this._mod = false; }
  },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const H = this.hold && !this.hold.kicked;
    return [
      ['M1', H ? 'Your fists (it is holding them)' : 'Punch', cd.stm, 0.42],
      ['1', this.aim ? 'Time Blitz · let go to blitz' : H ? `Holding · ${Math.max(0, 3 - this.hold.t).toFixed(1)}s` : 'Time Blitz · hold, then let go', this.aim || H ? 0 : cd.stb, 12],
      ['2', 'Panic Time Stop', cd.sts, 25],
      ['3', this.brace ? `Wide open · ${Math.max(0, 2.6 - this.brace.t).toFixed(1)}s` : "I'm Wide Open", this.brace || this.mv ? 0 : cd.stw, 14],
      ['4', 'Yare Yare Daze', this.yare ? 0 : cd.sty, 18]];
  },
  busy() { return !!(this.aim || this.brace || this.mv || this.yare); },
  battle(dt) {
    const cd = StandCtl.cd, H = this.hold && !this.hold.kicked;
    if (!H && Input.mouse.l && (cd.stm || 0) <= 0 && !this.busy()) this.punch();
    if (Input.pressed('Ability1')) { if (!this.busy() && !H && (cd.stb || 0) <= 0) this.startAim(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.sts || 0) <= 0 && TS.canCast()) this.panic(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (!this.busy() && !H && (cd.stw || 0) <= 0) this.startBrace(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && !H && (cd.sty || 0) <= 0) this.startYare(); else Sfx.deny(); }
  },
  tick(dt) {
    if (this.aim) this.tickAim(dt);
    if (this.brace) { this.brace.t += dt; if (this.brace.t >= 2.6) { this.brace = null; StandCtl.cd.stw = 5; } }
    if (this.mv) this.tickCounter(dt);
    if (this.yare) this.tickYare(dt);
    StandCtl.act = this.mv ? this.mv.act : this.yare ? this.yare.act || 0 : this.brace ? 11 : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.inv > 0) this.inv -= dt;
    const sp = this.brace ? 0 : 1;
    if (sp !== 1 || this._mod) { Player.speedMul = sp; this._mod = sp !== 1; }
    if (this.hold) { if (Player.downed || Player.out) this.endHold(); else this.tickHold(dt); }
    if (!StandCtl.summoned && (this.aim || this.brace || this.mv || this.yare)) { const H = this.hold; this.hold = null; this.reset(); this.hold = H; }
  },
  casing() { },
  /* bracing: the hit never lands, you're already behind them. Mid-move: you can't be hurt */
  onDamage(d, from) {
    if (this.inv > 0 || this.mv) return 0;
    if (this.brace) { const x = this.attacker(from); if (x) { this.counter(x); return 0; } }
    return d;
  },
  preMove() {
    const Y = this.yare;
    if (Y && Y.ph === 'dash') { Player.vel.x = Y.f.x * 16; Player.vel.z = Y.f.z * 16; return; }
    if (this.mv || (Y && Y.ph !== 'dash')) { Player.vel.x = 0; Player.vel.z = 0; }
    if (Y && Y.ph === 'spike') { Player.vel.y = 0; if (Y.hy != null) Player.pos.y = Y.hy; }
  },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    m.root.visible = !(this.hold && !this.hold.gone);
    const f = S.fwd(); let tp = null, yaw = Math.atan2(f.x, f.z), k = 1 - Math.exp(-18 * dt);
    const T = this.mv || (this.yare && this.yare.spot ? this.yare : null);
    if (T && T.spot) { tp = T.spot; yaw = T.yaw; k = 1 - Math.exp(-36 * dt); }
    else if (this.brace || this.act === 1) { const FS = standFrontSpot(Player.pos, f); tp = FS.p; yaw = FS.yaw; k = 1 - Math.exp(-22 * dt); }
    if (!tp) { S.place(1 - Math.exp(-10 * dt)); return; }
    if (m.root.position.distanceTo(tp) > 4) k = 1;
    m.root.position.lerp(tp, k); m.root.rotation.y = yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
  },
  pose(m, act, t) {
    const dt = clamp(m._lt != null ? t - m._lt : 1 / 60, 0, 0.1) || 1 / 60; m._lt = t;
    if (m === StandCtl.model) { m.side = this.side; m.hk = this.hk; } else m.side = 1;
    const X = SPTW_POSE[act], base = X ? (act === 12 || act === 13 ? 5 : 0) : act;
    SPM.pose(m, base, t, dt);
    if (!X) return;
    const cur = m._pp; for (const key in X) { const v = X[key]; cur[key] = [v[0] || 0, v[1] || 0, v[2] || 0]; }
    m.hum.resetPose(); m.hum.set(cur);
    if (m.pads) for (const P of m.pads) P.g.rotation.set(P.sh.rotation.x * 0.32, 0, P.sh.rotation.z * 0.45);
  },
  /* your own hands: in your guard; crossed while you brace; out on their throat in Yare Yare Daze.
     While it holds someone from Time Blitz, they're free: click to punch with your own fists */
  vm(dt) {
    const S = StandCtl, vm = S.vm;
    if (this.hold && !this.hold.kicked && !this.busy()) { Fist5.update(dt, SK.ctl()); return; }
    if (Fist5.busy()) Fist5.reset();
    standOwnHands(vm, S.act !== 0, S.act, S.t);
    if (!vm || !vm.R) return;
    if (this.brace) { armSet(vm.R, -0.1, 0.1, -0.04, 0.55, 0, 0.85); armSet(vm.L, 0.1, 0.1, -0.04, 0.55, 0, -0.85); }
    else if (this.yare && this.yare.ph === 'grab') armSet(vm.R, -0.05, 0.13, -0.22, 0.8, 0, 0.1);
  },
  sparks(p, n) { SPK.sparks(p, n); },
  ora(p, s) { SPK.ora(p, s); },
  /* ---- M1 ---- */
  punch() {
    StandCtl.cd.stm = 0.42; this.act = 1; this.actT = 0.24; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 650, sweep: 220, q: 1, gain: 0.32, dur: 0.12 });
    const f = StandCtl.fwd(), xs = G3.cone(3.3, 0.55).slice(0, 2);
    for (const x of xs) { G3.hurt(x, 30, { stun: 0.25, force: 5, dir: f.clone() }); Sfx.punch(x.pos); this.sparks(G3.chest(x), 4); }
    if (xs.length) Player.kick -= 0.018;
    StandCtl.noise();
  },
  /* ---- 1: Time Blitz. Hold to see where you'll land, let go to blink there ---- */
  startAim() { this.aim = { t: 0 }; this.aimFx(true); Sfx.tone({ freq: 220, to: 520, type: 'sine', gain: 0.05, dur: 0.3 }); },
  calcBlitz() {
    const f = StandCtl.fwd(), P = Player.pos, o = P.clone().add(V3(0, 0.9, 0)), MAX = 11;
    const dist = clamp(G3.wall(o, f, MAX) - 0.5, 0, MAX);
    let tgt = null, bt = dist + 0.6;
    for (const x of G3.all()) {
      const v = x.pos.clone().sub(P); if (Math.abs(v.y) > 1.8) continue; v.y = 0;
      const t = v.dot(f); if (t < 0.4 || t > bt) continue;
      if (v.addScaledVector(f, -t).length() > 1.0) continue;
      bt = t; tgt = x;
    }
    const p = P.clone().addScaledVector(f, dist);
    const fy = floorUnder(p.clone().add(V3(0, 1.2, 0))); p.y = Math.abs(fy - P.y) < 1.6 ? fy : P.y;
    return { p, tgt, f };
  },
  aimFx(on) {
    if (!on) { if (this.afx) { const g = this.afx.g; if (g.parent) g.parent.remove(g); g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); this.afx = null; } return; }
    if (this.afx) return;
    const g = new THREE.Group(), mat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const ring = mesh(new THREE.RingGeometry(0.4, 0.56, 40), mat('#5ef2e0', 0.85), g); ring.rotation.x = -Math.PI / 2;
    const disc = mesh(new THREE.CircleGeometry(0.4, 32), mat('#5ef2e0', 0.18), g); disc.rotation.x = -Math.PI / 2;
    const beam = mesh(new THREE.CylinderGeometry(0.035, 0.07, 2.4, 10, 1, true), mat('#bffcf5', 0.4), g);
    const path = mesh(new THREE.BoxGeometry(0.07, 0.02, 1), mat('#5ef2e0', 0.38), g);
    const tring = mesh(new THREE.RingGeometry(0.5, 0.64, 36), mat('#ff5c8a', 0.9), g); tring.rotation.x = -Math.PI / 2;
    g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
    R.scene.add(g); this.afx = { g, ring, disc, beam, path, tring };
  },
  aimDraw(B) {
    const F = this.afx; if (!F) return;
    if (F.g.parent !== R.scene) R.scene.add(F.g);
    const p = B.p, a = Player.pos, y = p.y + 0.04, t = SK.t;
    F.ring.position.set(p.x, y, p.z); F.disc.position.set(p.x, y - 0.004, p.z); F.ring.scale.setScalar(1 + Math.sin(t * 9) * 0.08);
    F.beam.position.set(p.x, p.y + 1.2, p.z);
    const dx = p.x - a.x, dz = p.z - a.z, L = Math.hypot(dx, dz);
    F.path.visible = L > 0.5; F.path.position.set((a.x + p.x) / 2, (a.y + p.y) / 2 + 0.05, (a.z + p.z) / 2); F.path.scale.z = Math.max(0.01, L); F.path.rotation.y = Math.atan2(dx, dz);
    F.tring.visible = !!B.tgt; if (B.tgt) { F.tring.position.set(B.tgt.pos.x, B.tgt.pos.y + 0.05, B.tgt.pos.z); F.tring.rotation.z = t * 3; }
  },
  tickAim(dt) {
    const A = this.aim; A.t += dt;
    const B = this.calcBlitz(); this.aimDraw(B);
    if ((!Input.held('Ability1') && A.t > 0.06) || A.t > 5) this.blitz(B);
  },
  blitz(B) {
    this.aimFx(false); this.aim = null; StandCtl.cd.stb = 12;
    const from = Player.pos.clone(), p = B.p;
    this.flashAt(from);
    SPTWX.streak(from, p);
    Player.pos.copy(p); Player.vel.set(0, 0, 0);
    if (B.tgt && !B.tgt.dead) this.startHold(B.tgt);
    StandCtl.noise();
  },
  flashAt(p) { SPTWX.flash(p.clone().add(V3(0, 1, 0))); },
  /* caught on the way: a second Star Platinum holds them up by the neck for 3 seconds, wherever you aim */
  startHold(x) {
    const S = StandCtl, f = S.fwd(), r = SK.right(f);
    let m = this.holder;
    if (!m || m._skin !== S.skin) { if (m && m.root.parent) m.root.parent.remove(m.root); m = this.holder = makeStand('sptw', S.skin); m._skin = S.skin; }
    m.root.visible = true; m.root.scale.setScalar(1); R.scene.add(m.root);
    m.root.position.copy(Player.pos).addScaledVector(f, 1.7).addScaledVector(r, 0.9);
    this.hold = { x, t: 0, kicked: false, kt: 0, tp: null };
    G3.stun(x, 0.5);
    FX.text(G3.head(x).add(V3(0, 0.5, 0)), 'GOT YOU', '#5ef2e0', 0.36, 0.9);
    if (typeof S9 !== 'undefined' && S9.creak) S9.creak();
    Sfx.punch(x.pos);
  },
  tickHold(dt) {
    const H = this.hold, x = H.x, m = this.holder; H.t += dt;
    const f = StandCtl.fwd(), r = SK.right(f);
    const lost = !x || x.dead || (G3.isP(x) ? !(typeof Coop !== 'undefined' && Coop.remotes.has(x.peer)) : !Enemies.list.includes(x));
    if (!H.kicked) {
      if (lost) { H.kicked = true; H.kt = 0.4; if (x && G3.held(x)) G3.release(x); }
      else {
        const p = G3.front(1.75, 0.1); p.y += 0.36;
        G3.hold(x, p, G3.faceMe(p), 1.2, 'choke');
        const s = G3.isP(x) ? PT.st(x) : x.sx;
        H.tp = (s && s.hold && s.hold.at === SK.t ? s.hold.p : p).clone();
        if (H.t >= 3) {
          // it lets go and kicks them away
          H.kicked = true; H.kt = 0;
          const kb = r.clone().multiplyScalar(-10).addScaledVector(f, 2.5); kb.y = 4.2;
          const c = G3.chest(x);
          G3.hurt(x, 25, { dir: kb.clone().normalize() });
          if (!x.dead) this.fling(x, kb); else if (G3.held(x)) G3.release(x);
          FX.ring(c, '#5ef2e0', 1.8, 0.35); this.sparks(c, 10); Sfx.punch(c); Sfx.noise({ type: 'lowpass', freq: 240, gain: 0.45, dur: 0.2 });
          FX.text(c.clone().add(V3(0, 0.6, 0)), 'ORA!', '#ffd36b', 0.5, 0.8);
        }
      }
    } else H.kt += dt;
    if (!m) { if (H.kicked && H.kt > 0.72) this.endHold(); return; }
    if (m.root.parent !== R.scene) R.scene.add(m.root);
    const tp = H.tp || m.root.position;
    if (!H.kicked) {
      const want = tp.clone().addScaledVector(r, 0.85).addScaledVector(f, 0.08); want.y = tp.y - 0.26;
      m.root.position.lerp(want, 1 - Math.exp(-20 * dt));
      m.root.rotation.y = Math.atan2(tp.x - m.root.position.x, tp.z - m.root.position.z);
    }
    this.pose(m, !H.kicked ? 14 : H.kt < 0.4 ? 5 : 0, H.t);
    if (H.kicked && H.kt > 0.4) m.root.scale.setScalar(Math.max(0.01, 1 - clamp((H.kt - 0.4) / 0.3, 0, 1)));
    if (H.kicked && H.kt > 0.72) this.endHold();
  },
  endHold() {
    const H = this.hold; this.hold = null;
    if (H && H.x && !H.kicked && G3.held(H.x)) G3.release(H.x, { stun: 0.6 });
    const m = this.holder; if (m && m.root.parent) m.root.parent.remove(m.root);
    if (StandCtl.model) StandCtl.model.root.visible = true;
    if (Fist5.busy()) Fist5.reset();
  },
  /* sends them flying as a ragdoll (players: launched) */
  fling(x, v) {
    if (G3.isP(x)) { G3.release(x, { kb: v }); return; }
    if (x.remote || x.dead || !x.hum) return;
    if (G3.held(x)) G3.release(x);
    SX.run(x, 'splaunch', { v: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)] });
  },
  /* ---- 2: Panic Time Stop ---- */
  panic() {
    StandCtl.cd.sts = 25;
    TSQ.begin();
    TS.start('me', 1.5);
    if (!TS.on) { TSQ.restore(); return; }
    if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'ts', s: 1, d: 1.5, q: 1 });
    UI.toast('STAR PLATINUM: THE WORLD', 'gold', 1300);
  },
  /* ---- 3: I'm Wide Open ---- */
  startBrace() {
    this.brace = { t: 0 }; StandCtl.cd.stw = 0;
    FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(StandCtl.fwd(), 1.4), "I'M WIDE OPEN", '#5ef2e0', 0.36, 1.1);
    Sfx.tone({ freq: 180, to: 120, type: 'triangle', gain: 0.07, dur: 0.35 });
  },
  attacker(from) {
    let best = null, bd = 1e9;
    if (from) for (const x of G3.all()) { const d = xzDist(x.pos, from); if (d < 3 && d < bd) { bd = d; best = x; } }
    if (best) return best;
    for (const e of Enemies.list) { if (e.dead || e.remote) continue; const d = e.pos.distanceTo(Player.pos); if (d < 30 && d < bd && (e.alert || d < 3)) { bd = d; best = e; } }
    return best;
  },
  counter(x) {
    this.brace = null; StandCtl.cd.stw = 14; this.inv = 1.2;
    const dir = x.pos.clone().sub(Player.pos); dir.y = 0; if (dir.lengthSq() < 1e-4) dir.copy(StandCtl.fwd()); dir.normalize();
    // behind them (not into a wall)
    const o = x.pos.clone().add(V3(0, 0.9, 0)), w = G3.wall(o, dir, 1.7);
    const p = x.pos.clone().addScaledVector(dir, w < 1.7 ? Math.max(0.55, w - 0.4) : 1.35);
    const fy = floorUnder(p.clone().add(V3(0, 1, 0))); p.y = Math.abs(fy - x.pos.y) < 1.4 ? fy : x.pos.y;
    this.flashAt(Player.pos);
    SPTWX.streak(Player.pos.clone(), p);
    Player.pos.copy(p); Player.vel.set(0, 0, 0);
    Player.yaw = Math.atan2(dir.x, dir.z); Player.pitch = -0.12;
    G3.stun(x, 1.2);
    this.mv = { x, t: 0, dir, act: 1, h1: false, h2: false, spot: null, yaw: 0 };
    this.tickCounter(0);
  },
  tickCounter(dt) {
    const M = this.mv, x = M.x, d = M.dir; M.t += dt;
    M.spot = x.pos.clone().addScaledVector(d, 0.72); M.spot.y = x.pos.y; M.yaw = Math.atan2(-d.x, -d.z);
    const back = d.clone().negate();
    if (!M.h1 && M.t >= 0.12) {
      M.h1 = true; M.act = 1;
      const c = G3.chest(x); G3.hurt(x, 18, { stun: 0.8, dir: back });
      this.sparks(c, 6); Sfx.punch(c); this.ora(c, 0.34);
    }
    if (!M.h2 && M.t >= 0.45) {
      M.h2 = true; M.act = 12;
      const c = G3.chest(x); G3.hurt(x, 32, { stun: 1.4, dir: back });
      this.cripple(x);
      this.sparks(c, 12); Sfx.punch(c);
      Sfx.noise({ type: 'bandpass', freq: 2400, sweep: -1800, q: 3, gain: 0.5, dur: 0.12 }); Sfx.noise({ type: 'lowpass', freq: 300, gain: 0.45, dur: 0.18, delay: 0.03 });
      FX.text(G3.head(x).add(V3(0, 0.5, 0)), 'CRACK', '#ff6b5c', 0.42, 1.1);
      if (FX.blood) FX.blood(c, back);
      Player.kick -= 0.03;
    }
    if (M.t >= 0.95) this.mv = null;
  },
  /* back broken: NPCs never walk again; players can't use their legs for 8 seconds */
  cripple(x) {
    if (!x || x.dead) return;
    if (G3.isP(x)) { PT.send(x, { legs: 8, st: 0.8 }); return; }
    if (x.remote) return;
    ES.get(x); x._spBack = true; x._spBackP = x.pos.clone(); x.speedMul = 0.0001;
  },
  /* ---- 4: Yare Yare Daze ---- */
  startYare() {
    StandCtl.cd.sty = 18;
    this.yare = { ph: 'dash', t: 0, f: StandCtl.fwd().clone(), x: null, act: 0, tick: 0 };
    FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(StandCtl.fwd(), 1.5), 'YARE YARE DAZE', '#5ef2e0', 0.38, 1.2);
    Sfx.whoosh();
  },
  bodyPos(x) {
    const R0 = !G3.isP(x) && x.sx && x.sx.rag && x.sx.rag.P ? x.sx.rag.P : null;
    if (R0 && R0.chest) return R0.chest.clone().add(V3(0, -0.9, 0));
    return x.pos.clone();
  },
  tickYare(dt) {
    const Y = this.yare; Y.t += dt;
    const f = StandCtl.fwd(), r = SK.right(f);
    if (Y.ph === 'dash') {
      const x = G3.cone(2.0, 0.55)[0];
      if (x) {
        Y.ph = 'grab'; Y.t = 0; Y.x = x; Y.tick = 0; this.inv = 3.4;
        if (typeof S9 !== 'undefined' && S9.creak) S9.creak();
        Sfx.punch(x.pos); FX.text(G3.head(x).add(V3(0, 0.5, 0)), 'GOT YOU', '#5ef2e0', 0.36, 0.8);
      } else if (Y.t > 0.3) { this.yare = null; StandCtl.cd.sty = 6; }
      return;
    }
    const x = Y.x;
    if (Y.ph === 'grab') {
      if (!x || x.dead) { this.yare = null; return; }
      const p = G3.front(1.0, 0); p.y += 0.32;
      G3.hold(x, p, G3.faceMe(p), 2, 'choke');
      const s = G3.isP(x) ? PT.st(x) : x.sx, tp = (s && s.hold && s.hold.at === SK.t ? s.hold.p : p).clone();
      Y.spot = tp.clone().addScaledVector(r, 0.95).addScaledVector(f, 0.15); Y.spot.y = tp.y - 0.1;
      Y.yaw = Math.atan2(tp.x - Y.spot.x, tp.z - Y.spot.z);
      Y.act = Y.t < 0.25 ? 0 : 2;
      if (Y.t > 0.25 && (Y.tick -= dt) <= 0) {
        Y.tick = 0.06;
        G3.hurt(x, 2.4, { stun: 0.7 });
        const hp = G3.head(x); this.sparks(hp, 2); if (Math.random() < 0.5) Sfx.punch(hp);
        if (Math.random() < 0.3) this.ora(hp, 0.28);
      }
      if (Y.t >= 1.45) { Y.ph = 'drop'; Y.t = 0; if (G3.held(x)) G3.release(x); }
      return;
    }
    if (Y.ph === 'drop') {
      const tp = this.bodyPos(x);
      Y.spot = tp.clone().addScaledVector(r, 1.15); Y.spot.y = tp.y + 0.35; Y.yaw = Math.atan2(-r.x, -r.z); Y.act = 13;
      if (!Y.kicked && Y.t >= 0.16) {
        Y.kicked = true;
        const kb = r.clone().multiplyScalar(-11).addScaledVector(f, 1.5); kb.y = 4.2;
        const c = G3.chest(x);
        G3.hurt(x, 22, { dir: kb.clone().normalize() });
        if (!x.dead) this.fling(x, kb);
        FX.ring(c, '#5ef2e0', 2, 0.35); this.sparks(c, 12); Sfx.punch(c); Sfx.noise({ type: 'lowpass', freq: 240, gain: 0.5, dur: 0.22 });
      }
      if (Y.t >= 0.62) this.yareTp(Y, x, f);
      return;
    }
    if (Y.ph === 'spike') {
      const c = Y.c;
      Y.spot = c.clone().add(V3(0, 1.2, 0)).addScaledVector(f, -0.3); Y.yaw = Math.atan2(f.x, f.z); Y.act = 6;
      this.hk = clamp(Y.t / 0.42, 0, 1);
      if (!Y.hit && Y.t >= 0.23) {
        Y.hit = true;
        const body = this.bodyPos(x);
        G3.hurt(x, 40, { stun: 1.6 });
        if (!G3.isP(x) && !x.dead && !x.remote && x.hum) SX.run(x, 'splaunch', { v: [0, -18, 0] });
        SPTWX.crater(V3(body.x, c.y, body.z));
        FX.text(body.clone().add(V3(0, 1.2, 0)), 'ORA!', '#ffd36b', 0.6, 0.9);
        this.sparks(body.clone().add(V3(0, 0.5, 0)), 16); Player.kick -= 0.04;
      }
      if (Y.t >= 0.6) { this.yare = null; this.hk = 0; this.inv = 1.5; }
    }
  },
  /* appear right above them, looking down */
  yareTp(Y, x, f) {
    const body = this.bodyPos(x), fy = floorUnder(body.clone().add(V3(0, 1, 0)));
    const c = V3(body.x, Math.abs(fy - body.y) < 2.5 ? fy : body.y, body.z);
    const room = G3.wall(c.clone().add(V3(0, 0.3, 0)), V3(0, 1, 0), 3.6), up = clamp(room - 1.95, 1, 3);
    this.flashAt(Player.pos);
    const p = c.clone().addScaledVector(f, -0.7); p.y = c.y + up;
    SPTWX.streak(Player.pos.clone(), p);
    Player.pos.copy(p); Player.vel.set(0, 0, 0); Player.pitch = -1.2;
    Object.assign(Y, { ph: 'spike', t: 0, c, hy: p.y, hit: false });
    this.hk = 0;
  }
};
Object.assign(KITS, { sptw: SPTWK });

/* ---------------- hooks ---------------- */
{
  const clr0 = SK.clear;
  SK.clear = function () { SPTWK.reset(); return clr0.apply(this, arguments); };
  const des0 = StandCtl.desummon;
  StandCtl.desummon = function () {
    if (this.summoned && this.id === 'sptw') { const H = SPTWK.hold; SPTWK.hold = null; SPTWK.reset(); SPTWK.hold = H; }
    return des0.apply(this, arguments);
  };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'sptw') {
      const K = SPTWK;
      if (K.aim) s = 'TIME BLITZ · let go of 1 to blitz';
      else if (K.hold && !K.hold.kicked) s = `HOLDING THEM · ${Math.max(0, 3 - K.hold.t).toFixed(1)}s · shoot or punch`;
      else if (K.brace) s = "I'M WIDE OPEN · get hit to counter";
      else if (K.yare && K.yare.ph !== 'dash') s = "YARE YARE DAZE · you can't be hurt";
    }
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  // the Stand doing the holding rises and sinks with what it holds
  const scu0 = StandCtl.update;
  StandCtl.update = function (dt) {
    const m0 = this.model;
    if (m0 && GrabAim._glM === m0 && GrabAim._gl) m0.root.position.y -= GrabAim._gl;
    GrabAim._gl = 0; GrabAim._glM = null;
    scu0.apply(this, arguments);
    const on = GrabAim.active();
    GrabAim.y = damp(GrabAim.y, on ? GrabAim.want() : 0, 10, dt);
    const m = this.model, d = this.def(), kit = d && d.kit;
    const lift = (kit === 'hustle' && (HU.grab || HU.combo)) || (kit === 'sp' && SPK.choke && !SPK.choke.thrown);
    if (m && this.summoned && on && lift && Math.abs(GrabAim.y) > 0.01) { m.root.position.y += GrabAim.y; GrabAim._gl = GrabAim.y; GrabAim._glM = m; }
  };
  // its moves hit players themselves: the generic stand-in hits stay out of it
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) {
      const S = StandCtl, d = S.def();
      if (d && d.kit === 'sptw') { this.a0 = S.summoned ? (S.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  if (typeof Coop !== 'undefined') {
    // a player's bullet or fist while you brace: you counter them instead
    const od0 = Coop.onDmg;
    Coop.onDmg = function (m) {
      const d = (m && m.data) || {};
      if (StandCtl.id === 'sptw' && !m.sameTab && d.t === this.me() && this.live() && !OpenWorld.downing && d.k !== 'car') {
        if (SPTWK.inv > 0 || SPTWK.mv) return;
        const rp = this.remotes.get(m.peer);
        if (SPTWK.brace && rp && d.k !== 'boom') { SPTWK.counter(PT.of(rp)); return; }
      }
      return od0.apply(this, arguments);
    };
    const v3ok = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
    const ofx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (!m.sameTab && this.live()) {
        if (d.k === 'sptwfx') { if (v3ok(d.p)) SPTWX.flash(V3(d.p[0], d.p[1], d.p[2]), true); return; }
        if (d.k === 'sptwc') { if (v3ok(d.p) && V3(d.p[0], d.p[1], d.p[2]).distanceTo(Player.pos) < 120) SPTWX.crater(V3(d.p[0], d.p[1], d.p[2]), true); return; }
        if (d.k === 'ts' && d.s && d.q && !TS.on && this.remotes.has(m.peer)) {
          TSQ.begin();
          const r = ofx0.apply(this, arguments);
          if (!(TS.on && TS.by === m.peer)) TSQ.restore();
          return r;
        }
      }
      return ofx0.apply(this, arguments);
    };
  }
  // me, with a broken back (someone's I'm Wide Open): no legs for 8 seconds
  if (typeof PHold !== 'undefined') {
    const on0 = PHold.on;
    PHold.on = function (m, d) {
      const r = on0.apply(this, arguments);
      if (+d.legs > 0) { this.legsT = clamp(+d.legs, 0, 8); this.legsP = Player.pos.clone(); UI.toast("Your back is broken. You can't use your legs for 8 seconds.", 'red', 2600); }
      if (Array.isArray(d.kb) && this.legsT > 0) this.legsFly = 1.4;
      return r;
    };
    const tk0 = PHold.tick;
    PHold.tick = function (dt) {
      const r = tk0.apply(this, arguments);
      if (this.legsT > 0) {
        this.legsT -= dt;
        if (this.legsFly > 0) this.legsFly -= dt;
        if (this.h || this.legsFly > 0 || !this.legsP) this.legsP = Player.pos.clone();
        else {
          Player.pos.x = this.legsP.x; Player.pos.z = this.legsP.z; Player.vel.x = Player.vel.z = 0;
          if (Player.pos.y > this.legsP.y + 0.01) { Player.pos.y = this.legsP.y; if (Player.vel.y > 0) Player.vel.y = 0; } else this.legsP.y = Player.pos.y;
        }
        if (this.legsT <= 0) { this.legsT = 0; this.legsP = null; UI.toast('You can use your legs again.', '', 1600); }
      }
      return r;
    };
    const code0 = PHold.code;
    PHold.code = function () { return code0.apply(this, arguments) || (this.legsT > 0 ? PT_POSE.kneel : 0); };
    const cl0 = PHold.clear;
    PHold.clear = function () { this.legsT = 0; this.legsP = null; return cl0.apply(this, arguments); };
  }
  // NPCs with a broken back: they stay where they fell, kneeling, for good
  const esa0 = ES.after;
  ES.after = function (e, x, dt) {
    const r = esa0.apply(this, arguments);
    if (e._spBack && !e.dead && !e.isPlayer && e.hum) {
      if (x.pose || x.rag) e._spBackP = e.pos.clone();
      else {
        if (!e._spBackP) e._spBackP = e.pos.clone();
        e.pos.x = e._spBackP.x; e.pos.z = e._spBackP.z; if (e.vel) { e.vel.x = 0; e.vel.z = 0; }
        if (e.place) e.place();
        Pose.kneel(e.hum, 1); e.hum.j.spine.rotation.x += 0.3; e.hum.j.neck.rotation.x += 0.15;
      }
    }
    return r;
  };
}
