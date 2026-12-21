'use strict';
/* =====================================================================
   cream.js: CREAM (Mythical).
   A very tall, bone-white, heavily muscled Stand with a skull for a face:
   round gold eyes in dark sockets and a wide grin of teeth, under a dark
   executioner's cowl crowned with spikes, a heart gem on the brow and long
   dark hair falling down its back. Huge round dark pauldrons carry a heart
   and a white curl each; hearts on its knees and the backs of its hands,
   gold rings on its fingers, dark claws.
   Its mouth opens on a dimension of nothing. It swallows itself and you and
   becomes a sphere of emptiness that moves through anything, erasing what
   it touches, invisible, untouchable and blind: you have to peek out to
   see where you are. All of it is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.cream = {
  name: 'Cream', rarity: 'mythical', pal: ['#ebe7ef', '#191421', '#9466d6'], feat: 'cr9', kit: 'cream', cry: 'CREAM!', ability: 'The Void',
  front: [1, 2, 3, 4, 5, 7], lift: 0, stealthOk: true,
  desc: 'A skull-faced giant whose mouth opens on a dimension of nothing. Click: chops. 1 Void Mode: Cream swallows itself and you, and you become a sphere of emptiness for up to 10 s. Anything you touch is erased and nothing can hurt you, you go straight through walls and leave a trail of bites in the ground, but you are blind: hold F to peek out (then you can be seen and hit). 2 Devour: it lunges with its jaws open and bites out a piece. 3 Executioner: one huge chop. 4 Rampage: the sphere tears back and forth around you, erasing everything. F: its mouth opens in front of you and swallows whatever is coming.'
};
if (!ARROW_POOL.includes('cream')) ARROW_POOL.push('cream');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.cream = '#b79ae6';
if (typeof PILOT !== 'undefined') PILOT.cream = { r: 5, eye: 2.0, H: 2.2, back: 0.5, need: { Ability1: 'Cream swallows you too. Go back to your body first.', Ability4: 'The sphere carries you inside it. Go back to your body first.' }, hello: 'Cream does not go far from you: about five metres.' };
if (typeof PFP !== 'undefined') PFP.cream = { hold: 'fists' };

/* ======================= the body ======================= */
const CRM = {
  mats(id, skin) {
    const M = standMats(id, skin), pal = M.pal, std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.08 }, o || {}));
    return {
      pal, std,
      wh: SBody.mat(pal[0], { roughness: 0.42, metalness: 0.05, emissive: pal[0], emissiveIntensity: 0.04 }),
      bone: std(SF.mix(pal[0], '#d9cfc2', 0.45), { roughness: 0.5 }),
      dk: std(pal[1], { roughness: 0.32, metalness: 0.25, emissive: SF.mix(pal[1], pal[2], 0.3), emissiveIntensity: 0.06 }),
      dkM: std(pal[1], { roughness: 0.7, side: THREE.DoubleSide }),
      ink: std('#07050b', { roughness: 0.6 }),
      pur: std(pal[2], { emissive: pal[2], emissiveIntensity: 0.3, roughness: 0.3, metalness: 0.15 }),
      gold: std('#e5bd47', { metalness: 0.75, roughness: 0.25, emissive: '#e5a93a', emissiveIntensity: 0.18 }),
      eye: std('#f2c443', { emissive: '#f0a92a', emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.3 }),
      horn: std(SF.mix(pal[0], '#9c8f99', 0.45), { roughness: 0.35, metalness: 0.2 })
    };
  },
  model(id, skin) {
    const X = this.mats(id, skin), B = SBody, E = B.E, C = B.rig({ height: 1.12, bulk: 1.14, chestW: 1.14, arm: 1.2, leg: 1.06 }), J = C.J, d = C.d, r = C.r, hp = J.hips; C.mus = 0.78;
    const grey = new THREE.Color(SF.mix(X.pal[0], '#6f6880', 0.62)), sh = (a, v) => [grey, 0.55 * Math.max(0, -Math.cos(a)) + 0.18 * Math.abs(Math.sin(a))];
    const T = B.torso(C, X.wh, { ink: 1.45, waist: 0.6, chest: 1.08, lat: 0.08, abs: 1.0, pecs: 0.95, tint: sh }); B.neck(C, X.wh, { k: 1.18 }); B.pelvis(C, X.wh, { tint: sh });
    // the dark lines that carve its muscles
    for (const s of [1, -1]) { T.L(X.ink, [[s * 0.05, 0.86], [s * 0.42, 0.78], [s * 0.72, 0.84]], 0.004, { off: 0.003 }); T.L(X.ink, [[s * 0.75, 0.66], [s * 0.82, 0.4], [s * 0.7, 0.18]], 0.0035, { off: 0.003 }); }
    T.L(X.ink, [[0, 0.74], [0, 0.18]], 0.003, { off: 0.003 });
    // the head: a skull with deep sockets and gold eyes, a grin of teeth, under a dark spiked cowl
    const F = B.head(C, X.bone, { k: 1.12, w: 0.9, top: 1.18, jaw: 1.04, chin: 0.6, nose: 0, lips: 0, brow: 0.9, socket: 1.6, cheek: 1.4, ears: false, hollow: 1.6, ex: 0.36, ey: 0.1, tint: (a, v, x, y, z) => [grey, 0.45 * Math.max(0, -y / 1.1) + 0.2 * Math.max(0, -z / r)] }), H = C.H;
    for (const s of [1, -1]) { const g = F.at(s * 0.36, 0.1, -0.06); E(g, X.ink, 0, 0, 0, 0.27 * r, 0.24 * r, 0.06 * r); E(g, X.eye, 0, 0, 0.03 * r, 0.2 * r, 0.2 * r, 0.1 * r); mesh(new THREE.TorusGeometry(0.2 * r, 0.025 * r, 8, 24), X.ink, g, 0, 0, 0.05 * r); E(g, X.ink, 0, 0, 0.1 * r, 0.06 * r, 0.06 * r, 0.02 * r); }
    { const g = F.at(0, -0.2, -0.02); const c = mesh(new THREE.ConeGeometry(0.075 * r, 0.16 * r, 3), X.ink, g); c.rotation.z = Math.PI; c.scale.z = 0.3; }
    { const g = F.at(0, -0.55, -0.01); E(g, X.ink, 0, 0, 0, 0.5 * r, 0.2 * r, 0.05 * r);
      for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.105, q = F.at(x, -0.48, 0.0), cv = 1 - Math.abs(x) * 0.5; mesh(roundedBox(0.085 * r, 0.13 * r * cv, 0.05 * r, 0.02 * r), X.bone, q, 0, 0, 0.02 * r); const q2 = F.at(x * 0.95, -0.64, 0.0); mesh(roundedBox(0.08 * r, 0.12 * r * cv, 0.05 * r, 0.02 * r), X.bone, q2, 0, 0, 0.02 * r); } }
    // the cowl: covers the crown and the sides, opens round the face, hangs low at the back
    const vf = y => F.vh(y), cowl0 = a => { const u = B.ss(0.35, 1.7, Math.abs(a)); return lerp(vf(0.42), vf(-1.05), u); };
    F.shell(X.dk, cowl0, 1, { a0: -Math.PI, a1: Math.PI, off: 0.012 * r / 0.1, nu: 64, nv: 22, e: 0.04 });
    { const P = []; for (let i = 0; i <= 30; i++) { const a = -1.75 + i / 30 * 3.5; P.push([a, cowl0(a)]); } F.line(X.dk, P, 0.006, { off: 0.014 * r / 0.1 }); }
    // a crown of spikes round the top
    for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) / 9 * TAU, front = Math.cos(a), g = F.on(a, vf(0.98 - 0.1 * Math.max(0, -front)), 0.012); const c = mesh(new THREE.ConeGeometry(0.035, 0.12 + 0.04 * Math.max(0, front), 6), X.horn, g, 0, 0, 0.055); c.rotation.x = Math.PI / 2; }
    { const g = F.on(0, vf(1.12), 0.01); const c = mesh(new THREE.ConeGeometry(0.03, 0.1, 6), X.horn, g, 0, 0, 0.045); c.rotation.x = Math.PI / 2; }
    { const g = F.at(0, 0.66, 0.16); const hm = mesh(SWM.geo('crH', () => SWM.ext(SWM.heart(0.05, 0.075), 0.016, 0.006)), X.pur, g); }
    // long dark hair down the back
    B.skirt(H, X.dkM, { top: [0.95 * r, 0.95 * r], bot: [1.75 * r, 2.25 * r], y0: 0.2 * r, y1: -3.3 * r, a0: Math.PI - 1.55, a1: Math.PI + 1.55, n: 7, fold: 0.016, nu: 36, nv: 10, puff: (a, t) => 0.03 * t * t });
    // the jaws that open on the void (hidden until it opens its mouth)
    const maw = grp(H, 0, -0.5 * r, 0.95 * r); { const k = r * 0.62, vm = new THREE.MeshBasicMaterial({ color: '#030106' }); mesh(new THREE.CircleGeometry(k, 30), vm, maw, 0, 0, 0.002); mesh(new THREE.TorusGeometry(k, 0.03 * r, 8, 30), X.pur, maw); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, t = mesh(new THREE.ConeGeometry(0.045 * r, 0.2 * r, 5), X.bone, maw, Math.sin(a) * k * 0.97, Math.cos(a) * k * 0.97, 0.01); t.rotation.z = Math.PI - a; } }
    maw.scale.setScalar(0.01); maw.visible = false;
    // arms: huge round dark pauldrons with a heart and a white curl, dark cuffs, hearts on the hands, gold rings, claws
    for (const K of ['L', 'R']) {
      const s = K === 'L' ? 1 : -1, { U, F: Fa } = B.arm(C, K, X.wh, { hk: 1.25, ink: 1.4, tint: sh });
      { const g = grp(J['sh' + K], s * 0.03, 0.035, 0); g.rotation.z = -s * 0.15; const D = B.dome(g, 0.15, 0.13, 0.14, { to: 2.05, nu: 44, nv: 20 }); D.skin(X.dk, { ink: 0.6 });
        const q = grp(g, s * 0.115, 0.04, 0); q.rotation.y = s * Math.PI / 2; q.rotation.x = -0.25; const hm = mesh(SWM.geo('crH2', () => SWM.ext(SWM.heart(0.055, 0.085), 0.014, 0.006)), X.pur, q, 0, -0.01, 0.0);
        const cu = mesh(new THREE.TorusGeometry(0.03, 0.007, 6, 20, Math.PI * 1.5), X.wh, q, 0, 0.07, 0.004); cu.rotation.z = 0.6; E(q, X.wh, 0.02, 0.05, 0.006, 0.01, 0.01, 0.006); }
      U.band(X.ink, U.y(0.5), 0.003, { off: 0.003 });
      Fa.band(X.dk, Fa.y(0.93), 0.012, { off: 0.008 }); Fa.band(X.dk, Fa.y(0.84), 0.01, { off: 0.006 });
      B.hand(C, K, X.wh, { k: 1.22, kind: 'claw', dress: (g, kind, q, k) => {
        for (let i = 0; i < 4; i++) { const n = B.knuckle(k, q, kind, i, 3), c = mesh(SWM.geo('crC', () => new THREE.ConeGeometry(0.0085, 0.034, 6)), X.ink, g, n.p.x, n.p.y, n.p.z); c.quaternion.setFromUnitVectors(V3(0, 1, 0), n.v.clone().normalize()); c.position.addScaledVector(n.v.clone().normalize(), 0.012 * k); if (i < 3) { const m = B.knuckle(k, q, kind, i, 1); const rg = mesh(SWM.geo('crR', () => new THREE.TorusGeometry(0.0115, 0.0035, 6, 16)), X.gold, g, m.p.x, m.p.y, m.p.z); rg.quaternion.setFromUnitVectors(V3(0, 0, 1), m.v.clone().normalize()); } }
      } });
      { const g = Fa.on(s * 1.45, Fa.y(0.885), 0.02); const hm = mesh(SWM.geo('crH3', () => SWM.ext(SWM.heart(0.022, 0.034), 0.006, 0.003)), X.pur, g, 0, 0, 0.004); }
      const { T: Th, S: Sh } = B.leg(C, K, X.wh, { ink: 1.4, tint: sh });
      { const g = grp(J['knee' + K], 0, 0.005, 0.045); const D = B.dome(g, 0.07, 0.075, 0.045, { to: 1.7, nu: 30, nv: 12 }); D.skin(X.dk, { ink: 0.5 }); g.rotation.x = Math.PI / 2; const hm = mesh(SWM.geo('crH4', () => SWM.ext(SWM.heart(0.032, 0.05), 0.01, 0.004)), X.pur, g, 0, 0.046, 0); hm.rotation.set(-Math.PI / 2, 0, 0); }
      for (const [a, v, kx, ky] of [[s * 0.9, 0.7, 0.045, 0.06], [s * 2.2, 0.45, 0.03, 0.05], [s * 0.3, 0.3, 0.028, 0.04]]) { const g = Th.on(a, v, 0.002); E(g, X.dk, 0, 0, 0, kx, ky, 0.01); }
      Sh.L ? Sh.L(X.ink, [[s * 0.6, 0.15], [s * 0.4, 0.8]], 0.003, { off: 0.003 }) : Sh.band(X.ink, Sh.y(0.5), 0.003, { off: 0.003 });
      B.foot(C, K, X.wh, { sole: X.dk, w: 1.1, len: 1.12, h: 1.1, point: 0.5 });
    }
    C.hum.root.scale.setScalar(1.06);
    return B.done(C, { wrap: true, fields: { X, kit: 'cream', kind: 'cr', maw, preview: { s: 0.86, y: 0.04 }, idle(t, dt) { CRM.pose(this, 0, t, dt || 1 / 60); } } });
  },
  pose(m, act, t, dt) {
    if (!m.hum) return; const s = m.side || 1, mir = P => Pose3.mir(P, s); let P, rate = 16, open = 0;
    const legs = { hipL: [-0.35, 0, 0.12], kneeL: [0.5], hipR: [0.2, 0, -0.12], kneeR: [0.3] };
    switch (act) {
      case 1: P = mir({ spine: [0.15, -0.5, 0], head: [-0.05, 0.4, 0], shR: [-1.75, 0, 0.35], elR: [-0.1], handR: [0, 0, -0.4], shL: [-0.5, 0, -0.3], elL: [-1.4], ...legs }); rate = 30; break;
      case 2: P = { spine: [0.5], neck: [-0.2], head: [-0.35], shR: [-1.3, 0, 0.7], elR: [-0.4], shL: [-1.3, 0, -0.7], elL: [-0.4], hipL: [-0.8, 0, 0.12], kneeL: [0.7], hipR: [0.45, 0, -0.12], kneeR: [0.2] }; rate = 24; open = 1; break;
      case 3: P = { spine: [-0.25, 0.3, 0], head: [0.1, -0.2, 0], shR: [-3.0, 0, 0.3], elR: [-0.5], shL: [-1.0, 0, -0.4], elL: [-0.9], ...legs }; rate = 14; break;
      case 7: P = { spine: [0.45, -0.3, 0], head: [-0.15, 0.2, 0], shR: [-0.9, 0, 0.15], elR: [0], handR: [0, 0, -0.5], shL: [-0.3, 0, -0.5], elL: [-1.2], hipL: [-0.7, 0, 0.12], kneeL: [0.8], hipR: [0.35, 0, -0.12], kneeR: [0.25] }; rate = 40; break;
      case 4: { const w = Math.sin(t * 11); P = { spine: [0.35, w * 0.4, 0], head: [-0.2, -w * 0.3, 0], shR: [-1.5 + w * 0.6, 0, 0.9], elR: [-0.6], shL: [-1.5 - w * 0.6, 0, -0.9], elL: [-0.6], ...legs }; rate = 20; open = 0.7; break; }
      case 5: P = { spine: [0.05], neck: [0.1], head: [0.25], shR: [-1.2, 0, 1.25], elR: [-0.3], shL: [-1.2, 0, -1.25], elL: [-0.3], hipL: [-0.2, 0, 0.12], kneeL: [0.25], hipR: [0.1, 0, -0.12], kneeR: [0.15] }; rate = 18; open = 1; break;
      case 6: P = { spine: [0.6], neck: [0.3], head: [0.6], shR: [-2.2, 0, 0.6], elR: [-1.4], shL: [-2.2, 0, -0.6], elL: [-1.4], hipL: [-1.2, 0, 0.2], kneeL: [1.6], hipR: [-1.2, 0, -0.2], kneeR: [1.6] }; rate = 12; open = 1.6; break;
      default: P = SBody.stance('cr', t);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
    if (m.maw) { const k = m.mawK = damp(m.mawK || 0, open, 10, dt); m.maw.visible = k > 0.03; m.maw.scale.setScalar(Math.max(0.01, k)); }
  }
};
SBody.stands({ cr: { L: [0.3, -0.55, 0.35, 0.8, -0.3, -0.2], R: [0.3, -0.55, 0.35, 0.8, -0.3, -0.2], hl: 'claw', hr: 'claw', j: { spine: [0.16], neck: [-0.05], head: [-0.12, 0, 0], hipL: [-0.12, 0, 0.1], kneeL: [0.2], hipR: [0.06, 0, -0.1], kneeR: [0.12] } } });
{ const p0 = CRM.pose; CRM.pose = function (m, act) { const r = p0.apply(this, arguments); if (m && m.hands) SBody.acts(m, act, 'cr', { 1: ['claw', 'open'], 2: ['splay', 'splay'], 3: ['claw', 'open'], 4: ['splay', 'splay'], 5: ['splay', 'splay'], 6: ['claw', 'claw'], 7: ['claw', 'open'] }); return r; }; }
{ const mk0 = makeStand; makeStand = function (id, skin) { const d = STANDS[id]; if (d && d.feat === 'cr9') return CRM.model(id, skin); return mk0.apply(this, arguments); }; }
if (typeof JPB !== 'undefined') {
  const HIP = [0.1, -0.72, -0.06, 1, 0, -0.7];
  JPB.SIG.cr = [
    // the looming claw reach from the art
    { n: 'reach', L: [0.45, 0.2, 0.75, 0.5, -0.6, 0], R: [0.45, 0.2, 0.75, 0.5, -0.6, 0], hd: ['splay', 'splay'], j: { spine: [0.3], neck: [-0.1], head: [-0.2], hipL: [-0.3, 0, 0.12], kneeL: [0.45], hipR: [0.15, 0, -0.12], kneeR: [0.2] }, fl: { x: 0.8, f: 0, gnd: 1 } },
    { n: 'loom', L: [0.3, -0.5, 0.4, 0.8, -0.3, -0.2], R: [0.3, -0.5, 0.4, 0.8, -0.3, -0.2], hd: ['claw', 'claw'], j: { spine: [0.2], neck: [-0.1], head: [-0.15, 0.2, 0], hipL: [-0.1], kneeL: [0.15] }, fl: { x: 0.8, f: -0.1, gnd: 1 } },
    { n: 'chop', R: [0.2, 0.95, 0.2, 0.4, 0, 0], L: HIP, hd: ['claw', 'open'], j: { spine: [-0.15, 0.3, 0], head: [0.05, -0.25, 0] }, fl: { x: 0.85, f: -0.1, gnd: 1 } }
  ].map(d => JPIK.build(d));
}

/* ======================= the void ======================= */
const CRX = {
  sphere(r = 1.05, op = 1) {
    const g = new THREE.Group(), core = new THREE.Mesh(SWX._g, new THREE.MeshBasicMaterial({ color: '#020004', transparent: op < 1, opacity: op }));
    core.scale.setScalar(r); g.add(core);
    const rim = new THREE.Mesh(SWX._g, new THREE.MeshBasicMaterial({ color: '#7b4fd0', transparent: true, opacity: 0.32 * op, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); rim.scale.setScalar(r * 1.1); g.add(rim);
    for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, 0.012, 6, 40), new THREE.MeshBasicMaterial({ color: i ? '#3d2670' : '#9a72e8', transparent: true, opacity: 0.55 * op, blending: THREE.AdditiveBlending, depthWrite: false })); t.rotation.set(i * 1.2, i * 0.7, 0); g.add(t); }
    g.userData.spin = 1; R.scene.add(g); return g;
  },
  spin(g, dt) { if (!g) return; for (let i = 2; i < g.children.length; i++) { const t = g.children[i]; t.rotation.x += dt * (0.7 + i * 0.3); t.rotation.y += dt * 0.5; } },
  free(g) { if (!g) return; if (g.parent) g.parent.remove(g); g.traverse(o => { if (o.isMesh) { o.material.dispose(); if (o.geometry !== SWX._g) o.geometry.dispose(); } }); },
  /* something erased: a dark implosion and pieces falling into nothing */
  gone(p, big = 0) {
    const k = Sfx.distGain(p); if (k > 0.02) { Sfx.noise({ type: 'bandpass', freq: 900, sweep: 120, q: 0.8, gain: 0.22 * k, dur: 0.3 }); Sfx.tone({ freq: 140, to: 35, type: 'sine', gain: 0.22 * k, dur: 0.35 }); }
    const m = new THREE.Mesh(SWX._g, new THREE.MeshBasicMaterial({ color: '#05020a', transparent: true, opacity: 0.95 })); m.position.copy(p);
    FX.add(m, 0.4, e => { const u = e.t / e.life; e.obj.scale.setScalar((0.5 + big * 0.4) * (1 - u * u)); e.obj.material.opacity = 0.95 * (1 - u); if (e.t >= e.life - 0.02) e.obj.material.dispose(); });
    FX.particles(p, 10 + big * 8, FX.geo.chunk, FX.mat('#2a1a44'), 2.2, 0.45, 0); FX.particles(p, 6, FX.geo.spark, FX.mat('#9a72e8', true), 1.6, 0.35, -1);
  },
  slash(p, d) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.025, 6, 30, 2.3), new THREE.MeshBasicMaterial({ color: '#f1ecff', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.copy(p); m.rotation.set(0, Math.atan2(d.x, d.z) + Math.PI / 2, 0.4); m.rotateZ(-1.15);
    FX.add(m, 0.32, e => { const u = e.t / e.life; e.obj.material.opacity = 0.9 * (1 - u); e.obj.rotateZ(0.09); if (e.t >= e.life - 0.02) { e.obj.geometry.dispose(); e.obj.material.dispose(); } });
    const k = Sfx.distGain(p); if (k > 0.02) Sfx.noise({ type: 'highpass', freq: 1500, sweep: 400, q: 0.7, gain: 0.2 * k, dur: 0.18 });
  },
  hum(p) { const k = Sfx.distGain(p); if (k > 0.02) Sfx.tone({ freq: 52, to: 47, type: 'sine', gain: 0.07 * k, dur: 1.0 }); }
};

/* ---- the trail of bites it leaves in the ground: the only sign of it ---- */
const CRT = {
  L: [], MAX: 140,
  // one flat bite: dark hollow with a faint purple lip, drawn once into a texture
  tex() { return this._t || (this._t = Tex.make(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const c = w / 2, gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, 'rgba(3,1,7,0.95)'); gr.addColorStop(0.8, 'rgba(6,3,12,0.92)'); gr.addColorStop(0.88, 'rgba(110,72,184,0.75)'); gr.addColorStop(0.95, 'rgba(60,36,110,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c, c, c, 0, TAU); g.fill(); }, { repeat: false })); },
  add(p) {
    if (this.L.length >= this.MAX) this.drop(this.L[0]);
    const m = new THREE.Mesh(this._g || (this._g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: this.tex(), transparent: true, opacity: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    m.position.set(p.x, p.y + 0.025, p.z); m.scale.setScalar(rand(0.72, 0.86)); m.rotation.y = rand(0, TAU); m.renderOrder = 3; R.scene.add(m);
    const t = { g: m, t: 0, life: 18 }; this.L.push(t); return t;
  },
  drop(t) { const i = this.L.indexOf(t); if (i >= 0) this.L.splice(i, 1); R.scene.remove(t.g); t.g.material.dispose(); },
  update(dt) { for (let i = this.L.length - 1; i >= 0; i--) { const t = this.L[i]; t.t += dt; if (t.t > t.life) { this.drop(t); continue; } t.g.material.opacity = Math.min(1, (t.life - t.t) / 3); } },
  clear() { for (const t of this.L.slice()) this.drop(t); }
};

/* ---- what I see from inside ---- */
const CRME = {
  el: null, chip: null,
  ui() { if (this.el) return; document.head.append(h('style', {}, `#crVoid{position:fixed;inset:0;pointer-events:none;z-index:9;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at center,rgba(3,1,7,.93) 0%,rgba(2,0,5,.96) 55%,rgba(40,18,80,.97) 100%)}#crChip{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:11;pointer-events:none;padding:6px 14px;border-radius:10px;background:rgba(12,6,24,.88);border:1px solid #9466d6;color:#efe8ff;font:800 13px/1.2 Arial,sans-serif;display:none}`)); this.el = h('div', { id: 'crVoid' }); this.chip = h('div', { id: 'crChip' }); document.body.append(this.el, this.chip); },
  update() {
    if (!this.el) return; const v = CRK.void, peek = v && CRK.peek;
    const op = v && !peek ? '1' : '0'; if (this.el.style.opacity !== op) this.el.style.opacity = op;
    const s = !v ? '' : CRK.ramp ? 'RAMPAGE' : peek ? `Peeking out · you can be seen and hit · ${Math.ceil(v.dur - v.t)}s` : `In the void · blind · hold F to peek · 1 to come out · ${Math.ceil(v.dur - v.t)}s`;
    if (this.chip.textContent !== s) this.chip.textContent = s; this.chip.style.display = s ? 'block' : 'none';
  },
  clear() { if (this.el) this.el.style.opacity = '0'; if (this.chip) this.chip.style.display = 'none'; }
};

/* ---- other people's void ---- */
const CRV = {
  M: new Map(),
  update(dt) {
    const seen = new Set();
    for (const [peer, rp] of HNet.remotes()) {
      const v = rp.X && rp.X.crv | 0; if (!v) continue; seen.add(peer);
      let m = this.M.get(peer); if (!m) { m = CRX.sphere(1.05); this.M.set(peer, m); }
      m.visible = v === 2; m.position.copy(rp.pos).add(V3(0, 0.95, 0)); CRX.spin(m, dt);
      rp._crH = (rp._crH || 0) - dt; if (rp._crH <= 0 && v) { rp._crH = 1; CRX.hum(m.position); }
    }
    for (const [peer, m] of this.M) if (!seen.has(peer)) { CRX.free(m); this.M.delete(peer); }
  },
  clear() { for (const m of this.M.values()) CRX.free(m); this.M.clear(); }
};

/* ======================= the kit ======================= */
const CRK = {
  act: 0, actT: 0, side: 1, void: null, peek: false, ramp: null, enter: null, guard: 0, chop: null, lunge: null, told: {}, hitT: new Map(), sphere: null, tq: [],
  keys: [['M1', 'Chop'], ['1-4', 'The void'], ['F', 'Swallow / peek'], ['R', 'Return']],
  ckeys: [],
  on() { const d = StandCtl.def(); return !!(StandCtl.summoned && d && d.feat === 'cr9'); },
  tell(k, s, ms = 3600) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  set(a, t) { this.act = a; this.actT = t; },
  reset() { if (this.void) this.leave(false); this.act = 0; this.actT = 0; this.enter = null; this.guard = 0; this.chop = null; this.lunge = null; this.ramp = null; },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    if (this.void) return [['1', 'Come out', 0, 18], ['F', this.peek ? 'Peeking' : 'Hold to peek', 0, 1], ['4', this.ramp ? 'Rampage' : 'Rampage', cd.cr4, 22]];
    return [['M1', 'Chop', cd.crm, 0.3], ['1', 'Void Mode', cd.cr1, 18], ['2', 'Devour', cd.cr2, 8], ['3', 'Executioner', cd.cr3, 10], ['4', 'Rampage', cd.cr4, 22], ['F', this.guard > 0 ? 'Swallowing' : 'Swallow', this.guard > 0 ? 0 : cd.crf, 9]];
  },
  busy() { return !!(this.enter || this.ramp || this.chop || this.lunge); },
  iframes() { return !!(this.enter || this.ramp || this.lunge || (this.void && !this.peek)); },
  onDamage(d, from) {
    if (!this.on() && !this.void) return d;
    if (this.iframes()) return 0;
    if (this.guard > 0 && from) { const f = StandCtl.fwd(), to = from.clone().sub(Player.pos); to.y = 0; if (to.lengthSq() > 0.01 && to.normalize().dot(f) > 0.3) { this.swallowed(from); return 0; } }
    return d;
  },
  swallowed(from) { const m = StandCtl.model, p = m && m.maw ? m.maw.getWorldPosition(V3()) : Player.pos.clone().add(V3(0, 1.4, 0)).addScaledVector(StandCtl.fwd(), 0.9); CRX.gone(p, 0); },
  battle(dt) {
    const cd = StandCtl.cd, P = Input.pressed.bind(Input), pil = typeof Pilot !== 'undefined' && Pilot.on;
    if (this.void) {
      if (P('Ability1') && !this.ramp) this.leave(true);
      if (P('Ability4')) { if ((cd.cr4 || 0) <= 0 && !this.ramp) this.rampage(); else Sfx.deny(); }
      return;
    }
    if (this.busy()) return;
    if (Input.mouse.l && (cd.crm || 0) <= 0) this.hit();
    if (P('Ability1')) { if ((cd.cr1 || 0) <= 0 && !pil) this.swallowSelf(false); else Sfx.deny(); }
    if (P('Ability2')) { if ((cd.cr2 || 0) <= 0) this.devour(); else Sfx.deny(); }
    if (P('Ability3')) { if ((cd.cr3 || 0) <= 0) this.execute(); else Sfx.deny(); }
    if (P('Ability4')) { if ((cd.cr4 || 0) <= 0 && !pil) this.swallowSelf(true); else Sfx.deny(); }
    if (P('KeyF')) { if ((cd.crf || 0) <= 0) this.swallowGuard(); else Sfx.deny(); }
  },
  casing() { },
  tick(dt) { StandCtl.act = this.actT > 0 ? this.act : 0; },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.guard > 0) { this.guard -= dt; if (this.guard <= 0) this.act = 0; }
    if (this.chop) { this.chop.t += dt; if (!this.chop.hit && this.chop.t >= 0.38) this.chopHit(); if (this.chop.t > 0.75) this.chop = null; }
    if (this.lunge) { this.lunge.t += dt; if (!this.lunge.hit && this.lunge.t >= 0.28) this.bite(); if (this.lunge.t > 0.55) this.lunge = null; }
    if (this.enter) { this.enter.t += dt; if (this.enter.t >= 0.6) { const rp = this.enter.ramp; this.enter = null; this.start(rp); if (rp) this.rampage(true); } }
    for (const [k, v] of this.hitT) if (v - dt <= 0) this.hitT.delete(k); else this.hitT.set(k, v - dt);
    if (this.void) this.voidTick(dt);
  },
  preMove() { },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return; const f = S.fwd();
    m.root.visible = !this.void;
    if (this.enter) { const u = Math.min(1, this.enter.t / 0.6), FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p, 1 - Math.exp(-20 * dt)); m.root.rotation.y = FS.yaw + Math.PI; m.root.scale.setScalar(Math.max(0.01, 1 - u * u)); return; }
    if (this.lunge) { const u = Math.sin(Math.PI * Math.min(1, this.lunge.t / 0.55)), FS = standFrontSpot(Player.pos, f); m.root.position.copy(FS.p).addScaledVector(f, u * 2.4); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(1); return; }
    if (standFrontAct(S.id, S.act) || this.guard > 0) { const FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p, 1 - Math.exp(-22 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; CRM.pose(m, act, t, dt); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, standFrontAct(S.id, S.act), S.act, S.t); if (S.vm && S.vm.root) S.vm.root.visible = !this.void; },

  /* ---- click: chops ---- */
  hit() {
    StandCtl.cd.crm = 0.3; this.set(1, 0.24); this.side = -this.side; const f = StandCtl.fwd(), xs = G3.cone(3.1, 0.55).slice(0, 2);
    Sfx.noise({ type: 'bandpass', freq: 520, sweep: 220, q: 0.9, gain: 0.22, dur: 0.1 });
    for (const x of xs) { G3.hurt(x, 9, { stun: 0.3, dir: f.clone(), force: 3.5 }); Sfx.punch(x.pos); }
    if (xs.length) Player.kick -= 0.012; StandCtl.noise();
  },
  /* ---- 2: Devour ---- */
  devour() { StandCtl.cd.cr2 = 8; this.set(2, 0.55); this.lunge = { t: 0 }; Sfx.tone({ freq: 110, to: 60, type: 'sawtooth', gain: 0.08, dur: 0.3 }); this.tell('dev', 'Devour: it lunges with its jaws open on the void and bites out whatever is in front.', 3000); },
  bite() {
    this.lunge.hit = true; const f = StandCtl.fwd(), m = StandCtl.model, c = m && m.maw ? m.maw.getWorldPosition(V3()) : Player.pos.clone().add(V3(0, 1.4, 0)).addScaledVector(f, 2.6);
    Sfx.noise({ type: 'lowpass', freq: 600, q: 0.8, gain: 0.3, dur: 0.18 }); Sfx.tone({ freq: 90, to: 40, type: 'sine', gain: 0.3, dur: 0.3 });
    let n = 0; for (const x of G3.near(c, 2.6)) { if (x.dead) continue; const q = G3.chest(x); if (q.distanceTo(c) > 2.0) continue; n++; G3.hurt(x, G3.isP(x) ? 26 : 40, { stun: 0.8, dir: f.clone(), force: 2, erase: true }); CRX.gone(q, 0); HNet.emit({ k: 'crx', p: HNet.a(q) }); }
    if (typeof Traffic !== 'undefined' && Game.mode === OpenWorld) for (const car of Traffic.cars) if (!car.disposed && !car.wreck && Math.hypot(car.pos.x - c.x, car.pos.z - c.z) < 2.4) { car.hit(90, null, { byPlayer: true }); CRX.gone(V3(car.pos.x, (car.y || 0) + 0.8, car.pos.z), 1); }
    if (n) FX.text(c.clone().add(V3(0, 0.6, 0)), 'DEVOURED', '#c9a8ff', 0.3, 1.0); StandCtl.noise();
  },
  /* ---- 3: Executioner ---- */
  execute() { StandCtl.cd.cr3 = 10; this.set(3, 0.4); this.chop = { t: 0, x: G3.ray(4.2, 0.8).x || G3.cone(4.2, 0.6)[0] || null }; Sfx.tone({ freq: 200, to: 420, type: 'sine', gain: 0.06, dur: 0.35 }); },
  chopHit() {
    this.chop.hit = true; this.set(7, 0.4); const f = StandCtl.fwd(), L = this.chop.x, x = L && !L.dead && L.pos.distanceTo(Player.pos) < 5 ? L : G3.cone(4, 0.6)[0], p = x ? G3.chest(x) : Player.pos.clone().add(V3(0, 1.3, 0)).addScaledVector(f, 2.2);
    CRX.slash(p, f); HNet.emit({ k: 'crc', p: HNet.a(p), d: HNet.a(f) });
    if (x) { G3.hurt(x, G3.isP(x) ? 32 : 60, { stun: 1.4, dir: f.clone(), force: 6 }); Sfx.punch(x.pos); Sfx.tone({ freq: 70, to: 40, type: 'sine', gain: 0.3, dur: 0.3 }); FX.text(p.clone().add(V3(0, 0.6, 0)), 'CHOP', '#f1ecff', 0.36, 1.0); Player.kick -= 0.03; }
    StandCtl.noise();
  },
  /* ---- F: Swallow ---- */
  swallowGuard() { StandCtl.cd.crf = 9; this.guard = 2.5; this.set(5, 2.5); Sfx.tone({ freq: 80, to: 55, type: 'sine', gain: 0.12, dur: 0.6 }); this.tell('sw', 'Swallow: its mouth opens on the void in front of you. Anything coming from the front just disappears.', 3200); },

  /* ---- 1 / 4: into the void ---- */
  swallowSelf(ramp) {
    if (Player.downed || (Game.mode === OpenWorld && OpenWorld.car)) { Sfx.deny(); return; }
    StandCtl.cd.cr1 = Math.max(StandCtl.cd.cr1 || 0, ramp ? 0 : 1); this.enter = { t: 0, ramp }; this.set(6, 0.6);
    Sfx.tone({ freq: 120, to: 30, type: 'sine', gain: 0.25, dur: 0.7 }); Sfx.noise({ type: 'lowpass', freq: 500, sweep: 80, q: 0.7, gain: 0.18, dur: 0.6 });
    if (!this.sphere) { this.sphere = CRX.sphere(1.05); } this.sphere.scale.setScalar(0.01); this.sphere.position.copy(Player.pos).add(V3(0, 0.95, 0));
  },
  start(ramp) {
    CRME.ui(); this.void = { t: 0, dur: 10, h: 0, base: Player.pos.y, last: Player.pos.clone(), hum: 0, send: 0, ramp: !!ramp }; this.peek = false; this.tq = [];
    if (!this.sphere) this.sphere = CRX.sphere(1.05); this.sphere.visible = false;
    this.tell('void', 'You are inside the void. Nothing can touch you and everything you touch is erased, but you are blind. Hold F to peek out, 1 to come out.', 4200);
  },
  leave(fx) {
    const v = this.void; if (!v) return; this.void = null; this.peek = false; this.ramp = null; StandCtl.cd.cr1 = v.ramp ? Math.max(StandCtl.cd.cr1 || 0, 3) : 18;
    // come out somewhere you fit
    const P = Player.pos; if (!ZG.free(P.x, P.y, P.z)) { let done = false; for (let r = 0.8; r < 9 && !done; r += 0.6) for (let i = 0; i < 12 && !done; i++) { const a = i / 12 * TAU, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r, y = ZG.groundAt(x, P.y + 0.5, z); if (Math.abs(y - P.y) < 1.2 && ZG.free(x, y, z)) { P.set(x, y, z); done = true; } } }
    P.y = Math.max(P.y, ZG.groundAt(P.x, P.y + 0.3, P.z)); Player.vel.set(0, 0, 0);
    if (this.sphere) { const s = this.sphere; this.sphere = null; s.visible = true; s.position.copy(P).add(V3(0, 0.95, 0)); FX.add(s, 0.45, e => { const u = e.t / e.life; s.scale.setScalar(Math.max(0.01, 1 - u)); if (e.t >= e.life - 0.02) CRX.free(s); }); }
    this.flush(); if (fx) Sfx.tone({ freq: 40, to: 110, type: 'sine', gain: 0.2, dur: 0.4 }); CRME.clear();
  },
  rampage(fromIn) {
    if (!this.void) { this.swallowSelf(true); StandCtl.cd.cr4 = 22; return; }
    StandCtl.cd.cr4 = 22; const P = Player.pos, pts = [], f = StandCtl.fwd(); let a = Math.atan2(f.x, f.z);
    // it tears through whoever is nearest, one after another, then zigzags at random
    const xs = G3.near(P, 10).filter(x => !x.dead), at = P.clone();
    while (xs.length && pts.length < 5) { xs.sort((p, q) => p.pos.distanceTo(at) - q.pos.distanceTo(at)); const x = xs.shift(); pts.push(V3(x.pos.x, 0, x.pos.z)); at.copy(x.pos); }
    while (pts.length < 6) { a += 2.3 + rand(-0.4, 0.4); const R0 = rand(3.5, 6.5); pts.push(V3(P.x + Math.sin(a) * R0, 0, P.z + Math.cos(a) * R0)); }
    pts.push(P.clone()); this.ramp = { pts, i: 0, t: 0, out: !!fromIn }; this.void.dur = Math.max(this.void.dur, this.void.t + 5);
    Sfx.tone({ freq: 60, to: 30, type: 'sawtooth', gain: 0.12, dur: 1.2 }); this.tell('ramp', 'Rampage: the sphere tears back and forth around you erasing everything, then lets you out.', 3200);
  },
  /* moving inside it: nothing stops it */
  move(dt) {
    const P = Player, v = this.void; let sp = Math.hypot(P.vel.x, P.vel.z);
    if (this.ramp) { const R0 = this.ramp, q = R0.pts[R0.i], d = V3(q.x - P.pos.x, 0, q.z - P.pos.z), L = d.length(), st = 16 * dt; R0.t += dt; if (L <= st || R0.t > 4.5) { if (R0.t > 4.5) R0.i = R0.pts.length; else { P.pos.x = q.x; P.pos.z = q.z; R0.i++; } if (R0.i >= R0.pts.length) { const out = R0.out; this.ramp = null; if (out) this.leave(true); } } else { P.pos.x += d.x / L * st; P.pos.z += d.z / L * st; } sp = 16; }
    else { P.pos.x += P.vel.x * dt * 1.25; P.pos.z += P.vel.z * dt * 1.25; }
    if (!this.void) return;
    const g = ZG.groundAt(P.pos.x, v.base + 0.45, P.pos.z); v.base = Math.max(Phys.base(P.pos.x, P.pos.z), g);
    if (Input.held('Space') && !this.ramp) v.h = Math.min(6, v.h + 5 * dt); else v.h = Math.max(0, v.h - 3 * dt);
    P.pos.y = v.base + v.h; P.vel.y = 0; P.onGround = true;
    const bd = World.cur && World.cur.bounds; if (bd) { P.pos.x = clamp(P.pos.x, bd.minX, bd.maxX); P.pos.z = clamp(P.pos.z, bd.minZ, bd.maxZ); }
  },
  voidTick(dt) {
    const v = this.void, P = Player; v.t += dt;
    if (P.downed || !this.on() || (v.t > v.dur && !this.ramp)) { this.leave(true); return; }
    this.peek = !this.ramp && Input.held('KeyF');
    if (this.sphere) { this.sphere.visible = this.peek; this.sphere.scale.setScalar(1); this.sphere.position.copy(P.pos).add(V3(0, 0.95, 0)); CRX.spin(this.sphere, dt); }
    v.hum -= dt; if (v.hum <= 0) { v.hum = 0.95; CRX.hum(P.pos); }
    const c = P.pos.clone().add(V3(0, 0.9, 0));
    // the trail of bites
    if (Math.hypot(P.pos.x - v.last.x, P.pos.z - v.last.z) > 0.5 || !v.drop) { v.drop = 1; v.last.copy(P.pos); const g = V3(P.pos.x, v.base, P.pos.z); CRT.add(g); this.tq.push(+g.x.toFixed(2), +g.y.toFixed(2), +g.z.toFixed(2)); }
    v.send -= dt; if (v.send <= 0 || this.tq.length >= 60) { v.send = 0.3; this.flush(); }
    // anything it touches
    for (const x of G3.near(c, 2.4)) {
      if (x.dead || this.hitT.has(x)) continue; const q = G3.chest(x); if (q.distanceTo(c) > 1.35) continue;
      if (G3.isP(x)) { this.hitT.set(x, 0.9); G3.hurt(x, 45, { stun: 0.4 }); }
      else if ((x.hp || 0) > 600) { this.hitT.set(x, 0.8); G3.hurt(x, 80, { stun: 0.5 }); }
      else { this.hitT.set(x, 5); G3.hurt(x, 999, { erase: true }); }
      CRX.gone(q, 0); HNet.emit({ k: 'crx', p: HNet.a(q) });
      if (typeof Heist !== 'undefined' && Heist.active && Game.mode && Game.mode.onNoise) Game.mode.onNoise(q, 'stand');
    }
    if (typeof Traffic !== 'undefined' && Game.mode === OpenWorld) for (const car of Traffic.cars) { if (car.disposed || car.wreck || this.hitT.has(car) || Math.hypot(car.pos.x - c.x, car.pos.z - c.z) > 2.0) continue; this.hitT.set(car, 2); car.hit(400, null, { byPlayer: true }); const q = V3(car.pos.x, (car.y || 0) + 0.8, car.pos.z); CRX.gone(q, 1); HNet.emit({ k: 'crx', p: HNet.a(q), b: 1 }); }
  },
  flush() { if (!this.tq.length) return; HNet.emit({ k: 'crt', p: this.tq.slice(0, 90) }); this.tq = []; }
};
KITS.cream = CRK;

/* ======================= stealing it, seeing with it ======================= */
if (typeof BORROW !== 'undefined') BORROW.cream = { name: 'Devour', start() { const f = Player.forward(), c = Player.pos.clone().add(V3(0, 1.3, 0)).addScaledVector(f, 2); let n = 0; for (const x of G3.near(c, 2.2)) { if (x.dead || G3.chest(x).distanceTo(c) > 1.8) continue; n++; G3.hurt(x, G3.isP(x) ? 18 : 30, { stun: 0.6, dir: f.clone() }); CRX.gone(G3.chest(x)); } return { t: 0, act: 2 }; }, tick(s, dt) { s.t += dt; return s.t > 0.5; } };
if (typeof PSense !== 'undefined') PSense.cream = function (dt) { if (CRK.void && !CRK.peek) return 'Blind in the void'; let n = 0; for (const B of this.people(dt, 18)) { n++; this.mark('ping', G3.chest(B.x), '#b79ae6', 0.32, 0.6 * this.fade(B.d, 18)); } return n ? `${n} within 18 m` : ''; };

/* ======================= what others send ======================= */
HNet.on.crt = (d, peer) => {
  const a = d.p; if (!Array.isArray(a) || a.length % 3 || a.length > 90) return; const rp = HNet.remotes().get(peer); if (!rp) return;
  for (let i = 0; i < a.length; i += 3) { const p = V3(+a[i], +a[i + 1], +a[i + 2]); if (![p.x, p.y, p.z].every(Number.isFinite) || p.distanceTo(rp.pos) > 30 || p.distanceTo(Player.pos) > 160) continue; CRT.add(p); }
};
HNet.on.crx = (d, peer) => { const p = HNet.v(d.p), rp = HNet.remotes().get(peer); if (!p || !rp || p.distanceTo(rp.pos) > 12 || p.distanceTo(Player.pos) > 140) return; CRX.gone(p, d.b ? 1 : 0); };
HNet.on.crc = (d, peer) => { const p = HNet.v(d.p), f = HNet.v(d.d), rp = HNet.remotes().get(peer); if (!p || !f || !rp || p.distanceTo(rp.pos) > 12 || p.distanceTo(Player.pos) > 140 || f.lengthSq() < 0.3) return; CRX.slash(p, f.normalize()); };

/* ======================= wiring ======================= */
{
  const warn = e => { if (!CRK._w || performance.now() - CRK._w > 4000) { CRK._w = performance.now(); console.warn('cream', e); } };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments), d = Math.min(dt, 0.05); try { CRT.update(d); CRV.update(d); CRME.update(); if (CRK.void && !StandCtl.summoned) CRK.leave(false); } catch (e) { warn(e); } return r; };
  const pm0 = Phys.move;
  Phys.move = function (e, dt) { if (e === Player && (CRK.void || CRK.ramp)) { try { CRK.move(dt); } catch (er) { warn(er); } return; } return pm0.apply(this, arguments); };
  const su0 = StandCtl.desummon; StandCtl.desummon = function () { if (CRK.void || CRK.enter) { CRK.enter = null; CRK.leave(false); } if (CRK.sphere && !CRK.void) { CRX.free(CRK.sphere); CRK.sphere = null; } CRK.guard = 0; return su0.apply(this, arguments); };
  const wipe = () => { try { CRK.reset(); if (CRK.sphere) { CRX.free(CRK.sphere); CRK.sphere = null; } CRK.hitT.clear(); CRT.clear(); CRV.clear(); CRME.clear(); } catch (e) { warn(e); } };
  const sw0 = Game.setWorld; Game.setWorld = function () { wipe(); return sw0.apply(this, arguments); };
  const ox0 = OpenWorld.exit; OpenWorld.exit = function () { wipe(); return ox0.apply(this, arguments); };
  if (typeof Heist !== 'undefined') { const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) wipe(); return r; }; }
  if (typeof StandPvp !== 'undefined') { const up0 = StandPvp.update; StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.feat === 'cr9') { this.a0 = StandCtl.summoned && !CRK.void ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); }; }
  const pr0 = SK.presence; SK.presence = function () { const X = pr0.apply(this, arguments); if (CRK.void) X.crv = CRK.peek ? 2 : 1; return X; };
  const tg0 = SK.tag;
  SK.tag = function () {
    let s = ''; if (CRK.on() || CRK.void) s = CRK.void ? (CRK.peek ? 'PEEKING OUT' : 'IN THE VOID') : CRK.guard > 0 ? 'SWALLOWING' : '';
    if (!s) return tg0.apply(this, arguments);
    const el = this.ui().tag; if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  // someone inside the void cannot be seen: no body, no Stand, no name
  const ru0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = ru0.apply(this, arguments); try {
      const v = this.X && this.X.crv | 0;
      if (v) { this.root.visible = false; if (this.stand) this.stand.root.visible = false; this._crv = 1; }
      else if (this._crv) { this._crv = 0; if (!this.dn && !this.drag) this.root.visible = true; if (this.stand) this.stand.root.visible = true; }
    } catch (e) { warn(e); } return r;
  };
  if (typeof STAND_CALLS !== 'undefined') STAND_CALLS.cream = ['cream', 'kuriimu', 'creme', 'クリーム'];
}
