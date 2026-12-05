import asyncio, json, sys, subprocess, os, wave, struct, math
import edge_tts
story = json.load(open(sys.argv[1])); sid = story['id']; FPS = story.get('fps', 24)
os.makedirs('public', exist_ok=True); os.makedirs('tmp', exist_ok=True)

def trim(wav, ws, thr=0.012, min_sil=0.22, keep_in=0.07, keep_edge=0.02):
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

async def tts(i, text, l={}):
    c = edge_tts.Communicate(text, l.get('voice', story['voice']), rate=l.get('rate', story.get('rate', '+0%')), pitch=l.get('pitch', story.get('pitch', '+0Hz')), boundary='WordBoundary')
    words = []; mp3 = f'tmp/{sid}_{i}.mp3'
    with open(mp3, 'wb') as fh:
        async for ch in c.stream():
            if ch['type'] == 'audio': fh.write(ch['data'])
            elif ch['type'] == 'WordBoundary': words.append((ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7, ch['text']))
    return mp3, words
async def main():
    res = []
    for i, l in enumerate(story['lines']):
        res.append(await tts(i, l['text'], l))
    return res
res = asyncio.run(main())
GAP = 0.06; t = 0.0; lines = []; words = []; parts = []
for (mp3, ws), l in zip(res, story['lines']):
    wav = mp3.replace('.mp3', '.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ar', '48000', '-ac', '1', wav], check=True)
    ws = trim(wav, ws)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).decode().strip())
    lines.append({**{k: v for k, v in l.items() if k != 'text'}, 'text': l['text'], 's': round(t, 3), 'e': round(t + d + GAP, 3)})
    for a, b, w in ws: words.append({'s': round(t + a, 3), 'e': round(t + b, 3), 'w': w})
    parts.append((wav, d)); t += d + GAP
# concat with gaps
lst = open(f'tmp/{sid}_list.txt', 'w')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(GAP), 'tmp/gap.wav'], check=True)
for wav, d in parts: lst.write(f"file '{os.path.basename(wav)}'\nfile 'gap.wav'\n")
lst.close()
out = f'public/{sid}.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'tmp/{sid}_list.txt', '-c', 'pcm_s16le', out], check=True)
# envelope per frame
w = wave.open(out); n = w.getnframes(); sr = w.getframerate(); data = w.readframes(n); w.close()
samples = struct.unpack('<%dh' % n, data); per = sr // FPS; env = []
for k in range(0, n, per):
    seg = samples[k:k + per]
    rms = math.sqrt(sum(x * x for x in seg) / max(1, len(seg))) / 32768
    env.append(round(min(1, rms * 6), 3))
total = math.ceil(t * FPS) + 12
for i, l in enumerate(lines):
    if i == len(lines) - 1: l['e'] = total / FPS
tl = {'audio': f'{sid}.wav', 'fps': FPS, 'total': total, 'lines': lines, 'words': words, 'env': env, 'looks': story['looks'], 'grade': story.get('grade'), 'room': story.get('room', 'b'), 'engine': story.get('engine'), 'scenes_js': story.get('scenes_js'), 'charStyle': story.get('charStyle')}
json.dump(tl, open(f'public/{sid}_tl.json', 'w'), ensure_ascii=False)
print('DURATION', round(t, 2), 'WORDS', len(words), 'FRAMES', total)
