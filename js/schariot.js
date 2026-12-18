'use strict';
/* =====================================================================
   schariot.js: SILVER CHARIOT (Legendary).
   A knight in silver plate: a visored helm with a jewel, spiked round
   pauldrons, segmented arms, legs ending in spikes, and a cup-hilted
   rapier. Under the armour is a slim dark body with a gold ribcage,
   gold rings at the joints, round silver hips, one big pauldron and a
   finned helmet with a blue tube.

   Two modes (4 swaps them; the armour bursts off or flies back on):
     HEAVY (armour on): you take 25% less damage.
     LIGHT (armour off): you move 30% faster, every attack is quicker,
       and it leaves afterimages; but you take 30% more damage.

     M1 Rapier. Thrust, slash, thrust.
     1  Hora Rush. A storm of rapier thrusts. In light mode its
        afterimages surround them and stab from every side.
     2  Sword Launch. The blade fires off the hilt, goes through whoever
        is in the way and ricochets off walls twice, then flies back
        (2 again calls it early). Without it you can only bash with the hilt.
     3  En Garde. A one-second parry: bullets glance off, fireballs and
        emeralds are cut out of the air, and anyone who swings at you up
        close is run through.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.sc = {
  name: 'Silver Chariot', rarity: 'legendary', pal: ['#c9ced6', '#2b3550', '#d8b34a'], feat: 'sc9', kit: 'sc', cry: 'SILVER CHARIOT!', ability: 'Swordsmanship', front: [1, 2, 3, 4, 5, 6, 7, 8],
  desc: "A knight with a rapier. Click to thrust and slash. 1 Hora Rush: a storm of thrusts. 2 Sword Launch: the blade fires off the hilt, goes through people and ricochets off walls, then flies back (2 again calls it). 3 En Garde: a short parry that deflects bullets, cuts fireballs out of the air and runs through anyone who swings at you. 4 takes the armor off or puts it back on. Armor on: you take less damage. Armor off: you're faster, your attacks are quicker and it leaves afterimages, but you take more damage."
};
if (!ARROW_POOL.includes('sc')) ARROW_POOL.push('sc');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.sc = '#9aa6b8';
const _chV = new THREE.Vector3(), _chW = new THREE.Vector3(), _chQ = new THREE.Quaternion(), _chS = new THREE.Vector3();

/* ======================= the model ======================= */
const SCM = {
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.4, metalness: 0.1 }, o || {}));
    return {
      M, pal,
      silver: std(SF.mix(pal[0], '#e6edf5', 0.6), { metalness: 0.42, roughness: 0.24, emissive: '#5d6b7c', emissiveIntensity: 0.22 }),
      silverD: std(SF.dark(pal[0], 0.72), { metalness: 0.5, roughness: 0.3, emissive: '#39424e', emissiveIntensity: 0.2 }),
      body: std(pal[1], { roughness: 0.42, metalness: 0.18 }),
      face: std(SF.dark(pal[1], 0.5), { roughness: 0.35 }),
      gold: std(pal[2], { metalness: 0.82, roughness: 0.26 }),
      tube: std('#3f78d8', { roughness: 0.3, metalness: 0.2 }),
      eye: std('#ffe9a0', { emissive: '#f2c230', emissiveIntensity: 0.85 }),
      gem: std('#1fa58a', { metalness: 0.3, roughness: 0.1, emissive: '#0b6a58', emissiveIntensity: 0.5 }),
      blade: std('#eef2f8', { metalness: 0.95, roughness: 0.12 })
    };
  },
  /* Silver Chariot: a lean dark body under bright plate. A knight's helm with a hard brow, a green jewel and a
     barred faceguard drawn down to points; a broad breastplate over a narrow banded waist; round shoulder shields
     ringed with spikes; gauntlets, tassets, spiked knees and pointed feet; a rapier with a round bell guard. */
  model(standId, skinId) {
    const X = this.mats(standId, skinId);
    const hum = new Humanoid({
      skin: X.pal[1], skinMat: X.body, shirtMat: X.body, pantsMat: X.body, shoeMat: X.silver, gloveMat: X.silver, body: 'm',
      height: 1.1, bulk: 0.96, chestW: 1.02, arm: 1.02, leg: 1.04, sleeves: 'none', hair: 'Bald', hiFace: true,
      face: { skin: X.pal[1], eyes: 'Fierce', eyeColor: '#ffd84a', mouth: 'Neutral', hairColor: X.pal[1], browColor: X.pal[1] }
    });
    const J = hum.j, d = hum.dim, r = hum.headR, A = hum.accGroup, W = d.tw, sp = J.spine, E = Buff.E;
    const armor = [], light = [];
    const ar = o => { armor.push(o); return o; }, li = o => { light.push(o); return o; };
    Buff.noEars(hum);
    const { fz } = Buff.body(hum, { mat: X.body, line: X.face, waist: 0.6, chest: 1.0, k: 0.92 });
    const ring = (par, mat, R0, tube, x, y, z, ax = Math.PI / 2, ay = 0) => { const t = mesh(new THREE.TorusGeometry(R0, tube, 8, 30), mat, par, x, y, z); t.rotation.set(ax, ay, 0); return t; };
    /* ---- the helm (always on) ---- */
    hum.headMesh.material = X.silver;
    { const f = mesh(new THREE.SphereGeometry(r * 1.015, 28, 10, Math.PI / 2 - 0.85, 1.7, 0.34 * Math.PI, 0.34 * Math.PI), X.face, A); void f; }
    for (const s of [-1, 1]) {
      const e = mesh(new THREE.SphereGeometry(1, 14, 10), X.eye, A, s * 0.3 * r, 0.1 * r, 0.93 * r); e.scale.set(0.19 * r, 0.085 * r, 0.07 * r); e.rotation.z = s * 0.26;
      const p = mesh(new THREE.SphereGeometry(1, 8, 6), X.face, A, s * 0.27 * r, 0.095 * r, 1.0 * r); p.scale.setScalar(0.032 * r);
    }
    // without the armour: a fin over the crown and a blue tube from the back of the head
    const fin = li(mesh(new THREE.BoxGeometry(0.012, r * 0.42, r * 1.05), X.silver, A, 0, r * 0.98, -r * 0.08)); fin.rotation.x = 0.18;
    const tc = new THREE.CatmullRomCurve3([V3(0, r * 0.35, -r * 0.92), V3(0, -r * 0.2, -r * 1.35), V3(0, -r * 0.95, -r * 1.2), V3(0, -r * 1.5, -r * 0.7)]);
    li(mesh(new THREE.TubeGeometry(tc, 16, 0.016, 8, false), X.tube, A));
    // with it: a ridged dome, a browplate that dips between the eyes, the jewel, bars down to points
    ar(mesh(new THREE.SphereGeometry(r * 1.09, 30, 12, 0, TAU, 0, Math.PI * 0.42), X.silver, A));
    ar(mesh(new THREE.SphereGeometry(r * 1.1, 30, 14, Math.PI / 2 + 0.95, TAU - 1.9, 0.36 * Math.PI, 0.46 * Math.PI), X.silver, A));
    ar(Buff.plate(A, X.silver, [[-1.0 * r, 0.62 * r], [-0.5 * r, 0.82 * r], [0, 0.9 * r], [0.5 * r, 0.82 * r], [1.0 * r, 0.62 * r], [0.92 * r, 0.3 * r], [0.42 * r, 0.24 * r], [0.1 * r, 0.04 * r], [0, -0.22 * r], [-0.1 * r, 0.04 * r], [-0.42 * r, 0.24 * r], [-0.92 * r, 0.3 * r]], 0.1 * r, 0, 0, 0.98 * r)).rotation.x = -0.1;
    for (let i = -2; i <= 2; i++) { const a = i * 0.27, b = ar(Buff.plate(A, X.silver, [[-0.1 * r, 0.02 * r], [0.1 * r, 0.02 * r], [0.085 * r, -0.5 * r], [0, (-0.86 + Math.abs(i) * 0.06) * r], [-0.085 * r, -0.5 * r]], 0.07 * r, Math.sin(a) * 1.04 * r, -0.14 * r, Math.cos(a) * 1.02 * r)); b.rotation.set(0.1, a, 0, 'YXZ'); }
    for (const s of [-1, 1]) {
      ar(Buff.plate(A, X.silver, [[-0.3 * r, 0.5 * r], [0.3 * r, 0.36 * r], [0.3 * r, -0.4 * r], [0.04 * r, -0.98 * r], [-0.24 * r, -0.34 * r]].map(p => [p[0] * s, p[1]]), 0.08 * r, s * 0.86 * r, -0.1 * r, 0.56 * r)).rotation.y = s * 1.05;
      const w = ar(Buff.plate(A, X.silverD, [[0, -0.08 * r], [0.42 * r, 0.3 * r], [0.56 * r, 0.86 * r], [0.26 * r, 0.52 * r], [0, 0.22 * r]].map(p => [p[0], p[1]]), 0.06 * r, s * 1.02 * r, 0.16 * r, -0.05 * r)); w.rotation.y = s > 0 ? 0.5 : Math.PI - 0.5;
    }
    for (const x of [-0.2, 0, 0.2]) { const c = ar(mesh(new THREE.TorusGeometry(r * 1.09, r * (x ? 0.028 : 0.05), 6, 26, Math.PI * 0.86), X.silver, A, x * r, 0.02 * r, 0)); c.rotation.set(0, Math.PI / 2, 0.14); }
    ar(mesh(new THREE.SphereGeometry(r * 0.12, 16, 12), X.gem, A, 0, r * 0.56, r * 1.0)).scale.set(1, 1.35, 0.7); ar(ring(A, X.silverD, r * 0.14, r * 0.03, 0, r * 0.56, r * 1.0, 0)).scale.y = 1.3;
    ar(mesh(new THREE.CylinderGeometry(0.082 * d.sq, 0.1 * d.sq, 0.07, 22), X.silverD, J.neck, 0, 0.0, 0));
    /* ---- without the armour: gold ribs, gold rings round the joints, one big pauldron ---- */
    li(mesh(new THREE.BoxGeometry(0.014, 0.16, 0.012), X.gold, sp, 0, hum.spineY(0.72), fz(0, hum.spineY(0.72)) + 0.006));
    for (const py of [0.58, 0.66, 0.74, 0.82]) for (const s of [-1, 1]) { const rb = li(mesh(roundedBox(0.085, 0.012, 0.014, 0.005), X.gold, sp, s * 0.052, hum.spineY(py), fz(0.052, hum.spineY(py)) + 0.004)); rb.rotation.set(0, s * 0.3, s * -0.38); }
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R';
      li(ring(J['el' + k], X.gold, d.fr * 1.25, 0.011, 0, -d.fa * 0.9, 0)); li(ring(J['hip' + k], X.gold, d.tr * 1.3, 0.013, 0, -d.thigh * 0.5, 0)); li(ring(J['knee' + k], X.gold, d.sr * 1.35, 0.012, 0, -0.01, 0));
      li(mesh(new THREE.SphereGeometry(0.08, 16, 12), X.silver, J.hips, s * d.pw * 0.55, -0.03, 0)).scale.set(1, 0.9, 1.05);
    }
    li(mesh(new THREE.SphereGeometry(0.115, 18, 12), X.silver, J.shR, -0.02, 0.025, 0)).scale.set(1, 0.85, 1.05);
    /* ---- the breastplate: two swelling halves meeting at a ridge, then three bands down to the waist ---- */
    for (const s of [1, -1]) {
      ar(E(sp, X.silver, s * 0.4 * W, hum.spineY(0.75), fz(0.4 * W, hum.spineY(0.75)) - 0.045, 0.53 * W, 0.17 * d.L, 0.075, -0.08, s * 0.24, s * 0.1));
      ar(E(sp, X.silver, s * 0.4 * W, hum.spineY(0.74), -hum.surfZ(0.74, 0.4 * W) + 0.015, 0.56 * W, 0.2 * d.L, 0.062, 0, 0, -s * 0.12));
      ar(E(sp, X.silver, s * 0.72 * W, hum.spineY(0.66), 0, 0.3 * W, 0.17 * d.L, 0.42 * W));
      ar(Buff.plate(sp, X.silverD, [[0, 0.02], [0.1, 0.055], [0.085, 0.018], [0.02, -0.02]].map(p => [p[0] * s, p[1]]), 0.012, s * 0.04, hum.spineY(0.9), fz(0.3 * W, hum.spineY(0.84)) + 0.02)).rotation.x = -0.35;
    }
    ar(mesh(new THREE.BoxGeometry(0.016, 0.17, 0.03), X.silver, sp, 0, hum.spineY(0.74), fz(0.02, hum.spineY(0.74)) + 0.016));
    for (const [i, py] of [0.53, 0.42, 0.31].entries()) { const R0 = profR(hum.prof, py) * W * 1.1 + 0.006; const b = ar(mesh(new THREE.CylinderGeometry(R0 * 1.05, R0 * 0.97, 0.062, 30), X.silver, sp, 0, hum.spineY(py), 0)); b.scale.z = hum.torsoZ * 1.3; const e = ar(ring(sp, X.silverD, R0 * 1.0, 0.006, 0, hum.spineY(py) - 0.032, 0)); e.scale.y = hum.torsoZ * 1.3; void i; }
    { const b = ar(mesh(new THREE.CylinderGeometry(0.56, 0.6, 0.06, 30), X.silver, J.hips, 0, 0.07, 0)); b.scale.set(d.pw, 1, d.pd * 1.12); ar(mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.02, 20).rotateX(Math.PI / 2), X.silverD, J.hips, 0, 0.07, d.pd * 0.66)); }
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', sh = J['sh' + k], el = J['el' + k], hip = J['hip' + k], kn = J['knee' + k], ft = J['foot' + k];
      // the round shoulder shield: a dished ring round a ball, five spikes off its rim
      const pg = grp(sh, s * d.ur * 0.9, d.ur * 0.4, 0); pg.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(s * 0.86, 0.5, 0.12).normalize());
      ar(mesh(new THREE.CylinderGeometry(0.1, 0.135, 0.05, 32), X.silver, pg, 0, 0, 0)); ar(ring(pg, X.silver, 0.113, 0.021, 0, 0.02, 0)); ar(ring(pg, X.silverD, 0.075, 0.008, 0, 0.032, 0)); ar(mesh(new THREE.SphereGeometry(0.062, 20, 12), X.silver, pg, 0, 0.024, 0)).scale.y = 0.75;
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, c = ar(mesh(new THREE.ConeGeometry(0.02, 0.1, 8), X.silver, pg, Math.sin(a) * 0.168, 0.018, Math.cos(a) * 0.168)); c.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(Math.sin(a), 0.12, Math.cos(a)).normalize()); }
      ar(mesh(new THREE.CylinderGeometry(d.ur * 1.3, d.ur * 1.16, d.ua * 0.4, 18), X.silver, sh, 0, -d.ua * 0.62, 0));
      ar(mesh(new THREE.SphereGeometry(d.fr * 1.65, 16, 12), X.silver, el, 0, 0, -0.004));
      ar(mesh(new THREE.ConeGeometry(0.018, 0.1, 8), X.silver, el, 0, 0, -d.fr * 1.6 - 0.03)).rotation.x = -Math.PI / 2;
      ar(mesh(new THREE.CylinderGeometry(d.fr * 1.28, d.fr * 1.62, d.fa * 0.36, 20), X.silver, el, 0, -d.fa * 0.74, 0)); ar(ring(el, X.silverD, d.fr * 1.6, 0.008, 0, -d.fa * 0.91, 0)); ar(mesh(new THREE.CylinderGeometry(d.fr * 1.55, d.fr * 1.26, d.fa * 0.34, 20), X.silver, el, 0, -d.fa * 0.34, 0));
      // tassets, thigh plates, spiked knees, greaves, pointed sabatons
      const ts = ar(Buff.plate(J.hips, X.silver, [[-0.075, 0.07], [0.075, 0.07], [0.085, -0.06], [0.02 * s, -0.14], [-0.085, -0.06]], 0.022, s * d.pw * 0.34, -0.02, d.pd * 0.52)); ts.rotation.set(-0.2, s * 0.45, 0);
      ar(mesh(new THREE.CylinderGeometry(d.tr * 1.36, d.tr * 1.16, d.thigh * 0.46, 22), X.silver, hip, 0, -d.thigh * 0.52, 0.004)); ar(ring(hip, X.silverD, d.tr * 1.36, 0.008, 0, -d.thigh * 0.3, 0.004));
      ar(mesh(new THREE.SphereGeometry(d.sr * 1.62, 18, 12), X.silver, kn, 0, 0.005, 0.014));
      ar(mesh(new THREE.ConeGeometry(0.024, 0.12, 8), X.silver, kn, 0, 0.02, d.sr * 1.62 + 0.05)).rotation.x = Math.PI / 2 - 0.35;
      ar(mesh(new THREE.CylinderGeometry(d.sr * 1.5, d.sr * 1.02, d.shin * 0.74, 20), X.silver, kn, 0, -d.shin * 0.5, -0.006)); ar(mesh(new THREE.BoxGeometry(0.012, d.shin * 0.66, 0.02), X.silver, kn, 0, -d.shin * 0.48, d.sr * 1.24)).rotation.x = 0.07;
      const sab = ar(mesh(new THREE.ConeGeometry(0.05, 0.28, 12), X.silver, ft, 0, -0.035, 0.14)); sab.rotation.x = Math.PI / 2; sab.scale.z = 0.8;
      ar(mesh(new THREE.ConeGeometry(0.02, 0.09, 8), X.silver, ft, 0, 0.0, -0.09)).rotation.x = -Math.PI / 2;
    }
    // the rapier, in the right hand along the arm: pommel, grip, a cup hilt, quillons, the blade
    const hand = J.handR, sw = grp(hand, 0, -0.02, 0.015);
    mesh(new THREE.SphereGeometry(0.018, 10, 8), X.gold, sw, 0, 0.05, 0);
    mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.09, 8), X.face, sw, 0, 0.0, 0);
    const cup = mesh(new THREE.SphereGeometry(0.074, 24, 10, 0, TAU, 0, Math.PI / 2), X.silver, sw, 0, -0.075, 0); cup.rotation.x = Math.PI; cup.material = X.silver;
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), X.gold, sw, 0, -0.08, 0).rotation.z = Math.PI / 2;
    const bg = new THREE.CylinderGeometry(0.0035, 0.009, 0.95, 6); bg.translate(0, -0.475 - 0.085, 0);
    const blade = mesh(bg, X.blade, sw);
    hum.root.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
    for (const o of light) o.visible = false;
    const root = new THREE.Group(); root.add(hum.root);
    return { root, hum, j: J, X, armor, light, blade, sword: sw, armorOn: true, _armT: 0, kit: 'sc', kind: 'sc', side: 1, preview: { s: 0.66, y: 0.05 }, idle(t, dt) { SCM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* the armour comes off (it bursts away and clatters down) or flies back on */
  setArmor(m, on, anim) {
    if (!m || m.armorOn === on) return;
    m.armorOn = on;
    for (const o of m.light) o.visible = !on;
    m.root.updateMatrixWorld(true);
    const c0 = m.root.position.clone().add(V3(0, 1, 0));
    if (!on) {
      for (const o of m.armor) {
        o.visible = false;
        if (!anim || !m.root.visible) continue;
        o.getWorldPosition(_chV); o.getWorldQuaternion(_chQ); o.getWorldScale(_chS);
        const c = new THREE.Mesh(o.geometry, o.material), sc = _chS.clone(); c.position.copy(_chV); c.quaternion.copy(_chQ); c.scale.copy(sc); c.castShadow = true;
        const v = _chV.clone().sub(c0); v.y = 0; if (v.lengthSq() < 1e-4) v.set(rand(-1, 1), 0, rand(-1, 1)); v.normalize().multiplyScalar(rand(2.5, 5.5)); v.y = rand(2.5, 5.5);
        const w = V3(rand(-9, 9), rand(-9, 9), rand(-9, 9)), fy = floorUnder(_chV.clone().add(V3(0, 0.5, 0)));
        let bounced = 0;
        FX.add(c, 1.3, (e, dt) => {
          v.y -= 15 * dt; c.position.addScaledVector(v, dt); c.rotation.x += w.x * dt; c.rotation.y += w.y * dt; c.rotation.z += w.z * dt;
          if (Number.isFinite(fy) && c.position.y < fy + 0.04 && v.y < 0) { c.position.y = fy + 0.04; v.y *= -0.32; v.x *= 0.55; v.z *= 0.55; w.multiplyScalar(0.5); if (!bounced++ && Math.random() < 0.25) Sfx.ric(c.position); }
          if (e.t > 0.9) c.scale.copy(sc).multiplyScalar(Math.max(0.01, 1 - (e.t - 0.9) / 0.4));
        });
      }
      m._armT = 0;
    } else {
      m._armT = anim && m.root.visible ? 0.34 : 0;
      for (const o of m.armor) {
        o.visible = !m._armT;
        if (!m._armT) continue;
        o.getWorldPosition(_chV); o.getWorldQuaternion(_chQ); o.getWorldScale(_chS);
        const c = new THREE.Mesh(o.geometry, o.material), sc = _chS.clone(), q1 = _chQ.clone();
        const off = _chV.clone().sub(c0); off.y = 0; if (off.lengthSq() < 1e-4) off.set(rand(-1, 1), 0, rand(-1, 1)); off.normalize().multiplyScalar(rand(1.4, 2.4)); off.y = rand(-0.4, 1.4);
        const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(-3, 3), rand(-3, 3), rand(-3, 3)));
        c.scale.copy(sc); c.castShadow = true;
        FX.add(c, 0.34, (e) => {
          const k = smooth(Math.min(1, e.t / 0.32)); o.getWorldPosition(_chW);
          c.position.copy(_chW).addScaledVector(off, 1 - k); c.quaternion.slerpQuaternions(q0, q1, k); c.scale.copy(sc);
        });
      }
    }
  },
  /* 0 en garde · 1 thrust · 2 Hora Rush · 3 slash · 4 parry · 5 launch the blade · 6 armour bursting off · 7 armour flying on · 8 catch the blade */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    let P, rate = 16;
    const stance = { hipR: [-0.48, 0, -0.04], kneeR: [0.38], hipL: [0.32, 0, 0.16], kneeL: [0.42], footL: [0, 0.5, 0] };
    switch (act) {
      case 1: P = { spine: [0.16, -0.5, 0], head: [-0.06, 0.42, 0], shR: [-1.62, 0, 0.05], elR: [-0.02], handR: [0.02, 0, 0], shL: [0.25, 0, 0.85], elL: [-0.8], hipR: [-0.85, 0, 0], kneeR: [0.75], hipL: [0.5, 0, 0.12], kneeL: [0.12] }; rate = 34; break;
      case 2: { const w = Math.sin(t * 58); P = { spine: [0.14, -0.42 + Math.sin(t * 23) * 0.08, 0], head: [-0.05, 0.36, 0], shR: [-1.52 + w * 0.12 + Math.sin(t * 31) * 0.1, Math.sin(t * 41) * 0.18, 0.05], elR: [-0.32 - w * 0.3], handR: [0.05, 0, 0], shL: [0.25, 0, 0.85], elL: [-0.8], hipR: [-0.7, 0, 0], kneeR: [0.6], hipL: [0.45, 0, 0.12], kneeL: [0.2] }; rate = 44; break; }
      case 3: P = Object.assign({ spine: [0.1, 0.42, 0], head: [-0.05, -0.3, 0], shR: [-1.38, 0, 0.62], elR: [-0.22], handR: [0, 0.3, 0], shL: [0.1, 0, 0.7], elL: [-0.9] }, stance); rate = 30; break;
      case 4: P = Object.assign({ spine: [-0.04, -0.25, 0], head: [0, 0.28, 0], shR: [-1.05, 0, 0.32], elR: [-1.25, 0.25, 0], handR: [0.8, 0, 0], shL: [-0.25, 0, 0.9], elL: [-1.3] }, stance); rate = 30; break;
      case 5: P = { spine: [0.22, -0.4, 0], head: [-0.1, 0.34, 0], shR: [-1.6, 0, 0], elR: [0], handR: [0, 0, 0], shL: [0.3, 0, 0.9], elL: [-0.6], hipR: [-0.9, 0, 0], kneeR: [0.8], hipL: [0.5, 0, 0.1], kneeL: [0.1] }; rate = 30; break;
      case 6: P = { spine: [-0.32, 0, 0], head: [-0.32, 0, 0], shL: [-0.25, 0, 1.45], elL: [-0.2], shR: [-0.25, 0, -1.45], elR: [-0.2], hipL: [-0.1, 0, 0.22], kneeL: [0.2], hipR: [-0.1, 0, -0.22], kneeR: [0.2] }; rate = 22; break;
      case 7: P = { spine: [0.18, 0, 0], head: [0.15, 0, 0], shL: [-1.3, 0, -0.62], elL: [-1.3], shR: [-1.3, 0, 0.62], elR: [-1.3], hipL: [-0.2, 0, 0.1], kneeL: [0.4], hipR: [-0.2, 0, -0.1], kneeR: [0.4] }; rate = 22; break;
      case 8: P = Object.assign({ spine: [-0.15, -0.1, 0], head: [-0.3, 0, 0], shR: [-2.5, 0, 0.1], elR: [-0.25], shL: [-0.2, 0, 0.6], elL: [-0.9] }, stance); rate = 26; break;
      default: P = Object.assign({ spine: [0.05, -0.32, 0], head: [0, 0.32 + Math.sin(t * 0.7) * 0.1, 0], shR: [-0.92, 0, 0.12], elR: [-0.72, 0, 0], handR: [0.15 + Math.sin(t * 1.3) * 0.06, 0, 0], shL: [-0.18, 0, 0.92], elL: [-1.55] }, stance);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
    m.blade.visible = !m._bladeOut;
    if (m._armT > 0) { m._armT -= dt; if (m._armT <= 0) { m._armT = 0; if (m.armorOn) for (const o of m.armor) o.visible = true; } }
  },
  /* ---- afterimages (light mode): see-through copies of it trailing its moves ---- */
  ghostSet: new Set(),
  ghosts(m) {
    if (m._gh) return m._gh;
    const A = []; m.hum.root.traverse(o => A.push(o));
    const idx = Object.values(m.j).map(o => A.indexOf(o)).filter(i => i >= 0);
    const G = { list: [], idx, hist: [], clock: 0, fade: 0, n: 4 };
    for (let g = 0; g < G.n; g++) {
      const cl = m.hum.root.clone(true), B = []; cl.traverse(o => B.push(o));
      const mat = new THREE.MeshBasicMaterial({ color: '#c4d2ff', transparent: true, opacity: 0, depthWrite: false });
      B.forEach((o, i) => {
        if (!o.isMesh) return;
        o.material = mat; o.castShadow = false;
        o.geometry.computeBoundingSphere();
        const src = A[i], small = o.geometry.boundingSphere && o.geometry.boundingSphere.radius < 0.035;
        o.visible = !small && !m.armor.includes(src) && src !== m.blade.parent && (m.light.includes(src) || src.visible || src === m.blade);
      });
      const wrap = new THREE.Group(); wrap.add(cl); wrap.visible = false; R.scene.add(wrap);
      G.list.push({ wrap, nodes: idx.map(i => B[i]), mat });
    }
    m._gh = G; this.ghostSet.add(m);
    return G;
  },
  /* mode: 'trail' (they follow it a little behind) or 'rush' (they surround what it's stabbing) */
  ghostTick(m, dt, on, mode) {
    if (!m || !m.hum) return;
    if (!on && !m._gh) return;
    const G = this.ghosts(m), live = m.root.parent && m.root.visible && m.root.scale.x > 0.5;
    G.clock += dt;
    // remember where it was and how it stood
    const q = new Float32Array(G.idx.length * 4), A = m._ghA || (m._ghA = (() => { const L = []; m.hum.root.traverse(o => L.push(o)); return G.idx.map(i => L[i]); })());
    A.forEach((o, i) => { q[i * 4] = o.quaternion.x; q[i * 4 + 1] = o.quaternion.y; q[i * 4 + 2] = o.quaternion.z; q[i * 4 + 3] = o.quaternion.w; });
    const last = G.hist[G.hist.length - 1], spd = last ? m.root.position.distanceTo(last.p) / Math.max(dt, 1e-3) : 0;
    G.hist.push({ t: G.clock, p: m.root.position.clone(), ry: m.root.rotation.y, s: m.root.scale.x, q, hy: m.hum.root.position.y });
    while (G.hist.length > 24) G.hist.shift();
    const want = on && live && (mode === 'rush' || spd > 2.2 || m._ghAct) ? 1 : 0;
    G.fade = damp(G.fade, want, want ? 14 : 7, dt);
    const show = G.fade > 0.02;
    G.list.forEach((g, gi) => {
      g.wrap.visible = show;
      if (!show) return;
      const delay = mode === 'rush' ? 0.02 + gi * 0.035 : (gi + 1) * 0.05;
      let S = G.hist[0];
      for (let i = G.hist.length - 1; i >= 0; i--) if (G.hist[i].t <= G.clock - delay) { S = G.hist[i]; break; }
      g.nodes.forEach((o, i) => o.quaternion.set(S.q[i * 4], S.q[i * 4 + 1], S.q[i * 4 + 2], S.q[i * 4 + 3]));
      g.wrap.children[0].position.y = S.hy;
      if (mode === 'rush') {
        const ry = m.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), tgt = m.root.position.clone().addScaledVector(f, 1.25);
        const ang = [-1.15, 1.15, -2.1, 2.1][gi], dir = f.clone().applyAxisAngle(V3(0, 1, 0), ang);
        g.wrap.position.copy(tgt).addScaledVector(dir, -1.2); g.wrap.rotation.y = ry + ang; g.wrap.scale.setScalar(S.s);
        g.mat.opacity = 0.46 * G.fade;
      } else {
        g.wrap.position.copy(S.p); g.wrap.rotation.y = S.ry; g.wrap.scale.setScalar(S.s);
        g.mat.opacity = [0.4, 0.28, 0.18, 0.1][gi] * G.fade;
      }
    });
  },
  dropGhosts(m) {
    const G = m && m._gh; if (!G) return;
    for (const g of G.list) { if (g.wrap.parent) g.wrap.parent.remove(g.wrap); g.mat.dispose(); }
    m._gh = null; m._ghA = null; this.ghostSet.delete(m);
  },
  /* afterimages of models that are gone */
  sweep() { for (const m of [...this.ghostSet]) { if (!m.root.parent) { m._ghGone = (m._ghGone || 0) + 1; if (m._ghGone > 90) this.dropGhosts(m); else if (m._gh) m._gh.list.forEach(g => g.wrap.visible = false); } else m._ghGone = 0; } }
};

/* ======================= the flying blade ======================= */
const SCB = {
  geo: null, mat: null,
  mesh() {
    if (!this.geo) { this.geo = new THREE.CylinderGeometry(0.0035, 0.009, 0.95, 6); this.geo.rotateX(Math.PI / 2); this.mat = new THREE.MeshStandardMaterial({ color: '#eef2f8', metalness: 0.95, roughness: 0.12, emissive: '#5a6a8a', emissiveIntensity: 0.25 }); }
    const g = new THREE.Group(), b = new THREE.Mesh(this.geo, this.mat); g.add(b);
    const tr = new THREE.Mesh(FX.geo.tracer, FX.mat('#dfe8ff', true)); tr.scale.set(1.4, 1.4, 1.6); tr.position.z = -1.1; g.add(tr); g.userData.tr = tr;
    R.scene.add(g); return g;
  }
};

/* ======================= the kit ======================= */
const SCK = {
  act: 0, actT: 0, side: 1, combo: 0, light: false, rush: null, parry: null, arm: null, blade: null, told: {}, ripT: 0,
  keys: [['M1', 'Rapier'], ['1', 'Hora Rush'], ['2', 'Sword Launch'], ['3', 'En Garde'], ['4', 'Armor Off / On'], ['R', 'Return']],
  ckeys: [],
  reset() {
    this.rush = null; this.parry = null; this.arm = null; this.act = 0; this.actT = 0;
    if (this.blade) this.catchBlade(true);
  },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const L = this.light;
    return [
      ['M1', this.blade ? 'Hilt Bash (blade is out)' : 'Rapier', cd.scm, L ? 0.26 : 0.42],
      ['1', 'Hora Rush', this.rush ? 0 : cd.scr, L ? 6 : 8],
      ['2', this.blade ? 'Sword Launch · 2 to call it back' : 'Sword Launch', this.blade ? 0 : cd.scl, 6],
      ['3', 'En Garde', this.parry ? 0 : cd.scp, 6],
      ['4', L ? 'Armor On (now light: fast, fragile)' : 'Armor Off (now heavy: tough)', cd.sca, 5]];
  },
  busy() { return !!(this.rush || this.parry || this.arm); },
  tell(k, s, ms = 3200) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.scm || 0) <= 0 && !this.busy()) this.attack();
    if (Input.pressed('Ability1')) { if (this.blade) { UI.toast('Your blade is out. Press 2 to call it back.', '', 1600); Sfx.deny(); } else if (!this.busy() && (cd.scr || 0) <= 0) this.startRush(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (this.blade) this.recall(); else if (!this.busy() && (cd.scl || 0) <= 0) this.launch(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (!this.parry && !this.arm && (cd.scp || 0) <= 0) this.startParry(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && (cd.sca || 0) <= 0) this.toggleArmor(); else Sfx.deny(); }
  },
  tick(dt) {
    if (this.rush) this.tickRush(dt);
    if (this.parry) this.tickParry(dt);
    if (this.arm) { this.arm.t += dt; if (this.arm.t >= 0.5) this.arm = null; }
    StandCtl.act = this.arm ? this.arm.act : this.parry ? 4 : this.rush ? 2 : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.ripT > 0) this.ripT -= dt;
    if (!StandCtl.summoned && (this.busy() || this.blade)) this.reset();
    if (this.blade) this.tickBlade(dt);
    const m = StandCtl.model;
    if (m && m.kind === 'sc') {
      if (m.armorOn === this.light) SCM.setArmor(m, !this.light, false);
      m._bladeOut = !!this.blade;
      m._ghAct = [1, 2, 3, 5].includes(StandCtl.act);
      SCM.ghostTick(m, dt, this.light && StandCtl.summoned && StandCtl.id === 'sc', StandCtl.act === 2 ? 'rush' : 'trail');
    }
  },
  casing() { },
  /* i-frames: the parry and the armour coming off or going on */
  iframes() { return !!(this.parry || this.arm); },
  onDamage(d, from) {
    if (this.parry) { this.deflect(from); return 0; }
    if (this.iframes()) { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; }
    if (!StandCtl.summoned || StandCtl.id !== 'sc') return d;
    return d * (this.light ? 1.3 : 0.75);
  },
  preMove() { },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), sc = Math.min(1, 0.01 + S.t * 6);
    if (standFrontAct('sc', S.act)) { const FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p, 1 - Math.exp(-(this.light ? 30 : 22) * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(sc); return; }
    S.place(1 - Math.exp(-(this.light ? 16 : 10) * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); SCM.pose(m, act, t, dt * (this.light && m === StandCtl.model ? 1.25 : 1)); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, standFrontAct('sc', S.act), S.act, S.t); },
  tip() { const m = StandCtl.model; if (m && m.hum) { m.root.updateMatrixWorld(true); return m.sword.localToWorld(V3(0, -0.9, 0)); } return G3.hand(1).addScaledVector(Player.forward(), 0.8); },
  handPos() { const m = StandCtl.model; if (m && m.hum) { m.hum.j.handR.getWorldPosition(_chV); return _chV.clone(); } return G3.hand(1); },
  /* ---- M1 ---- */
  attack() {
    const L = this.light, f = StandCtl.fwd();
    StandCtl.cd.scm = L ? 0.26 : 0.42;
    if (this.blade) {
      this.act = 1; this.actT = 0.2;
      const xs = G3.cone(2.6, 0.6).slice(0, 1);
      for (const x of xs) { G3.hurt(x, 8, { stun: 0.25, dir: f.clone(), force: 3 }); Sfx.punch(x.pos); }
      Sfx.whoosh(); StandCtl.noise(); return;
    }
    const c = this.combo = (this.combo + 1) % 3, slash = c === 1;
    this.act = slash ? 3 : 1; this.actT = L ? 0.18 : 0.26;
    const xs = G3.cone(3.7, slash ? 0.35 : 0.7).slice(0, slash ? 3 : 1), dmg = L ? 12 : 16;
    for (const x of xs) {
      G3.hurt(x, dmg, { stun: 0.3, dir: f.clone(), force: slash ? 2 : 3.5 });
      FX.particles(G3.chest(x), 4, FX.geo.spark, FX.mat('#e8eeff', true), 3, 0.18, 3); FX.blood && FX.blood(G3.chest(x), f.clone(), 3);
      Sfx.noise({ type: 'highpass', freq: 3000, sweep: -1500, q: 1, gain: 0.12 * Sfx.distGain(x.pos), dur: 0.08 });
    }
    this.streak(slash);
    Sfx.noise({ type: 'bandpass', freq: 2600, sweep: 1600, q: 1.4, gain: 0.16, dur: 0.12 });
    if (xs.length) Player.kick -= 0.01;
    StandCtl.noise();
  },
  /* a thin flash of steel where the rapier went */
  streak(slash, spread = 0) {
    const f = StandCtl.fwd(), rt = SK.right(f), o = (StandCtl.model ? StandCtl.model.root.position.clone() : Player.pos.clone()).add(V3(0, 1.25, 0)).addScaledVector(f, 0.4);
    o.addScaledVector(rt, rand(-spread, spread)).add(V3(0, rand(-spread, spread) * 0.6, 0));
    const m = new THREE.Mesh(FX.geo.tracer, FX.mat(this.light ? '#cfdcff' : '#f2f5ff', true));
    if (slash) { m.position.copy(o).addScaledVector(f, 0.9); m.lookAt(m.position.clone().add(rt)); m.scale.set(1.3, 1.3, 1.5); }
    else { m.position.copy(o).addScaledVector(f, 1.0); m.lookAt(m.position.clone().add(f)); m.scale.set(1, 1, 1.6); }
    FX.add(m, 0.07);
  },
  /* ---- 1: Hora Rush ---- */
  startRush() {
    const L = this.light;
    StandCtl.cd.scr = L ? 6 : 8; this.rush = { t: 0, hit: 0, txt: 0, st: 0, dur: L ? 1.5 : 1.8 };
    if (L) this.tell('rushL', 'Light mode: its afterimages surround them and stab from every side.', 2600);
    StandCtl.noise();
  },
  tickRush(dt) {
    const R0 = this.rush, L = this.light; R0.t += dt;
    const f = StandCtl.fwd();
    if ((R0.st -= dt) <= 0) { R0.st = L ? 0.022 : 0.035; this.streak(false, 0.45); }
    if ((R0.hit -= dt) <= 0) {
      R0.hit = L ? 0.06 : 0.09;
      const xs = G3.cone(3.9, 0.5).slice(0, 3);
      for (const x of xs) { G3.hurt(x, L ? 3.5 : 4, { stun: 0.35, dir: f.clone(), force: 0.5 }); if (Math.random() < 0.4) FX.particles(G3.chest(x), 2, FX.geo.spark, FX.mat('#e8eeff', true), 3, 0.15, 3); }
      if (xs.length && Math.random() < 0.5) Sfx.punch(xs[0].pos);
      Sfx.noise({ type: 'highpass', freq: 2800, sweep: -1200, q: 1, gain: 0.08, dur: 0.05 });
    }
    if ((R0.txt -= dt) <= 0) { R0.txt = 0.28; FX.text(Player.pos.clone().add(V3(rand(-0.6, 0.6), 1.9 + rand(0, 0.6), 0)).addScaledVector(f, 1.8), 'HORA', '#dfe6ff', 0.3, 0.6); }
    if (R0.t >= R0.dur) {
      for (const x of G3.cone(4.2, 0.5).slice(0, 3)) { G3.hurt(x, 14, { stun: 0.7, dir: f.clone(), force: 9 }); Sfx.punch(x.pos); }
      FX.text(Player.pos.clone().add(V3(0, 2.3, 0)).addScaledVector(f, 1.8), 'HORA HORA HORA!', '#ffffff', 0.38, 0.9);
      this.rush = null; this.act = 1; this.actT = 0.25;
    }
  },
  /* ---- 2: Sword Launch ---- */
  launch() {
    StandCtl.cd.scl = 6; this.act = 5; this.actT = 0.3;
    const o = this.tip(), aim = PSweep.aim(90).p, v = aim.sub(o).normalize().multiplyScalar(60);
    if (v.lengthSq() < 1) v.copy(StandCtl.fwd()).multiplyScalar(60);
    this.blade = { p: o.clone(), v, t: 0, ph: 'fly', bounces: 0, hit: new Set(), back: new Set(), g: SCB.mesh(), stick: 0, dist: 0 };
    this.blade.g.position.copy(o); this.blade.g.lookAt(o.clone().add(v));
    Sfx.noise({ type: 'bandpass', freq: 1800, sweep: 2200, q: 1.2, gain: 0.25, dur: 0.18 }); Sfx.tone({ freq: 900, to: 300, type: 'square', gain: 0.03, dur: 0.08 });
    this.tell('blade', 'Sword Launch: it goes through people and ricochets off walls, then flies back. Press 2 to call it early.', 3000);
    StandCtl.noise();
  },
  recall() { const B = this.blade; if (!B || B.ph === 'back') return; B.ph = 'back'; B.t = 0; Sfx.whoosh(); },
  tickBlade(dt) {
    const B = this.blade; B.t += dt;
    const g = B.g, L = this.light;
    if (g.parent !== R.scene) R.scene.add(g);
    if (B.ph === 'stick') { if ((B.stick -= dt) <= 0) { B.ph = 'back'; B.t = 0; } return; }
    if (B.ph === 'back') {
      const to = this.handPos(), d = to.clone().sub(B.p), Ln = d.length();
      if (Ln < 0.7 || B.t > 3) { this.catchBlade(false); return; }
      const sp = Math.min(70, 30 + B.t * 60); B.v.lerp(d.normalize().multiplyScalar(sp), 1 - Math.exp(-10 * dt));
    }
    const len = B.v.length() * dt, dir = B.v.clone().normalize();
    if (B.ph === 'fly') {
      const w = PSweep.world(B.p, dir, len), lim = w ? w.t : len;
      for (let k = 0; k < 4; k++) {
        const b = PSweep.body(B.p, dir, lim, 0.1, B.hit);
        if (!b) break;
        B.hit.add(b.x); G3.hurt(b.x, L ? 40 : 45, { stun: 0.8, dir: dir.clone(), force: 5 });
        FX.particles(b.p, 6, FX.geo.spark, FX.mat('#eef2ff', true), 4, 0.2, 3); if (FX.blood) FX.blood(b.p, dir.clone(), 4); Sfx.punch(b.x.pos);
        FX.text(G3.head(b.x).add(V3(0, 0.35, 0)), 'PIERCED', '#dfe6ff', 0.3, 0.7);
      }
      if (w) {
        B.p.copy(w.p).addScaledVector(w.n, 0.05);
        FX.particles(B.p, 8, FX.geo.spark, FX.mat('#fff0c0', true), 4.5, 0.22, 6); Sfx.ric(B.p); Sfx.tone({ freq: 2400, to: 1400, type: 'triangle', gain: 0.05 * Sfx.distGain(B.p), dur: 0.1 });
        if (B.bounces < 2) { B.bounces++; B.v.addScaledVector(w.n, -2 * B.v.dot(w.n)); B.hit.clear(); if (B.bounces === 1) this.tell('bric', 'Ricochet! The blade bounces off walls twice before it comes back.', 2400); }
        else { B.ph = 'stick'; B.stick = 0.35; g.position.copy(B.p); return; }
      } else B.p.addScaledVector(dir, len);
      B.dist += len;
      if (B.dist > 70 || B.t > 2.4) { B.ph = 'back'; B.t = 0; }
    } else {
      const b = PSweep.body(B.p, dir, len, 0.1, B.back);
      if (b) { B.back.add(b.x); G3.hurt(b.x, 20, { stun: 0.4, dir: dir.clone(), force: 3 }); Sfx.punch(b.x.pos); FX.particles(b.p, 4, FX.geo.spark, FX.mat('#eef2ff', true), 3, 0.18, 3); }
      B.p.addScaledVector(dir, len);
    }
    g.position.copy(B.p); g.lookAt(B.p.clone().add(B.v));
  },
  catchBlade(silent) {
    const B = this.blade; this.blade = null;
    if (B && B.g.parent) B.g.parent.remove(B.g);
    if (!silent) { this.act = 8; this.actT = 0.25; Sfx.tone({ freq: 1800, to: 2600, type: 'triangle', gain: 0.05, dur: 0.08 }); Sfx.noise({ type: 'highpass', freq: 3000, q: 1, gain: 0.08, dur: 0.06 }); }
  },
  /* ---- 3: En Garde ---- */
  startParry() {
    StandCtl.cd.scp = 6; this.parry = { t: 0, n: 0 };
    Sfx.tone({ freq: 1200, to: 1600, type: 'triangle', gain: 0.04, dur: 0.1 });
    this.tell('parry', 'En Garde: for a second, bullets glance off, fireballs are cut down and anyone who swings at you is run through.', 3000);
  },
  tickParry(dt) {
    const P0 = this.parry; P0.t += dt;
    // cut flying fire and emeralds out of the air
    const me = Player.pos.clone().add(V3(0, 1.2, 0));
    if (typeof MRA !== 'undefined') for (let i = MRA.list.length - 1; i >= 0; i--) { const A = MRA.list[i]; if (!A.mine && A.p.distanceTo(me) < 3.2) { FIRE.burst(A.p, 0.6, 10); this.clang(A.p); MRA.kill(i); } }
    if (typeof HGE !== 'undefined') for (let i = HGE.list.length - 1; i >= 0; i--) { const e = HGE.list[i]; if (!e.mine && e.p.distanceTo(me) < 2.6) { this.clang(e.p, true); HGE.list.splice(i, 1); } }
    if (P0.t >= 1.0) this.parry = null;
  },
  clang(p, quiet) {
    FX.particles(p, quiet ? 3 : 7, FX.geo.spark, FX.mat('#fff2c4', true), 4.5, 0.2, 5);
    if (!quiet || Math.random() < 0.4) { Sfx.ric(p); Sfx.tone({ freq: 2200, to: 1500, type: 'triangle', gain: 0.05, dur: 0.09 }); }
    this.act = 4;
  },
  deflect(from) {
    const P0 = this.parry; P0.n++;
    const tip = this.tip();
    if (from && from.distanceTo(Player.pos) < 3.4 && this.ripT <= 0) {
      const x = G3.near(from, 1.6).sort((a, b) => a.pos.distanceToSquared(from) - b.pos.distanceToSquared(from))[0];
      if (x) {
        this.ripT = 0.35;
        const dir = x.pos.clone().sub(Player.pos).setY(0).normalize();
        G3.hurt(x, 30, { stun: 1.0, dir, force: 6 }); Sfx.punch(x.pos); FX.particles(G3.chest(x), 8, FX.geo.spark, FX.mat('#eef2ff', true), 4, 0.22, 3);
        FX.text(G3.head(x).add(V3(0, 0.4, 0)), 'RIPOSTE', '#ffffff', 0.34, 0.8);
        this.act = 1; this.actT = 0.22; this.streak(false);
        return;
      }
    }
    this.clang(tip);
    if (P0.n === 1) FX.text(tip.clone().add(V3(0, 0.3, 0)), 'DEFLECTED', '#fff2c4', 0.3, 0.6);
  },
  /* ---- 4: armour off / on ---- */
  toggleArmor() {
    StandCtl.cd.sca = 5;
    const off = !this.light, m = StandCtl.model;
    this.light = off; this.arm = { t: 0, act: off ? 6 : 7 };
    if (m && m.kind === 'sc') SCM.setArmor(m, !off, true);
    const p = m ? m.root.position.clone().add(V3(0, 1, 0)) : Player.pos.clone().add(V3(0, 1, 0));
    if (off) {
      FX.ring(p.clone().setY(Player.pos.y + 0.08), '#dfe6ff', 3.2, 0.4);
      for (const x of G3.near(p, 3.2)) { const dir = x.pos.clone().sub(p).setY(0); if (dir.lengthSq() < 1e-4) dir.copy(StandCtl.fwd()); G3.hurt(x, 12, { stun: 0.5, dir: dir.normalize(), force: 7 }); }
      Sfx.noise({ type: 'bandpass', freq: 2400, sweep: -1600, q: 0.8, gain: 0.25, dur: 0.35 }); Sfx.noise({ type: 'lowpass', freq: 400, gain: 0.25, dur: 0.25 });
      FX.text(Player.pos.clone().add(V3(0, 2.4, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'ARMOR OFF', '#dfe6ff', 0.4, 1.1);
      this.tell('light', "Armor off: you're 30% faster and attack faster, with afterimages, but you take 30% more damage. 4 puts it back on.", 4000);
    } else {
      Sfx.noise({ type: 'bandpass', freq: 1600, sweep: 900, q: 0.8, gain: 0.2, dur: 0.3 }); Sfx.tone({ freq: 500, to: 1200, type: 'triangle', gain: 0.04, dur: 0.2, delay: 0.25 });
      FX.text(Player.pos.clone().add(V3(0, 2.4, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'ARMOR ON', '#dfe6ff', 0.4, 1.0);
    }
    StandCtl.noise();
  }
};
Object.assign(KITS, { sc: SCK });
if (typeof BORROW !== 'undefined') BORROW.sc = {
  name: 'Hora Rush',
  start() { return { t: 0, hit: 0, act: 2 }; },
  tick(s, dt) {
    s.t += dt;
    if ((s.hit -= dt) <= 0) { s.hit = 0.08; const f = StandCtl.fwd(); for (const x of G3.cone(3.6, 0.55).slice(0, 2)) G3.hurt(x, 4, { stun: 0.3, dir: f.clone(), force: 0.5 }); Sfx.noise({ type: 'highpass', freq: 2800, sweep: -1200, q: 1, gain: 0.08, dur: 0.05 }); }
    return s.t > 0.9;
  }
};

/* ======================= wiring ======================= */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'sc9') return SCM.model(standId, skinId); return mk0(standId, skinId); };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { SCM.sweep(); } catch (e) { console.warn('schariot', e); } return r; };
  // light mode: you move faster
  const pu0 = Player.update;
  Player.update = function (dt) {
    const fast = SCK.light && StandCtl.summoned && StandCtl.id === 'sc';
    const sm = this.speedMul; if (fast) this.speedMul = sm * 1.3;
    try { return pu0.apply(this, arguments); } finally { if (fast && this.speedMul === sm * 1.3) this.speedMul = sm; }
  };
  const clr0 = SK.clear;
  SK.clear = function () { SCK.reset(); return clr0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'sc' && StandCtl.summoned) {
      if (SCK.blade) s = 'BLADE OUT · 2 to call it back';
      else if (SCK.parry) s = 'EN GARDE';
      else if (SCK.light) s = 'ARMOR OFF · faster, but you take more damage';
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
      if (d && d.kit === 'sc') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  // what others see: armour off, and the blade in flight
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this);
    if (StandCtl.id === 'sc' && StandCtl.summoned) {
      if (SCK.light) X.sco = 1;
      if (SCK.blade) X.scb = SCK.blade.p.toArray().map(q => +q.toFixed(2));
    }
    return X;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const X = this.X || {}, m = this.stand;
    if (m && m.kind === 'sc') {
      const lightOn = !!X.sco;
      if (m.armorOn === lightOn) SCM.setArmor(m, !lightOn, this.st === 0);
      const b = X.scb;
      if (Array.isArray(b) && b.length === 3 && b.every(Number.isFinite)) {
        m._bladeOut = true;
        if (!this._scB) { this._scB = SCB.mesh(); this._scB.position.set(b[0], b[1], b[2]); }
        const g = this._scB, to = V3(b[0], b[1], b[2]), prev = g.position.clone();
        if (g.parent !== R.scene) R.scene.add(g);
        g.position.lerp(to, 1 - Math.exp(-18 * dt));
        if (g.position.distanceToSquared(prev) > 1e-5) g.lookAt(g.position.clone().add(g.position.clone().sub(prev)));
      } else { m._bladeOut = false; if (this._scB) { if (this._scB.parent) this._scB.parent.remove(this._scB); this._scB = null; } }
      m._ghAct = [1, 2, 3, 5].includes(this.sa);
      SCM.ghostTick(m, dt, lightOn && this.st === 0, this.sa === 2 ? 'rush' : 'trail');
    } else if (this._scB) { if (this._scB.parent) this._scB.parent.remove(this._scB); this._scB = null; }
    return r;
  };
  const rpd0 = RemotePlayer.prototype.dispose;
  RemotePlayer.prototype.dispose = function () {
    if (this._scB) { if (this._scB.parent) this._scB.parent.remove(this._scB); this._scB = null; }
    if (this.stand && this.stand.kind === 'sc') SCM.dropGhosts(this.stand);
    return rpd0.apply(this, arguments);
  };
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { SCK.reset(); } catch (e) { } return owx0.apply(this, arguments); };
}
