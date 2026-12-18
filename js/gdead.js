'use strict';
/* =====================================================================
   gdead.js: THE GRATEFUL DEAD (Legendary).
   A legless body that walks on its hands: pale lilac, covered in eyes,
   three-fingered purple claws, tubes hanging from its waist.

   Its power is age. Everyone it ages gets slower and weaker, their hair
   goes grey then white, their face wrinkles and their back hunches more
   and more. At 100 they wither away.
   Body heat matters: hot bodies age faster. Running and fighting heat you
   up; standing still, rain and water cool you down. Leave the haze and
   you slowly get your youth back.

     M1 Claw. Its claws age whoever they touch a little.
     1  Aging Gas. A lilac haze pours out of it and spreads around you for
        28 seconds, following you. Everyone inside ages. You don't.
        Press 1 again to stop it.
     2  Direct Grip. It scuttles ahead on its hands and grabs the first
        person it reaches by the face: they age in seconds.
     3  Body Heat. Its eyes open: for 8 seconds you see everyone's heat and
        age through walls, and everyone in your haze runs hot.
     4  Wither. It rears up and drives its claws into the ground: the haze
        turns thick and dark for 8 seconds (much faster aging, everyone in
        it is slowed), then one last surge of age.
     Even if you go down, your haze stays where you fell for 10 seconds.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.gd = {
  name: 'The Grateful Dead', rarity: 'legendary', pal: ['#a7b1ee', '#8e62cf', '#d4e35a'], feat: 'gd9', kit: 'gd', cry: 'THE GRATEFUL DEAD!', ability: 'Aging', front: [1],
  desc: "Ages everything. Click to claw. 1 Aging Gas: a haze spreads around you and everyone in it grows old (hot bodies age faster: running and fighting heat them up, standing still or getting wet cools them down). You don't age. 2 Direct Grip: it scuttles ahead and grabs someone by the face, and they age in seconds. 3 Body Heat: see everyone's heat and age through walls, and make everyone in your haze run hot. 4 Wither: the haze turns thick and dark, then surges. Anyone who reaches 100 withers away."
};
if (!ARROW_POOL.includes('gd')) ARROW_POOL.push('gd');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.gd = '#8e62cf';
if (typeof BORROW !== 'undefined' && !BORROW.gd) BORROW.gd = BORROW.sp;
const GD_R = 20, GD_RATE = 2.6, GD_THICK = 3.5, GD_LAST = 28;
const _gdV = new THREE.Vector3(), _agSkin = new THREE.Color('#b8aa97'), _agHair = new THREE.Color('#ecebe6'), _agTmp = new THREE.Color(), _agTmp2 = new THREE.Color();

/* ---------------- what age does to a body ---------------- */
const AgeVis = {
  // its young look, kept once, so it can come back
  keep(hum) {
    if (hum._ag0) return hum._ag0;
    const hair = []; if (hum.hairGroup) hum.hairGroup.traverse(o => { if (o.isMesh && o.material && o.material.color) hair.push([o.material, o.material.color.clone()]); });
    const F = hum.face || {};
    return (hum._ag0 = { skin: hum.skinMat && hum.skinMat.color ? hum.skinMat.color.clone() : null, hair, fs: F.skin, fh: F.hairColor, fb: F.browColor, step: 0 });
  },
  // colours, hair and wrinkles: only redrawn when the age step changes
  look(hum, k) {
    if (!hum || !hum.j) return;
    const step = clamp(Math.round(k * 8), 0, 8);
    if (!hum._ag0 && step === 0) return;
    const A = this.keep(hum); if (A.step === step) return; A.step = step;
    const q = step / 8, hk = smooth(clamp(q * 1.6, 0, 1));
    if (A.skin) hum.skinMat.color.copy(A.skin).lerp(_agSkin, q * 0.55);
    for (const [m, c] of A.hair) m.color.copy(c).lerp(_agHair, hk);
    if (hum.faceTex && hum.setFace) {
      const hex = c => '#' + c.getHexString(), patch = {};
      if (A.fs) patch.skin = hex(_agTmp.set(A.fs).lerp(_agSkin, q * 0.55));
      if (A.fh) patch.hairColor = hex(_agTmp2.set(A.fh).lerp(_agHair, hk));
      if (A.fb) patch.browColor = hex(_agTmp2.set(A.fb).lerp(_agHair, hk));
      try { hum.setFace(patch); if (q > 0.2) this.wrinkles(hum, q); } catch (e) { }
    }
    if (step === 0) delete hum._ag0;
  },
  wrinkles(hum, q) {
    const ft = hum.faceTex, cv = ft.canvas || ft.image; if (!cv || !cv.getContext) return;
    const g = cv.getContext('2d'), s = ft.faceScale || 1, a = clamp((q - 0.2) / 0.8, 0, 1), cx = 128;
    g.setTransform(s, 0, 0, s, 0, 0);
    g.strokeStyle = `rgba(70,45,35,${(0.22 + a * 0.45).toFixed(2)})`; g.lineWidth = 1.3 + a * 1.1; g.lineCap = 'round';
    for (let i = 0; i < 1 + Math.round(a * 2); i++) { const y = 64 + i * 8; g.beginPath(); g.moveTo(cx - 30 + i * 4, y + 2); g.quadraticCurveTo(cx, y - 4, cx + 30 - i * 4, y + 2); g.stroke(); }
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(cx + sx * 50, 104 + i * 6); g.lineTo(cx + sx * 60, 100 + i * 9); g.stroke(); }
      g.beginPath(); g.moveTo(cx + sx * 42, 122); g.quadraticCurveTo(cx + sx * 31, 128, cx + sx * 20, 122); g.stroke();
      g.beginPath(); g.moveTo(cx + sx * 15, 132); g.quadraticCurveTo(cx + sx * 27, 148, cx + sx * 22, 166); g.stroke();
    }
    g.setTransform(1, 0, 0, 1, 0, 0); ft.needsUpdate = true;
  },
  // the hunch: every frame, on top of whatever the body is doing. The older, the further the back and head go down.
  posture(hum, k) {
    if (!hum || !hum.j || k < 0.02) return;
    const J = hum.j, h = smooth(clamp(k, 0, 1));
    J.spine.rotation.x += h * 0.55; if (J.neck) J.neck.rotation.x += h * 0.3; J.head.rotation.x += h * 0.24;
    J.shL.rotation.x += h * 0.28; J.shR.rotation.x += h * 0.28;
    if (J.kneeL) { J.kneeL.rotation.x += h * 0.34; J.kneeR.rotation.x += h * 0.34; J.hipL.rotation.x -= h * 0.2; J.hipR.rotation.x -= h * 0.2; }
    J.spine.scale.setScalar(1 - h * 0.08); hum._agSc = true;
  },
  unshrink(hum) { if (hum && hum._agSc) { hum._agSc = false; hum.j.spine.scale.setScalar(1); } }
};

/* ---------------- age, heat and the haze ---------------- */
const AGE = {
  me: { v: 0, by: null, fever: 0, hotT: 0, inThick: false, inGas: false, dying: false, told: false },
  clouds: new Map(), acc: 0, flushT: 0, anyAged: false, _atk: 0,
  heatMe() {
    const P = Player, v = Math.hypot(P.vel.x, P.vel.z), now = performance.now();
    let h = P.sprint && v > 5 ? 1.6 : v > 1.2 ? 1.15 : 0.72;
    if (now - this.me.hotT < 3000) h += 0.35;
    if (this.me.fever > now) h *= 1.8;
    if (typeof Sea !== 'undefined') { if (Sea.swimming) h *= 0.45; else if (Sea.wading > 0) h *= 0.8; }
    if (typeof Realism !== 'undefined') h *= 1 - 0.35 * (Realism.raining || 0);
    return clamp(h, 0.3, 3);
  },
  heatOf(e) {
    if (G3.isP(e)) { const X = (e.rp && e.rp.X) || {}; return clamp(+X.ht || 1, 0.3, 3); }
    const v = e.vel ? Math.hypot(e.vel.x, e.vel.z) : 0, A = e._age;
    let h = v > 3.2 ? 1.5 : v > 0.5 ? 1.12 : 0.75;
    if (e.alert || e.fleeT > 0 || e.fight) h += 0.3;
    if (A && A.fever > performance.now()) h *= 1.8;
    if (typeof Realism !== 'undefined') h *= 1 - 0.35 * (Realism.raining || 0);
    return clamp(h, 0.3, 3);
  },
  ageOf(x) { if (G3.isP(x)) { const X = (x.rp && x.rp.X) || {}; return clamp(+X.ag || 0, 0, 100); } return x._age ? x._age.v : 0; },
  list() { const out = []; if (GAS.on) out.push(GAS.cloud()); for (const c of this.clouds.values()) out.push(c); return out; },
  inside(p, c) { const dx = p.x - c.p.x, dz = p.z - c.p.z; return dx * dx + dz * dz < c.r * c.r && Math.abs(p.y - c.p.y) < 9; },
  best(p, L, notBy) { let b = null; for (const c of L) { if (c.by === notBy || !this.inside(p, c)) continue; if (!b || c.thick > b.thick) b = c; } return b; },
  of(e) {
    if (!e._age) { e._age = { v: 0, by: null, fever: 0, thick: 0, q: 0 }; if (!e.sx) { try { ES.get(e); } catch (er) { } } }
    return e._age;
  },
  forget(e) { delete e._age; if (e.hum) { AgeVis.look(e.hum, 0); AgeVis.unshrink(e.hum); } },
  addMe(n, by) {
    const M = this.me; if (Player.downed || !(n > 0)) return;
    M.v = Math.min(100, M.v + n); if (by && by !== 'me') M.by = by;
    if (!M.told && M.v > 4) { M.told = true; UI.toast("You're aging. Get out of the haze. Moving heats you up and ages you faster; standing still or getting wet cools you down.", 'red', 4200); }
    if (M.v >= 100) this.witherMe();
  },
  witherMe() {
    const M = this.me; if (M.dying || Player.downed) return;
    if (SK.iframed && SK.iframed()) { M.v = 99.5; return; }
    M.dying = true;
    if (M.by && typeof Coop !== 'undefined') { const rp = Coop.remotes.get(M.by); if (rp) Coop.hitBy = { peer: M.by, n: rp.n, t: performance.now() }; }
    UI.toast('You withered away.', 'red', 2600);
    GDX.dust(Player.pos.clone().add(V3(0, 1.0, 0)));
    Player.damage(Player.hp + (Player.armor || 0) + 999, Player.pos.clone());
  },
  wither(e) {
    if (e.dead || e._withered) return; e._withered = true;
    const p = G3.chest(e);
    GDX.dust(p); FX.text(p.clone().add(V3(0, 0.8, 0)), 'WITHERED', '#cbb6ff', 0.4, 1.3);
    if (e.hum) { AgeVis.look(e.hum, 1); if (e.hum.skinMat) e.hum.skinMat.color.set('#8b7d6b'); }
    const byMe = !!(e._age && e._age.by === 'me');
    Combat.damageEnemy(e, (e.hp || 100) + 60, { byMe, kind: 'wither', stun: 1 });
  },
  /* ten times a second: who is in a haze, how hot they are, how old that makes them */
  tick(dt) {
    this.acc += dt; if (this.acc < 0.1) return;
    const s = Math.min(this.acc, 0.3); this.acc = 0;
    const now = performance.now();
    for (const [k, c] of this.clouds) if (now - c.seen > 1500) { this.clouds.delete(k); GasFX.drop(k); }
    const L = this.list(), M = this.me;
    if (!L.length && !this.anyAged && M.v <= 0) return;
    // me (the one who made a haze never ages in it)
    if (!Player.downed && Player.enabled) {
      const c = this.best(Player.pos, L, 'me');
      M.inGas = !!c || (GAS.on && this.inside(Player.pos, GAS.cloud()));
      if (c) { M.inThick = !!c.thick; this.addMe(GD_RATE * this.heatMe() * (c.thick ? GD_THICK : 1) * s, c.by); }
      else { M.inThick = false; if (M.v > 0) M.v = Math.max(0, M.v - (L.length ? 3 : 6) * s); }
    } else M.inGas = false;
    // everyone else
    let any = false;
    const flush = (this.flushT += s) >= 0.25; if (flush) this.flushT = 0;
    for (const e of Enemies.list) {
      if (e.dead || e._erased || !e.pos) continue;
      if (e._age && e._age.v >= 100 && !e.remote) { this.wither(e); continue; }
      const c = L.length ? this.best(e.pos, L, null) : null;
      if (c) { const A = this.of(e); A.v = Math.min(100, A.v + GD_RATE * 1.4 * this.heatOf(e) * (c.thick ? GD_THICK : 1) * s); A.by = c.by; A.thick = c.thick ? now + 400 : 0; }
      else if (e._age && !(GDK.grip && GDK.grip.x === e)) { const A = e._age; A.v -= (L.length ? 3 : 6) * s; if (A.v <= 0 && !A.q) { this.forget(e); continue; } }
      const A = e._age; if (!A) continue;
      any = true;
      // a grip on someone another game owns: their owner adds it for real
      if (A.q > 0 && flush && e.remote) { SX.run(e, 'gda', { n: +A.q.toFixed(1) }); A.q = 0; }
      if (A.v >= 100 && !e.remote) this.wither(e);
    }
    this.anyAged = any;
  },
  clear() {
    this.clouds.clear(); this.me.v = 0; this.me.by = null; this.me.inGas = false; this.me.inThick = false; this.me.dying = false;
    for (const e of Enemies.list) if (e._age) this.forget(e);
    this.anyAged = false;
  }
};

/* the haze I make: it follows me, or stays where I fell */
const GAS = {
  on: false, p: new THREE.Vector3(), r: 0, t: 0, last: GD_LAST, thickT: 0, linger: 0, w: null,
  start(full) { this.on = true; this.t = 0; this.last = GD_LAST; this.r = full ? GD_R : 0.6; this.linger = 0; this.thickT = 0; this.p.copy(Player.pos); this.w = World.cur; },
  stop() { if (!this.on) return; this.on = false; this.thickT = 0; this.linger = 0; StandCtl.cd.gdg = 20; GasFX.drop('me'); },
  cloud() { return { p: this.p, r: this.r, thick: this.thickT > 0 ? 1 : 0, by: 'me' }; },
  tick(dt) {
    if (!this.on) return;
    if (World.cur !== this.w) { this.stop(); return; }
    this.t += dt;
    if (!this.linger) {
      if (Player.downed) { this.linger = this.t + 10; UI.toast("You went down, but your haze stays where you fell.", 'gold', 2400); }
      else if (!StandCtl.summoned || StandCtl.id !== 'gd') { this.stop(); return; }
      else this.p.copy(Player.pos);
    }
    if ((this.linger && this.t > this.linger) || (!this.linger && this.t > this.last)) { this.stop(); return; }
    this.r = Math.min(GD_R, this.r + dt * 8);
    if (this.thickT > 0) { this.thickT -= dt; if (this.thickT <= 0) GDK.pulse(); }
  }
};

/* ---------------- effects ---------------- */
const GDX = {
  _blob: null, puffs: [], _pt: 0,
  blob() {
    if (this._blob) return this._blob;
    return (this._blob = Tex.make(64, 64, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }));
  },
  glow(m, dur = 1) { if (m) m.glowT = (m._lt || 0) + dur; },
  // a small puff of mist (from its eyes, or off someone aging in its grip)
  puff(p, col, size = 0.5, up = 0.7) {
    let s = this.puffs.find(o => !o.visible);
    if (!s) { if (this.puffs.length > 40) return; s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.blob(), transparent: true, depthWrite: false, opacity: 0 })); R.scene.add(s); this.puffs.push(s); }
    s.visible = true; s.position.copy(p); s.material.color.set(col); s.userData = { t: 0, life: rand(1.0, 1.6), s0: size, up, vx: rand(-0.25, 0.25), vz: rand(-0.25, 0.25) };
  },
  wisp(p) { for (let i = 0; i < 2; i++) this.puff(p.clone().add(V3(rand(-0.12, 0.12), 0.1, rand(-0.12, 0.12))), '#d9d4cc', 0.35, 1.1); },
  dust(p) {
    FX.particles(p, 18, FX.geo.chunk, FX.mat('#b3a690'), 2.2, 0.9);
    for (let i = 0; i < 6; i++) this.puff(p.clone().add(V3(rand(-0.3, 0.3), rand(-0.4, 0.4), rand(-0.3, 0.3))), '#bfb3a0', 0.7, 0.5);
    Sfx.noise({ type: 'lowpass', freq: 900, sweep: -600, q: 0.8, gain: 0.22, dur: 0.6 });
  },
  tick(dt) {
    for (const s of this.puffs) {
      if (!s.visible) continue;
      const u = s.userData; u.t += dt; const k = u.t / u.life;
      if (k >= 1) { s.visible = false; continue; }
      s.position.x += u.vx * dt; s.position.z += u.vz * dt; s.position.y += u.up * dt;
      s.scale.setScalar(u.s0 * (0.6 + k * 1.4)); s.material.opacity = Math.sin(k * Math.PI) * 0.45;
    }
    // mist off every Grateful Dead with its haze out
    if ((this._pt -= dt) <= 0) {
      this._pt = 0.09;
      const ms = [];
      if (GAS.on && StandCtl.summoned && StandCtl.model && StandCtl.model.kind === 'gd') ms.push(StandCtl.model);
      if (typeof Coop !== 'undefined' && Coop.remotes) for (const rp of Coop.remotes.values()) if (rp.stand && rp.stand.kind === 'gd' && rp.stand.gasOn) ms.push(rp.stand);
      for (const m of ms) if (m.eyes && m.eyes.length) { const e = pick(m.eyes); this.puff(e.getWorldPosition(_gdV).clone(), '#c9b8f0', 0.32, 0.5); }
    }
  },
  clear() { for (const s of this.puffs) s.visible = false; }
};

/* the haze itself: a few big soft sprites per cloud, drifting. The ones around your head are hidden and a tint takes over. */
const GasFX = {
  sets: new Map(),
  ensure(key) {
    let S = this.sets.get(key); if (S) return S;
    const g = new THREE.Group(); R.scene.add(g);
    const mat = new THREE.SpriteMaterial({ map: GDX.blob(), color: '#b7a2e6', transparent: true, opacity: 0, depthWrite: false });
    const sp = [];
    for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(mat); s.userData = { a: rand(0, TAU), d: Math.sqrt(Math.random()), h: rand(0.4, 3.0), w: rand(-0.22, 0.22), sc: rand(7, 12) }; g.add(s); sp.push(s); }
    // the edge of the haze, faint on the ground
    const rmat = new THREE.MeshBasicMaterial({ color: '#b7a2e6', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 64), rmat); ring.rotation.x = -Math.PI / 2; g.add(ring);
    S = { g, mat, sp, ring, rmat }; this.sets.set(key, S); return S;
  },
  drop(key) { const S = this.sets.get(key); if (!S) return; R.scene.remove(S.g); S.mat.dispose(); S.rmat.dispose(); S.ring.geometry.dispose(); this.sets.delete(key); },
  update(dt) {
    if (!this.sets.size && !GAS.on && !AGE.clouds.size) return;
    const cam = R.camera.position, seen = new Set();
    for (const c of AGE.list()) {
      seen.add(c.by); const S = this.ensure(c.by);
      S.mat.color.set(c.thick ? '#5e3ea8' : '#b49be8'); S.mat.opacity = damp(S.mat.opacity, c.thick ? 0.42 : 0.24, 3, dt);
      S.rmat.color.copy(S.mat.color); S.rmat.opacity = damp(S.rmat.opacity, c.thick ? 0.4 : 0.22, 3, dt);
      S.ring.position.set(c.p.x, c.p.y + 0.06, c.p.z); S.ring.scale.setScalar(Math.max(0.1, c.r));
      const g = Math.min(1, c.r / 8);
      for (const s of S.sp) {
        const u = s.userData; u.a += u.w * dt; const rr = u.d * c.r * 0.85;
        s.position.set(c.p.x + Math.sin(u.a) * rr, c.p.y + u.h, c.p.z + Math.cos(u.a) * rr);
        const sc = u.sc * g; s.scale.setScalar(sc);
        s.visible = s.position.distanceTo(cam) > sc * 0.45 + 0.8;
      }
    }
    for (const k of [...this.sets.keys()]) if (!seen.has(k)) this.drop(k);
  },
  clear() { for (const k of [...this.sets.keys()]) this.drop(k); }
};

/* ---------------- my screen: the age meter, the grey that comes with it, the haze around me ---------------- */
const AgeUI = {
  el: null, veil: null, haze: null, _t: 0,
  ui() {
    if (this.el) return;
    document.head.append(h('style', { id: 'gdCss' }, `
#gdVeil{position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .4s}
#gdHaze{position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .8s;background:radial-gradient(ellipse at center,rgba(185,160,235,.06) 30%,rgba(140,110,205,.32) 100%)}
#gdAge{position:fixed;left:20px;bottom:112px;z-index:11;pointer-events:none;width:236px;padding:8px 12px 9px;border-radius:10px;background:rgba(14,10,24,.78);border:1px solid rgba(203,182,255,.45);color:#efe8ff;font:700 12px/1.2 'Dela Gothic One',Arial,sans-serif;letter-spacing:.06em}
#gdAge .r{display:flex;align-items:center;gap:8px}
#gdAge svg{width:18px;height:22px;flex:none}
#gdAge .bar{flex:1;height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden}
#gdAge .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#cbb6ff,#e8e2d4 60%,#ffffff)}
#gdAge .n{min-width:28px;text-align:right}
#gdAge .s{margin-top:5px;font:600 11px/1.25 Arial,sans-serif;letter-spacing:.02em;color:#d6cdee}
#gdHeat{position:fixed;inset:0;pointer-events:none;z-index:9}
#gdHeat .l{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:2px;font:800 11px/1 Arial,sans-serif;color:#fff;text-shadow:0 1px 3px #000}
#gdHeat .l i{display:block;width:34px;height:6px;border-radius:3px;border:1px solid rgba(255,255,255,.7)}
#gdHeat .l b{display:block;width:10px;height:10px;border-radius:50%;box-shadow:0 0 12px 4px currentColor}`));
    this.veil = h('div', { id: 'gdVeil' }); this.haze = h('div', { id: 'gdHaze' });
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 18 22');
    for (const [d, f] of [['M3 2h12M3 20h12', 0], ['M4.5 2.5c0 5 4.5 6 4.5 8.5S4.5 14.5 4.5 19.5M13.5 2.5c0 5-4.5 6-4.5 8.5s4.5 3.5 4.5 8.5', 0], ['M6 18.6c1-2.2 2-3 3-3.4 1 .4 2 1.2 3 3.4z', 1]]) {
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
      if (f) p.setAttribute('fill', '#cbb6ff'); else { p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#efe8ff'); p.setAttribute('stroke-width', '1.6'); p.setAttribute('stroke-linecap', 'round'); }
      svg.append(p);
    }
    this.bar = h('i'); this.num = h('span', { class: 'n' }, '0'); this.sub = h('div', { class: 's' }, '');
    this.el = h('div', { id: 'gdAge', hidden: true }, h('div', { class: 'r' }, svg, h('span', {}, 'AGE'), h('div', { class: 'bar' }, this.bar), this.num), this.sub);
    document.body.append(this.veil, this.haze, this.el);
  },
  update(dt) {
    const M = AGE.me, show = M.v > 0.5 && !Player.downed;
    if (!this.el && !show && !M.inGas) return;
    this.ui();
    this.haze.style.opacity = M.inGas && !Player.downed ? (M.inThick ? '1' : '0.65') : '0';
    const k = M.v / 100;
    this.veil.style.opacity = show ? '1' : '0';
    if ((this._t -= dt) > 0) return; this._t = 0.1;
    if (show) {
      const g = (k * 0.75).toFixed(2), sp = (k * 0.35).toFixed(2), bl = k > 0.8 ? ((k - 0.8) * 6).toFixed(1) : '0';
      const f = `grayscale(${g}) sepia(${sp}) blur(${bl}px)`;
      if (this.veil._f !== f) { this.veil._f = f; this.veil.style.backdropFilter = f; this.veil.style.webkitBackdropFilter = f; this.veil.style.background = `radial-gradient(ellipse at center,rgba(0,0,0,0) ${Math.round(60 - k * 25)}%,rgba(20,12,8,${(k * 0.55).toFixed(2)}) 100%)`; }
    }
    this.el.hidden = !show; if (!show) return;
    this.bar.style.width = Math.round(M.v) + '%'; this.num.textContent = Math.round(M.v);
    const ht = AGE.heatMe(), hw = ht > 1.4 ? 'HOT: aging fast' : ht > 0.95 ? 'WARM' : 'COOL: aging slowly';
    this.sub.textContent = M.inGas ? `${hw} · leave the haze` : 'Out of the haze: getting younger';
  },
  clear() { if (!this.el) return; this.el.hidden = true; this.veil.style.opacity = '0'; this.haze.style.opacity = '0'; }
};

/* Body Heat: everyone's heat and age, through walls */
const HeatUI = {
  el: null, pool: [],
  update() {
    const on = GDK.heatT > 0 && StandCtl.id === 'gd' && StandCtl.summoned;
    if (!on) { if (this.el) this.el.hidden = true; return; }
    if (!this.el) { AgeUI.ui(); this.el = h('div', { id: 'gdHeat' }); document.body.append(this.el); }
    this.el.hidden = false;
    const cam = R.camera, W = innerWidth, H = innerHeight, P = Player.pos;
    const xs = G3.all().filter(x => !x.dead && x.pos.distanceTo(P) < 45).sort((a, b) => a.pos.distanceToSquared(P) - b.pos.distanceToSquared(P)).slice(0, 24);
    let n = 0;
    for (const x of xs) {
      const p = G3.head(x).add(V3(0, 0.35, 0)).project(cam);
      if (p.z > 1 || p.z < -1 || Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1) continue;
      let L = this.pool[n]; if (!L) { L = { el: h('div', { class: 'l' }), dot: h('b'), bar: h('i'), tx: h('span') }; L.el.append(L.dot, L.bar, L.tx); this.el.append(L.el); this.pool.push(L); }
      n++;
      const ht = AGE.heatOf(x), k = clamp((ht - 0.5) / 1.4, 0, 1), col = k > 0.66 ? '#ff4b3c' : k > 0.33 ? '#ff9a3c' : '#5fb7ff';
      L.el.hidden = false; L.el.style.left = ((p.x + 1) / 2 * W).toFixed(0) + 'px'; L.el.style.top = ((1 - p.y) / 2 * H).toFixed(0) + 'px';
      L.dot.style.color = col; L.dot.style.background = col; L.bar.style.background = `linear-gradient(90deg,${col} ${Math.round(k * 100)}%,rgba(0,0,0,.4) 0)`;
      const a = Math.round(AGE.ageOf(x)); L.tx.textContent = a > 0 ? 'AGE ' + a : '';
    }
    for (let i = n; i < this.pool.length; i++) this.pool[i].el.hidden = true;
  },
  clear() { if (this.el) this.el.hidden = true; }
};

/* ---------------- the look ---------------- */
const GDM = {
  _eye: null,
  eyeTex() {
    if (this._eye) return this._eye;
    return (this._eye = Tex.make(128, 64, (g) => {
      const al = (rx, ry) => { g.beginPath(); g.moveTo(64 - rx, 32); g.quadraticCurveTo(64, 32 - ry * 2, 64 + rx, 32); g.quadraticCurveTo(64, 32 + ry * 2, 64 - rx, 32); g.closePath(); };
      al(62, 29); g.fillStyle = '#7b52b8'; g.fill();
      al(52, 21); g.fillStyle = '#d4e35a'; g.fill();
      g.save(); al(52, 21); g.clip();
      g.fillStyle = '#93a82a'; g.beginPath(); g.arc(64, 32, 17, 0, TAU); g.fill();
      g.fillStyle = '#e9f27c'; g.beginPath(); g.arc(64, 32, 12, 0, TAU); g.fill();
      g.fillStyle = '#1d1a26'; g.beginPath(); g.ellipse(64, 32, 3.6, 11, 0, 0, TAU); g.fill();
      g.restore();
      g.strokeStyle = '#4a2f78'; g.lineWidth = 3; al(52, 21); g.stroke();
    }));
  },
  drawEye(g, x, y, rx, ry, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    const al = (a, b) => { g.beginPath(); g.moveTo(-a, 0); g.quadraticCurveTo(0, -b * 2, a, 0); g.quadraticCurveTo(0, b * 2, -a, 0); g.closePath(); };
    al(rx * 1.2, ry * 1.35); g.fillStyle = '#7b52b8'; g.fill();
    al(rx, ry); g.fillStyle = '#d4e35a'; g.fill();
    g.save(); al(rx, ry); g.clip(); g.fillStyle = '#93a82a'; g.beginPath(); g.arc(0, 0, ry * 0.85, 0, TAU); g.fill(); g.fillStyle = '#1d1a26'; g.beginPath(); g.ellipse(0, 0, ry * 0.18, ry * 0.6, 0, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = '#4a2f78'; g.lineWidth = 2; al(rx, ry); g.stroke();
    g.restore();
  },
  face(g) {
    const cx = 128;
    g.fillStyle = '#a7b1ee'; g.fillRect(0, 0, 512, 256);
    const gr = g.createLinearGradient(cx - 120, 0, cx + 120, 0); gr.addColorStop(0, 'rgba(90,80,150,0.35)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(90,80,150,0.35)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    // the big upright eye on the forehead, angled eyes down the cheeks
    this.drawEye(g, cx, 58, 13, 26, Math.PI / 2);
    this.drawEye(g, cx - 36, 104, 26, 12, -0.45); this.drawEye(g, cx + 36, 104, 26, 12, 0.45);
    this.drawEye(g, cx - 44, 142, 19, 9, 0.5); this.drawEye(g, cx + 44, 142, 19, 9, -0.5);
    // a hard brow line and the furrow down to where a mouth would be; no mouth
    g.strokeStyle = 'rgba(70,60,120,0.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 52, 84); g.quadraticCurveTo(cx, 70, cx + 52, 84); g.stroke();
    g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx - 14, 176); g.quadraticCurveTo(cx, 186, cx + 14, 176); g.stroke();
  },
  claw(par0, mat, dark, s) {
    // a dark cuff at the wrist, a knuckle, then three long segmented talons
    const par = grp(par0, 0, 0, 0); par.scale.setScalar(1.55);
    mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.06, 12), dark, par, 0, -0.02, 0);
    const kn = mesh(new THREE.SphereGeometry(1, 12, 10), mat, par, 0, -0.07, 0.01); kn.scale.set(0.068, 0.05, 0.075);
    const fingers = [];
    for (const [yaw, len] of [[-0.55, 1], [0.55, 1], [Math.PI, 0.7]]) {
      const f = grp(par, 0, -0.08, 0); f.rotation.order = 'YXZ'; f.rotation.y = yaw * s; f.rotation.x = -0.9;
      const a = mesh(capsule(0.026, 0.1 * len), mat, f, 0, -0.06 * len, 0);
      const j = grp(f, 0, -0.12 * len, 0);
      mesh(new THREE.TorusGeometry(0.026, 0.008, 6, 12), dark, j, 0, 0, 0).rotation.x = Math.PI / 2;
      mesh(capsule(0.022, 0.08 * len), mat, j, 0, -0.05 * len, 0);
      const tip = mesh(new THREE.ConeGeometry(0.022, 0.07 * len, 8), mat, j, 0, -0.12 * len, 0); tip.rotation.x = Math.PI;
      fingers.push({ f, j, base: -0.9 });
      void a;
    }
    return fingers;
  },
  model(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.48, metalness: 0.05 }, o || {}));
    const X = {
      body: std(pal[0], { emissive: pal[0], emissiveIntensity: 0.03, roughness: 0.4 }), claw: std(pal[1], { roughness: 0.38, metalness: 0.25 }), dark: std('#2c2638', { roughness: 0.6 }), hole: std('#5a3d8e', { roughness: 0.7 }),
      tube: std('#9a7fd4', { roughness: 0.5 }), tubeD: std('#22202b', { roughness: 0.55 }), nose: std('#8e62cf', { roughness: 0.4 }),
      eye: new THREE.MeshStandardMaterial({ map: this.eyeTex(), emissiveMap: this.eyeTex(), emissive: '#ffffff', emissiveIntensity: 0.12, transparent: true, alphaTest: 0.35, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2 })
    };
    const hum = new Humanoid({
      skin: pal[0], skinMat: X.body, shirtMat: X.body, pantsMat: X.body, shoeMat: X.body, gloveMat: X.body, body: 'm', muscle: true,
      height: 1.15, bulk: 1.02, chestW: 1.0, arm: 1.12, sleeves: 'none', hair: 'Bald', hiFace: true,
      face: { skin: pal[0], eyes: 'Fierce', eyeColor: '#d4e35a', mouth: 'Neutral', hairColor: '#8e62cf', browColor: '#8e62cf' },
      headMat: tex => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })
    });
    const J = hum.j, d = hum.dim, r = hum.headR, A = hum.accGroup;
    { const ft = hum.faceTex, fg = (ft.canvas || ft.image).getContext('2d'), k = ft.faceScale || 1; fg.setTransform(k, 0, 0, k, 0, 0); GDM.face(fg); fg.setTransform(1, 0, 0, 1, 0, 0); ft.needsUpdate = true; }
    // no legs: it walks on its hands. The body sits low, the arms are long.
    J.hipL.visible = false; J.hipR.visible = false;
    J.hips.position.y = 0.6; hum.rest.hips.y = 0.6;
    const kA = 1.6;
    for (const k of ['L', 'R']) {
      const up = hum['upper' + k], fo = hum['fore' + k], el = J['el' + k], hd = J['hand' + k];
      up.scale.y = kA; up.position.y *= kA; el.position.y *= kA; hum.rest['el' + k].y = el.position.y;
      fo.scale.y = kA; fo.position.y *= kA; hd.position.y *= kA; hum.rest['hand' + k].y = hd.position.y;
      if (hum['bicep' + k]) hum['bicep' + k].position.y *= kA;
    }
    const ua = d.ua * kA, fa = d.fa * kA;
    // heavy shoulders and back over those long arms, pinched at the waist
    Buff.noEars(hum); let fz; { const a = d.ua, b = d.fa; d.ua = ua; d.fa = fa; fz = Buff.body(hum, { mat: X.body, line: std('#5b5a96', { roughness: 0.7 }), glutes: false, waist: 0.58, chest: 1.12, k: 1.06 }).fz; d.ua = a; d.fa = b; }
    for (const s of [1, -1]) { const b = Buff.E(J.spine, X.body, s * d.tw * 0.5, hum.spineY(0.98), -0.05, d.tw * 0.62, 0.075, 0.11, 0.2, 0, -s * 0.22); void b; }
    // below the ribs it just tapers off: no hips, only the open end the tubes hang out of
    { const p = J.hips.children.find(o => o.isMesh); if (p) p.visible = false; Buff.E(J.hips, X.body, 0, 0.05, 0, d.pw * 0.43, 0.12, d.pd * 0.52); Buff.E(J.hips, X.body, 0, -0.03, 0.005, d.pw * 0.36, 0.1, d.pd * 0.46); const o = mesh(new THREE.CylinderGeometry(1, 0.8, 0.04, 20), X.hole, J.hips, 0, -0.105, 0.005); o.scale.set(d.pw * 0.25, 1, d.pd * 0.32); for (const s of [1, -1]) Buff.seam(J.hips, X.hole, [V3(s * d.pw * 0.4, 0.06, d.pd * 0.22), V3(s * d.pw * 0.26, -0.03, d.pd * 0.42), V3(s * d.pw * 0.06, -0.1, d.pd * 0.36)], 0.0034, 10); }
    // the purple oval that runs from the middle of the face down to the chin, ridged, where a nose and mouth would be
    { const n = mesh(new THREE.SphereGeometry(1, 20, 14), X.nose, A, 0, -r * 0.3, r * 0.84); n.scale.set(r * 0.26, r * 0.5, r * 0.3); n.rotation.x = 0.22; for (const y of [0.02, -0.2, -0.42, -0.62]) { const t = mesh(new THREE.TorusGeometry(r * 0.2, r * 0.022, 6, 18, Math.PI), X.hole, A, 0, y * r, r * (1.0 + y * 0.12)); t.rotation.set(Math.PI / 2 + 0.2, 0, 0); } }
    // eyes all over the body
    const EG = new THREE.PlaneGeometry(1, 0.5), eyes = [];
    const eye = (par, x, y, z, ry, rz, s) => { const e = new THREE.Mesh(EG, X.eye); e.position.set(x, y, z); e.rotation.set(0, ry, rz); e.scale.setScalar(s); par.add(e); eyes.push(e); return e; };
    const sp = J.spine;
    for (const [py, x, rz, s] of [[0.8, 0.08, 0.5, 0.13], [0.8, -0.08, -0.5, 0.13], [0.62, 0.1, -0.3, 0.12], [0.62, -0.1, 0.3, 0.12], [0.44, 0.05, 0.15, 0.11], [0.44, -0.05, -0.15, 0.11], [0.92, 0, 0, 0.1]]) eye(sp, x, hum.spineY(py), fz(x, hum.spineY(py)) + 0.008, Math.atan2(x * 1.6, 1), rz, s);
    for (const [py, x, rz] of [[0.75, 0.07, -0.4], [0.75, -0.07, 0.4], [0.5, 0.06, 0.3], [0.5, -0.06, -0.3]]) eye(sp, x, hum.spineY(py), -hum.surfZ(py, x) - 0.034, Math.PI + Math.atan2(-x * 1.6, 1), rz, 0.11);
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', sh = J['sh' + k], el = J['el' + k], hd = J['hand' + k];
      // the hands become claws
      hd.children.forEach(o => { if (o.isMesh) o.visible = false; });
      for (const [y, a, rz] of [[-ua * 0.25, 0.4, 0.6], [-ua * 0.55, 1.4, -0.5], [-ua * 0.8, -0.5, 0.4]]) eye(sh, Math.sin(a * s) * d.ur * (1.5 + y / ua * 0.5), y, Math.cos(a * s) * d.ur * (1.5 + y / ua * 0.5), a * s, rz * s, 0.095);
      for (const [y, a, rz] of [[-fa * 0.25, 0.3, -0.5], [-fa * 0.5, 1.5, 0.5], [-fa * 0.75, -0.6, -0.4]]) eye(el, Math.sin(a * s) * d.fr * (1.42 + y / fa * 0.48), y, Math.cos(a * s) * d.fr * (1.42 + y / fa * 0.48), a * s, rz * s, 0.08);
      // screw holes at the shoulder, the elbow and the wrist
      for (const [par, rr, y] of [[sh, d.ur * 1.8, 0.01], [el, d.fr * 1.12, -0.01], [hd, d.fr * 0.95, 0.03]]) { const ho = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 12), X.hole, par, s * rr, y, 0); ho.rotation.z = Math.PI / 2; }
    }
    const claws = { L: this.claw(J.handL, X.claw, X.dark, 1), R: this.claw(J.handR, X.claw, X.dark, -1) };
    // tubes hanging from the waist: two segmented purple, one dark, one thin
    const tubes = [];
    for (const [x, z, len, rad, mat, seg] of [[0.07, 0.07, 0.62, 0.03, X.tube, 1], [-0.06, 0.06, 0.55, 0.028, X.tube, 1], [0.0, 0.09, 0.7, 0.022, X.tubeD, 0], [-0.1, 0.02, 0.5, 0.018, X.tubeD, 0]]) {
      const g = grp(J.hips, x, -0.08, z);
      const cv = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(x * 0.4, -len * 0.35, 0.05), V3(-x * 0.3, -len * 0.7, 0.02), V3(x * 0.2, -len, -0.04)]);
      mesh(new THREE.TubeGeometry(cv, 18, rad, 8, false), mat, g);
      if (seg) for (let i = 1; i < 9; i++) { const u = i / 9, p = cv.getPointAt(u), tg = cv.getTangentAt(u); const ring = mesh(new THREE.TorusGeometry(rad * 1.05, rad * 0.3, 5, 12), X.hole, g, p.x, p.y, p.z); ring.quaternion.setFromUnitVectors(V3(0, 0, 1), tg); }
      tubes.push(g);
    }
    hum.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); for (const e of eyes) e.userData.dyn = true; weldStand(hum.root);
    // a big Stand: the whole body scaled up, lifted so its lowest claw stays where it was
    const GS = 1.32, baseY = -0.22 + 0.334 * (GS - 1);
    const root = new THREE.Group(); root.add(hum.root); hum.root.scale.setScalar(GS); hum.root.position.y = baseY;
    return { root, hum, j: J, M, X, eyes, claws, tubes, baseY, kit: 'gd', kind: 'gd', side: 1, preview: { s: 0.66, y: 0.1 }, idle(t, dt) { GDM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 walking on its hands · 1 claw swipe · 2 scuttle · 3 gripping a face · 4 letting the haze out
     5 eyes open (Body Heat) · 6 rearing up · 7 claws into the ground */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    const s = m.side || 1, mir = P => Pose3.mir(P, s);
    // how fast it is moving: from where its root went since the last frame
    const rp = m.root.position; if (!m._lp) m._lp = rp.clone();
    const sp = Math.hypot(rp.x - m._lp.x, rp.z - m._lp.z) / Math.max(dt, 1 / 120); m._lp.copy(rp);
    m._spd = damp(m._spd || 0, Math.min(sp, 12), 6, dt);
    const w = (m._w = (m._w || 0) + dt * (3 + m._spd * 1.6)), a = Math.min(1, m._spd / 4) * 0.5;
    let P, rate = 14, curl = 0;
    switch (act) {
      case 1: P = mir({ spine: [0.32, -0.35, 0], head: [-0.25, 0.3, 0], shR: [-1.9, -0.3, -0.5], elR: [-0.15], handR: [-0.4, 0, 0], shL: [-0.5, 0, 0.25], elL: [-0.4], handL: [0.5, 0, 0] }); rate = 26; curl = 0.4; break;
      case 2: { const q = Math.sin(t * 24) * 0.7; P = { spine: [0.85, 0, 0], head: [-0.75, 0, 0], shL: [-0.9 + q, 0, 0.2], elL: [-0.3], handL: [0.6, 0, 0], shR: [-0.9 - q, 0, -0.2], elR: [-0.3], handR: [0.6, 0, 0] }; rate = 30; break; }
      case 3: P = { spine: [0.45, 0, 0], head: [-0.4, 0, 0], shR: [-1.95, 0, -0.05], elR: [-0.2], handR: [-0.3, 0, 0], shL: [-0.55, 0, 0.25], elL: [-0.3], handL: [0.5, 0, 0] }; rate = 22; curl = 1; break;
      case 4: P = { spine: [-0.18, 0, 0], head: [-0.45, 0, 0], shL: [-0.5, 0, 1.05], elL: [-0.4], handL: [0, 0, 0.3], shR: [-0.5, 0, -1.05], elR: [-0.4], handR: [0, 0, -0.3] }; rate = 10; curl = -0.3; break;
      case 5: P = { spine: [0.25, Math.sin(t * 2.6) * 0.35, 0], head: [-0.35, Math.sin(t * 2.6 + 0.6) * 0.45, 0], shL: [-0.5, 0, 0.25], elL: [-0.35], handL: [0.5, 0, 0], shR: [-0.5, 0, -0.25], elR: [-0.35], handR: [0.5, 0, 0] }; rate = 10; break;
      case 6: P = { spine: [-0.32, 0, 0], head: [-0.5, 0, 0], shL: [-2.75, 0, 0.35], elL: [-0.3], shR: [-2.75, 0, -0.35], elR: [-0.3] }; rate = 12; curl = -0.4; break;
      case 7: P = { spine: [1.0, 0, 0], head: [-0.8, 0, 0], shL: [-1.1, 0, 0.3], elL: [-0.1], handL: [0.9, 0, 0], shR: [-1.1, 0, -0.3], elR: [-0.1], handR: [0.9, 0, 0] }; rate = 34; curl = 0.6; break;
      default: P = { spine: [0.55, 0, 0], head: [-0.5, 0, 0], shL: [-0.85 + Math.sin(w) * a, 0, 0.28], elL: [-0.12 - Math.max(0, Math.sin(w)) * a], handL: [0.75, 0, 0], shR: [-0.85 - Math.sin(w) * a, 0, -0.28], elR: [-0.12 - Math.max(0, -Math.sin(w)) * a], handR: [0.75, 0, 0] };
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
    // a slow heave while it waits, a bob as it walks
    if (act === 0) m.hum.root.position.y = m.baseY + Math.sin(t * 1.7) * 0.02 + Math.abs(Math.sin(w)) * a * 0.06;
    else m.hum.root.position.y = damp(m.hum.root.position.y, m.baseY, 10, dt);
    // claws: open on the ground, closed round a face
    const c = m._curl = damp(m._curl || 0, curl, 12, dt);
    for (const k of ['L', 'R']) for (const F of m.claws[k]) { F.f.rotation.x = F.base - c * 0.35; F.j.rotation.x = -c * 0.9; }
    // the tubes sway
    for (let i = 0; i < m.tubes.length; i++) { const g = m.tubes[i]; g.rotation.x = Math.sin(t * 1.9 + i * 1.3) * 0.12 - m._spd * 0.03; g.rotation.z = Math.sin(t * 1.4 + i * 2.1) * 0.1; }
    // its eyes: dim, brighter with the haze out, blazing when it uses a power
    const want = (m.glowT || 0) > t ? 1.4 : m.gasOn || (m === StandCtl.model && GAS.on) ? 0.6 : 0.12;
    m.X.eye.emissiveIntensity = damp(m.X.eye.emissiveIntensity, want, 6, dt);
  }
};

/* ---------------- the kit ---------------- */
const GDK = {
  act: 0, actT: 0, side: 1, grip: null, ult: null, spot: null, spotYaw: 0, heatT: 0, told: {},
  keys: [['M1', 'Claw'], ['1', 'Aging Gas'], ['2', 'Direct Grip'], ['3', 'Body Heat'], ['4', 'Wither'], ['R', 'Return']],
  ckeys: [],
  reset() { if (this.grip) this.endGrip(); this.ult = null; this.act = 0; this.actT = 0; this.spot = null; },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    return [
      ['M1', 'Claw', cd.gdm, 0.5],
      ['1', GAS.on ? (GAS.linger ? 'Aging Gas · lingering' : `Aging Gas · ${Math.max(0, Math.ceil(GAS.last - GAS.t))}s · 1 to stop`) : 'Aging Gas', GAS.on ? 0 : cd.gdg, 20],
      ['2', 'Direct Grip', this.grip ? 0 : cd.gdp, 14],
      ['3', this.heatT > 0 ? `Body Heat · ${Math.ceil(this.heatT)}s` : 'Body Heat', this.heatT > 0 ? 0 : cd.gdh, 16],
      ['4', GAS.thickT > 0 ? `Wither · ${Math.ceil(GAS.thickT)}s` : 'Wither', GAS.thickT > 0 || this.ult ? 0 : cd.gdw, 50]];
  },
  busy() { return !!(this.grip || this.ult); },
  tell(k, s, ms = 3200) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.gdm || 0) <= 0 && !this.busy()) this.claw();
    if (Input.pressed('Ability1')) {
      if (this.busy()) Sfx.deny();
      else if (GAS.on && !GAS.linger) this.gasOff();
      else if (!GAS.on && (cd.gdg || 0) <= 0) this.gasOn();
      else Sfx.deny();
    }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.gdp || 0) <= 0) this.startGrip(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (!this.busy() && (cd.gdh || 0) <= 0) this.bodyHeat(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && (cd.gdw || 0) <= 0 && !GAS.linger) this.startUlt(); else Sfx.deny(); }
  },
  tick(dt) {
    if (this.grip) this.tickGrip(dt);
    if (this.ult) this.tickUlt(dt);
    StandCtl.act = this.grip ? this.grip.act : this.ult ? this.ult.act : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.heatT > 0) this.heatT -= dt;
    if (!StandCtl.summoned && this.busy()) this.reset();
  },
  casing() { },
  /* i-frames: the grip, Wither's slam, and letting the haze out or opening its eyes */
  iframes() { return !!(this.grip || this.ult || (this.actT > 0 && (this.act === 4 || this.act === 5))); },
  onDamage(d, from) { if (this.iframes()) { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; } return d; },
  preMove() { if (this.grip || this.ult) { Player.vel.x = 0; Player.vel.z = 0; } },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    if (this.spot) {
      let k = 1 - Math.exp(-24 * dt); if (m.root.position.distanceTo(this.spot) > 6) k = 1;
      m.root.position.lerp(this.spot, k); m.root.rotation.y = this.spotYaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
      return;
    }
    if (this.act === 1) { const FS = standFrontSpot(Player.pos, S.fwd()); m.root.position.lerp(FS.p, 1 - Math.exp(-22 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; GDM.pose(m, act, t, dt); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, S.act !== 0, S.act, S.t); },
  /* aging straight from its hands */
  ageHit(x, n) {
    if (!x || x.dead || !(n > 0)) return;
    if (G3.isP(x)) { PT.send(x, { gda: +n.toFixed(1) }); return; }
    const A = AGE.of(x); A.v = Math.min(100, A.v + n); A.by = 'me';
    if (x.remote) A.q = (A.q || 0) + n;
    else if (A.v >= 100) AGE.wither(x);
  },
  /* ---- M1 ---- */
  claw() {
    StandCtl.cd.gdm = 0.5; this.act = 1; this.actT = 0.3; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 1400, sweep: -700, q: 2, gain: 0.28, dur: 0.14 });
    const f = StandCtl.fwd(), xs = G3.cone(3.4, 0.5).slice(0, 2);
    for (const x of xs) { G3.hurt(x, 20, { stun: 0.25, force: 4, dir: f.clone() }); this.ageHit(x, 5); Sfx.punch(x.pos); FX.particles(G3.chest(x), 4, FX.geo.spark, FX.mat('#cbb6ff', true), 3, 0.25, 0); }
    if (xs.length) Player.kick -= 0.015;
    StandCtl.noise();
  },
  /* ---- 1: Aging Gas ---- */
  gasOn() {
    GAS.start(false); this.act = 4; this.actT = 0.9;
    GDX.glow(StandCtl.model, 1.4);
    Sfx.noise({ type: 'lowpass', freq: 520, sweep: -260, q: 0.7, gain: 0.32, dur: 1.4 });
    Sfx.noise({ type: 'highpass', freq: 3200, q: 0.5, gain: 0.07, dur: 1.6 });
    FX.text(Player.pos.clone().add(V3(0, 2.3, 0)).addScaledVector(StandCtl.fwd(), 1.4), 'THE GRATEFUL DEAD', '#cbb6ff', 0.36, 1.2);
    this.tell('gas', "Aging Gas: everyone in the haze grows old, faster the hotter they are. You don't. Press 1 again to stop it.");
  },
  gasOff() { GAS.stop(); Sfx.tone({ freq: 300, to: 160, type: 'sine', gain: 0.04, dur: 0.4 }); },
  /* ---- 2: Direct Grip ---- */
  startGrip() {
    StandCtl.cd.gdp = 14;
    const m = StandCtl.model, f = StandCtl.fwd(), p = (m ? m.root.position.clone() : Player.pos.clone());
    p.y = Player.pos.y;
    this.grip = { ph: 'go', t: 0, p, f: f.clone(), x: null, d: 0, act: 2, acc: 0 };
    Sfx.noise({ type: 'bandpass', freq: 900, sweep: 600, q: 1.2, gain: 0.25, dur: 0.3 });
  },
  tickGrip(dt) {
    const G = this.grip; G.t += dt;
    if (G.ph === 'go') {
      const st = 17 * dt; G.p.addScaledVector(G.f, st); G.d += st;
      const fl = floorUnder(G.p.clone().add(V3(0, 1.2, 0))); if (Number.isFinite(fl)) G.p.y = fl;
      this.spot = G.p.clone(); this.spotYaw = Math.atan2(G.f.x, G.f.z);
      if (Math.random() < dt * 20) FX.particles(G.p.clone().add(V3(0, 0.05, 0)), 1, FX.geo.chunk, FX.mat('#b9b2a4'), 1.5, 0.4);
      const hit = G3.all().find(x => !x.dead && Math.hypot(x.pos.x - G.p.x, x.pos.z - G.p.z) < 1.3 && Math.abs(x.pos.y - G.p.y) < 1.8);
      if (hit) {
        G.ph = 'hold'; G.t = 0; G.x = hit; G.act = 3; G3.stun(hit, 3.2);
        Sfx.punch(hit.pos); FX.text(G3.head(hit).add(V3(0, 0.5, 0)), 'DIRECT GRIP', '#cbb6ff', 0.38, 1.2); GDX.glow(StandCtl.model, 3);
        this.tell('grip', "Direct Grip: they age in seconds. Hotter targets age even faster.", 2600);
        return;
      }
      if (G.d > 10 || G3.wall(G.p.clone().add(V3(0, 0.8, 0)), G.f, 1.0) < 0.9) { G.ph = 'back'; G.t = 0; StandCtl.cd.gdp = 5; }
      return;
    }
    if (G.ph === 'back') {
      const to = Player.pos.clone().sub(G.p); to.y = 0; const L = to.length();
      if (L < 1.2 || G.t > 1.2) { this.grip = null; this.spot = null; return; }
      G.p.addScaledVector(to.normalize(), Math.min(L, 20 * dt)); G.p.y = Player.pos.y;
      this.spot = G.p.clone(); this.spotYaw = Math.atan2(to.x, to.z); G.act = 2;
      return;
    }
    const x = G.x;
    if (!x || x.dead || G.t > 2.6 || x.pos.distanceTo(Player.pos) > 16) { this.endGrip(); return; }
    const hp = G.p.clone().addScaledVector(G.f, 0.95); hp.y = G.p.y + 0.15;
    G3.hold(x, hp, Math.atan2(-G.f.x, -G.f.z), 0.6, 'choke');
    this.spot = G.p.clone(); this.spotYaw = Math.atan2(G.f.x, G.f.z);
    G.acc += dt;
    if (G.acc >= 0.25) { const n = (G3.isP(x) ? 24 : 42) * G.acc * Math.max(1, AGE.heatOf(x)); G.acc = 0; this.ageHit(x, n); GDX.wisp(G3.head(x)); }
  },
  endGrip() {
    const G = this.grip; this.grip = null; this.spot = null;
    if (G && G.x && !G.x.dead && G.ph === 'hold') G3.release(G.x, { stun: 1.0 });
  },
  /* ---- 3: Body Heat ---- */
  bodyHeat() {
    StandCtl.cd.gdh = 16; this.act = 5; this.actT = 0.7; this.heatT = 8; GDX.glow(StandCtl.model, 1.2);
    Sfx.tone({ freq: 90, to: 140, type: 'sawtooth', gain: 0.05, dur: 0.6 });
    let n = 0;
    if (GAS.on) {
      const c = GAS.cloud();
      for (const x of G3.all()) {
        if (x.dead || !AGE.inside(x.pos, c)) continue; n++;
        if (G3.isP(x)) PT.send(x, { gdh: 8 });
        else { AGE.of(x).fever = performance.now() + 8000; if (x.remote) SX.run(x, 'gdh', { s: 8 }); }
      }
    }
    this.tell('heat', GAS.on ? "Body Heat: you see everyone's heat and age through walls, and everyone in your haze runs hot." : "Body Heat: you see everyone's heat and age through walls. Use it inside your haze to make them run hot too.");
    if (n) FX.text(Player.pos.clone().add(V3(0, 2.3, 0)), 'FEVER x' + n, '#ff9a3c', 0.34, 1.1);
  },
  /* ---- 4: Wither ---- */
  startUlt() {
    StandCtl.cd.gdw = 50;
    const f = StandCtl.fwd(), p = Player.pos.clone().addScaledVector(f, 1.6);
    this.ult = { ph: 'rear', t: 0, act: 6, p, f };
    this.spot = p; this.spotYaw = Math.atan2(f.x, f.z);
    GDX.glow(StandCtl.model, 2.2);
    Sfx.tone({ freq: 70, to: 40, type: 'sawtooth', gain: 0.07, dur: 1.0 });
  },
  tickUlt(dt) {
    const U = this.ult; U.t += dt;
    if (U.ph === 'rear' && U.t > 0.7) {
      U.ph = 'slam'; U.act = 7; U.t = 0;
      if (!GAS.on) GAS.start(true); else GAS.r = Math.max(GAS.r, GD_R * 0.8);
      GAS.thickT = 8; GAS.last = Math.max(GAS.last, GAS.t + 9.5);
      const g = U.p.clone(), fl = floorUnder(g.clone().add(V3(0, 1, 0))); if (Number.isFinite(fl)) g.y = fl;
      this.slamFx(g);
      if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'gdw', p: [+g.x.toFixed(2), +g.y.toFixed(2), +g.z.toFixed(2)] });
      Player.kick -= 0.05;
      this.tell('ult', 'Wither: the haze turns thick for 8 seconds, then surges. Anyone who reaches 100 withers away.', 2800);
    }
    if (U.ph === 'slam' && U.t > 0.6) { this.ult = null; this.spot = null; }
  },
  slamFx(g) {
    FX.ring(g.clone().add(V3(0, 0.05, 0)), '#6d4bb4', 6, 0.6); FX.ring(g.clone().add(V3(0, 0.1, 0)), '#cbb6ff', 12, 0.9);
    FX.particles(g.clone().add(V3(0, 0.2, 0)), 14, FX.geo.chunk, FX.mat('#9d8fb3'), 4, 0.7);
    if (Sfx.boom) Sfx.boom(g);
    FX.text(g.clone().add(V3(0, 2.4, 0)), 'WITHER', '#cbb6ff', 0.5, 1.4);
  },
  /* the end of Wither: one last surge of age through the haze */
  pulse() {
    const c = GAS.cloud();
    for (const x of G3.all()) if (!x.dead && AGE.inside(x.pos, c)) this.ageHit(x, 15);
    FX.ring(GAS.p.clone().add(V3(0, 0.3, 0)), '#cbb6ff', GAS.r, 0.8);
    Sfx.noise({ type: 'lowpass', freq: 380, sweep: -200, q: 0.6, gain: 0.3, dur: 0.9 });
  }
};
Object.assign(KITS, { gd: GDK });

/* ---------------- wiring ---------------- */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'gd9') return GDM.model(standId, skinId); return mk0(standId, skinId); };
  // every frame: age makes me slower and weaker for the whole frame; then the haze, the effects and the meters
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const M = AGE.me, on = M.v > 0.5 && !Player.downed;
    let s0, d0, s1, d1;
    if (on) { const k = M.v / 100; s0 = Player.speedMul; d0 = Player.dmgMul; s1 = Player.speedMul = s0 * (1 - 0.55 * k) * (M.inThick ? 0.6 : 1); d1 = Player.dmgMul = d0 * (1 - 0.5 * k); }
    let r;
    try { r = gf0.apply(this, arguments); }
    finally { if (on) { if (Player.speedMul === s1) Player.speedMul = s0; if (Player.dmgMul === d1) Player.dmgMul = d0; } }
    try { GAS.tick(dt); AGE.tick(dt); GasFX.update(dt); GDX.tick(dt); AgeUI.update(dt); HeatUI.update(); } catch (e) { console.warn('gdead', e); }
    return r;
  };
  // an old back: the camera sits lower and looks a little down
  const pu0 = Player.update;
  Player.update = function (dt) {
    const r = pu0.apply(this, arguments);
    const v = AGE.me.v; if (v > 1 && !this.downed && !this.camLock) { const h = smooth(v / 100); R.camera.position.y -= h * 0.3; R.camera.rotateX(-h * 0.1); }
    return r;
  };
  // getting hit or hitting someone heats you up
  const pd0 = Player.damage;
  Player.damage = function (d) {
    AGE.me.hotT = performance.now();
    if (AGE._atk > 0 && d > 0) { const a = [...arguments]; a[0] = d * (1 - 0.5 * AGE._atk); return pd0.apply(this, a); }   // an aged NPC hits softer
    return pd0.apply(this, arguments);
  };
  if (SK.onDealt) { const od0 = SK.onDealt; SK.onDealt = function () { AGE.me.hotT = performance.now(); return od0.apply(this, arguments); }; }
  const prs0 = Player.reset;
  Player.reset = function () { const r = prs0.apply(this, arguments); AGE.me.v = 0; AGE.me.dying = false; AGE.me.by = null; return r; };
  const clr0 = SK.clear;
  SK.clear = function () { GDK.reset(); return clr0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'gd') {
      if (GDK.grip) s = GDK.grip.ph === 'hold' ? 'DIRECT GRIP' : 'DIRECT GRIP · scuttling';
      else if (GDK.ult) s = 'WITHER';
      else if (GAS.thickT > 0) s = 'WITHER · the haze is thick';
      else if (GDK.heatT > 0) s = 'BODY HEAT · everyone through walls';
      else if (GAS.on) s = GAS.linger ? 'YOUR HAZE LINGERS' : 'AGING GAS · 1 to stop';
    }
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) {
      const S = StandCtl, d = S.def();
      if (d && d.kit === 'gd') { this.a0 = S.summoned ? (S.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  // NPCs: age makes them slower and weaker while they move, then it shows on them
  const esp0 = ES.pre;
  ES.pre = function (e, x, dt) {
    const r = esp0.apply(this, arguments);
    const A = e._age;
    AGE._atk = 0;
    if (A && A.v > 0.5 && !e.remote && !e.dead) {
      const k = A.v / 100; e._agS = [e.speedMul];
      e.speedMul = (e.speedMul || 1) * (1 - 0.55 * k) * (A.thick > performance.now() ? 0.6 : 1);
      AGE._atk = k;   // anything it hits me with during its update is weaker
    }
    return r;
  };
  const esa0 = ES.after;
  ES.after = function (e, x, dt) {
    AGE._atk = 0;
    if (e._agS) { e.speedMul = e._agS[0]; e._agS = null; }
    const r = esa0.apply(this, arguments);
    if (e.hum && (e._age || e.hum._ag0) && !e.isPlayer) {
      const k = e._withered ? 1 : e._age ? e._age.v / 100 : 0;
      AgeVis.look(e.hum, k);
      if (!e.dead && k > 0) AgeVis.posture(e.hum, k); else if (k <= 0) AgeVis.unshrink(e.hum);
    }
    return r;
  };
  // what is happening to me, for everyone else's screen: my age and heat, my haze
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this);
    if (AGE.me.v >= 1) { X.ag = Math.round(AGE.me.v); X.ht = +AGE.heatMe().toFixed(1); }
    if (GAS.on) X.gd = [+GAS.p.x.toFixed(1), +GAS.p.y.toFixed(1), +GAS.p.z.toFixed(1), +GAS.r.toFixed(1), GAS.thickT > 0 ? 1 : 0];
    return X;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const X = this.X || {}, ag = clamp(+X.ag || 0, 0, 100);
    if (this.hum && (ag > 0 || this.hum._ag0)) { AgeVis.look(this.hum, ag / 100); if (ag > 0 && this.st === 0) AgeVis.posture(this.hum, ag / 100); else AgeVis.unshrink(this.hum); }
    const g = X.gd;
    if (Array.isArray(g) && g.length >= 4 && g.slice(0, 4).every(Number.isFinite)) {
      let c = AGE.clouds.get(this.peer); if (!c) { c = { p: V3(), r: 0, thick: 0, by: this.peer, seen: 0 }; AGE.clouds.set(this.peer, c); }
      c.p.set(g[0], g[1], g[2]); c.r = clamp(g[3], 0, GD_R + 1); c.thick = g[4] ? 1 : 0; c.seen = performance.now();
      if (this.stand) this.stand.gasOn = true;
    } else if (this.stand) this.stand.gasOn = false;
    return r;
  };
  // messages for me: age from a claw or a grip, a fever from Body Heat
  if (typeof PHold !== 'undefined') {
    const on0 = PHold.on;
    PHold.on = function (m, d) {
      const r = on0.apply(this, arguments);
      if (SK.iframed && SK.iframed()) return r;
      if (+d.gda > 0) AGE.addMe(clamp(+d.gda, 0, 40), m.peer);
      if (+d.gdh > 0) AGE.me.fever = performance.now() + clamp(+d.gdh, 0, 10) * 1000;
      return r;
    };
  }
  // the owner of a person applies a teammate's grip and fever
  if (typeof SX !== 'undefined') {
    const sxa0 = SX.apply;
    SX.apply = function (e, op, g, by) {
      if (op === 'gda') { if (!e.dead && !e.remote) { const A = AGE.of(e); A.v = Math.min(100, A.v + clamp(+g.n || 0, 0, 40)); A.by = by; } return; }
      if (op === 'gdh') { if (!e.dead && !e.remote) AGE.of(e).fever = performance.now() + clamp(+g.s || 0, 0, 10) * 1000; return; }
      return sxa0.apply(this, arguments);
    };
  }
  if (typeof Coop !== 'undefined') {
    const ofx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'gdw') {
        if (m.sameTab || !this.live() || !Array.isArray(d.p) || d.p.length !== 3 || !d.p.every(Number.isFinite)) return;
        const p = V3(d.p[0], d.p[1], d.p[2]); if (p.distanceTo(Player.pos) < 150) GDK.slamFx(p);
        return;
      }
      return ofx0.apply(this, arguments);
    };
  }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { GAS.stop(); AGE.clear(); GasFX.clear(); GDX.clear(); AgeUI.clear(); HeatUI.clear(); } catch (e) { } return owx0.apply(this, arguments); };
}
