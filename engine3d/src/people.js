// people.js — Turkish everyday 3D cartoon people for @namigx (built on the /zach-d-films human).
// makePerson(spec) -> { root, j, setPose(p), setMouth(v), setFace(emotion, t), spec }
// spec: { gender:'m'|'f', age:'kid'|'teen'|'adult'|'old', skin, height, belly(0-1), acne(0-1),
//         hair:{style:'short'|'curly'|'long'|'ponytail'|'bun'|'bald'|'side', color},
//         beard:'none'|'stubble'|'full', moustache:bool, brows, lashes:bool, lipstick:'#..'|null, blush:bool,
//         nails:'#..'|null, glasses:bool, hat:null|'cap'|'flatcap'|'headscarf'|'beanie', hatColor,
//         top:{type:'tshirt'|'shirt'|'hoodie'|'sweater'|'blouse'|'dress'|'polo'|'uniform', color, color2},
//         over:null|{type:'cardigan'|'jacket'|'vest'|'coat'|'apron', color},
//         bottom:{type:'jeans'|'trousers'|'skirt'|'shorts'|'longskirt', color},
//         socks:'#..', shoes:{type:'sneaker'|'shoe'|'slipper', color, sole}, earrings:bool, watch:bool }
import * as THREE from 'three';
import { fabricTexture, skinTexture } from './textures.js';

const C = (c) => new THREE.Color(c);
let _fab = null, _skinN = null;
const cache = new Map();
function cloth(color, rough = 0.9, bump = 1.2) {
  const k = 'c' + color + rough + bump;
  if (!cache.has(k)) { _fab = _fab || fabricTexture(); cache.set(k, new THREE.MeshStandardMaterial({ color: C(color), roughness: rough, bumpMap: _fab, bumpScale: bump })); }
  return cache.get(k);
}
function denim(color) {
  const k = 'd' + color;
  if (!cache.has(k)) { _fab = _fab || fabricTexture(23); cache.set(k, new THREE.MeshStandardMaterial({ color: C(color), roughness: 0.85, bumpMap: _fab, bumpScale: 2.6 })); }
  return cache.get(k);
}
function plain(color, rough = 0.5, extra = {}) {
  const k = 'p' + color + rough + JSON.stringify(extra);
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: C(color), roughness: rough, ...extra }));
  return cache.get(k);
}
function skinMat(color) {
  const k = 's' + color;
  if (!cache.has(k)) {
    _skinN = _skinN || skinTexture();
    cache.set(k, new THREE.MeshPhysicalMaterial({ color: C(color), roughness: 0.55, sheen: 0.5, sheenColor: C(0xffc8b0), sheenRoughness: 0.5, clearcoat: 0.06 }));
  }
  return cache.get(k);
}
function sph(r, mat, pos = [0, 0, 0], scl = [1, 1, 1], seg = 28) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg >> 1)), mat);
  m.position.set(...pos); m.scale.set(...scl); return m;
}
function capsule(r, len, mat, seg = 18) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, seg), mat); m.position.y = -len / 2 - r * 0.2; return m;
}
function taper(r0, r1, len, mat, seg = 22) {   // tube from y=0 down to y=-len, rounded ends
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, seg), mat); c.position.y = -len / 2; g.add(c);
  g.add(sph(r0, mat, [0, 0, 0], [1, 1, 1], seg)); g.add(sph(r1, mat, [0, -len, 0], [1, 1, 1], seg));
  return g;
}
const shadowAll = (o) => o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });

// ---------- torso (lathe) ----------
function torsoProfile(fem, belly) {
  // [y, radius] y from -0.2 (hips) to 0.58 (neck base); belly bulges around y≈0.05..0.2
  const b = belly * 0.075;
  return fem
    ? [[-0.2, 0.162], [-0.1, 0.166], [0.0, 0.14 + b], [0.08, 0.122 + b], [0.16, 0.128 + b * 0.6], [0.26, 0.148], [0.34, 0.152], [0.42, 0.145], [0.48, 0.128], [0.53, 0.09], [0.57, 0.045]]
    : [[-0.2, 0.15], [-0.1, 0.152], [0.0, 0.142 + b], [0.08, 0.14 + b * 1.1], [0.16, 0.148 + b * 0.7], [0.26, 0.165], [0.36, 0.176], [0.44, 0.17], [0.5, 0.145], [0.54, 0.095], [0.57, 0.045]];
}
function profileR(P, y) {
  if (y <= P[0][0]) return P[0][1];
  for (let i = 0; i < P.length - 1; i++) {
    const [y0, r0] = P[i], [y1, r1] = P[i + 1];
    if (y <= y1) { const t = (y - y0) / (y1 - y0), s = t * t * (3 - 2 * t); return r0 + (r1 - r0) * s; }
  }
  return P[P.length - 1][1];
}
const SX = 1.12, SZ = 0.68;
function shell(P, y0, y1, off = 0, mat, { open = false, segs = 56, rows = 28, flare = 0 } = {}) {
  const pts = [];
  for (let i = 0; i <= rows; i++) {
    const y = y0 + (y1 - y0) * (i / rows);
    const f = flare ? flare * Math.max(0, (y0 + 0.14 - y) / 0.14) ** 2 : 0;
    pts.push(new THREE.Vector2(profileR(P, y) + (typeof off === 'function' ? off(y) : off) + f, y));
  }
  const g = new THREE.LatheGeometry(pts, segs, open ? 0.35 : 0, open ? Math.PI * 2 - 0.7 : Math.PI * 2);
  g.rotateY(Math.PI / 2 + (open ? 0 : 0));
  g.scale(SX, 1, SZ); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); if (open) m.material = mat; return m;
}

// ---------- head ----------
function buildHead(spec, mats) {
  const fem = spec.gender === 'f', old = spec.age === 'old', kid = spec.age === 'kid';
  const S = mats.skin;
  const head = new THREE.Group();
  const jaw = new THREE.Group(); jaw.position.set(0, 0.06, 0.0); head.add(jaw);
  const P = {};
  const hs = kid ? 1.3 : spec.age === 'teen' ? 1.2 : 1.15;     // cartoon proportions: big heads
  head.scale.setScalar(hs);
  head.add(sph(0.1, S, [0, 0.095, 0], [0.88, 1.08, 1.0], 64));                     // skull
  head.add(sph(0.078, S, [0, 0.06, 0.024], [fem ? 0.98 : 1.06, 0.86, 1.0], 56));   // cheeks
  jaw.add(sph(fem ? 0.044 : 0.05, S, [0, -0.04, 0.058], [fem ? 0.9 : 1.0, 0.88, 0.85], 28));  // chin
  jaw.add(sph(0.068, S, [0, -0.02, 0.02], [fem ? 0.96 : 1.08, 0.75, 1.0], 28));   // jaw
  // nose
  head.add(sph(fem ? 0.014 : 0.017, S, [0, 0.085, 0.104], [0.85, 1.9, 1.1]));
  head.add(sph(fem ? 0.015 : 0.018, S, [0, 0.066, 0.109], [1.2, 0.95, 1.1]));
  for (const s of [-1, 1]) head.add(sph(0.008, S, [s * 0.011, 0.064, 0.099], [1, 0.8, 1]));
  // ears
  for (const s of [-1, 1]) { head.add(sph(0.022, S, [s * 0.088, 0.096, -0.004], [0.36, 1.0, 0.68])); if (spec.earrings) head.add(sph(0.006, plain(0xe8c860, 0.25, { metalness: 1 }), [s * 0.09, 0.07, 0.004])); }
  // eyes: white, iris, pupil, highlight, lids, lashes, brows
  const browCol = spec.brows || (spec.hair && spec.hair.color) || 0x2a1a10;
  for (const s of [-1, 1]) {
    head.add(sph(0.016, mats.eyeWhite, [s * 0.035, 0.11, 0.079]));
    head.add(sph(0.0088, plain(spec.eyes || 0x5a3a22, 0.2), [s * 0.035, 0.11, 0.0915], [1, 1, 0.5]));
    head.add(sph(0.0044, plain(0x0a0606, 0.3), [s * 0.035, 0.11, 0.0952], [1, 1, 0.4]));
    head.add(sph(0.0018, new THREE.MeshBasicMaterial({ color: 0xffffff }), [s * 0.035 + 0.003, 0.114, 0.0965]));
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.0172, 22, 10, 0, Math.PI * 2, 0, 1.2), S);
    lid.position.set(s * 0.035, 0.11, 0.079); lid.rotation.x = 0.3; head.add(lid); P['lid' + s] = lid;
    const low = new THREE.Mesh(new THREE.SphereGeometry(0.0168, 22, 10, 0, Math.PI * 2, 2.3, 0.84), S);
    low.position.set(s * 0.035, 0.11, 0.079); head.add(low);
    if (spec.lashes ?? fem) for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.45;
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.0007, 0.0012, 0.009, 4), plain(0x111111, 0.6));
      l.position.set(s * 0.035 + Math.sin(a) * 0.016 * s, 0.11 + Math.cos(a) * 0.012 + 0.005, 0.092);
      l.rotation.set(0.9, 0, -a * s * 0.8); head.add(l);
    }
    if (spec.makeup) head.add(sph(0.0175, plain(spec.eyeshadow || 0x9a6a8a, 0.6, { transparent: true, opacity: 0.35 }), [s * 0.035, 0.117, 0.08], [1.05, 0.55, 1]));
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(fem ? 0.0032 : 0.0046, 0.03, 4, 8), plain(browCol, 0.9));
    brow.scale.z = 0.6; brow.rotation.z = Math.PI / 2 + s * 0.1; brow.position.set(s * 0.036, 0.135, 0.093); head.add(brow); P['brow' + s] = brow;
    if (spec.blush ?? fem) head.add(sph(0.016, plain(0xf08a8a, 0.8, { transparent: true, opacity: 0.35 }), [s * 0.052, 0.072, 0.083], [1, 0.6, 0.4]));
  }
  // acne
  if (spec.acne) {
    const n = Math.round(14 * spec.acne), red = plain(0xc0484a, 0.7);
    const pts = [[-0.05, 0.08], [0.055, 0.075], [-0.06, 0.05], [0.06, 0.045], [-0.02, 0.15], [0.025, 0.155], [0.0, 0.16], [-0.045, 0.03], [0.045, 0.025], [0.0, -0.01], [-0.07, 0.1], [0.07, 0.1], [0.03, 0.05], [-0.03, 0.045]];
    for (let i = 0; i < n; i++) { const [x, y] = pts[i]; const z = Math.sqrt(Math.max(0, 0.0105 - x * x * 1.1 - (y - 0.08) ** 2 * 0.45)) + 0.02; head.add(sph(0.0045 + (i % 3) * 0.001, red, [x, y, z + 0.004])); }
  }
  // ---- mouth: dark cavity, upper teeth, lower teeth, tongue, lips ----
  const cav = sph(0.021, mats.mouth, [0, 0.028, 0.088], [1.15, 0.12, 0.5]); head.add(cav); P.cav = cav;
  const tU = sph(0.016, mats.teeth, [0, 0.03, 0.096], [1.15, 0.3, 0.4]); head.add(tU); P.tU = tU;
  const tL = sph(0.015, mats.teeth, [0, -0.029, 0.095], [1.1, 0.28, 0.4]); jaw.add(tL); P.tL = tL;
  const tongue = sph(0.012, plain(0xc85a62, 0.45), [0, -0.033, 0.091], [1.2, 0.38, 0.8]); jaw.add(tongue); P.tongue = tongue;
  const lipCol = spec.lipstick || (fem ? 0xc0686a : 0xa65e54);
  const lipMat = plain(lipCol, spec.lipstick ? 0.3 : 0.5);
  const lipU = sph(0.021, lipMat, [0, 0.035, 0.099], [1.1, 0.17, 0.43]); head.add(lipU); P.lipU = lipU;
  const lipL = sph(0.02, lipMat, [0, -0.044, 0.097], [1.0, 0.2, 0.43]); jaw.add(lipL); P.lipL = lipL;
  // mouth corners (for smile / frown)
  for (const s of [-1, 1]) { const c = sph(0.0042, lipMat, [s * 0.022, 0.027, 0.094]); head.add(c); P['corner' + s] = c; }
  // ---- facial hair ----
  const beardMat = plain(spec.beardColor || (old ? 0xb8b4ae : (spec.hair && spec.hair.color) || 0x2a1a10), 0.95);
  if (spec.moustache) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.0062, 0.044, 4, 8), beardMat); m.scale.z = 0.6; m.rotation.z = Math.PI / 2; m.position.set(0, 0.046, 0.104); head.add(m); P.mst = m; }
  if (spec.beard === 'full') { jaw.add(sph(0.071, beardMat, [0, -0.024, 0.024], [1.1, 0.8, 1.03])); jaw.add(sph(0.03, beardMat, [0, -0.06, 0.07], [1.1, 1, 0.6])); }
  else if (spec.beard === 'stubble') { const st = sph(0.0705, beardMat.clone(), [0, -0.02, 0.021], [1.09, 0.77, 1.01]); st.material.transparent = true; st.material.opacity = 0.28; jaw.add(st); }
  if (spec.glasses) {
    const fr = plain(0x1a1a1a, 0.3);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0024, 6, 24), fr); r.position.set(s * 0.036, 0.11, 0.1); head.add(r); }
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.03, 6), fr); br.rotation.z = Math.PI / 2; br.position.set(0, 0.113, 0.103); head.add(br);
  }
  // ---- hair ----
  const hc = (spec.hair && spec.hair.color) ?? 0x2a1a10, style = (spec.hair && spec.hair.style) || (fem ? 'long' : 'short');
  const HM = plain(hc, 0.75, { bumpMap: (_fab = _fab || fabricTexture()), bumpScale: 2 });
  if (style !== 'bald') {
    const capG = new THREE.SphereGeometry(0.107, 40, 20, 0, Math.PI * 2, 0, style === 'short' || style === 'side' ? 1.4 : 1.55);
    const c = new THREE.Mesh(capG, HM); c.scale.set(0.92, 1.08, 1.03); c.position.set(0, 0.105, -0.008); c.rotation.x = -0.45; head.add(c);
    for (const s of [-1, 1]) head.add(sph(0.02, HM, [s * 0.084, 0.12, -0.002], [0.34, 1.2, 0.9]));
  } else { head.add(sph(0.104, plain(hc, 0.6), [0, 0.06, -0.035], [0.9, 0.55, 0.9])); }
  if (style === 'short') { const q = sph(0.07, HM, [0.01, 0.185, 0.03], [1.1, 0.5, 0.9]); q.rotation.z = -0.15; head.add(q); }
  if (style === 'side') { const q = sph(0.075, HM, [0.025, 0.19, 0.02], [1.15, 0.45, 0.95]); q.rotation.z = -0.35; head.add(q); }
  if (style === 'curly') for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.098; head.add(sph(0.026, HM, [Math.cos(a) * r * 0.8, 0.17 + Math.sin(i) * 0.03, Math.sin(a) * r * 0.6 - 0.01])); }
  if (style === 'long' || style === 'ponytail' || style === 'bun') {
    const fr = sph(0.06, HM, [0, 0.19, 0.045], [1.45, 0.42, 0.8]); fr.rotation.x = 0.3; head.add(fr);   // fringe/part
  }
  if (style === 'long') {
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.118, 0.26, 32, 1, true, Math.PI * 0.3, Math.PI * 1.4), HM);
    back.material = HM; back.position.set(0, 0.0, -0.03); back.rotation.y = Math.PI; head.add(back);
    for (const s of [-1, 1]) { const st = sph(0.035, HM, [s * 0.082, 0.0, 0.02], [0.5, 2.4, 0.8]); head.add(st); }
  }
  if (style === 'ponytail') {
    const tail = new THREE.Group(); tail.position.set(0, 0.17, -0.1); head.add(tail);
    tail.add(sph(0.035, HM, [0, -0.04, -0.03], [0.85, 2.0, 0.85])); tail.add(sph(0.028, HM, [0, -0.12, -0.04], [0.8, 1.8, 0.8]));
    tail.add(new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 8, 16), plain(spec.bow || 0xe0336b, 0.5)));
    P.tail = tail;
  }
  if (style === 'bun') head.add(sph(0.048, HM, [0, 0.2, -0.08]));
  // ---- hats ----
  const hatC = spec.hatColor || 0x334455;
  if (spec.hat === 'cap') { const cp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 14, 0, Math.PI * 2, 0, 1.4), cloth(hatC)); cp.position.set(0, 0.12, -0.005); cp.scale.set(0.95, 0.9, 1.05); head.add(cp); const v = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.008, 24, 1, false, -Math.PI / 2, Math.PI), cloth(hatC)); v.position.set(0, 0.16, 0.09); v.rotation.x = 0.15; head.add(v); }
  if (spec.hat === 'flatcap') { const cp = sph(0.112, cloth(hatC, 0.95, 2.5), [0, 0.165, 0.005], [1.0, 0.42, 1.12]); head.add(cp); const v = sph(0.06, cloth(hatC, 0.95, 2.5), [0, 0.15, 0.1], [1.2, 0.14, 0.7]); head.add(v); }
  if (spec.hat === 'beanie') head.add(sph(0.112, cloth(hatC, 0.95, 3), [0, 0.15, -0.01], [0.95, 0.75, 1.03]));
  if (spec.hat === 'headscarf') {
    const sc = new THREE.Mesh(new THREE.SphereGeometry(0.122, 40, 20, 0, Math.PI * 2, 0, 2.15), cloth(hatC, 0.85, 1.5));
    sc.position.set(0, 0.09, -0.018); sc.rotation.x = -0.55; sc.scale.set(0.98, 1.08, 1.05); head.add(sc);
    const knot = sph(0.05, cloth(hatC, 0.85, 1.5), [0, -0.06, -0.02], [1.4, 0.7, 1.2]); head.add(knot);
    // a printed border
    const bd = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.006, 6, 40, Math.PI * 1.2), plain(spec.hatColor2 || 0xf2d28a, 0.7)); bd.position.set(0, 0.1, 0.03); bd.rotation.set(0.25, 0, Math.PI * -0.1 + Math.PI * 0.5 - Math.PI * 0.6 / 1); head.add(bd);
  }
  if (old) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0012, 4, 12, Math.PI * 0.6), plain(0xb07a60, 0.8)); w.position.set(s * 0.052, 0.112, 0.085); w.rotation.y = s * 0.6; head.add(w); }
  shadowAll(head);

  let emo = 'neutral';
  function setFace(e) { emo = e || 'neutral'; }
  function setMouth(v) {
    v = Math.max(0, Math.min(1, v));
    jaw.rotation.x = v * 0.24;
    P.cav.scale.set(1.0 + v * 0.25, 0.12 + v * 1.5, 0.5); P.cav.position.y = 0.026 - v * 0.012;
    P.tU.visible = v > 0.08; P.tL.visible = v > 0.22; P.tongue.visible = v > 0.3;
    P.lipU.position.y = 0.035 + v * 0.003;
    // emotion shapes
    const smile = { happy: 1, laugh: 1, cheer: 1, shy: 0.5, love: 0.8 }[emo] || 0;
    const frown = { sad: 1, cry: 1, angry: 0.6, scared: 0.4, tired: 0.4 }[emo] || 0;
    for (const s of [-1, 1]) { P['corner' + s].position.y = 0.027 + smile * 0.008 - frown * 0.007; P['corner' + s].position.x = s * (0.022 + smile * 0.004); }
    const browUp = { shock: 1, scared: 0.8, happy: 0.25, sad: 0.5, cry: 0.6, think: 0.3 }[emo] || 0;
    const browIn = { angry: 1, think: 0.3, sad: -0.4, cry: -0.5 }[emo] || 0;
    for (const s of [-1, 1]) {
      P['brow' + s].position.y = 0.135 + browUp * 0.01 - browIn * 0.004;
      P['brow' + s].rotation.z = Math.PI / 2 + s * (0.1 + browIn * 0.32);
      const lid = { tired: 0.7, sad: 0.45, angry: 0.35, happy: 0.2, laugh: 0.75, shock: -0.25, scared: -0.2 }[emo] || 0;
      P['lid' + s].rotation.x = 0.3 + lid * 0.9;
    }
  }
  return { head, jaw, setMouth, setFace, P };
}

// ---------- hands with fingers and nails ----------
function hand(skin, nails, side, fem) {
  const g = new THREE.Group();
  g.add(sph(fem ? 0.036 : 0.04, skin, [0, -0.05, 0], [0.9, 1.0, 0.5]));      // palm
  const nm = nails ? plain(nails, 0.2, { metalness: 0.1 }) : plain(0xf1c4b0, 0.4);
  for (let i = 0; i < 4; i++) {
    const x = -0.024 + i * 0.016, len = [0.034, 0.04, 0.038, 0.03][i];
    const f = taper(0.0085, 0.0075, len, skin, 10); f.position.set(x, -0.08, 0.004); f.rotation.x = 0.25; g.add(f);
    const n = sph(0.006, nm, [x, -0.08 - len * 0.93, 0.012], [1, 1.3, 0.45]); n.rotation.x = 0.25; g.add(n);
  }
  const th = taper(0.01, 0.009, 0.032, skin, 10); th.position.set(side * -0.034, -0.045, 0.012); th.rotation.set(0.4, 0, side * 0.7); g.add(th);
  return g;
}

// ---------- full person ----------
export function makePerson(spec = {}) {
  spec = { gender: 'm', age: 'adult', belly: 0, ...spec };
  const fem = spec.gender === 'f', old = spec.age === 'old', kid = spec.age === 'kid', teen = spec.age === 'teen';
  const mats = {
    skin: skinMat(spec.skin || (old ? 0xd8a488 : 0xe2a98a)),
    eyeWhite: new THREE.MeshPhysicalMaterial({ color: 0xf4f0ea, roughness: 0.15, clearcoat: 1 }),
    mouth: plain(0x3a1012, 0.9), teeth: plain(0xf3efe4, 0.35),
  };
  const top = spec.top || { type: 'tshirt', color: 0x3f6fb5 };
  const over = spec.over || null;
  const bottom = spec.bottom || { type: fem ? 'skirt' : 'jeans', color: fem ? 0x2c2c44 : 0x3a5a8a };
  const shoes = spec.shoes || { type: 'sneaker', color: 0xffffff };
  const topMat = top.type === 'dress' ? cloth(top.color, 0.8) : cloth(top.color);
  const overMat = over ? cloth(over.color, 0.95, over.type === 'cardigan' ? 3 : 1.5) : null;
  const botMat = bottom.type === 'jeans' ? denim(bottom.color) : cloth(bottom.color);
  const P = torsoProfile(fem, spec.belly || 0);

  const root = new THREE.Group();
  const scale = spec.height || (kid ? 0.72 : teen ? 0.94 : old ? 0.96 : fem ? 0.97 : 1.0);
  const body = new THREE.Group(); body.scale.setScalar(scale); root.add(body);
  const pelvis = new THREE.Group(); pelvis.position.y = 0.95; body.add(pelvis);
  const spine = new THREE.Group(); pelvis.add(spine);
  const chest = new THREE.Group(); chest.position.y = 0.2; spine.add(chest);
  const j = { root, body, pelvis, spine, chest };

  // torso: top garment over lower and upper
  const longTop = ['dress', 'coat'].includes(top.type);
  spine.add(shell(P, -0.2, 0.2, 0.003, top.type === 'dress' ? topMat : (bottom.type === 'skirt' || bottom.type === 'longskirt' ? topMat : topMat)));
  const up = shell(P, 0.18, 0.58, 0.003, topMat); up.position.y = -0.2; chest.add(up);
  // belt / waistband of trousers
  if (!longTop) spine.add(shell(P, -0.22, -0.12, 0.008, botMat));
  // collar / neckline
  if (top.type === 'shirt' || top.type === 'polo' || top.type === 'uniform') for (const s of [-1, 1]) { const col = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.004, 0.045), cloth(top.color2 || top.color)); col.position.set(s * 0.035, 0.36, 0.075); col.rotation.set(0.5, s * 0.5, s * 0.5); chest.add(col); }
  if (top.type === 'shirt' || top.type === 'uniform') for (let i = 0; i < 4; i++) chest.add(sph(0.005, plain(0xeeeeee, 0.3), [0, 0.3 - i * 0.08, profileR(P, 0.5 - i * 0.08) * SZ + 0.006]));
  if (top.type === 'hoodie') { const hd = sph(0.1, topMat, [0, 0.36, -0.07], [1.25, 0.55, 0.8]); chest.add(hd); for (const s of [-1, 1]) chest.add(taper(0.003, 0.003, 0.09, plain(0xeeeeee, 0.6), 6).translateX(s * 0.03).translateY(0.34).translateZ(0.1)); }
  if (top.type === 'sweater') chest.add(shell(P, 0.5, 0.58, 0.012, cloth(top.color, 0.95, 3)).translateY(-0.2));
  if (top.color2 && top.type === 'tshirt') { const st = shell(P, 0.26, 0.32, 0.005, cloth(top.color2)); st.position.y = -0.2; chest.add(st); }
  // over garment: open front cardigan / jacket / vest / apron
  if (over) {
    if (over.type === 'apron') { const a = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.55), plain(over.color, 0.9, { side: THREE.DoubleSide })); a.position.set(0, 0.05, profileR(P, 0.1) * SZ + 0.02); spine.add(a); }
    else {
      const o1 = shell(P, -0.16, 0.2, 0.014, overMat); spine.add(o1);
      const o2 = shell(P, 0.18, 0.56, 0.014, overMat); o2.position.y = -0.2; chest.add(o2);
      // open front: a strip of the garment underneath, following the chest curve
      for (let i = 0; i < 9; i++) {
        const y = 0.5 - i * 0.075, w = over.type === 'vest' ? 0.11 : 0.07 + (y > 0.4 ? (y - 0.4) * 0.5 : 0);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.078, 0.01), plain(top.color, 0.85));
        strip.position.set(0, y - 0.2, profileR(P, y) * SZ + 0.018); strip.rotation.x = -0.05; chest.add(strip);
      }
      if (over.type !== 'vest') for (let i = 0; i < 3; i++) chest.add(sph(0.006, plain(0x5a4030, 0.4), [0.06, 0.2 - i * 0.1, profileR(P, 0.4 - i * 0.1) * SZ + 0.02]));
    }
  }
  // dress/skirt: cone from waist
  if (top.type === 'dress' || bottom.type === 'skirt' || bottom.type === 'longskirt') {
    const len = bottom.type === 'longskirt' || old ? 0.72 : top.type === 'dress' ? 0.5 : 0.42;
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26 + len * 0.15, len, 40, 1, true), top.type === 'dress' ? topMat : botMat);
    sk.material.side = THREE.DoubleSide; sk.scale.set(1.12, 1, 0.82); sk.position.y = -0.14 - len / 2; pelvis.add(sk);
  }
  // neck + head
  const neck = new THREE.Group(); neck.position.y = 0.36; chest.add(neck);
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(fem ? 0.044 : 0.052, fem ? 0.05 : 0.06, 0.1, 22), mats.skin); nk.position.y = 0.03; neck.add(nk);
  const H = buildHead(spec, mats); H.head.position.y = 0.06; neck.add(H.head);
  j.neck = neck; j.head = H.head;

  // arms — sleeves: short (tshirt/polo/dress) or long
  const shortSleeve = ['tshirt', 'polo', 'dress', 'blouse'].includes(top.type) && !over;
  const sleeveMat = over ? overMat : topMat;
  for (const s of [1, -1]) {
    const k = s > 0 ? 'l' : 'r';
    const sh = new THREE.Group(); sh.position.set(s * (fem ? 0.19 : 0.205), 0.26, -0.005); chest.add(sh);
    sh.add(sph(fem ? 0.047 : 0.054, sleeveMat, [0, -0.02, 0], [1, 1, 0.95]));
    const ua = taper(fem ? 0.047 : 0.054, fem ? 0.041 : 0.047, 0.28, shortSleeve ? mats.skin : sleeveMat); sh.add(ua);
    if (shortSleeve) { const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.06, 0.12, 22), sleeveMat); sl.position.y = -0.05; sh.add(sl); }
    const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
    const fa = taper(fem ? 0.04 : 0.045, fem ? 0.033 : 0.037, 0.24, shortSleeve ? mats.skin : sleeveMat); el.add(fa);
    if (!shortSleeve) { const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 18), sleeveMat); cuff.position.y = -0.235; el.add(cuff); }
    if (!shortSleeve && !fem && spec.age !== 'kid') {/* covered */ }
    if (shortSleeve && !fem && (spec.age === 'adult' || teen)) { // forearm veins hint
      const v = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.0018, 4, 16, 0.5), plain(0xc08070, 0.6)); v.position.set(0.0, -0.1, 0.035); v.rotation.set(0, Math.PI / 2, 1.4); el.add(v);
    }
    if (spec.watch && s < 0) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 8, 20), plain(0x222222, 0.4)); w.rotation.x = Math.PI / 2; w.position.y = -0.22; el.add(w); }
    const wr = new THREE.Group(); wr.position.y = -0.255; el.add(wr);
    wr.add(hand(mats.skin, spec.nails || null, s, fem));
    j[k + 'Sh'] = sh; j[k + 'El'] = el; j[k + 'Wr'] = wr;
    // legs
    const hip = new THREE.Group(); hip.position.set(s * 0.092, -0.08, 0); pelvis.add(hip);
    const bareLeg = (bottom.type === 'shorts') || ((bottom.type === 'skirt' || top.type === 'dress') && !old);
    const thighMat = (bottom.type === 'skirt' || bottom.type === 'longskirt' || top.type === 'dress') ? (bareLeg ? mats.skin : (spec.tights ? cloth(spec.tights) : cloth(0x5a5a62))) : botMat;
    hip.add(taper(fem ? 0.07 : 0.075, 0.058, 0.4, thighMat));
    const kn = new THREE.Group(); kn.position.y = -0.43; hip.add(kn);
    const shinMat = bottom.type === 'shorts' ? mats.skin : thighMat;
    kn.add(taper(0.056, 0.042, 0.4, shinMat));
    if (bottom.type === 'jeans' || bottom.type === 'trousers') { const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.052, 0.04, 18), botMat); hem.position.y = -0.39; kn.add(hem); }
    const an = new THREE.Group(); an.position.y = -0.43; kn.add(an);
    // sock + shoe
    const sockMat = cloth(spec.socks || 0xf2f2f2, 0.95, 2);
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.07, 16), sockMat); sock.position.y = 0.01; an.add(sock);
    const shoeMat = plain(shoes.color, shoes.type === 'shoe' ? 0.25 : 0.6, shoes.type === 'shoe' ? { metalness: 0.05 } : {});
    const upper = sph(0.052, shoeMat, [0, -0.032, 0.045], [0.98, 0.62, 2.25]); an.add(upper);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.022, 0.25), plain(shoes.sole ?? (shoes.type === 'sneaker' ? 0xf4f4f4 : 0x2a1a12), 0.8)); sole.position.set(0, -0.062, 0.05); an.add(sole);
    if (shoes.type === 'sneaker') { for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.004, 0.006), plain(0xffffff, 0.6)); l.position.set(0, -0.0 + i * -0.002, 0.07 + i * 0.025); l.rotation.x = -0.6; an.add(l); } if (shoes.stripe) { const st = sph(0.03, plain(shoes.stripe, 0.5), [s * 0.045, -0.035, 0.05], [0.2, 0.5, 1.6]); an.add(st); } }
    j[k + 'Hip'] = hip; j[k + 'Kn'] = kn; j[k + 'An'] = an;
  }
  shadowAll(root);

  const person = {
    root, j, spec, head: H, setMouth: H.setMouth, setFace: H.setFace,
    setPose(p = {}) {
      for (const k of ['pelvis', 'spine', 'chest', 'neck', 'head', 'lSh', 'lEl', 'lWr', 'rSh', 'rEl', 'rWr', 'lHip', 'lKn', 'lAn', 'rHip', 'rKn', 'rAn']) {
        const v = p[k] || [0, 0, 0]; j[k].rotation.set(v[0], v[1], v[2], 'YXZ');
      }
      j.pelvis.position.y = 0.95 + (p.drop || 0);
    },
  };
  person.setPose({}); H.setMouth(0);
  return person;
}

// ---------- ready-made Turkish wardrobe presets ----------
export const WARDROBE = {
  teen_boy: { gender: 'm', age: 'teen', hair: { style: 'curly', color: 0x1c140e }, top: { type: 'hoodie', color: 0xd64541 }, bottom: { type: 'jeans', color: 0x34507a }, shoes: { type: 'sneaker', color: 0xffffff, stripe: 0x111111 }, socks: 0xffffff },
  teen_girl: { gender: 'f', age: 'teen', hair: { style: 'ponytail', color: 0x3a2416 }, bow: 0xe0336b, top: { type: 'sweater', color: 0xf2a6b8 }, bottom: { type: 'jeans', color: 0x5a78a8 }, shoes: { type: 'sneaker', color: 0xffffff }, nails: 0xe05a7a, lashes: true },
  school_girl: { gender: 'f', age: 'teen', hair: { style: 'ponytail', color: 0x2a1a10 }, top: { type: 'shirt', color: 0xf4f4f4 }, over: { type: 'vest', color: 0x1f2d5a }, bottom: { type: 'skirt', color: 0x1f2d5a }, tights: 0x1f2d5a, shoes: { type: 'shoe', color: 0x111111, sole: 0x111111 } },
  school_boy: { gender: 'm', age: 'teen', hair: { style: 'short', color: 0x2a1a10 }, top: { type: 'shirt', color: 0xf4f4f4 }, over: { type: 'vest', color: 0x1f2d5a }, bottom: { type: 'trousers', color: 0x2a2f45 }, shoes: { type: 'shoe', color: 0x111111, sole: 0x111111 } },
  dad_office: { gender: 'm', age: 'adult', hair: { style: 'side', color: 0x2a1c12 }, moustache: true, beard: 'stubble', top: { type: 'shirt', color: 0xdfe8f2 }, over: { type: 'jacket', color: 0x3a3f4a }, bottom: { type: 'trousers', color: 0x2e323a }, shoes: { type: 'shoe', color: 0x24170f }, socks: 0x222222, watch: true, belly: 0.3 },
  mom_work: { gender: 'f', age: 'adult', hair: { style: 'bun', color: 0x3a2214 }, top: { type: 'blouse', color: 0xe8d6c8 }, over: { type: 'cardigan', color: 0x7a4b5f }, bottom: { type: 'trousers', color: 0x2c2c38 }, shoes: { type: 'shoe', color: 0x2a1a12 }, lipstick: 0xb24a5a, makeup: true, nails: 0xb24a5a, earrings: true },
  grandpa: { gender: 'm', age: 'old', hair: { style: 'bald', color: 0xcfcac2 }, moustache: true, beardColor: 0xd8d4cc, hat: 'flatcap', hatColor: 0x5a5046, top: { type: 'shirt', color: 0xd9d2c0 }, over: { type: 'vest', color: 0x6a5a48 }, bottom: { type: 'trousers', color: 0x4a4038 }, shoes: { type: 'shoe', color: 0x2a1a12 }, socks: 0x333333, glasses: true, belly: 0.4 },
  grandma: { gender: 'f', age: 'old', hair: { style: 'bun', color: 0xd6d2cc }, hat: 'headscarf', hatColor: 0x8a4a6a, hatColor2: 0xf2d28a, top: { type: 'blouse', color: 0x6a7a8a }, over: { type: 'cardigan', color: 0x7a6a5a }, bottom: { type: 'longskirt', color: 0x3a3440 }, tights: 0x5a4a40, shoes: { type: 'slipper', color: 0x3a2a22 }, belly: 0.4, lashes: false, blush: false },
  teacher_f: { gender: 'f', age: 'adult', hair: { style: 'long', color: 0x5a3420 }, top: { type: 'blouse', color: 0xffffff }, over: { type: 'jacket', color: 0x2e7c8a }, bottom: { type: 'trousers', color: 0x2a2a34 }, shoes: { type: 'shoe', color: 0x1a1a1a }, lipstick: 0xc0505a, makeup: true, nails: 0xd0606a, glasses: true, earrings: true },
  pilot: { gender: 'm', age: 'adult', hair: { style: 'short', color: 0x2a1c12 }, top: { type: 'uniform', color: 0xf4f4f4 }, over: { type: 'jacket', color: 0x1a2340 }, bottom: { type: 'trousers', color: 0x1a2340 }, shoes: { type: 'shoe', color: 0x111111 }, hat: 'cap', hatColor: 0x1a2340 },
};
