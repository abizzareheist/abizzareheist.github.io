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
      const t = this.sign(word, 1024, 192, { bg: '#1f56b8', color: '#ffd21f', fs: Math.min(120, 1500 / word.length) });
      const m = new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 });
      for (const ry of [0, Math.PI]) { const g = new THREE.PlaneGeometry(w, w * 0.1875); g.rotateY(ry); g.translate(X(u), SL + 6.6, Z(v) + (ry ? -0.01 : 0.01)); B.geo(m, g, { cast: false }); }
      for (const s of [-1, 1]) bx(mt.steel, u + s * w * 0.4 - 0.02, v - 0.02, u + s * w * 0.4 + 0.02, v + 0.02, 6.6 + w * 0.094, H - 0.6 - (6.6 + w * 0.094));
    };
    hang('SELF CHECKOUT', 20, 9.5, 11); hang('CAFE', 15, 14, 7); hang('MARKETPLACE', 48, 11.5, 12); hang('SELF SERVE', 78, 6, 11);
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

    /* =================== upstairs: a mezzanine showroom over the back half =================== */
    const UP = 5.1, MV0 = 33, MV1 = Dp - T, SV0 = 25.35, SA = [26, 29.5], SB = [64, 66.2], upY = SL + UP, RV0 = 50.5, rsW = 7.5;
    const upFl = std('#d8d0c0', 0.7), cream = std('#f4efe4', 0.85), glassM = M.glass || new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.25, depthWrite: false });
    const ub = (mat, u0, v0, u1, v1, yb, h, op) => bx(mat, u0, v0, u1, v1, UP + yb, h, op);
    const uflat = (mat, u0, v0, u1, v1, yb = 0.008, tile = 2) => flat(mat, u0, v0, u1, v1, UP + yb, tile);
    const up = zone('upstairs'), upPut = (id, u, v, yb, yaw = 0) => put(up, id, u, v, UP + yb, yaw);
    const signMat = (word, w, h, o) => { const t = this.sign(word, w, h, o); return new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.22, roughness: 0.6 }); };
    const hangY = (word, u, v, w, y) => {
      const m = signMat(word, 1024, 192, { bg: '#1f56b8', color: '#ffd21f', fs: Math.min(120, 1500 / word.length) });
      for (const ry of [0, Math.PI]) { const g = new THREE.PlaneGeometry(w, w * 0.1875); g.rotateY(ry); g.translate(X(u), SL + y, Z(v) + (ry ? -0.01 : 0.01)); B.geo(m, g, { cast: false }); }
      for (const s of [-1, 1]) bx(mt.steel, u + s * w * 0.4 - 0.02, v - 0.02, u + s * w * 0.4 + 0.02, v + 0.02, y + w * 0.094, H - 0.6 - (y + w * 0.094));
    };
    const seats = [];
    // the slab, a blue fascia with the sign, lights underneath, columns
    bx(upFl, T, MV0, Wd - T, MV1, UP - 0.35, 0.35, { col: true, uv: [8, 8] });
    bx(mt.blue, T, MV0 - 0.1, Wd - T, MV0, UP - 0.95, 1.0, { cast: false });
    const fas = signMat('SHOWROOM UPSTAIRS', 1024, 128, { bg: '#1f56b8', color: '#ffd21f', fs: 80 });
    for (const u of [12, 47, 82]) pic(fas, u, MV0 - 0.12, UP - 0.45, 7.2, 0.9, 1);
    for (let u = 6; u < Wd - 2; u += 8) for (let v = 36.5; v < Dp - 1; v += 6) bx(mt.lamp, u - 1.6, v - 0.2, u + 1.6, v + 0.2, UP - 0.42, 0.06, { cast: false });
    for (const u of [17, 32, 47, 62, 77]) for (const v of [MV0 + 0.35, RV0]) bx(mt.white, u - 0.28, v - 0.28, u + 0.28, v + 0.28, 0, H - 0.62, { col: true });
    // glass balustrade along the edge, open where the stairs come up
    for (const [a, b] of [[T, SA[0]], [SA[1], SB[0]], [SB[1], Wd - T]]) {
      ub(glassM, a, MV0 + 0.02, b, MV0 + 0.08, 0, 1.05, { col: true, cast: false });
      ub(mt.steel, a, MV0, b, MV0 + 0.1, 1.05, 0.06, { cast: false });
      for (let u = a + 0.05; u < b; u += 2) ub(mt.steel, u - 0.03, MV0 + 0.02, u + 0.03, MV0 + 0.08, 0, 1.05, { cast: false });
    }
    // two staircases: up by the cafe, down by the warehouse
    const stair = (u0, u1) => {
      const n = 17, run = (MV0 - SV0) / n, rise = UP / n, L = Math.hypot(MV0 - SV0, UP), ang = Math.atan2(UP, MV0 - SV0), mv = (SV0 + MV0) / 2;
      for (let k = 0; k < n; k++) { const v0 = SV0 + k * run; bx(k % 2 ? cream : upFl, u0, v0, u1, v0 + run, 0, (k + 1) * rise, { col: true }); bx(mt.yellow, u0 + 0.05, v0, u1 - 0.05, v0 + 0.05, (k + 1) * rise, 0.012, { cast: false }); }
      for (const u of [u0 - 0.06, u1 + 0.06]) {
        B.box(mt.steel, 0.06, 0.06, L, X(u), SL + UP / 2 + 1.0, Z(mv), { rx: ang, cast: false });
        B.box(glassM, 0.03, 0.85, L, X(u), SL + UP / 2 + 0.55, Z(mv), { rx: ang, cast: false });
        for (let k = 1; k < n; k += 4) bx(mt.steel, u - 0.025, SV0 + (k + 0.5) * run - 0.025, u + 0.025, SV0 + (k + 0.5) * run + 0.025, (k + 1) * rise, 0.95, { cast: false });
      }
    };
    stair(SA[0], SA[1]); stair(SB[0], SB[1]);
    hang('UP TO SHOWROOM', (SA[0] + SA[1]) / 2, 22.4, 9);
    // the way round upstairs
    const arrowU = (u, v, du, dv) => { const g = new THREE.PlaneGeometry(1.1, 1.1); g.rotateX(-Math.PI / 2); g.rotateY(Math.atan2(-du, dv)); g.translate(X(u), upY + 0.012, Z(v)); B.geo(arrowMat, g, { cast: false }); };
    for (let v = 36; v <= 46; v += 3.3) arrowU(27.75, v, 0, 1);
    for (let u = 31; u <= 63; u += 4) arrowU(u, 48.3, 1, 0);
    for (let u = 24; u >= 5; u -= 4) arrowU(u, 48.3, -1, 0);
    for (let v = 46; v >= 36; v -= 3.3) arrowU(65.1, v, 0, -1);
    const upHang = (word, u, v, w) => hangY(word, u, v, w, UP + 3.3);
    upHang('SHOWROOM', 27.75, 35.4, 7); upHang('SOFAS', 12, 35.6, 5); upHang('BEDS', 40, 35.6, 5); upHang('LIGHTING', 54.5, 35.6, 6.5);
    upHang('RESTAURANT', 81, 35.0, 8.5); upHang('MARKETPLACE EXIT', 65.1, 35.4, 8.5); upHang('ROOM SETS', 40, 48.3, 7);
    // daylight windows high on the side walls
    const winTex = Tex.make(1024, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fcaf2'); gr.addColorStop(1, '#e6f5ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2c30'; for (let x = 0; x <= w; x += 128) g.fillRect(x - 4, 0, 8, h); g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6); }, { repeat: false });
    const winM = new THREE.MeshStandardMaterial({ map: winTex, emissive: '#ffffff', emissiveMap: winTex, emissiveIntensity: 0.55, roughness: 0.3 });
    sideU(winM, T + 0.06, 40.5, UP + 3.4, 14, 1.75, 1); sideU(winM, Wd - T - 0.06, 41, UP + 3.6, 14, 1.75, -1);

    // a sofa that people can sit in (colliders on the back and arms only)
    const sofaU = (mat, cu, v, w = 2.6, group = null) => {
      ub(mat, cu - w / 2, v - 0.45, cu + w / 2, v + 0.45, 0, 0.42);
      ub(mat, cu - w / 2, v + 0.22, cu + w / 2, v + 0.5, 0, 0.9, { col: true });
      for (const s of [-1, 1]) ub(mat, cu + s * (w / 2 - 0.12) - 0.12, v - 0.45, cu + s * (w / 2 - 0.12) + 0.12, v + 0.45, 0, 0.64, { col: true });
      if (group) for (const d of [-0.72, 0, 0.72]) seats.push({ x: X(cu + d), z: Z(v + 0.02), y: upY, yaw: 0, g: group, by: null, u: cu + d, v });
    };
    /* --- the room sets along the back wall --- */
    const names = ['LIVING ROOM', 'BEDROOM', 'KITCHEN', 'BATHROOM', 'KIDS ROOM', 'HOME OFFICE', 'DINING ROOM', 'LAUNDRY', 'WARDROBES', 'STUDIO FLAT', 'NURSERY', 'LANAI'];
    const paints = ['#e8d9c0', '#c9d8e8', '#f2f0ea', '#d6eef0', '#ffe6a8', '#dfe8d0', '#f0d8d0', '#e6e6f0', '#e8e0d8', '#d8e8e0', '#fde2ea', '#bfe0f5'];
    for (let i = 0; i <= 12; i++) { const u = 2 + i * rsW; ub(cream, u - 0.07, RV0, u + 0.07, MV1, 0, 2.6, { col: true }); }
    const vb = MV1 - 0.1;
    const ROOM = [
      (u0, u1, cu) => { // living room
        uflat(mt.rugA, cu - 2.2, 53.4, cu + 2.2, 57.4); sofaU(mt.sofaC, cu, 58.5, 2.8);
        ['pillow', 'pillowB', 'pillowW'].forEach((p, k) => upPut(p, cu + (k - 1) * 0.8, 58.7, 0.42, Math.PI));
        upPut('sidetable', cu, 56, 0); upPut('candle', cu - 0.1, 56, 0.49); upPut('mug', cu + 0.15, 55.9, 0.49);
        ub(mt.woodD, u0, 54, u0 + 0.45, 57, 0, 0.5, { col: true }); upPut('tv', u0 + 0.25, 55.5, 0.5, Math.PI / 2);
        upPut('plant2', u1 - 0.6, 58.8, 0); upPut('lampK', u1 - 0.6, 56.2, 0);
        [['frame', -1.1], ['frameO', 0], ['frameW', 1.1]].forEach(([c, d]) => upPut(c, cu + d, vb - 0.04, 1.6, 0));
      },
      (u0, u1, cu) => { // bedroom
        uflat(mt.rugC, cu - 2.2, 52.6, cu + 2.2, 55.8);
        ub(mt.woodD, cu - 1.0, 55, cu + 1.0, 59.25, 0, 0.35, { col: true }); ub(mt.bed, cu - 0.95, 55.1, cu + 0.95, 59.15, 0.35, 0.2); ub(mt.duvet, cu - 0.97, 55.05, cu + 0.97, 57.9, 0.45, 0.14);
        ub(mt.woodD, cu - 1.0, 59.2, cu + 1.0, 59.4, 0, 1.2);
        for (const s of [-1, 1]) { upPut('pillowW', cu + s * 0.45, 58.7, 0.55, Math.PI); upPut('sidetableW', cu + s * 1.5, 58.9, 0); upPut(s > 0 ? 'lamp' : 'lampY', cu + s * 1.5, 58.9, 0.49); }
        ub(mt.white, u1 - 0.6, 53.2, u1, 55.6, 0, 2.2, { col: true }); ub(mt.dark, u1 - 0.64, 54.38, u1 - 0.6, 54.42, 0.9, 0.5, { cast: false });
        upPut('whale', cu + 0.3, 56.4, 0.6, 0.6);
      },
      (u0, u1, cu) => { // kitchen
        uflat(mt.tile, u0, RV0 + 0.05, u1, vb, 0.008, 1);
        ub(mt.white, u0, vb - 0.65, u1, vb, 0, 0.88, { col: true }); ub(mt.woodD, u0, vb - 0.67, u1, vb, 0.88, 0.05);
        ub(mt.white, u0, vb - 0.38, u1, vb, 1.55, 0.75);
        for (let u = u0 + 0.6; u < u1 - 0.3; u += 0.6) { ub(mt.steel, u - 0.12, vb - 0.67, u + 0.12, vb - 0.65, 0.7, 0.02, { cast: false }); ub(mt.steel, u - 0.12, vb - 0.4, u + 0.12, vb - 0.38, 1.62, 0.02, { cast: false }); }
        ub(mt.steel, cu - 0.4, vb - 0.6, cu + 0.4, vb - 0.15, 0.93, 0.02); ub(mt.dark, cu + 1.2, vb - 0.6, cu + 1.8, vb - 0.1, 0.93, 0.02);
        for (let u = u0 + 0.4; u < u1 - 0.4; u += 0.6) if (Math.abs(u - cu) > 0.5 && Math.abs(u - cu - 1.5) > 0.4) upPut(['plate2', 'mug', 'glass', 'jar', 'plate2B', 'vase'][Math.round(u * 1.7) % 6], u, vb - 0.33, 0.93, 0);
        ub(mt.white, cu - 1.1, 55, cu + 1.1, 56, 0, 0.88, { col: true }); ub(mt.wood, cu - 1.15, 54.95, cu + 1.15, 56.05, 0.88, 0.05);
        for (const d of [-0.6, 0.6]) upPut('stool', cu + d, 54.35, 0);
        upPut('pot', cu - 0.4, 55.5, 0.93); upPut('vaseY', cu + 0.5, 55.5, 0.93);
      },
      (u0, u1, cu) => { // bathroom
        uflat(mt.tile, u0, RV0 + 0.05, u1, vb, 0.008, 1);
        const tubM = std('#f7f7f4', 0.3), water = std('#9fd0e8', 0.15, 0.1), mir = std('#d4dde2', 0.05, 0.9);
        ub(tubM, u0, 56.9, u0 + 1.9, vb, 0, 0.58, { col: true }); ub(water, u0 + 0.12, 57.02, u0 + 1.78, vb - 0.12, 0.45, 0.14, { cast: false });
        ub(mt.woodD, u1 - 1.7, vb - 0.55, u1 - 0.2, vb, 0, 0.82, { col: true }); ub(tubM, u1 - 1.75, vb - 0.6, u1 - 0.15, vb, 0.82, 0.06);
        B.cyl(mt.steel, 0.2, 0.16, 0.06, X(u1 - 0.95), upY + 0.88, Z(vb - 0.3), 14);
        pic(mir, u1 - 0.95, vb - 0.02, UP + 1.6, 1.1, 0.85, 1);
        ub(tubM, cu - 0.2, vb - 0.65, cu + 0.2, vb - 0.2, 0, 0.42, { col: true }); ub(tubM, cu - 0.22, vb - 0.22, cu + 0.22, vb - 0.05, 0.3, 0.45);
        ub(mt.steel, u1 - 0.1, 53.5, u1 - 0.05, 55.5, 1.2, 0.03);
        ['#ffffff', '#7fa0c8', '#ffd21f'].forEach((c, k) => ub(std(c, 0.95), u1 - 0.16, 53.7 + k * 0.62, u1 - 0.04, 54.2 + k * 0.62, 0.65, 0.58));
        upPut('plant2', u0 + 0.5, 53.4, 0); upPut('candleB', u1 - 1.3, vb - 0.3, 0.88);
      },
      (u0, u1, cu) => { // kids' room
        uflat(mt.rugB, cu - 2.2, 52.8, cu + 2.2, 56.4, 0.008, 1);
        ub(mt.wood, u0, 56.6, u0 + 2.1, vb, 0, 0.3, { col: true }); ub(mt.duvet, u0 + 0.05, 56.65, u0 + 2.05, vb - 0.05, 0.3, 0.15);
        for (const [u, v] of [[u0, 56.6], [u0 + 2.1, 56.6], [u0, vb], [u0 + 2.1, vb]]) ub(mt.wood, u - 0.05, v - 0.05, u + 0.05, v + 0.05, 0, 2.0);
        ub(mt.wood, u0, 56.6, u0 + 2.1, vb, 1.3, 0.2); ub(mt.sofaB, u0 + 0.05, 56.65, u0 + 2.05, vb - 0.05, 1.5, 0.12);
        for (let k = 0; k < 5; k++) upPut(k % 2 ? 'whale' : 'plushP', cu + 0.4 + (k % 3) * 0.6, 54.2 + Math.floor(k / 3) * 0.8, 0, k * 1.3);
        ub(mt.yellow, cu + 1.0, 56.8, cu + 2.4, 57.8, 0.5, 0.04, { col: true }); ub(mt.steel, cu + 1.65, 57.25, cu + 1.75, 57.35, 0, 0.5);
        for (const s of [-1, 1]) upPut('stool', cu + 1.7 + s * 0.95, 57.3, 0);
        ['bin2', 'bin2G', 'bin2W'].forEach((b, k) => upPut(b, u1 - 0.4, 53.4 + k * 0.5, 0, -Math.PI / 2));
      },
      (u0, u1, cu) => { // home office, with a cube shelf
        uflat(mt.rugB, cu - 2, 53.2, cu + 2, 57);
        ub(mt.white, cu - 1.2, 57.9, cu + 1.2, 58.7, 0.72, 0.04, { col: true }); for (const s of [-1, 1]) ub(mt.white, cu + s * 1.12 - 0.04, 57.9, cu + s * 1.12 + 0.04, 58.7, 0, 0.72);
        upPut('chair', cu, 57.1, 0, Math.PI); upPut('lamp', cu + 0.8, 58.3, 0.76); upPut('phone', cu - 0.3, 58.3, 0.76); upPut('mug', cu + 0.3, 58.2, 0.76);
        ub(mt.white, u0, 53.2, u0 + 0.4, 56.4, 0, 1.6, { col: true });
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) sideU(mt.dark, u0 + 0.41, 53.6 + c * 0.8, UP + 0.2 + r * 0.4, 0.66, 0.32, 1);
        ['bin2', 'bin2W', 'bin2G', 'frame', 'candle', 'vase'].forEach((b, k) => upPut(b, u0 + 0.2, 53.5 + k * 0.55, 1.6, Math.PI / 2));
        upPut('plant2', u1 - 0.6, 58.9, 0);
      },
      (u0, u1, cu) => { // dining room
        uflat(mt.rugA, cu - 2.4, 53.4, cu + 2.4, 58.4);
        ub(mt.woodD, cu - 1.5, 55.2, cu + 1.5, 56.6, 0.73, 0.06, { col: true }); for (const s of [-1, 1]) for (const t of [-1, 1]) ub(mt.woodD, cu + s * 1.4 - 0.04, 55.9 + t * 0.6 - 0.04, cu + s * 1.4 + 0.04, 55.9 + t * 0.6 + 0.04, 0, 0.73);
        for (const d of [-0.9, 0, 0.9]) for (const s of [-1, 1]) { upPut('chair', cu + d, 55.9 + s * 1.15, 0, s > 0 ? 0 : Math.PI); upPut('plate2', cu + d, 55.9 + s * 0.45, 0.79); upPut('glass', cu + d + 0.25, 55.9 + s * 0.55, 0.79); }
        for (const d of [-0.4, 0.4]) upPut('candleR', cu + d, 55.9, 0.79);
        B.box(mt.dark, 0.015, H - 0.62 - UP - 2.0, 0.015, X(cu), upY + 2.0, Z(55.9), { cast: false }); B.cyl(mt.yellow, 0.08, 0.36, 0.32, X(cu), upY + 1.7, Z(55.9), 16, { cast: false });
        upPut('plant2', u1 - 0.6, 58.9, 0); upPut('frameO', cu, vb - 0.04, 1.6, 0);
      },
      (u0, u1, cu) => { // laundry
        uflat(mt.tile, u0, RV0 + 0.05, u1, vb, 0.008, 1);
        const wm = std('#f4f4f2', 0.4, 0.1), port = std('#1d2a3a', 0.1, 0.5);
        for (const k of [0, 1]) { const a = cu - 1.6 + k * 0.72; ub(wm, a, vb - 0.65, a + 0.66, vb, 0, 0.88, { col: true }); const g = new THREE.CircleGeometry(0.22, 18); g.translate(X(a + 0.33), upY + 0.45, Z(vb - 0.66)); B.geo(port, g, { cast: false }); }
        ub(mt.wood, cu - 1.7, vb - 0.35, cu + 0.2, vb, 1.6, 0.04); ['bin2', 'bin2W', 'bin2G'].forEach((b, k) => upPut(b, cu - 1.4 + k * 0.6, vb - 0.2, 1.64, 0));
        ub(mt.white, cu + 0.6, vb - 0.6, cu + 1.6, vb, 0, 0.88, { col: true }); ub(mt.steel, cu + 0.7, vb - 0.5, cu + 1.5, vb - 0.1, 0.89, 0.02);
        for (let k = 0; k < 5; k++) ub(mt.steel, u0 + 0.6 + k * 0.3, 54, u0 + 0.62 + k * 0.3, 55.6, 0.9, 0.02, { cast: false });
        for (const v of [54, 55.57]) ub(mt.steel, u0 + 0.55, v, u0 + 1.85, v + 0.03, 0, 0.92, { cast: false });
        upPut('bin2W', u1 - 0.7, 54.5, 0); upPut('plant2', u1 - 0.6, 58.9, 0);
      },
      (u0, u1, cu) => { // wardrobes
        uflat(mt.rugC, cu - 1.8, 53.4, cu + 1.8, 56.4);
        const mir = std('#cfd8dc', 0.05, 0.9);
        [mt.white, mt.woodD, mt.white].forEach((m, k) => { const a = u0 + 0.2 + k * 2.3; ub(m, a, vb - 0.62, a + 2.2, vb, 0, 2.35, { col: true }); pic(mir, a + (k === 1 ? 0.55 : 1.65), vb - 0.63, UP + 1.15, 0.95, 2.1, 1); ub(mt.steel, a + 1.08, vb - 0.66, a + 1.12, vb - 0.62, 0.9, 0.4, { cast: false }); });
        ub(mt.wood, cu - 0.8, 55.2, cu + 0.8, 55.6, 0, 0.45, { col: true }); upPut('pillowG', cu, 55.4, 0.45, 0);
      },
      (u0, u1, cu) => { // studio flat
        uflat(mt.rugB, u0 + 0.2, 53.4, cu, 56.6);
        ub(mt.wood, u0, 56.2, u0 + 1.5, vb, 0, 0.32, { col: true }); ub(mt.bed, u0 + 0.05, 56.25, u0 + 1.45, vb - 0.05, 0.32, 0.18); ub(mt.duvet, u0 + 0.03, 56.2, u0 + 1.47, 58.2, 0.42, 0.12);
        upPut('pillow', u0 + 0.75, 58.9, 0.5, Math.PI);
        ub(mt.white, u1 - 2.6, vb - 0.6, u1, vb, 0, 0.88, { col: true }); ub(mt.dark, u1 - 2.62, vb - 0.62, u1, vb, 0.88, 0.04); ub(mt.white, u1 - 2.6, vb - 0.35, u1, vb, 1.55, 0.7);
        upPut('mug', u1 - 2.2, vb - 0.3, 0.92); upPut('jar', u1 - 1.6, vb - 0.3, 0.92); upPut('pot', u1 - 0.8, vb - 0.3, 0.92);
        ub(mt.wood, u1 - 2.0, 54.6, u1 - 1.0, 55.4, 0.72, 0.04, { col: true }); ub(mt.steel, u1 - 1.55, 54.95, u1 - 1.45, 55.05, 0, 0.72);
        upPut('chair', u1 - 1.5, 54.0, 0, Math.PI); upPut('chair', u1 - 1.5, 56.0, 0, 0);
        upPut('plant2', cu + 0.2, 58.8, 0); upPut('lampY', u0 + 1.9, 58.9, 0);
      },
      (u0, u1, cu) => { // nursery
        uflat(std('#fde2ea', 0.95), cu - 2, 53.2, cu + 2, 56.8);
        ub(mt.wood, cu - 0.75, 57.6, cu + 0.75, vb - 0.1, 0.3, 0.06, { col: true });
        for (let k = 0; k <= 10; k++) { const u = cu - 0.75 + k * 0.15; ub(mt.wood, u - 0.02, 57.58, u + 0.02, 57.62, 0, 1.0, { cast: false }); ub(mt.wood, u - 0.02, vb - 0.12, u + 0.02, vb - 0.08, 0, 1.0, { cast: false }); }
        for (const s of [-1, 1]) ub(mt.wood, cu + s * 0.75 - 0.03, 57.6, cu + s * 0.75 + 0.03, vb - 0.1, 0, 1.0, { col: true });
        ub(mt.bed, cu - 0.7, 57.65, cu + 0.7, vb - 0.15, 0.36, 0.1); upPut('whale', cu, 58.4, 0.46, 0.4);
        ub(mt.white, u0 + 0.1, 57.6, u0 + 1.3, vb, 0, 0.9, { col: true }); upPut('bin2W', u0 + 0.7, 58.5, 0.9);
        upPut('chair', u1 - 1.0, 56.2, 0, Math.PI * 0.8); upPut('plushP', u1 - 1.6, 54.2, 0); upPut('lampY', u1 - 0.5, 58.9, 0);
        B.box(mt.dark, 0.012, 0.8, 0.012, X(cu), upY + 1.8, Z(58.6), { cast: false });
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; B.box([mt.yellow, mt.blue, mt.sofaB, mt.white][k], 0.1, 0.1, 0.1, X(cu) + Math.cos(a) * 0.25, upY + 1.62, Z(58.6) + Math.sin(a) * 0.25, { cast: false }); }
      },
      (u0, u1, cu) => { // lanai: a deck, plants, a bit of sky
        const deck = std('#a8784a', 0.8);
        for (let v = RV0 + 0.4; v < vb - 0.2; v += 0.3) ub(deck, u0, v, u1, v + 0.26, 0, 0.03, { cast: false });
        pic(winM, cu, vb - 0.03, UP + 1.4, 7.0, 2.2, 1);
        upPut('chair', cu - 1.4, 56.4, 0, -0.5); upPut('chair', cu + 1.4, 56.4, 0, 0.5);
        upPut('sidetableW', cu, 56.8, 0); upPut('glass', cu, 56.8, 0.49);
        for (const [u, v] of [[u0 + 0.6, 58.8], [u1 - 0.6, 58.8], [u0 + 0.6, 53.6]]) upPut('plant2', u, v, 0);
        upPut('pot', u1 - 1.4, 58.9, 0);
      }
    ];
    names.forEach((n, i) => {
      const u0 = 2 + i * rsW + 0.12, u1 = 2 + (i + 1) * rsW - 0.12, cu = (u0 + u1) / 2;
      ub(std(paints[i], 0.9), u0, vb - 0.03, u1, vb, 0, 2.6, { cast: false });
      ub(cream, u0, RV0 - 0.04, u1, RV0, 2.3, 0.3, { cast: false });
      pic(signMat(n, 512, 64, { bg: '#ffd21f', color: '#123a85', fs: 42 }), cu, RV0 - 0.06, UP + 2.45, 2.4, 0.3, 1);
      ROOM[i](u0, u1, cu);
    });
    /* --- departments along the front of the mezzanine --- */
    const sofaMats = [mt.sofaA, mt.sofaB, mt.sofaC, std('#3f6a8a', 0.95), std('#6a8a5a', 0.95), std('#2a2c30', 0.9)];
    let si = 0;
    for (const v of [38, 43]) for (const cu of [5.5, 12, 18.5]) sofaU(sofaMats[si++ % 6], cu, v, 2.6, 'sofa');
    uflat(mt.rugB, 3, 39.4, 21, 41.4);
    // beds
    const duvets = [mt.duvet, std('#e8b21a', 0.95), std('#c0392b', 0.95)];
    [35.5, 40.5, 45.0].forEach((cu, k) => {
      ub(mt.woodD, cu - 1.0, 37.8, cu + 1.0, 42.1, 0, 0.35, { col: true }); ub(mt.bed, cu - 0.95, 37.9, cu + 0.95, 42, 0.35, 0.2); ub(duvets[k], cu - 0.97, 37.85, cu + 0.97, 40.6, 0.45, 0.14);
      ub(mt.woodD, cu - 1.0, 42.1, cu + 1.0, 42.3, 0, 1.15, { col: true });
      for (const s of [-1, 1]) upPut('pillowW', cu + s * 0.45, 41.6, 0.55, Math.PI);
      upPut('sidetableW', cu + 1.45, 41.9, 0); upPut(['lamp', 'lampY', 'lampK'][k], cu + 1.45, 41.9, 0.49);
    });
    // lighting: display tables of lamps, pendants hanging over them
    for (const [t0, t1] of [[49.5, 53.5], [55.5, 59.5]]) {
      ub(mt.white, t0, 37.5, t1, 44, 0, 0.75, { col: true }); ub(mt.wood, t0 - 0.03, 37.47, t1 + 0.03, 44.03, 0.75, 0.04);
      for (let u = t0 + 0.6; u < t1; u += 1.4) for (let v = 38.2; v < 43.6; v += 1.3) upPut(pick(['lamp', 'lampK', 'lampY']), u, v, 0.79, rand(-0.4, 0.4));
    }
    const shades = [std('#f4f1ea', 0.6), std('#ffd21f', 0.6), std('#1f56b8', 0.6), std('#2a2c30', 0.5)];
    let pi = 0;
    for (let u = 49.5; u <= 59.6; u += 2.5) for (const v of [36, 40.75, 45]) {
      const yb = 7.7 + (pi % 3) * 0.25;
      B.box(mt.dark, 0.015, H - 0.62 - yb - 0.3, 0.015, X(u), SL + yb + 0.3, Z(v), { cast: false });
      B.cyl(shades[pi++ % 4], 0.07, 0.34, 0.32, X(u), SL + yb, Z(v), 14, { cast: false });
      B.geo(mt.lamp, new THREE.SphereGeometry(0.09, 10, 8).translate(X(u), SL + yb + 0.02, Z(v)), { cast: false });
    }
    // the restaurant: serving counter with a tray rail, menu, tables
    const restFl = std('#b98c5e', 0.75), chairM = std('#d9b98a', 0.7);
    uflat(restFl, 69.6, 33.3, Wd - T, RV0 - 0.1, 0.006, 3);
    ub(mt.steel, 90.5, 36, 91.5, 46, 0, 0.95, { col: true }); ub(mt.white, 90.45, 35.95, 91.55, 46.05, 0.95, 0.04);
    ub(mt.steel, 89.9, 36, 90.5, 46, 0.82, 0.04, { cast: false });
    for (let v = 36.5; v < 45.6; v += 1.5) ub(mt.lamp, 90.6, v, 91.4, v + 0.8, 1.6, 0.05, { cast: false });
    ub(mt.steel, 92.2, 36, Wd - T, 46, 0, 0.9, { col: true });
    for (let v = 36.4; v < 45.7; v += 0.62) upPut(['meatballs', 'hotdog', 'meatballs', 'glass'][Math.round(v * 1.6) % 4], 91, v, 0.99, -Math.PI / 2);
    const menuTex = Tex.make(1024, 160, (g, w, h) => {
      g.fillStyle = '#1f56b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd21f'; g.font = "900 34px 'Nunito', Arial, sans-serif"; g.textBaseline = 'middle';
      [['MEATBALL PLATE', '6'], ['SALMON PLATE', '9'], ['VEGGIE BALLS', '5'], ['HOT DOG', '1'], ['SOFT SERVE', '1'], ['COFFEE', '2']].forEach(([n, p], k) => { const x = 24 + (k % 3) * 336, y = 46 + Math.floor(k / 3) * 68; g.fillStyle = '#ffffff'; g.fillText(n, x, y); g.fillStyle = '#ffd21f'; g.fillText('$' + p, x + 260, y); });
    }, { repeat: false });
    sideU(new THREE.MeshStandardMaterial({ map: menuTex, emissive: '#ffffff', emissiveMap: menuTex, emissiveIntensity: 0.3 }), Wd - T - 0.06, 41, UP + 2.0, 8, 1.25, -1);
    for (const tu of [73.5, 78.5, 83.5]) for (const tv of [37, 41, 45]) {
      ub(mt.white, tu - 0.45, tv - 0.45, tu + 0.45, tv + 0.45, 0.72, 0.04, { col: true }); ub(mt.steel, tu - 0.04, tv - 0.04, tu + 0.04, tv + 0.04, 0, 0.72);
      if ((tu + tv) % 3 < 1) upPut('meatballs', tu - 0.15, tv, 0.76, rand(0, 6));
      for (const [du, dv, yaw] of [[0, -0.85, Math.PI], [0, 0.85, 0], [-0.85, 0, Math.PI / 2], [0.85, 0, -Math.PI / 2]]) {
        const cu = tu + du, cv = tv + dv, fu = Math.sin(yaw), fv = -Math.cos(yaw);
        ub(chairM, cu - 0.22, cv - 0.22, cu + 0.22, cv + 0.22, 0.42, 0.05); ub(mt.steel, cu - 0.03, cv - 0.03, cu + 0.03, cv + 0.03, 0, 0.42);
        const bu = cu - fu * 0.21, bv = cv - fv * 0.21;
        if (dv) ub(chairM, cu - 0.22, bv - 0.025, cu + 0.22, bv + 0.025, 0.47, 0.45); else ub(chairM, bu - 0.025, cv - 0.22, bu + 0.025, cv + 0.22, 0.47, 0.45);
        const laneU = du ? tu + Math.sign(du) * 2.5 : tu + 2.5;
        const path = du ? [[laneU, 48.3], [laneU, tv]] : [[laneU, 48.3], [laneU, tv + Math.sign(dv) * 2], [tu, tv + Math.sign(dv) * 2]];
        seats.push({ x: X(cu - fu * 0.06), z: Z(cv - fv * 0.06), y: upY, yaw, g: 'rest', by: null, path });
      }
    }
    for (const [u, v] of [[70.4, 34.2], [88.6, 34.2]]) upPut('plant2', u, v, 0);
    W.ints.push({ id: 'ikeyaRest', x: X(89.6), y: upY + 1.2, z: Z(41), r: 2.4, opt: () => ({ id: 'ikeyaRest', text: 'IKEYA Restaurant: grab a plate off the counter', dim: true }) });

    /* =================== downstairs extras =================== */
    // PLAYLAND: a ball pit and a little slide behind the front windows
    {
      const red = std('#e53935', 0.7), mat = std('#43a047', 0.9), PU0 = 56, PU1 = 66.4, PV0 = 0.6, PV1 = 7.2;
      flat(mat, PU0 + 0.15, PV0, PU1 - 0.15, PV1 - 0.15, 0.01, 2);
      bx(mt.yellow, PU0, PV0, PU0 + 0.15, PV1, 0, 1.0, { col: true }); bx(mt.yellow, PU1 - 0.15, PV0, PU1, PV1, 0, 1.0, { col: true }); bx(red, PU0 + 2, PV1 - 0.15, PU1, PV1, 0, 1.0, { col: true });
      for (const [a0, b0, a1, b1] of [[58, 1.6, 64, 1.8], [58, 5.8, 64, 6], [58, 1.6, 58.2, 6], [63.8, 1.6, 64, 6]]) bx(mt.blue, a0, b0, a1, b1, 0, 0.55, { col: true });
      const n = 1200, geo = new THREE.SphereGeometry(0.085, 6, 4), im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.45 }), n), m4 = new THREE.Matrix4(), c = new THREE.Color(), cols = ['#e53935', '#ffd21f', '#1f56b8', '#43a047', '#f4f4f2', '#ff7a1a'];
      for (let i = 0; i < n; i++) { m4.makeTranslation(X(58.3 + Math.random() * 5.4), SL + 0.09 + Math.floor(i / 400) * 0.13 + Math.random() * 0.03, Z(1.9 + Math.random() * 3.8)); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(cols[i % cols.length])); }
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(X(61), SL + 0.3, Z(3.8)), 4);
      im.castShadow = false; im.receiveShadow = true; W.scene.add(im);
      // the slide: three steps up to a deck, a chute down into the balls
      for (let k = 0; k < 3; k++) bx(mt.blue, 64.4, 6.0 + k * 0.3, 65.9, 6.3 + k * 0.3, 0, (k + 1) * 0.33, { col: true });
      bx(red, 64.4, 4.2, 65.9, 6.0, 0, 1.3, { col: true });
      for (const [u, v] of [[64.45, 4.25], [65.85, 4.25], [64.45, 5.95], [65.85, 5.95]]) bx(mt.yellow, u - 0.04, v - 0.04, u + 0.04, v + 0.04, 1.3, 1.1);
      bx(red, 64.3, 4.1, 66.0, 6.1, 2.4, 0.12);
      B.box(mt.yellow, 2.95, 0.06, 0.9, X(63.0), SL + 0.9, Z(5.05), { rz: 0.295 });
      for (const s of [-1, 1]) B.box(red, 2.95, 0.22, 0.05, X(63.0), SL + 1.0, Z(5.05 + s * 0.45), { rz: 0.295, cast: false });
      for (const u of [56.2, 57.9]) bx(mt.steel, u - 0.04, 7.21, u + 0.04, 7.29, 0, 2.7);
      pic(signMat('PLAYLAND', 512, 128, { bg: '#e53935', color: '#ffd21f', fs: 84 }), 57.05, 7.32, 2.35, 2.2, 0.55, -1);
    }
    // the bargain corner: pallets of odds and ends
    {
      const bargain = zone('bargain'), stuff = ['lampK', 'vase', 'pot', 'frameO', 'bin2G', 'pillowP', 'candleB', 'stool', 'sidetableK', 'whale', 'mug', 'plate2G'];
      let k = 0;
      for (const [u, v] of [[71, 2.4], [74, 2.4], [77, 2.4], [71, 5], [74, 5], [77, 5]]) {
        bx(mt.wood, u - 0.6, v - 0.5, u + 0.6, v + 0.5, 0, 0.14, { col: true });
        for (const d of [-0.28, 0.28]) put(bargain, stuff[k++ % stuff.length], u + d, v + (k % 2 ? 0.15 : -0.15), 0.14, k * 0.7);
        bx(mt.yellow, u - 0.2, v - 0.52, u + 0.2, v - 0.5, 0.02, 0.1, { cast: false });
      }
      for (const u of [72.2, 75.8]) bx(mt.steel, u - 0.04, 6.56, u + 0.04, 6.64, 0, 2.9);
      pic(signMat('BARGAIN CORNER', 1024, 160, { bg: '#ffd21f', color: '#c0392b', fs: 104 }), 74, 6.66, 2.6, 4, 0.62, -1);
    }
    // returns and exchanges, by the front wall
    bx(mt.white, 83.5, 2.6, 92.5, 3.3, 0, 1.0, { col: true }); bx(mt.wood, 83.45, 2.55, 92.55, 3.35, 1.0, 0.05); bx(mt.blue, 83.5, 3.3, 92.5, 3.34, 0.3, 0.45, { cast: false });
    for (const u of [85.5, 88, 90.5]) { bx(mt.dark, u - 0.25, 2.75, u + 0.25, 2.8, 1.05, 0.36); pic(mt.screen, u, 2.82, 1.25, 0.42, 0.28, -1); }
    pic(signMat('RETURNS AND EXCHANGES', 1024, 128, { bg: '#1f56b8', color: '#ffd21f', fs: 70 }), 88, T + 0.08, 3.0, 6.4, 0.8, -1);
    // info desk inside the doors
    bx(mt.white, 50.8, 3.3, 53.4, 3.9, 0, 1.0, { col: true }); bx(mt.blue, 50.75, 3.25, 53.45, 3.95, 1.0, 0.06);
    pic(signMat('INFO', 256, 96, { bg: '#ffd21f', color: '#123a85', fs: 64 }), 52.1, 3.24, 0.62, 0.9, 0.34, 1);
    // the forklift and pallets of stock under the mezzanine by the warehouse
    {
      const fy = std('#f2b134', 0.6);
      bx(fy, 88.2, 35.2, 89.6, 37.4, 0.25, 0.9, { col: true }); bx(fy, 88.2, 37.4, 89.6, 37.8, 0.25, 0.7); bx(mt.dark, 88.3, 36.4, 89.5, 37.0, 1.15, 0.5);
      for (const [u, v] of [[88.25, 35.3], [89.55, 35.3], [88.25, 36.9], [89.55, 36.9]]) bx(mt.dark, u - 0.03, v - 0.03, u + 0.03, v + 0.03, 1.15, 1.05);
      bx(mt.dark, 88.2, 35.2, 89.6, 37.0, 2.2, 0.06); bx(mt.dark, 88.3, 34.95, 89.5, 35.1, 0, 2.6);
      for (const u of [88.5, 89.3]) bx(mt.steel, u - 0.06, 33.9, u + 0.06, 34.95, 0.06, 0.05);
      for (const [u, v] of [[88.15, 35.6], [89.65, 35.6], [88.15, 37.2], [89.65, 37.2]]) B.cyl(mt.dark, 0.25, 0.25, 0.2, X(u), SL + 0.25, Z(v), 12, { rz: Math.PI / 2 });
      for (const v of [34.6, 36.6, 38.6]) { bx(mt.wood, 91.4, v - 0.5, 92.6, v + 0.5, 0, 0.14, { col: true }); bx(mt.cardboard, 91.5, v - 0.45, 92.5, v + 0.45, 0.14, 0.7 + (v % 2) * 0.5, { col: true }); }
    }

    /* =================== the people: shoppers and staff =================== */
    if (typeof VenueLife !== 'undefined') {
      const P = (u, v, o) => Object.assign({ x: X(u), z: Z(v) }, o), PU = (u, v, o) => Object.assign({ x: X(u), z: Z(v), y: upY }, o);
      const rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
      const binSpots = []; for (const v of [15.5, 21, 26.5]) for (const u of [36.5, 41.5, 50.5, 55.5, 60.5]) binSpots.push([u, { 15.5: 13.7, 21: 19.3, 26.5: 24.6 }[v]]);
      const outside = () => P(rnd(30, 62), rnd(-15, -9));
      const entry = (s) => s.push(P(42 + rnd(-1, 1), -1.8, { r: 0.8 }), P(42 + rnd(-0.8, 0.8), 4.6, { r: 0.9 }));
      const browse = (s, n) => { for (let k = 0; k < n; k++) { const [u, lv] = pick(binSpots); s.push(P(47, lv, { r: 0.9 }), P(u + rnd(-0.6, 0.6), lv, { wait: rnd(3, 7), face: Math.PI, r: 0.5, mark: 'm' }), P(47, lv, { r: 0.9 })); } s.push(P(47, 24.3, { r: 1 })); };
      const goUp = (s) => s.push(P(27.75 + rnd(-0.8, 0.8), 24.2, { r: 0.8 }), PU(27.75 + rnd(-0.8, 0.8), 34.6, { r: 0.9, tmax: 30 }), PU(27.75, 47.8 + rnd(0, 1), { r: 1 }));
      const rooms = (s, n) => { for (let k = 0; k < n; k++) { const cu = 2 + 7.5 * rint(0, 11) + 3.75; s.push(PU(cu, 48.3, { r: 1 }), PU(cu + rnd(-1.6, 1.6), rnd(51.4, 52.8), { wait: rnd(4, 9), face: Math.PI + rnd(-0.5, 0.5), r: 0.5, mark: 'r' }), PU(cu, 48.3, { r: 1 })); } };
      const sitSofa = (s, V) => {
        const st = VenueLife.freeSeat(V, 'sofa'); if (!st) return; st.by = true;
        s.push(PU(21, 48.3, { r: 1 }), PU(21, st.v - 1.5, { r: 0.8 }), PU(st.u, st.v - 1.2, { r: 0.6 }), { x: st.x, z: st.z, y: upY, wait: rnd(10, 30), face: 0, sit: true, seatObj: st, r: 0.45, tmax: 15, mark: 's' }, PU(st.u, st.v - 1.2, { r: 0.6 }), PU(21, st.v - 1.5, { r: 0.8 }), PU(21, 48.3, { r: 1 }));
      };
      const eat = (s, V) => {
        const v0 = rnd(36.6, 45.4);
        s.push(PU(68, 48.3, { r: 1 }), PU(87.2, 47.6, { r: 0.9 }), PU(89.4, v0, { wait: rnd(5, 9), face: Math.PI / 2, r: 0.5 }), PU(87.2, v0, { r: 0.7 }), PU(87.2, 47.8, { r: 0.8 }));
        const st = VenueLife.freeSeat(V, 'rest'); if (!st) return; st.by = true;
        for (const [u, v] of st.path) s.push(PU(u, v, { r: 0.6 }));
        s.push({ x: st.x, z: st.z, y: upY, wait: rnd(18, 40), face: st.yaw, sit: true, seatObj: st, r: 0.45, tmax: 15, mark: 'e' });
        for (const [u, v] of st.path.slice().reverse()) s.push(PU(u, v, { r: 0.7 }));
      };
      const goDown = (s) => s.push(PU(65.1, 48.3, { r: 1 }), PU(65.1, 34.6, { r: 0.8 }), P(65.1, 24.0, { r: 0.8, tmax: 30 }));
      const takeBox = (e) => { const v = e._venue; if (v.carry === 'cart') return; if (v.prop && v.prop.parent) v.prop.parent.remove(v.prop); v.prop = null; VenueLife.giveProp(e, 'box'); };
      const warehouse = (s, box) => { const au = pick([70, 76, 82, 88]); s.push(P(63, 24.3, { r: 1 }), P(63, 8.3, { r: 1 }), P(au, 8.0, { r: 0.9 }), P(au + rnd(-0.3, 0.3), rnd(11, 29), { wait: rnd(3, 6), face: pick([Math.PI / 2, -Math.PI / 2]), r: 0.5, fn: box ? takeBox : null, mark: 'w' }), P(au, 8.0, { r: 0.9 })); };
      const checkout = (s) => { const uk = 8 + rint(0, 5) * 4.4; s.push(P(47, 8.6, { r: 1 }), P(uk + 2.2, 8.6, { r: 0.8 }), P(uk + 2.2, 4.4, { r: 0.6 }), P(uk + 0.2, 5.0, { wait: rnd(5, 9), face: Math.PI, r: 0.4, mark: 'c' }), P(uk + 2.2, 3.4, { r: 0.7 }), P(41.5, 1.6, { r: 0.8 })); };
      const leave = (s) => s.push(P(43 + rnd(-1, 1), -1.8, { r: 0.8 }), Object.assign(outside(), { wait: rnd(4, 12), face: rnd(-3, 3) }));
      const finish = (s, fresh, carry, o = {}) => {
        let i = 0;
        if (fresh) { const marks = s.map((q, k) => q.mark ? k : -1).filter(k => k >= 0); if (marks.length) i = pick(marks); }
        const st = s[i];
        // seats on the part of the route they skipped are given back
        s.forEach((q, k) => { if (q.seatObj && k < i && q.seatObj.by === true) { q.seatObj.by = null; q.seatObj = null; q.sit = false; } });
        return Object.assign({ steps: s, i, start: st, carry, look: 'traveler', inside: false, yaw: st.face != null ? st.face : rnd(-3, 3), seats: s.filter(q => q.seatObj).map(q => q.seatObj), sp: rnd(0.95, 1.3), packOn: Math.random() < 0.2 }, o);
      };
      const shopper = (V, fresh) => {
        const s = [outside(), P(43 + rnd(-1, 1), -1.8, { r: 0.8 })];
        s.push(P(46, 2.2, { wait: 1.2, face: Math.PI, r: 0.5, fn: e => { if (!e._venue.prop) VenueLife.giveProp(e, 'ikbag'); } }), P(43.5, 2.6, { r: 0.6 }), P(42.5, 5.0, { r: 0.8 }));
        browse(s, rint(1, 2)); goUp(s); rooms(s, rint(2, 3));
        if (Math.random() < 0.45) sitSofa(s, V);
        if (Math.random() < 0.4) eat(s, V);
        goDown(s); warehouse(s, Math.random() < 0.6); checkout(s); leave(s);
        return finish(s, fresh, fresh ? 'ikbag' : null);
      };
      const cartShopper = (V, fresh) => { const s = [outside()]; entry(s); browse(s, rint(2, 3)); warehouse(s, false); checkout(s); leave(s); return finish(s, fresh, 'cart'); };
      const cafe = (V, fresh) => {
        const s = [outside()]; entry(s);
        s.push(P(33, 9.4, { r: 0.8 }), P(33, 13.3, { r: 0.7 }), P(rnd(4, 22), 13.3, { wait: rnd(6, 10), face: 0, r: 0.5, mark: 'f' }), P(33, 13.3, { r: 0.7 }), P(33, 9.4, { r: 0.8 }), P(41.5, 1.6, { r: 0.8 }));
        leave(s); return finish(s, fresh, null);
      };
      const returner = (V, fresh) => {
        const s = [outside()]; entry(s);
        s.push(P(47, 8.4, { r: 1 }), P(67.5, 8.4, { r: 1 }), P(82.3, 8.2, { r: 0.9 }), P(rnd(84.5, 91.5), 4.2, { wait: rnd(8, 14), face: 0, r: 0.5, mark: 'x', fn: e => { const v = e._venue; if (v.prop && v.prop.parent) v.prop.parent.remove(v.prop); v.prop = null; v.carry = null; } }), P(82.3, 8.2, { r: 0.9 }), P(47, 8.6, { r: 1 }), P(41.5, 1.6, { r: 0.8 }));
        leave(s); return finish(s, fresh, 'box');
      };
      const V = VenueLife.add(W, {
        id: 'ikeya', name: 'IKEYA', c: { x: X(47), z: Z(30) }, r: 78, far: 125, walkers: 16, till: [150, 450], seats,
        lines: { ikstaff: ['Aloha, welcome to IKEYA!', 'Follow the arrows!'] },
        posts: [
          { look: 'ikstaff', x: X(19), z: Z(3.4), yaw: Math.PI, idle: 'back', lines: ['Need help scanning?', 'Bags are at the end of the counter.'] },
          { look: 'ikstaff', x: X(13), z: Z(11.0), yaw: Math.PI, idle: 'stand', lines: ['Meatball plate, coming up!', 'Hot dogs are a dollar.'] },
          { look: 'ikstaff', x: X(52.1), z: Z(4.6), yaw: 0, idle: 'type', lines: ['Showroom is upstairs. Follow the arrows!', 'Carts are out front.', 'Aloha, welcome to IKEYA!'] },
          { look: 'ikstaff', x: X(64.4), z: Z(8.6), yaw: 0, idle: 'cross', lines: ['Aisle and bin are on the tag.', 'Need a hand with that box?'] },
          { look: 'ikstaff', x: X(88), z: Z(1.6), yaw: Math.PI, idle: 'type', lines: ['Got your receipt?', 'Returns take just a few minutes.'] },
          { look: 'ikstaff', x: X(92.7), z: Z(41), y: upY, yaw: -Math.PI / 2, idle: 'stand', lines: ['Grab a tray!', 'Meatballs or salmon?'] },
          { look: 'ikstaff', x: X(30.6), z: Z(36.2), y: upY, yaw: 0, idle: 'cross', lines: ['Grab a pencil and a list!', 'Room sets are along the back.'] }
        ],
        plan: (V, fresh) => { const r = Math.random(); return r < 0.5 ? shopper(V, fresh) : r < 0.78 ? cartShopper(V, fresh) : r < 0.92 ? cafe(V, fresh) : returner(V, fresh); }
      });
      this.venue = V;
    }

    /* all the stock */
    for (const a of goods) {
      const C = Loose.cluster(W.scene, a, { far: a.zone === 'carts' ? 140 : 70, cast: a.zone !== 'market' });
      if (!C) continue;
      C.items.forEach(it => { if (solidIds.has(it.T.id) || it.T.mass >= 8) looseSolid(W, it, 0.06); });
    }
    B.flush();
    W.locs && W.locs.unshift && W.locs.unshift({ name: 'IKEYA', x0: X0, z0: Z0, x1: X1, z1: Z1, sub: 'Flat-pack everything' });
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
