'use strict';
/* =====================================================================
   casing.js: universal casing moves.
   Part 9 Stands (November Rain, Hustle, Big Mouth, Matte Kudasai, Smooth Operators) keep their own
   casing moves. Every other Stand (Star Platinum, The World, and any to come) uses these instead:
   buy them from Charming Man (Casing Moves tab), put two in your slots, and use them on 3 and 4
   while casing (unmasked, Stand away).
   ===================================================================== */
const PT9_STANDS = ['nr', 'hustle', 'bigmouth', 'matte', 'smooth'];
/* these have no body of their own that could step out and do it */
const CASE_NOGHOST = ['hp', 'as', 'ct', 'sfy', 'sxp', 'wa', 'sm'];
const CASE_MOVES = {
  sight: { name: 'Stand Sight', price: 2500, cd: 20, desc: 'For 6 seconds your Stand shows you every guard nearby through walls, and marks each live camera.' },
  reach: { name: 'Long Reach', price: 4000, cd: 12, desc: 'Your Stand reaches out and takes one piece of loot within 3.5 m. Nobody really sees how.' },
  flick: { name: 'Pebble Flick', price: 1500, cd: 8, desc: 'Your Stand flicks a pebble where you aim. Guards and bystanders near it turn to the noise for 6 seconds.' },
  glass: { name: 'Glass Tap', price: 2000, cd: 6, desc: 'Your Stand taps out a pane of glass you aim at (up to 8 m). It comes down without a sound.' },
  step: { name: 'Quiet Step', price: 3000, cd: 16, desc: 'For 8 seconds you move 30% faster while staying unmasked.' },
  cam: { name: 'Camera Snap', price: 3500, cd: 30, desc: 'Aim at a security camera within 14 m. Your Stand reaches out and snaps it, and it stays dead.' }
};
/* icons on the 24 grid, drawn, no glyphs */
Object.assign(Icon.P, {
  csSight: [['M2.5 12c2.6-4.3 5.8-6.4 9.5-6.4s6.9 2.1 9.5 6.4c-2.6 4.3-5.8 6.4-9.5 6.4S5.1 16.3 2.5 12z', 's'], ['M12 8.9a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2z', 'f']],
  csReach: [['M4 20l6.2-6.2M10.2 13.8c-.9-1.6-.6-3.4.7-4.7l3.6-3.6M14.5 5.5l1.6-1.6M16.6 7.4l2-2M18.3 9.6l2-2M12.6 8.9l5.3 5.3c.8.8.8 2 0 2.8l-.7.7c-1.5 1.5-3.9 1.5-5.4 0', 's']],
  csFlick: [['M8.5 14.5a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z', 'f'], ['M12.5 13.2l5.5-5.5M14.6 16.4l5.6-2.6M11 11.2l2.4-6.6', 's']],
  csGlass: [['M5 3.5h14v17H5z', 's'], ['M12 3.5l-1.6 5.2 3 2.4-2.6 4 1.4 5.4M10.4 8.7L5 10.4M13.4 11.1l5.6-1.6M10.8 15.1L5 17', 's']],
  csStep: [['M8.6 3.2c1.9 0 3.1 2 3.1 4.6 0 2.8-1.3 4.9-3.1 4.9S5.5 10.6 5.5 7.8c0-2.6 1.2-4.6 3.1-4.6zM6.4 14.3h4.4l-.4 3.3a1.8 1.8 0 0 1-3.6 0z', 'f'], ['M15.6 8.6c1.9 0 3.1 2 3.1 4.6 0 2.8-1.3 4.9-3.1 4.9s-3.1-2.1-3.1-4.9c0-2.6 1.2-4.6 3.1-4.6zM13.4 19.6h4.4l-.3 1.4a1.9 1.9 0 0 1-3.8 0z', 'f']],
  csCam: [['M3.5 7.5l12-3 1.4 5.6-12 3z', 'fs'], ['M16.9 10.1l3.6 1.6-.8 3.2-3.8-.4M8.8 11.6l1.2 4.9H6.6M6.6 13.6v5.6', 's']]
});
const CASE_ICON = { sight: 'csSight', reach: 'csReach', flick: 'csFlick', glass: 'csGlass', step: 'csStep', cam: 'csCam' };

const CASE = {
  ghostM: null, sightT: 0, stepT: 0, stepOn: false, hls: [], marks: [],
  st() {
    const s = Save.data;
    if (!s.casing || typeof s.casing !== 'object') s.casing = { owned: [], eq: [null, null] };
    const c = s.casing;
    c.owned = (Array.isArray(c.owned) ? c.owned : []).filter(id => CASE_MOVES[id]);
    if (!Array.isArray(c.eq)) c.eq = [null, null];
    c.eq = [0, 1].map(i => c.owned.includes(c.eq[i]) ? c.eq[i] : null);
    return c;
  },
  uses(standId) { return !!standId && !!STANDS[standId] && !PT9_STANDS.includes(standId); },
  ckeys() { const e = this.st().eq; return [['3', e[0] ? CASE_MOVES[e[0]].name : 'Empty slot'], ['4', e[1] ? CASE_MOVES[e[1]].name : 'Empty slot']]; },
  rows(cd) { const e = this.st().eq; return e.map((id, i) => [String(i + 3), id ? CASE_MOVES[id].name : 'Empty (Charming Man sells casing moves)', id ? cd['cs_' + id] : 0, id ? CASE_MOVES[id].cd : 1]); },
  run(skip) {
    const e = this.st().eq;
    for (const [i, key] of [[0, 'Ability3'], [1, 'Ability4']]) {
      if (i === skip || !Input.pressed(key)) continue;
      const id = e[i];
      if (!id) { UI.toast('No casing move in that slot. Charming Man sells them.', '', 1800); Sfx.deny(); continue; }
      const k = 'cs_' + id;
      if ((StandCtl.cd[k] || 0) > 0) { Sfx.deny(); continue; }
      if (this.use(id)) StandCtl.cd[k] = CASE_MOVES[id].cd;
    }
  },
  aim(maxD) { const eye = R.camera.position.clone(), f = Player.forward(); return { eye, f, r: Combat.raycast(eye, f, maxD) }; },
  use(id) {
    if (id === 'sight') { this.sightT = 6; this.ghost(0); Sfx.tone({ freq: 380, to: 760, type: 'sine', gain: 0.06, dur: 0.4 }); UI.toast('Stand Sight', 'gold', 1200); return true; }
    if (id === 'reach') {
      if (!Heist.active) { UI.toast('Nothing worth taking here.', '', 1600); Sfx.deny(); return false; }
      if (Heist.myCarry()) { UI.toast("You're already carrying something.", '', 1600); Sfx.deny(); return false; }
      const eye = R.camera.position.clone(); let best = null, bd = 3.5;
      for (const L of Heist.loot) { if (L.state !== 0 || !Heist.accessible(L)) continue; const p = L.pos.clone().add(V3(0, 0.15, 0)), d = p.distanceTo(eye); if (d < bd && losClear(eye, p)) { bd = d; best = L; } }
      if (!best) { UI.toast('Nothing within reach.', '', 1600); Sfx.deny(); return false; }
      this.ghost(1, best.pos);
      const i = best.i; setTimeout(() => { if (Heist.active) Heist.request({ a: 'grab', i }); }, 180);
      Sfx.whoosh(); UI.toast('Taken. Nobody saw a thing.', 'gold', 1800); return true;
    }
    if (id === 'flick') {
      const { eye, f, r } = this.aim(30), p = r.point ? r.point.clone() : eye.clone().addScaledVector(f, 30);
      this.ghost(1, p);
      FX.particles(p, 5, FX.geo.chunk || FX.geo.spark, FX.mat('#8a8378'), 2.5, 0.35, 9);
      const k = Sfx.distGain ? Sfx.distGain(p) : 1; Sfx.noise({ type: 'bandpass', freq: 2400, q: 4, gain: 0.25 * k, dur: 0.05 }); Sfx.noise({ type: 'bandpass', freq: 1700, q: 4, gain: 0.18 * k, dur: 0.05, delay: 0.09 });
      const g = { p: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], r: 12, t: 6 };
      if (SX.world) SX.world('distract', g); else SX.distract(p, 12, 6);
      return true;
    }
    if (id === 'glass') {
      const { r } = this.aim(8);
      const g = r.glass && r.glass[0];
      if (!g) { UI.toast('Aim at glass within 8 m.', '', 1400); Sfx.deny(); return false; }
      this.ghost(1, r.point || null);
      SPK.quietGlass(g.i); return true;
    }
    if (id === 'step') { this.stepT = 8; Sfx.tone({ freq: 300, to: 520, type: 'triangle', gain: 0.05, dur: 0.25 }); UI.toast('Quiet Step: 8 seconds', 'gold', 1400); return true; }
    if (id === 'cam') {
      const W = World.cur, eye = R.camera.position.clone(), f = Player.forward(); let best = null, bt = 14.5;
      if (Heist.active && W && W.cams) for (const c of W.cams) {
        if (c.dead || Stealth.camOff(c)) continue;
        const cp = c.head.getWorldPosition(V3()), v = cp.clone().sub(eye), t = v.dot(f);
        if (t < 0.3 || t > bt || v.lengthSq() - t * t > 0.6 * 0.6 || !losClear(eye, cp)) continue;
        bt = t; best = { c, p: cp };
      }
      if (!best) { UI.toast('Aim at a live camera within 14 m.', '', 1600); Sfx.deny(); return false; }
      this.ghost(1, best.p);
      setTimeout(() => { if (Heist.active) Stealth.killCam(best.c.i, true); Sfx.noise({ type: 'bandpass', freq: 1800, q: 3, gain: 0.2, dur: 0.08 }); }, 220);
      return true;
    }
    return false;
  },
  /* the Stand shows itself for a moment beside you, doing the move */
  ghost(act, at) {
    if (!StandCtl.id || CASE_NOGHOST.includes(StandCtl.id)) return;
    if (!this.ghostM) { this.ghostM = { m: makeStand(StandCtl.id, StandCtl.skin), t: 0, act, at: null }; this.ghostM.m.root.scale.setScalar(0.01); R.scene.add(this.ghostM.m.root); }
    const G = this.ghostM; G.t = Math.min(G.t, 0.12); G.act = act; G.at = at ? at.clone() : null;
  },
  tick(dt) {
    const G = this.ghostM;
    if (G) {
      G.t += dt;
      const f = StandCtl.fwd(), r = SK.right(f), tp = Player.pos.clone().addScaledVector(r, 0.55).addScaledVector(f, 0.15); tp.y += 0.12;
      G.m.root.position.copy(tp);
      const aim = G.at || tp.clone().addScaledVector(f, 5); G.m.root.rotation.y = Math.atan2(aim.x - tp.x, aim.z - tp.z);
      G.m.root.scale.setScalar(G.t < 0.12 ? Math.max(0.01, G.t / 0.12) : G.t > 0.9 ? Math.max(0.01, 1 - (G.t - 0.9) / 0.2) : 1);
      StandCtl.poseModel(G.m, G.act, SK.t);
      if (G.t > 1.1) { if (G.m.root.parent) G.m.root.parent.remove(G.m.root); this.ghostM = null; }
    }
    // Stand Sight: guards glow through walls, cameras get a red ring
    if (this.sightT > 0) {
      this.sightT -= dt;
      for (const e of Enemies.list) {
        if (e.dead || !e.hum || e._csHl === false) continue;
        if (!(e.type === 'guard' || e.ow === 'cop' || e.ow === 'gang') || e.pos.distanceTo(Player.pos) > 45) continue;
        if (!e._csHl) { e._csHl = addHighlight(e.hum); this.hls.push(e); }
        e._csHl.set(true, '#ffd36b');
      }
      if ((this._ringT = (this._ringT || 0) - dt) <= 0) {
        this._ringT = 0.9; const W = World.cur;
        if (W && W.cams) for (const c of W.cams) if (!c.dead && !Stealth.camOff(c) && c.pos.distanceTo(Player.pos) < 45) FX.ring(c.head.getWorldPosition(V3()), '#ff3b30', 0.9, 0.8);
      }
      if (this.sightT <= 0) { for (const e of this.hls) if (e._csHl) e._csHl.set(false); this.hls = []; }
    }
    // Quiet Step
    if (this.stepT > 0) {
      this.stepT -= dt;
      if (!this.stepOn) { this.stepOn = true; Player.speedMul *= 1.3; }
      if (this.stepT <= 0 || !SK.casing()) { this.stepT = 0; }
    }
    if (this.stepOn && this.stepT <= 0) { this.stepOn = false; Player.speedMul = Math.max(0.2, Player.speedMul / 1.3); }
  },
  clear() {
    if (this.ghostM) { if (this.ghostM.m.root.parent) this.ghostM.m.root.parent.remove(this.ghostM.m.root); this.ghostM = null; }
    for (const e of this.hls) if (e._csHl) e._csHl.set(false); this.hls = []; this.sightT = 0;
    if (this.stepOn) { this.stepOn = false; Player.speedMul = Math.max(0.2, Player.speedMul / 1.3); } this.stepT = 0;
  },
  /* ---- Charming Man's Casing Moves tab ---- */
  render(b, redraw) {
    const s = Save.data, c = this.st(), st = s.eq.stand;
    b.append(h('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px' }, h('div', { class: 'cap' }, 'Casing moves'), h('div', { class: 'money' }, fmtMoney(s.money))));
    const who = st && STANDS[st] ? (this.uses(st) ? `Your Stand, ${STANDS[st].name}, uses these while casing: slot 1 on 3, slot 2 on 4.` : `${STANDS[st].name} is a Part 9 Stand and keeps its own casing moves. These are for every other Stand.`) : 'For every Stand outside Part 9 (Star Platinum, The World). Use them while casing: slot 1 on 3, slot 2 on 4.';
    b.append(h('div', { class: 'muted', style: 'font-size:13px;margin-bottom:10px;max-width:760px' }, who));
    const slots = h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px' });
    for (const i of [0, 1]) {
      const id = c.eq[i];
      slots.append(h('div', { class: 'box', style: 'padding:10px 14px;flex:1 1 260px;display:flex;align-items:center;gap:10px' },
        h('span', { style: 'color:var(--gold);font-weight:900' }, `SLOT ${i + 1} · KEY ${typeof Binds !== 'undefined' ? Binds.label('Ability' + (i + 3)) : i + 3}`),
        id ? Icon.el(CASE_ICON[id], 20, '#ffd36b') : null, h('span', { style: 'font-weight:800' }, id ? CASE_MOVES[id].name : 'Empty'),
        id ? h('button', { class: 'btn', style: 'margin-left:auto;padding:4px 10px;font-size:12px', onclick: () => { c.eq[i] = null; Save.write(); Sfx.click(); redraw(); } }, 'Remove') : null));
    }
    b.append(slots);
    const g = h('div', { class: 'grid' });
    for (const id in CASE_MOVES) {
      const M = CASE_MOVES[id], has = c.owned.includes(id), slot = c.eq.indexOf(id);
      const foot = h('div', { class: 'pr' });
      if (!has) {
        const btn = h('button', { class: 'btn gold', disabled: s.money < M.price }, 'Buy');
        btn.onclick = () => { if (s.money < M.price) { Sfx.deny(); return; } s.money -= M.price; c.owned.push(id); const e = c.eq.indexOf(null); if (e >= 0) c.eq[e] = id; Save.write(); Sfx.buy(); UI.toast(`Bought ${M.name}.`, 'gold'); if (typeof Hub !== 'undefined' && Hub.refreshHud) Hub.refreshHud(); redraw(); };
        foot.append(h('span', { class: 'money' }, fmtMoney(M.price)), h('span', { style: 'flex:1' }), btn);
      } else {
        foot.append(h('span', { class: 'muted', style: 'font-size:12px' }, slot >= 0 ? `In slot ${slot + 1}` : 'Owned'), h('span', { style: 'flex:1' }));
        for (const i of [0, 1]) if (slot !== i) foot.append(h('button', { class: 'btn', style: 'padding:4px 10px;font-size:12px;margin-left:4px', onclick: () => { const o = c.eq.indexOf(id); if (o >= 0) c.eq[o] = c.eq[i]; c.eq[i] = id; Save.write(); Sfx.click(); redraw(); } }, `Slot ${i + 1}`));
      }
      g.append(h('div', { class: 'box card' + (slot >= 0 ? ' sel' : '') },
        h('div', { class: 'icon', style: 'display:flex;align-items:center;justify-content:center;height:64px' }, Icon.el(CASE_ICON[id], 44, has ? '#ffd36b' : '#e8e2d4')),
        h('div', { class: 't' }, M.name), h('div', { class: 's' }, `Casing move · ${M.cd}s cooldown`), h('div', { class: 'd', style: 'font-size:13px' }, M.desc), foot));
    }
    b.append(g);
  }
};

/* every Stand outside Part 9 uses these for casing */
{
  const wired = new Set();
  const wire = () => {
    for (const id in STANDS) {
      if (!CASE.uses(id)) continue;
      const K = KITS[STANDS[id].kit]; if (!K || wired.has(K)) continue; wired.add(K);
      // a Stand with a casing move of its own has it on 3 until you put a bought one there
      const in0 = K.innate ? K.casing : null, ck0 = K.innate ? K.ckeys : null, mine = () => !!in0 && !CASE.st().eq[0];
      K.casing = function (dt) { if (mine()) { in0.call(this, dt); CASE.run(0); } else CASE.run(); };
      Object.defineProperty(K, 'ckeys', { get() { const c = CASE.ckeys(); return mine() ? [ck0[0], c[1]] : c; }, configurable: true });
      const rows0 = K.rows;
      K.rows = function (cd, mode) { if (mode !== 'battle') { const c = CASE.rows(cd); return mine() ? [rows0.call(this, cd, 'casing')[0], c[1]] : c; } return rows0.call(this, cd, mode); };
    }
  };
  wire();
  const gf0 = Game.frame;
  let late = false; // Stands from files that load after this one
  Game.frame = function (dt) { if (!late) { late = true; wire(); } const r = gf0.apply(this, arguments); try { CASE.tick(dt); } catch (e) { console.warn('CASE', e); } return r; };
  const sw0 = Game.setWorld;
  Game.setWorld = function () { CASE.clear(); return sw0.apply(this, arguments); };
  // Charming Man gets a Casing Moves tab
  const om0 = UI.openMenu;
  UI.openMenu = function (o) {
    if (o && o.who === 'Charming Man' && Array.isArray(o.tabs) && !o.tabs.some(t => t.id === 'casing')) {
      o.tabs = o.tabs.concat([{ id: 'casing', label: 'Casing Moves' }]);
      const r0 = o.render;
      o.render = (b, tab, redraw) => tab === 'casing' ? CASE.render(b, redraw) : r0(b, tab, redraw);
    }
    return om0.apply(this, arguments);
  };
  // saves keep only real moves
  const ss0 = sanitizeSave;
  sanitizeSave = function (s) { const r = ss0(s); try { if (s.casing) { const sv = Save.data; Save.data = s; CASE.st(); Save.data = sv; } } catch (e) { } return r; };
}
