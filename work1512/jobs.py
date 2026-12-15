import json
exec(open('work1512/script.py').read())
def chunks(l, n): return [l[i:i+n] for i in range(0, len(l), n)]
def emit(name, lines):
    out = []
    for i, s, t in lines:
        p = s.startswith('p:')
        out.append(dict(id=i, style='' if p else s, text=t, mode='prompt' if p else 'style'))
    json.dump(dict(ref='voices/namiq_tr_ref3_raw.wav', lang='tr', steps=30, cfg=1.6, lines=out), open(f'jobs/vox2/{name}.json', 'w'), ensure_ascii=False, indent=1)
for k, c in enumerate(chunks(_base, 6)): emit(f'L{k:02d}_1512', c)
for k, c in enumerate(chunks(ADDED, 7)): emit(f'X{k}_1512', c)
for k, c in enumerate(chunks(EXTRA, 5)): emit(f'E{k}_1512', c)
print(len(LONG), sum(len(x[2].split()) for x in LONG))
