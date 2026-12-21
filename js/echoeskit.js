'use strict';
/* =====================================================================
   echoeskit.js: what Echoes does (the bodies are in echoes.js).
     ACT1  writes sound words onto people and things and makes them boom.
           A word on another player is a line between you: over voice
           chat you hear each other inside your heads, from anywhere, with
           an echo. Say a word into your mic and it booms from the mark.
     ACT2  shoots one living sound effect at a time from its tail; whoever
           touches it gets what it says. Shout the word to fire it.
     ACT3  3 FREEZE: makes one person or car impossibly heavy. Say
           "three freeze" to cast it.
   Q swaps between every ACT you have grown (Loca grows the next one).
   ===================================================================== */
const EC_WORDS1 = ['BOOM', 'BANG', 'RING', 'SIREN', 'WOOF', 'HEY', 'BELIEVE IN ME'];
const EC_WORDS2 = ['BOING', 'BOOM', 'SIZZLE', 'WHOOSH'];
const EC_COL = { BOOM: '#ffd34a', BANG: '#ff5a4a', RING: '#7ee8ff', SIREN: '#ff6fd0', WOOF: '#d9a066', HEY: '#b6ff6a', 'BELIEVE IN ME': '#ff9ccd', BOING: '#ff8fe0', SIZZLE: '#ff7a2e', WHOOSH: '#9fe6ff', FREEZE: '#8dff9a' };
const ecCol = w => EC_COL[w] || '#d8ff6a';
const ecOkWord = w => typeof w === 'string' && (EC_WORDS1.includes(w) || EC_WORDS2.includes(w) || /^[A-Z]{2,12}$/.test(w));
const _ecV = new THREE.Vector3(), _ecZ = new THREE.Vector3(0, 0, 1);

/* ======================= words you can see ======================= */
const ECT = {
  C: new Map(),
  tex(word, fill) {
    const key = word + fill; if (this.C.has(key)) return this.C.get(key);
    const t = Tex.make(512, 176, (g, w, h) => {
      g.clearRect(0, 0, w, h); let fs = 132; const F = s => `italic 900 ${s}px 'Arial Black', Impact, Arial, sans-serif`; g.font = F(fs);
      while (g.measureText(word).width > w - 50 && fs > 40) { fs -= 6; g.font = F(fs); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = fs * 0.2; g.strokeStyle = '#0d2412'; g.strokeText(word, w / 2, h / 2 + 4);
      const gr = g.createLinearGradient(0, h * 0.2, 0, h * 0.85); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.32, fill); gr.addColorStop(1, SF.mix(fill, '#000000', 0.3)); g.fillStyle = gr; g.fillText(word, w / 2, h / 2 + 4);
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.strokeText(word, w / 2 - 2, h / 2 + 1);
    }, { repeat: false });
    this.C.set(key, t); if (this.C.size > 40) this.C.delete(this.C.keys().next().value); return t;
  },
  /* flat on a wall or the floor, facing out along n */
  decal(word, p, n, size) {
    const m = new THREE.Mesh(this._pg || (this._pg = new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: this.tex(word, ecCol(word)), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide }));
    m.scale.set(size * 2.9, size, 1); m.position.copy(p).addScaledVector(n, 0.03);
    if (n.y > 0.7) { const f = Player.forward(); f.y = 0; if (f.lengthSq() < 1e-4) f.set(0, 0, -1); f.normalize(); m.rotation.set(-Math.PI / 2, 0, Math.atan2(-f.x, -f.z)); }
    else m.lookAt(m.position.clone().add(n));
    m.renderOrder = 4; m.userData.zg = true; R.scene.add(m); return m;
  },
  /* floating by somebody */
  sprite(word, size) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex(word, ecCol(word)), transparent: true, depthWrite: false }));
    s.scale.set(size * 2.9, size, 1); s.renderOrder = 6; s.userData.k = size; R.scene.add(s); return s;
  },
  free(o) { if (!o) return; if (o.parent) o.parent.remove(o); if (o.material) o.material.dispose(); }
};

/* ======================= sounds ======================= */
const ECS = {
  g(p, inside) { return inside ? 1 : p ? Sfx.distGain(p) : 1; },
  word(w, p, lv = 1, inside = false) {
    const k = this.g(p, inside) * clamp(0.5 + 0.17 * lv, 0.5, 1.4); if (k < 0.02) return;
    switch (w) {
      case 'BOOM': Sfx.noise({ type: 'lowpass', freq: 260, sweep: 60, q: 0.8, gain: 0.5 * k, dur: 0.8 }); Sfx.tone({ freq: 74, to: 30, type: 'sine', gain: 0.55 * k, dur: 0.9 }); break;
      case 'BANG': Sfx.noise({ type: 'bandpass', freq: 1900, sweep: 380, q: 0.6, gain: 0.55 * k, dur: 0.24 }); Sfx.tone({ freq: 190, to: 55, type: 'square', gain: 0.16 * k, dur: 0.2 }); break;
      case 'RING': for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) Sfx.tone({ freq: i % 2 ? 1190 : 950, type: 'square', gain: 0.07 * k, dur: 0.06, delay: j * 0.75 + i * 0.07 }); break;
      case 'SIREN': for (let i = 0; i < 2; i++) { Sfx.tone({ freq: 640, to: 1300, type: 'sawtooth', gain: 0.1 * k, dur: 0.45, delay: i * 0.9 }); Sfx.tone({ freq: 1300, to: 640, type: 'sawtooth', gain: 0.1 * k, dur: 0.45, delay: i * 0.9 + 0.45 }); } break;
      case 'WOOF': for (const d of [0, 0.3]) { Sfx.noise({ type: 'bandpass', freq: 560, sweep: 300, q: 2.2, gain: 0.42 * k, dur: 0.16, delay: d }); Sfx.tone({ freq: 250, to: 150, type: 'sawtooth', gain: 0.13 * k, dur: 0.15, delay: d }); } break;
      case 'HEY': Sfx.tone({ freq: 290, to: 440, type: 'sawtooth', gain: 0.15 * k, dur: 0.3 }); Sfx.noise({ type: 'bandpass', freq: 2500, q: 3, gain: 0.07 * k, dur: 0.12 }); break;
      case 'BELIEVE IN ME': [523, 659, 784, 1046].forEach((f, i) => Sfx.tone({ freq: f, type: 'sine', gain: 0.11 * k, dur: 0.7, delay: i * 0.13 })); break;
      case 'BOING': Sfx.tone({ freq: 160, to: 760, type: 'sine', gain: 0.32 * k, dur: 0.32 }); Sfx.tone({ freq: 380, to: 300, type: 'triangle', gain: 0.12 * k, dur: 0.4, delay: 0.25 }); break;
      case 'SIZZLE': Sfx.noise({ type: 'highpass', freq: 2800, sweep: 5200, q: 0.5, gain: 0.26 * k, dur: 1.1 }); break;
      case 'WHOOSH': Sfx.noise({ type: 'bandpass', freq: 380, sweep: 1900, q: 0.8, gain: 0.42 * k, dur: 0.75 }); break;
      default: { let hs = 0; for (const c of w) hs = (hs * 31 + c.charCodeAt(0)) >>> 0; const f = 180 + hs % 260; Sfx.tone({ freq: f, to: f * 0.6, type: 'triangle', gain: 0.2 * k, dur: 0.4 }); Sfx.tone({ freq: f * 1.5, to: f, type: 'sine', gain: 0.1 * k, dur: 0.5, delay: 0.12 }); Sfx.noise({ type: 'bandpass', freq: 900 + hs % 1200, q: 1.5, gain: 0.12 * k, dur: 0.25 }); }
    }
  },
  scratch(p) { const k = this.g(p); if (k > 0.02) Sfx.noise({ type: 'bandpass', freq: 3300, sweep: 1800, q: 2.2, gain: 0.12 * k, dur: 0.14 }); },
  shoot(p) { const k = this.g(p); if (k > 0.02) { Sfx.noise({ type: 'bandpass', freq: 900, sweep: 2600, q: 1.2, gain: 0.18 * k, dur: 0.16 }); Sfx.tone({ freq: 520, to: 980, type: 'triangle', gain: 0.06 * k, dur: 0.12 }); } },
  thud(p, k0 = 1) { const k = this.g(p) * k0; if (k > 0.02) { Sfx.tone({ freq: 58, to: 34, type: 'sine', gain: 0.45 * k, dur: 0.45 }); Sfx.noise({ type: 'lowpass', freq: 180, q: 0.7, gain: 0.3 * k, dur: 0.3 }); } },
  blip(p, n = 4) { if (typeof HTalk !== 'undefined' && HTalk.voice) HTalk.voice(n * 4.2, p, { pitch: 430, gain: 0.8 }); }
};

/* ======================= little effects ======================= */
const ECX = {
  _cy: new THREE.CylinderGeometry(1, 1, 1, 6, 1, true),
  beam(a, b, col, life = 0.25, w = 0.025) {
    const m = new THREE.Mesh(this._cy, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
    const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.scale.set(w, L, w);
    FX.add(m, life, e => { e.obj.material.opacity = 0.85 * (1 - e.t / e.life); if (e.t >= e.life - 0.02) e.obj.material.dispose(); });
  },
  /* a word flying out of the tail to where it lands */
  fly(a, b, word, done) {
    const s = ECT.sprite(word, 0.32), L = a.distanceTo(b), T = clamp(L / 46, 0.06, 1.1); s.position.copy(a); R.scene.remove(s);
    FX.add(s, T, e => { const u = Math.min(1, e.t / T); e.obj.position.lerpVectors(a, b, u); e.obj.position.y += Math.sin(Math.PI * u) * L * 0.04; if (e.t >= T - 0.001 && !e.fired) { e.fired = 1; ECT.free(e.obj); if (done) done(); } });
  },
  /* the old ACT's shell, left behind as it changes: a dry husk that drops and crumbles */
  husk(m) {
    let c; try { c = m.root.clone(true); } catch (e) { return; }
    const mat = new THREE.MeshStandardMaterial({ color: '#9a8a5c', roughness: 0.9, transparent: true, opacity: 0.85, depthWrite: false });
    c.traverse(o => { if (o.isMesh || o.isSprite) o.material = mat; }); c.position.copy(m.root.position); c.quaternion.copy(m.root.quaternion); c.scale.copy(m.root.scale); R.scene.add(c);
    const y0 = c.position.y, g = Math.max(ZG.groundAt(c.position.x, c.position.y + 0.5, c.position.z), Phys.base(c.position.x, c.position.z));
    FX.add(c, 1.6, e => { const u = e.t / e.life; e.obj.position.y = Math.max(g, y0 - u * u * 2.4); e.obj.rotation.z = u * 0.5; mat.opacity = 0.85 * (1 - smooth(clamp((u - 0.45) / 0.55, 0, 1))); if (e.t >= e.life - 0.02) mat.dispose(); });
    FX.particles(c.position.clone().add(V3(0, 0.6, 0)), 14, FX.geo.chunk, FX.mat('#9a8a5c'), 2.5, 0.9, 9);
  },
  /* who is near your words, through walls, for a few seconds */
  R: [], tx: null,
  reveal(xs, secs) {
    if (!this.tx) this.tx = typeof PSense !== 'undefined' && PSense.tex ? PSense.tex('wave') : null;
    for (const x of xs) { if (this.R.some(q => q.x === x)) { this.R.find(q => q.x === x).t = secs; continue; } const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tx, color: G3.isP(x) ? '#ffd46b' : '#8dff9a', transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = 31; R.scene.add(s); this.R.push({ x, s, t: secs }); }
  },
  update(dt) {
    for (let i = this.R.length - 1; i >= 0; i--) { const q = this.R[i]; q.t -= dt; if (q.t <= 0 || q.x.dead || !q.x.pos) { ECT.free(q.s); this.R.splice(i, 1); continue; } const p = G3.chest(q.x), d = p.distanceTo(R.camera.position); q.s.position.copy(p); q.s.scale.setScalar(0.5 * (1 + d * 0.03)); q.s.material.opacity = Math.min(1, q.t) * (0.6 + 0.3 * Math.sin(performance.now() / 160)); }
  },
  clear() { for (const q of this.R) ECT.free(q.s); this.R = []; }
};

/* ======================= every word in the world, mine and everyone's ======================= */
const ECW = {
  L: [], seq: 1,
  find(id) { return this.L.find(m => m.id === id); },
  mine(a) { return this.L.filter(m => m.own && (!a || m.a === a)); },
  pos(m) {
    if (m.me) return Player.pos.clone().add(V3(0, 1.3, 0));
    if (m.rp) return m.rp.pos.clone().add(V3(0, 1.3, 0));
    if (m.x) return m.x.dead || !m.x.pos ? null : G3.chest(m.x);
    return m.p;
  },
  add(o) {
    const m = Object.assign({ lv: 0, t: 0, life: o.a === 1 ? 300 : 25, uses: 3, hit: new Map() }, o);
    if (!m.me) m.obj = m.x || m.rp ? ECT.sprite(m.w, m.a === 1 ? 0.36 : 0.44) : ECT.decal(m.w, m.p, m.n || V3(0, 1, 0), m.a === 1 ? 0.5 : 0.62);
    this.L.push(m); return m;
  },
  reword(m, w) { m.w = w; if (!m.obj) return; const o = m.obj; o.material.map = ECT.tex(w, ecCol(w)); o.material.needsUpdate = true; },
  drop(m, fx) {
    const i = this.L.indexOf(m); if (i < 0) return; this.L.splice(i, 1); ECT.free(m.obj); m.obj = null;
    if (m.me) ECME.unmark(m.id);
    if (fx) { const p = this.pos(m); if (p) FX.puff(p, ecCol(m.w), 0.5, 0.5); }
  },
  gone(m) {
    if (m.x) return m.x.dead || !m.x.pos || m.x._erased || (G3.isP(m.x) && !HNet.remotes().has(m.x.peer));
    if (m.rp) return !HNet.remotes().has(m.rp.peer) || m.rp.disposed;
    if (!m.own && m.by && !HNet.remotes().has(m.by)) return true;
    return false;
  },
  update(dt) {
    const tm = performance.now() / 1000;
    for (let i = this.L.length - 1; i >= 0; i--) {
      const m = this.L[i]; m.t += dt; m.pulse = Math.max(0, (m.pulse || 0) - dt * 2.2);
      if (m.t > m.life || this.gone(m)) { this.drop(m, true); continue; }
      const o = m.obj; if (!o) continue; const k = 1 + m.pulse * 0.9 + 0.04 * Math.sin(tm * 5 + i);
      if (o.isSprite) { const p = this.pos(m); if (!p) continue; o.position.copy(p).add(V3(0, 0.32 + 0.04 * Math.sin(tm * 3 + i), 0)); const s = o.userData.k * k; o.scale.set(s * 2.9, s, 1); }
      else { const b = m.a === 1 ? 0.5 : 0.62; o.scale.set(b * 2.9 * k, b * k, 1); o.material.opacity = m.t > m.life - 1 ? m.life - m.t : 1; }
    }
  },
  clear(own) { for (const m of this.L.slice()) if (!own || m.own) this.drop(m); }
};

/* ======================= what happens to me ======================= */
const ECME = {
  marks: new Map(), fz: null, el: null, vig: null, dy: 0,
  ui() {
    if (this.el) return;
    document.head.append(h('style', {}, `#ecMe{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:11;pointer-events:none;display:flex;flex-direction:column;gap:4px;align-items:center}#ecMe .r{display:flex;align-items:center;gap:8px;padding:5px 12px;border-radius:10px;background:rgba(8,30,14,.84);border:1px solid #8dff9a;color:#e8ffe8;font:800 13px/1.15 Arial,sans-serif}#ecMe svg{width:24px;height:24px;flex:none}#ecMe .r.hot{border-color:#ffd34a;box-shadow:0 0 12px rgba(255,211,74,.5)}#ecVig{position:fixed;inset:0;pointer-events:none;z-index:9;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,rgba(30,90,40,.55) 100%)}`));
    this.el = h('div', { id: 'ecMe' }); this.vig = h('div', { id: 'ecVig' }); document.body.append(this.vig, this.el);
  },
  icon() {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24');
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 6); c.setAttribute('cy', 12); c.setAttribute('r', 3); c.setAttribute('fill', '#8dff9a'); s.append(c);
    for (const r of [6, 10]) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${6 + r * 0.6} ${12 - r * 0.8}A${r} ${r} 0 0 1 ${6 + r * 0.6} ${12 + r * 0.8}`); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#8dff9a'); p.setAttribute('stroke-width', 2); p.setAttribute('stroke-linecap', 'round'); s.append(p); }
    return s;
  },
  rows: [],
  show(lines) {
    this.ui(); const key = lines.map(l => l[0] + (l[1] ? '*' : '')).join('|'); if (key === this._k) return; this._k = key;
    this.el.textContent = ''; for (const [t, hot] of lines) this.el.append(h('div', { class: 'r' + (hot ? ' hot' : '') }, this.icon(), h('span', {}, t)));
  },
  mark(id, w, by) { this.marks.set(id, { w, by, t: 300 }); },
  unmark(id) { this.marks.delete(id); },
  name(peer) { const rp = HNet.remotes().get(peer); return (rp && rp.n) || 'Someone'; },
  boom(w, lv, by) {
    ECS.word(w, null, lv + 1, true); Player.kick -= 0.02 * lv; Player.camFx.roll = 0.03 * Math.min(lv, 4) * (Math.random() < 0.5 ? -1 : 1); setTimeout(() => { Player.camFx.roll = 0; }, 180);
    if (lv >= 3 && typeof OpenWorld !== 'undefined' && Game.mode === OpenWorld) OpenWorld.shake(clamp(lv * 0.12, 0.2, 0.7));
    FX.text(R.camera.position.clone().addScaledVector(Player.forward(), 1.6).add(V3(rand(-0.3, 0.3), rand(-0.1, 0.25), 0)), w + '!', ecCol(w), 0.18 + lv * 0.04, 0.9);
    if (!this.told) { this.told = 1; UI.toast(`${this.name(by)} wrote a word on you. You hear it inside you, and the two of you can hear each other anywhere.`, 'gold', 4200); }
  },
  freeze(k, by) {
    const was = this.fz; this.fz = { k: clamp(+k || 0.5, 0.2, 1), t: 0.7, by, thud: was ? was.thud : 0 };
    if (!was) { ECS.thud(null, 1.2); UI.toast('3 FREEZE! You are so heavy you can barely move. Get more than 9 m away from them to break it.', 'red', 3200); }
  },
  unfreeze() { if (!this.fz) return; this.fz = null; Player.camFx.dy = 0; },
  update(dt) {
    const L = [];
    for (const [id, q] of this.marks) { q.t -= dt; if (q.t <= 0 || !HNet.remotes().has(q.by)) { this.marks.delete(id); continue; } L.push([`"${q.w}" is written on you · ${this.name(q.by)} is in your head`, false]); }
    const F = this.fz;
    if (F) { F.t -= dt; if (F.t <= 0 || Player.downed) this.unfreeze(); else { F.thud -= dt; if (F.thud <= 0) { F.thud = 1.1; ECS.thud(null, 0.5 + F.k * 0.4); FX.puff(Player.pos.clone().add(V3(rand(-0.3, 0.3), 0.05, rand(-0.3, 0.3))), '#b9ad90', 0.5, 0.5); } L.push([`3 FREEZE · you weigh a ton · ${Math.round(F.k * 100)}%`, true]); } }
    for (const peer of ECV.links) { const rp = HNet.remotes().get(peer); if (!rp) continue; const talk = rp._vcT && rp._vcT > performance.now(); L.push([`${rp.n || 'They'} ${talk ? 'is talking inside your head' : 'can hear you anywhere'}`, !!talk]); }
    if (ECV.links.size && typeof VC !== 'undefined' && VC.talking) L.push(['Your voice echoes inside their head', true]);
    if (L.length || this._k) this.show(L.slice(0, 4));
    if (this.vig) this.vig.style.opacity = F ? (0.5 + F.k * 0.5).toFixed(2) : '0';
    if (F) Player.camFx.dy = damp(Player.camFx.dy, -0.16 * F.k, 6, dt);
  },
  clear() { this.marks.clear(); this.unfreeze(); if (this.el) { this.el.textContent = ''; this._k = ''; } if (this.vig) this.vig.style.opacity = '0'; }
};

/* ======================= the voice link ======================= */
const ECV = {
  links: new Set(), mine: new Set(), E: new Map(),
  want() {
    const S = new Set(); this.mine = new Set(); if (!HNet.live() && !HNet.heist()) return S; const me = HNet.me();
    for (const m of ECW.L) if (m.own && m.a === 1 && m.x && G3.isP(m.x)) { S.add(m.x.peer); this.mine.add(m.x.peer); }
    for (const [peer, rp] of HNet.remotes()) { const a = rp.X && rp.X.ecm; if (Array.isArray(a) && me != null && a.includes(me)) S.add(peer); }
    return S;
  },
  update() {
    const W = this.want(); this.links = W;
    if (typeof VC === 'undefined' || !VC.out || !Sfx.ctx) { if (this.E.size) this.off(); return; }
    for (const peer of [...this.E.keys()]) if (!W.has(peer) || VC.peers.get(peer) !== this.E.get(peer).P) this.unfx(peer);
    const ctx = Sfx.ctx, c = R.camera.position, t = ctx.currentTime;
    for (const peer of W) {
      const P = VC.peers.get(peer); if (!P || !P.pan) continue;
      // inside your head: the voice sits right where you are, at full volume however far away they are
      if (P.pan.positionX) { P.pan.positionX.setValueAtTime(c.x, t); P.pan.positionY.setValueAtTime(c.y + 0.01, t); P.pan.positionZ.setValueAtTime(c.z, t); } else P.pan.setPosition(c.x, c.y + 0.01, c.z);
      if (!this.E.has(peer)) this.fx(peer, P);
    }
  },
  /* and it echoes */
  fx(peer, P) {
    const ctx = Sfx.ctx; try {
      const d = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain(), hp = ctx.createBiquadFilter();
      d.delayTime.value = 0.24; fb.gain.value = 0.42; wet.gain.value = 0.6; hp.type = 'highpass'; hp.frequency.value = 320;
      P.pan.connect(d); d.connect(hp); hp.connect(fb); fb.connect(d); hp.connect(wet); wet.connect(VC.out);
      this.E.set(peer, { P, d, fb, wet, hp });
    } catch (e) { }
  },
  unfx(peer) { const E = this.E.get(peer); this.E.delete(peer); if (!E) return; try { E.P.pan.disconnect(E.d); } catch (e) { } for (const n of [E.d, E.fb, E.wet, E.hp]) try { n.disconnect(); } catch (e) { } },
  off() { for (const peer of [...this.E.keys()]) this.unfx(peer); }
};

/* ======================= 3 FREEZE as everybody sees it ======================= */
const ECF = {
  V: new Map(),
  vis(key, at, k) {
    let v = this.V.get(key); if (!v) { v = { s: ECT.sprite('3 FREEZE', 0.3), t: 0, r: 0 }; this.V.set(key, v); }
    v.at = at; v.k = k; v.left = 0.8;
  },
  end(key) { const v = this.V.get(key); if (!v) return; ECT.free(v.s); this.V.delete(key); },
  update(dt) {
    for (const [key, v] of this.V) {
      v.left -= dt; const p = v.at(); if (v.left <= 0 || !p) { this.end(key); continue; }
      v.t += dt; v.s.position.copy(p).add(V3(0, 0.75 + 0.05 * Math.sin(v.t * 6), 0)); const s = 0.28 * (1 + 0.15 * Math.sin(v.t * 9)); v.s.scale.set(s * 2.9, s, 1);
      v.r -= dt; if (v.r <= 0) { v.r = 0.45; const g = p.clone(); g.y = Math.max(ZG.groundAt(p.x, p.y, p.z), Phys.base(p.x, p.z)) + 0.04; FX.ring(g, '#8dff9a', 0.5 + v.k * 1.1, 0.5); FX.particles(g, 3, FX.geo.chunk, FX.mat('#8a7f6a'), 1.4, 0.5, 9); }
    }
  },
  clear() { for (const k of [...this.V.keys()]) this.end(k); }
};

/* ======================= the kit ======================= */
const ECK = {
  act: 0, actT: 0, side: 1, word: 0, fz: null, rush: null, guard: 0, soft: 0, vPrev: '', vAt: 0, told: {}, talkT: 0,
  keys: [['M1', 'Attack'], ['1-4', 'Abilities'], ['F', 'Special'], ['Q', 'Swap ACT'], ['R', 'Return']],
  ckeys: [],
  form() { const id = StandCtl.id; return id === 'ec2' ? 2 : id === 'ec3' ? 3 : 1; },
  top() { const s = Save.data && Save.data.eq && Save.data.eq.stand; return s === 'ec3' ? 3 : s === 'ec2' ? 2 : s === 'ec1' ? 1 : 0; },
  pref() { let n = 0; try { n = +localStorage.getItem('abh.echoes.act') || 0; } catch (e) { } return clamp(n || this.top(), 1, Math.max(1, this.top())); },
  setPref(n) { try { localStorage.setItem('abh.echoes.act', String(n)); } catch (e) { } },
  on() { const d = StandCtl.def(); return !!(StandCtl.summoned && d && d.feat === 'ec9'); },
  reset() { this.endFreeze(false); this.rush = null; this.guard = 0; this.act = 0; this.actT = 0; },
  tell(k, s, ms = 3600) { if (this.told[k]) return; this.told[k] = 1; UI.toast(s, 'gold', ms); },
  set(a, t) { this.act = a; this.actT = t; },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const f = this.form(), q = this.top() > 1 ? [['Q', `Swap ACT (${f} of ${this.top()})`, 0, 1]] : [];
    if (f === 1) { const n = ECW.mine(1).length; return [['M1', 'Tail whip', cd.ecm, 0.45], ['1', `Write "${EC_WORDS1[this.word]}" · ${n}/3`, cd.ec1, 0.8], ['2', n ? `Echo ${n}` : 'Echo (nothing written)', cd.ec2, 1.1], ['3', 'Change the word', 0, 1], ['4', 'Listen', cd.ec4, 10], ['F', 'Rub the words out', 0, 1], ...q]; }
    if (f === 2) { return [['M1', 'Tail stinger', cd.ecm, 0.42], ['1', 'BOING', cd.ec1, 1.2], ['2', 'BOOM', cd.ec1, 1.2], ['3', 'SIZZLE', cd.ec1, 1.2], ['4', 'WHOOSH', cd.ec1, 1.2], ['F', 'BOING jump', cd.ecf, 2.5], ...q]; }
    return [['M1', 'Punch', cd.ecm, 0.24], ['1', this.fz ? 'Let go (or F)' : '3 FREEZE', this.fz ? 0 : cd.ec1, 6], ['2', 'Freeze Rush', cd.ec2, 7], ['3', 'Heavy Guard', this.guard > 0 ? 0 : cd.ec3, 12], ['4', this.fz ? 'Full Weight' : 'Full Weight (freeze first)', cd.ec4, 14], ...q];
  },
  busy() { return !!this.rush; },
  iframes() { return !!this.rush; },
  onDamage(d, from) {
    if (this.rush) return 0;
    if (this.guard > 0 && this.form() === 3) { let front = true; const fp = from && (from.isVector3 ? from : from.pos); if (fp) { const v = fp.clone().sub(Player.pos); v.y = 0; front = v.lengthSq() < 0.01 || v.normalize().dot(StandCtl.fwd()) > -0.2; } if (front) { const p = Player.pos.clone().addScaledVector(StandCtl.fwd(), 1).add(V3(0, 1.2, 0)); FX.particles(p, 4, FX.geo.spark, FX.mat('#cfd6d8'), 1.2, 0.5, 14); if (Math.random() < 0.4) FX.text(p, 'HEAVY', '#8dff9a', 0.2, 0.5); return d * 0.3; } }
    return d;
  },
  /* ---- Q: a different ACT ---- */
  swap(to) {
    const S = StandCtl, top = this.top();
    if (!S.summoned || top < 2) { Sfx.deny(); return; }
    if (typeof Pilot !== 'undefined' && Pilot.on) { UI.toast('Come back to your body first.', '', 1600); Sfx.deny(); return; }
    if (this.busy()) { Sfx.deny(); return; }
    const f = this.form(); to = to || (f % top) + 1; if (to > top || to === f) { if (to > top) { UI.toast(`You haven't grown ACT${to} yet. Use Loca.`, '', 2000); Sfx.deny(); } return; }
    this.endFreeze(false); this.guard = 0; this.act = 0; this.actT = 0;
    const old = S.model; if (old) { ECX.husk(old); R.scene.remove(old.root); S.model = null; }
    S.id = 'ec' + to; S.act = 0; S.t = 0; S.model = makeStand(S.id, S.skin); S.model.root.scale.setScalar(0.01); R.scene.add(S.model.root); S.place(1);
    this.setPref(to); HUD.hotbar(); Sfx.standSummon();
    FX.text(Player.pos.clone().add(V3(0, 2.0, 0)).addScaledVector(S.fwd(), 1.6), `ACT ${to}!`, '#8dff9a', 0.45, 1.1);
    if (to === 3) this.talk(['Yes, Master.', 'At your service, Master.', 'Your orders, Master?'][Math.floor(Math.random() * 3)]);
  },
  /* ---- the controls ---- */
  battle(dt) {
    const cd = StandCtl.cd, f = this.form(), P = Input.pressed.bind(Input);
    if (P('KeyQ')) this.swap();
    if (f === 1) {
      if (Input.mouse.l && (cd.ecm || 0) <= 0) this.whip();
      if (P('Ability1')) { if ((cd.ec1 || 0) <= 0) this.write(); else Sfx.deny(); }
      if (P('Ability2')) { if ((cd.ec2 || 0) <= 0 && ECW.mine(1).length) this.echo(); else Sfx.deny(); }
      if (P('Ability3')) this.cycle();
      if (P('Ability4')) { if ((cd.ec4 || 0) <= 0) this.listen(); else Sfx.deny(); }
      if (P('KeyF')) this.rubOut();
    } else if (f === 2) {
      if (Input.mouse.l && (cd.ecm || 0) <= 0) this.sting();
      for (let i = 0; i < 4; i++) if (P('Ability' + (i + 1))) { if ((cd.ec1 || 0) <= 0) this.fire(EC_WORDS2[i]); else Sfx.deny(); }
      if (P('KeyF')) { if ((cd.ecf || 0) <= 0 && !(typeof Pilot !== 'undefined' && Pilot.on)) this.jump(); else Sfx.deny(); }
    } else {
      if (Input.mouse.l && (cd.ecm || 0) <= 0 && !this.rush) this.punch();
      if (P('Ability1')) { if (this.fz) this.endFreeze(true); else if ((cd.ec1 || 0) <= 0 && !this.rush) this.freeze(); else Sfx.deny(); }
      if (P('Ability2')) { if ((cd.ec2 || 0) <= 0 && !this.rush) this.startRush(); else Sfx.deny(); }
      if (P('Ability3')) { if ((cd.ec3 || 0) <= 0) this.heavyGuard(); else Sfx.deny(); }
      if (P('Ability4')) { if ((cd.ec4 || 0) <= 0 && this.fz && !this.rush) this.fullWeight(); else Sfx.deny(); }
      if (P('KeyF') && this.fz) this.endFreeze(true);
    }
  },
  casing() { },
  tick(dt) {
    if (this.rush) this.tickRush(dt);
    const f = this.form(); StandCtl.act = this.rush ? 2 : this.actT > 0 ? this.act : f === 3 && this.fz ? 3 : f === 3 && this.guard > 0 ? 4 : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.guard > 0) this.guard -= dt;
    if (this.soft > 0) this.soft -= dt;
    if (this.fz) this.tickFreeze(dt);
    if (StandCtl.summoned && this.form() === 2) this.tickWords(dt);
    if (this.talkT > 0) this.talkT -= dt;
  },
  preMove() { if (this.rush) { Player.vel.x = 0; Player.vel.z = 0; } },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return; const f = S.fwd();
    if (this.form() === 3 && this.fz && S.act === 3 && !this.rush) {
      const p = this.fzPos(); if (p) { const d = p.clone().sub(Player.pos); d.y = 0; const L = d.length(); if (L > 0.5) { d.normalize(); const q = Player.pos.clone().addScaledVector(d, Math.min(L * 0.55, 3.2)); q.y = Player.pos.y + 0.1; m.root.position.lerp(q, 1 - Math.exp(-12 * dt)); m.root.rotation.y = Math.atan2(d.x, d.z); m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; } }
    }
    if (standFrontAct(S.id, S.act)) { const FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p, 1 - Math.exp(-22 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(Math.min(1, 0.01 + S.t * 6)); return; }
    S.place(1 - Math.exp(-10 * dt));
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; if (m.kind === 'ec1') ECM.pose1(m, act, t, dt); else if (m.kind === 'ec2') ECM.pose2(m, act, t, dt); else ECM.pose3(m, act, t, dt); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, standFrontAct(S.id, S.act), S.act, S.t); },
  /* where the Stand's tail or hands are, to shoot from */
  tip() {
    const m = StandCtl.model; if (m && m.root.visible) {
      if (m.tail && m.tail.end) return m.tail.end.getWorldPosition(V3());
      if (m.hum) return m.hum.j.handR.getWorldPosition(V3());
    }
    return R.camera.position.clone().addScaledVector(Player.forward(), 0.8);
  },
  /* what I'm aiming at, within R0: a person, a wall or the floor */
  aim(R0) {
    const eye = R.camera.position.clone(), fw = Player.forward(), r = G3.ray(R0, 0.7);
    if (r.x) return { x: r.x, p: G3.chest(r.x) };
    const w = PSweep.world(eye, fw, R0);
    let best = w ? { p: w.p.clone(), n: w.n.clone(), t: w.t, b: w.b } : null;
    if (fw.y < -0.03) for (let t = 0.6; t < (best ? best.t : R0); t += 0.5) { const q = eye.clone().addScaledVector(fw, t), g = Math.max(ZG.groundAt(q.x, q.y + 0.4, q.z), Phys.base(q.x, q.z)); if (q.y <= g + 0.02) { best = { p: V3(q.x, g, q.z), n: V3(0, 1, 0), t }; break; } }
    return best;
  },
  carAt(p, r = 3) { if (typeof Traffic === 'undefined' || Game.mode !== OpenWorld) return null; let best = null, bd = r; for (const c of Traffic.cars) { if (c.disposed || c.wreck) continue; const d = V3(c.pos.x, p.y, c.pos.z).distanceTo(p); if (d < bd) { bd = d; best = c; } } return best; },
  noise(p, w) { if (typeof Heist !== 'undefined' && Heist.active && Game.mode && Game.mode.onNoise && ['BOOM', 'BANG', 'SIREN'].includes(w)) Game.mode.onNoise(p, 'stand'); },
  distract(p, r, t) { if (HNet.heist()) SX.world('distract', { p: HNet.a(p), r: Math.min(r, 20), t: Math.min(t, 10) }); else SX.distract(p, Math.min(r, 20), Math.min(t, 10)); },
  talk(s, send = true) {
    const m = StandCtl.model; if (!m || typeof HTalk === 'undefined') return; const at = () => { const q = StandCtl.model; return q && q.root.parent ? q.root.position.clone().add(V3(0, 1.45, 0)) : null; };
    HTalk.say('ec3:me', at, s, { life: 2.4 }); ECS.blip(at(), s.length / 4); this.talkT = 2;
    if (send) { const i = EC_LINES.indexOf(s); if (i >= 0) HNet.emit({ k: 'e3s', i }); }
  },

  /* ================= ACT1 ================= */
  whip() {
    StandCtl.cd.ecm = 0.45; this.set(1, 0.32); const f = StandCtl.fwd(), xs = G3.cone(2.9, 0.5).slice(0, 1);
    Sfx.noise({ type: 'bandpass', freq: 1500, sweep: 600, q: 1.1, gain: 0.18, dur: 0.12 });
    for (const x of xs) { G3.hurt(x, 7, { stun: 0.2, dir: f.clone(), force: 2.5 }); Sfx.punch(x.pos); }
    StandCtl.noise();
  },
  write() {
    const r = this.aim(50); if (!r) { UI.toast('Nothing within 50 m to write on.', '', 1400); Sfx.deny(); return; }
    StandCtl.cd.ec1 = 0.8; this.set(2, 0.4);
    const mine = ECW.mine(1); if (mine.length >= 3) this.unmark([mine[0]]);
    const w = EC_WORDS1[this.word], id = SK.me() + ':e' + (ECW.seq++), pl = r.x && G3.isP(r.x);
    const m = ECW.add({ id, a: 1, w, own: true, x: r.x || null, p: r.x ? null : r.p, n: r.n });
    const a = this.tip(); ECX.beam(a, r.p, ecCol(w), 0.3, 0.02); ECS.scratch(r.p); FX.ring(r.p, ecCol(w), 0.8, 0.35);
    const msg = { k: 'ecm', id, a: 1, w, p: HNet.a(r.p) }; if (pl) msg.h = r.x.peer; else if (r.x && HNet.heist()) msg.e = r.x.id; else if (r.n) msg.n = HNet.a(r.n); HNet.emit(msg);
    if (pl) this.tell('link', `"${w}" is on ${(r.x.rp && r.x.rp.n) || 'them'}. Over voice chat you now hear each other inside your heads, from anywhere, with an echo.`, 4600);
    else this.tell('w1', 'Words stay where you write them. 2 makes them all boom, louder every time. Say a word into your mic and it booms instead.', 4200);
    StandCtl.noise(); void m;
  },
  unmark(L) { if (!L.length) return; for (const m of L) ECW.drop(m, true); HNet.emit({ k: 'ecx', ids: L.map(m => m.id) }); },
  rubOut() { const L = ECW.mine(1); if (!L.length) { Sfx.deny(); return; } this.unmark(L); Sfx.whoosh(); },
  cycle() {
    this.word = (this.word + 1) % EC_WORDS1.length; const w = EC_WORDS1[this.word]; HUD.hotbar(); Sfx.tone({ freq: 700, to: 900, type: 'triangle', gain: 0.06, dur: 0.08 });
    FX.text(this.tip().add(V3(0, 0.3, 0)), w, ecCol(w), 0.3, 0.8);
    const m = ECW.mine(1).slice(-1)[0]; if (m) { ECW.reword(m, w); HNet.emit({ k: 'ecw', id: m.id, w }); }
  },
  echo() {
    const L = ECW.mine(1); StandCtl.cd.ec2 = 1.1; this.set(3, 0.5);
    for (const m of L) { m.lv = Math.min(5, m.lv + 1); this.boom(m, true); }
    HNet.emit({ k: 'ecb', ids: L.map(m => m.id), lv: L.map(m => m.lv) });
    StandCtl.noise();
  },
  boom(m, own) {
    const p = ECW.pos(m); if (!p) return; m.pulse = 1;
    if (!m.me) { ECS.word(m.w, p, m.lv); FX.ring(p, ecCol(m.w), 0.8 + m.lv * 0.5, 0.5); FX.text(p.clone().add(V3(rand(-0.3, 0.3), 0.6, 0)), m.w + '!', ecCol(m.w), 0.32 + m.lv * 0.07, 0.9); }
    else ECME.boom(m.w, m.lv, m.by);
    if (!own) return;
    this.distract(p, 6 + m.lv * 3, 3 + m.lv); this.noise(p, m.w);
    const x = m.x; if (!x || x.dead) return;
    if (m.w === 'BELIEVE IN ME' && !G3.isP(x)) { G3.stun(x, 2.5 + m.lv); FX.text(G3.head(x).add(V3(0, 0.4, 0)), '...', '#ff9ccd', 0.3, 1.2); return; }
    if (m.lv >= 3) G3.stun(x, 0.5 + 0.35 * (m.lv - 2)); else if (!G3.isP(x)) x.stun = Math.max(x.stun || 0, 0.35);
  },
  listen() {
    const L = ECW.mine(1); if (!L.length) { UI.toast('Write a word first: Listen hears through your words.', '', 1800); Sfx.deny(); return; }
    StandCtl.cd.ec4 = 10; this.set(4, 0.8); const xs = new Set();
    for (const m of L) { const p = ECW.pos(m); if (!p) continue; FX.ring(p, '#8dff9a', 14, 0.9); for (const x of G3.near(p, 14)) xs.add(x); }
    ECX.reveal([...xs], 6); Sfx.tone({ freq: 880, to: 1320, type: 'sine', gain: 0.08, dur: 0.5 });
    UI.toast(xs.size ? `You hear ${xs.size} ${xs.size > 1 ? 'people' : 'person'} near your words.` : 'Nobody near your words.', '', 1600);
  },
  /* whatever you say into the mic becomes the word on your newest mark, and booms */
  say1(word) {
    const m = ECW.mine(1).slice(-1)[0]; if (!m) return; const cd = StandCtl.cd; if ((cd.ec2 || 0) > 0) return;
    ECW.reword(m, word); HNet.emit({ k: 'ecw', id: m.id, w: word });
    cd.ec2 = 1.1; this.set(3, 0.5); m.lv = Math.min(5, m.lv + 1); this.boom(m, true); HNet.emit({ k: 'ecb', ids: [m.id], lv: [m.lv] });
  },

  /* ================= ACT2 ================= */
  sting() {
    StandCtl.cd.ecm = 0.42; this.set(1, 0.3); this.side = -this.side; const f = StandCtl.fwd(), xs = G3.cone(3.6, 0.55).slice(0, 1);
    Sfx.noise({ type: 'bandpass', freq: 2200, sweep: 900, q: 1.3, gain: 0.16, dur: 0.1 });
    for (const x of xs) { G3.hurt(x, 11, { stun: 0.3, dir: f.clone(), force: 4 }); Sfx.punch(x.pos); FX.impact(G3.chest(x), f); }
    if (xs.length) Player.kick -= 0.01; StandCtl.noise();
  },
  fire(w) {
    const r = this.aim(50); if (!r) { UI.toast('Nothing within 50 m to put it on.', '', 1400); Sfx.deny(); return; }
    StandCtl.cd.ec1 = 1.2; this.set(2, 0.4); this.side = -this.side;
    const old = ECW.mine(2); if (old.length) this.unmark(old);
    const a = this.tip(), id = SK.me() + ':e' + (ECW.seq++), f = StandCtl.fwd(); ECS.shoot(a);
    const msg = { k: 'ecm', id, a: 2, w, p: HNet.a(r.p) };
    if (r.x) { msg.h = G3.isP(r.x) ? r.x.peer : undefined; HNet.emit({ k: 'ecf', w, a: HNet.a(a), p: HNet.a(r.p) }); ECX.fly(a, r.p, w, () => { if (!r.x.dead) { this.trigger(w, r.x, G3.chest(r.x), V3(0, 1, 0), f, true); } }); }
    else { msg.n = HNet.a(r.n); msg.f = [+f.x.toFixed(2), +f.z.toFixed(2)]; ECX.fly(a, r.p, w, () => { ECW.add({ id, a: 2, w, own: true, p: r.p, n: r.n, f: f.clone() }); HNet.emit(msg); ECS.word(w, r.p, 0.5); }); }
    StandCtl.noise();
  },
  /* my word: anyone who touches it */
  tickWords(dt) {
    for (const m of ECW.mine(2)) {
      for (const [k, v] of m.hit) if ((v - dt) <= 0) m.hit.delete(k); else m.hit.set(k, v - dt);
      // on the floor: step on it; on a wall: brush past it at chest height
      const p = m.p, n = m.n || V3(0, 1, 0), floor = n.y > 0.6, near = (q, r) => floor ? Math.hypot(q.x - p.x, q.z - p.z) < r && q.y > p.y - 0.6 && q.y < p.y + 1.4 : Math.hypot(q.x - p.x, q.z - p.z) < r + 0.3 && p.y > q.y - 0.3 && p.y < q.y + 2.1;
      if (m.t < 0.25) continue;
      for (const x of G3.near(p, 3.5)) { if (m.uses <= 0) break; if (!m.hit.has(x) && near(x.pos, 1.0)) { m.hit.set(x, 1); this.trigger(m.w, x, p, n, m.f, true, m); } }
      if (m.uses > 0 && !m.hit.has('me') && near(Player.pos, 0.9) && (m.w === 'BOING' || m.w === 'WHOOSH')) { m.hit.set('me', 1.2); this.selfHit(m.w, p, n, m.f); this.use(m); }
      if (m.uses > 0 && m.w !== 'SIZZLE') { const c = this.carAt(p, 2.4); if (c && !m.hit.has(c)) { m.hit.set(c, 1.5); this.carHit(m.w, c, p, m.f); this.use(m); } }
    }
  },
  use(m) { m.uses--; m.pulse = 1; HNet.emit({ k: 'ect', id: m.id, w: m.w, p: HNet.a(m.p) }); if (m.uses <= 0) this.unmark([m]); },
  trigger(w, x, p, n, f, own, m) {
    if (!x || x.dead) return; const c = G3.chest(x), dir = x.pos.clone().sub(p); dir.y = 0; if (dir.lengthSq() < 0.01) dir.copy(f || StandCtl.fwd()); dir.normalize();
    this.fx(w, c); if (!m) HNet.emit({ k: 'ect', w, p: HNet.a(c) });
    if (w === 'BOING') { G3.hurt(x, 4, { stun: 0.4 }); G3.release(x, { kb: V3(dir.x * 2.5 + n.x * 6, 12, dir.z * 2.5 + n.z * 6) }); }
    else if (w === 'BOOM') { G3.hurt(x, 24, { stun: 1.2, dir, force: 10 }); G3.release(x, { kb: V3(dir.x * 15, 6, dir.z * 15) }); this.noise(p, 'BOOM'); }
    else if (w === 'SIZZLE') { G3.hurt(x, 8, { stun: 0.4 }); if (typeof Burn !== 'undefined') Burn.ignite(x, 5); }
    else if (w === 'WHOOSH') { const g = n.y > 0.6 && f ? f.clone().setY(0).normalize() : n.y > 0.6 ? dir : V3(n.x, 0, n.z).normalize(); G3.hurt(x, 4, { stun: 0.6 }); G3.release(x, { kb: V3(g.x * 17, 3.5, g.z * 17) }); }
    if (m) this.use(m);
  },
  selfHit(w, p, n, f) {
    const P = Player; this.fx(w, P.pos.clone().add(V3(0, 1, 0)));
    if (w === 'BOING') { P.vel.y = 13; P.onGround = false; this.soft = 4; }
    else { const g = n.y > 0.6 && f ? f.clone().setY(0).normalize() : V3(n.x, 0, n.z).normalize(); P.vel.x += g.x * 14; P.vel.z += g.z * 14; P.vel.y = Math.max(P.vel.y, 4); P.onGround = false; this.soft = 3; }
  },
  carHit(w, c, p, f) {
    const dir = V3(c.pos.x - p.x, 0, c.pos.z - p.z); if (dir.lengthSq() < 0.01) dir.copy(f || V3(0, 0, 1)); dir.normalize(); const m = Math.sqrt((c.T && c.T.mass) || 1);
    this.fx(w, V3(c.pos.x, (c.y || 0) + 1, c.pos.z));
    if (w === 'BOING') c.hop = Math.max(c.hop || 0, 1.6);
    else if (w === 'BOOM') { c.hit(45, null, { byPlayer: true }); c.vel.addScaledVector(dir, 12 / m); c.hop = Math.max(c.hop || 0, 0.8); }
    else if (w === 'WHOOSH') { c.vel.addScaledVector(f ? f.clone().setY(0).normalize() : dir, 14 / m); }
  },
  fx(w, p) {
    ECS.word(w, p, 2); FX.text(p.clone().add(V3(0, 0.7, 0)), w + '!', ecCol(w), 0.5, 1);
    if (w === 'BOOM') { FX.ring(p, '#ffb347', 4, 0.5); FX.particles(p, 16, FX.geo.spark, FX.mat('#ffcf6b', true), 7, 0.5, 6); FX.puff(p, '#7d7268', 1.4, 0.8); if (p.distanceTo(Player.pos) < 14 && typeof OpenWorld !== 'undefined' && Game.mode === OpenWorld) OpenWorld.shake(0.4); }
    else if (w === 'BOING') { for (let i = 0; i < 3; i++) setTimeout(() => FX.ring(p, '#ff8fe0', 1.2 + i * 0.6, 0.4), i * 90); }
    else if (w === 'SIZZLE') { FX.particles(p, 12, FX.geo.spark, FX.mat('#ff7a2e', true), 3, 0.6, -2); FX.puff(p, '#d8d2c8', 0.9, 0.9); }
    else if (w === 'WHOOSH') { for (let i = 0; i < 6; i++) FX.puff(p.clone().add(V3(rand(-0.6, 0.6), rand(-0.4, 0.6), rand(-0.6, 0.6))), '#cfeeff', 0.6, 0.5); }
  },
  jump() {
    const P = Player; StandCtl.cd.ecf = 2.5; this.set(5, 0.6); P.vel.y = 13.5; P.onGround = false; this.soft = 4.5;
    const p = P.pos.clone(); p.y = Math.max(ZG.groundAt(p.x, p.y + 0.3, p.z), Phys.base(p.x, p.z)); this.fx('BOING', p.clone().add(V3(0, 0.3, 0)));
    const d = ECT.decal('BOING', p, V3(0, 1, 0), 0.6); FX.add(d, 1.2, e => { e.obj.material.opacity = 1 - e.t / e.life; if (e.t >= e.life - 0.02) e.obj.material.dispose(); });
    HNet.emit({ k: 'ecj', p: HNet.a(p) });
  },

  /* ================= ACT3 ================= */
  punch() {
    StandCtl.cd.ecm = 0.24; this.set(1, 0.2); this.side = -this.side; const f = StandCtl.fwd(), xs = G3.cone(3.0, 0.55).slice(0, 1);
    Sfx.noise({ type: 'bandpass', freq: 700, sweep: 280, q: 0.9, gain: 0.22, dur: 0.1 });
    for (const x of xs) { G3.hurt(x, 9, { stun: 0.25, dir: f.clone(), force: 3 }); Sfx.punch(x.pos); }
    if (xs.length) Player.kick -= 0.01; StandCtl.noise();
  },
  fzPos() { const F = this.fz; if (!F) return null; if (F.car) return V3(F.car.pos.x, (F.car.y || 0) + 0.8, F.car.pos.z); return F.x && !F.x.dead ? G3.chest(F.x) : null; },
  freeze() {
    const r = G3.ray(9, 0.9); let x = r.x || G3.cone(9, 0.7)[0] || null, car = null;
    if (!x) { const a = this.aim(9); if (a) car = this.carAt(a.p, 3); }
    if (!x && !car) { UI.toast('Nobody close enough: 3 Freeze reaches 9 m.', '', 1500); Sfx.deny(); return; }
    this.fz = { x, car, t: 0, send: 0, acc: 0 }; StandCtl.cd.ec1 = 1; this.set(3, 0.8);
    this.talk('3 FREEZE!'); ECS.thud(this.fzPos(), 1.3); const p = this.fzPos(); if (p) { FX.ring(p, '#8dff9a', 2.2, 0.5); this.beamTo(p); }
    this.tell('fz', '3 Freeze holds while they stay within 9 m. Closer is heavier. 4 drops the full weight on them.', 3800);
  },
  beamTo(p) { const a = this.tip(); ECX.beam(a, p, '#8dff9a', 0.18, 0.03); },
  tickFreeze(dt) {
    const F = this.fz, p = this.fzPos(), S = StandCtl;
    if (!S.summoned || this.form() !== 3 || !p) { this.endFreeze(!!S.summoned && this.form() === 3, p ? '' : 'gone'); return; }
    const d = p.distanceTo(Player.pos); F.t += dt;
    if (d > 9.5) { this.endFreeze(true, 'far'); return; }
    if (F.t > 14) { this.endFreeze(true); return; }
    const k = clamp(1.25 - d / 9, 0.35, 1); F.k = k;
    const key = F.car ? 'car' : F.x && G3.isP(F.x) ? 'p:' + F.x.peer : 'me:' + (F.x && F.x.id); ECF.vis(key, () => this.fzPos(), k);
    F.send -= dt; F.acc += dt; F.beam = (F.beam || 0) - dt;
    if (F.beam <= 0) { F.beam = 0.12; this.beamTo(p); }
    if (F.car) { const c = F.car; c.vel.multiplyScalar(Math.exp(-6 * k * dt)); c.hop = 0; if (F.acc > 0.6) { F.acc = 0; c.hit(4 * k, null, { byPlayer: true }); } }
    else if (F.x) {
      const x = F.x;
      if (G3.isP(x)) { if (F.send <= 0) { F.send = 0.25; HNet.emit({ k: 'e3f', to: x.peer, w: +k.toFixed(2), p: HNet.a(x.pos) }); } }
      else { x.stun = Math.max(x.stun || 0, 0.3); if (x.vel) { x.vel.x *= 0.2; x.vel.z *= 0.2; } if (F.send <= 0) { F.send = 0.25; HNet.emit({ k: 'e3f', p: HNet.a(x.pos), w: +k.toFixed(2) }); } }
      if (F.acc > 0.6) { F.acc = 0; G3.hurt(x, 2.5 * k, { stun: 0.3 }); }
    }
  },
  endFreeze(talk, why) {
    const F = this.fz; if (!F) return; this.fz = null; StandCtl.cd.ec1 = Math.max(StandCtl.cd.ec1 || 0, 6);
    ECF.end('car'); if (F.x) { ECF.end(G3.isP(F.x) ? 'p:' + F.x.peer : 'me:' + F.x.id); HNet.emit({ k: 'e3x', to: G3.isP(F.x) ? F.x.peer : undefined }); if (!G3.isP(F.x) && !F.x.dead) F.x.stun = Math.max(F.x.stun || 0, 0.4); }
    if (talk) this.talk(why === 'far' ? "It's too far, Master." : why === 'gone' ? 'Done, Master.' : 'Releasing, Master.');
  },
  startRush() { StandCtl.cd.ec2 = 7; this.rush = { t: 0, n: 0, next: 0 }; this.talk('FREEZE RUSH!'); },
  tickRush(dt) {
    const U = this.rush; U.t += dt; U.next -= dt; const f = StandCtl.fwd();
    if (U.next <= 0 && U.t < 1.1) {
      U.next = 0.09; const x = G3.cone(3.2, 0.5)[0]; const L = 'FREEZE'[U.n % 6]; U.n++;
      if (x) { const hot = this.fz && this.fz.x === x; G3.hurt(x, hot ? 5.5 : 3.5, { stun: 0.35, dir: f.clone(), force: 1 }); Sfx.punch(x.pos); FX.text(G3.chest(x).add(V3(rand(-0.4, 0.4), rand(0, 0.5), 0)), L, '#8dff9a', 0.3, 0.5); }
      else Sfx.noise({ type: 'bandpass', freq: 800, sweep: 300, q: 0.9, gain: 0.1, dur: 0.06 });
    }
    if (U.t >= 1.25) { const x = G3.cone(3.4, 0.5)[0]; if (x) { G3.hurt(x, 9, { stun: 0.8, dir: f.clone(), force: 8 }); Sfx.punch(x.pos); } this.rush = null; }
  },
  heavyGuard() { StandCtl.cd.ec3 = 12; this.guard = 4; this.talk('Heavy Guard, Master.'); FX.ring(Player.pos.clone().add(V3(0, 1, 0)).addScaledVector(StandCtl.fwd(), 1), '#8dff9a', 1.4, 0.4); },
  fullWeight() {
    const F = this.fz, p = this.fzPos(); if (!p) { Sfx.deny(); return; }
    const k = F.k || 0.7; StandCtl.cd.ec4 = 14; this.set(5, 0.6); this.talk('S-M-A-S-H!');
    const g = p.clone(); g.y = Math.max(ZG.groundAt(p.x, p.y, p.z), Phys.base(p.x, p.z)) + 0.03;
    if (F.car) { F.car.hit(90 * k, null, { byPlayer: true }); F.car.vel.set(0, 0, 0); }
    else if (F.x) { G3.hurt(F.x, 30 + 22 * k, { stun: 2.2, dir: V3(0, -1, 0), force: 1 }); }
    ECS.thud(g, 2); Sfx.noise({ type: 'lowpass', freq: 300, sweep: 80, q: 0.7, gain: 0.5 * Sfx.distGain(g), dur: 0.5 });
    if (typeof ksShock === 'function') ksShock(g, V3(0, 1, 0), 2.6, true, true); else FX.ring(g, '#8dff9a', 3, 0.5);
    FX.particles(g, 18, FX.geo.chunk, FX.mat('#7d7268'), 5, 0.8, 14); if (typeof OpenWorld !== 'undefined' && Game.mode === OpenWorld && g.distanceTo(Player.pos) < 16) OpenWorld.shake(0.5);
    HNet.emit({ k: 'e3w', p: HNet.a(g) }); this.endFreeze(false);
  },

  /* ================= the mic ================= */
  voice(text) {
    const t = String(text).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(); if (!t) return;
    const prev = this.vPrev; this.vPrev = t; let fresh = prev && t.startsWith(prev) ? t.slice(prev.length).trim() : t; if (!fresh) return;
    const now = performance.now(); if (now - this.vAt < 450) return; const S = ' ' + fresh + ' ';
    const am = S.match(/ (?:act|ack|acts|axe) (one|two|three|1|2|3|won|to|too|tree) /); if (am) { this.vAt = now; const n = { one: 1, won: 1, '1': 1, two: 2, to: 2, too: 2, '2': 2, three: 3, tree: 3, '3': 3 }[am[1]]; if (n && n !== this.form()) this.swap(n); return; }
    const f = this.form(), cd = StandCtl.cd;
    if (f === 3) {
      if (/freeze|frieze|frees|freez/.test(fresh)) { this.vAt = now; if (!this.fz && (cd.ec1 || 0) <= 0) this.freeze(); else if (this.fz && /full|weight|crush|smash/.test(fresh) && (cd.ec4 || 0) <= 0) this.fullWeight(); return; }
      if (/\brush\b/.test(fresh) && (cd.ec2 || 0) <= 0 && !this.rush) { this.vAt = now; this.startRush(); return; }
      if (/smash|crush|weight/.test(fresh) && this.fz && (cd.ec4 || 0) <= 0) { this.vAt = now; this.fullWeight(); }
      return;
    }
    if (f === 2) {
      const map = [[/boing|boyoyon|boyoing|bowing|bouncy|bounce/, 'BOING'], [/\bboom\b|doguon|dogon|doggone|kaboom/, 'BOOM'], [/sizzle|juu|\bju\b|\bjew\b|sizzling|burn/, 'SIZZLE'], [/whoosh|woosh|hyoo|hyuu|\bwind\b|swoosh/, 'WHOOSH']];
      for (const [re, w] of map) if (re.test(fresh)) { this.vAt = now; if ((cd.ec1 || 0) <= 0) this.fire(w); return; }
      return;
    }
    // ACT1: the last real word you said becomes the sound
    const W = fresh.split(' ').filter(w => /^[a-z]{2,12}$/.test(w) && !['the', 'and', 'a', 'to', 'of', 'it', 'is', 'echoes', 'echo', 'um', 'uh'].includes(w));
    const w = W[W.length - 1]; if (w) { this.vAt = now; this.say1(w.toUpperCase()); }
  }
};
const EC_LINES = ['3 FREEZE!', 'FREEZE RUSH!', 'Heavy Guard, Master.', 'S-M-A-S-H!', "It's too far, Master.", 'Done, Master.', 'Releasing, Master.', 'Yes, Master.', 'At your service, Master.', 'Your orders, Master?'];
KITS.ec1 = KITS.ec2 = KITS.ec3 = ECK;

/* ======================= stealing it, seeing through it ======================= */
if (typeof BORROW !== 'undefined') {
  BORROW.ec1 = { name: 'Sound word', start() { const r = ECK.aim(50); if (!r) return null; ECS.word('BOOM', r.p, 3); FX.text(r.p.clone().add(V3(0, 0.6, 0)), 'BOOM!', ecCol('BOOM'), 0.6, 1); ECK.distract(r.p, 14, 5); if (r.x) G3.stun(r.x, 1); return { t: 0, act: 3 }; }, tick(s, dt) { s.t += dt; return s.t > 0.4; } };
  BORROW.ec2 = { name: 'BOOM', start() { const r = ECK.aim(40); if (!r || !r.x) return null; ECK.trigger('BOOM', r.x, r.p, V3(0, 1, 0), Player.forward(), true); return { t: 0, act: 2 }; }, tick(s, dt) { s.t += dt; return s.t > 0.4; } };
  BORROW.ec3 = { name: '3 Freeze', start() { const x = G3.ray(9, 0.9).x; if (!x) return null; G3.stun(x, 2.5); G3.hurt(x, 12, { stun: 2.5 }); ECS.thud(G3.chest(x), 1.2); FX.text(G3.chest(x).add(V3(0, 0.6, 0)), '3 FREEZE', '#8dff9a', 0.4, 1.2); return { t: 0, act: 3 }; }, tick(s, dt) { s.t += dt; return s.t > 0.5; } };
}
if (typeof PSense !== 'undefined') {
  PSense.ec1 = function (dt) { let n = 0; for (const m of ECW.mine(1)) { const p = ECW.pos(m); if (!p) continue; this.mark('wave', p, ecCol(m.w), 0.6, 0.85); for (const B of this.people(dt, 60)) if (B.x.pos.distanceTo(p) < 14) { n++; this.mark('ping', G3.chest(B.x), '#8dff9a', 0.4, 0.7 * this.fade(B.d, 60)); } } return n ? `${n} near your words` : 'Write words, then listen through them'; };
  PSense.ec2 = function (dt) { const w = ECW.mine(2)[0]; if (w) this.mark('wave', w.p, ecCol(w.w), 0.6, 0.85); let n = 0; for (const B of this.people(dt, 30)) { if (B.sp < 0.5) continue; n++; this.mark('ping', G3.chest(B.x), '#9be07a', 0.32, 0.55 * this.fade(B.d, 30)); } return n ? `${n} moving` : ''; };
  PSense.ec3 = function (dt) { const p = ECK.fzPos(); if (p) this.mark('ring', p, '#8dff9a', 1.0, 0.9); let n = 0; for (const B of this.people(dt, 9)) { n++; this.mark('ring', G3.chest(B.x), '#e9edee', 0.4, 0.6 * this.fade(B.d, 9)); } return n ? `${n} within 9 m` : ''; };
}

/* ======================= what others send ======================= */
HNet.on.ecm = (d, peer, rp) => {
  if (!ecOkWord(d.w) || typeof d.id !== 'string' || d.id.length > 60 || ECW.find(d.id)) return; const p = HNet.v(d.p); if (!p || p.distanceTo(Player.pos) > 200) return;
  const a = d.a === 2 ? 2 : 1, o = { id: d.id, a, w: d.w, own: false, by: peer };
  if (d.h != null) { if (d.h === HNet.me()) { o.me = true; ECME.mark(d.id, d.w, peer); } else { const v = HNet.remotes().get(d.h); if (!v) return; o.rp = v; } }
  else if (d.e != null && HNet.heist()) { const e = Enemies.byId && Enemies.byId.get(d.e); if (e) o.x = e; else { o.p = p; o.n = V3(0, 1, 0); } }
  else { const n = HNet.v(d.n); o.p = p; o.n = n && n.lengthSq() > 0.5 ? n.normalize() : V3(0, 1, 0); }
  ECW.add(o); if (!o.me) ECS.scratch(p); void rp;
};
HNet.on.ecx = (d, peer) => { if (!Array.isArray(d.ids)) return; for (const id of d.ids.slice(0, 8)) { const m = ECW.find(id); if (m && m.by === peer) ECW.drop(m, true); } };
HNet.on.ecw = (d, peer) => { const m = ECW.find(d.id); if (m && m.by === peer && ecOkWord(d.w)) { ECW.reword(m, d.w); if (m.me) { const q = ECME.marks.get(m.id); if (q) q.w = d.w; } } };
HNet.on.ecb = (d, peer) => { if (!Array.isArray(d.ids)) return; d.ids.slice(0, 8).forEach((id, i) => { const m = ECW.find(id); if (!m || m.by !== peer) return; m.lv = clamp((Array.isArray(d.lv) ? +d.lv[i] : 1) || 1, 1, 5); ECK.boom(m, false); }); };
HNet.on.ecf = d => { const a = HNet.v(d.a), p = HNet.v(d.p); if (a && p && ecOkWord(d.w) && a.distanceTo(Player.pos) < 120 && a.distanceTo(p) < 60) ECX.fly(a, p, d.w, null); };
HNet.on.ect = (d, peer) => { const p = HNet.v(d.p); if (!p || !EC_WORDS2.includes(d.w) || p.distanceTo(Player.pos) > 120) return; const m = d.id && ECW.find(d.id); if (m && m.by === peer) m.pulse = 1; ECK.fx(d.w, p); };
HNet.on.ecj = d => { const p = HNet.v(d.p); if (!p || p.distanceTo(Player.pos) > 120) return; ECK.fx('BOING', p.clone().add(V3(0, 0.3, 0))); const o = ECT.decal('BOING', p, V3(0, 1, 0), 0.6); FX.add(o, 1.2, e => { e.obj.material.opacity = 1 - e.t / e.life; if (e.t >= e.life - 0.02) e.obj.material.dispose(); }); };
HNet.on.e3f = (d, peer, rp) => {
  const p = HNet.v(d.p); if (!p || p.distanceTo(Player.pos) > 160) return; const k = clamp(+d.w || 0.5, 0.2, 1);
  if (d.to != null) { if (d.to === HNet.me()) { ECME.freeze(k, peer); return; } const v = HNet.remotes().get(d.to); if (v) ECF.vis('p:' + d.to, () => v.pos.clone().add(V3(0, 1.2, 0)), k); return; }
  ECF.vis('n:' + peer, () => p, k); void rp;
};
HNet.on.e3x = (d, peer) => { if (d.to === HNet.me()) { ECME.unfreeze(); ECF.end('me'); } else if (d.to != null) ECF.end('p:' + d.to); else ECF.end('n:' + peer); };
HNet.on.e3s = (d, peer, rp) => { const s = EC_LINES[d.i | 0]; if (!s || !rp || !rp.stand || typeof HTalk === 'undefined') return; const st = rp.stand, at = () => st.root.parent ? st.root.position.clone().add(V3(0, 1.45, 0)) : null; if (!at() || at().distanceTo(Player.pos) > 60) return; HTalk.say('ec3:' + peer, at, s, { life: 2.4 }); ECS.blip(at(), s.length / 4); };
HNet.on.e3w = d => { const p = HNet.v(d.p); if (!p || p.distanceTo(Player.pos) > 120) return; ECS.thud(p, 2); if (typeof ksShock === 'function') ksShock(p, V3(0, 1, 0), 2.6, true, true); FX.particles(p, 18, FX.geo.chunk, FX.mat('#7d7268'), 5, 0.8, 14); };

/* ======================= wiring ======================= */
{
  const warn = e => { if (!ECK._w || performance.now() - ECK._w > 4000) { ECK._w = performance.now(); console.warn('echoes', e); } };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments), d = Math.min(dt, 0.05); try { ECW.update(d); ECX.update(d); ECF.update(d); ECME.update(d); } catch (e) { warn(e); } return r; };
  // the voice link goes on after the voices are placed where people stand
  if (typeof VC !== 'undefined') { const vu0 = VC.update; VC.update = function () { const r = vu0.apply(this, arguments); try { ECV.update(); } catch (e) { warn(e); } return r; }; }
  // what you say: ACT2's words, ACT3's freeze, ACT1's sounds, "ACT 2" to swap
  if (typeof VCall !== 'undefined') { const h0 = VCall.hear; VCall.hear = function (text) { try { if (text && ECK.on()) ECK.voice(text); } catch (e) { warn(e); } return h0.apply(this, arguments); }; }
  // the ACT you used last comes out; it goes back to the one you own when it goes away
  const su0 = StandCtl.summon;
  StandCtl.summon = function () {
    const top = ECK.top(), own = this.id;
    if (top > 0 && own && STANDS[own] && STANDS[own].feat === 'ec9' && !this.summoned) this.id = 'ec' + ECK.pref();
    const r = su0.apply(this, arguments); if (!this.summoned && top > 0) this.id = Save.data.eq.stand;
    else if (this.summoned && this.id === 'ec3' && top) setTimeout(() => { if (ECK.on() && ECK.form() === 3) ECK.talk(EC_LINES[7 + Math.floor(Math.random() * 3)]); }, 450);
    return r;
  };
  const ds0 = StandCtl.desummon;
  StandCtl.desummon = function () {
    const was = this.summoned && ECK.on(); if (was) { ECK.reset(); const L = ECW.mine(); if (L.length) ECK.unmark(L); }
    const r = ds0.apply(this, arguments);
    if (was && this.id && /^ec[123]$/.test(this.id)) { const own = Save.data.eq.stand; if (own && STANDS[own]) this.id = own; }
    return r;
  };
  // no fall damage off a BOING
  if (typeof Realism !== 'undefined' && Realism.landed) { const ld0 = Realism.landed; Realism.landed = function (v) { if (ECK.soft > 0) { ECK.soft = 0; v = Math.max(v, -10); } return ld0.call(this, v); }; }
  // 3 Freeze on me: slow, heavy, no jumping; a car I'm driving grinds to a halt
  const pu0 = Player.update;
  Player.update = function (dt) {
    const F = ECME.fz; if (!F) return pu0.apply(this, arguments);
    const s0 = this.speedMul, k = 1 - 0.82 * F.k; this.speedMul = s0 * k;
    try { return pu0.apply(this, arguments); } finally {
      if (this.speedMul === s0 * k) this.speedMul = s0;
      if (this.vel.y > 0.5 && F.k > 0.45) this.vel.y = Math.min(this.vel.y, 1.2 * (1 - F.k)); this.vel.y -= 16 * F.k * dt;
      if (typeof OpenWorld !== 'undefined' && OpenWorld.car && OpenWorld.car.vel) OpenWorld.car.vel.multiplyScalar(Math.exp(-5 * F.k * dt));
    }
  };
  const wipe = () => { try { ECK.reset(); ECW.clear(); ECX.clear(); ECF.clear(); ECME.clear(); ECV.off(); } catch (e) { warn(e); } };
  const sw0 = Game.setWorld; Game.setWorld = function () { wipe(); return sw0.apply(this, arguments); };
  const clr0 = SK.clear; SK.clear = function () { ECK.reset(); return clr0.apply(this, arguments); };
  const ox0 = OpenWorld.exit; OpenWorld.exit = function () { wipe(); return ox0.apply(this, arguments); };
  if (typeof Heist !== 'undefined') { const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) wipe(); return r; }; }
  if (typeof StandPvp !== 'undefined') { const up0 = StandPvp.update; StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.feat === 'ec9') { this.a0 = StandCtl.summoned ? (StandCtl.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); }; }
  // who I've written on, so their game links our voices too
  const pr0 = SK.presence;
  SK.presence = function () { const X = pr0.apply(this, arguments); if (ECV.mine && ECV.mine.size) X.ecm = [...ECV.mine].slice(0, 3); return X; };
  const tg0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (ECK.on()) {
      const f = ECK.form();
      if (f === 1) { const L = ECW.mine(1), n = ECV.links.size; s = L.length ? `ACT1 · ${L.length} word${L.length > 1 ? 's' : ''} written${n ? ` · voice link: ${n}` : ''}` : `ACT1 · word: ${EC_WORDS1[ECK.word]}`; }
      else if (f === 2) { const w = ECW.mine(2)[0]; s = w ? `ACT2 · ${w.w} planted · ${w.uses} left` : 'ACT2 · one word at a time'; }
      else s = ECK.fz ? `ACT3 · 3 FREEZE · ${Math.round((ECK.fz.k || 0.5) * 100)}%` : ECK.rush ? 'ACT3 · FREEZE RUSH' : ECK.guard > 0 ? 'ACT3 · HEAVY GUARD' : 'ACT3';
    }
    if (!s) return tg0.apply(this, arguments);
    const el = this.ui().tag; if ($('#hud').hidden) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  const rd0 = RemotePlayer.prototype.dispose; RemotePlayer.prototype.dispose = function () { for (const m of ECW.L.slice()) if (m.rp === this || m.by === this.peer) ECW.drop(m); ECF.end('p:' + this.peer); ECF.end('n:' + this.peer); if (ECME.fz && ECME.fz.by === this.peer) ECME.unfreeze(); return rd0.apply(this, arguments); };
  if (typeof STAND_CALLS !== 'undefined') { STAND_CALLS.ec1 = STAND_CALLS.ec2 = STAND_CALLS.ec3 = ['echoes', 'echos', 'echoes act one', 'echoes act two', 'echoes act three', 'ekoozu', 'エコーズ']; }
}
