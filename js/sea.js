'use strict';
/* =========================================================
   sea.js — swimming in Keehi Lagoon (and the hotel pool), and
   Crush: the riveted mechanical shark that owns the water past
   the buoy line. Swim out too far and Crush starts circling;
   keep going and it takes you.
   - Walk in from Keehi Beach, hop the sea wall railing, dive off
     a pier or the lighthouse. Steel ladders get you back out.
   - Shallow water slows you down; deep water means swimming
     (W/A/S/D, Shift to swim harder). No guns in the water.
   - A car that ends up in the sea sinks.
   ========================================================= */
const SEA_Y = -0.9, SEA_SAFE_Z = 245, SEA_KILL_Z = 290;

/* the ground under the sea: a slope at the beach, deep water past the sea wall */
{
  const pb = Phys.base;
  Phys.base = function (x, z) { const W = World.cur; if (W && W.seaFloor) { const y = W.seaFloor(x, z); if (y != null) return y; } return pb.call(this, x, z); };
}

/* the mechanical shark */
function buildCrush() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = 'YXZ';   // yaw first, then pitch the nose up or down
  const skin = Tex.make(512, 256, (g, w, h) => {
    g.fillStyle = '#8b939a'; g.fillRect(0, 0, w, h); Tex.speckle(g, w, h, 6000, ['#7d858c', '#98a0a7', '#727a81', '#a3abb2'], 1, 3, 0.5);
    g.strokeStyle = 'rgba(40,44,48,.75)'; g.lineWidth = 2;
    for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let x = 0; x <= w; x += 64) for (let y = 6; y < h; y += 12) { g.fillStyle = '#5f676e'; g.beginPath(); g.arc(x + 5, y, 2.4, 0, TAU); g.fill(); g.fillStyle = '#c4ccd2'; g.beginPath(); g.arc(x + 4.4, y - 0.6, 1, 0, TAU); g.fill(); }
    for (let y = 0; y <= h; y += 64) for (let x = 6; x < w; x += 12) { g.fillStyle = '#5f676e'; g.beginPath(); g.arc(x, y + 5, 2.4, 0, TAU); g.fill(); }
    const rr = mulberry32(9); for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(120,70,40,.22)'; g.fillRect(rr() * w, rr() * h, 4 + rr() * 10, 14 + rr() * 30); }
  });
  const metal = new THREE.MeshStandardMaterial({ color: '#c8cdd2', map: skin, roughness: 0.42, metalness: 0.78 });
  const dark = MAT.std('#3a3f45', 0.5, 0.7), steel = MAT.std('#d8dde2', 0.25, 0.9);
  const mouthM = new THREE.MeshStandardMaterial({ color: '#7a2fa3', emissive: '#3a0a5a', emissiveIntensity: 0.8, roughness: 0.6 });
  const eyeM = MAT.basic('#ff8a1a'); eyeM.toneMapped = false;
  // the hull: a torpedo along +z (nose forward)
  const prof = [[0, -3.4], [0.35, -3.2], [0.75, -2.6], [1.2, -1.6], [1.45, -0.4], [1.5, 0.6], [1.38, 1.6], [1.1, 2.5], [0.7, 3.2], [0.25, 3.7], [0, 3.8]].map(([r, y]) => new THREE.Vector2(r, y));
  const hull = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), metal); hull.rotation.x = Math.PI / 2; hull.scale.set(1, 1, 0.82); body.add(hull);
  // a lower jaw on a hinge, purple inside, steel teeth top and bottom
  const jaw = new THREE.Group(); jaw.position.set(0, -0.55, 1.6); body.add(jaw);
  const jg = new THREE.SphereGeometry(1.05, 18, 10, 0, TAU, Math.PI / 2, Math.PI / 2); jg.scale(1, 0.5, 1.9); jg.translate(0, 0.05, 1.1);
  const jm = new THREE.Mesh(jg, metal); jaw.add(jm);
  const tongue = new THREE.Mesh(new THREE.CircleGeometry(0.95, 18), mouthM); tongue.rotation.x = -Math.PI / 2; tongue.scale.set(1, 1.8, 1); tongue.position.set(0, 0.06, 1.1); jaw.add(tongue);
  const roof = new THREE.Mesh(new THREE.CircleGeometry(0.95, 18), mouthM); roof.rotation.x = Math.PI / 2; roof.scale.set(1, 1.75, 1); roof.position.set(0, -0.5, 2.7); body.add(roof);
  const tooth = new THREE.ConeGeometry(0.09, 0.34, 6);
  for (let k = 0; k < 13; k++) {
    const t = (k / 12 - 0.5) * 2.6, x = Math.sin(t) * 0.9, z = Math.cos(t) * 1.75;
    const lo = new THREE.Mesh(tooth, steel); lo.position.set(x, 0.18, 1.1 + z * 0.95); jaw.add(lo);
    const up = new THREE.Mesh(tooth, steel); up.rotation.x = Math.PI; up.position.set(x, -0.62, 2.7 + z * 0.55 - 0.9); body.add(up);
  }
  // glowing orange eyes in dark sockets
  for (const s of [-1, 1]) {
    const sock = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 14), dark); sock.position.set(s * 0.98, 0.32, 2.35); sock.rotation.y = s * 1.2; body.add(sock);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), eyeM); eye.position.set(s * 0.96, 0.32, 2.35); body.add(eye);
    for (let g = 0; g < 4; g++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.08), dark); sl.position.set(s * 1.36, 0, 1.0 - g * 0.28); sl.rotation.z = s * 0.15; body.add(sl); }
  }
  // fins: a tall dorsal blade, swept pectorals, and the bladed tail that wags
  const finShape = (pts) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }); g.translate(0, 0, -0.06); return g; };
  const dorsal = new THREE.Mesh(finShape([[-1.1, 0], [0.7, 0], [0.1, 0.5], [-1.3, 1.85], [-0.9, 0.6]]), metal); dorsal.rotation.y = -Math.PI / 2; dorsal.position.set(0, 1.12, -0.1); body.add(dorsal);
  for (const s of [-1, 1]) { const pf = new THREE.Mesh(finShape([[0, 0], [1.0, 0.1], [1.9, -0.8], [0.3, -0.35]]), metal); pf.rotation.set(Math.PI / 2, 0, s > 0 ? 0.3 : Math.PI - 0.3); pf.position.set(s * 1.1, -0.65, 0.9); pf.scale.z = s; body.add(pf); }
  const tail = new THREE.Group(); tail.position.set(0, 0, -3.25); body.add(tail);
  const tf = new THREE.Mesh(finShape([[0, 0], [-0.7, 2.3], [-1.1, 2.6], [-0.6, 0.6], [-0.9, -1.5], [-0.55, -1.4], [0, -0.2]]), metal); tf.rotation.y = Math.PI / 2; tail.add(tf);
  const blade = new THREE.Mesh(finShape([[-0.7, 2.3], [-1.6, 2.2], [-1.1, 2.6]]), steel); blade.rotation.y = Math.PI / 2; tail.add(blade);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  root.scale.setScalar(1.15);
  return { root, body, jaw, tail, dorsal };
}

const Sea = {
  swimming: false, wading: 0, warnT: 0, crush: null, cs: 'off', t: 0, climb: null, under: false,
  surfaceAt(x, z) {
    const W = World.cur; if (!W || !W.seaFloor) return null;
    for (const w of W.water || []) if (x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1) return w.y;
    return z > 123.05 ? SEA_Y : null;
  },
  /* called from the player's movement every frame (through the Stand kit's preMove hook) */
  preMove(dt, fx, fz, control) {
    const W = World.cur;
    if (!W || !W.seaFloor || Game.mode !== OpenWorld || OpenWorld.car || OpenWorld.downing) { if (this.swimming) this.setSwim(false); return; }
    const P = Player.pos;
    if (this.climb) { this.climbStep(dt); return; }
    const surf = this.surfaceAt(P.x, P.z);
    if (surf == null || P.y > surf) { if (this.swimming) this.setSwim(false); this.wading = 0; return; }
    W._q = W.grid.near(P.x, P.z, 1.2); let g; try { g = Phys.ground(Player, Phys.boxes()); } finally { W._q = null; }
    const depth = surf - g, sub = surf - P.y;
    if (!this.swimming && depth > 1.4 && sub > 1.05) this.setSwim(true, Player.vel.y);
    else if (this.swimming && (depth < 1.25 || sub < 0.5)) this.setSwim(false);
    if (this.swimming) {
      const sp = Input.held('ShiftLeft') && control ? 4.4 : 2.9, sn = Math.sin(Player.yaw), cs = Math.cos(Player.yaw);
      let wx = control ? fx * cs - fz * sn : 0, wz = control ? -fx * sn - fz * cs : 0; const wl = Math.hypot(wx, wz); if (wl > 1) { wx /= wl; wz /= wl; }
      this.v.x = damp(this.v.x, wx * sp, 2.2, dt); this.v.z = damp(this.v.z, wz * sp, 2.2, dt);
      Player.vel.x = this.v.x; Player.vel.z = this.v.z;
      const ty = surf - 1.45 + Math.sin(this.t * 2.2) * 0.05;
      Player.vel.y = damp(Player.vel.y + 17 * dt, clamp((ty - P.y) * 4, -5, 3), 5, dt);   // water holds you up: undo this frame's gravity
      Player.onGround = false; Player.sprint = false;
      if (control && Input.pressed('Space') && Math.hypot(wx, wz) > 0.1) { this.v.x += wx * 1.6; this.v.z += wz * 1.6; Sfx.noise({ type: 'lowpass', freq: 700, gain: 0.08, dur: 0.25 }); }
      this.strokeT -= dt * (Math.hypot(this.v.x, this.v.z) > 0.6 ? (sp > 3 ? 1.6 : 1) : 0.2);
      if (this.strokeT <= 0) { this.strokeT = 0.75; Sfx.noise({ type: 'bandpass', freq: 900, gain: 0.05, dur: 0.22 }); }
    } else {
      // wading: the deeper, the slower
      this.wading = clamp(sub / 1.1, 0, 1);
      const lim = 4.6 * (1 - 0.55 * this.wading), hs = Math.hypot(Player.vel.x, Player.vel.z);
      if (hs > lim) { Player.vel.x *= lim / hs; Player.vel.z *= lim / hs; }
      if (this.wading > 0.3) Player.sprint = false;
    }
  },
  setSwim(on, vy) {
    if (on === this.swimming) return;
    this.swimming = on; this.v = V3(Player.vel.x * 0.4, 0, Player.vel.z * 0.4); this.strokeT = 0;
    if (on) {
      if (Player.slot) Player.holster(true);
      this.shoot0 = Player.canShoot; Player.canShoot = false;
      const P = Player.pos, k = clamp(-(vy || 0) / 12, 0.25, 1.4);
      Sfx.noise({ type: 'lowpass', freq: 600, gain: 0.35 * k, dur: 0.5 }); Sfx.noise({ type: 'highpass', freq: 2200, gain: 0.12 * k, dur: 0.35 });
      FX.particles(V3(P.x, SEA_Y + 0.05, P.z), Math.round(10 + 18 * k), FX.geo.drop, FX.mat('#e6f6ff'), 3 + 3 * k, 0.8, 9.8);
      FX.ring(V3(P.x, SEA_Y, P.z), '#dff4ff', 2.4, 0.7);
      if (!this.told) { this.told = true; UI.toast('Swimming. Shift to swim harder. Steel ladders get you out. Stay inside the buoys.', 'gold', 4200); }
    } else {
      Player.canShoot = this.shoot0 !== undefined ? this.shoot0 : true;
    }
  },
  /* ladders: E while swimming next to one */
  ladderOpt(L) {
    if (!this.swimming || this.climb) return null;
    return { id: 'ladder' + L.x + L.z, text: 'Climb the ladder', fn: () => this.startClimb(L) };
  },
  startClimb(L) {
    const P = Player.pos;
    this.climb = { t: 0, a: P.clone(), b: V3(L.x + (L.top.x - L.x) * 0.15, L.top.y + 0.1, L.z + (L.top.z - L.z) * 0.15), c: L.top.clone() };
    this.setSwim(false); Player.vel.set(0, 0, 0);
    Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.2, dur: 0.4 });
  },
  climbStep(dt) {
    const C = this.climb; C.t += dt;
    const k1 = clamp(C.t / 1.1, 0, 1), k2 = clamp((C.t - 1.1) / 0.35, 0, 1);
    const p = k2 > 0 ? C.b.clone().lerp(C.c, smooth(k2)) : V3(lerp(C.a.x, C.b.x, smooth(k1)), lerp(C.a.y, C.b.y, k1), lerp(C.a.z, C.b.z, smooth(k1)));
    Player.pos.copy(p); Player.vel.set(0, 0, 0);
    if (Math.floor(C.t / 0.28) !== Math.floor((C.t - dt) / 0.28) && k1 < 1) Sfx.step();
    if (k2 >= 1) { this.climb = null; Player.onGround = true; for (let i = 0; i < 6; i++) FX.particles(V3(p.x, p.y + 0.4, p.z), 1, FX.geo.drop, FX.mat('#dff4ff'), 1, 0.5, 9.8); }
  },

  /* ---------- every frame in Oahu ---------- */
  update(dt) {
    const W = World.cur; if (!W || !W.seaFloor) return;
    this.t += dt;
    const P = Player.pos, cam = R.camera.position;
    // underwater tint when the camera dips below the surface (diving in from high up)
    const cs = this.surfaceAt(cam.x, cam.z), under = cs != null && cam.y < cs - 0.05;
    if (under !== this.under) { this.under = under; this.tint().style.opacity = under ? 1 : 0; }
    // the HUD: swim status and the Crush warning
    this.hud();
    // people who end up in the water are gone; cars that end up in it sink
    for (const e of Enemies.list.slice()) if (!e.dead && !e.kd && e.pos.y < -2.5 && e.pos.z > 123) Enemies.remove(e);
    for (const c of Traffic.cars) {
      if (c.disposed || c.sunk) continue;
      const deep = c.pos.z > 126.3 || (c.pos.z > 136 && c.pos.x > -150 && c.pos.x < -96);
      if (!deep || this.onPier(c.pos.x, c.pos.z)) continue;
      c.sunk = this.t; c.groundAt = () => -4.6; c.vel.multiplyScalar(0.3);
      Sfx.noise({ type: 'lowpass', freq: 400, gain: 0.5 * Sfx.distGain(c.pos), dur: 1.2 }); FX.particles(V3(c.pos.x, SEA_Y, c.pos.z), 24, FX.geo.drop, FX.mat('#e6f6ff'), 5, 1, 9.8);
      if (OpenWorld.car === c) {
        OpenWorld.exitCar(true);
        Player.pos.set(c.pos.x, SEA_Y - 1.2, c.pos.z); Player.vel.set(0, 0, 0);
        UI.toast('Your ride is going under. Swim for it.', 'red', 3000);
      }
    }
    for (const c of Traffic.cars.slice()) if (c.sunk && this.t - c.sunk > 7 && !c.disposed && OpenWorld.car !== c) Traffic.remove(c);
    this.crushTick(dt);
  },
  onPier(x, z) { return (x > -42 && x < -38 && z < 176) || (x > 196 && x < 206 && z < 205) || (x > 176 && x < 236 && z > 205 && z < 215); },
  tint() {
    if (!this._tint) { this._tint = h('div', { style: 'position:fixed;inset:0;pointer-events:none;z-index:9;opacity:0;transition:opacity .25s;background:radial-gradient(rgba(30,110,140,.35),rgba(8,40,60,.8))' }); document.body.append(this._tint); }
    return this._tint;
  },
  hud() {
    if (!this._hud) {
      this._hud = h('div', { style: 'position:fixed;left:50%;bottom:128px;transform:translateX(-50%);z-index:12;pointer-events:none;text-align:center;font-weight:900;max-width:80vw;letter-spacing:.12em;text-shadow:0 2px 4px #000;display:none' });
      document.body.append(this._hud);
    }
    const P = Player.pos, el = this._hud, show = this.swimming && Game.mode === OpenWorld && !OpenWorld.downing;
    let txt = '', col = '#cfefff', size = 13;
    if (show) {
      if (this.cs === 'circle' || this.cs === 'attack') { txt = 'TOO FAR OUT · CRUSH IS CIRCLING · SWIM BACK INSIDE THE BUOYS'; col = Math.floor(this.t * 4) % 2 ? '#ff4a3a' : '#ffd36b'; size = 16; }
      else if (this.surfaceAt(P.x, P.z) === SEA_Y && P.z > SEA_SAFE_Z - 70) txt = `SWIMMING · BUOY LINE IN ${Math.max(0, Math.round(SEA_SAFE_Z - P.z))} M`;
      else txt = 'SWIMMING';
    }
    if (el._t !== txt) { el._t = txt; el.textContent = txt; el.style.display = txt ? 'block' : 'none'; }
    if (txt) { el.style.color = col; el.style.fontSize = size + 'px'; }
  },

  /* ---------- Crush ---------- */
  crushTick(dt) {
    const P = Player.pos, out = this.swimming && this.surfaceAt(P.x, P.z) === SEA_Y && P.z > SEA_SAFE_Z && !OpenWorld.downing;
    if (this.cs === 'off') {
      if (out) { this.warnT = 0; this.startCircle(); }
      return;
    }
    const C = this.crush, R0 = C.root;
    C.tail.rotation.y = Math.sin(this.t * (this.cs === 'attack' ? 14 : 5)) * 0.45;
    if (this.cs === 'circle') {
      if (!out && P.z < SEA_SAFE_Z - 4) { this.cs = 'leave'; this.leaveT = 0; return; }
      if (out) this.warnT += dt;
      C.r = Math.max(7, C.r - dt * 1.1); C.a += dt * (6.5 / C.r);
      const x = P.x + Math.cos(C.a) * C.r, z = P.z + Math.sin(C.a) * C.r;
      R0.position.set(x, SEA_Y - 1.95 + Math.sin(this.t * 1.7) * 0.12, z);
      R0.rotation.set(0, Math.atan2(-Math.sin(C.a), Math.cos(C.a)), 0.12);
      if ((this.foamT -= dt) <= 0) { this.foamT = 0.08; FX.particles(V3(x, SEA_Y + 0.08, z), 2, FX.geo.drop, FX.mat('#f2fbff'), 1.6, 0.45, 6); }
      if ((this.humT -= dt) <= 0) { this.humT = 1.6; Sfx.tone({ freq: 46, to: 40, type: 'sawtooth', gain: 0.07, dur: 1.4 }); Sfx.tone({ freq: 92, type: 'square', gain: 0.02, dur: 0.1 }); }
      if (P.z > SEA_KILL_Z || this.warnT > 9) this.startAttack();
    } else if (this.cs === 'leave') {
      this.leaveT += dt;
      R0.position.y -= dt * 1.5; R0.translateZ(dt * 6);
      if (this.leaveT > 3) { R0.visible = false; this.cs = 'off'; }
    } else if (this.cs === 'attack') {
      // a charge along the surface, head and fin out of the water, then a breach for the last few metres
      const A = this.atk; A.t += dt;
      const head = V3(P.x, P.y + 1.45, P.z), pos = R0.position, dir = V3(head.x - pos.x, 0, head.z - pos.z);
      if (dir.lengthSq() < 1e-4) dir.set(0, 0, 1); dir.normalize();
      const mouth = pos.clone().addScaledVector(dir, 3.0), L = Math.hypot(head.x - mouth.x, head.z - mouth.z);
      A.v = Math.min(17, A.v + dt * 12);
      pos.addScaledVector(dir, Math.min(L, A.v * dt));
      const k = smooth(clamp(1 - (L - 0.5) / 6.5, 0, 1));
      const y = lerp(SEA_Y - 0.75, head.y - 0.9, k);
      const pitch = -0.55 * Math.sin(k * Math.PI * 0.9);
      pos.y = y; R0.rotation.set(pitch, Math.atan2(dir.x, dir.z), Math.sin(A.t * 9) * 0.06 * (1 - k));
      C.jaw.rotation.x = damp(C.jaw.rotation.x, 0.35 + 0.5 * k, 8, dt);
      if ((this.foamT -= dt) <= 0) { this.foamT = 0.04; FX.particles(V3(pos.x, SEA_Y + 0.08, pos.z), 4, FX.geo.drop, FX.mat('#f2fbff'), 2.6, 0.5, 9.8); }
      if (k > 0.25 && !A.splash) { A.splash = true; FX.particles(V3(pos.x, SEA_Y + 0.1, pos.z), 40, FX.geo.drop, FX.mat('#f2fbff'), 7, 1.1, 9.8, V3(0, 4, 0)); Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.5, dur: 0.7 }); }
      if (L < 0.6 || A.t > 3.2) this.bite();
    }
  },
  ensureCrush() {
    if (!this.crush || this.crush.root.parent !== R.scene) { this.crush = buildCrush(); R.scene.add(this.crush.root); }
    this.crush.root.visible = true; this.crush.jaw.rotation.x = 0; return this.crush;
  },
  startCircle() {
    const C = this.ensureCrush(), P = Player.pos;
    this.cs = 'circle'; C.r = 22; C.a = Math.atan2(P.z + 20 - P.z, 0) + Math.PI; this.foamT = 0; this.humT = 0;
    C.root.position.set(P.x + Math.cos(C.a) * C.r, SEA_Y - 2, P.z + Math.sin(C.a) * C.r);
    UI.toast('Something big is circling you. Swim back inside the buoys. Now.', 'red', 4200);
    Sfx.tone({ freq: 70, to: 40, type: 'sawtooth', gain: 0.12, dur: 2.2 });
  },
  startAttack() {
    const C = this.crush, P = Player.pos, f = V3(-Math.sin(Player.yaw), 0, -Math.cos(Player.yaw));
    this.cs = 'attack'; this.atk = { t: 0, v: 7, splash: false }; this.foamT = 0;
    C.root.position.set(P.x + f.x * 24, SEA_Y - 0.75, P.z + f.z * 24);
    UI.toast('CRUSH!', 'red', 1600);
    Sfx.tone({ freq: 220, to: 50, type: 'sawtooth', gain: 0.16, dur: 1.2 }); Sfx.noise({ type: 'highpass', freq: 3000, gain: 0.12, dur: 0.5 });
  },
  bite() {
    const C = this.crush;
    this.cs = 'feast'; C.jaw.rotation.x = 0.05;
    Sfx.noise({ type: 'highpass', freq: 1800, gain: 0.5, dur: 0.25 }); Sfx.tone({ freq: 140, to: 60, type: 'square', gain: 0.18, dur: 0.4 }); Sfx.punch(Player.pos);
    FX.blood(V3(Player.pos.x, SEA_Y + 0.3, Player.pos.z), V3(0, 1, 0)); OpenWorld.shake(1.2);
    this.setSwim(false);
    this.crushKill = true;
    Player.hp = 0; StandCtl.desummon(true);
    OpenWorld.down('wasted');
  },
  /* the death camera's view of Crush taking you down (mayhem.js asks for it) */
  feastTick(dt, body, t) {
    const C = this.crush; if (!C) return;
    const R0 = C.root;
    if (t < 0.6) { R0.position.y += dt * 2.2; R0.rotation.x = damp(R0.rotation.x, -0.9, 4, dt); }
    else { R0.rotation.x = damp(R0.rotation.x, 0.7, 2, dt); R0.translateZ(dt * 7); R0.position.y -= dt * 2.6; }
    C.tail.rotation.y = Math.sin(t * 16) * 0.5;
    if (body) { C.jaw.updateMatrixWorld(true); body.root.position.copy(C.jaw.localToWorld(V3(0, 0.3, 2.4))); body.root.rotation.set(R0.rotation.x + 1.2, R0.rotation.y, 0.4); }
    if (t > 0.5 && t < 0.62) { FX.particles(V3(R0.position.x, SEA_Y + 0.1, R0.position.z), 30, FX.geo.drop, FX.mat('#f2fbff'), 6, 1.1, 9.8); Sfx.noise({ type: 'lowpass', freq: 450, gain: 0.5, dur: 0.8 }); }
  },
  endFeast() { if (this.crush) this.crush.root.visible = false; this.cs = 'off'; this.warnT = 0; this.crushKill = false; },
  reset() { this.swimming = false; this.climb = null; this.cs = 'off'; this.warnT = 0; this.crushKill = false; if (this.crush) { if (this.crush.root.parent) this.crush.root.parent.remove(this.crush.root); this.crush = null; } if (this._tint) this._tint.style.opacity = 0; this.under = false; if (this._hud) { this._hud.style.display = 'none'; this._hud._t = ''; } },

  /* another player swimming: low in the water, arms going */
  remoteSwim(rp, dt) {
    rp._sw = (rp._sw || 0) + dt * 5;
    const a = rp._sw, hm = rp.hum;
    hm.set({ shL: [-2.6 + Math.sin(a) * 1.4, 0, 0.3], shR: [-2.6 - Math.sin(a) * 1.4, 0, -0.3], elL: [-0.4], elR: [-0.4], hipL: [Math.sin(a * 1.3) * 0.3], hipR: [-Math.sin(a * 1.3) * 0.3] });
    if ((rp._swF = (rp._swF || 0) - dt) <= 0) { rp._swF = 0.3; FX.particles(V3(rp.pos.x, SEA_Y + 0.05, rp.pos.z), 1, FX.geo.drop, FX.mat('#f2fbff'), 1.2, 0.4, 6); }
  }
};

{
  /* hook into the player's movement: the Stand kit's preMove runs every frame, so swimming rides along with it */
  const pm0 = SK.preMove;
  SK.preMove = function (dt, fx, fz, control) { pm0.apply(this, arguments); Sea.preMove(dt, fx, fz, control); };
  Player.preMove = SK.preMove;
  const en = OpenWorld.enter, ex = OpenWorld.exit, up = OpenWorld.update;
  OpenWorld.enter = function () { Sea.reset(); return en.apply(this, arguments); };
  OpenWorld.exit = function () { Sea.reset(); return ex.apply(this, arguments); };
  OpenWorld.update = function (dt) { const r = up.apply(this, arguments); if (Game.mode === this && this.W) Sea.update(dt); return r; };
  /* the minimap: the open sea, the beach, the piers, and the buoy line */
  const bm = OWHud.buildMap;
  OWHud.buildMap = function (W) {
    bm.apply(this, arguments);
    if (!W.seaFloor || !this.mapImg) return;
    const { cv, x0, z0, S } = this.mapImg, g = cv.getContext('2d');
    g.setTransform(S, 0, 0, S, -x0 * S, -z0 * S);
    g.fillStyle = '#245f7c'; g.fillRect(x0, 183, cv.width / S, cv.height / S);
    g.fillStyle = '#1d5470'; g.fillRect(x0, SEA_SAFE_Z, cv.width / S, cv.height / S);
    g.fillStyle = '#d9c79a'; g.fillRect(-150, 108, 54, 26);
    g.fillStyle = '#8a6a48'; for (const [a, b, c, d] of [[-42, 123, -38, 176], [196, 123, 206, 205], [176, 205, 236, 215]]) g.fillRect(a, b, c - a, d - b);
    g.strokeStyle = '#ff6a5a'; g.lineWidth = 1.4; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(-330, SEA_SAFE_Z); g.lineTo(476, SEA_SAFE_Z); g.stroke(); g.setLineDash([]);
    g.setTransform(1, 0, 0, 1, 0, 0);
  };
}
