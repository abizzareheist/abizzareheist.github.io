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
    try { R.renderer.compile(scene, cam); } catch (e) { console.warn('warm', e); }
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
    try { Perf.init(); Perf.warmed.clear(); Perf.warmEffects(); Perf.warmStand(StandCtl.id); } catch (e) { console.warn('warm', e); }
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
