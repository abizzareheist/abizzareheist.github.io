'use strict';
/* =====================================================================
   street.js: junk on the street, all of it throwable.
     Sandwich boards and planters outside shop doors, plastic chairs outside
     the food places, shopping carts outside the marts, recycling bins next
     to the litter cans, wheelie bins in the alleys, crates, pallets, drums
     and tires around the warehouses, traffic barrels and portable stop
     signs at the roadworks.
     The big things are solid: walk into them, drive through them, punch
     them, blow them up, and they go flying like the rest of the street furniture.
   ===================================================================== */
const Street = {
  W: null, placed: null, rnd: Math.random,
  inBlock(x, z) {
    return this.W.blocks.some(b => b.kind !== 'none' && b.kind !== 'shore' && b.kind !== 'airport' && b.kind !== 'rental' && x > b.x0 + 0.5 && x < b.x1 - 0.5 && z > b.z0 + 0.5 && z < b.z1 - 0.5);
  },
  free(x, z, r, y0, o = {}) {
    const W = this.W;
    if (!o.road && !this.inBlock(x, z)) return false;
    if (typeof IKEYA_RECT !== 'undefined' && !o.ikeya && x > IKEYA_RECT[0] - 3 && x < IKEYA_RECT[2] + 3 && z > IKEYA_RECT[1] - 3 && z < IKEYA_RECT[3] + 3) return false;
    for (const b of W.grid.near(x, z, r + 0.4)) {
      if (b.max.y < y0 + 0.3 || b.min.y > y0 + 2.2) continue;
      if (x + r > b.min.x && x - r < b.max.x && z + r > b.min.z && z - r < b.max.z) return false;
    }
    for (const P of W.props) if (Math.abs(P.x - x) < r + 0.55 && Math.abs(P.z - z) < r + 0.55) return false;
    for (const D of W.doors) if (Math.abs(D.x - x) < r + 1.3 && Math.abs(D.z - z) < r + 1.3) return false;
    for (const s of W.parking) if (Math.abs(s.x - x) < 3.2 && Math.abs(s.z - z) < 3.2) return false;
    for (const s of W.lotSpots) if (Math.abs(s.x - x) < 3.2 && Math.abs(s.z - z) < 3.2) return false;
    for (const q of this.placed) if (Math.abs(q.x - x) < r + q.r && Math.abs(q.z - z) < r + q.r) return false;
    return true;
  },
  /* is there a wall close by (alleys, loading bays) */
  byWall(x, z, y0) {
    for (const b of this.W.grid.near(x, z, 1.8)) {
      if (b.max.y < y0 + 2.5 || b.prop) continue;
      const cx = clamp(x, b.min.x, b.max.x), cz = clamp(z, b.min.z, b.max.z), d = Math.hypot(x - cx, z - cz);
      if (d > 0.3 && d < 1.6) return true;
    }
    return false;
  },
  put(list, id, x, y, z, yaw, o = {}) {
    const T = THINGS.get(id); if (!T) return false;
    const r = Math.max(T.size[0], T.size[2]) * 0.5;
    if (!o.force && !this.free(x, z, r, y, o)) return false;
    list.push({ id, x, y, z, yaw, col: T.mass >= 2.5, blk: o.blk == null ? -1 : o.blk });
    this.placed.push({ x, z, r });
    return true;
  },
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; },
  build(W) {
    this.W = W; this.placed = [];
    this.rnd = goodsRng(424242);
    const rnd = this.rnd, SL = OAHU.SLAB, list = [];
    W.grid = buildBoxGrid(W.boxes);
    const blkOf = (x, z) => W.blocks.findIndex(b => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1);
    /* ---- shop fronts ---- */
    for (const S of W.shops) {
      if (!S.door) continue;
      const zF = S.face === 's' ? S.z1 : S.z0, zo = zF - S.din * 1.05, face = Math.atan2(0, -S.din), dx = S.door.x, side = rnd() < 0.5 ? 1 : -1, blk = blkOf(dx, zo);
      const kind = S.kind;
      this.put(list, rnd() < 0.5 ? 'aframe' : 'aframeG', dx + side * 1.9, SL, zo, Math.PI / 2, { blk });
      if (rnd() < 0.65) this.put(list, 'planter', dx - side * 2.2, SL, zo + S.din * 0.2, 0, { blk });
      if (kind === 'food' || kind === 'cafe' || kind === 'bakery') {
        for (const k of [3.1, 3.8]) this.put(list, this.pick(['pchair', 'pchairG', 'pchairB']), dx - side * k, SL, zo - S.din * 0.2, face + rand(-0.4, 0.4), { blk });
        if (rnd() < 0.5) this.put(list, 'cooler', dx + side * 3.0, SL, zo, face, { blk });
      }
      if (kind === 'mart' || kind === 'liquor' || kind === 'pharmacy') for (let k = 0; k < 3; k++) this.put(list, 'cart', dx + side * (3.0 + k * 0.38), SL, zo + S.din * 0.1, Math.PI / 2 * side, { blk, force: k > 0 });
      if (kind === 'laundry') this.put(list, 'basket', dx + side * 2.9, SL, zo, face, { blk });
    }
    /* ---- a recycling bin by some of the litter cans ---- */
    for (const P of W.props) {
      if (P.kind !== 'bin' || rnd() > 0.45) continue;
      const blk = blkOf(P.x, P.z);
      for (const [ox, oz] of [[0.85, 0], [-0.85, 0], [0, 0.85], [0, -0.85]]) if (this.put(list, rnd() < 0.7 ? 'recycle' : 'litter', P.x + ox, P.y0, P.z + oz, rand(0, 6.28), { blk })) break;
    }
    /* ---- roadworks: barrels and portable stop signs by the cones ---- */
    for (const P of W.props) {
      if (P.kind !== 'cone' || rnd() > 0.5) continue;
      const blk = blkOf(P.x, P.z);
      for (const [ox, oz] of [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]]) if (this.put(list, 'tbarrel', P.x + ox, P.y0, P.z + oz, rand(0, 6.28), { road: true, blk })) break;
      if (rnd() < 0.35) for (const [ox, oz] of [[2.4, 0.6], [-2.4, -0.6], [0.6, 2.4], [-0.6, -2.4]]) if (this.put(list, 'stopsign', P.x + ox, P.y0, P.z + oz, rand(0, 6.28), { road: true, blk })) break;
    }
    /* ---- alleys and yards ---- */
    W.blocks.forEach((b, bi) => {
      const ind = b.kind === 'ind' || b.kind === 'airind' || b.id === 'airind', city = b.kind === 'mix' || b.kind === 'com' || b.kind === 'res';
      if (!ind && !city) return;
      const tries = ind ? 70 : 26, want = ind ? 12 : 4; let got = 0;
      for (let t = 0; t < tries && got < want; t++) {
        const x = lerp(b.x0 + 2, b.x1 - 2, rnd()), z = lerp(b.z0 + 2, b.z1 - 2, rnd());
        if (!this.free(x, z, 0.9, SL) || !this.byWall(x, z, SL)) continue;
        const yaw = Math.round(rnd() * 4) * Math.PI / 2;
        if (city) {
          this.put(list, this.pick(['wheelie', 'wheelieB', 'wheelieK']), x, SL, z, yaw, { blk: bi });
          if (rnd() < 0.6) this.put(list, 'cbox', x + rand(-1, 1) * 0.9, SL, z + rand(-1, 1) * 0.9, rand(0, 6.28), { blk: bi });
        } else {
          const g = Math.floor(rnd() * 5);
          if (g === 0) { if (this.put(list, 'crate', x, SL, z, yaw, { blk: bi })) { list.push({ id: 'crate', x, y: SL + 0.5, z, yaw: yaw + 0.3, col: false, blk: bi }); if (rnd() < 0.5) this.put(list, 'crate', x + 0.7, SL, z, yaw, { blk: bi, force: true }); } }
          else if (g === 1) { if (this.put(list, 'pallet', x, SL, z, yaw, { blk: bi })) list.push({ id: 'cbox', x, y: SL + 0.14, z, yaw: yaw + 0.2, col: false, blk: bi }); }
          else if (g === 2) { for (const [ox, oz] of [[0, 0], [0.62, 0], [0.31, 0.55]]) this.put(list, this.pick(['barrel', 'barrelR', 'barrelY']), x + ox, SL, z + oz, rand(0, 6), { blk: bi }); }
          else if (g === 3) { if (this.put(list, 'tire', x, SL, z, 0, { blk: bi })) { list.push({ id: 'tire', x: x + 0.03, y: SL + 0.2, z, yaw: 0.4, col: false, blk: bi }); list.push({ id: 'tire', x: x - 0.02, y: SL + 0.4, z: z + 0.03, yaw: 1.1, col: false, blk: bi }); } }
          else { this.put(list, 'tbarrel', x, SL, z, 0, { blk: bi }); this.put(list, 'cbox', x + 0.9, SL, z + 0.2, rand(0, 6), { blk: bi }); this.put(list, 'extinguisher', x - 0.6, SL, z, rand(0, 6), { blk: bi }); }
        }
        got++;
      }
    });
    /* one mesh per block, solid boxes for the big things */
    const byBlk = new Map();
    for (const L of list) { let a = byBlk.get(L.blk); if (!a) byBlk.set(L.blk, a = []); a.push(L); }
    let n = 0;
    for (const a of byBlk.values()) {
      const C = Loose.cluster(W.scene, a, { far: 120, cast: true }); if (!C) continue;
      // cluster() drops nothing (every id is real), so items line up with the list
      C.items.forEach((it, k) => {
        const L = a[k]; it.street = true;
        if (!L || !L.col) return;
        looseSolid(W, it);
      });
      n += C.items.length;
    }
    W._street = n;
  }
};

/* an item shoved off its spot: it becomes a body */
Loose.knock = function (it, vel, o = {}) {
  if (!it.alive || typeof Destruct === 'undefined' || !Destruct.sync()) return null;
  const T = it.T, c = this.centre(it, V3()), mark = it.mark;
  this.hide(it);
  this.topple(it);
  const B = Destruct.addBody(new Body(THINGS.centred(T), c, T.half, { mass: T.mass, life: 60, kind: 'item', metal: T.metal, yaw: it.yaw }));
  B.item = T; B.shop = it.shop || null; B.kqMark = mark || 0; B.byPlayer = !!o.byPlayer;
  B.v.copy(vel); if (B.v.y < 0.8) B.v.y = 0.8 + Math.hypot(vel.x, vel.z) * 0.12;
  B.w.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(1.5 + Math.hypot(vel.x, vel.z) * 0.5);
  if (typeof KQ_MARKS !== 'undefined' && KQ_MARKS && mark) KQ_MARKS.carry(it, B);
  return B;
};
/* whatever was stacked on top of it comes down too */
Loose.topple = function (it) {
  const top = it.y + it.T.size[1], r = Math.max(it.T.size[0], it.T.size[2]) * 0.5;
  for (const o of this.near(it.x, it.z, r + 0.3)) {
    if (o === it || !o.alive || o.y < it.y + 0.05 || Math.abs(o.y - top) > 0.08 || Math.hypot(o.x - it.x, o.z - it.z) > r + 0.1) continue;
    this.knock(o, V3(rand(-1, 1), 0.5, rand(-1, 1)));
  }
};

{
  const base = buildOahu;
  buildOahu = function () {
    const W = base.apply(this, arguments);
    try { Street.build(W); } catch (e) { console.warn('Street', e); }
    return W;
  };
  // cars, kicks, Stand punches: the loose things answer like the street furniture
  const bp0 = Destruct.breakProp;
  Destruct.breakProp = function (P, vel, o = {}) { if (P && P.loose) return Loose.knock(P.loose, vel, o); return bp0.call(this, P, vel, o); };
  // blasts throw them around (and break the fragile ones)
  const bx0 = Destruct.blastExtra;
  Destruct.blastExtra = function (p, r, dmg, byPlayer, src) {
    const res = bx0.apply(this, arguments);
    try {
      for (const it of Loose.near(p.x, p.z, r)) {
        const c = Loose.centre(it, V3()), d = c.distanceTo(p); if (d > r) continue;
        const k = 1 - d / r, f = k * dmg * 0.08, dir = c.sub(p).setY(0); if (dir.lengthSq() < 1e-4) dir.set(1, 0, 0); dir.normalize();
        const B = Loose.knock(it, V3(dir.x * f, 2 + f * 0.6, dir.z * f), { byPlayer });
        if (B && B.item && B.item.frag && k > 0.5) Grab.queue.push(B);
      }
    } catch (e) { console.warn('Street blast', e); }
    return res;
  };
}
