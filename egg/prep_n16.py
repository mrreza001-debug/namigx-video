# prep_n16.py [--fake] <cb|gz|guc...> — timeline + stories/n16/data_<v>.json + ../work/n1612/voice_<v>.wav
import json, sys, subprocess, numpy as np
exec(open('../work/n1612/script.py').read())
FAKE = '--fake' in sys.argv
WANT = [a for a in sys.argv[1:] if not a.startswith('-')] or ['cb', 'gz', 'guc']
SR, FPS = 48000, 24
def load(f, af=None):
    a = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, *(['-af', af] if af else []), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(a, np.float32).copy()
def words(text, m, d):
    w = text.split()
    if len(m) == len(w): return [[s, m[k][1], m[k][2]] for k, s in enumerate(w)]
    a, b = (m[0][1], m[-1][2]) if m else (0, d); tot = sum(len(x) + 1 for x in w); out = []; c = a
    for x in w:
        e = c + (b - a) * (len(x) + 1) / tot; out.append([x, c, e]); c = e
    return out
COVER = dict(cb=['24 SAATLİK', 'CUMHURBAŞKANI'], gz=['GÖRÜNMEZ', 'OLSAYDIN?'], guc=['DÜNYANIN EN', 'GÜÇLÜ İNSANI'])
PAUSE = dict(c2=.25, c7=.15, c9=.35, c10=.35, k1=.6, k2=.5, k10=.8, k18=.8, k21=.6, k24=.6, k26=.8, k29=.8, k32=.9, k35=.8, k36=.9, k37=.7)
for v in WANT:
    S = dict(cb=CB, gz=GZ, guc=GUC)[v]
    meta = [] if FAKE else json.load(open(f'../work/n1612/voice/{v}/meta.json'))
    short = v != 'guc'
    def build(tempo):
        t = .05; lines = []; chunks = []
        for n, (i, s, text) in enumerate(S):
            if FAKE: au = np.zeros(int(len(text.split()) / 2.3 * SR), np.float32); m = []
            else: au = load(f'../work/n1612/voice/{v}/line_{n:02d}.wav', f'atempo={tempo}' if tempo != 1 else None); m = [[w, a / tempo, b / tempo] for w, a, b in meta[n]['words']]
            d = len(au) / SR
            lines.append(dict(id=i, start=t, end=t + d, words=[[x, a + t, b + t] for x, a, b in words(text, m, d)])); chunks.append((int(t * SR), au))
            t += d + (PAUSE.get(i, .34) if not short else min(PAUSE.get(i, .18), .25))
        return lines, chunks, t
    tempo = 1.0
    lines, chunks, t = build(tempo)
    if short and t + .8 > 58.6: tempo = round(min(1.12, (t - 2) / (58.6 - .8 - 2)), 3); lines, chunks, t = build(tempo)
    DUR = round((t + (.8 if short else 1.8)) * FPS) / FPS
    track = np.zeros(int(DUR * SR) + SR * 3, np.float32)
    for off, au in chunks: track[off:off + len(au)] += au
    track = track[:int(DUR * SR)]
    hop = SR // FPS; rms = np.array([np.sqrt(np.mean(track[i:i + hop] ** 2)) for i in range(0, len(track), hop)])
    ref = np.percentile(rms[rms > 1e-4], 90) if (rms > 1e-4).any() else 1
    env = [round(float(min(1, x / ref)), 2) for x in rms]
    json.dump(dict(DUR=DUR, lines=lines, env=env, cover=dict(port=COVER[v], land=COVER[v])), open(f'stories/n16/data_{v}.json', 'w'), ensure_ascii=False)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f'../work/n1612/voice_{v}.wav'], input=track.astype(np.float32).tobytes(), check=True)
    print(v, len(lines), 'lines', round(DUR, 1), 's tempo', tempo)
