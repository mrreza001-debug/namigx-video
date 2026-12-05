// mult/player.js — turns a timeline (public/<id>_tl.json: lines with s/e + scene, words, env) into frames.
// window.renderAt(t) draws the frame for time t; window.DURATION; window.ready (promise)
import * as L from './lib.js';
import { rbx } from './rbx.js';
const q = new URLSearchParams(location.search);
const tl = await (await fetch(q.get('tl'))).json();
await L.loadMaps('/mult/data/');
let custom = {};
if (tl.scenes_js) { try { custom = await import('/' + tl.scenes_js.replace(/^\//, '')); } catch (e) { console.error('scenes_js', e.message); } }
const fps = tl.fps || 30, root = document.getElementById('stage');
window.DURATION = tl.total / fps;
const looks = tl.looks || {};
const FONT = "Arial Black,'Liberation Sans','DejaVu Sans',sans-serif";

// value helper: number | [a,b] (interpolated over the line) | [[x,y],[x,y]] | {kf:[[t,v],...]} (seconds inside the line)
const V = (v, k, lt) => {
  if (Array.isArray(v) && v.length === 2 && typeof v[0] === 'number') return L.lerp(v[0], v[1], L.ease(k));
  if (Array.isArray(v) && v.length === 2 && Array.isArray(v[0])) return v[0].map((x, i) => L.lerp(x, v[1][i], L.ease(k)));
  return v && v.kf ? L.kf(lt, v.kf) : v;
};
function envAt(t) { const e = tl.env || []; const i = Math.floor(t * fps); return e[i] || 0; }

function actorSvg(a, t, lt, k, line) {
  const look = looks[a.id] || a.look || {};
  const x = V(a.x ?? 540, k, lt), y = V(a.y ?? 1500, k, lt), s = V(a.s ?? 1, k, lt);
  const walking = a.walk || (Array.isArray(a.x) && a.x[0] !== a.x[1] && !(a.pose || '').startsWith('sit'));
  const speaking = line.speaker === a.id;
  const st = {
    t, pose: a.pose || (speaking ? 'talk' : 'idle'), face: a.face || 'neutral', flip: a.flip,
    mouth: speaking ? Math.min(1, envAt(t) * 2.2) : (a.mouth || 0), walk: walking ? lt * 7 : null, look: a.look ?? 0, tilt: a.tilt || 0,
    holdR: a.holdR ? (L.PROPS[a.holdR] ? L.PROPS[a.holdR]() : a.holdR) : null, holdL: a.holdL ? (L.PROPS[a.holdL] ? L.PROPS[a.holdL]() : a.holdL) : null,
  };
  const style = look.style || tl.charStyle || 'block'; // Namiq 29 Kasım: tüm karakterler blok (Roblox-benzeri, orijinal) stil
  return `<g transform="translate(${x} ${y}) rotate(${V(a.rot ?? 0, k, lt)}) scale(${s})">${style === 'person' ? L.person(look, st) : rbx(look, { ...st, view: a.view, noShadow: !!a.rot })}</g>`;
}
function propSvg(p, t, lt, k) {
  const P = {}; for (const key in p) P[key] = V(p[key], k, lt);
  const x = P.x ?? 540, y = P.y ?? 960, s = P.s ?? 1, rot = P.rot ?? 0;
  switch (p.type) {
    case 'airplane': return L.airplane({ ...P, t });
    case 'tiger': return L.tiger({ ...P, t });
    case 'car': return L.car({ ...P, t });
    case 'cloud': return L.cloud(x, y, s);
    case 'table': return L.table(x, y, P.w || 600, P.color || '#b8702e', (p.items || []).map(it => `<g transform="translate(${it.x || 0} ${it.y || 0}) scale(${it.s || 1}) rotate(${it.rot || 0})">${(L.PROPS[it.type] ? L.PROPS[it.type](it.arg) : it.svg || '')}</g>`).join(''));
    case 'sofa': return L.sofa(x, y, P.color, s);
    case 'bill': return L.bill(x, y, rot, s);
    case 'money': { let o = ''; const n = P.n || 8; for (let i = 0; i < n; i++) { const fall = ((lt * 0.6 + i / n) % 1); o += L.bill(x - 400 + (i * 137) % 800, y - 600 + fall * 1200, i * 40 + lt * 90, 0.9); } return o; }
    case 'sparkles': return [0, 1, 2, 3].map(i => L.sparkle(x - 200 + i * 130, y + (i % 2) * 60, t, s)).join('');
    case 'impact': return L.impact(lt - (P.at || 0), x, y);
    case 'bridge': return L.suspensionBridge({ ...P, t });
    case 'ship': return L.ship({ ...P, t });
    case 'skyscraper': return L.skyscraper({ ...P });
    case 'tower': return L.towerBuild({ ...P, t });
    case 'pyramid': return L.pyramid({ ...P });
    case 'dish': return L.dish({ ...P, t });
    case 'pot': return L.pot({ ...P, t });
    case 'ingredient': return L.ingredient({ ...P });
    case 'squirrel': return L.squirrel({ ...P, t });
    case 'stat': return L.statCard({ ...P });
    case 'bag': return L.bag({ ...P });
    case 'bagRain': { let o = ''; const n = p.n || 6, per = p.every || 0.45; for (let i = 0; i < n; i++) { const t0 = i * per, kk = L.clamp((lt - t0) / 0.35); if (lt < t0) continue; const yy = L.lerp(P.y0 ?? 520, P.y ?? 1300, L.easeIn(kk)), closed = L.clamp((lt - t0 - 0.35) / 0.12), sent = L.clamp((lt - t0 - 0.5) / 0.3); o += L.bag({ x: (P.x ?? 540) + sent * 700, y: yy, s: P.s ?? .8, closed }); o += L.popText(lt, { x: (P.x ?? 540), y: (P.y ?? 1300) - 260, at: t0 + 0.35, size: 110 }); } return o; }
    case 'pop': return L.popText(lt, { ...p, x, y });
    case 'bed': return L.bed({ ...P });
    case 'zzz': return L.zzz(t, x, y);
    case 'counter': { const v = Math.round(L.lerp(p.from ?? 0, p.to ?? 0, L.easeOut(L.clamp(lt / (p.dur || 1.5))))); return L.statCard({ x, y, s, label: p.label || '', value: (p.prefix || '') + v.toLocaleString('en-US') + (p.suffix || ''), color: p.color || '#7ee07a' }); }
    case 'svg': return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${p.svg}</g>`;
    default: return L.PROPS[p.type] ? `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${L.PROPS[p.type](p.arg)}</g>` : '';
  }
}
function subs(t) {
  const W = tl.words || []; if (!W.length || t > W[W.length - 1].e + 0.4) return '';
  let i = W.findIndex(w => t >= w.s && t < w.e); if (i < 0) { i = W.findIndex(w => w.s > t) - 1; if (i < 0) return ''; }
  const st = Math.floor(i / 4) * 4, chunk = W.slice(st, st + 4);
  const len = chunk.reduce((a, w) => a + w.w.length + 1, 0), fs = Math.min(76, Math.floor(1900 / Math.max(10, len)));
  // Namiq 29 Kasım: kelimeler BEYAZ (siyah kontur), söylenen kelime SİYAH (beyaz kontur), aralarında boşluk
  const txt = chunk.map((w, j) => { const on = st + j === i; return `<tspan dx="${j ? Math.round(fs * 0.34) : 0}" fill="${on ? '#000000' : '#FFFFFF'}" stroke="${on ? '#FFFFFF' : '#000000'}" font-size="${on ? Math.round(fs * 1.12) : fs}">${w.w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</tspan>`; }).join(' ');
  return `<text xml:space="preserve" x="540" y="1700" text-anchor="middle" font-family="${FONT}" font-weight="900" stroke-width="16" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;
}
window.renderAt = (t) => {
  const lines = tl.lines; let li = lines.findIndex(l => t >= l.s && t < l.e); if (li < 0) li = lines.length - 1;
  const line = lines[li], sc = line.scene || {}, lt = t - line.s, dur = Math.max(0.3, line.e - line.s), k = L.clamp(lt / dur);
  let body = '';
  if (sc.custom && custom[sc.custom]) body = custom[sc.custom](lt, { t, k, dur, line, L, looks, words: tl.words || [], actor: (a) => actorSvg(a, t, lt, k, line), prop: (p) => propSvg(p, t, lt, k), envAt });
  else {
    const bo = Object.fromEntries(Object.entries(sc.bgOpt || {}).map(([k2, v]) => [k2, (Array.isArray(v) && v.length === 2 && typeof v[0] === 'number' && !['pin', 'water', 'tunnel'].includes(k2)) ? V(v, k, lt) : v])); // [a,b] -> animates over the line
    body += (L.BG[sc.bg || 'home'] || L.BG.home)(t, bo);
    const layers = [...(sc.props || []).map(p => ({ z: p.z ?? (V(p.y, k, lt) ?? 960), svg: () => propSvg(p, t, lt, k) })), ...(sc.actors || []).map(a => ({ z: a.z ?? V(a.y ?? 1500, k, lt), svg: () => actorSvg(a, t, lt, k, line) }))];
    layers.sort((a, b) => a.z - b.z); for (const l of layers) body += l.svg();
  }
  // camera: zoom/pan/shake over the line; default gentle push-in
  const cam = sc.cam || {};
  const z = V(cam.zoom ?? [1.0, 1.07], k, lt), c = (Array.isArray(cam.center) && typeof cam.center[0] === 'number') ? cam.center : V(cam.center ?? [540, 960], k, lt); // [x,y] = sabit nokta; [[x,y],[x,y]] = kaydır
  const hzx = 540 / Math.max(1, z), hzy = 960 / Math.max(1, z); // kamera sahne dışını göstermesin
  const cx = L.clamp(Array.isArray(c) ? c[0] : 540, hzx, 1080 - hzx), cy = L.clamp(Array.isArray(c) ? c[1] : 960, hzy, 1920 - hzy);
  const sh = V(cam.shake ?? 0, k, lt), shx = sh ? Math.sin(t * 47) * 14 * sh : 0, shy = sh ? Math.cos(t * 53) * 12 * sh : 0;
  const rot = V(cam.rot ?? 0, k, lt);
  const prev = li > 0 ? (lines[li - 1].scene || {}) : null;
  const pop = prev && (prev.bg !== sc.bg || prev.custom !== sc.custom) ? 1 + 0.06 * (1 - L.easeOut(lt / 0.25)) : 1;   // cut punch
  let over = '';
  if (sc.overlay === 'graph') over += L.graphOverlay(lt, sc.graph || {});
  if (sc.overlay === 'speed') over += L.speedLines(t);
  if (line.card) over += L.cardOverlay(lt, line.card);
  if (sc.flash) over += `<rect width="1080" height="1920" fill="#fff" opacity="${Math.max(0, 1 - lt / 0.25) * 0.8}"/>`;
  const fade = li === 0 ? Math.max(0, 1 - t / 0.25) : 0;
  root.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" style="filter:brightness(1.08) saturate(1.22) contrast(1.06)">
    <defs><radialGradient id="glowAll" cx="50%" cy="12%" r="75%"><stop offset="0" stop-color="#fffbe0" stop-opacity=".45"/><stop offset=".4" stop-color="#ffd27a" stop-opacity=".12"/><stop offset="1" stop-color="#ffd890" stop-opacity=".05"/></radialGradient></defs>
    <rect width="1080" height="1920" fill="#f6dcae"/><g transform="translate(${540 + shx} ${960 + shy}) rotate(${rot}) scale(${z * pop}) translate(${-cx} ${-cy})">${body}</g>
    <rect width="1080" height="1920" fill="url(#glowAll)"/>${over}${subs(t)}
    <rect width="1080" height="1920" fill="#000" opacity="${fade}"/></svg>`;
  return li;
};
window.ready = document.fonts.ready.then(() => true);
if (q.has('t')) { await window.ready; window.renderAt(parseFloat(q.get('t'))); window.done = true; }
