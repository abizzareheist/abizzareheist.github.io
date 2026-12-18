'use strict';
/* =========================================================
   merylwin.js: Meryl's office window, up on the hideout wall
   above Jodio. She keeps the book of accounts.
     · the first time you're in the hideout with no password on your
       name, the view flies up to her and she asks you to make one
     · after that, click her to switch: log in to another account or
       make a new one. If it doesn't work out, you stay who you are.
   The accounts themselves are in account.js.
   ========================================================= */
const MerylWin = {
  on: false, k: 0, W: null, hum: null, busy: false, later: false,
  X: 0.05, Y0: 1.95, Y1: 2.74, WD: 1.56,

  /* ---- the room behind the wall ---- */
  build(W) {
    const S = W.scene, Z0 = -4.4, HH = 3.3, X0 = -6.2, X1 = 6.2;
    this.W = W; this.on = false; this.k = 0; this.talk = 0; this.gl = 0;
    const { X, Y0, Y1, WD } = this, xl = X - WD / 2, xr = X + WD / 2;
    // cut the opening: the back wall becomes four pieces round it
    const wall = S.children.find(o => o.isMesh && o.geometry.type === 'BoxGeometry' && Math.abs(o.geometry.parameters.width - (X1 - X0)) < 0.01 && Math.abs(o.geometry.parameters.depth - 0.3) < 0.01 && Math.abs(o.position.z - Z0) < 0.01);
    if (wall) {
      const m = wall.material; S.remove(wall); wall.geometry.dispose();
      addBox(W, xl - X0, HH, 0.3, (X0 + xl) / 2, 0, Z0, m, { uv: 2, collide: false });
      addBox(W, X1 - xr, HH, 0.3, (xr + X1) / 2, 0, Z0, m, { uv: 2, collide: false });
      addBox(W, WD, Y0, 0.3, X, 0, Z0, m, { uv: 2, collide: false });
      addBox(W, WD, HH - Y1, 0.3, X, Y1, Z0, m, { uv: 2, collide: false });
    }
    const root = grp(S), nf = { fog: false };
    const std = (c, r = 0.8, me = 0, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: me }, nf, o));
    const box = (w, hh, d, x, y, z, m, par = root) => { const o = mesh(new THREE.BoxGeometry(w, hh, d), m, par, x, y, z); o.castShadow = false; return o; };
    // the office: papered walls, a ceiling, a shelf of account books, a small safe
    const paper = Tex.make(256, 256, (g, w, hh) => {
      g.fillStyle = '#3c5a50'; g.fillRect(0, 0, w, hh);
      g.fillStyle = 'rgba(20,34,30,.35)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, hh);
      g.fillStyle = 'rgba(226,190,110,.5)'; for (let y = 16; y < hh; y += 42) for (let x = 23; x < w; x += 32) { g.save(); g.translate(x, y + (x % 64 > 32 ? 21 : 0)); g.rotate(Math.PI / 4); g.fillRect(-3, -3, 6, 6); g.restore(); }
    });
    const wp = std('#ffffff', 0.9, 0, { map: paper }), wood = std('#5a3620', 0.6), dark = std('#2a1a10', 0.7), brass = std('#c9a227', 0.3, 0.9);
    const bz = -6.0, oy = 0.8;
    box(3.2, 2.6, 0.05, X, oy + 1.3, bz, wp); box(0.05, 2.6, 1.5, X - 1.55, oy + 1.3, (bz - 4.55) / 2, wp); box(0.05, 2.6, 1.5, X + 1.55, oy + 1.3, (bz - 4.55) / 2, wp);
    box(3.2, 0.05, 1.6, X, oy + 2.45, (bz - 4.55) / 2, std('#d9cdb4', 0.95));
    for (const y of [2.3, 2.68]) box(1.05, 0.035, 0.22, X - 0.78, y, bz + 0.13, wood);
    const cols = ['#7a1f1f', '#23466b', '#2f5a3a', '#8a6a24', '#4a2a5a', '#70341a'];
    for (const [y, n, off] of [[2.318, 12, 0], [2.698, 7, 3]]) { let x = X - 1.26; for (let i = 0; i < n; i++) { const t = 0.045 + ((i * 7 + off) % 4) * 0.011, hh = 0.2 + ((i * 5 + off) % 3) * 0.022; const b = box(t, hh, 0.15, x + t / 2, y + hh / 2, bz + 0.13, std(cols[(i + off) % 6], 0.7)); if ((i + off) % 5 === 4) { b.rotation.z = -0.16; x += 0.02; } box(t * 1.02, 0.018, 0.152, b.position.x, b.position.y + hh * 0.22, bz + 0.13, brass).rotation.z = b.rotation.z; x += t + 0.004; } }
    const safe = grp(root, X + 0.86, 2.32, bz + 0.2); box(0.5, 0.46, 0.34, 0, 0, 0, std('#3a4146', 0.45, 0.7), safe); box(0.42, 0.38, 0.02, 0, 0, 0.175, std('#4c555b', 0.4, 0.75), safe);
    const dial = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20), brass, safe, 0.05, 0.03, 0.2); dial.rotation.x = Math.PI / 2; box(0.1, 0.02, 0.02, -0.11, 0.03, 0.2, brass, safe);
    // a framed picture of the island
    const pic = Tex.make(256, 180, (g, w, hh) => { const s = g.createLinearGradient(0, 0, 0, hh); s.addColorStop(0, '#ff9d5c'); s.addColorStop(0.55, '#ffd9a0'); s.addColorStop(0.56, '#2f7fa8'); s.addColorStop(1, '#17486a'); g.fillStyle = s; g.fillRect(0, 0, w, hh); g.fillStyle = '#274a38'; g.beginPath(); g.moveTo(20, 102); g.quadraticCurveTo(80, 48, 120, 74); g.quadraticCurveTo(170, 40, 236, 102); g.closePath(); g.fill(); g.fillStyle = '#fff2c9'; g.beginPath(); g.arc(196, 44, 15, 0, TAU); g.fill(); }, { repeat: false });
    box(0.5, 0.36, 0.03, X + 0.16, 2.66, bz + 0.04, dark); const pm = mesh(new THREE.PlaneGeometry(0.44, 0.3), std('#ffffff', 0.7, 0, { map: pic }), root, X + 0.16, 2.66, bz + 0.058); pm.castShadow = false;
    // the frame, the sill with its things, and a blind pulled most of the way up
    const fr = std('#6b4226', 0.5), T = 0.075, zf = Z0 + 0.17;
    const frame = [box(WD + T * 2, T, 0.1, X, Y1 + T / 2, zf, fr), box(T, Y1 - Y0, 0.1, xl - T / 2, (Y0 + Y1) / 2, zf, fr), box(T, Y1 - Y0, 0.1, xr + T / 2, (Y0 + Y1) / 2, zf, fr)];
    box(WD + 0.26, 0.05, 0.52, X, Y0 - 0.025, Z0 + 0.03, fr);
    for (let i = 0; i < 5; i++) { const s = box(WD - 0.04, 0.026, 0.004, X, Y1 - 0.02 - i * 0.026, Z0 + 0.06, std('#e8dcc0', 0.6)); s.rotation.x = 0.5; }
    for (const s of [-1, 1]) box(0.006, 0.36, 0.006, X + s * 0.6, Y1 - 0.2, Z0 + 0.075, brass);
    // brass plate under the sill
    const tx = Tex.label('ACCOUNTS', { size: 70, color: '#f0d28a', font: "'Dela Gothic One', sans-serif", pad: 20 });
    box(0.62, 0.13, 0.03, X, Y0 - 0.14, Z0 + 0.17, std('#2a1a10', 0.5));
    const pl = mesh(new THREE.PlaneGeometry(0.1 * tx.aspect, 0.1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, fog: false }), root, X, Y0 - 0.14, Z0 + 0.188); pl.castShadow = false;
    // the account book, a stamp and a bell
    const book = grp(root, X - 0.02, Y0 + 0.004, Z0 - 0.02); book.rotation.y = 0.06;
    const page = Tex.make(256, 180, (g, w, hh) => { g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, hh); g.fillStyle = 'rgba(120,90,50,.35)'; g.fillRect(w / 2 - 3, 0, 6, hh); g.strokeStyle = 'rgba(40,60,110,.45)'; g.lineWidth = 1.5; for (let y = 22; y < hh - 8; y += 13) for (const x of [14, w / 2 + 12]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + ((y * 7 + x) % 58), y); g.stroke(); } }, { repeat: false });
    box(0.4, 0.022, 0.25, 0, 0.011, 0, std('#7a1f1f', 0.6), book); const pg = mesh(new THREE.PlaneGeometry(0.37, 0.225), std('#ffffff', 0.9, 0, { map: page }), book, 0, 0.0235, 0); pg.rotation.x = -Math.PI / 2; pg.castShadow = false;
    const bell = grp(root, X + 0.5, Y0, Z0 + 0.1); const bd = mesh(new THREE.SphereGeometry(0.05, 18, 10, 0, TAU, 0, Math.PI / 2), brass, bell, 0, 0.012, 0); bd.castShadow = false; mesh(new THREE.CylinderGeometry(0.058, 0.06, 0.012, 20), dark, bell, 0, 0.006, 0); mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.018, 8), brass, bell, 0, 0.068, 0);
    const st = grp(root, X - 0.5, Y0, Z0 + 0.1); mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.03, 14), dark, st, 0, 0.015, 0); mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.06, 10), wood, st, 0, 0.06, 0); mesh(new THREE.SphereGeometry(0.019, 12, 10), wood, st, 0, 0.095, 0);
    // a green desk lamp
    const lp = grp(root, X + 0.62, Y0, Z0 - 0.28); mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.02, 16), brass, lp, 0, 0.01, 0); mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.3, 8), brass, lp, 0, 0.16, 0);
    const sh = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 16, 1, false, 0, Math.PI), std('#1f7a46', 0.3, 0.2, { side: THREE.DoubleSide, emissive: '#1f7a46', emissiveIntensity: 0.5 }), lp, -0.04, 0.31, 0); sh.rotation.set(0, 0, Math.PI / 2);
    const gl = mesh(new THREE.BoxGeometry(0.18, 0.012, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0c8').multiplyScalar(1.6), toneMapped: false, fog: false }), lp, -0.04, 0.295, 0); gl.castShadow = false;
    const li = new THREE.PointLight('#ffd9a0', 2.1, 3.6, 1.4); li.position.set(X + 0.22, 2.72, -4.62); S.add(li); this.li = li;
    // Meryl, leaning on the sill
    const hum = this.hum = makeMeryl(); hum.root.position.set(X, oy, -4.83); root.add(hum.root);
    hum.root.traverse(o => { if (o.isMesh && o.material) { o.castShadow = false; } });
    this.seatY = oy;
    const hit = mesh(new THREE.BoxGeometry(WD + 0.15, Y1 - Y0 + 0.25, 0.12), new THREE.MeshBasicMaterial({ visible: false }), root, X, (Y0 + Y1) / 2 - 0.05, Z0 + 0.22); hit.castShadow = false;
    root.traverse(o => { if (o.isMesh) o.userData.npc = 'merylwin'; });
    const self = this;
    W.npcs.push({ id: 'merylwin', label: 'Meryl Mei Qi', get role() { return Account.linked() ? `Your account: ${Account.cur.name} · click to switch` : 'Put a password on your name'; }, hum: { root, j: { head: hum.j.head }, glow: (r, g, b) => { hum.glow(r, g, b); fr.emissive.setRGB(r * 2.4, g * 2.4, b * 2.4); self.gl = r > 0 ? 1 : 0; } } });
    W.updaters.push((dt, t) => this.pose(dt, t));
  },
  pose(dt, t) {
    const u = this.hum; if (!u || !this.W || World.cur !== this.W) return;
    const typing = this.on && UI.dlg.typing; this.talk = damp(this.talk || 0, typing ? 1 : 0, 8, dt);
    this.att = damp(this.att || 0, this.on ? 1 : this.gl ? 0.8 : 0, 4, dt);
    const a = this.att, T = this.talk;
    u.resetPose();
    u.set({ spine: [0.2 - a * 0.06, 0, 0], neck: [0.02, 0, 0], shL: [-0.62, 0, 0.3], elL: [-1.18, -0.95, 0], handL: [0.1, 0, -0.2], shR: [-0.62, 0, -0.3], elR: [-1.18, 0.95, 0], handR: [0.1, 0, 0.2], hipL: [0.04, 0, 0.05], hipR: [0.04, 0, -0.05] });
    // one hand comes up while she's talking
    const g = T * (0.55 + 0.45 * Math.sin(t * 2.3)); u.j.shR.rotation.x -= g * 0.22; u.j.elR.rotation.x -= g * 0.55; u.j.handR.rotation.z += Math.sin(t * 5.1) * 0.2 * T;
    // otherwise she reads her book and looks over the garage now and then
    const look = Math.max(0, Math.sin(t * 0.35)) ** 3, yaw = Math.sin(t * 0.23) * 0.5 * look;
    const c = R.camera.position, hp = u.j.head.getWorldPosition(V3()), cy = clamp(Math.atan2(c.x - hp.x, c.z - hp.z), -0.7, 0.7), cp = clamp(-Math.atan2(c.y - hp.y, Math.hypot(c.x - hp.x, c.z - hp.z)), -0.5, 0.5);
    u.j.head.rotation.set(lerp(lerp(0.34, 0.12, look), cp - 0.14, a) + Math.sin(t * 7) * 0.03 * T, lerp(yaw, cy, a), Math.sin(t * 0.5) * 0.03 + Math.sin(t * 2.1) * 0.03 * T);
    u.breathe(t, 0.8);
  },
  /* ---- the camera flies up to the window and back ---- */
  cam(dt) {
    this.k = clamp(this.k + (this.on ? 1 : -1) * dt / 0.85, 0, 1);
    if (this.k <= 0) return;
    const e = easeIO(this.k), cam = R.camera, W = this.W, t = W.t, q0 = cam.quaternion.clone(), p0 = cam.position.clone(), f0 = cam.fov;
    const asp = cam.aspect, to = V3(this.X + Math.sin(t * 0.4) * 0.012 + (Hub.fx || 0) * 0.1, 2.3 + Math.sin(t * 0.6) * 0.008, -3.24);
    cam.position.copy(to); cam.lookAt(this.X, 2.1, -4.8); const q1 = cam.quaternion.clone();
    const f1 = clamp(2 * Math.atan(Math.tan(23 * Math.PI / 180) * Math.max(1, 1.05 / asp)) * 180 / Math.PI, 40, 74);
    cam.position.copy(p0).lerp(to, e); cam.quaternion.copy(q0).slerp(q1, e); R.setFov(lerp(f0, f1, e));
  },
  say(t, o) { return UI.dlg.say('Meryl Mei Qi', t, Object.assign({ pitch: 290, cps: 46, noWait: true }, o || {})); },
  async enter() {
    this.on = true; this.W.quiet = true; Hub.setHover(null); $('#hubHud').hidden = true; Sfx.whoosh && Sfx.whoosh();
    await wait(750);
  },
  async leave() {
    UI.dlg.hide(); $('#promptBox').hidden = true; this.on = false; if (this.W) this.W.quiet = false;
    if (Game.state === 'hub') { $('#hubHud').hidden = false; Hub.refreshHud(); }
    await wait(500);
  },
  /* left the hideout in the middle of it (the party leader started a heist) */
  abort() { if (!this.on) return; this.on = false; this.k = 0; this.gone = true; Account.shut(); UI.dlg.hide(); if (this.W) this.W.quiet = false; },
  async reload(line) {
    await this.say(line); await wait(1300); UI.fade(true, 350); await wait(450); location.reload(); return 'reload';
  },
  sum(s) {
    const st = s.eq && s.eq.stand && STANDS[s.eq.stand];
    return `${fmtMoney(s.money || 0)} · ${(s.stats && s.stats.wins) || 0} heists won · ${st ? st.name : 'no Stand'}`;
  },

  /* ---- the first visit: nobody gets on the crew's books without one ---- */
  async require() {
    if (this.busy || this.later || !Save.data.tutorialDone || !Save.data.username || Save.locked || !Account.available() || Account.cur) return false;
    if (!Account.inClaude() && navigator.onLine === false) return false;
    this.busy = true; this.gone = false;
    try {
      await wait(350); if (Game.state !== 'hub') return false;
      await this.enter();
      const r = await this.password(true);
      if (r === 'reload') return true;
      if (!this.gone) await this.leave();
    } catch (e) { console.warn('meryl', e); this.on = false; if (this.W) this.W.quiet = false; $('#promptBox').hidden = true; $('#hubHud').hidden = Game.state !== 'hub'; }
    finally { this.busy = false; }
    return false;
  },
  async password(first) {
    const me = () => Save.data.username;
    this.say(first ? `${me()}! Up here. Nobody's in my book until there's a password on their name.` : `${me()}. Still no password. Let's fix that.`);
    let mode = 'make', pw = '', err = '';
    try { const own = await Promise.race([Account.owners(me()), wait(6000).then(() => null)]); if (own && own.size) mode = 'taken'; } catch (e) { if (e && e.code === 'offline') mode = 'down'; }
    await wait(900);
    for (;;) {
      if (this.gone) return;
      if (mode === 'make') {
        this.say(`Make a password for ${me()}. You'll need it to get back in.`);
        const r = await Account.form({ title: `Make a password for ${me()}`, sub: `At least ${Account.MIN_PW} characters, and not one you use anywhere else. Write it down: if you forget it, nobody can get it back.`, name: me(), pw2: true, err, ok: 'Make my password', alt: 'I already have an account', cancel: first ? null : 'Not now', leave: ['taken', 'exists', 'offline', 'publish', 'readonly'], run: (n, p) => Account.link(n, p) });
        err = '';
        if (r.ok) return this.done();
        if (r.cancel) return;
        if (r.alt) { mode = 'login'; continue; }
        pw = r.pw; mode = r.code === 'taken' ? 'taken' : r.code === 'exists' ? 'exists' : 'down'; if (r.code === 'readonly') mode = 'readonly';
      } else if (mode === 'taken') {
        this.say(`There's already a ${me()} in my book, with a password. If that's you, type it. If it isn't, pick another name.`);
        const r = await Account.form({ title: `Password for ${me()}`, name: me(), ok: "That's me", alt: 'Pick another name', cancel: first ? null : 'Not now', leave: ['offline'], run: (n, p) => Account.verify(n, p) });
        if (r.cancel) return;
        if (r.alt) { mode = 'rename'; continue; }
        if (!r.ok) { mode = 'down'; continue; }
        const q = await this.which(r.v); if (q) return q; mode = 'taken';
      } else if (mode === 'rename') {
        this.say('New name, then. And a password to go with it. You keep everything you have.');
        const r = await Account.form({ title: 'Pick another name', sub: `3 to 16 letters, numbers or underscores. The password needs at least ${Account.MIN_PW} characters.`, askName: true, pw2: true, ok: 'Make my password', alt: 'Back', leave: ['offline', 'publish', 'readonly'], run: (n, p) => Account.link(n, p) });
        if (r.ok) { Net.setLobby(); return this.done(); }
        if (r.cancel) return;
        mode = r.alt ? 'taken' : r.code === 'readonly' ? 'readonly' : 'down';
      } else if (mode === 'login') {
        this.say("Been here before? Name and password.");
        const r = await Account.form({ title: 'Log in', askName: true, ok: 'Log in', alt: 'Back', leave: ['offline'], run: (n, p) => Account.verify(n, p) });
        if (r.cancel) return;
        if (r.alt) { mode = 'make'; continue; }
        if (!r.ok) { mode = 'down'; continue; }
        const q = await this.which(r.v); if (q) return q; mode = 'login';
      } else if (mode === 'exists') {
        let v = null; try { v = await Account.verify(me(), pw); } catch (e) { }
        if (!v) { mode = 'taken'; continue; }
        const q = await this.which(v); if (q) return q; mode = 'make';
      } else {
        // nothing to write to right now: nobody gets locked out of the game over it
        this.say(mode === 'readonly' ? "Your link only lets you look, so I can't write you in. Go on, play." : "The line's dead. I can't write you in right now.");
        const r = mode === 'readonly' ? 'skip' : await Account.choose("Can't reach the account storage", 'Check your internet. You can play now and make your password next time.', [['again', 'Try again', 'gold'], ['skip', 'Play for now']]);
        if (mode === 'readonly') await wait(2600);
        if (r === 'again') { mode = 'make'; continue; }
        this.later = true; return;
      }
    }
  },
  /* the right password for an account that already has a save */
  async which(v) {
    const here = Account.same(v.name, Save.data.username), s = v.body.save;
    this.say(here ? "That's you. I have a save of yours here, too. Which one do we keep?" : `${v.name}. I know that one. This browser drops ${Save.data.username} and loads ${v.name}.`);
    const L = [['load', `Saved online: ${this.sum(s)}`, 'gold']]; if (here) L.push(['here', `On this computer: ${this.sum(Save.data)}`]); L.push(['back', 'Back']);
    const r = await Account.choose(here ? 'Keep which save?' : `Log in as ${v.name}?`, here ? 'The other one is gone for good.' : `${Save.data.username} has no password yet, so its save can't be brought back.`, L);
    if (r === 'load') { await Account.adopt(v); return this.reload(`Welcome back, ${v.name}.`); }
    if (r === 'here') { try { await Account.keepHere(v); } catch (e) { UI.toast(Account.msg(e && e.code)); Sfx.deny(); return null; } return this.done(); }
    return null;
  },
  async done() {
    Hub.refreshHud(); UI.toast(`Password set. ${Account.cur.name}'s save is backed up online.`, 'gold', 4200);
    await this.say(`Good. ${Account.cur.name} is yours now. Want to be somebody else? Click my window.`); await wait(2300);
    return 'done';
  },

  /* ---- clicking her window ---- */
  async visit() {
    if (this.busy) return;
    if (Save.locked) { UI.toast('Turn off admin mode before changing accounts.'); Sfx.deny(); return; }
    if (!Account.available()) { UI.toast("Accounts aren't available here. Open the game from its own link while signed in."); Sfx.deny(); return; }
    this.busy = true; this.gone = false;
    try {
      await this.enter();
      if (!Account.cur) { if ((await this.password(false)) === 'reload') return; }
      else if ((await this.desk()) === 'reload') return;
      if (!this.gone) await this.leave();
    } catch (e) { console.warn('meryl', e); await this.leave(); }
    finally { this.busy = false; }
  },
  async desk() {
    const me = Account.cur.name;
    this.say(pick([`${me}. What now?`, `Back again, ${me}? Make it quick.`, `${me}. Your page is right here. Want a different one?`]));
    for (;;) {
      if (this.gone) return;
      const others = Account.stashNames().filter(n => !Account.same(n, me)).slice(0, 3);
      const r = await Account.choose(`You're ${me}`, Account.backedUp() ? 'Your save is backed up online.' : 'Your newest progress gets backed up before you switch.', [
        ...others.map(n => ['as:' + n, `Switch to ${n}`]), ['login', others.length ? 'Log in to another account' : 'Log in to an existing account'], ['new', 'Make a new account'], ['no', 'Never mind', 'gold']]);
      if (!r || r === 'no') return;
      if (r === 'new') {
        this.say(`A clean page. ${me} stays in my book, safe, for whenever you want to come back.`);
        const q = await Account.form({ title: 'Make a new account', sub: 'A brand new save, from the beginning.', askName: true, pw2: true, ok: 'Make it', cancel: `Stay ${me}`, run: (n, p) => Account.create(n, p) });
        if (q.ok) return this.reload(`${Account.cur.name}. Never seen you before in my life.`);
      } else {
        const want = r.startsWith('as:') ? r.slice(3) : '';
        this.say(want ? `${want}, huh? Prove it.` : 'Name and password. Get it wrong and you stay who you are.');
        const q = await Account.form({ title: want ? `Password for ${want}` : 'Log in to an account', askName: true, value: want, ok: 'Switch', cancel: `Stay ${me}`, run: (n, p) => Account.switchTo(n, p) });
        if (q.ok) return this.reload(`${Account.cur.name}. Good to see you.`);
      }
      this.say(`Suit yourself. You're still ${me}.`);
    }
  }
};

/* ---------------- wiring ---------------- */
{
  const bg0 = buildGarage;
  buildGarage = function () { const W = bg0.apply(this, arguments); try { MerylWin.build(W); } catch (e) { console.error('meryl window', e); } return W; };
  const hu0 = Hub.update;
  Hub.update = function (dt) { const r = hu0.apply(this, arguments); if (MerylWin.on || MerylWin.k > 0) MerylWin.cam(dt); return r; };
  const ho0 = Hub.open;
  Hub.open = function (id) { if (id === 'merylwin') { Sfx.click(); this.setHover(null); MerylWin.visit(); return; } return ho0.apply(this, arguments); };
  const hx0 = Hub.exit;
  Hub.exit = function () { MerylWin.abort(); return hx0.apply(this, arguments); };
}
