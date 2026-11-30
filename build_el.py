# build_el.py <story.json> <voice.mp3>
# Timeline builder for a single ElevenLabs narration file (whole script in one take).
# Word timings come from faster-whisper; script words are mapped onto them in order.
import json, sys, subprocess, os, wave, struct, math, re
from faster_whisper import WhisperModel
def trim(wav, ws, thr=0.012, min_sil=0.22, keep_in=0.12, keep_edge=0.02):
    """Shrink every silence longer than min_sil to keep_in (edges to keep_edge) and remap word times."""
    w = wave.open(wav); n = w.getnframes(); sr = w.getframerate(); raw = w.readframes(n); w.close()
    a = struct.unpack('<%dh' % n, raw); hop = int(sr * 0.01)
    loud = []
    for k in range(0, n, hop):
        seg = a[k:k + hop]; loud.append(max(abs(x) for x in seg) / 32768 > thr if seg else False)
    # silent runs in hop units
    runs = []; i = 0; m = len(loud)
    while i < m:
        if not loud[i]:
            j = i
            while j < m and not loud[j]: j += 1
            runs.append((i, j)); i = j
        else: i += 1
    cuts = []  # (start_s, end_s) removed
    for i, j in runs:
        L = (j - i) * 0.01; edge = i == 0 or j >= m
        keep = keep_edge if edge else keep_in
        if L > (keep if edge else min_sil):
            if i == 0: cuts.append((0.0, L - keep))
            elif j >= m: cuts.append((i * 0.01 + keep, n / sr))
            else: cuts.append((i * 0.01 + keep / 2, j * 0.01 - keep / 2))
    if not cuts: return ws
    out = []; pos = 0
    for cs, ce in cuts:
        out.extend(a[pos:int(cs * sr)]); pos = int(ce * sr)
    out.extend(a[pos:])
    w = wave.open(wav, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(struct.pack('<%dh' % len(out), *out)); w.close()
    def mp(t):
        r = 0.0
        for cs, ce in cuts:
            if t >= ce: r += ce - cs
            elif t > cs: r += t - cs
        return max(0.0, t - r)
    return [(mp(x), max(mp(x) + 0.05, mp(y)), t) for x, y, t in ws]


story = json.load(open(sys.argv[1])); sid = story['id']; FPS = 24
src = sys.argv[2]
os.makedirs('public', exist_ok=True)
wav = f'public/{sid}.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ar', '48000', '-ac', '1', wav], check=True)

model = WhisperModel('small', device='cpu', compute_type='int8')
import numpy as np
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ar', '16000', '-ac', '1', '/tmp/_w16.wav'], check=True)
_w = wave.open('/tmp/_w16.wav'); _a = np.frombuffer(_w.readframes(_w.getnframes()), dtype='<i2').astype(np.float32) / 32768; _w.close()
segs, _ = model.transcribe(_a, language=story.get('vs_lang', story.get('lang', 'tr')), word_timestamps=True, vad_filter=False)
hw = [(w.start, w.end, w.word.strip()) for s in segs for w in s.words if w.word.strip()]
hw = trim(wav, hw)  # shrink silences, remap times
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).decode().strip())

import difflib
_asr = ' '.join(w for *_, w in hw).lower(); _ref = ' '.join(l['text'] for l in story['lines']).lower()
print('ASR_MATCH', round(difflib.SequenceMatcher(None, _asr.split(), _ref.split()).ratio(), 3)); print('ASR', _asr[:600])
# script words, line by line
lines_words = [l['text'].split() for l in story['lines']]
flat = [w for lw in lines_words for w in lw]
N, M = len(flat), max(1, len(hw))
words = []
for i, w in enumerate(flat):
    j = min(M - 1, int(i * M / N))
    s, e, _ = hw[j]
    words.append({'s': round(s, 3), 'e': round(max(e, s + 0.08), 3), 'w': w})
# fix monotonic order
for i in range(1, len(words)):
    if words[i]['s'] < words[i - 1]['s']: words[i]['s'] = words[i - 1]['s']
    if words[i]['e'] < words[i]['s'] + 0.05: words[i]['e'] = words[i]['s'] + 0.05

lines = []; k = 0
for li, (l, lw) in enumerate(zip(story['lines'], lines_words)):
    s = 0.0 if li == 0 else words[k]['s']
    k += len(lw)
    e = dur if li == len(story['lines']) - 1 else words[k]['s']
    lines.append({**{kk: v for kk, v in l.items()}, 's': round(s, 3), 'e': round(e, 3)})

w = wave.open(wav); n = w.getnframes(); sr = w.getframerate(); data = w.readframes(n); w.close()
samples = struct.unpack('<%dh' % n, data); per = sr // FPS; env = []
for k2 in range(0, n, per):
    seg = samples[k2:k2 + per]
    env.append(round(min(1, math.sqrt(sum(x * x for x in seg) / max(1, len(seg))) / 32768 * 6), 3))
total = math.ceil(dur * FPS) + 12
tl = {'audio': f'{sid}.wav', 'fps': FPS, 'total': total, 'lines': lines, 'words': words, 'env': env, 'looks': story['looks'], 'grade': story.get('grade'), 'room': story.get('room', 'b'), 'engine': story.get('engine'), 'scenes_js': story.get('scenes_js'), 'charStyle': story.get('charStyle')}
json.dump(tl, open(f'public/{sid}_tl.json', 'w'), ensure_ascii=False)
print('DURATION', round(dur, 2), 'WORDS', len(words), 'WHISPER', len(hw), 'FRAMES', total)
