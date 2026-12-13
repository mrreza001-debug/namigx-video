# prep.py — place narration lines on a timeline, mix the voice track, write data_<v>.json and mix_<v>.wav
# usage: python3 prep.py [--fake]     voices in ../work1312/voice/<id>.wav + <id>.json (from vox2)
import json, os, sys, subprocess, numpy as np
exec(open('../work1312/script.py').read())
FAKE = '--fake' in sys.argv
SR = 48000; FPS = 24
TXT = {i: t for i, s, t in LONG + SHORTX + IRON}
ORDER = {'long': [i for i, _, _ in LONG], 'short': SHORT, 'demir': [i for i, _, _ in IRON]}
def voice(i):
    if FAKE:
        d = len(TXT[i].split()) / 2.3; return np.zeros(int(d * SR), np.float32), None
    a = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'../work1312/voice/{i}.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(a, np.float32).copy(), json.load(open(f'../work1312/voice/{i}.json'))
def words(text, meta, d):
    w = [x for x in text.split()]
    m = (meta or {}).get('words') or []
    if len(m) == len(w): return [[s, m[k][1], m[k][2]] for k, s in enumerate(w)]
    a, b = (m[0][1], m[-1][2]) if m else (0, d); tot = sum(len(x) + 1 for x in w); out = []; c = a
    for x in w:
        e = c + (b - a) * (len(x) + 1) / tot; out.append([x, c, e]); c = e
    return out
# pause after a line (seconds); longer where the picture has to act
PAUSE = dict(g5=.7, h7=.9, k12=.8, b4=.9, b6=.7, c4=.8, c5=.9, c6=.7, d3=.9, e3=.8, f3=.9, f4=.7, g4=.8, h4=.8, h5=.7, i3=.7, i4=.8, j9=.6, j14=.9, k5=.6, k6=1.2, k7=.7, k8=1.2, k9=1.8, k10=1.0, m3=.8, m6=1.3, m7=1.3, m8=.8, m9=2.8, n2=.6, n3=.6, n5=.7, n10=2.0, s1=.5, s5=.6)
# word counter: line -> [(word index, value)]
CNT = dict(b4=[(5, 100)], c5=[(0, 99)], e3=[(4, 98)], f3=[(-1, 97)], i2=[(-1, 51)], j5=[(2, 50), (4, 48)], j6=[(-1, 44)], j7=[(-1, 42)], j9=[(-1, 41)], j11=[(-1, 37)], j13=[(3, 33), (7, 29), (-1, 25)], k3=[(-1, 21)], k4=[(2, 18), (5, 15), (-1, 12)], k5=[(1, 10), (4, 7), (-1, 2)], k9=[(0, 1), (-1, 0)], m7=[(0, 99)])
SCNT = dict(CNT, s1=[(8, 100)], s2=[(8, 51)], s3=[(-1, 43)], s4=[], s5=[(-1, 100)], j13=[(3, 33), (7, 29), (-1, 25)])
COVER = {'long': ('100 KELİMEN', 'OLSAYDI?'), 'short': ('100 KELİMEN', 'OLSAYDI?'), 'demir': ('DEMİR', 'YOK OLSAYDI?')}
PORT = {'long': ['YA SADECE', '100 KELİMEN', 'OLSAYDI?'], 'short': ['YA SADECE', '100 KELİMEN', 'OLSAYDI?'], 'demir': ['YA HİÇ', 'DEMİR', 'OLMASAYDI?']}
LAND = {'long': ['YA SADECE 100', 'KELİMEN OLSAYDI?'], 'short': ['YA SADECE 100', 'KELİMEN OLSAYDI?'], 'demir': ['YA HİÇ DEMİR', 'OLMASAYDI?']}
# the short uses its own lead-in shots
ALIAS = {'s1': 'b4', 's2': 'i2', 's3': 'j9', 's4': 'k1', 's5': 'm2'}
for v, ids in ORDER.items():
    if '--only' in sys.argv and v not in sys.argv: continue
    t = .15; lines = []; chunks = []; counts = []
    for k, i in enumerate(ids):
        au, meta = voice(i); d = len(au) / SR
        w = [[s, a + t, b + t] for s, a, b in words(TXT[i], meta, d)]
        lines.append(dict(id=ALIAS.get(i, i), src=i, start=t, end=t + d, words=w)); chunks.append((int(t * SR), au))
        for wi, val in (SCNT if v == 'short' else CNT).get(i, []):
            lab = None
            if i in ('m2', 's5'): lab = 'KIZIM'
            if i == 'm7': lab = 'KIZIM'
            counts.append([w[wi][1] if wi >= 0 else t + d, val, lab])
        if i == 'm1' or i == 's5': counts.append([t, None, None])
        if i == 'm2': counts.append([w[-2][1], 100, 'KIZIM'])
        t += d + PAUSE.get(i, .32)
    DUR = round((t + .1) * FPS) / FPS
    mix = np.zeros(int(DUR * SR) + SR, np.float32)
    for off, au in chunks: mix[off:off + len(au)] += au
    mix = mix[:int(DUR * SR)]
    raw = f'stories/film/raw_{v}.f32'; mix.tofile(raw)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', raw, '-af', 'acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120:makeup=1.5,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', f'stories/film/mix_{v}.m4a'], check=True)
    os.remove(raw)
    hop = SR // FPS; rms = np.array([np.sqrt(np.mean(mix[i:i + hop] ** 2)) for i in range(0, len(mix), hop)])
    ref = np.percentile(rms[rms > 1e-4], 90) if (rms > 1e-4).any() else 1
    env = [round(float(min(1, x / ref)), 2) for x in rms] if not FAKE else [0.6] * len(rms)
    json.dump(dict(DUR=DUR, lines=lines, env=env, counts=sorted(counts, key=lambda c: c[0]), cover=dict(port=PORT[v], land=LAND[v])), open(f'stories/film/data_{v}.json', 'w'), ensure_ascii=False)
    print(v, len(lines), 'lines', DUR, 's')
