/* =====================================================================
   CHEAP TRICK (Horrible)
   A little clinging thing that sits on your back and never shuts up.
   It can't fight and it can't leave you. If anyone gets a look at your
   back for one second, you dry up like a husk and it jumps on to the
   back of whoever looked. And then you are it.

     On your own back
       M1  Your own fists (it won't help)
       M2  Hold: look behind you while you keep walking forward
       1   "LOOK AT MY BACK!": everybody near you turns round
       2   Trash talk: the nearest person turns to see who said that
     On someone else's
       M1  Slap the top of their head      Q  Drum solo on it
       1   Hang upside down in their face  2  Trash talk, out loud
       3   "OVER HERE!": everyone near turns round to look
       4   Call the strays: dogs and cats come and bite
       A/D Lean over a shoulder            R  Hold to let go
     The ride ends when they die. If somebody sees THEIR back for one
     second they dry up too, and you can jump on to whoever it was.
   ===================================================================== */
STANDS.ct = {
  name: 'Cheap Trick', rarity: 'horrible', pal: ['#c1aa75', '#4c3e35', '#5b76dc'], feat: 'ct9', kit: 'ct', cry: 'LOOK BEHIND YOU!', ability: 'Clinging', stealthOk: false,
  desc: 'It clings to your back and talks. While it is out, anyone who sees your back for one second makes you dry up and die, and their screen closes in as they look. Then you play as Cheap Trick: you jump on their back and stay there until they die or somebody sees their back. Out on your own back: click for your own fists, hold right click to look behind you, 1 shout for everyone to look, 2 trash talk. On theirs: click slaps their head, Q is a drum solo, 1 hangs in their face, 2 trash talks, 3 makes everyone look, 4 calls stray dogs and cats, hold R to let go.'
};
if (!ARROW_POOL.includes('ct')) ARROW_POOL.push('ct');
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.ct = '#a3b51f';
if (typeof PILOT !== 'undefined') PILOT.ct = { no: 'Cheap Trick is stuck to a back. It can\'t go anywhere by itself.' };

/* ---------------- what it says ---------------- */
const CT_SAY = {
  /* to whoever it's riding */
  ride: [
    "Is that how you walk? In public? Okay?",
    "I've ridden better backs. I've ridden better BUSES.",
    "Run faster! I'm getting bored, okay?",
    "Everybody's looking at you. I made sure of it.",
    "Don't turn around. Actually, do. Do it. Okay?",
    "Nice shoes. Did the shame come free with them?",
    "I could do this all day. I AM doing this all day.",
    "You breathe so loud. Do you have to?",
    "Left! No, your OTHER left, genius.",
    "Even your shadow wants to walk with somebody else.",
    "I've met noodles with more backbone. I'd know, okay?",
    "When you trip, trip forward. I like my view.",
    "Your aim is adorable. Like a baby throwing soup.",
    "Your mother called. She asked for me.",
    "THAT was the plan? I was here for it and I'm embarrassed.",
    "Somebody smells like wet cardboard, and it isn't me. Okay?",
    "Quick question: is this your whole personality?",
    "You missed a spot. All of it. You missed all of it.",
    "I told that dog about you. The dog agreed with me.",
    "Keep your back to the wall. Go on. I've got ALL day.",
    "Ooh, scary. Do that face again. Do it, okay?",
    "I'd leave, but then who would remind you?",
    "Your haircut is the scariest thing on this street, and I'M here.",
    "Wow. You really can fall up stairs."
  ],
  /* shouted at a stranger, in the voice of whoever's back it is */
  insult: [
    "HEY, YOU! YEAH! WHO DRESSED YOU, A STORM?",
    "YOU WALK LIKE YOU OWE THE PAVEMENT MONEY!",
    "NICE FACE! DID IT COME WITH INSTRUCTIONS?",
    "EXCUSE ME! YOUR WHOLE THING? HATE IT!",
    "YOU! I BET YOUR PLANTS ARE DISAPPOINTED IN YOU!",
    "I'VE SEEN BETTER LEGS ON A TABLE!",
    "HEY! EVEN YOUR SANDWICH LOOKS SAD TO SEE YOU!",
    "SMELLS LIKE SOMEBODY LOST A BET WITH A FISH!"
  ],
  here: ["HEY! OVER HERE! LOOK AT THIS BACK!", "EVERYONE! TURN AROUND! FREE SHOW!", "LOOK! LOOK BEHIND THEM! OKAY?", "YOO-HOO! UP HERE! LOOK AT MEEE!"],
  own: ["HEY! LOOK AT MY BACK!", "SOMEBODY LOOK AT MY BACK! PLEASE!", "THERE'S SOMETHING ON MY BACK! LOOK!", "IS THERE A STAIN? CHECK MY BACK!"],
  /* muttered to its owner when it's bored */
  bored: ["Psst. Turn around. Show them. Okay?", "Nobody would mind if they saw me. Try it.", "I like that one's back better than yours.", "So is this it? This is what you do all day?", "Walk backwards into that crowd. For me. Okay?", "You're sweating. Is it me? It's me."]
};

/* ======================= the little horror itself ======================= */
const CTM = {
  _m: new Map(),
  mats(standId, skinId) {
    const key = standId + '|' + (skinId || ''); if (this._m.has(key)) return this._m.get(key);
    const sk = skinId && STAND_SKINS[skinId], pal = sk ? sk.pal : STANDS.ct.pal, mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
    const S = (c, r = 0.55, m = 0, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m, emissive: c, emissiveIntensity: 0.07 }, o));
    const body = pal[0], dark = sk ? mix(pal[1], '#1a1410', 0.35) : pal[1], blue = sk ? pal[2] : '#306f95', jaw = sk ? mix(pal[1], body, 0.3) : '#756e4b', eye = pal[2], pink = sk ? mix(pal[2], '#ffffff', 0.35) : '#e58f96';
    const line = mix(dark, '#120c08', 0.45), head = Tex.make(1024, 512, (g, w, hh) => {
      g.fillStyle = body; g.fillRect(0, 0, w, hh);
      { const gr = g.createLinearGradient(0, 120, 0, hh); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(60,35,15,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); }
      // the pink star on the crown
      const tips = [146, 366, 560, 768, 958]; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 92); for (let i = 0; i < tips.length; i++) { const x = tips[i], px = i ? tips[i - 1] : -66; g.quadraticCurveTo((x + px) / 2 + 12, 66, x - 10, 150 + (i < 2 ? 14 : 0)); g.lineTo(x + 2, 160 + (i < 2 ? 16 : 0)); } g.quadraticCurveTo(1010, 80, w, 92); g.lineTo(w, 0); g.closePath(); g.fillStyle = pink; g.fill(); g.lineWidth = 7; g.strokeStyle = line; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(256, 66, 150, 15, 0, 0, TAU); g.fill();
      for (const s of [-1, 1]) {
        const cx = 256 + s * 76;
        // claw marks for eyebrows, and the stain under each eye
        g.fillStyle = dark; for (const [ox, k] of [[-22, 1], [12, 0.82]]) { g.beginPath(); g.moveTo(cx + s * ox, 226); g.quadraticCurveTo(cx + s * (ox - 26) * 1, 196, cx + s * (ox + 10), 226 - 62 * k); g.quadraticCurveTo(cx + s * (ox + 2), 200, cx + s * (ox + 17), 226); g.closePath(); g.fill(); }
        g.strokeStyle = mix(jaw, '#203018', 0.35); g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + s * 8, 276); for (let i = 1; i <= 8; i++) g.lineTo(cx + s * 8 + (i % 2 ? 5 : -5), 276 + i * 8); g.stroke();
        g.strokeStyle = 'rgba(70,45,20,0.45)'; g.lineWidth = 3; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(cx - 42, 292 + i * 9); g.quadraticCurveTo(cx, 304 + i * 11, cx + 42, 292 + i * 9); g.stroke(); }
      }
    }, { repeat: false });
    const iris = Tex.make(128, 64, (g, w, hh) => { g.fillStyle = eye; g.fillRect(0, 0, w, hh); g.fillStyle = mix(eye, '#05081c', 0.6); for (let i = 0; i < 16; i++) g.fillRect(i * 8 + 2, 0, 3, hh); }, { repeat: false });
    const X = {
      body: S(body, 0.5), dark: S(dark, 0.5), blue: S(blue, 0.4, 0.15), jaw: S(jaw, 0.42, 0.35), jawIn: S(mix(jaw, '#000000', 0.45), 0.6, 0.2, { side: THREE.DoubleSide }), hole: S('#15110c', 0.9), strap: S(mix(dark, body, 0.25), 0.6), knee: S(mix(body, '#fff3d0', 0.45), 0.4), tooth: S('#f4eed8', 0.35), mouth: S('#43204a', 0.5, 0, { side: THREE.DoubleSide }), tongue: S('#a8506e', 0.4), cloth: S(mix(body, '#dfe6de', 0.7), 0.8), cup: S(mix(body, '#8a5d46', 0.3), 0.4), steel: S('#9aa4ad', 0.35, 0.6),
      head: new THREE.MeshStandardMaterial({ map: head, roughness: 0.45, emissive: '#ffffff', emissiveMap: head, emissiveIntensity: 0.06 }), eye: new THREE.MeshStandardMaterial({ map: iris, roughness: 0.15, emissive: '#ffffff', emissiveMap: iris, emissiveIntensity: 0.55 }), lid: S(mix(body, '#6a4a2a', 0.18), 0.5), rim: S(line, 0.7)
    };
    this._m.set(key, X); return X;
  },
  cone(len, r) { const g = new THREE.ConeGeometry(r, len, 8); g.translate(0, len / 2, 0); return g; },
  /* a skirt of melted drips */
  drips(par, m, r, y, n, len, w, ph = 0) { for (let i = 0; i < n; i++) { const a = (i + ph) / n * TAU, L = len * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3 + ph * 5))), c = mesh(capsule(w, L, 8), m, par, Math.sin(a) * r, y - L / 2, Math.cos(a) * r * 0.86); c.rotation.set(Math.cos(a) * -0.16, 0, Math.sin(a) * 0.16); } },
  limb(par, X, S, l1, l2, r1, r2, r3) {
    const L = { S: S.clone(), l1, l2, up: grp(par), lo: grp(par), end: grp(par) }; for (const k of ['up', 'lo', 'end']) L[k].userData.dyn = true;
    const tube = (g, a, b, len) => { const m = mesh(new THREE.CylinderGeometry(a, b, len, 14), X.body, g, 0, -len / 2, 0); mesh(new THREE.SphereGeometry(a, 14, 10), X.body, g, 0, 0, 0); return m; };
    tube(L.up, r1, r2, l1); { const b = mesh(new THREE.SphereGeometry(r1 * 1.18, 14, 10), X.body, L.up, 0, -l1 * 0.36, 0.002); b.scale.set(1, 1.7, 1); }
    tube(L.lo, r2 * 1.08, r3, l2); { const b = mesh(new THREE.SphereGeometry(r2 * 1.16, 14, 10), X.body, L.lo, 0, -l2 * 0.28, -0.003); b.scale.set(1, 1.6, 1); }
    return L;
  },
  hand(L, X, s) {
    const g = L.end, palm = mesh(new THREE.SphereGeometry(0.033, 16, 12), X.body, g, 0, -0.024, 0); palm.scale.set(1.12, 1.05, 0.55);
    const band = mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.03, 16), X.blue, L.lo, 0, -L.l2 + 0.018, 0); band.castShadow = false;
    const fing = (x, y, a, len, r) => { const f = grp(g, x, y, 0); f.rotation.z = a; mesh(capsule(r, len * 0.5, 8), X.body, f, 0, -len * 0.28, 0); const b = grp(f, 0, -len * 0.56, 0); b.rotation.x = -0.35; mesh(capsule(r * 0.94, len * 0.32, 8), X.body, b, 0, -len * 0.2, 0); const t = grp(b, 0, -len * 0.46, 0); const c = mesh(new THREE.CylinderGeometry(0.0155, 0.0185, 0.014, 16), X.cup, t, 0, 0, 0.003); c.rotation.x = Math.PI / 2; const q = mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.004, 12), X.strap, t, 0, 0, 0.0115); q.rotation.x = Math.PI / 2; const o = mesh(new THREE.TorusGeometry(0.0155, 0.0028, 6, 16), X.body, t, 0, 0, 0.0105); o.castShadow = q.castShadow = false; };
    [-0.42, -0.14, 0.15, 0.44].forEach((a, i) => fing((i - 1.5) * 0.017, -0.048, a, 0.062 - Math.abs(i - 1.5) * 0.005, 0.0082)); fing(s * 0.028, -0.014, s * 1.15, 0.05, 0.0088);
  },
  foot(L, X) {
    const g = L.end, f = mesh(new THREE.SphereGeometry(0.032, 14, 10), X.body, g, 0, -0.036, 0.004); f.scale.set(0.92, 1.75, 0.62); mesh(new THREE.SphereGeometry(0.024, 12, 8), X.body, g, 0, 0.006, -0.006);
    for (let i = 0; i < 4; i++) { const t = grp(g, (i - 1.5) * 0.0155, -0.082, 0.002); t.rotation.z = (i - 1.5) * 0.24; mesh(capsule(0.0082, 0.02, 8), X.body, t, 0, -0.012, 0); mesh(new THREE.SphereGeometry(0.0105, 10, 8), X.body, t, 0, -0.026, 0); }
    // straps, and the bald round kneecap
    for (const [p, y, r] of [[L.up, -L.l1 * 0.78, 0.034], [L.lo, -L.l2 * 0.2, 0.032]]) { const t = mesh(new THREE.TorusGeometry(r, 0.0052, 6, 20), X.strap, p, 0, y, 0); t.rotation.x = Math.PI / 2; t.castShadow = false; }
    const k = mesh(new THREE.SphereGeometry(0.031, 16, 12), X.knee, L.lo, 0, 0.002, 0.012); k.scale.set(1, 1.05, 0.95);
  },
  model(standId, skinId) {
    const X = this.mats(standId, skinId), root = new THREE.Group(), B = grp(root); B.userData.dyn = true;
    const lathe = (pts, m, par, sz = 0.84, seg = 24) => { if (pts[0][1] > pts[pts.length - 1][1]) pts = pts.slice().reverse(); const q = mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), m, par); q.scale.set(1, 1, sz); return q; };
    // the body: narrow hips, a pinched waist with folds, a small ribcage
    lathe([[0.001, -0.065], [0.05, -0.06], [0.078, -0.03], [0.08, 0.0], [0.066, 0.045], [0.06, 0.075], [0.07, 0.11], [0.09, 0.155], [0.096, 0.2], [0.082, 0.245], [0.048, 0.275], [0.04, 0.31]], X.body, B);
    for (const y of [0.05, 0.085]) { const t = mesh(new THREE.TorusGeometry(0.063, 0.003, 5, 26), X.strap, B, 0, y, 0); t.rotation.x = Math.PI / 2; t.scale.y = 0.86; t.castShadow = false; }
    lathe([[0.044, 0.285], [0.075, 0.262], [0.108, 0.222], [0.119, 0.19], [0.112, 0.186]], X.dark, B); this.drips(B, X.dark, 0.111, 0.196, 11, 0.066, 0.0155);
    lathe([[0.076, 0.016], [0.094, 0.014], [0.099, -0.012], [0.092, -0.038]], X.dark, B); { const t = mesh(new THREE.TorusGeometry(0.09, 0.014, 8, 26), X.dark, B, 0, 0.006, 0); t.rotation.x = Math.PI / 2; t.scale.y = 0.86; } this.drips(B, X.dark, 0.09, -0.024, 10, 0.09, 0.0165, 0.4);
    lathe([[0.001, -0.074], [0.056, -0.07], [0.087, -0.034], [0.084, 0.0]], X.cloth, B);
    // collar with studs
    { const t = mesh(new THREE.TorusGeometry(0.052, 0.015, 8, 26), X.blue, B, 0, 0.292, 0); t.rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, c = mesh(new THREE.ConeGeometry(0.0085, 0.03, 8), X.steel, B, Math.sin(a) * 0.07, 0.29, Math.cos(a) * 0.07); c.rotation.set(Math.PI / 2, 0, 0); c.lookAt(B.position.clone().add(V3(Math.sin(a), 0.29, Math.cos(a)))); c.rotateX(Math.PI / 2); } }
    // the head
    const H = grp(B, 0, 0.3, 0.012); H.userData.dyn = true; const sk = mesh(new THREE.SphereGeometry(0.16, 40, 28), X.head, H, 0, 0.178, 0); sk.scale.set(1, 1.04, 0.98); sk.userData.dyn = true;
    const lids = [];
    for (const s of [1, -1]) {
      const e = grp(H, s * 0.069, 0.172, 0.134); e.rotation.set(-0.02, s * 0.44, s * 0.1);
      const d = mesh(new THREE.SphereGeometry(0.036, 18, 12), X.rim, e, 0, -0.001, -0.005); d.scale.set(1.25, 0.66, 0.5); const b = mesh(new THREE.SphereGeometry(0.034, 20, 14), X.eye, e, 0, 0, 0); b.scale.set(1.18, 0.52, 0.56); b.userData.dyn = true;
      const l = grp(e, 0, 0.002, 0); l.userData.dyn = true; const u = mesh(new THREE.SphereGeometry(0.037, 18, 10, 0, TAU, 0, Math.PI / 2), X.lid, l, 0, 0, -0.002); u.scale.set(1.2, 0.66, 0.64); l.rotation.x = 0.5; lids.push(l);
    }
    // the mouth: dark inside, teeth hanging from the lip
    { const c = mesh(new THREE.SphereGeometry(0.128, 24, 14), X.mouth, H, 0, 0.078, 0.022); c.scale.set(1, 0.36, 0.98); }
    for (let i = 0; i < 8; i++) { const a = (i - 3.5) * 0.235, t = mesh(this.cone(0.02 + (i % 2) * 0.007, 0.0075), X.tooth, H, Math.sin(a) * 0.146, 0.103 + Math.abs(a) * 0.016, Math.cos(a) * 0.143); t.rotation.x = Math.PI; t.castShadow = false; }
    // the machine strapped round its jaw: a band behind, a drum at each ear, and the chin that opens
    const band = (par, y0, y1, r0, r1, a0, len, m) => { const c = mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, 30, 1, true, a0, len), m, par, 0, (y0 + y1) / 2, 0); return c; };
    band(H, 0.012, 0.128, 0.152, 0.174, Math.PI * 0.46, Math.PI * 1.08, X.jaw); band(H, 0.012, 0.128, 0.148, 0.17, Math.PI * 0.46, Math.PI * 1.08, X.jawIn);
    for (let i = 0; i < 6; i++) { const a = Math.PI * (0.62 + i * 0.152), q = mesh(new THREE.BoxGeometry(0.017, 0.066, 0.012), X.hole, H, Math.sin(a) * 0.163, 0.07, Math.cos(a) * 0.163); q.rotation.y = a; q.castShadow = false; }
    for (const s of [1, -1]) {
      const e = grp(H, s * 0.172, 0.094, -0.004); e.rotation.z = -s * 0.1; const c = (r0, r1, l, x, m) => { const q = mesh(new THREE.CylinderGeometry(r1, r0, l, 26), m, e, s * x, 0, 0); q.rotation.z = -s * Math.PI / 2; return q; };
      c(0.068, 0.062, 0.05, 0.004, X.jaw); c(0.062, 0.067, 0.018, 0.037, X.jaw); c(0.05, 0.05, 0.004, 0.0455, X.hole); c(0.02, 0.026, 0.012, 0.044, X.jaw); const t = mesh(new THREE.TorusGeometry(0.057, 0.0085, 8, 28), X.jaw, e, s * 0.046, 0, 0); t.rotation.y = Math.PI / 2;
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = mesh(new THREE.BoxGeometry(0.03, 0.008, 0.015), X.hole, e, s * 0.004, Math.cos(a) * 0.0645, Math.sin(a) * 0.0645); q.rotation.x = a; q.castShadow = false; }
    }
    const J = grp(H, 0, 0.1, -0.01); J.userData.dyn = true; const a0 = -Math.PI * 0.53, al = Math.PI * 1.06;
    band(J, -0.108, 0.0, 0.134, 0.17, a0, al, X.jaw); band(J, -0.108, 0.0, 0.13, 0.156, a0, al, X.jawIn);
    { const r = mesh(new THREE.RingGeometry(0.154, 0.1715, 30, 1, 0, al), X.jaw, J, 0, 0, 0); r.rotation.set(-Math.PI / 2, 0, 0); r.rotation.z = Math.PI * 1.5 - al / 2; const b = mesh(new THREE.TorusGeometry(0.1335, 0.0075, 6, 28, al), X.jaw, J, 0, -0.108, 0); b.rotation.set(-Math.PI / 2, 0, 0); b.rotation.z = Math.PI * 1.5 - al / 2; const f = mesh(new THREE.CircleGeometry(0.133, 28, 0, al), X.jawIn, J, 0, -0.106, 0); f.rotation.set(-Math.PI / 2, 0, 0); f.rotation.z = Math.PI * 1.5 - al / 2; }
    for (let i = 0; i < 8; i++) { const a = (i - 3.5) * 0.33, q = mesh(new THREE.BoxGeometry(0.018, 0.062, 0.012), X.hole, J, Math.sin(a) * 0.1525, -0.058, Math.cos(a) * 0.1525); q.rotation.set(0, a, 0); q.rotateX(-0.3); q.castShadow = false; }
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.29, t = mesh(this.cone(0.022 + ((i + 1) % 2) * 0.008, 0.0078), X.tooth, J, Math.sin(a) * 0.161, -0.002, Math.cos(a) * 0.161); t.castShadow = false; }
    { const t = mesh(new THREE.SphereGeometry(0.07, 16, 10), X.tongue, J, 0, -0.022, 0.045); t.scale.set(0.85, 0.28, 1.15); }
    const arm = s => { const L = this.limb(B, X, V3(s * 0.088, 0.228, 0), 0.155, 0.155, 0.027, 0.022, 0.018); this.hand(L, X, s); return L; }, leg = s => { const L = this.limb(B, X, V3(s * 0.052, -0.045, 0), 0.175, 0.17, 0.036, 0.028, 0.02); this.foot(L, X); return L; };
    const m = { root, B, head: H, jaw: J, lids, armL: arm(1), armR: arm(-1), legL: leg(1), legR: leg(-1), kind: 'ct', kit: 'ct', blink: 2, open: 0.1, tT: 0, T: null, preview: { s: 1.75, y: 0.95 }, idle(t, dt) { CTM.idle(this, t, dt || 1 / 60); } };
    if (typeof weldStand === 'function') weldStand(B); this.idle(m, 0, 1); return m;
  },
  face(m, t, dt, talk = 0, look) {
    if ((m.blink -= dt) < -0.16) m.blink = rand(2.2, 5); const bl = m.blink < 0 ? Math.sin(clamp(-m.blink / 0.16, 0, 1) * Math.PI) : 0; for (const l of m.lids) l.rotation.x = 0.5 + Math.sin(t * 0.6) * 0.08 + bl * 0.9 - talk * 0.18;
    const want = 0.07 + Math.sin(t * 1.7) * 0.02 + (talk > 0 ? talk * (0.1 + 0.34 * Math.abs(Math.sin(t * 15.5) * Math.sin(t * 6.1 + 1))) : 0); m.open = damp(m.open, want, 26, dt); m.jaw.rotation.x = m.open;
    const ly = look ? look[0] : Math.sin(t * 0.7) * 0.3, lp = look ? look[1] : 0; m.head.rotation.set(damp(m.head.rotation.x, lp + talk * Math.sin(t * 9) * 0.07, 14, dt), damp(m.head.rotation.y, ly + talk * Math.sin(t * 5.3) * 0.12, 14, dt), damp(m.head.rotation.z, Math.sin(t * 1.1) * 0.08 + talk * Math.sin(t * 7.7) * 0.1, 14, dt));
  },
  /* on show, by itself: crouched in the air with its sticky hands up */
  idle(m, t, dt) {
    const b = Math.sin(t * 2) * 0.012; m.B.position.y = b; m.B.rotation.set(0, Math.sin(t * 0.8) * 0.16, 0); this.face(m, t, dt, Math.sin(t * 0.45) > 0.55 ? 1 : 0);
    for (const [L, s] of [[m.armL, 1], [m.armR, -1]]) HUtil.ik(L, V3(s * (0.265 + Math.sin(t * 1.6 + s) * 0.012), 0.262 + Math.sin(t * 2.1 + s) * 0.02, 0.09), V3(s * 0.7, -1, -0.1), HUtil.basis(V3(s * 0.35, 1, 0.12), V3(s * -0.1, -0.1, 1)));
    HUtil.ik(m.legL, V3(0.11, -0.335 + Math.sin(t * 2) * 0.01, 0.06), V3(0.75, 0.2, 1), HUtil.basis(V3(0.2, -0.55, 0.9), V3(0, 1, 0.5).negate())); HUtil.ik(m.legR, V3(-0.1, -0.3 + Math.sin(t * 2 + 1) * 0.01, 0.1), V3(-0.8, 0.3, 1), HUtil.basis(V3(-0.2, -0.65, 0.85), V3(0, 1, 0.5).negate()));
  },
  /* on somebody. A: where their chest, shoulders and head are. o: lean, up, look, act, k, side, face, talk */
  ride(m, A, o, t, dt) {
    const q = A.q, X = V3(1, 0, 0).applyQuaternion(q), Y = V3(0, 1, 0).applyQuaternion(q), Z = V3(0, 0, 1).applyQuaternion(q), at = (x, y, z) => V3().addScaledVector(X, x * A.s).addScaledVector(Y, y * A.s).addScaledVector(Z, z * A.s), L = o.lean || 0, F = smooth(clamp(o.face || 0, 0, 1));
    const bob = Math.sin(t * 2.4) * 0.006, p0 = A.chest.clone().add(at(L * 0.07, -0.13 + (o.up || 0) * 0.16 + bob, -0.185 + Math.abs(L) * 0.15)), q0 = q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1 + (o.up || 0) * 0.2, 0, -L * 0.42)));
    if (F > 0) {
      // up over their head and down the front, upside down
      const HH = 0.3 + 0.155, p1 = A.head.clone().add(at(Math.sin(t * 1.9) * 0.025, 0.1 + HH, 0.35)), q1 = q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, Math.sin(t * 1.9) * 0.16)));
      p0.lerp(p1, F).add(at(0, Math.sin(F * Math.PI) * 0.22, 0)); q0.slerp(q1, F);
    }
    m.root.position.copy(p0); m.root.quaternion.copy(q0); m.root.scale.setScalar(A.s * (o.grow == null ? 1 : Math.max(0.01, o.grow))); m.B.position.set(0, 0, 0); m.B.rotation.set(0, 0, 0); m.root.updateMatrixWorld(true);
    const inv = m.root.matrixWorld.clone().invert(), loc = p => p.applyMatrix4(inv), k = o.k || 0, hd = A.head.clone().add(at(0, 0.09, 0)), act = o.act || '', side = o.side || 1;
    const hands = {};
    for (const s of [1, -1]) {
      const sh = s > 0 ? A.shL : A.shR; let p = sh.clone().add(at(-s * 0.035, 0.055 + Math.sin(t * 3 + s) * 0.003, 0.075)), f = V3(-s * 0.12, -0.6, 0.8), n = V3(0, -0.8, -0.6), pole = V3(s, -0.55, -0.2), fast = 16;
      if (F > 0.3) { p = hd.clone().add(at(s * 0.135, 0.0, 0.07)); f = V3(0, 0.35, 0.95); n = V3(-s, 0, 0.1); pole = V3(s, 0.1, -0.5); }
      else if (act === 'slap' && s === side) { const a = hd.clone().add(at(s * 0.17, 0.44, -0.07)), b = hd.clone().add(at(s * 0.02, 0.165, 0.03)); p = k < 0.4 ? p.lerp(a, smooth(k / 0.4)) : k < 0.56 ? a.lerp(b, ((k - 0.4) / 0.16) ** 2) : b.lerp(p, smooth((k - 0.56) / 0.44)); f = V3(-s * 0.2, -0.15, 1); n = V3(0, -1, 0); fast = 60; }
      else if (act === 'drum') { p = hd.clone().add(at(s * 0.075, 0.165 + 0.15 * Math.max(0, Math.sin(t * 25 + (s > 0 ? 0 : Math.PI))), 0.03)); f = V3(-s * 0.15, -0.25, 1); n = V3(0, -1, 0); fast = 60; }
      else if (act === 'here' && s === side) { p = hd.clone().add(at(s * 0.2 + Math.sin(t * 13) * 0.11, 0.42, 0)); f = V3(Math.sin(t * 13) * 0.5, 1, 0); n = V3(0, 0, 1); fast = 24; }
      else if (act === 'dogs' && s === side) { p = hd.clone().add(at(s * 0.05, 0.08, 0.16)); f = V3(-s * 0.6, 0.2, -0.6); n = V3(0, 0, -1); }
      else if (o.talk > 0 && s === side) { const j = Math.max(0, Math.sin(t * 8)); p = hd.clone().add(at(s * (0.2 - j * 0.04), 0.02 + Math.sin(t * 5) * 0.04, 0.06 + j * 0.04)); f = V3(-s * 0.9, 0.1, 0.45); n = V3(0, -1, 0); }
      hands[s] = { p: loc(p), q: HUtil.basis(f, n), pole, fast };
    }
    if (!m.T) m.T = { 1: { p: hands[1].p.clone(), q: hands[1].q.clone() }, '-1': { p: hands[-1].p.clone(), q: hands[-1].q.clone() } };
    for (const s of [1, -1]) { const T = m.T[s], w = hands[s], e = 1 - Math.exp(-w.fast * dt); T.p.lerp(w.p, e); T.q.slerp(w.q, e); HUtil.ik(s > 0 ? m.armL : m.armR, T.p, w.pole, T.q); }
    // legs: clamped round their waist, or hooked over their head while it hangs
    for (const [G, s] of [[m.legL, 1], [m.legR, -1]]) { const a = V3(s * 0.145, -0.1 + Math.sin(t * 2 + s) * 0.004, 0.235), b = V3(s * 0.1, 0.05, -0.2); HUtil.ik(G, a.lerp(b, F), V3(s, F > 0.5 ? -0.8 : 0.45, 0.15), HUtil.basis(V3(-s * 0.75, -0.35, 0.55).lerp(V3(0, 0.3, -1), F), V3(-s * 0.3, 0.2, -1).lerp(V3(0, -1, 0), F))); }
    this.face(m, t, dt, o.talk || 0, o.look);
  },
  /* where everything is on a body */
  _v: new THREE.Vector3(),
  anchor(hum) {
    const j = hum.j, w = o => { o.updateWorldMatrix(true, false); return V3().setFromMatrixPosition(o.matrixWorld); }, q = new THREE.Quaternion(), p = V3(), s = V3(), chest = w(j.chest); j.chest.matrixWorld.decompose(p, q, s); return { chest, q, shL: w(j.shL), shR: w(j.shR), head: w(j.head), s: clamp(s.y, 0.2, 3) };
  },
  /* me: there's no body of mine in my own game, so work it out from where I stand */
  anchorMe() {
    const P = Player, k = clamp((R.camera.position.y - P.pos.y) / 1.62, 0.3, 1.1), q = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), P.yaw + Math.PI), at = (x, y, z) => V3(x, y, z).applyQuaternion(q).add(P.pos); return { chest: at(0, 1.16 * k, 0), q, shL: at(0.17, 1.38 * k, 0), shR: at(-0.17, 1.38 * k, 0), head: at(0, 1.52 * k, 0.02), s: 1 };
  },
  anchorAt(p, yaw, y) { const q = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), yaw), at = (x, u, z) => V3(x, u, z).applyQuaternion(q).add(p); return { chest: at(0, y + 0.16, 0.2), q, shL: at(0.2, y + 0.02, 0.42), shR: at(-0.2, y + 0.02, 0.42), head: at(0, y + 0.4, 0.3), s: 1.05 }; }
};

/* ======================= what's on screen ======================= */
const CTUI = {
  el: null,
  ui() {
    if (this.el) return this.el;
    document.head.append(h('style', {}, `
body.ctr #standHud,body.ctr #ammo,body.ctr #hotbar,body.ctr #interact,body.ctr #vitals{display:none!important}
#ctVig{position:fixed;inset:0;pointer-events:none;opacity:0;z-index:6}
#ctEye{position:fixed;left:50%;top:max(23%,188px);transform:translateX(-50%);pointer-events:none;display:none;flex-direction:column;align-items:center;gap:5px;z-index:8;font:900 12px Nunito,sans-serif;letter-spacing:.12em;color:#f3f6cf;text-shadow:0 1px 3px #000;text-align:center}
#ctEye .b{width:190px;height:8px;border-radius:5px;background:#000a;border:1px solid #c3d13a66;overflow:hidden}#ctEye .b i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8c9c1c,#e6f06a)}
#ctEye svg{width:44px;height:26px;filter:drop-shadow(0 1px 3px #000)}
#ctRide{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);pointer-events:none;display:none;flex-direction:column;align-items:center;gap:8px;z-index:8;font:800 12px Nunito,sans-serif;color:#f3f6cf}
#ctRide .n{font:900 19px 'Dela Gothic One',sans-serif;color:#d7e35a;text-shadow:0 2px 0 #1c2204}
#ctRide .h{width:230px;height:9px;border-radius:5px;background:#000a;border:1px solid #fff3;overflow:hidden}#ctRide .h i{display:block;height:100%;background:#e2574c}
#ctRide .k{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:720px}#ctRide .k>div{position:relative;overflow:hidden;padding:5px 10px;border-radius:8px;background:#12160acc;border:1px solid #a3b51f66;white-space:nowrap}#ctRide .k b{color:#e6f06a;margin-right:6px}#ctRide .k i{position:absolute;left:0;bottom:0;height:3px;background:#c3d13a;width:100%}#ctRide .k .off{opacity:.45}
#ctRide .q{font-size:13px;letter-spacing:.06em;text-shadow:0 1px 3px #000}
#ctSub{position:fixed;left:50%;bottom:190px;transform:translateX(-50%);pointer-events:none;display:none;max-width:min(640px,84vw);padding:8px 16px;border-radius:12px;background:#12160acc;border:1px solid #a3b51f88;z-index:8;font:800 17px Nunito,sans-serif;color:#f7f5dd;text-align:center}#ctSub b{color:#c3d13a;margin-right:8px}`));
    const eye = '<svg viewBox="0 0 44 26"><path d="M2 13 Q22 -6 42 13 Q22 32 2 13Z" fill="#f3f6cf" stroke="#20260a" stroke-width="2.5"/><circle cx="22" cy="13" r="7.5" fill="#7f8f17"/><circle cx="22" cy="13" r="3.4" fill="#12160a"/></svg>';
    const e = this.el = { vig: h('div', { id: 'ctVig' }), eye: h('div', { id: 'ctEye' }), ride: h('div', { id: 'ctRide' }), sub: h('div', { id: 'ctSub' }) };
    e.eye.innerHTML = eye; e.et = h('div'); e.eb = h('i'); e.eye.append(e.et, h('div', { class: 'b' }, e.eb)); e.n = h('div', { class: 'n' }); e.hb = h('i'); e.hw = h('div', { class: 'h' }, e.hb); e.k = h('div', { class: 'k' }); e.q = h('div', { class: 'q' }); e.ride.append(e.n, e.hw, e.k, e.q); e.sb = h('b'); e.st = h('span'); e.sub.append(e.sb, e.st); document.body.append(e.vig, e.eye, e.ride, e.sub); return e;
  },
  vig(k) { if (!this.el && k <= 0) return; const e = this.ui(), v = clamp(k, 0, 1), s = v.toFixed(2); if (this._v === s) return; this._v = s; e.vig.style.opacity = v <= 0.01 ? 0 : clamp(0.25 + v * 0.85, 0, 1); const a = 62 - v * 52, b = 118 - v * 62; e.vig.style.background = `radial-gradient(ellipse at center,rgba(20,24,4,0) ${a.toFixed(1)}%,rgba(34,40,8,.82) ${((a + b) / 2).toFixed(1)}%,rgba(6,7,1,.98) ${b.toFixed(1)}%)`; },
  eye(on, text, k) { if (!this.el && !on) return; const e = this.ui(); e.eye.style.display = on ? 'flex' : 'none'; if (!on) return; if (e.et.textContent !== text) e.et.textContent = text; e.eb.style.width = (clamp(k, 0, 1) * 100).toFixed(0) + '%'; e.eb.parentNode.style.display = k > 0.015 ? 'block' : 'none'; e.eye.firstChild.style.display = k > 0.015 ? 'block' : 'none'; },
  sub(who, text, t = 3.2) { const e = this.ui(); e.sb.textContent = who; e.st.textContent = text; e.sub.style.display = 'block'; this.subT = t; },
  tick(dt) { if (this.subT > 0 && (this.subT -= dt) <= 0 && this.el) this.el.sub.style.display = 'none'; },
  hide() { if (!this.el) return; this.vig(0); this.eye(false); this.el.ride.style.display = 'none'; document.body.classList.remove('ctr'); this.el.sub.style.display = 'none'; this.subT = 0; }
};

/* ======================= who can see a back? ======================= */
const CTSee = {
  /* B: pos, f (the way they face), c (the middle of their back) */
  of(pos, yaw, player) { const f = player ? V3(-Math.sin(yaw), 0, -Math.cos(yaw)) : V3(Math.sin(yaw), 0, Math.cos(yaw)); return { pos, f, c: pos.clone().add(V3(0, 1.18, 0)).addScaledVector(f, -0.2) }; },
  behind(B, eye) { const d = V3(eye.x - B.c.x, 0, eye.z - B.c.z), L = d.length(); return L < 0.35 ? false : d.dot(B.f) / L < -0.28; },
  /* me, with my own eyes */
  mine(B) {
    if (Player.downed || Player.out || !Game.fps) return false; const eye = R.camera.position, d = B.c.clone().sub(eye), L = d.length(); if (L > 15 || L < 0.2 || !this.behind(B, eye)) return false;
    if (d.dot(Player.forward()) / L < (L < 3 ? 0.87 : L < 6 ? 0.94 : 0.968)) return false; return losClear(eye, B.c.clone().addScaledVector(B.f, -0.08));
  },
  /* any NPC in this game */
  npc(B, skip) {
    const t = p => losClear(p, B.c.clone().addScaledVector(B.f, -0.08)), see = (e, range) => { const q = e.headPos ? e.headPos() : e.pos.clone().add(V3(0, 1.6, 0)), dx = B.c.x - q.x, dz = B.c.z - q.z, L = Math.hypot(dx, dz); if (L > range || L < 0.4 || Math.abs(B.c.y - q.y) > 3) return false; if ((Math.sin(e.yaw) * dx + Math.cos(e.yaw) * dz) / L < 0.92 || !this.behind(B, q)) return false; return t(q); };
    for (const e of Enemies.list) { if (e === skip || e.dead || e._erased || e.stun > 0 || e.ps === 'cower' || e.type === 'dummy') continue; if (see(e, 11)) return e; }
    if (typeof SK !== 'undefined' && SK.civs) for (const c of SK.civs()) { if (c === skip || c.state >= 3) continue; if (see(c, 10)) return c; }
    return null;
  },
  /* people who were told to look */
  turning: [],
  turn(pos, r, dur, skip, max = 99) {
    const L = Enemies.list.concat(typeof SK !== 'undefined' && SK.civs ? SK.civs() : []).filter(e => e !== skip && HUtil.live(e) && !e._erased && e.type !== 'dummy' && !(e.state === 3 && e.look) && e.ps !== 'cower' && e.ps !== 'hands' && e.pos.distanceTo(pos()) < r).sort((a, b) => a.pos.distanceToSquared(pos()) - b.pos.distanceToSquared(pos())).slice(0, max);
    for (const e of L) { this.turning = this.turning.filter(q => q.e !== e); this.turning.push({ e, pos, t: dur + rand(-0.4, 0.4), d: rand(0.05, 0.35) }); if (e.ow === 'ped' && (e.ps === 'walk' || e.ps === 'idle' || e.ps === 'flee')) { const p = pos(); e.set('idle'); e.idleFor = dur + 0.3; e.lookYaw = Math.atan2(p.x - e.pos.x, p.z - e.pos.z); } }
    return L.length;
  },
  tick(dt) {
    for (let i = this.turning.length - 1; i >= 0; i--) { const q = this.turning[i], e = q.e; if ((q.t -= dt) <= 0 || !HUtil.live(e) || (e.ow === 'ped' && e.ps !== 'idle' && e.ps !== 'clerk')) { this.turning.splice(i, 1); continue; } if ((q.d -= dt) > 0) continue; const p = q.pos(); if (!p) continue; const y = Math.atan2(p.x - e.pos.x, p.z - e.pos.z); e.lookYaw = y; e.yaw = dampAngle(e.yaw, y, 9, dt); if (e.vel) { e.vel.x *= 0.5; e.vel.z *= 0.5; } if (e.root && !e.dead) e.root.rotation.y = e.yaw; }
  }
};

/* ======================= strays ======================= */
const Strays = {
  packs: [], _m: {},
  mat(c) { return this._m[c] || (this._m[c] = MAT.std(c, 0.85)); },
  make(i) {
    const cat = i % 5 > 2, C = (cat ? ['#3a3436', '#c98a4a', '#8b8d93'] : ['#8a5a32', '#c9b28a', '#4a4038', '#b8763c'])[(i * 7 + 3) % (cat ? 3 : 4)], A = this.mat(C), D = this.mat(cat ? '#e9e2d6' : '#2c2320'), N = this.mat('#171313'), g = new THREE.Group(), b = grp(g, 0, 0.3, 0);
    const M = (geo, m, x, y, z, p = b) => mesh(geo, m, p, x, y, z); const bd = M(capsule(0.085, 0.26, 12), A, 0, 0, -0.04); bd.rotation.x = Math.PI / 2; M(new THREE.SphereGeometry(0.105, 14, 10), A, 0, 0.008, 0.13).scale.set(0.95, 1.05, 1);
    const hd = grp(b, 0, 0.11, 0.24); M(new THREE.SphereGeometry(0.078, 16, 12), A, 0, 0.03, 0, hd); const nk = M(capsule(0.055, 0.1, 10), A, 0, -0.03, -0.06, hd); nk.rotation.x = 0.9;
    const sn = M(capsule(cat ? 0.026 : 0.034, cat ? 0.02 : 0.07, 10), cat ? D : A, 0, 0.008, cat ? 0.065 : 0.1, hd); sn.rotation.x = Math.PI / 2; M(new THREE.SphereGeometry(0.014, 8, 6), N, 0, 0.018, cat ? 0.1 : 0.168, hd); const jw = grp(hd, 0, -0.012, 0.045); const jm = M(capsule(0.02, cat ? 0.02 : 0.06, 8), D, 0, -0.008, 0.035, jw); jm.rotation.x = Math.PI / 2;
    for (const s of [1, -1]) { const e = M(new THREE.ConeGeometry(0.026, cat ? 0.06 : 0.075, 8), cat ? A : D, s * 0.045, cat ? 0.1 : 0.085, -0.01, hd); e.rotation.set(cat ? 0 : 0.2, 0, -s * (cat ? 0.2 : 0.75)); M(new THREE.SphereGeometry(0.0105, 8, 6), N, s * 0.033, 0.05, 0.064, hd); }
    const legs = []; for (const [x, z] of [[0.055, 0.13], [-0.055, 0.13], [0.055, -0.17], [-0.055, -0.17]]) { const l = grp(b, x, -0.05, z); M(capsule(0.024, 0.17, 8), A, 0, -0.11, 0, l); M(new THREE.SphereGeometry(0.03, 10, 8), D, 0, -0.225, 0.01, l).scale.set(1, 0.6, 1.2); legs.push(l); }
    const tl = grp(b, 0, 0.05, -0.23); const tm = M(capsule(cat ? 0.015 : 0.02, cat ? 0.24 : 0.15, 8), A, 0, 0.1, 0, tl); tl.rotation.x = -0.6; tm.castShadow = true;
    return { g, b, hd, jw, legs, tl, cat, s: cat ? 0.72 : rand(0.9, 1.12) };
  },
  /* target(): where they're going. bite(p): what a bite does here (or null when somebody else's game decides) */
  start(target, bite, seed = 0.5) {
    const p = target(); if (!p || this.packs.length > 3) return; const P = { t: 0, target, bite, A: [] }, a0 = seed * TAU;
    for (let i = 0; i < 6; i++) { const m = this.make(i + Math.floor(seed * 50)), a = a0 + i / 6 * TAU + rand(-0.3, 0.3), r = rand(10, 14), q = V3(p.x + Math.sin(a) * r, p.y, p.z + Math.cos(a) * r); m.g.position.copy(q); m.g.scale.setScalar(0.01); R.scene.add(m.g); P.A.push({ m, a, p: q, v: rand(6.6, 8.4), ph: rand(0, 6), bt: rand(0.1, 0.9), lg: 0, yaw: a + Math.PI, off: rand(0, TAU) }); }
    this.packs.push(P);
  },
  voice(m, p) { const g = Sfx.distGain(p); if (g < 0.03) return; if (m.cat) Sfx.tone({ freq: rand(650, 800), to: rand(420, 520), type: 'sawtooth', gain: 0.05 * g, dur: 0.32 }); else { for (const d of [0, 0.15]) { Sfx.tone({ freq: rand(300, 420), to: 150, type: 'sawtooth', gain: 0.08 * g, dur: 0.1, delay: d }); Sfx.noise({ type: 'bandpass', freq: 900, q: 1.5, gain: 0.16 * g, dur: 0.07, delay: d }); } } },
  update(dt) {
    for (const P of this.packs.slice()) {
      P.t += dt; const c = P.target(), leave = P.t > 7 || !c; if (c) P.c = c.clone(); if (P.t > 10 || (P.t < 0.1 && !c)) { for (const d of P.A) if (d.m.g.parent) d.m.g.parent.remove(d.m.g); this.packs.splice(this.packs.indexOf(P), 1); continue; }
      for (const d of P.A) {
        const m = d.m, T = leave ? V3(P.c.x + Math.sin(d.a) * 40, P.c.y, P.c.z + Math.cos(d.a) * 40) : V3(P.c.x + Math.sin(d.a + Math.sin(P.t + d.off) * 0.3) * 0.75, P.c.y, P.c.z + Math.cos(d.a + Math.sin(P.t + d.off) * 0.3) * 0.75), v = T.clone().sub(d.p).setY(0), L = v.length(), near = !leave && L < 0.45, sp = near ? 0 : Math.min(d.v, L * 6 + 1.5);
        if (sp > 0 && L > 0.01) d.p.addScaledVector(v.divideScalar(L), Math.min(L, sp * dt)); const fy = floorUnder(V3(d.p.x, Math.max(d.p.y, P.c.y) + 0.6, d.p.z)); d.p.y = damp(d.p.y, Math.abs(fy - P.c.y) < 3 ? fy : P.c.y, 12, dt);
        const yw = near ? Math.atan2(P.c.x - d.p.x, P.c.z - d.p.z) : Math.atan2(v.x, v.z); d.yaw = dampAngle(d.yaw, yw, 12, dt); d.ph += dt * (3 + sp * 2.6);
        if (near) { if ((d.bt -= dt) <= 0) { d.bt = rand(0.75, 1.25); d.lg = 0.3; this.voice(m, d.p); if (P.bite) P.bite(d.p.clone()); FX.particles(d.p.clone().add(V3(0, 0.6, 0)), 3, FX.geo.drop, FX.mat('#8a0f12'), 2, 0.35); } } else if (P.t < 2 && Math.random() < dt * 0.5) this.voice(m, d.p);
        d.lg = Math.max(0, d.lg - dt); const j = Math.sin(clamp(d.lg / 0.3, 0, 1) * Math.PI), run = clamp(sp / 5, 0, 1), gr = Math.min(1, P.t * 3) * (leave ? clamp((10 - P.t) / 0.6, 0, 1) : 1);
        m.g.scale.setScalar(Math.max(0.01, m.s * gr)); m.g.position.set(d.p.x + Math.sin(d.yaw) * j * 0.3, d.p.y + j * 0.42 + Math.abs(Math.sin(d.ph)) * 0.05 * run, d.p.z + Math.cos(d.yaw) * j * 0.3); m.g.rotation.y = d.yaw; m.b.rotation.x = -j * 0.7 + Math.sin(d.ph) * 0.1 * run; m.jw.rotation.x = 0.15 + j * 0.6 + (near ? Math.abs(Math.sin(P.t * 9 + d.off)) * 0.3 : 0); m.tl.rotation.z = Math.sin(P.t * 14 + d.off) * 0.5; m.hd.rotation.z = j * 0.4 * Math.sin(P.t * 40); m.legs.forEach((l, i) => { l.rotation.x = Math.sin(d.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.95 * run; });
      }
    }
  },
  clear() { for (const P of this.packs) for (const d of P.A) if (d.m.g.parent) d.m.g.parent.remove(d.m.g); this.packs.length = 0; }
};

/* ======================= playing as it ======================= */
const CT_ACT = { slap: 0.36, drum: 1.9, face: 3.2, say: 2.2, here: 1.7, dogs: 1.1 };
const CT_CD = { slap: 0.42, drum: 7, face: 9, say: 1.9, here: 8, dogs: 22 };
const CT = {
  S: null, m: null, k: 0, ok: 0, boredT: 25, cool: 0, who: null,
  mode() { const M = Game.mode; return M === OpenWorld || M === Training || (typeof Heist !== 'undefined' && M === Heist && Heist.active); },
  /* is it out, on my own back, where people could see it? */
  own() { return StandCtl.id === 'ct' && StandCtl.summoned && !this.S && !Player.downed && !Player.out && this.mode() && !(Game.mode === OpenWorld && (OpenWorld.car || OpenWorld.downing)); },
  can() { return this.own() && Player.enabled && !(typeof StreetLife !== 'undefined' && StreetLife.tum) && !Player.camLock; },
  say(list, i) { const a = CT_SAY[list] || CT_SAY.ride; return a[((i | 0) % a.length + a.length) % a.length]; },

  /* ---------------- somebody saw my back ---------------- */
  /* to: { p: peer } or { e: NPC } */
  die(to) {
    if (this.S || !this.can()) return; const P = Player, OW = Game.mode === OpenWorld, skin = StandCtl.skin, pos = P.pos.clone(), yaw = P.yaw;
    this.S = { ph: 'die', t: 0, to, n: 0, from: pos, yaw, skin, cam: R.camera.position.clone(), cq: R.camera.quaternion.clone(), lean: 0.7, leanT: 0.7, up: 0, upT: 0, oy: 0, op: -0.08, cd: {}, act: null, face: 0, talk: 0, k: 0, rel: 0, hy: 0, t0: performance.now() };
    P.endAds && P.endAds(); StandCtl.desummon(true); P.holster(true); P.vel.set(0, 0, 0); P.downed = true; P.enabled = false; P.camLock = true; P.hp = Math.max(1, P.hp); R.vmOn = false; HUD.interact(null); this.k = 0;
    if (OW) { OpenWorld.downing = true; OpenWorld.arrestK = 0; Wanted.clear(); R.setFov(OpenWorld.fov); }
    HUD.show({ vitals: false, ammo: false, hotbar: false, xhair: false, stand: false });
    Husk.spawn({ pos, yaw: yaw + Math.PI, hum: makePlayerAvatar(Save.data.ap || DEFAULT_AP, {}) }); HNet.emit({ k: 'cthusk', p: HNet.a(pos), y: +yaw.toFixed(2), o: 1 });
    this.m = CTM.model('ct', skin); R.scene.add(this.m.root); CTUI.ui(); UI.toast('Somebody saw your back.', '', 2200); HTalk.voice(14, null, { pitch: 300 });
  },
  host(to = this.S && this.S.to) {
    if (!to) return null;
    if (to.p) { const rp = HNet.remotes().get(to.p); if (!rp) return null; const car = !!rp.cv; return { rp, dead: !!rp.dn, name: rp.n, hp: clamp(rp.hp / 100, 0, 1), pos: rp.pos, yaw: car ? rp.cv[2] : rp.yaw + Math.PI, car, A: car ? CTM.anchorAt(rp.pos, rp.cv[2], (CAR_TYPES[rp.cv[0]] || {}).h || 1.4) : CTM.anchor(rp.hum) }; }
    const e = to.e; if (!e || !e.root) return null; return { e, dead: !HUtil.live(e) || !!e._erased, name: to.name || (to.name = e.ow === 'cop' ? 'an officer' : e.ow === 'ped' ? 'a passer-by' : e.look ? 'a bystander' : 'a guard'), hp: e.maxHp ? clamp(e.hp / e.maxHp, 0, 1) : 1, pos: e.pos, yaw: e.yaw, A: CTM.anchor(e.hum) };
  },
  begin(H) {
    const S = this.S; S.ph = 'ride'; S.t = 0; S.n++; S.grace = 3; S.k = 0; S.hy = H.yaw; S.oy = 0; S.op = -0.08; S.rel = 0; S.lastK = null; if (H.e) this.spook(H.e);
    UI.toast(`You're on ${H.name}'s back. Make their life horrible.`, 'gold', 3600); Sfx.punch(H.pos); if (H.rp) HNet.emit({ k: 'ctjump', to: S.to.p }); this.act('say', CT_SAY.ride[0] ? Math.floor(rand(0, CT_SAY.ride.length)) : 0);
  },
  /* an NPC with a thing on its back runs around in a panic */
  spook(e) { if (!e || e.remote) return; const S = this.S; if (e.ow === 'ped' && !e.clerk) { const a = rand(0, TAU); if (e.ps !== 'flee') { e.panic(e.pos, { force: true }); } if (e.ps === 'flee') { e.fleeFor = 99; e.stateT = 0; e.fleeFrom = e.pos.clone().add(V3(Math.sin(a) * 5, 0, Math.cos(a) * 5)); } } else if (e.look && e.state === 0 && e.scare) e.scare(0); if (S) S.spk = rand(1.6, 3.4); },
  /* never through a wall */
  clip(a, p) { const v = p.clone().sub(a), L = v.length(); if (L < 0.02) return; v.divideScalar(L); const w = PSweep.world(a, v, L + 0.16); if (w) p.copy(a).addScaledVector(v, Math.max(0.02, w.t - 0.16)); },
  eye(m) { return m.root.localToWorld(V3(0, 0.3 + 0.21, 0.13)); },

  update(dt) {
    const S = this.S; if (!S) return; const P = Player, m = this.m; S.t += dt; P.enabled = false; P.downed = true; P.camLock = true; P.vel.set(0, 0, 0); R.vmOn = false; if (Game.mode === OpenWorld) { P.hp = Math.max(1, P.hp); }
    for (const k in S.cd) if (S.cd[k] > 0) S.cd[k] -= dt; const t = performance.now() / 1000, C = R.camera;
    if (S.ph === 'end') return;
    if (!Input.locked && Input.mouse.lDown && !UI.menuOpen && $('#pause').hidden) Input.lock();
    const H = this.host();
    if (S.ph === 'die') {
      // watch yourself dry up, then go
      const at = S.from.clone().add(V3(0, lerp(1.25, 0.35, clamp(S.t / 1.1, 0, 1)), 0)), a = S.yaw + 0.7 + S.t * 0.25, want = S.from.clone().add(V3(Math.sin(a) * 2.3, 1.75, Math.cos(a) * 2.3)), v = want.clone().sub(at), L = v.length(), w = PSweep.world(at, v.clone().normalize(), L); if (w) want.copy(at).addScaledVector(v.normalize(), Math.max(0.4, w.t - 0.25));
      const JT = 1.25, JD = 0.6; if (S.t < JT) { S.cam.lerp(want, 1 - Math.exp(-5 * dt)); C.position.copy(S.cam); C.lookAt(at); S.cq.copy(C.quaternion); CTM.ride(m, CTM.anchorAt(S.from, S.yaw + Math.PI, 0.35 + 0.7 * (1 - smooth(clamp(S.t / 1, 0, 1)))), { lean: 0, talk: 1, look: [Math.sin(S.t * 5) * 0.5, 0] }, t, dt); return; }
      if (!H || H.dead) { this.finish('There was nobody left to jump on.'); return; }
      const u = clamp((S.t - JT) / JD, 0, 1), e = smooth(u); if (!S.jmp) { S.jmp = m.root.position.clone(); Sfx.whoosh(); m.T = null; }
      CTM.ride(m, H.A, { lean: S.lean, look: [0, 0] }, t, dt); const to = m.root.position.clone(), eye = this.eye(m); m.root.position.lerpVectors(S.jmp, to, e); m.root.position.y += Math.sin(u * Math.PI) * clamp(S.jmp.distanceTo(to) * 0.22, 0.5, 3); m.root.updateMatrixWorld(true);
      C.position.lerpVectors(S.cam, eye, e * e); C.position.y += Math.sin(e * Math.PI) * 0.5; const qr = new THREE.Quaternion().setFromEuler(new THREE.Euler(S.op, H.yaw + Math.PI, 0, 'YXZ')); C.quaternion.copy(S.cq).slerp(qr, e); m.head.visible = u < 0.75; P.pos.copy(H.pos); if (u >= 1) this.begin(H); return;
    }
    if (S.ph === 'ride') {
      // a hiccup in their connection: hold on for a moment before giving up
      if (!H) { S.lost = (S.lost || 0) + dt; if (S.lost > 4) this.finish('They got away.'); return; } S.lost = 0;
      if (H.dead) { this.over(null); return; }
      P.pos.copy(H.pos); P.yaw = H.yaw + Math.PI; if (H.e && !H.e.remote) { if ((S.spk -= dt) <= 0) this.spook(H.e); if (H.e.ow === 'ped' && H.e.ps === 'flee' && H.e.fleeFrom && H.e.fleeFrom.distanceTo(H.e.pos) < 0.8) this.spook(H.e); }
      if (S.grace > 0) S.grace -= dt; if (H.e && H.e.bar && H.e.bar.g) H.e.bar.g.visible = false;
      // looking round: your view turns with them
      const on = Input.locked && !UI.menuOpen && $('#pause').hidden, sens = 0.0021 * (Save.data.settings.sens || 1); let dy = H.yaw - S.hy; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU; S.hy = H.yaw; S.vy = (S.vy == null ? H.yaw + Math.PI : S.vy) + dy * 0.85; if (on) { S.vy -= Input.mouse.dx * sens; S.op = clamp(S.op - Input.mouse.dy * sens, -1.3, 1.3); }
      if (on) this.keys(dt, H);
      S.lean = damp(S.lean, S.leanT, 7, dt); S.up = damp(S.up, S.upT, 7, dt);
      let act = S.act; if (act) { act.t += dt; if (act.t >= act.dur) { S.act = act = null; } } if (act && act.a === 'drum' && act.n < Math.floor(act.t / 0.2) && act.t < 1.7) { act.n++; this.thump(H, act, true); }
      if (act && act.a === 'slap' && !act.n && act.t > 0.19) { act.n = 1; this.thump(H, act, false); }
      S.face = clamp(S.face + (act && act.a === 'face' && act.t < act.dur - 0.4 ? dt / 0.4 : -dt / 0.4), 0, 1); S.talk = damp(S.talk, act && (act.a === 'say' || act.a === 'here' || act.a === 'face') ? 1 : 0, 14, dt);
      let ry = S.vy - (H.yaw + Math.PI); while (ry > Math.PI) ry -= TAU; while (ry < -Math.PI) ry += TAU; S.look = [clamp(ry, -1.4, 1.4), clamp(-S.op, -0.8, 0.8)];
      CTM.ride(m, H.A, { lean: S.lean, up: S.up, act: act && act.a, k: act ? act.t / act.dur : 0, side: act && act.s || 1, face: S.face, talk: S.talk, look: S.look }, t, dt); m.head.visible = false; m.root.visible = S.face < 0.15;
      // your eyes: over their shoulder, or upside down in front of their nose
      const eye = this.eye(m); S.ce = S.ce && S.ce.distanceTo(eye) < 3 ? S.ce.lerp(eye, 1 - Math.exp(-26 * dt)) : eye.clone(); const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(S.op + (S.jolt = damp(S.jolt || 0, 0, 10, dt)), S.vy, 0, 'YXZ'));
      if (S.face > 0) { const F = smooth(S.face), z = V3(0, 0, 1).applyQuaternion(H.A.q), qf = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(z, V3(), V3(0, -1, 0).applyQuaternion(H.A.q))); q0.slerp(qf, F); C.position.copy(S.ce).lerp(H.A.head.clone().addScaledVector(V3(0, 1, 0), 0.17).addScaledVector(z, 0.62), F); } else C.position.copy(S.ce);
      this.clip(H.A.head.clone().addScaledVector(V3(0, 1, 0), 0.12), C.position);
      C.quaternion.copy(q0);
      // can anyone see THEIR back? (another player's own game watches for that)
      if (H.e && S.grace <= 0) { const see = (S.lt = (S.lt || 0) - dt) <= 0 ? (S.lt = 0.06, S.see = CTSee.npc(CTSee.of(H.pos, H.yaw, false), H.e)) : S.see; S.k = clamp(S.k + (see ? dt : -dt * 0.6), 0, 1); if (S.k >= 1 && see) { this.hostSeen({ e: see }); return; } } else if (H.e) S.k = 0;
      this.hud(H); return;
    }
    if (S.ph === 'over') {
      // they're gone. Somebody looked: do you go with them?
      const up = S.at.clone().add(V3(0, 1.9 + Math.sin(S.t) * 0.04, 0)).addScaledVector(V3(Math.sin(S.ca), 0, Math.cos(S.ca)), 1.9); const d = up.clone().sub(S.at.clone().add(V3(0, 0.6, 0))), L = d.length(), w = PSweep.world(S.at.clone().add(V3(0, 0.6, 0)), d.clone().normalize(), L); if (w) up.copy(S.at).add(V3(0, 0.6, 0)).addScaledVector(d.normalize(), Math.max(0.5, w.t - 0.25));
      S.cam.lerp(up, 1 - Math.exp(-4 * dt)); C.position.copy(S.cam); const lk = S.next ? this.host(S.next) : null, f = lk && lk.pos ? lk.pos.clone().add(V3(0, 1.2, 0)) : S.at.clone().add(V3(0, 0.3, 0)); S.lk = S.lk ? S.lk.lerp(f, 1 - Math.exp(-4 * dt)) : f; C.lookAt(S.lk);
      CTM.ride(m, CTM.anchorAt(S.at, S.ay, 0.3), { lean: 0, talk: 0.6, look: [Math.sin(S.t * 3) * 0.8, 0] }, t, dt); m.head.visible = m.root.visible = true; P.pos.copy(S.at);
      const alive = lk && !lk.dead, e = CTUI.ui(); e.ride.style.display = 'flex'; document.body.classList.add('ctr'); e.k.style.display = e.hw.style.display = 'none'; e.n.textContent = alive ? `${lk.name} saw the whole thing.` : S.msg; e.q.textContent = alive ? `${HUtil.key('Space')}: jump on their back · ${Math.max(0, 3.4 - S.t).toFixed(1)}s` : '';
      if (alive && Input.pressed('Space')) { S.to = S.next; S.next = null; S.ph = 'die'; S.t = 1.25; S.from = S.at.clone(); S.jmp = null; S.cq.copy(C.quaternion); S.ce = null; S.vy = null; S.lk = null; S.act = null; S.face = 0; S.talk = 0; e.ride.style.display = 'none'; return; }
      if (S.t > (alive ? 3.4 : 1.8)) this.finish(S.msg);
    }
  },
  keys(dt, H) {
    const S = this.S, I = Input, busy = S.act && (S.act.a === 'face' || S.act.a === 'drum');
    S.leanT = I.held('KeyD') ? -1 : I.held('KeyA') ? 1 : S.leanT > 0 ? 0.7 : -0.7; S.upT = I.held('KeyW') ? 1 : 0;
    if (I.mouse.lDown && !busy) this.act('slap'); else if (I.pressed('KeyQ') && !busy) this.act('drum'); else if (I.pressed('Ability1') && !busy && !H.car) this.act('face'); else if (I.pressed('Ability2')) this.act('say', Math.floor(rand(0, 1000))); else if (I.pressed('Ability3')) this.act('here', Math.floor(rand(0, 1000))); else if (I.pressed('Ability4') && !busy) this.act('dogs');
    if (I.held('KeyR') && S.t > 1) { S.rel += dt; if (S.rel > 1.6) { HNet.emit({ k: 'ctoff', to: S.to.p || null }); this.finish('You let go.'); } } else S.rel = 0;
  },
  /* one annoying thing. Everyone's game plays it; the game that owns the victim decides what it does to them */
  act(a, i = 0) {
    const S = this.S; if (!S || (S.cd[a] || 0) > 0) { return; } S.cd[a] = CT_CD[a]; S.ls = -(S.ls || -1); const s = a === 'slap' ? S.ls : S.lean > 0 ? -1 : 1, ins = a === 'say' && Math.random() < 0.34 ? 1 : 0; S.act = { a, t: 0, dur: CT_ACT[a], s, n: 0 };
    const H = this.host(); if (!H) return; const sd = +Math.random().toFixed(3); HNet.emit({ k: 'cta', a, i, s, n: ins, r: sd }); const key = 'ctme', pos = () => { const h2 = this.S && this.host(); return h2 && this.S.ph === 'ride' ? h2.pos.clone() : null; };

    if (a === 'say' || a === 'here') { const T = this.say(a === 'here' ? 'here' : ins ? 'insult' : 'ride', i); CTUI.sub('YOU', T, 2.6); HTalk.voice(T.length, null, { pitch: ins || a === 'here' ? 300 : 250 }); if (a === 'here') CTSee.turn(pos, 17, 3.2, H.e); else if (ins) CTSee.turn(pos, 10, 2.6, H.e, 1); }
    if (a === 'face') { CTUI.sub('YOU', 'BLEEEH! Peekaboo! Okay?', 2.4); HTalk.voice(26, null, { pitch: 330 }); Sfx.whoosh(); if (H.e && !H.e.remote && H.e.stun != null) H.e.stun = Math.max(H.e.stun, 0.1); }
    if (a === 'dogs') { this.whistle(H.pos); Strays.start(pos, H.e ? p => this.bite(p) : null, sd); }
  },
  bite() { const H = this.S && this.S.ph === 'ride' && this.host(); if (H && H.e && H.e.maxHp && !H.dead) this.hurt(H.e, 3.5); },
  hurt(e, d) { if (!e.maxHp) return; const ps = e.ps, ff = e.fleeFrom, st = e.stateT; Combat.damageEnemy(e, d, { byMe: true, kind: 'stand', stun: 0, force: 0 }); if (!e.dead && e.ow === 'ped' && ps === 'flee' && ff) { e.fleeFrom = ff; e.stateT = st; } },
  thump(H, act, drum) { const S = this.S; if (!H || !S || S.ph !== 'ride' || H.dead) return; this.bonk(H.A.head, drum); S.jolt = (S.jolt || 0) - (drum ? 0.012 : 0.035); if (H.e) this.hurt(H.e, drum ? 1.6 : 3.5); },
  bonk(p, drum, n) { const g = Sfx.distGain(p); Sfx.tone({ freq: drum ? rand(330, 620) : 420, to: drum ? 240 : 190, type: 'triangle', gain: 0.22 * g, dur: 0.12 }); Sfx.noise({ type: 'bandpass', freq: drum ? 1500 : 1000, q: 1.2, gain: 0.35 * g, dur: 0.05 }); FX.particles(p.clone().add(V3(0, 0.25, 0)), drum ? 2 : 5, FX.geo.spark, FX.mat('#e6f06a', true), 2.2, 0.25); if (!drum || Math.random() < 0.3) FX.text(p.clone().add(V3(rand(-0.15, 0.15), 0.42, 0)), drum ? 'TOK' : 'BONK', '#e6f06a', 0.16, 0.6); },
  whistle(p) { const g = Sfx.distGain(p); Sfx.tone({ freq: 1500, to: 2500, type: 'sine', gain: 0.09 * g, dur: 0.22 }); Sfx.tone({ freq: 2500, to: 1300, type: 'sine', gain: 0.09 * g, dur: 0.4, delay: 0.24 }); },
  /* somebody saw the back I was riding: they dry up, and it's the looker's turn */
  hostSeen(next) {
    const S = this.S; if (!S || S.ph !== 'ride') return; const H = this.host(); if (H && H.e) this.dryNPC(H.e); this.over(next, 'Somebody saw their back.');
  },
  dryNPC(e) {
    const p = e.pos.clone(), y = e.yaw, mk = e.hum && e.hum._mk || null; e._erased = true; if (e.maxHp) { Combat.damageEnemy(e, 99999, { byMe: true, kind: 'stand', stun: 0, force: 0 }); if (!e.dead && !e.remote && e.die) { e.hp = 0; e.die({ byMe: true, kind: 'stand' }); } e.deadT = Math.max(e.deadT || 0, 9); if (e.rag) e.rag.sleep = true; if (e.bar && e.bar.g) e.bar.g.visible = false; } else if (e.state != null) e.state = 4;
    e.root.visible = false; Husk.spawn({ pos: p, yaw: y, hum: remakeNPC(mk) }); HNet.emit({ k: 'cthusk', p: HNet.a(p), y: +y.toFixed(2), mk });
  },
  over(next, msg) { const S = this.S; if (!S || S.ph === 'over' || S.ph === 'end') return; const H = this.host(), ok = next && (n => n && !n.dead)(this.host(next)); S.ph = 'over'; S.t = 0; S.next = ok ? next : null; S.msg = msg || 'That back is finished.'; S.at = (H ? H.pos : Player.pos).clone(); S.at.y = floorUnder(S.at.clone().add(V3(0, 0.4, 0))); S.ay = H ? H.yaw : 0; S.ca = R.camera.rotation.y + 0.4; S.cam = R.camera.position.clone(); S.act = null; S.face = 0; S.lk = null; this.m.T = null; this.m.root.visible = this.m.head.visible = true; Sfx.tone({ freq: 300, to: 520, type: 'triangle', gain: 0.06, dur: 0.3 }); },

  /* ---------------- and then you come back ---------------- */
  async finish(msg) {
    const S = this.S; if (!S || S.ph === 'end') return; S.ph = 'end'; const M = Game.mode, P = Player, e = CTUI.ui(); e.ride.style.display = 'none'; HTalk.drop('ctme');
    const said = `${msg} ${S.n > 1 ? S.n + ' backs ridden.' : ''}`.trim();
    if (typeof Heist !== 'undefined' && M === Heist) { const at = P.pos.clone(); await UI.fade(true, 350); if (this.S !== S) return; this.clean(); P.pos.copy(at); P.downed = false; P.enabled = true; HUD.show({ vitals: true, ammo: true, hotbar: true, xhair: true, stand: !!StandCtl.id }); HUD.hotbar(); UI.toast(said, '', 2600); UI.fade(false, 350); if (Heist.active) { P.hp = 0; Heist.onPlayerDown(); } P.enabled = Input.locked; if (!Input.locked) Game.pause(); return; }
    await UI.fade(true, 600); if (this.S !== S || Game.mode !== M) return; const W = World.cur; this.clean();
    if (M === OpenWorld) { Wanted.clear(); P.reset(OpenWorld.W.respawn, OpenWorld.W.respawnYaw); R.setFov(OpenWorld.fov); if (typeof Arsenal !== 'undefined') Arsenal.ammo = {}; if (typeof Boom !== 'undefined' && Boom.respawn) try { Boom.respawn(); } catch (er) { } } else P.reset(W.spawn, W.yaw || 0);
    P.hp = P.maxHp; P.armor = P.maxArmor; P.downed = false; P.out = false; P.reloadT = 0; const g = P.gun; if (g) { g.mag = g.def.mag; g.reserve = g.def.reserve; }
    HUD.show({ vitals: true, ammo: true, hotbar: true, xhair: true, stand: !!StandCtl.id }); HUD.hotbar(); await UI.fade(false, 600); if (Game.mode !== M) return; UI.toast(`${said} You woke up in one piece. It's still yours.`, '', 4200); if (M === OpenWorld) OpenWorld.downing = false; P.enabled = Input.locked; if (!Input.locked) Game.pause();
  },
  clean() { const S = this.S; this.S = null; if (this.m && this.m.root.parent) this.m.root.parent.remove(this.m.root); this.m = null; Player.camLock = false; this.k = 0; if (CTUI.el) CTUI.hide(); return S; },
  /* leaving the place for any reason */
  reset() { if (this.S) { this.clean(); Player.downed = false; if (typeof OpenWorld !== 'undefined') OpenWorld.downing = false; } this.k = 0; CTUI.hide(); Strays.clear(); CTSee.turning.length = 0; },
  hud(H) {
    const S = this.S, e = CTUI.ui(), K = HUtil.key; e.ride.style.display = 'flex'; document.body.classList.add('ctr'); e.k.style.display = 'flex'; e.hw.style.display = 'block'; const n = `ON ${H.name.toUpperCase()}'S BACK`; if (e.n.textContent !== n) e.n.textContent = n; e.hb.style.width = (H.hp * 100).toFixed(0) + '%';
    if (!e.rows) { e.rows = {}; for (const [a, k, t] of [['slap', K('Mouse0'), 'Slap their head'], ['drum', K('KeyQ'), 'Drum solo'], ['face', K('Ability1'), 'In their face'], ['say', K('Ability2'), 'Trash talk'], ['here', K('Ability3'), 'Over here!'], ['dogs', K('Ability4'), 'Call the strays']]) { const i = h('i'), d = h('div', {}, h('b', {}, k), t, i); e.rows[a] = { d, i }; e.k.append(d); } }
    for (const a in e.rows) { const c = Math.max(0, S.cd[a] || 0), r = e.rows[a], w = c > 0 ? (1 - c / CT_CD[a]) * 100 : 100; r.i.style.width = w.toFixed(0) + '%'; r.d.className = c > 0.5 ? 'off' : ''; }
    const q = S.rel > 0.15 ? `Letting go... ${(1.6 - S.rel).toFixed(1)}s` : `${K('KeyA')}/${K('KeyD')} lean · ${K('KeyW')} climb up · hold ${K('KeyR')} to let go`; if (e.q.textContent !== q) e.q.textContent = q;
    CTUI.eye(!!H.e && S.k > 0.015, 'SOMEONE SEES THEIR BACK', S.k);
  }
};

/* ======================= it's out, on your own back ======================= */
const CTK = {
  keys: [['M1', 'Fists'], ['1', 'Look!'], ['2', 'Talk'], ['R', 'Return']], lb: 0, talk: 0, peek: 0, act: 0,
  reset() { Fist5.reset(); if (this.lb > 0.01) Player.pYaw = 0; this.lb = 0; this.talk = 0; this.peek = 0; },
  rows(cd) { return [['M1', 'Your own fists', 0, 1], ['M2', 'Look behind you (hold)', 0, 1], ['1', 'Look at my back!', cd.ctl, 6], ['2', 'Trash talk', cd.ctt, 2.2]]; },
  battle(dt) {
    const cd = StandCtl.cd, P = Player;
    if (Input.pressed('Ability1') && !(cd.ctl > 0)) { cd.ctl = 6; this.shout('own', Math.floor(rand(0, 1000))); }
    if (Input.pressed('Ability2') && !(cd.ctt > 0)) { cd.ctt = 2.2; this.shout('insult', Math.floor(rand(0, 1000))); }
  },
  shout(list, i) {
    const T = CT.say(list, i), me = () => Player.pos.clone(); this.talk = 1.6; CTUI.sub('YOU', T, 2.4); HTalk.voice(T.length, null, { pitch: 290 }); HNet.emit({ k: 'cto', i, a: list === 'own' ? 1 : 2 });
    const n = list === 'own' ? CTSee.turn(me, 18, 3.4) : CTSee.turn(me, 11, 2.8, null, 1); if (!n && !HNet.remotes().size) UI.toast('Nobody is close enough to hear it.', '', 1400); if (list === 'own') StandCtl.noise();
  },
  tick(dt) {
    const want = SK.ctl() && Input.mouse.r && Player.slot === 0; this.lb = damp(this.lb, want ? 1 : 0, 15, dt); if (this.lb < 0.004) this.lb = 0; if (this.lb > 0 || want) Player.pYaw = this.lb * Math.PI;
    this.talk = Math.max(0, this.talk - dt);
    if (CT.can() && (CT.boredT -= dt) <= 0) { CT.boredT = rand(28, 50); const T = pick(CT_SAY.bored); CTUI.sub('CHEAP TRICK', T, 3.4); HTalk.voice(T.length, null, { pitch: 240, gain: 0.6 }); this.talk = 2.4; this.peek = 2.8; } this.peek = Math.max(0, this.peek - dt);
  },
  always() { },
  casing() { },
  place(dt) { const m = StandCtl.model; if (!m) return; m.root.visible = !!(Player.camLock || (typeof Pilot !== 'undefined' && Pilot.on)); if (m.root.visible) CTM.ride(m, CTM.anchorMe(), { lean: 0.55, talk: this.talk > 0 ? 1 : 0, grow: Math.min(1, StandCtl.t * 5) }, StandCtl.t, dt); },
  pose() { },
  vm(dt) {
    const S = StandCtl, vm = S.vm; if (!vm) return; const intro = clamp(S.t * 4, 0, 1); vm.root.visible = this.lb < 0.12; Fist5.update(dt, SK.ctl() && this.lb < 0.1); if (intro < 1) for (const a of [vm.R, vm.L]) if (a) a.arm.position.y -= (1 - intro) * 0.4;
    // it leans in over your shoulder to talk to you
    if (!vm.ct) { const g = vm.ct = CTM.model('ct', S.skin); g.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); vm.root.add(g.root); g.k = 0; }
    const g = vm.ct; g.k = damp(g.k, this.peek > 0 || S.t < 1.6 ? 1 : 0, 6, dt); g.root.visible = g.k > 0.01; if (!g.root.visible) return; const k = g.k; g.root.position.set(0.335 + (1 - k) * 0.22, -0.49 - (1 - k) * 0.1, -0.52); g.root.rotation.set(0.1, -0.5, 0.2 - k * 0.12); g.root.scale.setScalar(0.94); CTM.idle(g, S.t, dt); CTM.face(g, S.t, dt, this.talk > 0 || S.t < 1.6 ? 1 : 0, [-0.35 + Math.sin(S.t * 2) * 0.12, 0.05]);
    HUtil.ik(g.armL, V3(0.19, 0.16, 0.14), V3(1, -0.5, 0), HUtil.basis(V3(0, -0.3, 1), V3(0, -1, 0))); HUtil.ik(g.armR, V3(-0.16, 0.2, 0.19), V3(-1, -0.5, 0), HUtil.basis(V3(0.1, -0.2, 1), V3(0, -1, -0.1)));
  }
};
Object.assign(KITS, { ct: CTK });

/* ======================= everybody else ======================= */
const CTNet = {
  V: new Map(), ks: new Map(), vig: 0, shut: 0, rid: null, hk: 0, huskT: 0, talks: new Map(), mark: [],
  num(a, i, lo, hi) { const v = +a[i]; return Number.isFinite(v) ? clamp(v, lo, hi) : 0; },
  info(rp) {
    const a = rp && rp.X && rp.X.ct; if (!Array.isArray(a)) return null; const n = (i, lo, hi) => this.num(a, i, lo, hi), tail = i => ({ lean: n(i, -1, 1), up: n(i + 1, 0, 1), look: [n(i + 2, -1.5, 1.5), n(i + 3, -1, 1)] });
    if (a[0] === 'p' && typeof a[1] === 'string') return Object.assign({ k: 'p', peer: a[1] }, tail(2)); if (a[0] === 'h' && Number.isFinite(a[1])) return Object.assign({ k: 'h', id: a[1] }, tail(2));
    if (a[0] === 'n' && [1, 2, 3, 4].every(i => Number.isFinite(a[i]))) return Object.assign({ k: 'n', p: V3(a[1], a[2], a[3]), yaw: a[4], mk: a[9] }, tail(5)); return null;
  },
  drop(peer) { const v = this.V.get(peer); if (!v) return; this.V.delete(peer); if (v.m.root.parent) v.m.root.parent.remove(v.m.root); if (v.hum) { if (v.hum.root.parent) v.hum.root.parent.remove(v.hum.root); if (v.hum.dispose) v.hum.dispose(); } HTalk.drop('ct' + peer); },
  /* the ones riding somebody, and the ones with it on their own back */
  draw(dt) {
    const t = performance.now() / 1000, R0 = HNet.remotes(), me = HNet.me(); let mine = null;
    for (const [peer] of this.V) if (!R0.has(peer)) this.drop(peer);
    for (const [peer, rp] of R0) {
      const I = this.info(rp);
      if (!I) {
        this.drop(peer); const m = rp.stand;
        if (m && m.kind === 'ct' && rp.hum && !rp.dn) { m.root.visible = rp.root.visible; if (rp.root.visible) { const tk = this.talks.get(peer) || 0; CTM.ride(m, CTM.anchor(rp.hum), { lean: 0.3, talk: tk > t ? 1 : 0, act: tk > t + 1.2 ? 'here' : '', grow: Math.min(1, (rp.st_t || 1) * 5) }, t, dt); } } continue;
      }
      let v = this.V.get(peer); if (!v) { v = { m: CTM.model('ct', STAND_SKINS[rp.X.cts] ? rp.X.cts : null), t: 0, act: null, face: 0, talk: 0, lean: I.lean, up: 0 }; R.scene.add(v.m.root); this.V.set(peer, v); v.from = rp.pos.clone().add(V3(0, 0.6, 0)); }
      if (rp.st === 1) { rp.root.visible = false; if (rp.sign) rp.sign.visible = false; }
      v.t += dt; v.I = I; v.A = null; let vis = true, eyeCam = false;
      if (I.k === 'p') {
        if (I.peer === me) { mine = { rp, v }; const c = Game.mode === OpenWorld && OpenWorld.car; v.A = c ? CTM.anchorAt(V3(c.pos.x, c.y, c.pos.z), c.yaw, c.T.h) : CTM.anchorMe(); if (!c && !Player.camLock) { eyeCam = true; } v.B = null; }
        else { const o = R0.get(I.peer); if (!o || o.dn) vis = false; else { v.A = o.cv ? CTM.anchorAt(o.pos, o.cv[2], (CAR_TYPES[o.cv[0]] || {}).h || 1.4) : CTM.anchor(o.hum); vis = o.cv ? true : o.root.visible; v.B = o.cv ? null : { b: CTSee.of(o.pos, o.yaw, true), to: I.peer, w: 'h' }; } }
      } else if (I.k === 'h') { const e = Enemies.list.find(q => q.id === I.id); if (!e || e.dead) vis = false; else v.A = CTM.anchor(e.hum); }
      else {
        // their NPC only exists in their game: stand somebody who looks the same in its place
        if (!v.hum) { v.hum = remakeNPC(I.mk); v.hum.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); R.scene.add(v.hum.root); v.p = I.p.clone(); v.y = I.yaw; v.ph = 0; } const b = v.p.clone(); if (v.p.distanceTo(I.p) > 6) v.p.copy(I.p); else v.p.lerp(I.p, 1 - Math.exp(-12 * dt)); v.y = dampAngle(v.y, I.yaw, 12, dt); const sp = b.distanceTo(v.p) / Math.max(dt, 1e-3); v.ph += dt * (2.2 + sp * 2.3); v.hum.resetPose(); if (sp > 0.3) v.hum.walk(v.ph, clamp(sp / 3, 0, 1)); else v.hum.breathe(v.ph * 0.5); if (sp > 2) { const s = Math.sin(v.ph * 1.3); v.hum.set({ shL: [-2.2 + s * 0.3, 0, 0.5], elL: [-0.9, 0, 0], shR: [-2.2 - s * 0.3, 0, -0.5], elR: [-0.9, 0, 0] }); }
        v.hum.root.position.copy(v.p); v.hum.root.rotation.y = v.y; v.A = CTM.anchor(v.hum); v.B = { b: CTSee.of(v.p, v.y, false), to: peer, w: 'n' };
      }
      v.m.root.visible = vis && !!v.A; if (!v.m.root.visible) continue;
      let act = v.act; if (act) { act.t += dt; if (act.t >= act.dur) v.act = act = null; else if (act.a === 'drum' && act.n < Math.floor(act.t / 0.2) && act.t < 1.7) { act.n++; this.thump(peer, v, true); } else if (act.a === 'slap' && !act.n && act.t > 0.19) { act.n = 1; this.thump(peer, v, false); } }
      v.face = clamp(v.face + (act && act.a === 'face' && act.t < act.dur - 0.4 ? dt / 0.4 : -dt / 0.4), 0, 1); v.talk = damp(v.talk, act && (act.a === 'say' || act.a === 'here' || act.a === 'face') ? 1 : 0, 14, dt); v.lean = damp(v.lean, I.lean, 8, dt); v.up = damp(v.up, I.up, 8, dt); let A = v.A;
      // in MY face: right in front of my own eyes
      if (eyeCam && v.face > 0.02) { const C = R.camera, q = C.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI)), F = smooth(v.face); A = { chest: A.chest, q: A.q.clone().slerp(q, F), shL: A.shL, shR: A.shR, head: A.head.clone().lerp(C.position.clone().addScaledVector(V3(0, 1, 0).applyQuaternion(C.quaternion), -0.1).addScaledVector(V3(0, 0, -1).applyQuaternion(C.quaternion), 0.1), F), s: A.s }; }
      CTM.ride(v.m, A, { lean: v.lean, up: v.up, look: I.look, act: act && act.a, k: act ? act.t / act.dur : 0, side: act && act.s || 1, face: v.face, talk: v.talk }, t, dt);
      // it flies over from the last back
      if (v.t < 0.5) { const u = smooth(v.t / 0.5), to = v.m.root.position.clone(); v.m.root.position.lerpVectors(v.from, to, u); v.m.root.position.y += Math.sin(v.t / 0.5 * Math.PI) * clamp(v.from.distanceTo(to) * 0.2, 0.3, 2.5); }
    }
    this.ridden(mine, dt);
  },
  /* it's on MY back */
  ridden(M, dt) {
    const was = this.rid; this.rid = M ? M.rp.peer : null; if (M && !was) { this.hk = 0; UI.toast(`${M.rp.n} is on your back as Cheap Trick! If anyone sees your back, you're done. Keep it to a wall.`, 'gold', 6000); Player.kick -= 0.06; Sfx.punch(Player.pos); HTalk.voice(16, null, { pitch: 290 }); }
    if (!M) { if (was) { this.hk = 0; CTUI.eye(false); } return; }
    const away = Player.downed || Player.out || (Game.mode === OpenWorld && (OpenWorld.car || OpenWorld.downing)); let see = null; if (!away && M.v.t > 3) { if ((this.lt = (this.lt || 0) - dt) <= 0) { this.lt = 0.06; this.see = CTSee.npc(CTSee.of(Player.pos, Player.yaw, true)); } see = this.see; }
    this.hk = clamp(this.hk + (see ? dt : -dt * 0.6), 0, 1); CTUI.eye(!Player.downed, this.hk > 0.015 ? 'SOMEONE SEES YOUR BACK' : 'CHEAP TRICK IS ON YOUR BACK · HIDE IT', this.hk); if (this.hk >= 1 && see) this.hostDie(null);
  },
  /* my back was seen while it was riding me */
  hostDie(by) {
    const P = Player; if (!this.rid || P.downed || P.out || !P.enabled || (Game.mode === OpenWorld && (OpenWorld.car || OpenWorld.downing))) return; const K = StandCtl.summoned && StandCtl.kit(); if (P.god) { this.hk = 0; return; } if (P.protT > 0 || (K && K.iframes && K.iframes())) return;
    const rp = HNet.remotes().get(this.rid); if (rp && typeof Coop !== 'undefined') Coop.hitBy = { peer: rp.peer, n: rp.n, t: performance.now() }; const p = P.pos.clone(), y = P.yaw; this.huskT = performance.now() + 8000; HNet.emit({ k: 'cthusk', p: HNet.a(p), y: +y.toFixed(2), h: this.rid, by: by || null }); P.hp = 0; StandCtl.desummon(true); if (P.mode && P.mode.onPlayerDown) P.mode.onPlayerDown();
    if (typeof DeathCam !== 'undefined' && DeathCam.on && DeathCam.on.hum) DeathCam.on.hum.root.visible = false; Husk.spawn({ pos: p, yaw: y + Math.PI, hum: makePlayerAvatar(Save.data.ap || DEFAULT_AP, {}) }); CTUI.eye(false);
  },
  thump(peer, v, drum) {
    if (!v.A) return; CT.bonk(v.A.head, drum); if (v.I.k !== 'p' || v.I.peer !== HNet.me()) return; const rp = HNet.remotes().get(peer); if (Player.downed || !Player.enabled) return;
    if (rp) Coop.hitBy = { peer, n: rp.n, t: performance.now() }; Player.damage(drum ? 0.6 : 1.5, Player.pos.clone().add(V3(0, 2, 0))); Player.kick -= drum ? 0.018 : 0.06; if (Player.camFx) { Player.camFx.roll += (drum ? 0.02 : 0.07) * (Math.random() < 0.5 ? 1 : -1); this.roll = 1; }
  },
  /* me, looking at other people's backs */
  look(dt) {
    const L = []; if (HNet.live() && !Player.downed && !CT.S) { for (const [peer, rp] of Coop.remotes) { const v = this.V.get(peer); if (v) { if (v.B && v.m.root.visible) L.push(v.B); } else if (rp.stand && rp.stand.kind === 'ct' && !rp.dn && !rp.cv && rp.root.visible) L.push({ b: CTSee.of(rp.pos, rp.yaw, true), to: peer, w: 'o' }); } }
    const now = performance.now(), seen = new Set(); let top = 0;
    for (const B of L) { const id = B.w + B.to; seen.add(id); let s = this.ks.get(id); if (!s) this.ks.set(id, s = { k: 0, cd: 0 }); const on = s.cd < now && CTSee.mine(B.b); s.k = clamp(s.k + (on ? dt : -dt * 0.7), 0, 1); top = Math.max(top, s.k); if (s.k >= 1) { s.k = 0; s.cd = now + 5000; this.shut = 1; HNet.emit({ k: 'ctsee', to: B.to, w: B.w }); Sfx.tone({ freq: 90, to: 40, type: 'sawtooth', gain: 0.12, dur: 0.7 }); } }
    for (const id of [...this.ks.keys()]) if (!seen.has(id)) this.ks.delete(id);
    if (this.shut > 0) this.shut = Math.max(0, this.shut - dt * 0.75); this.vig = damp(this.vig, Math.max(top, smooth(this.shut)), 16, dt); if (this.vig < 0.005) this.vig = 0; CTUI.vig(this.vig);
  },
  marker(at, who) { const t = 4, c = Tex.make(96, 128, (g, w, hh) => { g.fillStyle = '#e6f06a'; g.strokeStyle = '#20260a'; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(30, 8); g.lineTo(66, 8); g.lineTo(66, 62); g.lineTo(90, 62); g.lineTo(48, 120); g.lineTo(6, 62); g.lineTo(30, 62); g.closePath(); g.fill(); g.stroke(); }, { repeat: false }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: c, transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = 29; s.center.set(0.5, 0); const e = FX.add(s, t, () => { const p = at(); if (!p) { s.visible = false; return; } const d = p.distanceTo(R.camera.position), k = clamp(d / 12, 0.6, 7); s.position.copy(p).add(V3(0, 0.35 + Math.abs(Math.sin(e.t * 4)) * 0.25 * k, 0)); s.scale.set(0.42 * k, 0.56 * k, 1); s.material.opacity = Math.min(1, (t - e.t) * 2); }); e.own = true; },
  frame(dt) {
    CT.update(dt); this.draw(dt); if (!CT.S) this.look(dt); CTSee.tick(dt); Strays.update(dt); CTUI.tick(dt); if (this.roll && Player.camFx) { Player.camFx.roll = damp(Player.camFx.roll, 0, 9, dt); if (Math.abs(Player.camFx.roll) < 0.002) { Player.camFx.roll = 0; this.roll = 0; } }
    // my own back: the NPCs in my game watch it, other players' games watch it for themselves
    if (CT.own()) { if ((CT.lt = (CT.lt || 0) - dt) <= 0) { CT.lt = 0.06; CT.who = StandCtl.t > 1 ? CTSee.npc(CTSee.of(Player.pos, Player.yaw, true)) : null; } CT.k = clamp(CT.k + (CT.who ? dt : -dt * 0.6), 0, 1); if (!this.rid) CTUI.eye(CT.k > 0.015, 'SOMEONE SEES YOUR BACK', CT.k); if (CT.k >= 1 && CT.who) CT.die({ e: CT.who }); }
    else if (CT.k > 0 && !CT.S) { CT.k = 0; if (!this.rid) CTUI.eye(false); }
  },
  clear() { for (const p of [...this.V.keys()]) this.drop(p); this.ks.clear(); this.vig = this.shut = 0; this.rid = null; this.hk = 0; this.talks.clear(); CT.reset(); }
};

/* a player's game says: I saw that back for a whole second */
HNet.on.ctsee = (d, peer, rp) => {
  if (d.to !== HNet.me() || !rp) return; if (d.w === 'o') { if (CT.own()) CT.die({ p: peer }); } else if (d.w === 'h') CTNet.hostDie(peer); else if (d.w === 'n' && CT.S && CT.S.ph === 'ride' && CT.S.to.e && CT.S.grace <= 0) CT.hostSeen({ p: peer });
};
/* somebody dried up */
HNet.on.cthusk = (d, peer, rp) => {
  const p = HNet.v(d.p); if (!p || !Number.isFinite(d.y)) return; const npc = Array.isArray(d.mk);
  if (npc || (!d.o && !d.h)) { Husk.spawn({ pos: p, yaw: d.y, hum: remakeNPC(d.mk) }); const v = CTNet.V.get(peer); if (v && v.hum) v.hum.root.visible = false; return; }
  if (rp) { rp._ctHusk = performance.now() + 7000; Erase.players.set(peer, performance.now() + 9000); } Husk.spawn({ pos: p, yaw: d.y + Math.PI, hum: makePlayerAvatar((rp && rp.ap) || DEFAULT_AP, {}) });
  if (d.h && d.h === HNet.me() && CT.S && CT.S.ph === 'ride' && CT.S.to.p === peer) CT.over(typeof d.by === 'string' && HNet.remotes().has(d.by) ? { p: d.by } : null, 'Somebody saw their back.');
};
HNet.on.ctjump = (d, peer, rp) => { };
HNet.on.ctoff = (d, peer, rp) => { if (d.to === HNet.me() && rp) UI.toast(`${rp.n} let go of your back.`, 'gold', 2600); };
/* shouted from somebody's own back */
HNet.on.cto = (d, peer, rp) => {
  if (!rp || !rp.root) return; const own = d.a === 1, T = CT.say(own ? 'own' : 'insult', d.i), at = () => HNet.remotes().has(peer) && !rp.dn ? rp.pos.clone().add(V3(0, 2.25, 0)) : null; if (rp.pos.distanceTo(R.camera.position) > 60) return;
  CTNet.talks.set(peer, performance.now() / 1000 + 2.2); HTalk.say('ct' + peer, at, T, { loud: true }); HTalk.voice(T.length, rp.pos, { pitch: 290 }); const pos = () => rp.pos.clone(); if (own) { CTNet.marker(at); CTSee.turn(pos, 18, 3.4); } else CTSee.turn(pos, 11, 2.8, null, 1);
};
/* a rider doing something annoying */
HNet.on.cta = (d, peer, rp) => {
  const v = CTNet.V.get(peer); if (!v || !rp || !CT_ACT[d.a]) return; const me = v.I.k === 'p' && v.I.peer === HNet.me(); v.act = { a: d.a, t: 0, dur: CT_ACT[d.a], s: d.s === -1 ? -1 : 1, n: 0 };
  const at = () => CTNet.V.get(peer) === v && v.A ? v.A.head.clone().add(V3(0, 0.62, 0)) : null, feet = () => { if (CTNet.V.get(peer) !== v) return null; return v.I.k === 'p' ? (v.I.peer === HNet.me() ? Player.pos.clone() : (HNet.remotes().get(v.I.peer) || { pos: V3() }).pos.clone()) : v.p ? v.p.clone() : v.A ? v.A.chest.clone().add(V3(0, -1.2, 0)) : null; }, p = at() || rp.pos;
  if (d.a === 'say' || d.a === 'here') { const T = CT.say(d.a === 'here' ? 'here' : d.n ? 'insult' : 'ride', d.i); if (me) CTUI.sub('ON YOUR BACK', T, 3); else HTalk.say('ct' + peer, at, T, { loud: d.a === 'here' || !!d.n }); HTalk.voice(T.length, me ? null : p, { pitch: d.n || d.a === 'here' ? 300 : 250 }); if (d.a === 'here') { if (!me) CTNet.marker(at); CTSee.turn(feet, 17, 3.2); } else if (d.n) CTSee.turn(feet, 10, 2.6, null, 1); }
  if (d.a === 'face') { HTalk.voice(26, me ? null : p, { pitch: 330 }); if (me) CTUI.sub('IN YOUR FACE', 'BLEEEH! Peekaboo! Okay?', 2.6); else HTalk.say('ct' + peer, at, 'BLEEEH! Peekaboo! Okay?', {}); }
  if (d.a === 'dogs') { CT.whistle(p); Strays.start(feet, me ? q => { if (!Player.downed && Player.enabled) { Coop.hitBy = { peer, n: rp.n, t: performance.now() }; Player.damage(1.4, q); } } : null, clamp(+d.r || 0.5, 0, 1)); if (me) UI.toast('It called every stray in the neighbourhood.', '', 2600); }
};

/* ======================= wiring ======================= */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'ct9') return CTM.model(standId, skinId); return mk0(standId, skinId); };
  const bv0 = buildStandArmsVM;
  buildStandArmsVM = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'ct9') return SF.ownArms(SF.skinHex(), PLAYER_OUTFIT.shirt, { grip: false }); return bv0(standId, skinId); };
  const gf0 = Game.frame;
  Game.frame = function (dt) { const r = gf0.apply(this, arguments); try { if (CT.mode() || CT.S) CTNet.frame(dt); else if (CTNet.V.size || CTNet.vig || CT.k) CTNet.clear(); } catch (e) { if (!CTNet._w || performance.now() - CTNet._w > 4000) { CTNet._w = performance.now(); console.warn('cheap trick', e); } } return r; };
  const sw0 = Game.setWorld; Game.setWorld = function () { try { CTNet.clear(); } catch (e) { console.warn('cheap trick', e); } return sw0.apply(this, arguments); };
  // the pause menu still works while you're riding
  const lc0 = Game.onLockChange; Game.onLockChange = function (locked) { if (CT.S && CT.S.ph !== 'end' && this.fps && !locked && !this.suppressPause) { this.pause(); return; } return lc0.apply(this, arguments); };
  const clr0 = SK.clear; SK.clear = function () { CTK.reset(); return clr0.apply(this, arguments); };
  const ds0 = StandCtl.desummon; StandCtl.desummon = function () { if (StandCtl.id === 'ct' && StandCtl.summoned) { CTK.reset(); CT.k = 0; if (!CTNet.rid) CTUI.eye(false); } return ds0.apply(this, arguments); };
  const sm0 = StandCtl.summon; StandCtl.summon = function () { const was = this.summoned, r = sm0.apply(this, arguments); if (!was && this.summoned && this.id === 'ct') { CT.boredT = rand(14, 26); CTK.talk = 1.4; HTalk.voice(18, null, { pitch: 260 }); if (!CT._told) { CT._told = true; UI.toast('It is on your back now. If anyone sees your back for a second, you die, and then you get to be the one on THEIR back.', 'gold', 7000); } } return r; };
  if (typeof StandPvp !== 'undefined') { const up0 = StandPvp.update; StandPvp.update = function (dt) { const d = StandCtl.def(); if (d && d.kit === 'ct') { this.a0 = 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; } return up0.apply(this, arguments); }; }
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this), S = CT.S, r2 = v => +(+v || 0).toFixed(2); if (CTNet.huskT > performance.now()) X.cth = 1; if (!S) return X; X.ctd = 1; if (S.skin) X.cts = S.skin; if (S.ph !== 'ride') return X;
    const tail = [r2(S.lean), r2(S.up), r2(S.look && S.look[0]), r2(S.look && S.look[1])], e = S.to.e; if (S.to.p) X.ct = ['p', S.to.p, ...tail]; else if (e && e.pos) { if (HNet.heist() && e.id != null && e.maxHp) X.ct = ['h', e.id, ...tail]; else X.ct = ['n', r2(e.pos.x), r2(e.pos.y), r2(e.pos.z), r2(e.yaw), ...tail, e.hum && e.hum._mk || null]; } return X;
  };
  // no tumbling body for somebody who dried up
  if (typeof DeathCam !== 'undefined') { const rf0 = DeathCam.remoteFall; DeathCam.remoteFall = function (rp) { if (rp && ((rp._ctHusk || 0) > performance.now() || (rp.X && (rp.X.ctd || rp.X.cth)))) return; return rf0.apply(this, arguments); }; }
  // in a heist you count as down while you ride: guards leave you be, and the crew isn't finished while you're at it
  if (typeof Heist !== 'undefined') {
    const ls0 = Heist.lifeSt; Heist.lifeSt = function () { return CT.S ? 1 : ls0.apply(this, arguments); };
    const pd0 = Heist.onPlayerDown; Heist.onPlayerDown = function () { if (CT.S) return; return pd0.apply(this, arguments); };
    const fin0 = Heist.finish; Heist.finish = function () { const was = this.ended, r = fin0.apply(this, arguments); if (!was) try { CTNet.clear(); } catch (e) { } return r; };
  }
  const owx0 = OpenWorld.exit; OpenWorld.exit = function () { try { CTNet.clear(); } catch (e) { } return owx0.apply(this, arguments); };
}
