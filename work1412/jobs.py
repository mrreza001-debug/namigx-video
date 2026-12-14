import json, sys
exec(open('work1412/script.py').read())
def chunks(l, n): return [l[i:i+n] for i in range(0, len(l), n)]
def emit(name, lines):
    json.dump(dict(ref='voices/namiq_tr_ref_raw.wav', lang='tr', lines=[dict(id=i, style=s, text=t) for i, s, t in lines]), open(f'jobs/vox2/{name}.json', 'w'), ensure_ascii=False, indent=1)
for k, c in enumerate(chunks(LONG, 6)): emit(f'L{k:02d}_1412', c)
for k, c in enumerate(chunks(ELEC, 3)): emit(f'E{k}_1412', c)
