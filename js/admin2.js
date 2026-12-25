'use strict';
/* =========================================================
   admin2.js — more admin tools
     · Boosts tab: invincibility, speed, damage, infinite ammo,
       no cooldowns, cameras and guards ignore you, refill health
     · Stands: roll an arrow that lands on the Stand you pick
     · Players: give an item to someone who is online
   Boosts only work while admin mode is on (and turn off with it).
   ========================================================= */
const AdminFx = {
  god: false, speed: 1, dmg: 1, ammo: false, nocd: false, nodetect: false,
  get on() { return Admin.on; },
  any() { return this.god || this.speed !== 1 || this.dmg !== 1 || this.ammo || this.nocd || this.nodetect; },
  off() { this.god = false; this.speed = 1; this.dmg = 1; this.ammo = false; this.nocd = false; this.nodetect = false; Player.god = false; },
  frame() {
    if (!Admin.on) { if (this.any()) this.off(); return; }
    Player.god = this.god;
    if (this.ammo && Player.gun && Player.gun.def) { Player.gun.mag = Player.gun.def.mag; Player.gun.reserve = Player.gun.def.reserve; if (Player.reloadT > 0 && Player.gun.mag > 0) Player.reloadT = 0; }
    if (this.nocd) for (const k in StandCtl.cd) if (StandCtl.cd[k] > 0) StandCtl.cd[k] = 0;
  }
};
{
  // speed: scale the walk speed only while Player.update runs
  const _pu = Player.update;
  Player.update = function (dt) {
    if (!Admin.on || AdminFx.speed === 1) return _pu.call(this, dt);
    const s0 = this.speedMul, k = AdminFx.speed; this.speedMul = s0 * k;
    try { return _pu.call(this, dt); } finally { if (this.speedMul === s0 * k) this.speedMul = s0; }
  };
  // damage: only hits you deal
  const _de = Combat.damageEnemy;
  Combat.damageEnemy = function (e, d, o = {}) { if (Admin.on && AdminFx.dmg !== 1 && o.byMe !== false) d *= AdminFx.dmg; return _de.call(this, e, d, o); };
  const _gf = Game.frame;
  Game.frame = function (dt) { AdminFx.frame(); return _gf.call(this, dt); };
  const _dis = Admin.disable;
  Admin.disable = function () { AdminFx.off(); return _dis.call(this); };
}

/* ---------------- the panel ---------------- */
{
  const _panel = Admin.panel;
  Admin.panel = function () {
    if (!this.on) return;
    const m = UI.openMenu({
      who: 'Admin panel', sub: 'Admin mode is on · this session is tracked', wide: true,
      tabs: [{ id: 'grant', label: 'Grant items' }, { id: 'session', label: 'This session' }, { id: 'boosts', label: 'Boosts' }, { id: 'gift', label: 'Give items' }, { id: 'players', label: 'Players & bans' }, { id: 'server', label: 'Server' }],
      render: (b, tab, redraw) => {
        b.append(h('div', { class: 'adminRow', style: 'margin-bottom:12px' },
          h('span', { class: 'muted', style: 'font-size:13px;flex:1;min-width:220px' }, 'Coins are infinite. When you turn admin mode off (click ゴ 1, 3, 2 again) you choose: keep what you did this session, or put your account back. Closing the game throws it away.'),
          h('button', { class: 'btn red', onclick: () => this.disable() }, 'Turn off admin mode')));
        if (tab === 'session' && this.sessionTab) this.sessionTab(b, redraw);
        else if (tab === 'grant') this.grantTab(b, redraw);
        else if (tab === 'boosts') this.boostTab(b, redraw);
        else if (tab === 'gift') this.giftTab(b, redraw);
        else if (tab === 'players') this.playersTab(b, redraw);
        else this.serverTab(b, redraw);
      }
    });
    m.state.id = 'admin';
  };
  void _panel;

  /* Boosts */
  Admin.boostTab = function (b, redraw) {
    const F = AdminFx;
    const row = (title, desc, ...ctl) => b.append(h('div', { class: 'box lrow', style: 'margin-bottom:8px;gap:12px' }, h('div', { class: 'grow' }, h('div', { style: 'font-weight:800' }, title), h('div', { class: 'muted', style: 'font-size:12px' }, desc)), ...ctl));
    const tog = (key, onTxt = 'On', offTxt = 'Off') => h('button', { class: 'btn' + (F[key] ? ' gold' : ''), onclick: () => { F[key] = !F[key]; Sfx.click(); redraw(); } }, F[key] ? onTxt : offTxt);
    const pickRow = (key, vals, fmt) => h('div', { class: 'adminRow', style: 'gap:6px;flex-wrap:nowrap' }, ...vals.map(v => h('button', { class: 'btn' + (F[key] === v ? ' gold' : ''), onclick: () => { F[key] = v; Sfx.click(); redraw(); } }, fmt(v))));
    b.append(h('div', { class: 'cap', style: 'margin:4px 0 8px' }, 'In-game boosts (heists, the hub, training)'));
    row('Invincible', 'Nothing hurts you. You can still be seen.', tog('god'));
    row('Run speed', 'How fast you move on foot.', pickRow('speed', [1, 1.5, 2, 3], v => v === 1 ? 'Normal' : `x${v}`));
    row('Damage', 'Everything you hit takes more damage: guns, fists and your Stand.', pickRow('dmg', [1, 2, 5, 20], v => v === 1 ? 'Normal' : `x${v}`));
    row('Infinite ammo', 'Your magazine never runs dry.', tog('ammo'));
    row('No Stand cooldowns', 'Every Stand move is ready again right away.', tog('nocd'));
    row('Undetectable', 'Cameras, guards and bystanders ignore you while you are unmasked. Teammates still see you.', tog('nodetect'));
    const heal = h('button', { class: 'btn gold', onclick: () => { Player.hp = Player.maxHp; Player.armor = Player.maxArmor; if (Heist.active && Heist.life === 'downed' && Heist.revive) { try { Heist.revive(Heist.me()); } catch (e) { } } Sfx.buy(); UI.toast('Health and armor refilled.', 'gold'); } }, 'Refill now');
    row('Refill health', 'Tops up your health and armor (and gets you up if you are down).', heal);
    b.append(h('div', { class: 'adminRow', style: 'margin-top:10px' }, h('button', { class: 'btn', onclick: () => { F.off(); Sfx.click(); redraw(); } }, 'Turn every boost off')));
    b.append(h('div', { class: 'muted', style: 'font-size:12px;margin-top:8px' }, 'Boosts only affect you, and they switch off when admin mode does.'));
  };

  /* Give items to someone online */
  Admin.giftTab = function (b, redraw) {
    const note = this.serverNote(); if (note) { b.append(note); if (!Net.room || !Net.canAdmin) return; }
    const list = Net.onlinePlayers().filter(p => !p.otherTab);
    b.append(h('div', { class: 'cap', style: 'margin:4px 0 8px' }, 'Give an item to a player who is online'));
    if (!list.length) { b.append(h('div', { class: 'muted', style: 'font-size:13px' }, 'Nobody else is online right now.')); return; }
    const who = h('select', { class: 'adminIn', style: 'max-width:220px' }, ...list.map(p => h('option', { value: p.peer }, p.n + (p.guest ? ' (guest)' : ''))));
    const ids = Object.keys(ITEMS);
    const what = h('select', { class: 'adminIn', style: 'max-width:260px' }, ...ids.map(id => h('option', { value: id }, `${ITEMS[id].name} · ${ITEMS[id].type}`)));
    const amt = h('input', { class: 'adminIn', type: 'number', min: 1, max: 99, value: 1, style: 'width:80px' });
    const syncAmt = () => { const it = ITEMS[what.value]; const cons = it && it.type === 'Consumable'; amt.disabled = !cons; amt.max = cons ? it.stack : 1; if (!cons) amt.value = 1; };
    what.onchange = syncAmt; syncAmt();
    for (const el of [who, what, amt]) el.addEventListener('keydown', e => e.stopPropagation());
    const send = h('button', { class: 'btn gold' }, 'Give');
    send.onclick = async () => {
      const p = list.find(x => x.peer === who.value), id = what.value, it = ITEMS[id]; if (!p || !it) return;
      const n = it.type === 'Consumable' ? clamp(Math.round(+amt.value || 1), 1, it.stack) : 1;
      send.disabled = true;
      try {
        const r = await Net.adminEmit({ k: 'gift', to: p.peer, item: id, n, from: Save.data.username || 'An admin' }), label = it.name + (n > 1 ? ` (${n})` : '');
        if (r && r.got === false) { UI.toast(`${p.n}'s game didn't answer, so the ${it.name} may not have arrived. Ask them to reload and try again.`, '', 6000); Sfx.deny(); }
        else { UI.toast(r && r.got ? `${p.n} got ${label}.` : `Sent ${label} to ${p.n}.`, 'gold'); Sfx.buy(); }
      }
      catch (e) { UI.toast('Could not send it. Only the owner or editors can give items.'); }
      send.disabled = false;
    };
    b.append(h('div', { class: 'adminRow', style: 'gap:8px;flex-wrap:wrap' }, who, what, amt, send));
    b.append(h('div', { class: 'muted', style: 'font-size:12px;margin-top:8px' }, 'It goes straight into their inventory and saves on their side. Consumables stack up to their limit; guns, masks and accessories are given once.'));

    // a Stand: it waits for them as a gift card, so it never wipes out the one they have
    const who2 = h('select', { class: 'adminIn', style: 'max-width:220px' }, ...list.map(p => h('option', { value: p.peer }, p.n + (p.guest ? ' (guest)' : ''))));
    const RO = ['horrible', 'common', 'epic', 'legendary', 'mythical', 'pinnacle', 'beyonder'], rk = id => { const i = RO.indexOf(STANDS[id].rarity); return i < 0 ? 99 : i; };
    const sids = Object.keys(STANDS).filter(id => STANDS[id] && STANDS[id].name).sort((a, b) => rk(a) - rk(b) || STANDS[a].name.localeCompare(STANDS[b].name));
    const st = h('select', { class: 'adminIn', style: 'max-width:280px' }, ...sids.map(id => h('option', { value: id }, `${STANDS[id].name} · ${(RARITY[STANDS[id].rarity] || { name: '' }).name}`)));
    for (const el of [who2, st]) el.addEventListener('keydown', e => e.stopPropagation());
    const send2 = h('button', { class: 'btn gold' }, 'Give Stand');
    send2.onclick = async () => {
      const p = list.find(x => x.peer === who2.value), id = st.value, D = STANDS[id]; if (!p || !D) return;
      send2.disabled = true;
      try {
        const r = await Net.adminEmit({ k: 'gift', to: p.peer, stand: id, from: Save.data.username || 'An admin' });
        if (r && r.got === false) { UI.toast(`${p.n}'s game didn't answer, so 「${D.name}」 may not have arrived. Ask them to reload and try again.`, '', 6000); Sfx.deny(); }
        else {
          UI.toast(r && r.got ? `${p.n} got 「${D.name}」. It's waiting for them as a gift.` : `Sent 「${D.name}」 to ${p.n}.`, 'gold'); Sfx.buy();
          if (typeof AdminLog !== 'undefined' && AdminLog.note) try { AdminLog.end(AdminLog.note(`Gave ${ADL.standFull(id)} to ${p.n}`, 'admin')); } catch (e) { }
        }
      }
      catch (e) { UI.toast('Could not send it. Only the owner or editors can give Stands.'); }
      send2.disabled = false;
    };
    b.append(h('div', { class: 'cap', style: 'margin:18px 0 8px' }, 'Give a Stand to a player who is online'));
    b.append(h('div', { class: 'adminRow', style: 'gap:8px;flex-wrap:wrap' }, who2, st, send2));
    b.append(h('div', { class: 'muted', style: 'font-size:12px;margin-top:8px' }, "They get a gift card: take it now (it replaces the Stand they have), store it with Darby if they have a free token, or keep it for later. It waits at their hideout until they choose. Evolved Stands like Echoes ACT3 come with every ACT before them."));
  };

  /* Stands: roll an arrow that lands on the one you pick */
  const _gt = Admin.grantTab;
  Admin.grantTab = function (b, redraw) {
    _gt.call(this, b, redraw);
    const sel = h('select', { class: 'adminIn', style: 'max-width:240px' }, ...Object.keys(STANDS).map(id => h('option', { value: id }, `${STANDS[id].name} (${(RARITY[STANDS[id].rarity] || { name: '' }).name})`)));
    sel.addEventListener('keydown', e => e.stopPropagation());
    const go = h('button', { class: 'btn gold' }, 'Use an arrow');
    go.onclick = () => Admin.forceRoll(sel.value);
    b.append(h('div', { class: 'cap', style: 'margin:14px 0 8px' }, 'Roll an arrow for a Stand of your choice'),
      h('div', { class: 'adminRow', style: 'gap:8px' }, sel, go),
      h('div', { class: 'muted', style: 'font-size:12px;margin-top:6px' }, 'Plays the full arrow scene and lands on the Stand you pick. Works from the hub.'));
  };
  Admin.forceRoll = function (id) {
    if (!STANDS[id]) return;
    if (Game.state !== 'hub' || Heist.active || (typeof Vault !== 'undefined' && Vault.active)) { UI.toast('Go back to the hub first, then roll.'); Sfx.deny(); return; }
    const s = Save.data, it = ITEMS.arrow4;
    if ((s.items.arrow4 || 0) <= 0) grant('arrow4', 1);
    if (UI.menuOpen) UI.closeMenu();
    const pool = it.pool;
    it.pool = [id];
    // useArrow reads the pool before it waits on anything, so it can go straight back
    try { Game.useArrow('arrow4'); } finally { it.pool = pool; }
  };
}

/* ---------------- receiving a gift ---------------- */
{
  const _oa = Game.onAdminEvent;
  Game.onAdminEvent = function (d, m) {
    if (d && d.k === 'gift') {
      if (!Net.myPeer || d.to !== Net.myPeer || (m && m.sameTab)) return;
      const from = String(d.from || 'An admin').replace(/[\u0000-\u001f]/g, ' ').slice(0, 24);
      if (typeof d.stand === 'string') { if (Object.prototype.hasOwnProperty.call(STANDS, d.stand) && STANDS[d.stand].name) StandGift.got(d.stand, from); return; }
      const id = typeof d.item === 'string' ? d.item : '', it = Object.prototype.hasOwnProperty.call(ITEMS, id) ? ITEMS[id] : null; if (!it || !it.type) return;
      const n = it.type === 'Consumable' ? clamp(Math.round(+d.n || 1), 1, it.stack) : 1;
      grant(id, n); Save.write();
      if (typeof HUD !== 'undefined' && HUD.hotbar) try { HUD.hotbar(); } catch (e) { }
      UI.toast(`${from} gave you ${n > 1 ? n + ' x ' : ''}${it.name}!`, 'gold', 3500); Sfx.buy();
      return;
    }
    return _oa.call(this, d, m);
  };
}

/* ---------------- a gifted Stand ----------------
   It waits in the save (standGifts) until you choose: take it (it replaces
   the Stand you have), store it with Darby in a free open token, keep it
   for later (the card comes back next time you're at the hideout) or turn
   it down. Taking or storing only happens at the hideout, never mid-fight. */
const StandGift = {
  MAX: 6, el: null,
  list() {
    const s = Save.data; if (!s) return [];
    if (!Array.isArray(s.standGifts)) s.standGifts = [];
    s.standGifts = s.standGifts.filter(g => g && typeof g.id === 'string' && STANDS[g.id] && STANDS[g.id].name).slice(-this.MAX);
    return s.standGifts;
  },
  got(id, from) {
    const L = this.list(); L.push({ id, from: String(from || 'An admin').slice(0, 24), t: Date.now() }); while (L.length > this.MAX) L.shift(); Save.write();
    Sfx.buy();
    if (this.canTake()) this.show();
    else UI.toast(`${from} gave you 「${STANDS[id].name}」! It's waiting for you at the hideout.`, 'gold', 4500);
  },
  canTake() {
    return Game.state === 'hub' && !Heist.active && !(typeof Vault !== 'undefined' && Vault.active) && !(typeof Roll !== 'undefined' && (Roll.active || Roll.asking)) && !(typeof Pilot !== 'undefined' && Pilot.on);
  },
  freeToken() {
    if (typeof vaultSave === 'undefined') return -1;
    const s = vaultSave(); for (let i = 0; i < VAULT_TOKENS; i++) if (!s.vault[i] && vaultOpen(i)) return i; return -1;
  },
  drop(g) { const L = this.list(), i = L.indexOf(g); if (i >= 0) L.splice(i, 1); Save.write(); },
  take(g) {
    if (!this.canTake()) { UI.toast('Take it at the hideout.', '', 2200); Sfx.deny(); return false; }
    const s = Save.data;
    if (StandCtl.summoned) try { StandCtl.desummon(true); } catch (e) { }
    this.drop(g); s.owned.stands = [g.id]; s.eq.stand = g.id; Save.write();
    if (typeof HUD !== 'undefined' && HUD.hotbar) try { HUD.hotbar(); } catch (e) { }
    Sfx.standSummon(); UI.toast(`「${STANDS[g.id].name}」 is yours now.`, 'gold', 3000);
    return true;
  },
  store(g) {
    const i = this.freeToken(); if (i < 0 || !this.canTake()) { Sfx.deny(); return false; }
    const s = vaultSave(); this.drop(g); s.vault[i] = g.id; Save.write();
    Sfx.buy(); UI.toast(`「${STANDS[g.id].name}」 is stored with Darby in token ${i + 1}.`, 'gold', 3000);
    return true;
  },
  css() {
    if (document.getElementById('sgCss')) return;
    document.head.append(h('style', { id: 'sgCss' }, `#sgCard{position:fixed;inset:0;z-index:82;display:grid;place-items:center;background:rgba(6,3,12,.6);animation:sgFade .25s ease both}
#sgCard .box{width:min(460px,calc(100vw - 32px));box-sizing:border-box;padding:16px 18px;border:2px solid var(--rc);box-shadow:0 0 24px var(--rc);animation:sgIn .3s cubic-bezier(.2,1.5,.4,1) both}
#sgCard .nm{font-weight:900;font-size:22px;margin:6px 0 2px;color:var(--rc);text-shadow:0 0 12px var(--rc)}
#sgCard .tx{font-size:14px;line-height:1.45;margin-top:6px}
#sgCard .row{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px}
@keyframes sgFade{from{opacity:0}to{opacity:1}}
@keyframes sgIn{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}}`));
  },
  show() {
    const L = this.list(); if (!L.length || this.el) return;
    this.css();
    const g = L[0], D = STANDS[g.id], RR = RARITY[D.rarity] || RARITY.common, s = Save.data, cur = s.owned.stands[0] || null, here = this.canTake(), tok = this.freeToken();
    const tx = [];
    if (cur === g.id) tx.push(`You already have 「${D.name}」. Store this one with Darby, or turn it down.`);
    else if (cur) tx.push(h('span', {}, 'Taking it replaces ', h('b', { style: `color:${(RARITY[STANDS[cur].rarity] || RR).color}` }, `「${STANDS[cur].name}」`), ` (${(RARITY[STANDS[cur].rarity] || { name: '' }).name}). To keep that one, store it with Darby first.`));
    else tx.push("You don't have a Stand right now, so this one is yours if you take it.");
    if (tok >= 0) tx.push(`Darby has token ${tok + 1} free, so you can store it there instead.`);
    else tx.push("Darby has no free token to store it in. Beat him at Go Fish for a chip to open one, then come back to this card.");
    if (!here) tx.push('You can take it or store it at the hideout.');
    if (L.length > 1) tx.push(`${L.length - 1} more gift${L.length > 2 ? 's' : ''} after this one.`);
    const close = () => { if (this.el) this.el.remove(); this.el = null; removeEventListener('keydown', key, true); };
    const next = () => { close(); if (this.list().length && this.canTake()) setTimeout(() => this.show(), 350); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); Sfx.click(); } };
    const later = h('button', { class: 'btn' }, 'Later');
    const no = h('button', { class: 'btn red' }, 'Turn it down');
    const store = h('button', { class: 'btn', disabled: tok < 0 || !here }, 'Store with Darby');
    const take = h('button', { class: 'btn gold', disabled: !here || cur === g.id }, 'Take it');
    later.onclick = () => { close(); Sfx.click(); };
    no.onclick = () => { if (!no.dataset.sure) { no.dataset.sure = '1'; no.textContent = 'Sure? Turn it down'; Sfx.blip(420); return; } this.drop(g); Sfx.click(); UI.toast(`You turned down 「${D.name}」.`, '', 2200); next(); };
    store.onclick = () => { if (this.store(g)) next(); };
    take.onclick = () => { if (this.take(g)) next(); };
    const wrap = h('div', { id: 'sgCard' }, h('div', { class: 'box', style: `--rc:${RR.color}` },
      h('div', { class: 'cap' }, `A gift from ${g.from}`), h('div', { class: 'rule' }),
      h('div', { class: 'nm' }, `「${D.name}」`), h('div', { class: 'muted', style: 'font-size:13px' }, `${RR.name} Stand`),
      ...tx.map(t => h('div', { class: 'tx' }, t)),
      h('div', { class: 'row' }, no, later, store, take)));
    wrap.onclick = e => { if (e.target === wrap) { close(); Sfx.click(); } };
    addEventListener('keydown', key, true);
    document.body.append(wrap); this.el = wrap; Sfx.blip(620);
  }
};
{
  // back at the hideout: a gift that's still waiting shows its card again
  const _eh = Game.enterHub;
  Game.enterHub = async function () {
    const r = await _eh.apply(this, arguments);
    setTimeout(() => { if (StandGift.list().length && StandGift.canTake() && !UI.menuOpen) StandGift.show(); }, 1200);
    return r;
  };
}
