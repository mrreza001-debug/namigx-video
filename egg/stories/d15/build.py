src = open('stories/d14/story.js').read().split('\n')
helpers = '\n'.join(src[28:61])            # sets table, env presets, room/sign/candle helpers
def block(start):
    i = next(k for k, l in enumerate(src) if l.startswith("  makeSet('%s'" % start))
    j = next(k for k in range(i, len(src)) if src[k].startswith('  }, '))
    return '\n'.join(src[i:j+1])
reuse = '\n'.join(block(n) for n in ['yatak', 'mutfak', 'sokak', 'dolmus', 'ofis', 'park', 'parkGece'])
reuse = reuse.replace("'YENİ PROJE: RENK?'", "'HAFTALIK PROJE'")
import re as _re
reuse = _re.sub(r"    for \(const x of \[-1\.2, 1\.15\]\) \{.*\}\n", "    for (const x of [-1.45, 1.5]) { rbox(g, .5, .025, .36, '#e8dcc0', x, .875, -.8); rbox(g, .4, .02, .3, '#3a6ac0', x, .895, -.82, .008); }\n", reuse)
i = next(k for k, l in enumerate(src) if l.startswith('function makeCat'))
j = next(k for k, l in enumerate(src) if l.startswith('export async function setup'))
cat = '\n'.join(src[i:j])
tail = open('stories/d15/_tail.js').read()
head = open('stories/d15/_head.js').read()
shots = open('stories/d15/_shots.js').read()
extra = open('stories/d15/_sets.js').read()
open('stories/d15/story.js', 'w').write('\n'.join([head, helpers, 'function buildSets() {', reuse, extra, '}', cat, shots, tail]))
