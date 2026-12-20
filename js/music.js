'use strict';
/* =========================================================
   music.js: the music on the loading and title screens, and
   quieter in the hideout (the lobby). It loops until you leave.

     · your own song: pick any music file on your computer in
       Settings. It stays in this browser (IndexedDB) and plays
       only for you; it is never uploaded or sent to anyone
     · no song picked: the game's own theme, written for this
       game and synthesized here, note by note

   Browsers keep a page silent until the first click or key, so
   the music starts with the click on the loading screen (or
   right away, if the browser allows it).
   ========================================================= */
const Music = {
  LEVEL: { title: 1, hub: 0.55 },       // the hideout is a bit quieter
  DEF: 0.6, MAX: 80 * 1024 * 1024,
  cur: null, name: null, level: 0, offT: 9, tryT: 0, busy: false,

  get vol() { const s = Save.data && Save.data.settings; return s && typeof s.music === 'number' && isFinite(s.music) ? clamp(s.music, 0, 1) : this.DEF; },
  /* which part of the game are we in? null: no music here */
  where() {
    if (Game.isBanned) return null;
    if (TitleScreen.phase !== 'gone') return 'title';
    return Game.state === 'hub' ? 'hub' : null;
  },

  /* ---------------- two kinds of player, one shape ---------------- */
  // a file: streamed by the browser, so a long song costs no memory
  fromEl(el, url) {
    return {
      kind: 'own', get on() { return !el.paused; },
      play: () => el.play(), pause: () => el.pause(), set: v => { el.volume = clamp(v, 0, 1); },
      pos: () => el.currentTime, seek: t => { el.currentTime = t; }, get dur() { return el.duration; },
      kill() { el.pause(); el.removeAttribute('src'); el.load(); URL.revokeObjectURL(url); }
    };
  },
  // a decoded buffer: loops with no gap at all
  fromBuf(buf, kind) {
    let src = null, g = null, t0 = 0, off = 0;
    const C = () => Sfx.ctx, stop = () => { if (src) { try { src.stop(); } catch (e) { } src.disconnect(); src = null; } };
    const pos = () => src ? (off + C().currentTime - t0) % buf.duration : off;
    const o = {
      kind, get on() { return !!src; }, get dur() { return buf.duration; },
      async play() {
        if (!C() || C().state !== 'running') throw { name: 'NotAllowedError' };
        stop();
        if (!g) { g = C().createGain(); g.gain.value = 0; g.connect(C().destination); }
        src = C().createBufferSource(); src.buffer = buf; src.loop = true; src.connect(g);
        t0 = C().currentTime; src.start(0, off);
      },
      pause() { off = pos(); stop(); },
      set(v) { if (g) g.gain.setTargetAtTime(v, C().currentTime, 0.03); },
      pos, seek(t) { const was = !!src; stop(); off = t; if (was) o.play(); },
      kill() { stop(); if (g) g.disconnect(); g = null; }
    };
    return o;
  },
  // can this file be played? (an <audio> first; if the page isn't allowed one, decode it)
  async fromBlob(blob) {
    const url = URL.createObjectURL(blob), el = new Audio();
    el.loop = true; el.preload = 'auto'; el.volume = 0;
    const ok = await new Promise(res => {
      el.addEventListener('canplay', () => res(true), { once: true }); el.addEventListener('error', () => res(false), { once: true });
      setTimeout(() => res(false), 9000); el.src = url; el.load();
    });
    if (ok) return this.fromEl(el, url);
    el.removeAttribute('src'); URL.revokeObjectURL(url);
    const C = new OfflineAudioContext(2, 1, 44100);
    return this.fromBuf(await C.decodeAudioData(await blob.arrayBuffer()), 'own');
  },
  swap(p) { if (this.cur) this.cur.kill(); this.cur = p; this.level = 0; this.tryT = 0; this.tick(); },

  /* ---------------- your own song, kept in this browser ---------------- */
  db() {
    return new Promise((res, rej) => {
      const q = indexedDB.open('abh-music', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('song');
      q.onsuccess = () => res(q.result); q.onerror = q.onblocked = () => rej(q.error);
    });
  },
  async store(mode, fn) {
    const db = await this.db();
    try { return await new Promise((res, rej) => { const t = db.transaction('song', mode), r = fn(t.objectStore('song')); t.oncomplete = () => res(r.result); t.onerror = t.onabort = () => rej(t.error); }); }
    finally { db.close(); }
  },
  title(file) { return String(file || 'Your song').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/^\s*\d{1,3}\s*[.\-_]\s*/, '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60) || 'Your song'; },
  /* returns a message for the player */
  async choose(file) {
    if (!file) return null;
    if (file.size > this.MAX) return { bad: true, t: 'That file is too big. Pick one under 80 MB.' };
    let p; try { p = await this.fromBlob(file); } catch (e) { return { bad: true, t: "That file can't be played here. Try an mp3, m4a, ogg or wav." }; }
    this.name = this.title(file.name); this.swap(p);
    try { await this.store('readwrite', s => s.put({ blob: file, name: this.name }, 'own')); }
    catch (e) { return { t: `${this.name} plays until you close the game. This browser wouldn't keep a copy, so you'd pick it again next time.` }; }
    return { t: `${this.name} now plays on the title screen and in the hideout.` };
  },
  async useTheme() {
    try { await this.store('readwrite', s => s.delete('own')); } catch (e) { }
    this.name = null; this.swap(null);
    this.swap(this.fromBuf(await this.theme(), 'theme'));
  },
  async init() {
    for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { this.tryT = 0; setTimeout(() => this.tick(), 0); }, true);
    this.last = performance.now(); setInterval(() => this.tick(), 60);
    let own = null; try { own = await this.store('readonly', s => s.get('own')); } catch (e) { }
    if (own && own.blob) { try { const p = await this.fromBlob(own.blob); this.name = own.name || 'Your song'; this.swap(p); return; } catch (e) { } }
    try { const b = await this.theme(); if (!this.cur) this.swap(this.fromBuf(b, 'theme')); } catch (e) { console.warn('music', e); }
  },

  /* ---------------- fading in, out and between places ---------------- */
  tick() {
    const now = performance.now(), dt = Math.min(1, (now - this.last) / 1000); this.last = now;
    const p = this.cur; if (!p) return;
    const w = this.where(); this.offT = w ? 0 : this.offT + dt;      // a blink between two places isn't leaving
    if (w) this.at = w;
    const want = this.offT < 1 && this.at ? this.LEVEL[this.at] * this.vol * (Sfx.vol || 0) * (p.kind === 'own' ? 0.8 : 1) : 0;
    if (want > 0 && !p.on) {
      if (this.busy || (this.tryT -= dt) > 0) return;
      this.tryT = 0.8; this.busy = true; this.level = 0; p.set(0);
      Promise.resolve().then(() => p.play()).catch(() => { }).finally(() => { this.busy = false; });
      return;
    }
    if (!p.on) return;
    this.level += (want - this.level) * (1 - Math.exp(-dt / 0.45));
    if (Math.abs(want - this.level) < 0.002) this.level = want;
    p.set(this.level);
    if (want === 0 && this.level < 0.004) p.pause();                 // it picks up from here when you come back
  },

  /* ---------------- the game's own theme ----------------
     24 bars at 100 beats a minute in D minor: a slinky groove, a big
     middle with brass, then a quiet turn that leads back to the start. */
  theme() { return this._theme || (this._theme = this.kept().then(b => b || this.render().then(b => { this.keep(b); return b; }))); },
  // working it out takes a few seconds, so this browser keeps the result (KEPT changes when the tune does)
  KEPT: 'theme-1',
  async kept() {
    try {
      const k = await this.store('readonly', s => s.get(this.KEPT)); if (!k) return null;
      const b = new AudioBuffer({ length: k.ch[0].length, numberOfChannels: 2, sampleRate: k.sr });
      k.ch.forEach((x, c) => { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = x[i] / 32767; });
      return b;
    } catch (e) { return null; }
  },
  keep(b) {
    const ch = [0, 1].map(c => { const d = b.getChannelData(c), x = new Int16Array(d.length); for (let i = 0; i < d.length; i++) x[i] = Math.round(d[i] * 32767); return x; });
    this.store('readwrite', s => s.put({ sr: b.sampleRate, ch }, this.KEPT)).catch(() => { });
  },
  async render() {
    const SR = 32000, S16 = 60 / 100 / 4, BARS = 24, BAR = 16 * S16, LEN = BARS * BAR, TAIL = 3, OVER = 1.6;
    const rnd = mulberry32(1987), hz = m => 440 * Math.pow(2, (m - 69) / 12);
    // two mixes of the whole tune: as played, and what goes to the hall
    const N = Math.ceil((LEN + TAIL) * SR), mix = [0, 1, 2, 3].map(() => new Float32Array(N));
    const noiseD = new Float32Array(SR); for (let i = 0; i < SR; i++) noiseD[i] = rnd() * 2 - 1;
    /* one bar at a time: a few hundred notes at once would take a minute to work out, a bar takes a blink */
    const bar = async b => {
      const C = new OfflineAudioContext(4, Math.ceil((BAR + OVER) * SR), SR);
      this.bar(C, b, { S16, BARS, hz, noiseD });
      const r = await C.startRendering(), o = Math.round(b * BAR * SR);
      for (let c = 0; c < 4; c++) { const d = r.getChannelData(c), m = mix[c]; for (let i = 0; i < d.length && o + i < N; i++) m[o + i] += d[i]; }
    };
    let nextBar = 0; const hand = async () => { while (nextBar < BARS) await bar(nextBar++); };
    await Promise.all([hand(), hand(), hand()]);
    // the hall (fading noise) and a gentle squeeze over everything
    const C = new OfflineAudioContext(2, N, SR);
    const out = C.createDynamicsCompressor(); out.threshold.value = -16; out.ratio.value = 3; out.attack.value = 0.006; out.release.value = 0.16; out.connect(C.destination);
    const ir = C.createBuffer(2, SR * 2.2, SR);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { const x = i / d.length; lp += ((rnd() * 2 - 1) - lp) * (0.7 - 0.55 * x); d[i] = lp * Math.pow(1 - x, 2.6) * (i < 400 ? i / 400 : 1); } }
    const hall = C.createConvolver(), wet = C.createGain(); hall.buffer = ir; wet.gain.value = 0.5; hall.connect(wet); wet.connect(out);
    for (const [c, to] of [[0, out], [2, hall]]) { const b = C.createBuffer(2, N, SR); b.copyToChannel(mix[c], 0); b.copyToChannel(mix[c + 1], 1); const s = C.createBufferSource(); s.buffer = b; s.connect(to); s.start(); }
    const raw = await C.startRendering(), n = Math.round(LEN * SR), buf = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: SR });
    let peak = 0.001;
    for (let c = 0; c < 2; c++) {
      // what rings on past the last bar is laid over the first one, so the loop has no seam
      const a = raw.getChannelData(c), d = buf.getChannelData(c); d.set(a.subarray(0, n));
      for (let i = n; i < a.length; i++) d[i - n] += a[i];
      for (let i = 0; i < n; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
    }
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c), k = 0.92 / peak; for (let i = 0; i < n; i++) d[i] *= k; }
    return buf;
  },
  /* everything that starts in bar b, written into C: channels 1 and 2 as played, 3 and 4 for the hall */
  bar(C, b, { S16, BARS, hz, noiseD }) {
    const at = (bar, st) => (st + (st % 2 ? 0.16 : 0)) * S16;                  // a little swing on the off notes
    const G = (v, to) => { const g = C.createGain(); g.gain.value = v; g.connect(to); return g; };
    const F = (type, f, q, to) => { const b = C.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
    const pan = (v, to) => { const p = C.createStereoPanner(); p.pan.value = v; p.connect(to); return p; };
    const four = C.createChannelMerger(4); four.connect(C.destination);
    const pair = i => { const g = C.createGain(), s = C.createChannelSplitter(2); g.channelCount = 2; g.channelCountMode = 'explicit'; g.connect(s); s.connect(four, 0, i); s.connect(four, 1, i + 1); return g; };
    const out = pair(0), hall = pair(2), rnd = mulberry32(400 + b);
    const send = v => { const g = G(1, out); g.connect(G(v, hall)); return g; };
    const noise = C.createBuffer(1, noiseD.length, C.sampleRate); noise.copyToChannel(noiseD, 0);
    const drums = G(0.9, out), room = send(0.1), keysB = send(0.28), strB = send(0.5), brassB = send(0.34), leadB = send(0.42), bassB = G(0.62, out);
    // an envelope: up, down to a hold, then away
    const env = (g, t, a, pk, hold, dur, rel) => { const p = g.gain; p.setValueAtTime(0, t); p.linearRampToValueAtTime(pk, t + a); p.setTargetAtTime(pk * hold, t + a, Math.max(0.03, dur * 0.35)); p.setTargetAtTime(0, t + dur, rel); };
    const osc = (type, f, t, end, to, det = 0) => { const o = C.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(end); return o; };
    const hiss = (t, dur, type, f, q, v, to) => { const s = C.createBufferSource(); s.buffer = noise; const g = C.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); g.connect(to); s.connect(F(type, f, q, g)); s.start(t, rnd() * 0.6); s.stop(t + dur + 0.02); };

    /* instruments */
    const kick = (t, v = 1) => { const g = C.createGain(); g.gain.setValueAtTime(0.95 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); g.connect(drums); const o = osc('sine', 138, t, t + 0.32, g); o.frequency.exponentialRampToValueAtTime(46, t + 0.1); hiss(t, 0.018, 'lowpass', 2600, 0.7, 0.35 * v, drums); };
    const snare = (t, v = 1) => { hiss(t, 0.19, 'bandpass', 1900, 0.6, 0.62 * v, room); hiss(t, 0.08, 'highpass', 5200, 0.7, 0.3 * v, drums); const g = C.createGain(); g.gain.setValueAtTime(0.34 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11); g.connect(drums); osc('triangle', 215, t, t + 0.12, g).frequency.exponentialRampToValueAtTime(150, t + 0.09); };
    const hatP = pan(0.28, drums), shakeP = pan(-0.35, drums), tomP = pan(-0.2, room);
    const hat = (t, v = 1, open) => hiss(t, open ? 0.24 : 0.045, 'highpass', 8200, 0.8, 0.2 * v, hatP);
    const tom = (t, f, v = 1) => { const g = C.createGain(); g.gain.setValueAtTime(0.55 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.26); g.connect(tomP); osc('sine', f, t, t + 0.28, g).frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.2); };
    const crash = t => { hiss(t, 1.5, 'highpass', 4600, 0.4, 0.24, room); hiss(t, 0.8, 'bandpass', 7200, 0.8, 0.12, hatP); };
    const bass = (m, t, d, v = 1) => { const g = C.createGain(), f = F('lowpass', 300, 3.2, g); env(g, t, 0.006, 0.62 * v, 0.7, d, 0.035); g.connect(bassB); f.frequency.setValueAtTime(1500 * (0.6 + 0.4 * v), t); f.frequency.exponentialRampToValueAtTime(340, t + 0.13); osc('sawtooth', hz(m), t, t + d + 0.2, G(0.5, f)); osc('square', hz(m), t, t + d + 0.2, G(0.2, f), -6); osc('sine', hz(m), t, t + d + 0.2, G(0.7, g)); };
    // an electric piano: one wave bending another
    const ep = (m, t, d, v = 1, p = 0) => { const g = C.createGain(); env(g, t, 0.004, 0.15 * v, 0.35, d, 0.09); g.connect(pan(p, keysB)); const c = osc('sine', hz(m), t, t + d + 0.6, g), mg = C.createGain(); mg.gain.setValueAtTime(hz(m) * 1.5 * v, t); mg.gain.exponentialRampToValueAtTime(hz(m) * 0.1, t + 0.5); mg.connect(c.frequency); osc('sine', hz(m), t, t + d + 0.6, mg); const bell = C.createGain(); bell.gain.setValueAtTime(0.028 * v, t); bell.gain.exponentialRampToValueAtTime(0.0005, t + 0.35); bell.connect(keysB); osc('sine', hz(m) * 7, t, t + 0.4, bell); };
    const strings = (m, t, d, v = 1, p = 0) => { const g = C.createGain(); env(g, t, 0.22, 0.055 * v, 0.95, d, 0.28); const f = F('lowpass', 2100, 0.5, g); g.connect(pan(p, strB)); for (const [dt, w] of [[-9, 1], [0, 0.8], [8, 1]]) { const o = osc('sawtooth', hz(m), t, t + d + 1.4, G(w, f), dt), l = C.createOscillator(), lg = G(5, o.detune); l.frequency.value = 4.7 + dt * 0.03; l.connect(lg); l.start(t); l.stop(t + d + 1.4); } };
    const brass = (m, t, d, v = 1, p = 0) => { const g = C.createGain(), f = F('lowpass', 700, 1.1, g); env(g, t, 0.028, 0.15 * v, 0.72, d, 0.07); g.connect(pan(p, brassB)); f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(3000 * v + 500, t + 0.06); f.frequency.setTargetAtTime(1300, t + 0.08, 0.16); for (const dt of [-6, 6]) { const o = osc('sawtooth', hz(m), t, t + d + 0.5, f, dt); o.detune.setValueAtTime(dt - 45, t); o.detune.linearRampToValueAtTime(dt, t + 0.05); } };
    // the lead: a soft reedy voice that starts to sing on long notes
    const lead = (m, t, d, v = 1) => { const g = C.createGain(), f = F('lowpass', 2600, 0.8, g); env(g, t, 0.022, 0.2 * v, 0.8, d, 0.08); g.connect(leadB); const a = osc('triangle', hz(m), t, t + d + 0.5, G(1, f)), b = osc('square', hz(m), t, t + d + 0.5, G(0.16, f), 4), l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(d > 0.3 ? 20 : 0, t + Math.min(d, 0.5)); l.connect(lg); lg.connect(a.detune); lg.connect(b.detune); l.start(t); l.stop(t + d + 0.5); };

    /* harmony: [bass note, the chord, and the bass line's fifth and seventh] for each bar */
    const Dm9 = [38, [53, 57, 60, 64]], BbM = [34, [53, 57, 62, 65], 7, 9], Gm9 = [31, [58, 62, 65, 69]], A7 = [33, [55, 58, 61, 64]], Em = [40, [55, 58, 62, 64], 6, 10],
      FM = [41, [57, 60, 64, 67], 7, 9], CE = [40, [55, 60, 64, 67], 8, 10], EbM = [39, [55, 58, 62, 65], 7, 9], BbD = [38, [53, 58, 62, 65], 8, 10], Gm7 = [31, [58, 62, 65, 67]], Dm7 = [38, [57, 60, 62, 65]],
      C6 = [36, [55, 57, 60, 64]], DmC = [36, [57, 60, 62, 65]], Am7 = [33, [55, 60, 64, 67]], Asus = [33, [57, 62, 64, 67]];
    const CH = [Dm9, BbM, Gm9, A7, Dm9, BbM, Em, A7, FM, CE, EbM, BbD, Gm7, Dm7, Em, A7, BbM, C6, Dm9, DmC, BbM, Am7, Gm9, Asus];
    /* tunes: [bar, step, note, length in steps] */
    const TUNE = [
      [4, 2, 69, 2], [4, 4, 74, 3], [4, 7, 76, 1], [4, 8, 77, 4], [4, 12, 74, 4],
      [5, 0, 72, 3], [5, 3, 74, 3], [5, 6, 70, 5], [5, 12, 69, 2], [5, 14, 70, 2],
      [6, 0, 67, 2], [6, 2, 70, 2], [6, 4, 74, 4], [6, 8, 76, 3], [6, 11, 74, 1], [6, 12, 70, 4],
      [7, 0, 73, 6], [7, 6, 76, 2], [7, 8, 79, 4], [7, 12, 77, 2], [7, 14, 76, 2],
      [16, 4, 74, 6], [16, 10, 77, 6], [17, 0, 76, 8], [17, 10, 72, 5], [18, 0, 69, 12], [19, 4, 69, 4], [19, 8, 72, 8],
      [20, 0, 74, 6], [20, 6, 77, 10], [21, 2, 76, 6], [21, 8, 72, 8], [22, 0, 70, 6], [22, 6, 74, 4], [22, 10, 77, 6], [23, 0, 76, 8]];
    const HORN = [
      [8, 0, 77, 3], [8, 3, 76, 1], [8, 4, 77, 4], [8, 8, 81, 5], [8, 14, 79, 2], [9, 0, 79, 5], [9, 6, 76, 2], [9, 8, 72, 5], [9, 14, 74, 2],
      [10, 0, 75, 3], [10, 3, 74, 1], [10, 4, 75, 4], [10, 8, 79, 5], [10, 14, 77, 2], [11, 0, 77, 5], [11, 6, 74, 2], [11, 8, 70, 7],
      [12, 0, 70, 2], [12, 2, 74, 2], [12, 4, 77, 5], [12, 10, 76, 2], [12, 12, 74, 4], [13, 0, 74, 3], [13, 3, 72, 1], [13, 4, 69, 7], [13, 12, 72, 4],
      [14, 0, 70, 4], [14, 4, 74, 4], [14, 8, 79, 5], [14, 14, 77, 2], [15, 0, 76, 7], [15, 8, 73, 3], [15, 12, 76, 2], [15, 14, 73, 2]];

    {
      const [root, ch, fifth = 7, sev = 10] = CH[b], next = CH[(b + 1) % BARS][0], big = b >= 8 && b < 16, calm = b >= 16 && b < 20, rise = b >= 20, fill = b === 7 || b === 15 || b === 23;
      /* drums */
      if (!calm) {
        for (const s of b % 2 ? [0, 3, 10] : [0, 7, 10]) if (!(fill && s > 8)) kick(at(b, s), s ? 0.82 : 1);
        for (const s of [4, 12]) if (!(fill && s === 12)) snare(at(b, s));
        if (!fill) { snare(at(b, 15), 0.18); if (b % 2) snare(at(b, 9), 0.14); }
        for (let s = 0; s < 16; s++) { if (fill && s >= 12) break; const o = s === 14 && b % 2 === 1; if (s % 2 === 0 || big || rise) hat(at(b, s), (s % 4 === 2 ? 1 : s % 2 ? 0.34 : 0.62) * (o ? 0.9 : 1), o); }
        if (fill) { [196, 196, 155, 155, 123, 123].forEach((f, i) => tom(at(b, 10 + i), f, 0.65 + i * 0.07)); snare(at(b, 12), 0.8); snare(at(b, 14), 0.9); snare(at(b, 15), 1); }
      } else for (let s = 0; s < 16; s += 2) hiss(at(b, s), 0.05, 'highpass', 6800, 0.6, s % 4 ? 0.07 : 0.035, shakeP);
      if (b === 0 || b === 8) crash(at(b, 0));
      if (calm && (b % 2 === 0)) kick(at(b, 0), 0.6);
      /* bass */
      if (calm) bass(root + 12 > 46 ? root : root + 12, at(b, 0), S16 * 14, 0.5);
      else { const r = root < 34 ? root + 12 : root; for (const [s, n, l, v] of [[0, r, 2.6, 1], [3, r, 0.8, 0.7], [6, r + 12, 1.2, 0.85], [8, r, 1.4, 0.8], [10, r + fifth, 1.7, 0.85], [12, r + sev, 0.9, 0.7], [13, r + 12, 0.9, 0.75], [15, (next < 34 ? next + 12 : next) + (b % 2 ? 1 : -1), 0.9, 0.8]]) bass(n, at(b, s), S16 * l, v); }
      /* keys: stabs in the groove, rolling notes in the quiet part */
      if (calm || rise) { const up = ch.concat(ch.map(m => m + 12)); [0, 2, 4, 5, 7, 6, 4, 3, 1, 3, 5, 7, 6, 5, 3, 2].forEach((k, s) => ep(up[k], at(b, s), S16 * 2.4, s % 4 === 0 ? 0.82 : 0.56, (k - 3.5) * 0.11)); }
      else for (const [s, l, v] of b % 2 ? [[0, 2.5, 0.8], [3, 1.2, 0.6], [6, 3, 0.8], [11, 2.5, 0.65]] : [[0, 2.5, 0.85], [6, 1.4, 0.75], [8, 2, 0.5], [11, 3.5, 0.75]]) ch.forEach((m, i) => ep(m, at(b, s) + i * 0.006, S16 * l, v, (i - 1.5) * 0.22));
      /* strings: low under the groove, wide in the big part */
      if (b >= 2) ch.forEach((m, i) => strings(m + (big || rise ? 12 : 0), at(b, 0), S16 * 15.2, big ? 1 : calm ? 0.95 : rise ? 0.75 + (b - 20) * 0.1 : 0.5, (i - 1.5) * 0.4));
      /* brass answers the groove */
      if (b === 3 || b === 7) for (const [s, l] of [[6, 1], [8, 1], [11, 3]]) ch.forEach((m, i) => brass(m + 12, at(b, s), S16 * l, 0.42, (i - 1.5) * 0.25));
      if (big && b % 2) for (const s of [10, 13]) ch.forEach((m, i) => brass(m, at(b, s), S16 * 0.9, 0.36, (i - 1.5) * 0.3));
    }
    for (const [q, s, m, l] of TUNE) if (q === b) lead(m, at(b, s), S16 * l * 0.94, b >= 16 ? 0.82 : 1);
    for (const [q, s, m, l] of HORN) if (q === b) { brass(m, at(b, s), S16 * l * 0.92, 1, -0.12); brass(m - 12, at(b, s), S16 * l * 0.92, 0.6, 0.2); lead(m, at(b, s), S16 * l * 0.92, 0.42); }
  },

  /* ---------------- the Music part of every settings panel ---------------- */
  panel() {
    const s = Save.data.settings, box = h('div', { class: 'setGrp', id: 'musicSet' });
    const inp = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: this.vol, id: 'set-Musicvolume' }), num = h('span', { style: 'min-width:36px;text-align:right' }, String(this.vol));
    inp.oninput = () => { s.music = +inp.value; num.textContent = inp.value; Save.write(); };
    const now = h('div', { style: 'font-size:14px' }), note = h('div', { class: 'setNote' }), file = h('input', { type: 'file', accept: 'audio/*,.mp3,.m4a,.ogg,.wav,.flac', style: 'display:none', id: 'musicFile' });
    const pick = h('button', { class: 'btn gold', type: 'button', id: 'musicPick' }, 'Choose a song'), back = h('button', { class: 'btn', type: 'button', id: 'musicTheme' }, "Use the game's theme");
    const show = t => {
      now.textContent = this.name ? `Your song: ${this.name}` : "Playing: the game's own theme";
      back.hidden = !this.name; pick.textContent = this.name ? 'Choose another song' : 'Choose a song';
      note.textContent = t || 'Plays on the title screen and, quieter, in the hideout. A song you choose stays in this browser and only you hear it.';
    };
    const lock = b => { pick.disabled = back.disabled = b; };
    pick.onclick = e => { e.preventDefault(); Sfx.click(); file.click(); };
    file.onchange = async () => { const f = file.files && file.files[0]; file.value = ''; if (!f) return; lock(true); pick.textContent = 'Loading…'; const r = await this.choose(f); lock(false); show(r && r.t); if (r && r.bad) Sfx.deny(); else Sfx.buy(); };
    back.onclick = async e => { e.preventDefault(); Sfx.click(); lock(true); try { await this.useTheme(); } catch (x) { } lock(false); show(); };
    show();
    box.append(h('div', { class: 'cap' }, 'MUSIC'), h('label', {}, h('span', {}, 'Music volume'), inp, num), now, h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, pick, back, file), note);
    return box;
  }
};
{
  const sc0 = Game.settingsControls.bind(Game);
  Game.settingsControls = function (win) {
    sc0(win);
    // right under the volume and view sliders, where you'd look for it
    const fov = win.querySelector('#set-Fieldofview'), row = fov && fov.closest('label'), rule = h('div', { class: 'rule' });
    if (row) row.after(rule, Music.panel()); else win.append(rule, Music.panel());
  };
  // once the page is up, so the loading screen comes first
  const boot0 = Game.boot;
  Game.boot = function () { const p = boot0.apply(this, arguments); Music.init().catch(e => console.warn('music', e)); return p; };
}
