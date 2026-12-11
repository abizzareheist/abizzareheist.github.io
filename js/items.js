'use strict';
/* =====================================================================
   items.js: everything small enough to pick up.
     Goods on shop shelves, IKEYA stock, and the junk on the street.
     Each item is built once from a few shapes with its colours baked into
     the vertices, so a whole shop's shelves draw in one go.
     frag: what happens when it lands hard or hits someone
       glass  · shatters into shards        china · breaks into chips
       food   · splats                      splash · bursts and spills
       (none) · bounces
   ===================================================================== */
const _ikM = new THREE.Matrix4(), _ikE = new THREE.Euler(), _ikC = new THREE.Color();
const IK = {
  P: null,
  go() { this.P = []; return this; },
  add(g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.attributes.uv) g.deleteAttribute('uv');
    if (g.attributes.uv2) g.deleteAttribute('uv2');
    if (rx || ry || rz) g.applyMatrix4(_ikM.makeRotationFromEuler(_ikE.set(rx, ry, rz)));
    g.translate(x, y, z);
    const n = g.attributes.position.count, a = new Float32Array(n * 3); _ikC.set(c);
    for (let i = 0; i < n; i++) { a[i * 3] = _ikC.r; a[i * 3 + 1] = _ikC.g; a[i * 3 + 2] = _ikC.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.P.push(g); return g;
  },
  /* y is the bottom of boxes, cylinders and cones; the centre of spheres and rings */
  box(w, h, d, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return this.add(g, c, x, y, z, rx, ry, rz); },
  cyl(rt, rb, h, c, x = 0, y = 0, z = 0, seg = 10, rx = 0, ry = 0, rz = 0) { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(0, h / 2, 0); return this.add(g, c, x, y, z, rx, ry, rz); },
  cone(r, h, c, x = 0, y = 0, z = 0, seg = 10, rx = 0, ry = 0, rz = 0) { const g = new THREE.ConeGeometry(r, h, seg); g.translate(0, h / 2, 0); return this.add(g, c, x, y, z, rx, ry, rz); },
  sph(r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, ws = 10, hs = 7) { const g = new THREE.SphereGeometry(r, ws, hs); g.scale(sx, sy, sz); return this.add(g, c, x, y, z); },
  tor(R, t, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2) { return this.add(new THREE.TorusGeometry(R, t, 6, 16, arc), c, x, y, z, rx, ry, rz); },
  lathe(pts, c, x = 0, y = 0, z = 0, seg = 14) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), c, x, y, z); },
  /* merge the parts; the item sits on y=0, centred on x and z */
  end() {
    let nv = 0, ni = 0;
    for (const g of this.P) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
    let vo = 0, io = 0;
    for (const g of this.P) {
      if (!g.attributes.normal) g.computeVertexNormals();
      const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
      pos.set(p.array.subarray(0, p.count * 3), vo * 3); nor.set(n.array.subarray(0, p.count * 3), vo * 3); col.set(c.array.subarray(0, p.count * 3), vo * 3);
      if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io + i] = a[i] + vo; io += a.length; }
      else { for (let i = 0; i < p.count; i++) idx[io + i] = vo + i; io += p.count; }
      vo += p.count; g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.setIndex(new THREE.BufferAttribute(nv > 65535 ? idx : new Uint16Array(idx), 1));
    out.computeBoundingBox(); const bb = out.boundingBox;
    out.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    out.computeBoundingBox(); out.computeBoundingSphere();
    const s = out.boundingBox.getSize(V3());
    this.P = null;
    return { geo: out, size: [Math.max(s.x, 0.04), Math.max(s.y, 0.04), Math.max(s.z, 0.04)] };
  }
};

/* one material for everything: colours live in the vertices */
const ITM_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.06, side: THREE.DoubleSide });

/* ---------------- the catalogue ----------------
   id: [name, price (null: not for sale), kg, frag, heal, build(ik), extra] */
const THING_DEFS = {
  /* ---- food and drink ---- */
  plate: ['Plate lunch', 8, 0.6, 'food', 35, k => { k.box(0.24, 0.07, 0.2, '#f4f2ec'); k.box(0.245, 0.012, 0.205, '#e8e5dc', 0, 0.07, 0); k.box(0.2, 0.004, 0.02, '#c0392b', 0, 0.082, 0.05); }],
  cup: ['Soda', 2, 0.4, 'splash', 6, k => { k.cyl(0.046, 0.034, 0.16, '#f4f2ec'); k.cyl(0.047, 0.044, 0.05, '#c0392b', 0, 0.06); k.cyl(0.049, 0.049, 0.012, '#ffffff', 0, 0.16); k.cyl(0.005, 0.005, 0.12, '#e84b3c', 0.01, 0.16, 0, 6, 0, 0, 0.12); }],
  boba: ['Boba tea', 6, 0.5, 'splash', 20, k => { k.cyl(0.044, 0.036, 0.15, '#cdb4e8'); k.cyl(0.037, 0.036, 0.03, '#2a1a12', 0, 0.004); k.sph(0.045, '#efe6f7', 0, 0.152, 0, 1, 0.45, 1); k.cyl(0.009, 0.009, 0.13, '#8a5cc2', 0, 0.15, 0, 6, 0, 0, 0.1); }],
  bowl: ['Saimin bowl', 9, 0.6, 'china', 30, k => { k.lathe([[0, 0], [0.04, 0], [0.042, 0.01], [0.085, 0.07], [0.088, 0.075]], '#f6f3ea'); k.tor(0.087, 0.006, '#b3141b', 0, 0.075, 0, Math.PI / 2); k.cyl(0.08, 0.06, 0.005, '#e7c77a', 0, 0.055); }],
  mug: ['Mug', 4, 0.35, 'china', 0, k => { k.cyl(0.042, 0.04, 0.1, '#ffffff'); k.cyl(0.043, 0.043, 0.03, '#2a6fb0', 0, 0.045); k.tor(0.028, 0.008, '#ffffff', 0.05, 0.05, 0); }],
  loaf: ['Sweet bread', 5, 0.4, 'food', 15, k => { k.box(0.24, 0.06, 0.12, '#c98a46'); k.cyl(0.06, 0.06, 0.24, '#b5763a', 0, 0.06 - 0.06, 0, 12, 0, 0, Math.PI / 2).translate(0.12, 0.06, 0); }],
  mbox: ['Box of malasadas', 7, 0.5, 'food', 30, k => { k.box(0.26, 0.09, 0.2, '#f3a6c3'); k.box(0.262, 0.006, 0.202, '#e88cb0', 0, 0.09); k.box(0.01, 0.004, 0.21, '#ffffff', 0, 0.096); k.box(0.27, 0.004, 0.01, '#ffffff', 0, 0.096); }],
  can: ['Can of soda', 2, 0.35, 'splash', 10, (k, c = '#d0342c') => { k.cyl(0.033, 0.033, 0.12, c); k.cyl(0.034, 0.034, 0.03, '#f2efe8', 0, 0.05); k.cyl(0.028, 0.033, 0.008, '#c9ccd1', 0, 0.12); }],
  spam: ['Can of luncheon meat', 4, 0.34, null, 15, k => { k.box(0.1, 0.06, 0.055, '#1f3a8a'); k.box(0.102, 0.02, 0.057, '#ffd23f', 0, 0.02); k.box(0.1, 0.006, 0.055, '#c9ccd1', 0, 0.06); }],
  chips: ['Bag of chips', 3, 0.2, 'food', 8, (k, c = '#ffd23f') => { k.sph(0.1, c, 0, 0.13, 0, 0.85, 1.3, 0.35); k.box(0.17, 0.02, 0.03, c, 0, 0.255); k.box(0.17, 0.02, 0.03, c, 0, 0); k.box(0.09, 0.07, 0.002, '#d0342c', 0, 0.1, 0.035); }],
  cereal: ['Box of cereal', 5, 0.5, null, 10, (k, c = '#e0662a') => { k.box(0.19, 0.28, 0.07, c); k.box(0.12, 0.1, 0.002, '#ffffff', 0, 0.1, 0.036); k.box(0.16, 0.04, 0.002, '#ffd23f', 0, 0.22, 0.036); }],
  milk: ['Milk', 5, 2.0, 'splash', 10, k => { k.box(0.11, 0.2, 0.11, '#f8f8f4'); k.cyl(0.022, 0.03, 0.03, '#f8f8f4', 0.0, 0.2); k.cyl(0.024, 0.024, 0.02, '#2a6fb0', 0, 0.23); k.box(0.112, 0.06, 0.112, '#2a6fb0', 0, 0.08); k.tor(0.03, 0.01, '#f2f2ee', 0.058, 0.15, 0, 0, Math.PI / 2, -Math.PI / 2, Math.PI); }],
  wine: ['Bottle of wine', 14, 1.2, 'glass', 0, k => { k.cyl(0.037, 0.037, 0.2, '#1f4a2a'); k.cyl(0.013, 0.036, 0.07, '#1f4a2a', 0, 0.2); k.cyl(0.013, 0.013, 0.07, '#1f4a2a', 0, 0.27); k.cyl(0.014, 0.014, 0.04, '#7a1f2b', 0, 0.3); k.box(0.06, 0.07, 0.002, '#f1e9d0', 0, 0.06, 0.037); }],
  beer: ['Bottle of beer', 3, 0.5, 'glass', 5, k => { k.cyl(0.03, 0.03, 0.14, '#6b3a12'); k.cyl(0.011, 0.03, 0.05, '#6b3a12', 0, 0.14); k.cyl(0.011, 0.011, 0.04, '#6b3a12', 0, 0.19); k.cyl(0.013, 0.013, 0.008, '#c9a227', 0, 0.23); k.box(0.05, 0.05, 0.002, '#ffd23f', 0, 0.05, 0.03); }],
  whisky: ['Whisky', 28, 1.1, 'glass', 0, k => { k.box(0.08, 0.17, 0.05, '#a8621c'); k.cyl(0.015, 0.03, 0.03, '#a8621c', 0, 0.17); k.cyl(0.017, 0.017, 0.035, '#141414', 0, 0.2); k.box(0.06, 0.05, 0.002, '#141414', 0, 0.05, 0.026); }],
  jar: ['Jar of pickles', 4, 0.5, 'glass', 0, k => { k.cyl(0.045, 0.045, 0.12, '#7d9a3a'); k.cyl(0.047, 0.047, 0.02, '#c0392b', 0, 0.12); k.box(0.07, 0.05, 0.002, '#f2efe8', 0, 0.04, 0.046); }],
  pills: ['Pain pills', 8, 0.1, null, 12, k => { k.cyl(0.024, 0.024, 0.07, '#e0662a'); k.cyl(0.027, 0.027, 0.02, '#f8f8f4', 0, 0.07); k.box(0.035, 0.035, 0.002, '#ffffff', 0, 0.02, 0.024); }],
  medbox: ['Cold medicine', 9, 0.15, null, 18, k => { k.box(0.12, 0.08, 0.04, '#f8f8f4'); k.box(0.122, 0.02, 0.042, '#2a6fb0', 0, 0.03); }],
  firstaid: ['First aid kit', 40, 1.0, null, 60, k => { k.box(0.24, 0.16, 0.08, '#d0342c'); k.box(0.07, 0.024, 0.002, '#ffffff', 0, 0.068, 0.041); k.box(0.024, 0.07, 0.002, '#ffffff', 0, 0.045, 0.041); k.box(0.08, 0.015, 0.02, '#8a1218', 0, 0.16); }],
  lotion: ['Lotion', 7, 0.4, null, 0, (k, c = '#f3a6c3') => { k.cyl(0.032, 0.035, 0.15, c); k.cyl(0.012, 0.012, 0.03, '#f8f8f4', 0, 0.15); k.box(0.04, 0.012, 0.012, '#f8f8f4', 0.015, 0.175); }],
  polish: ['Nail polish', 6, 0.06, 'glass', 0, (k, c = '#d0342c') => { k.box(0.034, 0.04, 0.034, c); k.cyl(0.008, 0.008, 0.045, '#141414', 0, 0.04); }],
  dryer: ['Hair dryer', 25, 0.7, null, 0, k => { k.cyl(0.045, 0.04, 0.16, '#141414', 0, 0.14, -0.05, 14, Math.PI / 2); k.cyl(0.05, 0.05, 0.02, '#3a3a3a', 0, 0.14, 0.11, 14, Math.PI / 2); k.box(0.035, 0.14, 0.045, '#141414', 0, 0, -0.02, -0.15); }],
  spray: ['Spray bottle', 5, 0.5, 'splash', 0, k => { k.cyl(0.035, 0.035, 0.15, '#7fc6e0'); k.cyl(0.015, 0.02, 0.03, '#141414', 0, 0.15); k.box(0.03, 0.03, 0.06, '#141414', 0, 0.175, 0.015); k.box(0.012, 0.05, 0.012, '#141414', 0, 0.13, 0.04, 0.3); }],
  clipper: ['Hair clippers', 30, 0.4, null, 0, k => { k.box(0.05, 0.16, 0.04, '#2c2c2c'); k.box(0.055, 0.02, 0.012, '#c9ccd1', 0, 0.16, 0.012); k.box(0.02, 0.05, 0.002, '#c9a227', 0, 0.06, 0.021); }],
  shoebox: ['Shoe box', 80, 1.0, null, 0, (k, c = '#e0662a') => { k.box(0.34, 0.12, 0.2, c); k.box(0.345, 0.03, 0.205, '#141414', 0, 0.1); k.box(0.08, 0.03, 0.002, '#f8f8f4', 0, 0.04, 0.101); }],
  sneaker: ['Sneaker', 45, 0.4, null, 0, (k, c = '#f2efe8') => { k.box(0.11, 0.03, 0.28, '#f8f8f4'); k.box(0.1, 0.06, 0.2, c, 0, 0.03, -0.035); k.sph(0.055, c, 0, 0.04, 0.07, 1, 0.6, 1.2); k.box(0.104, 0.02, 0.07, '#d0342c', 0, 0.05, -0.05); }],
  shirt: ['Aloha shirt', 35, 0.25, null, 0, (k, c = '#b3122a') => { k.box(0.3, 0.035, 0.24, c); k.box(0.12, 0.006, 0.05, '#f8f8f4', 0, 0.035, 0.09); for (let i = 0; i < 4; i++) k.sph(0.025, '#ffd23f', -0.1 + i * 0.065, 0.037, -0.05 + (i % 2) * 0.07, 1, 0.15, 1, 6, 4); }],
  hat: ['Snapback', 20, 0.15, null, 0, (k, c = '#141414') => { k.add(new THREE.SphereGeometry(0.09, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.75, 1), c); k.box(0.16, 0.008, 0.1, c, 0, 0, 0.1); k.sph(0.012, '#ffffff', 0, 0.068, 0); }],
  deterg: ['Laundry detergent', 9, 2.5, 'splash', 0, k => { k.box(0.16, 0.24, 0.1, '#ff7a1a'); k.box(0.04, 0.08, 0.03, '#ff7a1a', 0.05, 0.24); k.cyl(0.025, 0.025, 0.03, '#1f3a8a', -0.04, 0.24); k.box(0.1, 0.07, 0.002, '#1f3a8a', -0.01, 0.08, 0.051); }],
  basket: ['Laundry basket', 12, 0.8, null, 0, k => { k.box(0.5, 0.02, 0.36, '#4aa3ff'); for (const s of [-1, 1]) { k.box(0.5, 0.26, 0.02, '#4aa3ff', 0, 0.02, s * 0.17); k.box(0.02, 0.26, 0.36, '#4aa3ff', s * 0.24, 0.02, 0); } k.box(0.52, 0.025, 0.38, '#2a7fd0', 0, 0.27); }],
  phonebox: ['Phone (boxed)', 199, 0.4, null, 0, k => { k.box(0.09, 0.17, 0.04, '#f8f8f4'); k.box(0.075, 0.15, 0.002, '#141414', 0, 0.01, 0.021); }],
  phone: ['Burner phone', 50, 0.2, 'glass', 0, k => { k.box(0.075, 0.155, 0.012, '#202326', 0, 0, 0, -1.2); k.box(0.068, 0.14, 0.002, '#3fa9ff', 0, 0.006, 0.006, -1.2); }],
  boombox: ['Boombox', 60, 3.5, null, 0, k => { k.box(0.5, 0.26, 0.14, '#2c2c2c'); for (const s of [-1, 1]) { k.cyl(0.08, 0.08, 0.01, '#141414', s * 0.15, 0.13, 0.07, 16, Math.PI / 2); k.cyl(0.03, 0.03, 0.012, '#c9ccd1', s * 0.15, 0.13, 0.071, 10, Math.PI / 2); } k.box(0.12, 0.08, 0.004, '#7a8a95', 0, 0.12, 0.071); k.box(0.42, 0.02, 0.02, '#c9ccd1', 0, 0.3); for (const s of [-1, 1]) k.box(0.02, 0.06, 0.02, '#c9ccd1', s * 0.2, 0.26); }],
  tv: ['Television', 120, 6, 'glass', 0, k => { k.box(0.6, 0.38, 0.08, '#141414', 0, 0.08); k.box(0.54, 0.32, 0.004, '#28323a', 0, 0.11, 0.041); k.box(0.16, 0.02, 0.12, '#141414'); k.box(0.04, 0.08, 0.03, '#141414', 0, 0.02); }],
  trophy: ['Trophy', 25, 1.2, null, 0, k => { k.box(0.1, 0.06, 0.1, '#3b2a1c'); k.cyl(0.012, 0.012, 0.08, '#d4a63a', 0, 0.06); k.lathe([[0, 0], [0.02, 0], [0.05, 0.03], [0.06, 0.1], [0.063, 0.11]], '#d4a63a', 0, 0.13); k.tor(0.025, 0.006, '#d4a63a', 0.058, 0.2, 0, 0, 0, -Math.PI / 2, Math.PI); k.tor(0.025, 0.006, '#d4a63a', -0.058, 0.2, 0, 0, 0, Math.PI / 2, Math.PI); }],
  jbox: ['Jewelry box', 150, 0.3, null, 0, k => { k.box(0.1, 0.05, 0.08, '#1c1838'); k.box(0.1, 0.03, 0.08, '#1c1838', 0, 0.05, -0.04, -1.1); k.tor(0.017, 0.004, '#d4a63a', 0, 0.06, 0.0, 0.4); k.sph(0.008, '#dff4ff', 0, 0.078, 0.004); }],
  pot: ['Potted plant', 12, 2.0, 'china', 0, k => { k.cyl(0.1, 0.075, 0.15, '#b5602a', 0, 0, 0, 12); k.cyl(0.11, 0.11, 0.025, '#a3521f', 0, 0.14, 0, 12); k.cyl(0.095, 0.095, 0.01, '#3a2a1a', 0, 0.15); for (let i = 0; i < 5; i++) { const a = i * 1.26; k.sph(0.06, i % 2 ? '#3f8a3a' : '#2f6b2a', Math.cos(a) * 0.05, 0.22 + (i % 3) * 0.04, Math.sin(a) * 0.05, 1, 1.4, 1, 6, 5); } }],
  vase: ['Vase of flowers', 18, 0.8, 'glass', 0, (k, c = '#ff6b9a') => { k.lathe([[0, 0], [0.05, 0], [0.06, 0.06], [0.035, 0.18], [0.045, 0.2]], '#9fd4e8'); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.3; k.cyl(0.004, 0.004, 0.14, '#3f8a3a', Math.cos(a) * 0.015, 0.18, Math.sin(a) * 0.015, 5, Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); k.sph(0.03, i % 2 ? c : '#ffd23f', Math.cos(a) * 0.05, 0.32, Math.sin(a) * 0.05, 1, 0.7, 1, 7, 5); } }],
  bouquet: ['Bouquet', 15, 0.3, 'food', 0, (k, c = '#ff6b9a') => { k.cone(0.07, 0.22, '#f2efe8', 0, 0, 0, 10, Math.PI); for (let i = 0; i < 5; i++) { const a = i * 1.26; k.sph(0.035, i % 2 ? c : '#fff07a', Math.cos(a) * 0.04, 0.26, Math.sin(a) * 0.04, 1, 0.7, 1, 7, 5); } }],
  lei: ['Plumeria lei', 15, 0.2, 'food', 8, k => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; k.sph(0.028, i % 2 ? '#fff6e0' : '#ffd23f', Math.cos(a) * 0.12, 0.014, Math.sin(a) * 0.12, 1, 0.5, 1, 7, 4); } }],
  wax: ['Board wax', 4, 0.1, null, 0, k => { k.cyl(0.04, 0.04, 0.035, '#f8f8f4', 0, 0, 0, 14); k.cyl(0.041, 0.041, 0.012, '#d0342c', 0, 0.012, 0, 14); }],
  skate: ['Skateboard', 55, 2.2, null, 0, (k, c = '#1c7fb0') => { k.box(0.2, 0.015, 0.78, c, 0, 0.075); for (const z of [-0.26, 0.26]) { k.box(0.16, 0.03, 0.05, '#c9ccd1', 0, 0.045, z); for (const x of [-0.08, 0.08]) k.cyl(0.028, 0.028, 0.03, '#f2efe8', x, 0.028, z, 10, 0, 0, Math.PI / 2).translate(0.015 * Math.sign(x), 0.0, 0); } }],
  sunscreen: ['Sunscreen', 9, 0.3, 'splash', 0, k => { k.box(0.06, 0.15, 0.035, '#ffd23f'); k.cyl(0.015, 0.015, 0.02, '#e0662a', 0, 0.15); k.box(0.04, 0.04, 0.002, '#e0662a', 0, 0.06, 0.018); }],
  plush: ['Plush bear', 10, 0.3, null, 0, (k, c = '#c98a46') => { k.sph(0.08, c, 0, 0.08, 0, 1, 1.1, 0.9); k.sph(0.06, c, 0, 0.2, 0); for (const s of [-1, 1]) { k.sph(0.022, c, s * 0.045, 0.255, 0); k.sph(0.03, c, s * 0.07, 0.03, 0.04); k.sph(0.025, c, s * 0.085, 0.11, 0.0); k.sph(0.008, '#141414', s * 0.02, 0.21, 0.055); } k.sph(0.018, '#f2e3c9', 0, 0.19, 0.055); }],
  prize: ['Prize ticket roll', 2, 0.2, null, 0, k => { k.cyl(0.06, 0.06, 0.06, '#ff7a1a', 0, 0, 0, 14); k.cyl(0.02, 0.02, 0.062, '#c9a227', 0, -0.001); }],
  /* ---- IKEYA ---- */
  chair: ['Dining chair', 25, 5, null, 0, k => { k.box(0.42, 0.04, 0.42, '#d9b98a', 0, 0.44); for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) k.box(0.035, 0.44, 0.035, '#c9a46f', x, 0, z); for (const s of [-1, 1]) k.box(0.035, 0.46, 0.035, '#c9a46f', s * 0.18, 0.48, -0.18); for (const y of [0.62, 0.78]) k.box(0.36, 0.05, 0.025, '#d9b98a', 0, y, -0.18); }],
  stool: ['Step stool', 8, 2, null, 0, k => { k.cyl(0.16, 0.16, 0.03, '#f2efe8', 0, 0.42, 0, 16); for (let i = 0; i < 3; i++) { const a = i * 2.094; k.box(0.03, 0.44, 0.03, '#d9b98a', Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11, Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); } }],
  sidetable: ['Side table', 15, 4, null, 0, (k, c = '#f2efe8') => { k.box(0.55, 0.04, 0.55, c, 0, 0.45); for (const [x, z] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) k.cyl(0.024, 0.024, 0.45, c, x, 0, z, 8); }],
  lamp: ['Desk lamp', 12, 1.5, 'glass', 0, (k, c = '#f2efe8') => { k.cyl(0.08, 0.09, 0.02, c, 0, 0, 0, 14); k.cyl(0.01, 0.01, 0.3, '#c9ccd1', 0, 0.02, 0, 6); k.cone(0.09, 0.12, c, 0, 0.26, 0, 14); k.sph(0.03, '#fff3c4', 0, 0.27, 0); }],
  pillow: ['Cushion', 6, 0.4, null, 0, (k, c = '#ffd23f') => { k.sph(0.22, c, 0, 0.06, 0, 1, 0.28, 1, 12, 6); }],
  frame: ['Picture frame', 5, 0.6, 'glass', 0, (k, c = '#1d1d1d') => { k.box(0.3, 0.4, 0.03, c); k.box(0.24, 0.34, 0.002, '#f2efe8', 0, 0.03, 0.016); k.box(0.18, 0.2, 0.002, '#8ab0c9', 0, 0.1, 0.017); k.box(0.18, 0.06, 0.002, '#7a9a5a', 0, 0.1, 0.018); }],
  candle: ['Candle', 3, 0.3, null, 0, (k, c = '#f8f4e8') => { k.cyl(0.04, 0.04, 0.1, c, 0, 0, 0, 12); k.cyl(0.003, 0.003, 0.02, '#141414', 0, 0.1); }],
  plate2: ['Plate', 2, 0.4, 'china', 0, (k, c = '#ffffff') => { k.lathe([[0, 0], [0.07, 0], [0.12, 0.015], [0.13, 0.022]], c, 0, 0, 0, 18); }],
  glass: ['Drinking glass', 1, 0.2, 'glass', 0, k => { k.lathe([[0, 0], [0.035, 0], [0.037, 0.005], [0.04, 0.11]], '#cfe8f2', 0, 0, 0, 12); }],
  flatpack: ['Flat-pack wardrobe', 89, 18, null, 0, k => { k.box(0.6, 0.12, 1.6, '#b48a5a'); k.box(0.3, 0.004, 0.2, '#f2efe8', 0, 0.12, 0.5); k.box(0.6, 0.004, 0.05, '#7a5a3a', 0, 0.121, -0.3); }],
  flatpackS: ['Flat-pack shelf', 39, 9, null, 0, k => { k.box(0.4, 0.1, 1.0, '#c29a68'); k.box(0.2, 0.004, 0.14, '#f2efe8', 0, 0.1, 0.3); }],
  bin2: ['Storage box', 7, 1.0, null, 0, (k, c = '#4aa3ff') => { k.box(0.36, 0.22, 0.26, c); k.box(0.38, 0.02, 0.28, c, 0, 0.22); k.box(0.08, 0.02, 0.002, '#ffffff', 0, 0.16, 0.131); }],
  plant2: ['Fig tree', 29, 6, 'china', 0, k => { k.cyl(0.16, 0.13, 0.28, '#f2efe8', 0, 0, 0, 14); k.cyl(0.02, 0.025, 0.6, '#6b4a2a', 0, 0.26); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.1 + (i % 3) * 0.05; k.sph(0.09, i % 2 ? '#3f8a3a' : '#2f6b2a', Math.cos(a) * r, 0.75 + (i % 4) * 0.1, Math.sin(a) * r, 1, 0.8, 1, 6, 5); } }],
  whale: ['Plush whale', 15, 0.4, null, 0, k => { k.sph(0.12, '#3d6fa8', 0, 0.12, 0, 1, 0.9, 2.2, 12, 8); k.sph(0.1, '#f2efe8', 0, 0.075, 0.04, 0.9, 0.5, 1.8, 10, 6); k.box(0.24, 0.02, 0.08, '#3d6fa8', 0, 0.14, -0.3, 0, 0, 0.0); for (const s of [-1, 1]) { k.box(0.1, 0.015, 0.05, '#3d6fa8', s * 0.13, 0.08, 0.06, 0, 0, s * -0.5); k.sph(0.012, '#141414', s * 0.07, 0.15, 0.2); } }],
  rug: ['Rolled rug', 39, 6, null, 0, (k, c = '#c0392b') => { k.cyl(0.11, 0.11, 1.3, c, 0, 0.11, 0, 14, 0, 0, Math.PI / 2).translate(0.65, 0, 0); k.cyl(0.112, 0.112, 0.1, '#f2efe8', -0.25, 0.11, 0, 14, 0, 0, Math.PI / 2).translate(0.05, 0, 0); }],
  meatballs: ['Meatball plate', 5, 0.6, 'china', 30, k => { k.lathe([[0, 0], [0.07, 0], [0.12, 0.015], [0.13, 0.022]], '#ffffff', 0, 0, 0, 18); for (let i = 0; i < 7; i++) { const a = i * 0.9; k.sph(0.022, '#6b3a1c', Math.cos(a) * 0.04, 0.035, Math.sin(a) * 0.04 - 0.02, 1, 0.9, 1, 7, 5); } k.box(0.08, 0.02, 0.05, '#f0d9a8', 0.05, 0.016, 0.05); k.sph(0.018, '#b3141b', -0.05, 0.03, 0.05, 1.3, 0.5, 1, 6, 4); }],
  hotdog: ['Hot dog', 1, 0.15, 'food', 10, k => { k.cyl(0.025, 0.025, 0.16, '#e9c48a', 0, 0.025, 0, 10, 0, 0, Math.PI / 2).translate(0.08, 0, 0); k.cyl(0.015, 0.015, 0.19, '#b3462a', 0, 0.045, 0, 8, 0, 0, Math.PI / 2).translate(0.095, 0, 0); k.box(0.12, 0.004, 0.012, '#ffd23f', 0, 0.062); }],
  bag: ['Blue shopping bag', 1, 0.3, null, 0, k => { k.box(0.5, 0.32, 0.22, '#1d55b5'); for (const s of [-1, 1]) k.tor(0.1, 0.012, '#1d55b5', s * 0.12, 0.32, 0, 0, 0, 0, Math.PI); k.box(0.2, 0.06, 0.002, '#ffd23f', 0, 0.16, 0.111); }],
  /* ---- on the street ---- */
  cart: ['Shopping cart', null, 14, null, 0, k => {
    const m = '#b9bec4', r = '#d0342c';
    k.box(0.56, 0.02, 0.85, m, 0, 0.42);
    for (const s of [-1, 1]) { k.box(0.02, 0.02, 0.87, m, s * 0.28, 0.84); k.box(0.58, 0.02, 0.02, m, 0, 0.84, s * 0.425); }
    for (let z = -0.36; z <= 0.37; z += 0.12) for (const s of [-1, 1]) k.box(0.012, 0.42, 0.012, m, s * 0.28, 0.43, z);
    for (let x = -0.24; x <= 0.25; x += 0.12) for (const s of [-1, 1]) k.box(0.012, 0.42, 0.012, m, x, 0.43, s * 0.425);
    for (const [x, z] of [[-0.24, -0.38], [0.24, -0.38], [-0.24, 0.38], [0.24, 0.38]]) { k.box(0.025, 0.36, 0.025, m, x, 0.08, z); k.cyl(0.05, 0.05, 0.03, '#141414', x + 0.015, 0.0, z, 10, 0, 0, Math.PI / 2).translate(0, 0.05, 0); }
    for (const s of [-1, 1]) k.box(0.02, 0.3, 0.02, m, s * 0.26, 0.84, -0.44, -0.5);
    k.cyl(0.02, 0.02, 0.6, r, 0.3, 1.1, -0.57, 8, 0, 0, Math.PI / 2);
  }],
  crate: ['Wooden crate', null, 10, null, 0, k => { const w = '#b48a5a', d = '#8a6640'; k.box(0.6, 0.5, 0.6, w); for (const s of [-1, 1]) { k.box(0.62, 0.06, 0.06, d, 0, 0, s * 0.28); k.box(0.62, 0.06, 0.06, d, 0, 0.44, s * 0.28); k.box(0.06, 0.06, 0.62, d, s * 0.28, 0.0, 0); k.box(0.06, 0.06, 0.62, d, s * 0.28, 0.44, 0); } for (const s of [-1, 1]) k.box(0.7, 0.05, 0.02, d, 0, 0.22, s * 0.305, 0, 0, s * 0.62); }],
  pallet: ['Pallet', null, 15, null, 0, k => { const w = '#c9a46f'; for (let i = -3; i <= 3; i++) k.box(0.12, 0.022, 1.0, w, i * 0.165, 0.12); for (const x of [-0.5, 0, 0.5]) k.box(0.1, 0.1, 1.0, '#a8865a', x * 0.95, 0.02); for (const z of [-0.45, 0.45]) k.box(1.1, 0.02, 0.1, w, 0, 0, z); }],
  barrel: ['Oil drum', null, 18, null, 0, (k, c = '#1f5fa8') => { k.cyl(0.29, 0.29, 0.88, c, 0, 0, 0, 16); for (const y of [0.28, 0.58]) k.cyl(0.3, 0.3, 0.03, c, 0, y, 0, 16); k.cyl(0.295, 0.295, 0.02, '#5b6168', 0, 0.88, 0, 16); k.cyl(0.03, 0.03, 0.02, '#141414', 0.16, 0.89, 0.0, 8); }],
  tbarrel: ['Traffic barrel', null, 8, null, 0, k => { for (let i = 0; i < 5; i++) k.cyl(0.25 - i * 0.012, 0.26 - i * 0.012, 0.19, i % 2 ? '#f8f8f4' : '#ff6a13', 0, i * 0.19, 0, 14); k.cyl(0.36, 0.36, 0.05, '#141414', 0, 0, 0, 14); k.cyl(0.12, 0.12, 0.05, '#ff6a13', 0, 0.95, 0, 10); }],
  pchair: ['Plastic chair', null, 3, null, 0, (k, c = '#f2efe8') => { k.box(0.44, 0.04, 0.42, c, 0, 0.4); for (const [x, z] of [[-0.19, -0.17], [0.19, -0.17], [-0.19, 0.17], [0.19, 0.17]]) k.cyl(0.02, 0.026, 0.4, c, x, 0, z, 6); k.box(0.44, 0.4, 0.03, c, 0, 0.44, -0.2, -0.15); for (const s of [-1, 1]) k.box(0.03, 0.04, 0.36, c, s * 0.21, 0.6, -0.02); }],
  aframe: ['Sandwich board', null, 6, null, 0, (k, c = '#2a2a2a') => { for (const s of [-1, 1]) { k.box(0.6, 0.95, 0.03, '#6b4a2a', 0, 0, s * 0.16, -s * 0.17); k.box(0.5, 0.75, 0.002, c, 0, 0.1, s * 0.16 + s * 0.017, -s * 0.17); k.box(0.36, 0.03, 0.003, '#f8f8f4', 0, 0.55, s * 0.18 + s * 0.02, -s * 0.17); k.box(0.28, 0.03, 0.003, '#ffd23f', 0, 0.45, s * 0.17 + s * 0.02, -s * 0.17); } }],
  recycle: ['Recycling bin', null, 9, null, 0, k => { k.cyl(0.27, 0.23, 0.9, '#2a6fb0', 0, 0, 0, 14); k.cyl(0.29, 0.29, 0.06, '#1f4f80', 0, 0.9, 0, 14); k.box(0.3, 0.02, 0.06, '#141414', 0, 0.96); for (let i = 0; i < 3; i++) { const a = i * 2.094; k.box(0.06, 0.012, 0.02, '#f8f8f4', Math.cos(a) * 0.05, 0.5 + Math.sin(a) * 0.05, 0.255, 0, 0, a + 0.5); } }],
  wheelie: ['Wheelie bin', null, 14, null, 0, (k, c = '#2f6b2a') => { k.box(0.56, 0.95, 0.62, c, 0, 0.05); k.box(0.6, 0.05, 0.68, c, 0, 1.0, 0.02); k.cyl(0.02, 0.02, 0.58, '#141414', 0, 0.96, -0.33, 6, 0, 0, Math.PI / 2).translate(0.29, 0, 0); for (const s of [-1, 1]) k.cyl(0.09, 0.09, 0.05, '#141414', s * 0.3, 0.0, -0.26, 10, 0, 0, Math.PI / 2).translate(0.0, 0.09, 0); k.box(0.2, 0.12, 0.002, '#f8f8f4', 0, 0.6, 0.311); }],
  litter: ['Litter can', null, 16, null, 0, (k, c = '#2b5d3a') => { k.cyl(0.3, 0.3, 0.86, c, 0, 0, 0, 14); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; k.box(0.05, 0.78, 0.03, '#204a2d', Math.cos(a) * 0.305, 0.04, Math.sin(a) * 0.305, 0, -a + Math.PI / 2, 0); } k.sph(0.31, c, 0, 0.86, 0, 1, 0.42, 1, 14, 6); k.box(0.24, 0.1, 0.05, '#141414', 0, 0.92, 0.27); k.box(0.16, 0.04, 0.002, '#ffd23f', 0, 0.5, 0.33); }],
  planter: ['Planter', null, 20, 'china', 0, k => { k.cyl(0.32, 0.25, 0.55, '#9a8a7a', 0, 0, 0, 14); k.cyl(0.34, 0.34, 0.05, '#8a7a6a', 0, 0.52, 0, 14); for (let i = 0; i < 7; i++) { const a = i * 0.9; k.cone(0.06, 0.6 + (i % 3) * 0.15, '#3f8a3a', Math.cos(a) * 0.12, 0.52, Math.sin(a) * 0.12, 5, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); } }],
  cbox: ['Cardboard box', null, 2, null, 0, k => { k.box(0.5, 0.36, 0.4, '#c29a68'); k.box(0.505, 0.002, 0.06, '#d9c29a', 0, 0.36); k.box(0.1, 0.08, 0.002, '#141414', -0.12, 0.2, 0.201); }],
  tire: ['Old tire', null, 9, null, 0, k => { k.tor(0.3, 0.1, '#1d1d1d', 0, 0.1, 0, Math.PI / 2); k.cyl(0.21, 0.21, 0.12, '#2a2a2a', 0, 0.04, 0, 14); }],
  cooler: ['Cooler', null, 4, null, 0, k => { k.box(0.56, 0.32, 0.34, '#d0342c'); k.box(0.58, 0.07, 0.36, '#f8f8f4', 0, 0.32); k.box(0.36, 0.03, 0.04, '#f8f8f4', 0, 0.4); }],
  extinguisher: ['Fire extinguisher', null, 5, null, 0, k => { k.cyl(0.075, 0.075, 0.46, '#d0342c', 0, 0, 0, 12); k.sph(0.075, '#d0342c', 0, 0.46, 0, 1, 0.6, 1); k.box(0.04, 0.08, 0.1, '#141414', 0, 0.5, 0.02); k.cyl(0.012, 0.012, 0.3, '#141414', 0.07, 0.2, 0.0, 6, 0, 0, 0.1); }],
  cone2: ['Traffic cone', null, 3, null, 0, k => { k.box(0.42, 0.04, 0.42, '#ff6a13'); k.cyl(0.03, 0.17, 0.68, '#ff6a13', 0, 0.04, 0, 12); k.cyl(0.085, 0.11, 0.13, '#f8f8f4', 0, 0.36, 0, 12); }],
  stopsign: ['Stop sign', null, 9, null, 0, k => { k.box(1.0, 0.08, 0.6, '#ff8a1a'); k.cyl(0.03, 0.03, 2.0, '#9aa3aa', 0, 0.08, 0, 6); const g = new THREE.CircleGeometry(0.34, 8, Math.PI / 8); k.add(g, '#b3141b', 0, 1.85, 0.035); const g2 = new THREE.CircleGeometry(0.34, 8, Math.PI / 8); g2.rotateY(Math.PI); k.add(g2, '#9aa3aa', 0, 1.85, 0.025); const t = new THREE.RingGeometry(0.29, 0.31, 8, 1, Math.PI / 8); k.add(t, '#f4f1ea', 0, 1.85, 0.037); k.box(0.36, 0.08, 0.004, '#f4f1ea', 0, 1.81, 0.038); }]
};

/* colour variants that share a build */
const THING_VARIANTS = {
  canG: ['can', '#2f8a3a', 'Can of soda'], canY: ['can', '#e8b21a', 'Can of juice'], canB: ['can', '#1d55b5', 'Can of soda'], canK: ['can', '#141414', 'Energy drink'],
  chipsR: ['chips', '#d0342c'], chipsG: ['chips', '#3f8a3a'], cerealB: ['cereal', '#2a6fb0'], cerealY: ['cereal', '#e8b21a'],
  lotionB: ['lotion', '#9fd4e8'], lotionW: ['lotion', '#f8f8f4'], polishP: ['polish', '#e88cb0'], polishB: ['polish', '#1f3a8a'], polishG: ['polish', '#d4a63a'],
  shoeboxB: ['shoebox', '#141414'], shoeboxW: ['shoebox', '#f2efe8'], sneakerB: ['sneaker', '#141414'], sneakerR: ['sneaker', '#d0342c'],
  shirtB: ['shirt', '#1f3a8a'], shirtG: ['shirt', '#2f6b4f'], shirtW: ['shirt', '#f2efe8'], hatR: ['hat', '#b3122a'], hatB: ['hat', '#1c7fb0'],
  vaseY: ['vase', '#ffd23f'], vaseW: ['vase', '#f8f8f4'], bouquetR: ['bouquet', '#d0342c'], skateY: ['skate', '#ffd23f'], skateK: ['skate', '#141414'],
  plushP: ['plush', '#f3a6c3'], plushB: ['plush', '#7fc6e0'], plushW: ['plush', '#f2efe8'],
  sidetableK: ['sidetable', '#1d1d1d'], sidetableW: ['sidetable', '#c9a46f'], lampK: ['lamp', '#1d1d1d'], lampY: ['lamp', '#ffd23f'],
  pillowB: ['pillow', '#1d55b5'], pillowG: ['pillow', '#7a9a5a'], pillowW: ['pillow', '#f2efe8'], pillowP: ['pillow', '#e88cb0'],
  frameW: ['frame', '#f2efe8'], frameO: ['frame', '#c9a46f'], candleR: ['candle', '#b3141b'], candleB: ['candle', '#7fc6e0'],
  plate2B: ['plate2', '#2a6fb0'], plate2G: ['plate2', '#7a9a5a'], bin2W: ['bin2', '#f2efe8'], bin2G: ['bin2', '#7a9a5a'],
  rugB: ['rug', '#1d55b5'], rugG: ['rug', '#7a9a5a'], barrelR: ['barrel', '#b3141b'], barrelY: ['barrel', '#e8b21a'],
  pchairG: ['pchair', '#3f8a3a'], pchairB: ['pchair', '#1d55b5'], aframeG: ['aframe', '#1f4a2a'], wheelieB: ['wheelie', '#1d3a6a'], wheelieK: ['wheelie', '#2a2a2a'], litterK: ['litter', '#2a2a2a']
};

const THINGS = {
  _c: {},
  ids() { return Object.keys(THING_DEFS).concat(Object.keys(THING_VARIANTS)); },
  has(id) { return !!(THING_DEFS[id] || THING_VARIANTS[id]); },
  get(id) {
    let T = this._c[id]; if (T) return T;
    const V = THING_VARIANTS[id], base = V ? V[0] : id, D = THING_DEFS[base]; if (!D) return null;
    const [name, price, mass, frag, heal, build] = D;
    IK.go(); build(IK, V ? V[1] : undefined); const { geo, size } = IK.end();
    const col = geo.attributes.color.array, tint = new THREE.Color(col[0], col[1], col[2]);
    T = this._c[id] = {
      id, base, name: V && V[2] ? V[2] : name, price, mass, frag, heal, geo, size, tint: '#' + tint.getHexString(),
      half: [size[0] / 2, size[1] / 2, size[2] / 2], rad: Math.hypot(size[0], size[1], size[2]) / 2,
      metal: ['can', 'spam', 'barrel', 'cart', 'extinguisher', 'trophy', 'stopsign'].includes(base)
    };
    return T;
  },
  /* a mesh of one item, centred on its middle (for a rigid body or for holding) */
  centred(T) {
    const g = new THREE.Group(), m = new THREE.Mesh(T.geo, ITM_MAT);
    m.position.y = -T.size[1] / 2; m.castShadow = true; m.receiveShadow = true; g.add(m); return g;
  }
};
