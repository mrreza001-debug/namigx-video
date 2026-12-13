import subprocess, json, os, zipfile, io, glob
rels = json.loads(subprocess.check_output(['gh', 'api', 'repos/mrreza001-debug/namigx-video/releases?per_page=30']))
os.makedirs('voice', exist_ok=True); os.makedirs('zips', exist_ok=True)
for r in sorted([r for r in rels if '_1312' in r['tag_name']], key=lambda r: 'k10' in r['tag_name']):
    name = r['tag_name'].split('-')[1]
    z = f'zips/{name}.zip'
    if not os.path.exists(z):
        subprocess.run(['curl', '-sSL', '-o', z, r['assets'][0]['browser_download_url']], check=True)
    job = json.load(open(f'../jobs/vox2/{name}.json'))
    zf = zipfile.ZipFile(z); meta = json.loads(zf.read('meta.json'))
    for l, m in zip(job['lines'], meta):
        i = l['id']
        if i in ('k3', 'k5') and name != 'k10_1312': continue
        if i in ('i3', 'm8') and name != ('k21_1312' if i == 'i3' else 'k11_1312'): continue
        if i == 'c5' and name != 'k21_1312': continue
        open(f'voice/{i}.wav', 'wb').write(zf.read(f"line_{m['i']:02d}.wav"))
        json.dump(m, open(f'voice/{i}.json', 'w'), ensure_ascii=False)
ms = [(os.path.basename(f)[:-5], json.load(open(f))) for f in glob.glob('voice/*.json')]
print(len(ms), 'lines; low sim:')
for i, m in sorted(ms):
    wps = len(m['text'].split()) / m['dur']
    if m['sim'] < .9 or wps < 1.1 or wps > 4: print(i, round(m['sim'], 2), round(m['dur'], 1), '|', m['text'], '|', ' '.join(w[0] for w in m['words']))
print('mean wps', sum(len(m['text'].split()) for _, m in ms) / sum(m['dur'] for _, m in ms))
