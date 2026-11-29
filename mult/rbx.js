// mult/rbx.js — ORIGINAL blocky "Roblox-inspired" avatar (Namiq 29 Kasım: karakter referans prompt'u).
// No Roblox logo/brand, not the default yellow/blue/green avatar. Pseudo-3D boxes with soft shading.
// Feet at (0,0), up is negative. Standard adult ≈ 640 px tall at s=1.
//
// PROPORTIONS (1 unit U = 110 px, R6-like rigid limbs, no elbows/knees):
//   legs 2U tall × 1U wide (two legs = torso width) · torso 2U × 2U, depth 1U
//   arms 1U × 2U, hang flush beside torso, pivot at the shoulder centre
//   head 1.5U wide × 1.3U tall (bigger than classic for phone readability), corner radius .3U, small neck gap
//   face: eyes at 45% of head height, ±20% width; mouth at 72%
// BUILDS: kid (short legs/torso, big head) · teen · adult · tall · heavy · slim · old (hunch, grey)
// VIEWS: st.view = '3q' (default, slight right side visible) | 'front' | 'side' | 'back'
// FACES (16): neutral happy laugh sad cry angry scared surprised shock confused nervous embarrassed excited disgust exhausted determined evil (+dollar, shy, think, tired, talk aliases)
// POSES: idle talk explain point wave cheer shock scared cry angry think shrug sad tired embarrassed excited disgust determined evil
//        hold carry phone pray stop fight walk run jump fall sit lookup lookdown pickup facepalm hug eat
import { OL, shade, clamp, S, Cc, R, uid } from './lib.js';

const U = 110;
const BUILD = {
  kid: { leg: 1.35, tor: 1.55, tw: 1.85, head: 1.18, arm: 1.45, aw: .9 },
  teen: { leg: 1.8, tor: 1.85, tw: 1.95, head: 1.05, arm: 1.85, aw: .95 },
  adult: { leg: 2, tor: 2, tw: 2, head: 1, arm: 2, aw: 1 },
  tall: { leg: 2.4, tor: 2.1, tw: 2, head: 1, arm: 2.15, aw: 1 },
  heavy: { leg: 1.9, tor: 2, tw: 2.6, head: 1.04, arm: 1.95, aw: 1.12 },
  slim: { leg: 2.1, tor: 2, tw: 1.75, head: 1, arm: 2, aw: .85 },
  old: { leg: 1.9, tor: 1.95, tw: 2, head: 1, arm: 1.95, aw: 1 },
};
const SHINE = `<defs><linearGradient id="rbxShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".45" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient><linearGradient id="rbxSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>`;
const SW = 6; // outline width

// pseudo-3D box: front face (x,y,w,h); side face to the right and top face if d>0
function box(x, y, w, h, c, d = 0, rx = 10, extra = '', top = true) {
  const dx = d * .5, dy = d * .28;
  let s = '';
  if (d > 0) {
    s += `<path d="M${x + w - 2} ${y + rx * .3} L${x + w + dx} ${y - dy + rx * .3} L${x + w + dx} ${y + h - dy - rx * .3} L${x + w - 2} ${y + h - rx * .3}Z" fill="${shade(c, -.3)}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    if (top) s += `<path d="M${x + rx * .5} ${y + 1} L${x + dx + rx * .5} ${y - dy} L${x + w + dx} ${y - dy} L${x + w - 2} ${y + 1}Z" fill="${shade(c, .2)}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  }
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" stroke="${OL}" stroke-width="${SW}"/>`;
  s += `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="${Math.max(0, rx - 3)}" fill="url(#rbxShine)"/>`;
  return s + extra;
}

// ---------------------------------------------------------------- FACE
const FACE = {
  neutral: { eyes: 'dot', brow: [0, 0, 0], mouth: 'smile', m: .35 },
  happy: { eyes: 'dot', brow: [-4, -4, 6], mouth: 'grin', m: 1 },
  laugh: { eyes: 'arc', brow: [-6, -6, 10], mouth: 'laugh', m: 1, tears: 'joy' },
  sad: { eyes: 'down', brow: [18, 18, 0], mouth: 'frown', m: .8 },
  cry: { eyes: 'squeeze', brow: [22, 22, 2], mouth: 'wail', m: 1, tears: 'stream' },
  angry: { eyes: 'narrow', brow: [-24, -24, -6], mouth: 'teeth', m: 1, vein: 1 },
  scared: { eyes: 'wide', brow: [20, 20, 14], mouth: 'wavy', m: 1, sweat: 1, pale: 1 },
  surprised: { eyes: 'wide', brow: [-4, -4, 16], mouth: 'o', m: .5 },
  shock: { eyes: 'huge', brow: [-6, -6, 24], mouth: 'o', m: 1 },
  confused: { eyes: 'dot', brow: [12, -16, 6], mouth: 'squiggle', m: 1, q: 1 },
  nervous: { eyes: 'side', brow: [16, 16, 6], mouth: 'wavy', m: .5, sweat: 1 },
  embarrassed: { eyes: 'away', brow: [14, 14, 2], mouth: 'smallwavy', m: .6, blush: 1 },
  excited: { eyes: 'star', brow: [-6, -6, 14], mouth: 'grin', m: 1.2, sparkle: 1 },
  disgust: { eyes: 'squint', brow: [-18, 10, -2], mouth: 'tongue', m: 1, wrinkle: 1, green: 1 },
  exhausted: { eyes: 'half', brow: [10, 10, -4], mouth: 'flatopen', m: .4, bags: 1 },
  determined: { eyes: 'focus', brow: [-18, -18, -4], mouth: 'smirk', m: .7 },
  evil: { eyes: 'sly', brow: [-28, -28, -4], mouth: 'evil', m: 1 },
  dollar: { eyes: 'dollar', brow: [-6, -6, 12], mouth: 'grin', m: 1.1 },
};
const ALIAS = { talk: 'neutral', shy: 'embarrassed', think: 'confused', tired: 'exhausted', fear: 'scared', joy: 'happy', smile: 'happy' };

function face(L, f, st, hx, hy, hw, hh) {
  const F = FACE[ALIAS[f] || f] || FACE.neutral, t = st.t || 0;
  const cx = hx + hw / 2 + (st.view === 'side' ? hw * .28 : 0), ex = hw * (st.view === 'side' ? .0 : .2), ey = hy + hh * .45;
  const er = hw * .055, eh = hh * .1, seed = (L.seed || 0) * 777;
  const blink = F.eyes === 'dot' && ((t * 1000 + seed) % 3900) < 120;
  const look = st.lookX || 0;
  let s = '';
  const eyesX = st.view === 'side' ? [cx + hw * .12] : [cx - ex, cx + ex];
  if (L.pale && F.pale) s += `<rect x="${hx + 6}" y="${hy + 6}" width="${hw - 12}" height="${hh * .4}" rx="20" fill="#c8e4ff" opacity=".35"/>`;
  if (F.green) s += `<rect x="${hx + 6}" y="${hy + hh * .55}" width="${hw - 12}" height="${hh * .4}" rx="20" fill="#9ad06a" opacity=".3"/>`;
  eyesX.forEach((x, i) => {
    const side = i === 0 ? -1 : 1;
    switch (blink ? 'closed' : F.eyes) {
      case 'arc': s += `<path d="M${x - er * 1.6} ${ey + 4} Q${x} ${ey - eh * 1.2} ${x + er * 1.6} ${ey + 4}" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/>`; break;
      case 'closed': s += `<path d="M${x - er * 1.4} ${ey} Q${x} ${ey + 6} ${x + er * 1.4} ${ey}" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/>`; break;
      case 'squeeze': s += `<path d="M${x - er * 1.6} ${ey - 6} L${x + side * -er * .2} ${ey + 2} L${x + er * 1.6} ${ey - 6}" transform="rotate(${side * 6} ${x} ${ey})" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; break;
      case 'wide': s += `<ellipse cx="${x}" cy="${ey}" rx="${er * 1.7}" ry="${eh * 1.25}" fill="#fff" stroke="${OL}" stroke-width="4"/><circle cx="${x + S(t * 30) * 1.5}" cy="${ey}" r="${er * .65}" fill="${OL}"/>`; break;
      case 'huge': s += `<ellipse cx="${x}" cy="${ey}" rx="${er * 2.1}" ry="${eh * 1.55}" fill="#fff" stroke="${OL}" stroke-width="4"/><circle cx="${x}" cy="${ey}" r="${er * .5}" fill="${OL}"/>`; break;
      case 'narrow': s += `<path d="M${x - er * 1.5} ${ey - 2} L${x + er * 1.5} ${ey - 2} L${x + er * 1.1} ${ey + eh * .55} L${x - er * 1.1} ${ey + eh * .55}Z" fill="${OL}"/>`; break;
      case 'focus': s += `<ellipse cx="${x}" cy="${ey + 3}" rx="${er * 1.05}" ry="${eh * .62}" fill="${OL}"/><circle cx="${x + 3}" cy="${ey}" r="3" fill="#fff"/>`; break;
      case 'half': s += `<ellipse cx="${x}" cy="${ey + 4}" rx="${er * 1.1}" ry="${eh * .7}" fill="${OL}"/><rect x="${x - er * 1.6}" y="${ey - eh * 1.1}" width="${er * 3.2}" height="${eh * .95}" fill="${L.skin}"/><path d="M${x - er * 1.4} ${ey - 1} L${x + er * 1.4} ${ey - 1}" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`; break;
      case 'sly': s += `<path d="M${x - er * 1.6} ${ey - 3} L${x + er * 1.6} ${ey - 3 + side * -3} L${x + er} ${ey + eh * .45} L${x - er} ${ey + eh * .45}Z" fill="${OL}"/><circle cx="${x + er * .9}" cy="${ey + 2}" r="3" fill="#ff3b3b"/>`; break;
      case 'side': s += `<ellipse cx="${x}" cy="${ey}" rx="${er * 1.5}" ry="${eh * 1.05}" fill="#fff" stroke="${OL}" stroke-width="4"/><circle cx="${x + er * .8}" cy="${ey + 1}" r="${er * .75}" fill="${OL}"/>`; break;
      case 'away': case 'down': s += `<ellipse cx="${x + (F.eyes === 'away' ? -er * .6 : 0)}" cy="${ey + eh * .35}" rx="${er}" ry="${eh * .8}" fill="${OL}"/><circle cx="${x - er * .3}" cy="${ey + eh * .1}" r="3" fill="#fff"/>`; break;
      case 'star': { const r1 = er * 1.8, r2 = er * .8; let p = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r2 : r1; p += `${k ? 'L' : 'M'}${x + Math.cos(a) * rr} ${ey + Math.sin(a) * rr}`; } s += `<path d="${p}Z" fill="#ffcf1a" stroke="${OL}" stroke-width="4" stroke-linejoin="round" transform="rotate(${t * 40 % 72} ${x} ${ey})"/>`; break; }
      case 'squint': s += i === 0 ? `<path d="M${x - er * 1.5} ${ey - 4} L${x + er * 1.2} ${ey + 2} L${x - er * 1.5} ${ey + 8}" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : `<ellipse cx="${x}" cy="${ey + 2}" rx="${er * .9}" ry="${eh * .55}" fill="${OL}"/>`; break;
      case 'dollar': s += `<text x="${x}" y="${ey + eh * .7}" font-family="Arial Black,'Liberation Sans',sans-serif" font-weight="900" font-size="${eh * 2.4}" text-anchor="middle" fill="#2fb34a" stroke="${OL}" stroke-width="3">$</text>`; break;
      default: s += `<ellipse cx="${x + look * er * .5}" cy="${ey}" rx="${er}" ry="${eh}" fill="${OL}"/><circle cx="${x + look * er * .5 + er * .35}" cy="${ey - eh * .4}" r="${er * .38}" fill="#fff"/>`;
    }
    // eyebrows: brow = [angleL, angleR, raise]; positive angle = inner end up (sad/worried)
    const ang = (i === 0 ? F.brow[0] : -F.brow[1]), by = ey - eh * 1.75 - F.brow[2];
    if (L.brows !== 0) s += `<rect x="${x - er * 1.7}" y="${by - 5}" width="${er * 3.4}" height="${L.age === 'old' || L.build === 'old' ? 12 : 10}" rx="5" fill="${L.browColor || shade((L.hair && L.hair.color) || '#2a1a10', -.1)}" transform="rotate(${ang} ${x} ${by})"/>`;
  });
  // mouth
  const my = hy + hh * .72, mw = hw * .19, talk = clamp(st.mouth || 0), m = F.mouth;
  const lip = L.lipstick || OL;
  if (talk > .08 && !['laugh', 'wail', 'o'].includes(m)) {
    const o = 8 + talk * 26, curve = ['frown', 'wavy', 'smallwavy'].includes(m) ? -10 : 8;
    s += `<path d="M${cx - mw} ${my - 2} Q${cx} ${my - 2 + curve} ${cx + mw} ${my - 2} Q${cx + mw * .7} ${my + o} ${cx} ${my + o} Q${cx - mw * .7} ${my + o} ${cx - mw} ${my - 2}Z" fill="#6a1414" stroke="${lip}" stroke-width="5" stroke-linejoin="round"/><path d="M${cx - mw * .75} ${my} L${cx + mw * .75} ${my} L${cx + mw * .6} ${my + 7} L${cx - mw * .6} ${my + 7}Z" fill="#fff"/>${o > 24 ? `<ellipse cx="${cx}" cy="${my + o - 7}" rx="${mw * .4}" ry="6" fill="#e86a70"/>` : ''}`;
  } else switch (m) {
    case 'smile': s += `<path d="M${cx - mw} ${my} Q${cx} ${my + 16} ${cx + mw} ${my}" stroke="${lip}" stroke-width="7" fill="none" stroke-linecap="round"/>`; break;
    case 'grin': s += `<path d="M${cx - mw * 1.2} ${my - 6} L${cx + mw * 1.2} ${my - 6} Q${cx + mw} ${my + 30} ${cx} ${my + 30} Q${cx - mw} ${my + 30} ${cx - mw * 1.2} ${my - 6}Z" fill="#6a1414" stroke="${lip}" stroke-width="5" stroke-linejoin="round"/><path d="M${cx - mw * 1.05} ${my - 4} L${cx + mw * 1.05} ${my - 4} L${cx + mw * .9} ${my + 6} L${cx - mw * .9} ${my + 6}Z" fill="#fff"/><ellipse cx="${cx}" cy="${my + 22}" rx="${mw * .5}" ry="7" fill="#e86a70"/>`; break;
    case 'laugh': { const o = 40 + S(t * 14) * 6; s += `<path d="M${cx - mw * 1.3} ${my - 10} L${cx + mw * 1.3} ${my - 10} Q${cx + mw * 1.1} ${my + o} ${cx} ${my + o} Q${cx - mw * 1.1} ${my + o} ${cx - mw * 1.3} ${my - 10}Z" fill="#6a1414" stroke="${lip}" stroke-width="5" stroke-linejoin="round"/><path d="M${cx - mw * 1.15} ${my - 8} L${cx + mw * 1.15} ${my - 8} L${cx + mw} ${my + 3} L${cx - mw} ${my + 3}Z" fill="#fff"/><ellipse cx="${cx}" cy="${my + o - 10}" rx="${mw * .6}" ry="9" fill="#e86a70"/>`; break; }
    case 'frown': s += `<path d="M${cx - mw} ${my + 10} Q${cx} ${my - 8} ${cx + mw} ${my + 10}" stroke="${lip}" stroke-width="7" fill="none" stroke-linecap="round"/>`; break;
    case 'wail': { const o = 30 + S(t * 18) * 5; s += `<path d="M${cx - mw} ${my + 6} Q${cx} ${my - 12} ${cx + mw} ${my + 6} Q${cx + mw * .8} ${my + o} ${cx} ${my + o} Q${cx - mw * .8} ${my + o} ${cx - mw} ${my + 6}Z" fill="#6a1414" stroke="${lip}" stroke-width="5"/><path d="M${cx - mw * .6} ${my + 2} L${cx + mw * .6} ${my + 2}" stroke="#fff" stroke-width="6"/>`; break; }
    case 'teeth': s += `<rect x="${cx - mw * 1.1}" y="${my - 8}" width="${mw * 2.2}" height="24" rx="6" fill="#fff" stroke="${lip}" stroke-width="5"/><path d="M${cx - mw * 1.1} ${my + 4} L${cx + mw * 1.1} ${my + 4} M${cx - mw * .4} ${my - 8} L${cx - mw * .4} ${my + 16} M${cx + mw * .4} ${my - 8} L${cx + mw * .4} ${my + 16}" stroke="${OL}" stroke-width="3"/>`; break;
    case 'wavy': case 'smallwavy': { const k = m === 'wavy' ? 1 : .7; s += `<path d="M${cx - mw * k} ${my} q${mw * k / 4} -8 ${mw * k / 2} 0 t${mw * k / 2} 0 t${mw * k / 2} 0 t${mw * k / 2} 0" stroke="${lip}" stroke-width="6" fill="none" stroke-linecap="round"/>`; break; }
    case 'o': { const r = 10 + (F.m || .5) * 14; s += `<ellipse cx="${cx}" cy="${my + 4}" rx="${r * .8}" ry="${r}" fill="#6a1414" stroke="${lip}" stroke-width="5"/>`; break; }
    case 'squiggle': s += `<path d="M${cx - mw} ${my + 4} q${mw * .5} -12 ${mw} -2 t${mw} -6" stroke="${lip}" stroke-width="6" fill="none" stroke-linecap="round" transform="translate(${mw * .3} 0)"/>`; break;
    case 'tongue': s += `<path d="M${cx - mw} ${my + 2} L${cx - mw * .5} ${my - 6} L${cx} ${my + 2} L${cx + mw * .5} ${my - 6} L${cx + mw} ${my + 2}" stroke="${lip}" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M${cx + mw * .1} ${my + 1} q${mw * .25} 26 ${mw * .55} 0" fill="#e86a70" stroke="${OL}" stroke-width="4"/>`; break;
    case 'flatopen': s += `<rect x="${cx - mw * .7}" y="${my - 2}" width="${mw * 1.4}" height="10" rx="5" fill="#6a1414" stroke="${lip}" stroke-width="4"/>`; break;
    case 'smirk': s += `<path d="M${cx - mw * .8} ${my + 4} Q${cx + mw * .2} ${my + 10} ${cx + mw} ${my - 6}" stroke="${lip}" stroke-width="7" fill="none" stroke-linecap="round"/>`; break;
    case 'evil': s += `<path d="M${cx - mw * 1.2} ${my - 6} Q${cx} ${my + 22} ${cx + mw * 1.2} ${my - 6} Q${cx} ${my + 8} ${cx - mw * 1.2} ${my - 6}Z" fill="#6a1414" stroke="${lip}" stroke-width="5"/><path d="M${cx - mw * .5} ${my + 1} l6 7 l6 -7 M${cx + mw * .2} ${my + 1} l6 7 l6 -7" fill="#fff" stroke="#fff" stroke-width="2"/>`; break;
  }
  if (L.moustache) s += `<path d="M${cx - mw * 1.1} ${my - 10} Q${cx} ${my - 24} ${cx + mw * 1.1} ${my - 10} L${cx + mw * .9} ${my - 2} Q${cx} ${my - 12} ${cx - mw * .9} ${my - 2}Z" fill="${L.moustache}" stroke="${OL}" stroke-width="3"/>`;
  if (L.beard) s += `<path d="M${hx + 10} ${hy + hh * .55} Q${hx + 14} ${hy + hh + 10} ${cx} ${hy + hh + 14} Q${hx + hw - 14} ${hy + hh + 10} ${hx + hw - 10} ${hy + hh * .55} L${cx + mw * 1.3} ${my + 18} L${cx - mw * 1.3} ${my + 18}Z" fill="${L.beard}" opacity="${L.stubble ? .3 : .95}" stroke="${L.stubble ? 'none' : OL}" stroke-width="4"/>`;
  if (L.freckles) for (const k of [-1, 1]) for (let j = 0; j < 3; j++) s += `<circle cx="${cx + k * (hw * .26 + j * 7)}" cy="${my - 18 + (j % 2) * 6}" r="2.6" fill="${shade(L.skin, -.35)}"/>`;
  if (F.blush || L.blush) s += [-1, 1].map(k => `<ellipse cx="${cx + k * hw * .3}" cy="${my - 14}" rx="${hw * .07}" ry="${hh * .04}" fill="#ff6f7a" opacity="${F.blush ? .75 : .35}"/>`).join('');
  if (F.tears === 'stream') { const d = (t * 1.8) % 1; for (const x of eyesX) s += `<path d="M${x - 4} ${ey + 8} L${x - 8} ${hy + hh + 6}" stroke="#6cc4ff" stroke-width="12" stroke-linecap="round" opacity=".9"/><circle cx="${x - 9}" cy="${ey + 20 + d * 90}" r="7" fill="#9ad8ff"/>`; }
  if (F.tears === 'joy') for (const x of eyesX) s += `<path d="M${x + (x < cx ? -er * 2 : er * 2)} ${ey} q${x < cx ? -8 : 8} 14 0 20 q${x < cx ? 8 : -8} -6 0 -20Z" fill="#9ad8ff" stroke="${OL}" stroke-width="2"/>`;
  if (F.sweat) { const d = (t * .8) % 1; s += `<path d="M${hx + hw - 18} ${hy + 22 + d * 30} q-12 18 0 26 q12 -8 0 -26Z" fill="#9ad8ff" stroke="${OL}" stroke-width="3"/>`; }
  if (F.vein) s += `<path d="M${hx + hw - 40} ${hy + 18} l10 10 m6 -14 l-10 10 m14 4 l-10 -2" stroke="#e0302a" stroke-width="6" stroke-linecap="round"/>`;
  if (F.bags) for (const x of eyesX) s += `<path d="M${x - er * 1.3} ${ey + eh * 1.2} q${er * 1.3} 8 ${er * 2.6} 0" stroke="${shade(L.skin, -.35)}" stroke-width="4" fill="none"/>`;
  if (F.wrinkle) s += `<path d="M${cx - 10} ${ey + 4} l6 10 m14 -10 l-6 10" stroke="${shade(L.skin, -.4)}" stroke-width="4" stroke-linecap="round"/>`;
  if (L.age === 'old' || L.build === 'old') for (const x of eyesX) s += `<path d="M${x + (x < cx ? -er * 2.2 : er * 2.2)} ${ey - 6} l${x < cx ? -10 : 10} -4 m${x < cx ? 10 : -10} 10 l${x < cx ? -12 : 12} 0" stroke="${shade(L.skin, -.35)}" stroke-width="3.5" stroke-linecap="round"/>`;
  if (L.age === 'old' || L.build === 'old') s += `<path d="M${cx - mw * 1.6} ${my - 18} q-6 14 2 26 M${cx + mw * 1.6} ${my - 18} q6 14 -2 26 M${cx - hw * .2} ${hy + 22} l${hw * .4} 0" stroke="${shade(L.skin, -.3)}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  if (L.glasses) s += `<g fill="${L.sunglasses ? '#111' : 'rgba(200,230,255,.25)'}" stroke="#151515" stroke-width="6">${eyesX.map(x => `<rect x="${x - er * 2.2}" y="${ey - eh * 1.3}" width="${er * 4.4}" height="${eh * 2.5}" rx="12"/>`).join('')}${eyesX.length === 2 ? `<path d="M${eyesX[0] + er * 2.2} ${ey - 4} L${eyesX[1] - er * 2.2} ${ey - 4}" fill="none"/>` : ''}</g>`;
  if (F.q) s += `<text x="${hx + hw + 30}" y="${hy - 10}" font-family="Arial Black,sans-serif" font-weight="900" font-size="70" fill="#ffcf1a" stroke="${OL}" stroke-width="4">?</text>`;
  if (F.sparkle) s += [0, 1].map(k => { const x = hx + (k ? hw + 30 : -30), y = hy + 10 + k * 20, r = 16 + S(t * 8 + k) * 5; return `<path d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3}Z" fill="#fff6a0" stroke="${OL}" stroke-width="3"/>`; }).join('');
  return s;
}

// ---------------------------------------------------------------- HAIR / HATS
function hair(L, hx, hy, hw, hh, d, back) {
  const H = L.hair || {}, c = H.color || '#2a1a10', st = H.style || (L.gender === 'f' ? 'long' : 'short');
  if (st === 'bald' || st === 'none' || L.hat === 'headscarf') return { behind: '', front: st === 'bald' && (L.age === 'old' || L.build === 'old') ? `<path d="M${hx - 4} ${hy + hh * .3} l0 ${hh * .3} l14 0 l0 -${hh * .3}Z M${hx + hw + 4} ${hy + hh * .3} l0 ${hh * .3} l-14 0 l0 -${hh * .3}Z" fill="${c}" stroke="${OL}" stroke-width="4"/>` : '' };
  const dx = d * .5, dy = d * .28;
  let behind = '', front = '';
  // top cap block (always)
  const capH = back ? hh * .78 : (st === 'spiky' ? hh * .16 : hh * .2);
  front += box(hx - 4, hy - 10, hw + 8, capH + 10, c, d, Math.min(34, (capH + 10) / 2), '', true);
  if (back) front += `<path d="M${hx + 20} ${hy + capH * .5} q${hw * .3} 14 ${hw * .6} 0" stroke="${shade(c, .2)}" stroke-width="5" fill="none"/>`;
  if (!back) {
    if (st === 'short' || st === 'spiky' || st === 'curly' || st === 'mohawk') front += `<rect x="${hx - 6}" y="${hy + 10}" width="16" height="${hh * .38}" rx="6" fill="${c}" stroke="${OL}" stroke-width="4"/><rect x="${hx + hw - 10}" y="${hy + 10}" width="16" height="${hh * .38}" rx="6" fill="${c}" stroke="${OL}" stroke-width="4"/>`;
    if (st === 'side') front += `<path d="M${hx - 6} ${hy + capH} Q${hx + hw * .35} ${hy + capH + 30} ${hx + hw * .8} ${hy + capH - 4} L${hx + hw + 6} ${hy + capH - 6} L${hx + hw + 6} ${hy - 10} L${hx - 6} ${hy - 10}Z" fill="${c}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    if (st === 'spiky') for (let i = 0; i < 6; i++) front += `<path d="M${hx - 6 + i * (hw + 12) / 6} ${hy - 10} L${hx + 8 + i * (hw + 12) / 6} ${hy - 52 - (i % 2) * 14} L${hx + 22 + i * (hw + 12) / 6} ${hy - 10}Z" fill="${c}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`;
    if (st === 'curly') for (let i = 0; i < 6; i++) front += `<circle cx="${hx + 4 + i * hw / 5.2}" cy="${hy - 10 + (i % 2) * 6}" r="22" fill="${shade(c, .08)}" stroke="${OL}" stroke-width="4"/>`;
    if (st === 'mohawk') front += box(hx + hw * .38, hy - 70, hw * .24, 64, c, d * .4, 10);
    if (st === 'bun') front += box(hx + hw * .32, hy - 74, hw * .36, 56, c, d * .5, 18);
    if (st === 'fringe' || st === 'long' || st === 'ponytail' || st === 'bob') front += `<path d="M${hx - 6} ${hy + capH} L${hx + hw * .45} ${hy + capH + 22} L${hx + hw * .55} ${hy + capH} L${hx + hw + 6} ${hy + capH + 14} L${hx + hw + 6} ${hy - 8} L${hx - 6} ${hy - 8}Z" fill="${c}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`;
  }
  if (st === 'long') { behind += box(hx - 22, hy + 4, hw + 44, hh + 120, shade(c, -.08), d, 22); }
  if (st === 'bob') { behind += box(hx - 18, hy + 4, hw + 36, hh + 20, shade(c, -.08), d, 22); }
  if (st === 'ponytail') { behind += box(hx + hw + 4, hy + 20, 34, 140, shade(c, -.08), d * .4, 14) + `<rect x="${hx + hw}" y="${hy + 14}" width="44" height="20" rx="6" fill="${H.tie || '#ff4d7a'}" stroke="${OL}" stroke-width="4"/>`; }
  return { behind, front };
}
function hat(L, hx, hy, hw, hh, d) {
  const c = L.hatColor || '#c0392b';
  switch (L.hat) {
    case 'cap': return box(hx - 8, hy - 34, hw + 16, 50, c, d, 20) + `<path d="M${hx + hw * .3} ${hy + 14} L${hx + hw + 60} ${hy + 14} Q${hx + hw + 70} ${hy + 30} ${hx + hw + 50} ${hy + 34} L${hx + hw * .3} ${hy + 30}Z" fill="${shade(c, -.15)}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>${L.capText ? `<text x="${hx + hw / 2}" y="${hy + 6}" font-family="Arial Black,sans-serif" font-weight="900" font-size="26" text-anchor="middle" fill="${L.capTextColor || '#ffcf1a'}">${L.capText}</text>` : ''}`;
    case 'flatcap': return box(hx - 10, hy - 26, hw + 20, 36, c, d, 14) + `<path d="M${hx - 10} ${hy + 6} L${hx + hw + 34} ${hy + 6} L${hx + hw + 18} ${hy + 20} L${hx - 10} ${hy + 20}Z" fill="${shade(c, -.18)}" stroke="${OL}" stroke-width="5"/>`;
    case 'chef': return `<rect x="${hx + 6}" y="${hy - 110}" width="${hw - 12}" height="100" rx="40" fill="#fff" stroke="${OL}" stroke-width="6"/>` + box(hx - 4, hy - 30, hw + 8, 40, '#ffffff', d, 10);
    case 'beanie': return box(hx - 8, hy - 40, hw + 16, 62, c, d, 28) + `<rect x="${hx - 10}" y="${hy + 6}" width="${hw + 20}" height="22" rx="8" fill="${shade(c, -.15)}" stroke="${OL}" stroke-width="5"/>`;
    case 'hard': return `<path d="M${hx - 14} ${hy + 10} Q${hx + hw / 2} ${hy - 90} ${hx + hw + 14} ${hy + 10}Z" fill="${L.hatColor || '#ffcf1a'}" stroke="${OL}" stroke-width="6"/><rect x="${hx - 24}" y="${hy + 4}" width="${hw + 48}" height="16" rx="8" fill="${shade(L.hatColor || '#ffcf1a', -.15)}" stroke="${OL}" stroke-width="5"/>`;
    case 'crown': return `<path d="M${hx + 10} ${hy - 4} L${hx + 14} ${hy - 60} L${hx + hw * .3} ${hy - 30} L${hx + hw / 2} ${hy - 70} L${hx + hw * .7} ${hy - 30} L${hx + hw - 14} ${hy - 60} L${hx + hw - 10} ${hy - 4}Z" fill="#ffcf1a" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>`;
    case 'headscarf': return box(hx - 18, hy - 22, hw + 36, hh + 40, c, d, 40) + `<rect x="${hx + 8}" y="${hy + 14}" width="${hw - 16}" height="${hh - 6}" rx="26" fill="${L.skin}" stroke="${OL}" stroke-width="4"/>`;
    case 'pilot': return box(hx - 8, hy - 34, hw + 16, 46, L.hatColor || '#1a2a50', d, 12) + `<rect x="${hx + hw / 2 - 16}" y="${hy - 26}" width="32" height="22" rx="4" fill="#ffcf1a"/>`;
    default: return '';
  }
}


// ---------------------------------------------------------------- COOL GRAPHICS on tops (Namiq: "cool kofta", okul/streetwear)
// top.graphic: flame | bolt | smiley | galaxy | camo | checker | tiedye | controller | shark | star | varsity | stripes | drip | split | number | wave | dino
// top.g1/g2 = graphic colors, top.text = text/number (varsity, number)
export const GRAPHICS = ['flame', 'bolt', 'smiley', 'galaxy', 'camo', 'checker', 'tiedye', 'controller', 'shark', 'star', 'varsity', 'stripes', 'drip', 'split', 'number', 'wave', 'dino'];
function graphic(T, x, y, w, h, t = 0) {
  const g = T.graphic; if (!g) return '';
  const id = uid('cl'), cx = x + w / 2, cy = y + h * .5, g1 = T.g1 || '#ffcf1a', g2 = T.g2 || '#ff4d2e', F = "Arial Black,'Liberation Sans',sans-serif";
  let a = '';
  switch (g) {
    case 'flame': a = `<path d="M${x} ${y + h} L${x} ${y + h * .55} Q${x + w * .1} ${y + h * .35} ${x + w * .16} ${y + h * .55} Q${x + w * .22} ${y + h * .2} ${x + w * .34} ${y + h * .5} Q${x + w * .42} ${y + h * .1} ${x + w * .52} ${y + h * .48} Q${x + w * .62} ${y + h * .22} ${x + w * .7} ${y + h * .52} Q${x + w * .8} ${y + h * .28} ${x + w * .86} ${y + h * .56} Q${x + w * .94} ${y + h * .4} ${x + w} ${y + h * .58} L${x + w} ${y + h}Z" fill="${g2}" stroke="${OL}" stroke-width="5"/><path d="M${x} ${y + h} L${x} ${y + h * .75} Q${x + w * .18} ${y + h * .55} ${x + w * .3} ${y + h * .72} Q${x + w * .45} ${y + h * .45} ${x + w * .58} ${y + h * .7} Q${x + w * .75} ${y + h * .5} ${x + w} ${y + h * .76} L${x + w} ${y + h}Z" fill="${g1}"/>`; break;
    case 'bolt': a = `<path d="M${cx + 20} ${y + 24} L${cx - 46} ${cy + 10} L${cx - 2} ${cy + 10} L${cx - 24} ${y + h - 30} L${cx + 50} ${cy - 16} L${cx + 6} ${cy - 16}Z" fill="${g1}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>`; break;
    case 'smiley': a = `<circle cx="${cx}" cy="${cy}" r="${w * .24}" fill="${g1}" stroke="${OL}" stroke-width="6"/><ellipse cx="${cx - 16}" cy="${cy - 12}" rx="7" ry="12" fill="${OL}"/><ellipse cx="${cx + 16}" cy="${cy - 12}" rx="7" ry="12" fill="${OL}"/><path d="M${cx - 28} ${cy + 10} Q${cx} ${cy + 40} ${cx + 28} ${cy + 10}" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${cx + w * .16} ${cy - w * .2} l14 -14" stroke="${g2}" stroke-width="8" stroke-linecap="round"/>`; break;
    case 'galaxy': a = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1b1446"/><circle cx="${x + w * .3}" cy="${y + h * .35}" r="${w * .32}" fill="#6a2fb8" opacity=".7"/><circle cx="${x + w * .72}" cy="${y + h * .68}" r="${w * .3}" fill="#2f7fd8" opacity=".6"/>` + [...Array(14)].map((_, i) => `<circle cx="${x + ((i * 53) % w)}" cy="${y + ((i * 37) % h)}" r="${2 + (i % 3)}" fill="#fff" opacity="${.5 + .5 * Math.abs(S(t * 3 + i))}"/>`).join('') + `<circle cx="${cx + 20}" cy="${cy}" r="22" fill="${g1}" stroke="${OL}" stroke-width="4"/><ellipse cx="${cx + 20}" cy="${cy}" rx="40" ry="9" fill="none" stroke="${g2}" stroke-width="5" transform="rotate(-20 ${cx + 20} ${cy})"/>`; break;
    case 'camo': a = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${T.color}"/>` + [...Array(9)].map((_, i) => `<ellipse cx="${x + ((i * 71) % w)}" cy="${y + ((i * 47) % h)}" rx="${30 + (i % 3) * 10}" ry="${18 + (i % 2) * 10}" fill="${[g1, g2, shade(T.color, -.35)][i % 3]}" transform="rotate(${i * 37} ${x + ((i * 71) % w)} ${y + ((i * 47) % h)})"/>`).join(''); break;
    case 'checker': { const n = 6, c = w / n; for (let r = 0; r < Math.ceil(h / c); r++) for (let k = 0; k < n; k++) if ((r + k) % 2) a += `<rect x="${x + k * c}" y="${y + r * c}" width="${c}" height="${c}" fill="${g1}"/>`; break; }
    case 'tiedye': a = [...Array(6)].map((_, i) => `<circle cx="${cx}" cy="${cy}" r="${(6 - i) * w * .14}" fill="${['#ff4d7a', '#ffcf1a', '#3fd07a', '#2fb8ff', '#8a5cff', '#ff8a2e'][i]}"/>`).join(''); break;
    case 'controller': a = `<rect x="${cx - 62}" y="${cy - 30}" width="124" height="60" rx="30" fill="${g1}" stroke="${OL}" stroke-width="6"/><path d="M${cx - 38} ${cy} l20 0 M${cx - 28} ${cy - 10} l0 20" stroke="${OL}" stroke-width="7"/><circle cx="${cx + 26}" cy="${cy - 6}" r="7" fill="${g2}"/><circle cx="${cx + 40}" cy="${cy + 8}" r="7" fill="#3fd07a"/><text x="${cx}" y="${cy + 70}" font-family="${F}" font-weight="900" font-size="26" text-anchor="middle" fill="${g1}" stroke="${OL}" stroke-width="2">${T.text || 'GG'}</text>`; break;
    case 'shark': a = `<path d="M${x} ${y + h * .18} ${[...Array(8)].map((_, i) => `L${x + (i + .5) * w / 8} ${y + h * .34} L${x + (i + 1) * w / 8} ${y + h * .18}`).join(' ')} L${x + w} ${y} L${x} ${y}Z" fill="#fff" stroke="${OL}" stroke-width="4"/><circle cx="${x + w * .25}" cy="${y + h * .1}" r="9" fill="${OL}"/><circle cx="${x + w * .75}" cy="${y + h * .1}" r="9" fill="${OL}"/>`; break;
    case 'star': a = (() => { let p = ''; for (let k = 0; k < 10; k++) { const an = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? w * .12 : w * .27; p += `${k ? 'L' : 'M'}${cx + Math.cos(an) * rr} ${cy + Math.sin(an) * rr}`; } return `<path d="${p}Z" fill="${g1}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>`; })(); break;
    case 'varsity': a = `<text x="${x + w * .3}" y="${y + h * .45}" font-family="${F}" font-weight="900" font-size="${w * .34}" text-anchor="middle" fill="${g1}" stroke="${g2}" stroke-width="5" paint-order="stroke">${(T.text || 'N')[0]}</text>` + [0, 1, 2, 3, 4].map(i => `<circle cx="${cx + 4}" cy="${y + 26 + i * (h - 50) / 4}" r="6" fill="${g1}" stroke="${OL}" stroke-width="2"/>`).join('') + `<rect x="${x}" y="${y + h - 26}" width="${w}" height="26" fill="${g1}"/><rect x="${x}" y="${y + h - 18}" width="${w}" height="7" fill="${g2}"/>`; break;
    case 'stripes': a = [0, 1, 2].map(i => `<rect x="${x}" y="${y + h * .3 + i * 34}" width="${w}" height="18" fill="${i % 2 ? g2 : g1}"/>`).join(''); break;
    case 'drip': a = `<path d="M${x} ${y} L${x + w} ${y} L${x + w} ${y + h * .3} ${[...Array(6)].map((_, i) => `Q${x + w - (i + .5) * w / 6} ${y + h * (.42 + (i % 3) * .14)} ${x + w - (i + 1) * w / 6} ${y + h * .3}`).join(' ')} Z" fill="${g1}" stroke="${OL}" stroke-width="4"/>` + [...Array(3)].map((_, i) => `<ellipse cx="${x + w * (.2 + i * .3)}" cy="${y + h * (.55 + (i % 2) * .12)}" rx="7" ry="10" fill="${g1}" stroke="${OL}" stroke-width="3"/>`).join(''); break;
    case 'split': a = `<rect x="${cx}" y="${y}" width="${w / 2}" height="${h}" fill="${g1}"/><path d="M${cx} ${y} L${cx} ${y + h}" stroke="${OL}" stroke-width="4"/>`; break;
    case 'number': a = `<text x="${cx}" y="${cy + w * .16}" font-family="${F}" font-weight="900" font-size="${w * .48}" text-anchor="middle" fill="${g1}" stroke="${g2}" stroke-width="7" paint-order="stroke">${T.text || '23'}</text>`; break;
    case 'wave': a = [0, 1].map(i => `<path d="M${x} ${y + h * (.45 + i * .2)} ${[...Array(4)].map((_, k) => `q${w / 8} -24 ${w / 4} 0`).join(' ')}" stroke="${i ? g2 : g1}" stroke-width="16" fill="none"/>`).join(''); break;
    case 'dino': a = `<path d="M${cx - 50} ${cy + 40} Q${cx - 56} ${cy - 10} ${cx - 10} ${cy - 20} L${cx + 10} ${cy - 50} Q${cx + 50} ${cy - 54} ${cx + 52} ${cy - 30} Q${cx + 50} ${cy - 16} ${cx + 22} ${cy - 18} L${cx + 26} ${cy + 40}Z" fill="${g1}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><circle cx="${cx + 30}" cy="${cy - 38}" r="4" fill="${OL}"/>${[0, 1, 2].map(i => `<path d="M${cx - 40 + i * 16} ${cy - 10 - i * 4} l8 -16 l8 14" fill="${g2}" stroke="${OL}" stroke-width="3"/>`).join('')}`; break;
  }
  return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath></defs><g clip-path="url(#${id})">${a}</g>`;
}

// ---------------------------------------------------------------- CLOTHES on the torso front face
function torsoDeco(L, x, y, w, h) {
  const T = L.top || { type: 'tshirt', color: '#3f7fd0' }, c = T.color, mid = x + w / 2;
  let s = '';
  if (T.graphic) s += graphic(T, x, y, w, h, L._t || 0);
  switch (T.type) {
    case 'shirt': case 'blouse': s += `<path d="M${mid - 34} ${y} L${mid} ${y + 30} L${mid + 34} ${y} L${mid + 22} ${y + 34} L${mid} ${y + 26} L${mid - 22} ${y + 34}Z" fill="${shade(c, .35)}" stroke="${OL}" stroke-width="4"/><path d="M${mid} ${y + 30} L${mid} ${y + h}" stroke="${shade(c, -.25)}" stroke-width="4"/>` + [0, 1, 2].map(i => `<circle cx="${mid + 8}" cy="${y + 58 + i * 50}" r="6" fill="#fff" stroke="${OL}" stroke-width="2"/>`).join('') + (T.pocket !== 0 ? `<rect x="${x + 26}" y="${y + 54}" width="44" height="40" rx="5" fill="none" stroke="${shade(c, -.25)}" stroke-width="4"/>` : ''); break;
    case 'hoodie': s += `<path d="M${mid - 50} ${y + 2} Q${mid} ${y + 46} ${mid + 50} ${y + 2}" fill="${shade(c, -.2)}" stroke="${OL}" stroke-width="4"/><path d="M${mid - 14} ${y + 26} l-4 60 M${mid + 14} ${y + 26} l4 60" stroke="#f2f2f2" stroke-width="6" stroke-linecap="round"/>${T.graphic ? '' : `<path d="M${x + 30} ${y + h - 30} L${x + 46} ${y + h - 90} L${x + w - 46} ${y + h - 90} L${x + w - 30} ${y + h - 30}Z" fill="${shade(c, -.1)}" stroke="${OL}" stroke-width="4"/>`}`; break;
    case 'jacket': s += `<rect x="${mid - 34}" y="${y}" width="68" height="${h}" fill="${T.inner || '#f2f2f2'}" stroke="${OL}" stroke-width="4"/><path d="M${mid - 34} ${y} L${mid - 10} ${y + 60} M${mid + 34} ${y} L${mid + 10} ${y + 60}" stroke="${shade(c, -.3)}" stroke-width="6"/><path d="M${mid - 34} ${y} L${mid - 34} ${y + h} M${mid + 34} ${y} L${mid + 34} ${y + h}" stroke="${OL}" stroke-width="5"/><rect x="${x + 18}" y="${y + h - 70}" width="40" height="8" rx="3" fill="${shade(c, -.3)}"/><rect x="${x + w - 58}" y="${y + h - 70}" width="40" height="8" rx="3" fill="${shade(c, -.3)}"/>${T.zip ? `<path d="M${mid - 34} ${y + 10} l0 ${h - 20}" stroke="#ccc" stroke-width="3" stroke-dasharray="4 4"/>` : ''}`; break;
    case 'suit': s += `<path d="M${mid - 40} ${y} L${mid} ${y + 90} L${mid + 40} ${y}Z" fill="#f8f6f0" stroke="${OL}" stroke-width="4"/><path d="M${mid - 9} ${y + 6} L${mid - 14} ${y + 80} L${mid} ${y + 98} L${mid + 14} ${y + 80} L${mid + 9} ${y + 6}Z" fill="${T.tie || '#c0392b'}" stroke="${OL}" stroke-width="4"/><path d="M${mid - 40} ${y} L${mid - 58} ${y + 70} L${mid - 30} ${y + 76} L${mid} ${y + 120} M${mid + 40} ${y} L${mid + 58} ${y + 70} L${mid + 30} ${y + 76} L${mid} ${y + 120}" stroke="${shade(c, -.4)}" stroke-width="6" fill="none" stroke-linejoin="round"/>` + [0, 1].map(i => `<circle cx="${mid}" cy="${y + 140 + i * 34}" r="6" fill="${shade(c, -.4)}"/>`).join(''); break;
    case 'uniform': s += `<path d="M${mid - 34} ${y} L${mid} ${y + 30} L${mid + 34} ${y}" stroke="${shade(c, -.3)}" stroke-width="6" fill="none"/><rect x="${x}" y="${y + h * .62}" width="${w}" height="${T.stripe ? 22 : 0}" fill="${T.stripe || 'none'}"/>${T.badge ? `<rect x="${x + w - 82}" y="${y + 44}" width="60" height="30" rx="6" fill="#fff" stroke="${OL}" stroke-width="3"/><text x="${x + w - 52}" y="${y + 66}" font-family="Arial Black,sans-serif" font-size="18" font-weight="900" text-anchor="middle" fill="${OL}">${T.badge}</text>` : ''}`; break;
    case 'sweater': s += `<path d="M${mid - 34} ${y + 2} Q${mid} ${y + 30} ${mid + 34} ${y + 2}" stroke="${shade(c, -.25)}" stroke-width="10" fill="none"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${x + 12 + i * (w - 24) / 7} ${y + h - 24} l0 18" stroke="${shade(c, -.25)}" stroke-width="5"/>`).join('') + (T.pattern ? `<path d="M${x + 10} ${y + h * .45} ${[...Array(8)].map((_, i) => `l${(w - 20) / 8 / 2} -14 l${(w - 20) / 8 / 2} 14`).join(' ')}" stroke="${T.pattern}" stroke-width="7" fill="none"/>` : ''); break;
    case 'cardigan': s += `<rect x="${mid - 28}" y="${y}" width="56" height="${h}" fill="${T.inner || '#f0e6d0'}" stroke="${OL}" stroke-width="4"/>` + [0, 1, 2, 3].map(i => `<circle cx="${mid - 34}" cy="${y + 40 + i * 44}" r="7" fill="${shade(c, -.4)}" stroke="${OL}" stroke-width="2"/>`).join('') + `<rect x="${x + 16}" y="${y + h - 80}" width="44" height="40" rx="6" fill="${shade(c, -.1)}" stroke="${OL}" stroke-width="3"/>`; break;
    case 'dress': s += `<path d="M${mid - 34} ${y + 2} Q${mid} ${y + 34} ${mid + 34} ${y + 2}" stroke="${shade(c, -.25)}" stroke-width="6" fill="none"/><rect x="${x}" y="${y + h * .55}" width="${w}" height="16" fill="${shade(c, -.2)}"/>`; break;
    case 'vest': s += `<rect x="${mid - 30}" y="${y}" width="60" height="${h}" fill="${T.inner || '#fff'}" stroke="${OL}" stroke-width="4"/>`; break;
    default: s += `<path d="M${mid - 34} ${y + 2} Q${mid} ${y + 30} ${mid + 34} ${y + 2}" stroke="${shade(c, -.28)}" stroke-width="8" fill="none"/>`;
      if (T.print) s += `<text x="${mid}" y="${y + h * .55}" font-family="Arial Black,'Liberation Sans',sans-serif" font-weight="900" font-size="${T.printSize || 54}" text-anchor="middle" fill="${T.color2 || '#fff'}" stroke="${OL}" stroke-width="3">${T.print}</text>`;
      if (T.stripe) s += `<rect x="${x}" y="${y + h * .4}" width="${w}" height="26" fill="${T.stripe}"/>`;
  }
  if (L.apron) s += `<path d="M${x + 24} ${y + 40} L${x + w - 24} ${y + 40} L${x + w - 12} ${y + h + 60} L${x + 12} ${y + h + 60}Z" fill="${L.apron}" stroke="${OL}" stroke-width="5"/><path d="M${x + 24} ${y + 40} L${mid - 40} ${y} M${x + w - 24} ${y + 40} L${mid + 40} ${y}" stroke="${L.apron}" stroke-width="10"/>`;
  if (L.belt !== 0 && (L.bottom || {}).type !== 'skirt' && T.type !== 'dress') s += `<rect x="${x}" y="${y + h - 18}" width="${w}" height="18" fill="${L.belt || '#2b2018'}"/><rect x="${mid - 14}" y="${y + h - 20}" width="28" height="22" rx="3" fill="#d8c070" stroke="${OL}" stroke-width="3"/>`;
  return s;
}

// ---------------------------------------------------------------- POSES  [leftArm, rightArm] degrees outward-up (0 = hanging), f = foreshorten (arm toward camera)
// each entry: {a:[l,r], f:[l,r], lean, tilt, legs:[l,r], legf, bounce, shake}
const POSE = {
  idle: { a: [6, 6] }, stand: { a: [4, 4] },
  talk: { a: [8, 22], f: [1, .8] }, explain: { a: [30, 34], f: [.75, .75] },
  point: { a: [6, 90] }, wave: { a: [6, 160] }, cheer: { a: [165, 165], bounce: 1 }, excited: { a: [140, 140], bounce: 1.3 },
  shock: { a: [130, 130], lean: -5 }, surprised: { a: [40, 40], f: [.7, .7], lean: -3 }, scared: { a: [150, 150], f: [.55, .55], shake: 1, lean: -4 },
  cry: { a: [-165, -165], f: [.7, .7], tilt: 8 }, facepalm: { a: [6, -170], f: [1, .7], tilt: 6 },
  angry: { a: [24, 24], shake: .5, lean: 4 }, fight: { a: [-130, -130], f: [.5, .5], legs: [14, -14] },
  think: { a: [6, -150], f: [1, .55], tilt: -6 }, shrug: { a: [55, 55], f: [.7, .7], tilt: 6 }, confused: { a: [55, 55], f: [.7, .7], tilt: 8 },
  sad: { a: [2, 2], tilt: 10, lean: 3, slump: 1 }, tired: { a: [0, 0], tilt: 14, lean: 5, slump: 1 }, exhausted: { a: [0, 0], tilt: 14, lean: 5, slump: 1 },
  embarrassed: { a: [6, -160], f: [1, .7], tilt: 8 }, shy: { a: [-20, -20], tilt: 8 },
  disgust: { a: [6, 70], lean: -6, tilt: -8 }, stop: { a: [6, 90], f: [1, .45] },
  determined: { a: [20, 20], f: [.8, .8] }, evil: { a: [-24, -24], f: [.7, .7], tilt: 4 },
  hold: { a: [50, 50], f: [.5, .5] }, carry: { a: [60, 60], f: [.45, .45] }, phone: { a: [6, -140], f: [1, .45] },
  pray: { a: [-40, -40], f: [.6, .6], tilt: 6 }, hug: { a: [70, 70], f: [.5, .5] }, eat: { a: [6, -140], f: [1, .5] },
  pickup: { a: [6, 20], f: [1, .8], lean: 10 }, lookup: { a: [6, 6], tilt: -14 }, lookdown: { a: [6, 6], tilt: 14 },
  jump: { a: [160, 160], legs: [20, -20], bounce: 0 }, fall: { a: [120, 140], legs: [30, -40], body: 28, shake: .6 },
  sit: { a: [10, 10], sit: 1 }, laugh: { a: [16, 16], f: [.8, .8], bounce: .8, tilt: -6 },
};

export function rbx(look = {}, st = {}) {
  const L = { gender: 'm', skin: '#f0c296', ...look, _t: st.t || 0 };
  if (L.age === 'old' && !L.build) L.build = 'old';
  if (L.age === 'kid' && !L.build) L.build = 'kid';
  const B = BUILD[L.build || (L.age === 'teen' ? 'teen' : 'adult')] || BUILD.adult;
  const t = st.t || 0, view = st.view || '3q';
  let face_ = st.face || 'neutral';
  const poseName = st.pose || 'idle', P = POSE[poseName] || POSE.idle;
  const d = view === 'front' || view === 'back' ? 0 : U * .62;
  const SIDE = view === 'side';
  const tw = SIDE ? U * 1.05 * (B.tw / 2) * 1.4 : U * B.tw, th = U * B.tor, lh = U * B.leg, lw = tw / 2, aw = U * B.aw, al = U * B.arm, hw = U * (SIDE ? 1.22 : 1.5) * B.head, hh = U * 1.32 * B.head;
  const walking = st.walk != null, running = poseName === 'run' || st.run;
  const ph = walking ? st.walk : 0;
  const bounce = (P.bounce ? -Math.abs(S(t * 7)) * 22 * P.bounce : 0) + (walking ? -Math.abs(S(ph)) * (running ? 24 : 12) : 0) + (poseName === 'jump' ? -60 - Math.abs(S(t * 3)) * 40 : 0);
  const shake = P.shake ? S(t * 60) * 4 * P.shake : 0;
  const slump = P.slump ? 14 : 0, oldHunch = L.build === 'old' ? 8 : 0;
  const lean = (P.lean || 0) + (running ? 10 : 0) + (L.build === 'old' ? 5 : 0);
  const body = P.body || 0;
  const sit = P.sit || st.sit;
  const legY = sit ? -lh * .45 : -lh;
  let s = SHINE + `<g transform="scale(${st.flip ? -1 : 1} 1)">`;
  if (!st.noShadow) s += `<ellipse cx="${d * .3}" cy="4" rx="${tw * .75}" ry="20" fill="#1a0a02" opacity=".2"/>`;
  s += `<g transform="translate(${shake} ${bounce}) rotate(${body} 0 ${-lh})">`;
  // ---------- legs
  const B2 = L.bottom || { type: 'trousers', color: '#2f3b5c' }, pantsC = B2.color, legSkin = B2.type === 'shorts' || B2.type === 'skirt' || (L.top || {}).type === 'dress';
  const legSwing = (side) => walking ? S(ph + (side > 0 ? Math.PI : 0)) * (running ? 42 : 24) : (P.legs ? P.legs[side < 0 ? 0 : 1] : 0);
  const legsSvg = [-1, 1].map(side => {
    const px = SIDE ? side * 6 : side * lw / 2 + (side > 0 ? d * .12 : 0), a = legSwing(side), hl = sit ? lh * .5 : lh;
    let g = `<g transform="translate(${px} ${legY}) rotate(${-a})">`;
    const c = legSkin ? (L.tights || L.skin) : pantsC;
    const lw2 = SIDE ? tw * .8 : lw; g += box(-lw2 / 2 + 2, 0, lw2 - 4, hl, side < 0 && SIDE ? shade(c, -.2) : c, d * (side > 0 ? 1 : 0), 8, '', false);
    if (B2.type === 'shorts') g += box(-lw / 2 + 2, 0, lw - 4, hl * .38, pantsC, d * (side > 0 ? 1 : 0), 8, '', false);
    if (B2.type === 'jeans') g += `<path d="M${-lw / 2 + 14} 20 l0 ${hl - 50}" stroke="${shade(pantsC, .25)}" stroke-width="3" stroke-dasharray="8 6"/>`;
    if (L.socks && !legSkin) g += '';
    const sc = L.shoes || '#262626';
    g += box(-lw / 2 - 2, hl - 34, lw + 8, 38, sc, d * (side > 0 ? 1 : 0) * .8, 12, L.sneakers ? `<rect x="${-lw / 2 - 2}" y="${hl - 10}" width="${lw + 8}" height="12" rx="5" fill="#fff" stroke="${OL}" stroke-width="3"/>` : '', false);
    return g + `</g>`;
  });
  s += legsSvg[1] + legsSvg[0];
  // ---------- torso
  const ty = legY - th + slump * .4;
  s += `<g transform="rotate(${lean} 0 ${legY})">`;
  const skirt = B2.type === 'skirt' || B2.type === 'longskirt' || (L.top || {}).type === 'dress';
  if (skirt) { const sc = (L.top || {}).type === 'dress' ? L.top.color : pantsC, len = B2.type === 'longskirt' || L.build === 'old' ? lh * .8 : lh * .42; s += `<path d="M${-tw / 2} ${legY - 6} L${tw / 2} ${legY - 6} L${tw / 2 + 26} ${legY + len} L${-tw / 2 - 26} ${legY + len}Z" fill="${sc}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>${d ? `<path d="M${tw / 2} ${legY - 6} L${tw / 2 + d * .5} ${legY - 6 - d * .28} L${tw / 2 + d * .5 + 26} ${legY + len - d * .28} L${tw / 2 + 26} ${legY + len}Z" fill="${shade(sc, -.3)}" stroke="${OL}" stroke-width="${SW}"/>` : ''}`; }
  const back = view === 'back';
  const torsoC = (L.top || {}).color || '#3f7fd0';
  // arms behind (back view none)
  const armSvg = (side) => {
    let a = P.a[side < 0 ? 0 : 1], f = (P.f || [1, 1])[side < 0 ? 0 : 1];
    if (poseName === 'talk' && side > 0) a += S(t * 3.2) * 10;
    if (poseName === 'explain') a += S(t * 2.6 + side) * 10;
    if (poseName === 'wave' && side > 0) a += S(t * 9) * 18;
    if (poseName === 'laugh') a += S(t * 10) * 6;
    if (walking) { a = S(ph + (side > 0 ? 0 : Math.PI)) * (running ? 50 : 28); f = 1; }
    if (st.armR != null && side > 0) a = st.armR; if (st.armL != null && side < 0) a = st.armL;
    const rot = side < 0 ? a : -a;
    const px = SIDE ? 0 : side * (tw / 2 + aw / 2) + (side > 0 ? d * .5 : 0), py = ty + aw * .42 - (side > 0 ? d * .28 : 0);
    const top = L.top || {}, short = top.type === 'tshirt' || top.type === 'dress' || top.sleeves === 'short' || top.type === 'vest';
    const sleeveC = top.type === 'vest' ? (top.inner || '#fff') : (top.sleeve || torsoC);
    let g = `<g transform="translate(${px} ${py}) rotate(${rot}) scale(1 ${f})">`;
    const ad = side > 0 ? d * .8 : 0;
    g += box(-aw / 2, -aw * .42, aw, al, L.skin, ad, 10, '', true);
    g += box(-aw / 2, -aw * .42, aw, short ? al * .36 : al * .8, sleeveC, ad, 10, (short ? '' : `<rect x="${-aw / 2}" y="${-aw * .42 + al * .8 - 14}" width="${aw}" height="14" fill="${top.cuff || shade(sleeveC, -.2)}" stroke="${OL}" stroke-width="4"/>`) + (top.sleeveStripe ? `<rect x="${-aw / 2}" y="${-aw * .42 + al * .25}" width="${aw}" height="12" fill="${top.sleeveStripe}"/><rect x="${-aw / 2}" y="${-aw * .42 + al * .25 + 18}" width="${aw}" height="8" fill="${top.sleeveStripe}"/>` : ''), true);
    if (L.watch && side < 0) g += `<rect x="${-aw / 2}" y="${-aw * .42 + al * .82}" width="${aw}" height="14" fill="#333"/>`;
    if (L.nails && !short) g += '';
    const hold = side > 0 ? st.holdR : st.holdL;
    if (hold) g += `<g transform="translate(0 ${-aw * .42 + al + 10}) scale(1 ${1 / f}) rotate(${-rot})">${hold}</g>`;
    if (L.cane && side > 0) g += `<g transform="translate(0 ${-aw * .42 + al - 20}) rotate(${-rot})"><path d="M0 0 L0 ${-ty - al * .4}" stroke="#6a3a16" stroke-width="14" stroke-linecap="round"/><path d="M0 0 q0 -30 -30 -30" stroke="#6a3a16" stroke-width="14" fill="none" stroke-linecap="round"/></g>`;
    return g + `</g>`;
  };
  // arm raised up-and-inward (cry/think/phone…) must be drawn over the torso; others drawn after torso anyway
  const tilt = (P.tilt || 0) + S(t * 1.3) * 1.2 + (L.build === 'old' ? 4 : 0) + (st.tilt || 0);
  const hx = -hw / 2, hy = -hh - 10, headTf = `translate(${(d * .12)} ${ty - 6 + oldHunch}) rotate(${tilt} 0 0)`;
  const HR = hair(L, hx, hy, hw, hh, d, back);
  if (HR.behind && !back) s += `<g transform="${headTf}">${HR.behind}</g>`;
  if (SIDE) s += armSvg(-1);
  s += box(-tw / 2, ty, tw, th, torsoC, SIDE ? 0 : d, 12, back || SIDE ? '' : torsoDeco(L, -tw / 2, ty, tw, th));
  if (back && (L.top || {}).type === 'hoodie') s += `<path d="M${-tw / 2 + 30} ${ty + 4} Q0 ${ty + 70} ${tw / 2 - 30} ${ty + 4}" fill="${shade(torsoC, -.15)}" stroke="${OL}" stroke-width="5"/>`;
  // ---------- head
  let head = `<g transform="${headTf}">`;
  if (back) head += HR.behind;
  head += `<rect x="${-hw * .2}" y="-14" width="${hw * .4}" height="18" fill="${shade(L.skin, -.2)}" stroke="${OL}" stroke-width="4"/>`;
  if (L.hat === 'headscarf') head += hat(L, hx, hy, hw, hh, d);
  else head += box(hx, hy, hw, hh, L.skin, d, hw * .2);
  if (L.ears !== 0 && view !== 'front' && !back) head += '';
  if (!back) head += face(L, face_, st, hx, hy, hw, hh);
  head += HR.front;
  if (L.hat !== 'headscarf') head += hat(L, hx, hy, hw, hh, d);
  if (L.earrings) head += `<circle cx="${hx - 2}" cy="${hy + hh * .62}" r="7" fill="#ffcf1a" stroke="${OL}" stroke-width="3"/>`;
  head += `</g>`;
  s += head;
  s += (SIDE ? '' : armSvg(-1)) + armSvg(1);
  s += `</g></g></g>`;
  return s;
}
export const RBX_FACES = Object.keys(FACE);
export const RBX_POSES = Object.keys(POSE).concat(['walk', 'run']);
