'use strict';
/* =====================================================================
   whitesnake.js: White Snake, a Pinnacle Stand.
     Grey, covered in banded rows of A C T G, a black crowned headpiece
     with tall prongs, a black mask, a spiked gold collar, a black studded
     harness and shorts, black cuffs, gold diamond rings, studded boots.
     It takes discs out of people's heads and puts discs in.
     M1 punches
     1 This is for Heaven: grab whoever is in front; their eyes go grey
       and a MEMORIES disc slides out of their forehead. Someone chasing
       you forgets why and goes about their day. Players take damage and
       get blurred sight and inverted controls for 5 seconds
     2 DIO was right: pull their STAND disc out, pocket it, and push in a
       dud. For 10 seconds their Stand has one move, "Well, I don't know
       what this is", which does nothing but stun them
     3 Acid spit: a direct hit coats them purple and eats their health
       fast; a miss leaves a purple puddle that eats at whoever stands in it
     4 Let's see what's in store: push a STAND disc into your own head.
       4 becomes a move from another Stand for 30 seconds (or until you
       use it). If 1 or 2 just landed on a player, it's one of theirs
   ===================================================================== */
STANDS.ws = {
  name: 'White Snake', rarity: 'pinnacle', pal: ['#b7bac2', '#141317', '#e2b443'], feat: 'ws9', kit: 'ws', cry: 'WHITE SNAKE!', ability: 'Discs', front: [1, 2, 3, 4, 5, 6, 8],
  desc: 'Click to punch. 1 This is for Heaven: take the MEMORIES disc out of someone. Whoever was chasing you forgets why; players are blurred with their controls inverted for 5 seconds. 2 DIO was right: steal their STAND disc and push in a dud for 10 seconds. 3 Acid spit: a hit eats their health, a miss leaves a purple puddle. 4 Let\'s see what\'s in store: put a STAND disc in your own head and 4 becomes another Stand\'s move for 30 seconds (one of your victim\'s, if 1 or 2 just landed).'
};
if (!ARROW_POOL.includes('ws')) ARROW_POOL.push('ws');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.ws = '#9aa0ac';

/* ---------------- discs ---------------- */
const Disc = {
  _tex: new Map(), _edge: null,
  tex(label, standId) {
    const key = label + '|' + (standId || '');
    if (this._tex.has(key)) return this._tex.get(key);
    const t = Tex.make(256, 256, (g, w, h) => {
      const c = w / 2, T2 = Math.PI * 2;
      g.clearRect(0, 0, w, h);
      // silver with a rainbow sheen
      const gr = g.createRadialGradient(c - 30, c - 40, 10, c, c, c); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#d9dde4'); gr.addColorStop(1, '#a7adb8');
      g.fillStyle = gr; g.beginPath(); g.arc(c, c, c - 2, 0, T2); g.fill();
      for (let i = 0; i < 6; i++) { g.strokeStyle = `hsla(${i * 60},90%,70%,0.22)`; g.lineWidth = 7; g.beginPath(); g.arc(c, c, 52 + i * 11, -0.9 + i * 0.1, 0.4 + i * 0.1); g.stroke(); }
      for (let r = 40; r < c - 4; r += 3) { g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 1; g.beginPath(); g.arc(c, c, r, 0, T2); g.stroke(); }
      // the portrait window and the words
      g.fillStyle = 'rgba(30,30,40,0.85)'; g.fillRect(c - 46, c + 18, 92, 64);
      if (standId && STANDS[standId]) {
        const pal = STANDS[standId].pal || ['#ccc', '#555', '#999'];
        g.fillStyle = pal[0]; g.beginPath(); g.arc(c, c + 42, 15, 0, T2); g.fill();
        g.fillStyle = pal[1]; g.fillRect(c - 22, c + 58, 44, 22);
        g.fillStyle = pal[2]; g.beginPath(); g.arc(c - 5, c + 40, 3, 0, T2); g.arc(c + 5, c + 40, 3, 0, T2); g.fill();
      } else {
        g.fillStyle = '#f2f2f6'; g.font = "bold 15px 'Dela Gothic One', Arial, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label === 'MEMORIES' ? 'MEMORY' : '???', c, c + 50);
      }
      g.fillStyle = '#1b1c22'; g.font = "bold 34px 'Dela Gothic One', Arial, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('DISC', c, c - 62);
      g.font = "bold 20px 'Dela Gothic One', Arial, sans-serif"; g.fillText(label, c, c - 30);
      // the hole
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(c, c, 14, 0, T2); g.fill(); g.globalCompositeOperation = 'source-over';
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, 26, 0, T2); g.stroke();
    }, { repeat: false });
    this._tex.set(key, t); return t;
  },
  /* a CD, face along +z, radius 0.11 */
  make(label, standId) {
    const t = this.tex(label, standId);
    const face = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, metalness: 0.55, roughness: 0.25, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.18 });
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), face); g.add(m);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex(), color: '#e8f0ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })); glow.scale.setScalar(0.4); g.add(glow);
    g.userData.mats = [face, glow.material]; g.userData.geos = [m.geometry];
    return g;
  },
  drop(g) { if (g.parent) g.parent.remove(g); for (const m of g.userData.mats || []) m.dispose(); for (const x of g.userData.geos || []) x.dispose(); },
  /* the disc sliding out of (dir 1) or into (dir -1) a forehead: head is the head centre, f the way they face */
  slide(head, f, label, standId, dir = 1, dur = 0.7, after) {
    const d = this.make(label, standId), r = V3(-f.z, 0, f.x);
    const base = head.clone().addScaledVector(f, 0.02).add(V3(0, 0.05, 0));
    // edge-on out of a slot in the forehead: the disc's face points sideways
    d.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.clone(), V3(0, 1, 0), r.clone().negate()));
    R.scene.add(d);
    Sfx.tone({ freq: dir > 0 ? 300 : 900, to: dir > 0 ? 900 : 300, type: 'sine', gain: 0.06, dur });
    const q0 = d.quaternion.clone(), qc = new THREE.Quaternion(), m4 = new THREE.Matrix4();
    const e = FX.add(d, dur + 0.4, (e) => {
      const k = smooth(clamp(e.t / dur, 0, 1)), out = dir > 0 ? k : 1 - k;
      e.obj.position.copy(base).addScaledVector(f, -0.02 + out * 0.3);
      // once it is out it turns to show its face (going in, it starts face-on and turns edge-first)
      const turn = dir > 0 ? smooth(clamp((e.t - dur * 0.55) / (dur * 0.45), 0, 1)) : 1 - smooth(clamp(e.t / (dur * 0.5), 0, 1));
      if (turn > 0) { m4.lookAt(R.camera.position, e.obj.position, V3(0, 1, 0)); qc.setFromRotationMatrix(m4); e.obj.quaternion.copy(q0).slerp(qc, turn * 0.85); } else e.obj.quaternion.copy(q0);
      if (e.t > dur && after) { const cb = after; after = null; cb(e.obj); }
    });
    e.keepGeo = true;
    e.upd0 = e.upd; return d;
  }
};

/* ---------------- grey eyes ---------------- */
const GreyEyes = {
  list: [],
  add(hum, sec) {
    if (!hum || !hum.accGroup) return;
    let o = this.list.find(x => x.hum === hum);
    if (!o) {
      const r = hum.headR, mat = new THREE.MeshStandardMaterial({ color: '#c9ccd2', emissive: '#9aa0aa', emissiveIntensity: 0.5, roughness: 0.4 });
      const g = new THREE.Group(), U = new THREE.SphereGeometry(1, 12, 8);
      for (const s of [-1, 1]) { const m = new THREE.Mesh(U, mat); m.position.set(s * r * 0.34, r * 0.04, r * 0.9); m.scale.set(r * 0.16, r * 0.1, r * 0.06); g.add(m); }
      hum.accGroup.add(g); o = { hum, g, mat, U, until: 0 }; this.list.push(o);
    }
    o.until = performance.now() + sec * 1000;
  },
  tick() {
    const now = performance.now();
    for (let i = this.list.length - 1; i >= 0; i--) { const o = this.list[i]; if (now < o.until && o.g.parent) continue; if (o.g.parent) o.g.parent.remove(o.g); o.mat.dispose(); o.U.dispose(); this.list.splice(i, 1); }
  }
};

/* ---------------- what happens to me ---------------- */
const WSMe = {
  invUntil: 0, blurUntil: 0, purpleUntil: 0,
  memories(sec) {
    const now = performance.now(); this.invUntil = now + sec * 1000; this.blurUntil = now + sec * 1000;
    UI.toast('Your MEMORIES disc was taken. Everything is blurred and backwards.', 'red', 3000);
    Sfx.tone({ freq: 700, to: 200, type: 'sine', gain: 0.08, dur: 0.6 });
  },
  acid(sec) { this.purpleUntil = Math.max(this.purpleUntil, performance.now() + sec * 1000); },
  inverted() { return performance.now() < this.invUntil; },
  tick() {
    const now = performance.now(), el = R.renderer && R.renderer.domElement; if (!el) return;
    const b = now < this.blurUntil ? clamp((this.blurUntil - now) / 600, 0, 1) : 0;
    const want = b > 0 ? `blur(${(3.5 * b).toFixed(2)}px) grayscale(${(0.55 * b).toFixed(2)})` : '';
    if (el.style.filter !== want && (want || this._set)) { el.style.filter = want; this._set = !!want; }
    const pe = this._pe || (this._pe = (() => { const d = h('div', { class: 'ws-acid' }); document.body.append(d); return d; })());
    const pk = now < this.purpleUntil ? Math.min(1, (this.purpleUntil - now) / 400) : 0;
    pe.style.opacity = (pk * 0.55).toFixed(3);
  },
  clear() { this.invUntil = this.blurUntil = this.purpleUntil = 0; this.tick(); }
};

/* a Stand with nothing in it: the dud disc */
const Dud = {
  on: false, until: 0,
  start(sec) {
    STANDS.dud = { name: '???', rarity: 'common', pal: ['#9aa0aa', '#3a3d44', '#ffffff'], feat: 'dud9', kit: 'dud', cry: '...?', ability: 'Nothing', desc: 'Not your Stand.' };
    const was = StandCtl.summoned;
    this.on = true; this.until = performance.now() + sec * 1000;
    StandCtl.setup(); HUD.hotbar && HUD.hotbar();
    if (was) StandCtl.summon();
    UI.toast('Your STAND disc was stolen. Something else is in there.', 'red', 3200);
  },
  end() {
    if (!this.on) return; this.on = false;
    const was = StandCtl.summoned;
    StandCtl.setup(); delete STANDS.dud; HUD.hotbar && HUD.hotbar();
    if (was && StandCtl.id) StandCtl.summon();
    UI.toast('Your Stand came back.', 'gold', 2200);
  },
  tick() { if (this.on && performance.now() > this.until) this.end(); }
};
const DUDK = {
  act: 0, actT: 0,
  keys: [['1', 'What is this?'], ['R', 'Return']], ckeys: [],
  reset() { this.act = 0; this.actT = 0; },
  rows(cd, mode) { return mode === 'battle' ? [['1', 'Well, I don\'t know what this is', cd.dud, 3]] : []; },
  busy() { return false; },
  battle() {
    if (Input.pressed('Ability1')) {
      if ((StandCtl.cd.dud || 0) > 0) { Sfx.deny(); return; }
      StandCtl.cd.dud = 3;
      // you try to call your Stand out... nothing
      FX.puff(Player.pos.clone().add(V3(0, 1.2, 0)).addScaledVector(StandCtl.fwd(), 1), '#9aa0aa', 0.8, 0.5);
      FX.text(Player.pos.clone().add(V3(0, 2, 0)).addScaledVector(StandCtl.fwd(), 1.4), '...NOTHING', '#c9ccd2', 0.32, 1);
      if (typeof Stun !== 'undefined') { Stun.t = Math.max(Stun.t, 1); Stun.paint && Stun.paint(); }
      Player.vel.set(0, Player.vel.y, 0); Player.protT = 0;
      Sfx.deny();
    }
  },
  tick() { StandCtl.act = 0; }, always() { }, casing() { }, onDamage(d) { return d; },
  place(dt) { const m = StandCtl.model; if (m) m.root.visible = false; },
  pose() { }, vm(dt) { const vm = StandCtl.vm; if (vm && vm.R) for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) armSet(a, Player.sway.x, Math.sin(StandCtl.t * 2.2 + s) * 0.01 - Player.sway.y, 0); }
};

/* ---------------- the model ---------------- */
const WSM = {
  _dna: null,
  dna() {
    if (this._dna) return this._dna;
    const t = Tex.make(256, 256, (g, w, h) => {
      g.fillStyle = '#c4bfe0'; g.fillRect(0, 0, w, h);
      const L = ['G', 'A', 'C', 'T'];
      for (let row = 0; row < 4; row++) {
        const y = row * 64 + 8;
        g.fillStyle = '#efedf8'; g.fillRect(0, y, w, 34);
        g.fillStyle = 'rgba(58,46,96,0.5)'; g.fillRect(0, y, w, 2); g.fillRect(0, y + 32, w, 2);
        g.font = "bold 25px Arial, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2.2; g.strokeStyle = '#4a3f78'; g.fillStyle = '#d9d4ee';
        for (let i = 0; i < 8; i++) { const ch = L[(i + row * 3) % 4]; g.fillText(ch, i * 32 + 16, y + 18); g.strokeText(ch, i * 32 + 16, y + 18); }
      }
    }, { repeat: true });
    t.repeat.set(1, 1);
    return (this._dna = t);
  },
  mats(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.06 }, o || {}));
    return {
      M, grey: std(SF.mix(pal[0], '#ffffff', 0.72), { map: this.dna(), roughness: 0.5 }), greyP: std(SF.mix(pal[0], '#d9d4ee', 0.65), { roughness: 0.5 }), ink: std('#4c4276', { roughness: 0.7 }), sheen: std('#3d3868', { roughness: 0.3, metalness: 0.25 }),
      black: std(SF.mix(pal[1], '#1d1a3a', 0.45), { roughness: 0.3, metalness: 0.25 }), blackM: std(SF.mix(pal[1], '#1d1a3a', 0.3), { roughness: 0.42 }), blackD: std(SF.mix(pal[1], '#2a2650', 0.5), { roughness: 0.4, metalness: 0.15, side: THREE.DoubleSide }),
      gold: std(pal[2], { metalness: 0.8, roughness: 0.25, emissive: pal[2], emissiveIntensity: 0.14 })
    };
  },
  face(g) {
    const W = 512, H = 256, cx = 128;
    g.clearRect(0, 0, W, H); g.fillStyle = '#cdc9e4'; g.fillRect(0, 0, W, H);
    // the black mask over the top of the face, with eye slits and a line down the nose
    g.fillStyle = '#141317'; g.beginPath(); g.moveTo(cx - 78, 60); g.lineTo(cx + 78, 60); g.lineTo(cx + 70, 138); g.quadraticCurveTo(cx, 156, cx - 70, 138); g.closePath(); g.fill();
    g.fillStyle = '#2d2c33'; g.fillRect(cx - 3, 60, 6, 92);
    for (const s of [-1, 1]) {
      const x = cx + s * 32, y = 112;
      g.fillStyle = '#e8eaee'; g.beginPath(); g.moveTo(x - s * 18, y + 3); g.quadraticCurveTo(x, y - 7, x + s * 18, y - 3); g.quadraticCurveTo(x, y + 6, x - s * 18, y + 3); g.fill();
      g.fillStyle = '#1b1a20'; g.beginPath(); g.arc(x + s * 2, y - 1, 3.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#6a5fa8'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - s * 24, y - 16); g.lineTo(x + s * 22, y - 22); g.stroke();
    }
    g.fillStyle = '#4a3f6e'; g.beginPath(); g.moveTo(cx - 16, 176); g.quadraticCurveTo(cx, 170, cx + 16, 176); g.quadraticCurveTo(cx, 184, cx - 16, 176); g.fill();
    g.font = "bold 13px Arial"; g.fillStyle = 'rgba(40,40,50,0.6)'; g.textAlign = 'center'; for (let i = 0; i < 4; i++) g.fillText('ACTG'[i], cx - 45 + i * 30, 205);
  },
  /* Whitesnake: lilac-white skin banded with strips of genetic code. A tall black crown of flat blades grows out of
     the mask over its eyes; a black leather collar lies over the shoulders with gold spikes at the throat and gold
     studs round the hem, and runs down the middle of the chest to a studded loincloth; leather cuffs, gold claws over
     the fingers, studded boots. */
  model(standId, skinId) {
    const X = this.mats(standId, skinId);
    const hum = new Humanoid({
      skin: '#cdc9e4', skinMat: X.grey, shirtMat: X.grey, pantsMat: X.grey, shoeMat: X.black, gloveMat: X.greyP, body: 'm', muscle: true,
      height: 1.13, bulk: 1.14, chestW: 1.1, arm: 1.24, leg: 1.06, sleeves: 'none', hair: 'Bald', hiFace: true,
      face: { skin: '#cdc9e4', eyes: 'Fierce', eyeColor: '#e8eaee', mouth: 'Neutral', hairColor: '#141317', browColor: '#141317' },
      headMat: tex => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })
    });
    const J = hum.j, d = hum.dim, r = hum.headR, A = hum.accGroup, sp = J.spine, W = d.tw, L = d.torsoLen, E = Buff.E;
    { const ft = hum.faceTex, fg = (ft.canvas || ft.image).getContext('2d'), k = ft.faceScale || 1; fg.setTransform(k, 0, 0, k, 0, 0); WSM.face(fg); fg.setTransform(1, 0, 0, 1, 0, 0); ft.needsUpdate = true; }
    Buff.noEars(hum);
    const { fz } = Buff.body(hum, { mat: X.grey, line: X.ink, glutes: false, waist: 0.6, chest: 1.04, k: 0.97 });
    const SG = new THREE.SphereGeometry(1, 8, 6), S = (par, x, y, z, s = 0.009) => { const m = mesh(SG, X.gold, par, x, y, z); m.scale.setScalar(s); return m; };
    const ring = (par, mat, R0, tube, x, y, z) => { const t = mesh(new THREE.TorusGeometry(R0, tube, 8, 30), mat, par, x, y, z); t.rotation.x = Math.PI / 2; return t; };
    /* ---- the crown: wide flat blades rising out of the mask, tallest at the front ---- */
    mesh(new THREE.CylinderGeometry(1.12 * r, 1.03 * r, 0.72 * r, 30, 1, true), X.blackM, A, 0, 0.58 * r, -0.02 * r);
    mesh(new THREE.SphereGeometry(1.05 * r, 28, 10, 0, TAU, 0, Math.PI * 0.42), X.blackM, A, 0, 0.02 * r, -0.02 * r);
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * 0.46, ht = r * (1.75 - Math.abs(i - 4) * 0.16), g = grp(A, Math.sin(a) * 1.03 * r, 0.72 * r, Math.cos(a) * 1.0 * r); g.rotation.set(0.13, a, 0, 'YXZ');
      Buff.plate(g, X.black, [[-0.25 * r, -0.12 * r], [0.25 * r, -0.12 * r], [0.2 * r, ht * 0.45], [0.13 * r, ht * 0.86], [0.02 * r, ht], [-0.1 * r, ht * 0.9], [-0.19 * r, ht * 0.45]], 0.12 * r, 0, 0, 0, 0.3);
      Buff.plate(g, X.sheen, [[-0.05 * r, 0.02 * r], [0.05 * r, 0.02 * r], [0.03 * r, ht * 0.78], [-0.03 * r, ht * 0.78]], 0.03 * r, 0, 0, 0.065 * r, 0.3);
    }
    // the mask over the eyes: a hard brow that comes down the nose and out past the temples
    Buff.plate(A, X.black, [[-0.86 * r, 0.5 * r], [0.86 * r, 0.5 * r], [0.8 * r, 0.22 * r], [0.42 * r, 0.28 * r], [0.13 * r, 0.12 * r], [0, -0.28 * r], [-0.13 * r, 0.12 * r], [-0.42 * r, 0.28 * r], [-0.8 * r, 0.22 * r]], 0.1 * r, 0, 0, 0.97 * r, 0.3).rotation.x = -0.12;
    /* ---- the leather collar over the shoulders ---- */
    const ny = hum.spineY(1.0), cz = hum.torsoZ * 1.36;
    { const prof = [[0.36, 0.075], [0.42, 0.04], [0.66, 0.022], [0.94, -0.02], [1.14, -0.085], [1.17, -0.115], [1.12, -0.118]].map(([a, b]) => new THREE.Vector2(a * W, b)), m = mesh(new THREE.LatheGeometry(prof, 40), X.blackD, sp, 0, ny, -0.004); m.scale.z = cz; }
    for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * TAU; S(sp, Math.sin(a) * 1.135 * W, ny - 0.074, (Math.cos(a) * 1.135 * W) * cz, 0.011); }
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU, c = mesh(new THREE.ConeGeometry(0.013, 0.07, 8), X.gold, sp, Math.sin(a) * 0.47 * W, ny + 0.048, Math.cos(a) * 0.47 * W * cz * 1.15); c.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(Math.sin(a), 0.5, Math.cos(a)).normalize()); }
    // the strip down the front, following the body, studded on both edges
    { const n = 12; for (let i = 0; i < n; i++) { const y0 = lerp(0.04 * L, ny - 0.1, i / n), y1 = lerp(0.04 * L, ny - 0.1, (i + 1) / n), w = W * lerp(0.2, 0.3, i / n), za = fz(0.1 * W, y0) + 0.012, zb = fz(0.1 * W, y1) + 0.012, g = new THREE.BoxGeometry(w, Math.hypot(y1 - y0, zb - za) * 1.06, 0.014), m = mesh(g, X.black, sp, 0, (y0 + y1) / 2, (za + zb) / 2); m.rotation.x = Math.atan2(zb - za, y1 - y0); if (i % 2) for (const s of [1, -1]) S(sp, s * w * 0.4, (y0 + y1) / 2, (za + zb) / 2 + 0.01, 0.0075); } }
    /* ---- belt and loincloth ---- */
    const hp = J.hips, pw = d.pw, pd = d.pd;
    { const b = mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.075, 34, 1, true), X.black, hp, 0, 0.065, 0); b.scale.set(pw, 1, pd * 1.12); for (const y of [0.03, 0.1]) ring(hp, X.blackD, 1, 0.03, 0, y, 0).scale.set(pw * 0.57, pd * 0.64, 0.25); for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * TAU; S(hp, Math.sin(a) * pw * 0.585, 0.065, Math.cos(a) * pd * 0.655, 0.01); } }
    { const sk = mesh(new THREE.CylinderGeometry(0.57, 0.7, 0.19, 34, 1, true), X.blackD, hp, 0, -0.055, 0); sk.scale.set(pw, 1, pd * 1.12); for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * TAU; S(hp, Math.sin(a) * pw * 0.69, -0.128, Math.cos(a) * pd * 0.775, 0.008); } }
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', el = J['el' + k], hand = J['hand' + k], fa = d.fa, fr = d.fr, kn = J['knee' + k], shn = d.shin, sr = d.sr;
      // leather cuffs
      mesh(new THREE.CylinderGeometry(fr * 1.5, fr * 1.24, fa * 0.34, 22), X.black, el, 0, -fa * 0.78, 0);
      for (const y of [0.62, 0.94]) { const R0 = fr * (y < 0.8 ? 1.52 : 1.28); ring(el, X.blackD, R0, 0.008, 0, -fa * y, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; S(el, Math.sin(a) * (R0 + 0.006), -fa * y, Math.cos(a) * (R0 + 0.006), 0.0075); } }
      // gold claw rings over the knuckles
      for (let i = 0; i < 4; i++) { const o = mesh(new THREE.OctahedronGeometry(0.0095, 0), X.gold, hand, s * 0.028, -0.08 - (i === 1 || i === 2 ? 0.006 : 0), 0.027 - i * 0.018); o.scale.set(0.8, 1.9, 0.9); }
      // knee caps and studded boots
      { const kp = E(kn, X.black, 0, 0.005, sr * 0.95, sr * 0.62, sr * 0.95, sr * 0.45); void kp; S(kn, 0, 0.01, sr * 1.42, 0.011); }
      mesh(new THREE.CylinderGeometry(sr * 1.44, sr * 1.12, shn * 0.56, 22), X.black, kn, 0, -shn * 0.7, -0.004);
      ring(kn, X.blackD, sr * 1.47, 0.011, 0, -shn * 0.43, -0.004);
      for (let i = 0; i < 5; i++) for (const q of [1, -1]) S(kn, q * 0.018, -shn * (0.5 + i * 0.09), sr * (1.42 - i * 0.055), 0.0085);
      for (let i = 0; i < 4; i++) S(J['foot' + k], (i - 1.5) * 0.022, 0.004, 0.1 - Math.abs(i - 1.5) * 0.012, 0.0075);
    }
    Buff.still(hum.root); weldStand(hum.root);
    return { root: hum.root, hum, j: J, M: X.M, kit: 'ws', kind: 'ws', side: 1, idle(t, dt) { WSM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 idle · 1 punch · 2 reaching grab · 3 pulling a disc out · 4 pocketing it · 5 pushing a disc in · 6 spitting · 7 a disc into my own head · 8 rush */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    const s = m.side || 1, mir = P => Pose3.mir(P, s);
    const legs = { hipL: [-0.2, 0, 0.05], kneeL: [0.38], hipR: [-0.04, 0, -0.06], kneeR: [0.22] };
    let P, rate = 16;
    switch (act) {
      case 1: case 8: P = mir({ spine: [0.14, -0.3, 0], head: [-0.05, 0.24, 0], shR: [-1.6, 0, 0.12], elR: [-0.05], shL: [-0.8, 0, -0.3], elL: [-1.6], hipL: [-0.4], kneeL: [0.5], hipR: [0.14], kneeR: [0.25] }); rate = act === 8 ? 34 : 24; break;
      case 2: P = Object.assign({ spine: [0.3, -0.15, 0], head: [-0.1, 0.1, 0], shR: [-1.65, 0, 0.05], elR: [-0.1], handR: [0.2, 0, 0], shL: [-0.5, 0, -0.3], elL: [-1.1] }, legs); rate = 26; break;
      case 3: P = Object.assign({ spine: [0.05, -0.1, 0], head: [-0.05, 0.1, 0], shR: [-1.45 + Math.sin(t * 6) * 0.03, 0, 0.1], elR: [-0.9], handR: [0.4, 0, 0], shL: [-1.2, 0, -0.1], elL: [-0.4] }, legs); rate = 5; break;
      case 4: P = Object.assign({ spine: [0.05, 0.25, 0], head: [0.1, 0, 0], shR: [0.15, 0, -0.25], elR: [-0.9], shL: [-1.2, 0, -0.1], elL: [-0.4] }, legs); rate = 14; break;
      case 5: P = Object.assign({ spine: [0.25, -0.2, 0], head: [-0.05, 0.15, 0], shR: [-1.6, 0, 0.1], elR: [-0.15], handR: [-0.3, 0, 0], shL: [-1.2, 0, -0.1], elL: [-0.4] }, legs); rate = 12; break;
      case 6: P = Object.assign({ spine: [0.42, 0, 0], neck: [0.2, 0, 0], head: [-0.45, 0, 0], shL: [0.3, 0, 0.5], elL: [-0.6], shR: [0.3, 0, -0.5], elR: [-0.6] }, legs); rate = 22; break;
      case 7: P = Object.assign({ spine: [0.12, 0, 0], head: [0.1, 0, 0], shR: [-1.5, 0, 0.12], elR: [-0.3], handR: [-0.2, 0, 0], shL: [-0.35, 0, -0.3], elL: [-0.9] }, legs); rate = 14; break;
      default: P = Object.assign({ spine: [0.03, 0, 0], head: [0.06, 0, 0], shL: [-0.3, 0, 0.35], elL: [-1.1, -0.2, 0], shR: [-0.45, 0, -0.32], elR: [-1.3, 0.25, 0] }, legs);
    }
    Pose3.apply(m, P, dt, rate, act === 0, t);
  }
};

/* ---------------- moves you can borrow with 4 (one per Stand) ---------------- */
const BORROW = {
  kq: { name: 'Bomb Touch', start() { const xs = G3.cone(3, 0.5).slice(0, 3); for (const x of xs) KQ.touch(G3.isP(x) ? 'p' : 'e', G3.isP(x) ? x.rp : x, G3.chest(x)); if (xs.length) FX.text(G3.head(xs[0]).add(V3(0, 0.4, 0)), 'BOMB', '#ff7ccb', 0.3, 0.8); return { t: 0, act: 1 }; }, tick(s, dt) { s.t += dt; if (s.t > 0.8 && !s.b) { s.b = true; KQ.detonate(); } return s.t > 0.9; } },
  sp: { name: 'ORA Rush', start() { return { t: 0, n: 0, act: 8 }; }, tick(s, dt) { s.t += dt; while (s.n < 12 && s.t > s.n * 0.075) { s.n++; WSK.side = -WSK.side; for (const x of G3.cone(3, 0.55).slice(0, 2)) { G3.hurt(x, s.n === 12 ? 22 : 6, s.n === 12 ? { dir: StandCtl.fwd(), force: 12, stun: 0.5 } : { stun: 0.4 }); Sfx.punch(x.pos); } } return s.t > 1.0; } },
  tw: { name: 'Time Stop', start() { if (typeof TS === 'undefined' || !TS.canCast()) { UI.toast('Time won\'t stop here.', 'red', 1500); return null; } TS.start('me', 3); if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'ts', s: 1, d: 3 }); return { t: 0, act: 0 }; }, tick(s, dt) { s.t += dt; return s.t > 0.3; } },
  hustle: { name: 'Chokehold', start() { const x = G3.cone(3, 0.5)[0]; if (!x) return { t: 9 }; G3.drain(x, 20, 1.2); return { t: 0, x, act: 2 }; }, tick(s, dt) { s.t += dt; const x = s.x; if (!x || x.dead) return true; const p = G3.front(2.0); p.y += 0.5; if (s.t < 1.2) { G3.hold(x, p, G3.faceMe(p), 1.6); return false; } const f = StandCtl.fwd(); G3.release(x, { kb: V3(f.x * 12, 5, f.z * 12) }); return true; } },
  bigmouth: { name: 'Throat Lunge', start() { return { t: 0, dir: StandCtl.fwd(), hit: false, act: 1 }; }, pre(s) { if (s.t < 0.22) { Player.vel.x = s.dir.x * 20; Player.vel.z = s.dir.z * 20; } }, tick(s, dt) { s.t += dt; if (!s.hit) { const x = G3.cone(2.2, 0.5)[0]; if (x) { s.hit = true; G3.hurt(x, 15, { stun: 0.6 }); if (G3.isP(x)) PT.apply(x, 'bleed', {}); else if (!x.remote) SX.run(x, 'bleed', { d: [s.dir.x, s.dir.z] }); Sfx.punch(x.pos); } } return s.t > 0.35; } },
  nr: { name: 'Downpour', start() { const x = G3.cone(14, 0.75)[0]; if (!x) return { t: 9 }; if (!G3.isP(x) && !x.remote) { SX.run(x, 'wet', { n: 1.5 }); SX.run(x, 'wet', { n: 1.5 }); SX.run(x, 'rain', {}); } else G3.hurt(x, 45, { stun: 1.5 }); for (let i = 0; i < 30; i++) FX.particles(x.pos.clone().add(V3(rand(-0.5, 0.5), 3.2, rand(-0.5, 0.5))), 1, FX.geo.drop, FX.mat('#aee9ff'), 0.4, 0.4, 14); return { t: 0, act: 2 }; }, tick(s, dt) { s.t += dt; return s.t > 0.4; } },
  matte: { name: 'Four-Arm Barrage', start() { return { t: 0, n: 0, act: 8 }; }, tick(s, dt) { s.t += dt; while (s.n < 8 && s.t > s.n * 0.07) { s.n++; WSK.side = -WSK.side; for (const x of G3.cone(3, 0.55).slice(0, 2)) { G3.hurt(x, s.n === 8 ? 16 : 6, s.n === 8 ? { dir: StandCtl.fwd(), force: 9, stun: 0.6 } : { stun: 0.4 }); Sfx.punch(x.pos); } } return s.t > 0.65; } },
  smooth: { name: 'Operator Dash', start() { return { t: 0, dir: StandCtl.fwd(), hit: new Set(), act: 0 }; }, pre(s) { if (s.t < 0.3) { Player.vel.x = s.dir.x * 22; Player.vel.z = s.dir.z * 22; } }, tick(s, dt) { s.t += dt; for (const x of G3.near(Player.pos, 1.6)) if (!s.hit.has(x)) { s.hit.add(x); G3.hurt(x, 12, { stun: 1.2 }); Sfx.punch(x.pos); } return s.t > 0.4; } },
  hp: { name: 'Hermit\'s Grasp', start() { const R0 = G3.ray(16, 0.7), x = R0.x; if (!x) return { t: 9 }; const p = G3.front(1.5); G3.put(x, p, G3.faceMe(p)); G3.stun(x, 1); G3.hurt(x, 6, { stun: 1 }); const v = new Vine(R.scene, { r: 0.014 }); return { t: 0, v, x, act: 2 }; }, tick(s, dt) { s.t += dt; if (s.v && !s.x.dead) s.v.rope(G3.hand(1), G3.chest(s.x), s.t, 1, { sag: 0.02 }); if (s.t > 0.35) { if (s.v) s.v.dispose(); return true; } return false; } },
  hand: { name: 'Erasure', start() { HDK.swipe(false); return { t: 0, act: 1 }; }, tick(s, dt) { s.t += dt; return s.t > 0.3; } },
  hand2: null
};

/* ---------------- the kit ---------------- */
const WSK = {
  act: 0, actT: 0, side: 1, mv: null, bor: null, last: null, chain: 0, chainT: 9,
  keys: [['M1', 'Punch'], ['1', 'This is for Heaven'], ['2', 'DIO was right'], ['3', 'Acid spit'], ['4', 'Let\'s see what\'s in store'], ['R', 'Return']],
  ckeys: [],
  reset() { if (this.mv && this.mv.x) G3.release(this.mv.x); if (this.mv && this.mv.disc) Disc.drop(this.mv.disc); this.mv = null; this.act = 0; this.actT = 0; if (this.bor && this.bor.run && this.bor.run.v) this.bor.run.v.dispose(); if (this.bor) this.bor.run = null; },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const B = this.bor;
    return [
      ['M1', 'Punch', cd.wsm, 0.42],
      ['1', 'This is for Heaven', cd.wsh, 14],
      ['2', 'DIO was right', cd.wsd, 25],
      ['3', 'Acid spit', cd.wsa, 7],
      ['4', B && B.id ? `${B.name} (${(STANDS[B.id] || {}).name || B.id}) · ${Math.max(0, (B.until - performance.now()) / 1000).toFixed(0)}s` : 'Let\'s see what\'s in store', B && B.id ? 0 : cd.wss, 30]];
  },
  busy() { return !!(this.mv || (this.bor && this.bor.run)); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.wsm || 0) <= 0 && !this.busy()) this.punch();
    if (Input.pressed('Ability1')) { if (!this.busy() && (cd.wsh || 0) <= 0) this.startGrab('heaven'); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.wsd || 0) <= 0) this.startGrab('dio'); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (!this.busy() && (cd.wsa || 0) <= 0) this.spit(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) {
      if (this.busy()) Sfx.deny();
      else if (this.bor && this.bor.id) this.useBorrowed();
      else if ((cd.wss || 0) <= 0) this.startStore();
      else Sfx.deny();
    }
  },
  tick(dt) {
    if (this.chainT < 9) this.chainT += dt;
    const M = this.mv;
    if (M) { M.t += dt; if (M.k === 'heaven' || M.k === 'dio') this.tickGrab(M, dt); else if (M.k === 'store') this.tickStore(M, dt); }
    const B = this.bor;
    if (B && B.run) { const def = BORROW[B.id]; let done = true; try { done = def.tick(B.run, dt); } catch (e) { console.warn('borrow', e); } if (done) { this.bor = null; StandCtl.cd.wss = 30; } }
    if (B && !B.run && B.id && performance.now() > B.until) { this.bor = null; StandCtl.cd.wss = 12; UI.toast('The borrowed disc slid back out.', '', 1600); }
    StandCtl.act = M ? M.act || 0 : B && B.run ? B.run.act || 0 : this.actT > 0 ? this.act : 0;
  },
  preMove() { const B = this.bor; if (B && B.run) { const d = BORROW[B.id]; if (d.pre) d.pre(B.run); } },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (!StandCtl.summoned && (this.mv || (this.bor && this.bor.run))) this.reset();
    if (this.acid) this.tickAcid(dt);
  },
  casing() { },
  onDamage(d) { return d; },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), act = S.act;
    if (act === 7) {
      // turned round, right in front of you, to push the disc in
      const p = Player.pos.clone().addScaledVector(f, 0.95); p.y += 0.05;
      m.root.position.lerp(p, 1 - Math.exp(-20 * dt)); m.root.rotation.y = Math.atan2(-f.x, -f.z); m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
      return;
    }
    if (standFrontAct('ws', act)) {
      const FS = standFrontSpot(Player.pos, f);
      m.root.position.lerp(FS.p, 1 - Math.exp(-24 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6));
      return;
    }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; WSM.pose(m, act, t, dt); },
  punch() {
    if (this.chainT > 0.7) this.chain = 0;
    this.chain = (this.chain + 1) % 3; this.chainT = 0;
    const fin = this.chain === 0;
    StandCtl.cd.wsm = fin ? 0.6 : 0.38; this.act = 1; this.actT = 0.24; this.side = -this.side;
    Sfx.noise({ type: 'bandpass', freq: 720, sweep: 220, q: 1, gain: 0.28, dur: 0.12 });
    const f = StandCtl.fwd(), hits = G3.cone(3.2, 0.55);
    for (const x of hits.slice(0, 3)) { G3.hurt(x, fin ? 28 : 20, { stun: 0.35, dir: f, force: fin ? 7 : 4 }); Sfx.punch(x.pos); FX.particles(G3.chest(x), 5, FX.geo.spark, FX.mat('#e8eaee', true), 3, 0.2, 4); }
    if (hits.length) Player.kick -= 0.016;
    StandCtl.noise();
  },
  /* ---- 1 and 2: the grab, and the discs ---- */
  startGrab(k) {
    const x = G3.cone(3.2, 0.5)[0];
    StandCtl.noise(); Sfx.whoosh();
    if (!x) { StandCtl.cd[k === 'heaven' ? 'wsh' : 'wsd'] = 2.5; this.act = 2; this.actT = 0.35; return; }
    StandCtl.cd[k === 'heaven' ? 'wsh' : 'wsd'] = k === 'heaven' ? 14 : 25;
    this.mv = { k, t: 0, x, from: x.pos.clone(), stage: 0 };
    if (k === 'heaven') { if (G3.isP(x)) { GreyEyes.add(x.rp.hum, 6); } else GreyEyes.add(x.hum, 12); }
  },
  /* who they are, for the discs and for 4 */
  standOf(x) { if (!G3.isP(x)) return null; const X = x.rp.X || {}; return typeof X.es === 'string' && STANDS[X.es] && X.es !== 'ws' ? X.es : (x.rp._sk || '').split('|')[0] || null; },
  tickGrab(M, dt) {
    const x = M.x, t = M.t;
    if (x.dead) { if (M.disc) Disc.drop(M.disc); this.mv = null; return; }
    const p = G3.front(2.05), f = StandCtl.fwd();
    G3.hold(x, p, G3.faceMe(p), 2.6, 'choke');
    const head = G3.head(x), toMe = V3(Player.pos.x - x.pos.x, 0, Player.pos.z - x.pos.z).normalize();
    if (t < 0.22) { M.act = 2; return; }
    if (M.stage === 0) {
      M.stage = 1; Sfx.punch(x.pos);
      const label = M.k === 'heaven' ? 'MEMORIES' : 'STAND', sid = M.k === 'dio' ? this.standOf(x) : null;
      M.disc = Disc.slide(head, toMe, label, sid, 1, 0.7);
      this.netDisc(head, toMe, label, sid, 1);
    }
    if (M.k === 'heaven') {
      M.act = 3;
      if (t > 1.0 && M.stage === 1) { M.stage = 2; this.heaven(x); }
      if (t > 1.15) { this.stash(M.disc); M.disc = null; G3.release(x, { stun: 0.6 }); this.mv = null; }
      return;
    }
    // DIO was right: out, into the pocket, a dud in
    if (t < 0.95) { M.act = 3; return; }
    if (t < 1.3) { M.act = 4; if (M.stage === 1) { M.stage = 2; this.stash(M.disc); M.disc = null; } return; }
    if (t < 1.9) { M.act = 5; if (M.stage === 2) { M.stage = 3; Disc.slide(head, toMe, '?', null, -1, 0.5); this.netDisc(head, toMe, '?', null, -1); } return; }
    this.dio(x); G3.release(x, { stun: 0.8 }); this.mv = null;
  },
  /* the disc goes to White Snake's hand, then into its pocket */
  stash(d) {
    if (!d) return;
    const m = StandCtl.model, from = d.position.clone();
    const fx = FX.list.find(e => e.obj === d); if (fx) fx.life = 0;
    const d2 = d.clone(); d2.userData = d.userData; R.scene.add(d2);
    if (d.parent) d.parent.remove(d);
    FX.add(d2, 0.35, (e) => { const k = smooth(e.t / e.life), to = m && m.j ? m.j.handR.getWorldPosition(V3()) : Player.pos.clone().add(V3(0, 1.2, 0)); e.obj.position.copy(from).lerp(to, k); e.obj.scale.setScalar(1 - k * 0.6); if (e.t > e.life * 0.95) Disc.drop(e.obj); }).keepGeo = true;
  },
  heaven(x) {
    G3.hurt(x, 18, { stun: 0.6 });
    if (G3.isP(x)) { Coop.emit('fx', { k: 'wsm', to: x.peer, d: 5 }); this.last = { id: this.standOf(x), at: performance.now() }; }
    else {
      WS.forget(x, 60);
      FX.text(G3.head(x).add(V3(0, 0.45, 0)), 'WHO AM I CHASING?', '#c9ccd2', 0.26, 1.3);
    }
    Sfx.tone({ freq: 500, to: 180, type: 'sine', gain: 0.07, dur: 0.5 });
  },
  dio(x) {
    if (G3.isP(x)) { Coop.emit('fx', { k: 'wsd', to: x.peer, d: 10 }); this.last = { id: this.standOf(x), at: performance.now() }; G3.hurt(x, 8, { stun: 0.8 }); }
    else { G3.hurt(x, 15, { stun: 2.5 }); G3.stun(x, 2.5); FX.text(G3.head(x).add(V3(0, 0.45, 0)), '...?', '#c9ccd2', 0.3, 1.2); }
  },
  netDisc(head, f, l, s, dir) { if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'wsdc', p: [+head.x.toFixed(2), +head.y.toFixed(2), +head.z.toFixed(2)], f: [+f.x.toFixed(2), +f.z.toFixed(2)], l, s: s || '', d: dir }); },
  /* ---- 3: acid ---- */
  spit() {
    StandCtl.cd.wsa = 7; this.act = 6; this.actT = 0.45; StandCtl.noise();
    const m = StandCtl.model, eye = R.camera.position.clone(), fw = Player.forward();
    const from = m && m.j ? m.j.head.getWorldPosition(V3()).addScaledVector(fw, 0.2) : eye.clone().addScaledVector(fw, 0.6);
    const R0 = G3.ray(30, 0.9), aim = R0.x ? G3.chest(R0.x) : R0.point, T = aim.distanceTo(from) / 24, v = aim.clone().sub(from).normalize().multiplyScalar(24); v.y += 9 * T / 2;
    const g = new THREE.Mesh(Perf.unit.sphere, new THREE.MeshStandardMaterial({ color: '#b45cff', emissive: '#7a1fd0', emissiveIntensity: 0.7, transparent: true, opacity: 0.85, roughness: 0.2 }));
    g.scale.set(0.08, 0.08, 0.12); g.position.copy(from); R.scene.add(g);
    (this.acid || (this.acid = { shots: [], pools: [], coats: [] })).shots.push({ g, v, t: 0 });
    Sfx.noise({ type: 'bandpass', freq: 900, sweep: -500, q: 0.6, gain: 0.3, dur: 0.18 });
  },
  tickAcid(dt) {
    const A = this.acid, all = G3.all();
    for (let i = A.shots.length - 1; i >= 0; i--) {
      const s = A.shots[i], prev = s.g.position.clone(); s.t += dt; s.v.y -= 9 * dt;
      const step = s.v.clone().multiplyScalar(dt), L = step.length(), dir = step.clone().normalize();
      const w = G3.wall(prev, dir, L + 0.05);
      s.g.position.addScaledVector(dir, Math.min(L, w)); s.g.lookAt(s.g.position.clone().add(dir));
      if (Math.random() < 0.6) FX.particles(s.g.position.clone(), 1, FX.geo.drop, FX.mat('#b45cff'), 0.3, 0.3, 6);
      let hit = null; for (const x of all) if (G3.chest(x).distanceTo(s.g.position) < 0.55) { hit = x; break; }
      const fy = floorUnder(s.g.position.clone().add(V3(0, 0.3, 0)));
      if (hit) { this.coat(hit); }
      else if (w < L || s.g.position.y < fy + 0.05 || s.t > 2.5) { const p = s.g.position.clone(); p.y = floorUnder(p.clone().add(V3(0, 0.5, 0))); this.pool(p, true); }
      else continue;
      R.scene.remove(s.g); s.g.material.dispose(); A.shots.splice(i, 1);
    }
    for (let i = A.coats.length - 1; i >= 0; i--) {
      const c = A.coats[i]; c.t += dt;
      if (c.t > 1.6 || c.x.dead) { R.scene.remove(c.m); c.m.material.dispose(); A.coats.splice(i, 1); continue; }
      c.m.position.copy(c.x.pos).add(V3(0, 0.9, 0)); c.m.material.opacity = 0.35 * (1 - c.t / 1.6) + 0.1;
      if (Math.random() < dt * 14) FX.particles(c.x.pos.clone().add(V3(rand(-0.25, 0.25), rand(0.3, 1.6), rand(-0.25, 0.25))), 1, FX.geo.drop, FX.mat('#b45cff'), 0.2, 0.4, 9.8);
    }
    for (let i = A.pools.length - 1; i >= 0; i--) {
      const P = A.pools[i]; P.t += dt;
      const k = P.t < 0.3 ? P.t / 0.3 : P.t > 9 ? Math.max(0, (10 - P.t)) : 1;
      P.m.scale.setScalar(Math.max(0.01, k)); P.m.material.opacity = 0.6 * k;
      if (Math.random() < dt * 3) FX.particles(P.p.clone().add(V3(rand(-1.2, 1.2), 0.05, rand(-1.2, 1.2))), 1, FX.geo.drop, FX.mat('#d59cff'), 0.4, 0.4, -1);
      if (P.mine && (P.tickT = (P.tickT || 0) + dt) > 0.5) {
        P.tickT = 0;
        for (const x of all) if (Math.hypot(x.pos.x - P.p.x, x.pos.z - P.p.z) < 1.5 && Math.abs(x.pos.y - P.p.y) < 0.8) { G3.hurt(x, 3); if (G3.isP(x)) Coop.emit('fx', { k: 'wsa', to: x.peer, d: 0.6 }); }
      }
      if (P.t > 10) { R.scene.remove(P.m); P.m.material.dispose(); A.pools.splice(i, 1); }
    }
    if (!A.shots.length && !A.coats.length && !A.pools.length) this.acid = null;
  },
  coat(x) {
    G3.hurt(x, 6, { stun: 0.4 }); G3.drain(x, 28, 1.4);
    const m = new THREE.Mesh(capsule(0.36, 1.1), new THREE.MeshStandardMaterial({ color: '#b45cff', emissive: '#6a1ab8', emissiveIntensity: 0.5, transparent: true, opacity: 0.4, depthWrite: false, roughness: 0.15 }));
    R.scene.add(m); (this.acid || (this.acid = { shots: [], pools: [], coats: [] })).coats.push({ x, m, t: 0 });
    if (G3.isP(x)) Coop.emit('fx', { k: 'wsa', to: x.peer, d: 1.6 });
    Sfx.noise({ type: 'lowpass', freq: 600, gain: 0.3, dur: 0.3 });
    FX.text(G3.head(x).add(V3(0, 0.4, 0)), 'ACID', '#d59cff', 0.28, 0.7);
  },
  pool(p, mine) {
    Perf.init();
    const m = new THREE.Mesh(new THREE.CircleGeometry(1.5, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#a24dff', emissive: '#5a1aa0', emissiveIntensity: 0.6, transparent: true, opacity: 0.6, depthWrite: false, roughness: 0.1, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.copy(p).add(V3(0, 0.03, 0)); m.renderOrder = 2; R.scene.add(m);
    (this.acid || (this.acid = { shots: [], pools: [], coats: [] })).pools.push({ p: p.clone(), m, t: 0, mine });
    if (mine) { Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.25, dur: 0.25 }); if (typeof Coop !== 'undefined' && Coop.live()) Coop.emit('fx', { k: 'wsp', p: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)] }); }
  },
  /* ---- 4: a disc in my own head ---- */
  startStore() {
    this.mv = { k: 'store', t: 0, act: 7 };
    StandCtl.noise();
    const L = this.last && performance.now() - this.last.at < 30000 && this.last.id && BORROW[this.last.id] ? this.last.id : null;
    const ids = Object.keys(BORROW).filter(k => BORROW[k] && k !== 'ws');
    this.mv.pick = L || pick(ids);
  },
  tickStore(M, dt) {
    M.act = 7;
    const m = StandCtl.model;
    if (!M.disc && M.t > 0.15) { M.disc = Disc.make('STAND', M.pick); R.scene.add(M.disc); }
    if (M.disc) {
      const hand = m && m.j ? m.j.handR.getWorldPosition(V3()) : Player.pos.clone().add(V3(0, 1.4, 0)), cam = R.camera.position.clone().addScaledVector(Player.forward(), 0.12);
      const k = smooth(clamp((M.t - 0.3) / 0.35, 0, 1));
      M.disc.position.copy(hand).lerp(cam, k); M.disc.lookAt(R.camera.position); M.disc.rotateY(Math.PI / 2 * k);
    }
    if (M.t > 0.7) {
      if (M.disc) Disc.drop(M.disc);
      const id = M.pick, d = BORROW[id];
      this.bor = { id, name: d.name, until: performance.now() + 30000, run: null };
      this.mv = null;
      const fl = h('div', { class: 'ws-flash' }); document.body.append(fl); setTimeout(() => fl.remove(), 500);
      Sfx.tone({ freq: 200, to: 1200, type: 'triangle', gain: 0.07, dur: 0.3 });
      UI.toast(`Disc in: ${d.name} (${(STANDS[id] || {}).name || id}). Press 4 to use it.`, 'gold', 2600);
      StandCtl.cd.wss = 0;
    }
  },
  useBorrowed() {
    const B = this.bor, d = BORROW[B.id]; let s = null;
    try { s = d.start(); } catch (e) { console.warn('borrow', e); }
    if (!s) { return; }
    B.run = s; StandCtl.noise();
    FX.text(Player.pos.clone().add(V3(0, 2.1, 0)).addScaledVector(StandCtl.fwd(), 1.4), d.name.toUpperCase(), '#e8eaee', 0.32, 0.9);
  },
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm || !vm.R) return;
    const P = Player, t = S.t, intro = clamp(t * 4, 0, 1);
    for (const [a, s] of [[vm.R, 1], [vm.L, -1]]) armSet(a, P.sway.x, Math.sin(t * 2.2 + s) * 0.01 - P.sway.y - (1 - intro) * 0.4, 0);
  }
};

/* ---------------- people who lost their memories ---------------- */
const WS = {
  forget(e, sec) {
    e.memless = sec;
    if (e._mu) return; e._mu = true;
    const base = e.update;
    e.update = function (dt, targets) {
      if (!(this.memless > 0)) return base.call(this, dt, targets);
      this.memless -= dt;
      const T = (targets || []).map(t => Object.assign({}, t, { alive: false }));
      const W = typeof Wanted !== 'undefined' ? Wanted : null, isCop = typeof Cop !== 'undefined' && this instanceof Cop, s = W ? W.stars : 0;
      if (W && isCop) W.stars = 0;
      try { return base.call(this, dt, T); } finally { if (W && isCop) W.stars = s; }
    };
    if (e.alert) e.alert = false;
    if (e.ps === 'brawl' || e.ps === 'flee' || e.ps === 'panic') { try { e.set && e.set('walk'); } catch (er) { } }
  }
};

/* ---------------- plug White Snake in ---------------- */
Object.assign(KITS, { ws: WSK, dud: DUDK });
{
  const _ms = makeStand;
  makeStand = function (standId, skinId) {
    if (standId === 'dud') { const g = new THREE.Group(); return { root: g, kit: 'dud', kind: 'dud', idle() { } }; }
    const f = STANDS[standId] && STANDS[standId].feat; if (f === 'ws9') return WSM.model(standId, skinId); return _ms(standId, skinId);
  };
  const _vm = buildStandArmsVM;
  buildStandArmsVM = function (standId, skinId) { if (standId === 'dud') return SF.ownArms(SF.skinHex(), PLAYER_OUTFIT.shirt, { grip: false }); return _vm(standId, skinId); };
  const _clear = SK.clear;
  SK.clear = function () { WSK.reset(); return _clear.call(this); };
  const _des = StandCtl.desummon;
  StandCtl.desummon = function (silent) { if (this.summoned && this.id === 'ws') WSK.reset(); return _des.call(this, silent); };
  // the dud stays in until it's over, whatever you equip
  const su0 = StandCtl.setup;
  StandCtl.setup = function () { const r = su0.apply(this, arguments); if (Dud.on && STANDS.dud) { this.id = 'dud'; this.skin = null; } return r; };
  const _tag = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'ws' && WSK.bor && WSK.bor.id) s = `DISC IN: ${WSK.bor.name.toUpperCase()} · 4`;
    else if (Dud.on) s = `NOT YOUR STAND · ${Math.max(0, (Dud.until - performance.now()) / 1000).toFixed(0)}s`;
    if (!s) return _tag.call(this);
    const el = this.ui().tag;
    if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  // inverted controls
  const ih0 = Input.held;
  Input.held = function (k) {
    if (WSMe.inverted()) { const sw = { KeyW: 'KeyS', KeyS: 'KeyW', KeyA: 'KeyD', KeyD: 'KeyA' }[k]; if (sw) return ih0.call(this, sw); }
    return ih0.apply(this, arguments);
  };
  const pu0 = Player.update;
  Player.update = function (dt) {
    if (!WSMe.inverted()) return pu0.apply(this, arguments);
    const m = Input.mouse; m.dx = -m.dx; m.dy = -m.dy;
    try { return pu0.apply(this, arguments); } finally { m.dx = -m.dx; m.dy = -m.dy; }
  };
  // messages
  const fx0 = Coop.onFx;
  Coop.onFx = function (m) {
    const d = (m && m.data) || {};
    if (d.k === 'wsm' || d.k === 'wsd' || d.k === 'wsa' || d.k === 'wsp' || d.k === 'wsdc') {
      if (m.sameTab || !this.live()) return;
      const me = d.to === this.me();
      if (d.k === 'wsm') { if (me) { WSMe.memories(clamp(+d.d || 5, 1, 8)); if (StandCtl.summoned && WSK.reset) { } } else { const rp = this.remotes.get(d.to); if (rp) GreyEyes.add(rp.hum, 6); } }
      else if (d.k === 'wsd') { if (me && !Dud.on && StandCtl.id) Dud.start(clamp(+d.d || 10, 3, 15)); }
      else if (d.k === 'wsa') { if (me) WSMe.acid(clamp(+d.d || 1, 0.2, 3)); }
      else if (d.k === 'wsp' && Array.isArray(d.p) && d.p.length === 3 && d.p.every(Number.isFinite)) { const p = V3(d.p[0], d.p[1], d.p[2]); if (p.distanceTo(Player.pos) < 120) WSK.pool(p, false); if (!WSK.acid) { } }
      else if (d.k === 'wsdc' && Array.isArray(d.p) && d.p.length === 3 && d.p.every(Number.isFinite) && Array.isArray(d.f)) {
        const p = V3(d.p[0], d.p[1], d.p[2]); if (p.distanceTo(Player.pos) > 80) return;
        const f = V3(+d.f[0] || 0, 0, +d.f[1] || 1).normalize(), l = String(d.l || '').slice(0, 10), sid = typeof d.s === 'string' && STANDS[d.s] ? d.s : null;
        const disc = Disc.slide(p, f, l, sid, d.d < 0 ? -1 : 1, d.d < 0 ? 0.5 : 0.7);
        setTimeout(() => Disc.drop(disc), 1300);
      }
      return;
    }
    return fx0.apply(this, arguments);
  };
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try { GreyEyes.tick(); WSMe.tick(); Dud.tick(); if (WSK.acid && !(StandCtl.id === 'ws' && StandCtl.summoned)) WSK.tickAcid(dt); } catch (e) { console.warn('ws', e); }
    return r;
  };
  const sw0 = Game.setWorld;
  Game.setWorld = function () {
    if (WSK.acid) { for (const s of WSK.acid.shots) R.scene.remove(s.g); WSK.acid = null; }
    WSMe.clear(); if (Dud.on) { Dud.on = false; delete STANDS.dud; }
    return sw0.apply(this, arguments);
  };
  const css = document.createElement('style');
  css.textContent = `.ws-acid{position:fixed;inset:0;z-index:9;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(170,80,255,.15) 30%,rgba(120,30,200,.7) 100%)}
.ws-flash{position:fixed;inset:0;z-index:31;pointer-events:none;background:#f4f6ff;animation:wsfl .5s ease-out forwards}@keyframes wsfl{from{opacity:.9}to{opacity:0}}`;
  document.head.append(css);
}
