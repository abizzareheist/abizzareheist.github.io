'use strict';
/* =========================================================
   rokafarm.js — the Roka farm, through a door in Darby's vault.
   Tooru looks after an orchard of Roka trees and shows you how
   to run it. A small tycoon:
     · workers walk to the trees, pick the ripe rokas with their
       tools and carry them back to the bin; you claim the bin
     · the bin keeps filling while you're away (a few hours' worth)
     · rokas buy upgrades: faster working, better tools, bigger
       trees, more workers
     · Tooru buys rokas for cash, and pays more the more the farm
       is built up
   Everything is drawn from code: no images, no emoji.
   ========================================================= */

/* ---------------- icons (24x24 path sets) ---------------- */
Object.assign(Icon.P, {
  rkFruit: [['M12 7.6c4.2 0 7 2.8 7 6.4 0 3.7-3 6.4-7 6.4s-7-2.7-7-6.4c0-3.6 2.8-6.4 7-6.4z', 'f'], ['M12 7.8c0-1.9.7-3.4 2-4.4', 's'], ['M13.4 5.6c1.4-1.5 3.4-2 5.4-1.3-1.1 1.8-3.2 2.6-5.4 1.3z', 'f']],
  rkWorker: [['M12 3.4a3.7 3.7 0 1 1 0 7.4 3.7 3.7 0 0 1 0-7.4z', 'f'], ['M4.6 20.6c.5-4.1 3.4-6.9 7.4-6.9s6.9 2.8 7.4 6.9z', 'f']],
  rkBolt: [['M13.6 2.6L5.2 13.4h6.1l-1.6 8 8.9-11.2h-6.2z', 'f']],
  rkShears: [['M4.2 17.4a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0zM14.6 17.4a2.6 2.6 0 1 0 5.2 0 2.6 2.6 0 1 0-5.2 0z', 's'], ['M8.6 15.3L16.4 3.8M15.4 15.3L7.6 3.8', 's']],
  rkTree: [['M12 2.6c3.9 0 6.8 2.8 6.8 6.3 0 3.3-2.6 5.8-5.8 6.1v6.2h-2V15c-3.2-.3-5.8-2.8-5.8-6.1 0-3.5 2.9-6.3 6.8-6.3z', 'f']],
  rkCash: [['M3.4 6.8h17.2v10.4H3.4z', 's'], ['M12 9.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z', 's']],
  rkBasket: [['M3.8 9.6h16.4l-1.7 10H5.5z', 's'], ['M7.4 9.6c0-3.1 2.1-5.2 4.6-5.2s4.6 2.1 4.6 5.2', 's']],
  rkSoil: [['M3 15.5h18v5H3z', 'f'], ['M12 15V7.5M12 10.5c-2.6 0-4.2-1.6-4.6-4 2.6 0 4.2 1.6 4.6 4zM12 9c.4-2.4 2-4 4.6-4-.4 2.4-2 4-4.6 4z', 's']],
  rkMoon: [['M15.6 3.6a8.6 8.6 0 1 0 4.8 13.8A7 7 0 0 1 15.6 3.6z', 'f']],
  rkPlot: [['M3.6 5.4h16.8v13.2H3.6z', 's'], ['M3.6 12h16.8M12 5.4v13.2', 's']],
  rkHouse: [['M3.6 11.2L12 4.2l8.4 7v9.2H3.6z', 's'], ['M9.6 20.4v-5.6h4.8v5.6', 's']],
  rkSpike: [['M12 6a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z', 'f'], ['M12 2.4v3.4M12 19v2.6M4.2 7.2l2.4 2M17.4 15.8l2.4 2M2.6 13h3M18.4 13h3M4.6 18.6l2.3-1.8M17.1 9.2l2.3-1.8', 's']]
});
Icon.P.rkFruit = Icon.P.rkSpike;

/* ---------------- the numbers ---------------- */
/* every upgrade belongs to something you click: the workers, a tree, the bin, the farm office, the packing house */
const ROKA_UP = {
  work: { name: 'Hire a worker', icon: 'rkWorker', max: 11, base: 90, mul: 1.62, grp: 'crew' },
  speed: { name: 'Faster working', icon: 'rkBolt', max: 6, base: 60, mul: 1.85, grp: 'crew' },
  tools: { name: 'Better tools', icon: 'rkShears', max: 5, base: 120, mul: 2.3, grp: 'crew' },
  basket: { name: 'Bigger baskets', icon: 'rkBasket', max: 4, base: 150, mul: 2.2, grp: 'crew' },
  trees: { name: 'Bigger trees', icon: 'rkTree', max: 5, base: 100, mul: 2.25, grp: 'trees' },
  soil: { name: 'Rich soil', icon: 'rkSoil', max: 4, base: 140, mul: 2.3, grp: 'trees' },
  bin: { name: 'Bigger bin', icon: 'rkBasket', max: 4, base: 120, mul: 2.1, grp: 'bin' },
  afk: { name: 'Night shift', icon: 'rkMoon', max: 4, base: 250, mul: 2.4, grp: 'bin' },
  land: { name: 'Buy more land', icon: 'rkPlot', max: 4, base: 400, mul: 2.4, grp: 'land' },
  pack: { name: 'Packing house', icon: 'rkHouse', max: 4, base: 500, mul: 2.5, grp: 'pack' }
};
const ROKA_GRP = {
  crew: { title: 'Your workers', icon: 'rkWorker', keys: ['work', 'speed', 'tools', 'basket'], blurb: 'They walk out, pick the ripe rokas and carry them back to the bin.' },
  trees: { title: 'Roka trees', icon: 'rkTree', keys: ['trees', 'soil'], blurb: 'Thorny trunks wrapped tight, a bud on top, rokas on every branch.' },
  bin: { title: 'The bin', icon: 'rkBasket', keys: ['bin', 'afk'], blurb: 'Everything picked lands here. It keeps filling, slowly, while you are away.' },
  land: { title: 'The farm', icon: 'rkPlot', keys: ['land'], blurb: 'More land means more trees, and room for more workers.' },
  pack: { title: 'Packing house', icon: 'rkHouse', keys: ['pack'], blurb: 'Rokas packed and graded here sell to Tooru for more.' }
};
const ROKA_TOOLS = ['Bare hands', 'Garden shears', 'Pole picker', 'Hook knife', 'Harvest rake', 'Golden shears'];
const ROKA_YIELD = [1, 1.5, 2, 2.5, 3, 4];
const ROKA_TREE = ['Saplings', 'Young trees', 'Grown trees', 'Big trees', 'Old trees', 'Giant trees'];
const ROKA_TREE_MUL = [1, 1.2, 1.4, 1.6, 1.8, 2];
const ROKA_TREE_SCALE = [0.62, 0.72, 0.82, 0.92, 1.02, 1.12];
const ROKA_AFK = [0.1, 0.14, 0.18, 0.24, 0.32];      // share of the normal rate while you're away
const ROKA_PACK = ['An empty lot', 'A small shed', 'A packing shed', 'A two-floor packing house', 'A roka factory'];
/* twelve plots; you start with four, each land upgrade opens two more */
const ROKA_SPOTS = [[-2, -2.2], [2, -2.2], [-6, -2.2], [6, -2.2], [-2, -6.2], [2, -6.2], [-6, -6.2], [6, -6.2], [-2, -10.2], [2, -10.2], [-6, -10.2], [6, -10.2]];
const ROKA_BIN = new THREE.Vector3(0, 0, 2.9);
const ROKA_GATE = new THREE.Vector3(-9.2, 0, 3.4);
const ROKA_HOUSE = new THREE.Vector3(-6.3, 0, 1.7);
const ROKA_HOURS = 3;   // the bin holds this many hours of work at first
const rkN = n => Math.floor(Math.max(0, n)).toLocaleString('en-US');
const rkAmt = n => (Math.round(n * 10) / 10).toLocaleString('en-US');
const rkTime = m => { if (m < 1) return "under a minute"; const n = Math.ceil(m); return n < 60 ? `${n} min` : `${Math.floor(n / 60)} h ${n % 60} min`; };

const Roka = {
  fix(s) {
    let r = s.roka; if (!r || typeof r !== 'object' || Array.isArray(r)) r = s.roka = {};
    r.on = !!r.on; r.met = !!r.met; r.taught = !!r.taught;
    for (const k of ['wallet', 'bin', 'sold', 'cash', 'picked', 'spent']) { const v = +r[k]; r[k] = Number.isFinite(v) && v > 0 ? v : 0; }
    r.last = Number.isFinite(+r.last) ? +r.last : 0;
    if (!r.lv || typeof r.lv !== 'object' || Array.isArray(r.lv)) r.lv = {};
    for (const k in ROKA_UP) r.lv[k] = clamp(Math.floor(+r.lv[k] || 0), 0, ROKA_UP[k].max);
    r.bin = Math.min(r.bin, this.cap(r.lv));
    return r;
  },
  st() { return this.fix(Save.data); },
  workers(L) { return 1 + L.work; },
  plots(L) { return 4 + 2 * L.land; },
  trip(L) { return 24 * Math.pow(0.88, L.speed); },               // seconds, out and back
  perTrip(L) { return ROKA_YIELD[L.tools] * ROKA_TREE_MUL[L.trees] * (1 + 0.25 * L.basket) * (1 + 0.15 * L.soil); },
  rate(L) { return this.workers(L) * 60 / this.trip(L) * this.perTrip(L); },   // a minute, while you're here
  afk(L) { return ROKA_AFK[L.afk]; },
  hours(L) { return ROKA_HOURS + 1.25 * L.bin; },
  cap(L) { return Math.max(150, Math.round(this.rate(L) * 60 * this.hours(L))); },
  levels(L) { let n = 0; for (const k in ROKA_UP) n += L[k]; return n; },
  price(L) { return (0.2 + 0.02 * this.levels(L)) * (1 + 0.12 * L.pack); },   // dollars a roka
  cost(k, lv) { const u = ROKA_UP[k]; return Math.round(u.base * Math.pow(u.mul, lv)); },
  /* can it be bought right now? (workers need land: one per plot) */
  blocked(k, L) { if (k === 'work' && this.workers(L) >= this.plots(L)) return 'Buy more land first'; return ''; },
  /* what the workers picked while you were away: a fraction of the normal rate, up to a day, capped by the bin */
  catchUp() {
    const r = this.st(), now = Date.now();
    if (!r.on || !r.last) { r.last = now; return 0; }
    const mins = clamp((now - r.last) / 60000, 0, 24 * 60);
    const add = Math.max(0, Math.min(this.cap(r.lv) - r.bin, this.rate(r.lv) * this.afk(r.lv) * mins));
    r.bin += add; r.picked += add; r.last = now;
    return add;
  }
};
{
  const ss0 = sanitizeSave;
  sanitizeSave = function (s) { const r = ss0.apply(this, arguments); try { Roka.fix(s); } catch (e) { } return r; };
}

/* ---------------- textures ---------------- */
function rkRand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const RKT = {
  grass() {
    return Tex.make(256, 256, (g, w, hh) => {
      g.fillStyle = '#6a9a3c'; g.fillRect(0, 0, w, hh);
      for (let i = 0; i < 2400; i++) {
        const x = Math.random() * w, y = Math.random() * hh;
        g.strokeStyle = `hsla(${84 + Math.random() * 26},${40 + Math.random() * 20}%,${30 + Math.random() * 24}%,0.55)`; g.lineWidth = 1 + Math.random();
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 3, y - 3 - Math.random() * 5); g.stroke();
      }
      for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,244,190,0.45)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * hh, 1.3, 0, TAU); g.fill(); }
    });
  },
  dirt() {
    return Tex.make(128, 128, (g, w, hh) => {
      g.fillStyle = '#9c7650'; g.fillRect(0, 0, w, hh);
      for (let i = 0; i < 900; i++) { const l = 28 + Math.random() * 26; g.fillStyle = `hsla(28,35%,${l}%,0.5)`; g.fillRect(Math.random() * w, Math.random() * hh, 1 + Math.random() * 2, 1 + Math.random() * 2); }
      for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(200,190,170,0.55)'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * hh, 2 + Math.random() * 2, 1.4 + Math.random(), Math.random() * 3, 0, TAU); g.fill(); }
    });
  },
  stone() {
    return Tex.make(256, 128, (g, w, hh) => {
      g.fillStyle = '#6f675c'; g.fillRect(0, 0, w, hh);
      const rows = 4, rh = hh / rows;
      for (let r = 0; r < rows; r++) {
        let x = (r % 2) * -24;
        while (x < w) {
          const bw = 40 + Math.random() * 34, l = 52 + Math.random() * 14;
          g.fillStyle = `hsl(${32 + Math.random() * 14},${10 + Math.random() * 8}%,${l}%)`;
          g.beginPath(); g.roundRect ? g.roundRect(x + 2, r * rh + 2, bw - 4, rh - 4, 6) : g.rect(x + 2, r * rh + 2, bw - 4, rh - 4); g.fill();
          g.fillStyle = 'rgba(70,110,50,0.35)'; if (Math.random() < 0.35) { g.beginPath(); g.ellipse(x + bw * Math.random(), r * rh + 4, 8 + Math.random() * 10, 3, 0, 0, TAU); g.fill(); }
          x += bw;
        }
      }
    });
  },
  bark() {
    return Tex.make(64, 256, (g, w, hh) => {
      g.fillStyle = '#5a3a28'; g.fillRect(0, 0, w, hh);
      for (let i = 0; i < 70; i++) { const x = Math.random() * w; g.strokeStyle = `rgba(${Math.random() < 0.5 ? '30,18,12' : '120,88,62'},${0.35 + Math.random() * 0.4})`; g.lineWidth = 1 + Math.random() * 2.5; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, hh * 0.3, x - 6, hh * 0.6, x + 3, hh); g.stroke(); }
    });
  },
  wood() {
    return Tex.make(128, 128, (g, w, hh) => {
      g.fillStyle = '#8a6240'; g.fillRect(0, 0, w, hh);
      for (let y = 0; y < hh; y += 32) { g.fillStyle = 'rgba(40,24,12,0.55)'; g.fillRect(0, y, w, 2); }
      for (let i = 0; i < 120; i++) { g.strokeStyle = `rgba(${Math.random() < 0.5 ? '60,38,20' : '170,130,90'},0.35)`; g.lineWidth = 1; const y = Math.random() * hh; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 1); g.stroke(); }
    });
  },
  /* the fruit: rose-orange, ridged, a lighter cheek */
  fruit() {
    return Tex.make(128, 64, (g, w, hh) => {
      const n = 8, bw = w / n;
      for (let i = 0; i < n; i++) {
        const gr = g.createLinearGradient(i * bw, 0, (i + 1) * bw, 0);
        gr.addColorStop(0, '#c8353d'); gr.addColorStop(0.5, '#ff8a3d'); gr.addColorStop(1, '#c8353d');
        g.fillStyle = gr; g.fillRect(i * bw, 0, bw + 1, hh);
      }
      const v = g.createLinearGradient(0, 0, 0, hh); v.addColorStop(0, 'rgba(90,20,30,0.55)'); v.addColorStop(0.25, 'rgba(0,0,0,0)'); v.addColorStop(0.8, 'rgba(255,220,120,0.18)'); v.addColorStop(1, 'rgba(120,40,20,0.45)');
      g.fillStyle = v; g.fillRect(0, 0, w, hh);
    }, { repeat: false });
  },
  straw() {
    return Tex.make(64, 64, (g, w, hh) => {
      g.fillStyle = '#e2c27a'; g.fillRect(0, 0, w, hh);
      for (let y = 0; y < hh; y += 4) for (let x = (y / 4 % 2) * 4; x < w; x += 8) { g.fillStyle = 'rgba(150,110,50,0.45)'; g.fillRect(x, y, 4, 2); }
    });
  },
  weave() {
    return Tex.make(64, 64, (g, w, hh) => {
      g.fillStyle = '#a8773f'; g.fillRect(0, 0, w, hh);
      for (let y = 0; y < hh; y += 8) for (let x = ((y / 8) % 2) * 8; x < w; x += 16) { g.fillStyle = 'rgba(70,40,15,0.5)'; g.fillRect(x, y, 8, 8); g.fillStyle = 'rgba(230,190,120,0.35)'; g.fillRect(x + 1, y + 1, 6, 2); }
    });
  },
  sky() {
    return Tex.make(4, 512, (g, w, hh) => {
      const gr = g.createLinearGradient(0, 0, 0, hh);
      gr.addColorStop(0, '#1d2a63'); gr.addColorStop(0.22, '#3d4f9a'); gr.addColorStop(0.38, '#9a86c4'); gr.addColorStop(0.46, '#f4a989');
      gr.addColorStop(0.5, '#ffd08c'); gr.addColorStop(0.53, '#e89a64'); gr.addColorStop(1, '#4a3a30');
      g.fillStyle = gr; g.fillRect(0, 0, w, hh);
    }, { repeat: false });
  },
  glow() {
    return Tex.make(64, 64, (g, w, hh) => {
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, hh);
    }, { repeat: false });
  },
  leaf() {
    return Tex.make(32, 32, (g) => {
      g.fillStyle = '#5f9a3a'; g.beginPath(); g.moveTo(16, 2); g.quadraticCurveTo(30, 14, 16, 30); g.quadraticCurveTo(2, 14, 16, 2); g.fill();
      g.strokeStyle = '#3d6a24'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(16, 4); g.lineTo(16, 28); g.stroke();
    }, { repeat: false });
  },
  awning() {
    return Tex.make(128, 32, (g, w, hh) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f0d36a' : '#6a2fa3'; g.fillRect(i * 16, 0, 16, hh); } });
  },
  /* Tooru's gold trousers: a fine pattern of leafy sprigs */
  sprigs() {
    return Tex.make(256, 256, (g, w, hh) => {
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#d6b422'); gr.addColorStop(0.5, '#f5e266'); gr.addColorStop(1, '#d1ad1f');
      g.fillStyle = gr; g.fillRect(0, 0, w, hh);
      const r = rkRand(7);
      for (let i = 0; i < 30; i++) {
        const x = r() * w, y = r() * hh, a = r() * TAU, L = 18 + r() * 20;
        g.save(); g.translate(x, y); g.rotate(a);
        g.strokeStyle = 'rgba(70,92,28,0.6)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -4, L, 0); g.stroke();
        g.fillStyle = 'rgba(70,92,28,0.55)';
        for (let k = 1; k < 6; k++) { const t = k / 6 * L; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(t, s * 3.2, 3, 1.4, s * 0.6, 0, TAU); g.fill(); } }
        g.restore();
      }
    });
  },
  /* a spiral around the pole of a sphere: on the beret it winds round the top */
  spiralCap(col, line) {
    return Tex.make(512, 256, (g, w, hh) => {
      g.fillStyle = col; g.fillRect(0, 0, w, hh);
      g.strokeStyle = line; g.lineWidth = 7; g.lineCap = 'round';
      const turns = 3.2, N = 900; let px = null, py = 0;
      for (let i = 0; i <= N; i++) {
        const s = i / N, x = (s * turns % 1) * w, y = 3 + s * hh * 0.4;
        if (px != null && Math.abs(x - px) < w / 2) { g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); }
        px = x; py = y;
      }
    }, { repeat: false });
  },
  /* the sun-and-spiral badge on Tooru's shirt */
  badge() {
    return Tex.make(128, 192, (g) => {
      g.clearRect(0, 0, 128, 192);
      const sun = (cx, cy, R, rays) => {
        if (rays) { g.fillStyle = '#e88a1f'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(cx + Math.cos(a - 0.16) * R, cy + Math.sin(a - 0.16) * R); g.lineTo(cx + Math.cos(a) * R * 1.45, cy + Math.sin(a) * R * 1.45); g.lineTo(cx + Math.cos(a + 0.16) * R, cy + Math.sin(a + 0.16) * R); g.fill(); } }
        g.fillStyle = '#f2b23a'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
        g.strokeStyle = '#b8641a'; g.lineWidth = 3.5; g.beginPath();
        for (let t = 0; t < 3.2 * TAU; t += 0.1) { const rr = R * 0.9 * t / (3.2 * TAU); const x = cx + Math.cos(t) * rr, y = cy + Math.sin(t) * rr; t === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
        g.stroke();
      };
      sun(64, 52, 30, true);
      g.strokeStyle = '#c98a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(52, 84); g.quadraticCurveTo(40, 110, 56, 128); g.stroke();
      sun(60, 152, 20, false);
    }, { repeat: false });
  }
};

/* ---------------- a tapered tube (trunks, branches, roots) ---------------- */
function rkTube(curve, n, r0, r1, mat, parent) {
  const RS = 8, geo = new THREE.TubeGeometry(curve, n, 1, RS, false), p = geo.attributes.position, c = V3(), v = V3();
  for (let i = 0; i <= n; i++) {
    const t = i / n; curve.getPointAt(t, c); const k = lerp(r0, r1, t);
    for (let j = 0; j <= RS; j++) { const idx = i * (RS + 1) + j; v.fromBufferAttribute(p, idx).sub(c).multiplyScalar(k).add(c); p.setXYZ(idx, v.x, v.y, v.z); }
  }
  geo.computeVertexNormals();
  return mesh(geo, mat, parent);
}

/* ---------------- a roka: a pink ball covered in short spikes ---------------- */
function rkMerge(parts) {
  const pos = [], nor = [];
  for (const [geo, m] of parts) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.applyMatrix4(m);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}
function rkFruitGeo(R = 0.1) {
  const parts = [[new THREE.SphereGeometry(R, 16, 12), new THREE.Matrix4()]];
  const n = 22, cone = new THREE.ConeGeometry(R * 0.2, R * 0.5, 6); cone.translate(0, R * 0.25 + R * 0.92, 0);
  for (let i = 0; i < n; i++) {
    // spread over the ball (golden spiral), a little jitter
    const y = 1 - (i + 0.5) / n * 2, rr = Math.sqrt(1 - y * y), a = i * 2.39996;
    const d = V3(Math.cos(a) * rr, y, Math.sin(a) * rr).normalize();
    const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d));
    parts.push([cone, m]);
  }
  const g = rkMerge(parts); cone.dispose(); return g;
}

/* ---------------- a Roka tree ----------------
   a tall straight trunk wrapped round and round like rope, long straight branches bristling with
   thorns, a green bud closed over the top, and rokas hanging off the ends of the branches */
function rkTree(M, seed) {
  const r = rkRand(seed * 977 + 13), root = new THREE.Group(), sway = grp(root);
  const H = 3.5 + r() * 0.5, R0 = 0.3, R1 = 0.19, rAt = y => lerp(R0, R1, y / H);
  // the trunk and its wrapping: a core, then rings stacked all the way up
  mesh(new THREE.CylinderGeometry(R1 * 0.92, R0 * 0.92, H, 14), M.trunk, sway, 0, H / 2, 0);
  const nR = Math.floor(H / 0.1), rings = new THREE.InstancedMesh(M.ringGeo, M.rope, nR), o = new THREE.Object3D();
  for (let i = 0; i < nR; i++) {
    const y = 0.05 + i * 0.1, s = rAt(y);
    o.position.set((r() - 0.5) * 0.02, y, (r() - 0.5) * 0.02); o.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.12, 0, (r() - 0.5) * 0.12); o.scale.set(s, s, 1 + r() * 0.3); o.updateMatrix();
    rings.setMatrixAt(i, o.matrix);
  }
  rings.castShadow = true; rings.receiveShadow = true; sway.add(rings);
  // roots
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU + r(), d = V3(Math.cos(a), 0, Math.sin(a));
    rkTube(new THREE.CatmullRomCurve3([V3(0, 0.4, 0).addScaledVector(d, 0.2), d.clone().multiplyScalar(0.45).add(V3(0, 0.1, 0)), d.clone().multiplyScalar(0.75).add(V3(0, -0.05, 0))]), 6, 0.11, 0.03, M.rope, sway);
  }
  // the upper part sways
  const canopy = grp(sway, 0, 0, 0);
  const thorns = [], branches = [], fruitSpots = [];
  const nb = 9;
  for (let i = 0; i < nb; i++) {
    const y = 1.3 + (i / (nb - 1)) * (H - 1.75) + (r() - 0.5) * 0.25, a = i * 2.2 + r() * 0.8, L = 1.05 + r() * 0.85 - (y / H) * 0.25, tilt = 0.05 + r() * 0.3;
    const d = V3(Math.cos(a) * Math.cos(tilt), Math.sin(tilt), Math.sin(a) * Math.cos(tilt));
    const s = V3(0, y, 0).addScaledVector(V3(d.x, 0, d.z).normalize(), rAt(y) * 0.8), e = s.clone().addScaledVector(d, L);
    const mid = s.clone().lerp(e, 0.55).add(V3(0, (r() - 0.6) * 0.12, 0));
    rkTube(new THREE.CatmullRomCurve3([s, mid, e]), 6, 0.06, 0.016, M.branch, canopy);
    branches.push({ s, e, d });
    // thorns along it, pointing out sideways and up
    for (let k = 0; k < 6; k++) {
      const t = 0.18 + k * 0.14 + r() * 0.04, p = s.clone().lerp(e, t), side = V3(-d.z, 0, d.x).multiplyScalar(k % 2 ? 1 : -1);
      thorns.push([p, side.clone().add(V3(0, 0.6, 0)).addScaledVector(d, 0.4).normalize(), 0.7 + r() * 0.5]);
    }
    // a roka at the end, another hanging part way along
    fruitSpots.push(e.clone().add(V3(0, 0.06, 0)), s.clone().lerp(e, 0.62).add(V3(0, -0.14, 0)));
  }
  // thorns on the trunk too
  for (let i = 0; i < 16; i++) { const y = 0.6 + r() * (H - 0.9), a = r() * TAU, d = V3(Math.cos(a), 0.25, Math.sin(a)).normalize(); thorns.push([V3(0, y, 0).addScaledVector(V3(d.x, 0, d.z).normalize(), rAt(y) + 0.03), d, 0.9 + r() * 0.5]); }
  const th = new THREE.InstancedMesh(M.thornGeo, M.thorn, thorns.length);
  thorns.forEach(([p, d, s], i) => { o.position.copy(p); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d); o.scale.setScalar(s); o.updateMatrix(); th.setMatrixAt(i, o.matrix); });
  th.castShadow = true; canopy.add(th);
  // the bud on top: pointed green petals closed round a dark middle
  const bud = grp(canopy, 0, H + 0.05, 0);
  mesh(new THREE.CylinderGeometry(0.2, R1, 0.25, 12), M.budD, bud, 0, 0.0, 0);
  mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 12), M.budIn, bud, 0, 0.25, 0);
  for (let ring = 0; ring < 2; ring++) {
    const n = ring ? 6 : 7;
    for (let k = 0; k < n; k++) {
      const a = (k + ring * 0.5) / n * TAU, p = grp(bud, Math.cos(a) * (0.17 - ring * 0.05), 0.08, Math.sin(a) * (0.17 - ring * 0.05));
      p.rotation.set(0, -a + Math.PI / 2, 0);
      const leaf = mesh(M.petalGeo, ring ? M.budL : M.bud, p, 0, 0, 0); leaf.rotation.z = -(0.32 + ring * 0.12); leaf.scale.setScalar(1 - ring * 0.18);
    }
  }
  // fruit
  const fruits = [];
  for (const sp of fruitSpots) {
    const g = grp(canopy, sp.x, sp.y, sp.z);
    mesh(M.stemGeo, M.stem, g, 0, 0.06, 0);
    const m = mesh(M.fruitGeo, M.fruit, g, 0, -0.1, 0); m.rotation.set(r() * 3, r() * 3, r() * 3); m.scale.setScalar(1.5);
    fruits.push({ g, m, grow: 1, on: false });
  }
  for (let i = fruits.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [fruits[i], fruits[j]] = [fruits[j], fruits[i]]; }
  root.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
  return { root, sway, canopy, fruits, phase: r() * TAU, busy: null, H };
}
/* a plot nobody has bought yet: posts, a rope and a sign */
function rkLockedPlot(M) {
  const g = new THREE.Group();
  for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.8, 6), M.woodDark, g, x, 0.4, z);
  const rope = [V3(-1.3, 0.62, -1.3), V3(1.3, 0.62, -1.3), V3(1.3, 0.62, 1.3), V3(-1.3, 0.62, 1.3), V3(-1.3, 0.62, -1.3)];
  for (let i = 0; i < 4; i++) { const a = rope[i], b = rope[i + 1], m = a.clone().lerp(b, 0.5); m.y -= 0.08; mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 10, 0.012, 5), M.rim, g); }
  for (let i = 0; i < 9; i++) { const t = mesh(new THREE.ConeGeometry(0.12, 0.35, 5), M.weed, g, (i % 3 - 1) * 0.8 + Math.sin(i * 7) * 0.2, 0.17, (Math.floor(i / 3) - 1) * 0.8 + Math.cos(i * 5) * 0.2); t.rotation.z = Math.sin(i) * 0.2; }
  const post = mesh(new THREE.BoxGeometry(0.07, 1.1, 0.07), M.woodDark, g, 0, 0.55, 1.35);
  const sign = mesh(new THREE.BoxGeometry(0.9, 0.42, 0.04), new THREE.MeshStandardMaterial({ map: M.saleTex, roughness: 0.8 }), g, 0, 1.0, 1.4);
  g.userData.sign = sign;
  g.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
  return g;
}
/* the packing house, a bit bigger every level */
function rkHouse(M, lv) {
  const g = new THREE.Group(), plank = M.wood, dark = M.woodDark, roofM = M.roof, glass = M.glass;
  if (lv <= 0) {
    for (const [x, z] of [[-1.4, -1.1], [1.4, -1.1], [1.4, 1.1], [-1.4, 1.1]]) mesh(new THREE.BoxGeometry(0.07, 0.5, 0.07), dark, g, x, 0.25, z);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.3), M.dirt); c.rotation.x = -Math.PI / 2; c.position.y = 0.02; g.add(c);
    mesh(new THREE.BoxGeometry(0.07, 1.0, 0.07), dark, g, 0, 0.5, 1.2);
    mesh(new THREE.BoxGeometry(1.1, 0.42, 0.04), new THREE.MeshStandardMaterial({ map: M.lotTex, roughness: 0.8 }), g, 0, 1.0, 1.25);
    return g;
  }
  const w = [0, 2.2, 2.8, 3.0, 3.4][lv], d = [0, 1.8, 2.2, 2.4, 2.6][lv], h1 = [0, 1.9, 2.2, 2.2, 2.4][lv], floors = lv >= 3 ? 2 : 1;
  for (let f = 0; f < floors; f++) {
    const y0 = f * h1, ww = f ? w * 0.82 : w, dd = f ? d * 0.82 : d;
    mesh(new THREE.BoxGeometry(ww, h1, dd), plank, g, 0, y0 + h1 / 2, 0);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.1, h1, 0.1), dark, g, s * ww / 2, y0 + h1 / 2, dd / 2);
    mesh(new THREE.BoxGeometry(ww + 0.06, 0.1, dd + 0.06), dark, g, 0, y0 + h1, 0);
    for (const x of lv >= 2 ? [-ww * 0.28, ww * 0.28] : [ww * 0.22]) { mesh(new THREE.BoxGeometry(0.5, 0.42, 0.03), glass, g, x, y0 + h1 * 0.62, dd / 2 + 0.02); mesh(new THREE.BoxGeometry(0.58, 0.06, 0.05), dark, g, x, y0 + h1 * 0.62 - 0.24, dd / 2 + 0.03); }
  }
  const top = floors * h1, rw = (floors > 1 ? w * 0.82 : w) + 0.4, rd = (floors > 1 ? d * 0.82 : d) + 0.4;
  for (const s of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(rw, 0.08, rd * 0.58), roofM, g, 0, top + 0.32, s * rd * 0.25); p.rotation.x = s * 0.5; }
  mesh(new THREE.BoxGeometry(0.62, 1.1, 0.05), dark, g, -w * 0.18, 0.55, d / 2 + 0.02);
  if (lv >= 2) {
    // a conveyor out of the side with crates riding it
    const belt = grp(g, w / 2 + 0.8, 0, 0.2);
    mesh(new THREE.BoxGeometry(1.6, 0.08, 0.5), MAT.std('#2a2a2e', 0.6, 0.3), belt, 0, 0.72, 0);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), dark, belt, s * 0.7, 0.36, 0);
    g.userData.crates = [];
    for (let i = 0; i < 3; i++) { const c = mesh(new THREE.BoxGeometry(0.3, 0.2, 0.3), plank, belt, -0.6 + i * 0.6, 0.86, 0); g.userData.crates.push(c); for (let k = 0; k < 3; k++) mesh(M.fruitGeo, M.fruit, c, -0.08 + k * 0.08, 0.12, 0).scale.setScalar(0.6); }
  }
  if (lv >= 3) { const ch = mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.1, 10), MAT.std('#6a5f56', 0.8), g, w * 0.3, top + 0.7, -d * 0.15); g.userData.chimney = ch; }
  const sg = mesh(new THREE.BoxGeometry(Math.min(2.2, w * 0.8), 0.36, 0.05), new THREE.MeshStandardMaterial({ map: M.packTex, roughness: 0.6, emissive: lv >= 4 ? '#ffd36b' : '#000000', emissiveIntensity: lv >= 4 ? 0.5 : 0, emissiveMap: lv >= 4 ? M.packTex : null }), g, 0, h1 - 0.25, d / 2 + 0.05);
  g.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
  return g;
}

/* ---------------- workers ---------------- */
const RK_SKIN = ['#f1c9a5', '#c98d5e', '#8f5a36', '#e8b98a', '#6b3f24', '#f6cfa4'];
const RK_SHIRT = ['#e8e1cf', '#c94f3d', '#4f86c6', '#e0b13a', '#7fb069', '#d77fa1'];
const RK_HAIR = ['Buzz', 'Curly', 'Bob', 'Spiky', 'Ponytail', 'Afro'];
function rkWorker(i, M) {
  const fem = i % 3 === 1;
  const hum = new Humanoid({
    skin: RK_SKIN[i % 6], body: fem ? 'f' : 'm', height: 0.95 + (i % 3) * 0.03, hair: RK_HAIR[i % 6], hairColor: ['#2a1a10', '#0e0c0b', '#6b3e1f', '#a8743a'][i % 4],
    face: { eyes: ['Classic', 'Happy', 'Round', 'Sleepy'][i % 4], mouth: ['Smile', 'Open smile', 'Neutral', 'Smirk'][i % 4], eyeColor: '#3a2618', hairColor: '#2a1a10' },
    outfit: [
      { type: 'top', color: RK_SHIRT[i % 6], sleeves: 'short', collar: 'crew' },
      { type: 'pants', color: '#3e5f8c', rough: 0.95 },
      { type: 'shoes', style: 'sneaker', color: '#5a4030', sole: '#2a1d14' }
    ]
  });
  // overall bib and straps
  const denim = MAT.std('#3e5f8c', 0.95), brass = MAT.std('#d9b25a', 0.35, 0.8);
  const bp = onTorso(hum, 0, 0.32, 'top', 0.01);
  mesh(roundedBox(0.2, 0.2, 0.02, 0.01), denim, hum.j.spine, bp.x, bp.y, bp.z);
  for (const s of [-1, 1]) {
    strapAcross(hum, [[s * 0.075, 0.97], [s * 0.07, 0.75], [s * 0.065, 0.42]], 0.032, 0.006, denim, { lift: 0.004 });
    const q = onTorso(hum, s * 0.065, 0.42, 'top', 0.02); mesh(new THREE.SphereGeometry(0.012, 8, 6), brass, hum.j.spine, q.x, q.y, q.z);
  }
  // straw hat with a red band
  const hr = hum.headR, hat = grp(hum.j.head, 0, hr * 1.86, 0);
  mesh(new THREE.CylinderGeometry(hr * 2.15, hr * 2.25, 0.014, 26), M.straw, hat, 0, 0, 0);
  mesh(new THREE.CylinderGeometry(hr * 0.92, hr * 1.04, hr * 0.62, 22), M.straw, hat, 0, hr * 0.31, 0);
  mesh(new THREE.CylinderGeometry(hr * 1.06, hr * 1.06, hr * 0.18, 22, 1, true), M.band, hat, 0, hr * 0.1, 0);
  hat.rotation.x = -0.08;
  // the basket, hanging from the left hand by its handle
  const basket = new THREE.Group();
  mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.17, 16, 1, true), M.weave, basket, 0, -0.16, 0);
  mesh(new THREE.CircleGeometry(0.13, 16).rotateX(Math.PI / 2), M.weave, basket, 0, -0.245, 0);
  mesh(new THREE.TorusGeometry(0.17, 0.012, 6, 20).rotateX(Math.PI / 2), M.rim, basket, 0, -0.075, 0);
  mesh(new THREE.TorusGeometry(0.15, 0.01, 6, 16, Math.PI), M.rim, basket, 0, -0.075, 0);
  const inBasket = [];
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; const f = mesh(M.fruitGeo, M.fruit, basket, Math.cos(a) * 0.07 * (k ? 1 : 0), -0.12 + (k > 2 ? 0.03 : 0), Math.sin(a) * 0.07 * (k ? 1 : 0)); f.scale.setScalar(0.62); f.visible = false; inBasket.push(f); }
  hum.j.handL.add(basket); basket.position.set(0, -0.05, 0.02);
  hum.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { hum, basket, inBasket, tool: null, toolLv: -1, s: 'idle', t: 0, dur: 1, from: V3(), to: V3(), pos: V3(), yaw: 0, ph: Math.random() * TAU, carry: 0, tree: null, picks: [], i };
}
/* each tool, held in the right hand along the fingers (-y) */
function rkTool(lv, M) {
  const g = new THREE.Group();
  if (lv === 0) return g;
  const steel = lv === 5 ? M.gold : M.steel;
  if (lv === 1 || lv === 5) {
    for (const s of [-1, 1]) {
      const b = mesh(new THREE.BoxGeometry(0.016, 0.16, 0.006), steel, g, s * 0.012, -0.12, 0.02); b.rotation.z = s * 0.14;
      const lp = mesh(new THREE.TorusGeometry(0.026, 0.008, 6, 12), lv === 5 ? M.gold : M.grip, g, s * 0.024, 0.0, 0.02);
    }
  } else if (lv === 2) {
    mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.1, 8), M.pole, g, 0, -0.75, 0.02);
    const cage = grp(g, 0, -1.84, 0.02);
    mesh(new THREE.TorusGeometry(0.09, 0.008, 6, 14).rotateX(Math.PI / 2), steel, cage, 0, 0, 0);
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; const w = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 4), steel, cage, Math.cos(a) * 0.085, -0.06, Math.sin(a) * 0.085); w.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); }
  } else if (lv === 3) {
    mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.14, 8), M.grip, g, 0, -0.04, 0.02);
    const bl = mesh(new THREE.TorusGeometry(0.09, 0.012, 5, 18, Math.PI * 1.1), steel, g, 0.05, -0.2, 0.02); bl.rotation.z = Math.PI * 0.55;
  } else if (lv === 4) {
    mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.4, 8), M.pole, g, 0, -0.45, 0.02);
    const head = grp(g, 0, -1.16, 0.02);
    mesh(new THREE.BoxGeometry(0.3, 0.03, 0.03), steel, head, 0, 0, 0);
    for (let k = 0; k < 7; k++) mesh(new THREE.BoxGeometry(0.01, 0.01, 0.09), steel, head, -0.135 + k * 0.045, 0, 0.05);
  }
  if (lv === 5) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.glowTex, color: '#ffe08a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.setScalar(0.2); gl.position.set(0, -0.14, 0.02); g.add(gl); g.userData.glint = gl; }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

/* ---------------- Tooru ---------------- */
function makeTooru(M) {
  const pantsTex = RKT.sprigs(); pantsTex.repeat.set(2, 3);
  const hum = new Humanoid({
    skin: '#f0cfb2', body: 'm', hiFace: true, height: 1.07, bulk: 0.94, leg: 1.04,
    hair: 'Buzz', hairColor: '#2a1f1c',
    face: { eyes: 'Narrow', eyeColor: '#4a3a6a', mouth: 'Lipstick', lips: '#2fb39a', hairColor: '#2a1f1c', browColor: '#2a1f1c', brow: 1.1, facial: 'None' },
    outfit: [
      { type: 'top', color: '#6a2fa3', sleeves: 'long', collar: 'crew', rough: 0.3 },
      { type: 'pants', color: '#ffffff', map: pantsTex, rough: 0.32, metal: 0.2, belt: '#e2872a' },
      { type: 'shoes', style: 'dress', color: '#2747b8', sole: '#141a3a', rough: 0.3 }
    ]
  });
  const hr = hum.headR, j = hum.j;
  // white hood bunched round the neck
  const white = MAT.std('#ecebf2', 0.85);
  mesh(new THREE.TorusGeometry(0.085, 0.032, 10, 22).rotateX(Math.PI / 2), white, j.neck, 0, 0.0, 0.0);
  const hood = mesh(new THREE.SphereGeometry(0.11, 14, 8, 0, TAU, 0, Math.PI / 2), white, j.chest, 0, -0.02, -0.08); hood.scale.set(1.3, 0.55, 0.9); hood.rotation.x = -0.7;
  // a dark seam down the front of the shirt, and the badge
  strapAcross(hum, [[0, 0.98], [0, 0.6], [0, 0.18]], 0.012, 0.003, MAT.std('#3e1a66', 0.4), { lift: 0.002 });
  const bt = RKT.badge(), bp = onTorso(hum, -0.075, 0.66, 'top', 0.006);
  const badge = mesh(new THREE.PlaneGeometry(0.11, 0.165), new THREE.MeshStandardMaterial({ map: bt, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), j.spine, bp.x, bp.y, bp.z);
  badge.rotation.y = -0.38;
  // the beret: big, flat, a spiral round the top
  const beret = grp(j.head, 0, hr * 1.92, -0.01);
  const bm = MAT.std('#ffffff', 0.7, 0, { map: RKT.spiralCap('#4232a6', '#8c86ea') });
  const cap = mesh(new THREE.SphereGeometry(hr * 1.42, 36, 18), bm, beret, 0, 0, 0); cap.scale.set(1, 0.4, 1.02);
  mesh(new THREE.TorusGeometry(hr * 0.92, hr * 0.09, 8, 28).rotateX(Math.PI / 2), MAT.std('#3a2c96', 0.75), beret, 0, -hr * 0.18, 0);
  beret.rotation.set(-0.12, 0, 0.1);
  // a little tan bear on each shoulder
  const fur = MAT.std('#c9934e', 0.95), snout = MAT.std('#e8c08a', 0.9), eye = MAT.std('#1a120c', 0.4);
  for (const s of [-1, 1]) {
    const sh = j[s > 0 ? 'shL' : 'shR'], b = grp(j.chest, sh.position.x * 1.02, sh.position.y + 0.035, sh.position.z - 0.01);
    const body = mesh(new THREE.SphereGeometry(0.045, 12, 10), fur, b, 0, 0.02, 0); body.scale.set(1, 1.15, 0.9);
    const hd = grp(b, s * 0.01, 0.085, 0.015);
    mesh(new THREE.SphereGeometry(0.036, 12, 10), fur, hd, 0, 0, 0);
    for (const e of [-1, 1]) mesh(new THREE.SphereGeometry(0.013, 8, 6), fur, hd, e * 0.026, 0.03, -0.004);
    mesh(new THREE.SphereGeometry(0.015, 8, 6), snout, hd, 0, -0.008, 0.032);
    for (const e of [-1, 1]) mesh(new THREE.SphereGeometry(0.0055, 6, 4), eye, hd, e * 0.014, 0.008, 0.031);
    for (const e of [-1, 1]) { const arm = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 6), fur, b, e * 0.04, 0.02, 0.01); arm.rotation.z = e * 0.9; }
    b.rotation.y = s * 0.3;
  }
  const tag = makeSprite('Tooru', { size: 52, color: '#ffffff', stroke: '#000000', height: 0.07 });
  tag.position.set(0, hr * 3.1, 0); j.head.add(tag); hum.tag = tag;
  hum.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  hum.name = 'Tooru';
  return hum;
}

/* ---------------- the orchard ---------------- */
function buildRokaFarm() {
  const W = newWorld({ bg: '#f0b98a', fog: ['#e9b08a', 32, 120], kind: 'roka' });
  const S = W.scene;
  const glowTex = RKT.glow();
  const sign = (a, b, bg, fg) => Tex.make(256, 120, (g, w, hh) => { g.fillStyle = bg; g.fillRect(0, 0, w, hh); g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, hh - 8); g.fillStyle = fg; g.textAlign = 'center'; g.font = "900 44px 'Dela Gothic One', Nunito, sans-serif"; g.fillText(a, w / 2, 58); g.font = '800 26px Nunito, sans-serif'; g.fillText(b, w / 2, 96); }, { repeat: false });
  const petal = new THREE.SphereGeometry(0.13, 10, 8, 0, Math.PI, 0, Math.PI); petal.scale(0.9, 3.0, 0.55); petal.translate(0, 0.36, 0);
  const M = W.M = {
    bark: MAT.std('#ffffff', 0.95, 0, { map: Tex.rep(RKT.bark(), 2, 1) }),
    trunk: MAT.std('#6e6238', 0.95), rope: MAT.std('#a39360', 0.85), branch: MAT.std('#8f8250', 0.85), thorn: MAT.std('#c9bb84', 0.6),
    ringGeo: new THREE.TorusGeometry(1, 0.05, 6, 16), thornGeo: (() => { const c = new THREE.ConeGeometry(0.02, 0.14, 5); c.translate(0, 0.07, 0); return c; })(),
    bud: MAT.std('#a9be2e', 0.55), budL: MAT.std('#cbd84a', 0.5), budD: MAT.std('#6f8a1e', 0.7), budIn: MAT.std('#1f2210', 0.9), petalGeo: petal,
    weed: MAT.std('#4d7a2e', 0.9), roof: MAT.std('#7a3a2a', 0.75), glass: new THREE.MeshStandardMaterial({ color: '#ffd99a', emissive: '#ffb04a', emissiveIntensity: 0.5, roughness: 0.2 }),
    dirt: MAT.std('#ffffff', 0.95, 0, { map: Tex.rep(RKT.dirt(), 2, 2) }),
    saleTex: sign('FOR SALE', 'buy more land', '#f3e3b8', '#5a2a12'), lotTex: sign('LOT', 'packing house', '#f3e3b8', '#5a2a12'), packTex: sign('ROKA CO.', 'packed and graded', '#4a1f72', '#ffe08a'),
    fruit: new THREE.MeshStandardMaterial({ color: '#d8407c', roughness: 0.4, emissive: '#4a0a24', emissiveIntensity: 0.25 }),
    stem: MAT.std('#3f5a22', 0.8),
    straw: MAT.std('#ffffff', 0.9, 0, { map: RKT.straw() }), band: MAT.std('#b8322a', 0.7),
    weave: MAT.std('#ffffff', 0.92, 0, { map: Tex.rep(RKT.weave(), 3, 1), side: THREE.DoubleSide }), rim: MAT.std('#7a5228', 0.8),
    steel: MAT.std('#c9ccd6', 0.25, 0.9), gold: new THREE.MeshStandardMaterial({ color: '#ffcf4a', roughness: 0.2, metalness: 1, emissive: '#6a4400', emissiveIntensity: 0.6 }),
    grip: MAT.std('#c0392b', 0.6), pole: MAT.std('#9c7450', 0.8),
    wood: MAT.std('#ffffff', 0.85, 0, { map: Tex.rep(RKT.wood(), 1, 1) }), woodDark: MAT.std('#5a3a22', 0.8),
    fruitGeo: rkFruitGeo(0.1), stemGeo: new THREE.CylinderGeometry(0.008, 0.012, 0.12, 5),
    glowTex
  };
  // sky, sun and haze
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.MeshBasicMaterial({ map: RKT.sky(), side: THREE.BackSide, fog: false, depthWrite: false }));
  S.add(sky);
  const sunDir = V3(-20, 7.5, -17).normalize();
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffd28a', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sun.scale.setScalar(42); sun.position.copy(sunDir).multiplyScalar(140); S.add(sun);
  const sunCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#fff4d6', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  sunCore.scale.setScalar(12); sunCore.position.copy(sun.position); S.add(sunCore);
  // light: low golden sun from behind the trees, a cool fill from the front
  S.add(new THREE.HemisphereLight('#ffe6c4', '#3c5a2e', 0.62));
  const sl = new THREE.DirectionalLight('#ffcf96', 1.55); sl.position.copy(sunDir).multiplyScalar(30); sl.target.position.set(0, 0, -2);
  sl.castShadow = true; sl.shadow.mapSize.set(2048, 2048); sl.shadow.bias = -0.0005; sl.shadow.normalBias = 0.03;
  Object.assign(sl.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 }); sl.shadow.camera.updateProjectionMatrix();
  S.add(sl, sl.target);
  const fill = new THREE.DirectionalLight('#a9bdff', 0.38); fill.position.set(8, 7, 14); S.add(fill);
  // ground: grass, a ring of distant hills, soil under every tree, paths
  const grass = MAT.std('#ffffff', 0.95, 0, { map: Tex.rep(RKT.grass(), 46, 46) });
  addPlane(W, 160, 160, 0, 0, -3, grass);
  const dirt = MAT.std('#ffffff', 0.95, 0, { map: Tex.rep(RKT.dirt(), 4, 4), polygonOffset: true, polygonOffsetFactor: -1 });
  const hillM = MAT.std('#56703f', 1);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + 0.2, d = 46 + (i % 3) * 9; const hl = mesh(new THREE.SphereGeometry(12 + (i % 4) * 4, 16, 10), hillM, S, Math.cos(a) * d, -4, Math.sin(a) * d - 3); hl.scale.set(1.6, 0.6, 1); }
  const farM = [MAT.std('#3f5e30', 1), MAT.std('#4b6c36', 1)];
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, d = 24 + (i % 5) * 3.2; const t = mesh(new THREE.IcosahedronGeometry(1.6 + (i % 3) * 0.6, 0), farM[i % 2], S, Math.cos(a) * d, 2.2 + (i % 4) * 0.4, Math.sin(a) * d - 3); t.scale.y = 1.4; mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.2, 5), M.woodDark, S, Math.cos(a) * d, 1.1, Math.sin(a) * d - 3); }
  const path = (x0, z0, x1, z1, w) => { const L = Math.hypot(x1 - x0, z1 - z0); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, L), dirt); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(x1 - x0, z1 - z0) + Math.PI; m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, 0, 0); const g = grp(S, (x0 + x1) / 2, 0.012, (z0 + z1) / 2); g.rotation.y = Math.atan2(x1 - x0, z1 - z0); g.add(m); m.receiveShadow = true; return g; };
  path(-10, 3.9, -1.3, 3.9, 1.5);
  path(0, 1.9, 0, -11.6, 1.3);
  for (const zz of [0.1, -4.2, -8.2]) path(-7.4, zz, 7.4, zz, 0.9);
  for (const [x, z] of ROKA_SPOTS) { const c = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), dirt); c.rotation.x = -Math.PI / 2; c.position.set(x, 0.014, z); c.receiveShadow = true; S.add(c); }
  // grass tufts and little flowers
  {
    const blade = new THREE.ConeGeometry(0.05, 0.32, 3); blade.translate(0, 0.16, 0);
    const tm = new THREE.InstancedMesh(blade, MAT.std('#5b8f34', 0.9), 520), fm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 6, 4), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 90);
    const o = new THREE.Object3D(), r = rkRand(5), col = new THREE.Color(), cols = ['#fff3c4', '#ff9ab3', '#c9a0ff', '#ffd34a'];
    let n = 0, f = 0;
    while (n < 520) {
      const x = -9.5 + r() * 19, z = -12 + r() * 18;
      if (Math.abs(z - 3.9) < 1 && x < -1) continue; if (Math.abs(x) < 0.9 && z < 2 && z > -12) continue; if (Math.abs(x) < 7.6 && [0.1, -4.2, -8.2].some(zz => Math.abs(z - zz) < 0.6)) continue; if (Math.abs(x - ROKA_HOUSE.x) < 2 && Math.abs(z - ROKA_HOUSE.z) < 1.6) continue;
      if (ROKA_SPOTS.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 1.6)) continue; if (Math.hypot(x - ROKA_BIN.x, z - ROKA_BIN.z) < 1.8) continue;
      o.position.set(x, 0, z); o.rotation.set((r() - 0.5) * 0.4, r() * TAU, (r() - 0.5) * 0.4); o.scale.setScalar(0.6 + r() * 0.9); o.updateMatrix(); tm.setMatrixAt(n++, o.matrix);
      if (f < 90 && r() < 0.2) { o.position.y = 0.2 + r() * 0.1; o.scale.setScalar(1); o.updateMatrix(); fm.setMatrixAt(f, o.matrix); fm.setColorAt(f++, col.set(cols[f % 4])); }
    }
    fm.count = f; tm.receiveShadow = true; S.add(tm, fm);
  }
  // stone walls round the orchard, with a gate (back to the vault) on the left
  const stone = MAT.std('#ffffff', 0.92, 0, { map: Tex.rep(RKT.stone(), 4, 1) }), capM = MAT.std('#6a6156', 0.9), moss = MAT.std('#4f7a34', 1);
  const X0 = -10, X1 = 10, Z0 = -12.6, Z1 = 6.6, WH = 2.2, gz = ROKA_GATE.z, gw = 1.7;
  const wall = (w, d, x, z, hh = WH) => { addBox(W, w, hh, d, x, 0, z, stone); addBox(W, w + 0.12, 0.16, d + 0.12, x, hh, z, capM, { collide: false }); };
  wall(X1 - X0 + 0.6, 0.6, 0, Z0); wall(X1 - X0 + 0.6, 0.5, 0, Z1, 0.6);
  wall(0.6, Z1 - Z0, X1, (Z0 + Z1) / 2);
  wall(0.6, gz - gw / 2 - Z0, X0, (Z0 + gz - gw / 2) / 2); wall(0.6, Z1 - (gz + gw / 2), X0, (Z1 + gz + gw / 2) / 2);
  { const r = rkRand(11); for (let i = 0; i < 30; i++) { const side = i % 4, t = r(); const x = side === 0 ? lerp(X0, X1, t) : side === 2 ? X0 : X1, z = side === 0 ? Z0 : side === 1 ? lerp(Z0, Z1, t) : lerp(Z0, Z1, t); const m = mesh(new THREE.SphereGeometry(0.3 + r() * 0.3, 8, 6), moss, S, x, WH + 0.12, z); m.scale.y = 0.35; } }
  // the gate: a stone arch and a green door, ajar, with the vault's warm light behind it
  const gate = grp(S, X0, 0, gz);
  const archM = MAT.std('#d8cdb2', 0.85), doorM = MAT.std('#2f5d3a', 0.6);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.75, 2.5, 0.32), archM, gate, 0, 1.25, s * (gw / 2 + 0.16));
  const arch = mesh(new THREE.TorusGeometry(gw / 2 + 0.16, 0.17, 8, 18, Math.PI), archM, gate, 0, 2.5, 0); arch.rotation.y = Math.PI / 2;
  mesh(new THREE.PlaneGeometry(gw, 2.5), new THREE.MeshBasicMaterial({ color: '#ffc77a' }), gate, -0.31, 1.25, 0).rotation.y = Math.PI / 2;
  const door = grp(gate, -0.05, 0, -gw / 2); door.rotation.y = -0.55;
  mesh(new THREE.BoxGeometry(0.07, 2.3, gw * 0.98), doorM, door, 0, 1.15, gw / 2);
  for (const y of [0.45, 1.9]) mesh(new THREE.BoxGeometry(0.09, 0.08, gw * 0.98), MAT.std('#2a2a2e', 0.5, 0.7), door, 0, y, gw / 2);
  const gsign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.26), new THREE.MeshStandardMaterial({ map: textPatchTex('VAULT', '#2b1a12', '#f0d79a', 220, 60), roughness: 0.6 }));
  gsign.position.set(0.39, 2.95, 0); gsign.rotation.y = Math.PI / 2; gate.add(gsign);
  W.gateG = gate; W.gateM = archM;
  point(W, '#ffb766', 0.9, V3(X0 + 0.6, 1.6, gz), 4, 1.8);
  // the shed over the bin
  const shed = grp(S, ROKA_BIN.x, 0, ROKA_BIN.z);
  for (const [x, z] of [[-1.35, -0.9], [1.35, -0.9], [-1.35, 0.9], [1.35, 0.9]]) mesh(new THREE.BoxGeometry(0.14, 2.3, 0.14), M.woodDark, shed, x, 1.15, z);
  const roof = mesh(new THREE.BoxGeometry(3.2, 0.1, 2.3), MAT.std('#ffffff', 0.85, 0, { map: Tex.rep(RKT.wood(), 2, 2) }), shed, 0, 2.42, 0); roof.rotation.x = -0.16;
  const bin = grp(shed, 0, 0, 0);
  for (const [w, d, x, z] of [[1.7, 0.08, 0, -0.56], [1.7, 0.08, 0, 0.56], [0.08, 1.2, -0.85, 0], [0.08, 1.2, 0.85, 0]]) mesh(new THREE.BoxGeometry(w, 0.72, d), M.wood, bin, x, 0.36, z);
  mesh(new THREE.BoxGeometry(1.62, 0.06, 1.06), M.woodDark, bin, 0, 0.06, 0);
  // the pile inside: fruit that fills up as the bin does
  {
    const N = 110, pile = new THREE.InstancedMesh(M.fruitGeo, M.fruit, N), o = new THREE.Object3D(), r = rkRand(3), pts = [];
    for (let i = 0; i < N; i++) { const x = (r() - 0.5) * 1.5, z = (r() - 0.5) * 0.92, k = i / N; const hgt = 0.14 + k * 0.62 * (1 - (x * x / 0.6 + z * z / 0.24) * 0.45); pts.push([x, Math.max(0.12, hgt), z]); }
    pts.sort((a, b) => a[1] - b[1]);
    pts.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.rotation.set(r() * 3, r() * 3, 0); o.scale.setScalar(0.95 + r() * 0.2); o.updateMatrix(); pile.setMatrixAt(i, o.matrix); });
    pile.count = 0; pile.castShadow = true; bin.add(pile); W.pile = pile; W.pileN = N;
  }
  W.binG = shed; W.binMats = [M.wood];
  const lamp = mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd99a' }), shed, 0, 2.15, 0.2);
  point(W, '#ffc278', 0.9, V3(ROKA_BIN.x, 2.0, ROKA_BIN.z + 0.4), 6, 1.6);
  // Tooru's stall: a table under a striped awning, crates of rokas, a sign
  const stall = grp(S, 6.4, 0, 3.0); stall.rotation.y = -0.5;
  mesh(new THREE.BoxGeometry(1.8, 0.08, 0.8), M.wood, stall, 0, 0.86, 0);
  for (const [x, z] of [[-0.8, -0.32], [0.8, -0.32], [-0.8, 0.32], [0.8, 0.32]]) mesh(new THREE.BoxGeometry(0.07, 0.86, 0.07), M.woodDark, stall, x, 0.43, z);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.07, 2.2, 0.07), M.woodDark, stall, s * 0.9, 1.1, -0.42);
  const aw = mesh(new THREE.PlaneGeometry(2.0, 1.1), MAT.std('#ffffff', 0.9, 0, { map: Tex.rep(RKT.awning(), 2, 1), side: THREE.DoubleSide }), stall, 0, 2.05, 0.05); aw.rotation.x = -Math.PI / 2 + 0.5;
  for (let k = 0; k < 3; k++) { const cr = grp(stall, -0.55 + k * 0.55, 0.9, 0); mesh(new THREE.BoxGeometry(0.44, 0.16, 0.34), M.wood, cr, 0, 0.08, 0); for (let f = 0; f < 6; f++) { const m = mesh(M.fruitGeo, M.fruit, cr, -0.13 + (f % 3) * 0.13, 0.19, f < 3 ? -0.07 : 0.07); m.scale.setScalar(0.9); } }
  const ssign = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.3), new THREE.MeshStandardMaterial({ map: textPatchTex("TOORU'S ROKAS", '#4a1f72', '#ffe08a', 300, 66), roughness: 0.6, side: THREE.DoubleSide }));
  ssign.position.set(0, 1.62, -0.42); stall.add(ssign);
  W.stallG = stall; W.stallMats = [M.wood];
  // the upgrade board
  const board = grp(S, -3.5, 0, 3.7); board.rotation.y = 0.25;
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.1, 1.9, 0.1), M.woodDark, board, s * 0.75, 0.95, 0);
  const bt = Tex.make(320, 220, (g, w, hh) => {
    g.fillStyle = '#5e3f26'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#3a2414'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, hh - 10);
    g.fillStyle = '#ffe08a'; g.font = '900 34px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('THE FARM', w / 2, 52);
    ['rkPlot', 'rkTree', 'rkWorker', 'rkHouse'].forEach((n, i) => { const x = 50 + i * 73; g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x, 130, 30, 0, TAU); g.fill(); Icon.draw(g, n, x, 130, 40, '#ffb070', { stroke: 2.4 }); });
    g.fillStyle = '#f3dcb0'; g.font = '800 18px Nunito, sans-serif'; g.fillText('buy land to grow', w / 2, 196);
  }, { repeat: false });
  const boardM = new THREE.MeshStandardMaterial({ map: bt, roughness: 0.8 });
  mesh(new THREE.BoxGeometry(1.6, 1.1, 0.06), boardM, board, 0, 1.5, 0.03);
  W.boardG = board; W.boardMats = [boardM];
  // lanterns along the paths, and a string of lights from the shed to the stall
  const lampM = new THREE.MeshBasicMaterial({ color: '#ffd38a' });
  const posts = [[-2.2, 4.8], [2.2, 4.8], [-6, 4.8], [4.2, 1.6], [-4, -4.9], [4, -4.9], [-4, -8.9], [4, -8.9]];
  for (const [x, z] of posts) { mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.8, 6), M.woodDark, S, x, 0.9, z); mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), MAT.std('#2a2a2e', 0.5, 0.6), S, x, 1.92, z); mesh(new THREE.BoxGeometry(0.14, 0.2, 0.14), lampM, S, x, 1.92, z); }
  {
    const a = V3(1.35, 2.3, ROKA_BIN.z + 0.9), b = V3(5.7, 2.15, 3.5), n = 16, bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), lampM, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const t = i / (n - 1); o.position.lerpVectors(a, b, t); o.position.y -= Math.sin(t * Math.PI) * 0.45; o.updateMatrix(); bulbs.setMatrixAt(i, o.matrix); }
    S.add(bulbs);
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, p = V3().lerpVectors(a, b, t); p.y -= Math.sin(t * Math.PI) * 0.45 - 0.04; pts.push(p); }
    S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2a2018' })));
  }
  point(W, '#ffc278', 0.7, V3(5.4, 2.0, 3.6), 5, 1.6);
  // the trees, and a roped-off plot under each one you haven't bought yet
  W.trees = ROKA_SPOTS.map(([x, z], i) => {
    const T = rkTree(M, i + 1); T.root.position.set(x, 0, z); T.root.rotation.y = i * 1.3; S.add(T.root); T.pos = V3(x, 0, z);
    T.lockG = rkLockedPlot(M); T.lockG.position.set(x, 0, z); S.add(T.lockG); T.i = i;
    return T;
  });
  // the packing house lot
  W.houseG = grp(S, ROKA_HOUSE.x, 0, ROKA_HOUSE.z); W.houseG.rotation.y = 0.12;
  // fireflies and drifting leaves
  {
    const n = 70, pos = new Float32Array(n * 3), base = [];
    for (let i = 0; i < n; i++) { base.push([-9 + Math.random() * 18, 0.4 + Math.random() * 2.6, -12 + Math.random() * 17, Math.random() * TAU]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ map: glowTex, color: '#ffe48a', size: 0.22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 });
    const pts = new THREE.Points(geo, pm); pts.frustumCulled = false; S.add(pts);
    W.flies = { pts, base, pos };
    const lm = new THREE.MeshStandardMaterial({ map: RKT.leaf(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 });
    W.leaves = [];
    for (let i = 0; i < 16; i++) { const m = mesh(new THREE.PlaneGeometry(0.16, 0.16), lm, S, 0, -5, 0); m.castShadow = false; W.leaves.push({ m, v: V3(), t: 99, spin: V3() }); }
  }
  // Tooru, beside his stall; you, by the shed
  const T = makeTooru(M); T.root.position.set(5.2, 0, 4.1); T.root.rotation.y = -0.45; S.add(T.root); W.tooru = T;
  const P = makePlayerAvatar(Save.data.ap); P.root.position.set(3.9, 0, 4.9); P.root.rotation.y = 2.1; S.add(P.root); W.pav = P;
  W.cam = { pos: V3(4, 9, 14), look: V3(0, 0.8, -1.5) };
  return W;
}

/* ---------------- the door in the vault ---------------- */
function rokaVaultDoor(W) {
  const x = -1.65, z = -2.29, G = grp(W.exitG);
  const frameM = MAT.std('#e6dab8', 0.85), doorM = MAT.std('#2f5d3a', 0.6), iron = MAT.std('#2a2a2e', 0.5, 0.7);
  mesh(new THREE.PlaneGeometry(0.98, 2.2), new THREE.MeshBasicMaterial({ color: '#0e1a10' }), G, x, 1.1, z + 0.005);
  const slab = mesh(new THREE.BoxGeometry(0.9, 2.08, 0.05), doorM, G, x, 1.05, z + 0.03);
  mesh(new THREE.BoxGeometry(0.92, 0.07, 0.02), iron, G, x, 0.4, z + 0.065);
  const win = mesh(new THREE.CircleGeometry(0.13, 20), new THREE.MeshBasicMaterial({ color: '#ffd98a' }), G, x, 1.42, z + 0.058);
  mesh(new THREE.TorusGeometry(0.135, 0.02, 6, 20), iron, G, x, 1.42, z + 0.06);
  mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 14), MAT.std('#d9b25a', 0.3, 0.9), G, x + 0.3, 1.0, z + 0.07);
  mesh(new THREE.PlaneGeometry(0.84, 0.03), new THREE.MeshBasicMaterial({ color: '#ffe3a0' }), G, x, 0.02, z + 0.07);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.1, 2.3, 0.1), frameM, G, x + s * 0.53, 1.15, z + 0.05);
  mesh(new THREE.BoxGeometry(1.2, 0.12, 0.1), frameM, G, x, 2.32, z + 0.05);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.19), new THREE.MeshStandardMaterial({ map: textPatchTex('ROKA FARM', '#2b1a12', '#f0d79a', 240, 60), roughness: 0.6, transparent: true }));
  sign.position.set(x, 1.84, z + 0.075); G.add(sign);
  // a few leaves creeping over the frame
  const leaf = MAT.std('#4f8f36', 0.85);
  for (let i = 0; i < 9; i++) { const l = mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.015, 6, 4), leaf, G, x - 0.55 + (i % 5) * 0.27, 2.36 + (i % 2) * 0.06 - (i > 6 ? 0.25 : 0), z + 0.1); l.scale.set(1.3, 0.6, 0.6); }
  point(W, '#ffd98a', 0.45, V3(x, 0.6, z + 0.5), 2.4, 2);
  G.traverse(o => { o.userData.vnpc = 'roka'; });
  W.rokaG = G; W.rokaM = [frameM, doorM]; W.rokaAt = V3(x, 2.15, z + 0.1);
}
{
  const bvr0 = buildVaultRoom;
  buildVaultRoom = function () { const W = bvr0.apply(this, arguments); try { rokaVaultDoor(W); } catch (e) { console.warn('roka door', e); } return W; };
  const tg0 = Vault.targets;
  Vault.targets = function () {
    const t = tg0.apply(this, arguments), W = this.W;
    if (!t.roka && W && W.rokaG) t.roka = {
      id: 'roka', hold: false, label: 'Roka Farm',
      get role() { const r = Roka.st(); if (!r.on) return 'Tooru is waiting'; Roka.catchUp(); return `Bin: ${rkN(r.bin)} / ${rkN(Roka.cap(r.lv))} rokas`; },
      at: () => W.rokaAt.clone(),
      glow: on => { for (const m of W.rokaM) m.emissive.setRGB(on ? 0.1 : 0, on ? 0.12 : 0, on ? 0.05 : 0); },
      act: () => RokaFarm.fromVault()
    };
    return t;
  };
}

/* ---------------- what Tooru says (all original) ---------------- */
const TOORU = {
  hi: ["Oh. A visitor. I'm Tooru. I look after this orchard.", "These are Roka trees. Thorny things, but the fruit, rokas, is worth more than it looks.", "Nobody has worked these trees in a while. Want to run the farm? Talk to me when you're ready."],
  start: ['Good. Here comes your first worker.',
    'Workers walk out to a tree, pick whatever is ripe and carry it back to the bin.',
    'The bin keeps filling while you are here. Click it to claim the rokas inside.',
    'Want to make something better? Click on it. A worker for your crew, a tree for the trees, the bin, the farm board for more land, the lot by the gate for a packing house.',
    'Sell rokas to me for cash. The more you put into the farm, the more I pay for each one.',
    'When you are gone they keep working, but slowly. A night shift helps with that. Come back and empty the bin now and then.'],
  chat: ['Bigger trees, more fruit. Simple.', 'Mind the thorns.', 'Rokas keep. Sell whenever you like.', 'Better tools pay for themselves.', 'Every upgrade raises my price.', 'Sit for a while. Watch them work.', 'More land, more trees, more hands.'],
  sold: ['A fair trade.', 'Pleasure doing business.', 'These are good ones.', "I'll take them."],
  empty: 'The bin is empty. Give them a minute.',
  full: 'The bin is full. Your workers are standing around.',
  worker: ['Good crop today.', 'These thorns, I swear.', 'Back to it.', 'Could use a bigger basket.', 'Smells sweet out here.', 'Heavy branch, this one.']
};

/* =========================================================
   ROKA FARM mode
   ========================================================= */
const RokaFarm = {
  W: null, active: false, clock: 0, ray: new THREE.Raycaster(), hover: null, busy: false, ui: null, r: null, card: null,
  cam: { yaw: 0.28, pitch: 0.55, dist: 19, tgt: new THREE.Vector3(0, 0.8, -3) }, want: null, focus: null,
  workers: [], flies: [], pops: [], sparks: [], saveT: 0, uiT: 0, birdT: 3, going: false, leaving: false,
  HOME: new THREE.Vector3(0.4, 1.0, -2.8),

  fromVault() {
    if (this.active || this.going) return;
    this.going = true; Sfx.click();
    Sfx.noise({ type: 'lowpass', freq: 600, sweep: 200, gain: 0.3, dur: 0.6 }); Sfx.tone({ freq: 220, to: 140, type: 'triangle', gain: 0.05, dur: 0.5 });
    UI.fade(true, 380).then(() => { Vault.exit(); this.going = false; this.enter(); });
  },
  async enter() {
    if (this.active) return;
    Game.state = 'roka'; UI.closeMenu(); UI.dlg.hide();
    await UI.fade(true, 150);
    const W = buildRokaFarm();
    Game.setWorld(W, { fovValue: 50 });
    this.W = W; this.active = true; this.clock = 0; this.hover = null; this.busy = false; this.leaving = false; this.card = null; this._tg = null;
    this.workers = []; this.flies = []; this.pops = []; this.sparks = []; this.focus = null;
    this.cam = { yaw: 0.28, pitch: 0.55, dist: 19, tgt: this.HOME.clone() }; this.want = { yaw: 0.28, pitch: 0.55, dist: 19 };
    Game.mode = this; HUD.show({}); Sfx.ambience(null);
    const r = this.r = Roka.st(), away = Roka.catchUp();
    this.setTrees(true); this.buildHouse(false);
    if (r.on) for (let i = 0; i < Roka.workers(r.lv); i++) this.addWorker(false);
    this.buildUI(); this.refresh(); this.bindInput(); this.placeCam(0);
    await UI.fade(false, 600);
    if (!r.met) this.intro();
    else if (r.on && away >= 1) UI.toast(`While you were away the workers picked ${rkN(away)} rokas (at ${Math.round(Roka.afk(r.lv) * 100)}% speed).`, 'gold', 4200);
    else if (!r.on) this.bubble(this.W.tooru, 'Ready to start the farm?', 3);
  },
  exit() {
    if (!this.active) return;
    this.active = false; this.busy = false; this.card = null;
    this.unbindInput();
    if (this.ui) { for (const k in this.ui) { const e = this.ui[k]; if (e && e.remove) e.remove(); } this.ui = null; }
    for (const p of this.pops) { if (p.s.material.map) p.s.material.map.dispose(); p.s.material.dispose(); }
    this.pops = []; this.flies = []; this.sparks = []; this.workers = [];
    $('#hoverTag').hidden = true; R.renderer.domElement.style.cursor = 'default'; UI.dlg.hide();
    HUD.show(null);
    Save.write();
  },
  async leave() {
    if (this.leaving || !this.active || this.busy) return;
    this.leaving = true; Sfx.click();
    await UI.fade(true, 300);
    this.exit(); this.leaving = false;
    Vault.enter();
  },

  /* ---------- input: drag to turn, wheel to zoom, click to use ---------- */
  bindInput() {
    const el = R.renderer.domElement, s = this._in = { down: false, x: 0, y: 0, moved: 0 };
    s.pd = e => { if (e.button !== 0) return; s.down = true; s.x = e.clientX; s.y = e.clientY; s.moved = 0; };
    s.pm = e => {
      if (!s.down) return;
      const dx = e.clientX - s.x, dy = e.clientY - s.y; s.x = e.clientX; s.y = e.clientY; s.moved += Math.abs(dx) + Math.abs(dy);
      if (s.moved > 5) { this.want.yaw -= dx * 0.0055; this.want.pitch = clamp(this.want.pitch + dy * 0.004, 0.16, 1.25); el.style.cursor = 'grabbing'; }
    };
    s.pu = e => { if (!s.down) return; s.down = false; if (s.moved <= 5 && e.target === el) this.click(); el.style.cursor = this.hover ? 'pointer' : 'default'; };
    s.wh = e => { e.preventDefault(); this.want.dist = clamp(this.want.dist * (1 + Math.sign(e.deltaY) * 0.1), 7, 30); };
    el.addEventListener('pointerdown', s.pd); addEventListener('pointermove', s.pm); addEventListener('pointerup', s.pu); el.addEventListener('wheel', s.wh, { passive: false });
  },
  unbindInput() {
    const s = this._in; if (!s) return; const el = R.renderer.domElement;
    el.removeEventListener('pointerdown', s.pd); removeEventListener('pointermove', s.pm); removeEventListener('pointerup', s.pu); el.removeEventListener('wheel', s.wh);
    this._in = null;
  },
  placeCam(dt) {
    const c = this.cam, w = this.want, F = this.focus;
    if (dt > 0) {
      c.yaw = damp(c.yaw, w.yaw, 6, dt); c.pitch = damp(c.pitch, F ? F.pitch : w.pitch, 5, dt); c.dist = damp(c.dist, F ? F.dist : w.dist, 4, dt);
      const T = F ? F.at : this.HOME; c.tgt.x = damp(c.tgt.x, T.x, 3, dt); c.tgt.y = damp(c.tgt.y, T.y, 3, dt); c.tgt.z = damp(c.tgt.z, T.z, 3, dt);
    }
    const cp = Math.cos(c.pitch);
    R.camera.position.set(c.tgt.x + Math.sin(c.yaw) * cp * c.dist, c.tgt.y + Math.sin(c.pitch) * c.dist, c.tgt.z + Math.cos(c.yaw) * cp * c.dist);
    R.camera.lookAt(c.tgt);
  },
  focusOn(at, dist = 9, pitch = 0.42) { this.focus = at ? { at: at.clone(), dist, pitch } : null; },

  /* ---------- the HUD (left) and the upgrade card (only for what you clicked) ---------- */
  buildUI() {
    const ui = this.ui = {};
    ui.wallet = h('b', {}, '0'); ui.cash = h('span', {}, '');
    ui.startB = h('button', { class: 'btn gold', onclick: () => this.start() }, 'Start the farm');
    ui.binBar = h('i'); ui.binTxt = h('span');
    ui.hud = h('div', { id: 'rkHud', class: 'box' },
      h('div', { class: 'nm' }, 'Roka Farm'),
      h('div', { class: 'rkW' }, Icon.el('rkFruit', 22, '#ff5ea0'), ui.wallet, h('span', { class: 'u' }, 'rokas')),
      h('div', { class: 'rkC' }, Icon.el('rkCash', 16, '#8fe39a'), ui.cash),
      ui.binRow = h('div', { class: 'rkMini' }, h('div', { class: 'rkBar' }, ui.binBar), ui.binTxt),
      ui.startRow = h('div', { class: 'row' }, ui.startB),
      h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => this.leave() }, Icon.el('back', 15, 'currentColor', { stroke: 2.6, style: 'vertical-align:-0.2em;display:inline-block;margin-right:6px' }), 'Vault'),
        ui.how = h('button', { class: 'btn', onclick: () => this.basics() }, 'How it works')),
      h('div', { class: 'rkHint' }, 'Click anything to upgrade it · drag to look · scroll to zoom'));
    ui.card = h('div', { id: 'rkCard', class: 'box', hidden: true });
    ui.tag = h('div', { id: 'rkTag' }, Icon.el('rkFruit', 15, '#ff5ea0'), ui.tagN = h('span'));
    ui.bubble = h('div', { id: 'rkBubble', hidden: true });
    document.body.append(ui.hud, ui.card, ui.tag, ui.bubble);
  },
  /* open the card for one thing: 'crew', 'trees', 'bin', 'land', 'pack' or 'sell' */
  open(id) {
    if (!this.ui || !this.r.on) return;
    if (this.card === id) { this.flash(this.ui.card); return; }
    this.card = id; const ui = this.ui, c = ui.card, r = this.r;
    c.innerHTML = ''; c.hidden = false; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in');
    const G = ROKA_GRP[id], title = id === 'sell' ? "Tooru's stall" : G.title, icon = id === 'sell' ? 'rkCash' : G.icon;
    const blurb = id === 'sell' ? 'Tooru buys rokas for cash. Every upgrade you buy, and the packing house most of all, raises his price.' : G.blurb;
    c.append(h('div', { class: 'hd' }, h('div', { class: 'ic' }, Icon.el(icon, 22, 'currentColor')), h('div', { class: 't' }, title), h('button', { class: 'x', onclick: () => this.close(), title: 'Close' }, Icon.el('x', 16, 'currentColor', { stroke: 2.6 }))));
    c.append(h('div', { class: 'bl' }, blurb));
    const R2 = this.cardRefs = { rows: {} };
    if (id === 'bin') {
      R2.bar = h('i'); R2.n = h('b'); R2.sub = h('div', { class: 'rkSub' }); R2.afk = h('div', { class: 'rkSub' });
      R2.claim = h('button', { class: 'btn gold wide', onclick: () => this.claim() }, 'Claim');
      c.append(h('div', { class: 'rkBar big' }, R2.bar), h('div', { class: 'rkLine' }, R2.n, R2.rate = h('span')), R2.sub, R2.afk, R2.claim);
    }
    if (id === 'sell') {
      R2.price = h('b'); R2.out = h('div', { class: 'rkSub' });
      const sb = (label, f) => h('button', { class: 'btn', onclick: () => this.sell(f()) }, label);
      c.append(h('div', { class: 'rkPrice' }, R2.price, h('span', {}, 'a roka')), h('div', { class: 'rkSell' }, sb('Sell 50', () => 50), sb('Sell half', () => this.r.wallet / 2), sb('Sell all', () => this.r.wallet)), R2.out);
    }
    if (id === 'crew' || id === 'trees' || id === 'land') {
      R2.stat = h('div', { class: 'rkStat' }); c.append(R2.stat);
    }
    if (G) for (const k of G.keys) {
      const u = ROKA_UP[k], row = { pips: h('div', { class: 'pips' }), e: h('div', { class: 'e' }), b: h('button', { class: 'btn gold', onclick: () => this.buy(k) }) };
      for (let i = 0; i < u.max; i++) row.pips.append(h('i'));
      row.el = h('div', { class: 'rkUp' }, h('div', { class: 'ico' }, Icon.el(u.icon, 20, 'currentColor')), h('div', {}, h('div', { class: 'n' }, u.name), row.pips), row.b, row.e);
      R2.rows[k] = row; c.append(row.el);
    }
    Sfx.tone({ freq: 660, to: 880, type: 'triangle', gain: 0.03, dur: 0.08 });
    this.refresh(true);
  },
  close() { if (!this.ui || !this.card) return; this.card = null; this.ui.card.hidden = true; this.focusOn(null); },
  refresh(all) {
    const ui = this.ui, r = this.r; if (!ui) return;
    const L = r.lv, cap = Roka.cap(L), rate = Roka.rate(L), price = Roka.price(L);
    ui.wallet.textContent = rkN(r.wallet); ui.cash.textContent = fmtMoney(Save.data.money);
    ui.startRow.hidden = r.on || !r.met; ui.startB.disabled = this.busy; ui.how.hidden = !r.taught; ui.binRow.hidden = !r.on;
    const k = clamp(r.bin / cap, 0, 1), full = r.bin >= cap - 0.01;
    ui.binBar.style.width = (k * 100).toFixed(1) + '%'; ui.binRow.classList.toggle('full', full); ui.binTxt.textContent = full ? 'Bin full' : `Bin ${rkN(r.bin)} / ${rkN(cap)}`;
    ui.tagN.textContent = full ? `FULL · ${rkN(r.bin)}` : `${rkN(r.bin)} / ${rkN(cap)}`; ui.tag.classList.toggle('full', full); ui.tag.hidden = !r.on;
    const C = this.cardRefs; if (!this.card || !C) return;
    if (C.bar) {
      C.bar.style.width = (k * 100).toFixed(1) + '%'; C.bar.parentNode.classList.toggle('full', full);
      C.n.textContent = `${rkN(r.bin)} / ${rkN(cap)}`; C.rate.textContent = `+${rkAmt(rate)} a minute`;
      C.sub.textContent = full ? 'Full. Your workers are waiting for you to empty it.' : `Full in ${rkTime((cap - r.bin) / rate)} while you're here`;
      C.afk.textContent = `While you're away: ${Math.round(Roka.afk(L) * 100)}% speed, ${rkAmt(rate * Roka.afk(L))} a minute`;
      C.claim.textContent = r.bin >= 1 ? `Claim ${rkN(r.bin)} rokas` : 'Nothing to claim yet'; C.claim.disabled = r.bin < 1 || this.busy;
    }
    if (C.price) { C.price.textContent = '$' + price.toFixed(2); C.out.textContent = r.wallet >= 1 ? `All of yours: ${fmtMoney(Math.floor(r.wallet * price))}` : 'Claim some rokas from the bin first.'; }
    if (C.stat) {
      if (this.card === 'crew') C.stat.textContent = `${Roka.workers(L)} of ${Roka.plots(L)} workers · ${rkAmt(Roka.perTrip(L))} rokas a trip · a trip every ${Roka.trip(L).toFixed(1)} s`;
      if (this.card === 'trees') C.stat.textContent = `${ROKA_TREE[L.trees]} · ${5 + 2 * L.trees} rokas a tree · soil +${L.soil * 15}%`;
      if (this.card === 'land') C.stat.textContent = `${Roka.plots(L)} of 12 plots planted · room for ${Roka.plots(L)} workers`;
    }
    for (const key in C.rows) {
      const u = ROKA_UP[key], row = C.rows[key], lv = L[key], max = lv >= u.max, c = max ? 0 : Roka.cost(key, lv), blk = max ? '' : Roka.blocked(key, L);
      if (all || row._lv !== lv) { row._lv = lv; [...row.pips.children].forEach((p, i) => p.classList.toggle('on', i < lv)); row.e.textContent = this.upText(key, L); }
      row.b.textContent = max ? 'Max' : blk ? blk : `Buy · ${rkN(c)}`; row.b.disabled = max || !!blk || r.wallet < c || this.busy;
      row.b.classList.toggle('blk', !!blk);
    }
  },
  upText(k, L) {
    const n = Object.assign({}, L, { [k]: L[k] + 1 }), max = L[k] >= ROKA_UP[k].max, arrow = (a, b) => max ? a : `${a}  >  ${b}`;
    switch (k) {
      case 'work': return arrow(`${Roka.workers(L)} worker${Roka.workers(L) > 1 ? 's' : ''}`, `${Roka.workers(n)}`);
      case 'speed': return arrow(`A trip takes ${Roka.trip(L).toFixed(1)} s`, `${Roka.trip(n).toFixed(1)} s`);
      case 'tools': return arrow(ROKA_TOOLS[L.tools], ROKA_TOOLS[n.tools] || '') + ` · ${rkAmt(ROKA_YIELD[L.tools])}x a trip`;
      case 'basket': return arrow(`Carry +${L.basket * 25}%`, `+${n.basket * 25}%`);
      case 'trees': return arrow(ROKA_TREE[L.trees], ROKA_TREE[n.trees] || '') + ` · ${rkAmt(ROKA_TREE_MUL[L.trees])}x fruit`;
      case 'soil': return arrow(`Fruit +${L.soil * 15}%, grows back faster`, `+${n.soil * 15}%`);
      case 'bin': return arrow(`Holds ${rkAmt(Roka.hours(L))} hours of picking`, `${rkAmt(Roka.hours(n))} hours`);
      case 'afk': return arrow(`Away: ${Math.round(ROKA_AFK[L.afk] * 100)}% speed`, `${Math.round((ROKA_AFK[n.afk] || 0) * 100)}%`);
      case 'land': return arrow(`${Roka.plots(L)} plots`, `${Roka.plots(n)} plots`);
      case 'pack': return arrow(ROKA_PACK[L.pack], ROKA_PACK[n.pack] || '') + ` · +${L.pack * 12}% price`;
    }
    return '';
  },
  flash(el) { if (!el) return; el.classList.remove('rkFlash'); void el.offsetWidth; el.classList.add('rkFlash'); },
  bubble(who, text, dur = 2.6) {
    if (!this.ui) return;
    const b = this.ui.bubble; b.textContent = text; b.hidden = false; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    this.bubbleWho = who; this.bubbleEnd = this.clock + dur;
    for (let i = 0; i < Math.min(4, 1 + (text.length / 16 | 0)); i++) Sfx.tone({ freq: who === this.W.tooru ? rand(230, 300) : rand(300, 420), type: 'triangle', gain: 0.04, dur: 0.06, delay: i * 0.085 });
  },

  /* ---------- talking to Tooru ---------- */
  async say(lines) { for (const l of lines) { if (!this.active) return; await UI.dlg.say('Tooru', l, { pitch: 300, cps: 42 }); } UI.dlg.hide(); },
  async intro() {
    const r = this.r; this.busy = true; this.close(); this.refresh();
    this.focusOn(this.W.tooru.root.position.clone().add(V3(0, 1.3, 0)), 6.5, 0.3);
    await this.say(TOORU.hi);
    r.met = true; Save.write();
    this.busy = false; this.focusOn(null); this.refresh();
    if (this.ui) this.flash(this.ui.hud);
  },
  async start() {
    const r = this.r; if (r.on || this.busy || !r.met) return;
    r.on = true; r.last = Date.now(); r.bin = Math.max(r.bin, 15); Save.write(); Sfx.buy();
    this.busy = true; this.close(); this.refresh();
    this.addWorker(true);
    this.focusOn(ROKA_GATE.clone().add(V3(3, 1, 0)), 9, 0.4);
    await this.say([TOORU.start[0]]);
    this.focusOn(this.W.trees[0].pos.clone().add(V3(0, 2, 0)), 9, 0.36);
    await this.say([TOORU.start[1]]);
    this.focusOn(ROKA_BIN.clone().add(V3(0, 0.8, 0)), 7, 0.5); this.glowT = 4;
    await this.say([TOORU.start[2]]);
    this.focusOn(null);
    await this.say([TOORU.start[3]]);
    this.focusOn(this.W.tooru.root.position.clone().add(V3(0, 1.3, 0)), 7, 0.32);
    await this.say([TOORU.start[4], TOORU.start[5]]);
    this.focusOn(null);
    r.taught = true; Save.write();
    this.busy = false; this.refresh();
  },
  async basics() { if (this.busy) return; this.busy = true; this.close(); this.refresh(); await this.say(TOORU.start.slice(1)); this.busy = false; this.refresh(); },
  talk() {
    const r = this.r;
    if (!r.met) { this.intro(); return; }
    if (!r.on) { this.start(); return; }
    this.bubble(this.W.tooru, r.bin >= Roka.cap(r.lv) - 0.01 ? TOORU.full : pick(TOORU.chat), 3);
    this.open('sell');
  },

  /* ---------- the economy ---------- */
  claim() {
    const r = this.r, n = Math.floor(r.bin);
    if (this.busy && r.taught) return;
    if (n < 1) { this.bubble(this.W.tooru, TOORU.empty); Sfx.deny(); return; }
    r.bin -= n; r.wallet += n; r.last = Date.now(); Save.write(); Sfx.cash();
    const from = ROKA_BIN.clone().add(V3(0, 0.8, 0));
    for (let i = 0; i < Math.min(14, 3 + n / 20 | 0); i++) this.spark(from.clone().add(V3(rand(-0.6, 0.6), rand(0, 0.4), rand(-0.4, 0.4))), '#ff7ab0', 0.5, V3(rand(-1, 1), rand(2, 4), rand(-1, 1)));
    this.pop(`+${rkN(n)}`, from.clone().add(V3(0, 0.8, 0)), '#ffd0e6', 0.7);
    if (this.ui) { const b = this.ui.wallet; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    for (const w of this.workers) if (w.s === 'wait') w.t = 99;
    this.refresh();
  },
  buy(k) {
    const r = this.r, u = ROKA_UP[k], lv = r.lv[k]; if (this.busy || lv >= u.max) return;
    const c = Roka.cost(k, lv), blk = Roka.blocked(k, r.lv);
    if (blk) { Sfx.deny(); UI.toast(`${blk}: click the farm board to buy more land.`, '', 2400); return; }
    if (r.wallet < c) { Sfx.deny(); UI.toast(`You need ${rkN(c - r.wallet)} more rokas for that.`, '', 2200); return; }
    Roka.catchUp();
    r.wallet -= c; r.spent += c; r.lv[k]++; r.last = Date.now(); Save.write(); Sfx.buy();
    const all = () => this.workers.forEach(w => this.spark(w.hum.root.position.clone().add(V3(0, 1, 0)), '#9ff0ff', 0.6, V3(0, 2.5, 0)));
    switch (k) {
      case 'work': this.addWorker(true); UI.toast('A new worker is on the way.', 'gold', 2200); break;
      case 'speed': all(); UI.toast('Everyone works faster now.', 'gold', 2200); break;
      case 'tools': for (const w of this.workers) { this.giveTool(w); this.spark(w.hum.j.handR.getWorldPosition(V3()), '#ffe08a', 0.7, V3(0, 2, 0)); } UI.toast(`New tools: ${ROKA_TOOLS[r.lv.tools]}.`, 'gold', 2200); break;
      case 'basket': all(); UI.toast('Bigger baskets: more rokas every trip.', 'gold', 2200); break;
      case 'trees': this.setTrees(false); UI.toast(`The trees grew: ${ROKA_TREE[r.lv.trees]}.`, 'gold', 2200); break;
      case 'soil': for (const T of this.W.trees) if (T.root.visible) for (let i = 0; i < 6; i++) this.spark(T.pos.clone().add(V3(rand(-1.2, 1.2), 0.1, rand(-1.2, 1.2))), '#9be36b', 0.4, V3(0, rand(1, 2), 0), 1); UI.toast('Rich soil: more fruit, and it grows back faster.', 'gold', 2400); break;
      case 'bin': this.glowT = 2; UI.toast(`The bin now holds ${rkAmt(Roka.hours(r.lv))} hours of picking.`, 'gold', 2400); break;
      case 'afk': UI.toast(`Night shift: ${Math.round(Roka.afk(r.lv) * 100)}% speed while you're away.`, 'gold', 2400); break;
      case 'land': this.setTrees(false); this.focusOn(this.W.trees[Roka.plots(r.lv) - 1].pos.clone().add(V3(0, 1.5, 0)), 12, 0.6); setTimeout(() => this.active && this.card === 'land' && this.focusOn(null), 2200); UI.toast('Two new trees planted. Hire workers to pick them.', 'gold', 2600); break;
      case 'pack': this.buildHouse(true); UI.toast(`${ROKA_PACK[r.lv.pack]}. Tooru pays ${Math.round(12 * r.lv.pack)}% more.`, 'gold', 2600); break;
    }
    this._tg = null;
    this.refresh(true);
  },
  sell(n) {
    const r = this.r; if (this.busy) return;
    const price = Roka.price(r.lv); n = Math.floor(Math.min(n, r.wallet));
    const cash = Math.floor(n * price);
    if (cash < 1) { Sfx.deny(); this.bubble(this.W.tooru, r.wallet < 1 ? 'You have no rokas to sell. Claim the bin first.' : `That's not even a dollar. Bring me at least ${Math.ceil(1 / price)}.`, 3); return; }
    r.wallet -= n; r.sold += n; r.cash += cash; Save.data.money += cash; Save.write(); Sfx.cash();
    this.bubble(this.W.tooru, `${pick(TOORU.sold)} ${fmtMoney(cash)} for ${rkN(n)}.`, 3);
    this.pop(`+${fmtMoney(cash)}`, this.W.tooru.root.position.clone().add(V3(0, 2.3, 0)), '#8fe39a', 0.6);
    this.refresh();
  },

  /* ---------- trees, plots and the packing house ---------- */
  setTrees(snap) {
    const L = this.r.lv, n = 5 + 2 * L.trees, sc = ROKA_TREE_SCALE[L.trees], plots = Roka.plots(L);
    for (const T of this.W.trees) {
      const open = T.i < plots, was = T.root.visible && !snap;
      T.root.visible = open; T.lockG.visible = !open;
      T.want = sc;
      if (snap || !open) { T.root.scale.setScalar(sc); T.sc = sc; T.growT = null; }
      else { T.sc0 = was ? (T.sc || sc) : 0.05; T.growT = 0; for (let i = 0; i < 8; i++) this.leafBurst(T); }
      T.fruits.forEach((f, i) => { const on = i < n; if (on && !f.on) f.grow = snap ? 1 : 0; f.on = on; });
    }
  },
  buildHouse(fx) {
    const G = this.W.houseG, lv = this.r.lv.pack;
    for (const c of [...G.children]) { G.remove(c); c.traverse(o => { if (o.geometry && o.geometry !== this.W.M.fruitGeo) o.geometry.dispose(); }); }
    const hm = rkHouse(this.W.M, lv); G.add(hm); G.userData.h = hm;
    G.traverse(o => { o.userData.rkT = 'house'; });
    if (fx) { hm.scale.set(1, 0.05, 1); this.houseT = 0; for (let i = 0; i < 16; i++) this.spark(ROKA_HOUSE.clone().add(V3(rand(-1.5, 1.5), rand(0.2, 2), rand(-1, 1))), '#ffe08a', 0.6, V3(rand(-1, 1), rand(1, 3), rand(-1, 1)), 0.9); Sfx.noise({ type: 'lowpass', freq: 400, gain: 0.3, dur: 0.5 }); }
  },
  ripe(T) { let n = 0; for (const f of T.fruits) if (f.on && f.grow >= 1) n++; return n; },
  treeUpdate(T, dt) {
    if (!T.root.visible) return;
    const t = this.clock;
    if (T.growT != null) { T.growT += dt; const k = clamp(T.growT / 1.2, 0, 1), e = 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); T.sc = lerp(T.sc0, T.want, e); T.root.scale.setScalar(T.sc); if (k >= 1) T.growT = null; }
    T.canopy.rotation.z = Math.sin(t * 0.9 + T.phase) * 0.012; T.canopy.rotation.x = Math.sin(t * 0.7 + T.phase * 1.7) * 0.01;
    const regrow = (1 + 0.25 * this.r.lv.soil) / Math.max(4, Roka.trip(this.r.lv) * 0.45);
    for (const f of T.fruits) {
      if (!f.on) { f.g.visible = false; continue; }
      if (f.grow < 1) f.grow = Math.min(1, f.grow + dt * regrow);
      f.g.visible = f.grow > 0.02;
      const k = f.grow, e = k < 1 ? 0.3 + 0.7 * k : 1 + Math.sin(t * 2.4 + f.g.id) * 0.03;
      f.g.scale.setScalar(e); f.g.rotation.z = Math.sin(t * 1.3 + f.g.id) * 0.08;
    }
  },
  leafBurst(T) {
    const L = this.W.leaves.find(l => l.t > 3); if (!L) return;
    const p = T.pos.clone().add(V3(0, (T.H || 3.6) * 0.75 * (T.sc || 1), 0)); L.m.position.copy(p).add(V3(rand(-1.2, 1.2), rand(-0.4, 0.4), rand(-1.2, 1.2)));
    L.v.set(rand(-0.5, 0.5), rand(0.3, 1.4), rand(-0.5, 0.5)); L.spin.set(rand(-3, 3), rand(-3, 3), rand(-3, 3)); L.t = 0;
  },

  /* ---------- workers ---------- */
  addWorker(walkIn) {
    const i = this.workers.length, w = rkWorker(i, this.W.M);
    this.W.scene.add(w.hum.root);
    this.giveTool(w);
    const spot = this.binSpot(w);
    if (walkIn) { w.pos.copy(ROKA_GATE).add(V3(0.4, 0, 0)); w.s = 'enter'; w.from.copy(w.pos); w.to.copy(spot); w.dur = w.pos.distanceTo(spot) / 2.0; }
    else {
      // already at work when you walk in: spread out over the trip
      w.pos.copy(spot); w.s = 'idle'; w.t = 0; w.delay = i * Roka.trip(this.r.lv) / Math.max(1, Roka.workers(this.r.lv)) * 0.5;
    }
    w.hum.root.position.copy(w.pos);
    w.hum.root.traverse(o => { o.userData.rk = 'worker'; o.userData.rkw = w; });
    this.workers.push(w);
    return w;
  },
  giveTool(w) {
    const lv = this.r.lv.tools; if (w.toolLv === lv) return;
    if (w.tool) { w.tool.parent && w.tool.parent.remove(w.tool); }
    w.tool = rkTool(lv, this.W.M); w.hum.j.handR.add(w.tool); w.tool.position.set(0, -0.06, 0.02); w.toolLv = lv;
    w.tool.traverse(o => { o.userData.rk = 'worker'; o.userData.rkw = w; });
  },
  binSpot(w) { const n = Math.max(1, Roka.workers(this.r.lv)); return V3(ROKA_BIN.x + (w.i - (n - 1) / 2) * 0.6, 0, ROKA_BIN.z - 0.95); },
  standSpot(T) { const d = V3(ROKA_BIN.x - T.pos.x, 0, ROKA_BIN.z - T.pos.z).normalize(); return T.pos.clone().addScaledVector(d, 0.62 + T.sc * 0.38); },
  pickTree(w) {
    let best = null, bs = -1e9;
    for (const T of this.W.trees) { if (!T.root.visible || (T.busy && T.busy !== w)) continue; const s = this.ripe(T) * 2 - T.pos.distanceTo(w.pos) * 0.15 + Math.random() * 0.5; if (s > bs) { bs = s; best = T; } }
    return best;
  },
  face(w, at, dt, k = 10) { const want = Math.atan2(at.x - w.pos.x, at.z - w.pos.z); let d = want - w.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); w.yaw += d * Math.min(1, dt * k); },
  workerUpdate(w, dt) {
    const L = this.r.lv, T = Roka.trip(L), pickT = T * 0.3, dropT = 0.9, walkT = Math.max(1.2, (T - pickT - dropT) / 2), H = w.hum, j = H.j;
    const cap = Roka.cap(L), full = this.r.bin >= cap - 0.01;
    w.t += dt; H.resetPose();
    let moving = 0;
    const walk = () => { const k = clamp(w.t / w.dur, 0, 1); const prev = w.pos.clone(); w.pos.lerpVectors(w.from, w.to, smooth(k)); const sp = prev.distanceTo(w.pos) / Math.max(dt, 1e-4); moving = sp; this.face(w, w.to, dt); return k >= 1; };
    switch (w.s) {
      case 'enter': if (walk()) { w.s = 'idle'; w.t = 0; } break;
      case 'idle': {
        this.face(w, ROKA_BIN, dt, 4);
        if (full || (w.delay > 0 && (w.delay -= dt) > 0)) { this.restPose(w); break; }
        const tr = this.pickTree(w); if (!tr) { this.restPose(w); break; }
        tr.busy = w; w.tree = tr; w.from.copy(w.pos); w.to.copy(this.standSpot(tr)); w.dur = walkT; w.s = 'out'; w.t = 0;
        break;
      }
      case 'out': if (walk()) { w.s = 'pick'; w.t = 0; const n = clamp(2 + L.tools, 1, 5); w.picks = []; for (let i = 0; i < n; i++) w.picks.push(pickT * (i + 0.6) / (n + 0.4)); } break;
      case 'pick': {
        this.face(w, w.tree.pos, dt, 6);
        this.pickPose(w, L.tools);
        while (w.picks.length && w.t >= w.picks[0]) { w.picks.shift(); this.pluck(w); }
        if (w.t >= pickT) { w.tree.busy = null; w.from.copy(w.pos); w.to.copy(this.binSpot(w)); w.dur = walkT; w.s = 'back'; w.t = 0; }
        break;
      }
      case 'back': if (walk()) { w.s = full ? 'wait' : 'drop'; w.t = 0; } break;
      case 'wait': {
        this.face(w, ROKA_BIN, dt, 6); this.carryPose(w);
        if (!full) { w.s = 'drop'; w.t = 0; }
        else if (!w.said || this.clock - w.said > 14) { w.said = this.clock; this.bubble(H, "Bin's full!", 1.8); }
        break;
      }
      case 'drop': {
        this.face(w, ROKA_BIN, dt, 8);
        const k = clamp(w.t / dropT, 0, 1), tip = Math.sin(Math.min(1, k * 1.6) * Math.PI);
        j.shL.rotation.set(-0.6 - tip * 1.1, 0, 0.25); j.elL.rotation.set(-0.5 + tip * 0.3, 0, 0); j.handL.rotation.set(0, 0, -tip * 1.2); j.spine.rotation.x = tip * 0.25;
        if (!w.dropped && k > 0.4) { w.dropped = true; this.tipBasket(w); }
        if (k >= 1) { w.dropped = false; this.deliver(w); w.s = 'idle'; w.t = 0; w.delay = 0; }
        break;
      }
    }
    if (moving > 0.05) {
      w.ph += dt * (3.2 + moving * 2.6);
      H.walk(w.ph, clamp(0.55 + moving * 0.25, 0.55, 1.15));
      if (w.carry > 0) j.shL.rotation.x = Math.min(j.shL.rotation.x, -0.15);
      if (L.speed >= 3 && Math.random() < dt * moving * 1.2) this.spark(w.pos.clone().add(V3(0, 0.08, 0)), '#e8d6b0', 0.35, V3(rand(-0.3, 0.3), 0.4, rand(-0.3, 0.3)), 0.5);
    }
    H.root.position.copy(w.pos); H.root.rotation.y = w.yaw;
    for (let i = 0; i < w.inBasket.length; i++) w.inBasket[i].visible = i < w.carry;
    if (w.tool && w.tool.userData.glint) w.tool.userData.glint.material.opacity = 0.5 + Math.sin(this.clock * 6 + w.i) * 0.4;
  },
  restPose(w) { const j = w.hum.j; j.shR.rotation.set(-0.3, 0, -0.55); j.elR.rotation.set(-1.9, 0.4, 0); j.head.rotation.y = Math.sin(this.clock * 0.6 + w.i) * 0.4; w.hum.breathe(this.clock, 1.4); },
  carryPose(w) { const j = w.hum.j; j.shL.rotation.set(-0.35, 0, 0.18); j.elL.rotation.set(-0.6, 0, 0); w.hum.breathe(this.clock, 1.2); },
  pickPose(w, tl) {
    const j = w.hum.j, t = w.t, s = Math.sin(t * 7);
    j.head.rotation.x = -0.45; j.neck.rotation.x = -0.15; j.shL.rotation.set(-0.25, 0, 0.12);
    if (tl === 2) { j.shR.rotation.set(-2.15 + s * 0.08, 0, -0.08); j.elR.rotation.set(-0.45, 0, 0); j.shL.rotation.set(-1.85 + s * 0.06, 0, 0.3); j.elL.rotation.set(-0.95, 0, 0); }
    else if (tl === 4) { const p = Math.sin(t * 4.5); j.shR.rotation.set(-1.95 + p * 0.3, 0, -0.05); j.elR.rotation.set(-0.5, 0, 0); j.spine.rotation.x = -0.12 + p * 0.06; }
    else if (tl === 3) { const p = Math.sin(t * 6); j.shR.rotation.set(-2.5 + p * 0.45, 0, -0.35); j.elR.rotation.set(-0.7 + p * 0.3, 0, 0); }
    else { j.shR.rotation.set(-2.75 + s * 0.12, 0, -0.18); j.elR.rotation.set(-0.25 + (tl ? Math.max(0, Math.sin(t * 16)) * 0.25 : 0), 0, 0); j.handR.rotation.set(0, 0, tl ? Math.sin(t * 16) * 0.2 : 0); }
    w.hum.breathe(this.clock, 1);
  },
  /* one roka comes off the tree and drops into the basket */
  pluck(w) {
    const T = w.tree; const f = T.fruits.find(f => f.on && f.grow >= 1) || T.fruits.find(f => f.on && f.grow > 0.6);
    if (!f) return;
    const at = f.m.getWorldPosition(V3()); f.grow = 0; f.g.visible = false;
    this.spark(at, '#ffd08a', 0.35, V3(rand(-0.5, 0.5), rand(0.5, 1.2), rand(-0.5, 0.5)));
    Sfx.tone({ freq: rand(620, 760), to: rand(900, 1100), type: 'sine', gain: 0.025, dur: 0.07 });
    this.fly(at, () => w.basket.getWorldPosition(V3()).add(V3(0, -0.06, 0)), 0.38, 0.35, () => { w.carry = Math.min(5, w.carry + 1); });
    if (Math.random() < 0.3) this.leafBurst(T);
  },
  tipBasket(w) {
    const n = Math.max(1, w.carry), from = w.basket.getWorldPosition(V3());
    for (let i = 0; i < n; i++) this.fly(from, () => ROKA_BIN.clone().add(V3(rand(-0.5, 0.5), 0.5, rand(-0.3, 0.3))), 0.4 + i * 0.05, 0.6, null);
    w.carry = 0;
    Sfx.noise({ type: 'bandpass', freq: 900, q: 1.2, gain: 0.08, dur: 0.18 });
  },
  deliver(w) {
    const r = this.r, cap = Roka.cap(r.lv), y = Roka.perTrip(r.lv);
    const add = Math.max(0, Math.min(cap - r.bin, y)); if (add <= 0) return;
    r.bin += add; r.picked += add; r.last = Date.now(); this.dirty = true;
    this.pop(`+${rkAmt(add)}`, ROKA_BIN.clone().add(V3(rand(-0.4, 0.4), 1.4, 0)), '#ffd08a', 0.42);
    Sfx.tone({ freq: 520, to: 780, type: 'triangle', gain: 0.03, dur: 0.1 });
  },

  /* ---------- little effects ---------- */
  fly(a, bFn, dur, arc, onDone) {
    const m = new THREE.Mesh(this.W.M.fruitGeo, this.W.M.fruit); m.position.copy(a); m.scale.setScalar(0.85); this.W.scene.add(m);
    this.flies.push({ m, a: a.clone(), bFn, t: 0, dur, arc, onDone });
  },
  pop(text, at, color, hgt) {
    const s = makeSprite(text, { size: 64, color, stroke: '#3a1a08', height: hgt, depthTest: false, renderOrder: 30 });
    s.position.copy(at); this.W.scene.add(s); this.pops.push({ s, t: 0, y0: at.y });
  },
  spark(at, color, size, vel, life = 0.7) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.W.M.glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.copy(at); s.scale.setScalar(size); this.W.scene.add(s);
    this.sparks.push({ s, v: vel.clone(), t: 0, life, size });
  },
  fxUpdate(dt) {
    for (let i = this.flies.length - 1; i >= 0; i--) {
      const f = this.flies[i]; f.t += dt; const k = clamp(f.t / f.dur, 0, 1), b = f.bFn();
      f.m.position.lerpVectors(f.a, b, k); f.m.position.y += Math.sin(k * Math.PI) * f.arc; f.m.rotation.x += dt * 9;
      if (k >= 1) { f.m.parent && f.m.parent.remove(f.m); this.flies.splice(i, 1); if (f.onDone) f.onDone(); }
    }
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i]; p.t += dt; p.s.position.y = p.y0 + p.t * 0.9; p.s.material.opacity = 1 - smooth(clamp((p.t - 0.7) / 0.6, 0, 1));
      if (p.t > 1.3) { p.s.parent && p.s.parent.remove(p.s); p.s.material.map.dispose(); p.s.material.dispose(); this.pops.splice(i, 1); }
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i]; s.t += dt; s.v.y -= 3 * dt; s.s.position.addScaledVector(s.v, dt);
      const k = s.t / s.life; s.s.material.opacity = 1 - k; s.s.scale.setScalar(s.size * (1 - k * 0.5));
      if (k >= 1) { s.s.parent && s.s.parent.remove(s.s); s.s.material.dispose(); this.sparks.splice(i, 1); }
    }
    // fireflies drift; leaves fall
    const F = this.W.flies, t = this.clock;
    F.base.forEach(([x, y, z, ph], i) => { F.pos[i * 3] = x + Math.sin(t * 0.4 + ph) * 0.8; F.pos[i * 3 + 1] = y + Math.sin(t * 0.9 + ph * 2) * 0.35; F.pos[i * 3 + 2] = z + Math.cos(t * 0.35 + ph) * 0.8; });
    F.pts.geometry.attributes.position.needsUpdate = true; F.pts.material.opacity = 0.55 + Math.sin(t * 3) * 0.25;
    for (const L of this.W.leaves) {
      if (L.t > 3) continue; L.t += dt;
      L.v.y = Math.max(-0.6, L.v.y - 1.6 * dt); L.v.x += Math.sin(t * 2 + L.m.id) * dt * 0.6;
      L.m.position.addScaledVector(L.v, dt); L.m.rotation.x += L.spin.x * dt; L.m.rotation.y += L.spin.y * dt;
      if (L.m.position.y < 0.03) { L.m.position.y = 0.03; L.v.set(0, 0, 0); L.spin.set(0, 0, 0); }
      if (L.t > 3) L.m.position.y = -5;
    }
    if (Math.random() < dt * 0.6) { const T = pick(this.W.trees.filter(t => t.root.visible)); if (T) this.leafBurst(T); }
  },

  /* ---------- hover and click: every thing you can upgrade opens its own card ---------- */
  targets() {
    const W = this.W, r = this.r, tip = s => r.on ? s : 'Start the farm first';
    return {
      tooru: { obj: W.tooru.root, label: 'Tooru', role: () => !r.met ? 'Say hello' : !r.on ? 'Start the farm' : 'Talk · sell rokas', at: () => W.tooru.j.head.getWorldPosition(V3()).add(V3(0, 0.55, 0)), glow: on => W.tooru.glow(on ? 0.06 : 0, on ? 0.04 : 0, on ? 0.08 : 0), act: () => this.talk() },
      bin: { obj: W.binG, label: 'Roka bin', role: () => r.on ? `${rkN(r.bin)} / ${rkN(Roka.cap(r.lv))} · claim and upgrade` : 'Empty for now', at: () => ROKA_BIN.clone().add(V3(0, 2.7, 0)), mats: W.binMats, act: () => { if (!r.on) return this.talk(); if (r.bin >= 1) this.claim(); this.open('bin'); } },
      board: { obj: W.boardG, label: 'Farm board', role: () => tip(`${Roka.plots(r.lv)} of 12 plots · buy more land`), at: () => W.boardG.position.clone().add(V3(0, 2.3, 0)), mats: W.boardMats, act: () => r.on ? this.open('land') : this.talk() },
      stall: { obj: W.stallG, label: "Tooru's stall", role: () => `$${Roka.price(r.lv).toFixed(2)} a roka`, at: () => W.stallG.position.clone().add(V3(0, 2.5, 0)), mats: W.stallMats, act: () => this.talk() },
      house: { obj: W.houseG, label: 'Packing house', role: () => tip(`${ROKA_PACK[r.lv.pack]} · +${r.lv.pack * 12}% price`), at: () => ROKA_HOUSE.clone().add(V3(0, 2.4 + (r.lv.pack >= 3 ? 2.2 : 0), 0)), glow: on => W.houseG.traverse(o => { if (o.isMesh && o.material.emissive && o.material !== W.M.glass && !o.material.emissiveMap) o.material.emissive.setRGB(on ? 0.1 : 0, on ? 0.07 : 0, on ? 0.03 : 0); }), act: () => r.on ? this.open('pack') : this.talk() },
      gate: { obj: W.gateG, label: 'Vault', role: () => "Back to Darby's room", at: () => ROKA_GATE.clone().add(V3(-0.8, 3.3, 0)), mats: [W.gateM], act: () => this.leave() }
    };
  },
  hoverUpdate() {
    const tag = $('#hoverTag'), r = this.r, tip = s => r.on ? s : 'Start the farm first';
    if (this.busy || UI.dlg.visible || (this._in && this._in.down && this._in.moved > 5)) { this.setHover(null); return; }
    const ndc = new THREE.Vector2((Input.mouse.x / innerWidth) * 2 - 1, -(Input.mouse.y / innerHeight) * 2 + 1);
    this.ray.setFromCamera(ndc, R.camera);
    const tg = this._tg || (this._tg = this.targets());
    const trees = this.W.trees.filter(T => T.root.visible), locks = this.W.trees.filter(T => T.lockG.visible);
    const objs = [tg.tooru.obj, tg.bin.obj, tg.board.obj, tg.stall.obj, tg.gate.obj, tg.house.obj, ...trees.map(T => T.root), ...locks.map(T => T.lockG), ...this.workers.map(w => w.hum.root)];
    const hit = this.ray.intersectObjects(objs, true)[0];
    let n = null;
    if (hit) {
      let o = hit.object; while (o && !o.userData.rkT) o = o.parent;
      const id = o ? o.userData.rkT : null;
      const isIn = root => { let p = hit.object; while (p) { if (p === root) return true; p = p.parent; } return false; };
      if (id && tg[id]) n = tg[id];
      else if (hit.object.userData.rkw) { const w = hit.object.userData.rkw; n = { key: 'w' + w.i, label: 'Worker', role: () => `${{ idle: 'resting', enter: 'arriving', out: 'heading out', pick: 'picking', back: 'bringing rokas', drop: 'emptying the basket', wait: 'waiting for room' }[w.s]} · crew upgrades`, at: () => w.hum.j.head.getWorldPosition(V3()).add(V3(0, 0.55, 0)), glow: on => w.hum.glow(on ? 0.06 : 0, on ? 0.05 : 0, 0), act: () => { this.bubble(w.hum, pick(TOORU.worker), 2); this.open('crew'); } }; }
      else {
        const T = trees.find(T => isIn(T.root)), Lk = !T && locks.find(T => isIn(T.lockG));
        if (T) n = { key: 't' + T.i, label: 'Roka tree', role: () => `${this.ripe(T)} ripe · ${ROKA_TREE[this.r.lv.trees]} · tree upgrades`, at: () => T.pos.clone().add(V3(0, (T.H + 0.6) * T.sc, 0)), glow: () => { }, act: () => { this.leafBurst(T); this.leafBurst(T); this.open('trees'); } };
        else if (Lk) n = { key: 'l' + Lk.i, label: 'For sale', role: () => tip('Buy more land to plant here'), at: () => Lk.pos.clone().add(V3(0, 1.6, 1.3)), glow: () => { }, act: () => r.on ? this.open('land') : this.talk() };
      }
    }
    this.setHover(n);
    if (n) {
      const s = this.screen(n.at()); $('.r', tag).textContent = n.role();
      tag.style.left = clamp(s.x, (tag.offsetWidth || 160) / 2 + 10, innerWidth - (tag.offsetWidth || 160) / 2 - 10) + 'px'; tag.style.top = clamp(s.y, 80, innerHeight - 10) + 'px';
    }
  },
  setHover(n) {
    const key = n ? (n.key || n.label) : null; if ((this.hover && (this.hover.key || this.hover.label)) === key) { if (n) this.hover = n; return; }
    if (this.hover) this.glowOf(this.hover, false);
    this.hover = n;
    R.renderer.domElement.style.cursor = n ? 'pointer' : 'default';
    const tag = $('#hoverTag');
    if (!n) { tag.hidden = true; return; }
    this.glowOf(n, true); Sfx.hover();
    $('.n', tag).textContent = n.label; $('.r', tag).textContent = n.role(); tag.hidden = false;
  },
  glowOf(n, on) { if (n.glow) n.glow(on); if (n.mats) for (const m of n.mats) m.emissive.setRGB(on ? 0.12 : 0, on ? 0.09 : 0, on ? 0.04 : 0); },
  click() { if (!this.active || this.busy || UI.dlg.visible) return; const n = this.hover; if (n) { Sfx.click(); n.act(); } else if (this.card) this.close(); },
  screen(v) { const p = v.clone().project(R.camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight, ok: p.z < 1 }; },

  /* ---------- per frame ---------- */
  update(dt) {
    if (!this.active) return;
    dt = Math.min(dt, 0.1);
    this.clock += dt;
    const W = this.W, r = this.r = Roka.st();
    if (!W._tagged) {
      W._tagged = true;
      const tg = this._tg = this.targets();
      for (const k in tg) tg[k].obj.traverse(o => { o.userData.rkT = k; });
    }
    // keyboard: A/D or arrows turn, W/S zoom, Esc closes the card, then back to the vault
    if (!UI.dlg.visible) {
      const turn = (Input.held('KeyA') || Input.held('ArrowLeft') ? 1 : 0) - (Input.held('KeyD') || Input.held('ArrowRight') ? 1 : 0);
      const zoom = (Input.held('KeyS') || Input.held('ArrowDown') ? 1 : 0) - (Input.held('KeyW') || Input.held('ArrowUp') ? 1 : 0);
      this.want.yaw += turn * dt * 1.4; this.want.dist = clamp(this.want.dist * (1 + zoom * dt * 0.9), 7, 30);
      if (Input.pressed('Escape')) { if (this.card) this.close(); else { this.leave(); return; } }
    }
    this.placeCam(dt);
    for (const T of W.trees) this.treeUpdate(T, dt);
    if (r.on) for (const w of this.workers) this.workerUpdate(w, dt);
    // Tooru: hands on hips, watching; a gesture while he talks
    const To = W.tooru, j = To.j, talking = UI.dlg.visible || (this.ui && !this.ui.bubble.hidden && this.bubbleWho === To);
    To.resetPose();
    To.set({ shL: [0.18, 0, 0.62], elL: [-0.35, 0, -1.55], handL: [0, 0, 0.3], shR: [0.18, 0, -0.62], elR: [-0.35, 0, 1.55], handR: [0, 0, -0.3] });
    if (talking) { const g = Math.sin(this.clock * 3.2); j.shR.rotation.set(-0.7 + g * 0.12, 0, -0.35); j.elR.rotation.set(-1.0 + g * 0.15, 0, 0); j.handR.rotation.set(0, 0, 0); }
    j.head.rotation.y = Math.sin(this.clock * 0.45) * 0.25; To.breathe(this.clock, 1.2);
    const P = W.pav; P.resetPose(); P.set({ shL: [0.04, 0, 0.1], shR: [0.04, 0, -0.1], elL: [-0.15], elR: [-0.15] }); P.breathe(this.clock, 1);
    // the pile in the bin
    const cap = Roka.cap(r.lv), want = Math.round(W.pileN * clamp(r.bin / cap, 0, 1));
    if (W.pile.count !== want) { W.pile.count = want; W.pile.instanceMatrix.needsUpdate = true; }
    if (this.glowT > 0) { this.glowT -= dt; const g = this.glowT > 0 ? (0.5 + Math.sin(this.clock * 8) * 0.5) * 0.18 : 0; for (const m of W.binMats) m.emissive.setRGB(g, g * 0.7, g * 0.2); }
    // the packing house: rises when built, crates ride the belt, smoke from the chimney
    const hm = W.houseG.userData.h;
    if (hm) {
      if (this.houseT != null) { this.houseT += dt; const k = clamp(this.houseT / 0.9, 0, 1), e = 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); hm.scale.set(1, Math.max(0.05, e), 1); if (k >= 1) this.houseT = null; }
      const cr = hm.userData.crates; if (cr && r.on) cr.forEach((c, i) => { c.position.x = -0.7 + ((this.clock * 0.35 + i / cr.length) % 1) * 1.4; });
      if (hm.userData.chimney && r.on && Math.random() < dt * 3) this.spark(hm.userData.chimney.getWorldPosition(V3()).add(V3(0, 0.6, 0)), '#d9d2c8', 0.9, V3(rand(-0.2, 0.2), rand(0.6, 1), rand(-0.2, 0.2)), 2.2);
    }
    this.fxUpdate(dt);
    this.hoverUpdate();
    // overlays: the tag over the bin, the speech bubble
    if (this.ui) {
      const s = this.screen(ROKA_BIN.clone().add(V3(0, 2.75, 0))); this.ui.tag.style.left = s.x + 'px'; this.ui.tag.style.top = s.y + 'px'; this.ui.tag.style.visibility = s.ok ? '' : 'hidden';
      const b = this.ui.bubble;
      if (!b.hidden) {
        if (this.clock > this.bubbleEnd || !this.bubbleWho) b.hidden = true;
        else { const hd = this.bubbleWho.j.head.getWorldPosition(V3()).add(V3(0.1, 0.5, 0)), q = this.screen(hd), bh = b.offsetHeight || 50; b.style.left = clamp(q.x, 10, innerWidth - (b.offsetWidth || 240) - 10) + 'px'; b.style.top = clamp(q.y, bh + 10, innerHeight - 20) + 'px'; }
      }
      if ((this.uiT -= dt) <= 0) { this.uiT = 0.25; this.refresh(false); }
    }
    // birds now and then; save every few seconds while the workers deliver
    if ((this.birdT -= dt) <= 0) { this.birdT = rand(2.5, 7); const f = rand(2200, 3200); for (let i = 0; i < 2 + (Math.random() * 3 | 0); i++) Sfx.tone({ freq: f + i * 120, to: f + 500, type: 'sine', gain: 0.012, dur: 0.07, delay: i * 0.11 }); }
    if (r.on) r.last = Date.now();
    if ((this.saveT -= dt) <= 0) { this.saveT = 5; if (this.dirty) { this.dirty = false; Save.write(); } }
  }
};

/* ---------------- styles ---------------- */
document.head.append(h('style', { id: 'rokaCss' }, `
#rkHud{position:fixed;left:max(16px,env(safe-area-inset-left,0px));top:16px;z-index:9;padding:12px 16px;min-width:230px;border-radius:16px;background:linear-gradient(160deg,rgba(46,26,40,.92),rgba(24,14,22,.9));border:1.5px solid rgba(255,140,190,.28);box-shadow:0 10px 28px rgba(0,0,0,.4)}
#rkHud .nm{font-family:var(--display);font-size:18px;color:#ffb3d1;letter-spacing:.04em}
#rkHud .rkW{display:flex;align-items:center;gap:8px;margin:6px 0 2px;font-size:14px;color:#e8d6e0}
#rkHud .rkW b{font-size:28px;font-weight:900;display:inline-block;color:#ffd2e4;text-shadow:0 2px 10px rgba(255,94,160,.35)}
#rkHud .rkW b.pop{animation:rkPop .55s}
#rkHud .rkC{display:flex;align-items:center;gap:6px;font-size:14px;color:#cfe9d2;margin-bottom:8px}
#rkHud .rkMini{display:flex;align-items:center;gap:8px;margin-bottom:9px;font-size:12px;color:#d8c8d0}
#rkHud .rkMini .rkBar{flex:1;height:9px}
#rkHud .rkMini.full span{color:#ff8a9a;font-weight:800}
#rkHud .row{display:flex;gap:8px;flex-wrap:wrap}
#rkHud .row[hidden],#rkHud .rkMini[hidden]{display:none}
#rkHud .rkHint{font-size:11px;color:#b8a8b0;margin-top:9px;max-width:240px}
#rkCard{position:fixed;right:max(16px,env(safe-area-inset-right,0px));top:16px;z-index:9;width:min(340px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:14px 16px 12px;box-sizing:border-box;border-radius:18px;background:linear-gradient(165deg,rgba(48,26,42,.95),rgba(22,13,20,.94));border:1.5px solid rgba(255,140,190,.3);box-shadow:0 14px 40px rgba(0,0,0,.5)}
#rkCard[hidden]{display:none}
#rkCard.in{animation:rkIn .22s cubic-bezier(.2,1.4,.4,1)}
@keyframes rkIn{from{opacity:0;transform:translateX(24px) scale(.97)}to{opacity:1;transform:none}}
#rkCard .hd{display:flex;align-items:center;gap:10px;margin-bottom:6px}
#rkCard .hd .ic{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(150deg,#ff6aa8,#b8326a);color:#fff;box-shadow:0 4px 12px rgba(216,64,124,.4)}
#rkCard .hd .t{flex:1;font-family:var(--display);font-size:20px;color:#ffe3ef;letter-spacing:.02em}
#rkCard .hd .x{width:32px;height:32px;border-radius:10px;border:0;background:rgba(255,255,255,.08);color:#f2dbe6;display:grid;place-items:center;cursor:pointer}
#rkCard .hd .x:hover{background:rgba(255,255,255,.16)}
#rkCard .bl{font-size:13px;line-height:1.4;color:#d9c6cf;margin-bottom:10px}
#rkCard .rkStat{font-size:12.5px;color:#ffd2e4;background:rgba(255,94,160,.1);border-radius:10px;padding:7px 10px;margin-bottom:10px}
#rkCard .btn.wide{width:100%;margin-top:10px}
.rkBar{height:15px;border-radius:8px;background:rgba(0,0,0,.45);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);overflow:hidden}
.rkBar.big{height:18px}
.rkBar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff9ac4,#ff4f93);border-radius:8px;transition:width .3s}
.rkBar.full i,.rkMini.full .rkBar i{background:linear-gradient(90deg,#ff5f6d,#ff2f4a);animation:rkFull .9s infinite alternate}
.rkLine{display:flex;justify-content:space-between;gap:8px;font-size:13px;margin-top:6px;color:#efe3e8}
.rkLine b{font-weight:900}
.rkSub{font-size:12px;color:#bfaab4;margin-top:4px}
.rkPrice{display:flex;align-items:baseline;gap:8px;margin:2px 0 4px}
.rkPrice b{font-size:30px;font-weight:900;color:#8fe39a}
.rkPrice span{color:#bfaab4;font-size:13px}
.rkUp{display:grid;grid-template-columns:40px 1fr auto;gap:5px 10px;align-items:center;padding:9px;border-radius:12px;background:rgba(255,255,255,.05);margin-bottom:8px;border:1px solid rgba(255,255,255,.05)}
.rkUp .ico{width:40px;height:40px;border-radius:11px;display:grid;place-items:center;background:rgba(255,94,160,.16);color:#ff9ac4;grid-row:span 2}
.rkUp .n{font-weight:800;font-size:14px;margin-bottom:4px;color:#fff1f6}
.rkUp .pips{display:flex;gap:3px;flex-wrap:wrap}
.rkUp .pips i{width:10px;height:10px;border-radius:3px;background:rgba(255,255,255,.14)}
.rkUp .pips i.on{background:#ff7ab0;box-shadow:0 0 6px rgba(255,122,176,.6)}
.rkUp .e{grid-column:2/4;font-size:12px;color:#cdbac3;white-space:pre-wrap}
.rkUp button{min-width:100px;font-size:13px}
.rkUp button.blk{font-size:11px;min-width:100px;white-space:normal;line-height:1.15}
.rkSell{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.rkFlash{animation:rkFlash 1.7s}
@keyframes rkFlash{0%,100%{box-shadow:none}15%,55%{box-shadow:0 0 0 2px #ff9ac4,0 0 24px rgba(255,122,176,.55)}}
@keyframes rkPop{0%{transform:scale(1)}40%{transform:scale(1.5);color:#fff}100%{transform:scale(1)}}
@keyframes rkFull{from{opacity:.7}to{opacity:1}}
#rkTag{position:fixed;z-index:8;pointer-events:none;transform:translate(-50%,-100%);padding:5px 11px;border-radius:10px;background:rgba(30,14,24,.82);border:1.5px solid #d8407c;color:#ffe3ef;font-weight:900;font-size:13px;white-space:nowrap;display:flex;align-items:center;gap:6px;box-shadow:0 4px 12px rgba(0,0,0,.35)}
#rkTag[hidden]{display:none}
#rkTag.full{border-color:#ff5f6d;color:#ffd0d4;animation:rkFull .9s infinite alternate}
#rkBubble{position:fixed;z-index:13;pointer-events:none;background:#fbf5e6;color:#2a1810;border:2px solid #3b2116;border-radius:14px;padding:8px 14px;font-weight:800;font-size:15px;max-width:320px;box-shadow:0 6px 16px rgba(0,0,0,.35);transform:translate(0,-100%)}
#rkBubble[hidden]{display:none}
#rkBubble:after{content:'';position:absolute;left:14px;bottom:-11px;border:9px solid transparent;border-top-color:#3b2116;border-bottom:0}
#rkBubble.pop{animation:rkBub .22s ease-out}
@keyframes rkBub{0%{opacity:0}100%{opacity:1}}
@media (max-width:760px){#rkCard{top:auto;bottom:12px;max-height:52vh}}
`));
