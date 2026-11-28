# sfx_mix.py <id> : lay Namiq's sound effects over public/<id>_mix.wav.
# Per line in the story: "sfx": ["13", {"id": "53", "at": 0.4, "vol": 0.6}]  (at = seconds after the line starts)
# Automatic: sound 39 (scene cut, low volume) when the set changes between lines, at most once every 12 s.
import json, sys, subprocess
sid = sys.argv[1]; cat = json.load(open('sfx/catalog.json'))
tl = json.load(open(f'public/{sid}_tl.json')); mix = f'public/{sid}_mix.wav'
cues = []; last_set = None; last_cut = -99
for l in tl['lines']:
    if last_set is not None and l.get('set') != last_set and l['s'] - last_cut > 12:
        cues.append(('39', l['s'], 0.5)); last_cut = l['s']
    last_set = l.get('set')
    for c in l.get('sfx', []):
        c = {'id': c} if isinstance(c, str) else c
        if c['id'] in cat: cues.append((c['id'], l['s'] + float(c.get('at', 0)), float(c.get('vol', 0.55))))
if not cues: print('SFX none'); sys.exit(0)
args = ['ffmpeg', '-y', '-loglevel', 'error', '-i', mix]; fl = []
for i, (k, t, v) in enumerate(cues):
    args += ['-i', cat[k]['file']]; ms = int(t * 1000)
    fl.append(f'[{i+1}:a]volume={v},adelay={ms}|{ms}[s{i}]')
fl.append('[0:a]' + ''.join(f'[s{i}]' for i in range(len(cues))) + f'amix=inputs={len(cues)+1}:duration=first:normalize=0,alimiter=limit=0.95[o]')
out = mix.replace('.wav', '_fx.wav')
subprocess.run(args + ['-filter_complex', ';'.join(fl), '-map', '[o]', '-ar', '48000', '-ac', '1', out], check=True)
subprocess.run(['mv', out, mix], check=True)
print('SFX', len(cues), 'cues:', ', '.join(f'{k}@{t:.1f}' for k, t, v in cues))
