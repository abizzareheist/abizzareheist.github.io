'use strict';
/* =========================================================
   account.js: your username, your password and your save.

   Every player who has finished the tutorial makes a password for
   their username at Meryl's window in the hideout (merylwin.js has
   the window; this file has the accounts behind it).

   Your username + password make a key (PBKDF2, 600k rounds, in your
   browser). The password never leaves your device and is never
   stored. Your save is encrypted with that key (AES-GCM) and kept:
     · on claude.ai: in the game's own database there
     · anywhere else (GitHub Pages): on a few public Nostr relays
       (https://nostr.com), signed so nobody else can replace it
   Logging in anywhere with the same username and password rebuilds
   the key, finds the save and decrypts it. No server, no email.

   Usernames are first come, first served: once someone has put a
   password on a name, a different password is refused.
   ========================================================= */
const Account = {
  LIB: 'https://cdn.jsdelivr.net/npm/nostr-tools@2.26.1/+esm',
  RELAYS: ['wss://nos.lol', 'wss://relay.primal.net', 'wss://offchain.pub', 'wss://relay.snort.social', 'wss://relay.damus.io'],
  KIND: 30078, D: 'abh-account', STORE: 'abh_account_v1', STASH: 'abh_accts_v1', ITER: 600000, MAX: 60000, SYNC_MS: 15000, MIN_PW: 6,
  cur: null, lib: null, pool: null, syncT: 0, syncing: null, again: false, lastTs: 0,

  init() {
    try {
      const c = JSON.parse(localStorage.getItem(this.STORE) || 'null');
      if (c && this.validName(c.name) && /^[0-9a-f]{64}$/.test(c.sk) && /^[0-9a-f]{64}$/.test(c.ek) && /^[0-9a-f]{64}$/.test(c.pk)) this.cur = c;
    } catch (e) { }
    // a change that hasn't been backed up yet goes out when the tab is hidden or closed
    addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && this.syncT) this.syncNow().catch(() => { }); });
  },
  inClaude() { return Net.mode === 'claude'; },
  /* can accounts work here at all? (claude.ai needs its database, everywhere else needs the browser's crypto) */
  available() { return !!(window.crypto && crypto.subtle) && (this.inClaude() ? !!Net.db : true); },
  linked() { return this.available() && !!this.cur; },
  validName(v) { return typeof v === 'string' && /^[A-Za-z0-9_]{3,16}$/.test(v); },
  same(a, b) { return String(a || '').toLowerCase() === String(b || '').toLowerCase(); },
  store() { try { if (this.cur) localStorage.setItem(this.STORE, JSON.stringify(this.cur)); else localStorage.removeItem(this.STORE); } catch (e) { } },

  /* ---- bytes ---- */
  hex(u8) { return Array.from(u8, x => x.toString(16).padStart(2, '0')).join(''); },
  bytes(s) { return new Uint8Array(s.match(/../g).map(x => parseInt(x, 16))); },
  b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); },
  unb64(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); },
  async pipe(u8, stream) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer()); },
  late(p, ms, code = 'offline') { return Promise.race([p, wait(ms).then(() => { throw { code }; })]); },

  /* ---- the relay library loads only when an account is used ---- */
  async load() {
    if (!this.available()) throw { code: 'offline' };
    if (this.inClaude()) return null;
    if (this.lib) return this.lib;
    if (navigator.onLine === false) throw { code: 'offline' };
    let lib = null;
    try { lib = await Promise.race([import(this.LIB), wait(9000).then(() => null)]); } catch (e) { }
    if (!lib || typeof lib.SimplePool !== 'function') throw { code: 'offline' };
    this.lib = lib; this.pool = new lib.SimplePool();
    return lib;
  },
  /* username + password -> signing key and encryption key (the same on every device) */
  async keys(name, pw) {
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('a-bizarre-heist/account/v1/' + name.toLowerCase()), iterations: this.ITER }, base, 512));
    const sk = this.hex(bits.slice(0, 32)), ek = this.hex(bits.slice(32));
    // the public half: what an account is recognised by
    const pk = this.inClaude() ? this.hex(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('pk/' + sk)))) : this.lib.getPublicKey(this.bytes(sk));
    return { sk, ek, pk };
  },
  async aes(ek) { return crypto.subtle.importKey('raw', this.bytes(ek), 'AES-GCM', false, ['encrypt', 'decrypt']); },
  async seal(obj, ek) {
    let data = new TextEncoder().encode(JSON.stringify(obj)), flag = 0;
    if (typeof CompressionStream === 'function') { data = await this.pipe(data, new CompressionStream('gzip')); flag = 1; }
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.aes(ek), data));
    const out = new Uint8Array(13 + ct.length); out[0] = flag; out.set(iv, 1); out.set(ct, 13);
    return this.b64(out);
  },
  async unseal(text, ek) {
    const raw = this.unb64(text);
    let data = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(1, 13) }, await this.aes(ek), raw.slice(13)));
    if (raw[0] === 1) data = await this.pipe(data, new DecompressionStream('gzip'));
    return JSON.parse(new TextDecoder().decode(data));
  },
  async open(text, ek) { try { const b = await this.unseal(text, ek); return b && b.save && typeof b.save === 'object' ? b : null; } catch (e) { return null; } },

  /* ---- a sealed copy of each account used on this computer, so switching back never loses anything ---- */
  stashAll() { try { const o = JSON.parse(localStorage.getItem(this.STASH) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } },
  stashPut(cur, content, at) {
    const all = this.stashAll(), k = cur.name.toLowerCase();
    if (all[k] && all[k].pk === cur.pk && all[k].at > at) return;
    all[k] = { n: cur.name, pk: cur.pk, c: content, at };
    const keys = Object.keys(all).sort((a, b) => all[b].at - all[a].at);
    for (const x of keys.slice(6)) delete all[x];
    try { localStorage.setItem(this.STASH, JSON.stringify(all)); } catch (e) { }
  },
  stashNames() { return Object.values(this.stashAll()).filter(x => x && this.validName(x.n)).sort((a, b) => b.at - a.at).map(x => x.n); },

  /* ---- claude.ai: one document per username ---- */
  ref(name) { return Net.db.doc('accounts/' + name.toLowerCase()); },
  async cget(name) {
    let s; try { s = await this.late(this.ref(name).get(), 9000); } catch (e) { throw { code: 'offline' }; }
    const d = s && s.exists ? s.data() : null;
    return d && typeof d.pk === 'string' && typeof d.c === 'string' ? d : null;
  },
  async cput(cur, content, at) {
    const have = await this.cget(cur.name);
    if (have && have.pk !== cur.pk) throw { code: 'taken' };
    const ref = this.ref(cur.name);
    if (!have) {
      // first come, first served: a short lease so two people can't claim one name at the same moment
      let lease = { acquired: true };
      try { lease = await this.late(ref.acquire({ holder: (Net.uid || 'x') + ':' + cur.pk.slice(0, 12), ttlMs: 8000 }), 8000); } catch (e) { }
      if (!lease.acquired) throw { code: 'taken' };
      const again = await this.cget(cur.name); if (again && again.pk !== cur.pk) throw { code: 'taken' };
    }
    try { await this.late(ref.set({ v: 1, n: cur.name, pk: cur.pk, c: content, at }), 10000, 'publish'); }
    catch (e) { throw { code: e && e.code === 'invalid_argument' ? 'readonly' : 'publish' }; }
  },

  /* ---- everywhere else: the relays ---- */
  async query(filter) {
    await this.load();
    let evs = [];
    try { evs = await Promise.race([this.pool.querySync(this.RELAYS, filter, { maxWait: 5000 }), wait(7000).then(() => [])]); } catch (e) { }
    return (evs || []).filter(e => { try { return this.lib.verifyEvent(e); } catch (x) { return false; } });
  },
  /* did any relay answer? (an empty result from dead connections isn't "no such account") */
  reached() { try { const m = this.pool.listConnectionStatus(); return [...m.values()].some(v => v); } catch (e) { return navigator.onLine !== false; } },
  // which accounts have put a password on this username (normally zero or one)
  async owners(name) {
    await this.load();
    if (this.inClaude()) { const d = await this.cget(name); return new Set(d ? [d.pk] : []); }
    const evs = await this.query({ kinds: [this.KIND], '#t': ['abh-name:' + name.toLowerCase()], limit: 50 });
    if (!evs.length && !this.reached()) throw { code: 'offline' };
    return new Set(evs.filter(e => e.tags.some(t => t[0] === 'd' && t[1] === this.D)).map(e => e.pubkey));
  },
  /* the newest sealed save for this key: { content } or null */
  async latest(k, name) {
    if (this.inClaude()) { const d = await this.cget(name); return d && d.pk === k.pk ? { content: d.c } : null; }
    const evs = await this.query({ kinds: [this.KIND], authors: [k.pk], '#d': [this.D] });
    return evs.sort((a, b) => b.created_at - a.created_at)[0] || null;
  },
  // a big custom mask is shrunk for the online copy so the save fits
  shrinkMask(url) {
    return new Promise(res => {
      const im = new Image();
      im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 160; c.getContext('2d').drawImage(im, 0, 0, 160, 160); res(c.toDataURL('image/jpeg', 0.55)); } catch (e) { res(null); } };
      im.onerror = () => res(null);
      im.src = url;
    });
  },
  async publish(cur, save, at) {
    await this.load();
    const body = { name: cur.name, at, save };
    let content = await this.seal(body, cur.ek);
    if (content.length > this.MAX && save.maskImg) {
      body.save = Object.assign({}, save, { maskImg: await this.shrinkMask(save.maskImg) });
      content = await this.seal(body, cur.ek);
    }
    if (content.length > this.MAX) { body.save = Object.assign({}, save); delete body.save.maskImg; content = await this.seal(body, cur.ek); }
    if (this.cur && this.cur.pk === cur.pk) this.stashPut(cur, content, at);
    if (this.inClaude()) { await this.cput(cur, content, at); this.stashPut(cur, content, at); return 1; }
    const ts = this.lastTs = Math.max(Math.floor(at / 1000), this.lastTs + 1);
    const ev = this.lib.finalizeEvent({ kind: this.KIND, created_at: ts, tags: [['d', this.D], ['t', 'abh-name:' + cur.name.toLowerCase()]], content }, this.bytes(cur.sk));
    const sent = this.pool.publish(this.RELAYS, ev).map(p => Promise.race([p, wait(8000).then(() => { throw new Error('timeout'); })]));
    const ok = (await Promise.allSettled(sent)).filter(r => r.status === 'fulfilled').length;
    if (!ok) throw { code: 'publish' };
    this.stashPut(cur, content, at);
    return ok;
  },

  /* ---- what Meryl does with them ---- */
  /* put a password on a name. `save`: what goes into the account (your save, or a brand new one) */
  async link(name, pw, save = Save.data) {
    if (!this.validName(name)) throw { code: 'name' };
    if (pw.length < this.MIN_PW) throw { code: 'short' };
    if (Save.locked) throw { code: 'admin' };
    await this.load();
    const k = await this.keys(name, pw), own = await this.owners(name);
    if (own.has(k.pk)) throw { code: 'exists' };
    if (own.size) throw { code: 'taken' };
    const at = Date.now(), cur = { name, pk: k.pk, sk: k.sk, ek: k.ek, localAt: at, syncedAt: 0 };
    const copy = Object.assign({}, save, { username: name });
    await this.publish(cur, copy, at);
    // only now, with the account safely stored, does anything here change
    cur.syncedAt = at; save.username = name;
    this.cur = cur; this.store();
    return cur;
  },
  /* are these the right name and password? Gives back the account's save without touching anything */
  async verify(name, pw) {
    if (!this.validName(name) || !pw) throw { code: 'wrong' };
    let off = false;
    try { await this.load(); } catch (e) { off = true; if (!this.lib && !this.inClaude()) throw { code: 'offline' }; }
    const k = await this.keys(name, pw), st = this.stashAll()[name.toLowerCase()];
    let ev = null; if (!off) { try { ev = await this.latest(k, name); } catch (e) { off = true; } }
    const a = ev ? await this.open(ev.content, k.ek) : null, b = st && st.pk === k.pk ? await this.open(st.c, k.ek) : null;
    const body = a && b ? ((+b.at || 0) > (+a.at || 0) ? b : a) : a || b;
    if (!body) throw { code: off || (!this.inClaude() && !ev && !this.reached()) ? 'offline' : 'wrong' };
    return { k, body, name: this.validName(body.name) ? body.name : name, at: +body.at || Date.now(), online: !!a };
  },
  /* become that account (its save replaces the one in use here) */
  async adopt(a) {
    this.cur = { name: a.name, pk: a.k.pk, sk: a.k.sk, ek: a.k.ek, localAt: a.at, syncedAt: a.online ? a.at : 0 };
    clearTimeout(this.syncT); this.syncT = 0;
    Save.data = deepMerge(DEFAULT_SAVE(), JSON.parse(JSON.stringify(a.body.save))); Save.data.username = a.name;
    this.lastJson = JSON.stringify(Save.data); this.store();
    await this.keep();
  },
  /* same name, same password, two saves: keep the one on this device */
  async keepHere(a) {
    const at = Date.now(), cur = { name: a.name, pk: a.k.pk, sk: a.k.sk, ek: a.k.ek, localAt: at, syncedAt: 0 };
    Save.data.username = a.name;
    await this.publish(cur, Save.data, at); cur.syncedAt = at;
    this.cur = cur; this.store(); await this.keep();
  },
  /* write the save in use to this browser (and your claude.ai profile) right now */
  async keep() {
    clearTimeout(Save._timer);
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(Save.data)); } catch (e) { }
    try { await this.late(Save.flush(), 9000); } catch (e) { }
  },
  /* everything in the current account is online, or this throws */
  async backup() {
    if (!this.cur) return;
    if (!this.mine()) return;
    const j = JSON.stringify(Save.data);
    if (j !== this.lastJson) { this.lastJson = j; this.cur.localAt = Date.now(); this.store(); }
    if (this.backedUp()) return;
    try { await this.syncNow(); } catch (e) { throw { code: 'backup' }; }
    if (!this.backedUp()) { try { await this.syncNow(); } catch (e) { throw { code: 'backup' }; } }
  },
  /* switch accounts. Anything that goes wrong leaves you exactly where you were */
  async switchTo(name, pw) {
    if (Save.locked) throw { code: 'admin' };
    const a = await this.verify(name, pw);
    if (this.cur && a.k.pk === this.cur.pk) throw { code: 'same' };
    await this.backup();
    await this.adopt(a);
    return a;
  },
  async create(name, pw) {
    if (Save.locked) throw { code: 'admin' };
    if (!this.validName(name)) throw { code: 'name' };
    if (pw.length < this.MIN_PW) throw { code: 'short' };
    await this.backup();
    const fresh = DEFAULT_SAVE(); fresh.settings = JSON.parse(JSON.stringify(Save.data.settings || fresh.settings));
    const cur = await this.link(name, pw, fresh);
    Save.data = fresh; this.lastJson = JSON.stringify(fresh);
    await this.keep();
    return cur;
  },

  /* is the save in use the one that belongs to the account in use? Never back up one into the other */
  mine() { return !!this.cur && this.same(Save.data.username, this.cur.name); },
  // on boot: if another device saved newer progress, use it
  async pull() {
    if (!this.linked()) return;
    const off = !this.mine();
    if (off) {
      // the save that loaded belongs to somebody else (a switch was cut short): use this browser's copy if it's ours
      try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d && this.same(d.username, this.cur.name)) Save.data = deepMerge(DEFAULT_SAVE(), d); } catch (e) { }
    }
    const need = !this.mine();
    let body = null;
    try { const ev = await Promise.race([this.latest(this.cur, this.cur.name), wait(7000).then(() => null)]); if (ev) body = await this.open(ev.content, this.cur.ek); } catch (e) { }
    if (need && !body) { const st = this.stashAll()[this.cur.name.toLowerCase()]; if (st && st.pk === this.cur.pk) body = await this.open(st.c, this.cur.ek); }
    if (need && !body) { this.cur = null; this.store(); return; }
    if (body && (need || (+body.at || 0) > (this.cur.localAt || 0) + 2000)) {
      Save.data = deepMerge(DEFAULT_SAVE(), body.save); Save.data.username = this.cur.name;
      this.cur.localAt = this.cur.syncedAt = +body.at || Date.now(); this.store();
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(Save.data)); } catch (e) { }
      if (!need) setTimeout(() => UI.toast('Loaded your newer progress from your account.', 'gold', 4200), 1200);
    }
  },
  // called after every local save; only real changes count (so an untouched old save never overwrites newer progress)
  touch() {
    if (!this.linked() || !this.mine()) return;
    const j = JSON.stringify(Save.data);
    if (j === this.lastJson) return;
    this.lastJson = j;
    this.cur.localAt = Date.now(); this.store();
    if (!this.syncT) this.syncT = setTimeout(() => this.syncNow().catch(() => { }), this.SYNC_MS);
  },
  async syncNow() {
    clearTimeout(this.syncT); this.syncT = 0;
    if (!this.linked() || !this.mine()) return;
    if (this.syncing) { this.again = true; return this.syncing; }
    const cur = this.cur, at = cur.localAt || Date.now();
    this.syncing = this.publish(cur, Save.data, at).then(() => { if (this.cur === cur) { cur.syncedAt = at; this.store(); } }).finally(() => {
      this.syncing = null;
      if (this.again) { this.again = false; if (!this.backedUp() && !this.syncT) this.syncT = setTimeout(() => this.syncNow().catch(() => { }), 1500); }
    });
    return this.syncing;
  },
  backedUp() { return !!(this.cur && this.cur.syncedAt && this.cur.syncedAt >= this.cur.localAt); },
  // forget the account on this browser and wipe the local save (the online copy stays)
  logout() {
    clearTimeout(this.syncT); this.syncT = 0;
    this.cur = null; this.store();
    Save.reset();
  },

  msg(code) {
    return ({
      offline: "Can't reach the account storage. Check your internet and try again.",
      name: 'Usernames are 3 to 16 letters, numbers or underscores.',
      short: `Use at least ${this.MIN_PW} characters for your password.`,
      mismatch: "The two passwords don't match.",
      taken: 'Somebody already has a password on that name.',
      exists: 'That username and password are already an account.',
      wrong: "Wrong username or password, or that account doesn't exist.",
      same: "That's the account you're already using.",
      publish: "Couldn't save your account online. Check your internet and try again.",
      backup: "Couldn't back up the account you're using now, so you haven't been switched. Check your internet and try again.",
      readonly: "You can play here, but this link doesn't let you save an account.",
      admin: 'Turn off admin mode first.'
    })[code] || 'Something went wrong. Try again.';
  },
  /* one form for all of it, in the prompt box.
     o: title, sub, name (fixed, shown only), askName, value, pw2 (type it twice), ok, alt, cancel, run(name, pw)
     Resolves { ok, v } · { alt } · { cancel } · { code } when run() failed with a code listed in o.leave */
  form(o) {
    return new Promise(res => {
      const box = $('#promptBox'); box.innerHTML = ''; box.style.zIndex = UI.menuOpen ? 80 : '';
      const name = o.askName ? h('input', { type: 'text', maxlength: 16, placeholder: 'Username', autocomplete: 'username', spellcheck: 'false', id: 'acctName' }) : null;
      if (name) name.value = o.value || '';
      const pw = h('input', { type: 'password', maxlength: 64, placeholder: o.pw2 ? 'New password' : 'Password', autocomplete: o.pw2 ? 'new-password' : 'current-password', id: 'acctPw' });
      const pw2 = o.pw2 ? h('input', { type: 'password', maxlength: 64, placeholder: 'Type it again', autocomplete: 'new-password', id: 'acctPw2' }) : null;
      const err = h('div', { class: 'err' }, o.err || '');
      const ok = h('button', { class: 'btn gold', id: 'acctOk' }, o.ok || 'OK'), no = o.cancel ? h('button', { class: 'btn', id: 'acctNo' }, o.cancel) : null, alt = o.alt ? h('button', { class: 'btn', id: 'acctAlt', style: 'margin-right:auto' }, o.alt) : null;
      box.append(...[h('div', { class: 'cap' }, o.title), h('div', { class: 'rule' }), o.sub ? h('div', { class: 'muted', style: 'font-size:13px' }, o.sub) : null, name, pw, pw2, err, h('div', { class: 'row' }, alt, no, ok)].filter(Boolean));
      box.hidden = false;
      setTimeout(() => (name && !name.value ? name : pw).focus(), 60);
      let busy = false, done = false;
      const close = v => { if (done) return; done = true; this._shut = null; box.hidden = true; box.innerHTML = ''; res(v); };
      this._shut = () => close({ cancel: true });
      const lock = b => { busy = b; for (const x of [ok, no, alt, name, pw, pw2]) if (x) x.disabled = b; };
      const submit = async () => {
        if (busy) return;
        const n = name ? name.value.trim() : o.name, p = pw.value;
        const bad = !this.validName(n) ? 'name' : !p ? (o.pw2 ? 'short' : 'wrong') : o.pw2 && p.length < this.MIN_PW ? 'short' : o.pw2 && p !== pw2.value ? 'mismatch' : null;
        if (bad) { err.textContent = this.msg(bad); Sfx.deny(); return; }
        lock(true); ok.textContent = 'Checking…'; err.textContent = '';
        try { const v = await o.run(n, p); Sfx.cash(); close({ ok: true, v, name: n }); }
        catch (x) {
          const code = x && x.code; if (!code) console.warn('account', x);
          Sfx.deny(); lock(false); ok.textContent = o.ok || 'OK';
          if (o.leave && o.leave.includes(code)) { close({ code, name: n, pw: p }); return; }
          err.textContent = this.msg(code); pw.focus(); pw.select();
        }
      };
      ok.onclick = submit;
      const back = () => { if (busy || !no) return; Sfx.click(); close({ cancel: true }); };
      if (no) no.onclick = back;
      if (alt) alt.onclick = () => { if (busy) return; Sfx.click(); close({ alt: true }); };
      for (const i of [name, pw, pw2]) if (i) i.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); else if (e.key === 'Escape') back(); e.stopPropagation(); });
    });
  },
  /* a row of buttons in the prompt box. L: [[id, text, class], ...]. Resolves the id */
  choose(title, sub, L) {
    return new Promise(res => {
      const box = $('#promptBox'); box.innerHTML = ''; box.style.zIndex = UI.menuOpen ? 80 : '';
      const close = v => { this._shut = null; box.hidden = true; box.innerHTML = ''; res(v); };
      this._shut = () => close(null);
      const col = h('div', { style: 'display:flex;flex-direction:column;gap:8px;margin-top:10px' });
      for (const [id, text, cls] of L) col.append(h('button', { class: 'btn ' + (cls || ''), id: 'acctPick-' + id, style: 'width:100%', onclick: () => { Sfx.click(); close(id); } }, text));
      box.append(...[h('div', { class: 'cap' }, title), h('div', { class: 'rule' }), sub ? h('div', { class: 'muted', style: 'font-size:13px' }, sub) : null, col].filter(Boolean));
      box.hidden = false;
    });
  },
  shut() { if (this._shut) this._shut(); },
  /* log in from a menu (a new device with no save of its own) */
  async loginFlow(sub) {
    const r = await this.form({ title: 'Log in to your account', sub, askName: true, ok: 'Log in', cancel: 'Cancel', run: (n, p) => this.switchTo(n, p) });
    if (!r.ok) return false;
    UI.banner('LOGGED IN', `Welcome back, ${this.cur.name}`);
    await wait(900);
    location.reload();
    return true;
  },
  /* the Account part of the Settings menu */
  panel() {
    const box = h('div', { style: 'display:flex;flex-direction:column;gap:8px' }), redraw = () => UI.menuOpen && UI.menuOpen.redraw();
    box.append(h('div', { class: 'cap' }, 'Account'));
    if (this.cur) {
      const when = this.backedUp() ? `Last backup ${new Date(this.cur.syncedAt).toLocaleString()}.` : 'Your newest progress is waiting to be backed up.';
      box.append(h('div', { style: 'font-size:14px' }, `You're ${this.cur.name}. Your save is backed up online and locked with your password.`), h('div', { class: 'muted', style: 'font-size:13px' }, when), h('div', { class: 'muted', style: 'font-size:13px' }, "To switch accounts, click Meryl's window above Jodio in the hideout."));
      const out = h('button', { class: 'btn' }, 'Log out');
      out.onclick = () => {
        Sfx.click();
        const yes = h('button', { class: 'btn red' }, 'Log out'), stay = h('button', { class: 'btn', onclick: redraw }, 'Stay logged in');
        const note = h('div', {}, 'Your save leaves this browser. To get it back, log in with your username and password.');
        yes.onclick = async () => {
          yes.disabled = stay.disabled = true; yes.textContent = 'Backing up…';
          try { await this.backup(); }
          catch (e) {
            note.textContent = "Couldn't back up your newest progress (no connection). If you log out now, anything since your last backup is lost.";
            yes.disabled = stay.disabled = false; yes.textContent = 'Log out anyway';
            yes.onclick = () => { this.logout(); location.reload(); };
            return;
          }
          this.logout(); await this.keep(); location.reload();
        };
        out.replaceWith(h('div', { class: 'box', style: 'padding:12px' }, note, h('div', { style: 'display:flex;gap:8px;margin-top:8px' }, yes, stay)));
      };
      box.append(h('div', { style: 'display:flex;gap:8px' }, out));
    } else {
      box.append(h('div', { style: 'font-size:14px' }, Save.data.username ? "No password on your name yet. Meryl asks for one at her window in the hideout, above Jodio." : 'Played before on another computer? Log in to get your save.'));
      const li = h('button', { class: 'btn' }, 'Log in');
      li.onclick = () => { Sfx.click(); this.loginFlow(Save.data.username ? "Logging in swaps the save in this browser for your account's save." : ''); };
      box.append(h('div', { style: 'display:flex;gap:8px' }, li));
    }
    return box;
  }
};
Account.init();

/* hook into saving: an account's save is backed up shortly after it changes, and a newer
   save from another device is picked up when the game starts */
(() => {
  const flush = Save.flush, load = Save.load, reset = Save.reset;
  Save.flush = async function () { const r = await flush.apply(this, arguments); if (!this.locked) Account.touch(); return r; };
  Save.load = async function () {
    await load.apply(this, arguments);
    if (Account.linked()) await Account.pull();
    if (typeof sanitizeSave === 'function') sanitizeSave(this.data);
    Account.lastJson = JSON.stringify(this.data);
  };
  Save.reset = function () { if (Account.cur) { Account.cur = null; Account.store(); } return reset.apply(this, arguments); };
})();
