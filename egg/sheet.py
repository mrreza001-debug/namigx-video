# sheet.py <v> <w> <h> <frac> [ids...] — stills of the given lines (all by default) into /tmp/s15/<v>_<n>.jpg
import json, sys, subprocess, os
v, w, h, fr = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]); ids = sys.argv[5:]
d = json.load(open(f'stories/d15/data_{v}.json')); L = [l for l in d['lines'] if not ids or l['id'] in ids]
ts = [f"{l['start'] + (l['end'] - l['start']) * fr:.2f}" for l in L]
os.makedirs('/tmp/s15', exist_ok=True)
n = 24 if w > h else 12
env = dict(os.environ, CHROME_PATH='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
for k in range(0, len(ts), n):
    out = f'/tmp/s15/{v}_{k // n}.jpg'
    subprocess.run(['node', 'render.mjs', v, '--s=d15', f'--w={w}', f'--h={h}', *(['--nocap'] if w > h else []), f'--stills={",".join(ts[k:k + n])}', f'--out={out}', f'--tw={400 if w > h else 270}', f'--cols={4 if w > h else 6}'], env=env, check=True)
    print(out, ' '.join(l['id'] for l in L[k:k + n]))
