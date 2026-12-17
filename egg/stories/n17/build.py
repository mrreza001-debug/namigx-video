# build.py — assemble story.js from helpers of d14 + d16's tail + the n16 and n17 pieces
import re
src = open('stories/d14/story.js').read().split('\n')
helpers = '\n'.join(src[28:61])
def block(start, lines):
    i = next(k for k, l in enumerate(lines) if l.startswith("  makeSet('%s'" % start))
    j = next(k for k in range(i, len(lines)) if lines[k].startswith('  }, '))
    return '\n'.join(lines[i:j+1])
d16s = open('stories/d16/_sets.js').read().split('\n')
n16s = open('stories/n16/_sets.js').read().split('\n')
reuse = '\n'.join([block(n, src) for n in ['yatak', 'yatakGece', 'mutfak', 'sokak', 'park']] + [block(n, d16s) for n in ['ayna', 'karakol', 'cadde', 'aksam']] + [block('salon', n16s)])
reuse = reuse.replace("'YENİ PROJE: RENK?'", "'HAFTALIK PROJE'").replace("sign(g, 'POLİS KARAKOLU', 0, 3.7, -5.7, 3.6, '#1c2a52')", "sign(g, 'ÇALIŞMA ODASI', 0, 3.7, -5.7, 3.0, '#2f6a5a')")
i = next(k for k, l in enumerate(src) if l.startswith('function makeCat'))
j = next(k for k, l in enumerate(src) if l.startswith('export async function setup'))
cat = '\n'.join(src[i:j])
r = lambda f: open('stories/n17/' + f).read()
def sub(s, a, b):
    assert a in s, a[:60]
    return s.replace(a, b, 1)
T = open('stories/d16/_props_tail.js').read() + '\n' + open('stories/d16/_tail.js').read()
T = sub(T, "const pool = {};", r('_props16.js') + "\n" + r('_props.js') + "\nconst pool = {};")
T = sub(T, "if (p.k === 'paper') paperDraw", "animProp(o, p, set, t);\n    if (p.k === 'paper') paperDraw")
T = sub(T, "const book = BOOK[ctx.variant], L = ctx.data.lines, i = lineAt(t), ln = L[i], sh = book[ln.id];", "const book = BOOK[ctx.variant], L = ctx.data.lines, i = lineAt(t), ln = L[i]; let sh = book[ln.id];")
T = sub(T, "const short = ctx.variant !== 'long';", "const short = ctx.variant !== 'zaman';")
T = sub(T, "const u = clamp((t - b0) / (b1 - b0)), tl = t - b0, set = sets[sh.s], env = set.env, x0 = set.x;", """let s0 = b0, s1 = b1;
  if (sh.seq) { const all = (t - b0) / (b1 - b0); let k = 0; while (k + 1 < sh.seq.length && sh.seq[k + 1][0] <= all) k++; s0 = b0 + sh.seq[k][0] * (b1 - b0); s1 = k + 1 < sh.seq.length ? b0 + sh.seq[k + 1][0] * (b1 - b0) : b1; sh = sh.seq[k][1]; }
  const u = clamp((t - s0) / (s1 - s0)), tl = t - s0, set = sets[sh.s], env = set.env, x0 = set.x;""")
T = sub(T, "if (sh.cat) at.cat = { x: sh.cat[0], z: sh.cat[1], top: .85 };", "if (sh.cat) at.cat = { x: sh.cat[0], z: sh.cat[1], top: .85 };\n  if (sh.at) Object.assign(at, sh.at);")
T = sub(T, "const dur = b1 - b0, step = short ? 1.9 : 3.6", "const dur = s1 - s0, step = short ? 1.9 : 3.0")
T = sub(T, "cat.position.set(x0 + sh.cat[0], 0, sh.cat[1]);", "cat.position.set(x0 + sh.cat[0], sh.catY ? sh.catY(u) : 0, sh.cat[1]);")
T = sub(T, "now = { sh, x0, u, at, ln };", "now = { sh, x0, u, at, ln, tl };")
# --- frozen time: the stopped world goes blue and pale, only Arda keeps his colour
T = sub(T, "let tint = env.tint; if (sh.dim) tint = [.66, .68, .9];", "let tint = env.tint; if (sh.dim) tint = [.66, .68, .9]; if (p.frozen) tint = [tint[0] * .62, tint[1] * .76, tint[2] * 1.06];")
T = sub(T, "sat: 1.12,", "sat: sh.freeze ? .62 : 1.12,")
T = re.sub(r"const KEY = new Set\(\[.*?\]\);", "const KEY = new Set(['altın','dişin','yüzük','zengin','su','kedin','anne','sabun','eldivenini','lokma','yalan','tuzlu','uyuyakaldım','yamuk','okumadım','beğenmedim','saklayacağım','tuzu','varsın','zaman','zamanı','durdurdun','saksı','uyumak','elmaları','şapkası','donmuş','akmıyor','olmuyor','yay','tık','saksıyı','düğmeye','güzel','yardım']);", T, flags=re.S)
T = sub(T, "if (!ctx.nocap && !ctx.cover) captions(g, t, U);", """if (!ctx.cover) {
    if (sh.freeze) { const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .42, W / 2, H / 2, Math.max(W, H) * .68); gr.addColorStop(0, 'rgba(120,190,255,0)'); gr.addColorStop(1, 'rgba(120,190,255,.34)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (sh.label) pill(g, sh.label, W / 2, H * (land ? .11 : .13), (land ? 64 : 66) * U, now.tl, '#ffffff', sh.freeze ? '#1f4a9a' : '#b8202e');
    if (sh.card) card(g, sh.card, now.tl, U);
  }
  if (!ctx.nocap && !ctx.cover) captions(g, t, U);""")
T = sub(T, "size = (land ? 112 : 118) * U;", "size = (land ? 112 : 118) * U; g.font = `${size}px Cap`; size *= Math.min(1, W * .88 / Math.max(...lines.map(s => g.measureText(s).width)));")
T = sub(T, "const lines = ctx.data.cover", "let lines = ctx.data.cover")
T += r('_hud.js')
open('stories/n17/story.js', 'w').write('\n'.join([r('_head.js'), helpers, 'function buildSets() {', reuse, r('_sets.js'), '}', cat, r('_shots.js'), T]))
