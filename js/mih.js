'use strict';
/* =====================================================================
   mih.js: MADE IN HEAVEN (Beyonder). C-MOON, evolved by a Loca.
   The front half of a white horse with a humanoid fused on at the waist,
   clock faces all over, and a gold ribbed cable arching from its back.
   Time itself speeds up, and only its user keeps pace.
     Passive  Time Acceleration. Moving, hitting and killing winds the
              speedometer up: you run, hit and recover faster, and past half
              way you slip hits without trying. It winds down when you idle.
     M1 Unseen Strikes. You close the gap on whoever you look at. Chop,
        chop, hooves, then it is behind them and their throat is open.
     1  Blink of an Eye. You go through everyone in view and are back where
        you started before anything bleeds. Then every cut lands at once.
     2  Knife Storm. Dozens of knives hang in the air all around somebody,
        then all of them arrive.
     3  Where Do You Think You're Going? It bends a palm tree back and
        slings you. Godspeed: up walls, over water, through people and cars.
        3 again stops you dead, with a boom.
     4  Universal Reset. Needs ten lives first (a player counts as three).
        Time races, a black hole opens in the sky, and if you are still
        standing everyone floats up into it. Kill the user to stop it.
   ===================================================================== */
STANDS.mih = {
  name: 'MADE IN HEAVEN', rarity: 'beyonder', pal: ['#eceef3', '#2c6b6a', '#e2b443'], feat: 'mih9', kit: 'mih', cry: 'MADE IN HEAVEN!', ability: 'Time', front: [1, 3, 4, 6, 7], evolvedFrom: 'cmoon',
  desc: "C-MOON, evolved by a Loca. Time speeds up and only you keep pace: moving, hitting and killing winds up your speed. Click for Unseen Strikes that close the gap and end with a slit throat. 1 Blink of an Eye: cut everyone in view and be back before they bleed. 2 Knife Storm: knives hang all around somebody, then all arrive. 3 Where Do You Think You're Going?: slung off a palm tree into godspeed, up walls and over water (3 stops with a boom). 4 Universal Reset (Oahu, needs ten kills): time races, a black hole opens in the sky and everyone floats up into it. Stay alive until it does."
};
if (typeof VAULT_STAND_TAB !== 'undefined') VAULT_STAND_TAB.mih = '#e2b443';
if (typeof BORROW !== 'undefined' && !BORROW.mih) BORROW.mih = BORROW.sp;
if (typeof EVOLVE !== 'undefined') EVOLVE.cmoon = 'mih';
const _mhV = new THREE.Vector3(), _mhV2 = new THREE.Vector3(), _mhC = new THREE.Color(), _mhO = new THREE.Object3D(), _mhQ = new THREE.Quaternion(), _mhY = new THREE.Vector3(0, 1, 0);

/* Detailed Stands are made of hundreds of small pieces. This welds the still pieces of every joint
   that share a material into one, so they cost a handful of draw calls instead of hundreds. */
function weldStand(root) {
  root.updateMatrixWorld(true);
  const groups = [];
  root.traverse(o => { if (!o.isMesh) groups.push(o); });
  for (const g of groups) {
    const by = new Map();
    for (const c of g.children) {
      if (!c.isMesh || c.isInstancedMesh || c.isSkinnedMesh || c.children.length || c.userData.dyn || c.userData.part || !c.visible || Array.isArray(c.material) || !c.geometry.attributes.normal || !c.geometry.attributes.uv || c.geometry.attributes.color || c.geometry.morphAttributes.position) continue;
      if (c.scale.x * c.scale.y * c.scale.z < 0) continue;
      const k = c.material.uuid; if (!by.has(k)) by.set(k, []); by.get(k).push(c);
    }
    for (const list of by.values()) {
      if (list.length < 2) continue;
      const geos = list.map(c => { c.updateMatrix(); return c.geometry.clone().applyMatrix4(c.matrix); });
      const m = new THREE.Mesh(mergeGeos(geos), list[0].material);
      m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; m.renderOrder = list[0].renderOrder;
      for (const c of list) g.remove(c);
      g.add(m);
    }
  }
  return root;
}

/* a thinner waist (or any other outline) for a Stand's torso: [radius, height] from hips to neck */
function slimTorso(hum, prof) {
  const D = hum.dim; hum.prof = prof; hum.torso.geometry.dispose();
  hum.torso.geometry = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * D.tw, y * D.L)), 32, Math.PI);
}

/* ---------------- the look ---------------- */
const MIHM = {
  _clock: null, prof: [[0, 0], [0.62, 0], [0.64, 0.06], [0.58, 0.2], [0.66, 0.38], [0.88, 0.56], [1.02, 0.74], [0.97, 0.88], [0.74, 0.97], [0.37, 1.0], [0, 1.0]],
  clockTex() {
    if (this._clock) return this._clock;
    return (this._clock = Tex.make(128, 128, (g, w) => {
      const c = w / 2;
      g.fillStyle = '#5fc9d6'; g.beginPath(); g.arc(c, c, 63, 0, TAU); g.fill();
      g.fillStyle = '#1c3a46'; g.beginPath(); g.arc(c, c, 56, 0, TAU); g.fill();
      g.fillStyle = '#fbfaf2'; g.beginPath(); g.arc(c, c, 53, 0, TAU); g.fill();
      g.strokeStyle = '#f0c63f'; g.lineWidth = 9; g.beginPath(); g.arc(c, c, 33, 0, TAU); g.stroke();
      g.strokeStyle = '#26303c'; g.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r0 = i % 3 ? 45 : 40; g.lineWidth = i % 3 ? 3 : 6; g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * 50, c - Math.cos(a) * 50); g.stroke(); }
    }, { repeat: false }));
  },
  /* the speedometer where its eyes should be */
  _speed: null,
  speedTex() {
    if (this._speed) return this._speed;
    return (this._speed = Tex.make(192, 192, (g, w) => {
      const c = w / 2;
      g.fillStyle = '#e9c24a'; g.beginPath(); g.arc(c, c, 95, 0, TAU); g.fill();
      g.fillStyle = '#6a4f10'; g.beginPath(); g.arc(c, c, 85, 0, TAU); g.fill();
      g.fillStyle = '#fdfcf5'; g.beginPath(); g.arc(c, c, 82, 0, TAU); g.fill();
      g.strokeStyle = '#cfeef2'; g.lineWidth = 14; g.beginPath(); g.arc(c, c, 46, 0, TAU); g.stroke();
      g.strokeStyle = '#d8443c'; g.lineWidth = 8; g.beginPath(); g.arc(c, c, 72, -0.6, 0.75); g.stroke();
      g.strokeStyle = '#20242e';
      for (let i = 0; i <= 20; i++) { const a = -2.35 + i / 20 * 4.7, big = i % 4 === 0, r0 = big ? 58 : 66; g.lineWidth = big ? 5 : 2.5; g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * 77, c - Math.cos(a) * 77); g.stroke(); }
    }, { repeat: false }));
  },
  face(g) {
    const cx = 128;
    g.fillStyle = '#e9e6ee'; g.fillRect(0, 0, 512, 256);
    // a glossy black visor over everything above the mouth
    g.fillStyle = '#14141c'; g.fillRect(0, 0, 512, 140);
    g.beginPath(); g.moveTo(cx - 62, 138); g.quadraticCurveTo(cx - 34, 168, cx, 158); g.quadraticCurveTo(cx + 34, 168, cx + 62, 138); g.closePath(); g.fill();
    const gr = g.createLinearGradient(0, 0, 0, 140); gr.addColorStop(0, 'rgba(120,130,170,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 140);
    // lips
    g.fillStyle = '#b58a9e'; g.beginPath(); g.moveTo(cx - 17, 188); g.quadraticCurveTo(cx - 8, 181, cx, 185); g.quadraticCurveTo(cx + 8, 181, cx + 17, 188); g.quadraticCurveTo(cx, 199, cx - 17, 188); g.fill();
    g.strokeStyle = '#6d4a5c'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 17, 188); g.quadraticCurveTo(cx, 191, cx + 17, 188); g.stroke();
    g.fillStyle = 'rgba(120,110,140,0.25)'; g.fillRect(cx - 12, 204, 24, 3);
  },
  model(standId, skinId) {
    const M = standMats(standId, skinId), pal = M.pal;
    const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.4, metalness: 0.08 }, o || {}));
    const X = {
      coat: std(pal[0], { roughness: 0.34, metalness: 0.1, emissive: pal[0], emissiveIntensity: 0.03 }), seam: std('#8f98b4', { roughness: 0.6 }), shade: std('#c4c9d8', { roughness: 0.42 }),
      gold: std(pal[2], { metalness: 0.55, roughness: 0.28, emissive: pal[2], emissiveIntensity: 0.22 }),
      navy: std('#1b2038', { roughness: 0.35, metalness: 0.25 }), rein: std('#b3243c', { roughness: 0.55, emissive: '#4a0a14', emissiveIntensity: 0.3 }),
      teal: std(pal[1], { roughness: 0.5 }), vine: std('#3f8f4e', { roughness: 0.6 }), pink: std('#ee8fb4', { roughness: 0.6, emissive: '#7a2c4c', emissiveIntensity: 0.25 }),
      plume: std('#f6fbfb', { roughness: 0.6 }), plumeT: std('#9fd6d2', { roughness: 0.6 }), yellow: std('#f1cf4c', { roughness: 0.45, emissive: '#5a4508', emissiveIntensity: 0.3 }),
      eye: std('#ff5f78', { roughness: 0.2, emissive: '#ff2a50', emissiveIntensity: 0.7 }), dark: std('#101018', { roughness: 0.25, metalness: 0.2 }),
      clock: new THREE.MeshStandardMaterial({ map: this.clockTex(), roughness: 0.3, metalness: 0.1, transparent: true, emissive: '#ffffff', emissiveMap: this.clockTex(), emissiveIntensity: 0.16 }),
      dial: new THREE.MeshStandardMaterial({ map: this.speedTex(), roughness: 0.3, metalness: 0.1, transparent: true, emissive: '#ffffff', emissiveMap: this.speedTex(), emissiveIntensity: 0.22 })
    };
    const root = new THREE.Group(), H = grp(root, 0, 0, 0), S = 0.9; H.scale.setScalar(S);
    const U = new THREE.SphereGeometry(1, 18, 12), ring = new THREE.TorusGeometry(1, 0.13, 8, 26), face = new THREE.CircleGeometry(1, 26);
    const E = (par, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => { const m = mesh(U, mat, par, x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); return m; };
    const cone = (par, mat, r0, len, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = mesh(new THREE.ConeGeometry(r0, len, 8), mat, par, x, y, z); m.rotation.set(rx, ry, rz); return m; };
    // a clock: face, frame and one pair of hands that really turns
    const hg = (() => { const a = new THREE.BoxGeometry(0.1, 0.74, 0.02); a.translate(0, 0.3, 0); const b = new THREE.BoxGeometry(0.12, 0.5, 0.02); b.translate(0, 0.2, 0); b.rotateZ(-2.1); return mergeGeos([a, b]); })();
    const hands = [];
    const clock = (par, r, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const n = V3(0, 0, 1).applyEuler(new THREE.Euler(rx, ry, rz));
      const f = mesh(face, X.clock, par, x + n.x * 0.004, y + n.y * 0.004, z + n.z * 0.004); f.scale.setScalar(r); f.rotation.set(rx, ry, rz);
      const t = mesh(ring, X.gold, par, x, y, z); t.scale.setScalar(r); t.rotation.set(rx, ry, rz);
      const pv = grp(par, x + n.x * 0.009, y + n.y * 0.009, z + n.z * 0.009); pv.rotation.set(rx, ry, rz);
      const hm = mesh(hg, X.dark, pv); hm.scale.setScalar(r); hm.userData.dyn = true; hands.push({ m: hm, k: 0.7 + hands.length * 0.23 });
    };

    /* ---- the horse: only its front half ---- */
    const body = grp(H, 0, 0, 0);
    E(body, X.coat, 0, 1.12, 0.13, 0.185, 0.225, 0.29, -0.2); E(body, X.coat, 0, 1.19, -0.02, 0.175, 0.175, 0.2); E(body, X.coat, 0, 1.2, 0.27, 0.135, 0.2, 0.17, 0.5);
    for (const s of [-1, 1]) { E(body, X.coat, s * 0.07, 1.05, 0.345, 0.078, 0.135, 0.075, -0.15, 0, s * 0.18); E(body, X.coat, s * 0.145, 1.08, 0.2, 0.07, 0.2, 0.115, 0.3); E(body, X.seam, s * 0.118, 1.06, 0.318, 0.006, 0.13, 0.03, -0.15, 0, s * 0.12); for (let i = 0; i < 3; i++) E(body, X.seam, s * (0.172 - i * 0.004), 1.1, 0.04 - i * 0.055, 0.008, 0.1, 0.006, 0.25); }
    E(body, X.shade, 0, 1.0, 0.08, 0.125, 0.12, 0.2); E(body, X.seam, 0, 1.06, 0.415, 0.005, 0.11, 0.012, -0.15);
    // where the rest of it would be: a gold socket
    const st = mesh(new THREE.TorusGeometry(0.135, 0.03, 10, 28), X.gold, body, 0, 1.13, -0.17); st.rotation.x = 0.25;
    const st2 = mesh(new THREE.TorusGeometry(0.085, 0.02, 8, 24), X.gold, body, 0, 1.13, -0.205); st2.rotation.x = 0.25;
    const sd = mesh(new THREE.CylinderGeometry(0.135, 0.15, 0.06, 24), X.navy, body, 0, 1.13, -0.165); sd.rotation.x = Math.PI / 2 + 0.25;
    const sockB = grp(body, 0, 1.12, -0.22);
    for (const s of [-1, 1]) clock(body, 0.074, s * 0.218, 1.13, 0.2, 0, s * Math.PI / 2, 0);
    // the collar: dark, and it comes to a V on the chest
    const col = mesh(new THREE.TorusGeometry(0.155, 0.034, 8, 28), X.navy, body, 0, 1.28, 0.28); col.rotation.x = Math.PI / 2 - 0.62;
    for (const s of [-1, 1]) { const v = mesh(new THREE.BoxGeometry(0.046, 0.3, 0.026), X.navy, body, s * 0.066, 1.11, 0.425); v.rotation.set(0.05, s * 0.3, -s * 0.42); }
    E(body, X.gold, 0, 0.975, 0.435, 0.028, 0.038, 0.02);

    // neck, with a crest of spikes instead of a mane
    const neck = grp(body, 0, 1.22, 0.27); neck.rotation.x = 0.5;
    const nk = mesh(new THREE.CylinderGeometry(0.078, 0.14, 0.5, 18), X.coat, neck, 0, 0.23, 0); nk.scale.z = 1.18;
    E(neck, X.coat, 0, 0.47, 0.0, 0.08, 0.09, 0.095);
    for (let i = 0; i < 7; i++) { const u = i / 6; cone(neck, i % 2 ? X.gold : X.shade, 0.02, 0.13 - 0.03 * u, 0, 0.1 + u * 0.4, -(0.2 - 0.06 * u), -1.95 + u * 0.25); }
    const head = grp(neck, 0, 0.5, 0.02); head.rotation.x = 1.5;
    E(head, X.coat, 0, 0.03, 0.0, 0.088, 0.105, 0.098);
    const mz = mesh(new THREE.CylinderGeometry(0.05, 0.084, 0.28, 16), X.coat, head, 0, 0.17, 0.0); mz.scale.z = 1.05;
    E(head, X.coat, 0, 0.31, 0.004, 0.056, 0.062, 0.058); E(head, X.shade, 0, 0.12, 0.062, 0.055, 0.1, 0.045);
    for (const s of [-1, 1]) {
      const ear = cone(head, X.coat, 0.032, 0.14, s * 0.055, -0.06, -0.1, -2.05, 0, s * 0.22); ear.scale.z = 0.6;
      E(head, X.eye, s * 0.076, 0.105, -0.045, 0.014, 0.026, 0.018);
      const bl = mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.014, 20), X.gold, head, s * 0.098, 0.052, -0.01); bl.rotation.z = Math.PI / 2;
      clock(head, 0.046, s * 0.107, 0.052, -0.01, 0, s * Math.PI / 2, 0);
      E(head, X.dark, s * 0.026, 0.345, -0.03, 0.009, 0.012, 0.009);
      const br = mesh(new THREE.TorusGeometry(0.024, 0.007, 6, 14), X.gold, head, s * 0.062, 0.26, 0.02); br.rotation.y = Math.PI / 2;
      const ck = mesh(new THREE.BoxGeometry(0.012, 0.2, 0.014), X.rein, head, s * 0.079, 0.16, 0.0); ck.rotation.z = s * 0.1;
    }
    // the gear clock on its brow, with a short horn
    clock(head, 0.05, 0, 0.02, -0.103, 0, Math.PI, 0);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, t = mesh(new THREE.BoxGeometry(0.016, 0.02, 0.016), X.gold, head, Math.sin(a) * 0.061, 0.02 + Math.cos(a) * 0.061, -0.1); t.rotation.z = -a; }
    cone(head, X.gold, 0.014, 0.12, 0, -0.06, -0.135, -2.1);
    const nb = mesh(new THREE.TorusGeometry(0.062, 0.011, 8, 22), X.rein, head, 0, 0.245, 0.002); nb.rotation.x = Math.PI / 2;
    const bit = grp(head, 0, 0.26, 0.02);

    // two legs, with gold hooves
    const legs = [];
    for (const x of [0.135, -0.135]) {
      const hip = grp(body, x, 0.99, 0.2);
      E(hip, X.coat, 0, -0.08, 0, 0.07, 0.2, 0.092); E(hip, X.seam, x > 0 ? 0.062 : -0.062, -0.12, 0.02, 0.006, 0.12, 0.01, 0.12); const up = mesh(new THREE.CylinderGeometry(0.066, 0.045, 0.36, 14), X.coat, hip, 0, -0.22, 0); up.scale.z = 1.12;
      const kn = grp(hip, 0, -0.43, 0);
      E(kn, X.coat, 0, 0, 0.004, 0.049, 0.056, 0.054);
      mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.34, 12), X.coat, kn, 0, -0.19, 0); E(kn, X.coat, 0, -0.37, 0, 0.041, 0.042, 0.044);
      const g1 = mesh(new THREE.TorusGeometry(0.044, 0.013, 8, 18), X.gold, kn, 0, -0.32, 0); g1.rotation.x = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.044, 0.07, 0.1, 16), X.gold, kn, 0, -0.45, 0.012);
      for (let i = 0; i < 4; i++) cone(kn, X.shade, 0.013, 0.09, 0, -0.1 - i * 0.065, -0.045, -2.2);
      legs.push({ hip, kn, x });
    }

    /* ---- the humanoid, fused on at the waist ---- */
    const hum = new Humanoid({
      skin: pal[0], skinMat: X.coat, shirtMat: X.coat, pantsMat: X.coat, shoeMat: X.coat, gloveMat: X.coat, under: pal[0], body: 'm', muscle: true,
      height: 1.14, bulk: 0.9, chestW: 1.02, chestD: 1.0, arm: 0.98, leg: 0.9, headScale: 0.98, sleeves: 'none', hair: 'Bald', hiFace: true,
      face: { skin: pal[0], eyes: 'Calm', eyeColor: '#14141c', mouth: 'Neutral', hairColor: pal[1], browColor: pal[1] },
      headMat: tex => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, metalness: 0.1 })
    });
    { const ft = hum.faceTex, fg = (ft.canvas || ft.image).getContext('2d'), k = ft.faceScale || 1; fg.setTransform(k, 0, 0, k, 0, 0); MIHM.face(fg); fg.setTransform(1, 0, 0, 1, 0, 0); ft.needsUpdate = true; }
    const J = hum.j, r = hum.headR, D = hum.dim, A = hum.accGroup, SP = J.spine, zS = (py, x = 0, e = 0) => hum.surfZ(py, x, e);
    J.hipL.visible = false; J.hipR.visible = false;
    hum.headMesh.scale.y = 1.3; A.scale.y = 1.3; hum.headMesh.position.y = r * 1.16; A.position.y = r * 1.16;
    const rider = grp(body, 0, 1.3 - hum.legLen, 0.03); rider.add(hum.root);
    E(body, X.coat, 0, 1.31, 0.03, 0.15, 0.12, 0.125);
    slimTorso(hum, MIHM.prof);
    // carved muscle: chest, belly, and gold at the waist
    for (const s of [-1, 1]) {
      E(SP, X.coat, s * 0.075, hum.spineY(0.74), zS(0.74, 0.07, -0.018), 0.082, 0.062, 0.034, 0, s * 0.3);
      for (let i = 0; i < 4; i++) E(SP, X.coat, s * 0.03, hum.spineY(0.56 - i * 0.115), zS(0.56 - i * 0.115, 0.03, -0.012), 0.027, 0.026, 0.017);
      E(SP, X.seam, s * 0.072, hum.spineY(0.645), zS(0.645, 0.07, -0.004), 0.07, 0.005, 0.01, 0, s * 0.35, s * 0.12); for (let i = 0; i < 3; i++) E(SP, X.seam, s * 0.112, hum.spineY(0.58 - i * 0.06), zS(0.58 - i * 0.06, 0.105, -0.002), 0.03, 0.0045, 0.008, 0, s * 0.7, s * 0.35);
      E(SP, X.seam, s * 0.062, hum.spineY(0.36), zS(0.36, 0.062, -0.002), 0.005, 0.1, 0.008, 0, 0, s * 0.12);
    }
    const belt = mesh(new THREE.TorusGeometry(1, 0.12, 8, 30), X.gold, J.hips, 0, 0.04, 0); belt.rotation.x = Math.PI / 2; belt.scale.set(D.pw * 0.43, D.pd * 0.5, 0.16);
    // the speedometer, set into the black of its face
    const dz = r * 0.985;
    const dl = mesh(face, X.dial, hum.headMesh.parent, 0, r * 1.36, dz + 0.004); dl.scale.setScalar(r * 0.6); dl.rotation.x = -0.12;
    const dr = mesh(ring, X.gold, hum.headMesh.parent, 0, r * 1.36, dz); dr.scale.setScalar(r * 0.61); dr.rotation.x = -0.12;
    const npv = grp(hum.headMesh.parent, 0, r * 1.36, dz + 0.01); npv.rotation.x = -0.12;
    const ng = new THREE.BoxGeometry(0.07, 0.95, 0.02); ng.translate(0, 0.32, 0); const needle = mesh(ng, X.rein, npv); needle.scale.setScalar(r * 0.55); needle.userData.dyn = true;
    E(npv, X.gold, 0, 0, 0.004, r * 0.075, r * 0.075, r * 0.05);
    // ears like lamps, and a vine wound round its head in a cross
    for (const s of [-1, 1]) E(A, X.yellow, s * r * 0.93, -r * 0.05, 0, r * 0.2, r * 0.24, r * 0.24);
    for (const [a, b] of [[0.62, 0.3], [-0.62, -0.3]]) { const v = mesh(new THREE.TorusGeometry(r * 1.03, r * 0.05, 6, 34), X.vine, A, 0, r * 0.28, -r * 0.05); v.rotation.set(Math.PI / 2 - 0.34, a, b); v.scale.set(0.97, 1.0, 1); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; E(A, X.vine, Math.sin(a) * r * 0.97, r * (0.55 + 0.2 * Math.cos(a * 2)), Math.cos(a) * r * 0.9 - r * 0.08, r * 0.11, r * 0.05, r * 0.075, 0, a, 0.5); }
    // long feathers fanning out from the neck, pink at the tips
    for (let i = 0; i < 15; i++) {
      const u = i / 14, a = lerp(-2.45, 2.45, u), side = Math.abs(u - 0.5) * 2, L = lerp(0.4, 0.25, side * side), f = grp(J.neck, 0, 0.0, -0.01);
      f.rotation.order = 'YXZ'; f.rotation.set(0.86 + (i % 2) * 0.2, a + Math.PI, 0);
      E(f, i % 2 ? X.plumeT : X.plume, 0, 0.07 + L * 0.46, 0, 0.032, L * 0.5, 0.009); E(f, X.pink, 0, 0.07 + L * 0.93, 0.001, 0.024, L * 0.17, 0.0105); E(f, X.shade, 0, 0.07 + L * 0.46, 0.007, 0.004, L * 0.46, 0.004);
    }
    // clocks on the shoulders, forearms and the backs of the hands; a little fur down the forearms
    for (const s of [1, -1]) {
      const k = s === 1 ? 'L' : 'R', sh = J['sh' + k], el = J['el' + k], ha = J['hand' + k];
      E(sh, X.coat, s * 0.008, 0.0, 0, D.ur * 1.45, D.ur * 1.35, D.ur * 1.45); clock(sh, D.ur * 1.0, s * D.ur * 1.42, 0.0, 0, 0, s * Math.PI / 2, 0);
      clock(el, D.fr * 0.82, s * D.fr * 0.98, -D.fa * 0.5, 0, 0, s * Math.PI / 2, 0);
      clock(ha, 0.03, s * 0.026, -0.055, 0, 0, s * Math.PI / 2, 0);
      const wr = mesh(new THREE.TorusGeometry(D.fr * 1.02, 0.011, 8, 18), X.gold, el, 0, -D.fa * 0.9, 0); wr.rotation.x = Math.PI / 2;
      for (let i = 0; i < 5; i++) cone(el, X.shade, 0.013, 0.075, s * D.fr * 0.5, -D.fa * (0.16 + i * 0.15), -D.fr * 0.95, -2.5, 0, s * 0.3);
    }
    // the gold socket between its shoulder blades, and the ribbed cable that comes out of it
    const bz = -zS(0.78) - 0.004;
    mesh(new THREE.TorusGeometry(0.062, 0.018, 8, 24), X.gold, SP, 0, hum.spineY(0.78), bz); mesh(new THREE.TorusGeometry(0.036, 0.013, 8, 20), X.gold, SP, 0, hum.spineY(0.78), bz - 0.016);
    const sockA = grp(SP, 0, hum.spineY(0.78), bz - 0.02);
    const NR2 = 30, cable = new THREE.InstancedMesh(new THREE.TorusGeometry(0.034, 0.019, 7, 14), X.gold, NR2); cable.frustumCulled = false; root.add(cable);
    // the reins: hand to bit, kept straight every frame
    const RG = new THREE.CylinderGeometry(0.008, 0.008, 1, 6); RG.translate(0, 0.5, 0);
    const reins = [mesh(RG, X.rein, root), mesh(RG, X.rein, root)]; for (const q of reins) q.userData.dyn = true;
    root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    weldStand(root);
    return { root, H, S, body, neck, head, bit, legs, hum, j: J, M, X, reins, hands, needle, cable, NR2, sockA, sockB, kit: 'mih', kind: 'mih', side: 1, spin: 0, wind: 0, preview: { s: 0.72, y: -0.05 }, idle(t, dt) { MIHM.pose(this, 0, t, dt || 1 / 60); } };
  },
  /* 0 idle · 1 chop · 2 gallop · 3 hooves · 4 the cut · 5 gone (a blink) · 6 arms up (Universal Reset) · 7 knives */
  pose(m, act, t, dt) {
    if (!m.hum) return;
    const s = m.side || 1, mir = P => Pose3.mir(P, s);
    const reins = { shL: [-0.62, 0, 0.12], elL: [-0.95, 0.15, 0], handL: [0.2, 0, 0], shR: [-0.62, 0, -0.12], elR: [-0.95, -0.15, 0], handR: [0.2, 0, 0] };
    let P, rate = 14;
    switch (act) {
      case 1: P = mir({ spine: [0.22, -0.62, 0.04], head: [-0.06, 0.5, 0], shR: [-1.62, 0, 0.1], elR: [-0.04], handR: [0, 0, -0.12], shL: [-0.2, 0, 0.65], elL: [-1.5, 0.4, 0] }); rate = 34; break;
      case 2: P = Object.assign({ spine: [0.52, 0, 0], head: [-0.4, 0, 0] }, reins); rate = 12; break;
      case 3: P = { spine: [-0.3, 0, 0], head: [0.28, 0, 0], shL: [-0.5, 0, 1.0], elL: [-1.2], shR: [-0.5, 0, -1.0], elR: [-1.2] }; rate = 20; break;
      case 4: P = mir({ spine: [0.16, 0.75, 0], head: [-0.05, -0.6, 0], shR: [-1.35, 0.5, -0.95], elR: [-0.1], handR: [0, 0, -0.35], shL: [-0.45, 0, 0.9], elL: [-1.1] }); rate = 36; break;
      case 5: P = { spine: [0.75, 0, 0], head: [-0.6, 0, 0], shL: [0.85, 0, 0.4], elL: [-0.15], shR: [0.85, 0, -0.4], elR: [-0.15] }; rate = 30; break;
      case 6: P = { spine: [-0.28, 0, 0], head: [-0.5, 0, 0], shL: [-2.65, 0, 0.55], elL: [-0.22], handL: [-0.3, 0, 0], shR: [-2.65, 0, -0.55], elR: [-0.22], handR: [-0.3, 0, 0] }; rate = 7; break;
      case 7: { const q = Math.sin(t * 22) * 0.5; P = { spine: [0.1, q * 0.5, 0], head: [-0.06, -q * 0.4, 0], shL: [-1.5 - q * 0.5, 0, 0.5 + q * 0.6], elL: [-0.35], shR: [-1.5 + q * 0.5, 0, -0.5 + q * 0.6], elR: [-0.35] }; rate = 30; break; }
      default: P = Object.assign({ spine: [0.05 + Math.sin(t * 1.3) * 0.015, Math.sin(t * 0.5) * 0.05, 0], head: [0.06, Math.sin(t * 0.43) * 0.16, 0] }, reins);
    }
    Pose3.apply(m, P, dt, rate, act === 0 || act === 2, t);
    // the horse
    const L = m.legs, k = 1 - Math.exp(-(act === 2 ? 30 : act === 3 ? 34 : 14) * dt);
    let bodyX = 0, bodyY = Math.sin(t * 1.5) * 0.02, bodyZ = 0, neckX = 0.6 + Math.sin(t * 0.9) * 0.03, headX = 2.05 + Math.sin(t * 0.6) * 0.03;
    for (const l of L) {
      const a = l.x > 0 ? 0 : Math.PI; let hx, kx;
      if (act === 2) { const ph = t * 17 + (l.x > 0 ? 0 : 1.1); hx = -0.35 + Math.sin(ph) * 0.95; kx = 0.35 + Math.max(0, Math.cos(ph)) * 1.5; }
      else if (act === 3) { const f = Math.sin(t * 40 + a); hx = -1.35 + f * 0.45; kx = 0.75 - f * 0.75; }
      else if (act === 6) { const f = Math.sin(t * 3.2 + a); hx = -1.05 + f * 0.3; kx = 1.35 + f * 0.35; }
      else if (act === 5) { hx = 0.5; kx = 1.15; }
      else if (act === 1 || act === 4 || act === 7) { hx = l.x > 0 ? -0.5 : 0.2; kx = l.x > 0 ? 0.9 : 0.25; }
      else { const u = Math.max(0, Math.sin(t * 0.7 + a)); hx = -0.28 * u; kx = 0.1 + 0.55 * u; }
      l.hip.rotation.x += (hx - l.hip.rotation.x) * k; l.kn.rotation.x += (kx - l.kn.rotation.x) * k;
    }
    if (act === 2) { bodyX = 0.16 + Math.sin(t * 17) * 0.05; bodyY = Math.abs(Math.sin(t * 8.5)) * 0.07; neckX = 0.88; headX = 1.6; }
    else if (act === 3) { bodyX = -0.32; bodyY = 0.12; bodyZ = -0.18; neckX = 0.38; }
    else if (act === 6) { bodyX = -0.34; bodyY = 0.22; bodyZ = -0.15; neckX = 0.14; headX = 1.7; }
    else if (act === 5) { bodyX = 0.42; neckX = 0.95; headX = 1.45; }
    const b = m.body; b.rotation.x += (bodyX - b.rotation.x) * k; b.position.y += (bodyY - b.position.y) * k; b.position.z += (bodyZ - b.position.z) * k;
    m.neck.rotation.x += (neckX - m.neck.rotation.x) * k; m.head.rotation.x += (headX - m.head.rotation.x) * k;
    // the clocks turn faster the faster time goes
    const w = m === StandCtl.model ? MIHK.g : m.wind || 0, fast = UR.on ? 1 : w;
    m.spin += dt * (0.6 + 26 * fast * fast + (act ? 5 : 0));
    for (const q of m.dials) q.m.rotation.z = -m.spin * q.k;
    m.needle.rotation.z = 2.35 - 4.7 * clamp(fast * 0.94 + (act ? 0.05 : 0), 0, 1) + Math.sin(t * 31) * 0.03 * fast;
    if (!m.root.parent) return;
    m.root.updateMatrixWorld(true);
    // the cable: out of its back, up and round, into the horse
    const A = m.root.worldToLocal(m.sockA.getWorldPosition(_mhV)).clone(), B = m.root.worldToLocal(m.sockB.getWorldPosition(_mhV)).clone();
    const C1 = A.clone().add(V3(0, 0.2, -0.42)), C2 = B.clone().add(V3(0, 0.1, -0.5)), p = _mhV, q = _mhV2, N = m.NR2;
    const bz = (u, o) => { const v = 1 - u; return o.set(0, 0, 0).addScaledVector(A, v * v * v).addScaledVector(C1, 3 * v * v * u).addScaledVector(C2, 3 * v * u * u).addScaledVector(B, u * u * u); };
    for (let i = 0; i < N; i++) { const u = i / (N - 1); bz(u, p); bz(Math.min(1, u + 0.02), q); if (u > 0.97) { bz(u - 0.02, q); q.sub(p).negate().add(p); } _mhO.position.copy(p); _mhO.up.set(1, 0, 0); _mhO.lookAt(q); _mhO.scale.setScalar(1); _mhO.updateMatrix(); m.cable.setMatrixAt(i, _mhO.matrix); }
    m.cable.instanceMatrix.needsUpdate = true;
    // reins, hand to bit
    const bw = m.bit.getWorldPosition(_mhV2), holds = act === 0 || act === 2;
    for (let i = 0; i < 2; i++) {
      const rn = m.reins[i]; if (!holds && act !== 3) { rn.visible = false; continue; } rn.visible = true;
      const hw = (i ? m.j.handR : m.j.handL).getWorldPosition(_mhV); m.root.worldToLocal(hw); hw.y -= 0.04;
      const bl = m.root.worldToLocal(bw.clone()); bl.x += i ? -0.056 : 0.056;
      const d = bl.sub(hw), len = d.length();
      rn.position.copy(hw); rn.scale.set(1, Math.max(0.01, len), 1);
      rn.quaternion.setFromUnitVectors(_mhY, d.multiplyScalar(1 / Math.max(len, 1e-4)));
    }
  }
};

/* ---------------- afterimages, the trail, holes in walls, splitting ---------------- */
const MIHX = {
  ghosts: [], gi: 0, geo: null, decals: [], anims: [], falling: [], restores: [], _hole: null, _flesh: null,
  fleshMat() { return this._flesh || (this._flesh = new THREE.MeshStandardMaterial({ color: '#8e1420', roughness: 0.35, emissive: '#2a0006', emissiveIntensity: 0.4, side: THREE.DoubleSide })); },
  ghost(p, yaw, kick) {
    if (!this.geo) this.geo = { t: capsule(0.17, 0.36), h: new THREE.SphereGeometry(0.12, 10, 8), l: capsule(0.06, 0.46) };
    if (this.ghosts.length < 18) {
      const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: '#f6e9ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
      mesh(this.geo.t, mat, g, 0, 1.12, 0); mesh(this.geo.h, mat, g, 0, 1.6, 0);
      const parts = [];
      for (const [x, y, rx] of [[0.1, 0.5, 0.45], [-0.1, 0.5, -0.45], [0.24, 1.2, -0.7], [-0.24, 1.2, 0.7]]) { const pv = grp(g, x, y + 0.27, 0); mesh(this.geo.l, mat, pv, 0, -0.27, 0); pv.rotation.x = rx; parts.push(pv); }
      g.traverse(o => { if (o.isMesh) { o.renderOrder = 59; o.castShadow = false; } }); g.userData = { mat, parts, life: 0, t: 0 }; g.visible = false; this.ghosts.push(g);
    }
    const g = this.ghosts[this.gi++ % this.ghosts.length];
    if (g.parent !== R.scene) R.scene.add(g);
    g.position.copy(p); g.rotation.set(0, yaw, 0); g.visible = true;
    const u = g.userData; u.t = 0; u.life = kick ? 0.55 : 0.32; u.mat.opacity = kick ? 0.6 : 0.38; u.mat.color.set(kick ? '#ffe7a8' : '#f6e9ff');
    const P = u.parts; if (kick) { P[0].rotation.x = -1.3; P[1].rotation.x = 0.2; P[2].rotation.x = -1.5; P[3].rotation.x = 0.5; } else { P[0].rotation.x = 0.45; P[1].rotation.x = -0.45; P[2].rotation.x = -0.7; P[3].rotation.x = 0.7; }
    return g;
  },
  /* the trail ribbon behind you */
  trail: null,
  trailAdd(p) {
    if (!this.trail) {
      const N = 30, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 2 * 3), col = new Float32Array(N * 2 * 3), idx = [];
      for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
      m.frustumCulled = false; m.userData.urKeep = true;
      this.trail = { m, N, pts: [], idle: 0 };
    }
    const T = this.trail; if (T.m.parent !== R.scene) R.scene.add(T.m);
    T.pts.unshift(p.clone()); if (T.pts.length > T.N) T.pts.length = T.N; T.idle = 0; T.m.visible = true;
    this.trailDraw();
  },
  /* your own trail starts a little behind you, so it never sits on the camera */
  trailMe() {
    const v = _mhV.set(Player.vel.x, 0, Player.vel.z); if (v.lengthSq() < 1) return;
    v.normalize(); this.trailAdd(Player.pos.clone().addScaledVector(v, -1.1).add(V3(0, 0.85, 0)));
  },
  trailDraw() {
    const T = this.trail, pos = T.m.geometry.attributes.position, col = T.m.geometry.attributes.color, n = T.pts.length;
    for (let i = 0; i < T.N; i++) {
      const p = T.pts[Math.min(i, n - 1)], f = Math.pow(Math.max(0, 1 - i / Math.max(2, n - 1)), 1.4) * (T.fade == null ? 1 : T.fade), w = 0.5 * (1 - i / T.N) + 0.08;
      pos.setXYZ(i * 2, p.x, p.y + w, p.z); pos.setXYZ(i * 2 + 1, p.x, p.y - w, p.z);
      col.setXYZ(i * 2, 1.0 * f, 0.86 * f, 0.5 * f); col.setXYZ(i * 2 + 1, 0.45 * f, 0.9 * f, 1.0 * f);
    }
    pos.needsUpdate = true; col.needsUpdate = true;
  },
  /* the hole you leave in a wall */
  holeTex() {
    if (this._hole) return this._hole;
    return (this._hole = Tex.make(128, 256, (g, w, h) => {
      const body = () => {
        g.beginPath(); g.arc(64, 34, 20, 0, TAU);
        g.moveTo(40, 62); g.lineTo(88, 62); g.lineTo(118, 112); g.lineTo(106, 120); g.lineTo(86, 96); g.lineTo(84, 150);
        g.lineTo(102, 236); g.lineTo(80, 240); g.lineTo(64, 168); g.lineTo(48, 240); g.lineTo(26, 236); g.lineTo(44, 150); g.lineTo(42, 96); g.lineTo(22, 120); g.lineTo(10, 112); g.closePath();
      };
      g.lineJoin = 'round'; g.strokeStyle = 'rgba(90,86,80,0.95)'; g.lineWidth = 16; body(); g.stroke();
      g.strokeStyle = 'rgba(160,154,144,0.9)'; g.lineWidth = 7; body(); g.stroke();
      g.fillStyle = '#0a0a0c'; body(); g.fill();
      g.fillStyle = 'rgba(120,115,108,0.9)'; for (let i = 0; i < 60; i++) { const a = Math.random() * TAU, x = 64 + Math.cos(a) * rand(40, 62), y = 130 + Math.sin(a) * rand(80, 124); g.fillRect(x, y, rand(2, 6), rand(2, 6)); }
    }, { repeat: false }));
  },
  hole(p, n) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.1), new THREE.MeshBasicMaterial({ map: this.holeTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    m.position.copy(p).addScaledVector(n, 0.03); m.lookAt(p.clone().add(n));
    R.scene.add(m); this.decals.push(m);
    while (this.decals.length > 10) { const o = this.decals.shift(); if (o.parent) o.parent.remove(o); o.geometry.dispose(); o.material.dispose(); }
  },
  clearDecals() { for (const o of this.decals) { if (o.parent) o.parent.remove(o); o.geometry.dispose(); o.material.dispose(); } this.decals = []; },
  /* a part of a sphere whose texture still lines up with the whole one */
  partSphere(r, ws, hs, phS, phL, thS, thL) {
    const g = new THREE.SphereGeometry(r, ws, hs, phS, phL, thS, thL), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) { const ix = i % (ws + 1), iy = Math.floor(i / (ws + 1)); uv.setXY(i, (phS + ix / ws * phL) / TAU, 1 - (thS + iy / hs * thL) / Math.PI); }
    return g;
  },
  /* the head splits three quarters of the way down */
  splitHead(hum, keepMs) {
    if (!hum || !hum.headMesh || hum._mihHead) return;
    const hm = hum.headMesh, r = hm.geometry.parameters.radius, mat = hm.material;
    if (mat.map) { mat.map.wrapS = THREE.RepeatWrapping; mat.map.needsUpdate = true; }
    const hid = [hm, hum.hairGroup, hum.accGroup, hum.faceAcc].filter(o => o && o.visible);
    for (const o of hid) o.visible = false;
    const G = grp(hm.parent, hm.position.x, hm.position.y, hm.position.z); G.scale.copy(hm.scale);
    const th = 2 * Math.PI / 3, hy = -0.5 * r, fl = this.fleshMat();
    mesh(this.partSphere(r, 24, 4, 0, TAU, th, Math.PI - th), mat, G);
    const sh = new THREE.Shape(); sh.absarc(0, 0, r * 0.98, -Math.PI / 6, Math.PI * 7 / 6, false); sh.closePath();
    const cut = new THREE.ShapeGeometry(sh, 12), hinges = [];
    for (const s of [1, -1]) {
      const hg = grp(G, 0, hy, 0);
      mesh(this.partSphere(r, 16, 12, s > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, th), mat, hg, 0, -hy, 0);
      const cf = mesh(cut, fl, hg, s * 0.002, -hy, 0); cf.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
      hg.userData.s = s; hinges.push(hg);
    }
    hum._mihHead = { G, hid };
    this.anims.push({ hinges, t: 0, p: () => hm.parent ? hm.parent.getWorldPosition(V3()) : null });
    if (keepMs) this.restores.push({ at: performance.now() + keepMs, fn: () => this.unsplit(hum) });
  },
  /* cut in half at the waist: the top falls away */
  splitHalf(hum, dir, keepMs) {
    if (!hum || !hum.j || !hum.j.spine || hum._mihHalf) return;
    const sp = hum.j.spine;
    sp.updateWorldMatrix(true, true);
    const c = sp.clone(true); sp.matrixWorld.decompose(c.position, c.quaternion, c.scale);
    c.traverse(o => { if (o.isMesh) o.castShadow = false; });
    R.scene.add(c); sp.visible = false;
    const fl = this.fleshMat(), disc = new THREE.CircleGeometry(0.15, 16);
    const d1 = mesh(disc, fl, hum.j.hips, 0, 0.07, 0); d1.rotation.x = -Math.PI / 2; d1.scale.z = 0.8;
    const d2 = mesh(disc, fl, c, 0, 0, 0); d2.rotation.x = Math.PI / 2;
    const p = c.position.clone();
    for (let i = 0; i < 3; i++) FX.blood(p, dir || V3(0, 1, 0));
    this.falling.push({ o: c, v: (dir ? dir.clone().multiplyScalar(3.2) : V3()).add(V3(0, 2.2, 0)), w: V3(rand(-3, 3), rand(-2, 2), rand(-3, 3)), t: 0, floor: floorUnder(p.clone().add(V3(0, 0.5, 0))) });
    hum._mihHalf = { c, d1 };
    if (keepMs) this.restores.push({ at: performance.now() + keepMs, fn: () => this.unsplit(hum) });
  },
  unsplit(hum) {
    const H = hum._mihHead; if (H) { if (H.G.parent) H.G.parent.remove(H.G); for (const o of H.hid) o.visible = true; hum._mihHead = null; }
    const F = hum._mihHalf; if (F) { if (F.c.parent) F.c.parent.remove(F.c); if (F.d1.parent) F.d1.parent.remove(F.d1); hum.j.spine.visible = true; hum._mihHalf = null; }
  },
  tick(dt) {
    for (const g of this.ghosts) {
      const u = g.userData; if (!g.visible) continue;
      u.t += dt; u.mat.opacity = Math.max(0, u.mat.opacity - dt * (0.5 / u.life)); if (u.t >= u.life) g.visible = false;
    }
    const T = this.trail;
    if (T && T.m.visible) { T.idle += dt; T.fade = clamp(1 - (T.idle - 0.05) / 0.35, 0, 1); if (T.idle > 0.05) this.trailDraw(); if (T.idle > 0.45) { T.m.visible = false; T.pts.length = 0; T.fade = 1; } }
    for (let i = this.anims.length - 1; i >= 0; i--) {
      const a = this.anims[i]; a.t += dt; const o = 0.42 * smooth(clamp(a.t / 0.22, 0, 1));
      for (const hg of a.hinges) hg.rotation.z = -hg.userData.s * o;
      if (a.t < 0.5 && Math.random() < dt * 10) { const p = a.p(); if (p) FX.blood(p.add(V3(0, 0.15, 0)), V3(rand(-1, 1), 1, rand(-1, 1))); }
      if (a.t > 0.6) this.anims.splice(i, 1);
    }
    for (let i = this.falling.length - 1; i >= 0; i--) {
      const f = this.falling[i]; f.t += dt;
      if (!f.rest) {
        f.v.y -= 15 * dt; f.o.position.addScaledVector(f.v, dt);
        f.o.rotation.x += f.w.x * dt; f.o.rotation.z += f.w.z * dt;
        if (f.o.position.y < f.floor + 0.18) { f.o.position.y = f.floor + 0.18; f.rest = true; FX.particles(f.o.position.clone(), 6, FX.geo.drop, FX.mat('#8a0f12'), 2, 0.5); }
      }
      if (f.t > 9) { if (f.o.parent) f.o.parent.remove(f.o); this.falling.splice(i, 1); }
    }
    if (this.restores.length) { const now = performance.now(); for (let i = this.restores.length - 1; i >= 0; i--) if (now > this.restores[i].at) { const r = this.restores.splice(i, 1)[0]; try { r.fn(); } catch (e) { } } }
  },
  clear() {
    for (const g of this.ghosts) g.visible = false;
    if (this.trail) { this.trail.m.visible = false; this.trail.pts.length = 0; }
    for (const f of this.falling) if (f.o.parent) f.o.parent.remove(f.o);
    this.falling = []; this.anims = []; this.clearDecals();
    for (const r of this.restores) { try { r.fn(); } catch (e) { } } this.restores = [];
  }
};

/* ---- more of them: streaks, cuts, hanging knives, a bent palm ---- */
Object.assign(MIHX, {
  pool: { streak: [], slash: [] }, storms: [], palms: [], q: [],
  wait(t, fn) { this.q.push({ t, fn }); },
  _add(c, o) { return new THREE.MeshBasicMaterial(Object.assign({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }, o || {})); },
  take(kind, make, max) {
    const L = this.pool[kind]; let q = L.find(x => !x.on);
    if (!q) { if (L.length < max) { q = make(); L.push(q); } else q = L.reduce((a, b) => (a.t / a.life > b.t / b.life ? a : b)); }
    q.on = true; q.t = 0; q.life = 1; if (q.o.parent !== R.scene) R.scene.add(q.o); q.o.visible = true; return q;
  },
  lineTex() {
    return this._lt || (this._lt = Tex.make(64, 32, (g, w, h) => {
      const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, 'rgba(255,255,255,0)'); a.addColorStop(0.5, 'rgba(255,255,255,1)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'destination-in'; const b = g.createLinearGradient(0, 0, w, 0); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(0.75, 'rgba(0,0,0,1)'); b.addColorStop(1, 'rgba(0,0,0,0.2)'); g.fillStyle = b; g.fillRect(0, 0, w, h);
    }, { repeat: false }));
  },
  /* the world goes dark for a moment while time is yours, so only the light you leave shows. A slow fade, never a flash */
  dk: null, dkT: 0, dkA: 0, dkM: 0,
  dark(sec, a = 0.6) { this.dkT = Math.max(this.dkT, sec); this.dkM = a; },
  darkTick(dt) {
    if (this.dkT > 0) this.dkT -= dt; const want = this.dkT > 0 ? this.dkM : 0; if (!want && this.dkA < 0.004) { if (this.dk) this.dk.visible = false; return; }
    this.dkA = damp(this.dkA, want, want ? 16 : 7, dt);
    if (!this.dk) { const m = new THREE.Mesh(new THREE.SphereGeometry(6, 12, 8), new THREE.MeshBasicMaterial({ color: '#0d0724', transparent: true, opacity: 0, depthTest: false, depthWrite: false, side: THREE.BackSide, fog: false })); m.renderOrder = 50; m.frustumCulled = false; this.dk = m; }
    if (this.dk.parent !== R.scene) R.scene.add(this.dk); this.dk.visible = true; this.dk.position.copy(R.camera.position); this.dk.material.opacity = this.dkA;
  },
  /* where you went, drawn as a line of light */
  streak(a, b, color = '#ffe7b0', life = 0.35, w = 0.5) {
    const d = b.clone().sub(a), L = d.length(); if (L < 0.05) return;
    const q = this.take('streak', () => {
      const g = new THREE.Group(), geo = this._sg || (this._sg = new THREE.PlaneGeometry(1, 1)), mat = this._add('#fff', { map: this.lineTex() });
      const m1 = mesh(geo, mat, g), m2 = mesh(geo, mat, g); m2.rotation.x = Math.PI / 2; for (const m of [m1, m2]) { m.frustumCulled = false; m.castShadow = false; m.renderOrder = 60; } return { o: g, mat };
    }, 40);
    q.o.position.copy(a).addScaledVector(d, 0.5); q.o.quaternion.setFromUnitVectors(_mhV.set(1, 0, 0), d.multiplyScalar(1 / L)); q.L = L; q.w = w; q.life = life; q.mat.color.set(color);
    q.upd = u => { q.o.scale.set(q.L * (1 - u * 0.25), q.w * (1 - u), q.w * (1 - u)); q.mat.opacity = 0.85 * (1 - u); }; q.upd(0);
  },
  /* a cut: a thin bright crescent that opens and is gone */
  slash(p, size = 1.2, color = '#fff6d8', life = 0.22, roll) {
    const q = this.take('slash', () => {
      const sh = this._cg || (this._cg = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 1, 0.55, Math.PI - 0.55, false); s.absarc(0, -0.16, 1.02, Math.PI - 0.66, 0.66, true); s.closePath(); const g = new THREE.ShapeGeometry(s, 18); g.translate(0, -0.9, 0); return g; })());
      const g = new THREE.Group(), mat = this._add('#fff'), m = mesh(sh, mat, g); m.frustumCulled = false; m.castShadow = false; m.renderOrder = 61; return { o: g, mat };
    }, 48);
    q.o.position.copy(p); q.o.lookAt(R.camera.position); q.o.rotateZ(roll == null ? rand(0, TAU) : roll); q.life = life; q.mat.color.set(color);
    q.upd = u => { const k = smooth(clamp(u * 3, 0, 1)); q.o.scale.set(size * (0.4 + 0.9 * k), size * (1.1 - 0.75 * u), 1); q.mat.opacity = 0.95 * (1 - u * u); }; q.upd(0);
  },
  /* ---- knives: they hang, all pointing one way, then they're there ---- */
  _knife: null,
  knifeGeo() {
    if (this._knife) return this._knife;
    const bl = new THREE.CylinderGeometry(0.001, 0.034, 0.32, 4, 1); bl.scale(1, 1, 0.22); bl.translate(0, 0.21, 0);
    const gd = new THREE.BoxGeometry(0.09, 0.022, 0.028); gd.translate(0, 0.045, 0); const hd = new THREE.CylinderGeometry(0.014, 0.018, 0.13, 8); hd.translate(0, -0.03, 0); const pm = new THREE.SphereGeometry(0.021, 8, 6); pm.translate(0, -0.1, 0);
    const parts = [bl, gd, hd, pm], cols = ['#f4f7ff', '#e2b443', '#2a2030', '#e2b443'], g = mergeGeos(parts), c = new Float32Array(g.attributes.position.count * 3);
    parts.forEach((q, i) => { _mhC.set(cols[i]); for (let v = q._vo; v < q._vo + q._vc; v++) { c[v * 3] = _mhC.r; c[v * 3 + 1] = _mhC.g; c[v * 3 + 2] = _mhC.b; } });
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.rotateX(Math.PI / 2);   // the point looks along +z
    this._kmat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, fog: false });
    return (this._knife = g);
  },
  /* c(): where they're going · n · onHit(i, p). Everyone's screen runs this from the same seed, so it looks the same */
  storm(c, n, seed, onHit) {
    const g = this.knifeGeo(), m = new THREE.InstancedMesh(g, this._kmat, n); m.frustumCulled = false; m.castShadow = false; m.renderOrder = 58; R.scene.add(m);
    let sd = (seed * 9301 + 49297) % 233280; const rn = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    const c0 = c().clone(), W = { m, n, c, t: 0, k: [], onHit, c0 };
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + rn() * 0.4, y = lerp(-0.12, 0.95, (i + 0.5) / n), rr = Math.sqrt(1 - y * y), d = 3.6 + rn() * 1.9, o = V3(Math.cos(a) * rr * d, y * d * 0.82, Math.sin(a) * rr * d);
      if (o.y < -1.0) o.y = -1.0;
      W.k.push({ o, at: i / n * 0.42, go: 0.62 + rn() * 0.12, hit: false, off: V3((rn() - 0.5) * 0.34, (rn() - 0.5) * 0.85, (rn() - 0.5) * 0.34), roll: rn() * TAU });
      _mhO.scale.setScalar(0.0001); _mhO.position.copy(c0); _mhO.updateMatrix(); m.setMatrixAt(i, _mhO.matrix);
    }
    this.storms.push(W); return W;
  },
  stormTick(dt) {
    for (let j = this.storms.length - 1; j >= 0; j--) {
      const W = this.storms[j]; W.t += dt; const c = W.c().clone();
      for (let i = 0; i < W.n; i++) {
        const k = W.k[i], end = c.clone().add(k.off), start = W.c0.clone().add(k.o); let s = 0;
        if (W.t >= k.at) {
          if (W.t < k.go) {
            s = 3.1 * clamp((W.t - k.at) / 0.12, 0, 1);
            _mhO.position.copy(start).addScaledVector(k.o, 0.012 * Math.sin(W.t * 9 + i) + 0.09 * smooth(clamp((W.t - k.go + 0.16) / 0.16, 0, 1)));   // they draw back a little first
            if (!k.s) { k.s = 1; if (i % 4 === 0) Sfx.tone({ freq: rand(2400, 3600), to: 4200, type: 'triangle', gain: 0.018, dur: 0.06 }); }
          } else {
            const u = clamp((W.t - k.go) / 0.085, 0, 1); _mhO.position.copy(start).lerp(end, u); s = 3.1;
            if (u >= 1) {
              if (!k.hit) { k.hit = true; k.b = start.clone().sub(end).normalize().multiplyScalar(0.42); this.streak(start, end, '#bcd2ff', 0.34, 0.26); if (W.onHit) W.onHit(i, end.clone()); }
              s = 2.0 * (1 - clamp((W.t - k.go - 0.7) / 0.35, 0, 1)); _mhO.position.add(k.b);
            }
          }
          _mhO.up.set(0, 1, 0); _mhO.lookAt(end); _mhO.rotateZ(k.roll);
        } else _mhO.position.copy(W.c0);
        _mhO.scale.setScalar(Math.max(0.0001, s)); _mhO.updateMatrix(); W.m.setMatrixAt(i, _mhO.matrix);
      }
      W.m.instanceMatrix.needsUpdate = true;
      if (W.t > 2) { if (W.m.parent) W.m.parent.remove(W.m); W.m.dispose(); this.storms.splice(j, 1); }
    }
  },
  /* ---- a palm tree, bent right back, then let go ---- */
  palmMesh() {
    const g = new THREE.Group(), seg = [], bark = this._pb || (this._pb = new THREE.MeshStandardMaterial({ color: '#8a6f4d', roughness: 0.9 })), leaf = this._pl || (this._pl = new THREE.MeshStandardMaterial({ color: '#4f9a45', roughness: 0.7, side: THREE.DoubleSide, emissive: '#1c3f16', emissiveIntensity: 0.3 }));
    let par = g; const n = 7, L = 0.95;
    for (let i = 0; i < n; i++) { const s = grp(par, 0, i ? L : 0, 0); mesh(new THREE.CylinderGeometry(0.17 - 0.012 * (i + 1), 0.17 - 0.012 * i, L * 1.06, 9), bark, s, 0, L / 2, 0); seg.push(s); par = s; }
    const top = grp(par, 0, L, 0);
    for (let i = 0; i < 9; i++) {
      const f = grp(top, 0, 0, 0); f.rotation.order = 'YXZ'; f.rotation.set(1.05 + (i % 3) * 0.2, i / 9 * TAU, 0);
      const q = mesh(new THREE.ConeGeometry(0.28, 2.5, 4), leaf, f, 0, 1.2, 0); q.scale.z = 0.12; const q2 = mesh(new THREE.ConeGeometry(0.22, 1.2, 4), leaf, f, 0, 2.5, 0.25); q2.scale.z = 0.12; q2.rotation.x = 0.7;
    }
    for (let i = 0; i < 3; i++) mesh(new THREE.SphereGeometry(0.13, 8, 6), bark, top, Math.sin(i * 2.1) * 0.2, -0.12, Math.cos(i * 2.1) * 0.2);
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });
    return { g, seg, top };
  },
  palm(p, yaw) { const P = this.palmMesh(); P.g.position.copy(p); P.g.rotation.y = yaw; R.scene.add(P.g); P.t = 0; P.g.scale.setScalar(0.01); this.palms.push(P); return P; },
  palmTick(dt) {
    for (let i = this.palms.length - 1; i >= 0; i--) {
      const P = this.palms[i]; P.t += dt; const t = P.t; let b;
      if (t < 0.34) b = -0.27 * smooth(t / 0.34); else { const u = t - 0.34; b = 0.17 * Math.exp(-u * 3.4) * Math.sin(u * 24) - 0.27 * Math.exp(-u * 34); }
      for (const s of P.seg) s.rotation.x = b;
      P.g.scale.setScalar(Math.max(0.01, t < 0.1 ? t / 0.1 : 1 - smooth(clamp((t - 1.5) / 0.4, 0, 1))));
      if (t > 1.95) { if (P.g.parent) P.g.parent.remove(P.g); P.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); this.palms.splice(i, 1); }
    }
  },
  boom(p, big = 1) {
    for (let i = 0; i < 3; i++) FX.ring(p.clone().add(V3(0, 0.2 + i * 0.5, 0)), i % 2 ? '#cfe0ff' : '#ffe7b0', (4 + i * 1.6) * big, 0.5 + i * 0.1);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, d = V3(Math.cos(a), 0.12, Math.sin(a)), o = p.clone().add(V3(0, 0.9, 0)); this.streak(o.clone().addScaledVector(d, 0.8), o.clone().addScaledVector(d, 5.5 * big), i % 2 ? '#ffe7b0' : '#cfe0ff', 0.4, 0.3); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; FX.puff(p.clone().add(V3(Math.cos(a) * 1.4, 0.3, Math.sin(a) * 1.4)), '#cfc8ba', 1.6, 0.9); }
    const k = Sfx.distGain ? Sfx.distGain(p) : 1; Sfx.noise({ type: 'lowpass', freq: 900, sweep: 90, gain: 0.9 * k, dur: 0.7 }); Sfx.tone({ freq: 90, to: 30, gain: 0.4 * k, dur: 0.5 });
  },
  poolTick(dt) {
    for (const kd in this.pool) for (const q of this.pool[kd]) { if (!q.on) continue; q.t += dt; const u = q.t / q.life; if (u >= 1) { q.on = false; q.o.visible = false; continue; } q.upd(u); }
  }
});
{
  const t0 = MIHX.tick, c0 = MIHX.clear;
  MIHX.tick = function (dt) {
    for (let i = this.q.length - 1; i >= 0; i--) { const w = this.q[i]; if ((w.t -= dt) <= 0) { this.q.splice(i, 1); try { w.fn(); } catch (e) { console.warn('mih', e); } } }
    t0.call(this, dt); this.darkTick(dt); this.poolTick(dt); this.stormTick(dt); this.palmTick(dt); };
  MIHX.clear = function () {
    c0.call(this); this.q = []; this.dkT = this.dkA = 0; if (this.dk) this.dk.visible = false;
    for (const kd in this.pool) for (const q of this.pool[kd]) { q.on = false; q.o.visible = false; }
    for (const W of this.storms) if (W.m.parent) W.m.parent.remove(W.m); this.storms = [];
    for (const P of this.palms) if (P.g.parent) P.g.parent.remove(P.g); this.palms = [];
  };
}

/* ---------------- Universal Reset ----------------
   run   45 s: time races, the sun becomes a belt of light, a black hole opens high in the sky
   rise  gravity lets go: everyone and everything drifts up, then is pulled up, into it
   white the universe starts again: morning, everything back where it was. Only the user lives through it */
const UR_T = 45, UR_RISE = 13.4, UR_NEED = 10, _mhC2 = new THREE.Color();
const UR = {
  on: false, ph: '', t: 0, k: 0, b: 0, by: null, mine: false, ct: 0, hud: null, rings: null, hole: null, p0: null, resetDeath: false, done: false, noclip: false, stuckT: 0, eye: 0, dir: new THREE.Vector3(0.1, 0.9, -0.42).normalize(), h: 0, white: 0, rmT: 0,
  speed(t) { return 0.25 * Math.pow(2, t / 4.6); },
  blend(k) { return smooth(clamp((k - 3) / 17, 0, 1)); },
  start(by, t0 = 0) {
    if (this.on || Game.mode !== OpenWorld) return false;
    this.on = true; this.ph = 'run'; this.t = t0; this.by = by; this.mine = by === 'me'; this.k = this.speed(t0); this.b = this.blend(this.k); this.ct = 0; this.h = 0; this.done = false; this.p0 = null; this.noclip = false; this.stuckT = 0; this.rmT = 0;
    this.ui(); this.hud.el.hidden = false;
    if (!this.mine) { const rp = Coop.remotes && Coop.remotes.get(by); UI.toast(`Time is speeding up. Stop ${rp ? rp.n : 'the Made in Heaven user'} before the sky opens!`, 'red', 4200); }
    Sfx.tone({ freq: 110, to: 220, type: 'sine', gain: 0.08, dur: 2.4 });
    return true;
  },
  decel() { if (!this.on || this.ph !== 'run') return; this.ph = 'decel'; UI.toast(this.mine ? 'Made in Heaven fell. Time is slowing back down.' : 'The Made in Heaven user is down. Time is slowing back down.', 'gold', 2800); },
  off() {
    this.on = false; this.ph = ''; this.mine = false; this.by = null; this.k = 0; this.b = 0; this.h = 0;
    if (this.hud) this.hud.el.hidden = true;
    if (this.rings) for (const r of this.rings) r.visible = false;
    if (this.hole) this.hole.visible = false;
    if (this.bits) for (const m of this.bits) m.visible = false;
  },
  /* the clock up top */
  ui() {
    if (this.hud) return this.hud;
    if (!$('#urCss')) document.head.append(h('style', { id: 'urCss' }, `#urHud{position:fixed;top:96px;left:50%;transform:translateX(-50%);z-index:9;pointer-events:none;display:flex;align-items:center;gap:12px;padding:8px 16px 8px 10px;border-radius:40px;background:rgba(10,8,22,.72);border:1px solid rgba(226,180,67,.55);font-family:'Dela Gothic One',Arial,sans-serif;color:#fff}
#urHud[hidden]{display:none}#urHud svg{width:58px;height:58px}#urHud .tm{font-size:26px;letter-spacing:.08em;min-width:92px;text-align:center}#urHud .sp{font-size:12px;letter-spacing:.14em;color:#e2b443;text-align:center}#urHud .nm{font-size:10px;letter-spacing:.22em;color:#c9c2ff;opacity:.9;text-align:center}
#urWhite{position:fixed;inset:0;z-index:4;pointer-events:none;background:radial-gradient(circle at 50% 45%,#fff 0%,#fdf8ee 55%,#efe9ff 100%);opacity:0}
#owHud .big.reset b{color:#e8e2ff;font-size:min(7vw,64px);letter-spacing:.08em;text-shadow:0 5px 0 #1a1238,0 0 40px #000;font-weight:400;text-align:center}`));
    const svg = `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#1b1630" stroke="#e2b443" stroke-width="5"/><circle cx="60" cy="60" r="47" fill="#f7efd8"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, r0 = i % 3 ? 40 : 34; return `<line x1="${(60 + Math.sin(a) * r0).toFixed(1)}" y1="${(60 - Math.cos(a) * r0).toFixed(1)}" x2="${(60 + Math.sin(a) * 45).toFixed(1)}" y2="${(60 - Math.cos(a) * 45).toFixed(1)}" stroke="#6b5416" stroke-width="3"/>`; }).join('')}<circle class="bl" cx="60" cy="60" r="42" fill="#3a2f62" opacity="0"/><line class="hh" x1="60" y1="60" x2="60" y2="34" stroke="#1d1a2a" stroke-width="6" stroke-linecap="round"/><line class="mh" x1="60" y1="60" x2="60" y2="20" stroke="#1d1a2a" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="60" r="5" fill="#e2b443"/></svg>`;
    const el = h('div', { id: 'urHud', hidden: true });
    el.innerHTML = `${svg}<div><div class="tm">0:45</div><div class="sp">TIME SPEED 15x</div><div class="nm">UNIVERSAL RESET</div></div>`;
    document.body.append(el);
    const wh = h('div', { id: 'urWhite' }); document.body.append(wh);
    return (this.hud = { el, wh, tm: el.querySelector('.tm'), sp: el.querySelector('.sp'), nm: el.querySelector('.nm'), hh: el.querySelector('.hh'), mh: el.querySelector('.mh'), bl: el.querySelector('.bl'), last: '' });
  },
  hudTick() {
    const U = this.hud; if (!U || U.el.hidden) return;
    if ($('#hud') && $('#hud').hidden && Game.mode === OpenWorld && !Player.downed) { U.el.style.visibility = 'hidden'; return; } else U.el.style.visibility = '';
    const hr = Realism.hour, k = this.k, up = this.ph === 'rise';
    U.hh.setAttribute('transform', `rotate(${((hr % 12) / 12 * 360).toFixed(1)} 60 60)`); U.mh.setAttribute('transform', `rotate(${((hr % 1) * 360).toFixed(1)} 60 60)`);
    U.mh.style.opacity = k > 1.2 ? 0 : 1; U.hh.style.opacity = k > 12 ? 0 : 1;
    U.bl.setAttribute('opacity', clamp((k - 1.2) / 3, 0, 0.55) + clamp((k - 12) / 20, 0, 0.3));
    const left = Math.max(0, UR_T - this.t), H2 = Math.floor(hr), M2 = Math.floor((hr % 1) * 60);
    const txt = up ? '--:--' : this.ph === 'run' ? `0:${String(Math.ceil(left)).padStart(2, '0')}` : `${String(H2).padStart(2, '0')}:${String(M2).padStart(2, '0')}`;
    if (txt !== U.last) { U.tm.textContent = txt; U.last = txt; }
    U.sp.textContent = up ? 'GRAVITY IS GONE' : this.ph === 'decel' ? `SLOWING DOWN ${Math.max(1, Math.round(k * 60))}x` : `TIME SPEED ${Math.round(k * 60).toLocaleString()}x`;
    U.nm.textContent = this.ph === 'run' ? (this.mine ? 'STAY ALIVE' : 'STOP THEM') : up ? 'UNIVERSAL RESET' : 'TIME SLOWS DOWN';
  },
  /* the sun and moon as streaks: steady bands, never flashing */
  ringsMake() {
    if (this.rings) return this.rings;
    const mk = (r, tube, col) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 6, 120), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.frustumCulled = false; m.renderOrder = -1; return m; };
    return (this.rings = [mk(2350, 34, '#ffd27a'), mk(2560, 20, '#cfd8ff')]);
  },
  /* the black hole: a disc of burning light winding into nothing */
  holeMake() {
    if (this.hole) return this.hole;
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uA: { value: 0 } },
      vertexShader: 'varying vec2 vP; void main(){ vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `precision highp float; varying vec2 vP; uniform float uT, uA;
float hs(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p){ return ns(p) * 0.55 + ns(p * 2.07 + 7.1) * 0.29 + ns(p * 4.3 + 3.3) * 0.16; }
void main(){
  float r = length(vP); if (r > 1.0) discard; float a = atan(vP.y, vP.x), rc = 0.2;
  float s1 = a + 3.4 * log(r + 0.03) - uT * 0.55, s2 = a + 4.6 * log(r + 0.03) - uT * 0.32;
  float n1 = fb(vec2(cos(s1), sin(s1)) * 2.3 + vec2(r * 2.2, uT * 0.05)), n2 = fb(vec2(cos(s2), sin(s2)) * 5.2 - vec2(uT * 0.07, r * 3.0));
  float arm = 0.5 + 0.5 * cos(s1 * 2.0), n = n1 * 0.6 + n2 * 0.4;
  float fall = pow(1.0 - smoothstep(rc, 1.0, r), 1.7), in0 = smoothstep(rc, rc * 1.3, r);
  float lum = in0 * fall * (0.35 + 2.4 * n * n + 0.45 * arm * n) * (0.82 + 0.36 * cos(a - 0.7));
  vec3 c = mix(vec3(1.0, 0.95, 0.84), vec3(1.0, 0.62, 0.26), smoothstep(0.22, 0.4, r)); c = mix(c, vec3(0.78, 0.26, 0.52), smoothstep(0.36, 0.62, r)); c = mix(c, vec3(0.3, 0.2, 0.72), smoothstep(0.56, 0.9, r));
  float ring = exp(-pow((r - rc * 1.1) / 0.013, 2.0)) * 1.5 + exp(-pow((r - rc * 1.1) / 0.05, 2.0)) * 0.45;
  float core = 1.0 - smoothstep(rc, rc * 1.05, r), edge = 1.0 - smoothstep(0.82, 1.0, r);
  float veil = 0.5 * edge * smoothstep(1.0, 0.3, r);
  float glow = lum * 1.15 + ring, al = clamp(max(core, max(glow, veil)), 0.0, 1.0) * edge;
  vec3 col = (c * lum * 1.5 + vec3(1.0, 0.93, 0.8) * ring) * (1.0 - core);
  gl_FragColor = vec4(min(col, vec3(1.25)), al * uA);
}` });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); m.frustumCulled = false; m.renderOrder = -0.5; m.visible = false;
    return (this.hole = m);
  },
  holeTick(dt) {
    const m = this.holeMake(); if (m.parent !== R.scene) R.scene.add(m);
    const want = this.ph === 'run' ? clamp((this.t - 9) / (UR_T - 9), 0, 1) : this.ph === 'rise' ? 1 : 0;
    this.h = this.ph === 'decel' ? damp(this.h, 0, 1.6, dt) : Math.max(this.h, want);
    const u = m.material.uniforms; u.uT.value += dt * (1 + this.h + (this.ph === 'rise' ? clamp(this.ct / 5, 0, 1.6) : 0)); u.uA.value = clamp(this.h * 6, 0, 1);
    m.visible = this.h > 0.004; if (!m.visible) return;
    let s = 140 + 1250 * Math.pow(this.h, 1.35);
    if (this.ph === 'rise') s *= 1 + 0.9 * smooth(clamp(this.ct / 9, 0, 1)) + 3.2 * Math.pow(clamp((this.ct - 8.5) / 4.9, 0, 1), 2);
    const cam = R.camera.position, up = this.ph === 'rise' ? smooth(clamp(this.ct / 7, 0, 1)) * 0.7 : 0;
    _mhV.copy(this.dir).lerp(_mhY, up).normalize();
    m.position.copy(cam).addScaledVector(_mhV, 2000); m.lookAt(cam); m.scale.setScalar(s);
  },
  /* after the sky is worked out: pull it toward a steady twilight with both streaks */
  skyAfter() {
    const b = this.b, W = Realism.W, sk = Realism.sky; if (!W || !sk) return;
    const rings = this.ringsMake(), cam = R.camera.position, dim = this.ph === 'rise' ? 1 - smooth(clamp(this.ct / 5, 0, 1)) : 1, dk = this.h * (this.ph === 'rise' ? 1 : 0.6);
    for (const r of rings) if (r.parent !== R.scene) R.scene.add(r);
    rings[0].position.set(cam.x, cam.y, cam.z + 1080); rings[1].position.set(cam.x, cam.y - 250, cam.z - 700);
    rings[0].material.opacity = 0.8 * b * dim; rings[1].material.opacity = 0.55 * b * dim; rings[0].visible = rings[1].visible = b * dim > 0.01;
    if (b <= 0.001) return;
    W.sun.intensity = lerp(W.sun.intensity, 1.05, b); W.sun.color.lerp(_mhC.set('#ffb98c'), b);
    W.sunOff.lerp(_mhV.set(70, 120, 66), b);
    if (W.hemi) { W.hemi.intensity = lerp(W.hemi.intensity, 0.6, b); W.hemi.color.lerp(_mhC.set('#9c92d6'), b); }
    W.sky.material.color.lerp(_mhC.set('#4d4180').lerp(_mhC2.set('#1d1640'), dk), b);
    if (W.scene.fog) { W.scene.fog.color.lerp(_mhC.set('#3e3568').lerp(_mhC2.set('#1b1538'), dk), b); if (W.scene.background && W.scene.background.isColor) W.scene.background.copy(W.scene.fog.color); }
    if (W.sunDisc) { W.sunDisc.material.opacity *= 1 - b; W.sunDisc.visible = W.sunDisc.material.opacity > 0.01; }
    sk.moon.material.opacity *= 1 - b; sk.moon.visible = sk.moon.material.opacity > 0.01;
    sk.stars.material.opacity = Math.max(sk.stars.material.opacity, 0.6 * b); sk.stars.visible = true;
  },
  tick(dt) {
    if (this.white > 0 && !this.on) { this.white = Math.max(0, this.white - dt / 1.8); this.hud.wh.style.opacity = smooth(this.white).toFixed(3); }
    if (!this.on) return;
    if (Game.mode !== OpenWorld) { this.abort(); return; }
    if (this.ph === 'run') {
      this.t += dt; this.k = Math.min(260, this.speed(this.t));
      if ((this.rmT -= dt) <= 0) { this.rmT = 3.2; const q = this.t / UR_T; if (q > 0.3) Sfx.noise({ type: 'lowpass', freq: 90 + 60 * q, gain: 0.2 * q, dur: 3.4 }); }
      if (this.mine) {
        if (Player.downed || Player.hp <= 0) { this.decel(); if (Coop.live()) Coop.emit('fx', { k: 'ur', s: 0 }); }
        else if (this.t >= UR_T) { if (Coop.live()) Coop.emit('fx', { k: 'ur', s: 2 }); this.rise(); }
      } else {
        const rp = Coop.remotes.get(this.by);
        if (!rp || !Coop.live()) this.decel();
        else if (this.t > UR_T + 4) this.rise();
      }
    } else if (this.ph === 'decel') {
      this.k = damp(this.k, 0, 0.55, dt);
      if (this.k < 0.02) { this.off(); return; }
    } else if (this.ph === 'rise') this.riseTick(dt);
    if (!this.on) return;
    this.b = this.ph === 'rise' ? 1 : this.blend(this.k);
    this.holeTick(dt); this.bitsTick(dt);
    this.hudTick();
  },
  /* ---- gravity lets go ---- */
  vUp(t) { return t <= 0 ? 0 : 0.5 + 0.3 * Math.pow(t, 2.05); },
  rise() {
    if (this.ph === 'rise') return;
    this.ph = 'rise'; this.ct = 0; this.k = Math.max(this.k, 120); this.b = 1; this.h = 1; this.done = false; this.p0 = null; this.noclip = false; this.stuckT = 0; this.rmT = 0;
    try {
      if (MIHK.busy()) MIHK.reset();
      if (typeof CMK !== 'undefined' && CMK.busy()) CMK.reset();
      if (typeof GF !== 'undefined') GF.clear();
      if (OpenWorld.car) OpenWorld.exitCar(true);
      if (typeof Ride !== 'undefined' && Ride.on) Ride.stop();
    } catch (e) { console.warn('mih', e); }
    if (this.mine) { MIHK.act = 6; MIHK.actT = 3; }
    Sfx.tone({ freq: 60, to: 28, type: 'sawtooth', gain: 0.14, dur: 6 }); Sfx.noise({ type: 'lowpass', freq: 180, gain: 0.35, dur: 6 });
    UI.toast('Gravity is letting go.', 'gold', 3000);
  },
  riseTick(dt) {
    this.ct += dt; this.k = Math.min(this.k * (1 + dt * 0.2), 400);
    if ((this.rmT -= dt) <= 0) { this.rmT = 2.4; const q = clamp(this.ct / UR_RISE, 0, 1); Sfx.noise({ type: 'lowpass', freq: 120 + 500 * q, gain: 0.22 + 0.2 * q, dur: 2.8 }); Sfx.tone({ freq: 46 + 30 * q, to: 40 + 60 * q, type: 'sine', gain: 0.16, dur: 2.6 }); }
    const cf = Player.camFx, a = smooth(clamp((this.ct - 1.5) / 3, 0, 1));
    if (!Player.downed) { cf.roll = Math.sin(this.ct * 0.55) * 0.14 * a; cf.pitch = Math.sin(this.ct * 0.4 + 1) * 0.05 * a; }
    // your eyes follow it up, unless you'd rather look somewhere else
    if (this.ct < 0.1) this.eye = 0; this.eye += Math.abs(Input.mouse.dx) + Math.abs(Input.mouse.dy);
    if (this.ct > 0.3 && this.ct < 4.4 && this.eye < 40 && !Player.downed && !Player.camLock) { const w = 2.4 * smooth(clamp((this.ct - 0.3) / 1.1, 0, 1)) * smooth(clamp((4.4 - this.ct) / 0.8, 0, 1)); Player.yaw = dampAngle(Player.yaw, Math.atan2(-this.dir.x, -this.dir.z), w, dt); Player.pitch = damp(Player.pitch, Math.asin(clamp(this.dir.y, -1, 1)) - 0.16, w, dt); }
    this.white = smooth(clamp((this.ct - (UR_RISE - 2.6)) / 2.4, 0, 1)); this.hud.wh.style.opacity = this.white.toFixed(3);
    this.liftCars(dt);
    if (this.ct >= UR_RISE) this.finish();
  },
  /* you, weightless: you can still steer a little, and still fight. pm(dt) is the ordinary move, with walls */
  moveMe(dt, pm) {
    const P = Player, t = this.ct - 1.3; if (!this.p0 || (P.onGround && t < 0)) this.p0 = P.pos.clone();
    if (t <= 0) return false;
    const v = this.vUp(t), y0 = P.pos.y, pull = clamp(v * 0.1, 0, 5);
    P.vel.y = v; P.onGround = false;
    P.vel.x += (this.dir.x * pull + Math.sin(this.ct * 0.8) * 0.5) * dt * 2; P.vel.z += (this.dir.z * pull + Math.cos(this.ct * 0.8) * 0.5) * dt * 2;
    if (this.noclip || P.pos.y > this.p0.y + 40) { P.pos.addScaledVector(P.vel, dt); return true; }
    pm(dt); P.onGround = false;
    // a ceiling in the way: the roof goes first
    if (P.pos.y - y0 < v * dt * 0.4) {
      this.stuckT += dt;
      if (this.stuckT > 0.5) {
        this.noclip = true; const q = P.pos.clone().add(V3(0, 2, 0));
        FX.particles(q, 26, FX.geo.chunk, FX.mat('#9b968c'), 5, 1.4, -3); for (let i = 0; i < 4; i++) FX.puff(q.clone().add(V3(rand(-1, 1), 0, rand(-1, 1))), '#b9b2a6', 1.8, 1.2);
        Sfx.noise({ type: 'lowpass', freq: 500, gain: 0.6, dur: 0.5 }); OpenWorld.shake(0.5);
      }
    } else this.stuckT = 0;
    return true;
  },
  /* everyone on the street goes up too, kicking */
  liftPeople(dt, targets) {
    for (const e of Enemies.list) {
      if (e.dead) { e.update(dt, targets); continue; }
      const L = e._ur || (e._ur = { p: e.pos.clone(), yaw: e.yaw, d: rand(0.6, 2.8), w: [rand(-0.7, 0.7), rand(-0.9, 0.9), rand(-0.6, 0.6)], ph: rand(0, 9) });
      const t = this.ct - L.d; if (t <= 0) { e.update(dt, targets); L.p.copy(e.pos); L.yaw = e.yaw; continue; }
      const v = this.vUp(t), root = e.root;
      e.pos.y += v * dt; e.pos.x += (this.dir.x * v * 0.2 + Math.sin(this.ct * 0.7 + L.ph) * 0.3) * dt; e.pos.z += (this.dir.z * v * 0.2 + Math.cos(this.ct * 0.7 + L.ph) * 0.3) * dt;
      root.position.copy(e.pos); root.rotation.x += L.w[0] * dt; root.rotation.y += L.w[1] * dt; root.rotation.z += L.w[2] * dt;
      const far = e.pos.y - L.p.y; root.visible = far < 190; if (far > 90) root.scale.setScalar(clamp(1 - (far - 90) / 100, 0.02, 1));
      const j = e.hum && e.hum.j;
      if (j && j.shL && e.pos.distanceToSquared(R.camera.position) < 3600) {
        const q = this.ct * 5 + L.ph, s1 = Math.sin(q), s2 = Math.cos(q * 0.9);
        j.shL.rotation.set(-2.2 + s1 * 0.6, 0, 0.5); j.shR.rotation.set(-2.2 - s1 * 0.6, 0, -0.5); j.elL.rotation.set(-0.5 + s2 * 0.3, 0, 0); j.elR.rotation.set(-0.5 - s2 * 0.3, 0, 0);
        j.hipL.rotation.set(-0.3 + s2 * 0.6, 0, 0.1); j.hipR.rotation.set(-0.3 - s2 * 0.6, 0, -0.1); j.kneeL.rotation.set(0.7 - s2 * 0.4, 0, 0); j.kneeR.rotation.set(0.7 + s2 * 0.4, 0, 0); if (j.spine) j.spine.rotation.set(-0.15, 0, 0);
      }
    }
  },
  liftCars(dt) {
    if (typeof Traffic === 'undefined') return;
    for (const c of Traffic.cars) {
      if (c.disposed || !c.root) continue;
      const L = c._ur || (c._ur = { p: c.root.position.clone(), r: c.root.rotation.clone(), d: rand(1.8, 4.6), w: [rand(-0.35, 0.35), rand(-0.3, 0.3), rand(-0.35, 0.35)] });
      const t = this.ct - L.d; if (t <= 0) continue;
      const v = this.vUp(t) * 0.92, r = c.root; r.position.y += v * dt; r.position.x += this.dir.x * v * 0.2 * dt; r.position.z += this.dir.z * v * 0.2 * dt;
      r.rotation.x += L.w[0] * dt; r.rotation.y += L.w[1] * dt; r.rotation.z += L.w[2] * dt;
      const far = r.position.y - L.p.y; if (far > 90) r.scale.setScalar(clamp(1 - (far - 90) / 100, 0.02, 1));
      c.box.min.set(1e6, 1e6, 1e6); c.box.max.set(1e6, 1e6, 1e6);   // nobody bumps into where it used to be
    }
  },
  /* rubble, leaves and streaks of light going up all round you */
  bits: null, bs: null,
  bitsMake() {
    if (this.bits) return this.bits;
    const A = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ roughness: 0.9, color: '#ffffff' }), 170), B = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 3.2, 0.035), new THREE.MeshBasicMaterial({ color: '#cbb8ff', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 90);
    const cols = ['#7d776c', '#a39a88', '#5f8a48', '#8a6f4d', '#b9b2a6', '#6f9d55'];
    for (let i = 0; i < 170; i++) A.setColorAt(i, _mhC.set(pick(cols)));
    for (const m of [A, B]) { m.frustumCulled = false; m.castShadow = false; m.visible = false; }
    this.bs = [A, B].map((m, j) => Array.from({ length: m.count }, () => ({ p: V3(0, -999, 0), k: rand(0.6, 1.7), s: j ? rand(0.6, 1.6) : rand(0.3, 1.9), w: rand(-2, 2), r: rand(0, 9), f: 0 })));
    return (this.bits = [A, B]);
  },
  bitsTick(dt) {
    const amt = this.ph === 'rise' ? 1 : this.ph === 'run' ? clamp((this.t - (UR_T - 12)) / 12, 0, 1) * 0.55 : 0;
    if (amt <= 0) { if (this.bits) for (const m of this.bits) m.visible = false; return; }
    const M = this.bitsMake(), cam = R.camera.position, v = this.ph === 'rise' ? this.vUp(this.ct) : 0.4;
    for (let j = 0; j < 2; j++) {
      const m = M[j], L = this.bs[j]; if (m.parent !== R.scene) R.scene.add(m); m.visible = true;
      for (let i = 0; i < L.length; i++) {
        const b = L[i];
        if (i > L.length * amt) { _mhO.scale.setScalar(0.0001); _mhO.position.set(0, -999, 0); _mhO.updateMatrix(); m.setMatrixAt(i, _mhO.matrix); continue; }
        b.p.y += (v * b.k + (j ? 9 : 1.1)) * dt; b.p.x += this.dir.x * v * 0.15 * dt; b.p.z += this.dir.z * v * 0.15 * dt;
        if (b.p.y > cam.y + 70 || b.p.y < cam.y - 60 || Math.hypot(b.p.x - cam.x, b.p.z - cam.z) > 62) {
          const a = rand(0, TAU), d = 5 + Math.sqrt(Math.random()) * 52, gy = cam.y < 30 ? 0.1 : cam.y - rand(20, 50);
          b.p.set(cam.x + Math.cos(a) * d, gy + (b.f ? 0 : rand(0, 30)), cam.z + Math.sin(a) * d); b.f = 1;
        }
        _mhO.position.copy(b.p); if (j) _mhO.rotation.set(0, 0, 0); else _mhO.rotation.set(b.r + this.ct * b.w, b.r * 2 + this.ct * b.w, 0);
        _mhO.scale.set(b.s, b.s * (j ? 1 + v * 0.05 : 0.7), b.s); _mhO.updateMatrix(); m.setMatrixAt(i, _mhO.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    }
  },
  /* everyone and everything back where it was before gravity went */
  putBack() {
    for (const e of Enemies.list) {
      const L = e._ur; if (!L) continue; e._ur = null; if (e.dead) continue;
      e.pos.copy(L.p); e.yaw = L.yaw; if (e.vel) e.vel.set(0, 0, 0); e.root.visible = true; e.root.scale.setScalar(1); e.root.rotation.set(0, L.yaw, 0);
      if (e.hum && e.hum.resetPose) e.hum.resetPose(); e.hp = e.maxHp || e.hp; e.place();
    }
    if (typeof Traffic !== 'undefined') for (const c of Traffic.cars) {
      const L = c._ur; if (!L) continue; c._ur = null; if (c.disposed) continue;
      c.root.position.copy(L.p); c.root.rotation.copy(L.r); c.root.scale.setScalar(1); if (c.vel) c.vel.set(0, 0, 0); c.vf = 0; c.place();
    }
    const cf = Player.camFx; cf.roll = 0; cf.pitch = 0;
    if (this.p0 && !OpenWorld.downing) { Player.pos.copy(this.p0); Player.vel.set(0, 0, 0); }
  },
  /* white. Then it all begins again */
  finish() {
    if (this.done) return; this.done = true;
    const mine = this.mine; this.white = 1;
    this.putBack(); Realism.hour = 6.4;
    this.off();
    if (mine) {
      Player.hp = Player.maxHp; Player.armor = Player.maxArmor || 0; MIHK.g = 1; MIHK.gHold = 25;
      if (Wanted.stars) Wanted.clear();
      const b = OWHud.bigEl; if (b) { b.className = 'big reset show'; $('b', b).textContent = 'A NEW UNIVERSE'; $('small', b).textContent = 'You are the only one who got here alive'; OpenWorld.later(3.4, () => { if (!OpenWorld.downing) OWHud.big(null); }); }
      Sfx.tone({ freq: 392, type: 'triangle', gain: 0.07, dur: 1.4 }); Sfx.tone({ freq: 523, type: 'triangle', gain: 0.07, dur: 1.6, delay: 0.2 }); Sfx.tone({ freq: 784, type: 'triangle', gain: 0.06, dur: 2.2, delay: 0.4 });
    } else if (!Player.downed && !OpenWorld.downing && Player.enabled) {
      this.resetDeath = true;
      const K = StandCtl.kit(); try { if (K && K.reset) K.reset(); } catch (e) { } StandCtl.desummon(true);
      Player.protT = 0; Player.damage(Player.hp + (Player.armor || 0) + 9999, null);
      if (!Player.downed && !OpenWorld.downing) this.resetDeath = false;
    }
  },
  abort() { if (this.ph === 'rise') this.putBack(); this.off(); this.white = 0; if (this.hud) this.hud.wh.style.opacity = 0; }
};

/* ---------------- the kit ---------------- */
const MIHK = {
  act: 0, actT: 0, side: 1, later: [], spot: null, spotYaw: 0, spotT: 0, fov0: 0,
  g: 0, gHold: 0, dodgeT: 0, souls: 0,          // Time Acceleration 0..1 · the lives it has taken
  n: -1, nT: 0, path: null, fl: null, kn: null, run: null, ghT: 0,
  keys: [['M1', 'Unseen Strikes'], ['1', 'Blink of an Eye'], ['2', 'Knife Storm'], ['3', 'Where Do You Think You\'re Going?'], ['4', 'Universal Reset'], ['R', 'Return']],
  ckeys: [],
  reset() {
    if (this.run) this.endRun(true);
    if (this.fl) { if (this.fl.home && this.path) Player.pos.copy(this.fl.home); this.fl = null; }
    this.path = null; this.kn = null; this.act = 0; this.actT = 0; this.spot = null; this.spotT = 0;
  },
  rows(cd, mode) {
    if (mode !== 'battle') return [];
    const left = UR_NEED - this.souls;
    return [
      ['M1', 'Unseen Strikes', cd.mhm, this.m1cd()],
      ['1', 'Blink of an Eye', this.fl ? 0 : cd.mhu, 8],
      ['2', 'Knife Storm', this.kn ? 0 : cd.mhs, 10],
      ['3', this.run ? 'Where do you think you\'re going? · 3 stops' : "Where Do You Think You're Going?", this.run ? 0 : cd.mhr, 14],
      ['4', UR.on ? (UR.mine ? 'Universal Reset · stay alive' : 'Universal Reset · someone else\'s') : left > 0 ? `Universal Reset · ${this.souls}/${UR_NEED} kills` : 'Universal Reset · READY', UR.on ? 0 : cd.mur, 60]];
  },
  fast() { return UR.on && UR.mine && (UR.ph === 'run' || UR.ph === 'rise'); },
  m1cd() { return this.fast() ? 0.075 : lerp(0.27, 0.1, this.g); },
  wind(n) { this.g = clamp(this.g + n, 0, 1); },
  busy() { return !!(this.fl || this.run); },
  battle(dt) {
    const cd = StandCtl.cd;
    if (Input.mouse.l && (cd.mhm || 0) <= 0 && !this.busy() && !this.path && !(this.act === 7 && this.actT > 0)) this.strike();
    if (Input.pressed('Ability1')) { if (!this.busy() && !this.path && (cd.mhu || 0) <= 0) this.startFlash(); else Sfx.deny(); }
    if (Input.pressed('Ability2')) { if (!this.busy() && (cd.mhs || 0) <= 0) this.startKnives(); else Sfx.deny(); }
    if (Input.pressed('Ability3')) { if (this.run) { if (this.run.t > 0.5) this.stopRun(); } else if (!this.busy() && !this.path && (cd.mhr || 0) <= 0) this.startRun(); else Sfx.deny(); }
    if (Input.pressed('Ability4')) {
      if (UR.on || this.busy() || (cd.mur || 0) > 0) Sfx.deny();
      else if (Game.mode !== OpenWorld) { Sfx.deny(); UI.toast('Universal Reset needs the open sky. Head out into Oahu.', '', 2400); }
      else if (this.souls < UR_NEED) { Sfx.deny(); const n = UR_NEED - this.souls; UI.toast(`Universal Reset needs ${n} more ${n === 1 ? 'life' : 'lives'}. Everyone you kill with Made in Heaven counts, and a player counts as three.`, '', 3400); this.ui(); this.gui.el.classList.remove('no'); void this.gui.el.offsetWidth; this.gui.el.classList.add('no'); }
      else this.startUR();
    }
  },
  tick(dt) {
    if (this.fl) this.tickFlash(dt);
    if (this.run) this.tickRun(dt);
    StandCtl.act = this.run ? (this.run.wind > 0 ? 5 : 2) : this.fl ? this.fl.act : this.actT > 0 ? this.act : 0;
  },
  always(dt) {
    if (this.actT > 0) { this.actT -= dt; if (this.actT <= 0) this.act = 0; }
    if (this.spotT > 0) { this.spotT -= dt; if (this.spotT <= 0) this.spot = null; }
    for (let i = this.later.length - 1; i >= 0; i--) { const q = this.later[i]; if ((q.t -= dt) <= 0) { this.later.splice(i, 1); try { q.fn(); } catch (e) { console.warn('mih', e); } } }
    const out = StandCtl.summoned, v = Math.hypot(Player.vel.x, Player.vel.z);
    this.nT += dt; if (this.dodgeT > 0) this.dodgeT -= dt;
    // time winds up while you move and fight, and down when you stand about
    if (this.gHold > 0) { this.gHold -= dt; this.g = 1; }
    else if (this.fast()) this.g = 1;
    else if (out && (v > 3.5 || this.busy())) this.wind(dt * (this.run ? 0.14 : 0.045));
    else if (this.nT > 2.5) this.g = Math.max(0, this.g - dt * (out ? 0.06 : 0.15));
    // ... and everything comes back to you sooner
    const ex = this.fast() ? 5 : out ? this.g * 1.2 : 0; if (ex > 0) for (const k of ['mhm', 'mhu', 'mhs', 'mhr']) if (StandCtl.cd[k] > 0) StandCtl.cd[k] -= dt * ex;
    if (!out && (this.busy() || this.path)) this.reset();
    // moving this fast leaves pictures of you behind
    if (out && !this.run && !this.fl && v > 9.5) { this.ghT -= dt; if (this.ghT <= 0) { this.ghT = 0.075; const d = _mhV.set(Player.vel.x, 0, Player.vel.z).normalize(); MIHX.ghost(Player.pos.clone().addScaledVector(d, -1.3), Math.atan2(d.x, d.z), false); } }
    this.draw(out, v);
  },
  casing() { },
  /* i-frames: nothing can hit you while one of the moves' animations plays (Universal Reset only while you cast it) */
  iframes() { return !!(this.run || this.fl || this.path || ((this.act === 6 || this.act === 7) && this.actT > 0)); },
  onDamage(d, from) {
    if (this.iframes()) { if (from && typeof CMX !== 'undefined') CMX.block(Player.pos); return 0; }
    // past half way you slip a hit now and then without even trying
    if (from && StandCtl.summoned && this.g >= 0.5 && this.dodgeT <= 0) { this.dodgeT = this.fast() ? 1.4 : lerp(4, 2, this.g); this.slip(from); return 0; }
    return d;
  },
  slip(from) {
    const P = Player.pos, d = V3(P.x - from.x, 0, P.z - from.z); if (d.lengthSq() < 0.01) d.set(0, 0, 1); d.normalize();
    const s = Math.random() < 0.5 ? 1 : -1, a = P.clone(), b = this.safe(a, a.clone().addScaledVector(SK.right(d), s * 1.5));
    MIHX.ghost(a, Player.yaw + Math.PI, true); MIHX.streak(a.clone().add(V3(0, 1, 0)), b.clone().add(V3(0, 1, 0)), '#cfe0ff', 0.3, 0.5);
    this.go([a, b], 0.07); Sfx.noise({ type: 'bandpass', freq: 1600, sweep: 2600, q: 1.5, gain: 0.22, dur: 0.12 });
  },
  /* ---- getting about ---- */
  /* the ground spot nearest to b that you can really stand on, coming from a */
  safe(a, b) {
    const W = World.cur, tmp = { pos: b.clone(), R: Player.R, H: Player.H, vel: V3(), onGround: true };
    const d = V3(b.x - a.x, 0, b.z - a.z), L = d.length(); if (L > 0.01) { d.multiplyScalar(1 / L); const t = G3.wall(a.clone().add(V3(0, 1.05, 0)), d, L + 0.4); if (t < L + 0.35) { tmp.pos.x = a.x + d.x * Math.max(0, t - 0.45); tmp.pos.z = a.z + d.z * Math.max(0, t - 0.45); } }
    if (W && W.grid) W._q = W.grid.near(tmp.pos.x, tmp.pos.z, 2.2);
    try { const B = Phys.boxes(); tmp.pos.y = Math.max(a.y, b.y) + 0.3; Phys.resolve(tmp, B); Phys.resolve(tmp, B); tmp.pos.y = Phys.ground(tmp, B); } finally { if (W && W.grid) W._q = null; }
    if (typeof Sea !== 'undefined' && Sea.surfaceAt) { const s = Sea.surfaceAt(tmp.pos.x, tmp.pos.z); if (s != null && tmp.pos.y < s - 1) return a.clone(); }
    if (tmp.pos.y > Math.max(a.y, b.y) + 0.9 || tmp.pos.y < Math.min(a.y, b.y) - 3) tmp.pos.y = a.y;
    return tmp.pos;
  },
  /* slide through a few points, each in `step` seconds. Every end point has been checked first */
  go(pts, step, on, done) { this.path = { pts, step, i: 0, t: 0, on, done }; },
  moveOn(dt) {
    const M = this.path, P = Player; M.t += dt;
    while (M.t >= M.step && M.i < M.pts.length - 1) { M.t -= M.step; M.i++; if (M.on) M.on(M.i, M.pts[M.i]); if (this.path !== M) return; }
    if (M.i >= M.pts.length - 1) { P.pos.copy(M.pts[M.pts.length - 1]); P.vel.y = 0; P.onGround = true; this.path = null; if (M.done) M.done(); return; }
    P.pos.lerpVectors(M.pts[M.i], M.pts[M.i + 1], M.t / M.step); P.vel.y = 0; P.onGround = true;
  },
  preMove() {
    const P = Player, Rn = this.run;
    if (this.fl) { P.vel.x = 0; P.vel.z = 0; return; }
    if (!Rn) return;
    if (Rn.wind > 0) { P.vel.x = 0; P.vel.z = 0; return; }
    const f = StandCtl.fwd(); if (Rn.offT > 0) f.applyAxisAngle(_mhY, Rn.off); Rn.f.copy(f);
    Rn.sp = lerp(26, 46 + 12 * this.g, smooth(clamp((Rn.t - 0.36) / 1.1, 0, 1)));
    P.vel.x = f.x * Rn.sp; P.vel.z = f.z * Rn.sp;
    if (P.jumped !== Rn.j) { Rn.j = P.jumped; P.vel.y = 11.5; }      // a jump at this speed carries
    if (Rn.climb) { P.vel.y = 19; P.onGround = false; }
  },
  /* too fast to turn round: straight out through the wall (or the whole building) and on. false = nothing open beyond it */
  burst(f) {
    const W = World.cur, p0 = Player.pos, y0 = p0.y, bd = W && W.bounds; if (!W || !W.grid) return false;
    const free = (x, y, z) => { for (const b of W.grid.near(x, z, 1)) { if (b.max.y < y + 0.35 || b.min.y > y + 1.85) continue; if (x + 0.42 > b.min.x && x - 0.42 < b.max.x && z + 0.42 > b.min.z && z - 0.42 < b.max.z) return false; } return true; };
    for (let s = 1.1, run = 0; s < 36; s += 0.45) {
      const x = p0.x + f.x * s, z = p0.z + f.z * s, y = Math.max(y0, Phys.base(x, z) + 0.02); if (bd && (x < bd.minX + 1 || x > bd.maxX - 1 || z < bd.minZ + 1 || z > bd.maxZ - 1)) return false;
      if (!free(x, y, z)) { run = 0; continue; }
      if (++run < 7 || s < 3.4) continue;
      // open for three metres: come out at the near end of that
      const k = s - 2.5, A = p0.clone().add(V3(0, 1, 0)), q = V3(p0.x + f.x * k, 0, p0.z + f.z * k); q.y = Math.max(y0, Phys.base(q.x, q.z) + 0.02); const B = q.clone().add(V3(0, 1, 0));
      for (const c of [A, B]) { FX.particles(c, 34, FX.geo.chunk, FX.mat('#b7b0a3'), 9, 1.1, 11); FX.particles(c, 12, FX.geo.shard, FX.mat('#8e877b'), 7, 0.9, 11); for (let i = 0; i < 4; i++) FX.puff(c.clone().add(V3(rand(-0.8, 0.8), rand(-0.7, 0.7), rand(-0.8, 0.8))), '#c9c2b4', 2.0, 0.9); }
      MIHX.streak(A, B, '#ffe7b0', 0.45, 0.7); MIHX.boom(q.clone(), 0.55); Player.pos.copy(q); Player.vel.y = Math.max(Player.vel.y > 8 ? 4 : Player.vel.y, 1.5); Player.onGround = false;
      Sfx.noise({ type: 'lowpass', freq: 700, sweep: 120, gain: 0.8, dur: 0.45 }); OpenWorld.shake && OpenWorld.shake(0.5);
      if (Coop.live()) Coop.emit('fx', { k: 'mihf', p: [A, B].map(v => [+v.x.toFixed(1), +(v.y - 1).toFixed(1), +v.z.toFixed(1)]) });
      return true;
    }
    return false;
  },
  /* called instead of the ordinary move while you run: small steps, so nothing is skipped through */
  runMove(dt, pm) {
    const P = Player, Rn = this.run, v = P.vel.length(), n = clamp(Math.ceil(v * dt / 0.26), 1, 14), sx = P.pos.x, sy = P.pos.y, sz = P.pos.z, vy = P.vel.y;
    for (let i = 0; i < n; i++) { pm(dt / n); if (!this.run) return; if (Rn.climb && P.vel.y < 1) P.vel.y = vy; }
    // over water: it never has time to let you in
    const s = typeof Sea !== 'undefined' && Sea.surfaceAt ? Sea.surfaceAt(P.pos.x, P.pos.z) : null; Rn.wet = false;
    if (s != null && P.pos.y < s + 0.02) { P.pos.y = s + 0.02; P.vel.y = 0; P.onGround = true; Rn.wet = true; }
    if (Rn.wind > 0) return;
    if (Rn.offT > 0) Rn.offT -= dt;
    // a wall in the way: straight up it
    const moved = Math.hypot(P.pos.x - sx, P.pos.z - sz), want = Rn.sp * dt;
    if (moved < want * 0.35 && Rn.t > 0.5) {
      const hit = G3.wall(P.pos.clone().add(V3(0, 0.6, 0)), Rn.f, 1.6) < 1.6;
      if (!hit) { Rn.stk = (Rn.stk || 0) + dt; if (Rn.stk > 0.07) { Rn.stk = 0; P.vel.y = Math.max(P.vel.y, 7.5); P.onGround = false; } }   // something low: over it
      if (hit) { if (!Rn.climb) { Rn.climb = 1; Sfx.noise({ type: 'bandpass', freq: 600, sweep: 1500, q: 1, gain: 0.3, dur: 0.3 }); } Rn.cT = 0.08; }
    }
    if (Rn.climb) { Rn.cT -= dt; if (Rn.cT <= 0) { Rn.climb = 0; P.vel.y = Math.min(P.vel.y, 7); } }
    // wedged (under a low ceiling or a balcony, in a corner): burst through. Nothing open beyond? Then slip off along the wall
    Rn.jam = Math.hypot(moved, P.pos.y - sy) < want * 0.2 && Rn.t > 0.5 ? (Rn.jam || 0) + dt : 0;
    if (Rn.jam > 0.14 && this.burst(Rn.f)) { Rn.jam = 0; Rn.climb = 0; Rn.offT = 0; }
    else if (Rn.jam > 0.16) {
      Rn.jam = 0; const o = P.pos.clone().add(V3(0, 0.9, 0)), f = StandCtl.fwd(), a = 1.45 + Math.min(1.4, (Rn.jn = Rn.jt > Rn.t - 1.2 ? (Rn.jn || 0) + 1 : 0) * 0.5), L = G3.wall(o, f.clone().applyAxisAngle(_mhY, a), 14), Q = G3.wall(o, f.clone().applyAxisAngle(_mhY, -a), 14);
      Rn.off = L >= Q ? a : -a; Rn.offT = 0.3 + Rn.jn * 0.12; Rn.jt = Rn.t; Rn.climb = 0; if (P.vel.y > 2) P.vel.y = 2;
    }
  },
  place(dt) {
    const S = StandCtl, m = S.model; if (!m) return;
    const f = S.fwd(), r = SK.right(f), sc = Math.min(1, 0.01 + S.t * 6); m.root.visible = true;
    if (this.spot) { let k = 1 - Math.exp(-40 * dt); if (m.root.position.distanceTo(this.spot) > 3) { MIHX.streak(m.root.position.clone().add(V3(0, 1.2, 0)), this.spot.clone().add(V3(0, 1.2, 0)), '#f4ecff', 0.22, 0.7); k = 1; } m.root.position.lerp(this.spot, k); m.root.rotation.y = this.spotYaw; m.root.scale.setScalar(sc); return; }
    if (this.run) {
      const Rn = this.run, d = Rn.f, rr = SK.right(d), p = Player.pos.clone().addScaledVector(rr, 1.15).addScaledVector(d, Rn.wind > 0 ? -0.9 : 0.35); p.y += 0.02;
      m.root.position.lerp(p, Rn.wind > 0 ? 1 - Math.exp(-16 * dt) : 1); m.root.rotation.y = Math.atan2(d.x, d.z); m.root.scale.setScalar(sc); return;
    }
    if (this.fl && this.path) { m.root.position.copy(Player.pos).addScaledVector(r, 1.3).addScaledVector(f, 1.5); m.root.rotation.y = Math.atan2(f.x, f.z); m.root.scale.setScalar(sc); return; }
    if (S.act === 1 || S.act === 3 || S.act === 4 || S.act === 7) { const FS = standFrontSpot(Player.pos, f); m.root.position.lerp(FS.p.addScaledVector(r, 0.15), 1 - Math.exp(-26 * dt)); m.root.rotation.y = FS.yaw; m.root.scale.setScalar(sc); return; }
    S.place(1 - Math.exp(-10 * dt));
    // it's big: while it's only passing your shoulder, keep it out of your eyes
    const q = m.root.position, e = R.camera.position; if (S.t > 0.3 && Math.hypot(q.x - e.x, q.z - e.z) < 1.1) m.root.visible = false;
  },
  pose(m, act, t) { const dt = Pose3.dt(m, t); if (m === StandCtl.model) m.side = this.side; MIHM.pose(m, act, t, dt); },
  vm(dt) { const S = StandCtl; standOwnHands(S.vm, S.act !== 0, S.act, S.t); },
  fling(x, v) {
    if (!x || x.dead) return;
    if (G3.isP(x)) { G3.release(x, { kb: v }); return; }
    if (!x.remote && x.hum) SX.run(x, 'splaunch', { v: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)] });
  },
  /* a cut that keeps bleeding */
  bleed(x, total, dur) {
    if (!x || x.dead) return;
    if (G3.isP(x)) { for (let i = 1; i <= 3; i++) this.later.push({ t: dur * i / 3, fn: () => { if (!x.dead) G3.hurt(x, total / 3, {}); } }); return; }
    if (!x.remote) ES.addDot(ES.get(x), total * Player.dmgMul, dur, G3.me(), {});
  },
  /* would this finish them? (another player's own game decides, so go by their health now) */
  lethal(x, d) { const isP = G3.isP(x), h0 = x.hp, dm = d * Player.dmgMul; return (isP || x.remote) ? h0 > 0 && h0 <= (isP ? Math.min(80, dm * PVP_K) : dm) : h0 <= dm; },
  kill(x, how, dir) {
    const isP = G3.isP(x), dd = [+dir.x.toFixed(2), +dir.z.toFixed(2)];
    if (isP) { if (G3.held(x)) G3.release(x); if (Coop.live()) Coop.emit('fx', { k: 'mihx', who: x.peer, how, d: dd }); if (x.rp && x.rp.hum) (how === 'head' ? MIHX.splitHead(x.rp.hum, 7000) : MIHX.splitHalf(x.rp.hum, dir, 7000)); Coop.hit(x.rp, 999, 'mihk', {}); return; }
    if (x.hum) { if (how === 'head') MIHX.splitHead(x.hum); else MIHX.splitHalf(x.hum, dir); if (Coop.live() && x.id != null) Coop.emit('fx', { k: 'mihx', e: x.id, how, d: dd }); }
    G3.hurt(x, 99999, { stun: 1, dir, force: 4 });
  },
  /* somebody died by my hand */
  took(n) {
    if (!StandCtl.summoned) return;
    const was = this.souls; this.souls = Math.min(UR_NEED, this.souls + n); this.wind(0.16); this.nT = 0; Player.heal(18);
    if (was < UR_NEED && this.souls >= UR_NEED && !UR.on) { UI.toast('Ten lives. Universal Reset is ready. Press 4.', 'gold', 3600); Sfx.tone({ freq: 392, to: 784, type: 'triangle', gain: 0.08, dur: 0.6 }); }
  },
  /* ---- M1: Unseen Strikes ---- */
  pickAhead(range, dot) {
    const xs = G3.cone(range, dot), f = StandCtl.fwd(), P = Player.pos; let best = null, bs = 1e9;
    for (const x of xs) { const d = V3(x.pos.x - P.x, 0, x.pos.z - P.z), L = d.length() || 1e-3, s = L * (2.2 - 1.4 * d.dot(f) / L); if (s < bs) { bs = s; best = x; } }
    return best;
  },
  strike() {
    const g = this.fast() ? 1 : this.g; StandCtl.cd.mhm = this.m1cd();
    this.n = this.nT > 1 ? 0 : (this.n + 1) % 4; this.nT = 0;
    const n = this.n, act = n === 2 ? 3 : n === 3 ? 4 : 1, f = StandCtl.fwd(); this.side = -this.side;
    if (n === 3) StandCtl.cd.mhm *= 1.7;
    this.act = act; this.actT = Math.max(0.16, StandCtl.cd.mhm * 1.1);
    Sfx.noise({ type: 'bandpass', freq: 900 + 900 * g, sweep: 400, q: 1.2, gain: 0.24, dur: 0.08 });
    const x = this.pickAhead(lerp(8.5, 16, g), 0.72);
    if (!x) { this.spot = null; StandCtl.noise(); return; }
    const P = Player.pos, to = V3(x.pos.x - P.x, 0, x.pos.z - P.z), L = to.length(); to.normalize();
    // you're simply next to them
    if (L > 2.7) {
      const a = P.clone(), b = this.safe(a, x.pos.clone().addScaledVector(to, -1.9)); if (Math.abs(b.y - x.pos.y) > 1.6) b.y = a.y;
      MIHX.ghost(a, Math.atan2(to.x, to.z), true); MIHX.streak(a.clone().add(V3(0, 0.9, 0)), b.clone().add(V3(0, 0.9, 0)), '#f4ecff', 0.28, 0.7);
      this.go([a, b], 0.06); if (Coop.live()) Coop.emit('fx', { k: 'mihf', p: [a, b].map(q => [+q.x.toFixed(1), +q.y.toFixed(1), +q.z.toFixed(1)]) });
    }
    // and it is wherever it needs to be: one side, the other, in front, behind
    const s = SK.right(to), c = G3.chest(x), off = n === 0 ? s.clone().multiplyScalar(1.05).addScaledVector(to, -0.35) : n === 1 ? s.clone().multiplyScalar(-1.05).addScaledVector(to, -0.35) : n === 2 ? s.clone().multiplyScalar(1.4).addScaledVector(to, 0.1) : to.clone().multiplyScalar(0.95);
    this.spot = x.pos.clone().add(off); this.spot.y = x.pos.y + (n === 3 ? 0.28 : 0.05); this.spotYaw = Math.atan2(x.pos.x - this.spot.x, x.pos.z - this.spot.z); this.spotT = this.actT;
    const fin = n === 3, dm = fin ? 60 : 24 + 12 * g;
    MIHX.slash(c.clone().add(V3(0, fin ? 0.32 : 0, 0)).addScaledVector(to, -0.25), fin ? 0.75 : 0.95, fin ? '#ffd0c8' : '#fff6d8', 0.2, fin ? 0.05 : n === 0 ? 0.9 : n === 1 ? -0.9 : 1.57);
    if (n === 2) { const hp = c.clone(); for (let i = 0; i < 3; i++) this.later.push({ t: i * 0.04, fn: () => { Sfx.punch(hp); FX.particles(hp.clone().add(V3(rand(-0.2, 0.2), rand(-0.3, 0.2), 0)), 3, FX.geo.spark, FX.mat('#fff3c8', true), 4, 0.15, 0); } }); } else Sfx.punch(x.pos);
    if (fin) {
      // behind them, one hand, one line across the throat
      const th = G3.head(x).add(V3(0, -0.2, 0)), out = to.clone().multiplyScalar(-1);
      for (let i = 0; i < 3; i++) FX.blood(th.clone(), out.clone().add(V3(rand(-0.5, 0.5), 0.5, rand(-0.5, 0.5))));
      FX.particles(th, 12, FX.geo.drop, FX.mat('#8a0f12'), 3.4, 0.6, 9.8, out); Sfx.noise({ type: 'bandpass', freq: 2600, sweep: -1900, q: 4, gain: 0.34, dur: 0.16 });
    }
    if (fin && this.lethal(x, dm)) this.kill(x, 'head', to.clone());
    else { G3.hurt(x, dm, { stun: fin ? 0.9 : 0.35, dir: to.clone(), force: 4 }); if (fin) this.bleed(x, 36, 3); if (n === 2 && !x.dead && !G3.isP(x)) x.stun = Math.max(x.stun || 0, 0.6); }
    for (const y of G3.near(x.pos, 2.1)) if (y !== x) G3.hurt(y, dm * 0.5, { stun: 0.3, dir: to.clone() });
    this.wind(fin ? 0.09 : 0.055); Player.kick -= fin ? 0.02 : 0.01;
    StandCtl.noise();
  },
  /* ---- 1: Blink of an Eye ---- */
  startFlash() {
    const P = Player.pos, eye = R.camera.position.clone(), f = StandCtl.fwd(), g = this.fast() ? 1 : this.g, range = 24 + 8 * g, c = [];
    for (const x of G3.all()) {
      const d = V3(x.pos.x - P.x, 0, x.pos.z - P.z), L = d.length(); if (L > range || Math.abs(x.pos.y - P.y) > 5 || (L > 1.2 && d.dot(f) / L < 0.3)) continue;
      if (!losClear(eye, G3.chest(x))) continue; c.push(x);
    }
    const list = []; let at = P.clone();
    while (c.length && list.length < 8) { let bi = 0, bd = 1e9; for (let i = 0; i < c.length; i++) { const q = c[i].pos.distanceTo(at); if (q < bd) { bd = q; bi = i; } } const x = c.splice(bi, 1)[0]; list.push(x); at = x.pos.clone(); }
    const home = P.clone(); this.side = 1; this.nT = 0;
    if (!list.length) {
      // nobody there: you're just further on
      const b = this.safe(home, home.clone().addScaledVector(f, 15)), n = Math.max(1, Math.floor(home.distanceTo(b) / 3));
      StandCtl.cd.mhu = 2.5; for (let i = 0; i < n; i++) MIHX.ghost(home.clone().lerp(b, i / n), Math.atan2(f.x, f.z), false);
      MIHX.streak(home.clone().add(V3(0, 1, 0)), b.clone().add(V3(0, 1, 0)), '#ffe7b0', 0.45, 0.9); Sfx.whoosh(); this.act = 5; this.actT = 0.2; this.wind(0.05);
      if (Coop.live()) Coop.emit('fx', { k: 'mihf', p: [home, b].map(q => [+q.x.toFixed(1), +q.y.toFixed(1), +q.z.toFixed(1)]) });
      this.go([home, b], 0.1); return;
    }
    StandCtl.cd.mhu = 8;
    const pts = [home]; let prev = home;
    list.forEach((x, i) => { const d = V3(x.pos.x - prev.x, 0, x.pos.z - prev.z).normalize(), s = SK.right(d).multiplyScalar(i % 2 ? -0.95 : 0.95); const q = x.pos.clone().add(s); pts.push(q); prev = q; G3.stun(x, 1.5); });
    pts.push(home.clone());
    this.fl = { list, home, t: 0, act: 5, ph: 'go' };
    if (Coop.live()) Coop.emit('fx', { k: 'mihf', s: 1, p: pts.map(q => [+q.x.toFixed(1), +q.y.toFixed(1), +q.z.toFixed(1)]) });
    MIHX.dark(0.5 + 0.34, 0.66); Sfx.tone({ freq: 500, to: 2400, type: 'sine', gain: 0.05, dur: 0.5 }); Sfx.whoosh();
    this.go(pts, clamp(0.5 / list.length, 0.05, 0.095), (i, p) => {
      const a = pts[i - 1], d = V3(p.x - a.x, 0, p.z - a.z).normalize();
      for (let q = 0; q < 3; q++) MIHX.streak(a.clone().add(V3(0, 0.45 + q * 0.5, 0)), p.clone().add(V3(0, 0.45 + q * 0.5, 0)), q === 1 ? '#fff3d0' : i % 2 ? '#ffb648' : '#6fa8ff', 1.15 - i * 0.04, q === 1 ? 0.5 : 0.8); const gh = MIHX.ghost(p, Math.atan2(d.x, d.z), true); gh.userData.life = 1.0;
      const x = list[i - 1]; if (x) { MIHX.slash(G3.chest(x), 1.15, '#fff6d8', 0.3); Sfx.noise({ type: 'bandpass', freq: 1800 + i * 220, sweep: 700, q: 3, gain: 0.16, dur: 0.07 }); }
    }, () => { if (this.fl) { this.fl.ph = 'beat'; this.fl.t = 0; this.fl.act = 4; } });
  },
  tickFlash(dt) {
    const F = this.fl; F.t += dt;
    if (F.ph === 'go') { if (!this.path) this.fl = null; return; }
    // a moment where nothing seems to have happened. Then it all has.
    if (F.t < 0.34) return;
    this.fl = null; this.act = 0; const g = this.g;
    for (const x of F.list) {
      if (!x || x.dead) continue;
      const c = G3.chest(x), dir = V3(x.pos.x - F.home.x, 0, x.pos.z - F.home.z).normalize(), dm = G3.isP(x) ? 80 : 130 + 60 * g;
      for (let i = 0; i < 3; i++) MIHX.slash(c.clone().add(V3(rand(-0.2, 0.2), rand(-0.35, 0.4), rand(-0.2, 0.2))), rand(0.8, 1.4), i ? '#ffb8a8' : '#ffffff', 0.32);
      for (let i = 0; i < 3; i++) { const a = rand(0, Math.PI), q = SK.right(dir).multiplyScalar(Math.cos(a)).add(V3(0, Math.sin(a), 0)).multiplyScalar(rand(1.6, 2.8)); MIHX.streak(c.clone().sub(q), c.clone().add(q), i ? '#ff6a5a' : '#ffffff', 0.42, 0.2); }
      for (let i = 0; i < 3; i++) FX.blood(c.clone().add(V3(rand(-0.25, 0.25), rand(-0.35, 0.3), rand(-0.1, 0.1))), dir);
      FX.particles(c, 10, FX.geo.drop, FX.mat('#8a0f12'), 4.5, 0.6, 9.8, dir);
      if (this.lethal(x, dm)) this.kill(x, Math.random() < 0.4 ? 'head' : 'half', dir); else { G3.hurt(x, dm, { stun: 1.1, dir, force: 5 }); this.bleed(x, 24, 3); }
      this.wind(0.06);
    }
    Sfx.noise({ type: 'bandpass', freq: 3000, sweep: -2300, q: 3, gain: 0.5, dur: 0.26 }); Sfx.noise({ type: 'lowpass', freq: 320, gain: 0.55, dur: 0.35 }); Player.kick -= 0.03; this.nT = 0;
    StandCtl.noise();
  },
  /* ---- 2: Knife Storm ---- */
  startKnives() {
    const x = this.pickAhead(36, 0.86) || G3.ray(36, 1).x, g = this.fast() ? 1 : this.g, n = Math.round(22 + 12 * g);
    let c0 = null; if (!x) { const q = G3.ray(26, 1); c0 = q.point.clone(); c0.y = Math.max(c0.y, floorUnder(c0) + 1.1); }
    StandCtl.cd.mhs = 10; this.act = 7; this.actT = 0.6; this.nT = 0;
    if (x) G3.stun(x, 1.4);
    const at = () => { if (x && (!x.dead || x.pos)) { const q = x.dead && x.rag && x.root ? x.root.getWorldPosition(V3()).add(V3(0, 0.4, 0)) : G3.chest(x); return c0 = q; } return c0; };
    const seed = 1 + Math.floor(Math.random() * 9000), c = at().clone(); let hit = 0, dead = false;
    if (Coop.live()) Coop.emit('fx', { k: 'mihn', c: [+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2)], n, s: seed, w: x && G3.isP(x) ? x.peer : null });
    this.kn = { t: 0 }; MIHX.dark(0.68, 0.5);
    const total = G3.isP(x) ? 84 : 150 + 60 * g;
    const W = MIHX.storm(at, n, seed, (i, p) => {
      hit++; if (i % 3 === 0) { Sfx.noise({ type: 'bandpass', freq: rand(1800, 3000), q: 4, gain: 0.16, dur: 0.05 }); if (x) FX.blood(p, V3(rand(-1, 1), 0.4, rand(-1, 1))); else FX.particles(p, 3, FX.geo.spark, FX.mat('#fff3c8', true), 3, 0.2, 0); }
      // it lands as a few big bites rather than dozens of tiny ones
      if (hit % Math.ceil(n / 4) && hit !== n) return;
      if (x && !x.dead) { const d = total / 4; if (this.lethal(x, d) && !dead) { dead = true; this.kill(x, 'half', V3(rand(-1, 1), 0, rand(-1, 1)).normalize()); } else G3.hurt(x, d, { stun: 0.8 }); }
      for (const y of G3.near(W.c(), 2.8)) if (y !== x) G3.hurt(y, total / 8, { stun: 0.6 });
      this.wind(0.03); if (hit >= n) { this.kn = null; Player.kick -= 0.015; Sfx.punch(W.c()); }
    });
    this.later.push({ t: 1.2, fn: () => { this.kn = null; } });
    // while they hang there you can just make out who put them there
    for (let i = 0; i < 7; i++) this.later.push({ t: 0.05 + i * 0.055, fn: () => { const a = i * 2.4, q = c.clone().add(V3(Math.cos(a) * 4.6, 0, Math.sin(a) * 4.6)); q.y = floorUnder(q.clone().setY(c.y)); MIHX.ghost(q, a + Math.PI / 2, i % 2 === 0); } });
    Sfx.noise({ type: 'bandpass', freq: 3200, sweep: 1400, q: 5, gain: 0.2, dur: 0.4 }); StandCtl.noise();
  },
  /* ---- 3: Where do you think you're going? ---- */
  startRun() {
    const f = StandCtl.fwd(), p = Player.pos.clone().addScaledVector(f, 1.5).addScaledVector(SK.right(f), 1.25);
    this.run = { t: 0, sp: 0, f: f.clone(), hitT: new Map(), gT: 0, wind: 0.36, climb: 0, cT: 0, n: 0, j: Player.jumped };
    this.fov0 = R.camera.fov; StandCtl.cd.mhr = 14; p.y = Player.pos.y; this.nT = 0;
    MIHX.palm(p, Math.atan2(f.x, f.z)); if (Coop.live()) Coop.emit('fx', { k: 'mihp', p: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], y: +Math.atan2(f.x, f.z).toFixed(2) });
    Sfx.noise({ type: 'bandpass', freq: 260, sweep: 160, q: 5, gain: 0.35, dur: 0.34 });
    FX.text(Player.pos.clone().add(V3(0, 3.0, 0)).addScaledVector(f, 4.6), "WHERE DO YOU THINK YOU'RE GOING?", '#ffe7a8', 0.34, 1.0);
  },
  tickRun(dt) {
    const Rn = this.run, P = Player; Rn.t += dt;
    if (Rn.wind > 0) {
      Rn.wind -= dt; P.camFx.pitch = 0.1 * smooth(clamp(1 - Rn.wind / 0.36, 0, 1));
      if (Rn.wind <= 0) { P.camFx.pitch = 0; P.vel.y = 2.6; P.onGround = false; MIHX.boom(P.pos.clone(), 0.7); Player.kick += 0.04; OpenWorld.shake && OpenWorld.shake(0.4); }
      return;
    }
    const k = clamp(Rn.sp / 55, 0, 1);
    R.camera.fov = damp(R.camera.fov, this.fov0 + 26 * k, 7, dt); R.camera.updateProjectionMatrix();
    Rn.gT -= dt; if (Rn.gT <= 0) { Rn.gT = 0.04; Rn.n++; MIHX.ghost(P.pos.clone().addScaledVector(Rn.f, -1.6), Math.atan2(Rn.f.x, Rn.f.z), false); if (Rn.wet) { FX.particles(P.pos.clone(), 5, FX.geo.drop, FX.mat('#e6f6ff'), 5, 0.6, 9.8); if (Rn.n % 3 === 0) FX.ring(P.pos.clone(), '#dff4ff', 2.2, 0.5); } else if (P.onGround && Rn.n % 2 === 0) FX.puff(P.pos.clone().addScaledVector(Rn.f, -0.8).add(V3(0, 0.15, 0)), '#b9b2a6', 0.7, 0.4); }
    MIHX.trailMe();
    if (Math.random() < dt * 12) Sfx.noise({ type: 'bandpass', freq: 700 + 900 * k, q: 0.8, gain: 0.09 * k, dur: 0.15 });
    // whoever is in the way is cut and thrown before they know it
    const now = Rn.t;
    for (const x of G3.all()) {
      if (x.dead) continue; const d = V3(x.pos.x - P.pos.x, 0, x.pos.z - P.pos.z); if (Math.abs(x.pos.y - P.pos.y) > 2.2 || d.length() > 2.0 || (Rn.hitT.get(x) || -9) > now - 0.8) continue;
      Rn.hitT.set(x, now);
      const r = SK.right(Rn.f), side = d.dot(r) >= 0 ? 1 : -1, v = r.clone().multiplyScalar(side * 9).addScaledVector(Rn.f, 12), dm = G3.isP(x) ? 45 : 70; v.y = 6.5;
      MIHX.slash(G3.chest(x), 1.3, '#fff6d8', 0.3); Sfx.punch(x.pos); this.wind(0.08);
      if (this.lethal(x, dm)) this.kill(x, 'half', v.clone().setY(0).normalize()); else { G3.hurt(x, dm, { stun: 0.8 }); this.fling(x, v); }
    }
    // cars just come apart
    if (typeof Traffic !== 'undefined') for (const c of Traffic.cars) if (!c.wreck && c !== OpenWorld.car && xzDist(c.pos, P.pos) < 2.7 && Math.abs(c.y - P.pos.y) < 2.5) c.explode(true);
    if (Rn.t >= 8.4) this.stopRun();
  },
  /* you stop. The air doesn't */
  stopRun() {
    const P = Player.pos.clone(), f = this.run ? this.run.f.clone() : StandCtl.fwd(); this.endRun();
    this.act = 3; this.actT = 0.45; MIHX.boom(P, 1.25); if (Coop.live()) Coop.emit('fx', { k: 'mihb', p: [+P.x.toFixed(1), +P.y.toFixed(1), +P.z.toFixed(1)] });
    for (const x of G3.near(P, 7)) { const d = V3(x.pos.x - P.x, 0, x.pos.z - P.z); if (d.lengthSq() < 0.01) d.copy(f); d.normalize(); const dm = G3.isP(x) ? 50 : 80; if (this.lethal(x, dm)) this.kill(x, 'half', d.clone()); else { G3.hurt(x, dm, { stun: 1, dir: d.clone() }); const v = d.multiplyScalar(12); v.y = 6; this.fling(x, v); } }
    if (OpenWorld.shake) OpenWorld.shake(0.6); StandCtl.noise();
  },
  endRun(quiet) {
    const P = Player; this.run = null; P.camFx.pitch = 0;
    if (this.fov0) { R.camera.fov = this.fov0; R.camera.updateProjectionMatrix(); this.fov0 = 0; }
    P.vel.x *= 0.12; P.vel.z *= 0.12; P.vel.y = Math.min(P.vel.y, 2); StandCtl.cd.mhr = 14;
  },
  /* ---- 4: Universal Reset ---- */
  startUR() {
    if (!UR.start('me', 0)) { Sfx.deny(); return; }
    this.souls = 0; StandCtl.cd.mur = 60; this.act = 6; this.actT = 2.4;
    if (Coop.live()) Coop.emit('fx', { k: 'ur', s: 1 });
    MIHX.boom(Player.pos.clone(), 1);
    FX.text(Player.pos.clone().add(V3(0, 2.4, 0)).addScaledVector(StandCtl.fwd(), 2), 'UNIVERSAL RESET', '#e8e2ff', 0.46, 1.8);
    UI.toast(`Time is racing. Stay alive for ${UR_T} seconds and the sky opens.`, 'gold', 4000);
  },
  /* ---- the speedometer on your screen ---- */
  gui: null,
  ui() {
    if (this.gui) return this.gui;
    document.head.append(h('style', {}, `#mihG{position:fixed;left:50%;margin-left:-59px;bottom:14px;width:118px;z-index:10;pointer-events:none;font-family:'Dela Gothic One',Arial,sans-serif;color:#fff;text-align:center;transition:opacity .25s}
#mihG[hidden]{display:none}#mihG svg{display:block;width:118px;height:118px;filter:drop-shadow(0 3px 8px rgba(0,0,0,.5))}#mihG .sl{display:flex;justify-content:center;gap:4px;margin-top:-5px}#mihG .sl i{width:8px;height:8px;box-sizing:border-box;transform:rotate(45deg);border:2px solid #e2b443;background:rgba(10,8,22,.6);transition:background .25s,box-shadow .25s}#mihG .sl i.on{background:#ffd76a;box-shadow:0 0 8px #e2b443}
#mihG .lb{font-size:9px;letter-spacing:.16em;margin-top:8px;color:#f3e6bf;text-shadow:0 1px 3px #000}#mihG.no .sl{animation:mihNo .4s}@keyframes mihNo{0%,100%{transform:none}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
#mihSp{position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;background:repeating-conic-gradient(from 8deg at 50% 50%,rgba(255,255,255,0) 0deg 4.6deg,rgba(255,250,235,.5) 5deg 5.35deg,rgba(255,255,255,0) 5.7deg 11deg,rgba(205,224,255,.45) 11.3deg 11.5deg,rgba(255,255,255,0) 11.8deg 17deg);-webkit-mask:radial-gradient(ellipse at center,transparent 46%,#000 96%);mask:radial-gradient(ellipse at center,transparent 46%,#000 96%)}
@media (max-width:700px),(max-height:520px){#mihG{transform:scale(.75);transform-origin:center bottom}}`));
    const ticks = Array.from({ length: 21 }, (_, i) => { const a = -2.35 + i / 20 * 4.7, big = i % 4 === 0, r0 = big ? 38 : 42; return `<line x1="${(60 + Math.sin(a) * r0).toFixed(1)}" y1="${(60 - Math.cos(a) * r0).toFixed(1)}" x2="${(60 + Math.sin(a) * 47).toFixed(1)}" y2="${(60 - Math.cos(a) * 47).toFixed(1)}" stroke="${i > 15 ? '#c8372e' : '#2a2433'}" stroke-width="${big ? 3 : 1.6}"/>`; }).join('');
    const arc = (a0, a1, r) => { const p = a => `${(60 + Math.sin(a) * r).toFixed(2)} ${(60 - Math.cos(a) * r).toFixed(2)}`; return `M ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`; };
    const len = 4.7 * 53;
    const el = h('div', { id: 'mihG', hidden: true });
    el.innerHTML = `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#171226" opacity=".88"/><path d="${arc(-2.35, 2.35, 53)}" fill="none" stroke="#3a3150" stroke-width="6" stroke-linecap="round"/><path class="ar" d="${arc(-2.35, 2.35, 53)}" fill="none" stroke="#e2b443" stroke-width="6" stroke-linecap="round" stroke-dasharray="${len.toFixed(1)}" stroke-dashoffset="${len.toFixed(1)}"/><circle cx="60" cy="60" r="48" fill="#f8f4e6"/>${ticks}<text class="tx" x="60" y="90" text-anchor="middle" font-size="15" fill="#2a2433" font-family="'Dela Gothic One',Arial,sans-serif">1.3x</text><g class="nd"><path d="M 57.6 66 L 60 22 L 62.4 66 Z" fill="#c8372e"/></g><circle cx="60" cy="60" r="5.5" fill="#e2b443" stroke="#6a4f10" stroke-width="1.5"/></svg><div class="sl">${'<i></i>'.repeat(UR_NEED)}</div><div class="lb">LIVES TAKEN</div>`;
    const sp = h('div', { id: 'mihSp' }); document.body.append(sp, el);
    return (this.gui = { el, sp, ar: el.querySelector('.ar'), nd: el.querySelector('.nd'), tx: el.querySelector('.tx'), sl: [...el.querySelectorAll('.sl i')], lb: el.querySelector('.lb'), len, so: -1, o: 0, a: -1, tl: '', ll: '' });
  },
  mul() { return this.fast() ? 3 : 1.35 + 1.25 * this.g; },
  hide() { const U = this.gui; if (!U) return; if (!U.el.hidden) U.el.hidden = true; if (U.o) { U.o = 0; U.sp.style.opacity = 0; } },
  draw(out, v) {
    const hud = $('#hud'); if (!out || StandCtl.id !== 'mih' || (hud && hud.hidden)) { this.hide(); return; }
    const U = this.ui(); if (U.el.hidden) U.el.hidden = false;
    const a = Math.round(this.g * 100) / 100;
    if (a !== U.a) { U.a = a; U.ar.setAttribute('stroke-dashoffset', (U.len * (1 - a)).toFixed(1)); U.nd.setAttribute('transform', `rotate(${(-134.6 + 269.3 * a).toFixed(1)} 60 60)`); }
    const tl = this.mul().toFixed(1) + 'x'; if (tl !== U.tl) { U.tl = tl; U.tx.textContent = tl; }
    if (this.souls !== U.so) { U.so = this.souls; U.sl.forEach((e, i) => e.classList.toggle('on', i < this.souls)); }
    const ll = UR.on && UR.mine ? (UR.ph === 'rise' ? 'THE SKY IS OPEN' : 'STAY ALIVE') : this.souls >= UR_NEED ? 'RESET READY · 4' : 'LIVES TAKEN'; if (ll !== U.ll) { U.ll = ll; U.lb.textContent = ll; }
    const o = Math.round((this.run && this.run.wind <= 0 ? 0.6 : clamp((v - 10) / 14, 0, 0.4)) * 20) / 20; if (o !== U.o) { U.o += clamp(o - U.o, -0.05, 0.05); U.sp.style.opacity = U.o.toFixed(2); }
  }
};
Object.assign(KITS, { mih: MIHK });

/* ---------------- wiring ---------------- */
{
  const mk0 = makeStand;
  makeStand = function (standId, skinId) { const f = STANDS[standId] && STANDS[standId].feat; if (f === 'mih9') return MIHM.model(standId, skinId); return mk0(standId, skinId); };
  const pm0 = Phys.move;
  Phys.move = function (e, dt) {
    if (e === Player) {
      const pm = d => pm0.call(this, e, d);
      if (UR.ph === 'rise' && !Player.downed && Game.mode === OpenWorld && UR.moveMe(dt, pm)) return;
      if (MIHK.path) { MIHK.moveOn(dt); return; }
      if (MIHK.run) { MIHK.runMove(dt, pm); return; }
    }
    return pm0.apply(this, arguments);
  };
  // a Stand swinging round from behind your shoulder to the front goes right past your eyes: don't draw it for that instant
  {
    const su0 = StandCtl.update, L = new THREE.Vector3();
    StandCtl.update = function (dt) {
      const r = su0.apply(this, arguments), m = this.model, H = m && m.hum && m.hum.j && m.hum.j.hips;
      if (H) {
        const q = m.root.position, e = R.camera.position, f = this.fwd(), dx = q.x - e.x, dz = q.z - e.z, al = dx * f.x + dz * f.z, v = L.subVectors(q, Player.pos).distanceTo(m._rel || L) / Math.max(dt, 1e-3);
        (m._rel || (m._rel = new THREE.Vector3())).copy(L);
        H.visible = !(this.t > 0.3 && v > 0.9 && al > -0.35 && Math.hypot(dx, dz) < 1.15);
      }
      return r;
    };
  }
  // gravity's gone: the street goes up instead of about its business
  if (typeof Traffic !== 'undefined') { const tu0 = Traffic.update; Traffic.update = function () { if (UR.ph === 'rise') return; return tu0.apply(this, arguments); }; }
  { const eu0 = Enemies.update; Enemies.update = function (dt, targets) { if (UR.ph === 'rise' && Game.mode === OpenWorld) return UR.liftPeople(dt, targets); return eu0.apply(this, arguments); }; }
  const sk0 = Realism.skyUpdate;
  Realism.skyUpdate = function (dt) {
    if (!UR.on) { if (UR.rings) for (const r of UR.rings) r.visible = false; return sk0.apply(this, arguments); }
    const s = this.s, dn = s.dayNight;
    this.hour = ((this.hour + UR.k * dt) % 24 + 24) % 24; s.dayNight = true;
    try { sk0.apply(this, arguments); } finally { s.dayNight = dn; }
    UR.skyAfter();
  };
  // legs this fast don't mind how far they fell, and don't stop to climb a ledge
  if (Realism.landed) { const ld0 = Realism.landed; Realism.landed = function (v) { if (StandCtl.summoned && StandCtl.id === 'mih') { this.dip = Math.max(this.dip || 0, clamp(-v * 0.008, 0, 0.16)); return; } return ld0.apply(this, arguments); }; }
  if (Realism.tryMantle) { const tm0 = Realism.tryMantle; Realism.tryMantle = function () { if (MIHK.run || MIHK.path || UR.ph === 'rise') return false; return tm0.apply(this, arguments); }; }
  const gf0 = Game.frame;
  Game.frame = function (dt) {
    const r = gf0.apply(this, arguments);
    try { UR.tick(dt); MIHX.tick(dt); if (MIHK.gui && (StandCtl.id !== 'mih' || !StandCtl.summoned)) MIHK.hide(); } catch (e) { console.warn('mih', e); }
    return r;
  };
  const pu0 = Player.update;
  Player.update = function (dt) {
    const on = StandCtl.id === 'mih' && StandCtl.summoned && !this.downed, sm = this.speedMul; if (on) this.speedMul = sm * MIHK.mul();
    const r = pu0.apply(this, arguments);
    if (on) this.speedMul = sm;
    return r;
  };
  // throws during your own Universal Reset fly much faster
  if (typeof Grab !== 'undefined' && Grab.launch) { const gl0 = Grab.launch; Grab.launch = function (H, p, v, w) { if (UR.on && UR.mine && UR.ph === 'run' && v && v.multiplyScalar) v.multiplyScalar(3.5); return gl0.apply(this, arguments); }; }
  // every life you take with it out counts toward Universal Reset
  { const od0 = OpenWorld.onEnemyDeath; OpenWorld.onEnemyDeath = function (e, o) { const r = od0.apply(this, arguments); if (o && o.byMe && StandCtl.id === 'mih' && e && !e._mhC) { e._mhC = 1; MIHK.took(1); } return r; }; }
  const clr0 = SK.clear;
  SK.clear = function () { MIHK.reset(); MIHK.later = []; return clr0.apply(this, arguments); };
  const tag0 = SK.tag;
  SK.tag = function () {
    let s = '';
    if (StandCtl.id === 'mih') { if (MIHK.run) s = 'WHERE DO YOU THINK YOU\'RE GOING? · 3 stops'; else if (UR.on && UR.mine) s = UR.ph === 'rise' ? 'THE SKY IS OPEN' : UR.ph === 'run' ? 'UNIVERSAL RESET · stay alive' : ''; }
    if (!s) return tag0.apply(this, arguments);
    const el = this.ui().tag;
    if ($('#hud').hidden || UR.on) { el.style.display = 'none'; return; }
    el.style.display = 'block'; if (el.textContent !== s) el.textContent = s;
  };
  if (typeof StandPvp !== 'undefined') {
    const up0 = StandPvp.update;
    StandPvp.update = function (dt) {
      const S = StandCtl, d = S.def();
      if (d && d.kit === 'mih') { this.a0 = S.summoned ? (S.act | 0) : 0; this.rainTick(dt, Coop.live() && Coop.remotes.size > 0); return; }
      return up0.apply(this, arguments);
    };
  }
  // for everyone else's screen: the time, and the afterimages when you run
  const pr0 = SK.presence;
  SK.presence = function () {
    const X = pr0.call(this);
    if (UR.on && UR.mine && UR.ph === 'run') X.ur = Math.round(UR.t * 10) / 10;
    if (StandCtl.id === 'mih' && StandCtl.summoned) { if ((MIHK.run && MIHK.run.wind <= 0) || Math.hypot(Player.vel.x, Player.vel.z) > 11) X.mr = 1; X.mg = Math.round((MIHK.fast() ? 1 : MIHK.g) * 10) / 10; }
    return X;
  };
  const rpu0 = RemotePlayer.prototype.update;
  RemotePlayer.prototype.update = function (dt) {
    const r = rpu0.apply(this, arguments);
    const X = this.X || {};
    if (this.stand && this.stand.kit === 'mih') this.stand.wind = clamp(+X.mg || 0, 0, 1);
    if (X.mr === 1 && this.root) {
      this._mhG = (this._mhG || 0) - dt;
      if (this._mhG <= 0) { this._mhG = 0.06; MIHX.ghost(this.root.position.clone(), this.root.rotation.y, false); }
      MIHX.trailAdd(this.root.position.clone().add(V3(0, 1.0, 0)));
    }
    // joined late, or missed the start: catch up with somebody's Universal Reset
    if (Number.isFinite(X.ur) && X.ur > 0 && X.ur < UR_T && Game.mode === OpenWorld && Coop.live()) {
      if (!UR.on) UR.start(this.peer, X.ur);
      else if (UR.by === this.peer && UR.ph === 'run' && Math.abs(UR.t - X.ur) > 2.5) { UR.t = X.ur; }
    }
    return r;
  };
  // the banner when the universe takes you, and no hospital bill
  const big0 = OWHud.big;
  OWHud.big = function (kind, sub) {
    const r = big0.apply(this, arguments);
    if (kind === 'wasted' && UR.resetDeath) {
      const b = this.bigEl; b.className = 'big reset show';
      $('b', b).textContent = 'THE UNIVERSE... HAS RESET.'; $('small', b).textContent = 'Everything starts again';
    }
    if (!kind && UR.resetDeath) UR.resetDeath = false;
    return r;
  };
  /* i-frames against other players too: while your own move's animation plays, their grabs, holds,
     pins and knockbacks don't take you (a release still goes through). Every kit that has iframes() gets this. */
  SK.iframed = function () { const K = StandCtl.kit(); return !!(K && K.iframes && StandCtl.summoned && K.iframes()); };
  // and traffic or a blast can't throw you down the road in the middle of one
  if (typeof StreetLife !== 'undefined' && StreetLife.startTumble) { const st0 = StreetLife.startTumble; StreetLife.startTumble = function () { if ((SK.iframed() || UR.ph === 'rise') && !this.tum && Player.hp > 0) return; return st0.apply(this, arguments); }; }
  if (typeof PHold !== 'undefined') {
    const pho0 = PHold.on;
    PHold.on = function (m, d) {
      if (d && !d.rel && SK.iframed()) return;
      return pho0.apply(this, arguments);
    };
  }
  if (typeof Coop !== 'undefined') {
    const ko0 = Coop.takeKO;
    Coop.takeKO = function () { if (UR.resetDeath) return { n: 'The universe' }; return ko0.apply(this, arguments); };
    const od0 = Coop.onDmg;
    Coop.onDmg = function (m) {
      const d = (m && m.data) || {};
      if (!m.sameTab && d.t === this.me() && this.live() && !OpenWorld.downing) {
        if (SK.iframed && SK.iframed()) return;   // i-frames: any kit's animated move
        if (d.k === 'mihk') {
          const rp = this.remotes.get(m.peer); if (!rp) return;
          if (Player.protT > 0 && Player.protT < 5) return;
          this.hitBy = { peer: m.peer, n: rp.n, t: performance.now() };
          Player.damage(Player.hp + (Player.armor || 0) + 500, rp.pos.clone());
          return;
        }
      }
      return od0.apply(this, arguments);
    };
    const ofx0 = Coop.onFx, vec = a => Array.isArray(a) && a.length > 2 && a.every(v => Number.isFinite(+v)) ? V3(+a[0], +a[1], +a[2]) : null;
    Coop.onFx = function (m) {
      const d = (m && m.data) || {};
      if (d.k === 'ko' && !m.sameTab && d.to === this.me() && StandCtl.id === 'mih') MIHK.took(3);
      if (d.k === 'ur') {
        if (m.sameTab || !this.live() || Game.mode !== OpenWorld) return;
        if (d.s === 1) UR.start(m.peer, 0);
        else if (d.s === 0 && UR.by === m.peer) UR.decel();
        else if (d.s === 2 && UR.by === m.peer) UR.rise();
        return;
      }
      if (d.k === 'mihf' || d.k === 'mihn' || d.k === 'mihp' || d.k === 'mihb') {
        if (m.sameTab || !this.live()) return;
        if (d.k === 'mihf') {
          // where they went, and everyone they passed
          const p = (Array.isArray(d.p) ? d.p.slice(0, 12) : []).map(vec).filter(Boolean); if (p.length < 2 || p[0].distanceTo(Player.pos) > 160) return;
          for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], j = i; MIHX.wait((i - 1) * 0.06, () => { MIHX.streak(a.clone().add(V3(0, 1, 0)), b.clone().add(V3(0, 1, 0)), j % 2 ? '#ffe7b0' : '#cfe0ff', 0.5, 0.75); MIHX.ghost(b.clone(), Math.atan2(b.x - a.x, b.z - a.z), true); if (d.s && j < p.length - 1) MIHX.slash(b.clone().add(V3(0, 1.1, 0)), 1.15, '#fff6d8', 0.3); }); }
          return;
        }
        const p = vec(d.c || d.p); if (!p || p.distanceTo(Player.pos) > 160) return;
        if (d.k === 'mihn') { const me = d.w === this.me(), w = !me && d.w ? this.remotes.get(d.w) : null; MIHX.storm(() => (me ? Player.pos.clone().add(V3(0, 1.1, 0)) : w && w.pos ? Coop.chest(w) : p), clamp(d.n | 0, 4, 40), clamp(d.s | 0, 1, 9999), null); }
        else if (d.k === 'mihp') MIHX.palm(p, +d.y || 0);
        else { MIHX.boom(p, 1.25); if (p.distanceTo(Player.pos) < 14) OpenWorld.shake(0.5); }
        return;
      }
      if (d.k === 'mihx') {
        if (m.sameTab || !this.live()) return;
        if (d.e != null) {
          const e = Enemies.byId && Enemies.byId.get(d.e | 0); if (!e || !e.hum || e.pos.distanceTo(Player.pos) > 150) return;
          if (d.how === 'head') MIHX.splitHead(e.hum);
          else if (d.how === 'half') { const dv = Array.isArray(d.d) ? V3(+d.d[0] || 0, 0, +d.d[1] || 0) : V3(1, 0, 0); MIHX.splitHalf(e.hum, dv.lengthSq() > 0.01 ? dv.normalize() : V3(1, 0, 0)); }
          return;
        }
        if (d.who === this.me()) return;
        const rp = this.remotes.get(d.who); if (!rp || !rp.hum) return;
        if (d.how === 'head') MIHX.splitHead(rp.hum, 7000);
        else if (d.how === 'half') { const dv = Array.isArray(d.d) ? V3(+d.d[0] || 0, 0, +d.d[1] || 0) : V3(1, 0, 0); MIHX.splitHalf(rp.hum, dv.lengthSq() > 0.01 ? dv.normalize() : V3(1, 0, 0), 7000); }
        return;
      }
      return ofx0.apply(this, arguments);
    };
  }
  const owx0 = OpenWorld.exit;
  OpenWorld.exit = function () { try { UR.abort(); MIHX.clear(); MIHK.reset(); MIHK.hide(); MIHK.souls = 0; } catch (e) { } return owx0.apply(this, arguments); };
}
