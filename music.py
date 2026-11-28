# music.py <seconds> <out.wav>  -- original Turkish-style (Hicaz makam) background track, synthesized from scratch.
# Bağlama-like plucked strings (Karplus-Strong), darbuka in maqsum rhythm, low drone + tense pulse.
import sys, wave, numpy as np
SR = 44100
dur = float(sys.argv[1]); out = sys.argv[2]
N = int(SR * dur)
rng = np.random.default_rng(7)
mix = np.zeros(N)
BPM = 100; beat = 60 / BPM; eighth = beat / 2
D3 = 146.83
H = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16, 17, 19]  # Hicaz on D over 1.5 octaves (index -> semitones)
def hz(i): return D3 * 2 ** (H[i] / 12)

def pluck(f, length, bright=0.5):
    n = int(SR * length); p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p) * 0.9
    # soften attack depending on brightness
    buf = np.convolve(buf, [bright, 1 - bright], 'same')
    y = np.zeros(n); idx = 0
    for k in range(n):
        y[k] = buf[idx]
        nxt = (idx + 1) % p
        buf[idx] = 0.4985 * (buf[idx] + buf[nxt])
        idx = nxt
    # metallic body: add a little octave shimmer
    t = np.arange(n) / SR
    y += 0.12 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 6)
    return y

def add(sig, t0, gain):
    s = int(t0 * SR)
    if s >= N: return
    e = min(N, s + len(sig)); mix[s:e] += sig[:e - s] * gain

def dum(t0):
    n = int(SR * 0.32); t = np.arange(n) / SR
    f = 95 * np.exp(-t * 7) + 55
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    s += rng.normal(0, 1, n) * np.exp(-t * 60) * 0.15
    add(s, t0, 0.55)

def tek(t0, g=0.28):
    n = int(SR * 0.07); t = np.arange(n) / SR
    nz = rng.normal(0, 1, n)
    nz = nz - np.convolve(nz, np.ones(4) / 4, 'same')  # crude high-pass
    s = nz * np.exp(-t * 70) + 0.3 * np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 90)
    add(s, t0, g)

# --- darbuka: maqsum  D T . T D . T .  (eighths)
pat = ['D', 'T', '', 'T', 'D', '', 'T', '']
bar = 8 * eighth
nbars = int(dur / bar) + 1
for b in range(nbars):
    for i, h in enumerate(pat):
        t0 = b * bar + i * eighth
        if t0 < 1.2: continue  # short intro without drums
        if h == 'D': dum(t0)
        elif h == 'T': tek(t0)
        if b % 4 == 3 and i in (5, 7): tek(t0, 0.18)  # fill
        if b % 2 == 1 and i == 7: tek(t0 + eighth / 2, 0.14)

# --- bağlama melody: 4-bar phrases in Hicaz, repeated with variation
phrases = [
    [4, 4, 5, 4, 3, 2, 3, 4,  5, 6, 5, 4, 3, 2, 1, 0,  2, 3, 4, 3, 2, 1, 2, 0,  0, -1, 0, 1, 2, 1, 0, 0],
    [7, 7, 8, 7, 6, 5, 6, 7,  8, 9, 8, 7, 6, 5, 4, 4,  5, 4, 3, 2, 3, 4, 3, 2,  1, 2, 1, 0, 1, 0, 0, 0],
    [4, 5, 6, 7, 6, 5, 4, 3,  4, 3, 2, 1, 2, 3, 4, 4,  6, 5, 4, 3, 2, 3, 2, 1,  0, 1, 2, 1, 0, -1, 0, 0],
]
cache = {}
for b0 in range(0, nbars, 4):
    ph = phrases[(b0 // 4) % len(phrases)]
    for k, ni in enumerate(ph):
        if ni < 0: continue
        t0 = b0 * bar + k * eighth
        if t0 > dur: break
        key = ni
        if key not in cache: cache[key] = pluck(hz(ni) * 2, 0.9, 0.55)
        g = 0.22 if k % 2 == 0 else 0.15
        add(cache[key], t0, g)
        if k % 8 == 7:  # tremolo on phrase ends, typical saz picking
            for r in range(1, 4): add(cache[key], t0 + r * eighth / 4, 0.07)

# --- drone D + A, slow swell
t = np.arange(N) / SR
drone = (np.sin(2 * np.pi * D3 / 2 * t) + 0.6 * np.sin(2 * np.pi * D3 * 0.75 * t) + 0.3 * np.sin(2 * np.pi * D3 * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)))
mix += drone * 0.06 * (0.8 + 0.2 * np.sin(2 * np.pi * t / 8))
# tense low pulse on each beat
for b in range(int(dur / beat)):
    n = int(SR * 0.25); tt = np.arange(n) / SR
    add(np.sin(2 * np.pi * 49 * tt) * np.exp(-tt * 12), b * beat, 0.18)

# fades + normalize
fi = int(SR * 0.6); fo = int(SR * 2.2)
mix[:fi] *= np.linspace(0, 1, fi); mix[-fo:] *= np.linspace(1, 0, fo)
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.9
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
print('MUSIC', dur, out)
