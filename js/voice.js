'use strict';
/* =========================================================
   voice.js — proximity voice chat, and calling out your Stand.

   Voice chat: players near you in Oahu, or on your heist, hear
   you, louder the closer they are (full volume within 5 m,
   fading out at 60 m). Your mic is compressed (Opus, through
   the browser's WebCodecs) and sent in small packets on the
   same room as everything else ("vc" topic), only while you're
   actually talking. Hearing others needs no mic.

   Calling out your Stand: with your mic on and your Stand put
   away, say its name (in English, in Japanese, or English with
   a Japanese accent: "Silva Charioto") and it comes out. On
   claude.ai this uses claude.ai's own dictation; elsewhere the
   browser's speech recognition. Only your own Stand's name
   counts, matched by how it sounds, not how it's spelled.

   The mic choice belongs to this browser, so it's kept here
   (localStorage), not in the account save. After customizing
   your look (or on your next visit, if you're past that) the
   game asks once; Settings can change it any time.
   ========================================================= */
const VCS = {
  KEY: 'abh_vc', d: null,
  get() {
    if (!this.d) {
      let v = null; try { v = JSON.parse(localStorage.getItem(this.KEY) || 'null'); } catch (e) { }
      this.d = Object.assign({ asked: false, mic: false, vol: 1, summon: true }, v && typeof v === 'object' ? v : {});
    }
    return this.d;
  },
  set(k, v) { this.get()[k] = v; try { localStorage.setItem(this.KEY, JSON.stringify(this.d)); } catch (e) { } }
};

const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); };
const unb64 = s => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };

const VC = {
  TOPIC: 'vc', RATE: 48000, REF: 5, MAX: 60, GATE: 0.014, PER_MSG: 5,
  state: 'off', why: '',           // off · starting · on · blocked · unsupported
  stream: null, cap: null, enc: null, proc: null, src: null, ts: 0, lvl: 0, openUntil: 0, live: false,
  pend: [], pre: [], talking: false, seq: 0,
  out: null, peers: new Map(), subRoom: null, unsub: null, el: null,
  canSend() { return typeof AudioEncoder === 'function' && typeof AudioData === 'function'; },
  canHear() { return typeof AudioDecoder === 'function' && typeof EncodedAudioChunk === 'function'; },
  /* the room my voice goes out on: Oahu's, or my heist party's */
  room() {
    if (typeof Coop !== 'undefined' && Coop.live && Coop.live()) return Coop.room;
    if (typeof Heist !== 'undefined' && Heist.active && !Heist.solo && Net.proom) return Net.proom;
    return null;
  },
  /* who's talking, if they're in my world */
  who(peer) {
    if (typeof Coop !== 'undefined' && Coop.live && Coop.live()) return Coop.remotes.get(peer) || null;
    if (typeof Heist !== 'undefined' && Heist.active && Heist.remotes) return Heist.remotes.get(peer) || null;
    return null;
  },
  statusLine() {
    const s = VCS.get();
    if (!s.mic) return 'Your mic is off. You can still hear players near you.';
    if (this.state === 'on') return 'Your mic is on: players near you in Oahu and on your heist can hear you while you talk.';
    if (this.state === 'starting') return 'Starting your mic...';
    if (this.why) return this.why;
    return 'Your mic turns on when you next click in the game.';
  },
  fail(state, why) { this.state = state; this.why = why; },
  /* ---------- my mic ---------- */
  async enableMic() {
    if (this.state === 'on' || this.state === 'starting') return this.state === 'on';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { this.fail('unsupported', "This browser can't use a microphone here."); return false; }
    if (!this.canSend()) { this.fail('unsupported', "This browser can't send voice (it works in Chrome and Edge). You can still hear others."); return false; }
    this.state = 'starting'; this.why = '';
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    } catch (e) {
      const n = e && e.name;
      if (Net.mode === 'claude') this.fail('blocked', "claude.ai doesn't let games use your microphone, so nobody can hear you in this copy (they can in the GitHub Pages copy). You can still hear others, and calling out your Stand still works.");
      else if (n === 'NotFoundError' || n === 'OverconstrainedError') this.fail('blocked', 'No microphone was found.');
      else this.fail('blocked', 'The microphone is blocked. Allow it for this site in your browser, then turn it on again here.');
      return false;
    }
    if (!VCS.get().mic) { this.stopMic(); return false; }   // turned off while the browser was asking
    try { await this.startEncoder(); }
    catch (e) { this.stopMic(); this.fail('unsupported', "This browser can't send voice (it works in Chrome and Edge). You can still hear others."); return false; }
    this.state = 'on'; this.why = '';
    for (const t of this.stream.getAudioTracks()) t.addEventListener('ended', () => { if (this.state === 'on') { this.stopMic(); this.fail('blocked', 'Your microphone was disconnected.'); } });
    return true;
  },
  async startEncoder() {
    const cfg = { codec: 'opus', sampleRate: this.RATE, numberOfChannels: 1, bitrate: 24000 };
    const ok = await AudioEncoder.isConfigSupported(cfg);
    if (!ok || !ok.supported) throw new Error('no opus');
    this.enc = new AudioEncoder({ output: ch => this.onChunk(ch), error: () => { } });
    this.enc.configure(cfg);
    const C = window.AudioContext || window.webkitAudioContext;
    this.cap = new C({ sampleRate: this.RATE });
    if (this.cap.state === 'suspended') this.cap.resume().catch(() => { });
    this.src = this.cap.createMediaStreamSource(this.stream);
    this.proc = this.cap.createScriptProcessor(1024, 1, 1);
    const mute = this.cap.createGain(); mute.gain.value = 0;
    this.src.connect(this.proc); this.proc.connect(mute); mute.connect(this.cap.destination);
    this.ts = 0;
    this.proc.onaudioprocess = e => this.onPcm(e.inputBuffer.getChannelData(0));
  },
  stopMic() {
    try { if (this.proc) { this.proc.onaudioprocess = null; this.proc.disconnect(); } } catch (e) { }
    try { if (this.src) this.src.disconnect(); } catch (e) { }
    try { if (this.cap) this.cap.close(); } catch (e) { }
    try { if (this.enc && this.enc.state !== 'closed') this.enc.close(); } catch (e) { }
    if (this.stream) for (const t of this.stream.getTracks()) t.stop();
    this.stream = this.cap = this.src = this.proc = this.enc = null;
    this.pend = []; this.pre = []; this.talking = false; this.live = false; this.lvl = 0;
    if (this.state !== 'blocked' && this.state !== 'unsupported') this.state = 'off';
  },
  onPcm(x) {
    let s = 0; for (let i = 0; i < x.length; i += 4) s += x[i] * x[i];
    const rms = Math.sqrt(s / (x.length / 4)), now = performance.now();
    this.lvl = Math.max(rms, this.lvl * 0.85);
    if (rms > this.GATE) this.openUntil = now + 380;    // keeps going through short pauses between words
    if (!this.room() || !this.enc || this.enc.state !== 'configured') { this.live = false; return; }
    this.live = now < this.openUntil;
    const ad = new AudioData({ format: 'f32-planar', sampleRate: this.RATE, numberOfFrames: x.length, numberOfChannels: 1, timestamp: this.ts, data: new Float32Array(x) });
    this.ts += Math.round(x.length * 1e6 / this.RATE);
    try { this.enc.encode(ad); } catch (e) { }
    ad.close();
  },
  onChunk(ch) {
    const u = new Uint8Array(ch.byteLength); ch.copyTo(u);
    const p = b64(u);
    if (this.live) {
      // the start of a word: send the last moment before it too, so it isn't clipped
      if (!this.talking) { this.talking = true; this.pend.push(...this.pre); this.pre = []; }
      this.pend.push(p);
      if (this.pend.length >= this.PER_MSG) this.flush();
    } else {
      if (this.talking) { this.talking = false; this.flush(); }
      this.pre.push(p); if (this.pre.length > 3) this.pre.shift();
    }
  },
  flush() {
    const r = this.room(), c = this.pend; this.pend = [];
    if (!r || !c.length) return;
    this.seq = (this.seq + 1) & 0xffff;
    try { const pr = r.emit(this.TOPIC, { q: this.seq, c }); if (pr && pr.catch) pr.catch(() => { }); } catch (e) { }
  },
  /* ---------- hearing others ---------- */
  resub(r) {
    if (this.unsub) { try { this.unsub(); } catch (e) { } }
    this.unsub = null; this.subRoom = r;
    if (!r) return;
    try { const u = r.on(this.TOPIC, m => this.onMsg(m), () => { }); if (typeof u === 'function') this.unsub = u; } catch (e) { }
  },
  ensureOut() {
    if (!Sfx.ctx) return false;
    if (!this.out) { this.out = Sfx.ctx.createGain(); this.out.gain.value = VCS.get().vol; this.out.connect(Sfx.ctx.destination); }
    return true;
  },
  setVol(v) { VCS.set('vol', v); if (this.out) this.out.gain.value = v; },
  onMsg(m) {
    if (!m || m.sameTab || !m.peer || !m.data || !Array.isArray(m.data.c) || !this.canHear()) return;
    if (VCS.get().vol <= 0) return;
    const rp = this.who(m.peer); if (!rp) return;      // not in my world
    if (!this.ensureOut()) return;
    const P = this.peers.get(m.peer) || this.addPeer(m.peer); if (!P) return;
    P.rp = rp; P.at = performance.now();
    for (const s of m.data.c.slice(0, 12)) {
      if (typeof s !== 'string' || s.length > 1600) continue;
      let u; try { u = unb64(s); } catch (e) { continue; }
      try { P.dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: P.ts, data: u })); P.ts += 20000; } catch (e) { }
    }
  },
  addPeer(peer) {
    const ctx = Sfx.ctx, P = { peer, ts: 0, next: 0, at: 0, rp: null, dec: null };
    P.pan = ctx.createPanner();
    P.pan.panningModel = 'equalpower'; P.pan.distanceModel = 'linear';
    P.pan.refDistance = this.REF; P.pan.maxDistance = this.MAX; P.pan.rolloffFactor = 1;
    P.pan.connect(this.out);
    try {
      P.dec = new AudioDecoder({ output: ad => this.play(P, ad), error: () => this.dropPeer(peer) });
      P.dec.configure({ codec: 'opus', sampleRate: this.RATE, numberOfChannels: 1 });
    } catch (e) { try { P.pan.disconnect(); } catch (er) { } return null; }
    this.peers.set(peer, P); return P;
  },
  dropPeer(peer) {
    const P = this.peers.get(peer); if (!P) return;
    this.peers.delete(peer);
    try { if (P.dec && P.dec.state !== 'closed') P.dec.close(); } catch (e) { }
    try { P.pan.disconnect(); } catch (e) { }
  },
  play(P, ad) {
    const ctx = Sfx.ctx;
    if (!ctx || !this.peers.has(P.peer)) { ad.close(); return; }
    const n = ad.numberOfFrames, buf = ctx.createBuffer(1, n, ad.sampleRate);
    try { ad.copyTo(buf.getChannelData(0), { planeIndex: 0, format: 'f32-planar' }); } catch (e) { ad.close(); return; }
    ad.close();
    const now = ctx.currentTime;
    // a short buffer against uneven arrival; a gap or a pile-up starts a fresh one
    if (P.next < now + 0.02 || P.next > now + 0.7) P.next = now + 0.12;
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(P.pan); src.start(P.next); P.next += buf.duration;
    if (P.rp) P.rp._vcT = performance.now() + (P.next - now) * 1000;
  },
  /* every frame: keep listening on the right room, place voices where people stand */
  update() {
    const r = this.room();
    if (r !== this.subRoom) this.resub(r);
    if (!r && this.state === 'on') { this.pend = []; this.talking = false; }
    this.hud(r);
    if (!this.out || !Sfx.ctx) return;
    const ctx = Sfx.ctx, L = ctx.listener, cam = R.camera, t = ctx.currentTime;
    const f = _vcF.set(0, 0, -1).applyQuaternion(cam.quaternion), u = _vcU.set(0, 1, 0).applyQuaternion(cam.quaternion);
    if (L.positionX) {
      L.positionX.setValueAtTime(cam.position.x, t); L.positionY.setValueAtTime(cam.position.y, t); L.positionZ.setValueAtTime(cam.position.z, t);
      L.forwardX.setValueAtTime(f.x, t); L.forwardY.setValueAtTime(f.y, t); L.forwardZ.setValueAtTime(f.z, t);
      L.upX.setValueAtTime(u.x, t); L.upY.setValueAtTime(u.y, t); L.upZ.setValueAtTime(u.z, t);
    } else if (L.setPosition) { L.setPosition(cam.position.x, cam.position.y, cam.position.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
    const now = performance.now();
    for (const [peer, P] of this.peers) {
      const rp = this.who(peer);
      if (!rp || now - P.at > 20000) { this.dropPeer(peer); continue; }
      P.rp = rp;
      const x = rp.pos.x, y = rp.pos.y + 1.55, z = rp.pos.z;
      if (P.pan.positionX) { P.pan.positionX.setValueAtTime(x, t); P.pan.positionY.setValueAtTime(y, t); P.pan.positionZ.setValueAtTime(z, t); }
      else P.pan.setPosition(x, y, z);
    }
  },
  /* my mic light, bottom left: grey while quiet, green while I'm heard, red and crossed out once I've muted it */
  everOn: false, icon: '',
  hud(r) {
    if (this.state === 'on') this.everOn = true;
    const muted = !VCS.get().mic && this.everOn;
    const show = (this.state === 'on' || muted) && !!r && !$('#hud').hidden;
    if (!this.el) {
      if (!show) return;
      this.css();
      this.el = h('div', { id: 'vcMe', title: 'Voice chat' }); document.body.append(this.el);
    }
    this.el.hidden = !show;
    if (!show) return;
    const icon = muted ? 'off' : 'on';
    if (icon !== this.icon) { this.icon = icon; this.el.innerHTML = muted ? VC_MUTE_SVG : VC_MIC_SVG; this.el.classList.toggle('mute', muted); }
    this.el.classList.toggle('on', !muted && this.live);
  },
  /* the mic key (T unless rebound): mic on or off, from anywhere you can play.
     Runs inside the key press itself, since claude.ai's dictation can only start there. */
  toggleMic() {
    const on = !VCS.get().mic, key = typeof Binds !== 'undefined' ? Binds.label('VoiceMic') : 'T';
    VCS.set('asked', true); VCS.set('mic', on);
    Sfx.click && Sfx.click();
    if (on) {
      VCall.off = false; VCall.failAt = 0;
      if (VCall.eng === 'dict') VCall.kick(true);
      UI.toast('Turning your mic on...', '', 1200);
      this.enableMic().then(ok => {
        if (!VCS.get().mic) return;
        VCall.kick(true);
        UI.toast(ok ? `Mic on: players near you can hear you. ${key} mutes it.` : this.why, ok ? 'gold' : '', ok ? 2400 : 5200);
      });
    } else {
      this.stopMic(); this.state = 'off'; this.why = ''; VCall.stop();
      UI.toast(`Mic off: nobody can hear you. ${key} turns it back on.`, '', 2400);
    }
  },
  css() {
    if ($('#vcCss')) return;
    document.head.append(h('style', { id: 'vcCss' }, `
#vcMe{position:fixed;left:max(22px,env(safe-area-inset-left,0px));bottom:118px;z-index:12;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(10,9,8,.7);border:1px solid rgba(255,255,255,.16);pointer-events:none;transition:background-color .15s,border-color .15s,box-shadow .15s}
#vcMe svg{width:16px;height:16px}
#vcMe.on{background:rgba(20,70,36,.85);border-color:#55f08a;box-shadow:0 0 10px rgba(85,240,138,.55)}
#vcMe.mute{background:rgba(60,14,14,.8);border-color:#e05a4f}
#vcAsk{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:rgba(5,4,8,.62);backdrop-filter:blur(2px);padding:16px;font-family:var(--ui)}
#vcAsk .box{max-width:470px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px}
#vcAsk .t{font:900 21px/1.2 var(--ui);color:var(--gold);letter-spacing:.02em}
#vcAsk .d{font-size:14px;color:var(--text);line-height:1.45}
#vcAsk .n{font-size:12px;color:var(--muted);line-height:1.4}
#vcAsk .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:4px}
#vcAsk .row .btn{flex:0 0 auto;padding:9px 16px;font-size:14px}`));
  },
  /* ---------- the question, once ---------- */
  asking: null,
  ask() {
    if (this.asking) return this.asking;
    this.css();
    return this.asking = new Promise(res => {
      const done = () => { el.remove(); this.asking = null; res(); };
      const yes = h('button', { class: 'btn gold', type: 'button' }, 'Yes, allow my mic');
      const no = h('button', { class: 'btn', type: 'button' }, 'No thanks');
      const icon = h('div', {}); icon.innerHTML = VC_MIC_SVG.replace('width="16" height="16"', 'width="34" height="34"');
      const el = h('div', { id: 'vcAsk' }, h('div', { class: 'box' }, icon,
        h('div', { class: 't' }, 'Would you like to be able to speak?'),
        h('div', { class: 'd' }, 'Allowing your microphone turns on proximity voice chat: players near you in Oahu and on your heists hear you, louder the closer they are. With your Stand put away, you can also call out its name to summon it.'),
        h('div', { class: 'n' }, `Press ${typeof Binds !== 'undefined' ? Binds.label('VoiceMic') : 'T'} any time to turn your mic on or off. Settings has this too, and how loud others are.`),
        h('div', { class: 'row' }, yes, no)));
      yes.onclick = e => {
        e.preventDefault(); Sfx.click && Sfx.click();
        VCS.set('asked', true); VCS.set('mic', true); VCall.off = false;
        if (VCall.eng === 'dict') VCall.kick(true);   // claude.ai dictation has to start right inside this click
        this.enableMic().then(ok => {
          VCall.kick(true);
          UI.toast(ok ? 'Mic on. Players near you can hear you while you talk.' : this.why, ok ? 'gold' : '', ok ? 2600 : 5200);
        });
        done();
      };
      no.onclick = e => {
        e.preventDefault(); Sfx.click && Sfx.click();
        VCS.set('asked', true); VCS.set('mic', false);
        UI.toast('Mic off. You can turn it on any time in Settings.', '', 2600);
        done();
      };
      document.body.append(el);
    });
  }
};
const _vcF = new THREE.Vector3(), _vcU = new THREE.Vector3();
// the same microphone, crossed out
const VC_MUTE_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#ffd9d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="#ffd9d4" stroke="none"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/><path d="M8.5 21h7"/><path d="M4 3l16 18" stroke="#e05a4f" stroke-width="2.6"/></svg>';
// a microphone, drawn (no emoji or font glyphs)
const VC_MIC_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#e8f5ea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="#e8f5ea" stroke="none"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/><path d="M8.5 21h7"/></svg>';

/* =========================================================
   Calling out your Stand
   ========================================================= */
/* each Stand's name as you'd say it: English, the Japanese reading in romaji, and in Japanese */
const STAND_CALLS = {
  nr: ['november rain', 'nobenbaa rein', 'ノーベンバーレイン'],
  hustle: ['do the hustle', 'the hustle', 'du za hassuru', 'ドゥザハッスル'],
  bigmouth: ['big mouth strikes again', 'big mouth', 'biggu mausu', 'ビッグマウス'],
  matte: ['mattekudasai', 'matte kudasai', '待ってください', 'まってください', 'マッテクダサイ'],
  smooth: ['smooth operators', 'smooth operator', 'sumuuzu opereetaazu', 'スムーズオペレーター'],
  sp: ['star platinum', 'sutaa purachina', 'スタープラチナ'],
  tw: ['the world', 'za waarudo', 'ザワールド'],
  kq: ['killer queen', 'kiraa kuiin', 'キラークイーン'],
  hp: ['hermit purple', 'haamitto paapuru', 'ハーミットパープル'],
  hand: ['the hand', 'za hando', 'ザハンド'],
  ws: ['white snake', 'howaito suneiku', 'ホワイトスネイク'],
  mandom: ['mandom', 'mandamu', 'マンダム'],
  sptw: ['star platinum the world', 'star platinum', 'sutaa purachina za waarudo', 'スタープラチナザワールド', 'スタープラチナ'],
  cmoon: ['c moon', 'see moon', 'shii muun', 'シームーン'],
  mih: ['made in heaven', 'meido in hebun', 'メイドインヘブン'],
  gd: ['the grateful dead', 'grateful dead', 'za gureitofuru deddo', 'ザグレイトフルデッド', 'グレイトフルデッド'],
  vc: ['vitamin c', 'vitamin see', 'bitamin shii', 'ビタミンシー', 'ビタミンc'],
  mr: ["magician's red", 'magicians red', 'majishanzu reddo', 'マジシャンズレッド'],
  hg: ['hierophant green', 'haierofanto guriin', 'ハイエロファントグリーン'],
  sc: ['silver chariot', 'shirubaa chariottsu', 'シルバーチャリオッツ']
};
/* katakana and hiragana to romaji, enough to compare sounds */
const KANA_R = (() => {
  const rows = 'ア a イ i ウ u エ e オ o カ ka キ ki ク ku ケ ke コ ko ガ ga ギ gi グ gu ゲ ge ゴ go サ sa シ shi ス su セ se ソ so ザ za ジ ji ズ zu ゼ ze ゾ zo タ ta チ chi ツ tsu テ te ト to ダ da ヂ ji ヅ zu デ de ド do ナ na ニ ni ヌ nu ネ ne ノ no ハ ha ヒ hi フ fu ヘ he ホ ho バ ba ビ bi ブ bu ベ be ボ bo パ pa ピ pi プ pu ペ pe ポ po マ ma ミ mi ム mu メ me モ mo ヤ ya ユ yu ヨ yo ラ ra リ ri ル ru レ re ロ ro ワ wa ヲ wo ン n ヴ vu'.split(' ');
  const m = {}; for (let i = 0; i < rows.length; i += 2) m[rows[i]] = rows[i + 1]; return m;
})();
function kanaRomaji(s) {
  let out = '', dbl = false;
  for (const c0 of s) {
    let c = c0; const k = c.charCodeAt(0);
    if (k >= 0x3041 && k <= 0x3096) c = String.fromCharCode(k + 0x60);   // hiragana to katakana
    if (c === 'ッ') { dbl = true; continue; }
    if (c === 'ー') { const v = out.match(/[aeiou]$/); if (v) out += v[0]; continue; }
    const sy = { 'ャ': 'a', 'ュ': 'u', 'ョ': 'o' }[c];
    if (sy) { if (/(sh|ch|j)i$/.test(out)) out = out.slice(0, -1) + sy; else if (/i$/.test(out)) out = out.slice(0, -1) + 'y' + sy; else out += 'y' + sy; continue; }
    const sv = { 'ァ': 'a', 'ィ': 'i', 'ゥ': 'u', 'ェ': 'e', 'ォ': 'o' }[c];
    if (sv) { if (/(^|[^a-z])u$/.test(out)) out = out.slice(0, -1) + 'w' + sv; else if (/[aeiou]$/.test(out)) out = out.slice(0, -1) + sv; else out += sv; continue; }
    const r = KANA_R[c];
    if (r) { if (dbl && /^[bcdfghjkmprstz]/.test(r)) out += r.startsWith('ch') ? 't' : r[0]; dbl = false; out += r; }
    else { out += c; dbl = false; }
  }
  return out;
}
/* what a word sounds like, roughly: its consonants, with the sounds Japanese and English
   swap (l/r, v/b, th/z/s, sh/s) made the same, so "silva charioto" = "silver chariot" */
function vKey(w) {
  let s = ' ' + kanaRomaji(String(w).toLowerCase()).replace(/[^a-z]+/g, ' ') + ' ';
  s = s.replace(/ c /g, ' si ');                       // the letter C said on its own
  s = s.replace(/tch|ch/g, 'C').replace(/sh/g, 's').replace(/ph/g, 'f').replace(/th/g, 's').replace(/ck/g, 'k').replace(/x/g, 'ks').replace(/q/g, 'k')
    .replace(/tsu/g, 't').replace(/ts/g, 't').replace(/g(?=[iey])/g, 'j').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k')
    .replace(/z/g, 's').replace(/v/g, 'b').replace(/l/g, 'r').replace(/h/g, '').replace(/[aeiouy]/g, '');
  return s.replace(/(.)\1+/g, '$1').trim().split(/\s+/).filter(Boolean);
}
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const q = [i];
    for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = q;
  }
  return p[n];
}
const _callKeys = new Map();
function standCalled(text, id) {
  const list = STAND_CALLS[id] || [STANDS[id] ? STANDS[id].name : id];
  const flat = String(text).toLowerCase().replace(/[\s・・　、。,.!！?？'"-]/g, '');
  const words = vKey(text); if (!words.length && !flat) return false;
  for (const v of list) {
    const vf = v.toLowerCase().replace(/[\s・・　'"-]/g, '');
    if (vf.length >= 3 && flat.includes(vf)) return true;
    let k = _callKeys.get(v); if (!k) { const vw = vKey(v); k = { s: vw.join(''), n: vw.length }; _callKeys.set(v, k); }
    if (k.s.length < 3) continue;
    const need = k.s.length <= 4 ? 0.74 : k.s.length <= 6 ? 0.79 : 0.74;
    for (let i = 0; i < words.length; i++) {
      let joined = '';
      for (let L = 1; L <= k.n + 1 && i + L <= words.length; L++) {
        joined += words[i + L - 1];
        if (Math.abs(joined.length - k.s.length) > 3) continue;
        const sim = 1 - lev(joined, k.s) / Math.max(joined.length, k.s.length);
        if (sim >= need) return true;
      }
    }
  }
  return false;
}

const VCall = {
  eng: null, d: null, SR: null, rec: null, listening: false, starting: false, off: false, failAt: 0, lastHit: 0, inited: false,
  async init() {
    if (this.inited) return; this.inited = true;
    if (window.claude && typeof window.claude.use === 'function') {
      try { this.d = await window.claude.use('dictation'); } catch (e) { this.d = null; }
      if (!this.d) return;
      this.eng = 'dict';
      this.d.onPartial(e => this.hear(e && e.text));
      this.d.onFinal(e => this.hear(e && e.text));
      this.d.onState(e => this.onDict(e || {}));
    } else {
      this.SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
      if (this.SR) this.eng = 'web';
    }
  },
  wanted() { const s = VCS.get(); return !!this.eng && s.mic && s.summon && !this.off; },
  /* start listening; claude.ai's dictation only starts from a click or key press */
  kick(force) {
    if (!this.wanted() || this.listening || this.starting) return;
    if (!force && performance.now() < this.failAt) return;
    if (this.eng === 'dict') {
      this.starting = true;
      let p; try { p = this.d.start(); } catch (e) { this.starting = false; return; }
      Promise.resolve(p).then(() => { this.starting = false; }, e => { this.starting = false; this.onFail(e && e.code); });
    } else this.startWeb();
  },
  stop() {
    if (this.eng === 'dict' && this.d && this.d.active && this.d.active()) this.d.stop().catch(() => { });
    if (this.rec) { const r = this.rec; this.rec = null; try { r.onend = null; r.abort(); } catch (e) { } }
    this.listening = false; this.starting = false;
  },
  onDict(e) {
    if (e.state === 'listening') { this.listening = true; return; }
    if (e.state !== 'idle') return;
    this.listening = false;
    this.onFail(e.reason);
  },
  onFail(code) {
    if (!code || code === 'stopped' || code === 'hidden' || code === 'time_limit') return;   // a later click starts it again
    if (code === 'not_granted') { this.off = true; UI.toast("Calling out your Stand is off: this game isn't allowed to listen. You can allow it in the page's permissions.", '', 4200); return; }
    if (code === 'viewer_stopped') { this.off = true; UI.toast('Stopped listening for your Stand. Turn it back on in Settings.', '', 3200); return; }
    if (code === 'unavailable') { this.eng = null; return; }
    if (code === 'no_gesture') return;
    this.failAt = performance.now() + 8000;   // dismissed, busy or failed: try again on a later click
  },
  startWeb() {
    if (this.rec || !this.SR) return;
    let r; try { r = new this.SR(); } catch (e) { this.eng = null; return; }
    r.continuous = true; r.interimResults = true; r.maxAlternatives = 3;
    r.lang = /^ja/i.test(navigator.language || '') ? 'ja-JP' : 'en-US';
    r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const res = e.results[i]; for (let j = 0; j < res.length; j++) this.hear(res[j].transcript); } };
    r.onerror = e => {
      const c = e && e.error;
      if (c === 'not-allowed' || c === 'service-not-allowed') { this.off = true; this.failAt = Infinity; }
      else if (c === 'network' || c === 'audio-capture') this.failAt = performance.now() + 10000;
    };
    r.onend = () => {
      if (this.rec !== r) return;
      this.rec = null; this.listening = false;
      // it stops by itself after a while; carry on listening
      setTimeout(() => { if (this.wanted() && !this.rec && performance.now() >= this.failAt) this.startWeb(); }, 350);
    };
    try { r.start(); this.rec = r; this.listening = true; } catch (e) { this.rec = null; }
  },
  canSummon() {
    return !!Game.fps && Player.enabled && !Player.out && !Player.downed && Player.canShoot !== false && !!StandCtl.id && !StandCtl.summoned;
  },
  hear(text) {
    if (!text || !this.wanted()) return;
    const now = performance.now();
    if (now - this.lastHit < 2500 || !this.canSummon()) return;
    if (!standCalled(text, StandCtl.id)) return;
    this.lastHit = now;
    StandCtl.toggle();
  }
};

/* ---------- wiring ---------- */
{
  // listen for voices on the right room, place them; start things that need a click on the first click
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { VC.update(); } catch (e) { console.warn('vc', e); } return r; };
  const onGesture = () => {
    const s = VCS.get();
    if (s.mic && VC.state === 'off') VC.enableMic().then(() => VCall.kick());
    VCall.kick();
  };
  addEventListener('pointerdown', onGesture, true);
  addEventListener('keydown', onGesture, true);
  // the mic key: only while playing (not in menus or text boxes), and not in the training room, where T is its panel
  const micKey = (code, e) => {
    if (typeof Binds === 'undefined' || !Binds.is(code, 'VoiceMic')) return;
    const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (typing || !Game.fps || UI.menuOpen || VC.asking || $('#vcAsk')) return;
    if (typeof Training !== 'undefined' && Game.mode === Training) return;
    if (typeof Player !== 'undefined' && !Player.enabled) return;
    VC.toggleMic();
  };
  addEventListener('keydown', e => { if (!e.repeat) micKey(e.code, e); }, true);
  addEventListener('mousedown', e => micKey('Mouse' + e.button, e), true);
  setTimeout(() => VCall.init(), 600);

  // someone talking: a small sound sign over their head
  let signTex = null;
  const sign = () => {
    if (!signTex) {
      signTex = Tex.make(64, 64, (g) => {
        g.clearRect(0, 0, 64, 64);
        g.fillStyle = 'rgba(10,30,16,.75)'; g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.fill();
        g.strokeStyle = '#55f08a'; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#e8f5ea'; g.beginPath(); g.moveTo(14, 26); g.lineTo(22, 26); g.lineTo(32, 17); g.lineTo(32, 47); g.lineTo(22, 38); g.lineTo(14, 38); g.closePath(); g.fill();
        g.strokeStyle = '#e8f5ea'; g.lineCap = 'round'; g.lineWidth = 3.5;
        g.beginPath(); g.arc(34, 32, 8, -0.8, 0.8); g.stroke();
        g.beginPath(); g.arc(34, 32, 15, -0.8, 0.8); g.stroke();
      }, { linear: true });
    }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex, transparent: true, depthTest: false, depthWrite: false }));
    s.scale.setScalar(0.34); s.renderOrder = 10; return s;
  };
  const ru0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function () {
    const r = ru0.apply(this, arguments);
    const on = !!this._vcT && performance.now() < this._vcT + 250;
    if (on && !this._vcS) { this._vcS = sign(); this._vcS.position.y = 2.6; this.root.add(this._vcS); }
    if (this._vcS) this._vcS.visible = on && (!this.tag || this.tag.visible !== false);
    return r;
  };
  const rd0 = RemotePlayer.prototype.dispose;
  RemotePlayer.prototype.dispose = function () {
    if (this._vcS) { if (this._vcS.parent) this._vcS.parent.remove(this._vcS); this._vcS.material.dispose(); this._vcS = null; }
    VC.dropPeer(this.peer);
    return rd0.apply(this, arguments);
  };

  // the question: right after customizing your look, before the tutorial...
  const rt0 = Game.runTutorial;
  Game.runTutorial = async function () {
    if (!VCS.get().asked) { try { await VC.ask(); } catch (e) { } }
    return rt0.apply(this, arguments);
  };
  // ...or, for players already past that, the next time they come back
  const eh0 = Game.enterHub;
  Game.enterHub = async function () {
    const r = await eh0.apply(this, arguments);
    if (!VCS.get().asked && Save.data.customDone && Game.state === 'hub') setTimeout(() => { if (!VCS.get().asked && Game.state === 'hub' && !(typeof MerylWin !== 'undefined' && MerylWin.on)) VC.ask(); }, 900);
    return r;
  };

  // Settings: voice chat
  const sc0 = Game.settingsControls.bind(Game);
  Game.settingsControls = function (win) {
    sc0(win);
    const s = VCS.get();
    const grp = h('div', { class: 'setGrp' });
    grp.append(h('div', { class: 'cap' }, 'VOICE CHAT'));
    const note = h('div', { class: 'setNote' }, VC.statusLine());
    const mic = h('input', { type: 'checkbox' }); mic.checked = !!s.mic;
    mic.onchange = () => {
      Sfx.click(); VCS.set('asked', true);
      if (mic.checked) {
        VCS.set('mic', true); VCall.off = false; VCall.failAt = 0; if (VCall.eng === 'dict') VCall.kick(true);
        note.textContent = 'Starting your mic...';
        VC.enableMic().then(() => { VCall.kick(true); note.textContent = VC.statusLine(); });
      } else { VCS.set('mic', false); VC.stopMic(); VC.state = 'off'; VC.why = ''; VCall.stop(); note.textContent = VC.statusLine(); }
    };
    grp.append(h('label', { class: 'setTog' }, h('span', {}, `Use my microphone (${typeof Binds !== 'undefined' ? Binds.label('VoiceMic') : 'T'} turns it on and off while you play)`), mic), note);
    const vol = h('input', { type: 'range', min: 0, max: 2, step: 0.05, value: s.vol });
    const out = h('span', { style: 'min-width:44px;text-align:right' }, Math.round(s.vol * 100) + '%');
    vol.oninput = () => { VC.setVol(+vol.value); out.textContent = Math.round(+vol.value * 100) + '%'; };
    grp.append(h('label', {}, h('span', {}, 'Voice chat volume'), vol, out));
    const call = h('input', { type: 'checkbox' }); call.checked = s.summon !== false;
    call.onchange = () => { Sfx.click(); VCS.set('summon', call.checked); if (call.checked) { VCall.off = false; VCall.failAt = 0; VCall.kick(true); } else VCall.stop(); };
    grp.append(h('label', { class: 'setTog' }, h('span', {}, 'Call out your Stand to summon it',
      h('div', { class: 'setNote' }, "With your mic on and your Stand put away, say its name: in English, in Japanese, or English with a Japanese accent. Uses your browser's speech recognition (claude.ai's dictation on claude.ai).")), call));
    win.append(h('div', { class: 'rule' }), grp);
  };
}
