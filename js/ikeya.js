'use strict';
/* =====================================================================
   ikeya.js: IKEYA, the huge blue flat-pack store in the airport yard.
     94 x 60 m, 11 m tall, the name in giant yellow letters on three sides
     and on a pylon by the road. Inside: self-checkout by the doors, a cafe
     (meatball plates, hot dogs), the marketplace bins (mugs, plates, glasses,
     candles, cushions, frames, lamps, storage boxes, plush whales), the
     self-serve warehouse racks full of flat-pack boxes, and six showroom
     rooms. Yellow arrows on the floor lead the way round.
     Nearly everything that isn't fixed down can be picked up and thrown:
     chairs, stools, side tables, lamps, fig trees, boxes, the lot.
     Pay at a self-checkout, or walk out with it.
   ===================================================================== */
const IKEYA_RECT = [-258, -46, -164, 14];

const Ikeya = {
  S: null,
  sign(word, w, h, o = {}) {
    return Tex.make(w, h, (g, W, H) => {
      g.clearRect(0, 0, W, H);
      if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); }
      const fs = o.fs || H * 0.78;
      g.font = `900 ${fs}px 'Nunito', 'Arial Black', Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (o.spread) { try { g.letterSpacing = o.spread + 'px'; } catch (e) { } }
      g.lineJoin = 'round';
      if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = fs * 0.14; g.strokeText(word, W / 2, H / 2 + fs * 0.04); }
      g.fillStyle = o.color || '#ffd21f'; g.fillText(word, W / 2, H / 2 + fs * 0.04);
    }, { repeat: false });
  },
  build(W) {
    const SL = OAHU.SLAB, B = new Batch(W), M = W.M || {};
    const [X0, Z0, X1, Z1] = IKEYA_RECT, Wd = X1 - X0, Dp = Z1 - Z0, H = 11;
    const X = u => X0 + u, Z = v => Z1 - v;
    const std = (c, r = 0.8, m = 0, o) => MAT.std(c, r, m, o);
    const mt = {
      blue: std('#1f56b8', 0.75), yellow: std('#ffd21f', 0.6, 0, { emissive: '#ffd21f', emissiveIntensity: 0.12 }), white: std('#efeeea', 0.85), grey: std('#b9bab6', 0.9),
      floor: std('#c9c8c2', 0.55), dark: std('#2a2c30', 0.7), wood: std('#d9b98a', 0.7), woodD: std('#8a6640', 0.7), steel: std('#c4c9cf', 0.35, 0.6),
      orange: std('#ff7a1a', 0.6), rackB: std('#1d55b5', 0.6, 0.2), cardboard: std('#c29a68', 0.95), glassD: M.dglass || std('#20303a', 0.1, 0.4),
      lamp: new THREE.MeshStandardMaterial({ color: '#fffdf2', emissive: '#fff6dc', emissiveIntensity: 1.1 }),
      screen: new THREE.MeshStandardMaterial({ color: '#163a6a', emissive: '#3fa9ff', emissiveIntensity: 0.9 }),
      sofaA: std('#7a8a95', 0.95), sofaB: std('#c0392b', 0.95), sofaC: std('#e8dcc4', 0.95), bed: std('#f2efe8', 0.95), duvet: std('#7fa0c8', 0.95),
      rugA: std('#c0392b', 0.95), rugB: std('#e8b21a', 0.95), rugC: std('#7a9a5a', 0.95), tile: std('#e6e3da', 0.5), plantM: std('#3f8a3a', 0.9)
    };
    const bx = (mat, u0, v0, u1, v1, yb, h, op = {}) => B.box(mat, Math.abs(u1 - u0), h, Math.abs(v1 - v0), X((u0 + u1) / 2), SL + yb, Z((v0 + v1) / 2), op);
    const flat = (mat, u0, v0, u1, v1, yb, tile = 4) => B.plane(mat, X(Math.min(u0, u1)), Z(Math.max(v0, v1)), X(Math.max(u0, u1)), Z(Math.min(v0, v1)), SL + yb, tile);
    // a picture on a wall: faces +v (toward the front) unless back
    const pic = (mat, u, v, yc, w, h, faceV = 1) => { const g = new THREE.PlaneGeometry(w, h); if (faceV > 0) g.rotateY(0); else g.rotateY(Math.PI); g.translate(X(u), SL + yc, Z(v)); B.geo(mat, g, { cast: false }); };
    const sideU = (mat, u, v, yc, w, h, faceU = 1) => { const g = new THREE.PlaneGeometry(w, h); g.rotateY(faceU > 0 ? Math.PI / 2 : -Math.PI / 2); g.translate(X(u), SL + yc, Z(v)); B.geo(mat, g, { cast: false }); };
    const goods = [], solidIds = new Set(['chair', 'stool', 'sidetable', 'sidetableK', 'sidetableW', 'plant2', 'flatpack', 'flatpackS', 'cart']);
    const zone = name => { const a = []; a.zone = name; goods.push(a); return a; };
    const put = (a, id, u, v, yb, yaw = 0) => a.push({ id, x: X(u), y: SL + yb, z: Z(v), yaw, shop: this.S });

    /* the store as a "shop": what's inside, and the checkout */
    const S = this.S = { id: 'ikeya', name: 'IKEYA', kind: 'ikeya', clerk: null, inside: { x0: X0 + 0.4, x1: X1 - 0.4, z0: Z0 + 0.4, z1: Z1 + 0.2 }, center: V3((X0 + X1) / 2, SL, (Z0 + Z1) / 2) };
    W.ikeya = S;
    W.map.blds.push([X0, Z0, X1, Z1]);

    /* ---------- shell ---------- */
    B.box(mt.floor, Wd, SL, Dp, (X0 + X1) / 2, 0, (Z0 + Z1) / 2, { col: true, uv: [6, 6] });
    const T = 0.45, door0 = 40, door1 = 54, DH = 4.8;
    const wallU = (u0, u1, v, y0, y1) => { bx(mt.blue, u0, v - 0.05, u1, v + T, y0, y1 - y0, { col: true, uv: [6, 6] }); bx(mt.white, u0 + (u0 < 1 ? T : 0), v + T, u1 - (u1 > Wd - 1 ? T : 0), v + T + 0.04, y0, y1 - y0, { cast: false }); };
    wallU(0, door0, 0, 0, H); wallU(door1, Wd, 0, 0, H); wallU(door0, door1, 0, DH, H);
    bx(mt.blue, 0, Dp - T, Wd, Dp + 0.05, 0, H, { col: true, uv: [6, 6] }); bx(mt.white, T, Dp - T - 0.04, Wd - T, Dp - T, 0, H, { cast: false });
    for (const [u0, u1, iu] of [[-0.05, T, T + 0.04], [Wd - T, Wd + 0.05, Wd - T - 0.04]]) { bx(mt.blue, u0, 0, u1, Dp, 0, H, { col: true, uv: [6, 6] }); bx(mt.white, Math.min(iu, u0 < 0 ? T : Wd - T), T, Math.max(iu, u0 < 0 ? T : Wd - T), Dp - T, 0, H, { cast: false }); }
    // the yellow band round the top, the roof
    for (const [u0, v0, u1, v1] of [[-0.1, -0.12, Wd + 0.1, -0.05], [-0.1, Dp + 0.05, Wd + 0.1, Dp + 0.12], [-0.12, 0, -0.05, Dp], [Wd + 0.05, 0, Wd + 0.12, Dp]]) bx(mt.yellow, u0, v0, u1, v1, H - 1.3, 0.75, { cast: false });
    B.box(M.roof || mt.grey, Wd + 0.4, 0.45, Dp + 0.4, (X0 + X1) / 2, SL + H, (Z0 + Z1) / 2, { uv: [8, 8] });
    for (let u = 8; u < Wd - 4; u += 16) for (let v = 8; v < Dp - 4; v += 14) { bx(mt.grey, u - 1.4, v - 1.4, u + 1.4, v + 1.4, H + 0.45, 1.1); bx(mt.steel, u - 0.9, v - 0.9, u + 0.9, v + 0.9, H + 1.55, 0.25); }
    // ceiling: dark, with trusses and long light panels
    B.plane(mt.dark, X0, Z0, X1, Z1, SL + H - 0.62, 8, { down: true });
    for (let v = 3; v < Dp; v += 6) bx(mt.dark, 0.5, v - 0.12, Wd - 0.5, v + 0.12, H - 1.6, 1.0, { cast: false });
    for (let u = 6; u < Wd - 2; u += 8) for (let v = 6; v < Dp - 2; v += 6) bx(mt.lamp, u - 1.8, v + 1.2, u + 1.8, v + 1.6, H - 1.68, 0.06, { cast: false });
    // the entrance: glass either side of the opening, a canopy, IN over the doors
    bx(mt.yellow, door0 - 2, -3.2, door1 + 2, 0, DH + 0.15, 0.35, { cast: false });
    for (const u of [door0 - 1.6, door1 + 1.6]) bx(mt.steel, u - 0.12, -3.0, u + 0.12, -2.76, 0, DH + 0.15);
    for (const [u0, u1] of [[door0 - 9, door0 - 1], [door1 + 1, door1 + 9]]) pic(mt.glassD, (u0 + u1) / 2, -0.07, 2.2, u1 - u0, 3.6, 1);
    // windows along the cafe front
    for (let u = 4; u < 32; u += 7) pic(mt.glassD, u + 2.5, -0.07, 2.4, 5.2, 2.6, 1);
    /* ---------- the name, three times over, and on a pylon ---------- */
    const bigTex = this.sign('IKEYA', 2048, 512, { stroke: '#123a85', spread: 12 });
    const bigMat = new THREE.MeshStandardMaterial({ map: bigTex, transparent: true, alphaTest: 0.35, emissive: '#ffd21f', emissiveMap: bigTex, emissiveIntensity: 0.35, roughness: 0.5 });
    const face = (w, h, x, y, z, ry) => { const g = new THREE.PlaneGeometry(w, h); g.rotateY(ry); g.translate(x, y, z); B.geo(bigMat, g, { cast: false }); };
    face(40, 10, X(47), SL + 7.4, Z(-0.09), 0);
    face(30, 7.5, X(-0.14), SL + 6.6, Z(Dp / 2), -Math.PI / 2);
    face(30, 7.5, X(Wd + 0.14), SL + 6.6, Z(Dp / 2), Math.PI / 2);
    face(40, 10, X(47), SL + 7.4, Z(Dp + 0.14), Math.PI);
    // the pylon by the road
    const px = X1 - 3.5, pz = Z1 + 5.2;
    B.cyl(mt.steel, 0.35, 0.45, 13, px, SL, pz, 12); B.box(mt.steel, 0.9, 13, 0.9, px, SL, pz, { col: true }).computeBoundingBox();
    B.box(mt.blue, 7.4, 2.8, 0.7, px, SL + 13, pz); B.box(mt.yellow, 7.6, 0.25, 0.75, px, SL + 12.9, pz); B.box(mt.yellow, 7.6, 0.25, 0.75, px, SL + 15.75, pz);
    face(6.8, 1.9, px, SL + 14.4, pz + 0.37, 0); face(6.8, 1.9, px, SL + 14.4, pz - 0.37, Math.PI);
    // a cart corral on the forecourt
    for (const s of [-1, 1]) B.box(mt.steel, 9, 0.9, 0.08, X(door0 - 16), SL, Z1 + 4.5 + s * 0.7, { col: true });
    B.box(mt.steel, 0.08, 0.9, 1.4, X(door0 - 11.5), SL, Z1 + 4.5, { col: true });
    const cartsOut = zone('carts');
    for (let k = 0; k < 9; k++) cartsOut.push({ id: 'cart', x: X(door0 - 19.5) + k * 0.4, y: SL, z: Z1 + 4.5, yaw: -Math.PI / 2, shop: null });
    for (let k = 0; k < 4; k++) cartsOut.push({ id: 'cart', x: X(door1 + 5) + k * 0.4, y: SL, z: Z1 + 2.2, yaw: Math.PI / 2, shop: null });
    for (const u of [door0 - 4, door1 + 4]) cartsOut.push({ id: 'planter', x: X(u), y: SL, z: Z1 + 1.6, yaw: 0, shop: null });

    /* ---------- hanging signs ---------- */
    const hang = (word, u, v, w = 9, faceBack = false) => {
      const t = this.sign(word, 1024, 192, { bg: '#1f56b8', color: '#ffd21f', fs: 120 });
      const m = new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 });
      for (const ry of [0, Math.PI]) { const g = new THREE.PlaneGeometry(w, w * 0.1875); g.rotateY(ry); g.translate(X(u), SL + 6.6, Z(v) + (ry ? -0.01 : 0.01)); B.geo(m, g, { cast: false }); }
      for (const s of [-1, 1]) bx(mt.steel, u + s * w * 0.4 - 0.02, v - 0.02, u + s * w * 0.4 + 0.02, v + 0.02, 6.6 + w * 0.094, H - 0.6 - (6.6 + w * 0.094));
    };
    hang('SELF CHECKOUT', 20, 9.5, 11); hang('CAFE', 15, 14, 7); hang('MARKETPLACE', 48, 11.5, 12); hang('SELF SERVE', 78, 6, 11); hang('SHOWROOM', 47, 33, 11);
    /* ---------- the yellow arrows on the floor ---------- */
    const arrowTex = Tex.make(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(64, 8); g.lineTo(116, 64); g.lineTo(82, 64); g.lineTo(82, 120); g.lineTo(46, 120); g.lineTo(46, 64); g.lineTo(12, 64); g.closePath(); g.fill(); }, { repeat: false });
    const arrowMat = new THREE.MeshStandardMaterial({ map: arrowTex, transparent: true, alphaTest: 0.4, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
    const arrow = (u, v, du, dv) => { const g = new THREE.PlaneGeometry(1.1, 1.1); g.rotateX(-Math.PI / 2); g.rotateY(Math.atan2(-du, dv)); g.translate(X(u), SL + 0.012, Z(v)); B.geo(arrowMat, g, { cast: false }); };
    for (let v = 4; v <= 32; v += 4) arrow(47, v, 0, 1);
    for (let u = 51; u <= 89; u += 4) arrow(u, 34.5, 1, 0);
    for (let u = 43; u >= 5; u -= 4) arrow(u, 34.5, -1, 0);
    for (let v = 31; v >= 12; v -= 4) arrow(63, v, 0, -1);
    for (let u = 59; u >= 39; u -= 4) arrow(u, 10.5, -1, 0);

    /* ---------- self checkout ---------- */
    for (let k = 0; k < 6; k++) {
      const u = 8 + k * 4.4, v = 6.2;
      bx(mt.white, u - 0.8, v - 0.4, u + 0.8, v + 0.4, 0, 0.9, { col: true }); bx(mt.steel, u - 0.84, v - 0.44, u + 0.84, v + 0.44, 0.9, 0.04);
      bx(mt.dark, u + 0.45, v - 0.1, u + 0.55, v + 0.1, 0.94, 0.7); bx(mt.dark, u + 0.2, v - 0.05, u + 0.8, v + 0.05, 1.42, 0.42); pic(mt.screen, u + 0.5, v - 0.06, 1.63, 0.52, 0.34, 1);
      bx(mt.yellow, u - 0.2, v - 0.05, u + 0.2, v + 0.05, 2.6, 0.3, { cast: false }); bx(mt.steel, u - 0.015, v - 0.015, u + 0.015, v + 0.015, 1.36, 1.24);
      W.ints.push({ id: 'ikeyaReg', x: X(u), y: SL + 1.1, z: Z(v - 0.9), r: 1.7, opt: (it, at) => this.regOpt(it, at, k) });
    }
    /* ---------- the cafe ---------- */
    bx(mt.steel, 2, 11.6, 24, 12.6, 0, 0.95, { col: true }); bx(mt.white, 2, 11.55, 24, 11.6, 0.95, 0.04, { cast: false });
    bx(mt.dark, 2, 11.6, 24, 11.8, 0.99, 0.3); for (let u = 3; u < 23.5; u += 2.2) bx(mt.lamp, u, 11.8, u + 1.6, 11.85, 1.05, 0.18, { cast: false });
    const cafe = zone('cafe');
    for (let u = 3; u < 23.5; u += 0.75) { const r = (u * 7) % 3; put(cafe, r < 1 ? 'meatballs' : r < 2 ? 'hotdog' : 'glass', u, 12.1, 0.99, Math.PI); }
    for (const u of [6, 12, 18, 24]) for (const v of [17, 21.5, 26]) {
      bx(mt.white, u - 0.55, v - 0.55, u + 0.55, v + 0.55, 0.72, 0.04, { col: true }); bx(mt.steel, u - 0.04, v - 0.04, u + 0.04, v + 0.04, 0, 0.72);
      for (const [du, dv, yaw] of [[0, -0.85, 0], [0, 0.85, Math.PI], [-0.85, 0, -Math.PI / 2], [0.85, 0, Math.PI / 2]]) put(cafe, 'chair', u + du, v + dv, 0, yaw + Math.PI);
      if ((u + v) % 3 < 1.5) put(cafe, 'meatballs', u - 0.2, v, 0.76, rand(0, 6)); else put(cafe, 'glass', u + 0.2, v - 0.1, 0.76);
    }
    /* ---------- marketplace bins ---------- */
    const binGoods = [['mug'], ['plate2', 'plate2B', 'plate2G'], ['glass'], ['candle', 'candleR', 'candleB'], ['pillow', 'pillowB', 'pillowG', 'pillowW', 'pillowP'], ['frame', 'frameW', 'frameO'],
      ['lamp', 'lampK', 'lampY'], ['bin2', 'bin2W', 'bin2G'], ['whale'], ['vase', 'vaseY'], ['pot'], ['bag'], ['stool'], ['rug', 'rugB', 'rugG'], ['sidetable', 'sidetableK', 'sidetableW']];
    const market = zone('market');
    let bi = 0;
    for (const v of [15.5, 21, 26.5]) for (const u of [36.5, 41.5, 46.5 + 4, 55.5, 60.5]) {
      if (Math.abs(u - 47) < 2.5) continue;
      const pool = binGoods[bi++ % binGoods.length], big = pool[0] === 'stool' || pool[0] === 'rug' || pool[0] === 'sidetable';
      if (big) {
        bx(mt.wood, u - 1.4, v - 1.4, u + 1.4, v + 1.4, 0, 0.12, { col: true });
        const n = pool[0] === 'rug' ? 5 : 4;
        for (let k = 0; k < n; k++) put(market, pool[k % pool.length], pool[0] === 'rug' ? u : u + (k % 2 - 0.5) * 1.3, pool[0] === 'rug' ? v - 1.0 + k * 0.5 : v + (Math.floor(k / 2) - 0.5) * 1.3, 0.12, pool[0] === 'rug' ? 0 : rand(-0.2, 0.2));
        continue;
      }
      bx(mt.white, u - 1.2, v - 1.2, u + 1.2, v + 1.2, 0, 0.72, { col: true }); bx(mt.rackB, u - 1.24, v - 1.24, u + 1.24, v + 1.24, 0.72, 0.06);
      bx(mt.yellow, u - 0.35, v - 1.27, u + 0.35, v - 1.25, 0.45, 0.22, { cast: false });
      const T0 = THINGS.get(pool[0]), step = clamp(Math.max(T0.size[0], T0.size[2]) + 0.06, 0.2, 0.8), n = Math.max(2, Math.floor(2.1 / step));
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) put(market, pool[(i + j) % pool.length], u - (n - 1) * step / 2 + i * step, v - (n - 1) * step / 2 + j * step, 0.78, rand(-0.3, 0.3));
    }
    /* ---------- self-serve warehouse ---------- */
    const wh = zone('warehouse');
    let aisle = 11;
    for (const u of [67, 73, 79, 85, 91]) {
      const v0 = 9, v1 = 31;
      for (let v = v0; v <= v1 + 0.01; v += 2.75) for (const s of [-1, 1]) bx(mt.rackB, u + s * 0.55 - 0.05, v - 0.05, u + s * 0.55 + 0.05, v + 0.05, 0, 7.2);
      bx(mt.rackB, u - 0.08, v0, u + 0.08, v1, 0, 7.2, { col: true });
      for (const y of [0.1, 2.3, 4.5, 6.7]) { for (const s of [-1, 1]) bx(mt.orange, u + s * 0.55 - 0.05, v0, u + s * 0.55 + 0.05, v1, y, 0.12); bx(mt.steel, u - 0.6, v0, u + 0.6, v1, y + 0.12, 0.03, { cast: false }); }
      for (let v = v0 + 1.0; v < v1 - 0.6; v += 1.7) {
        for (const s of [-1, 1]) {
          const id = (Math.floor(v * 3 + u) % 3) ? 'flatpack' : 'flatpackS';
          put(wh, id, u + s * 0.31, v, 0.25, 0); put(wh, id === 'flatpack' ? 'flatpackS' : 'flatpack', u + s * 0.31, v, 2.45, 0);
          bx(mt.cardboard, u + s * 0.31 - 0.28, v - 0.7, u + s * 0.31 + 0.28, v + 0.7, 4.65, 0.9);
          bx(mt.cardboard, u + s * 0.31 - 0.28, v - 0.7, u + s * 0.31 + 0.28, v + 0.7, 6.85, 0.6);
        }
      }
      const t = this.sign('AISLE ' + aisle++, 512, 128, { bg: '#ffd21f', color: '#123a85', fs: 92 });
      const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.2 });
      const g = new THREE.PlaneGeometry(1.6, 0.4); g.translate(X(u), SL + 7.7, Z(v0 - 0.1)); B.geo(m, g, { cast: false });
    }
    /* ---------- showroom: six rooms along the back wall ---------- */
    const roomV0 = 46, roomV1 = Dp - T, rw = (Wd - 4) / 6;
    for (let i = 0; i <= 6; i++) { const u = 2 + i * rw; bx(mt.white, u - 0.08, roomV0, u + 0.08, roomV1, 0, 3.3, { col: true }); }
    for (let i = 0; i < 6; i++) bx(mt.white, 2 + i * rw + 0.1, roomV0 - 0.04, 2 + (i + 1) * rw - 0.1, roomV0, 3.0, 0.3, { cast: false });
    const show = zone('show');
    const room = (i, fn) => { const u0 = 2 + i * rw + 0.3, u1 = 2 + (i + 1) * rw - 0.3, cu = (u0 + u1) / 2; fn(u0, u1, cu); };
    const sofa = (mat, cu, v, w = 2.4) => { bx(mat, cu - w / 2, v - 0.45, cu + w / 2, v + 0.45, 0, 0.45, { col: true }); bx(mat, cu - w / 2, v + 0.25, cu + w / 2, v + 0.5, 0.45, 0.45); for (const s of [-1, 1]) bx(mat, cu + s * (w / 2 - 0.12) - 0.12, v - 0.45, cu + s * (w / 2 - 0.12) + 0.12, v + 0.45, 0.45, 0.22); };
    // living room
    room(0, (u0, u1, cu) => {
      flat(mt.rugA, cu - 2.6, 49, cu + 2.6, 53.5, 0.01, 2); sofa(mt.sofaA, cu, 55.5, 3.0);
      for (const d of [-0.9, 0, 0.9]) put(show, ['pillow', 'pillowB', 'pillowW'][Math.round(d + 1)], cu + d, 55.6, 0.45, Math.PI);
      put(show, 'sidetable', cu, 51.5, 0, 0); put(show, 'candle', cu - 0.1, 51.5, 0.49); put(show, 'mug', cu + 0.15, 51.4, 0.49);
      put(show, 'plant2', u0 + 0.7, 57.5, 0); put(show, 'lampK', u1 - 0.8, 56.6, 0); put(show, 'sidetableK', u1 - 0.8, 56.6, 0);
      for (const [d, c] of [[-1.2, 'frame'], [0, 'frameO'], [1.2, 'frameW']]) put(show, c, cu + d, roomV1 - 0.06, 1.5, 0);
      bx(mt.woodD, u1 - 0.5, 48.5, u1, 52, 0, 0.5, { col: true }); put(show, 'tv', u1 - 0.25, 50.2, 0.5, -Math.PI / 2);
    });
    // bedroom
    room(1, (u0, u1, cu) => {
      flat(mt.rugC, cu - 2.4, 48.5, cu + 2.4, 52, 0.01, 2);
      bx(mt.woodD, cu - 1.0, 53.2, cu + 1.0, 57.6, 0, 0.35, { col: true }); bx(mt.bed, cu - 0.95, 53.3, cu + 0.95, 57.5, 0.35, 0.2); bx(mt.duvet, cu - 0.97, 53.25, cu + 0.97, 56.2, 0.45, 0.14);
      bx(mt.woodD, cu - 1.0, 57.5, cu + 1.0, 57.7, 0, 1.2); for (const s of [-1, 1]) put(show, 'pillowW', cu + s * 0.45, 57.0, 0.55, Math.PI);
      for (const s of [-1, 1]) { put(show, 'sidetableW', cu + s * 1.55, 57.1, 0, 0); put(show, s > 0 ? 'lamp' : 'lampY', cu + s * 1.55, 57.1, 0.49); }
      bx(mt.white, u0, 56.6, u0 + 1.4, roomV1, 0, 2.3, { col: true }); bx(mt.dark, u0 + 0.68, 56.55, u0 + 0.72, 56.6, 0.9, 0.5, { cast: false });
      put(show, 'whale', cu + 0.4, 55.0, 0.6, 0.6);
    });
    // kitchen
    room(2, (u0, u1, cu) => {
      flat(mt.tile, u0, 46.5, u1, roomV1, 0.01, 1);
      bx(mt.white, u0, roomV1 - 0.7, u1, roomV1, 0, 0.9, { col: true }); bx(mt.dark, u0, roomV1 - 0.72, u1, roomV1, 0.9, 0.05);
      bx(mt.white, u0, roomV1 - 0.4, u1, roomV1, 1.6, 0.75); for (let u = u0 + 0.6; u < u1 - 0.3; u += 0.6) bx(mt.steel, u - 0.12, roomV1 - 0.72, u + 0.12, roomV1 - 0.7, 0.75, 0.02, { cast: false });
      for (let u = u0 + 0.4; u < u1 - 0.4; u += 0.55) put(show, ['plate2', 'mug', 'glass', 'jar', 'plate2B', 'vase'][Math.round(u * 1.7) % 6], u, roomV1 - 0.35, 0.95, 0);
      bx(mt.wood, cu - 1.0, 49.8, cu + 1.0, 51.2, 0.73, 0.05, { col: true }); for (const s of [-1, 1]) for (const t of [-1, 1]) bx(mt.wood, cu + s * 0.9 - 0.03, 50.5 + t * 0.6 - 0.03, cu + s * 0.9 + 0.03, 50.5 + t * 0.6 + 0.03, 0, 0.73);
      for (const [du, dv, yaw] of [[-0.5, -1.0, 0], [0.5, -1.0, 0], [-0.5, 1.0, Math.PI], [0.5, 1.0, Math.PI]]) put(show, 'chair', cu + du, 50.5 + dv, 0, yaw + Math.PI);
      for (const d of [-0.5, 0.5]) put(show, 'plate2G', cu + d, 50.5, 0.78);
    });
    // home office
    room(3, (u0, u1, cu) => {
      flat(mt.rugB, cu - 2, 49, cu + 2, 53, 0.01, 2);
      bx(mt.white, cu - 1.2, 54.6, cu + 1.2, 55.4, 0.72, 0.04, { col: true }); for (const s of [-1, 1]) bx(mt.white, cu + s * 1.12 - 0.04, 54.6, cu + s * 1.12 + 0.04, 55.4, 0, 0.72);
      put(show, 'chair', cu, 53.8, 0, Math.PI); put(show, 'lamp', cu + 0.8, 55.0, 0.76); put(show, 'phone', cu - 0.3, 55.0, 0.76); put(show, 'mug', cu + 0.3, 54.9, 0.76);
      bx(mt.woodD, u1 - 0.45, 50, u1, 54, 0, 2.0, { col: true });
      for (const y of [0.45, 0.95, 1.45]) for (let v = 50.4; v < 53.8; v += 0.75) put(show, ['bin2', 'bin2W', 'bin2G', 'frame'][Math.round(v * 3 + y * 2) % 4], u1 - 0.65, v, y, -Math.PI / 2);
      for (let v = 50.4; v < 53.8; v += 0.75) for (const y of [0.45, 0.95, 1.45]) bx(mt.woodD, u1 - 0.95, v - 0.36, u1 - 0.45, v + 0.36, y - 0.03, 0.03);
      put(show, 'plant2', u0 + 0.7, 57.6, 0);
    });
    // kids' room
    room(4, (u0, u1, cu) => {
      flat(mt.rugB, cu - 2.2, 49, cu + 2.2, 53, 0.01, 1);
      bx(mt.wood, u0, 55, u0 + 2.1, 57.6, 0, 0.3, { col: true }); bx(mt.duvet, u0 + 0.05, 55.05, u0 + 2.05, 57.55, 0.3, 0.15);
      for (const [u, v] of [[u0, 55], [u0 + 2.1, 55], [u0, 57.6], [u0 + 2.1, 57.6]]) bx(mt.wood, u - 0.05, v - 0.05, u + 0.05, v + 0.05, 0, 2.0);
      bx(mt.wood, u0, 55, u0 + 2.1, 57.6, 1.3, 0.2); bx(mt.sofaB, u0 + 0.05, 55.05, u0 + 2.05, 57.55, 1.5, 0.12);
      for (let k = 0; k < 5; k++) put(show, k % 2 ? 'whale' : 'plushP', cu + 0.4 + (k % 3) * 0.6, 50 + Math.floor(k / 3) * 0.8, 0, rand(0, 6));
      for (let k = 0; k < 3; k++) put(show, ['bin2', 'bin2G', 'bin2W'][k], u1 - 0.4, 55 + k * 0.45, 0, -Math.PI / 2);
      put(show, 'stool', cu + 1.8, 51.5, 0);
    });
    // dining room
    room(5, (u0, u1, cu) => {
      flat(mt.rugA, cu - 2.4, 49, cu + 2.4, 55, 0.01, 2);
      bx(mt.woodD, cu - 1.5, 51.2, cu + 1.5, 52.8, 0.73, 0.06, { col: true }); for (const s of [-1, 1]) for (const t of [-1, 1]) bx(mt.woodD, cu + s * 1.4 - 0.04, 52 + t * 0.7 - 0.04, cu + s * 1.4 + 0.04, 52 + t * 0.7 + 0.04, 0, 0.73);
      for (const d of [-0.9, 0, 0.9]) for (const s of [-1, 1]) { put(show, 'chair', cu + d, 52 + s * 1.15, 0, s > 0 ? 0 : Math.PI); put(show, 'plate2', cu + d, 52 + s * 0.45, 0.79); put(show, 'glass', cu + d + 0.25, 52 + s * 0.6, 0.79); }
      for (const d of [-0.4, 0.4]) put(show, 'candleR', cu + d, 52, 0.79);
      put(show, 'plant2', u1 - 0.7, 57.5, 0); put(show, 'frameO', cu, roomV1 - 0.06, 1.6, 0);
    });
    // sofas on show along the walkway
    for (let i = 0; i < 6; i++) { const u = 8 + i * 15; sofa([mt.sofaA, mt.sofaB, mt.sofaC][i % 3], u, 40.5, 2.6); put(show, ['pillow', 'pillowP', 'pillowG'][i % 3], u - 0.6, 40.7, 0.45, Math.PI); }
    // the bag stand by the doors
    bx(mt.steel, 44.6, 3.0, 49.4, 3.4, 0, 1.0, { col: true });
    for (let k = 0; k < 7; k++) put(show, 'bag', 45.0 + k * 0.62, 3.2, 1.0, 0);

    /* all the stock */
    for (const a of goods) {
      const C = Loose.cluster(W.scene, a, { far: a.zone === 'carts' ? 140 : 70, cast: a.zone !== 'market' });
      if (!C) continue;
      C.items.forEach(it => { if (solidIds.has(it.T.id) || it.T.mass >= 8) looseSolid(W, it, 0.06); });
    }
    B.flush();
    W.locs && W.locs.push && W.locs.push({ name: 'IKEYA', x0: X0, z0: Z0, x1: X1, z1: Z1, sub: 'Flat-pack everything' });
    W.ints.push({ id: 'ikeyaInfo', x: X(47), y: SL + 1.2, z: Z(1.2), r: 2.2, opt: (it, at) => ({ id: 'ikeyaInfo', text: 'IKEYA: grab anything, pay at self checkout', dim: true }) });
  },
  regOpt(it, at, k) {
    const H = typeof Grab !== 'undefined' ? Grab.held : null, id = 'ikreg' + k;
    if (H && H.shop === this.S && H.price) return { id, text: `Self checkout: pay for the ${H.name.toLowerCase()} (${fmtMoney(H.price)})`, at, fn: () => Grab.pay(this.S) };
    if (H && !H.shop && H.price) return { id, text: 'Already paid for. Enjoy!', dim: true };
    return { id, text: 'Self checkout: bring something to pay for it', dim: true };
  }
};

{
  const base = buildOahu;
  buildOahu = function () {
    const W = base.apply(this, arguments);
    try { Ikeya.build(W); } catch (e) { console.warn('IKEYA', e); }
    return W;
  };
}
