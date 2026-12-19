/* =====================================================================
   HORRIBLE: the rarity nobody asks for
   Below Rare. The Stands in it don't work for you, you work for them:
   Cheap Trick (cheaptrick.js) and Super Fly (superfly.js).
   This file holds what the two share: the rarity's colours and lines,
   messages to other players, speech bubbles, the gibbering voice, dried
   husks, and the look-alikes other players see in place of my NPCs.
   ===================================================================== */

/* ---------------- the rarity ---------------- */
ROLL_PAL.horrible = { glow: '#a3b51f', edge: '#4d5a0c', core: '#f3f6cf', beam: '#c3d13a', spark: '#dbe58a', duo: 1, sh: [0.04, 0.05, 0.0], mid: [0.46, 0.5, 0.26], hi: [0.95, 0.97, 0.8], wash: [0.88, 0.92, 0.68], washAmt: 0.4, fill: 0.45, haze: 0.42, chord: [110, 117, 156, 165, 220, 233] };
ROLL_LINES.horrible = {
  paco: "Hermano. Put that back. Can you put that back?",
  jodio: "Oh no. Oh, that's bad. Nobody stand behind... actually, nobody stand anywhere.",
  dragona: "I'm sorry. I am so sorry. That is the opposite of smooth.",
  charming: 'No refunds! I mean it. I have never meant it more.',
  usagi: "H-horrible?! That's a real tier?! I thought that was a typo!"
};
ROLL_TALKERS.horrible = 2;
if (!ROLL_ASK.includes('horrible')) ROLL_ASK.push('horrible');

/* ---------------- messages to everyone else, in Oahu and in heists ---------------- */
const HNet = {
  on: {},
  live() { return typeof Coop !== 'undefined' && Coop.live() && Game.mode === OpenWorld; },
  heist() { return typeof Heist !== 'undefined' && Heist.active && !Heist.solo; },
  remotes() { return this.live() ? Coop.remotes : this.heist() ? Heist.remotes : HNet._none; },
  _none: new Map(),
  me() { return this.live() ? Coop.me() : typeof Net !== 'undefined' ? Net.myPeer : null; },
  emit(d) { if (this.live()) Coop.emit('fx', d); else if (this.heist()) Net.pemit('fx', d); },
  recv(d, peer) { const f = this.on[d.k]; if (f) try { f(d, peer, this.remotes().get(peer) || null); } catch (e) { console.warn('horrible', d.k, e); } },
  v(a) { return Array.isArray(a) && a.length === 3 && a.every(q => Number.isFinite(q) && Math.abs(q) < 5000) ? V3(a[0], a[1], a[2]) : null; },
  a(p) { return [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]; }
};
{
  const ofx0 = Coop.onFx;
  Coop.onFx = function (m) { const d = (m && m.data) || {}; if (HNet.on[d.k]) { if (!m.sameTab && this.live()) HNet.recv(d, m.peer); return; } return ofx0.apply(this, arguments); };
  const sfx0 = SK.onFx;
  SK.onFx = function (d, peer) { if (d && HNet.on[d.k]) { if (HNet.heist()) HNet.recv(d, peer); return; } return sfx0.apply(this, arguments); };
}

/* ---------------- how each NPC was made, so another player's game can draw the same person ---------------- */
{
  const c0 = makeCivilian; makeCivilian = function (seed, look) { const h = c0.apply(this, arguments); if (h) h._mk = ['c', +(+seed || 0).toFixed(6), look || 'guest']; return h; };
  if (typeof makeOfficer === 'function') { const o0 = makeOfficer; makeOfficer = function (kind, seed) { const h = o0.apply(this, arguments); if (h) h._mk = ['o', +(+seed || 0).toFixed(6), kind]; return h; }; }
  if (typeof makeHowler === 'function') { const w0 = makeHowler; makeHowler = function (model, seed) { const h = w0.apply(this, arguments); if (h) h._mk = ['h', +(+seed || 0).toFixed(6), model]; return h; }; }
}
function remakeNPC(mk) {
  try {
    if (Array.isArray(mk) && Number.isFinite(mk[1])) {
      if (mk[0] === 'c') return makeCivilian(mk[1], ['guest', 'staff'].includes(mk[2]) ? mk[2] : 'guest');
      if (mk[0] === 'o' && ['cop', 'dea', 'swat'].includes(mk[2])) return makeOfficer(mk[2], mk[1]);
      if (mk[0] === 'h' && ['grunt', 'heavy'].includes(mk[2])) return makeHowler(mk[2], mk[1]);
    }
  } catch (e) { }
  return makeCivilian(0.37, 'guest');
}

/* ---------------- speech: a bubble over whoever is talking, and a voice that isn't words ---------------- */
const HTalk = {
  list: [],
  tex(text, loud) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), F = loud ? "40px 'Dela Gothic One', sans-serif" : "900 40px Nunito, sans-serif", W = 560;
    g.font = F; const words = String(text).split(' '), lines = ['']; let mw = 0;
    for (const w of words) { const t = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w; if (g.measureText(t).width > W && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; }
    for (const l of lines) mw = Math.max(mw, g.measureText(l).width);
    const pw = Math.ceil(mw + 60), ph = lines.length * 48 + 34; c.width = pw + 12; c.height = ph + 46;
    g.font = F; g.lineJoin = 'round'; const x = 6, y = 6, r = 26;
    const path = () => { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + pw - r, y); g.quadraticCurveTo(x + pw, y, x + pw, y + r); g.lineTo(x + pw, y + ph - r); g.quadraticCurveTo(x + pw, y + ph, x + pw - r, y + ph); g.lineTo(x + pw * 0.5 + 26, y + ph); g.lineTo(x + pw * 0.5 - 4, y + ph + 34); g.lineTo(x + pw * 0.5 - 6, y + ph); g.lineTo(x + r, y + ph); g.quadraticCurveTo(x, y + ph, x, y + ph - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); };
    path(); g.fillStyle = '#f7f5dd'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2b300f'; g.stroke();
    g.fillStyle = loud ? '#8a1f1a' : '#23270c'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, x + pw / 2, y + 17 + 24 + i * 48));
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.k = [c.width / 48 * 0.11, c.height / 48 * 0.11]; return t;
  },
  /* at: a function giving where the tail points. key: one bubble per speaker */
  say(key, at, text, o = {}) {
    this.drop(key); const t = this.tex(text, o.loud), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
    s.center.set(0.5, 0); s.renderOrder = 30; const B = { key, at, s, t: 0, life: o.life || clamp(1.6 + text.length * 0.035, 2, 4.5), k: t.k, near: o.near || 0 }; R.scene.add(s); this.list.push(B); this.tick(0, B); return B;
  },
  drop(key) { for (let i = this.list.length - 1; i >= 0; i--) if (this.list[i].key === key) { const B = this.list[i]; if (B.s.parent) B.s.parent.remove(B.s); B.s.material.map.dispose(); B.s.material.dispose(); this.list.splice(i, 1); } },
  tick(dt, B) {
    const p = B.at(); B.t += dt; if (!p || B.t > B.life) return false;
    const d = p.distanceTo(R.camera.position), k = clamp(d / 7, 0.55, 6) * Math.min(1, B.t * 7 + 0.15) * (1 - smooth(clamp((B.t - B.life + 0.25) / 0.25, 0, 1)));
    B.s.position.copy(p); B.s.scale.set(Math.max(0.001, B.k[0] * k), Math.max(0.001, B.k[1] * k), 1); B.s.visible = d > 0.9 && d < 70; return true;
  },
  update(dt) { for (const B of this.list.slice()) if (!this.tick(dt, B)) this.drop(B.key); },
  clear() { for (const B of this.list.slice()) this.drop(B.key); },
  /* gibberish, one blip a syllable, always going up at the end */
  voice(n, at, o = {}) {
    const g = (o.gain || 1) * (at ? Sfx.distGain(at) : 1); if (g < 0.02) return; const N = clamp(Math.round(n / 4.2), 3, 16), b = o.pitch || 250; let t = 0;
    for (let i = 0; i < N; i++) { const last = i === N - 1, f = last ? b * 1.1 : b * rand(0.72, 1.35), d = last ? 0.2 : rand(0.05, 0.095); Sfx.tone({ freq: f, to: last ? b * 1.85 : f * rand(0.8, 1.15), type: 'sawtooth', gain: 0.045 * g, dur: d, delay: t }); Sfx.tone({ freq: f * 2.02, to: f * 1.9, type: 'square', gain: 0.012 * g, dur: d, delay: t }); t += d + rand(0.012, 0.05); }
  }
};

/* ---------------- what's left of somebody whose back was seen: dried out, the size of a doll ---------------- */
const Husk = {
  list: [],
  /* o: pos, yaw, hum (a fresh body to use up) */
  spawn(o) {
    const hum = o.hum; if (!hum) return null; const root = hum.root, mats = new Map();
    root.traverse(m => { if (m.isSprite) m.visible = false; if (m.isMesh && m.material && !Array.isArray(m.material)) { let c = mats.get(m.material); if (!c) { c = m.material.clone(); c._c0 = c.color ? c.color.clone() : null; mats.set(m.material, c); } m.material = c; m.castShadow = true; } });
    root.position.copy(o.pos); root.rotation.set(0, o.yaw, 0); root.visible = true; R.scene.add(root);
    const H = { hum, root, mats: [...mats.values()], t: 0, pos: o.pos.clone(), yaw: o.yaw, side: Math.random() < 0.5 ? 1 : -1, n: 0, life: o.life || 18, y: floorUnder(o.pos.clone().add(V3(0, 0.3, 0))) }; this.list.push(H); while (this.list.length > 10) this.kill(this.list[0]);
    const c = o.pos.clone().add(V3(0, 1, 0)), g = Sfx.distGain(c); FX.puff(c, '#8d8a5a', 1.5, 1); Sfx.tone({ freq: 340, to: 48, type: 'sawtooth', gain: 0.1 * g, dur: 1.1 }); Sfx.noise({ type: 'bandpass', freq: 2600, sweep: 500, q: 1.6, gain: 0.3 * g, dur: 0.9 });
    return H;
  },
  _c: new THREE.Color('#57452c'),
  update(dt) {
    for (const H of this.list.slice()) {
      H.t += dt; const k = smooth(clamp(H.t / 0.95, 0, 1)), f = clamp((H.t - 0.85) / 0.4, 0, 1), out = clamp((H.t - H.life) / 0.6, 0, 1), s = lerp(1, 0.3, k) * (1 - out);
      if (out >= 1) { this.kill(H); continue; }
      if (H.t < 1.4) { for (const m of H.mats) { if (m._c0) m.color.copy(m._c0).lerp(this._c, k); if (m.emissive) m.emissive.multiplyScalar(1 - k * 0.3); m.roughness = Math.max(m.roughness || 0, k); }
        H.hum.resetPose(); H.hum.set({ shL: [-0.9 * k, 0, 0.25 * k], shR: [-1.1 * k, 0, -0.3 * k], elL: [-2.1 * k, 0, 0], elR: [-1.9 * k, 0, 0], spine: [0.7 * k, 0, 0.12 * k * H.side], head: [0.5 * k, 0.2 * k * H.side, 0], hipL: [-1.2 * k, 0, 0.1], hipR: [-0.95 * k, 0, -0.1], kneeL: [1.9 * k, 0, 0], kneeR: [1.6 * k, 0, 0] });
        if (H.n < Math.floor(H.t / 0.09) && H.t < 0.95) { H.n++; const p = H.pos.clone().add(V3(rand(-0.2, 0.2), rand(0.3, 1.5) * (1 - k * 0.7), rand(-0.2, 0.2))); FX.particles(p, 2, FX.geo.chunk, FX.mat('#7a6238'), 1.2, 0.5); Sfx.noise({ type: 'highpass', freq: rand(2500, 5000), gain: 0.12 * Sfx.distGain(p), dur: 0.03 }); } }
      // a little hop, then over it goes
      H.root.scale.set(Math.max(0.001, s * (1 - k * 0.2)), Math.max(0.001, s), Math.max(0.001, s * (1 - k * 0.2))); H.root.rotation.set(0, H.yaw, 0); H.root.rotateZ(H.side * Math.PI / 2 * smooth(f)); H.root.position.set(H.pos.x, lerp(H.pos.y, H.y, k) + 0.07 * smooth(f) + Math.sin(f * Math.PI) * 0.14, H.pos.z);
    }
  },
  kill(H) { const i = this.list.indexOf(H); if (i >= 0) this.list.splice(i, 1); if (H.root.parent) H.root.parent.remove(H.root); if (H.hum.dispose) try { H.hum.dispose(); } catch (e) { } },
  clear() { for (const H of this.list.slice()) this.kill(H); }
};

/* ---------------- small shared pieces ---------------- */
const HUtil = {
  _y: new THREE.Vector3(0, -1, 0), _m: new THREE.Matrix4(),
  /* fingers (or a foot) along f, palm facing n */
  basis(f, n, out = new THREE.Quaternion()) { const y = f.clone().normalize().negate(), x = y.clone().cross(n); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize(); const z = x.clone().cross(y).normalize(); this._m.makeBasis(x, y, z); return out.setFromRotationMatrix(this._m); },
  /* two bones from S to T, the joint pushed toward pole. Everything in the same space */
  ik(L, T, pole, q) {
    const d0 = T.clone().sub(L.S), D = clamp(d0.length(), Math.abs(L.l1 - L.l2) + 0.004, L.l1 + L.l2 - 0.002); if (d0.lengthSq() < 1e-8) d0.set(0, -1, 0); d0.normalize();
    const a = (L.l1 * L.l1 + D * D - L.l2 * L.l2) / (2 * D), hh = Math.sqrt(Math.max(0, L.l1 * L.l1 - a * a)), p = pole.clone().addScaledVector(d0, -pole.dot(d0)); if (p.lengthSq() < 1e-6) p.set(0, 0, 1); p.normalize();
    const E = L.S.clone().addScaledVector(d0, a).addScaledVector(p, hh), W = L.S.clone().addScaledVector(d0, D);
    L.up.position.copy(L.S); L.up.quaternion.setFromUnitVectors(this._y, E.clone().sub(L.S).normalize()); L.lo.position.copy(E); L.lo.quaternion.setFromUnitVectors(this._y, W.clone().sub(E).normalize()); L.end.position.copy(W); if (q) L.end.quaternion.copy(q);
  },
  live(x) { return !!x && !x.dead && x.state !== 4; },
  key(id) { try { return Binds.label(id); } catch (e) { return id.replace('Key', '').replace('Ability', ''); } }
};
{
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { HTalk.update(dt); Husk.update(dt); } catch (e) { console.warn('horrible', e); } return r; };
  const sw0 = Game.setWorld;
  Game.setWorld = function () { try { HTalk.clear(); Husk.clear(); } catch (e) { } return sw0.apply(this, arguments); };
}
