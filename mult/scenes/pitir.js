// mult/scenes/pitir.js — "Kayıp Ördek Yavrusu Pıtır" Short (5 Ara 2026). Elif 2D; ördekler, dere, göl kod-çizimi.
// Her sahne 1080x1920 tam resim döndürür. Altyazı y≈1700'de: aksiyon 200-1560 arasında.
const OL = '#2a1608';
const S = Math.sin;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => { k = cl(k); return k * k * (3 - 2 * k); };
const back = (k) => { k = cl(k); const c = 1.7; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };

// kelime zamanı (satır içi saniye) — sayma rozetleri ve "Vak!" anları ses ile birebir
function wordAt(c, re, nth = 0) {
  const W = (c.words || []).filter(w => w.s >= c.line.s - 0.05 && w.s < c.line.e + 0.05);
  const hits = W.filter(w => re.test(w.w.toLocaleLowerCase('tr')));
  const h = hits[nth];
  return h ? h.s - c.line.s : null;
}

// ---------- çizim parçaları ----------
export function duckling(x, y, s = 1, t = 0, o = {}) {
  const bob = o.still ? 0 : Math.abs(S(t * 9 + x)) * 8, tremble = o.tremble ? S(t * 60) * 4 : 0;
  const flap = o.flap ? S(t * 30) * 25 : 0, f = o.flip ? -1 : 1, col = o.color || '#ffd43a';
  return `<g transform="translate(${x + tremble} ${y - bob}) scale(${s * f} ${s})">
  <ellipse cx="0" cy="8" rx="62" ry="14" fill="#000" opacity=".15"/>
  <path d="M-58 -30 Q-70 -80 -20 -86 L30 -84 Q70 -70 62 -30 Q56 6 0 8 Q-52 6 -58 -30Z" fill="${col}" stroke="${OL}" stroke-width="6"/>
  <path d="M-62 -50 L-84 -64 L-70 -40Z" fill="${col}" stroke="${OL}" stroke-width="5"/>
  <path d="M-30 -58 Q-6 ${-74 - flap} 18 -52 Q-6 -36 -30 -58Z" fill="#f2b800" stroke="${OL}" stroke-width="5"/>
  <circle cx="34" cy="-112" r="40" fill="${col}" stroke="${OL}" stroke-width="6"/>
  <path d="M30 -150 q6 -14 14 -4 q4 -12 12 2" stroke="${OL}" stroke-width="4" fill="${col}"/>
  <path d="M66 -112 L104 -104 Q108 -96 66 -96Z" fill="#ff8a1a" stroke="${OL}" stroke-width="5"/>
  <circle cx="48" cy="-122" r="9" fill="${OL}"/><circle cx="51" cy="-125" r="3" fill="#fff"/>
  <circle cx="40" cy="-100" r="8" fill="#ff9a7a" opacity=".6"/>
  <path d="M-10 6 l-8 14 h20 M20 6 l-6 14 h20" stroke="#ff8a1a" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
}
function motherDuck(x, y, s = 1, t = 0, o = {}) {
  const bob = S(t * 2 + x) * 5, nod = o.nod ? S(cl(o.nod) * Math.PI) * 18 : 0, f = o.flip ? -1 : 1;
  return `<g transform="translate(${x} ${y + bob}) scale(${s * f} ${s})">
  <path d="M-150 -40 Q-170 -120 -60 -130 L80 -126 Q150 -110 140 -40 Q130 10 0 14 Q-140 10 -150 -40Z" fill="#9a6a3e" stroke="${OL}" stroke-width="7"/>
  <path d="M-150 -70 L-200 -96 L-170 -50Z" fill="#7a4e2a" stroke="${OL}" stroke-width="6"/>
  <path d="M-80 -90 Q-10 -130 60 -84 Q-10 -50 -80 -90Z" fill="#7a4e2a" stroke="${OL}" stroke-width="6"/>
  <path d="M-30 -78 Q0 -92 30 -76" stroke="#3a6ad0" stroke-width="10" fill="none"/>
  <g transform="rotate(${nod} 90 -130)"><path d="M70 -120 Q60 -190 100 -220" stroke="${OL}" stroke-width="44" fill="none" stroke-linecap="round"/><path d="M70 -120 Q60 -190 100 -220" stroke="#8a5a32" stroke-width="32" fill="none" stroke-linecap="round"/>
  <circle cx="110" cy="-226" r="46" fill="#8a5a32" stroke="${OL}" stroke-width="7"/>
  <path d="M148 -226 L198 -216 Q204 -204 148 -204Z" fill="#f2a01a" stroke="${OL}" stroke-width="6"/>
  <circle cx="124" cy="-238" r="9" fill="${OL}"/><circle cx="127" cy="-241" r="3" fill="#fff"/></g></g>`;
}
const feather = (x, y, r = 0, s = 1, o = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${o}"><path d="M0 -60 Q34 -20 10 50 Q-30 10 0 -60Z" fill="#fffdf4" stroke="${OL}" stroke-width="5"/><path d="M2 -48 Q8 0 6 56" stroke="#c8b890" stroke-width="4" fill="none"/></g>`;
const boot = (x, y, s = 1, wob = 0) => `<g transform="translate(${x} ${y}) rotate(${wob}) scale(${s})"><path d="M-60 -200 L40 -200 L40 -60 Q110 -50 120 0 L-60 0Z" fill="#d8302a" stroke="${OL}" stroke-width="8"/><rect x="-68" y="-214" width="116" height="26" rx="8" fill="#b02018" stroke="${OL}" stroke-width="7"/><path d="M-60 -10 L120 -10 L120 0 L-60 0Z" fill="#7a1410"/><path d="M-40 -180 L-40 -40" stroke="#ff7a6a" stroke-width="10" opacity=".6"/></g>`;
function badge(n, x, y, lt, at, sc = 1) {
  if (at == null || lt < at) return '';
  const k = back((lt - at) / 0.3) * sc;
  return `<g transform="translate(${x} ${y}) scale(${k})"><circle r="58" fill="#ffcc1a" stroke="${OL}" stroke-width="8"/><text y="24" text-anchor="middle" font-family="Arial Black,'Liberation Sans','DejaVu Sans',sans-serif" font-weight="900" font-size="68" fill="${OL}">${n}</text></g>`;
}
function pop(text, x, y, lt, at, size = 120) {
  if (at == null || lt < at || lt > at + 1.4) return '';
  const k = back((lt - at) / 0.25), o = 1 - cl((lt - at - 1.0) / 0.4);
  return `<g transform="translate(${x} ${y}) scale(${k}) rotate(-6)" opacity="${o}"><text text-anchor="middle" font-family="Arial Black,'Liberation Sans','DejaVu Sans',sans-serif" font-weight="900" font-size="${size}" fill="#ffcc1a" stroke="${OL}" stroke-width="12" paint-order="stroke">${text}</text></g>`;
}
function sky(id, top = '#7ec8f4', bot = '#e4f6ff') { return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`; }
function tree(x, y, k = 1, c = '#3f9a42') { return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-22" y="-200" width="44" height="210" fill="#7a4a1e" stroke="${OL}" stroke-width="6"/><circle cx="0" cy="-280" r="140" fill="${c}" stroke="${OL}" stroke-width="7"/><circle cx="-60" cy="-320" r="56" fill="#5ab85a"/><circle cx="70" cy="-250" r="40" fill="#5ab85a" opacity=".7"/></g>`; }
function house(x, y, k = 1, wall = '#f2e2c4', roof = '#b8462e') { return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-200" y="-300" width="400" height="300" fill="${wall}" stroke="${OL}" stroke-width="8"/><path d="M-240 -296 L0 -480 L240 -296Z" fill="${roof}" stroke="${OL}" stroke-width="8"/><rect x="-150" y="-230" width="100" height="100" fill="#9ad0f4" stroke="${OL}" stroke-width="6"/><path d="M-100 -230 v100 M-150 -180 h100" stroke="${OL}" stroke-width="5"/><rect x="40" y="-190" width="110" height="190" fill="#8a4a1e" stroke="${OL}" stroke-width="7"/><circle cx="130" cy="-95" r="8" fill="#f2c040"/></g>`; }
function garden(t, o = {}) { // ıslak bahçe: biraz gerçekçi ev + çit + su birikintileri
  let s = sky('pg1', o.morning ? '#9ad8ff' : '#a8c4dc', o.morning ? '#fff4d8' : '#e8f0f4');
  if (o.morning) s += `<circle cx="860" cy="260" r="110" fill="#fff2a0" stroke="#ffd860" stroke-width="10"/>`;
  s += house(260, 1000, 1.25) + house(880, 960, 0.9, '#e8d0b0', '#8a5a3a');
  s += `<rect x="0" y="960" width="1080" height="960" fill="#6fb04a" stroke="${OL}" stroke-width="7"/>`;
  for (let i = 0; i < 12; i++) s += `<rect x="${i * 96}" y="880" width="30" height="130" rx="6" fill="#f4ead4" stroke="${OL}" stroke-width="5"/>`;
  s += `<rect x="0" y="910" width="1080" height="18" fill="#e8dcc0" stroke="${OL}" stroke-width="4"/>`;
  s += `<ellipse cx="300" cy="1420" rx="170" ry="34" fill="#8ab8d8" stroke="#5a88a8" stroke-width="5" opacity=".9"/><ellipse cx="820" cy="1300" rx="120" ry="26" fill="#8ab8d8" stroke="#5a88a8" stroke-width="5" opacity=".9"/>`;
  for (let i = 0; i < 18; i++) s += `<path d="M${(i * 61) % 1080} ${1000 + (i * 97) % 520} q8 -26 16 0" stroke="#3f8a32" stroke-width="5" fill="none"/>`;
  if (o.drops) for (let i = 0; i < 14; i++) { const yy = ((t * 900 + i * 173) % 1100) + 100; s += `<path d="M${(i * 83) % 1080} ${yy} l-6 26" stroke="#bcd8ec" stroke-width="5" opacity="${o.drops}"/>`; }
  return s;
}

// ---------- sahneler (satır sırasıyla) ----------
export function s1Boot(lt, c) { // çizmeden ses: Vak!
  const vak = wordAt(c, /^vak/) ?? c.dur - 0.8;
  const peek = cl((lt - vak + 0.15) / 0.3), wob = lt > vak - 0.6 ? S(lt * 40) * 6 * (1 - peek) : 0;
  let s = garden(c.t, { drops: cl(1 - lt / 2) });
  s += c.actor({ id: 'elif', x: 330, y: 1500, s: 1.05, pose: lt > vak ? 'shock' : 'idle', face: lt > vak ? 'shock' : 'happy' });
  s += boot(740, 1500, 1.5, wob) + boot(620, 1510, 1.5, 0);
  if (peek > 0) s += `<g clip-path="none">${duckling(745, 1500 - 300 - 80 * peek + 80, 0.9, c.t, { still: 1 })}</g>`;
  s += pop('VAK!', 760, 920, lt, vak);
  return s;
}
export function s2Out(lt, c) { // yavru çizmeden çıkar, titrer
  let s = garden(c.t, {});
  s += c.actor({ id: 'elif', x: 280, y: 1560, s: 1.15, pose: 'think', face: 'sad' });
  s += boot(800, 1480, 1.4, 0);
  const jx = lerp(780, 600, ease(lt / 1.2)), jy = lerp(1210, 1460, ease(lt / 1.2)) - S(cl(lt / 1.2) * Math.PI) * 120;
  s += duckling(jx, jy, 1.25, c.t, { tremble: lt > 1.3, flip: true, still: lt < 1.2 });
  for (let i = 0; i < 3; i++) { const a = (c.t * 2 + i) % 1; s += `<path d="M${560 + i * 40} ${1250 - a * 60} q10 -16 0 -30" stroke="#5a88a8" stroke-width="5" fill="none" opacity="${1 - a}"/>`; }
  return s;
}
export function s3Feathers(lt, c) { // tüyleri takip: Bir, iki, üç
  let s = sky('pg3') + `<rect y="900" width="1080" height="1020" fill="#7ab84e" stroke="${OL}" stroke-width="7"/>`;
  s += tree(130, 960, 0.9) + tree(980, 940, 1) + house(560, 900, 0.6);
  s += `<path d="M380 1920 Q460 1300 520 940 L620 940 Q700 1300 820 1920Z" fill="#e2cfa0" stroke="${OL}" stroke-width="6"/>`;
  const F = [[640, 1100], [560, 1260], [700, 1440]];
  const at = [wordAt(c, /^bir/), wordAt(c, /^iki/), wordAt(c, /^üç/)];
  F.forEach(([x, y], i) => { s += feather(x, y, 20 - i * 25, 1.1); s += badge(i + 1, x + 90, y - 60, lt, at[i]); });
  const k = cl(lt / c.dur);
  s += duckling(lerp(600, 700, k), lerp(1380, 1180, k), 0.9, c.t, { flip: false });
  s += c.actor({ id: 'elif', x: lerp(200, 330, k), y: 1700, s: 1.1, pose: 'walk', face: 'happy', walk: 1 });
  return s;
}
function stream(t) {
  let s = sky('pg4') + tree(120, 900, 1.1, '#2f8a3a') + tree(960, 880, 1.2, '#2f8a3a') + tree(560, 820, 0.8, '#3f9a42');
  s += `<rect y="820" width="1080" height="1100" fill="#6aa84a" stroke="${OL}" stroke-width="7"/>`;
  s += `<path d="M0 1080 Q540 1020 1080 1100 L1080 1480 Q540 1420 0 1500Z" fill="#4aa0d8" stroke="${OL}" stroke-width="7"/>`;
  for (let i = 0; i < 9; i++) { const x = ((i * 157 + t * 120) % 1240) - 80; s += `<path d="M${x} ${1160 + (i % 4) * 70} q30 -14 60 0 q30 14 60 0" stroke="#d4f0ff" stroke-width="6" fill="none"/>`; }
  return s;
}
const STONES = [[150, 1330], [330, 1290], [520, 1300], [710, 1260], [900, 1290]];
export function s4Stones(lt, c) { // dereyi taş taş geçme
  let s = stream(c.t);
  STONES.forEach(([x, y]) => s += `<ellipse cx="${x}" cy="${y}" rx="78" ry="28" fill="#a8a8a0" stroke="${OL}" stroke-width="6"/><ellipse cx="${x - 14}" cy="${y - 8}" rx="40" ry="10" fill="#c8c8c0"/>`);
  const k = cl((lt - 1.4) / (c.dur - 1.8)), seg = k * 4, i = Math.min(3, Math.floor(seg)), f = seg - i;
  const [x0, y0] = STONES[i], [x1, y1] = STONES[i + 1];
  const x = lerp(x0, x1, ease(f)), y = lerp(y0, y1, ease(f)) - S(f * Math.PI) * 70;
  s += c.actor({ id: 'elif', x, y: y + 10, s: 0.95, pose: 'carry', face: 'happy' });
  s += duckling(x - 20, y - 230, 0.55, c.t, { still: 1 });
  return s;
}
function lake(t) {
  let s = sky('pg5', '#6ec0f4', '#f0fbff') + tree(90, 860, 0.9, '#2f8a3a') + tree(1000, 840, 1.0, '#2f8a3a');
  s += `<rect y="800" width="1080" height="1120" fill="#6aa84a"/><path d="M-20 980 Q540 900 1100 990 L1100 1600 Q540 1680 -20 1600Z" fill="#3e94d0" stroke="${OL}" stroke-width="7"/>`;
  for (let i = 0; i < 10; i++) { const x = ((i * 131 + t * 30) % 1200) - 60; s += `<path d="M${x} ${1060 + (i % 5) * 100} q30 -12 60 0" stroke="#cdeeff" stroke-width="6" fill="none"/>`; }
  for (const [x, y] of [[230, 1480], [420, 1540], [860, 1500]]) s += `<path d="M${x - 50} ${y} A50 22 0 1 1 ${x + 50} ${y} L${x} ${y}Z" fill="#4aa84a" stroke="${OL}" stroke-width="5"/>`;
  return s;
}
function reeds(t, x0 = 700, n = 9, h = 1) { let s = ''; for (let i = 0; i < n; i++) { const x = x0 + i * 40, sw = S(t * 2 + i) * 14; s += `<path d="M${x} 1260 Q${x + sw * 0.5} ${1150 - h * 60} ${x + sw} ${1020 - (i % 3) * 50}" stroke="#3a7a2a" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="${x + sw}" cy="${1000 - (i % 3) * 50}" rx="10" ry="34" fill="#8a5a2a" stroke="${OL}" stroke-width="4"/>`; } return s; }
export function s5Lake(lt, c) { // göl, sazlardan Vak vak
  let s = lake(c.t) + reeds(c.t, 660, 10);
  const vak = wordAt(c, /^vak/, 0);
  s += c.actor({ id: 'elif', x: 260, y: 1640, s: 1.05, pose: vak != null && lt > vak ? 'point' : 'idle', face: 'happy' });
  s += duckling(470, 1640, 0.9, c.t, { flap: vak != null && lt > vak });
  s += pop('VAK VAK!', 820, 860, lt, vak, 100);
  return s;
}
export function s6Count(lt, c) { // anne + 5 yavru, sayma, altıncısı Pıtır
  let s = lake(c.t) + reeds(c.t, 860, 5);
  const emerge = ease(lt / 1.2);
  s += motherDuck(lerp(1180, 820, emerge), 1300, 0.95, c.t, { flip: true });
  const words = [/^bir/, /^iki/, /^üç/, /^dört/, /^beş/];
  for (let i = 0; i < 5; i++) { const x = lerp(1300, 820 - i * 100, emerge), y = 1330 + (i % 2) * 24; s += duckling(x, y, 0.55, c.t, { flip: true }); s += badge(i + 1, x - 10, y - 150 - (i % 2) * 40, lt, wordAt(c, words[i]), 0.72); }
  const pAt = wordAt(c, /^pıtır/) ?? c.dur - 1;
  const pk = ease((lt - pAt + 0.8) / 0.8);
  const px = lerp(160, 820 - 5 * 100, pk), py = lerp(1560, 1354, pk);
  s += duckling(px, py, 0.55, c.t, { flip: true, flap: pk < 1 });
  s += badge(6, px - 10, py - 190, lt, pAt, 0.72);
  if (lt > pAt) s += [0, 1, 2, 3].map(i => `<path transform="translate(${px - 120 + i * 80} ${py - 260 - (i % 2) * 40}) scale(${0.8 + S(c.t * 6 + i) * 0.3})" d="M0 -22 L6 -6 L22 0 L6 6 L0 22 L-6 6 L-22 0 L-6 -6Z" fill="#fff8c0" stroke="${OL}" stroke-width="3"/>`).join('');
  s += c.actor({ id: 'elif', x: 95, y: 1660, s: 0.78, pose: lt > pAt ? 'cheer' : 'idle', face: 'happy' });
  return s;
}
export function s7Morning(lt, c) { // ertesi sabah, kapıda bütün aile
  let s = garden(c.t, { morning: 1 });
  s += c.actor({ id: 'elif', x: 250, y: 1560, s: 1.1, pose: lt > c.dur * 0.55 ? 'cheer' : 'wave', face: 'laugh' });
  const k = ease(lt / (c.dur * 0.7));
  s += motherDuck(lerp(1250, 820, k), 1460, 0.8, c.t, { flip: true, nod: cl((lt - c.dur * 0.6) / 0.8) });
  for (let i = 0; i < 6; i++) s += duckling(lerp(1350 + i * 90, 560 + (i % 3) * 120, k), 1520 + Math.floor(i / 3) * 90, 0.55, c.t, { flip: true, color: i === 0 ? '#ffe04a' : '#ffd43a' });
  s += pop('VAK!', 800, 1060, lt, wordAt(c, /^ses/));
  return s;
}
