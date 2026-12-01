// mult/lib.js — 2D "multfilm" cartoon engine for @namigx (SVG strings, rendered frame by frame in Chromium).
// Units: the frame is 1080 x 1920 (rendered at 2x = 4K). A person stands with FEET at (0,0), head top ≈ -640 at s=1.
// Everything is a pure function of time t (seconds) so any frame can be rendered alone.
export const OL = '#2a1608';
export const W = 1080, H = 1920;
let _id = 0; export const uid = (p = 'g') => p + (_id++);
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k)));
  return '#' + [f(r), f(g), f(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const easeOut = (k) => 1 - (1 - clamp(k)) ** 3;
export const easeIn = (k) => clamp(k) ** 3;
export const S = Math.sin, Cc = Math.cos, R = Math.PI / 180;
export function kf(t, keys, e = ease) { // keys [[t,v],...] v number or array
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [t0, v0] = keys[i], [t1, v1] = keys[i + 1]; if (t <= t1) { const k = e((t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], k)) : lerp(v0, v1, k); } }
  return keys[keys.length - 1][1];
}
function lgrad(id, c) { return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(c, .2)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.25)}"/></linearGradient>`; }

// ---------------------------------------------------------------- PERSON
// look: { gender:'m'|'f', age:'kid'|'teen'|'adult'|'old', skin, hair:{style,color}, eyes:'#..',
//   top:{type:'suit'|'shirt'|'tshirt'|'hoodie'|'sweater'|'dress'|'blouse'|'uniform'|'cardigan', color, tie, color2},
//   bottom:{type:'trousers'|'jeans'|'skirt'|'longskirt'|'shorts', color}, shoes, socks, glasses, moustache, beard,
//   hat:null|'cap'|'flatcap'|'headscarf'|'pilot', hatColor, lipstick, nails, belly(0-1), acne(0-1), earrings }
// st: { pose, face, mouth(0-1), t, blink(bool), look(-1..1 eye direction), walk(phase|null), flip(bool) }
const HAIR = {
  short: (c) => `<path d="M-92 -24 Q-110 -120 -10 -126 Q90 -130 92 -30 Q70 -86 20 -80 Q-40 -96 -92 -24Z" fill="${c}" stroke="${OL}" stroke-width="6"/><path d="M-40 -110 Q-10 -122 30 -112" stroke="${shade(c, .3)}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  side: (c) => `<path d="M-92 -20 Q-104 -128 0 -128 Q104 -128 92 -20 Q86 -80 0 -86 Q-86 -80 -92 -20Z" fill="${c}" stroke="${OL}" stroke-width="6"/><path d="M-20 -122 Q40 -118 70 -90" stroke="${shade(c, .3)}" stroke-width="7" fill="none"/>`,
  curly: (c) => { let s = ''; for (let i = 0; i < 13; i++) { const a = (-170 + i * 13.3) * R; s += `<circle cx="${Math.cos(a) * 88}" cy="${Math.sin(a) * 98 - 28}" r="30" fill="${c}" stroke="${OL}" stroke-width="5"/>`; } return s + `<path d="M-80 -60 Q0 -150 80 -60 Q0 -96 -80 -60Z" fill="${c}"/>`; },
  bald: (c) => `<path d="M-92 -30 Q-96 -76 -70 -96 Q-82 -60 -92 -30Z M92 -30 Q96 -76 70 -96 Q82 -60 92 -30Z" fill="${c}" stroke="${OL}" stroke-width="5"/>`,
  spiky: (c) => `<path d="M-92 -30 L-96 -90 L-60 -80 L-50 -130 L-20 -100 L0 -140 L20 -100 L50 -130 L60 -80 L96 -90 L92 -30 Q60 -86 0 -86 Q-60 -86 -92 -30Z" fill="${c}" stroke="${OL}" stroke-width="6"/>`,
  long: (c) => `<path d="M-96 -20 Q-110 -132 0 -130 Q110 -132 96 -20 Q100 120 80 200 L50 200 Q70 60 60 -40 Q0 -100 -60 -40 Q-70 60 -50 200 L-80 200 Q-100 120 -96 -20Z" fill="${c}" stroke="${OL}" stroke-width="6"/><path d="M-60 -100 Q-20 -60 30 -110" stroke="${shade(c, .3)}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  ponytail: (c, bow = '#e0336b') => `<path d="M90 -60 Q170 -40 150 80 Q130 150 110 140 Q130 60 96 -10Z" fill="${c}" stroke="${OL}" stroke-width="6"/><path d="M-94 -20 Q-108 -132 0 -130 Q108 -132 94 -20 Q80 -90 0 -96 Q-80 -90 -94 -20Z" fill="${c}" stroke="${OL}" stroke-width="6"/><circle cx="98" cy="-60" r="16" fill="${bow}" stroke="${OL}" stroke-width="5"/><path d="M-50 -112 Q0 -80 40 -114" stroke="${shade(c, .3)}" stroke-width="7" fill="none"/>`,
  bun: (c) => `<circle cx="0" cy="-138" r="40" fill="${c}" stroke="${OL}" stroke-width="6"/><path d="M-94 -20 Q-108 -132 0 -130 Q108 -132 94 -20 Q80 -90 0 -96 Q-80 -90 -94 -20Z" fill="${c}" stroke="${OL}" stroke-width="6"/>`,
};
function eyesSvg(kind, blink, look, iris) {
  const y = -18, dx = 34, lx = (look || 0) * 6;
  const E = (x) => {
    if (blink && !['happy', 'laugh'].includes(kind)) return `<path d="M${x - 20} ${y + 2} Q${x} ${y + 12} ${x + 20} ${y + 2}" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    if (kind === 'happy' || kind === 'laugh') return `<path d="M${x - 18} ${y + 4} Q${x} ${y - 18} ${x + 18} ${y + 4}" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    if (kind === 'dollar') return `<ellipse cx="${x}" cy="${y}" rx="22" ry="26" fill="#fff" stroke="${OL}" stroke-width="5"/><text x="${x}" y="${y + 13}" font-family="Arial Black,'Liberation Sans','DejaVu Sans',sans-serif" font-weight="900" font-size="36" text-anchor="middle" fill="#2f9a3a">$</text>`;
    if (kind === 'tired' || kind === 'sad') return `<ellipse cx="${x}" cy="${y + 2}" rx="20" ry="20" fill="#fff" stroke="${OL}" stroke-width="5"/><circle cx="${x + lx}" cy="${y + 8}" r="11" fill="${iris}"/><circle cx="${x + lx}" cy="${y + 8}" r="7" fill="#1a0e06"/><path d="M${x - 22} ${y - 4} L${x + 22} ${y - 4} L${x + 22} ${y - 22} L${x - 22} ${y - 22}Z" fill="var(--skin)"/><path d="M${x - 21} ${y - 4} L${x + 21} ${y - 4}" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>`;
    const r = kind === 'shock' || kind === 'scared' ? 26 : 22, pr = kind === 'shock' || kind === 'scared' ? 7 : 11;
    return `<ellipse cx="${x}" cy="${y}" rx="${r - 2}" ry="${r + 2}" fill="#fff" stroke="${OL}" stroke-width="5"/><circle cx="${x + 2 + lx}" cy="${y + 3}" r="${pr + 4}" fill="${iris}"/><circle cx="${x + 2 + lx}" cy="${y + 3}" r="${pr}" fill="#1a0e06"/><circle cx="${x + 8 + lx}" cy="${y - 5}" r="5" fill="#fff"/><circle cx="${x - 3 + lx}" cy="${y + 9}" r="2.5" fill="#fff"/>`;
  };
  return E(-dx) + E(dx);
}
function browsSvg(face, c) {
  const B = { angry: 'M-62 -66 Q-36 -52 -12 -48 M12 -48 Q36 -52 62 -66', sad: 'M-60 -54 Q-36 -70 -14 -76 M14 -76 Q36 -70 60 -54', cry: 'M-60 -54 Q-36 -70 -14 -78 M14 -78 Q36 -70 60 -54', shock: 'M-62 -76 Q-36 -96 -12 -78 M12 -78 Q36 -96 62 -76', scared: 'M-60 -60 Q-36 -84 -14 -80 M14 -80 Q36 -84 60 -60', think: 'M-60 -62 Q-36 -72 -12 -62 M12 -72 Q36 -88 60 -76' };
  return `<path d="${B[face] || 'M-60 -64 Q-36 -78 -12 -64 M12 -64 Q36 -78 60 -64'}" stroke="${c}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
}
function mouthSvg(face, m, lip) {
  // m: 0..1 speech opening (from the audio envelope)
  if (face === 'shock' || face === 'scared') m = Math.max(m, 0.7);
  if (face === 'laugh') m = Math.max(m, 0.8);
  const smile = { happy: 1, laugh: 1, cheer: 1, shy: 0.5, dollar: 0.6, neutral: 0.25 }[face] ?? 0.1;
  const frown = { sad: 1, cry: 1, angry: 0.7, tired: 0.4, scared: 0.3 }[face] || 0;
  const cy = 46, wdt = 40 + smile * 6, curve = (smile - frown) * 22, open = 6 + m * 46;
  if (m < 0.08 && face !== 'shock') return `<path d="M${-wdt} ${cy - curve * 0.4} Q0 ${cy + curve} ${wdt} ${cy - curve * 0.4}" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/>` + (lip ? `<path d="M-26 ${cy + 2} Q0 ${cy + 14} 26 ${cy + 2}" stroke="${lip}" stroke-width="6" fill="none"/>` : '');
  const top = cy - curve * 0.4, bot = cy + open + curve * 0.5;
  return `<path d="M${-wdt} ${top} Q0 ${top + curve * 0.6} ${wdt} ${top} Q${wdt * 0.6} ${bot} 0 ${bot} Q${-wdt * 0.6} ${bot} ${-wdt} ${top}Z" fill="#5a1010" stroke="${lip || OL}" stroke-width="${lip ? 7 : 6}"/>`
    + `<path d="M${-wdt + 6} ${top + 2} Q0 ${top + curve * 0.6 + 4} ${wdt - 6} ${top + 2} L${wdt - 10} ${top + 10} Q0 ${top + curve * 0.6 + 14} ${-wdt + 10} ${top + 10}Z" fill="#fff"/>`
    + (open > 26 ? `<path d="M${-wdt * 0.4} ${bot - 6} Q0 ${bot - 4 - open * 0.3} ${wdt * 0.4} ${bot - 6} Q0 ${bot + 2} ${-wdt * 0.4} ${bot - 6}Z" fill="#e0646a"/><path d="M${-wdt * 0.5} ${bot - 3} L${wdt * 0.5} ${bot - 3}" stroke="#fff" stroke-width="${open > 40 ? 6 : 0}" stroke-linecap="round"/>` : '');
}
function limb(x1, y1, a1, l1, a2, l2, w1, w2, fill) { // returns {svg, end:[x,y]} angles in degrees, 0 = straight down, + = toward +x
  const ex = x1 + S(a1 * R) * l1, ey = y1 + Cc(a1 * R) * l1;
  const hx = ex + S((a1 + a2) * R) * l2, hy = ey + Cc((a1 + a2) * R) * l2;
  const seg = (ax, ay, bx, by, wa, wb) => { const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; return `M${ax + nx * wa} ${ay + ny * wa} L${bx + nx * wb} ${by + ny * wb} L${bx - nx * wb} ${by - ny * wb} L${ax - nx * wa} ${ay - ny * wa}Z`; };
  const svg = `<path d="${seg(x1, y1, ex, ey, w1, (w1 + w2) / 2)}" fill="${fill}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><circle cx="${ex}" cy="${ey}" r="${(w1 + w2) / 2 - 1}" fill="${fill}" stroke="${OL}" stroke-width="7"/><path d="${seg(ex, ey, hx, hy, (w1 + w2) / 2, w2)}" fill="${fill}" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/><circle cx="${ex}" cy="${ey}" r="${(w1 + w2) / 2 - 4.5}" fill="${fill}"/><circle cx="${x1}" cy="${y1}" r="${w1}" fill="${fill}" stroke="${OL}" stroke-width="7"/><circle cx="${x1}" cy="${y1}" r="${w1 - 4}" fill="${fill}"/>`;
  return { svg, end: [hx, hy], ang: a1 + a2 };
}
function handSvg(x, y, ang, skin, nails, holding) {
  return `<g transform="translate(${x} ${y}) rotate(${-ang})"><path d="M-17 -6 Q-22 18 -10 26 Q2 32 14 24 Q24 14 18 -6 Q8 -16 -6 -14Z" fill="${skin}" stroke="${OL}" stroke-width="5"/>
   <path d="M-12 16 Q-14 30 -6 32 M0 18 Q0 34 8 33 M8 14 Q14 30 20 26" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>${nails ? `<circle cx="-7" cy="31" r="3.5" fill="${nails}"/><circle cx="8" cy="33" r="3.5" fill="${nails}"/><circle cx="20" cy="26" r="3.5" fill="${nails}"/>` : ''}
   <path d="M16 -2 Q30 -8 30 6 Q26 14 16 10" fill="${skin}" stroke="${OL}" stroke-width="5"/>${holding ? `<g transform="translate(0 30) rotate(${ang})">${holding}</g>` : ''}</g>`;
}
// pose library: arm angles [upper, fore] left & right (0 = down; left arm + = outward-left? we mirror), legs
const POSES = {
  idle: { L: [12, -10], Rr: [12, -10] }, talk: { L: [14, -14], Rr: [30, -60] }, explain: { L: [40, -60], Rr: [45, -70] },
  point: { L: [12, -10], Rr: [95, -5] }, wave: { L: [12, -10], Rr: [150, 20] }, cheer: { L: [160, 10], Rr: [160, 10] },
  shock: { L: [60, 110], Rr: [60, 110] }, scared: { L: [40, 120], Rr: [40, 120] }, cry: { L: [30, 140], Rr: [30, 140] },
  sad: { L: [6, -4], Rr: [6, -4] }, tired: { L: [4, 0], Rr: [4, 0] }, think: { L: [20, 80], Rr: [35, 125] },
  angry: { L: [45, 100], Rr: [45, 100] }, hug: { L: [80, 40], Rr: [80, 40] }, carry: { L: [55, 40], Rr: [55, 40] },
  phone: { L: [20, 60], Rr: [30, 120] }, shy: { L: [10, 30], Rr: [10, 30] }, eat: { L: [20, 60], Rr: [30, 110] },
  hold: { L: [30, 60], Rr: [30, 60] }, pray: { L: [20, 125], Rr: [20, 125] }, stop: { L: [12, -10], Rr: [90, 80] },
};
export function person(look, st = {}) {
  const L = { gender: 'm', age: 'adult', skin: '#f0c098', ...look };
  const t = st.t || 0, face = st.face || 'neutral', pose = st.pose || 'idle';
  const fem = L.gender === 'f', kid = L.age === 'kid', old = L.age === 'old';
  const id = uid('p'), top = L.top || { type: 'tshirt', color: '#3f6fb5' }, bot = L.bottom || { type: fem ? 'skirt' : 'trousers', color: '#2c3550' };
  const cloth = top.color, botC = bot.color, skin = L.skin;
  const hs = kid ? 1.18 : L.age === 'teen' ? 1.08 : 1;        // head scale
  const bodyH = kid ? 0.72 : L.age === 'teen' ? 0.9 : 1;    // body height scale
  const w = (fem ? 86 : 98) + (L.belly || 0) * 34;
  const walk = st.walk != null ? st.walk : null;
  const bob = walk != null ? Math.abs(S(walk)) * -10 : (pose === 'cheer' ? -Math.abs(S(t * 7)) * 18 : S(t * 2.2) * 2);
  const sit = pose.startsWith('sit') || st.sit;
  let s = `<defs>${lgrad(id + 's', cloth)}${lgrad(id + 'b', botC)}<radialGradient id="${id}h" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="${shade(skin, .25)}"/><stop offset=".7" stop-color="${skin}"/><stop offset="1" stop-color="${shade(skin, -.18)}"/></radialGradient></defs>`;
  s += `<g transform="scale(${st.flip ? -1 : 1} 1)" style="--skin:${skin}">`;
  s += `<ellipse cx="0" cy="6" rx="${w * 0.9}" ry="16" fill="#2a1004" opacity=".22"/>`;
  s += `<g transform="translate(0 ${bob}) scale(1 ${bodyH})">`;
  // ---------- legs ----------
  const hipY = -300, legW = fem ? 26 : 30;
  const legAng = (side) => {
    if (sit) return [-80, 82];
    if (walk != null) { const p = walk + (side > 0 ? 0 : Math.PI); return [S(p) * 26, Math.max(0, -S(p + 1.2)) * 40]; }
    if (pose === 'cheer') return [side * 8, 0];
    return [side * 3, 0];
  };
  const shoeC = L.shoes || '#1d120a';
  const skirt = bot.type === 'skirt' || bot.type === 'longskirt' || top.type === 'dress';
  const legFill = skirt || bot.type === 'shorts' ? (L.tights || skin) : `url(#${id}b)`;
  for (const side of [-1, 1]) {
    const [a1, a2] = legAng(side);
    const lg = limb(side * 34, hipY, a1, 150, a2, 145, legW, legW - 6, legFill);
    s += lg.svg;
    const [fx, fy] = lg.end, fa = sit ? 0 : 0;
    s += `<g transform="translate(${fx} ${fy}) rotate(${fa})"><path d="M-24 -10 Q-30 22 6 24 L${side > 0 ? 44 : 38} 24 Q${side > 0 ? 50 : 44} 4 ${side > 0 ? 20 : 16} -6 Z" fill="${shoeC}" stroke="${OL}" stroke-width="6" transform="scale(${st.flip ? 1 : 1} 1)"/>${L.sneakers ? `<path d="M-24 18 L44 18" stroke="#fff" stroke-width="7"/>` : ''}<ellipse cx="2" cy="-2" rx="9" ry="4" fill="#fff" opacity=".35"/></g>`;
    if (L.socks && !sit) s += `<rect x="${fx - 18}" y="${fy - 34}" width="36" height="22" rx="6" fill="${L.socks}" stroke="${OL}" stroke-width="5"/>`;
  }
  if (bot.type === 'shorts') s += `<path d="M${-w + 8} -330 L${-w} -230 L-6 -230 L0 -300 L6 -230 L${w} -230 L${w - 8} -330Z" fill="url(#${id}b)" stroke="${OL}" stroke-width="7"/>`;
  if (skirt) { const len = bot.type === 'longskirt' || old ? 250 : 150, c = top.type === 'dress' ? `url(#${id}s)` : `url(#${id}b)`; s += `<path d="M${-w + 4} -360 Q${-w - 30} ${-330 + len * 0.6} ${-w - 34} ${-330 + len} Q0 ${-312 + len} ${w + 34} ${-330 + len} Q${w + 30} ${-330 + len * 0.6} ${w - 4} -360Z" fill="${c}" stroke="${OL}" stroke-width="7"/><path d="M-30 -300 Q-36 ${-330 + len * 0.7} -40 ${-330 + len - 10} M34 -300 Q40 ${-330 + len * 0.7} 44 ${-330 + len - 10}" stroke="${shade(top.type === 'dress' ? cloth : botC, -.3)}" stroke-width="5" fill="none"/>`; }
  // ---------- torso ----------
  const tY = -560, tB = -300 + (L.belly || 0) * 20;
  s += `<path d="M${-w} ${tY + 40} Q${-w - 18 - (L.belly || 0) * 30} ${tY + 150} ${-w + 6} ${tB} Q0 ${tB + 26 + (L.belly || 0) * 30} ${w - 6} ${tB} Q${w + 18 + (L.belly || 0) * 30} ${tY + 150} ${w} ${tY + 40} Q0 ${tY} ${-w} ${tY + 40}Z" fill="url(#${id}s)" stroke="${OL}" stroke-width="8"/>`;
  s += `<path d="M${-w + 20} ${tY + 70} Q${-w + 10} ${tY + 150} ${-w + 24} ${tB - 30}" stroke="${shade(cloth, .3)}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".6"/>`;
  const tt = top.type;
  if (tt === 'suit' || tt === 'uniform') {
    s += `<path d="M-34 ${tY + 24} L0 ${tY + 130} L34 ${tY + 24} Q0 ${tY + 14} -34 ${tY + 24}Z" fill="${top.color2 || '#fbf6ec'}" stroke="${OL}" stroke-width="6"/>`;
    if (top.tie) s += `<path d="M-12 ${tY + 42} L0 ${tY + 54} L12 ${tY + 42} L8 ${tY + 32} L-8 ${tY + 32}Z" fill="${top.tie}" stroke="${OL}" stroke-width="4"/><path d="M-9 ${tY + 52} L-15 ${tY + 120} L0 ${tY + 140} L15 ${tY + 120} L9 ${tY + 52}Z" fill="${top.tie}" stroke="${OL}" stroke-width="5"/>`;
    s += `<path d="M-34 ${tY + 24} L-62 ${tY + 100} L-30 ${tY + 108} L-10 ${tY + 130} L0 ${tY + 132} L-24 ${tY + 76}Z" fill="${shade(cloth, -.12)}" stroke="${OL}" stroke-width="6"/><path d="M34 ${tY + 24} L62 ${tY + 100} L30 ${tY + 108} L10 ${tY + 130} L0 ${tY + 132} L24 ${tY + 76}Z" fill="${shade(cloth, -.12)}" stroke="${OL}" stroke-width="6"/>`;
    s += `<circle cx="-6" cy="${tY + 170}" r="6" fill="${shade(cloth, -.4)}"/><circle cx="-6" cy="${tY + 202}" r="6" fill="${shade(cloth, -.4)}"/>`;
    if (tt === 'uniform') s += `<path d="M${-w + 14} ${tY + 70} l30 -6 M${w - 44} ${tY + 64} l30 6" stroke="#e8c040" stroke-width="10" stroke-linecap="round"/>`;
  } else if (tt === 'shirt' || tt === 'blouse') {
    s += `<path d="M-30 ${tY + 22} L-8 ${tY + 60} L-36 ${tY + 72}Z M30 ${tY + 22} L8 ${tY + 60} L36 ${tY + 72}Z" fill="${shade(cloth, .25)}" stroke="${OL}" stroke-width="5"/><path d="M0 ${tY + 40} L0 ${tB}" stroke="${shade(cloth, -.25)}" stroke-width="4"/>`;
    for (let i = 0; i < 4; i++) s += `<circle cx="8" cy="${tY + 80 + i * 46}" r="5" fill="#fff" stroke="${OL}" stroke-width="2"/>`;
    if (top.tie) s += `<path d="M-9 ${tY + 52} L-14 ${tY + 130} L0 ${tY + 148} L14 ${tY + 130} L9 ${tY + 52}Z" fill="${top.tie}" stroke="${OL}" stroke-width="5"/>`;
  } else if (tt === 'hoodie') {
    s += `<path d="M-60 ${tY + 30} Q0 ${tY - 30} 60 ${tY + 30} Q0 ${tY + 70} -60 ${tY + 30}Z" fill="${shade(cloth, -.15)}" stroke="${OL}" stroke-width="6"/><path d="M-18 ${tY + 50} L-22 ${tY + 120} M18 ${tY + 50} L22 ${tY + 120}" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M-50 ${tB - 70} L50 ${tB - 70} L40 ${tB - 20} L-40 ${tB - 20}Z" fill="${shade(cloth, -.1)}" stroke="${OL}" stroke-width="5"/>`;
  } else if (tt === 'sweater' || tt === 'cardigan') {
    s += `<path d="M-40 ${tY + 22} Q0 ${tY + 50} 40 ${tY + 22}" stroke="${shade(cloth, -.25)}" stroke-width="10" fill="none"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${-w + 18} ${tY + 90 + i * 36} Q0 ${tY + 100 + i * 36} ${w - 18} ${tY + 90 + i * 36}" stroke="${shade(cloth, -.12)}" stroke-width="4" fill="none"/>`;
    if (tt === 'cardigan') s += `<path d="M-20 ${tY + 30} L-14 ${tB + 10} L14 ${tB + 10} L20 ${tY + 30}Z" fill="${top.color2 || '#f2ead8'}" stroke="${OL}" stroke-width="5"/>` + [0, 1, 2].map(i => `<circle cx="-24" cy="${tY + 100 + i * 50}" r="6" fill="#6a4a2a"/>`).join('');
  } else if (tt === 'tshirt') {
    s += `<path d="M-34 ${tY + 22} Q0 ${tY + 56} 34 ${tY + 22}" stroke="${OL}" stroke-width="6" fill="${skin}"/>`;
    if (top.color2) s += `<path d="M${-w + 4} ${tY + 120} L${w - 4} ${tY + 120} L${w - 2} ${tY + 150} L${-w + 2} ${tY + 150}Z" fill="${top.color2}"/>`;
    if (top.print) s += `<text x="0" y="${tY + 200}" font-family="Arial Black,'Liberation Sans','DejaVu Sans',sans-serif" font-weight="900" font-size="44" text-anchor="middle" fill="${top.color2 || '#fff'}" stroke="${OL}" stroke-width="2">${top.print}</text>`;
  } else if (tt === 'dress') {
    s += `<path d="M-34 ${tY + 22} Q0 ${tY + 62} 34 ${tY + 22}" stroke="${OL}" stroke-width="6" fill="${skin}"/><path d="M${-w + 4} ${tB - 40} Q0 ${tB - 20} ${w - 4} ${tB - 40}" stroke="${top.color2 || shade(cloth, -.3)}" stroke-width="12" fill="none"/>`;
  }
  if (L.apron) s += `<path d="M-56 ${tY + 60} L56 ${tY + 60} L66 ${tB + 120} L-66 ${tB + 120}Z" fill="${L.apron}" stroke="${OL}" stroke-width="6"/>`;
  // ---------- arms ----------
  const P = POSES[pose] || POSES.idle;
  const anim = (base, k) => {
    let [a, b] = base;
    if (pose === 'talk' && k > 0) { a += S(t * 3.1) * 10; b += S(t * 4.3 + 1) * 22; }
    if (pose === 'explain') { a += S(t * 2.7 + k) * 12; b += S(t * 3.5 + k) * 18; }
    if (pose === 'wave' && k > 0) b += S(t * 10) * 30;
    if (pose === 'cheer') a += S(t * 7 + k) * 8;
    if (pose === 'cry') b += S(t * 9) * 4;
    if (walk != null) { a = S(walk + (k > 0 ? Math.PI : 0)) * 28; b = -24; }
    if (sit && pose === 'sit') { a = 28; b = -50; }
    return [a, b];
  };
  const sleeve = tt === 'tshirt' || tt === 'dress' ? skin : `url(#${id}s)`;
  const armW = fem ? 22 : 26;
  for (const k of [-1, 1]) {
    const [a1, a2] = anim(k < 0 ? P.L : P.Rr, k);
    const A1 = k * a1, A2 = k * a2;   // mirror: + outward on the right side (x>0)
    const sx = k * (w - 6), sy = tY + 56;
    const lm = limb(sx, sy, A1, 135, A2, 120, armW, armW - 6, sleeve);
    s += lm.svg;
    if (tt === 'tshirt' || tt === 'dress') s += `<path d="M${sx - 30} ${sy - 30} Q${sx + k * 40} ${sy - 30} ${sx + k * 36 + S(A1 * R) * 60} ${sy + Cc(A1 * R) * 60 + 10} L${sx - k * 20 + S(A1 * R) * 60} ${sy + Cc(A1 * R) * 60 + 20}Z" fill="url(#${id}s)" stroke="${OL}" stroke-width="6"/>`;
    else s += `<circle cx="${lm.end[0]}" cy="${lm.end[1]}" r="${armW - 4}" fill="${top.color2 && tt === 'suit' ? top.color2 : '#fbf6ec'}" stroke="${OL}" stroke-width="5"/>`;
    const holding = k > 0 ? st.holdR : st.holdL;
    s += handSvg(lm.end[0], lm.end[1] + 4, lm.ang, skin, L.nails, holding);
    if (L.watch && k < 0) { const [hx, hy] = lm.end; s += `<rect x="${hx - 16}" y="${hy - 20}" width="32" height="14" rx="5" fill="#2a2a2a"/>`; }
  }
  // ---------- neck + head ----------
  const hy = tY - 10 + (pose === 'sad' || pose === 'tired' || pose === 'cry' ? 18 : 0);
  s += `<path d="M-24 ${tY - 30} L-24 ${tY + 16} Q0 ${tY + 26} 24 ${tY + 16} L24 ${tY - 30}Z" fill="${shade(skin, -.12)}" stroke="${OL}" stroke-width="6"/>`;
  const tilt = (pose === 'sad' || pose === 'cry' ? 8 : 0) + (pose === 'think' ? -8 : 0) + (pose === 'shy' ? 12 : 0) + S(t * 1.3) * 2 + (st.tilt || 0);
  s += `<g transform="translate(0 ${hy - 100 * hs}) rotate(${tilt}) scale(${hs})">`;
  s += `<ellipse cx="-92" cy="0" rx="20" ry="28" fill="${skin}" stroke="${OL}" stroke-width="6"/><ellipse cx="92" cy="0" rx="20" ry="28" fill="${skin}" stroke="${OL}" stroke-width="6"/>`;
  if (L.earrings) s += `<circle cx="-94" cy="30" r="8" fill="#f2c040" stroke="${OL}" stroke-width="3"/><circle cx="94" cy="30" r="8" fill="#f2c040" stroke="${OL}" stroke-width="3"/>`;
  if (L.hat === 'headscarf') s += `<path d="M-120 20 Q-130 -150 0 -150 Q130 -150 120 20 Q110 120 60 140 L-60 140 Q-110 120 -120 20Z" fill="${L.hatColor || '#8a4a6a'}" stroke="${OL}" stroke-width="7"/>`;
  const faceShape = fem ? 'M-86 -20 Q-92 -110 0 -112 Q92 -110 86 -20 Q86 66 36 94 Q0 108 -36 94 Q-86 66 -86 -20Z' : 'M-90 -20 Q-96 -110 0 -112 Q96 -110 90 -20 Q92 70 40 96 Q0 112 -40 96 Q-92 70 -90 -20Z';
  s += `<path d="${faceShape}" fill="url(#${id}h)" stroke="${OL}" stroke-width="8"/>`;
  if (L.beard) s += `<path d="M-90 0 Q-88 90 -40 108 Q0 124 40 108 Q88 90 90 0 Q70 70 40 80 Q0 70 -40 80 Q-70 70 -90 0Z" fill="${L.beard}" stroke="${OL}" stroke-width="5" opacity="${L.stubble ? 0.4 : 1}"/>`;
  if (L.acne) for (let i = 0; i < Math.round(L.acne * 12); i++) { const a = i * 2.39, r = 50 + (i % 3) * 12; s += `<circle cx="${Math.cos(a) * r}" cy="${Math.sin(a) * r * 0.6 + 20}" r="${4 + (i % 2) * 2}" fill="#d0484a" opacity=".8"/>`; }
  s += `<ellipse cx="-56" cy="34" rx="18" ry="11" fill="#ff8a7a" opacity="${fem ? 0.55 : 0.35}"/><ellipse cx="56" cy="34" rx="18" ry="11" fill="#ff8a7a" opacity="${fem ? 0.55 : 0.35}"/>`;
  if (face === 'shy') s += `<ellipse cx="-56" cy="30" rx="26" ry="15" fill="#ff5a5a" opacity=".55"/><ellipse cx="56" cy="30" rx="26" ry="15" fill="#ff5a5a" opacity=".55"/>`;
  const hc = (L.hair && L.hair.color) || '#2a1a10', hst = (L.hair && L.hair.style) || (fem ? 'long' : 'short');
  if (L.hat !== 'headscarf' && hst !== 'none') s += (HAIR[hst] || HAIR.short)(hc, L.bow);
  if (old) s += `<path d="M-60 -40 Q-50 -46 -40 -40 M40 -40 Q50 -46 60 -40 M-70 50 Q-64 60 -70 70 M70 50 Q64 60 70 70" stroke="${shade(skin, -.3)}" stroke-width="4" fill="none"/>`;
  const blink = st.blink != null ? st.blink : ((t * 1000 + (look.seed || 0) * 777) % 3700) < 130;
  s += eyesSvg(face, blink, st.look, L.eyes || '#6b3f1e');
  if (fem && face !== 'happy' && face !== 'laugh' && !blink) s += `<path d="M-56 -36 l-10 -8 M-50 -40 l-6 -10 M56 -36 l10 -8 M50 -40 l6 -10" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
  s += browsSvg(face, L.browC || (old ? '#d0ccc4' : hc === '#d8d4cc' ? '#a8a49c' : OL));
  s += `<path d="M-4 0 Q-18 30 -8 38 Q4 44 16 36" fill="${shade(skin, -.06)}" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>`;
  if (L.moustache) s += `<path d="M-40 34 Q-20 18 0 30 Q20 18 40 34 Q24 44 0 38 Q-24 44 -40 34Z" fill="${L.moustache}" stroke="${OL}" stroke-width="4"/>`;
  s += mouthSvg(face, st.mouth || 0, L.lipstick);
  if (face === 'cry') { const d = (t * 1.6) % 1; s += `<path d="M-40 4 Q-46 ${30 + d * 60} -40 ${40 + d * 70} Q-34 ${30 + d * 60} -40 4Z" fill="#7ac8ff" stroke="${OL}" stroke-width="3"/><path d="M40 4 Q34 ${30 + ((d + .5) % 1) * 60} 40 ${40 + ((d + .5) % 1) * 70} Q46 ${30 + ((d + .5) % 1) * 60} 40 4Z" fill="#7ac8ff" stroke="${OL}" stroke-width="3"/>`; }
  if (face === 'scared' || face === 'shock') s += `<path d="M84 -70 Q92 -50 84 -36 Q76 -50 84 -70Z" fill="#9ad8ff" stroke="${OL}" stroke-width="3"/>`;
  if (face === 'angry') s += `<path d="M60 -110 l14 -14 m-6 22 l20 -6" stroke="#e03a3a" stroke-width="7" stroke-linecap="round"/>`;
  if (L.glasses) s += `<g fill="none" stroke="#1a1a1a" stroke-width="6"><circle cx="-34" cy="-18" r="30"/><circle cx="34" cy="-18" r="30"/><path d="M-4 -20 Q0 -26 4 -20"/></g>`;
  if (L.hat === 'cap') s += `<path d="M-96 -50 Q-90 -140 0 -140 Q90 -140 96 -50 Z" fill="${L.hatColor || '#c0392b'}" stroke="${OL}" stroke-width="7"/><path d="M20 -56 Q120 -66 150 -40 Q100 -30 20 -40Z" fill="${shade(L.hatColor || '#c0392b', -.15)}" stroke="${OL}" stroke-width="6"/>`;
  if (L.hat === 'flatcap') s += `<path d="M-98 -54 Q-96 -136 10 -136 Q110 -130 104 -54 Q40 -70 -98 -54Z" fill="${L.hatColor || '#5a5046'}" stroke="${OL}" stroke-width="7"/><path d="M-40 -60 Q40 -40 110 -50 L104 -40 Q20 -30 -40 -48Z" fill="${shade(L.hatColor || '#5a5046', -.2)}" stroke="${OL}" stroke-width="5"/>`;
  if (L.hat === 'pilot') s += `<path d="M-104 -60 Q-100 -150 0 -152 Q100 -150 104 -60 Z" fill="${L.hatColor || '#1a2340'}" stroke="${OL}" stroke-width="7"/><path d="M-100 -62 L100 -62 L108 -40 L-108 -40Z" fill="#111" stroke="${OL}" stroke-width="5"/><circle cx="0" cy="-96" r="14" fill="#e8c040" stroke="${OL}" stroke-width="4"/>`;
  if (L.hat === 'headscarf') s += `<path d="M-96 -30 Q-100 -132 0 -134 Q100 -132 96 -30 Q80 -100 0 -104 Q-80 -100 -96 -30Z" fill="${L.hatColor || '#8a4a6a'}" stroke="${OL}" stroke-width="6"/><path d="M-80 -90 Q0 -120 80 -90" stroke="${L.hatColor2 || '#f2d28a'}" stroke-width="8" fill="none"/>`;
  s += `<path d="M-60 -76 Q-30 -94 10 -92" stroke="#fff" stroke-width="7" opacity=".3" fill="none" stroke-linecap="round"/>`;
  s += `</g></g></g>`;
  return s;
}

// ---------------------------------------------------------------- PROPS
export const bill = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-48" y="-24" width="96" height="48" rx="6" fill="#6fcf6a" stroke="${OL}" stroke-width="5"/><rect x="-48" y="10" width="96" height="14" rx="4" fill="#4aa64a"/><rect x="-38" y="-15" width="76" height="30" rx="4" fill="none" stroke="#2f7a34" stroke-width="3"/><circle cx="0" cy="0" r="12" fill="#a8e6a0" stroke="#2f7a34" stroke-width="3"/><text x="0" y="8" font-family="Arial Black,'Liberation Sans','DejaVu Sans',sans-serif" font-weight="900" font-size="20" text-anchor="middle" fill="#2f7a34">$</text></g>`;
export const PROPS = {
  phone: (lit = true) => `<rect x="-22" y="-44" width="44" height="80" rx="9" fill="#222" stroke="${OL}" stroke-width="5"/><rect x="-16" y="-36" width="32" height="62" rx="4" fill="${lit ? '#8ad0ff' : '#111'}"/>`,
  teaGlass: () => `<path d="M-16 -46 Q-10 -26 -14 -6 L14 -6 Q10 -26 16 -46Z" fill="#c8401c" stroke="${OL}" stroke-width="4" opacity=".9"/><path d="M-18 -50 L18 -50" stroke="${OL}" stroke-width="4"/><ellipse cx="0" cy="-2" rx="30" ry="7" fill="#f4f0e8" stroke="${OL}" stroke-width="4"/><path d="M-10 -42 L-8 -14" stroke="#fff" stroke-width="4" opacity=".7"/>`,
  plateEgg: () => `<ellipse cx="0" cy="0" rx="70" ry="18" fill="#fff" stroke="${OL}" stroke-width="5"/><ellipse cx="0" cy="-4" rx="40" ry="10" fill="#fffef4"/><ellipse cx="4" cy="-7" rx="15" ry="7" fill="#f2b600" stroke="${OL}" stroke-width="3"/>`,
  book: (c = '#2e6ea8') => `<rect x="-60" y="-14" width="120" height="28" rx="4" fill="${c}" stroke="${OL}" stroke-width="5"/><rect x="-52" y="-8" width="106" height="16" fill="#fdf8ec"/>`,
  tv: (on = false, content = '') => `<rect x="-170" y="-110" width="340" height="210" rx="14" fill="#1d1d1d" stroke="${OL}" stroke-width="8"/><rect x="-156" y="-96" width="312" height="182" rx="6" fill="${on ? '#bfe6ff' : '#2a3038'}"/>${on ? content : '<path d="M-130 -80 L-60 -80" stroke="#556" stroke-width="10" stroke-linecap="round"/>'}<rect x="-50" y="100" width="100" height="14" fill="#333" stroke="${OL}" stroke-width="5"/>`,
  tavla: () => { let s = `<rect x="-170" y="-60" width="340" height="120" rx="10" fill="#8a4e22" stroke="${OL}" stroke-width="7"/><rect x="-156" y="-48" width="312" height="96" fill="#f2e2be"/><rect x="-6" y="-48" width="12" height="96" fill="#8a4e22"/>`; for (let i = 0; i < 12; i++) { const x = -146 + i * 24 + (i >= 6 ? 12 : 0); s += `<path d="M${x} -48 L${x + 10} -8 L${x + 20} -48Z" fill="${i % 2 ? '#b8352a' : '#2a2a2a'}"/><path d="M${x} 48 L${x + 10} 8 L${x + 20} 48Z" fill="${i % 2 ? '#2a2a2a' : '#b8352a'}"/>`; } for (let i = 0; i < 6; i++) s += `<circle cx="${-130 + i * 22}" cy="${i % 2 ? 30 : -30}" r="10" fill="${i % 2 ? '#fff' : '#3a1a10'}" stroke="${OL}" stroke-width="3"/>`; return s + `<rect x="40" y="-14" width="22" height="22" rx="4" fill="#fff" stroke="${OL}" stroke-width="4"/><circle cx="51" cy="-3" r="3" fill="#111"/><rect x="70" y="0" width="22" height="22" rx="4" fill="#fff" stroke="${OL}" stroke-width="4" transform="rotate(20 81 11)"/>`; },
  guitar: () => `<g><ellipse cx="0" cy="40" rx="80" ry="90" fill="#c0702a" stroke="${OL}" stroke-width="7"/><ellipse cx="0" cy="-50" rx="62" ry="64" fill="#c0702a" stroke="${OL}" stroke-width="7"/><circle cx="0" cy="0" r="22" fill="#3a1a08"/><rect x="-14" y="-260" width="28" height="210" fill="#6a3a14" stroke="${OL}" stroke-width="6"/><rect x="-22" y="-310" width="44" height="60" rx="8" fill="#5a2e10" stroke="${OL}" stroke-width="6"/></g>`,
  jar: (n = 30) => { let s = `<rect x="-60" y="-150" width="120" height="150" rx="20" fill="#d8f0ff" opacity=".55" stroke="${OL}" stroke-width="6"/>`; for (let i = 0; i < n; i++) s += `<ellipse cx="${-40 + (i * 37) % 80}" cy="${-14 - Math.floor(i / 5) * 12}" rx="13" ry="6" fill="${i % 3 ? '#e8c040' : '#c8c8c8'}" stroke="${OL}" stroke-width="2"/>`; return s + `<rect x="-64" y="-168" width="128" height="24" rx="6" fill="#b8862a" stroke="${OL}" stroke-width="6"/>`; },
  envelope: () => `<rect x="-80" y="-50" width="160" height="100" rx="6" fill="#fff6e0" stroke="${OL}" stroke-width="6"/><path d="M-80 -50 L0 10 L80 -50" fill="none" stroke="${OL}" stroke-width="6"/>`,
  box: (c = '#c89a5a') => `<path d="M-100 -60 L100 -60 L100 60 L-100 60Z" fill="${c}" stroke="${OL}" stroke-width="7"/><path d="M-100 -60 L-70 -100 L130 -100 L100 -60" fill="${shade(c, .15)}" stroke="${OL}" stroke-width="7"/><path d="M100 -60 L130 -100 L130 20 L100 60" fill="${shade(c, -.2)}" stroke="${OL}" stroke-width="7"/>`,
  money: () => bill(-40, 0, -10) + bill(30, -10, 8) + bill(0, -26, 2),
  sheep: () => `<g>${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${-60 + i * 22}" cy="${-60 + (i % 2) * 16}" r="40" fill="#f6f2ea" stroke="${OL}" stroke-width="5"/>`).join('')}<ellipse cx="96" cy="-70" rx="34" ry="28" fill="#3a3a3a" stroke="${OL}" stroke-width="5"/><circle cx="106" cy="-76" r="6" fill="#fff"/><rect x="-50" y="-30" width="14" height="40" fill="#3a3a3a"/><rect x="40" y="-30" width="14" height="40" fill="#3a3a3a"/></g>`,
  cat: () => `<g><ellipse cx="0" cy="-40" rx="70" ry="40" fill="#f2a04a" stroke="${OL}" stroke-width="6"/><circle cx="60" cy="-80" r="38" fill="#f2a04a" stroke="${OL}" stroke-width="6"/><path d="M36 -110 L44 -140 L60 -114 M70 -114 L86 -138 L90 -106" fill="#f2a04a" stroke="${OL}" stroke-width="6"/><circle cx="50" cy="-84" r="5" fill="#111"/><circle cx="74" cy="-84" r="5" fill="#111"/><path d="M-70 -50 Q-120 -90 -100 -130" stroke="${OL}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M-70 -50 Q-120 -90 -100 -130" stroke="#f2a04a" stroke-width="10" fill="none" stroke-linecap="round"/></g>`,
};
// ---- vehicles / big objects (drawn at given size, centred) ----
export function airplane({ x = 0, y = 0, rot = 0, s = 1, windows = 'round', livery = '#c8202e', smoke = 0, fire = 0, t = 0, broken = 0 } = {}) {
  let w = '';
  for (let i = 0; i < 12; i++) { const wx = -300 + i * 46; w += windows === 'round' ? `<ellipse cx="${wx}" cy="-24" rx="13" ry="17" fill="#2a4a6a" stroke="${OL}" stroke-width="4"/><ellipse cx="${wx - 4}" cy="-30" rx="4" ry="6" fill="#bfe6ff"/>` : `<rect x="${wx - 15}" y="-40" width="30" height="30" fill="#2a4a6a" stroke="${OL}" stroke-width="4"/><path d="M${wx - 15} -40 L${wx - 4} -40 L${wx - 15} -29Z" fill="#bfe6ff"/>`; }
  let sm = ''; if (smoke) for (let i = 0; i < 9; i++) { const k = ((t * 1.5 + i / 9) % 1); sm += `<circle cx="${-440 - k * 600}" cy="${-10 - k * 90 + S(i) * 30}" r="${30 + k * 90}" fill="#4a4a4a" opacity="${(1 - k) * 0.7 * smoke}"/>`; }
  let fl = ''; if (fire) fl = `<path d="M-200 -50 Q-230 ${-120 - S(t * 20) * 20} -170 -150 Q-170 -100 -140 -70 Q-120 -140 -90 -110 Q-90 -60 -110 -40Z" fill="#ff8a1a" stroke="${OL}" stroke-width="4" opacity="${fire}"/><path d="M-170 -60 Q-180 -110 -150 -120 Q-140 -80 -120 -60Z" fill="#ffe14a" opacity="${fire}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${sm}
   <path d="M-360 -40 L-470 -190 L-400 -190 L-300 -60Z" fill="${livery}" stroke="${OL}" stroke-width="8"/>
   <path d="M-380 0 L-470 20 L-450 40 L-360 30Z" fill="#e8eaee" stroke="${OL}" stroke-width="7"/>
   <path d="M-420 -30 Q-420 -90 -300 -96 L300 -96 Q440 -96 470 -10 Q440 60 300 64 L-300 64 Q-420 60 -420 -30Z" fill="#f6f8fa" stroke="${OL}" stroke-width="9"/>
   <path d="M-410 10 L460 10 Q450 40 300 54 L-300 54 Q-400 50 -410 10Z" fill="${livery}" opacity=".95"/>
   <path d="M380 -60 Q430 -56 450 -24 L400 -24 Q392 -50 380 -60Z" fill="#2a4a6a" stroke="${OL}" stroke-width="5"/>
   ${w}${broken ? `<path d="M-40 -96 L-20 -40 L-50 0 L-10 64" stroke="${OL}" stroke-width="9" fill="none"/><path d="M-40 -96 L-20 -40 L-50 0 L-10 64" stroke="#fff" stroke-width="3" fill="none"/>` : ''}
   <path d="M-60 20 L-180 230 L-100 230 L80 30Z" fill="#dfe3e8" stroke="${OL}" stroke-width="8"/>
   <rect x="-130" y="110" width="110" height="46" rx="20" fill="#b8bec6" stroke="${OL}" stroke-width="7"/>${fl}
   <path d="M-300 -86 L300 -86" stroke="#fff" stroke-width="6" opacity=".7"/></g>`;
}
export function cloud(x, y, s = 1, o = 1) { return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-120 30 Q-150 -10 -100 -26 Q-90 -80 -30 -66 Q0 -110 50 -70 Q110 -84 110 -24 Q160 -10 130 30Z" fill="#fff" stroke="#c8dcf0" stroke-width="6"/></g>`; }
export function car({ x = 0, y = 0, s = 1, color = '#d64541', t = 0, moving = 0 } = {}) {
  const sp = t * 12 * moving;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-220 -40 L-200 -110 Q-190 -130 -160 -132 L-60 -190 Q-40 -200 40 -200 L120 -196 Q150 -192 180 -130 L230 -120 Q250 -110 250 -60 L250 -30 L-220 -30Z" fill="${color}" stroke="${OL}" stroke-width="8"/><path d="M-130 -134 L-50 -180 L20 -182 L20 -134Z M40 -182 L110 -180 L150 -134 L40 -134Z" fill="#bfe6ff" stroke="${OL}" stroke-width="6"/>${[-140, 160].map(cx => `<g transform="translate(${cx} -20) rotate(${sp * 57})"><circle r="46" fill="#222" stroke="${OL}" stroke-width="7"/><circle r="22" fill="#bbb"/><path d="M-22 0 L22 0 M0 -22 L0 22" stroke="#666" stroke-width="5"/></g>`).join('')}<circle cx="236" cy="-80" r="12" fill="#fff6a0" stroke="${OL}" stroke-width="4"/></g>`;
}
export function tiger({ x = 0, y = 0, s = 1, t = 0, pounce = 0, flip = false } = {}) {
  const leap = Math.sin(clamp(pounce) * Math.PI) * -220;
  const o = '#f08a24', k = '#1e1208';
  let stripes = ''; for (let i = 0; i < 6; i++) stripes += `<path d="M${-120 + i * 42} -130 Q${-110 + i * 42} -90 ${-126 + i * 42} -60" stroke="${k}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x + pounce * 240 * (flip ? -1 : 1)} ${y + leap}) scale(${(flip ? -1 : 1) * s} ${s}) rotate(${-pounce * 18})">
   <path d="M-170 -110 Q-260 -170 -230 -240" stroke="${OL}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M-170 -110 Q-260 -170 -230 -240" stroke="${o}" stroke-width="16" fill="none" stroke-linecap="round"/>
   <ellipse cx="0" cy="-100" rx="180" ry="80" fill="${o}" stroke="${OL}" stroke-width="8"/>${stripes}<ellipse cx="0" cy="-70" rx="120" ry="34" fill="#fff2dc"/>
   ${[-120, -60, 70, 130].map((lx, i) => `<path d="M${lx} -60 L${lx + Math.sin(t * 8 + i) * 20 * (1 - pounce) - pounce * 40} 0" stroke="${OL}" stroke-width="40" stroke-linecap="round"/><path d="M${lx} -60 L${lx + Math.sin(t * 8 + i) * 20 * (1 - pounce) - pounce * 40} 0" stroke="${o}" stroke-width="30" stroke-linecap="round"/>`).join('')}
   <g transform="translate(180 -150)"><circle r="82" fill="${o}" stroke="${OL}" stroke-width="8"/><path d="M-60 -60 L-50 -96 L-20 -72 M60 -60 L50 -96 L20 -72" fill="${o}" stroke="${OL}" stroke-width="7"/>
   <ellipse cx="30" cy="20" rx="56" ry="40" fill="#fff2dc" stroke="${OL}" stroke-width="5"/><path d="M-30 -40 Q-20 -60 0 -50 M40 -40 Q50 -60 70 -50" stroke="${k}" stroke-width="8" fill="none"/>
   <ellipse cx="-10" cy="-18" rx="14" ry="12" fill="#ffe14a" stroke="${OL}" stroke-width="4"/><ellipse cx="46" cy="-18" rx="14" ry="12" fill="#ffe14a" stroke="${OL}" stroke-width="4"/><ellipse cx="-8" cy="-18" rx="4" ry="9" fill="${k}"/><ellipse cx="48" cy="-18" rx="4" ry="9" fill="${k}"/>
   <path d="M20 4 L40 4 L30 16Z" fill="${k}"/><path d="M0 ${30 + pounce * 30} Q30 ${40 + pounce * 60} 60 ${30 + pounce * 30}" fill="${pounce > 0.2 ? '#5a1010' : 'none'}" stroke="${OL}" stroke-width="6"/>${pounce > 0.2 ? '<path d="M10 34 L16 50 L22 36 M38 36 L44 50 L50 34" fill="#fff" stroke="#2a1608" stroke-width="3"/>' : ''}</g></g>`;
}

// ---------------------------------------------------------------- BACKGROUNDS (each returns svg for the full 1080x1920 frame)
const woodFloor = (y, c1 = '#c47a3a', c2 = '#e0995a') => { let s = `<defs><linearGradient id="fl${y}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect y="${y}" width="${W}" height="${H - y}" fill="url(#fl${y})"/><g stroke="${shade(c1, -.4)}" stroke-width="5" opacity=".6">`; for (let i = 0; i < 14; i++) s += `<line x1="0" y1="${y + 56 + i * 56}" x2="${W}" y2="${y + 56 + i * 56}"/>`; for (let i = 0; i < 26; i++) s += `<line x1="${(i * 173) % W}" y1="${y + (i % 14) * 56}" x2="${(i * 173) % W}" y2="${y + 56 + (i % 14) * 56}"/>`; return s + `</g><line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${OL}" stroke-width="8"/>`; };
function wallBase(c1, c2) { return `<defs><linearGradient id="wl${c1.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#wl${c1.slice(1)})"/><g opacity=".14" stroke="${shade(c1, -.4)}" stroke-width="18">${Array.from({ length: 12 }, (_, i) => `<line x1="${i * 95}" y1="70" x2="${i * 95}" y2="1060"/>`).join('')}</g><rect y="0" width="${W}" height="74" fill="${shade(c1, -.25)}" stroke="${OL}" stroke-width="6"/>`; }
export function clock(x, y, t = 0, r = 80) { const a = t * 6, b = t * 0.5; return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6e0" stroke="${OL}" stroke-width="10"/><circle cx="${x}" cy="${y}" r="${r * .8}" fill="none" stroke="#d8a060" stroke-width="5"/><g stroke="${OL}" stroke-width="7" stroke-linecap="round"><line x1="${x}" y1="${y}" x2="${x + S(a * R) * r * .62}" y2="${y - Cc(a * R) * r * .62}"/><line x1="${x}" y1="${y}" x2="${x + S((b + 120) * R) * r * .45}" y2="${y - Cc((b + 120) * R) * r * .45}"/></g><circle cx="${x}" cy="${y}" r="8" fill="${OL}"/>`; }
function lamp(x, on = true) { return `<line x1="${x}" y1="74" x2="${x}" y2="150" stroke="${OL}" stroke-width="7"/><path d="M${x - 90} 218 Q${x} 108 ${x + 90} 218 Z" fill="#3a7a52" stroke="${OL}" stroke-width="8"/><ellipse cx="${x}" cy="222" rx="44" ry="15" fill="#fff8c8" stroke="${OL}" stroke-width="5"/>${on ? `<path d="M${x - 44} 228 L${x - 240} 1100 L${x + 240} 1100 L${x + 44} 228Z" fill="#fff4b0" opacity=".14"/>` : ''}`; }
function windowCurt(x, y, w = 300, h = 380, sky = '#ffe9b0', curt = '#c8402e', night = false) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${night ? '#1e2a50' : sky}" stroke="${OL}" stroke-width="8"/>${night ? `<circle cx="${x + w * .7}" cy="${y + 80}" r="36" fill="#fff6c0"/>` : `<circle cx="${x + w * .75}" cy="${y + 80}" r="40" fill="#fff6d0"/><path d="M${x + 10} ${y + h - 40} Q${x + 70} ${y + h - 120} ${x + 150} ${y + h - 80} Q${x + 220} ${y + h - 140} ${x + w - 10} ${y + h - 70} L${x + w - 10} ${y + h - 10} L${x + 10} ${y + h - 10}Z" fill="#9ad07a"/>`}<line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="${OL}" stroke-width="8"/><line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="${OL}" stroke-width="8"/><rect x="${x - 35}" y="${y - 32}" width="${w + 70}" height="24" rx="12" fill="#7a3e16" stroke="${OL}" stroke-width="6"/><path d="M${x - 30} ${y - 12} Q${x + 50} ${y} ${x + 56} ${y + h * .45} Q${x + 44} ${y + h * .9} ${x - 4} ${y + h + 60} L${x - 54} ${y + h + 60} Q${x - 44} ${y + h * .5} ${x - 30} ${y - 12}Z" fill="${curt}" stroke="${OL}" stroke-width="7"/><path d="M${x + w + 30} ${y - 12} Q${x + w - 50} ${y} ${x + w - 56} ${y + h * .45} Q${x + w - 44} ${y + h * .9} ${x + w + 4} ${y + h + 60} L${x + w + 54} ${y + h + 60} Q${x + w + 44} ${y + h * .5} ${x + w + 30} ${y - 12}Z" fill="${curt}" stroke="${OL}" stroke-width="7"/>`; }
function door(x, y = 370, c = '#8a4a1e') { return `<rect x="${x}" y="${y}" width="255" height="${1060 - y + 20}" rx="6" fill="${c}" stroke="${OL}" stroke-width="8"/><rect x="${x + 28}" y="${y + 28}" width="200" height="${1060 - y - 8}" fill="${shade(c, -.2)}" stroke="${OL}" stroke-width="5"/><rect x="${x + 50}" y="${y + 60}" width="156" height="250" rx="8" fill="${shade(c, -.1)}" stroke="${OL}" stroke-width="5"/><circle cx="${x + 200}" cy="${y + 390}" r="13" fill="#f2c040" stroke="${OL}" stroke-width="4"/>`; }
export function sofa(x, y, c = '#8a8f98', s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-300" y="-260" width="600" height="190" rx="50" fill="${shade(c, -.08)}" stroke="${OL}" stroke-width="8"/><rect x="-320" y="-110" width="640" height="110" rx="40" fill="${c}" stroke="${OL}" stroke-width="8"/><rect x="-360" y="-200" width="90" height="200" rx="40" fill="${c}" stroke="${OL}" stroke-width="8"/><rect x="270" y="-200" width="90" height="200" rx="40" fill="${c}" stroke="${OL}" stroke-width="8"/><rect x="-200" y="-240" width="130" height="110" rx="30" fill="#f2a900" stroke="${OL}" stroke-width="6" transform="rotate(-8 -135 -185)"/><rect x="80" y="-240" width="130" height="110" rx="30" fill="#e05a7a" stroke="${OL}" stroke-width="6" transform="rotate(8 145 -185)"/><rect x="-300" y="0" width="30" height="40" fill="#4a2a10"/><rect x="270" y="0" width="30" height="40" fill="#4a2a10"/></g>`; }
export function table(x, y, w = 600, c = '#b8702e', items = '') { return `<g transform="translate(${x} ${y})"><path d="M${-w / 2 + 40} 90 L${-w / 2 + 50} 330 L${-w / 2 + 86} 330 L${-w / 2 + 90} 90Z M${w / 2 - 90} 90 L${w / 2 - 86} 330 L${w / 2 - 50} 330 L${w / 2 - 40} 90Z" fill="${shade(c, -.35)}" stroke="${OL}" stroke-width="7"/><path d="M${-w / 2} 0 L${w / 2} 0 L${w / 2 + 30} 84 L${-w / 2 - 30} 84Z" fill="${c}" stroke="${OL}" stroke-width="8"/><rect x="${-w / 2 - 30}" y="82" width="${w + 60}" height="30" rx="6" fill="${shade(c, -.3)}" stroke="${OL}" stroke-width="7"/>${items}</g>`; }
export const BG = {
  // warm living room (Namiq's reference look)
  home(t = 0, o = {}) { const c = o.wall || ['#f6b866', '#ffd890']; return wallBase(c[0], c[1]) + door(40) + windowCurt(650, 300, 300, 380, '#ffe9b0', o.curtain || '#c8402e', o.night) + clock(470, 300, t) + `<rect x="-10" y="1055" width="1100" height="180" fill="${shade(c[0], -.1)}" stroke="${OL}" stroke-width="7"/>` + lamp(540) + woodFloor(1232) + `<ellipse cx="540" cy="1575" rx="525" ry="165" fill="#9a2e1e" stroke="${OL}" stroke-width="8"/><ellipse cx="540" cy="1575" rx="450" ry="125" fill="none" stroke="#f0b850" stroke-width="8"/>`; },
  living(t = 0, o = {}) { return BG.home(t, o) + sofa(560, 1260, o.sofa || '#5a7a9a', 1) + `<g transform="translate(900 1060)">${PROPS.tv(o.tvOn, o.tvContent || '')}</g>`; },
  kitchen(t = 0, o = {}) { return wallBase('#fde7c4', '#fff4dc') + `<g><rect x="0" y="760" width="1080" height="300" fill="#ffffff" stroke="${OL}" stroke-width="8"/>${[0, 1, 2, 3].map(i => `<rect x="${20 + i * 265}" y="790" width="240" height="240" rx="10" fill="#f4f4f4" stroke="${OL}" stroke-width="5"/><circle cx="${230 + i * 265}" cy="910" r="8" fill="#888"/>`).join('')}<rect x="0" y="740" width="1080" height="30" fill="#7a7a7a" stroke="${OL}" stroke-width="6"/><rect x="80" y="180" width="380" height="280" rx="10" fill="#fff" stroke="${OL}" stroke-width="8"/><rect x="600" y="180" width="380" height="280" rx="10" fill="#fff" stroke="${OL}" stroke-width="8"/><rect x="420" y="640" width="200" height="100" fill="#222" stroke="${OL}" stroke-width="6"/><ellipse cx="520" cy="630" rx="80" ry="22" fill="#3a3a3a" stroke="${OL}" stroke-width="6"/></g>` + windowCurt(470, 230, 140, 190, '#ffe9b0', '#e8a040') + clock(900, 560, t, 60) + `<rect y="1060" width="1080" height="180" fill="#f2d8b0" stroke="${OL}" stroke-width="7"/>` + woodFloor(1232, '#d8a870', '#f0c890'); },
  school(t = 0, o = {}) { return wallBase('#f6e6c0', '#fff2d8') + `<rect x="140" y="260" width="800" height="440" rx="10" fill="#6a4a2a" stroke="${OL}" stroke-width="9"/><rect x="164" y="284" width="752" height="392" fill="#2d6a46"/><text x="540" y="420" font-family="Comic Sans MS,Arial" font-size="64" text-anchor="middle" fill="#f4f4ec">${o.board || ''}</text><text x="540" y="520" font-family="Comic Sans MS,Arial" font-size="54" text-anchor="middle" fill="#f4f4ec">${o.board2 || ''}</text><rect x="140" y="700" width="800" height="22" fill="#8a5a2a" stroke="${OL}" stroke-width="6"/><rect x="820" y="120" width="140" height="92" fill="#e30a17" stroke="${OL}" stroke-width="6"/><circle cx="870" cy="166" r="28" fill="#fff"/><circle cx="880" cy="166" r="23" fill="#e30a17"/><path d="M912 156 l8 22 -18 -14 h22 l-18 14z" fill="#fff"/>` + clock(240, 160, t, 60) + `<rect y="1060" width="1080" height="180" fill="#e8c898" stroke="${OL}" stroke-width="7"/>` + woodFloor(1232, '#b8844a', '#d8a468'); },
  classroom(t = 0, o = {}) { return BG.school(t, o) + [180, 540, 900].map(x => `<g transform="translate(${x} 1420)"><rect x="-150" y="0" width="300" height="34" fill="#c8884a" stroke="${OL}" stroke-width="7"/><rect x="-130" y="34" width="20" height="200" fill="#6a3a14"/><rect x="110" y="34" width="20" height="200" fill="#6a3a14"/>${PROPS.book(['#2e6ea8', '#c0392b', '#27ae60'][Math.round(x) % 3])}</g>`).join(''); },
  street(t = 0, o = {}) { let s = `<defs><linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ec0f4"/><stop offset="1" stop-color="#d8f0ff"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky1)"/>` + cloud(200 + (t * 10) % 1200 - 200, 200, 1) + cloud(800 - (t * 6) % 1200 + 200, 330, .8); const cols = ['#e8b87a', '#d98a6a', '#f2e2c4', '#a8c0d8', '#e0d0a0', '#c9a2a2']; for (let i = 0; i < 5; i++) { const x = -60 + i * 260, h = 600 + (i % 3) * 180; s += `<rect x="${x}" y="${1200 - h}" width="240" height="${h}" fill="${cols[i]}" stroke="${OL}" stroke-width="8"/><rect x="${x - 10}" y="${1200 - h - 20}" width="260" height="30" fill="${shade(cols[i], -.3)}" stroke="${OL}" stroke-width="6"/>`; for (let r = 0; r < Math.floor(h / 160); r++) for (let c = 0; c < 2; c++) s += `<rect x="${x + 36 + c * 100}" y="${1200 - h + 50 + r * 160}" width="66" height="90" fill="#9ad0f4" stroke="${OL}" stroke-width="5"/>`; } s += `<rect x="440" y="960" width="150" height="240" fill="#7a3e16" stroke="${OL}" stroke-width="7"/><rect y="1200" width="${W}" height="140" fill="#cfc6b8" stroke="${OL}" stroke-width="7"/><rect y="1340" width="${W}" height="580" fill="#5a5d64" stroke="${OL}" stroke-width="7"/>`; for (let i = 0; i < 6; i++) s += `<rect x="${i * 220 - 40}" y="1600" width="130" height="22" fill="#f4f4f4"/>`; for (const x of [120, 960]) s += `<rect x="${x - 10}" y="900" width="20" height="300" fill="#6a3a14" stroke="${OL}" stroke-width="5"/><circle cx="${x}" cy="880" r="90" fill="#4a9a4a" stroke="${OL}" stroke-width="7"/><circle cx="${x - 40}" cy="850" r="40" fill="#6ab86a"/>`; return s; },
  park(t = 0) { let s = `<defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ec0f4"/><stop offset="1" stop-color="#e0f4ff"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky2)"/>` + cloud(260 + (t * 8) % 900, 260, 1.1) + cloud(820, 400, .8) + `<path d="M0 1000 Q300 880 600 980 Q850 1060 1080 960 L1080 1920 L0 1920Z" fill="#8ac862" stroke="${OL}" stroke-width="7"/><path d="M0 1150 Q500 1080 1080 1180 L1080 1920 L0 1920Z" fill="#6fb04a" stroke="${OL}" stroke-width="7"/><path d="M420 1920 Q500 1400 560 1150 L640 1150 Q660 1400 780 1920Z" fill="#e8d4a0" stroke="${OL}" stroke-width="6"/>`; for (const [x, y, k] of [[150, 1100, 1.2], [930, 1080, 1.1], [300, 960, .7], [780, 950, .7]]) s += `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-18" y="-160" width="36" height="200" fill="#7a4a1e" stroke="${OL}" stroke-width="6"/><circle cx="0" cy="-230" r="120" fill="#3f9a42" stroke="${OL}" stroke-width="7"/><circle cx="-50" cy="-260" r="50" fill="#5ab85a"/></g>`; return s; },
  sky(t = 0, o = {}) { let s = `<defs><linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.night ? '#1a2350' : '#3ea0f0'}"/><stop offset="1" stop-color="${o.night ? '#4a5a90' : '#c8ecff'}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky3)"/>`; const sp = o.speed ?? 160; for (let i = 0; i < 10; i++) { const x = ((i * 280 - t * sp * (0.6 + (i % 3) * 0.3)) % 1700 + 1700) % 1700 - 300; s += cloud(x, 150 + i * 170, 0.8 + (i % 3) * 0.5, 0.95); } if (o.sea) s += `<rect y="1500" width="${W}" height="420" fill="#2a7ac0"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${-100 + ((i * 260 - t * 40) % 1300)} ${1560 + i * 70} q40 -20 80 0" stroke="#bfe6ff" stroke-width="6" fill="none"/>`).join('')}`; return s; },
  sea(t = 0) { let s = `<defs><linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ac8f4"/><stop offset="1" stop-color="#e8f6ff"/></linearGradient></defs><rect width="${W}" height="1000" fill="url(#sky4)"/><circle cx="820" cy="300" r="90" fill="#fff4b0"/><rect y="1000" width="${W}" height="920" fill="#2a8ad0" stroke="${OL}" stroke-width="7"/>`; for (let i = 0; i < 14; i++) s += `<path d="M${(i * 173 + t * 30) % 1200 - 60} ${1060 + (i % 7) * 120} q40 -24 80 0 q40 24 80 0" stroke="#bfe6ff" stroke-width="7" fill="none"/>`; return s; },
  field(t = 0) { return BG.park(t); },
  cabin(t = 0) { let s = `<rect width="${W}" height="${H}" fill="#e8ecf0"/><path d="M0 0 Q540 260 1080 0 L1080 260 Q540 420 0 260Z" fill="#f8fafc" stroke="${OL}" stroke-width="8"/>`; for (let r = 0; r < 4; r++) { const y = 700 + r * 300, sc = 0.6 + r * 0.25; for (const sx of [-1, 1]) { const x = 540 + sx * (180 + r * 90); s += `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-90" y="-200" width="180" height="230" rx="40" fill="#2a4a8a" stroke="${OL}" stroke-width="8"/><rect x="-70" y="-190" width="140" height="50" rx="16" fill="#fff" stroke="${OL}" stroke-width="5"/><rect x="-100" y="20" width="200" height="70" rx="20" fill="#1e3a70" stroke="${OL}" stroke-width="7"/></g>`; } } for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) s += `<ellipse cx="${540 + sx * (430 - i * 10)}" cy="${420 + i * 180}" rx="${36 - i * 4}" ry="${50 - i * 5}" fill="#9ad8ff" stroke="${OL}" stroke-width="6"/>`; return s + `<path d="M440 1920 L500 600 L580 600 L640 1920Z" fill="#7a8aa0" stroke="${OL}" stroke-width="6"/>`; },
  wreck(t = 0) { return BG.park(t) + `<g transform="translate(560 1260) rotate(-8)"><path d="M-320 -40 Q-330 -130 -220 -140 L120 -150 L160 -40 L60 20 L-220 30Z" fill="#dde2e8" stroke="${OL}" stroke-width="9"/><path d="M120 -150 L180 -110 L150 -60 L200 -20 L160 -40" fill="none" stroke="${OL}" stroke-width="8"/>${[-250, -190, -130, -70, -10].map(x => `<ellipse cx="${x}" cy="-90" rx="16" ry="20" fill="#2a4a6a" stroke="${OL}" stroke-width="4"/>`).join('')}<path d="M-330 -20 L-420 -150 L-360 -150 L-280 -60Z" fill="#c8202e" stroke="${OL}" stroke-width="7"/></g>` + [0, 1, 2, 3, 4, 5].map(i => { const k = (t * 0.4 + i / 6) % 1; return `<circle cx="${640 + S(i) * 60 + k * 120}" cy="${1100 - k * 700}" r="${50 + k * 110}" fill="#5a5a5a" opacity="${(1 - k) * 0.55}"/>`; }).join('') + [[300, 1500, 20], [820, 1560, -30], [420, 1700, 60]].map(([x, y, r]) => `<path d="M${x} ${y} l60 -10 l20 30 l-70 14z" fill="#c8ccd2" stroke="${OL}" stroke-width="6" transform="rotate(${r} ${x} ${y})"/>`).join(''); },
  map(t = 0, o = {}) { // stylised map for "/map-route"-style moments: route draws from A to B
    let s = `<rect width="${W}" height="${H}" fill="#9ad0f4"/><path d="M80 300 Q300 200 520 320 Q760 260 980 380 L1000 1500 Q760 1620 520 1520 Q300 1640 100 1500Z" fill="#f2e6c4" stroke="${OL}" stroke-width="8"/><path d="M200 500 Q300 700 260 900 M700 420 Q640 700 760 1000" stroke="#c8b890" stroke-width="10" fill="none"/>`;
    const [a, b] = [o.from || [260, 1300], o.to || [820, 520]], k = clamp(o.progress ?? t / 3), mx = (a[0] + b[0]) / 2 - 220, my = (a[1] + b[1]) / 2;
    s += `<path d="M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}" stroke="#d43a3a" stroke-width="14" stroke-dasharray="${1600 * k} 2000" fill="none" stroke-linecap="round"/>`;
    for (const [p, n] of [[a, o.fromName || ''], [b, o.toName || '']]) s += `<g transform="translate(${p[0]} ${p[1]})"><path d="M0 0 Q-34 -50 -34 -80 A34 34 0 1 1 34 -80 Q34 -50 0 0Z" fill="#e03a3a" stroke="${OL}" stroke-width="6"/><circle cx="0" cy="-82" r="12" fill="#fff"/><rect x="-120" y="10" width="240" height="56" rx="14" fill="#fff" stroke="${OL}" stroke-width="5"/><text x="0" y="50" font-family="Arial Black,'Liberation Sans','DejaVu Sans',sans-serif" font-size="32" text-anchor="middle" fill="${OL}">${n}</text></g>`;
    const px = (1 - k) ** 2 * a[0] + 2 * (1 - k) * k * mx + k * k * b[0], py = (1 - k) ** 2 * a[1] + 2 * (1 - k) * k * my + k * k * b[1];
    if (o.plane) s += airplane({ x: px, y: py, s: 0.22, rot: -40 });
    return s;
  },
  blank(t = 0, o = {}) { return `<rect width="${W}" height="${H}" fill="${o.color || '#fff4dc'}"/>`; },
};

// ---------------------------------------------------------------- overlays
export function graphOverlay(t, o = {}) { // "/graph"-style: a line draws itself while a number counts up
  const k = easeOut(clamp(t / (o.dur || 2.5))), pts = o.points || [0.05, 0.12, 0.1, 0.3, 0.28, 0.55, 0.62, 1];
  const x0 = 140, x1 = 940, y0 = 1260, y1 = 700, n = pts.length;
  let d = ''; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1), y = y0 - (y0 - y1) * pts[i]; d += (i ? ' L' : 'M') + x + ' ' + y; }
  const val = Math.round((o.from || 0) + ((o.to || 100) - (o.from || 0)) * k);
  return `<rect x="90" y="560" width="900" height="760" rx="40" fill="#fffdf4" stroke="${OL}" stroke-width="8"/><path d="${d}" stroke="${o.color || '#2f9a3a'}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${2000 * k} 3000"/><text x="540" y="680" font-family="Arial Black,'Liberation Sans','DejaVu Sans',sans-serif" font-weight="900" font-size="96" text-anchor="middle" fill="${OL}">${(o.prefix || '') + val.toLocaleString('tr-TR') + (o.suffix || '')}</text><text x="540" y="1290" font-family="Arial Black,'Liberation Sans','DejaVu Sans',sans-serif" font-size="38" text-anchor="middle" fill="#7a5a3a">${o.label || ''}</text>`;
}
export function cardOverlay(t, card) { // fact card that pops in (tag / big / sub)
  const k = easeOut(clamp(t / 0.35)), s = 0.6 + 0.4 * k;
  return `<g transform="translate(540 330) scale(${s})" opacity="${k}"><rect x="-420" y="-140" width="840" height="${card.sub ? 290 : 220}" rx="36" fill="#fffdf2" stroke="${OL}" stroke-width="9"/><rect x="-420" y="-140" width="840" height="64" rx="30" fill="#f2b700" stroke="${OL}" stroke-width="9"/><text x="0" y="-94" font-family="Arial Black,'Liberation Sans','DejaVu Sans',sans-serif" font-weight="900" font-size="38" text-anchor="middle" fill="${OL}">${card.tag || ''}</text><text x="0" y="20" font-family="Arial Black,'Liberation Sans','DejaVu Sans',sans-serif" font-weight="900" font-size="${(card.big || '').length > 12 ? 70 : 96}" text-anchor="middle" fill="#d43a3a" stroke="${OL}" stroke-width="3">${card.big || ''}</text>${card.sub ? `<text x="0" y="110" font-family="Arial,Arial" font-weight="700" font-size="42" text-anchor="middle" fill="${OL}">${card.sub}</text>` : ''}</g>`;
}
export function sparkle(x, y, t, s = 1) { const k = (S(t * 6 + x) + 1) / 2; return `<g transform="translate(${x} ${y}) scale(${s * (0.6 + k * 0.6)}) rotate(${t * 60})"><path d="M0 -22 L6 -6 L22 0 L6 6 L0 22 L-6 6 L-22 0 L-6 -6Z" fill="#fff8c0" stroke="${OL}" stroke-width="3"/></g>`; }
export function speedLines(t, cx = 540, cy = 960, o = 0.6) { let s = ''; for (let i = 0; i < 26; i++) { const a = i * 13.8 * R + t, r0 = 520 + (i % 3) * 60; s += `<path d="M${cx + Math.cos(a) * r0} ${cy + Math.sin(a) * r0} L${cx + Math.cos(a) * 1400} ${cy + Math.sin(a) * 1400}" stroke="#fff" stroke-width="${6 + (i % 3) * 4}" opacity="${o}"/>`; } return s; }
export function impact(t, x, y) { const k = clamp(t / 0.4); return `<g transform="translate(${x} ${y}) scale(${0.3 + k * 1.4})" opacity="${1 - k}"><path d="M0 -120 L30 -40 L120 -60 L50 10 L110 90 L20 50 L0 130 L-20 50 L-110 90 L-50 10 L-120 -60 L-30 -40Z" fill="#ffe14a" stroke="${OL}" stroke-width="8"/></g>`; }

// ================================================================ MAPS, STRUCTURES, FOOD (Namiq 29 Nov learning videos)
let TR = null, WORLD = null;
export async function loadMaps(base = '/mult/data/') { try { TR = await (await fetch(base + 'turkey.json')).json(); WORLD = await (await fetch(base + 'world.json')).json(); } catch (e) { console.error('maps', e.message); } }
// Turkey map with 81 provinces; o.city = province name to highlight ("İstanbul"), o.label, o.pin, o.t for pulse
BG.turkey = function (t = 0, o = {}) {
  let s = `<rect width="${W}" height="${H}" fill="#8fd0f4"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${-60 + ((i * 220 + t * 20) % 1200)} ${1000 + i * 120} q40 -20 80 0" stroke="#c8ecff" stroke-width="6" fill="none"/>`).join('')}<g transform="translate(0 ${o.y ?? 560})">`;
  if (!TR) return s + '</g>';
  for (const [n, p] of Object.entries(TR.provinces)) { const hi = o.city === n; s += `<path d="${p.d}" fill="${hi ? '#ff6a3a' : '#f6e2b0'}" stroke="${hi ? OL : '#c89a5a'}" stroke-width="${hi ? 4 : 1.6}"/>`; }
  s += `<path d="${Object.values(TR.provinces).map(p => p.d).join(' ')}" fill="none" stroke="${OL}" stroke-width="0"/>`;
  if (o.city && TR.provinces[o.city]) { const [x, y] = TR.provinces[o.city].c, pu = 1 + .15 * S(t * 6); s += `<circle cx="${x}" cy="${y}" r="${46 * pu}" fill="none" stroke="#e03a3a" stroke-width="6" opacity=".7"/><g transform="translate(${x} ${y - 6}) scale(.9)"><path d="M0 0 Q-34 -50 -34 -80 A34 34 0 1 1 34 -80 Q34 -50 0 0Z" fill="#e03a3a" stroke="${OL}" stroke-width="6"/><circle cx="0" cy="-82" r="12" fill="#fff"/></g><g transform="translate(${Math.min(820, Math.max(260, x))} ${y + 70})"><rect x="-200" y="0" width="400" height="76" rx="20" fill="#fff" stroke="${OL}" stroke-width="6"/><text x="0" y="54" font-family="Arial Black,'Liberation Sans',sans-serif" font-weight="900" font-size="44" text-anchor="middle" fill="${OL}">${o.label || o.city}</text></g>`; }
  return s + `</g><text x="1060" y="1900" font-family="sans-serif" font-size="18" text-anchor="end" fill="#2a4a6a" opacity=".7">© OpenStreetMap contributors</text>`;
};
// World map; o.country highlight (English name as in Natural Earth), o.pin [lon,lat], o.label
BG.world = function (t = 0, o = {}) {
  let s = `<rect width="${W}" height="${H}" fill="#7cc4f0"/><g transform="translate(0 ${o.y ?? 300}) scale(${o.zoom || 1})">`;
  if (WORLD) for (const [n, d] of Object.entries(WORLD.countries)) s += `<path d="${d}" fill="${o.country === n ? '#ff6a3a' : '#f2e2b8'}" stroke="${o.country === n ? OL : '#b8925a'}" stroke-width="${o.country === n ? 3 : 1}"/>`;
  if (o.pin) { const x = 540 + o.pin[0] * 3, y = 700 - o.pin[1] * 3, pu = 1 + .15 * S(t * 6); s += `<circle cx="${x}" cy="${y}" r="${22 * pu}" fill="none" stroke="#e03a3a" stroke-width="4"/><g transform="translate(${x} ${y}) scale(.5)"><path d="M0 0 Q-34 -50 -34 -80 A34 34 0 1 1 34 -80 Q34 -50 0 0Z" fill="#e03a3a" stroke="${OL}" stroke-width="8"/></g>`; }
  s += `</g>`;
  if (o.label) s += `<g transform="translate(540 1460)"><rect x="-260" y="0" width="520" height="86" rx="24" fill="#fff" stroke="${OL}" stroke-width="7"/><text x="0" y="60" font-family="Arial Black,'Liberation Sans',sans-serif" font-weight="900" font-size="48" text-anchor="middle" fill="${OL}">${o.label}</text></g>`;
  return s;
};
// suspension bridge (Boğaziçi-style generic): o.build 0..1 shows construction progress (towers → cables → deck), o.cars
export function suspensionBridge({ x = 540, y = 900, s = 1, build = 1, t = 0, cars = 1, color = '#d8dde3' } = {}) {
  const b = clamp(build), tw = clamp(b / .3), cb = clamp((b - .3) / .3), dk = clamp((b - .6) / .4);
  let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
  for (const tx of [-330, 330]) g += `<g transform="translate(${tx} 0) scale(1 ${tw})" style="transform-origin:${tx}px 160px"><rect x="-26" y="-420" width="52" height="580" fill="${color}" stroke="${OL}" stroke-width="7"/><rect x="-34" y="-300" width="68" height="20" fill="${shade(color, -.2)}" stroke="${OL}" stroke-width="5"/><rect x="-34" y="-60" width="68" height="20" fill="${shade(color, -.2)}" stroke="${OL}" stroke-width="5"/></g>`;
  if (cb > 0) { g += `<path d="M-700 40 Q-520 -140 -330 -410 Q0 -60 330 -410 Q520 -140 700 40" fill="none" stroke="${OL}" stroke-width="12" stroke-dasharray="${2600 * cb} 3000"/><path d="M-700 40 Q-520 -140 -330 -410 Q0 -60 330 -410 Q520 -140 700 40" fill="none" stroke="#c0392b" stroke-width="6" stroke-dasharray="${2600 * cb} 3000"/>`;
    for (let i = -11; i <= 11; i++) { if (i === 0) continue; const hx = i * 28 + (i > 0 ? 0 : 0), cy = -410 + (1 - Math.cos(Math.abs(hx) / 330 * Math.PI / 2)) * 350; if (Math.abs(hx) < 330) g += `<line x1="${hx}" y1="${-60 - (330 - Math.abs(hx)) * 1.06 + 0}" x2="${hx}" y2="20" stroke="${OL}" stroke-width="3" opacity="${dk}"/>`; } }
  if (dk > 0) { g += `<rect x="${-700}" y="16" width="${1400 * dk}" height="34" fill="${color}" stroke="${OL}" stroke-width="7"/><rect x="${-700}" y="50" width="${1400 * dk}" height="14" fill="${shade(color, -.3)}"/>`;
    if (cars && dk >= 1) for (let i = 0; i < 5; i++) { const cx = ((i * 290 + t * 160) % 1400) - 700; g += `<rect x="${cx}" y="-6" width="56" height="24" rx="8" fill="${['#e03a3a', '#2e6ea8', '#f2b700', '#2f9a3a', '#fff'][i]}" stroke="${OL}" stroke-width="4"/>`; } }
  return g + `</g>`;
}
export function ship({ x = 540, y = 1100, s = 1, color = '#c0392b', t = 0 } = {}) { const bob = S(t * 2 + x) * 6; return `<g transform="translate(${x} ${y + bob}) scale(${s})"><path d="M-160 0 L160 0 L120 60 L-130 60Z" fill="${color}" stroke="${OL}" stroke-width="7"/><rect x="-90" y="-60" width="150" height="60" fill="#fff" stroke="${OL}" stroke-width="6"/>${[-70, -36, -2, 32].map(wx => `<circle cx="${wx}" cy="-30" r="9" fill="#2a4a6a"/>`).join('')}<rect x="20" y="-110" width="26" height="50" fill="#333" stroke="${OL}" stroke-width="5"/></g>`; }
export function skyscraper({ x = 540, y = 1500, s = 1, h = 900, w = 160, color = '#9fc4e8', spire = 1, build = 1 } = {}) { const hh = h * clamp(build); let g = `<g transform="translate(${x} ${y}) scale(${s})"><path d="M${-w / 2} 0 L${-w / 2} ${-hh} L${w / 2} ${-hh} L${w / 2} 0Z" fill="${color}" stroke="${OL}" stroke-width="7"/><path d="M${w / 2} 0 L${w / 2 + 30} -18 L${w / 2 + 30} ${-hh - 18} L${w / 2} ${-hh}Z" fill="${shade(color, -.25)}" stroke="${OL}" stroke-width="6"/>`; for (let r = 40; r < hh - 20; r += 46) for (let c = 0; c < 3; c++) g += `<rect x="${-w / 2 + 16 + c * (w - 32) / 3}" y="${-r - 26}" width="${(w - 32) / 3 - 10}" height="26" fill="#e8f6ff" opacity=".85"/>`; if (spire && build >= 1) g += `<path d="M-14 ${-hh} L0 ${-hh - 220 * spire} L14 ${-hh}Z" fill="#d8dde3" stroke="${OL}" stroke-width="6"/>`; return g + `</g>`; }
export function pyramid({ x = 540, y = 1300, s = 1, build = 1, c = '#e8c27a' } = {}) { const b = clamp(build); let g = `<g transform="translate(${x} ${y}) scale(${s})">`; const rows = 10, shown = Math.ceil(rows * b); for (let i = 0; i < shown; i++) { const w = 760 - i * 70, yy = -i * 48; g += `<rect x="${-w / 2}" y="${yy - 48}" width="${w}" height="48" fill="${i % 2 ? c : shade(c, -.08)}" stroke="${OL}" stroke-width="4"/>`; } return g + `</g>`; }
// cutaway: top half above ground (o.above svg), bottom half underground soil with a tunnel (o.dig 0..1)
BG.cutaway = function (t = 0, o = {}) { const gy = o.groundY ?? 980; let s = `<defs><linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8703a"/><stop offset="1" stop-color="#6a4020"/></linearGradient></defs><rect width="${W}" height="${gy}" fill="#8fd0f4"/>${cloud(240 + (t * 8) % 700, 160, .9)}<rect y="${gy}" width="${W}" height="${H - gy}" fill="url(#soil)" stroke="${OL}" stroke-width="8"/>`; for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 97) % W}" cy="${gy + 60 + (i * 53) % (H - gy - 80)}" r="${6 + (i % 4) * 3}" fill="#8a5a2a" opacity=".6"/>`; if (o.water) s += `<path d="M${o.water[0]} ${gy} L${o.water[1]} ${gy} L${o.water[1] - 60} ${gy + 240} L${o.water[0] + 60} ${gy + 240}Z" fill="#2a8ad0" stroke="${OL}" stroke-width="7"/>`; if (o.dig != null) { const d = clamp(o.dig), path = o.tunnel || [[100, gy], [160, gy + 320], [540, gy + 380], [920, gy + 320], [980, gy]]; s += `<polyline points="${path.map(p => p.join(',')).join(' ')}" fill="none" stroke="#3a2010" stroke-width="70" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${2000 * d} 3000"/>`; } return s; };
// food: a plate of a dish; kind: 'meat'|'kebab'|'soup'|'pastry'|'rice'|'dolma'|'dessert'|'manti' + o.color accents
export function dish({ x = 540, y = 1300, s = 1, kind = 'meat', steam = 1, t = 0 } = {}) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="20" rx="300" ry="70" fill="#fff" stroke="${OL}" stroke-width="8"/><ellipse cx="0" cy="12" rx="230" ry="48" fill="#f6f2ea"/>`;
  const F = {
    meat: `<path d="M-160 0 Q-150 -90 -20 -96 Q150 -100 170 -10 Q100 30 -160 0Z" fill="#8a3a1a" stroke="${OL}" stroke-width="7"/><path d="M-110 -40 Q0 -70 120 -40" stroke="#c86a3a" stroke-width="10" fill="none"/>`,
    kebab: [0, 1, 2, 3].map(i => `<rect x="${-180 + i * 90}" y="-50" width="80" height="44" rx="14" fill="#9a4a20" stroke="${OL}" stroke-width="6"/>`).join('') + `<path d="M-230 -28 L230 -28" stroke="#bbb" stroke-width="6"/><circle cx="160" cy="-10" r="24" fill="#2f9a3a" stroke="${OL}" stroke-width="5"/>`,
    soup: `<ellipse cx="0" cy="-10" rx="190" ry="44" fill="#e06a2a" stroke="${OL}" stroke-width="7"/><circle cx="-60" cy="-14" r="10" fill="#f2d000"/><circle cx="40" cy="-6" r="8" fill="#2f9a3a"/>`,
    pastry: `<path d="M-200 0 Q-190 -80 0 -90 Q190 -80 200 0Z" fill="#e8b860" stroke="${OL}" stroke-width="7"/><path d="M-150 -30 Q0 -70 150 -30 M-120 -10 Q0 -40 120 -10" stroke="#c88a30" stroke-width="7" fill="none"/>`,
    rice: `<ellipse cx="0" cy="-30" rx="170" ry="70" fill="#fdf8e8" stroke="${OL}" stroke-width="7"/>` + [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="${-90 + i * 36}" cy="${-40 + (i % 2) * 20}" rx="10" ry="5" fill="#e8dcc0"/>`).join(''),
    dolma: [0, 1, 2, 3, 4].map(i => `<ellipse cx="${-140 + i * 70}" cy="-24" rx="34" ry="24" fill="#5a8a2a" stroke="${OL}" stroke-width="6"/><path d="M${-160 + i * 70} -24 l40 0" stroke="#3a6a1a" stroke-width="4"/>`).join(''),
    dessert: [0, 1, 2, 3, 4, 5].map(i => `<path d="M${-170 + i * 62} -6 L${-140 + i * 62} -70 L${-110 + i * 62} -6Z" fill="#e8a030" stroke="${OL}" stroke-width="6"/>`).join('') + `<path d="M-160 -50 L160 -50" stroke="#3a8a3a" stroke-width="6" stroke-dasharray="10 20"/>`,
    manti: [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${-170 + (i % 4) * 100} ${-20 - Math.floor(i / 4) * 40} q20 -34 40 0 q-20 16 -40 0Z" fill="#fff4dc" stroke="${OL}" stroke-width="5"/>`).join('') + `<path d="M-180 -10 Q0 -40 180 -10" stroke="#d84a2a" stroke-width="12" fill="none" opacity=".8"/>`,
  };
  g += F[kind] || F.meat;
  if (steam) for (let i = 0; i < 3; i++) { const k2 = (t * .6 + i / 3) % 1; g += `<path d="M${-80 + i * 80} ${-90 - k2 * 140} q-20 -30 0 -60 q20 -30 0 -60" stroke="#fff" stroke-width="10" fill="none" opacity="${(1 - k2) * .8}" stroke-linecap="round"/>`; }
  return g + `</g>`;
}
export function pot({ x = 540, y = 1300, s = 1, t = 0, fire = 1, content = '#e06a2a' } = {}) { let g = `<g transform="translate(${x} ${y}) scale(${s})">`; if (fire) g += [0, 1, 2, 3].map(i => `<path d="M${-90 + i * 60} 100 q-14 ${-40 - S(t * 12 + i) * 14} 0 -70 q14 30 0 70Z" fill="#ff8a1a" stroke="${OL}" stroke-width="4"/>`).join(''); g += `<rect x="-150" y="-80" width="300" height="180" rx="20" fill="#7a8a9a" stroke="${OL}" stroke-width="8"/><ellipse cx="0" cy="-80" rx="150" ry="30" fill="${content}" stroke="${OL}" stroke-width="7"/><rect x="-190" y="-60" width="40" height="22" rx="8" fill="#333"/><rect x="150" y="-60" width="40" height="22" rx="8" fill="#333"/>`; for (let i = 0; i < 4; i++) g += `<circle cx="${-80 + i * 50}" cy="${-82 + S(t * 8 + i) * 6}" r="${8 + (i % 2) * 4}" fill="${shade(content, .3)}"/>`; return g + `</g>`; }
export function ingredient({ x = 540, y = 1300, s = 1, kind = 'tomato' } = {}) { const K = { tomato: `<circle r="60" fill="#e8302a" stroke="${OL}" stroke-width="7"/><path d="M-20 -54 L0 -70 L20 -54 L0 -46Z" fill="#2f9a3a" stroke="${OL}" stroke-width="4"/>`, onion: `<path d="M0 -80 Q60 -20 50 30 Q0 70 -50 30 Q-60 -20 0 -80Z" fill="#c88ab8" stroke="${OL}" stroke-width="7"/>`, pepper: `<path d="M-20 -80 Q40 -60 30 40 Q0 80 -30 40 Q-50 -40 -20 -80Z" fill="#2f9a3a" stroke="${OL}" stroke-width="7"/>`, egg: `<ellipse rx="44" ry="58" fill="#fffaf0" stroke="${OL}" stroke-width="7"/>`, flour: `<path d="M-60 -80 L60 -80 L70 60 L-70 60Z" fill="#f4efe4" stroke="${OL}" stroke-width="7"/><text y="10" font-family="Arial Black,sans-serif" font-size="30" text-anchor="middle" fill="${OL}">UN</text>`, meat: `<path d="M-70 -30 Q-60 -70 0 -70 Q70 -70 70 -10 Q60 40 -10 40 Q-70 40 -70 -30Z" fill="#d84a4a" stroke="${OL}" stroke-width="7"/><path d="M-40 -30 Q0 -50 40 -20" stroke="#fff" stroke-width="8" fill="none"/>`, butter: `<rect x="-60" y="-30" width="120" height="60" rx="8" fill="#f8e070" stroke="${OL}" stroke-width="7"/>` }; return `<g transform="translate(${x} ${y}) scale(${s})">${K[kind] || K.tomato}</g>`; }
// squirrel (sincap) — o.dig: digging pose (paws forward), o.swim: in water, o.walk phase via t
export function squirrel({ x = 540, y = 1300, s = 1, t = 0, flip = 0, dig = 0, swim = 0, face = 'happy' } = {}) {
  const c = '#c8742a', d = shade(c, -.25), hop = dig ? 0 : -Math.abs(S(t * 8)) * 14 * (swim ? 0 : 1), paw = dig ? S(t * 18) * 20 : 0;
  return `<g transform="translate(${x} ${y + hop}) scale(${flip ? -s : s} ${s})">${swim ? '' : `<ellipse cx="0" cy="6" rx="110" ry="14" fill="#2a1004" opacity=".2"/>`}
<path d="M-60 -60 Q-200 -120 -150 -260 Q-90 -330 -40 -250 Q-80 -180 -30 -110Z" fill="${c}" stroke="${OL}" stroke-width="7"/><path d="M-120 -230 Q-90 -270 -60 -240" stroke="${shade(c, .3)}" stroke-width="10" fill="none"/>
<ellipse cx="10" cy="-70" rx="80" ry="70" fill="${c}" stroke="${OL}" stroke-width="7"/><ellipse cx="30" cy="-60" rx="40" ry="44" fill="#f6dcb0"/>
<rect x="${40 + paw}" y="-60" width="46" height="22" rx="10" fill="${d}" stroke="${OL}" stroke-width="5"/><rect x="${30 - paw}" y="-30" width="46" height="22" rx="10" fill="${d}" stroke="${OL}" stroke-width="5"/>
<rect x="-40" y="-30" width="40" height="34" rx="10" fill="${d}" stroke="${OL}" stroke-width="5"/>
<g transform="translate(60 -160)"><path d="M-30 -50 L-20 -90 L0 -56Z M20 -56 L40 -90 L46 -46Z" fill="${c}" stroke="${OL}" stroke-width="5"/><ellipse cx="0" cy="0" rx="64" ry="58" fill="${c}" stroke="${OL}" stroke-width="7"/><ellipse cx="30" cy="20" rx="36" ry="26" fill="#f6dcb0"/>
${face === 'scared' ? `<circle cx="10" cy="-10" r="14" fill="#fff" stroke="${OL}" stroke-width="4"/><circle cx="12" cy="-10" r="6" fill="${OL}"/>` : `<ellipse cx="12" cy="-10" rx="9" ry="12" fill="${OL}"/><circle cx="15" cy="-14" r="3.5" fill="#fff"/>`}
<circle cx="62" cy="12" r="9" fill="${OL}"/><path d="M40 34 Q50 ${face === 'scared' ? 26 : 44} 60 34" stroke="${OL}" stroke-width="4" fill="none"/><rect x="44" y="34" width="14" height="14" rx="3" fill="#fff" stroke="${OL}" stroke-width="3"/></g>
${swim ? `<path d="M-160 -40 Q-80 -60 0 -40 Q80 -20 160 -40" stroke="#fff" stroke-width="10" fill="none" opacity=".8"/>` : ''}</g>`;
}
// big stat card: o.value ("1.560 m"), o.label ("Uzunluk"), o.icon (emoji-free simple shapes: 'ruler'|'clock'|'people'|'money'|'weight')
export function statCard({ x = 540, y = 420, s = 1, value = '', label = '', color = '#ffcc00' } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-380" y="-120" width="760" height="240" rx="40" fill="#fff" stroke="${OL}" stroke-width="9"/><rect x="-380" y="-120" width="760" height="70" rx="34" fill="${color}" stroke="${OL}" stroke-width="9"/><text x="0" y="-70" font-family="Arial Black,'Liberation Sans',sans-serif" font-weight="900" font-size="44" text-anchor="middle" fill="${OL}">${label}</text><text x="0" y="70" font-family="Arial Black,'Liberation Sans',sans-serif" font-weight="900" font-size="104" text-anchor="middle" fill="${OL}">${value}</text></g>`;
}

// ================================================================ BOSPHORUS CUTAWAY (Namiq 29 Kasım düzeltmesi)
// Yakın plan İstanbul Boğazı: üst yarı şehir (Ortaköy Camii, yalılar, apartmanlar, avlulu evler, ağaçlar, asfalt yol, arabalar,
// martılar, vapur), köprü iki yakada KARAYA oturur; alt yarı cam gibi toprak kesiti, deniz yatağı.
// o.dig 0..1 sincabın tünel ilerlemesi (5 m derinlik), o.flood 0..1 suya ulaşınca tünele dolan su, o.sink 0..1 sincap suda
// o.build 0..1 köprü yapım ilerlemesi (1 = bitmiş), o.label5m göster/gizle, o.ships, o.noSquirrel
export const BOS = { gy: 940, seaL: 300, seaR: 780, tunnelY: 1150, tunnel: [[140, 940], [160, 1150], [332, 1150]] };
function apt(x, y, w, h, c, roof = '#b8452e', rows = 0) { let s = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}" stroke="${OL}" stroke-width="5"/><path d="M${x - 6} ${y - h} L${x + w / 2} ${y - h - 26} L${x + w + 6} ${y - h}Z" fill="${roof}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`; const nr = rows || Math.floor((h - 20) / 38), nc = Math.max(2, Math.floor(w / 34)); for (let r = 0; r < nr; r++) for (let k = 0; k < nc; k++) s += `<rect x="${x + 8 + k * (w - 16) / nc}" y="${y - h + 14 + r * 38}" width="${(w - 16) / nc - 8}" height="22" fill="#cfeaff" stroke="${OL}" stroke-width="2.5"/>`; return s; }
function yali(x, y, w, c) { return `<rect x="${x}" y="${y - 90}" width="${w}" height="90" fill="${c}" stroke="${OL}" stroke-width="5"/><path d="M${x - 14} ${y - 90} L${x + w / 2} ${y - 132} L${x + w + 14} ${y - 90}Z" fill="#9a3a22" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>` + [0, 1, 2].map(k => `<rect x="${x + 10 + k * (w - 20) / 3}" y="${y - 76}" width="${(w - 20) / 3 - 10}" height="30" rx="4" fill="#cfeaff" stroke="${OL}" stroke-width="3"/>`).join('') + `<rect x="${x + w / 2 - 12}" y="${y - 40}" width="24" height="40" fill="#7a4a22" stroke="${OL}" stroke-width="3"/>`; }
function tree(x, y, s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-50" width="14" height="50" fill="#7a4a22" stroke="${OL}" stroke-width="4"/><circle cx="0" cy="-74" r="38" fill="#3fae4a" stroke="${OL}" stroke-width="5"/><circle cx="-22" cy="-58" r="24" fill="#4cc157" stroke="${OL}" stroke-width="4"/><circle cx="20" cy="-60" r="22" fill="#36a043" stroke="${OL}" stroke-width="4"/></g>`; }
function mosque(x, y, s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-110" width="140" height="110" fill="#f6efe0" stroke="${OL}" stroke-width="5"/><path d="M-62 -110 Q0 -200 62 -110Z" fill="#9cb4c8" stroke="${OL}" stroke-width="5"/><path d="M0 -168 l0 -22" stroke="#d8b040" stroke-width="5"/><circle cx="0" cy="-194" r="5" fill="#d8b040"/>${[-1, 1].map(k => `<rect x="${k * 92 - 9}" y="-210" width="18" height="210" fill="#f6efe0" stroke="${OL}" stroke-width="4"/><path d="M${k * 92 - 9} -210 L${k * 92} -250 L${k * 92 + 9} -210Z" fill="#9cb4c8" stroke="${OL}" stroke-width="4"/><rect x="${k * 92 - 13}" y="-150" width="26" height="8" fill="#e6dccb" stroke="${OL}" stroke-width="3"/>`).join('')}${[-40, 0, 40].map(wx => `<path d="M${wx - 12} -20 l0 -50 a12 12 0 0 1 24 0 l0 50Z" fill="#cfeaff" stroke="${OL}" stroke-width="3"/>`).join('')}</g>`; }
function gull(x, y, t, s = 1) { const f = S(t * 10) * 10; return `<path transform="translate(${x} ${y}) scale(${s})" d="M-30 ${-f} Q-15 -14 0 0 Q15 -14 30 ${-f}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><path transform="translate(${x} ${y}) scale(${s})" d="M-30 ${-f} l6 3 M30 ${-f} l-6 3" stroke="#111" stroke-width="7"/>`; }
function ferry(x, y, s, t) { const b = S(t * 2 + x) * 3; return `<g transform="translate(${x} ${y + b}) scale(${s})"><path d="M-120 0 L120 0 L100 34 L-104 34Z" fill="#fff" stroke="${OL}" stroke-width="6"/><rect x="-104" y="0" width="208" height="10" fill="#1a3a6a"/><rect x="-80" y="-40" width="150" height="40" fill="#fff" stroke="${OL}" stroke-width="5"/>${[-64, -36, -8, 20, 48].map(wx => `<rect x="${wx}" y="-30" width="18" height="16" rx="3" fill="#2a5a8a"/>`).join('')}<rect x="-10" y="-78" width="22" height="38" fill="#111" stroke="${OL}" stroke-width="4"/><path d="M1 -80 q-10 -20 6 -30 q16 -10 4 -26" stroke="#ddd" stroke-width="8" fill="none" opacity=".7"/></g>`; }
BG.bosphorus = function (t = 0, o = {}) {
  const { gy, seaL, seaR } = BOS, seaBot = 1380;
  let s = `<defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc2ff"/><stop offset="1" stop-color="#c9f0ff"/></linearGradient><linearGradient id="bsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fa0e6"/><stop offset="1" stop-color="#0f5c9e"/></linearGradient><linearGradient id="bsoil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07a3e"/><stop offset=".5" stop-color="#8a5a2c"/><stop offset="1" stop-color="#5e3a1c"/></linearGradient></defs>`;
  s += `<rect width="${W}" height="${gy}" fill="url(#bsky)"/><circle cx="900" cy="150" r="70" fill="#fff4b0" opacity=".9"/>`;
  s += cloud(160 + (t * 10) % 300, 130, .8) + cloud(620 + (t * 6) % 200, 230, .6);
  // far hills with tiny houses (both shores)
  s += `<path d="M0 ${gy - 230} Q140 ${gy - 330} 300 ${gy - 250} L300 ${gy} L0 ${gy}Z" fill="#6cbf6a" stroke="${OL}" stroke-width="4"/><path d="M780 ${gy - 260} Q940 ${gy - 360} 1080 ${gy - 270} L1080 ${gy} L780 ${gy}Z" fill="#6cbf6a" stroke="${OL}" stroke-width="4"/>`;
  for (let i = 0; i < 14; i++) { const left = i < 7, x = left ? 20 + i * 40 : 790 + (i - 7) * 40, y = gy - 250 + ((i * 37) % 60); s += `<rect x="${x}" y="${y}" width="30" height="24" fill="${['#f6d6a8', '#fff', '#f2b8a0', '#e8e0c8'][i % 4]}" stroke="${OL}" stroke-width="3"/><path d="M${x - 3} ${y} l18 -12 l18 12Z" fill="#b8452e" stroke="${OL}" stroke-width="3"/>`; }
  // sea surface strip (above ground level, between shores)
  s += `<rect x="${seaL}" y="${gy - 30}" width="${seaR - seaL}" height="30" fill="#2fa0e6"/>`;
  // buildings LEFT shore (Avrupa: Ortaköy)
  s += apt(10, gy - 34, 78, 210, '#f3c98a') + apt(92, gy - 34, 70, 260, '#e9a07a', '#8a3a22') + tree(186, gy - 30, .8) + apt(200, gy - 34, 64, 170, '#d8e4f0', '#5a6a7a');
  s += mosque(250, gy - 30, .62) + yali(20, gy - 30, 100, '#e8d0a8') + tree(140, gy - 26, .7);
  // RIGHT shore (Asya: Beylerbeyi)
  s += apt(800, gy - 34, 72, 240, '#cfe3c8') + apt(878, gy - 34, 90, 300, '#f0b8a0', '#8a3a22') + apt(972, gy - 34, 100, 200, '#f6e2b0');
  s += `<rect x="800" y="${gy - 110}" width="180" height="80" fill="#fbf8f0" stroke="${OL}" stroke-width="5"/>${[0, 1, 2, 3, 4].map(k => `<rect x="${812 + k * 34}" y="${gy - 96}" width="20" height="40" rx="8" fill="#cfeaff" stroke="${OL}" stroke-width="3"/>`).join('')}<rect x="796" y="${gy - 118}" width="188" height="12" fill="#e8e0cc" stroke="${OL}" stroke-width="4"/>` + tree(1000, gy - 26, .75) + yali(940, gy - 30, 110, '#d8b88a') + tree(1060, gy - 26, .6);
  // asphalt roads + cars at ground level
  for (const [a, b] of [[0, seaL], [seaR, W]]) { s += `<rect x="${a}" y="${gy - 30}" width="${b - a}" height="30" fill="#4a4d55" stroke="${OL}" stroke-width="4"/><path d="M${a + 10} ${gy - 15} L${b - 10} ${gy - 15}" stroke="#fff" stroke-width="4" stroke-dasharray="18 14"/>`; }
  for (let i = 0; i < 4; i++) { const left = i < 2, span = left ? seaL : W - seaR, x0 = left ? 0 : seaR, cx = x0 + ((i * 140 + t * (left ? 90 : -90)) % span + span) % span; s += car_s(cx, gy - 28, ['#e8302a', '#ffcf1a', '#2f7fd8', '#fff'][i]); }
  // BRIDGE (lands on the ground at both edges)
  const b = clamp(o.build ?? 1), tw = clamp(b / .3), cb = clamp((b - .3) / .3), dk = clamp((b - .6) / .4), dy = 760, top = 470;
  for (const tx of [seaL - 10, seaR + 10]) s += `<g opacity="${tw > 0 ? 1 : 0}"><rect x="${tx - 16}" y="${gy - (gy - top) * tw}" width="32" height="${(gy - top) * tw}" fill="#dfe4ea" stroke="${OL}" stroke-width="6"/>${tw >= 1 ? `<rect x="${tx - 22}" y="${top + 40}" width="44" height="14" fill="#c8ced6" stroke="${OL}" stroke-width="4"/><rect x="${tx - 22}" y="${dy - 26}" width="44" height="14" fill="#c8ced6" stroke="${OL}" stroke-width="4"/>` : ''}</g>`;
  const cable = `M10 ${gy - 34} Q${seaL * .55} ${top + 160} ${seaL - 10} ${top} Q540 ${dy - 10} ${seaR + 10} ${top} Q${seaR + (W - seaR) * .45} ${top + 160} ${W - 10} ${gy - 34}`;
  if (cb > 0) s += `<path d="${cable}" fill="none" stroke="${OL}" stroke-width="12" stroke-dasharray="${2400 * cb} 4000"/><path d="${cable}" fill="none" stroke="#e0463a" stroke-width="6" stroke-dasharray="${2400 * cb} 4000"/>`;
  if (dk > 0) {
    for (let x = seaL + 20; x < seaR - 10; x += 26) { const k = (x - seaL) / (seaR - seaL), cy = top + (dy - 10 - top) * (1 - Math.pow(2 * k - 1, 2)) * 1; s += `<line x1="${x}" y1="${cy}" x2="${x}" y2="${dy}" stroke="${OL}" stroke-width="2.5" opacity="${dk}"/>`; }
    const deck = `M0 ${gy - 30} L${seaL - 10} ${dy} L${seaR + 10} ${dy} L${W} ${gy - 30}`;
    s += `<path d="${deck}" fill="none" stroke="${OL}" stroke-width="30" stroke-dasharray="${1400 * dk} 3000"/><path d="${deck}" fill="none" stroke="#d6dbe2" stroke-width="20" stroke-dasharray="${1400 * dk} 3000"/>`;
    if (dk >= 1) for (let i = 0; i < 6; i++) { const k = ((i / 6 + t * .08) % 1), x = seaL - 10 + k * (seaR - seaL + 20); s += `<rect x="${x - 14}" y="${dy - 24}" width="28" height="16" rx="5" fill="${['#e8302a', '#2f7fd8', '#ffcf1a', '#2fae4a', '#fff', '#f08a24'][i]}" stroke="${OL}" stroke-width="3"/>`; }
  }
  // gulls
  for (let i = 0; i < 5; i++) s += gull(((i * 230 + t * 70) % 1240) - 80, 300 + (i * 61) % 160 + S(t + i) * 12, t + i, .8 + (i % 2) * .3);
  // ===== UNDERGROUND (glass cutaway) =====
  s += `<rect y="${gy}" width="${W}" height="${H - gy}" fill="url(#bsoil)"/>`;
  s += `<path d="M0 ${gy + 60} Q300 ${gy + 80} 540 ${gy + 60} T1080 ${gy + 70}" stroke="#7a4a22" stroke-width="5" fill="none" opacity=".6"/><path d="M0 ${gy + 520} Q300 ${gy + 500} 540 ${gy + 530} T1080 ${gy + 510}" stroke="#4a2c14" stroke-width="6" fill="none" opacity=".6"/>`;
  for (let i = 0; i < 46; i++) { const x = (i * 97 + 31) % W, y = gy + 30 + (i * 59) % (H - gy - 60); if (x > seaL - 10 && x < seaR + 10 && y < seaBot) continue; s += `<ellipse cx="${x}" cy="${y}" rx="${8 + (i % 4) * 4}" ry="${6 + (i % 3) * 3}" fill="${i % 3 ? '#9a6a3a' : '#7a7a7a'}" stroke="${OL}" stroke-width="2" opacity=".85"/>`; }
  // roots under trees
  s += `<path d="M186 ${gy} q-10 40 -30 60 M186 ${gy} q10 50 24 70 M1000 ${gy} q-14 50 -30 64 M1000 ${gy} q12 40 30 58" stroke="#5a3418" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  // building foundations
  for (const [x, w] of [[10, 78], [92, 70], [878, 90], [972, 100]]) s += `<rect x="${x + 6}" y="${gy}" width="${w - 12}" height="70" fill="#9aa0a8" stroke="${OL}" stroke-width="4" opacity=".9"/>`;
  // tower foundations into the bedrock
  for (const tx of [seaL - 10, seaR + 10]) s += `<rect x="${tx - 34}" y="${gy}" width="68" height="120" fill="#b8bec6" stroke="${OL}" stroke-width="5"/><path d="M${tx - 34} ${gy + 120} l68 0" stroke="${OL}" stroke-width="5"/>`;
  // sea basin
  s += `<path d="M${seaL} ${gy} L${seaL + 50} ${seaBot} L${seaR - 50} ${seaBot} L${seaR} ${gy}Z" fill="url(#bsea)" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>`;
  for (let i = 0; i < 5; i++) { const fx = seaL + 70 + ((i * 90 + t * 40 * (i % 2 ? 1 : -1)) % 340 + 340) % 340, fy = gy + 120 + i * 50; s += `<g transform="translate(${fx} ${fy}) scale(${i % 2 ? 1 : -1} 1)"><ellipse rx="22" ry="11" fill="${['#ffb02e', '#ff6f6f', '#ffe066', '#8ae0ff', '#c8a0ff'][i]}" stroke="${OL}" stroke-width="3"/><path d="M-20 0 l-14 -10 l0 20Z" fill="${['#ffb02e', '#ff6f6f', '#ffe066', '#8ae0ff', '#c8a0ff'][i]}" stroke="${OL}" stroke-width="3"/><circle cx="10" cy="-3" r="3" fill="${OL}"/></g>`; }
  for (let i = 0; i < 6; i++) s += `<path d="M${seaL + 80 + i * 60} ${seaBot} q${S(t * 2 + i) * 10} -30 0 -60" stroke="#2f9a3a" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  // ships on the surface
  if (o.ships !== 0) s += ferry(seaL + 120 + ((t * 25) % 260), gy - 32, .55, t) + ship({ x: seaR - 110 - ((t * 18) % 200), y: gy - 40, s: .38, color: '#c0392b', t });
  // tunnel
  const P = o.tunnel || BOS.tunnel, segL = [Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1])], tot = segL[0] + segL[1];
  const dig = clamp(o.dig ?? 0), at = (k) => { const dd = k * tot; if (dd <= segL[0]) { const u = dd / segL[0]; return [lerp(P[0][0], P[1][0], u), lerp(P[0][1], P[1][1], u)]; } const u = (dd - segL[0]) / segL[1]; return [lerp(P[1][0], P[2][0], u), lerp(P[1][1], P[2][1], u)]; };
  if (dig > 0) s += `<polyline points="${P.map(p => p.join(',')).join(' ')}" fill="none" stroke="#3a2010" stroke-width="64" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${tot * dig} 3000"/><polyline points="${P.map(p => p.join(',')).join(' ')}" fill="none" stroke="#2a1608" stroke-width="44" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${tot * dig} 3000"/>`;
  const flood = clamp(o.flood ?? 0);
  if (flood > 0) { s += `<polyline points="${P.slice().reverse().map(p => p.join(',')).join(' ')}" fill="none" stroke="#2fa0e6" stroke-width="44" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${tot * flood * .5} 3000"/>`; for (let i = 0; i < 6; i++) { const k = (t * 1.5 + i / 6) % 1; s += `<circle cx="${P[2][0] - 10 - k * 120}" cy="${P[2][1] + S(t * 9 + i) * 8}" r="${5 + (i % 3) * 3}" fill="none" stroke="#fff" stroke-width="3"/>`; } s += `<path d="M${P[2][0] - 4} ${P[2][1] - 24} l30 -10 M${P[2][0] - 4} ${P[2][1]} l34 0 M${P[2][0] - 4} ${P[2][1] + 24} l30 10" stroke="#9ad8ff" stroke-width="7" stroke-linecap="round"/>`; }
  // squirrel
  if (!o.noSquirrel) {
    const sink = clamp(o.sink ?? 0);
    if (sink > 0) { const x = P[2][0] + 70 + sink * 60, y = P[2][1] - 10 + S(t * 3) * 10 + sink * 80; s += squirrel({ x, y, s: .4, t, swim: 1, face: 'scared' }); for (let i = 0; i < 5; i++) { const k = (t * .9 + i / 5) % 1; s += `<circle cx="${x + 20 + S(t * 4 + i) * 10}" cy="${y - 60 - k * 220}" r="${6 + (i % 3) * 4}" fill="none" stroke="#fff" stroke-width="3" opacity="${1 - k}"/>`; } }
    else { const [x, y] = at(Math.max(.02, dig)); s += squirrel({ x: x - 10, y: y + 24, s: .38, t, dig: dig > 0 && dig < 1 ? 1 : 0, face: flood > 0 ? 'scared' : 'happy' }); }
  }
  if (o.label5m !== 0 && dig > 0) s += `<g><path d="M60 ${gy + 8} L60 ${BOS.tunnelY - 4}" stroke="#fff" stroke-width="6" marker-end=""/><path d="M48 ${gy + 22} l12 -16 l12 16 M48 ${BOS.tunnelY - 18} l12 16 l12 -16" stroke="#fff" stroke-width="6" fill="none"/><rect x="74" y="${(gy + BOS.tunnelY) / 2 - 30}" width="90" height="56" rx="14" fill="#fff" stroke="${OL}" stroke-width="5"/><text x="119" y="${(gy + BOS.tunnelY) / 2 + 12}" font-family="Arial Black,'Liberation Sans',sans-serif" font-weight="900" font-size="36" text-anchor="middle" fill="${OL}">5 m</text></g>`;
  // glass panel effect over the cutaway
  s += `<rect x="6" y="${gy + 4}" width="${W - 12}" height="${H - gy - 10}" rx="18" fill="none" stroke="#e8f6ff" stroke-width="8" opacity=".85"/><path d="M80 ${gy + 40} L260 ${gy + 40} L120 ${H - 40} L-60 ${H - 40}Z" fill="#fff" opacity=".08"/><path d="M760 ${gy + 40} L820 ${gy + 40} L680 ${H - 40} L620 ${H - 40}Z" fill="#fff" opacity=".1"/><rect x="0" y="${gy - 4}" width="${W}" height="10" fill="${OL}"/>`;
  return s;
};
function car_s(x, y, c) { return `<g transform="translate(${x} ${y})"><rect x="-24" y="-18" width="48" height="18" rx="6" fill="${c}" stroke="${OL}" stroke-width="3"/><rect x="-12" y="-30" width="26" height="14" rx="4" fill="${c}" stroke="${OL}" stroke-width="3"/><circle cx="-13" cy="0" r="6" fill="#222"/><circle cx="13" cy="0" r="6" fill="#222"/></g>`; }

// ================================================================ BURGER RESTAURANT (McDonald's parodisi için) — logo ÇİZİLMEZ, isim düz yazı
// o.name: tabela yazısı (ör. "McDonald's"), o.t
BG.burgerExt = function (t = 0, o = {}) {
  const gy = 1500, name = o.name || 'BURGER';
  let s = `<rect width="${W}" height="${gy}" fill="#7fd0ff"/>` + cloud(200 + (t * 10) % 400, 200, .8) + cloud(760, 330, .6);
  s += `<rect y="${gy}" width="${W}" height="${H - gy}" fill="#4a4d55"/><path d="M0 ${gy + 160} L1080 ${gy + 160}" stroke="#fff" stroke-width="10" stroke-dasharray="60 40"/><rect y="${gy - 20}" width="${W}" height="26" fill="#cfd3d8" stroke="${OL}" stroke-width="4"/>`;
  s += tree(80, gy - 20, 1.1) + tree(1000, gy - 20, 1);
  // building
  s += `<rect x="150" y="${gy - 560}" width="780" height="540" fill="#e8302a" stroke="${OL}" stroke-width="8"/><path d="M120 ${gy - 560} L960 ${gy - 560} L930 ${gy - 640} L150 ${gy - 640}Z" fill="#c4221c" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/>`;
  s += `<rect x="150" y="${gy - 700}" width="780" height="110" rx="16" fill="#ffcc1a" stroke="${OL}" stroke-width="8"/><text x="540" y="${gy - 618}" font-family="Arial Black,'Liberation Sans',sans-serif" font-weight="900" font-size="84" text-anchor="middle" fill="#c4221c" stroke="${OL}" stroke-width="3">${name}</text>`;
  for (let i = 0; i < 3; i++) s += `<rect x="${190 + i * 250}" y="${gy - 470}" width="200" height="250" rx="10" fill="#bfe6ff" stroke="${OL}" stroke-width="6"/><path d="M${210 + i * 250} ${gy - 450} l60 0 l-60 80Z" fill="#fff" opacity=".5"/>`;
  s += `<rect x="440" y="${gy - 200}" width="200" height="180" fill="#9ad6ff" stroke="${OL}" stroke-width="7"/><path d="M540 ${gy - 200} L540 ${gy - 20}" stroke="${OL}" stroke-width="6"/><rect x="430" y="${gy - 214}" width="220" height="18" fill="#ffcc1a" stroke="${OL}" stroke-width="5"/>`;
  s += `<rect x="150" y="${gy - 140}" width="260" height="30" fill="#ffcc1a" stroke="${OL}" stroke-width="5"/><text x="280" y="${gy - 117}" font-family="Arial Black,sans-serif" font-weight="900" font-size="22" text-anchor="middle" fill="${OL}">DRIVE-THRU →</text>`;
  s += car_s(((t * 120) % 1300) - 100, gy + 90, '#2f7fd8').replace('translate(', 'scale(2.2) translate(').replace(/translate\(([-\d.]+) ([-\d.]+)\)/, (m, a, b) => `translate(${a / 2.2} ${b / 2.2})`);
  return s;
};
BG.burgerIn = function (t = 0, o = {}) {
  let s = `<rect width="${W}" height="${H}" fill="#fff3d6"/><rect width="${W}" height="520" fill="#ffd84a"/>`;
  for (let i = 0; i < 12; i++) s += `<rect x="${i * 90}" y="520" width="90" height="70" fill="${i % 2 ? '#e8302a' : '#fff'}"/>`;
  s += `<rect x="60" y="120" width="420" height="200" rx="14" fill="#2a1608" stroke="${OL}" stroke-width="6"/><text x="270" y="190" font-family="Arial Black,sans-serif" font-weight="900" font-size="44" text-anchor="middle" fill="#ffcc1a">MENU</text>` + [0, 1, 2].map(i => `<rect x="${90 + i * 130}" y="220" width="100" height="70" rx="10" fill="#ffcc1a"/><circle cx="${140 + i * 130}" cy="255" r="22" fill="#c86a2a"/>`).join('');
  s += `<rect x="600" y="120" width="420" height="200" rx="14" fill="#2a1608" stroke="${OL}" stroke-width="6"/><text x="810" y="${200}" font-family="Arial Black,sans-serif" font-weight="900" font-size="40" text-anchor="middle" fill="#fff">${o.name || 'BURGER'}</text><text x="810" y="270" font-family="Arial Black,sans-serif" font-weight="900" font-size="40" text-anchor="middle" fill="#ffcc1a">ORDER #${100 + Math.floor(t * 3)}</text>`;
  // chute from the ceiling + counter
  s += `<rect x="440" y="330" width="200" height="200" fill="#c8ced6" stroke="${OL}" stroke-width="7"/><rect x="460" y="500" width="160" height="40" fill="#8a9098" stroke="${OL}" stroke-width="5"/>`;
  s += `<rect x="0" y="1320" width="${W}" height="80" fill="#e8302a" stroke="${OL}" stroke-width="8"/><rect x="0" y="1400" width="${W}" height="520" fill="#c4221c" stroke="${OL}" stroke-width="8"/><rect x="0" y="1300" width="${W}" height="30" fill="#f2f2f2" stroke="${OL}" stroke-width="6"/>`;
  return s;
};
// paper bag: o.closed 0..1 (folding the top), o.label
export function bag({ x = 540, y = 1300, s = 1, closed = 0, rot = 0 } = {}) {
  const c = clamp(closed), fold = 70 * (1 - c);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-80 0 L80 0 L70 -170 L-70 -170Z" fill="#c8945a" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/><path d="M-70 -170 L70 -170 L${70 - c * 10} ${-170 - fold} L${-70 + c * 10} ${-170 - fold}Z" fill="#d8a46a" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>${c > .8 ? `<path d="M-60 -176 L60 -176" stroke="${OL}" stroke-width="6"/><rect x="-14" y="-190" width="28" height="22" rx="4" fill="#ffcc1a" stroke="${OL}" stroke-width="3"/>` : ''}<rect x="-30" y="-110" width="60" height="50" rx="8" fill="#e8302a" opacity=".85"/></g>`;
}
// "HUSS!" pop text: o.at (seconds into line) — pops & fades in 0.5 s
export function popText(lt, { x = 540, y = 700, text = 'HUSS!', at = 0, color = '#ffcc1a', size = 120 } = {}) {
  const k = (lt - at) / .5; if (k < 0 || k > 1) return '';
  const sc = k < .25 ? .4 + k / .25 * .8 : 1.2 - (k - .25) * .27, op = k > .7 ? (1 - k) / .3 : 1;
  return `<g transform="translate(${x} ${y}) scale(${sc}) rotate(-6)" opacity="${op}"><text x="0" y="0" font-family="Arial Black,'Liberation Sans',sans-serif" font-weight="900" font-size="${size}" text-anchor="middle" fill="${color}" stroke="${OL}" stroke-width="10" paint-order="stroke">${text}</text></g>`;
}
// bed (side view) for a lying actor
export function bed({ x = 540, y = 1400, s = 1, color = '#6aa0e8' } = {}) { return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-330" y="-160" width="40" height="200" rx="10" fill="#8a5a2c" stroke="${OL}" stroke-width="6"/><rect x="290" y="-110" width="40" height="150" rx="10" fill="#8a5a2c" stroke="${OL}" stroke-width="6"/><rect x="-300" y="-90" width="600" height="80" rx="16" fill="#fff" stroke="${OL}" stroke-width="6"/><rect x="-60" y="-110" width="340" height="70" rx="20" fill="${color}" stroke="${OL}" stroke-width="6"/><ellipse cx="-220" cy="-104" rx="70" ry="30" fill="#fff" stroke="${OL}" stroke-width="5"/></g>`; }
export function zzz(t, x, y) { return [0, 1, 2].map(i => { const k = (t * .6 + i / 3) % 1; return `<text x="${x + k * 80}" y="${y - k * 160}" font-family="Arial Black,sans-serif" font-weight="900" font-size="${40 + k * 40}" fill="#fff" stroke="${OL}" stroke-width="4" opacity="${1 - k}">Z</text>`; }).join(''); }
// tower construction cutaway: stages 0..1 -> dig, piles, raft, core, floors, glass, crane(0/1), sway (deg). Ground at gy.
export function towerBuild({ x = 540, gy = 1240, s = 1, dig = 1, piles = 1, raft = 1, core = 1, floors = 1, glass = 1, crane = 0, sway = 0, H = 1000, w = 220, simple = 0, t = 0 } = {}) {
  const c = v => Math.max(0, Math.min(1, v || 0)); let g = `<g transform="translate(${x} 0) scale(${s})" >`;
  const pitW = w + 120, pitD = 140 * c(dig);
  if (!simple) {
    g += `<rect x="${-pitW / 2}" y="${gy}" width="${pitW}" height="${pitD}" fill="#5a3416" stroke="${OL}" stroke-width="6"/>`;
    const np = 7; for (let i = 0; i < np; i++) { const px = -w / 2 + i * w / (np - 1), L2 = 420 * c(piles * np - i); if (L2 > 0) g += `<rect x="${px - 12}" y="${gy + pitD}" width="24" height="${L2}" fill="#9aa3ad" stroke="${OL}" stroke-width="5"/>`; }
    if (raft > 0) g += `<rect x="${-pitW / 2}" y="${gy + pitD - 120 * c(raft)}" width="${pitW}" height="${120 * c(raft)}" fill="#b9bec4" stroke="${OL}" stroke-width="6"/>`;
  }
  const base = simple ? gy : gy + pitD - 120 * c(raft);
  g += `<g transform="rotate(${sway} 0 ${base})">`;
  const coreH = (H + 120) * c(core); if (coreH > 0) g += `<rect x="-34" y="${base - coreH}" width="68" height="${coreH}" fill="#8e959c" stroke="${OL}" stroke-width="6"/>`;
  const fl = Math.floor(30 * c(floors)), fh = H / 30;
  for (let i = 0; i < fl; i++) { const yy = base - (i + 1) * fh, gl = c(glass * 30 - i); g += `<rect x="${-w / 2}" y="${yy}" width="${w}" height="${fh}" fill="${gl > 0.5 ? '#7fb8e6' : '#d6d9dc'}" stroke="${OL}" stroke-width="3"/>`; if (gl > .5) g += `<rect x="${-w / 2 + 10}" y="${yy + 6}" width="${w * .25}" height="${fh - 12}" fill="#e8f6ff" opacity=".6"/>`; }
  if (glass >= 1 && floors >= 1) g += `<path d="M-50 ${base - H} L50 ${base - H} L20 ${base - H - 80} L0 ${base - H - 220} L-20 ${base - H - 80}Z" fill="#cfd8e0" stroke="${OL}" stroke-width="6"/>`;
  if (crane) { const top = base - Math.max(fl * fh, coreH) - 40; g += `<path d="M${w / 2 + 40} ${gy} L${w / 2 + 40} ${top - 120}" stroke="#ffbe1a" stroke-width="26"/><path d="M${w / 2 + 40} ${top - 120} L${-w / 2 - 160} ${top - 120} M${w / 2 + 40} ${top - 120} L${w / 2 + 160} ${top - 120}" stroke="#ffbe1a" stroke-width="18"/><path d="M${-w / 2 - 100 + 60 * Math.sin(t)} ${top - 120} L${-w / 2 - 100 + 60 * Math.sin(t)} ${top - 30}" stroke="#333" stroke-width="5"/><rect x="${-w / 2 - 130 + 60 * Math.sin(t)}" y="${top - 30}" width="60" height="30" fill="#c0392b" stroke="${OL}" stroke-width="4"/>`; }
  return g + `</g></g>`;
}
