'use strict';
/* =====================================================================
   throw.js: pick things up and throw them (Oahu).
     V (rebindable: "Pick up / set down") takes the thing under the crosshair:
       goods off shop shelves, IKEYA stock, the street furniture (stop signs,
       trash cans, benches, cones, mailboxes, meters, news boxes, barricades),
       the new street junk, and anything already knocked loose.
     Click throws it where you look. V again sets it down. Right click eats or drinks food.
     Glass and china shatter when they land hard or hit someone; food splats; the rest bounces.
     The heavier it is and the faster it flies, the harder it hits: light things sting,
     heavy things knock people flat (players too).
     Goods aren't yours until you pay at the register. Walk out with them and it's shoplifting.
   ===================================================================== */
const GRAB_PROPS = { stop: 'Stop sign', bin: 'Trash can', news: 'Newspaper box', bench: 'Bench', mail: 'Mailbox', meter: 'Parking meter', cone: 'Traffic cone', barrier: 'Barricade' };
const GRAB_MAXKG = 70;
const _gF = V3(), _gV = V3(), _gD = V3(), _gA = V3();

/* line of sight over a short distance: only the boxes near the line, and never the thing itself */
function losShort(a, b, skip) {
  const W = OpenWorld.W; if (!W || !W.grid) return true;
  const d = _gD.copy(b).sub(a), L = d.length(); if (L < 1e-3) return true; d.multiplyScalar(1 / L);
  for (const bx of W.grid.near((a.x + b.x) / 2, (a.z + b.z) / 2, L / 2 + 1)) {
    if (bx === skip || bx.noBullet || (skip && bx.prop && bx.prop === skip.prop)) continue;
    if (bx.max.y < Math.min(a.y, b.y) - 0.05 || bx.min.y > Math.max(a.y, b.y) + 0.05) continue;
    if (rayBox(a, d, bx, L) < L - 0.12) return false;
  }
  return true;
}

/* ================= the goods sitting on shelves, merged a shop at a time ================= */
const Loose = {
  items: [], clusters: [], grid: new Map(), CELL: 8,
  reset() {
    for (const C of this.clusters) { if (C.mesh.parent) C.mesh.parent.remove(C.mesh); C.mesh.geometry.dispose(); }
    this.items = []; this.clusters = []; this.grid.clear();
  },
  key(x, z) { return Math.floor(x / this.CELL) + ',' + Math.floor(z / this.CELL); },
  /* list: [{ id, x, y (bottom), z, yaw, shop }] -> one mesh in the scene */
  cluster(scene, list, o = {}) {
    let nv = 0, ni = 0;
    for (const L of list) { L.T = THINGS.get(L.id); if (!L.T) continue; nv += L.T.geo.attributes.position.count; ni += L.T.geo.index.count; }
    if (!nv) return null;
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
    const C = { mesh: null, items: [], c: V3(), r: 0, far: o.far || 75, dirty: false };
    let vo = 0, io = 0;
    const bb = new THREE.Box3();
    for (const L of list) {
      const T = L.T; if (!T) continue;
      const g = T.geo, P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = g.attributes.position.count;
      const cy = Math.cos(L.yaw || 0), sy = Math.sin(L.yaw || 0);
      for (let i = 0; i < n; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], j = (vo + i) * 3;
        pos[j] = L.x + x * cy + z * sy; pos[j + 1] = L.y + y + 0.005; pos[j + 2] = L.z - x * sy + z * cy;
        const nx = N[i * 3], nz = N[i * 3 + 2];
        nor[j] = nx * cy + nz * sy; nor[j + 1] = N[i * 3 + 1]; nor[j + 2] = -nx * sy + nz * cy;
      }
      col.set(g.attributes.color.array.subarray(0, n * 3), vo * 3);
      for (let k = 0; k < I.length; k++) idx[io + k] = I[k] + vo;
      const it = { i: this.items.length, T, C, vo, vc: n, x: L.x, y: L.y, z: L.z, yaw: L.yaw || 0, shop: L.shop || null, alive: true, mark: 0 };
      this.items.push(it); C.items.push(it);
      const k = this.key(it.x, it.z); let cell = this.grid.get(k); if (!cell) this.grid.set(k, cell = []); cell.push(it);
      bb.expandByPoint(_gV.set(L.x, L.y, L.z)); bb.expandByPoint(_gV.set(L.x, L.y + T.size[1], L.z));
      vo += n; io += I.length;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
    C.mesh = new THREE.Mesh(geo, ITM_MAT); C.mesh.receiveShadow = true; C.mesh.castShadow = !!o.cast; C.mesh.name = 'goods';
    bb.getCenter(C.c); C.r = bb.getSize(_gV).length() / 2;
    scene.add(C.mesh); this.clusters.push(C);
    return C;
  },
  near(x, z, r) {
    const out = [], c0 = Math.floor((x - r) / this.CELL), c1 = Math.floor((x + r) / this.CELL), d0 = Math.floor((z - r) / this.CELL), d1 = Math.floor((z + r) / this.CELL);
    for (let a = c0; a <= c1; a++) for (let b = d0; b <= d1; b++) { const cell = this.grid.get(a + ',' + b); if (cell) for (const it of cell) if (it.alive && Math.abs(it.x - x) < r && Math.abs(it.z - z) < r) out.push(it); }
    return out;
  },
  centre(it, out = V3()) { return out.set(it.x, it.y + it.T.size[1] / 2, it.z); },
  /* gone from the shelf: fold its triangles to a point */
  hide(it) {
    if (!it.alive) return; it.alive = false;
    if (it.P) { it.P.alive = false; const b = it.P.box; if (b) { b.min.set(1e6, 1e6, 1e6); b.max.set(1e6, 1e6, 1e6); } }
    const a = it.C.mesh.geometry.attributes.position.array;
    for (let i = it.vo; i < it.vo + it.vc; i++) { a[i * 3] = it.x; a[i * 3 + 1] = it.y - 5; a[i * 3 + 2] = it.z; }
    it.C.dirty = true;
  },
  update() {
    const cam = R.camera.position;
    for (const C of this.clusters) {
      if (C.dirty) { C.dirty = false; C.mesh.geometry.attributes.position.needsUpdate = true; }
      C.mesh.visible = cam.distanceTo(C.c) < C.far + C.r;
    }
  }
};


/* a solid box for a loose thing that people and cars bump into (it acts like street furniture) */
function looseSolid(W, it, shrink = 0.03) {
  const T = it.T, c = Math.abs(Math.cos(it.yaw)), s = Math.abs(Math.sin(it.yaw));
  const hx = Math.max(0.12, (c * T.size[0] + s * T.size[2]) / 2 - shrink), hz = Math.max(0.12, (s * T.size[0] + c * T.size[2]) / 2 - shrink);
  const box = new THREE.Box3(V3(it.x - hx, it.y, it.z - hz), V3(it.x + hx, it.y + T.size[1], it.z + hz));
  const P = { kind: 'loose', loose: it, x: it.x, z: it.z, y0: it.y, h: T.size[1], r: Math.max(hx, hz), mass: T.mass, brk: clamp(T.mass * 0.12, 0.4, 3), pieces: [], alive: true, box };
  box.prop = P; it.P = P; W.boxes.push(box); return P;
}
/* ================= holding and throwing ================= */
const Grab = {
  held: null, aim: null, tipEl: null, holdEl: null, cd: 0, armT: 0, armK: 0, queue: [], stash: new Map(), _r: false,
  on() { return Game.mode === OpenWorld && !!OpenWorld.W; },
  can() {
    const OW = OpenWorld;
    return this.on() && Player.enabled && !Player.out && !Player.downed && Player.hp > 0 && !OW.car && !OW.downing && !UI.menuOpen &&
      !(typeof StreetLife !== 'undefined' && (StreetLife.tum || StreetLife.qte || StreetLife.getUp)) && !(typeof Sea !== 'undefined' && Sea.swimming) &&
      !(typeof TS !== 'undefined' && TS.frozenMe && TS.frozenMe());
  },
  key() { return typeof Binds !== 'undefined' ? Binds.label('Grab') : 'V'; },
  ui() {
    if (this.tipEl) return;
    const css = document.createElement('style');
    css.textContent = `#grabTip,#grabHold{position:fixed;left:50%;transform:translateX(-50%);z-index:60;pointer-events:none;font:800 14px 'Nunito',Arial,sans-serif;color:#fff;
      background:rgba(14,10,24,.72);border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:6px 12px;white-space:nowrap;display:none;text-shadow:0 1px 2px #000}
      #grabTip{top:calc(50% + 34px)}#grabHold{bottom:118px}
      #grabTip .k,#grabHold .k{display:inline-block;min-width:18px;padding:1px 6px;margin-right:6px;border-radius:5px;background:#ffd36b;color:#1a1024;text-align:center;text-shadow:none}
      #grabHold .k{margin-left:12px}#grabHold .k:first-child{margin-left:0}#grabTip .p{color:#9be08f;margin-left:6px}#grabTip .w{color:#ff9a8a;margin-left:6px}`;
    document.head.append(css);
    this.tipEl = document.createElement('div'); this.tipEl.id = 'grabTip';
    this.holdEl = document.createElement('div'); this.holdEl.id = 'grabHold';
    document.body.append(this.tipEl, this.holdEl);
  },
  chip(el, parts) {
    const sig = JSON.stringify(parts); if (el._sig === sig) return; el._sig = sig; el.textContent = '';
    for (const [cls, t] of parts) { const s = document.createElement('span'); if (cls) s.className = cls; s.textContent = t; el.append(s); }
  },
  showTip(on) {
    this.ui();
    if (!on || !this.aim || $('#hud').hidden) { this.tipEl.style.display = 'none'; return; }
    const A = this.aim, parts = [['k', this.key()], ['', 'Pick up ' + A.name]];
    if (A.price && A.shop) parts.push(['p', fmtMoney(A.price)]);
    if (A.heavy) parts.push(['w', 'heavy']);
    this.chip(this.tipEl, parts); this.tipEl.style.display = 'block';
  },
  showHold() {
    this.ui();
    const H = this.held;
    if (!H || $('#hud').hidden) { this.holdEl.style.display = 'none'; return; }
    const parts = [['', H.name], ['k', 'M1'], ['', 'Throw'], ['k', this.key()], ['', 'Set down']];
    if (H.heal) parts.push(['k', 'M2'], ['', H.T && ['cup', 'boba', 'can', 'milk', 'beer', 'canG', 'canY', 'canB', 'canK'].includes(H.T.id) ? 'Drink' : 'Eat']);
    if (H.shop && H.price) parts.push(['', ' · unpaid ' + fmtMoney(H.price)]);
    this.chip(this.holdEl, parts); this.holdEl.style.display = 'block';
  },

  /* what's under the crosshair */
  find() {
    const W = OpenWorld.W, eye = R.camera.position, f = R.camera.getWorldDirection(_gF);
    let best = null, bs = 1e9;
    const test = (c, rad, o, skip) => {
      const v = _gV.copy(c).sub(eye), t = v.dot(f);
      if (t < 0.15 || t > 2.9) return;
      const perp = v.addScaledVector(f, -t).length(), allow = 0.2 + Math.min(rad, 0.9) * 0.65;
      if (perp > allow) return;
      const s = perp / allow + t * 0.2;
      if (s >= bs || !losShort(eye, c, skip)) return;
      bs = s; best = o;
    };
    const px = Player.pos.x, pz = Player.pos.z;
    for (const it of Loose.near(px, pz, 3.3)) {
      const c = Loose.centre(it, V3());
      test(c, it.T.rad, { kind: 'L', it, name: it.T.name, price: it.T.price, shop: it.shop, heavy: it.T.mass > 30 }, it.P ? it.P.box : null);
    }
    if (typeof Destruct !== 'undefined' && Destruct.bodies) for (const B of Destruct.bodies) {
      if (B.t > B.life || B.mass > GRAB_MAXKG || (B.thr && !B.thr.done) || Math.abs(B.p.x - px) > 3.5 || Math.abs(B.p.z - pz) > 3.5) continue;
      const name = B.item ? B.item.name : GRAB_PROPS[B.kind] || (B.kind === 'chunk' ? 'Debris' : 'Junk');
      test(B.p, B.rad, { kind: 'B', B, name, price: B.item && B.shop ? B.item.price : null, shop: B.shop || null, heavy: B.mass > 30 });
    }
    for (const b of W.grid.near(px, pz, 3.2)) {
      const P = b.prop; if (!P || !P.alive || !GRAB_PROPS[P.kind] || P.mass > GRAB_MAXKG) continue;
      const c = V3(P.x, P.y0 + Math.min(P.h, 1.7) * 0.5, P.z);
      test(c, Math.min(P.h * 0.5, 0.9), { kind: 'P', P, name: GRAB_PROPS[P.kind], heavy: P.mass > 30 }, b);
    }
    return best;
  },

  /* ---- pick it up ---- */
  take(A) {
    let obj, half, mass, name, T = null, B = null, src = A.kind, idx = -1, shop = null;
    if (A.kind === 'L') {
      const it = A.it; T = it.T; idx = it.i; shop = it.shop;
      if (Loose.topple) Loose.topple(it);
      Loose.hide(it);
      obj = THINGS.centred(T); half = T.half.slice(); mass = T.mass; name = T.name;
      if (KQ_MARKS) KQ_MARKS.carry(it, null);
    } else if (A.kind === 'P') {
      const P = A.P; idx = OpenWorld.W.props.indexOf(P);
      B = Destruct.breakProp(P, V3(0, 0.2, 0), { byPlayer: false }); if (!B) return;
      this.unbody(B); obj = B.obj; half = B.h.slice(); mass = B.mass; name = GRAB_PROPS[P.kind];
    } else {
      B = A.B; this.unbody(B); T = B.item || null; shop = B.shop || null;
      obj = B.obj; half = B.h.slice(); mass = B.mass; name = A.name;
      if (KQ_MARKS) KQ_MARKS.carry(null, B);
    }
    if (B) { obj.position.set(0, 0, 0); obj.quaternion.identity(); }
    const rad = Math.hypot(half[0], half[1], half[2]);
    this.held = { obj, half, mass, name, T, B, src, idx, shop, price: T ? T.price : null, heal: T ? T.heal : 0, rad, t: 0, mark: A.it ? A.it.mark : B ? B.kqMark || 0 : 0 };
    if (StandCtl.summoned) StandCtl.desummon(true);
    if (Player.slot) Player.holster(true);
    const s = Math.min(1.25, 0.36 / Math.max(0.05, rad));
    obj.scale.setScalar(s); this.held.s = s;
    obj.traverse(o => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } });
    R.vmCam.add(obj); R.vmOn = true;
    if (Player.fvm) Player.fvm.root.visible = true;
    this.armT = 0; this.cd = 0.25;
    Sfx.noise({ type: 'bandpass', freq: 900, q: 1.2, gain: 0.18, dur: 0.08 });
    this.send({ k: 'grb', s: src, i: idx });
  },
  unbody(B) { const i = Destruct.bodies.indexOf(B); if (i >= 0) Destruct.bodies.splice(i, 1); if (B.obj.parent) B.obj.parent.remove(B.obj); },
  /* back to how the hands were */
  release() {
    const H = this.held; if (!H) return;
    if (H.obj.parent === R.vmCam) R.vmCam.remove(H.obj);
    H.obj.scale.setScalar(1); H.obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = true; } });
    this.held = null;
    if (Player.fvm && Player.slot !== 2) Player.fvm.root.visible = false;
    R.vmOn = Player.slot > 0 || StandCtl.summoned;
    this.showHold();
  },
  /* a rigid body for whatever was in my hands */
  launch(H, p, v, w) {
    const obj = H.obj; let B = H.B;
    if (B) {
      B.p.copy(p); B.v.copy(v); B.w.copy(w); B.t = 0; B.sleep = false; B.still = 0; B.life = Math.max(B.life, 60);
      B.obj.position.copy(p); Destruct.addBody(B);
    } else {
      B = Destruct.addBody(new Body(obj, p, H.half, { mass: H.mass, life: 90, kind: 'item', metal: H.T && H.T.metal }));
      B.item = H.T; B.v.copy(v); B.w.copy(w);
    }
    B.shop = H.shop || null; B.kqMark = H.mark || 0;
    return B;
  },
  throwIt() {
    const H = this.held; if (!H) return;
    const eye = R.camera.position, f = R.camera.getWorldDirection(V3()).normalize();
    const dir = f.clone(); dir.y += 0.06; dir.normalize();
    const sp = clamp(23 - H.mass * 0.22, 7.5, 21);
    let p = eye.clone().addScaledVector(f, 0.45 + Math.min(H.rad, 0.8) * 0.6).add(V3(0, -0.15, 0));
    if (!losShort(eye, p)) p = eye.clone().addScaledVector(f, 0.2);
    const yaw = Math.atan2(f.x, f.z);
    this.release();
    const v = dir.multiplyScalar(sp).add(V3(Player.vel.x * 0.6, 0, Player.vel.z * 0.6));
    const ax = V3().crossVectors(f, V3(0, 1, 0)); if (ax.lengthSq() < 1e-4) ax.set(1, 0, 0); ax.normalize();
    const w = ax.multiplyScalar(-rand(3, 7) * clamp(1.2 / (H.rad + 0.25), 0.4, 2.2)).add(V3(rand(-1, 1), rand(-1.5, 1.5), rand(-1, 1)));
    const B = this.launch(H, p, v, w);
    B.q.setFromAxisAngle(V3(0, 1, 0), yaw); B.obj.quaternion.copy(B.q);
    B.thr = { t: 0, mine: true, last: B.p.clone(), unpaid: H.shop || null };
    B.byPlayer = true;
    this.armT = 0.3; this.cd = 0.35;
    Sfx.whoosh(); Sfx.noise({ type: 'lowpass', freq: 300, gain: Math.min(0.4, 0.1 + H.mass * 0.01), dur: 0.12 });
    if (H.mass > 25) OpenWorld.shake(0.12);
    this.send({ k: 'thr', s: H.src, i: H.idx, ty: H.T ? H.T.id : null, p: [p.x, p.y, p.z].map(n => +n.toFixed(2)), v: [v.x, v.y, v.z].map(n => +n.toFixed(2)), w: [w.x, w.y, w.z].map(n => +n.toFixed(1)), yaw: +yaw.toFixed(2) });
    return B;
  },
  setDown() {
    const H = this.held; if (!H) return;
    const f = R.camera.getWorldDirection(V3()); f.y = 0; if (f.lengthSq() < 1e-4) f.set(0, 0, -1); f.normalize();
    let p = Player.pos.clone().addScaledVector(f, 0.55 + H.rad * 0.8); p.y = Player.pos.y + 0.3 + H.half[1] * H.s;
    const eye = R.camera.position;
    if (!losShort(eye, p)) p = Player.pos.clone().addScaledVector(f, 0.3).setY(Player.pos.y + 0.4 + H.half[1]);
    const yaw = Math.atan2(f.x, f.z);
    this.release();
    const B = this.launch(H, p, V3(f.x * 0.6, -0.5, f.z * 0.6), V3());
    B.q.setFromAxisAngle(V3(0, 1, 0), yaw); B.obj.quaternion.copy(B.q);
    this.cd = 0.25;
    Sfx.noise({ type: 'lowpass', freq: 380, gain: 0.15, dur: 0.08 });
    this.send({ k: 'thr', s: H.src, i: H.idx, ty: H.T ? H.T.id : null, p: [p.x, p.y, p.z].map(n => +n.toFixed(2)), v: [0, -0.5, 0], w: [0, 0, 0], yaw: +yaw.toFixed(2) });
  },
  eat() {
    const H = this.held; if (!H || !H.heal) return;
    const drink = H.T && /^(cup|boba|can|milk|beer)/.test(H.T.id);
    const stolen = H.shop && this.inShop(H.shop);
    this.release();
    Player.heal(H.heal);
    if (drink) { Sfx.noise({ type: 'bandpass', freq: 700, q: 3, gain: 0.2, dur: 0.35 }); Sfx.tone({ freq: 320, to: 260, type: 'sine', gain: 0.05, dur: 0.3 }); }
    else for (let i = 0; i < 3; i++) setTimeout(() => Sfx.noise({ type: 'highpass', freq: 1800, gain: 0.16, dur: 0.06 }), i * 120);
    UI.toast(`${drink ? 'Drank' : 'Ate'} the ${H.name.toLowerCase()}. +${Math.min(H.heal, 999)} health`, 'gold', 2000);
    if (stolen) this.stolen(H.shop, true);
    if (H.B && H.B.own) for (const g of H.B.own) g.dispose();
    this.armT = 0.3;
  },

  /* ---- shops: paying, and walking out without paying ---- */
  inShop(S) { const I = S.inside, p = Player.pos; return p.x > I.x0 - 0.4 && p.x < I.x1 + 0.4 && p.z > I.z0 - 0.4 && p.z < I.z1 + 0.4; },
  stolen(S, ate) {
    const H = this.held; if (H && H.shop === S) H.shop = null;
    OpenWorld.crime('shoplift', { pos: Player.pos.clone() });
    const cl = S.clerk;
    if (cl && !cl.dead && typeof StreetLife !== 'undefined') StreetLife.say(cl, pick(ate ? ['You gotta pay for that!', 'Eh! That was not free!'] : ['Hey! Pay for that!', 'Thief! Come back!', 'Eh! You never pay!']), 'argue', 2.2);
  },
  pay(S) {
    const H = this.held; if (!H || H.shop !== S || !H.price) return false;
    if (!OpenWorld.spend(H.price)) return false;
    H.shop = null; this.showHold();
    UI.toast(`Bought the ${H.name.toLowerCase()} for ${fmtMoney(H.price)}. Mahalo!`, 'gold', 2200);
    if (S.clerk && typeof StreetLife !== 'undefined') StreetLife.say(S.clerk, pick(['Mahalo!', 'Bag or no bag?', 'Have a good one!', 'Come again!']), 'chat', 1.8);
    return true;
  },

  /* ---- what flying things hit ---- */
  personHit(B, pos) {
    const dx = B.p.x - pos.x, dz = B.p.z - pos.z, r = 0.34 + Math.min(B.long || B.rad, 0.7) * 0.5;
    return dx * dx + dz * dz < r * r && B.p.y > pos.y - 0.1 && B.p.y < pos.y + 1.9;
  },
  impact(B, sp) {
    const imp = B.mass * sp, glass = B.item && B.item.frag === 'glass';
    return { imp, dmg: clamp(3 + imp * 0.12 + (glass ? 8 : 0), 3, 110), knock: imp > 65 || (B.mass >= 4 && sp > 7) };
  },
  flying(dt) {
    if (typeof Destruct === 'undefined' || !Destruct.bodies) return;
    const OW = OpenWorld;
    for (const B of Destruct.bodies) {
      const T = B.thr; if (!T || T.done) continue;
      T.t += dt;
      const sp = B.v.length();
      if (T.t > 5 || (T.t > 0.25 && sp < 2.5)) { T.done = true; continue; }
      // shop windows in the way
      if (typeof SC !== 'undefined' && SC.panes && T.last) {
        const d = B.p.clone().sub(T.last), L = d.length();
        if (L > 1e-3) {
          const hit = SC.paneRay(T.last, d.multiplyScalar(1 / L), L + 0.2);
          if (hit) {
            const heavy = B.mass * sp > 25;
            SC.hitPane(hit.p, heavy ? 99 : 2, T.mine ? 'throw' : 'npc', T.last.clone().addScaledVector(d, hit.t), d);
            if (!hit.p.broken) { B.v.multiplyScalar(-0.25); this.queue.push(B); }
            else B.v.multiplyScalar(0.7);
            if (B.item && B.item.frag) this.queue.push(B);
          }
        }
      }
      T.last = (T.last || V3()).copy(B.p);
      if (!T.mine || sp < 3.5) continue;
      let struck = null;
      // people
      for (const e of Enemies.list) {
        if (e.dead || !this.personHit(B, e.pos)) continue;
        const I = this.impact(B, sp), dir = V3(B.v.x, 0, B.v.z).normalize();
        Combat.damageEnemy(e, I.dmg, { dir, force: I.knock ? clamp(I.imp / 45, 3.5, 9) : 1.5, byMe: true, kind: 'throw', stun: I.knock ? 0 : 0.45 });
        if (I.knock && !e.dead && !e.kd && typeof e.knockDown === 'function') e.knockDown(dir, clamp(I.imp / 40, 3.5, 9), { dur: rand(1.8, 3), from: Player.pos });
        struck = e.chestPos ? e.chestPos() : e.pos; break;
      }
      // players
      if (!struck && typeof PT !== 'undefined' && PT.on()) for (const t of PT.list()) {
        if (t.dead || !this.personHit(B, t.pos)) continue;
        const I = this.impact(B, sp), dir = V3(B.v.x, 0, B.v.z).normalize(), f = clamp(I.imp / 30, 4, 12);
        Coop.hit(t.rp, I.dmg, 'throw', I.knock ? { kb: [dir.x * f, 4.5, dir.z * f], st: 0.4 } : { kb: [dir.x * 2, 0, dir.z * 2], st: 0.35 });
        struck = t.chestPos(); break;
      }
      // cars
      if (!struck) for (const c of Traffic.cars) {
        if (c.disposed || c === OW.car || Math.abs(c.pos.x - B.p.x) > 6 || Math.abs(c.pos.z - B.p.z) > 6 || !c.contains(B.p, 0.15)) continue;
        const I = this.impact(B, sp);
        c.hit(Math.min(80, I.imp * 0.06), null, { byPlayer: true });
        if (I.imp > 140 && c.shatter) c.shatter();
        if (c.dentAt) { const n = V3(B.v.x, 0, B.v.z).normalize(); c.dentAt(B.p.x, B.p.y, B.p.z, -n.x, -n.z, 2 + I.imp * 0.02); }
        struck = B.p.clone(); break;
      }
      if (!struck) continue;
      T.done = true;
      const k = Sfx.distGain(struck);
      Sfx.punch(struck); Sfx.noise({ type: 'lowpass', freq: B.metal ? 1400 : 420, gain: Math.min(0.8, 0.2 + B.mass * 0.01) * k, dur: 0.12 });
      FX.impact(struck, B.v.clone().normalize());
      if (B.item && B.item.frag) this.queue.push(B);
      else { B.v.x *= -0.22; B.v.z *= -0.22; B.v.y = Math.max(B.v.y, 1.2); }
    }
  },
  /* glass and china don't survive a hard landing */
  shatter(B) {
    const i = Destruct.bodies.indexOf(B); if (i < 0) return;
    const T = B.item, p = B.p.clone(), frag = T ? T.frag : null;
    Destruct.removeBody(i);
    if (KQ_MARKS) KQ_MARKS.forget(B);
    this.smashFx(p, T);
    if (B.thr && B.thr.unpaid && B.thr.mine && this.inShop(B.thr.unpaid)) { OpenWorld.crime('smash', { pos: p }); const cl = B.thr.unpaid.clerk; if (cl && !cl.dead && typeof StreetLife !== 'undefined') StreetLife.say(cl, pick(['You break, you buy!', 'Eh! Watch it!']), 'argue', 2); }
  },
  smashFx(p, T) {
    const frag = T ? T.frag : 'china', tint = T ? T.tint : '#cccccc', k = Sfx.distGain(p);
    if (frag === 'glass') {
      FX.particles(p, 14, FX.geo.shard, this.glassMat(tint), 3.2, 0.9, 9.8);
      FX.particles(p, 6, FX.geo.drop, FX.mat(tint), 2.4, 0.6, 9.8);
      Sfx.glass(p);
    } else if (frag === 'china') {
      FX.particles(p, 10, FX.geo.chunk, FX.mat(tint), 2.8, 0.9, 9.8); FX.particles(p, 6, FX.geo.shard, FX.mat('#f6f3ea'), 2.5, 0.8, 9.8);
      Sfx.noise({ type: 'bandpass', freq: 2400, q: 1.5, gain: 0.45 * k, dur: 0.09 }); Sfx.noise({ type: 'highpass', freq: 3500, gain: 0.25 * k, dur: 0.18 });
    } else if (frag === 'splash') {
      FX.particles(p, 12, FX.geo.drop, FX.mat(tint), 3, 0.6, 9.8); FX.puff(p, '#f2f2f2', 0.4, 0.5);
      Sfx.noise({ type: 'lowpass', freq: 700, gain: 0.4 * k, dur: 0.2 });
    } else {
      FX.particles(p, 10, FX.geo.drop, FX.mat(tint), 2.2, 0.6, 9.8); FX.puff(p, tint, 0.35, 0.5);
      Sfx.noise({ type: 'lowpass', freq: 380, gain: 0.45 * k, dur: 0.14 });
    }
  },
  glassMat(c) { const k = 'g' + c; return this[k] || (this[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.7, side: THREE.DoubleSide })); },

  /* ---- every frame ---- */
  pre(dt) {
    if (!this.on()) { if (this.held) this.drop(); return; }
    this.cd -= dt;
    const H = this.held;
    if (H) {
      H.t += dt;
      // anything that needs the hands puts it down
      if (!this.can() || Player.slot || StandCtl.summoned) { this.setDown(); return; }
      if (H.shop && !this.inShop(H.shop)) this.stolen(H.shop, false);
      if (this.cd <= 0 && Input.mouse.lDown) { Input.mouse.lDown = false; Input.mouse.l = false; this.throwIt(); return; }
      const r = !!(Input.pressed('Mouse2') || (Input.mouse.r && !this._r)); this._r = Input.mouse.r;
      if (r && H.heal) { this.eat(); return; }
      if (this.cd <= 0 && Input.pressed('Grab')) { this.setDown(); return; }
      return;
    }
    this._r = Input.mouse.r;
    this.aim = this.can() && !StandCtl.summoned && this.cd <= 0 ? this.find() : null;
    if (this.aim && Input.pressed('Grab')) this.take(this.aim);
  },
  post(dt) {
    Loose.update();
    this.flying(dt);
    while (this.queue.length) this.shatter(this.queue.pop());
    const H = this.held;
    this.showTip(!H && !!this.aim); this.showHold();
    // the held thing in front of me, both hands on it
    if (H) {
      const P = Player, bob = Math.sin(P.bob || 0) * 0.008;
      const k = this.armT > 0 ? Math.sin((1 - this.armT / 0.3) * Math.PI) : 0;
      const hy = Math.min(H.half[1] * H.s, 0.3), oz = -0.46 - Math.min(H.rad * H.s, 0.6) * 1.1;
      H.obj.position.set(P.sway.x * 0.5, -0.15 - hy * 0.5 + bob - P.sway.y * 0.5, oz);
      H.obj.rotation.set(0.12 + Math.sin(H.t * 1.3) * 0.01, Math.PI + 0.25, 0.04);
      const vm = P.fvm;
      if (vm) {
        vm.root.visible = true;
        // put each wrist on the side of the thing: solve the arm offset from where the fist sits in the arm
        const w = clamp(H.rad * H.s * 0.85, 0.07, 0.26), o = H.obj.position;
        for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) if (a) {
          a.arm.rotation.set(0.2, s * 0.22, s * 0.35);
          const f = a.fist.position.clone().applyEuler(a.arm.rotation);
          armSet(a, o.x + s * w - f.x - a.base.x, o.y + hy * 0.15 - f.y - a.base.y, o.z + 0.06 - f.z - a.base.z, 0.2, s * 0.22, s * 0.35);
        }
      }
    } else if (this.armT > 0 && Player.fvm && Player.slot !== 2) {
      // the follow-through after a throw
      const vm = Player.fvm, u = 1 - this.armT / 0.3; vm.root.visible = true; R.vmOn = true;
      for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) if (a) armSet(a, -s * 0.06, 0.12 - u * 0.25, -0.18 + u * 0.1, 0.9 - u * 0.6, s * 0.2, s * 0.2);
    }
    if (this.armT > 0) {
      this.armT -= dt;
      if (this.armT <= 0 && !this.held && Player.fvm && Player.slot !== 2) { Player.fvm.root.visible = false; R.vmOn = Player.slot > 0 || StandCtl.summoned; }
    }
  },
  /* leaving Oahu or going down: it falls out of your hands */
  drop() {
    const H = this.held; if (!H) return;
    if (this.on() && OpenWorld.W) { this.setDown(); return; }
    this.release();
    if (H.B && H.B.own) for (const g of H.B.own) g.dispose();
  },
  clear() {
    if (this.held) { const H = this.held; this.release(); if (H.B && H.B.own) for (const g of H.B.own) g.dispose(); }
    this.aim = null; this.queue.length = 0; this.stash.clear();
    if (this.tipEl) { this.tipEl.style.display = 'none'; this.holdEl.style.display = 'none'; }
  },

  /* ---- other players see it ---- */
  send(d) { if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', d); },
  onNet(m, d) {
    if (!this.on() || typeof Destruct === 'undefined' || !Destruct.sync()) return;
    const W = OpenWorld.W, i = d.i | 0;
    if (d.k === 'grb') {
      if (d.s === 'L') { const it = Loose.items[i]; if (it) Loose.hide(it); }
      else if (d.s === 'P') {
        const P = W.props[i]; if (!P || !P.alive) return;
        const B = Destruct.breakProp(P, V3(0, 0.2, 0), { byPlayer: false });
        if (B) { this.unbody(B); this.stash.set(m.peer, B); }
      }
      return;
    }
    if (d.k !== 'thr' || !Array.isArray(d.p) || !Array.isArray(d.v)) return;
    const p = ptV3(d.p, 600), v = ptV3(d.v, 40), w = Array.isArray(d.w) ? ptV3(d.w, 30) : V3();
    if (!p || !v || p.distanceTo(Player.pos) > 250) return;
    let B = null;
    if (d.s === 'P' && this.stash.has(m.peer)) { B = this.stash.get(m.peer); this.stash.delete(m.peer); B.p.copy(p); B.v.copy(v); B.w.copy(w); B.t = 0; B.sleep = false; B.obj.position.copy(p); Destruct.addBody(B); }
    else {
      if (d.s === 'L') { const it = Loose.items[i]; if (it) Loose.hide(it); }
      const T = d.ty && THINGS.has(d.ty) ? THINGS.get(d.ty) : null; if (!T) return;
      B = Destruct.addBody(new Body(THINGS.centred(T), p, T.half, { mass: T.mass, life: 90, kind: 'item', metal: T.metal }));
      B.item = T; B.v.copy(v); B.w.copy(w);
    }
    B.q.setFromAxisAngle(V3(0, 1, 0), +d.yaw || 0); B.obj.quaternion.copy(B.q);
    if (v.lengthSq() > 4) B.thr = { t: 0, mine: false, last: p.clone() };
  }
};
/* Killer Queen fills this in (marks on things you carry and throw) */
var KQ_MARKS = null;

/* ================= wiring ================= */
{
  if (typeof CRIMES !== 'undefined' && !CRIMES.shoplift) CRIMES.shoplift = { heat: 5, name: 'Shoplifting', minor: true, cool: 3 };
  const up0 = OpenWorld.update;
  OpenWorld.update = function (dt) {
    if (Game.mode === this && this.W) { try { Grab.pre(dt); } catch (e) { console.warn('Grab', e); } }
    const r = up0.apply(this, arguments);
    if (Game.mode === this && this.W) { try { Grab.post(dt); } catch (e) { console.warn('Grab', e); } }
    return r;
  };
  const ex0 = OpenWorld.exit;
  OpenWorld.exit = function () { Grab.clear(); return ex0.apply(this, arguments); };
  const sw0 = Game.setWorld;
  Game.setWorld = function () { Grab.clear(); return sw0.apply(this, arguments); };
  // fragile things break when they land hard
  const thud0 = Destruct.thud;
  Destruct.thud = function (B, v, c) {
    if (B.item && B.item.frag && v > (B.item.frag === 'food' ? 6.5 : 4.4) && !Grab.queue.includes(B)) Grab.queue.push(B);
    return thud0.apply(this, arguments);
  };
  const roof0 = Destruct.onRoof;
  Destruct.onRoof = function (B, car, c, v) {
    if (B.item && B.item.frag && v > 4 && !Grab.queue.includes(B)) Grab.queue.push(B);
    return roof0.apply(this, arguments);
  };
  // pay at the till for what you're holding
  const reg0 = OpenWorld.shopRegOpt;
  OpenWorld.shopRegOpt = function (it, at) {
    const H = Grab.held, sh = it.shop;
    if (H && H.shop === sh && H.price) {
      const cl = sh.clerk, serving = cl && !cl.dead && !cl.kd && cl.ps === 'clerk' && cl.pos.distanceTo(sh.clerkPos) < 2.2;
      if (serving) return { id: 'pay' + sh.id, text: `Buy the ${H.name.toLowerCase()} (${fmtMoney(H.price)})`, at, fn: () => Grab.pay(sh) };
    }
    return reg0.call(this, it, at);
  };
  // other players picking up and throwing
  const fx0 = Coop.onFx;
  Coop.onFx = function (m) {
    const d = m.data || {};
    if (d.k === 'grb' || d.k === 'thr') { if (!m.sameTab && this.live()) { try { Grab.onNet(m, d); } catch (e) { console.warn('Grab net', e); } } return; }
    return fx0.call(this, m);
  };
}
