'use strict';
/* =====================================================================
   burn.js: FIRE. Anyone can catch fire now.
     FIRE     the flames themselves: a pool of glowing puffs (works in
              every map) and a flickering fire material for solid shapes
              (Magician's Red's ankhs and ropes, its burning legs)
     Burn     who is burning. People on fire take damage every second,
              flail, and run if they can. You put yourself out by
              getting into water or crouching to roll; rain helps.
              Anyone soaked (November Rain's water) won't catch at all.
     patches  fire left on the ground: walk through it and you catch
   What sets you alight: Magician's Red, car and helicopter explosions,
   Stand bombs, and standing in a burning wreck.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
const _fiV = new THREE.Vector3(), _fiW = new THREE.Vector3();

/* each puff drawn as a soft, ragged blob worked out in the shader: no texture to sample, so a puff can
   never come out as a solid square if a texture fails to bind */
const FIRE_PUFF_FS = `
varying vec4 vCol;
varying float vRot;
varying float vVar;
#include <fog_pars_fragment>
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float ang = atan(p.y, p.x + 1e-4);
  float r = length(p) * 2.0 * (1.0 + 0.13 * sin(ang * 3.0 + vRot * 2.0 + vVar * 1.7) + 0.07 * sin(ang * 5.0 - vRot * 3.0));
  float t = 1.0 - smoothstep(0.3, 1.0, r);
  float a = t * t * vCol.a;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vCol.rgb * (0.8 + 0.2 * (1.0 - r)), a);
  #include <fog_fragment>
}`;
function firePuffs(n, fire) { const P = new Puffs(n, fire, null); P.mat.fragmentShader = FIRE_PUFF_FS; P.mat.needsUpdate = true; return P; }
const FIRE = {
  P: null, B: null, S: null, uT: { value: 0 },
  pts() {
    if (!this.P) { this.P = firePuffs(1500, true); this.B = firePuffs(1500, false); this.S = firePuffs(500, false); }
    if (this.P.pts.parent !== R.scene) { R.scene.add(this.S.pts); R.scene.add(this.B.pts); R.scene.add(this.P.pts); }
    return this.P;
  },
  /* one tongue of flame: it rises, goes white, orange, red, gone. Two layers: a solid orange body that
     reads against a bright street or sky, and a glow added on top that makes it burn on dark ones */
  flame(p, size = 0.5, vel, life) {
    const P = this.pts(), L = life || rand(0.32, 0.6);
    const x = p.x + rand(-0.05, 0.05), z = p.z + rand(-0.05, 0.05), vx = (vel ? vel.x : 0) + rand(-0.3, 0.3), vy = (vel ? vel.y : 1.8) + rand(-0.2, 0.4), vz = (vel ? vel.z : 0) + rand(-0.3, 0.3);
    P.emit(x, p.y, z, vx, vy, vz, size, size, L, 0.9, 1, 0.9, 0.6, 2.4);
    const k = Math.random();
    this.B.emit(x, p.y, z, vx * 0.9, vy * 0.85, vz * 0.9, size * 0.9, size * 0.35, L * 0.85, 0.95, 1, lerp(0.78, 0.34, k), lerp(0.26, 0.05, k), 2.2);
  },
  ember(p, vel) { this.pts().emit(p.x, p.y, p.z, vel.x, vel.y, vel.z, 0.09, 0.09, rand(0.8, 1.6), 1, 1, 0.7, 0.3, -6); },
  smoke(p, size = 0.6, shade = 0.18) {
    this.pts(); const v = shade;
    this.S.emit(p.x, p.y, p.z, rand(-0.2, 0.2), rand(0.7, 1.2), rand(-0.2, 0.2), size * 0.5, size * 1.6, rand(1.2, 2), 0.32, v, v * 0.97, v * 0.94, 0.4);
  },
  steam(p, n = 8) { for (let i = 0; i < n; i++) { this.pts(); this.S.emit(p.x + rand(-0.3, 0.3), p.y + rand(0, 0.6), p.z + rand(-0.3, 0.3), rand(-0.4, 0.4), rand(1, 2), rand(-0.4, 0.4), 0.4, 1.4, rand(0.8, 1.3), 0.35, 0.92, 0.94, 0.96, 0.5); } },
  /* a burst of fire (an explosion, an ankh landing) */
  burst(p, r = 2, n = 30) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), up = rand(-0.2, 1), s = rand(0.4, 1) * r * 3.2;
      this.flame(p.clone().add(V3(rand(-0.2, 0.2), rand(-0.1, 0.3), rand(-0.2, 0.2))), rand(0.5, 1.0) * Math.min(2, 0.5 + r * 0.35), V3(Math.cos(a) * s * Math.sqrt(1 - up * up), up * s + 1.2, Math.sin(a) * s * Math.sqrt(1 - up * up)), rand(0.35, 0.7));
    }
    for (let i = 0; i < n / 3; i++) this.ember(p, V3(rand(-5, 5), rand(2, 7), rand(-5, 5)));
    for (let i = 0; i < 4; i++) this.smoke(p.clone().add(V3(rand(-r, r) * 0.4, 0.3, rand(-r, r) * 0.4)), r * 0.8, 0.16);
  },
  /* the fire material for solid shapes: flickering and see-through. Normal blending so it stays orange
     in daylight (an added glow washes out to white on a bright street); o.add for the added kind */
  VS: `varying vec3 vP; varying vec3 vN; varying vec3 vV;
void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
  FS: `uniform float uT; uniform float uA; uniform float uS; uniform vec3 uC1; uniform vec3 uC2;
varying vec3 vP; varying vec3 vN; varying vec3 vV;
float hs(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hs(i), hs(i + vec3(1,0,0)), f.x), mix(hs(i + vec3(0,1,0)), hs(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hs(i + vec3(0,0,1)), hs(i + vec3(1,0,1)), f.x), mix(hs(i + vec3(0,1,1)), hs(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 q = vP * uS + vec3(0.0, -uT * 2.8, uT * 0.5);
  float n = ns(q) * 0.58 + ns(q * 2.13 + 7.0) * 0.3 + ns(q * 4.37 + 3.0) * 0.12;
  // never a NaN: the bloom after this would spread one bad pixel into black squares
  vec3 N = vN / max(length(vN), 1e-4), V = vV / max(length(vV), 1e-4);
  float fr = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 1.6);
  float core = clamp(n * 1.3 - fr * 0.45, 0.0, 1.0);
  vec3 col = mix(uC2, uC1, core * core);
  float a = uA * clamp(n * 1.5 - 0.2, 0.0, 1.0) * (0.5 + 0.5 * (1.0 - fr));
  gl_FragColor = vec4(col, a);
}`,
  mat(o = {}) {
    return new THREE.ShaderMaterial({
      uniforms: { uT: this.uT, uA: { value: o.a != null ? o.a : 1 }, uS: { value: o.s || 3 }, uC1: { value: new THREE.Color(o.c1 || '#fff2b0') }, uC2: { value: new THREE.Color(o.c2 || '#ff4a12') } },
      vertexShader: this.VS, fragmentShader: this.FS, transparent: true, depthWrite: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide
    });
  },
  update(dt) {
    this.uT.value += dt;
    if (!this.P) return;
    const sc = R.renderer.domElement.height * 0.5 * R.camera.projectionMatrix.elements[5];
    this.P.update(dt, sc); this.B.update(dt, sc); this.S.update(dt, sc);
  }
};

/* ---------------- what a flying thing runs into (shared by the new Stands' shots) ---------------- */
const PSweep = {
  /* the first wall, post or car along a segment, with the face it hit */
  world(a, dir, len) {
    const W = World.cur; if (!W) return null;
    const mid = a.clone().addScaledVector(dir, len / 2), near = W.grid ? W.grid.near(mid.x, mid.z, len / 2 + 2) : W.boxes;
    let t = len, hb = null;
    for (const b of near) { if (b.noBullet && !b.car) continue; const q = rayBox(a, dir, b, t); if (q < t) { t = q; hb = b; } }
    if (!hb) return null;
    const p = a.clone().addScaledVector(dir, t), n = V3(); let best = 1e9;
    for (const [ax, s, v] of [['x', -1, hb.min.x], ['x', 1, hb.max.x], ['y', -1, hb.min.y], ['y', 1, hb.max.y], ['z', -1, hb.min.z], ['z', 1, hb.max.z]]) { const d = Math.abs(p[ax] - v); if (d < best) { best = d; n.set(0, 0, 0); n[ax] = s; } }
    return { t, p, n, b: hb };
  },
  /* the first person (NPC or other player) the segment passes through. skip: a Set of ones to ignore */
  body(a, dir, len, rad = 0.1, skip) {
    let best = null, bt = len;
    for (const x of G3.all()) {
      if (x.dead || (skip && skip.has(x))) continue;
      const p = x.pos; if (Math.abs(p.x - a.x) > len + 2 || Math.abs(p.z - a.z) > len + 2 || Math.abs(p.y - a.y) > len + 3) continue;
      let t = Infinity;
      if (G3.isP(x)) {
        // players can be crouched, on a bike or lying down: test against their chest and belly
        for (const c of [G3.chest(x), G3.chest(x).add(V3(0, -0.5, 0)), G3.chest(x).add(V3(0, 0.42, 0))]) {
          const v = c.clone().sub(a), u = clamp(v.dot(dir), 0, len), d = v.addScaledVector(dir, -u).length();
          if (d < 0.36 + rad && u < t) t = u;
        }
      } else {
        const r = 0.3 * ((x.hum && x.hum.cfg && x.hum.cfg.bulk) || 1) + rad;
        if (Math.hypot(a.x - p.x, a.z - p.z) < r && a.y > p.y && a.y < p.y + 1.6) t = 0;
        else t = Math.min(rayCylY(a, dir, p.x, p.z, r, p.y - rad, p.y + 1.55), raySphere(a, dir, G3.head(x), 0.17 + rad));
      }
      if (t < bt) { bt = t; best = x; }
    }
    return best ? { x: best, t: bt, p: a.clone().addScaledVector(dir, bt) } : null;
  },
  /* where I'm aiming: the point the crosshair is on (up to range) */
  aim(range = 80) {
    const eye = R.camera.position.clone(), f = Player.forward();
    const w = this.world(eye, f, range), b = this.body(eye.clone().addScaledVector(f, 0.6), f, (w ? w.t : range) - 0.6, 0.05);
    if (b) return { p: b.p, x: b.x };
    return { p: w ? w.p : eye.addScaledVector(f, range), x: null, wall: w };
  }
};

/* the body points flames come off a person */
const BURN_PTS = ['chest', 'spine', 'head', 'handL', 'handR', 'elL', 'elR', 'kneeL', 'kneeR', 'hips', 'shL', 'shR'];
/* tongues of flame standing up off a burning body (solid shapes read in daylight; the puffs add the glow) */
const BurnVis = {
  on: new Map(), frame: 0, geo: null, mat: null,
  SPOTS: [['chest', 0.78, -0.12, 2.1], ['hips', 0.62, -0.05, 1.9], ['head', 0.5, 0.05, 1.45], ['shL', 0.42, -0.04, 1.05], ['shR', 0.42, -0.04, 1.05], ['elL', 0.32, -0.06, 0.85], ['elR', 0.32, -0.06, 0.85], ['handL', 0.3, -0.04, 0.75], ['handR', 0.3, -0.04, 0.75], ['kneeL', 0.42, -0.16, 1.15], ['kneeR', 0.42, -0.16, 1.15]],
  touch(hum) {
    let E = this.on.get(hum);
    if (!E) {
      if (!this.geo) { this.geo = new THREE.ConeGeometry(0.1, 1, 10, 1, true); this.geo.translate(0, 0.5, 0); this.mat = FIRE.mat({ s: 5.5 }); }
      E = { list: [], seen: 0 };
      for (const [jn, h, oy, w] of this.SPOTS) {
        const j = hum.j[jn]; if (!j) continue;
        const m = new THREE.Mesh(this.geo, this.mat); m.castShadow = false; m.renderOrder = 3; m.frustumCulled = false;
        j.add(m); E.list.push({ m, j, h, oy, w, ph: rand(0, TAU) });
      }
      this.on.set(hum, E);
    }
    E.seen = this.frame;
  },
  tick() {
    const t = FIRE.uT.value;
    for (const [hum, E] of this.on) {
      if (E.seen < this.frame - 1) { for (const T of E.list) if (T.m.parent) T.m.parent.remove(T.m); this.on.delete(hum); continue; }
      for (const T of E.list) {
        // stand upright in the world, whatever the limb is doing
        T.j.getWorldQuaternion(_fiQ); T.m.quaternion.copy(_fiQ).invert();
        T.j.getWorldScale(_fiW); const s = 1 / Math.max(0.3, _fiW.y);
        const f = 0.75 + 0.3 * Math.sin(t * 13 + T.ph) + 0.15 * Math.sin(t * 29 + T.ph * 3);
        T.m.scale.set(T.w * s * (1 + 0.15 * Math.sin(t * 9 + T.ph)), T.h * f * s, T.w * s * (1 + 0.15 * Math.cos(t * 10 + T.ph)));
        T.m.position.set(0, T.oy, 0);
      }
    }
    this.frame++;
  },
  clear() { for (const E of this.on.values()) for (const T of E.list) if (T.m.parent) T.m.parent.remove(T.m); this.on.clear(); }
};
const _fiQ = new THREE.Quaternion();
function burnBody(hum, dt, k = 1) {
  if (!hum || !hum.j) return;
  BurnVis.touch(hum);
  let n = dt * 40 * k; const J = hum.j;
  while (n > 0) {
    if (n < 1 && Math.random() > n) break; n -= 1;
    const j = J[pick(BURN_PTS)]; if (!j) continue;
    j.getWorldPosition(_fiV);
    FIRE.flame(_fiV.add(V3(rand(-0.08, 0.08), rand(-0.05, 0.1), rand(-0.08, 0.08))), rand(0.3, 0.55), V3(0, rand(1.4, 2.2), 0), rand(0.3, 0.55));
  }
  if (Math.random() < dt * 3 * k) { J.chest.getWorldPosition(_fiV); FIRE.smoke(_fiV.add(V3(0, 0.4, 0)), 0.5); }
}

/* ---------------- who is burning ---------------- */
const Burn = {
  me: { t: 0, by: null, acc: 0, told: 0, rollTold: false },
  npcs: new Set(), patches: [], el: null, _bt: 0, _ct: 0,
  NPC_DPS: 10, ME_DPS: 7,
  /* set anyone a move can reach on fire (I did it) */
  ignite(x, secs) {
    if (!x || x.dead || !(secs > 0)) return;
    if (G3.isP(x)) { PT.send(x, { bn: +Math.min(secs, 10).toFixed(1) }); x.rp._bnVis = performance.now() + secs * 1000; return; }
    if (x.remote) { SX.run(x, 'burn', { s: +secs.toFixed(1) }); x._bnVis = performance.now() + secs * 1000; return; }
    this.npc(x, secs, SK.me());
  },
  /* the owner of a person sets them burning */
  npc(e, secs, by) {
    if (!e || e.dead || e._erased) return;
    const x = ES.get(e);
    if (x.wet > 0.3) { x.wet = Math.max(0, x.wet - 0.6); FIRE.steam(G3.chest(e), 6); this.hiss(e.pos); return; }
    const was = e._bn > 0;
    e._bn = Math.min(12, Math.max(e._bn || 0, secs)); e._bnBy = by; this.npcs.add(e);
    if (!was) {
      FX.text(G3.head(e).add(V3(0, 0.45, 0)), 'ON FIRE', '#ff8a2a', 0.3, 0.9);
      if (e.panic && e.ow === 'ped') e.panic(Player.pos.clone(), { force: true });
    }
  },
  /* me, set alight by someone else (or the world) */
  igniteMe(secs, by) {
    if (!Player.enabled || Player.downed || Player.out || OpenWorld.downing || !(secs > 0)) return;
    if (SK.iframed && SK.iframed()) return;
    if (this.wetMe()) { FIRE.steam(Player.pos.clone().add(V3(0, 0.8, 0)), 6); this.hiss(Player.pos); return; }
    const M = this.me, was = M.t > 0;
    M.t = Math.min(10, Math.max(M.t, secs)); M.by = by || null;
    if (!was) {
      Sfx.noise({ type: 'bandpass', freq: 700, sweep: 900, q: 0.7, gain: 0.2, dur: 0.5 });
      if (M.told < 2) { M.told++; UI.toast("You're on fire! Crouch to roll it out, or get in water.", 'red', 3200); }
    }
  },
  wetMe() { return typeof Sea !== 'undefined' && (Sea.swimming || Sea.wading > 0.35); },
  hiss(p) { Sfx.noise({ type: 'highpass', freq: 2600, q: 0.6, gain: 0.12 * (Sfx.distGain ? Sfx.distGain(p) : 1), dur: 0.5 }); },
  out(e) { e._bn = 0; this.npcs.delete(e); },
  /* fire on the ground: anyone walking through catches. mine: it burns other people for me */
  patch(p, r = 1.8, life = 4, mine = true) {
    const fy = floorUnder(p.clone().add(V3(0, 0.6, 0))), q = V3(p.x, Number.isFinite(fy) && Math.abs(fy - p.y) < 2 ? fy : p.y, p.z);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: '#1a0d06', transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    disc.rotation.x = -Math.PI / 2; disc.position.copy(q).add(V3(0, 0.03, 0)); R.scene.add(disc);
    this.patches.push({ p: q, r, t: 0, life, mine, disc, acc: 0 });
    if (this.patches.length > 14) this.dropPatch(0);
  },
  dropPatch(i) { const P = this.patches[i]; if (!P) return; if (P.disc.parent) P.disc.parent.remove(P.disc); P.disc.geometry.dispose(); P.disc.material.dispose(); this.patches.splice(i, 1); },
  /* ---------------- every frame ---------------- */
  tick(dt) {
    const now = performance.now(), rain = typeof Realism !== 'undefined' ? Realism.raining || 0 : 0;
    // people burning
    let shown = 0;
    for (const e of this.npcs) {
      if (e.dead || e._erased || !e.pos || !(e._bn > 0)) { this.npcs.delete(e); if (e) e._bn = 0; continue; }
      const x = e.sx;
      if (x && x.wet > 0.2) { FIRE.steam(G3.chest(e), 6); this.hiss(e.pos); this.out(e); continue; }
      e._bn -= dt * (1 + rain * 1.5);
      if (!e.remote) {
        e._bnA = (e._bnA || 0) + this.NPC_DPS * dt;
        // burn ticks don't set off the red hit flash: four flashes a second would be a strobe
        if (e._bnA >= 2.5) { const d = e._bnA, f0 = e.flash || 0; e._bnA = 0; ES.hurt(e, d, e._bnBy || 'fire'); if ('flash' in e) e.flash = f0; }
      }
      if (e.hum && shown < 16 && e.pos.distanceToSquared(Player.pos) < 4900) { shown++; burnBody(e.hum, dt); }
      if (e._bn <= 0) this.out(e);
    }
    // people someone else set alight that I can only see
    for (const e of Enemies.list) if (e._bnVis > now && !(e._bn > 0) && e.hum && !e.dead) burnBody(e.hum, dt);
    // me
    this.tickMe(dt, rain);
    // fire on the ground
    for (let i = this.patches.length - 1; i >= 0; i--) {
      const P = this.patches[i]; P.t += dt;
      const k = 1 - P.t / P.life;
      if (k <= 0) { this.dropPatch(i); continue; }
      P.disc.material.opacity = 0.4 * Math.min(1, k * 3);
      let n = dt * P.r * P.r * 9 * Math.min(1, k * 2);
      while (n > 0) { if (n < 1 && Math.random() > n) break; n--; const a = rand(0, TAU), d = Math.sqrt(Math.random()) * P.r; FIRE.flame(V3(P.p.x + Math.cos(a) * d, P.p.y + 0.08, P.p.z + Math.sin(a) * d), rand(0.35, 0.7) * Math.min(1, k * 2 + 0.3), V3(0, rand(1.4, 2.6), 0)); }
      if ((P.acc += dt) < 0.25) continue; P.acc = 0;
      const inside = q => Math.hypot(q.x - P.p.x, q.z - P.p.z) < P.r && Math.abs(q.y - P.p.y) < 1.5;
      if (P.mine) for (const x of G3.all()) { if (!x.dead && inside(x.pos) && !(G3.isP(x) ? x.rp._bnVis > now + 1500 : x._bn > 1.5 || x._bnVis > now + 1500)) this.ignite(x, 3); }
      else if (!P.mine && inside(Player.pos)) this.igniteMe(2.5, P.by || null);
    }
    // a burning wreck burns whoever stands in it
    if ((this._ct -= dt) <= 0) {
      this._ct = 0.3;
      if (typeof Traffic !== 'undefined' && Traffic.cars && Game.mode === OpenWorld && !OpenWorld.car)
        for (const c of Traffic.cars) if (c.wreck && c.burnT > 8 && Math.hypot(c.pos.x - Player.pos.x, c.pos.z - Player.pos.z) < 2.2) { this.igniteMe(2.5, null); break; }
    }
  },
  tickMe(dt, rain) {
    const M = this.me;
    if (!(M.t > 0)) { if (this.el) this.ui(false); return; }
    if (Player.downed || Player.out || !Player.enabled || OpenWorld.downing) { M.t = 0; this.ui(false); return; }
    if (this.wetMe()) { M.t = 0; FIRE.steam(Player.pos.clone().add(V3(0, 0.9, 0)), 10); this.hiss(Player.pos); UI.toast('The water put you out.', 'gold', 1600); this.ui(false); return; }
    const roll = Input.held('KeyC');
    if (roll && !M.rollTold) { M.rollTold = true; UI.toast('Stop, drop and roll: the flames are dying down.', 'gold', 2000); }
    M.t -= dt * (1 + rain * 1.5) * (roll ? 3 : 1);
    M.acc += this.ME_DPS * dt;
    if (M.acc >= 2.5) {
      const d = M.acc; M.acc = 0;
      if (M.by && typeof Coop !== 'undefined' && Coop.remotes) { const rp = Coop.remotes.get(M.by); if (rp) Coop.hitBy = { peer: M.by, n: rp.n, t: performance.now() }; }
      // no red vignette or grunt every tick (that would pulse like a strobe): the steady fire glow says it
      const hh = HUD.hurt, sh = Sfx.hurt; HUD.hurt = () => {}; Sfx.hurt = () => {};
      try { Player.damage(d, Player.pos.clone().add(V3(0, 0, 0.01))); } finally { HUD.hurt = hh; Sfx.hurt = sh; }
    }
    // flames licking up from the bottom of my view
    const cam = R.camera, f = _fiW.set(0, 0, -1).applyQuaternion(cam.quaternion); f.y = 0; f.normalize();
    const r = V3(-f.z, 0, f.x);
    let n = dt * 16;
    while (n > 0) { if (n < 1 && Math.random() > n) break; n--; const p = cam.position.clone().addScaledVector(f, rand(0.5, 0.8)).addScaledVector(r, rand(-0.45, 0.45)); p.y -= rand(0.55, 0.7); FIRE.flame(p, rand(0.14, 0.24), V3(Player.vel.x * 0.9, rand(0.8, 1.3), Player.vel.z * 0.9), rand(0.25, 0.4)); }
    if (M.t <= 0) { M.t = 0; M.by = null; FIRE.smoke(Player.pos.clone().add(V3(0, 1.2, 0)), 0.6); }
    this.ui(M.t > 0);
  },
  ui(on) {
    if (!this.el) {
      if (!on) return;
      document.head.append(h('style', { id: 'bnCss' }, `#bnVeil{position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at 50% 40%,rgba(0,0,0,0) 46%,rgba(255,130,30,.22) 74%,rgba(205,45,0,.5) 100%)}
#bnTag{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:11;pointer-events:none;padding:5px 12px;border-radius:9px;background:rgba(40,10,0,.75);border:1px solid rgba(255,150,60,.6);color:#ffe2c4;font:800 12px/1.2 Arial,sans-serif;letter-spacing:.08em;white-space:nowrap}`));
      this.el = h('div', { id: 'bnVeil' }); this.tag = h('div', { id: 'bnTag', hidden: true }, ''); document.body.append(this.el, this.tag);
    }
    if (!on) { this.el.style.opacity = '0'; this.tag.hidden = true; return; }
    // a slow, gentle glow (no flashing)
    this.el.style.opacity = (0.78 + 0.14 * Math.sin(performance.now() / 420)).toFixed(2);
    this.tag.hidden = false; const s = `ON FIRE · ${Binds.label('KeyC')} to roll · water puts it out`; if (this.tag.textContent !== s) this.tag.textContent = s;
  },
  clear() {
    for (const e of this.npcs) e._bn = 0; this.npcs.clear();
    while (this.patches.length) this.dropPatch(this.patches.length - 1);
    this.me.t = 0; this.me.by = null; this.ui(false); BurnVis.clear();
  }
};

/* ---------------- wiring ---------------- */
{
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try { Burn.tick(dt); BurnVis.tick(); FIRE.update(dt); } catch (e) { console.warn('burn', e); }
    return r;
  };
  // flailing: a burning person throws their arms about
  const esa0 = ES.after;
  ES.after = function (e, x, dt) {
    const r = esa0.apply(this, arguments);
    if ((e._bn > 0 || e._bnVis > performance.now()) && !e.dead && e.hum && !(x && x.pose)) {
      const J = e.hum.j, t = performance.now() / 1000 + (e.id || 0);
      J.shL.rotation.x -= 1.1 + Math.sin(t * 11) * 0.5; J.shL.rotation.z += 0.5 + Math.sin(t * 9) * 0.3;
      J.shR.rotation.x -= 1.1 + Math.sin(t * 11 + 2) * 0.5; J.shR.rotation.z -= 0.5 + Math.sin(t * 8 + 1) * 0.3;
      J.elL.rotation.x -= 0.9; J.elR.rotation.x -= 0.9; J.head.rotation.y += Math.sin(t * 7) * 0.3;
    }
    return r;
  };
  // the owner of a person applies a teammate's fire
  const sxa0 = SX.apply;
  SX.apply = function (e, op, g, by) {
    if (op === 'burn') { if (!e.dead && !e.remote) Burn.npc(e, clamp(+g.s || 0, 0, 12), by); return; }
    return sxa0.apply(this, arguments);
  };
  // another player set me alight
  const pho0 = PHold.on;
  PHold.on = function (m, d) {
    const r = pho0.apply(this, arguments);
    if (+d.bn > 0 && !(SK.iframed && SK.iframed())) Burn.igniteMe(clamp(+d.bn, 0, 10), m.peer);
    return r;
  };
  // everyone sees me burning
  const pr0 = SK.presence;
  SK.presence = function () { const X = pr0.call(this); if (Burn.me.t > 0) X.bn = 1; return X; };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const X = this.X || {};
    if ((X.bn || this._bnVis > performance.now()) && this.hum && this.root.visible) burnBody(this.hum, dt);
    return r;
  };
  // explosions start fires
  if (typeof OpenWorld !== 'undefined' && OpenWorld.blast) {
    const bl0 = OpenWorld.blast;
    OpenWorld.blast = function (p, r, dmg, byPlayer, src) {
      const out = bl0.apply(this, arguments);
      try {
        for (const e of Enemies.list) if (!e.dead && !e.remote && e.pos.distanceTo(p) < r * 0.6) Burn.npc(e, 4, byPlayer ? SK.me() : 'fire');
        if (!this.car && !this.downing && Player.pos.distanceTo(p) < r * 0.5) Burn.igniteMe(3, null);
        FIRE.burst(p, Math.min(4, r * 0.5), 26); Burn.patch(p, Math.min(3, r * 0.4), 5, !!byPlayer);
      } catch (e) { }
      return out;
    };
  }
  const bm0 = StandCtl.boom;
  StandCtl.boom = function (p) {
    const r = bm0.apply(this, arguments);
    try { for (const e of Enemies.list) if (!e.dead && e.pos.distanceTo(p) < 3) Burn.ignite(e, 3); FIRE.burst(p, 2, 18); } catch (e) { }
    return r;
  };
  // a new world: the fire's shaders are made ready before play, not on the first flame
  if (typeof Perf !== 'undefined' && Perf.warmEffects) {
    const we0 = Perf.warmEffects;
    Perf.warmEffects = function () {
      const r = we0.apply(this, arguments);
      try {
        FIRE.pts(); BurnVis.geo || (BurnVis.geo = new THREE.ConeGeometry(0.1, 1, 10, 1, true).translate(0, 0.5, 0), BurnVis.mat = FIRE.mat({ s: 5.5 }));
        this.compileWith([FIRE.P.pts, FIRE.B.pts, FIRE.S.pts, new THREE.Mesh(BurnVis.geo, BurnVis.mat)]);
        FIRE.pts();
      } catch (e) { console.warn('warm fire', e); }
      return r;
    };
  }
  const prs0 = Player.reset;
  Player.reset = function () { const r = prs0.apply(this, arguments); Burn.me.t = 0; Burn.me.by = null; Burn.ui(false); return r; };
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { Burn.clear(); } catch (e) { } return owx0.apply(this, arguments); };
}
