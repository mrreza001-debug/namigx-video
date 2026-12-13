// kit.js — classical architecture, furniture, vehicles and painted skies for the film sets.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { stoneTex, woodTex, painted, flat, rng, D, shade, ciniTex, carpetTex } from '/engine/src/paint.js';

export const V = (...a) => new THREE.Vector3(...a);
export const HDR = (r, g, b) => new THREE.Color().setRGB(r, g, b);
const cache = {};
export const mat = c => cache[c] ||= flat(c);
export const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });

export function add(g, geo, m, x = 0, y = 0, z = 0, cast = true) {
  const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o;
}
export const rbox = (g, w, h, d, m, x, y, z, r = .06) => add(g, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z);
export const cyl = (g, r0, r1, h, m, x, y, z, seg = 20) => add(g, new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y, z);
export const ball = (g, r, m, x, y, z) => add(g, new THREE.SphereGeometry(r, 24, 16), m, x, y, z);
export const torus = (g, r, t, m, x, y, z, arc = Math.PI * 2) => add(g, new THREE.TorusGeometry(r, t, 10, 48, arc), m, x, y, z);
export const lathe = (g, pts, m, x, y, z, seg = 24) => add(g, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), m, x, y, z);

function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
}
export const canvasMat = (w, h, draw, rep) => new THREE.MeshLambertMaterial({ map: canvasTex(w, h, draw, rep) });
export const canvasBasic = (w, h, draw, o = {}) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), ...o });

// ---------- surfaces ----------
export function marbleFloor(g, w, d, a = '#ece4d6', b = '#3d6f8f', tile = 1.1) {
  const m = canvasMat(512, 512, (c, W) => {
    const R = rng(5);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const col = (i + j) % 2 ? b : a; c.fillStyle = col; c.fillRect(i * 256, j * 256, 256, 256);
      c.strokeStyle = shade(col, 1.18); c.lineWidth = 2; for (let k = 0; k < 7; k++) { let x = i * 256 + R() * 256, y = j * 256 + R() * 256; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 4; s++) { x += (R() - .5) * 90; y += R() * 40; c.lineTo(x, y); } c.stroke(); }
      c.strokeStyle = '#c99b3a'; c.lineWidth = 6; c.strokeRect(i * 256 + 3, j * 256 + 3, 250, 250);
    }
  }, [w / tile / 2, d / tile / 2]);
  const f = add(g, new THREE.PlaneGeometry(w, d), m, 0, 0, 0, false); f.rotation.x = -Math.PI / 2; return f;
}
export function parquet(g, w, d, base = '#a96f3f') { const f = add(g, new THREE.PlaneGeometry(w, d), painted(woodTex({ base, rep: [w / 4, d / 4] })), 0, 0, 0, false); f.rotation.x = -Math.PI / 2; return f; }
export function rug(g, w, d, x, z, base = '#a8303e') { const f = add(g, new THREE.PlaneGeometry(w, d), painted(carpetTex({ base, band: '#e0b04a', rep: [1, 1] })), x, .012, z, false); f.rotation.x = -Math.PI / 2; return f; }

// damask wallpaper
export function damask(base, motif, rx = 8, ry = 3) {
  return canvasMat(256, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    c.fillStyle = shade(base, 1.07); c.fillRect(0, 0, 40, h);
    c.strokeStyle = motif; c.fillStyle = motif; c.lineWidth = 6; c.lineCap = 'round';
    for (const [x, y] of [[148, 128], [148, 384]]) {
      c.beginPath(); c.ellipse(x, y - 30, 14, 34, 0, 0, 6.29); c.fill();
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 34, y - 4, 12, 30, s * .9, 0, 6.29); c.fill(); c.beginPath(); c.moveTo(x, y + 20); c.bezierCurveTo(x + s * 70, y + 30, x + s * 66, y + 80, x + s * 28, y + 62); c.stroke(); }
      c.beginPath(); c.arc(x, y + 30, 11, 0, 6.29); c.fill();
    }
  }, [rx, ry]);
}
// a full classical column: stepped base, fluted tapered shaft, capital with gold ring and abacus
export function column(g, x, z, h = 6, r = .34, col = '#f0e7d6', gold = '#d9a441') {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  rbox(grp, r * 3, .28, r * 3, '#c9bda6', 0, .14, 0);
  torus(grp, r * 1.18, r * .2, col, 0, .36, 0).rotation.x = Math.PI / 2;
  const geo = new THREE.CylinderGeometry(r * .86, r, h - .9, 48, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), a = Math.atan2(Z, X), k = 1 - .07 * Math.pow(Math.abs(Math.sin(a * 10)), .5); p.setX(i, X * k); p.setZ(i, Z * k); }
  geo.computeVertexNormals(); add(grp, geo, col, 0, .4 + (h - .9) / 2, 0);
  torus(grp, r * .9, r * .12, gold, 0, h - .5, 0).rotation.x = Math.PI / 2;
  lathe(grp, [[0, 0], [r * .9, 0], [r, .1], [r * 1.4, .28], [0, .28]], col, 0, h - .48, 0);
  for (const s of [-1, 1]) torus(grp, r * .34, r * .12, gold, s * r * 1.05, h - .28, r * .9);
  rbox(grp, r * 3.1, .2, r * 3.1, col, 0, h - .1, 0, .03);
  return grp;
}
// wall with tall arched windows onto a painted sky, pilasters, cornice and wainscot
export function classicWall(g, { w = 20, h = 8, z = -6, wallMat, trim = '#efe6d2', gold = '#d9a441', wins = [-4.5, 0, 4.5], winW = 2.1, winH = 3.4, sill = 1.2, view = 'day', dado = '#8a5a3c', curtain } = {}) {
  add(g, new THREE.PlaneGeometry(w, h), wallMat || mat('#c9b7d8'), 0, h / 2, z, false);
  const sky = canvasBasic(512, 768, (c, W, H) => paintView(c, W, H, view));
  for (const x of wins) {
    const s = new THREE.Shape(); const a = winW / 2, top = winH - a;
    s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, top); s.absarc(0, top, a, 0, Math.PI, false); s.lineTo(-a, 0);
    const geo = new THREE.ShapeGeometry(s, 24), uv = geo.attributes.uv, pp = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) + a) / winW, pp.getY(i) / winH);
    add(g, geo, sky, x, sill, z + .02, false);
    torus(g, a + .07, .11, trim, x, sill + top, z + .08, Math.PI);
    torus(g, a + .24, .035, gold, x, sill + top, z + .08, Math.PI);
    for (const s2 of [-1, 1]) rbox(g, .2, top, .18, trim, x + s2 * (a + .07), sill + top / 2, z + .1);
    rbox(g, winW + .6, .16, .42, trim, x, sill - .06, z + .2);
    rbox(g, .07, winH - .06, .06, trim, x, sill + winH / 2 - .04, z + .06, .02);
    for (const yy of [top * .5, top]) rbox(g, winW, .07, .06, trim, x, sill + yy, z + .06, .02);
    rbox(g, .26, .34, .2, gold, x, sill + winH + .12, z + .14);
    if (curtain) for (const s2 of [-1, 1]) {
      const cg = new THREE.PlaneGeometry(winW * .42, winH + .25, 24, 8), cp = cg.attributes.position;
      for (let i = 0; i < cp.count; i++) { const X = cp.getX(i), Y = cp.getY(i); const pinch = 1 - .45 * Math.exp(-Math.pow((Y + winH * .12) / .45, 2)); cp.setX(i, X * pinch + s2 * (1 - pinch) * winW * .16); cp.setZ(i, Math.sin(X * 24) * .07); }
      cg.computeVertexNormals(); const cm = add(g, cg, curtain, x + s2 * winW * .42, sill + winH / 2 + .05, z + .34); cm.material.side = THREE.DoubleSide;
      torus(g, .13, .035, gold, x + s2 * winW * .52, sill + winH * .38, z + .4);
    }
  }
  // pilasters between windows
  const xs = [wins[0] - 1.7, wins[wins.length - 1] + 1.7];
  for (const x of xs) { rbox(g, .5, h - 1.4, .2, trim, x, (h - 1.4) / 2 + .2, z + .1); rbox(g, .74, .22, .3, gold, x, h - 1.15, z + .14); rbox(g, .7, .4, .28, trim, x, .2, z + .14);
    for (const dx of [-.12, 0, .12]) rbox(g, .05, h - 2.2, .04, '#d8ccb4', x + dx, (h - 1.4) / 2 + .2, z + .21, .01); }
  rbox(g, w, .28, .4, trim, 0, h - .86, z + .2); rbox(g, w, .1, .5, gold, 0, h - .66, z + .25);
  for (let x = -w / 2 + .2; x < w / 2; x += .34) rbox(g, .16, .16, .2, trim, x, h - 1.08, z + .14, .02);
  if (dado) { const dm = painted(woodTex({ base: dado, rep: [w / 3, .4], vertical: true }));
    const segs = []; let from = -w / 2; for (const x of wins) { if (sill < 1) { segs.push([from, x - winW / 2 - .2]); from = x + winW / 2 + .2; } } segs.push([from, w / 2]);
    for (const [p0, p1] of segs) { rbox(g, p1 - p0, .95, .1, dm, (p0 + p1) / 2, .48, z + .05); rbox(g, p1 - p0, .09, .18, gold, (p0 + p1) / 2, .99, z + .09); } }
}
// painted views (colours go through D so they display as written)
export function paintView(c, W, H, kind) {
  const night = kind === 'night', dusk = kind === 'dusk';
  const gr = c.createLinearGradient(0, 0, 0, H);
  const stops = night ? ['#101a4a', '#28357a', '#5560a8'] : dusk ? ['#3a3a8a', '#d86a7a', '#ffc07a'] : ['#4f97e0', '#8cc4f2', '#e8f4ff'];
  stops.forEach((s, i) => gr.addColorStop(i / 2, D(s))); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  const R = rng(11);
  if (night) { c.fillStyle = D('#ffffff'); for (let i = 0; i < 90; i++) { c.globalAlpha = .4 + R() * .6; c.beginPath(); c.arc(R() * W, R() * H * .6, 1 + R() * 1.6, 0, 6.29); c.fill(); } c.globalAlpha = 1; c.fillStyle = D('#fff6d0'); c.beginPath(); c.arc(W * .72, H * .2, W * .09, 0, 6.29); c.fill(); }
  else for (let i = 0; i < 6; i++) { c.fillStyle = D('#ffffff'); const x = R() * W, y = H * (.08 + R() * .35); for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + k * 18 - 40, y + Math.sin(k * 2) * 8, 34, 20, 0, 0, 6.29); c.fill(); } }
  const hill = night ? '#1c2560' : dusk ? '#4a2f62' : '#7fb08a';
  c.fillStyle = D(hill); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 32) c.lineTo(x, H * .74 - Math.sin(x * .013) * H * .05 - R() * 10); c.lineTo(W, H); c.fill();
  // domes, minarets, houses
  const stone = night ? '#141c48' : dusk ? '#2f2050' : '#d9cbb2', roof = night ? '#202a5e' : dusk ? '#452a58' : '#b5563f';
  for (let x = -20, i = 0; x < W; i++) {
    const w = 50 + R() * 60, h = H * (.07 + R() * .09), y = H * .86;
    c.fillStyle = D(stone); c.fillRect(x, y - h, w, h + H * .2);
    if (i % 3 === 0) { c.fillStyle = D(night ? '#253068' : '#6c8fb0'); c.beginPath(); c.arc(x + w / 2, y - h, w * .45, Math.PI, 0); c.fill(); c.fillRect(x + w / 2 - 2, y - h - w * .45 - 22, 4, 22); c.fillStyle = D(stone); c.fillRect(x + w + 8, y - h - H * .13, 10, H * .2); c.beginPath(); c.moveTo(x + w + 6, y - h - H * .13); c.lineTo(x + w + 13, y - h - H * .19); c.lineTo(x + w + 20, y - h - H * .13); c.fill(); }
    else { c.fillStyle = D(roof); c.beginPath(); c.moveTo(x - 5, y - h); c.lineTo(x + w / 2, y - h - 26); c.lineTo(x + w + 5, y - h); c.fill(); }
    c.fillStyle = D(night || dusk ? '#ffd878' : '#5a6f98'); for (let wy = y - h + 12; wy < y + 40; wy += 26) for (let wx = x + 8; wx < x + w - 10; wx += 20) if (R() < .7) { c.beginPath(); c.roundRect(wx, wy, 9, 14, [5, 5, 0, 0]); c.fill(); }
    x += w + 12;
  }
  c.fillStyle = D(night ? '#1a2a66' : dusk ? '#7a5590' : '#3f8fbe'); c.fillRect(0, H * .93, W, H * .07);
  c.fillStyle = D('#ffffff', .5); for (let i = 0; i < 60; i++) c.fillRect(R() * W, H * (.935 + R() * .06), 14, 2);
}
// big painted sky behind outdoor sets
export function skyDrum(g, kind = 'day', r = 34) {
  const t = canvasTex(2048, 1024, (c, W, H) => paintView(c, W, H, kind)); t.repeat.set(2, 1);
  const m = add(g, new THREE.CylinderGeometry(r, r, 34, 64, 1, true, Math.PI * .5, Math.PI), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide }), 0, 12.5, 6, false);
  return m;
}
// classical facade row: stone storeys, arched shopfronts, framed windows, balconies, cornices
export function facade(g, x, z, w = 4.4, base = '#e2c9a0', floors = 3, sign, signCol = '#1f5c52') {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  const H = 3.2 + floors * 2.2;
  add(grp, new THREE.BoxGeometry(w - .08, H, .6), painted(stoneTex({ base, rep: [w / 3, H / 3] })), 0, H / 2, -.3, false);
  // shopfront arch with glass, door
  const a = w * .36;
  const gm = canvasBasic(256, 256, (c, W) => { const gr = c.createLinearGradient(0, 0, W, W); gr.addColorStop(0, D('#2c3e66')); gr.addColorStop(.5, D('#6b87b8')); gr.addColorStop(1, D('#22304f')); c.fillStyle = gr; c.fillRect(0, 0, W, W); c.fillStyle = D('#ffffff', .18); c.fillRect(40, 0, 26, W); });
  add(grp, new THREE.PlaneGeometry(a * 2, 2.0), gm, 0, 1.0, .01, false);
  const half = new THREE.CircleGeometry(a, 32, 0, Math.PI); const hm = add(grp, half, gm, 0, 2.0, .01, false); hm.scale.y = .55;
  const tr = torus(grp, a + .06, .09, '#f4ecd8', 0, 2.0, .06, Math.PI); tr.scale.y = .57;
  for (const s of [-1, 1]) { rbox(grp, .18, 2.0, .16, '#f4ecd8', s * (a + .06), 1.0, .06); rbox(grp, .06, 2.0, .06, '#7a4a30', s * a * .34, 1.0, .05); }
  rbox(grp, a * 2.4, .16, .3, '#b9a58a', 0, .08, .1);
  if (sign) { const sm = canvasBasic(512, 96, (c, W, h) => { c.fillStyle = D(signCol); c.fillRect(0, 0, W, h); c.strokeStyle = D('#e8c060'); c.lineWidth = 8; c.strokeRect(6, 6, W - 12, h - 12); c.fillStyle = D('#ffe9b0'); c.font = '54px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sign, W / 2, h / 2 + 4); });
    add(grp, new THREE.PlaneGeometry(w * .8, w * .15), sm, 0, 3.0, .08, false); }
  for (let f = 0; f < floors; f++) {
    const y = 3.5 + f * 2.2;
    rbox(grp, w, .16, .32, '#f4ecd8', 0, y - .06, .1);
    for (const s of [-1, 1]) {
      const wx = s * w * .24;
      add(grp, new THREE.PlaneGeometry(w * .22, 1.3), gm, wx, y + .95, .01, false);
      rbox(grp, w * .28, .14, .2, '#f4ecd8', wx, y + 1.66, .08);
      torus(grp, w * .11, .05, '#d9a441', wx, y + 1.73, .08, Math.PI);
      for (const s2 of [-1, 1]) rbox(grp, .08, 1.36, .1, '#f4ecd8', wx + s2 * w * .12, y + .95, .06);
      rbox(grp, .04, 1.3, .03, '#f4ecd8', wx, y + .95, .03, .01);
      if (f === 0) { rbox(grp, w * .34, .1, .5, '#e9dfc8', wx, y + .2, .25); rbox(grp, w * .34, .05, .05, '#2a2638', wx, y + .72, .48, .02); for (let k = -3; k <= 3; k++) lathe(grp, [[.02, 0], [.045, .12], [.02, .26], [.03, .48]], '#2a2638', wx + k * w * .048, y + .24, .48, 8); }
    }
  }
  rbox(grp, w + .1, .34, .6, '#f4ecd8', 0, H, 0); rbox(grp, w, .14, .7, '#d9a441', 0, H + .22, 0);
  return grp;
}
export function lampPost(g, x, z, lit = false) {
  lathe(g, [[0, 0], [.2, 0], [.16, .12], [.07, .2], [.06, .9], [.09, .96], [.045, 1.05], [.035, 3.0], [.07, 3.06], [0, 3.06]], '#22302f', x, 0, z, 16);
  for (const s of [-1, 1]) { const t = torus(g, .22, .025, '#22302f', x + s * .22, 2.9, z, Math.PI); t.rotation.z = Math.PI;
    lathe(g, [[0, 0], [.1, .02], [.17, .3], [.19, .32], [0, .46]], lit ? basic(HDR(2.6, 1.9, .8)) : '#dfe9f0', x + s * .44, 2.5, z, 12); }
  ball(g, .09, '#d9a441', x, 3.18, z);
}
export function tree(g, x, z, s = 1, leaf = '#4f9a5a') {
  const R = rng(Math.round(x * 31 + z * 7 + 100));
  lathe(g, [[0, 0], [.3 * s, 0], [.17 * s, .3 * s], [.13 * s, 1.6 * s], [0, 1.9 * s]], '#7a5236', x, 0, z, 12);
  for (let i = 0; i < 4; i++) { const b = cyl(g, .035 * s, .06 * s, .8 * s, '#7a5236', x + (R() - .5) * .5 * s, 1.8 * s, z, 8); b.rotation.z = (R() - .5) * 1.4; }
  const cols = [leaf, shade(leaf, 1.18), shade(leaf, .82)];
  for (let i = 0; i < 26; i++) { const a = R() * 6.29, r = Math.sqrt(R()) * 1.05 * s; add(g, new THREE.IcosahedronGeometry((.28 + R() * .2) * s, 1), cols[i % 3], x + Math.cos(a) * r, (2.35 + (R() - .5) * 1.0) * s, z + Math.sin(a) * r * .6); }
}
export function fountain(g, x, z) {
  lathe(g, [[0, 0], [1.3, 0], [1.4, .12], [1.25, .2], [1.3, .55], [1.45, .62], [1.3, .68], [1.15, .5], [0, .5]], '#e9e0cc', x, 0, z, 40);
  const w = add(g, new THREE.CircleGeometry(1.15, 40), '#4fa8d8', x, .57, z, false); w.rotation.x = -Math.PI / 2;
  lathe(g, [[0, 0], [.25, 0], [.14, .2], [.1, .9], [.55, 1.15], [.6, 1.22], [.1, 1.2], [.07, 1.6], [.2, 1.72], [0, 1.9]], '#e9e0cc', x, .5, z, 32);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.29; const t = torus(g, .28, .014, basic(D('#dff4ff')), x + Math.cos(a) * .72, 1.52, z + Math.sin(a) * .72, Math.PI); t.rotation.y = -a; }
}
export function bench(g, x, z) {
  for (let i = 0; i < 4; i++) rbox(g, 2.2, .07, .13, '#a86b3c', x, .5, z - .24 + i * .16, .02);
  for (let i = 0; i < 3; i++) rbox(g, 2.2, .12, .06, '#a86b3c', x, .72 + i * .17, z - .36, .02);
  for (const s of [-1, 1]) { const t = torus(g, .26, .045, '#22302f', x + s * 1.05, .28, z, Math.PI); t.rotation.y = Math.PI / 2; torus(g, .14, .035, '#22302f', x + s * 1.05, .78, z - .1).rotation.y = Math.PI / 2; rbox(g, .07, 1.15, .07, '#22302f', x + s * 1.05, .58, z - .38); }
}
export function chandelier(g, x, y, z, s = 1) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.scale.setScalar(s); g.add(grp);
  cyl(grp, .02, .02, 2.4, '#d9a441', 0, 1.5, 0, 8);
  lathe(grp, [[0, -.35], [.08, -.3], [.05, -.15], [.18, 0], [.06, .1], [.1, .3], [0, .35]], '#d9a441', 0, 0, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.29, cx = Math.cos(a), cz = Math.sin(a);
    const t = torus(grp, .32, .022, '#d9a441', cx * .36, 0, cz * .36, Math.PI); t.rotation.set(0, -a, Math.PI);
    cyl(grp, .05, .03, .08, '#d9a441', cx * .68, .04, cz * .68, 10); cyl(grp, .025, .025, .16, '#fff7e8', cx * .68, .15, cz * .68, 8);
    const f = ball(grp, .045, basic(HDR(3.2, 2.2, .8)), cx * .68, .28, cz * .68); f.scale.y = 1.7; f.castShadow = false;
    add(grp, new THREE.OctahedronGeometry(.05), basic(D('#e8f6ff')), cx * .5, -.34, cz * .5, false).scale.y = 1.8; }
  return grp;
}
export function sofa(g, x, z, col = '#b8404a', w = 2.4) {
  const c2 = shade(col, 1.15);
  rbox(g, w, .34, .9, col, x, .36, z, .12); rbox(g, w, .9, .26, col, x, .9, z - .42, .13);
  for (const s of [-1, 1]) { rbox(g, .3, .55, .95, col, x + s * w / 2, .55, z, .14); cyl(g, .17, .17, .95, c2, x + s * w / 2, .84, z, 20).rotation.x = Math.PI / 2; }
  for (const s of [-1, 1]) rbox(g, w / 2 - .1, .2, .74, c2, x + s * (w / 4 - .02), .6, z + .06, .09);
  for (let i = -2; i <= 2; i++) ball(g, .035, '#e8b23e', x + i * w * .17, 1.05, z - .27);
  torus(g, .5, .05, '#d9a441', x, 1.34, z - .42, Math.PI).scale.y = .5;
  for (const s of [-1, 1]) for (const d of [-.34, .34]) lathe(g, [[.02, 0], [.07, .06], [.04, .12], [.08, .2]], '#d9a441', x + s * (w / 2 - .1), 0, z + d, 12);
}
export function table(g, x, z, r = .8, h = .78, col = '#8a532f') {
  lathe(g, [[0, h - .08], [r, h - .08], [r + .04, h - .03], [r, h], [0, h]], col, x, 0, z, 40);
  lathe(g, [[0, 0], [r * .5, 0], [r * .45, .08], [.09, .14], [.14, .34], [.07, .5], [.12, h - .08], [0, h - .08]], col, x, 0, z, 24);
}
export function fireplace(g, x, z) {
  rbox(g, 2.4, .18, .7, '#efe6d6', x, 1.48, z + .2); rbox(g, 2.1, .12, .55, '#d9a441', x, 1.34, z + .18);
  for (const s of [-1, 1]) column(g, x + s * .9, z + .28, 1.3, .1);
  add(g, new THREE.PlaneGeometry(1.5, 1.1), '#241a22', x, .58, z + .06, false);
  torus(g, .75, .09, '#efe6d6', x, .62, z + .14, Math.PI).scale.y = .8;
  const fl = []; for (let i = 0; i < 5; i++) { const f = add(g, new THREE.ConeGeometry(.12, .42 - Math.abs(i - 2) * .08, 8), basic(HDR(3, 1.3, .25)), x - .36 + i * .18, .3 - Math.abs(i - 2) * .03, z + .2, false); fl.push(f); }
  for (const s of [-1, 1]) cyl(g, .07, .07, .9, '#5a3424', x + s * .1, .1, z + .26, 10).rotation.z = Math.PI / 2 + s * .25;
  // gold mirror above
  const m = add(g, new THREE.CircleGeometry(.62, 40), canvasBasic(128, 128, (c) => { const gr = c.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, D('#8fb4d8')); gr.addColorStop(1, D('#dcecf8')); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); }), x, 2.6, z + .08, false); m.scale.y = 1.25;
  torus(g, .66, .09, '#d9a441', x, 2.6, z + .1).scale.y = 1.25; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.29; ball(g, .06, '#e8b23e', x + Math.cos(a) * .72, 2.6 + Math.sin(a) * .9, z + .1); }
  return fl;
}
// a grand bed with carved headboard; returns the movable parts
export function bed(g, x, z, col = '#3d6fa8') {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  const wood = '#7a4a2c';
  rbox(grp, 2.3, .34, 2.6, wood, 0, .42, 0, .1); rbox(grp, 2.16, .26, 2.46, '#f7f2e8', 0, .7, 0, .12);
  rbox(grp, 2.3, .66, 1.5, col, 0, .68, .58, .2); rbox(grp, 2.32, .14, .34, '#f7f2e8', 0, 1.02, -.18, .06);
  for (let i = -2; i <= 2; i++) rbox(grp, .06, .04, 1.45, shade(col, 1.3), i * .42, 1.02, .6, .02);
  rbox(grp, 2.4, 1.3, .18, wood, 0, 1.0, -1.34, .08); const t = torus(grp, 1.0, .1, wood, 0, 1.62, -1.34, Math.PI); t.scale.y = .5; const t2 = torus(grp, .8, .03, '#d9a441', 0, 1.66, -1.22, Math.PI); t2.scale.y = .5;
  for (const s of [-1, 1]) { for (const zz of [-1.34, 1.3]) { const hh = zz < 0 ? 2.0 : 1.2; lathe(grp, [[0, 0], [.1, 0], [.13, .1], [.08, .2], [.09, hh - .25], [.13, hh - .15], [.06, hh - .08], [.12, hh + .02], [0, hh + .1]], wood, s * 1.2, 0, zz, 16); ball(grp, .08, '#d9a441', s * 1.2, hh + .16, zz); } }
  for (const s of [-1, 1]) rbox(grp, .8, .24, .45, '#ffffff', s * .5, .94, -.9, .11);
  return grp;
}
export function bookshelf(g, x, z, w = 1.8, h = 2.8) {
  rbox(g, w + .16, h, .12, '#6a3f26', x, h / 2, z - .16);
  const R = rng(Math.round(x * 13) + 50), cols = ['#b8404a', '#2f7a6a', '#e0a43a', '#4a5fa8', '#7a4a8a', '#d8d0c0'];
  for (let y = .3; y < h - .3; y += .5) { rbox(g, w, .06, .34, '#8a5634', x, y, z); for (let bx = -w / 2 + .1; bx < w / 2 - .1;) { const bw = .06 + R() * .07, bh = .28 + R() * .14; rbox(g, bw, bh, .24, cols[Math.floor(R() * cols.length)], x + bx + bw / 2, y + .03 + bh / 2, z + .01, .012); bx += bw + .012; } }
  for (const s of [-1, 1]) rbox(g, .1, h, .42, '#6a3f26', x + s * (w / 2 + .06), h / 2, z); rbox(g, w + .34, .16, .52, '#d9a441', x, h + .04, z);
}
export function globe(g, x, y, z) { ball(g, .2, '#3f8fbe', x, y + .34, z); const R = rng(4); for (let i = 0; i < 8; i++) { const a = R() * 6.29, b = (R() - .5) * 2; const s = ball(g, .07, '#4f9a5a', x + Math.cos(a) * Math.cos(b) * .16, y + .34 + Math.sin(b) * .16, z + Math.sin(a) * Math.cos(b) * .16); s.scale.setScalar(.8); } torus(g, .24, .016, '#d9a441', x, y + .34, z).rotation.z = .4; lathe(g, [[0, 0], [.14, 0], [.03, .05], [.03, .12], [0, .12]], '#d9a441', x, y, z); }
export function clockFace(g, x, y, z, r = .5) {
  const m = canvasBasic(256, 256, (c) => { c.fillStyle = D('#fbf5e4'); c.beginPath(); c.arc(128, 128, 126, 0, 6.29); c.fill(); c.strokeStyle = c.fillStyle = D('#1f2440'); c.font = '30px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.29 - 1.5708; c.fillText(String(i), 128 + Math.cos(a) * 98, 130 + Math.sin(a) * 98); } c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(128, 128); c.lineTo(172, 108); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(128, 128); c.lineTo(118, 50); c.stroke(); });
  add(g, new THREE.CircleGeometry(r, 40), m, x, y, z + .05, false); torus(g, r + .05, .08, '#d9a441', x, y, z + .05);
}

// ---------- vehicles ----------
function wheel(g, x, y, z, r = .34, iron = true) {
  const w = new THREE.Group(); w.position.set(x, y, z); g.add(w);
  torus(w, r * .76, r * .26, '#1e1c26', 0, 0, 0); torus(w, r * .54, r * .07, '#e8ecf4', 0, 0, .07);
  if (iron) { for (let i = 0; i < 5; i++) { const s = rbox(w, r * .15, r * 1.02, .05, '#cfd4e0', 0, 0, .06, .015); s.rotation.z = i / 5 * Math.PI * 2; } ball(w, r * .16, '#d9a441', 0, 0, .1); }
  return w;
}
const side = (pts, depth, bevel = .08) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 2 ? s.lineTo(...p) : s.quadraticCurveTo(...p); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 16 }); g.translate(0, 0, -depth / 2); return g; };
// low wedge sports car, side view (nose to -x)
export function sportsCar(g, x, z, col = '#f0b41e') {
  const c = new THREE.Group(); c.position.set(x, 0, z); g.add(c);
  add(c, side([[-2.1, .3], [-2.12, .5], [-1.3, .7, -.55, .82], [.1, 1.18, .75, 1.16], [1.35, .98, 2.05, .92], [2.14, .72], [2.1, .32], [1.75, .28], [1.45, .66, 1.1, .28], [-1.05, .28], [-1.4, .66, -1.75, .28]], 1.3), col, 0, 0, 0);
  add(c, side([[-.55, .86], [.12, 1.14, .7, 1.11], [1.15, .98], [1.0, .86]], 1.34, .02), canvasBasic(64, 64, q => { const gr = q.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, D('#1d2748')); gr.addColorStop(.5, D('#8fb2e8')); gr.addColorStop(1, D('#1d2748')); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); }), 0, .0, 0);
  rbox(c, .05, .34, 1.45, shade(col, .8), .18, 1.0, 0, .02);
  for (const s of [-1.42, 1.42]) wheel(c, s, .34, .76, .34);
  rbox(c, .34, .1, .9, basic(HDR(2.4, 2.1, 1.4)), -1.96, .56, .28, .04); rbox(c, .12, .12, .9, basic(D('#ff3a3a')), 2.14, .76, .28, .03);
  for (let i = 0; i < 4; i++) rbox(c, .05, .2, .03, '#2a2030', .9 + i * .12, .66, .74, .01);
  rbox(c, .5, .06, 1.4, shade(col, .75), 1.95, 1.06, 0, .03); rbox(c, 3.9, .1, 1.42, '#2a2030', 0, .24, 0, .04);
  return c;
}
// rounded 1960s bus / minibus, side view (front to -x)
export function bus(g, x, z, { col = '#c8413e', len = 6.4, h = 2.7, roof = '#f4ecd8', text } = {}) {
  const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b);
  const a = len / 2;
  add(b, side([[-a, .55], [-a, 1.55], [-a + .05, h - .1, -a + .75, h], [a - .5, h], [a, h - .05, a, h - .6], [a, .55], [a - .5, .5], [a - 1.05, 1.15, a - 1.6, .5], [-a + 1.6, .5], [-a + 1.05, 1.15, -a + .5, .5]], 2.0, .14), col, 0, 0, 0);
  add(b, side([[-a + .1, h - .32], [-a + .4, h + .04, -a + 1, h + .06], [a - .6, h + .06], [a - .12, h + .02, a - .06, h - .32]], 2.1, .12), roof, 0, 0, 0);
  const glass = canvasBasic(64, 64, q => { const gr = q.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, D('#2c3a66')); gr.addColorStop(.45, D('#a8c8f0')); gr.addColorStop(.6, D('#5874a8')); gr.addColorStop(1, D('#2c3a66')); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); });
  const n = Math.max(3, Math.round((len - 2) / .95)), ww = (len - 1.9) / n;
  for (let i = 0; i < n; i++) { const wx = -a + 1.55 + ww * i + ww / 2; rbox(b, ww - .14, h * .3, .06, glass, wx, h * .66, 1.15, .02); rbox(b, ww - .06, h * .34, .03, '#e8ecf4', wx, h * .66, 1.13, .02); }
  rbox(b, .85, h * .66, .05, '#e8ecf4', -a + .72, h * .5, 1.14, .03); rbox(b, .7, h * .36, .06, glass, -a + .72, h * .62, 1.16, .02);
  rbox(b, len - .2, .12, .06, '#e8ecf4', 0, h * .43, 1.16, .03); rbox(b, len - .2, .05, .05, '#d9a441', 0, h * .37, 1.16, .02);
  for (const wx of [-a + 1.05, a - 1.05]) wheel(b, wx, .5, 1.1, .5);
  ball(b, .13, basic(HDR(2.6, 2.3, 1.4)), -a - .06, .95, .7); rbox(b, .2, .2, 2.1, '#cfd4e0', -a - .02, .56, 0, .08); rbox(b, .2, .2, 2.1, '#cfd4e0', a + .02, .56, 0, .08);
  if (text) { const m = canvasBasic(512, 96, (c, W, H) => { c.fillStyle = D('#f4ecd8'); c.fillRect(0, 0, W, H); c.fillStyle = D('#1f2440'); c.font = '56px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 4); });
    add(b, new THREE.PlaneGeometry(len * .34, len * .064), m, .4, h * .26, 1.2, false); }
  return b;
}
export function tram(g, x, z) { const t = bus(g, x, z, { col: '#b8323a', len: 4.8, h: 2.8, text: 'TÜNEL' }); rbox(t, .06, 1.1, .06, '#2a2638', 0, 3.4, 0); rbox(t, 1.2, .05, .05, '#2a2638', 0, 3.96, 0); return t; }
export { rng, D, shade, painted, flat, stoneTex, woodTex, ciniTex };
