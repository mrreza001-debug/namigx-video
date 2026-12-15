import json, os
exec(open('work1612cb/script.py').read())
os.makedirs('jobs/vox2', exist_ok=True)
def emit(name, lines):
    out = [dict(id=i, style='' if s.startswith('p:') else s, text=t, mode='prompt' if s.startswith('p:') else 'style') for i, s, t in lines]
    json.dump(dict(ref='voices/namiq_tr_ref3_raw.wav', lang='tr', steps=30, cfg=1.6, ref_af='highpass=f=70,lowpass=f=12000,adeclick', post_af='highpass=f=60,adeclick,deesser=i=0.15', lines=out), open(f'jobs/vox2/{name}.json', 'w'), ensure_ascii=False, indent=1)
for k in range(0, len(SHORT), 2): emit(f'cb16_{k // 2}', SHORT[k:k + 2])
