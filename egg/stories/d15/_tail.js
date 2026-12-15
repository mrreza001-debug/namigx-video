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
  for (const o of Object.values(pool)) o.visible = false;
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
  const closeName = sh.cu === null ? null : sh.cu || (th ? th[0] : (mains.find(p => p.talk) || mains[0])?.name);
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
    toon.mat.opacity = p.o ?? 1; toon.mat.depthWrite = (p.o ?? 1) > .9; toon.mesh.renderOrder = (p.o ?? 1) > .9 ? 0 : 3;
    if (p.ghost) { const k = clamp(((p.o ?? 1) - .34) / .6); toon.mat.color.setRGB(tint[0] * mix(.55, 1, k), tint[1] * mix(.85, 1, k), tint[2] * mix(1.25, 1, k)); if (p.flour) toon.mat.color.multiplyScalar(1.04); if ((p.o ?? 1) < .8) toon.shadow.visible = toon.caster.visible = false; } else toon.caster.visible = true;
    toon.draw({ expr: p.expr || 'neutral', mouth, blink: p.blink ?? blinkAt(t, idx + 2, [], fps), look: p.look || 0, lookY: p.lookY || 0,
      armL: p.armL || [14 + sw, 10], armR: p.armR || [14 - sw, 10], propL: p.propL, propR: p.propR, lean: (p.lean || 0) + (p.walking ? Math.sin(t * rate) * 2.5 : 0),
      bob: p.bob || 0, sweat: p.sweat, laughMarks: p.laughMarks, tilt: p.tilt, lit: -1, rim: { color: env.p1[0], a: .28 } });
  });
  placeProps(sh.props ? sh.props(u, tl, t) : [], set, t);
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
const KEY = new Set(['kayboldu', 'görünmezim', 'sesimi', 'simit', 'süpürgeyle', 'arda', 'kaytardı', 'kaçıyor', 'anne', 'buradayım', 'polis', 'çirkin', 'oğlum', 'un', 'yüzüm', 'yatağını', 'toplamadın', 'elma', 'yok', 'çilek', 'kabak', 'arılar', 'meyveye', 'bal', 'bekçi', 'fırça', 'polen', 'arının', 'köy', 'ekmek', 'buğdayın', 'arı', 'vızıltı', 'burnumu', 'sokuyor', 'sevinmemiştim']);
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
