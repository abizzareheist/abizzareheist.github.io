'use strict';
/* =====================================================================
   mandom.js: Mandom, a Mythical Stand.
     A studded dome worn on the back of the right shoulder, held by a
     strap with buckles, and pink tubes that run over the shoulders and
     plug into the arms with gold rings. A wristwatch on the left arm:
     you turn its crown to use it.
     1 Rewind: everyone near you, you included, runs backwards through
       the last 6 seconds and ends up exactly where and how they were
     2 Ol' Reliable: put the Stand away and draw your gun. For 5 seconds
       every hit does 1.25x, and a miss rewinds you to before the shot
       with the bullet back in the gun
     3 The True Man's World: your eye flashes red, a tumbleweed rolls by
       and a bird crosses the sky. Whoever you were looking at, your aim
       locks onto them and you fan a revolver. Land all six and they
       clutch their head while you dash in and pistol-whip them flat
     4 Well, This Was Truly Unfortunate: you hold up the watch. If a
       shot from range hits you then, time slips back, they fire the same
       shot again and you sidestep it. For 6 seconds after that, nothing
       fired from range lands on you
   ===================================================================== */
STANDS.mandom = {
  name: 'Mandom', rarity: 'mythical', pal: ['#c0507e', '#7a2a4c', '#d9b25a'], feat: 'mandom9', kit: 'mandom', cry: 'MANDOM!', ability: 'Six seconds', front: [],
  desc: 'Click to punch with your own fists. 1 Rewind: everyone near you, you included, runs back through the last 6 seconds to exactly where and how they were. 2 Ol\' Reliable: draw your gun; for 5 seconds hits do 1.25x and a miss rewinds to before the shot with the bullet back. 3 The True Man\'s World: whoever you were looking at, your aim locks on and you fan a revolver; land all six and you dash in and pistol-whip them. 4 Truly Unfortunate: hold up the watch; a shot from range that hits you is undone and fired again, and you dodge everything from range for 6 seconds.'
};
if (!ARROW_POOL.includes('mandom')) ARROW_POOL.push('mandom');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.mandom = '#c0507e';

const MD_REW = 6, MD_RANGE = 22, MD_STEP = 0.05;

/* ---------------- the model ---------------- */
function mdTube(pts, r, mat, parent) {
  const c = new THREE.CatmullRomCurve3(pts);
  return mesh(new THREE.TubeGeometry(c, Math.max(8, pts.length * 6), r, 8, false), mat, parent);
}
const MDM = {
  mats() {
    if (this._m) return this._m;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.42, metalness: 0.05 }, o || {}));
    return (this._m = {
      dome: std('#b4466f', { roughness: 0.35, emissive: '#3a0a1c', emissiveIntensity: 0.25 }), domeD: std('#7a2a4c', { roughness: 0.5 }),
      tube: std('#d0659a', { roughness: 0.3, emissive: '#4a0f28', emissiveIntensity: 0.2 }), gold: std('#d9b25a', { metalness: 0.8, roughness: 0.28 }),
      strap: std('#8c4a5e', { roughness: 0.7 }), buckle: std('#c9a24a', { metalness: 0.75, roughness: 0.3 })
    });
  },
  /* the dome: a cap with a net of ridges and studs where they cross */
  dome(M, R) {
    const g = new THREE.Group();
    const cap = mesh(new THREE.SphereGeometry(R, 28, 18, 0, TAU, 0, Math.PI * 0.62), M.dome, g); cap.scale.set(1, 0.92, 0.82);
    mesh(new THREE.TorusGeometry(R * 0.86, R * 0.07, 6, 28).rotateX(Math.PI / 2), M.domeD, g, 0, R * 0.32, 0).scale.set(1, 1, 0.82);
    for (const lat of [0.28, 0.62, 0.95]) {
      const y = Math.cos(lat) * R * 0.92, rr = Math.sin(lat) * R;
      const ring = mesh(new THREE.TorusGeometry(rr, R * 0.022, 5, 30).rotateX(Math.PI / 2), M.domeD, g, 0, y, 0); ring.scale.set(1, 1, 0.82);
      const n = lat < 0.3 ? 5 : lat < 0.7 ? 10 : 14;
      for (let i = 0; i < n; i++) { const a = i / n * TAU + lat; mesh(new THREE.SphereGeometry(R * 0.075, 8, 6), M.gold, g, Math.cos(a) * rr, y + R * 0.02, Math.sin(a) * rr * 0.82); }
    }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU, pts = [];
      for (let k = 0; k <= 10; k++) { const lat = k / 10 * 1.05; pts.push(V3(Math.cos(a) * Math.sin(lat) * R * 1.01, Math.cos(lat) * R * 0.93, Math.sin(a) * Math.sin(lat) * R * 0.83)); }
      mdTube(pts, R * 0.02, M.domeD, g);
    }
    mesh(new THREE.SphereGeometry(R * 0.1, 8, 6), M.gold, g, 0, R * 0.93, 0);
    return g;
  },
  /* worn: everything relative to the chest joint (+z forward, +x the wearer's left) */
  model() {
    const M = this.mats(), root = new THREE.Group();
    const d = grp(root, -0.15, 0.13, -0.16); d.rotation.set(-0.55, 0.5, 0.35);
    d.add(this.dome(M, 0.15));
    // the strap over the right shoulder and round under the left arm, with buckles
    const strap = [V3(-0.08, 0.1, -0.2), V3(-0.13, 0.2, -0.06), V3(-0.14, 0.18, 0.08), V3(-0.08, 0.05, 0.15), V3(0.05, -0.05, 0.15), V3(0.16, -0.08, 0.05), V3(0.15, -0.06, -0.1), V3(0.0, 0.02, -0.18), V3(-0.08, 0.1, -0.2)];
    mdTube(strap, 0.018, M.strap, root);
    for (const p of [strap[2], strap[4], strap[6]]) { const b = mesh(new THREE.BoxGeometry(0.05, 0.04, 0.012), M.buckle, root, p.x, p.y, p.z + 0.008); b.lookAt(p.clone().multiplyScalar(2)); }
    // the tubes: out of the dome, over the shoulders and down the body, each ending in a gold ring
    const T = [
      [V3(-0.17, 0.05, -0.22), V3(-0.24, 0.0, -0.12), V3(-0.22, -0.12, 0.02), V3(-0.12, -0.2, 0.13)],
      [V3(-0.12, 0.06, -0.24), V3(-0.02, -0.1, -0.22), V3(0.1, -0.24, -0.16), V3(0.16, -0.36, -0.02)],
      [V3(-0.2, 0.1, -0.16), V3(-0.24, 0.2, -0.02), V3(-0.16, 0.16, 0.1), V3(-0.05, 0.04, 0.15)],
      [V3(-0.08, 0.14, -0.18), V3(0.04, 0.2, -0.12), V3(0.14, 0.16, 0.02), V3(0.1, 0.02, 0.15)],
      [V3(-0.19, -0.02, -0.2), V3(-0.2, -0.2, -0.16), V3(-0.12, -0.38, -0.06), V3(-0.04, -0.46, 0.1)]
    ];
    for (const pts of T) {
      mdTube(pts, 0.013, M.tube, root);
      const e = pts[pts.length - 1], ring = mesh(new THREE.TorusGeometry(0.018, 0.006, 6, 14), M.gold, root, e.x, e.y, e.z); ring.lookAt(e.clone().multiplyScalar(2));
    }
    // a short loose tube swinging off the dome
    mdTube([V3(-0.2, 0.18, -0.24), V3(-0.3, 0.14, -0.3), V3(-0.33, 0.0, -0.32), V3(-0.3, -0.1, -0.28)], 0.011, M.tube, root);
    // the arms: a tube coiled round each upper arm, plugged in with rings (placed on the shoulder joints)
    const arm = s => {
      const g = new THREE.Group(), pts = [];
      for (let k = 0; k <= 20; k++) { const a = k / 20 * TAU * 1.4, y = -0.04 - k / 20 * 0.2; pts.push(V3(Math.cos(a) * 0.055, y, Math.sin(a) * 0.055)); }
      mdTube(pts, 0.011, M.tube, g);
      for (const k of [0, 20]) { const p = pts[k], r = mesh(new THREE.TorusGeometry(0.016, 0.005, 6, 12), M.gold, g, p.x, p.y, p.z); r.lookAt(p.clone().multiplyScalar(2)); }
      return g;
    };
    const armL = arm(1), armR = arm(-1);
    root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
    armL.traverse(o => { if (o.isMesh) o.castShadow = true; }); armR.traverse(o => { if (o.isMesh) o.castShadow = true; });
    // preview: bigger and raised so the device fills the Stand preview box
    const m = { root, kit: 'mandom', kind: 'mdm', armL, armR, dome: d, preview: { s: 3, y: 1.3 } };
    m.dispose = () => { for (const a of [armL, armR]) if (a.parent) a.parent.remove(a); };
    m.idle = t => { d.scale.setScalar(1 + Math.sin(t * 3) * 0.015); };
    // put it on a body: the dome and tubes on the chest joint, the coils on the shoulders
    m.wear = hum => {
      const J = hum && hum.j; if (!J || !J.chest) return false;
      if (root.parent !== J.chest) { J.chest.add(root); root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.setScalar(1); }
      if (J.shL && armL.parent !== J.shL) J.shL.add(armL);
      if (J.shR && armR.parent !== J.shR) J.shR.add(armR);
      return true;
    };
    return m;
  },
  /* first person: your own arms, a watch on the left wrist, a tube and ring on each forearm */
  vm() {
    const A = SF.ownArms(SF.skinHex(), PLAYER_OUTFIT.shirt, { grip: false }), M = this.mats();
    const wL = V3(-0.12, -0.13, -0.3), eL = V3(-0.25, -0.33, 0.0);
    const wp = eL.clone().lerp(wL, 0.82), dir = wL.clone().sub(eL).normalize();
    const watch = grp(A.L.arm, wp.x, wp.y, wp.z); watch.quaternion.setFromUnitVectors(V3(0, 1, 0), dir);
    mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.02, 20, 1, true), MAT.std('#2a1a14', 0.6), watch);
    const face = grp(watch, -0.034, 0, 0); face.rotation.z = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 22), M.gold, face);
    const ft = Tex.make(64, 64, (g) => {
      g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.fill();
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 3;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(32 + Math.cos(a) * 22, 32 + Math.sin(a) * 22); g.lineTo(32 + Math.cos(a) * 27, 32 + Math.sin(a) * 27); g.stroke(); }
    }, { repeat: false });
    const dial = mesh(new THREE.CircleGeometry(0.019, 22), new THREE.MeshBasicMaterial({ map: ft }), face, 0, -0.0045, 0); dial.rotation.x = Math.PI / 2;
    const hands = grp(face, 0, -0.0055, 0);
    A.hm = mesh(new THREE.BoxGeometry(0.0022, 0.0012, 0.016), MAT.std('#1a1a1a', 0.5), hands, 0, 0, 0.007); A.hm.geometry.translate(0, 0, 0);
    A.hh = grp(hands); mesh(new THREE.BoxGeometry(0.0028, 0.0012, 0.011), MAT.std('#1a1a1a', 0.5), A.hh, 0, 0, 0.005);
    A.handsG = hands;
    A.crown = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.008, 8), M.gold, watch, -0.034, 0, -0.026); A.crown.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.03, 0.02, 0.04), MAT.std('#3a2418', 0.7), watch, -0.01, s * 0.028, 0);
    // tubes on both forearms
    for (const [a, s] of [[A.L, -1], [A.R, 1]]) {
      const e = V3(s * 0.25, -0.33, 0), w = V3(s * 0.12, -0.13, -0.3), pts = [];
      for (let k = 0; k <= 16; k++) { const t = 0.1 + k / 16 * 0.5, c = e.clone().lerp(w, t), ang = k / 16 * TAU * 1.1; pts.push(c.add(V3(Math.cos(ang) * 0.045, Math.sin(ang) * 0.045, 0))); }
      mdTube(pts, 0.007, M.tube, a.arm);
      const p = pts[16], r = mesh(new THREE.TorusGeometry(0.011, 0.0035, 6, 12), M.gold, a.arm, p.x, p.y, p.z); r.lookAt(w.clone().add(V3(0, 0, -1)));
    }
    A.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    return A;
  }
};

/* ---------------- the last six seconds ---------------- */
const MDH = {
  t: 0, acc: 0, me: [], npc: new Map(),
  rec(dt) {
    this.t += dt; this.acc += dt;
    if (this.acc < MD_STEP) return; this.acc = 0;
    if (MDR.on) return;
    const t = this.t, cut = t - MD_REW - 0.6, P = Player;
    if (P.enabled && !P.downed) { this.me.push({ t, p: P.pos.clone(), yaw: P.yaw, pitch: P.pitch, hp: P.hp, ar: P.armor || 0 }); while (this.me.length && this.me[0].t < cut) this.me.shift(); }
    const seen = new Set();
    for (const e of Enemies.list) {
      if (e.remote || e._erased) continue;
      if (e.pos.distanceToSquared(P.pos) > 60 * 60) continue;
      let a = this.npc.get(e); if (!a) { a = []; this.npc.set(e, a); }
      a.push({ t, p: e.pos.clone(), yaw: e.yaw, hp: e.hp, dead: !!e.dead }); while (a.length && a[0].t < cut) a.shift();
      seen.add(e);
    }
    for (const e of this.npc.keys()) if (!seen.has(e)) this.npc.delete(e);
  },
  /* where they were at time t (between samples) */
  at(a, t) {
    if (!a.length) return null;
    if (t <= a[0].t) return a[0];
    for (let i = a.length - 1; i > 0; i--) {
      const b = a[i - 1], c = a[i];
      if (b.t <= t && t <= c.t) { const k = (t - b.t) / Math.max(1e-4, c.t - b.t); return { p: b.p.clone().lerp(c.p, k), yaw: b.yaw + Math.atan2(Math.sin(c.yaw - b.yaw), Math.cos(c.yaw - b.yaw)) * k, pitch: b.pitch != null ? lerp(b.pitch, c.pitch, k) : 0, hp: k < 0.5 ? b.hp : c.hp, ar: b.ar, dead: k < 0.5 ? b.dead : c.dead }; }
    }
    return a[a.length - 1];
  },
  clear() { this.me = []; this.npc.clear(); }
};

/* ---------------- running time backwards ---------------- */
const MDR = {
  on: null,
  /* secs of history, played back over dur seconds; around (p, r); mine = I started it */
  start(secs, dur, p, r, mine) {
    if (this.on) return false;
    const now = MDH.t, P = Player, from = now - secs;
    const meIn = !!p && P.pos.distanceTo(p) <= r + 0.5;
    const npcs = [];
    for (const [e, a] of MDH.npc) {
      if (!a.length || e._erased) continue;
      const old = MDH.at(a, from);
      if (old && (e.pos.distanceTo(p) <= r || old.p.distanceTo(p) <= r)) npcs.push({ e, a, wasDead: !!e.dead });
    }
    this.on = { t: 0, secs, dur, now, from, me: meIn && MDH.me.length > 2, npcs, mine };
    this.fx(true, dur, secs);
    if (mine && typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'mdr', p: [+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)], r, s: secs, d: dur });
    return true;
  },
  /* after the frame: everyone is put where they were at the playback time */
  tick(dt) {
    const O = this.on; if (!O) return;
    O.t += dt;
    const k = clamp(O.t / O.dur, 0, 1), e2 = k * k * (3 - 2 * k), tt = O.now - O.secs * e2;
    if (O.me) {
      const s = MDH.at(MDH.me, tt);
      if (s) { Player.pos.copy(s.p); Player.vel.set(0, 0, 0); Player.yaw = s.yaw; Player.pitch = s.pitch; }
    }
    for (const n of O.npcs) {
      const e = n.e; if (e._erased) continue;
      const s = MDH.at(n.a, tt); if (!s) continue;
      if (e.dead && !s.dead) this.revive(e, s.hp);
      e.pos.copy(s.p); if (e.vel) e.vel.set(0, 0, 0); e.yaw = s.yaw; e.stun = Math.max(e.stun || 0, 0.15);
      if (!e.dead && e.place) e.place();
    }
    this.fxTick(k);
    if (k >= 1) this.finish();
  },
  finish() {
    const O = this.on; this.on = null; if (!O) return;
    if (O.me) {
      const s = MDH.at(MDH.me, O.from);
      if (s && !Player.downed) { Player.hp = clamp(s.hp, 1, Player.maxHp); if (Player.maxArmor) Player.armor = clamp(s.ar, 0, Player.maxArmor); }
    }
    for (const n of O.npcs) {
      const e = n.e, s = MDH.at(n.a, O.from); if (!s || e._erased) continue;
      if (s.dead) continue;
      if (e.dead) this.revive(e, s.hp);
      e.hp = clamp(s.hp, 1, e.maxHp || s.hp); if (e.bar && e.bar.set) e.bar.set(e.hp / (e.maxHp || 100));
    }
    // the history from the part we went back over is gone
    const cut = O.from; MDH.me = MDH.me.filter(x => x.t <= cut); for (const a of MDH.npc.values()) { while (a.length && a[a.length - 1].t > cut) a.pop(); }
    MDH.t = cut + 0.001;
    this.fx(false);
  },
  revive(e, hp) {
    if (!e.dead) return;
    e.dead = false; e.hp = Math.max(1, hp || e.maxHp || 100); e.deadT = 0; e.state = 1; e.rag = null; e.stun = 0.6;
    if (e.bar && e.bar.g) e.bar.g.visible = true;
    e.root.quaternion.identity(); e.root.visible = true;
    if (e.hum) e.hum.resetPose();
    if (e.place) e.place();
  },
  /* ---- the look: colours slide, a clock face spins backwards, ticks fall ---- */
  ui() {
    if (this._ui) return this._ui;
    const ticks = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, x1 = 50 + Math.cos(a) * 40, y1 = 50 + Math.sin(a) * 40, x2 = 50 + Math.cos(a) * 46, y2 = 50 + Math.sin(a) * 46; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join('');
    const el = h('div', { id: 'mdRew' });
    el.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" class="rim"/>${ticks}<g class="hm"><line x1="50" y1="50" x2="50" y2="14"/></g><g class="hh"><line x1="50" y1="50" x2="50" y2="26"/></g><circle cx="50" cy="50" r="3"/></svg><div class="lb"></div>`;
    document.body.append(el);
    return (this._ui = el);
  },
  fx(on, dur, secs) {
    const el = this.ui();
    if (on) {
      el.classList.add('on'); $('.lb', el).textContent = secs >= 2 ? `${secs.toFixed(0)} SECONDS` : 'BACK';
      const st = $('#stage'); if (st) st.classList.add('mdTint');
      Sfx.tone({ freq: 900, to: 120, type: 'sawtooth', gain: 0.06, dur: Math.min(1.2, dur) });
      Sfx.noise({ type: 'bandpass', freq: 3000, sweep: 300, q: 2, gain: 0.12, dur: Math.min(1.2, dur) });
      this.tk = 0;
    } else {
      el.classList.remove('on'); const st = $('#stage'); if (st) st.classList.remove('mdTint');
      Sfx.tone({ freq: 2400, type: 'square', gain: 0.03, dur: 0.03 }); Sfx.tone({ freq: 1800, type: 'square', gain: 0.03, dur: 0.03, delay: 0.09 });
    }
  },
  fxTick(k) {
    const el = this._ui; if (!el) return;
    const a = -k * 720, b = -k * 60;
    $('.hm', el).setAttribute('transform', `rotate(${a} 50 50)`); $('.hh', el).setAttribute('transform', `rotate(${b} 50 50)`);
    const n = Math.floor(k * 18); if (n !== this.tk) { this.tk = n; Sfx.tone({ freq: n % 2 ? 2200 : 1700, type: 'square', gain: 0.025, dur: 0.02 }); }
  }
};

/* ---------------- my moves ---------------- */
const MDK = {
  act: 0, actT: 0, mv: null, or: null, tw: null, tu: null, dodgeT: 0, dodgeA: 0, swap: null,
  keys: [['M1', 'Fists (5-hit)'], ['1', 'Rewind'], ['2', "Ol' Reliable"], ['3', "The True Man's World"], ['4', 'Truly Unfortunate'], ['R', 'Return']],
  ckeys: [],
  reset() { if (this.tw) this.endTMW(true); this.or = null; this.tu = null; this.mv = null; this.act = 0; this.actT = 0; this.dodgeT = 0; Fist5.reset(); },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    return [
      ['M1', 'Fists · 5-hit chain', 0, 1],
      ['1', 'Rewind', cd.mdr, 22],
      ['2', "Ol' Reliable", cd.mdo, 20],
      ['3', "The True Man's World", cd.mdt, 40],
      ['4', this.tu ? 'Truly Unfortunate · watching' : this.dodgeT > 0 ? `Truly Unfortunate · ${this.dodgeT.toFixed(1)}s` : 'Truly Unfortunate', cd.mdu, 28]];
  },
  busy() { return !!this.mv || !!this.tw || MDR.on; },
  battle(dt) {
    const cd = StandCtl.cd, deny = () => Sfx.deny();
    if (Input.pressed('Ability1')) { if (!this.busy() && (cd.mdr || 0) <= 0) this.rewind(); else deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.mdo || 0) <= 0) this.olReliable(); else deny(); }
    if (Input.pressed('Ability3')) { if (!this.busy() && (cd.mdt || 0) <= 0) this.trueMan(); else deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && !this.tu && (cd.mdu || 0) <= 0) this.unfortunate(); else deny(); }
  },
  /* the watch: the right hand turns the crown */
  twist(dur = 0.55) { this.mv = { k: 'twist', t: 0, dur }; Sfx.tone({ freq: 1500, type: 'square', gain: 0.03, dur: 0.02 }); Sfx.tone({ freq: 1250, type: 'square', gain: 0.03, dur: 0.02, delay: 0.07 }); Sfx.tone({ freq: 1500, type: 'square', gain: 0.03, dur: 0.02, delay: 0.14 }); },
  rewind() {
    StandCtl.cd.mdr = 22; StandCtl.noise && StandCtl.noise();
    this.twist(0.5);
    setTimeout(() => {
      if (!MDR.start(MD_REW, 1.6, Player.pos.clone(), MD_RANGE, true)) return;
      FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(StandCtl.fwd(), 1.5), 'MANDOM', '#ff8fbf', 0.4, 1.2);
    }, 380);
  },
  olReliable() {
    const P = Player;
    if (!P.gun) { UI.toast('Ol\' Reliable needs a gun. Buy one from Charming Man.', '', 2400); Sfx.deny(); return; }
    StandCtl.cd.mdo = 20;
    this.or = { t: 5 };
    StandCtl.desummon(true); P.selectSlot(1);
    if (P.slot !== 1) { this.or = null; StandCtl.cd.mdo = 2; return; }
    FX.text(P.pos.clone().add(V3(0, 2.0, 0)).addScaledVector(StandCtl.fwd(), 1.5), "OL' RELIABLE", '#ffd36b', 0.36, 1.2);
    Sfx.noise({ type: 'bandpass', freq: 1500, q: 2, gain: 0.3, dur: 0.15 });
  },
  /* ---- The True Man's World ---- */
  trueMan() {
    StandCtl.cd.mdt = 40;
    this.tw = { ph: 'intro', t: 0, seen: null, seenT: 0, target: null, hits: 0, shots: 0 };
    MDT.begin();
  },
  /* who's nearest the middle of my view (head or chest, whichever is closer to the crosshair) */
  aimTarget(maxAng) {
    const eye = R.camera.position, fw = R.camera.getWorldDirection(V3());
    let best = null, ba = maxAng;
    for (const x of G3.all()) {
      if (x.dead) continue;
      for (const c of [G3.head(x), G3.chest(x)]) {
        const v = c.clone().sub(eye), d = v.length(); if (d > 45 || d < 0.6) continue;
        const a = Math.acos(clamp(v.normalize().dot(fw), -1, 1)); if (a > ba) continue;
        if (typeof losClear === 'function' && !losClear(eye, c)) continue;
        ba = a; best = x;
      }
    }
    return best;
  },
  drawRevolver() {
    const P = Player, ap = resolveAp(Save.data.ap);
    this.swap = { gun: P.gun, vm: P.vm, slot: P.slot };
    if (P.vm) P.vm.root.visible = false;
    P.gun = { def: WEAPONS.revolver, mag: 6, reserve: 0, cd: 0.2 };
    P.vm = buildViewmodel('revolver', ap.skin, PLAYER_OUTFIT.shirt); R.vmCam.add(P.vm.root);
    P.slot = 0; P.selectSlot(1, true); P.vm.root.visible = true;
    Sfx.noise({ type: 'bandpass', freq: 1200, q: 2, gain: 0.3, dur: 0.15 }); Sfx.tone({ freq: 900, type: 'square', gain: 0.04, dur: 0.03, delay: 0.1 });
  },
  putAwayRevolver() {
    const P = Player, S = this.swap; if (!S) return; this.swap = null;
    if (P.vm) { R.vmCam.remove(P.vm.root); }
    P.gun = S.gun; P.vm = S.vm; P.holster(true);
    if (P.vm) P.vm.root.visible = false;
    HUD.hotbar();
  },
  endTMW(quiet) {
    const W = this.tw; this.tw = null;
    MDT.end();
    if (W && W.target && !W.target.isPlayer && W.target.hum && W.held) { W.target.stun = 0; }
    this.putAwayRevolver();
    if (!quiet && W && W.ph !== 'done') UI.toast('The True Man\'s World ended.', '', 1400);
  },
  tickTMW(dt) {
    const W = this.tw, P = Player; if (!W) return;
    W.t += dt;
    if (W.ph === 'intro') {
      const x = this.aimTarget(0.26); if (x) { W.look = W.look || new Map(); const n = (W.look.get(x) || 0) + dt; W.look.set(x, n); if (!W.target || n >= (W.look.get(W.target) || 0)) W.target = x; }
      if (W.t >= 1.7) {
        if (!W.target || W.target.dead) { MDT.end(); this.tw = null; StandCtl.cd.mdt = 8; UI.toast('Nobody was in your sights.', '', 1800); Sfx.deny(); return; }
        W.ph = 'fire'; W.t = 0;
        if (StandCtl.summoned) StandCtl.desummon(true);
        this.drawRevolver();
        MDT.lockOn(W.target);
      }
      return;
    }
    if (W.ph === 'fire') {
      const x = W.target;
      if (!x || x.dead) { this.endTMW(false); return; }
      // the aim holds on their head
      const c = G3.head(x), eye = R.camera.position, v = c.clone().sub(eye);
      P.yaw = Math.atan2(-v.x, -v.z); P.pitch = Math.atan2(v.y, Math.hypot(v.x, v.z)); P.kick = 0;
      if (P.gun) P.gun.cd = Math.min(P.gun.cd, 0.17);
      if (W.hits >= 6) { this.finisher(); return; }
      if (W.t >= 4 || (P.gun && P.gun.mag <= 0 && W.shots >= 6)) { this.endTMW(false); return; }
      return;
    }
    if (W.ph === 'whip') {
      const x = W.target;
      if (!x) { this.endTMW(true); return; }
      const c = x.pos.clone(), to = V3(P.pos.x - c.x, 0, P.pos.z - c.z); const d = to.length(); to.normalize();
      // dash in
      if (W.t < 0.3 && d > 1.1) { const want = c.clone().addScaledVector(to, 1.0); P.pos.x = damp(P.pos.x, want.x, 14, dt); P.pos.z = damp(P.pos.z, want.z, 14, dt); P.vel.set(0, 0, 0); }
      const v = G3.head(x).sub(R.camera.position); P.yaw = Math.atan2(-v.x, -v.z); P.pitch = Math.atan2(v.y, Math.hypot(v.x, v.z));
      if (!x.isPlayer && !x.dead) { x.stun = Math.max(x.stun || 0, 0.3); MDT.clutch(x, W.t); }
      if (W.t >= 0.34 && !W.struck) {
        W.struck = true;
        const dir = V3(c.x - P.pos.x, 0, c.z - P.pos.z).normalize();
        G3.hurt(x, 28, { dir, force: 6 });
        Sfx.punch(c); Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.5, dur: 0.12 }); OpenWorld && OpenWorld.shake && OpenWorld.shake(0.3);
        FX.particles(G3.head(x), 10, FX.geo.spark, FX.mat('#fff2c0', true), 4, 0.3, 4);
        if (x.isPlayer) { PT.send(x, { mdb: 6 }); Coop.hit(x.rp, 1, 'stand', { st: 0.6, kb: [dir.x * 8, 5, dir.z * 8] }); }
        else G3.release(x, { kb: V3(dir.x * 8, 4.5, dir.z * 8) });
        FX.text(G3.head(x).add(V3(0, 0.5, 0)), 'CLONK', '#ffe08a', 0.36, 0.9);
      }
      if (W.t >= 0.7) { W.ph = 'done'; this.endTMW(true); }
    }
  },
  finisher() {
    const W = this.tw, x = W.target;
    W.ph = 'whip'; W.t = 0; W.held = true;
    MDT.end();
    if (x.isPlayer) PT.send(x, { pc: 9, d: 1.2, st: 1.2 });
    else x.stun = Math.max(x.stun || 0, 1.2);
    FX.text(G3.head(x).add(V3(0, 0.6, 0)), 'SIX FOR SIX', '#ffd36b', 0.38, 1.1);
    Sfx.whoosh && Sfx.whoosh();
  },
  /* a shot I fired during Ol' Reliable or The True Man's World */
  shot(hit) {
    const P = Player;
    if (this.tw && this.tw.ph === 'fire') { this.tw.shots++; if (hit) { this.tw.hits++; MDT.mark(this.tw.hits); } return; }
    if (this.or && !hit && P.gun) {
      P.gun.mag = Math.min(P.gun.def.mag, P.gun.mag + 1);
      MDR.start(0.7, 0.35, P.pos.clone(), MD_RANGE * 0.6, true);
      FX.text(P.pos.clone().add(V3(0, 1.9, 0)).addScaledVector(StandCtl.fwd(), 1.3), 'MISSED. AGAIN.', '#ff8fbf', 0.26, 0.8);
    }
  },
  /* ---- Well, This Was Truly Unfortunate ---- */
  unfortunate() {
    StandCtl.cd.mdu = 28;
    this.tu = { t: 3.5 };
    Sfx.tone({ freq: 1500, type: 'square', gain: 0.03, dur: 0.02 });
    FX.text(Player.pos.clone().add(V3(0, 2.0, 0)).addScaledVector(StandCtl.fwd(), 1.5), 'GO ON. SHOOT.', '#ff8fbf', 0.3, 1.2);
  },
  /* something from range was about to hit me: true = it doesn't */
  longHit(from, rp) {
    if (this.tu) {
      this.tu = null; this.dodgeT = 6;
      const P = Player, p0 = P.pos.clone();
      MDR.start(1.0, 0.45, P.pos.clone(), MD_RANGE * 0.5, true);
      // they fire the same shot again; it goes past
      setTimeout(() => {
        const a = (rp ? Coop.chest(rp) : (from || p0).clone().add(V3(0, 1.4, 0)));
        const side = V3(-(a.z - P.pos.z), 0, a.x - P.pos.x).normalize().multiplyScalar(0.7);
        const past = P.pos.clone().add(V3(0, 1.4, 0)).add(side).addScaledVector(P.pos.clone().sub(a).setY(0).normalize(), 6);
        FX.tracer(a, past); Sfx.shot && Sfx.shot('pistol'); this.dodge(side);
        FX.text(P.pos.clone().add(V3(0, 2.0, 0)).addScaledVector(StandCtl.fwd(), 1.4), 'TRULY UNFORTUNATE', '#ff8fbf', 0.3, 1.3);
      }, 520);
      return true;
    }
    if (this.dodgeT > 0) { this.dodge(); return true; }
    return false;
  },
  dodge(side) { this.dodgeA = 1; this.dodgeS = side ? Math.sign(side.x * Math.cos(Player.yaw) - side.z * Math.sin(Player.yaw)) || 1 : (Math.random() < 0.5 ? -1 : 1); Sfx.whoosh && Sfx.whoosh(); },
  isLong(from) { return !!from && Player.pos.distanceTo(from) > 4.5; },
  onDamage(d, from) { if ((this.tu || this.dodgeT > 0) && this.isLong(from) && this.longHit(from, null)) return 0; return d; },
  tick(dt) {
    const M = this.mv;
    if (M) { M.t += dt; if (M.t >= M.dur) this.mv = null; }
    StandCtl.act = M ? 1 : this.tu ? 2 : 0;
  },
  /* runs whether or not the Stand is out */
  always(dt) {
    if (this.or) { this.or.t -= dt; if (this.or.t <= 0 || Player.slot !== 1) { this.or = null; } }
    if (this.tu) { this.tu.t -= dt; if (this.tu.t <= 0 || !StandCtl.summoned) this.tu = null; }
    if (this.dodgeT > 0) this.dodgeT -= dt;
    if (this.tw) this.tickTMW(dt);
    if (this.dodgeA > 0) this.dodgeA = Math.max(0, this.dodgeA - dt * 2.2);
    if (!StandCtl.summoned && this.mv) this.mv = null;
  },
  casing() { },
  place(dt) { const m = StandCtl.model; if (m) { m.root.visible = false; m.root.position.copy(Player.pos); } },
  pose(m, act, t) { if (m && m.dome) { const s = 1 + Math.sin(t * 3) * 0.015; m.dome.scale.setScalar(s); } },
  /* the arms: the left one brings the watch up, the right one turns the crown */
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm) return;
    const P = Player, t = S.t, intro = clamp(t * 4, 0, 1), sw = P.sway;
    const twist = this.mv ? Math.sin(Math.min(1, this.mv.t / this.mv.dur) * Math.PI) : 0, hold = this.tu ? 1 : 0, look = Math.max(twist, hold);
    // Mandom has no body to fight with: M1 is your own fists (the same 5-hit chain as Hermit Purple)
    if (!this.mv && !this.tu && vm.R && vm.L) {
      Fist5.update(dt, SK.ctl() && !this.busy());
      if (intro < 1) for (const a of [vm.R, vm.L]) a.arm.position.y -= (1 - intro) * 0.4;
      if (vm.handsG) { const tm = MDH.t; vm.hm.parent.rotation.y = -tm * 0.6; if (vm.hh) vm.hh.rotation.y = -tm * 0.05; }
      return;
    }
    if (Fist5.busy()) Fist5.reset();   // the watch comes up mid-punch: drop the punch
    armSet(vm.L, sw.x + look * 0.17, -sw.y + Math.sin(t * 2.2 - 1) * 0.01 - (1 - intro) * 0.4 + look * 0.14, look * -0.04, look * 0.5, look * -0.5, look * -1.15);
    armSet(vm.R, sw.x - twist * 0.12, -sw.y + Math.sin(t * 2.2 + 1) * 0.01 - (1 - intro) * 0.4 + twist * 0.08, twist * -0.05, twist * 0.3, twist * 0.4, twist * 0.5 + Math.sin(t * 30) * twist * 0.08);
    if (vm.handsG) { const tm = MDH.t; vm.hm.parent.rotation.y = -tm * 0.6; if (vm.hh) vm.hh.rotation.y = -tm * 0.05; }
    if (vm.crown) vm.crown.rotation.y += twist * dt * 30;
  }
};

/* ---------------- the western: eye glint, tumbleweed, a bird, the lock ---------------- */
const MDT = {
  g: null, ui: null, x: null,
  css() {
    if (this.ui) return this.ui;
    const el = h('div', { id: 'mdTmw' },
      h('div', { class: 'sun' }), h('div', { class: 'glint' }), h('div', { class: 'lock' }, h('i'), h('i'), h('i'), h('i')),
      h('div', { class: 'pips' }, ...Array.from({ length: 6 }, () => h('b'))), h('div', { class: 'nm' }, "THE TRUE MAN'S WORLD"));
    document.body.append(el); return (this.ui = el);
  },
  tumbleweed() {
    const g = new THREE.Group(), m = MAT.std('#a07a44', 0.9), m2 = MAT.std('#7a5a30', 0.95), r = typeof rkRand === 'function' ? rkRand(9) : Math.random;
    for (let i = 0; i < 70; i++) {
      const a = V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(0.28 + r() * 0.14), b = V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(0.28 + r() * 0.14);
      const d = b.clone().sub(a), c = mesh(new THREE.CylinderGeometry(0.006, 0.006, d.length(), 3), i % 3 ? m : m2, g);
      c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
    }
    return g;
  },
  bird() {
    const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#1c1410', side: THREE.DoubleSide, fog: false });
    mesh(new THREE.SphereGeometry(0.12, 8, 6), m, g).scale.set(0.6, 0.6, 1.8);
    const wing = s => { const w = grp(g, s * 0.05, 0, 0); const sh = new THREE.Shape(); sh.moveTo(0, -0.1); sh.lineTo(s * 0.9, 0.05); sh.lineTo(s * 0.55, 0.16); sh.lineTo(0, 0.12); const geo = new THREE.ShapeGeometry(sh); geo.rotateX(Math.PI / 2); mesh(geo, m, w); return w; };
    g.userData.wL = wing(1); g.userData.wR = wing(-1);
    return g;
  },
  begin() {
    const el = this.css(); el.className = 'on intro'; $('.pips', el).querySelectorAll('b').forEach(b => b.className = '');
    const st = $('#stage'); if (st) st.classList.add('mdWest');
    // the eye flash
    Sfx.tone({ freq: 2600, to: 3200, type: 'sine', gain: 0.06, dur: 0.25 }); Sfx.tone({ freq: 3900, type: 'triangle', gain: 0.03, dur: 0.3, delay: 0.05 });
    // wind, then the whistle of the West
    Sfx.noise({ type: 'bandpass', freq: 700, sweep: 1400, q: 0.8, gain: 0.18, dur: 1.6 });
    [[784, 0.25], [1046, 0.35], [988, 0.2], [784, 0.5]].reduce((d, [f, l]) => { Sfx.tone({ freq: f, to: f * 0.98, type: 'sine', gain: 0.035, dur: l, delay: d }); return d + l * 0.9; }, 0.35);
    // a tumbleweed rolls across in front, a bird crosses above
    const f = StandCtl.fwd(), r = V3(-f.z, 0, f.x), P = Player.pos;
    const tw = this.tumbleweed(), bd = this.bird();
    R.scene.add(tw, bd);
    const a = P.clone().addScaledVector(f, 5).addScaledVector(r, 7), b = P.clone().addScaledVector(f, 5).addScaledVector(r, -7);
    const ba = P.clone().addScaledVector(f, 10).addScaledVector(r, -12).add(V3(0, 7, 0)), bb = P.clone().addScaledVector(f, 10).addScaledVector(r, 12).add(V3(0, 8.5, 0));
    bd.lookAt(bb.clone().sub(ba).add(bd.position)); bd.scale.setScalar(1.6);
    this.g = { tw, bd, a, b, ba, bb, t: 0, f, r };
  },
  lockOn(x) { this.x = x; const el = this.css(); el.className = 'on fire'; Sfx.tone({ freq: 300, to: 1200, type: 'square', gain: 0.04, dur: 0.12 }); },
  mark(n) { const el = this.ui; if (!el) return; const b = $('.pips', el).querySelectorAll('b')[n - 1]; if (b) b.className = 'on'; },
  clutch(x, t) {
    const J = x.hum && x.hum.j; if (!J) return;
    J.shL.rotation.set(-2.4, 0, -0.5); J.elL.rotation.set(-1.9, 0, 0); J.shR.rotation.set(-2.4, 0, 0.5); J.elR.rotation.set(-1.9, 0, 0);
    J.head.rotation.x = 0.35 + Math.sin(t * 20) * 0.05; J.spine.rotation.x = 0.25;
  },
  tick(dt) {
    const G = this.g;
    if (G) {
      G.t += dt; const k = clamp(G.t / 1.8, 0, 1);
      G.tw.position.lerpVectors(G.a, G.b, k); G.tw.position.y = (typeof floorUnder === 'function' ? floorUnder(G.tw.position.clone().add(V3(0, 2, 0))) : Player.pos.y) + 0.36 + Math.abs(Math.sin(G.t * 5)) * 0.35;
      G.tw.rotateOnWorldAxis(G.f, -dt * 9);
      const kb = clamp(G.t / 2.2, 0, 1); G.bd.position.lerpVectors(G.ba, G.bb, kb); G.bd.lookAt(G.bb);
      const fl = Math.sin(G.t * 14) * 0.6; G.bd.userData.wL.rotation.z = fl; G.bd.userData.wR.rotation.z = -fl;
      if (G.t > 2.3) this.clearScene();
    }
    // the lock reticle sits on the target's head
    if (this.x && this.ui) {
      const p = G3.head(this.x).project(R.camera), el = $('.lock', this.ui);
      el.style.left = ((p.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - p.y) / 2 * innerHeight) + 'px';
    }
  },
  clearScene() { const G = this.g; if (!G) return; this.g = null; for (const o of [G.tw, G.bd]) { if (o.parent) o.parent.remove(o); o.traverse(c => { if (c.geometry) c.geometry.dispose(); }); } },
  end() {
    this.x = null; if (this.ui) this.ui.className = '';
    const st = $('#stage'); if (st) st.classList.remove('mdWest');
  }
};

/* ---------------- plug Mandom in ---------------- */
Object.assign(KITS, { mandom: MDK });
{
  const _ms = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'mandom9') return MDM.model(); return _ms(standId, skinId); };
  const _vm = buildStandArmsVM;
  buildStandArmsVM = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'mandom9') return MDM.vm(); return _vm(standId, skinId); };
  // Mandom keeps your own arms, but with the watch on (the summon code picks plain arms for Stands that have a "front")
  const sum0 = StandCtl.summon;
  StandCtl.summon = function () {
    const r = sum0.apply(this, arguments);
    if (this.summoned && this.id === 'mandom' && this.vm && !this.vm.crown) { R.vmCam.remove(this.vm.root); this.vm = MDM.vm(); R.vmCam.add(this.vm.root); }
    return r;
  };
  const _clear = SK.clear;
  SK.clear = function () { MDK.reset(); MDH.clear(); return _clear.call(this); };
  const _des = StandCtl.desummon;
  StandCtl.desummon = function (silent) { if (this.summoned && this.id === 'mandom') { MDK.mv = null; MDK.tu = null; } return _des.call(this, silent); };
  // shots: did that one land?
  const hm0 = HUD.hitmark;
  HUD.hitmark = function () { MDK._hit = true; return hm0.apply(this, arguments); };
  const ps0 = Combat.playerShot;
  Combat.playerShot = function (o, d, dmg, muzzle) {
    const mine = StandCtl.id === 'mandom' && (MDK.or || (MDK.tw && MDK.tw.ph === 'fire'));
    if (!mine) return ps0.apply(this, arguments);
    MDK._hit = false;
    let r;
    if (MDK.tw) {
      // the locked shots wound, they don't kill: 10 each, never a headshot, so all six can land
      const de0 = Combat.damageEnemy, ch0 = typeof Coop !== 'undefined' ? Coop.hit : null;
      Combat.damageEnemy = function (e, dd, op = {}) { return de0.call(this, e, Math.min(dd, 10), Object.assign({}, op, { head: false, kind: 'tmw' })); };
      if (ch0) Coop.hit = function (rp, dd, kind, op) { return ch0.call(this, rp, Math.min(dd, 10), kind, op); };
      try { r = ps0.call(this, o, d, 10, muzzle); } finally { Combat.damageEnemy = de0; if (ch0) Coop.hit = ch0; }
    } else r = ps0.call(this, o, d, dmg * 1.25, muzzle);
    try { MDK.shot(!!MDK._hit); } catch (e) { console.warn('mandom', e); }
    return r;
  };
  // hits from range while the watch is up, or while I'm dodging
  const od0 = Coop.onDmg;
  Coop.onDmg = function (m) {
    const d = (m && m.data) || {};
    if (StandCtl.id === 'mandom' && (MDK.tu || MDK.dodgeT > 0) && !m.sameTab && d.t === this.me() && this.live() && !OpenWorld.downing) {
      const rp = this.remotes.get(m.peer), from = V3(+d.x || 0, Player.pos.y, +d.z || 0);
      if (['shot', 'throw', 'boom'].includes(d.k) || MDK.isLong(from)) { if (MDK.longHit(from, rp)) return; }
    }
    return od0.apply(this, arguments);
  };
  // someone else turned back time near me
  const fx0 = Coop.onFx;
  Coop.onFx = function (m) {
    const d = (m && m.data) || {};
    if (d.k === 'mdr') {
      if (m.sameTab || !this.live()) return;
      const p = Array.isArray(d.p) && d.p.length === 3 && d.p.every(Number.isFinite) ? V3(d.p[0], d.p[1], d.p[2]) : null;
      if (!p || OpenWorld.downing || Player.downed) return;
      const r = clamp(+d.r || MD_RANGE, 1, 40), s = clamp(+d.s || MD_REW, 0.2, MD_REW), du = clamp(+d.d || 1.5, 0.2, 2.5);
      MDR.start(s, du, p, r, false);
      return;
    }
    return fx0.apply(this, arguments);
  };
  // pistol-whipped: six seconds of blur
  const ph0 = PHold.on;
  PHold.on = function (m, d) {
    if (+d.mdb > 0) { MDB.until = performance.now() + clamp(+d.mdb, 0, 8) * 1000; }
    return ph0.apply(this, arguments);
  };
  // another player clutching their head
  const ppr0 = ptPoseRemote;
  ptPoseRemote = function (rp, pc, t) {
    if (pc === 9) { const J = rp.hum.j; rp.hum.resetPose(); J.shL.rotation.set(-2.4, 0, -0.5); J.elL.rotation.set(-1.9, 0, 0); J.shR.rotation.set(-2.4, 0, 0.5); J.elR.rotation.set(-1.9, 0, 0); J.head.rotation.x = 0.35 + Math.sin(t * 20) * 0.05; J.spine.rotation.x = 0.25; return; }
    return ppr0.apply(this, arguments);
  };
  // the arrow reveal: Mandom straps onto you (it doesn't stand behind you like other Stands)
  if (typeof Roll !== 'undefined' && Roll.standFx) {
    const sf0 = Roll.standFx;
    Roll.standFx = function (dt, t, k) {
      if (!(STANDS[this.id] && STANDS[this.id].feat === 'mandom9')) return sf0.call(this, dt, t, k);
      const av = this.av;
      this.once('stand', k >= ROLL_TL.clear, () => {
        try {
          const st = MDM.model(); this.stand = st; this.standT = 0;
          if (!st.wear(av)) { st.root.position.copy(this.spot).add(V3(0, 1.3, 0)); this.W.scene.add(st.root); }
          for (const o of [st.root, st.armL, st.armR]) o.scale.setScalar(0.001);
        } catch (e) { console.warn('mandom reveal', e); this.stand = null; }
      });
      const st = this.stand; if (!st || !st.armL) return;
      this.standT += dt;
      const s = Math.max(0.001, easeOutBack(clamp(this.standT / 0.45, 0, 1)));
      for (const o of [st.root, st.armL, st.armR]) o.scale.setScalar(s);
      st.idle(t, dt);
      this.once('mdmOn', this.standT > 0.05, () => {
        const p = (av.j.chest || av.root).getWorldPosition(V3());
        FX.ring(p, '#ff7ab0', 1.6, 0.5);
        for (let i = 0; i < 3; i++) Sfx.tone({ freq: 1500 - i * 220, type: 'square', gain: 0.03, dur: 0.03, delay: i * 0.09 });
      });
    };
  }
  // other players wear it: the dome on the back, rings on the arms
  const rpu = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu.apply(this, arguments);
    const m = this.stand;
    if (m && m.kind === 'mdm') {
      const hh = this.hum, ch = hh && hh.j.chest, live = this.st === 0 && this.root.visible;
      m.root.visible = live;
      if (live && ch) {
        ch.getWorldPosition(m.root.position); ch.getWorldQuaternion(m.root.quaternion); m.root.scale.setScalar(1);
        if (m.armL.parent !== hh.j.shL) hh.j.shL.add(m.armL);
        if (m.armR.parent !== hh.j.shR) hh.j.shR.add(m.armR);
      }
      m.armL.visible = m.armR.visible = live;
    }
    return r;
  };
  const rpd = RemotePlayer.prototype.dispose;
  RemotePlayer.prototype.dispose = function () { if (this.stand && this.stand.dispose) this.stand.dispose(); return rpd.apply(this, arguments); };
  const rps = RemotePlayer.prototype.sync;
  RemotePlayer.prototype.sync = function () { const old = this.stand; const r = rps.apply(this, arguments); if (old && old !== this.stand && old.dispose) old.dispose(); return r; };
  // every frame: keep the history, run any rewind, the western, the dodge lean, the blur
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try {
      const d = Math.min(dt || 0.016, 0.05);
      const live = typeof OpenWorld !== 'undefined' && Game.mode === OpenWorld || (typeof Heist !== 'undefined' && Game.mode === Heist) || Game.state === 'training';
      if (live && !(typeof TS !== 'undefined' && TS.frozen)) MDH.rec(d);
      MDR.tick(d); MDT.tick(d); MDB.tick();
      if (MDK.dodgeA > 0) { const k = Math.sin(MDK.dodgeA * Math.PI); R.camera.rotateZ(k * 0.25 * (MDK.dodgeS || 1)); R.camera.translateX(-k * 0.35 * (MDK.dodgeS || 1)); }
      // the revolver butt swings in
      const W = MDK.tw;
      if (W && W.ph === 'whip' && Player.vm) { const k = clamp(W.t / 0.34, 0, 1), s = k < 1 ? Math.sin(k * Math.PI * 0.5) : Math.max(0, 1 - (W.t - 0.34) * 4); Player.vm.root.rotation.set(-s * 1.6, 0, s * 0.4); Player.vm.root.position.set(-s * 0.05, s * 0.12, s * 0.06); }
    } catch (e) { console.warn('mandom', e); }
    return r;
  };
  const sw0 = Game.setWorld;
  Game.setWorld = function () { if (MDR.on) MDR.finish(); MDT.clearScene(); MDT.end(); if (MDK.tw) MDK.endTMW(true); MDH.clear(); return sw0.apply(this, arguments); };
}
/* the blur after a pistol-whip */
const MDB = {
  until: 0, on: false,
  tick() {
    const left = this.until - performance.now(), st = $('#stage'); if (!st) return;
    if (left > 0) { const k = clamp(left / 6000, 0, 1); st.style.setProperty('--mdBlur', (1.5 + k * 5).toFixed(2) + 'px'); if (!this.on) { this.on = true; st.classList.add('mdBlur'); } }
    else if (this.on) { this.on = false; st.classList.remove('mdBlur'); }
  }
};
document.head.append(h('style', { id: 'mandomCss' }, `
#stage.mdTint canvas{filter:sepia(.55) hue-rotate(290deg) saturate(1.6) contrast(1.05)}
#stage.mdWest canvas{filter:sepia(.75) saturate(1.35) brightness(1.06)}
#stage.mdBlur canvas{filter:blur(var(--mdBlur,4px))}
#mdRew{position:fixed;inset:0;z-index:11;pointer-events:none;display:grid;place-items:center;opacity:0;transition:opacity .2s;background:radial-gradient(ellipse at center,rgba(255,120,190,0) 35%,rgba(120,20,70,.45) 100%)}
#mdRew.on{opacity:1}
#mdRew svg{width:min(38vh,300px);height:min(38vh,300px);opacity:.75;filter:drop-shadow(0 0 12px rgba(255,140,200,.8))}
#mdRew svg .rim{fill:rgba(40,10,30,.25);stroke:#ffd0e6;stroke-width:2}
#mdRew svg line{stroke:#ffd0e6;stroke-width:2.4;stroke-linecap:round}
#mdRew svg circle:last-child{fill:#ffd0e6}
#mdRew .lb{position:absolute;top:calc(50% + min(19vh,150px) + 14px);font:900 18px 'Dela Gothic One',Impact,sans-serif;letter-spacing:.3em;color:#ffe3f0;text-shadow:0 2px 0 #5a0a30,0 0 14px #ff7ab8}
#mdTmw{position:fixed;inset:0;z-index:11;pointer-events:none;opacity:0;transition:opacity .25s}
#mdTmw.on{opacity:1}
#mdTmw .sun{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 120%,rgba(255,200,90,.55),rgba(255,170,60,.18) 45%,rgba(255,220,120,0) 70%);mix-blend-mode:screen}
#mdTmw.intro .sun{animation:mdSun 1.7s ease-out}
#mdTmw .glint{position:absolute;left:50%;top:44%;width:120px;height:120px;margin:-60px;opacity:0;background:radial-gradient(circle,rgba(255,40,40,1) 0 6%,rgba(255,0,0,.6) 12%,rgba(255,0,0,0) 40%),linear-gradient(90deg,rgba(255,0,0,0),rgba(255,40,40,.9) 50%,rgba(255,0,0,0)) center/100% 4px no-repeat,linear-gradient(0deg,rgba(255,0,0,0),rgba(255,40,40,.9) 50%,rgba(255,0,0,0)) center/4px 100% no-repeat}
#mdTmw.intro .glint{animation:mdGlint .55s ease-out}
#mdTmw .lock{position:absolute;width:64px;height:64px;margin:-32px;display:none}
#mdTmw.fire .lock{display:block;animation:mdLock .3s ease-out}
#mdTmw .lock i{position:absolute;width:18px;height:18px;border:3px solid #ff3a3a;filter:drop-shadow(0 0 4px #000)}
#mdTmw .lock i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0}
#mdTmw .lock i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0}
#mdTmw .lock i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0}
#mdTmw .lock i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0}
#mdTmw .pips{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);display:none;gap:10px}
#mdTmw.fire .pips{display:flex}
#mdTmw .pips b{width:16px;height:16px;border-radius:50%;border:2px solid #ffd36b;background:rgba(0,0,0,.5);box-shadow:0 2px 0 #000}
#mdTmw .pips b.on{background:#ffd36b;box-shadow:0 0 10px #ffb02e}
#mdTmw .nm{position:absolute;left:50%;top:18%;transform:translateX(-50%);font:900 30px 'Dela Gothic One',Impact,sans-serif;font-style:italic;color:#ffe9b0;-webkit-text-stroke:2px #5a2a08;paint-order:stroke fill;letter-spacing:.06em;white-space:nowrap;opacity:0}
#mdTmw.intro .nm{animation:mdName 1.7s ease-out}
@keyframes mdSun{0%{opacity:0}30%{opacity:1}100%{opacity:.8}}
@keyframes mdGlint{0%{opacity:0;transform:scale(.2) rotate(0)}30%{opacity:1;transform:scale(1.2) rotate(20deg)}100%{opacity:0;transform:scale(.6) rotate(45deg)}}
@keyframes mdLock{0%{transform:scale(2.2);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes mdName{0%{opacity:0;transform:translateX(-50%) translateY(10px)}25%{opacity:1;transform:translateX(-50%)}80%{opacity:1}100%{opacity:0}}
`));
