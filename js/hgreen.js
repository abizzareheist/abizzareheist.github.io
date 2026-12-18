'use strict';
/* =====================================================================
   hgreen.js: HIEROPHANT GREEN (Legendary).
   A slim, floating body of glossy green with a pale web of lines over
   it, like the skin of a melon. White armour on the shoulders, chest,
   hips, arms and shins; a white mouth guard and narrow yellow eyes. Its
   body is really a bundle of strings, and it can unravel into them.

     M1 Emerald Shot. A quick flick of three emeralds.
     1  Emerald Splash. It brings its hands together, they glow, and a
        burst of sixteen emeralds blasts out.
     2  Tentacle. It unravels an arm into a long green tentacle: catch
        whoever you aim at, lift them, slam them and drag them to you.
        Aim at a wall instead and it pulls you there like a zip line.
     3  Barrier. Strings shoot out and stretch across everything within
        20 m for 30 seconds. Anyone who touches one sets it off: emeralds
        fire from both ends of that string straight at them, and you
        feel where they are. Your own emeralds that hit a string
        RICOCHET off it toward the nearest enemy, faster and stronger
        each bounce (up to five bounces).
     4  20 m Emerald Splash. It rises over you and spins its web wide;
        then every string fires at everyone inside it at once, and it
        finishes with one huge wave.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.hg = {
  name: 'Hierophant Green', rarity: 'legendary', pal: ['#25bd54', '#eef3ea', '#f4d23c'], feat: 'hg9', kit: 'hg', cry: 'HIEROPHANT GREEN!', ability: 'Emerald Splash', front: [1, 2, 3, 4],
  desc: "A Stand made of strings. Click to flick emeralds. 1 Emerald Splash: a burst of sixteen emeralds. 2 Tentacle: catch whoever you aim at, lift them, slam them and drag them to you; aim at a wall and it pulls you there. 3 Barrier: strings stretch across everything within 20 m. Anyone who touches one gets shot from both ends of it, and your own emeralds ricochet off the strings toward the nearest enemy, faster and stronger every bounce. 4 20 m Emerald Splash: every string fires at everyone inside the web at once, then one huge wave."
};
if (!ARROW_POOL.includes('hg')) ARROW_POOL.push('hg');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.hg = '#2f9a4c';
const HG_R = 20, HG_WEB_LIFE = 30;
const _hgV = new THREE.Vector3(), _hgW = new THREE.Vector3(), _hgQ = new THREE.Quaternion(), _hgZ = new THREE.Vector3(0, 0, 1), _hgY = new THREE.Vector3(0, 1, 0);

/* the closest two segments get: p1-q1 and p2-q2. Returns the distance and where along the first (0..1) */
function hgSegSeg(p1, q1, p2, q2) {
  const d1x = q1.x - p1.x, d1y = q1.y - p1.y, d1z = q1.z - p1.z, d2x = q2.x - p2.x, d2y = q2.y - p2.y, d2z = q2.z - p2.z;
  const rx = p1.x - p2.x, ry = p1.y - p2.y, rz = p1.z - p2.z;
  const a = d1x * d1x + d1y * d1y + d1z * d1z, e = d2x * d2x + d2y * d2y + d2z * d2z, f = d2x * rx + d2y * ry + d2z * rz;
  let s, t;
  if (a < 1e-9 && e < 1e-9) { s = 0; t = 0; }
  else if (a < 1e-9) { s = 0; t = clamp(f / e, 0, 1); }
  else {
    const c = d1x * rx + d1y * ry + d1z * rz;
    if (e < 1e-9) { t = 0; s = clamp(-c / a, 0, 1); }
    else {
      const b = d1x * d2x + d1y * d2y + d1z * d2z, den = a * e - b * b;
      s = den > 1e-9 ? clamp((b * f - c * e) / den, 0, 1) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
    }
  }
  const x = p1.x + d1x * s - (p2.x + d2x * t), y = p1.y + d1y * s - (p2.y + d2y * t), z = p1.z + d1z * s - (p2.z + d2z * t);
  return { d: Math.sqrt(x * x + y * y + z * z), s, t };
}

/* ======================= the model ======================= */
const HGM = {
  _melon: {},
  /* emerald: bright cells that glow in the middle and go dark at their edges (a melon's skin, lit from inside) */
  melon(base) {
    if (this._melon[base]) return this._melon[base];
    return (this._melon[base] = Tex.make(256, 256, (g, w, hh) => {
      const id = g.createImageData(w, hh), D = id.data, rnd = mulberry32(4242), pts = [];
      for (let i = 0; i < 44; i++) pts.push([rnd() * w, rnd() * hh]);
      const cb = new THREE.Color(base), cl = cb.clone().multiplyScalar(0.3), cd = cb.clone().lerp(new THREE.Color('#b8ffb0'), 0.34);
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
        let d1 = 1e9, d2 = 1e9;
        for (const [px, py] of pts) { let dx = Math.abs(x - px); dx = Math.min(dx, w - dx); let dy = Math.abs(y - py); dy = Math.min(dy, hh - dy); const d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
        const e = Math.sqrt(d2) - Math.sqrt(d1), k = clamp(1 - e / 7.5, 0, 1), sh = Math.pow(Math.max(0, 1 - Math.sqrt(d1) / 17), 1.4);
        const i = (y * w + x) * 4;
        D[i] = (lerp(lerp(cb.r, cd.r, sh), cl.r, k * 0.9)) * 255; D[i + 1] = (lerp(lerp(cb.g, cd.g, sh), cl.g, k * 0.9)) * 255; D[i + 2] = (lerp(lerp(cb.b, cd.b, sh), cl.b, k * 0.9)) * 255; D[i + 3] = 255;
      }
      g.putImageData(id, 0, 0);
    }, { repeat: true }));
  },
  _glow: null,
  glowTex() {
    if (this._glow) return this._glow;
    return (this._glow = Tex.make(64, 64, (g, w, hh) => { const gr = g.createRadialGradient(w / 2, hh / 2, 0, w / 2, hh / 2, w / 2); gr.addColorStop(0, 'rgba(235,255,235,1)'); gr.addColorStop(0.3, 'rgba(90,255,140,0.75)'); gr.addColorStop(1, 'rgba(20,200,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); }));
  },
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.32, metalness: 0.12 }, o || {}));
    const tex = this.melon(pal[0]);
    return {
      M, pal,
      body: std('#ffffff', { map: tex, roughness: 0.22, metalness: 0.08, emissive: '#0f8f3a', emissiveMap: tex, emissiveIntensity: 0.55 }),
      armor: std(pal[1], { roughness: 0.3, metalness: 0.22, emissive: pal[1], emissiveIntensity: 0.05, side: THREE.DoubleSide }),
      dark: std(SF.dark(pal[0], 0.4), { roughness: 0.4 }),
      eye: std(pal[2], { emissive: pal[2], emissiveIntensity: 0.9, roughness: 0.25 }),
      glow: new THREE.SpriteMaterial({ map: this.glowTex(), color: '#9dffb8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
    };
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId);
    const hum = new Humanoid({
      skin: X.pal[0], skinMat: X.body, shirtMat: X.body, pantsMat: X.body, shoeMat: X.armor, gloveMat: X.body, body: 'n',
      height: 1.1, bulk: 0.96, chestW: 1.02, arm: 1.05, leg: 1.16, sleeves: 'none', hair: 'Bald', hiFace: true,
      face: { skin: X.pal[0], eyes: 'Fierce', eyeColor: X.pal[2], mouth: 'Neutral', hairColor: X.pal[0], browColor: X.pal[0] }
    });
    const J = hum.j, d = hum.dim, r = hum.headR, A = hum.accGroup;
    hum.headMesh.material = X.body;
    Buff.noEars(hum);
    const { fz } = Buff.body(hum, { mat: X.body, line: X.dark, k: 0.92, waist: 0.54, chest: 1.08, glutes: false });
    const E = Buff.E, ch = J.chest, sp = J.spine, sy = py => hum.spineY(py), bar = (par, pts, r0, r1, m = X.armor) => mesh(taperTube(new THREE.CatmullRomCurve3(pts), 16, 10, u => lerp(r0, r1, u)), m, par);
    // the face: a white brow, long slanted yellow eyes, a white guard from the cheeks down to the chin, a disc on the crown
    E(A, X.dark, 0, 0.05 * r, 0.5 * r, 0.8 * r, 0.3 * r, 0.52 * r);
    for (const s of [-1, 1]) {
      E(A, X.eye, s * 0.33 * r, 0.06 * r, 0.9 * r, 0.2 * r, 0.085 * r, 0.1 * r, 0, s * 0.34, s * 0.34);
      bar(A, [V3(s * 0.06 * r, 0.14 * r, 1.04 * r), V3(s * 0.36 * r, 0.27 * r, 0.96 * r), V3(s * 0.74 * r, 0.36 * r, 0.66 * r), V3(s * 0.96 * r, 0.3 * r, 0.2 * r)], 0.05 * r, 0.085 * r);
      bar(A, [V3(s * 0.9 * r, -0.06 * r, 0.3 * r), V3(s * 0.78 * r, -0.36 * r, 0.58 * r), V3(s * 0.42 * r, -0.74 * r, 0.8 * r), V3(s * 0.1 * r, -0.98 * r, 0.82 * r)], 0.11 * r, 0.09 * r);
      E(A, X.armor, s * 0.95 * r, 0.06 * r, 0, 0.12 * r, 0.3 * r, 0.3 * r); E(A, X.dark, s * 1.03 * r, 0.06 * r, 0, 0.07 * r, 0.17 * r, 0.17 * r);
    }
    { const n = mesh(roundedBox(0.15 * r, 0.82 * r, 0.16 * r, 0.06 * r), X.armor, A, 0, -0.38 * r, 0.99 * r); n.rotation.x = 0.12; E(A, X.armor, 0, -0.86 * r, 0.8 * r, 0.24 * r, 0.17 * r, 0.2 * r); }
    for (const s of [-1, 1]) for (const x of [0.17, 0.31]) { const g = mesh(roundedBox(0.06 * r, 0.3 * r, 0.06 * r, 0.02 * r), X.armor, A, s * x * r, -0.5 * r, (1.0 - x * 0.42) * r); g.rotation.set(0.2, 0, s * -0.16); }
    { const c = mesh(new THREE.CylinderGeometry(0.3 * r, 0.36 * r, 0.1 * r, 20), X.armor, A, 0, 1.07 * r, 0.18 * r); c.rotation.x = 0.2; const c2 = mesh(new THREE.CylinderGeometry(0.17 * r, 0.17 * r, 0.12 * r, 16), X.dark, A, 0, 1.085 * r, 0.183 * r); c2.rotation.x = 0.2; }
    bar(A, [V3(0, 1.04 * r, -0.12 * r), V3(0, 0.72 * r, -0.8 * r), V3(0, 0.0, -1.06 * r), V3(0, -0.5 * r, -0.86 * r)], 0.09 * r, 0.06 * r);
    // the neck: stacked white rings
    for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.062 * d.sq + i * 0.004, 0.011, 8, 24), i % 2 ? X.dark : X.armor, J.neck, 0, 0.055 - i * 0.02, -0.006).rotation.x = Math.PI / 2;
    // the shoulders: soft white tubes arching from the neck out over each arm, one behind the other
    const tw2 = d.tw;
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) {
      const z = 0.085 - i * 0.043, o = Math.abs(i - 1.8) * 0.012;
      bar(ch, [V3(s * 0.055, -0.005 + o * 0.2, z * 0.8), V3(s * tw2 * 0.62, 0.058 - o, z), V3(s * (tw2 + 0.045), 0.048 - o, z * 1.12), V3(s * (tw2 + 0.108 - o), -0.03, z * 1.18)], 0.016, 0.0225);
      E(ch, X.armor, s * (tw2 + 0.108 - o), -0.03, z * 1.18, 0.024, 0.027, 0.022);
    }
    // the chest: two white bars coming down off the shoulders into a pointed plate, two ribs under each arm
    const zc = y => fz(0, y), yP = sy(0.74);
    Buff.plate(sp, X.armor, [[-0.078, 0.05], [-0.028, 0.034], [0.028, 0.034], [0.078, 0.05], [0.062, -0.012], [0.02, -0.07], [-0.02, -0.07], [-0.062, -0.012]], 0.032, 0, yP, zc(yP) + 0.026, 0.24).rotation.x = -0.04;
    { const e1 = mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.014, 18), X.dark, sp, 0, yP - 0.008, zc(yP) + 0.043); e1.rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(0.021, 0.0055, 8, 20), X.armor, sp, 0, yP - 0.008, zc(yP) + 0.05); }
    for (const s of [1, -1]) {
      bar(sp, [V3(s * 0.066, yP + 0.032, fz(0.066, yP + 0.03) + 0.018), V3(s * tw2 * 0.62, sy(0.9), fz(s * tw2 * 0.62, sy(0.9)) + 0.018), V3(s * tw2 * 0.86, sy(0.985), 0.03)], 0.02, 0.024);
      for (const [py, l] of [[0.6, 0.6], [0.49, 0.5]]) { const x0 = tw2 * 0.98 * (py > 0.55 ? 0.86 : 0.74), y = sy(py); bar(sp, [V3(s * x0 * 0.98, y + 0.035, -0.05), V3(s * x0 * 1.06, y + 0.012, 0.025), V3(s * x0 * l * 1.25, y - 0.012, fz(s * x0 * l * 1.25, y - 0.012) + 0.006)], 0.0165, 0.011); }
      bar(sp, [V3(s * 0.05, sy(0.97), -0.075), V3(s * 0.075, sy(0.72), -hum.surfZ(0.72, 0.075) - 0.03), V3(s * 0.045, sy(0.38), -hum.surfZ(0.38, 0.045) - 0.014)], 0.02, 0.013);
    }
    // the hips: a white belt and a smooth plate between the legs
    { const b = mesh(new THREE.TorusGeometry(1, 0.1, 8, 30), X.armor, J.hips, 0, 0.066, 0); b.rotation.x = Math.PI / 2; b.scale.set(d.pw * 0.53, d.pd * 0.6, 0.2); }
    Buff.plate(J.hips, X.armor, [[-0.075, 0.05], [0.075, 0.05], [0.098, 0.022], [0.034, -0.052], [0.02, -0.094], [-0.02, -0.094], [-0.034, -0.052], [-0.098, 0.022]], 0.036, 0, 0.004, d.pd * 0.56, 0.3);
    E(J.hips, X.armor, 0, -0.075, d.pd * 0.3, 0.034, 0.05, 0.07); E(J.hips, X.armor, 0, 0.0, -d.pd * 0.5, 0.075, 0.07, 0.03);
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', ring = (par, y, R0, w) => { const t = mesh(new THREE.TorusGeometry(R0, w, 8, 22), X.armor, par, 0, y, 0); t.rotation.x = Math.PI / 2; return t; };
      bar(J.hips, [V3(s * 0.05, 0.03, d.pd * 0.6), V3(s * d.pw * 0.5, 0.0, d.pd * 0.42), V3(s * d.pw * 0.6, -0.02, 0)], 0.02, 0.016);
      // white rings above the elbow, a cap on it, a flared gauntlet, studs down the back of the hand
      ring(J['sh' + k], -d.ua * 0.8, d.ur * 1.12, 0.014); ring(J['sh' + k], -d.ua * 0.69, d.ur * 1.2, 0.011);
      E(J['el' + k], X.armor, 0, 0, -d.fr * 0.45, d.fr * 1.08, d.fr * 1.25, d.fr * 0.95);
      mesh(new THREE.CylinderGeometry(d.fr * 1.24, d.fr * 1.02, d.fa * 0.3, 18), X.armor, J['el' + k], 0, -d.fa * 0.82, 0); ring(J['el' + k], -d.fa * 0.67, d.fr * 1.24, 0.011); ring(J['el' + k], -d.fa * 0.97, d.fr * 1.06, 0.009);
      E(J['hand' + k], X.armor, s * 0.026, -0.045, 0.004, 0.012, 0.03, 0.028);
      // the legs: a ring on the thigh, a round cap on the knee, white greaves with a green strip, pointed shoes
      ring(J['hip' + k], -d.thigh * 0.5, d.tr * 1.24, 0.013); ring(J['hip' + k], -d.thigh * 0.82, d.tr * 1.02, 0.013);
      E(J['knee' + k], X.armor, 0, 0.008, d.sr * 0.72, d.sr * 1.0, d.sr * 1.25, d.sr * 0.74); E(J['knee' + k], X.dark, 0, 0.008, d.sr * 1.34, d.sr * 0.42, d.sr * 0.5, d.sr * 0.2);
      { const g = mesh(new THREE.CylinderGeometry(d.sr * 1.52, d.sr * 1.0, d.shin * 0.68, 22), X.armor, J['knee' + k], 0, -d.shin * 0.5, -d.sr * 0.12); void g; ring(J['knee' + k], -d.shin * 0.16, d.sr * 1.5, 0.011); ring(J['knee' + k], -d.shin * 0.84, d.sr * 1.02, 0.012); }
      E(J['knee' + k], X.armor, 0, -d.shin * 0.32, -d.sr * 0.5, d.sr * 1.36, d.shin * 0.34, d.sr * 1.2);
      E(J['knee' + k], X.body, 0, -d.shin * 0.46, d.sr * 0.98, d.sr * 0.4, d.shin * 0.22, d.sr * 0.36);
      const toe = mesh(new THREE.ConeGeometry(0.038, 0.13, 14), X.armor, J['foot' + k], 0, -0.03, 0.165); toe.rotation.x = Math.PI / 2; toe.scale.z = 0.7;
    }
    weldStand(hum.root);
    hum.root.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
    const glow = new THREE.Sprite(X.glow); glow.scale.setScalar(0.01);
    const root = new THREE.Group(); root.add(hum.root); root.add(glow);
    return { root, hum, j: J, X, glow, kit: 'hg', kind: 'hg', side: 1, preview: { s: 0.66, y: 0.05 }, idle(t, dt) { HGM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 floating, waiting · 1 a flick of emeralds · 2 hands together, glowing · 3 the splash
     4 a tentacle out of its arm · 5 strings bursting out of it · 6 risen, arms wide · 7 the last wave */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    const s = m.side || 1, mir = P => Pose3.mir(P, s);
    let P, rate = 16, glow = 0;
    const hang = { hipL: [-0.18, 0, 0.05], kneeL: [0.42], footL: [0.55, 0, 0], hipR: [-0.05, 0, -0.05], kneeR: [0.3], footR: [0.5, 0, 0] };
    switch (act) {
      case 1: P = Object.assign({ spine: [0.06, 0, 0], head: [0.05, 0, 0], shL: [-1.3, 0, -0.5], elL: [-0.55, 0.3, 0], handL: [0, 0, -0.4], shR: [-1.3, 0, 0.5], elR: [-0.55, -0.3, 0], handR: [0, 0, 0.4] }, hang); rate = 24; glow = 0.4; break;
      case 2: P = { spine: [-0.06, 0, 0], head: [0.12, 0, 0], shL: [-1.05, 0, -0.6], elL: [-1.25, 0.3, 0], handL: [0, 0, -0.5], shR: [-1.05, 0, 0.6], elR: [-1.25, -0.3, 0], handR: [0, 0, 0.5], hipL: [-1.15, 0, 0.1], kneeL: [1.7], footL: [0.6, 0, 0], hipR: [0.05, 0, -0.04], kneeR: [0.18], footR: [0.4, 0, 0] }; rate = 14; glow = 1; break;
      case 3: P = Object.assign({ spine: [0.14, 0, 0], head: [-0.02, 0, 0], shL: [-1.52, 0, -0.18], elL: [-0.08], handL: [0.2, 0, 0], shR: [-1.52, 0, 0.18], elR: [-0.08], handR: [0.2, 0, 0] }, { hipL: [-0.55, 0, 0.08], kneeL: [0.8], footL: [0.5, 0, 0], hipR: [0.25, 0, -0.05], kneeR: [0.2], footR: [0.45, 0, 0] }); rate = 26; glow = 0.6; break;
      case 4: P = mir(Object.assign({ spine: [0.1, -0.3, 0], head: [-0.04, 0.26, 0], shR: [-1.6, 0, 0.1], elR: [-0.04], handR: [0.1, 0, 0], shL: [-0.5, 0, -0.4], elL: [-1.4] }, hang)); rate = 24; break;
      case 5: P = Object.assign({ spine: [-0.2, 0, 0], head: [-0.25, 0, 0], shL: [-0.35, 0, 1.45], elL: [-0.2], handL: [0, 0, 0.6], shR: [-0.35, 0, -1.45], elR: [-0.2], handR: [0, 0, -0.6] }, hang); rate = 18; break;
      case 6: P = { spine: [-0.28, Math.sin(t * 1.6) * 0.15, 0], head: [-0.3, 0, 0], shL: [-0.6, 0, 1.7], elL: [-0.15], shR: [-0.6, 0, -1.7], elR: [-0.15], hipL: [-0.1, 0, 0.25], kneeL: [0.3], footL: [0.6, 0, 0], hipR: [-0.1, 0, -0.25], kneeR: [0.3], footR: [0.6, 0, 0] }; rate = 10; glow = 0.5; break;
      case 7: P = { spine: [0.3, 0, 0], head: [-0.1, 0, 0], shL: [-1.55, 0, -0.15], elL: [-0.05], shR: [-1.55, 0, 0.15], elR: [-0.05], hipL: [-0.6, 0, 0.1], kneeL: [0.9], footL: [0.5, 0, 0], hipR: [0.2, 0, -0.1], kneeR: [0.3], footR: [0.5, 0, 0] }; rate = 28; glow = 1; break;
      default: P = Object.assign({ spine: [0.02, 0, 0], head: [0.06, Math.sin(t * 0.6) * 0.18, 0], shL: [-0.12, 0, 0.18], elL: [-0.5, -0.3, 0], shR: [-0.12, 0, -0.18], elR: [-0.5, 0.3, 0] }, hang);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
    // it floats
    m.hum.root.position.y = damp(m.hum.root.position.y, 0.14 + Math.sin(t * 1.8) * 0.05, 8, dt);
    // the green glow gathering between its hands
    m._gl = damp(m._gl || 0, glow, act === 2 ? 4 : 10, dt);
    m.glow.visible = m._gl > 0.02;
    if (m.glow.visible) {
      m.root.updateMatrixWorld(true);
      m.hum.j.handL.getWorldPosition(_hgV); m.hum.j.handR.getWorldPosition(_hgW); _hgV.add(_hgW).multiplyScalar(0.5);
      m.glow.position.copy(m.root.worldToLocal(_hgV)); m.glow.scale.setScalar(0.12 + m._gl * (0.32 + Math.sin(t * 9) * 0.04)); m.X.glow.opacity = Math.min(0.95, m._gl);
    }
  }
};

/* ======================= emeralds in flight ======================= */
const HGE = {
  list: [], gem: null, trail: null, N: 420, _d: new THREE.Object3D(),
  init() {
    if (!this.gem) {
      const g = new THREE.OctahedronGeometry(0.075, 0); g.scale(0.72, 0.72, 1.8);
      this.gem = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#36ef7c', emissive: '#17ff62', emissiveIntensity: 0.9, roughness: 0.14, metalness: 0.32, flatShading: true }), this.N);
      const tg = new THREE.CylinderGeometry(1, 0.15, 1, 6, 1, true); tg.translate(0, -0.5, 0); tg.rotateX(Math.PI / 2);
      this.trail = new THREE.InstancedMesh(tg, new THREE.MeshBasicMaterial({ color: '#59ff8f', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), this.N);
      for (const o of [this.gem, this.trail]) { o.frustumCulled = false; o.count = 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
    }
    if (this.gem.parent !== R.scene) R.scene.add(this.gem, this.trail);
  },
  /* p, v; o: mine, dmg, web (whose strings it bounces off: 'me' or a peer) */
  spawn(p, v, o = {}) {
    this.init();
    if (this.list.length >= this.N) this.list.shift();
    const e = { p: p.clone(), v: v.clone(), t: 0, mine: !!o.mine, dmg: o.dmg || 7, web: o.web || 'me', n: 0, hit: new Set(), skip: -1, sp: v.length() };
    this.list.push(e); return e;
  },
  /* a burst toward a point from p: n emeralds, spread, speed */
  burst(p, to, n, spread, speed, o = {}) {
    const f = to.clone().sub(p).normalize(), rt = Math.abs(f.y) < 0.95 ? V3(-f.z, 0, f.x).normalize() : V3(1, 0, 0), up = rt.clone().cross(f).normalize(), out = [];
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), k = Math.sqrt(Math.random()) * spread, v = f.clone().addScaledVector(rt, Math.cos(a) * k).addScaledVector(up, Math.sin(a) * k).normalize().multiplyScalar(speed * rand(0.92, 1.08));
      const q = p.clone().addScaledVector(rt, rand(-0.06, 0.06)).addScaledVector(up, rand(-0.06, 0.06));
      this.spawn(q, v, o); out.push([...q.toArray(), ...v.toArray()]);
    }
    return out;
  },
  update(dt) {
    const L = this.list;
    for (let i = L.length - 1; i >= 0; i--) {
      const e = L[i]; e.t += dt;
      if (e.t > 2.6) { L.splice(i, 1); continue; }
      const len = e.v.length() * dt, dir = _hgV.copy(e.v).normalize().clone();
      const w = PSweep.world(e.p, dir, len), lim = w ? w.t : len;
      // someone else's emeralds are only for show: they stop at people but hurt nobody
      const b = PSweep.body(e.p, dir, lim, 0.06, e.hit);
      const sH = e.n < 5 ? HGW.cross(e.web, e.p, dir, b ? b.t : lim, e.skip) : null;
      if (sH && (!b || sH.t < b.t)) { this.ricochet(e, sH); continue; }
      if (b) {
        const x = b.x; e.hit.add(x);
        if (e.mine) { G3.hurt(x, e.dmg, { stun: 0.25, dir: dir.clone(), force: 2 }); Sfx.punch(x.pos); }
        FX.particles(b.p, 4, FX.geo.spark, FX.mat('#7dffa8', true), 3.5, 0.22, 4);
        L.splice(i, 1); continue;
      }
      if (w) { FX.particles(w.p.clone().addScaledVector(w.n, 0.04), 5, FX.geo.chunk, FX.mat('#3df08a', true), 2.6, 0.3, 9); L.splice(i, 1); continue; }
      e.p.addScaledVector(dir, len);
    }
    // draw them all in two calls
    if (!this.gem) return;
    const D = this._d; let n = 0;
    for (const e of L) {
      D.position.copy(e.p); D.quaternion.setFromUnitVectors(_hgZ, _hgW.copy(e.v).normalize()); D.scale.setScalar(1 + e.n * 0.18); D.updateMatrix(); this.gem.setMatrixAt(n, D.matrix);
      D.scale.set(0.045 + e.n * 0.012, 0.045 + e.n * 0.012, Math.min(0.9, e.t * 30) * (0.7 + e.n * 0.25)); D.updateMatrix(); this.trail.setMatrixAt(n, D.matrix);
      n++;
    }
    this.gem.count = n; this.trail.count = n;
    this.gem.instanceMatrix.needsUpdate = true; this.trail.instanceMatrix.needsUpdate = true;
  },
  /* off a string: toward the nearest enemy it can see, faster and harder; or a mirror bounce if nobody's there */
  ricochet(e, H) {
    const p = H.p, S = H.s, sd = S.d;
    e.p.copy(p); e.n++; e.skip = H.i; e.dmg *= 1.25; e.sp = Math.min(70, e.sp * 1.12);
    S.glow = 0.25;
    let best = null, bd = 24;
    for (const x of G3.all()) {
      if (x.dead || e.hit.has(x)) continue;
      const c = G3.chest(x), L = c.distanceTo(p); if (L > bd || L < 0.3) continue;
      const dv = c.clone().sub(p).normalize(); if (PSweep.world(p, dv, L - 0.3)) continue;
      bd = L; best = c;
    }
    let nv;
    if (best) nv = best.clone().sub(p).normalize();
    else { const v = e.v.clone().normalize(), along = sd.clone().multiplyScalar(v.dot(sd)), perp = v.clone().sub(along); nv = along.sub(perp).add(V3(rand(-0.15, 0.15), rand(-0.1, 0.2), rand(-0.15, 0.15))).normalize(); }
    e.v.copy(nv).multiplyScalar(e.sp);
    // a bright ping where it bounced
    FX.particles(p, 6, FX.geo.spark, FX.mat('#c8ffd8', true), 4.5, 0.2, 2);
    Perf.init(); const ring = new THREE.Mesh(Perf.unit.ring, new THREE.MeshBasicMaterial({ color: '#9dffbd', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.position.copy(p); ring.lookAt(R.camera.position);
    const fx = FX.add(ring, 0.22, (o) => { const k = o.t / o.life; o.obj.scale.setScalar(0.08 + k * 0.45); o.obj.material.opacity = 0.85 * (1 - k); }); fx.own = true;
    if (p.distanceToSquared(Player.pos) < 900 && (HGE._pt = (HGE._pt || 0) + 1) % 2 === 0) Sfx.tone({ freq: 1500 + e.n * 260, to: 2300 + e.n * 300, type: 'triangle', gain: 0.035 * (Sfx.distGain ? Sfx.distGain(p) : 1), dur: 0.08 });
    if (e.n === 1 && e.mine) HGK.tell('ric', 'Ricochet! Emeralds that hit your strings bounce toward the nearest enemy, faster and stronger every bounce.', 2800);
  },
  clear() { this.list.length = 0; if (this.gem) { this.gem.count = 0; this.trail.count = 0; } }
};

/* ======================= the web of strings ======================= */
/* Each string is drawn like a laser: a bright, near-white green core with a soft green glow round it.
   It's a flat strip that always turns to face you, and it never gets thinner than a couple of pixels,
   so strings far away stay crisp lines instead of flickering out. One draw for a whole web. */
const HGW_VS = `
attribute vec3 aA;
attribute vec3 aB;
attribute vec2 aW;
uniform float uPx;
varying float vX;
varying float vG;
varying float vU;
varying float vL;
varying float vSeed;
void main() {
  vec3 dir = aB - aA;
  vec3 P = aA + dir * position.x;
  vec3 toCam = cameraPosition - P;
  vec3 side = cross(dir, toCam);
  float sl = length(side);
  side = sl > 1e-6 ? side / sl : vec3(0.0, 1.0, 0.0);
  float hw = max(0.045, length(toCam) * uPx) * aW.x * (1.0 + 0.8 * aW.y);
  P += side * position.y * hw;
  vX = position.y; vG = aW.y; vU = position.x; vL = length(dir); vSeed = aA.x * 1.7 + aB.z * 0.9;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}`;
const HGW_FS = `
uniform float uT;
varying float vX;
varying float vG;
varying float vU;
varying float vL;
varying float vSeed;
void main() {
  float x = abs(vX);
  float inner = 1.0 - smoothstep(0.03, 0.13, x);
  float core = 1.0 - smoothstep(0.1, 0.34, x);
  float halo = exp(-x * 3.0) * (1.0 - smoothstep(0.7, 1.0, x));
  // a slow, faint light running along the string (no flashing)
  float run = 0.9 + 0.1 * sin(vU * vL * 0.8 - uT * 3.0 + vSeed);
  vec3 green = vec3(0.1, 0.95, 0.28);
  // a white-green hot line in the middle of a vivid green core
  vec3 col = mix(green * 1.15, vec3(0.8, 1.0, 0.75) * 1.2, inner * (0.75 + 0.25 * vG));
  // the core covers what's behind it, and the glow tints it a little, so strings still read against bright daylight walls
  float a = max(core * 0.96, halo * 0.3) * run;
  vec3 rgb = col * core * run * (1.0 + 0.4 * vG) + green * halo * (1.0 - core) * (0.5 + 0.45 * vG) * run;
  if (a < 0.004) discard;
  gl_FragColor = vec4(rgb, a);
}`;
const HGW = {
  webs: new Map(), bgeo: null, bmat: null,
  mats() {
    if (this.bmat) return;
    // one strip, 24 steps along it and two sides across; each string is an instance stretched between its ends
    const g = new THREE.BufferGeometry(), N = 24, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { pos.push(i / N, -1, 0, i / N, 1, 0); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    this.bgeo = g;
    this.bmat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uPx: { value: 0.006 } }, vertexShader: HGW_VS, fragmentShader: HGW_FS,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
    });
  },
  beams(n) {
    const g = new THREE.InstancedBufferGeometry();
    g.index = this.bgeo.index; g.setAttribute('position', this.bgeo.getAttribute('position'));
    const dyn = (k) => new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * k), k).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aA', dyn(3)); g.setAttribute('aB', dyn(3)); g.setAttribute('aW', dyn(2));
    g.instanceCount = n;
    const m = new THREE.Mesh(g, this.bmat); m.frustumCulled = false; m.renderOrder = 4;
    return m;
  },
  /* where strings can be tied: shot out in every direction from c, to the first wall (or down to the ground) */
  anchors(c, n) {
    const out = [];
    for (let i = 0; i < n * 3 && out.length < n; i++) {
      const a = (out.length / n) * TAU + rand(-0.25, 0.25), el = rand(-0.45, 0.75), dir = V3(Math.cos(el) * Math.sin(a), Math.sin(el), Math.cos(el) * Math.cos(a));
      const w = PSweep.world(c, dir, HG_R);
      let p;
      if (w) p = w.p.clone().addScaledVector(dir, -0.03);
      else { p = c.clone().addScaledVector(dir, rand(9, HG_R)); const fy = floorUnder(p.clone().add(V3(0, 1.5, 0))); if (!Number.isFinite(fy)) continue; p.y = Math.max(fy + 0.02, Math.min(p.y, fy + 0.02 + (el > 0.3 ? 3 : 0))); if (el <= 0.3) p.y = fy + 0.02; }
      if (p.distanceTo(c) < 2.2) continue;
      out.push({ p, a: Math.atan2(p.x - c.x, p.z - c.z) });
    }
    return out.sort((x, y) => x.a - y.a);
  },
  /* tie strings across the area round c: pairs of anchors on opposite-ish sides, at all heights */
  plan(c, n) {
    const A = this.anchors(c, Math.round(n * 1.3)), m = A.length, pairs = [];
    if (m < 4) return pairs;
    for (let i = 0; i < n; i++) {
      const a = A[i % m], b = A[(i + Math.floor(m * rand(0.32, 0.62))) % m];
      if (a === b || a.p.distanceTo(b.p) < 3) continue;
      pairs.push([a.p.clone(), b.p.clone()]);
    }
    // a few low tripwires right round you
    for (let i = 0; i < 5; i++) { const ang = rand(0, TAU), q = c.clone().add(V3(Math.sin(ang) * rand(3, 7), 0, Math.cos(ang) * rand(3, 7))), fy = floorUnder(q.clone().add(V3(0, 1.5, 0))); if (!Number.isFinite(fy)) continue; q.y = fy + rand(0.25, 1.4); const o = A[Math.floor(rand(0, m))]; pairs.push([q, o.p.clone()]); }
    return pairs;
  },
  make(key, pairs, life, mine, from) {
    this.mats(); this.drop(key);
    const g = this.beams(pairs.length); R.scene.add(g);
    const strings = pairs.map(([a, b], i) => {
      const d = b.clone().sub(a), L = d.length();
      return { i, a, b, d: d.normalize(), L, alive: true, glow: 0, gk: 0, cut: 0, k: 0, dl: rand(0, 0.25) };
    });
    const W = { key, g, strings, t: 0, life, mine, from: from ? from.clone() : null, c: from ? from.clone() : pairs.length ? pairs[0][0].clone() : V3(), chk: 0, hot: new Map() };
    if (strings.length) { const c = V3(); for (const s of strings) c.add(s.a).add(s.b); W.c = c.multiplyScalar(1 / (strings.length * 2)); if (from) W.c.lerp(from, 0.5); }
    this.webs.set(key, W); return W;
  },
  drop(key) {
    const W = this.webs.get(key); if (!W) return;
    if (W.g.parent) W.g.parent.remove(W.g);
    // the strip shape is shared; only this web's own per-string data goes
    for (const k of ['aA', 'aB', 'aW']) W.g.geometry.deleteAttribute(k);
    W.g.geometry.dispose();
    this.webs.delete(key);
  },
  /* the first live string an emerald's step passes over */
  cross(key, p, dir, len, skip) {
    const W = this.webs.get(key); if (!W || !W.strings.length) return null;
    const q = _hgW.copy(p).addScaledVector(dir, len);
    let best = null;
    for (const S of W.strings) {
      if (!S.alive || S.k < 1 || S.i === skip) continue;
      const r = hgSegSeg(p, q, S.a, S.b);
      if (r.d < 0.12 && (!best || r.s < best.s)) best = { s: r.s, S, ts: r.t };
    }
    if (!best) return null;
    return { t: best.s * len, p: p.clone().addScaledVector(dir, best.s * len), s: best.S, i: best.S.i };
  },
  snap(key, i) {
    const W = this.webs.get(key); if (!W) return;
    const S = W.strings[i]; if (!S || !S.alive) return;
    S.alive = false; S.cut = 0.3;   // it thins away over a third of a second
    const mid = S.a.clone().lerp(S.b, 0.5);
    FX.particles(mid, 5, FX.geo.spark, FX.mat('#8dffb0', true), 3, 0.25, 4);
  },
  update(dt) {
    if (this.bmat) {
      this.bmat.uniforms.uT.value += dt;
      // at least ~4 pixels of glow either side, whatever the distance
      const cam = R.camera; this.bmat.uniforms.uPx.value = 4.2 * 2 * Math.tan((cam.fov || 70) * Math.PI / 360) / Math.max(300, innerHeight);
    }
    for (const [key, W] of this.webs) {
      W.t += dt;
      if (W.t > W.life) { this.drop(key); if (key === 'me' && Coop.live && Coop.live()) Coop.emit('fx', { k: 'hgx', i: -1 }); continue; }
      const fade = Math.min(1, (W.life - W.t) / 1.5), G = W.g.geometry;
      const A = G.getAttribute('aA'), B = G.getAttribute('aB'), Wd = G.getAttribute('aW');
      for (const S of W.strings) {
        const j = S.i;
        let w = 0;
        if (S.alive) {
          if (S.k < 1) S.k = Math.min(1, Math.max(0, (W.t - S.dl) / 0.35));
          w = fade;
        } else if (S.cut > 0) { S.cut = Math.max(0, S.cut - dt); w = fade * S.cut / 0.3; }
        if (w <= 0) { Wd.setXY(j, 0, 0); continue; }
        const kk = smooth(S.k), a = W.from && S.k < 1 ? _hgV.copy(W.from).lerp(S.a, kk) : S.a;
        A.setXYZ(j, a.x, a.y, a.z);
        const b = W.from && S.k < 1 ? _hgV.copy(W.from).lerp(S.b, kk) : S.b;
        B.setXYZ(j, b.x, b.y, b.z);
        if (S.glow > 0) S.glow -= dt;
        S.gk = damp(S.gk, S.glow > 0 ? 1 : 0, 14, dt);
        Wd.setXY(j, w, S.gk);
      }
      A.needsUpdate = true; B.needsUpdate = true; Wd.needsUpdate = true;
      if (W.mine) this.trip(W, dt);
    }
  },
  /* my web: anyone who touches a string sets it off */
  trip(W, dt) {
    if ((W.chk -= dt) > 0) return; W.chk = 0.05;
    const now = performance.now();
    for (const x of G3.all()) {
      if (x.dead || x.pos.distanceTo(W.c) > HG_R + 6) continue;
      const lo = G3.isP(x) ? G3.chest(x).add(V3(0, -0.85, 0)) : x.pos.clone().add(V3(0, 0.12, 0)), hi = G3.isP(x) ? G3.chest(x).add(V3(0, 0.5, 0)) : x.pos.clone().add(V3(0, 1.62, 0));
      for (const S of W.strings) {
        if (!S.alive || S.k < 1) continue;
        if (hgSegSeg(lo, hi, S.a, S.b).d > 0.3) continue;
        if ((W.hot.get(x) || 0) > now) continue;
        W.hot.set(x, now + 350);
        this.fire(W, S, x);
        break;
      }
    }
  },
  fire(W, S, x) {
    this.snap(W.key, S.i);
    const c = G3.chest(x), out = [];
    for (const end of [S.a, S.b]) {
      const from = end.clone().addScaledVector(c.clone().sub(end).normalize(), 0.15);
      out.push(...HGE.burst(from, c, 5, 0.05, 40, { mine: true, dmg: 7, web: 'me' }));
    }
    Sfx.tone({ freq: 880, to: 1760, type: 'triangle', gain: 0.05 * (Sfx.distGain ? Sfx.distGain(c) : 1), dur: 0.12 });
    HGSense.mark(x);
    HGK.tell('trip', "Someone touched a string. Emeralds fire from both ends of it, and you can feel where they are.", 2800);
    if (typeof Coop !== 'undefined' && Coop.live()) { Coop.emit('fx', { k: 'hgx', i: S.i }); Coop.emit('fx', { k: 'hge', a: out.slice(0, 12).map(r => r.map(q => +q.toFixed(2))), w: 1 }); }
  },
  clear() { for (const k of [...this.webs.keys()]) this.drop(k); }
};

/* ======================= what you feel through the strings ======================= */
const HGSense = {
  el: null, marks: new Map(), pool: [],
  mark(x) { this.marks.set(x, performance.now() + 4000); },
  update() {
    const now = performance.now();
    for (const [x, u] of this.marks) if (u < now || x.dead) this.marks.delete(x);
    if (!this.marks.size) { if (this.el) this.el.hidden = true; return; }
    if (!this.el) {
      document.head.append(h('style', { id: 'hgCss' }, `#hgSense{position:fixed;inset:0;pointer-events:none;z-index:9}
#hgSense .l{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:2px;font:800 10px/1 Arial,sans-serif;color:#d8ffe2;letter-spacing:.08em;text-shadow:0 1px 3px #000}
#hgSense .l svg{width:20px;height:24px;filter:drop-shadow(0 0 4px #2bff74)}`));
      this.el = h('div', { id: 'hgSense' }); document.body.append(this.el);
    }
    this.el.hidden = false;
    const cam = R.camera, W = innerWidth, Hh = innerHeight; let n = 0;
    for (const x of this.marks.keys()) {
      const p = G3.chest(x).project(cam);
      if (p.z > 1 || p.z < -1 || Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1) continue;
      let L = this.pool[n];
      if (!L) {
        const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 20 24');
        const g = document.createElementNS(NS, 'path'); g.setAttribute('d', 'M10 1 18 8 10 23 2 8Z'); g.setAttribute('fill', '#36ef7c'); g.setAttribute('stroke', '#e6ffe9'); g.setAttribute('stroke-width', '1.2'); s.append(g);
        const f = document.createElementNS(NS, 'path'); f.setAttribute('d', 'M2 8h16M10 1 6 8l4 15 4-15z'); f.setAttribute('fill', 'none'); f.setAttribute('stroke', '#0d5a2a'); f.setAttribute('stroke-width', '0.9'); s.append(f);
        L = { el: h('div', { class: 'l' }) }; L.el.append(s, h('span', {}, 'FELT')); this.el.append(L.el); this.pool.push(L);
      }
      n++; L.el.hidden = false; L.el.style.left = ((p.x + 1) / 2 * W).toFixed(0) + 'px'; L.el.style.top = ((1 - p.y) / 2 * Hh).toFixed(0) + 'px';
    }
    for (let i = n; i < this.pool.length; i++) this.pool[i].el.hidden = true;
  },
  clear() { this.marks.clear(); if (this.el) this.el.hidden = true; }
};

/* ======================= a green tentacle ======================= */
class HGRope {
  constructor(mat) { this.m = new THREE.Mesh(new THREE.BufferGeometry(), mat || HGRope.mat()); this.m.frustumCulled = false; R.scene.add(this.m); }
  static mat() { return HGRope._m || (HGRope._m = new THREE.MeshStandardMaterial({ color: '#ffffff', map: HGM.melon(STANDS.hg.pal[0]), roughness: 0.25, metalness: 0.08, emissive: '#1d6a34', emissiveIntensity: 0.25 })); }
  set(a, b, t, k = 1) {
    if (this.m.parent !== R.scene) R.scene.add(this.m);
    const n = 22, pts = [], end = a.clone().lerp(b, k), L = a.distanceTo(end), side = V3(b.z - a.z, 0, a.x - b.x).normalize();
    for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(end, u), w = Math.sin(u * Math.PI); p.y -= w * 0.05 * L; p.addScaledVector(side, Math.sin(u * 8 - t * 14) * 0.08 * w); p.y += Math.cos(u * 7 - t * 11) * 0.05 * w; pts.push(p); }
    this.m.geometry.dispose(); this.m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.032, 6, false);
    this.m.visible = true;
  }
  hide() { this.m.visible = false; }
  dispose() { if (this.m.parent) this.m.parent.remove(this.m); this.m.geometry.dispose(); }
}

/* ======================= the kit ======================= */
const HGK = {
  act: 0, actT: 0, side: 1, splash: null, tent: null, ult: null, told: {}, rope: null, coils: null,
  keys: [['M1', 'Emerald Shot'], ['1', 'Emerald Splash'], ['2', 'Tentacle'], ['3', 'Barrier'], ['4', '20 m Emerald Splash'], ['R', 'Return']],
  ckeys: [],
  reset() { if (this.tent) this.endTent(true); this.splash = null; this.ult = null; this.act = 0; this.actT = 0; },
  web() { return HGW.webs.get('me'); },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const W = this.web(), n = W ? W.strings.filter(s => s.alive).length : 0;
    return [
      ['M1', 'Emerald Shot', cd.hgm, 0.45],
      ['1', 'Emerald Splash', this.splash ? 0 : cd.hgs, 6],
      ['2', this.tent ? (this.tent.zip ? 'Tentacle · pulling you' : 'Tentacle · caught') : 'Tentacle (aim at someone or a wall)', this.tent ? 0 : cd.hgt, 10],
      ['3', W ? `Barrier · ${n} strings · ${Math.ceil(W.life - W.t)}s` : 'Barrier', W ? 0 : cd.hgw, 20],
      ['4', this.ult ? '20 m EMERALD SPLASH' : '20 m Emerald Splash', this.ult ? 0 : cd.hgu, 50]];
  },
  busy() { return !!(this.splash || this.tent || this.ult); },
  tell(k, s, ms = 3000) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.hgm || 0) <= 0 && !this.busy()) this.shot();
    if (Input.pressed('Ability1')) { if (!this.busy() && (cd.hgs || 0) <= 0) this.startSplash(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.hgt || 0) <= 0) this.startTent(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (this.web()) { this.pullWeb(); } else if (!this.busy() && (cd.hgw || 0) <= 0) this.castWeb(26, 0.45); else Sfx.deny(); }
    if (Input.pressed('Ability4')) { if (!this.busy() && (cd.hgu || 0) <= 0) this.startUlt(); else Sfx.deny(); }
  },
  tick(dt) {
    if (this.splash) this.tickSplash(dt);
    if (this.tent) this.tickTent(dt);
    if (this.ult) this.tickUlt(dt);
    StandCtl.act = this.ult ? this.ult.act : this.tent ? 4 : this.splash ? this.splash.act : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (!StandCtl.summoned && this.busy()) this.reset();
    if (!StandCtl.summoned && this.web()) this.pullWeb(true);
  },
  casing() { },
  /* i-frames: the tentacle's catch and pull, and the whole 20 m Emerald Splash */
  iframes() { return !!(this.ult || (this.tent && this.tent.ph !== 'shoot')); },
  onDamage(d, from) { if (this.iframes()) { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; } return d; },
  preMove() {
    const T = this.tent;
    if (T && T.zip && T.ph === 'zip') { const d = T.p.clone().sub(Player.pos); d.y += 0.6; const L = d.length(); d.normalize(); Player.vel.x = d.x * 19; Player.vel.z = d.z * 19; Player.vel.y = d.y * 19 + 1.2; void L; return; }
    if (this.ult || (T && !T.zip && T.ph !== 'shoot')) { Player.vel.x = 0; Player.vel.z = 0; }
  },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), r = SK.right(f), sc = Math.min(1, 0.01 + S.t * 6);
    if (this.ult) { const p = Player.pos.clone().addScaledVector(f, 0.7); p.y += this.ult.act === 7 ? 1.6 : 2.4; m.root.position.lerp(p, 1 - Math.exp(-6 * dt)); m.root.rotation.y = Math.atan2(f.x, f.z); m.root.scale.setScalar(sc); return; }
    if (S.act === 5) { const p = Player.pos.clone().addScaledVector(f, 0.9).addScaledVector(r, 0.3); p.y += 0.5; m.root.position.lerp(p, 1 - Math.exp(-12 * dt)); m.root.rotation.y = Math.atan2(f.x, f.z); m.root.scale.setScalar(sc); return; }
    if (standFrontAct('hg', S.act)) { const FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p, 1 - Math.exp(-22 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(sc); return; }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; HGM.pose(m, act, t, dt); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, standFrontAct('hg', S.act), S.act, S.t); },
  hands() {
    const m = StandCtl.model;
    if (m && m.hum) { m.root.updateMatrixWorld(true); m.hum.j.handL.getWorldPosition(_hgV); m.hum.j.handR.getWorldPosition(_hgW); return _hgV.clone().add(_hgW).multiplyScalar(0.5).addScaledVector(StandCtl.fwd(), 0.12); }
    return R.camera.position.clone().addScaledVector(Player.forward(), 1.0);
  },
  handR() { const m = StandCtl.model; if (m && m.hum) { m.hum.j[this.side > 0 ? 'handR' : 'handL'].getWorldPosition(_hgV); return _hgV.clone(); } return G3.hand(1); },
  send(out) { if (out.length && typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'hge', a: out.slice(0, 20).map(r => r.map(q => +q.toFixed(2))) }); },
  /* ---- M1 ---- */
  shot() {
    StandCtl.cd.hgm = 0.45; this.act = 1; this.actT = 0.26;
    const o = this.hands(), aim = PSweep.aim(80).p;
    this.send(HGE.burst(o, aim, 3, 0.03, 44, { mine: true, dmg: 7, web: 'me' }));
    Sfx.noise({ type: 'bandpass', freq: 2400, sweep: -1200, q: 1.5, gain: 0.16, dur: 0.1 });
    StandCtl.noise();
  },
  /* ---- 1: Emerald Splash ---- */
  startSplash() {
    StandCtl.cd.hgs = 6; this.splash = { t: 0, act: 2, fired: false };
    Sfx.tone({ freq: 300, to: 900, type: 'sine', gain: 0.05, dur: 0.38 });
  },
  tickSplash(dt) {
    const S = this.splash; S.t += dt;
    if (!S.fired && S.t >= 0.36) {
      S.fired = true; S.act = 3;
      const o = this.hands(), aim = PSweep.aim(80).p;
      this.send(HGE.burst(o, aim, 16, 0.1, 40, { mine: true, dmg: 8, web: 'me' }));
      FX.text(Player.pos.clone().add(V3(0, 2.2, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'EMERALD SPLASH!', '#5cff8e', 0.42, 1.1);
      Sfx.noise({ type: 'bandpass', freq: 1800, sweep: -900, q: 0.9, gain: 0.3, dur: 0.3 }); Player.kick -= 0.02;
      this.tell('splash', this.web() ? 'Emerald Splash: fire into your web and the emeralds ricochet off the strings toward enemies.' : 'Emerald Splash. Put up a Barrier (3) and your emeralds will ricochet off its strings toward enemies.');
      StandCtl.noise();
    }
    if (S.t >= 0.7) this.splash = null;
  },
  /* ---- 2: Tentacle ---- */
  startTent() {
    const r = G3.ray(22, 0.75);
    let T;
    if (r.x) T = { ph: 'shoot', t: 0, x: r.x, zip: false, p0: r.x.pos.clone() };
    else if (r.wall && r.t > 2.5) T = { ph: 'shoot', t: 0, x: null, zip: true, p: r.point.clone() };
    else { UI.toast('Aim at someone, or at a wall to pull yourself there.', '', 1700); Sfx.deny(); return; }
    StandCtl.cd.hgt = 10; this.tent = T; this.side = 1;
    this.rope = this.rope || new HGRope();
    Sfx.noise({ type: 'bandpass', freq: 800, sweep: 1800, q: 1.1, gain: 0.22, dur: 0.25 });
  },
  tickTent(dt) {
    const T = this.tent; T.t += dt;
    const x = T.x, hand = this.handR(), t = SK.t;
    if (!T.zip && (!x || x.dead || x.pos.distanceTo(Player.pos) > 30)) { this.endTent(false); return; }
    const tp = T.zip ? T.p : G3.chest(x);
    this.rope.set(hand, tp, t, T.ph === 'shoot' ? Math.min(1, T.t / 0.2) : 1);
    if (T.ph === 'shoot') {
      if (T.t < 0.2) return;
      T.t = 0;
      if (T.zip) { T.ph = 'zip'; FX.particles(T.p, 6, FX.geo.spark, FX.mat('#7dffa8', true), 3, 0.25, 4); this.tell('zip', 'Tentacle: aimed at a wall, it pulls you there.', 2200); return; }
      T.ph = 'lift'; G3.hurt(x, 12, { stun: 1 }); Sfx.punch(x.pos); FX.text(G3.head(x).add(V3(0, 0.4, 0)), 'CAUGHT', '#7dffa8', 0.32, 0.8);
      return;
    }
    if (T.ph === 'zip') {
      const L = Player.pos.distanceTo(T.p);
      if (L < 1.7 || T.t > 1.4) { Player.vel.multiplyScalar(0.3); Player.vel.y = 3.5; this.endTent(false); }
      return;
    }
    const yaw = G3.faceMe(x.pos);
    if (T.ph === 'lift') {
      const k = smooth(Math.min(1, T.t / 0.45)), p = T.p0.clone(); p.y += k * 1.7;
      G3.hold(x, p, yaw, 1.2, 'choke');
      if (T.t >= 0.45) { T.ph = 'slam'; T.t = 0; }
      return;
    }
    if (T.ph === 'slam') {
      const k = Math.min(1, T.t / 0.14), p = T.p0.clone(); p.y += (1 - k * k) * 1.7;
      G3.hold(x, p, yaw, 1.2, 'choke');
      if (T.t >= 0.14) {
        T.ph = 'pull'; T.t = 0; T.from = T.p0.clone();
        G3.hurt(x, 22, { stun: 1.2 }); Sfx.punch(x.pos); FX.ring(T.p0.clone().add(V3(0, 0.05, 0)), '#7dffa8', 1.8, 0.35);
        FX.particles(T.p0.clone().add(V3(0, 0.1, 0)), 10, FX.geo.chunk, FX.mat('#8a857c'), 3, 0.5, 9.8); Player.kick -= 0.02;
      }
      return;
    }
    if (T.ph === 'pull') {
      const k = smooth(Math.min(1, T.t / 0.4)), to = G3.front(1.8), p = T.from.clone().lerp(to, k); p.y = lerp(T.from.y, to.y, k) + Math.sin(k * Math.PI) * 0.6;
      G3.hold(x, p, G3.faceMe(p), 1.2, 'choke');
      if (T.t >= 0.4) this.endTent(false);
    }
  },
  endTent(silent) {
    const T = this.tent; this.tent = null;
    if (this.rope) this.rope.hide();
    if (T && T.x && !T.x.dead && !T.zip && T.ph !== 'shoot') G3.release(T.x, { stun: silent ? 0.3 : 0.8 });
  },
  /* ---- 3: Barrier ---- */
  castWeb(n, life) {
    const c = Player.pos.clone().add(V3(0, 1.1, 0)), pairs = HGW.plan(c, n);
    if (pairs.length < 4) { UI.toast("There's nothing here to tie strings to.", '', 1800); Sfx.deny(); return null; }
    const from = this.hands();
    const W = HGW.make('me', pairs, HG_WEB_LIFE, true, from);
    StandCtl.cd.hgw = 20; this.act = 5; this.actT = life;
    FX.text(Player.pos.clone().add(V3(0, 2.3, 0)).addScaledVector(StandCtl.fwd(), 1.6), 'HIEROPHANT BARRIER', '#5cff8e', 0.38, 1.1);
    Sfx.noise({ type: 'highpass', freq: 2200, sweep: 1500, q: 0.8, gain: 0.14, dur: 0.6 });
    this.tell('web', 'Barrier: anyone who touches a string gets shot from both ends of it. Fire emeralds into the web and they ricochet toward enemies. 3 again pulls the strings back.', 4200);
    if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'hgw', s: pairs.map(([a, b]) => [...a.toArray(), ...b.toArray()].map(q => +q.toFixed(2))), l: HG_WEB_LIFE, f: from.toArray().map(q => +q.toFixed(2)) });
    return W;
  },
  pullWeb(silent) {
    HGW.drop('me'); StandCtl.cd.hgw = Math.max(StandCtl.cd.hgw || 0, 6);
    if (!silent) Sfx.whoosh();
    if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'hgx', i: -1 });
  },
  /* ---- 4: 20 m Emerald Splash ---- */
  startUlt() {
    StandCtl.cd.hgu = 50;
    let W = this.web();
    if (!W || W.c.distanceTo(Player.pos) > 12) W = this.castWeb(36, 0);
    if (!W) { StandCtl.cd.hgu = 0; return; }
    W.t = Math.min(W.t, 1); W.life = Math.max(W.life, 20);
    this.ult = { t: 0, ph: 'rise', act: 6, wave: 0 };
    FX.text(Player.pos.clone().add(V3(0, 2.8, 0)).addScaledVector(StandCtl.fwd(), 1.6), '20 METER EMERALD SPLASH!', '#5cff8e', 0.44, 1.5);
    Sfx.tone({ freq: 140, to: 420, type: 'sawtooth', gain: 0.05, dur: 1.0 });
  },
  tickUlt(dt) {
    const U = this.ult; U.t += dt;
    const W = this.web();
    if (U.ph === 'rise') { if (W) for (const S of W.strings) if (S.alive) S.glow = Math.max(S.glow, 0.05); if (U.t >= 0.9) { U.ph = 'fire'; U.t = 0; } return; }
    if (U.ph === 'fire') {
      if ((U.wave -= dt) <= 0 && W) {
        U.wave = 0.1;
        const alive = W.strings.filter(s => s.alive && s.k >= 1), xs = G3.all().filter(x => !x.dead && x.pos.distanceTo(W.c) < HG_R).slice(0, 10), out = [];
        if (alive.length) for (let i = 0; i < 7; i++) {
          const S = pick(alive), from = S.a.clone().lerp(S.b, rand(0.1, 0.9)); S.glow = 0.15;
          const x = xs.length ? xs[i % xs.length] : null, to = x ? G3.chest(x) : W.c.clone().add(V3(rand(-4, 4), rand(-0.5, 1), rand(-4, 4)));
          out.push(...HGE.burst(from, to, 1, 0.02, 36, { mine: true, dmg: 6, web: 'me' }));
        }
        this.send(out);
        if (Math.random() < 0.5) Sfx.noise({ type: 'bandpass', freq: 2000, sweep: -800, q: 1.2, gain: 0.12, dur: 0.1 });
      }
      if (U.t >= 1.4) { U.ph = 'wave'; U.t = 0; U.act = 7; }
      return;
    }
    if (U.ph === 'wave') {
      if (!U.done && U.t >= 0.15) {
        U.done = true;
        const o = this.hands(), near = G3.cone(HG_R, 0.3)[0], to = near ? G3.chest(near) : PSweep.aim(60).p;
        this.send(HGE.burst(o, to, 30, 0.16, 42, { mine: true, dmg: 9, web: 'me' }));
        Sfx.noise({ type: 'bandpass', freq: 1500, sweep: -700, q: 0.8, gain: 0.35, dur: 0.4 }); Player.kick -= 0.03;
      }
      if (U.t >= 0.6) this.ult = null;
    }
  }
};
Object.assign(KITS, { hg: HGK });
if (typeof BORROW !== 'undefined') BORROW.hg = {
  name: 'Emerald Splash',
  start() { const o = R.camera.position.clone().addScaledVector(Player.forward(), 0.9); o.y -= 0.2; HGK.send(HGE.burst(o, PSweep.aim(80).p, 14, 0.1, 40, { mine: true, dmg: 7, web: 'me' })); Sfx.noise({ type: 'bandpass', freq: 1800, sweep: -900, q: 0.9, gain: 0.3, dur: 0.3 }); return { t: 0, act: 1 }; },
  tick(s, dt) { s.t += dt; return s.t > 0.4; }
};

/* ======================= wiring ======================= */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'hg9') return HGM.model(standId, skinId); return mk0(standId, skinId); };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { HGW.update(dt); HGE.update(dt); HGSense.update(); } catch (e) { console.warn('hgreen', e); } return r; };
  const clr0 = SK.clear;
  SK.clear = function () { HGK.reset(); return clr0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'hg' && StandCtl.summoned) {
      const W = HGK.web();
      if (HGK.ult) s = '20 METER EMERALD SPLASH';
      else if (HGK.tent) s = HGK.tent.zip ? 'TENTACLE · pulling you' : 'TENTACLE';
      else if (W) s = `BARRIER · ${W.strings.filter(q => q.alive).length} strings · 3 to pull them in`;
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
      if (d && d.kit === 'hg') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  // what others see: my tentacle, and my Stand risen over me
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this), T = HGK.tent;
    if (StandCtl.id === 'hg' && StandCtl.summoned && T && T.ph !== 'shoot') { const p = T.zip ? T.p : T.x && !T.x.dead ? G3.chest(T.x) : null; if (p) X.hgt = p.toArray().map(q => +q.toFixed(2)); }
    return X;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const X = this.X || {}, m = this.stand;
    if (m && m.kind === 'hg' && this.st === 0) {
      if (this.sa === 6 || this.sa === 7) { const f = V3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); m.root.position.copy(this.pos).addScaledVector(f, 0.7); m.root.position.y += this.sa === 7 ? 1.6 : 2.4; }
      const b = X.hgt;
      if (Array.isArray(b) && b.length === 3 && b.every(Number.isFinite)) { if (!this._hgR) this._hgR = new HGRope(); m.hum.j.handR.getWorldPosition(_hgV); this._hgR.set(_hgV.clone(), V3(b[0], b[1], b[2]), (this.t || 0)); }
      else if (this._hgR) this._hgR.hide();
    } else if (this._hgR) this._hgR.hide();
    return r;
  };
  const rpd0 = RemotePlayer.prototype.dispose;
  RemotePlayer.prototype.dispose = function () { if (this._hgR) { this._hgR.dispose(); this._hgR = null; } HGW.drop(this.peer); return rpd0.apply(this, arguments); };
  if (typeof Coop !== 'undefined') {
    const ofx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'hge' || d.k === 'hgw' || d.k === 'hgx') {
        if (m.sameTab || !this.live()) return;
        const ok = a => Array.isArray(a) && a.length === 6 && a.every(Number.isFinite);
        if (d.k === 'hge' && Array.isArray(d.a)) {
          for (const a of d.a.slice(0, 30)) if (ok(a)) { const p = V3(a[0], a[1], a[2]); if (p.distanceTo(Player.pos) < 160) HGE.spawn(p, V3(a[3], a[4], a[5]).clampLength(0, 70), { mine: false, web: m.peer }); }
        } else if (d.k === 'hgw' && Array.isArray(d.s)) {
          const pairs = d.s.slice(0, 44).filter(ok).map(a => [V3(a[0], a[1], a[2]), V3(a[3], a[4], a[5])]);
          const f = Array.isArray(d.f) && d.f.length === 3 && d.f.every(Number.isFinite) ? V3(d.f[0], d.f[1], d.f[2]) : null;
          if (pairs.length && pairs[0][0].distanceTo(Player.pos) < 200) HGW.make(m.peer, pairs, clamp(+d.l || HG_WEB_LIFE, 1, 40), false, f);
        } else if (d.k === 'hgx') { if (d.i === -1) HGW.drop(m.peer); else HGW.snap(m.peer, d.i | 0); }
        return;
      }
      return ofx0.apply(this, arguments);
    };
  }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { HGK.reset(); HGW.clear(); HGE.clear(); HGSense.clear(); } catch (e) { } return owx0.apply(this, arguments); };
}
