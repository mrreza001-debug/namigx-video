import json
exec(open('work/n1612/script.py').read())
for name, S in [('n16_cb', CB), ('n16_gz', GZ), ('n16_guc', GUC)]:
    assert sum(1 for _, s, _ in S if s) <= 2
    out = [dict(id=i, style=s, text=t, mode='style' if s else 'prompt') for i, s, t in S]
    json.dump(dict(ref='voices/namiq_tr_ref3_raw.wav', lang='tr', steps=30, cfg=1.6, ref_af='highpass=f=70,lowpass=f=12000,adeclick', post_af='highpass=f=60,adeclick,deesser=i=0.15', mode='prompt', lines=out), open(f'jobs/vox2/{name}.json', 'w'), ensure_ascii=False, indent=1)
    print(name, len(S), sum(len(t.split()) for _, _, t in S), 'words')
