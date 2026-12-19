'use strict';
/* =========================================================
   trystand.js — the training room's panel (T) lets anyone try
   any Stand in the game, plus two testing switches: no
   cooldowns, and can't be hurt.

   Nothing here touches the save. The Stand you try is only
   swapped in while you're in the training room; leaving puts
   your own Stand back (or none, if you don't have one yet).
   ========================================================= */
const TryStand = {
  id: null, noCd: false, god: false,
  ORDER: ['horrible', 'common', 'epic', 'legendary', 'mythical', 'pinnacle', 'beyonder'],
  here() { return typeof Training !== 'undefined' && Game.mode === Training && Game.state === 'training'; },
  /* my own Stand, as the save has it */
  own() { const s = Save.data, id = s.eq.stand; return id && s.owned.stands.includes(id) && STANDS[id] ? id : null; },
  pick(id) {
    if (!this.here()) return;
    this.id = id && STANDS[id] && id !== this.own() ? id : null;
    StandCtl.setup();
    if (typeof Perf !== 'undefined' && Perf.later) Perf.later(StandCtl.id);
    HUD.show({ vitals: true, ammo: true, hotbar: true, xhair: true, stand: !!StandCtl.id, objective: true });
    if (HUD.hotbar) try { HUD.hotbar(); } catch (e) { }
    const d = StandCtl.def();
    if (this.id) UI.toast(`Trying ${d.name}. Press R to summon it. Your own Stand comes back when you leave training.`, 'gold', 3600);
    else UI.toast(d ? `Back to your own Stand, ${d.name}.` : 'Back to no Stand.', '', 2200);
  },
  setNoCd(on) { this.noCd = !!on; },
  setGod(on) { this.god = !!on; Player.god = this.god; },
  /* the "Try any Stand" part of the training panel */
  section(b) {
    if (!this.here()) return;
    if (!$('#tryCss')) document.head.append(h('style', { id: 'tryCss' }, `
.tryHead{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:6px}
.tryHead .cap{font-size:12px;letter-spacing:.14em;color:var(--gold)}
.tryGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:8px}
.tryGrid .btn{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:8px 10px;border-left-width:4px}
.tryGrid .btn .r{font-size:11px;letter-spacing:.1em;font-weight:900;opacity:.9}
.tryGrid .btn.on{outline:2px solid var(--gold);outline-offset:1px}
.tryTogs{display:flex;gap:18px;flex-wrap:wrap;margin-top:10px}
.tryTogs label{display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer}
.tryTogs input{width:18px;height:18px;accent-color:#b0905f}`));
    const own = this.own(), cur = StandCtl.id;
    b.append(h('div', { class: 'rule', style: 'margin:14px 2px' }));
    b.append(h('div', { class: 'tryHead' }, h('div', { class: 'cap' }, 'TRY ANY STAND'),
      h('div', { class: 'muted', style: 'font-size:13px' }, 'Only while you train. Leaving puts your own Stand back.')));
    // testing switches
    const tog = (label, on, fn) => { const i = h('input', { type: 'checkbox' }); i.checked = on; i.onchange = () => { Sfx.click(); fn(i.checked); }; return h('label', {}, i, h('span', {}, label)); };
    b.append(h('div', { class: 'tryTogs' }, tog('No cooldowns', this.noCd, v => this.setNoCd(v)), tog("Can't be hurt", this.god, v => this.setGod(v))));
    const g = h('div', { class: 'tryGrid' });
    const btn = (id, label, sub, col) => {
      const el = h('button', { class: 'btn' + ((id || null) === (cur || null) ? ' on' : ''), type: 'button', style: `border-left-color:${col}` },
        h('span', {}, label), h('span', { class: 'r', style: `color:${col}` }, sub));
      el.onclick = e => { e.preventDefault(); Sfx.click(); this.pick(id); UI.closeMenu(); };
      g.append(el);
    };
    btn(own, own ? `My own: ${STANDS[own].name}` : 'No Stand', own ? 'YOURS' : 'YOURS: NONE YET', '#e6b95f');
    const ids = Object.keys(STANDS).sort((a, c) => this.ORDER.indexOf(STANDS[a].rarity) - this.ORDER.indexOf(STANDS[c].rarity));
    for (const id of ids) {
      if (id === own) continue;
      const d = STANDS[id], r = (typeof RARITY !== 'undefined' && RARITY[d.rarity]) || {};
      btn(id, d.name, String(r.name || d.rarity || '').toUpperCase(), r.color || '#bbb');
    }
    b.append(g);
  }
};

/* while trying a Stand, it's the one the training room sets up */
{
  const su0 = StandCtl.setup;
  StandCtl.setup = function () {
    const r = su0.apply(this, arguments);
    if (TryStand.id && TryStand.here() && STANDS[TryStand.id]) { this.id = TryStand.id; this.skin = null; }
    return r;
  };
  // no cooldowns: every Stand timer stays at zero
  const tu0 = Training.update;
  Training.update = function (dt) {
    if (TryStand.noCd && Game.mode === this) for (const k in StandCtl.cd) if (typeof StandCtl.cd[k] === 'number' && StandCtl.cd[k] > 0) StandCtl.cd[k] = 0;
    return tu0.apply(this, arguments);
  };
  // leaving training: your own Stand back, switches off
  const tx0 = Training.exit;
  Training.exit = function () {
    const tried = !!TryStand.id;
    TryStand.id = null; TryStand.noCd = false;
    if (TryStand.god) { TryStand.god = false; Player.god = false; }
    const r = tx0.apply(this, arguments);
    if (tried) StandCtl.setup();
    return r;
  };
}
