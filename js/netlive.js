'use strict';
/* =========================================================
   netlive.js — who is really there.
     · the lobby: everyone's presence carries a heartbeat and an
       "away" flag (game in a background tab), so player lists show
       who is active, who is away, and drop anyone whose game stopped
       answering (a closed tab the network hasn't noticed yet)
     · closing the tab says goodbye right away on claude.ai too
       (the GitHub Pages copy already did, in p2p.js)
     · the admin panel's player list updates by itself and says
       what each player is doing and whether they are active
   Oahu and heists drop a player whose game stops sending within a
   few seconds (coop.js and heist.js), so nobody leaves a frozen
   copy of themselves behind that nothing can hurt.
   ========================================================= */
const NetLive = {
  hb: 0, away: false, seen: new Map(),   // peer -> { hb, at }: when their heartbeat last moved, on my clock
  BEAT_MS: 20000,      // heartbeat; a background tab still beats about once a minute
  QUIET_MS: 75000,     // this long without one: "not responding"
  GHOST_MS: 150000,    // this long: they're gone, whatever the network says
  _sig: '', _ghosts: '',
  note() {
    const now = Date.now(), here = new Set();
    for (const p of Net.peers || []) {
      here.add(p.peer);
      const pr = p.presence; if (!pr || pr.hb == null) continue;
      const s = this.seen.get(p.peer); if (!s || s.hb !== pr.hb) this.seen.set(p.peer, { hb: pr.hb, at: now });
    }
    for (const k of [...this.seen.keys()]) if (!here.has(k)) this.seen.delete(k);
  },
  quiet(peer, now = Date.now()) { const s = this.seen.get(peer); return s ? now - s.at : null; },
  ghost(peer, now) { const q = this.quiet(peer, now); return q != null && q > this.GHOST_MS; },
  /* one word for what a player is doing right now */
  status(p) {
    if (p.away) return { k: 'away', t: 'Away · game in the background', c: '#ffcf6b' };
    if (p.quiet != null && p.quiet > this.QUIET_MS) return { k: 'quiet', t: 'Not responding', c: '#8a8f98' };
    if (p.quiet == null) return { k: 'on', t: 'Online', c: '#8fc8ff' };
    return { k: 'active', t: 'Active now', c: '#6fe08a' };
  },
  where(loc) { return { hub: 'In the garage', training: 'Training', heist: 'On a heist', tutorial: 'In the tutorial', title: 'On the title screen', open: 'In Oahu', banned: 'Banned' }[loc] || 'Online'; },
  sig() { return Net.onlinePlayers().map(p => p.peer + ':' + p.n + ':' + p.loc + ':' + this.status(p).k + ':' + (p.pty || '')).join('|') + '#' + Net.bans.length; },
  /* the admin panel's player list, redrawn only when what it shows changed (so a click never lands on a replaced button) */
  adminRefresh() {
    const M = UI.menuOpen; if (!M || !M.state || M.state.id !== 'admin' || M.state.tab !== 'players') return;
    const sig = this.sig(); if (sig === this._sig) return;
    const keep = [...document.querySelectorAll('#menu .win, #menu .body')].map(el => [el, el.scrollTop]);
    M.redraw();
    for (const [el, y] of keep) el.scrollTop = y;
  },
  tick() {
    // someone just went quiet for good: lists that show them update
    const now = Date.now(), g = [...this.seen.keys()].filter(k => this.ghost(k, now)).join(',');
    if (g !== this._ghosts) { this._ghosts = g; if (Game.onNet) Game.onNet(); }
    // a party whose leader's game is gone closes; a leader drops members whose game is gone
    const P = Net.party;
    if (P && Net.myPeer) {
      if (P.leader !== Net.myPeer && this.ghost(P.leader, now)) Net.dropParty('The party leader went offline. Party closed.');
      else if (Net.isLeader()) {
        const keep = P.members.filter(m => m.peer === Net.myPeer || !this.ghost(m.peer, now));
        if (keep.length !== P.members.length) { P.members = keep; Net.broadcastParty(); Net.changed(); }
      }
    }
    this.adminRefresh();
  }
};

/* ---- the lobby presence, with the heartbeat and the away flag ---- */
Net.setLobby = function () {
  if (!this.room) return;
  const s = Save.data;
  const p = { n: s.username || 'Newcomer', loc: this.loc, pty: this.party ? this.party.id : null, lead: this.isLeader(), hb: NetLive.hb, aw: NetLive.away ? 1 : 0 };
  const key = JSON.stringify(p);
  if (key === this._lastLobby) return;
  this._lastLobby = key;
  this.presence(p);
};
{
  const ch0 = Net.changed;
  Net.changed = function () { NetLive.note(); return ch0.apply(this, arguments); };
  const op0 = Net.onlinePlayers;
  Net.onlinePlayers = function () {
    const now = Date.now(), by = new Map((this.peers || []).map(p => [p.peer, p]));
    return op0.call(this).filter(p => !NetLive.ghost(p.peer, now)).map(p => {
      const pr = (by.get(p.peer) || {}).presence || {};
      p.away = pr.aw === 1; p.quiet = NetLive.quiet(p.peer, now);
      return p;
    });
  };
  const on0 = Game.onNet;
  Game.onNet = function () { const r = on0.apply(this, arguments); NetLive.adminRefresh(); return r; };
}
setInterval(() => { NetLive.hb = (NetLive.hb + 1) % 1000; Net.setLobby(); }, NetLive.BEAT_MS);
setInterval(() => NetLive.tick(), 3000);

/* ---- tab hidden or shown: away in the lobby, and out of Oahu until you're back ---- */
document.addEventListener('visibilitychange', () => {
  const hid = document.visibilityState === 'hidden';
  NetLive.away = hid; Net.setLobby();
  if (hid && Coop.room) Coop.room.presence({ ow: 0, aw: 1, n: Net.name() }).catch(() => { });
});
/* while the game is paused (menus) in Oahu, keep telling the others you're still there */
setInterval(() => {
  if (document.visibilityState === 'hidden' || !Coop.live()) return;
  if (performance.now() - (Coop._sentAt || 0) > 900) { Coop._sentAt = performance.now(); Coop.room.presence(Coop.presence()).catch(() => { }); }
}, 1000);
{
  const pr0 = Coop.presence;
  Coop.presence = function () { const p = pr0.apply(this, arguments); p.aw = 0; return p; };
}

/* ---- closing the tab on claude.ai: leave Oahu and the lobby now, not when the connection times out ---- */
addEventListener('pagehide', () => {
  if (Net.mode !== 'claude') return;
  try { if (Coop.room) Coop.emit('fx', { k: 'bye' }); } catch (e) { }
  try { Coop.leaveOahu(); } catch (e) { }
  try { if (Net.room) { Net.room.presence({ n: null, aw: 1 }).catch(() => { }); Net._lastLobby = null; } } catch (e) { }
});
addEventListener('pageshow', e => {
  if (!e.persisted || Net.mode !== 'claude') return;
  NetLive.away = false; Net._lastLobby = null; Net.setLobby();
});

/* ---- the admin panel's player list: where each player is and whether they're active ---- */
Admin.playersTab = function (b, redraw) {
  const note = this.serverNote(); if (note) b.append(note);
  if (!Net.room) return;
  const can = Net.canAdmin && !!Net.db;
  const list = Net.onlinePlayers();
  b.append(h('div', { class: 'cap', style: 'margin:12px 0 8px' }, `Players online (${list.length})`));
  if (!list.length) b.append(h('div', { class: 'muted', style: 'font-size:13px' }, 'Nobody else is online right now.'));
  for (const p of list) {
    const self = p.by && p.by === Net.uid, st = NetLive.status(p);
    const btn = h('button', { class: 'btn red', disabled: !can || !p.by || self }, self ? 'You' : !p.by ? 'No account id' : 'Ban');
    btn.onclick = async () => { btn.disabled = true; try { await Net.ban(p); UI.toast(`${p.n} was banned.`, 'gold'); } catch (e) { UI.toast(e && e.code === 'noid' ? "That player has no account id here, so they can't be banned." : 'Ban failed. Only the owner or editors can ban.'); } redraw(); };
    const dot = h('span', { class: 'netDot', style: `background:${st.c}` });
    const who = h('span', { class: 'grow' }, p.n + (p.otherTab ? ' (your other tab)' : '') + (p.guest ? ' · guest' : ''));
    const info = h('span', { class: 'netInfo' }, h('span', {}, NetLive.where(p.loc) + (p.pty ? (p.lead ? ' · party leader' : ' · in a party') : '')), h('span', { style: `color:${st.c}` }, st.t));
    b.append(h('div', { class: 'box lrow', style: 'margin-bottom:8px' }, dot, who, info, btn));
  }
  b.append(h('div', { class: 'muted', style: 'font-size:12px;margin:2px 0 4px' },
    'This list updates by itself. ' + (Net.mode === 'claude'
      ? "Players on the GitHub Pages copy of the game are on a separate network, so they don't show here."
      : "Players on the claude.ai copy of the game are on a separate network, so they don't show here.")));
  b.append(h('div', { class: 'rule' }), h('div', { class: 'cap', style: 'margin:8px 0' }, `Banned players (${Net.bans.length})`));
  if (!Net.bans.length) b.append(h('div', { class: 'muted', style: 'font-size:13px' }, 'Nobody is banned.'));
  for (const bn of Net.bans) {
    const btn = h('button', { class: 'btn gold', disabled: !can }, 'Unban');
    btn.onclick = async () => { btn.disabled = true; try { await Net.unban(bn.id); UI.toast(`${bn.n} was unbanned.`, 'gold'); } catch (e) { UI.toast('Unban failed. Only the owner or editors can unban.'); } redraw(); };
    b.append(h('div', { class: 'box lrow', style: 'margin-bottom:8px' }, h('span', { class: 'grow' }, bn.n), h('span', { class: 'muted', style: 'font-size:12px' }, bn.at ? new Date(bn.at).toLocaleDateString() : ''), btn));
  }
  NetLive._sig = NetLive.sig();
};

document.head.append(h('style', {}, `
.netDot{width:10px;height:10px;border-radius:50%;flex:0 0 10px;box-shadow:0 0 0 2px rgba(0,0,0,.35)}
.netInfo{display:flex;flex-direction:column;align-items:flex-end;font-size:12px;line-height:1.35;color:var(--muted,#9aa4b2);text-align:right;min-width:150px}
`));
