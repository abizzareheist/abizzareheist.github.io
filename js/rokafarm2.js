'use strict';
/* =====================================================================
   rokafarm2.js: a much bigger Roka farm.
     · the east field: the old right wall comes down and the orchard runs
       on past it, 24 plots in all
     · far more room for rokas: the bin goes to 10 levels, and the Roka silo
       multiplies everything the farm can hold, up to 25x
     · new upgrades, each one a thing on the farm you click: sprinklers at
       every tree, beehives, the silo, the Roka press (a better price)
     · higher caps on the old upgrades (workers, speed, baskets, soil,
       night shift, land)
     · Tooru sells his gift at the stall, for more rokas every time
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
Object.assign(Icon.P, {
  rkSilo: [['M6 8.6c0-3 2.7-5.1 6-5.1s6 2.1 6 5.1v11.9H6z', 's'], ['M6 12.2h12M6 16.2h12', 's']],
  rkBee: [['M12 8.4a4 5 0 1 1 0 10 4 5 0 0 1 0-10z', 'f'], ['M11 8.8C9 5.6 5.6 5.2 4.4 7c-.8 1.6 2 3.2 6.2 2.8M13 8.8c2-3.2 5.4-3.6 6.6-1.8.8 1.6-2 3.2-6.2 2.8', 's']],
  rkPress: [['M4.6 20.5h14.8', 's'], ['M7 20.5v-7.6h10v7.6', 's'], ['M12 12.9V3.6M8.4 5.2h7.2', 's']],
  rkDrop: [['M12 3.2c3.4 4.4 5.6 7.6 5.6 10.6a5.6 5.6 0 0 1-11.2 0c0-3 2.2-6.2 5.6-10.6z', 'f']],
  rkGift: [['M4.2 10.2h15.6v10.4H4.2z', 's'], ['M3.2 7h17.6v3.2H3.2z', 's'], ['M12 7v13.6', 's'], ['M12 7c-1.5-3.6-5.6-3.6-5-1 .4 1.4 3 1 5 1zM12 7c1.5-3.6 5.6-3.6 5-1-.4 1.4-3 1-5 1z', 's']]
});

/* ---------------- the numbers ---------------- */
Object.assign(ROKA_UP.work, { max: 23 }); ROKA_UP.speed.max = 10; ROKA_UP.basket.max = 8; ROKA_UP.soil.max = 8;
ROKA_UP.bin.max = 10; ROKA_UP.afk.max = 8; ROKA_UP.land.max = 10;
ROKA_AFK.push(0.4, 0.48, 0.56, 0.65);
Object.assign(ROKA_UP, {
  sprink: { name: 'Sprinklers', icon: 'rkDrop', max: 5, base: 900, mul: 2.2, grp: 'trees' },
  bees: { name: 'Beehives', icon: 'rkBee', max: 5, base: 1500, mul: 2.15, grp: 'hives' },
  silo: { name: 'Roka silo', icon: 'rkSilo', max: 6, base: 1200, mul: 2.45, grp: 'silo' },
  press: { name: 'Roka press', icon: 'rkPress', max: 5, base: 2600, mul: 2.3, grp: 'press' }
});
ROKA_GRP.trees.keys.push('sprink');
ROKA_GRP.bin.keys.push('silo');
ROKA_GRP.bin.blurb = 'Everything picked lands here. It keeps filling, slowly, while you are away. The silo holds a lot more.';
Object.assign(ROKA_GRP, {
  silo: { title: 'Roka silo', icon: 'rkSilo', keys: ['silo', 'bin'], blurb: "Whatever the bin can't fit goes up the chute into the silo. Every level holds a lot more." },
  hives: { title: 'Beehives', icon: 'rkBee', keys: ['bees'], blurb: 'Bees work the roka flowers. More hives, more fruit on every tree.' },
  press: { title: 'Roka press', icon: 'rkPress', keys: ['press'], blurb: 'Pressed roka juice sells high. Tooru pays more for every roka once the press is running.' }
});
const ROKA_SILO = [1, 2, 3.5, 6, 10, 16, 25];
const ROKA_SILO_N = ['No silo', 'A grain bin', 'A small silo', 'A tall silo', 'Twin silos', 'A silo tower', 'The roka elevator'];
const ROKA_PRESS_N = ['An empty lot', 'A hand press', 'A screw press', 'A press and barrels', 'A juicing shed', 'A golden juice works'];
/* twelve more plots in the east field, two for every land upgrade after the fourth */
ROKA_SPOTS.push([14, -2.2], [18, -2.2], [14, -6.2], [18, -6.2], [14, -10.2], [18, -10.2], [22, -2.2], [22, -6.2], [22, -10.2], [14, 1.8], [18, 1.8], [22, 1.8]);
const RF2_HIVES = [[-8.7, -0.9], [-8.7, -5.1], [-8.7, -9.1], [10, -2.2], [10, -6.2]];
const RF2_SILO = new THREE.Vector3(11.9, 0, 4.9), RF2_PRESS = new THREE.Vector3(16.8, 0, 5.0);
{
  const pt0 = Roka.perTrip; Roka.perTrip = function (L) { return pt0.call(this, L) * (1 + 0.12 * (L.bees || 0)) * (1 + 0.1 * (L.sprink || 0)); };
  const cap0 = Roka.cap; Roka.cap = function (L) { return Math.round(cap0.call(this, L) * ROKA_SILO[L.silo || 0]); };
  const pr0 = Roka.price; Roka.price = function (L) { return pr0.call(this, L) * (1 + 0.1 * (L.press || 0)); };
  const fix0 = Roka.fix; Roka.fix = function (s) { const r = fix0.call(this, s); r.giftN = Math.max(0, Math.floor(+r.giftN || 0)); return r; };
}

/* ---------------- the new things on the farm ---------------- */
const RF2 = {
  tex: {},
  corr() {
    if (this.tex.corr) return this.tex.corr;
    const t = Tex.make(128, 128, (g, w, hh) => {
      g.fillStyle = '#b9c0c6'; g.fillRect(0, 0, w, hh);
      for (let x = 0; x < w; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, '#8b939b'); gr.addColorStop(0.5, '#eef2f5'); gr.addColorStop(1, '#8b939b'); g.fillStyle = gr; g.fillRect(x, 0, 8, hh); }
      g.fillStyle = 'rgba(90,70,50,0.16)'; for (let i = 0; i < 40; i++) g.fillRect((i * 37) % w, (i * 53) % hh, 2, 7);
    }, { repeat: true });
    t.repeat.set(6, 2);
    return (this.tex.corr = t);
  },
  mats(W) {
    if (W.M2) return W.M2;
    const M = W.M, own = m => m.clone();
    M.gold._rf2s = true; M.dirt._rf2s = true;   // shared with the rest of the farm: hovering the new buildings leaves them alone
    return (W.M2 = {
      steel: new THREE.MeshStandardMaterial({ map: this.corr(), roughness: 0.42, metalness: 0.65 }), dome: MAT.std('#d7dde2', 0.3, 0.75), red: MAT.std('#b8322a', 0.6),
      wood: own(M.wood), dark: own(M.woodDark), roof: own(M.roof), gold: M.gold, fruit: M.fruit, steelP: MAT.std('#8f979f', 0.35, 0.8),
      hive: MAT.std('#f3ead2', 0.8), hiveB: MAT.std('#e2b13c', 0.7), hiveR: MAT.std('#7a4a2a', 0.8), copper: MAT.std('#c97a46', 0.3, 0.85),
      juice: new THREE.MeshStandardMaterial({ color: '#e0457f', roughness: 0.15, emissive: '#5a0c2a', emissiveIntensity: 0.4 }),
      pipe: MAT.std('#5c6a76', 0.4, 0.7), bee: MAT.std('#1b1712', 0.6), beeY: MAT.std('#f2c230', 0.5),
      lotSilo: new THREE.MeshStandardMaterial({ map: textPatchTex('SILO', '#f3e3b8', '#5a2a12', 200, 80), roughness: 0.8 }),
      lotPress: new THREE.MeshStandardMaterial({ map: textPatchTex('PRESS', '#f3e3b8', '#5a2a12', 200, 80), roughness: 0.8 }),
      lotHive: new THREE.MeshStandardMaterial({ map: textPatchTex('HIVES', '#f3e3b8', '#5a2a12', 200, 80), roughness: 0.8 }),
      rokaSign: new THREE.MeshStandardMaterial({ map: textPatchTex('ROKA', '#b8322a', '#fff3d6', 220, 80), roughness: 0.6 })
    });
  },
  lot(g, X, signM) {
    for (const [x, z] of [[-1.1, -1.0], [1.1, -1.0], [1.1, 1.0], [-1.1, 1.0]]) mesh(new THREE.BoxGeometry(0.07, 0.5, 0.07), X.dark, g, x, 0.25, z);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.1), this.W.M.dirt); c.rotation.x = -Math.PI / 2; c.position.y = 0.02; g.add(c);
    mesh(new THREE.BoxGeometry(0.07, 1.0, 0.07), X.dark, g, 0, 0.5, 1.1);
    mesh(new THREE.BoxGeometry(1.0, 0.4, 0.04), signM, g, 0, 1.0, 1.14);
  },
  /* the silo: a corrugated steel tower with a dome, a ladder, a red band and a chute to the bin */
  siloModel(lv) {
    const X = this.mats(this.W), g = new THREE.Group();
    if (lv <= 0) { this.lot(g, X, X.lotSilo); return g; }
    const one = (x, z, r, hgt) => {
      const s = grp(g, x, 0, z);
      mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.08, 0.24, 24), X.steelP, s, 0, 0.12, 0);
      mesh(new THREE.CylinderGeometry(r, r, hgt, 24, 1), X.steel, s, 0, hgt / 2 + 0.2, 0);
      for (let y = 0.9; y < hgt; y += 1.1) mesh(new THREE.TorusGeometry(r * 1.01, 0.025, 6, 28), X.steelP, s, 0, y + 0.2, 0).rotation.x = Math.PI / 2;
      const d = mesh(new THREE.SphereGeometry(r * 1.02, 24, 10, 0, TAU, 0, Math.PI / 2), X.dome, s, 0, hgt + 0.2, 0); d.scale.y = 0.55;
      mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.3, 10), X.steelP, s, 0, hgt + 0.2 + r * 0.56 + 0.1, 0);
      const band = mesh(new THREE.CylinderGeometry(r * 1.012, r * 1.012, 0.5, 24, 1, true), X.red, s, 0, hgt * 0.62 + 0.2, 0);
      const sg = mesh(new THREE.PlaneGeometry(r * 1.2, 0.42), X.rokaSign, s, 0, hgt * 0.62 + 0.2, r * 1.03);
      // a ladder up the side
      for (const sx of [-0.16, 0.16]) mesh(new THREE.BoxGeometry(0.035, hgt, 0.035), X.steelP, s, r * 0.72 + sx * 0.4, hgt / 2 + 0.2, r * 0.72 - sx * 0.4);
      for (let y = 0.5; y < hgt; y += 0.32) { const rg = mesh(new THREE.BoxGeometry(0.34, 0.025, 0.025), X.steelP, s, r * 0.73, y + 0.2, r * 0.73); rg.rotation.y = Math.PI / 4; }
      return s;
    };
    const twin = lv >= 4, r = [0, 0.75, 0.85, 0.95, 0.95, 1.05, 1.15][lv], hgt = [0, 1.6, 2.4, 3.4, 3.4, 4.6, 5.8][lv];
    one(0, 0, r, hgt);
    if (twin) one(-r * 2.25, -0.4, r * 0.92, hgt * 0.86);
    if (lv >= 5) {
      // a lift tower with a walkway across the tops
      const tw = grp(g, r * 1.9, 0, -0.3);
      for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]]) mesh(new THREE.BoxGeometry(0.06, hgt + 1.6, 0.06), X.steelP, tw, x, (hgt + 1.6) / 2, z);
      for (let y = 0.6; y < hgt + 1.4; y += 0.9) { mesh(new THREE.BoxGeometry(0.66, 0.04, 0.04), X.steelP, tw, 0, y, -0.3); mesh(new THREE.BoxGeometry(0.66, 0.04, 0.04), X.steelP, tw, 0, y, 0.3); }
      mesh(new THREE.BoxGeometry(0.8, 0.7, 0.8), X.red, tw, 0, hgt + 1.9, 0);
      const wk = mesh(new THREE.BoxGeometry(r * 2.6, 0.06, 0.4), X.steelP, g, r * 0.65, hgt + 0.8, -0.15); wk.rotation.z = -0.05;
    }
    if (lv >= 6) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.W.M.glowTex, color: '#ffd36b', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(3.4); gl.position.set(0, hgt + 0.9, 0); g.add(gl); }
    // the chute from the bin
    const ch = mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.2, 10), X.pipe, g, -1.55, Math.min(hgt * 0.7, 2.6), -0.35); ch.rotation.z = Math.PI / 2 - 0.55;
    return g;
  },
  /* the press: a wooden frame with a big screw, then barrels, a vat and a shed */
  pressModel(lv) {
    const X = this.mats(this.W), g = new THREE.Group();
    if (lv <= 0) { this.lot(g, X, X.lotPress); return g; }
    const base = mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.42, 20), X.wood, g, 0, 0.21, 0);
    mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 20), X.juice, g, 0, 0.4, 0);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.12, 1.9, 0.12), X.dark, g, s * 0.66, 0.95, 0);
    mesh(new THREE.BoxGeometry(1.5, 0.16, 0.18), X.dark, g, 0, 1.86, 0);
    const scr = grp(g, 0, 0, 0); scr.name = 'screw';
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 10), lv >= 5 ? X.gold : X.steelP, scr, 0, 1.3, 0);
    for (let i = 0; i < 9; i++) mesh(new THREE.TorusGeometry(0.085, 0.018, 5, 14), lv >= 5 ? X.gold : X.steelP, scr, 0, 0.75 + i * 0.12, 0).rotation.set(Math.PI / 2 + 0.25, 0, i * 0.7);
    mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 18), X.wood, scr, 0, 0.62, 0);
    const bar = mesh(new THREE.BoxGeometry(1.2, 0.05, 0.05), X.dark, scr, 0, 2.05, 0);
    mesh(new THREE.SphereGeometry(0.06, 8, 6), X.red, bar, 0.6, 0, 0); mesh(new THREE.SphereGeometry(0.06, 8, 6), X.red, bar, -0.6, 0, 0);
    const spout = mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 8), X.copper, g, 0.7, 0.3, 0.2); spout.rotation.z = Math.PI / 2;
    if (lv >= 3) {
      for (let i = 0; i < Math.min(6, (lv - 2) * 2 + 1); i++) {
        const b = grp(g, 1.3 + (i % 3) * 0.62, 0, -0.5 + Math.floor(i / 3) * 0.7);
        mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.62, 14), X.wood, b, 0, 0.31, 0).scale.set(1, 1, 1);
        for (const y of [0.12, 0.5]) mesh(new THREE.TorusGeometry(0.265, 0.018, 5, 18), X.steelP, b, 0, y, 0).rotation.x = Math.PI / 2;
        mesh(new THREE.CircleGeometry(0.24, 14), X.juice, b, 0, 0.625, 0).rotation.x = -Math.PI / 2;
      }
    }
    if (lv >= 4) {
      const v = grp(g, -1.4, 0, 0.1);
      mesh(new THREE.CylinderGeometry(0.55, 0.62, 1.3, 20), X.copper, v, 0, 0.65, 0);
      mesh(new THREE.SphereGeometry(0.55, 18, 8, 0, TAU, 0, Math.PI / 2), X.copper, v, 0, 1.3, 0);
      const p = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8), X.copper, v, 0.6, 1.4, 0); p.rotation.z = -1.1;
      // a shed roof over all of it
      for (const [x, z] of [[-2.1, -1.0], [2.9, -1.0], [-2.1, 1.0], [2.9, 1.0]]) mesh(new THREE.BoxGeometry(0.1, 2.6, 0.1), X.dark, g, x, 1.3, z);
      const rf = mesh(new THREE.BoxGeometry(5.4, 0.1, 2.5), X.roof, g, 0.4, 2.68, 0); rf.rotation.x = -0.12;
    }
    if (lv >= 5) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.W.M.glowTex, color: '#ff7ab0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(2.4); gl.position.set(0, 0.6, 0); g.add(gl); }
    return g;
  },
  /* a hive: three white boxes, a little roof, a landing board */
  hiveModel() {
    const X = this.mats(this.W), g = new THREE.Group();
    mesh(new THREE.BoxGeometry(0.62, 0.26, 0.5), X.hiveR, g, 0, 0.13, 0);
    for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.56, 0.24, 0.46), i === 1 ? X.hiveB : X.hive, g, 0, 0.38 + i * 0.25, 0);
    const rf = mesh(new THREE.BoxGeometry(0.7, 0.06, 0.58), X.roof, g, 0, 1.0, 0); rf.rotation.x = 0.06;
    mesh(new THREE.BoxGeometry(0.3, 0.02, 0.12), X.hiveR, g, 0, 0.28, 0.28);
    mesh(new THREE.BoxGeometry(0.16, 0.04, 0.01), X.bee, g, 0, 0.3, 0.232);
    return g;
  },
  build(W) {
    this.W = W;
    const S = W.scene, M = W.M, X = this.mats(W);
    // the old right wall comes down: the orchard runs on into the east field
    let stoneM = null, capM = null;
    for (const o of S.children.slice()) {
      if (!o.isMesh || Math.abs(o.position.x - 10) > 0.45 || o.position.z < -13.2 || o.position.z > 7.2 || o.position.y > 3) continue;
      const p = o.geometry && o.geometry.parameters;
      if (p && p.depth > 15) { if (p.height > 1) stoneM = o.material; else capM = o.material; }
      S.remove(o);
    }
    for (let i = W.boxes.length - 1; i >= 0; i--) { const b = W.boxes[i]; if (b.mesh && !b.mesh.parent) W.boxes.splice(i, 1); }
    stoneM = stoneM || MAT.std('#ffffff', 0.92, 0, { map: Tex.rep(RKT.stone(), 4, 1) }); capM = capM || MAT.std('#6a6156', 0.9);
    const wall = (w, d, x, z, hh = 2.2) => { addBox(W, w, hh, d, x, 0, z, stoneM); addBox(W, w + 0.12, 0.16, d + 0.12, x, hh, z, capM, { collide: false }); };
    wall(14.6, 0.6, 17.6, -12.6); wall(14.6, 0.5, 17.6, 6.6, 0.6); wall(0.6, 19.2, 24.9, -3);
    // two stone pillars where the wall was
    for (const z of [-12.3, 6.3]) addBox(W, 0.8, z > 0 ? 1.1 : 2.6, 0.8, 10, 0, z, stoneM);
    // the far woods step back from the new field
    for (const o of S.children.slice()) if (o.isMesh && o.geometry && o.geometry.type === 'IcosahedronGeometry' && o.position.x > 9 && o.position.x < 30 && o.position.z > -16 && o.position.z < 10) S.remove(o);
    // paths and grass in the east field
    const path = (x0, z0, x1, z1, w) => { const L = Math.hypot(x1 - x0, z1 - z0); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, L), M.dirt); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(x1 - x0, z1 - z0) + Math.PI; m.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2); m.receiveShadow = true; S.add(m); };
    for (const zz of [0.1, -4.2, -8.2]) path(7.4, zz, 23.6, zz, 0.9);
    path(1.4, 3.9, 23.6, 3.9, 1.2);
    {
      const blade = new THREE.ConeGeometry(0.05, 0.32, 3); blade.translate(0, 0.16, 0);
      const N = 300, tm = new THREE.InstancedMesh(blade, MAT.std('#5b8f34', 0.9), N), o = new THREE.Object3D(), r = rkRand(17);
      let n = 0, guard = 0;
      while (n < N && guard++ < 6000) {
        const x = 10.6 + r() * 13.8, z = -12 + r() * 18;
        if (ROKA_SPOTS.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 1.6)) continue;
        if ([0.1, -4.2, -8.2].some(zz => Math.abs(z - zz) < 0.6) || Math.abs(z - 3.9) < 0.8) continue;
        if (Math.hypot(x - RF2_SILO.x, z - RF2_SILO.z) < 2.6 || Math.hypot(x - RF2_PRESS.x, z - RF2_PRESS.z) < 3) continue;
        o.position.set(x, 0, z); o.rotation.set((r() - 0.5) * 0.4, r() * TAU, (r() - 0.5) * 0.4); o.scale.setScalar(0.6 + r() * 0.9); o.updateMatrix(); tm.setMatrixAt(n++, o.matrix);
      }
      tm.count = n; tm.receiveShadow = true; S.add(tm);
    }
    // the sun's shadows cover the whole farm now
    S.traverse(o => { if (o.isDirectionalLight && o.castShadow) { Object.assign(o.shadow.camera, { left: -27, right: 27, top: 24, bottom: -24, far: 90 }); o.shadow.camera.updateProjectionMatrix(); o.target.position.set(7, 0, -3); } });
    // a lantern by the east field
    for (const [x, z] of [[10, 2.6], [10, -10.5], [24.1, 4.8]]) { mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.8, 6), M.woodDark, S, x, 0.9, z); mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), MAT.std('#2a2a2e', 0.5, 0.6), S, x, 1.92, z); mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd38a' }), S, x, 1.9, z); }
    // the buildings, rebuilt to match the save
    W.siloG = grp(S, RF2_SILO.x, 0, RF2_SILO.z); W.siloG.rotation.y = -0.2;
    W.pressG = grp(S, RF2_PRESS.x, 0, RF2_PRESS.z); W.pressG.rotation.y = 0.1;
    W.hiveG = grp(S);
    // sprinklers at every tree
    W.sprink = W.trees.map(T => { const s = grp(S, T.pos.x + 1.05, 0, T.pos.z + 0.6); mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6), X.pipe, s, 0, 0.21, 0); const hd = mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.08, 8), X.copper, s, 0, 0.45, 0); s.userData.hd = hd; s.visible = false; return s; });
    // bees: one small instanced swarm
    W.bees = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 6, 4), X.beeY, 60); W.bees.count = 0; W.bees.frustumCulled = false; S.add(W.bees);
    W.drops = [];
  },
  /* rebuild what a level change shows (snap: entering; fx: just bought) */
  sync(W, r, which, fx) {
    const L = r.lv;
    const swap = (G, mk, lv, key) => {
      for (const c of [...G.children]) { G.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
      const m = mk.call(this, lv); G.add(m); G.traverse(o => { o.userData.rkT = key; });
      if (fx) { m.scale.set(1, 0.05, 1); G.userData.growT = 0; G.userData.m = m; Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.3, dur: 0.3 }); }
    };
    if (!which || which === 'silo') swap(W.siloG, this.siloModel, L.silo, 'silo');
    if (!which || which === 'press') swap(W.pressG, this.pressModel, L.press, 'press');
    if (!which || which === 'bees') {
      const G = W.hiveG; for (const c of [...G.children]) G.remove(c);
      const n = L.bees, X = this.mats(W);
      if (n <= 0) { const g = grp(G, RF2_HIVES[0][0], 0, RF2_HIVES[0][1]); g.rotation.y = Math.PI / 2; this.lot(g, X, X.lotHive); g.scale.setScalar(0.7); }
      for (let i = 0; i < n; i++) { const h2 = this.hiveModel(); h2.position.set(RF2_HIVES[i][0], 0, RF2_HIVES[i][1]); h2.rotation.y = RF2_HIVES[i][0] < 0 ? Math.PI / 2 : -Math.PI / 2; G.add(h2); }
      G.traverse(o => { o.userData.rkT = 'hives'; });
      W.bees.count = Math.min(60, n * 12);
    }
    if (!which || which === 'sprink' || which === 'land') { const P = Roka.plots(L); W.sprink.forEach((s, i) => { s.visible = L.sprink > 0 && i < P; }); }
    RokaFarm.HOME.x = Roka.plots(L) > 12 ? 6 : 0.4;
  },
  /* bees buzzing round the hives, water from the sprinklers, the press turning */
  tick(F, dt) {
    const W = F.W, r = F.r; if (!W || !W.bees) return;
    const t = F.clock, L = r.lv, o = this._o || (this._o = new THREE.Object3D());
    for (let i = 0; i < W.bees.count; i++) {
      const h2 = RF2_HIVES[Math.floor(i / 12) % RF2_HIVES.length], a = t * (1.4 + (i % 5) * 0.3) + i * 2.1, rr = 0.6 + (i % 4) * 0.35;
      o.position.set(h2[0] + Math.cos(a) * rr, 0.7 + Math.sin(a * 1.7 + i) * 0.35 + (i % 3) * 0.2, h2[1] + Math.sin(a * 1.3) * rr);
      o.scale.set(1, 0.8, 1.3); o.rotation.y = -a; o.updateMatrix(); W.bees.setMatrixAt(i, o.matrix);
    }
    if (W.bees.count) W.bees.instanceMatrix.needsUpdate = true;
    if (L.sprink > 0 && r.on) {
      this._sp = (this._sp || 0) - dt;
      if (this._sp <= 0) {
        this._sp = 0.16 / L.sprink;
        const on = W.sprink.filter(s => s.visible); const s = on.length ? pick(on) : null;
        if (s) { const a = Math.random() * TAU; F.spark(s.position.clone().add(V3(0, 0.5, 0)), '#bfe8ff', 0.28, V3(Math.cos(a) * 2.2, 2.6, Math.sin(a) * 2.2), 0.7); }
      }
    }
    const scr = W.pressG.getObjectByName('screw'); if (scr && r.on) scr.rotation.y += dt * (0.6 + L.press * 0.3);
    for (const G of [W.siloG, W.pressG]) {
      const u = G.userData; if (u.growT == null || !u.m) continue;
      u.growT += dt; const k = clamp(u.growT / 0.8, 0, 1), e = 1 + Math.sin(k * Math.PI) * 0.12;
      u.m.scale.set(e, Math.max(0.05, 1 - Math.pow(1 - k, 3)), e); if (k >= 1) { u.growT = null; u.m.scale.set(1, 1, 1); }
    }
  },
  giftCost(r) { return Math.round(800 * Math.pow(1.5, r.giftN || 0) / 10) * 10; },
  async buyGift() {
    const F = RokaFarm, r = F.r; if (!r || F.busy || !F.active) return;
    const c = this.giftCost(r);
    if (r.wallet < c) { Sfx.deny(); UI.toast(`You need ${rkN(c - r.wallet)} more rokas for a gift.`, '', 2200); return; }
    r.wallet -= c; r.spent += c; r.giftN = (r.giftN || 0) + 1; Save.write(); Sfx.buy();
    F.close(); F.busy = true; F.refresh();
    try {
      F.bubble(F.W.tooru, pick(["One gift, coming up.", "Here. Don't tell the others.", "Good choice. Open it."]), 2.2);
      const got = await TGift.open();
      if (F.active) F.bubble(F.W.tooru, TOORU_GIFT.react[got.k], 3.4);
    } finally { F.busy = false; if (F.active) F.refresh(true); }
  }
};

/* ---------------- wiring ---------------- */
{
  const brf0 = buildRokaFarm;
  buildRokaFarm = function () { const W = brf0.apply(this, arguments); try { RF2.build(W); } catch (e) { console.warn('rokafarm2', e); } return W; };
  const F = RokaFarm;
  // the new buildings are clickable like everything else
  const io0 = F.ray.intersectObjects.bind(F.ray);
  F.ray.intersectObjects = function (objs, rec, out) { const W = F.W; if (F.active && W && W.siloG) objs = objs.concat([W.siloG, W.pressG, W.hiveG]); return io0(objs, rec, out); };
  const tg0 = F.targets;
  F.targets = function () {
    const T = tg0.apply(this, arguments), W = this.W, r = this.r, tip = s => r.on ? s : 'Start the farm first';
    const glow = G => on => G.traverse(o => { if (o.isMesh && o.material && o.material.emissive && !o.material._rf2s) o.material.emissive.setRGB(on ? 0.12 : 0, on ? 0.09 : 0, on ? 0.04 : 0); });
    T.board.role = () => tip(`${Roka.plots(r.lv)} of 24 plots · buy more land`);
    if (W.siloG) {
      T.silo = { obj: W.siloG, label: 'Roka silo', role: () => tip(`${ROKA_SILO_N[r.lv.silo]} · the farm holds ${rkN(Roka.cap(r.lv))}`), at: () => RF2_SILO.clone().add(V3(0, 2.4 + [0, 1.6, 2.4, 3.4, 3.4, 4.6, 5.8][r.lv.silo], 0)), glow: glow(W.siloG), act: () => r.on ? this.open('silo') : this.talk() };
      T.press = { obj: W.pressG, label: 'Roka press', role: () => tip(`${ROKA_PRESS_N[r.lv.press]} · +${r.lv.press * 10}% price`), at: () => RF2_PRESS.clone().add(V3(0, 3.0, 0)), glow: glow(W.pressG), act: () => r.on ? this.open('press') : this.talk() };
      T.hives = { obj: W.hiveG, label: 'Beehives', role: () => tip(`${r.lv.bees} of 5 hives · +${r.lv.bees * 12}% fruit`), at: () => V3(RF2_HIVES[0][0], 1.9, RF2_HIVES[0][1]), glow: glow(W.hiveG), act: () => r.on ? this.open('hives') : this.talk() };
    }
    return T;
  };
  const en0 = F.enter;
  F.enter = async function () { const r = await en0.apply(this, arguments); try { if (this.W && this.W.siloG) RF2.sync(this.W, this.r, null, false); } catch (e) { console.warn('rokafarm2', e); } return r; };
  const up0 = F.update;
  F.update = function (dt) { const r = up0.apply(this, arguments); if (this.active) try { RF2.tick(this, Math.min(dt, 0.1)); } catch (e) { } return r; };
  const buy0 = F.buy;
  F.buy = function (k) {
    const lv = this.r && this.r.lv[k];
    const r = buy0.apply(this, arguments);
    if (!this.r || this.r.lv[k] === lv || !this.W || !this.W.siloG) return r;
    const L = this.r.lv;
    if (k === 'silo') { RF2.sync(this.W, this.r, 'silo', true); UI.toast(`${ROKA_SILO_N[L.silo]}: the farm holds ${rkN(Roka.cap(L))} rokas now.`, 'gold', 2600); this.focusOn(RF2_SILO.clone().add(V3(0, 2, 0)), 11, 0.4); setTimeout(() => this.active && this.focusOn(null), 2000); }
    if (k === 'press') { RF2.sync(this.W, this.r, 'press', true); UI.toast(`${ROKA_PRESS_N[L.press]}. Tooru pays ${L.press * 10}% more.`, 'gold', 2600); this.focusOn(RF2_PRESS.clone().add(V3(0, 1.4, 0)), 9, 0.4); setTimeout(() => this.active && this.focusOn(null), 2000); }
    if (k === 'bees') { RF2.sync(this.W, this.r, 'bees', true); UI.toast(`A new beehive: +${L.bees * 12}% fruit on every tree.`, 'gold', 2400); }
    if (k === 'sprink') { RF2.sync(this.W, this.r, 'sprink', true); UI.toast(`Sprinklers: +${L.sprink * 10}% fruit.`, 'gold', 2400); }
    if (k === 'land') RF2.sync(this.W, this.r, 'land', false);
    return r;
  };
  const op0 = F.open;
  F.open = function (id) {
    const was = this.card;
    const r = op0.apply(this, arguments);
    if (!this.ui || this.card !== id || was === id) return r;
    const c = this.ui.card, C = this.cardRefs;
    if (id === 'silo' || id === 'hives' || id === 'press') { C.stat = h('div', { class: 'rkStat' }); c.querySelector('.bl').after(C.stat); }
    if (id === 'sell') {
      C.gift = h('button', { class: 'btn gold', onclick: () => RF2.buyGift() });
      C.giftE = h('div', { class: 'e' });
      c.append(h('div', { class: 'rkUp rkGiftRow' }, h('div', { class: 'ico' }, Icon.el('rkGift', 20, 'currentColor')), h('div', {}, h('div', { class: 'n' }, "Tooru's gift"), C.giftE), C.gift));
    }
    this.refresh(true);
    return r;
  };
  const rf0 = F.refresh;
  F.refresh = function (all) {
    const r = rf0.apply(this, arguments);
    const C = this.cardRefs, R2 = this.r; if (!this.card || !C || !R2) return r;
    const L = R2.lv;
    if (C.stat && this.card === 'land') C.stat.textContent = `${Roka.plots(L)} of 24 plots planted · room for ${Roka.plots(L)} workers` + (Roka.plots(L) > 12 ? ' · the east field is open' : ' · past 12, the east field opens');
    if (C.stat && this.card === 'silo') C.stat.textContent = `${ROKA_SILO_N[L.silo]} · ${ROKA_SILO[L.silo]}x storage · the farm holds ${rkN(Roka.cap(L))} rokas`;
    if (C.stat && this.card === 'hives') C.stat.textContent = `${L.bees} of 5 hives · +${L.bees * 12}% fruit on every tree`;
    if (C.stat && this.card === 'press') C.stat.textContent = `${ROKA_PRESS_N[L.press]} · Tooru pays $${Roka.price(L).toFixed(2)} a roka`;
    if (C.gift) {
      const c = RF2.giftCost(R2);
      C.gift.textContent = `Buy · ${rkN(c)}`; C.gift.disabled = R2.wallet < c || this.busy;
      C.giftE.textContent = `Cash, rokas, a FAT stack or a Loca. Bought ${R2.giftN || 0} so far; the price goes up every time.`;
    }
    return r;
  };
  const ut0 = F.upText;
  F.upText = function (k, L) {
    const n = Object.assign({}, L, { [k]: L[k] + 1 }), max = L[k] >= ROKA_UP[k].max, arrow = (a, b) => max ? a : `${a}  >  ${b}`;
    switch (k) {
      case 'silo': return arrow(`${ROKA_SILO_N[L.silo]} · ${ROKA_SILO[L.silo]}x storage`, `${ROKA_SILO_N[n.silo] || ''} · ${ROKA_SILO[n.silo] || ''}x`);
      case 'bees': return arrow(`${L.bees} hive${L.bees === 1 ? '' : 's'} · +${L.bees * 12}% fruit`, `+${n.bees * 12}%`);
      case 'sprink': return arrow(`Sprinklers · +${L.sprink * 10}% fruit`, `+${n.sprink * 10}%`);
      case 'press': return arrow(`${ROKA_PRESS_N[L.press]} · +${L.press * 10}% price`, `+${n.press * 10}%`);
      case 'afk': return arrow(`Away: ${Math.round(ROKA_AFK[L.afk] * 100)}% speed`, `${Math.round((ROKA_AFK[n.afk] || 0) * 100)}%`);
    }
    return ut0.apply(this, arguments);
  };
}
