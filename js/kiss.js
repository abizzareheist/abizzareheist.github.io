'use strict';
/* =====================================================================
   kiss.js: KISS (Legendary).
   A slim fighter in a plum bodysuit with a gold head crowned by four tall
   tubes, a pink scarf at the throat, gold studs down the chest, gold
   shoulders, forearms and knees, pink panels on the arms and a green one on
   the left forearm. Kiss hands out stickers.
     M1 punches.
     1  Sticker: whatever it lands on gets a copy. A crate, a car, a bench,
        a slab of wall or a pillar of floor; on a person, a second head,
        arm or leg sprouts next to the real one.
     2  Peel: every copy snaps back into its original with enormous force.
        Anything caught in between is crushed; a body part snapping back
        hurts a lot.
     3  Self Sticker: a copy of you stays standing where you were. Press 3
        again and you snap back to it, crashing through anyone on the way.
     4  OSHAAAA!: a sticker on someone's face, a punch rush, then the peel.
   Everything is drawn from code: no images, no emoji.
   ===================================================================== */
STANDS.ks = {
  name: 'Kiss', rarity: 'legendary', pal: ['#6e2348', '#e5b53c', '#ff86b8'], feat: 'ks9', kit: 'ks', cry: 'OSHAAAAAA!', ability: 'Stickers',
  front: [1, 4, 5], lift: 0, stealthOk: false,
  desc: "A gold-headed fighter in plum that hands out stickers. Click: punches. 1 Sticker: whatever it lands on gets a copy: a crate, a car, a slab of wall, a pillar of floor (stand on it to ride it up), or on a person a second head, arm or leg. 2 Peel: every copy snaps back into its original with enormous force, crushing anything in between. 3 Self Sticker: a copy of you stays standing where you were; press 3 again to snap back to it, crashing through anyone on the way. 4 OSHAAAA!: a sticker on someone's face, a punch rush, then the peel."
};
if (!ARROW_POOL.includes('ks')) ARROW_POOL.push('ks');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.ks = '#ff86b8';
const _ksV = new THREE.Vector3(), _ksW = new THREE.Vector3(), _ksZ = new THREE.Vector3(0, 0, 1);

/* ======================= the Stand ======================= */
const KSM = {
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.04 }, o || {}));
    return {
      M, pal,
      suit: std(pal[0], { roughness: 0.55, emissive: pal[0], emissiveIntensity: 0.08 }),
      suitD: std(SF.mix(pal[0], '#14040c', 0.45), { roughness: 0.5 }),
      gold: std(pal[1], { metalness: 0.72, roughness: 0.28, emissive: pal[1], emissiveIntensity: 0.1 }),
      goldD: std(SF.mix(pal[1], '#5a3a08', 0.35), { metalness: 0.7, roughness: 0.34 }),
      pink: std(pal[2], { roughness: 0.45, emissive: pal[2], emissiveIntensity: 0.14 }),
      green: std('#5fc45a', { roughness: 0.4, emissive: '#2f8a2a', emissiveIntensity: 0.14 }),
      eye: std('#ffe9f4', { emissive: '#ff86b8', emissiveIntensity: 0.7, roughness: 0.3 }),
      lip: std('#e0245e', { roughness: 0.3, emissive: '#8a0f36', emissiveIntensity: 0.2 })
    };
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId), pal = X.pal;
    const hum = new Humanoid({
      skin: pal[1], skinMat: X.gold, shirtMat: X.suit, pantsMat: X.suit, shoeMat: X.suitD, gloveMat: X.gold, body: 'f', muscle: false,
      height: 1.1, bulk: 1.02, chestW: 0.98, arm: 1.12, leg: 1.14, sleeves: 'long', hair: 'Bald', hiFace: true,
      face: { skin: pal[1], eyes: 'Fierce', eyeColor: '#ff86b8', mouth: 'Neutral', hairColor: pal[1], browColor: pal[1] }
    });
    const J = hum.j, d = hum.dim, r = hum.headR;
    const U = new THREE.SphereGeometry(1, 18, 12), HS = new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2);
    const E = (par, mat, x, y, z, sx, sy, sz, ax = 0, ay = 0, az = 0, geo = U) => { const o = mesh(geo, mat, par, x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(ax, ay, az); return o; };
    // a smooth gold mask of a face: long pink eyes and full lips
    J.head.children.forEach(o => { if (o.isMesh && o !== hum.headMesh) o.visible = false; });
    if (hum.hairGroup) hum.hairGroup.visible = false;
    const H = grp(J.head, 0, r * 1.02, 0);
    for (const s of [-1, 1]) {
      E(H, X.goldD, s * 0.36 * r, 0.16 * r, 0.84 * r, 0.25 * r, 0.12 * r, 0.1 * r, 0, s * 0.42, s * -0.18);
      E(H, X.eye, s * 0.37 * r, 0.13 * r, 0.88 * r, 0.2 * r, 0.075 * r, 0.08 * r, 0, s * 0.42, s * -0.18);
    }
    E(H, X.lip, 0, -0.4 * r, 0.9 * r, 0.24 * r, 0.075 * r, 0.1 * r);
    E(H, X.lip, 0, -0.5 * r, 0.88 * r, 0.21 * r, 0.08 * r, 0.1 * r);
    // four tall tubes on top of the gold head, leaning back a little, each capped with a pink ring
    [[-0.48, 1.15], [-0.16, 1.55], [0.16, 1.55], [0.48, 1.15]].forEach(([x, h]) => {
      const tb = grp(J.head, x * r, r * 1.02 + r * 0.72, -0.12 * r); tb.rotation.set(-0.2, 0, -x * 0.5);
      mesh(new THREE.CylinderGeometry(0.11 * r, 0.14 * r, h * r, 12), X.gold, tb, 0, h * r / 2, 0);
      const cap = mesh(new THREE.TorusGeometry(0.12 * r, 0.04 * r, 6, 14), X.pink, tb, 0, h * r, 0); cap.rotation.x = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.15 * r, 0.15 * r, 0.1 * r, 12), X.goldD, tb, 0, 0.05 * r, 0);
    });
    // a pink scarf at the throat with one tail down the front
    const sc = mesh(new THREE.TorusGeometry(r * 0.72, r * 0.24, 10, 22), X.pink, J.neck, 0, 0.02, 0); sc.rotation.x = Math.PI / 2;
    const sp = J.spine;
    E(sp, X.pink, 0.05, hum.spineY(0.86), hum.surfZ(0.86, 0.05) + 0.012, 0.03, 0.09, 0.012, 0.15, 0, 0.25);
    // five gold studs down the chest
    for (let i = 0; i < 5; i++) { const k = 0.32 + i * 0.12; E(sp, X.gold, 0, hum.spineY(k), hum.surfZ(k, 0) + 0.004, 0.021, 0.021, 0.012); }
    // gold shoulders, pink panels on the upper arms, gold forearm guards (a green panel on the left), gold knees
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R';
      E(J['sh' + k], X.gold, 0, 0.005, 0, 0.085, 0.07, 0.085, 0, 0, s * 0.35, HS);
      E(J['sh' + k], X.pink, s * 0.012, -0.11, 0.0, d.fr * 1.25, 0.07, d.fr * 1.25);
      const fg = mesh(new THREE.CylinderGeometry(d.fr * 1.32, d.fr * 1.18, d.fa * 0.62, 12), X.gold, J['el' + k], 0, -d.fa * 0.48, 0);
      if (s === 1) { const gp = mesh(new THREE.BoxGeometry(d.fr * 1.3, d.fa * 0.36, 0.012), X.green, J['el' + k], 0, -d.fa * 0.48, d.fr * 1.3); gp.castShadow = false; }
      void fg;
      E(J['knee' + k], X.gold, 0, 0.0, 0.018, d.sr * 1.45, d.sr * 1.3, d.sr * 1.3);
      E(J['hip' + k], X.pink, 0, -d.thigh * 0.45, d.tr * 0.9, d.tr * 0.5, d.thigh * 0.22, 0.012);
    }
    hum.root.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
    const root = new THREE.Group(); root.add(hum.root);
    return { root, hum, j: J, X, kit: 'ks', kind: 'ks', side: 1, preview: { s: 0.62, y: 0.05 }, idle(t, dt) { KSM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 hand on hip · 1 punch · 2 flicking a sticker · 3 the peel (a rip and a flourish) · 4 OSHA rush · 5 slapping a sticker on a face
     6 slapping one on you */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    const s = m.side || 1, mir = P => Pose3.mir(P, s);
    let P, rate = 16;
    const legs = { hipL: [-0.06, 0, 0.06], kneeL: [0.1], hipR: [0.05, 0, -0.08], kneeR: [0.06] };
    switch (act) {
      case 1: P = mir({ spine: [0.12, -0.36, 0], head: [-0.05, 0.3, 0], shR: [-1.6, 0, 0.1], elR: [-0.05], handR: [0.1, 0, 0], shL: [-0.6, 0, -0.32], elL: [-1.6], hipL: [-0.38, 0, 0.06], kneeL: [0.45], hipR: [0.2], kneeR: [0.22] }); rate = 28; break;
      case 2: P = { spine: [0.1, -0.35, 0], head: [-0.05, 0.25, 0], shR: [-1.75, 0, 0.32], elR: [-0.12], handR: [0.55, 0, 0], shL: [-0.4, 0, -0.35], elL: [-1.1], hipL: [-0.3, 0, 0.06], kneeL: [0.35], hipR: [0.18], kneeR: [0.2] }; rate = 26; break;
      case 3: P = Object.assign({ spine: [-0.1, 0.4, 0], head: [-0.12, -0.3, 0], shR: [-2.5, 0, 0.55], elR: [-0.25], handR: [-0.4, 0, 0], shL: [-0.9, 0, -0.5], elL: [-1.3] }, legs); rate = 24; break;
      case 4: {
        const a = Math.sin(t * 44);
        P = { spine: [0.2, a * 0.14, 0], head: [-0.08, -a * 0.1, 0], shR: [-1.55, 0, 0.12 + 0.08 * a], elR: [a > 0 ? -0.04 : -1.35], shL: [-1.55, 0, -0.12 + 0.08 * a], elL: [a > 0 ? -1.35 : -0.04], hipL: [-0.42, 0, 0.1], kneeL: [0.5], hipR: [0.28, 0, -0.1], kneeR: [0.25] };
        rate = 44; break;
      }
      case 5: P = { spine: [0.16, -0.25, 0], head: [-0.05, 0.2, 0], shR: [-1.5, 0, 0.04], elR: [-0.08], handR: [-1.0, 0, 0], shL: [-0.5, 0, -0.4], elL: [-1.2], hipL: [-0.35, 0, 0.06], kneeL: [0.4], hipR: [0.2], kneeR: [0.2] }; rate = 30; break;
      case 6: P = Object.assign({ spine: [0.08, 0, 0], head: [0.1, 0, 0.12], shR: [-1.35, 0, -0.05], elR: [-0.25], handR: [-0.9, 0, 0], shL: [0.1, 0, 0.55], elL: [-1.55, 0.5, 0] }, legs); rate = 22; break;
      default: P = Object.assign({ spine: [-0.04, 0.08, 0], head: [-0.06, Math.sin(t * 0.6) * 0.22, 0.06], shL: [0.12, 0, 0.6], elL: [-1.55, 0.55, 0], handL: [0.2, 0, 0.3], shR: [-0.2, 0, -0.3], elR: [-0.35, 0.2, 0] }, legs);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
  }
};

/* ======================= stickers ======================= */
const KST = {
  _tex: null, _mat: null, _geo: null, _pk: null,
  tex() {
    if (this._tex) return this._tex;
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#ffe0ee'; x.beginPath(); x.arc(64, 64, 58, 0, TAU); x.fill();
    x.lineWidth = 7; x.strokeStyle = '#ff86b8'; x.stroke();
    // a lipstick kiss
    x.fillStyle = '#e0245e'; x.beginPath(); x.moveTo(22, 64); x.bezierCurveTo(34, 38, 52, 36, 64, 50); x.bezierCurveTo(76, 36, 94, 38, 106, 64); x.bezierCurveTo(90, 98, 38, 98, 22, 64); x.fill();
    x.strokeStyle = '#7d0c32'; x.lineWidth = 4; x.beginPath(); x.moveTo(25, 64); x.bezierCurveTo(48, 73, 80, 73, 103, 64); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(50, 81, 11, 4, -0.15, 0, TAU); x.fill();
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
    return (this._tex = t);
  },
  mat() { return this._mat || (this._mat = new THREE.MeshStandardMaterial({ map: this.tex(), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -4, emissive: '#ff86b8', emissiveIntensity: 0.15 })); },
  geo() { return this._geo || (this._geo = new THREE.CircleGeometry(1, 28)); },
  /* a sticker stuck flat on a surface (p, facing n), size in metres */
  decal(p, n, size = 0.17, par = null) {
    const m = new THREE.Mesh(this.geo(), this.mat()); m.scale.setScalar(size / 2); m.castShadow = false; m.renderOrder = 2;
    m.position.copy(p).addScaledVector(n, 0.012); m.quaternion.setFromUnitVectors(_ksZ, n);
    (par || R.scene).add(m); return m;
  },
  pinkMat() { return this._pk || (this._pk = FX.mat('#ff86b8')); }
};

/* the surface a sticker hit: borrow its material so the copy looks like it */
const _ksRay = new THREE.Raycaster(), _ksSph = new THREE.Sphere();
function ksMatAt(p, n) {
  const a = p.clone().addScaledVector(n, 0.35), dir = n.clone().negate();
  _ksRay.set(a, dir); _ksRay.near = 0; _ksRay.far = 0.9;
  const hits = [];
  R.scene.traverseVisible(o => {
    if (!o.isMesh || o.userData.ksCopy || o.isSkinnedMesh || o.isInstancedMesh || !o.geometry) return;
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    _ksSph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
    if (_ksSph.distanceToPoint(p) > 0.5) return;
    try { o.raycast(_ksRay, hits); } catch (e) { }
  });
  hits.sort((x, y) => x.distance - y.distance);
  for (const h of hits) {
    let m = h.object.material; if (Array.isArray(m)) m = m[(h.face && h.face.materialIndex) || 0];
    if (m && m.isMaterial && !m.transparent && m.visible !== false && m !== KST._mat) return m;
  }
  return null;
}
/* a shockwave where a copy slams home: a ring on the surface, cracks that linger, grit */
const _ksCrackMat = new THREE.MeshBasicMaterial({ color: '#1a1410', transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, side: THREE.DoubleSide });
const _ksPlane = new THREE.PlaneGeometry(1, 1), _ksRing = new THREE.RingGeometry(0.8, 1, 40);
function ksShock(p, n, r = 2.2, big = true, cracks = true) {
  const q = new THREE.Quaternion().setFromUnitVectors(_ksZ, n);
  const ring = new THREE.Mesh(_ksRing, new THREE.MeshBasicMaterial({ color: '#ffd1e6', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
  ring.position.copy(p).addScaledVector(n, 0.04); ring.quaternion.copy(q);
  FX.add(ring, 0.45, (e) => { const k = e.t / e.life; e.obj.scale.setScalar(r * (0.15 + k)); e.obj.material.opacity = 0.85 * (1 - k); }).own = true;
  // cracks running out across the surface; they fade after a few seconds
  const cr = new THREE.Group(), cm = _ksCrackMat.clone(); cr.position.copy(p).addScaledVector(n, 0.015); cr.quaternion.copy(q);
  const nC = !cracks ? 0 : big ? 9 : 6;
  for (let i = 0; i < nC; i++) {
    const a = i / nC * TAU + rand(-0.25, 0.25), L = rand(0.5, 1) * r * 0.8; let x = 0, y = 0, ang = a;
    for (let k = 0; k < 3; k++) {
      const l = L / 3, nx = x + Math.cos(ang) * l, ny = y + Math.sin(ang) * l;
      const seg = new THREE.Mesh(_ksPlane, cm); seg.scale.set(l, 0.035 * (1 - k * 0.25), 1); seg.position.set((x + nx) / 2, (y + ny) / 2, 0); seg.rotation.z = ang; cr.add(seg);
      x = nx; y = ny; ang += rand(-0.6, 0.6);
    }
  }
  const e = FX.add(cr, 6, (e) => { if (e.t > e.life - 1.2) cm.opacity = 0.85 * Math.max(0, e.life - e.t) / 1.2; if (e.t > e.life - 0.05) cm.dispose(); });
  e.own = false;
  FX.particles(p.clone().addScaledVector(n, 0.1), big ? 16 : 9, FX.geo.chunk, FX.mat('#7d7268'), 5, 0.8, 14, n);
  FX.puff(p.clone().addScaledVector(n, 0.2), '#cfc6bb', big ? 1.6 : 1, 0.9);
  const k = Sfx.distGain(p);
  Sfx.noise({ type: 'lowpass', freq: 320, sweep: -160, q: 0.8, gain: (big ? 0.42 : 0.28) * k, dur: 0.5 });
  Sfx.tone({ freq: 70, to: 38, type: 'sine', gain: (big ? 0.3 : 0.2) * k, dur: 0.4 });
  Sfx.noise({ type: 'highpass', freq: 2400, q: 0.6, gain: 0.12 * k, dur: 0.12 });
  const dme = Player.pos.distanceTo(p); if (dme < 9) { Player.kick -= 0.03 * (1 - dme / 9); }
}
/* the sound of a sticker coming off */
function ksRip(p) { const k = Sfx.distGain(p); Sfx.noise({ type: 'bandpass', freq: 1800, sweep: 4200, q: 1.1, gain: 0.2 * k, dur: 0.13 }); }
/* pink paper shreds */
function ksShreds(p, n = 10) { FX.particles(p, n, FX.geo.shard, KST.pinkMat(), 3.2, 0.7, 6); }
/* the body a target wears (other players are drawn through their RemotePlayer) */
function ksHum(x) { return G3.isP(x) ? (x.rp && x.rp.hum) || x.hum || null : x.hum || null; }
function ksClone(o) { try { return o.clone(true); } catch (e) { return null; } }

/* ======================= what is stuck where ======================= */
const KS = {
  list: [], fly: [], boxes: [], seq: 0,
  mine() { return this.list.filter(C => C.mine && C.kind !== 'self'); },
  byId(id) { return this.list.find(C => C.id === id); },
  /* ---- a sticker in the air ---- */
  throwOne(p, v, id, mine) {
    const m = new THREE.Mesh(KST.geo(), KST.mat()); m.scale.setScalar(0.09); m.position.copy(p); m.castShadow = false; R.scene.add(m);
    this.fly.push({ id, m, p: p.clone(), v: v.clone(), t: 0, mine, spin: rand(14, 20) });
  },
  updateFly(dt) {
    for (let i = this.fly.length - 1; i >= 0; i--) {
      const F = this.fly[i]; F.t += dt; F.v.y -= 3 * dt;
      const step = F.v.clone().multiplyScalar(dt), len = step.length(), dir = step.clone().divideScalar(len || 1);
      let done = false;
      const w = PSweep.world(F.p, dir, len + 0.04);
      if (F.mine) {
        const b = PSweep.body(F.p, dir, (w ? w.t : len) + 0.05, 0.12);
        if (b && F.t > 0.03) { this.onBody(F, b.x, b.p); done = true; }
      }
      if (!done && w) { if (F.mine) this.onWorld(F, w); done = true; }
      if (!done) {
        F.p.add(step);
        const fy = floorUnder(F.p);
        if (F.p.y <= fy + 0.02) { if (F.mine) this.onFloor(F, V3(F.p.x, fy, F.p.z)); done = true; }
      }
      if (!done && F.t > 2.5) done = true;
      if (done) { if (F.m.parent) F.m.parent.remove(F.m); this.fly.splice(i, 1); continue; }
      F.m.position.copy(F.p); F.m.lookAt(_ksV.copy(F.p).add(F.v)); F.m.rotateZ(F.t * F.spin);
    }
  },
  dropFly(id) { for (let i = this.fly.length - 1; i >= 0; i--) if (this.fly[i].id === id) { const F = this.fly[i]; if (F.m.parent) F.m.parent.remove(F.m); this.fly.splice(i, 1); } },
  /* only four at a time: the oldest falls off */
  room() { const mine = this.mine(); while (mine.length >= 4) { const C = mine.shift(); this.expire(C, true); } },
  onBody(F, x, hp) {
    const hum = ksHum(x);
    if (x.dead || !hum) return;
    if (this.list.some(C => C.kind === 'part' && C.x === x && C.alive)) { this.onBodyStack(F, x); return; }
    const head = G3.head(x), loc = hum.root.worldToLocal(hp.clone());
    const pt = hp.y > head.y - 0.16 ? 'head' : hp.y < x.pos.y + 0.78 ? 'leg' : 'arm', s = loc.x >= 0 ? 1 : -1;
    this.room();
    const C = this.part(F.id, x, hum, pt, s, true);
    if (C && G3.isP(x) && Coop.live()) Coop.emit('fx', { k: 'ksp', id: F.id, to: x.peer, pt, s });
    if (C && x.ow === 'ped' && typeof StreetLife !== 'undefined' && !x.dead) StreetLife.say(x, pick(['What is THAT?!', 'Get it off me!', 'Why are there two?!', 'AAAAH!']), 'shout', 2);
    KK.tell('part', 'Stuck on them: a second ' + pt + '. Press 2 to peel it and it snaps back hard.');
  },
  /* a second sticker on someone who already has one: it just makes the peel hurt more */
  onBodyStack(F, x) {
    const C = this.list.find(c => c.kind === 'part' && c.x === x && c.alive); if (!C) return;
    C.n = Math.min(3, (C.n || 1) + 1); C.dec2 = true; Sfx.tone({ freq: 1400, type: 'triangle', gain: 0.05, dur: 0.05 });
    FX.text(G3.head(x).add(V3(0, 0.35, 0)), 'x' + C.n, '#ff86b8', 0.3, 0.7);
  },
  onWorld(F, w) {
    const n = w.n.clone(), b = w.b;
    if (n.y < -0.5) { ksShreds(w.p, 5); return; }
    this.room();
    this.object(F.id, b, w.p.clone(), n, true);
  },
  onFloor(F, p) { this.room(); this.floor(F.id, p, true); },
  /* ---- a copy of a thing ---- */
  object(id, b, hp, n, mine, net) {
    const ax = Math.abs(n.x) > 0.5 ? 'x' : Math.abs(n.y) > 0.5 ? 'y' : 'z';
    const size = b.max.clone().sub(b.min), ctr = b.min.clone().add(b.max).multiplyScalar(0.5);
    let g = null, half, from, off, live = null, face, color = '#9a8a78', own = [];
    const gap = n.y > 0.5 ? 0 : 1.25;
    const carG = b.car && !b.car.disposed && b.car.root ? ksClone(b.car.root) : null;
    if (carG) {
      const car = b.car; g = carG;
      const kill = []; g.traverse(o => { if (o.isLight) kill.push(o); if (o.isMesh) { o.userData.ksCopy = true; if (color === '#9a8a78' && o.material && o.material.color && !Array.isArray(o.material)) color = '#' + o.material.color.getHexString(); } });
      kill.forEach(o => o.parent && o.parent.remove(o));
      half = size.clone().multiplyScalar(0.5); from = g.position.clone(); live = () => car.disposed ? null : car.root.position;
      off = n.clone().multiplyScalar(size[ax] + gap); face = ctr.clone().addScaledVector(n, size[ax] / 2);
    } else if (b.prop && b.prop.alive && b.prop.pieces && b.prop.pieces.length && Destruct.sync()) {
      const P = b.prop, bb = new THREE.Box3(), tmp = V3();
      for (const pc of P.pieces) { const A = pc.mesh.geometry.attributes.position.array; for (let i = pc.vo; i < pc.vo + pc.vc; i++) bb.expandByPoint(tmp.set(A[i * 3], A[i * 3 + 1], A[i * 3 + 2])); }
      const c = bb.getCenter(V3()); g = new THREE.Group(); g.position.copy(c);
      for (const pc of P.pieces) { const geo = Destruct.slice(pc, c); own.push(geo); const m = new THREE.Mesh(geo, pc.mesh.material); m.castShadow = true; m.userData.ksCopy = true; g.add(m); if (color === '#9a8a78' && pc.mesh.material.color) color = '#' + pc.mesh.material.color.getHexString(); }
      half = bb.getSize(V3()).multiplyScalar(0.5); from = c.clone();
      off = n.clone().multiplyScalar(half[ax] * 2 + gap); face = c.clone().addScaledVector(n, half[ax]);
    } else {
      const big = size.x > 3.2 || size.y > 3.2 || size.z > 3.2;
      const mat = net ? null : ksMatAt(hp, n);
      if (mat && mat.color) color = '#' + mat.color.getHexString();
      if (!big) {
        // a crate-sized thing: the whole thing doubles
        half = size.clone().multiplyScalar(0.5); from = ctr.clone();
        off = n.clone().multiplyScalar(size[ax] + gap); face = ctr.clone().addScaledVector(n, size[ax] / 2);
      } else {
        // a wall: a slab of it slides out, floor to just above where the sticker hit
        const fy = Math.max(b.min.y, floorUnder(V3(hp.x, hp.y + 0.2, hp.z)) - 0.01), top = Math.min(b.max.y, Math.max(fy + 1.2, hp.y + 0.8));
        const th = Math.min(size[ax], 0.5);
        half = V3(0.8, (top - fy) / 2, 0.8); half[ax] = th / 2; if (ax === 'y') { half.set(0.8, th / 2, 0.8); }
        from = hp.clone(); from[ax] = (n[ax] > 0 ? b.max[ax] : b.min[ax]) - n[ax] * th / 2; if (ax !== 'y') from.y = (fy + top) / 2;
        off = n.clone().multiplyScalar(th + 0.95); face = from.clone().addScaledVector(n, th / 2);
      }
      const geo = new THREE.BoxGeometry(half.x * 2, half.y * 2, half.z * 2); own.push(geo);
      const m = new THREE.Mesh(geo, mat || new THREE.MeshStandardMaterial({ color, roughness: 0.7 })); m.castShadow = true; m.receiveShadow = true; m.userData.ksCopy = true;
      if (!mat) own.push(m.material);
      g = new THREE.Group(); g.position.copy(from); g.add(m);
    }
    R.scene.add(g);
    const C = { id, kind: 'obj', mine, alive: true, g, half, from, off, live, face, n: n.clone(), own, t: 0, pop: 0, box: null, color };
    // a sticker on the original (riding along if it's a car) and one on the copy
    C.dec = KST.decal(hp, n, 0.2); if (carG) b.car.root.attach(C.dec);
    C.dec2 = KST.decal(hp, n, 0.2); g.attach(C.dec2);
    this.list.push(C);
    Sfx.noise({ type: 'bandpass', freq: 700, sweep: -300, q: 0.9, gain: 0.25 * Sfx.distGain(hp), dur: 0.2 }); Sfx.tone({ freq: 520, to: 880, type: 'triangle', gain: 0.06 * Sfx.distGain(hp), dur: 0.12 });
    if (mine && Coop.live()) Coop.emit('fx', { k: 'ksd', id, c: from.toArray().map(q => +q.toFixed(2)), h: half.toArray().map(q => +q.toFixed(2)), o: off.toArray().map(q => +q.toFixed(2)), n: n.toArray().map(q => +q.toFixed(2)), p: hp.toArray().map(q => +q.toFixed(2)), col: color });
    if (mine) KK.tell('obj', 'A copy! Press 2 to peel: it slams back into the original and crushes whatever is in between.');
    return C;
  },
  /* the floor: a pillar of it shoots up (stand on it to ride it) */
  floor(id, p, mine, net) {
    const mat = net ? null : ksMatAt(p.clone().add(V3(0, 0.01, 0)), V3(0, 1, 0));
    const color = mat && mat.color ? '#' + mat.color.getHexString() : '#8d877e';
    const half = V3(0.75, 0.85, 0.75), geo = new THREE.BoxGeometry(1.5, 1.7, 1.5);
    const m = new THREE.Mesh(geo, mat || new THREE.MeshStandardMaterial({ color, roughness: 0.8 })); m.castShadow = true; m.receiveShadow = true; m.userData.ksCopy = true;
    const g = new THREE.Group(); g.add(m); const from = V3(p.x, p.y - 0.86, p.z); g.position.copy(from); R.scene.add(g);
    const own = [geo]; if (!mat) own.push(m.material);
    const C = { id, kind: 'obj', floor: true, mine, alive: true, g, half, from, off: V3(0, 1.7, 0), live: null, face: p.clone(), n: V3(0, 1, 0), own, t: 0, pop: 0, box: null, color };
    C.dec = KST.decal(p, V3(0, 1, 0), 0.24);
    C.dec2 = KST.decal(p, V3(0, 1, 0), 0.24); g.attach(C.dec2);
    this.list.push(C);
    Sfx.noise({ type: 'lowpass', freq: 260, sweep: 200, q: 0.8, gain: 0.3 * Sfx.distGain(p), dur: 0.35 });
    if (mine && Coop.live()) Coop.emit('fx', { k: 'ksd', id, fl: 1, p: p.toArray().map(q => +q.toFixed(2)), col: color });
    if (mine) KK.tell('floor', 'A pillar of floor. Stand on it as it rises to ride it up. Peel it and it slams back down.');
    return C;
  },
  /* someone else's copy, as their game described it (a plain block in its colour) */
  objNet(id, c, hh, o, n, p, col) {
    const geo = new THREE.BoxGeometry(hh.x * 2, hh.y * 2, hh.z * 2), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }));
    m.castShadow = true; m.receiveShadow = true; m.userData.ksCopy = true;
    const g = new THREE.Group(); g.position.copy(c); g.add(m); R.scene.add(g);
    const C = { id, kind: 'obj', mine: false, alive: true, g, half: hh, from: c.clone(), off: o, live: null, face: p.clone(), n, own: [geo, m.material], t: 0, pop: 0, box: null, color: col };
    C.dec = KST.decal(p, n, 0.2); C.dec2 = KST.decal(p, n, 0.2); g.attach(C.dec2);
    this.list.push(C); return C;
  },
  /* ---- a second body part ---- */
  part(id, x, hum, pt, s, mine) {
    if (!hum) return null;
    const J = hum.j, src = pt === 'head' ? J.head : J[(pt === 'arm' ? 'sh' : 'hip') + (s > 0 ? 'L' : 'R')];
    if (!src || !src.parent) return null;
    const piv = new THREE.Group(), c = ksClone(src); if (!c) return null;
    c.position.set(0, 0, 0); c.traverse(o => { if (o.isMesh) o.userData.ksCopy = true; });
    piv.add(c); src.parent.add(piv);
    const off = pt === 'head' ? V3(s * 0.19, -0.05, -0.02) : pt === 'arm' ? V3(s * 0.04, -0.15, 0.07) : V3(s * 0.1, 0.06, 0.13);
    const rot = pt === 'head' ? V3(0.1, s * 0.3, -s * 0.6) : pt === 'arm' ? V3(-0.55, 0, s * 0.6) : V3(-0.95, 0, s * 0.4);
    piv.position.copy(src.position).add(off); piv.rotation.set(rot.x, rot.y, rot.z); piv.scale.setScalar(0.01);
    // the sticker sits on the real part
    const hr = hum.headR || 0.11;
    const dp = pt === 'head' ? V3(0, hr * 1.1, hr * 0.98) : pt === 'arm' ? V3(s * 0.05, -0.1, 0.04) : V3(0, -0.12, 0.09);
    const dn = pt === 'head' ? V3(0, 0, 1) : pt === 'arm' ? V3(s, 0, 0.4).normalize() : V3(0, 0, 1);
    const dec = KST.decal(dp, dn, 0.09, src);
    const C = { id, kind: 'part', mine, alive: true, x, hum, src, piv, c, off, rot, pt, s, dec, t: 0, n: 1 };
    this.list.push(C);
    const wp = src.getWorldPosition(V3()); Sfx.noise({ type: 'bandpass', freq: 900, sweep: -400, q: 1, gain: 0.2 * Sfx.distGain(wp), dur: 0.18 }); Sfx.tone({ freq: 300, to: 620, type: 'sine', gain: 0.08 * Sfx.distGain(wp), dur: 0.16 });
    return C;
  },
  /* ---- self sticker: a copy of you stays put ---- */
  self(p, yaw, ap, mine, id) {
    let hum; try { hum = makePlayerAvatar(ap || DEFAULT_AP, {}); } catch (e) { return null; }
    hum.resetPose && hum.resetPose();
    hum.root.position.copy(p); hum.root.rotation.y = yaw + Math.PI;
    hum.root.traverse(o => { if (o.isMesh) { o.userData.ksCopy = true; o.castShadow = true; } });
    R.scene.add(hum.root);
    const C = { id, kind: 'self', mine, alive: true, hum, g: hum.root, p: p.clone(), yaw, t: 0 };
    C.dec = KST.decal(V3(0, 0.15, 0.17).add(V3(0, (hum.legLen || 0.9) + 0.32, 0)), V3(0, 0, 1), 0.13, hum.root);
    this.list.push(C);
    return C;
  },
  /* ---- peel: copies fly home ---- */
  peel(C, mine) {
    if (!C.alive) return;
    C.alive = false; C.peel = { t: 0, hit: new Set(), mine };
    if (C.box) { const i = this.boxes.indexOf(C.box); if (i >= 0) this.boxes.splice(i, 1); C.box = null; }
    const wp = C.kind === 'part' ? C.src.getWorldPosition(V3()) : C.kind === 'self' ? C.p.clone().add(V3(0, 1.2, 0)) : C.g.position.clone();
    ksRip(wp); ksShreds(wp, 6);
    if (C.dec2 && C.dec2.parent) C.dec2.parent.remove(C.dec2);
  },
  /* quietly: it falls off and the copy fades */
  expire(C, net) {
    if (!C.alive && !C.peel) return;
    C.alive = false; C.peel = null; C.fade = 0;
    if (C.box) { const i = this.boxes.indexOf(C.box); if (i >= 0) this.boxes.splice(i, 1); C.box = null; }
    if (C.mine && !net && Coop.live()) Coop.emit('fx', { k: 'ksx', ids: [C.id] });
  },
  remove(C) {
    const i = this.list.indexOf(C); if (i >= 0) this.list.splice(i, 1);
    if (C.box) { const j = this.boxes.indexOf(C.box); if (j >= 0) this.boxes.splice(j, 1); C.box = null; }
    for (const k of ['dec', 'dec2']) if (C[k] && C[k].parent) C[k].parent.remove(C[k]);
    if (C.kind === 'part') { if (C.piv.parent) C.piv.parent.remove(C.piv); }
    else if (C.g && C.g.parent) C.g.parent.remove(C.g);
    if (C.own) C.own.forEach(o => o.dispose && o.dispose());
  },
  update(dt) {
    this.updateFly(dt);
    for (let i = this.list.length - 1; i >= 0; i--) {
      const C = this.list[i]; C.t += dt;
      if (C.fade != null) { C.fade += dt; const k = 1 - C.fade / 0.6; this.scaleOut(C, Math.max(0.01, k)); if (k <= 0) { if (C.kind !== 'part') ksShreds(this.center(C), 6); this.remove(C); } continue; }
      if (C.peel) { this.tickPeel(C, dt); continue; }
      if (C.t > 32) { this.expire(C, false); continue; }
      if (C.kind === 'part') {
        if (C.x.dead || !C.hum.root.parent) { this.remove(C); continue; }
        const k = Math.min(1, C.t / 0.2); C.piv.scale.setScalar(Math.max(0.01, k < 1 ? k * 1.15 : 1));
        C.c.rotation.x = Math.sin(C.t * (C.pt === 'arm' ? 7 : 3.5)) * (C.pt === 'arm' ? 0.35 : 0.12);
        C.c.rotation.z = Math.sin(C.t * 2.3) * 0.12;
        if (C.mine && !G3.isP(C.x) && !C.x.remote && C.t < 0.2 && C.x.flinch && Math.random() < dt * 8) C.x.flinch(null, false);
      } else if (C.kind === 'obj') this.tickPop(C, dt);
      else if (C.kind === 'self') { if (C.dec) C.dec.rotation.z = Math.sin(C.t * 2) * 0.05; }
    }
  },
  center(C) { return C.kind === 'part' ? C.src.getWorldPosition(V3()) : C.kind === 'self' ? C.p.clone().add(V3(0, 1, 0)) : C.g.position.clone(); },
  scaleOut(C, k) { if (C.kind === 'part') C.piv.scale.setScalar(k); else if (C.g) C.g.scale.setScalar(k); },
  /* it slides out of the original (shoving whoever is there), then it's solid */
  tickPop(C, dt) {
    if (C.pop >= 1) return;
    const was = C.pop; C.pop = Math.min(1, C.pop + dt / 0.22);
    const k = 1 - Math.pow(1 - C.pop, 3);
    C.g.position.copy(C.from).addScaledVector(C.off, k);
    if (C.floor) {
      // the pillar rises: anyone standing on it goes up with it
      const top = C.g.position.y + C.half.y;
      const P = Player.pos;
      if (Math.abs(P.x - C.g.position.x) < C.half.x + 0.2 && Math.abs(P.z - C.g.position.z) < C.half.z + 0.2 && P.y < top + 0.3 && P.y > C.from.y - 1) {
        P.y = Math.max(P.y, top); Player.vel.y = Math.max(Player.vel.y, 0); if (C.pop >= 1) Player.vel.y = 5.5;
      }
    }
    if (C.mine && was === 0) {
      const ctr = C.from.clone().add(C.off);
      for (const x of G3.all()) {
        if (x.dead) continue; const p = x.pos;
        if (Math.abs(p.x - ctr.x) > C.half.x + 0.45 || Math.abs(p.z - ctr.z) > C.half.z + 0.45 || p.y > ctr.y + C.half.y + 0.3 || p.y + 1.7 < ctr.y - C.half.y) continue;
        if (C.floor) { G3.hurt(x, 8, { stun: 0.8 }); G3.release(x, { kb: V3(rand(-1.5, 1.5), 8.5, rand(-1.5, 1.5)) }); }
        else { const dir = C.n.clone(); dir.y = 0; if (dir.lengthSq() < 0.01) dir.set(rand(-1, 1), 0, rand(-1, 1)); G3.hurt(x, 6, { stun: 0.45, dir: dir.normalize(), force: 7 }); }
      }
    }
    if (C.pop >= 1 && !C.box) {
      const c = C.g.position;
      C.box = new THREE.Box3(V3(c.x - C.half.x, c.y - C.half.y, c.z - C.half.z), V3(c.x + C.half.x, c.y + C.half.y, c.z + C.half.z));
      C.box.ks = true; this.boxes.push(C.box);
    }
  },
  /* the copy flies home; anything in between is crushed. A body part snaps back */
  tickPeel(C, dt) {
    const PL = C.peel; PL.t += dt;
    if (C.kind === 'part') {
      const k = Math.min(1, PL.t / 0.09);
      C.piv.position.copy(C.src.position).addScaledVector(C.off, 1 - k); C.piv.rotation.set(C.rot.x * (1 - k), C.rot.y * (1 - k), C.rot.z * (1 - k));
      if (k >= 1) {
        const p = C.src.getWorldPosition(V3()), tome = R.camera.position.clone().sub(p).normalize();
        ksShreds(p, 14); ksShock(p, tome, 0.9, false, false);
        Sfx.noise({ type: 'highpass', freq: 1800, q: 0.7, gain: 0.3 * Sfx.distGain(p), dur: 0.1 }); Sfx.punch(p);
        if (PL.mine && !C.x.dead) {
          const dir = C.x.pos.clone().sub(Player.pos); dir.y = 0; if (dir.lengthSq() < 0.01) dir.copy(Player.forward()); dir.normalize();
          const dmg = (C.pt === 'head' ? 32 : C.pt === 'arm' ? 28 : 26) * (1 + 0.35 * ((C.n || 1) - 1));
          G3.hurt(C.x, dmg, { stun: 1.3, dir, force: 7 });
          FX.text(p.clone().add(V3(0, 0.4, 0)), 'PEEL!', '#ff86b8', 0.42, 0.8);
        }
        this.remove(C);
      }
      return;
    }
    if (C.kind === 'self') { this.remove(C); return; }
    const home = (C.live && C.live()) || C.from, prev = C.g.position.clone();
    const k = Math.min(1, PL.t / (C.floor ? 0.09 : 0.11));
    if (!PL.start) PL.start = C.g.position.clone();
    C.g.position.copy(PL.start).lerp(home, k * k);
    // crushed: whatever the copy sweeps through on its way home
    if (PL.mine) {
      const cur = C.g.position, h = C.half, mn = V3(Math.min(prev.x, cur.x) - h.x - 0.25, Math.min(prev.y, cur.y) - h.y, Math.min(prev.z, cur.z) - h.z - 0.25), mx = V3(Math.max(prev.x, cur.x) + h.x + 0.25, Math.max(prev.y, cur.y) + h.y, Math.max(prev.z, cur.z) + h.z + 0.25);
      const dir = home.clone().sub(PL.start); dir.y = 0; if (dir.lengthSq() < 0.01) dir.set(0, 0, 1); dir.normalize();
      for (const x of G3.all()) {
        if (x.dead || PL.hit.has(x)) continue; const p = x.pos;
        if (p.x < mn.x || p.x > mx.x || p.z < mn.z || p.z > mx.z || p.y > mx.y || p.y + 1.7 < mn.y) continue;
        PL.hit.add(x); G3.hurt(x, C.floor ? 18 : 30, { stun: 1.2, dir, force: 10 }); Sfx.punch(p);
        FX.particles(G3.chest(x), 8, FX.geo.drop, FX.mat('#9a1b1b'), 3, 0.5, 9);
      }
    }
    if (k >= 1) {
      const f = C.floor ? C.face : C.face.clone().add((C.live && C.live()) ? (C.live().clone().sub(C.from)) : V3());
      ksShock(f, C.n, C.floor ? 2.6 : 2.2, true);
      if (PL.mine) for (const x of G3.near(f, C.floor ? 2.6 : 2.1)) { if (PL.hit.has(x) || x.dead) continue; const d = x.pos.clone().sub(f); d.y = 0; if (d.lengthSq() < 0.01) d.set(1, 0, 0); G3.hurt(x, 12, { stun: 0.6, dir: d.normalize(), force: 6 }); }
      if (PL.mine && Game.mode && Game.mode.onNoise) Game.mode.onNoise(f, 'boom');
      this.remove(C);
    }
  },
  clear() { for (const C of [...this.list]) this.remove(C); for (const F of this.fly) if (F.m.parent) F.m.parent.remove(F.m); this.fly.length = 0; this.boxes.length = 0; }
};

/* ======================= my screen when someone has stuck one on me ======================= */
const KSMe = {
  el: null, part: null, t: 0,
  set(pt) {
    if (!this.el) {
      document.head.append(h('style', {}, `#ksMe{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:11;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 12px;border-radius:10px;background:rgba(40,8,24,.82);border:1px solid #ff86b8;color:#ffe0ee;font:800 13px/1 Arial,sans-serif}#ksMe svg{width:26px;height:26px}`));
      const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24');
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 12); c.setAttribute('cy', 12); c.setAttribute('r', 11); c.setAttribute('fill', '#ffe0ee'); c.setAttribute('stroke', '#ff86b8'); c.setAttribute('stroke-width', 1.6);
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', 'M4 12c2-3.6 4.6-4.2 6.4-3 .7.4 1.1.8 1.6.8s.9-.4 1.6-.8c1.8-1.2 4.4-.6 6.4 3-2.4 3.8-5 5.2-8 5.2S6.4 15.8 4 12z'); p.setAttribute('fill', '#e0245e');
      s.append(c, p); this.txt = h('span'); this.el = h('div', { id: 'ksMe' }, s, this.txt); document.body.append(this.el);
    }
    this.part = pt; this.t = 32; this.txt.textContent = 'A sticker on your ' + (pt === 'arm' ? 'arm' : pt === 'leg' ? 'leg' : 'head') + ': there are two of them';
    this.el.hidden = false;
  },
  peeled() { this.off(); Player.kick -= 0.07; Player.camFx.roll = 0.05; setTimeout(() => { Player.camFx.roll = 0; }, 160); },
  off() { this.part = null; this.t = 0; if (this.el) this.el.hidden = true; },
  tick(dt) { if (this.t > 0) { this.t -= dt; if (this.t <= 0 || $('#hud').hidden) this.off(); } }
};

/* ======================= the kit ======================= */
const KK = {
  act: 0, actT: 0, side: 1, told: {}, yank: null, rush: null, slap: null,
  keys: [['M1', 'Punch'], ['1', 'Sticker'], ['2', 'Peel'], ['3', 'Self Sticker'], ['4', 'OSHAAAA!'], ['R', 'Return']],
  ckeys: [],
  anchor() { return KS.list.find(C => C.kind === 'self' && C.mine && C.alive) || null; },
  reset() { if (this.rush) this.endRush(false); this.yank = null; this.slap = null; this.act = 0; this.actT = 0; },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const n = KS.mine().filter(C => C.alive).length, A = this.anchor();
    return [
      ['M1', 'Punch', cd.ksm, 0.36],
      ['1', `Sticker · ${n}/4 stuck`, cd.ks1, 1.6],
      ['2', n ? `Peel ${n}` : 'Peel (nothing stuck)', cd.ks2, 1.2],
      ['3', A ? `Snap back to your copy · ${Math.ceil(32 - A.t)}s` : 'Self Sticker', A ? 0 : cd.ks3, 9],
      ['4', 'OSHAAAA!', this.rush ? 0 : cd.ks4, 24]];
  },
  busy() { return !!(this.rush || this.yank || this.slap); },
  tell(k, s, ms = 3400) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.ksm || 0) <= 0 && !this.busy()) this.punch();
    if (Input.pressed('Ability1')) { if (!this.busy() && (cd.ks1 || 0) <= 0) this.throwSticker(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.ks2 || 0) <= 0 && KS.mine().some(C => C.alive)) this.peelAll(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) {
      if (this.anchor()) { if (!this.rush && !this.yank) this.startYank(); else Sfx.deny(); }
      else if (!this.busy() && (cd.ks3 || 0) <= 0) this.startSlap(); else Sfx.deny();
    }
    if (Input.pressed('Ability4')) { if (!this.busy() && (cd.ks4 || 0) <= 0) this.startRush(); else Sfx.deny(); }
  },
  tick(dt) {
    if (this.slap) this.tickSlap(dt);
    if (this.rush) this.tickRush(dt);
    StandCtl.act = this.rush ? this.rush.act : this.slap ? 6 : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.yank) this.tickYank(dt);
    if (!StandCtl.summoned && (this.rush || this.slap)) { if (this.rush) this.endRush(false); this.slap = null; }
  },
  casing() { },
  /* i-frames: the rush and the snap back to your copy */
  iframes() { return !!(this.rush || this.yank); },
  onDamage(d, from) { if (this.iframes()) { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; } return d; },
  preMove() {
    if (this.rush) { Player.vel.x = 0; Player.vel.z = 0; }
    if (this.yank && this.yank.v) { Player.vel.copy(this.yank.v); }
  },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), r = SK.right(f);
    if (this.rush) {
      const p = Player.pos.clone().addScaledVector(f, 0.95).addScaledVector(r, 0.05);
      m.root.position.lerp(p, 1 - Math.exp(-20 * dt)); m.root.rotation.y = Math.atan2(f.x, f.z); m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return;
    }
    if (this.slap) {
      // it turns round to face you and slaps one on your chest
      const p = Player.pos.clone().addScaledVector(f, 0.62);
      m.root.position.lerp(p, 1 - Math.exp(-18 * dt)); m.root.rotation.y = Math.atan2(-f.x, -f.z); m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return;
    }
    if (standFrontAct('ks', S.act)) { const FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p, 1 - Math.exp(-22 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; KSM.pose(m, act, t, dt); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, standFrontAct('ks', S.act), S.act, S.t); },
  hand() { const m = StandCtl.model; if (m && m.hum && m.root.visible) { m.hum.j.handR.getWorldPosition(_ksV); return _ksV.clone(); } return R.camera.position.clone().addScaledVector(Player.forward(), 0.8); },
  /* ---- M1 ---- */
  punch() {
    StandCtl.cd.ksm = 0.36; this.act = 1; this.actT = 0.24; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 640, sweep: 260, q: 0.9, gain: 0.26, dur: 0.12 });
    const f = StandCtl.fwd(), xs = G3.cone(3.2, 0.55).slice(0, 1);
    for (const x of xs) { G3.hurt(x, 9, { stun: 0.25, dir: f.clone(), force: 3 }); Sfx.punch(x.pos); }
    if (xs.length) Player.kick -= 0.012;
    StandCtl.noise();
  },
  /* ---- 1: a sticker flicked at what you're aiming at ---- */
  throwSticker() {
    StandCtl.cd.ks1 = 1.6; this.act = 2; this.actT = 0.3;
    const o = this.hand(), aim = PSweep.aim(60).p, v = aim.sub(o).normalize().multiplyScalar(34);
    const id = SK.me() + ':k' + (KS.seq++);
    KS.throwOne(o, v, id, true);
    if (Coop.live()) Coop.emit('fx', { k: 'kst', id, a: [...o.toArray(), ...v.toArray()].map(q => +q.toFixed(2)) });
    Sfx.noise({ type: 'bandpass', freq: 2600, sweep: 1200, q: 1.4, gain: 0.12, dur: 0.1 });
    StandCtl.noise();
  },
  /* ---- 2: peel them all, a beat apart ---- */
  peelAll() {
    StandCtl.cd.ks2 = 1.2; this.act = 3; this.actT = 0.4;
    const L = KS.mine().filter(C => C.alive);
    L.forEach((C, i) => { if (i === 0) KS.peel(C, true); else setTimeout(() => { if (C.alive && KS.list.includes(C)) KS.peel(C, true); }, i * 70); });
    if (Coop.live()) Coop.emit('fx', { k: 'kpl', ids: L.map(C => C.id) });
    FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(StandCtl.fwd(), 1.4), 'PEEL!', '#ff86b8', 0.34, 0.7);
  },
  /* ---- 3: a copy of you ---- */
  startSlap() { StandCtl.cd.ks3 = 9; this.slap = { t: 0, done: false }; Sfx.noise({ type: 'bandpass', freq: 1200, q: 1, gain: 0.12, dur: 0.1 }); },
  tickSlap(dt) {
    const S = this.slap; S.t += dt;
    if (!S.done && S.t >= 0.24) {
      S.done = true;
      const id = SK.me() + ':k' + (KS.seq++);
      KS.self(Player.pos.clone(), Player.yaw, Save.data.ap, true, id);
      Sfx.noise({ type: 'bandpass', freq: 900, sweep: -300, q: 1, gain: 0.22, dur: 0.15 }); Sfx.punch(Player.pos); Player.kick -= 0.03;
      ksShreds(Player.pos.clone().add(V3(0, 1.3, 0)), 6);
      this.tell('self', 'Your copy stays here. Go anywhere, then press 3 to snap back to it, crashing through anyone in the way.');
    }
    if (S.t > 0.45) this.slap = null;
  },
  startYank() {
    const A = this.anchor(); if (!A) return;
    A.alive = false;
    this.yank = { t: 0, A, hit: new Set(), v: null, stuck: 0, last: Player.pos.clone() };
    ksRip(Player.pos); Sfx.whoosh();
    if (Coop.live()) Coop.emit('fx', { k: 'kpl', ids: [A.id] });
    StandCtl.cd.ks3 = 9;
  },
  tickYank(dt) {
    const Y = this.yank; Y.t += dt;
    const tgt = Y.A.p, d = tgt.clone().sub(Player.pos), L = d.length();
    if (L < 0.5 || Y.t > 1.6 || Player.downed) { this.endYank(); return; }
    Y.v = d.normalize().multiplyScalar(Math.min(30, 8 + L * 9));
    Player.camFx.pitch = 0;
    // stuck on a wall for a moment: give up there
    if (Player.pos.distanceTo(Y.last) < 0.02 && Y.t > 0.1) { Y.stuck += dt; if (Y.stuck > 0.25) { this.endYank(); return; } } else Y.stuck = 0;
    Y.last.copy(Player.pos);
    for (const x of G3.near(Player.pos.clone().add(V3(0, 1, 0)), 1.2)) {
      if (x.dead || Y.hit.has(x)) continue; Y.hit.add(x);
      const dir = Y.v.clone(); dir.y = 0; dir.normalize();
      G3.hurt(x, 24, { stun: 0.9, dir, force: 10 }); Sfx.punch(x.pos); Player.kick -= 0.02;
    }
    if (Math.random() < dt * 30) FX.puff(Player.pos.clone().add(V3(0, 1, 0)), '#ffd1e6', 0.35, 0.4);
  },
  endYank() {
    const Y = this.yank; this.yank = null; if (!Y) return;
    Player.vel.multiplyScalar(0.15);
    const p = Player.pos.clone();
    ksShock(V3(p.x, floorUnder(p.clone().add(V3(0, 0.3, 0))), p.z), V3(0, 1, 0), 2, false); ksShreds(p.clone().add(V3(0, 1.2, 0)), 12);
    for (const x of G3.near(p, 2)) { if (x.dead || Y.hit.has(x)) continue; const d = x.pos.clone().sub(p); d.y = 0; if (d.lengthSq() < 0.01) d.set(1, 0, 0); G3.hurt(x, 12, { stun: 0.5, dir: d.normalize(), force: 6 }); }
    KS.remove(Y.A);
  },
  /* ---- 4: OSHAAAA ---- */
  startRush() {
    const x = G3.cone(3.8, 0.5)[0];
    if (!x) { Sfx.deny(); UI.toast('Get close to someone first.', '', 1600); return; }
    StandCtl.cd.ks4 = 24;
    this.rush = { x, t: 0, act: 5, f: StandCtl.fwd().clone(), part: null, n: 0, said: false };
    Sfx.noise({ type: 'bandpass', freq: 1200, q: 1, gain: 0.15, dur: 0.1 });
    StandCtl.noise();
  },
  tickRush(dt) {
    const U = this.rush; U.t += dt; const x = U.x;
    if (x.dead || !x.pos) { this.endRush(false); return; }
    const f = U.f, hp = Player.pos.clone().addScaledVector(f, 1.9);
    G3.hold(x, hp, Math.atan2(-f.x, -f.z), 0.6);
    if (U.t < 0.22) { U.act = 5; return; }
    if (!U.part) {
      U.part = KS.part(SK.me() + ':k' + (KS.seq++), x, ksHum(x), 'head', Math.random() < 0.5 ? 1 : -1, true) || { none: true };
      if (G3.isP(x) && Coop.live() && U.part.id) Coop.emit('fx', { k: 'ksp', id: U.part.id, to: x.peer, pt: 'head', s: U.part.s });
      FX.text(Player.pos.clone().add(V3(0, 2.2, 0)).addScaledVector(f, 1.4), 'OSHA OSHA OSHA', '#ff86b8', 0.4, 1.2);
    }
    if (U.t < 1.62) {
      U.act = 4;
      while (U.n < Math.floor((U.t - 0.22) / 0.075)) {
        U.n++;
        G3.hurt(x, 2.2, { stun: 0.35 });
        const c = G3.chest(x).add(V3(rand(-0.2, 0.2), rand(-0.1, 0.45), rand(-0.2, 0.2)));
        if (U.n % 2) Sfx.punch(c); FX.particles(c, 2, FX.geo.spark, FX.mat('#ffd1e6', true), 2.5, 0.2);
        if (U.n % 4 === 0) Player.kick -= 0.008;
      }
      return;
    }
    if (U.act !== 3) {
      U.act = 3;
      if (U.part && U.part.id) { KS.peel(U.part, false); if (Coop.live()) Coop.emit('fx', { k: 'kpl', ids: [U.part.id] }); }
      FX.text(Player.pos.clone().add(V3(0, 2.3, 0)).addScaledVector(f, 1.5), 'OSHAAAAAAA!', '#ff86b8', 0.5, 1.2);
      Sfx.noise({ type: 'bandpass', freq: 380, sweep: 500, q: 0.7, gain: 0.3, dur: 0.5 });
    }
    if (U.t > 1.74) {
      // the head snaps back: the big one
      G3.hurt(x, 30, { stun: 1.4 });
      G3.release(x, { kb: f.clone().multiplyScalar(11).add(V3(0, 4, 0)) });
      ksShock(G3.chest(x), f.clone().negate(), 1.4, false, false); Sfx.punch(x.pos); Player.kick -= 0.05;
      this.endRush(true);
    }
  },
  endRush(ok) {
    const U = this.rush; this.rush = null; if (!U) return;
    if (!ok) { if (U.x && !U.x.dead) G3.release(U.x, { stun: 0.4 }); if (U.part && U.part.id && KS.list.includes(U.part)) KS.expire(U.part, false); }
  }
};
Object.assign(KITS, { ks: KK });
if (typeof BORROW !== 'undefined') BORROW.ks = {
  name: 'Sticker',
  start() { const o = R.camera.position.clone().addScaledVector(Player.forward(), 0.8), v = PSweep.aim(60).p.sub(o).normalize().multiplyScalar(34); KS.throwOne(o, v, SK.me() + ':k' + (KS.seq++), true); return { t: 0, act: 2 }; },
  tick(s, dt) { s.t += dt; return s.t > 0.3; }
};

/* ======================= wiring ======================= */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'ks9') return KSM.model(standId, skinId); return mk0(standId, skinId); };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { KS.update(dt); KSMe.tick(dt); } catch (e) { console.warn('kiss', e); } return r; };
  // the copies are solid: stand on them, hide behind them
  const pb0 = Phys.boxes;
  Phys.boxes = function () { const b = pb0.apply(this, arguments); return KS.boxes.length ? b.concat(KS.boxes) : b; };
  const clr0 = SK.clear;
  SK.clear = function () { KK.reset(); return clr0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'ks' && StandCtl.summoned) {
      if (KK.rush) s = 'OSHAAAA!';
      else if (KK.yank) s = 'SNAPPING BACK';
      else { const n = KS.mine().filter(C => C.alive).length, A = KK.anchor(); if (A) s = `YOUR COPY · 3 to snap back · ${Math.ceil(32 - A.t)}s`; else if (n) s = `${n} STUCK · 2 to peel`; }
    }
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) {
      const d = StandCtl.def();
      if (d && d.kit === 'ks') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  // what others see: my copy standing where I left it
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this);
    const A = KK.anchor(); if (A) X.ksa = [A.p.x, A.p.y, A.p.z, A.yaw].map(q => +q.toFixed(2));
    return X;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const a = (this.X || {}).ksa;
    if (Array.isArray(a) && a.length === 4 && a.every(Number.isFinite)) {
      if (!this._ksA) this._ksA = KS.self(V3(a[0], a[1], a[2]), a[3], this.ap, false, 'rpa:' + this.peer);
    } else if (this._ksA) { const C = this._ksA; this._ksA = null; if (KS.list.includes(C)) { ksShreds(C.p.clone().add(V3(0, 1.2, 0)), 10); KS.remove(C); } }
    return r;
  };
  const rpd0 = RemotePlayer.prototype.dispose;
  RemotePlayer.prototype.dispose = function () {
    if (this._ksA) { KS.remove(this._ksA); this._ksA = null; }
    for (const C of [...KS.list]) if (C.kind === 'part' && C.hum === this.hum) KS.remove(C);
    return rpd0.apply(this, arguments);
  };
  if (typeof Coop !== 'undefined') {
    const ofx0 = Coop.onFx;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'kst' || d.k === 'ksd' || d.k === 'ksp' || d.k === 'kpl' || d.k === 'ksx') {
        if (m.sameTab || !this.live()) return;
        const id = typeof d.id === 'string' ? d.id.slice(0, 60) : '';
        const ok3 = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
        if (d.k === 'kst') {
          const a = d.a; if (!Array.isArray(a) || a.length !== 6 || !a.every(Number.isFinite)) return;
          const p = V3(a[0], a[1], a[2]); if (p.distanceTo(Player.pos) > 160) return;
          KS.throwOne(p, V3(a[3], a[4], a[5]).clampLength(0, 40), id, false);
        } else if (d.k === 'ksd') {
          KS.dropFly(id); if (!ok3(d.p) || KS.byId(id)) return;
          const p = V3(...d.p); if (p.distanceTo(Player.pos) > 160) return;
          const col = typeof d.col === 'string' && /^#[0-9a-f]{6}$/i.test(d.col) ? d.col : '#9a8a78';
          if (d.fl) { const C = KS.floor(id, p, false, true); if (C) { C.g.children[0].material.color.set(col); } return; }
          if (!ok3(d.c) || !ok3(d.h) || !ok3(d.o) || !ok3(d.n)) return;
          const c = V3(...d.c), hh = V3(...d.h).clampScalar(0.05, 4), o = V3(...d.o).clampLength(0, 8), n = V3(...d.n).normalize();
          KS.objNet(id, c, hh, o, n, p, col);
        } else if (d.k === 'ksp') {
          KS.dropFly(id);
          const pt = ['head', 'arm', 'leg'].includes(d.pt) ? d.pt : 'head', s = d.s === -1 ? -1 : 1;
          if (d.to === this.me()) { KSMe.set(pt); KSMe.id = id; return; }
          const v = this.remotes.get(d.to); if (v && v.hum && !KS.byId(id)) KS.part(id, v, v.hum, pt, s, false);
        } else if (d.k === 'kpl' || d.k === 'ksx') {
          const ids = Array.isArray(d.ids) ? d.ids.slice(0, 8) : [];
          ids.forEach((q, i) => {
            if (typeof q !== 'string') return;
            if (KSMe.id === q && KSMe.part) { if (d.k === 'kpl') setTimeout(() => KSMe.peeled(), i * 70 + 90); else KSMe.off(); }
            const C = KS.byId(q); if (!C) return;
            if (d.k === 'ksx') KS.expire(C, true); else setTimeout(() => { if (KS.list.includes(C)) KS.peel(C, false); }, i * 70);
          });
        }
        return;
      }
      return ofx0.apply(this, arguments);
    };
  }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { KK.reset(); KS.clear(); KSMe.off(); } catch (e) { } return owx0.apply(this, arguments); };
}
