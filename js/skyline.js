'use strict';
/* =====================================================================
   skyline.js: more buildings.
   1. Infill: open ground inside the city blocks (not yards, lots, parking or anything
      someone uses) gets new apartment blocks, offices, a few mid-rise towers and,
      in the industrial blocks, sheds and tank farms. They are solid and on the map.
   2. Downtown: behind the north retaining wall a skyline of towers rises toward the hills.
   The layout comes from a fixed seed, so every player sees the same city.
   ===================================================================== */
const Skyline = {
  TILE: { apt: [4, 3.4], shop: [5, 4.2], ware: [6, 6.5], house: [3.5, 3.15], tower: [8, 8], apt2: [4.4, 3.4], apt3: [6, 3.4], brick: [4, 3.4], office: [3, 3.4], stucco: [4.6, 3.4] },
  PAL: ['#efe6d2', '#9fc9c0', '#e8b39a', '#c7c4bd', '#e9d28a', '#a9bfd6', '#d7b8c9', '#bfd3a8'],
  facC: {},
  fac(k, c) { return this.facC[k + c] || (this.facC[k + c] = MAT.std(c, 0.9, 0, { map: OT[k]() })); },
  run(W) {
    const SL = OAHU.SLAB, SWB = OAHU.SWB, B = new Batch(W), M = W.M, S = W.scene;
    const rr = mulberry32(90210), rf = (a, b) => a + rr() * (b - a), ri = (a, b) => a + Math.floor(rr() * (b - a + 1)), rp = a => a[Math.floor(rr() * a.length)];
    const col = (x0, y0, z0, x1, y1, z1) => { const b = new THREE.Box3(V3(Math.min(x0, x1), y0, Math.min(z0, z1)), V3(Math.max(x0, x1), y1, Math.max(z0, z1))); W.boxes.push(b); return b; };
    const std = (c, r = 0.9, m = 0, o) => MAT.std(c, r, m, o);
    const K = { W, B, M, S, SL, col, std, fac: (k, c) => this.fac(k, c), TILE: this.TILE, sign: () => null };
    let added = 0;
    for (const b of W.blocks) {
      if (!['mix', 'com', 'ind', 'airind'].includes(b.kind)) continue;
      // the boutique's block and the bank block (cameras, heist spots) stay as they are
      if ((b.i === 1 && b.j === 2) || (b.i === 4 && b.j === 2)) continue;
      const spots = this.freeRects(W, b, SL, SWB);
      for (const r of spots) { this.put(K, b, r, rr, rf, ri, rp); added++; }
    }
    this.downtown(K, rr, rf, ri, rp);
    B.flush();
    W.grid = buildBoxGrid(W.boxes);
    W.staticCount = W.boxes.length;
    W._infill = added;
    return added;
  },
  /* an occupancy grid (1 m) of the block's inside: anything solid, any parking, door, prop or place is taken */
  freeRects(W, b, SL, SWB) {
    const big = b.kind === 'airind', lim = big ? 8 : 3;
    const x0 = b.x0 + SWB + 1, z0 = b.z0 + SWB + 1, x1 = b.x1 - SWB - 1, z1 = b.z1 - SWB - 1;
    const nx = Math.floor(x1 - x0), nz = Math.floor(z1 - z0); if (nx < 10 || nz < 10) return [];
    const occ = new Uint8Array(nx * nz);
    const mark = (ax, az, bx, bz, pad) => {
      const i0 = Math.max(0, Math.floor(ax - pad - x0)), i1 = Math.min(nx - 1, Math.ceil(bx + pad - x0)), j0 = Math.max(0, Math.floor(az - pad - z0)), j1 = Math.min(nz - 1, Math.ceil(bz + pad - z0));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) occ[j * nx + i] = 1;
    };
    for (const bx of W.boxes) {
      if (bx.max.y < SL + 0.25 || bx.min.y > SL + 8) continue;
      if (bx.max.x < x0 - 3 || bx.min.x > x1 + 3 || bx.max.z < z0 - 3 || bx.min.z > z1 + 3) continue;
      mark(bx.min.x, bx.min.z, bx.max.x, bx.max.z, 2.5);
    }
    for (const p of W.parking.concat(W.lotSpots)) mark(p.x, p.z, p.x, p.z, 4.5);
    for (const d of W.doors) mark(d.x, d.z, d.x, d.z, 4);
    for (const n of W.ints) mark(n.x, n.z, n.x, n.z, (n.r || 3) + 3);
    for (const p of W.props) mark(p.x, p.z, p.x, p.z, 2);
    for (const p of W.map.pois) mark(p.x, p.z, p.x, p.z, 6);
    for (const L of W.locs) if ((L.x1 - L.x0) * (L.z1 - L.z0) < 2500) mark(L.x0, L.z0, L.x1, L.z1, 2);
    for (const s of W.shops) mark(s.x0, s.z0, s.x1, s.z1, 3);
    for (const [ax, az, bx, bz] of W.map.blds) mark(ax, az, bx, bz, 3);
    for (const p of [W.spawn, W.merylPos]) if (p) mark(p.x, p.z, p.x, p.z, 8);
    const out = [];
    const free = (i, j, w, d) => { for (let jj = j; jj < j + d; jj++) for (let ii = i; ii < i + w; ii++) if (occ[jj * nx + ii]) return false; return true; };
    const sizes = [];
    for (let w = big ? 40 : 26; w >= 10; w -= 2) for (let d = big ? 30 : 22; d >= 10; d -= 2) sizes.push([w, d]);
    sizes.sort((a, c) => c[0] * c[1] - a[0] * a[1]);
    for (const [w, d] of sizes) {
      if (out.length >= lim) break;
      for (let j = 0; j + d <= nz && out.length < lim; j += 2) for (let i = 0; i + w <= nx && out.length < lim; i += 2) {
        if (!free(i, j, w, d)) continue;
        out.push({ x0: x0 + i, z0: z0 + j, x1: x0 + i + w, z1: z0 + j + d });
        mark(x0 + i, z0 + j, x0 + i + w, z0 + j + d, 3);
      }
    }
    return out;
  },
  /* one new building on a free rectangle */
  put(K, b, r, rr, rf, ri, rp) {
    const { B, M, SL, col } = K, W = K.W;
    const w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    const face = cz < (b.z0 + b.z1) / 2 ? 'n' : 's';
    if (b.kind === 'airind') { this.hangar(K, r, rr, rf, rp); return; }
    if (b.kind === 'ind') {
      if (rr() < 0.35 && w >= 12 && d >= 12) {
        // a small tank farm: three silver tanks on a pad with a catwalk
        B.box(M.conc, w - 2, 0.25, d - 2, cx, SL, cz, { uv: [4, 4] });
        const n = Math.min(3, Math.floor((w - 2) / 5.5)), rad = Math.min(2.4, (d - 4) / 2);
        for (let k = 0; k < n; k++) {
          const x = r.x0 + 1 + 2.75 + k * 5.5, h = rf(7, 10);
          B.cyl(M.metal, rad, rad, h, x, SL + 0.25, cz, 18);
          B.cyl(M.white, rad * 0.98, rad, 0.5, x, SL + 0.25 + h, cz, 18);
          for (let y = 1.5; y < h; y += 1.6) B.cyl(M.dark, rad + 0.04, rad + 0.04, 0.08, x, SL + 0.25 + y, cz, 18, { cast: false });
          col(x - rad, SL, cz - rad, x + rad, SL + h + 0.5, cz + rad);
        }
        B.box(M.metal, w - 3, 0.12, 0.9, cx, SL + 7, cz - rad - 0.5, { cast: false });
        W.map.blds.push([r.x0 + 1, r.z0 + 1, r.x1 - 1, r.z1 - 1]);
        return;
      }
      // a metal shed with a roll-up door
      const h = rf(5, 7.5), m = rp([M.corr, M.corrG, M.corrR]);
      B.box(m, w - 1, h, d - 1, cx, SL, cz, { uv: [3, 3] });
      col(r.x0 + 0.5, SL, r.z0 + 0.5, r.x1 - 0.5, SL + h, r.z1 - 0.5);
      B.box(M.roof, w - 0.6, 0.3, d - 0.6, cx, SL + h, cz, { uv: [8, 8] });
      const fz = face === 'n' ? r.z0 + 0.45 : r.z1 - 0.45;
      B.box(M.dark, Math.min(5, w - 4), Math.min(4.2, h - 1), 0.08, cx, SL, fz, { cast: false });
      for (let y = 0.4; y < Math.min(4.2, h - 1); y += 0.3) B.box(M.black, Math.min(5, w - 4), 0.03, 0.1, cx, SL + y, fz, { cast: false });
      W.map.blds.push([r.x0 + 0.5, r.z0 + 0.5, r.x1 - 0.5, r.z1 - 0.5]);
      return;
    }
    // apartment blocks and offices; in commercial blocks now and then a mid-rise
    const tall = b.kind === 'com' && w >= 14 && d >= 14 && rr() < 0.45;
    const floors = tall ? ri(6, 11) : b.kind === 'com' ? ri(2, 5) : ri(2, 4), h = floors * 3.4;
    const tex = tall ? rp(['office', 'tower', 'office']) : rp(['apt', 'apt2', 'apt3', 'brick', 'office', 'stucco']);
    const color = tex === 'brick' ? rp(['#ffffff', '#f0e2d8', '#e6d6c8']) : tex === 'office' ? rp(['#e9eef2', '#dfe6e0', '#efe9dc']) : tex === 'tower' ? rp(['#ffffff', '#e8eef3', '#dfe4e8']) : rp(this.PAL);
    const X0 = r.x0 + 1, X1 = r.x1 - 1, Z0 = r.z0 + 1, Z1 = r.z1 - 1;
    B.box(K.fac(tex, color), X1 - X0, h, Z1 - Z0, cx, SL, cz, { uv: this.TILE[tex], uvy: SL, uvx: X0, uvz: Z0 });
    const cb = col(X0, SL, Z0, X1, SL + h, Z1); cb.bld = color;
    B.box(M.roof, X1 - X0 + 0.3, 0.3, Z1 - Z0 + 0.3, cx, SL + h, cz, { uv: [8, 8] });
    // a darker ground floor band and an entrance canopy on the street side
    const fz = face === 'n' ? Z0 : Z1, dir = face === 'n' ? -1 : 1;
    B.box(M.concD, X1 - X0 + 0.06, 0.5, Z1 - Z0 + 0.06, cx, SL, cz, { cast: false });
    B.box(M.dark, 2.4, 2.6, 0.1, cx, SL, fz + dir * 0.02, { cast: false });
    B.box(M.metal, 3.6, 0.16, 1.6, cx, SL + 2.9, fz + dir * 0.8);
    // rooftop: a stair and lift house, AC units, a water tank on the bigger ones
    const top = SL + h + 0.3;
    B.box(M.white, 3.2, 2.6, 3.2, X0 + 2.4, top, Z0 + 2.4);
    for (let k = 0; k < ri(1, 4); k++) B.box(M.metal, 1.4, 1.0, 1.1, rf(X0 + 4.5, X1 - 1.5), top, rf(Z0 + 1.5, Z1 - 1.5));
    if (w * d > 260 && rr() < 0.6) { const tx = X1 - 2.5, tz = Z1 - 2.5; for (const [a, c] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) B.box(M.metal, 0.15, 2.2, 0.15, tx + a, top, tz + c); B.cyl(K.W._lm ? K.W._lm.tank : M.wood, 1.4, 1.4, 2.4, tx, top + 2.2, tz, 14); }
    if (tall) for (let y = SL + 6.8; y < SL + h - 1; y += 6.8) B.box(M.white, X1 - X0 + 0.25, 0.22, Z1 - Z0 + 0.25, cx, y, cz, { cast: false });
    if (typeof Landmarks !== 'undefined' && !tall) { try { Landmarks.dress(K, X0, Z0, X1, Z1, SL, h, tex, color, face); } catch (e) { } }
    W.map.blds.push([X0, Z0, X1, Z1]);
  },
  /* the airport yard: arched hangars and cargo sheds (kept under the H-1 deck where it passes over) */
  hangar(K, r, rr, rf, rp) {
    const { B, M, SL, col } = K, W = K.W;
    const X0 = r.x0 + 1, X1 = r.x1 - 1, Z0 = r.z0 + 1, Z1 = r.z1 - 1, w = X1 - X0, d = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
    const underDeck = Z1 > -74 && Z0 < -46, cap = underDeck ? 8.6 : 14;
    const wallM = rp([M.corr, M.corrG, M.corr, M.corrR]);
    if (w >= 18 && d >= 14 && !underDeck) {
      // an arched hangar: walls, a half-round roof across the short side, big sliding doors
      const span = Math.min(w, d), along = w >= d, wallH = Math.min(cap - span / 2, rf(3.5, 5));
      const rad = span / 2, h = wallH + rad;
      B.box(wallM, w, wallH, d, cx, SL, cz, { uv: [3, 3] });
      const roof = new THREE.CylinderGeometry(rad, rad, along ? w : d, 24, 1, false, 0, Math.PI);
      roof.rotateZ(Math.PI / 2); if (!along) roof.rotateY(Math.PI / 2);
      // the half cylinder's flat side faces down
      roof.computeBoundingBox(); const bb = roof.boundingBox;
      roof.translate(cx - (bb.min.x + bb.max.x) / 2, SL + wallH - bb.min.y, cz - (bb.min.z + bb.max.z) / 2);
      uvWorld(roof, 3, 3); B.geo(M.corr, roof);
      col(X0, SL, Z0, X1, SL + h, Z1);
      // doors on both ends of the arch, with a dark gap where one stands open
      for (const s of [-1, 1]) {
        if (along) { B.box(M.dark, 0.1, wallH + rad * 0.7, d * 0.8, s < 0 ? X0 - 0.04 : X1 + 0.04, SL, cz, { cast: false }); B.box(M.black, 0.12, wallH + rad * 0.5, d * 0.2, s < 0 ? X0 - 0.06 : X1 + 0.06, SL, cz + d * 0.12, { cast: false }); }
        else { B.box(M.dark, w * 0.8, wallH + rad * 0.7, 0.1, cx, SL, s < 0 ? Z0 - 0.04 : Z1 + 0.04, { cast: false }); B.box(M.black, w * 0.2, wallH + rad * 0.5, 0.12, cx + w * 0.12, SL, s < 0 ? Z0 - 0.06 : Z1 + 0.06, { cast: false }); }
      }
      // ribs over the arch
      const n = Math.floor((along ? w : d) / 4);
      for (let k = 1; k < n; k++) {
        const rib = new THREE.TorusGeometry(rad + 0.05, 0.08, 6, 20, Math.PI);
        if (along) { rib.rotateY(Math.PI / 2); rib.translate(X0 + k * (w / n), SL + wallH, cz); }
        else rib.translate(cx, SL + wallH, Z0 + k * (d / n));
        B.geo(M.metal, rib, { cast: false });
      }
      W.map.blds.push([X0, Z0, X1, Z1]);
      return;
    }
    // a flat cargo shed with loading docks
    const h = Math.min(cap, rf(6, 9));
    B.box(wallM, w, h, d, cx, SL, cz, { uv: [3, 3] });
    col(X0, SL, Z0, X1, SL + h, Z1);
    B.box(M.roof, w + 0.3, 0.3, d + 0.3, cx, SL + h, cz, { uv: [8, 8] });
    const nDock = Math.max(1, Math.floor(w / 6));
    for (let k = 0; k < nDock; k++) {
      const x = X0 + (k + 0.5) * (w / nDock);
      B.box(M.dark, 3, 3.4, 0.08, x, SL + 1.2, Z1 + 0.04, { cast: false });
      B.box(M.concD, 3.6, 1.2, 1.4, x, SL, Z1 + 0.7, { col: true });
      B.box(M.yellowP, 0.12, 1.2, 0.12, x - 1.9, SL, Z1 + 1.35, { cast: false });
    }
    W.map.blds.push([X0, Z0, X1, Z1]);
  },
  /* the curtain-wall textures: two floors per tile, mullions, spandrel bands, a few lit or blind panes */
  glassTex(base, band, seed) {
    return Tex.make(128, 128, (g, w, h) => {
      const r = mulberry32(seed);
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let f = 0; f < 2; f++) {
        const y0 = f * 64;
        g.fillStyle = band; g.fillRect(0, y0 + 50, w, 14);
        for (let k = 0; k < 8; k++) {
          const v = r(); g.fillStyle = v < 0.12 ? 'rgba(255,240,200,0.35)' : v < 0.3 ? 'rgba(20,30,40,0.35)' : 'rgba(255,255,255,' + (0.04 + r() * 0.08).toFixed(2) + ')';
          g.fillRect(k * 16 + 1, y0 + 2, 14, 47);
        }
      }
      g.fillStyle = 'rgba(210,216,222,0.9)'; for (let k = 0; k <= 8; k++) g.fillRect(k * 16 - 1, 0, 2, h);
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
  },
  /* downtown Honolulu, east past the sound wall: a grid of towers rising toward the middle */
  downtown(K, rr, rf, ri, rp) {
    const { B, M } = K;
    const G = [['#5f7f96', '#2c3a46'], ['#3e5a70', '#d8dde1'], ['#8aa3b4', '#4a565e'], ['#7a8f8a', '#e9e6df'], ['#6b7f99', '#1f2a33']];
    const glass = G.map((c, i) => MAT.std('#ffffff', 0.18, 0.55, { map: this.glassTex(c[0], c[1], 777 + i) }));
    const conc = ['#ffffff', '#e8eef3', '#dfe4e8', '#efe9dc', '#e3d9cb'];
    const CX = 920, CZ = -20;
    for (let bx = 520; bx < 1420; bx += 44) {
      for (let bz = -150; bz < 112; bz += 44) {
        // each street block holds one to three buildings
        const n = rr() < 0.35 ? 1 : rr() < 0.7 ? 2 : 3;
        for (let k = 0; k < n; k++) {
          const w = n === 1 ? rf(20, 30) : rf(12, 18), d = n === 3 ? rf(10, 14) : rf(14, 28);
          const x = bx + 4 + (n === 1 ? 16 : k % 2 ? 26 : 9) + rf(-1.5, 1.5), z = bz + 4 + (n === 3 ? (k < 2 ? 8 : 26) : 16) + rf(-1.5, 1.5);
          const dist = Math.hypot((x - CX) / 1.3, z - CZ), core = Math.max(0, 1 - dist / 420);
          const h = rf(14, 34) + core * core * rf(60, 150) + (rr() < 0.06 ? rf(30, 60) : 0);
          if (rr() < 0.55) {
            const gm = rp(glass);
            B.box(gm, w, h, d, x, 0, z, { cast: false, uv: [16, 7.2], uvx: x, uvz: z });
          } else {
            const tex = rp(['tower', 'office', 'apt3', 'tower']), c = rp(conc);
            B.box(K.fac(tex, c), w, h, d, x, 0, z, { uv: this.TILE[tex], uvx: x - w / 2, uvz: z - d / 2, cast: false });
          }
          B.box(M.roof, w + 0.4, 0.5, d + 0.4, x, h, z, { cast: false, uv: [8, 8] });
          // a podium at the street, then crowns: setbacks, a spire, a sign frame or a helipad
          B.box(M.concD, w + 1.2, 4.2, d + 1.2, x, 0, z, { cast: false, uv: [4, 4] });
          const t = rr();
          if (t < 0.28 && h > 40) { const sh = rf(6, 14); B.box(rp(glass), w * 0.66, sh, d * 0.66, x, h + 0.5, z, { cast: false, uv: [16, 7.2], uvx: x, uvz: z }); B.box(M.roof, w * 0.66 + 0.3, 0.4, d * 0.66 + 0.3, x, h + 0.5 + sh, z, { cast: false }); }
          else if (t < 0.42 && h > 70) B.cyl(M.metal, 0.25, 0.7, rf(14, 26), x, h + 0.5, z, 8, { cast: false });
          else if (t < 0.55) { B.box(M.metal, 0.3, 4, 0.3, x - w * 0.3, h + 0.5, z, { cast: false }); B.box(M.metal, 0.3, 4, 0.3, x + w * 0.3, h + 0.5, z, { cast: false }); B.box(M.metal, w * 0.62, 0.3, 0.3, x, h + 4.5, z, { cast: false }); }
          else if (t < 0.65 && h > 50) B.cyl(M.dark, Math.min(w, d) * 0.3, Math.min(w, d) * 0.3, 0.25, x, h + 0.5, z, 20, { cast: false });
          else { for (let q = 0; q < 3; q++) B.box(M.metal, 2.2, 1.6, 1.8, x + rf(-w / 3, w / 3), h + 0.5, z + rf(-d / 3, d / 3), { cast: false }); }
        }
      }
    }
    // a few towers on the lower slopes of the valley behind Kalihi, where the hills are still gentle
    for (let k = 0; k < 14; k++) {
      const x = rf(-260, 470), z = rf(-182, -172), w = rf(12, 18), d = rf(10, 14), h = rf(18, 36);
      const tex = rp(['apt', 'apt3', 'office', 'stucco']), c = rp(this.PAL);
      B.box(K.fac(tex, c), w, h + 4, d, x, -2, z, { uv: this.TILE[tex], uvy: -2, uvx: x - w / 2, uvz: z - d / 2, cast: false });
      B.box(M.roof, w + 0.3, 0.4, d + 0.3, x, h + 2, z, { cast: false, uv: [8, 8] });
    }
  }
};
{
  const base = buildOahu;
  buildOahu = function () {
    const W = base.apply(this, arguments);
    try { Skyline.run(W); } catch (e) { console.warn('Skyline', e); }
    return W;
  };
}
