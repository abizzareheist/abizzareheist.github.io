'use strict';
/* =========================================================
   landmarks.js — a bigger, more lived-in Oahu.
   - Apartment blocks each dressed their own way: balconies,
     AC units, parapets, water tanks, fire escapes, billboards.
   - Keehi Beach: walk straight into the sea.
   - The fishing pier, and Pier 38 with a fish market, boats,
     stacked containers and a lighthouse you can climb.
   - The Hale Moana Hotel: lobby, sky lounge, a suite to rent,
     stairs, a working elevator and a rooftop pool.
   - Waterfront Plaza: a big fountain. Toss a coin, make a wish.
   buildOahu() calls Landmarks.build() before the batch flushes.
   Swimming and Crush live in sea.js.
   ========================================================= */

/* ---------- facade textures for the new building styles ---------- */
Object.assign(OT, {
  apt2() {
    return this.get('apt2', 256, 256, (g, w, h) => {
      g.fillStyle = '#f5f2ec'; g.fillRect(0, 0, w, h); Tex.speckle(g, w, h, 1800, ['#e7e2d8', '#fbf9f4', '#ece7dd'], 1, 3, 0.5);
      for (const x of [34, 140]) {
        g.fillStyle = '#e3ddd1'; g.fillRect(x - 7, 40, 96, 172);
        g.fillStyle = '#28323c'; g.fillRect(x, 46, 82, 160);
        g.fillStyle = 'rgba(165,200,222,.38)'; g.fillRect(x + 4, 50, 35, 152); g.fillRect(x + 43, 50, 35, 152);
        g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x + 4, 50, 35, 3); g.fillRect(x + 43, 50, 35, 3);
        g.fillStyle = '#d8d2c6'; g.fillRect(x + 39, 46, 4, 160);
      }
      g.fillStyle = '#e4dfd4'; g.fillRect(0, h - 26, w, 8); g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, h - 18, w, 18);
    });
  },
  apt3() {
    return this.get('apt3', 256, 256, (g, w, h) => {
      g.fillStyle = '#ecebe6'; g.fillRect(0, 0, w, h); Tex.speckle(g, w, h, 1600, ['#dddcd6', '#f7f6f2'], 1, 3, 0.5);
      g.fillStyle = '#c9c7c0'; g.fillRect(0, 64, w, 4); g.fillRect(0, 176, w, 6);
      g.fillStyle = '#1f2830'; g.fillRect(0, 72, w, 100);
      const gr = g.createLinearGradient(0, 72, 0, 172); gr.addColorStop(0, 'rgba(180,210,230,.45)'); gr.addColorStop(1, 'rgba(90,120,140,.2)'); g.fillStyle = gr; g.fillRect(0, 74, w, 96);
      g.fillStyle = '#b8b6af'; for (let x = 0; x < w; x += 64) g.fillRect(x, 72, 5, 100);
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 182, w, 20);
    });
  },
  brick() {
    return this.get('brick', 256, 256, (g, w, h) => {
      g.fillStyle = '#7d3a2a'; g.fillRect(0, 0, w, h);
      const rr = mulberry32(21);
      for (let y = 0, row = 0; y < h; y += 12, row++) for (let x = (row % 2) * -16; x < w; x += 32) { const v = rr(); g.fillStyle = `rgb(${150 + v * 40 | 0},${66 + v * 26 | 0},${48 + v * 18 | 0})`; g.fillRect(x + 1, y + 1, 30, 10); }
      g.fillStyle = '#e8e2d4'; g.fillRect(72, 46, 112, 10); g.fillRect(68, 178, 120, 9);
      g.fillStyle = '#f1ede4'; g.fillRect(78, 56, 100, 122);
      g.fillStyle = '#26303a'; g.fillRect(84, 62, 88, 110);
      g.fillStyle = 'rgba(170,200,220,.35)'; g.fillRect(88, 66, 38, 102); g.fillRect(130, 66, 38, 102);
      g.fillStyle = '#f1ede4'; g.fillRect(126, 62, 4, 110); g.fillRect(84, 114, 88, 4);
    });
  },
  office() {
    return this.get('office', 256, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#3e5a6e'); gr.addColorStop(0.5, '#7d9db2'); gr.addColorStop(0.55, '#4a6880'); gr.addColorStop(1, '#2f4658');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(i * 90, h); g.lineTo(i * 90 + 60, 0); g.lineTo(i * 90 + 90, 0); g.lineTo(i * 90 + 30, h); g.fill(); }
      g.fillStyle = '#c8cdd0'; g.fillRect(0, 0, w, 6); g.fillRect(0, 200, w, 56); g.fillRect(0, 0, 6, h); g.fillRect(w - 6, 0, 6, h);
      g.fillStyle = '#b5bbbf'; g.fillRect(0, 206, w, 3);
    });
  },
  stucco() {
    return this.get('stucco', 256, 256, (g, w, h) => {
      g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h); Tex.speckle(g, w, h, 3500, ['#e6dfd0', '#faf6ee', '#ebe3d4'], 1, 4, 0.55);
      g.fillStyle = '#e0d6c4'; g.beginPath(); g.moveTo(80, 190); g.lineTo(80, 92); g.arc(128, 92, 48, Math.PI, 0); g.lineTo(176, 190); g.closePath(); g.fill();
      g.fillStyle = '#2a3440'; g.beginPath(); g.moveTo(88, 186); g.lineTo(88, 94); g.arc(128, 94, 40, Math.PI, 0); g.lineTo(168, 186); g.closePath(); g.fill();
      g.fillStyle = 'rgba(170,200,220,.35)'; g.fillRect(92, 96, 34, 86); g.fillRect(130, 96, 34, 86);
      g.fillStyle = '#5f8f7a'; g.fillRect(52, 88, 26, 100); g.fillRect(178, 88, 26, 100);
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 92; y < 186; y += 8) { g.fillRect(54, y, 22, 2); g.fillRect(180, y, 22, 2); }
      g.fillStyle = '#d6cbb6'; g.fillRect(76, 188, 104, 8);
    });
  },
  hotel() {
    return this.get('hotel', 256, 256, (g, w, h) => {
      g.fillStyle = '#f7f4ee'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#25313c'; g.fillRect(24, 20, 208, 170);
      g.fillStyle = 'rgba(170,205,230,.42)'; g.fillRect(30, 26, 96, 160); g.fillRect(130, 26, 96, 160);
      g.fillStyle = '#ddd6c8'; g.fillRect(126, 20, 4, 170);
      g.fillStyle = '#e9e4da'; g.fillRect(0, 190, w, 20);
      g.fillStyle = 'rgba(150,195,212,.7)'; g.fillRect(8, 212, w - 16, 38);
      g.fillStyle = '#c9c3b6'; g.fillRect(0, 208, w, 4);
      g.fillStyle = '#efe9de'; g.fillRect(0, 250, w, 6);
    });
  },
  sand() { return this.get('sand', 256, 256, (g, w, h) => { g.fillStyle = '#e3d2a8'; g.fillRect(0, 0, w, h); Tex.speckle(g, w, h, 9000, ['#d6c294', '#eedfb9', '#cdb886', '#f3e7c8'], 1, 3, 0.7); }); },
  planks() {
    return this.get('planks', 256, 256, (g, w, h) => {
      for (let x = 0; x < w; x += 32) { const v = ((x * 37) % 23) / 23; g.fillStyle = `rgb(${128 + v * 30 | 0},${96 + v * 22 | 0},${66 + v * 14 | 0})`; g.fillRect(x, 0, 30, h); g.fillStyle = 'rgba(40,25,15,.55)'; g.fillRect(x + 30, 0, 2, h); }
      Tex.speckle(g, w, h, 2000, ['#5a4030', '#b89a72'], 1, 3, 0.25);
      g.fillStyle = 'rgba(40,25,15,.6)'; for (let x = 0; x < w; x += 32) { g.fillRect(x + 6, 40, 3, 3); g.fillRect(x + 21, 40, 3, 3); g.fillRect(x + 6, 200, 3, 3); g.fillRect(x + 21, 200, 3, 3); }
    });
  },
  paver() {
    return this.get('paver', 256, 256, (g, w, h) => {
      g.fillStyle = '#7d7468'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) { const o = (y / 32) % 2 ? 32 : 0, v = hash2(x + o, y); g.fillStyle = `rgb(${150 + v * 40 | 0},${132 + v * 34 | 0},${112 + v * 30 | 0})`; g.fillRect(x + o + 1, y + 1, 62, 30); }
      Tex.speckle(g, w, h, 2500, ['#8a8070', '#b8ad98'], 1, 2, 0.5);
    });
  },
  streak() {
    return this.get('streak', 64, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h); const rr = mulberry32(31);
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + rr() * 0.5})`; g.fillRect(rr() * w, rr() * h, 1 + rr() * 2.5, 30 + rr() * 80); }
    });
  }
});

const PIER_DECK = 0.95;
const LM_ADS = [['SPAM MUSUBI · 2 FOR $5', '#b8302a'], ['KALIHI CREDIT UNION', '#1f4f8a'], ['SURF REPORT · CALL 808-SURF', '#127a7a'], ['HAWAIIAN SUN · ICE COLD', '#e2862b'],
  ['ALOHA AUTO INSURANCE', '#2c3e50'], ['KEEHI LAGOON BOAT TOURS', '#1f8a8a'], ['HALE MOANA HOTEL · OCEANFRONT', '#8a6a2a'], ['ONO POKE · OPEN LATE', '#127a5a'], ['RIDE DA BUS · ROUTE 19', '#d9a52a']];

const Landmarks = {
  // spots on the waterfront kept clear of the old palms and benches
  reserved: [[112, 95, 160, 123.2], [-44, 116, -36, 123.2], [193, 116, 209, 123.2]],
  circles: [[70, 110, 8.5]],
  railGaps: [[-150, -96], [-42.2, -37.8], [195.8, 206.2]],
  open(x, z) {
    for (const [a, b, c, d] of this.reserved) if (x > a && x < c && z > b && z < d) return false;
    for (const [cx, cz, r] of this.circles) if (Math.hypot(x - cx, z - cz) < r) return false;
    return true;
  },
  mats(K) {
    const W = K.W; if (W._lm) return W._lm;
    const std = K.std, M = K.M;
    const sheetTex = OT.streak().clone(); sheetTex.needsUpdate = true; sheetTex.wrapS = sheetTex.wrapT = THREE.RepeatWrapping; sheetTex.repeat.set(6, 1);
    const jetTex = OT.streak().clone(); jetTex.needsUpdate = true; jetTex.wrapS = jetTex.wrapT = THREE.RepeatWrapping; jetTex.repeat.set(1, 3);
    return W._lm = {
      rail: std('#3b3f44', 0.5, 0.6), railW: std('#f2f0ea', 0.6, 0.2), alu: std('#c9ced2', 0.35, 0.7), cap: std('#e2dbcc', 0.9), pot: std('#a0522d', 0.85),
      ac: std('#dcddd8', 0.6, 0.3), grille: std('#55585c', 0.6, 0.4), tank: std('#ffffff', 0.85, 0, { map: OT.planks() }), band: std('#2e2e2e', 0.5, 0.6),
      sand: std('#c9bc9c', 1, 0, { map: OT.sand() }), deck: std('#ffffff', 0.85, 0, { map: OT.planks() }), pile: std('#4a3a2c', 0.9), paver: std('#ffffff', 0.9, 0, { map: OT.paver(), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
      marble: std('#eeebe5', 0.22, 0.05), carpet: std('#7a2a34', 0.95), carpet2: std('#28445f', 0.95), woodP: std('#8a5a34', 0.55), woodL: std('#c49a6c', 0.6),
      brass: std('#c9a227', 0.3, 0.9), hotel: std('#ffffff', 0.8, 0, { map: OT.hotel() }), steel: std('#b9bec3', 0.3, 0.85),
      poolW: std('#2fb2d8', 0.05, 0.1, { transparent: true, opacity: 0.8 }), poolTile: std('#86d6e8', 0.35), stone: std('#a59e90', 0.85), basin: std('#b9b2a4', 0.6), basinD: std('#b9b2a4', 0.6, 0, { side: THREE.DoubleSide }),
      sandTop: std('#c9bc9c', 1, 0, { map: OT.sand(), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
      waterF: std('#7fcbe6', 0.05, 0.1, { transparent: true, opacity: 0.75 }),
      sheet: new THREE.MeshBasicMaterial({ map: sheetTex, color: '#e6f7ff', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }),
      jet: new THREE.MeshBasicMaterial({ map: jetTex, color: '#e6f7ff', transparent: true, opacity: 0.85, depthWrite: false }),
      c4: std('#cdbd8c', 0.85), pipe: std('#7c8288', 0.4, 0.8), roofDeck: std('#ffffff', 0.9, 0, { map: OT.planks() }), parapet: std('#b3ada2', 0.8),
      red: std('#c0392b', 0.6), white: M.white, lamp: MAT.basic('#fff3cf'), hull: std('#f4f4f2', 0.35, 0.1), navy: std('#1d3a5a', 0.5, 0.2), teal: std('#2a8a8a', 0.5, 0.2),
      cont: [std('#2a5fa8', 0.7, 0.4), std('#2f7a4a', 0.7, 0.4), std('#d9a52a', 0.7, 0.4), std('#a83228', 0.7, 0.4), std('#e07a2a', 0.7, 0.4)],
      cloth: ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#ff8ac0', '#ffffff', '#9b59b6'].map(c => std(c, 0.95, 0, { side: THREE.DoubleSide })),
      leaf: std('#3f8a3a', 0.85), flower: [std('#ff5a7a', 0.8), std('#ffd23a', 0.8), std('#ff8a3a', 0.8), std('#c86bff', 0.8)], ice: std('#e8f6ff', 0.2, 0.1),
      fish: [std('#c0c8d0', 0.3, 0.6), std('#d8604a', 0.5, 0.2), std('#7a9ab0', 0.35, 0.5)], glassT: M.glass, emWarm: M.emWarm, black: M.black, dark: M.dark
    };
  },

  /* ---------- an apartment block's own details ---------- */
  dress(K, x0, z0, x1, z1, y0, h, tex, color, face) {
    const { B, M } = K, L = this.mats(K), r = mulberry32((hash2(Math.round(x0 * 3), Math.round(z0 * 7)) * 4294967295) >>> 0);
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, top = y0 + h + 0.3, floors = Math.max(1, Math.round(h / 3.4));
    const fz = face === 'n' ? z0 : z1, dir = face === 'n' ? -1 : 1, bay = (K.TILE[tex] || [4])[0], nb = Math.max(1, Math.round(w / bay)), bw = w / nb;
    // a parapet round the roof
    if (tex !== 'apt' || r() < 0.4) {
      const pm = tex === 'office' ? L.alu : tex === 'brick' ? L.cap : M.white, ph = tex === 'office' ? 0.9 : 0.6;
      B.box(pm, w + 0.3, ph, 0.22, cx, top, z0 - 0.04); B.box(pm, w + 0.3, ph, 0.22, cx, top, z1 + 0.04);
      B.box(pm, 0.22, ph, d, x0 - 0.04, top, cz); B.box(pm, 0.22, ph, d, x1 + 0.04, top, cz);
    }
    // balconies on the street side: solid, glass or railings
    const balc = new Set();
    if ((tex === 'apt' || tex === 'apt2' || tex === 'stucco') && floors >= 2 && r() < 0.8) {
      const style = Math.floor(r() * 3), slab = tex === 'stucco' ? L.cap : M.white, deep = 0.95, rail = r() < 0.5 ? L.rail : L.railW;
      for (let f = 1; f < floors; f++) for (let k = 0; k < nb; k++) {
        if (r() < 0.2) continue;
        balc.add(f * 100 + k);
        const bx = x0 + (k + 0.5) * bw, y = y0 + f * 3.4, wd = Math.min(bw - 0.6, 3.2), fo = fz + dir * deep, mid = fz + dir * deep / 2;
        B.box(slab, wd, 0.14, deep, bx, y - 0.14, mid);
        if (style === 0) { B.box(slab, wd, 0.95, 0.1, bx, y, fo); B.box(slab, 0.1, 0.95, deep, bx - wd / 2 + 0.05, y, mid); B.box(slab, 0.1, 0.95, deep, bx + wd / 2 - 0.05, y, mid); }
        else if (style === 1) { B.box(M.glass, wd, 0.9, 0.04, bx, y, fo, { cast: false }); B.box(L.alu, wd, 0.05, 0.07, bx, y + 0.92, fo); }
        else { for (const yy of [0.3, 0.62, 0.95]) B.box(rail, wd, 0.04, 0.04, bx, y + yy, fo); for (const s of [-1, 1]) { B.box(rail, 0.05, 1.0, 0.05, bx + s * (wd / 2 - 0.03), y, fo); B.box(rail, 0.04, 0.04, deep, bx + s * (wd / 2 - 0.03), y + 0.95, mid); } }
        const s = r();
        if (s < 0.25) { B.cyl(L.pot, 0.2, 0.15, 0.4, bx - wd / 2 + 0.45, y, fz + dir * 0.45, 8); const g = new THREE.IcosahedronGeometry(0.34, 0); g.translate(bx - wd / 2 + 0.45, y + 0.62, fz + dir * 0.45); B.geo(L.leaf, g); }
        else if (s < 0.4) { for (let q = 0; q < 3; q++) B.box(L.cloth[Math.floor(r() * L.cloth.length)], 0.45, 0.6, 0.02, bx - 0.6 + q * 0.6, y + 1.25, fz + dir * 0.7, { cast: false }); B.box(L.rail, wd - 0.2, 0.015, 0.015, bx, y + 1.86, fz + dir * 0.7); }
        else if (s < 0.5) { B.box(L.ac, 0.75, 0.55, 0.4, bx + wd / 2 - 0.6, y, fz + dir * 0.3); B.box(L.grille, 0.5, 0.42, 0.02, bx + wd / 2 - 0.6, y + 0.06, fz + dir * 0.51, { cast: false }); }
      }
    }
    // window AC units where there is no balcony
    if (tex !== 'office') for (let f = 0; f < floors; f++) for (let k = 0; k < nb; k++) {
      if (balc.has(f * 100 + k) || (f === 0 && tex === 'apt') || r() > 0.22) continue;
      const bx = x0 + (k + 0.5) * bw + (r() - 0.5) * 0.8, y = y0 + f * 3.4 + 0.85;
      B.box(L.ac, 0.7, 0.45, 0.45, bx, y, fz + dir * 0.22); B.box(L.grille, 0.52, 0.34, 0.02, bx, y + 0.05, fz + dir * 0.46, { cast: false });
    }
    // a front door with a little canopy
    if (tex !== 'brick' || r() < 0.5) {
      const dx = x0 + (Math.floor(nb / 2) + 0.5) * bw;
      B.box(L.dark, 1.3, 2.3, 0.08, dx, y0, fz + dir * 0.04, { cast: false });
      B.box(tex === 'office' ? L.alu : M.white, 2.4, 0.14, 1.3, dx, y0 + 2.6, fz + dir * 0.65);
    }
    // brick walk-ups: a fire escape down one side of the front
    if (tex === 'brick' && floors >= 2) {
      const ex = x0 + bw * 0.5;
      for (let f = 1; f < floors; f++) {
        const y = y0 + f * 3.4 - 0.1;
        B.box(L.band, bw * 0.9, 0.06, 1.1, ex, y, fz + dir * 0.55);
        for (const yy of [0.5, 1.0]) B.box(L.band, bw * 0.9, 0.04, 0.04, ex, y + yy, fz + dir * 1.08);
        const g = new THREE.BoxGeometry(0.7, 0.05, 3.6); g.rotateX(Math.atan2(3.4, 3.2)); g.rotateY(Math.PI / 2); g.translate(ex, y - 1.7, fz + dir * 0.55); B.geo(L.band, g);
      }
    }
    // the roof: water tank, dish, antenna or a billboard
    const roll = r(), ry = top;
    if ((tex === 'brick' || tex === 'apt' || tex === 'apt2') && roll < 0.45) {
      const tx = x0 + 2 + r() * (w - 4), tz = z0 + 2 + r() * (d - 4);
      for (const [ox, oz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) B.box(L.band, 0.12, 1.6, 0.12, tx + ox, ry, tz + oz);
      B.box(L.band, 2.0, 0.12, 2.0, tx, ry + 1.6, tz);
      B.cyl(L.tank, 1.05, 1.05, 2.0, tx, ry + 1.72, tz, 14); B.cyl(L.band, 1.08, 1.08, 0.06, tx, ry + 2.2, tz, 14); B.cyl(L.band, 1.08, 1.08, 0.06, tx, ry + 3.1, tz, 14);
      const cg = new THREE.ConeGeometry(1.15, 0.6, 14); cg.translate(tx, ry + 4.02, tz); B.geo(L.tank, cg);
    } else if (roll < 0.62) {
      const tx = x1 - 2.2, tz = cz;
      B.box(L.band, 0.08, 1.2, 0.08, tx, ry, tz);
      const dg = new THREE.SphereGeometry(0.65, 12, 6, 0, TAU, 0, 1.0); dg.rotateX(-1.1); dg.translate(tx, ry + 1.3, tz - 0.2); B.geo(M.white, dg);
      B.box(L.band, 0.05, 3.5, 0.05, x0 + 1.5, ry, z0 + 1.5); for (const yy of [1.5, 2.4, 3.2]) B.box(L.band, 0.9, 0.04, 0.04, x0 + 1.5, ry + yy, z0 + 1.5);
    } else if (roll < 0.78 && floors >= 2 && w > 10) {
      const [text, bg] = LM_ADS[Math.floor(r() * LM_ADS.length)], bx = cx, bz = fz - dir * 1.5;
      for (const s of [-1, 1]) B.box(L.band, 0.18, 4.4, 0.18, bx + s * 3.6, ry, bz);
      B.box(L.band, 8.0, 0.12, 0.6, bx, ry + 1.2, bz);
      K.sign(text, bx, ry + 3.1, bz + dir * 0.12, face === 'n' ? Math.PI : 0, 8.4, { bg, size: 56, pad: 22, maxH: 2.6 });
    } else if (tex !== 'office') {
      for (let k = 0; k < 1 + Math.floor(r() * 3); k++) { const x = x0 + 1.5 + r() * (w - 3), z = z0 + 1.5 + r() * (d - 3); B.box(L.ac, 1.4, 1.0, 1.1, x, ry, z); B.cyl(L.grille, 0.42, 0.42, 0.05, x, ry + 1.0, z, 12); }
    }
    if (tex === 'office') { const x = x0 + w * 0.3, z = cz; B.box(L.alu, Math.min(6, w * 0.4), 2.4, Math.min(5, d * 0.4), x, ry, z); }
  },

  /* ================= everything else ================= */
  build(K) {
    const W = K.W;
    W.bounds.maxZ = 520;
    W.water = []; W.ladders = []; W.lifts = [];
    const L = this.mats(K);
    // the sea floor: a gentle slope at the beach, deep water everywhere else past the sea wall
    W.seaFloor = (x, z) => {
      if (z < 123.05) return null;
      if (x > -150 && x < -96) return Math.max(-7, 0.15 - (z - 123) * 0.09);
      if (z < 126) return null;
      return -40;
    };
    this.seaWall(K, L);
    this.beach(K, L);
    this.fishingPier(K, L);
    this.pier38(K, L);
    this.hotel(K, L);
    this.plaza(K, L);
    this.buoys(K, L);
    // the island's names for these places come before the waterfront's
    const lc = (name, x0, z0, x1, z1, sub, o = {}) => W.locs.unshift(Object.assign({ name, x0, z0, x1, z1, sub }, o));
    lc('KEEHI LAGOON', -340, 126, 480, 520, 'Stay inside the buoys');
    lc('KEEHI BEACH', -150, 105, -96, 250, 'Swim at your own risk');
    lc('FISHING PIER', -44, 116, -36, 177, 'Keehi Lagoon');
    lc('PIER 38', 176, 116, 238, 217, 'Fish market and the lighthouse');
    lc('WATERFRONT PLAZA', 40, 96, 100, 123, 'Toss a coin in the fountain');
    lc('HALE MOANA HOTEL', 114, 95, 158, 123, 'Oceanfront · elevator to the rooftop pool', { inside: true });
    K.poi(70, 110, 'FOUNTAIN', '#7fd3ff', 'fountain'); K.poi(136, 108, 'HOTEL', '#ffd36b', 'bed'); K.poi(201, 170, 'PIER 38', '#e8c79a', 'anchor'); K.poi(231, 210, 'LIGHTHOUSE', '#ff8a6b', 'lighthouse'); K.poi(-123, 128, 'BEACH', '#ffe9a8', 'umbrella'); K.poi(204, 183, 'DEMOLITION', '#ff7a5a', 'bomb');
    W.updaters.push((dt, t) => this.tick(W, dt, t));
  },

  /* ---------- the sea wall: a ledge you can hop over, steel ladders back up ---------- */
  seaWall(K, L) {
    const { col, B } = K;
    col(-340, -8, 124, -150, 0.9, 126); col(-96, -8, 124, 480, 0.9, 126);
    for (const x of [-300, -205, -175, -70, 5, 32, 104, 166, 248, 300, 380, 450]) this.ladder(K, L, x, 126.25, 0.9, 0, V3(x, 0.9, 125.0));
  },
  /* a steel ladder up from the water; swimmers climb it with E (sea.js) */
  ladder(K, L, x, z, top, ry, to, faceX) {
    const { B } = K, along = !faceX;
    for (const s of [-0.24, 0.24]) B.box(L.steel, along ? 0.06 : 0.06, top + 2.6, 0.06, x + (along ? s : 0), -2.6, z + (along ? 0 : s));
    for (let y = -2.3; y < top; y += 0.32) B.box(L.steel, along ? 0.5 : 0.04, 0.04, along ? 0.04 : 0.5, x, y, z);
    const lad = { x, z, top: to }; K.W.ladders.push(lad);
    K.int({ x, y: -1.5, z, r: 1.9, opt: () => typeof Sea !== 'undefined' ? Sea.ladderOpt(lad) : null });
  },

  /* ---------- Keehi Beach ---------- */
  beach(K, L) {
    const { B, W, M, col, SL } = K, X0 = -150, X1 = -96;
    B.plane(L.sandTop, X0, 108, X1, 123.05, SL + 0.006, 6);
    const g = new THREE.PlaneGeometry(X1 - X0, 80, 6, 40); g.rotateX(-Math.PI / 2); g.translate((X0 + X1) / 2, 0, 123.05 + 40);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, W.seaFloor(clamp(p.getX(i), X0 + 0.01, X1 - 0.01), p.getZ(i)));
    g.computeVertexNormals(); uvWorld(g, 6, 6); B.geo(L.sand, g, { cast: false });
    // bollards keep cars off the sand
    for (let x = X0 + 0.7; x < X1; x += 1.5) { B.cyl(M.dark, 0.13, 0.15, 0.85, x, SL, 122.7, 8); col(x - 0.15, SL, 122.55, x + 0.15, SL + 0.85, 122.85); }
    // umbrellas, towels and boards
    const r = mulberry32(77);
    for (let k = 0; k < 7; k++) {
      const x = X0 + 5 + k * 7 + r() * 2, z = 112 + r() * 8, cm = L.cloth[k % L.cloth.length];
      B.cyl(M.white, 0.04, 0.04, 2.3, x, SL, z, 6);
      const cg = new THREE.ConeGeometry(1.5, 0.55, 10, 1, true); cg.translate(x, SL + 2.35, z); B.geo(cm, cg);
      B.box(L.cloth[(k + 3) % L.cloth.length], 0.9, 0.02, 1.8, x + 1.2, SL + 0.01, z + 0.6, { ry: r() - 0.5, cast: false });
      if (k % 2) { const bg = new THREE.CapsuleGeometry(0.26, 1.6, 4, 8); bg.scale(1, 1, 0.22); bg.translate(x - 1.5, SL + 0.95, z - 0.8); B.geo(L.cloth[(k + 5) % L.cloth.length], bg); }
    }
    // the lifeguard tower
    { const x = -123, z = 117.5, y = SL + 1.9;
      for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { B.box(L.railW, 0.14, 1.9, 0.14, x + ox * 0.95, SL, z + oz * 0.95); col(x + ox * 0.95 - 0.08, SL, z + oz * 0.95 - 0.08, x + ox * 0.95 + 0.08, y, z + oz * 0.95 + 0.08); }
      B.box(L.woodL, 2.4, 0.12, 2.4, x, y, z); col(x - 1.2, y - 0.1, z - 1.2, x + 1.2, y + 0.12, z + 1.2);
      B.box(L.red, 2.0, 1.7, 1.8, x, y + 0.12, z - 0.2); B.box(L.white, 2.3, 0.12, 2.3, x, y + 1.82, z - 0.2);
      for (let k = 0; k < 6; k++) { B.box(L.woodL, 0.8, 0.06, 0.3, x, SL + 0.32 * (k + 1) - 0.06, z + 1.4 + (5 - k) * 0.3); col(x - 0.4, SL, z + 1.25 + (5 - k) * 0.3, x + 0.4, SL + 0.32 * (k + 1), z + 1.55 + (5 - k) * 0.3); }
      K.sign('LIFEGUARD', x, y + 1.1, z + 0.71, 0, 1.6, { bg: '#c0392b', size: 44, pad: 10 });
    }
    // signs at the top of the sand
    B.box(L.woodP, 0.14, 2.6, 0.14, -142, SL, 111.5);
    K.sign('KEEHI BEACH', -142, SL + 2.25, 111.6, Math.PI, 2.8, { bg: '#127a7a', size: 56, pad: 14 });
    B.box(L.woodP, 0.14, 2.2, 0.14, -104, SL, 121.6);
    K.sign('DANGER · CRUSH LIVES PAST THE BUOYS', -104, SL + 1.95, 121.7, 0, 3.2, { bg: '#b8302a', size: 40, pad: 12 });
    K.sign('DANGER · CRUSH LIVES PAST THE BUOYS', -104, SL + 1.95, 121.5, Math.PI, 3.2, { bg: '#b8302a', size: 40, pad: 12 });
    for (const [x, z] of [[-146, 116], [-100, 113], [-131, 109.5]]) K.palmB(x, z, 8 + (x % 3), 600 + x);
  },

  /* ---------- a pier: steps up from the promenade, a plank deck on pilings, rails you can hop ---------- */
  pierDeck(K, L, x0, x1, z0, z1, o = {}) {
    const { B, col } = K, D = PIER_DECK, w = x1 - x0, cx = (x0 + x1) / 2;
    B.box(L.deck, w, 0.25, z1 - z0, cx, D - 0.25, (z0 + z1) / 2, { uv: [3, 3] });
    col(x0, D - 0.25, z0, x1, D, z1);
    for (let z = z0 + 1; z < z1; z += 4) for (const x of [x0 + 0.25, x1 - 0.25]) { B.cyl(L.pile, 0.2, 0.22, D + 4.2, x, -4.2, z, 8); col(x - 0.2, -6, z - 0.2, x + 0.2, D - 0.25, z + 0.2); }
    if (w > 6) for (let z = z0 + 1; z < z1; z += 4) for (let x = x0 + 3; x < x1 - 2; x += 3) B.cyl(L.pile, 0.18, 0.2, D + 4.2, x, -4.2, z, 8);
  },
  pierRail(K, L, x0, z0, x1, z1, gaps = []) {
    const { B, col } = K, D = PIER_DECK, along = Math.abs(x1 - x0) > Math.abs(z1 - z0), a0 = along ? x0 : z0, a1 = along ? x1 : z1;
    let segs = [[Math.min(a0, a1), Math.max(a0, a1)]];
    for (const [g0, g1] of gaps) segs = segs.flatMap(([s0, s1]) => g1 <= s0 || g0 >= s1 ? [[s0, s1]] : [[s0, g0], [g1, s1]].filter(([p, q]) => q - p > 0.3));
    for (const [s0, s1] of segs) {
      const L2 = s1 - s0, m = (s0 + s1) / 2;
      for (const yy of [0.5, 1.05]) B.box(L.woodL, along ? L2 : 0.08, 0.08, along ? 0.08 : L2, along ? m : x0, D + yy, along ? z0 : m);
      for (let s = s0; s <= s1 + 0.01; s += 2) B.box(L.woodL, 0.12, 1.1, 0.12, along ? s : x0, D, along ? z0 : s);
      if (along) col(s0, D, z0 - 0.08, s1, D + 1.1, z0 + 0.08); else col(x0 - 0.08, D, s0, x0 + 0.08, D + 1.1, s1);
    }
  },
  pierSteps(K, L, x0, x1) {
    const { B, col, SL } = K;
    for (let k = 0; k < 4; k++) { const y = SL + 0.2 * (k + 1), z0 = 120.2 + k * 0.7; B.box(L.deck, x1 - x0, y - SL, 0.7, (x0 + x1) / 2, SL, z0 + 0.35); col(x0, SL, z0, x1, y, z0 + 0.7); }
  },
  lampPost(K, L, x, z, y0) {
    const { B } = K; B.cyl(L.band, 0.07, 0.09, 3.6, x, y0, z, 8); B.box(L.band, 0.08, 0.08, 0.6, x, y0 + 3.55, z + 0.25);
    const g = new THREE.SphereGeometry(0.2, 10, 8); g.translate(x, y0 + 3.45, z + 0.5); B.geo(L.lamp, g, { cast: false });
  },

  fishingPier(K, L) {
    const x0 = -42, x1 = -38, z0 = 123.05, z1 = 176;
    this.pierSteps(K, L, x0, x1);
    this.pierDeck(K, L, x0, x1, z0, z1);
    this.pierRail(K, L, x0, z0 + 1, x0, z1); this.pierRail(K, L, x1, z0 + 1, x1, z1); this.pierRail(K, L, x0, z1, x1, z1);
    for (let z = 132; z < z1; z += 14) this.lampPost(K, L, x0 + 0.2, z, PIER_DECK);
    // fishing rods leaning on the rail
    for (const [z, s] of [[140, 1], [151, -1], [163, 1]]) { const g = new THREE.CylinderGeometry(0.012, 0.025, 3.2, 5); g.rotateX(s * 0.55); g.rotateZ(s * 0.3); g.translate(s > 0 ? x1 - 0.2 : x0 + 0.2, PIER_DECK + 1.4, z); K.B.geo(L.band, g); K.B.box(L.cloth[1], 0.5, 0.35, 0.35, s > 0 ? x1 - 0.6 : x0 + 0.6, PIER_DECK, z + 0.6); }
    this.ladder(K, L, x1 + 0.3, 172, PIER_DECK, 0, V3(-39.2, PIER_DECK, 172), true);
    this.ladder(K, L, x0 - 0.3, 150, PIER_DECK, 0, V3(-40.8, PIER_DECK, 150), true);
  },

  /* ---------- Pier 38: fish market, boats, containers, the lighthouse ---------- */
  pier38(K, L) {
    const { B, col, W, M, S } = K, D = PIER_DECK;
    const X0 = 196, X1 = 206, Z0 = 123.05, Z1 = 205, TX0 = 176, TX1 = 236, TZ1 = 215;
    this.pierSteps(K, L, X0, X1);
    this.pierDeck(K, L, X0, X1, Z0, Z1);
    this.pierDeck(K, L, TX0, TX1, Z1, TZ1);
    this.pierRail(K, L, X0, Z0 + 1, X0, Z1, [[155.5, 157.8]]); this.pierRail(K, L, X1, Z0 + 1, X1, Z1, [[150.5, 152.8]]);
    this.pierRail(K, L, TX0, Z1, X0, Z1); this.pierRail(K, L, X1, Z1, TX1, Z1);
    this.pierRail(K, L, TX0, TZ1, TX1, TZ1, [[220.8, 223.2]]); this.pierRail(K, L, TX0, Z1, TX0, TZ1); this.pierRail(K, L, TX1, Z1, TX1, TZ1);
    for (let z = 134; z < Z1; z += 16) { this.lampPost(K, L, X0 + 0.25, z, D); this.lampPost(K, L, X1 - 0.25, z + 8, D); }
    // bollards with mooring ropes
    for (const [x, z] of [[X0 + 0.5, 152], [X0 + 0.5, 162], [X1 - 0.5, 145], [X1 - 0.5, 158]]) B.cyl(L.band, 0.2, 0.24, 0.55, x, D, z, 10);
    // the fish market shed
    {
      const z0 = 127.5, z1 = 141.5;
      for (const [x, z] of [[X0 + 0.4, z0], [X1 - 0.4, z0], [X0 + 0.4, z1], [X1 - 0.4, z1], [X0 + 0.4, (z0 + z1) / 2], [X1 - 0.4, (z0 + z1) / 2]]) { B.cyl(M.white, 0.12, 0.12, 3.4, x, D, z, 8); col(x - 0.13, D, z - 0.13, x + 0.13, D + 3.4, z + 0.13); }
      const rg = new THREE.BoxGeometry(X1 - X0 + 1, 0.12, z1 - z0 + 1.2); rg.translate((X0 + X1) / 2, D + 3.45, (z0 + z1) / 2); B.geo(M.corrR, rg);
      for (const z of [131, 137]) {
        B.box(M.white, 5.5, 0.95, 1.1, (X0 + X1) / 2, D, z, { col: true });
        B.box(L.ice, 5.3, 0.08, 0.95, (X0 + X1) / 2, D + 0.95, z);
        for (let k = 0; k < 9; k++) { const fg = new THREE.SphereGeometry(0.22, 8, 5); fg.scale(1.6, 0.35, 0.6); fg.rotateY(0.4 * (k % 3) - 0.4); fg.translate((X0 + X1) / 2 - 2.2 + k * 0.55, D + 1.06, z + (k % 2 ? 0.2 : -0.2)); B.geo(L.fish[k % 3], fg); }
      }
      K.sign('PIER 38 · FISH MARKET', (X0 + X1) / 2, D + 3.0, z0 - 0.55, Math.PI, 6.2, { bg: '#1d3a5a', size: 52, pad: 16 });
      K.int({ x: (X0 + X1) / 2, y: D + 1.0, z: 131, r: 2.4, opt: () => ({ id: 'poke', text: 'Buy a poke bowl ($12): +35 health', fn: () => { if (OpenWorld.spend(12)) { Player.heal(35); UI.toast('Fresh ahi poke. +35 health.', 'gold', 2200); } } }) });
    }
    // two boats tied up: a fishing boat to the west, a yacht to the east, each with a gangway
    this.boat(K, L, 190.5, 157, 5.2, 15, 'fish');
    B.box(L.deck, 2.0, 0.12, 1.4, 194.9, D - 0.12, 156.6); col(193.6, D - 0.3, 155.9, 196.2, D - 0.05, 157.3);
    this.boat(K, L, 211.2, 151.6, 5.6, 19, 'yacht');
    B.box(L.deck, 2.4, 0.12, 1.4, 207.0, D - 0.12, 151.6); col(205.8, D - 0.3, 150.9, 208.2, D - 0.05, 152.3);
    // stacked containers and crates to climb on the west end of the T-head
    {
      const cont = (x, y, z, m, rot) => { const w = rot ? 6 : 2.4, d = rot ? 2.4 : 6; B.box(L.cont[m], w, 2.6, d, x, y, z, { uv: [2, 2] }); col(x - w / 2, y, z - d / 2, x + w / 2, y + 2.6, z + d / 2); for (let q = -2.4; q <= 2.4; q += 0.6) B.box(L.cont[m], rot ? 0.06 : 2.45, 2.5, rot ? 2.45 : 0.06, x + (rot ? q : 0), y + 0.05, z + (rot ? 0 : q)); };
      cont(179.4, D, 210.2, 0, false); cont(182.0, D, 210.2, 2, false); cont(180.7, D + 2.6, 210.2, 3, false);
      cont(188.5, D, 212.6, 1, true);
      const crate = (x, z, s, y = D) => { B.box(M.wood, s, s, s, x, y, z, { uv: [1, 1] }); col(x - s / 2, y, z - s / 2, x + s / 2, y + s, z + s / 2); };
      crate(185.2, 207.2, 1.0); crate(186.4, 207.2, 1.0); crate(186.4, 207.2, 1.0, D + 1.0); crate(184.0, 208.4, 0.9);
    }
    // a dockside crane
    {
      const x = 218, z = 212.5;
      for (const [ox, oz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) B.box(L.cont[2], 0.35, 9, 0.35, x + ox, D, z + oz);
      col(x - 1.6, D, z - 1.6, x + 1.6, D + 9, z + 1.6);
      B.box(L.cont[2], 3.6, 1.6, 3.6, x, D + 9, z); B.box(L.cont[2], 0.7, 0.7, 16, x, D + 10.2, z + 4.5);
      B.box(L.band, 0.04, 6.5, 0.04, x, D + 4.0, z + 11.5); B.box(L.band, 0.8, 0.5, 0.8, x, D + 3.6, z + 11.5);
    }
    // Kimo's demolition stall: C4 and pipe bombs, no questions asked (mayhem.js sells them)
    {
      const x0 = 202.6, x1 = 205.6, z0 = 180, z1 = 186.4, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      B.box(M.wood, 0.9, 1.05, z1 - z0 - 0.6, x0 + 0.45, D, cz, { col: true });
      B.box(L.cont[1], 0.06, 0.5, z1 - z0 - 0.7, x0 - 0.01, D + 0.4, cz);
      B.box(L.cont[3], 0.3, 2.6, z1 - z0, x1 - 0.15, D, cz, { col: true });
      for (const [px, pz] of [[x0 + 0.1, z0 + 0.1], [x0 + 0.1, z1 - 0.1], [x1 - 0.1, z0 + 0.1], [x1 - 0.1, z1 - 0.1]]) { B.box(M.metal, 0.1, 2.7, 0.1, px, D, pz); col(px - 0.06, D, pz - 0.06, px + 0.06, D + 2.7, pz + 0.06); }
      const rf = new THREE.BoxGeometry(x1 - x0 + 0.8, 0.1, z1 - z0 + 0.6); rf.rotateZ(-0.12); rf.translate(cx - 0.2, D + 2.8, cz); B.geo(L.cont[0], rf);
      for (let k = 0; k < 4; k++) { const z = z0 + 0.9 + k * 1.5; B.box(M.wood, 0.6, 0.45, 0.6, x1 - 0.7, D, z); B.box(L.red, 0.62, 0.08, 0.62, x1 - 0.7, D + 0.3, z); }
      for (let k = 0; k < 5; k++) B.box(L.c4, 0.28, 0.1, 0.18, x0 + 0.45, D + 1.05, z0 + 0.8 + k * 0.32);
      for (let k = 0; k < 4; k++) B.cyl(L.pipe, 0.05, 0.05, 0.26, x0 + 0.45, D + 1.05, z1 - 0.9 - k * 0.3, 8, { rz: Math.PI / 2 });
      K.sign("KIMO'S DEMOLITION", x0 - 0.44, D + 3.3, cz, -Math.PI / 2, 4.6, { bg: '#5a1d14', size: 46, pad: 12 });
      K.sign('C4 · PIPE BOMBS · NO REFUNDS', x0 - 0.04, D + 1.75, cz, -Math.PI / 2, 3.2, { bg: '#1b1b1b', size: 34, pad: 10 });
      K.int({ x: x0 - 0.6, y: D + 1.0, z: z0 + 1.6, r: 1.6, opt: () => typeof Boom !== 'undefined' ? Boom.shopOpt('c4') : null });
      K.int({ x: x0 - 0.6, y: D + 1.0, z: z1 - 1.6, r: 1.6, opt: () => typeof Boom !== 'undefined' ? Boom.shopOpt('pipebomb') : null });
    }
    this.lighthouse(K, L, 231, 210);
    for (const [x, z] of [[TX0 - 0.3, 212], [TX1 + 0.3, 208]]) this.ladder(K, L, x, z, D, 0, V3(x + (x < 200 ? 1.3 : -1.3), D, z), true);
    this.ladder(K, L, X0 - 0.3, 180, D, 0, V3(X0 + 1.2, D, 180), true); this.ladder(K, L, X1 + 0.3, 190, D, 0, V3(X1 - 1.2, D, 190), true);
    this.ladder(K, L, 222, TZ1 + 0.3, D, 0, V3(222, D, TZ1 - 1.2));
  },
  /* a moored boat with a walkable deck */
  boat(K, L, cx, cz, w, len, kind) {
    const { B, col, S } = K, deckY = PIER_DECK - 0.2, hullH = 2.1, bow = len * 0.28;
    // the outline seen from above, bow towards +z (s = -1 mirrors it for the deck, which is laid the other way up)
    const outline = s => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, -s * len / 2); sh.lineTo(w / 2, -s * len / 2); sh.lineTo(w / 2, s * (len / 2 - bow)); sh.quadraticCurveTo(w / 2, s * (len / 2 - bow * 0.3), 0, s * len / 2); sh.quadraticCurveTo(-w / 2, s * (len / 2 - bow * 0.3), -w / 2, s * (len / 2 - bow)); sh.closePath(); return sh; };
    const sh = outline(1);
    const hull = new THREE.ExtrudeGeometry(sh, { depth: hullH, bevelEnabled: false, curveSegments: 8 }); hull.rotateX(Math.PI / 2); hull.translate(cx, deckY, cz);
    B.geo(kind === 'yacht' ? L.hull : L.teal, hull);
    const stripe = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: false, curveSegments: 8 }); stripe.scale(1.01, 1.005, 1); stripe.rotateX(Math.PI / 2); stripe.translate(cx, deckY - hullH + 1.3, cz);
    B.geo(kind === 'yacht' ? L.navy : L.hull, stripe);
    const dk = new THREE.ShapeGeometry(outline(-1), 8); dk.rotateX(-Math.PI / 2); dk.translate(cx, deckY + 0.01, cz); uvWorld(dk, 3, 3); B.geo(L.deck, dk, { cast: false });
    col(cx - w / 2, -6, cz - len / 2, cx + w / 2, deckY, cz + len / 2 - bow);
    col(cx - w / 4, -6, cz + len / 2 - bow, cx + w / 4, deckY, cz + len / 2 - 0.8);
    if (kind === 'fish') {
      B.box(L.hull, w - 1.6, 2.2, 3.6, cx, deckY, cz + 0.8); col(cx - w / 2 + 0.8, deckY, cz - 1.0, cx + w / 2 - 0.8, deckY + 2.2, cz + 2.6);
      B.box(L.dark, w - 1.5, 0.6, 3.5, cx, deckY + 1.35, cz + 0.8, { cast: false }); B.box(L.navy, w - 1.2, 0.14, 4.0, cx, deckY + 2.2, cz + 0.8);
      B.cyl(L.band, 0.08, 0.1, 6.5, cx, deckY + 2.3, cz - 2, 6); B.box(L.band, 0.06, 0.06, 4.4, cx, deckY + 6.0, cz - 3.2, { rx: -0.5 });
      for (let k = 0; k < 3; k++) B.box(L.cloth[2 + k], 0.9, 0.5, 0.7, cx - 1.2 + k * 1.2, deckY, cz - 5.2);
      K.sign('LUCKY LOKE', cx + w / 2 + 0.02, deckY - 0.6, cz - 1, Math.PI / 2, 2.4, { color: '#ffffff', size: 54, pad: 6 });
    } else {
      B.box(L.hull, w - 1.2, 1.5, 9, cx, deckY, cz - 1); B.box(L.dark, w - 1.1, 0.55, 8.6, cx, deckY + 0.75, cz - 1, { cast: false });
      B.box(L.hull, w - 2.2, 1.2, 5, cx, deckY + 1.5, cz - 2); B.box(L.dark, w - 2.1, 0.45, 4.6, cx, deckY + 1.9, cz - 2, { cast: false });
      col(cx - w / 2 + 0.6, deckY, cz - 5.5, cx + w / 2 - 0.6, deckY + 1.5, cz + 3.5); col(cx - w / 2 + 1.1, deckY + 1.5, cz - 4.5, cx + w / 2 - 1.1, deckY + 2.7, cz + 0.5);
      K.sign('MAKANI', cx - w / 2 - 0.02, deckY - 0.5, cz + 3, -Math.PI / 2, 2.4, { color: '#1d3a5a', size: 60, pad: 6 });
    }
  },
  /* the lighthouse: a door at the bottom, a gallery to stand on at the top */
  lighthouse(K, L, x, z) {
    const { B, col, W, S } = K, D = PIER_DECK, H = 15;
    for (let k = 0; k < 5; k++) { const r0 = 2.0 - k * 0.12, r1 = 2.0 - (k + 1) * 0.12; B.cyl(k % 2 ? L.red : L.white, r1, r0, H / 5, x, D + k * H / 5, z, 20); }
    col(x - 1.7, D, z - 1.7, x + 1.7, D + H, z + 1.7);
    B.box(L.dark, 0.1, 2.1, 1.0, x - 1.9, D, z, { cast: false });
    const gy = D + H;
    B.cyl(L.band, 3.0, 2.2, 0.3, x, gy - 0.3, z, 20); col(x - 3, gy - 0.3, z - 3, x + 3, gy, z + 3);
    for (let a = 0; a < 16; a++) { const t = a / 16 * TAU; B.box(L.band, 0.05, 1.05, 0.05, x + Math.cos(t) * 2.9, gy, z + Math.sin(t) * 2.9); }
    const tr = new THREE.TorusGeometry(2.9, 0.04, 6, 32); tr.rotateX(Math.PI / 2); tr.translate(x, gy + 1.05, z); B.geo(L.band, tr);
    for (const [a, b, c, d] of [[-3, -3, 3, -2.85], [-3, 2.85, 3, 3], [-3, -3, -2.85, 3], [2.85, -3, 3, 3]]) col(x + a, gy, z + b, x + c, gy + 1.1, z + d);
    B.cyl(L.white, 1.15, 1.2, 0.8, x, gy, z, 16); col(x - 1.1, gy, z - 1.1, x + 1.1, gy + 3.2, z + 1.1);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.6, 16, 1, true), M_glassFor(K)); gl.position.set(x, gy + 1.6, z); S.add(gl);
    const lampM = MAT.basic('#fff2c2'); lampM.toneMapped = false;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), lampM); lamp.position.set(x, gy + 1.6, z); S.add(lamp);
    const dome = new THREE.ConeGeometry(1.35, 1.0, 16); dome.translate(x, gy + 2.9, z); B.geo(L.red, dome);
    // the rotating beam
    const beam = new THREE.Group(); beam.position.set(x, gy + 1.6, z); S.add(beam);
    const bm = new THREE.MeshBasicMaterial({ color: '#fff2c2', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    for (const s of [1, -1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(3.2, 46, 18, 1, true), bm); c.rotation.z = s * Math.PI / 2; c.position.x = -s * 23; beam.add(c); }
    this.beam = beam; this.beamMat = bm;
    K.int({ x: x - 2.3, y: D + 1.0, z, r: 1.8, opt: () => ({ id: 'lhUp', text: 'Climb the lighthouse', hold: 0.8, fn: () => this.hop(V3(x - 2.4, gy, z + 0.6), -Math.PI / 2) }) });
    K.int({ x: x - 2.2, y: gy + 1.0, z, r: 1.4, opt: () => ({ id: 'lhDown', text: 'Climb back down', hold: 0.6, fn: () => this.hop(V3(x - 2.6, D, z), Math.PI / 2) }) });
  },
  async hop(to, yaw) {
    if (this.hopping) return; this.hopping = true;
    Player.enabled = false; await UI.fade(true, 260);
    Player.pos.copy(to); Player.vel.set(0, 0, 0); Player.yaw = yaw; Player.onGround = true;
    Sfx.step(); await wait(120); await UI.fade(false, 300);
    Player.enabled = Input.locked; this.hopping = false;
  },

  /* ---------- the Hale Moana Hotel ---------- */
  hotel(K, L) {
    const { B, col, W, M, S, SL } = K;
    const X0 = 116, X1 = 156, Z0 = 100, Z1 = 118, FH = 4, F2 = SL + FH, F3 = SL + 2 * FH, F4 = SL + 3 * FH, RY = SL + 10 * FH;
    const shaft = [139.8, 109.8, 143.2, 113.2], st1 = [151.6, 102.4, 153.6, 107.4], st2 = [153.7, 102.4, 155.7, 107.4];
    const slab = (y, holes, mat, under) => {
      // a floor with holes cut out: split into strips along x by the hole edges
      const xs = [X0 + 0.15, X1 - 0.15]; for (const h of holes) xs.push(h[0], h[2]); xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length - 1; i++) {
        const a = xs[i], b = xs[i + 1]; if (b - a < 0.05) continue;
        let zs = [[Z0 + 0.15, Z1 - 0.15]];
        for (const h of holes) if (h[0] < b - 0.01 && h[2] > a + 0.01) zs = zs.flatMap(([p, q]) => h[3] <= p || h[1] >= q ? [[p, q]] : [[p, h[1]], [h[3], q]].filter(([u, v]) => v - u > 0.05));
        for (const [p, q] of zs) { B.box(mat, b - a, 0.3, q - p, (a + b) / 2, y - 0.3, (p + q) / 2, { uv: [4, 4] }); col(a, y - 0.3, p, b, y, q); if (under) B.box(under, b - a, 0.01, q - p, (a + b) / 2, y - 0.31, (p + q) / 2, { cast: false }); }
      }
    };
    // floors
    B.plane(L.marble, X0, Z0, X1, Z1, SL + 0.008, 3);
    slab(F2, [shaft, st1], L.woodP, M.drywall);
    slab(F3, [shaft, st2], L.carpet2, M.drywall);
    slab(RY, [shaft, [120, 104, 134, 114]], L.roofDeck);
    // the tower above the floors you can visit (its only way in is the elevator shaft)
    // (solid up to just under the pool, then only its outer walls, so the pool isn't cut by the tower's top)
    const TY = RY - 2.4;
    B.box(L.hotel, X1 - X0, TY - F4, Z1 - Z0, (X0 + X1) / 2, F4, (Z0 + Z1) / 2, { uv: [4, 4], uvy: F4, uvx: X0, uvz: Z0 });
    for (const [a, b, c, d] of [[X0, Z0, X1, Z0 + 0.3], [X0, Z1 - 0.3, X1, Z1], [X0, Z0, X0 + 0.3, Z1], [X1 - 0.3, Z0, X1, Z1]]) B.box(L.hotel, c - a, RY - TY, d - b, (a + c) / 2, TY, (b + d) / 2, { uv: [4, 4], uvy: F4, uvx: X0, uvz: Z0 });
    B.box(M.drywall, X1 - X0 - 0.4, 0.02, Z1 - Z0 - 0.4, (X0 + X1) / 2, F4 - 0.02, (Z0 + Z1) / 2, { cast: false });
    // the shell of the three public floors: columns, spandrels and glass
    const glassBay = (x0, z0, x1, z1, y0, y1, breakable) => {
      if (breakable) K.glassPane(x0, z0, x1, z1, y0, y1);
      else { const along = Math.abs(x1 - x0) > Math.abs(z1 - z0); B.box(M.glass, along ? x1 - x0 : 0.06, y1 - y0, along ? 0.06 : z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2, { cast: false }); col(Math.min(x0, x1) - (along ? 0 : 0.06), y0, Math.min(z0, z1) - (along ? 0.06 : 0), Math.max(x0, x1) + (along ? 0 : 0.06), y1, Math.max(z0, z1) + (along ? 0.06 : 0)); }
    };
    const xCols = [116, 124, 132, 140, 148, 156], zCols = [100, 106, 112, 118];
    for (const x of xCols) for (const z of [Z0, Z1]) { B.box(L.white, 0.7, F4 - SL, 0.7, x, SL, z); col(x - 0.35, SL, z - 0.35, x + 0.35, F4, z + 0.35); }
    for (const z of zCols) for (const x of [X0, X1]) { B.box(L.white, 0.7, F4 - SL, 0.7, x, SL, z); col(x - 0.35, SL, z - 0.35, x + 0.35, F4, z + 0.35); }
    for (const fy of [F2, F3]) {
      for (const z of [Z0, Z1]) {
        if (fy === F2 && z === Z1) {
          // the lounge opens onto its balcony here: only a slab edge across the opening
          B.box(L.white, 124.35 - X0, 1.2, 0.3, (X0 + 124.35) / 2, fy - 0.3, z); B.box(L.white, X1 - 147.65, 1.2, 0.3, (147.65 + X1) / 2, fy - 0.3, z);
          B.box(L.white, 147.65 - 124.35, 0.3, 0.3, 136, fy - 0.3, z);
        } else B.box(L.white, X1 - X0, 1.2, 0.3, (X0 + X1) / 2, fy - 0.3, z);
      }
      for (const x of [X0, X1]) { B.box(L.white, 0.3, 1.2, Z1 - Z0, x, fy - 0.3, (Z0 + Z1) / 2); }
    }
    B.box(L.white, X1 - X0 + 0.8, 0.6, Z1 - Z0 + 0.8, (X0 + X1) / 2, F4 - 0.3, (Z0 + Z1) / 2);
    for (let i = 0; i < xCols.length - 1; i++) {
      const a = xCols[i] + 0.35, b = xCols[i + 1] - 0.35, entry = a > 132 && b < 140;
      if (!entry) { glassBay(a, Z0, b, Z0, SL, F2 - 0.3, true); glassBay(a, Z1, b, Z1, SL, F2 - 0.3, true); }
      glassBay(a, Z0, b, Z0, F2 + 0.9, F3 - 0.3); glassBay(a, Z0, b, Z0, F3 + 0.9, F4 - 0.3);
      if (!(a > 124 && b < 148)) glassBay(a, Z1, b, Z1, F2 + 0.9, F3 - 0.3);
      glassBay(a, Z1, b, Z1, F3 + 0.9, F4 - 0.3);
      for (const fy of [F2, F3]) for (const z of [Z0, Z1]) if (!(fy === F2 && z === Z1 && a > 124 && b < 148)) col(a, fy - 0.3, z - 0.15, b, fy + 0.9, z + 0.15);
    }
    for (let i = 0; i < zCols.length - 1; i++) {
      const a = zCols[i] + 0.35, b = zCols[i + 1] - 0.35;
      for (const x of [X0, X1]) { glassBay(x, a, x, b, SL, F2 - 0.3, true); glassBay(x, a, x, b, F2 + 0.9, F3 - 0.3); glassBay(x, a, x, b, F3 + 0.9, F4 - 0.3); for (const fy of [F2, F3]) col(x - 0.15, fy - 0.3, a, x + 0.15, fy + 0.9, b); }
    }
    // the entrance: a canopy over the sidewalk, the name in lights
    B.box(L.white, 10, 0.35, 3.8, 136, SL + 3.6, 98.1); for (const x of [131.6, 140.4]) B.cyl(L.brass, 0.1, 0.1, 3.6, x, SL, 96.6, 10);
    B.box(L.emWarm, 9.6, 0.02, 3.4, 136, SL + 3.58, 98.1, { cast: false });
    K.sign('HALE MOANA', 136, SL + 4.35, 96.15, Math.PI, 6.5, { color: '#ffe7a8', size: 80, pad: 10, glow: 1.6, glowC: '#ffcf6b' });
    K.sign('HALE MOANA HOTEL', 136, RY - 3.2, Z0 - 0.08, Math.PI, 20, { color: '#ffe7a8', size: 90, pad: 10, glow: 1.6, glowC: '#ffcf6b' });
    K.sign('HALE MOANA', 136, RY - 3.2, Z1 + 0.08, 0, 14, { color: '#ffe7a8', size: 90, pad: 10, glow: 1.6, glowC: '#ffcf6b' });
    for (const x of [128.5, 143.5]) K.palmB(x, 97.8, 7.5, 900 + x);
    // ---- lobby ----
    B.box(L.woodP, 1.2, 1.1, 9, 122.6, SL, 108.5, { col: true }); B.box(L.marble, 1.4, 0.06, 9.2, 122.6, SL + 1.1, 108.5);
    B.box(L.woodP, 0.3, 3.4, 10, 116.5, SL, 108.5); K.sign('RECEPTION', 116.68, SL + 2.6, 108.5, Math.PI / 2, 3.2, { color: '#c9a227', size: 60, pad: 8 });
    B.box(L.brass, 0.25, 0.12, 0.25, 122.6, SL + 1.16, 106);
    B.box(L.carpet, 9, 0.02, 6, 131, SL + 0.012, 114, { cast: false });
    const sofa = (x, z, ry) => { B.box(L.carpet2, 2.4, 0.45, 0.9, x, SL, z, { ry }); const bx = Math.sin(ry) * -0.38, bz = Math.cos(ry) * -0.38; B.box(L.carpet2, ry % Math.PI ? 0.2 : 2.4, 0.5, ry % Math.PI ? 2.4 : 0.2, x + bx, SL + 0.45, z + bz); col(x - 1.2, SL, z - 0.6, x + 1.2, SL + 0.5, z + 0.6); };
    sofa(131, 111.6, 0); sofa(131, 116.6, Math.PI);
    B.box(L.woodP, 1.6, 0.4, 1.0, 131, SL, 114.1, { col: true });
    const plant = (x, z, y = SL, s = 1) => { B.cyl(L.pot, 0.32 * s, 0.25 * s, 0.6 * s, x, y, z, 10); for (let k = 0; k < 3; k++) { const g = new THREE.IcosahedronGeometry(0.42 * s, 0); g.translate(x + (k - 1) * 0.18 * s, y + (0.95 + k * 0.25) * s, z + (k % 2 ? 0.15 : -0.15) * s); B.geo(L.leaf, g); } };
    for (const [x, z] of [[119.5, 101.5], [132.5, 101.6], [139.5, 101.6], [149.5, 117], [126, 117]]) plant(x, z, SL, 1.2);
    for (const x of [124, 132, 148]) for (const z of [103, 109, 115]) B.box(L.emWarm, 2.2, 0.03, 0.6, x, F2 - 0.36, z, { cast: false });
    K.int({ x: 123.6, y: SL + 1.1, z: 108.5, r: 2.2, opt: () => ({ id: 'desk', text: 'Ask about a room', fn: () => { Sfx.blip(1200); UI.toast('"The Ocean Suite on floor 3 is $250 a night. Elevator is behind you, or take the stairs."', 'gold', 4200); } }) });
    // ---- stairs between the lobby, the lounge and the suite floor ----
    const flight = (x0, x1, zA, zB, yA) => {
      const n = 16, run = (zB - zA) / n;
      for (let k = 1; k <= n; k++) { const za = zA + (k - 1) * run, zb = zA + k * run, top = yA + k * 0.25; B.box(L.stone, x1 - x0, top - yA, Math.abs(run), (x0 + x1) / 2, yA, (za + zb) / 2); col(x0, yA, Math.min(za, zb), x1, top, Math.max(za, zb)); }
    };
    flight(151.7, 153.5, 102.6, 107.4, SL);
    flight(153.8, 155.6, 107.4, 102.6, F2);
    B.box(L.white, 0.15, 1.1, 5.0, 153.65, F2, 104.9); col(153.57, F2, 102.4, 153.73, F2 + 1.1, 107.4);
    B.box(L.white, 0.15, 1.1, 5.0, 151.55, F3, 104.9); col(151.47, F3, 102.4, 151.63, F3 + 1.1, 107.4);
    // ---- floor 2: the sky lounge, open to a balcony over the water ----
    B.box(L.woodP, 12, 1.1, 1.1, 128, F2, 113.6, { col: true }); B.box(L.marble, 12.2, 0.06, 1.3, 128, F2 + 1.1, 113.6);
    B.box(L.woodP, 12, 2.6, 0.5, 128, F2, 117.4); for (let k = 0; k < 22; k++) B.cyl(L.cloth[k % L.cloth.length], 0.05, 0.05, 0.3, 122.6 + k * 0.5, F2 + 1.5 + (k % 2) * 0.55, 117.1, 6);
    K.sign('SKY LOUNGE', 128, F2 + 3.0, 117.12, Math.PI, 3.4, { color: '#ffd36b', size: 64, pad: 8, glow: 1.4 });
    for (let k = 0; k < 6; k++) { B.cyl(L.brass, 0.04, 0.04, 0.75, 123.5 + k * 1.8, F2, 112.3, 6); B.cyl(L.carpet, 0.22, 0.22, 0.08, 123.5 + k * 1.8, F2 + 0.75, 112.3, 10); }
    for (const [x, z] of [[134, 104], [140, 104], [146, 104], [130, 107.5], [146, 109]]) { B.cyl(L.brass, 0.05, 0.05, 0.75, x, F2, z, 6); B.cyl(L.marble, 0.55, 0.55, 0.05, x, F2 + 0.75, z, 14); col(x - 0.5, F2, z - 0.5, x + 0.5, F2 + 0.8, z + 0.5); for (const s of [-1, 1]) B.box(L.carpet, 0.5, 0.45, 0.5, x + s * 0.9, F2, z); }
    for (const x of [124, 132, 140, 148]) for (const z of [103, 109, 115]) B.box(L.emWarm, 2.2, 0.03, 0.6, x, F3 - 0.36, z, { cast: false });
    B.box(L.stone, 32, 0.3, 3.5, 136, F2 - 0.3, 119.75); col(120, F2 - 0.3, 118, 152, F2, 121.5);
    B.box(M.glass, 32, 1.05, 0.05, 136, F2, 121.45, { cast: false }); B.box(L.brass, 32, 0.06, 0.08, 136, F2 + 1.05, 121.45);
    col(120, F2, 121.4, 152, F2 + 1.1, 121.5);
    for (const x of [120, 152]) { B.box(M.glass, 0.05, 1.05, 3.5, x, F2, 119.75, { cast: false }); col(x - 0.05, F2, 118, x + 0.05, F2 + 1.1, 121.5); }
    K.int({ x: 128, y: F2 + 1.1, z: 112.6, r: 2.0, opt: () => ({ id: 'drink', text: 'Order a Blue Hawaii ($20): +20 health', fn: () => { if (OpenWorld.spend(20)) { Player.heal(20); UI.toast('Pineapple, rum, way too much ice. +20 health.', 'gold', 2400); } } }) });
    // ---- floor 3: the Ocean Suite ----
    const bed = (x, z) => { B.box(L.woodP, 2.4, 0.45, 2.3, x, F3, z, { col: true }); B.box(M.white, 2.3, 0.22, 2.1, x, F3 + 0.45, z + 0.05); B.box(L.cloth[2], 2.32, 0.06, 1.3, x, F3 + 0.66, z + 0.45); B.box(L.woodP, 2.6, 1.3, 0.12, x, F3, z - 1.2); for (const s of [-0.55, 0.55]) B.box(M.white, 0.7, 0.18, 0.4, x + s, F3 + 0.67, z - 0.75); };
    bed(147, 114.2);
    B.box(L.woodP, 0.15, 3.7, 11.85, 145.0, F3, 111.925); col(144.92, F3, 106, 145.08, F3 + 3.7, 117.85);
    B.box(L.carpet, 9, 0.02, 7, 148, F3 + 0.012, 112, { cast: false });
    sofaAt(B, col, L, 126, F3, 112, 0); sofaAt(B, col, L, 126, F3, 116.4, Math.PI);
    B.box(L.woodP, 1.6, 0.4, 1.0, 126, F3, 114.2, { col: true });
    B.box(L.dark, 3.2, 1.8, 0.1, 126, F3 + 1.0, 117.75, { cast: false });
    for (const [x, z] of [[118.5, 101], [138.5, 117], [155, 117]]) plant(x, z, F3, 1.1);
    K.int({ x: 147, y: F3 + 0.8, z: 114.2, r: 2.4, opt: () => ({ id: 'suite', text: W.suite ? 'Nap in the suite (heal)' : 'Rent the Ocean Suite ($250): heal, and wake up here', hold: 1.2, fn: () => {
      if (Wanted.stars) { UI.toast("You can't relax with sirens outside.", '', 2000); return; }
      if (!W.suite) { if (!OpenWorld.spend(250)) return; W.suite = true; W.respawn = V3(150, F3, 110); W.respawnYaw = 0; UI.toast('The Ocean Suite is yours. If you go down, you wake up here.', 'gold', 3600); }
      Player.hp = Player.maxHp; Player.armor = Player.maxArmor; Sfx.cash();
    } }) });
    // ---- the roof: pool, loungers, a helipad, the bar, a parapet you could go over ----
    for (const [a, b, c, d] of [[X0, Z0 - 0.15, X1, Z0 + 0.15], [X0, Z1 - 0.15, X1, Z1 + 0.15], [X0 - 0.15, Z0, X0 + 0.15, Z1], [X1 - 0.15, Z0, X1 + 0.15, Z1]]) { B.box(L.parapet, c - a, 1.1, d - b, (a + c) / 2, RY, (b + d) / 2); col(a, RY, b, c, RY + 1.1, d); }
    const P0 = 120, P1 = 134, Q0 = 104, Q1 = 114, PF = RY - 2;
    B.box(L.poolTile, P1 - P0, 0.3, Q1 - Q0, (P0 + P1) / 2, PF - 0.3, (Q0 + Q1) / 2); col(P0, PF - 0.3, Q0, P1, PF, Q1);
    for (const [a, b, c, d] of [[P0 - 0.2, Q0 - 0.2, P1 + 0.2, Q0], [P0 - 0.2, Q1, P1 + 0.2, Q1 + 0.2], [P0 - 0.2, Q0, P0, Q1], [P1, Q0, P1 + 0.2, Q1]]) { B.box(L.poolTile, c - a, 2.0, d - b, (a + c) / 2, PF, (b + d) / 2); col(a, PF, b, c, RY, d); }
    for (let k = 1; k <= 6; k++) { const x0 = 131.2 + (k - 1) * 0.4, top = PF + k * 0.333; B.box(L.poolTile, P1 - x0, top - PF, 2.4, (x0 + P1) / 2, PF, Q0 + 1.2); col(x0, PF, Q0, P1, top, Q0 + 2.4); }
    const pw = new THREE.Mesh(new THREE.PlaneGeometry(P1 - P0, Q1 - Q0), L.poolW); pw.rotation.x = -Math.PI / 2; pw.position.set((P0 + P1) / 2, RY - 0.2, (Q0 + Q1) / 2); S.add(pw); this.pool = pw;
    W.water.push({ x0: P0, x1: P1, z0: Q0, z1: Q1, y: RY - 0.2, pool: true });
    for (let k = 0; k < 5; k++) { const x = 122 + k * 2.6; B.box(M.white, 0.8, 0.3, 1.9, x, RY, 116.3, { rx: 0 }); B.box(M.white, 0.8, 0.7, 0.12, x, RY + 0.25, 117.2, { rx: 0 }); col(x - 0.4, RY, 115.35, x + 0.4, RY + 0.3, 117.25); if (k % 2 === 0) { B.cyl(M.white, 0.03, 0.03, 2.2, x + 1.3, RY, 116.8, 6); const ug = new THREE.ConeGeometry(1.3, 0.45, 10, 1, true); ug.translate(x + 1.3, RY + 2.2, 116.8); B.geo(L.cloth[k % L.cloth.length], ug); } }
    B.box(L.woodL, 6, 1.1, 1.0, 126, RY, 101.6, { col: true }); B.box(L.marble, 6.2, 0.06, 1.2, 126, RY + 1.1, 101.6);
    K.sign('SUNSET BAR', 126, RY + 2.4, 100.25, 0, 3.2, { bg: '#e2622b', size: 56, pad: 12 }); for (const x of [123.2, 128.8]) B.box(L.woodL, 0.12, 2.6, 0.12, x, RY, 100.4); B.box(M.corrR, 6.4, 0.1, 1.6, 126, RY + 2.6, 101.2);
    { const hx = 150.5, hz = 106.5; const hc = new THREE.CircleGeometry(4.2, 32); hc.rotateX(-Math.PI / 2); hc.translate(hx, RY + 0.012, hz); B.geo(L.dark, hc, { cast: false }); const hr = new THREE.RingGeometry(3.7, 3.95, 32); hr.rotateX(-Math.PI / 2); hr.translate(hx, RY + 0.016, hz); B.geo(M.yel, hr, { cast: false }); for (const s of [-1, 1]) B.box(M.white, 0.45, 0.02, 3.2, hx + s * 0.9, RY + 0.014, hz, { cast: false }); B.box(M.white, 1.8, 0.02, 0.45, hx, RY + 0.014, hz, { cast: false }); }
    // ---- the elevator: lobby, lounge, suite floor, roof ----
    const lift = new Lift(K, L, { x0: 140, z0: 110, x1: 143, z1: 113, stops: [{ y: SL, name: 'Lobby' }, { y: F2, name: 'Sky Lounge' }, { y: F3, name: 'Ocean Suite' }, { y: RY, name: 'Roof' }], top: RY + 3.2 });
    W.lifts.push(lift);
    B.box(L.white, 3.8, 0.3, 3.8, 141.5, RY + 3.2, 111.5);
  },

  /* ---------- Waterfront Plaza and its fountain ---------- */
  plaza(K, L) {
    const { B, col, W, M, S, SL } = K, cx = 70, cz = 110, R = 6;
    B.plane(L.paver, 44, 99.3, 96, 121.8, SL + 0.007, 4);
    const ring = new THREE.RingGeometry(R + 0.1, R + 2.2, 48); ring.rotateX(-Math.PI / 2); ring.translate(cx, SL + 0.011, cz); B.geo(L.stone, ring, { cast: false });
    // the basin
    const outer = new THREE.CylinderGeometry(R + 0.15, R + 0.25, 0.65, 48, 1, true); outer.translate(cx, SL + 0.325, cz); B.geo(L.basinD, outer);
    const inner = new THREE.CylinderGeometry(R - 0.3, R - 0.3, 0.6, 48, 1, true); inner.translate(cx, SL + 0.3, cz); B.geo(L.basinD, inner);
    const rim = new THREE.RingGeometry(R - 0.3, R + 0.15, 48); rim.rotateX(-Math.PI / 2); rim.translate(cx, SL + 0.65, cz); B.geo(L.basin, rim);
    const fl = new THREE.CircleGeometry(R - 0.3, 48); fl.rotateX(-Math.PI / 2); fl.translate(cx, SL + 0.03, cz); B.geo(L.poolTile, fl, { cast: false });
    for (let a = 0; a < 44; a++) { const t = a / 44 * TAU, x = cx + Math.cos(t) * (R - 0.08), z = cz + Math.sin(t) * (R - 0.08); col(x - 0.26, SL, z - 0.26, x + 0.26, SL + 0.65, z + 0.26); }
    const water = new THREE.Mesh(new THREE.CircleGeometry(R - 0.3, 48), L.waterF); water.rotation.x = -Math.PI / 2; water.position.set(cx, SL + 0.45, cz); S.add(water);
    // the tiers
    B.cyl(L.basin, 0.7, 0.95, 1.25, cx, SL, cz, 20); col(cx - 0.95, SL, cz - 0.95, cx + 0.95, SL + 1.25, cz + 0.95);
    const b1 = new THREE.CylinderGeometry(2.6, 0.8, 0.5, 32); b1.translate(cx, SL + 1.5, cz); B.geo(L.basin, b1); col(cx - 1.9, SL + 1.25, cz - 1.9, cx + 1.9, SL + 1.75, cz + 1.9);
    B.cyl(L.basin, 0.28, 0.4, 1.2, cx, SL + 1.75, cz, 14);
    const b2 = new THREE.CylinderGeometry(1.45, 0.45, 0.35, 28); b2.translate(cx, SL + 3.1, cz); B.geo(L.basin, b2);
    const w1 = new THREE.CircleGeometry(2.45, 32); w1.rotateX(-Math.PI / 2); w1.translate(cx, SL + 1.7, cz); B.geo(L.waterF, w1, { cast: false });
    const w2 = new THREE.CircleGeometry(1.32, 28); w2.rotateX(-Math.PI / 2); w2.translate(cx, SL + 3.24, cz); B.geo(L.waterF, w2, { cast: false });
    // a bronze honu (sea turtle) on top, spouting
    { const g = new THREE.SphereGeometry(0.55, 14, 8); g.scale(1, 0.45, 1.25); g.translate(cx, SL + 3.55, cz); B.geo(L.brass, g);
      const hd = new THREE.SphereGeometry(0.2, 10, 8); hd.scale(1, 0.85, 1.2); hd.translate(cx, SL + 3.62, cz + 0.78); B.geo(L.brass, hd);
      for (const [sx, sz, ry] of [[1, 1, 0.6], [-1, 1, -0.6], [1, -1, -0.5], [-1, -1, 0.5]]) { const fg = new THREE.SphereGeometry(0.28, 8, 6); fg.scale(1.4, 0.18, 0.6); fg.rotateY(ry); fg.translate(cx + sx * 0.62, SL + 3.47, cz + sz * 0.5); B.geo(L.brass, fg); } }
    // falling water sheets and the arcing jets (animated)
    const sheets = new THREE.Group(); S.add(sheets);
    const s1 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.75, SL + 1.5 - (SL + 0.45), 40, 1, true), L.sheet); s1.position.set(cx, SL + 0.45 + (1.05) / 2, cz); sheets.add(s1);
    const s2 = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.6, 1.4, 32, 1, true), L.sheet); s2.position.set(cx, SL + 1.7 + 0.7, cz); sheets.add(s2);
    const jets = [];
    for (let k = 0; k < 10; k++) {
      const t = k / 10 * TAU, a = V3(cx + Math.cos(t) * (R - 0.35), SL + 0.65, cz + Math.sin(t) * (R - 0.35)), b = V3(cx + Math.cos(t) * 2.7, SL + 1.75, cz + Math.sin(t) * 2.7);
      const m = V3((a.x + b.x) / 2, SL + 2.9, (a.z + b.z) / 2);
      const tube = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 16, 0.045, 5, false); jets.push(tube);
      B.cyl(L.brass, 0.07, 0.09, 0.14, a.x, SL + 0.62, a.z, 8);
    }
    const jm = new THREE.Mesh(mergeGeos(jets), L.jet); S.add(jm);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.3, 8, 1, true), L.jet); spout.position.set(cx, SL + 3.75 + 0.65, cz + 0.85); spout.rotation.x = 0.3; S.add(spout);
    this.fountain = { cx, cz, y: SL, water, sheets, jm, spout, sprayT: 0, L };
    // benches facing the water, flower planters, lamps
    for (let k = 0; k < 6; k++) {
      const t = k / 6 * TAU + 0.26, x = cx + Math.cos(t) * 9.6, z = cz + Math.sin(t) * 9.6, ry = Math.atan2(cx - x, cz - z);
      B.box(L.woodL, 1.8, 0.08, 0.5, x, SL + 0.45, z, { ry }); B.box(L.band, 1.6, 0.45, 0.06, x, SL, z, { ry });
      B.box(L.woodL, 1.8, 0.4, 0.06, x - Math.sin(ry) * 0.25, SL + 0.6, z - Math.cos(ry) * 0.25, { ry }); col(x - 0.6, SL, z - 0.6, x + 0.6, SL + 0.5, z + 0.6);
    }
    for (const [x, z] of [[48, 102], [92, 102], [48, 119], [92, 119]]) {
      B.box(L.stone, 3.2, 0.6, 1.4, x, SL, z, { col: true });
      for (let k = 0; k < 9; k++) { const g = new THREE.IcosahedronGeometry(0.22, 0); g.translate(x - 1.3 + (k % 5) * 0.65, SL + 0.75, z + (k > 4 ? 0.3 : -0.25)); B.geo(k % 3 ? L.flower[k % 4] : L.leaf, g); }
      this.lampPost(K, L, x + (x < 70 ? 2.2 : -2.2), z, SL);
    }
    K.sign('KALIHI WATERFRONT PLAZA', cx, SL + 1.0, 100.15, Math.PI, 5.2, { color: '#2c2418', bg: '#d8cfbd', size: 48, pad: 14 });
    B.box(L.stone, 5.6, 1.6, 0.4, cx, SL, 100.4, { col: true });
    // toss a coin, make a wish
    const wish = () => {
      if (performance.now() < (this.wishT || 0)) return; this.wishT = performance.now() + 2500;
      if (!OpenWorld.spend(5)) return;
      Sfx.tone({ freq: 1900, to: 2400, type: 'sine', gain: 0.06, dur: 0.12 }); setTimeout(() => Sfx.noise({ type: 'highpass', freq: 1800, gain: 0.12, dur: 0.18 }), 520);
      const r = Math.random();
      setTimeout(() => {
        if (r < 0.04) { OpenWorld.pay(500); UI.toast('Your wish came true. Someone dropped $500 in the plaza.', 'gold', 3400); Sfx.cash(); }
        else if (r < 0.14) { Player.dmgMul = 1.25; Player.buffT = 60; UI.toast('You feel lucky. Hits land 25% harder for a minute.', 'gold', 3000); }
        else if (r < 0.26) { Player.heal(100); UI.toast('The spray is weirdly refreshing. Full health.', 'gold', 2600); }
        else UI.toast(pick(['The coin sinks. Nothing happens. Yet.', 'A pigeon watches your coin go under.', 'You wished for something. It is between you and the honu.', 'Plink. The honu does not seem impressed.']), '', 2600);
      }, 700);
    };
    K.int({ x: cx, y: SL + 0.9, z: cz - R - 0.6, r: 2.2, alt: { x: cx, z: cz + R + 0.6 }, opt: () => ({ id: 'wish', text: 'Toss a coin in the fountain ($5)', fn: wish }) });
  },

  /* ---------- the buoy line: past it, Crush hunts ---------- */
  buoys(K, L) {
    const { S } = K, n = 46, geo = new THREE.SphereGeometry(0.45, 10, 8);
    const red = new THREE.InstancedMesh(geo, MAT.std('#d8402a', 0.5), n), white = new THREE.InstancedMesh(geo, MAT.std('#f4f2ea', 0.5), n);
    const m = new THREE.Matrix4();
    for (let k = 0; k < n; k++) { m.makeTranslation(-330 + k * 17.6, -0.75, SEA_SAFE_Z); (k % 2 ? white : red).setMatrixAt(k, m); }
    for (let k = 0; k < n; k++) if (k % 2) red.setMatrixAt(k, new THREE.Matrix4().makeScale(0, 0, 0)); else white.setMatrixAt(k, new THREE.Matrix4().makeScale(0, 0, 0));
    const g = new THREE.Group(); g.add(red, white); S.add(g); this.buoyG = g;
  },

  /* ---------- every frame ---------- */
  tick(W, dt, t) {
    for (const L of W.lifts) L.update(dt);
    const F = this.fountain;
    if (F) {
      F.L.sheet.map.offset.y = (F.L.sheet.map.offset.y - dt * 0.9) % 1;
      F.L.jet.map.offset.y = (F.L.jet.map.offset.y - dt * 1.6) % 1;
      F.water.position.y = F.y + 0.45 + Math.sin(t * 2.1) * 0.008;
      const c = R.camera.position;
      if ((c.x - F.cx) ** 2 + (c.z - F.cz) ** 2 < 45 * 45 && (F.sprayT -= dt) <= 0) { F.sprayT = 0.12; FX.particles(V3(F.cx + rand(-2.4, 2.4), F.y + 0.5, F.cz + rand(-2.4, 2.4)), 1, FX.geo.drop, FX.mat('#dff4ff'), 1.5, 0.5, 9.8); }
    }
    if (this.beam) { this.beam.rotation.y = t * 0.7; const nk = typeof Realism !== 'undefined' && Realism.dayK != null ? clamp(1.2 - Realism.dayK * 1.4, 0, 1) : 1; this.beam.visible = nk > 0.05; this.beamMat.opacity = 0.18 * nk; }   // only shows at dusk and night
    if (this.buoyG) this.buoyG.position.y = Math.sin(t * 1.3) * 0.08;
  }
};

/* the shared glass material for things built outside the batch */
function M_glassFor(K) { return K.M.glass; }
function sofaAt(B, col, L, x, y, z, ry) {
  B.box(L.carpet, 2.4, 0.45, 0.9, x, y, z);
  B.box(L.carpet, 2.4, 0.5, 0.2, x, y + 0.45, z + (ry ? 0.38 : -0.38));
  col(x - 1.2, y, z - 0.6, x + 1.2, y + 0.5, z + 0.6);
}

/* =========================================================
   Lift: an elevator cab in a shaft. Its floor is a collider that
   moves, so you ride it like the real thing. Doors open at the
   stop it is parked at. Aim at a button on the panel and press E.
   ========================================================= */
class Lift {
  constructor(K, L, o) {
    const { B, col, W, S } = K;
    Object.assign(this, o);
    this.cy = o.stops[0].y; this.at = 0; this.to = 0; this.ph = 'idle'; this.v = 0; this.k = o.stops.map((s, i) => i ? 0 : 1); this.wait = 0;
    const { x0, z0, x1, z1, top } = o, y0 = o.stops[0].y - 0.3, t = 0.2, dW = 0.3, dH = 2.5;
    // the shaft: three plain walls and a front wall with a door at each stop
    const wall = (a, b, c, d, e, f, mat = L.white) => { B.box(mat, d - a, e - b, f - c, (a + d) / 2, b, (c + f) / 2); col(a, b, c, d, e, f); };
    wall(x0 - t, y0, z0 - t, x0, top, z1 + t); wall(x1, y0, z0 - t, x1 + t, top, z1 + t); wall(x0, y0, z1, x1, top, z1 + t);
    wall(x0, y0, z0 - t, x0 + dW, top, z0); wall(x1 - dW, y0, z0 - t, x1, top, z0);
    for (let i = 0; i < o.stops.length; i++) { const a = o.stops[i].y + dH, b = i + 1 < o.stops.length ? o.stops[i + 1].y : top; if (b - a > 0.05) wall(x0 + dW, a, z0 - t, x1 - dW, b, z0); }
    // the doors at each stop: a collider that drops away when they open, and two sliding panels
    this.doors = o.stops.map((s, i) => {
      const box = col(x0 + dW, s.y, z0 - t, x1 - dW, s.y + dH, z0), y = s.y, half = (x1 - x0 - 2 * dW) / 2;
      const pl = new THREE.Mesh(new THREE.BoxGeometry(half, dH, 0.06), L.steel), pr = pl.clone();
      pl.position.set(x0 + dW + half / 2, y + dH / 2, z0 - t - 0.04); pr.position.set(x1 - dW - half / 2, y + dH / 2, z0 - t - 0.04); S.add(pl, pr);
      B.box(L.brass, x1 - x0 + 0.4, 0.2, 0.1, (x0 + x1) / 2, y + dH, z0 - t - 0.05);
      const lab = Tex.label(s.name.toUpperCase(), { size: 40, color: '#ffe7a8', bg: '#2a2418', pad: 12 }); const lm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6 / lab.aspect), new THREE.MeshBasicMaterial({ map: lab })); lm.position.set((x0 + x1) / 2, y + dH + 0.38, z0 - t - 0.06); lm.rotation.y = Math.PI; S.add(lm);
      K.int({ x: x1 + 0.1, y: y + 1.1, z: z0 - 0.7, r: 1.7, opt: () => this.callOpt(i) });
      return { box, y, pl, pr, half, x0: pl.position.x, x1: pr.position.x };
    });
    // the cab: floor collider, panelled walls, a lit ceiling, the button panel
    this.floor = col(x0 + 0.03, this.cy - 0.25, z0 + 0.03, x1 - 0.03, this.cy, z1 - 0.03);
    const cab = this.cab = new THREE.Group(); cab.position.y = this.cy; S.add(cab);
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; cab.add(m); return m; };
    const w = x1 - x0 - 0.08, d = z1 - z0 - 0.08, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    add(new THREE.BoxGeometry(w, 0.06, d), L.marble, cx, -0.03, cz);
    add(new THREE.BoxGeometry(w, 2.6, 0.05), L.woodP, cx, 1.3, z1 - 0.07);
    add(new THREE.BoxGeometry(0.05, 2.6, d), L.woodP, x0 + 0.07, 1.3, cz); add(new THREE.BoxGeometry(0.05, 2.6, d), L.woodP, x1 - 0.07, 1.3, cz);
    add(new THREE.BoxGeometry(w, 0.05, d), L.white, cx, 2.62, cz); add(new THREE.BoxGeometry(w * 0.6, 0.02, d * 0.6), L.emWarm, cx, 2.59, cz);
    add(new THREE.BoxGeometry(w - 0.3, 0.05, 0.05), L.brass, cx, 0.95, z1 - 0.14);
    add(new THREE.BoxGeometry(0.03, 0.9, 0.36), L.black, x1 - 0.1, 1.25, z0 + 0.45);
    const bl = MAT.basic('#ffd36b'); bl.toneMapped = false; this.btnPos = [];
    o.stops.forEach((s, i) => { add(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10), bl, x1 - 0.12, 0.95 + i * 0.17, z0 + 0.45).rotation.z = Math.PI / 2; this.btnPos.push(V3(x1 - 0.12, 0.95 + i * 0.17, z0 + 0.45)); });
    this.panel = K.int({ x: x1 - 0.2, y: this.cy + 1.2, z: z0 + 0.6, r: 2.0, opt: () => this.panelOpt() });
    this.setDoors();
  }
  callOpt(i) {
    if (this.at === i && this.ph === 'idle') return null;
    if (this.ph !== 'idle' && this.to === i) return { id: 'lift' + i, text: 'Elevator on its way', dim: true };
    return { id: 'liftc' + i, text: 'Call the elevator', fn: () => { Sfx.blip(980); this.go(i); } };
  }
  panelOpt() {
    // are you inside the cab?
    const P = Player.pos;
    if (P.x < this.x0 || P.x > this.x1 || P.z < this.z0 - 0.1 || P.z > this.z1 || Math.abs(P.y - this.cy) > 0.6) return null;
    if (this.ph !== 'idle') return { id: 'liftgo', text: `Going to ${this.stops[this.to].name}`, dim: true };
    // the button you are looking at; otherwise the far end of the line
    const cam = R.camera.position, f = R.camera.getWorldDirection(V3());
    let pick = -1, best = 0.16;
    this.btnPos.forEach((b, i) => { const p = V3(b.x, b.y + this.cy, b.z).sub(cam), a = p.angleTo(f); if (i !== this.at && a < best) { best = a; pick = i; } });
    if (pick < 0) pick = this.at === 0 ? this.stops.length - 1 : 0;
    const s = this.stops[pick];
    return { id: 'liftp' + pick, text: `Go to ${s.name} · aim at a button for another floor`, fn: () => { Sfx.blip(1320); this.go(pick); } };
  }
  go(i) { if (i === this.at && this.ph === 'idle') return; this.to = i; if (this.ph === 'idle') { this.ph = 'closing'; this.wait = 0; } }
  setDoors() {
    this.doors.forEach((D, i) => {
      const k = this.k[i];
      D.pl.position.x = D.x0 - D.half * 0.95 * k; D.pr.position.x = D.x1 + D.half * 0.95 * k;
      if (k > 0.85) { D.box.min.y = -999; D.box.max.y = -999; } else { D.box.min.y = D.y; D.box.max.y = D.y + 2.5; }
    });
  }
  update(dt) {
    for (let i = 0; i < this.k.length; i++) {
      const want = this.ph === 'idle' && this.at === i ? 1 : 0;
      this.k[i] = want ? Math.min(1, this.k[i] + dt * 1.6) : Math.max(0, this.k[i] - dt * 1.8);
    }
    if (this.ph === 'closing' && this.k.every(k => k < 0.01)) { this.ph = 'moving'; this.v = 0; }
    if (this.ph === 'moving') {
      const ty = this.stops[this.to].y, d = ty - this.cy, s = Math.sign(d), dist = Math.abs(d);
      const vmax = Math.min(5, Math.sqrt(2 * 2.5 * dist) + 0.3);
      this.v = Math.min(vmax, this.v + 3 * dt);
      const step = Math.min(dist, this.v * dt, 0.3);
      this.cy += s * step;
      if (Math.abs(ty - this.cy) < 0.002) { this.cy = ty; this.at = this.to; this.ph = 'idle'; Sfx.tone({ freq: 1320, type: 'sine', gain: 0.06, dur: 0.25 }); Sfx.tone({ freq: 990, type: 'sine', gain: 0.05, dur: 0.35, delay: 0.18 }); }
      // ride along: a player standing in the cab moves with it this frame
      const P = Player.pos;
      if (P.x > this.x0 && P.x < this.x1 && P.z > this.z0 && P.z < this.z1 && Math.abs(P.y - (this.cy - s * step)) < 0.3 && !OpenWorld.car) { P.y = this.cy; Player.vel.y = Math.max(0, Player.vel.y); }
    }
    this.floor.min.y = this.cy - 0.25; this.floor.max.y = this.cy;
    this.cab.position.y = this.cy; this.panel.y = this.cy + 1.2;
    this.setDoors();
  }
}
