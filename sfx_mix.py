# sfx_mix.py <id> : lay Namiq's sound effects over public/<id>_mix.wav.
# Per line in the story: "sfx": ["13", {"id": "53", "at": 0.4, "vol": 0.6}]  (at = seconds after the line starts)
# Automatic: sound 39 (scene cut, low volume) when the set changes between lines, at most once every 12 s.
import json, sys, subprocess
sid = sys.argv[1]; cat = json.load(open('sfx/catalog.json'))
tl = json.load(open(f'public/{sid}_tl.json')); mix = f'public/{sid}_mix.wav'
cues = []; last_set = None; last_cut = -99; prev_held = set()
for l in tl['lines']:
    if last_set is not None and l.get('set') != last_set and l['s'] - last_cut > 12:
        cues.append(('39', l['s'], 0.5)); last_cut = l['s']
    last_set = l.get('set')
    # Namiq 29 Kasım: karakter bir eşya/para aldığında hızlı "HUSS!" (70). Yeni beliren holdR/holdL veya "grab": true / saniye
    held = {(a.get('id'), a.get('holdR'), a.get('holdL')) for a in (l.get('scene') or {}).get('actors', []) if a.get('holdR') or a.get('holdL')}
    g = l.get('grab')
    if g or (held - prev_held):
        cues.append(('75', l['s'] + (float(g) if isinstance(g, (int, float)) and not isinstance(g, bool) else 0.15), 0.8))
    prev_held = held
    for pr in (l.get('scene') or {}).get('props', []):  # McDonald's paket yağmuru: her paket kapanınca HUSS
        if pr.get('type') == 'bagRain':
            for i in range(pr.get('n', 6)):
                tt = l['s'] + i * pr.get('every', 0.45) + 0.35
                if tt < l['e']: cues.append(('75', tt, 0.75))
    for c in l.get('sfx', []):
        c = {'id': c} if isinstance(c, str) else c
        if c['id'] in cat: cues.append((c['id'], l['s'] + float(c.get('at', 0)), float(c.get('vol', 0.55))))
import os
def _ok(k):  # indirilemeyen uzak sesler (myinstants) için yedek
    while k in cat and not os.path.exists(cat[k]['file']): k = cat[k].get('fallback')
    return k
cues = [(_ok(k), t, v) for k, t, v in cues]; cues = [c for c in cues if c[0]]
# Namiq 29 Kas: story'de "bed": "78" (veya {"id": "78", "vol": 0.15}) -> o ses tüm videonun altında döngüyle, kısık çalar
try: st = json.load(open(f'src/story/{sid}.json'))
except Exception: st = {}
bed = st.get('bed', {'id': '78', 'vol': 0.14}); bed = ({'id': bed} if isinstance(bed, str) else bed) if bed else None  # Namiq 29 Kas 22:47: arka fon 78 HER videoda zorunlu
# Namiq 29 Kas 22:47: HUSS ve romance sesi HER videoda ZORUNLU — senaryoda yoksa otomatik eklenir
L_ = tl['lines']
if L_ and not any(k in ('73', '75', '76', '77') for k, _, _ in cues):
    l = L_[1] if len(L_) > 1 else L_[0]; cues.append(('75', l['s'] + 0.2, 0.8))
if L_ and not any(k == '74' for k, _, _ in cues):
    l = L_[-2] if len(L_) > 2 else L_[-1]; cues.append(('74', l['s'] + 0.1, 0.45))
if bed and not os.path.exists(cat.get(bed['id'], {}).get('file', '')): bed = None
if not cues and not bed: print('SFX none'); sys.exit(0)
args = ['ffmpeg', '-y', '-loglevel', 'error', '-i', mix]; fl = []
for i, (k, t, v) in enumerate(cues):
    args += ['-i', cat[k]['file']]; ms = int(t * 1000)
    fl.append(f'[{i+1}:a]volume={v},adelay={ms}|{ms}[s{i}]')
extra = ''
if bed:
    args += ['-stream_loop', '-1', '-i', cat[bed['id']]['file']]; j = len(cues) + 1
    fl.append(f"[{j}:a]volume={float(bed.get('vol', 0.15))}[bed]"); extra = '[bed]'
fl.append('[0:a]' + ''.join(f'[s{i}]' for i in range(len(cues))) + extra + f'amix=inputs={len(cues)+1+(1 if bed else 0)}:duration=first:normalize=0,alimiter=limit=0.95[o]')
out = mix.replace('.wav', '_fx.wav')
subprocess.run(args + ['-filter_complex', ';'.join(fl), '-map', '[o]', '-ar', '48000', '-ac', '1', out], check=True)
subprocess.run(['mv', out, mix], check=True)
print('SFX', len(cues), 'cues:', ', '.join(f'{k}@{t:.1f}' for k, t, v in cues))
