'use strict';
/* =====================================================================
   softwet.js: SOFT & WET (Pinnacle) and SOFT & WET: GO BEYOND (Beyonder).
   A pale, streamlined sailor robot: a tall dome head split down the middle
   by a ridged purple groove, slotted-screw eyes, thin five-sided rod ears
   like a submarine's sail, a star in a ring on top, a heart-shaped pair of
   breastplates cut with a purple anchor, sharp heart pauldrons with stars,
   purple ball joints and soap bubbles with stars in them drifting round it.
   Its bubbles steal something when they pop: sight, friction, air. Loca
   grows it into Go Beyond, whose invisible bubble you punch through walls.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.sw = {
  name: 'Soft & Wet', rarity: 'pinnacle', pal: ['#dcf2f1', '#8f73dc', '#2c8e96'], feat: 'sw9', kit: 'sw', cry: 'SOFT & WET!', ability: 'Plunder Bubbles',
  front: [1, 2, 3, 4, 5, 6, 7], lift: 0, stealthOk: true,
  desc: 'A sailor robot whose soap bubbles take something away when they pop. Click: ORA jabs. 1 Take Sight: a bubble to whoever you aim at; when it pops they cannot see (a player\'s screen goes dark). 2 Take Friction: bubbles burst into a slick on the ground; anyone crossing it slips and falls, cars skid, and you skate over it fast. 3 Bubble Prison: they float up inside a bubble while it steals their air, then drop. 4 Explosive Spin: a swarm of bubbles that drift after people and burst with Spin. F: ride inside a bubble (Space rises) and land softly. Loca grows it into Go Beyond.'
};
STANDS.swgb = {
  name: 'Soft & Wet: Go Beyond', rarity: 'beyonder', pal: ['#eef6ff', '#b08cff', '#3b78a6'], feat: 'sw9', kit: 'swgb', cry: 'GO BEYOND!', ability: 'Go Beyond',
  front: [1, 2, 3, 4, 5, 6, 7], lift: 0, stealthOk: true,
  desc: 'Soft & Wet past reason. Everything Soft & Wet does, and 4 Go Beyond: a bubble so thin it does not exist comes out by your shoulder. Nobody sees it. Click to punch it where you aim and it goes through any wall, leaving a solid trail, and bursts inside whoever it reaches for huge damage. It is outside the rules, so Wonder of U\'s calamity never follows it back to you.'
};
if (!ARROW_POOL.includes('sw')) ARROW_POOL.push('sw');
if (typeof VAULT_STAND_TAB !== 'undefined') Object.assign(VAULT_STAND_TAB, { sw: '#bfe9ee', swgb: '#d9c8ff' });
if (typeof EVOLVE !== 'undefined') EVOLVE.sw = 'swgb';
if (typeof PILOT !== 'undefined') {
  PILOT.sw = { r: 6, eye: 1.62, H: 1.85, back: 0.9, need: { KeyF: 'The bubble ride carries your own body. Go back first.' }, hello: 'Soft & Wet stays close: about six metres. Its bubbles go much further.' };
  PILOT.swgb = { r: 8, eye: 1.62, H: 1.85, back: 0.9, need: { KeyF: 'The bubble ride carries your own body. Go back first.' }, hello: 'Go Beyond: the invisible bubble comes from your own shoulder, so it still fires from where you stand.' };
}
if (typeof PFP !== 'undefined') { PFP.sw = { hold: 'fists' }; PFP.swgb = { hold: 'fists' }; }

/* ======================= the body ======================= */
const SWM = {
  mats(id, skin) {
    const M = standMats(id, skin), pal = M.pal, std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.4, metalness: 0.1 }, o || {}));
    return {
      pal, std,
      wh: SBody.mat(pal[0], { roughness: 0.24, metalness: 0.26, emissive: pal[0], emissiveIntensity: 0.06 }),
      plate: std(SF.mix(pal[0], '#ffffff', 0.25), { roughness: 0.18, metalness: 0.32, emissive: pal[0], emissiveIntensity: 0.05, side: THREE.DoubleSide }),
      under: std(SF.mix(pal[0], pal[2], 0.5), { roughness: 0.5, metalness: 0.22 }),
      pur: std(pal[1], { emissive: pal[1], emissiveIntensity: 0.22, roughness: 0.3, metalness: 0.2 }),
      purD: std(SF.mix(pal[1], '#160a33', 0.55), { roughness: 0.4 }),
      line: std(SF.mix(pal[2], '#06262a', 0.25), { roughness: 0.45 }),
      dark: std('#0e151b', { roughness: 0.5 }),
      eye: std('#f6fbff', { roughness: 0.2, metalness: 0.1, emissive: '#e8f6ff', emissiveIntensity: 0.12 })
    };
  },
  heart(w, h) { const s = new THREE.Shape(); s.moveTo(0, -h); s.quadraticCurveTo(w * 1.05, -h * 0.2, w * 0.85, h * 0.3); s.quadraticCurveTo(w * 0.55, h * 0.68, 0, h * 0.28); s.quadraticCurveTo(-w * 0.55, h * 0.68, -w * 0.85, h * 0.3); s.quadraticCurveTo(-w * 1.05, -h * 0.2, 0, -h); return s; },
  star(r0, r1) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? r1 : r0, x = Math.sin(a) * r, y = Math.cos(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; },
  ext(shape, depth, bev) { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -depth / 2); return g; },
  G: {}, geo(k, f) { return this.G[k] || (this.G[k] = f()); },
  model(id, skin) {
    const X = this.mats(id, skin), B = SBody, E = B.E, gb = id === 'swgb', C = B.rig({ height: 1.02, bulk: 0.9, chestW: 1.1, arm: 1.02, leg: 1.05 }), J = C.J, d = C.d, r = C.r, hp = J.hips; C.mus = 0.25;
    const grey = new THREE.Color(SF.mix(X.pal[0], X.pal[2], 0.55)), sh = (a, v) => [grey, 0.5 * Math.max(0, -Math.cos(a))];
    const T = B.torso(C, X.wh, { ink: 1.0, waist: 0.58, chest: 1.04, abs: 0.12, pecs: 0.15, tint: sh }); B.neck(C, X.wh, { k: 0.78 }); B.pelvis(C, X.wh, { tint: sh });
    // the gaps in the plating: a deeper surface with fine horizontal ridges
    T.shell(X.under, 0.1, 0.46, { off: 0.003, nu: 40, nv: 8 }); for (let i = 0; i < 7; i++) T.band(X.line, 0.13 + i * 0.045, 0.0028, { off: 0.006 });
    // two broad plates making a heart over the chest, its point low in the middle
    const v0 = a => { const u = Math.min(1, Math.abs(a) / 1.32); return 0.4 + 0.12 * u + 0.34 * Math.pow(u, 2.5); }, v1 = a => 0.985 - 0.06 * Math.exp(-((a / 0.22) ** 2));
    T.shell(X.plate, v0, v1, { a0: -1.38, a1: 1.38, off: 0.022, nu: 44, nv: 16, e: 0.1 });
    { const P = []; for (let i = 0; i <= 24; i++) { const a = -1.36 + i / 24 * 2.72; P.push([a, v0(a) + 0.006]); } T.line(X.line, P, 0.0055, { off: 0.02 }); }
    for (const s of [1, -1]) T.line(X.line, [[s * 1.36, v0(1.36) + 0.006], [s * 1.37, 0.9], [s * 1.3, 0.975]], 0.0055, { off: 0.02 });
    T.shell(X.plate, 0.48, 0.97, { a0: Math.PI - 1.2, a1: Math.PI + 1.2, off: 0.018, nu: 30, nv: 12, e: 0.14 });
    T.line(X.purD, [[Math.PI - 0.0001, 0.5], [Math.PI - 0.0001, 0.96]], 0.009, { off: 0.024 });
    // the anchor cut into the plates: shaft, stock, ring and two curved arms with arrow tips, ridged across
    const AL = pts => T.L(X.pur, pts, 0.011, { off: 0.03 });
    AL([[0, 0.905], [0, 0.47]]); AL([[-0.17, 0.79], [0.17, 0.79]]);
    AL([[-0.58, 0.76], [-0.52, 0.6], [-0.3, 0.5], [0, 0.465], [0.3, 0.5], [0.52, 0.6], [0.58, 0.76]]);
    { const g = T.at(0, 0.93, 0.03); mesh(new THREE.TorusGeometry(0.026, 0.0075, 8, 22), X.pur, g); }
    for (const s of [1, -1]) { const g = T.at(s * 0.58, 0.775, 0.03); const c = mesh(new THREE.ConeGeometry(0.03, 0.055, 4), X.pur, g, 0, 0.018, 0); c.scale.z = 0.35; c.rotation.z = -s * 0.12; }
    for (let i = 0; i < 9; i++) { const g = T.at(0, 0.5 + i * 0.045, 0.043); mesh(roundedBox(0.02, 0.0024, 0.004, 0.001), X.purD, g); }
    // a round bolt at the base of the neck, like an eye
    { const g = T.at(0, 0.995, 0.02); mesh(new THREE.TorusGeometry(0.02, 0.006, 8, 18), X.plate, g); E(g, X.dark, 0, 0, 0.002, 0.012, 0.012, 0.006); }
    for (const s of [1, -1]) T.L(X.pur, [[s * 0.98, 0.84], [s * 1.02, 0.6], [s * 0.96, 0.44]], 0.006, { off: 0.006 });
    // the head: a tall dome, a thick ridged gap from the crown past the chin, screw-head eyes, rod ears
    const F = B.head(C, X.wh, { k: 1.2, w: 0.88, top: 1.36, jaw: 0.62, chin: 1.0, nose: 0.04, lips: 0.04, brow: 0.12, socket: 0.22, ears: false, hollow: 0.15, tint: (a, v, x, y, z) => [grey, 0.35 * Math.max(0, -z / r)] }), H = C.H;
    F.L(X.purD, [[0, 1.4], [0, 0.9], [0, 0.2], [0, -0.5], [0, -0.98]], 0.012 * (r / 0.1), { off: 0.002 });
    for (let i = 0; i < 13; i++) { const g = F.at(0, 1.3 - i * 0.18, 0.008); mesh(roundedBox(0.16 * r, 0.018 * r, 0.03 * r, 0.006 * r), X.pur, g); }
    for (const s of [1, -1]) {
      const g = F.at(s * 0.37, 0.2, 0.014), m = mesh(new THREE.CylinderGeometry(0.2 * r, 0.2 * r, 0.05 * r, 24), X.eye, g); m.rotation.x = Math.PI / 2;
      mesh(new THREE.TorusGeometry(0.2 * r, 0.024 * r, 8, 24), X.dark, g, 0, 0, 0.022 * r); mesh(roundedBox(0.036 * r, 0.36 * r, 0.02 * r, 0.008 * r), X.dark, g, 0, 0, 0.028 * r); E(g, X.dark, 0, 0, 0.034 * r, 0.04 * r, 0.04 * r, 0.01 * r);
      const p = F.P(s * 0.96, 0.62, 0), q = grp(H, p.x, p.y, p.z), e = mesh(new THREE.CylinderGeometry(0.009, 0.028, 0.21, 5), X.plate, q, s * 0.1, 0.012, 0); e.rotation.z = -s * (Math.PI / 2 - 0.1);
      mesh(new THREE.CylinderGeometry(0.003, 0.005, 0.16, 5), X.pur, q, s * 0.11, 0.024, 0).rotation.z = -s * (Math.PI / 2 - 0.1);
    }
    { const g = F.at(0, -0.9, 0.006); const c = mesh(new THREE.ConeGeometry(0.11 * r, 0.32 * r, 3), X.line, g, 0, -0.04 * r, 0); c.rotation.z = Math.PI; c.scale.z = 0.3; }
    // the star bound in a ring on top of the head
    C.hum.root.updateMatrixWorld(true);
    { const bx = new THREE.Box3().setFromObject(H), top = H.worldToLocal(V3(0, bx.max.y, 0)).y, g = grp(H, 0, top + 0.04, -0.005);
      mesh(new THREE.TorusGeometry(0.042, 0.0065, 8, 28), X.plate, g); mesh(this.geo('st1', () => this.ext(this.star(0.034, 0.014), 0.008, 0.002)), X.pur, g); mesh(new THREE.CylinderGeometry(0.006, 0.01, 0.03, 8), X.plate, g, 0, -0.05, 0); }
    // arms and legs fine and bare with dark ball joints; sharp heart pauldrons with stars, plated hands and feet
    const balls = [];
    const ball = (par, R0, px, py, pz, nx, ny, nz) => { E(par, X.pur, px, py, pz, R0, R0, R0); const q = grp(par, px + nx * R0 * 0.92, py + ny * R0 * 0.92, pz + nz * R0 * 0.92); q.quaternion.setFromUnitVectors(V3(0, 0, 1), V3(nx, ny, nz).normalize()); E(q, X.dark, 0, 0, 0, R0 * 0.42, R0 * 0.42, R0 * 0.16); balls.push(q); };
    for (const K of ['L', 'R']) {
      const s = K === 'L' ? 1 : -1, { U, F: Fa } = B.arm(C, K, X.wh, { hk: 0.82, ink: 1.0, tint: sh });
      { const g0 = grp(J['sh' + K], s * 0.035, 0.035, 0); g0.rotation.z = -s * 0.78; const g1 = grp(g0, 0, 0, 0); g1.rotation.x = -Math.PI / 2;
        const hm = mesh(this.geo('hrt', () => this.ext(this.heart(0.088, 0.17), 0.02, 0.008)), X.plate, g1); hm.rotation.z = s * Math.PI / 2;
        const st = mesh(this.geo('st2', () => this.ext(this.star(0.034, 0.014), 0.006, 0.0015)), X.pur, g1, -s * 0.018, 0, 0.019); st.rotation.z = s * Math.PI / 2; }
      ball(J['sh' + K], 0.06, s * 0.02, -0.035, 0.02, s * 0.4, 0, 0.9);
      ball(J['el' + K], 0.052, 0, 0, 0, s * 0.3, 0, 0.95);
      U.band(X.line, U.y(0.12), 0.004, { off: 0.004 }); Fa.band(X.line, Fa.y(0.08), 0.005, { off: 0.006 }); Fa.band(X.line, Fa.y(0.9), 0.004, { off: 0.004 });
      B.hand(C, K, X.wh, { k: 1.0, kind: 'open' });
      const { T: Th, S: Sh } = B.leg(C, K, X.wh, { ink: 1.0, tint: sh });
      ball(J['knee' + K], 0.062, 0, 0, 0.012, 0, 0, 1); ball(J['hip' + K], 0.066, s * 0.04, 0, 0, s, 0, 0.2);
      Sh.band(X.line, Sh.y(0.1), 0.005, { off: 0.006 }); Th.band(X.line, Th.y(0.85), 0.004, { off: 0.004 });
      B.foot(C, K, X.plate, { sole: X.purD, w: 1.06, len: 1.08, h: 1.1, point: 0.55 });
      if (C.P) C.P.shell(X.plate, 0.3, 0.92, { a0: s > 0 ? 1.0 : -2.1, a1: s > 0 ? 2.1 : -1.0, off: 0.014, nu: 14, nv: 8, e: 0.2 });
    }
    // bubbles with stars inside drifting round it
    const orb = grp(J.chest, 0, 0, 0), sm = SWX.starMat();
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4, R0 = 0.34 + (i % 2) * 0.12, y = -0.05 + (i * 0.37) % 0.5, b = grp(orb, Math.sin(a) * R0, y, Math.cos(a) * R0 - 0.05), k = 0.028 + (i % 3) * 0.012; b.userData.y = y; mesh(SWX._g, SWX.mat(0.3), b).scale.setScalar(k); mesh(SWX.starGeo(), sm, b).scale.setScalar(k * 0.55); }
    const live = [orb];
    // Go Beyond: thin lines spinning round each fist, and the bubble that is not there
    let rings = null, gbOrb = null;
    if (gb) {
      rings = []; const rm = new THREE.MeshBasicMaterial({ color: X.pal[1], transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
      for (const K of ['L', 'R']) { const g = grp(J['hand' + K], 0, -0.04, 0); for (let i = 0; i < 3; i++) { const t = mesh(new THREE.TorusGeometry(0.055 + i * 0.012, 0.0022, 6, 30), rm, g); t.rotation.set(i * 1.1, i * 0.7, 0); } rings.push(g); live.push(g); }
      gbOrb = grp(J.chest, 0.24, 0.12, 0.34); const sm2 = new THREE.Mesh(SWX._g, SWX.mat(0.1)); sm2.scale.setScalar(0.16); gbOrb.add(sm2); mesh(new THREE.TorusGeometry(0.035, 0.004, 6, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }), gbOrb); gbOrb.visible = false; live.push(gbOrb);
    }
    return B.done(C, { wrap: true, live, fields: { X, kit: gb ? 'swgb' : 'sw', kind: 'sw', orb, rings, gbOrb, gb, preview: { s: 1, y: 0 }, idle(t, dt) { SWM.pose(this, 0, t, dt || 1 / 60); } } });
  },
  pose(m, act, t, dt) {
    if (!m.hum) return; const s = m.side || 1, mir = P => Pose3.mir(P, s); let P, rate = 16;
    const legs = { hipL: [-0.3, 0, 0.08], kneeL: [0.45], hipR: [0.12, 0, -0.08], kneeR: [0.25] };
    switch (act) {
      case 1: P = mir({ spine: [0.1, -0.45, 0], head: [-0.04, 0.35, 0], shR: [-1.6, 0, 0.1], elR: [-0.03], handR: [0.05, 0, 0], shL: [-0.6, 0, -0.25], elL: [-1.8], ...legs }); rate = 34; break;
      case 2: P = { spine: [0.04, -0.25, 0], head: [0, 0.2, 0], shR: [-1.55, 0, 0.08], elR: [-0.08], shL: [0.1, 0, -0.2], elL: [-0.4], ...legs }; rate = 20; break;
      case 3: { const w = Math.sin(t * 9) * 0.18; P = { spine: [0.12, -0.2 + w * 0.5, 0], shR: [-1.4, w, 0.1], elR: [-0.2], handR: [0.5, 0, 0], shL: [-0.5, 0, -0.3], elL: [-1.2], ...legs }; rate = 18; break; }
      case 4: P = { spine: [-0.05], head: [0.1], shR: [-2.1, 0, 0.45], elR: [-0.6], handR: [0.2, 0, -0.6], shL: [-2.1, 0, -0.45], elL: [-0.6], handL: [0.2, 0, 0.6], hipL: [-0.15, 0, 0.1], kneeL: [0.2], hipR: [0.05, 0, -0.1], kneeR: [0.1] }; break;
      case 5: P = { spine: [0.15], head: [-0.05], shR: [-1.1, 0, 1.0], elR: [-0.15], shL: [-1.1, 0, -1.0], elL: [-0.15], ...legs }; rate = 24; break;
      case 6: P = { spine: [0.05, 0.6, 0], head: [0, -0.55, 0], shR: [-0.4, 0, 0.5], elR: [-2.1], shL: [-1.2, 0, -0.3], elL: [-0.6], hipL: [-0.45, 0, 0.12], kneeL: [0.6], hipR: [0.25, 0, -0.12], kneeR: [0.15] }; rate = 14; break;
      case 7: P = { spine: [0.2, -0.55, 0], head: [-0.08, 0.5, 0], shR: [-1.62, 0, 0.05], elR: [0], shL: [-0.3, 0, -0.5], elL: [-1.5], hipL: [-0.7, 0, 0.12], kneeL: [0.5], hipR: [0.4, 0, -0.12], kneeR: [0.1] }; rate = 42; break;
      case 8: P = { spine: [0.35], head: [-0.15], shR: [-0.7, 0, 0.3], elR: [-1.6], shL: [-0.7, 0, -0.3], elL: [-1.6], hipL: [-1.6, 0, 0.3], kneeL: [2.0], hipR: [-1.6, 0, -0.3], kneeR: [2.0] }; rate = 10; break;
      default: P = SBody.stance('sw', t);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
    if (m.orb) { m.orb.rotation.y += dt * 0.6; m.orb.children.forEach((b, i) => { b.position.y = b.userData.y + Math.sin(t * 1.3 + i * 1.7) * 0.04; }); }
    if (m.rings) for (const g of m.rings) { g.rotation.x += dt * 21; g.rotation.y += dt * 13; }
    if (m.gbOrb) { m.gbOrb.visible = m === StandCtl.model && act === 6; m.gbOrb.rotation.y += dt * 2; }
  }
};
SBody.stands({ sw: { L: [0.22, -0.9, 0.05, 0.25, 0, -0.4], R: [0.1, -0.05, 0.6, 1, -0.9, 0.5], hl: 'open', hr: 'open', j: { spine: [0.02], head: [0.06, 0.1, 0], hipL: [-0.1, 0, 0.06], kneeL: [0.12], hipR: [0.05, 0, -0.04], kneeR: [0.05] } } });
{ const p0 = SWM.pose; SWM.pose = function (m, act) { const r = p0.apply(this, arguments); if (m && m.hands) SBody.acts(m, act, 'sw', { 1: ['fist', 'fist'], 2: ['fist', 'point'], 3: ['open', 'open'], 4: ['splay', 'splay'], 5: ['open', 'open'], 6: ['fist', 'fist'], 7: ['fist', 'fist'], 8: ['open', 'open'] }); return r; }; }
{ const mk0 = makeStand; makeStand = function (id, skin) { const d = STANDS[id]; if (d && d.feat === 'sw9') return SWM.model(id, skin); return mk0.apply(this, arguments); }; }
if (typeof JPB !== 'undefined') {
  const HIP = [0.1, -0.72, -0.06, 1, 0, -0.7];
  JPB.SIG.sw = [
    // the sailor's salute from the cover art
    { n: 'salute', R: [0.3, 0.62, 0.36, 1, -0.4, 0.7], L: HIP, hd: ['open', 'open'], j: { spine: [-0.04], head: [0.06, 0.12, 0], hipL: [-0.05], hipR: [0.05] }, fl: { x: 0.85, f: -0.1, gnd: 1 } },
    { n: 'bubble', L: [0.2, -0.1, 0.6, 0.8, -1, 0], R: [0.2, -0.1, 0.6, 0.8, -1, 0], hd: ['open', 'open'], j: { spine: [0.08], head: [0.2] }, fl: { x: 0.8, f: -0.15, gnd: 1 } },
    { n: 'point', R: [0.18, 0.15, 0.97, 0.3, -1, -0.3], L: [-0.28, 0.16, 0.5, 1, -0.5, 0], hd: ['fist', 'point'], j: { spine: [0.04, 0.4, 0], head: [0.04, -0.35, 0], hipL: [-0.4, 0, 0.14], kneeL: [0.5], hipR: [0.25, 0, -0.14], kneeR: [0.15] }, fl: { x: 0.85, f: -0.1, gnd: 1 } }
  ].map(d => JPIK.build(d));
}

/* ======================= bubbles ======================= */
const SWX = {
  _g: new THREE.SphereGeometry(1, 22, 16),
  tex() { return this._t || (this._t = Tex.make(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); ['#ffd6f2', '#d6f0ff', '#e8ffe0', '#fff4d0', '#e6dcff', '#ffd6f2'].forEach((c, i, A) => gr.addColorStop(i / (A.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalAlpha = 0.55; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(w * 0.3, h * 0.3, w * 0.07, h * 0.12, -0.5, 0, TAU); g.fill(); })); },
  mat(op = 0.3) { return new THREE.MeshStandardMaterial({ map: this.tex(), transparent: true, opacity: op, roughness: 0.06, metalness: 0.35, emissive: '#bfe6ff', emissiveIntensity: 0.12, depthWrite: false, side: THREE.DoubleSide }); },
  starGeo() { return SWM.geo('bst', () => SWM.ext(SWM.star(1, 0.42), 0.18, 0.05)); },
  starMat() { return this._sm || (this._sm = new THREE.MeshStandardMaterial({ color: '#8f73dc', emissive: '#8f73dc', emissiveIntensity: 0.35, roughness: 0.3, transparent: true, opacity: 0.85 })); },
  bubble(r, star = true, op = 0.3) {
    const g = new THREE.Group(), s = new THREE.Mesh(this._g, this.mat(op)); s.scale.setScalar(r); g.add(s);
    if (star) { const st = new THREE.Mesh(this.starGeo(), this.starMat()); st.scale.setScalar(r * 0.5); g.add(st); g.userData.st = st; }
    g.renderOrder = 5; R.scene.add(g); return g;
  },
  free(g) { if (!g) return; if (g.parent) g.parent.remove(g); g.traverse(o => { if (o.isMesh && o.material && o.material !== this._sm && !o.userData.keep) o.material.dispose(); }); },
  blow(p) { const k = Sfx.distGain(p); if (k > 0.02) { Sfx.tone({ freq: 880, to: 1500, type: 'sine', gain: 0.05 * k, dur: 0.12 }); Sfx.noise({ type: 'highpass', freq: 2400, q: 0.6, gain: 0.04 * k, dur: 0.1 }); } },
  pop(p, r = 0.35, col = '#dff4ff') {
    const k = Sfx.distGain(p); if (k > 0.02) { Sfx.noise({ type: 'highpass', freq: 3200, q: 0.7, gain: 0.16 * k, dur: 0.05 }); Sfx.tone({ freq: 1900, to: 500, type: 'sine', gain: 0.05 * k, dur: 0.05 }); }
    FX.particles(p, 8, FX.geo.spark, FX.mat(col, true), 2.6, 0.35, 2); FX.ring(p, col, r * 2.4, 0.3);
  },
  /* the Spin: a bubble bursting with a spiralling shock */
  spin(p, big = 0) {
    const k = Sfx.distGain(p); if (k > 0.02) { Sfx.noise({ type: 'bandpass', freq: 300, sweep: 2400, q: 0.9, gain: (0.3 + big * 0.3) * k, dur: 0.45 + big * 0.4 }); Sfx.tone({ freq: 90, to: 40, type: 'sine', gain: (0.3 + big * 0.35) * k, dur: 0.4 + big * 0.4 }); }
    const n = 3 + big * 3; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.4 + i * 0.12, 0.018 + big * 0.012, 6, 30), new THREE.MeshBasicMaterial({ color: i % 2 ? '#e6dcff' : '#dff4ff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); t.position.copy(p); t.rotation.set(rand(0, 3), rand(0, 3), 0); FX.add(t, 0.5 + big * 0.3, e => { const u = e.t / e.life; e.obj.rotation.x += 0.4; e.obj.rotation.y += 0.25; e.obj.scale.setScalar(1 + u * (1.5 + big * 2.5)); e.obj.material.opacity = 0.8 * (1 - u); if (e.t >= e.life - 0.02) { e.obj.geometry.dispose(); e.obj.material.dispose(); } }); }
    for (let i = 0; i < 10 + big * 10; i++) { const a = i * 0.9, R0 = 0.2 + i * 0.06 * (1 + big); FX.puff(p.clone().add(V3(Math.cos(a) * R0, rand(-0.3, 0.4), Math.sin(a) * R0)), i % 2 ? '#eae4ff' : '#ffffff', 0.35 + big * 0.3, 0.45); }
    FX.particles(p, 10 + big * 14, FX.geo.spark, FX.mat('#cfe8ff', true), 5 + big * 6, 0.5, 4);
    if (big && typeof OpenWorld !== 'undefined' && Game.mode === OpenWorld && p.distanceTo(Player.pos) < 20) OpenWorld.shake(0.45);
  },
  /* Go Beyond's trail: a solid line drawn out behind something you cannot see */
  trail(a, b, T) {
    const m = new THREE.Mesh(ECX._cy, new THREE.MeshBasicMaterial({ color: '#f3eeff', transparent: true, opacity: 0.95, depthWrite: false })), d = b.clone().sub(a), L = Math.max(0.01, d.length()); d.normalize();
    m.quaternion.setFromUnitVectors(V3(0, 1, 0), d); m.renderOrder = 6;
    FX.add(m, T + 1.1, e => { const u = Math.min(1, e.t / Math.max(T, 0.01)), l = L * u; e.obj.scale.set(0.022, Math.max(0.001, l), 0.022); e.obj.position.copy(a).addScaledVector(d, l / 2); e.obj.material.opacity = e.t < T ? 0.95 : 0.95 * (1 - (e.t - T) / 1.1); if (e.t >= e.life - 0.02) e.obj.material.dispose(); });
  }
};

/* ---- bubbles in the air, mine and everyone's ---- */
const SWB = {
  L: [], seq: 1,
  add(o) { const b = Object.assign({ t: 0, life: 3, r: 0.22 }, o); b.m = SWX.bubble(b.r, b.k !== 'fric', b.k === 'spin' ? 0.34 : 0.3); b.m.position.copy(b.p); this.L.push(b); return b; },
  drop(b) { const i = this.L.indexOf(b); if (i >= 0) this.L.splice(i, 1); SWX.free(b.m); },
  byId(id) { return this.L.find(b => b.id === id); },
  update(dt) {
    for (let i = this.L.length - 1; i >= 0; i--) {
      const b = this.L[i]; b.t += dt; if (!this.L.includes(b)) continue;
      if (b.k === 'spin') {
        if (b.own) { let best = null, bd = 12; for (const x of G3.near(b.p, 12)) { if (x.dead) continue; const d = G3.chest(x).distanceTo(b.p); if (d < bd) { bd = d; best = x; } } if (best) { const want = G3.chest(best).sub(b.p).normalize().multiplyScalar(7); b.v.lerp(want, 1 - Math.exp(-2.6 * dt)); if (bd < 0.75) { SWK.burst(b); continue; } } }
        b.v.y += Math.sin(b.t * 3 + b.ph) * 0.4 * dt; b.p.addScaledVector(b.v, dt);
        const g = Math.max(ZG.groundAt(b.p.x, b.p.y + 0.3, b.p.z), Phys.base(b.p.x, b.p.z)); if (b.p.y < g + 0.25) { b.p.y = g + 0.25; b.v.y = Math.abs(b.v.y) * 0.5; }
        if (b.t > b.life) { if (b.own) SWK.burst(b); else this.drop(b); continue; }
      } else {
        const to = b.x ? (b.x.dead || !b.x.pos ? null : G3.chest(b.x)) : b.to; if (!to) { SWX.pop(b.p); this.drop(b); continue; }
        const d = to.clone().sub(b.p), L = d.length(), step = b.sp * dt;
        if (L <= step + 0.05) { b.p.copy(to); if (b.own) SWK.arrive(b); else { if (b.k === 'fric') SWX.pop(b.p, 0.3, '#cfeaff'); this.drop(b); } continue; }
        b.p.addScaledVector(d, step / L); if (b.k === 'fric') b.p.y += Math.sin(Math.PI * Math.min(1, b.t / b.T)) * 0.08;
        if (b.t > 5) { this.drop(b); continue; }
      }
      b.m.position.copy(b.p); if (b.m.userData.st) { b.m.userData.st.rotation.y += dt * 2; b.m.userData.st.rotation.x += dt; }
    }
  },
  clear(own) { for (const b of this.L.slice()) if (!own || b.own) this.drop(b); }
};

/* ---- the slick left by Take Friction ---- */
const SWL = {
  L: [], seq: 1,
  mat() { return new THREE.MeshStandardMaterial({ color: '#d8f2ff', transparent: true, opacity: 0.4, roughness: 0.02, metalness: 0.65, emissive: '#9fd8ff', emissiveIntensity: 0.08, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }); },
  add(o) {
    const s = Object.assign({ t: 0, life: 9, r: 3.2, hit: new Map() }, o), g = new THREE.Group(), m = new THREE.Mesh(this._c || (this._c = new THREE.CircleGeometry(1, 30)), this.mat()); m.rotation.x = -Math.PI / 2; m.scale.setScalar(s.r); g.add(m);
    for (let i = 0; i < 7; i++) { const a = i * 2.4, R0 = s.r * (0.25 + (i % 3) * 0.22), b = new THREE.Mesh(SWX._g, SWX.mat(0.32)); b.scale.setScalar(0.05 + (i % 3) * 0.03); b.position.set(Math.cos(a) * R0, 0.06, Math.sin(a) * R0); g.add(b); }
    g.position.copy(s.p); g.position.y += 0.03; g.renderOrder = 3; R.scene.add(g); s.m = g; s.mm = m; this.L.push(s); return s;
  },
  at(p, own) { for (const s of this.L) if ((!own || s.own) && Math.hypot(p.x - s.p.x, p.z - s.p.z) < s.r && Math.abs(p.y - s.p.y) < 1.2) return s; return null; },
  update(dt) {
    for (let i = this.L.length - 1; i >= 0; i--) {
      const s = this.L[i]; s.t += dt; if (s.t > s.life || (!s.own && s.by && !HNet.remotes().has(s.by))) { SWX.free(s.m); this.L.splice(i, 1); continue; }
      s.mm.material.opacity = 0.4 * Math.min(1, (s.life - s.t) / 1.2);
      if (!s.own) continue;
      for (const [k, v] of s.hit) if (v - dt <= 0) s.hit.delete(k); else s.hit.set(k, v - dt);
      for (const x of G3.near(s.p, s.r + 0.5)) { if (s.hit.has(x) || x.dead || Math.hypot(x.pos.x - s.p.x, x.pos.z - s.p.z) > s.r || Math.abs(x.pos.y - s.p.y) > 1) continue; s.hit.set(x, 2.4); SWK.slip(x); }
      if (typeof Traffic !== 'undefined' && Game.mode === OpenWorld) for (const c of Traffic.cars) { if (c.disposed || c.wreck || s.hit.has(c) || Math.hypot(c.pos.x - s.p.x, c.pos.z - s.p.z) > s.r + 1) continue; s.hit.set(c, 1.4); const sp = Math.hypot(c.vel.x, c.vel.z); if (sp < 2) continue; c.vel.add(V3(rand(-1, 1), 0, rand(-1, 1)).normalize().multiplyScalar(Math.min(9, sp * 0.6))); Sfx.noise({ type: 'bandpass', freq: 1200, sweep: 500, q: 1.5, gain: 0.18 * Sfx.distGain(c.pos), dur: 0.5 }); FX.text(V3(c.pos.x, (c.y || 0) + 1.6, c.pos.z), 'SKID', '#9fe6ff', 0.3, 0.7); }
    }
  },
  clear(own) { for (const s of this.L.slice()) if (!own || s.own) { SWX.free(s.m); this.L.splice(this.L.indexOf(s), 1); } }
};

/* ---- Bubble Prison: someone floating in a bubble with their air stolen ---- */
const SWP = {
  L: [],
  add(o) { const q = Object.assign({ t: 0, dur: 3.6 }, o); q.m = SWX.bubble(0.95, false, 0.26); this.L.push(q); return q; },
  where(q) { if (q.me) return Player.pos.clone().add(V3(0, 1.1, 0)); if (q.rp) return q.rp.pos.clone().add(V3(0, 1.1, 0)); if (q.x) return q.x.dead || !q.x.pos ? null : G3.chest(q.x); return q.p; },
  end(q, pop = true) { const i = this.L.indexOf(q); if (i < 0) return; this.L.splice(i, 1); const p = this.where(q) || q.m.position; if (pop) SWX.pop(p, 0.9); SWX.free(q.m); if (q.own && q.x && !q.x.dead) { G3.release(q.x, { stun: 1.4 }); HNet.emit({ k: 'swx', id: q.id, p: HNet.a(p), w: 'prison' }); } if (q.me) SWME.freed(); },
  update(dt) {
    for (let i = this.L.length - 1; i >= 0; i--) {
      const q = this.L[i]; q.t += dt; const p = this.where(q);
      if (!p || q.t > q.dur || (q.rp && !HNet.remotes().has(q.rp.peer)) || (!q.own && q.by && !HNet.remotes().has(q.by))) { this.end(q); continue; }
      q.m.position.copy(p); const k = 1 + 0.04 * Math.sin(q.t * 7); q.m.scale.set(k, 1 / k, k);
      if (q.own && q.x && !q.x.dead) { const up = Math.min(1.6, q.t * 1.3); G3.hold(q.x, q.p0.clone().add(V3(0, up, 0)), q.yaw, 0.5, 'choke'); q.bt = (q.bt || 0) - dt; if (q.bt <= 0) { q.bt = 0.6; FX.particles(p.clone().add(V3(0, 0.3, 0)), 2, FX.geo.spark, FX.mat('#ffffff', true), 0.8, 0.5, -1); } }
    }
  },
  clear(own) { for (const q of this.L.slice()) if (!own || q.own) this.end(q, false); }
};

/* ---- what happens to me ---- */
const SWME = {
  bl: 0, el: null, chip: null, jail: false,
  ui() { if (this.el) return; document.head.append(h('style', {}, `#swBlind{position:fixed;inset:0;pointer-events:none;z-index:9;opacity:0;transition:opacity .5s;background:radial-gradient(ellipse at center,rgba(4,6,10,.9) 0%,rgba(0,0,0,.97) 70%)}#swChip{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:11;pointer-events:none;padding:6px 14px;border-radius:10px;background:rgba(10,16,30,.85);border:1px solid #b8a6ff;color:#eef0ff;font:800 13px/1.2 Arial,sans-serif;display:none}`)); this.el = h('div', { id: 'swBlind' }); this.chip = h('div', { id: 'swChip' }); document.body.append(this.el, this.chip); },
  blind(t, by) { this.ui(); const was = this.bl > 0; this.bl = Math.max(this.bl, clamp(+t || 4, 1, 7)); if (!was) { Sfx.noise({ type: 'highpass', freq: 3000, q: 0.7, gain: 0.12, dur: 0.06 }); const rp = HNet.remotes().get(by); UI.toast(`${(rp && rp.n) || 'Someone'}'s bubble popped on your face and took your sight.`, 'red', 2600); } },
  jailed(by) { this.ui(); this.jail = true; const rp = HNet.remotes().get(by); UI.toast(`You are floating in ${(rp && rp.n) || 'someone'}'s bubble and it is stealing your air.`, 'red', 2600); },
  freed() { this.jail = false; },
  update(dt) {
    if (!this.el) return; this.bl = Math.max(0, this.bl - dt);
    const op = this.bl > 0 ? '0.94' : '0'; if (this.el.style.opacity !== op) this.el.style.opacity = op;
    const s = this.bl > 0 ? `Your sight was taken · ${Math.ceil(this.bl)}s` : this.jail ? 'In a bubble · your air is being stolen' : SWK.ride ? `Bubble ride · Space to rise · ${Math.ceil(SWK.ride.dur - SWK.ride.t)}s` : '';
    if (this.chip.textContent !== s) this.chip.textContent = s; this.chip.style.display = s ? 'block' : 'none';
  },
  clear() { this.bl = 0; this.jail = false; if (this.el) this.el.style.opacity = '0'; if (this.chip) this.chip.style.display = 'none'; }
};

/* ---- bubbles other people ride in ---- */
const SWR = {
  M: new Map(),
  update() {
    const seen = new Set();
    for (const [peer, rp] of HNet.remotes()) { if (!(rp.X && rp.X.swr)) continue; seen.add(peer); let m = this.M.get(peer); if (!m) { m = SWX.bubble(1.05, false, 0.24); this.M.set(peer, m); } m.position.copy(rp.pos).add(V3(0, 0.95, 0)); }
    for (const [peer, m] of this.M) if (!seen.has(peer)) { SWX.pop(m.position, 0.9); SWX.free(m); this.M.delete(peer); }
    const me = SWK.ride; if (me && !this.mine) { this.mine = SWX.bubble(1.05, false, 0.12); this.mine.children[0].material.side = THREE.BackSide; } if (!me && this.mine) { SWX.free(this.mine); this.mine = null; }
    if (this.mine) this.mine.position.copy(Player.pos).add(V3(0, 0.95, 0));
  },
  clear() { for (const m of this.M.values()) SWX.free(m); this.M.clear(); if (this.mine) { SWX.free(this.mine); this.mine = null; } }
};

/* ======================= the kit ======================= */
const SWK = {
  act: 0, actT: 0, side: 1, gbArm: null, ride: null, soft: 0, told: {}, shots: [],
  keys: [['M1', 'ORA'], ['1-4', 'Bubbles'], ['F', 'Bubble ride'], ['R', 'Return']],
  ckeys: [],
  gb() { return StandCtl.id === 'swgb'; },
  on() { const d = StandCtl.def(); return !!(StandCtl.summoned && d && d.feat === 'sw9'); },
  reset() { this.act = 0; this.actT = 0; this.gbArm = null; this.endRide(false); },
  tell(k, s, ms = 3600) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  set(a, t) { this.act = a; this.actT = t; },
  rows(cd, mode) {
    if (mode !== 'battle') return []; const g = this.gb();
    return [['M1', this.gbArm ? 'Punch the bubble' : 'ORA', this.gbArm ? 0 : cd.swm, 0.22], ['1', 'Take Sight', cd.sw1, 9], ['2', 'Take Friction', cd.sw2, 10], ['3', 'Bubble Prison', cd.sw3, 12],
      g ? ['4', this.gbArm ? `Go Beyond ready · ${Math.ceil(12 - this.gbArm.t)}s` : 'Go Beyond', this.gbArm ? 0 : cd.sw4, 7] : ['4', 'Explosive Spin', cd.sw4, 11], ['F', this.ride ? 'Pop your bubble' : 'Bubble ride', this.ride ? 0 : cd.swf, 9]];
  },
  busy() { return false; },
  iframes() { return this.actT > 0 && this.act === 7; },
  onDamage(d) { return d; },
  battle(dt) {
    const cd = StandCtl.cd, P = Input.pressed.bind(Input), pil = typeof Pilot !== 'undefined' && Pilot.on;
    if (Input.mouse.l && this.gbArm && Input.mouse.lDown) this.gbFire();
    else if (Input.mouse.l && (cd.swm || 0) <= 0 && !this.gbArm) this.jab();
    if (P('Ability1')) { if ((cd.sw1 || 0) <= 0) this.sight(); else Sfx.deny(); }
    if (P('Ability2')) { if ((cd.sw2 || 0) <= 0) this.friction(); else Sfx.deny(); }
    if (P('Ability3')) { if ((cd.sw3 || 0) <= 0) this.prison(); else Sfx.deny(); }
    if (P('Ability4')) { if (this.gb()) { if (this.gbArm) { Sfx.deny(); } else if ((cd.sw4 || 0) <= 0) this.gbStart(); else Sfx.deny(); } else if ((cd.sw4 || 0) <= 0) this.swarm(); else Sfx.deny(); }
    if (P('KeyF')) { if (this.ride) this.endRide(true); else if ((cd.swf || 0) <= 0 && !pil) this.startRide(); else Sfx.deny(); }
  },
  casing() { },
  tick(dt) { StandCtl.act = this.actT > 0 ? this.act : this.gbArm ? 6 : 0; },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.soft > 0 && Player.onGround && !this.ride) this.soft -= dt;
    if (this.gbArm) { this.gbArm.t += dt; if (this.gbArm.t > 12 || !this.on() || !this.gb()) { this.gbArm = null; StandCtl.cd.sw4 = Math.max(StandCtl.cd.sw4 || 0, 3); } }
    if (this.ride) { this.ride.t += dt; if (this.ride.t > this.ride.dur) this.endRide(true); }
    for (let i = this.shots.length - 1; i >= 0; i--) { const s = this.shots[i]; s.t -= dt; if (s.t <= 0) { this.shots.splice(i, 1); this.gbHit(s); } }
  },
  preMove() { },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return; const f = S.fwd();
    if (standFrontAct(S.id, S.act)) { const FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p, 1 - Math.exp(-22 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; SWM.pose(m, act, t, dt); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, standFrontAct(S.id, S.act), S.act, S.t); },
  tip() { const m = StandCtl.model; if (m && m.root.visible && m.hum) return m.hum.j.handR.getWorldPosition(V3()); return R.camera.position.clone().addScaledVector(Player.forward(), 0.8); },
  shoot(k, to, x, extra) {
    const a = this.tip(), id = SK.me() + ':s' + (this.seq = (this.seq || 0) + 1), sp = k === 'fric' ? 20 : k === 'prison' ? 17 : 22, L = a.distanceTo(to);
    SWB.add(Object.assign({ k, p: a.clone(), to: to.clone(), x: x || null, sp, own: true, id, r: k === 'prison' ? 0.3 : k === 'fric' ? 0.12 : 0.2, T: L / sp }, extra || {}));
    SWX.blow(a); HNet.emit({ k: 'swf', w: k, id, a: HNet.a(a), b: HNet.a(to) }); return id;
  },

  /* ---- click: ORA ---- */
  jab() {
    const g = this.gb(); StandCtl.cd.swm = 0.22; this.set(1, 0.2); this.side = -this.side; const f = StandCtl.fwd(), xs = G3.cone(3.0, 0.55).slice(0, 2);
    Sfx.noise({ type: 'bandpass', freq: 750, sweep: 300, q: 0.9, gain: 0.2, dur: 0.09 });
    for (const x of xs) { G3.hurt(x, g ? 10 : 8, { stun: 0.25, dir: f.clone(), force: 3 }); Sfx.punch(x.pos); }
    if (xs.length) { Player.kick -= 0.01; if (Math.random() < 0.35) FX.text(G3.chest(xs[0]).add(V3(rand(-0.3, 0.3), 0.5, 0)), 'ORA', '#c9b8ff', 0.32, 0.5); }
    StandCtl.noise();
  },
  /* ---- 1: Take Sight ---- */
  sight() {
    const r = G3.ray(24, 0.8); let x = r.x || null, to = null;
    if (x) to = G3.chest(x); else { const a = ECK.aim(24); if (!a) { UI.toast('Nobody within 24 m to take sight from.', '', 1400); Sfx.deny(); return; } to = a.p; }
    StandCtl.cd.sw1 = 9; this.set(2, 0.45); this.shoot('sight', to, x);
    this.tell('sight', 'Take Sight: when the bubble pops on someone they cannot see for a few seconds. A player\'s screen goes dark.', 3400);
  },
  /* ---- 2: Take Friction ---- */
  friction() {
    const a = ECK.aim(20); if (!a) { UI.toast('Aim at the ground within 20 m.', '', 1400); Sfx.deny(); return; }
    const g = a.p.clone(); if (a.n && a.n.y < 0.6) { g.addScaledVector(a.n, 0.6); g.y = Math.max(ZG.groundAt(g.x, g.y + 0.3, g.z), Phys.base(g.x, g.z)); }
    StandCtl.cd.sw2 = 10; this.set(3, 0.7);
    for (let i = 0; i < 5; i++) { const q = g.clone().add(V3(rand(-0.8, 0.8), 0, rand(-0.8, 0.8))); this.shoot('fric', q, null, { last: i === 4, gp: g }); }
    this.tell('fric', 'Take Friction: anyone who crosses the slick slips and falls, cars skid, and you skate over it fast.', 3400);
  },
  /* ---- 3: Bubble Prison ---- */
  prison() {
    const x = G3.ray(16, 0.8).x || G3.cone(16, 0.85)[0]; if (!x) { UI.toast('Nobody within 16 m to catch.', '', 1400); Sfx.deny(); return; }
    StandCtl.cd.sw3 = 12; this.set(4, 0.7); this.shoot('prison', G3.chest(x), x);
  },
  /* ---- 4: Explosive Spin ---- */
  swarm() {
    StandCtl.cd.sw4 = 11; this.set(5, 0.6); const a = this.tip(), f = Player.forward(); f.y = Math.max(-0.1, f.y); f.normalize(); const id = SK.me() + ':s' + (this.seq = (this.seq || 0) + 1), seed = (Math.random() * 1e6) | 0;
    this.swarmFrom(a, f, id, seed, true); HNet.emit({ k: 'swf', w: 'spin', id, a: HNet.a(a), d: HNet.a(f), s: seed }); StandCtl.noise();
    this.tell('spin', 'Explosive Spin: the bubbles drift after people and burst with Spin.', 3000);
  },
  swarmFrom(a, f, id, seed, own) {
    let s = seed >>> 0; const R0 = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, side = V3(-f.z, 0, f.x).normalize();
    for (let i = 0; i < 7; i++) { const sp = 5 + R0() * 2.5, v = f.clone().multiplyScalar(sp).addScaledVector(side, (R0() - 0.5) * 6).add(V3(0, (R0() - 0.3) * 2, 0)); SWB.add({ k: 'spin', p: a.clone().addScaledVector(side, (i - 3) * 0.12), v, own, id: id + '.' + i, r: 0.13 + R0() * 0.07, life: 3.6 + R0(), ph: R0() * 6 }); }
    SWX.blow(a);
  },
  burst(b) {
    const p = b.p.clone(); SWB.drop(b); SWX.spin(p, 0); HNet.emit({ k: 'swx', id: b.id, p: HNet.a(p), w: 'spin' });
    for (const x of G3.near(p, 2.2)) { if (x.dead) continue; const dir = x.pos.clone().sub(p); dir.y = 0; if (dir.lengthSq() < 0.01) dir.copy(StandCtl.fwd()); dir.normalize(); G3.hurt(x, G3.isP(x) ? 6 : 10, { stun: 0.6, dir, force: 7 }); }
    if (typeof Traffic !== 'undefined' && Game.mode === OpenWorld) for (const c of Traffic.cars) if (!c.disposed && !c.wreck && Math.hypot(c.pos.x - p.x, c.pos.z - p.z) < 2.6) c.hit(22, null, { byPlayer: true });
    if (typeof Heist !== 'undefined' && Heist.active && Game.mode && Game.mode.onNoise) Game.mode.onNoise(p, 'stand');
  },
  /* a bubble reached where it was going */
  arrive(b) {
    SWB.drop(b); const p = b.p;
    if (b.k === 'sight') {
      SWX.pop(p, 0.35); HNet.emit({ k: 'swx', id: b.id, p: HNet.a(p), w: 'sight' }); const x = b.x; if (!x || x.dead) return;
      if (G3.isP(x)) { HNet.emit({ k: 'swb', to: x.peer, t: 5 }); G3.stun(x, 0.5); }
      else { G3.stun(x, 4); x._swBlind = 4; FX.text(G3.head(x).add(V3(0, 0.45, 0)), '?', '#dff4ff', 0.4, 1.4); }
      FX.text(p.clone().add(V3(0, 0.5, 0)), 'SIGHT TAKEN', '#c9b8ff', 0.26, 1.1);
    } else if (b.k === 'fric') {
      SWX.pop(p, 0.3, '#cfeaff'); if (!b.last) return; const id = SK.me() + ':l' + (SWL.seq++); SWL.add({ p: b.gp.clone(), own: true, id }); HNet.emit({ k: 'swl', id, p: HNet.a(b.gp), r: 3.2 }); FX.text(b.gp.clone().add(V3(0, 0.6, 0)), 'FRICTION TAKEN', '#9fe6ff', 0.26, 1.1);
    } else if (b.k === 'prison') {
      const x = b.x; if (!x || x.dead) { SWX.pop(p); return; }
      const q = SWP.add({ x, own: true, id: b.id, p0: x.pos.clone(), yaw: x.yaw || 0 }); G3.drain(x, G3.isP(x) ? 16 : 22, q.dur); G3.stun(x, 0.6);
      const m = { k: 'swp', id: b.id, p: HNet.a(x.pos), d: q.dur }; if (G3.isP(x)) m.h = x.peer; else if (HNet.heist()) m.e = x.id; HNet.emit(m);
      FX.text(p.clone().add(V3(0, 0.9, 0)), 'AIR TAKEN', '#bfe6ff', 0.28, 1.2); Sfx.tone({ freq: 300, to: 180, type: 'sine', gain: 0.08, dur: 0.6 });
    }
  },
  slip(x) {
    const v = x.vel ? V3(x.vel.x, 0, x.vel.z) : V3(); if (v.lengthSq() < 0.5) v.set(rand(-1, 1), 0, rand(-1, 1)); v.normalize();
    G3.hurt(x, 3, { stun: 1.1 }); G3.release(x, { kb: V3(v.x * 3.5, 2.2, v.z * 3.5) }); FX.text(G3.chest(x).add(V3(0, 0.5, 0)), 'SLIP', '#9fe6ff', 0.3, 0.7); Sfx.noise({ type: 'bandpass', freq: 1800, sweep: 900, q: 1.4, gain: 0.12 * Sfx.distGain(x.pos), dur: 0.25 });
  },
  /* ---- F: ride in a bubble ---- */
  startRide() { SWME.ui(); StandCtl.cd.swf = 9; this.ride = { t: 0, dur: 6 }; this.soft = 9; Player.vel.y = Math.max(Player.vel.y, 3.5); Player.onGround = false; SWX.blow(Player.pos); this.tell('ride', 'Bubble ride: Space floats you up, you drift down slowly and land softly. F pops it.', 3200); },
  endRide(fx) { if (!this.ride) return; this.ride = null; if (fx) SWX.pop(Player.pos.clone().add(V3(0, 1, 0)), 0.9); },
  /* ---- Go Beyond ---- */
  gbStart() {
    this.gbArm = { t: 0 }; StandCtl.cd.sw4 = 0.5; this.set(6, 0.5);
    Sfx.tone({ freq: 220, to: 110, type: 'sine', gain: 0.08, dur: 0.8 }); Sfx.noise({ type: 'lowpass', freq: 400, q: 0.6, gain: 0.05, dur: 0.6 });
    this.tell('gb', 'The bubble is out, though nobody can see it. Aim and click to punch it: it goes through anything.', 3400);
  },
  gbFire() {
    if (!this.gbArm) return; this.gbArm = null; StandCtl.cd.sw4 = 7; this.set(7, 0.35);
    const m = StandCtl.model, a = m && m.gbOrb ? m.gbOrb.getWorldPosition(V3()) : R.camera.position.clone().addScaledVector(Player.forward(), 0.8), eye = R.camera.position.clone(), fw = Player.forward(), far = eye.clone().addScaledVector(fw, 120), d = far.clone().sub(a).normalize();
    // it does not exist: walls mean nothing. The first person (or car) near its line is where it goes off
    let best = null, bt = 120;
    for (const x of G3.all()) { if (x.dead || !x.pos) continue; const c = G3.chest(x), t = c.clone().sub(a).dot(d); if (t < 0.3 || t > bt) continue; if (a.clone().addScaledVector(d, t).distanceTo(c) < 0.95) { bt = t; best = { x }; } }
    if (typeof Traffic !== 'undefined' && Game.mode === OpenWorld) for (const c of Traffic.cars) { if (c.disposed || c.wreck) continue; const q = V3(c.pos.x, (c.y || 0) + 0.8, c.pos.z), t = q.clone().sub(a).dot(d); if (t < 0.3 || t > bt) continue; if (a.clone().addScaledVector(d, t).distanceTo(q) < 1.6) { bt = t; best = { car: c }; } }
    const b = a.clone().addScaledVector(d, bt), T = bt / 70;
    SWX.trail(a, b, T); HNet.emit({ k: 'gbf', a: HNet.a(a), b: HNet.a(b) });
    Sfx.tone({ freq: 70, to: 35, type: 'sine', gain: 0.4, dur: 0.5 }); Sfx.noise({ type: 'bandpass', freq: 500, sweep: 2600, q: 1, gain: 0.25, dur: 0.35 }); Player.kick -= 0.03;
    this.shots.push(Object.assign({ t: T, p: b, d }, best || {})); StandCtl.noise();
  },
  /* it does not exist, so nothing it does can be traced back to you: Wonder of U's calamity included */
  quiet(fn, at) { if (typeof OpenWorld === 'undefined' || typeof OpenWorld.pos !== 'function') return fn(); const p0 = OpenWorld.pos; OpenWorld.pos = () => at.clone(); try { return fn(); } finally { OpenWorld.pos = p0; } },
  gbHit(s) {
    const p = s.x && !s.x.dead ? G3.chest(s.x) : s.car ? V3(s.car.pos.x, (s.car.y || 0) + 0.8, s.car.pos.z) : s.p;
    SWX.spin(p, 1); HNet.emit({ k: 'swx', p: HNet.a(p), w: 'gb' });
    if (s.x && !s.x.dead) { const x = s.x, kb = V3(s.d.x * 10, 9, s.d.z * 10), from = p.clone().addScaledVector(s.d, -1.2); this.quiet(() => { G3.hurt(x, G3.isP(x) ? 40 : 65, { stun: 2, dir: s.d.clone(), force: 10 }); G3.release(x, { kb }); }, from); FX.text(p.clone().add(V3(0, 0.8, 0)), 'GO BEYOND', '#e6dcff', 0.4, 1.2); }
    else if (s.car && !s.car.disposed) { s.car.hit(140, null, { byPlayer: true }); s.car.vel.addScaledVector(s.d, 12); s.car.hop = Math.max(s.car.hop || 0, 1.2); }
    if (typeof Heist !== 'undefined' && Heist.active && Game.mode && Game.mode.onNoise) Game.mode.onNoise(p, 'force');
  }
};
KITS.sw = KITS.swgb = SWK;

/* ======================= stealing it, seeing through it ======================= */
if (typeof BORROW !== 'undefined') BORROW.sw = BORROW.swgb = { name: 'Take Sight', start() { const x = G3.ray(16, 0.8).x; if (!x) return null; SWX.pop(G3.chest(x)); if (G3.isP(x)) HNet.emit({ k: 'swb', to: x.peer, t: 3 }); else G3.stun(x, 3); return { t: 0, act: 2 }; }, tick(s, dt) { s.t += dt; return s.t > 0.45; } };
if (typeof PSense !== 'undefined') PSense.sw = PSense.swgb = function (dt) { for (const s of SWL.L) if (s.own) this.mark('ring', s.p, '#9fe6ff', s.r * 0.5, 0.6); for (const q of SWP.L) if (q.own) { const p = SWP.where(q); if (p) this.mark('wave', p, '#bfe6ff', 0.6, 0.8); } let n = 0; for (const B of this.people(dt, 24)) { n++; this.mark('ping', G3.chest(B.x), '#dcf2f1', 0.32, 0.6 * this.fade(B.d, 24)); } return n ? `${n} within 24 m` : ''; };

/* ======================= what others send ======================= */
const swOkId = id => typeof id === 'string' && id.length < 60;
HNet.on.swf = (d, peer) => {
  const a = HNet.v(d.a); if (!a || a.distanceTo(Player.pos) > 140 || !swOkId(d.id) || SWB.byId(d.id)) return;
  if (d.w === 'spin') { const f = HNet.v(d.d); if (!f || f.lengthSq() < 0.5) return; SWK.swarmFrom(a, f.normalize(), d.id, (d.s | 0) >>> 0, false); for (const b of SWB.L) if (b.id.startsWith(d.id + '.')) b.by = peer; return; }
  const b = HNet.v(d.b); if (!b || a.distanceTo(b) > 40 || !['sight', 'fric', 'prison'].includes(d.w)) return;
  SWB.add({ k: d.w, p: a, to: b, sp: d.w === 'fric' ? 20 : d.w === 'prison' ? 17 : 22, own: false, by: peer, id: d.id, r: d.w === 'prison' ? 0.3 : d.w === 'fric' ? 0.12 : 0.2, T: a.distanceTo(b) / 20 }); SWX.blow(a);
};
HNet.on.swx = (d, peer) => {
  const p = HNet.v(d.p); if (!p || p.distanceTo(Player.pos) > 140) return;
  if (swOkId(d.id)) { const b = SWB.byId(d.id); if (b && b.by === peer) SWB.drop(b); const q = SWP.L.find(q => q.id === d.id && q.by === peer); if (q) { SWP.end(q, false); } }
  if (d.w === 'gb') SWX.spin(p, 1); else if (d.w === 'spin') SWX.spin(p, 0); else SWX.pop(p, d.w === 'prison' ? 0.9 : 0.35);
};
HNet.on.swb = (d, peer) => { if (d.to === HNet.me()) SWME.blind(d.t, peer); };
HNet.on.swl = (d, peer) => { const p = HNet.v(d.p); if (!p || !swOkId(d.id) || p.distanceTo(Player.pos) > 140 || SWL.L.some(s => s.id === d.id)) return; SWL.add({ p, r: clamp(+d.r || 3.2, 1, 4), own: false, by: peer, id: d.id }); };
HNet.on.swp = (d, peer) => {
  const p = HNet.v(d.p); if (!p || !swOkId(d.id) || p.distanceTo(Player.pos) > 140 || SWP.L.some(q => q.id === d.id)) return; const o = { id: d.id, own: false, by: peer, dur: clamp(+d.d || 3.6, 1, 5), p: p.clone().add(V3(0, 1.1, 0)) };
  if (d.h != null) { if (d.h === HNet.me()) { o.me = true; SWME.jailed(peer); } else { const v = HNet.remotes().get(d.h); if (v) o.rp = v; } } else if (d.e != null && HNet.heist() && Enemies.byId) { const e = Enemies.byId.get(d.e); if (e) o.x = e; }
  SWP.add(o);
};
HNet.on.gbf = d => { const a = HNet.v(d.a), b = HNet.v(d.b); if (!a || !b || a.distanceTo(Player.pos) > 200 || a.distanceTo(b) > 125) return; SWX.trail(a, b, a.distanceTo(b) / 70); };

/* ======================= wiring ======================= */
{
  const warn = e => { if (!SWK._w || performance.now() - SWK._w > 4000) { SWK._w = performance.now(); console.warn('softwet', e); } };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments), d = Math.min(dt, 0.05); try { SWB.update(d); SWL.update(d); SWP.update(d); SWR.update(); SWME.update(d); } catch (e) { warn(e); } return r; };
  // riding a bubble: slow fall, Space rises; skating on your own slick
  const pu0 = Player.update;
  Player.update = function (dt) {
    const R0 = SWK.ride, sk = !R0 && SWK.on() && this.onGround && SWL.at(this.pos, true); if (!R0 && !sk) return pu0.apply(this, arguments);
    const s0 = this.speedMul, k = R0 ? 1.3 : 1.75; this.speedMul = s0 * k;
    try { return pu0.apply(this, arguments); } finally {
      if (this.speedMul === s0 * k) this.speedMul = s0;
      if (R0) { if (Input.held('Space')) this.vel.y = Math.min(this.vel.y + 18 * dt, 5); else if (!this.onGround) this.vel.y = Math.max(this.vel.y, -1.3); }
    }
  };
  if (typeof Realism !== 'undefined' && Realism.landed) { const ld0 = Realism.landed; Realism.landed = function (v) { if (SWK.soft > 0) { SWK.soft = 0; v = Math.max(v, -10); } return ld0.call(this, v); }; }
  const su0 = StandCtl.desummon; StandCtl.desummon = function () { const was = this.summoned && SWK.on(); if (was) { SWK.reset(); SWB.clear(true); SWP.clear(true); } return su0.apply(this, arguments); };
  const wipe = () => { try { SWK.reset(); SWK.shots = []; SWB.clear(); SWL.clear(); SWP.clear(); SWR.clear(); SWME.clear(); } catch (e) { warn(e); } };
  const sw0 = Game.setWorld; Game.setWorld = function () { wipe(); return sw0.apply(this, arguments); };
  const ox0 = OpenWorld.exit; OpenWorld.exit = function () { wipe(); return ox0.apply(this, arguments); };
  if (typeof Heist !== 'undefined') { const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) wipe(); return r; }; }
  if (typeof StandPvp !== 'undefined') { const up0 = StandPvp.update; StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.feat === 'sw9') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); }; }
  const pr0 = SK.presence; SK.presence = function () { const X = pr0.apply(this, arguments); if (SWK.ride) X.swr = 1; return X; };
  const tg0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (SWK.on()) s = SWK.ride ? 'BUBBLE RIDE' : SWK.gbArm ? 'GO BEYOND · click to punch it' : SWL.L.some(q => q.own) ? 'FRICTION TAKEN' : SWP.L.some(q => q.own) ? 'AIR TAKEN' : '';
    if (!s) return tg0.apply(this, arguments);
    const el = this.ui().tag; if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  const rd0 = RemotePlayer.prototype.dispose; RemotePlayer.prototype.dispose = function () { for (const q of SWP.L.slice()) if (q.rp === this || q.by === this.peer) SWP.end(q, false); return rd0.apply(this, arguments); };
  if (typeof STAND_CALLS !== 'undefined') { STAND_CALLS.sw = ['soft and wet', 'soft & wet', 'soft n wet', 'softo ando wetto', 'ソフト&ウェット']; STAND_CALLS.swgb = ['go beyond', 'soft and wet go beyond', 'soft & wet', 'soft and wet', 'ゴー・ビヨンド']; }
}
