# build_multi.py <story.json>
# Multi-voice ElevenLabs builder: one clip per line at tmp/<id>_<i>.mp3 (any voice per line).
# Silences are shrunk; subtitle word times are spread over each clip by character length.
import json, sys, subprocess, os, wave, struct, math
story = json.load(open(sys.argv[1])); sid = story['id']; FPS = 24
os.makedirs('public', exist_ok=True)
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


GAP = 0.06
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(GAP), 'tmp/gap.wav'], check=True)
t = 0.0; lines = []; words = []; lst = open(f'tmp/{sid}_list.txt', 'w')
for i, l in enumerate(story['lines']):
    mp3 = f'tmp/{sid}_{i}.mp3'; wav = f'tmp/{sid}_{i}.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ar', '48000', '-ac', '1', wav], check=True)
    trim(wav, [])
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).decode().strip())
    ws = l['text'].split(); tot = sum(len(w) + 1 for w in ws); acc = 0.0
    for w in ws:
        a = t + d * acc / tot; acc += len(w) + 1; e = t + d * acc / tot
        words.append({'s': round(a, 3), 'e': round(e, 3), 'w': w})
    lines.append({**l, 's': round(t, 3), 'e': round(t + d + GAP, 3)})
    lst.write(f"file '{os.path.basename(wav)}'\nfile 'gap.wav'\n"); t += d + GAP
lst.close()
out = f'public/{sid}.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'tmp/{sid}_list.txt', '-c', 'pcm_s16le', out], check=True)
w = wave.open(out); n = w.getnframes(); sr = w.getframerate(); data = w.readframes(n); w.close()
samples = struct.unpack('<%dh' % n, data); per = sr // FPS; env = []
for k in range(0, n, per):
    seg = samples[k:k + per]
    env.append(round(min(1, math.sqrt(sum(x * x for x in seg) / max(1, len(seg))) / 32768 * 6), 3))
total = math.ceil(t * FPS) + 12
lines[-1]['e'] = total / FPS
json.dump({'audio': f'{sid}.wav', 'fps': FPS, 'total': total, 'lines': lines, 'words': words, 'env': env, 'looks': story['looks']}, open(f'public/{sid}_tl.json', 'w'), ensure_ascii=False)
print('DURATION', round(t, 2), 'WORDS', len(words), 'FRAMES', total)
