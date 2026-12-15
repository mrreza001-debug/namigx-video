# prep15.py [--fake] [long|short|ek ...] — timeline + data_<v>.json + raw voice track voice_<v>.wav
import json, sys, subprocess, numpy as np
exec(open('../work1612/script.py').read())
FAKE = '--fake' in sys.argv
WANT = [a for a in sys.argv[1:] if not a.startswith('-')] or ['long', 'short', 'ek']
SR, FPS = 48000, 24
def load(f):
    a = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(a, np.float32).copy()
def words(text, m, d):
    w = text.split()
    if len(m) == len(w): return [[s, m[k][1], m[k][2]] for k, s in enumerate(w)]
    a, b = (m[0][1], m[-1][2]) if m else (0, d); tot = sum(len(x) + 1 for x in w); out = []; c = a
    for x in w:
        e = c + (b - a) * (len(x) + 1) / tot; out.append([x, c, e]); c = e
    return out
PAUSE = dict(a3=.9,b3=.8,c4b=.8,d4a=.8,e5a=.9,f3a=.8,g4b=.9,h4a=1.0,i7=1.0,j4=.9,j5a=.7,j7=1.2,n2=.6,n4=.6,n7=.5,n9=1.4)
COVER = dict(long=(['TEK İNSAN','SEN OLSAYDIN?'], ['YA TEK İNSAN','SEN OLSAYDIN?']), short=(['TEK İNSAN','SEN OLSAYDIN?'], ['YA TEK İNSAN','SEN OLSAYDIN?']), ek=(['PLASTİK','OLMASAYDI?'], ['YA PLASTİK','OLMASAYDI?']))
def emit(v, lines, track, DUR):
    hop = SR // FPS; rms = np.array([np.sqrt(np.mean(track[i:i + hop] ** 2)) for i in range(0, len(track), hop)])
    ref = np.percentile(rms[rms > 1e-4], 90) if (rms > 1e-4).any() else 1
    env = [0.6] * len(rms) if FAKE and v != 'short' else [round(float(min(1, x / ref)), 2) for x in rms]
    json.dump(dict(DUR=DUR, lines=lines, env=env, cover=dict(port=COVER[v][0], land=COVER[v][1])), open(f'stories/d16/data_{v}.json', 'w'), ensure_ascii=False)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f'../work1612/voice_{v}.wav'], input=track.astype(np.float32).tobytes(), check=True)
    print(v, len(lines), 'lines', round(DUR, 1), 's')
for v, script in [('long', LONG), ('ek', EXTRA)]:
    if v not in WANT: continue
    t = .1; lines = []; chunks = []
    for i, s, text in script:
        if FAKE: au = np.zeros(int(len(text.split()) / 2.2 * SR), np.float32); m = []
        else: au = load(f'../work1612/voice/{i}.wav'); m = json.load(open(f'../work1612/voice/{i}.json'))['words']
        d = len(au) / SR
        lines.append(dict(id=i, start=t, end=t + d, words=[[x, a + t, b + t] for x, a, b in words(text, m, d)])); chunks.append((int(t * SR), au))
        t += d + PAUSE.get(i, .34 if v == 'long' else .2)
    DUR = round((t + .2) * FPS) / FPS
    track = np.zeros(int(DUR * SR) + SR * 2, np.float32)
    for off, au in chunks: track[off:off + len(au)] += au
    emit(v, lines, track[:int(DUR * SR)], DUR)
# short: one ElevenLabs take; cut at sentence boundaries, open small gaps for the pictures
if 'short' in WANT:
    S = json.load(open('../work1612/emin_words.json')); au = load('../work1612/emin.mp3')
    GAP = dict(s1=.2, s2=.3, s3=.3, s4=.35, s5=.35, s6=.35, s7=.35, s8=.4, s9=.3, s10=1.2)
    k = 0; t = 0.; lines = []; parts = []; spans = []
    for i, text in SHORT:
        n = len(text.split()); spans.append(S[k:k + n]); k += n
    assert k == len(S), (k, len(S))
    for j, (i, text) in enumerate(SHORT):
        a = 0 if j == 0 else (spans[j - 1][-1][2] + spans[j][0][1]) / 2
        b = len(au) / SR if j == len(SHORT) - 1 else (spans[j][-1][2] + spans[j + 1][0][1]) / 2
        seg = au[int(a * SR):int(b * SR)].copy(); f = int(.008 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        parts.append((int(t * SR), seg))
        lines.append(dict(id=i, start=t + spans[j][0][1] - a, end=t + spans[j][-1][2] - a, words=[[x, s - a + t, e - a + t] for x, (_, s, e) in zip(text.split(), spans[j])]))
        t += (b - a) + GAP[i]
    DUR = round(t * FPS) / FPS
    track = np.zeros(int(DUR * SR) + SR * 2, np.float32)
    for off, seg in parts: track[off:off + len(seg)] += seg
    emit('short', lines, track[:int(DUR * SR)], DUR)
