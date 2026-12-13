'use strict';
/* =========================================================
   evolve.js
     Beyonder: a new rarity, only for Stands that evolved.
     The Loca: a striped fruit. Eat it in the hideout and a Stand that can evolve
       evolves (75%), nothing happens (20%), or your Stand is gone (5%).
     Tooru's gift: at the end of his farm tutorial he hands you one, opened on the spot:
       a nice load of cash (50%), free rokas worth 30 minutes of your farm's picking (40%),
       a fat stack of cash (5%) or a Loca (5%).
   ========================================================= */

/* ---------------- the rarity ---------------- */
RARITY.beyonder = { name: 'Beyonder', color: '#5ef2e0' };
ROLL_PAL.beyonder = { glow: '#5ef2e0', edge: '#0b9f93', core: '#f0fffd', beam: '#8bfff2', spark: '#c9fff9', duo: 1, sh: [0.0, 0.06, 0.07], mid: [0.36, 0.68, 0.72], hi: [0.94, 1, 1], wash: [0.85, 1, 0.98], washAmt: 0.45, fill: 0.55, haze: 0.36, chord: [523, 784, 988, 1319, 1568, 2093] };
// a Stand eaten away: a grey aura that never warms up
ROLL_PAL.void = { glow: '#8a8496', edge: '#2a2632', core: '#e8e4f0', beam: '#6d6878', spark: '#b8b2c4', duo: 1, sh: [0.02, 0.02, 0.03], mid: [0.34, 0.32, 0.38], hi: [0.85, 0.84, 0.88], wash: [0.8, 0.8, 0.84], washAmt: 0.2, fill: 0.25, haze: 0.2, chord: [196, 208, 233, 262] };
ROLL_LINES.beyonder = {
  paco: "Hermano... that's not a colour I've ever seen. What IS that?",
  jodio: "Beyonder. Okay. I'm not even going to pretend I'm not impressed.",
  dragona: 'Beyond everything. That is the smoothest thing that has ever happened in here.',
  charming: "I can't sell that. Nobody can. You just have it.",
  usagi: "BEYONDER?! That's not even on the list! I'm shaking!"
};
ROLL_TALKERS.beyonder = 3;
if (!ROLL_ASK.includes('beyonder')) ROLL_ASK.push('beyonder');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.sptw = '#8c7ae6';

/* what each Stand evolves into (C-Moon and the rest join here) */
const EVOLVE = { sp: 'sptw' };
const LOCA_ODDS = { evolve: 75, nothing: 20, gone: 5 };

/* ---------------- the Loca ---------------- */
ITEMS.loca = {
  name: 'Loca', type: 'Consumable', slot: 'Quick use', stack: 5, price: 0, cat: 'none',
  desc: "A heavy striped fruit from Tooru's orchard. Eat it standing in the middle of the hideout. A Stand that can evolve has a 75% chance to evolve, 20% nothing happens, and 5% your Stand is gone for good."
};
/* the fruit: round and a little squat, ten lobes in green and red, speckled, a woody stem */
function makeLocaFruit(R0 = 0.075) {
  const g = new THREE.Group(), n = 10;
  const tex = Tex.make(256, 128, (x, w, hh) => {
    for (let i = 0; i < n; i++) {
      const x0 = i * w / n, gr = x.createLinearGradient(x0, 0, x0 + w / n, 0);
      const c = i % 2 ? ['#6a1022', '#cf3550', '#6a1022'] : ['#4f6a14', '#a9c94a', '#4f6a14'];
      gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(1, c[0]);
      x.fillStyle = gr; x.fillRect(x0, 0, w / n + 1, hh);
    }
    const r = rkRand(31);
    for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(28,36,8,${(0.2 + r() * 0.4).toFixed(2)})`; x.fillRect(r() * w, r() * hh, 1.3, 1.3); }
    const v = x.createLinearGradient(0, 0, 0, hh);
    v.addColorStop(0, 'rgba(0,0,0,0.4)'); v.addColorStop(0.22, 'rgba(0,0,0,0)'); v.addColorStop(0.8, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
    x.fillStyle = v; x.fillRect(0, 0, w, hh);
  }, { repeat: false });
  const geo = new THREE.SphereGeometry(R0, 60, 28), P = geo.attributes.position, U = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) {
    const u = U.getX(i), v = U.getY(i), lobe = 0.5 + 0.5 * Math.cos(TAU * n * (u - 0.5 / n)), side = Math.sin(v * Math.PI);
    const k = 1 + 0.075 * lobe * side - 0.03 * side;
    P.setXYZ(i, P.getX(i) * k, P.getY(i) * 0.84, P.getZ(i) * k);
  }
  geo.computeVertexNormals();
  mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.02 }), g);
  const wood = MAT.std('#5a3d1e', 0.85);
  const stem = mesh(new THREE.CylinderGeometry(R0 * 0.09, R0 * 0.14, R0 * 0.55, 8), wood, g, 0, R0 * 0.98, 0); stem.rotation.z = 0.25;
  for (const s of [-1, 1]) { const lf = mesh(new THREE.SphereGeometry(R0 * 0.22, 10, 6), MAT.std('#6f9a2a', 0.6), g, s * R0 * 0.2, R0 * 0.9, 0); lf.scale.set(1, 0.25, 0.55); lf.rotation.z = s * 0.4; }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.tip = V3(0, R0 * 0.9, 0);   // where the cutscene puts its glint (an arrow's point; the top of the fruit)
  return g;
}
/* the icon: the same fruit, front on */
function drawLocaIcon(g) {
  g.save();
  g.fillStyle = 'rgba(94,242,224,0.16)'; g.beginPath(); g.arc(0, 4, 40, 0, TAU); g.fill();
  // a squat round fruit: wide lobes in the middle, the side ones narrower and shorter, so the outline is round
  const W = 44, H = 31, lobes = [-3, -2, -1, 0, 1, 2, 3];
  for (const i of lobes.slice().sort((a, b) => Math.abs(b) - Math.abs(a))) {
    const a = i / 3.6 * (Math.PI / 2), ca = Math.cos(a), cx = Math.sin(a) * W * 0.8, lw = ca * W * 0.3 + 4, lh = H * (0.6 + 0.4 * ca);
    const gr = g.createLinearGradient(cx - lw, 0, cx + lw, 0), c = (i & 1) ? ['#7e1328', '#d8455c', '#7e1328'] : ['#4c6a12', '#b2d25a', '#4c6a12'];
    gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(1, c[0]);
    g.fillStyle = gr; g.strokeStyle = (i & 1) ? '#4e0c1a' : '#34470c'; g.lineWidth = 1.6;
    g.beginPath(); g.ellipse(cx, 6, lw, lh, 0, 0, TAU); g.fill(); g.stroke();
  }
  const r = rkRand(9);
  g.fillStyle = 'rgba(20,28,6,0.45)';
  for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()); g.fillRect(Math.cos(a) * d * W * 0.92, 6 + Math.sin(a) * d * H * 0.82, 1.5, 1.5); }
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(-12, -8, 7, 11, -0.4, 0, TAU); g.fill();
  g.strokeStyle = '#5a3d1e'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(0, -23); g.quadraticCurveTo(3, -32, 9, -36); g.stroke();
  g.fillStyle = '#6f9a2a'; g.beginPath(); g.ellipse(-8, -26, 8, 3.2, -0.5, 0, TAU); g.fill();
  g.restore();
}
{
  const di0 = drawIcon;
  drawIcon = function (id, c) {
    if (id === 'loca') {
      const g = c.getContext('2d'), w = c.width, hh = c.height;
      g.clearRect(0, 0, w, hh); g.save(); g.translate(w / 2, hh / 2); const s = Math.min(w, hh) / 100; g.scale(s, s);
      g.lineCap = 'round'; g.lineJoin = 'round'; drawLocaIcon(g); g.restore(); return;
    }
    return di0(id, c);
  };
  // the Loca's tooltip: its chances, what can evolve, and (in your bag) a button to eat it
  const it0 = UI.itemTip;
  UI.itemTip = function (def, extra) {
    const tip = it0.call(this, def, extra);
    if (def !== ITEMS.loca) return tip;
    const evo = Object.keys(EVOLVE).filter(k => STANDS[k] && STANDS[EVOLVE[k]]).map(k => `「${STANDS[k].name}」 into 「${STANDS[EVOLVE[k]].name}」`);
    const rows = [['Evolves', LOCA_ODDS.evolve, RARITY.beyonder.color], ['Nothing happens', LOCA_ODDS.nothing, '#cfc8dc'], ['Your Stand is gone', LOCA_ODDS.gone, '#ff6b5c']];
    tip.append(h('div', { class: 'rule' }), h('div', { class: 'cap' }, 'Chances'),
      h('div', { class: 'kv', style: 'grid-template-columns:1fr auto;row-gap:2px' }, ...rows.flatMap(([n, p, c]) => [h('div', { style: `color:${c};font-weight:800` }, n), h('div', { style: 'text-align:right;font-weight:800' }, p + '%')])),
      h('div', { class: 'muted', style: 'font-size:12px;margin-top:6px' }, evo.length ? 'Can evolve: ' + evo.join(', ') + '.' : 'No Stand can evolve yet.'));
    if (!extra && (Save.data.items.loca || 0) > 0) tip.append(h('div', { class: 'rule' }), h('button', { class: 'btn gold', onclick: () => Game.useLoca() }, 'Eat the Loca'));
    return tip;
  };
}

/* ---------------- eating it ---------------- */
function locaAsk(cur, to) {
  Roll.init();
  return new Promise(res => {
    const A = STANDS[cur], B = STANDS[to], RB = RARITY.beyonder;
    const no = h('button', { class: 'btn' }, 'Not now'), yes = h('button', { class: 'btn gold' }, 'Eat it');
    const wrap = h('div', { id: 'rollAsk' }, h('div', { class: 'box', style: `--rc:${RB.color}` },
      h('div', { class: 'cap' }, 'Eat the Loca?'), h('div', { class: 'rule' }),
      h('div', { class: 'tx' }, `${LOCA_ODDS.evolve}%: `, h('b', {}, `「${A.name}」`), ' evolves into ', h('b', { style: `color:${RB.color}` }, `「${B.name}」`), ` (${RB.name}).`),
      h('div', { class: 'tx' }, `${LOCA_ODDS.nothing}%: nothing happens.`),
      h('div', { class: 'tx', style: 'color:#ff8a7a' }, `${LOCA_ODDS.gone}%: your Stand is gone for good.`),
      h('div', { class: 'tx', style: 'opacity:.75;font-size:.9em;margin-top:6px' }, 'To be safe, store a copy with Darby first: click the vault door in the garage.'),
      h('div', { class: 'row' }, no, yes)));
    const done = v => { wrap.remove(); removeEventListener('keydown', key, true); Sfx.click(); res(v); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } };
    yes.onclick = () => done(true); no.onclick = () => done(false);
    wrap.onclick = e => { if (e.target === wrap) done(false); };
    addEventListener('keydown', key, true);
    document.body.append(wrap);
  });
}
Game.useLoca = async function () {
  if (Roll.active || Roll.asking) return;
  const s = Save.data; if ((s.items.loca || 0) <= 0) return;
  const cur = s.owned.stands[0] || null, to = cur && EVOLVE[cur];
  if (!cur) { UI.toast('You need a Stand before a Loca can do anything. Use an arrow first.', '', 2800); Sfx.deny(); return; }
  if (!to || !STANDS[to]) { UI.toast(`「${STANDS[cur].name}」 can't evolve. Keep the Loca for a Stand that can.`, '', 3000); Sfx.deny(); return; }
  const W = World.cur;
  if (Game.state !== 'hub' || !W || !W.npcs || !W.npcs.some(n => n.id === 'paco')) { UI.toast('Eat it in the hideout: go back to the hub first.', '', 2600); Sfx.deny(); return; }
  Roll.asking = true; const ok = await locaAsk(cur, to); Roll.asking = false;
  if (!ok || Roll.active || (s.items.loca || 0) <= 0 || s.owned.stands[0] !== cur) return;
  const r = Math.random() * 100, outcome = r < LOCA_ODDS.evolve ? 'evolve' : r < LOCA_ODDS.evolve + LOCA_ODDS.nothing ? 'nothing' : 'gone';
  s.items.loca--;
  if (outcome === 'evolve') { s.owned.stands = [to]; s.eq.stand = to; }
  else if (outcome === 'gone') { s.owned.stands = []; s.eq.stand = null; }
  Save.write();
  Roll.arrowId = 'loca'; Roll.loca = { outcome, from: cur };
  if (!Roll.play(outcome === 'evolve' ? to : cur, cur)) {
    Roll.loca = null; Roll.arrowId = 'arrow4';
    UI.toast(outcome === 'evolve' ? `「${STANDS[cur].name}」 evolved into 「${STANDS[to].name}」!` : outcome === 'gone' ? `「${STANDS[cur].name}」 is gone.` : 'The Loca did nothing.', outcome === 'evolve' ? 'gold' : '', 3200);
  }
};
/* the crew, after a Loca (all original) */
const LOCA_LINES = {
  evolve: {
    paco: "Hermano... it CHANGED. That's a whole new Stand standing there!",
    jodio: 'It evolved. From a fruit. I need to sit down.',
    dragona: "Evolved. That's the smoothest glow-up I've ever seen.",
    charming: 'Where did you get that fruit? I need the name of your supplier.',
    usagi: "IT EVOLVED?! That's not even a rarity I've heard of!"
  },
  nothing: {
    paco: 'Huh. Tasted good at least, right hermano?',
    jodio: 'A whole fruit for nothing. Classic.',
    dragona: 'Nothing? Well. You still look good.',
    charming: 'No refunds on fruit, friend.',
    usagi: 'Aww, nothing happened. Maybe next time!'
  },
  gone: {
    paco: 'Hermano... where did it go?',
    jodio: "...And that's why you don't eat strange fruit.",
    dragona: 'Gone. That stings. Pick yourself up.',
    charming: 'Good news: I sell arrows. Bad news: I sell arrows.',
    usagi: "It's GONE?! Nooo!"
  }
};
const LOCA_TALKERS = { evolve: 3, nothing: 1, gone: 2 };
/* your poses while you eat it: hold it up and look at it, then bring it to your mouth */
const LOCA_POSE = {
  LIFT: { shR: [-1.35, 0, 0.12], elR: [-1.15, 0, 0], shL: [-0.1, 0, 0.3], elL: [-0.45, 0, 0], spine: [-0.04, 0.12, 0], head: [0.18, -0.08, 0] },
  BITE: { shR: [-1.2, 0, 0.62], elR: [-2.2, 0.35, 0], shL: [-0.25, 0, 0.28], elL: [-0.55, 0, 0], spine: [0.1, 0, 0], neck: [0.08, 0, 0], head: [0.1, 0, 0] }
};
{
  // the "arrow" you carry in is the fruit
  const mra0 = makeRollArrow;
  makeRollArrow = function (kind) { if (kind === 'loca') return makeLocaFruit(0.078); return mra0(kind); };
  const play0 = Roll.play;
  Roll.play = function (standId, prev) {
    const L = this.loca;
    if (!L || this.arrowId !== 'loca') { this.loca = null; return play0.call(this, standId, prev); }
    const ok = play0.call(this, standId, prev);
    if (!ok) return ok;
    this.loca = L;
    this._poses = { RAISE: ROLL_POSE.RAISE, STAB: ROLL_POSE.STAB };
    ROLL_POSE.RAISE = LOCA_POSE.LIFT; ROLL_POSE.STAB = LOCA_POSE.BITE;
    if (L.outcome === 'gone') {
      const cols = p => ({ glow: rhx(p.glow), edge: rhx(p.edge), core: rhx(p.core), beam: rhx(p.beam), spark: rhx(p.spark) });
      this.rar = 'void'; this.palB = ROLL_PAL.void; this.cB = cols(ROLL_PAL.void);
    }
    return ok;
  };
  const hold0 = Roll.hold;
  Roll.hold = function (where) {
    if (this.arrowId !== 'loca') return hold0.call(this, where);
    const a = this.arrow, av = this.av; this.arrowAt = where;
    if (a.parent) a.parent.remove(a);
    const inHand = where === 'walk' || where === 'stab';
    if (inHand) { av.j.handR.add(a); a.position.set(0, -0.11, 0.03); a.rotation.set(0, 0, 0); }
    a.visible = inHand;
    if (where === 'belly') {
      // one huge bite: juice, a crunch
      const p = av.j.head.getWorldPosition(V3()).add(V3(0, -0.05, 0.12));
      FX.particles(p, 12, FX.geo.drop, FX.mat('#cf3550'), 1.6, 0.45, 9.8);
      Sfx.noise({ type: 'bandpass', freq: 1400, sweep: -600, q: 1.5, gain: 0.35, dur: 0.12 });
      Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.25, dur: 0.18, delay: 0.08 });
    }
  };
  const sfx0 = Roll.standFx;
  Roll.standFx = function (dt, t, k) { if (this.loca && this.loca.outcome === 'gone') return; return sfx0.call(this, dt, t, k); };
  const card0 = Roll.showCard;
  Roll.showCard = function () {
    const L = this.loca; if (!L) return card0.call(this);
    const gone = L.outcome === 'gone', def = STANDS[this.id], RR = gone ? { name: 'Gone', color: '#a09aac' } : (RARITY[def.rarity] || RARITY.common);
    const ok = h('button', { class: 'btn gold' }, gone ? 'Oh no' : 'Nice');
    const was = L.outcome === 'evolve' ? `「${STANDS[L.from].name}」 evolved. Press R in the field (mask on) to summon it.`
      : gone ? 'The Loca took it. Use an arrow to awaken a new Stand.' : 'The Loca did nothing. Your Stand stays the same.';
    const el = this.card = h('div', { id: 'rollCard', class: 'box', style: `--rc:${RR.color}` },
      h('div', { class: 'rar' }, L.outcome === 'evolve' ? `EVOLVED · ${RR.name.toUpperCase()}` : RR.name.toUpperCase()),
      h('div', { class: 'nm', style: gone ? 'text-decoration:line-through;opacity:.7' : '' }, `「${def.name}」`),
      gone ? null : h('div', { class: 'ab' }, def.ability || ''),
      gone ? null : h('div', { class: 'ds' }, def.desc || ''),
      h('div', { class: 'was' }, was),
      h('div', { class: 'row' }, ok));
    document.body.append(el);
    const close = () => { if (this.closed) return; this.closed = true; el.classList.add('out'); setTimeout(() => el.remove(), 320); };
    ok.onclick = e => { e.stopPropagation(); Sfx.click(); close(); };
  };
  const talk0 = Roll.talk;
  Roll.talk = async function () {
    const L = this.loca; if (!L) return talk0.call(this);
    const order = Object.keys(ROLL_CREW).sort(() => Math.random() - 0.5).slice(0, LOCA_TALKERS[L.outcome] || 1);
    for (const id of order) {
      if (!this.active || Game.state !== 'hub') break;
      const c = ROLL_CREW[id]; this.speaker = id;
      await UI.dlg.say(c.name, LOCA_LINES[L.outcome][id], { pitch: c.pitch, cps: 40, auto: 1700 });
    }
    this.speaker = null; this.talkDone = true;
    if (Game.state === 'hub') UI.dlg.hide();
  };
  const disp0 = Roll.dispose;
  Roll.dispose = function () {
    if (this._poses) { ROLL_POSE.RAISE = this._poses.RAISE; ROLL_POSE.STAB = this._poses.STAB; this._poses = null; }
    const r = disp0.apply(this, arguments);
    if (this.loca) { this.loca = null; this.arrowId = 'arrow4'; }
    return r;
  };
}

/* =========================================================
   Tooru's gift
   ========================================================= */
const TGIFT = {
  cash: { name: 'A nice load of cash', color: '#8fe39a' },
  rokas: { name: 'Free rokas', color: '#ff7ab0' },
  fat: { name: 'A FAT stack of cash', color: '#ffd23f' },
  loca: { name: 'A Loca', color: '#5ef2e0' }
};
const TGIFT_ODDS = [['cash', 50], ['rokas', 40], ['fat', 5], ['loca', 5]];
const TOORU_GIFT = {
  tut: ['One more thing before you get to work.', "Here. A gift. Everyone who helps on this farm gets one. Go on, open it."],
  late: ["Oh, wait. I almost forgot.", "Everyone who helps on this farm gets a gift. Here's yours. Open it."],
  react: {
    cash: 'Spend it on something nice. Or on the farm.',
    rokas: 'Half an hour of picking, on me. Sell them, or keep them.',
    fat: "...Huh. I didn't think I'd put that much in there.",
    loca: "A Loca. Careful with that one. Don't eat it unless you mean it."
  }
};
/* drawn prizes (no glyphs, just shapes) */
const TG_SVG = {
  box: `<svg viewBox="0 0 120 120" class="tgBoxSvg"><defs><linearGradient id="tgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fbf"/><stop offset="1" stop-color="#c0507e"/></linearGradient><linearGradient id="tgL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa6cc"/><stop offset="1" stop-color="#d9628f"/></linearGradient></defs>
    <ellipse cx="60" cy="108" rx="40" ry="6" fill="rgba(0,0,0,.35)"/>
    <rect x="22" y="52" width="76" height="54" rx="4" fill="url(#tgB)" stroke="#5e1a38" stroke-width="3"/>
    <rect x="53" y="52" width="14" height="54" fill="#ffd36b" stroke="#8a5a10" stroke-width="2"/>
    <g class="lid"><rect x="16" y="38" width="88" height="18" rx="4" fill="url(#tgL)" stroke="#5e1a38" stroke-width="3"/>
    <rect x="53" y="38" width="14" height="18" fill="#ffd36b" stroke="#8a5a10" stroke-width="2"/>
    <path d="M60 38 C44 18 26 24 36 36 C40 40 52 40 60 38 Z" fill="#ffd36b" stroke="#8a5a10" stroke-width="2.5"/>
    <path d="M60 38 C76 18 94 24 84 36 C80 40 68 40 60 38 Z" fill="#ffd36b" stroke="#8a5a10" stroke-width="2.5"/>
    <circle cx="60" cy="37" r="5" fill="#f0b83a" stroke="#8a5a10" stroke-width="2"/></g></svg>`,
  cash: `<svg viewBox="0 0 120 90"><g stroke="#1d4a22" stroke-width="2.5">${[0, 1, 2, 3].map(i => `<rect x="${18 + i * 3}" y="${52 - i * 10}" width="80" height="26" rx="3" fill="${i % 2 ? '#7fcf7a' : '#5fb35d'}"/><circle cx="${58 + i * 3}" cy="${65 - i * 10}" r="7" fill="none"/>`).join('')}</g></svg>`,
  fat: `<svg viewBox="0 0 120 90"><g stroke="#1d4a22" stroke-width="2">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${8 + (i % 2) * 52}" y="${58 - (i >> 1) * 20}" width="52" height="20" rx="3" fill="${i % 3 ? '#6fc56b' : '#58ad56'}"/><rect x="${28 + (i % 2) * 52}" y="${58 - (i >> 1) * 20}" width="10" height="20" fill="#ffd36b" stroke="#8a5a10"/>`).join('')}</g><path d="M60 8 l4 8 9 1 -7 6 2 9 -8-5 -8 5 2-9 -7-6 9-1z" fill="#ffe27a" stroke="#8a5a10" stroke-width="2"/></svg>`,
  rokas: `<svg viewBox="0 0 120 90">${[[38, 56], [82, 56], [60, 36]].map(([x, y]) => `<g transform="translate(${x} ${y})">${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<path d="M${(Math.cos(a) * 14).toFixed(1)} ${(Math.sin(a) * 14).toFixed(1)} L${(Math.cos(a) * 22).toFixed(1)} ${(Math.sin(a) * 22).toFixed(1)}" stroke="#a8336a" stroke-width="4" stroke-linecap="round"/>`; }).join('')}<circle r="16" fill="#ff7ab0" stroke="#7a1f4a" stroke-width="3"/><circle cx="-5" cy="-5" r="4" fill="rgba(255,255,255,.45)"/></g>`).join('')}</svg>`
};
const TG_CSS = `
#tgGift{position:fixed;inset:0;z-index:85;display:grid;place-items:center;background:rgba(10,4,12,.62);animation:tgFade .25s ease both}
@keyframes tgFade{from{opacity:0}to{opacity:1}}
#tgGift .tgCard{width:min(420px,calc(100vw - 32px));box-sizing:border-box;text-align:center;padding:16px 20px 18px;border:2px solid var(--c,#ff8fbf);box-shadow:0 0 30px var(--c,#ff8fbf),inset 0 0 22px rgba(0,0,0,.5);background:linear-gradient(180deg,rgba(40,18,34,.97),rgba(18,8,16,.97));animation:askIn .35s cubic-bezier(.2,1.5,.4,1) both;transition:border-color .3s,box-shadow .3s}
#tgGift .ttl{font-family:var(--display);font-size:30px;color:#fff;transform:skewX(-8deg);text-shadow:3px 3px 0 rgba(0,0,0,.6),0 0 16px var(--c,#ff8fbf);letter-spacing:.02em}
#tgGift .sub{color:var(--muted);font-size:13px;margin-top:2px}
#tgGift .stage{position:relative;height:190px;display:grid;place-items:center;cursor:pointer}
#tgGift .tgBoxSvg{width:150px;height:150px;overflow:visible}
#tgGift .tgBoxSvg .lid{transform-origin:60px 40px;transition:transform .45s cubic-bezier(.2,1.4,.4,1),opacity .45s}
#tgGift.shake .tgBoxSvg{animation:tgShake .9s ease-in-out both}
@keyframes tgShake{0%,100%{transform:rotate(0)}10%{transform:rotate(-7deg)}20%{transform:rotate(6deg)}30%{transform:rotate(-8deg) scale(1.03)}40%{transform:rotate(7deg)}55%{transform:rotate(-10deg) scale(1.06)}70%{transform:rotate(9deg) scale(1.08)}85%{transform:rotate(-4deg) scale(1.1)}}
#tgGift.open .tgBoxSvg .lid{transform:translate(0,-70px) rotate(-28deg);opacity:0}
#tgGift.open .tgBoxSvg{animation:tgSink .5s ease-in .15s both}
@keyframes tgSink{to{transform:translateY(30px) scale(.85);opacity:0}}
#tgGift .rays{position:absolute;inset:-20px;opacity:0;background:repeating-conic-gradient(from 0deg,var(--c,#fff) 0 8deg,transparent 8deg 22deg);-webkit-mask:radial-gradient(circle,#000 0,#000 25%,transparent 62%);mask:radial-gradient(circle,#000 0,#000 25%,transparent 62%);pointer-events:none}
#tgGift.open .rays{animation:tgRays 2.4s ease-out .2s both}
@keyframes tgRays{0%{opacity:0;transform:scale(.3) rotate(0)}20%{opacity:.75}100%{opacity:.35;transform:scale(1.05) rotate(40deg)}}
#tgGift .prize{position:absolute;inset:0;display:grid;place-items:center;opacity:0;pointer-events:none}
#tgGift .prize svg,#tgGift .prize canvas{width:150px;height:112px;filter:drop-shadow(0 0 14px var(--c,#fff))}
#tgGift.open .prize{animation:tgPop .55s cubic-bezier(.2,1.6,.4,1) .45s both}
@keyframes tgPop{from{opacity:0;transform:scale(.2) translateY(30px)}to{opacity:1;transform:scale(1) translateY(0)}}
#tgGift .res{min-height:44px;margin-top:4px;opacity:0}
#tgGift.open .res{animation:tgFade .4s ease .8s both}
#tgGift .res .nm{font-weight:900;font-size:20px;color:var(--c,#fff);text-shadow:0 0 12px var(--c,#fff)}
#tgGift .res .ds{color:var(--muted);font-size:13px;margin-top:2px}
#tgGift .row{display:flex;justify-content:center;margin-top:10px}`;
const TGift = {
  roll() { let r = Math.random() * 100; for (const [k, p] of TGIFT_ODDS) { r -= p; if (r < 0) return k; } return 'cash'; },
  /* decide and pay out first (a reload can't re-roll it), then show it */
  open(o = {}) {
    const k = o.force || this.roll(), s = Save.data;
    let amt = 0, ds = '';
    if (k === 'cash') { amt = Math.round(rand(1200, 2400) / 10) * 10; s.money += amt; ds = `${fmtMoney(amt)} in cash.`; }
    else if (k === 'fat') { amt = Math.round(rand(9000, 14000) / 50) * 50; s.money += amt; ds = `${fmtMoney(amt)}. That's a lot of cash.`; }
    else if (k === 'rokas') { const r = Roka.st(); amt = Math.max(60, Math.round(Roka.rate(r.lv) * 30)); r.wallet += amt; ds = `${rkN(amt)} rokas: 30 minutes of picking on your farm. Sell them to Tooru.`; }
    else { grant('loca', 1); ds = 'A striped fruit. Eat it in the hideout to try to evolve your Stand. It\'s in your bag.'; }
    if (!o.test) { const r = Roka.st(); r.gift = true; }
    Save.write();
    if (typeof Admin !== 'undefined' && Admin.log) try { Admin.log('gift', k, amt); } catch (e) { }
    return this.show(k, ds).then(() => ({ k, amt }));
  },
  show(k, ds) {
    if (!$('#tgStyle')) document.head.append(h('style', { id: 'tgStyle' }, TG_CSS));
    return new Promise(res => {
      const G = TGIFT[k], btn = h('button', { class: 'btn gold' }, 'Open it');
      const prize = h('div', { class: 'prize' });
      if (k === 'loca') prize.append(iconCanvas('loca', 150, 112)); else prize.innerHTML = TG_SVG[k];
      const stage = h('div', { class: 'stage' }, h('div', { class: 'rays' }), prize);
      stage.insertAdjacentHTML('afterbegin', TG_SVG.box);
      const res2 = h('div', { class: 'res' }, h('div', { class: 'nm' }, G.name), h('div', { class: 'ds' }, ds));
      const card = h('div', { class: 'tgCard box' }, h('div', { class: 'ttl' }, "TOORU'S GIFT"), h('div', { class: 'sub' }, 'Click the box to open it.'), stage, res2, h('div', { class: 'row' }, btn));
      const wrap = h('div', { id: 'tgGift' }, card);
      document.body.append(wrap);
      let st = 0;
      const go = () => {
        if (st === 0) {
          st = 1; btn.disabled = true; wrap.classList.add('shake');
          for (let i = 0; i < 4; i++) Sfx.noise({ type: 'bandpass', freq: 500 + i * 120, q: 1.2, gain: 0.18, dur: 0.08, delay: i * 0.2 });
          setTimeout(() => {
            st = 2; wrap.classList.remove('shake'); wrap.classList.add('open'); card.style.setProperty('--c', G.color); wrap.style.setProperty('--c', G.color);
            Sfx.noise({ type: 'highpass', freq: 1800, gain: 0.25, dur: 0.25 });
            const ch = k === 'fat' || k === 'loca' ? [659, 831, 988, 1319, 1661] : [523, 659, 784, 1047];
            ch.forEach((f, i) => Sfx.tone({ freq: f, type: 'triangle', gain: 0.06, dur: 0.9, delay: 0.35 + i * 0.06 }));
            if (k === 'cash' || k === 'fat') setTimeout(() => Sfx.cash(), 600);
            setTimeout(() => { btn.disabled = false; btn.textContent = 'Nice'; }, 900);
          }, 900);
        } else if (st === 2) { st = 3; Sfx.click(); wrap.remove(); res(); }
      };
      btn.onclick = e => { e.stopPropagation(); go(); };
      stage.onclick = e => { e.stopPropagation(); if (st === 0) go(); };
    });
  }
};
{
  // remember the gift in the farm save
  const fix0 = Roka.fix;
  Roka.fix = function (s) { const r = fix0.call(this, s); r.gift = !!r.gift; return r; };
  RokaFarm.giftScene = async function (late) {
    const r = this.r; if (!r || r.gift || !this.active || this._gifting) return;
    this._gifting = true; this.busy = true; this.close(); this.refresh();
    try {
      this.focusOn(this.W.tooru.root.position.clone().add(V3(0, 1.3, 0)), 6.5, 0.3);
      await this.say(late ? TOORU_GIFT.late : TOORU_GIFT.tut);
      if (!this.active) return;
      const got = await TGift.open();
      if (this.active) { this.bubble(this.W.tooru, TOORU_GIFT.react[got.k], 3.4); this.refresh(true); }
    } finally { this._gifting = false; if (this.active) { this.busy = false; this.focusOn(null); this.refresh(); } }
  };
  // the tutorial ends with the gift
  const start0 = RokaFarm.start;
  RokaFarm.start = async function () {
    const r = this.r, was = !!(r && r.on);
    await start0.apply(this, arguments);
    if (!was && this.active && this.r && this.r.taught && !this.r.gift) await this.giftScene(false);
  };
  // anyone who finished it before the gift existed gets theirs on the next visit
  const enter0 = RokaFarm.enter;
  RokaFarm.enter = async function () {
    await enter0.apply(this, arguments);
    if (this.active && this.r && this.r.taught && !this.r.gift && !this.busy) setTimeout(() => { if (this.active && !this.busy) this.giftScene(true); }, 700);
  };
  // admin: open a gift without using up yours
  if (typeof Admin !== 'undefined' && Admin.grantTab) {
    const gt0 = Admin.grantTab;
    Admin.grantTab = function (b, redraw) {
      gt0.call(this, b, redraw);
      const row = h('div', { class: 'adminRow', style: 'gap:8px;flex-wrap:wrap' });
      for (const k of Object.keys(TGIFT)) row.append(h('button', { class: 'btn', onclick: () => TGift.open({ force: k, test: true }).then(() => redraw && redraw()) }, TGIFT[k].name));
      row.prepend(h('button', { class: 'btn gold', onclick: () => TGift.open({ test: true }).then(() => redraw && redraw()) }, "Open a Tooru's gift"));
      b.append(h('div', { class: 'cap', style: 'margin:14px 0 8px' }, "Tooru's gift (test: doesn't use up yours)"), row);
    };
  }
}
