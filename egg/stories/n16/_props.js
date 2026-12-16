const txt = (w, h, bg, ink, text, font) => K.canvasBasic(w, h, (c, W, H) => { c.fillStyle = D(bg); c.fillRect(0, 0, W, H); c.fillStyle = D(ink); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 4); });
const burstDots = (g, cols, n, r) => { g.userData.dots = []; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(r * 1.6, r, r * .5), new THREE.MeshBasicMaterial({ color: cols[i % cols.length] })); b.layers.set(1); g.add(b); g.userData.dots.push(b); } };
const EXTRA_MAKE = {
  folder: g => { rbox(g, .46, .05, .32, '#c8202e', 0, .03, 0, .02); add(g, new THREE.PlaneGeometry(.34, .15), txt(256, 112, '#ffffff', '#c8202e', 'ACİL', '80px Cap'), 0, .058, .02, false).rotation.x = -Math.PI / 2; add(g, new THREE.PlaneGeometry(.4, .09), txt(256, 64, '#c8202e', '#ffffff', 'ACİL', '56px Cap'), 0, .03, .163, false); },
  paperOk: g => { rbox(g, .34, .012, .26, '#fdfaf0', 0, .006, 0, .004); add(g, new THREE.PlaneGeometry(.3, .2), txt(256, 160, '#fdfaf0', '#1f7a3a', 'ONAY ✓', '60px Cap'), 0, .014, 0, false).rotation.x = -Math.PI / 2; },
  paperNo: g => { rbox(g, .44, .012, .3, '#fdfaf0', 0, .006, 0, .004); add(g, new THREE.PlaneGeometry(.4, .24), txt(320, 192, '#fdfaf0', '#c8202e', 'PAZARTESİ ✗', '48px Cap'), 0, .014, 0, false).rotation.x = -Math.PI / 2; },
  stamp: g => { cyl(g, .07, .08, .07, '#8a2f2a', 0, .04, 0, 16); cyl(g, .025, .025, .12, '#6a3f26', 0, .13, 0, 8); ball(g, .055, '#a86b3c', 0, .2, 0); },
  bowlE: g => { lathe(g, [[0, 0], [.09, 0], [.2, .11], [.17, .11], [0, .05]], '#f4f0ff', 0, -.05, 0); },
  car: g => { K.sportsCar(g, 0, 0, '#d8302e'); }, car2: g => { K.sportsCar(g, 0, 0, '#2f7ac0'); },
  busP: g => { K.bus(g, 0, 0, { text: 'DURAK' }); },
  bucket: g => { cyl(g, .16, .13, .3, '#8a8fa8', 0, .15, 0, 18); torus(g, .15, .012, '#4a4a58', 0, .3, 0, Math.PI); cyl(g, .145, .145, .01, '#3a3a48', 0, .29, 0, 18); },
  bumper: g => { rbox(g, .9, .13, .1, '#cfd4e0', 0, .0, .08, .05); ball(g, .07, basic(HDR(2.6, 2.3, 1.4)), -.3, .09, .1); },
  door: g => { rbox(g, .95, 2.1, .09, '#a8683c', 0, 1.05, 0, .03); for (const y of [.55, 1.5]) rbox(g, .66, .72, .03, '#8a532f', 0, y, .05, .02); ball(g, .055, '#e8b23e', .34, 1.05, .08); },
  zzz: g => { add(g, new THREE.PlaneGeometry(.7, .35), K.canvasBasic(256, 128, (c) => { c.fillStyle = D('#ffffff'); c.font = '90px Cap'; c.fillText('Z z z', 20, 90); }, { transparent: true }), 0, 0, 0, false); },
  cake: g => { cyl(g, .3, .3, .05, '#f4f0ff', 0, .02, 0, 28); cyl(g, .24, .24, .18, '#f8d0b0', 0, .13, 0, 28); cyl(g, .245, .245, .05, '#ff8fb0', 0, .23, 0, 28); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; cyl(g, .012, .012, .14, '#6ac0e0', Math.cos(a) * .15, .32, Math.sin(a) * .15, 6); const f = ball(g, .025, basic(HDR(3.4, 2.2, .7)), Math.cos(a) * .15, .42, Math.sin(a) * .15); f.scale.y = 1.6; f.castShadow = false; } },
  balloons: g => { [['#e8383f', -.28, 0], ['#ffd24a', .05, .28], ['#3fa0e0', .34, .04]].forEach(([c, x, y]) => { const b = ball(g, .2, c, x, y, 0); b.scale.y = 1.2; cyl(g, .004, .004, 1.1, '#2a2638', x * .5, y - .78, 0, 4).rotation.z = -x * .45; }); },
  note: g => { ball(g, .07, '#2a2638', 0, 0, 0).scale.set(1.3, 1, .6); rbox(g, .02, .3, .02, '#2a2638', .08, .15, 0, .006); rbox(g, .14, .05, .02, '#2a2638', .14, .29, 0, .006); },
  cream: g => { const w = basic(D('#ffd6e4')), r = basic(D('#e8608a')); g.userData.parts = [torus(g, .13, .03, r, 0, .0, 0, Math.PI), ball(g, .035, w, -.1, .17, 0), ball(g, .035, w, .1, .17, 0), ball(g, .03, r, 0, .08, .0)]; g.userData.parts[0].rotation.z = Math.PI; g.userData.parts.forEach(o => o.castShadow = false); },
  confetti: g => burstDots(g, [HDR(2, .4, .5), HDR(2.2, 1.7, .3), HDR(.4, 1.2, 2.2), HDR(.5, 1.8, .7)], 90, .03),
  crateA: g => { rbox(g, .6, .06, .4, '#c8965a', 0, 0, 0); for (const [x, z, w, d] of [[0, .2, .6, .04], [0, -.2, .6, .04], [.3, 0, .04, .4], [-.3, 0, .04, .4]]) rbox(g, w, .18, d, '#d8a86a', x, .09, z, .015); for (let i = 0; i < 9; i++) ball(g, .09, '#d8302e', -.2 + (i % 5) * .1, .2 + (i > 4 ? .08 : 0), -.05 + (i % 3) * .05); },
  sack: g => { const b = ball(g, .28, '#c8a870', 0, .22, 0); b.scale.set(1.1, .82, .75); cyl(g, .06, .1, .1, '#b8985e', 0, .47, 0, 10); torus(g, .065, .016, '#6a3f26', 0, .45, 0).rotation.x = Math.PI / 2; },
  brick: g => { rbox(g, .42, .2, .2, '#c8583a', 0, 0, .04, .02); },
  counter: g => { rbox(g, 1.0, .72, .42, '#a86b3c', 0, .36, 0, .03); rbox(g, 1.14, .08, .5, '#d8a86a', 0, .76, 0, .02); rbox(g, .8, .4, .02, '#f2d27a', 0, .4, .22, .01); },
  clasp: g => { for (const s of [-1, 1]) { rbox(g, .05, .34, .05, PLUM, s * .09, .12, 0, .02).rotation.z = s * .5; } ball(g, .085, basic(D('#2a1a2c')), 0, .3, .02); },
  jar: g => { g.userData.glass = lathe(g, [[0, 0], [.1, 0], [.11, .2], [.085, .23], [0, .23]], basic(D('#b8243a')), 0, -.06, .06); g.userData.cap = cyl(g, .095, .095, .06, '#e8b23e', 0, .2, .06, 16); add(g, new THREE.PlaneGeometry(.15, .08), txt(192, 96, '#fdfaf0', '#8a1f2a', 'REÇEL', '52px Cap'), 0, .04, .175, false); },
  lid: g => { cyl(g, .11, .11, .06, '#e8b23e', 0, 0, 0, 16).rotation.x = .5; },
  clockBig: g => { K.clockFace(g, 0, 0, 0, .5); add(g, new THREE.PlaneGeometry(.9, .3), txt(288, 96, '#1a1030', '#ffe14a', '00:00', '72px Cap'), 0, -.78, .05, false); },
  rain: g => { g.userData.drops = []; const m = new THREE.MeshBasicMaterial({ color: D('#b8d0f0'), transparent: true, opacity: .65 }); for (let i = 0; i < 380; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.01, .22, .01), m); b.layers.set(1); g.add(b); g.userData.drops.push(b); } },
  dirt: g => burstDots(g, [new THREE.Color('#6a4628'), new THREE.Color('#8a6238')], 60, .05),
};
const hs = (i, k) => { const v = Math.sin(i * k + 1.3) * 43758.5453; return v - Math.floor(v); };
function animProp(o, p, set, t) {
  if (p.k === 'confetti' || p.k === 'dirt') { o.visible = p.p > 0 && p.p < .995; o.userData.dots.forEach((b, i) => { const a = hs(i, 12.9898) * 6.283, s = .25 + hs(i, 78.233) * 1.3, k = p.p; b.position.set(Math.cos(a) * s * k, Math.sin(a) * s * k * .8 + k * .5 - k * k * 1.6, (hs(i, 39.4) - .5) * .5); b.rotation.set(t * 6 + i, t * 4 + i * 2, i); }); }
  if (p.k === 'rain') { o.position.set(set.x, 0, 0); o.userData.drops.forEach((b, i) => { b.position.set((hs(i, 12.9) - .5) * 12, 4.6 - ((t * (6 + hs(i, 3.1) * 3) + hs(i, 7.7) * 4.6) % 4.6), -3.6 + hs(i, 5.3) * 4.4); b.rotation.z = .18; }); }
  if (p.k === 'cream') { const n = Math.ceil((p.p ?? 1) * 4); o.visible = (p.p ?? 1) > 0; o.userData.parts.forEach((m, i) => m.visible = i < n); }
  if (p.k === 'jar') o.userData.cap.visible = !p.open;
  if (p.k === 'lid') o.visible = p.v !== false;
}
Object.assign(MAKE, EXTRA_MAKE);
