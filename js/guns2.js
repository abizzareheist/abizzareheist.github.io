'use strict';
/* =====================================================================
   guns2.js: better guns.
   Every gun is rebuilt from side profiles (extruded with rounded edges) instead of boxes,
   with real parts: ejection ports, rails, trigger guards you can see through, fluted
   revolver cylinders with rounds in the chambers, a hammer that cocks, magazines that come out.
   First person gets a recoil spring (the gun kicks and settles), a slide that cycles and locks
   back on the last round, and full reloads: the mag drops and a new one goes in from your other
   hand, the revolver's cylinder swings out and empties, a shotgun pumps, a bolt gets worked.
   All the names and shapes are this game's own.
   ===================================================================== */

/* ---------------- profile helper ---------------- */
const GX = {
  cache: new Map(),
  // pts: flat [z, y, z, y, ...] side view (forward is -z). Extruded across x, centred, rounded edges.
  side(pts, w, bev = 0.002, holes = null, seg = 2) {
    const key = 's|' + pts.join(',') + '|' + w + '|' + bev + '|' + (holes ? holes.map(h => h.join(',')).join(';') : '') + '|' + seg;
    let g = this.cache.get(key);
    if (!g) {
      const sh = this.shape(pts);
      if (holes) for (const hp of holes) sh.holes.push(this.path(hp));
      const d = Math.max(0.0005, w - bev * 2);
      g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev * 0.9, bevelSegments: seg, curveSegments: 6 });
      g.translate(0, 0, -d / 2); g.rotateY(-Math.PI / 2);
      this.uv(g); g.computeVertexNormals();
      this.cache.set(key, g);
    }
    return g;
  },
  // front view (x, y) extruded along z from z0 to z0 - len (toward the muzzle)
  front(pts, len, bev = 0.0015, holes = null) {
    const key = 'f|' + pts.join(',') + '|' + len + '|' + bev + '|' + (holes ? holes.map(h => h.join(',')).join(';') : '');
    let g = this.cache.get(key);
    if (!g) {
      const sh = this.shape(pts);
      if (holes) for (const hp of holes) sh.holes.push(this.path(hp));
      const d = Math.max(0.0005, len - bev * 2);
      g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev * 0.9, bevelSegments: 2, curveSegments: 8 });
      g.translate(0, 0, -d / 2); this.uv(g); g.computeVertexNormals();
      this.cache.set(key, g);
    }
    return g;
  },
  shape(p) { const s = new THREE.Shape(); s.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) s.lineTo(p[i], p[i + 1]); s.closePath(); return s; },
  path(p) { const s = new THREE.Path(); s.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) s.lineTo(p[i], p[i + 1]); s.closePath(); return s; },
  circ(cx, cy, r, n = 16, a0 = 0) { const o = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; o.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } return o; },
  // scale extrude UVs (metres) so textures tile at a steady density
  uv(g) { const u = g.attributes.uv; if (!u) return; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 36, u.getY(i) * 36); u.needsUpdate = true; },
  m(geo, mat, parent, x = 0, y = 0, z = 0) { return mesh(geo, mat, parent, x, y, z); }
};

/* ---------------- materials: machined steel, polymer, wood ---------------- */
function gun2Mats() {
  const M = typeof arsenalMats === 'function' ? arsenalMats() : gunMats();
  if (M._g2) return M;
  M._g2 = true;
  const noise = (seed, f) => Tex.make(256, 256, (g, w, hh) => {
    let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    f(g, w, hh, R);
  }, { repeat: true });
  // fine machining streaks for roughness, so metal catches light unevenly like the real thing
  const brushed = noise(7, (g, w, hh, R) => {
    g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, hh);
    for (let i = 0; i < 900; i++) { const y = R() * hh, l = 20 + R() * 120, x = R() * w, c = 100 + R() * 70 | 0; g.strokeStyle = `rgba(${c},${c},${c},0.35)`; g.lineWidth = R() < 0.8 ? 1 : 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + R() * 1.5 - 0.75); g.stroke(); }
    for (let i = 0; i < 160; i++) { const c = 40 + R() * 40 | 0; g.fillStyle = `rgba(${c},${c},${c},0.5)`; g.fillRect(R() * w, R() * hh, 1 + R() * 3, 1); }
  });
  // polymer stipple
  const stip = noise(11, (g, w, hh, R) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, hh);
    for (let i = 0; i < 5200; i++) { const c = R() < 0.5 ? 40 + R() * 40 | 0 : 170 + R() * 60 | 0; g.fillStyle = `rgb(${c},${c},${c})`; g.beginPath(); g.arc(R() * w, R() * hh, 0.8 + R() * 1.6, 0, TAU); g.fill(); }
  });
  // walnut grain
  const grain = noise(23, (g, w, hh, R) => {
    g.fillStyle = '#6b3a1d'; g.fillRect(0, 0, w, hh);
    for (let i = 0; i < 120; i++) { const y0 = R() * hh, a = 2 + R() * 6, ph = R() * TAU, c = R() < 0.5 ? 'rgba(40,18,6,0.35)' : 'rgba(150,86,40,0.25)'; g.strokeStyle = c; g.lineWidth = 0.6 + R() * 1.8; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x / w * TAU * 2 + ph) * a); g.stroke(); }
  });
  [brushed, stip, grain].forEach(t => t.repeat.set(1, 1));
  const steel = (hex, r, m) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, roughnessMap: brushed, envMapIntensity: 1.25 });
  Object.assign(M, {
    gSlide: steel('#2a2c30', 0.42, 0.88),
    gBlued: steel('#1f232a', 0.36, 0.92),
    gSteel: steel('#b9bdc2', 0.28, 1),
    gChrome: steel('#d7dbe0', 0.2, 1),
    gFrame: new THREE.MeshStandardMaterial({ color: '#151618', roughness: 0.72, metalness: 0.05, bumpMap: stip, bumpScale: 0.0004 }),
    gGrip: new THREE.MeshStandardMaterial({ color: '#141517', roughness: 0.9, metalness: 0.02, bumpMap: stip, bumpScale: 0.0012 }),
    gWood: new THREE.MeshStandardMaterial({ color: '#ffffff', map: grain, roughness: 0.5, metalness: 0.02, envMapIntensity: 0.9 }),
    gBrass: new THREE.MeshStandardMaterial({ color: '#c99a43', roughness: 0.3, metalness: 1, envMapIntensity: 1.3 }),
    gLead: new THREE.MeshStandardMaterial({ color: '#8a7f73', roughness: 0.55, metalness: 0.6 }),
    gCopper: new THREE.MeshStandardMaterial({ color: '#b8683a', roughness: 0.35, metalness: 1 }),
    gRubber: new THREE.MeshStandardMaterial({ color: '#0e0e0f', roughness: 0.95, metalness: 0 }),
    gDark: new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.8, metalness: 0.3 }),
    gGold: new THREE.MeshStandardMaterial({ color: '#d4a63a', roughness: 0.25, metalness: 1, roughnessMap: brushed })
  });
  return M;
}

/* ---------------- pistols: shared striker frame ---------------- */
// s scales the whole frame (1 = Howl-17); gm is the grip material
function g2PistolFrame(g, M, s, gm, frameMat) {
  const S = a => a.map(v => +(v * s).toFixed(5));
  const out = S([-0.158, 0.0295, -0.158, 0.017, -0.15, 0.0125, -0.066, 0.0125, -0.067, 0.004, -0.069, -0.006, -0.064, -0.0115, -0.022, -0.0115, -0.012, -0.006, -0.006, -0.008,
    0.0215, -0.098, 0.026, -0.104, 0.064, -0.093, 0.066, -0.086, 0.046, -0.008, 0.05, 0.002, 0.061, 0.013, 0.055, 0.02, 0.03, 0.022, 0.024, 0.0295]);
  const hole = S([-0.059, 0.0085, -0.061, 0.0, -0.057, -0.0055, -0.024, -0.0055, -0.016, -0.001, -0.012, 0.008]);
  GX.m(GX.side(out, 0.0285 * s, 0.0025 * s, [hole]), frameMat || M.gFrame, g);
  // grip panels (stippled, stand proud of the frame)
  GX.m(GX.side(S([0.002, -0.022, 0.022, -0.088, 0.057, -0.08, 0.041, -0.014]), 0.0322 * s, 0.001 * s), gm, g);
  // rail slots under the dust cover
  for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.03 * s, 0.003 * s, 0.004 * s), M.gDark, g, 0, 0.0122 * s, (-0.125 - i * 0.011) * s);
  // slide stop and takedown lever on the left
  GX.m(GX.side(S([-0.07, 0.027, -0.03, 0.027, -0.026, 0.022, -0.03, 0.019, -0.07, 0.021]), 0.0024 * s, 0.0006 * s), M.gSlide, g, -0.0158 * s, 0, 0);
  mesh(new THREE.BoxGeometry(0.003 * s, 0.005 * s, 0.008 * s), M.gSlide, g, -0.0155 * s, 0.024 * s, -0.09 * s);
  // trigger: curved blade with a safety tab
  const trig = grp(g, 0, 0.0095 * s, -0.035 * s);
  GX.m(GX.side(S([0.0005, 0, -0.003, -0.004, -0.0048, -0.01, -0.0035, -0.0165, 0.0005, -0.0178, 0.0018, -0.012, 0.0012, -0.004]), 0.0062 * s, 0.0008 * s), M.gFrame, trig);
  mesh(new THREE.BoxGeometry(0.0016 * s, 0.009 * s, 0.002 * s), M.gDark, trig, 0, -0.008 * s, -0.004 * s);
  // the magazine: body inside the grip, the base plate below it; it slides out along the grip
  const mag = grp(g, 0.0 * s, -0.0985 * s, 0.045 * s); mag.rotation.x = -0.3;
  mesh(new THREE.BoxGeometry(0.021 * s, 0.1 * s, 0.03 * s), M.gSlide, mag, 0, 0.052 * s, 0);
  mesh(new THREE.BoxGeometry(0.009 * s, 0.006 * s, 0.022 * s), M.gBrass, mag, 0, 0.104 * s, -0.002 * s);
  GX.m(GX.front(S([-0.0165, -0.006, 0.0165, -0.006, 0.0165, 0.004, -0.0165, 0.004]), 0.046 * s, 0.002 * s), M.gFrame, mag, 0, 0, 0.001 * s);
  return { trig, mag };
}
function g2Port(slide, M, s, x, y, z, len) {
  mesh(new THREE.BoxGeometry(0.0022 * s, 0.0135 * s, len * s), M.gDark, slide, x * s, y * s, z * s);
}
function buildPistol2() {
  const M = gun2Mats(), g = new THREE.Group(), slide = grp(g);
  // slide: chamfered nose, slab sides, rounded edges
  GX.m(GX.side([0.024, 0.031, 0.024, 0.058, 0.019, 0.0625, -0.146, 0.0625, -0.163, 0.055, -0.167, 0.047, -0.167, 0.031, -0.158, 0.0295, 0.016, 0.0295], 0.0278, 0.0019), M.gSlide, slide);
  for (let i = 0; i < 7; i++) mesh(new THREE.BoxGeometry(0.0296, 0.021, 0.0016), M.gDark, slide, 0, 0.044, 0.008 - i * 0.0042);
  for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(0.0296, 0.016, 0.0014), M.gDark, slide, 0, 0.043, -0.128 - i * 0.0038);
  g2Port(slide, M, 1, 0.0141, 0.051, -0.05, 0.036);
  mesh(new THREE.BoxGeometry(0.0018, 0.004, 0.012), M.gSteel, slide, 0.0145, 0.057, -0.024);                 // extractor
  mesh(new THREE.BoxGeometry(0.02, 0.018, 0.0016), M.gDark, slide, 0, 0.045, 0.0248);                          // striker plate
  // sights with dots
  GX.m(GX.side([0.022, 0.0625, 0.022, 0.07, 0.014, 0.0705, 0.011, 0.0625], 0.022, 0.0008), M.gSlide, slide);
  mesh(new THREE.BoxGeometry(0.004, 0.008, 0.012), M.gDark, slide, 0, 0.067, 0.016);
  for (const sx of [-1, 1]) mesh(new THREE.SphereGeometry(0.0013, 8, 6), M.dot, slide, sx * 0.0068, 0.0675, 0.0222);
  GX.m(GX.side([-0.152, 0.0625, -0.152, 0.0695, -0.158, 0.0695, -0.161, 0.0625], 0.0045, 0.0006), M.gSlide, slide);
  mesh(new THREE.SphereGeometry(0.0014, 8, 6), M.dot, slide, 0, 0.0675, -0.1508);
  // barrel hood in the port, crown at the front
  mesh(new THREE.BoxGeometry(0.003, 0.011, 0.034), M.gSteel, g, 0.0128, 0.051, -0.05);
  const brl = mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.012, 20), M.gSteel, slide, 0, 0.047, -0.163); brl.rotation.x = Math.PI / 2;
  const bore = mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 14), M.gDark, slide, 0, 0.047, -0.1685); bore.rotation.x = Math.PI / 2;
  const eng = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.011), new THREE.MeshStandardMaterial({ map: Tex.label('HOWL-17  ·  OAHU', { size: 40, color: '#c9ccd0', font: "'Nunito',sans-serif" }), transparent: true, roughness: 0.4, metalness: 0.6 }));
  eng.position.set(0.0152, 0.042, -0.1); eng.rotation.y = Math.PI / 2; slide.add(eng);
  const F = g2PistolFrame(g, M, 1, M.gGrip);
  const muzzle = grp(g, 0, 0.047, -0.175);
  return { group: g, slide, mag: F.mag, trig: F.trig, muzzle, eject: V3(0.016, 0.055, -0.05), kick: 0.022, travel: 0.03, lockable: true, magAxis: V3(0, 0.955, -0.296) };
}
function buildDeagle2() {
  const M = gun2Mats(), g = new THREE.Group(), slide = grp(g);
  // a big chrome slide with a raised triangular top over the barrel
  GX.m(GX.side([0.034, 0.029, 0.034, 0.066, 0.027, 0.071, -0.03, 0.071, -0.045, 0.067, -0.205, 0.067, -0.213, 0.06, -0.213, 0.031, -0.2, 0.029], 0.0335, 0.0022), M.gChrome, slide);
  GX.m(GX.front([-0.0168, 0, 0.0168, 0, 0.004, 0.016, -0.004, 0.016], 0.17, 0.0012), M.gChrome, slide, 0, 0.0665, -0.125);
  for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.0018, 0.005, 0.15), M.gGold, slide, sx * 0.0128, 0.07, -0.125);
  for (let i = 0; i < 8; i++) mesh(new THREE.BoxGeometry(0.0352, 0.026, 0.0017), M.gDark, slide, 0, 0.048, 0.022 - i * 0.0046);
  g2Port(slide, M, 1, 0.0168, 0.055, -0.055, 0.045);
  mesh(new THREE.BoxGeometry(0.0035, 0.012, 0.043), M.gBrass, g, 0.0152, 0.055, -0.055);
  GX.m(GX.side([-0.19, 0.083, -0.19, 0.092, -0.198, 0.092, -0.2, 0.083], 0.005, 0.0006), M.gSlide, slide);
  mesh(new THREE.SphereGeometry(0.0015, 8, 6), M.dot, slide, 0, 0.0885, -0.189);
  GX.m(GX.side([0.032, 0.071, 0.032, 0.079, 0.024, 0.08, 0.02, 0.071], 0.024, 0.0008), M.gSlide, slide);
  for (const sx of [-1, 1]) mesh(new THREE.SphereGeometry(0.0013, 8, 6), M.dot, slide, sx * 0.0075, 0.0765, 0.0325);
  const ham = grp(slide, 0, 0.058, 0.034);
  GX.m(GX.side([0, 0, 0.002, 0.014, 0.012, 0.02, 0.016, 0.016, 0.008, 0.008, 0.006, 0], 0.008, 0.0008), M.gSlide, ham);
  const brl = mesh(new THREE.CylinderGeometry(0.0098, 0.0098, 0.012, 20), M.gChrome, slide, 0, 0.049, -0.207); brl.rotation.x = Math.PI / 2;
  const bore = mesh(new THREE.CylinderGeometry(0.0064, 0.0064, 0.004, 14), M.gDark, slide, 0, 0.049, -0.2135); bore.rotation.x = Math.PI / 2;
  const eng = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.012), new THREE.MeshStandardMaterial({ map: Tex.label('KAHUNA .50  ·  AE', { size: 40, color: '#2a2520', font: "'Nunito',sans-serif" }), transparent: true, roughness: 0.3, metalness: 0.8 }));
  eng.position.set(0.0171, 0.046, -0.1); eng.rotation.y = Math.PI / 2; slide.add(eng);
  const F = g2PistolFrame(g, M, 1.12, M.gWood, M.gChrome);
  for (const sx of [-1, 1]) { const md = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.002, 18), M.gGold, g, sx * 0.0182, -0.04, 0.03); md.rotation.z = Math.PI / 2; }
  const muzzle = grp(g, 0, 0.049, -0.22);
  return { group: g, slide, ham, mag: F.mag, trig: F.trig, muzzle, eject: V3(0.018, 0.06, -0.05), kick: 0.03, travel: 0.038, lockable: true, magAxis: V3(0, 0.955, -0.296) };
}

/* ---------------- the revolver ---------------- */
function g2Drum(M) {
  // a fluted cylinder: six chambers, flutes between them
  const pts = [], R0 = 0.021;
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * TAU, k = Math.cos((a - Math.PI / 6) * 6);   // flutes sit between the chambers
    const r = R0 - Math.max(0, k - 0.55) / 0.45 * 0.0042;
    pts.push(Math.cos(a) * r, Math.sin(a) * r);
  }
  const holes = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; holes.push(GX.circ(Math.cos(a) * 0.0125, Math.sin(a) * 0.0125, 0.0046, 14)); }
  holes.push(GX.circ(0, 0, 0.0022, 10));
  return GX.front(pts, 0.042, 0.0016, holes);
}
function buildRevolver2() {
  const M = gun2Mats(), g = new THREE.Group(), slide = grp(g);
  // frame with the cylinder window and trigger guard cut through
  const out = [-0.064, 0.071, 0.006, 0.071, 0.014, 0.068, 0.021, 0.059, 0.027, 0.048, 0.031, 0.036, 0.034, 0.024, 0.036, 0.012, 0.056, -0.066, 0.046, -0.074, 0.013, -0.014, 0.004, -0.012,
    -0.004, -0.0175, -0.017, -0.0205, -0.03, -0.0145, -0.037, -0.002, -0.038, 0.01, -0.046, 0.018, -0.062, 0.021, -0.066, 0.034, -0.066, 0.062];
  const win = [-0.0565, 0.0215, -0.0565, 0.0652, -0.0035, 0.0652, -0.0035, 0.0215];
  const tgh = [-0.031, 0.008, -0.03, -0.006, -0.018, -0.0125, -0.005, -0.009, 0.0, 0.004, -0.01, 0.0115];
  GX.m(GX.side(out, 0.03, 0.0025, [win, tgh]), M.gBlued, g);
  // barrel: slab sides, a full lug underneath, a vent rib on top
  GX.m(GX.side([-0.064, 0.0665, -0.186, 0.0665, -0.186, 0.041, -0.176, 0.033, -0.07, 0.028, -0.064, 0.03], 0.019, 0.0022), M.gBlued, g);
  GX.m(GX.side([-0.064, 0.0665, -0.186, 0.0665, -0.186, 0.072, -0.064, 0.072], 0.009, 0.001), M.gBlued, g);
  for (let i = 0; i < 9; i++) mesh(new THREE.BoxGeometry(0.0094, 0.0045, 0.006), M.gDark, g, 0, 0.0705, -0.075 - i * 0.012);
  GX.m(GX.side([-0.172, 0.072, -0.184, 0.072, -0.184, 0.081, -0.176, 0.081], 0.003, 0.0004), M.gBlued, g);
  mesh(new THREE.BoxGeometry(0.0034, 0.003, 0.003), M.red, g, 0, 0.0815, -0.18);
  const crown = mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.004, 20), M.gSteel, g, 0, 0.052, -0.1865); crown.rotation.x = Math.PI / 2;
  const bore = mesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.004, 14), M.gDark, g, 0, 0.052, -0.188); bore.rotation.x = Math.PI / 2;
  const ej = mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.006, 10), M.gSteel, g, 0, 0.032, -0.178); ej.rotation.x = Math.PI / 2;
  // rear sight notch
  for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.004, 0.005, 0.008), M.gBlued, g, sx * 0.0045, 0.0735, 0.004);
  // the crane swings out to the left; the drum turns on it
  const crane = grp(g, -0.004, 0.024, -0.03);
  const cyl = grp(crane, 0.004, 0.019, 0);
  GX.m(g2Drum(M), M.gBlued, cyl);
  const rounds = grp(cyl);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU, x = Math.cos(a) * 0.0125, y = Math.sin(a) * 0.0125;
    const hd = mesh(new THREE.CylinderGeometry(0.0049, 0.0049, 0.0016, 14), M.gBrass, rounds, x, y, 0.0205); hd.rotation.x = Math.PI / 2;
    const pr = mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.0006, 8), M.gCopper, rounds, x, y, 0.0215); pr.rotation.x = Math.PI / 2;
    const tip = mesh(new THREE.SphereGeometry(0.0042, 10, 8, 0, TAU, 0, Math.PI / 2), M.gLead, rounds, x, y, -0.0196); tip.rotation.x = -Math.PI / 2;
  }
  const yoke = mesh(new THREE.BoxGeometry(0.006, 0.006, 0.04), M.gBlued, crane, 0, 0.002, 0);
  // hammer with a checkered spur, it rocks back when cocked
  const ham = grp(slide, 0, 0.047, 0.019);
  GX.m(GX.side([0.0, 0.0, -0.004, 0.012, -0.002, 0.022, 0.006, 0.03, 0.017, 0.031, 0.018, 0.026, 0.008, 0.021, 0.006, 0.008, 0.004, 0.0], 0.0072, 0.0009), M.gBlued, ham);
  for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.0074, 0.0008, 0.0016), M.gDark, ham, 0, 0.03, 0.008 + i * 0.0032);
  // cylinder latch
  GX.m(GX.side([-0.004, 0.056, 0.008, 0.056, 0.01, 0.05, -0.002, 0.049], 0.003, 0.0006), M.gSteel, g, -0.0162, 0, 0);
  // trigger
  const trig = grp(g, 0, 0.0105, -0.016);
  GX.m(GX.side([0.0005, 0, -0.0035, -0.006, -0.004, -0.014, -0.001, -0.0175, 0.0018, -0.012, 0.0015, -0.004], 0.0055, 0.0008), M.gSteel, trig);
  // walnut grips, well rounded, with a gold medallion
  GX.m(GX.side([0.03, 0.032, 0.039, 0.028, 0.066, -0.062, 0.062, -0.084, 0.04, -0.092, 0.018, -0.083, 0.012, -0.05, 0.006, -0.02, 0.012, -0.008, 0.026, 0.024], 0.0345, 0.0065, null, 3), M.gWood, g);
  for (const sx of [-1, 1]) { const md = mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.0018, 18), M.gGold, g, sx * 0.0174, -0.02, 0.036); md.rotation.z = Math.PI / 2; }
  const muzzle = grp(g, 0, 0.052, -0.19);
  return { group: g, slide, cyl, crane, rounds, ham, trig, muzzle, eject: null, kick: 0.004, rev: true };
}

/* ---------------- the SMG ---------------- */
function buildSMG2() {
  const M = gun2Mats(), g = new THREE.Group(), slide = grp(g);
  // upper receiver and lower with the pistol grip and guard
  GX.m(GX.side([0.045, 0.062, -0.19, 0.062, -0.2, 0.054, -0.2, 0.019, 0.045, 0.019], 0.034, 0.003), M.gSlide, g);
  GX.m(GX.side([0.05, 0.021, -0.106, 0.021, -0.106, 0.004, -0.066, 0.0, -0.032, 0.0, -0.033, -0.012, -0.027, -0.018, 0.0, -0.018, 0.008, -0.011, 0.031, -0.1, 0.057, -0.095, 0.041, -0.006, 0.052, 0.006],
    0.031, 0.0028, [[-0.026, -0.0015, -0.0265, -0.0115, 0.0005, -0.0115, 0.004, -0.0045, 0.0, -0.0015]]), M.gFrame, g);
  GX.m(GX.side([0.004, -0.024, 0.027, -0.088, 0.05, -0.084, 0.036, -0.016], 0.0345, 0.001), M.gGrip, g);
  // top rail with slots
  mesh(new THREE.BoxGeometry(0.022, 0.006, 0.21), M.gSlide, g, 0, 0.0655, -0.075);
  for (let i = 0; i < 14; i++) mesh(new THREE.BoxGeometry(0.0225, 0.0036, 0.0045), M.gDark, g, 0, 0.0675, -0.172 + i * 0.0145);
  // bolt (cycles), ejection port, charging handle on the left
  g2Port(g, M, 1, 0.0171, 0.044, -0.045, 0.042);
  mesh(new THREE.BoxGeometry(0.002, 0.011, 0.038), M.gSteel, slide, 0.0163, 0.044, -0.045);
  const ch = grp(g, -0.019, 0.05, -0.16);
  mesh(new THREE.BoxGeometry(0.004, 0.004, 0.05), M.gDark, g, -0.0172, 0.05, -0.135);
  GX.m(GX.side([0.006, -0.004, -0.006, -0.004, -0.008, 0.004, 0.008, 0.004], 0.012, 0.0015), M.gFrame, ch, -0.006, 0, 0);
  // shroud with vents, threaded muzzle
  const sh = mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.07, 20, 1, true), M.gSlide, g, 0, 0.037, -0.235); sh.rotation.x = Math.PI / 2;
  const shc = mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.07, 20), M.gSlide, g, 0, 0.037, -0.235); shc.rotation.x = Math.PI / 2;
  for (let r = 0; r < 3; r++) for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.003, 0.0055, 0.011), M.gDark, g, sx * 0.0147, 0.037 + (r - 1) * 0.009, -0.215 - (r % 2) * 0.004 - 0.016);
  const tip = mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.014, 18), M.gSteel, g, 0, 0.037, -0.277); tip.rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const ring = mesh(new THREE.TorusGeometry(0.0087, 0.0008, 4, 16), M.gDark, g, 0, 0.037, -0.273 - i * 0.0028); }
  const bore = mesh(new THREE.CylinderGeometry(0.0047, 0.0047, 0.004, 12), M.gDark, g, 0, 0.037, -0.2845); bore.rotation.x = Math.PI / 2;
  // vertical foregrip with finger ridges
  GX.m(GX.side([-0.148, 0.019, -0.181, 0.019, -0.183, -0.01, -0.181, -0.022, -0.184, -0.034, -0.181, -0.046, -0.182, -0.058, -0.176, -0.064, -0.153, -0.064, -0.149, -0.04], 0.026, 0.0045, null, 3), M.gGrip, g);
  // curved magazine (pulled down and forward on a reload)
  const mag = grp(g, 0, 0.004, -0.087);
  GX.m(GX.side([-0.014, 0.0, -0.017, -0.05, -0.023, -0.1, -0.031, -0.146, 0.001, -0.15, 0.007, -0.103, 0.011, -0.053, 0.014, 0.0], 0.022, 0.002), M.gSlide, mag);
  for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.0228, 0.003, 0.02), M.gDark, mag, 0, -0.035 - i * 0.03, -0.004 - i * 0.003);
  GX.m(GX.side([-0.033, -0.142, -0.035, -0.156, 0.005, -0.159, 0.003, -0.146], 0.025, 0.002), M.gFrame, mag);
  // red-dot sight: a hooded window
  const sight = grp(g, 0, 0.069, -0.04);
  GX.m(GX.front([-0.0135, 0.0, 0.0135, 0.0, 0.0135, 0.02, 0.008, 0.027, -0.008, 0.027, -0.0135, 0.02], 0.036, 0.0018, [[-0.0105, 0.0045, -0.0105, 0.019, -0.006, 0.0225, 0.006, 0.0225, 0.0105, 0.019, 0.0105, 0.0045]]), M.gFrame, sight);
  const lens = mesh(new THREE.CircleGeometry(0.0092, 18), M.glass, sight, 0, 0.0135, -0.017);
  lens.rotation.y = Math.PI;
  mesh(new THREE.SphereGeometry(0.0011, 6, 6), M.red, sight, 0, 0.0135, -0.016);
  mesh(new THREE.BoxGeometry(0.005, 0.006, 0.008), M.gFrame, sight, 0.016, 0.012, 0);
  // folded stock along the left side
  for (const y of [0.028, 0.05]) { const st = mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.17, 8), M.gSteel, g, -0.0215, y, -0.04); st.rotation.x = Math.PI / 2; }
  GX.m(GX.side([-0.125, 0.06, -0.135, 0.06, -0.135, 0.012, -0.125, 0.012], 0.007, 0.0015), M.gRubber, g, -0.0215, 0, 0);
  const trig = grp(g, 0, -0.001, -0.012);
  GX.m(GX.side([0.0005, 0, -0.003, -0.005, -0.003, -0.012, 0.0, -0.0145, 0.0016, -0.01, 0.0012, -0.003], 0.0055, 0.0008), M.gFrame, trig);
  const muzzle = grp(g, 0, 0.037, -0.285);
  return { group: g, slide, mag, trig, ch, muzzle, eject: V3(0.019, 0.05, -0.04), kick: 0.012, travel: 0.03, lockable: true, magAxis: V3(0, 0.99, 0.12), smg: true };
}

/* ---------------- long guns ---------------- */
function buildShotgun3() {
  const M = gun2Mats(), g = new THREE.Group(), slide = grp(g);
  const b = mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.47, 22), M.gBlued, g, 0, 0.056, -0.355); b.rotation.x = Math.PI / 2;
  const bore = mesh(new THREE.CylinderGeometry(0.0088, 0.0088, 0.004, 16), M.gDark, g, 0, 0.056, -0.591); bore.rotation.x = Math.PI / 2;
  GX.m(GX.side([-0.12, 0.068, -0.585, 0.068, -0.585, 0.073, -0.12, 0.073], 0.007, 0.0008), M.gBlued, g);
  for (let i = 0; i < 16; i++) mesh(new THREE.BoxGeometry(0.0072, 0.0028, 0.012), M.gDark, g, 0, 0.0705, -0.14 - i * 0.028);
  mesh(new THREE.SphereGeometry(0.0028, 8, 6), M.gBrass, g, 0, 0.0755, -0.58);
  const t = mesh(new THREE.CylinderGeometry(0.0102, 0.0102, 0.4, 18), M.gBlued, g, 0, 0.03, -0.32); t.rotation.x = Math.PI / 2;
  const cap = mesh(new THREE.CylinderGeometry(0.0118, 0.0118, 0.022, 18), M.gChrome, g, 0, 0.03, -0.525); cap.rotation.x = Math.PI / 2;
  GX.m(GX.side([-0.52, 0.068, -0.53, 0.068, -0.53, 0.02, -0.52, 0.02], 0.026, 0.002), M.gBlued, g);
  // receiver: rounded top, loading port below, ejection port on the right
  GX.m(GX.side([0.06, 0.012, 0.06, 0.062, 0.05, 0.075, -0.106, 0.075, -0.12, 0.068, -0.122, 0.016, -0.09, 0.008, 0.06, 0.008], 0.041, 0.0035), M.gBlued, g);
  g2Port(g, M, 1, 0.021, 0.05, -0.05, 0.07);
  mesh(new THREE.BoxGeometry(0.026, 0.002, 0.07), M.gDark, g, 0, 0.0075, -0.03);
  // side saddle with four shells
  const car = grp(g, -0.0235, 0.046, -0.04);
  GX.m(GX.side([0.05, -0.016, -0.05, -0.016, -0.05, 0.016, 0.05, 0.016], 0.006, 0.0012), M.gFrame, car);
  for (let i = 0; i < 4; i++) {
    const s = mesh(new THREE.CylinderGeometry(0.0094, 0.0094, 0.03, 14), M.shell, car, -0.009, 0, -0.03 + i * 0.02);
    const hd = mesh(new THREE.CylinderGeometry(0.0097, 0.0097, 0.008, 14), M.gBrass, car, -0.009, -0.016, -0.03 + i * 0.02);
  }
  // pump with grooves
  const pump = mesh(new THREE.CylinderGeometry(0.0195, 0.0195, 0.13, 22), M.gWood, slide, 0, 0.03, -0.27); pump.rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) mesh(new THREE.TorusGeometry(0.0196, 0.0015, 5, 22), M.gDark, slide, 0, 0.03, -0.215 - i * 0.015);
  // guard and trigger
  GX.m(GX.side([-0.045, 0.009, -0.049, -0.008, -0.037, -0.022, -0.005, -0.022, 0.003, -0.01, 0.003, 0.009], 0.012, 0.0015, [[-0.041, 0.006, -0.041, -0.006, -0.035, -0.016, -0.007, -0.016, -0.003, -0.008, -0.003, 0.006]]), M.gBlued, g);
  const trig = grp(g, 0, 0.007, -0.023);
  GX.m(GX.side([0.0005, 0, -0.003, -0.006, -0.003, -0.013, 0.0, -0.016, 0.0018, -0.011, 0.0013, -0.003], 0.0055, 0.0008), M.gChrome, trig);
  // walnut pistol-grip stock and a rubber pad
  GX.m(GX.side([0.058, 0.062, 0.335, 0.05, 0.337, 0.03, 0.328, -0.052, 0.17, -0.02, 0.09, -0.05, 0.055, -0.066, 0.025, -0.061, 0.008, 0.0, 0.01, 0.008], 0.037, 0.006, null, 3), M.gWood, g);
  GX.m(GX.side([0.335, 0.054, 0.352, 0.054, 0.344, -0.058, 0.327, -0.056], 0.039, 0.004), M.gRubber, g);
  const muzzle = grp(g, 0, 0.056, -0.6);
  return { group: g, slide, pump: slide, trig, muzzle, eject: V3(0.024, 0.05, -0.05), kick: 0.03 };
}
function buildRifle2() {
  const M = gun2Mats(), g = new THREE.Group(), slide = grp(g);
  GX.m(GX.side([0.09, 0.016, 0.09, 0.062, 0.08, 0.068, -0.17, 0.068, -0.18, 0.06, -0.18, 0.016], 0.04, 0.0035), M.gBlued, g);
  // dust cover / bolt carrier that cycles
  GX.m(GX.side([0.09, 0.066, 0.09, 0.08, 0.075, 0.087, -0.13, 0.087, -0.14, 0.079, -0.14, 0.066], 0.034, 0.004), M.gSlide, slide);
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.035, 0.004, 0.0035), M.gDark, slide, 0, 0.083, 0.07 - i * 0.011);
  const ch = grp(slide, 0.022, 0.07, 0.02);
  GX.m(GX.side([0.006, -0.005, -0.006, -0.005, -0.008, 0.005, 0.008, 0.005], 0.014, 0.002), M.gBlued, ch, 0.004, 0, 0);
  const brl = mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.36, 18), M.gBlued, g, 0, 0.045, -0.36); brl.rotation.x = Math.PI / 2;
  const gt = mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.22, 12), M.gBlued, g, 0, 0.069, -0.28); gt.rotation.x = Math.PI / 2;
  const mb = mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.05, 16), M.gSlide, g, 0, 0.045, -0.555); mb.rotation.x = Math.PI / 2;
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.004, 0.006, 0.006), M.gDark, g, sx * 0.0118, 0.045, -0.54 - i * 0.012);
  const bore = mesh(new THREE.CylinderGeometry(0.0056, 0.0056, 0.004, 12), M.gDark, g, 0, 0.045, -0.581); bore.rotation.x = Math.PI / 2;
  // walnut handguard top and bottom
  GX.m(GX.side([-0.18, 0.064, -0.36, 0.06, -0.37, 0.05, -0.37, 0.024, -0.36, 0.016, -0.18, 0.012], 0.048, 0.007, null, 3), M.gWood, g);
  GX.m(GX.side([-0.19, 0.088, -0.34, 0.084, -0.345, 0.077, -0.19, 0.072], 0.036, 0.006, null, 3), M.gWood, g);
  // front sight tower and rear block
  GX.m(GX.side([-0.48, 0.05, -0.5, 0.05, -0.497, 0.09, -0.483, 0.09], 0.011, 0.0012), M.gBlued, g);
  mesh(new THREE.BoxGeometry(0.003, 0.014, 0.003), M.gDark, g, 0, 0.097, -0.49);
  GX.m(GX.side([-0.14, 0.087, -0.162, 0.087, -0.16, 0.1, -0.142, 0.1], 0.03, 0.0015), M.gBlued, g);
  for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.004, 0.01, 0.006), M.gDark, g, sx * 0.008, 0.102, -0.15);
  // curved magazine
  const mg = grp(g, 0, 0.012, -0.08);
  GX.m(GX.side([-0.024, 0.0, -0.03, -0.06, -0.044, -0.12, -0.062, -0.165, -0.028, -0.175, -0.012, -0.128, -0.002, -0.066, 0.004, 0.0], 0.028, 0.002), M.gSlide, mg);
  for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(0.0288, 0.0035, 0.024), M.gDark, mg, 0, -0.03 - i * 0.034, -0.012 - i * 0.008);
  // grip, guard, trigger, stock
  GX.m(GX.side([0.05, 0.016, 0.06, -0.003, 0.078, -0.085, 0.104, -0.08, 0.09, 0.0, 0.088, 0.016], 0.032, 0.004, null, 3), M.gGrip, g);
  GX.m(GX.side([0.012, 0.016, 0.006, -0.006, 0.016, -0.016, 0.05, -0.016, 0.054, 0.016], 0.01, 0.0015, [[0.012, 0.012, 0.012, -0.004, 0.018, -0.011, 0.046, -0.011, 0.047, 0.012]]), M.gBlued, g);
  const trig = grp(g, 0, 0.012, 0.03);
  GX.m(GX.side([0.0005, 0, -0.003, -0.006, -0.003, -0.013, 0.0, -0.016, 0.0018, -0.011, 0.0013, -0.003], 0.0055, 0.0008), M.gBlued, trig);
  GX.m(GX.side([0.09, 0.064, 0.33, 0.05, 0.334, 0.034, 0.325, -0.046, 0.2, -0.02, 0.105, 0.012], 0.038, 0.0065, null, 3), M.gWood, g);
  GX.m(GX.side([0.332, 0.054, 0.346, 0.054, 0.338, -0.05, 0.324, -0.048], 0.04, 0.004), M.gBlued, g);
  const muzzle = grp(g, 0, 0.045, -0.585);
  return { group: g, slide, mag: mg, trig, muzzle, eject: V3(0.022, 0.07, -0.02), kick: 0.014, sightY: 0.093 };
}
function buildSniper2() {
  const M = gun2Mats(), g = new THREE.Group(), slide = grp(g);
  const brl = mesh(new THREE.CylinderGeometry(0.0095, 0.0078, 0.56, 18), M.gBlued, g, 0, 0.046, -0.42); brl.rotation.x = Math.PI / 2;
  const sup = mesh(new THREE.CylinderGeometry(0.0145, 0.0145, 0.075, 20), M.gSlide, g, 0, 0.046, -0.72); sup.rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(0.0146, 0.0009, 4, 20), M.gDark, g, 0, 0.046, -0.692 - i * 0.012);
  const bore = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.004, 12), M.gDark, g, 0, 0.046, -0.758); bore.rotation.x = Math.PI / 2;
  const rc = mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.22, 22), M.gBlued, g, 0, 0.05, -0.04); rc.rotation.x = Math.PI / 2;
  g2Port(g, M, 1, 0.0185, 0.054, -0.02, 0.06);
  // the bolt: lifts, comes back, goes forward, locks down
  const bolt = grp(slide, 0.0, 0.05, 0.03);
  const bb = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 14), M.gChrome, bolt, 0, 0, -0.02); bb.rotation.x = Math.PI / 2;
  const arm = grp(bolt, 0, 0, 0.0);
  mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.045, 8), M.gChrome, arm, 0.024, 0, 0).rotation.z = Math.PI / 2;
  mesh(new THREE.SphereGeometry(0.0085, 14, 10), M.gChrome, arm, 0.046, -0.003, 0);
  // scope
  const sc = grp(g, 0, 0.098, -0.06);
  const tube = mesh(new THREE.CylinderGeometry(0.0135, 0.0135, 0.2, 22), M.gFrame, sc); tube.rotation.x = Math.PI / 2;
  const ob = mesh(new THREE.CylinderGeometry(0.022, 0.0135, 0.07, 24), M.gFrame, sc, 0, 0, -0.13); ob.rotation.x = -Math.PI / 2;
  const obr = mesh(new THREE.CylinderGeometry(0.0228, 0.0228, 0.02, 24), M.gFrame, sc, 0, 0, -0.17); obr.rotation.x = Math.PI / 2;
  const ey = mesh(new THREE.CylinderGeometry(0.018, 0.0135, 0.05, 24), M.gFrame, sc, 0, 0, 0.12); ey.rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(0.0182, 0.0025, 6, 24), M.gRubber, sc, 0, 0, 0.145);
  mesh(new THREE.CircleGeometry(0.021, 24), M.lens, sc, 0, 0, -0.18).rotation.y = Math.PI;
  mesh(new THREE.CircleGeometry(0.016, 20), M.lens, sc, 0, 0, 0.146);
  mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.02, 16), M.gFrame, sc, 0, 0.019, -0.01);
  const wt = mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.02, 16), M.gFrame, sc, 0.019, 0, -0.01); wt.rotation.z = Math.PI / 2;
  for (const z of [-0.06, 0.05]) GX.m(GX.front([-0.016, -0.03, 0.016, -0.03, 0.016, -0.004, 0.0, 0.014, -0.016, -0.004], 0.016, 0.0015), M.gBlued, g, 0, 0.098, -0.06 + z);
  // thumbhole-style stock, grip, magazine, bipod
  GX.m(GX.side([-0.06, 0.05, -0.33, 0.045, -0.34, 0.036, -0.34, 0.006, -0.06, 0.004], 0.042, 0.006, null, 3), M.poly, g);
  GX.m(GX.side([0.07, 0.05, 0.4, 0.052, 0.41, 0.04, 0.405, -0.04, 0.3, -0.03, 0.2, 0.0, 0.14, -0.012, 0.13, -0.08, 0.1, -0.084, 0.075, -0.004, -0.06, 0.004, -0.06, 0.04],
    0.042, 0.006, [[0.155, 0.03, 0.155, 0.012, 0.185, 0.008, 0.2, 0.026]], 3), M.poly, g);
  GX.m(GX.side([0.18, 0.082, 0.33, 0.083, 0.335, 0.054, 0.175, 0.054], 0.036, 0.006), M.poly, g);
  GX.m(GX.side([0.405, 0.058, 0.42, 0.058, 0.416, -0.046, 0.402, -0.044], 0.044, 0.004), M.gRubber, g);
  const mag = grp(g, 0, -0.008, -0.02);
  GX.m(GX.side([0.032, 0.0, -0.035, 0.0, -0.033, -0.042, 0.03, -0.042], 0.029, 0.002), M.gSlide, mag);
  const trig = grp(g, 0, 0.006, 0.058);
  GX.m(GX.side([0.0005, 0, -0.003, -0.006, -0.003, -0.013, 0.0, -0.016, 0.0018, -0.011, 0.0013, -0.003], 0.0055, 0.0008), M.gSteel, trig);
  for (const sx of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.16, 8), M.gBlued, g, sx * 0.013, 0.0, -0.39); l.rotation.x = Math.PI / 2; mesh(new THREE.SphereGeometry(0.005, 8, 6), M.gRubber, g, sx * 0.013, 0.0, -0.47); }
  const muzzle = grp(g, 0, 0.046, -0.76);
  return { group: g, slide, bolt, boltArm: arm, mag, trig, muzzle, eject: V3(0.022, 0.06, 0.0), kick: 0.02, sightY: 0.098 };
}
Object.assign(WEAPON_BUILD, { pistol: buildPistol2, revolver: buildRevolver2, smg: buildSMG2, deagle: buildDeagle2, shotgun: buildShotgun3, rifle: buildRifle2, sniper: buildSniper2 });

/* ---------------- first-person hands for handguns: the left arm can leave the gun ---------------- */
{
  const prevVM = buildViewmodel;
  buildViewmodel = function (wid, skinHex, sleeveHex) {
    if (typeof LONG_VM !== 'undefined' && LONG_VM[wid]) {
      const vm = prevVM(wid, skinHex, sleeveHex);
      g2LongExtras(vm, wid);
      return vm;
    }
    if (typeof vmSleeveColor === 'function') sleeveHex = vmSleeveColor(sleeveHex);
    const root = new THREE.Group(), holder = grp(root), w = buildWeapon(wid);
    holder.add(w.group);
    const skin = MAT.std(skinHex, 0.6), sleeve = MAT.std(sleeveHex, 0.9), M = gun2Mats();
    const isSmg = wid === 'smg', isRev = wid === 'revolver', isDe = wid === 'deagle';
    const gz = isRev ? 0.026 : isSmg ? 0.03 : isDe ? 0.02 : 0.013;
    // right hand around the grip, trigger finger on the trigger
    const rh = grp(holder, 0, -0.035, gz); rh.rotation.x = -0.28;
    mesh(roundedBox(0.027, 0.09, 0.066, 0.012), skin, rh, 0.026, -0.004, 0.004);
    for (let i = 0; i < 3; i++) { const f = mesh(capsule(0.0094, 0.03), skin, rh, 0.004, 0.003 - i * 0.021, -0.034); f.rotation.z = Math.PI / 2; }
    for (let i = 0; i < 3; i++) mesh(new THREE.SphereGeometry(0.0085, 8, 6), skin, rh, -0.017, 0.003 - i * 0.021, -0.028);
    const thumb = mesh(capsule(0.0095, 0.045), skin, rh, -0.022, 0.035, -0.012); thumb.rotation.x = Math.PI / 2 + 0.25;
    const idx = grp(holder, 0.019, 0.016, -0.03 - (isSmg ? 0.01 : 0));
    mesh(capsule(0.0085, 0.03), skin, idx, 0, 0, -0.008).rotation.x = Math.PI / 2;
    const tip = mesh(capsule(0.0082, 0.012), skin, idx, -0.012, -0.007, -0.03); tip.rotation.z = Math.PI / 2;
    // left arm, pivoting at the elbow
    const lw = isSmg ? V3(-0.03, -0.075, -0.14) : V3(-0.034, -0.09, 0.03), le = isSmg ? V3(-0.25, -0.26, 0.12) : V3(-0.2, -0.28, 0.32);
    const lArm = grp(holder, le.x, le.y, le.z), rel = lw.clone().sub(le);
    limbBetween(lArm, V3(), rel, 0.032, skin);
    limbBetween(lArm, rel.clone().multiplyScalar(-0.6), rel.clone().multiplyScalar(0.45), 0.046, sleeve);
    const lhp = isSmg ? V3(-0.004, -0.04, -0.17) : V3(-0.006, -0.045, gz - 0.02);
    const lh = grp(lArm, lhp.x - le.x, lhp.y - le.y, lhp.z - le.z); lh.rotation.x = isSmg ? 0.1 : -0.28;
    mesh(roundedBox(0.026, 0.085, 0.064, 0.012), skin, lh, -0.03, -0.004, 0.0);
    for (let i = 0; i < 4; i++) { const f = mesh(capsule(0.0095, 0.034), skin, lh, -0.006, 0.02 - i * 0.02, -0.042); f.rotation.z = Math.PI / 2; }
    const lt = mesh(capsule(0.0095, 0.045), skin, lh, -0.024, 0.04, -0.03); lt.rotation.x = Math.PI / 2;
    const watch = mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 16), MAT.std('#c9a227', 0.3, 1), lArm, rel.x * 0.62, rel.y * 0.62, rel.z * 0.62); watch.lookAt(holder.localToWorld(le.clone()));
    const wf = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.006, 18), MAT.std('#101418', 0.2, 0.4), lArm, rel.x * 0.62 - 0.012, rel.y * 0.62 + 0.03, rel.z * 0.62); wf.rotation.x = 0.9;
    // what the left hand brings back on a reload: a fresh mag, or a speedloader
    let spare = null;
    if (isRev) {
      spare = grp(lh, -0.02, 0.05, -0.02);
      const knob = mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.022, 14), M.gFrame, spare, 0, 0, 0.018); knob.rotation.x = Math.PI / 2;
      const plate = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.006, 20), M.gFrame, spare, 0, 0, 0.006); plate.rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU;
        const c = mesh(new THREE.CylinderGeometry(0.0046, 0.0046, 0.03, 12), M.gBrass, spare, Math.cos(a) * 0.0125, Math.sin(a) * 0.0125, -0.012); c.rotation.x = Math.PI / 2;
        const t2 = mesh(new THREE.SphereGeometry(0.0042, 10, 8, 0, TAU, 0, Math.PI / 2), M.gLead, spare, Math.cos(a) * 0.0125, Math.sin(a) * 0.0125, -0.027); t2.rotation.x = -Math.PI / 2;
      }
    } else if (w.mag) {
      spare = w.mag.clone(true);
      spare.position.set(-0.024, 0.06, -0.01); spare.rotation.set(-0.2, 0, 0.3);
      lh.add(spare);
    }
    if (spare) spare.visible = false;
    // muzzle flash: a star and side petals, and a short light on your hands
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    flash.scale.set(0.12, 0.12, 1); w.muzzle.add(flash); flash.position.z = -0.03;
    const petals = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.03), new THREE.MeshBasicMaterial({ map: g2PetalTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, side: THREE.DoubleSide }));
    petals.rotation.y = Math.PI / 2; petals.position.z = -0.05; w.muzzle.add(petals);
    const light = GunLight.add(new THREE.PointLight("#ffb35c", 0, 0.9, 2)); w.muzzle.add(light);
    root.traverse(c => { if (c.isMesh) { c.castShadow = false; c.receiveShadow = false; } });
    const base = isSmg ? V3(0.12, -0.115, -0.38) : V3(0.13, -0.105, -0.36);
    holder.position.copy(base);
    const vm = { root, holder, w, flash, petals, light, base, isSmg, rh, lArm, lh, spare, idx, kind: isRev ? 'rev' : 'mag' };
    if (isDe) { vm.adsAt = V3(0, -0.087, -0.3); flash.scale.set(0.16, 0.16, 1); }
    return vm;
  };
}
let _g2Petal = null;
function g2PetalTex() {
  if (_g2Petal) return _g2Petal;
  _g2Petal = Tex.make(128, 32, (g, w, hh) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,170,60,0)'); gr.addColorStop(0.35, 'rgba(255,220,150,.9)'); gr.addColorStop(0.5, 'rgba(255,255,230,1)'); gr.addColorStop(0.65, 'rgba(255,220,150,.9)'); gr.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, hh / 2); g.quadraticCurveTo(w / 2, 0, w, hh / 2); g.quadraticCurveTo(w / 2, hh, 0, hh / 2); g.fill();
  }, { repeat: false });
  return _g2Petal;
}
// long guns: find the left hand and its forearm so the pump can carry them
function g2LongExtras(vm, wid) {
  const L = LONG_VM[wid], kids = vm.holder.children;
  vm.kind = wid;
  vm.lhParts = [];
  for (const c of kids) if (c.isGroup && Math.abs(c.position.z - L.fore) < 1e-4 && Math.abs(c.position.y - (L.foreY - 0.03)) < 1e-4) vm.lhParts.push(c);
  const meshes = kids.filter(c => c.isMesh);
  vm.lhParts.push(...meshes.slice(-2));
  vm.lhParts.forEach(o => { o.userData.z0 = o.position.z; });
  const light = GunLight.add(new THREE.PointLight("#ffb35c", 0, 1.2, 2)); vm.w.muzzle.add(light); vm.light = light;
}

/* ---------------- the animation layer ---------------- */
const GunFX = {
  K: 230, C: 19,
  st(vm) { return vm._fx || (vm._fx = { s: { z: 0, rx: 0, ry: 0, rz: 0 }, v: { z: 0, rx: 0, ry: 0, rz: 0 }, slideT: 9, trigT: 9, hamT: 9, pumpT: 9, boltT: 9, locked: false, rl: null, prevDraw: 1, drops: [], t: 0 }); },
  kick(vm, def, ads) {
    const F = this.st(vm), k = clamp((def.recoil || 0.026) / 0.026, 0.6, 2.8) * (1 - 0.45 * ads);
    F.v.z += 0.3 * k; F.v.rx += 1.3 * k; F.v.rz += rand(-1, 1) * 0.65 * k; F.v.ry += rand(-1, 1) * 0.35 * k;
    F.slideT = 0; F.trigT = 0; F.hamT = 0;
    if (vm.light) vm.light.intensity = 2.6 + k;
    if (vm.petals) { vm.petals.material.opacity = 1; vm.petals.rotation.x = rand(0, TAU); vm.petals.scale.setScalar(rand(0.8, 1.2)); }
  },
  pose(keys, u) {
    let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
    const [u0, a] = keys[i], [u1, b] = keys[Math.min(i + 1, keys.length - 1)];
    const k = u1 > u0 ? smooth(clamp((u - u0) / (u1 - u0), 0, 1)) : 1, o = {};
    for (const n of ['px', 'py', 'pz', 'rx', 'ry', 'rz', 'ax', 'ay', 'az']) o[n] = lerp(a[n] || 0, b[n] || 0, k);
    return o;
  },
  // magazine guns: tilt, drop the mag, the left hand fetches one, seats it, hits the slide release
  MAGK: [[0, {}], [0.1, { rz: 0.42, rx: 0.16, px: 0.006, py: -0.015, ax: -0.35, az: 0.12 }], [0.32, { rz: 0.5, rx: 0.24, py: -0.03, ax: -1.05, az: 0.42, ay: -0.15 }],
    [0.52, { rz: 0.5, rx: 0.26, py: -0.032, ax: -0.42, az: 0.16 }], [0.66, { rz: 0.46, rx: 0.24, py: -0.026, ax: -0.1, az: 0.03 }], [0.72, { rz: 0.4, rx: 0.2, py: -0.018, ax: -0.06 }],
    [0.84, { rz: 0.12, rx: 0.06, ax: 0.05, ay: 0.05 }], [1, {}]],
  REVK: [[0, {}], [0.1, { rz: -0.55, rx: 0.14, px: -0.02, ax: -0.08 }], [0.2, { rz: -0.5, rx: 0.8, px: -0.02, ax: 0.1, az: -0.05 }], [0.3, { rz: -0.5, rx: 0.65, px: -0.02, ax: 0.08 }],
    [0.44, { rz: -0.55, rx: -0.35, px: -0.025, ax: -0.95, az: 0.35 }], [0.6, { rz: -0.55, rx: -0.32, px: -0.025, ax: -0.18, az: 0.05 }], [0.7, { rz: -0.5, rx: -0.28, px: -0.022, ax: -0.08 }],
    [0.8, { rz: 0.12, rx: 0.05, ax: -0.02 }], [1, {}]],
  post(dt) {
    const P = Player, vm = P.vm, g = P.gun;
    if (!vm || !g || P.slot !== 1 || !vm.root.visible) return;
    const F = this.st(vm), h0 = vm.holder, w = vm.w, D = g.def;
    F.t += dt;
    // a fresh draw settles in with a little bounce
    if (P.drawT < F.prevDraw - 0.2) { F.v.rx -= 1.2; F.v.rz += 0.8; F.locked = g.mag <= 0 && !!w.lockable; }
    F.prevDraw = P.drawT;
    // the spring
    const h = Math.min(dt, 1 / 30);
    for (const n of ['z', 'rx', 'ry', 'rz']) { const a = -this.K * F.s[n] - this.C * F.v[n]; F.v[n] += a * h; F.s[n] += F.v[n] * h; }
    h0.position.z += F.s.z; h0.rotation.x += F.s.rx; h0.rotation.y += F.s.ry; h0.rotation.z += F.s.rz;
    // breathing when still
    const still = Math.hypot(P.vel.x, P.vel.z) < 0.4 ? 1 : 0.3;
    h0.rotation.x += Math.sin(F.t * 1.25) * 0.0035 * still * (1 - P.ads * 0.7); h0.position.y += Math.sin(F.t * 1.25 + 0.6) * 0.0012 * still * (1 - P.ads * 0.7);
    // flash light and petals fade fast
    if (vm.light) vm.light.intensity = damp(vm.light.intensity, 0, 38, dt);
    if (vm.petals) vm.petals.material.opacity = damp(vm.petals.material.opacity, 0, 45, dt);
    // trigger
    F.trigT += dt;
    if (w.trig) w.trig.rotation.x = -0.45 * (F.trigT < 0.03 ? 1 : Math.max(0, 1 - (F.trigT - 0.03) / 0.07)) * (F.trigT < 0.12 ? 1 : 0);
    // slide or bolt carrier: snaps back, returns, locks open on an empty mag
    F.slideT += dt;
    if (w.slide && w.travel != null) {
      const s = F.locked ? 1 : F.slideT < 0.016 ? F.slideT / 0.016 : F.slideT < 0.07 ? 1 - smooth((F.slideT - 0.016) / 0.054) : 0;
      w.slide.position.z = s * w.travel;
      if (w.ham) w.ham.rotation.x = F.slideT < 0.016 ? 0.9 * s : 0.9;   // falls on the shot, the slide rides it back to cocked
    }
    if (w.ch) w.ch.position.z = -0.16 + (F.chT != null ? F.chT : 0);
    // revolver hammer: falls on the shot, thumbed back again
    if (vm.kind === 'rev' && w.ham) { F.hamT += dt; w.ham.rotation.x = F.hamT < 0.02 ? 0 : 0.62 * smooth(clamp((F.hamT - 0.14) / 0.16, 0, 1)); }
    // shotgun: the left hand rides the pump (Arsenal works the pump itself)
    if (vm.kind === 'shotgun' && w.pump && vm.lhParts) { const z = w.pump.position.z; for (const o of vm.lhParts) o.position.z = o.userData.z0 + z; h0.rotation.z += z * 0.8; }
    // sniper: the bolt handle lifts up, not down, on this model
    if (vm.kind === 'sniper' && w.bolt) { const k = Math.abs(w.bolt.rotation.z); w.bolt.rotation.z = k; h0.rotation.z += k * 0.06; }
    this.reloadAnim(vm, F, g, D, dt);
    this.drops(vm, F, dt);
  },
  reloadAnim(vm, F, g, D, dt) {
    const P = Player, h0 = vm.holder, w = vm.w;
    if (!(P.reloadT > 0) || !vm.lArm) {
      if (F.rl) this.endReload(vm, F);
      return;
    }
    const u = clamp(1 - P.reloadT / D.reload, 0, 1);
    if (!F.rl) F.rl = { empty: g.mag <= 0, out: false, drop: false, seat: false, rel: false, ej: false, ld: false };
    const R = F.rl;
    // undo the old generic reload tilt
    const rk = Math.sin(u * Math.PI);
    h0.position.y += rk * 0.08; h0.rotation.x -= rk * 0.35; h0.rotation.z -= rk * 0.7;
    if (vm.kind === 'mag') {
      const p = this.pose(this.MAGK, u);
      h0.position.x += p.px; h0.position.y += p.py; h0.rotation.x += p.rx; h0.rotation.z += p.rz;
      vm.lArm.rotation.set(p.ax, p.ay, p.az);
      const ax = w.magAxis || V3(0, 1, 0), M0 = w.mag && (w.mag.userData.p0 || (w.mag.userData.p0 = w.mag.position.clone()));
      if (w.mag) {
        if (u < 0.08) { w.mag.position.copy(M0); w.mag.visible = true; }
        else if (u < 0.2) { const d = smooth((u - 0.08) / 0.12) * 0.05; w.mag.position.copy(M0).addScaledVector(ax, -d); if (!R.out) { R.out = true; Sfx.noise({ type: 'bandpass', freq: 2600, q: 3, gain: 0.25, dur: 0.04 }); } }
        else if (u < 0.6) { if (!R.drop) { R.drop = true; this.dropMag(vm, F); } w.mag.visible = false; }
        else if (u < 0.72) { w.mag.visible = true; const d = (1 - smooth((u - 0.6) / 0.12)) * 0.06; w.mag.position.copy(M0).addScaledVector(ax, -d); }
        else { w.mag.position.copy(M0); w.mag.visible = true; if (!R.seat) { R.seat = true; Sfx.noise({ type: 'bandpass', freq: 1800, q: 3, gain: 0.35, dur: 0.05 }); Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.2, dur: 0.05 }); } }
      }
      if (vm.spare) vm.spare.visible = u > 0.28 && u < 0.6;
      if (R.empty && u > 0.82 && !R.rel) { R.rel = true; F.locked = false; F.slideT = 0.016; Sfx.noise({ type: 'bandpass', freq: 1400, q: 2, gain: 0.3, dur: 0.06 }); }
      if (vm.isSmg && R.empty) F.chT = u > 0.74 && u < 0.86 ? smooth((u - 0.74) / 0.06) * 0.06 * (u < 0.8 ? 1 : 1 - smooth((u - 0.8) / 0.06)) : 0;
    } else if (vm.kind === 'rev') {
      const p = this.pose(this.REVK, u);
      h0.position.x += p.px; h0.position.y += p.py; h0.rotation.x += p.rx; h0.rotation.z += p.rz;
      vm.lArm.rotation.set(p.ax, p.ay, p.az);
      const open = u < 0.06 ? 0 : u < 0.13 ? smooth((u - 0.06) / 0.07) : u < 0.74 ? 1 : u < 0.79 ? 1 - smooth((u - 0.74) / 0.05) : 0;
      if (w.crane) w.crane.rotation.z = open * 1.3;
      if (u > 0.13 && !R.open) { R.open = true; Sfx.noise({ type: 'bandpass', freq: 2000, q: 3, gain: 0.22, dur: 0.05 }); }
      if (u > 0.22 && !R.ej) { R.ej = true; this.ejectCases(vm, F); if (w.rounds) w.rounds.visible = false; Sfx.noise({ type: 'highpass', freq: 3000, gain: 0.18, dur: 0.12 }); }
      if (vm.spare) vm.spare.visible = u > 0.36 && u < 0.64;
      if (u > 0.64 && !R.ld) { R.ld = true; if (w.rounds) w.rounds.visible = true; Sfx.noise({ type: 'bandpass', freq: 1600, q: 3, gain: 0.25, dur: 0.05 }); }
      if (u > 0.79 && !R.cl) { R.cl = true; Sfx.noise({ type: 'bandpass', freq: 1200, q: 2, gain: 0.32, dur: 0.06 }); }
    }
  },
  endReload(vm, F) {
    const w = vm.w;
    if (vm.lArm) vm.lArm.rotation.set(0, 0, 0);
    if (w.mag && w.mag.userData.p0) { w.mag.position.copy(w.mag.userData.p0); w.mag.visible = true; }
    if (w.crane) w.crane.rotation.z = 0;
    if (w.rounds) w.rounds.visible = true;
    if (vm.spare) vm.spare.visible = false;
    if (F.rl && F.rl.empty && F.locked) { F.locked = false; F.slideT = 0.016; }
    F.chT = 0;
    F.rl = null;
  },
  // the empty mag falls out of view, tumbling
  dropMag(vm, F) {
    const w = vm.w; if (!w.mag) return;
    const m = w.mag.clone(true); vm.holder.add(m);
    m.position.copy(w.mag.position); m.quaternion.copy(w.mag.quaternion);
    F.drops.push({ o: m, v: V3(rand(-0.1, 0.05), -0.25, rand(-0.05, 0.05)), w: V3(rand(-6, 6), 0, rand(-4, 4)), t: 0 });
  },
  ejectCases(vm, F) {
    const M = gun2Mats(), base = vm.w.cyl ? vm.w.cyl.getWorldPosition(V3()) : null; if (!base) return;
    const local = vm.holder.worldToLocal(base.clone());
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU, c = mesh(new THREE.CylinderGeometry(0.0046, 0.0046, 0.03, 10), M.gBrass, vm.holder, local.x + Math.cos(a) * 0.012, local.y + Math.sin(a) * 0.012, local.z + 0.02);
      c.rotation.x = Math.PI / 2; c.castShadow = false;
      F.drops.push({ o: c, v: V3(rand(-0.06, 0.06), rand(-0.05, 0.08), rand(0.25, 0.4)), w: V3(rand(-10, 10), rand(-10, 10), 0), t: 0 });
    }
  },
  drops(vm, F, dt) {
    for (let i = F.drops.length - 1; i >= 0; i--) {
      const d = F.drops[i]; d.t += dt; d.v.y -= 1.6 * dt;
      d.o.position.addScaledVector(d.v, dt); d.o.rotation.x += d.w.x * dt; d.o.rotation.y += d.w.y * dt; d.o.rotation.z += d.w.z * dt;
      if (d.t > 0.7) { if (d.o.parent) d.o.parent.remove(d.o); F.drops.splice(i, 1); }
    }
  }
};

/* ---------------- wiring ---------------- */
{
  const fire0 = Player.fire;
  Player.fire = function () {
    const g = this.gun, before = g ? g.mag : 0;
    const r = fire0.apply(this, arguments);
    if (g && this.vm && g.mag < before) {
      GunFX.kick(this.vm, g.def, this.ads || 0);
      if (g.mag <= 0 && this.vm.w.lockable) GunFX.st(this.vm).locked = true;
    }
    return r;
  };
  const uw0 = Player.updateWeapon;
  Player.updateWeapon = function (dt) {
    const r = uw0.apply(this, arguments);
    try { GunFX.post(dt); } catch (e) { if (!GunFX._warned) { GunFX._warned = true; console.warn('GunFX', e); } }
    return r;
  };
  // handgun reloads make their own sounds as the parts move
  const rl0 = Player.reload;
  Player.reload = function () {
    const vm = this.vm;
    if (vm && (vm.kind === 'mag' || vm.kind === 'rev')) { const s0 = Sfx.reload; Sfx.reload = () => { }; try { return rl0.apply(this, arguments); } finally { Sfx.reload = s0; } }
    return rl0.apply(this, arguments);
  };
}
