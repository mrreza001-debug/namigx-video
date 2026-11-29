// sets.js — 3D locations and props for @namigx stories. Every set returns a THREE.Group placed at the origin,
// floor at y=0, the "stage" (where people stand) around x∈[-1.5,1.5], z∈[-0.5,1]; camera looks from +z.
// Each set also exports anchors: named spots (sofa seats, desk chairs, the board, the TV...).
import * as THREE from 'three';
import { woodTexture, fabricTexture } from './textures.js';

const C = (c) => new THREE.Color(c);
const memo = new Map();
export function mat(color, rough = 0.7, extra = {}) {
  const k = color + '|' + rough + '|' + JSON.stringify(extra);
  if (!memo.has(k)) memo.set(k, new THREE.MeshStandardMaterial({ color: C(color), roughness: rough, ...extra }));
  return memo.get(k);
}
let _wood, _wood2, _fab;
const wood = () => (_wood = _wood || new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.65 }));
const woodDark = () => (_wood2 = _wood2 || new THREE.MeshStandardMaterial({ map: woodTexture(21), color: 0x8a6a50, roughness: 0.7 }));
const fabric = (c) => { _fab = _fab || fabricTexture(); return mat(c, 0.95, { bumpMap: _fab, bumpScale: 2 }); };
export function box(w, h, d, m, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(...pos); b.rotation.set(...rot); b.castShadow = b.receiveShadow = true; return b;
}
function cyl(r0, r1, h, m, pos = [0, 0, 0], seg = 24) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.position.set(...pos); c.castShadow = c.receiveShadow = true; return c; }
function sph(r, m, pos = [0, 0, 0], scl = [1, 1, 1]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14), m); s.position.set(...pos); s.scale.set(...scl); s.castShadow = s.receiveShadow = true; return s; }
function rbox(w, h, d, r, m, pos) { // rounded-ish cushion: box + capsule edges look
  const g = new THREE.Group(); g.add(box(w - r * 2, h, d, m)); g.add(box(w, h - r * 2, d - r * 2, m));
  for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, d - r * 2, 4, 12), m); c.rotation.x = Math.PI / 2; c.position.set(sx * (w / 2 - r), 0, 0); c.scale.y = 1; c.castShadow = true; g.add(c); }
  g.position.set(...pos); return g;
}
// canvas texture with text/drawing
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// ---------------- props ----------------
export const PROPS = {
  tv(on = false) {
    const g = new THREE.Group();
    g.add(box(1.1, 0.64, 0.05, mat(0x111111, 0.3), [0, 0, 0]));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.58), on ? new THREE.MeshBasicMaterial({ color: 0x9fd3ff }) : mat(0x0a0c10, 0.15, { metalness: 0.3 }));
    scr.position.z = 0.027; g.add(scr); g.userData.screen = scr; return g;
  },
  sofa(color = 0x8a8f98) {
    const g = new THREE.Group(), f = fabric(color);
    g.add(rbox(1.9, 0.22, 0.8, 0.08, f, [0, 0.3, 0]));             // seat
    g.add(rbox(1.9, 0.55, 0.22, 0.08, f, [0, 0.62, -0.32]));        // back
    for (const s of [-1, 1]) g.add(rbox(0.2, 0.42, 0.8, 0.08, f, [s * 0.95, 0.42, 0]));
    for (const s of [-1, 1]) g.add(rbox(0.8, 0.1, 0.62, 0.05, fabric(color), [s * 0.42, 0.45, 0.05]));
    g.add(box(1.8, 0.2, 0.7, mat(0x3a2a20, 0.7), [0, 0.1, 0]));
    for (const [x, c] of [[-0.6, 0xf2a900], [0.6, 0xe05a7a]]) { const p = rbox(0.34, 0.3, 0.12, 0.05, fabric(c), [x, 0.68, -0.18]); p.rotation.x = -0.25; g.add(p); }
    g.userData.seats = [[-0.45, 0.5, 0.1], [0.45, 0.5, 0.1]]; return g;
  },
  armchair(color = 0x6a4a3a) { const g = new THREE.Group(), f = fabric(color); g.add(rbox(0.8, 0.22, 0.75, 0.08, f, [0, 0.3, 0])); g.add(rbox(0.8, 0.6, 0.2, 0.08, f, [0, 0.65, -0.3])); for (const s of [-1, 1]) g.add(rbox(0.16, 0.42, 0.75, 0.07, f, [s * 0.4, 0.42, 0])); g.userData.seats = [[0, 0.5, 0.08]]; return g; },
  table(w = 1.2, d = 0.7, h = 0.74, m) { const g = new THREE.Group(); g.add(box(w, 0.05, d, m || wood(), [0, h, 0])); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.05, h, 0.05, m || wood(), [sx * (w / 2 - 0.06), h / 2, sz * (d / 2 - 0.06)])); g.userData.top = h + 0.025; return g; },
  chair(m) { const g = new THREE.Group(); m = m || woodDark(); g.add(box(0.44, 0.04, 0.42, m, [0, 0.46, 0])); g.add(box(0.44, 0.5, 0.04, m, [0, 0.72, -0.2])); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.04, 0.46, 0.04, m, [sx * 0.19, 0.23, sz * 0.18])); g.userData.seats = [[0, 0.48, 0.02]]; return g; },
  teaGlass() { const g = new THREE.Group(); const gl = new THREE.Mesh(new THREE.LatheGeometry([[0.0, 0], [0.024, 0], [0.02, 0.03], [0.026, 0.07], [0.0, 0.07]].map(([x, y]) => new THREE.Vector2(x, y)), 20), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.0, transparent: true, opacity: 0.35, roughness: 0.05 })); g.add(gl); g.add(cyl(0.022, 0.018, 0.055, mat(0xa0300c, 0.2, { transparent: true, opacity: 0.85 }), [0, 0.03, 0], 16)); g.add(cyl(0.045, 0.045, 0.006, mat(0xe8e2d8, 0.3), [0, -0.003, 0], 24)); return g; },
  plateEgg() { const g = new THREE.Group(); g.add(cyl(0.12, 0.1, 0.02, mat(0xf4f4f0, 0.3), [0, 0.01, 0], 32)); g.add(sph(0.06, mat(0xffffff, 0.4), [0, 0.025, 0], [1, 0.15, 1])); g.add(sph(0.025, mat(0xf2b200, 0.3), [0, 0.03, 0], [1, 0.5, 1])); return g; },
  phone(lit = true) { const g = new THREE.Group(); g.add(box(0.075, 0.15, 0.009, mat(0x161616, 0.3))); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.14), lit ? new THREE.MeshBasicMaterial({ color: 0x8ac4ff }) : mat(0x050505, 0.1)); s.position.z = 0.0051; g.add(s); return g; },
  tavla() { // Turkish backgammon board, open
    const g = new THREE.Group(); const base = woodDark();
    g.add(box(0.62, 0.03, 0.44, base, [0, 0.015, 0]));
    g.add(box(0.58, 0.004, 0.4, mat(0xe8dcc0, 0.8), [0, 0.032, 0]));
    g.add(box(0.02, 0.035, 0.42, base, [0, 0.03, 0]));
    for (let i = 0; i < 12; i++) for (const sz of [-1, 1]) {
      const x = -0.27 + i * 0.045 + (i >= 6 ? 0.03 : 0) - (i >= 6 ? 0.0 : 0);
      const tri = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.17, 3), mat(i % 2 ? 0x8a2a20 : 0x2a2a2a, 0.6)); tri.rotation.x = sz * Math.PI / 2; tri.scale.z = 0.05; tri.position.set(x, 0.035, sz * 0.115); g.add(tri);
    }
    for (let i = 0; i < 10; i++) { const w = i % 2; g.add(cyl(0.017, 0.017, 0.008, mat(w ? 0xf4f0e6 : 0x3a1a10, 0.4), [-0.25 + (i % 5) * 0.035 + (w ? 0.3 : 0), 0.04, (w ? 1 : -1) * 0.17], 18)); }
    for (const x of [0.12, 0.16]) { const d = box(0.022, 0.022, 0.022, mat(0xffffff, 0.3), [x, 0.046, 0.02]); d.rotation.set(0.3, x * 5, 0.2); g.add(d); }
    return g;
  },
  guitar() { const g = new THREE.Group(), w = mat(0xb0652a, 0.4); g.add(sph(0.18, w, [0, 0, 0], [1, 1.15, 0.28])); g.add(sph(0.14, w, [0, 0.24, 0], [1, 1, 0.28])); g.add(cyl(0.045, 0.045, 0.01, mat(0x1a0a05, 0.6), [0, 0.12, 0.05]).rotateX(Math.PI / 2)); g.add(box(0.05, 0.5, 0.03, woodDark(), [0, 0.6, 0])); g.add(box(0.08, 0.12, 0.03, woodDark(), [0, 0.9, 0])); return g; },
  jar(coins = true) { const g = new THREE.Group(); g.add(cyl(0.08, 0.08, 0.2, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.05 }), [0, 0.1, 0], 28)); if (coins) for (let i = 0; i < 22; i++) g.add(cyl(0.014, 0.014, 0.004, mat(i % 3 ? 0xd8b04a : 0xc0c0c0, 0.25, { metalness: 0.9 }), [Math.sin(i * 2.4) * 0.05, 0.01 + i * 0.006, Math.cos(i * 2.4) * 0.05], 14)); g.add(cyl(0.085, 0.085, 0.025, mat(0x8a6a3a, 0.4, { metalness: 0.6 }), [0, 0.21, 0], 28)); return g; },
  box(color = 0x9a7a52) { const g = new THREE.Group(); g.add(box(0.4, 0.25, 0.3, mat(color, 0.85), [0, 0.125, 0])); g.add(box(0.41, 0.02, 0.31, mat(color, 0.8), [0, 0.25, 0])); return g; },
  envelope() { return box(0.22, 0.004, 0.12, mat(0xf2ead8, 0.8)); },
  book(color = 0x2e6ea8) { const g = new THREE.Group(); g.add(box(0.2, 0.035, 0.27, mat(color, 0.6))); g.add(box(0.19, 0.03, 0.26, mat(0xf4efe4, 0.9), [0.006, 0, 0])); return g; },
  ball() { return sph(0.11, mat(0xffffff, 0.4)); },
  plant() { const g = new THREE.Group(); g.add(cyl(0.12, 0.09, 0.26, mat(0xc0603a, 0.8), [0, 0.13, 0])); for (let i = 0; i < 9; i++) { const l = sph(0.1, mat(0x3d8a4a, 0.7), [Math.sin(i * 2.1) * 0.12, 0.42 + (i % 3) * 0.12, Math.cos(i * 2.1) * 0.12], [0.5, 1.2, 0.25]); l.rotation.set(Math.sin(i) * 0.6, i, Math.cos(i) * 0.6); g.add(l); } return g; },
  sheep() { const g = new THREE.Group(), wl = mat(0xf2efe8, 1.0); for (let i = 0; i < 9; i++) g.add(sph(0.13, wl, [Math.sin(i * 2.2) * 0.14, 0.42 + Math.cos(i * 1.7) * 0.05, Math.cos(i * 2.2) * 0.22])); g.add(sph(0.08, mat(0x2a2a2a, 0.6), [0, 0.44, 0.34], [0.9, 1, 1.2])); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(0.025, 0.025, 0.32, mat(0x2a2a2a, 0.6), [sx * 0.1, 0.16, sz * 0.16])); return g; },
  car(color = 0xd64541) {
    const g = new THREE.Group(), b = mat(color, 0.25, { metalness: 0.4 });
    g.add(box(1.9, 0.45, 0.85, b, [0, 0.45, 0])); g.add(box(1.1, 0.4, 0.8, b, [-0.1, 0.85, 0]));
    g.add(box(1.0, 0.32, 0.81, mat(0x223344, 0.05, { metalness: 0.6 }), [-0.1, 0.86, 0]));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(0.2, 0.2, 0.14, mat(0x111111, 0.8), [sx * 0.62, 0.22, sz * 0.4], 24); w.rotation.x = Math.PI / 2; g.add(w); }
    for (const sz of [-1, 1]) g.add(sph(0.06, new THREE.MeshBasicMaterial({ color: 0xfff6c0 }), [0.95, 0.5, sz * 0.3]));
    return g;
  },
  // ---- airplane (round windows!) — length along x, nose at +x ----
  airplane({ livery = 0xc8102e, windows = 'round', broken = 0 } = {}) {
    const g = new THREE.Group(), white = mat(0xf4f6f8, 0.3, { metalness: 0.2 }), col = mat(livery, 0.35);
    const fus = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 5.2, 12, 40), white); fus.rotation.z = Math.PI / 2; fus.castShadow = true; g.add(fus);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), white); nose.rotation.z = -Math.PI / 2; nose.position.x = 2.6; nose.scale.set(1, 1.6, 1); g.add(nose);
    g.add(box(5.6, 0.08, 1.02, col, [0, -0.18, 0]));                                        // stripe
    for (let i = 0; i < 18; i++) for (const sz of [-1, 1]) {
      const x = -2.2 + i * 0.25;
      if (windows === 'round') { const w = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), mat(0x1a2a3a, 0.05, { metalness: 0.5 })); w.scale.y = 1.35; w.position.set(x, 0.12, sz * 0.495); if (sz < 0) w.rotation.y = Math.PI; g.add(w); }
      else { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), mat(0x1a2a3a, 0.05, { metalness: 0.5 })); w.position.set(x, 0.12, sz * 0.5); if (sz < 0) w.rotation.y = Math.PI; g.add(w); }
    }
    for (const sz of [-1, 1]) {   // wings + engines
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 2.6), white); wing.position.set(0.1, -0.2, sz * 1.6); wing.rotation.y = sz * -0.35; wing.castShadow = true; g.add(wing);
      if (broken && sz > 0) wing.visible = false;
      const eng = cyl(0.17, 0.15, 0.6, mat(0xb0b4ba, 0.3, { metalness: 0.6 }), [0.35, -0.42, sz * 1.25], 20); eng.rotation.z = Math.PI / 2; g.add(eng);
    }
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.06), col); tail.position.set(-2.7, 0.75, 0); tail.rotation.z = 0.5; g.add(tail);
    for (const sz of [-1, 1]) { const t = box(0.6, 0.04, 0.9, white, [-2.75, 0.15, sz * 0.5]); t.rotation.y = sz * -0.3; g.add(t); }
    g.userData.windows = windows; return g;
  },
  cloud(s = 1) { const g = new THREE.Group(), m = mat(0xffffff, 1.0); for (let i = 0; i < 7; i++) g.add(sph(0.6 + (i % 3) * 0.25, m, [i * 0.55 - 1.6, Math.sin(i) * 0.25, Math.cos(i * 1.3) * 0.3])); g.scale.setScalar(s); g.traverse(o => { o.castShadow = false; }); return g; },
  smoke() { const g = new THREE.Group(); for (let i = 0; i < 10; i++) g.add(sph(0.3 + i * 0.06, mat(0x3a3a3a, 1, { transparent: true, opacity: 0.55 }), [-i * 0.5, i * 0.12, 0])); return g; },
  wreck() { const g = new THREE.Group(), white = mat(0xd8dade, 0.5, { metalness: 0.2 }); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.4, 32, 1, true, 0, Math.PI * 1.4), white); f.material.side = THREE.DoubleSide; f.rotation.z = Math.PI / 2 + 0.15; f.position.y = 0.45; g.add(f); for (let i = 0; i < 12; i++) { const p = box(0.2 + (i % 3) * 0.1, 0.02, 0.15, white, [Math.sin(i * 3) * 1.6, 0.02, Math.cos(i * 2) * 1.2], [0.2, i, 0.1]); g.add(p); } return g; },
  tiger() { // stylised tiger, body along +z
    const g = new THREE.Group(), o = mat(0xe8862a, 0.7), k = mat(0x1a1410, 0.8), w = mat(0xf4ece0, 0.8);
    g.add(sph(0.28, o, [0, 0.62, 0], [0.85, 0.75, 1.6]));
    for (let i = 0; i < 6; i++) g.add(box(0.5, 0.04, 0.05, k, [0, 0.72 + (i % 2) * 0.05, -0.3 + i * 0.13], [0, 0, 0.2]));
    const h = new THREE.Group(); h.position.set(0, 0.82, 0.5); g.add(h); g.userData.head = h;
    h.add(sph(0.2, o, [0, 0, 0.05], [1.05, 0.95, 1])); h.add(sph(0.1, w, [0, -0.06, 0.18], [1.1, 0.7, 0.8])); h.add(sph(0.03, k, [0, -0.01, 0.25]));
    for (const s of [-1, 1]) { h.add(sph(0.06, o, [s * 0.14, 0.17, 0], [1, 1, 0.5])); h.add(sph(0.025, mat(0xf2d000, 0.2), [s * 0.08, 0.05, 0.19])); h.add(sph(0.012, k, [s * 0.08, 0.05, 0.21])); }
    const m = sph(0.06, mat(0x5a0a0a, 0.8), [0, -0.12, 0.17], [1.2, 0.5, 0.8]); h.add(m); g.userData.mouth = m;
    for (const s of [-1, 1]) for (const z of [-0.3, 0.3]) { const l = cyl(0.07, 0.06, 0.5, o, [s * 0.15, 0.25, z]); g.add(l); }
    const tail = cyl(0.03, 0.02, 0.6, o, [0, 0.75, -0.65]); tail.rotation.x = -0.9; g.add(tail);
    return g;
  },
  board(text = '') { // classroom green board with chalk text
    const tex = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#2d5a3a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 40; i++) c.fillRect(Math.random() * w, Math.random() * h, 120, 3); c.fillStyle = '#f4f4ec'; c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; text.split('\n').forEach((l, i) => c.fillText(l, w / 2, 140 + i * 90)); });
    const g = new THREE.Group(); g.add(box(2.6, 1.2, 0.04, mat(0x6a4a2a, 0.6))); const s = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.1), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); s.position.z = 0.022; g.add(s); return g;
  },
  sign(text, bg = '#ffffff', fg = '#111111', w = 1.2, h = 0.4) { const tex = canvasTex(1024, Math.round(1024 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.font = `bold ${Math.round(H * 0.5)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); return m; },
};

// ---------------- sets ----------------
function room({ wall = 0xcfe0c8, wall2 = 0xbfd4b6, floor = 0xc9a27a, w = 7, d = 5, h = 2.9 } = {}) {
  const g = new THREE.Group();
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d + 4), new THREE.MeshStandardMaterial({ map: woodTexture(5), color: C(floor), roughness: 0.6 }));
  fl.material.map.wrapS = fl.material.map.wrapT = THREE.RepeatWrapping; fl.material.map.repeat.set(3, 3);
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  g.add(box(w, h, 0.1, mat(wall, 0.92), [0, h / 2, -d / 2]));
  g.add(box(0.1, h, d + 4, mat(wall2, 0.92), [-w / 2, h / 2, 0]));
  g.add(box(0.1, h, d + 4, mat(wall2, 0.92), [w / 2, h / 2, 0]));
  g.add(box(w, 0.1, 0.03, mat(0xffffff, 0.6), [0, 0.05, -d / 2 + 0.06]));   // skirting
  return g;
}
function windowPane(g, x, y, z, w = 1.2, h = 1.2, ry = 0) {
  const fr = mat(0xffffff, 0.5), wg = new THREE.Group(); wg.position.set(x, y, z); wg.rotation.y = ry; g.add(wg);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0xcfe8ff })); glass.position.z = 0.06; wg.add(glass);
  wg.add(box(w + 0.1, 0.06, 0.08, fr, [0, h / 2, 0.06])); wg.add(box(w + 0.1, 0.06, 0.08, fr, [0, -h / 2, 0.06])); wg.add(box(0.06, h, 0.08, fr, [-w / 2, 0, 0.06])); wg.add(box(0.06, h, 0.08, fr, [w / 2, 0, 0.06])); wg.add(box(0.04, h, 0.06, fr, [0, 0, 0.07]));
  return wg;
}
export const SETS = {
  home({ room: theme = 'b' } = {}) {
    const T = { b: [0xcfe0c8, 0xbfd4b6, 0x8a8f98, 0x2e8c86], c: [0xe3dcf2, 0xd8cfee, 0xd9736b, 0x6c5aa6], d: [0xf2e6d0, 0xe8d8bc, 0x3f6f8f, 0xb8703a] }[theme] || [0xcfe0c8, 0xbfd4b6, 0x8a8f98, 0x2e8c86];
    const g = room({ wall: T[0], wall2: T[1] });
    const sofa = PROPS.sofa(T[2]); sofa.position.set(-0.4, 0, -1.7); g.add(sofa);
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), mat(0xe8dcc6, 1)); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.3, 0.004, -0.6); rug.scale.y = 0.65; rug.receiveShadow = true; g.add(rug);
    const ct = PROPS.table(0.9, 0.5, 0.4, woodDark()); ct.position.set(-0.4, 0, -0.85); g.add(ct);
    const tg = PROPS.teaGlass(); tg.position.set(-0.55, 0.43, -0.85); g.add(tg);
    const tvs = box(1.5, 0.45, 0.4, wood(), [2.2, 0.225, -2.2]); g.add(tvs);
    const tv = PROPS.tv(false); tv.position.set(2.2, 0.85, -2.25); g.add(tv);
    const win = windowPane(g, -2.0, 1.6, -2.48, 1.3, 1.3);
    for (const s of [-1, 1]) g.add(box(0.35, 2.2, 0.05, fabric(T[3]), [-2.0 + s * 0.85, 1.6, -2.4]));
    const pl = PROPS.plant(); pl.position.set(3.0, 0, -2.0); g.add(pl);
    // dining corner (kitchen table) on the right
    const dt = PROPS.table(1.2, 0.75); dt.position.set(1.8, 0, 0.2); g.add(dt);
    for (const [x, z, r] of [[1.4, -0.3, 0], [2.2, -0.3, 0], [1.4, 0.7, Math.PI], [2.2, 0.7, Math.PI]]) { const c = PROPS.chair(); c.position.set(x, 0, z); c.rotation.y = r; g.add(c); }
    // wall art + clock
    const art = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), mat(0xf2c46a, 0.8)); art.position.set(0.6, 1.8, -2.44); g.add(art); g.add(box(0.96, 0.66, 0.03, woodDark(), [0.6, 1.8, -2.46]));
    const clock = cyl(0.18, 0.18, 0.04, mat(0xffffff, 0.4), [1.5, 2.2, -2.43], 32); clock.rotation.x = Math.PI / 2; g.add(clock);
    const lamp = new THREE.PointLight(0xffe2b8, 6, 6, 1.6); lamp.position.set(0, 2.5, 0); g.add(lamp);
    g.userData.anchors = { sofaL: [-0.85, 0, -1.6], sofaR: [0.05, 0, -1.6], tv: [2.2, 0.85, -2.25], center: [0, 0, 0], table: [1.8, 0, 0.2], chairA: [1.4, 0, -0.3], chairB: [2.2, 0, -0.3], chairC: [1.4, 0, 0.7], door: [-2.8, 0, 0.5], window: [-2.0, 0, -1.8] };
    g.userData.tv = tv; g.userData.sky = 0xcfe8ff; return g;
  },
  kitchen() {
    const g = room({ wall: 0xf4ead8, wall2: 0xeadcc4, floor: 0xd8c8b0 });
    g.add(box(4, 0.9, 0.6, mat(0xffffff, 0.5), [0, 0.45, -2.15])); g.add(box(4.02, 0.04, 0.62, mat(0x5a5a5a, 0.3), [0, 0.92, -2.15]));
    g.add(box(4, 0.7, 0.35, mat(0xffffff, 0.5), [0, 1.95, -2.3]));
    const st = box(0.6, 0.02, 0.5, mat(0x111111, 0.2), [-1, 0.95, -2.15]); g.add(st);
    const pan = cyl(0.14, 0.12, 0.05, mat(0x2a2a2a, 0.4), [-1, 0.99, -2.1]); g.add(pan);
    windowPane(g, 1.0, 1.65, -2.48, 1.1, 0.8);
    const dt = PROPS.table(1.1, 0.7); dt.position.set(0, 0, -0.3); g.add(dt);
    const pe = PROPS.plateEgg(); pe.position.set(0.1, 0.77, -0.2); g.add(pe);
    const tg = PROPS.teaGlass(); tg.position.set(-0.25, 0.77, -0.2); g.add(tg);
    for (const [x, z, r] of [[-0.35, 0.25, Math.PI], [0.35, 0.25, Math.PI], [0, -0.85, 0]]) { const c = PROPS.chair(); c.position.set(x, 0, z); c.rotation.y = r; g.add(c); }
    const lamp = new THREE.PointLight(0xffe2b8, 6, 6, 1.6); lamp.position.set(0, 2.4, 0); g.add(lamp);
    g.userData.anchors = { stove: [-1, 0, -1.6], chairFront: [0, 0, 0.25], chairL: [-0.35, 0, 0.25], chairR: [0.35, 0, 0.25], chairBack: [0, 0, -0.85], center: [0, 0, 0.6] };
    return g;
  },
  school({ board: text = '' } = {}) {
    const g = room({ wall: 0xf2ead2, wall2: 0xe6dcc0, floor: 0xb89a74, w: 8 });
    const b = PROPS.board(text); b.position.set(0, 1.55, -2.42); g.add(b);
    windowPane(g, -3.94, 1.6, -0.5, 1.4, 1.3, Math.PI / 2); windowPane(g, -3.94, 1.6, 1.4, 1.4, 1.3, Math.PI / 2);
    const td = box(1.3, 0.75, 0.6, wood(), [1.6, 0.375, -1.6]); g.add(td);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const d = PROPS.table(0.95, 0.5, 0.72); d.position.set(-1.6 + c * 1.6, 0, -0.3 + r * 1.25); g.add(d); const ch = PROPS.chair(); ch.position.set(-1.6 + c * 1.6, 0, 0.12 + r * 1.25); ch.rotation.y = Math.PI; g.add(ch); const bk = PROPS.book([0x2e6ea8, 0xc0392b, 0x27ae60][(r + c) % 3]); bk.position.set(-1.6 + c * 1.6 + 0.15, 0.76, -0.3 + r * 1.25); g.add(bk); }
    g.add(box(0.9, 2.1, 0.08, woodDark(), [3.2, 1.05, -2.42]));
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), mat(0xe30a17, 0.8)); flag.position.set(-1.9, 2.4, -2.44); g.add(flag);
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), mat(0xffffff, 0.8)); moon.position.set(-2.0, 2.4, -2.435); g.add(moon);
    const moon2 = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), mat(0xe30a17, 0.8)); moon2.position.set(-1.975, 2.4, -2.43); g.add(moon2);
    const lamp = new THREE.PointLight(0xfff2dc, 6, 7, 1.6); lamp.position.set(0, 2.6, 0); g.add(lamp);
    g.userData.anchors = { board: [0, 0, -1.9], teacher: [1.2, 0, -1.9], desk1: [-1.6, 0, 0.12], desk2: [0, 0, 0.12], desk3: [1.6, 0, 0.12], desk4: [-1.6, 0, 1.37], desk5: [0, 0, 1.37], door: [3.2, 0, -2.0], center: [0, 0, 0.7] };
    return g;
  },
  street() {
    const g = new THREE.Group();
    const road = box(40, 0.02, 4, mat(0x3a3d42, 0.9), [0, 0.0, 2.6]); g.add(road);
    for (let i = 0; i < 14; i++) g.add(box(1.2, 0.022, 0.12, mat(0xf4f4f4, 0.6), [-16 + i * 2.6, 0.012, 2.6]));
    g.add(box(40, 0.16, 3.4, mat(0xbfb8ac, 0.85), [0, 0.08, -1.0]));
    const cols = [0xe8b87a, 0xd98a6a, 0xf2e2c4, 0xa8c0d8, 0xe0d0a0, 0xc9a2a2];
    for (let i = 0; i < 8; i++) {
      const w = 3.2, h = 4 + (i % 3) * 1.6, x = -12 + i * 3.4;
      g.add(box(w, h, 2.5, mat(cols[i % cols.length], 0.85), [x, h / 2, -4.0]));
      for (let fy = 0; fy < Math.floor(h / 1.3); fy++) for (let fx = 0; fx < 3; fx++) g.add(box(0.5, 0.65, 0.05, mat(0x7aa4c8, 0.1, { metalness: 0.3 }), [x - 1 + fx, 1.3 + fy * 1.3, -2.73]));
      g.add(box(w + 0.2, 0.15, 2.7, mat(0x8a5a3a, 0.7), [x, h, -4.0]));
    }
    const door = box(0.9, 2.0, 0.06, woodDark(), [0.4, 1.08, -2.72]); g.add(door);
    for (let i = 0; i < 6; i++) { const t = new THREE.Group(); t.position.set(-10 + i * 4.2, 0.16, -0.6); t.add(cyl(0.07, 0.1, 1.6, woodDark(), [0, 0.8, 0])); for (let k = 0; k < 5; k++) t.add(sph(0.45, mat(0x4a9a4a, 0.8), [Math.sin(k * 2) * 0.3, 1.9 + (k % 2) * 0.3, Math.cos(k * 2) * 0.3])); g.add(t); }
    for (let i = 0; i < 4; i++) { const l = new THREE.Group(); l.position.set(-8 + i * 6, 0.16, 0.5); l.add(cyl(0.04, 0.05, 3, mat(0x2a2a2a, 0.5), [0, 1.5, 0])); l.add(sph(0.15, new THREE.MeshBasicMaterial({ color: 0xfff2c0 }), [0, 3.0, 0])); g.add(l); }
    const car = PROPS.car(0x2e6ea8); car.position.set(-4, 0, 3.4); g.add(car);
    g.userData.anchors = { center: [0, 0.16, 0], door: [0.4, 0.16, -2.3], left: [-2, 0.16, 0], right: [2, 0.16, 0], road: [0, 0, 2.6] };
    g.userData.outdoor = true; return g;
  },
  park() {
    const g = new THREE.Group();
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat(0x6fb04a, 0.95)); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; g.add(grass);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(2, 40), mat(0xd8c8a0, 0.9)); path.rotation.x = -Math.PI / 2; path.position.y = 0.005; path.receiveShadow = true; g.add(path);
    for (let i = 0; i < 10; i++) { const t = new THREE.Group(); t.position.set((i % 2 ? 1 : -1) * (3 + (i % 3)), 0, -8 + i * 1.8); t.add(cyl(0.1, 0.14, 2, woodDark(), [0, 1, 0])); for (let k = 0; k < 6; k++) t.add(sph(0.6, mat(k % 2 ? 0x3d8a3a : 0x52a04a, 0.8), [Math.sin(k * 2) * 0.4, 2.3 + (k % 2) * 0.4, Math.cos(k * 2) * 0.4])); g.add(t); }
    const bench = new THREE.Group(); bench.add(box(1.6, 0.06, 0.45, wood(), [0, 0.45, 0])); bench.add(box(1.6, 0.4, 0.05, wood(), [0, 0.7, -0.22])); for (const s of [-1, 1]) bench.add(box(0.06, 0.45, 0.45, mat(0x2a2a2a, 0.5), [s * 0.7, 0.22, 0])); bench.position.set(-1.6, 0, -0.8); g.add(bench);
    g.userData.anchors = { center: [0, 0, 0], bench: [-1.6, 0, -0.75], benchL: [-2.0, 0, -0.75], benchR: [-1.2, 0, -0.75] };
    g.userData.outdoor = true; return g;
  },
  sky() { // open sky for planes; ocean far below
    const g = new THREE.Group();
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), mat(0x2a6a9a, 0.25, { metalness: 0.3 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -60; g.add(sea);
    for (let i = 0; i < 16; i++) { const c = PROPS.cloud(1 + (i % 4) * 0.6); c.position.set(-60 + (i * 37) % 120, -8 + (i % 5) * 5, -30 + (i * 23) % 60); g.add(c); }
    g.userData.anchors = { center: [0, 0, 0] }; g.userData.outdoor = true; g.userData.noGround = true; return g;
  },
  cabin() { // inside an airliner: rows of seats, round windows on both sides
    const g = new THREE.Group();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 14, 40, 1, true), mat(0xeef0f2, 0.6)); tube.material.side = THREE.BackSide; tube.rotation.x = Math.PI / 2; tube.position.y = 1.2; g.add(tube);
    const fl = box(3.0, 0.05, 14, mat(0x4a5560, 0.9), [0, -0.0, 0]); g.add(fl);
    for (let r = 0; r < 9; r++) for (const sx of [-1, 1]) for (let s = 0; s < 2; s++) {
      const x = sx * (0.55 + s * 0.55), z = 4 - r * 1.0;
      g.add(box(0.5, 0.12, 0.5, mat(0x2a3d6a, 0.8), [x, 0.45, z])); g.add(box(0.5, 0.75, 0.1, mat(0x2a3d6a, 0.8), [x, 0.85, z - 0.25])); g.add(box(0.3, 0.12, 0.09, mat(0xf4f4f4, 0.8), [x, 1.12, z - 0.25]));
    }
    for (let r = 0; r < 12; r++) for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); w.scale.y = 1.35; w.position.set(sx * 1.6, 1.25, 5 - r * 0.9); w.rotation.y = -sx * Math.PI / 2 * 0.85; g.add(w); }
    g.add(box(3.0, 0.1, 14, mat(0xffffff, 0.6), [0, 2.4, 0]));
    const lamp = new THREE.PointLight(0xfff6e8, 8, 10, 1.4); lamp.position.set(0, 2.2, 0); g.add(lamp);
    g.userData.anchors = { aisle: [0, 0, 1.5], seatL: [-0.55, 0, 2.0], seatR: [0.55, 0, 2.0], center: [0, 0, 2.5] };
    return g;
  },
  crash() { // crash site in a field, smoke, wreck
    const g = SETS.park(); const w = PROPS.wreck(); w.position.set(1.5, 0, -2.5); g.add(w); const s = PROPS.smoke(); s.position.set(1.5, 0.8, -2.8); s.rotation.y = 0.4; g.add(s);
    g.userData.anchors = { ...g.userData.anchors, wreck: [1.5, 0, -2.0], ground: [0.2, 0, -0.6] }; return g;
  },
  shop() {
    const g = room({ wall: 0xf4f0e6, wall2: 0xe8e0d0, floor: 0xd0c4b0 });
    for (let s = 0; s < 3; s++) { const sh = new THREE.Group(); sh.position.set(-2 + s * 2, 0, -2.2); for (let y = 0; y < 4; y++) { sh.add(box(1.6, 0.04, 0.4, wood(), [0, 0.4 + y * 0.45, 0])); for (let k = 0; k < 6; k++) sh.add(box(0.18, 0.3, 0.2, mat([0xd64541, 0xf2a900, 0x2e8c5a, 0x2e6ea8][(k + y + s) % 4], 0.6), [-0.65 + k * 0.26, 0.57 + y * 0.45, 0])); } g.add(sh); }
    const counter = box(2.2, 1.0, 0.6, wood(), [1.6, 0.5, 0.2]); g.add(counter);
    const gt = PROPS.guitar(); gt.position.set(-2.6, 1.0, -1.6); gt.rotation.z = 0.15; g.add(gt);
    g.userData.anchors = { counter: [1.6, 0, 0.8], center: [0, 0, 0.4], shelf: [0, 0, -1.6] }; return g;
  },
};
