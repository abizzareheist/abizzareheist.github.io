'use strict';
/* =====================================================================
   perf.js: keeps moves from stuttering.
     1. Effects free their geometry when they end. Explosions, rings and
        other one-shot meshes used to keep theirs on the GPU forever, so
        the more moves you used the slower it got.
     2. Explosions and rings share one unit sphere and one unit ring.
     3. Shaders are compiled ahead of time (when you load a world, change
        Stand, or meet someone with a Stand you haven't seen yet) instead
        of the first time an effect or a Stand appears, which froze the
        game for a moment.
   ===================================================================== */
const Perf = {
  unit: null,
  shared(g) { if (g) g._shared = true; return g; },
  init() {
    if (this.unit) return;
    this.unit = {
      sphere: this.shared(new THREE.SphereGeometry(1, 20, 14)),
      ring: this.shared(new THREE.RingGeometry(0.85, 1, 40)),
      tube: this.shared(new THREE.CylinderGeometry(1, 1, 1, 14, 1, true))
    };
    if (FX.geo) for (const k in FX.geo) this.shared(FX.geo[k]);
    if (FX.geo && FX.geo.tracer) this.shared(FX.geo.tracer);
  },
  /* ---- shader warm-up ---- */
  warmed: new Set(),
  sample() {
    // one of each kind of material the effects use
    const U = this.unit, out = [];
    const add = (o) => { out.push(o); return o; };
    add(new THREE.Mesh(U.sphere, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })));
    add(new THREE.Mesh(U.ring, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })));
    add(new THREE.Mesh(U.sphere, new THREE.MeshBasicMaterial({ color: '#444444', transparent: true, opacity: 0.4, depthWrite: false })));
    add(new THREE.Mesh(U.tube, new THREE.MeshBasicMaterial({ color: '#ff9ade', transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })));
    add(new THREE.Mesh(FX.geo.spark, FX.mat('#ffffff', true)));
    add(new THREE.Mesh(FX.geo.chunk, FX.mat('#777777')));
    if (FX.shardMat) add(new THREE.Mesh(FX.geo.shard, FX.shardMat));
    if (FX.shellMat) add(new THREE.Mesh(FX.geo.chunk, FX.shellMat));
    add(new THREE.Mesh(U.sphere, new THREE.MeshStandardMaterial({ color: '#7d746a', roughness: 0.95, flatShading: true })));
    add(new THREE.Mesh(U.sphere, new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 1 })));
    add(new THREE.Mesh(U.sphere, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, side: THREE.DoubleSide })));
    add(new THREE.Mesh(U.sphere, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide })));
    const tex = Tex.make(8, 8, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); }, { repeat: false });
    add(new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })));
    add(new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })));
    for (const [k, b] of [["spark", 2], ["chunk", 1], ["shard", 3]]) add(Bits.pool(FX.geo[k], b, FX.shardMat).im);
    // emerald splash, its trails, and light trails with a picture
    add(new THREE.Mesh(U.sphere, new THREE.MeshStandardMaterial({ color: "#17ff62", emissive: "#17ff62", emissiveIntensity: 0.5, flatShading: true })));
    add(new THREE.Mesh(U.tube, new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })));
    add(new THREE.Mesh(U.tube, new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })));
    add(new THREE.Mesh(U.tube, new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })));
    add(new THREE.Mesh(U.sphere, new THREE.MeshStandardMaterial({ map: tex, metalness: 0.6, roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.1 })));
    return out;
  },
  /* put things just in front of the camera for one compile, then take them away */
  compileWith(objs, scene = R.scene, cam = R.camera) {
    if (!objs.length || !R.renderer) return;
    const g = new THREE.Group(), f = cam.getWorldDirection(V3());
    g.position.copy(cam.getWorldPosition(V3())).addScaledVector(f, 4);
    for (const o of objs) { o.frustumCulled = false; g.add(o); }
    scene.add(g);
    // High and Ultra draw into the post-processing target, which needs its own version of every shader: aim at that one
    const r = R.renderer, t0 = r.getRenderTarget();
    try { r.setRenderTarget(Post.enabled && Post.ok && Post.rt ? Post.rt : null); r.compile(scene, cam); } catch (e) { console.warn("warm", e); } finally { r.setRenderTarget(t0); }
    scene.remove(g);
  },
  warmEffects() {
    if (this.warmed.has('fx')) return; this.warmed.add('fx');
    this.compileWith(this.sample());
  },
  warmStand(id) {
    if (!id || !STANDS[id] || this.warmed.has('st:' + id)) return; this.warmed.add('st:' + id);
    try {
      const m = makeStand(id, null); m.root.scale.setScalar(1); m.root.visible = true;
      m.root.traverse(o => { o.visible = true; });
      this.compileWith([m.root]);
      if (typeof buildStandArmsVM === 'function' && R.vmScene) { const vm = buildStandArmsVM(id, null); if (vm && vm.root) this.compileWith([vm.root], R.vmScene, R.vmCam); }
      // a Stand's own effects (vines, trails, discs) compiled now, not on the first use mid-fight; kept, so their shaders stay
      const ex = this.extra[id]; if (ex) { const objs = this.extraObjs[id] || (this.extraObjs[id] = ex()); for (const o of objs) o.traverse(c => { c.visible = true; c.frustumCulled = false; }); this.compileWith(objs); for (const o of objs) o.visible = false; }
    } catch (e) { console.warn('warm stand', id, e); }
  },
  queue: [], extra: {}, extraObjs: {},
  /* Stands other players have equipped: one at a time, when nothing much is going on */
  later(id) { if (id && STANDS[id] && !this.warmed.has('st:' + id) && !this.queue.includes(id)) this.queue.push(id); },
  tick(dt) {
    if (!this.queue.length) return;
    this.wait = (this.wait || 0) - dt; if (this.wait > 0) return;
    if (StandCtl.summoned && StandCtl.act) return;   // not in the middle of a fight move
    this.wait = 0.6; this.warmStand(this.queue.shift());
  }
};

/* effects free their geometry when they end, unless it's shared */
FX.update = function (dt) {
  for (const L of [this.list, this.vmList]) for (let i = L.length - 1; i >= 0; i--) {
    const e = L[i]; e.t += dt;
    if (e.upd) e.upd(e, dt);
    if (e.t >= e.life) {
      const o = e.obj;
      if (o.parent) o.parent.remove(o);
      if (e.own && o.material) { const mp = o.material.map; if (mp && mp !== _flashTex) mp.dispose(); o.material.dispose(); }
      if (o.isMesh && o.geometry && !o.geometry._shared && !e.keepGeo) o.geometry.dispose();
      L.splice(i, 1);
    }
  }
};
/* the big orange one and the flat ring, on shared geometry */
FX.explosion = function (p, r = 4) {
  Perf.init();
  const s = new THREE.Mesh(Perf.unit.sphere, new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.copy(p);
  const e = this.add(s, 0.6, (e) => { const k = e.t / e.life; e.obj.scale.setScalar(r * (0.2 + k)); e.obj.material.opacity = 0.9 * (1 - k); });
  e.own = true;
  for (let i = 0; i < 6; i++) this.puff(p.clone().add(V3(rand(-1, 1), rand(0, 1), rand(-1, 1))), '#3a3533', 2.4, 1.6);
  this.particles(p, 24, this.geo.spark, this.mat('#ffcf6b', true), 9, 0.6, 6);
  this.muzzle(p, '#ff9a3c'); this.flashLight.intensity = 8; this._fl = 0.25;
};
FX.ring = function (p, color = '#9b6ad8', r = 4, life = 0.6) {
  Perf.init();
  const m = new THREE.Mesh(Perf.unit.ring, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.copy(p); m.position.y = floorUnder(p) + 0.04;
  const e = this.add(m, life, (e) => { const k = e.t / e.life; e.obj.scale.setScalar(r * (0.1 + k)); e.obj.material.opacity = 0.8 * (1 - k); });
  e.own = true;
};

{
  const init0 = FX.init;
  FX.init = function () { const r = init0.apply(this, arguments); Perf.unit = null; Perf.init(); return r; };
  if (FX.geo) Perf.init();
  // a new world: compile the effects and my Stand before play starts
  const sw0 = Game.setWorld;
  Game.setWorld = function () {
    const r = sw0.apply(this, arguments);
    try { Perf.init(); Lite.world(World.cur); Lod.fresh(); Perf.warmed.clear(); Perf.warmEffects(); Perf.warmStand(StandCtl.id); if (arguments[1] && arguments[1].fov) { Perf.fill(); TS.warm(); } } catch (e) { console.warn("warm", e); }
    return r;
  };
  // a different Stand equipped
  const su0 = StandCtl.setup;
  StandCtl.setup = function () { const r = su0.apply(this, arguments); if (World.cur) Perf.later(this.id); return r; };
  // someone shows up with a Stand I haven't drawn yet
  const rps0 = RemotePlayer.prototype.sync;
  RemotePlayer.prototype.sync = function (pr) {
    const r = rps0.call(this, pr);
    const X = pr && pr.X; if (X && X.es) Perf.later(X.es);
    if (pr && Array.isArray(pr.sd)) Perf.later(pr.sd[0]);
    return r;
  };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { Perf.tick(dt); } catch (e) { } return r; };
}

/* the newer Stands' effects, warmed with the Stand (Hermit Purple's vines, The Hand's trail, White Snake's discs and acid) */
if (typeof Vine !== 'undefined') Perf.extra.hp = () => { const g = new THREE.Group(); const v = new Vine(g, { r: 0.016, thorns: 32 }); v.rope(V3(0, 0, 0), V3(0, 0.5, -3), 0, 1, {}); return [g]; };
if (typeof SwipeTrail !== 'undefined') Perf.extra.hand = () => {
  const T = new SwipeTrail(4); SwipeTrail.all.delete(T);
  T.push(V3(0, 1, 0), V3(0, 0, 0)); T.push(V3(1, 1, 0), V3(1, 0, 0)); T.update(0.01); T.pts.length = 0;
  const out = T.layers.map(l => l.m);
  if (typeof Erase !== 'undefined' && Perf.unit.sphere) out.push(new THREE.Mesh(Perf.unit.sphere, new THREE.MeshBasicMaterial({ color: '#9ff0ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  return out;
};
if (typeof Disc !== 'undefined') Perf.extra.ws = () => [
  Disc.make('STAND', 'kq'),
  new THREE.Mesh(capsule(0.36, 1.1), new THREE.MeshStandardMaterial({ color: '#b45cff', emissive: '#6a1ab8', emissiveIntensity: 0.5, transparent: true, opacity: 0.4, depthWrite: false, roughness: 0.15 })),
  new THREE.Mesh(new THREE.CircleGeometry(1.5, 12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#a24dff', emissive: '#5a1aa0', emissiveIntensity: 0.6, transparent: true, opacity: 0.6, depthWrite: false, roughness: 0.1, polygonOffset: true, polygonOffsetFactor: -2 }))
];

/* =====================================================================
   Lite: draw less, without it showing.
     - things too small to see (a button on a coat across the street) are
       skipped, and far away only the big shapes throw shadows
     - only what moved gets its place in the world worked out again
     - Oahu keeps a few real lamps that move to wherever light is needed.
       How many there are never changes, because every time it does all
       the shaders are built again (that was the freeze when the first
       explosion went off)
     - when the frame rate stays low it eases off the finish a little:
       edges, glow and resolution, never what you can see
   ===================================================================== */
const Lite = {
  /* smallest thing drawn (pixels), smallest thing that throws a shadow (size per metre away), street and room lamps at once, spotlights */
  Q: {
    low: { px: 3, sh: 0.02, pt: 1, sp: 1 }, medium: { px: 2.2, sh: 0.012, pt: 2, sp: 1 },
    high: { px: 1.6, sh: 0.009, pt: 3, sp: 1 }, ultra: { px: 0.9, sh: 0.004, pt: 7, sp: 2 }
  },
  q() { return this.Q[Gfx.s.gfx] || this.Q.high; },
  v: null, main: { x: 0, y: 0, z: 0, k: 0, kb: 0, min: 0 }, shad: { x: 0, y: 0, z: 0, k: 0, kb: 0, min: 0 },
  /* what counts as too small, seen from this camera */
  look(cam) {
    const q = this.q(), e = cam.matrixWorld.elements, m = this.main, s = this.shad, H = R.renderer.domElement.height || 800;
    m.x = s.x = e[12]; m.y = s.y = e[13]; m.z = s.z = e[14];
    const one = 2 * Math.tan(cam.fov * Math.PI / 360) / (cam.zoom || 1) / H;   // the size of one pixel a metre away
    m.k = q.px * one; m.kb = Math.min(m.k, 0.5 * one); m.min = 0;
    s.k = s.kb = q.sh; s.min = 0.025;
  },
  /* each world, before play: its lamps, and the muzzle light that any shot would add */
  world(W) {
    this.install(); GunLight.init(); Lamps.take(W); this.drawn = null;
    if (W.kind !== "oahu" && W.kind !== undefined) { FX.muzzle(V3(0, -60, 0)); FX.flashLight.intensity = 0; FX._fl = 0; }
  },
  /* the shadow map: how many frames one lasts */
  n: 0, drawn: null, skip: false,
  every() {
    if (typeof TS !== 'undefined' && TS.frozen && !TS.mover() && !TS.introMe() && typeof TSZ !== 'undefined' && TSZ.meIn()) return 4;   // nothing near me is moving
    if (!Ease.step().half) return 1;
    if (typeof Traffic !== "undefined") { const c = R.camera.position; for (const q of Traffic.cars) if (q.speed > 3 && Math.abs(q.pos.x - c.x) < 30 && Math.abs(q.pos.z - c.z) < 30) return 1; }   // a car would leave its shadow behind
    return 2;
  },
  install() {
    const r = R.renderer; if (!r || r._lite) return; r._lite = true;
    const r0 = r.render, sm = r.shadowMap, s0 = sm.render, L = this;
    r.render = function (scene, cam) {
      const was = L.v; L.v = null;
      if (cam === R.camera) { L.look(cam); L.v = L.main; }
      try { return r0.call(this, scene, cam); } finally { L.v = was; }
    };
    sm.render = function (lights, scene, cam) { try { return shadows.apply(this, arguments); } finally { if (Post.once && scene === R.scene && cam === R.camera) Post.rt.samples = 0; } };
    const shadows = function (lights, scene, cam) {
      const was = L.v;
      if (scene === R.scene && cam === R.camera && lights.length) {
        if (L.skip) return;
        const fresh = L.drawn === scene && lights.every(l => l.shadow && l.shadow.map);
        if (fresh && ++L.n < L.every()) return;
        L.n = 0; L.drawn = scene;
      }
      if (was) L.v = L.shad;
      try { return s0.call(this, lights, scene, cam); } finally { L.v = was; }
    };
    const rr0 = R.render;
    R.render = function () { try { const n = performance.now(); if (L.last) Ease.tick((n - L.last) / 1000); L.last = n; Lamps.tick(); GunLight.tick(); Lod.tick(); } catch (e) { if (!L.told) console.warn("lamps", L.told = e); } return rr0.apply(this, arguments); };
  }
};
{
  /* in view, and big enough to matter? */
  const FP = THREE.Frustum.prototype, f0 = FP.intersectsObject;
  FP.intersectsObject = function (o) {
    const V = Lite.v, T = o._lt; if (T !== undefined) { if (o._lk !== (T.ok && !Lod.raw ? (V === Lite.shad ? 2 : T.lv) : 0)) return false; if (o.isSkinnedMesh) return Lod.see(this, T, V); }
    if (V === null || !o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return f0.call(this, o);
    const g = o.geometry; let b = g.boundingSphere; if (b === null) { g.computeBoundingSphere(); b = g.boundingSphere; }
    const e = o.matrixWorld.elements, c = b.center, X = c.x, Y = c.y, Z = c.z;
    const x = e[0] * X + e[4] * Y + e[8] * Z + e[12], y = e[1] * X + e[5] * Y + e[9] * Z + e[13], z = e[2] * X + e[6] * Y + e[10] * Z + e[14];
    const s = Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10]);
    const r = b.radius * Math.sqrt(s), dx = x - V.x, dy = y - V.y, dz = z - V.z, d2 = dx * dx + dy * dy + dz * dz;
    const k = o.material.isMeshBasicMaterial ? V.kb : V.k;   // little lights stay lit further away
    if (r < V.min || r * r < d2 * k * k) return false;
    const P = this.planes;
    for (let i = 0; i < 6; i++) { const p = P[i], n = p.normal; if (n.x * x + n.y * y + n.z * z + p.constant < -r) return false; }
    return true;
  };
  /* place in the world: only what moved (or whose parent did) is worked out again */
  const OP = THREE.Object3D.prototype;
  const std = function (force) {
    if (this.matrixAutoUpdate) this.updateMatrix();
    if (this.matrixWorldNeedsUpdate || force) {
      if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
      this.matrixWorldNeedsUpdate = false; force = true;
    }
    this._lwD = true;   // someone moved it by hand between frames, so check it again
    const ch = this.children; for (let i = 0, l = ch.length; i < l; i++) { const c = ch[i]; if (c.matrixWorldAutoUpdate === true || force === true) c.updateMatrixWorld(force); }
  };
  OP.updateMatrixWorld = std;
  const walk = (o, force) => {
    if (o.matrixAutoUpdate) {
      const p = o.position, q = o.quaternion, s = o.scale, c = o._lwC;
      if (c === undefined) { o._lwC = [p.x, p.y, p.z, q._x, q._y, q._z, q._w, s.x, s.y, s.z]; o.updateMatrix(); force = true; }
      else if (o._lwD || o.matrixWorldNeedsUpdate || p.x !== c[0] || p.y !== c[1] || p.z !== c[2] || q._x !== c[3] || q._y !== c[4] || q._z !== c[5] || q._w !== c[6] || s.x !== c[7] || s.y !== c[8] || s.z !== c[9]) {
        c[0] = p.x; c[1] = p.y; c[2] = p.z; c[3] = q._x; c[4] = q._y; c[5] = q._z; c[6] = q._w; c[7] = s.x; c[8] = s.y; c[9] = s.z; o.updateMatrix(); force = true;
      }
    } else if (o._lwD || o.matrixWorldNeedsUpdate) force = true;
    if (o._lwP !== o.parent) { o._lwP = o.parent; force = true; }
    if (force) {
      if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
      o.matrixWorldNeedsUpdate = false; o._lwD = false;
    }
    const ch = o.children;
    for (let i = 0, l = ch.length; i < l; i++) { const c = ch[i]; if (c.updateMatrixWorld === std) walk(c, force); else c.updateMatrixWorld(true); }
  };
  THREE.Scene.prototype.updateMatrixWorld = function (force) { walk(this, force === true); };
}

/* ---------------- the lamps of Oahu: many places for light, a fixed few real ones ---------------- */
const Lamps = {
  scene: null, src: [], pts: [], sps: [], t: 0, _d: [],
  take(W) {
    this.scene = null; this.src = []; this.pts = []; this.sps = [];
    if (!W || W.kind !== 'oahu') return;
    const S = this.scene = W.scene, L = []; S.traverse(o => { if (this.is(o)) L.push(o); }); L.forEach(o => this.adopt(o));
    S.add = function () { for (const o of arguments) if (o && Lamps.is(o)) Lamps.adopt(o); return THREE.Object3D.prototype.add.apply(this, arguments); };
    this.build();
  },
  is(o) { return (o.isPointLight || (o.isSpotLight && !o.castShadow)) && !o._real; },
  adopt(l) { l.visible = false; if (!this.src.includes(l)) this.src.push(l); },
  build() {
    const S = this.scene, q = Lite.q(); if (!S) return;
    const set = (A, n, mk) => { while (A.length > n) { const s = A.pop(); S.remove(s.l); if (s.l.target) S.remove(s.l.target); } while (A.length < n) { const l = mk(); l._real = true; S.add(l); if (l.target) S.add(l.target); A.push({ l, s: null, k: 0 }); } };
    set(this.pts, 1 + q.pt, () => new THREE.PointLight('#ffffff', 0, 10, 2));   // the first is for flashes and blasts
    set(this.sps, q.sp, () => new THREE.SpotLight('#ffffff', 0, 60, 0.5, 0.5, 1.2));
  },
  copy(s, k) {
    const l = s.l, o = s.s; if (!o) { l.intensity = 0; return; }
    l.position.copy(o.position); l.color.copy(o.color); l.distance = o.distance; l.decay = o.decay; l.intensity = o.intensity * k;
    if (o.isSpotLight) { l.angle = o.angle; l.penumbra = o.penumbra; l.target.position.copy(o.target.position); }
  },
  /* the best few for where I'm looking from; a lamp fades out before its light is used somewhere else */
  share(A, want, dt) {
    for (const s of A) {
      const i = s.s ? want.indexOf(s.s) : -1;
      if (i >= 0) { want.splice(i, 1); s.k = Math.min(1, s.k + dt * 5); }
      else { s.k -= dt * 5; if (s.k <= 0 || !s.s || s.s.intensity <= 0.001) { s.k = 0; s.s = null; } }
    }
    for (const s of A) { if (!s.s && want.length) { s.s = want.shift(); s.k = Math.max(s.k, dt * 5); } this.copy(s, Math.min(1, s.k)); }
  },
  tick() {
    const now = performance.now(), dt = Math.min(0.2, (now - this.t) / 1000); this.t = now;
    if (!this.scene || R.scene !== this.scene || !this.pts.length) return;
    const c = R.camera.position, pt = this._d, sp = []; pt.length = 0; let hot = null, hv = 0;
    for (const l of this.src) {
      if (l.parent === null || !(l.intensity > 0.001)) continue;
      if (l === FX.flashLight || (typeof Blast !== 'undefined' && l === Blast.light)) { const v = l.intensity * l.distance; if (v > hv) { hv = v; hot = l; } continue; }
      const d = l.position.distanceTo(c), D = l.distance || 40; if (d > D + 55) continue;
      l._lv = l.intensity * D / (d + 6); (l.isSpotLight ? sp : pt).push(l);
    }
    const by = (a, b) => b._lv - a._lv, h = this.pts[0]; h.s = hot; this.copy(h, 1);
    pt.sort(by); if (pt.length > this.pts.length - 1) pt.length = this.pts.length - 1; this.share(this.pts.slice(1), pt, dt);
    sp.sort(by); if (sp.length > this.sps.length) sp.length = this.sps.length; this.share(this.sps, sp, dt);
  }
};

/* one muzzle light for whatever gun is in your hands: a light that came and went with the gun rebuilt your hands' shaders */
const GunLight = {
  l: null, src: [],
  add(o) { o.visible = false; this.src.push(o); if (this.src.length > 10) this.src = this.src.filter((x, i, a) => i >= a.length - 4 || this.out(x)); return o; },
  out(o) { while (o.parent) o = o.parent; return o === R.vmScene; },
  init() { if (this.l || !R.vmScene) return; this.l = new THREE.PointLight('#ffb35c', 0, 1.2, 2); R.vmScene.add(this.l); },
  tick() {
    if (!this.l) return; let b = null;
    if (R.vmOn) for (const o of this.src) if (o.intensity > 0.02 && (!b || o.intensity > b.intensity) && this.out(o)) b = o;
    if (!b) { this.l.intensity = 0; return; }
    b.getWorldPosition(this.l.position); this.l.intensity = b.intensity; this.l.distance = b.distance; this.l.color.copy(b.color);
  }
};

/* ---------------- sparks, chips and drops: one draw for hundreds of them ---------------- */
const Bits = {
  N: 420, P: new Map(), geos: null,
  pool(geo, kind, mat) {
    const key = geo.uuid + kind; let A = this.P.get(key);
    if (!A) {
      const N = this.N, m = kind === 3 ? mat.clone() : new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, blending: kind === 2 ? THREE.AdditiveBlending : THREE.NormalBlending });
      m.forceSinglePass = true;
      const im = new THREE.InstancedMesh(geo, m, N); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3).fill(1), 3).setUsage(THREE.DynamicDrawUsage);
      im.frustumCulled = false; im.renderOrder = 2; im.count = 0; im.visible = false;
      A = { im, n: 0, p: new Float32Array(N * 3), v: new Float32Array(N * 3), t: new Float32Array(N), L: new Float32Array(N), g: new Float32Array(N), fy: new Float32Array(N), s: new Float32Array(N), w: new Float32Array(N), a: new Float32Array(N) };
      this.P.set(key, A);
    }
    if (A.im.parent !== R.scene) R.scene.add(A.im);
    return A;
  },
  put(A, x, y, z, vx, vy, vz, life, grav, fy, col, size = 1, spin = 0) {
    const i = A.n < this.N ? A.n++ : (A.r = ((A.r || 0) + 1) % this.N), j = i * 3;   // full: the oldest makes room
    A.p[j] = x; A.p[j + 1] = y; A.p[j + 2] = z; A.v[j] = vx; A.v[j + 1] = vy; A.v[j + 2] = vz; A.t[i] = 0; A.L[i] = life; A.g[i] = grav; A.fy[i] = fy; A.s[i] = size; A.w[i] = spin; A.a[i] = 0;
    const c = A.im.instanceColor.array; c[j] = col ? col.r : 1; c[j + 1] = col ? col.g : 1; c[j + 2] = col ? col.b : 1;
  },
  move(A, i, k) {
    const a = i * 3, b = k * 3, c = A.im.instanceColor.array;
    for (let q = 0; q < 3; q++) { A.p[a + q] = A.p[b + q]; A.v[a + q] = A.v[b + q]; c[a + q] = c[b + q]; }
    A.t[i] = A.t[k]; A.L[i] = A.L[k]; A.g[i] = A.g[k]; A.fy[i] = A.fy[k]; A.s[i] = A.s[k]; A.w[i] = A.w[k]; A.a[i] = A.a[k];
  },
  update(dt) {
    const Z = typeof TSZ !== 'undefined' && TSZ.part ? TSZ : null, o = this._o || (this._o = new THREE.Vector3());
    for (const A of this.P.values()) {
      if (!A.n && !A.im.visible) continue;
      const P = A.p, V = A.v, M = A.im.instanceMatrix.array;
      for (let i = A.n - 1; i >= 0; i--) {
        const j = i * 3;
        if (Z && Z.inside(o.set(P[j], P[j + 1], P[j + 2]))) continue;   // hanging in stopped time
        if ((A.t[i] += dt) >= A.L[i]) { const k = --A.n; if (k !== i) this.move(A, i, k); continue; }
        V[j + 1] -= A.g[i] * dt; P[j] += V[j] * dt; P[j + 1] += V[j + 1] * dt; P[j + 2] += V[j + 2] * dt; A.a[i] += A.w[i] * dt;
        if (P[j + 1] < A.fy[i]) { P[j + 1] = A.fy[i]; const k = A.w[i] ? 0 : 0.3; V[j] *= k; V[j + 1] *= k; V[j + 2] *= k; if (!k) A.w[i] = 1e-6; }
      }
      for (let i = 0; i < A.n; i++) {
        const j = i * 3, m = i * 16, s = A.s[i];
        if (A.w[i]) {   // glass tumbles
          const a = A.a[i], cx = Math.cos(a), sx = Math.sin(a);
          M[m] = cx * s; M[m + 1] = 0; M[m + 2] = -sx * s; M[m + 4] = sx * sx * s; M[m + 5] = cx * s; M[m + 6] = sx * cx * s; M[m + 8] = cx * sx * s; M[m + 9] = -sx * s; M[m + 10] = cx * cx * s;
        } else {        // sparks point the way they fly
          let zx = V[j], zy = V[j + 1], zz = V[j + 2], l = Math.hypot(zx, zy, zz); if (l < 1e-5) { zx = 0; zy = 0; zz = 1; l = 1; } zx /= l; zy /= l; zz /= l;
          let xx = zz, xz = -zx; l = Math.hypot(xx, xz); if (l < 1e-5) { xx = 1; xz = 0; l = 1; } xx /= l; xz /= l;
          M[m] = xx * s; M[m + 1] = 0; M[m + 2] = xz * s; M[m + 4] = zy * xz * s; M[m + 5] = (zz * xx - zx * xz) * s; M[m + 6] = -zy * xx * s; M[m + 8] = zx * s; M[m + 9] = zy * s; M[m + 10] = zz * s;
        }
        M[m + 12] = P[j]; M[m + 13] = P[j + 1]; M[m + 14] = P[j + 2]; M[m + 3] = M[m + 7] = M[m + 11] = 0; M[m + 15] = 1;
      }
      const im = A.im; im.count = A.n; im.visible = A.n > 0;
      if (A.n) { im.instanceMatrix.updateRange.count = A.n * 16; im.instanceMatrix.needsUpdate = true; im.instanceColor.updateRange.count = A.n * 3; im.instanceColor.needsUpdate = true; }
    }
  },
  clear() { for (const A of this.P.values()) { A.n = 0; A.im.count = 0; A.im.visible = false; if (A.im.parent) A.im.parent.remove(A.im); } },
  reset() { this.clear(); for (const A of this.P.values()) A.im.dispose(); this.P.clear(); this.geos = null; }
};
{
  const mat0 = FX.mat, part0 = FX.particles, clear0 = FX.clear, upd0 = FX.update;
  FX.mat = function (color, add = false) { const m = mat0.apply(this, arguments); if (!m._bit) m._bit = add ? 2 : 1; return m; };
  FX.particles = function (p, n, geo, mat, speed, life, grav = 9.8, dir) {
    if (!Bits.geos) Bits.geos = new Set(Object.values(this.geo || {}));
    if (!mat || !mat._bit || !Bits.geos.has(geo)) return part0.apply(this, arguments);
    const A = Bits.pool(geo, mat._bit), fy = floorUnder(p);
    for (let i = 0; i < n; i++) {
      let x = rand(-1, 1), y = rand(-0.2, 1), z = rand(-1, 1); const s = speed * rand(0.4, 1) / (Math.hypot(x, y, z) || 1); x *= s; y *= s; z *= s;
      if (dir) { x += dir.x * speed * 0.6; y += dir.y * speed * 0.6; z += dir.z * speed * 0.6; }
      Bits.put(A, p.x, p.y, p.z, x, y, z, life * rand(0.6, 1.2), grav, fy, mat.color);
    }
  };
  FX.shards = function (p, n = 26) {
    const A = Bits.pool(this.geo.shard, 3, this.shardMat), fy = floorUnder(p) + 0.01;
    for (let i = 0; i < n; i++) Bits.put(A, p.x + rand(-0.6, 0.6), p.y + rand(-0.4, 0.6), p.z + rand(-0.1, 0.1), rand(-2, 2), rand(0, 2), rand(-2, 2), rand(0.7, 1.4), 9.8, fy, null, rand(0.4, 1.3), rand(3, 12) * (Math.random() < 0.5 ? -1 : 1));
  };
  FX.clear = function () { const r = clear0.apply(this, arguments); Bits.clear(); return r; };
  FX.update = function (dt) { const r = upd0.apply(this, arguments); Bits.update(dt); return r; };
}

{
  const ga0 = Gfx.apply;
  Gfx.apply = function () { const r = ga0.apply(this, arguments); try { Lamps.build(); } catch (e) { } return r; };
}

/* ---------------- keep it smooth ----------------
   When the frame rate stays low in play, the finish eases off a step at a time (edges, then resolution, glow last) and
   comes back when there is room. None of these steps rebuilds a shader, and if a step doesn't help it is undone. */
const Ease = {
  lv: 0, t: 0, n: 0, bad: 0, good: 0, hold: 8, was: 0, lock: 0, up: 0,
  STEP: [{ pr: 1, ms: 4, bloom: true, half: false }, { pr: 1, ms: 2, bloom: true, half: true }, { pr: 0.84, ms: 2, bloom: true, half: true }, { pr: 0.7, ms: 2, bloom: true, half: true }, { pr: 0.6, ms: 0, bloom: false, half: true }],
  step() { return Gfx.s.smooth === false ? this.STEP[0] : this.STEP[this.lv]; },
  reset() { this.lv = 0; this.t = this.n = this.bad = this.good = this.was = this.lock = this.up = 0; this.hold = 8; },
  go(lv) { this.lv = clamp(lv, 0, this.STEP.length - 1); this.t = this.n = this.bad = this.good = 0; this.hold = 2; Gfx.apply(); },
  tick(real) {
    if (!(real > 0) || real > 0.25 || !Game.fps || document.hidden || Gfx.s.smooth === false) return;   // a hitch, a menu, or a tab in the background says nothing
    if (this.hold > 0) { this.hold -= real; return; }
    this.t += real; this.n++; if (this.t < 1) return;
    const f = this.n / this.t; this.t = this.n = 0; if (this.lock > 0) { this.lock--; return; }
    if (this.was) {   // did the last step down help at all? if not, it isn't the picture that is slow
      this.seen = (this.seen || 0) + f; if (++this.k < 3) return;
      const a = this.seen / 3, w = this.was; this.was = this.seen = 0; if (a < w * 1.04 && this.lv > 1) { this.lock = 90; this.go(this.lv - 1); return; }
    }
    this.bad = f < 40 ? this.bad + (f < 26 ? 2 : 1) : Math.max(0, this.bad - 1); this.good = f > 56 ? this.good + 1 : 0;
    if (this.bad >= 4 && this.lv < this.STEP.length - 1) { if (performance.now() - this.up < 40000) this.lock = 120; this.was = f; this.seen = this.k = 0; this.go(this.lv + 1); }
    else if (this.good >= 14 && this.lv > 0) { this.up = performance.now(); this.go(this.lv - 1); }
  }
};
{
  const set0 = Gfx.set;
  Gfx.set = function (k) { if (k === 'gfx' || k === 'smooth') Ease.reset(); return set0.apply(this, arguments); };
}

/* ---------------- people and cars, lighter ----------------
   A person is some ninety pieces and a car a dozen. A few steps away each one is drawn as a single piece that still follows
   every joint, further off with less detail, and that light copy is what throws the shadow. The real ones stay where they
   are (close up, for hits, for anything that takes them apart) and only sit out the drawing. */
const Lod = {
  set: new Set(), g: null, raw: false, busy: 0, cars: new Map(), mats: {}, n: 0,
  P: 0.0085, B: 0.026, C: 0.036,   // metres one pixel covers: from here one piece, from here less detail, and a car's light copy
  k() { const q = Gfx.s.gfx; return q === 'low' ? 0.6 : q === 'medium' ? 0.8 : q === 'ultra' ? 1.8 : 1; },
  mat(side) {
    return this.mats[side] || (this.mats[side] = (() => { const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 1, vertexColors: true, side }); m._city = m._plain = true; m.userData.dt = 0.35; m.onBeforeCompile = CityMat.compile; return m; })());
  },
  /* ---- the builder: joins pieces, and welds points closer than `grid` ---- */
  cap: 0,
  room(n) {
    if (n <= this.cap) return; const c = this.cap = Math.max(65536, n * 1.5 | 0), grow = (k, T, z) => { const a = new T(c * z); if (this[k]) a.set(this[k].subarray(0, Math.min(this[k].length, a.length))); this[k] = a; };
    grow('p', Float32Array, 3); grow('nr', Int8Array, 3); grow('cl', Uint16Array, 3); grow('rm', Float32Array, 2); grow('bn', Uint16Array, 1); grow('ky', Int32Array, 4); grow('mp', Uint32Array, 1);
  },
  start(grid) { this.grid = grid; this.nv = 0; this.ni = 0; if (!this.ix) this.ix = new Uint32Array(1 << 19); if (!this.hs) { this.hs = new Int32Array(1 << 17); this.he = new Uint32Array(1 << 17); this.ep = 0; } },
  add(g, M, col, ro, me, bone = 0) {
    const pa = g.attributes.position, na = g.attributes.normal, ca = g.attributes.color, n = pa.count, idx = g.index ? g.index.array : null, nt = idx ? idx.length : n; if (!na || pa.isInterleavedBufferAttribute) return false;
    this.room(this.nv + n); if (this.ni + nt > this.ix.length) return false;
    const e = M.elements, N = this._n3.getNormalMatrix(M).elements, P = pa.array, Q = na.array, C = ca ? ca.array : null, cz = ca ? ca.itemSize : 0, G = 1 / this.grid, ep = ++this.ep, HM = (1 << 17) - 1, { p, nr, cl, rm, bn, ky, mp, hs, he } = this;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
      const u = Q[i * 3], v = Q[i * 3 + 1], w = Q[i * 3 + 2]; let a = N[0] * u + N[3] * v + N[6] * w, b = N[1] * u + N[4] * v + N[7] * w, c = N[2] * u + N[5] * v + N[8] * w; const L = 1 / (Math.sqrt(a * a + b * b + c * c) || 1); a *= L; b *= L; c *= L;
      const r = C ? C[i * cz] * col.r : col.r, gg = C ? C[i * cz + 1] * col.g : col.g, bb = C ? C[i * cz + 2] * col.b : col.b;
      const A = Math.abs(a), B = Math.abs(b), D = Math.abs(c), ax = A >= B && A >= D ? (a > 0 ? 1 : 2) : B >= D ? (b > 0 ? 3 : 4) : c > 0 ? 5 : 6;
      const kx = Math.round(X * G), kyy = Math.round(Y * G), kz = Math.round(Z * G), kn = ax | ((r * 40) & 63) << 3 | ((gg * 40) & 63) << 9 | ((bb * 40) & 63) << 15;
      let h = (Math.imul(kx, 73856093) ^ Math.imul(kyy, 19349663) ^ Math.imul(kz, 83492791) ^ Math.imul(kn, 40503)) & HM, f = -1;
      while (he[h] === ep) { const q = hs[h], j = q * 4; if (ky[j] === kx && ky[j + 1] === kyy && ky[j + 2] === kz && ky[j + 3] === kn) { f = q; break; } h = (h + 1) & HM; }
      if (f < 0) {
        f = this.nv++; he[h] = ep; hs[h] = f; ky[f * 4] = kx; ky[f * 4 + 1] = kyy; ky[f * 4 + 2] = kz; ky[f * 4 + 3] = kn;
        p[f * 3] = X; p[f * 3 + 1] = Y; p[f * 3 + 2] = Z; nr[f * 3] = a * 127; nr[f * 3 + 1] = b * 127; nr[f * 3 + 2] = c * 127;
        cl[f * 3] = Math.min(1, r) * 65535; cl[f * 3 + 1] = Math.min(1, gg) * 65535; cl[f * 3 + 2] = Math.min(1, bb) * 65535; rm[f * 2] = ro; rm[f * 2 + 1] = me; bn[f] = bone;
      }
      mp[i] = f;
    }
    const I = this.ix, flip = M.determinant() < 0; let o = this.ni;
    for (let i = 0; i + 2 < nt; i += 3) { const a = mp[idx ? idx[i] : i], b = mp[idx ? idx[i + 1] : i + 1], c = mp[idx ? idx[i + 2] : i + 2]; if (a === b || b === c || a === c) continue; I[o++] = a; if (flip) { I[o++] = c; I[o++] = b; } else { I[o++] = b; I[o++] = c; } }
    this.ni = o; return true;
  },
  _n3: new THREE.Matrix3(),
  done(skin) {
    const g = new THREE.BufferGeometry(), n = this.nv, A = (k, a, z, nm) => g.setAttribute(k, new THREE.BufferAttribute(a.slice(0, n * z), z, nm));
    A('position', this.p, 3); A('normal', this.nr, 3, true); A('color', this.cl, 3, true); A('uv', this.rm, 2);
    if (skin) { const si = new Uint16Array(n * 4), sw = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = this.bn[i]; sw[i * 4] = 255; } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); }
    g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(this.ix.subarray(0, this.ni)) : this.ix.slice(0, this.ni), 1));
    if (!skin) g.computeBoundingSphere(); else g.boundingSphere = new THREE.Sphere(V3(), 1.5);
    return g;
  },
  place(o, E, lk) { o.matrixAutoUpdate = false; o.updateMatrixWorld = this._no; o.raycast = this._no; o._lt = E; o._lk = lk; o.castShadow = lk === 2; o.receiveShadow = false; this.g.add(o); return o; },
  _no() { },
  /* ---- a car: one light copy for each kind and colour ---- */
  car(c) {
    const M = c.meshes; if (!M || !M.paint || c.orig || c.wreck) return null;
    const key = c.type + '|' + c.color; let g = this.cars.get(key);
    if (!g) {
      const I = new THREE.Matrix4(), W = new THREE.Color('#ffffff'), K = (m, col) => { if (m) this.add(m.geometry, I, col || W, m.material.roughness, m.material.metalness); };
      this.start(0.05); K(M.paint); K(M.trim); K(M.glass, new THREE.Color('#0d141b'));
      const wr = c.T.wr, tw = c.tp.tw, w = [], C = (g1, col) => w.push([g1, new THREE.Color(col)]);
      C(new THREE.CylinderGeometry(wr, wr, tw, 14, 1, true).rotateZ(Math.PI / 2), '#151515');
      for (const s of [-1, 1]) { C(new THREE.RingGeometry(wr * 0.62, wr, 14).rotateY(s * Math.PI / 2).translate(s * tw / 2, 0, 0), '#171717'); C(new THREE.CircleGeometry(wr * 0.64, 14).rotateY(s * Math.PI / 2).translate(s * tw * 0.3, 0, 0), '#3a3d41'); for (let i = 0; i < 5; i++) C(new THREE.PlaneGeometry(wr * 0.15, wr * 0.6).translate(0, wr * 0.33, 0).rotateZ(i * TAU / 5).rotateY(s * Math.PI / 2).translate(s * tw * 0.36, 0, 0), '#b5b9bd'); }
      for (const q of c.tp.wheels) { I.makeTranslation(q.x, wr, q.z); for (const [g1, col] of w) this.add(g1, I, col, 0.6, 0.3); } w.forEach(q => q[0].dispose());
      this.cars.set(key, g = this.done(false));
    }
    const E = { kind: 'car', src: c, root: c.root, ok: true, lv: 0, ds: [] }, m = this.place(new THREE.Mesh(g, this.mat(THREE.FrontSide)), E, 2); m.matrixWorld = c.body.matrixWorld; E.ms = [m];
    for (const o of c.body.children) if (o.isMesh && o !== M.lamps && !(c.bar && !o.castShadow && o.material.isMeshBasicMaterial)) E.ds.push(o); for (const w of c.wheels) for (const o of w.children) if (o.isMesh) E.ds.push(o);
    for (const o of E.ds) { o._lt = E; o._lk = 0; } this.set.add(E); return E;
  },
  /* ---- a person ---- */
  plain(m) { return m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && !m.map && !m.transparent && !m.alphaTest && m.visible !== false && !m.normalMap && !(m.emissive.getHex() && m.emissiveIntensity) && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile'); },
  /* two numbers: what is worn or missing, and the colours */
  sig(E) {
    let a = 7, b = 7; const go = o => { if (!o.visible) return; if (o.isMesh && o._lk !== 1 && o._lk !== 2) { a = (Math.imul(a, 31) + o.id * 7 + o.geometry.id) | 0; const m = o.material; if (m.isMaterial) b = (Math.imul(b, 31) + m.id * 5 + (m.color ? m.color.getHex() : 0) + (m.transparent ? 3 : 0)) | 0; } const c = o.children; for (let i = 0; i < c.length; i++) go(c[i]); };
    for (const c of E.root.children) go(c); E.a1 = a; E.b1 = b;
  },
  person(h) { const E = { kind: 'ped', src: h, root: h.root, ok: false, lv: 0, ds: [], ms: [], t: 0, at: -9 }; this.sig(E); this.set.add(E); return E; },
  drop(E) { for (const o of E.ds) if (o._lt === E) o._lt = undefined; for (const m of E.ms) { this.g.remove(m); if (E.kind === 'ped') m.geometry.dispose(); } if (E.sk) E.sk.dispose(); E.ds = []; E.ms = []; E.sk = null; E.ok = false; },
  build(E) {
    this.drop(E); const R0 = E.root; R0.updateWorldMatrix(true, true);
    const inv = R0.matrixWorld.clone().invert(), list = [], rel = [], bi = []; if (!isFinite(inv.elements[0])) return;
    const go = o => { if (!o.visible) return; if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry.attributes.position && o.material.isMaterial && this.plain(o.material) && Math.abs(o.matrixWorld.determinant()) > 1e-12) { const M = inv.clone().multiply(o.matrixWorld); list.push(o); rel.push(M); bi.push(M.clone().invert()); } for (const c of o.children) go(c); };
    for (const c of R0.children) go(c); if (list.length < 2) return;
    const sk = E.sk = new THREE.Skeleton(list, bi), ds = [];
    for (const [lk, grid] of [[1, 0.005], [2, 0.03]]) {
      this.start(grid); list.forEach((o, i) => { if (this.add(o.geometry, rel[i], o.material.color, o.material.roughness, o.material.metalness, i) && lk === 1) ds.push(o); });
      const m = this.place(new THREE.SkinnedMesh(this.done(true), this.mat(THREE.DoubleSide)), E, lk); m.skeleton = sk; m.bindMode = 'detached'; E.ms.push(m);
    }
    E.hip = E.src.j && (E.src.j.hips || E.src.j.pelvis) || list[0]; E.a = E.a1; E.b = E.b1; E.at = this.now; E.ds = ds; for (const o of ds) { o._lt = E; o._lk = 0; } E.ok = true;
  },
  /* a person in view? judged by where their hips are, so it holds when they are thrown about */
  see(F, E, V) {
    const e = E.hip.matrixWorld.elements, x = e[12], y = e[13], z = e[14];
    if (V !== null) { const dx = x - V.x, dy = y - V.y, dz = z - V.z; if (0.2 < (dx * dx + dy * dy + dz * dz) * V.k * V.k) return false; }
    for (let i = 0; i < 6; i++) { const p = F.planes[i], n = p.normal; if (n.x * x + n.y * y + n.z * z + p.constant < -1.5) return false; } return true;
  },
  /* ---- every frame ---- */
  clear() { for (const E of [...this.set]) { this.drop(E); E.src._lod = undefined; } this.set.clear(); if (this.g && this.g.parent) this.g.parent.remove(this.g); this.g = null; },
  fresh() {
    this.clear(); this.g = new THREE.Group(); this.g.name = 'lod'; R.scene.add(this.g);
    // one of each, so their shaders are ready before play starts
    const g = new THREE.BufferGeometry(), z = (n, k) => g.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(3 * n), n)); z(3, 'position'); z(3, 'normal'); z(3, 'color'); z(2, 'uv'); z(4, 'skinIndex'); z(4, 'skinWeight');
    const b = new THREE.Object3D(), s = new THREE.SkinnedMesh(g, this.mat(THREE.DoubleSide)); s.bind(new THREE.Skeleton([b], [new THREE.Matrix4()])); const c = new THREE.Mesh(g, this.mat(THREE.FrontSide)); for (const o of [s, c]) { o.castShadow = true; o.frustumCulled = false; this.g.add(o); } this.first = [s, c]; this.n = 0;
  },
  tick() {
    if (!R.scene || !Game.fps || typeof CityMat === 'undefined') return; if (!this.g || this.g.parent !== R.scene) this.fresh();
    if (this.first && ++this.n > 3) { for (const o of this.first) this.g.remove(o); this.first = null; }
    const now = this.now = performance.now() / 1000, cam = R.camera, c = cam.position, one = 2 * Math.tan(cam.fov * Math.PI / 360) / (cam.zoom || 1) / (R.renderer.domElement.height || 800) / this.k(); let room = 1;
    if (typeof Traffic !== 'undefined') for (const q of Traffic.cars) if (!q.disposed && q._lod === undefined) q._lod = this.car(q);
    const see = h => { if (h && h.root && h._lod === undefined) h._lod = this.person(h); if (h && h._lod) h._lod.seen = now; };
    for (const e of Enemies.list) see(e.hum); if (typeof Traffic !== 'undefined') for (const q of Traffic.cars) if (q.rider) see(q.rider.hum);
    for (const E of this.set) {
      let vis = true, top = E.root; for (; top.parent; top = top.parent) if (!top.visible) vis = false; const inW = top === R.scene;
      if (E.kind === 'car' ? E.src.disposed || !inW : !inW && now - E.seen > 2) { this.drop(E); this.set.delete(E); E.src._lod = undefined; continue; }
      vis = vis && inW; const w = E.root.matrixWorld.elements, px = Math.hypot(w[12] - c.x, w[13] - c.y, w[14] - c.z) * one;
      if (E.kind === 'car') { const k = E.src; E.ok = !k.orig && !k.wreck; for (const n in k.detached) { E.ok = false; break; } E.lv = px > this.C * (E.lv ? 0.92 : 1) ? 2 : 0; }
      else {
        if (now > E.t) { E.t = now + 0.35 + Math.random() * 0.2; if (vis) { this.sig(E); if (E.ok && E.a1 !== E.a) E.ok = false; } }
        if (vis && room && (!E.ok ? now - E.at > 0.25 : E.b1 !== E.b && now - E.at > 1)) { room = 0; E.at = now; try { this.build(E); } catch (err) { console.warn('lod', err); E.at = now + 1e6; this.drop(E); } }
        E.lv = px > this.B * (E.lv === 2 ? 0.92 : 1) ? 2 : px > this.P * (E.lv ? 0.92 : 1) ? 1 : 0;
      }
      for (const m of E.ms) m.visible = vis && E.ok;
    }
  }
};

/* the whole place goes to the graphics card while the loading screen is up: turning round for the first time used to stop the game while it was sent */
Perf.fill = function () {
  const r = R.renderer, S = R.scene; if (!r || !S || !World.cur || World.cur._filled) return; World.cur._filled = true;
  const t0 = r.getRenderTarget(), rt = this._rt || (this._rt = new THREE.WebGLRenderTarget(16, 16)), FP = THREE.Frustum.prototype, f0 = FP.intersectsObject, fs = FP.intersectsSprite, sm = r.shadowMap, ne = sm.autoUpdate, own = Post.enabled && Post.ok && Post.rt ? Post.rt : null;
  try {
    FP.intersectsObject = () => true; FP.intersectsSprite = () => true; sm.autoUpdate = false;
    if (own) { rt.texture.type = own.texture.type; rt.texture.encoding = own.texture.encoding; rt.isXRRenderTarget = own.isXRRenderTarget; } else { rt.texture.encoding = r.outputEncoding; rt.isXRRenderTarget = true; }
    r.setRenderTarget(rt); r.render(S, R.camera); if (R.vmScene && R.vmCam) r.render(R.vmScene, R.vmCam);
  } catch (e) { console.warn('fill', e); }
  finally { FP.intersectsObject = f0; FP.intersectsSprite = fs; sm.autoUpdate = ne; r.setRenderTarget(t0); }
};

/* the world and your hands share one picture, so its edges only need smoothing out once, after the hands */
{
  const pr0 = Post.render;
  Post.render = function () {
    const r = R.renderer, rt = this.rt, n = rt ? rt.samples : 0; if (!n || !R.vmOn || !r._lite || TS.needPost()) { if (n) r.properties.get(rt).__ignoreDepthValues = false; return pr0.apply(this, arguments); }   // a time stop draws over the world again and needs its depth
    r.properties.get(rt).__ignoreDepthValues = true;
    const r1 = r.render; let k = 0;
    r.render = function (s, c) {   // only the first pass, the world, leaves it for later
      if (k++ || s !== R.scene || c !== R.camera) return r1.apply(this, arguments);
      Post.once = true; try { return r1.apply(this, arguments); } finally { Post.once = false; rt.samples = n; }
    };
    try { return pr0.apply(this, arguments); } finally { r.render = r1; Post.once = false; rt.samples = n; }
  };
}

/* Hierophant Green's splash is drawn as a batch, which needs its own version of each shader */
Perf.extra.hg = () => {
  const o = { transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending };
  return [new THREE.MeshStandardMaterial({ color: '#36ef7c', emissive: '#17ff62', emissiveIntensity: 0.9, flatShading: true }), new THREE.MeshBasicMaterial(Object.assign({ side: THREE.DoubleSide }, o)), new THREE.MeshBasicMaterial(o)]
    .map(m => { const im = new THREE.InstancedMesh(Perf.unit.sphere, m, 1); im.setMatrixAt(0, new THREE.Matrix4()); return im; });
};
