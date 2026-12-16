# build.py — assemble story.js from helpers of d14 + d16's tail + the n16 pieces
import re
src = open('stories/d14/story.js').read().split('\n')
helpers = '\n'.join(src[28:61])
def block(start, lines):
    i = next(k for k, l in enumerate(lines) if l.startswith("  makeSet('%s'" % start))
    j = next(k for k in range(i, len(lines)) if lines[k].startswith('  }, '))
    return '\n'.join(lines[i:j+1])
d16s = open('stories/d16/_sets.js').read().split('\n')
reuse = '\n'.join([block(n, src) for n in ['yatak', 'yatakGece', 'mutfak', 'sokak', 'park']] + [block(n, d16s) for n in ['ayna', 'cadde', 'aksam', 'pazar']])
reuse = reuse.replace("'YENİ PROJE: RENK?'", "'HAFTALIK PROJE'")
i = next(k for k, l in enumerate(src) if l.startswith('function makeCat'))
j = next(k for k, l in enumerate(src) if l.startswith('export async function setup'))
cat = '\n'.join(src[i:j])
r = lambda f: open('stories/n16/' + f).read()
def sub(s, a, b):
    assert a in s, a[:60]
    return s.replace(a, b, 1)
T = open('stories/d16/_props_tail.js').read() + '\n' + open('stories/d16/_tail.js').read()
# --- new props
T = sub(T, "const pool = {};", r('_props.js') + "\nconst pool = {};")
T = sub(T, "if (p.k === 'paper') paperDraw", "animProp(o, p, set, t);\n    if (p.k === 'paper') paperDraw")
# --- sequences, extra anchors, cat height
T = sub(T, "const book = BOOK[ctx.variant], L = ctx.data.lines, i = lineAt(t), ln = L[i], sh = book[ln.id];", "const book = BOOK[ctx.variant], L = ctx.data.lines, i = lineAt(t), ln = L[i]; let sh = book[ln.id];")
T = sub(T, "const short = ctx.variant !== 'long';", "const short = ctx.variant !== 'guc';")
T = sub(T, "const u = clamp((t - b0) / (b1 - b0)), tl = t - b0, set = sets[sh.s], env = set.env, x0 = set.x;", """let s0 = b0, s1 = b1;
  if (sh.seq) { const all = (t - b0) / (b1 - b0); let k = 0; while (k + 1 < sh.seq.length && sh.seq[k + 1][0] <= all) k++; s0 = b0 + sh.seq[k][0] * (b1 - b0); s1 = k + 1 < sh.seq.length ? b0 + sh.seq[k + 1][0] * (b1 - b0) : b1; sh = sh.seq[k][1]; }
  const u = clamp((t - s0) / (s1 - s0)), tl = t - s0, set = sets[sh.s], env = set.env, x0 = set.x;""")
T = sub(T, "if (sh.cat) at.cat = { x: sh.cat[0], z: sh.cat[1], top: .85 };", "if (sh.cat) at.cat = { x: sh.cat[0], z: sh.cat[1], top: .85 };\n  if (sh.at) Object.assign(at, sh.at);")
T = sub(T, "const dur = b1 - b0, step = short ? 1.9 : 3.6", "const dur = s1 - s0, step = short ? 1.9 : 3.2")
T = sub(T, "cat.position.set(x0 + sh.cat[0], 0, sh.cat[1]);", "cat.position.set(x0 + sh.cat[0], sh.catY ? sh.catY(u) : 0, sh.cat[1]);")
T = sub(T, "now = { sh, x0, u, at, ln };", "now = { sh, x0, u, at, ln, tl };")
# --- overlay: labels, timer, CTA card, caption keywords per video
T = re.sub(r"const KEY = new Set\(\[.*?\]\);", "const KEY = new Set(['cumhurbaşkanı','yirmi','dört','saatin','acil','aç','çorba','ekmek','tehlikeli','güvenle','pazartesileri','salıları','boyasız','kalıcı','kararı','görünmezsin','kimse','görünmez','uçan','topu','seni','otobüse','doğum','günü','buradayım','kremadan','gülümseme','bulduk']);", T, flags=re.S)
T = sub(T, "if (sh.many) sh.many.forEach", "if (sh.many) sh.many.forEach")
T = sub(T, "if (!ctx.nocap && !ctx.cover) captions(g, t, U);", """if (!ctx.cover) {
    if (sh.label) pill(g, sh.label, W / 2, H * (land ? .11 : .13), (land ? 64 : 66) * U, now.tl, '#ffffff', '#b8202e');
    if (sh.timer) pill(g, sh.timer(u), W / 2, H * (land ? .22 : .205), (land ? 72 : 82) * U, 9, '#ffe14a', '#1a1030');
    if (sh.card) card(g, sh.card, now.tl, U);
  }
  if (!ctx.nocap && !ctx.cover) captions(g, t, U);""")
T = sub(T, "size = (land ? 112 : 118) * U;", "size = (land ? 112 : 118) * U; g.font = `${size}px Cap`; size *= Math.min(1, W * .88 / Math.max(...lines.map(s => g.measureText(s).width)));")
T = sub(T, "const lines = ctx.data.cover", "let lines = ctx.data.cover")
T += r('_hud.js')
open('stories/n16/story.js', 'w').write('\n'.join([r('_head.js'), helpers, 'function buildSets() {', reuse, r('_sets.js'), '}', cat, r('_shots.js'), T]))
