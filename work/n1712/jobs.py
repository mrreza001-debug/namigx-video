import json
exec(open('work/n1712/script.py').read())
base = json.load(open('jobs/vox2/ornek_qaqaA.json')); base['cfg'] = 1.6   # style lines 1.6; prompt lines use 1.8 inside vox2
for k, S in dict(alt=ALT, dogru=DOGRU, zaman=ZAMAN).items():
    assert sum(1 for _, s, _ in S if s) <= 3
    lines = [dict(id=i, style=s, text=t, mode='style' if s else 'prompt') for i, s, t in S]
    st = [l for l in lines if l['mode'] == 'style']
    for l in st[2:]: l['mode'], l['style'] = 'prompt', ''   # en fazla 2 duygulu satır
    json.dump(dict(base, lines=lines), open(f'jobs/vox2/n17_{k}.json', 'w'), ensure_ascii=False, indent=1)
    print(k, len(lines), sum(len(t.split()) for _, _, t in S), 'words', [l['id'] for l in lines if l['mode'] == 'style'])
