# prep14.py [--fake] — place lines on a timeline, write data_<v>.json + raw voice track voice_<v>.wav
import json, sys, subprocess, numpy as np
exec(open('../work1412/script.py').read())
FAKE = '--fake' in sys.argv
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
PAUSE = dict(a3=.9, b4=.7, b6=.8, b8=1.1, c6=.5, d2=.7, d5=1.0, e3=1.0, e6=1.2, f3=.9, f4=1.0, f6=.9, f7=1.0, g2=1.1, g4=1.0, g7=1.6, r4=1.2, h2=.8, h3=1.2, h4=1.2, h9=.8, h10=1.6, i2=1.4, i3=1.0, i4=.9, j2=1.2, j6=1.0, j7=2.2)
COVER = dict(long=(['DÜŞÜNCELERİ', 'DUYSAYDIN?'], ['HERKESİN DÜŞÜNCELERİNİ', 'DUYSAYDIN?']), short=(['DÜŞÜNCELERİ', 'DUYSAYDIN?'], ['HERKESİN DÜŞÜNCELERİNİ', 'DUYSAYDIN?']), elec=(['ELEKTRİK', 'OLMASAYDI?'], ['YA ELEKTRİK', 'OLMASAYDI?']))
def emit(v, lines, track, DUR):
    hop = SR // FPS; rms = np.array([np.sqrt(np.mean(track[i:i + hop] ** 2)) for i in range(0, len(track), hop)])
    ref = np.percentile(rms[rms > 1e-4], 90) if (rms > 1e-4).any() else 1
    env = [0.6] * len(rms) if FAKE and v != 'short' else [round(float(min(1, x / ref)), 2) for x in rms]
    json.dump(dict(DUR=DUR, lines=lines, env=env, cover=dict(port=COVER[v][0], land=COVER[v][1])), open(f'stories/d14/data_{v}.json', 'w'), ensure_ascii=False)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f'../work1412/voice_{v}.wav'], input=track.astype(np.float32).tobytes(), check=True)
    print(v, len(lines), 'lines', round(DUR, 1), 's')
for v, script in [] if '--short' in sys.argv else [x for x in [('long', LONG), ('elec', ELEC)] if '--elec' not in sys.argv or x[0] == 'elec']:
    t = .12; lines = []; chunks = []
    for i, s, text in script:
        if FAKE: au = np.zeros(int(len(text.split()) / 2.2 * SR), np.float32); m = []
        else: au = load(f'../work1412/voice/{i}.wav'); m = json.load(open(f'../work1412/voice/{i}.json'))['words']
        d = len(au) / SR
        lines.append(dict(id=i, start=t, end=t + d, words=[[x, a + t, b + t] for x, a, b in words(text, m, d)])); chunks.append((int(t * SR), au))
        t += d + PAUSE.get(i, .34)
    DUR = round((t + .2) * FPS) / FPS
    track = np.zeros(int(DUR * SR) + SR * 2, np.float32)
    for off, au in chunks: track[off:off + len(au)] += au
    emit(v, lines, track[:int(DUR * SR)], DUR)
# short: one ElevenLabs take; cut it at sentence boundaries and open small gaps for the pictures
if '--elec' in sys.argv: sys.exit(0)
S = json.load(open('../work1412/emin_words.json'))   # [[word, start, end]] without audio tags
au = load('../work1412/emin.mp3'); GAP = dict(s1=.35, s2=.25, s3=.3, s4=.45, s5=.3, s6=.5, s7=.3, s8=.45, s9=.7, s10=1.6)
k = 0; t = 0.; lines = []; parts = []; spans = []
for i, _, text in SHORT:
    n = len(text.split()); spans.append(S[k:k + n]); k += n
assert k == len(S), (k, len(S))
for j, (i, _, text) in enumerate(SHORT):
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
