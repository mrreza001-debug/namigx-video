// ------------------------------------------------------------------ props (built once per slot, placed every frame)
function paperDraw(m, p) {
  const c = m.map.image, g = c.getContext('2d'); g.fillStyle = D('#fdfaf0'); g.fillRect(0, 0, 512, 300); g.strokeStyle = D('#c8d0e0'); g.lineWidth = 3; for (let y = 90; y < 300; y += 80) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
  const rows = ['ANNE,', 'BURADAYIM']; let n = Math.round(p * 14); g.fillStyle = D('#1f2440'); g.font = '76px Cap'; g.textBaseline = 'middle';
  rows.forEach((r, k) => { let x = 256 - g.measureText(r).width / 2; for (let i = 0; i < r.length && n > 0; i++, n--) { g.save(); g.translate(x, 100 + k * 110 + ((i * 7) % 5 - 2) * 7); g.rotate(((i * 13) % 7 - 3) * .07); g.fillText(r[i], 0, 0); g.restore(); x += g.measureText(r[i]).width; } });
  m.map.needsUpdate = true;
}
const MAKE = {
  simit: g => { torus(g, .12, .045, '#c87a2e', 0, 0, 0); for (let i = 0; i < 14; i++) { const a = i * .449; ball(g, .011, '#fff0c8', Math.cos(a) * .12, Math.sin(a) * .12, .045); } },
  counter: g => { rbox(g, 1.2, .9, .6, '#8a532f', 0, .45, 0); rbox(g, 1.34, .08, .7, '#efe8da', 0, .92, 0); },
  broom: g => { cyl(g, .02, .02, 1.0, '#a86b3c', 0, .25, 0, 8); lathe(g, [[0, 0], [.04, 0], [.16, .26], [0, .26]], '#e0b04a', 0, .72, 0).rotation.x = 0; },
  ball: g => { ball(g, .17, '#f4f0ff', 0, 0, 0); for (const [x, y, z] of [[0, 0, 1], [.8, .5, .3], [-.8, .4, .4], [.2, -.9, .4], [-.3, .9, .3]]) ball(g, .05, '#2a2638', x * .14, y * .14, z * .14); },
  orange: g => { ball(g, .095, '#ff9a1e', 0, 0, 0); ball(g, .018, '#3f7a3a', .01, .095, .02); },
  cup: g => { lathe(g, [[0, 0], [.09, 0], [.12, .2], [.1, .2], [.08, .04], [0, .04]], '#f4f0ff', 0, 0, 0); torus(g, .055, .016, '#f4f0ff', .13, .1, 0); cyl(g, .09, .09, .01, '#6a3f26', 0, .17, 0); },
  phone: g => { rbox(g, .14, .26, .03, '#20202c', 0, .04, .03, .02); rbox(g, .11, .21, .01, basic(HDR(1.1, 1.6, 2.0)), 0, .04, .05, .01); },
  phoneDown: g => { rbox(g, .26, .03, .15, '#20202c', 0, .01, 0, .012); ball(g, .012, '#8a8fb0', .09, .03, -.04); },
  photo: g => { rbox(g, .3, .36, .02, '#fdfaf0', 0, .1, .06, .01); add(g, new THREE.PlaneGeometry(.25, .27), K.canvasBasic(256, 280, (c, W, H) => { c.fillStyle = D('#bfe4ff'); c.fillRect(0, 0, W, H); c.fillStyle = D('#d8902a'); c.beginPath(); c.roundRect(60, 180, 136, 110, 50); c.fill(); c.fillStyle = D('#ffffff'); c.strokeStyle = D('#2a1a2c'); c.lineWidth = 8; c.beginPath(); c.ellipse(128, 120, 76, 72, 0, 0, 6.29); c.fill(); c.stroke(); c.fillStyle = D('#3c2218'); c.beginPath(); c.ellipse(128, 68, 66, 30, -.2, 0, 6.29); c.fill(); c.fillStyle = D('#2a1a2c'); for (const s of [-1, 1]) { c.beginPath(); c.arc(128 + s * 26, 124, 9, 0, 6.29); c.fill(); } c.beginPath(); c.arc(128, 145, 24, .2, 2.9); c.stroke(); }), 0, .12, .075, false); },
  pen: g => { cyl(g, .016, .016, .3, '#2f4ac0', 0, .06, 0, 8); lathe(g, [[0, 0], [.016, .05], [0, .05]], '#e8c060', 0, -.14, 0, 8); },
  paper: g => { const c = document.createElement('canvas'); c.width = 512; c.height = 300; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }); add(g, new THREE.PlaneGeometry(.95, .557), m, 0, 0, 0, false); g.userData.paper = m; },
  unbag: g => { rbox(g, .24, .32, .16, '#e8d8b0', 0, .1, .05, .06); rbox(g, .26, .06, .17, '#c8a870', 0, .27, .05); add(g, new THREE.PlaneGeometry(.2, .1), K.canvasBasic(256, 128, (c, W, H) => { c.fillStyle = D('#c8413e'); c.fillRect(0, 0, W, H); c.fillStyle = D('#fff'); c.font = '90px Cap'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('UN', 128, 70); }), 0, .1, .14, false); },
  flour: g => { g.userData.dots = []; const m = new THREE.MeshBasicMaterial({ color: HDR(1.05, 1.05, 1.02) }); for (let i = 0; i < 150; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.012 + (i % 5) * .005, 8, 6), m); b.layers.set(1); g.add(b); g.userData.dots.push(b); } },
  bowl: g => { lathe(g, [[0, 0], [.09, 0], [.2, .11], [.17, .11], [0, .05]], '#f4f0ff', 0, -.05, 0); cyl(g, .15, .15, .01, '#e8a040', 0, .035, 0); },
  pot: g => { lathe(g, [[0, 0], [.22, 0], [.24, .26], [.2, .28], [0, .3]], '#c8413e', 0, 0, 0); ball(g, .04, '#2a2638', 0, .33, 0); },
  spoon: g => { cyl(g, .012, .012, .3, '#b8bcc8', 0, .08, .02, 8); ball(g, .04, '#b8bcc8', 0, .24, .02).scale.set(1, 1.3, .4); },
  crate: g => { rbox(g, .6, .06, .4, '#c8965a', 0, 0, 0); for (const [x, z, w, d] of [[0, .2, .6, .04], [0, -.2, .6, .04], [.3, 0, .04, .4], [-.3, 0, .04, .4]]) rbox(g, w, .18, d, '#d8a86a', x, .09, z, .015); },
  brush: g => { cyl(g, .012, .012, .34, '#8a532f', 0, .1, .02, 8); lathe(g, [[0, 0], [.025, 0], [.05, .08], [0, .13]], '#ffd24a', 0, .27, .02, 10); },
  bread: g => { const b = ball(g, .17, '#d8963a', 0, .04, .05); b.scale.set(1.35, .72, .9); for (const x of [-.08, 0, .08]) rbox(g, .025, .02, .16, '#a86b2e', x, .16, .05, .008).rotation.y = .4; },
  bee: g => { const b = ball(g, .075, '#ffc81e', 0, 0, 0); b.scale.set(1.3, 1, 1); for (const x of [-.02, .045]) torus(g, .07, .014, '#2a1a2c', x, 0, 0).rotation.y = Math.PI / 2; ball(g, .045, '#2a1a2c', -.11, .01, 0); ball(g, .012, '#ffffff', -.125, .025, .04); const wm = basic(HDR(.95, 1.05, 1.2), { transparent: true, opacity: .75 }); g.userData.wings = [-1, 1].map(s => { const w = ball(g, .05, wm, .01, .09, s * .045); w.scale.set(.8, 1.3, .25); return w; }); },
  pop: g => { g.userData.rays = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const r = rbox(g, .09, .022, .01, basic(HDR(2.4, 1.6, .4)), 0, 0, 0, .008); r.rotation.z = a; r.userData.a = a; g.userData.rays.push(r); } },
  gold: g => { for (let i = 0; i < 3; i++) rbox(g, .34, .09, .18, '#e8b630', (i - 1) * .2, .05 + (i === 1 ? .09 : 0), 0, .03); ball(g, .045, basic(HDR(2.6, 2.1, .6)), .1, .24, .1); },
  coin: g => { cyl(g, .07, .07, .015, '#f0c040', 0, 0, 0, 16).rotation.x = Math.PI / 2; },
  apple: g => { ball(g, .1, '#d8302e', 0, 0, 0); ball(g, .016, '#3f7a3a', 0, .1, 0); },
  sheet: g => { rbox(g, .3, .4, .01, '#fdfaf0', 0, .05, .05, .004); },
  tbrush: g => { rbox(g, .03, .3, .03, '#e8f4ff', 0, .1, .02, .012); rbox(g, .05, .07, .04, '#4aa0e0', 0, .27, .02, .01); },
  bottle: g => { lathe(g, [[0, 0], [.07, 0], [.075, .22], [.03, .3], [.03, .34], [0, .34]], basic(HDR(.75, .95, 1.2), { transparent: true, opacity: .55 }), 0, 0, 0); },
  stick: g => { cyl(g, .014, .018, .38, '#a86b3c', 0, .1, .02, 8); ball(g, .02, '#6a4a2c', 0, .3, .02); for (const [y, r] of [[.24, .3], [.17, -.3]]) rbox(g, .09, .014, .014, '#a86b3c', r * .1, y, .03, .005).rotation.z = r; },
  swing: g => { for (const s of [-1, 1]) cyl(g, .012, .012, 1.9, '#6a3f26', s * .42, -.95, 0, 6); rbox(g, 1.0, .07, .34, '#c8965a', 0, -1.92, 0, .02); for (const s of [-1, 1]) cyl(g, .035, .035, .5, '#4a3a2c', s * .42, .05, 0, 8).rotation.z = Math.PI / 2; },
};
const pool = {};
function placeProps(list, set, t) {
  for (const o of Object.values(pool)) o.visible = false;
  const n = {};
  for (const p of list) {
    const id = p.k + (n[p.k] = (n[p.k] || 0) + 1);
    let o = pool[id]; if (!o) { o = pool[id] = new THREE.Group(); MAKE[p.k](o); scene.add(o); }
    o.visible = true; o.scale.setScalar(p.s || 1); o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
    if (p.hold) { const toon = toons[p.hold[0] + '1']; const h = toon && toon.hand(p.hold[1]); if (!h) { o.visible = false; continue; } o.position.copy(h); o.position.z += .03; }
    else o.position.set(set.x + p.x, p.y, p.z);
    if (p.k === 'paper') paperDraw(o.userData.paper, p.p ?? 1);
    if (p.k === 'bee') o.userData.wings.forEach((w, i) => w.rotation.x = Math.sin(t * 55) * .6 * (i ? 1 : -1));
    if (p.k === 'pop') o.userData.rays.forEach(r => { const d = .1 + .16 * p.p; r.position.set(Math.cos(r.userData.a) * d, Math.sin(r.userData.a) * d, 0); r.visible = p.p < .99; });
    if (p.k === 'flour') {                       // a thrown handful: flies from the hand to the face, then drifts down
      o.position.set(set.x, 0, 0); const k = p.p;
      o.userData.dots.forEach((b, i) => { const hs = k2 => { const v = Math.sin(i * k2 + 1.3) * 43758.5453; return v - Math.floor(v); }, a = hs(12.9898), c = hs(78.233), e = hs(39.425); const q = clamp(k * 1.5 - a * .45); b.visible = k > 0 && q > 0 && k < .995;
        const tx = p.to[0] + (c - .5) * .8, ty = p.to[1] + (e - .5) * .9; b.position.set(mix(p.x, tx, q), mix(p.y, ty, q) + Math.sin(q * Math.PI) * .35 * (e - .3) - Math.max(0, k - .7) * .9 * a, p.z + (a - .5) * .35 + .12); });
    }
  }
}
