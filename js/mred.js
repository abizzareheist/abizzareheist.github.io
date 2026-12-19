'use strict';
/* =====================================================================
   mred.js: MAGICIAN'S RED (Legendary).
   A towering, heavily muscled body with the head of a fiery bird: a red
   feathered head with a curled crest, a hooked yellow beak and a fierce
   eye. Clawed hands, dark bracelets, feathered legs wrapped in flame,
   red boots with curled toes. Its power is fire it can shape at will.

     M1 Flame Punch. A burning fist: it sets them alight.
     1  Crossfire Hurricane. A salvo of three burning ankhs from its beak.
        They burst where they land and leave fire on the ground.
     2  Red Bind. Ropes of fire lash out of its hands, tie up whoever you
        aim at and burn them where they stand, then snap with a blast.
     3  Life Detector. A cross of flame with six arms floats over its
        palm for 12 seconds. Every living thing within 15 m shows through
        walls (even the invisible), and the arm pointing their way grows.
     4  Crossfire Hurricane Special. A giant ankh forms over its head,
        flies out and splits into eight that hunt down everyone nearby.
   Your own fire never burns you. Water and soaked people put it out.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.mr = {
  name: "Magician's Red", rarity: 'legendary', pal: ['#e8875a', '#c8262a', '#f2c230'], feat: 'mr9', kit: 'mr', cry: "MAGICIAN'S RED!", ability: 'Pyrokinesis', front: [1, 2, 3, 5, 6],
  desc: "A bird-headed Stand that shapes fire. Click for a burning punch that sets them alight. 1 Crossfire Hurricane: three flaming ankhs from its beak burst where they land and leave fire on the ground. 2 Red Bind: ropes of fire tie up whoever you aim at and burn them where they stand. 3 Life Detector: a cross of flame shows every living thing within 15 m through walls, even the invisible. 4 Crossfire Hurricane Special: a giant ankh splits into eight that hunt everyone down. Burning people keep taking damage until they roll it out or reach water. Your own fire never burns you."
};
if (!ARROW_POOL.includes('mr')) ARROW_POOL.push('mr');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.mr = '#c8262a';
const _mrV = new THREE.Vector3(), _mrW = new THREE.Vector3(), _mrQ = new THREE.Quaternion();

/* a cone bent backwards along its length: crest feathers and claws */
function mrHorn(r, len, bend, seg = 8) {
  const g = new THREE.ConeGeometry(r, len, seg, 6); g.translate(0, len / 2, 0);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), u = y / len; P.setZ(i, P.getZ(i) - bend * len * u * u); }
  g.computeVertexNormals(); return g;
}
/* the ankh, flat on xy, about 1 tall, facing +z */
let _mrAnkhGeo = null;
function mrAnkhGeo() {
  if (_mrAnkhGeo) return _mrAnkhGeo;
  const ell = (rx, ry, cy, cw) => { const p = new THREE.Path(); p.absellipse(0, cy, rx, ry, 0, TAU, cw); return p; };
  const loop = new THREE.Shape(); loop.absellipse(0, 0.27, 0.2, 0.25, 0, TAU, false); loop.holes.push(ell(0.105, 0.15, 0.28, true));
  const bar = new THREE.Shape(); bar.moveTo(-0.37, 0.0); bar.lineTo(0.37, 0.0); bar.lineTo(0.34, 0.11); bar.lineTo(-0.34, 0.11); bar.closePath();
  const stem = new THREE.Shape(); stem.moveTo(-0.13, -0.55); stem.lineTo(0.13, -0.55); stem.lineTo(0.06, 0.06); stem.lineTo(-0.06, 0.06); stem.closePath();
  const g = new THREE.ExtrudeGeometry([loop, bar, stem], { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 2, curveSegments: 18 });
  g.translate(0, 0.06, -0.05);
  return (_mrAnkhGeo = g);
}

/* ======================= the model ======================= */
const MRM = {
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.04 }, o || {}));
    return {
      M, pal,
      skin: std(pal[0], { emissive: pal[0], emissiveIntensity: 0.1, roughness: 0.46 }),
      shade: std(SF.mix(pal[0], '#7a2a14', 0.35), { roughness: 0.5 }),
      feather: std(pal[1], { emissive: pal[1], emissiveIntensity: 0.12, roughness: 0.62, side: THREE.DoubleSide }),
      feather2: std(SF.mix(pal[1], '#ff8a2a', 0.4), { emissive: pal[1], emissiveIntensity: 0.1, roughness: 0.62, side: THREE.DoubleSide }),
      beak: std(pal[2], { roughness: 0.32, metalness: 0.12, emissive: pal[2], emissiveIntensity: 0.12 }),
      beakD: std(SF.mix(pal[2], '#7a4a08', 0.45), { roughness: 0.4 }),
      eye: std('#fff6c8', { emissive: '#ffd54a', emissiveIntensity: 0.65, roughness: 0.3 }),
      pupil: std('#1a0c06', { roughness: 0.3 }),
      claw: std('#f0d9a0', { roughness: 0.35, metalness: 0.1 }), ink: std(SF.mix(pal[0], '#4a1206', 0.78), { roughness: 0.7 }),
      band: std('#2a1510', { roughness: 0.55, metalness: 0.2 }),
      boot: std(SF.mix(pal[1], '#5a1208', 0.45), { roughness: 0.5 }),
      gold: std(pal[2], { metalness: 0.7, roughness: 0.3 }),
      fire: FIRE.mat({ s: 6 }), fireBig: FIRE.mat({ s: 3.4 })
    };
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId), pal = X.pal;
    const hum = new Humanoid({
      skin: pal[0], skinMat: X.skin, shirtMat: X.skin, pantsMat: X.feather, shoeMat: X.boot, gloveMat: X.skin, body: 'm', muscle: true,
      height: 1.12, bulk: 1.42, chestW: 1.16, arm: 1.6, leg: 1.2, sleeves: 'none', hair: 'Bald', hiFace: true,
      face: { skin: pal[0], eyes: 'Fierce', eyeColor: '#ffd54a', mouth: 'Neutral', hairColor: pal[1], browColor: pal[1] }
    });
    const J = hum.j, d = hum.dim, r = hum.headR;
    // the human head goes; a bird's head takes its place
    hum.headMesh.visible = false; hum.hairGroup.visible = false;
    J.head.children.forEach(o => { if (o.isMesh && o !== hum.headMesh) o.visible = false; });
    const H = grp(J.head, 0, r * 1.08, 0.02); H.scale.setScalar(1.2);
    const U = new THREE.SphereGeometry(1, 22, 16);
    const E = (par, mat, x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0) => { const o = mesh(U, mat, par, x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(ax, ay, az); return o; };
    E(H, X.feather, 0, 0.02 * r, 0.0, 0.84 * r, 0.98 * r, 1.12 * r);                       // skull, long front to back
    E(H, X.feather2, 0, -0.3 * r, 0.5 * r, 0.6 * r, 0.52 * r, 0.62 * r);                   // cheeks round the beak
    // the hooked beak: a big upper bill that curls down at the tip, a lower bill that opens
    const bk = grp(H, 0, -0.08 * r, 0.9 * r);
    const up = mesh(mrHorn(0.44 * r, 1.62 * r, -0.62, 16), X.beak, bk, 0, 0.02 * r, -0.05 * r); up.rotation.x = Math.PI / 2 - 0.16; up.scale.set(0.82, 1, 0.86);
    const jaw = grp(bk, 0, -0.16 * r, -0.05 * r);
    const lo = mesh(new THREE.ConeGeometry(0.28 * r, 1.12 * r, 14), X.beakD, jaw, 0, 0, 0.42 * r); lo.rotation.x = Math.PI / 2; lo.scale.set(1, 0.55, 1);
    E(H, X.feather, 0, -0.5 * r, 0.66 * r, 0.16 * r, 0.26 * r, 0.12 * r);                  // wattle
    // a fierce eye each side, sitting out on the skull in a dark feathered mask, under a hard brow
    for (const s of [-1, 1]) {
      E(H, X.band, s * 0.56 * r, 0.16 * r, 0.7 * r, 0.3 * r, 0.22 * r, 0.16 * r, 0, s * 0.62, s * -0.2);
      E(H, X.eye, s * 0.63 * r, 0.18 * r, 0.76 * r, 0.21 * r, 0.14 * r, 0.1 * r, 0, s * 0.62, s * -0.2);
      E(H, X.pupil, s * 0.68 * r, 0.17 * r, 0.82 * r, 0.06 * r, 0.09 * r, 0.04 * r, 0, s * 0.62, 0);
      const br = mesh(new THREE.BoxGeometry(0.5 * r, 0.1 * r, 0.18 * r), X.feather, H, s * 0.52 * r, 0.38 * r, 0.76 * r); br.rotation.set(0.1, s * 0.55, s * -0.48);
    }
    // the crest: three long feathers curling back off the crown, and a mane down the neck
    for (const [x, len, ax, bend] of [[0, 1.5, -0.2, 0.9], [0.18, 1.15, -0.05, 0.8], [-0.18, 1.15, -0.05, 0.8]]) { const c = mesh(mrHorn(0.13 * r, len * r, bend), X.feather, H, x * r, 0.78 * r, 0.05 * r); c.rotation.set(ax, 0, -x * 1.4); }
    const FG = mrHorn(0.12 * r, 1.0 * r, -0.25, 4);
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.4, f = mesh(FG, i % 2 ? X.feather2 : X.feather, H, Math.sin(a) * 0.7 * r, -0.2 * r, -Math.cos(a) * 0.62 * r); f.rotation.set(Math.PI - 0.55, a, 0); f.scale.set(1, 1.2, 0.45); }
    // the body: slabs of muscle with burnt creases, red plumage at the waist, the shoulders and the forearms
    const sp = J.spine;
    Buff.body(hum, { mat: X.skin, line: X.ink, legs: X.feather, hips: X.feather, waist: 0.66, chest: 1.06, k: 1.03 });
    const FR = mrHorn(0.034, 0.17, 0.35, 5), ruff = (par, n, rx, rz, y, out, len, rot = 0) => { for (let i = 0; i < n; i++) { const a = (i + rot) / n * TAU, f = mesh(FR, i % 3 ? X.feather : X.feather2, par, Math.sin(a) * rx, y, Math.cos(a) * rz); f.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(Math.sin(a) * out, -1, Math.cos(a) * out).normalize()); f.rotateY(a); f.scale.set(1.15, len * (0.85 + 0.3 * Math.abs(Math.sin(i * 2.3))), 0.55); } };
    ruff(J.hips, 16, d.pw * 0.5, d.pd * 0.56, 0.13, 0.5, 1.0); ruff(J.hips, 16, d.pw * 0.53, d.pd * 0.6, 0.05, 0.42, 1.1, 0.5);
    // clawed hands, dark bracelets at the wrists
    const CG = mrHorn(0.0135, 0.075, 0.5, 8);
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', hd = J['hand' + k], el = J['el' + k];
      for (const y of [0.84, 0.92]) { const b = mesh(new THREE.TorusGeometry(d.fr * 1.22, 0.015, 10, 24), X.band, el, 0, -d.fa * y, 0); b.rotation.x = Math.PI / 2; }
      for (const y of [0.1, 0.28, 0.46]) for (let i = 0; i < 4; i++) { const a = Math.PI + (i - 1.5) * 0.5, f = mesh(FR, i % 2 ? X.feather : X.feather2, el, Math.sin(a) * d.fr * 1.15, -d.fa * y, Math.cos(a) * d.fr * 1.15); f.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(Math.sin(a) * 0.8, -0.35, Math.cos(a) * 0.8).normalize()); f.scale.set(0.9, 0.75, 0.5); }
      for (let i = 0; i < 4; i++) { const c = mesh(CG, X.claw, hd, (i - 1.5) * 0.018 * -s, -0.1, 0.012); c.rotation.set(Math.PI + 0.35, 0, 0); }
    }
    // feathered legs, flames wrapped round them, boots with curled toes
    const FT = mrHorn(0.04, 0.2, 0.3, 5), tongues = [];
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', hip = J['hip' + k], kn = J['knee' + k], ft = J['foot' + k];
      for (const [par, y0, rr, n] of [[hip, -0.05, d.tr * 1.12, 10], [hip, -d.thigh * 0.3, d.tr * 1.12, 10], [hip, -d.thigh * 0.58, d.tr * 1.05, 9], [kn, -0.02, d.sr * 1.2, 8], [kn, -d.shin * 0.32, d.sr * 1.15, 8]]) {
        for (let i = 0; i < n; i++) { const a = i / n * TAU + y0, f = mesh(FT, i % 2 ? X.feather2 : X.feather, par, Math.sin(a) * rr, y0, Math.cos(a) * rr); f.rotation.set(Math.PI + Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35); f.scale.set(1, 1, 0.5); }
      }
      for (const [par, y, rr, hh, n] of [[kn, -d.shin * 0.75, d.sr * 0.9, 0.55, 4], [hip, -d.thigh * 0.85, d.tr * 0.85, 0.5, 4]]) {
        for (let i = 0; i < n; i++) {
          const a = i / n * TAU + (s > 0 ? 0.4 : 1.2), c = mesh(new THREE.ConeGeometry(0.075, hh, 10, 1, true), X.fire, par, Math.sin(a) * rr, y + hh * 0.45, Math.cos(a) * rr);
          c.castShadow = false; c.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); tongues.push({ o: c, h: 1, ph: rand(0, TAU) });
        }
      }
      const cuff = mesh(new THREE.CylinderGeometry(d.sr * 1.25, d.sr * 1.1, 0.1, 14), X.boot, kn, 0, -d.shin + 0.05, 0);
      mesh(new THREE.TorusGeometry(d.sr * 1.27, 0.008, 6, 18), X.gold, cuff, 0, 0.045, 0).rotation.x = Math.PI / 2;
      const toe = mesh(new THREE.TorusGeometry(0.035, 0.016, 6, 12, Math.PI * 1.2), X.boot, ft, 0, -0.03, 0.17); toe.rotation.set(0, Math.PI / 2, 0);
    }
    // the Life Detector: a cross of flame with six arms (shown while it's up)
    const cross = grp(null, 0.18, 1.62, 0.55), arms = [];
    for (const v of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const g = grp(cross); g.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(...v));
      const c = mesh(new THREE.ConeGeometry(0.05, 0.24, 10, 1, true), X.fire, g, 0, 0.14, 0); c.castShadow = false; arms.push({ g, v: V3(...v), k: 1 });
    }
    const core = mesh(new THREE.SphereGeometry(0.05, 12, 10), X.fireBig, cross); core.castShadow = false;
    cross.visible = false;
    hum.root.traverse(o => { if (o.isMesh) { o.receiveShadow = false; } });
    weldStand(hum.root);
    const root = new THREE.Group(); root.add(hum.root); hum.root.scale.setScalar(1.08); root.add(cross);
    return { root, hum, j: J, X, jaw, tongues, cross, arms, kit: 'mr', kind: 'mr', side: 1, preview: { s: 0.62, y: 0.05 }, idle(t, dt) { MRM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 waiting, chest out · 1 burning punch · 2 Crossfire Hurricane (breathing fire) · 3 Red Bind (hands thrust out)
     4 Life Detector (palm up) · 5 the giant ankh over its head · 6 hurling it */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    const s = m.side || 1, mir = P => Pose3.mir(P, s);
    let P, rate = 16, beak = 0;
    const legs = { hipL: [-0.08, 0, 0.1], kneeL: [0.12], hipR: [0.04, 0, -0.1], kneeR: [0.08] };
    switch (act) {
      case 1: P = mir({ spine: [0.14, -0.38, 0], head: [-0.06, 0.32, 0], shR: [-1.62, 0, 0.12], elR: [-0.05], shL: [-0.62, 0, -0.35], elL: [-1.65], hipL: [-0.42, 0, 0.06], kneeL: [0.5], hipR: [0.22], kneeR: [0.25] }); rate = 26; break;
      case 2: P = Object.assign({ spine: [-0.22, 0, 0], neck: [0.3, 0, 0], head: [0.1, 0, 0], shL: [0.55, 0, 1.15], elL: [-0.35], shR: [0.55, 0, -1.15], elR: [-0.35] }, { hipL: [-0.35, 0, 0.12], kneeL: [0.42], hipR: [0.25, 0, -0.1], kneeR: [0.12] }); rate = 18; beak = 0.55; break;
      case 3: { const pull = Math.sin(t * 9) * 0.06; P = { spine: [0.12 - pull, 0, 0], head: [-0.06, 0, 0], shL: [-1.42 + pull, 0, -0.14], elL: [-0.12], handL: [0.3, 0, 0], shR: [-1.42 - pull, 0, 0.14], elR: [-0.12], handR: [0.3, 0, 0], hipL: [-0.38, 0, 0.1], kneeL: [0.45], hipR: [0.22, 0, -0.1], kneeR: [0.15] }; rate = 20; beak = 0.15; break; }
      case 4: P = Object.assign({ spine: [0.04, 0.2, 0], head: [0.22, -0.2, 0], shR: [-1.2, 0, 0.35], elR: [-1.05, 0.4, 0], handR: [-0.2, 0, 0], shL: [-0.12, 0, 0.32], elL: [-0.4] }, legs); rate = 12; break;
      case 5: P = Object.assign({ spine: [-0.32, 0, 0], neck: [-0.2, 0, 0], head: [-0.35, 0, 0], shL: [-2.85, 0, 0.42], elL: [-0.45], shR: [-2.85, 0, -0.42], elR: [-0.45] }, legs); rate = 12; beak = 0.7; break;
      case 6: P = { spine: [0.36, 0, 0], head: [-0.12, 0, 0], shL: [-1.35, 0, -0.25], elL: [-0.05], shR: [-1.35, 0, 0.25], elR: [-0.05], hipL: [-0.62, 0, 0.1], kneeL: [0.72], hipR: [0.36, 0, -0.1], kneeR: [0.2] }; rate = 26; beak = 0.5; break;
      default: P = Object.assign({ spine: [-0.06, 0, 0], head: [-0.08, Math.sin(t * 0.7) * 0.25, 0], shL: [-0.18, 0, 0.38], elL: [-0.42, -0.2, 0], shR: [-0.18, 0, -0.38], elR: [-0.42, 0.2, 0] }, legs);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
    m.jaw.rotation.x = damp(m.jaw.rotation.x, beak + (act === 2 ? Math.sin(t * 30) * 0.08 : 0), 18, dt);
    // the fire round its legs flickers and licks upwards
    for (const T of m.tongues) { const f = 0.8 + 0.3 * Math.sin(t * 11 + T.ph) + 0.15 * Math.sin(t * 23 + T.ph * 2); T.o.scale.set(1 + 0.12 * Math.sin(t * 7 + T.ph), f, 1 + 0.12 * Math.cos(t * 8 + T.ph)); }
    // the Life Detector
    m.cross.visible = !!m._det;
    if (m._det) {
      m.cross.rotation.y += dt * 0.6;
      m.cross.getWorldPosition(_mrV);
      let best = null, bd = 15;
      for (const x of G3.all()) { if (x.dead) continue; const L = x.pos.distanceTo(_mrV); if (L < bd) { bd = L; best = x; } }
      const loc = best ? m.cross.worldToLocal(G3.chest(best).clone()).normalize() : null;
      for (const A of m.arms) { const want = loc && A.v.dot(loc) > 0.55 ? 1.6 + (1 - bd / 15) * 1.4 : 1; A.k = damp(A.k, want, 6, dt); A.g.scale.set(1, A.k * (0.9 + 0.12 * Math.sin(t * 13 + A.v.x * 3)), 1); }
    }
    // real flames off its legs (only out in the world, not in a menu preview)
    if (m.root.parent === R.scene && m.root.visible && m.root.scale.x > 0.5) {
      const J = m.hum.j; let n = dt * 22;
      while (n > 0) { if (n < 1 && Math.random() > n) break; n--; const j = J[pick(['kneeL', 'kneeR', 'footL', 'footR', 'hipL', 'hipR'])]; j.getWorldPosition(_mrV); FIRE.flame(_mrV.add(V3(rand(-0.08, 0.08), 0.05, rand(-0.08, 0.08))), rand(0.25, 0.45), V3(0, rand(1.4, 2.2), 0), rand(0.25, 0.45)); }
      if (act === 1 || act === 2 || act === 3) { const hd = J[s > 0 ? 'handR' : 'handL']; hd.getWorldPosition(_mrV); if (Math.random() < dt * 30) FIRE.flame(_mrV, 0.3, V3(0, 1, 0), 0.3); }
    }
  }
};

/* ======================= ankhs of fire ======================= */
const MRA = {
  list: [], _mat: null,
  mat() { return this._mat || (this._mat = FIRE.mat({ s: 3.6, c1: '#fff4c0', c2: '#ff3a0a' })); },
  /* p, v; o: mine, size, home (a person to hunt), dmg, split (the giant one: splits into eight), life */
  spawn(p, v, o = {}) {
    const g = new THREE.Group(), sz = o.size || 0.9;
    const a = new THREE.Mesh(mrAnkhGeo(), this.mat()); a.scale.setScalar(sz); g.add(a);
    const c = new THREE.Mesh(mrAnkhGeo(), this.mat()); c.scale.setScalar(sz * 0.72); c.position.z = 0.02; g.add(c);
    g.position.copy(p); R.scene.add(g);
    const A = { g, p: p.clone(), v: v.clone(), t: 0, sz, mine: !!o.mine, home: o.home || null, hp: o.hp || null, dmg: o.dmg || 28, split: !!o.split, life: o.life || 2.2, sp: v.length() };
    this.orient(A); this.list.push(A); return A;
  },
  orient(A) { _mrW.copy(A.p).add(A.v); A.g.lookAt(_mrW); A.g.rotateZ(Math.sin(A.t * 9) * 0.12); },
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const A = this.list[i]; A.t += dt;
      // hunting: it bends toward its target
      const tgt = A.home && !A.home.dead ? G3.chest(A.home) : A.hp;
      if (tgt && A.t > 0.08) { const want = tgt.clone().sub(A.p).normalize().multiplyScalar(A.sp); A.v.lerp(want, 1 - Math.exp(-5 * dt)).setLength(A.sp); }
      const step = A.v.clone().multiplyScalar(dt), len = step.length(), dir = step.clone().divideScalar(len || 1);
      const w = PSweep.world(A.p, dir, len + 0.1), b = A.mine ? PSweep.body(A.p, dir, (w ? w.t : len) + 0.05, 0.3 * A.sz) : null;
      if (b) { this.burst(A, b.p, b.x); this.kill(i); continue; }
      if (w) { this.burst(A, w.p.clone().addScaledVector(w.n, 0.2), null); this.kill(i); continue; }
      A.p.add(step); A.g.position.copy(A.p); this.orient(A);
      // the giant one splits in the air
      if (A.split && A.t > 0.42) { this.split(A); this.kill(i); continue; }
      if (A.t > A.life) { this.burst(A, A.p.clone(), null); this.kill(i); continue; }
      // a trail of fire
      let n = dt * 70 * A.sz;
      while (n > 0) { if (n < 1 && Math.random() > n) break; n--; FIRE.flame(A.p.clone().add(V3(rand(-0.25, 0.25), rand(-0.3, 0.3), rand(-0.25, 0.25)).multiplyScalar(A.sz)), rand(0.35, 0.6) * A.sz, A.v.clone().multiplyScalar(-0.12).add(V3(0, 1.2, 0)), rand(0.2, 0.4)); }
    }
  },
  kill(i) { const A = this.list[i]; if (A.g.parent) A.g.parent.remove(A.g); this.list.splice(i, 1); },
  /* where it lands: a burst of fire, damage and burning for whoever is near (if it's mine), fire left on the ground */
  burst(A, p, direct) {
    const r = A.split ? 3.6 : 2.6;
    FIRE.burst(p, r, A.split ? 60 : 34); FX.ring(p.clone().add(V3(0, 0.1, 0)), '#ff7a2a', r, 0.45);
    Sfx.noise({ type: 'lowpass', freq: 520, sweep: -300, q: 0.7, gain: 0.32 * (Sfx.distGain ? Sfx.distGain(p) : 1), dur: 0.5 });
    Sfx.noise({ type: 'bandpass', freq: 1400, sweep: -900, q: 0.6, gain: 0.12 * (Sfx.distGain ? Sfx.distGain(p) : 1), dur: 0.35 });
    if (!A.mine) return;
    for (const x of G3.near(p, r + 0.4)) {
      const d = x === direct ? 0 : Math.max(0, G3.chest(x).distanceTo(p) - 0.4), k = 1 - d / (r + 0.4);
      const dir = x.pos.clone().sub(p); dir.y = 0; if (dir.lengthSq() < 1e-4) dir.copy(A.v).setY(0); dir.normalize();
      G3.hurt(x, A.dmg * (0.45 + 0.55 * k), { stun: 0.45, dir, force: 6 });
      Burn.ignite(x, A.split ? 6 : 5);
    }
    const fy = floorUnder(p.clone().add(V3(0, 0.5, 0)));
    if (Number.isFinite(fy) && p.y - fy < 3) Burn.patch(V3(p.x, fy, p.z), A.split ? 2.4 : 1.6, A.split ? 5 : 4, true);
    if (Game.mode && Game.mode.onNoise) Game.mode.onNoise(p, 'boom');
  },
  /* the giant ankh comes apart: eight smaller ones go after everyone nearby */
  split(A) {
    FIRE.burst(A.p, 2.2, 30); Sfx.noise({ type: 'bandpass', freq: 900, sweep: 1600, q: 0.8, gain: 0.25, dur: 0.4 });
    if (!A.mine) return;   // someone else's: their game sends the eight it split into
    const xs = A.mine ? G3.all().filter(x => !x.dead && x.pos.distanceTo(A.p) < 30).sort((a, b) => a.pos.distanceToSquared(A.p) - b.pos.distanceToSquared(A.p)).slice(0, 8) : [];
    const f = A.v.clone().normalize(), rt = V3(-f.z, 0, f.x).normalize(), out = [];
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU, v = f.clone().multiplyScalar(14).addScaledVector(rt, Math.cos(a) * 10).add(V3(0, Math.sin(a) * 8 + 2, 0));
      const x = xs.length ? xs[i % xs.length] : null, hp = x ? null : A.p.clone().addScaledVector(f, 14).addScaledVector(rt, Math.cos(a) * 6).add(V3(0, Math.sin(a) * 2, 0));
      this.spawn(A.p.clone(), v, { mine: A.mine, size: 0.62, home: x, hp, dmg: 34, life: 3 });
      const tp = x ? G3.chest(x) : hp; out.push([...A.p.toArray(), ...v.toArray(), ...tp.toArray()].map(q => +q.toFixed(2)));
    }
    if (A.mine && typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'mrs', a: out });
  },
  clear() { for (const A of this.list) if (A.g.parent) A.g.parent.remove(A.g); this.list.length = 0; }
};

/* ======================= a rope of fire ======================= */
class MRRope {
  constructor() { this.m = new THREE.Mesh(new THREE.BufferGeometry(), FIRE.mat({ s: 7, c1: '#fff0b0', c2: '#ff3c0c' })); this.m.frustumCulled = false; R.scene.add(this.m); }
  set(a, b, t, k = 1) {
    if (this.m.parent !== R.scene) R.scene.add(this.m);
    const n = 20, pts = [], end = a.clone().lerp(b, k), L = a.distanceTo(end), side = V3(b.z - a.z, 0, a.x - b.x).normalize();
    for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(end, u); p.y -= Math.sin(u * Math.PI) * 0.06 * L; p.addScaledVector(side, Math.sin(u * 11 - t * 16) * 0.06 * Math.sin(u * Math.PI)); p.y += Math.cos(u * 9 - t * 13) * 0.04 * Math.sin(u * Math.PI); pts.push(p); }
    this.m.geometry.dispose(); this.m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.045, 6, false);
    this.m.visible = true;
  }
  hide() { this.m.visible = false; }
  dispose() { if (this.m.parent) this.m.parent.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}
/* the coils that tie someone up: three rings of fire round their body */
class MRCoils {
  constructor() { this.g = new THREE.Group(); const mt = FIRE.mat({ s: 8 }); this.rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 6, 26), mt); this.g.add(r); return r; }); this.mt = mt; R.scene.add(this.g); }
  set(x, t, k) {
    if (this.g.parent !== R.scene) R.scene.add(this.g);
    const c = G3.chest(x); this.g.position.copy(c);
    [0.25, -0.15, -0.6].forEach((y, i) => { const r = this.rings[i]; r.position.set(0, y, 0); r.rotation.set(Math.PI / 2 + Math.sin(t * 3 + i) * 0.2, 0, t * (i % 2 ? 2 : -2)); r.scale.setScalar(lerp(1.8, 0.85 - i * 0.05, k)); });
    this.g.visible = true;
  }
  hide() { this.g.visible = false; }
  dispose() { if (this.g.parent) this.g.parent.remove(this.g); this.rings.forEach(r => r.geometry.dispose()); this.mt.dispose(); }
}

/* ======================= Life Detector: everyone, through walls ======================= */
const MRDet = {
  el: null, pool: [],
  icon() {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24');
    const tongue = 'M12 2c1.6 2.2 2.3 3.8 2.3 5.4 0 1.4-1 2.6-2.3 2.6S9.7 8.8 9.7 7.4C9.7 5.8 10.4 4.2 12 2z';
    for (const a of [0, 90, 180, 270]) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', tongue); p.setAttribute('fill', '#ff8a2a'); p.setAttribute('transform', `rotate(${a} 12 12)`); s.append(p); }
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 12); c.setAttribute('cy', 12); c.setAttribute('r', 2.6); c.setAttribute('fill', '#fff0b0'); s.append(c);
    return s;
  },
  update(on) {
    if (!on) { if (this.el) this.el.hidden = true; return; }
    if (!this.el) {
      document.head.append(h('style', { id: 'mrCss' }, `#mrDet{position:fixed;inset:0;pointer-events:none;z-index:9}
#mrDet .l{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:1px;font:800 11px/1 Arial,sans-serif;color:#ffe2c4;text-shadow:0 1px 3px #000}
#mrDet .l svg{width:22px;height:22px;filter:drop-shadow(0 0 4px #ff6a00)}`));
      this.el = h('div', { id: 'mrDet' }); document.body.append(this.el);
    }
    this.el.hidden = false;
    const cam = R.camera, W = innerWidth, Hh = innerHeight, P = Player.pos;
    const xs = G3.all().filter(x => !x.dead && x.pos.distanceTo(P) < 15).sort((a, b) => a.pos.distanceToSquared(P) - b.pos.distanceToSquared(P)).slice(0, 20);
    let n = 0;
    for (const x of xs) {
      const p = G3.chest(x).project(cam);
      if (p.z > 1 || p.z < -1 || Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1) continue;
      let L = this.pool[n]; if (!L) { L = { el: h('div', { class: 'l' }), tx: h('span') }; L.el.append(this.icon(), L.tx); this.el.append(L.el); this.pool.push(L); }
      n++;
      L.el.hidden = false; L.el.style.left = ((p.x + 1) / 2 * W).toFixed(0) + 'px'; L.el.style.top = ((1 - p.y) / 2 * Hh).toFixed(0) + 'px';
      L.tx.textContent = Math.round(x.pos.distanceTo(P)) + 'm';
    }
    for (let i = n; i < this.pool.length; i++) this.pool[i].el.hidden = true;
  }
};

/* ======================= the kit ======================= */
const MRK = {
  act: 0, actT: 0, side: 1, salvo: null, bind: null, det: 0, chs: null, told: {}, rope: null, rope2: null, coils: null, big: null,
  keys: [['M1', 'Flame Punch'], ['1', 'Crossfire Hurricane'], ['2', 'Red Bind'], ['3', 'Life Detector'], ['4', 'CH Special'], ['R', 'Return']],
  ckeys: [],
  reset() {
    if (this.bind) this.endBind(true);
    this.salvo = null; this.det = 0; this.act = 0; this.actT = 0; MRDet.update(false);
    if (this.chs) { this.dropBig(); this.chs = null; }
  },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    return [
      ['M1', 'Flame Punch', cd.mrm, 0.5],
      ['1', 'Crossfire Hurricane', this.salvo ? 0 : cd.mrc, 7],
      ['2', this.bind ? 'Red Bind · burning' : 'Red Bind (aim at someone)', this.bind ? 0 : cd.mrb, 12],
      ['3', this.det > 0 ? `Life Detector · ${Math.ceil(this.det)}s` : 'Life Detector', this.det > 0 ? 0 : cd.mrl, 20],
      ['4', this.chs ? 'CROSSFIRE HURRICANE SPECIAL' : 'Crossfire Hurricane Special', this.chs ? 0 : cd.mrx, 45]];
  },
  busy() { return !!(this.salvo || this.bind || this.chs); },
  tell(k, s, ms = 3000) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.mrm || 0) <= 0 && !this.busy()) this.punch();
    if (Input.pressed('Ability1')) { if (!this.busy() && (cd.mrc || 0) <= 0) this.startSalvo(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.mrb || 0) <= 0) this.startBind(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (this.det > 0) { this.det = 0; Sfx.whoosh(); } else if ((cd.mrl || 0) <= 0) this.startDetector(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && (cd.mrx || 0) <= 0) this.startChs(); else Sfx.deny(); }
  },
  tick(dt) {
    if (this.salvo) this.tickSalvo(dt);
    if (this.bind) this.tickBind(dt);
    if (this.chs) this.tickChs(dt);
    StandCtl.act = this.chs ? this.chs.act : this.bind ? 3 : this.salvo ? 2 : this.actT > 0 ? this.act : this.det > 0 ? 4 : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.det > 0) { this.det -= dt; if (!StandCtl.summoned) this.det = 0; }
    if (!StandCtl.summoned && this.busy()) this.reset();
    const m = StandCtl.model; if (m && m.kind === 'mr') m._det = this.det > 0;
    MRDet.update(this.det > 0 && StandCtl.summoned && StandCtl.id === 'mr');
  },
  casing() { },
  /* i-frames: tying someone up, and the Special's whole cast */
  iframes() { return !!(this.bind || this.chs); },
  onDamage(d, from) { if (this.iframes()) { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; } return d; },
  preMove() { if (this.bind || this.chs) { Player.vel.x = 0; Player.vel.z = 0; } },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), r = SK.right(f);
    if (this.chs) {
      const p = Player.pos.clone().addScaledVector(f, 1.1).addScaledVector(r, 0.2); p.y += 0.25;
      m.root.position.lerp(p, 1 - Math.exp(-14 * dt)); m.root.rotation.y = Math.atan2(f.x, f.z); m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return;
    }
    if (standFrontAct('mr', S.act)) { const FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p, 1 - Math.exp(-22 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; MRM.pose(m, act, t, dt); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, standFrontAct('mr', S.act), S.act, S.t); },
  beak() { const m = StandCtl.model; if (m && m.hum) { m.hum.j.head.getWorldPosition(_mrV); return _mrV.clone().addScaledVector(StandCtl.fwd(), 0.3).add(V3(0, 0.12, 0)); } return R.camera.position.clone().addScaledVector(Player.forward(), 1.2); },
  hand(side) { const m = StandCtl.model; if (m && m.hum) { m.hum.j[side > 0 ? 'handL' : 'handR'].getWorldPosition(_mrV); return _mrV.clone(); } return G3.hand(side); },
  /* ---- M1 ---- */
  punch() {
    StandCtl.cd.mrm = 0.5; this.act = 1; this.actT = 0.28; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 520, sweep: 300, q: 0.9, gain: 0.3, dur: 0.14 });
    const f = StandCtl.fwd(), xs = G3.cone(3.4, 0.55).slice(0, 2);
    for (const x of xs) { G3.hurt(x, 22, { stun: 0.3, dir: f.clone(), force: 4 }); Burn.ignite(x, 2.5); Sfx.punch(x.pos); FIRE.burst(G3.chest(x), 0.6, 8); }
    if (xs.length) Player.kick -= 0.016;
    StandCtl.noise();
  },
  /* ---- 1: Crossfire Hurricane ---- */
  startSalvo() {
    StandCtl.cd.mrc = 7; this.salvo = { t: 0, n: 0 };
    FX.text(Player.pos.clone().add(V3(0, 2.2, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'CROSSFIRE HURRICANE!', '#ff8a2a', 0.4, 1.1);
    Sfx.noise({ type: 'lowpass', freq: 380, sweep: 600, q: 0.7, gain: 0.25, dur: 0.6 });
    this.tell('salvo', 'Crossfire Hurricane: the ankhs burst where they land, set people alight and leave fire on the ground.');
    StandCtl.noise();
  },
  tickSalvo(dt) {
    const S = this.salvo; S.t += dt;
    while (S.n < 3 && S.t >= S.n * 0.17 + 0.12) {
      S.n++;
      const o = this.beak(), aim = PSweep.aim(70).p, f = Player.forward(), rt = V3(-f.z, 0, f.x);
      const tgt = aim.clone().addScaledVector(rt, (S.n - 2) * 0.7).add(V3(0, (S.n === 2 ? 0.4 : 0), 0));
      const v = tgt.sub(o).normalize().multiplyScalar(30);
      MRA.spawn(o, v, { mine: true, size: 0.85, dmg: 28 });
      if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'mra', a: [...o.toArray(), ...v.toArray()].map(q => +q.toFixed(2)), s: 0.85 });
      Sfx.noise({ type: 'bandpass', freq: 900, sweep: -500, q: 0.7, gain: 0.22, dur: 0.3 });
    }
    if (S.t > 0.65) this.salvo = null;
  },
  /* ---- 2: Red Bind ---- */
  startBind() {
    const r = G3.ray(20, 0.8);
    if (!r.x) { UI.toast('Aim at someone to tie them up.', '', 1600); Sfx.deny(); return; }
    StandCtl.cd.mrb = 12;
    const x = r.x, p = x.pos.clone();
    this.bind = { x, t: 0, ph: 'shoot', p, yaw: G3.faceMe(p), acc: 0, burnT: 0 };
    this.rope = this.rope || new MRRope(); this.rope2 = this.rope2 || new MRRope(); this.coils = this.coils || new MRCoils();
    FX.text(Player.pos.clone().add(V3(0, 2.2, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'RED BIND!', '#ff5a2a', 0.42, 1.0);
    Sfx.noise({ type: 'bandpass', freq: 600, sweep: 1400, q: 0.7, gain: 0.25, dur: 0.3 });
    this.tell('bind', 'Red Bind: they are tied up and burning. It snaps with a blast after 3 seconds.');
  },
  tickBind(dt) {
    const B = this.bind; B.t += dt;
    const x = B.x;
    if (!x || x.dead || x.pos.distanceTo(Player.pos) > 26) { this.endBind(false); return; }
    const k = B.ph === 'shoot' ? Math.min(1, B.t / 0.22) : 1, c = G3.chest(x), t = SK.t;
    this.rope.set(this.hand(1), c.clone().add(V3(0, 0.1, 0)), t, k); this.rope2.set(this.hand(-1), c.clone().add(V3(0, -0.35, 0)), t + 1, k);
    if (B.ph === 'shoot') { if (B.t >= 0.22) { B.ph = 'hold'; B.t = 0; Burn.ignite(x, 4); G3.hurt(x, 10, { stun: 0.5 }); Sfx.punch(x.pos); FIRE.burst(c, 0.8, 14); } this.coils.hide(); return; }
    G3.hold(x, B.p, B.yaw, 1.2, 'clench');
    this.coils.set(x, t, Math.min(1, B.t / 0.3));
    if ((B.acc += dt) >= 0.5) { B.acc = 0; G3.hurt(x, 5, { stun: 0.7 }); }
    if ((B.burnT -= dt) <= 0) { B.burnT = 1; Burn.ignite(x, 3); }
    if (B.t >= 3) {
      FIRE.burst(c, 1.6, 30); FX.ring(c, '#ff6a2a', 2, 0.4); G3.hurt(x, 20, { stun: 0.8 }); Burn.ignite(x, 4);
      Sfx.noise({ type: 'lowpass', freq: 480, sweep: -250, q: 0.7, gain: 0.3, dur: 0.45 });
      this.endBind(false);
    }
  },
  endBind(silent) {
    const B = this.bind; this.bind = null;
    if (this.rope) this.rope.hide(); if (this.rope2) this.rope2.hide(); if (this.coils) this.coils.hide();
    if (B && B.x && !B.x.dead && B.ph === 'hold') G3.release(B.x, { stun: silent ? 0.3 : 0.8 });
  },
  /* ---- 3: Life Detector ---- */
  startDetector() {
    StandCtl.cd.mrl = 20; this.det = 12; this.act = 4; this.actT = 0.6;
    Sfx.tone({ freq: 220, to: 440, type: 'triangle', gain: 0.05, dur: 0.5 });
    this.tell('det', 'Life Detector: everything alive within 15 m shows through walls, even the invisible. The arm of the flame cross pointing their way grows. 3 again to put it out.');
  },
  /* ---- 4: Crossfire Hurricane Special ---- */
  startChs() {
    StandCtl.cd.mrx = 45; this.chs = { t: 0, ph: 'charge', act: 5 };
    const g = new THREE.Group(), a = new THREE.Mesh(mrAnkhGeo(), MRA.mat()), b = new THREE.Mesh(mrAnkhGeo(), MRA.mat());
    b.scale.setScalar(0.72); b.position.z = 0.02; g.add(a, b); g.scale.setScalar(0.1); R.scene.add(g); this.big = g;
    FX.text(Player.pos.clone().add(V3(0, 2.6, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'CROSSFIRE HURRICANE SPECIAL!', '#ff8a2a', 0.42, 1.4);
    Sfx.noise({ type: 'lowpass', freq: 260, sweep: 500, q: 0.6, gain: 0.32, dur: 1.0 });
    StandCtl.noise();
  },
  dropBig() { if (this.big) { if (this.big.parent) this.big.parent.remove(this.big); this.big = null; } },
  tickChs(dt) {
    const C = this.chs; C.t += dt;
    const m = StandCtl.model, f = StandCtl.fwd();
    if (C.ph === 'charge') {
      const k = Math.min(1, C.t / 0.75), p = (m ? m.root.position.clone() : Player.pos.clone()).add(V3(0, 3.0, 0));
      if (this.big) { this.big.position.copy(p); this.big.scale.setScalar(0.1 + k * 2.0); this.big.lookAt(p.clone().add(f)); }
      for (let i = 0; i < 3; i++) { const a = rand(0, TAU), q = p.clone().add(V3(Math.cos(a) * 2.2, rand(-1.4, 1.4), Math.sin(a) * 2.2)); FIRE.flame(q, 0.5, p.clone().sub(q).multiplyScalar(2.4), 0.4); }
      if (C.t >= 0.8) {
        C.ph = 'throw'; C.t = 0; C.act = 6;
        const o = this.big ? this.big.position.clone() : p, aim = PSweep.aim(80).p, v = aim.sub(o).normalize().multiplyScalar(26);
        this.dropBig();
        MRA.spawn(o, v, { mine: true, size: 2.1, dmg: 50, split: true, life: 1.2 });
        if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'mra', a: [...o.toArray(), ...v.toArray()].map(q => +q.toFixed(2)), s: 2.1, sp: 1 });
        Sfx.noise({ type: 'bandpass', freq: 500, sweep: 900, q: 0.6, gain: 0.35, dur: 0.6 }); Player.kick -= 0.04;
        this.tell('chs', 'Crossfire Hurricane Special: the giant ankh splits into eight that hunt down everyone nearby.');
      }
      return;
    }
    if (C.t > 0.45) this.chs = null;
  }
};
Object.assign(KITS, { mr: MRK });
if (typeof BORROW !== 'undefined') BORROW.mr = {
  name: 'Crossfire Hurricane',
  start() { const o = R.camera.position.clone().addScaledVector(Player.forward(), 1.0), v = PSweep.aim(70).p.sub(o).normalize().multiplyScalar(30); MRA.spawn(o, v, { mine: true, size: 0.85, dmg: 26 }); if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'mra', a: [...o.toArray(), ...v.toArray()].map(q => +q.toFixed(2)), s: 0.85 }); return { t: 0, act: 1 }; },
  tick(s, dt) { s.t += dt; return s.t > 0.4; }
};

/* ======================= wiring ======================= */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'mr9') return MRM.model(standId, skinId); return mk0(standId, skinId); };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { MRA.update(dt); } catch (e) { console.warn('mred', e); } return r; };
  const clr0 = SK.clear;
  SK.clear = function () { MRK.reset(); return clr0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'mr' && StandCtl.summoned) {
      if (MRK.chs) s = 'CROSSFIRE HURRICANE SPECIAL';
      else if (MRK.bind) s = 'RED BIND';
      else if (MRK.det > 0) s = `LIFE DETECTOR · ${Math.ceil(MRK.det)}s · 3 to put it out`;
    }
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) {
      const d = StandCtl.def();
      if (d && d.kit === 'mr') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  // what others see: my Life Detector and the ropes of my Red Bind
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this);
    if (StandCtl.id === 'mr' && StandCtl.summoned) {
      if (MRK.det > 0) X.mrl = 1;
      if (MRK.bind && MRK.bind.x && !MRK.bind.x.dead) X.mrb = G3.chest(MRK.bind.x).toArray().map(q => +q.toFixed(2));
    }
    return X;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const X = this.X || {}, m = this.stand;
    if (m && m.kind === 'mr') {
      m._det = !!X.mrl;
      const b = X.mrb;
      if (Array.isArray(b) && b.length === 3 && b.every(Number.isFinite) && this.st === 0) {
        if (!this._mrR) this._mrR = [new MRRope(), new MRRope()];
        const tp = V3(b[0], b[1], b[2]), J = m.hum.j;
        J.handL.getWorldPosition(_mrV); this._mrR[0].set(_mrV.clone(), tp.clone().add(V3(0, 0.1, 0)), this.t || 0);
        J.handR.getWorldPosition(_mrV); this._mrR[1].set(_mrV.clone(), tp.clone().add(V3(0, -0.35, 0)), (this.t || 0) + 1);
      } else if (this._mrR) this._mrR.forEach(o => o.hide());
    } else if (this._mrR) this._mrR.forEach(o => o.hide());
    return r;
  };
  const rpd0 = RemotePlayer.prototype.dispose;
  RemotePlayer.prototype.dispose = function () { if (this._mrR) { this._mrR.forEach(o => o.dispose()); this._mrR = null; } return rpd0.apply(this, arguments); };
  if (typeof Coop !== 'undefined') {
    const ofx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'mra' || d.k === 'mrs') {
        if (m.sameTab || !this.live()) return;
        const one = (a, s, sp) => { if (!Array.isArray(a) || a.length < 6 || !a.every(Number.isFinite)) return; const p = V3(a[0], a[1], a[2]); if (p.distanceTo(Player.pos) > 160) return; MRA.spawn(p, V3(a[3], a[4], a[5]).clampLength(0, 40), { mine: false, size: clamp(+s || 0.85, 0.3, 2.4), split: !!sp, life: sp ? 1.2 : 3, hp: a.length >= 9 ? V3(a[6], a[7], a[8]) : null }); };
        if (d.k === 'mra') one(d.a, d.s, d.sp);
        else if (Array.isArray(d.a)) for (const a of d.a.slice(0, 8)) one(a, 0.62, 0);
        return;
      }
      return ofx0.apply(this, arguments);
    };
  }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { MRK.reset(); MRA.clear(); MRDet.update(false); } catch (e) { } return owx0.apply(this, arguments); };
}
