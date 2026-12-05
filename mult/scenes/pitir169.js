// mult/scenes/pitir169.js — "Kayıp Ördek Yavrusu Pıtır" 16:9 film (1920x1080). 2D flat, sıcak stil.
// Her sahne (lt, c) -> 1920x1080 SVG içeriği. c.words: kelime zamanları (sayma rozetleri ses ile hizalı).
const OL = '#2a1608';
const S = Math.sin;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => { k = cl(k); return k * k * (3 - 2 * k); };
const back = (k) => { k = cl(k); const c = 1.7; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const FONT = "Arial Black,'Liberation Sans','DejaVu Sans',sans-serif";

function wordAt(c, re, nth = 0) {
  const W = (c.words || []).filter(w => w.s >= c.line.s - 0.05 && w.s < c.line.e + 0.05);
  const hits = W.filter(w => re.test(w.w.toLocaleLowerCase('tr')));
  const h = hits[nth];
  return h ? h.s - c.line.s : null;
}
const sky = (id, a = '#7ec8f4', b = '#e4f6ff') => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#${id})"/>`;
const tree = (x, y, k = 1, c = '#3f9a42') => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-20" y="-150" width="40" height="160" fill="#7a4a1e" stroke="${OL}" stroke-width="6"/><circle cx="0" cy="-220" r="110" fill="${c}" stroke="${OL}" stroke-width="7"/><circle cx="-50" cy="-250" r="42" fill="#5ab85a"/></g>`;
const house = (x, y, k = 1, wall = '#f2e2c4', roof = '#b8462e') => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-170" y="-240" width="340" height="240" fill="${wall}" stroke="${OL}" stroke-width="8"/><path d="M-200 -236 L0 -390 L200 -236Z" fill="${roof}" stroke="${OL}" stroke-width="8"/><rect x="-130" y="-190" width="80" height="80" fill="#9ad0f4" stroke="${OL}" stroke-width="6"/><rect x="40" y="-150" width="90" height="150" fill="#8a4a1e" stroke="${OL}" stroke-width="7"/></g>`;
const fence = (y) => { let s = `<rect x="0" y="${y + 8}" width="1920" height="16" fill="#e8dcc0" stroke="${OL}" stroke-width="4"/>`; for (let i = 0; i < 22; i++) s += `<rect x="${i * 92}" y="${y - 50}" width="24" height="110" rx="5" fill="#f4ead4" stroke="${OL}" stroke-width="5"/>`; return s; };
const gras = (y) => `<rect x="0" y="${y}" width="1920" height="${1080 - y}" fill="#6fb04a" stroke="${OL}" stroke-width="6"/>`;
function duckling(x, y, s = 1, t = 0, o = {}) {
  const bob = o.still ? 0 : Math.abs(S(t * 9 + x)) * 7, tr = o.tremble ? S(t * 60) * 4 : 0, f = o.flip ? -1 : 1, col = o.color || '#ffd43a';
  return `<g transform="translate(${x + tr} ${y - bob}) scale(${s * f} ${s})"><ellipse cy="8" rx="60" ry="13" fill="#000" opacity=".15"/><path d="M-58 -30 Q-70 -80 -20 -86 L30 -84 Q70 -70 62 -30 Q56 6 0 8 Q-52 6 -58 -30Z" fill="${col}" stroke="${OL}" stroke-width="6"/><circle cx="34" cy="-112" r="40" fill="${col}" stroke="${OL}" stroke-width="6"/><path d="M66 -112 L104 -104 Q108 -96 66 -96Z" fill="#ff8a1a" stroke="${OL}" stroke-width="5"/><circle cx="48" cy="-122" r="9" fill="${OL}"/><circle cx="51" cy="-125" r="3" fill="#fff"/><path d="M-10 6 l-8 14 h20 M20 6 l-6 14 h20" stroke="#ff8a1a" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
}
function duck(x, y, s = 1, t = 0) { // anne ördek (3D değil, 2D)
  const bob = S(t * 2 + x) * 5;
  return `<g transform="translate(${x} ${y + bob}) scale(${s})"><path d="M-150 -40 Q-170 -120 -60 -130 L80 -126 Q150 -110 140 -40 Q130 10 0 14 Q-140 10 -150 -40Z" fill="#9a6a3e" stroke="${OL}" stroke-width="7"/><path d="M70 -120 Q60 -190 100 -220" stroke="${OL}" stroke-width="44" fill="none" stroke-linecap="round"/><path d="M70 -120 Q60 -190 100 -220" stroke="#8a5a32" stroke-width="32" fill="none" stroke-linecap="round"/><circle cx="110" cy="-226" r="46" fill="#8a5a32" stroke="${OL}" stroke-width="7"/><path d="M148 -226 L198 -216 Q204 -204 148 -204Z" fill="#f2a01a" stroke="${OL}" stroke-width="6"/><circle cx="124" cy="-238" r="9" fill="${OL}"/></g>`;
}
const boot = (x, y, s = 1, wob = 0) => `<g transform="translate(${x} ${y}) rotate(${wob}) scale(${s})"><path d="M-60 -200 L40 -200 L40 -60 Q110 -50 120 0 L-60 0Z" fill="#d8302a" stroke="${OL}" stroke-width="8"/><rect x="-68" y="-214" width="116" height="26" rx="8" fill="#b02018" stroke="${OL}" stroke-width="7"/></g>`;
function badge(n, x, y, lt, at, sc = 1) {
  if (at == null || lt < at) return '';
  const k = back((lt - at) / 0.3) * sc;
  return `<g transform="translate(${x} ${y}) scale(${k})"><circle r="58" fill="#ffcc1a" stroke="${OL}" stroke-width="8"/><text y="24" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="68" fill="${OL}">${n}</text></g>`;
}
function pop(text, x, y, lt, at, size = 120) {
  if (at == null || lt < at || lt > at + 1.4) return '';
  const k = back((lt - at) / 0.25), o = 1 - cl((lt - at - 1.0) / 0.4);
  return `<g transform="translate(${x} ${y}) scale(${k}) rotate(-6)" opacity="${o}"><text text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${size}" fill="#ffcc1a" stroke="${OL}" stroke-width="12" paint-order="stroke">${text}</text></g>`;
}
// Elif 2D karakter: pembe-sarı yağmurluk, kırmızı çizme; konuşmaz
function elif(c, x, y, s = 1, pose = 'idle') {
  const a = pose === 'cheer' ? -40 : pose === 'walk' ? S(c.t * 8) * 8 : 0;
  return c.actor({ id: 'elif', x, y, s, pose, face: pose === 'cheer' ? 'laugh' : 'happy', walk: pose === 'walk' ? c.lt * 7 : null }) + (a ? '' : '');
}
function murat(c, x, y, s = 1, speaking = false) {
  return c.actor({ id: 'murat', x, y, s, pose: speaking ? 'talk' : 'idle', face: 'happy' });
}

// ---------- sahneler ----------
export function gardenBoot(lt, c) { // 1 çizme, Vak!
  const vak = wordAt(c, /^vak/) ?? c.dur * 0.7;
  const wob = lt > vak - 0.6 ? S(lt * 40) * 5 * cl(1 - (lt - vak) / 0.3) : 0;
  let s = sky('g1') + house(420, 560, 1.0) + house(1400, 540, 0.9, '#e8d0b0', '#8a5a3a') + gras(660) + fence(700);
  s += elif(c, 520, 980, 1.15, lt > vak ? 'cheer' : 'idle');
  s += boot(1100, 950, 1.5, wob) + boot(980, 960, 1.5, 0);
  if (lt > vak) s += duckling(1120, 690, 0.85, c.t, { still: 1 });
  s += pop('VAK!', 1150, 520, lt, vak);
  return s;
}
export function gardenOut(lt, c) { // çizmeden yavru çıkar, titrer
  let s = sky('g2', '#9ad8ff', '#fff4d8') + house(420, 560, 1.0) + house(1400, 540, 0.9, '#e8d0b0', '#8a5a3a') + gras(660) + fence(700);
  s += elif(c, 420, 1000, 1.2, 'idle') + boot(1100, 960, 1.4, 0);
  const k = ease(lt / 1.2);
  s += duckling(lerp(1080, 1140, k), lerp(820, 830, k) - S(cl(lt / 1.2) * Math.PI) * 100, 1.2, c.t, { tremble: lt > 1.3, flip: true, still: lt < 1.2 });
  return s;
}
export function path(lt, c) { // orman yolu, tüyleri takip
  let s = sky('p1') + tree(260, 480, 1.1) + tree(1700, 460, 1.2) + house(1000, 520, 0.7) + gras(600);
  s += `<path d="M760 1080 Q930 720 1000 600 L1080 600 Q1140 720 1260 1080Z" fill="#e2cfa0" stroke="${OL}" stroke-width="6"/>`;
  const F = [[1040, 880], [1080, 760], [1180, 640]]; const at = [wordAt(c, /^bir/), wordAt(c, /^iki/), wordAt(c, /^üç/)];
  F.forEach(([x, y], i) => { s += `<path transform="translate(${x} ${y}) rotate(${20 - i * 20}) scale(1.4)" d="M0 -60 Q34 -20 10 50 Q-30 10 0 -60Z" fill="#fffdf4" stroke="${OL}" stroke-width="5"/>`; s += badge(i + 1, x + 120, y - 60, lt, at[i]); });
  s += duckling(lerp(900, 1040, cl(lt / c.dur)), lerp(900, 800, cl(lt / c.dur)), 0.9, c.t, { flip: false });
  s += elif(c, lerp(520, 760, cl(lt / c.dur)), 1000, 1.0, 'walk');
  return s;
}
export function forestSquirrel(lt, c) {
  let s = sky('f1', '#9fd8f0', '#e6f7ff') + tree(180, 560, 1.4, '#2f8a3a') + tree(1700, 540, 1.5, '#2f8a3a') + tree(960, 420, 0.9) + gras(640);
  s += `<path d="M960 1080 Q980 900 1000 640 L1060 640 Q1040 900 1100 1080Z" fill="#e2cfa0" stroke="${OL}" stroke-width="6"/>`;
  s += `<g transform="translate(1260 470)"><path d="M-60 0 Q0 -70 60 0 Q0 20 -60 0Z" fill="#8a5a2a" stroke="${OL}" stroke-width="5"/><circle cx="-10" cy="-38" r="36" fill="#c8842a" stroke="${OL}" stroke-width="6"/><ellipse cx="6" cy="-30" rx="20" ry="28" fill="#f2d8a0"/></g>`;
  s += elif(c, 700, 980, 1.0, 'idle') + murat(c, 1260, 920, 1.0, true);
  return s;
}
export function karabas(lt, c) { // Karabaş uyur, sessizce geçerler
  let s = sky('k1', '#a8d8f0', '#f2fbff') + tree(160, 560, 1.2) + tree(1720, 540, 1.2) + gras(640);
  s += `<path d="M700 1080 L800 700 L1100 700 L1220 1080Z" fill="#e2cfa0" stroke="${OL}" stroke-width="6"/>`;
  s += `<g transform="translate(980 880) scale(1.3)"><ellipse cx="0" cy="0" rx="180" ry="80" fill="#8a6a3a" stroke="${OL}" stroke-width="8"/><circle cx="-160" cy="-30" r="60" fill="#8a6a3a" stroke="${OL}" stroke-width="7"/><path d="M-200 -58 l-20 -40 l30 20Z" fill="#8a6a3a" stroke="${OL}" stroke-width="6"/><path d="M-120 -30 q20 -6 20 6 q-20 6 -20 -6" stroke="${OL}" stroke-width="4" fill="none"/></g>`;
  const tipping = cl((lt - 2) / 3);
  s += elif(c, lerp(360, 880, ease(cl(lt / c.dur))), 1000, 1.0, 'walk') + murat(c, lerp(260, 820, ease(cl(lt / c.dur))) + 120, 1010, 0.95, false);
  s += duckling(lerp(340, 900, ease(cl(lt / c.dur))) + 80, 1010, 0.6, c.t, { flip: false, still: 1 });
  s += pop('Zzz', 1150, 620, lt, 2, 90);
  return s;
}
export function stream(lt, c) { // dere, taş taş geçiş, Murat şapka
  let s = sky('s1', '#8ad0f0', '#e8f8ff') + tree(160, 520, 1.1, '#2f8a3a') + tree(1760, 500, 1.2, '#2f8a3a') + gras(600);
  s += `<path d="M0 760 Q960 700 1920 780 L1920 960 Q960 900 0 980Z" fill="#4aa0d8" stroke="${OL}" stroke-width="7"/>`;
  const ST = [[300, 860], [560, 830], [820, 860], [1080, 820], [1340, 850]];
  ST.forEach(([x, y]) => s += `<ellipse cx="${x}" cy="${y}" rx="90" ry="30" fill="#a8a8a0" stroke="${OL}" stroke-width="6"/>`);
  const k = cl((lt - 1.2) / (c.dur - 1.6)), seg = k * 4, i = Math.min(3, Math.floor(seg)), f = seg - i;
  const [x0, y0] = ST[i], [x1, y1] = ST[i + 1];
  s += elif(c, lerp(x0, x1, ease(f)), lerp(y0, y1, ease(f)) + 120 - S(f * Math.PI) * 60, 0.9, 'carry');
  if (lt > c.dur * 0.6) s += `<g transform="translate(1600 880)"><path d="M-60 0 L60 0 L40 -40 L-40 -40Z" fill="#fff" stroke="${OL}" stroke-width="5"/></g>`;
  s += pop('Bir, iki, üç, dört, beş!', 960, 240, lt, wordAt(c, /^bir/), 90);
  return s;
}
export function lake(lt, c) { // göl, sazlar, anne ördek ve yavrular
  let s = sky('l1', '#6ec0f4', '#f0fbff') + tree(160, 480, 1.0, '#2f8a3a') + tree(1760, 480, 1.1, '#2f8a3a') + gras(560);
  s += `<path d="M-20 700 Q960 620 1940 720 L1940 980 Q960 1040 -20 960Z" fill="#3e94d0" stroke="${OL}" stroke-width="7"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${200 + i * 260} ${820 + (i % 3) * 60} q30 -12 60 0" stroke="#cdeeff" stroke-width="6" fill="none"/>`;
  for (let i = 0; i < 8; i++) s += `<path d="M${1400 + i * 30} ${780 + (i % 2) * 20} L${1400 + i * 30} 680" stroke="#3a7a2a" stroke-width="10"/><ellipse cx="${1400 + i * 30}" cy="${660}" rx="8" ry="26" fill="#8a5a2a" stroke="${OL}" stroke-width="4"/>`;
  const emerge = ease(lt / 1.2);
  s += duck(lerp(1600, 1280, emerge), 880, 0.85, c.t);
  const words = [/^bir/, /^iki/, /^üç/, /^dört/, /^beş/];
  for (let i = 0; i < 5; i++) { const x = lerp(1450, 600 + i * 120, emerge), y = 900 + (i % 2) * 20; s += duckling(x, y, 0.65, c.t, { flip: true }); s += badge(i + 1, x, y - 140, lt, wordAt(c, words[i]), 0.7); }
  const pAt = wordAt(c, /^pıtır/) ?? c.dur * 0.8;
  const pk = ease((lt - pAt + 0.8) / 0.8);
  s += duckling(lerp(180, 600 + 5 * 120 - 80, pk), lerp(980, 900, pk), 0.65, c.t, { flip: true, flap: pk < 1 });
  s += badge(6, lerp(180, 600 + 5 * 120 - 80, pk), 800, lt, pAt, 0.7);
  s += elif(c, 160, 1000, 1.0, lt > pAt ? 'cheer' : 'idle');
  return s;
}
export function morning(lt, c) { // ertesi sabah, bütün aile
  let s = sky('m1', '#9ad8ff', '#fff4d8') + house(420, 560, 1.0) + house(1400, 540, 0.9, '#e8d0b0', '#8a5a3a') + gras(660) + fence(700);
  s += `<circle cx="1700" cy="160" r="110" fill="#fff2a0" stroke="#ffd860" stroke-width="10"/>`;
  s += elif(c, 420, 1000, 1.15, lt > c.dur * 0.55 ? 'cheer' : 'idle');
  const k = ease(lt / (c.dur * 0.7));
  s += duck(lerp(1700, 1200, k), 900, 0.7, c.t);
  for (let i = 0; i < 6; i++) s += duckling(lerp(1500 + i * 60, 700 + (i % 3) * 120, k), 960 + Math.floor(i / 3) * 80, 0.55, c.t, { flip: true });
  s += pop('VAK!', 960, 260, lt, wordAt(c, /^ses/));
  return s;
}
export function finale(lt, c) { // son: 7 ördek sayılır
  let s = sky('e1', '#9ad8ff', '#fff4d8') + gras(640) + fence(700);
  for (let i = 0; i < 7; i++) s += duckling(360 + i * 180, 880 + (i % 2) * 40, 0.7, c.t, { flip: false, color: i === 0 ? '#ffe04a' : '#ffd43a' });
  const at = [wordAt(c, /^bir/), wordAt(c, /^iki/), wordAt(c, /^üç/), wordAt(c, /^dört/), wordAt(c, /^beş/), wordAt(c, /^altı/), wordAt(c, /^yedi/)];
  for (let i = 0; i < 7; i++) s += badge(i + 1, 360 + i * 180, 720, lt, at[i], 0.75);
  s += elif(c, 1600, 1000, 1.1, 'cheer');
  return s;
}
