'use strict';
/* =====================================================================
   theworld.js: The World, a Pinnacle Stand.
     the model (gold body, silver chest, ribbed pads and tubes, green hearts)
     M1 punch · 1 MUDA barrage, the last hit knocks them away
     2 WRYYY: it hands you ten knives held between your fingers, you throw them all at once
     3 Donut: you're suddenly behind them; The World's arm goes through their torso, then a kick
     4 TIME STOP (timestop.js)
   ===================================================================== */
STANDS.tw = {
  name: 'The World', rarity: 'pinnacle', pal: ['#f2bf2c', '#33a653', '#aab3ba'], feat: 'tw9', kit: 'tw', cry: 'THE WORLD!', ability: 'Time Stop', front: true,
  desc: 'Click to punch. 1 is the MUDA barrage; the last punch knocks them away. 2: WRYYY. The World hands you ten knives held between your fingers; click to throw them all at once where you aim. In stopped time, aimed at someone, it throws them from every side instead and they all hit when time moves again. 3 is Donut: you appear behind them (anyone you aim at) and The World runs its arm through their torso, then kicks them away. Another player escapes it by pressing ten keys in five seconds. 4 is TIME STOP: everything but you and The World freezes for five seconds. Hits, bullets and knives land when time moves again. A Star Platinum user can fight their way into stopped time.'
};
if (!ARROW_POOL.includes('tw')) ARROW_POOL.push('tw');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.tw = '#f2bf2c';

/* a heart, flat on the xy plane facing +z, tip down, about 1 across */
function twHeartGeo(depth = 0.02) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5); s.bezierCurveTo(0.1, -0.32, 0.5, -0.12, 0.5, 0.16); s.bezierCurveTo(0.5, 0.44, 0.2, 0.56, 0, 0.3);
  s.bezierCurveTo(-0.2, 0.56, -0.5, 0.44, -0.5, 0.16); s.bezierCurveTo(-0.5, -0.12, -0.1, -0.32, 0, -0.5);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.6, bevelSize: 0.05, bevelSegments: 3, curveSegments: 14 });
  g.translate(0, 0, -depth / 2); return g;
}

/* ======================= the model ======================= */
const TWM = {
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.42, metalness: 0.12 }, o || {}));
    const gold = pal[0], orange = SF.mix(pal[0], '#e06a14', 0.42), green = pal[1], silver = pal[2], face = SF.mix(gold, '#e6dcae', 0.42);
    return {
      M, pal, face,
      gold: std(gold, { metalness: 0.6, roughness: 0.28, emissive: gold, emissiveIntensity: 0.16 }),
      goldD: std(gold, { metalness: 0.6, roughness: 0.28, emissive: gold, emissiveIntensity: 0.16, side: THREE.DoubleSide }),
      orange: std(orange, { metalness: 0.55, roughness: 0.3, emissive: orange, emissiveIntensity: 0.14 }),
      silver: std(silver, { metalness: 0.42, roughness: 0.34, emissive: '#3c4248', emissiveIntensity: 0.16 }),
      green: std(green, { metalness: 0.25, roughness: 0.26, emissive: green, emissiveIntensity: 0.38 }),
      gray: std('#7b8086', { metalness: 0.3, roughness: 0.4, emissive: '#25282c', emissiveIntensity: 0.2 }),
      faceM: std(face, { emissive: face, emissiveIntensity: 0.07, roughness: 0.42 }),
      black: std('#121212', { roughness: 0.5 }),
      ghost: new THREE.MeshBasicMaterial({ color: gold, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending }),
      ghostF: new THREE.MeshBasicMaterial({ color: '#9aa3aa', transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending })
    };
  },
  /* The World: a towering, heavily muscled gold body. Silver chest, abs and upper arms; padded gold tubes ribbed
     like a hose running from each shoulder down the sides of the torso; huge ribbed gold pauldrons; orange-gold
     gauntlets; grey fingers with gold plates on the backs of the hands; a gold belt with green hearts at the
     buckle and below it; gold hip cups; heavy orange-gold thighs; green heart knee pads with black marks;
     pointed ribbed gold boots. A gold helmet with a flat triangular crest, a grey-green face, a green heart
     under the chin and gold hoses from the back of the head into the upper back. */
  model(standId, skinId) {
    const X = this.mats(standId, skinId);
    const hum = new Humanoid({
      skin: X.face, skinMat: X.gold, shirtMat: X.gold, pantsMat: X.gold, shoeMat: X.gold, gloveMat: X.gray, body: 'm',
      height: 1.12, bulk: 1.55, chestW: 1.14, arm: 1.8, leg: 1.32, sleeves: 'none', hair: 'Bald', hiFace: true,
      face: { skin: X.face, eyes: 'Fierce', eyeColor: '#f6eebd', mouth: 'Neutral', hairColor: '#1b1b16', browColor: '#1a2a1c', brow: 1.7, glow: true, lipLine: '#1b3320' },
      headMat: tex => new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.1, roughness: 0.42 })
    });
    const J = hum.j, d = hum.dim, r = hum.headR, A = hum.accGroup, L = d.torsoLen, W = d.tw;
    hum.root.traverse(o => { if (!o.isMesh || o === hum.headMesh) return; if (o.parent === J.head) { o.material = X.faceM; return; } o.visible = false; });
    { const ft = hum.faceTex, fg = (ft.canvas || ft.image).getContext('2d'), k = ft.faceScale || 1; fg.setTransform(k, 0, 0, k, 0, 0); TWM.face(fg, X.face); fg.setTransform(1, 0, 0, 1, 0, 0); ft.needsUpdate = true; }
    hum.headMesh.scale.set(0.94, 1.05, 1);
    const U = new THREE.SphereGeometry(1, 26, 18), HG = twHeartGeo(0.02);
    const E = (par, mat, x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0) => { const m = mesh(U, mat, par, x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(ax, ay, az); return m; };
    const ring = (par, mat, R0, tube, x, y, z, ax = Math.PI / 2, ay = 0, az = 0) => { const t = mesh(new THREE.TorusGeometry(R0, tube, 8, 36), mat, par, x, y, z); t.rotation.set(ax, ay, az); return t; };
    const heart = (par, mat, s, x, y, z, ax = 0, ay = 0, az = 0) => { const m = mesh(HG, mat, par, x, y, z); m.scale.set(s, s, 1); m.rotation.set(ax, ay, az); return m; };
    // a padded hose: a tube whose radius swells and pinches at every rib
    const ribbed = (par, mat, pts, R0, ribs, k = 0.2) => mesh(taperTube(new THREE.CatmullRomCurve3(pts), Math.max(24, ribs * 6), 12, u => R0 * (1 + k * (0.5 + 0.5 * Math.cos(u * ribs * TAU))) * (u < 0.04 ? 0.6 + u * 10 : u > 0.96 ? 0.6 + (1 - u) * 10 : 1)), mat, par);

    /* ---- torso: silver chest and abs, gold back and sides ---- */
    const sp = J.spine, base = [];
    const T = (mat, x, y, z, sx, sy, sz, ax, ay, az, keep) => { const m = E(sp, mat, x, y, z, sx, sy, sz, ax, ay, az); if (keep) base.push({ x, y, z, sx, sy, sz }); return m; };
    T(X.silver, 0, 0.7 * L, -0.01, 0.86 * W, 0.38 * L, 0.48 * W, 0, 0, 0, true);
    T(X.silver, 0, 0.9 * L, -0.012, 0.74 * W, 0.15 * L, 0.38 * W, 0, 0, 0, true);
    T(X.gold, 0, 0.72 * L, -0.07, 0.82 * W, 0.35 * L, 0.36 * W);
    T(X.silver, 0, 0.24 * L, 0, 0.5 * W, 0.33 * L, 0.37 * W, 0, 0, 0, true);
    const fz = (x, y) => { let z = -1; for (const b of base) { const q = 1 - ((x - b.x) / b.sx) ** 2 - ((y - b.y) / b.sy) ** 2; if (q > 0) z = Math.max(z, b.z + b.sz * Math.sqrt(q)); } return z; };
    for (const s of [1, -1]) {
      T(X.gold, s * 0.56 * W, 0.56 * L, -0.035, 0.32 * W, 0.4 * L, 0.36 * W, 0, 0, -s * 0.32);
      T(X.gold, s * 0.4 * W, 0.26 * L, 0.02, 0.17 * W, 0.24 * L, 0.24 * W, 0, 0, s * 0.15);
      const px = s * 0.34 * W, py = 0.76 * L;
      T(X.silver, px, py, fz(px, py) - 0.03, 0.4 * W, 0.19 * L, 0.075, -0.12, 0, s * 0.15);
      T(X.gold, s * 0.3 * W, L + 0.012, -0.03, 0.42 * W, 0.12 * L, 0.26 * W, 0, 0, -s * 0.42);
      for (const [i, y] of [0.5, 0.37, 0.24].entries()) { const x = s * 0.052; T(X.silver, x, y * L, fz(x, y * L) - 0.016 + i * 0.002, 0.05, 0.037, 0.032); }
      // the tank-tread strap: padded blocks from the belt, up the chest, over the shoulder and down to the tanks
      const pts = [];
      for (let i = 0; i <= 7; i++) {
        const v = i / 7, y = lerp(0.06 * L, 0.96 * L, v), x = s * W * (0.42 + 0.2 * Math.sin(v * Math.PI));
        pts.push(V3(x, y, Math.max(fz(x, y), 0.02) + 0.018 - 0.02 * v));
      }
      pts.push(V3(s * W * 0.43, L + 0.075, -0.02), V3(s * W * 0.4, L * 0.96, -0.16), V3(s * W * 0.36, L * 0.74, -0.2));
      Buff.tread(sp, X.gold, pts, 21, 0.098, 0.036, p => V3(p.x * 0.35, Math.max(0, p.y - 0.86 * L) * 2.4, p.z), 0.42);
    }
    T(X.silver, 0, 0.12 * L, fz(0, 0.12 * L) - 0.02, 0.085, 0.05, 0.03);
    mesh(new THREE.CylinderGeometry(0.078 * d.sq / 1.3, 0.1 * d.sq / 1.3, 0.15, 22), X.faceM, J.neck, 0, 0.035, 0);
    heart(J.neck, X.green, 0.08, 0, 0.0, 0.085 * d.sq / 1.3, -0.2);         // the green heart under the chin

    /* ---- pelvis: gold belt, a green heart at the buckle and one below it, gold hip cups ---- */
    const hp = J.hips;
    E(hp, X.gold, 0, -0.005, -0.01, 0.185, 0.12, 0.14);
    for (const s of [1, -1]) E(hp, X.gold, s * 0.08, -0.02, -0.065, 0.095, 0.095, 0.08);
    const belt = mesh(new THREE.TorusGeometry(1, 0.11, 10, 48), X.gold, hp, 0, 0.085, 0); belt.rotation.x = Math.PI / 2; belt.scale.set(0.176, 0.142, 0.3);
    heart(hp, X.green, 0.085, 0, 0.088, 0.162, -0.08);
    heart(hp, X.green, 0.07, 0, -0.06, 0.14, 0.25);
    for (const s of [1, -1]) { const c = mesh(new THREE.SphereGeometry(0.075, 24, 12, 0, TAU, 0, Math.PI * 0.5), X.gold, hp, s * 0.165, 0.02, 0.0); c.rotation.z = -s * Math.PI / 2; c.scale.set(1, 0.7, 1); ring(hp, X.gold, 0.075, 0.009, s * 0.165, 0.02, 0, 0, 0, Math.PI / 2); }

    /* ---- arms ---- */
    const ua = d.ua, fa = d.fa, pads = [], clockM = new THREE.MeshStandardMaterial({ map: MIHM.clockTex(), roughness: 0.4 });
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', sh = J['sh' + k], el = J['el' + k], hand = J['hand' + k];
      E(sh, X.silver, s * 0.012, -0.03, 0, 0.115, 0.128, 0.12);
      mesh(capsule(0.068, ua * 0.62), X.silver, sh, 0, -ua * 0.52, 0);
      E(sh, X.silver, 0, -ua * 0.5, 0.036, 0.071, 0.122, 0.074);
      E(sh, X.silver, s * 0.006, -ua * 0.44, -0.036, 0.075, 0.13, 0.069);
      ring(sh, X.gold, 0.082, 0.013, 0, -ua * 0.86, 0);
      E(el, X.silver, 0, 0, -0.01, 0.063, 0.066, 0.063);
      // orange-gold gauntlet from just under the elbow to the wrist, flared at the top, ribbed rims
      mesh(new THREE.CylinderGeometry(0.078, 0.06, fa * 0.82, 26), X.orange, el, 0, -fa * 0.52, 0);
      mesh(new THREE.CylinderGeometry(0.088, 0.079, 0.04, 26), X.orange, el, 0, -fa * 0.13, 0);
      for (const y of [0.12, 0.16, 0.9]) ring(el, X.gold, y > 0.5 ? 0.062 : 0.087, 0.011, 0, -fa * y, 0);
      // grey fist with a gold plate across the back of the hand
      const fs = k === 'R' ? 1 : -1, K = 1.45, fist = grp(hand, 0, 0.004, 0);
      mesh(fistGeo(K, fs), X.gray, fist);
      { const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * K, 0.032 * K, 0.01 * K, 26), [X.gold, clockM, X.gold]); ck.position.set(0, 0.016 * K, -0.04 * K); fist.add(ck); ring(fist, X.gold, 0.03 * K, 0.0035 * K, 0, 0.02 * K, -0.04 * K); }   // the clock on the back of each hand
      aimFist(fist, V3(0, -1, 0), V3(s, 0, 0.25));
      // the pauldron: a big gold dome stacked with ribs
      const pg = grp(sp, s * (W * 1.04 + 0.03 * d.A + 0.004), L - 0.05, 0), tilt = grp(pg, s * 0.02, 0, 0);
      tilt.rotation.set(0, 0, -s * 0.55); tilt.scale.set(1.16, 0.86, 1.08);
      const R0 = 0.17;
      mesh(new THREE.SphereGeometry(R0, 36, 16, 0, TAU, 0, Math.PI * 0.5), X.gold, tilt);
      for (let i = 0; i < 5; i++) { const th = Math.PI * (0.12 + i * 0.085); ring(tilt, X.gold, R0 * Math.sin(th) + 0.006, 0.014, 0, R0 * Math.cos(th), 0); }
      E(tilt, X.gold, 0, R0 + 0.012, 0, 0.05, 0.02, 0.05);
      pads.push({ g: pg, sh, s });

      /* ---- legs ---- */
      const hip = J['hip' + k], kn = J['knee' + k], ft = J['foot' + k], th = d.thigh, shn = d.shin;
      E(hip, X.orange, s * 0.004, -0.03, 0, 0.1, 0.075, 0.105);
      mesh(capsule(0.096, th * 0.72), X.orange, hip, 0, -th * 0.5, 0);
      E(hip, X.orange, s * 0.008, -th * 0.45, 0.03, 0.112, 0.21, 0.104);
      E(hip, X.orange, s * 0.054, -th * 0.42, -0.004, 0.076, 0.2, 0.09);
      E(hip, X.orange, 0, -th * 0.45, -0.042, 0.095, 0.19, 0.082);
      E(kn, X.gold, 0, 0, 0, 0.072, 0.072, 0.072);
      // the green heart knee pad with its black marks
      const kp = heart(kn, X.green, 0.15, 0, 0.0, 0.07, 0.1); kp.scale.z = 2.2;
      for (const x of [-0.022, 0.022]) mesh(new THREE.BoxGeometry(0.012, 0.03, 0.01), X.black, kn, x, 0.008, 0.098);
      mesh(new THREE.BoxGeometry(0.03, 0.009, 0.01), X.black, kn, 0, -0.03, 0.094);
      mesh(new THREE.CylinderGeometry(0.068, 0.052, shn * 0.9, 20), X.gold, kn, 0, -shn * 0.47, 0);
      E(kn, X.gold, 0, -shn * 0.3, -0.036, 0.08, 0.15, 0.074);
      // the boot: a ribbed shaft and a long pointed toe
      for (let i = 0; i < 5; i++) ring(kn, X.gold, lerp(0.07, 0.06, i / 4), 0.012, 0, -shn * (0.55 + i * 0.09), 0);
      mesh(roundedBox(0.11, 0.09, 0.2, 0.034), X.gold, ft, 0, -0.04, 0.02);
      const toe = mesh(new THREE.ConeGeometry(0.055, 0.2, 20), X.gold, ft, 0, -0.05, 0.2); toe.rotation.x = Math.PI / 2; toe.scale.set(1, 1, 0.62);
      for (const z of [0.07, 0.12]) ring(ft, X.gold, 0.05, 0.008, 0, -0.03, z, 0, 0, 0).scale.set(1.05, 0.85, 1);
    }

    /* ---- head: one faceted mask that climbs to a steep peak behind the crown, cut to a V over the angry eyes ---- */
    {
      const R = [[0, 2.0, -0.42], [0, 0.22, 1.14], [0.56, 0.46, 0.96], [1.02, 0.16, 0.4], [0.96, -0.66, 0.3], [0.66, -0.58, 0.84], [0.98, 0.12, -0.56], [0.72, -0.6, -0.8], [0, 0.4, -1.24], [0, -0.6, -1.06], [0.46, 1.12, 0.4]];
      const P = [...R, ...R.map(p => [-p[0], p[1], p[2]])].map(p => p.map(v => v * r * 1.02)), T0 = [[0, 1, 10], [10, 1, 2], [0, 10, 3], [10, 2, 3], [2, 5, 3], [3, 5, 4], [0, 3, 6], [3, 4, 6], [6, 4, 7], [0, 6, 8], [6, 7, 8], [8, 7, 9]];
      Buff.facets(A, X.goldD, P, [...T0, ...T0.map(f => [f[0] + 11, f[2] + 11, f[1] + 11])]);
      // the ridge down the front and the hard edge of the opening
      const at = i => V3(P[i][0], P[i][1], P[i][2]).multiplyScalar(1.008);
      for (const l of [[0, 1], [1, 2, 5], [12, 13, 16], [2, 3], [13, 14]]) for (let i = 1; i < l.length; i++) Buff.seam(A, X.gold, [at(l[i - 1]), at(l[i - 1]).lerp(at(l[i]), 0.5), at(l[i])], 0.035 * r, 6);
      for (const s of [1, -1]) { const e = mesh(new THREE.CylinderGeometry(0.25 * r, 0.29 * r, 0.16 * r, 20), X.gold, A, s * r * 1.0, -r * 0.2, -r * 0.1); e.rotation.z = Math.PI / 2; ring(A, X.gold, 0.2 * r, 0.05 * r, s * r * 1.08, -r * 0.2, -r * 0.1, 0, Math.PI / 2); }
    }
    hum.root.updateMatrixWorld(true);
    /* ---- the twin diving tanks on its back, with ribbed hoses to the mask ---- */
    const ch = J.chest, dark = SF.mix(X.pal[0], '#2c3a2a', 0.55), cap = new THREE.MeshStandardMaterial({ color: dark, metalness: 0.6, roughness: 0.3, emissive: dark, emissiveIntensity: 0.12 });
    for (const s of [1, -1]) {
      const tk = grp(ch, s * 0.105, 0.03, -0.265); tk.rotation.set(-0.12, 0, -s * 0.1);
      mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.46, 28), X.gold, tk);
      for (const y of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.012, 28), cap, tk, 0, y * 0.232, 0); ring(tk, X.gold, 0.077, 0.011, 0, y * 0.228, 0); }
      for (const y of [-0.1, 0.1]) ring(tk, X.orange, 0.083, 0.008, 0, y, 0);
      mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.04, 12), X.orange, tk, 0, 0.255, 0);
      const a = ch.worldToLocal(J.head.localToWorld(V3(s * 1.05 * r, 0.78 * r, -0.2 * r))), b = ch.worldToLocal(tk.localToWorld(V3(0, 0.27, 0)));
      ribbed(ch, X.gold, [a, a.clone().add(V3(s * 0.075, 0.015, -0.03)), b.clone().lerp(a, 0.4).add(V3(s * 0.05, 0.09, -0.03)), b.clone().add(V3(0, 0.05, 0)), b], 0.021, 15, 0.32);
    }
    // inked creases between the plates of muscle
    const ink = new THREE.MeshStandardMaterial({ color: SF.mix(X.pal[2], '#15181c', 0.72), roughness: 0.7 }), sm = (P, R) => { for (const s of [1, -1]) Buff.seam(sp, ink, P.map(([x, y]) => V3(s * x * W, y * L, fz(x * W, y * L) + 0.012)), R); };
    Buff.seam(sp, ink, [0.14, 0.34, 0.52, 0.66, 0.86].map(y => V3(0, y * L, fz(0, y * L) + 0.006)), 0.004);
    sm([[0.03, 0.6], [0.22, 0.575], [0.45, 0.59]], 0.0042);

    /* after-image arms for MUDA */
    const ghosts = [];
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? 1 : -1, g = grp(J.chest, s * (W + 0.07), -0.08 - (i >> 1) * 0.06, 0.02);
      const a = mesh(capsule(0.07, 0.42, 8), X.ghost, g, 0, 0, 0.25); a.rotation.x = Math.PI / 2;
      mesh(new THREE.SphereGeometry(0.075, 10, 8), X.ghostF, g, 0, 0, 0.52);
      g.visible = false; ghosts.push({ g, s, ph: rand(0, TAU), rz: rand(-0.25, 0.25) });
    }
    // the knives it hands you, fanned in both hands
    const fans = [];
    for (const k of ['L', 'R']) {
      const g = grp(J['hand' + k], 0, -0.1, 0.02); g.visible = false; fans.push(g);
      for (let i = 0; i < 5; i++) { const kn = TWKnife.clone(); kn.scale.setScalar(1.2); kn.position.set((i - 2) * 0.025, 0, 0); SF.orientKnife(kn, V3((i - 2) * 0.22, -1, 0.15), V3(0, 0, 1)); g.add(kn); }
    }
    hum.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    weldStand(hum.root);
    return { root: hum.root, hum, j: J, M: X.M, kit: 'tw', kind: 'tw', ghosts, fans, pads, side: 1, aimPitch: 0, idle(t, dt) { TWM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* the face: grey-green, a hard brow, pale narrow eyes with dark streaks running down from them, dark lips */
  face(g, skin) {
    const W = 512, H = 256, cx = 128, ey = 118, ex = 31, my = 163, T2 = Math.PI * 2;
    g.clearRect(0, 0, W, H); g.fillStyle = skin; g.fillRect(0, 0, W, H);
    let gr = g.createRadialGradient(cx, 124, 12, cx, 132, 150); gr.addColorStop(0, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(10,30,14,0.3)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(10,30,14,0.22)'; g.beginPath(); g.ellipse(cx, ey - 10, 64, 12, 0, 0, T2); g.fill();
    g.lineCap = 'round'; g.lineJoin = 'round';
    const line = (w, c, p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };
    for (const s of [-1, 1]) {
      const x = cx + s * ex;
      // the streaks under the eyes
      line(3.2, '#1d2e1f', [x - s * 4, ey + 6, x - s * 3, ey + 18, x - s * 6, ey + 32]);
      line(2.4, '#1d2e1f', [x + s * 5, ey + 5, x + s * 7, ey + 16, x + s * 6, ey + 26]);
      line(1.5, 'rgba(14,34,18,0.35)', [cx + s * 47, ey + 16, cx + s * 45, ey + 26, cx + s * 38, ey + 34]);
      line(1.3, 'rgba(14,34,18,0.3)', [cx + s * 13, ey + 34, cx + s * 20, my - 8, cx + s * 19, my - 1]);
      g.beginPath(); g.moveTo(x - s * 13, ey + 1); g.quadraticCurveTo(x, ey - 7, x + s * 14, ey - 4); g.quadraticCurveTo(x + s * 2, ey + 5, x - s * 13, ey + 1); g.closePath();
      g.fillStyle = '#fbf6d8'; g.fill();
      g.save(); g.clip(); g.fillStyle = '#d6c66a'; g.beginPath(); g.arc(x + s * 0.5, ey - 1, 4.4, 0, T2); g.fill(); g.fillStyle = '#2a250c'; g.beginPath(); g.arc(x + s * 0.5, ey - 1, 1.8, 0, T2); g.fill(); g.restore();
      line(3.6, '#0f1a10', [x - s * 13, ey + 1, x, ey - 8, x + s * 14, ey - 4]);
      g.fillStyle = '#0f1a10'; g.beginPath(); g.moveTo(x + s * 11, ey - 5); g.lineTo(x + s * 20, ey - 8); g.lineTo(x + s * 13, ey - 1); g.closePath(); g.fill();
      g.fillStyle = '#0f1a10'; g.beginPath(); g.moveTo(cx + s * 6, ey - 7); g.lineTo(cx + s * 50, ey - 24); g.lineTo(cx + s * 52, ey - 16); g.lineTo(cx + s * 9, ey - 1); g.closePath(); g.fill();
    }
    line(1.7, 'rgba(14,34,18,0.6)', [cx - 3, ey - 15, cx - 3.5, ey - 9, cx - 2.5, ey - 3]); line(1.7, 'rgba(14,34,18,0.6)', [cx + 3, ey - 15, cx + 3.5, ey - 9, cx + 2.5, ey - 3]);
    line(1.9, 'rgba(14,34,18,0.55)', [cx + 4, ey + 2, cx + 8, ey + 17, cx + 7, ey + 27]);
    line(1.7, 'rgba(14,34,18,0.55)', [cx - 8, ey + 29, cx, ey + 33, cx + 8, ey + 29]);
    // dark lips, pressed thin
    g.fillStyle = '#20301f'; g.beginPath(); g.moveTo(cx - 19, my + 1); g.quadraticCurveTo(cx, my - 6, cx + 19, my + 1); g.quadraticCurveTo(cx, my + 8, cx - 19, my + 1); g.fill();
    line(1.4, 'rgba(14,34,18,0.45)', [cx - 9, my + 22, cx, my + 25, cx + 9, my + 22]);
  },
  /* act: 0 idle · 1 punch · 2 MUDA · 3 knock-away · 4 handing knives · 5 arm through the torso · 6 kick
     7 arms out in a T (time stop) · 8 throwing one knife · 10 dash · 12 drawn back, waiting · 13 rising */
  pose(m, act, t, dt) {
    const hum = m.hum; if (!hum) return;
    const s = m.side || 1, mir = P => { if (s > 0) return P; const o = {}; for (const k in P) { const v = P[k], k2 = k.endsWith('L') ? k.slice(0, -1) + 'R' : k.endsWith('R') ? k.slice(0, -1) + 'L' : k; o[k2] = [v[0] || 0, -(v[1] || 0), -(v[2] || 0)]; } return o; };
    let P, snap = false;
    const legsF = { hipL: [-0.28, 0, 0.06], kneeL: [0.55], hipR: [-0.06, 0, -0.06], kneeR: [0.28] };
    switch (act) {
      case 1: P = mir(Object.assign({ spine: [0.16, -0.34, 0], head: [-0.05, 0.25, 0], shR: [-1.62, 0, 0.14], elR: [-0.04], shL: [-0.85, 0, -0.32], elL: [-1.8], hipL: [-0.5, 0, 0.05], kneeL: [0.55], hipR: [0.18], kneeR: [0.3] })); break;
      case 2: {
        snap = true; const ph = t * 48;
        P = Object.assign({ spine: [0.22, Math.sin(ph * 0.5) * 0.12, 0], head: [-0.14, 0, 0], shL: [-1.5 + Math.sin(ph) * 0.25, 0, -0.18], elL: [-0.15 - Math.max(0, Math.cos(ph)) * 1.3], shR: [-1.5 - Math.sin(ph) * 0.25, 0, 0.18], elR: [-0.15 - Math.max(0, -Math.cos(ph)) * 1.3] }, legsF);
        break;
      }
      case 3: P = { spine: [0.3, -0.55, 0], head: [-0.1, 0.32, 0], shR: [-1.92, 0, 0.1], elR: [-0.02], shL: [-0.5, 0, -0.5], elL: [-1.6], hipL: [-0.78, 0, 0.05], kneeL: [0.42], hipR: [0.34], kneeR: [0.2] }; break;
      case 4: P = Object.assign({ spine: [0.32, 0, 0], head: [0.25, 0, 0], shL: [-1.05, 0, -0.25], elL: [-0.55], handL: [0.4, 0, 0], shR: [-1.05, 0, 0.25], elR: [-0.55], handR: [0.4, 0, 0] }, legsF); break;
      case 5: P = { spine: [0.36, -0.42, 0], head: [-0.08, 0.3, 0], shR: [-1.5, 0, 0.04], elR: [-0.02], handR: [0.1, 0, 0], shL: [-0.4, 0, -0.55], elL: [-1.5], hipL: [-0.9, 0, 0.05], kneeL: [0.5], hipR: [0.38], kneeR: [0.25] }; break;
      case 6: P = { spine: [-0.3, 0.2, 0], head: [0.2, -0.15, 0], hipR: [-1.62, 0, -0.08], kneeR: [0.08], footR: [-0.4, 0, 0], hipL: [0.18, 0, 0.05], kneeL: [0.32], shL: [-0.2, 0, 0.75], elL: [-0.9], shR: [0.3, 0, -0.6], elR: [-0.7] }; break;
      case 7: P = { spine: [-0.12, 0, 0], neck: [-0.05, 0, 0], head: [-0.16, 0, 0], shL: [-0.05, 0, 1.52], elL: [-0.06], handL: [0, 0, 0.15], shR: [-0.05, 0, -1.52], elR: [-0.06], handR: [0, 0, -0.15], hipL: [0.06, 0, 0.07], kneeL: [0.12], hipR: [-0.05, 0, -0.07], kneeR: [0.18], footL: [0.5, 0, 0], footR: [0.45, 0, 0] }; break;
      case 8: P = mir({ spine: [0.3, -0.38, 0], head: [-0.06, 0.3, 0], shR: [-1.35, 0, 0.12], elR: [-0.06], handR: [0.3, 0, 0], shL: [-0.45, 0, -0.55], elL: [-1.3], hipL: [-0.6, 0, 0.05], kneeL: [0.5], hipR: [0.2], kneeR: [0.3] }); break;
      case 10: P = { spine: [0.55, 0, 0], head: [-0.3, 0, 0], shL: [0.6, 0, 0.25], elL: [-0.4], shR: [0.6, 0, -0.25], elR: [-0.4], hipL: [-0.85], kneeL: [1.25], hipR: [-0.2], kneeR: [0.65] }; break;
      case 12: P = { spine: [0.15, 0.4, 0], head: [-0.05, -0.32, 0], shR: [-0.55, 0, -0.35], elR: [-1.9], shL: [-1.1, 0, -0.1], elL: [-0.9], hipL: [-0.5, 0, 0.05], kneeL: [0.5], hipR: [0.2], kneeR: [0.3] }; break;
      case 13: P = { spine: [-0.05, 0, 0], head: [-0.1, 0, 0], shL: [-0.2, 0, 0.55], elL: [-0.35], shR: [-0.2, 0, -0.55], elR: [-0.35], hipL: [0.04, 0, 0.05], kneeL: [0.2], hipR: [-0.04, 0, -0.05], kneeR: [0.24], footL: [0.4, 0, 0], footR: [0.4, 0, 0] }; break;
      default: P = Object.assign({ spine: [0.05, 0, 0], head: [0.08, 0, 0], shL: [-0.25, 0, 0.42], elL: [-0.95, -0.2, 0], shR: [-0.25, 0, -0.42], elR: [-0.95, 0.2, 0] }, legsF);
    }
    const cur = m._pp || (m._pp = {}), k = snap ? 1 : 1 - Math.exp(-(act === 7 || act === 13 ? 7 : 16) * (dt || 1 / 60));
    const keys = new Set([...Object.keys(cur), ...Object.keys(P)]);
    for (const key of keys) { const a = cur[key] || (cur[key] = [0, 0, 0]), b = P[key] || [0, 0, 0]; for (let i = 0; i < 3; i++) a[i] = lerp(a[i], b[i] || 0, k); }
    hum.resetPose(); hum.set(cur);
    if (act === 0) hum.breathe(t);
    if (m.pads) for (const Q of m.pads) Q.g.rotation.set(Q.sh.rotation.x * 0.3, 0, Q.sh.rotation.z * 0.42);
    for (const G of m.ghosts) {
      G.g.visible = act === 2; if (!G.g.visible) continue;
      const kk = Math.max(0, Math.sin(t * 52 + G.ph));
      G.g.scale.set(1, 1, 0.55 + kk * 0.8); G.g.rotation.set(Math.sin(t * 37 + G.ph) * 0.22, G.s * -0.15 + Math.sin(t * 29 + G.ph) * 0.12, G.rz);
    }
    if (m.fans) for (const f of m.fans) f.visible = act === 4;
  }
};

/* the throwing knife: Big Mouth's knife build, plain steel */
const TWKnife = (() => { const k = makeKnife({ blade: '#eef1f6', handle: '#2c2622' }); k.g.scale.setScalar(0.8); return k.g; })();

/* ======================= knives in flight ======================= */
const Knv = {
  list: [], group: null,
  grp() { if (!this.group || this.group.parent !== R.scene) { this.group = new THREE.Group(); this.group.name = 'twKnives'; R.scene.add(this.group); } return this.group; },
  /* p: start, v: velocity, o: { mine, dmg, frozen (stop a little way out and wait for time to move), stop, target } */
  spawn(p, v, o = {}) {
    const g = TWKnife.clone(); g.scale.setScalar(0.8);
    g.position.copy(p); g.quaternion.setFromUnitVectors(V3(0, 1, 0), v.clone().normalize());
    this.grp().add(g);
    const k = { g, p: p.clone(), v: v.clone(), v0: v.clone(), t: 0, trav: 0, mine: !!o.mine, dmg: o.dmg || 9, state: 'fly', frozen: !!o.frozen, stop: o.stop != null ? o.stop : rand(0.9, 1.4), spin: 0 };
    this.list.push(k); return k;
  },
  hitPlayers(a, b) {
    if (typeof PT === 'undefined') return null;
    const ab = b.clone().sub(a), L2 = ab.lengthSq() || 1e-6;
    for (const t of PT.list()) {
      if (t.dead) continue;
      const c = t.chestPos(), u = clamp(c.clone().sub(a).dot(ab) / L2, 0, 1), q = a.clone().addScaledVector(ab, u);
      if (q.distanceTo(c) < 0.42 || q.distanceTo(c.clone().add(V3(0, -0.5, 0))) < 0.34) return { t, p: q };
    }
    return null;
  },
  update(dt) {
    const L = this.list;
    for (let i = L.length - 1; i >= 0; i--) {
      const k = L[i]; k.t += dt;
      if (!k.g.parent) { L.splice(i, 1); continue; }
      if (k.state === 'stuck') { if (k.t > 5) { k.g.parent.remove(k.g); L.splice(i, 1); } continue; }
      // stopped time: it slides a little way out and hangs there
      const stopped = typeof TS !== 'undefined' && TS.frozen;
      if (k.frozen && stopped) {
        if (k.state === 'hold') continue;
        const sp = k.v.length(), left = Math.max(0, k.stop - k.trav);
        const nv = Math.min(sp, left * 9 + 0.2);
        if (left <= 0.01 || nv < 0.25) { k.state = 'hold'; continue; }
        k.v.setLength(nv);
      } else if (k.state === 'hold' || k.frozen) { k.state = 'fly'; k.frozen = false; k.v.copy(k.v0); k.t = 0; }
      k.v.y -= (k.frozen ? 0 : 2.5) * dt;
      const a = k.p.clone(), step = k.v.clone().multiplyScalar(dt), len = step.length(), b = a.clone().add(step);
      if (len < 1e-5) continue;
      const dir = step.clone().divideScalar(len);
      // what it runs into
      const r = Combat.raycast(a, dir, len + 0.05), pl = this.hitPlayers(a, b);
      const dW = r.point ? a.distanceTo(r.point) : 1e9, dP = pl ? a.distanceTo(pl.p) : 1e9;
      if (!k.frozen && (r.enemy || pl) && Math.min(r.enemy ? dW : 1e9, dP) <= len + 0.05) {
        const tgt = pl && (!r.enemy || dP < dW) ? pl.t : r.enemy, hp = pl && tgt === pl.t ? pl.p : r.point;
        if (k.mine) { Combat.damageEnemy(tgt, k.dmg * Player.dmgMul, { dir: dir.clone(), stun: 0.25, head: !pl && r.head }); }
        FX.blood(hp, dir.clone().multiplyScalar(0.4)); Sfx.flesh(hp);
        k.p.copy(hp); k.g.position.copy(hp);
        // it stays in them
        const host = tgt.hum && (tgt.hum.j.chest || tgt.hum.root);
        if (host) { host.attach(k.g); }
        k.state = 'stuck'; k.t = 0; continue;
      }
      if (!k.frozen && r.world && dW <= len + 0.05) {
        k.p.copy(r.point).addScaledVector(dir, 0.06); k.g.position.copy(k.p); k.state = 'stuck'; k.t = 0;
        FX.particles(r.point, 3, FX.geo.spark, FX.mat('#ffe7a0', true), 3, 0.15, 6); Sfx.ric(r.point); continue;
      }
      k.p.copy(b); k.trav += len; k.g.position.copy(b);
      k.g.quaternion.setFromUnitVectors(V3(0, 1, 0), dir);
      if (k.t > 3 && !k.frozen) { k.g.parent.remove(k.g); L.splice(i, 1); }
    }
  },
  clear() { for (const k of this.list) if (k.g.parent) k.g.parent.remove(k.g); this.list.length = 0; }
};

/* ======================= a hole through the torso (a fatal Donut) ======================= */
const TWHole = {
  list: [],
  mat(m, U) {
    const c = m.clone();
    c.onBeforeCompile = sh => {
      sh.uniforms.uHoleInv = U.inv; sh.uniforms.uHoleR = U.r; sh.uniforms.uHoleLen = U.len;
      sh.vertexShader = 'varying vec3 vHoleW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vHoleW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform mat4 uHoleInv; uniform float uHoleR, uHoleLen; varying vec3 vHoleW;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n vec3 hlq = (uHoleInv * vec4(vHoleW, 1.0)).xyz; if (length(hlq.xy) < uHoleR && abs(hlq.z) < uHoleLen) discard;');
    };
    c.customProgramCacheKey = () => 'twhole';
    return c;
  },
  apply(hum) {
    if (!hum || !hum.j || hum._hole) return;
    const J = hum.j, L = (hum.dim && hum.dim.torsoLen) || 0.5, y = L * 0.55, R0 = 0.095;
    const U = { inv: { value: new THREE.Matrix4() }, r: { value: R0 }, len: { value: 0.3 } };
    const done = new Map(), orig = [];
    hum.root.traverse(o => {
      if (!o.isMesh || !o.material || o.userData.noHole) return;
      const one = m => { if (!m || !m.isMaterial) return m; if (!done.has(m)) done.set(m, this.mat(m, U)); return done.get(m); };
      orig.push([o, o.material]); o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
    });
    // the wound: a bloody tunnel right through, with ragged rims
    const inner = new THREE.MeshStandardMaterial({ color: '#5c0a0c', roughness: 0.55, side: THREE.BackSide, emissive: '#2a0204', emissiveIntensity: 0.4 });
    const rim = new THREE.MeshStandardMaterial({ color: '#7a1014', roughness: 0.6 });
    const g = grp(J.spine, 0, y, 0);
    // as deep as the torso itself (about 0.28), so nothing pokes out front or back
    const tun = mesh(new THREE.CylinderGeometry(R0 * 1.02, R0 * 0.94, 0.27, 22, 1, true), inner, g, 0, 0, 0.01); tun.rotation.x = Math.PI / 2; tun.userData.noHole = true;
    for (const z of [-0.125, 0.145]) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, b = mesh(new THREE.SphereGeometry(rand(0.01, 0.017), 6, 5), rim, g, Math.cos(a) * R0, Math.sin(a) * R0, z); b.scale.z = 0.5; b.userData.noHole = true; }
    g.traverse(o => { if (o.isMesh) o.userData.noHole = true; });
    const H = { hum, U, g, orig, J, y, bleed: 0 };
    hum._hole = H; this.list.push(H);
  },
  remove(hum) {
    const H = hum && hum._hole; if (!H) return;
    for (const [o, m] of H.orig) o.material = m;
    if (H.g.parent) H.g.parent.remove(H.g);
    hum._hole = null; this.list = this.list.filter(x => x !== H);
  },
  update(dt) {
    const m = new THREE.Matrix4();
    for (let i = this.list.length - 1; i >= 0; i--) {
      const H = this.list[i];
      if (!H.hum.root.parent) { this.list.splice(i, 1); continue; }
      H.J.spine.updateWorldMatrix(true, false);
      m.copy(H.J.spine.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(0, H.y, 0));
      H.U.inv.value.copy(m).invert();
      H.U.r.value = 0.095; H.U.len.value = 0.3;
      if ((H.bleed += dt) < 4 && Math.random() < dt * 6) { const p = H.g.getWorldPosition(V3()); FX.blood(p, V3(rand(-0.2, 0.2), -1, rand(-0.2, 0.2))); }
    }
  }
};

/* ======================= Donut: the other player's ten keys ======================= */
const TQ = {
  on: null, css: `
#tqWrap{position:fixed;left:50%;top:58%;transform:translate(-50%,-50%);z-index:30;text-align:center;pointer-events:none;font-family:var(--ui,system-ui)}
#tqWrap .ttl{font-family:var(--display);font-size:34px;letter-spacing:.06em;color:#ffd36b;text-shadow:0 3px 0 #3a2205,0 0 18px #000}
#tqWrap .sub{font-size:13px;font-weight:800;letter-spacing:.14em;color:#fff;text-shadow:0 1px 3px #000;margin:4px 0 10px}
#tqWrap .row{display:flex;gap:6px;justify-content:center}
#tqWrap .row b{min-width:38px;height:42px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#000b;border:2px solid #ffffff40;color:#fff;font-size:18px;font-weight:900;padding:0 6px}
#tqWrap .row b.done{background:#2f7d3e;border-color:#9be08f}
#tqWrap .row b.cur{border-color:#ffd36b;transform:scale(1.12)}
#tqWrap .row b.bad{background:#8a1f1f;border-color:#ff6a5a}
#tqWrap .bar{width:420px;max-width:80vw;height:8px;background:#000a;border-radius:4px;margin:12px auto 0;overflow:hidden}
#tqWrap .bar i{display:block;height:100%;background:#ffd36b}`,
  KEYS: ['KeyW', 'KeyA', 'KeyS', 'KeyD'],
  phys(id) { return typeof Binds !== 'undefined' ? (Binds.phys(id) || id) : id; },
  start(m, d) {
    if (this.on || !Array.isArray(d.seq) || d.seq.length !== 10 || !d.seq.every(k => this.KEYS.includes(k))) return;
    if (!$('#tqStyle')) document.head.append(h('style', { id: 'tqStyle' }, this.css));
    const row = h('div', { class: 'row' }), bar = h('i');
    const el = h('div', { id: 'tqWrap' }, h('div', { class: 'ttl' }, 'BEHIND YOU'), h('div', { class: 'sub' }, 'PRESS THE KEYS IN ORDER · ONE MISTAKE AND YOU\'RE DONE'), row, h('div', { class: 'bar' }, bar));
    const boxes = d.seq.map(k => { const b = h('b', {}, typeof Binds !== 'undefined' ? Binds.label(k) : k.slice(3)); row.append(b); return b; });
    document.body.append(el);
    this.on = { id: d.id, from: m.peer, seq: d.seq, i: 0, t: 0, el, boxes, bar, p: Player.pos.clone() };
    boxes[0].classList.add('cur');
    Sfx.tone({ freq: 140, to: 70, type: 'sawtooth', gain: 0.12, dur: 0.5 });
  },
  tick(dt) {
    const Q = this.on; if (!Q) return;
    Q.t += dt; Q.bar.style.width = Math.max(0, 100 - Q.t / 5 * 100) + '%';
    // you're rooted while you do it
    Player.pos.copy(Q.p); Player.vel.x = Player.vel.z = 0;
    let bad = false;
    for (const k of this.KEYS) {
      if (!Input.rawPressed(this.phys(k))) continue;
      if (k === Q.seq[Q.i]) { Q.boxes[Q.i].classList.remove('cur'); Q.boxes[Q.i].classList.add('done'); Q.i++; Sfx.blip(520 + Q.i * 40); if (Q.i < 10) Q.boxes[Q.i].classList.add('cur'); }
      else { bad = true; if (Q.boxes[Q.i]) Q.boxes[Q.i].classList.add('bad'); }
      break;
    }
    if (Q.i >= 10) return this.finish(true);
    if (bad || Q.t > 5) return this.finish(false);
  },
  finish(ok) {
    const Q = this.on; this.on = null; if (!Q) return;
    Coop.emit('fx', { k: 'tqr', to: Q.from, id: Q.id, ok: ok ? 1 : 0 });
    setTimeout(() => Q.el.remove(), ok ? 300 : 700);
    if (ok) { UI.toast('You slipped away.', 'gold', 1600); Sfx.whoosh(); Player.vel.x += rand(-6, 6); Player.vel.z += rand(-6, 6); }
    else Sfx.deny();
  },
  clear() { if (this.on) { this.on.el.remove(); this.on = null; } }
};

/* ======================= the kit ======================= */
const TWK = {
  act: 0, actT: 0, side: 1, bar: null, kn: null, dome: null, dn: null, _mod: false, _lock: false, vmKn: null,
  keys: [['M1', 'Punch'], ['1', 'MUDA'], ['2', 'WRYYY'], ['3', 'Donut'], ['4', 'TIME STOP'], ['R', 'Return']],
  ckeys: [],
  reset() {
    this.bar = null; this.kn = null; this.dome = null; this.act = 0; this.actT = 0;
    if (this.dn) this.endDonut();
    this.showVmKnives(false);
    if (this._lock) { Player.canMove = true; this._lock = false; }
  },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const T = typeof TS !== 'undefined' ? TS : null;
    return [
      ['M1', 'Punch', cd.twm, 0.42],
      ['1', this.bar ? 'MUDA MUDA MUDA' : 'MUDA barrage', this.bar ? 0 : cd.twb, 11],
      ['2', this.kn ? (this.kn.ph === 'hold' ? 'Knives · click to throw' : 'WRYYY') : this.dome ? 'Knife dome' : 'WRYYY knives', this.kn || this.dome ? 0 : cd.twk, 9],
      ['3', this.dn ? 'Donut' : 'Donut (appear behind them)', this.dn ? 0 : cd.twd, 14],
      ['4', T && T.on ? `TIME STOP · ${T.left().toFixed(1)}s` : 'TIME STOP', T && T.on ? 0 : cd.tws, 60]];
  },
  busy() { return !!(this.bar || this.kn || this.dome || this.dn || (typeof TS !== 'undefined' && TS.introMe())); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (this.kn && this.kn.ph === 'hold' && (Input.mouse.lDown || Input.pressed('Ability2'))) { this.throwKnives(); return; }
    if (Input.mouse.l && (cd.twm || 0) <= 0 && !this.busy()) this.punch();
    if (Input.pressed('Ability1')) { if (!this.busy() && (cd.twb || 0) <= 0) this.startMuda(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.twk || 0) <= 0) this.startKnives(); else if (!this.kn) Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (!this.busy() && (cd.twd || 0) <= 0) this.startDonut(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && (cd.tws || 0) <= 0 && TS.canCast()) TS.cast(); else Sfx.deny(); }
  },
  tick(dt) {
    if (this.bar) this.tickMuda(dt);
    if (this.kn) this.tickKnives(dt);
    if (this.dome) this.tickDome(dt);
    if (this.dn) this.tickDonut(dt);
    const T = TS.introMe() ? TS.t : -1;
    StandCtl.act = T >= 0 ? (T < 1.0 ? 13 : 7) : this.dn ? this.dn.act : this.dome ? this.dome.act : this.kn && this.kn.ph === 'hand' ? 4 : this.bar ? 2 : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    const sp = this.dn ? 0 : this.bar ? 0.55 : 1;
    if (sp !== 1 || this._mod) { Player.speedMul = sp; this._mod = sp !== 1; }
    if (!StandCtl.summoned && this.busy() && !this.kn) this.reset();
    if (this.kn && !StandCtl.summoned) this.tickKnives(dt);
    this.tickVmKnives(dt);
  },
  casing() { },
  onDamage(d) { return d; },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), r = SK.right(f);
    let tp = null, yaw = Math.atan2(f.x, f.z), k = 1 - Math.exp(-16 * dt);
    const T = TS.introMe() ? TS.t : -1;
    if (T >= 0) { const u = smooth(clamp(T / 1.25, 0, 1)); tp = Player.pos.clone().addScaledVector(f, -0.25); tp.y += 0.35 + u * 2.25 + Math.sin(T * 2) * 0.03; yaw = Math.atan2(f.x, f.z); k = 1 - Math.exp(-9 * dt); }
    else if (this.dn && this.dn.pos) { tp = this.dn.pos.clone(); yaw = this.dn.yaw; k = 1 - Math.exp(-30 * dt); }
    else if (this.dome && this.dome.pos) { tp = this.dome.pos.clone(); yaw = this.dome.yaw; k = 1 - Math.exp(-40 * dt); }
    else if (this.kn && this.kn.ph === 'hand') { tp = Player.pos.clone().addScaledVector(f, 0.95).addScaledVector(r, 0.1); tp.y += 0.15; yaw = Math.atan2(-f.x, -f.z); k = 1 - Math.exp(-22 * dt); }
    else if (this.bar || this.act === 1 || this.act === 3) { const FS = standFrontSpot(Player.pos, f); tp = FS.p; yaw = FS.yaw; k = 1 - Math.exp(-22 * dt); }
    if (!tp) { S.place(1 - Math.exp(-10 * dt)); return; }
    m.root.position.lerp(tp, k); m.root.rotation.y = yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
  },
  pose(m, act, t) {
    const dt = clamp(m._lt != null ? t - m._lt : 1 / 60, 0, 0.1) || 1 / 60; m._lt = t;
    if (m === StandCtl.model) m.side = this.side;
    TWM.pose(m, act, t, dt);
  },
  muda(p, size = 0.3) { FX.text(p.clone().add(V3(rand(-0.6, 0.6), rand(0.1, 0.7), rand(-0.3, 0.3))), pick(['MUDA', 'MUDA', 'MUDAMUDA']), '#ffd36b', size, 0.55); },
  sparks(p, n = 4) { FX.particles(p, n, FX.geo.spark, FX.mat('#ffe7a0', true), 3.5, 0.22, 4); },
  coneList(range, dot) {
    const eye = R.camera.position, f = StandCtl.fwd(), out = [];
    for (const e of Enemies.list) {
      if (e.dead || Math.abs(e.pos.y - Player.pos.y) > 1.8) continue;
      const d = e.pos.clone().sub(Player.pos); d.y = 0; const L = d.length();
      if (L > range || (L > 1.1 && d.normalize().dot(f) < dot)) continue;
      if (!losClear(eye, e.chestPos())) continue;
      out.push(e);
    }
    return out.concat(typeof PT !== 'undefined' ? PT.cone(range, dot) : []);
  },
  /* ---- M1 ---- */
  punch() {
    StandCtl.cd.twm = 0.42; this.act = 1; this.actT = 0.24; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 650, sweep: 220, q: 1, gain: 0.32, dur: 0.12 });
    const hits = StandCtl.hitCone(3.3, 0.55, 28, { stun: 0.25, force: 5 });
    for (const e of hits) { Sfx.punch(e.pos); this.sparks(e.chestPos()); }
    if (hits.length) Player.kick -= 0.018;
    StandCtl.noise();
  },
  /* ---- 1: MUDA. A Star Platinum user in front of it with their Stand out: the Stands clash instead ---- */
  startMuda() {
    const foe = typeof PT !== 'undefined' ? PT.front(4.5, 0.4) : null;
    if (foe && TSC.canClash(foe)) { StandCtl.cd.twb = 11; TSC.begin(foe); return; }
    this.bar = { t: 0, tick: 0, dur: 2.3 };
    FX.text(Player.pos.clone().add(V3(0, 2.0, 0)).addScaledVector(StandCtl.fwd(), 1.8), 'MUDA MUDA MUDA', '#ffd36b', 0.42, 0.9);
    Sfx.whoosh(); StandCtl.noise();
  },
  tickMuda(dt) {
    const B = this.bar; B.t += dt;
    if ((B.tick -= dt) <= 0) {
      B.tick = 0.055;
      const hits = StandCtl.hitCone(3.4, 0.42, 4.3, { stun: 0.4 });
      if (hits.length) { Sfx.punch(hits[0].pos); for (const e of hits) this.sparks(e.chestPos(), 2); Player.kick -= 0.004; }
      else if (Math.random() < 0.45) Sfx.noise({ type: 'bandpass', freq: 600, q: 1, gain: 0.12, dur: 0.06 });
      if (Math.random() < 0.34) this.muda(Player.pos.clone().addScaledVector(StandCtl.fwd(), 1.9).add(V3(0, 1.35, 0)));
    }
    if (B.t >= B.dur) {
      this.bar = null; StandCtl.cd.twb = 11; this.act = 3; this.actT = 0.42;
      const f = StandCtl.fwd();
      for (const e of this.coneList(3.6, 0.42)) {
        Combat.damageEnemy(e, 30 * Player.dmgMul, { dir: f.clone(), stun: 0.8 });
        if (e.dead || !e.hum) continue;
        const v = f.clone().multiplyScalar(19); v.y = 6;
        SX.run(e, 'splaunch', { v: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)] });
        this.sparks(e.chestPos(), 10); Sfx.punch(e.pos);
      }
      FX.text(Player.pos.clone().add(V3(0, 2.0, 0)).addScaledVector(f, 2), 'MUDA!', '#ffd36b', 0.58, 0.9);
      Sfx.noise({ type: 'lowpass', freq: 300, gain: 0.45, dur: 0.16 }); Player.kick -= 0.04;
    }
  },
  /* ---- 2: WRYYY. Ten knives from The World into your hands ---- */
  startKnives() {
    const tgt = TS.mover() && TS.frozen ? SK.front(28, 0.93, o => !!o.hum || !!o.isPlayer) : null;
    if (tgt) { this.startDome(tgt); return; }
    this.kn = { ph: 'hand', t: 0 };
    FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(StandCtl.fwd(), 1.4), 'WRYYYYY', '#ffd36b', 0.48, 1.0);
    Sfx.noise({ type: 'bandpass', freq: 2600, sweep: 900, q: 4, gain: 0.2, dur: 0.25 });
  },
  tickKnives(dt) {
    const K = this.kn; K.t += dt;
    if (K.ph === 'hand' && K.t > 0.36) { K.ph = 'hold'; K.t = 0; this.showVmKnives(true); Sfx.noise({ type: 'highpass', freq: 3500, gain: 0.18, dur: 0.08 }); }
    else if (K.ph === 'hold' && K.t > 5) this.throwKnives();
  },
  throwKnives() {
    const K = this.kn; if (!K) return;
    this.kn = null; StandCtl.cd.twk = 9;
    const eye = R.camera.position.clone(), f = Player.forward(), r = Combat.raycast(eye, f, 70), aim = r.point ? r.point.clone() : eye.clone().addScaledVector(f, 70);
    const right = V3(-f.z, 0, f.x).normalize(), up = V3(0, 1, 0), frz = TS.frozen && TS.mover(), out = [];
    for (let i = 0; i < 10; i++) {
      const s = i < 5 ? -1 : 1, j = i % 5;
      const p = eye.clone().addScaledVector(right, s * 0.2 + (j - 2) * 0.03).addScaledVector(up, -0.16 + Math.abs(j - 2) * 0.012).addScaledVector(f, 0.45);
      const off = aim.clone().addScaledVector(right, (i - 4.5) * 0.11 * Math.max(1, aim.distanceTo(eye) / 20)).addScaledVector(up, (j - 2) * 0.05);
      const v = off.sub(p).normalize().multiplyScalar(46);
      Knv.spawn(p, v, { mine: true, dmg: 9, frozen: frz, stop: rand(0.9, 1.6) });
      out.push([+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)]);
    }
    if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'kn', a: out, fz: frz ? 1 : 0 });
    this.showVmKnives(false, true);
    Sfx.noise({ type: 'bandpass', freq: 1800, sweep: 4000, q: 1, gain: 0.35, dur: 0.2 }); Player.kick -= 0.02;
  },
  /* in stopped time, aimed at someone: it goes round them and throws from every angle */
  startDome(e) {
    const c = e.chestPos(), pts = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + rand(-0.2, 0.2), el = [0.15, 0.55, 0.95][i % 3] + rand(-0.1, 0.1), R0 = rand(2.6, 3.3); pts.push(c.clone().add(V3(Math.cos(a) * Math.cos(el) * R0, Math.sin(el) * R0 * 0.9 + 0.2, Math.sin(a) * Math.cos(el) * R0))); }
    this.dome = { e, pts, i: 0, t: 0, pos: null, yaw: 0, act: 10, thrown: false };
    StandCtl.cd.twk = 12;
    FX.text(Player.pos.clone().add(V3(0, 2.1, 0)), 'WRYYYYY', '#ffd36b', 0.48, 1.0);
  },
  tickDome(dt) {
    const D = this.dome, e = D.e; D.t += dt;
    if (D.i >= D.pts.length) { if (D.t > 0.2) this.dome = null; return; }
    const P = D.pts[D.i], c = e.chestPos();
    D.pos = P.clone().add(V3(0, -1.25, 0)); D.yaw = Math.atan2(c.x - P.x, c.z - P.z); D.act = D.t < 0.06 ? 10 : 8;
    if (!D.thrown && D.t > 0.07) {
      D.thrown = true;
      const hand = P.clone().add(V3(0, -0.05, 0)), v = c.clone().add(V3(rand(-0.08, 0.08), rand(-0.12, 0.1), rand(-0.08, 0.08))).sub(hand).normalize().multiplyScalar(44);
      Knv.spawn(hand, v, { mine: true, dmg: 10, frozen: true, stop: rand(0.35, 0.7) });
      if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'kn', a: [[+hand.x.toFixed(2), +hand.y.toFixed(2), +hand.z.toFixed(2), +v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)]], fz: 1 });
      Sfx.noise({ type: 'bandpass', freq: 2200, sweep: 3000, q: 1, gain: 0.18, dur: 0.1 });
    }
    if (D.t > 0.14) { D.i++; D.t = 0; D.thrown = false; }
  },
  /* ---- 3: Donut ---- */
  startDonut() {
    const e = SK.front(16, 0.6, o => !!o.hum || !!o.isPlayer);
    if (!e) { StandCtl.cd.twd = 1.5; Sfx.deny(); UI.toast('Aim at someone.', '', 1200); return; }
    const ef = V3(Math.sin(e.yaw), 0, Math.cos(e.yaw)), behind = e.pos.clone().addScaledVector(ef, -1.2);
    // gone from here, behind them there: a dark after-image where you were
    FX.puff(Player.pos.clone().add(V3(0, 1, 0)), '#2b2b2b', 0.9, 0.5);
    Player.pos.set(behind.x, Math.max(behind.y, e.pos.y), behind.z); Player.vel.set(0, 0, 0);
    const dv = e.pos.clone().sub(Player.pos); Player.yaw = Math.atan2(-dv.x, -dv.z); Player.pitch = -0.08;
    Player.canMove = false; this._lock = true;
    Sfx.tone({ freq: 180, to: 60, type: 'sawtooth', gain: 0.12, dur: 0.35 }); Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.3, dur: 0.2 });
    StandCtl.cd.twd = 14;
    const qte = e.isPlayer && !(TS.frozen && !TS.isMover(e.peer));
    this.dn = { e, t: 0, act: 12, pos: null, yaw: 0, st: -1, hit: false, kick: false, wait: qte, id: Math.random().toString(36).slice(2, 9) };
    if (qte) {
      const seq = Array.from({ length: 10 }, () => pick(TQ.KEYS));
      Coop.emit('fx', { k: 'tq', to: e.peer, id: this.dn.id, seq });
      FX.text(e.headPos().add(V3(0, 0.5, 0)), '...', '#ffd36b', 0.4, 1.2);
    } else this.dn.st = 0.12;
  },
  onTqr(m, d) {
    const D = this.dn; if (!D || D.id !== d.id || !D.wait) return;
    D.wait = false;
    if (d.ok) { FX.text(D.e.headPos().add(V3(0, 0.5, 0)), 'DODGED', '#ffffff', 0.4, 1.0); this.endDonut(); StandCtl.cd.twd = 8; }
    else D.st = D.t;
  },
  tickDonut(dt) {
    const D = this.dn, e = D.e; D.t += dt;
    if (D.wait && D.t > 6.4) { D.wait = false; D.st = D.t; }
    const dv = e.pos.clone().sub(Player.pos); dv.y = 0; if (dv.lengthSq() > 1e-4) Player.yaw = Math.atan2(-dv.x, -dv.z);
    const f = dv.lengthSq() > 1e-4 ? dv.clone().normalize() : StandCtl.fwd(), r = SK.right(f);
    if (D.st < 0) {
      // drawn back beside you, waiting
      D.pos = Player.pos.clone().addScaledVector(r, 0.55).addScaledVector(f, 0.15); D.pos.y += 0.12; D.yaw = Math.atan2(f.x, f.z); D.act = 12;
      if (e.dead) this.endDonut();
      return;
    }
    const t = D.t - D.st;
    if (t < 0.85) {
      // the arm goes in from behind and out through the front
      D.pos = e.pos.clone().addScaledVector(f, -0.62); D.pos.y = e.pos.y + 0.02; D.yaw = Math.atan2(f.x, f.z); D.act = 5;
      if (!D.hit && t > 0.1) {
        D.hit = true;
        const fatal = this.fatal(e, 58);
        Combat.damageEnemy(e, 58 * Player.dmgMul, { dir: f.clone(), stun: 1.4 });
        const out = e.chestPos().addScaledVector(f, 0.25);
        for (let i = 0; i < 3; i++) FX.blood(out, f.clone().multiplyScalar(1.4));
        Sfx.flesh(e.pos); Sfx.punch(e.pos); Sfx.noise({ type: 'lowpass', freq: 260, gain: 0.5, dur: 0.25 });
        FX.text(out.clone().add(V3(0, 0.6, 0)), 'DONUT', '#ffd36b', 0.42, 1.1); Player.kick -= 0.03;
        if (e.isPlayer) { if (!e.dead) SX.run(e, 'impale', { d: 0.85 }); if (fatal) Coop.emit('fx', { k: 'hole', p: e.peer }); }
        else if (fatal || e.dead) TWHole.apply(e.hum);
      }
    } else if (t < 1.25) {
      D.act = 6; D.pos = e.pos.clone().addScaledVector(f, -0.95); D.pos.y = e.pos.y; D.yaw = Math.atan2(f.x, f.z);
      if (!D.kick && t > 0.95) {
        D.kick = true;
        if (!e.dead || !e.isPlayer) {
          Combat.damageEnemy(e, 12 * Player.dmgMul, { dir: f.clone(), stun: 0.6 });
          if (e.hum) { const v = f.clone().multiplyScalar(15); v.y = 5.5; SX.run(e, 'splaunch', { v: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)] }); }
        }
        if (!e.isPlayer && e.dead) TWHole.apply(e.hum);
        this.sparks(e.chestPos(), 8); Sfx.punch(e.pos);
      }
    } else this.endDonut();
  },
  fatal(e, d) {
    if (e.isPlayer) return (e.rp.hp || 100) - d * (typeof PVP_K !== 'undefined' ? PVP_K : 1) <= 0;
    return (e.hp || 0) - d * Player.dmgMul <= 0;
  },
  endDonut() { this.dn = null; if (this._lock) { Player.canMove = true; this._lock = false; } },
  /* ---- first person: your hands, and the knives between your fingers ---- */
  showVmKnives(on, thrown) {
    const vm = StandCtl.vm || Player.fvm;
    if (!this.vmKn) this.vmKn = { on: false, throwT: 0, sets: [], vm: null };
    const V = this.vmKn;
    if (on && vm && V.vm !== vm) {
      for (const s of V.sets) if (s.parent) s.parent.remove(s);
      V.sets = []; V.vm = vm;
      for (const [a, sd] of [[vm.R, 1], [vm.L, -1]]) {
        if (!a || !a.fist) continue;
        const g = grp(a.fist, 0, 0, 0);
        for (let i = 0; i < 5; i++) {
          const kn = TWKnife.clone(); kn.scale.setScalar(0.42);
          kn.position.set((i - 2) * 0.017, 0.004, -0.075);
          SF.orientKnife(kn, V3((i - 2) * 0.12, 0.25, -1), V3(0, -1, 0));
          g.add(kn);
        }
        V.sets.push(g);
      }
    }
    V.on = !!on;
    for (const s of V.sets) s.visible = V.on;
    if (thrown) V.throwT = 0.24;
  },
  tickVmKnives(dt) {
    const V = this.vmKn; if (!V) return;
    if (V.throwT > 0) V.throwT -= dt;
    if (V.vm && V.vm !== StandCtl.vm && V.vm !== Player.fvm) { V.vm = null; V.sets = []; }
  },
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm || !vm.R) return;
    const P = Player, t = S.t, intro = clamp(t * 4, 0, 1), V = this.vmKn || {};
    const hold = this.kn && this.kn.ph === 'hold', thr = V.throwT > 0 ? Math.sin((1 - V.throwT / 0.24) * Math.PI) : 0;
    for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) {
      if (hold || thr > 0) {
        const k = hold ? 1 : 0;
        armSet(a, P.sway.x - s * 0.06 * k - s * thr * 0.04, -P.sway.y + 0.12 * k + Math.sin(t * 3 + s) * 0.006 - thr * 0.05, 0.03 * k - thr * 0.38, 0.35 * k - thr * 0.3, s * 0.22 * k, s * 0.35 * k);
        continue;
      }
      const front = S.act !== 0, drop = front ? 0.015 : 0, sh = front && S.act === 2 ? rand(-0.004, 0.004) : 0;
      armSet(a, P.sway.x + s * drop * 0.35 + sh, Math.sin(t * 2.2 + s) * 0.01 - P.sway.y - (1 - intro) * 0.4 - drop + sh, drop * 0.25);
    }
  }
};

/* the impaled pose for a player target */
if (typeof PT !== 'undefined') {
  const ap0 = PT.apply;
  PT.apply = function (t, op, g) {
    if (op === 'impale') { const x = this.st(t); this.setPose(t, x, P_CLENCH, clamp(+g.d || 0.85, 0.2, 2), 'impaled'); return; }
    return ap0.call(this, t, op, g);
  };
}

/* plug The World in */
Object.assign(KITS, { tw: TWK });
{
  const _ms = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'tw9') return TWM.model(standId, skinId); return _ms(standId, skinId); };
  const _clear = SK.clear;
  SK.clear = function () { TWK.reset(); return _clear.call(this); };
  const _des = StandCtl.desummon;
  StandCtl.desummon = function (silent) { if (this.summoned) { TWK.bar = null; TWK.dome = null; if (TWK.dn) TWK.endDonut(); } return _des.call(this, silent); };
  const _tag = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'tw') {
      if (TWK.kn && TWK.kn.ph === 'hold') s = 'KNIVES · CLICK TO THROW ALL TEN';
      else if (TWK.bar) s = 'MUDA MUDA MUDA';
      else if (TWK.dn && TWK.dn.wait) s = 'DONUT · THEY HAVE FIVE SECONDS';
    }
    if (!s) return _tag.call(this);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  // knives and holes move every frame
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try { Knv.update(dt); TWHole.update(dt); TQ.tick(dt); } catch (e) { console.warn('TW', e); }
    return r;
  };
  const sw0 = Game.setWorld;
  Game.setWorld = function () { Knv.clear(); TQ.clear(); return sw0.apply(this, arguments); };
  // messages: knives others threw, the ten keys, holes, and answers
  const fx0 = Coop.onFx;
  Coop.onFx = function (m) {
    const d = m.data || {};
    if (d.k === 'kn' || d.k === 'tq' || d.k === 'tqr' || d.k === 'hole') {
      if (m.sameTab || !this.live()) return;
      if (d.k === 'kn' && Array.isArray(d.a)) {
        for (const a of d.a.slice(0, 12)) { if (!Array.isArray(a) || a.length !== 6 || !a.every(Number.isFinite)) continue; const p = V3(a[0], a[1], a[2]); if (p.distanceTo(Player.pos) > 160) continue; Knv.spawn(p, ptV3(a.slice(3), 60), { mine: false, frozen: !!d.fz && TS.frozen }); }
      } else if (d.k === 'tq' && d.to === this.me()) TQ.start(m, d);
      else if (d.k === 'tqr' && d.to === this.me()) TWK.onTqr(m, d);
      else if (d.k === 'hole') {
        if (d.p === this.me()) TWHole.mine = performance.now();
        else { const rp = this.remotes.get(d.p); if (rp) { rp._holeAt = performance.now(); TWHole.apply(rp.hum); } }
      }
      return;
    }
    return fx0.call(this, m);
  };
  // a player with a hole in them gets it closed when they're back up
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.call(this, dt);
    if (this.hum._hole && !this.dn && this.hp > 0 && performance.now() - (this._holeAt || 0) > 4000) TWHole.remove(this.hum);
    return r;
  };
  // my own body, when I'm the one who got run through
  if (typeof DeathCam !== 'undefined') {
    const dcs0 = DeathCam.start;
    DeathCam.start = function () {
      const r = dcs0.apply(this, arguments);
      if (TWHole.mine && performance.now() - TWHole.mine < 3000 && this.on && this.on.hum) TWHole.apply(this.on.hum);
      return r;
    };
  }
}
