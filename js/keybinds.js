/* =====================================================================
   keybinds.js: rebind every game control, keyboard or mouse.
   Settings (pause menu or title screen) > Controls > Keybinds.

   How it works: the game reads "logical" keys (Input.pressed('KeyE'),
   Input.mouse.l ...). Input turns each physical key or mouse button you
   press into the logical keys bound to it (core.js asks Binds.logical),
   so nothing else in the game has to know about rebinding.
   Some actions share a default key but are split so they can be moved
   apart: Stand moves (Ability1-4) vs gun/fists (Digit1/2), utility
   slots (Util1-3) vs the car horn (Honk) and throwing loot (KeyG).
   Aim can be hold or toggle, with its own sensitivity.
   ===================================================================== */
const BIND_ACTIONS = [
  // logical id, what it does, default physical key, group
  ['KeyW', 'Move forward / accelerate', 'KeyW', 'Movement'],
  ['KeyS', 'Move back / brake', 'KeyS', 'Movement'],
  ['KeyA', 'Move left / steer left', 'KeyA', 'Movement'],
  ['KeyD', 'Move right / steer right', 'KeyD', 'Movement'],
  ['ShiftLeft', 'Sprint / swim harder / mask up', 'ShiftLeft', 'Movement'],
  ['Space', 'Jump / climb / handbrake', 'Space', 'Movement'],
  ['KeyC', 'Crouch', 'KeyC', 'Movement'],
  ['Mouse0', 'Shoot / punch / Stand attack', 'Mouse0', 'Combat'],
  ['Mouse2', 'Aim down sights', 'Mouse2', 'Combat'],
  ['KeyF', 'Reload', 'KeyF', 'Combat'],
  ['KeyQ', 'Next gun', 'KeyQ', 'Combat'],
  ['Digit1', 'Gun', 'Digit1', 'Combat'],
  ['Digit2', 'Fists', 'Digit2', 'Combat'],
  ['KeyR', 'Summon or dismiss Stand', 'KeyR', 'Stand'],
  ['Ability1', 'Stand move 1', 'Digit1', 'Stand'],
  ['Ability2', 'Stand move 2', 'Digit2', 'Stand'],
  ['Ability3', 'Stand move 3', 'Digit3', 'Stand'],
  ['Ability4', 'Stand move 4', 'Digit4', 'Stand'],
  ['Util1', 'Utility slot 1', 'KeyG', 'Utilities'],
  ['Util2', 'Utility slot 2', 'KeyH', 'Utilities'],
  ['Util3', 'Utility slot 3', 'KeyB', 'Utilities'],
  ['KeyX', 'Set off C4', 'KeyX', 'Utilities'],
  ['KeyE', 'Use / talk / get in and out of cars', 'KeyE', 'Other'],
  ['Grab', 'Pick up / set down things (click throws)', 'KeyV', 'Other'],
  ['Honk', 'Car horn', 'KeyH', 'Other'],
  ['KeyG', 'Throw carried loot (heists)', 'KeyG', 'Other'],
  ['KeyJ', 'Quest log', 'KeyJ', 'Other'],
  ['KeyT', 'Training panel (training room)', 'KeyT', 'Other'],
  ['VoiceMic', 'Voice chat: mic on / off', 'KeyT', 'Other']
];
const BIND_NAMES = {
  Space: 'Space', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', ControlLeft: 'L Ctrl', ControlRight: 'R Ctrl', AltLeft: 'L Alt', AltRight: 'R Alt',
  Tab: 'Tab', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'",
  Comma: ',', Period: '.', Slash: '/', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Backspace: 'Bksp', Delete: 'Del', Insert: 'Ins',
  Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn', Enter: 'Enter', NumpadEnter: 'Num Enter', NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadDecimal: 'Num .',
  Mouse0: 'M1', Mouse1: 'M3', Mouse2: 'M2', Mouse3: 'M4', Mouse4: 'M5'
};
// keys that can't be bound: they belong to menus and the browser
const BIND_RESERVED = new Set(['Escape', 'Enter', 'NumpadEnter', 'MetaLeft', 'MetaRight', 'ContextMenu', 'PrintScreen', 'F5', 'F11', 'F12']);
const BIND_OK = /^(Key[A-Z]|Digit[0-9]|Numpad\w+|F([1-9]|1[0-9]|2[0-4])|Mouse[0-4]|Space|Shift(Left|Right)|Control(Left|Right)|Alt(Left|Right)|Tab|CapsLock|Backquote|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Comma|Period|Slash|Arrow(Up|Down|Left|Right)|Backspace|Delete|Insert|Home|End|Page(Up|Down)|IntlBackslash)$/;

const Binds = {
  A: BIND_ACTIONS.map(([id, label, def, group]) => ({ id, label, def, group })),
  byId: {}, ids: new Set(), _src: undefined, _map: null, listening: null,
  init() { for (const a of this.A) { this.byId[a.id] = a; this.ids.add(a.id); } },
  /* saved settings: Save.data.settings.binds = { actionId: physicalCode or '' (unbound) } */
  get st() { return (typeof Save !== 'undefined' && Save.data && Save.data.settings) ? Save.data.settings : null; },
  get s() { const st = this.st; if (!st) return {}; if (!st.binds || typeof st.binds !== 'object' || Array.isArray(st.binds)) st.binds = {}; return st.binds; },
  phys(id) {
    const a = this.byId[id]; if (!a) return id;
    const v = this.s[id];
    if (v === '') return null;
    return typeof v === 'string' && BIND_OK.test(v) && !BIND_RESERVED.has(v) ? v : a.def;
  },
  table() {
    const s = this.s, sig = JSON.stringify(s);
    if (this._map && this._src === sig) return this._map;
    const m = new Map();
    for (const a of this.A) { const p = this.phys(a.id); if (!p) continue; if (!m.has(p)) m.set(p, []); m.get(p).push(a.id); }
    this._src = sig; return (this._map = m);
  },
  /* a physical key or mouse button -> the logical keys it presses */
  logical(code) {
    if (this.listening) return [];
    const t = this.table().get(code); if (t) return t;
    return this.ids.has(code) ? [] : [code];   // a default key whose action moved elsewhere does nothing
  },
  is(code, id) { return this.logical(code).includes(id); },
  name(code) {
    if (!code) return 'None';
    if (BIND_NAMES[code]) return BIND_NAMES[code];
    let m = /^Key([A-Z])$/.exec(code); if (m) return m[1];
    m = /^Digit([0-9])$/.exec(code); if (m) return m[1];
    m = /^Numpad([0-9])$/.exec(code); if (m) return 'Num ' + m[1];
    return code.replace(/([a-z])([A-Z])/g, '$1 $2');
  },
  label(id) { return this.name(this.phys(id)); },
  /* the keys printed in hints: 'E', 'R', 'M1'... -> whatever they're bound to now */
  HINT: { E: 'KeyE', R: 'KeyR', Q: 'KeyQ', F: 'KeyF', C: 'KeyC', X: 'KeyX', J: 'KeyJ', T: 'KeyT', M1: 'Mouse0', M2: 'Mouse2', Shift: 'ShiftLeft', Space: 'Space', LMB: 'Mouse0', RMB: 'Mouse2' },
  hint(k) { const id = this.HINT[k]; return id ? this.label(id) : k; },
  /* Stand move rows say 1-4 for Stand moves */
  standKey(k) { if (/^[1-4]$/.test(k)) return this.label('Ability' + k); return this.hint(k); },
  aimToggle() { const st = this.st; return !!(st && st.aimToggle); },
  adsSens() { const st = this.st, v = st && +st.adsSens; return v > 0 ? clamp(v, 0.2, 1.5) : 0.65; },
  moveKeys() {
    const L = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(id => this.label(id));
    return L.every(l => l.length === 1) ? L.join('') : L.join(' ');
  },
  controlsLine() {
    const L = id => this.label(id);
    return `${this.moveKeys()} move · ${L('ShiftLeft')} run · ${L('Space')} jump · ${L('KeyC')} crouch · ${L('KeyE')} use · ${L('Mouse2')} aim · ${L('Digit1')} gun · ${L('Digit2')} fists · ${L('KeyR')} Stand · Esc pause`;
  },
  oahuLine() { const L = id => this.label(id); return `${L('KeyE')} interact · ${L('Digit1')} gun · ${L('Digit2')} fists · ${L('KeyR')} Stand · ${L('ShiftLeft')} run · Esc pause`; },
  set(id, code) {
    const s = this.s, a = this.byId[id]; if (!a) return;
    if (code === a.def) delete s[id]; else s[id] = code || '';
    this.changed();
  },
  resetAll() { const st = this.st; if (st) st.binds = {}; this.changed(); },
  changed() {
    this._map = null; this._src = undefined;
    // nothing stays held down from the old layout
    Input.keys = {}; Input.down = {}; Input.mouse.l = false; Input.mouse.r = false;
    try { Save.write(); } catch (e) { }
    this.refreshHints();
  },
  refreshHints() {
    try { if (typeof HUD !== 'undefined' && HUD.hotbar && $('#hotbar')) HUD.hotbar(); } catch (e) { }
    const cpt = $('#clickPlay .muted'); if (cpt) cpt.textContent = this.controlsLine();
  },
  /* the keybind screen is waiting for a key: this one is the new bind */
  capture(e) {
    const L = this.listening; if (!L) return !!this.ui;
    e.preventDefault(); e.stopPropagation();
    if (e.code === 'Escape') { this.stopListening(); return true; }
    if (e.code === 'Backspace' || e.code === 'Delete') { this.set(L.id, ''); this.stopListening(); return true; }
    if (BIND_RESERVED.has(e.code) || !BIND_OK.test(e.code)) { Sfx.deny && Sfx.deny(); return true; }
    this.set(L.id, e.code); this.stopListening(); Sfx.click && Sfx.click();
    return true;
  },
  stopListening() { this.listening = null; if (this.ui) this.ui.draw(); }
};
Binds.init();

/* a "back to default" arrow for the keybind rows */
if (typeof Icon !== 'undefined' && !Icon.P.reset) Icon.P.reset = [['M5.2 12a6.8 6.8 0 1 0 2-4.8', 's'], ['M4.6 4.4v3.9h3.9', 's']];

/* ---------------- the keybind screen ---------------- */
const KB_CSS = `
#kbWrap{position:fixed;inset:0;z-index:80;background:rgba(8,6,5,.72);display:flex;align-items:center;justify-content:center;font-family:inherit}
#kbWrap .kbBox{width:min(560px,94vw);max-height:88vh;display:flex;flex-direction:column;gap:10px;padding:18px 20px}
#kbWrap .kbHead{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
#kbWrap .kbHead b{font-size:22px;letter-spacing:.12em;color:var(--gold)}
#kbWrap .kbList{overflow-y:auto;display:flex;flex-direction:column;gap:2px;padding-right:6px}
#kbWrap .kbGrp{font-size:11px;letter-spacing:.16em;color:var(--gold);margin:10px 0 4px}
#kbWrap .kbRow{display:flex;align-items:center;gap:10px;padding:4px 6px;border-radius:4px}
#kbWrap .kbRow:hover{background:rgba(255,255,255,.05)}
#kbWrap .kbRow .nm{flex:1;font-size:14px}
#kbWrap .kbRow .nm small{display:block;font-size:11px;color:#d9a441}
#kbWrap .kbKey{min-width:92px;padding:5px 10px;font-size:13px;font-weight:800;text-align:center}
#kbWrap .kbKey.wait{background:var(--gold);color:#1a1210;border-color:var(--gold)}
#kbWrap .kbKey.none{opacity:.55}
#kbWrap .kbRst{width:26px;height:26px;padding:0;font-size:12px;opacity:.75}
#kbWrap .kbFoot{display:flex;justify-content:space-between;gap:8px}
`;
const KeybindUI = {
  open() {
    if (Binds.ui) return;
    if (!this._css) { this._css = true; document.head.append(h('style', {}, KB_CSS)); }
    const wrap = h('div', { id: 'kbWrap' }), box = h('div', { class: 'box kbBox' });
    const list = h('div', { class: 'kbList' });
    const note = h('div', { class: 'setNote' }, 'Click a control, then press the new key or mouse button. Esc cancels, Backspace clears it.');
    box.append(
      h('div', { class: 'kbHead' }, h('b', {}, 'KEYBINDS'), h('span', { class: 'setNote' }, 'Esc pauses and closes menus; it can\'t be rebound.')),
      note, list,
      h('div', { class: 'kbFoot' },
        h('button', { class: 'btn', type: 'button', onclick: e => { e.preventDefault(); Sfx.click(); Binds.listening = null; Binds.resetAll(); this.draw(); } }, 'Reset all to default'),
        h('button', { class: 'btn gold', type: 'button', onclick: e => { e.preventDefault(); this.close(); } }, 'Done'))
    );
    wrap.append(box); document.body.append(wrap);
    // a mouse button while waiting becomes the bind (the click that started waiting has already happened)
    this._md = e => {
      if (!Binds.listening) return;
      e.preventDefault(); e.stopPropagation();
      const L = Binds.listening; Binds.listening = null;
      this._eat = true;   // and the click that follows it does nothing
      setTimeout(() => { Binds.set(L.id, 'Mouse' + e.button); Sfx.click(); this.draw(); }, 0);
    };
    this._ck = e => { if (this._eat) { this._eat = false; e.preventDefault(); e.stopPropagation(); } };
    this._cm = e => { if (Binds.listening || e.target.closest('#kbWrap')) e.preventDefault(); };
    // keys go to the keybind screen first, before any menu or the game hears them
    this._kd = e => {
      if (Binds.listening) { Binds.capture(e); e.stopImmediatePropagation(); return; }
      if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); this.close(); }
    };
    addEventListener('mousedown', this._md, true); addEventListener('click', this._ck, true); addEventListener('contextmenu', this._cm, true); addEventListener('keydown', this._kd, true);
    this.wrap = wrap; this.list = list; Binds.ui = this;
    this.draw();
  },
  close() {
    if (!Binds.ui) return;
    Binds.listening = null; Binds.ui = null;
    removeEventListener('mousedown', this._md, true); removeEventListener('click', this._ck, true); removeEventListener('contextmenu', this._cm, true); removeEventListener('keydown', this._kd, true);
    this.wrap.remove(); Sfx.click && Sfx.click();
    if (this.onClose) { const f = this.onClose; this.onClose = null; f(); }
  },
  draw() {
    const list = this.list; if (!list) return;
    const top = list.scrollTop; list.innerHTML = '';
    const users = new Map(); for (const a of Binds.A) { const p = Binds.phys(a.id); if (p) { if (!users.has(p)) users.set(p, []); users.get(p).push(a); } }
    let grp = '';
    for (const a of Binds.A) {
      if (a.group !== grp) { grp = a.group; list.append(h('div', { class: 'kbGrp' }, grp.toUpperCase())); }
      const p = Binds.phys(a.id), wait = Binds.listening && Binds.listening.id === a.id;
      const others = p ? users.get(p).filter(o => o !== a).map(o => o.label) : [];
      const key = h('button', { class: 'btn kbKey' + (wait ? ' wait' : '') + (p ? '' : ' none'), type: 'button' }, wait ? 'Press a key' : Binds.name(p));
      key.onclick = e => { e.preventDefault(); e.stopPropagation(); Sfx.click(); Binds.listening = wait ? null : { id: a.id }; this.draw(); };
      const row = h('div', { class: 'kbRow' }, h('div', { class: 'nm' }, a.label, others.length ? h('small', {}, 'Same key as: ' + others.join(', ')) : null), key);
      if (p !== a.def) row.append(h('button', { class: 'btn kbRst', type: 'button', title: 'Back to ' + Binds.name(a.def), onclick: e => { e.preventDefault(); Sfx.click(); Binds.listening = null; Binds.set(a.id, a.def); this.draw(); } }, Icon.el('reset', 14, 'currentColor')));
      else row.append(h('span', { style: 'width:26px' }));
      list.append(row);
    }
    list.scrollTop = top;
  }
};

/* ---------------- wiring ---------------- */
{
  // Settings: aim mode, aim sensitivity and the keybind screen, under the other settings
  const sc0 = Game.settingsControls.bind(Game);
  Game.settingsControls = function (win) {
    sc0(win);
    const st = Save.data.settings;
    const grp = h('div', { class: 'setGrp' });
    grp.append(h('div', { class: 'cap' }, 'CONTROLS'));
    // aim: hold the button, or click once to aim and again to stop
    const seg = h('div', { class: 'setSeg' });
    for (const [v, n] of [[false, 'Hold to aim'], [true, 'Toggle aim']]) {
      const b = h('button', { class: 'btn' + (!!st.aimToggle === v ? ' on' : ''), type: 'button' }, n);
      b.onclick = e => { e.preventDefault(); Sfx.click(); st.aimToggle = v; Input.mouse.r = false; try { Save.write(); } catch (er) { } for (const c of seg.children) c.classList.toggle('on', c === b); };
      seg.append(b);
    }
    grp.append(h('div', { class: 'setNote' }, `Aim down sights: ${Binds.label('Mouse2')}`), seg);
    // how fast the view turns while aiming, as a share of your mouse sensitivity
    const val = Binds.adsSens();
    const inp = h('input', { type: 'range', min: 0.2, max: 1.5, step: 0.05, value: val, id: 'set-AimSens' }), out = h('span', { style: 'min-width:36px;text-align:right' }, val.toFixed(2));
    inp.oninput = () => { st.adsSens = +inp.value; out.textContent = (+inp.value).toFixed(2); };
    inp.onchange = () => { try { Save.write(); } catch (er) { } };
    grp.append(h('label', {}, h('span', {}, 'Aim sensitivity'), inp, out));
    const kb = h('button', { class: 'btn gold', type: 'button' }, 'Keybinds');
    kb.onclick = e => { e.preventDefault(); Sfx.click(); KeybindUI.onClose = () => { const n = grp.querySelector('.setNote'); if (n) n.textContent = `Aim down sights: ${Binds.label('Mouse2')}`; }; KeybindUI.open(); };
    grp.append(kb);
    win.append(h('div', { class: 'rule' }), grp);
  };

  // the "click to take control" card lists your keys
  const rc0 = Game.requestControl.bind(Game);
  Game.requestControl = function () { const cpt = $('#clickPlay .muted'); if (cpt) cpt.textContent = Binds.controlsLine(); return rc0(); };

  // prompts, hotbar and Stand panel show the keys you bound
  const in0 = HUD.interact;
  HUD.interact = function (text, prog, key, dim, at) { if (key === undefined) key = 'E'; return in0.call(this, text, prog, key ? Binds.hint(key) : key, dim, at); };
  const hb0 = HUD.hotbar;
  HUD.hotbar = function () {
    const r = hb0.apply(this, arguments);
    const hb = $('#hotbar');
    // with a Stand kit out, 1-4 are its moves; 3 and 4 on their own are casing moves; otherwise 1 gun, 2 fists
    const kitOut = StandCtl.summoned && StandCtl.kit && StandCtl.kit();
    if (hb) for (const k of hb.querySelectorAll('.k')) {
      const t = k.textContent;
      if (/^[1-4]$/.test(t) && (kitOut || t === '3' || t === '4')) { k.textContent = Binds.standKey(t); continue; }
      const id = t === '1' ? 'Digit1' : t === '2' ? 'Digit2' : Binds.HINT[t]; if (id) k.textContent = Binds.label(id);
    }
    return r;
  };

  // toggle aim lets go when the gun goes away; the view turns at the aim sensitivity
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    if (Binds.aimToggle() && Input.mouse.r && (typeof Player === 'undefined' || Player.slot !== 1 || !Player.enabled || Player.downed || UI.menuOpen)) Input.mouse.r = false;
    return gf0.apply(this, arguments);
  };
}
