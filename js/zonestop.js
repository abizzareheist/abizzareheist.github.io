'use strict';
/* =====================================================================
   zonestop.js
   1. The World's time stop holds a space, not the whole map. Everything
      within TSZ.R of where it was cast stands still; past that edge the
      world carries on. From outside you see a grey dome; inside it the
      world is grey as before.
   2. The Stand HUD: no move squares along the bottom while a Stand is
      out (the panel on the right lists them), and the panel itself is
      cleaner, without the rarity.
   ===================================================================== */
const TSZ = {
  R: 26,
  inside(p) { return !!(TS.on && TS.center && p && Math.hypot(p.x - TS.center.x, p.z - TS.center.z) <= this.R && Math.abs(p.y - TS.center.y) < this.R); },
  meIn() { return this.inside(typeof OpenWorld !== 'undefined' && OpenWorld.pos ? OpenWorld.pos() : Player.pos); },
  /* run fn as if time were running (for things outside the zone) */
  thaw(fn) { const f = TS.frozen; TS.frozen = false; try { return fn(); } finally { TS.frozen = f; } },
  /* run a list-driven update with only the members outside the zone. At most `cap` of them hang there: past that the oldest run on */
  part: false,
  outside(obj, key, fn, posOf, cap) {
    const all = obj[key], keep = [], held = []; let over = 0;
    for (const x of all) (this.inside(posOf(x)) ? held : keep).push(x);
    if (cap && held.length > cap) { over = held.length - cap; for (let i = 0; i < over; i++) keep.push(held[i]); held.splice(0, over); }
    obj[key] = keep; const was = this.part; this.part = true;
    try { return this.thaw(fn); }
    finally {
      this.part = was; const left = new Set(obj[key]), had = new Set(all), still = new Set(held);
      const out = all.filter(x => still.has(x) || left.has(x)); for (const x of left) if (!had.has(x)) out.push(x);
      obj[key] = out;
    }
  },
  dome: null,
  makeDome() {
    const g = new THREE.Group(), U = this._geo || (this._geo = { s: Perf.shared(new THREE.SphereGeometry(1, 48, 24)), r: Perf.shared(new THREE.TorusGeometry(1, 0.004, 6, 96).rotateX(Math.PI / 2)) });
    const s = new THREE.Mesh(U.s, new THREE.MeshBasicMaterial({ color: '#c8c2d8', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    const rim = new THREE.Mesh(U.r, new THREE.MeshBasicMaterial({ color: '#f0eaff', transparent: true, opacity: 0.6, fog: false }));
    g.add(s, rim); g.userData.s = s; return g;
  },
  domeWarm(to) { const g = this.makeDome(); g.position.copy(to.children[0].position); to.add(g); },
  domeTick() {
    const on = TS.on && TS.frozen && TS.center;
    if (!on) { if (this.dome) { if (this.dome.parent) this.dome.parent.remove(this.dome); this.dome = null; } return; }
    if (!this.dome || this.dome.parent !== R.scene) {
      this.dome = this.makeDome(); R.scene.add(this.dome);
    }
    this.dome.position.copy(TS.center); this.dome.scale.setScalar(this.R);
    // from inside it only shows as a faint edge
    this.dome.userData.s.material.opacity = this.meIn() ? 0.04 : 0.13;
  }
};
{
  const isFn = (o, n) => o && typeof o[n] === 'function';
  // people and cars inside the zone stand still; the rest keep going
  if (isFn(Enemies, 'update')) { const u = Enemies.update; Enemies.update = function () { const a = arguments; if (!TS.frozen) return u.apply(this, a); return TSZ.outside(this, 'list', () => u.apply(this, a), e => e.pos); }; }
  if (typeof Traffic !== 'undefined' && isFn(Traffic, 'update')) { const u = Traffic.update; Traffic.update = function () { const a = arguments; if (!TS.frozen) return u.apply(this, a); return TSZ.outside(this, 'cars', () => u.apply(this, a), c => c.pos || (c.root && c.root.position)); }; }
  if (isFn(FX, 'update')) { const u = FX.update; FX.update = function () { const a = arguments; if (!TS.frozen) return u.apply(this, a); return TSZ.outside(this, 'list', () => u.apply(this, a), e => e.obj ? (e.obj.parent === R.scene ? e.obj.position : e.obj.getWorldPosition(TSZ._v || (TSZ._v = V3()))) : null, 90); }; }
  // the rest of the world's systems run as usual
  const thawAll = (o, n) => { if (!isFn(o, n)) return; const u = o[n]; o[n] = function () { const a = arguments; if (!TS.frozen) return u.apply(this, a); return TSZ.thaw(() => u.apply(this, a)); }; };
  if (typeof StreetLife !== 'undefined') thawAll(StreetLife, 'update');
  if (typeof Wanted !== 'undefined') thawAll(Wanted, 'update');
  if (typeof OpenWorld !== 'undefined') for (const n of ['hazards', 'standOnStuff', 'spawner', 'policeTick', 'heliUpdate', 'assassins', 'roadblockTick', 'doorsUpdate', 'aimUpdate', 'robberyTick', 'safehouse', 'arrestUpdate', 'geyserUpdate', 'audio']) thawAll(OpenWorld, n);
  // me: frozen only inside it
  const meOut = () => TS.frozen && !TS.mover() && !TS.introMe() && !TSZ.meIn();
  for (const [o, n] of [[Player, 'update'], [StandCtl, 'update'], [typeof OpenWorld !== 'undefined' ? OpenWorld : null, 'interactUpdate'], [typeof OpenWorld !== 'undefined' ? OpenWorld : null, 'driveUpdate'], [typeof StreetLife !== 'undefined' ? StreetLife : null, 'tumbleUpdate']]) {
    if (!isFn(o, n)) continue; const u = o[n];
    o[n] = function () { const a = arguments; if (meOut()) return TSZ.thaw(() => u.apply(this, a)); return u.apply(this, a); };
  }
  // my view: no frozen camera and no grey when I'm outside
  const post0 = TS.post;
  TS.post = function (dt) {
    if (!(this.on && this.frozen) || TSZ.meIn() || this.mover() || this.introMe()) return post0.call(this, dt);
    const g = this.gray; this.gray = 0; this.camFz = null;
    try { return TSZ.thaw(() => post0.call(this, dt)); } finally { this.gray = g; }
  };
  const prd0 = TS.postRender;
  TS.postRender = function (dt) {
    if (!(this.on && this.frozen) || TSZ.meIn() || this.amMover()) return prd0.call(this, dt);
    const g = this.gray; this.gray = 0; try { return prd0.call(this, dt); } finally { this.gray = g; }
  };
  // the white swell stops at the edge of the zone
  const dr0 = TS.domeR;
  TS.domeR = function (t) { return Math.min(dr0.call(this, t), TSZ.R); };
  // other players: frozen only inside
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function () { const a = arguments; if (TS.frozen && !TSZ.inside(this.pos)) return TSZ.thaw(() => rpu0.apply(this, a)); return rpu0.apply(this, a); };
  // the stopper's hits on things outside land right away
  const cde0 = Combat.damageEnemy;
  Combat.damageEnemy = function (e, d, o) { const a = arguments; if (TS.frozen && e && e.pos && !TSZ.inside(e.pos)) return TSZ.thaw(() => cde0.apply(this, a)); return cde0.apply(this, a); };
  const ch0 = Coop.hit;
  Coop.hit = function (rp) { const a = arguments; if (TS.frozen && rp && rp.pos && !TSZ.inside(rp.pos)) return TSZ.thaw(() => ch0.apply(this, a)); return ch0.apply(this, a); };
  // scenery clocks (water, signs...) keep ticking; the time stop pauses them all, so run them again here
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try {
      const W = World.cur;
      if (TS.frozen && W && W.updaters && !TSZ.meIn()) { W.t += dt; for (const u of W.updaters) u(dt, W.t); }
      TSZ.domeTick();
    } catch (e) { console.warn('tsz', e); }
    return r;
  };
}

/* ---------------- the Stand HUD ---------------- */
/* a Stand's own colour, lifted until it can be read on the dark panel */
function hudBright(col) {
  const c = new THREE.Color(col), q = {};
  for (let i = 0; i < 12 && 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.165; i++) { c.getHSL(q); c.setHSL(q.h, q.s, Math.min(0.8, q.l + 0.03)); }
  return '#' + c.getHexString();
}
{
  // no move squares while the Stand is out
  const hb0 = HUD.hotbar;
  HUD.hotbar = function () {
    const r = hb0.apply(this, arguments);
    if (StandCtl.summoned) { const hb = $('#hotbar'); if (hb) hb.innerHTML = ''; }
    return r;
  };
  // the panel: the name, then one clean row per move with its key and a cooldown bar
  SK.panel = function (el, K) {
    const S = StandCtl, def = S.def(), col = (def.pal && def.pal[0]) || '#c9a7ff', cas = this.casing();
    const mode = S.summoned ? 'battle' : cas ? 'casing' : null;
    const rows = mode ? K.rows(S.cd, mode) : [];
    const sig = def.name + '|' + mode + '|' + rows.map(r => r[0] + r[1]).join(',');
    if (el._sig !== sig || !el._nm || el._nm.parentNode !== el) {
      el._sig = sig; el.innerHTML = ''; el.classList.add('sp2');
      el.append(el._nm = h('div', { class: 'sp2n', style: `--c:${hudBright(col)}` }, def.name));
      if (!S.summoned) el.append(h('div', { class: 'sp2h' }, cas ? 'Casing moves' : h('span', {}, h('b', {}, Binds.label('KeyR')), ' to summon')));
      el._rows = rows.map(([key, name]) => {
        const bar = h('i'), cd = h('span', { class: 'c' }), row = h('div', { class: 'sp2r' }, h('b', {}, Binds.standKey(key)), h('span', { class: 'n' }, name), cd, h('div', { class: 'sp2b' }, bar));
        el.append(row); return { row, bar, cd };
      });
      if (K.extra) K.extra(el);
    }
    rows.forEach(([, , c, max], i) => {
      const R2 = el._rows[i]; if (!R2) return; c = c || 0;
      const ready = c <= 0; R2.row.classList.toggle('rd', ready);
      R2.cd.textContent = ready ? '' : c.toFixed(c < 1 ? 1 : 0) + 's';
      R2.bar.style.width = (ready ? 100 : clamp((1 - c / max) * 100, 0, 100)).toFixed(1) + '%';
    });
  };
  // Stands without their own kit get the same clean panel (punch, barrage, their ability)
  const BASIC = { rows(cd, mode) { const d = StandCtl.def(); return mode === 'battle' && d ? [['M1', 'Punch', cd.punch, 0.55], ['Q', 'Barrage', cd.barrage, 7], ['F', d.ability, cd.special, d.cd]] : []; } };
  const hu0 = HUD.update;
  HUD.update = function () {
    const r = hu0.apply(this, arguments);
    try { if (this._sT === 6 && this.standEl && !this.standEl.hidden && StandCtl.def() && !StandCtl.kit()) SK.panel(this.standEl, BASIC); } catch (e) { }
    return r;
  };
  document.head.append(h('style', { id: 'sp2Css' }, `
#standHud.sp2{min-width:210px;padding:10px 12px;text-align:left;border-radius:12px}
#standHud .sp2n{font:900 15px 'Dela Gothic One',Nunito,sans-serif;letter-spacing:.04em;color:var(--c);text-shadow:0 2px 0 #000;margin-bottom:6px}
#standHud .sp2h{font-size:12px;color:#bdb6c8}
#standHud .sp2h b{display:inline-block;min-width:18px;padding:1px 5px;margin-right:2px;border-radius:5px;background:#ffffff1f;color:#fff;font-size:11px;text-align:center}
#standHud .sp2r{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:2px 8px;margin-top:5px;opacity:.62}
#standHud .sp2r.rd{opacity:1}
#standHud .sp2r>b{min-width:20px;padding:2px 5px;border-radius:5px;background:#ffffff22;color:#fff;font-size:11px;text-align:center}
#standHud .sp2r .n{font-size:12.5px;font-weight:800;color:#f2eef8;white-space:nowrap}
#standHud .sp2r .c{font-size:11px;color:#ffcf7a;font-variant-numeric:tabular-nums}
#standHud .sp2b{grid-column:1/4;height:3px;border-radius:2px;background:#0007;overflow:hidden}
#standHud .sp2b i{display:block;height:100%;background:var(--violet);transition:width .12s linear}
#standHud .sp2r.rd .sp2b i{background:#8be38f}
`));
}
