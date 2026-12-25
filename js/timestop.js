'use strict';
/* =====================================================================
   timestop.js: The World's TIME STOP, for everyone in the session.
     0.00  you brace; The World floats up above you
     1.00  it throws its arms out in a T
     1.35  a white flash: black shards burst out of it and a white dome swells over everything
     2.25  the dome has swallowed the world: inside it is all white
     2.60  it shrinks away; the world is grey and still. Five seconds are yours
     end   colour floods back and everything you did lands at once
   Frozen people keep their momentum (running, driving). Your punches, knives and bullets wait.
   A Star Platinum user mashing W thirty times moves in stopped time too, and if The World's
   barrage meets Star Platinum the Stands clash: first to finish the keys wins.
   ===================================================================== */
const TS = {
  on: false, by: null, t: 0, dur: 5, BURST: 1.35, WHITE: 2.25, SHRINK: 2.6, CTRL: 3.3, DOME_END: 3.3,
  frozen: false, gray: 0, meIn: false, movers: new Set(), q: [], mash: 0, center: null,
  av: null, fx: null, ui: null, tickT: 0, camFz: null, twT: 0, res: 0,
  /* ---- who is doing what ---- */
  amMover() { return this.on && this.movers.has('me'); },
  mover() { return this.on && (this.by === 'me' ? this.t >= this.CTRL : this.meIn); },
  introMe() { return this.on && this.by === 'me' && this.t < this.CTRL; },
  isMover(peer) { return this.on && this.movers.has(peer); },
  queueing() { return this.frozen && this.mover(); },
  left() { return Math.max(0, this.CTRL + this.dur - this.t); },
  canCast() { return !this.on && !TSC.on && !Player.downed && !(typeof OpenWorld !== 'undefined' && Game.mode === OpenWorld && (OpenWorld.car || OpenWorld.downing)); },
  /* ---- start / end ---- */
  cast() {
    StandCtl.cd.tws = 60;
    this.start('me', 5);
    if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'ts', s: 1, d: 5 });
  },
  start(by, dur) {
    if (this.on) return;
    this.on = true; this.by = by; this.t = 0; this.dur = clamp(dur || 5, 1, 8); this.frozen = false; this.meIn = false; this.mash = 0; this.q = []; this.res = 0;
    this.movers = new Set([by]); this.burstDone = false; this.grayOn = false; this.ctrlDone = false; this.tickT = 0; this.camFz = null;
    this.center = by === 'me' ? Player.pos.clone() : ((Coop.remotes.get(by) || {}).pos || Player.pos).clone();
    this.ensurePost(true);
    this.buildFx();
    if (by === 'me') this.beginIntro();
    // the build-up: a low swell that climbs
    Sfx.tone({ freq: 55, to: 140, type: 'sawtooth', gain: 0.09, dur: 1.3 });
    Sfx.tone({ freq: 110, to: 280, type: 'triangle', gain: 0.06, dur: 1.3 });
    Sfx.noise({ type: 'bandpass', freq: 200, sweep: 1400, q: 2, gain: 0.25, dur: 1.3 });
    if (by === 'me') { FX.text(Player.pos.clone().add(V3(0, 2.4, 0)).addScaledVector(StandCtl.fwd(), 1.2), 'THE WORLD!', '#ffd36b', 0.6, 1.6); this.cry = FX.list[FX.list.length - 1]; } else this.cry = null;
  },
  end(send) {
    if (!this.on) return;
    if (send && typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'ts', s: 0 });
    if (this.introMe()) this.endIntro();
    const wasFrozen = this.frozen;
    this.on = false; this.frozen = false; this.meIn = false; this.movers = new Set(); this.res = 0.55;
    this.mashUi(false); this.hud(false);
    if (this.fx) this.fx.ring = { t: 0 };
    // everything you did in stopped time happens now
    const q = this.q; this.q = [];
    for (const fn of q) { try { fn(); } catch (e) { console.warn('TS', e); } }
    TSB.release();
    if (wasFrozen) {
      Sfx.noise({ type: 'bandpass', freq: 3200, sweep: 150, q: 1.2, gain: 0.4, dur: 0.6 });
      Sfx.tone({ freq: 140, to: 520, type: 'sine', gain: 0.12, dur: 0.5 });
    }
    if (Player.camLock && this._lockedCam) { Player.camLock = false; this._lockedCam = false; }
    this.camFz = null;
    if (this.gray <= 0) { this.clearFx(); this.ensurePost(false); }
  },
  hardStop() { this.q = []; TSB.list.forEach(b => b.mine = false); if (this.on) this.end(false); this.gray = 0; this.res = 0; this.clearFx(); this.ensurePost(false); TSB.clear(); },
  /* ---- the stopper's own view: a camera out in front so you see yourself brace and The World rise ---- */
  beginIntro() {
    const hum = makePlayerAvatar(Save.data.ap || DEFAULT_AP, {});
    hum.root.position.copy(Player.pos); hum.root.rotation.y = Player.yaw + Math.PI; R.scene.add(hum.root);
    if (Player.gun) { const g = gunToHand(hum, Player.gun.def.id); g.group.visible = Player.slot === 1; }
    this.av = hum; this.yaw0 = Player.yaw; this.camFrom = R.camera.position.clone(); this.camQ0 = R.camera.quaternion.clone();
    Player.camLock = true; this._lockedCam = true; this._vm0 = R.vmOn; R.vmOn = false;
    Player.vel.x = Player.vel.z = 0;
  },
  endIntro() {
    if (this.av) { R.scene.remove(this.av.root); this.av = null; }
    if (this._lockedCam) { Player.camLock = false; this._lockedCam = false; }
    R.vmOn = Player.slot > 0 || StandCtl.summoned;
    Player.yaw = this.yaw0;
  },
  introCam(dt) {
    const t = this.t, y = this.yaw0, f = V3(-Math.sin(y), 0, -Math.cos(y)), r = V3(-f.z, 0, f.x), P = Player.pos;
    const u = smooth(clamp(t / 0.85, 0, 1));
    const bk = smooth(clamp((t - 1.05) / 0.8, 0, 1));
    const to = P.clone().addScaledVector(f, 3.7 + 5.4 * bk).addScaledVector(r, 1.5 + 0.9 * bk); to.y += 1.25 + 0.35 * smooth(clamp((t - 0.6) / 1.2, 0, 1)) + 0.6 * bk;
    R.camera.position.copy(this.camFrom).lerp(to, u);
    // the last moment: swing back toward your own eyes so control picks up where the view ends
    const home = smooth(clamp((t - (this.CTRL - 0.25)) / 0.25, 0, 1));
    if (home > 0) R.camera.position.lerp(V3(P.x, P.y + 1.62, P.z), home);
    const look = P.clone(); look.y += lerp(1.25, 2.55, smooth(clamp((t - 0.35) / 1.1, 0, 1))) - 0.55 * bk;
    if (home > 0) look.lerp(V3(P.x, P.y + 1.62, P.z).addScaledVector(f, 6), home);
    R.camera.lookAt(look);
    if (t > this.BURST && t < this.BURST + 0.5) { const s = (1 - (t - this.BURST) / 0.5) * 0.06; R.camera.position.add(V3(rand(-s, s), rand(-s, s), rand(-s, s))); }
    if (this.av) { this.av.root.position.copy(P); this.av.root.rotation.y = y + Math.PI; tsBrace(this.av, t); this.av.root.position.y -= 0.1 * smooth(clamp(t / 0.35, 0, 1)); }
  },
  /* ---- every frame: the timeline ---- */
  update(dt) {
    if (!this.on) return;
    this.t += dt; const t = this.t;
    if (!this.burstDone && t >= this.BURST) {
      this.burstDone = true; this.frozen = true;
      this.camFz = { p: R.camera.position.clone(), q: R.camera.quaternion.clone() };
      // the flash: a falling shriek, a bell and a deep thud
      Sfx.noise({ type: 'lowpass', freq: 5000, sweep: 180, gain: 0.55, dur: 1.3 });
      Sfx.tone({ freq: 1320, to: 1300, type: 'triangle', gain: 0.07, dur: 1.8 }); Sfx.tone({ freq: 1980, to: 1960, type: 'sine', gain: 0.04, dur: 1.6 });
      Sfx.tone({ freq: 70, to: 28, type: 'sine', gain: 0.5, dur: 0.9 });
      if (this.fx) this.fx.burst = 0;
      // the call-out goes with the flash (FX are frozen with everything else, so it would hang there all stop long)
      if (this.cry) { this.cry.t = this.cry.life + 1; if (this.cry.obj) this.cry.obj.visible = false; this.cry = null; }
    }
    if (!this.grayOn && t >= this.WHITE) { this.grayOn = true; this.gray = 1; }
    if (!this.ctrlDone && t >= this.CTRL) {
      this.ctrlDone = true;
      if (this.by === 'me') { this.endIntro(); this.camFz = null; }
      this.hud(true);
    }
    if (t >= this.CTRL && (this.tickT -= dt) <= 0) { this.tickT = 0.5; this._tk = !this._tk; Sfx.tone({ freq: this._tk ? 2600 : 2100, type: 'square', gain: 0.03, dur: 0.018 }); }
    if (this.by === 'me') { if (t >= this.CTRL + this.dur && !TSC.on) this.end(true); }
    else if (t >= this.CTRL + this.dur + 2 || !(typeof Coop !== 'undefined' && Coop.remotes.has(this.by))) this.end(false);
  },
  /* ---- after the frame: cameras, effects, the meter ---- */
  post(dt) {
    if (this.introMe()) this.introCam(dt);
    // frozen and not moving: your view holds still (and twitches if you're Star Platinum fighting it)
    if (this.frozen && !this.mover() && !this.introMe() && !TSC.on) {
      if (!this.camFz) this.camFz = { p: R.camera.position.clone(), q: R.camera.quaternion.clone() };
      R.camera.position.copy(this.camFz.p); R.camera.quaternion.copy(this.camFz.q);
      if (this.twT > 0) { this.twT -= dt; const k = this.twT * 0.25; R.camera.rotateX(rand(-k, k)); R.camera.rotateY(rand(-k, k)); R.camera.position.y += rand(-k, k) * 0.3; }
      this.spTick(dt);
    }
    this.updateFx(dt);
    TSB.update(dt);
    if (this.on && this.ui) this.hudTick();
    if (!this.on && this.gray > 0) { this.res -= dt; this.gray = Math.max(0, this.gray - dt / 0.45); if (this.gray <= 0) { this.clearFx(); this.ensurePost(false); } }
    if (this.css) R.renderer.domElement.style.filter = this.gray > 0.5 ? 'grayscale(1) contrast(1.06)' : '';
  },
  /* ---- Star Platinum: mash W to move in it too ---- */
  spTick(dt) {
    if (!this.on || this.by === 'me' || this.meIn || this.t < this.CTRL) return;
    if (StandCtl.id !== 'sp' || Player.downed || (typeof OpenWorld !== 'undefined' && OpenWorld.downing)) return;
    this.mashUi(true);
    const code = typeof Binds !== 'undefined' ? (Binds.phys('KeyW') || 'KeyW') : 'KeyW';
    if (Input.rawPressed(code)) {
      this.mash++; this.twT = 0.14;
      if (typeof PHold !== 'undefined') { PHold.pc = 7; PHold.pcUntil = performance.now() + 160; }
      Sfx.tone({ freq: 70 + this.mash * 5, to: 50, type: 'sine', gain: 0.18, dur: 0.08 });
      this.mashUi(true);
      if (this.mash >= 30) {
        this.meIn = true; this.movers.add('me'); this.camFz = null; this.mashUi(false);
        if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'tsin' });
        UI.toast('Star Platinum: you move in stopped time.', 'gold', 2400);
        FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(Player.forward(), 1.4), 'STAR PLATINUM!', '#ffd36b', 0.5, 1.4);
        Sfx.standSummon();
      }
    }
  },
  /* ---- queued hits and frozen shots ---- */
  queue(fn, e) {
    this.q.push(fn);
    if (e && e.chestPos) { FX.particles(e.chestPos(), 4, FX.geo.spark, FX.mat('#ffe7a0', true), 2.5, 0.25, 0); const k = Sfx.distGain ? Sfx.distGain(e.pos) : 1; Sfx.noise({ type: 'lowpass', freq: 380, gain: 0.25 * k, dur: 0.05 }); }
  },
  /* ---- the picture: grey world, colour for the movers, the dome ---- */
  ensurePost(on) {
    if (on) {
      if (typeof Post === 'undefined' || !Post.ok || !R.renderer.capabilities.isWebGL2) { this.css = true; return; }
      Post.init(); tsPatchComp();
      if (!Post.enabled) { Post.enabled = true; this.forced = true; Post.srgb = true; Post.resize(); }
    } else {
      if (this.css) { R.renderer.domElement.style.filter = ''; this.css = false; }
      if (this.forced && !this.on) { this.forced = false; Post.enabled = false; Post.srgb = false; Post.resize(); }
    }
  },
  needPost() { return this.on || this.gray > 0 || !!(this.fx && this.fx.ring); },
  exempt() {
    const out = [];
    if (this.amMover() || this.introMe()) { if (StandCtl.model) out.push(StandCtl.model.root); if (this.av) out.push(this.av.root); }
    for (const p of this.movers) if (p !== 'me') { const rp = Coop.remotes.get(p); if (rp) { out.push(rp.root); if (rp.stand) out.push(rp.stand.root); } }
    if (TSC.av) out.push(TSC.av.root);
    if (Knv.group) out.push(Knv.group);
    if (TSB.group) out.push(TSB.group);
    return out;
  },
  stopperRoots() {
    if (this.by === 'me') return [this.av && this.av.root, StandCtl.model && StandCtl.model.root];
    const rp = Coop.remotes.get(this.by); return rp ? [rp.root, rp.stand && rp.stand.root] : [];
  },
  mats() {
    if (this._mm) return this._mm;
    const mask = new THREE.MeshBasicMaterial({ color: 0, depthWrite: false, depthFunc: THREE.LessEqualDepth, side: THREE.DoubleSide, fog: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.ZeroFactor });
    const sil = new THREE.MeshBasicMaterial({ color: '#060606', depthWrite: false, depthFunc: THREE.LessEqualDepth, side: THREE.DoubleSide, fog: false, toneMapped: false });
    return (this._mm = { mask, sil });
  },
  /* draw just these objects again with another material (the depth test keeps hidden bits hidden) */
  redraw(r, roots, cam, mat) {
    const sw = [];
    for (const root of roots) if (root) root.traverse(o => {
      if (!o.visible) return;
      if (o.isMesh) { sw.push([o, o.material]); o.material = mat; }
      else if (o.isSprite || o.isPoints || o.isLine) { sw.push([o, null]); o.visible = false; }
    });
    try { Lod.raw = true; for (const root of roots) if (root && root.visible && root.parent) r.render(root, cam); }
    finally { Lod.raw = false; for (const [o, m] of sw) { if (m) o.material = m; else o.visible = true; } }
  },
  postRender(dt) {
    const P = Post, r = R.renderer, U = P.mComp.uniforms, M = this.mats();
    P.t += dt || 0.016;
    // inside the white dome none of the world shows, so none of it is drawn (its lights stay, or every shader would be rebuilt)
    const F = this.fx, hid = [], blank = F && F.back.visible && F.g.parent === R.scene && Lamps.scene === R.scene;
    if (blank) { for (const c of R.scene.children) if (c.visible && c !== F.g && !c.isLight) { c.visible = false; hid.push(c); } Lite.skip = true; }
    r.setRenderTarget(P.rt); r.clear();
    try { r.render(R.scene, R.camera); } finally { if (blank) { for (const c of hid) c.visible = true; Lite.skip = false; } }
    if (this.gray > 0) this.redraw(r, this.exempt(), R.camera, M.mask);
    // inside the dome the stopper and their Stand are dark shapes in the white
    if (this.fx && this.fx.sil) this.redraw(r, this.stopperRoots(), R.camera, M.sil);
    if (R.vmOn) {
      r.clearDepth(); r.render(R.vmScene, R.vmCam);
      if (this.gray > 0 && this.amMover()) { R.vmScene.overrideMaterial = M.mask; try { r.render(R.vmScene, R.vmCam); } finally { R.vmScene.overrideMaterial = null; } }
    }
    if (P.bloomOn && !(this.fx && this.fx.noBloom)) {
      P.mBright.uniforms.tSrc.value = P.rt.texture; P.pass(P.mBright, P.lv[0].a);
      for (let i = 0; i < P.lv.length; i++) {
        const L = P.lv[i];
        if (i > 0) { P.mCopy.uniforms.tSrc.value = P.lv[i - 1].a.texture; P.pass(P.mCopy, L.a); }
        P.mBlur.uniforms.tSrc.value = L.a.texture; P.mBlur.uniforms.uDir.value.set(1 / L.w, 0); P.pass(P.mBlur, L.b);
        P.mBlur.uniforms.tSrc.value = L.b.texture; P.mBlur.uniforms.uDir.value.set(0, 1 / L.h); P.pass(P.mBlur, L.a);
      }
      U.tB0.value = P.lv[0].a.texture; U.tB1.value = P.lv[1].a.texture; U.tB2.value = P.lv[2].a.texture; U.uOnB.value = 1;
    } else U.uOnB.value = 0;
    U.tSrc.value = P.rt.texture; U.uTime.value = P.t; U.uGray.value = this.gray; U.uEnc.value = P.srgb ? 1 : 0;
    const hurt = Game.fps && Player.enabled ? clamp(1 - Player.hp / Math.max(1, Player.maxHp), 0, 1) : 0;
    U.uHurt.value = damp(U.uHurt.value, hurt > 0.55 ? (hurt - 0.55) * 1.4 : 0, 4, dt || 0.016);
    P.pass(P.mComp, null);
    U.uGray.value = 0; U.uEnc.value = 0;
  },
  /* one dry run while a world loads: every shader a time stop needs, so nobody's game stops with it */
  warm() {
    if (this.on || typeof Post === 'undefined' || !R.renderer) return;
    const g = new THREE.Group(), k = { ex: this.exempt, st: this.stopperRoots, gray: this.gray, vm: R.vmOn, by: this.by, am: this.amMover };
    g.position.copy(R.camera.position).addScaledVector(R.camera.getWorldDirection(V3()), 3); g.add(new THREE.Mesh(Perf.unit.sphere, FX.mat('#777777'))); R.scene.add(g);
    try {
      this.by = 'me'; this.ensurePost(true); if (this.css) return;
      this.buildFx(); const F = this.fx; F.front.visible = F.back.visible = F.glow.visible = F.sil = true; F.shards[0].m.visible = true;
      for (const o of [F.front, F.back, F.glow, F.shards[0].m]) o.position.copy(g.position);
      if (typeof TSZ !== 'undefined') TSZ.domeWarm(F.g);
      this.gray = 1; this.exempt = this.stopperRoots = () => [g]; this.amMover = () => true; R.vmOn = true;
      this.postRender(0.016);
    } catch (e) { console.warn('TS warm', e); }
    finally {
      this.exempt = k.ex; this.stopperRoots = k.st; this.amMover = k.am; this.gray = k.gray; this.by = k.by; R.vmOn = k.vm;
      R.scene.remove(g); this.clearFx(); this.ensurePost(false); R.renderer.setRenderTarget(null); R.renderer.clear();
    }
  },
  /* ---- the burst and the dome ---- */
  buildFx() {
    this.clearFx();
    const g = new THREE.Group(); g.name = 'tsFx'; R.scene.add(g);
    const domeMat = back => new THREE.ShaderMaterial({
      uniforms: { uA: { value: 1 } }, transparent: true, depthWrite: false, depthTest: !back, side: back ? THREE.BackSide : THREE.FrontSide, fog: false,
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: back
        ? 'uniform float uA; void main(){ gl_FragColor = vec4(vec3(1.4), uA); }'
        : 'uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float a = uA * mix(0.9, 1.0, f) * (1.0 - smoothstep(0.78, 1.0, f)); gl_FragColor = vec4(vec3(1.35) * mix(1.0, 0.94, f), a); }'
    });
    const geo = new THREE.SphereGeometry(1, 64, 40);
    const front = new THREE.Mesh(geo, domeMat(false)), back = new THREE.Mesh(geo, domeMat(true));
    front.renderOrder = 50; back.renderOrder = 999; front.frustumCulled = back.frustumCulled = false; front.visible = back.visible = false;
    g.add(front, back);
    // the glow it all bursts out of
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,250,0.9)'); gr.addColorStop(0.6, 'rgba(255,250,235,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }));
    glow.scale.setScalar(0.01); glow.renderOrder = 60; glow.visible = false; g.add(glow);
    // black shards: thin triangles of three shapes
    const tri = (a, b, c2) => { const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c2], 3)); bg.computeVertexNormals(); return bg; };
    const tris = [tri([0, 0.6, 0], [-0.18, -0.3, 0], [0.2, -0.32, 0]), tri([0, 0.9, 0], [-0.1, -0.2, 0], [0.12, -0.25, 0]), tri([-0.3, 0.3, 0], [0.35, 0.2, 0], [0, -0.4, 0])];
    const blk = new THREE.MeshBasicMaterial({ color: '#000000', side: THREE.DoubleSide, fog: false, toneMapped: false, depthTest: false, depthWrite: false });
    const shards = [];
    for (let i = 0; i < 56; i++) {
      const m = new THREE.Mesh(pick(tris), blk); m.visible = false; m.frustumCulled = false; m.renderOrder = 1001; g.add(m);
      const th = rand(0, TAU), ph = Math.acos(rand(-0.55, 0.85)), dir = V3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      shards.push({ m, dir, sp: rand(14, 34), s: rand(0.35, 1.5), ax: V3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), w: rand(6, 16), d: 0 });
    }
    this.fx = { g, front, back, glow, shards, burst: -1, ring: null, sil: false };
  },
  clearFx() { if (this.fx) { if (this.fx.g.parent) this.fx.g.parent.remove(this.fx.g); this.fx = null; } },
  domeR(t) {
    // like the reference: it swells around the stopper, swallows the camera, holds white, then pulls back in to nothing
    const B = this.BURST, Wt = this.WHITE, S = this.SHRINK, E = this.DOME_END, MAX = 75, NEAR = 11;
    if (t < B) return 0;
    if (t < Wt) { const u = (t - B) / (Wt - B); return NEAR * Math.pow(u, 0.85); }
    if (t < Wt + 0.3) { const u = (t - Wt) / 0.3; return lerp(NEAR, MAX, u * u); }
    if (t < S) return MAX;
    if (t < E) { const u = (t - S) / (E - S); return MAX * Math.pow(1 - u, 3); }
    return 0;
  },
  updateFx(dt) {
    const F = this.fx; if (!F) return;
    const t = this.on ? this.t : 99;
    const cen = this.by === 'me' ? Player.pos : (Coop.remotes.get(this.by) || {}).pos || this.center;
    if (this.on && this.t < this.BURST) this.center.copy(cen);
    const c = this.center.clone(); c.y += 1.9;
    // the glow swells just before the burst and fades under the dome
    const gk = this.on ? clamp((t - (this.BURST - 0.25)) / 0.45, 0, 1) * (1 - clamp((t - this.WHITE) / 0.3, 0, 1)) : 0;
    F.glow.visible = gk > 0.01; F.glow.position.copy(c); F.glow.scale.setScalar(0.5 + gk * 9); F.glow.material.opacity = gk;
    // shards fly out and slow, spinning, and shrink away
    if (F.burst >= 0) {
      F.burst += dt; const b = F.burst;
      for (const S of F.shards) {
        S.m.visible = b < 1.2;
        if (!S.m.visible) continue;
        S.d += S.sp * Math.exp(-2.4 * b) * dt;
        S.m.position.copy(c).addScaledVector(S.dir, 0.3 + S.d);
        S.m.quaternion.setFromAxisAngle(S.ax, S.w * b);
        S.m.scale.setScalar(S.s * (b < 0.12 ? b / 0.12 : 1 - smooth(clamp((b - 0.55) / 0.65, 0, 1))));
      }
    }
    // the dome
    // (counted as inside a little before the camera crosses, so the near plane never cuts a hole in the shell)
    const R0 = this.on ? this.domeR(t) : 0, cam = R.camera.position, inside = R0 > 0 && cam.distanceTo(c) < R0 + 0.6;
    F.front.visible = R0 > 0 && !inside; F.back.visible = R0 > 0 && inside;
    F.front.position.copy(c); F.back.position.copy(c); F.front.scale.setScalar(Math.max(0.01, R0)); F.back.scale.setScalar(Math.max(0.01, R0));
    F.sil = R0 > 0 && !this.css && (t < this.SHRINK || inside); F.noBloom = R0 > 3 && (t < this.SHRINK || inside);
    // colour coming back: a ring rolling out from the stopper
    if (F.ring) { F.ring.t += dt; if (F.ring.t > 0.6) F.ring = null; }
  },
  /* ---- the meter at the top ---- */
  hud(on) {
    if (!on) { if (this.ui) { this.ui.remove(); this.ui = null; } return; }
    if (!$('#tsStyle')) document.head.append(h('style', { id: 'tsStyle' }, TS_CSS));
    if (this.ui) return;
    this.ui = h('div', { id: 'tsHud' }, h('b'), h('div', { class: 'bar' }, h('i')));
    document.body.append(this.ui);
  },
  hudTick() {
    const b = this.ui.querySelector('b'), i = this.ui.querySelector('i'), L = this.left();
    const txt = this.by === 'me' ? `TIME STOP · ${L.toFixed(1)}` : this.meIn ? `STOPPED TIME · YOU CAN MOVE · ${L.toFixed(1)}` : 'TIME HAS STOPPED';
    if (b.textContent !== txt) b.textContent = txt;
    i.style.width = clamp(L / this.dur, 0, 1) * 100 + '%';
  },
  mashUi(on) {
    if (!on) { if (this.mui) { this.mui.remove(); this.mui = null; } return; }
    if (!$('#tsStyle')) document.head.append(h('style', { id: 'tsStyle' }, TS_CSS));
    if (!this.mui) { this.mui = h('div', { id: 'tsMash' }, h('div', { class: 'ttl' }), h('div', { class: 'bar' }, h('i'))); document.body.append(this.mui); }
    const k = typeof Binds !== 'undefined' ? Binds.label('KeyW') : 'W';
    this.mui.querySelector('.ttl').textContent = `STAR PLATINUM · MASH ${k} · ${this.mash} / 30`;
    this.mui.querySelector('i').style.width = this.mash / 30 * 100 + '%';
  }
};
const TS_CSS = `
#tsHud{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:25;text-align:center;pointer-events:none}
#tsHud b{display:block;white-space:nowrap;font-family:var(--display);font-size:clamp(18px,3.4vw,30px);letter-spacing:.08em;color:#fff;text-shadow:0 3px 0 #000,0 0 16px #000;font-weight:400}
#tsHud .bar,#tsMash .bar{width:300px;height:6px;margin:6px auto 0;background:#0009;border-radius:3px;overflow:hidden}
#tsHud .bar i,#tsMash .bar i{display:block;height:100%;background:#fff}
#tsMash{position:fixed;left:50%;top:62%;transform:translateX(-50%);z-index:25;text-align:center;pointer-events:none}
#tsMash .ttl{font-weight:900;letter-spacing:.14em;font-size:15px;color:#c8b8ff;text-shadow:0 2px 3px #000}
#tsMash .bar i{background:#9b86ff}
#tscWrap{position:fixed;left:50%;bottom:24%;transform:translateX(-50%);z-index:9000;text-align:center;pointer-events:none;padding:12px 18px 14px;border-radius:14px;background:radial-gradient(ellipse at center,#000a 0,#0007 60%,#0000 100%)}
body.tscOn #standHud{visibility:hidden}
#tscWrap .ttl{font-family:var(--display);font-size:40px;letter-spacing:.08em;color:#ffd36b;text-shadow:0 4px 0 #3a2205,0 0 18px #000}
#tscWrap .row{display:flex;gap:6px;justify-content:center;margin:8px 0}
#tscWrap .row b{min-width:40px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#000b;border:2px solid #ffffff40;color:#fff;font-size:19px;font-weight:900}
#tscWrap .row b.done{background:#2f7d3e;border-color:#9be08f}
#tscWrap .row b.cur{border-color:#ffd36b;transform:scale(1.12)}
#tscWrap .vs{display:grid;grid-template-columns:auto 260px;gap:4px 10px;align-items:center;justify-content:center;font-size:12px;font-weight:900;letter-spacing:.12em;color:#fff;text-shadow:0 1px 3px #000}
#tscWrap .vs div{height:8px;background:#0009;border-radius:4px;overflow:hidden}
#tscWrap .vs i{display:block;height:100%;background:#ffd36b}
#tscWrap .vs .them i{background:#9b86ff}
#tscWrap .res{font-family:var(--display);font-size:46px;color:#fff;text-shadow:0 4px 0 #000;margin-top:6px}`;

/* bracing: knees bent, fists clenched in front of the chest, elbows out, head down */
function tsBrace(h, t) {
  const k = smooth(clamp(t / 0.35, 0, 1)), q = t > 1.0 && t < 1.6 ? Math.sin(t * 50) * 0.02 : 0;
  h.resetPose();
  h.set({ spine: [0.3 * k + q, 0, 0], neck: [0.1 * k, 0, 0], head: [0.18 * k, 0, 0], shL: [-0.6 * k, 0, 0.8 * k], elL: [-1.95 * k, 0, 0], shR: [-0.6 * k, 0, -0.8 * k], elR: [-1.95 * k, 0, 0], hipL: [-0.55 * k, 0, 0.2 * k], kneeL: [0.85 * k], hipR: [-0.55 * k, 0, -0.2 * k], kneeR: [0.85 * k], footL: [-0.3 * k, 0, 0], footR: [-0.3 * k, 0, 0] });
}

/* the composite learns grey: alpha 0 in the frame means "this one keeps its colour" */
function tsPatchComp() {
  const m = Post.mComp; if (!m || m._ts) return; m._ts = true;
  m.uniforms.uGray = { value: 0 }; m.uniforms.uEnc = { value: 0 };
  m.fragmentShader = m.fragmentShader.replace("uniform float uBloom,", "uniform float uGray, uEnc, uBloom,").replace("if (uOnB > 0.5)", "if (uEnc > 0.5) c = mix(pow((c + 0.055) / 1.055, vec3(2.4)), c / 12.92, vec3(lessThanEqual(c, vec3(0.04045))));\n          if (uOnB > 0.5)").replace('vec3 o = toSRGB(c);',
    `float gk = uGray * clamp(texture2D(tSrc, vUv).a, 0.0, 1.0);
          if (gk > 0.0) { float gy = dot(c, vec3(0.2126, 0.7152, 0.0722)); vec3 gc = vec3(gy) * vec3(0.98, 0.99, 1.02); gc = (gc - 0.18) * 1.12 + 0.18; c = mix(c, gc, gk); }
          vec3 o = toSRGB(c);`);
  m.needsUpdate = true;
}

/* ======================= bullets in stopped time ======================= */
const TSB = {
  list: [], group: null,
  grp() { if (!this.group || this.group.parent !== R.scene) { this.group = new THREE.Group(); this.group.name = 'tsBullets'; R.scene.add(this.group); } return this.group; },
  mats() {
    if (this._m) return this._m;
    return (this._m = {
      slug: new THREE.MeshStandardMaterial({ color: '#c9a04a', metalness: 0.8, roughness: 0.25, emissive: '#6a4a12', emissiveIntensity: 0.5 }),
      trail: new THREE.MeshBasicMaterial({ color: '#fff1c4', transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
      haze: new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide })
    });
  },
  add(o, d, dmg, muzzle, mine) {
    const M = this.mats(), g = new THREE.Group(), dir = d.clone().normalize(), start = (muzzle || o).clone();
    // drawn a little larger than life so a frozen round reads at a glance, with a heat streak and a wider haze behind it
    const slug = mesh(capsule(0.017, 0.04, 8), M.slug, g); slug.rotation.x = Math.PI / 2; slug.castShadow = false;
    const tip = mesh(new THREE.SphereGeometry(0.017, 10, 8), M.slug, g); tip.position.z = 0.03; tip.scale.z = 1.6;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.0012, 1, 8, 1, true), M.trail); tr.rotation.x = -Math.PI / 2; tr.position.z = -0.5;
    const hz = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.002, 1, 8, 1, true), M.haze); hz.rotation.x = -Math.PI / 2; hz.position.z = -0.5;
    const trG = grp(g); trG.add(tr, hz);
    g.position.copy(start); g.lookAt(start.clone().add(dir));
    this.grp().add(g);
    // it stops short of whatever is in the way
    const r = Combat.raycast(start, dir, 4), wall = r.point && r.world ? start.distanceTo(r.point) - 0.15 : 9;
    this.list.push({ g, trG, o: o.clone(), d: dir, dmg, mine, p: start.clone(), start, v: 70, dist: 0, stop: Math.max(0.3, Math.min(rand(1.4, 2.4), wall)) });
  },
  update(dt) {
    for (const b of this.list) {
      if (b.v > 0.02) {
        const left = b.stop - b.dist; b.v = Math.min(b.v, Math.max(0, left) * 7);
        const adv = b.v * dt; b.dist += adv; b.p.addScaledVector(b.d, adv); b.g.position.copy(b.p);
      }
      const L = Math.max(0.02, b.dist); b.trG.scale.set(1, 1, L);
    }
  },
  release() {
    for (const b of this.list) {
      if (b.g.parent) b.g.parent.remove(b.g);
      if (b.mine) { try { TSB._fire(b.p.clone(), b.d.clone(), b.dmg, b.p.clone()); } catch (e) { console.warn('TSB', e); } }
    }
    this.list = [];
  },
  clear() { for (const b of this.list) if (b.g.parent) b.g.parent.remove(b.g); this.list = []; }
};

/* ======================= the Stand clash ======================= */
const TSC = {
  on: null, av: null,
  LET: ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyF', 'KeyZ', 'KeyX', 'KeyC'],
  canClash(t) { const X = (t.rp && t.rp.X) || {}; return X.es === 'sp' && (!!t.rp.stand || TS.isMover(t.peer)) && !this.on; },
  begin(t) {
    const id = Math.random().toString(36).slice(2, 10), seq = Array.from({ length: 10 }, () => pick(this.LET));
    Coop.emit('fx', { k: 'clash', to: t.peer, id, seq });
    this.start({ id, seq, opp: t.rp, host: true, mine: 'tw' });
  },
  start(o) {
    if (this.on) return;
    this.on = Object.assign({ i: 0, op: 0, t: 0, res: null, resT: 0, spark: 0 }, o);
    if (!$('#tsStyle')) document.head.append(h('style', { id: 'tsStyle' }, TS_CSS));
    const row = h('div', { class: 'row' }), me = h('i'), them = h('i'), res = h('div', { class: 'res' });
    const el = h('div', { id: 'tscWrap' }, h('div', { class: 'ttl' }, 'STAND CLASH'), row, h('div', { class: 'vs' }, 'YOU', h('div', {}, me), 'THEM', h('div', { class: 'them' }, them)), res);
    this.on.boxes = o.seq.map(k => { const b = h('b', {}, k.slice(3)); row.append(b); return b; });
    this.on.boxes[0].classList.add('cur');
    Object.assign(this.on, { el, me, them, resEl: res });
    document.body.append(el); document.body.classList.add('tscOn');
    const hum = makePlayerAvatar(Save.data.ap || DEFAULT_AP, {}); R.scene.add(hum.root); this.av = hum;
    Player.camLock = true; R.vmOn = false; Player.vel.x = Player.vel.z = 0;
    if (!StandCtl.summoned) StandCtl.summon();
    Sfx.standSummon(); Sfx.tone({ freq: 90, to: 180, type: 'sawtooth', gain: 0.1, dur: 0.6 });
  },
  onMsg(m, d) {
    if (d.k === 'clash') {
      if (d.to !== Coop.me() || this.on || StandCtl.id !== 'sp') return;
      const rp = Coop.remotes.get(m.peer); if (!rp || !Array.isArray(d.seq) || d.seq.length !== 10 || !d.seq.every(k => this.LET.includes(k))) return;
      this.start({ id: String(d.id).slice(0, 12), seq: d.seq, opp: rp, host: false, mine: 'sp' });
    } else if (d.k === 'clp') {
      const C = this.on; if (!C || C.id !== d.id || m.peer !== C.opp.peer) return;
      C.op = clamp(d.n | 0, 0, 10);
    } else if (d.k === 'clr') {
      const C = this.on; if (!C || C.id !== d.id || C.host || C.res) return;
      this.result(d.w === Coop.me() ? 'me' : 'opp');
    }
  },
  decide(who) { const C = this.on; Coop.emit('fx', { k: 'clr', id: C.id, w: who === 'me' ? Coop.me() : C.opp.peer }); this.result(who); },
  result(who) {
    const C = this.on; C.res = who; C.resT = 0;
    const iWon = who === 'me';
    C.resEl.textContent = iWon ? 'YOU WIN' : 'YOU LOSE';
    const a = C.opp.pos.clone().sub(Player.pos); a.y = 0; if (a.lengthSq() < 1e-4) a.set(0, 0, 1); a.normalize();
    if (iWon) {
      Coop.hit(C.opp, 55, 'stand', { st: 1.0, kb: [+(a.x * 12).toFixed(1), 6, +(a.z * 12).toFixed(1)] });
      FX.text(C.opp.pos.clone().add(V3(0, 2.2, 0)), C.mine === 'tw' ? 'MUDA!' : 'ORA!', '#ffd36b', 0.7, 1.2);
    }
    Sfx.punch(Player.pos); Sfx.noise({ type: 'lowpass', freq: 240, gain: 0.6, dur: 0.3 });
  },
  tick(dt) {
    const C = this.on; if (!C) return;
    C.t += dt;
    if (!C.opp || !Coop.remotes.has(C.opp.peer)) return this.finish();
    if (!C.res) {
      for (const code of this.LET) {
        if (!Input.rawPressed(code)) continue;
        if (code === C.seq[C.i]) { C.boxes[C.i].classList.remove('cur'); C.boxes[C.i].classList.add('done'); C.i++; if (C.i < 10) C.boxes[C.i].classList.add('cur'); Sfx.blip(500 + C.i * 45); }
        else if (C.i > 0) { C.i--; C.boxes[C.i].classList.remove('done'); C.boxes.forEach(b => b.classList.remove('cur')); C.boxes[C.i].classList.add('cur'); Sfx.deny(); }
        Coop.emit('fx', { k: 'clp', id: C.id, n: C.i });
        break;
      }
      C.me.style.width = C.i * 10 + '%'; C.them.style.width = C.op * 10 + '%';
      if (C.host) { if (C.i >= 10) this.decide('me'); else if (C.op >= 10) this.decide('opp'); else if (C.t > 8) this.decide(C.i >= C.op ? 'me' : 'opp'); }
      else if (C.t > 11) return this.finish();
    } else if ((C.resT += dt) > 1.5) return this.finish();
    this.stage(dt);
  },
  /* the camera from the side, both Stands between you trading punches */
  stage(dt) {
    const C = this.on, me = Player.pos, op = C.opp.pos, a = op.clone().sub(me); a.y = 0; if (a.lengthSq() < 1e-4) a.set(0, 0, 1); a.normalize();
    const side = V3(-a.z, 0, a.x).multiplyScalar(C.host ? 1 : -1), mid = me.clone().add(op).multiplyScalar(0.5);
    const cp = mid.clone().addScaledVector(side, 4.6); cp.y = Math.max(me.y, op.y) + 1.8;
    R.camera.position.lerp(cp, C.t < 0.05 ? 1 : 1 - Math.exp(-6 * dt)); R.camera.lookAt(mid.clone().add(V3(0, 1.25, 0)));
    if (this.av) { this.av.root.position.copy(me); this.av.root.rotation.y = Math.atan2(-a.x, -a.z) + Math.PI; this.av.resetPose(); this.av.set({ shL: [-0.4, 0, 0.3], elL: [-1.2], shR: [-0.4, 0, -0.3], elR: [-1.2], hipL: [-0.3], kneeL: [0.4], hipR: [0.1], kneeR: [0.2] }); }
    const m = StandCtl.model, won = C.res === 'me', lost = C.res === 'opp';
    if (m) {
      const p = mid.clone().addScaledVector(a, won ? 0.1 : -0.55); p.y = me.y + 0.1;
      m.root.position.lerp(p, 1 - Math.exp(-20 * dt)); m.root.rotation.y = Math.atan2(a.x, a.z); m.root.scale.setScalar(lost ? Math.max(0.01, 1 - C.resT * 2) : 1);
      StandCtl.act = C.res ? (won ? 3 : 0) : 2; StandCtl.poseModel(m, StandCtl.act, C.t);
    }
    if (!C.res && (C.spark -= dt) <= 0) {
      C.spark = 0.05; const sp = mid.clone().add(V3(rand(-0.2, 0.2), 1.25 + rand(-0.25, 0.25), rand(-0.2, 0.2)));
      FX.particles(sp, 3, FX.geo.spark, FX.mat('#ffe7a0', true), 4, 0.2, 2); if (Math.random() < 0.5) Sfx.punch(mid);
      if (Math.random() < 0.35) FX.text(mid.clone().addScaledVector(a, rand(-1, -0.4)).add(V3(0, 1.9, 0)), C.mine === 'tw' ? 'MUDA' : 'ORA', '#ffd36b', 0.32, 0.5);
      if (Math.random() < 0.35) FX.text(mid.clone().addScaledVector(a, rand(0.4, 1)).add(V3(0, 1.9, 0)), C.mine === 'tw' ? 'ORA' : 'MUDA', '#c8b8ff', 0.32, 0.5);
    }
  },
  /* the other player's Stand, posed and placed for the clash */
  rpPost(rp, dt) {
    const C = this.on; if (!C || rp !== C.opp || !rp.stand) return;
    const me = Player.pos, a = rp.pos.clone().sub(me); a.y = 0; if (a.lengthSq() < 1e-4) a.set(0, 0, 1); a.normalize();
    const mid = me.clone().add(rp.pos).multiplyScalar(0.5), won = C.res === 'opp', lost = C.res === 'me';
    const p = mid.clone().addScaledVector(a, won ? -0.1 : 0.55); p.y = rp.pos.y + 0.1;
    rp.stand.root.position.lerp(p, 1 - Math.exp(-20 * dt)); rp.stand.root.rotation.y = Math.atan2(-a.x, -a.z); rp.stand.root.visible = true;
    rp.stand.root.scale.setScalar(lost ? Math.max(0.01, 1 - C.resT * 2) : 1);
    StandCtl.poseModel(rp.stand, C.res ? (won ? 3 : 0) : 2, C.t);
  },
  finish() {
    const C = this.on; this.on = null; if (!C) return;
    C.el.remove(); document.body.classList.remove('tscOn');
    if (this.av) { R.scene.remove(this.av.root); this.av = null; }
    Player.camLock = false; R.vmOn = Player.slot > 0 || StandCtl.summoned; StandCtl.act = 0;
    // the clash ends the time stop
    if (TS.on && TS.by === 'me') TS.end(true);
  }
};

/* ======================= wiring ======================= */
{
  // the world holds still
  const freeze = (obj, name, cond) => { if (!obj || typeof obj[name] !== 'function') return; const f0 = obj[name]; obj[name] = function () { if (cond()) return; return f0.apply(this, arguments); }; };
  const W = () => TS.frozen, mine = () => (TS.frozen && !TS.mover()) || TS.introMe() || !!TSC.on;
  freeze(Enemies, 'update', W);
  if (typeof Traffic !== 'undefined') freeze(Traffic, 'update', W);
  if (typeof StreetLife !== 'undefined') { freeze(StreetLife, 'update', W); freeze(StreetLife, 'tumbleUpdate', () => TS.frozen && !TS.mover()); }
  if (typeof Wanted !== 'undefined') freeze(Wanted, 'update', W);
  freeze(FX, 'update', W);
  if (typeof OpenWorld !== 'undefined') {
    for (const n of ['hazards', 'standOnStuff', 'spawner', 'policeTick', 'heliUpdate', 'assassins', 'roadblockTick', 'doorsUpdate', 'aimUpdate', 'robberyTick', 'safehouse', 'arrestUpdate', 'geyserUpdate', 'audio']) freeze(OpenWorld, n, W);
    freeze(OpenWorld, 'interactUpdate', mine);
    freeze(OpenWorld, 'driveUpdate', mine);
  }
  freeze(Player, 'update', mine);
  freeze(StandCtl, 'update', () => (TS.frozen && !TS.mover() && !TS.introMe()) || !!TSC.on);

  // the timeline runs first each frame; the scenery's own clocks stop
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    // by the clock on the wall: on a slow computer the five seconds used to stretch, and everyone else stood frozen for it
    const rd = Math.max(dt, Game.rdt || 0); Game.rdt = 0;
    try { TS.update(rd); } catch (e) { console.warn('TS', e); }
    const Wd = World.cur; let u0 = null;
    if (TS.frozen && Wd && Wd.updaters) { u0 = Wd.updaters; Wd.updaters = []; }
    try { return gf0.apply(this, arguments); }
    finally {
      if (u0) { Wd.updaters = u0; Wd.t -= dt; }
      try { TSC.tick(dt); TS.post(TS.on ? rd : dt); } catch (e) { console.warn('TS', e); }
    }
  };
  const sw0 = Game.setWorld;
  Game.setWorld = function () { TS.hardStop(); if (TSC.on) TSC.finish(); return sw0.apply(this, arguments); };

  // hits from someone moving in stopped time wait for it to end
  const cde0 = Combat.damageEnemy;
  Combat.damageEnemy = function (e, d, o = {}) {
    if (TS.queueing() && o.byMe !== false) { TS.queue(() => Combat.damageEnemy(e, d, o), e); return; }
    return cde0.call(this, e, d, o);
  };
  const sxr0 = SX.run;
  SX.run = function (e, op, g) { if (TS.queueing()) { TS.queue(() => SX.run(e, op, g)); return; } return sxr0.apply(this, arguments); };
  const ch0 = Coop.hit;
  Coop.hit = function (rp, dmg, kind, x) { if (TS.queueing()) { TS.queue(() => Coop.hit(rp, dmg, kind, x), rp && Coop.remotes.has(rp.peer) ? { chestPos: () => Coop.chest(rp), pos: rp.pos } : null); return; } return ch0.apply(this, arguments); };
  // bullets go a little way and hang there
  const ps0 = Combat.playerShot;
  TSB._fire = (o, d, dmg, muzzle) => ps0.call(Combat, o, d, dmg, muzzle);
  Combat.playerShot = function (o, d, dmg, muzzle) {
    if (TS.queueing()) {
      TSB.add(o, d, dmg, muzzle, true);
      if (typeof Coop !== 'undefined' && Coop.live()) { const m = (muzzle || o); Coop.emit('fx', { k: 'tb', a: [+m.x.toFixed(2), +m.y.toFixed(2), +m.z.toFixed(2), +d.x.toFixed(3), +d.y.toFixed(3), +d.z.toFixed(3)] }); }
      return;
    }
    return ps0.apply(this, arguments);
  };

  // grey, the dome and the dark shapes
  const pr0 = Post.render;
  Post.render = function (dt) { if (TS.needPost() && this.mComp && this.mComp._ts) return TS.postRender(dt); return pr0.call(this, dt); };

  // what everyone else needs to show: me bracing
  const pr1 = SK.presence;
  SK.presence = function () { const X = pr1.call(this); if (TS.introMe()) X.tsb = 1; return X; };

  // other players: frozen mid-stride, or bracing, or clashing
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    if (TS.frozen && !TS.isMover(this.peer) && !(TSC.on && TSC.on.opp === this)) {
      const X = this.X || {};
      this.root.rotation.z = X.hd === 7 ? rand(-0.05, 0.05) : 0;
      return;
    }
    rpu0.call(this, dt);
    const X = this.X || {};
    if (X.tsb && this.st === 0) { this._tsbT = (this._tsbT || 0) + dt; tsBrace(this.hum, this._tsbT); this.root.position.y = this.pos.y - 0.1 * smooth(clamp(this._tsbT / 0.35, 0, 1)); }
    else this._tsbT = 0;
    if (TSC.on && TSC.on.opp === this) TSC.rpPost(this, dt);
  };

  // messages
  const fx0 = Coop.onFx;
  Coop.onFx = function (m) {
    const d = m.data || {};
    if (['ts', 'tsin', 'tb', 'clash', 'clp', 'clr'].includes(d.k)) {
      if (m.sameTab || !this.live()) return;
      if (d.k === 'ts') { if (d.s) { if (!TS.on && this.remotes.has(m.peer)) TS.start(m.peer, +d.d || 5); } else if (TS.on && TS.by === m.peer) TS.end(false); }
      else if (d.k === 'tsin') { if (TS.on) TS.movers.add(m.peer); }
      else if (d.k === 'tb' && Array.isArray(d.a) && d.a.length === 6 && d.a.every(Number.isFinite)) { const p = V3(d.a[0], d.a[1], d.a[2]); if (TS.on && p.distanceTo(Player.pos) < 160) TSB.add(p, V3(d.a[3], d.a[4], d.a[5]), 0, p, false); }
      else TSC.onMsg(m, d);
      return;
    }
    return fx0.call(this, m);
  };
}
