// d14 — "Ya yarın uyanırken herkesin düşüncelerini duysaydın?" (long, short) + "Ya elektrik olmasaydı?" (elec)
import * as THREE from 'three';
import { Toon, flap, blinkAt, PLUM } from '/engine/src/toon.js';
import { smoother } from '/engine/src/camera.js';
import * as K from '/stories/film/kit.js';
const { V, HDR, add, rbox, cyl, ball, torus, lathe, mat, basic, D } = K;
const S = smoother, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;

const LOOKS = {
  arda: { height: 1.76, cloth: '#d8902a', pattern: 'stripes', hairStyle: 'side', hair: '#3c2218' },
  mom: { height: 1.66, body: 'dress', cloth: '#b8466a', hairStyle: 'bun', hair: '#3a2020', blush: true, trim: '#f2d27a' },
  dad: { height: 1.82, cloth: '#46607f', hairStyle: 'side', hair: '#2e2020', mustache: true, buttons: '#e8c060' },
  firinci: { height: 1.72, cloth: '#eef0f8', hat: 'cook', apron: true, mustache: '#6a3a24' },
  simitci: { height: 1.7, cloth: '#3f7a5a', hat: 'kasket', hatColor: '#a84a2a', apron: true, mustache: true },
  teyzeD: { height: 1.6, body: 'dress', bodyW: 212, cloth: '#4a7a9a', hat: 'headscarf', hatColor: '#8a3a6a', blush: true },
  genc: { height: 1.74, cloth: '#5a8a3a', hairStyle: 'curly', hair: '#2a1c18', pocket: true },
  amca: { height: 1.7, bodyW: 226, cloth: '#8a5f48', hairStyle: 'bald', hair: '#8a8490', mustache: '#8a8490', buttons: '#f0e0b0' },
  patron: { height: 1.74, bodyW: 224, cloth: '#2a3058', trim: '#c23a40', hairStyle: 'bald', hair: '#4a3a34', glasses: true },
  mudur: { height: 1.7, body: 'dress', cloth: '#3a6a60', hairStyle: 'pony', hair: '#2a1a14', glasses: true },
  calisan: { height: 1.7, cloth: '#7a5a9a', hairStyle: 'short', hair: '#6a3a1c' },
  nermin: { height: 1.56, body: 'dress', bodyW: 214, cloth: '#6a4a8a', hat: 'headscarf', hatColor: '#c8583a', glasses: true, blush: true },
  elif: { height: 1.68, body: 'dress', cloth: '#c23a52', hairStyle: 'long', hair: '#572216', blush: true, trim: '#f2d27a' },
  can: { height: 1.78, cloth: '#6a3a9a', hairStyle: 'curly', hair: '#2e1c18', buttons: '#f0c455' },
  seda: { height: 1.66, body: 'dress', cloth: '#2f8a86', hairStyle: 'pony', hair: '#7a4a1c', blush: true },
  kizcocuk: { height: 1.06, body: 'dress', cloth: '#f0a030', hairStyle: 'pigtails', hair: '#6a2e1c', blush: true, bow: '#ffd24a' },
  komsu: { height: 1.76, cloth: '#3f6a8a', hairStyle: 'short', hair: '#1e1614', mustache: true },
};

const sets = {};
let scene, ctx, hemi, key, fill1, fill2, toons = {}, cat, stars, zz = [];
function makeSet(name, build, env) {
  const g = new THREE.Group(); g.position.x = Object.keys(sets).length * 100; scene.add(g);
  const s = sets[name] = { name, g, x: g.position.x, dyn: {}, env }; build(g, s.dyn); return s;
}
const DAY = { sky: '#cfe4ff', ground: '#8a7468', hemi: 1.25, key: '#fff0d0', keyI: 2.0, keyPos: [-6, 9, 8], p1: ['#ffd9a0', 6, [3, 3.5, 1]], p2: ['#9fb8ff', 4, [-5, 3, 2]], tint: [1, 1, 1] };
const WARM = { sky: '#c4c0f4', ground: '#6a5460', hemi: 1.2, key: '#ffeacc', keyI: 1.5, keyPos: [-5, 7, 7], p1: ['#ffca80', 4, [2.8, 3.2, -2]], p2: ['#8f9cff', 4, [-5, 2.5, 3]], tint: [1, 1, 1] };
const NIGHT = { sky: '#7f90e0', ground: '#3a2a50', hemi: .95, key: '#9fb8ff', keyI: 1.5, keyPos: [-4, 8, 6], p1: ['#ffb45a', 9, [2.2, 1.8, -2]], p2: ['#6f7fe0', 3, [-4, 3, 2]], tint: [.86, .88, 1] };
const DUSK = { sky: '#d8a8d8', ground: '#5a3a58', hemi: 1.15, key: '#ffc080', keyI: 2.2, keyPos: [7, 6, 6], p1: ['#ffc070', 7, [2.5, 3, -1]], p2: ['#8a80ff', 4, [-5, 3, 3]], tint: [1, .95, .93] };
const DARK = { sky: '#7a8ad8', ground: '#2a2248', hemi: 1.15, key: '#a8c0ff', keyI: 1.9, keyPos: [-4, 8, 6], p1: ['#8a9af0', 5, [1.6, 2.2, -1]], p2: ['#5a6ac0', 3, [-4, 3, 2]], tint: [.78, .82, 1] };
const CANDLE = { sky: '#5a68b8', ground: '#3a2038', hemi: .7, key: '#8fa0e0', keyI: .8, keyPos: [-4, 8, 6], p1: ['#ffa040', 14, [-.6, 1.2, .2]], p2: ['#ff8830', 8, [1.8, 1.0, -.6]], tint: [1, .82, .66] };

function room(g, { paper, floor = 'parquet', wins = [-4.2, 4.2], view = 'day', curtain = '#a8323f', dado = '#8a5a3c', h = 7.4 } = {}) {
  if (floor === 'marble') K.marbleFloor(g, 22, 18, '#eee6d8', '#4a7a8f'); else K.parquet(g, 22, 18);
  K.classicWall(g, { wallMat: paper, wins, view, curtain: curtain && mat(curtain), dado, h, winW: 1.9, winH: 3.2 });
  for (const s of [-1, 1]) K.column(g, s * 6.9, -5.2, h - .9, .3);
  add(g, new THREE.PlaneGeometry(22, 8), mat('#6a5078'), 0, h + 3.9, -6.05, false);
}
const rug = (g, c) => K.rug(g, 5.6, 2.8, 0, -1.6, c);
const sign = (g, text, x, y, z, w = 2.6, col = '#1f5c52') => add(g, new THREE.PlaneGeometry(w, w / 5), K.canvasBasic(640, 128, (c, W, H) => { c.fillStyle = D(col); c.fillRect(0, 0, W, H); c.strokeStyle = D('#e8c060'); c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = D('#ffe9b0'); c.font = '66px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 5); }), x, y, z, false);
const teapot = (g, x, y, z) => { lathe(g, [[0, 0], [.1, 0], [.17, .1], [.13, .22], [.05, .26], [.07, .3], [0, .34]], '#e8485a', x, y, z); torus(g, .09, .018, '#e8485a', x - .17, y + .15, z); for (const s of [-.34, .36]) lathe(g, [[0, 0], [.07, 0], [.045, .05], [.06, .11], [0, .1]], '#f4f0ff', x + s, y, z + .12); };
function trafficLight(g, x, z) { lathe(g, [[0, 0], [.18, 0], [.07, .14], [.05, 2.6], [0, 2.6]], '#2a2a38', x, 0, z, 12); rbox(g, .34, .9, .26, '#22222e', x, 3.0, z, .08); [['#4a1418', .27], ['#4a3a10', 0], ['#0f3a1c', -.27]].forEach(([c, dy]) => ball(g, .1, c, x, 3.0 + dy, z + .14)); }
function candle3(g, x, y, z) { cyl(g, .05, .055, .24, '#fff3d8', x, y + .12, z, 10); const f = ball(g, .05, basic(HDR(3.4, 2.2, .7)), x, y + .31, z); f.scale.y = 1.8; f.castShadow = false; return f; }
function iceCart(g, x, z, d) {
  rbox(g, 2.0, .85, .9, '#4aa8d8', x, .85, z, .14); rbox(g, 2.1, .12, 1.0, '#f4ecd8', x, 1.34, z);
  for (const s of [-1, 1]) { const t = torus(g, .3, .07, '#2a2638', x + s * .7, .32, z + .5); ball(g, .06, '#e8b23e', x + s * .7, .32, z + .52); cyl(g, .03, .03, 1.3, '#d9a441', x + s * .95, 1.95, z - .3, 8); }
  for (let i = 0; i < 11; i++) rbox(g, .2, .08, 1.0, i % 2 ? '#f4ecd8' : '#e8485a', x - 1.0 + i * .2, 2.66, z - .1, .02).rotation.x = .28;
  sign(g, 'DONDURMA', x, .85, z + .47, 1.6, '#8a2f4a');
  const cols = ['#ff8fb0', '#ffe9a8', '#8a5a3a', '#9ae0a0'];
  d.scoops = cols.map((c, i) => ball(g, .17, c, x - .6 + i * .4, 1.52, z + .1));
  d.drips = []; for (let i = 0; i < 12; i++) { const b = ball(g, .04, cols[i % 4], x - .85 + i * .155, 1.3, z + .52); b.userData.ph = (i * .37) % 1; d.drips.push(b); }
}

function buildSets() {
  makeSet('yatak', (g, d) => {
    room(g, { paper: K.damask('#f0c8a0', '#d8a074'), wins: [-2.9, 3.4], curtain: '#3a7a9a' });
    d.bed = K.bed(g, -1.5, -3.0, '#c8583a'); K.table(g, 2.4, -3.2, .42, .72); K.clockFace(g, 2.4, 1.1, -3.2, .2);
    K.bookshelf(g, -5.4, -5.6, 1.4, 2.8); rug(g, '#2f7a6a'); K.chandelier(g, 0, 4.9, -3.5, .7);
  }, DAY);
  makeSet('yatakGece', (g, d) => {
    room(g, { paper: K.damask('#6a78b8', '#52609c'), wins: [-2.9, 3.4], view: 'night', curtain: '#7a3a6a', dado: '#5a3a2c' });
    d.bed = K.bed(g, -1.5, -3.0, '#3d6fa8'); K.table(g, 2.1, -2.9, .42, .72);
    d.lamp = lathe(g, [[0, 0], [.3, 0], [.16, .32], [0, .32]], basic(HDR(2.2, 1.6, .8)), 2.1, 1.02, -2.9); lathe(g, [[0, 0], [.16, 0], [.05, .08], [.04, .34], [0, .34]], '#d9a441', 2.1, .72, -2.9);
    K.bookshelf(g, -5.4, -5.6, 1.4, 2.8); rug(g, '#4a3a8a');
  }, NIGHT);
  makeSet('karanlik', (g, d) => {   // bedroom with the power cut
    room(g, { paper: K.damask('#4a5490', '#3c4478'), wins: [-2.9, 3.4], view: 'night', curtain: '#4a2a5a', dado: '#3a2a2c' });
    d.bed = K.bed(g, -1.5, -3.0, '#3a5a80');
    rbox(g, .9, 1.9, .7, '#c8ccd8', 2.2, .95, -3.2, .1); rbox(g, .04, .5, .05, '#6a6f80', 1.85, 1.25, -2.82); rbox(g, .9, .03, .04, '#8a8f9f', 2.2, 1.3, -2.84);
    rbox(g, .28, .36, .06, '#e8e4f0', .75, 1.35, -5.95); d.sw = rbox(g, .1, .18, .08, '#8a8fb0', .75, 1.35, -5.9);
    d.bulb = ball(g, .14, '#3a3a48', 0, 3.0, -2.6); cyl(g, .012, .012, 2.4, '#1a1a24', 0, 4.3, -2.6, 6);
    rug(g, '#2a2a5a');
  }, DARK);
  makeSet('mutfak', (g, d) => {
    K.marbleFloor(g, 22, 18, '#f0ead8', '#2f4a6a', .7);
    add(g, new THREE.PlaneGeometry(20, 8), K.painted(K.ciniTex({ kind: 'lale', rep: [20, 8] })), 0, 4, -4.6, false);
    for (const x of [-3.0, 3.0]) { rbox(g, 2.6, .95, .9, '#3f7a6a', x, .48, -3.9); rbox(g, 2.75, .14, 1.02, '#efe8da', x, 1.02, -3.9); }
    for (const s of [-1, 1]) K.column(g, s * 4.9, -4.1, 4.6, .24);
    rbox(g, 2.7, .1, 1.0, '#a86b3c', 0, .8, -.75); for (const s of [-1, 1]) cyl(g, .06, .05, .78, '#6a3f26', s * 1.2, .39, -.75);
    teapot(g, -.1, .86, -.75);
    for (const [x, c] of [[-.85, '#d8322f'], [.75, '#f0c455']]) { lathe(g, [[0, 0], [.2, .02], [.24, .06], [0, .03]], '#f4f0ff', x, .86, -.6); for (let i = 0; i < 4; i++) ball(g, .05, c, x - .08 + i * .055, .93, -.6); }
    K.chandelier(g, 0, 5.2, -2.6, .7);
  }, WARM);
  makeSet('hol', (g, d) => {
    K.marbleFloor(g, 22, 18, '#e8dcc8', '#8a4a4a', .9);
    add(g, new THREE.PlaneGeometry(20, 8), K.damask('#7ab09a', '#5a907c'), 0, 4, -4.2, false);
    for (const x of [-4.4, 4.4]) K.column(g, x, -3.7, 4.8, .26);
    for (const s of [-1, 1]) rbox(g, .24, 3.1, .3, '#f0e8d8', s * .98, 1.55, -4.05); torus(g, .98, .13, '#f0e8d8', 0, 3.05, -4.05, Math.PI).scale.y = .6;
    rbox(g, 1.72, 3.0, .12, K.painted(K.woodTex({ base: '#8a4f2a', vertical: true, rep: [1, 1] })), 0, 1.5, -3.95);
    for (const y of [.75, 2.15]) for (const x of [-.4, .4]) rbox(g, .6, 1.05, .08, '#a86338', x, y, -3.86);
    ball(g, .08, '#e8b23e', .62, 1.45, -3.8);
    K.table(g, -2.6, -3.4, .5, .85); K.chandelier(g, 0, 5.3, -2.5, .7); rug(g, '#8a2f3a');
  }, WARM);
  makeSet('sokak', (g, d) => {
    K.marbleFloor(g, 34, 18, '#a8a0a8', '#98909a', .8); K.skyDrum(g, 'day');
    K.facade(g, -7, -5.6, 4.4, '#e0b080', 2, 'BAKKAL', '#2f6a3a'); K.facade(g, -2.4, -5.8, 4.4, '#e8c8a0', 3, 'FIRIN', '#8a2f2f'); K.facade(g, 2.2, -5.7, 4.4, '#a8c0d8', 2, 'BERBER', '#2f4a7a'); K.facade(g, 6.8, -5.8, 4.4, '#d8a8a0', 3);
    K.lampPost(g, -4.9, -3.4); K.tree(g, 5.2, -3.6, .9); K.lampPost(g, 3.4, -3.4);
    rbox(g, 1.5, .8, .6, '#8a532f', -2.6, .4, -2.6); for (let i = 0; i < 5; i++) { const b = ball(g, .17, '#d8963a', -3.1 + i * .26, .93, -2.6); b.scale.set(.8, .7, 1.3); }
  }, DAY);
  makeSet('dolmus', (g, d) => {
    K.parquet(g, 14, 10, '#6a4a3a');
    const city = K.canvasBasic(2048, 512, (c, W, H) => K.paintView(c, W, H, 'day')); city.map.wrapS = THREE.RepeatWrapping; city.map.repeat.set(2, 1); d.city = city.map;
    add(g, new THREE.PlaneGeometry(16, 3.6), city, 0, 2.3, -3.2, false);
    rbox(g, 16, 1.3, .2, '#c8413e', 0, .65, -2.7); rbox(g, 16, .09, .26, '#d9a441', 0, 1.34, -2.66); rbox(g, 16, 1.1, .3, '#f0e4cc', 0, 3.75, -2.7, .14);
    for (let x = -6; x <= 6; x += 2) { rbox(g, .2, 2.2, .22, '#f0e4cc', x + 1, 2.35, -2.7, .08); torus(g, .92, .1, '#f0e4cc', x, 3.1, -2.66, Math.PI).scale.y = .3; }
    cyl(g, .035, .035, 14, '#d9a441', 0, 3.25, -1.6).rotation.z = Math.PI / 2;
    for (let x = -4; x <= 4; x += 1.6) { cyl(g, .012, .012, .34, '#2a2638', x, 3.07, -1.6, 6); torus(g, .09, .02, '#f0b63c', x, 2.82, -1.6); }
    for (const x of [-2.6, -1.2, 1.2, 2.6]) { rbox(g, 1.0, 1.05, .22, '#2f7a6a', x, .95, -1.9, .1); rbox(g, 1.0, .2, .7, '#2f7a6a', x, .5, -1.6, .08); torus(g, .32, .03, '#d9a441', x, 1.48, -1.9, Math.PI).scale.y = .5; }
  }, DAY);
  makeSet('ofis', (g, d) => {
    room(g, { paper: K.damask('#c8d4e0', '#a8b8c8'), wins: [-4.6, 4.6], curtain: '#3a4a7a' });
    rbox(g, 4.0, 2.2, .1, '#7a4a2c', 0, 2.55, -5.9);
    add(g, new THREE.PlaneGeometry(3.7, 1.95), K.canvasBasic(768, 400, (c, W, H) => { c.fillStyle = D('#fbf8f0'); c.fillRect(0, 0, W, H); c.fillStyle = D('#1f2440'); c.font = '58px Cap'; c.textAlign = 'center'; c.fillText('YENİ PROJE: RENK?', W / 2, 90); ['#e8485a', '#ff9a2a', '#2f8ae0', '#3fae6e'].forEach((col, i) => { c.fillStyle = D(col); c.beginPath(); c.roundRect(60 + i * 168, 150, 140, 180, 22); c.fill(); }); }), 0, 2.55, -5.82, false);
    rbox(g, 3.4, .12, 1.0, '#8a532f', 0, .8, -.9); rbox(g, 3.2, .7, .08, '#6a3f26', 0, .4, -.5);
    for (const x of [-1.2, 1.15]) { rbox(g, .6, .04, .42, '#3a3f55', x, .88, -.9); rbox(g, .6, .4, .04, '#3a3f55', x, 1.08, -1.12).rotation.x = -.18; }
    K.bookshelf(g, -6.0, -5.6, 1.2, 3.2); K.chandelier(g, 0, 5.3, -3, .7);
  }, DAY);
  makeSet('merdiven', (g, d) => {
    K.marbleFloor(g, 22, 18, '#d8d0c0', '#9a8a80', .8);
    add(g, new THREE.PlaneGeometry(20, 9), K.damask('#d8c090', '#c0a470'), 0, 4.5, -4.8, false);
    for (let i = 0; i < 9; i++) { rbox(g, .46, .2 * (i + 1), 1.6, '#e8dcc4', 1.3 + i * .44, .1 * (i + 1), -3.4, .02); cyl(g, .025, .025, .9, '#2a2638', 1.3 + i * .44, .2 * (i + 1) + .45, -2.65, 8); }
    const rail = rbox(g, 4.4, .08, .1, '#8a532f', 3.06, 1.9, -2.65, .02); rail.rotation.z = .427;
    rbox(g, 1.4, 2.7, .12, '#3f6a5a', -2.6, 1.35, -4.7); ball(g, .07, '#e8b23e', -2.1, 1.3, -4.6); sign(g, 'NO: 3', -2.6, 3.0, -4.6, 1.0, '#5a3a1f');
    K.column(g, -5.0, -4.3, 4.6, .22);
  }, WARM);
  makeSet('nermin', (g, d) => {
    room(g, { paper: K.damask('#e8b8b0', '#d09890'), wins: [-4.6, 4.6], curtain: '#7a3a5a' });
    d.fire = K.fireplace(g, 0, -5.9); K.sofa(g, -2.8, -3.7, '#2f7a6a'); K.sofa(g, 2.8, -3.7, '#b8404a');
    K.table(g, 0, -.7, .6, .7); teapot(g, 0, .7, -.7); K.chandelier(g, 0, 4.9, -3, 1); K.rug(g, 5.6, 2.8, 0, -1.6, '#8a2f3a');
  }, WARM);
  makeSet('kafe', (g, d) => {
    K.marbleFloor(g, 26, 18, '#c8a878', '#8a5a48', .9);
    room(g, { paper: K.damask('#3f7a70', '#2f625a'), wins: [-4.3, 0, 4.3], view: 'dusk', curtain: '#b8404a' });
    sign(g, 'KAHVE DÜKKÂNI', 0, 5.3, -5.7, 3.4, '#8a2f4a');
    rbox(g, 2.6, .1, 1.05, '#8a532f', 0, .8, -.85); lathe(g, [[0, 0], [.5, 0], [.45, .08], [.09, .14], [.12, .75], [0, .75]], '#6a3f26', 0, 0, -.85, 24);
    for (const x of [-.75, -.2, .35, .85]) { lathe(g, [[0, 0], [.09, .01], [0, .02]], '#f4f0ff', x, .86, -.6); lathe(g, [[0, 0], [.04, 0], [.035, .04], [.05, .09], [0, .085]], '#c8481e', x, .875, -.6); }
    for (const x of [-4.2, 4.2]) { K.table(g, x, -3.4, .55, .78); teapot(g, x, .78, -3.4); }
    K.chandelier(g, -2.6, 5.0, -2.5, .7); K.chandelier(g, 2.6, 5.0, -2.5, .7);
  }, DUSK);
  makeSet('park', (g, d) => {
    K.marbleFloor(g, 26, 18, '#8fb868', '#86ae60', 1.4); K.skyDrum(g, 'day');
    const path = add(g, new THREE.PlaneGeometry(26, 3.6), K.painted(K.stoneTex({ base: '#d8c4a4', rep: [8, 1.4] })), 0, .006, -.2, false); path.rotation.x = -Math.PI / 2;
    K.fountain(g, .4, -4.6); K.bench(g, 3.2, -2.6); K.tree(g, -5.0, -4.2, 1.25, '#5a9a4a'); K.tree(g, 5.0, -4.0, 1.2, '#d87a4a'); K.tree(g, -2.6, -6.0, 1.1); K.lampPost(g, 4.4, -1.8);
    // simit cart
    rbox(g, 1.3, .5, .6, '#c8413e', -2.5, .8, -1.9, .06); rbox(g, 1.4, .7, .66, basic(D('#bfe4ff'), { transparent: true, opacity: .35, depthWrite: false }), -2.5, 1.4, -1.9); rbox(g, 1.5, .1, .76, '#c8413e', -2.5, 1.8, -1.9);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) torus(g, .12, .045, '#c87a2e', -2.95 + i * .3, 1.15 + r * .26, -1.75); for (const s of [-1, 1]) torus(g, .26, .05, '#2a2638', -2.5 + s * .5, .28, -1.58);
  }, DAY);
  makeSet('parkGece', (g, d) => {
    K.marbleFloor(g, 26, 18, '#4f7a58', '#47704f', 1.4); K.skyDrum(g, 'night');
    const path = add(g, new THREE.PlaneGeometry(26, 3.6), K.painted(K.stoneTex({ base: '#a89880', rep: [8, 1.4] })), 0, .006, 1.0, false); path.rotation.x = -Math.PI / 2;
    K.bench(g, 0, -1.0); K.tree(g, -3.6, -3.4, 1.2, '#3a6a4a'); K.tree(g, 3.8, -3.8, 1.15, '#3a6a4a'); K.lampPost(g, -2.0, -2.0, true); K.fountain(g, 3.2, -5.6);
  }, NIGHT);
  makeSet('yol', (g, d) => {          // street, power cut: dead traffic lights, stopped tram
    K.marbleFloor(g, 34, 18, '#8a8694', '#7c7888', .8); K.skyDrum(g, 'day');
    K.facade(g, -7, -6.4, 4.4, '#e0b080', 2); K.facade(g, -2.4, -6.6, 4.4, '#d8d0c0', 3, 'ECZANE', '#1f5c52'); K.facade(g, 2.2, -6.5, 4.4, '#a8c0d8', 2); K.facade(g, 6.8, -6.6, 4.4, '#d8a8a0', 3);
    for (let x = -14; x < 14; x += .7) rbox(g, .12, .02, 1.3, '#4a4a58', x, .01, -3.6); for (const z of [-3.15, -4.05]) rbox(g, 30, .04, .08, '#b8bcc8', 0, .03, z);
    d.tram = K.tram(g, .9, -3.6); trafficLight(g, -2.0, -2.2); trafficLight(g, 3.9, -2.2);
  }, DAY);
  makeSet('dondurma', (g, d) => {
    K.marbleFloor(g, 30, 18, '#c8b498', '#a88a70', .8); K.skyDrum(g, 'day');
    K.facade(g, -4.6, -5.4, 4.4, '#d8a878', 2); K.facade(g, 0, -5.6, 4.4, '#e8d0a0', 3); K.facade(g, 4.6, -5.4, 4.4, '#b0c0c8', 2); K.tree(g, -3.8, -3.2, .9);
    iceCart(g, 0, -1.9, d);
  }, DAY);
  makeSet('gokyuzu', (g, d) => {
    K.marbleFloor(g, 30, 18, '#4a4a68', '#42425e', .8); K.skyDrum(g, 'night');
    K.facade(g, -6, -7, 4.0, '#3a3a58', 1); K.facade(g, 6, -7, 4.0, '#3a3a58', 1);
  }, DARK);
  makeSet('mahalle', (g, d) => {
    K.marbleFloor(g, 30, 18, '#8a7a78', '#7c6e70', .8); K.skyDrum(g, 'night');
    K.facade(g, -5.4, -5.4, 4.4, '#8a6a68', 2); K.facade(g, -.9, -5.6, 4.4, '#7a6a80', 3); K.facade(g, 3.7, -5.5, 4.4, '#8a7a68', 2);
    d.flames = [];
    rbox(g, 2.4, .1, .9, '#a86b3c', 0, .72, -1.2); for (const s of [-1, 1]) cyl(g, .05, .05, .7, '#6a3f26', s * 1.05, .35, -1.2);
    for (const x of [-.9, .1, .95]) d.flames.push(candle3(g, x, .77, -1.15));
    lathe(g, [[0, 0], [.42, .02], [.46, .06], [0, .05]], '#e8f0ff', -.4, .77, -1.1); for (let i = 0; i < 6; i++) { const b = ball(g, .08, '#d8963a', -.66 + i * .1, .86, -1.1); b.scale.set(1.2, .7, 1.4); }
    teapot(g, .55, .77, -1.3);
    for (const x of [-3.2, 3.2]) d.flames.push(candle3(g, x, 0, -1.6));
  }, CANDLE);
}

// ------------------------------------------------------------------ shots
const P = (name, x, z, o = {}) => ({ name, x, z, ...o });
// th: [who, text, fromU, style]  (thought bubble)   cu: name to cut in on   fit: framing
const ARDA = (x, z, o) => P('arda', x, z, o), EL = (o = {}) => P('elif', 0, -1.55, { y: -.02, ...o });
const cafeFriends = (u, o = {}) => [P('can', -1.35, -1.6, o.can || { expr: 'smile', look: .7 }), EL(o.elif || { expr: 'smile' }), P('seda', 1.35, -1.6, o.seda || { expr: 'smile', look: -.7 }), ARDA(o.ax ?? .62, -.1, o.arda || { expr: 'neutral', look: -.3, sc: .8, y: -.05 })];
const bedCast = (mom, arda) => [P('mom', .75, -1.6, mom), ARDA(-.75, -1.9, arda)];
const kitchen = (dad, arda, mom) => [P('dad', -.62, -1.6, dad), ARDA(.62, -1.6, arda), ...(mom ? [P('mom', 1.9, -2.6, mom)] : [])];
const ST = (s, a, b, c, o = {}) => ({ s, a, b, c, ...o });
const wig = t => Math.sin(t * 6);
const LONG = {
  a1: ST('kafe', [0, 1.3, -.9, 3.6, 0, 8], [0, 1.25, -.9, 2.8, 4, 6], () => cafeFriends(0, { can: { expr: 'surprised', look: .8 }, elif: { expr: 'surprised', look: .4 }, seda: { expr: 'surprised', look: -.8 }, arda: { expr: 'worried', sc: .8, sweat: 1 } })),
  a2: ST('kafe', [.3, 1.2, -.3, 2.2, -10, 4], [.45, 1.25, -.3, 1.7, -4, 4], () => cafeFriends(0, { can: { expr: 'worried', look: .8 }, arda: { expr: 'worried', sc: .8, sweat: 1, talk: true, armR: [70, 40] } })),
  a3: ST('kafe', [-1.3, 1.45, -1.6, 2.0, 6, 3], [-1.35, 1.5, -1.6, 1.5, 2, 3], () => cafeFriends(0, { can: { expr: 'worried', look: .4, lookY: .5 } })),
  b1: ST('yatak', [-.2, 1.7, -2, 5.2, 12, 9], [0, 1.35, -1.7, 3.1, 3, 7], (u) => bedCast({ expr: 'smile', look: -.8, talk: u > .5, armR: u < .5 ? [150, 20] : [30, 20] }, { expr: u < .4 ? 'smile' : 'neutral', blink: u < .3 ? 1 : undefined, look: .7 })),
  b2: ST('yatak', [.75, 1.5, -1.6, 2.4, -6, 3], [.75, 1.55, -1.6, 2.0, -2, 3], () => bedCast({ expr: 'smile', look: -.8 }, { expr: 'surprised', look: .8 }), { th: ['mom', 'YİNE GEÇ KALDI!', .12, 'angry'] }),
  b3: ST('yatak', [0, 1.35, -1.7, 3.2, -8, 6], [0, 1.35, -1.7, 2.6, 0, 5], (u) => bedCast({ expr: u > .5 ? 'smile' : 'neutral', look: -.8, talk: u > .5 }, { expr: 'worried', look: .8, talk: u < .45, armR: [40, 120] })),
  b4: ST('yatak', [-.75, 1.45, -1.9, 2.2, 8, 4], [-.75, 1.5, -1.9, 1.6, 2, 4], () => bedCast({ expr: 'smile', look: -.8 }, { expr: 'surprised', armL: [40, 140], armR: [40, 140] }), { cu: null }),
  b5: ST('mutfak', [0, 1.6, -1.5, 4.6, 12, 12], [0, 1.35, -1.4, 3.0, 2, 8], () => kitchen({ expr: 'smile', look: .7, propL: 'tea', armL: [30, 110] }, { expr: 'focused', look: -.9 }, { expr: 'smile', look: -.6 })),
  b6: ST('mutfak', [-.3, 1.45, -1.6, 2.6, -6, 5], [-.55, 1.5, -1.6, 2.2, -2, 5], (u) => kitchen({ expr: u < .5 ? 'smile' : 'smug', look: .7, talk: u < .45 }, { expr: u > .65 ? 'worried' : 'neutral', look: -.8 }), { th: ['dad', 'O KAZAK BENİM!', .55, 'angry'] }),
  b7: ST('mutfak', [0, 1.3, -1.6, 3.0, -10, 6], [.1, 1.35, -1.6, 3.8, 4, 8], (u) => kitchen({ expr: 'smile', look: .5, talk: u > .5, propR: u > .4 ? 'suitcase' : null, armR: [30, 15] }, { expr: 'smile', look: -.8 }, { expr: 'smile', look: -.6 })),
  b8: ST('hol', [-.4, 1.5, -2.4, 3.8, 10, 6], [-.7, 1.45, -2.4, 2.4, 3, 4], (u) => [P('dad', -.8, -2.4, { expr: 'worried', look: u > .4 ? -.4 : .6, lookY: .5, propR: 'suitcase', armR: [22, 6] }), ARDA(1.5, -2.0, { expr: 'smile', look: -.9 })], { th: ['dad', 'BUGÜN HANGİ PARK?', .45] }),
  b9: ST('hol', [1.4, 1.45, -2.0, 2.6, -10, 4], [1.3, 1.5, -2.0, 1.9, -4, 4], () => [ARDA(1.5, -2.0, { expr: 'worried', look: -.7, lookY: -.3, armR: [50, 130], talk: true })]),
  c1: ST('sokak', [-3.6, 1.5, -1.5, 5.0, -14, 8], [-2.3, 1.35, -1.6, 3.2, -4, 5], (u) => [P('firinci', -2.9, -2.0, { expr: 'grin', look: .6, armR: [110, 30] }), ARDA(mix(-.3, -1.6, clamp(u * 1.8)), -1.2, { walking: u < .55, expr: u > .6 ? 'surprised' : 'smile', look: -.8 })], { th: ['firinci', 'AYAKLARIM KOPTU!', .55] }),
  c2: ST('dolmus', [0, 1.7, -1.2, 5.4, -10, 7], [0, 1.45, -1.0, 3.8, 4, 6], () => [ARDA(0, -.5, { expr: 'surprised', armR: [165, 0], look: .3 }), P('teyzeD', -1.3, -1.25, { expr: 'neutral' }), P('genc', 1.25, -1.25, { expr: 'worried', look: -.4 }), P('amca', -2.55, -1.1, { expr: 'smug' }), P('mudur', 2.5, -1.1, { expr: 'neutral' })], { move: true, many: [['teyzeD', 'OCAK?', .25], ['genc', 'KİRA!', .45], ['amca', 'MANTI…', .65], ['mudur', 'TOPLANTI!', .8]] }),
  c3: ST('dolmus', [-1.3, 1.5, -1.2, 2.4, 8, 4], [-1.3, 1.5, -1.2, 2.0, 2, 4], (u, t) => [P('teyzeD', -1.3, -1.25, { expr: 'worried', look: wig(t) * .4, sweat: 1 }), ARDA(0, -.5, { expr: 'surprised', armR: [165, 0], look: -.8, bg: true })], { move: true, th: ['teyzeD', 'OCAĞI KAPATTIM MI?', .05] }),
  c4: ST('dolmus', [1.25, 1.55, -1.2, 2.4, -8, 4], [1.25, 1.6, -1.2, 2.0, -2, 4], () => [P('genc', 1.25, -1.25, { expr: 'worried', look: -.4, sweat: 1 }), ARDA(0, -.5, { expr: 'worried', armR: [165, 0], look: .8, bg: true })], { move: true, th: ['genc', 'KİRA YARIN!', .05, 'angry'] }),
  c5: ST('dolmus', [-2.4, 1.55, -1.1, 2.4, 10, 4], [-2.5, 1.55, -1.1, 2.0, 4, 4], () => [P('amca', -2.55, -1.1, { expr: 'smile', lookY: -.6, blink: 1 }), P('teyzeD', -1.3, -1.25, { expr: 'neutral', bg: true })], { move: true, th: ['amca', 'BOL YOĞURTLU MANTI', .05] }),
  c6: ST('dolmus', [0, 1.5, -.6, 3.4, 6, 4], [0, 1.6, -.5, 1.8, 0, 3], (u, t) => [ARDA(0, -.5, { expr: 'worried', armL: [95, 110], armR: [95, 110], sweat: 1, bob: Math.sin(t * 25) * 4 }), P('teyzeD', -1.3, -1.25, { bg: true }), P('genc', 1.25, -1.25, { bg: true })], { move: true, many: [['arda', '?!', .1], ['teyzeD', 'OCAK!', .3], ['genc', 'KİRA!', .5]] }),
  c7: ST('sokak', [1.5, 1.4, -1, 4.4, 12, 8], [3.0, 1.3, -.9, 3.2, 0, 6], (u) => [ARDA(mix(0, 3.2, u), -1.0, { walking: true, expr: u > .5 ? 'smile' : 'worried', look: .8, sweat: u < .4 ? 1 : 0 })]),
  p1: ST('park', [-.6, 1.5, -1.4, 4.6, 12, 8], [-1.4, 1.35, -1.3, 3.0, 3, 6], (u) => [P('simitci', -1.5, -1.2, { expr: 'smile', look: .8 }), ARDA(mix(1.9, -.1, clamp(u * 1.5)), -.9, { walking: u < .66, expr: 'smile', look: -.8 })]),
  p2: ST('park', [-1.5, 1.45, -1.2, 2.4, 6, 4], [-1.5, 1.5, -1.2, 2.0, 2, 4], () => [P('simitci', -1.5, -1.2, { expr: 'smug', look: .8 }), ARDA(-.1, -.9, { expr: 'smug', look: -.8 })], { th: ['simitci', 'YİNE BOZUK PARA SORACAK', .35] }),
  p3: ST('park', [-.8, 1.3, -1, 2.8, -10, 5], [-.8, 1.35, -1, 2.6, -2, 5], (u) => [P('simitci', -1.5, -1.2, { expr: u > .6 ? 'surprised' : 'smile', look: .8, propR: u > .65 ? 'coin' : null, armR: [70, 30] }), ARDA(-.1, -.9, { expr: 'grin', look: -.8, armL: [80, 15], propL: u < .65 ? 'coin' : 'simit' })]),
  p4: ST('park', [-1.5, 1.5, -1.2, 2.2, 8, 3], [-1.5, 1.55, -1.2, 1.7, 2, 3], () => [P('simitci', -1.5, -1.2, { expr: 'surprised', look: .8 })], { th: ['simitci', 'KIYAMET Mİ KOPUYOR?', .25, 'angry'] }),
  p5: ST('park', [1.2, 1.3, -1, 4.0, -12, 8], [1.6, 1.15, -.9, 2.9, -3, 5], () => [P('kizcocuk', 1.5, -.9, { expr: 'smile', lookY: -.8, look: .2, propR: 'balloon', armR: [100, 40] }), ARDA(-.1, -.9, { expr: 'smile', look: .8, bg: true })], { th: ['kizcocuk', 'BÜYÜYÜNCE BALON OLACAĞIM', .4, 'soft'] }),
  p6: ST('park', [-.1, 1.5, -.9, 2.8, 8, 4], [-.1, 1.55, -.9, 1.7, 0, 3], () => [ARDA(-.1, -.9, { expr: 'smile', look: .5, lookY: -.3 }), P('kizcocuk', 1.5, -.9, { expr: 'grin', propR: 'balloon', armR: [100, 40], bg: true })]),
  d1: ST('ofis', [0, 1.9, -2, 5.6, -14, 10], [0, 1.5, -1.6, 3.8, -3, 7], () => [P('patron', -.9, -1.7, { expr: 'neutral', look: .7, talk: true, armR: [100, 20] }), ARDA(.8, -1.7, { expr: 'worried', look: -.8 }), P('mudur', -2.5, -2.4, { expr: 'neutral', bg: true }), P('calisan', 2.4, -2.4, { expr: 'worried', bg: true })]),
  d2: ST('ofis', [-.9, 1.5, -1.7, 2.6, 8, 4], [-.9, 1.55, -1.7, 2.1, 2, 4], () => [P('patron', -.9, -1.7, { expr: 'smug', look: .6 }), ARDA(.8, -1.7, { expr: 'smug', look: -.8 })], { th: ['patron', 'TURUNCU DESİN DE GİDEYİM', .3] }),
  d3: ST('ofis', [0, 1.5, -1.6, 3.0, 6, 6], [-.2, 1.55, -1.6, 2.8, -4, 6], (u) => [ARDA(.8, -1.7, { expr: 'proud', look: -.8, talk: u < .3, armR: [110, 30] }), P('patron', -.9, -1.7, { expr: u > .4 ? 'grin' : 'neutral', look: .8, talk: u > .5, armL: u > .4 ? [150, 20] : [12, 8], armR: u > .4 ? [150, 20] : [12, 8], bob: u > .4 ? -Math.abs(Math.sin(u * 20)) * 14 : 0 })]),
  d4: ST('ofis', [.6, 1.4, -1.6, 4.4, 14, 9], [.7, 1.5, -1.6, 2.6, 2, 6], (u, t) => [ARDA(.7, -1.7, { expr: 'smug', armL: [40, 140], armR: [40, 140], tilt: Math.sin(t * 2) * 4 }), P('patron', -1.2, -2.0, { expr: 'grin', look: .8, armL: [60, 110], armR: [60, 110] }), P('mudur', -2.5, -2.4, { expr: 'smile' }), P('calisan', 2.4, -2.4, { expr: 'surprised', look: -.8 })]),
  d5: ST('ofis', [.2, 1.45, -1.7, 2.8, -10, 4], [0, 1.45, -1.7, 2.4, -3, 4], (u) => [P('mudur', -.8, -1.7, { expr: 'smile', look: .8, talk: u < .45, armR: [80, 40] }), ARDA(.75, -1.7, { expr: u > .6 ? 'worried' : 'smile', look: -.8 })], { th: ['mudur', 'ADIN NEYDİ SENİN?', .55] }),
  q1: ST('ofis', [0, 1.8, -2, 5.4, 12, 10], [0, 1.45, -1.8, 4.0, 4, 8], (u) => [P('patron', -1.6, -1.8, { expr: 'proud', talk: true, armR: [40, 110] }), P('mudur', -.45, -1.8, { expr: 'proud', mouth: Math.max(0, wig(u * 14)) * .6 }), P('calisan', .7, -1.8, { expr: 'proud', mouth: Math.max(0, wig(u * 17)) * .6 }), ARDA(1.85, -1.8, { expr: 'smile', look: -.8 })]),
  q2: ST('ofis', [-.45, 1.5, -1.8, 4.0, -8, 6], [-.45, 1.55, -1.8, 3.2, 0, 5], () => [P('patron', -1.6, -1.8, { expr: 'worried', lookY: .5 }), P('mudur', -.45, -1.8, { expr: 'worried', lookY: .5 }), P('calisan', .7, -1.8, { expr: 'worried', lookY: .5 }), ARDA(1.85, -1.8, { expr: 'smug', look: -.8, bg: true })], { many: [['patron', 'BAKLAVA', .1], ['mudur', 'BAKLAVA', .3], ['calisan', 'BAKLAVA!', .5]] }),
  q3: ST('ofis', [.1, 1.45, -1.8, 4.4, 10, 9], [.1, 1.35, -1.7, 3.2, 0, 7], (u) => [ARDA(.1, -1.6, { expr: 'proud', propR: 'tray', armR: [55, 60], talk: false }), P('patron', -1.5, -1.9, { expr: 'laugh', look: .8, armL: [150, 20], armR: [150, 20] }), P('mudur', 1.6, -1.9, { expr: 'grin', look: -.8, armL: [140, 20] }), P('calisan', -2.7, -2.3, { expr: 'laugh', bg: true })]),
  q4: ST('ofis', [.1, 1.5, -1.6, 2.6, -8, 3], [.1, 1.6, -1.6, 1.6, 0, 2], (u) => [ARDA(.1, -1.6, { expr: u > .6 ? 'focused' : 'smug', armL: u < .6 ? [100, 110] : [30, 20], armR: u < .6 ? [100, 110] : [30, 20] })]),
  e1: ST('merdiven', [.2, 1.8, -2, 5.6, -12, 10], [.4, 1.5, -2, 3.8, -3, 7], (u) => [ARDA(mix(-1.9, .1, clamp(u * 1.4)), -2.0, { walking: u < .7, expr: 'smile', look: .8 }), P('nermin', 1.0, -1.9, { expr: 'smile', look: -.8 })]),
  e2: ST('merdiven', [1.0, 1.4, -1.9, 2.6, 8, 4], [1.0, 1.45, -1.9, 2.3, 2, 4], (u) => [ARDA(-.35, -2.0, { expr: 'smile', look: .8 }), P('nermin', 1.0, -1.9, { expr: 'grin', look: -.8, talk: true, armL: [110, 20] })]),
  e3: ST('merdiven', [1.0, 1.45, -1.9, 2.3, -6, 3], [1.0, 1.5, -1.9, 1.7, 0, 2], () => [P('nermin', 1.0, -1.9, { expr: 'worried', look: -.3, lookY: .7 })], { th: ['nermin', 'BİR HAFTADIR KİMSE KAPIMI ÇALMADI', .3, 'soft'] }),
  e4: ST('merdiven', [.3, 1.5, -2, 3.4, 12, 6], [.4, 1.6, -2, 2.6, 4, 5], (u) => [ARDA(2.0, -2.0, { y: .42, expr: 'worried', look: -.8, sweat: u > .4 ? 1 : 0 }), P('nermin', .5, -1.9, { expr: 'worried', look: .5, lookY: .3 })]),
  e5: ST('merdiven', [.6, 1.4, -1.9, 3.0, -8, 5], [.5, 1.4, -1.9, 2.6, 0, 4], (u) => [ARDA(mix(1.9, -.1, clamp(u * 1.8)), -2.0, { y: mix(.42, 0, clamp(u * 2.5)), walking: u < .55, expr: 'smile', look: .8, talk: u > .55 }), P('nermin', 1.0, -1.9, { expr: u > .7 ? 'surprised' : 'worried', look: -.8 })]),
  e6: ST('nermin', [0, 1.5, -1.6, 4.6, 8, 10], [.1, 1.25, -1.4, 2.8, 0, 6], () => [P('nermin', .65, -1.5, { expr: 'laugh', look: -.7, propL: 'tea', armL: [45, 80] }), ARDA(-.65, -1.5, { expr: 'smile', look: .8, propR: 'tea', armR: [45, 80] })], { th: ['nermin', 'GEL… İYİ Kİ GELDİN', .4, 'soft'] }),
  f1: ST('kafe', [0, 1.6, -1.4, 5.0, -12, 10], [0, 1.3, -1.3, 3.4, -3, 7], (u, t) => cafeFriends(u, { can: { expr: 'laugh', look: .7, talk: true }, elif: { expr: 'smile' }, seda: { expr: 'grin', look: -.7 }, arda: { expr: 'smile', sc: .8, look: -.5 } })),
  f2: ST('kafe', [.3, 1.2, -.4, 2.6, 10, 5], [.15, 1.3, -1.1, 2.2, 4, 4], () => cafeFriends(0, { arda: { expr: 'worried', sc: .8, look: -.5 }, elif: { expr: 'smile' } }), { th: ['arda', 'BENİ SEVİYOR MU?', .55, 'soft'] }),
  f3: ST('kafe', [0, 1.45, -1.55, 2.4, -5, 2], [0, 1.5, -1.55, 1.7, 0, 2], () => cafeFriends(0, { arda: { expr: 'focused', sc: .8, look: -.5 }, elif: { expr: 'neutral' } }), { th: ['elif', '. . .', .4] }),
  f4: ST('kafe', [0, 1.5, -1.55, 2.2, 6, 2], [0, 1.55, -1.55, 1.8, 0, 2], () => [EL({ expr: 'smile', lookY: .4, look: .3 })], { th: ['elif', 'BUGÜN SÖYLEMELİ MİYİM?', .2, 'soft'] }),
  f5: ST('kafe', [0, 1.3, -.9, 2.8, -10, 3], [.15, 1.3, -.9, 2.2, -2, 3], (u) => cafeFriends(u, { elif: { expr: 'smile', look: .7, lean: mix(0, 12, u), laughMarks: 0 }, arda: { expr: 'surprised', sc: .8, look: -.6, sweat: 1, bob: -Math.abs(Math.sin(u * 30)) * 10 } })),
  f6: ST('kafe', [.3, 1.35, -.8, 2.4, 8, 3], [.2, 1.4, -.9, 2.0, 2, 3], (u) => cafeFriends(u, { elif: { expr: 'worried', look: .7, lean: 12, talk: true }, arda: { expr: u > .7 ? 'worried' : 'smile', sc: .8, look: -.6 } })),
  f7: ST('kafe', [0, 1.3, -1.1, 3.4, 0, 8], [0, 1.2, -1.0, 4.2, 6, 10], (u, t) => cafeFriends(u, { can: { expr: 'laugh', laughMarks: 1, bob: Math.sin(t * 18) * 6 }, elif: { expr: 'laugh' }, seda: { expr: 'laugh', laughMarks: 1 }, arda: { expr: 'worried', sc: .8, y: mix(-.05, -.95, S(clamp((u - .35) / .5))), sweat: 1 } })),
  g1: ST('kafe', [-1.35, 1.45, -1.6, 2.8, 12, 4], [-1.3, 1.45, -1.6, 2.3, 4, 4], (u, t) => cafeFriends(u, { can: { expr: 'laugh', talk: true, look: .7, armR: [110 + wig(t) * 20, 40] }, elif: { expr: 'grin', look: -.7 } })),
  g2: ST('kafe', [-1.35, 1.5, -1.6, 2.2, -4, 2], [-1.35, 1.55, -1.6, 1.7, 0, 2], () => [P('can', -1.35, -1.6, { expr: 'smile', look: .4 })], { th: ['can', 'KİRAYI ÖDEYEMİYORUM…', .2, 'dark'] }),
  g3: ST('kafe', [-.2, 1.45, -.9, 3.6, 8, 6], [-.4, 1.45, -1.1, 3.0, 0, 5], () => cafeFriends(0, { can: { expr: 'smile', look: .8 }, arda: { expr: 'grin', sc: .8, look: -.8, talk: true, armL: [120, 30] } })),
  g4: ST('kafe', [0, 1.3, -1.1, 3.4, -6, 8], [0, 1.3, -1.1, 3.9, 0, 9], () => cafeFriends(0, { can: { expr: 'surprised', look: .8 }, elif: { expr: 'surprised', look: -.7 }, seda: { expr: 'surprised', look: -.8 }, arda: { expr: 'smile', sc: .8, look: -.6 } })),
  g5: ST('kafe', [-1.3, 1.4, -1.6, 2.8, -10, 2], [-1.35, 1.55, -1.6, 2.0, -3, 1], (u) => cafeFriends(u, { can: { expr: 'angry', look: .8, talk: u > .55, y: mix(-.1, .06, clamp(u * 4)) }, arda: { expr: 'worried', sc: .8, look: -.7 } })),
  g6: ST('kafe', [.55, 1.15, -.3, 2.2, -12, 6], [.6, 1.2, -.3, 1.8, -6, 5], () => cafeFriends(0, { can: { expr: 'angry', look: .8 }, arda: { expr: 'worried', sc: .8, look: -.8, talk: true, armR: [50, 110] } })),
  g7: ST('kafe', [-1.8, 1.4, -1.6, 3.4, 8, 6], [-2.6, 1.3, -1.6, 3.4, 16, 6], (u) => cafeFriends(u, { can: { expr: 'worried', look: -.8, walking: u > .25, lean: -4 }, arda: { expr: 'worried', sc: .8, look: -.9 } }).map(p => p.name === 'can' ? { ...p, x: mix(-1.45, -3.6, clamp((u - .25) * 1.3)) } : p), { th: ['can', 'UTANDIM.', .55, 'dark'] }),
  r1: ST('kafe', [.3, 1.45, -1.2, 3.8, 14, 8], [.3, 1.35, -1.0, 3.0, 4, 6], () => [EL({ expr: 'worried', look: .5 }), P('seda', 1.35, -1.6, { expr: 'angry', look: -.8 }), ARDA(.62, -.1, { expr: 'worried', sc: .8, y: -.05, sweat: 1 })]),
  r2: ST('kafe', [1.35, 1.45, -1.6, 2.2, -8, 3], [1.35, 1.5, -1.6, 1.8, -2, 3], () => [P('seda', 1.35, -1.6, { expr: 'angry', look: -.8 })], { th: ['seda', 'BUNA BİR DAHA SIR VERİLMEZ', .15, 'dark'] }),
  r3: ST('kafe', [0, 1.5, -1.55, 2.2, 8, 2], [0, 1.55, -1.55, 1.7, 2, 2], () => [EL({ expr: 'worried', look: .5, lookY: .5 })], { th: ['elif', 'ONU BÖYLE BİLMEZDİM', .4, 'dark'] }),
  r4: ST('kafe', [.62, 1.2, -.1, 2.0, -6, 3], [.62, 1.3, -.1, 1.4, 0, 2], (u) => [ARDA(.62, -.1, { expr: 'worried', sc: .8, y: -.05, lookY: .7, armL: u > .5 ? [95, 120] : [12, 8], armR: u > .5 ? [95, 120] : [12, 8] }), EL({ expr: 'worried', bg: true })]),
  h1: ST('sokak', [-1, 1.3, -1, 3.6, -10, 6], [1.0, 1.2, -1, 3.2, 4, 5], (u) => [ARDA(mix(-1.5, 1.2, u), -1.0, { walking: true, expr: 'worried', look: .3, lookY: .8, lean: 6 })], { dim: true }),
  h2: ST('parkGece', [-1.8, 1.7, -.5, 6.0, 12, 10], [-.4, 1.25, -.7, 3.4, 3, 7], (u) => [ARDA(mix(-3.8, -2.0, clamp(u * 1.6)), .7, { walking: u < .6, expr: 'neutral', look: .7 }), P('dad', .1, -.68, { y: -.28, expr: 'worried', lookY: .7, propR: 'suitcase', armR: [30, 60] })]),
  h3: ST('parkGece', [-2.0, 1.45, .7, 2.2, 6, 3], [-2.0, 1.55, .7, 1.4, 0, 2], () => [ARDA(-2.0, .7, { expr: 'surprised', look: .8 })]),
  h4: ST('parkGece', [.1, 1.2, -.85, 2.8, -8, 5], [.1, 1.3, -.85, 2.0, -2, 4], () => [P('dad', .1, -.68, { y: -.28, expr: 'worried', lookY: .8, look: .1, propR: 'suitcase', armR: [30, 60] })], { th: ['dad', 'İŞİM YOK… NASIL SÖYLERİM?', .3, 'dark'] }),
  h5: ST('parkGece', [-1.8, 1.45, .6, 2.4, -10, 4], [-1.8, 1.5, .6, 1.9, -2, 3], (u) => [ARDA(-1.9, .7, { expr: u < .5 ? 'surprised' : 'focused', look: .8, mouth: u < .45 ? .8 : 0, armL: [40, 135], armR: [40, 135], sweat: 1 }), P('dad', .1, -.68, { y: -.28, expr: 'worried', lookY: .7, bg: true })]),
  h6: ST('parkGece', [-.5, 1.3, -.4, 4.2, 10, 8], [-.2, 1.2, -.7, 3.0, 2, 6], (u) => [ARDA(mix(-1.9, -.65, clamp(u * 2)), mix(.7, -.8, clamp(u * 2)), { walking: u < .5, y: mix(0, -.28, S(clamp((u - .5) * 3))), expr: 'neutral', look: .7 }), P('dad', .35, -.68, { y: -.28, expr: u > .6 ? 'surprised' : 'worried', look: u > .6 ? -.8 : 0, lookY: u > .6 ? 0 : .7 })]),
  h7: ST('parkGece', [-.15, 1.2, -.8, 2.8, -6, 5], [-.15, 1.25, -.8, 2.4, 0, 4], (u) => [ARDA(-.65, -.68, { y: -.28, expr: 'smile', look: .8, talk: u > .35 }), P('dad', .35, -.68, { y: -.28, expr: 'worried', look: -.6 })]),
  t1: ST('parkGece', [.35, 1.25, -.85, 2.4, 8, 4], [.3, 1.25, -.85, 2.0, 2, 3], () => [P('dad', .35, -.68, { y: -.28, expr: 'smile', look: -.8, talk: true }), ARDA(-.65, -.68, { y: -.28, expr: 'neutral', look: .8, bg: true })]),
  t2: ST('parkGece', [-.65, 1.25, -.8, 2.2, -8, 3], [-.65, 1.3, -.8, 1.6, -2, 3], () => [ARDA(-.65, -.68, { y: -.28, expr: 'worried', look: -.2, lookY: .6 }), P('dad', .35, -.68, { y: -.28, expr: 'smile', look: -.8, bg: true })]),
  t3: ST('parkGece', [-.15, 1.15, -.8, 2.6, 6, 6], [-.15, 1.1, -.8, 2.2, 0, 5], (u) => [ARDA(-.65, -.68, { y: -.28, expr: 'smile', look: .8, propR: 'simit', armR: u > .5 ? [80, 10] : [40, 110] }), P('dad', .35, -.68, { y: -.28, expr: u > .7 ? 'smile' : 'neutral', look: -.7, armL: u > .6 ? [70, 30] : [12, 8] })]),
  t4: ST('parkGece', [-.2, 1.3, -.8, 3.4, -12, 6], [-.1, 1.2, -.8, 2.2, -3, 5], (u, t) => [ARDA(-.65, -.68, { y: -.28, expr: 'neutral', look: .2, propR: 'simit', armR: [40, 110] }), P('dad', .35, -.68, { y: -.28, expr: 'worried', lookY: .7, propL: 'simit', armL: [40 + Math.sin(t * 30) * 4, 110] })]),
  t5: ST('parkGece', [-.6, 1.25, -.8, 2.4, 10, 4], [-.45, 1.25, -.8, 2.2, 3, 4], () => [ARDA(-.65, -.68, { y: -.28, expr: 'worried', look: .8, talk: true }), P('dad', .35, -.68, { y: -.28, expr: 'neutral', look: -.8 })]),
  t6: ST('parkGece', [.15, 1.25, -.85, 2.6, -8, 4], [0, 1.25, -.85, 2.3, 0, 4], (u) => [ARDA(-.65, -.68, { y: -.28, expr: u > .7 ? 'smile' : 'worried', look: .8, talk: u > .5 && u < .7 }), P('dad', .35, -.68, { y: -.28, expr: 'smile', look: -.9, talk: u < .45 || u > .75, armL: [50, 60] })]),
  h8: ST('parkGece', [.35, 1.3, -.85, 2.2, 6, 3], [.35, 1.35, -.85, 1.7, 0, 2], (u) => [P('dad', .35, -.68, { y: -.28, expr: 'smile', look: -.3, lookY: u > .5 ? .8 : 0, talk: u < .5 }), ARDA(-.65, -.68, { y: -.28, look: .8, bg: true })]),
  h9: ST('parkGece', [.1, 1.25, -.85, 2.4, -10, 3], [.3, 1.35, -.85, 1.8, -3, 2], () => [P('dad', .35, -.68, { y: -.28, expr: 'worried', look: -.8, talk: true, lookY: .2 }), ARDA(-.65, -.68, { y: -.28, expr: 'worried', look: .8 })]),
  h10: ST('parkGece', [-.15, 1.2, -.8, 2.6, 8, 5], [-.2, 1.9, -1.4, 6.0, 0, 12], () => [ARDA(-.65, -.68, { y: -.28, expr: 'smile', look: .7 }), P('dad', .35, -.68, { y: -.28, expr: 'smile', look: -.7, talk: false, armL: [60, 40] })]),
  i1: ST('yatakGece', [.5, 1.6, -1.8, 4.4, 14, 9], [.6, 1.45, -1.6, 2.6, 4, 6], () => [ARDA(.6, -1.6, { expr: 'focused', propR: 'phone', armR: [45, 115], look: .4, lookY: .5 })]),
  i2: ST('yatakGece', [.6, 1.5, -1.6, 2.4, -10, 4], [.6, 1.55, -1.6, 1.8, -3, 3], (u) => [ARDA(.6, -1.6, { expr: 'worried', propR: u > .55 ? 'dead' : 'phone', armR: [45, 115], lookY: .6, look: .4 })]),
  i3: ST('yatakGece', [.6, 1.5, -1.6, 2.2, 6, 3], [.6, 1.5, -1.6, 2.8, 0, 6], (u) => [ARDA(.6, -1.6, { expr: u > .4 ? 'laugh' : 'surprised', propR: 'phone', armR: [45, 115], lookY: .4, look: .4 })], { th: ['arda', 'YARIN ÇAY İÇ. HESAP SENDE.', .25, 'msg'] }),
  i4: ST('yatakGece', [-1.5, 1.6, -2.8, 4.8, -12, 14], [-1.5, 1.35, -2.9, 2.9, -3, 14], (u) => [ARDA(-1.5, -3.2, { y: -.02, expr: 'smile', blink: u > .7 ? 1 : undefined, tilt: 6, mouth: 0, talk: u < .7 })]),
  j1: ST('yatak', [-.2, 1.7, -2, 5.0, -12, 9], [0, 1.35, -1.7, 3.0, -3, 7], (u) => bedCast({ expr: 'smile', look: -.8, talk: u > .5, armR: u < .5 ? [150, 20] : [30, 20] }, { expr: 'neutral', blink: u < .3 ? 1 : undefined, look: .7 })),
  j2: ST('yatak', [-.3, 1.4, -1.8, 3.0, 8, 4], [-.75, 1.45, -1.9, 1.8, 2, 3], () => bedCast({ expr: 'smile', look: -.8 }, { expr: 'focused', look: .8 })),
  j3: ST('yatak', [-.75, 1.45, -1.9, 2.0, -6, 3], [-.3, 1.5, -1.8, 4.2, 0, 8], (u) => bedCast({ expr: 'smile', look: -.8 }, { expr: u > .35 ? 'laugh' : 'smile', armL: u > .35 ? [160, 20] : [12, 8], armR: u > .35 ? [160, 20] : [12, 8] })),
  j4: ST('yatak', [0, 1.35, -1.7, 2.8, 10, 5], [0, 1.4, -1.7, 2.4, 3, 4], (u) => bedCast({ expr: 'smile', look: -.8 }, { expr: 'smile', look: .8, talk: u > .15, armR: [50, 60] })),
  j5: ST('yatak', [.75, 1.45, -1.6, 2.4, -8, 4], [.5, 1.45, -1.7, 2.8, -2, 5], (u, t) => bedCast({ expr: 'laugh', look: -.8, talk: true, laughMarks: 1, bob: Math.sin(t * 16) * 4 }, { expr: 'grin', look: .8 })),
  j6: ST('yatak', [-.4, 1.3, -1.4, 4.0, 10, 10], [.1, .65, -.6, 2.4, 2, 10], (u) => [ARDA(-.75, -1.9, { expr: 'smile', walking: u < .3, look: .8, lookY: .7 })], { cat: [.35, -.6, 'stare'] }),
  j7: ST('yatak', [.35, .45, -.6, 1.6, 0, 4], [.35, .48, -.6, 1.1, 0, 4], (u) => [ARDA(-.75, -1.9, { expr: 'surprised', look: .8, lookY: .7, bg: true })], { cat: [.35, -.6, 'stare'], th: ['cat', 'MAMA KABI YİNE BOŞ, BECERİKSİZ.', .2, 'angry'] }),
};

const SHORTS = {
  s1: ST('yatak', [0, 1.35, -1.7, 3.8, -8, 6], [.1, 1.4, -1.7, 3.35, 0, 5], (u) => bedCast({ expr: u < .65 ? 'smile' : 'angry', look: -.8, talk: u < .35, armR: u < .35 ? [150, 20] : [95, 60], armL: u < .15 ? [150, 20] : [12, 8] }, { expr: u < .15 || u >= .65 ? 'surprised' : 'neutral', look: .8, bob: u < .15 ? -Math.abs(Math.sin(u * 40)) * 14 : 0 }), { th: ['mom', 'YİNE GEÇ KALDI!', .66, 'angry'] }),
  s2: ST('yatak', [-.75, 1.45, -1.9, 2.2, 8, 4], [-.75, 1.5, -1.9, 1.7, 2, 4], () => bedCast({ expr: 'smile', look: -.8 }, { expr: 'surprised', armL: [40, 140], armR: [40, 140] })),
  s3: { ...LONG.b6, th: ['dad', 'O BENİM KAZAĞIM!', .62, 'angry'] },
  s4: ST('dolmus', [0, 1.6, -1.1, 3.9, -6, 4], [0, 1.55, -1.1, 3.3, 3, 4], () => [P('teyzeD', -.72, -1.3, { expr: 'worried', look: .4 }), P('genc', .72, -1.3, { expr: 'worried', look: -.4 }), ARDA(0, -.45, { expr: 'surprised', armR: [165, 0], sc: .85 })], { move: true, many: [['teyzeD', 'OCAK?', .3], ['genc', 'KİRA!', .6]] }),
  s5: { ...LONG.d2, th: ['patron', 'TURUNCU DESİN…', .6] },
  s6: { ...LONG.d3, c: (u) => [ARDA(.8, -1.7, { expr: 'proud', look: -.8, talk: u < .35, armR: [110, 30] }), P('patron', -.9, -1.7, { expr: u > .35 ? 'grin' : 'neutral', look: .8, armL: u > .35 ? [150, 20] : [12, 8], armR: u > .35 ? [150, 20] : [12, 8], bob: u > .35 ? -Math.abs(Math.sin(u * 20)) * 14 : 0 })] },
  s7: { ...LONG.f1, b: [0, 1.35, -1.4, 2.6, 4, 5], th: ['arda', 'BENİ SEVİYOR MU?', .72, 'soft'], c: () => cafeFriends(0, { arda: { expr: 'worried', sc: .8, look: -.5 } }) },
  s8: { ...LONG.f4, th: ['elif', 'BUGÜN SÖYLEMELİ MİYİM?', .35, 'soft'] },
  s9: LONG.f5,
  s10: { ...LONG.f6, a: [.3, 1.3, -.9, 3.4, 6, 3], b: [.2, 1.35, -1.0, 3.0, 2, 3], c: (u) => cafeFriends(u, { ax: 1.0, can: { expr: u > .6 ? 'laugh' : 'smile', look: .7 }, seda: { expr: u > .6 ? 'laugh' : 'smile', look: -.7 }, elif: { expr: 'worried', look: .7, lean: 12, talk: true }, arda: { expr: u > .6 ? 'surprised' : 'smile', sc: .8, look: -.6, sweat: u > .6 ? 1 : 0 } }) },
};

const n9cast = (u) => [ARDA(-.55, -1.9, { expr: u > .65 ? 'surprised' : 'smile', look: .8 }), P('nermin', .5, -1.8, { expr: 'worried', look: -.9, talk: u > .35, propR: u > .6 ? 'dead' : null, armR: u > .6 ? [70, 60] : [12, 8], lean: u > .2 ? -8 : 0 })];
const ELEC = {
  n1: ST('karanlik', [.35, 1.5, -2.6, 2.3, 8, 5], [.25, 1.5, -2.7, 2.7, 0, 5], (u) => [ARDA(.3, -2.6, { expr: u < .2 ? 'smile' : u < .7 ? 'worried' : 'surprised', blink: u < .08 ? 1 : undefined, look: u > .35 ? .5 : -.5, armR: u > .55 ? [125, 10] : [12, 8] })], { fx: (d, u) => { d.sw.rotation.x = u > .72 ? .35 : -.35; } }),
  n2: ST('karanlik', [.3, 1.45, -2.6, 2.6, -8, 4], [.3, 1.5, -2.6, 1.8, -2, 3], (u, t) => [ARDA(.3, -2.6, { expr: 'worried', propR: 'dead', armR: [45, 115], look: .4, lookY: .5, sweat: u > .5 ? 1 : 0, mouth: u > .4 ? Math.max(0, wig(t * 3)) * .6 : 0 })], { many: [['arda', 'ALARM YOK!', .35], ['arda', 'İNTERNET YOK!', .7]] }),
  n3: ST('merdiven', [1.6, 2.0, -2.4, 5.0, -10, 10], [.2, 1.5, -2.2, 3.6, 4, 8], (u) => [ARDA(mix(3.7, -.4, u), -2.45, { y: Math.max(0, mix(2.0, -.2, u)), walking: true, fast: true, expr: u > .5 ? 'worried' : 'surprised', look: -.8, sweat: u > .4 ? 1 : 0 })]),
  n4: ST('yol', [-1.4, 2.0, -2.6, 6.0, -14, 10], [.6, 1.7, -2.6, 4.6, 6, 8], () => [ARDA(-.8, -1.0, { expr: 'surprised', look: .6 }), P('teyzeD', 2.6, -1.5, { expr: 'worried', look: -.8 }), P('amca', -2.9, -1.7, { expr: 'angry', look: .8 })]),
  n5: ST('dondurma', [.5, 1.6, -1.8, 4.4, 10, 9], [0, 1.45, -1.9, 3.4, -4, 7], (u, t) => [P('simitci', 0, -2.7, { y: .55, expr: 'worried', talk: true, armL: [140 + wig(t) * 15, 30], armR: [140 - wig(t) * 15, 30], sweat: 1 }), P('kizcocuk', 1.55, -1.1, { expr: 'grin', propL: 'cone', armL: [70, 80], look: -.7 }), ARDA(-1.65, -1.2, { expr: 'laugh', propR: 'cone', armR: [70, 80], look: .7 })], { fx: (d, u, tl, t) => { d.scoops.forEach((s, i) => { s.scale.y = 1 - .45 * u; s.position.y = 1.52 - .07 * u; }); d.drips.forEach(b => { const k = (t * .7 + b.userData.ph) % 1; b.position.y = 1.3 - k * 1.1; b.visible = u > .1; }); } }),
  n6: ST('gokyuzu', [0, 1.2, -1.5, 3.4, 4, -2], [0, 2.9, -1.5, 7.0, 0, -12], (u) => [ARDA(0, -1.5, { expr: u > .4 ? 'surprised' : 'neutral', lookY: -.9 * clamp(u * 2.5), look: .2 })], { stars: true }),
  n7: ST('mahalle', [-1.0, 1.6, -1.6, 5.4, -12, 10], [.4, 1.35, -1.6, 3.8, 6, 8], (u, t) => [P('nermin', -1.7, -1.6, { expr: 'smile', propR: 'candle', armR: [60, 80], look: .7 }), P('komsu', -.55, -1.9, { expr: 'laugh', propR: 'saz', armR: [35, 100], armL: [50, 70 + wig(t * 2) * 12], talk: false, mouth: Math.max(0, wig(t)) * .7 }), P('mom', .65, -1.9, { expr: 'grin', propL: 'tray', armL: [55, 70], look: -.6 }), ARDA(1.75, -1.6, { expr: 'smile', look: -.8 })]),
  n8: ST('mahalle', [1.0, 1.4, -1.7, 3.4, 10, 6], [-.4, 1.4, -1.7, 3.6, -6, 7], (u, t) => [ARDA(1.75, -1.6, { expr: 'smile', look: -.8, armL: [80, 20], talk: true }), P('komsu', .5, -1.8, { expr: 'grin', look: .8, armL: [85, 10] }), P('nermin', -.9, -1.7, { expr: 'smile', look: .8, propR: 'candle', armR: [60, 80] }), P('seda', -2.1, -1.6, { expr: 'laugh', look: .6 })]),
  n9: ST('mahalle', [.0, 1.4, -1.85, 2.8, -6, 4], [-.05, 1.45, -1.85, 2.1, 0, 3], n9cast, { th: null }),
};
const BOOK = { long: LONG, short: SHORTS, elec: ELEC };

// ------------------------------------------------------------------ cat
function makeCat() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .02 })); m.geometry.translate(0, .41, 0); m.layers.set(1); scene.add(m);
  m.userData.draw = (t) => {
    const g = c.getContext('2d'); g.clearRect(0, 0, 512, 512); g.strokeStyle = PLUM; g.lineWidth = 11; g.lineJoin = g.lineCap = 'round';
    const tail = Math.sin(t * 3) * 30; g.lineWidth = 58; g.beginPath(); g.moveTo(340, 440); g.bezierCurveTo(470, 450, 470, 330, 440 + tail, 260); g.stroke(); g.strokeStyle = '#f2a84a'; g.lineWidth = 38; g.stroke(); g.strokeStyle = PLUM; g.lineWidth = 11;
    const shape = (fill, f) => { g.fillStyle = fill; g.beginPath(); f(); g.closePath(); g.fill(); g.stroke(); };
    shape('#f2a84a', () => g.ellipse(256, 370, 118, 100, 0, 0, 6.29));
    shape('#fff6e6', () => g.ellipse(256, 395, 62, 66, 0, 0, 6.29));
    for (const s of [-1, 1]) { shape('#fff6e6', () => g.ellipse(256 + s * 50, 455, 36, 22, 0, 0, 6.29)); shape('#f2a84a', () => { g.moveTo(256 + s * 130, 150); g.lineTo(256 + s * 128, 30); g.lineTo(256 + s * 40, 95); }); shape('#ff9aa8', () => { g.moveTo(256 + s * 110, 115); g.lineTo(256 + s * 110, 65); g.lineTo(256 + s * 70, 95); }); }
    shape('#f2a84a', () => g.ellipse(256, 185, 148, 118, 0, 0, 6.29));
    g.strokeStyle = '#c8782a'; g.lineWidth = 16; for (const dx of [-30, 0, 30]) { g.beginPath(); g.moveTo(256 + dx, 75); g.lineTo(256 + dx * .9, 112); g.stroke(); }
    const bl = (t % 3.1) < .14; g.strokeStyle = PLUM; g.lineWidth = 11;
    for (const s of [-1, 1]) { const x = 256 + s * 60; if (bl) { g.beginPath(); g.moveTo(x - 30, 180); g.lineTo(x + 30, 180); g.stroke(); } else { g.fillStyle = '#c8f06a'; g.beginPath(); g.ellipse(x, 182, 34, 30, 0, 0, 6.29); g.fill(); g.stroke(); g.fillStyle = PLUM; g.beginPath(); g.ellipse(x, 184, 9, 25, 0, 0, 6.29); g.fill(); g.lineWidth = 14; g.beginPath(); g.moveTo(x - 38, 152 - s * 8); g.lineTo(x + 38, 152 + s * 8); g.stroke(); g.lineWidth = 11; } }
    shape('#ff7a90', () => { g.moveTo(240, 225); g.lineTo(272, 225); g.lineTo(256, 243); });
    g.beginPath(); g.moveTo(228, 272); g.quadraticCurveTo(256, 254, 284, 272); g.stroke(); g.lineWidth = 6; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(256 + s * 70, 238 + k * 14); g.lineTo(256 + s * 190, 232 + k * 34); g.stroke(); }
    tex.needsUpdate = true;
  };
  return m;
}

export async function setup(c) {
  ctx = c; scene = c.scene;
  hemi = new THREE.HemisphereLight('#ffffff', '#888888', 1); scene.add(hemi);
  key = new THREE.SpotLight('#ffffff', 2, 0, .75, .5, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.near = 2; key.shadow.camera.far = 40; key.shadow.bias = -.0006; key.shadow.normalBias = .03; scene.add(key, key.target);
  fill1 = new THREE.PointLight('#ffffff', 1, 0, 1); fill2 = new THREE.PointLight('#ffffff', 1, 0, 1); scene.add(fill1, fill2);
  hemi.layers.enableAll(); key.layers.enableAll();
  buildSets(); cat = makeCat(); cat.visible = false;
}

// ------------------------------------------------------------------ frame
const lineAt = t => { const L = ctx.data.lines; let i = 0; while (i + 1 < L.length && L[i + 1].start - .2 <= t) i++; return i; };
let now = null;
export function frame(t) {
  const book = BOOK[ctx.variant], L = ctx.data.lines, i = lineAt(t), ln = L[i], sh = book[ln.id];
  const short = ctx.variant !== 'long';
  const b0 = i ? ln.start - .2 : 0, b1 = i + 1 < L.length ? L[i + 1].start - .2 : ctx.data.DUR;
  const u = clamp((t - b0) / (b1 - b0)), tl = t - b0, set = sets[sh.s], env = set.env, x0 = set.x;
  for (const s of Object.values(sets)) s.g.visible = s === set;
  hemi.color.set(env.sky); hemi.groundColor.set(env.ground); hemi.intensity = env.hemi * (sh.dim ? .7 : 1);
  key.color.set(env.key); key.intensity = env.keyI * (sh.dim ? .55 : 1); key.position.set(x0 + env.keyPos[0], env.keyPos[1], env.keyPos[2]); key.target.position.set(x0, .5, -2);
  for (const [l, p] of [[fill1, env.p1], [fill2, env.p2]]) { l.color.set(p[0]); l.intensity = p[1]; l.position.set(x0 + p[2][0], p[2][1], p[2][2]); }
  const d = set.dyn;
  if (d.city) d.city.offset.x = (t * .06) % 1;
  if (d.fire) d.fire.forEach((f, k) => f.scale.y = 1 + .25 * Math.sin(t * 11 + k * 2));
  if (d.flames) { d.flames.forEach((f, k) => f.scale.set(1, 1.8 + .35 * Math.sin(t * 13 + k * 3), 1)); fill1.intensity *= .92 + .08 * Math.sin(t * 17) * Math.sin(t * 7); }
  if (sh.fx) sh.fx(d, u, tl, t);
  // cast
  const list = sh.c(u, tl);
  for (const k of Object.values(toons)) k.hide();
  const amp = ctx.data.env, fps = ctx.fps, speaking = t >= ln.start - .05 && t <= ln.end + .05;
  const at = {}; const used = {};
  list.forEach(p => { const l = LOOKS[p.name]; at[p.name] ||= { x: p.x, z: p.z, top: (p.y || 0) + l.height * (p.sc || 1), bg: p.bg }; });
  if (sh.cat) at.cat = { x: sh.cat[0], z: sh.cat[1], top: .85 };
  // ---- camera: the authored move, cut up with close-ups so nothing holds longer than ~2 s (short) / ~3.6 s (long)
  const dur = b1 - b0, step = short ? 1.9 : 3.6, n = Math.max(1, Math.round(dur / step)), seg = Math.min(n - 1, Math.floor(u * n)), su = clamp(u * n - seg);
  const th = sh.th || (sh.many && sh.many[0]);
  const e = S(u); let c = sh.a.map((v, k) => mix(v, sh.b[k], e)); let punch = 1 + .07 * (1 - S(clamp(su * dur / n / .35)));
  const mains = list.filter(p => !p.bg);
  const closeName = sh.cu === null ? null : (th ? th[0] : (mains.find(p => p.talk) || mains[0])?.name);
  const closeAt = closeName && at[closeName];
  let isClose = false;
  if (seg % 2 === 1 && closeAt && !sh.many && sh.s !== 'gokyuzu') {
    isClose = true; const low = closeName === 'cat';
    const span = low ? 1.15 : th ? 2.1 : 1.55;
    c = [closeAt.x, closeAt.top - (low ? .35 : th ? .12 : .34), closeAt.z, span * (1 - .1 * S(su)), (seg % 4 === 1 ? 9 : -9), 3];
  } else if (n > 1) { const k = seg % 4 === 2 ? .86 : 1; c = [c[0], c[1], c[2], c[3] * k * (1 - .06 * S(su)), c[4] + (seg % 4 === 2 ? -7 : 0), c[5]]; }
  let [cx, cy, cz, span, az, el] = c;
  const land = ctx.W > ctx.H; let vspan = land ? span * .72 : span * 1.2 + .1;
  if (!isClose) {
    const xs = mains.filter(p => Math.abs(p.x - cx) < 3.2).map(p => p.x);
    if (xs.length > 1) { const lo = Math.min(...xs), hi = Math.max(...xs), need = (hi - lo + .85) / (ctx.W / ctx.H); cx = mix(cx, (lo + hi) / 2, .85); if (vspan < need) vspan = need; }
    else if (xs.length === 1 && !land) cx = mix(cx, xs[0], .7);
  }
  if (!land) cy -= vspan * .02;
  const dist = vspan / 2 / Math.tan(17 * Math.PI / 180) * punch;
  const a = (az + Math.sin(t * .5) * 1.4) * Math.PI / 180, b = el * Math.PI / 180, tgt = V(x0 + cx, cy, cz);
  ctx.cam.position.set(tgt.x + dist * Math.sin(a) * Math.cos(b), tgt.y + dist * Math.sin(b), tgt.z + dist * Math.cos(a) * Math.cos(b));
  if (ctx.cam.position.y < .25) ctx.cam.position.y = .25;
  ctx.cam.lookAt(tgt); if (sh.move) ctx.cam.position.y += Math.sin(t * 17) * .012; ctx.cam.updateMatrixWorld();
  list.forEach((p, idx) => {
    const k = (used[p.name] = (used[p.name] || 0) + 1), id = p.name + k;
    const toon = toons[id] ||= new Toon(LOOKS[p.name], scene); toon.show();
    const rate = p.fast ? 16 : 10, walk = p.walking ? Math.abs(Math.sin(t * rate + idx)) : 0;
    const y = (p.y || 0) + walk * .05;
    let tint = env.tint; if (sh.dim) tint = [.66, .68, .9];
    toon.place(x0 + p.x, y, p.z, ctx.cam, tint, p.sc || 1); toon.castFrom(key.position);
    if ((y > .3 || y < -.1) && !p.walking) toon.shadow.visible = false;
    const mouth = p.talk && speaking ? flap(amp, t, fps) : p.mouth || 0;
    const sw = p.walking ? Math.sin(t * rate + idx) * 24 : 0;
    toon.draw({ expr: p.expr || 'neutral', mouth, blink: p.blink ?? blinkAt(t, idx + 2, [], fps), look: p.look || 0, lookY: p.lookY || 0,
      armL: p.armL || [14 + sw, 10], armR: p.armR || [14 - sw, 10], propL: p.propL, propR: p.propR, lean: (p.lean || 0) + (p.walking ? Math.sin(t * rate) * 2.5 : 0),
      bob: p.bob || 0, sweat: p.sweat, laughMarks: p.laughMarks, tilt: p.tilt, lit: -1, rim: { color: env.p1[0], a: .28 } });
  });
  cat.visible = !!sh.cat; if (sh.cat) { cat.position.set(x0 + sh.cat[0], 0, sh.cat[1]); cat.rotation.y = Math.atan2(ctx.cam.position.x - cat.position.x, ctx.cam.position.z - cat.position.z); cat.material.color.setRGB(...env.tint); cat.userData.draw(t); }
  now = { sh, x0, u, at, ln };
  return { focus: dist, coc: 5, range: dist * .9, sat: 1.12, bloom: env === NIGHT || env === CANDLE ? .85 : .6, vignette: env === DARK || env === CANDLE ? .34 : .22 };
}

// ------------------------------------------------------------------ overlay: thought bubbles, stars, captions, cover
function outlined(g, text, x, y, size, fill = '#ffffff', stroke = '#1a1030', lw = .2) {
  g.font = `${size}px Cap`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = stroke; g.lineWidth = size * lw; g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y);
}
const STYLES = { def: ['#ffffff', '#2a1a2c', '#2a1a2c'], angry: ['#ffe3df', '#a8202c', '#8a1420'], soft: ['#fff0f8', '#8a3a7a', '#5a1f52'], dark: ['#d8d4f0', '#2a2458', '#1c1840'], msg: ['#dff8e4', '#1f6a3a', '#12482a'] };
function wrap(g, text, max) { const out = []; let line = ''; for (const w of text.split(' ')) { const s = line ? line + ' ' + w : w; if (g.measureText(s).width > max && line) { out.push(line); line = w; } else line = s; } out.push(line); return out; }
function bubble(g, hx, hy, text, style, age, U, t, k = 0, scale = 1) {
  const W = ctx.W, H = ctx.H, [fill, line, ink] = STYLES[style] || STYLES.def;
  const size = (text.length > 22 ? 50 : 60) * U * scale; g.font = `${size}px Cap`;
  const rows = wrap(g, text, (W > H ? 620 : 640) * U * scale), tw = Math.max(...rows.map(r => g.measureText(r).width));
  const bw = tw + 90 * U * scale, bh = rows.length * size * 1.15 + 70 * U * scale;
  const pop = age < .28 ? .4 + .6 * Math.sin(Math.min(1, age / .28) * 1.9) / Math.sin(1.9) : 1;
  let x = clamp(hx + (k % 2 ? -40 : 40) * U, bw / 2 + 24 * U, W - bw / 2 - 24 * U);
  let y = clamp(hy - bh / 2 - 66 * U * scale, bh / 2 + 34 * U, H * .66);
  y += Math.sin(t * 3 + k) * 5 * U; const jx = style === 'angry' ? Math.sin(t * 40) * 3 * U : 0;
  g.save(); g.translate(x + jx, y); g.scale(pop, pop);
  if (style !== 'msg') for (const [f, r] of [[.82, 11], [.55, 17]]) { const cx = (hx - x) * f * .8, cy = bh / 2 + (hy - y - bh / 2) * f; if (cy > bh / 2) { g.beginPath(); g.arc(cx, cy, r * U, 0, 6.29); g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = 6 * U; g.fill(); g.stroke(); } }
  const lobes = [], nx = Math.max(3, Math.round(bw / (110 * U))), ny = Math.max(1, Math.round(bh / (120 * U)));
  for (let i = 0; i <= nx; i++) { const px = -bw / 2 + 36 * U + (bw - 72 * U) * i / nx; lobes.push([px, -bh / 2 + 24 * U, 46 * U], [px, bh / 2 - 24 * U, 42 * U]); }
  for (let j = 0; j <= ny; j++) { const py = -bh / 2 + 40 * U + (bh - 80 * U) * j / ny; lobes.push([-bw / 2 + 32 * U, py, 44 * U], [bw / 2 - 32 * U, py, 44 * U]); }
  if (style === 'msg') { g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 40 * U); g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = 8 * U; g.fill(); g.stroke(); }
  else {
    g.strokeStyle = line; g.lineWidth = 12 * U; for (const [a, b, r] of lobes) { g.beginPath(); g.arc(a, b, r, 0, 6.29); g.stroke(); }
    g.fillStyle = fill; for (const [a, b, r] of lobes) { g.beginPath(); g.arc(a, b, r - 1, 0, 6.29); g.fill(); }
    g.fillRect(-bw / 2 + 30 * U, -bh / 2 + 24 * U, bw - 60 * U, bh - 48 * U);
  }
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${size}px Cap`; rows.forEach((r, i) => g.fillText(r, 0, (i - (rows.length - 1) / 2) * size * 1.15 + 4 * U));
  g.restore();
}
function headXY(name) {
  const p = now.at[name]; if (!p) return null;
  const v = V(now.x0 + p.x, p.top + .02, p.z).project(ctx.cam);
  return [(v.x + 1) / 2 * ctx.W, (1 - v.y) / 2 * ctx.H, v.z];
}
const KEY = new Set(['yine', 'geç', 'kaldı', 'düşüncesini', 'duydum', 'benim', 'kazağım', 'yirmi', 'ocağı', 'kira', 'turuncu', 'dahi', 'elif', 'seviyor', 'söylemeli', 'kalbim', 'fermuarın', 'açık', 'karanlık', 'çıt', 'hiçbir', 'alarm', 'internet', 'simsiyah', 'asansör', 'merdiven', 'sönmüş', 'bedava', 'yıldız', 'mum', 'adlarını', 'şarj', 'aletin']);
const bare = w => w.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]/gu, '');
function captions(g, t, U) {
  const { W, H } = ctx, ln = now.ln; if (t < ln.start - .02 || t >= ln.end + .25) return;
  const w = ln.words, groups = []; for (let i = 0; i < w.length; i += 2) groups.push(w.slice(i, i + 2));
  let k = 0; while (k + 1 < groups.length && groups[k + 1][0][1] <= t) k++;
  const words = groups[k].map(x => x[0].replace(/["“”]/g, '').toLocaleUpperCase('tr-TR')), size0 = 84 * U;
  g.font = `${size0}px Cap`; const sp = g.measureText(' ').width, tot = words.reduce((s, x) => s + g.measureText(x).width, 0) + sp * (words.length - 1);
  const f = tot > W * .9 ? W * .9 / tot : 1, age = t - groups[k][0][1], size = size0 * f * (age < .08 ? 1.08 - age : 1);
  g.font = `${size}px Cap`; const s2 = g.measureText(' ').width, widths = words.map(x => g.measureText(x).width);
  let x = W / 2 - (widths.reduce((a, b) => a + b, 0) + s2 * (words.length - 1)) / 2;
  words.forEach((word, i) => { outlined(g, word, x + widths[i] / 2, H * .775, size, KEY.has(bare(groups[k][i][0])) ? '#ffe14a' : '#ffffff'); x += widths[i] + s2; });
}
export function overlay(g, t) {
  const W = ctx.W, H = ctx.H, U = Math.min(W, H) / 1080, land = W > H, { sh, u, ln } = now;
  if (sh.stars) { for (let i = 0; i < 170; i++) { const x = ((i * 137.508) % 100) / 100 * W, y = ((i * 61.803) % 100) / 100 * H * .46; const a = clamp(u * 2.2 - .2) * (.45 + .55 * Math.abs(Math.sin(t * 2 + i))); const r = (i % 11 === 0 ? 5 : 2.4) * U; g.globalAlpha = a; g.fillStyle = i % 7 ? '#ffffff' : '#ffe9a0'; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); if (i % 11 === 0) { g.fillRect(x - r * 3, y - r * .18, r * 6, r * .36); g.fillRect(x - r * .18, y - r * 3, r * .36, r * 6); } } g.globalAlpha = 1; }
  const dur = ln.end - ln.start + .4, scale = land ? 1.05 : 1;
  const show = (who, text, from, style, k) => {
    const t0 = ln.start + from * (ln.end - ln.start); if (t < t0 || ctx.cover) return;
    const h = headXY(who); if (!h) return; bubble(g, h[0], h[1], text, style, t - t0, U, t, k, scale);
  };
  if (sh.th) show(sh.th[0], sh.th[1], sh.th[2], sh.th[3], 0);
  if (sh.many) sh.many.forEach(([who, text, from], k) => { if (who === 'arda' && k + 1 < sh.many.length && sh.many[k + 1][0] === 'arda' && u > sh.many[k + 1][2]) return; show(who, text, from, k % 2 ? 'soft' : 'def', k); });
  if (!ctx.nocap && !ctx.cover) captions(g, t, U);
  if (ctx.cover) {
    const lines = ctx.data.cover[land ? 'land' : 'port'], size = (land ? 112 : 118) * U;
    lines.forEach((s, k) => outlined(g, s, W / 2, (land ? H * .76 : H * .7) + k * size * 1.14, size, k === lines.length - 1 ? '#ffe14a' : '#ffffff'));
  }
}
