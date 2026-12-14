import subprocess, json, os, zipfile, glob
rels = []
for p in (1, 2):
    rels += json.loads(subprocess.check_output(['gh', 'api', f'repos/mrreza001-debug/namigx-video/releases?per_page=100&page={p}']))
os.makedirs('voice', exist_ok=True); os.makedirs('zips', exist_ok=True)
for r in sorted([r for r in rels if '_1412' in r['tag_name'] and r['assets']], key=lambda r: r['created_at']):
    name = r['tag_name'].split('-')[1]; z = f"zips/{r['tag_name']}.zip"
    if not os.path.exists(z): subprocess.run(['curl', '-sSL', '-o', z, r['assets'][0]['browser_download_url']], check=True)
    job = json.load(open(f'../jobs/vox2/{name}.json')); zf = zipfile.ZipFile(z)
    if 'meta.json' not in zf.namelist(): continue
    for m in json.loads(zf.read('meta.json')):
        i = job['lines'][m['i']]['id']
        open(f'voice/{i}.wav', 'wb').write(zf.read(f"line_{m['i']:02d}.wav"))
        json.dump(m, open(f'voice/{i}.json', 'w'), ensure_ascii=False)
ms = [(os.path.basename(f)[:-5], json.load(open(f))) for f in glob.glob('voice/*.json')]
print(len(ms), 'lines; suspicious:')
for i, m in sorted(ms):
    wps = len(m['text'].split()) / m['dur']
    if m['sim'] < .9 or wps < 1.1 or wps > 4: print(i, round(m['sim'], 2), round(m['dur'], 1), '|', m['text'], '|', ' '.join(w[0] for w in m['words']))
