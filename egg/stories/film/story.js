// story.js — "Ya doğarken sadece 100 kelimen olsaydı?" (long + short) and "Ya dünyada hiç demir olmasaydı?"
import * as THREE from 'three';
import { Toon, flap, blinkAt, PLUM } from '/engine/src/toon.js';
import { smoother } from '/engine/src/camera.js';
import * as K from './kit.js';
const { V, HDR, add, rbox, cyl, ball, torus, lathe, mat, basic, D } = K;

const S = smoother, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------------ cast
const LOOKS = {
  baby: { height: .72, body: 'sit', cloth: '#7fc4ee', hairStyle: 'tuft', hair: '#5a3a28', blush: true, collar: false },
  d1: { height: .98, body: 'sit', cloth: '#3fae8e', hairStyle: 'tuft', hair: '#5a3a28', blush: true, buttons: '#ffe08a' },
  d5: { height: 1.12, cloth: '#e89a2f', hairStyle: 'short', hair: '#4a2a1c', blush: true },
  d7: { height: 1.24, cloth: '#2f4278', hairStyle: 'short', hair: '#4a2a1c', blush: true, buttons: '#e8c060' },
  d10: { height: 1.36, cloth: '#3a8a5a', hairStyle: 'short', hair: '#4a2a1c', pattern: 'stripes' },
  d13: { height: 1.52, cloth: '#c8503a', hairStyle: 'side', hair: '#4a2a1c' },
  deniz: { height: 1.78, cloth: '#2f6f9a', hairStyle: 'side', hair: '#3c2218', buttons: '#f0c455', pocket: true },
  mom: { height: 1.68, body: 'dress', cloth: '#b8466a', hairStyle: 'bun', hair: '#3a2020', blush: true, trim: '#f2d27a' },
  dad: { height: 1.8, cloth: '#55683c', hairStyle: 'side', hair: '#2e2020', mustache: true, buttons: '#e8c060' },
  dede: { height: 1.68, cloth: '#8a5f48', hairStyle: 'bald', hair: '#ded8ea', mustache: '#ded8ea', glasses: true, buttons: '#f0e0b0' },
  nurse: { height: 1.68, body: 'dress', cloth: '#eef4ff', hairStyle: 'bun', hair: '#6a3a24', hat: 'nurse', blush: true, sash: '#5a9ad8' },
  doctor: { height: 1.76, cloth: '#f2f4fa', trim: '#4a86c8', hairStyle: 'side', hair: '#9a94a8', glasses: true },
  teacher: { height: 1.7, body: 'dress', cloth: '#35607f', hairStyle: 'bun', hair: '#4a2a20', glasses: true, trim: '#e8d8b0' },
  bully: { height: 1.56, bodyW: 244, cloth: '#7a3a8a', hairStyle: 'spiky', hair: '#2a1c18' },
  elif13: { height: 1.48, body: 'dress', cloth: '#e89a30', hairStyle: 'pigtails', hair: '#6a2e1c', blush: true, trim: '#fff2c8' },
  elif: { height: 1.68, body: 'dress', cloth: '#c23a52', hairStyle: 'long', hair: '#572216', blush: true, trim: '#f2d27a' },
  sofor: { height: 1.74, bodyW: 224, cloth: '#5a6a4a', hat: 'kasket', hairStyle: 'bald', hair: '#2a2024', mustache: true, buttons: '#d9a441' },
  kid: { height: 1.0, cloth: '#e8bc2f', hairStyle: 'curly', hair: '#6a3a1c', blush: true },
  kidmom: { height: 1.66, body: 'dress', cloth: '#2f8a86', hat: 'headscarf', hatColor: '#3a5fa8', blush: true },
  mate: { height: 1.74, cloth: '#8a4a9a', hairStyle: 'curly', hair: '#2e1c18', pocket: true },
  girlbaby: { height: .7, body: 'sit', cloth: '#f2a0bc', hairStyle: 'tuft', hair: '#6a2e1c', blush: true, collar: false },
  girl1: { height: .98, body: 'sit', cloth: '#f07a9c', hairStyle: 'pigtails', hair: '#6a2e1c', blush: true, bow: '#ffd24a' },
  adam: { height: 1.78, cloth: '#c8682a', hairStyle: 'spiky', hair: '#3c2218', pocket: true },
  teyze: { height: 1.62, body: 'dress', bodyW: 214, cloth: '#6a4a8a', hat: 'headscarf', hatColor: '#c8583a', glasses: true, blush: true },
  usta: { height: 1.76, cloth: '#46688a', hat: 'kulah', mustache: true, apron: true },
  terzi: { height: 1.7, body: 'dress', cloth: '#3f7a5a', hairStyle: 'bun', hair: '#5a2a1c', glasses: true },
  berber: { height: 1.76, cloth: '#eef0f8', trim: '#c23a40', hairStyle: 'side', hair: '#1e1614', mustache: true },
  crowdA: { height: 1.7, cloth: '#4a5a9a', hairStyle: 'short', hair: '#2a1a14' },
  crowdB: { height: 1.66, body: 'dress', cloth: '#4a8a5a', hairStyle: 'long', hair: '#2a1a14' },
};

// ------------------------------------------------------------------ sets
const sets = {};
let scene, ctx, hemi, key, fill1, fill2, toons = {};
function makeSet(name, build, env) {
  const g = new THREE.Group(); g.position.x = Object.keys(sets).length * 100; scene.add(g);
  const s = sets[name] = { name, g, x: g.position.x, dyn: {}, env };
  build(g, s.dyn);
  return s;
}
const DAY = { sky: '#cfe4ff', ground: '#8a7468', hemi: 1.25, key: '#fff0d0', keyI: 2.0, keyPos: [-6, 9, 8], p1: ['#ffd9a0', 6, [3, 3.5, 1]], p2: ['#9fb8ff', 4, [-5, 3, 2]], lit: -1 };
const WARM = { sky: '#c4c0f4', ground: '#6a5460', hemi: 1.2, key: '#ffeacc', keyI: 1.5, keyPos: [-5, 7, 7], p1: ['#ffca80', 4, [2.8, 3.2, -2]], p2: ['#8f9cff', 4, [-5, 2.5, 3]], lit: -1 };
const NIGHT = { sky: '#7f90e0', ground: '#3a2a50', hemi: .95, key: '#9fb8ff', keyI: 1.5, keyPos: [-4, 8, 6], p1: ['#ffb45a', 9, [2.2, 1.8, -2]], p2: ['#6f7fe0', 3, [-4, 3, 2]], lit: 1 };
const DUSK = { sky: '#d8a8d8', ground: '#5a3a58', hemi: 1.15, key: '#ffc080', keyI: 2.2, keyPos: [7, 6, 6], p1: ['#ffc070', 7, [2.5, 3, -1]], p2: ['#8a80ff', 4, [-5, 3, 3]], lit: 1 };

function room(g, { paper, floor = 'parquet', wins = [-4.2, 4.2], view = 'day', curtain = '#a8323f', dado = '#8a5a3c', h = 7.4 } = {}) {
  if (floor === 'marble') K.marbleFloor(g, 22, 18, '#eee6d8', '#4a7a8f'); else K.parquet(g, 22, 18);
  K.classicWall(g, { wallMat: paper, wins, view, curtain: curtain && mat(curtain), dado, h, winW: 1.9, winH: 3.2 });
  for (const s of [-1, 1]) K.column(g, s * 6.9, -5.2, h - .9, .3);
  add(g, new THREE.PlaneGeometry(22, 8), mat('#6a5078'), 0, h + 3.9, -6.05, false);
}

function buildSets() {
  makeSet('hastane', (g, d) => {
    room(g, { paper: K.damask('#bfe0e0', '#8fc0c4'), floor: 'marble', wins: [-3.7, 3.7], curtain: '#4a6fb0', dado: '#e8ded0' });
    K.chandelier(g, 0, 4.6, -3.5, .9);
    K.bed(g, -2.7, -3.3, '#5a9a8a'); K.clockFace(g, 0, 4.0, -5.9, .46);
    K.table(g, 3.4, -3.2, .5, .8); lathe(g, [[0, 0], [.12, 0], [.2, .2], [.08, .38], [.11, .46], [0, .46]], '#e8f0ff', 3.4, .8, -3.2);
    const R = K.rng(9); for (let i = 0; i < 9; i++) ball(g, .09, ['#e84a6a', '#ffd24a', '#ff8ac0'][i % 3], 3.4 + (R() - .5) * .4, 1.4 + R() * .3, -3.2 + (R() - .5) * .2);
    rug(g, '#3a6a9a');
  }, DAY);
  makeSet('salon', (g, d) => {
    room(g, { paper: K.damask('#b9b4d6', '#9890bc'), wins: [-4.6, 4.6] });
    d.fire = K.fireplace(g, 0, -5.9); K.sofa(g, -2.9, -3.7, '#2f7a6a'); K.sofa(g, 2.9, -3.7, '#b8404a');
    K.chandelier(g, 0, 4.9, -3, 1); K.bookshelf(g, -6.5, -5.6, 1.1, 3.2); K.bookshelf(g, 6.5, -5.6, 1.1, 3.2);
    rug(g);
  }, WARM);
  makeSet('dukkan', (g, d) => {
    K.marbleFloor(g, 24, 18, '#c9bca8', '#a89a8a', .9); K.skyDrum(g, 'day');
    K.facade(g, -5.6, -4.4, 4.2, '#d8a878', 2, 'PASTANE', '#8a2f4a'); K.facade(g, 5.6, -4.4, 4.2, '#c8b0d0', 2, 'KİTAPÇI', '#2f4a7a');
    // toy shop: deep arched window with a red toy car
    rbox(g, 5.6, .7, 1.0, '#7a4a2c', 0, .35, -4.0); rbox(g, 5.9, .16, 1.2, '#d9a441', 0, .76, -4.0);
    add(g, new THREE.PlaneGeometry(5.3, 3.0), K.canvasBasic(512, 290, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, D('#3a2a5a')); gr.addColorStop(1, D('#c8865a')); c.fillStyle = gr; c.fillRect(0, 0, W, H); const cols = ['#e85a6a', '#5ab8e8', '#f0c455', '#7ac87a', '#b88ae8'];
      for (let y = 66, r = 0; y < H + 10; y += 58, r++) { c.fillStyle = D('#6a3f26'); c.fillRect(0, y, W, 7);
        for (let x = 24, k = 0; x < W; x += 44, k++) { const col = D(cols[(k * 3 + r) % 5]); c.fillStyle = col; const t = (k + r * 2) % 4;
          if (t === 0) { c.beginPath(); c.arc(x, y - 17, 11, 0, 6.29); c.arc(x, y - 33, 8, 0, 6.29); c.arc(x - 6, y - 40, 4, 0, 6.29); c.arc(x + 6, y - 40, 4, 0, 6.29); c.fill(); }
          else if (t === 1) { c.fillRect(x - 14, y - 16, 15, 16); c.fillStyle = D(cols[(k + 2) % 5]); c.fillRect(x + 1, y - 16, 15, 16); c.fillRect(x - 7, y - 32, 15, 16); }
          else if (t === 2) { c.fillRect(x - 13, y - 25, 26, 25); c.fillStyle = D('#ffffff'); c.fillRect(x - 13, y - 18, 26, 4); c.fillRect(x - 13, y - 9, 26, 4); }
          else { c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x + 13, y - 8); c.lineTo(x - 13, y - 8); c.fill(); c.fillRect(x - 16, y - 7, 32, 7); } } } }), 0, 2.3, -4.52, false);
    for (const s of [-1, 1]) K.column(g, s * 2.95, -3.95, 3.9, .17);
    const arch = torus(g, 2.95, .14, '#f4ecd8', 0, 3.8, -3.95, Math.PI); arch.scale.y = .42;
    add(g, new THREE.PlaneGeometry(4.2, .7), K.canvasBasic(768, 128, (c, W, H) => { c.fillStyle = D('#1f5c52'); c.fillRect(0, 0, W, H); c.strokeStyle = D('#e8c060'); c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = D('#ffe9b0'); c.font = '68px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OYUNCAKÇI', W / 2, H / 2 + 5); }), 0, 5.55, -4.3, false);
    for (let i = 0; i < 12; i++) rbox(g, .46, .5, .06, i % 2 ? '#f4ecd8' : '#c8413e', -2.75 + i * .5, 4.6, -3.7, .03).rotation.x = .5;
    const car = K.sportsCar(g, 0, -3.8, '#d8322f'); car.scale.setScalar(.46); car.position.y = .84; d.car = car;
    K.lampPost(g, -3.7, -2.4); K.lampPost(g, 3.9, -2.4);
  }, DAY);
  makeSet('sinif', (g, d) => {
    room(g, { paper: K.damask('#e8d8a8', '#cdb87c'), wins: [-4.6, 4.6], curtain: '#3a7a5a' });
    rbox(g, 4.6, 2.3, .14, '#7a4a2c', 0, 2.5, -5.9); add(g, new THREE.PlaneGeometry(4.3, 2.0), K.canvasMat(1024, 480, (c, W, H) => { c.fillStyle = '#2f5a48'; c.fillRect(0, 0, W, H); c.strokeStyle = c.fillStyle = '#e8f4ea'; c.font = '120px Cap'; c.textAlign = 'center'; c.fillText('A B C Ç D', W / 2, 180); c.font = '80px Cap'; c.fillText('OKUL: 1. GÜN', W / 2, 360); }), 0, 2.5, -5.8, false);
    for (const [x, z] of [[-2.5, -3.2], [2.5, -3.2], [-3.4, -1.4], [3.4, -1.4]]) { rbox(g, 1.3, .1, .7, '#a86b3c', x, .72, z); for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(g, .04, .03, .7, '#6a3f26', x + s * .55, .35, z + t * .26); rbox(g, .34, .05, .26, '#fdf8ee', x - .2, .8, z); rbox(g, .34, .05, .26, '#4a6fc0', x + .3, .8, z); }
    K.globe(g, 2.5, .77, -3.2); K.chandelier(g, 0, 5.2, -3, .8);
  }, DAY);
  makeSet('avlu', (g, d) => {
    K.marbleFloor(g, 24, 18, '#d8cbb0', '#b8a488', 1); K.skyDrum(g, 'day');
    for (let i = -3; i <= 3; i++) { K.column(g, i * 2.5, -5, 3.2, .26); if (i < 3) { const a = torus(g, 1.25, .16, '#e8d8b8', i * 2.5 + 1.25, 3.2, -5, Math.PI); a.scale.y = .75; const b = torus(g, 1.05, .05, '#b8404a', i * 2.5 + 1.25, 3.2, -4.88, Math.PI); b.scale.y = .72; } }
    rbox(g, 17, .7, .7, '#e8d8b8', 0, 4.45, -5); rbox(g, 17.3, .16, .9, '#b8563a', 0, 4.88, -5);
    K.tree(g, -3.6, -3.4, 1.05); K.tree(g, 4.0, -3.6, 1.1); K.lampPost(g, 2.3, -4.1);
  }, DAY);
  makeSet('park', (g, d) => {
    K.marbleFloor(g, 26, 18, '#8fb868', '#86ae60', 1.4); K.skyDrum(g, 'dusk');
    const path = add(g, new THREE.PlaneGeometry(26, 3.6), K.painted(K.stoneTex({ base: '#d8c4a4', rep: [8, 1.4] })), 0, .006, -.2, false); path.rotation.x = -Math.PI / 2;
    K.fountain(g, 0, -4.4); K.bench(g, -2.7, -2.4); K.bench(g, 2.7, -2.4);
    K.tree(g, -5.0, -4.2, 1.25, '#5a9a4a'); K.tree(g, 5.0, -4.0, 1.2, '#d87a4a'); K.tree(g, -3.0, -6.0, 1.1); K.tree(g, 3.2, -6.2, 1.0, '#e8a04a');
    K.lampPost(g, -4.0, -1.8, true); K.lampPost(g, 4.0, -1.8, true);
    const R = K.rng(3); for (let i = 0; i < 90; i++) { const x = (R() - .5) * 14, z = -3 - R() * 3; if (Math.abs(x) < 1.7) continue; ball(g, .06, ['#ff6a8a', '#ffd24a', '#ffffff', '#b88aff'][i % 4], x, .12, z); cyl(g, .012, .012, .14, '#3f7a3a', x, .06, z, 5); }
  }, DUSK);
  makeSet('dolmus', (g, d) => {       // inside a moving 1960s minibus
    K.parquet(g, 14, 10, '#6a4a3a');
    const city = K.canvasBasic(2048, 512, (c, W, H) => K.paintView(c, W, H, 'day')); city.map.wrapS = THREE.RepeatWrapping; city.map.repeat.set(2, 1); d.city = city.map;
    add(g, new THREE.PlaneGeometry(16, 3.6), city, 0, 2.3, -3.2, false);
    rbox(g, 16, 1.3, .2, '#c8413e', 0, .65, -2.7); rbox(g, 16, .09, .26, '#d9a441', 0, 1.34, -2.66); rbox(g, 16, 1.1, .3, '#f0e4cc', 0, 3.75, -2.7, .14);
    for (let x = -6; x <= 6; x += 2) { rbox(g, .2, 2.2, .22, '#f0e4cc', x + 1, 2.35, -2.7, .08); const t = torus(g, .92, .1, '#f0e4cc', x, 3.1, -2.66, Math.PI); t.scale.y = .3; }
    cyl(g, .035, .035, 14, '#d9a441', 0, 3.25, -1.6).rotation.z = Math.PI / 2;
    for (let x = -4; x <= 4; x += 1.6) { cyl(g, .012, .012, .34, '#2a2638', x, 3.07, -1.6, 6); torus(g, .09, .02, '#f0b63c', x, 2.82, -1.6); }
    for (const x of [-2.6, -1.2, 1.2, 2.6]) { rbox(g, 1.0, 1.05, .22, '#2f7a6a', x, .95, -1.9, .1); rbox(g, 1.0, .2, .7, '#2f7a6a', x, .5, -1.6, .08); torus(g, .32, .03, '#d9a441', x, 1.48, -1.9, Math.PI).scale.y = .5; for (let k = -1; k <= 1; k++) rbox(g, .03, .8, .03, '#4aa890', x + k * .26, .95, -1.78, .01); }
    for (const x of [-5.4, 5.4]) K.lampPost(g, x, -3.0);
  }, DAY);
  makeSet('duraksokak', (g, d) => {   // street with the minibus / terminus
    K.marbleFloor(g, 30, 18, '#8a8694', '#7c7888', .8); K.skyDrum(g, 'night');
    K.facade(g, -7, -5.2, 4.4, '#8a78a8', 2, 'FIRIN', '#6a2f4a'); K.facade(g, -2.4, -5.4, 4.4, '#a89078', 3); K.facade(g, 2.2, -5.3, 4.4, '#788aa8', 2, 'ECZANE', '#1f5c52'); K.facade(g, 6.8, -5.4, 4.4, '#a87888', 3);
    for (let x = -12; x < 12; x += 2.2) rbox(g, 1.0, .012, .12, '#f4ecd8', x, .008, .9, .004);
    K.lampPost(g, -4.6, -2.8, true); K.lampPost(g, 4.6, -2.8, true);
    d.bus = K.bus(g, 0, -2.6, { col: '#e8a81e', len: 4.6, h: 2.25, text: 'DOLMUŞ' });
  }, NIGHT);
  makeSet('yatak', (g, d) => {
    room(g, { paper: K.damask('#6a78b8', '#52609c'), wins: [-2.9, 3.4], view: 'night', curtain: '#7a3a6a', dado: '#5a3a2c' });
    d.bed = K.bed(g, -.1, -2.6, '#3d6fa8');
    K.table(g, 2.1, -2.9, .42, .72); lathe(g, [[0, 0], [.16, 0], [.05, .08], [.04, .34], [0, .34]], '#d9a441', 2.1, .72, -2.9);
    d.shade = lathe(g, [[0, 0], [.3, 0], [.16, .32], [0, .32]], basic(HDR(2.2, 1.6, .8)), 2.1, 1.02, -2.9);
    K.bookshelf(g, -5.4, -5.6, 1.4, 2.8); rug(g, '#4a3a8a');
  }, NIGHT);
  makeSet('sabah', (g, d) => {
    room(g, { paper: K.damask('#f0c8a0', '#d8a074'), wins: [-2.9, 3.4], view: 'day', curtain: '#3a7a9a' });
    d.bed = K.bed(g, -.1, -2.6, '#c8583a'); K.table(g, 2.1, -2.9, .42, .72); K.clockFace(g, 2.1, 1.1, -2.9, .2);
    K.bookshelf(g, -5.4, -5.6, 1.4, 2.8); rug(g, '#2f7a6a'); K.chandelier(g, 0, 4.9, -3.5, .7);
  }, DAY);
  makeSet('otogar', (g, d) => {
    K.marbleFloor(g, 30, 18, '#e0d4bc', '#a86a58', 1); K.skyDrum(g, 'dusk');
    for (let i = -3; i <= 3; i++) { K.column(g, i * 3.4, -5.4, 4.4, .24, '#e8dcc4'); if (i < 3) for (const [r, c, t] of [[1.7, '#2f5a5a', .12], [1.35, '#d9a441', .04]]) { const a = torus(g, r, t, c, i * 3.4 + 1.7, 4.4, -5.4, Math.PI); a.scale.y = .72; } }
    rbox(g, 22, .5, .5, '#2f5a5a', 0, 5.9, -5.4); rbox(g, 22, .12, .62, '#d9a441', 0, 6.2, -5.4);
    K.clockFace(g, 0, 6.85, -5.4, .55);
    add(g, new THREE.PlaneGeometry(3.6, .6), K.canvasBasic(768, 128, (c, W, H) => { c.fillStyle = D('#1f2a55'); c.fillRect(0, 0, W, H); c.fillStyle = D('#ffd878'); c.font = '70px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OTOGAR', W / 2, H / 2 + 5); }), 0, 5.2, -5.3, false);
    d.bus = K.bus(g, 1.2, -3.7, { col: '#2f6fb8', len: 6.2, h: 2.75, text: 'İZMİR EKSPRES' });
    K.lampPost(g, -5.6, -2.6, true); K.lampPost(g, 6.2, -2.6, true); K.bench(g, -4.0, -3.6);
  }, DUSK);
  // ---- iron world
  makeSet('kapi', (g, d) => {
    K.marbleFloor(g, 22, 18, '#e8dcc8', '#8a4a4a', .9);
    add(g, new THREE.PlaneGeometry(20, 8), K.damask('#7ab09a', '#5a907c'), 0, 4, -4.2, false);
    for (const x of [-4.4, 4.4]) K.column(g, x, -3.7, 4.8, .26);
    add(g, new THREE.PlaneGeometry(1.7, 3.0), K.canvasBasic(256, 512, (c, W, H) => K.paintView(c, W, H, 'day')), 0, 1.5, -4.18, false);
    for (const s of [-1, 1]) rbox(g, .24, 3.1, .3, '#f0e8d8', s * .98, 1.55, -4.05); torus(g, .98, .13, '#f0e8d8', 0, 3.05, -4.05, Math.PI).scale.y = .6;
    const door = new THREE.Group(); door.position.set(0, 0, -3.88); g.add(door); d.door = door;
    rbox(door, 1.72, 3.0, .12, K.painted(K.woodTex({ base: '#8a4f2a', vertical: true, rep: [1, 1] })), 0, 1.5, 0);
    for (const y of [.75, 2.15]) for (const x of [-.4, .4]) { rbox(door, .6, 1.05, .08, '#a86338', x, y, .07); rbox(door, .44, .85, .06, '#8a4f2a', x, y, .1); }
    ball(door, .08, '#e8b23e', .62, 1.45, .14);
    K.table(g, -2.6, -3.4, .5, .85); lathe(g, [[0, 0], [.14, 0], [.24, .24], [.09, .46], [.13, .56], [0, .56]], '#4a86c8', -2.6, .85, -3.4);
    K.chandelier(g, 0, 5.3, -2.5, .7);
  }, WARM);
  makeSet('sokak', (g, d) => {
    K.marbleFloor(g, 30, 18, '#a8a0a8', '#98909a', .8); K.skyDrum(g, 'day');
    K.facade(g, -7, -5.6, 4.4, '#e0b080', 2, 'BAKKAL', '#2f6a3a'); K.facade(g, -2.4, -5.8, 4.4, '#d8d0c0', 3); K.facade(g, 2.2, -5.7, 4.4, '#a8c0d8', 2, 'BERBER', '#8a2f2f'); K.facade(g, 6.8, -5.8, 4.4, '#d8a8a0', 3);
    // squashed cars: a flattened, crumpled body with wheels rolled off
    d.flat = [];
    for (const [x, z, c] of [[-2.0, -3.2, '#d8322f'], [2.3, -2.9, '#f0b41e']]) { const car = K.sportsCar(g, x, z, c); d.flat.push(car); }
    for (const [x, z] of [[-4.0, -1.8], [.3, -2.0], [3.9, -1.5]]) { const t = torus(g, .26, .09, '#1e1c26', x, .1, z); t.rotation.x = Math.PI / 2; }
    K.lampPost(g, -4.9, -3.4); K.tree(g, 5.2, -3.6, .9);
  }, DAY);
  makeSet('kopru', (g, d) => {
    const sea = add(g, new THREE.PlaneGeometry(60, 22), '#2f7fae', 0, -.35, -8, false); sea.rotation.x = -Math.PI / 2;
    const R = K.rng(8); for (let i = 0; i < 120; i++) rbox(g, .3 + R() * .5, .01, .05, '#cfeaff', (R() - .5) * 22, -.32, -1.6 - R() * 10, .004);
    K.skyDrum(g, 'day');
    d.cables = new THREE.Group(); g.add(d.cables);
    for (const x of [-4, 4]) { for (const dx of [-.35, .35]) rbox(g, .3, 6.2, .4, '#e8dcc4', x + dx, 2.8, -7.5, .1); for (const y of [3.4, 5.9]) rbox(g, 1.2, .35, .5, '#d9a441', x, y, -7.5); }
    d.deck = rbox(g, 20, .3, .9, '#8a7a9a', 0, 2.2, -7.5);
    for (const [x0, x1] of [[-10, -4], [-4, 0], [0, 4], [4, 10]]) { const hi = x => Math.abs(x) === 4 ? 6.0 : 2.5; const curve = new THREE.QuadraticBezierCurve3(V(x0, hi(x0), -7.5), V((x0 + x1) / 2, 2.4, -7.5), V(x1, hi(x1), -7.5)); add(d.cables, new THREE.TubeGeometry(curve, 24, .05, 8), '#3a3448', 0, 0, 0, false); for (let k = 1; k < 8; k++) { const p = curve.getPoint(k / 8); cyl(d.cables, .014, .014, p.y - 2.3, '#3a3448', p.x, (p.y + 2.3) / 2, -7.5, 5); } }
    rbox(g, 24, .5, 4.6, K.painted(K.stoneTex({ base: '#d8c4a4', rep: [8, 2] })), 0, -.25, .4, .04);
    for (let x = -8; x <= 8; x += .55) { lathe(g, [[0, 0], [.09, 0], [.05, .1], [.12, .28], [.04, .56], [.08, .66], [0, .66]], '#efe6d2', x, 0, -1.9, 12); } rbox(g, 17, .13, .3, '#efe6d2', 0, .72, -1.9);
    K.lampPost(g, -3.4, -1.5); K.lampPost(g, 3.4, -1.5);
    const fr = K.bus(g, 1.6, -4.4, { col: '#f4f0e8', len: 4.4, h: 1.3, roof: '#2f6a8a', text: 'VAPUR' }); fr.position.y = -.75; cyl(fr, .24, .28, .9, '#c8413e', .4, 1.8, 0);
  }, DAY);
  makeSet('mutfak', (g, d) => {
    K.marbleFloor(g, 22, 18, '#f0ead8', '#2f4a6a', .7);
    add(g, new THREE.PlaneGeometry(20, 8), K.painted(K.ciniTex({ kind: 'lale', rep: [20, 8] })), 0, 4, -4.6, false);
    for (const x of [-2.3, 2.3]) { rbox(g, 2.6, .95, .9, '#3f7a6a', x, .48, -3.7); rbox(g, 2.75, .14, 1.02, '#efe8da', x, 1.02, -3.7); for (const s of [-1, 1]) { rbox(g, 1.0, .65, .06, '#4f9a86', x + s * .6, .45, -3.24, .05); ball(g, .045, '#e8b23e', x + s * .2, .52, -3.18); } }
    for (const [x, c] of [[-3.0, '#e85a4a'], [-2.3, '#f0c455'], [-1.6, '#4a86c8']]) lathe(g, [[0, 0], [.18, 0], [.24, .2], [.12, .34], [.15, .4], [0, .4]], c, x, 1.09, -3.7);
    lathe(g, [[0, 0], [.2, 0], [.46, .2], [.48, .24], [0, .1]], '#e8f0ff', 2.0, 1.09, -3.7); for (let i = 0; i < 5; i++) ball(g, .13, i % 2 ? '#f08a2a' : '#d8322f', 1.75 + i * .13, 1.34, -3.7);
    rbox(g, .9, .06, .55, '#a86b3c', 2.9, 1.12, -3.5); const br = ball(g, .2, '#d89a4a', 2.9, 1.28, -3.5); br.scale.set(1.5, .8, 1);
    for (const s of [-1, 1]) K.column(g, s * 4.6, -4.1, 4.6, .24);
    K.chandelier(g, 0, 5.2, -2.6, .7);
  }, WARM);
  makeSet('carsi', (g, d) => {
    K.marbleFloor(g, 30, 18, '#c8b498', '#a88a70', .8); K.skyDrum(g, 'day');
    K.facade(g, -4.6, -4.8, 4.4, '#d8a878', 2, 'TERZİ', '#3f5a2f'); K.facade(g, 0, -5.0, 4.4, '#e8d0a0', 3, 'KUYUMCU', '#6a1f3a'); K.facade(g, 4.6, -4.8, 4.4, '#b0c0c8', 2, 'MARANGOZ', '#5a3a1f');
    K.lampPost(g, -2.3, -3.6); K.lampPost(g, 2.3, -3.6);
  }, DAY);
}
function rug(g, c) { K.rug(g, 5.6, 2.8, 0, -1.6, c); }

export async function setup(c) {
  ctx = c; scene = c.scene;
  hemi = new THREE.HemisphereLight('#ffffff', '#888888', 1); scene.add(hemi);
  key = new THREE.SpotLight('#ffffff', 2, 0, .75, .5, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.near = 2; key.shadow.camera.far = 40; key.shadow.bias = -.0006; key.shadow.normalBias = .03; scene.add(key, key.target);
  fill1 = new THREE.PointLight('#ffffff', 1, 0, 1); fill2 = new THREE.PointLight('#ffffff', 1, 0, 1); scene.add(fill1, fill2);
  hemi.layers.enableAll(); key.layers.enableAll();
  buildSets();
}

// ------------------------------------------------------------------ shots
// shot: s = set, a = camera start [x, y, z, span, az, el], b = camera end, c = cast(u, tl) , fx(dyn, u, tl, t)
const P = (name, x, z, o = {}) => ({ name, x, z, ...o });
const wave = tl => [150 + Math.sin(tl * 9) * 14, 26];
const SIT_BED = { y: .62 };
const SHOTS = {
  // ---- birth
  b1: { s: 'hastane', a: [.2, 1.9, -1.5, 5.6, 14, 8], b: [0, 1.4, 0, 3.0, 2, 6], c: (u, t) => [P('nurse', -.5, 0, { expr: 'smile', look: .7, armR: [62, 62], armL: [20, 20] }), P('baby', .12, .25, { y: .72, expr: 'neutral', talkAlt: false })] },
  b2: { s: 'hastane', a: [0, 1.25, .2, 2.0, -8, 4], b: [.05, 1.22, .2, 1.6, 6, 4], c: () => [P('nurse', -.5, 0, { expr: 'smile', look: .7, armR: [62, 62] }), P('baby', .12, .25, { y: .72, expr: 'laugh', mouth: 1 })] },
  b3: { s: 'hastane', a: [-.2, 1.45, 0, 2.6, 8, 6], b: [0, 1.3, .2, 1.8, -6, 14], c: u => [P('nurse', -.5, 0, { expr: u > .45 ? 'surprised' : 'smile', look: .8, lookY: .5, armR: [62, 62] }), P('baby', .12, .25, { y: .72, expr: 'neutral', armL: [80, 20] })] },
  b4: { s: 'hastane', a: [.1, 1.15, .25, 1.5, 0, 8], b: [.1, 1.2, .25, 2.2, 0, 8], glow: [-.02, 1.06, .34], c: () => [P('nurse', -.5, 0, { expr: 'surprised', look: .8, lookY: .5, armR: [62, 62] }), P('baby', .12, .25, { y: .72, expr: 'surprised', armL: [95, 20] })] },
  b5: { s: 'hastane', a: [.9, 1.45, 0, 2.6, -14, 4], b: [1.0, 1.55, 0, 2.0, -4, 4], c: () => [P('doctor', 1.15, -.1, { expr: 'worried', look: -.5, armR: [35, 130], talk: true }), P('nurse', -.5, 0, { expr: 'worried', look: .9, armR: [62, 62] }), P('baby', .12, .25, { y: .72, look: .6 })] },
  b6: { s: 'hastane', a: [0, 1.3, -.2, 4.2, 6, 8], b: [0, 1.35, 0, 3.4, -4, 6], c: () => [P('mom', -.75, 0, { expr: 'worried', look: .6, armR: [62, 62] }), P('baby', -.15, .28, { y: .78 }), P('dad', .8, -.15, { expr: 'worried', look: -.6, armL: [40, 120] })] },
  // ---- first word
  c1: { s: 'salon', a: [0, 1.4, -1, 5.6, 10, 12], b: [0, 1.0, 0, 3.6, -2, 10], c: (u, t) => [P('d1', 0, .5, { expr: 'smile', armL: [50, 40], armR: [50, 40] }), P('mom', -1.15, -.3, { expr: 'smile', look: .7 }), P('dad', 1.2, -.4, { expr: 'smile', look: -.7 }), P('dede', 2.2, -1.1, { expr: 'smile', look: -.8 })] },
  c2: { s: 'salon', a: [-.6, 1.15, .1, 2.8, -12, 6], b: [-.55, 1.15, .1, 2.4, -6, 6], c: () => [P('mom', -.95, .2, { expr: 'grin', look: .9, lean: 12, armL: [55, 40], armR: [80, 30], talk: true }), P('d1', .05, .5, { look: -.7, expr: 'neutral' })] },
  c3: { s: 'salon', a: [.6, 1.2, .1, 2.8, 12, 6], b: [.55, 1.2, .1, 2.4, 6, 6], c: u => [P('mom', -1.5 - u * .2, -.2, { expr: 'angry', look: .8 }), P('dad', 1.0, .2, { expr: 'grin', look: -.9, lean: -12, armL: [80, 30], armR: [55, 40], talk: true }), P('d1', 0, .5, { look: .7 })] },
  c4: { s: 'salon', a: [0, 1.0, .4, 2.6, -8, 6], b: [0, .75, .5, 1.4, 0, 8], c: (u) => [P('mom', -1.25, -.2, { expr: 'surprised', look: .8 }), P('dad', 1.3, -.2, { expr: 'surprised', look: -.8 }), P('d1', 0, .5, { expr: u > .7 ? 'surprised' : 'focused', look: u < .35 ? -.8 : u < .65 ? .8 : 0, mouth: u > .75 ? .8 : 0 })] },
  c5: { s: 'salon', a: [0, .72, .5, 1.3, 0, 6], b: [0, .72, .5, 1.05, 0, 6], c: () => [P('d1', 0, .5, { expr: 'grin', talk: true, armR: [120, 20] })] },
  c6: { s: 'salon', a: [.6, 1.2, -.2, 3.4, 4, 8], b: [.3, 1.35, -.4, 4.8, -10, 8], c: (u, t) => [P('dede', 1.1, .1, { expr: 'laugh', armL: wave(t), armR: wave(t + .3), bob: -Math.abs(Math.sin(t * 8)) * 16 }), P('d1', 0, .55, { expr: 'smile' }), P('mom', -1.4, -.7, { expr: 'angry', look: -.6, armL: [30, 110], armR: [30, 110] }), P('dad', 2.5, -.9, { expr: 'angry', look: .8, armL: [30, 110], armR: [30, 110] })] },
  // ---- toy
  d1: { s: 'dukkan', a: [-1.2, 1.6, -2, 5.4, -16, 6], b: [-.2, 1.1, -2.2, 3.2, -4, 6], c: (u) => [P('mom', -2.4 + u * .9, -1.3, { expr: 'smile', walking: u < .8 }), P('d5', -1.6 + u * .9, -1.6, { expr: u > .5 ? 'surprised' : 'smile', walking: u < .8, look: .7 })] },
  d2: { s: 'dukkan', a: [-.2, 1.05, -2.3, 3.0, 10, 4], b: [-.1, 1.1, -2.3, 2.6, 2, 4], c: () => [P('mom', -1.5, -1.4, { expr: 'smile', look: .7, lean: 5 }), P('d5', -.75, -1.9, { expr: 'grin', look: .8, armR: [95, 5] })] },
  d3: { s: 'dukkan', a: [-.9, 1.2, -1.6, 3.0, -6, 4], b: [-.8, 1.0, -1.7, 2.2, -10, 4], c: (u, t) => [P('mom', -1.45, -1.3, { expr: 'proud', look: .7, armR: [95, 10] }), P('d5', -.45, -1.7, { expr: u > .3 ? 'worried' : 'surprised', look: -.8 })], socks: [-.95, 1.02, -1.3] },
  // ---- school
  e1: { s: 'sinif', a: [0, 1.7, -2, 5.8, 14, 8], b: [.2, 1.15, -1, 3.0, 4, 6], c: () => [P('teacher', -.8, -1.6, { expr: 'smile', look: .7, armR: [70, 40], talk: true }), P('d7', .65, -.6, { expr: 'worried', look: -.7 })] },
  e2: { s: 'sinif', a: [.6, 1.0, -.6, 2.4, -10, 8], b: [.6, .95, -.6, 1.8, -4, 8], c: (u) => [P('d7', .65, -.6, { expr: 'smug', propR: 'paper', armR: [50, 75], armL: [30, 60], look: -.3 }), P('teacher', -.8, -1.6, { expr: 'surprised', look: .7 })] },
  e3: { s: 'sinif', a: [.65, 1.0, -.6, 1.9, 8, 8], b: [.65, 1.0, -.6, 1.6, 0, 8], glow: [.33, .66, -.48], c: () => [P('d7', .65, -.6, { expr: 'surprised', armL: [80, 60], look: -.5, lookY: .5, sweat: 1 })] },
  // ---- bully
  f1: { s: 'avlu', a: [0, 1.5, -1, 5.0, -12, 8], b: [0, 1.0, 0, 3.0, -3, 6], c: (u) => [P('bully', mix(2.6, .75, clamp(u * 1.6)), -.1, { expr: 'smug', walking: u < .6, armL: [80, 20], propL: u > .55 ? 'bag' : null }), P('d10', -.65, .1, { expr: 'surprised', look: .8, propR: u > .55 ? null : 'bag', armR: [30, 20] })] },
  f2: { s: 'avlu', a: [-.6, 1.05, .1, 2.2, 8, 4], b: [-.65, 1.1, .1, 1.6, 2, 4], c: () => [P('d10', -.65, .1, { expr: 'angry', look: .8, armL: [24, 100], armR: [24, 100] }), P('bully', .75, -.1, { expr: 'laugh', propL: 'bag', look: -.8 })] },
  f3: { s: 'avlu', a: [-.1, 1.1, 0, 2.6, -6, 2], b: [-.5, 1.15, .1, 1.8, -2, 2], c: (u) => [P('d10', -.65, .1, { expr: 'focused', look: .9, talk: u > .7 }), P('bully', .75, -.1, { expr: u > .8 ? 'surprised' : 'smug', propL: 'bag', look: -.8 })] },
  f4: { s: 'avlu', a: [0, 1.05, 0, 2.8, 6, 6], b: [0, 1.15, 0, 3.6, 0, 8], c: (u) => [P('bully', .65 + clamp(u - .5) * 1.6, -.1, { expr: 'worried', look: u > .55 ? .8 : -.8, walking: u > .55, propL: u < .35 ? 'bag' : null, armL: [80, 20] }), P('d10', -.55, .1, { expr: 'proud', look: .5, propR: u > .35 ? 'bag' : null, armR: [40, 20] })] },
  // ---- elif
  g1: { s: 'park', a: [0, 1.7, -2, 6.0, 16, 10], b: [.1, 1.0, 0, 3.2, 4, 8], c: (u) => [P('d13', -.6, .1, { expr: 'neutral', look: .5 }), P('elif13', mix(2.8, .6, clamp(u * 1.3)), 0, { expr: 'grin', walking: u < .76, look: -.7, armL: u > .8 ? [130, 30] : [20, 20] })] },
  g2: { s: 'park', a: [.3, 1.2, 0, 2.6, -10, 4], b: [.35, 1.2, 0, 2.3, -4, 4], c: (u, t) => [P('d13', -.6, .1, { expr: 'neutral', look: .7 }), P('elif13', .6, 0, { expr: Math.sin(t * 2.2) > 0 ? 'grin' : 'smile', talk: true, look: -.6, armL: [60 + Math.sin(t * 5) * 30, 70], armR: [60 + Math.cos(t * 4) * 30, 70] })] },
  g3: { s: 'park', a: [0, 1.15, 0, 2.8, 8, 6], b: [.45, 1.25, 0, 1.8, 2, 4], c: (u, t) => [P('d13', -.6, .1, { expr: 'smile', look: .7, bob: u < .4 ? -Math.sin(u / .4 * Math.PI) * 26 : 0 }), P('elif13', .6, 0, { expr: u > .3 ? 'laugh' : 'smile', look: -.7, laughMarks: u > .4 ? 1 : 0 })] },
  g4: { s: 'park', a: [.1, 1.2, 0, 2.6, -6, 4], b: [.1, 1.25, 0, 3.6, 0, 10], c: () => [P('d13', -.6, .1, { expr: 'surprised', look: .8 }), P('elif13', .6, 0, { expr: 'smile', talk: true, look: -.9, armL: [30, 30] })] },
  g5: { s: 'park', a: [.5, 1.2, 0, 2.6, 10, 6], b: [0, 1.5, -.6, 4.6, -8, 10], c: (u, t) => [P('d13', -.6, .1, { expr: u > .7 ? 'smug' : 'smile', look: .7 }), P('elif13', .6, 0, { expr: Math.sin(t * 2.6) > 0 ? 'grin' : 'smile', mouth: Math.max(0, Math.sin(t * 17)) * .7, look: -.7, armL: [70 + Math.sin(t * 4) * 35, 60], armR: [60 + Math.cos(t * 3) * 35, 70] })] },
  // ---- bag
  h6: { s: 'carsi', a: [.2, 1.7, -2, 5.0, 12, 8], b: [0, 1.2, -1.6, 2.8, 2, 4], c: () => [P('berber', -.8, -1.8, { expr: 'smile', look: .7, propR: 'bag', armR: [80, 30], talk: true }), P('deniz', .7, -1.6, { expr: 'neutral', look: -.7 })] },
  h7: { s: 'carsi', a: [.4, 1.2, -1.5, 2.6, -8, 4], b: [.5, 1.2, -1.4, 3.6, -2, 8], c: (u, t) => [P('berber', -.8, -1.8, { expr: u > .5 ? 'grin' : 'smile', look: .7 }), P('deniz', .7, -1.6, { expr: u > .5 ? 'worried' : 'focused', look: -.3, tilt: u < .4 ? Math.sin(t * 12) * 9 : 0, armL: u > .5 ? [55, 25] : [12, 8], armR: u > .5 ? [55, 25] : [12, 8], propL: u > .5 ? 'bag' : null, propR: u > .5 ? 'bag' : null })] },
  // ---- dolmus
  h1: { s: 'dolmus', a: [-1.4, 1.9, -1, 4.8, -14, 6], b: [-.1, 1.45, -.5, 3.0, -3, 6], move: true, c: () => [P('deniz', 0, -.5, { expr: 'smile', armR: [165, 0] }), P('teyze', -1.55, -1.2, { expr: 'neutral' }), P('crowdA', 1.7, -1.3, { expr: 'neutral', look: -.4 })] },
  h2: { s: 'dolmus', a: [0, 1.55, -.5, 2.2, 8, 4], b: [0, 1.6, -.5, 1.5, 3, 4], move: true, c: (u) => [P('deniz', 0, -.5, { expr: 'worried', armR: [165, 0], mouth: 0, sweat: u > .5 ? 1 : 0, look: Math.sin(u * 9) * .4 })] },
  h3: { s: 'dolmus', a: [0, 1.5, -.6, 3.2, -10, 4], b: [.1, 1.55, -.5, 2.2, -2, 4], move: true, c: () => [P('deniz', 0, -.5, { expr: 'focused', armR: [165, 0], armL: [30, 130] }), P('teyze', -1.55, -1.2, { expr: 'smile' }), P('crowdA', 1.7, -1.3, { expr: 'neutral' })] },
  h4: { s: 'duraksokak', a: [0, 2.0, -2, 6.4, 14, 8], b: [.2, 1.3, -.8, 4.2, 4, 6], fx: (d, u) => { d.bus.position.x = -u * u * 7 - .6; }, c: (u) => [P('deniz', 1.1, -.2, { expr: 'worried', look: -.7 })] },
  h5: { s: 'duraksokak', a: [2.6, 1.3, -.2, 3.6, -16, 6], b: [-.6, 1.25, -.2, 3.2, -2, 6], fx: d => { d.bus.position.x = -30; }, c: (u, t) => [P('deniz', 3.0 - u * 3.8, .1, { expr: u > .75 ? 'smug' : 'worried', walking: true, look: -.6, sweat: 1, lean: -6 })] },
  // ---- sleep
  i1: { s: 'yatak', a: [0, 2.0, -2.5, 6.0, 14, 12], b: [0, 1.35, -2.6, 3.0, 2, 12], c: () => [P('deniz', -.1, -2.75, { y: -.02, expr: 'smile', blink: 1, tilt: 8 })] },
  i2: { s: 'sabah', a: [0, 1.4, -2.6, 3.4, -10, 10], b: [-.2, 1.5, -2.6, 2.0, -2, 8], glow: [-.55, 1.05, -2.6], glowAfter: .5, c: (u) => [P('deniz', -.1, -2.75, { y: -.02, expr: u < .25 ? 'neutral' : u < .55 ? 'smile' : 'surprised', armL: u > .45 ? [85, 55] : [12, 8], look: u > .45 ? -.6 : 0 })] },
  i3: { s: 'sabah', a: [-.1, 1.65, -2.6, 1.8, 0, 4], b: [-.1, 1.7, -2.6, 1.4, 0, 4], c: (u, t) => [P('deniz', -.1, -2.75, { y: -.02, expr: 'surprised', talk: false, armL: [150, 60], armR: [150, 60], sweat: 1, bob: Math.sin(t * 22) * 4 })] },
  i4: { s: 'sabah', a: [.4, 1.5, -2.2, 3.8, 14, 8], b: [.5, 1.45, -2.0, 3.0, 4, 8], c: (u, t) => [P('mate', 1.55, -1.4, { expr: u > .4 ? 'laugh' : 'grin', propL: 'phone', armL: [80, 50], look: -.7 }), P('deniz', -.1, -2.75, { y: -.02, expr: u > .5 ? 'worried' : 'surprised', look: .7, armR: u > .6 ? [130, 110] : [12, 8], sweat: 1 })] },
  // ---- terminal
  j1: { s: 'otogar', a: [-4, 2.0, -1, 5.4, 16, 10], b: [-3.6, 1.35, .2, 2.6, 4, 6], c: () => [P('deniz', -3.6, .2, { expr: 'worried', propR: 'phone', armR: [40, 110], look: .4, lookY: .5 })] },
  j2: { s: 'otogar', a: [-4.4, 1.3, .2, 3.6, -14, 8], b: [-2.6, 1.3, .2, 3.2, -4, 8], c: (u) => [P('deniz', -4.6 + u * 2.8, .2, { expr: 'focused', walking: true, look: .8, lean: 7 })] },
  j3: { s: 'otogar', a: [-.4, 1.6, -.5, 5.0, 10, 10], b: [0, .9, .2, 2.6, 2, 8], c: (u, t) => [P('kid', 0, .3, { expr: 'worried', armL: [40, 150], armR: [40, 150], bob: Math.sin(t * 14) * 5, mouth: .7 }), P('crowdA', -3 + u * 6, -1.2, { walking: true, look: .8 }), P('crowdB', 3.4 - u * 6, -1.7, { walking: true, look: -.8 }), P('deniz', -1.7, .1, { expr: 'worried', look: .8 })] },
  j4: { s: 'otogar', a: [-1.5, 1.45, .1, 2.2, -10, 4], b: [-1.55, 1.5, .1, 1.7, -4, 4], glow: [-1.98, 1.02, .2], c: (u) => [P('deniz', -1.7, .1, { expr: 'worried', armL: [80, 60], look: u < .5 ? -.6 : .8, lookY: .3 }), P('kid', 0, .3, { expr: 'worried', armL: [40, 150], armR: [40, 150] })] },
  j5: { s: 'otogar', a: [-.35, .95, .25, 2.4, 8, 4], b: [-.3, .92, .25, 1.9, 2, 4], c: (u) => [P('deniz', -.75, .15, { sc: .7, expr: 'smile', look: .9, armR: [75, 20], talk: true }), P('kid', .05, .3, { expr: u > .5 ? 'neutral' : 'worried', look: -.8, armL: [40, 150] })] },
  j6: { s: 'otogar', a: [-.6, 1.3, .1, 2.6, -8, 2], b: [-.4, 1.8, -.6, 5.2, 0, 10], c: (u, t) => [P('deniz', -.85, .1, { expr: u > .3 ? 'surprised' : 'worried', armL: [40, 135], armR: u > .35 ? [140, 30] : [20, 20], talk: u > .35, look: u < .3 ? .8 : 0 }), P('kid', .05, .3, { expr: 'worried' }), P('crowdA', -2.8, -1.4, { look: .8, expr: 'surprised' }), P('crowdB', 2.6, -1.3, { look: -.8, expr: 'surprised' })] },
  j7: { s: 'otogar', a: [0, 1.05, .2, 3.4, 10, 6], b: [-.1, 1.15, .2, 2.8, 2, 6], c: (u) => [P('kidmom', mix(2.8, .6, clamp(u * 2)), .15, { walking: u < .5, expr: u > .5 ? 'laugh' : 'worried', look: -.7, armL: [70, 40] }), P('kid', .1, .35, { expr: 'smile', look: .7 }), P('deniz', -.95, .1, { expr: 'smile', look: .8, talk: u > .8 })] },
  j8: { s: 'otogar', a: [-.9, 1.5, .1, 2.4, -6, 4], b: [.6, 1.7, -2, 6.0, 6, 8], fx: (d, u) => { d.bus.position.x = 1.2 + clamp(u - .35) ** 2 * 5; }, c: (u) => [P('deniz', -.95, .1, { expr: 'surprised', look: .9, sweat: 1 })] },
  j9: { s: 'otogar', a: [-1.2, 1.3, -.6, 3.4, 12, 6], b: [1.6, 1.3, -.8, 3.6, -6, 6], fx: (d, u) => { d.bus.position.x = 3.2 + u * 1.6; }, c: (u, t) => [P('deniz', -1.6 + u * 2.8, -.5, { expr: 'surprised', walking: true, fast: true, lean: 12, armR: [130, 20], look: .9, talk: u > .5 })] },
  j10: { s: 'otogar', a: [.7, 1.5, -1, 3.2, -14, 4], b: [.9, 1.55, -1, 2.6, -8, 4], fx: d => { d.bus.position.x = 4.8; }, c: () => [P('sofor', 1.55, -1.1, { expr: 'angry', talk: true, look: -.7, armL: [95, 40] }), P('deniz', 0, -.3, { expr: 'worried', look: .8, sweat: 1 })] },
  j11: { s: 'otogar', a: [.2, 1.45, -.3, 2.4, 12, 4], b: [.1, 1.45, -.3, 2.0, 6, 4], fx: d => { d.bus.position.x = 4.8; }, c: () => [P('sofor', 1.55, -1.1, { expr: 'smug', look: -.7 }), P('deniz', 0, -.3, { expr: 'worried', look: .8, armL: [40, 140], armR: [40, 140], talk: true, sweat: 1 })] },
  j12: { s: 'otogar', a: [1.35, 1.5, -1, 2.4, -6, 4], b: [1.45, 1.5, -1, 1.9, -2, 4], fx: d => { d.bus.position.x = 4.8; }, c: (u, t) => [P('sofor', 1.55, -1.1, { expr: 'smug', look: -.8, propR: 'seed', armR: [45 + Math.max(0, Math.sin(t * 6)) * 25, 120], talk: true })] },
  j13: { s: 'otogar', a: [.3, 1.4, -.4, 3.0, 8, 4], b: [0, 1.55, -.3, 1.7, 2, 4], fx: d => { d.bus.position.x = 4.8; }, c: (u) => [P('deniz', 0, -.3, { expr: 'worried', look: .5, armL: u < .5 ? [90, 20] : [30, 140], armR: [30, 140], talk: true }), P('sofor', 1.55, -1.1, { expr: 'surprised', look: -.8 })] },
  j14: { s: 'otogar', a: [.9, 1.45, -.8, 3.4, -12, 6], b: [1.8, 1.6, -1.8, 4.2, 0, 8], fx: d => { d.bus.position.x = 4.8; }, c: (u) => [P('sofor', 1.55, -1.1, { expr: u > .3 ? 'smile' : 'worried', look: -.6, armR: u > .5 ? [100, 10] : [12, 8] }), P('deniz', 0, -.3, { expr: 'smile', look: .7 })] },
  // ---- confession
  k1: { s: 'otogar', a: [.6, 1.4, -.6, 4.0, -10, 6], b: [.2, 1.4, .1, 2.8, 0, 6], fx: d => { d.bus.position.x = 4.8; }, c: (u) => [P('elif', mix(1.9, .7, clamp(u * 1.8)), mix(-1.7, .2, clamp(u * 1.8)), { walking: u < .55, expr: 'surprised', look: -.8, propR: 'suitcase', armR: [22, 6], talk: u > .65 }), P('deniz', -.7, .2, { expr: 'smile', look: .8 })] },
  k2: { s: 'otogar', a: [-.7, 1.45, .2, 2.2, 10, 4], b: [-.7, 1.5, .2, 1.7, 4, 4], glow: [-1.15, 1.02, .3], fx: d => { d.bus.position.x = 4.8; }, c: () => [P('deniz', -.7, .2, { expr: 'worried', armL: [80, 60], look: -.5, lookY: .4, sweat: 1 }), P('elif', .7, .2, { expr: 'neutral', look: -.8 })] },
  k3: { s: 'otogar', a: [0, 1.35, .2, 3.0, -8, 4], b: [-.25, 1.45, .2, 2.0, -3, 4], fx: d => { d.bus.position.x = 4.8; }, c: () => [P('deniz', -.65, .2, { expr: 'smile', look: .8, talk: true }), P('elif', .65, .2, { expr: 'surprised', look: -.8 })] },
  k4: { s: 'otogar', a: [.35, 1.4, .2, 2.0, 12, 4], b: [0, 1.4, .2, 3.0, -4, 6], fx: d => { d.bus.position.x = 4.8; }, c: (u) => [P('deniz', -.65, .2, { expr: 'smile', look: .8, talk: true, armR: [45, 60] }), P('elif', .65, .2, { expr: u > .65 ? 'smile' : 'worried', look: -.8 })] },
  k5: { s: 'otogar', a: [-.25, 1.45, .2, 2.4, -10, 2], b: [-.45, 1.5, .2, 1.7, -4, 2], fx: d => { d.bus.position.x = 4.8; }, c: () => [P('deniz', -.65, .2, { expr: 'worried', look: .8, talk: true, armR: [70, 30] }), P('elif', .65, .2, { expr: 'worried', look: -.8 })] },
  k6: { s: 'otogar', a: [.55, 1.45, .2, 2.0, 4, 2], b: [.65, 1.48, .2, 1.45, 0, 2], fx: d => { d.bus.position.x = 4.8; }, c: () => [P('elif', .65, .2, { expr: 'worried', look: -.5, lookY: .6 }), P('deniz', -.65, .2, { expr: 'worried', look: .8 })] },
  k7: { s: 'otogar', a: [.3, 1.4, .2, 2.4, 10, 4], b: [.45, 1.45, .2, 1.9, 4, 4], fx: d => { d.bus.position.x = 4.8; }, c: (u) => [P('deniz', -.65, .2, { expr: 'surprised', look: .8 }), P('elif', .65, .2, { expr: u > .4 ? 'smug' : 'smile', look: -.8, talk: true })] },
  k8: { s: 'otogar', a: [-.8, 1.3, .25, 1.6, 6, 6], b: [-.95, 1.15, .3, 1.15, 2, 6], glow: [-1.1, 1.02, .3], fx: d => { d.bus.position.x = 4.8; }, c: () => [P('deniz', -.65, .2, { expr: 'focused', armL: [80, 60], look: -.5, lookY: .5 })] },
  k9: { s: 'otogar', a: [0, 1.45, .2, 2.6, 0, 2], b: [0, 1.5, .2, 1.9, 0, 2], fx: d => { d.bus.position.x = 4.8; }, c: () => [P('deniz', -.55, .2, { expr: 'smile', look: .9, talk: true, armR: [70, 10] }), P('elif', .55, .2, { expr: 'surprised', look: -.9, armL: [70, 10] })] },
  k10: { s: 'otogar', a: [0, 1.35, .2, 2.6, -8, 4], b: [.4, 1.8, -1, 6.4, 8, 12], fx: (d, u) => { d.bus.position.x = 4.8 + clamp(u - .4) * 14; }, c: (u) => [P('deniz', -.45, .2, { expr: 'smile', look: .7, armR: [55, 20] }), P('elif', .45, .2, { expr: 'laugh', look: -.7, armL: [55, 20] })], suitcaseAt: [1.45, 0, .1] },
  k11: { s: 'salon', a: [0, 1.7, -1.5, 5.4, 10, 10], b: [0, 1.2, -.4, 3.0, 0, 8], c: (u, t) => [P('deniz', -.6, 0, { expr: 'smile', look: .8 }), P('elif', .6, 0, { expr: Math.sin(t * 2.4) > 0 ? 'grin' : 'smile', mouth: Math.max(0, Math.sin(t * 17)) * .7, look: -.8, armL: [70 + Math.sin(t * 4) * 35, 60], armR: [60 + Math.cos(t * 3) * 35, 70] })] },
  k12: { s: 'salon', a: [-.1, 1.35, .1, 2.4, -8, 4], b: [.1, 1.3, .1, 3.2, 6, 8], c: (u, t) => [P('deniz', -.6, 0, { expr: u < .5 ? 'smug' : 'laugh', look: .8, brow: 1 }), P('elif', .6, 0, { expr: u < .5 ? 'smile' : u < .75 ? 'angry' : 'laugh', mouth: u < .6 ? Math.max(0, Math.sin(t * 17)) * .7 : 0, look: -.8, armL: [40, 120], armR: [40, 120] })] },
  // ---- epilogue
  m1: { s: 'hastane', a: [0, 2.0, -2, 5.8, -14, 10], b: [-.2, 1.35, 0, 3.2, -4, 6], c: () => [P('nurse', .9, -.2, { expr: 'smile', look: -.7, armL: [62, 62] }), P('girlbaby', .25, .25, { y: .75, expr: 'laugh', mouth: 1 }), P('elif', -.85, -.1, { expr: 'smile', look: .8 }), P('deniz', -1.9, -.4, { expr: 'surprised', look: .8 })] },
  m2: { s: 'hastane', a: [.4, 1.2, .2, 1.9, 6, 8], b: [.3, 1.12, .25, 1.4, 0, 10], glow: [.4, 1.05, .34], c: () => [P('nurse', .9, -.2, { expr: 'surprised', look: -.8, lookY: .5, armL: [62, 62], talk: true }), P('girlbaby', .25, .25, { y: .75, armR: [95, 20] })] },
  m3: { s: 'hastane', a: [-.9, 1.35, 0, 3.0, -8, 4], b: [-.9, 1.45, 0, 2.0, -2, 4], c: (u) => [P('elif', -.45, 0, { expr: 'smile', look: -.8, armL: [70, 20] }), P('deniz', -1.35, 0, { expr: u > .55 ? 'smile' : 'worried', look: .9, lean: u > .55 ? 9 : 0, armR: [70, 20] })] },
  m4: { s: 'salon', a: [0, 1.5, -1, 5.6, -12, 12], b: [0, 1.0, 0, 3.6, -2, 10], c: () => [P('girl1', 0, .5, { expr: 'smile', armL: [50, 40], armR: [50, 40] }), P('elif', -1.15, -.3, { expr: 'grin', look: .7 }), P('deniz', 1.2, -.4, { expr: 'smile', look: -.7 }), P('dede', 2.3, -1.1, { expr: 'smile', look: -.8 })] },
  m5: { s: 'salon', a: [-.55, 1.15, .1, 2.8, -12, 6], b: [-.5, 1.1, .1, 2.3, -6, 6], c: () => [P('elif', -.95, .2, { expr: 'grin', look: .9, lean: 12, armL: [55, 40], armR: [80, 30], talk: true }), P('girl1', .05, .5, { look: -.7 })] },
  m6: { s: 'salon', a: [0, 1.0, .3, 3.0, 8, 8], b: [.3, .85, .5, 1.8, 2, 8], c: (u) => [P('elif', -1.2, -.2, { expr: 'smile', look: .8 }), P('dede', -2.1, -.9, { expr: 'smile', look: .8 }), P('deniz', 1.2, -.1, { expr: 'smile', look: -.8 }), P('girl1', 0, .5, { expr: 'focused', look: u < .3 ? -.8 : u < .5 ? -.5 : .85 })] },
  m7: { s: 'salon', a: [0, .72, .5, 1.3, 0, 6], b: [0, .72, .5, 1.05, 0, 6], c: () => [P('girl1', 0, .5, { expr: 'grin', talk: true, armL: [120, 20], look: .5 })] },
  m8: { s: 'salon', a: [.7, 1.3, 0, 2.4, -6, 4], b: [.95, 1.45, -.1, 1.7, 0, 4], c: (u) => [P('deniz', 1.1, -.1, { expr: u < .45 ? 'surprised' : 'worried', look: -.7, armR: [40, 140] }), P('girl1', 0, .5, { expr: 'smile' })] },
  m9: { s: 'salon', a: [.3, 1.1, .1, 2.6, 6, 6], b: [0, 1.4, -.6, 5.2, 0, 10], c: (u) => [P('deniz', .85, .2, { sc: .82, expr: 'laugh', look: -.8, armL: [80, 30] }), P('girl1', .1, .5, { expr: 'grin', armR: [110, 20] }), P('elif', -.9, -.2, { expr: 'smile', look: .8 }), P('dede', -1.9, -.9, { expr: 'smile', look: .8 })] },
  // ---- iron short
  n1: { s: 'sabah', a: [0, 2.0, -2.5, 6.0, 12, 12], b: [-.1, 1.45, -2.6, 2.8, 2, 8], c: (u) => [P('adam', -.1, -2.75, { y: -.02, expr: u < .4 ? 'smile' : 'surprised', armL: u < .4 ? [160, 20] : [40, 60], armR: u < .4 ? [160, 20] : [40, 60] })] },
  n2: { s: 'sabah', a: [0, 1.4, -2.4, 3.8, -8, 10], b: [0, 1.1, -2.4, 3.2, -3, 14], fx: (d, u) => { const k = S(clamp((u - .28) / .18)); d.bed.rotation.z = -.17 * k; d.bed.position.y = -.34 * k; d.bed.rotation.x = .07 * k; }, c: (u, t) => { const k = S(clamp((u - .28) / .18)); return [P('adam', -.1 + k * .15, -2.75 + .5 * k, { y: -.02 - .28 * k + Math.sin(clamp((u - .28) / .3) * Math.PI) * .45, expr: k > 0 ? 'surprised' : 'smile', armL: [120 * k + 20, 30], armR: [120 * k + 20, 30], lean: -10 * k })]; } },
  n3: { s: 'kapi', a: [-.4, 1.6, -2, 4.6, 10, 6], b: [0, 1.4, -2.4, 3.4, 0, 6], fx: (d, u) => { const k = S(clamp((u - .5) / .25)); d.door.rotation.z = -.2 * k; d.door.rotation.x = .12 * k; d.door.position.x = -.25 * k; }, c: (u) => [P('adam', mix(-2.6, -.75, clamp(u * 2.2)), -3.0, { walking: u < .45, expr: u > .55 ? 'surprised' : 'smile', armR: [95, 10], look: .7 })] },
  n4: { s: 'sokak', a: [-2.0, 1.6, -2, 5.0, -16, 14], b: [1.4, 1.2, -2, 4.4, 6, 18], fx: (d) => { for (const c of d.flat) c.scale.set(1.12, .22, 1.05); }, c: (u) => [P('adam', .2, -.9, { expr: 'surprised', look: u < .5 ? -.8 : .8, armL: [40, 50], armR: [40, 50] })] },
  n5: { s: 'kopru', a: [0, 2.6, -5, 9.0, -8, 4], b: [0, 1.8, -2, 6.0, 4, 6], fx: (d, u) => { const k = S(clamp((u - .15) / .3)); d.cables.position.y = -k * k * 7; d.cables.visible = k < .97; d.deck.rotation.z = -.05 * k; d.deck.position.y = 2.2 - .9 * k; }, c: () => [P('adam', -1.2, -.4, { expr: 'worried', look: .5 }), P('crowdB', .3, -.9, { expr: 'surprised', look: .4 }), P('teyze', 1.5, -.5, { expr: 'surprised', look: -.6 }), P('crowdA', -2.6, -1.1, { expr: 'worried', look: .8 })] },
  n6: { s: 'mutfak', a: [-.8, 1.7, -2.4, 4.6, -12, 8], b: [.3, 1.35, -2.2, 3.4, 6, 8], c: (u, t) => [P('adam', .1, -2.3, { expr: u > .5 ? 'angry' : 'worried', look: Math.sin(t * 2.4) * .8, armL: u > .6 ? [150, 60] : [40, 50], armR: u > .6 ? [150, 60] : [40, 50] })] },
  n7: { s: 'carsi', a: [-3.0, 1.5, -1, 3.8, 14, 6], b: [2.0, 1.4, -1, 4.2, -10, 6], c: (u, t) => [P('terzi', -2.6, -1.4, { expr: 'worried', look: Math.sin(t * 3), lookY: .6, armL: [50, 60], armR: [50, 60] }), P('berber', 0, -1.2, { expr: 'surprised', look: Math.sin(t * 2.6 + 2), armR: [120, 60] }), P('usta', 2.5, -1.4, { expr: 'angry', look: Math.sin(t * 2.2 + 4), lookY: .6, armL: [60, 70] })] },
  n8: { s: 'carsi', a: [2.6, 1.3, -1.4, 3.4, -24, 10], b: [-.4, 1.4, -1.8, 4.6, -10, 10], c: () => [P('usta', -1.6, -2.2, { expr: 'proud', look: .8, propR: 'nail', armR: [100, 40] }), P('teyze', -.55, -2.0, { expr: 'neutral', look: -.8 }), P('crowdA', .45, -1.75, { look: -.8 }), P('crowdB', 1.4, -1.5, { look: -.8 }), P('dede', 2.35, -1.25, { look: -.8 }), P('kidmom', 3.3, -1.0, { look: -.8 }), P('berber', 4.25, -.75, { look: -.8 })] },
  n9: { s: 'carsi', a: [-.6, 1.25, -2.0, 2.6, 10, 6], b: [-.3, 1.15, -1.9, 1.6, 4, 6], c: (u) => [P('teyze', -.55, -2.0, { expr: 'focused', look: -.7, propL: u > .45 ? 'bangle' : null, armL: u > .45 ? [95, 45] : [40, 100], armR: [30, 90] }), P('usta', -1.6, -2.2, { expr: 'surprised', look: .8 })] },
  n10: { s: 'carsi', a: [-1.05, 1.4, -2.0, 2.6, -6, 4], b: [-1.0, 1.3, -1.9, 3.6, 0, 8], c: (u) => [P('teyze', -.55, -2.0, { expr: 'worried', look: -.9, propL: u < .7 ? 'bangle' : null, armL: [95, 25], talk: true }), P('usta', -1.6, -2.2, { expr: u > .7 ? 'surprised' : 'smug', look: .9, propR: 'nail', armR: u > .7 ? [130, 40] : [90, 30] })] },
};

const E2 = ['deniz', 'elif'];
const FIT = { b6: ['mom', 'dad'], c1: ['mom', 'dad'], c2: ['mom', 'd1'], c3: ['dad', 'd1'], c4: ['mom', 'dad'], c6: ['dede', 'd1', 'mom'], d2: ['mom', 'd5'], d3: ['mom', 'd5'], e1: ['teacher', 'd7'], f1: ['bully', 'd10'], f4: ['bully', 'd10'], g1: ['d13', 'elif13'], g2: ['d13', 'elif13'], g4: ['d13', 'elif13'],
  i4: ['deniz', 'mate'], j5: ['deniz', 'kid'], j7: ['deniz', 'kidmom'], j10: ['deniz', 'sofor'], j14: ['deniz', 'sofor'], k1: E2, k3: E2, k4: E2, k5: E2, k9: E2, k10: E2, k11: E2, k12: E2, g5: ['d13', 'elif13'], h6: ['berber', 'deniz'], h7: ['berber', 'deniz'], m3: E2, m5: ['elif', 'girl1'], m6: ['elif', 'deniz'], m8: ['deniz', 'girl1'], m9: ['elif', 'deniz'], n9: ['teyze', 'usta'], n10: ['teyze', 'usta'] };

// ------------------------------------------------------------------ frame
const lineAt = t => { const L = ctx.data.lines; let i = 0; while (i + 1 < L.length && L[i + 1].start - .28 <= t) i++; return i; };
let camState = null;
export function frame(t) {
  const L = ctx.data.lines, i = lineAt(t), ln = L[i], sh = SHOTS[ln.id];
  const b0 = i ? ln.start - .28 : 0, b1 = i + 1 < L.length ? L[i + 1].start - .28 : ctx.data.DUR;
  const u = clamp((t - b0) / (b1 - b0)), tl = t - b0, set = sets[sh.s], env = set.env, x0 = set.x;
  for (const s of Object.values(sets)) s.g.visible = s === set;
  // lights
  hemi.color.set(env.sky); hemi.groundColor.set(env.ground); hemi.intensity = env.hemi;
  key.color.set(env.key); key.intensity = env.keyI; key.position.set(x0 + env.keyPos[0], env.keyPos[1], env.keyPos[2]); key.target.position.set(x0, .5, -2);
  for (const [l, p] of [[fill1, env.p1], [fill2, env.p2]]) { l.color.set(p[0]); l.intensity = p[1]; l.position.set(x0 + p[2][0], p[2][1], p[2][2]); }
  // set animation (reset moving parts first)
  const d = set.dyn;
  if (d.bed) { d.bed.rotation.set(0, 0, 0); d.bed.position.y = 0; }
  if (d.door) { d.door.rotation.set(0, 0, 0); d.door.position.x = 0; }
  if (d.cables) { d.cables.position.y = 0; d.cables.visible = true; d.deck.rotation.z = 0; d.deck.position.y = 2.2; }
  if (d.bus) { d.bus.position.x = sh.s === 'otogar' ? 1.2 : 0; }
  if (d.city) d.city.offset.x = (t * .06) % 1;
  if (d.fire) d.fire.forEach((f, k) => f.scale.y = 1 + .25 * Math.sin(t * 11 + k * 2));
  if (sh.fx) sh.fx(d, u, tl, t);
  // camera
  const e = S(u), c = sh.a.map((v, k) => mix(v, sh.b[k], e));
  let [cx, cy, cz, span, az, el] = c;
  const land = ctx.W > ctx.H; let vspan = land ? span * .7 : span * 1.22 + .12;
  if (!land) cy -= span * .03;
  if (tl < .25 && i && SHOTS[L[i - 1].id].s !== sh.s) span *= 1;
  const punch = i && SHOTS[L[i - 1].id].s !== sh.s ? 1 + .09 * (1 - S(clamp(tl / .45))) : 1;
  // two-shots: in portrait keep the principals inside the frame (in wide, only widen if needed)
  const fit = FIT[ln.id];
  if (fit) {
    const xs = sh.c(clamp(u), tl).filter(p => fit.includes(p.name)).map(p => p.x);
    if (xs.length > 1) { const lo = Math.min(...xs), hi = Math.max(...xs); cx = mix(cx, (lo + hi) / 2, .85); const need = (hi - lo + .95) / (ctx.W / ctx.H); if (vspan < need) vspan = need; }
  }
  const dist = vspan / 2 / Math.tan(17 * Math.PI / 180) * punch;
  const a = (az + Math.sin(t * .5) * 1.4) * Math.PI / 180, b = el * Math.PI / 180;
  const tgt = V(x0 + cx, cy, cz);
  ctx.cam.position.set(tgt.x + dist * Math.sin(a) * Math.cos(b), tgt.y + dist * Math.sin(b), tgt.z + dist * Math.cos(a) * Math.cos(b));
  ctx.cam.lookAt(tgt); ctx.cam.updateMatrixWorld(); camState = { sh, x0, u };
  if (sh.move) { ctx.cam.position.y += Math.sin(t * 17) * .012; }
  // cast
  for (const k of Object.values(toons)) k.hide();
  const list = sh.c(u, tl);
  const fps = ctx.fps, amp = ctx.data.env, speaking = t >= ln.start - .05 && t <= ln.end + .05;
  const used = {};
  list.forEach((p, idx) => {
    const n = (used[p.name] = (used[p.name] || 0) + 1), id = p.name + n;
    const toon = toons[id] ||= new Toon(LOOKS[p.name], scene);
    toon.show();
    const rate = p.fast ? 16 : 10;
    const walk = p.walking ? Math.abs(Math.sin(t * rate + idx)) : 0;
    const x = x0 + p.x, y = (p.y || 0) + walk * .05;
    const lit = env.lit;
    toon.place(x, y, p.z, ctx.cam, env === NIGHT ? [.86, .88, 1] : env === DUSK ? [1, .95, .93] : [1, 1, 1], p.sc || 1);
    toon.castFrom(key.position);
    if (y > .3 && !p.walking) toon.shadow.visible = false;
    const mouth = p.talk && speaking ? flap(amp, t, fps) : p.mouth || 0;
    const armSwing = p.walking ? Math.sin(t * rate + idx) * 24 : 0;
    toon.draw({
      expr: p.expr || 'neutral', mouth, blink: p.blink ?? blinkAt(t, idx + 2, [], fps), look: p.look || 0, lookY: p.lookY || 0,
      armL: p.armL || [14 + armSwing, 10], armR: p.armR || [14 - armSwing, 10], propL: p.propL, propR: p.propR, lean: (p.lean || 0) + (p.walking ? Math.sin(t * rate) * 2.5 : 0),
      bob: p.bob || 0, sweat: p.sweat, laughMarks: p.laughMarks, tilt: p.tilt, lit, rim: { color: env.p1[0], a: .28 },
    });
  });
  // loose props owned by a shot
  extras(sh, x0, u);
  const look = { focus: dist, coc: 5, range: dist * .9, sat: 1.12, bloom: env === NIGHT ? .85 : .6, vignette: .22 };
  return look;
}
let sockM, caseM;
function extras(sh, x0, u) {
  if (!sockM) {
    const tex = (draw) => K.canvasBasic(256, 256, draw, { transparent: true, depthWrite: false });
    const card = (w, h, draw) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex(draw)); m.layers.set(1); scene.add(m); return m; };
    sockM = card(.5, .5, c => { c.strokeStyle = PLUM; c.lineWidth = 9; c.fillStyle = '#e0322f'; for (const dx of [0, 80]) { c.beginPath(); c.moveTo(50 + dx, 30); c.lineTo(110 + dx, 30); c.lineTo(110 + dx, 150); c.quadraticCurveTo(150 + dx, 160, 146 + dx, 200); c.quadraticCurveTo(130 + dx, 236, 80 + dx, 210); c.lineTo(50 + dx, 170); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; c.fillRect(54 + dx, 40, 52, 22); c.fillStyle = '#e0322f'; } });
    caseM = card(.62, .5, c => { c.strokeStyle = PLUM; c.lineWidth = 10; c.strokeRect(96, 40, 64, 40); c.fillStyle = '#b8563a'; c.beginPath(); c.roundRect(26, 72, 204, 160, 24); c.fill(); c.stroke(); c.fillStyle = '#e8b23e'; c.fillRect(64, 72, 22, 160); c.fillRect(170, 72, 22, 160); });
  }
  sockM.visible = !!sh.socks && u > .15; if (sh.socks) { sockM.position.set(x0 + sh.socks[0], sh.socks[1], sh.socks[2] + .08); sockM.quaternion.copy(ctx.cam.quaternion); }
  caseM.visible = !!sh.suitcaseAt; if (sh.suitcaseAt) { caseM.position.set(x0 + sh.suitcaseAt[0], .25, sh.suitcaseAt[2]); caseM.quaternion.copy(ctx.cam.quaternion); }
}

// ------------------------------------------------------------------ 2D overlay: wrist glow, word counter, captions, cover title
function outlined(g, text, x, y, size, fill = '#ffffff') {
  g.font = `${size}px Cap`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = '#1a1030'; g.lineWidth = size * .2; g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y);
}
function captionGroups(line) {
  const w = line.words, out = [];
  for (let i = 0; i < w.length; i += 2) out.push({ text: w.slice(i, i + 2).map(x => x[0]).join(' '), s: w[i][1], e: w[Math.min(i + 1, w.length - 1)][2] });
  return out;
}
export function overlay(g, t) {
  const W = ctx.W, H = ctx.H, U = Math.min(W, H) / 1080, land = W > H;
  const L = ctx.data.lines, i = lineAt(t), ln = L[i];
  // glowing number on the wrist
  if (camState && camState.sh.glow && (!camState.sh.glowAfter || camState.u > camState.sh.glowAfter)) {
    const p = V(camState.x0 + camState.sh.glow[0], camState.sh.glow[1], camState.sh.glow[2]).project(ctx.cam);
    const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H, cnt = current(t);
    if (cnt && x > 0 && x < W && y > 0 && y < H) {
      const r = 74 * U * (1 + .06 * Math.sin(t * 7));
      const gr = g.createRadialGradient(x, y, r * .3, x, y, r * 1.7); gr.addColorStop(0, 'rgba(90,240,255,.75)'); gr.addColorStop(1, 'rgba(90,240,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 1.7, 0, 6.29); g.fill();
      g.fillStyle = '#10203a'; g.strokeStyle = '#7ff4ff'; g.lineWidth = 8 * U; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); g.stroke();
      outlined(g, String(cnt[1]), x, y + 4 * U, (String(cnt[1]).length > 2 ? 58 : 72) * U, '#8ff8ff');
    }
  }
  const cnt = current(t);
  if (cnt && !ctx.cover) {
    const x = land ? W - 190 * U : W / 2, y = land ? 112 * U : H * .085, age = t - cnt[0], pop = age < .35 ? 1 + .3 * (1 - age / .35) : 1;
    g.save(); g.translate(x, y); g.scale(pop, pop);
    g.fillStyle = 'rgba(16,24,52,.86)'; g.strokeStyle = cnt[1] <= 3 ? '#ff6a6a' : '#7ff4ff'; g.lineWidth = 6 * U;
    g.beginPath(); g.roundRect(-160 * U, -76 * U, 320 * U, 152 * U, 34 * U); g.fill(); g.stroke();
    outlined(g, cnt[2] || 'KALAN KELİME', 0, -40 * U, 30 * U, '#cfe8ff');
    outlined(g, String(cnt[1]), 0, 22 * U, 82 * U, cnt[1] <= 3 ? '#ff8a7a' : '#8ff8ff');
    g.restore();
  }
  if (!ctx.nocap && !ctx.cover && t >= ln.start - .02 && t < ln.end + .25) {
    const c = captionGroups(ln); let k = 0; while (k + 1 < c.length && c[k + 1].s <= t) k++;
    const size = 78 * U, text = c[k].text.toLocaleUpperCase('tr-TR');
    g.font = `${size}px Cap`; const mw = g.measureText(text).width, f = mw > W * .9 ? W * .9 / mw : 1;
    outlined(g, text, W / 2, H * .775, size * f, '#ffffff');
  }
  if (ctx.cover) {
    const lines = ctx.data.cover[land ? 'land' : 'port'];
    const size = (land ? 100 : 112) * U;
    lines.forEach((s, k) => outlined(g, s, W / 2, (land ? H * .78 : H * .68) + k * size * 1.12, size, k === lines.length - 1 ? '#ffe14a' : '#ffffff'));
  }
}
function current(t) { const C = ctx.data.counts; let r = null; for (const c of C) if (c[0] <= t) r = c; return r && r[1] !== null ? r : null; }
