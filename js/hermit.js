'use strict';
/* =====================================================================
   hermit.js: Hermit Purple, an Epic Stand.
     Purple thorny vines that cling to your right arm. No body to punch
     with, so M1 is your own fists: a five-hit chain.
     1 Swings: for 10 seconds, hold M1 to throw a vine at whatever you aim
       at (a lamp post, a wall, a roof edge, or the best thing ahead if
       you aim at the sky) and swing from it; let go to fly. Space reels
       you in for more speed
     2 Hermit's Grasp: the vine shoots out like a rope. If it lands it
       wraps round them and drags them to you, stunned for a second
     3 Vines: grab whoever is close by the neck and hold them up off the
       ground; the thorns dig in and drain them, then they drop, stunned
     4 Spirit Photography: pick another player (4 switches, click takes
       it), karate-chop a camera to pieces, and get a photo of what they
       see right now
   ===================================================================== */
STANDS.hp = {
  name: 'Hermit Purple', rarity: 'epic', pal: ['#9b5bd6', '#4a2370', '#d9b8ff'], feat: 'hp9', kit: 'hp', cry: 'HERMIT PURPLE!', ability: 'Vines',
  desc: 'Thorny vines wrapped round your arm. No body to punch with, so M1 is your own fists: a five-hit chain. 1 Swings: for 10 seconds hold M1 to throw a vine at a lamp post, a wall or a roof and swing from it; let go to fly, Space reels you in. 2 Hermit\'s Grasp ropes someone and drags them to you, stunned. 3 Vines lifts whoever is close by the neck while the thorns drain them. 4 Spirit Photography: pick a player, chop a camera, see what they see.'
};
if (!ARROW_POOL.includes('hp')) ARROW_POOL.push('hp');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.hp = '#9b5bd6';

/* ---------------- the vines on the arm ---------------- */
const HPM = {
  /* the Stand "model": a coil of vines that wraps a forearm (placed on another player's arm) */
  model() {
    const root = new THREE.Group(), fa = 0.27;
    const v = new Vine(root, { r: 0.011, thorns: 26 });
    v.setPath(VineK.helix(V3(0, 0.02, 0), V3(0, -fa - 0.07, 0), 0.052, 5.5, 60), 0);
    const tail = new Vine(root, { r: 0.008, thorns: 6, strands: 1 });
    tail.setPath([V3(0.04, -fa - 0.06, 0.02), V3(0.08, -fa - 0.14, 0.05), V3(0.05, -fa - 0.24, 0.1), V3(0.09, -fa - 0.3, 0.12)], 0);
    root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    return { root, kit: 'hp', kind: 'hpv', vines: [v, tail], idle() { } };
  },
  /* first person: your own arms, the vines coiled up the right forearm and over the back of the hand */
  vm() {
    const A = SF.ownArms(SF.skinHex(), PLAYER_OUTFIT.shirt, { grip: false });
    const elbow = V3(0.25, -0.33, 0.0), wrist = V3(0.12, -0.13, -0.3);
    const v = new Vine(A.R.arm, { r: 0.0085, thorns: 30 });
    v.setPath(VineK.helix(elbow.clone().lerp(wrist, -0.05), wrist.clone().lerp(elbow, -0.22), 0.04, 6, 70), 0);
    const t2 = new Vine(A.R.arm, { r: 0.006, thorns: 6, strands: 1 });
    t2.setPath([wrist.clone().add(V3(0.02, 0.02, -0.02)), wrist.clone().add(V3(0.05, 0.05, -0.09)), wrist.clone().add(V3(0.02, 0.03, -0.15))], 0);
    A.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    A.vines = [v, t2];
    return A;
  }
};

/* ---------------- the kit ---------------- */
const HPK = {
  act: 0, actT: 0, sw: null, gr: null, nk: null, ph: null, ropes: null,
  keys: [['M1', 'Fists (5-hit)'], ['1', 'Swings'], ['2', 'Hermit\'s Grasp'], ['3', 'Vines'], ['4', 'Spirit Photography'], ['R', 'Return']],
  ckeys: [],
  reset() { this.endSwing(true); this.gr = null; this.nk && this.endNeck(true); this.nk = null; this.ph && this.endPhoto(); this.ph = null; this.act = 0; this.actT = 0; Fist5.reset(); this.hideRopes(); },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const S = this.sw;
    return [
      ['M1', S ? (S.att ? 'Let go to fly' : 'Hold to swing') : 'Fists · 5-hit chain', 0, 1],
      ['1', S ? `Swings · ${S.t.toFixed(1)}s` : 'Swings (10s)', S ? 0 : cd.hps, 20],
      ['2', 'Hermit\'s Grasp', cd.hpg, 8],
      ['3', 'Vines (neck)', cd.hpn, 12],
      ['4', this.ph && this.ph.pick ? 'Spirit Photo · 4 next, click take' : 'Spirit Photography', this.ph ? 0 : cd.hpp, 30]];
  },
  busy() { return !!(this.gr || this.nk || (this.ph && this.ph.stage !== 'pick')); },
  rope(i) { const R0 = this.ropes || (this.ropes = []); return R0[i] || (R0[i] = new Vine(R.scene, { r: i === 1 ? 0.012 : 0.016, thorns: i === 1 ? 40 : 32 })); },
  hideRopes() { if (this.ropes) for (const v of this.ropes) v.visible = false; },
  battle(dt) {
    const cd = StandCtl.cd;
    if (this.ph && this.ph.stage === 'pick') { this.pickInput(dt); return; }
    if (Input.pressed('Ability1')) { if (!this.sw && !this.busy() && (cd.hps || 0) <= 0) this.startSwing(); else if (this.sw) this.endSwing(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && !(this.sw && this.sw.att) && (cd.hpg || 0) <= 0) this.startGrasp(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (!this.busy() && !this.sw && (cd.hpn || 0) <= 0) this.startNeck(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && !this.sw && (cd.hpp || 0) <= 0) this.startPhoto(); else Sfx.deny(); }
    if (this.sw) this.swingInput(dt);
  },
  tick(dt) {
    const t = StandCtl.t;
    if (this.sw) this.tickSwing(dt);
    if (this.gr) this.tickGrasp(dt);
    if (this.nk) this.tickNeck(dt);
    if (this.ph) this.tickPhoto(dt);
    // the ropes I can see
    if (this.ropes || this.sw || this.gr || this.nk) {
      const hand = G3.hand(1, 0.42), S = this.sw, used = new Set();
      if (S && (S.att || S.shoot > 0)) { const k = S.att ? 1 : 1 - S.shoot / 0.1; this.rope(0).rope(hand, S.anchor, t, k, { sag: S.att ? 0.02 : 0.08, wob: S.att ? 0 : 0.12 }); used.add(0); }
      if (this.gr) { this.drawGrasp(hand, t); used.add(0); used.add(1); }
      if (this.nk) { this.drawNeck(hand, t); used.add(0); used.add(1); }
      if (this.ropes) this.ropes.forEach((v, i) => { if (!used.has(i)) v.visible = false; });
    }
    StandCtl.act = this.sw && this.sw.att ? 11 : this.gr ? 12 : this.nk ? 13 : this.ph && this.ph.stage === 'chop' ? 14 : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (!StandCtl.summoned && (this.sw || this.gr || this.nk || this.ph)) this.reset();
  },
  casing() { },
  onDamage(d) { return d; },
  place(dt) { const m = StandCtl.model; if (m) { m.root.visible = false; m.root.position.copy(Player.pos); } },
  pose(m, act, t) { },

  /* ================= 1: Swings ================= */
  startSwing() {
    this.sw = { t: 10, att: false, anchor: null, len: 0, v: Player.vel.clone(), last: null, shoot: 0, held: false };
    StandCtl.cd.hps = 20; StandCtl.noise(); Sfx.whoosh();
    UI.toast('Hold M1 to throw a vine, let go to fly. Space reels you in.', 'gold', 2600);
  },
  endSwing(silent) {
    const S = this.sw; if (!S) return; this.sw = null;
    if (!silent) { Player.vel.copy(S.v); Player.vel.y = Math.max(Player.vel.y, S.v.y); }
    if (this.ropes && this.ropes[0]) this.ropes[0].visible = false;
  },
  /* where a vine can latch: what I aim at, or the best tall thing ahead */
  anchorFor() {
    const eye = R.camera.position.clone(), fw = Player.forward(), max = 34;
    const t = G3.wall(eye, fw, max);
    if (t < max) return eye.addScaledVector(fw, t - 0.05);
    const W = World.cur; if (!W || !W.grid) return null;
    const flat = V3(fw.x, 0, fw.z).normalize(), P = Player.pos, aim = P.clone().addScaledVector(flat, 13).add(V3(0, 7 + Math.max(0, fw.y) * 6, 0));
    let best = null, bs = -1e9;
    for (const b of W.grid.near(aim.x, aim.z, 16)) {
      if (b.max.y < P.y + 3.2 || b.car) continue;
      const q = V3(clamp(aim.x, b.min.x, b.max.x), Math.min(b.max.y, P.y + 14), clamp(aim.z, b.min.z, b.max.z));
      const d = q.clone().sub(eye), L = d.length(); if (L < 5 || L > 32) continue;
      const s = d.normalize().dot(fw) * 2 + (q.y - P.y) * 0.08 - Math.abs(L - 16) * 0.04;
      if (s > bs) { bs = s; best = q; }
    }
    return best;
  },
  swingInput(dt) {
    const S = this.sw, down = Input.mouse.l;
    if (down && !S.att && !S.held) {
      const a = this.anchorFor();
      if (a) {
        S.anchor = a; S.shoot = 0.1; S.held = true;
        Sfx.noise({ type: 'bandpass', freq: 1400, sweep: -900, q: 0.8, gain: 0.25, dur: 0.12 });
      } else { S.held = true; Sfx.deny(); }
    }
    if (!down) {
      if (S.att) {
        // let go: thrown on
        const v = S.v, fl = V3(v.x, 0, v.z); if (fl.lengthSq() > 0.1) fl.normalize(); else fl.copy(StandCtl.fwd());
        v.addScaledVector(fl, 4.5); v.y = Math.max(v.y + 3, 4);
        S.att = false; S.anchor = null; Sfx.whoosh();
      }
      S.held = false; S.shoot = 0;
    }
  },
  tickSwing(dt) {
    const S = this.sw; S.t -= dt;
    if (S.shoot > 0) { S.shoot -= dt; if (S.shoot <= 0 && S.held && S.anchor) { S.att = true; const hd = Player.pos.clone().add(V3(0, 1.4, 0)), L0 = hd.distanceTo(S.anchor); S.len = Math.max(3, L0 * 0.8); const to = S.anchor.clone().sub(hd).normalize(); S.v.addScaledVector(to, 8); S.v.y = Math.max(S.v.y, 6.5); S.last = null; Player.onGround = false; FX.particles(S.anchor, 6, FX.geo.chunk, FX.mat('#9b5bd6'), 2, 0.3, 6); Sfx.punch(S.anchor); } }
    if (S.t <= 0) { this.endSwing(); UI.toast('The vines let go.', '', 1400); }
  },
  preMove(dt) {
    const S = this.sw; if (!S) return;
    const P = Player;
    // what really happened last frame (walls and the ground stop you)
    if (S.last && S.ldt > 0) {
      const a = P.pos.clone().sub(S.last).multiplyScalar(1 / S.ldt);
      for (const k of ['x', 'y', 'z']) if (Math.abs(a[k]) < Math.abs(S.v[k]) - 0.5) S.v[k] = a[k];
    }
    S.last = P.pos.clone(); S.ldt = dt;
    if (!S.att) {
      // in the air between vines: carried by what you had; on the ground you walk normally
      if (P.onGround && S.v.y <= 0.1) { S.v.copy(P.vel); return; }
      S.v.y -= 17 * dt;
      const air = V3(P.vel.x, 0, P.vel.z); S.v.x += (air.x - S.v.x) * 0.4 * dt; S.v.z += (air.z - S.v.z) * 0.4 * dt;
      P.vel.copy(S.v); return;
    }
    const v = S.v, hand = P.pos.clone().add(V3(0, 1.4, 0)), d = hand.clone().sub(S.anchor), L = d.length(), n = d.multiplyScalar(1 / Math.max(L, 1e-3));
    v.y -= 17 * dt;
    // steer a little with the keys, and a pump along the swing keeps it lively
    const f = StandCtl.fwd(), r = SK.right(f);
    let ix = 0, iz = 0; if (Input.held('KeyW')) iz += 1; if (Input.held('KeyS')) iz -= 1; if (Input.held('KeyD')) ix += 1; if (Input.held('KeyA')) ix -= 1;
    v.addScaledVector(f, iz * 7 * dt).addScaledVector(r, ix * 6 * dt);
    const tg = v.clone().addScaledVector(n, -v.dot(n)); if (tg.lengthSq() > 0.5) v.addScaledVector(tg.normalize(), 5 * dt);
    if (Input.held('Space')) { S.len = Math.max(2.5, S.len - 9 * dt); v.addScaledVector(n, -14 * dt); }
    else S.len = Math.max(3, S.len - (P.onGround ? 7 : 1.2) * dt);
    // the vine is taut: no moving away from the anchor past its length
    if (L > S.len) { const out = v.dot(n); if (out > 0) v.addScaledVector(n, -out); v.addScaledVector(n, -(L - S.len) * 9 * dt * 4); }
    const sp = v.length(); if (sp > 32) v.multiplyScalar(32 / sp);
    P.vel.copy(v); P.onGround = false;
  },

  /* ================= 2: Hermit's Grasp ================= */
  startGrasp() {
    const R0 = G3.ray(18, 0.7);
    this.gr = { t: 0, x: R0.x, end: R0.point.clone(), from: R0.x ? R0.x.pos.clone() : null, hit: false, done: false };
    StandCtl.cd.hpg = R0.x ? 8 : 3; StandCtl.noise();
    this.act = 12; this.actT = 0.6;
    Sfx.noise({ type: 'bandpass', freq: 1200, sweep: -800, q: 0.7, gain: 0.3, dur: 0.16 });
  },
  tickGrasp(dt) {
    const G = this.gr; G.t += dt; const x = G.x;
    if (!x) { if (G.t > 0.42) this.gr = null; return; }
    if (x.dead) { G3.release(x); this.gr = null; return; }
    if (G.t >= 0.15 && !G.hit) { G.hit = true; G.from = x.pos.clone(); Sfx.punch(x.pos); FX.particles(G3.chest(x), 8, FX.geo.chunk, FX.mat('#9b5bd6'), 2.5, 0.3, 6); }
    if (!G.hit) return;
    const to = G3.front(1.5), k = smooth(clamp((G.t - 0.3) / 0.35, 0, 1));
    const p = G.from.clone().lerp(to, k); p.y = lerp(G.from.y, to.y, k) + Math.sin(k * Math.PI) * 0.6;
    G3.hold(x, p, G3.faceMe(p), 1.2);
    if (G.t > 0.7) {
      G3.release(x, { stun: 1.0 }); G3.hurt(x, 6, { stun: 1.0 }); G3.stun(x, 1.0);
      FX.text(G3.head(x).add(V3(0, 0.35, 0)), 'GOT YOU', '#d9b8ff', 0.3, 0.7);
      this.gr = null;
    }
  },
  drawGrasp(hand, t) {
    const G = this.gr, x = G.x;
    if (!x || !G.hit) {
      const out = G.t < 0.15 ? G.t / 0.15 : x ? 1 : Math.max(0, 1 - (G.t - 0.18) / 0.24);
      this.rope(0).rope(hand, x ? G3.chest(x) : G.end, t, out, { sag: 0.03, wob: 0.15 }); this.rope(1).visible = false; return;
    }
    const c = G3.chest(x), a = c.clone().add(V3(0, -0.42, 0)), b = c.clone().add(V3(0, 0.12, 0));
    const coil = VineK.helix(a, b, 0.3, 3.2, 54, t * 0.5);
    this.rope(1).setPath(coil, t, {});
    this.rope(0).rope(hand, coil[coil.length - 1], t, 1, { sag: 0.02 });
  },

  /* ================= 3: Vines (by the neck) ================= */
  startNeck() {
    const x = G3.cone(2.8, 0.55)[0];
    StandCtl.noise(); this.act = 13; this.actT = 0.4;
    if (!x) { StandCtl.cd.hpn = 3; this.gr = { t: 0, x: null, end: G3.front(2.6).add(V3(0, 1.4, 0)), hit: false }; Sfx.whoosh(); return; }
    StandCtl.cd.hpn = 12;
    this.nk = { t: 0, x, from: x.pos.clone(), dripT: 0 };
    G3.drain(x, 32, 2.0);
    Sfx.punch(x.pos); Sfx.noise({ type: 'bandpass', freq: 500, sweep: 200, q: 1.2, gain: 0.3, dur: 0.25 });
    FX.text(G3.head(x).add(V3(0, 0.4, 0)), 'THORNS', '#d9b8ff', 0.3, 0.8);
  },
  tickNeck(dt) {
    const N = this.nk, x = N.x; N.t += dt;
    if (x.dead) { this.endNeck(); return; }
    const to = G3.front(1.25), k = smooth(clamp(N.t / 0.25, 0, 1));
    const p = N.from.clone().lerp(to, k); p.y = lerp(N.from.y, to.y, k) + 0.6 * k + Math.sin(N.t * 9) * 0.02;
    G3.hold(x, p, G3.faceMe(p), 2.6, 'choke');
    if ((N.dripT -= dt) <= 0) { N.dripT = 0.11; FX.particles(G3.head(x).add(V3(0, -0.24, 0)), 2, FX.geo.drop, FX.mat('#8a0f12'), 0.6, 0.5, 9.8); }
    if (N.t > 2.2) this.endNeck();
  },
  endNeck(silent) {
    const N = this.nk; if (!N) return; this.nk = null;
    if (silent) { G3.release(N.x); return; }
    G3.release(N.x, { stun: 1.3 }); G3.stun(N.x, 1.3);
    if (!N.x.dead) FX.text(G3.head(N.x).add(V3(0, 0.3, 0)), 'STUNNED', '#d9b8ff', 0.28, 0.8);
  },
  drawNeck(hand, t) {
    const x = this.nk.x, hd = G3.head(x), c = hd.clone().add(V3(0, -0.2, 0));
    const coil = VineK.helix(c.clone().add(V3(0, -0.05, 0)), c.clone().add(V3(0, 0.07, 0)), 0.085, 2.6, 40, t * 0.3);
    this.rope(1).setPath(coil, t, { inward: true, center: c });
    this.rope(0).rope(hand, coil[0], t, 1, { sag: 0.04 });
  },

  /* ================= 4: Spirit Photography ================= */
  candidates() {
    const out = [];
    if (typeof Coop !== 'undefined' && Coop.live()) for (const rp of Coop.remotes.values()) if (!rp.dn) out.push({ kind: 'p', rp, name: rp.n });
    if (!out.length) {
      // nobody else is out: the camera shows you a stranger nearby instead
      const near = Enemies.list.filter(e => !e.dead && e.root.visible).sort((a, b) => a.pos.distanceTo(Player.pos) - b.pos.distanceTo(Player.pos)).slice(0, 3);
      for (const e of near) { const ty = e.type || '', lb = ty === 'cop' || e.cop ? 'a cop' : ty === 'clerk' ? 'a shop clerk' : ty === 'gang' || ty === 'thug' ? 'a thug' : 'a stranger'; out.push({ kind: 'e', e, name: lb + ' · ' + Math.round(e.pos.distanceTo(Player.pos)) + ' m away' }); }
    }
    return out;
  },
  startPhoto() {
    const C = this.candidates();
    if (!C.length) { UI.toast('Nobody to photograph.', 'red', 1600); Sfx.deny(); return; }
    this.ph = { stage: C.length > 1 ? 'pick' : 'cam', list: C, i: 0, t: 0, pickT: 0 };
    if (this.ph.stage === 'pick') this.pickUi(); else this.startCam();
  },
  pickUi() {
    const P = this.ph; let el = this._pick;
    if (!el) { el = this._pick = h('div', { class: 'hp-pick' }); document.body.append(el); }
    el.innerHTML = ''; el.hidden = false;
    el.append(h('div', { class: 'ttl' }, 'SPIRIT PHOTOGRAPHY'), h('div', { class: 'sub' }, 'Whose eyes? 4 switches, click takes the photo'));
    P.list.forEach((c, i) => el.append(h('div', { class: 'row' + (i === P.i ? ' on' : '') }, c.name)));
  },
  pickInput(dt) {
    const P = this.ph; P.pickT += dt;
    if (Input.pressed('Ability4')) { P.i = (P.i + 1) % P.list.length; P.pickT = 0; this.pickUi(); Sfx.blip && Sfx.blip(900); }
    if (Input.mouse.lDown || P.pickT > 6) { if (this._pick) this._pick.hidden = true; this.startCam(); }
  },
  startCam() {
    const P = this.ph; P.stage = 'cam'; P.t = 0; P.who = P.list[P.i];
    StandCtl.cd.hpp = 30; StandCtl.noise();
    // an old instant camera floats up in front of you
    const g = new THREE.Group(), std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.1 }, o || {}));
    const body = std('#2b2a2e'), trim = std('#c9c4b8', { metalness: 0.6, roughness: 0.3 }), glass = std('#1a2a3a', { metalness: 0.4, roughness: 0.1, emissive: '#22344a', emissiveIntensity: 0.4 });
    const parts = [
      mesh(roundedBox(0.2, 0.13, 0.11, 0.02), body, g, 0, 0, 0),
      mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.05, 20).rotateX(Math.PI / 2), trim, g, 0, -0.005, 0.07),
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 20).rotateX(Math.PI / 2), glass, g, 0, -0.005, 0.1),
      mesh(new THREE.BoxGeometry(0.06, 0.03, 0.02), std('#f4f1ea', { emissive: '#ffffff', emissiveIntensity: 0.2 }), g, 0.06, 0.04, 0.06),
      mesh(new THREE.BoxGeometry(0.05, 0.03, 0.04), body, g, -0.06, 0.08, 0)
    ];
    const vine = new Vine(g, { r: 0.006, thorns: 10 }); vine.setPath(VineK.helix(V3(-0.11, -0.07, 0), V3(0.11, -0.07, 0), 0.075, 2.2, 30), 0);
    R.scene.add(g); P.cam = { g, parts, vine, mats: [body, trim, glass] };
  },
  tickPhoto(dt) {
    const P = this.ph; if (P.stage === 'pick') return;
    P.t += dt;
    const C = P.cam, f = StandCtl.fwd(), eye = R.camera.position;
    if (P.stage === 'cam' || P.stage === 'chop') {
      const want = eye.clone().addScaledVector(Player.forward(), 0.85).add(V3(0, -0.12, 0));
      C.g.position.lerp(want, 1 - Math.exp(-14 * dt)); C.g.rotation.set(0, Math.atan2(-f.x, -f.z) + Math.PI, Math.sin(P.t * 3) * 0.05);
      C.g.scale.setScalar(Math.min(1, P.t * 4));
      if (P.stage === 'cam' && P.t > 0.4) { P.stage = 'chop'; P.t = 0; Sfx.whoosh(); }
      if (P.stage === 'chop' && P.t > 0.32) { this.breakCam(); P.stage = 'show'; P.t = 0; }
    }
    if (P.stage === 'show' && P.t > 0.05 && !P.shown) { P.shown = true; this.photo(P.who); }
    if (P.stage === 'show' && P.t > 0.6) this.ph = null;
  },
  breakCam() {
    const C = this.ph.cam; if (!C) return;
    const p = C.g.position.clone();
    for (const m of C.parts) {
      const wp = m.getWorldPosition(V3()), piece = m.clone(); piece.position.copy(wp); piece.quaternion.copy(C.g.quaternion); R.scene.add(piece);
      const v = V3(rand(-2, 2), rand(1, 3.5), rand(-2, 2)), sp = V3(rand(-9, 9), rand(-9, 9), rand(-9, 9));
      FX.add(piece, 0.9, (e, dt) => { v.y -= 12 * dt; e.obj.position.addScaledVector(v, dt); e.obj.rotation.x += sp.x * dt; e.obj.rotation.y += sp.y * dt; e.obj.scale.setScalar(Math.max(0.01, 1 - e.t / e.life)); }).keepGeo = true;
    }
    FX.particles(p, 18, FX.geo.shard, FX.shardMat || FX.mat('#cfe8ff'), 3, 0.5, 8);
    FX.particles(p, 10, FX.geo.spark, FX.mat('#ffffff', true), 4, 0.3, 0);
    if (FX.flashLight) { FX.flashLight.position.copy(p); FX.flashLight.color.set('#f2e6ff'); FX.flashLight.intensity = 6; FX._fl = 0.18; }
    Sfx.noise({ type: 'highpass', freq: 2400, gain: 0.35, dur: 0.08 }); Sfx.punch(p);
    R.scene.remove(C.g); C.vine.dispose(); for (const m of C.mats) m.dispose(); C.parts.forEach(m => m.geometry.dispose());
    this.ph.cam = null;
  },
  endPhoto() { const P = this.ph; if (!P) return; if (P.cam) { R.scene.remove(P.cam.g); P.cam.vine.dispose(); } if (this._pick) this._pick.hidden = true; this.ph = null; },
  /* render what they see, right now, and hand it to you as a photo */
  photo(who) {
    let eye, yaw, pitch, hide = [], name = who.name;
    if (who.kind === 'p') {
      const rp = who.rp; if (!Coop.remotes.has(rp.peer)) { UI.toast(`${name} is gone.`, 'red', 1500); return; }
      eye = rp.pos.clone().add(V3(0, 1.62, 0)); yaw = rp.yaw; pitch = clamp(rp.pitch || 0, -1.2, 1.2);
      hide.push(rp.root); if (rp.stand) hide.push(rp.stand.root); if (rp.tag) hide.push(rp.tag);
      const C = Coop.cars && Coop.cars.get(rp.peer); if (C) { eye = C.m.root.position.clone().add(V3(0, C.T.h * 0.75, 0)); yaw = C.yaw + Math.PI; }
    } else {
      const e = who.e; if (e.dead) { UI.toast('They are gone.', 'red', 1500); return; }
      eye = e.headPos().add(V3(0, 0.04, 0)); yaw = e.yaw + Math.PI; pitch = -0.04; hide.push(e.root);
    }
    // me, as they'd see me
    let me = null;
    try { me = makePlayerAvatar(Save.data.ap || DEFAULT_AP, {}); me.root.position.copy(Player.pos); me.root.rotation.y = Player.yaw + Math.PI; me.set({ shR: [-1.6, 0, 0.1], elR: [-0.4] }); R.scene.add(me.root); } catch (e) { me = null; }
    const W = 480, H = 360, rt = new THREE.WebGLRenderTarget(W, H); rt.texture.encoding = THREE.sRGBEncoding;
    const cam = new THREE.PerspectiveCamera(68, W / H, 0.08, 900); cam.position.copy(eye); cam.rotation.set(pitch, yaw, 0, 'YXZ'); cam.updateMatrixWorld();
    const vis = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; });
    const r = R.renderer, prev = r.getRenderTarget();
    r.setRenderTarget(rt); r.clear(); r.render(R.scene, cam); r.setRenderTarget(prev);
    hide.forEach((o, i) => { o.visible = vis[i]; });
    if (me) { R.scene.remove(me.root); me.dispose(); }
    const px = new Uint8Array(W * H * 4); r.readRenderTargetPixels(rt, 0, 0, W, H, px); rt.dispose();
    const c0 = document.createElement('canvas'); c0.width = W; c0.height = H; const g0 = c0.getContext('2d'), img = g0.createImageData(W, H);
    for (let y = 0; y < H; y++) img.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    g0.putImageData(img, 0, 0);
    this.showPhoto(c0, name);
    Sfx.tone({ freq: 660, to: 990, type: 'sine', gain: 0.06, dur: 0.2 });
  },
  showPhoto(src, name) {
    if (this._photo) this._photo.remove();
    const W = 300, H = 225, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.filter = 'sepia(0.45) saturate(1.25) contrast(1.08)'; g.drawImage(src, 0, 0, W, H); g.filter = 'none';
    // a purple haze from the edges, grain, and vines curling in at the corners
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.65); v.addColorStop(0, 'rgba(120,60,180,0)'); v.addColorStop(1, 'rgba(70,20,110,0.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`; g.fillRect(Math.random() * W, Math.random() * H, 1, 1); }
    g.strokeStyle = 'rgba(155,91,214,0.9)'; g.lineWidth = 3; g.lineCap = 'round';
    for (const [x0, y0, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) {
      g.beginPath(); g.moveTo(x0, y0 + sy * 40); g.bezierCurveTo(x0 + sx * 20, y0 + sy * 30, x0 + sx * 10, y0 + sy * 8, x0 + sx * 46, y0 + sy * 6); g.stroke();
      for (let k = 0; k < 5; k++) { const t = k / 5, x = x0 + sx * (6 + 36 * t), y = y0 + sy * (36 - 30 * t); g.beginPath(); g.moveTo(x, y); g.lineTo(x + sx * 4, y - sy * 5); g.stroke(); }
    }
    const el = this._photo = h('div', { class: 'hp-photo' }, c, h('div', { class: 'cap' }, `What ${name} sees`));
    document.body.append(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { el.classList.remove('in'); el.classList.add('out'); }, 7000);
    setTimeout(() => { if (this._photo === el) this._photo = null; el.remove(); }, 7800);
  },

  /* ================= your arms ================= */
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm || !vm.R) return;
    const P = Player, t = S.t, intro = clamp(t * 4, 0, 1);
    const sw = this.sw && (this.sw.att || this.sw.shoot > 0), gr = this.gr, nk = this.nk, ph = this.ph && (this.ph.stage === 'cam' || this.ph.stage === 'chop') ? this.ph : null;
    if (!sw && !gr && !nk && !ph) {
      // nothing special going on: the fists
      Fist5.update(dt, !this.sw && !(this.ph && this.ph.stage === 'pick') && SK.ctl());
      if (intro < 1) for (const a of [vm.R, vm.L]) a.arm.position.y -= (1 - intro) * 0.4;
      return;
    }
    const base = s => Math.sin(t * 2.2 + s) * 0.01 - P.sway.y;
    armSet(vm.L, P.sway.x, base(-1) - 0.03, 0.03);
    if (sw) { const k = this.sw.att ? 1 : 1 - this.sw.shoot / 0.1; armSet(vm.R, P.sway.x - 0.05 * k, base(1) + 0.2 * k, -0.12 * k, 0.95 * k, 0.1 * k, 0.25 * k); }
    else if (gr) { const k = gr.t < 0.15 ? gr.t / 0.15 : 1; armSet(vm.R, P.sway.x - 0.1 * k, base(1) + 0.05 * k, -0.3 * k, -0.15 * k, 0.35 * k, 0.15 * k); }
    else if (nk) { const k = smooth(clamp(nk.t / 0.2, 0, 1)); armSet(vm.R, P.sway.x - 0.08 * k, base(1) + 0.16 * k + Math.sin(t * 18) * 0.004, -0.26 * k, 0.55 * k, 0.25 * k, 0.2 * k); }
    else if (ph) {
      // the karate chop: up high, then down through the camera
      const u = ph.stage === 'cam' ? 0 : clamp(ph.t / 0.32, 0, 1), up = ph.stage === 'cam' ? smooth(clamp(ph.t / 0.4, 0, 1)) : 1 - smooth(clamp((u - 0.55) / 0.2, 0, 1));
      const down = u > 0.55 ? smooth(clamp((u - 0.55) / 0.2, 0, 1)) : 0;
      armSet(vm.R, P.sway.x - 0.08, base(1) + 0.28 * up - 0.12 * down, -0.12 - 0.18 * down, 1.15 * up - 0.7 * down, 0.2, -0.55 * up + 0.2 * down);
    }
  }
};

/* ---------------- plug Hermit Purple in ---------------- */
Object.assign(KITS, { hp: HPK });
{
  const _ms = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'hp9') return HPM.model(); return _ms(standId, skinId); };
  const _vm = buildStandArmsVM;
  buildStandArmsVM = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'hp9') return HPM.vm(); return _vm(standId, skinId); };
  const _clear = SK.clear;
  SK.clear = function () { HPK.reset(); return _clear.call(this); };
  const _tag = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'hp' && StandCtl.summoned) {
      if (HPK.sw) s = `SWINGS · ${HPK.sw.t.toFixed(1)}s`;
      else if (HPK.nk) s = 'THORNS IN';
    }
    if (!s) return _tag.call(this);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  // the vine end I'm holding, for everyone else
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.apply(this, arguments), K = HPK, r2 = p => +p.toFixed(2);
    if (StandCtl.id === 'hp' && StandCtl.summoned) {
      let p = null, m = 0;
      if (K.sw && K.sw.att) { p = K.sw.anchor; m = 1; }
      else if (K.gr) { p = K.gr.x ? G3.chest(K.gr.x) : K.gr.end; m = K.gr.hit ? 3 : 2; }
      else if (K.nk) { p = G3.head(K.nk.x).add(V3(0, -0.2, 0)); m = 4; }
      if (p) X.hpv = [r2(p.x), r2(p.y), r2(p.z), m];
    }
    return X;
  };
  // another player's vines: round their forearm, and out to whatever they're holding
  const rpu = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu.apply(this, arguments);
    const m = this.stand;
    if (m && m.kind === 'hpv') {
      const h = this.hum, el = h && h.j.elR, live = this.st === 0 && this.root.visible;
      m.root.visible = live;
      if (live && el) { el.getWorldPosition(m.root.position); el.getWorldQuaternion(m.root.quaternion); m.root.scale.setScalar(1); }
      const X = this.X || {}, v = Array.isArray(X.hpv) && X.hpv.length === 4 && X.hpv.every(Number.isFinite) ? X.hpv : null;
      if (v && live) {
        const end = V3(v[0], v[1], v[2]), hand = (h.j.handR || el).getWorldPosition(V3()), t = this.t || 0;
        if (!this._hpR) this._hpR = [new Vine(R.scene, { r: 0.016, thorns: 30 }), new Vine(R.scene, { r: 0.012, thorns: 30 })];
        const [a, b] = this._hpR;
        if (hand.distanceTo(end) > 40) { a.visible = b.visible = false; }
        else if (v[3] === 3) { const c = VineK.helix(end.clone().add(V3(0, -0.42, 0)), end.clone().add(V3(0, 0.12, 0)), 0.3, 3.2, 48, t * 0.5); b.setPath(c, t); a.rope(hand, c[c.length - 1], t, 1, { sag: 0.02 }); }
        else if (v[3] === 4) { const c = VineK.helix(end.clone().add(V3(0, -0.05, 0)), end.clone().add(V3(0, 0.07, 0)), 0.085, 2.6, 36, t * 0.3); b.setPath(c, t, { inward: true, center: end }); a.rope(hand, c[0], t, 1, { sag: 0.04 }); }
        else { a.rope(hand, end, t, 1, { sag: 0.03, wob: v[3] === 2 ? 0.1 : 0 }); b.visible = false; }
        // their arm reaches for it
        const up = v[3] === 1 ? -2.7 : v[3] === 4 ? -2.0 : -1.55;
        h.j.shR.rotation.set(up, 0, 0.15); h.j.elR.rotation.set(-0.15, 0, 0);
      } else if (this._hpR) { for (const x of this._hpR) x.visible = false; }
    } else if (this._hpR) { for (const x of this._hpR) x.dispose(); this._hpR = null; }
    return r;
  };
  const rpd = RemotePlayer.prototype.dispose;
  RemotePlayer.prototype.dispose = function () { if (this._hpR) { for (const x of this._hpR) x.dispose(); this._hpR = null; } return rpd.apply(this, arguments); };
  const _des = StandCtl.desummon;
  StandCtl.desummon = function (silent) { if (this.summoned && this.id === 'hp') { HPK.reset(); } return _des.call(this, silent); };
  // the photo and the chooser
  const css = document.createElement('style');
  css.textContent = `
.hp-pick{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:30;min-width:260px;padding:12px 16px;background:rgba(24,10,36,.88);border:2px solid #9b5bd6;border-radius:10px;color:#f1e6ff;font-family:var(--display,sans-serif);text-align:center;pointer-events:none}
.hp-pick .ttl{font-size:18px;color:#d9b8ff;letter-spacing:.06em}.hp-pick .sub{font-size:12px;opacity:.8;margin:2px 0 8px;font-family:sans-serif}
.hp-pick .row{padding:5px 8px;margin:3px 0;border-radius:6px;font-family:sans-serif;font-size:15px;background:rgba(255,255,255,.05)}.hp-pick .row.on{background:#9b5bd6;color:#fff}
.hp-photo{position:fixed;right:28px;top:18%;z-index:30;background:#f4f1ea;padding:12px 12px 36px;box-shadow:0 10px 30px rgba(0,0,0,.5);transform:translateX(140%) rotate(8deg);transition:transform .45s cubic-bezier(.2,1.3,.4,1),opacity .6s;pointer-events:none}
.hp-photo.in{transform:translateX(0) rotate(-3deg)}.hp-photo.out{opacity:0;transform:translateX(0) rotate(-3deg) translateY(30px)}
.hp-photo canvas{display:block;width:300px;height:225px;background:#222}.hp-photo .cap{position:absolute;left:0;right:0;bottom:9px;text-align:center;font:600 14px/1 'Segoe Print','Comic Sans MS',cursive;color:#4a2370}`;
  document.head.append(css);
}
