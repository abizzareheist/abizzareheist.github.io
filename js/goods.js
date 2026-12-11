'use strict';
/* =====================================================================
   goods.js: every shop in Oahu is stocked.
     shops.js marks where goods can sit (counters, gondola lips, tables,
     planks, benches); this fills them by trade, in facings like a real
     store, and merges each shop's stock into one mesh (throw.js).
     Pick anything up, pay at the till, or walk out with it (shoplifting).
   ===================================================================== */
const GOODS = {
  food: { counter: ['cup', 'can', 'canG', 'chips'], table: ['plate', 'cup', 'bowl'] },
  cafe: { counter: ['boba', 'mug', 'loaf'], table: ['boba', 'mug'] },
  bakery: { counter: ['mbox', 'loaf'], plank: [['loaf'], ['mbox'], ['loaf', 'mbox'], ['mbox']], table: ['mug', 'mbox'] },
  mart: { counter: ['chips', 'can', 'canK', 'spam'], shelf: [['milk', 'spam', 'jar'], ['chips', 'chipsR', 'chipsG', 'cereal', 'cerealB', 'cerealY'], ['can', 'canG', 'canY', 'canB', 'canK', 'spam']] },
  liquor: { counter: ['beer', 'chips'], shelf: [['can', 'canK', 'canB', 'canG'], ['beer', 'wine'], ['wine', 'whisky'], ['chips', 'chipsR', 'whisky']] },
  pharmacy: { counter: ['pills', 'medbox'], shelf: [['firstaid', 'medbox'], ['pills', 'medbox', 'lotion', 'lotionB', 'lotionW'], ['sunscreen', 'lotion', 'pills', 'polish']] },
  salon: { counter: ['polish', 'polishP', 'lotion'], salon: ['polish', 'polishP', 'polishB', 'polishG', 'lotion', 'lotionW'] },
  barber: { counter: ['spray', 'clipper'], barber: ['clipper', 'spray', 'dryer'] },
  tailor: { counter: ['hat', 'hatR', 'shirt'], fold: ['shirt', 'shirtB', 'shirtG', 'shirtW', 'hat', 'hatB'] },
  shoes: { counter: ['shoebox'], bench: ['shoebox', 'shoeboxB', 'shoeboxW', 'sneaker', 'sneakerB', 'sneakerR'], ledge: ['shoebox', 'shoeboxB', 'shoeboxW', 'sneaker', 'sneakerR'] },
  laundry: { counter: ['deterg'], washer: ['deterg'], fold: ['basket', 'deterg'] },
  cell: { counter: ['phonebox', 'phone'], cell: ['phonebox', 'phone', 'phonebox'] },
  pawn: { counter: ['boombox', 'trophy', 'tv'] },
  jewelry: { counter: ['jbox', 'jbox', 'trophy'] },
  florist: { counter: ['bouquet', 'lei', 'bouquetR'], flower: ['pot', 'vase', 'vaseY', 'vaseW', 'bouquet', 'bouquetR'] },
  surf: { counter: ['wax', 'sunscreen', 'skate', 'skateY', 'skateK'] },
  arcade: { counter: ['plush', 'plushP', 'plushB', 'plushW', 'prize'] }
};
/* a repeatable random stream, so every player's shops hold the same things in the same places */
function goodsRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const Goods = {
  /* lay a row of goods along a slot: runs of the same thing, a few of each */
  row(list, S, slot, pool, rnd, o = {}) {
    const a = slot.a, b = slot.b, L = a.distanceTo(b), u = b.clone().sub(a);
    if (L > 1e-3) u.multiplyScalar(1 / L); else u.set(1, 0, 0);
    const cy = Math.cos(slot.yaw), sy = Math.sin(slot.yaw);
    const along = T => Math.abs(T.size[0] * (cy * u.x - sy * u.z)) + Math.abs(T.size[2] * (sy * u.x + cy * u.z));
    const gap = slot.gap != null ? slot.gap : 0.025, sparse = o.sparse || 0;
    let s = 0, id = null, run = 0, n = 0;
    if (L < 1e-3) { const T = THINGS.get(pool[Math.floor(rnd() * pool.length)]); if (T) list.push({ id: T.id, x: a.x, y: a.y, z: a.z, yaw: slot.yaw, shop: S }); return 1; }
    while (s < L && n < (o.max || 80)) {
      if (run <= 0) { id = pool[Math.floor(rnd() * pool.length)]; run = 2 + Math.floor(rnd() * 4); }
      const T = THINGS.get(id); if (!T) break;
      const wd = along(T); if (s + wd > L + 0.02) { run = 0; if (wd < 0.06) break; s += 0.04; continue; }
      if (rnd() >= sparse) {
        const c = s + wd / 2;
        list.push({ id, x: a.x + u.x * c, y: a.y, z: a.z + u.z * c, yaw: slot.yaw + (o.jit ? (rnd() - 0.5) * o.jit : 0), shop: S });
        n++;
      }
      s += wd + gap; run--;
    }
    return n;
  },
  stock(W, S) {
    const G = GOODS[S.kind]; if (!G || !S.slots) return null;
    const rnd = goodsRng(9173 + S.id * 7919), list = [];
    for (const sl of S.slots) {
      let pool = G[sl.tag]; if (!pool) continue;
      if (Array.isArray(pool[0])) pool = pool[(sl.lv || 0) % pool.length];
      const o = sl.tag === 'shelf' || sl.tag === 'plank' || sl.tag === 'ledge' ? { sparse: 0.08 } : sl.tag === 'counter' ? { sparse: 0.45, max: 6, jit: 0.4 } : { sparse: 0.25, jit: 0.5 };
      this.row(list, S, sl, pool, rnd, o);
      if (list.length > 280) break;
    }
    return list.length ? Loose.cluster(W.scene, list, { far: 48 }) : null;
  },
  fill(W) { let n = 0; for (const S of W.shops) { const C = this.stock(W, S); if (C) { S.goods = C; n += C.items.length; } } W._goods = n; }
};

{
  const base = buildOahu;
  buildOahu = function () {
    Loose.reset();
    const W = base.apply(this, arguments);
    try { Goods.fill(W); } catch (e) { console.warn('Goods', e); }
    return W;
  };
}
