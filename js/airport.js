'use strict';
/* =====================================================================
   airport.js: the map's new west end, Honolulu International.
     - the main terminal: check-in islands for three island airlines,
       self check-in kiosks, departures and arrivals boards, an info desk,
       a security checkpoint (queue lanes, ID podiums, X-ray belts with
       trays riding through, walk-through metal detectors that beep),
       baggage claim carousels with bags going round, a lei stand,
       and airside: four gates with seating, gate desks, jet bridges,
       duty free, a food court and a newsstand
     - the apron: airliners at the gates, belt loaders, fuel trucks,
       baggage carts, a tug train doing laps, cones and lead-in lines
     - the reef runway on reclaimed land, where a jet lands, taxis back
       and takes off again
     - the control tower, the parking lot, and the air cargo row north
       of Dillingham (cargo sheds, a fuel farm; hangars fill the rest)
     - the people (venues.js): travelers with suitcases and backpacks,
       security officers, airline agents, a cook, the lei seller
   Built from inside buildOahu (oahu.js), after the beach and sea wall.
   ===================================================================== */
const AIRLINES = [
  { name: 'PUEO AIR', code: 'PU', c: '#6b2a7e', c2: '#f2b134', logo: 'owl' },
  { name: 'MAHINA PACIFIC', code: 'MP', c: '#1d3f7a', c2: '#e8e3d0', logo: 'moon' },
  { name: 'KOA AIRWAYS', code: 'KO', c: '#127a5a', c2: '#e2b93c', logo: 'leaf' }
];
const _ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const AirportHNL = {
  X0: -560, X1: -400, Z0: 48, Z1: 100, H: 12,
  EN: [-538, -480, -425], IS: [-548, -532, -516], CZ: [58.4, 61.2, 64.0, 66.8],
  LX: [-494, -489, -484, -479], GX: [-548, -512, -448, -412], CAR: [[-436, 63], [-414, 63]], RWZ: 218,
  onLand(x, z) { return x < -340.5 && x > -604 && z > 118 && z < 242.5; },

  /* ---------- textures, all drawn here ---------- */
  floorTex() {
    return Tex.make(256, 256, (g, w, h) => {
      g.fillStyle = '#dcd7cc'; g.fillRect(0, 0, w, h);
      const r = mulberry32(77);
      for (let k = 0; k < 1400; k++) { g.fillStyle = ['#b9b2a4', '#8f8a80', '#efe9dd', '#c7bfae', '#a7b4b8', '#d9c7a8'][Math.floor(r() * 6)]; const s = 1 + r() * 2.5; g.fillRect(r() * w, r() * h, s, s); }
    });
  },
  carpetTex() {
    return Tex.make(128, 128, (g, w, h) => {
      g.fillStyle = '#2c4664'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#3d5d82'; g.lineWidth = 3;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(32 + (i % 2) * 64, 32 + Math.floor(i / 2) * 64, 18, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = '#4d7aa6'; for (let i = 0; i < 4; i++) g.fillRect(30 + (i % 2) * 64, 30 + Math.floor(i / 2) * 64, 4, 4);
    });
  },
  board(title, rows) {
    return Tex.make(1024, 576, (g, w, h) => {
      g.fillStyle = '#0b0d12'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#1d2a3a'; g.fillRect(0, 0, w, 78);
      // a little plane, drawn
      g.save(); g.translate(46, 39); g.rotate(title === 'ARRIVALS' ? 0.5 : -0.5); g.fillStyle = '#ffd21f';
      g.beginPath(); g.moveTo(22, 0); g.lineTo(-18, -3); g.lineTo(-18, 3); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(4, 0); g.lineTo(-8, -20); g.lineTo(-13, -20); g.lineTo(-6, 0); g.lineTo(-13, 20); g.lineTo(-8, 20); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-14, 0); g.lineTo(-20, -9); g.lineTo(-23, -9); g.lineTo(-20, 0); g.lineTo(-23, 9); g.lineTo(-20, 9); g.closePath(); g.fill();
      g.restore();
      g.fillStyle = '#ffd21f'; g.font = "900 44px 'Dela Gothic One', Arial, sans-serif"; g.textBaseline = 'middle'; g.fillText(title, 88, 41);
      g.font = "700 22px Arial, sans-serif"; g.fillStyle = '#8aa0b8';
      const cols = [24, 136, 296, 690, 800];
      ['TIME', 'FLIGHT', title === 'ARRIVALS' ? 'FROM' : 'TO', title === 'ARRIVALS' ? 'BELT' : 'GATE', 'REMARKS'].forEach((t, i) => g.fillText(t, cols[i], 104));
      rows.forEach((r, i) => {
        const y = 146 + i * 52;
        if (i % 2) { g.fillStyle = '#121722'; g.fillRect(0, y - 26, w, 52); }
        g.font = "700 30px 'Courier New', monospace";
        g.fillStyle = '#ffffff'; g.fillText(r[0], cols[0], y);
        g.fillStyle = '#ffd21f'; g.fillText(r[1], cols[1], y);
        g.fillStyle = '#ffffff'; g.fillText(r[2], cols[2], y);
        g.fillStyle = '#7fd0ff'; g.fillText(r[3], cols[3], y);
        g.fillStyle = r[4] === 'DELAYED' ? '#ff6b5b' : r[4] === 'BOARDING' || r[4] === 'LANDED' ? '#5be08a' : '#e8e8e8'; g.fillText(r[4], cols[4], y);
      });
    }, { repeat: false });
  },
  xrayTex() {
    return Tex.make(128, 96, (g, w, h) => {
      g.fillStyle = '#0d1f3a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#5a7fb0'; g.lineWidth = 2; g.strokeRect(14, 14, 100, 68);
      const blob = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, Math.PI * 2); g.fill(); };
      blob(40, 40, 16, 9, '#e08a2a'); blob(78, 56, 20, 8, '#3fbf6a'); blob(66, 32, 8, 8, '#3f7fe0'); blob(92, 34, 6, 12, '#e08a2a');
      g.fillStyle = '#c8d6ea'; g.fillRect(30, 60, 26, 4);
    }, { repeat: false });
  },
  winTex() {
    return Tex.make(64, 32, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = '#1a2430';
      const x = 22, y = 6, rw = 20, rh = 20, r = 7;
      g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + rw, y, x + rw, y + rh, r); g.arcTo(x + rw, y + rh, x, y + rh, r); g.arcTo(x, y + rh, x, y, r); g.arcTo(x, y, x + rw, y, r); g.closePath(); g.fill();
    });
  },
  logoTex(AL) {
    return Tex.make(256, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = AL.c2; g.strokeStyle = AL.c2; g.lineWidth = 10;
      if (AL.logo === 'owl') {
        // an owl's face: two big eyes and a beak
        g.beginPath(); g.ellipse(128, 132, 92, 84, 0, 0, Math.PI * 2); g.lineWidth = 12; g.stroke();
        for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 40, 118, 30, 0, Math.PI * 2); g.fill(); g.fillStyle = AL.c; g.beginPath(); g.arc(128 + s * 40, 118, 13, 0, Math.PI * 2); g.fill(); g.fillStyle = AL.c2; }
        g.beginPath(); g.moveTo(116, 156); g.lineTo(140, 156); g.lineTo(128, 182); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(60, 70); g.lineTo(84, 30); g.lineTo(98, 74); g.fill(); g.beginPath(); g.moveTo(196, 70); g.lineTo(172, 30); g.lineTo(158, 74); g.fill();
      } else if (AL.logo === 'moon') {
        // a crescent moon over three waves
        g.beginPath(); g.arc(128, 108, 76, 0, Math.PI * 2); g.fill();
        g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(160, 92, 66, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'source-over';
        g.lineWidth = 9;
        for (let k = 0; k < 3; k++) { g.beginPath(); for (let x = 40; x <= 216; x += 4) { const y = 196 + k * 18 + Math.sin(x * 0.07) * 6; if (x === 40) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
      } else {
        // a koa leaf, crescent shaped, with its midrib
        g.beginPath(); g.moveTo(44, 210); g.bezierCurveTo(40, 110, 120, 36, 214, 40); g.bezierCurveTo(180, 70, 110, 120, 44, 210); g.fill();
        g.strokeStyle = AL.c; g.lineWidth = 5; g.beginPath(); g.moveTo(52, 198); g.bezierCurveTo(90, 130, 140, 80, 204, 46); g.stroke();
      }
    }, { repeat: false });
  },

  /* ---------- an airliner: a list of [geometry, material] in its own frame (nose toward +z) ---------- */
  linerParts(AL) {
    const C = this._lc || (this._lc = {});
    if (C[AL.code]) return C[AL.code];
    const std = (c, r, m, o) => MAT.std(c, r, m, o);
    const body = std('#f4f4f2', 0.35, 0.2), liv = std(AL.c, 0.45, 0.2), acc = std(AL.c2, 0.45, 0.2), eng = std('#d9dbde', 0.35, 0.5), dark = std('#16181b', 0.6, 0.4);
    const metal = std('#9aa0a6', 0.45, 0.75), tire = std('#151515', 0.85), cock = std('#141a20', 0.1, 0.6);
    const winM = this._winM || (this._winM = new THREE.MeshStandardMaterial({ map: (() => { const t = this.winTex(); t.repeat.set(27, 1); return t; })(), transparent: true, alphaTest: 0.5, roughness: 0.3, metalness: 0.2 }));
    const logoM = new THREE.MeshStandardMaterial({ map: this.logoTex(AL), transparent: true, alphaTest: 0.4, roughness: 0.5 });
    const nt = Tex.label(AL.name, { size: 64, color: AL.c, pad: 8, font: "'Dela Gothic One', sans-serif" });
    const nameM = new THREE.MeshStandardMaterial({ map: nt, transparent: true, alphaTest: 0.35, roughness: 0.5 });
    const P = [];
    // fuselage: a lathe along the axis, the tail swept up
    const prof = [[0.02, -18.6], [0.45, -18.2], [0.8, -17.2], [1.3, -15.4], [1.75, -12.6], [2.0, -9.2], [2.0, 13.0], [1.95, 14.8], [1.78, 16.3], [1.5, 17.4], [1.1, 18.3], [0.6, 18.9], [0.05, 19.2]];
    const lathe = (pts, phi0 = 0, phiL = Math.PI * 2, seg = 22) => {
      const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, phi0, phiL); g.rotateX(Math.PI / 2); g.translate(0, 4.0, 0);
      const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < -9) p.setY(i, p.getY(i) + (-9 - z) * 0.085); }
      g.computeVertexNormals(); return g;
    };
    P.push([lathe(prof), body]);
    P.push([lathe(prof.filter(([, y]) => y > 15.6 && y < 17.8).map(([r, y]) => [r * 1.015, y]), Math.PI - 0.95, 1.9, 12), cock]);
    // cheatline and belly stripe, windows, the name
    for (const s of [-1, 1]) {
      P.push([new THREE.BoxGeometry(0.05, 0.34, 22).translate(s * 1.985, 3.84, 2), liv]);
      P.push([new THREE.BoxGeometry(0.05, 0.1, 22).translate(s * 1.99, 3.6, 2), acc]);
      P.push([new THREE.PlaneGeometry(24, 0.32).rotateY(s * Math.PI / 2).translate(s * 1.94, 4.55, 2), winM]);
      const nw = 7.2, ng = new THREE.PlaneGeometry(nw, nw / nt.aspect); ng.rotateY(s * Math.PI / 2); ng.rotateZ(s * 0.55); ng.translate(s * 1.73, 5.02, 6.5);
      P.push([ng, nameM]);
    }
    // wings, low and swept, a touch of dihedral
    const wingG = (pts, thick, dih, y) => { const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z))); const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.rotateZ(dih); g.translate(0, y, 0); return g; };
    for (const s of [-1, 1]) {
      P.push([wingG([[s * 1.5, 4.2], [s * 15.5, -3.0], [s * 15.5, -4.6], [s * 6.0, -5.0], [s * 1.5, -4.4]], 0.32, s * 0.06, 3.05), body]);
      P.push([new THREE.BoxGeometry(0.25, 1.1, 1.2).translate(s * 15.45, 4.35, -3.9), liv]);   // winglets
      // engine, pylon, intake and exhaust
      const ex = s * 5.6, ey = 2.05, ez = 3.2;
      P.push([new THREE.CylinderGeometry(0.95, 0.82, 3.8, 18, 1, true).rotateX(Math.PI / 2).translate(ex, ey, ez), eng]);
      P.push([new THREE.CylinderGeometry(0.97, 0.97, 0.5, 18, 1, true).rotateX(Math.PI / 2).translate(ex, ey, ez + 1.7), liv]);
      P.push([new THREE.CircleGeometry(0.9, 18).translate(ex, ey, ez + 1.6), dark]);
      P.push([new THREE.ConeGeometry(0.28, 0.55, 12).rotateX(Math.PI / 2).translate(ex, ey, ez + 1.85), metal]);
      P.push([new THREE.CircleGeometry(0.78, 18).rotateY(Math.PI).translate(ex, ey, ez - 1.85), dark]);
      P.push([new THREE.BoxGeometry(0.22, 0.85, 2.6).translate(ex, ey + 0.8, ez - 0.7), eng]);
      // tailplane
      P.push([wingG([[s * 0.8, -12.8], [s * 6.4, -16.0], [s * 6.4, -17.2], [s * 0.8, -17.6]], 0.2, s * 0.08, 4.72), body]);
    }
    // the fin, in the airline's colour, with its logo both sides
    {
      const sh = new THREE.Shape([[10.4, 5.4], [15.6, 11.6], [17.8, 11.6], [18.2, 5.4]].map(([u, v]) => new THREE.Vector2(u, v)));
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.36, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-0.18, 0, 0);
      P.push([g, liv]);
      for (const s of [-1, 1]) P.push([new THREE.PlaneGeometry(3.4, 3.4).rotateY(s * Math.PI / 2).translate(s * 0.19, 8.4, -15.4), logoM]);
    }
    // landing gear (its own group so it can fold away after take-off)
    const G = [];
    G.push([new THREE.CylinderGeometry(0.09, 0.09, 2.1, 8).translate(0, 1.5, 15.5), metal]);
    for (const s of [-1, 1]) G.push([new THREE.CylinderGeometry(0.42, 0.42, 0.26, 14).rotateZ(Math.PI / 2).translate(s * 0.2, 0.42, 15.5), tire]);
    for (const s of [-1, 1]) {
      G.push([new THREE.CylinderGeometry(0.14, 0.14, 2.4, 8).translate(s * 2.8, 1.8, -0.8), metal]);
      G.push([new THREE.BoxGeometry(0.5, 0.14, 1.6).translate(s * 2.8, 0.62, -0.8), metal]);
      for (const a of [-1, 1]) for (const b of [-1, 1]) G.push([new THREE.CylinderGeometry(0.55, 0.55, 0.3, 14).rotateZ(Math.PI / 2).translate(s * 2.8 + a * 0.33, 0.55, -0.8 + b * 0.62), tire]);
    }
    return (C[AL.code] = { P, G });
  },
  /* a parked airliner, batched into the static world (with colliders) */
  parkLiner(K, AL, x, z, yaw) {
    const { B, col } = K, L = this.linerParts(AL), m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
    for (const [g, mat] of L.P.concat(L.G)) B.geo(mat, g.clone().applyMatrix4(m), { cast: true });
    // colliders in world space (yaw is 0 or PI here, so boxes stay axis aligned)
    const fz = (a, b) => yaw ? [z - b, z - a] : [z + a, z + b];
    const box = (x0, x1, y0, y1, a, b) => { const [z0, z1] = fz(a, b); col(x + x0, y0, z0, x + x1, y1, z1); };
    box(-2, 2, 2.0, 6.1, -18.6, 19.2); box(-15.5, 15.5, 2.75, 3.5, -5.0, 4.2);
    for (const s of [-1, 1]) { box(s * 5.6 - 0.95, s * 5.6 + 0.95, 1.1, 3.0, 1.3, 5.1); box(s * 2.8 - 0.7, s * 2.8 + 0.7, 0, 2.0, -1.6, 0); }
    box(-0.2, 0.2, 5.4, 11.6, -18.2, -10.4); box(-6.4, 6.4, 4.5, 4.9, -17.6, -12.8); box(-0.5, 0.5, 0, 2.0, 15, 16);
  },
  /* the one that flies: real meshes in a group, the gear in a child group */
  liveLiner(S, AL) {
    const L = this.linerParts(AL), g = new THREE.Group(), gear = new THREE.Group();
    const byMat = (list, parent) => { const m = new Map(); for (const [geo, mat] of list) { if (!m.has(mat)) m.set(mat, []); m.get(mat).push(geo); } for (const [mat, geos] of m) { const ms = new THREE.Mesh(mergeGeos(geos.map(q => q.clone())), mat); ms.castShadow = true; ms.receiveShadow = true; parent.add(ms); } };
    byMat(L.P, g); byMat(L.G, gear); g.add(gear); g.gear = gear; S.add(g); return g;
  },

  /* ======================= BUILD ======================= */
  build(K) {
    const { W } = K;
    this.W = W; W.airport = this;
    this.ground(K);
    this.cargo(K);
    this.landside(K);
    this.terminal(K);
    this.apron(K);
    this.runway(K);
    this.people(K);
    // the reclaimed land is land: no swimming on the runway
    const sf0 = W.seaFloor;
    if (sf0) W.seaFloor = (x, z) => (this.onLand(x, z) ? null : sf0(x, z));
    K.loc('HNL · CHECK-IN', this.X0, this.Z0, -504, 76.3, { sub: 'Honolulu International' });
    K.loc('HNL · SECURITY CHECKPOINT', -504, 58, -452, 80, { sub: 'Have your ID ready' });
    K.loc('HNL · BAGGAGE CLAIM', -452, this.Z0, this.X1, 76.3, { sub: 'Arrivals' });
    K.loc('HNL · GATES A1-A4', this.X0, 76.3, this.X1, this.Z1, { sub: 'Airside' });
    K.loc('HONOLULU INTERNATIONAL', -594, 30, -344, 104, { sub: 'Departures · Arrivals' });
    K.loc('HNL · APRON', -602, 104, -340, 190, { sub: 'Airside · crew only' });
    K.loc('HNL · REEF RUNWAY', -602, 190, -340, 244, { sub: 'Runway 26' });
    K.loc('AIR CARGO ROW', -594, -158, -344, 24, { sub: 'Under the H-1' });
    K.poi(-480, 74, 'HNL TERMINAL', '#c9d8ff', 'plane');
    W.map.blds.push([this.X0, this.Z0, this.X1, this.Z1]);
  },

  /* ---------- the new land: apron, infield, sea walls, fences ---------- */
  ground(K) {
    const { B, M, std, col, fence, W } = K;
    B.plane(M.asph, -602, 123.4, -339, 244, 0, 9, { big: true });
    B.plane(M.tarmac, -598, 104, -346, 186, 0.003, 10, { big: true });
    B.plane(M.grass, -2800, 186, -341, 242, 0.004, 8, { big: true });
    // sea walls round the reclaimed land (the runway strip runs on west, past where you can go)
    B.box(M.conc, 3, 2.0, 120.6, -340.5, -1.1, 183.7, { uv: [4, 4], cast: false }); col(-342, -8, 123.4, -339, 0.9, 244);
    B.box(M.conc, 2461, 2.0, 2, -1569.5, -1.1, 243, { uv: [4, 4], big: true, cast: false }); col(-602, -8, 242, -339, 0.9, 244);
    B.box(M.conc, 2198, 2.0, 2, -1702, -1.1, 185, { uv: [4, 4], big: true, cast: false });
    // the airside fence, with a service gate off Lagoon Dr
    fence(-346, 102.5, -346, 106, 2.6, 0); fence(-346, 118, -346, 241.5, 2.6, 0);
    fence(-400, 102.5, -346, 102.5, 2.6); fence(-594, 102.5, -560, 102.5, 2.6);
    fence(-597.5, 102.5, -597.5, 241.5, 2.6, 0);
    const steel = std('#c4c9cf', 0.35, 0.6), red = std('#c0392b', 0.6), wh = std('#f2f0ea', 0.7);
    B.box(wh, 2.4, 2.6, 2.4, -349.5, 0, 121, { col: true }); B.box(M.dglass, 2.42, 1.0, 2.0, -349.5, 1.2, 121, { cast: false }); B.box(M.charcoal, 2.8, 0.2, 2.8, -349.5, 2.6, 121);
    B.box(steel, 0.4, 1.1, 0.4, -346, 0, 107);
    for (let k = 0; k < 6; k++) B.box(k % 2 ? red : wh, 0.12, 1.6, 0.12, -346, 1.0 + k * 1.6, 107, {});
    K.sign('AIRSIDE SERVICE GATE', -345.9, 3.0, 112, Math.PI / 2, 5, { bg: '#b8302a', size: 40, pad: 12 });
    K.sign('AUTHORIZED VEHICLES ONLY', -345.9, 2.2, 112, Math.PI / 2, 4.4, { bg: '#1d2a3a', size: 34, pad: 10 });
  },

  /* ---------- air cargo row: north of Dillingham, under the H-1 ---------- */
  cargo(K) {
    const { B, M, std, col, bldg, sign, fence, parkSpot } = K, SL = K.SL;
    const b = K.blocks.find(q => q.id === 'cargo');
    B.plane(M.lot, b.x0 + 1, b.z0 + 1, b.x1 - 1, b.z1 - 3, SL + 0.002, 6);
    bldg(-584, -34, -512, 12, 12.5, 'ware', '#e8e6df', { stuff: false }); sign('KOA AIR CARGO', -548, SL + 10.4, 12.2, 0, 18, { bg: '#127a5a', size: 56, pad: 22 });
    for (let k = 0; k < 6; k++) { const x = -579 + k * 11; B.box(M.charcoal, 5, 4.4, 0.2, x, SL, 12.1); B.box(M.yellowP, 5.2, 0.25, 0.4, x, SL + 4.4, 12.2); }
    bldg(-496, -40, -436, 8, 10.5, 'ware', '#d6e0e6', { stuff: false }); sign('MAHINA PACIFIC CARGO', -466, SL + 8.6, 8.2, 0, 16, { bg: '#1d3f7a', size: 52, pad: 20 });
    for (let k = 0; k < 4; k++) { const x = -488 + k * 13; B.box(M.charcoal, 6, 4.4, 0.2, x, SL, 8.1); }
    // the fuel farm: four big white tanks behind a fence
    const tankM = std('#eeeeea', 0.5, 0.3), band = std('#c0392b', 0.6);
    for (const [x, z] of [[-578, -140], [-558, -140], [-578, -118], [-558, -118]]) {
      B.cyl(tankM, 8, 8, 10, x, SL, z, 28); B.cyl(tankM, 7.6, 8, 1.2, x, SL + 10, z, 28); B.cyl(band, 8.05, 8.05, 0.5, x, SL + 7.6, z, 28, { cast: false });
      col(x - 7.2, SL, z - 7.2, x + 7.2, SL + 11.2, z + 7.2);
    }
    fence(-590, -152, -546, -152, 2.6); fence(-590, -106, -546, -106, 2.6); fence(-546, -152, -546, -106, 2.6); fence(-590, -152, -590, -106, 2.6);
    sign('HNL FUEL FARM · NO SMOKING', -568, SL + 2.0, -105.9, 0, 6, { bg: '#b8302a', size: 40, pad: 12 });
    for (let k = 0; k < 6; k++) parkSpot(-575 + k * 9, 18, Math.PI / 2, { kind: 'lot', types: ['truck', 'van'] });
    W_rings(K.W);
    function W_rings(W) {
      W.rings.push({ pts: [{ x: -592, z: 22.5 }, { x: -345.5, z: 22.5 }, { x: -345.5, z: -150 }, { x: -346.5, z: -150 }, { x: -346.5, z: 21.5 }, { x: -592, z: 21.5 }], kind: 'airind' });
      W.rings.push({ pts: [{ x: -590, z: 37.4 }, { x: -347, z: 37.4 }, { x: -347, z: 37.7 }, { x: -590, z: 37.7 }], kind: 'airport' });
    }
  },

  /* ---------- outside the terminal: curb, canopy, tower, parking ---------- */
  landside(K) {
    const { B, M, std, col, sign, palmB, parkSpot, W } = K, SL = K.SL, { X0, X1, Z0 } = this;
    const panel = std('#eef0f0', 0.35, 0.2), ocean = std('#1d6f8c', 0.5, 0.2);
    // drop-off canopy along the front
    B.box(panel, X1 - X0 + 4, 0.5, 9, (X0 + X1) / 2, SL + 6, Z0 - 4.5, { uv: [4, 4] });
    B.box(ocean, X1 - X0 + 4.2, 0.6, 0.3, (X0 + X1) / 2, SL + 5.9, Z0 - 9.1);
    for (let x = X0 + 6; x < X1 - 2; x += 16) { if (this.EN.some(e => Math.abs(e - x) < 4)) continue; B.cyl(M.chrome, 0.22, 0.22, 6, x, SL, Z0 - 8.2, 12); col(x - 0.24, SL, Z0 - 8.44, x + 0.24, SL + 6, Z0 - 7.96); }
    for (let x = X0 + 4; x < X1; x += 8) B.box(M.emCool, 0.6, 0.04, 0.6, x, SL + 5.98, Z0 - 4.5, { cast: false });
    sign('DEPARTURES', -510, SL + 6.85, Z0 - 9.3, Math.PI, 7, { color: '#ffffff', bg: '#1d2a3a', size: 48, pad: 14 });
    sign('ARRIVALS', -440, SL + 6.85, Z0 - 9.3, Math.PI, 6, { color: '#ffffff', bg: '#1d2a3a', size: 48, pad: 14 });
    // taxis and a shuttle waiting in the curb lane
    for (const [x, t, c] of [[-552, 'compact', '#e8b923'], [-545, 'compact', '#e8b923'], [-524, 'compact', '#e8b923'], [-498, 'van', '#f2f2ef'], [-458, 'compact', '#e8b923'], [-436, 'compact', '#e8b923'], [-418, 'van', '#f2f2ef']]) W.fixedCars.push({ type: t, color: c, x, z: 34.85, yaw: Math.PI / 2 });
    // palms and planters along the frontage
    for (let x = -588; x < -350; x += 12) { if (x > X0 - 3 && x < X1 + 3) continue; palmB(x, 39.5, rf(8, 10), 900 + x); }
    // the control tower
    {
      const x = -581, z = 66, sh = std('#e6e4de', 0.8), cab = std('#1d2832', 0.08, 0.7);
      B.cyl(sh, 2.6, 3.2, 36, x, SL, z, 20); col(x - 2.6, SL, z - 2.6, x + 2.6, SL + 36, z + 2.6);
      B.cyl(sh, 5.4, 3.0, 2.2, x, SL + 35, z, 8); B.cyl(cab, 5.6, 5.0, 4.2, x, SL + 37.2, z, 8); B.cyl(ocean, 6.0, 5.6, 0.8, x, SL + 41.4, z, 8); B.cyl(sh, 3.0, 4.6, 1.4, x, SL + 42.2, z, 8);
      B.cyl(M.metal, 0.12, 0.12, 6, x, SL + 43.6, z, 6); B.box(M.metal, 0.5, 0.5, 2.2, x + 1.4, SL + 44, z, {});
      sign('HNL', x, SL + 30, z - 2.75, Math.PI, 3.2, { color: '#1d2a3a', size: 90, pad: 6 });
      B.box(panel, 10, 4, 8, x, SL, z + 8, { col: true });
    }
    // the parking lot east of the terminal
    B.plane(M.lot, -396, 42, -348, 100, SL + 0.003, 6);
    for (let k = 0; k < 9; k++) { parkSpot(-392 + k * 4.6, 56, 0, { kind: 'lot', types: ['compact', 'suv', 'compact'] }); parkSpot(-392 + k * 4.6, 80, Math.PI, { kind: 'lot', types: ['compact', 'suv', 'van'] }); }
    for (let k = 0; k <= 9; k++) for (const zc of [56, 80]) K.mk(-394.3 + k * 4.6, zc - 2.5, -394.3 + k * 4.6, zc + 2.5, M.mark, SL + 0.008);
    B.box(std('#1d6f8c', 0.5), 1.0, 5, 0.6, -350, SL, 44, { col: true }); sign('P', -350, SL + 4.2, 43.68, Math.PI, 0.9, { color: '#ffffff', size: 90, pad: 4 });
    sign('PUBLIC PARKING', -372, SL + 2.4, 41.8, Math.PI, 5, { bg: '#1d6f8c', size: 40, pad: 12 });
    B.box(std('#1d6f8c', 0.5), 0.2, 2.2, 0.2, -372, SL, 42, {});
    function rf(a, b) { return a + Math.random() * (b - a); }
  },

  /* ======================= THE TERMINAL ======================= */
  terminal(K) {
    const { B, M, std, col, sign, wall, glassPane, W } = K, S = W.scene, y0 = K.SL;
    const { X0, X1, Z0, Z1, H, EN, IS, CZ, LX, GX, CAR } = this, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
    const off = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
    const T = {
      panel: std('#eef0f0', 0.35, 0.2), ocean: std('#1d6f8c', 0.5, 0.2), floor: std('#bdb8ae', 0.62, 0.02, Object.assign({ map: this.floorTex() }, off)),
      carpet: std('#ffffff', 0.95, 0, Object.assign({ map: this.carpetTex() }, off)), ceil: std('#f2f1ec', 0.9, 0, { emissive: '#e6e4dc', emissiveIntensity: 0.5 }), steel: std('#c4c9cf', 0.35, 0.6),
      counter: std('#f2f0ea', 0.5), top: std('#3a3d42', 0.35, 0.3), belt: std('#18191b', 0.8), wood: std('#a87a4a', 0.6), seat: std('#2a3442', 0.6), seatB: std('#1d6f8c', 0.6),
      xray: std('#e8e8e4', 0.45, 0.2), navy: std('#1d2a3a', 0.6), tray: std('#6b7078', 0.6), yellow: std('#ffd21f', 0.6), red: std('#c0392b', 0.6), black: std('#0c0d0f', 0.9)
    };
    const segs = (a0, a1, gaps) => { const out = []; let s = a0; for (const [g0, g1] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (g0 > s) out.push([s, g0]); s = Math.max(s, g1); } if (a1 > s) out.push([s, a1]); return out; };
    const hang = (text, x, z, w, o = {}) => { for (const ry of [0, Math.PI]) sign(text, x, y0 + (o.y || 4.6), z + (ry ? -0.03 : 0.03), ry, w, Object.assign({ bg: '#1d2a3a', color: '#ffd21f', size: 48, pad: 14 }, o)); B.box(T.steel, 0.04, H - (o.y || 4.6) - 0.8, 0.04, x - w * 0.4, y0 + (o.y || 4.6) + 0.5, z); B.box(T.steel, 0.04, H - (o.y || 4.6) - 0.8, 0.04, x + w * 0.4, y0 + (o.y || 4.6) + 0.5, z); };

    /* --- shell --- */
    B.plane(T.floor, X0, Z0, X1, Z1, y0 + 0.006, 4);
    B.plane(T.ceil, X0, Z0, X1, Z1, y0 + H - 0.3, 6, { down: true });
    for (let x = X0 + 5; x < X1 - 3; x += 10) for (let z = Z0 + 4; z < Z1 - 2; z += 8) B.box(M.emCool, 4.2, 0.05, 0.5, x, y0 + H - 0.36, z, { cast: false });
    B.box(M.roof, X1 - X0 + 1.2, 1.0, Z1 - Z0 + 1.2, cx, y0 + H, cz, { uv: [8, 8] });
    B.box(T.ocean, X1 - X0 + 1.4, 1.2, 0.3, cx, y0 + H - 0.1, Z0 - 0.75); B.box(T.ocean, X1 - X0 + 1.4, 1.2, 0.3, cx, y0 + H - 0.1, Z1 + 0.75);
    // a long clerestory along the roof
    B.box(T.panel, X1 - X0 - 20, 2.2, 8, cx, y0 + H + 1.0, 74); B.box(M.dglass, X1 - X0 - 20.2, 1.4, 8.1, cx, y0 + H + 1.4, 74, { cast: false });
    wall(X0, Z0, X0, Z1, y0, y0 + H, T.panel, 0.4, { uv: [4, 4] }); wall(X1, Z0, X1, Z1, y0, y0 + H, T.panel, 0.4, { uv: [4, 4] });
    // the front: glass, three entrances with sliding doors
    const nGaps = EN.map(x => [x - 1.8, x + 1.8]);
    for (const [a, b] of segs(X0, X1, nGaps)) glassPane(a, Z0, b, Z0, y0, y0 + 7);
    wall(X0, Z0, X1, Z0, y0 + 7, y0 + H, T.panel, 0.4, { uv: [4, 4] });
    for (let x = X0 + 2.5; x < X1; x += 2.5) { if (nGaps.some(([a, b]) => x > a - 0.2 && x < b + 0.2)) continue; B.box(M.charcoal, 0.1, 7, 0.16, x, y0, Z0); }
    B.box(M.charcoal, X1 - X0, 0.1, 0.16, cx, y0 + 3.4, Z0);
    sign('HONOLULU INTERNATIONAL AIRPORT', cx, y0 + 9.6, Z0 - 0.25, Math.PI, 46, { color: '#1d2a3a', size: 64, pad: 10 });
    const doors = [];
    for (const [i, x] of EN.entries()) {
      B.box(M.charcoal, 3.8, 0.4, 0.3, x, y0 + 3.0, Z0); B.box(T.panel, 3.8, 3.6, 0.3, x, y0 + 3.4, Z0);
      sign(['CHECK-IN', 'SECURITY · GATES A1-A4', 'ARRIVALS · BAGGAGE CLAIM'][i], x, y0 + 4.9, Z0 - 0.2, Math.PI, [4, 7.6, 8][i], { color: '#ffffff', bg: '#1d6f8c', size: 44, pad: 12 });
      const pm = M.glass, ps = [];
      for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.0, 0.06), pm); m.position.set(x + s * 0.9, y0 + 1.5, Z0); m.renderOrder = 2; S.add(m); ps.push({ m, s, x0: x + s * 0.9 }); B.box(M.charcoal, 1.8, 0.08, 0.1, x + s * 0.9, y0 + 2.96, Z0); }
      doors.push({ x, ps, k: 0 });
    }
    this.doors = doors;
    // the back: glass onto the apron, solid behind the shops, a crew door
    const sGaps = [[-502, -458], [-531.2, -528.8]];
    for (const [a, b] of segs(X0, X1, sGaps)) glassPane(a, Z1, b, Z1, y0, y0 + 9);
    wall(-502, Z1, -458, Z1, y0, y0 + 9, T.panel, 0.4); wall(-531.2, Z1, -528.8, Z1, y0 + 3, y0 + 9, T.panel, 0.4); wall(X0, Z1, X1, Z1, y0 + 9, y0 + H, T.panel, 0.4);
    for (let x = X0 + 3; x < X1; x += 3) { if (sGaps.some(([a, b]) => x > a - 0.2 && x < b + 0.2)) continue; B.box(M.charcoal, 0.1, 9, 0.16, x, y0, Z1); }
    sign('APRON · CREW ONLY', -530, y0 + 3.4, Z1 - 0.25, Math.PI, 3.2, { bg: '#b8302a', size: 36, pad: 10 });
    // a few big round columns
    for (const [x, z] of [[-524, 74], [-456, 72], [-530, 85], [-430, 85]]) { B.cyl(T.panel, 0.6, 0.6, H, x, y0, z, 18); col(x - 0.6, y0, z - 0.6, x + 0.6, y0 + H, z + 0.6); }

    /* --- check-in --- */
    const AL = AIRLINES;
    for (const [i, xi] of IS.entries()) {
      const A = AL[i], aM = std(A.c, 0.5, 0.2);
      B.box(M.charcoal, 0.9, 0.42, 14, xi, y0, 63, { col: true }); B.box(T.belt, 0.8, 0.03, 14, xi, y0 + 0.42, 63, { cast: false });
      for (const s of [-1, 1]) {
        B.box(T.counter, 0.6, 1.05, 12.6, xi + s * 1.65, y0, 62.6, { col: true }); B.box(T.top, 0.72, 0.05, 12.6, xi + s * 1.65, y0 + 1.05, 62.6);
        B.box(aM, 0.04, 0.5, 12.6, xi + s * 1.97, y0 + 0.45, 62.6, { cast: false });
        for (const z of CZ) { B.box(M.dark, 0.05, 0.34, 0.48, xi + s * 1.5, y0 + 1.12, z); B.box(M.dark, 0.2, 0.06, 0.2, xi + s * 1.4, y0 + 1.1, z); B.box(T.steel, 0.5, 0.1, 0.7, xi + s * 2.45, y0, z + 1.1); }
        // the queue lane beside the counters
        this.stanchions(K, xi + s * 4.0, 56.5, xi + s * 4.0, 69.5, T);
      }
      // the airline's header over the island, and a bag drop at the back
      for (const s of [-1, 1]) B.box(T.steel, 0.12, 3.6, 0.12, xi, y0 + 0.42, 57 + (s + 1) * 6);
      B.box(aM, 1.2, 1.0, 13, xi, y0 + 4.0, 63);
      for (const s of [-1, 1]) sign(A.name, xi + s * 0.62, y0 + 4.5, 63, s * Math.PI / 2, 6.4, { color: '#ffffff', bg: A.c, size: 48, pad: 12 });
      B.box(T.panel, 2.8, 2.4, 1.0, xi, y0, 70.6, { col: true }); B.box(T.black, 0.82, 0.7, 0.05, xi, y0 + 0.42, 70.08, { cast: false });
      sign('BAG DROP', xi, y0 + 2.0, 70.07, Math.PI, 1.6, { color: '#ffffff', bg: A.c, size: 36, pad: 8 });
    }
    hang('CHECK-IN', -532, 54.2, 6);
    // self check-in kiosks
    const ks = std('#1d6f8c', 0.5), scr = new THREE.MeshStandardMaterial({ color: '#163a6a', emissive: '#3fa9ff', emissiveIntensity: 0.7 });
    for (const x of [-557, -554.6, -552.2, -526, -523.6, -521.2]) { B.box(T.counter, 0.62, 1.25, 0.46, x, y0, 52.4, { col: true }); B.box(ks, 0.64, 0.32, 0.48, x, y0 + 1.25, 52.4); B.box(scr, 0.48, 0.36, 0.04, x, y0 + 0.9, 52.16, { cast: false }); }
    // the big boards
    const dep = this.board('DEPARTURES', [['14:20', 'PU 108', 'TOKYO', 'A1', 'BOARDING'], ['14:35', 'MP 22', 'LOS ANGELES', 'A2', 'ON TIME'], ['14:50', 'KO 301', 'KAHULUI', 'A3', 'ON TIME'], ['15:05', 'PU 415', 'SEATTLE', 'A4', 'DELAYED'], ['15:30', 'MP 61', 'SYDNEY', 'A2', 'ON TIME'], ['15:45', 'KO 12', 'HILO', 'A3', 'ON TIME'], ['16:10', 'PU 220', 'SAN FRANCISCO', 'A1', 'ON TIME'], ['16:40', 'KO 88', 'LIHUE', 'A4', 'ON TIME']]);
    const arr = this.board('ARRIVALS', [['13:55', 'KO 17', 'HILO', '1', 'LANDED'], ['14:10', 'MP 31', 'AUCKLAND', '2', 'LANDED'], ['14:25', 'PU 77', 'OSAKA', '1', 'ON TIME'], ['14:40', 'KO 204', 'KONA', '2', 'ON TIME'], ['15:00', 'PU 9', 'VANCOUVER', '1', 'DELAYED'], ['15:20', 'MP 50', 'PAGO PAGO', '2', 'ON TIME'], ['15:35', 'KO 66', 'LANAI', '1', 'ON TIME'], ['16:05', 'PU 131', 'SAN DIEGO', '2', 'ON TIME']]);
    const screen = (tex, x, y, z, w, ry) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.5625), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; S.add(m);
      const along = Math.abs(Math.sin(ry)) < 0.5, d = Math.cos(ry);
      B.box(T.navy, along ? w + 0.3 : 0.2, w * 0.5625 + 0.3, along ? 0.2 : w + 0.3, x - (along ? 0 : Math.sin(ry) * 0.11), y - w * 0.28 - 0.15, z - (along ? d * 0.11 : 0));
      return m;
    };
    screen(dep, -524, y0 + 7.0, 52.7, 9, Math.PI); screen(arr, -428, y0 + 7.0, 52.7, 9, Math.PI);
    for (const x of [-524, -428]) for (const s of [-1, 1]) B.box(T.steel, 0.06, 2.4, 0.06, x + s * 3.6, y0 + 9.4, 52.8);
    // info desk
    B.cyl(T.counter, 1.6, 1.6, 1.05, -462, y0, 54.4, 20); B.cyl(T.top, 1.7, 1.7, 0.06, -462, y0 + 1.05, 54.4, 20); col(-463.6, y0, 52.8, -460.4, y0 + 1.05, 56.0);
    sign('INFORMATION', -462, y0 + 3.2, 54.4, Math.PI, 3.4, { color: '#ffffff', bg: '#2a5fa8', size: 40, pad: 10 });
    K.int({ id: 'hnlInfo', x: -462, y: y0 + 1.2, z: 52.4, r: 2.2, opt: () => ({ id: 'hnlInfo', text: 'Info desk: gates A1-A4 are past security. Baggage claim is to the right.', dim: true }) });

    /* --- security checkpoint --- */
    // the queue: a three-row serpentine
    this.stanchions(K, -499.5, 61, -476, 61, T); this.stanchions(K, -497, 64, -471.5, 64, T); this.stanchions(K, -499.5, 67, -476, 67, T);
    this.stanchions(K, -499.5, 61, -499.5, 67, T); this.stanchions(K, -471.5, 61, -471.5, 69.8, T);
    hang('SECURITY CHECKPOINT', -486.5, 70.4, 10, { y: 4.4 });
    const arches = [];
    for (const Lx of LX) {
      const ax = Lx - 0.6;
      // divest rollers, the X-ray, the pick-up rollers
      for (const [z0, z1] of [[72.5, 75.4], [77.4, 79.8]]) {
        B.box(T.steel, 0.9, 0.76, z1 - z0, Lx + 1.2, y0, (z0 + z1) / 2, { col: true });
        for (let z = z0 + 0.12; z < z1; z += 0.2) B.cyl(T.steel, 0.03, 0.03, 0.84, Lx + 1.2, y0 + 0.79, z, 8, { rz: Math.PI / 2, cast: false });
      }
      B.box(T.xray, 1.5, 1.8, 2.0, Lx + 1.2, y0, 76.4, { col: true }); B.box(T.ocean, 1.52, 0.1, 2.02, Lx + 1.2, y0 + 1.8, 76.4);
      for (const z of [75.38, 77.42]) B.box(T.black, 0.9, 0.55, 0.04, Lx + 1.2, y0 + 0.8, z, { cast: false });
      B.box(M.dark, 0.08, 1.2, 0.08, Lx + 2.2, y0, 78.4); B.box(M.dark, 0.06, 0.4, 0.55, Lx + 2.2, y0 + 1.2, 78.4);
      const xm = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), this._xm || (this._xm = new THREE.MeshBasicMaterial({ map: this.xrayTex(), toneMapped: false })));
      xm.position.set(Lx + 2.16, y0 + 1.4, 78.4); xm.rotation.y = -Math.PI / 2; S.add(xm);
      // the walk-through metal detector
      const archM = std('#d7dadd', 0.4, 0.3);
      for (const s of [-1, 1]) B.box(archM, 0.16, 2.15, 0.6, ax + s * 0.58, y0, 76.3, { col: true });
      B.box(archM, 1.32, 0.24, 0.6, ax, y0 + 2.15, 76.3);
      const lm = new THREE.MeshBasicMaterial({ color: '#3a4048', toneMapped: false });
      for (const z of [75.98, 76.62]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.03), lm); l.position.set(ax, y0 + 2.27, z); S.add(l); }
      arches.push({ x: ax, z: 76.3, lm, t: 0, pin: false, lane: Lx });
      // the ID podium, a stack of trays, the lane divider
      B.box(T.navy, 0.7, 1.15, 0.5, Lx - 1.5, y0, 71.6, { col: true }); B.box(T.top, 0.74, 0.05, 0.56, Lx - 1.5, y0 + 1.15, 71.6);
      B.box(T.tray, 0.62, 0.7, 0.46, Lx + 2.35, y0, 73.0, { col: true });
      glassPane(Lx - 1.85, 71.2, Lx - 1.85, 76.3, y0, y0 + 1.8);
      B.box(T.yellow, 0.5, 0.02, 0.5, ax, y0 + 0.012, 75.2, { cast: false });
    }
    this.arches = arches;
    // the partition between landside and airside: open only at the arches, the X-rays and the exit
    const pGaps = [[-446, -442]]; for (const Lx of LX) pGaps.push([Lx - 1.26, Lx + 0.06], [Lx + 0.45, Lx + 1.95]);
    for (const [a, b] of segs(X0, X1, pGaps)) glassPane(a, 76.3, b, 76.3, y0, y0 + 2.6);
    B.box(M.charcoal, X1 - X0, 0.08, 0.12, cx, y0 + 2.6, 76.3);
    // trays riding through the X-rays
    {
      const n = LX.length * 3, tm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 0.12, 0.45), T.tray, n), bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), n);
      const pal = ['#1d2a3a', '#b8302a', '#2a5fa8', '#3c3c42', '#c9a227', '#6a3fb5', '#e8dcc4'], col0 = new THREE.Color();
      for (let i = 0; i < n; i++) bm.setColorAt(i, col0.set(pal[i % pal.length]));
      tm.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(-486.5, y0 + 1, 76), 12); bm.geometry.boundingSphere = tm.geometry.boundingSphere.clone();
      tm.castShadow = bm.castShadow = false; S.add(tm, bm); this.trays = { tm, bm, n, t: 0 };
    }
    // the exit corridor from airside
    glassPane(-446, 76.3, -446, 81, y0, y0 + 2.6); glassPane(-442, 76.3, -442, 81, y0, y0 + 2.6);
    sign('EXIT · NO RE-ENTRY', -444, y0 + 3.0, 76.25, Math.PI, 3.6, { bg: '#b8302a', size: 36, pad: 10 });
    sign('BAGGAGE CLAIM · EXIT', -444, y0 + 3.0, 81.05, 0, 3.6, { bg: '#1d2a3a', color: '#ffd21f', size: 36, pad: 10 });
    B.box(M.charcoal, 4.1, 0.3, 0.12, -444, y0 + 2.6, 81);

    /* --- baggage claim --- */
    const stadium = (L, r) => { const s = new THREE.Shape(); s.absarc(0, L / 2, r, 0, Math.PI, false); s.absarc(0, -L / 2, r, Math.PI, Math.PI * 2, false); s.closePath(); return s; };
    const flat = (g, x, y, z) => { g.rotateX(Math.PI / 2); g.translate(x, y, z); return g; };
    this.carousels = [];
    for (const [i, [ccx, ccz]] of CAR.entries()) {
      B.geo(T.steel, flat(new THREE.ExtrudeGeometry(stadium(7, 2.25), { depth: 0.42, bevelEnabled: false, curveSegments: 10 }), ccx, y0 + 0.42, ccz));
      const ring = stadium(7, 2.15); ring.holes.push(stadium(7, 1.05)); const rg = new THREE.ShapeGeometry(ring, 10); rg.rotateX(-Math.PI / 2); rg.translate(ccx, y0 + 0.43, ccz); B.geo(T.belt, rg, { cast: false });
      B.geo(T.steel, flat(new THREE.ExtrudeGeometry(stadium(7, 1.0), { depth: 0.8, bevelEnabled: false, curveSegments: 10 }), ccx, y0 + 0.8, ccz));
      col(ccx - 2.25, y0, ccz - 5.75, ccx + 2.25, y0 + 0.45, ccz + 5.75);
      B.box(T.steel, 1.2, 2.6, 1.2, ccx, y0 + 0.8, ccz + 3.6); B.box(T.black, 0.9, 0.6, 0.05, ccx, y0 + 0.85, ccz + 2.98, { cast: false });
      hang('BAGGAGE CLAIM ' + (i + 1), ccx, ccz - 6.5, 6, { y: 4.2 });
      const n = 12, bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.55 }), n), c0 = new THREE.Color();
      const bags = []; for (let k = 0; k < n; k++) { bags.push({ s: k / n * (14 + 2 * Math.PI * 1.6), w: rand(0.42, 0.55), h: rand(0.22, 0.3), d: rand(0.6, 0.76), tilt: rand(-0.15, 0.15) }); bm.setColorAt(k, c0.set(pick(['#1d2a3a', '#b8302a', '#2a5fa8', '#3c3c42', '#c9a227', '#6a3fb5', '#127a5a', '#d8d4cc', '#e07a2a']))); }
      bm.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(ccx, y0 + 0.6, ccz), 6.5);
      bm.castShadow = false; S.add(bm); this.carousels.push({ x: ccx, z: ccz, bm, bags });
    }
    sign('ARRIVALS', -425, y0 + 5.2, 48.3, 0, 4, { color: '#ffd21f', bg: '#1d2a3a', size: 44, pad: 12 });
    // car rental counters on the east wall
    B.box(T.counter, 0.8, 1.05, 9, -402.2, y0, 70, { col: true }); B.box(T.top, 0.9, 0.05, 9, -402.2, y0 + 1.05, 70);
    [['SURF RENT-A-CAR', '#c0392b'], ['ALOHA AUTO', '#2a5fa8'], ['PALI RENTALS', '#127a5a']].forEach(([n, c], k) => sign(n, -400.25, y0 + 2.6, 67 + k * 3, -Math.PI / 2, 2.6, { bg: c, size: 34, pad: 10 }));
    // the lei stand by the arrivals door
    {
      B.box(T.wood, 2.6, 1.0, 1.1, -411, y0, 52.4, { col: true }); B.box(T.ocean, 3.0, 0.14, 1.6, -411, y0 + 2.5, 52.4);
      for (const s of [-1, 1]) B.box(T.wood, 0.08, 1.5, 0.08, -411 + s * 1.35, y0 + 1.0, 52.9);
      B.cyl(T.steel, 0.02, 0.02, 2.6, -411, y0 + 2.2, 52.0, 6, { rz: Math.PI / 2 });
      const cols = ['#ff5a8a', '#ffd21f', '#ffffff', '#ff9a3c', '#c86bff', '#ff3b5c', '#f4f4f2', '#ffb3c7'];
      cols.forEach((c, k) => { const g = new THREE.TorusGeometry(0.16, 0.035, 6, 14); g.translate(-412.1 + k * 0.32, y0 + 2.0, 52.0); B.geo(std(c, 0.9), g, { cast: false }); });
      for (let k = 0; k < 10; k++) { const g = new THREE.TorusGeometry(0.15, 0.035, 6, 14); g.rotateX(Math.PI / 2); g.translate(-412.1 + (k % 5) * 0.55, y0 + 1.04 + Math.floor(k / 5) * 0.05, 52.2 + (k % 2) * 0.2); B.geo(std(cols[k % cols.length], 0.9), g, { cast: false }); }
      sign('FRESH LEI', -411, y0 + 2.75, 51.58, Math.PI, 2.2, { color: '#ffffff', bg: '#1d6f8c', size: 40, pad: 8 });
    }

    /* --- airside: gates, shops, food --- */
    this.seats = [];
    const seatRow = (x0, z, n, g) => {
      for (let k = 0; k < n; k++) {
        const x = x0 + k * 0.62 + 0.31, m = (Math.floor(z * 3) + k) % 7 ? T.seat : T.seatB;
        B.box(m, 0.52, 0.06, 0.46, x, y0 + 0.42, z); B.box(m, 0.52, 0.5, 0.06, x, y0 + 0.5, z - 0.25);
        B.box(T.steel, 0.04, 0.2, 0.36, x - 0.31, y0 + 0.5, z);
        this.seats.push({ x, z: z - 0.06, yaw: 0, g, by: null });
      }
      B.box(T.steel, 0.04, 0.2, 0.36, x0 + n * 0.62, y0 + 0.5, z);
      B.box(T.steel, n * 0.62, 0.08, 0.08, x0 + n * 0.31, y0 + 0.32, z - 0.04);
      for (const xx of [x0 + 0.1, x0 + n * 0.62 - 0.1]) B.box(T.steel, 0.06, 0.34, 0.4, xx, y0, z);
    };
    for (const [gi, gx] of GX.entries()) {
      const g = 'g' + gi, nm = 'A' + (gi + 1), A = AL[gi % 3];
      B.plane(T.carpet, gx - 8.6, 85.4, gx + 7.6, 95.4, y0 + 0.012, 2);
      for (const z of [87, 89.6, 92.2]) for (let u = 0; u < 4; u++) seatRow(gx - 7.7 + u * 3.8, z, 5, g);
      // gate desk and its screen
      B.box(T.counter, 2.4, 1.05, 0.9, gx + 6.5, y0, 96.9, { col: true }); B.box(T.top, 2.5, 0.05, 1.0, gx + 6.5, y0 + 1.05, 96.9);
      B.box(std(A.c, 0.5), 2.42, 0.3, 0.04, gx + 6.5, y0 + 0.6, 96.43, { cast: false });
      B.box(M.dark, 0.08, 2.2, 0.08, gx + 6.5, y0, 98.4);
      sign(nm + '  ' + A.code + ' ' + ['108', '22', '301', '415'][gi] + '  ' + ['TOKYO', 'LOS ANGELES', 'KAHULUI', 'SEATTLE'][gi], gx + 6.5, y0 + 2.5, 98.35, Math.PI, 2.6, { color: '#ffd21f', bg: '#0b0d12', size: 34, pad: 10 });
      hang('GATE ' + nm, gx, 84.2, 4.2, { y: 4.4 });
      // the jet bridge door: a dark little vestibule
      const vx = gx - 6;
      wall(vx - 1.2, 97.6, vx - 1.2, Z1 - 0.2, y0, y0 + 3, T.panel, 0.15); wall(vx + 1.2, 97.6, vx + 1.2, Z1 - 0.2, y0, y0 + 3, T.panel, 0.15);
      wall(vx - 1.2, 97.6, vx - 0.6, 97.6, y0, y0 + 3, T.panel, 0.15); wall(vx + 0.6, 97.6, vx + 1.2, 97.6, y0, y0 + 3, T.panel, 0.15);
      B.box(T.panel, 1.2, 0.6, 0.15, vx, y0 + 2.4, 97.6); B.box(T.panel, 2.55, 0.15, 2.4, vx, y0 + 3, 98.8);
      B.box(T.black, 2.2, 2.95, 0.05, vx, y0, Z1 - 0.26, { cast: false }); B.plane(T.black, vx - 1.1, 97.7, vx + 1.1, Z1 - 0.3, y0 + 0.014, 2);
      sign(nm, vx, y0 + 2.7, 97.5, Math.PI, 0.9, { color: '#ffd21f', bg: '#1d2a3a', size: 60, pad: 8 });
      K.int({ id: 'hnlGate' + gi, x: vx, y: y0 + 1.2, z: 97.2, r: 1.8, opt: () => ({ id: 'hnlGate' + gi, text: `Gate ${nm}: boarding pass, please. (You don't have one.)`, dim: true }) });
    }
    // duty free
    {
      const dw = std('#24283a', 0.6);
      wall(-502, 86, -502, Z1 - 0.2, y0, y0 + 3.6, T.panel, 0.2); wall(-486, 86, -486, Z1 - 0.2, y0, y0 + 3.6, T.panel, 0.2);
      glassPane(-502, 86, -496, 86, y0, y0 + 3.0); glassPane(-492, 86, -486, 86, y0, y0 + 3.0);
      B.box(dw, 16.2, 0.8, 0.3, -494, y0 + 3.0, 86); sign('ISLAND DUTY FREE', -494, y0 + 3.4, 85.82, Math.PI, 7, { color: '#e9cf86', size: 48, pad: 8 });
      B.plane(std('#ffffff', 0.6, 0, Object.assign({ map: OT.wood() }, off)), -502, 86, -486, Z1, y0 + 0.012, 3);
      const prod = ['#c9a227', '#b8302a', '#1d3f7a', '#f2f0ea', '#127a5a', '#6a3fb5', '#e07a2a', '#2a2a2e'].map(c => std(c, 0.4, 0.1));
      for (const z of [90, 93, 96.4]) for (const [x0, x1] of [[-501, -495.6], [-492.4, -487]]) {
        B.box(T.counter, x1 - x0, 1.7, 0.5, (x0 + x1) / 2, y0, z, { col: true });
        for (const s of [-1, 1]) for (const y of [0.55, 0.95, 1.35]) for (let x = x0 + 0.25; x < x1 - 0.1; x += 0.3) {
          const k = Math.floor(x * 3.3 + y * 7 + z) & 7, tall = k % 3 === 0;
          if (tall) B.cyl(prod[k], 0.05, 0.06, 0.28, x, y0 + y, z + s * 0.3, 8, { cast: false }); else B.box(prod[k], 0.2, 0.24, 0.1, x, y0 + y, z + s * 0.3, { cast: false });
        }
      }
      B.box(T.counter, 2, 1.0, 0.8, -489, y0, 87.6, { col: true }); B.box(T.top, 2.1, 0.05, 0.9, -489, y0 + 1.0, 87.6);
    }
    // the food court
    {
      [['SAIMIN BAR', '#c0392b', -482], ['KONA COFFEE', '#6b4a2e', -474], ['PLATE LUNCH', '#127a5a', -466]].forEach(([n, c, x0]) => {
        const cm = std(c, 0.6);
        B.box(T.counter, 7, 1.05, 0.9, x0 + 3.5, y0, 96.6, { col: true }); B.box(T.top, 7.1, 0.05, 1.0, x0 + 3.5, y0 + 1.05, 96.6); B.box(cm, 7.02, 0.4, 0.04, x0 + 3.5, y0 + 0.55, 96.13, { cast: false });
        B.box(T.steel, 7, 0.95, 0.7, x0 + 3.5, y0, 99.25, { col: true }); B.box(cm, 7.2, 0.7, 1.2, x0 + 3.5, y0 + 3.2, 96.4);
        sign(n, x0 + 3.5, y0 + 3.55, 95.78, Math.PI, 4.2, { color: '#ffffff', size: 46, pad: 8 });
        sign('MENU', x0 + 3.5, y0 + 2.2, 99.78, Math.PI, 1.6, { color: '#ffd21f', bg: '#0b0d12', size: 40, pad: 8 });
        for (let k = 0; k < 3; k++) B.box(T.steel, 0.5, 0.35, 0.4, x0 + 1.5 + k * 2, y0 + 1.1, 96.8);
      });
      for (const tx of [-479, -471, -463]) for (const tz of [88.6, 92.2]) {
        B.cyl(T.counter, 0.5, 0.5, 0.04, tx, y0 + 0.74, tz, 16); B.cyl(T.steel, 0.05, 0.05, 0.74, tx, y0, tz, 8); col(tx - 0.5, y0, tz - 0.5, tx + 0.5, y0 + 0.78, tz + 0.5);
        for (const [dx, dz, yaw] of [[-0.85, 0, Math.PI / 2], [0.85, 0, -Math.PI / 2], [0, -0.85, 0], [0, 0.85, Math.PI]]) {
          const x = tx + dx, z = tz + dz, bx = -Math.sin(yaw) * 0.22, bz = -Math.cos(yaw) * 0.22;
          B.box(T.wood, 0.44, 0.05, 0.44, x, y0 + 0.44, z); B.box(T.wood, Math.abs(dx) ? 0.05 : 0.44, 0.45, Math.abs(dx) ? 0.44 : 0.05, x + bx, y0 + 0.46, z + bz); B.box(T.steel, 0.04, 0.44, 0.04, x, y0, z);
          this.seats.push({ x: x - bx * 0.3, z: z - bz * 0.3, yaw, g: 'food', by: null });
        }
      }
    }
    // newsstand and a flight screen past security
    B.box(T.counter, 4, 1.1, 1.6, -466, y0, 81.2, { col: true }); B.box(std('#c0392b', 0.6), 4.2, 0.5, 1.8, -466, y0 + 2.6, 81.2);
    for (const s of [-1, 1]) B.box(T.steel, 0.08, 1.5, 0.08, -466 + s * 1.9, y0 + 1.1, 81.2);
    for (let k = 0; k < 12; k++) B.box(std(pick(['#e8dcc4', '#c0392b', '#2a5fa8', '#ffd21f', '#127a5a', '#f4f4f2']), 0.7), 0.24, 0.32, 0.02, -467.6 + (k % 6) * 0.32, y0 + 1.15 + Math.floor(k / 6) * 0.36, 80.38, { cast: false });
    sign('ALOHA NEWS', -466, y0 + 2.85, 80.28, Math.PI, 3.2, { color: '#ffffff', size: 44, pad: 8 });
    B.box(T.navy, 0.3, 3.2, 0.3, -473, y0, 82.6, { col: true }); screen(dep, -473, y0 + 3.6, 82.44, 2.4, Math.PI);
    hang('ALL GATES A1-A4', -486.5, 82.2, 6, { y: 4.4 });
    hang('GATES A1 · A2', -526, 80.5, 5, { y: 4.4 }); hang('GATES A3 · A4', -440, 81.5, 5, { y: 4.4 });
  },
  stanchions(K, x0, z0, x1, z1, T) {
    const { B, col } = K, y0 = K.SL, L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.2)), along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    for (let k = 0; k <= n; k++) { const t = k / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t); B.cyl(T.steel, 0.035, 0.035, 0.95, x, y0, z, 8); B.cyl(T.steel, 0.16, 0.16, 0.03, x, y0, z, 12, { cast: false }); }
    B.box(this._tape || (this._tape = MAT.std('#1d3f7a', 0.6)), along ? L : 0.02, 0.06, along ? 0.02 : L, (x0 + x1) / 2, y0 + 0.84, (z0 + z1) / 2, { cast: false });
    col(Math.min(x0, x1) - 0.04, y0, Math.min(z0, z1) - 0.04, Math.max(x0, x1) + 0.04, y0 + 0.95, Math.max(z0, z1) + 0.04);
  },

  /* ======================= THE APRON ======================= */
  apron(K) {
    const { B, M, std, col, W } = K, S = W.scene, { GX } = this;
    const yel = std('#e8b923', 0.55), wh = std('#f2f0ea', 0.6), orange = std('#ff7a1a', 0.6), grey = std('#8a9096', 0.6, 0.3), corr = M.corr, dark = M.charcoal;
    // taxiway, lead-in lines, stop bars, gate numbers
    K.mk(-598, 172, -350, 172, M.yel, 0.012);
    for (const [gi, gx] of GX.entries()) {
      K.mk(gx, 113.2, gx, 172, M.yel, 0.012); K.mk(gx - 1.6, 111.4, gx + 1.6, 111.4, M.yel, 0.012);
      this.flatText(S, 'A' + (gi + 1), gx + 3.2, 118, 2.6, Math.PI, '#e2b93c');
    }
    for (const x of [-580, -380]) { K.mk(x, 172, x, 218, M.yel, 0.05); }
    // the airliners at the gates, nose in, and everything around them
    for (const [gi, gx] of GX.entries()) {
      const A = AIRLINES[gi % 3], pz = 131.3;
      this.parkLiner(K, A, gx, pz, Math.PI);
      // jet bridge from the terminal to the front door
      const bx = gx - 5.5;
      B.box(corr, 2.8, 2.8, 13.6, bx, 3.2, 106.8, { uv: [3, 3] }); col(bx - 1.4, 3.2, 100, bx + 1.4, 6.0, 113.6);
      B.box(M.dglass, 2.82, 0.6, 13.4, bx, 4.6, 106.8, { cast: false });
      B.box(grey, 5.2, 3.0, 2.8, gx - 4.3, 3.1, 115.0); col(gx - 6.9, 3.1, 113.6, gx - 1.7, 6.1, 116.4);
      B.box(M.charcoal, 0.6, 3.2, 0.6, bx, 0, 111); col(bx - 0.4, 0, 110.6, bx + 0.4, 3.2, 111.4);
      B.box(dark, 2.4, 0.6, 1.0, bx, 0, 111); for (const s of [-1, 1]) B.cyl(M.tire, 0.35, 0.35, 0.3, bx + s * 0.9, 0.35, 111, 12, { rz: Math.PI / 2 });
      // pushback tug at the nose
      B.box(yel, 2.4, 1.0, 4.2, gx, 0.35, 109.6, { col: true }); B.box(M.dglass, 1.6, 0.6, 1.2, gx, 1.35, 110.8, { cast: false });
      // belt loader at the rear hold (right side), baggage carts beside it
      B.box(yel, 1.4, 0.7, 5.6, gx + 5.4, 0.3, 139.3, { col: true });
      B.box(M.charcoal, 5.6, 0.18, 0.9, gx + 4.9, 1.95, 139.3, { rz: -0.36 });
      for (let k = 0; k < 3; k++) {
        const cz = 133 + k * 3.2;
        B.box(grey, 1.5, 0.2, 2.6, gx + 9.6, 0.5, cz); B.box(grey, 1.5, 1.4, 0.06, gx + 9.6, 0.7, cz - 1.27); B.box(grey, 1.5, 1.4, 0.06, gx + 9.6, 0.7, cz + 1.27);
        for (const s of [-1, 1]) B.cyl(M.tire, 0.2, 0.2, 0.15, gx + 9.6 + s * 0.7, 0.2, cz + 0.9, 10, { rz: Math.PI / 2 });
        for (let b = 0; b < 4; b++) B.box(std(pick(['#1d2a3a', '#b8302a', '#2a5fa8', '#3c3c42', '#c9a227', '#6a3fb5']), 0.5), 0.5, 0.3, 0.7, gx + 9.3 + (b % 2) * 0.6, 0.72 + Math.floor(b / 2) * 0.3, cz - 0.5 + (b % 2) * 0.8, {});
        col(gx + 8.85, 0, cz - 1.3, gx + 10.35, 1.4, cz + 1.3);
      }
      // fuel truck under the left wing
      B.box(wh, 2.4, 1.6, 2.2, gx - 10, 0.5, 125.6); B.box(M.dglass, 2.2, 0.7, 0.1, gx - 10, 1.3, 124.48, { cast: false });
      B.cyl(std('#d9dbde', 0.4, 0.5), 1.1, 1.1, 5.4, gx - 10, 1.6, 129.6, 16, { rx: Math.PI / 2 }); B.box(M.charcoal, 2.2, 0.5, 8, gx - 10, 0.3, 128.2);
      col(gx - 11.2, 0, 124.4, gx - 8.8, 2.7, 132.4);
      // catering truck lifted to the right front door
      B.box(wh, 2.4, 1.6, 2.4, gx + 4.8, 0.4, 112.6); B.box(dark, 2.4, 0.3, 6, gx + 4.8, 0.4, 116);
      for (const s of [-1, 1]) B.box(M.metal, 0.1, 2.6, 0.1, gx + 4.8 + s * 0.9, 0.7, 116.6);
      B.box(wh, 2.4, 2.4, 4.6, gx + 4.8, 3.2, 116.6); B.box(std(AIRLINES[(gi + 1) % 3].c, 0.5), 2.42, 0.4, 4.62, gx + 4.8, 4.6, 116.6);
      col(gx + 3.6, 0, 111.4, gx + 6.0, 5.6, 119);
      // cones
      for (const [x, z] of [[gx - 15.8, 131], [gx + 15.8, 131], [gx, 152], [gx - 2.4, 108]]) { B.cyl(orange, 0.04, 0.2, 0.6, x, 0, z, 10); B.box(orange, 0.38, 0.04, 0.38, x, 0, z); }
    }
    // a tug train doing laps of the apron
    {
      const mk = (w, h, d, c) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), c); m.position.y = h / 2 + 0.25; m.castShadow = true; g.add(m); S.add(g); return g; };
      const tug = mk(1.6, 1.0, 2.6, yel); { const cab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.0), M.dglass); cab.position.set(0, 1.7, -0.5); tug.add(cab); }
      const cars = [tug];
      for (let k = 0; k < 3; k++) {
        const c = mk(1.4, 0.2, 2.4, grey);
        for (let b = 0; b < 3; b++) { const bag = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.7), std(pick(['#1d2a3a', '#b8302a', '#2a5fa8', '#c9a227', '#6a3fb5']), 0.5)); bag.position.set((b % 2 - 0.5) * 0.6, 0.62, (b - 1) * 0.75); c.add(bag); }
        cars.push(c);
      }
      const pts = [[-590, 106], [-360, 106], [-360, 158], [-590, 158]], segL = [], total = (() => { let t = 0; for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; segL.push(Math.hypot(b[0] - a[0], b[1] - a[1])); t += segL[i]; } return t; })();
      const at = (s) => { s = ((s % total) + total) % total; for (let i = 0; i < 4; i++) { if (s <= segL[i]) { const a = pts[i], b = pts[(i + 1) % 4], t = s / segL[i]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), Math.atan2(b[0] - a[0], b[1] - a[1])]; } s -= segL[i]; } return [pts[0][0], pts[0][1], 0]; };
      let s0 = 0;
      W.updaters.push((dt) => {
        s0 += dt * 5;
        cars.forEach((c, k) => { const [x, z, yaw] = at(s0 - k * 3.2); c.position.set(x, 0, z); c.rotation.y = dampAngle(c.rotation.y, yaw, 4, dt); });
      });
    }
  },
  flatText(S, text, x, z, w, rotY, color = '#eeece4', y = 0.02) {
    const t = Tex.label(text, { size: 120, color, pad: 4, font: "'Dela Gothic One', sans-serif" });
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / t.aspect), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.35, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4 }));
    m.rotation.x = -Math.PI / 2; g.add(m); g.position.set(x, y, z); g.rotation.y = rotY; S.add(g); return g;
  },

  /* ======================= THE RUNWAY ======================= */
  runway(K) {
    const { B, M, std, W } = K, S = W.scene, RZ = this.RWZ;
    const rw = std('#6a6c6e', 0.9, 0, { map: OT.asph(), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    B.plane(rw, -2800, 200, -352, 236, 0.03, 12, { big: true });
    B.plane(rw, -590, 183, -570, 200, 0.02, 10); B.plane(rw, -390, 183, -370, 200, 0.02, 10);
    // markings: edges, centre line, threshold bars, the number
    K.mk(-2800, 201, -352, 201, M.mark, 0.06); K.mk(-2800, 235, -352, 235, M.mark, 0.06);
    for (let x = -420; x > -2780; x -= 50) K.mk(x - 30, RZ, x, RZ, M.mark, 0.06);
    for (let k = 0; k < 12; k++) { const z = 203.2 + k * 2.6 + (k >= 6 ? 3.2 : 0); if (z > 233.5) continue; B.box(M.mark, 30, 0.02, 1.6, -372, 0.06, z, { cast: false }); }
    this.flatText(S, '26', -404, RZ, 9, Math.PI / 2, '#eeece4', 0.07);
    for (const x of [-520, -560]) { B.box(M.mark, 22, 0.02, 3.5, x, 0.06, RZ - 7, { cast: false }); B.box(M.mark, 22, 0.02, 3.5, x, 0.06, RZ + 7, { cast: false }); }
    // edge lights, approach lights out over the water, a windsock
    const lw = MAT.basic('#fff6dc'), lb = MAT.basic('#4a7aff'); lw.toneMapped = false; lb.toneMapped = false;
    for (let x = -360; x > -1500; x -= 30) for (const z of [199.4, 236.6]) B.box(lw, 0.25, 0.25, 0.25, x, 0, z, { cast: false });
    for (let x = -360; x > -600; x -= 24) for (const z of [160, 184]) B.box(lb, 0.2, 0.22, 0.2, x, 0, z, { cast: false });
    for (let k = 0; k < 6; k++) { const x = -330 + k * 30; B.box(M.metal, 0.3, 4, 0.3, x, -1, RZ, {}); B.box(M.metal, 0.2, 0.2, 10, x, 3, RZ, {}); for (let j = -2; j <= 2; j++) B.box(lw, 0.3, 0.3, 0.3, x, 3.2, RZ + j * 2.2, { cast: false }); }
    B.cyl(M.metal, 0.06, 0.06, 5, -392, 0, 191, 6); const sock = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.6, 12, 1, true), std('#ff7a1a', 0.7, 0, { side: THREE.DoubleSide }));
    sock.rotation.z = -Math.PI / 2 + 0.25; sock.position.set(-390.6, 4.75, 191); S.add(sock);
    const hold = K.sign('A  26-8', -395, 1.0, 186.5, 0, 2.2, { color: '#ffffff', bg: '#b8302a', size: 44, pad: 10 }); B.box(M.charcoal, 2.4, 0.9, 0.2, -395, 0, 186.6);

    /* the jet: lands from the east, rolls out, taxis back, turns and takes off west */
    const jet = this.liveLiner(S, AIRLINES[0]); jet.visible = false;
    const W_ = -Math.PI / 2, E_ = Math.PI / 2;
    const seg = [];
    const add = (dur, a, b, ease = 'lin', o = {}) => seg.push(Object.assign({ dur, a, b, ease }, o));
    add(34, [2600, (2600 + 420) * 0.0524, RZ, W_, 0.05], [-420, 0, RZ, W_, 0.04], 'lin', { thrust: 0.5, gear: true });
    add(15, [-420, 0, RZ, W_, 0.04], [-1110, 0, RZ, W_, 0], 'out', { thrust: 0.8, gear: true });
    add(45, [-1110, 0, RZ, W_, 0], [-2500, 0, RZ, W_, 0], 'lin', { thrust: 0.15, gear: true });
    add(6, [-2500, 0, RZ, W_, 0], [-2500, 0, RZ, E_, 0], 'lin', { thrust: 0.1, gear: true, turn: true });
    add(34, [-2500, 0, RZ, E_, 0], [-1500, 0, RZ, E_, 0], 'lin', { thrust: 0.15, gear: true });
    add(70, [-1500, 0, RZ, E_, 0], [-410, 0, RZ, E_, 0], 'out', { thrust: 0.15, gear: true });
    add(10, [-410, 0, RZ, E_, 0], [-410, 0, RZ, W_ + Math.PI * 2, 0], 'io', { thrust: 0.15, gear: true, turn: true });
    add(8, [-410, 0, RZ, W_, 0], [-410, 0, RZ, W_, 0], 'lin', { thrust: 0.35, gear: true });
    add(31, [-410, 0, RZ, W_, 0], [-1560, 0, RZ, W_, 0.0], 'in', { thrust: 1, gear: true });
    add(5, [-1560, 0, RZ, W_, 0.0], [-1950, 12, RZ, W_, 0.16], 'lin', { thrust: 1, gear: true });
    add(40, [-1950, 12, RZ, W_, 0.16], [-5000, 520, RZ - 300, W_ - 0.15, 0.12], 'lin', { thrust: 0.9 });
    add(20, null, null, 'hide');
    const total = seg.reduce((a, s) => a + s.dur, 0);
    let t = 14, noiseT = 0;
    const ease = (e, k) => e === 'in' ? k * k : e === 'out' ? 1 - (1 - k) * (1 - k) : e === 'io' ? k * k * (3 - 2 * k) : k;
    W.updaters.push((dt) => {
      t = (t + dt) % total;
      let s = t, cur = null; for (const q of seg) { if (s <= q.dur) { cur = q; break; } s -= q.dur; }
      if (!cur || cur.ease === 'hide') { jet.visible = false; return; }
      const k = ease(cur.ease, clamp(s / cur.dur, 0, 1)), a = cur.a, b = cur.b;
      jet.visible = true;
      jet.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
      jet.rotation.set(0, 0, 0); jet.rotation.y = lerp(a[3], b[3], k); jet.rotateX(-lerp(a[4], b[4], k));
      jet.gear.visible = !!cur.gear;
      // the roar, when it's close
      noiseT -= dt;
      if (noiseT <= 0 && typeof Sfx !== 'undefined' && Sfx.ctx) {
        noiseT = 0.32;
        const d = R.camera.position.distanceTo(jet.position), g = clamp(1 - d / 520, 0, 1) * (0.25 + cur.thrust * 0.75);
        if (g > 0.02) Sfx.noise({ type: 'lowpass', freq: 260 + cur.thrust * 520, q: 0.6, gain: g * 0.16, dur: 0.6, attack: 0.15 });
      }
    });
    this.jet = jet;
  },

  /* ======================= MOVING PARTS AND PEOPLE ======================= */
  people(K) {
    const W = K.W, S = W.scene, y0 = K.SL, A = this;
    const { EN, IS, CZ, LX, GX, CAR } = this;
    // sliding doors, tray belts, carousels, the metal detectors, the PA
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = V3(), sc = V3();
    let paT = 30;
    W.updaters.push((dt) => {
      if (Game.mode !== OpenWorld) return;
      const P = Player.pos, near = Math.hypot(P.x + 480, P.z - 74) < 120;
      if (!near) return;
      const V = W.venues && W.venues.find(v => v.id === 'hnl'), npcs = V ? V.npcs : [];
      for (const D of A.doors) {
        let open = Math.hypot(P.x - D.x, P.z - A.Z0) < 4.2;
        if (!open) for (const e of npcs) if (Math.abs(e.pos.x - D.x) < 2.4 && Math.abs(e.pos.z - A.Z0) < 3.2) { open = true; break; }
        D.k = clamp(D.k + (open ? dt * 2.2 : -dt * 1.4), 0, 1);
        for (const p of D.ps) p.m.position.x = p.x0 + p.s * D.k * 1.7;
      }
      // trays through the X-rays
      const T = A.trays; T.t += dt;
      for (let i = 0; i < T.n; i++) {
        const lane = LX[Math.floor(i / 3)], z = 72.8 + (((T.t * 0.38) + (i % 3) * 2.3) % 7.0);
        m4.makeTranslation(lane + 1.2, y0 + 0.88, z); T.tm.setMatrixAt(i, m4);
        sc.set(0.4, 0.14, 0.3); m4.compose(v3.set(lane + 1.2, y0 + 1.0, z), q.identity(), sc); T.bm.setMatrixAt(i, m4);
      }
      T.tm.instanceMatrix.needsUpdate = true; T.bm.instanceMatrix.needsUpdate = true;
      // bags going round
      for (const C of A.carousels) {
        const Ls = 7, rb = 1.6, L = 2 * Ls + 2 * Math.PI * rb;
        C.bags.forEach((b, i) => {
          b.s = (b.s + dt * 0.45) % L; let s = b.s, x, z, yaw;
          if (s < Ls) { x = C.x + rb; z = C.z - Ls / 2 + s; yaw = 0; }
          else if ((s -= Ls) < Math.PI * rb) { const a = s / rb; x = C.x + rb * Math.cos(a); z = C.z + Ls / 2 + rb * Math.sin(a); yaw = -a; }
          else if ((s -= Math.PI * rb) < Ls) { x = C.x - rb; z = C.z + Ls / 2 - s; yaw = Math.PI; }
          else { s -= Ls; const a = s / rb + Math.PI; x = C.x + rb * Math.cos(a); z = C.z - Ls / 2 + rb * Math.sin(a); yaw = -a; }
          q.setFromEuler(e3.set(b.tilt, yaw + 0.3, 0)); sc.set(b.w, b.h, b.d);
          m4.compose(v3.set(x, y0 + 0.45 + b.h / 2, z), q, sc); C.bm.setMatrixAt(i, m4);
        });
        C.bm.instanceMatrix.needsUpdate = true;
      }
      // the metal detectors
      for (const Ar of A.arches) {
        const inP = Math.abs(P.x - Ar.x) < 0.5 && Math.abs(P.z - Ar.z) < 0.4 && P.y < y0 + 1.2;
        if (inP && !Ar.pin) A.beep(Ar, true, V);
        Ar.pin = inP;
        let any = false;
        for (const e of npcs) { if (e._venue.post) continue; if (Math.abs(e.pos.x - Ar.x) < 0.5 && Math.abs(e.pos.z - Ar.z) < 0.35) { any = true; break; } }
        if (any && !Ar.nin) A.beep(Ar, false, V);
        Ar.nin = any;
        if (Ar.t > 0) { Ar.t -= dt; if (Ar.t <= 0) Ar.lm.color.set('#3a4048'); }
      }
      // now and then, a chime and a boarding call
      const inside = P.x > A.X0 && P.x < A.X1 && P.z > A.Z0 && P.z < A.Z1;
      paT -= dt;
      if (inside && paT <= 0 && !UI.menuOpen) {
        paT = rand(55, 80);
        if (typeof Sfx !== 'undefined') { Sfx.tone({ freq: 784, type: 'sine', gain: 0.05, dur: 0.5 }); Sfx.tone({ freq: 622, type: 'sine', gain: 0.05, dur: 0.7, delay: 0.45 }); }
        UI.toast(pick(['"Flight PU 108 to Tokyo is now boarding at gate A1."', '"Please keep your belongings with you at all times."', '"Mahina Pacific flight 22 to Los Angeles: boarding begins shortly at gate A2."', '"Final call for Koa Airways flight 301 to Kahului, gate A3."', '"Pueo Air flight 415 to Seattle is delayed. We apologize for the wait."']), '', 4200);
      }
    });

    // the people
    const sideFace = s => (s > 0 ? -Math.PI / 2 : Math.PI / 2);
    const gateOf = gi => ({ gx: GX[gi], vx: GX[gi] - 6 });
    const V = VenueLife.add(W, {
      id: 'hnl', name: 'HNL Terminal', c: { x: -480, z: 74 }, r: 92, far: 165, walkers: 15, till: [180, 520], seats: this.seats,
      lines: {
        sec: ['Next in line, please.', 'Laptops out of the bag, please.', 'Liquids in the clear bag.', 'Step through, please.', 'Shoes can stay on today.', 'Keep it moving, folks.'],
        agent: ['Aloha! Where are you flying today?', 'Any bags to check?', 'Window or aisle?', 'Your gate is past security.'],
        agentB: ['Aloha! Pueo Air, how can I help?', 'Boarding starts thirty minutes before departure.'],
        agentC: ['Next guest, please!', 'Passport, please.'],
        info: ['Gates A1 to A4 are past security.', 'Baggage claim is to the right.', 'Taxis are right out front.'],
        cook: ['Saimin is hot!', 'Order up!'], shop: ['Macadamia nuts, two for one.', 'Duty free with your boarding pass.'], lei: ['Fresh lei! Plumeria, orchid, pikake.']
      },
      posts: [
        { look: 'agent', x: IS[0] + 0.95, z: CZ[1], yaw: Math.PI / 2, idle: 'type' }, { look: 'agentB', x: IS[1] - 0.95, z: CZ[2], yaw: -Math.PI / 2, idle: 'type' },
        { look: 'agentC', x: IS[2] + 0.95, z: CZ[0], yaw: Math.PI / 2, idle: 'type' }, { look: 'info', x: -462, z: 55.2, yaw: Math.PI, idle: 'type' },
        { look: 'sec', x: LX[0] - 1.5, z: 72.35, yaw: Math.PI, idle: 'back' }, { look: 'sec', x: LX[2] - 1.5, z: 72.35, yaw: Math.PI, idle: 'back' },
        ...LX.map(Lx => ({ look: 'sec', x: Lx - 1.62, z: 77.9, yaw: Math.PI, idle: 'cross' })),
        { look: 'sec', x: -440.4, z: 77.6, yaw: Math.PI, idle: 'back' },
        { look: 'agent', x: GX[0] + 6.5, z: 97.8, yaw: Math.PI, idle: 'type' }, { look: 'agentB', x: GX[2] + 6.5, z: 97.8, yaw: Math.PI, idle: 'type' },
        { look: 'shop', x: -489, z: 88.5, yaw: Math.PI, idle: 'stand' }, { look: 'cook', x: -478.5, z: 98.2, yaw: Math.PI, idle: 'stand' },
        { look: 'lei', x: -411, z: 53.3, yaw: Math.PI, idle: 'stand' }
      ],
      plan: (V, fresh) => {
        const r = Math.random();
        if (r < (fresh ? 0.45 : 0.6)) return dep(V, fresh);
        if (r < (fresh ? 0.75 : 1)) return arr(V, fresh);
        return gateIdle(V);
      }
    });
    this.venue = V;
    // departing: curb, doors, maybe check a bag, the queue, a lane, the arch, then a seat at the gate and on board
    const dep = (V, fresh) => {
      const steps = [], ent = pick([EN[0], EN[1], EN[1]]);
      let carry = Math.random() < 0.8 ? 'roll' : null, drop = -1;
      steps.push({ x: ent + rand(-10, 10), z: 40.5 }, { x: ent + rand(-1, 1), z: 46.5, r: 0.7 }, { x: ent + rand(-1, 1), z: 51.5, r: 1 });
      if (carry && Math.random() < 0.7) {
        const i = _ri(0, 2), s = pick([-1, 1]), xi = IS[i], cz = pick(CZ);
        steps.push({ x: xi + s * 3.3, z: 55.6, r: 0.8 }, { x: xi + s * 3.2, z: cz - 2.2 - rand(0, 2), wait: rand(2, 6), face: sideFace(s), sp: 0.7 });
        drop = steps.length; steps.push({ x: xi + s * 2.5, z: cz, wait: rand(5, 9), face: sideFace(s), fn: e => VenueLife.dropBag(e) });
        steps.push({ x: xi + s * 3.3, z: 55.4, r: 0.8 });
      }
      steps.push({ x: -490, z: 54.6, r: 1.2 }, { x: -474, z: 59.4, r: 0.8 });
      const qa = steps.length;
      steps.push({ x: -474, z: 62.5, sp: 0.7 }, { x: rand(-494, -480), z: 62.5, wait: rand(0, 3), sp: 0.6 }, { x: -498, z: 62.5, sp: 0.7 }, { x: -498, z: 65.5, sp: 0.7 }, { x: rand(-492, -478), z: 65.5, wait: rand(0, 3), sp: 0.6 }, { x: -474, z: 65.5, sp: 0.7 }, { x: -474, z: 68.4, sp: 0.7 });
      const Lx = pick(LX), ax = Lx - 0.6;
      steps.push({ x: ax, z: 68.6, sp: 0.8 }, { x: ax, z: 70.9, wait: rand(2, 4), face: -0.5, sp: 0.7 }, { x: ax, z: 73.7, wait: rand(2.5, 4.5), face: Math.PI / 2 }, { x: ax, z: 75.3, r: 0.3, sp: 0.7 }, { x: ax, z: 77.3, r: 0.3, sp: 0.7 }, { x: ax + 0.15, z: 79.2, wait: rand(2.5, 4), face: Math.PI / 2 });
      const air = steps.length;
      steps.push({ x: ax + 0.15, z: 83.6, r: 0.8 });
      const gi = _ri(0, 3), G = gateOf(gi);
      if (Math.random() < 0.3) {
        if (Math.random() < 0.5) steps.push({ x: -494, z: 84.6 }, { x: rand(-500, -488), z: rand(88.5, 95), wait: rand(6, 12), face: rand(-3, 3) }, { x: -494, z: 84.6 });
        else { const s = VenueLife.freeSeat(V, 'food'); if (s) { s.by = true; steps.push({ x: s.x, z: 84.6, r: 0.8 }, { x: s.x, z: s.z, wait: rand(14, 30), face: s.yaw, sit: true, seatObj: s, r: 0.5, tmax: 20 }, { x: s.x, z: 84.6, r: 0.8 }); } }
      }
      const seat = VenueLife.freeSeat(V, 'g' + gi);
      steps.push({ x: G.gx - 9, z: 83.6, r: 1 });
      const sitAt = steps.length;
      if (seat) { seat.by = true; steps.push({ x: G.gx - 9, z: seat.z + 1.0, r: 0.8 }, { x: seat.x, z: seat.z + 0.8, r: 0.5 }, { x: seat.x, z: seat.z, wait: rand(25, 80), face: 0, sit: true, seatObj: seat, r: 0.4 }, { x: seat.x, z: seat.z + 0.9, r: 0.6 }); }
      steps.push({ x: G.gx + 6.5, z: 95.7, wait: rand(1.5, 3), face: 0 }, { x: G.vx, z: 96.8, r: 0.5 }, { x: G.vx, z: 99.0, r: 0.4, gone: true });
      // on arrival the place is already busy: start partway along
      let i = 0;
      if (fresh) { const opts = [qa + _ri(0, 6), air - 1, sitAt + (seat ? 2 : 0), sitAt + (seat ? 2 : 0), drop >= 0 ? drop - 1 : qa]; i = clamp(pick(opts), 0, steps.length - 2); if (drop >= 0 && i > drop) carry = null; }
      const st = steps[i];
      return { steps, i, start: st, carry, look: 'traveler', inside: false, yaw: st.face != null ? st.face : 0, seats: steps.filter(q => q.seatObj).map(q => q.seatObj), sp: rand(0.95, 1.3), packOn: Math.random() < 0.5 };
    };
    // arriving: out of a jet bridge, through the exit, wait for the bag, out to the curb
    const arr = (V, fresh) => {
      const gi = _ri(0, 3), G = gateOf(gi), [ccx, ccz] = pick(CAR), s = pick([-1, 1]);
      const steps = [{ x: G.vx, z: 99.0 }, { x: G.vx, z: 96.4, r: 0.6 }, { x: G.gx - 9, z: 94.4, r: 1 }, { x: G.gx - 9, z: 83.6, r: 1 }, { x: -444, z: 83.6, r: 0.8 }, { x: -444, z: 80.2, r: 0.6 }, { x: -444, z: 75.0, r: 0.8 }];
      const claim = steps.length;
      steps.push({ x: ccx + s * 2.95, z: ccz + rand(-3.5, 3.5), wait: rand(8, 18), face: sideFace(s), fn: e => VenueLife.pickBag(e) });
      steps.push({ x: -425 + rand(-1, 1), z: 51.5, r: 1 }, { x: -425 + rand(-1, 1), z: 46.2, r: 0.7 }, { x: -425 + rand(-16, 16), z: 40.2, r: 1.2 }, { x: -425 + rand(-30, 30), z: 39.0, wait: rand(20, 60), face: Math.PI });
      let i = 0, carry = null;
      if (fresh) { i = pick([claim, claim, claim - 2, 3, claim + 2]); if (i > claim) carry = 'roll'; }
      const st = steps[i];
      return { steps, i, start: st, carry, look: 'traveler', inside: !fresh, yaw: Math.PI, sp: rand(1.0, 1.35), packOn: Math.random() < 0.5 };
    };
    // already waiting at a gate
    const gateIdle = (V) => {
      const gi = _ri(0, 3), G = gateOf(gi), seat = VenueLife.freeSeat(V, 'g' + gi); if (!seat) return null;
      seat.by = true;
      const steps = [{ x: seat.x, z: seat.z, wait: rand(40, 120), face: 0, sit: true, seatObj: seat }, { x: seat.x, z: seat.z + 0.9, r: 0.6 }, { x: G.gx + 6.5, z: 95.7, wait: 2, face: 0 }, { x: G.vx, z: 96.8, r: 0.5 }, { x: G.vx, z: 99.0, r: 0.4, gone: true }];
      return { steps, i: 0, start: steps[0], carry: Math.random() < 0.6 ? 'roll' : null, look: 'traveler', inside: true, yaw: 0, seats: [seat], packOn: Math.random() < 0.4 };
    };
  },
  beep(Ar, player, V) {
    const loud = player || Math.hypot(Player.pos.x - Ar.x, Player.pos.z - Ar.z) < 9;
    const officer = V && V.npcs.find(e => e._venue.post && e._venue.post.look === 'sec' && Math.abs(e.pos.x - (Ar.x - 1.0)) < 1.2 && e.pos.z > 77 && !e.dead);
    const say = (t) => { if (officer && typeof StreetLife !== 'undefined') StreetLife.say(officer, t, 'chat', 2.8); };
    if (!player) {
      Ar.lm.color.set('#38e070'); Ar.t = 1.2;
      if (loud && typeof Sfx !== 'undefined') Sfx.tone({ freq: 1320, type: 'sine', gain: 0.025, dur: 0.18 });
      return;
    }
    const armed = Player.slot === 1 && !(typeof OpenWorld !== 'undefined' && OpenWorld.car);
    const tNow = (typeof OpenWorld !== 'undefined' && OpenWorld.t) || 0;
    if (armed) {
      Ar.lm.color.set('#ff3b30'); Ar.t = 3;
      if (typeof Sfx !== 'undefined') for (let k = 0; k < 6; k++) Sfx.tone({ freq: k % 2 ? 660 : 990, type: 'square', gain: 0.05, dur: 0.16, delay: k * 0.18 });
      say(pick(['GUN! Everybody down!', 'Drop it! Drop the weapon!']));
      if (typeof OpenWorld !== 'undefined' && OpenWorld.crime) OpenWorld.crime('brandish');
      return;
    }
    // your holstered pistol sets it off; walk back and through again and they wave you on
    if (this._clearT && tNow - this._clearT < 30) {
      this._clearT = 0; Ar.lm.color.set('#38e070'); Ar.t = 1.6;
      if (typeof Sfx !== 'undefined') { Sfx.tone({ freq: 1320, type: 'sine', gain: 0.05, dur: 0.2 }); Sfx.tone({ freq: 1760, type: 'sine', gain: 0.05, dur: 0.25, delay: 0.12 }); }
      say(pick(["You're good. Aloha!", 'All clear, go ahead.', 'Okay, have a nice flight.']));
    } else {
      this._clearT = tNow; Ar.lm.color.set('#ff3b30'); Ar.t = 2;
      if (typeof Sfx !== 'undefined') for (let k = 0; k < 3; k++) Sfx.tone({ freq: 880, type: 'square', gain: 0.045, dur: 0.16, delay: k * 0.22 });
      say(pick(['Step back, please. Anything metal in your pockets?', 'Keys, phone, belt in the bin, then walk through again.', 'Beep. Back through, sir. Empty your pockets.']));
    }
  }
};

/* no swimming on the runway; the minimap gets the new land */
{
  if (typeof Sea !== 'undefined') { const sa0 = Sea.surfaceAt; Sea.surfaceAt = function (x, z) { if (AirportHNL.onLand(x, z)) return null; return sa0.call(this, x, z); }; }
  if (typeof OWHud !== 'undefined') {
    const bm0 = OWHud.buildMap;
    OWHud.buildMap = function (W) {
      bm0.apply(this, arguments);
      if (!W || !W.airport || !this.mapImg) return;
      const { cv, x0, z0, S } = this.mapImg, g = cv.getContext('2d');
      g.save(); g.setTransform(S, 0, 0, S, -x0 * S, -z0 * S);
      g.fillStyle = '#4f6b45'; g.fillRect(-1500, 185, 1161, 58);
      g.fillStyle = '#55585e'; g.fillRect(-602, 102, 263, 84);
      g.fillStyle = '#3c3e42'; g.fillRect(-1500, 200, 1148, 36);
      g.strokeStyle = '#e8e6df'; g.lineWidth = 0.8; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(-1500, 218); g.lineTo(-352, 218); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#b8b4aa'; g.fillRect(AirportHNL.X0, AirportHNL.Z0, AirportHNL.X1 - AirportHNL.X0, AirportHNL.Z1 - AirportHNL.Z0);
      g.fillStyle = '#e8e6df'; for (const gx of AirportHNL.GX) { g.fillRect(gx - 2, 112, 4, 38); g.fillRect(gx - 15.5, 127, 31, 9); }
      g.restore();
    };
  }
}
