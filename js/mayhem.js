'use strict';
/* =========================================================
   mayhem.js — Oahu free roam extras
   - DeathCam: when you're wasted the camera pulls out to third
     person and you watch your own body ragdoll (or Crush carry it off).
     Other players who go down ragdoll on your screen too.
   - Blast: explosions with a flash, rolling fire, a pressure wave, debris,
     scorch marks, lingering fire and smoke, and holes in nearby walls.
     Every explosion is sent to the other players and hurts them too,
     in a car or not.
   - Utilities: C4 and pipe bombs are bought once (hub shop or Kimo's
     Demolition on Pier 38) and carried in one of three utility slots:
       G / H / B  use whatever is in that slot
       X          set off every C4 charge you have out
     You get a full set of charges every time you respawn, and E takes
     back a C4 charge you have not set off.
     Charges stick to people, other players, walls, and parked or moving
     cars and motorcycles (other players' too).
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
/* utilities: bought once, kept forever, carried in one of three utility slots (keys G, H, B).
   Each life you carry a full set of charges; you get them all back when you respawn. */
Object.assign(ITEMS, {
  c4: { name: 'C4 Charges', type: 'Gear', slot: 'Utility', stack: 1, price: 25000, charges: 3, cat: 'gear', desc: 'Buy once, keep forever. Goes in one of your three utility slots and carries 3 charges. In Oahu, press its slot key to throw a charge, or to plant it on whoever or whatever is right in front of you. Charges stick to people, other players, parked and moving cars and motorcycles. X sets off every charge you have out. Walk up to a charge you have not set off and press E to take it back. You get every charge back when you respawn.' },
  pipebomb: { name: 'Pipe Bombs', type: 'Gear', slot: 'Utility', stack: 1, price: 12000, charges: 2, cat: 'gear', desc: 'Buy once, keep forever. Goes in a utility slot and carries 2 pipe bombs on a three-second fuse. They bounce off walls, so you can bank one round a corner. You get them back when you respawn.' }
});
SOON.gear = ['Smoke and flashbangs', 'More utilities are coming in a future update.'];
(function patchIcons() {
  const base = drawIcon;
  drawIcon = function (id, c) {
    if (id !== 'c4' && id !== 'pipebomb') return base(id, c);
    const g = c.getContext('2d'), w = c.width, hh = c.height;
    g.clearRect(0, 0, w, hh);
    g.save(); g.translate(w / 2, hh / 2); const s = Math.min(w / 120, hh / 70) * 1.1; g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    const rect = (x, y, ww, h2, col) => { g.fillStyle = col; g.fillRect(x, y, ww, h2); };
    if (id === 'c4') {
      // two olive M112 blocks taped together, a blasting cap, wires and a radio detonator
      rect(-44, -10, 84, 13, '#5b6038'); rect(-44, 4, 84, 13, '#525733');
      g.fillStyle = 'rgba(20,20,10,.75)'; g.font = '900 6px Arial'; g.textAlign = 'center'; g.fillText('M112  C4', -2, -1); g.fillText('DEMOLITION', -2, 13);
      rect(-30, -11, 7, 29, '#18191b'); rect(20, -11, 7, 29, '#18191b');
      rect(40, -4, 9, 4, '#b9bcbf');
      rect(-18, -24, 26, 12, '#26282c'); rect(-15, -21, 12, 6, '#7ee08a');
      g.fillStyle = '#ff2a1a'; g.beginPath(); g.arc(3, -18, 2.6, 0, TAU); g.fill();
      g.strokeStyle = '#111214'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-6, -24); g.lineTo(-6, -34); g.stroke();
      g.strokeStyle = '#c0392b'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(49, -3); g.bezierCurveTo(58, -10, 40, -28, 8, -20); g.stroke();
      g.strokeStyle = '#e1b12c'; g.beginPath(); g.moveTo(49, -1); g.bezierCurveTo(62, -6, 44, -32, 8, -16); g.stroke();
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

/* ---------------- explosions that look and act like explosions ----------------
   A white-hot flash that is gone in a blink, a fireball of rolling flame, a pressure
   wave of dust racing along the ground, debris and grit thrown up and out, a scorch
   mark, small fires and a column of black smoke that hangs around, the crack, boom,
   rumble and falling debris, ringing ears if you were close, and holes blown in the
   walls of any building near it. */
const Blast = {
  seen: [], live: [], ctx: null, light: null, lightT: 0, remoteNow: false,
  recent(p) {
    const now = performance.now();
    this.seen = this.seen.filter(o => now - o.t < 300);
    if (this.seen.some(o => o.p.distanceTo(p) < 2.5)) return true;
    this.seen.push({ p: p.clone(), t: now }); return false;
  },
  ground(p) {
    let g = Phys.base(p.x, p.z); const W = World.cur;
    if (W && W.grid) for (const b of W.grid.near(p.x, p.z, 0.2)) if (!b.car && p.x > b.min.x && p.x < b.max.x && p.z > b.min.z && p.z < b.max.z && b.max.y <= p.y + 0.4 && b.max.y > g) g = b.max.y;
    return g;
  },
  coreTex() {
    if (Tex._c.blastCore) return Tex._c.blastCore;
    return (Tex._c.blastCore = Tex.make(128, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,250,225,1)'); gr.addColorStop(0.42, 'rgba(255,196,110,0.75)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, { repeat: false }));
  },
  rubbleM(c) { const k = 'blastRub' + c; return this[k] || (this[k] = MAT.std(c, 0.95)); },
  fx(p, r) {
    if (this.recent(p)) return;
    const surf = typeof Sea !== 'undefined' ? Sea.surfaceAt(p.x, p.z) : null, cam = R.camera.position, dist = p.distanceTo(cam), g = Sfx.distGain(p);
    if (surf != null && p.y < surf - 0.3) {
      // under water: a dome of white water and a tall geyser
      const s = V3(p.x, surf + 0.1, p.z);
      FX.particles(s, 70, FX.geo.drop, FX.mat('#eef8ff'), 11, 1.8, 9.8); FX.ring(s, '#e6f6ff', r * 1.1, 1.0); FX.puff(s, '#dfeef4', 3, 2.2);
      Sfx.noise({ type: 'lowpass', freq: 380, gain: 0.9 * g, dur: 1.2 }); Sfx.tone({ freq: 45, to: 20, gain: 0.7 * g, dur: 0.8 });
      OpenWorld.shake(clamp(1.1 - dist / 40, 0, 1));
      return;
    }
    if (Game.mode !== OpenWorld || typeof Destruct === 'undefined' || !Destruct.sync()) { FX_EXPLOSION0.call(FX, p, r * 0.75); Sfx.boom(p); return; }
    const gy = this.ground(p), low = p.y - gy < 2.4;
    // 1. the flash: a white-hot core that is gone in a blink, and light thrown over everything around it
    if (!this.light || this.light.parent !== R.scene) { this.light = new THREE.PointLight('#ffc27a', 0, 40, 2); R.scene.add(this.light); }
    this.light.position.set(p.x, p.y + 1.2, p.z); this.light.distance = r * 7; this.light.intensity = 36; this.lightT = 0.55;
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.coreTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    core.position.copy(p); core.scale.setScalar(r * 1.5); core.renderOrder = 3;
    FX.add(core, 0.15, e => { const k = Math.min(1, e.t / e.life); e.obj.material.opacity = 1 - k * k; e.obj.scale.setScalar(r * (1.5 + k * 0.4)); if (e.t >= e.life) e.obj.material.dispose(); });
    // 2. the fireball: rolling flame, smoke, embers, a shock ring and ground dust
    DESTRUCT_BOOM0.call(Destruct, p, r);
    // 3. a skirt of flame pushed out low along the ground
    if (low) for (let k = 0; k < 18; k++) { const a = k / 18 * TAU + rand(-0.1, 0.1), s = rand(5, 10); Destruct.flame(V3(p.x, gy + 0.35, p.z), r * rand(0.16, 0.26), V3(Math.cos(a) * s, rand(0.4, 2.2), Math.sin(a) * s)); }
    // 4. the pressure wave: a ring of dust racing out along the ground
    if (low) for (let k = 0; k < 26; k++) { const a = k / 26 * TAU, s = rand(10, 16); Destruct.smoke(V3(p.x + Math.cos(a) * 0.8, gy + 0.25, p.z + Math.sin(a) * 0.8), 0.58, r * rand(0.28, 0.4), rand(1.1, 1.8), V3(Math.cos(a) * s, rand(0.2, 0.9), Math.sin(a) * s)); }
    // 5. debris: chunks of road, grit and a spray of sparks
    if (low) {
      const n = Math.round(7 + r * 0.9);
      for (let k = 0; k < n; k++) {
        const sx = rand(0.08, 0.3), sy = rand(0.05, 0.16), sz = rand(0.08, 0.28);
        const m = new THREE.Mesh(Destruct.unitBox || (Destruct.unitBox = new THREE.BoxGeometry(1, 1, 1)), this.rubbleM(pick(['#3b3836', '#55504a', '#6e675d', '#2a2725']))); m.scale.set(sx, sy, sz); m.castShadow = true;
        const a = rand(0, TAU), at = V3(p.x + Math.cos(a) * 0.4, gy + 0.3, p.z + Math.sin(a) * 0.4);
        const B = Destruct.addBody(new Body(m, at, [sx / 2, sy / 2, sz / 2], { mass: 6, life: rand(12, 20), kind: 'rubble' }));
        const s = rand(4, 11); B.v.set(Math.cos(a) * s, rand(5, 13), Math.sin(a) * s); B.w.set(rand(-12, 12), rand(-12, 12), rand(-12, 12));
      }
    }
    FX.particles(p, 34, FX.geo.spark, FX.mat('#ffd08a', true), 15, 0.55, 9.8);
    FX.particles(p, 18, FX.geo.chunk, FX.mat('#1f1c1a'), 12, 1.4, 9.8);
    // 6. a scorch mark where it went off
    if (low) Destruct.scorch(p.x, gy, p.z, r * 1.15);
    // 7. small fires and a column of black smoke that hang around afterwards
    this.live.push({ p: V3(p.x, low ? gy : p.y, p.z), r, t: 0, low, k: 0, f: 0 });
    if (this.live.length > 6) this.live.shift();
    // 8. the crack, the boom, the rumble, and debris coming back down
    Sfx.boom(p);
    Sfx.noise({ type: 'highpass', freq: 1800, gain: 0.55 * g, dur: 0.09 });
    Sfx.noise({ type: 'lowpass', freq: 170, gain: 0.95 * g, dur: 2.4 });
    Sfx.tone({ freq: 52, to: 21, type: 'sine', gain: 0.6 * g, dur: 1.7 });
    for (let i = 0; i < 7; i++) Sfx.noise({ type: 'bandpass', freq: rand(900, 2800), q: 2, gain: 0.13 * g, dur: 0.05, delay: rand(0.6, 2.0) });
    // close enough and your ears ring
    if (dist < r * 1.7 && !Player.downed) { Sfx.tone({ freq: 3300, type: 'sine', gain: 0.03, dur: 2.8, delay: 0.12 }); Sfx.tone({ freq: 3360, type: 'sine', gain: 0.02, dur: 2.4, delay: 0.12 }); }
    OpenWorld.shake(clamp(1.7 - dist / 36, 0, 1.5));
  },
  update(dt) {
    if (this.light && this.lightT > 0) { this.lightT -= dt; const k = Math.max(0, this.lightT / 0.55); this.light.intensity = 36 * k * k; }
    for (let i = this.live.length - 1; i >= 0; i--) {
      const L = this.live[i]; L.t += dt;
      if (L.t > 8) { this.live.splice(i, 1); continue; }
      if ((L.k -= dt) <= 0) {
        L.k = 0.11 + L.t * 0.035;
        const k = clamp(1 - L.t / 8, 0, 1);
        Destruct.smoke(V3(L.p.x + rand(-1, 1) * L.r * 0.15, L.p.y + 0.6, L.p.z + rand(-1, 1) * L.r * 0.15), 0.05 + L.t * 0.05, L.r * rand(0.32, 0.5) * (0.6 + k * 0.4), rand(4.5, 7), V3(rand(-0.4, 0.4), 2.4 + k, rand(-0.4, 0.4)));
      }
      if (L.low && L.t < 5 && (L.f -= dt) <= 0) {
        L.f = 0.06;
        const k = 1 - L.t / 5.5;
        for (let j = 0; j < 2; j++) { const a = rand(0, TAU), d = rand(0.2, 1) * L.r * 0.38; Destruct.flame(V3(L.p.x + Math.cos(a) * d, L.p.y + 0.08, L.p.z + Math.sin(a) * d), rand(0.25, 0.55) * k, V3(0, rand(1.2, 2.4), 0)); }
      }
    }
  },
  /* the blast tears holes in the walls of any building close enough */
  walls(p, r, dmg) {
    if (dmg < 60 || typeof Destruct === 'undefined' || !Destruct.sync()) return;
    const W = World.cur, D = Destruct, seen = new Set(), gy = this.ground(p);
    let made = 0;
    for (const b of W.grid.near(p.x, p.z, r * 0.75)) {
      if (made >= 3 || seen.has(b) || b.car || b.prop || b.noBullet) continue; seen.add(b);
      const tall = b.max.y - b.min.y > 2.2, wide = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) > 1.6;
      if (!tall || !wide || p.y > b.max.y + 0.5 || p.y < b.min.y - 1.5) continue;
      const cx = clamp(p.x, b.min.x, b.max.x), cz = clamp(p.z, b.min.z, b.max.z), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d < 1e-3 || d > r * 0.62) continue;   // inside the footprint (on its roof), or too far
      const ax = Math.abs(dx) >= Math.abs(dz), fx = ax ? Math.sign(dx) : 0, fz = ax ? 0 : Math.sign(dz);
      const k = 1 - d / (r * 0.62), size = clamp(r * 0.48 * (0.65 + k * 0.6), 1.5, 4.8);
      const along = ax ? clamp(p.z, b.min.z + size * 0.42, b.max.z - size * 0.42) : clamp(p.x, b.min.x + size * 0.42, b.max.x - size * 0.42);
      const x = ax ? (fx > 0 ? b.max.x : b.min.x) : along, z = ax ? along : (fz > 0 ? b.max.z : b.min.z);
      const y0 = clamp(Math.max(gy, p.y - size * 0.45), b.min.y, Math.max(b.min.y, b.max.y - size * 0.82)) + 0.04;
      this.hole(b, x, z, fx, fz, y0, size, p);
      made++;
    }
  },
  hole(b, x, z, fx, fz, y0, size, p) {
    const D = Destruct;
    let H = D.holes.find(o => o.fx === fx && o.fz === fz && Math.abs(o.x - x) + Math.abs(o.z - z) < 2.2 && Math.abs(o.y0 - y0) < 1.5);
    if (H) { H.s = Math.min(6, Math.max(H.s, size) * 1.15); H.m.scale.set(H.s, H.s * 0.82, 1); H.m.position.y = H.y0 + H.s * 0.41; }
    else {
      const m = new THREE.Mesh(D.holeGeo || (D.holeGeo = new THREE.PlaneGeometry(1, 1)), D.holeMat(Math.floor(Math.random() * 3)));
      m.position.set(x + fx * 0.02, y0 + size * 0.41, z + fz * 0.02); m.rotation.y = Math.atan2(fx, fz); m.scale.set(size, size * 0.82, 1); m.renderOrder = 2;
      D.W.scene.add(m);
      H = { m, x, z, fx, fz, s: size, y0 }; D.holes.push(H);
      if (D.holes.length > 30) { const o = D.holes.shift(); if (o.m.parent) o.m.parent.remove(o.m); }
    }
    // chunks of wall blown out, and a cloud of plaster
    const col = typeof b.bld === 'string' ? b.bld : '#8f897f', tx = -fz, tz = fx, n = Math.round(6 + size * 2);
    for (let k = 0; k < n; k++) {
      const sx = rand(0.14, 0.46), sy = rand(0.1, 0.32), sz = rand(0.14, 0.42), al = rand(-0.5, 0.5) * size;
      const m = new THREE.Mesh(D.unitBox || (D.unitBox = new THREE.BoxGeometry(1, 1, 1)), k % 3 ? D.rubbleMat(col) : D.rubbleMat('#8a8379')); m.scale.set(sx, sy, sz); m.castShadow = true;
      const at = V3(x + fx * 0.4 + tx * al, y0 + rand(0.2, size * 0.75), z + fz * 0.4 + tz * al);
      const B = D.addBody(new Body(m, at, [sx / 2, sy / 2, sz / 2], { mass: 18, life: rand(14, 22), kind: 'rubble' }));
      // a blast on this side throws the pieces back toward it; through the wall it would push them in
      B.v.set(fx * rand(2, 7) + tx * rand(-2.5, 2.5), rand(1.5, 6), fz * rand(2, 7) + tz * rand(-2.5, 2.5));
      B.w.set(rand(-8, 8), rand(-8, 8), rand(-8, 8));
    }
    D.dust(V3(x + fx * 0.8, y0 + size * 0.4, z + fz * 0.8), 12, '#bdb6aa');
    FX.particles(V3(x + fx * 0.3, y0 + size * 0.45, z + fz * 0.3), 16, FX.geo.chunk, FX.mat('#9a9286'), 6, 1.1, 9.8);
    const k = Sfx.distGain(p);
    for (let i = 0; i < 6; i++) Sfx.noise({ type: 'bandpass', freq: rand(400, 1400), q: 2, gain: 0.22 * k, dur: 0.06, delay: rand(0.05, 0.7) });
  },
  /* another player's explosion, worked out in my own game: am I (or my car) close enough to be hurt? */
  hurtMe(p, r, d, rp) {
    const OW = OpenWorld, c = OW.car;
    if (OW.downing || Player.downed || Game.mode !== OW) return;
    const onMe = !!d.on && d.on === Coop.me(), pv = clamp(+d.pv || (+d.dmg || 0) * 0.45, 0, 200);
    const me = c ? V3(c.pos.x, c.y + 0.8, c.pos.z) : V3(Player.pos.x, Player.pos.y + 0.9, Player.pos.z);
    const dist = onMe ? 0 : me.distanceTo(p);
    if (dist > r) return;
    const k = onMe ? 1 : clamp(1 - dist / (r * 1.15), 0, 1);
    if (rp && d.bp) Coop.hitBy = { peer: rp.peer, n: rp.n, t: performance.now() };
    const dir = me.clone().sub(p); dir.y = 0; if (dir.lengthSq() < 1e-4) dir.set(rand(-1, 1), 0, rand(-1, 1)); dir.normalize();
    if (c) {
      // the car takes the blast; you still feel it, and on a bike you are right out in it
      if (!c.wreck) { c.hit((+d.dmg || 150) * 2.4 * (onMe ? 1.8 : clamp(1 - dist / (r * 1.3), 0, 1)), null, { byPlayer: false }); c.vel.addScaledVector(dir, 6 * k / Math.sqrt(c.T.mass)); c.hop = Math.max(c.hop || 0, 0.5 * k); }
      const bike = c.T.bike;
      if (!OW.downing) Player.damage(pv * k * (bike ? 0.9 : 0.55), p);
      if (bike && k > 0.4 && OW.car === c && !OW.downing && Player.hp > 0 && typeof PvpBike !== 'undefined') PvpBike.knockOff(dir.clone().multiplyScalar(6 * k));
      return;
    }
    Player.damage(pv * k, p);
    if (OW.downing || Player.hp <= 0) return;
    if (k > 0.42 && typeof StreetLife !== 'undefined' && !StreetLife.tum && !(typeof Sea !== 'undefined' && Sea.swimming)) {
      StreetLife.startTumble({ from: Player.pos.clone(), vel: dir.clone().multiplyScalar(5 + 7 * k), yaw: Player.yaw, side: V3(), dmg: 0 });
    } else { Player.vel.addScaledVector(dir, 8 * k); Player.vel.y = Math.max(Player.vel.y, 3 * k); }
  }
};
const FX_EXPLOSION0 = FX.explosion;
const DESTRUCT_BOOM0 = typeof Destruct !== 'undefined' ? Destruct.boom : null;
/* every explosion in Oahu (cars, propane, the chopper, Stand bombs) gets the real thing */
FX.explosion = function (p, r = 4) { if (Game.mode === OpenWorld && typeof Destruct !== 'undefined' && Destruct.sync()) return Blast.fx(p, Math.max(r, 3.5)); return FX_EXPLOSION0.call(this, p, r); };
if (typeof Destruct !== 'undefined') Destruct.boom = function (p, r) { return Blast.fx(p, r); };

/* ---------------- utility slots ---------------- */
const UTIL_KEYS = ['Util1', 'Util2', 'Util3'], UTIL_LBL = { get 0() { return Binds.label('Util1'); }, get 1() { return Binds.label('Util2'); }, get 2() { return Binds.label('Util3'); }, length: 3 }, UTIL_IDS = ['c4', 'pipebomb'];
const Util = {
  left: {},
  slots() { const e = Save.data.eq; if (!Array.isArray(e.util) || e.util.length !== 3) e.util = [null, null, null]; return e.util; },
  owned(id) { return !!(Save.data.owned && Save.data.owned.gear.includes(id)); },
  slotOf(id) { return this.slots().indexOf(id); },
  max(id) { return (ITEMS[id] && ITEMS[id].charges) || 1; },
  count(id) { if (!this.owned(id) || this.slotOf(id) < 0) return 0; return this.left[id] != null ? this.left[id] : this.max(id); },
  take(id) { const n = this.count(id); if (n <= 0) return false; this.left[id] = n - 1; return true; },
  give(id) { this.left[id] = Math.min(this.max(id), this.count(id) + 1); },
  refill() { for (const id of UTIL_IDS) this.left[id] = this.max(id); },
  autoEquip(id) { const sl = this.slots(); if (sl.includes(id)) return; const i = sl.indexOf(null); if (i >= 0) sl[i] = id; },
  equip(id, i) {
    const e = Save.data.eq, sl = this.slots(), j = sl.indexOf(id); if (j >= 0) sl[j] = null;
    const off = (e.utilOff = (Array.isArray(e.utilOff) ? e.utilOff : []).filter(x => x !== id));
    if (i != null && i >= 0) sl[i] = id; else off.push(id);   // taken off on purpose: don't put it back by itself
    Save.write();
  },
  /* the buttons in the inventory: which slot it goes in */
  tipButtons(id, redraw) {
    const sl = this.slots(), cur = sl.indexOf(id), wrap = h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' });
    for (let i = 0; i < 3; i++) {
      const other = sl[i] && sl[i] !== id ? ITEMS[sl[i]].name : null;
      wrap.append(h('button', { class: 'btn ' + (cur === i ? '' : 'gold'), title: other ? `Replaces ${other}` : '', onclick: () => { this.equip(id, i); Sfx.click(); redraw(); } }, cur === i ? `In slot ${UTIL_LBL[i]}` : `Slot ${UTIL_LBL[i]}`));
    }
    if (cur >= 0) wrap.append(h('button', { class: 'btn', onclick: () => { this.equip(id, null); Sfx.click(); redraw(); } }, 'Unequip'));
    return wrap;
  }
};
{
  // a utility you buy goes straight into the first free slot, with a full set of charges
  const g0 = grant;
  grant = function (id, n) { const r = g0.apply(this, arguments); if (ITEMS[id] && ITEMS[id].slot === 'Utility') { Util.autoEquip(id); Util.left[id] = Util.max(id); } return r; };
  // C4 and pipe bombs used to be bought one at a time: anyone holding some now owns the utility
  const s0 = sanitizeSave;
  sanitizeSave = function (s) {
    if (s && s.items && s.owned) for (const id of UTIL_IDS) if (s.items[id] > 0) { if (!Array.isArray(s.owned.gear)) s.owned.gear = []; if (!s.owned.gear.includes(id)) s.owned.gear.push(id); delete s.items[id]; }
    const r = s0.apply(this, arguments);
    if (s && s.eq) {
      const u = Array.isArray(s.eq.util) ? s.eq.util.slice(0, 3) : [null, null, null];
      while (u.length < 3) u.push(null);
      for (let i = 0; i < 3; i++) if (!u[i] || !UTIL_IDS.includes(u[i]) || !s.owned.gear.includes(u[i]) || u.indexOf(u[i]) !== i) u[i] = null;
      for (const id of UTIL_IDS) if (s.owned.gear.includes(id) && !u.includes(id) && !(s.eq.utilOff || []).includes(id)) { const i = u.indexOf(null); if (i >= 0) u[i] = id; }
      s.eq.util = u;
    }
    return r;
  };
}

/* ---------------- C4 and pipe bombs ---------------- */
const BOOM_DEF = {
  c4: { r: 7.5, dmg: 260, pvp: 160 },
  pipebomb: { r: 5.8, dmg: 170, pvp: 110, fuse: 3 }
};
const Boom = {
  list: [], geo: null, mat: null, chipT: 0,
  /* an M112 demolition charge: two olive blocks of plastic explosive taped together,
     a blasting cap pushed into one end, wires to a little radio detonator with an aerial and a blinking light */
  labelTex() {
    if (Tex._c.c4label) return Tex._c.c4label;
    return (Tex._c.c4label = Tex.make(256, 96, (g, w, hh) => {
      g.fillStyle = '#565b36'; g.fillRect(0, 0, w, hh);
      const rnd = mulberry32(112);
      for (let i = 0; i < 900; i++) { const v = rnd(); g.fillStyle = v < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,230,0.04)'; g.fillRect(rnd() * w, rnd() * hh, 2, 2); }
      g.strokeStyle = 'rgba(20,20,10,0.35)'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, hh - 6);
      g.fillStyle = '#16170f'; g.textAlign = 'center';
      g.font = '900 17px Arial, sans-serif'; g.fillText('CHARGE, DEMOLITION', w / 2, 27);
      g.font = '900 22px Arial, sans-serif'; g.fillText('M112  1-1/4 LB', w / 2, 52);
      g.font = '800 15px Arial, sans-serif'; g.fillText('COMPOSITION C4', w / 2, 72);
      g.font = '700 10px Arial, sans-serif'; g.fillText('LOT  MHI-82-114', w / 2, 88);
    }, { repeat: false }));
  },
  init() {
    if (this.geo) return;
    const tube = pts => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => V3(a[0], a[1], a[2]))), 16, 0.0028, 5, false);
    this.geo = {
      block: new THREE.BoxGeometry(0.27, 0.052, 0.072), tape: new THREE.BoxGeometry(0.032, 0.058, 0.158),
      cap: new THREE.CylinderGeometry(0.0065, 0.0065, 0.05, 8), det: new THREE.BoxGeometry(0.066, 0.028, 0.048), lcd: new THREE.PlaneGeometry(0.03, 0.014),
      led: new THREE.SphereGeometry(0.0055, 8, 6), ant: new THREE.CylinderGeometry(0.0018, 0.0022, 0.11, 5), antTip: new THREE.SphereGeometry(0.004, 6, 4),
      wireR: tube([[0.158, 0.008, 0.02], [0.19, 0.03, 0.03], [0.16, 0.07, 0.03], [0.07, 0.062, 0.018]]),
      wireY: tube([[0.158, 0.008, 0.012], [0.2, 0.04, 0.0], [0.15, 0.075, -0.008], [0.07, 0.062, 0.006]]),
      pipe: new THREE.CylinderGeometry(0.045, 0.045, 0.24, 12), capP: new THREE.CylinderGeometry(0.055, 0.055, 0.035, 12), fuse: new THREE.CylinderGeometry(0.005, 0.005, 0.08, 4)
    };
    const side = MAT.std('#535834', 0.92), top = new THREE.MeshStandardMaterial({ map: this.labelTex(), roughness: 0.9 });
    this.mat = {
      block: [side, side, top, side, side, side], tape: MAT.std('#18191b', 0.45), cap: MAT.std('#b9bcbf', 0.3, 0.85), det: MAT.std('#26282c', 0.55, 0.2),
      lcd: MAT.basic('#7ee08a'), led: MAT.basic('#ff2a1a'), ant: MAT.std('#111214', 0.5), red: MAT.std('#c0392b', 0.6), yel: MAT.std('#e1b12c', 0.6),
      pipe: MAT.std('#8a9096', 0.35, 0.85), capP: MAT.std('#5d6268', 0.4, 0.8), fuse: MAT.std('#d8c89a', 0.9)
    };
  },
  model(kind) {
    this.init();
    const g = new THREE.Group(), G = this.geo, M = this.mat, add = (geo, mat, x, y, z, rx = 0, rz = 0, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
    if (kind === 'c4') {
      add(G.block, M.block, 0, 0, 0.038); add(G.block, M.block, 0, 0, -0.038);
      add(G.tape, M.tape, -0.085, 0, 0); add(G.tape, M.tape, 0.085, 0, 0);
      add(G.cap, M.cap, 0.142, 0.008, 0.016, 0, Math.PI / 2);
      add(G.det, M.det, 0.03, 0.04, 0.012);
      const l = add(G.lcd, M.lcd, 0.022, 0.0545, 0.012, -Math.PI / 2); l.castShadow = false;
      g.userData.led = add(G.led, M.led, 0.054, 0.056, 0.026);
      add(G.ant, M.ant, 0.0, 0.105, -0.004); add(G.antTip, M.ant, 0.0, 0.16, -0.004);
      add(G.wireR, M.red, 0, 0, 0); add(G.wireY, M.yel, 0, 0, 0);
      g.scale.setScalar(1.15);
    } else {
      add(G.pipe, M.pipe, 0, 0, 0, 0, Math.PI / 2); add(G.capP, M.capP, 0.13, 0, 0, 0, Math.PI / 2); add(G.capP, M.capP, -0.13, 0, 0, 0, Math.PI / 2);
      add(G.fuse, M.fuse, 0.17, 0.02, 0, 0, Math.PI / 3);
    }
    return g;
  },
  /* Kimo's stall on Pier 38: a one-time buy */
  shopOpt(id) {
    const it = ITEMS[id];
    if (Util.owned(id)) { const s = Util.slotOf(id); return { id: 'buy' + id, text: `${it.name}: yours${s >= 0 ? ` · utility slot ${UTIL_LBL[s]} · ${Util.count(id)}/${Util.max(id)}` : ' · equip it from your inventory'}`, dim: true, fn: () => Sfx.deny() }; }
    return { id: 'buy' + id, text: `Buy ${it.name} (${fmtMoney(it.price)}) · one-time · ${it.charges} per life`, fn: () => {
      if (Util.owned(id) || !OpenWorld.spend(it.price)) return;
      grant(id, 1); Save.write();
      const s = Util.slotOf(id);
      UI.toast(s >= 0 ? `${it.name} in utility slot ${UTIL_LBL[s]}. Press ${UTIL_LBL[s]} to ${id === 'c4' ? 'throw or plant one, X to set them off' : 'throw one'}.` : `${it.name} bought. Your utility slots are full: swap one in your inventory.`, 'gold', 4200);
    } };
  },
  can() {
    return Game.mode === OpenWorld && OpenWorld.active && Player.enabled && !Player.downed && !OpenWorld.downing && !OpenWorld.car && !UI.menuOpen
      && !(typeof Stun !== 'undefined' && Stun.t > 0)
      && !(typeof StreetLife !== 'undefined' && (StreetLife.qte || StreetLife.tum)) && !(typeof Sea !== 'undefined' && (Sea.swimming || Sea.climb));
  },
  aim() { const d = V3(); R.camera.getWorldDirection(d); return d; },
  /* another player's car (or bike) on my screen: is p inside it? */
  remoteCarAt(p, pad = 0.05) {
    if (!Coop.live()) return null;
    for (const [peer, C] of Coop.cars) {
      const T = CAR_TYPES[C.key.split('|')[0]]; if (!T) continue;
      const o = C.m.root.position, dx = p.x - o.x, dz = p.z - o.z; if (Math.abs(dx) > 4 || Math.abs(dz) > 4) continue;
      const cy = Math.cos(C.yaw), sy = Math.sin(C.yaw), lx = dx * cy - dz * sy, lz = dx * sy + dz * cy, pd = pad + (T.bike ? 0.22 : 0);
      if (Math.abs(lx) < T.w / 2 + pd && Math.abs(lz) < T.len / 2 + pd && p.y > o.y - 0.05 && p.y < o.y + T.h + 0.25) return { kind: 'rcar', peer, C };
    }
    return null;
  },
  /* what's right in front of you, close enough to slap a charge onto */
  plantTarget() {
    const o = R.camera.position, d = this.aim();
    let best = null, bd = 2.6;
    const near = (p, rr) => { const v = p.clone().sub(o), t = v.dot(d); if (t < 0.2 || t > bd) return false; return v.addScaledVector(d, -t).length() < rr ? t : false; };
    for (const e of Enemies.list) { if (!e.root || !e.hum) continue; const t = near(V3(e.pos.x, e.pos.y + 1.1, e.pos.z), 0.6); if (t !== false) { bd = t; best = { kind: 'ped', e }; } }
    if (Coop.live()) for (const rp of Coop.targets()) { if (rp.cv) continue; const t = near(Coop.chest(rp), 0.6); if (t !== false) { bd = t; best = { kind: 'rp', rp }; } }
    for (let s = 0.4; s < bd; s += 0.2) {
      const p = o.clone().addScaledVector(d, s);
      for (const c of Traffic.cars) if (!c.disposed && Math.abs(c.pos.x - p.x) < 4 && Math.abs(c.pos.z - p.z) < 4 && c.contains(p, c.T.bike ? 0.25 : 0.05) && p.y < c.y + c.T.h + 0.3) return { kind: 'car', c, at: p };
      const rc = this.remoteCarAt(p, 0.05); if (rc) return Object.assign(rc, { at: p });
    }
    return best;
  },
  update(dt) {
    if (Game.mode !== OpenWorld || !OpenWorld.active) return;
    if (this.can()) {
      const sl = Util.slots();
      for (let i = 0; i < 3; i++) if (Input.pressed(UTIL_KEYS[i])) { if (sl[i]) this.use(sl[i]); else { UI.toast(`Utility slot ${UTIL_LBL[i]} is empty. Kimo's Demolition on Pier 38 sells C4 and pipe bombs.`, '', 2200); Sfx.deny(); } }
      if (Input.pressed('KeyX')) this.detonate();
    }
    for (let i = this.list.length - 1; i >= 0; i--) { const o = this.list[i]; if (o.gone) { this.list.splice(i, 1); continue; } this.tick(o, dt); }
    this.chip(dt);
  },
  use(id) { if (id === 'c4') this.useC4(); else if (id === 'pipebomb') this.usePipe(); },
  useC4() {
    if (!Util.take('c4')) { UI.toast('Out of C4. Take back a charge you have not set off (E), or respawn for a full set.', '', 2600); Sfx.deny(); return; }
    const tgt = this.plantTarget();
    const o = { kind: 'c4', mesh: this.model('c4'), t: 0, vel: V3(), host: null, flying: false, mine: true };
    R.scene.add(o.mesh); this.list.push(o);
    if (tgt) {
      const at = tgt.at ? tgt.at : tgt.kind === 'ped' ? V3(tgt.e.pos.x, tgt.e.pos.y + 1.15, tgt.e.pos.z) : Coop.chest(tgt.rp);
      o.mesh.position.copy(at); o.mesh.rotation.set(rand(-0.3, 0.3), rand(0, TAU), rand(-0.3, 0.3));
      this.stick(o, tgt);
      Sfx.tone({ freq: 1800, type: 'square', gain: 0.05, dur: 0.06 }); Sfx.noise({ type: 'lowpass', freq: 600, gain: 0.15, dur: 0.08 });
      if (tgt.kind === 'ped' && !tgt.e.dead && tgt.e.ow === 'ped') { tgt.e.panic(Player.pos, { force: true }); StreetLife.say(tgt.e, pick(['Is that a bomb?!', 'Get it off me!', 'What did you put on me?!']), 'argue', 2.4); }
    } else this.throwIt(o, 13.5, 2.6);
    if (Util.count('c4') === 0 && !this.toldX) { this.toldX = true; UI.toast('Last charge out. X sets them all off.', 'gold', 2400); }
  },
  usePipe() {
    if (!Util.take('pipebomb')) { UI.toast('Out of pipe bombs. You get them back when you respawn.', '', 2400); Sfx.deny(); return; }
    const o = { kind: 'pipebomb', mesh: this.model('pipebomb'), t: 0, vel: V3(), host: null, flying: false, fuse: BOOM_DEF.pipebomb.fuse, spin: V3(rand(4, 9), rand(-3, 3), rand(-3, 3)), mine: true };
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
    else if (tgt.kind === 'rcar') {
      o.host = tgt; tgt.C.m.root.attach(o.mesh);
      Coop.emit('fx', { k: 'c4on', to: tgt.peer, n: Save.data.username || 'Someone', car: 1 });
    } else if (tgt.kind === 'rp') {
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
      const lost = H.kind === 'ped' ? !Enemies.list.includes(H.e) : H.kind === 'car' ? H.c.disposed : H.kind === 'rp' ? (!Coop.remotes.has(H.rp.peer) || H.rp.dn || !Coop.live())
        : H.kind === 'rcar' ? (Coop.cars.get(H.peer) !== H.C || !Coop.live()) : false;
      if (lost) this.unstick(o);
    }
    if (o.flying) this.fly(o, dt);
    if (o.kind === 'c4') { const led = o.mesh.userData.led; if (led) led.visible = (o.t % 0.8) < 0.12; }
    else {
      o.fuse -= dt;
      if ((o.sparkT = (o.sparkT || 0) - dt) <= 0) { o.sparkT = 0.05; const p = o.mesh.localToWorld(V3(0.2, 0.05, 0)); FX.particles(p, 2, FX.geo.spark, FX.mat('#ffd36b', true), 1.6, 0.25, 2); }
      if ((o.hissT = (o.hissT || 0) - dt) <= 0) { o.hissT = 0.5; Sfx.noise({ type: 'highpass', freq: 4000, gain: 0.05 * Sfx.distGain(o.mesh.position), dur: 0.5 }); }
      if (o.fuse <= 0) this.explode(o);
    }
  },
  fly(o, dt) {
    const W = World.cur, p = o.mesh.position, steps = Math.max(1, Math.ceil(o.vel.length() * dt / 0.15)), h = dt / steps;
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
        if (Coop.live()) for (const rp of Coop.targets()) if (!rp.cv && Math.abs(rp.pos.x - p.x) < 0.6 && Math.abs(rp.pos.z - p.z) < 0.6 && p.y > rp.pos.y + 0.3 && p.y < rp.pos.y + 1.9) { this.stick(o, { kind: 'rp', rp }); return; }
        const rc = this.remoteCarAt(p, 0.08); if (rc) { this.stick(o, rc); Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.12 * Sfx.distGain(p), dur: 0.06 }); return; }
      }
      for (const c of Traffic.cars) {
        if (c.disposed || Math.abs(c.pos.x - p.x) > 4 || Math.abs(c.pos.z - p.z) > 4 || !c.contains(p, c.T.bike ? 0.25 : 0.04) || p.y > c.y + c.T.h + 0.25 || p.y < c.y) continue;
        if (o.kind === 'c4') { this.stick(o, { kind: 'car', c }); Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.12 * Sfx.distGain(p), dur: 0.06 }); return; }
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
  /* a charge of yours that you have not set off, close enough to take back */
  pickable() {
    if (!this.can()) return null;
    const P = V3(Player.pos.x, Player.pos.y + 0.9, Player.pos.z);
    let best = null, bd = 1.7;
    for (const o of this.list) {
      if (o.kind !== 'c4' || o.gone || !o.mine || o.flying) continue;
      const d = o.mesh.getWorldPosition(V3()).distanceTo(P); if (d < bd) { bd = d; best = o; }
    }
    return best;
  },
  pickUp(o) {
    if (!o || o.gone) return;
    o.gone = true; if (o.mesh.parent) o.mesh.parent.remove(o.mesh);
    Util.give('c4'); Sfx.noise({ type: 'bandpass', freq: 1200, q: 1.2, gain: 0.15, dur: 0.1 }); Sfx.tone({ freq: 1500, type: 'square', gain: 0.04, dur: 0.05 });
    UI.toast(`Took the charge back. C4 ${Util.count('c4')}/${Util.max('c4')}.`, 'gold', 1600);
  },
  detonate() {
    const mine = this.list.filter(o => o.kind === 'c4' && !o.gone && o.mine);
    if (!mine.length) { if (Util.count('c4') > 0) UI.toast(`No charges out. ${UTIL_LBL[Math.max(0, Util.slotOf('c4'))]} throws or plants one.`, '', 1800); return; }
    Sfx.tone({ freq: 1600, type: 'square', gain: 0.06, dur: 0.07 }); Sfx.tone({ freq: 2100, type: 'square', gain: 0.06, dur: 0.07, delay: 0.09 });
    mine.forEach((o, i) => { o.gone = 'pending'; OpenWorld.later(0.18 + i * 0.07, () => this.explode(o)); });
  },
  explode(o) {
    if (o.gone === true) return; o.gone = true;
    const p = o.mesh.getWorldPosition(V3()), D = BOOM_DEF[o.kind];
    if (o.mesh.parent) o.mesh.parent.remove(o.mesh);
    // stuck on another player or their car: they take the full blast, wherever it is on their screen
    const H = o.host, on = H ? (H.kind === 'rp' ? H.rp.peer : H.kind === 'rcar' ? H.peer : 0) : 0;
    Blast.fx(p, D.r);
    Blast.ctx = { on, pv: D.pvp };
    try { OpenWorld.blast(p, D.r, D.dmg, true, null); } finally { Blast.ctx = null; }
  },
  /* another player's explosion: we see and hear it, it knocks over our people and cars, and it hurts us */
  remote(m, d) {
    if (d.k === 'c4on') {
      if (d.to !== Coop.me()) return;
      const rp = Coop.remotes.get(m.peer);
      UI.toast(`${rp ? rp.n : cleanName(d.n)} stuck C4 on ${d.car ? 'your ride. Get out and run!' : 'you. Get away from them!'}`, 'red', 3600); Sfx.tone({ freq: 1600, type: 'square', gain: 0.06, dur: 0.08 });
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
    Blast.walls(p, r, dmg);
    Blast.hurtMe(p, r, d, Coop.remotes.get(m.peer));
  },
  fx(p, r) { Blast.fx(p, r); },
  clear() { for (const o of this.list) if (o.mesh.parent) o.mesh.parent.remove(o.mesh); this.list.length = 0; if (this._chip) this._chip.style.display = 'none'; },
  /* you died: anything you left lying around fizzles out, and you get a fresh set */
  respawn() {
    for (const o of this.list) if (o.mine && o.kind === 'c4' && !o.gone) { o.gone = true; if (o.mesh.parent) o.mesh.parent.remove(o.mesh); }
    Util.refill();
  },
  /* the utility bar: three slots above the hotbar, with what's in them and how many are left */
  chip(dt) {
    if ((this.chipT -= dt) > 0) return; this.chipT = 0.2;
    if (!this._chip) {
      const st = document.createElement('style');
      st.textContent = '#utilBar{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:12;pointer-events:none;display:none;gap:8px;align-items:center;font-family:Nunito,sans-serif}'
        + '#utilBar .u{display:flex;align-items:center;gap:6px;padding:4px 9px 4px 5px;border-radius:9px;background:rgba(10,8,20,.6);border:1px solid rgba(255,255,255,.12);color:#fff;font-weight:800;font-size:11px;letter-spacing:.05em;text-shadow:0 1px 2px #000}'
        + '#utilBar .u.off{opacity:.45}#utilBar .k{display:grid;place-items:center;width:18px;height:18px;border-radius:5px;background:#f2ead6;color:#1a1020;font-weight:900;font-size:11px;text-shadow:none}'
        + '#utilBar .p{display:flex;gap:3px}#utilBar .p i{width:6px;height:6px;border-radius:50%;background:#ffd36b;box-shadow:0 0 4px #ffb347}#utilBar .p i.e{background:rgba(255,255,255,.18);box-shadow:none}'
        + '#utilBar .x{padding:4px 9px;border-radius:9px;background:rgba(120,20,16,.7);color:#ffd9d2;font-weight:900;font-size:11px;letter-spacing:.06em}';
      document.head.append(st);
      this._chip = h('div', { id: 'utilBar' }); document.body.append(this._chip);
    }
    const sl = Util.slots(), out = this.list.filter(o => o.kind === 'c4' && !o.gone && o.mine).length;
    const any = sl.some(Boolean) || out;
    const show = any && Game.mode === OpenWorld && OpenWorld.active && !OpenWorld.car && !OpenWorld.downing && !DeathCam.on && Player.enabled && !(typeof StreetLife !== 'undefined' && StreetLife.tum);
    const key = show ? sl.map(id => id ? id + Util.count(id) : '-').join('|') + '|' + out : '';
    if (this._chip._k === key) return; this._chip._k = key;
    this._chip.style.display = show ? 'flex' : 'none'; if (!show) return;
    this._chip.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const id = sl[i], n = id ? Util.count(id) : 0, box = h('div', { class: 'u' + (id && n ? '' : ' off') });
      box.append(h('span', { class: 'k' }, UTIL_LBL[i]));
      if (id) {
        box.append(Icon.el(id === 'c4' ? 'c4' : 'bomb', 15, id === 'c4' ? '#e8d9a8' : '#c8ced4'), document.createTextNode(id === 'c4' ? 'C4' : 'PIPE'));
        const p = h('span', { class: 'p' }); for (let j = 0; j < Util.max(id); j++) p.append(h('i', { class: j < n ? '' : 'e' })); box.append(p);
      } else box.append(document.createTextNode('EMPTY'));
      this._chip.append(box);
    }
    if (out) this._chip.append(h('div', { class: 'x' }, `X  DETONATE ${out}`));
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
    // back on your feet: every bullet, and every charge, back in your pockets
    if (!was && this.downing) Promise.resolve(r).then(() => { if (Game.mode === OpenWorld && !OpenWorld.downing) { refillAmmo(); Boom.respawn(); OpenWorld._fillT = OpenWorld.t; } });
    return r;
  };
  const refillAmmo = () => {
    if (typeof Arsenal !== 'undefined') Arsenal.ammo = {};
    const g = Player.gun; if (g) { g.mag = g.def.mag; g.reserve = g.def.reserve; }
    Player.reloadT = 0; if (HUD.update) HUD.update();
  };
  const hurt0 = OpenWorld.onHurt;
  OpenWorld.onHurt = function (e, o, wasDead) { const r = hurt0.apply(this, arguments); if (!wasDead) Fear.onHurt(e, o || {}); return r; };
  // walk up to a charge you have not set off: E takes it back
  const fo0 = OpenWorld.footOptions;
  OpenWorld.footOptions = function () {
    const o = Boom.pickable();
    if (o && Util.count('c4') < Util.max('c4')) return { id: 'c4pick', text: `Take back your C4 charge (${Util.count('c4')}/${Util.max('c4')})`, fn: () => Boom.pickUp(o) };
    return fo0.apply(this, arguments);
  };
  /* explosions: building damage, they reach you inside a car, they knock you flat,
     and every one is sent to the other players in Oahu so it hurts them too */
  const bl0 = OpenWorld.blast;
  OpenWorld.blast = function (p, r, dmg, byPlayer, src) {
    const res = bl0.apply(this, arguments);
    if (Game.mode !== this || !(dmg > 0)) return res;
    Blast.walls(p, r, dmg);
    const c = this.car;
    if (c && c !== src && !this.downing) {
      const d = V3(c.pos.x, c.y + 0.8, c.pos.z).distanceTo(p);
      if (d < r) {
        const k = clamp(1 - d / (r * 1.25), 0, 1);
        Player.damage(dmg * 0.45 * k * (c.T.bike ? 0.9 : 0.55), p);
        if (c.T.bike && k > 0.4 && this.car === c && !this.downing && Player.hp > 0 && typeof PvpBike !== 'undefined') { const dir = V3(c.pos.x - p.x, 0, c.pos.z - p.z); if (dir.lengthSq() < 1e-4) dir.set(1, 0, 0); PvpBike.knockOff(dir.normalize().multiplyScalar(6 * k)); }
      }
    } else if (!c && !this.downing && Player.hp > 0 && typeof StreetLife !== 'undefined' && !StreetLife.tum && !(typeof Sea !== 'undefined' && Sea.swimming)) {
      const d = Player.pos.distanceTo(p), k = 1 - d / (r * 1.15);
      if (k > 0.42) { const dir = V3(Player.pos.x - p.x, 0, Player.pos.z - p.z); if (dir.lengthSq() < 1e-4) dir.set(rand(-1, 1), 0, rand(-1, 1)); StreetLife.startTumble({ from: Player.pos.clone(), vel: dir.normalize().multiplyScalar(5 + 7 * k), yaw: Player.yaw, side: V3(), dmg: 0 }); }
    }
    if (Coop.live()) {
      const x = Blast.ctx || {};
      Coop.emit('fx', { k: 'boom', x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), r: +(+r).toFixed(2), dmg: Math.round(dmg), pv: Math.round(x.pv || dmg * 0.45), on: x.on || 0, bp: byPlayer ? 1 : 0 });
    }
    return res;
  };
  const en = OpenWorld.enter, ex = OpenWorld.exit, up = OpenWorld.update;
  OpenWorld.enter = function () { DeathCam.clear(); Boom.clear(); Util.refill(); Fear.t = 0; Blast.live.length = 0; const r = en.apply(this, arguments); this._fillT = this.t || 0; return r; };
  OpenWorld.exit = function () { DeathCam.clear(); Boom.clear(); Fear.t = 0; Blast.live.length = 0; return ex.apply(this, arguments); };
  OpenWorld.update = function (dt) {
    const r = up.apply(this, arguments);
    if (Game.mode === this && this.W) { Boom.update(dt); Blast.update(dt); Fear.update(dt); DeathCam.update(dt); }
    return r;
  };
}
