/* =====================================================================
   standposes.js: what your Stand does while you strike a pose (poses.js).
   It snaps into a pose of its own beside you, behind you or over you and
   holds it dead still. There are poses any Stand with a body can do, ones
   that belong to a single Stand, some that answer the pose you're in, and
   a set for each Stand that has no human body. Stands you wear are worn
   by the you that everybody sees.
   Arms are hand targets, as in poses.js. fl is where it floats: x to your
   right, f in front of you, y off the floor, yaw turned (plus = towards
   you), tx / tz tipped over, gnd = feet on the ground.
   ===================================================================== */
{
  const FL = [-0.48, -0.12, 0.42, 1, -0.5, 0], FR = [-0.45, -0.03, 0.46, 1, -0.5, 0], HIP = [0.1, -0.72, -0.06, 1, 0, -0.7], SIDE = [0.1, -0.96, 0.04, 0.4, 0, -1], UP = [0.1, 0.98, 0.04, 1, 0, 0], PT = [0.18, 0.08, 0.97, 0.4, -1, -0.3], BACK = [0.5, -0.5, -0.62, 0, -1, 0], CHIN = [-0.36, 0.32, 0.34, 0.4, -1, 0.3], FACE = [-0.38, 0.42, 0.34, 1, -0.4, 0.3], BROW = [-0.28, 0.58, 0.3, 1, -0.1, 0.4];
  const OO = ['open', 'open'], FF = ['fist', 'fist'], SS = ['splay', 'splay'], CC = ['claw', 'claw'], PP = ['point', 'point'];
  const wide = { hipL: [-0.5, 0, 0.16], kneeL: [0.6], hipR: [0.34, 0, -0.16], kneeR: [0.16] }, low = { hipL: [-1.1, 0.1, 0.28], kneeL: [1.3], hipR: [0.5, 0, -0.28], kneeR: [0.4] }, air = { hipL: [-0.75, 0, 0.08], kneeL: [1.25], hipR: [0.1, 0, -0.06], kneeR: [0.35] }, soft = { hipL: [-0.2, 0, 0.05], kneeL: [0.35], hipR: [0.05, 0, -0.05], kneeR: [0.15] };
  JP_STAND.length = 0; JP_STAND.push(...[
    /* ---- behind you and over you ---- */
    { n: 'loom', L: FL, R: FR, hd: FF, j: { spine: [-0.1], head: [0.32], ...soft }, fl: { x: 0, f: -0.85, y: 0.36 } },
    { n: 'wings', L: [0.92, 0.3, -0.08, 0, -1, -0.3], R: [0.92, 0.3, -0.08, 0, -1, -0.3], hd: SS, j: { spine: [-0.2], head: [0.12], handL: [0, 0, 0.25], handR: [0, 0, -0.25], ...air }, fl: { x: 0, f: -0.95, y: 0.4 } },
    { n: 'sight', R: [0.1, 0.0, 0.99, 0.4, -1, -0.2], L: [-0.28, 0.5, 0.34, 1, -0.2, 0.3], hd: ['open', 'point'], j: { spine: [0.14, 0.3, 0], head: [0.08, -0.22, 0], ...air }, fl: { x: 0.3, f: -0.6, y: 0.28 } },
    { n: 'shelter', L: [0.14, -0.36, 0.9, 1, -0.3, -0.3], R: [0.14, -0.36, 0.9, 1, -0.3, -0.3], hd: SS, j: { spine: [0.28], head: [0.15], handL: [-0.4, 0, 0], handR: [-0.4, 0, 0], ...soft }, fl: { x: 0, f: -0.62, y: 0.26 } },
    { n: 'hold', L: [-0.06, -0.4, 0.66, 1, -0.2, -0.2], R: [-0.06, -0.4, 0.66, 1, -0.2, -0.2], hd: OO, j: { spine: [0.12], head: [0.3, 0.12, 0.08], ...soft }, fl: { x: 0, f: -0.56, y: 0.14 } },
    { n: 'crown', R: [-0.3, 0.3, 0.78, 1, 0.3, 0], L: HIP, hd: ['fist', 'splay'], j: { spine: [0.16, 0.2, 0], head: [0.4], handR: [0.5, 0, 0], ...air }, fl: { x: 0, f: -0.66, y: 0.34 } },
    { n: 'xguard', L: [-0.62, 0.22, 0.52, 1, -0.6, 0], R: [-0.62, 0.12, 0.58, 1, -0.6, 0], hd: FF, j: { spine: [-0.08, 0.1, 0], head: [0.22], ...air }, fl: { x: 0, f: -0.8, y: 0.4 } },
    { n: 'vee', L: [0.45, 0.88, 0.08, 1, 0, 0], R: [0.45, 0.88, 0.08, 1, 0, 0], hd: SS, j: { spine: [-0.26], chest: [-0.1], head: [-0.3], hipR: [0.35, 0, -0.06], kneeR: [0.7], hipL: [-0.15, 0, 0.06], kneeL: [0.2] }, fl: { x: 0, f: -0.85, y: 0.32 } },
    { n: 'claws', L: [0.42, 0.42, 0.5, 1, -0.3, 0], R: [0.42, 0.42, 0.5, 1, -0.3, 0], hd: CC, j: { spine: [0.24], head: [0.18], hipL: [-0.95, 0, 0.28], kneeL: [1.6], hipR: [-0.5, 0, -0.24], kneeR: [1.3] }, fl: { x: 0, f: -0.78, y: 0.46 } },
    { n: 'lotus', L: [0.38, -0.5, 0.56, 1, -0.2, -0.2], R: [0.38, -0.5, 0.56, 1, -0.2, -0.2], hd: OO, j: { spine: [0.02], head: [0.12], hipL: [-1.45, 0.62, 0.62], kneeL: [2.35], hipR: [-1.45, -0.62, -0.62], kneeR: [2.35] }, fl: { x: 0, f: -0.7, y: 0.72 } },
    { n: 'prayer', L: [-0.54, -0.02, 0.46, 1, -0.7, -0.1], R: [-0.54, -0.02, 0.46, 1, -0.7, -0.1], hd: OO, j: { spine: [0.06], head: [0.36], handL: [-0.9, 0, 0.3], handR: [-0.9, 0, -0.3], hipL: [0, 0, -0.06], hipR: [-0.1, 0, 0.1], kneeR: [0.3] }, fl: { x: 0, f: -0.8, y: 0.42 } },
    { n: 'bat', L: FL, R: FR, hd: FF, j: { head: [-0.2], hipL: [-0.9, 0, 0.1], kneeL: [1.7] }, fl: { x: 0, f: -0.72, y: 1.2, tx: Math.PI } },
    { n: 'idol', L: [0.99, 0.06, 0.05, 0, -1, -0.2], R: [0.99, 0.06, 0.05, 0, -1, -0.2], hd: OO, j: { head: [0.42, 0, 0.16], handL: [0, 0, -0.9], handR: [0, 0, 0.9], hipL: [0, 0, -0.1], hipR: [-0.06, 0, 0.12], kneeR: [0.15] }, fl: { x: 0, f: -0.88, y: 0.42 } },
    { n: 'baton', R: [0.3, 0.64, 0.35, 1, -0.1, 0], L: [0.5, 0.12, 0.62, 1, -0.5, 0], hd: ['open', 'point'], j: { spine: [-0.05, 0.25, 0], head: [0.15, -0.1, 0.1], ...soft }, fl: { x: 0.36, f: -0.72, y: 0.36 } },
    { n: 'strings', L: [0.1, -0.06, 0.78, 1, 0.5, 0.2], R: [0.1, 0.04, 0.8, 1, 0.5, 0.2], hd: CC, j: { spine: [0.4], head: [0.36], handL: [0.6, 0, 0], handR: [0.6, 0, 0], hipL: [0.35], kneeL: [0.7], hipR: [0.2], kneeR: [0.5] }, fl: { x: 0, f: -0.62, y: 0.62 } },
    { n: 'tower', L: HIP, R: HIP, hd: FF, j: { spine: [-0.14], head: [0.36], hipL: [0, 0, 0.2], hipR: [0, 0, -0.2] }, fl: { x: 0, f: -0.95, y: 0.6 } },
    { n: 'sky', tx: 0, R: [0.06, 0.98, 0.14, 1, 0, 0], L: SIDE, hd: FF, j: { spine: [-0.1], head: [-0.85], hipL: [0.12], kneeL: [0.1], hipR: [-0.3, 0, -0.04], kneeR: [1.1] }, fl: { x: 0.2, f: -0.5, y: 0.95, tx: 1.1 } },
    { n: 'herald', R: [0.02, 0.5, 0.82, 1, 0.4, 0], L: [0.3, -0.75, -0.4, 0, -1, 0], hd: ['splay', 'point'], j: { spine: [-0.12, 0.25, 0], head: [0.2, -0.2, 0], ...air }, fl: { x: 0.2, f: -0.8, y: 0.4 } },
    /* ---- at your side ---- */
    { n: 'echo', echo: true, hd: OO, fl: { x: 0.42, f: -0.62, y: 0.38 } },
    { n: 'mirror', mirror: true, hd: OO, fl: { x: 1.05, f: -0.06, y: 0, gnd: 1 } },
    { n: 'backs', L: FL, R: FR, hd: FF, j: { spine: [-0.06, 0.2, 0], head: [0.02, 0.85, 0], hipR: [-0.3, 0, -0.04], kneeR: [0.5], hipL: [0.06] }, fl: { x: 0.5, f: -0.16, yaw: -1.25, gnd: 1 } },
    { n: 'prop', L: [-0.22, 0.34, 0.3, 1, 0.3, 0], R: HIP, hd: ['fist', 'fist'], j: { hips: [0, 0, 0.08], spine: [0, 0.1, -0.16], head: [0.06, 0.2, -0.12], hipR: [-0.12, 0, 0.2], kneeR: [0.3], footR: [0.5], hipL: [0, 0, -0.04] }, fl: { x: 0.66, f: -0.1, gnd: 1, tz: -0.1 } },
    { n: 'salute', R: [-0.3, 0.56, 0.3, 1, 0.1, 0.2], L: SIDE, hd: OO, j: { spine: [-0.06], head: [-0.06], handR: [0.2, 0, 0] }, fl: { x: 0.9, f: -0.12, gnd: 1 } },
    { n: 'pistol', R: PT, L: [-0.42, 0.0, 0.5, 1, -0.5, 0], hd: ['grip', 'point'], j: { spine: [0.04, 0.5, 0], head: [0.04, -0.45, 0.08], ...wide }, fl: { x: 0.85, f: -0.1, gnd: 1 } },
    { n: 'landing', R: [0.12, -1, 0.22, 1, 0, -0.4], L: [0.4, 0.5, -0.75, 0, -1, 0], hd: ['splay', 'fist'], j: { spine: [0.6], head: [-0.5], hipL: [-1.4, 0, 0.3], kneeL: [1.9], hipR: [0.4, 0, -0.15], kneeR: [1.6], footR: [-0.4] }, fl: { x: 0.98, f: 0.12, gnd: 1 } },
    { n: 'knight', R: [0.14, -0.94, 0.28, 1, 0, -0.3], L: [-0.2, -0.42, 0.62, 1, -0.2, 0], hd: FF, j: { spine: [0.34], head: [0.3], hipL: [-1.5, 0, 0.14], kneeL: [1.5], hipR: [0.1, 0, -0.08], kneeR: [1.75], footR: [0.6] }, fl: { x: 0.92, f: 0.05, gnd: 1 } },
    { n: 'palm', R: [0.08, 0.06, 0.98, 0.4, -1, 0], L: [0.02, -0.42, -0.06, 1, 0, -1], hd: ['fist', 'splay'], j: { spine: [0.08, 0.55, 0], head: [0, -0.5, 0], handR: [-1.1, 0, 0], ...low }, fl: { x: 0.92, f: 0.0, gnd: 1 } },
    { n: 'glyph', L: [0.6, 0.5, 0.1, 0.6, -1, 0], R: [0.6, -0.52, 0.1, 0.6, 1, 0], hd: OO, j: { spine: [0, 0.15, 0], head: [0, 0.65, 0], handL: [0, 0, 1.1], handR: [0, 0, 1.1], hipL: [-0.5, 0.2, 0.2], kneeL: [0.8], hipR: [0.05, 0, -0.06] }, fl: { x: 0.95, f: -0.1, gnd: 1, yaw: -0.25 } },
    { n: 'mask', R: FACE, L: [-0.5, -0.36, 0.34, 1, -0.4, -0.2], hd: ['open', 'splay'], j: { hips: [0, 0, 0.1], spine: [-0.18, 0.28, -0.1], head: [0.1, -0.2, 0.12], hipR: [-0.3, 0, 0], kneeR: [0.6], hipL: [0, 0, 0.04] }, fl: { x: 0.78, f: -0.38, y: 0.3 } },
    { n: 'recline', L: [-0.16, 0.62, -0.1, 1, 0.4, 0], R: [-0.16, 0.62, -0.1, 1, 0.4, 0], hd: OO, j: { hips: [0, 0, 0.16], spine: [-0.1, 0.1, -0.26], head: [0.0, -0.15, 0.2], hipR: [-0.35, 0, 0.06], kneeR: [0.8], hipL: [0, 0, -0.04] }, fl: { x: 0.85, f: -0.3, y: 0.28 } },
    { n: 'bridge', L: [0.5, -0.66, -0.5, 0.4, -1, 0], R: [0.5, -0.66, -0.5, 0.4, -1, 0], hd: SS, j: { spine: [-0.36], chest: [-0.16], head: [-0.1], hipL: [-0.5, 0, 0.1], kneeL: [1.2], hipR: [0.1, 0, -0.1], kneeR: [0.5] }, fl: { x: 0.85, f: -0.35, y: 0.45, tx: -0.15 } },
    { n: 'divekick', L: [0.55, -0.35, -0.65, 0, -1, 0], R: [0.6, 0.3, -0.5, 0, -1, 0], hd: FF, j: { spine: [0.3, 0.2, 0], head: [0.05], hipR: [-1.45], kneeR: [0.04], footR: [0.35], hipL: [-1.2, 0, 0.1], kneeL: [2.1] }, fl: { x: 0.65, f: -0.55, y: 0.85, tx: -0.35 } },
    { n: 'lounge', R: [-0.26, 0.5, 0.12, 1, 0.5, 0], L: [0.08, -0.7, 0.1, 1, 0, -0.5], hd: ['open', 'fist'], j: { head: [0, -0.1, 0.28], hipL: [-0.7, 0, 0.1], kneeL: [1.4], hipR: [-0.1] }, fl: { x: 0.62, f: -0.42, y: 0.3, tz: 1.25 } },
    { n: 'throne', R: CHIN, L: [0.06, -0.46, 0.52, 1, -0.3, -0.2], hd: ['open', 'fist'], j: { spine: [0.1, 0, -0.08], head: [0.1, 0, 0.14], hipL: [-1.5, 0, 0.04], kneeL: [1.5], hipR: [-1.62, 0, 0.26], kneeR: [1.05], footR: [0.3] }, fl: { x: 0.88, f: -0.18, y: 0.34 } },
    { n: 'thinker', L: CHIN, R: [0.0, -0.5, 0.52, 1, -0.5, -0.3], hd: ['fist', 'open'], j: { spine: [0.4, 0.2, 0], head: [0.0, 0, 0], hipL: [-1.5, 0, 0.12], kneeL: [1.6], hipR: [-1.05, 0, -0.2], kneeR: [1.5] }, fl: { x: 0.8, f: -0.32, y: 0.5 } },
    { n: 'crane', L: [0.72, 0.48, 0.0, 0.2, -1, 0], R: [0.72, 0.48, 0.0, 0.2, -1, 0], hd: CC, j: { spine: [-0.06], head: [0.05], handL: [0, 0, -0.9], handR: [0, 0, 0.9], hipL: [-1.35, 0.2, 0.3], kneeL: [1.95], footL: [0.5] }, fl: { x: 0.98, f: -0.15, gnd: 1 } },
    { n: 'coif', R: [-0.1, 0.72, -0.02, 1, 0.3, 0.2], L: HIP, hd: OO, j: { hips: [0, 0, 0.14], spine: [0.04, 0.3, -0.22], head: [0.08, -0.3, 0.12], hipR: [-0.2, 0, -0.02], kneeR: [0.45], hipL: [0.02, 0, 0.12] }, fl: { x: 0.85, f: -0.15, gnd: 1 } },
    { n: 'xpoint', L: [-0.5, 0.06, 0.84, 1, -0.5, 0], R: [-0.5, 0.2, 0.82, 1, -0.5, 0], hd: PP, j: { spine: [0.1], head: [0.1, 0, 0.12], ...air }, fl: { x: 0.78, f: -0.35, y: 0.35 } },
    { n: 'uppercut', R: UP, L: [0.12, -0.46, -0.1, 1, 0, -0.9], hd: FF, j: { spine: [-0.16, 0.35, 0.06], head: [-0.3, -0.2, 0], hipL: [-1.2, 0, 0.08], kneeL: [1.8], hipR: [0.15], kneeR: [0.3] }, fl: { x: 0.72, f: -0.4, y: 0.5 } },
    { n: 'lens', L: [-0.2, 0.42, 0.6, 1, -0.4, 0], R: [-0.2, 0.52, 0.58, 1, -0.4, 0], hd: PP, j: { spine: [-0.04, 0.2, 0], head: [0.04, 0, 0.16], handL: [0, 0, 0.5], handR: [0, 0, -0.5], ...soft }, fl: { x: 0.8, f: -0.35, y: 0.35 } },
    { n: 'stalk', L: [0.2, -0.82, 0.5, 1, 0, -0.2], R: [0.28, -0.5, 0.78, 1, 0.1, -0.2], hd: CC, j: { spine: [0.95], head: [-0.85], hipL: [-1.2, 0.2, 0.4], kneeL: [1.9], hipR: [-0.7, -0.2, -0.45], kneeR: [1.8] }, fl: { x: 0.95, f: 0.22, gnd: 1 } },
    { n: 'curtsy', R: [-0.5, -0.32, 0.36, 1, -0.4, -0.3], L: [0.7, -0.2, -0.55, 0.4, -1, 0], hd: OO, j: { spine: [0.62], head: [-0.1], hipR: [0.14], kneeR: [0.2], hipL: [-0.24], kneeL: [0.2] }, fl: { x: 0.88, f: -0.05, gnd: 1 } },
    { n: 'reach', R: [0.06, 0.02, 0.99, 0.5, -1, 0], L: [0.5, -0.35, -0.65, 0, -1, 0], hd: SS, j: { spine: [0.24, 0.45, 0], head: [-0.05, -0.4, 0], handR: [-0.5, 0, 0], ...air }, fl: { x: 0.62, f: -0.45, y: 0.4 } },
    { n: 'bar', L: [0.97, -0.14, 0.18, 0, -1, -0.2], R: [0.06, -0.5, -0.14, 1, 0, -1], hd: ['splay', 'fist'], j: { spine: [0.1, -0.12, 0], head: [0.06], handL: [0, 0, 0.6], ...wide }, fl: { x: 0.72, f: 0.42, gnd: 1 } },
    { n: 'cuffs', L: [-0.52, -0.16, 0.5, 1, -0.6, 0], R: [-0.44, -0.02, 0.56, 1, -0.6, 0], hd: ['fist', 'grip'], j: { hips: [0, 0, -0.06], spine: [0.04, -0.3, 0.08], head: [0.2, 0.25, 0.12], hipL: [-0.12, 0, 0.08], kneeL: [0.22] }, fl: { x: 0.88, f: -0.12, gnd: 1 } },
    { n: 'glance', L: HIP, R: [0.3, -0.62, 0.3, 1, -0.2, -0.4], hd: FF, j: { spine: [-0.06, 0.5, 0], head: [0.05, 0.85, 0.08], hipR: [-0.16, 0, -0.06], kneeR: [0.3] }, fl: { x: 0.82, f: -0.15, gnd: 1, yaw: 2.5 } },
    { n: 'roar', L: [0.38, -0.3, 0.36, 1, 0, -0.5], R: [0.38, -0.3, 0.36, 1, 0, -0.5], hd: FF, j: { spine: [-0.26], chest: [-0.1], head: [-0.36], hipL: [-0.6, 0, 0.24], kneeL: [1.0], hipR: [-0.25, 0, -0.24], kneeR: [0.8] }, fl: { x: 0.8, f: -0.35, y: 0.38 } },
    { n: 'shoulder', R: [-0.94, 0.0, 0.3, 0, -1, 0], L: [-0.36, -0.04, 0.3, 1, -0.5, 0], hd: ['grip', 'fist'], j: { spine: [0.04, -0.4, 0.1], head: [0.1, 0.45, 0], hipL: [-0.2, 0.2, 0.16], kneeL: [0.28] }, fl: { x: 0.92, f: -0.1, gnd: 1 } },
    { n: 'hush', R: [-0.33, 0.3, 0.42, 0.7, -1, 0.1], L: HIP, hd: ['fist', 'point'], j: { hips: [0, 0, -0.08], spine: [0.1, 0.15, 0.12], head: [0.14, -0.05, 0.1], hipL: [-0.2, 0, 0.02], kneeL: [0.4] }, fl: { x: 0.85, f: -0.12, gnd: 1 } },
    { n: 'drawn', L: [0.2, 0.2, 0.95, 0, -1, 0], R: [-0.12, 0.2, 0.18, 1, 0.1, -0.8], hd: ['point', 'claw'], j: { spine: [0, -0.7, 0], head: [0, 0.62, 0], ...wide }, fl: { x: 0.88, f: -0.1, gnd: 1 } }
  ].map(d => JPIK.build(d)));

  /* Stands without a pose of their own just float still */
  JP_FLOAT.length = 0; JP_FLOAT.push({ x: 0.85, f: -0.35, y: 0.75, tz: -0.18 }, { x: 0, f: -0.9, y: 1.1, tx: 0.2 }, { x: 0.9, f: 0.1, y: 0.3, yaw: 0.3 });

  /* ---- poses that belong to one Stand ---- */
  const punch = { R: [0.02, 0.04, 0.99, 0.5, -1, 0], L: [0.0, 0.06, 0.2, 1, -0.2, -0.6], hd: FF, j: { spine: [0.22, 0.6, 0], head: [-0.1, -0.5, 0], hipL: [-0.75, 0, 0.1], kneeL: [0.95], hipR: [0.42], kneeR: [0.6] }, fl: { x: 0.72, f: -0.3, y: 0.3 } };
  const SIG = {
    sp: [{ n: 'ora', ...punch }, { n: 'clench', R: [-0.12, 0.34, 0.44, 0.6, -1, 0.2], L: [0.24, -0.88, 0.1, 1, 0, -0.6], hd: FF, j: { spine: [-0.06, 0.3, 0], head: [0.18, -0.2, 0], ...soft }, fl: { x: 0.7, f: -0.4, y: 0.35 } }, { n: 'chin', L: HIP, R: HIP, hd: FF, j: { spine: [-0.2, -0.15, 0], head: [0.3, 0.2, 0], hipL: [-0.5, 0, 0.14], kneeL: [0.9], hipR: [0.08, 0, -0.12], kneeR: [0.2] }, fl: { x: 0, f: -0.82, y: 0.4 } }],
    tw: [{ n: 'worldly', L: [0.6, -0.48, 0.14, 1, -0.1, -0.6], R: [0.6, -0.48, 0.14, 1, -0.1, -0.6], hd: CC, j: { spine: [-0.3], chest: [-0.08], head: [-0.16], hipL: [-0.4, 0, 0.16], kneeL: [0.7], hipR: [0.1, 0, -0.16], kneeR: [0.2] }, fl: { x: 0, f: -0.82, y: 0.36 } }, { n: 'halt', R: [-0.06, 0.24, 0.84, 1, -0.4, 0], L: [0.4, -0.7, 0.0, 1, 0, -0.6], hd: ['claw', 'splay'], j: { spine: [-0.06, 0.4, 0], head: [0.1, -0.3, 0], handR: [-0.9, 0, 0], ...soft }, fl: { x: 0.55, f: -0.55, y: 0.5 } }, { n: 'muda', ...punch, j: { ...punch.j, spine: [0.3, 0.7, 0.1] } }],
    kq: [{ n: 'switch', R: [0.16, 0.2, 0.7, 0.6, -1, 0], L: SIDE, hd: ['open', 'fist'], j: { spine: [0, 0.12, 0], head: [0.06, -0.08, 0.16], handR: [-0.3, 0, 0] }, fl: { x: 0.8, f: -0.22, gnd: 1 } }, { n: 'tie', R: [-0.45, 0.02, 0.36, 1, -0.6, 0], L: [-0.36, -0.5, -0.24, 1, -0.2, -0.4], hd: ['fist', 'grip'], j: { hips: [0, 0, 0.06], spine: [-0.04, 0.2, -0.06], head: [0.16, -0.2, 0.14], hipR: [-0.14], kneeR: [0.26] }, fl: { x: 0.8, f: -0.2, gnd: 1 } }, { n: 'quiet', L: [-0.5, 0.0, 0.42, 1, -0.6, 0], R: [-0.5, -0.12, 0.44, 1, -0.6, 0], hd: OO, j: { spine: [0.1], head: [0.3, 0, -0.14], hipL: [0, 0, -0.05], hipR: [-0.2, 0, 0.06], kneeR: [0.4] }, fl: { x: 0, f: -0.7, y: 0.34 } }],
    thehand: [{ n: 'lefty', R: [-0.06, 0.44, 0.52, 0.8, -1, 0.2], L: [-0.62, 0.14, 0.54, 1, -0.6, 0], hd: ['grip', 'splay'], j: { spine: [0.02, 0.2, 0], head: [0.16, -0.1, 0.06], ...wide }, fl: { x: 0.8, f: -0.15, gnd: 1 } }, { n: 'scoop', R: [0.5, 0.5, 0.62, 1, -0.2, -0.2], L: [0.3, -0.7, -0.2, 1, 0, -0.5], hd: ['fist', 'claw'], j: { spine: [0.06, -0.5, -0.1], head: [0.06, 0.45, 0], ...low }, fl: { x: 0.85, f: -0.05, gnd: 1 } }],
    ws: [{ n: 'verse', R: [0.34, 0.52, 0.34, 1, -0.6, 0], L: [-0.5, -0.26, 0.4, 1, -0.6, 0], hd: ['open', 'point'], j: { spine: [-0.08, 0.2, 0], head: [0.2, -0.16, 0.1], ...soft }, fl: { x: 0.5, f: -0.6, y: 0.5 } }, { n: 'temple', L: [-0.28, 0.52, 0.26, 1, 0.1, 0.3], R: [0.45, -0.02, 0.7, 0.8, -1, 0], hd: ['point', 'open'], j: { spine: [0.06, 0.3, 0.05], head: [0.12, -0.2, -0.12], handR: [-0.3, 0, -0.5], ...air }, fl: { x: 0.8, f: -0.35, y: 0.35 } }, { n: 'arch', L: [0.35, -0.75, -0.3, 1, 0, -0.5], R: FACE, hd: SS, j: { spine: [-0.34, 0.1, 0], head: [-0.2], hipL: [-0.4, 0, 0.1], kneeL: [0.9] }, fl: { x: 0.75, f: -0.4, y: 0.4 } }],
    cmoon: [{ n: 'fall', L: [0.5, 0.5, 0.42, 1, -0.2, 0], R: [0.5, 0.5, 0.42, 1, -0.2, 0], hd: CC, j: { spine: [0.1], head: [-0.3], hipL: [-1.0, 0, 0.3], kneeL: [1.7], hipR: [-0.3, 0, -0.2], kneeR: [0.9] }, fl: { x: 0.1, f: -0.72, y: 1.2, tx: Math.PI } }, { n: 'surface', R: [0.05, -0.3, 0.92, 0.6, -1, 0], L: [0.6, 0.3, -0.4, 0, -1, 0], hd: ['claw', 'point'], j: { spine: [0.4, 0.3, 0], head: [-0.2, -0.2, 0], hipL: [-1.4, 0, 0.3], kneeL: [2.0], hipR: [-0.6, 0, -0.3], kneeR: [1.7] }, fl: { x: 0.85, f: -0.2, y: 0.4 } }],
    mr: [{ n: 'pyre', L: [-0.5, 0.82, 0.1, 1, 0.5, 0], R: [-0.5, 0.78, 0.16, 1, 0.5, 0], hd: OO, j: { spine: [-0.14], head: [0.1], ...soft }, fl: { x: 0, f: -0.85, y: 0.36 } }, { n: 'crossfire', L: [-0.5, -0.02, 0.6, 1, -0.6, 0], R: [-0.5, 0.1, 0.56, 1, -0.6, 0], hd: OO, j: { spine: [0, 0.1, 0], head: [0.2], handL: [-0.6, 0, 0], handR: [-0.6, 0, 0], ...wide }, fl: { x: 0.82, f: -0.2, gnd: 1 } }, { n: 'flare', L: [0.8, 0.2, 0.4, 0.5, -1, 0], R: [0.8, 0.2, 0.4, 0.5, -1, 0], hd: CC, j: { spine: [-0.2], head: [-0.2], handL: [-0.8, 0, 0], handR: [-0.8, 0, 0], ...air }, fl: { x: 0, f: -0.9, y: 0.38 } }],
    hg: [{ n: 'emerald', L: [-0.46, 0.0, 0.5, 1, -0.4, 0], R: [-0.46, -0.28, 0.48, 1, -0.8, 0], hd: SS, j: { spine: [0.08, 0.2, 0], head: [0.1, -0.15, 0.08], handL: [0.3, 0, 0], handR: [-0.3, 0, 0], ...soft }, fl: { x: 0.75, f: -0.35, y: 0.4 } }, { n: 'barrier', L: [0.9, 0.3, 0.1, 0.3, -1, 0], R: [0.1, 0.25, 0.94, 0.5, -1, 0], hd: SS, j: { spine: [0, 0.4, 0], head: [0.05, -0.3, 0], ...low }, fl: { x: 0.85, f: -0.1, gnd: 1 } }, { n: 'coil', L: [-0.3, 0.5, 0.2, 1, 0.3, 0], R: [0.0, -0.5, 0.5, 1, -0.4, -0.2], hd: OO, j: { spine: [0.1, 0, -0.1], head: [0.05, 0, -0.16], hipL: [-1.5, 0, 0.1], kneeL: [1.8], hipR: [-0.4, 0, -0.05], kneeR: [0.7] }, fl: { x: 0.85, f: -0.35, y: 0.55, tz: -0.25 } }],
    sc: [{ n: 'present', R: [-0.36, 0.0, 0.44, 1, -0.8, 0], L: [-0.3, -0.55, -0.28, 1, -0.2, -0.4], hd: ['fist', 'grip'], j: { spine: [-0.06], head: [0.06] }, fl: { x: 0.82, f: -0.12, gnd: 1 } }, { n: 'fleche', R: [0.02, 0.08, 0.99, 0.4, -1, 0], L: [0.5, 0.5, -0.6, 0, -1, 0], hd: ['open', 'grip'], j: { spine: [0.14, 0.55, 0], head: [-0.06, -0.5, 0], hipR: [-1.05, 0, -0.1], kneeR: [1.05], hipL: [0.6, 0, 0.2], kneeL: [0.12] }, fl: { x: 0.85, f: -0.05, gnd: 1 } }, { n: 'fence', R: [0.42, 0.62, 0.3, 1, 0.1, -0.3], L: [-0.1, -0.1, 0.8, 1, -0.6, 0], hd: ['open', 'grip'], j: { spine: [0.02, -0.4, 0], head: [0.04, 0.35, 0], ...wide }, fl: { x: 0.85, f: -0.1, gnd: 1 } }],
    ks: [{ n: 'smooch', R: [-0.3, 0.34, 0.46, 0.7, -1, 0.1], L: HIP, hd: ['open', 'open'], j: { hips: [0, 0, 0.12], spine: [-0.04, 0.2, -0.16], head: [0.06, -0.12, 0.14], hipR: [-0.35, 0, 0.06], kneeR: [0.75], footR: [0.5] }, fl: { x: 0.78, f: -0.2, gnd: 1 } }, { n: 'sticker', R: [0.16, 0.2, 0.92, 0.6, -1, 0], L: [-0.16, 0.62, -0.06, 1, 0.4, 0], hd: ['open', 'splay'], j: { hips: [0, 0, -0.1], spine: [-0.06, 0.3, 0.14], head: [0.02, -0.25, -0.1], handR: [-1.0, 0, 0], hipL: [-0.8, 0, 0.05], kneeL: [1.6], footL: [0.5] }, fl: { x: 0.75, f: -0.35, y: 0.32 } }],
    sf: [{ n: 'farewell', R: [0.36, 0.6, 0.34, 1, -0.6, 0], L: HIP, hd: ['fist', 'open'], j: { hips: [0, 0, 0.06], spine: [-0.04, -0.2, -0.06], head: [0.06, 0.15, 0.08], handR: [-0.2, 0, 0.2], hipR: [-0.15], kneeR: [0.3] }, fl: { x: 0.82, f: -0.15, gnd: 1 } }, { n: 'ari', ...punch }, { n: 'zipper', R: [-0.4, -0.2, 0.4, 1, -0.5, 0], L: [-0.4, 0.14, 0.42, 1, -0.4, 0], hd: ['grip', 'grip'], j: { spine: [0.02, 0.25, 0], head: [0.2, -0.2, 0], ...soft }, fl: { x: 0.6, f: -0.5, y: 0.42 } }],
    wou: [{ n: 'cane', L: [-0.36, -0.5, 0.42, 1, -0.2, -0.3], R: [-0.4, -0.46, 0.42, 1, -0.2, -0.3], cr: 0, j: { spine: [0.02], head: [0.1] }, fl: { x: 0.8, f: -0.2, gnd: 1 } }, { n: 'brim', L: [-0.2, 0.66, 0.24, 1, 0.1, 0.3], R: [0.22, -0.8, 0.3, 1, 0, -0.6], cr: 0.1, j: { spine: [0.06, 0.2, 0], head: [0.26, -0.1, 0.08], hipR: [-0.1], kneeR: [0.18] }, fl: { x: 0.82, f: -0.15, gnd: 1 } }, { n: 'verdict', R: [0.1, 0.02, 0.98, 0.5, -1, 0], L: [-0.36, -0.5, -0.24, 1, -0.2, -0.4], cr: -0.1, j: { spine: [0, 0.35, 0], head: [0.1, -0.3, 0] }, fl: { x: 0.35, f: -0.75, y: 0.5 } }],
    kc: [{ n: 'crimson', L: [-0.56, 0.1, 0.5, 1, -0.6, 0], R: [-0.56, 0.22, 0.46, 1, -0.6, 0], j: { spine: [-0.1, 0.1, 0], head: [0.24], handL: [-0.4, 0, 0], handR: [-0.4, 0, 0], ...soft }, fl: { x: 0, f: -0.8, y: 0.36 } }, { n: 'epitaph', R: [-0.3, 0.56, 0.3, 1, -0.2, 0.3], L: [0.3, -0.72, 0.12, 1, 0, -0.6], j: { spine: [-0.02, 0.2, 0], head: [0.2, -0.1, 0.06], ...soft }, fl: { x: 0.72, f: -0.35, y: 0.35 } }, { n: 'chop', R: [0.34, 0.8, 0.1, 1, 0, -0.4], L: [0.1, -0.2, 0.75, 1, -0.6, 0], j: { spine: [-0.04, -0.35, 0], head: [0.1, 0.3, 0], ...wide }, fl: { x: 0.85, f: -0.1, gnd: 1 } }],
    rhc: [{ n: 'voltage', R: [0.06, 0.3, 0.9, 0.6, -1, 0], L: [0.4, -0.55, -0.2, 1, 0, -0.6], j: { spine: [0.35, 0.35, 0], head: [-0.25, -0.3, 0.06], hipL: [-0.9, 0, 0.2], kneeL: [1.2], hipR: [-0.1, 0, -0.2], kneeR: [0.8] }, fl: { x: 0.85, f: -0.15, gnd: 1 } }, { n: 'riff', L: [0.5, 0.12, 0.55, 0.6, -1, 0], R: [-0.3, -0.42, 0.36, 1, -0.2, -0.4], j: { spine: [-0.24, -0.15, 0], head: [-0.3, 0.2, 0.1], hipL: [-0.5, 0, 0.26], kneeL: [0.8], hipR: [-0.1, 0, -0.28], kneeR: [0.6] }, fl: { x: 0.9, f: -0.12, gnd: 1 } }, { n: 'surge', L: [0.5, 0.8, 0.1, 1, 0, 0], R: [0.5, 0.8, 0.1, 1, 0, 0], j: { spine: [-0.26], head: [-0.35], hipL: [-0.4, 0, 0.18], kneeL: [0.7], hipR: [0.05, 0, -0.16], kneeR: [0.4] }, fl: { x: 0, f: -0.88, y: 0.36 } }],
    /* the horseman keeps his horse: only he moves, and it holds the stride it's in */
    mih: [{ n: 'rear', base: 3, T: 0.04, R: [0.1, 0.97, 0.1, 1, 0, 0], L: [-0.05, -0.3, 0.6, 1, -0.4, 0], hd: ['grip', 'point'], j: { spine: [-0.12, 0.15, 0], head: [-0.05] }, fl: { x: 1.0, f: -0.55, y: -0.3, yaw: 0.25 } }, { n: 'gallop', base: 2, T: 0.3, R: [0.12, 0.1, 0.98, 0.5, -1, 0], L: [-0.05, -0.35, 0.58, 1, -0.4, 0], hd: ['grip', 'point'], j: { spine: [0.3, 0.3, 0], head: [-0.2, -0.25, 0] }, fl: { x: 0.55, f: -0.9, y: 0.25, yaw: 0.2 } }, { n: 'heaven', base: 6, T: 0.4, L: [0.75, 0.6, 0.0, 0.3, -1, 0], R: [0.75, 0.6, 0.0, 0.3, -1, 0], hd: SS, j: { spine: [-0.2], head: [-0.3] }, fl: { x: 0, f: -1.15, y: 0.2 } }, { n: 'watch', base: 0, T: 0.2, L: [-0.05, -0.35, 0.55, 1, -0.4, 0], R: BROW, hd: ['grip', 'open'], j: { spine: [0.05, 0.2, 0], head: [0.1, 0.3, 0] }, fl: { x: 1.15, f: -0.3, y: 0, yaw: 0.5, flat: 1 } }],
    /* it has no legs: it stands on its hands, or rears up off them */
    gd: [{ n: 'planted', base: 0, T: 0.5, j: { spine: [0.5], head: [-0.6, 0.2, 0.1] }, fl: { x: 1.05, f: -0.25, yaw: 0.2, flat: 1 } }, { n: 'wail', base: 6, T: 0.5, hd: SS, j: { spine: [-0.3], head: [-0.55] }, fl: { x: 0.95, f: -0.55, flat: 1 } }, { n: 'grasp', base: 4, T: 0.5, R: [0.1, 0.1, 0.96, 0.6, -0.6, 0], hd: ['open', 'claw'], j: { spine: [0.3, 0.4, 0], head: [-0.3, -0.3, 0] }, fl: { x: 0.95, f: -0.35, flat: 1 } }, { n: 'mourn', base: 4, T: 0.5, L: [-0.3, 0.44, 0.34, 1, -0.4, 0.3], R: [-0.3, 0.44, 0.34, 1, -0.4, 0.3], hd: CC, j: { spine: [0.25], head: [0.15] }, fl: { x: 0, f: -1.1, y: 0.6 } }]
  };
  SIG.sptw = [SIG.sp[0], SIG.sp[1], { ...SIG.tw[1], n: 'stop' }];

  /* ---- and the ones without a human body: f sets every joint ---- */
  const FREE = {
    walker: [
      { n: 'canopy', fl: { x: 0, f: -0.9, y: 0.5, flat: 1 }, f: (q, m, t) => q.nr(m, t, { b: [0.12, 0, 0], h: [0.3, 0, 0], pl: 1.2, L: [0.1, 0, 0.16], R: [0.1, 0, 0.16], k: 0.9 }) },
      { n: 'scythe', fl: { x: 1.1, f: -0.35, y: 0, flat: 1, yaw: 0.15 }, f: (q, m, t) => q.nr(m, t, { b: [0.05, 0.3, 0], h: [0.1, -0.2, 0.1], pl: 1.05, L: [-2.5, 0, 0.35], R: [0, 0, 0.12], k: 0.2 }) },
      { n: 'spider', fl: { x: 1.15, f: 0.0, y: 0, flat: 1 }, f: (q, m, t) => q.nr(m, t, { y: 1.06, b: [0.36, 0, 0], h: [-0.45, 0, 0.12], pl: 1.4, L: [-0.36, 0.2, 0.86], R: [-0.36, 0.2, 0.86], k: 1.3 }) },
      { n: 'crossed', fl: { x: 0, f: -1.0, y: 0.62, flat: 1 }, f: (q, m, t) => q.nr(m, t, { b: [0.05, 0, 0], h: [0.28, 0, 0], pl: 1.1, L: [-0.42, 0, -0.42], R: [-0.3, 0, -0.42], k: 1.1 }) },
      { n: 'bloom', fl: { x: 0, f: -1.0, y: 0.72, flat: 1 }, f: (q, m, t) => q.nr(m, t, { b: [-0.3, 0, 0], h: [-0.2, 0, 0], pl: 1.5, L: [-0.2, 0, 1.15], R: [-0.2, 0, 1.15], k: 0.7 }) }
    ],
    matte: [
      { n: 'hat', fl: { at: 'head', y: 0.0 }, f: (q, m, t) => q.matte(m, t, { sp: 0.08, hd: [-0.05, 0, 0.12], aL: [-0.2, 2.4, -0.1], aR: [-0.2, 2.4, -0.1], lL: [-0.1, 0.12, 0, 0.12], lR: [-0.1, 0.12, 0, 0.12] }) },
      { n: 'perch', fl: { at: 'shL', y: 0.02 }, f: (q, m, t) => q.matte(m, t, { hip: 0.2, sp: 0.55, hd: [-0.5, -0.35, 0.2], aL: [-0.9, 0.2, -0.5], aR: [-0.9, 0.2, -0.5], lL: [-1.2, 1.75, -0.5, 0.25], lR: [-1.2, 1.75, -0.5, 0.25] }) },
      { n: 'stork', fl: { x: 0.72, f: 0.3, y: 0, flat: 1 }, f: (q, m, t) => q.matte(m, t, { sp: 0.1, hd: [-0.12, 0.2, -0.16], aL: [-0.3, 2.0, -0.5], aR: [-0.3, 2.0, -0.5], lL: [-1.35, 1.7, 0.3, 0.1], lR: [-0.08, 0.1, 0, 0.02] }) },
      { n: 'surf', fl: { x: 0.8, f: -0.05, y: 0.75, yaw: -0.8, tz: -0.12 }, f: (q, m, t, dt) => q.matte(m, t, { hip: 0.22, sp: 0.45, hd: [-0.4, 0.7, 0.1], aL: [-0.3, 1.5, -0.1], aR: [-0.5, 1.2, -0.3], lL: [-1.0, 1.3, -0.3, 0.42], lR: [-0.9, 1.3, -0.4, 0.42], drone: dt }) },
      { n: 'bossy', fl: { x: 0.62, f: 0.45, y: 0, flat: 1 }, f: (q, m, t) => q.matte(m, t, { sp: -0.05, hd: [0.0, 0, 0], aL: [-1.45, 0.1, -0.05], aR: [-0.1, 0.9, -1.7], lL: [-0.35, 0.45, -0.1, 0.16], lR: [0.2, 0.1, -0.1, 0.16] }) }
    ],
    ops: [
      { n: 'totem', own: (q, m, S, h, pos, yaw) => q.ops(m, S, yaw, (i, o) => ({ p: q.at(pos, yaw, 0.72, 0.1, i * 0.375), a: i % 2 ? [-0.2, 1.4, 0] : [-0.2, 1.4, 0], y: (i % 2 ? 0.35 : -0.35) })) },
      { n: 'parade', own: (q, m, S, h, pos, yaw) => q.ops(m, S, yaw, (i, o) => ({ p: q.at(pos, yaw, (i - 1.5) * 0.46, 0.72 - Math.abs(i - 1.5) * 0.12, 0), a: i % 2 ? [-2.9, 0.15, 0] : [-0.1, 0.1, 0], b: i % 2 ? [-0.2, 0.2, 0.1] : [-2.7, 0.35, -1.6], y: -(i - 1.5) * 0.12 })) },
      { n: 'crew', own: (q, m, S, h, pos, yaw) => q.ops(m, S, yaw, (i, o) => i < 2 ? { p: q.joint(h, i ? 'shL' : 'shR').add(V3(0, 0.07, 0)), a: [-2.9, 0.3, 0], y: i ? 0.25 : -0.25 } : { p: q.at(pos, yaw, i === 2 ? 0.62 : -0.62, 0.35, 0), a: [-1.5, 0.1, 0], b: [-2.6, 0.2, 0], y: i === 2 ? 0.35 : -0.35 }) },
      { n: 'pyramid', own: (q, m, S, h, pos, yaw) => q.ops(m, S, yaw, (i, o) => i < 3 ? { p: q.at(pos, yaw, 0.6 + i * 0.36, 0.15, 0), a: i === 1 ? [-2.9, 0.12, 0] : [-0.4, 1.0, 0] } : { p: q.at(pos, yaw, 0.96, 0.15, 0.39), a: [-2.8, 0.6, 0] }) }
    ],
    vc: [
      { n: 'halo', fl: { x: 0, f: -0.85, y: 0.35 }, f: (q, m, t) => q.vc(m, t, { h: [0.14, 0, 0.06], g: (i, A, n) => { const u = i / (n - 1) * 2 - 1, a = u * 1.75, r = 1.35 + (i % 3) * 0.22; return [Math.sin(a) * r, 0.95 + Math.cos(a) * r * 0.95, -0.25 + (i % 2) * 0.16, 0.5]; } }) },
      { n: 'embrace', fl: { x: 0, f: -0.95, y: 0.2 }, f: (q, m, t) => q.vc(m, t, { h: [0.3, 0, 0], g: (i, A, n) => { const s = i % 2 ? 1 : -1, k = Math.floor(i / 2) / Math.max(1, n / 2 - 1); return [s * lerp(0.42, 0.75, (k * 2.3) % 1), lerp(1.5, 0.1, k), lerp(0.95, 1.5, 1 - Math.abs(k - 0.5)), 0.35]; } }) },
      { n: 'stilts', fl: { x: 0.95, f: -0.35, y: 0.55 }, f: (q, m, t, dt, S) => q.vc(m, t, { h: [0.2, -0.2, -0.1], g: (i, A, n) => { const a = A.a, r = 0.75 + (i % 2) * 0.3; return [Math.sin(a) * r, -0.72, Math.cos(a) * r, 0.62]; } }) },
      { n: 'grasp', fl: { x: 0.25, f: -0.9, y: 0.4 }, f: (q, m, t) => q.vc(m, t, { h: [0.1, 0, 0.12], g: (i, A, n) => { const a = i * 2.4, r = 0.16 + 0.09 * i; return [Math.sin(a) * r * 0.8, 0.95 + Math.cos(a) * r * 0.6, 1.25 + (i % 3) * 0.22, 0.2]; } }) }
    ],
    pj: [
      { n: 'juggle', fl: { x: 0.72, f: 0.05, y: 1.0 }, f: (q, m, t) => q.pj(m, t, { b: [0, 0, 0], a: [-2.4, 0.5, -0.2], g: i => { const a = (i - 1.5) * 0.62; return [Math.sin(a) * 0.4, 0.06 + Math.cos(a) * 0.4, 0.02]; }, c: [-0.3, 1.6, -0.4] }) },
      { n: 'ladder', fl: { x: 0.75, f: 0.0, y: 0.62 }, f: (q, m, t) => q.pj(m, t, { b: [0, 0, 0], a: [-0.2, 1.5, -0.3], g: i => [(i % 2 ? 0.035 : -0.035), 0.24 + i * 0.185, 0], c: [-2.5, 0.5, -0.2] }) },
      { n: 'guard', fl: { at: 'head', y: 0.2 }, f: (q, m, t) => q.pj(m, t, { b: [0, 0, 0], a: [-0.3, 1.5, -0.6], g: i => { const s = i % 2 ? 1 : -1, k = i >> 1; return [s * (0.3 + k * 0.24), -0.06 - k * 0.22, 0.08]; }, c: [-0.2, 1.3, -0.5] }) }
    ],
    d13: [
      { n: 'reaper', fl: { x: 0.12, f: -0.8, y: 0.12 }, act: 0, f: (q, m, t, dt, S) => q.d13(m, t, S, { R: [-1.0, 0.1, -0.5], Re: [-0.75, 0, 0], s: [1.35, 0, -1.25], L: [-0.9, 0, 0.45], Le: [-0.7, 0, 0], H: [0.22, 0.1, 0.12] }) },
      { n: 'windup', fl: { x: 0.95, f: -0.4, y: 0.02 }, f: (q, m, t, dt, S) => q.d13(m, t, S, { R: [-2.75, 0, -0.2], Re: [-0.3, 0, 0], s: [2.5, 1.57, 0], L: [-2.4, 0, 0.1], Le: [-0.7, 0, 0], H: [-0.15, 0, 0.1], b: [-0.18, 0, 0] }) },
      { n: 'jester', fl: { x: 0.95, f: -0.3, y: 0.05 }, f: (q, m, t, dt, S) => q.d13(m, t, S, { R: [-0.5, 0, -1.35], Re: [-0.5, 0, 0], s: [1.5, 0, -0.2], L: [-0.5, 0, 1.35], Le: [-0.9, 0, 0], H: [-0.3, 0, 0.3], b: [0, 0, -0.16] }) },
      { n: 'bow', fl: { x: 0.95, f: -0.2, y: 0.12 }, f: (q, m, t, dt, S) => q.d13(m, t, S, { R: [0.5, 0, -0.9], Re: [-0.3, 0, 0], s: [1.2, 0, -0.5], L: [-0.75, 0, -0.5], Le: [-1.2, 0, 0], H: [0.1, 0, 0.15], b: [0.5, 0, 0] }) }
    ],
    as: [
      { n: 'bank', fl: { x: 0.8, f: -0.15, y: 1.25, yaw: 0.6 }, f: (q, m) => q.set(m.tilt, [0.06, 0, 0.62]) },
      { n: 'dive', fl: { x: -0.15, f: -0.55, y: 1.95, yaw: 0.12 }, f: (q, m) => q.set(m.tilt, [0.5, 0, -0.14]) },
      { n: 'roll', fl: { x: 0.2, f: -0.25, y: 2.05, yaw: 0.9 }, f: (q, m) => q.set(m.tilt, [0.1, 0, 2.5]) },
      { n: 'climb', fl: { x: 0.95, f: -0.2, y: 0.85, yaw: -0.5 }, f: (q, m) => q.set(m.tilt, [-0.75, 0, 0.2]) }
    ],
    ct: [{ n: 'whisper', ride: { lean: 0.85 } }, { n: 'blindfold', ride: { lean: 0.2, up: 0.6, act: 'dogs' } }, { n: 'overhead', ride: { face: 1 } }, { n: 'stowaway', ride: { lean: -0.8, up: 0.5 } }],
    sxp: [
      { n: 'perches', own: (q, m, S, h, pos, yaw, dt) => q.sxp(m, S, yaw, dt, i => { const p = q.joint(h, ['head', 'shL', 'shR', 'elL', 'elR', 'handR'][i]); p.y += i === 0 ? h.headR * 2.1 : i < 3 ? 0.07 : 0.05; return [p, ['cheer', 'sit', 'sit', 'stand', 'argue', 'cheer'][i], 0]; }) },
      { n: 'arc', own: (q, m, S, h, pos, yaw, dt) => q.sxp(m, S, yaw, dt, i => { const a = (i - 2.5) * 0.42, hd = q.joint(h, 'head'); return [hd.add(q.dir(yaw, Math.sin(a) * 0.62, 0.05, 0.02 + Math.cos(a) * 0.5)), i % 2 ? 'cheer' : 'kick', a * 0.5]; }) },
      { n: 'squad', own: (q, m, S, h, pos, yaw, dt) => q.sxp(m, S, yaw, dt, i => [q.joint(h, 'chest').add(q.dir(yaw, i < 3 ? 0.42 + i * 0.17 : 0.5 + (i - 3) * 0.17, 0.12, i < 3 ? 0.12 : 0.34)), ['stand', 'argue', 'sit', 'cheer', 'cheer', 'cower'][i], -0.3]) }
    ],
    sm: [{ n: 'roar', sm: ['roar', 0.5] }, { n: 'pounce', sm: ['pounce', 0.16] }, { n: 'snap', sm: ['bite', 0.34] }, { n: 'scent', sm: ['sniff', 0.5] }]
  };
  const WORN = { body: 1, hand: 1, hpv: 1, mdm: 1, wa: 1, sfy: 1, d13x: 1 }, ONLY = { mih: 1, gd: 1 };
  const CALM = ['loom', 'sight', 'shelter', 'hold', 'crown', 'prayer', 'baton', 'strings', 'salute', 'mask', 'idol', 'herald', 'tower', 'curtsy', 'echo', 'backs', 'hush', 'cuffs'];
  /* poses that answer yours */
  const PAIR = {
    point: ['sight', 'echo', 'herald', 'pistol', 'bar'], arch: ['bridge', 'mirror', 'mask', 'vee'], knee: ['echo', 'crane', 'palm', 'uppercut'], cross: ['xguard', 'echo', 'xpoint', 'backs'], hair: ['coif', 'mirror', 'recline', 'prop'], kick: ['divekick', 'echo', 'crane'], eye: ['mask', 'lens', 'echo'], crane: ['wings', 'echo', 'idol', 'crane'],
    sky: ['uppercut', 'echo', 'herald', 'vee'], lunge: ['sight', 'reach', 'echo', 'bar', 'palm'], zip: ['echo', 'xguard', 'cuffs'], stretch: ['shoulder', 'mirror', 'glyph'], wring: ['recline', 'echo', 'claws'], claw: ['claws', 'mask', 'strings'], bow: ['curtsy', 'knight', 'mirror'], spin: ['baton', 'glyph', 'echo'], guns: ['pistol', 'xpoint', 'echo', 'drawn'],
    twist: ['drawn', 'echo', 'herald'], statue: ['mirror', 'prop', 'recline', 'lounge'], think: ['thinker', 'throne', 'lounge', 'echo'], vee: ['vee', 'wings', 'sky', 'echo'], squat: ['stalk', 'roar', 'claws', 'loom'], cuff: ['cuffs', 'mirror', 'hush'], fold: ['loom', 'backs', 'tower', 'mirror'], over: ['backs', 'glance', 'sight'], land: ['landing', 'knight', 'bar', 'sky']
  };
  for (const k in SIG) SIG[k] = SIG[k].map(d => JPIK.build(d));

  const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _Q = new THREE.Quaternion();
  Object.assign(JPB, {
    SIG, FREE, WORN, PAIR, CALM, ONLY, hist: [], e: 1, S: null,
    /* shared poses are 0 up, the bodiless ones 100 up, a Stand's own 200 up */
    spec(m, si) { if (!m || si < 0) return null; if (si >= 200) { const L = SIG[m.kind]; return L && L[si - 200] || null; } if (si >= 100) { const L = FREE[m.kind], k = si - 100; return L ? L[k] || null : !m.hum && JP_FLOAT[k] ? { fl: JP_FLOAT[k] } : null; } return m.hum ? JP_STAND[si] || null : null; },
    choose(S, m) {
      S.si = -1; S.smir = Math.random() < 0.5; S.sseed = (Math.random() * 1e9) | 0; if (!m || WORN[m.kind]) return; const H = this.hist, any = L => { const F = L.filter(x => !H.includes(m.kind + x)), A = F.length ? F : L; return A[Math.floor(Math.random() * A.length)]; };
      const own = (SIG[m.kind] || []).map((_, i) => 200 + i), free = (FREE[m.kind] || (m.hum ? [] : JP_FLOAT)).map((_, i) => 100 + i);
      if (!m.hum) S.si = any(free); else if (ONLY[m.kind]) S.si = any(own); else {
        const ok = d => m.kind !== 'wou' || CALM.includes(d.n), all = JP_STAND.map((d, i) => ok(d) ? i : -1).filter(i => i >= 0), P = PAIR[JP_POSES[S.pi] && JP_POSES[S.pi].n] || [], two = all.filter(i => P.includes(JP_STAND[i].n)), r = Math.random(); S.si = r < 0.36 && own.length ? any(own) : r < 0.72 && two.length ? any(two) : any(all);
      }
      H.push(m.kind + S.si); while (H.length > Math.min(8, Math.max(1, (m.hum && !ONLY[m.kind] ? 9 : free.length || own.length) - 1))) H.shift();
    },
    /* turn the choice into angles and a place to be */
    target(S, m) {
      const D = S.D = this.spec(m, S.si); S.SJ = null; S.cap = null; S.from = null; if (!D) return; const s = S.smir && !D.base ? -1 : 1, fl = D.fl || {}; let J = D.J;
      if (D.echo) J = S.J; else if (D.mirror) J = JPIK.mirror(S.J); else if (J && s < 0) J = JPIK.mirror(J);
      if (J) { S.SJ = jpVary(J, S.sseed); if (!fl.gnd && !D.base) for (const k of ['L', 'R']) if (!J['foot' + k]) S.SJ['foot' + k] = [k === 'L' ? 0.55 : 0.45, 0, 0]; if (m.kind === 'wou') for (const k of ['hipL', 'hipR', 'kneeL', 'kneeR']) if (S.SJ[k]) S.SJ[k] = S.SJ[k].map(v => v * 0.3); }
      const sx = S.smir ? -1 : 1; S.fl = Object.assign({}, fl, { x: (fl.x || 0) * sx, yaw: (fl.yaw || 0) * sx, tz: (fl.tz || 0) * sx });
      if (D.mirror) { S.fl.x = (S.turn > 0 ? 1 : -1) * Math.abs(fl.x); S.fl.yaw = -S.turn; } if (D.echo) S.fl.yaw = S.turn;
      const h = D.hd || null; S.hd = h ? (s < 0 ? [h[1], h[0]] : h) : ['open', 'open'];
    },
    grab(h) { const o = {}; for (const k in h.j) { const r = h.j[k].rotation; if (r.x || r.y || r.z) o[k] = [r.x, r.y, r.z]; } return o; },
    /* the Stand's body, held. Returns true if it took over from the Stand's usual pose */
    stand(m, S) {
      const D = S.D; if (!D) return false; const t = S.st, dt = clamp(t - (S._pt == null ? t : S._pt), 0, 0.1); S._pt = t; if (!m.hum) return true; const h = m.hum;
      if (!S.from) S.from = S.st >= 1 ? S.SJ : this.grab(h); const k = jpBack(clamp(t / 0.3, 0, 1));
      if (D.base != null) { const M = m.kind === 'mih' ? MIHM : GDM; M.pose(m, D.base, D.T, S.st < 0.05 || S.st === 1 ? 5 : dt); if (S.SJ) for (const j in S.SJ) if (h.j[j]) { const f = S.from[j] || [0, 0, 0], v = S.SJ[j]; h.j[j].rotation.set(lerp(f[0] || 0, v[0] || 0, k), lerp(f[1] || 0, v[1] || 0, k), lerp(f[2] || 0, v[2] || 0, k)); } }
      else { h.resetPose(); h.blend(S.from, S.SJ, k); h.breathe(t, 0.8); }
      if (m.hands && m.hands.L && m.hands.L.show) SBody.grip(m, S.hd[0], S.hd[1]);
      if (Array.isArray(m.sway)) for (const q of m.sway) { if (q.r0 == null) q.r0 = q.g.rotation[q.ax]; q.g.rotation[q.ax] = q.r0 + Math.sin(t * q.w + q.ph) * q.k; }
      if (m.kind === 'wou') WOM.after(m, dt, t, D.cr == null ? null : D.cr); else if (m.kind === 'rhc') RHM.tailGo(m, t, dt, 0);
      return true;
    },
    standSpot(fl, pos, yaw, t, out, hum) {
      const p = out.p, bob = Math.sin(t * 1.7) * 0.012; if (fl.at && hum) { this.joint(hum, fl.at, p); p.y += (fl.at === 'head' ? hum.headR * 2.02 : 0.05) + (fl.y || 0); } else this.at(pos, yaw, fl.x || 0, fl.f || 0, fl.gnd || fl.flat ? fl.y || 0 : 0.22 + (fl.y || 0) + bob, p);
      out.yaw = yaw + Math.PI + (fl.yaw || 0); out.tx = fl.tx || 0; out.tz = fl.tz || 0; return out;
    },
    at(pos, yaw, x, f, y, out) { return (out || V3()).copy(pos).add(this.dir(yaw, x, f, y, _d)); },
    dir(yaw, x, f, y, out) { const sn = Math.sin(yaw), cs = Math.cos(yaw); return (out || V3()).set(x * cs - f * sn, y, -x * sn - f * cs); },
    joint(h, n, out) { const j = h.j[n] || h.j.chest; return j.getWorldPosition(out || V3()); },
    set(o, r, p) { const C = this.S.cap || (this.S.cap = new Map()); let c = C.get(o); if (!c) C.set(o, c = { r: [o.rotation.x, o.rotation.y, o.rotation.z], p: o.position.clone() }); const k = this.e; if (r) o.rotation.set(lerp(c.r[0], r[0] || 0, k), lerp(c.r[1], r[1] || 0, k), lerp(c.r[2], r[2] || 0, k)); if (p) o.position.set(lerp(c.p.x, p[0], k), lerp(c.p.y, p[1], k), lerp(c.p.z, p[2], k)); },
    /* everything after the body: put the Stand in its place and, if it isn't a body, shape it */
    finish(m, S, hum, pos, yaw, dt, snap) {
      const D = S.D; if (!D) return; this.S = S; this.e = S.st >= 1 && snap ? 1 : jpBack(clamp(S.st / 0.3, 0, 1)); if (hum) hum.root.updateMatrixWorld(true); m.root.visible = true; if (m.root.scale.x < 0.99 && m.kind !== 'walker') m.root.scale.setScalar(1);
      if (D.ride) { CTM.ride(m, CTM.anchor(hum), {}, S.st, dt); return; } if (D.sm) { this.beast(m, S, hum, pos, yaw); return; } if (D.own) { D.own(this, m, S, hum, pos, yaw, dt); return; }
      this.standSpot(S.fl, pos, yaw, S.st, S.spot, hum); this.place(m, S.spot, snap, dt, S); if (D.f) D.f(this, m, S.st, dt, S);
      if (S.fl.gnd && m.hum) { const j = m.hum.j; m.root.updateMatrixWorld(true); let lo = Infinity; for (const [n, d] of [['footL', 0.085], ['footR', 0.085], ['kneeL', 0.07], ['kneeR', 0.07], ['handL', 0.06], ['handR', 0.06]]) if (j[n]) lo = Math.min(lo, j[n].getWorldPosition(_a).y - d); if (Number.isFinite(lo)) m.root.position.y += pos.y - lo; }
    },
    /* ---- shapes for each kind ---- */
    nr(m, t, o) {
      const b = Math.sin(t * 1.5) * 0.01; m.wk = 0; this.set(m.B, o.b, [0, (o.y || 1.55) + b, 0]); this.set(m.head, [o.h[0], o.h[1], o.h[2] || 0]);
      for (const L of m.legs) if (L.kind === 'blade') { const r = L.s > 0 ? o.L : o.R; L.g.visible = true; this.set(L.g, [r[0] - o.b[0], L.s * (r[1] || 0), L.s * r[2]]); } else { L.hip.visible = true; this.set(L.hip, [-o.k * 0.5 - o.b[0], 0, L.s * 0.12 * o.k]); this.set(L.knee, [o.k * 0.75, 0, 0]); }
      m.plumes.forEach(p => this.set(p.g, [p.rx - (o.pl - 1) * 0.5 + Math.sin(t * 1.2 + p.ph) * 0.02, p.g.rotation.y, p.rz * o.pl + Math.sin(t * 1.5 + p.ph) * 0.02]));
    },
    matte(m, t, o) {
      const j = m.j, b = Math.sin(t * 2.4) * 0.02; this.set(j.body, [0, 0, 0], [0, 0, 0]); this.set(j.hips, [0, 0, 0], [0, o.hip || 0.3, 0]); this.set(j.spine, [o.sp + b, 0, 0]); this.set(j.neck, [0, 0, 0]); this.set(j.head, [o.hd[0] - b, o.hd[1], o.hd[2]]); this.set(j.tail, [-0.15, b * 3, 0]); j.ears.forEach(e => this.set(e, [0, 0, 0.04]));
      for (const a of j.arms) { const v = a.s > 0 ? o.aL : o.aR; this.set(a.sh, [v[0], 0, a.s * (v[1] + b)]); this.set(a.el, [v[2], 0, 0]); } for (const g of j.legs) { const v = g.s > 0 ? o.lL : o.lR; this.set(g.hp, [v[0], 0, g.s * v[3]]); this.set(g.kn, [v[1], 0, 0]); this.set(g.ft, [v[2], 0, 0]); } m.drone.visible = !!o.drone; if (o.drone) for (const r of m.rotors) r.rotation.y += o.drone * 60;
    },
    ops(m, S, yaw, fn) {
      S2.opsWorld(m, true); m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); m.root.scale.setScalar(1);
      m.ops.forEach((o, i) => { const q = fn(i, o), w = Math.sin(S.st * 2 + i) * 0.04; o.g.visible = true; this.set(o.g, null, [q.p.x, q.p.y, q.p.z]); o.g.rotation.set(0, yaw + Math.PI + (q.y || 0), 0); this.set(o.head, [0, (q.y || 0) * -0.5, w]); this.set(o.body, [0, 0, 0]); for (const a of o.arms) { const v = a.s < 0 && q.b ? q.b : q.a; this.set(a.sh, [v[0] + w * 0.4, 0, a.s * v[1]]); this.set(a.el, [v[2], 0, 0]); } });
    },
    vc(m, t, o) {
      const B = m.body, n = m.arms.length, C = this.S.vc || (this.S.vc = m.arms.map(A => A.p3.clone())); this.set(B, [0, 0, 0], [0, Math.sin(t * 1.5) * 0.015, 0]); this.set(m.head, o.h);
      m.arms.forEach((A, i) => { const g = o.g(i, A, n), ox = Math.sin(A.a), oz = Math.cos(A.a), w = Math.sin(t * 1.3 + A.ph) * 0.025; A.p0.set(ox * 0.08, 0.8, oz * 0.08); A.p3.set(g[0] + w, g[1] + w * 0.6, g[2]).lerp(C[i], 1 - this.e); A.end.copy(A.p3); A.k = 1; _b.copy(A.p3).sub(A.p0); const L = _b.length(), r = Math.hypot(A.p3.x, A.p3.z) || 1; A.p1.copy(A.p0).add(_c.set(ox * 0.75, -0.5 * g[3], oz * 0.75).multiplyScalar(0.3 + L * 0.14)); A.p2.copy(A.p3).addScaledVector(_b, -0.34).add(_c.set(A.p3.x / r * 0.22, 0.2, A.p3.z / r * 0.12).multiplyScalar(g[3] * 2)); VCM.lay(A); });
    },
    pj(m, t, o) {
      const w = i => Math.sin(t * 2 + i * 1.7) * 0.012, arm = (c, v, i) => c.arms.forEach(A => { this.set(A.sh, [v[0], 0, A.s * v[1] + w(i) * 2]); this.set(A.el, [v[2], 0, 0]); }); this.set(m.big.g, [0, 0, 0], [o.b[0], o.b[1] + w(0), o.b[2]]); arm(m.big, o.a, 0); m.small.forEach((c, i) => { const p = o.g(i); this.set(c.g, [0, 0, 0], [p[0], p[1] + w(i + 1), p[2]]); arm(c, o.c, i + 1); });
    },
    d13(m, t, S, o) { const b = Math.sin(t * 1.3) * 0.015, A = m.arms; this.set(m.B, o.b || [0, 0, 0], [0, b, 0]); this.set(A.R.sh, o.R); this.set(A.R.el, o.Re); this.set(A.L.sh, o.L); this.set(A.L.el, o.Le); this.set(m.scy, o.s); this.set(m.H, o.H); },
    sxp(m, S, yaw, dt, fn) {
      m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); m.root.scale.setScalar(1); m.big.visible = false; m.P.forEach((o, i) => { const [p, po, y] = fn(i); o.g.visible = true; o.g.scale.setScalar(0.125); this.set(o.g, null, [p.x, p.y, p.z]); o.g.rotation.set(0, yaw + Math.PI + (y || 0), 0); SXPM.pose(o, po, dt); });
    },
    /* when you're the dinosaur it does the posing */
    beast(D, S, hum, pos, yaw) { const [n, u] = S.D.sm, d = SM_ACT[n] || 1, k = smooth(clamp(S.st / 0.35, 0, 1)), a0 = D.act; D.root.position.copy(pos); D.root.rotation.set(0, yaw + Math.PI + (S.smir ? 0.45 : -0.45), 0); D.act = { n, t: d * u * k, dur: d }; D.t += 1 / 120; SMM.pose(D, 0, { look: 0.1 }); D.act = a0; if (hum) hum.j.hips.visible = false; },
    /* ---- the ones you wear, on the body everybody sees ---- */
    dress(b, t, dt) {
      const on = StandCtl.summoned && StandCtl.model, m = on ? StandCtl.model : null, kd = m ? m.kind : '', W = this.W || (this.W = {}), h = b;
      if (W.m && (W.m !== m || W.b !== b)) this.undress(); if (!m) return; W.m = m; W.b = b;
      if (kd === 'hpv') { h.root.updateMatrixWorld(true); m.worn = true; if (m.arm) m.arm.visible = false; m.disp.rotation.set(0, 0, 0); m.root.visible = true; m.root.scale.setScalar(1); h.j.elR.getWorldPosition(m.root.position); m.root.quaternion.copy(h.j.elR.getWorldQuaternion(_Q)); if (m.flow) m.flow(t); }
      else if (kd === 'body') { const o = hustleOverlay(h); o.k = damp(o.k, 1, 9, dt); o.apply(t); W.o = o; }
      else if (kd === 'hand') { const key = StandCtl.skin || ''; if (!W.kn || W.key !== key) { const M = standMats('bigmouth', StandCtl.skin); W.kn = makeKnife(SF.knifeCols(M, !!StandCtl.skin)); W.key = key; } if (!W.kn.g.parent) SF.knifeToHand(W.kn, h); W.kn.g.visible = true; }
      else if (kd === 'mdm' && m.wear) { m.wear(h); m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); m.root.scale.setScalar(1); m.root.visible = m.armL.visible = m.armR.visible = true; }
      else if (kd === 'wa') { if (!W.suit) W.suit = WAM.wear(h, 'wa', StandCtl.skin || null); if (W.suit) h.root.position.y += W.suit.lift || 0; }
      else if (kd === 'sm') h.j.hips.visible = false;
    },
    undress() {
      const W = this.W; if (!W || !W.m) return; const m = W.m, b = W.b; if (W.o) { W.o.k = 0; W.o.apply(0); W.o = null; } if (W.kn && W.kn.g.parent) W.kn.g.parent.remove(W.kn.g); if (W.suit) { if (W.suit.off) W.suit.off(); W.suit = null; } if (m.kind === 'mdm' && m.wear) { if (m.root.parent && m.root.parent !== R.scene) { m.root.parent.remove(m.root); if (StandCtl.model === m) R.scene.add(m.root); } for (const a of [m.armL, m.armR]) if (a && a.parent) a.parent.remove(a); } if (m.kind === 'hpv') m.root.visible = false; if (b) b.j.hips.visible = true; W.m = W.b = null;
    }
  });
  if (typeof CTM !== 'undefined') { const r0 = CTM.ride; CTM.ride = function (m, A, o, t, dt) { const S = m && m._pz, D = S && S.D; return r0.call(this, m, A, D && D.ride ? Object.assign({ grow: 1 }, D.ride) : o, t, dt); }; }
  /* other people's poses, after everything else has had its say about where their Stand is */
  const ru = RemotePlayer.prototype.update; let warned = false;
  RemotePlayer.prototype.update = function (dt) {
    const r = ru.apply(this, arguments), S = this._jp; this._jpM = this.stand && this.root.visible ? this.stand : null; if (!S || !S.J) return r;
    try {
      const m = this.stand, h = this.hum; JPB.body(h, S.J, S.prev, S.t, S.turn, this.pos, S.yaw); if (this._waS) h.root.position.y += this._waS.lift || 0; if (this.gun && this.gun.group) this.gun.group.visible = false;
      if (m && m.kind === 'hpv' && m.root.visible) { h.j.elR.getWorldPosition(m.root.position); m.root.quaternion.copy(h.j.elR.getWorldQuaternion(_Q)); }
      if (m && S.model === m && S.D && this.root.visible) { JPB.finish(m, S, h, this.pos, S.yaw, dt, S.snap); S.snap = false; }
    } catch (e) { if (!warned) { warned = true; console.warn('pose', e); } } return r;
  };
}

/* ---------------------------------------------------------------------
   Kept ready. A sculpted Stand takes a moment to build, so one that has
   been put away is tidied up and waits for the next time it's called,
   instead of being built again. Your own is built while it's equipped.
   --------------------------------------------------------------------- */
{
  const OK = new Set(['sp', 'tw', 'kq', 'hand', 'ws', 'sptw', 'cmoon', 'mih', 'gd', 'vc', 'mr', 'hg', 'sc', 'pj', 'ks', 'd13', 'sf', 'as', 'nr', 'matte']), SNAP = new WeakMap(), POOL = new Map(), KEEP = 2, KINDS = 6;
  const plain = v => v == null || typeof v !== 'object' && typeof v !== 'function', MATS = ['opacity', 'transparent', 'visible', 'depthWrite', 'depthTest', 'side', 'emissiveIntensity', 'metalness', 'roughness', 'wireframe'];
  /* how it was when it was new */
  const take = (m, key) => {
    const O = [], M = new Map(), P = {};
    m.root.traverse(o => { O.push({ o, kids: o.children.slice(), p: o.position.clone(), q: o.quaternion.clone(), ro: o.rotation.order, s: o.scale.clone(), v: o.visible, fc: o.frustumCulled, cs: o.castShadow, rs: o.receiveShadow, n: o.renderOrder, mat: o.material }); for (const x of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) if (!M.has(x)) { const r = {}; for (const k of MATS) if (k in x) r[k] = x[k]; if (x.color) r.color = x.color.getHex(); if (x.emissive) r.emissive = x.emissive.getHex(); M.set(x, r); } });
    for (const k of Object.keys(m)) { const d = Object.getOwnPropertyDescriptor(m, k); if (d && 'value' in d && d.writable) P[k] = d.value; } const H = {}; if (m.hands) for (const K of ['L', 'R']) if (m.hands[K]) H[K] = m.hands[K].now; SNAP.set(m, { key, O, M, P, H });
  };
  const tidy = m => {
    const S = SNAP.get(m);
    // parts put back where they belong; anything made or stuck on since then stays on, out of sight, until something shows it
    for (const x of S.O) { const o = x.o, more = o.children.filter(c => !x.kids.includes(c)); for (const c of more) c.visible = false; for (const c of x.kids) if (c.parent !== o) { if (c.parent) { const i = c.parent.children.indexOf(c); if (i >= 0) c.parent.children.splice(i, 1); } c.parent = o; } o.children = x.kids.concat(more.filter(c => c.parent === o)); }
    for (const x of S.O) { const o = x.o; o.rotation.order = x.ro; o.position.copy(x.p); o.quaternion.copy(x.q); o.scale.copy(x.s); o.visible = x.v; o.frustumCulled = x.fc; o.castShadow = x.cs; o.receiveShadow = x.rs; o.renderOrder = x.n; if (x.mat) o.material = x.mat; }
    for (const [x, r] of S.M) for (const k in r) { if (k === 'color' || k === 'emissive') x[k].setHex(r[k]); else if (x[k] !== r[k]) { x[k] = r[k]; if (k === 'transparent' || k === 'side') x.needsUpdate = true; } }
    for (const k of Object.keys(m)) if (!(k in S.P)) { const d = Object.getOwnPropertyDescriptor(m, k); if (d && d.configurable && 'value' in d) delete m[k]; } for (const k in S.P) if (m[k] !== S.P[k]) m[k] = S.P[k];
    const H = m.hands; if (H) for (const K of ['L', 'R']) if (H[K] && H[K].made) { for (const n in H[K].made) H[K].made[n].visible = false; H[K].now = null; if (S.H[K]) H[K].show(S.H[K]); }
    return m;
  };
  const give = m => { const S = m && SNAP.get(m); if (!S) return; let L = POOL.get(S.key); if (L) POOL.delete(S.key); else L = []; POOL.set(S.key, L); if (!L.includes(m)) L.push(m); while (L.length > KEEP) L.shift(); while (POOL.size > KINDS) POOL.delete(POOL.keys().next().value); };
  const mk0 = makeStand; let born = null;
  makeStand = function (id, skin) {
    if (!OK.has(id)) return mk0.apply(this, arguments); const key = id + '|' + (skin || ''), L = POOL.get(key);
    if (L) for (let i = L.length - 1; i >= 0; i--) { const m = L[i], r = m.root; if (r.parent) { const k = r.parent === R.scene ? FX.list.findIndex(e => e.obj === r) : -1; if (k < 0) continue; FX.list.splice(k, 1); r.parent.remove(r); } L.splice(i, 1); try { return tidy(m); } catch (e) { console.warn('ready', e); } }
    const m = mk0.apply(this, arguments); try { take(m, key); } catch (e) { SNAP.delete(m); } if (born) born.push(m); return m;
  };
  const ds0 = StandCtl.desummon; StandCtl.desummon = function () { const m = this.model, r = ds0.apply(this, arguments); if (m && this.model !== m) give(m); return r; };
  const cm0 = StandCtl.clearModel; StandCtl.clearModel = function () { const m = this.model, r = cm0.apply(this, arguments); if (m && this.model !== m) give(m); return r; };
  const sy0 = RemotePlayer.prototype.sync; RemotePlayer.prototype.sync = function () { const m = this.stand, r = sy0.apply(this, arguments); if (m && this.stand !== m) give(m); return r; };
  const di0 = RemotePlayer.prototype.dispose; RemotePlayer.prototype.dispose = function () { const m = this.stand, r = di0.apply(this, arguments); if (m && !m.root.parent) give(m); return r; };
  const ws0 = Perf.warmStand; Perf.warmStand = function (id) {
    born = []; try { return ws0.apply(this, arguments); } finally { const B = born; born = null; for (const m of B) { if (m.root.parent) m.root.parent.remove(m.root); give(m); } if (id === StandCtl.id && StandCtl.skin && OK.has(id) && !(POOL.get(id + '|' + StandCtl.skin) || []).length && !StandCtl.model) try { give(makeStand(id, StandCtl.skin)); } catch (e) { } }
  };
  SBody.ready = { POOL, give, tidy, SNAP };
}

/* ---------------------------------------------------------------------
   The turning picture in the menus, and the one you get with an arrow:
   there too it strikes its own poses, one after another, and whatever
   its size and shape it fills the frame.
   --------------------------------------------------------------------- */
{
  const bx = new THREE.Box3(), b1 = new THREE.Box3(), inv = new THREE.Matrix4(), mm = new THREE.Matrix4(), BLANK = {}, FREEP = new Set(['walker', 'matte', 'vc', 'pj', 'd13', 'as', 'ec1']);
  const measure = (H, root) => {
    H.updateMatrixWorld(true); inv.copy(H.matrixWorld).invert(); bx.makeEmpty();
    const go = o => { if (!o.visible) return; if (o.isMesh && o.geometry && !(o.material && o.material.opacity < 0.2)) { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingBox.isEmpty()) bx.union(b1.copy(g.boundingBox).applyMatrix4(mm.multiplyMatrices(inv, o.matrixWorld))); } for (const c of o.children) go(c); };
    go(root); return bx;
  };
  const list = m => {
    const own = (JPB.SIG[m.kind] || []).map((_, i) => 200 + i); if (!m.hum) return [(JPB.FREE[m.kind] || []).map((_, i) => 100 + i), []];
    return [own, JPB.ONLY[m.kind] ? [] : JP_STAND.map((d, i) => d.echo || d.mirror || d.gnd || (d.fl && (d.fl.gnd || d.fl.flat)) || m.kind === 'wou' && !JPB.CALM.includes(d.n) ? -1 : i).filter(i => i >= 0)];
  };
  const choose = V => { const [a, b] = V.L, A = V.n++ % 2 && b.length || !a.length ? b : a, F = A.filter(i => !V.last.includes(i)), i = (F.length ? F : A)[Math.floor(Math.random() * (F.length || A.length))]; V.last.push(i); while (V.last.length > Math.max(1, Math.min(6, a.length - 1))) V.last.shift(); return i; };
  const can = m => m && m.root && m.kind && !JPB.WORN[m.kind] && (m.hum ? !!m.hum.j : FREEP.has(m.kind) && JPB.FREE[m.kind]);
  /* go from one pose to the next. idle: move the rest of it along first (a tail, a cable, a flame) */
  const strike = (V, m, t, dt, hold, idle) => {
    V.h -= dt; if (V.h <= 0) { const S = { si: choose(V), smir: Math.random() < 0.5, sseed: (Math.random() * 1e9) | 0, st: 0, turn: 1, spot: { p: V3() } }; JPB.target(S, m); if (V.S) S.from = V.S.SJ; else if (V.cut) S.st = 1; V.S = S; V.h = hold; V.q = 0; }
    const S = V.S; S.st += dt; if (idle && m.idle) m.idle(t, dt); JPB.S = S; JPB.e = jpBack(clamp(S.st / 0.3, 0, 1)); JPB.stand(m, S); if (S.D && S.D.f) S.D.f(JPB, m, S.st, dt, S); return S;
  };
  const ps0 = Preview.set; Preview.set = function (obj) { const was = this.obj, r = ps0.apply(this, arguments); this._v = null; if (was && was !== obj && was.root && !was.root.parent) SBody.ready.give(was); return r; };
  const pf0 = Preview.frame; Preview.frame = function (dt) {
    const m = this.obj; if (!can(m)) return pf0.apply(this, arguments);
    try {
      let V = this._v; if (!V) V = this._v = { L: list(m), n: 0, last: [], S: null, h: 0, s: 0, q: 0, cut: true };
      const S = strike(V, m, this.t + dt, dt, 3.8, true), R0 = m.root;
      R0.visible = true; R0.rotation.set((S.fl && S.fl.tx) || 0, 0, (S.fl && S.fl.tz) || 0); if (m.hum && m.hum.j.hips) m.hum.j.hips.visible = true;
      V.q -= dt; if (V.q <= 0 || !V.s) {
        const H = this.holder, ry = H.rotation.y, el = this.r.domElement.parentElement, a = el && el.clientHeight ? el.clientWidth / el.clientHeight : 1; H.rotation.y = 0; R0.scale.setScalar(1); R0.position.set(0, 0, 0); const b = measure(H, R0); H.rotation.y = ry;
        if (!b.isEmpty()) { const hi = b.max.y, lo = b.min.y, w = Math.max(0.2, Math.hypot(Math.max(-b.min.x, b.max.x), Math.max(-b.min.z, b.max.z)) * 0.86); const tall = Math.min(4, 2.3 / Math.max(0.2, hi - lo)); V.ts = clamp(1.25 * a / w, tall * 0.67, tall); V.ty = -(hi + lo) / 2; } V.q = S.st < 0.6 ? 0.1 : 0.8; if (!V.s) { V.s = V.ts || 1; V.c = V.ty || 0; }
      }
      V.s = damp(V.s, V.ts || 1, 5, dt); V.c = damp(V.c, V.ty || 0, 5, dt); R0.scale.setScalar(V.s); R0.position.set(0, 1 + V.c * V.s + Math.sin(this.t * 2) * 0.025, 0);
    } catch (e) { console.warn('preview', e); this._v = null; return pf0.apply(this, arguments); }
    this.obj = BLANK; try { return pf0.apply(this, arguments); } finally { this.obj = m; }
  };
  /* the arrow's gift turns up behind you, and then it poses with you */
  if (typeof Roll !== 'undefined' && Roll.standFx) { const sf0 = Roll.standFx; Roll.standFx = function (dt, t, k) {
    const r = sf0.apply(this, arguments), m = this.stand; if (!m || !m.hum || !can(m) || !(this.standT > 0.3)) return r;
    try { let V = this._sv; if (!V || V.m !== m) V = this._sv = { m, L: list(m), n: 0, last: [], S: null, h: 0 }; if (this.leaveT < 0 || V.S) { if (this.leaveT >= 0) V.h = 9; strike(V, m, t, dt, 4.2, false); } } catch (e) { console.warn('roll pose', e); } return r;
  }; }
}
