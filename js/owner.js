'use strict';
/* =========================================================
   owner.js: the owner's tools in the main game (GitHub Pages)

   On claude.ai, claude.ai itself checks who owns the game. The
   main game connects players directly, so it checks a signature:
     · your account already has a key made from your username and
       password (account.js). Its public half is listed in KEYS
     · when the owner gives an item, makes an announcement or
       refreshes the server, the message is signed with that key
     · every player's game checks the signature before it does
       anything, so nobody else can send one, even by changing
       their own copy of the game

   A gift only works for the player it was made for, and only once.
   The player's game answers when it arrives, so the owner knows.
   Bans stay on claude.ai: here a banned player could just come
   back with a new name.
   ========================================================= */
const Owner = {
  // accounts with owner powers in the main game (public keys: safe to show, useless without the password)
  KEYS: [
    '1611d24533f39704378dddee77cfb858b03671e1d9905c8cc34f9f28a0d9cf45'    // bizzare
  ],
  KIND: 21178, TOPIC: 'own', AGE: 600, STORE: 'abh_owner_ts',
  seen: new Set(), waits: new Map(),

  p2p() { return Net.mode === 'p2p'; },
  me() { return this.p2p() && !!Account.cur && this.KEYS.includes(Account.cur.pk); },
  last() { try { return +localStorage.getItem(this.STORE) || 0; } catch (e) { return 0; } },

  /* sign it, send it, and for a gift wait for the player's game to answer. Resolves { got } */
  async send(data) {
    if (!Net.room) throw { code: 'offline' };
    if (!this.me()) throw { code: 'not_granted' };
    const lib = await Account.load(), cur = Account.cur, room = Net.room;
    const ev = lib.finalizeEvent({ kind: this.KIND, created_at: Math.floor(Date.now() / 1000), tags: [], content: JSON.stringify({ app: P2P.APP, d: data }) }, Account.bytes(cur.sk));
    this.seen.add(ev.id);
    const msg = { ev: { id: ev.id, pubkey: ev.pubkey, created_at: ev.created_at, kind: ev.kind, tags: ev.tags, content: ev.content, sig: ev.sig } };
    if (data.k !== 'gift') {
      await room.emit(this.TOPIC, msg);
      Game.onAdminEvent(data, { sameTab: true });      // you see it too
      return {};
    }
    let got = false;
    const answer = new Promise(res => this.waits.set(ev.id, { to: data.to, res }));
    try {
      // the same gift again is harmless (it only counts once), so a lost message gets a second chance
      for (let i = 0; i < 3 && !got; i++) { await room.emit(this.TOPIC, msg); got = await Promise.race([answer, wait(3500).then(() => false)]); }
    } finally { this.waits.delete(ev.id); }
    return { got };
  },

  async receive(m) {
    const d = m && m.data; if (!d || typeof d !== 'object' || m.sameTab) return;
    if (typeof d.got === 'string') { const w = this.waits.get(d.got); if (w && w.to === m.peer) w.res(true); return; }
    const ev = d.ev;
    // the cheap questions first
    if (!ev || typeof ev !== 'object' || ev.kind !== this.KIND || !this.KEYS.includes(ev.pubkey) || typeof ev.id !== 'string' || typeof ev.content !== 'string' || ev.content.length > 2000) return;
    const thanks = () => Net.room && Net.room.emit(this.TOPIC, { got: ev.id }).catch(() => { });
    let b = null; try { b = JSON.parse(ev.content); } catch (e) { return; }
    const x = b && b.app === P2P.APP && b.d && typeof b.d === 'object' ? b.d : null; if (!x) return;
    if (x.k === 'gift' && (!Net.myPeer || x.to !== Net.myPeer)) return;
    if (this.seen.has(ev.id)) { if (x.k === 'gift') thanks(); return; }
    let lib; try { lib = await Account.load(); } catch (e) { return; }
    let good = false; try { good = lib.verifyEvent({ id: ev.id, pubkey: ev.pubkey, created_at: ev.created_at, kind: ev.kind, tags: ev.tags, content: ev.content, sig: ev.sig }); } catch (e) { }
    if (!good || this.seen.has(ev.id)) return;
    if (x.k === 'gift') {
      this.seen.add(ev.id);
      Game.onAdminEvent(x, { peer: m.peer, sameTab: false }); thanks();
    } else if (x.k === 'announce' || x.k === 'refresh') {
      // an old message played back by somebody else does nothing
      if (Math.abs(Date.now() / 1000 - ev.created_at) > this.AGE || ev.created_at < this.last()) return;
      this.seen.add(ev.id); try { localStorage.setItem(this.STORE, String(ev.created_at + 1)); } catch (e) { }
      Game.onAdminEvent(x, { peer: m.peer, sameTab: false });
    }
  }
};
{
  /* the game asks Net.canAdmin; claude.ai answers it there, your account answers it here */
  let claude = Net.canAdmin;
  Object.defineProperty(Net, 'canAdmin', { configurable: true, get: () => Owner.p2p() ? Owner.me() : claude, set: v => { claude = v; } });
  const ae0 = Net.adminEmit, sr0 = Net.setupRoom;
  Net.adminEmit = function (data) { return Owner.p2p() ? Owner.send(data) : ae0.call(this, data); };
  Net.setupRoom = function () {
    const r = sr0.apply(this, arguments);
    if (Owner.p2p()) this.room.on(Owner.TOPIC, m => Owner.receive(m).catch(e => console.warn('owner', e)));
    return r;
  };
  const note0 = Admin.serverNote, pt0 = Admin.playersTab, box = t => h('div', { class: 'box', style: 'padding:12px 14px' }, t);
  Admin.serverNote = function () {
    if (!Owner.p2p()) return note0.call(this);
    if (!Net.room) return box('This needs online play. Check your internet and reload.');
    if (!Owner.me()) return box("Giving items, announcements and refreshing the server work when you're logged in to the owner's account. Turn admin mode off, then click Meryl's window above Jodio to switch accounts.");
    return null;
  };
  Admin.playersTab = function (b, redraw) {
    pt0.call(this, b, redraw);
    if (Owner.me()) b.prepend(h('div', { class: 'muted', style: 'font-size:12px;margin-bottom:8px' }, 'Bans only work in the claude.ai copy of the game.'));
  };
}
