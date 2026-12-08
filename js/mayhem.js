'use strict';
/* =========================================================
   mayhem.js — Oahu free roam extras
   - DeathCam: when you're wasted the camera pulls out to third
     person and you watch your own body ragdoll (or Crush carry it off).
     Other players who go down ragdoll on your screen too.
   - Boom: C4 charges and pipe bombs. Buy them in the hub shop or
     at Kimo's Demolition on Pier 38.
       G  throw a C4 charge, or plant it on whoever or whatever is in front of you
       X  set off every charge you have out
       B  throw a pipe bomb (three-second fuse, it bounces)
     Charges stick to people, cars, walls and other players.
   - Fear: hit someone with your Stand up close and they (and anyone
     watching) are terrified of you for a while.
   - Icons for the map and HUD (drawn paths, never emoji).
   ========================================================= */

/* ---------------- icons ---------------- */
Object.assign(Icon.P, {
  people: [['M9 11.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z', 'f'], ['M2.8 19.6c.4-3.6 3-5.8 6.2-5.8s5.8 2.2 6.2 5.8z', 'f'], ['M16.6 10.4a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z', 'f'], ['M16.4 13.2c2.8 0 4.7 2 5 5.2h-4.6c-.3-2-1.1-3.6-2.4-4.8.6-.3 1.3-.4 2-.4z', 'f']],
  bed: [['M3 18.6V7.4M3 14.4h18v4.2M21 14.4v-2.1a2.3 2.3 0 0 0-2.3-2.3h-8.2v4.4', 's'], ['M5.2 12.2a1.9 1.9 0 1 0 3.8 0 1.9 1.9 0 0 0-3.8 0z', 'f']],
  anchor: [['M12 7.4v13.2M8.6 10.2h6.8M4.6 13.6c.4 4 3.6 7 7.4 7s7-3 7.4-7M3.2 15.2l1.4-2.4 2.4 1.4M20.8 15.2l-1.4-2.4-2.4 1.4', 's'], ['M12 7.4a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2z', 's']],
  fountain: [['M3.5 15.4h17l-1.6 4.6H5.1z', 'f'], ['M12 15.4V7.2M12 7.2c-2.5-2.5-5.5-1.8-6.6 1.8M12 7.2c2.5-2.5 5.5-1.8 6.6 1.8', 's'], ['M12 2.4c.9 1.2 1.6 2.1 1.6 3a1.6 1.6 0 0 1-3.2 0c0-.9.7-1.8 1.6-3z', 'f']],
  lighthouse: [['M9.4 8.6h5.2l1.4 12H8z', 'f'], ['M9.2 4.6L12 2.4l2.8 2.2z', 'f'], ['M9.8 4.6h4.4v3.4H9.8zM16.8 5.2l4.2-1.5M16.8 7.4l4.2 1.5M7.2 5.2L3 3.7M7.2 7.4L3 8.9', 's']],
  umbrella: [['M3 11.6a9 8 0 0 1 18 0c-1.5-1.2-3-1.2-4.5 0-1.5-1.2-3-1.2-4.5 0-1.5-1.2-3-1.2-4.5 0-1.5-1.2-3-1.2-4.5 0z', 'f'], ['M12 11.6v7.2a1.8 1.8 0 0 1-3.6 0M12 3.4v-1', 's']],
  shark: [['M6 15.4c1.6-4.4 4.6-9.2 9.6-11-1.2 3.4-1.4 7.4-.2 11z', 'f'], ['M2.5 18.6c1.6-1.4 3.2-1.4 4.8 0s3.2 1.4 4.8 0 3.2-1.4 4.8 0 3.2 1.4 4.8 0', 's']],
  c4: [['M3.6 9.8h16.8v8.4H3.6zM9.2 9.8v8.4M14.8 9.8v8.4M12 9.8c0-3 2.4-5.4 5.4-5.4h1', 's'], ['M19.6 2.8a1.5 1.5 0 1 0 .01 0z', 'f']],
  bomb: [['M5 9.6h12.2v6.8H5z', 'f'], ['M3.4 8.6h1.6v8.8H3.4zM17.2 8.6h1.6v8.8h-1.6z', 'f'], ['M18.8 13c1.8 0 2.4-1.6 2.2-3.4M21 6.2l.6-1.6M22 8.2l1.4-.4M19.6 6l-.6-1.6', 's']]
});

/* ---------------- shop items ---------------- */
Object.assign(ITEMS, {
  c4: { name: 'C4 Charge', type: 'Consumable', slot: 'Throwable', stack: 10, price: 1500, cat: 'gear', desc: 'Sticks to people, cars, walls and other players. In Oahu: G throws one (or plants it on whoever is right in front of you), X sets off every charge you have out.' },
  pipebomb: { name: 'Pipe Bomb', type: 'Consumable', slot: 'Throwable', stack: 10, price: 900, cat: 'gear', desc: 'A three-second fuse and a big bang. In Oahu: B throws one. It bounces off walls, so you can bank it round corners.' }
});
SOON.gear = ['Smoke and flashbangs', 'More throwables are coming in a future update.'];
(function patchIcons() {
  const base = drawIcon;
  drawIcon = function (id, c) {
    if (id !== 'c4' && id !== 'pipebomb') return base(id, c);
    const g = c.getContext('2d'), w = c.width, hh = c.height;
    g.clearRect(0, 0, w, hh);
    g.save(); g.translate(w / 2, hh / 2); const s = Math.min(w / 120, hh / 70) * 1.1; g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    const rect = (x, y, ww, h2, col) => { g.fillStyle = col; g.fillRect(x, y, ww, h2); };
    if (id === 'c4') {
      rect(-40, -12, 80, 30, '#cdbd8c'); g.strokeStyle = '#a08f5e'; g.lineWidth = 2; for (const x of [-13, 13]) { g.beginPath(); g.moveTo(x, -12); g.lineTo(x, 18); g.stroke(); }
      rect(-40, -2, 80, 6, '#3a3a3a');
      rect(-16, -24, 30, 14, '#2b2d31'); rect(-12, -21, 16, 8, '#7bd16b');
      g.fillStyle = '#ff3a2a'; g.beginPath(); g.arc(9, -17, 3, 0, TAU); g.fill();
      g.strokeStyle = '#d83a2a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(14, -18); g.bezierCurveTo(30, -30, 40, -20, 38, -12); g.stroke();
      g.strokeStyle = '#3a6ad8'; g.beginPath(); g.moveTo(14, -14); g.bezierCurveTo(26, -24, 34, -14, 30, -12); g.stroke();
    } else {
      rect(-36, -11, 66, 22, '#8a9096'); rect(-36, -11, 66, 5, '#a7adb3');
      rect(-44, -14, 9, 28, '#5d6268'); rect(29, -14, 9, 28, '#5d6268');
      g.strokeStyle = '#d8c89a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(38, 0); g.bezierCurveTo(48, 0, 50, -12, 46, -20); g.stroke();
      g.fillStyle = '#ffd36b'; g.beginPath(); g.arc(46, -22, 4, 0, TAU); g.fill(); g.fillStyle = '#ff8a2a'; g.beginPath(); g.arc(46, -22, 2, 0, TAU); g.fill();
    }
    g.restore();
  };
})();

/* ---------------- the death camera ---------------- */
const DeathCam = {
  on: null, falls: [],
  start() {
    if (this.on || Game.mode !== OpenWorld) return;
    if (typeof StreetLife !== 'undefined' && StreetLife.tum) return;   // already tumbling: that has its own chase cam
    const crush = typeof Sea !== 'undefined' && Sea.crushKill, P = Player.pos;
    const hum = makePlayerAvatar(Save.data.ap || DEFAULT_AP, {});
    hum.root.traverse(m => { if (m.isMesh) m.castShadow = true; });
    R.scene.add(hum.root);
    hum.root.position.set(P.x, P.y, P.z); hum.root.rotation.y = Player.yaw + Math.PI;
    const D = { hum, t: 0, acc: 0, crush, rag: null, camP: R.camera.position.clone(), yaw: Player.yaw + 0.6, focus: V3(P.x, P.y + 0.8, P.z) };
    if (crush) hum.set({ shL: [-2.4, 0, 0.6], shR: [-2.1, 0, -0.5], elL: [-0.6], elR: [-0.4], hipL: [-0.5], hipR: [0.3], kneeL: [0.7], kneeR: [0.4] });
    else {
      hum.set({ shL: [-0.3, 0, 0.25], shR: [-0.2, 0, -0.25], hipL: [-0.1], hipR: [0.1], kneeL: [0.2], kneeR: [0.1] });
      hum.root.updateMatrixWorld(true);
      const from = Player._hitFrom, imp = V3(rand(-1, 1), 0, rand(-1, 1));
      if (from && performance.now() - Player._hitAt < 1500) { imp.set(P.x - from.x, 0, P.z - from.z); if (imp.lengthSq() < 1e-4) imp.set(0, 0, 1); imp.normalize().multiplyScalar(3.4); }
      imp.y = 1.1;
      const v = Player.vel.clone(); v.y = Math.max(v.y, -6);
      const rag = new Ragdoll(hum, imp, v, 'chest');
      rag.damp = 0.995; rag.slide = 0.35;
      D.rag = rag;
    }
    Player.camLock = true; R.vmOn = false; Player.holster(true);
    HUD.show({ vitals: false, ammo: false, hotbar: false, xhair: false, stand: false });
    if (this._chip) this._chip.style.display = 'none';
    this.on = D;
  },
  end() {
    const D = this.on; if (!D) return; this.on = null;
    if (D.hum.root.parent) D.hum.root.parent.remove(D.hum.root); if (D.hum.dispose) D.hum.dispose();
    if (D.crush && typeof Sea !== 'undefined') Sea.endFeast();
    if (Game.mode !== OpenWorld) Player.camLock = false;
  },
  /* bodies that land in water float face down */
  float(rag) {
    if (typeof Sea === 'undefined') return;
    for (const k of rag.keys) {
      const p = rag.P[k], s = Sea.surfaceAt(p.x, p.z); if (s == null || p.y > s - 0.2) continue;
      const q = rag.prev[k];
      p.y += (s - 0.2 - p.y) * 0.12; q.y = lerp(q.y, p.y, 0.25); q.x = lerp(q.x, p.x, 0.04); q.z = lerp(q.z, p.z, 0.04);
    }
  },
  stepRag(R0, dt) {
    const W = World.cur, pel = R0.rag.P.pelvis;
    R0.acc += dt;
    W._q = W.grid.near(pel.x, pel.z, 3);
    try { let n = 0; while (R0.acc >= 1 / 60 && n < 4) { R0.acc -= 1 / 60; R0.rag.step(1 / 60); this.float(R0.rag); n++; } } finally { W._q = null; }
    R0.rag.apply();
  },
  /* keep the camera out of walls: walk out from the body and stop before the first box */
  clip(from, to) {
    const W = World.cur, d = to.clone().sub(from), L = d.length(); if (L < 0.01) return to;
    d.multiplyScalar(1 / L); let ok = from.clone();
    for (let s = 0.3; s <= L; s += 0.3) {
      const p = from.clone().addScaledVector(d, s);
      let hit = false; for (const b of W.grid.near(p.x, p.z, 0.4)) if (p.x > b.min.x - 0.25 && p.x < b.max.x + 0.25 && p.y > b.min.y - 0.25 && p.y < b.max.y + 0.25 && p.z > b.min.z - 0.25 && p.z < b.max.z + 0.25) { hit = true; break; }
      if (hit) return ok; ok = p;
    }
    return to;
  },
  update(dt) {
    const D = this.on;
    if (D) {
      if (!Player.downed || Game.mode !== OpenWorld) this.end();
      else {
        D.t += dt;
        let f;
        if (D.crush) { Sea.feastTick(dt, D.hum, D.t); f = D.hum.root.position.clone(); f.y = Math.max(f.y, SEA_Y - 0.5); }
        else { this.stepRag(D, dt); f = D.rag.P.pelvis.clone(); }
        D.focus.lerp(f, 1 - Math.exp(-8 * dt));
        D.yaw += dt * 0.32;
        const dist = D.crush ? 8.5 : 3.6 + Math.min(1.8, D.t * 0.6), hgt = D.crush ? 3.4 : 1.5 + Math.min(1.4, D.t * 0.45);
        let want = V3(D.focus.x + Math.sin(D.yaw) * dist, D.focus.y + hgt, D.focus.z + Math.cos(D.yaw) * dist);
        const sw = typeof Sea !== 'undefined' ? Sea.surfaceAt(want.x, want.z) : null; if (sw != null) want.y = Math.max(want.y, sw + 0.5);
        want = this.clip(V3(D.focus.x, D.focus.y + 0.5, D.focus.z), want);
        D.camP.lerp(want, 1 - Math.exp(-4 * dt));
        R.camera.position.copy(D.camP); R.camera.lookAt(D.focus.x, D.focus.y + 0.2, D.focus.z);
      }
    }
    for (let i = this.falls.length - 1; i >= 0; i--) {
      const F = this.falls[i]; F.t += dt;
      const gone = !Coop.remotes.has(F.rp.peer) || !F.rp.dn || F.t > 7 || Game.mode !== OpenWorld;
      if (gone) { if (F.hum.root.parent) F.hum.root.parent.remove(F.hum.root); if (F.hum.dispose) F.hum.dispose(); this.falls.splice(i, 1); continue; }
      this.stepRag(F, dt);
    }
  },
  /* someone else went down: their body drops on our screen as well */
  remoteFall(rp) {
    if (!rp.root || rp.pos.distanceTo(R.camera.position) > 140) return;
    const hum = makePlayerAvatar(rp.ap || DEFAULT_AP, {});
    hum.root.traverse(m => { if (m.isMesh) m.castShadow = true; });
    R.scene.add(hum.root);
    hum.root.position.copy(rp.root.position); hum.root.rotation.y = rp.root.rotation.y;
    hum.set({ shL: [-0.3, 0, 0.25], shR: [-0.2, 0, -0.25] }); hum.root.updateMatrixWorld(true);
    const rag = new Ragdoll(hum, V3(rand(-2, 2), 1, rand(-2, 2)), null, 'chest'); rag.damp = 0.995; rag.slide = 0.35;
    this.falls.push({ rp, hum, rag, t: 0, acc: 0 });
  },
  clear() { this.end(); for (const F of this.falls) { if (F.hum.root.parent) F.hum.root.parent.remove(F.hum.root); if (F.hum.dispose) F.hum.dispose(); } this.falls.length = 0; }
};

/* ---------------- C4 and pipe bombs ---------------- */
const BOOM_DEF = {
  c4: { r: 7.5, dmg: 260, pvp: 160 },
  pipebomb: { r: 5.8, dmg: 170, pvp: 110, fuse: 3 }
};
const Boom = {
  list: [], geo: null, mat: null, chipT: 0,
  init() {
    if (this.geo) return;
    this.geo = { c4: new THREE.BoxGeometry(0.2, 0.07, 0.13), det: new THREE.BoxGeometry(0.08, 0.035, 0.06), led: new THREE.SphereGeometry(0.012, 6, 4), wire: new THREE.TorusGeometry(0.035, 0.004, 4, 10, Math.PI),
      pipe: new THREE.CylinderGeometry(0.045, 0.045, 0.24, 10), cap: new THREE.CylinderGeometry(0.055, 0.055, 0.035, 10), fuse: new THREE.CylinderGeometry(0.005, 0.005, 0.08, 4) };
    this.mat = { c4: MAT.std('#cdbd8c', 0.85), det: MAT.std('#2b2d31', 0.5, 0.3), led: MAT.basic('#ff2a1a'), red: MAT.std('#c0392b', 0.6), blue: MAT.std('#2a5fd8', 0.6),
      pipe: MAT.std('#8a9096', 0.35, 0.85), cap: MAT.std('#5d6268', 0.4, 0.8), fuse: MAT.std('#d8c89a', 0.9) };
  },
  model(kind) {
    this.init();
    const g = new THREE.Group(), G = this.geo, M = this.mat, add = (geo, mat, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; g.add(m); return m; };
    if (kind === 'c4') {
      add(G.c4, M.c4, 0, 0, 0); add(G.det, M.det, 0.03, 0.05, 0);
      g.userData.led = add(G.led, M.led, 0.06, 0.07, 0.015);
      add(G.wire, M.red, -0.02, 0.05, 0.02, 0, 0); add(G.wire, M.blue, -0.035, 0.05, -0.02, 0, 0);
    } else {
      add(G.pipe, M.pipe, 0, 0, 0, 0, Math.PI / 2); add(G.cap, M.cap, 0.13, 0, 0, 0, Math.PI / 2); add(G.cap, M.cap, -0.13, 0, 0, 0, Math.PI / 2);
      add(G.fuse, M.fuse, 0.17, 0.02, 0, 0, Math.PI / 3);
    }
    return g;
  },
  count(id) { return (Save.data.items && Save.data.items[id]) || 0; },
  take(id) { const s = Save.data; if (!(s.items[id] > 0)) return false; s.items[id]--; if (!s.items[id]) delete s.items[id]; Save.write(); return true; },
  /* Kimo's stall on Pier 38 */
  shopOpt(id) {
    const it = ITEMS[id], n = this.count(id), full = n >= it.stack;
    if (full) return { id: 'buy' + id, text: `${it.name}: you're carrying the most you can (${it.stack})`, dim: true, fn: () => Sfx.deny() };
    return { id: 'buy' + id, text: `Buy a ${it.name} (${fmtMoney(it.price)}) · you have ${n}`, fn: () => {
      if (!canBuy(id) || !OpenWorld.spend(it.price)) return;
      grant(id, 1); Save.write();
      if (!this.toldKeys) { this.toldKeys = true; UI.toast(id === 'c4' ? 'C4: G throws or plants a charge, X sets them all off.' : 'Pipe bomb: B throws it. Three seconds.', 'gold', 3600); }
      else UI.toast(`${it.name} bought. You have ${n + 1}.`, 'gold', 1800);
    } };
  },
  can() {
    return Game.mode === OpenWorld && OpenWorld.active && Player.enabled && !Player.downed && !OpenWorld.downing && !OpenWorld.car && !UI.menuOpen
      && !(typeof StreetLife !== 'undefined' && (StreetLife.qte || StreetLife.tum)) && !(typeof Sea !== 'undefined' && (Sea.swimming || Sea.climb));
  },
  aim() { const d = V3(); R.camera.getWorldDirection(d); return d; },
  /* what's right in front of you, close enough to slap a charge onto */
  plantTarget() {
    const o = R.camera.position, d = this.aim();
    let best = null, bd = 2.6;
    const near = (p, rr) => { const v = p.clone().sub(o), t = v.dot(d); if (t < 0.2 || t > bd) return false; return v.addScaledVector(d, -t).length() < rr ? t : false; };
    for (const e of Enemies.list) { if (!e.root || !e.hum) continue; const t = near(V3(e.pos.x, e.pos.y + 1.1, e.pos.z), 0.6); if (t !== false) { bd = t; best = { kind: 'ped', e }; } }
    if (Coop.live()) for (const rp of Coop.targets()) { const t = near(Coop.chest(rp), 0.6); if (t !== false) { bd = t; best = { kind: 'rp', rp }; } }
    for (let s = 0.4; s < bd; s += 0.2) {
      const p = o.clone().addScaledVector(d, s);
      for (const c of Traffic.cars) if (!c.disposed && Math.abs(c.pos.x - p.x) < 4 && Math.abs(c.pos.z - p.z) < 4 && c.contains(p, 0.05) && p.y < c.y + 1.7) return { kind: 'car', c, at: p };
    }
    return best;
  },
  update(dt) {
    if (Game.mode !== OpenWorld || !OpenWorld.active) return;
    if (this.can()) {
      if (Input.pressed('KeyG')) this.useC4();
      if (Input.pressed('KeyX')) this.detonate();
      if (Input.pressed('KeyB')) this.usePipe();
    }
    for (let i = this.list.length - 1; i >= 0; i--) { const o = this.list[i]; if (o.gone) { this.list.splice(i, 1); continue; } this.tick(o, dt); }
    this.chip(dt);
  },
  useC4() {
    if (this.count('c4') <= 0) { UI.toast('No C4. Buy some at Kimo\'s Demolition on Pier 38 or in the hub shop.', '', 2400); Sfx.deny(); return; }
    const tgt = this.plantTarget(); this.take('c4');
    const o = { kind: 'c4', mesh: this.model('c4'), t: 0, vel: V3(), host: null, flying: false };
    R.scene.add(o.mesh); this.list.push(o);
    if (tgt) {
      const at = tgt.kind === 'car' ? tgt.at : tgt.kind === 'ped' ? V3(tgt.e.pos.x, tgt.e.pos.y + 1.15, tgt.e.pos.z) : Coop.chest(tgt.rp);
      o.mesh.position.copy(at); o.mesh.rotation.set(rand(-0.3, 0.3), rand(0, TAU), rand(-0.3, 0.3));
      this.stick(o, tgt);
      Sfx.tone({ freq: 1800, type: 'square', gain: 0.05, dur: 0.06 }); Sfx.noise({ type: 'lowpass', freq: 600, gain: 0.15, dur: 0.08 });
      if (tgt.kind === 'ped' && !tgt.e.dead && tgt.e.ow === 'ped') { tgt.e.panic(Player.pos, { force: true }); StreetLife.say(tgt.e, pick(['Is that a bomb?!', 'Get it off me!', 'What did you put on me?!']), 'argue', 2.4); }
    } else this.throwIt(o, 13.5, 2.6);
    if (this.count('c4') === 0 && !this.toldX) { this.toldX = true; UI.toast('Last charge out. X to set them off.', 'gold', 2400); }
  },
  usePipe() {
    if (this.count('pipebomb') <= 0) { UI.toast('No pipe bombs. Buy some at Kimo\'s Demolition on Pier 38 or in the hub shop.', '', 2400); Sfx.deny(); return; }
    this.take('pipebomb');
    const o = { kind: 'pipebomb', mesh: this.model('pipebomb'), t: 0, vel: V3(), host: null, flying: false, fuse: BOOM_DEF.pipebomb.fuse, spin: V3(rand(4, 9), rand(-3, 3), rand(-3, 3)) };
    R.scene.add(o.mesh); this.list.push(o);
    Sfx.noise({ type: 'highpass', freq: 3000, gain: 0.08, dur: 0.4 });
    this.throwIt(o, 13, 3.2);
  },
  throwIt(o, sp, up) {
    const d = this.aim(), c = R.camera.position;
    o.mesh.position.copy(c).addScaledVector(d, 0.45); o.mesh.position.y -= 0.12;
    o.vel.copy(d).multiplyScalar(sp); o.vel.y += up; o.vel.x += Player.vel.x * 0.6; o.vel.z += Player.vel.z * 0.6;
    o.flying = true; Sfx.whoosh();
  },
  stick(o, tgt) {
    o.flying = false; o.vel.set(0, 0, 0);
    if (tgt.kind === 'ped') { o.host = tgt; tgt.e.hum.j.chest.attach(o.mesh); }
    else if (tgt.kind === 'car') { o.host = tgt; tgt.c.root.attach(o.mesh); }
    else if (tgt.kind === 'rp') {
      o.host = tgt; tgt.rp.hum.j.chest.attach(o.mesh);
      Coop.emit('fx', { k: 'c4on', to: tgt.rp.peer, n: Save.data.username || 'Someone' });
    } else o.host = null;
  },
  /* the thing a charge was stuck to is gone: it drops */
  unstick(o) {
    R.scene.attach(o.mesh); o.host = null; o.flying = true; o.vel.set(0, 0, 0);
  },
  tick(o, dt) {
    o.t += dt;
    const H = o.host;
    if (H) {
      const lost = H.kind === 'ped' ? !Enemies.list.includes(H.e) : H.kind === 'car' ? H.c.disposed : H.kind === 'rp' ? (!Coop.remotes.has(H.rp.peer) || H.rp.dn || !Coop.live()) : false;
      if (lost) this.unstick(o);
    }
    if (o.flying) this.fly(o, dt);
    if (o.kind === 'c4') { const led = o.mesh.userData.led; if (led) led.visible = Math.floor(o.t * 2.5) % 2 === 0; }
    else {
      o.fuse -= dt;
      if ((o.sparkT = (o.sparkT || 0) - dt) <= 0) { o.sparkT = 0.05; const p = o.mesh.localToWorld(V3(0.2, 0.05, 0)); FX.particles(p, 2, FX.geo.spark, FX.mat('#ffd36b', true), 1.6, 0.25, 2); }
      if ((o.hissT = (o.hissT || 0) - dt) <= 0) { o.hissT = 0.5; Sfx.noise({ type: 'highpass', freq: 4000, gain: 0.05 * Sfx.distGain(o.mesh.position), dur: 0.5 }); }
      if (o.fuse <= 0) this.explode(o);
    }
  },
  fly(o, dt) {
    const W = World.cur, p = o.mesh.position, steps = Math.max(1, Math.ceil(o.vel.length() * dt / 0.18)), h = dt / steps;
    for (let s = 0; s < steps && o.flying; s++) {
      const prev = p.clone();
      const surf = typeof Sea !== 'undefined' ? Sea.surfaceAt(p.x, p.z) : null, wet = surf != null && p.y < surf;
      if (wet) { if (!o.wet) { o.wet = true; FX.particles(V3(p.x, surf + 0.05, p.z), 8, FX.geo.drop, FX.mat('#e6f6ff'), 2.5, 0.6, 9.8); Sfx.noise({ type: 'lowpass', freq: 900, gain: 0.12 * Sfx.distGain(p), dur: 0.2 }); } o.vel.multiplyScalar(Math.exp(-3 * h)); o.vel.y = Math.max(o.vel.y - 3 * h, -1.6); }
      else o.vel.y -= 15 * h;
      p.addScaledVector(o.vel, h);
      if (o.spin) { o.mesh.rotation.x += o.spin.x * h; o.mesh.rotation.y += o.spin.y * h; o.mesh.rotation.z += o.spin.z * h; }
      else { o.mesh.rotation.x += 6 * h; o.mesh.rotation.z += 3 * h; }
      // people, players and cars in the way
      if (o.kind === 'c4' && o.t > 0.04) {
        for (const e of Enemies.list) if (e.hum && Math.abs(e.pos.x - p.x) < 0.7 && Math.abs(e.pos.z - p.z) < 0.7 && p.y > e.pos.y + 0.3 && p.y < e.pos.y + 1.9) { this.stick(o, { kind: 'ped', e }); if (e.ow === 'ped' && !e.dead) { e.panic(Player.pos, { force: true }); StreetLife.say(e, pick(['Is that a bomb?!', 'Get it off me!']), 'argue', 2.2); } return; }
        if (Coop.live()) for (const rp of Coop.targets()) if (Math.abs(rp.pos.x - p.x) < 0.6 && Math.abs(rp.pos.z - p.z) < 0.6 && p.y > rp.pos.y + 0.3 && p.y < rp.pos.y + 1.9) { this.stick(o, { kind: 'rp', rp }); return; }
      }
      for (const c of Traffic.cars) {
        if (c.disposed || Math.abs(c.pos.x - p.x) > 4 || Math.abs(c.pos.z - p.z) > 4 || !c.contains(p, 0.02) || p.y > c.y + 1.6 || p.y < c.y) continue;
        if (o.kind === 'c4') { this.stick(o, { kind: 'car', c }); return; }
        p.copy(prev); o.vel.set(-o.vel.x * 0.35, Math.abs(o.vel.y) * 0.3, -o.vel.z * 0.35); this.clink(o);
      }
      // walls and props
      for (const b of W.grid.near(p.x, p.z, 0.3)) {
        if (b.noBullet === true && b.car) continue;
        if (p.x < b.min.x - 0.05 || p.x > b.max.x + 0.05 || p.y < b.min.y - 0.05 || p.y > b.max.y + 0.05 || p.z < b.min.z - 0.05 || p.z > b.max.z + 0.05) continue;
        if (o.kind === 'c4') { p.copy(prev); this.stick(o, { kind: 'world' }); Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.12 * Sfx.distGain(p), dur: 0.06 }); return; }
        const top = prev.y >= b.max.y;
        p.copy(prev);
        if (top) { o.vel.y = Math.abs(o.vel.y) * 0.3; o.vel.x *= 0.7; o.vel.z *= 0.7; }
        else if (prev.x <= b.min.x - 0.05 || prev.x >= b.max.x + 0.05) o.vel.x = -o.vel.x * 0.4;
        else o.vel.z = -o.vel.z * 0.4;
        this.clink(o); break;
      }
      // the ground
      let g = Phys.base(p.x, p.z);
      for (const b of W.grid.near(p.x, p.z, 0.1)) if (p.x > b.min.x && p.x < b.max.x && p.z > b.min.z && p.z < b.max.z && b.max.y <= prev.y + 0.05 && b.max.y > g) g = b.max.y;
      if (p.y < g + 0.04) {
        p.y = g + 0.04;
        if (o.kind === 'c4' || Math.abs(o.vel.y) < 1.2) { o.vel.set(0, 0, 0); if (o.kind === 'c4') { this.stick(o, { kind: 'world' }); o.mesh.rotation.set(0, o.mesh.rotation.y, 0); } else { o.flying = false; o.mesh.rotation.x = 0; o.spin = null; } return; }
        o.vel.y = -o.vel.y * 0.32; o.vel.x *= 0.65; o.vel.z *= 0.65; this.clink(o);
      }
    }
  },
  clink(o) { if ((o.clinkT || 0) > o.t) return; o.clinkT = o.t + 0.08; const k = Sfx.distGain(o.mesh.position); Sfx.tone({ freq: rand(900, 1400), type: 'triangle', gain: 0.06 * k, dur: 0.08 }); },
  detonate() {
    const mine = this.list.filter(o => o.kind === 'c4' && !o.gone);
    if (!mine.length) { if (this.count('c4') > 0) UI.toast('No charges out. G to throw or plant one.', '', 1800); return; }
    Sfx.tone({ freq: 1600, type: 'square', gain: 0.06, dur: 0.07 }); Sfx.tone({ freq: 2100, type: 'square', gain: 0.06, dur: 0.07, delay: 0.09 });
    mine.forEach((o, i) => { o.gone = 'pending'; OpenWorld.later(0.18 + i * 0.07, () => this.explode(o)); });
  },
  explode(o) {
    if (o.gone === true) return; o.gone = true;
    const p = o.mesh.getWorldPosition(V3()), D = BOOM_DEF[o.kind];
    if (o.mesh.parent) o.mesh.parent.remove(o.mesh);
    const victim = o.host && o.host.kind === 'rp' ? o.host.rp : null;
    this.fx(p, D.r);
    OpenWorld.blast(p, D.r, D.dmg, true, null);
    if (Coop.live()) for (const rp of Coop.targets()) {
      const d = rp === victim ? 0 : Coop.chest(rp).distanceTo(p); if (d > D.r) continue;
      Coop.hit(rp, (rp === victim ? D.pvp : D.pvp * (1 - d / (D.r * 1.15))) / PVP_K, 'boom');
    }
    if (Coop.live()) Coop.emit('fx', { k: 'boom', x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), r: D.r, dmg: D.dmg });
  },
  /* the bang itself: fireball, smoke, sound, and a geyser if it went off in the water */
  fx(p, r) {
    const surf = typeof Sea !== 'undefined' ? Sea.surfaceAt(p.x, p.z) : null;
    if (surf != null && p.y < surf - 0.3) {
      const s = V3(p.x, surf + 0.1, p.z);
      FX.particles(s, 60, FX.geo.drop, FX.mat('#eef8ff'), 10, 1.6, 9.8, V3(0, 9, 0)); FX.ring(s, '#e6f6ff', r * 0.9, 0.9); FX.puff(s, '#dfeef4', 3, 2);
      Sfx.noise({ type: 'lowpass', freq: 380, gain: 0.9 * Sfx.distGain(p), dur: 1.2 }); Sfx.tone({ freq: 45, to: 20, gain: 0.7 * Sfx.distGain(p), dur: 0.8 });
    } else {
      FX.explosion(p, r * 0.75); Sfx.boom(p);
      if (typeof Destruct !== 'undefined' && Destruct.dust) Destruct.dust(V3(p.x, Math.max(0.1, p.y - 0.3), p.z), 3, '#6a625a');
    }
    OpenWorld.shake(clamp(1.4 - p.distanceTo(R.camera.position) / 40, 0, 1.2));
  },
  /* another player's explosion: we see and hear it; it knocks over our people and cars (they send our own damage separately) */
  remote(m, d) {
    if (d.k === 'c4on') {
      if (d.to !== Coop.me()) return;
      const rp = Coop.remotes.get(m.peer);
      UI.toast(`${rp ? rp.n : cleanName(d.n)} stuck C4 on you. Get away from them!`, 'red', 3600); Sfx.tone({ freq: 1600, type: 'square', gain: 0.06, dur: 0.08 });
      return;
    }
    const p = V3(+d.x, +d.y, +d.z), r = clamp(+d.r || 5, 1, 9), dmg = clamp(+d.dmg || 150, 0, 300);
    if (![p.x, p.y, p.z].every(Number.isFinite) || p.distanceTo(Player.pos) > 500) return;
    this.fx(p, r);
    for (const e of Enemies.list) {
      if (e.dead) continue; const dd = e.pos.distanceTo(p); if (dd > r) continue;
      const dir = e.pos.clone().sub(p); dir.y = 0; if (dir.lengthSq() < 1e-4) dir.set(0, 0, 1);
      Combat.damageEnemy(e, dmg * (1 - dd / (r * 1.25)), { dir: dir.normalize(), force: 9, stun: 0.6, byMe: false, kind: 'boom' });
    }
    for (const c of Traffic.cars) {
      if (c.wreck || c.disposed || c === OpenWorld.car) continue; const dd = c.pos.distanceTo(V3(p.x, c.y, p.z)); if (dd > r) continue;
      c.hit(dmg * 2.4 * (1 - dd / (r * 1.3)), null, { byPlayer: false });
    }
  },
  clear() { for (const o of this.list) if (o.mesh.parent) o.mesh.parent.remove(o.mesh); this.list.length = 0; if (this._chip) this._chip.style.display = 'none'; },
  /* a small HUD line: what you're carrying and the keys */
  chip(dt) {
    if ((this.chipT -= dt) > 0) return; this.chipT = 0.25;
    if (!this._chip) { this._chip = h('div', { style: 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:12;pointer-events:none;display:none;gap:14px;align-items:center;font-weight:800;font-size:12px;letter-spacing:.06em;color:#fff;text-shadow:0 1px 3px #000;background:rgba(10,8,20,.55);padding:5px 12px;border-radius:999px' }); document.body.append(this._chip); }
    const c4 = this.count('c4'), pb = this.count('pipebomb'), out = this.list.filter(o => o.kind === 'c4' && !o.gone).length;
    const show = (c4 || pb || out) && Game.mode === OpenWorld && !OpenWorld.car && !OpenWorld.downing && !DeathCam.on;
    const key = show ? `${c4}|${pb}|${out}` : '';
    if (this._chip._k === key) return; this._chip._k = key;
    this._chip.style.display = show ? 'flex' : 'none'; if (!show) return;
    this._chip.innerHTML = '';
    const part = (ic, txt, col) => { const s = h('span', { style: 'display:inline-flex;gap:5px;align-items:center' }); s.append(Icon.el(ic, 15, col)); s.append(document.createTextNode(txt)); this._chip.append(s); };
    if (c4 || out) part('c4', `C4 ${c4} · G throw${out ? ` · X detonate ${out}` : ''}`, '#e8d9a8');
    if (pb) part('bomb', `PIPE BOMB ${pb} · B throw`, '#c8ced4');
  }
};

/* ---------------- fear of your Stand ---------------- */
const Fear = {
  t: 0, tickT: 0, told: false,
  HIT: ['What is that thing?!', 'Get away from me!', 'Something hit me!', 'Ghost! There is a ghost!', 'Please, please, no more!', 'Auwe! Run!'],
  SEEN: ['Did you see that?!', 'Run!', 'Ho, what was that?!', "Don't look at them!", 'Call somebody!'],
  onHurt(e, o) {
    if (Game.mode !== OpenWorld || OpenWorld.downing || !e || e.ow !== 'ped' || e.dead || o.byMe === false) return;
    const stand = o.kind === 'stand' || (StandCtl.summoned && o.kind !== 'bullet' && o.kind !== 'car' && o.kind !== 'boom');
    if (!stand || e.pos.distanceTo(Player.pos) > 3.6) return;
    e.brave = false; e.feared = true;
    if (e.ps === 'brawl') e.calm();
    if (!e.clerk && Math.random() < 0.55) e.panic(Player.pos, { force: true }); else e.cower(rand(6, 10));
    if (Math.random() < 0.8) StreetLife.say(e, pick(this.HIT), 'argue', 2.2);
    let said = 0;
    for (const w of Enemies.list) {
      if (w === e || w.ow !== 'ped' || w.dead || w.clerk) continue;
      const d = w.pos.distanceTo(Player.pos); if (d > 24) continue;
      w.brave = false; w.feared = true;
      if (d < 12 || Math.random() < 0.7) w.panic(Player.pos, { force: d < 8 });
      if (said < 2 && Math.random() < 0.35) { said++; StreetLife.say(w, pick(this.SEEN), 'argue', 2); }
    }
    this.t = 30;
    if (!this.told) { this.told = true; UI.toast('People saw what your Stand can do. For a while, anyone who sees you runs.', 'gold', 3600); }
  },
  update(dt) {
    if (this.t <= 0 || Game.mode !== OpenWorld) return;
    this.t -= dt;
    if ((this.tickT -= dt) > 0) return; this.tickT = 0.4;
    const eye = V3(Player.pos.x, Player.pos.y + 1.5, Player.pos.z);
    for (const e of Enemies.list) if (e.ow === 'ped' && !e.dead && !e.clerk && e.ps === 'walk' && e.pos.distanceTo(Player.pos) < 10 && e.sees(eye, 10)) { e.brave = false; e.panic(Player.pos); }
  }
};

/* ---------------- wiring ---------------- */
{
  const dmg0 = Player.damage;
  Player.damage = function (d, from) { if (from && from.isVector3) { this._hitFrom = from.clone(); this._hitAt = performance.now(); } return dmg0.apply(this, arguments); };
  const down0 = OpenWorld.down;
  OpenWorld.down = function (kind) {
    const was = this.downing, c = this.car, at = c ? V3(c.pos.x, c.y + 0.6, c.pos.z) : null, r = down0.apply(this, arguments);
    if (at && !was && this.downing) { Player.pos.copy(at); Player.vel.set(c.vel ? c.vel.x : 0, 2, c.vel ? c.vel.z : 0); }
    if (!was && this.downing && kind === 'wasted') {
      DeathCam.start();
      if (typeof Sea !== 'undefined' && Sea.crushKill) OWHud.big('wasted', Admin.on ? 'Crush got you.' : 'Crush got you. Hospital bill: $200');
    }
    return r;
  };
  const hurt0 = OpenWorld.onHurt;
  OpenWorld.onHurt = function (e, o, wasDead) { const r = hurt0.apply(this, arguments); if (!wasDead) Fear.onHurt(e, o || {}); return r; };
  const en = OpenWorld.enter, ex = OpenWorld.exit, up = OpenWorld.update;
  OpenWorld.enter = function () { DeathCam.clear(); Boom.clear(); Fear.t = 0; return en.apply(this, arguments); };
  OpenWorld.exit = function () { DeathCam.clear(); Boom.clear(); Fear.t = 0; return ex.apply(this, arguments); };
  OpenWorld.update = function (dt) {
    const r = up.apply(this, arguments);
    if (Game.mode === this && this.W) { Boom.update(dt); Fear.update(dt); DeathCam.update(dt); }
    return r;
  };
}
