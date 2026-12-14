'use strict';
/* =====================================================================
   venues.js: people who belong to a place rather than to the street.
   The airport terminal and IKEYA register "venues" while the map is built:
     posts   - staff who keep one spot (security at the metal detectors,
               check-in agents, the cook), each in the uniform for the job
     walkers - visitors following a little script: in through the doors,
               queue, check a bag, go through security, sit at a gate, board;
               or browse, try a sofa, pay and leave. Travelers pull rolling
               suitcases or wear backpacks, shoppers carry the big blue bag,
               a flat-pack box, or push a cart.
   They only exist while you are near the place, and the town's own crowd
   (open.js) leaves them alone.
   ===================================================================== */
const VENUE_LOOKS = {
  sec: { top: { color: '#cfdced', sleeves: 'short', trim: '#1b2538' }, pants: '#1b2538', cap: '#1b2538', badge: true, back: 'SECURITY', backC: '#f2f2ef' },
  agent: { top: { color: '#127a6a', sleeves: 'long', trim: '#0b4a40' }, pants: '#1f2a33', lei: '#ff7aa8' },
  agentB: { top: { color: '#7a2e8e', sleeves: 'long', trim: '#4a1a58' }, pants: '#22222a', lei: '#ffd21f' },
  agentC: { top: { color: '#1d3f7a', sleeves: 'long', trim: '#0f2448' }, pants: '#1f2a33', lei: '#f4f4f2' },
  info: { top: { color: '#2a5fa8', sleeves: 'short', trim: '#16335c' }, pants: '#2a2a2e', lei: '#ff9a3c' },
  cook: { top: { color: '#f4f4f2', sleeves: 'short', trim: '#d8d8d4' }, pants: '#2a2a2e', cap: '#f4f4f2', bill: '#e8e8e4' },
  shop: { top: { color: '#24283a', sleeves: 'long', trim: '#c9a227' }, pants: '#1b1b20' },
  lei: { top: { color: '#ffffff', sleeves: 'short', floral: true }, pants: '#c9b48a', lei: '#ff5a8a' },
  ikstaff: { top: { color: '#ffd21f', sleeves: 'short', trim: '#1f56b8' }, pants: '#1f3a6a', shoes: 'sneaker', back: 'IKEYA', backC: '#1f56b8' }
};
const VENUE_SIT = { hipL: [-1.5, 0, 0.1], hipR: [-1.5, 0, -0.1], kneeL: [1.45, 0, 0], kneeR: [1.5, 0, 0], spine: [0.06, 0, 0], neck: [0.12, 0, 0], head: [0.1, 0, 0], shL: [-0.55, 0, 0.12], elL: [-1.05, -0.45, 0], shR: [-0.55, 0, -0.12], elR: [-1.05, 0.45, 0] };
const VENUE_CROSS = { shL: [-0.82, 0, 0.2], elL: [-1.6, -1.35, 0], handL: [0, 0, 0.25], shR: [-0.66, 0, -0.24], elR: [-1.75, 1.3, 0], handR: [0, 0, -0.25] };
const VENUE_TYPE = { shL: [-0.62, 0, 0.16], elL: [-1.05, 0, 0], shR: [-0.62, 0, -0.16], elR: [-1.05, 0, 0] };
const VENUE_BACK = { shL: [0.42, 0, 0.12], elL: [-0.55, 0.4, 0], shR: [0.42, 0, -0.12], elR: [-0.55, -0.4, 0] };

function venueHuman(seed, look) {
  const L = VENUE_LOOKS[look]; if (!L) return VenueLife.mc0(seed, 'guest');
  const rr = mulberry32(((seed * 1e9) | 0) ^ 0x7a11);
  const fem = rr() < 0.45;
  const skin = pick(['#ffe3c8', '#f1c9a5', '#d6a77a', '#a8764f', '#7a4e2f', '#4a2a18', '#e8b48a'], rr);
  const top = Object.assign({ type: 'top', collar: 'crew' }, L.top); if (top.floral) { top.map = floralTex(); delete top.floral; }
  const outfit = [top, { type: 'pants', color: L.pants, belt: '#111' }, { type: 'shoes', style: L.shoes || 'dress', color: L.shoes === 'sneaker' ? '#ece9e2' : '#111', sole: '#111' }];
  const hc = pick(['#0e0c0b', '#2b1b12', '#4a3020', '#6b3e1f', '#a8743a'], rr);
  const hum = new Humanoid({
    skin, body: fem ? 'f' : 'm', outfit, height: 0.94 + rr() * 0.1, bulk: 0.9 + rr() * 0.2,
    hair: fem ? pick(['Bun', 'Bob', 'Long', 'Curly'], rr) : pick(['Buzz', 'Slick', 'Bald', 'Curly', 'Spiky'], rr), hairColor: hc,
    face: fem
      ? { eyes: pick(['Lashes', 'Classic', 'Wide'], rr), eyeColor: '#3a2618', mouth: pick(['Smile', 'Neutral', 'Lipstick'], rr), lips: '#b3384a', hairColor: hc, facial: 'None' }
      : { eyes: pick(['Classic', 'Sharp', 'Wide', 'Sleepy'], rr), eyeColor: '#3a2618', mouth: pick(['Smile', 'Neutral'], rr), hairColor: hc, facial: pick(['None', 'None', 'Stubble', 'Mustache'], rr) }
  });
  const r = hum.headR;
  if (L.cap) {
    mesh(hairCap(r * 1.09, () => Math.PI * 0.4), MAT.std(L.cap, 0.7), hum.accGroup);
    const bill = mesh(new THREE.BoxGeometry(r * 1.05, r * 0.05, r * 0.6), MAT.std(L.bill || '#0d0d0d', 0.4), hum.accGroup, 0, r * 0.35, r * 1.0); bill.rotation.x = 0.15;
  }
  if (L.badge) {
    const bdg = mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.005, 6), MAT.std('#d4a63a', 0.3, 1), hum.j.spine, -0.09, hum.spineY(0.72), shellZ(hum, 0.72, -0.09) + 0.006); bdg.rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.045, 0.08, 0.025), MAT.std('#111', 0.5), hum.j.spine, 0.1, hum.spineY(0.8), shellZ(hum, 0.8, 0.1) + 0.012);
  }
  if (L.back) {
    const k = 'venue_' + L.back + L.backC;
    const lt = Tex._c[k] || (Tex._c[k] = Tex.label(L.back, { size: 72, color: L.backC, font: "'Dela Gothic One', sans-serif", pad: 6 }));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3 / lt.aspect), new THREE.MeshBasicMaterial({ map: lt, transparent: true }));
    back.position.set(0, hum.spineY(0.66), -shellZ(hum, 0.66) - 0.014); back.rotation.y = Math.PI; hum.j.spine.add(back);
  }
  if (L.lei) {
    // a flower lei round the neck: a ring of little blossoms
    const g = grp(hum.j.spine, 0, hum.spineY(0.96), 0.01); g.rotation.x = 0.35;
    const fm = MAT.std(L.lei, 0.9), cm = MAT.std('#ffe9a8', 0.8), geo = VenueLife.geo('blossom', () => new THREE.IcosahedronGeometry(0.026, 0));
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; mesh(geo, k % 4 ? fm : cm, g, Math.sin(a) * 0.118, 0, Math.cos(a) * 0.105); }
  }
  const phone = grp(hum.j.handR, 0, -0.08, 0.035);
  mesh(roundedBox(0.07, 0.14, 0.01, 0.008), MAT.std('#111', 0.3, 0.5), phone);
  phone.visible = false; hum.phone = phone;
  hum.trimShadows();
  return hum;
}

const VenueLife = {
  _look: null, acc: 0, _geo: {}, _mat: {},
  mc0: null,
  geo(k, make) { return this._geo[k] || (this._geo[k] = make()); },
  mat(c, r = 0.6, m = 0, o) { const k = c + r + m + (o ? JSON.stringify(Object.keys(o)) : ''); return this._mat[k] || (this._mat[k] = MAT.std(c, r, m, o)); },
  add(W, V) {
    const v = Object.assign({ npcs: [], on: false, r: 100, far: 150, walkers: 10, posts: [], lines: {} }, V);
    (W.venues || (W.venues = [])).push(v);
    if (!W._venueTick) { W._venueTick = true; W.updaters.push((dt) => this.tick(W, dt)); }
    return v;
  },
  /* is a spot out of your sight right now (far away, or behind you)? */
  hidden(x, z) {
    const c = R.camera; if (!c) return true;
    const p = c.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
    if (d > 48) return true;
    const f = c.getWorldDirection(V3()); return (f.x * dx + f.z * dz) / (d || 1) < 0.15;
  },
  tick(W, dt) {
    if (typeof OpenWorld === 'undefined' || Game.mode !== OpenWorld || !W.venues) return;
    // staff chat when you walk up to them
    this.chatT = (this.chatT || 0) - dt;
    if (this.chatT <= 0) { this.chatT = 0.4; this.chat(W); }
    this.acc -= dt; if (this.acc > 0) return; this.acc = 0.5;
    const P = OpenWorld.pos();
    let budget = 3;   // new people per half second, so nothing hitches
    for (const V of W.venues) {
      V.npcs = V.npcs.filter(e => !e.dead && Enemies.list.includes(e));
      for (const e of V.npcs.slice()) if (Math.hypot(e.pos.x - V.c.x, e.pos.z - V.c.z) > V.far) this.drop(e);
      const d = Math.hypot(P.x - V.c.x, P.z - V.c.z);
      if (d > V.r + 25) { if (V.on) { for (const e of V.npcs.slice()) this.drop(e); V.npcs = []; V.on = false; for (const p of V.posts) p.e = null; if (V.seats) for (const s of V.seats) s.by = null; } continue; }
      if (d > V.r) continue;
      if (!V.on) { V.on = true; V.fill = V.walkers; }
      for (const p of V.posts) {
        if (budget <= 0) break;
        if (p.e && !p.e.dead && Enemies.list.includes(p.e)) continue;
        if (p.e && p.e.dead) { p.goneT = p.goneT || OpenWorld.t; if (OpenWorld.t - p.goneT < 75) continue; }
        p.goneT = 0; p.e = this.spawnPost(V, p); budget--;
      }
      let n = V.npcs.filter(e => e._venue && !e._venue.post).length;
      while (n < V.walkers && budget > 0) {
        const fresh = V.fill > 0; const e = this.spawnWalker(V, fresh); if (!e) break;
        if (fresh) V.fill--; n++; budget--;
      }
    }
  },
  spawnPost(V, p) {
    this._look = p.look;
    let e; try { e = Enemies.add(new Ped(V3(p.x, p.y || OAHU.SLAB, p.z), { yaw: p.yaw, clerk: true })); } finally { this._look = null; }
    e._venue = { V, post: p, idle: p.idle || 'stand' };
    e.shop = { name: V.name, KD: { till: V.till || [120, 380] }, regLooted: false, robbedT: 0, clerk: e };
    e.money = Math.floor(rand(10, 60));
    V.npcs.push(e); return e;
  },
  spawnWalker(V, fresh) {
    const plan = V.plan(V, fresh); if (!plan || !plan.steps || !plan.steps.length) return null;
    const s0 = plan.start || plan.steps[0];
    const free = () => { for (const s of plan.seats || []) if (s.by === true) s.by = null; };
    if (!fresh && !plan.inside && !this.hidden(s0.x, s0.z)) { free(); return null; }
    this._look = plan.look || 'traveler';
    let e; try { e = Enemies.add(new Ped(V3(s0.x, s0.y != null ? s0.y : OAHU.SLAB, s0.z), { yaw: plan.yaw != null ? plan.yaw : rand(-Math.PI, Math.PI) })); } finally { this._look = null; }
    e._venue = { V, post: null, steps: plan.steps, i: plan.i || 0, waitT: null, walkT: 0, sp: plan.sp || rand(1.0, 1.35), carry: plan.carry || null, sit: false, seat: null };
    e.walkSp = e._venue.sp;
    if (plan.carry) this.giveProp(e, plan.carry, plan.color);
    if (plan.pack || plan.packOn) this.givePack(e, plan.pack);
    for (const s of plan.seats || []) s.by = e;
    V.npcs.push(e);
    return e;
  },
  drop(e) {
    const v = e._venue; if (v && v.V.seats) for (const s of v.V.seats) if (s.by === e) s.by = null;
    if (v && v.prop && v.prop.parent) v.prop.parent.remove(v.prop);
    if (v && v.pack && v.pack.parent) v.pack.parent.remove(v.pack);
    if (Enemies.list.includes(e)) Enemies.remove(e);
    if (v) { const a = v.V.npcs, i = a.indexOf(e); if (i >= 0) a.splice(i, 1); }
  },
  chat(W) {
    const P = Player.pos;
    for (const V of W.venues) {
      if (!V.on) continue;
      for (const e of V.npcs) {
        const v = e._venue; if (!v.post || e.dead || e.kd || e.ps !== 'clerk') continue;
        const lines = v.post.lines || V.lines[v.post.look]; if (!lines) continue;
        const d = Math.hypot(e.pos.x - P.x, e.pos.z - P.z);
        if (d > 3.4 || Math.abs(e.pos.y - P.y) > 2) continue;
        if (v.saidT && OpenWorld.t - v.saidT < 16) continue;
        v.saidT = OpenWorld.t;
        if (typeof StreetLife !== 'undefined') StreetLife.say(e, pick(lines), 'chat', 3);
      }
    }
  },

  /* ---------- a walker's script, one step at a time ---------- */
  step(e, dt) {
    const v = e._venue, st = v.steps[v.i];
    if (!st) { if (v.gone || this.hidden(e.pos.x, e.pos.z) || v.overT > 25) { this.drop(e); return true; } v.overT = (v.overT || 0) + dt; return CityLife.stand(e, dt, null); }
    if (v.waitT == null) {
      // walking there (a seat or a queue spot that's taken gets swapped for another)
      if (st.seatObj && st.seatObj.by && st.seatObj.by !== e) { v.i++; return CityLife.stand(e, dt, null); }
      const dx = st.x - e.pos.x, dz = st.z - e.pos.z, d = Math.hypot(dx, dz);
      v.walkT += dt;
      if (d > (st.r || 0.45) && v.walkT < (st.tmax || 45)) { v.sit = false; return CityLife.stand(e, dt, null, dx / d, dz / d, st.sp || v.sp); }
      v.waitT = st.wait || 0; v.walkT = 0;
      if (st.fn) st.fn(e, v);
      if (st.gone) { v.gone = true; this.drop(e); return true; }
    }
    v.waitT -= dt;
    v.sit = !!st.sit;
    if (v.sit) { e.pos.x = damp(e.pos.x, st.x, 8, dt); e.pos.z = damp(e.pos.z, st.z, 8, dt); }
    if (v.waitT <= 0) { v.waitT = null; v.sit = false; if (st.seatObj && st.seatObj.by === e) st.seatObj.by = null; v.i++; }
    return CityLife.stand(e, dt, st.face != null ? st.face : null);
  },
  freeSeat(V, group) {
    const list = (V.seats || []).filter(s => !s.by && (group === true || s.g === group));
    return list.length ? pick(list) : null;
  },

  /* ---------- what they carry ---------- */
  giveProp(e, kind, color) {
    const v = e._venue, M = this, g = new THREE.Group();
    if (kind === 'roll') {
      const c = color || pick(['#1d2a3a', '#b8302a', '#2a5fa8', '#3c3c42', '#c9a227', '#6a3fb5', '#127a5a', '#d8d4cc']);
      const body = M.mat(c, 0.45, 0.1), dark = M.mat('#1a1a1c', 0.5, 0.3), steel = M.mat('#b5b9bf', 0.35, 0.7);
      mesh(this.geo('caseB', () => new THREE.BoxGeometry(0.4, 0.58, 0.24)), body, g, 0, 0.36, 0);
      mesh(this.geo('caseR', () => new THREE.BoxGeometry(0.41, 0.04, 0.25)), dark, g, 0, 0.36, 0);
      for (const s of [-1, 1]) { mesh(this.geo('caseH', () => new THREE.BoxGeometry(0.018, 0.44, 0.018)), steel, g, s * 0.11, 0.86, -0.1); mesh(this.geo('caseW', () => new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10).rotateZ(Math.PI / 2)), dark, g, s * 0.15, 0.04, -0.09); }
      mesh(this.geo('caseG', () => new THREE.BoxGeometry(0.26, 0.03, 0.035)), dark, g, 0, 1.08, -0.1);
      e.root.add(g); v.prop = g; v.carry = 'roll';
    } else if (kind === 'ikbag') {
      const blue = M.mat('#1f56b8', 0.7), yel = M.mat('#ffd21f', 0.6);
      mesh(this.geo('ikbag', () => new THREE.BoxGeometry(0.5, 0.34, 0.24)), blue, g, 0, 0, 0);
      for (const s of [-1, 1]) mesh(this.geo('ikstrap', () => new THREE.BoxGeometry(0.04, 0.36, 0.02)), yel, g, s * 0.12, 0.3, 0);
      const things = M.mat(pick(['#e8dcc4', '#c0392b', '#7fa0c8', '#f2f0ea']), 0.8);
      mesh(this.geo('ikstuff', () => new THREE.BoxGeometry(0.36, 0.12, 0.16)), things, g, 0.04, 0.2, 0);
      e.root.add(g); g.position.set(0.3, 0.78, 0.02); v.prop = g; v.carry = 'ikbag';
    } else if (kind === 'box') {
      const card = M.mat('#c29a68', 0.95), tape = M.mat('#efe9dc', 0.8);
      mesh(this.geo('flatbox', () => new THREE.BoxGeometry(0.1, 0.5, 1.05)), card, g, 0, 0, 0);
      mesh(this.geo('flatlabel', () => new THREE.BoxGeometry(0.104, 0.16, 0.3)), tape, g, 0, 0.08, 0.2);
      e.root.add(g); g.position.set(0.3, 0.9, 0.05); v.prop = g; v.carry = 'box';
    } else if (kind === 'cart') {
      const steel = M.mat('#c4c9cf', 0.35, 0.6), dark = M.mat('#2a2c30', 0.6), wire = (World.cur && World.cur.M && World.cur.M.chain) || steel, yel = M.mat('#ffd21f', 0.6);
      mesh(this.geo('cartBase', () => new THREE.BoxGeometry(0.56, 0.03, 0.86)), steel, g, 0, 0.42, 0);
      for (const s of [-1, 1]) mesh(this.geo('cartSide', () => new THREE.PlaneGeometry(0.86, 0.42).rotateY(Math.PI / 2)), wire, g, s * 0.28, 0.63, 0);
      for (const s of [-1, 1]) mesh(this.geo('cartEnd', () => new THREE.PlaneGeometry(0.56, 0.42)), wire, g, 0, 0.63, s * 0.43);
      mesh(this.geo('cartHandle', () => new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8).rotateZ(Math.PI / 2)), yel, g, 0, 1.0, -0.5);
      for (const s of [-1, 1]) mesh(this.geo('cartPost', () => new THREE.BoxGeometry(0.025, 0.6, 0.025)), steel, g, s * 0.27, 0.7, -0.46);
      for (const [x, z] of [[-0.24, -0.36], [0.24, -0.36], [-0.24, 0.36], [0.24, 0.36]]) { mesh(this.geo('cartLeg', () => new THREE.BoxGeometry(0.025, 0.36, 0.025)), steel, g, x, 0.22, z); mesh(this.geo('cartWheel', () => new THREE.CylinderGeometry(0.05, 0.05, 0.03, 10).rotateZ(Math.PI / 2)), dark, g, x, 0.05, z); }
      const card = M.mat('#c29a68', 0.95);
      for (let k = 0; k < 1 + Math.floor(Math.random() * 3); k++) mesh(this.geo('cartBox', () => new THREE.BoxGeometry(0.44, 0.1, 0.78)), card, g, 0, 0.5 + k * 0.11, 0);
      if (Math.random() < 0.6) mesh(this.geo('ikbag', () => new THREE.BoxGeometry(0.5, 0.34, 0.24)), M.mat('#1f56b8', 0.7), g, 0, 0.9, 0.2);
      e.root.add(g); g.position.set(0, 0, 0.82); v.prop = g; v.carry = 'cart';
    }
  },
  givePack(e, c) {
    const v = e._venue, hum = e.hum, g = new THREE.Group();
    const m = this.mat(c || pick(['#2a2a2e', '#3d4a5c', '#7a1f1f', '#127a5a', '#c9a227', '#6b4a2e']), 0.8);
    mesh(this.geo('pack', () => new THREE.BoxGeometry(0.3, 0.4, 0.16)), m, g, 0, 0, 0);
    mesh(this.geo('packP', () => new THREE.BoxGeometry(0.24, 0.16, 0.06)), m, g, 0, -0.08, -0.1);
    g.position.set(0, hum.spineY(0.55), -shellZ(hum, 0.55) - 0.085);
    hum.j.spine.add(g); v.pack = g;
  },
  dropBag(e) {
    // checked in: the suitcase goes down the belt; the backpack stays
    const v = e._venue; if (v.prop && v.carry === 'roll') { v.prop.parent && v.prop.parent.remove(v.prop); v.prop = null; v.carry = null; }
  },
  pickBag(e) { const v = e._venue; if (!v.prop) this.giveProp(e, 'roll'); },

  /* poses on top of the normal walk: pulling a case, pushing a cart, sitting down, staff at their posts */
  pose(e, v, speed) {
    const hm = e.hum;
    if (v.post) {
      if (speed > 0.3) return;
      const t = (OpenWorld.t || 0) + e.id * 1.7;
      if (v.idle === 'cross') hm.set(VENUE_CROSS);
      else if (v.idle === 'back') hm.set(VENUE_BACK);
      else if (v.idle === 'type') { hm.set(VENUE_TYPE); hm.j.handL.rotation.x = Math.sin(t * 13) * 0.12; hm.j.handR.rotation.x = Math.sin(t * 11 + 1) * 0.12; hm.j.head.rotation.x += 0.18; }
      // a glance about now and then
      hm.j.head.rotation.y += Math.sin(t * 0.37) * Math.sin(t * 0.23) * 0.5;
      return;
    }
    if (v.sit) {
      hm.set(VENUE_SIT); hm.j.hips.position.y = 0.55;
      if (v.prop && v.carry === 'roll') { v.prop.position.set(0.55, 0, 0.25); v.prop.rotation.set(0, 0, 0); }
      if (v.prop && v.carry === 'cart') v.prop.visible = false;
      if (v.prop && (v.carry === 'ikbag' || v.carry === 'box')) { v.prop.position.set(0.5, 0.18, 0.2); v.prop.rotation.set(0, 0, v.carry === 'box' ? Math.PI / 2 : 0); }
      // phone out while waiting at the gate
      if (hm.phone && ((e.id * 7) % 3 === 0)) { hm.phone.visible = true; hm.j.shR.rotation.set(-0.7, 0, -0.1); hm.j.elR.rotation.set(-1.9, 0, 0); hm.j.head.rotation.x = 0.4; }
      return;
    }
    if (hm.phone) hm.phone.visible = false;
    if (!v.prop) return;
    v.prop.visible = true;
    if (v.carry === 'roll') {
      v.prop.position.set(0.3, 0, -0.62); v.prop.rotation.set(speed > 0.2 ? 0.42 : 0.1, 0, 0);
      if (speed > 0.2) { hm.j.shR.rotation.set(0.38, 0, -0.14); hm.j.elR.rotation.set(-0.12, 0, 0); hm.j.handR.rotation.set(0.3, 0, 0); }
    } else if (v.carry === 'cart') {
      v.prop.position.set(0, 0, 0.82); v.prop.rotation.set(0, 0, 0);
      hm.j.shL.rotation.set(-0.95, 0, 0.1); hm.j.elL.rotation.set(-0.5, 0, 0); hm.j.shR.rotation.set(-0.95, 0, -0.1); hm.j.elR.rotation.set(-0.5, 0, 0);
    } else if (v.carry === 'box') {
      v.prop.position.set(0.3, 0.9, 0.05); v.prop.rotation.set(0, 0, 0);
      hm.j.shL.rotation.set(-0.15, 0, 0.42); hm.j.elL.rotation.set(-1.15, 0, 0);
    } else if (v.carry === 'ikbag') {
      v.prop.position.set(0.3, 0.78, 0.02); v.prop.rotation.set(0, 0, 0);
      hm.j.shL.rotation.set(0.05, 0, 0.14); hm.j.elL.rotation.set(-1.6, 0, 0);
    }
  }
};
VenueLife.mc0 = makeCivilian;

/* a person made while a venue is spawning someone gets the uniform for the job */
makeCivilian = function (seed, look) {
  const L = VenueLife._look;
  if (L && L !== 'traveler') return venueHuman(seed, L);
  return VenueLife.mc0(seed, look);
};

{
  // venue people take their own steps whenever they're calm
  const sp0 = CityLife.special;
  CityLife.special = function (e, dt) {
    const v = e._venue;
    if (v && !v.post && e.ow === 'ped' && !e._clutch && !e._puz && !(e._bump && e._bump.t < 0.7) && (e.ps === 'walk' || e.ps === 'idle')) return VenueLife.step(e, dt);
    return sp0.call(this, e, dt);
  };
  const an0 = Ped.prototype.anim;
  Ped.prototype.anim = function (dt, speed) {
    an0.call(this, dt, speed);
    const v = this._venue; if (!v || this.dead || this.kd || this.state === 4) return;
    if (this.ps !== 'walk' && this.ps !== 'idle' && this.ps !== 'clerk') { v.sit = false; if (v.prop && v.carry === 'roll') v.prop.rotation.set(0.1, 0, 0); return; }
    VenueLife.pose(this, v, speed);
  };
}
