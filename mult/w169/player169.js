// 16:9 (1920x1080) oynatıcı: sahneler src/story/<id>.json içindeki scene.custom ile mult/scenes/pitir169.js'ten gelir.
import * as L from '../lib.js';
import { rbx } from '../rbx.js';
const q = new URLSearchParams(location.search);
const tl = await (await fetch(q.get('tl'))).json();
const custom = await import('/' + tl.scenes_js.replace(/^\//, ''));
const fps = tl.fps || 30, root = document.getElementById('stage');
window.DURATION = tl.total / fps;
const looks = tl.looks || {};
const FONT = "Arial Black,'Liberation Sans','DejaVu Sans',sans-serif";
function envAt(t) { const e = tl.env || []; return e[Math.floor(t * fps)] || 0; }
function actorSvg(a, t, lt, line) {
  const look = looks[a.id] || {};
  const x = a.x ?? 960, y = a.y ?? 900, s = a.s ?? 1;
  const speaking = line.speaker === a.id;
  const st = { t, pose: a.pose || (speaking ? 'talk' : 'idle'), face: a.face || 'neutral', flip: a.flip, mouth: speaking ? Math.min(1, envAt(t) * 2.2) : 0, walk: a.walk ? lt * 7 : null, look: 0, tilt: 0, holdR: null, holdL: null };
  return `<g transform="translate(${x} ${y}) scale(${s})">${rbx(look, { ...st, noShadow: false })}</g>`;
}
function subs(t) {
  const W = tl.words || []; if (!W.length || t > W[W.length - 1].e + 0.4) return '';
  let i = W.findIndex(w => t >= w.s && t < w.e); if (i < 0) { i = W.findIndex(w => w.s > t) - 1; if (i < 0) return ''; }
  const st = Math.floor(i / 6) * 6, chunk = W.slice(st, st + 6);
  const fs = 56;
  const txt = chunk.map((w, j) => { const on = st + j === i; return `<tspan dx="${j ? 16 : 0}" fill="${on ? '#000' : '#FFF'}" stroke="${on ? '#FFF' : '#000'}" font-size="${on ? Math.round(fs * 1.1) : fs}">${w.w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</tspan>`; }).join(' ');
  return `<text xml:space="preserve" x="960" y="1010" text-anchor="middle" font-family="${FONT}" font-weight="900" stroke-width="12" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;
}
window.renderAt = (t) => {
  const lines = tl.lines; let li = lines.findIndex(l => t >= l.s && t < l.e); if (li < 0) li = lines.length - 1;
  const line = lines[li], sc = line.scene || {}, lt = t - line.s, dur = Math.max(0.3, line.e - line.s), k = L.clamp(lt / dur);
  const fn = custom[sc.custom];
  const body = fn ? fn(lt, { t, k, dur, line, L, looks, words: tl.words || [], actor: (a) => actorSvg(a, t, lt, line) }) : '';
  const fade = li === 0 ? Math.max(0, 1 - t / 0.25) : 0;
  root.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" style="filter:brightness(1.06) saturate(1.2)">${body}${subs(t)}<rect width="1920" height="1080" fill="#000" opacity="${fade}"/></svg>`;
  return li;
};
window.ready = document.fonts.ready.then(() => true);
