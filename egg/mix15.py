# mix15.py <v...> — original synthesized music + SFX under the voice (ducked) -> stories/d15/mix_<v>.m4a
import json, sys, subprocess, numpy as np
SR = 48000
rng = np.random.default_rng(15)
def load(f):
    a = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(a, np.float32).copy()
def put(buf, t, x, g=1.0):
    i = max(0, int(t * SR)); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n] * g
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d=.9):
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    x = np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*2*f*t)*np.exp(-t*6) + .12*np.sin(2*np.pi*3*f*t)*np.exp(-t*10)
    return (x * np.exp(-t*4.5) * np.minimum(1, t/.006)).astype(np.float32)
def pad(ms, d):
    t = np.arange(int(d * SR)) / SR
    x = sum(np.sin(2*np.pi*hz(m)*t) + .4*np.sin(2*np.pi*hz(m)*1.004*t) for m in ms) / len(ms)
    return (x * np.minimum(1, t/.6) * np.minimum(1, (d - t)/.6)).astype(np.float32)
def music(dur, dark):
    buf = np.zeros(int(dur*SR), np.float32); beat = 60/(84 if dark else 100); bar = beat*4
    chords = [[57,60,64],[53,57,60],[55,59,62],[52,55,59]] if dark else [[60,64,67],[57,60,64],[53,57,60],[55,59,62]]
    scale = [69,72,74,76,79,81] if dark else [72,74,76,79,81,84]
    pat = [0,.5,1.5,2,3,3.5]; b = 0
    while b*bar < dur:
        c = chords[b % 4]; t0 = b*bar
        put(buf, t0, pad(c, bar+.3), .32 if dark else .2)
        for k in (0, 2): put(buf, t0+k*beat, pluck(c[0]-12, 1.1), .5)
        for p in pat:
            if rng.random() < (.45 if dark else .75): put(buf, t0+p*beat, pluck(c[rng.integers(3)]+12 if rng.random() < .6 else int(rng.choice(scale)), .8), .22)
        b += 1
    return buf
def chime():
    x = np.zeros(int(.8*SR), np.float32)
    for k, m in enumerate([84, 88, 91]): put(x, k*.055, pluck(m, .6), .5)
    return x
def whoosh(d=.28):
    n = int(d*SR); x = rng.standard_normal(n).astype(np.float32); k = 40; x = np.convolve(x, np.ones(k)/k, 'same')
    return (x * np.sin(np.pi*np.arange(n)/n)**2 * 3).astype(np.float32)
def thud(f=70, d=.5):
    t = np.arange(int(d*SR))/SR
    return (np.sin(2*np.pi*f*t*(1-.3*t))*np.exp(-t*9)).astype(np.float32)
def click():
    t = np.arange(int(.05*SR))/SR
    return (np.sin(2*np.pi*2100*t)*np.exp(-t*160)).astype(np.float32)
def buzz(d):
    t = np.arange(int(d*SR))/SR; f = 190 + 25*np.sin(2*np.pi*7*t)
    ph = 2*np.pi*np.cumsum(f)/SR
    x = sum(np.sin(k*ph)/k for k in range(1, 7))
    return (x * np.minimum(1, t/.15) * np.minimum(1, (d-t)/.1) * (.7 + .3*np.sin(2*np.pi*31*t))).astype(np.float32)
def ring(d=.9):
    t = np.arange(int(d*SR))/SR
    return (np.sin(2*np.pi*160*t) * (np.sin(2*np.pi*3*t) > 0) * (1 + np.sin(2*np.pi*38*t)) * .5).astype(np.float32)
def boing():
    t = np.arange(int(.35*SR))/SR
    return (np.sin(2*np.pi*(220*t + 260*t*t)) * np.exp(-t*7)).astype(np.float32)
# cue: line id -> [(kind, fraction of line)]
CUES = dict(short=dict(s1=[('thud', .02)], s2=[('chime', .6)], s4=[('boing', .25), ('whoosh', .7)], s5=[('click', .75), ('boing', .85)], s6=[('chime', .55)], s7=[('thud', .15), ('boing', .2)], s8=[('puff', .5), ('chime', .75)], s9=[('chime', .2)], s10=[('boing', 1.05)]),
    long=dict(a1=[('thud', .02)], a3=[('thud', .6)], b1=[('chime', .7)], c4=[('boing', .7)], c9=[('chime', .5)], d4=[('boing', .3)], d5=[('boing', .2), ('whoosh', .6)], d6b=[('thud', .9)], d8=[('thud', .2), ('boing', .65)], d10=[('boing', .2), ('click', .5), ('click', .7)], d13=[('chime', .3)], e6=[('boing', .4), ('boing', .8)], e9=[('ring', .6)], e10=[('ring', .02)], f7=[('chime', .4)], g7=[('thud', .5)], g9=[('boing', .1), ('thud', .45)], h2=[('puff', .5)], h3=[('chime', .2), ('chime', .6)], h4=[('chime', .8)], h6=[('chime', .3)], h9=[('boing', .8)], i9=[('boing', .1)], i10=[('boing', 1.05)]),
    bee=dict(n1=[('chime', .1)], n2=[('thud', .5)], n4=[('thud', .7)], n8=[('buzz', .1)], n9=[('buzz', .0), ('boing', .5), ('chime', .8)]))
def run(v):
    d = json.load(open(f'stories/d15/data_{v}.json')); DUR = d['DUR']; L = d['lines']
    voice = load(f'../work1512/voice_{v}.wav')[:int(DUR*SR)]; voice = np.pad(voice, (0, int(DUR*SR)-len(voice)))
    mus = music(DUR, False); sfx = np.zeros_like(voice)
    for i, l in enumerate(L):
        if i: put(sfx, l['start']-.2, whoosh(), .05)
        cues = CUES[v].get(l['id'], [])
        for kind, fr in cues:
            x, g = dict(chime=(chime(), .15), thud=(thud(), .28), click=(click(), .22), boing=(boing(), .14), ring=(ring(), .1), puff=(whoosh(.55), .22), whoosh=(whoosh(.4), .09), buzz=(buzz(1.4 if l['id'] == 'n8' else 1.6), .045))[kind]
            put(sfx, l['start'] + (l['end']-l['start'])*fr, x, g)
    if v == 'long':
        for i, l in enumerate(L):
            if i % 3 == 1: put(sfx, l['start']+(l['end']-l['start'])*.4, chime(), .11)
    # duck music by voice envelope (fast attack, slow release)
    hop = 480; e = np.array([np.abs(voice[i:i+hop]).max() for i in range(0, len(voice), hop)]); g = np.zeros_like(e); s = 0.
    for k, x in enumerate(e):
        tgt = 1.0 if x > .04 else 0.0; s += (tgt - s) * (.45 if tgt > s else .04); g[k] = s
    duck = np.repeat(g, hop)[:len(voice)]
    mus *= (0.17 - 0.11*duck).astype(np.float32)
    peak = np.percentile(np.abs(voice), 99.5) or 1; voice = voice * (.5/peak)
    mix = voice + mus + sfx
    mix[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'acompressor=threshold=-18dB:ratio=2:attack=8:release=120,loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', f'stories/d15/mix_{v}.m4a'], input=mix.astype(np.float32).tobytes(), check=True)
    print(v, 'mixed', DUR)
for v in sys.argv[1:]: run(v)
