'use strict';
/* =====================================================================
   killerqueen.js: Killer Queen, a Pinnacle Stand.
     the model: pale lavender, cat ears, pink eyes, gold skull discs on the
     shoulders, hands, belt and boots, a studded purple belt and shorts with a
     tan strap, studded wristbands, ribbed forearms, diamond knee plates
     M1 punch
     1 Touch: a short dash with i-frames. Everything you brush past (people,
       cops, players, cars, signs and bins, anything you could pick up) is
       marked as a bomb for 10 seconds
     2 Bomb rock: set a rock down. It stays a bomb until it goes off: when
       someone steps on it, or you detonate. It crumbles after 20 seconds
     3 Detonate: every mark and every rock goes off, each in its own small
       pink blast
     4 Sheer Heart Attack: the little skull tank rolls out for 10 seconds,
       hunts whoever is nearest and blows up when it reaches them
   ===================================================================== */
STANDS.kq = {
  name: 'Killer Queen', rarity: 'pinnacle', pal: ['#efd2e6', '#5a2b6e', '#e2b443'], feat: 'kq9', kit: 'kq', cry: 'KILLER QUEEN!', ability: 'Bombs', front: true,
  desc: 'Click to punch. 1 is Touch: a short dash you cannot be hurt during. Anything you brush past (people, cops, players, cars, signs, bins, anything you could pick up) becomes a bomb for 10 seconds. 2 sets down a bomb rock; whoever steps on it sets it off, and it crumbles after 20 seconds. 3 detonates every bomb at once. 4 sends out Sheer Heart Attack for 10 seconds: it chases whoever is closest and explodes when it reaches them.'
};
if (!ARROW_POOL.includes('kq')) ARROW_POOL.push('kq');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.kq = '#c58ad8';

/* a gold disc with a skull stamped in it */
let _kqSkullTex = null;
function kqSkullTex() {
  if (_kqSkullTex) return _kqSkullTex;
  _kqSkullTex = Tex.make(128, 128, (g, w, h) => {
    const T2 = Math.PI * 2, gr = g.createRadialGradient(54, 48, 6, 64, 64, 64);
    gr.addColorStop(0, '#fff0b8'); gr.addColorStop(0.55, '#e2b443'); gr.addColorStop(1, '#8a6418');
    g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 63, 0, T2); g.fill();
    g.strokeStyle = '#7a5410'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 58, 0, T2); g.stroke();
    g.fillStyle = '#5a3a0c';
    g.beginPath(); g.ellipse(64, 56, 30, 28, 0, 0, T2); g.fill();
    g.beginPath(); g.roundRect ? g.roundRect(45, 68, 38, 24, 6) : g.rect(45, 68, 38, 24); g.fill();
    g.fillStyle = '#f1cf6a';
    g.beginPath(); g.ellipse(52, 60, 8, 9, 0.15, 0, T2); g.fill(); g.beginPath(); g.ellipse(76, 60, 8, 9, -0.15, 0, T2); g.fill();
    g.beginPath(); g.moveTo(64, 66); g.lineTo(59, 76); g.lineTo(69, 76); g.closePath(); g.fill();
    g.strokeStyle = '#f1cf6a'; g.lineWidth = 2.5; for (let x = 51; x <= 77; x += 6.5) { g.beginPath(); g.moveTo(x, 81); g.lineTo(x, 91); g.stroke(); }
    g.beginPath(); g.moveTo(47, 84); g.lineTo(81, 84); g.stroke();
  }, { repeat: false });
  return _kqSkullTex;
}

const KQM = {
  SG: new THREE.SphereGeometry(1, 8, 6),
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.48, metalness: 0.08 }, o || {}));
    const skin = pal[0], purple = pal[1], gold = pal[2];
    return {
      M, pal, skinC: skin,
      skin: std(skin, { roughness: 0.52 }),
      skinD: std(SF.mix(skin, purple, 0.3), { roughness: 0.5 }),
      purple: std(purple, { roughness: 0.55, emissive: purple, emissiveIntensity: 0.08 }),
      purpleD: std(SF.mix(purple, '#000000', 0.38), { roughness: 0.6 }),
      gold: std(gold, { metalness: 0.65, roughness: 0.3, emissive: gold, emissiveIntensity: 0.12 }),
      leather: std(SF.mix(purple, '#0d0a12', 0.82), { roughness: 0.34, metalness: 0.22 }), leatherD: std(SF.mix(purple, '#0d0a12', 0.66), { roughness: 0.42, metalness: 0.18 }), ink: std(SF.mix(skin, '#5c2358', 0.72), { roughness: 0.7 }), wrap: std('#f7f4ee', { roughness: 0.85 }),
      stud: std('#e8e2d2', { metalness: 0.85, roughness: 0.22 }),
      skull: new THREE.MeshStandardMaterial({ map: kqSkullTex(), metalness: 0.6, roughness: 0.32, emissive: gold, emissiveIntensity: 0.1 })
    };
  },
  disc(par, X, r, x, y, z, n) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.95, r * 0.24, 28), [X.gold, X.skull, X.gold]);
    m.position.set(x, y, z); m.quaternion.setFromUnitVectors(V3(0, 1, 0), n.clone().normalize()); par.add(m); return m;
  },
  /* Killer Queen: a pale pink, hard-muscled body with a cat's head: a flat crown and two tall pointed ears that
     carry on from the sides of the face. Black studded leather for the gloves, the crossed belts and the boots,
     a gold skull on each shoulder, at the buckle, the hips and the backs of the gloves, four short spikes down the
     back, and white wrapping round the thumbs. */
  model(standId, skinId) {
    const X = this.mats(standId, skinId);
    const hum = new Humanoid({
      skin: X.skinC, skinMat: X.skin, shirtMat: X.skin, pantsMat: X.skin, shoeMat: X.leather, gloveMat: X.leather, body: 'm', muscle: true,
      height: 1.09, bulk: 1.24, chestW: 1.14, arm: 1.36, leg: 1.1, sleeves: 'none', hair: 'Bald', hiFace: true,
      face: { skin: X.skinC, eyes: 'Fierce', eyeColor: '#ff4fa8', mouth: 'Neutral', hairColor: '#3a1f48', browColor: '#3a1f48', brow: 1.2, glow: true, lipLine: '#4a2a5c' },
      headMat: tex => new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.08, roughness: 0.45 })
    });
    const J = hum.j, d = hum.dim, r = hum.headR, A = hum.accGroup, E = Buff.E, sp = J.spine, W = d.tw;
    { const ft = hum.faceTex, fg = (ft.canvas || ft.image).getContext('2d'), k = ft.faceScale || 1; fg.setTransform(k, 0, 0, k, 0, 0); KQM.face(fg, X.skinC); fg.setTransform(1, 0, 0, 1, 0, 0); ft.needsUpdate = true; }
    Buff.noEars(hum); const { fz } = Buff.body(hum, { mat: X.skin, line: X.ink, hips: X.leather, waist: 0.64, chest: 1.05 });
    const ring = (par, mat, R0, tube, x, y, z, ax = Math.PI / 2) => { const t = mesh(new THREE.TorusGeometry(R0, tube, 8, 32), mat, par, x, y, z); t.rotation.x = ax; return t; };
    const stud = (par, x, y, z, s = 0.0085) => { const m = mesh(KQM.SG, X.stud, par, x, y, z); m.scale.setScalar(s); return m; };
    /* ---- the belts: one level, one slung across it, skulls at the buckle and hips ---- */
    const hp = J.hips, pw = d.pw, pd = d.pd;
    for (const [y, tilt, rx, rz, hh] of [[0.085, 0, 0.53, 0.6, 0.06], [0.02, 0.2, 0.57, 0.65, 0.05]]) {
      const g = grp(hp, 0, y, 0); g.rotation.z = tilt;
      const b = mesh(new THREE.CylinderGeometry(1, 1, hh, 40, 1, true), X.leatherD, g); b.scale.set(pw * rx, 1, pd * rz);
      for (const yy of [-1, 1]) { const t = ring(g, X.leather, 1, 0.03, 0, yy * hh * 0.5, 0); t.scale.set(pw * rx, pd * rz, 0.22); }
      for (let i = 0; i < 20; i++) { const a = (i + 0.5) / 20 * TAU; stud(g, Math.sin(a) * pw * (rx + 0.015), 0, Math.cos(a) * pd * (rz + 0.015), 0.0095); }
    }
    mesh(roundedBox(pw * 1.0, 0.12, pd * 1.06, 0.06), X.leather, hp, 0, -0.03, 0);
    KQM.disc(hp, X, 0.062, 0, 0.055, pd * 0.68 + 0.012, V3(0, 0.05, 1)).scale.set(0.86, 1, 1.18);
    for (const s of [1, -1]) KQM.disc(hp, X, 0.04, s * pw * 0.5, 0.02, pd * 0.42, V3(s * 0.8, 0, 0.75));
    /* ---- four short spikes between the shoulder blades and the small of the back ---- */
    for (const [py, h1] of [[0.9, 0.06], [0.76, 0.085], [0.61, 0.085], [0.46, 0.06]]) { const z = -hum.surfZ(py, 0) - 0.012, c = mesh(new THREE.ConeGeometry(0.023, h1, 10), X.stud, sp, 0, hum.spineY(py), z - h1 * 0.36); c.rotation.x = -Math.PI / 2 - 0.15; ring(sp, X.leather, 0.024, 0.006, 0, hum.spineY(py), z, 0); }
    /* ---- arms ---- */
    const ua = d.ua, fa = d.fa, fr = d.fr, ur = d.ur;
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', sh = J['sh' + k], el = J['el' + k], hand = J['hand' + k];
      // the sun-rimmed skull on the shoulder
      { const g = grp(sh, s * ur * 1.72, ur * 0.12, ur * 0.12); g.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(s, 0.3, 0.3).normalize());
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = mesh(new THREE.ConeGeometry(0.014, 0.03, 4), X.gold, g, Math.sin(a) * 0.062, 0.002, Math.cos(a) * 0.062); c.rotation.set(Math.cos(a) * Math.PI / 2, 0, -Math.sin(a) * Math.PI / 2); }
        KQM.disc(g, X, 0.056, 0, 0.004, 0, V3(0, 1, 0)); }
      // ribbed sleeves above the elbow and on the forearm, as if the skin were quilted
      for (const y of [0.6, 0.72, 0.84]) { const t = ring(sh, X.skinD, ur * (1.28 - y * 0.12), 0.0048, 0, -ua * y, 0); t.scale.y = 1.06; }
      for (const y of [0.2, 0.33, 0.46]) ring(el, X.skinD, fr * (1.42 - y * 0.42), 0.0048, 0, -fa * y, 0.002);
      // the gauntlet: black leather, studded rims, loose strap round the wrist, skull on the back of the hand
      mesh(new THREE.CylinderGeometry(fr * 1.46, fr * 1.16, fa * 0.32, 22), X.leather, el, 0, -fa * 0.8, 0);
      for (const y of [0.64, 0.95]) { const R0 = fr * (y < 0.8 ? 1.48 : 1.2); ring(el, X.leatherD, R0, 0.009, 0, -fa * y, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; stud(el, Math.sin(a) * (R0 + 0.006), -fa * y, Math.cos(a) * (R0 + 0.006), 0.0075); } }
      { const t = ring(el, X.leatherD, fr * 1.5, 0.008, 0, -fa * 0.79, 0); t.rotation.set(Math.PI / 2 + 0.3, 0, s * 0.2); }
      KQM.disc(hand, X, 0.029, s * 0.036, -0.045, -0.002, V3(s, 0.05, 0));
      for (let i = 0; i < 4; i++) stud(hand, s * 0.032, -0.083, 0.024 - i * 0.016, 0.0062);
      { const th = mesh(capsule(0.0155, 0.032), X.wrap, hand, 0, -0.052, 0.05); th.rotation.x = 0.5; for (const y of [-0.012, 0, 0.012]) ring(hand, X.skinD, 0.016, 0.0022, 0, -0.052 + y, 0.05 - y * 0.5, Math.PI / 2 + 0.5); }
      /* ---- legs: knee plates and tall studded boots ---- */
      const kn = J['knee' + k], shn = d.shin, sr = d.sr;
      { const kp = mesh(new THREE.OctahedronGeometry(1, 0), X.leather, kn, 0, 0.01, sr * 1.02); kp.scale.set(0.06, 0.08, 0.034); const k2 = mesh(new THREE.OctahedronGeometry(1, 0), X.gold, kn, 0, 0.01, sr * 1.02 + 0.016); k2.scale.set(0.034, 0.046, 0.026); }
      mesh(new THREE.CylinderGeometry(sr * 1.42, sr * 1.12, shn * 0.56, 22), X.leather, kn, 0, -shn * 0.7, -0.004);
      for (const y of [0.43, 0.72]) { const R0 = sr * (y < 0.5 ? 1.45 : 1.3); ring(kn, X.leatherD, R0, 0.01, 0, -shn * y, -0.004); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; stud(kn, Math.sin(a) * (R0 + 0.007), -shn * y, Math.cos(a) * (R0 + 0.007) - 0.004, 0.008); } }
      KQM.disc(kn, X, 0.032, 0, -shn * 0.57, sr * 1.4, V3(0, 0.1, 1));
      KQM.disc(J['foot' + k], X, 0.024, s * 0.052, -0.03, 0.02, V3(s, 0.2, 0));
      for (let i = 0; i < 4; i++) stud(J['foot' + k], (i - 1.5) * 0.022, 0.004, 0.1 - Math.abs(i - 1.5) * 0.012, 0.0075);
    }
    /* ---- head: the sides run straight up into the ears, the crown between them is flat ---- */
    hum.headMesh.scale.set(0.9, 1.1, 0.96);
    { const g = new THREE.CylinderGeometry(0.8 * r, 0.93 * r, 0.62 * r, 30, 1); mesh(g, X.skin, A, 0, 0.56 * r, -0.03 * r).scale.set(1.02, 1, 1.02); ring(A, X.skinD, 0.81 * r, 0.022 * r, 0, 0.87 * r, -0.03 * r); }
    for (const s of [1, -1]) {
      const ear = grp(A, s * 0.6 * r, 0.8 * r, -0.04 * r); ear.rotation.set(-0.06, s * 0.2, 0);
      Buff.plate(ear, X.skin, [[-0.36 * r * s, -0.12 * r], [0.3 * r * s, -0.3 * r], [0.34 * r * s, 0.98 * r]].sort((a, b) => s * (a[0] - b[0]) || a[1] - b[1]), 0.3 * r, 0, 0, 0, 0.12);
      Buff.plate(ear, X.leather, [[-0.16 * r * s, 0.02 * r], [0.2 * r * s, -0.06 * r], [0.26 * r * s, 0.66 * r]].sort((a, b) => s * (a[0] - b[0]) || a[1] - b[1]), 0.04 * r, s * 0.02 * r, 0, 0.16 * r, 0.12);
      mesh(new THREE.ConeGeometry(0.035 * r, 0.16 * r, 6), X.leather, ear, s * 0.33 * r, 1.0 * r, 0);
      for (const y of [-0.02, -0.16]) Buff.seam(A, X.ink, [V3(s * 0.93 * r, (y + 0.1) * r, 0.2 * r), V3(s * 0.96 * r, y * r, 0.0), V3(s * 0.92 * r, (y + 0.06) * r, -0.3 * r)], 0.016 * r, 8);
    }
    void fz; void W;
    Buff.still(hum.root); weldStand(hum.root);
    return { root: hum.root, hum, j: J, M: X.M, kit: 'kq', kind: 'kq', side: 1, idle(t, dt) { KQM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* the face: pale, pink cat eyes with slit pupils and a dark wing toward the temples, thin purple lips */
  face(g, skin) {
    const W = 512, H = 256, cx = 128, ey = 116, ex = 30, my = 164, T2 = Math.PI * 2;
    g.clearRect(0, 0, W, H); g.fillStyle = skin; g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(cx, 120, 12, cx, 130, 150); gr.addColorStop(0, 'rgba(255,255,255,0.1)'); gr.addColorStop(1, 'rgba(60,20,80,0.22)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const line = (w, c, p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };
    for (const s of [-1, 1]) {
      const x = cx + s * ex; g.save(); g.translate(x, ey); g.rotate(-s * 0.1); g.scale(1.32, 1.6); g.translate(-x, -ey);
      g.fillStyle = 'rgba(90,40,110,0.18)'; g.beginPath(); g.ellipse(x, ey, 20, 12, 0, 0, T2); g.fill();
      g.beginPath(); g.moveTo(x - s * 14, ey + 2); g.quadraticCurveTo(x, ey - 9, x + s * 15, ey - 4); g.quadraticCurveTo(x + s * 2, ey + 7, x - s * 14, ey + 2); g.closePath();
      g.fillStyle = '#ffc4e2'; g.fill();
      g.save(); g.clip();
      g.fillStyle = '#ff4fa8'; g.beginPath(); g.arc(x + s * 1, ey - 1, 6, 0, T2); g.fill();
      g.fillStyle = '#ffd0ea'; g.beginPath(); g.arc(x + s * 2.5, ey - 3, 1.6, 0, T2); g.fill();
      g.fillStyle = '#2a0a24'; g.beginPath(); g.ellipse(x + s * 1, ey - 1, 1.3, 5, 0, 0, T2); g.fill();
      g.restore();
      line(3.4, '#7a1f58', [x - s * 14, ey + 2, x, ey - 9, x + s * 15, ey - 4]);
      // the wing back toward the temple, and the line under the eye
      g.fillStyle = '#7a1f58'; g.beginPath(); g.moveTo(x + s * 12, ey - 5); g.lineTo(x + s * 30, ey - 12); g.lineTo(x + s * 15, ey + 1); g.closePath(); g.fill();
      line(1.6, 'rgba(122,31,88,0.6)', [x - s * 10, ey + 8, x, ey + 11, x + s * 12, ey + 6]);
      line(2.2, 'rgba(122,31,88,0.55)', [x - s * 2, ey + 18, x + s * 2, ey + 24, x + s * 1, ey + 30]);
      g.restore();
      line(3.2, '#8a2f68', [cx + s * 8, ey - 13, cx + s * 26, ey - 27, cx + s * 52, ey - 31]);
    }
    line(1.6, 'rgba(60,20,80,0.5)', [cx + 3, ey + 4, cx + 6, ey + 18, cx + 5, ey + 28]);
    line(1.5, 'rgba(60,20,80,0.45)', [cx - 6, ey + 30, cx, ey + 33, cx + 6, ey + 30]);
    g.fillStyle = '#6a3c78'; g.beginPath(); g.moveTo(cx - 17, my); g.quadraticCurveTo(cx, my - 5, cx + 17, my); g.quadraticCurveTo(cx, my + 6, cx - 17, my); g.fill();
    line(1.4, '#3a1f48', [cx - 17, my, cx, my - 2, cx + 17, my]);
  },
  /* act: 0 idle · 1 punch · 2 setting the rock down · 3 the switch (detonate) · 4 sending the tank out · 10 the touch dash */
  pose(m, act, t, dt) {
    const hum = m.hum; if (!hum) return;
    const s = m.side || 1, mir = P => { if (s > 0) return P; const o = {}; for (const k in P) { const v = P[k], k2 = k.endsWith('L') ? k.slice(0, -1) + 'R' : k.endsWith('R') ? k.slice(0, -1) + 'L' : k; o[k2] = [v[0] || 0, -(v[1] || 0), -(v[2] || 0)]; } return o; };
    let P;
    const legs = { hipL: [-0.22, 0, 0.05], kneeL: [0.4], hipR: [-0.04, 0, -0.06], kneeR: [0.22] };
    switch (act) {
      case 1: P = mir({ spine: [0.14, -0.32, 0], head: [-0.05, 0.25, 0], shR: [-1.6, 0, 0.14], elR: [-0.05], shL: [-0.8, 0, -0.3], elL: [-1.7], hipL: [-0.45, 0, 0.05], kneeL: [0.5], hipR: [0.16], kneeR: [0.28] }); break;
      case 2: P = { spine: [0.72, 0, 0], head: [-0.35, 0, 0], shR: [-0.95, 0, 0.12], elR: [-0.25], handR: [0.3, 0, 0], shL: [-0.25, 0, -0.35], elL: [-0.9], hipL: [-1.0, 0, 0.05], kneeL: [1.3], hipR: [-0.35], kneeR: [1.05] }; break;
      case 3: P = { spine: [0.04, -0.28, 0], head: [-0.04, 0.22, 0], shR: [-1.35, 0, 0.42], elR: [-1.7], handR: [0.55, 0, 0.2], shL: [-0.15, 0, -0.38], elL: [-0.7], hipL: [-0.08, 0, 0.06], kneeL: [0.14], hipR: [0.06, 0, -0.06], kneeR: [0.12] }; break;
      case 4: P = Object.assign({ spine: [0.38, 0.28, 0], head: [-0.15, -0.2, 0], shL: [-1.15, 0, -0.08], elL: [-0.12], handL: [0.35, 0, 0], shR: [-0.3, 0, 0.42], elR: [-1.0] }, legs); break;
      case 10: P = { spine: [0.5, 0, 0], head: [-0.32, 0, 0], shR: [-1.55, 0, 0.08], elR: [-0.08], handR: [-0.2, 0, 0], shL: [0.55, 0, -0.28], elL: [-0.45], hipL: [-0.9], kneeL: [1.2], hipR: [0.32], kneeR: [0.5] }; break;
      default: P = Object.assign({ spine: [0.04, 0, 0], head: [0.06, 0, 0], shL: [-0.2, 0, 0.36], elL: [-0.85, -0.2, 0], shR: [-0.55, 0, -0.3], elR: [-1.55, 0.25, 0], handR: [0.4, 0, 0] }, legs);
    }
    const cur = m._pp || (m._pp = {}), k = 1 - Math.exp(-16 * (dt || 1 / 60));
    const keys = new Set([...Object.keys(cur), ...Object.keys(P)]);
    for (const key of keys) { const a = cur[key] || (cur[key] = [0, 0, 0]), b = P[key] || [0, 0, 0]; for (let i = 0; i < 3; i++) a[i] = lerp(a[i], b[i] || 0, k); }
    hum.resetPose(); hum.set(cur);
    if (act === 0) hum.breathe(t);
    // while Sheer Heart Attack is out, Killer Queen's left hand is gone
    if (m.j && m.j.handL) m.j.handL.visible = !(m === StandCtl.model && KQ.sha);
  },

  /* Sheer Heart Attack: a little tank, a teal shell in plates, a white horned skull with yellow eyes, a gold dagger on the brow, a brass cannon on its back */
  sha() {
    const g = new THREE.Group(), std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.2 }, o || {}));
    const teal = std('#2d93ad', { metalness: 0.5, roughness: 0.32, emissive: '#0c3742', emissiveIntensity: 0.25 }), tealD = std('#1b5d70', { metalness: 0.45 });
    const tread = std('#1b1c20', { roughness: 0.85 }), hub = std('#7a8086', { metalness: 0.7, roughness: 0.3 }), bone = std('#f3efe4', { roughness: 0.5 }), dark = std('#120c14', { roughness: 0.7 });
    const eye = new THREE.MeshStandardMaterial({ color: '#ffe14a', emissive: '#ffd21f', emissiveIntensity: 1.6 }), gold = std('#e2b443', { metalness: 0.7, roughness: 0.28, emissive: '#e2b443', emissiveIntensity: 0.12 }), brass = std('#8f8a3a', { metalness: 0.65, roughness: 0.35 });
    const B = grp(g, 0, 0, 0), wheels = [];
    mesh(roundedBox(0.34, 0.1, 0.5, 0.03), tealD, B, 0, 0.1, 0);
    for (const s of [-1, 1]) {
      mesh(roundedBox(0.1, 0.15, 0.56, 0.06), tread, B, s * 0.21, 0.078, 0);
      for (let k = 0; k < 9; k++) mesh(new THREE.BoxGeometry(0.104, 0.012, 0.022), dark, B, s * 0.21, 0.155, -0.24 + k * 0.06);
      for (let k = 0; k < 4; k++) { const w = mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.108, 14), hub, B, s * 0.21, 0.07, -0.18 + k * 0.12); w.rotation.z = Math.PI / 2; wheels.push(w); }
    }
    // the shell, in plates
    const sh = grp(B, 0, 0.15, -0.03); sh.scale.set(1, 0.85, 1.16);
    mesh(new THREE.SphereGeometry(0.23, 30, 14, 0, TAU, 0, Math.PI / 2), teal, sh);
    for (const th of [0.42, 0.85, 1.25]) { const t = mesh(new THREE.TorusGeometry(0.23 * Math.sin(th) + 0.002, 0.007, 6, 36), tealD, sh, 0, 0.23 * Math.cos(th), 0); t.rotation.x = Math.PI / 2; }
    for (let i = 0; i < 3; i++) { const t = mesh(new THREE.TorusGeometry(0.232, 0.007, 6, 24, Math.PI), tealD, sh); t.rotation.y = i * Math.PI / 3; }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(new THREE.SphereGeometry(0.009, 6, 4), hub, sh, Math.sin(a) * 0.205, 0.105, Math.cos(a) * 0.205); }
    mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.02, 30), tealD, sh, 0, 0.005, 0);
    // the skull
    const sk = grp(B, 0, 0.21, 0.27); sk.scale.setScalar(1.3);
    const cr = mesh(new THREE.SphereGeometry(0.1, 22, 16), bone, sk, 0, 0.02, 0); cr.scale.set(1, 0.92, 0.82);
    for (const s of [-1, 1]) {
      const so = mesh(new THREE.SphereGeometry(0.03, 12, 8), dark, sk, s * 0.038, 0.018, 0.066); so.scale.set(1.05, 0.85, 0.5);
      mesh(new THREE.SphereGeometry(0.015, 10, 8), eye, sk, s * 0.038, 0.016, 0.078);
      const pts = [V3(s * 0.07, 0.05, 0), V3(s * 0.13, 0.09, -0.01), V3(s * 0.15, 0.16, 0.025)];
      mesh(taperTube(new THREE.CatmullRomCurve3(pts), 16, 8, u => 0.022 * (1 - u) + 0.003), bone, sk);
    }
    const ns = mesh(new THREE.ConeGeometry(0.012, 0.022, 3), dark, sk, 0, -0.018, 0.078); ns.rotation.x = Math.PI;
    mesh(new THREE.BoxGeometry(0.075, 0.034, 0.03), dark, sk, 0, -0.055, 0.058);
    for (let i = 0; i < 5; i++) { mesh(new THREE.BoxGeometry(0.011, 0.012, 0.012), bone, sk, -0.03 + i * 0.015, -0.043, 0.068); mesh(new THREE.BoxGeometry(0.011, 0.012, 0.012), bone, sk, -0.03 + i * 0.015, -0.068, 0.064); }
    mesh(roundedBox(0.09, 0.026, 0.06, 0.01), bone, sk, 0, -0.084, 0.035);
    const dg = grp(sk, 0, 0.078, 0.06); dg.rotation.x = -0.55;
    mesh(new THREE.BoxGeometry(0.011, 0.058, 0.007), gold, dg, 0, -0.01, 0);
    mesh(new THREE.BoxGeometry(0.042, 0.009, 0.009), gold, dg, 0, 0.018, 0);
    mesh(new THREE.SphereGeometry(0.009, 8, 6), gold, dg, 0, 0.03, 0);
    // the cannon on its back
    mesh(new THREE.SphereGeometry(0.05, 14, 10), brass, B, 0, 0.3, -0.1);
    const bar = grp(B, 0, 0.31, -0.1); bar.rotation.x = -1.15;
    mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.26, 14), brass, bar, 0, 0.13, 0);
    mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 16), brass, bar, 0, 0.26, 0).rotation.x = Math.PI / 2;
    g.scale.setScalar(1.2);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    return { g, B, wheels, eye };
  }
};

/* the bomb mark that floats over what you've touched (only you see it) */
let _kqMarkTex = null;
function kqMarkTex() {
  if (_kqMarkTex) return _kqMarkTex;
  _kqMarkTex = Tex.make(64, 64, (g) => {
    const T2 = Math.PI * 2, gr = g.createRadialGradient(32, 32, 4, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,190,235,0.95)'); gr.addColorStop(0.45, 'rgba(255,79,168,0.75)'); gr.addColorStop(1, 'rgba(255,79,168,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 30, 0, T2); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 13, 0, T2); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(32, 32, 5, 0, T2); g.fill();
  }, { repeat: false });
  return _kqMarkTex;
}

/* ================= the bombs: marks, rocks, the tank, the blasts ================= */
const KQ = {
  clock: 0, marks: [], items: new Set(), rocks: [], sha: null, queue: [], sprites: [], rid: 0, remoteSha: new Map(), remoteRocks: new Map(), sendT: 0,
  MARK: 10, ROCK: 20, SHA: 10, MAXMARKS: 24,
  oahu() { return typeof OpenWorld !== 'undefined' && OpenWorld.W && World.cur === OpenWorld.W; },
  live() { return typeof Coop !== 'undefined' && this.oahu() && Coop.live(); },
  /* everyone else in Oahu who's up, in a car or not (a car doesn't stop a bomb) */
  players() { if (!this.live() || OpenWorld.downing) return []; const out = []; for (const rp of Coop.remotes.values()) if (!rp.dn && rp.hp > 0) out.push(rp); return out; },
  send(d) { if (this.live()) Coop.emit('fx', d); },
  count() {
    const now = this.clock; let n = this.rocks.length;
    for (const M of this.marks) if (M.until > now) n++;
    for (const it of this.items) if (it.alive && it.mark > now) n++;
    if (typeof Destruct !== 'undefined') for (const B of Destruct.bodies) if (B.kqMark > now) n++;
    if (typeof Grab !== 'undefined' && Grab.held && Grab.held.mark > now) n++;
    return n;
  },
  has(ref) { return this.marks.some(M => M.ref === ref && M.until > this.clock); },
  /* touch something: it's a bomb for ten seconds */
  touch(kind, ref, p) {
    const until = this.clock + this.MARK;
    if (kind === 'l') { if (ref.mark > this.clock) return false; ref.mark = until; this.items.add(ref); }
    else if (kind === 'b') { if (ref.kqMark > this.clock) return false; ref.kqMark = until; }
    else { if (this.has(ref)) return false; this.marks.push({ kind, ref, until }); }
    while (this.marks.length > this.MAXMARKS) this.marks.shift();
    if (p) {
      FX.particles(p, 5, FX.geo.spark, FX.mat('#ff7ccb', true), 2.6, 0.3, 2);
      Sfx.tone({ freq: 1250, to: 1650, type: 'triangle', gain: 0.045, dur: 0.07 });
    }
    if (kind === 'p') this.send({ k: 'kqm', to: ref.peer });
    return true;
  },
  /* ---- the blast: a small pink one, its own look ---- */
  boom(p, size = 1, remote = false) {
    const k = Sfx.distGain(p);
    const core = new THREE.Mesh(Perf.unit.sphere, new THREE.MeshBasicMaterial({ color: '#ffe6f6', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
    core.position.copy(p);
    const c0 = new THREE.Color('#ffffff'), c1 = new THREE.Color('#ff5fc8'), c2 = new THREE.Color('#6a2a8a');
    let e = FX.add(core, 0.5, (e) => { const u = e.t / e.life; e.obj.scale.setScalar(size * (0.25 + u * 1.05)); e.obj.material.color.copy(u < 0.3 ? c0.clone().lerp(c1, u / 0.3) : c1.clone().lerp(c2, (u - 0.3) / 0.7)); e.obj.material.opacity = 0.85 * (1 - u) * (u < 0.1 ? 0.6 + u * 4 : 1); }); e.own = true;
    // a thin pillar of light that snaps shut, and a flat shock ring
    const pil = new THREE.Mesh(Perf.unit.tube, new THREE.MeshBasicMaterial({ color: '#ff9ade', transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    pil.position.copy(p);
    e = FX.add(pil, 0.3, (e) => { const u = e.t / e.life; const w = 0.16 * (size * (1 - u) + 0.05); e.obj.scale.set(w, size * (2.6 + u * 1.5), w); e.obj.material.opacity = 0.9 * (1 - u); }); e.own = true;
    FX.ring(p, '#ff5fc8', size * 2.4, 0.5); FX.ring(p, '#ffc4ec', size * 1.4, 0.3);
    for (let i = 0; i < 4; i++) FX.puff(p.clone().add(V3(rand(-0.4, 0.4) * size, rand(0, 0.5) * size, rand(-0.4, 0.4) * size)), '#3b2440', 1.5 * size, 1.4);
    FX.particles(p, Math.round(14 * size) + 4, FX.geo.spark, FX.mat('#ffc4ec', true), 7.5 * size, 0.45, 5);
    FX.particles(p, 5, FX.geo.chunk, FX.mat('#4a3646'), 4, 0.8, 9.8);
    const near = clamp(p.distanceTo(R.camera.position) / 6, 0.25, 1);
    FX.muzzle(p, '#ff6ad0'); FX.flashLight.intensity = 2.6 * size * near; FX._fl = 0.14;
    Sfx.noise({ type: 'lowpass', freq: 1500, sweep: 170, gain: 0.85 * k, dur: 0.5 });
    Sfx.tone({ freq: 95, to: 32, gain: 0.75 * k, dur: 0.38 });
    Sfx.noise({ type: 'highpass', freq: 2600, gain: 0.18 * k, dur: 0.12 });
    if (!remote && this.oahu()) OpenWorld.shake(clamp(0.55 - p.distanceTo(Player.pos) / 40, 0, 0.5) * size);
  },
  /* what the blast does: people knocked flat, players thrown, cars wrecked, loose things scattered. Never hurts you. */
  blast(p, r, dmg, on) {
    const oahu = this.oahu();
    for (const e of Enemies.list) {
      if (e.dead) continue;
      const dd = e.pos.distanceTo(p); if (dd > r && e !== on) continue;
      const dir = e.pos.clone().sub(p); dir.y = 0; if (dir.lengthSq() < 1e-4) dir.copy(StandCtl.fwd()); dir.normalize();
      Combat.damageEnemy(e, dmg * (e === on ? 1 : clamp(1 - dd / (r * 1.25), 0.25, 1)), { dir, force: 10, stun: 0.9, byMe: true, kind: 'boom' });
    }
    if (!oahu) return;
    if (typeof Coop !== 'undefined') for (const rp of this.players()) {
      const c = Coop.chest(rp), dd = c.distanceTo(p); if (dd > r + 0.4 && rp !== on) continue;
      const dir = rp.pos.clone().sub(p); dir.y = 0; if (dir.lengthSq() < 1e-4) dir.set(0, 0, 1); dir.normalize();
      Coop.hit(rp, dmg * 0.75 * (rp === on ? 1 : clamp(1 - dd / (r * 1.3), 0.3, 1)), 'boom', { st: 1.2, kb: [dir.x * 8, 5.5, dir.z * 8] });
    }
    for (const c of Traffic.cars) {
      if (c.wreck || c.disposed) continue; const dd = c.pos.distanceTo(V3(p.x, c.pos.y, p.z)); if (dd > r + 1.2 && c !== on) continue;
      const dir = c.pos.clone().sub(p); dir.y = 0; dir.normalize();
      c.hit(dmg * (c === on ? 4 : 1.6), null, { byPlayer: true }); c.vel.addScaledVector(dir, 5 / Math.sqrt(c.T.mass)); c.hop = Math.max(c.hop || 0, 0.45);
    }
    if (typeof Destruct !== 'undefined' && Destruct.blastExtra) Destruct.blastExtra(p, r, dmg, true);
    const W = OpenWorld.W;
    if (W.explodables) for (const x of W.explodables) if (x.alive && x.pos.distanceTo(p) < r * 0.8) OpenWorld.later(rand(0.15, 0.35), () => OpenWorld.explode(x, true));
    OpenWorld.crime('boom', { pos: p.clone() });
  },
  /* ---- 3: detonate everything ---- */
  detonate() {
    const now = this.clock, list = [];
    for (const M of this.marks) if (M.until > now) list.push(M);
    this.marks.length = 0;
    for (const it of this.items) if (it.alive && it.mark > now) list.push({ kind: 'l', ref: it, mk: it.mark });
    this.items.clear();
    if (typeof Destruct !== 'undefined') for (const B of Destruct.bodies) if (B.kqMark > now) list.push({ kind: 'b', ref: B });
    if (typeof Grab !== 'undefined' && Grab.held && Grab.held.mark > now) list.push({ kind: 'h', ref: Grab.held });
    for (const Rk of this.rocks) list.push({ kind: 'r', ref: Rk });
    this.rocks.length = 0;
    if (!list.length) return false;
    // nearest first, one after another, very fast
    list.sort((a, b) => this.where(a).distanceTo(Player.pos) - this.where(b).distanceTo(Player.pos));
    list.forEach((M, i) => this.queue.push({ M, at: this.clock + 0.06 + i * 0.045 }));
    return true;
  },
  where(M) {
    const r = M.ref;
    switch (M.kind) {
      case 'e': return r.chestPos ? r.chestPos() : r.pos.clone().add(V3(0, 1, 0));
      case 'p': return Coop.chest(r);
      case 'c': return r.pos.clone().add(V3(0, 0.8, 0));
      case 'pr': return V3(r.x, (r.y0 || 0) + Math.min(r.h || 1, 2) * 0.6, r.z);
      case 'l': return Loose.centre(r, V3());
      case 'b': return r.p.clone();
      case 'h': return r.obj.getWorldPosition(V3());
      case 'r': return r.p.clone().add(V3(0, 0.15, 0));
    }
    return Player.pos.clone();
  },
  go(M) {
    const r = M.ref; let p = this.where(M), size = 0.9, dmg = 46, rad = 2.4, on = null;
    switch (M.kind) {
      case 'e': if (r.dead) return; on = r; size = 1.1; dmg = 70; break;
      case 'p': if (!Coop.remotes.has(r.peer)) return; on = r; size = 1.1; dmg = 60; break;
      case 'c': if (r.wreck || r.disposed) return; on = r; size = 1.5; dmg = 60; rad = 3.4; break;
      case 'pr': if (!r.alive) return; Destruct.breakProp(r, V3(rand(-2, 2), 9, rand(-2, 2)), { byPlayer: true }); size = 1.1; break;
      case 'l': if (!r.alive) { const B = Destruct.bodies.find(B => B.kqMark && B.kqMark === M.mk && B.item === r.T); if (!B) return; return this.go({ kind: 'b', ref: B }); } Loose.hide(r); if (typeof Grab !== 'undefined') Grab.smashFx(p, r.T); size = clamp(0.6 + r.T.rad * 0.8, 0.6, 1.3); break;
      case 'b': { const i = Destruct.bodies.indexOf(r); if (i < 0) return; r.kqMark = 0; Destruct.removeBody(i); if (typeof Grab !== 'undefined') Grab.smashFx(p, r.item); size = clamp(0.6 + (r.rad || 0.4) * 0.8, 0.6, 1.4); break; }
      case 'h': if (Grab.held !== r) return; Grab.clear(); size = 0.8; dmg = 30; rad = 2; break;
      case 'r': this.dropRock(r, false); size = 1.35; dmg = 92; rad = 3.3; break;
    }
    this.boom(p, size);
    this.blast(p, rad, dmg, on);
    this.out.push([+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +size.toFixed(2), M.kind === 'r' ? r.id : 0]);
  },
  out: [],
  /* ---- 2: the rock ---- */
  rockGeo: null, rockMat: null,
  rockMesh() {
    if (!this.rockGeo) {
      const g = new THREE.IcosahedronGeometry(0.17, 1), a = g.attributes.position;
      for (let i = 0; i < a.count; i++) { const v = V3(a.getX(i), a.getY(i), a.getZ(i)), n = 1 + Math.sin(v.x * 31 + v.z * 17) * 0.12 + Math.cos(v.y * 23) * 0.08; a.setXYZ(i, v.x * n * 1.15, Math.max(v.y * n * 0.72, -0.06), v.z * n); }
      g.computeVertexNormals(); g.translate(0, 0.06, 0); this.rockGeo = g;
      this.rockMat = new THREE.MeshStandardMaterial({ color: '#7d746a', roughness: 0.95, flatShading: true });
    }
    const m = new THREE.Mesh(this.rockGeo, this.rockMat); m.castShadow = true; m.rotation.y = rand(0, TAU); return m;
  },
  placeRock() {
    const f = StandCtl.fwd(), p = Player.pos.clone().addScaledVector(f, 1.4);
    p.y = this.groundAt(p.x, Player.pos.y, p.z);
    const id = (++this.rid % 9999) + 1, m = this.rockMesh(); m.position.copy(p); R.scene.add(m);
    const Rk = { id, p, m, t: this.ROCK, arm: 0.6 };
    this.rocks.push(Rk);
    while (this.rocks.length > 3) this.dropRock(this.rocks[0], true);
    FX.puff(p.clone().add(V3(0, 0.1, 0)), '#9a8f82', 0.5, 0.5);
    Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.2, dur: 0.1 });
    this.send({ k: 'kqr', id, p: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)] });
  },
  dropRock(Rk, crumble) {
    const i = this.rocks.indexOf(Rk); if (i >= 0) this.rocks.splice(i, 1);
    if (Rk.m.parent) Rk.m.parent.remove(Rk.m);
    if (crumble) { FX.particles(Rk.p.clone().add(V3(0, 0.1, 0)), 6, FX.geo.chunk, FX.mat('#7d746a'), 1.5, 0.6, 9.8); this.send({ k: 'kqrx', id: Rk.id }); }
  },
  rockStep(Rk) {
    const p = Rk.p;
    for (const e of Enemies.list) if (!e.dead && Math.abs(e.pos.y - p.y) < 1.2 && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 0.8) return e;
    if (this.live()) for (const rp of this.players()) if (Math.abs(rp.pos.y - p.y) < 1.2 && Math.hypot(rp.pos.x - p.x, rp.pos.z - p.z) < 0.85) return rp;
    return null;
  },
  /* ---- 4: Sheer Heart Attack ---- */
  startSha() {
    const f = StandCtl.fwd(), p = Player.pos.clone().addScaledVector(f, 1.3); p.y = this.groundAt(p.x, Player.pos.y, p.z);
    const T = KQM.sha(); T.g.position.copy(p); R.scene.add(T.g);
    this.sha = { T, p, yaw: Math.atan2(f.x, f.z), v: 3, t: this.SHA, cool: 0.6, tgt: null, look: 0, rev: 0, roll: 0, sent: 0, skip: new Map(), stuck: 0, best: 1e9 };
    FX.puff(p.clone().add(V3(0, 0.2, 0)), '#cfc6d8', 0.7, 0.5);
    Sfx.tone({ freq: 220, to: 520, type: 'square', gain: 0.05, dur: 0.18 });
  },
  /* the nearest person it can see; failing that, the nearest at all. Ones it couldn't reach are left alone for a bit */
  shaTargets(p, skip) {
    const eye = p.clone().add(V3(0, 0.35, 0)), all = [];
    for (const e of Enemies.list) if (!e.dead && !(skip && skip.get(e) > this.clock)) all.push([e, e.pos.distanceTo(p), e.chestPos ? e.chestPos() : e.pos]);
    if (this.live()) for (const rp of this.players()) if (!(skip && skip.get(rp) > this.clock)) all.push([rp, rp.pos.distanceTo(p), Coop.chest(rp)]);
    all.sort((a, b) => a[1] - b[1]);
    let any = null;
    for (const [t, d, c] of all.slice(0, 8)) { if (d > 42) break; if (!any) any = t; if (typeof losShort === 'undefined' || losShort(eye, c.clone().setY(c.y - 0.6))) return t; }
    return any;
  },
  blocked(x, y, z) {
    const W = World.cur; if (!W) return null;
    const list = W.grid ? W.grid.near(x, z, 0.6) : W.boxes;
    for (const b of list) {
      if (x < b.min.x - 0.22 || x > b.max.x + 0.22 || z < b.min.z - 0.22 || z > b.max.z + 0.22) continue;
      if (b.max.y <= y + 0.36 || b.min.y > y + 0.6) continue;   // curbs and steps it climbs; overhead things it rolls under
      return b;
    }
    return null;
  },
  /* the height it rolls at: the floor, or the top of a curb or step it's on */
  groundAt(x, y, z) {
    let fy = floorUnder(V3(x, y + 0.4, z));
    const W = World.cur; if (!W) return fy;
    for (const b of (W.grid ? W.grid.near(x, z, 0.3) : W.boxes)) if (x >= b.min.x && x <= b.max.x && z >= b.min.z && z <= b.max.z && b.max.y <= y + 0.36 && b.max.y > fy) fy = b.max.y;
    return fy;
  },
  tickSha(dt) {
    const S = this.sha, T = S.T, p = S.p;
    S.t -= dt; S.cool -= dt; S.look -= dt;
    if (S.t <= 0) { this.endSha(); return; }
    if (S.look <= 0 || (S.tgt && (S.tgt.dead || (S.tgt.peer && !Coop.remotes.has(S.tgt.peer))))) { const o = S.tgt; S.tgt = this.shaTargets(p, S.skip); S.look = 0.3; if (S.tgt !== o) { S.stuck = 0; S.best = 1e9; } }
    // not getting any closer (a wall in the way): try someone else for a while
    if (S.tgt) { const dd = Math.hypot(S.tgt.pos.x - p.x, S.tgt.pos.z - p.z); if (dd < S.best - 0.4) { S.best = dd; S.stuck = 0; } else if ((S.stuck += dt) > 1.3) { S.skip.set(S.tgt, this.clock + 5); S.tgt = null; S.look = 0; S.stuck = 0; S.best = 1e9; } }
    let want = S.yaw;
    const tp = S.tgt ? S.tgt.pos : null;
    if (tp) want = Math.atan2(tp.x - p.x, tp.z - p.z);
    else { const a = this.clock * 0.9, h = Player.pos.clone().add(V3(Math.sin(a) * 3, 0, Math.cos(a) * 3)); want = Math.atan2(h.x - p.x, h.z - p.z); }
    let dy = ((want - S.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI;
    S.yaw += clamp(dy, -5 * dt, 5 * dt);
    S.v = damp(S.v, tp ? 8 : 3.5, 3, dt);
    const nx = p.x + Math.sin(S.yaw) * S.v * dt, nz = p.z + Math.cos(S.yaw) * S.v * dt;
    const b = this.blocked(nx, p.y, nz);
    if (b && b.prop && b.prop.alive && this.oahu() && typeof Destruct !== 'undefined') { Destruct.breakProp(b.prop, V3(Math.sin(S.yaw) * 7, 3, Math.cos(S.yaw) * 7), { byPlayer: true }); }
    else if (b) {
      // slide along whatever's in the way
      if (!this.blocked(nx, p.y, p.z)) p.x = nx; else if (!this.blocked(p.x, p.y, nz)) p.z = nz; else { S.yaw += (S.rev > 0 ? 1 : -1) * 2.5 * dt; S.v *= 0.5; }
    } else { p.x = nx; p.z = nz; }
    if (S.rev > 0) S.rev -= dt;
    const fy = this.groundAt(p.x, p.y, p.z); p.y = fy > p.y + 0.4 ? p.y : damp(p.y, fy, 18, dt);
    T.g.position.set(p.x, p.y + Math.abs(Math.sin(this.clock * 30)) * 0.008, p.z); T.g.rotation.set(0, S.yaw, 0);
    S.roll += S.v * dt / 0.058; for (const w of T.wheels) w.rotation.x = S.roll;
    T.eye.emissiveIntensity = 1.3 + Math.sin(this.clock * 14) * 0.5;
    // the engine
    if ((S.rumble = (S.rumble || 0) - dt) <= 0) { S.rumble = 0.13; const k = Sfx.distGain(p) * 0.6; Sfx.noise({ type: 'lowpass', freq: 160 + S.v * 18, gain: 0.14 * k, dur: 0.1 }); }
    // close enough: boom, and it keeps coming
    if (tp && S.cool <= 0) {
      const c = S.tgt.chestPos ? S.tgt.chestPos() : Coop.chest(S.tgt);
      if (Math.hypot(tp.x - p.x, tp.z - p.z) < 1.05 && Math.abs(c.y - p.y) < 2.2) {
        const bp = p.clone().add(V3(0, 0.35, 0));
        this.boom(bp, 1.3); this.blast(bp, 3.0, 55, S.tgt);
        this.out.push([+bp.x.toFixed(2), +bp.y.toFixed(2), +bp.z.toFixed(2), 1.3, 0]);
        S.cool = 1.4; S.v = -3; S.rev = 0.5;
      } else if (Math.hypot(tp.x - p.x, tp.z - p.z) < 3 && (S.beep = (S.beep || 0) - dt) <= 0) { S.beep = 0.22; Sfx.tone({ freq: 1800, to: 1800, type: 'square', gain: 0.03 * Sfx.distGain(p), dur: 0.04 }); }
    }
    if ((S.sent -= dt) <= 0) { S.sent = 0.12; this.send({ k: 'sha', p: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], y: +S.yaw.toFixed(2), on: 1 }); }
  },
  endSha() {
    const S = this.sha; if (!S) return;
    FX.puff(S.p.clone().add(V3(0, 0.2, 0)), '#cfc6d8', 0.8, 0.6);
    if (S.T.g.parent) S.T.g.parent.remove(S.T.g);
    this.sha = null; this.send({ k: 'sha', on: 0 });
  },
  /* ---- every frame ---- */
  update(dt) {
    this.clock += dt;
    if (!World.cur) return;
    // marks run out
    const now = this.clock;
    if (this.marks.length) this.marks = this.marks.filter(M => M.until > now && !(M.kind === 'e' && M.ref.dead) && !(M.kind === 'pr' && !M.ref.alive) && !(M.kind === 'c' && (M.ref.wreck || M.ref.disposed)));
    if (this.items.size) for (const it of this.items) if (!it.alive || it.mark <= now) this.items.delete(it);
    // the rocks
    for (let i = this.rocks.length - 1; i >= 0; i--) {
      const Rk = this.rocks[i]; Rk.t -= dt; if (Rk.arm > 0) { Rk.arm -= dt; continue; }
      if (Rk.t <= 0) { this.dropRock(Rk, true); continue; }
      const who = this.rockStep(Rk);
      if (who) { this.rocks.splice(i, 1); this.queue.push({ M: { kind: 'r', ref: Rk }, at: now }); Sfx.tone({ freq: 2200, to: 2000, type: 'square', gain: 0.06, dur: 0.03 }); }
    }
    // the chain of blasts
    if (this.queue.length) {
      this.queue.sort((a, b) => a.at - b.at);
      while (this.queue.length && this.queue[0].at <= now) { const q = this.queue.shift(); try { this.go(q.M); } catch (e) { console.warn('KQ', e); } }
    }
    if (this.out.length) { this.send({ k: 'kqx', a: this.out.slice(0, 24) }); this.out.length = 0; }
    if (this.sha) this.tickSha(dt);
    this.remotes(dt);
    this.drawMarks();
  },
  drawMarks() {
    const now = this.clock, at = [];
    const add = p => { if (at.length < 40) at.push(p); };
    for (const M of this.marks) if (M.until > now) { const p = this.where(M); p.y += M.kind === 'c' ? 1.4 : M.kind === 'pr' ? 0.5 : 0.75; add(p); }
    for (const it of this.items) if (it.alive && it.mark > now) { const p = Loose.centre(it, V3()); p.y += it.T.half[1] + 0.18; add(p); }
    if (typeof Destruct !== 'undefined') for (const B of Destruct.bodies) if (B.kqMark > now) add(B.p.clone().add(V3(0, 0.4, 0)));
    for (const Rk of this.rocks) add(Rk.p.clone().add(V3(0, 0.45, 0)));
    while (this.sprites.length < at.length) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kqMarkTex(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
      s.renderOrder = 9; s.scale.setScalar(0.3); this.sprites.push(s);
    }
    const pulse = 0.26 + Math.sin(now * 7) * 0.04;
    this.sprites.forEach((s, i) => {
      const on = i < at.length;
      if (on) { if (s.parent !== R.scene) R.scene.add(s); s.position.copy(at[i]); s.scale.setScalar(pulse); }
      else if (s.parent) s.parent.remove(s);
    });
  },
  /* ---- what other players' Killer Queens do ---- */
  remotes(dt) {
    for (const [peer, S] of this.remoteSha) {
      if (performance.now() - S.last > 1500 || !Coop.remotes.has(peer)) { if (S.T.g.parent) S.T.g.parent.remove(S.T.g); this.remoteSha.delete(peer); continue; }
      const g = S.T.g, k = 1 - Math.exp(-12 * dt);
      const before = g.position.clone();
      g.position.lerp(S.p, k); g.rotation.y = S.yaw;
      S.roll = (S.roll || 0) + before.distanceTo(g.position) / 0.058; for (const w of S.T.wheels) w.rotation.x = S.roll;
    }
  },
  onNet(m, d) {
    const peer = m.peer, num = a => Array.isArray(a) && a.length >= 3 && a.slice(0, 3).every(Number.isFinite);
    if (d.k === 'kqx' && Array.isArray(d.a)) {
      for (const a of d.a.slice(0, 24)) {
        if (!Array.isArray(a) || !num(a)) continue;
        const p = V3(a[0], a[1], a[2]); if (p.distanceTo(Player.pos) > 200) continue;
        this.boom(p, clamp(+a[3] || 1, 0.4, 1.6), true);
        if (a[4]) this.remoteRock(peer, a[4], null);
      }
    } else if (d.k === 'kqr' && num(d.p)) this.remoteRock(peer, d.id | 0, V3(d.p[0], d.p[1], d.p[2]));
    else if (d.k === 'kqrx') this.remoteRock(peer, d.id | 0, null, true);
    else if (d.k === 'kqm' && d.to === Coop.me()) { UI.toast('Killer Queen touched you. Something is going to explode.', 'red', 2600); Sfx.tone({ freq: 1250, to: 1650, type: 'triangle', gain: 0.05, dur: 0.08 }); }
    else if (d.k === 'sha') {
      let S = this.remoteSha.get(peer);
      if (!d.on || !num(d.p)) { if (S) { FX.puff(S.T.g.position.clone().add(V3(0, 0.2, 0)), '#cfc6d8', 0.8, 0.6); if (S.T.g.parent) S.T.g.parent.remove(S.T.g); this.remoteSha.delete(peer); } return; }
      const p = V3(d.p[0], d.p[1], d.p[2]); if (p.distanceTo(Player.pos) > 220) return;
      if (!S) { const T = KQM.sha(); T.g.position.copy(p); R.scene.add(T.g); S = { T, p: p.clone(), yaw: +d.y || 0 }; this.remoteSha.set(peer, S); }
      S.p.copy(p); S.yaw = +d.y || 0; S.last = performance.now();
    }
  },
  remoteRock(peer, id, p, crumble) {
    let M = this.remoteRocks.get(peer); if (!M) this.remoteRocks.set(peer, M = new Map());
    const old = M.get(id);
    if (old) { if (old.parent) old.parent.remove(old); M.delete(id); if (crumble) FX.particles(old.position.clone().add(V3(0, 0.1, 0)), 6, FX.geo.chunk, FX.mat('#7d746a'), 1.5, 0.6, 9.8); }
    if (p && p.distanceTo(Player.pos) < 220) { const m = this.rockMesh(); m.position.copy(p); R.scene.add(m); M.set(id, m); while (M.size > 3) { const [k0, m0] = M.entries().next().value; if (m0.parent) m0.parent.remove(m0); M.delete(k0); } }
  },
  clear() {
    for (const Rk of this.rocks.slice()) this.dropRock(Rk, false);
    if (this.sha) { if (this.sha.T.g.parent) this.sha.T.g.parent.remove(this.sha.T.g); this.sha = null; }
    for (const S of this.remoteSha.values()) if (S.T.g.parent) S.T.g.parent.remove(S.T.g);
    for (const M of this.remoteRocks.values()) for (const m of M.values()) if (m.parent) m.parent.remove(m);
    this.remoteSha.clear(); this.remoteRocks.clear();
    this.marks.length = 0; this.items.clear(); this.queue.length = 0; this.out.length = 0;
    for (const s of this.sprites) if (s.parent) s.parent.remove(s);
  }
};
/* the throwing code asks this when a marked thing changes hands; the marks ride on the things themselves */
KQ_MARKS = { carry() { }, forget() { } };

/* ================= the kit ================= */
const KQK = {
  act: 0, actT: 0, side: 1, dash: null,
  keys: [['M1', 'Punch'], ['1', 'Touch'], ['2', 'Bomb rock'], ['3', 'Detonate'], ['4', 'Sheer Heart Attack'], ['R', 'Return']],
  ckeys: [],
  reset() { this.dash = null; this.act = 0; this.actT = 0; },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const n = KQ.count(), S = KQ.sha;
    return [
      ['M1', 'Punch', cd.kqm, 0.45],
      ['1', 'Touch (marks what you hit)', this.dash ? 0 : cd.kqd, 5],
      ['2', `Bomb rock${KQ.rocks.length ? ' · ' + KQ.rocks.length + ' down' : ''}`, cd.kqr, 6],
      ['3', n ? `Detonate · ${n} bomb${n > 1 ? 's' : ''}` : 'Detonate', cd.kqx, 1.2],
      ['4', S ? `Sheer Heart Attack · ${S.t.toFixed(1)}s` : 'Sheer Heart Attack', S ? 0 : cd.kqs, 30]];
  },
  busy() { return !!this.dash; },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.kqm || 0) <= 0 && !this.busy()) this.punch();
    if (Input.pressed('Ability1')) { if (!this.busy() && (cd.kqd || 0) <= 0) this.startDash(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.kqr || 0) <= 0) { cd.kqr = 6; this.act = 2; this.actT = 0.4; KQ.placeRock(); StandCtl.noise(); } else Sfx.deny(); }
    if (Input.pressed('Ability3')) {
      if ((cd.kqx || 0) > 0) Sfx.deny();
      else {
        this.act = 3; this.actT = 0.55; cd.kqx = 1.2; this.clickT = 0.12;
        Sfx.tone({ freq: 2400, to: 2100, type: 'square', gain: 0.07, dur: 0.025 });
        if (!KQ.detonate()) { cd.kqx = 0.5; UI.toast('Nothing is a bomb right now', 'gold', 1200); }
      }
    }
    if (Input.pressed('Ability4')) { if (!KQ.sha && (cd.kqs || 0) <= 0) { cd.kqs = 30; this.act = 4; this.actT = 0.6; KQ.startSha(); StandCtl.noise(); } else Sfx.deny(); }
  },
  tick(dt) {
    if (this.dash) this.tickDash(dt);
    if (this.clickT > 0) { this.clickT -= dt; if (this.clickT <= 0) Sfx.tone({ freq: 2100, to: 1900, type: 'square', gain: 0.06, dur: 0.02 }); }
    StandCtl.act = this.dash ? 10 : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (!StandCtl.summoned && this.dash) this.dash = null;
  },
  casing() { },
  onDamage(d) { return d; },
  /* ---- 1: the touch dash ---- */
  startDash() {
    const f = StandCtl.fwd();
    StandCtl.cd.kqd = 5; this.dash = { t: 0, dir: f.clone(), n: 0 };
    Player.protT = Math.max(Player.protT || 0, 0.5);
    Sfx.whoosh(); Sfx.noise({ type: 'bandpass', freq: 900, sweep: 300, q: 0.8, gain: 0.25, dur: 0.2 });
    StandCtl.noise();
  },
  preMove() { const D = this.dash; if (D && D.t < 0.24) { Player.vel.x = D.dir.x * 24; Player.vel.z = D.dir.z * 24; } },
  tickDash(dt) {
    const D = this.dash; D.t += dt;
    Player.protT = Math.max(Player.protT || 0, 0.1);
    const c = Player.pos.clone().addScaledVector(D.dir, 0.5), y0 = Player.pos.y, R2 = 1.5;
    // afterimage
    if ((D.ai = (D.ai || 0) - dt) <= 0 && StandCtl.model) { D.ai = 0.05; FX.particles(StandCtl.model.root.position.clone().add(V3(0, 1.1, 0)), 2, FX.geo.spark, FX.mat('#d8a4ff', true), 1, 0.25, 0); }
    const hit = (kind, ref, p) => { if (KQ.touch(kind, ref, p)) D.n++; };
    for (const e of Enemies.list) {
      if (e.dead || Math.abs(e.pos.y - y0) > 1.8 || Math.hypot(e.pos.x - c.x, e.pos.z - c.z) > R2) continue;
      if (!KQ.has(e)) { Combat.damageEnemy(e, 4, { dir: D.dir.clone(), force: 2, stun: 0.35, byMe: true }); Sfx.punch(e.pos); }
      hit('e', e, e.chestPos());
    }
    if (KQ.oahu()) {
      if (KQ.live()) for (const rp of KQ.players()) if (Math.abs(rp.pos.y - y0) < 1.8 && Math.hypot(rp.pos.x - c.x, rp.pos.z - c.z) < R2 + (rp.cv ? 1 : 0)) hit('p', rp, Coop.chest(rp));
      for (const car of Traffic.cars) if (!car.wreck && !car.disposed && car.contains && car.contains(c, 0.9)) hit('c', car, c.clone().add(V3(0, 0.8, 0)));
      const W = OpenWorld.W;
      if (W.grid) for (const b of W.grid.near(c.x, c.z, R2 + 1)) {
        const P = b.prop; if (!P || !P.alive || P.kind === 'loose') continue;
        if (b.max.y < y0 - 0.3 || b.min.y > y0 + 2.2) continue;
        const qx = clamp(c.x, b.min.x, b.max.x), qz = clamp(c.z, b.min.z, b.max.z);
        if (Math.hypot(qx - c.x, qz - c.z) < 1.1) hit('pr', P, V3(qx, y0 + 1, qz));
      }
      for (const it of Loose.near(c.x, c.z, R2)) {
        if (!it.alive || it.y < y0 - 0.4 || it.y > y0 + 2.1) continue;
        if (Math.hypot(it.x - c.x, it.z - c.z) > R2 - 0.2) continue;
        hit('l', it, Loose.centre(it, V3()));
      }
      if (typeof Destruct !== 'undefined') for (const B of Destruct.bodies) if (B.p.distanceTo(c.clone().setY(y0 + 0.6)) < R2) hit('b', B, B.p.clone());
    }
    if (D.t > 0.3) {
      if (D.n) FX.text(Player.pos.clone().add(V3(0, 1.9, 0)).addScaledVector(D.dir, 1.6), D.n > 1 ? `${D.n} BOMBS` : 'BOMB', '#ff7ccb', 0.34, 0.8);
      this.dash = null;
    }
  },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd();
    if (this.dash || this.act === 1 || this.act === 2) {
      const FS = standFrontSpot(Player.pos, f);
      m.root.position.lerp(FS.p, 1 - Math.exp(-26 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
      return;
    }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) {
    const dt = clamp(m._lt != null ? t - m._lt : 1 / 60, 0, 0.1) || 1 / 60; m._lt = t;
    if (m === StandCtl.model) m.side = this.side;
    KQM.pose(m, act, t, dt);
  },
  punch() {
    StandCtl.cd.kqm = 0.45; this.act = 1; this.actT = 0.24; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 700, sweep: 220, q: 1, gain: 0.3, dur: 0.12 });
    const hits = StandCtl.hitCone(3.2, 0.55, 26, { stun: 0.25, force: 5 });
    for (const e of hits) { Sfx.punch(e.pos); FX.particles(e.chestPos(), 4, FX.geo.spark, FX.mat('#ffc4ec', true), 3, 0.2, 4); }
    if (hits.length) Player.kick -= 0.016;
    StandCtl.noise();
  },
  /* your own hands: the right thumb comes up and presses for detonate */
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm || !vm.R) return;
    const P = Player, t = S.t, intro = clamp(t * 4, 0, 1);
    const det = this.act === 3 && this.actT > 0 ? Math.sin(clamp(1 - this.actT / 0.55, 0, 1) * Math.PI) : 0;
    const press = this.act === 3 && this.actT > 0.3 && this.actT < 0.45 ? 0.025 : 0;
    for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) {
      const base = Math.sin(t * 2.2 + s) * 0.01 - P.sway.y - (1 - intro) * 0.4;
      if (s > 0 && det > 0) { armSet(a, P.sway.x - 0.1 * det, base + 0.2 * det - press, -0.08 * det, 0.55 * det, 0.25 * det, 0.5 * det); continue; }
      const dsh = this.dash ? 0.06 : 0;
      armSet(a, P.sway.x, base - dsh, dsh * 0.5);
    }
  }
};

/* plug Killer Queen in */
Object.assign(KITS, { kq: KQK });
{
  const _ms = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'kq9') return KQM.model(standId, skinId); return _ms(standId, skinId); };
  const _clear = SK.clear;
  SK.clear = function () { KQK.reset(); return _clear.call(this); };
  const _des = StandCtl.desummon;
  StandCtl.desummon = function (silent) { if (this.summoned) KQK.dash = null; return _des.call(this, silent); };
  const _tag = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'kq') {
      const n = KQ.count();
      if (KQ.sha) s = `SHEER HEART ATTACK · ${KQ.sha.t.toFixed(1)}s`;
      else if (n) s = `${n} BOMB${n > 1 ? 'S' : ''} SET · 3 TO DETONATE`;
    }
    if (!s) return _tag.call(this);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try { KQ.update(dt); } catch (e) { console.warn('KQ', e); }
    return r;
  };
  const sw0 = Game.setWorld;
  Game.setWorld = function () { KQ.clear(); return sw0.apply(this, arguments); };
  const fx0 = Coop.onFx;
  Coop.onFx = function (m) {
    const d = m.data || {};
    if (d.k === 'kqx' || d.k === 'kqr' || d.k === 'kqrx' || d.k === 'kqm' || d.k === 'sha') {
      if (m.sameTab || !this.live()) return;
      try { KQ.onNet(m, d); } catch (e) { console.warn('KQ net', e); }
      return;
    }
    return fx0.call(this, m);
  };
}
