# vs_tts.py <story.json> <out.wav> <key> : narration via local VoiceStudio (docker, CPU) + VoxCPM2 (Apache-2.0).
# Line by line, each with a time limit and seed retries, so one runaway chunk can't stall the whole video.
import json, sys, subprocess, time, os, wave
story = json.load(open(sys.argv[1])); out = sys.argv[2]; key = sys.argv[3]
VOICES = json.load(open('voices/narrator.json'))
MAINKEY = story.get('vs_voice', 'narrator')
os.makedirs('tmp/vs', exist_ok=True); parts = []; t0 = time.time()
def gen(i, text, seed, limit, v=None, design=False):
    v = v or VOICES[MAINKEY]
    f = f'tmp/vs/{i}_{seed}.wav'
    cmd = ['curl', '-s', '--max-time', str(limit), '-o', f, '-w', '%{http_code}', '-H', 'Authorization: Bearer ' + key,
           'http://127.0.0.1:3900/generate', '-F', 'text=' + text, '-F', 'language=' + story.get('vs_lang', 'tr'), '-F', 'engine=voxcpm2',
           '-F', 'seed=' + str(seed), '-F', 'max_chunk_chars=0']
    if design: cmd += ['-F', 'instruct=' + v['instruct'], '-F', 'effect_preset=raw']   # voice design (no reference yet)
    else:
        cmd += ['-F', 'ref_audio=@' + v['file'], '-F', 'ref_text=' + v['text']]
        if story.get('vs_instruct') and v is VOICES.get(MAINKEY): cmd += ['-F', 'instruct=' + story['vs_instruct']]
    try: code = subprocess.run(cmd, capture_output=True, text=True, timeout=limit + 30).stdout.strip()
    except subprocess.TimeoutExpired: code = 'timeout'
    if code != '200': return None, code
    try:
        w = wave.open(f); d = w.getnframes() / w.getframerate(); w.close()
    except Exception: return None, 'bad wav'
    if d > len(text) / 6.0 + 3: return None, f'runaway {d:.1f}s'   # far longer than the text needs
    return f, code
# warm-up: first call downloads + loads the model (can take several minutes)
s = time.time(); f, code = gen('warm', 'Merhaba.', 1, 1500, v=VOICES['ses1']); print('warm-up', code, round(time.time() - s), 's', flush=True)
# character voices: a line may carry "vs_voice"; voices that only have an "instruct" get a reference clip designed
# once (fixed seed), and that clip is then cloned for every line so the character sounds the same all video long.
def voice(key):
    vv = VOICES[key]
    if vv.get('file'): return vv
    ref = f'tmp/vs/ref_{key}.wav'
    if not os.path.exists(ref):
        for sd in [vv.get('seed', 11), vv.get('seed', 11) + 50]:
            f, code = gen('ref_' + key, vv['text'], sd, 1500, v=vv, design=True)
            print('design', key, sd, code, flush=True)
            if f: os.replace(f, ref); break
        else: return VOICES['ses1'] if key == MAINKEY else VOICES[MAINKEY]   # fall back
    vv['file'] = ref; return vv
v = voice(MAINKEY)   # main narrator (may itself be a designed voice)
import re
units = []  # generate sentence by sentence: shorter prompts make VoxCPM2 runaways much rarer
for l in story['lines']:
    sp = [x.strip() for x in re.split(r'(?<=[.!?])\s+', l['text']) if x.strip()]
    units += [(x, l.get('vs_voice')) for x in (sp or [l['text']])]
for i, (text, vk) in enumerate(units):
    lv = voice(vk) if vk and vk in VOICES else v
    text = text; limit = max(240, int(90 + len(text) * 1.5)); base = story.get('vs_seed', 7)
    for k, seed in enumerate([base, base + 101, base + 202, base + 303]):
        if k:  # a timed-out request may still run inside the server; restart it to free the CPU
            subprocess.run(['docker', 'restart', 'vs'], capture_output=True)
            for _ in range(90):
                if subprocess.run(['curl', '-sf', 'http://127.0.0.1:3900/health'], capture_output=True).returncode == 0: break
                time.sleep(5)
            gen('rewarm', 'Merhaba.', 1, 1500, v=v)  # model reload after restart, not counted against the line limit
        s = time.time(); f, code = gen(i, text, seed, limit, v=lv)
        print(f'line {i} seed {seed}: {code} {round(time.time()-s)}s', flush=True)
        if f: parts.append(f); break
    else: sys.exit(f'line {i} failed')
lst = 'tmp/vs/list.txt'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', '0.12', 'tmp/vs/gap.wav'], check=True)
norm = []
for f in parts:
    g = f.replace('.wav', '_n.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-ar', '48000', '-ac', '1', g], check=True); norm.append(g)
open(lst, 'w').write(''.join(f"file '{os.path.basename(g)}'\nfile 'gap.wav'\n" for g in norm))
# clarity EQ: VoxCPM2 on CPU comes out boomy/muffled (almost nothing above 1 kHz); cut mud, lift presence + air
EQ = story.get('vs_eq', 'highpass=f=80,equalizer=f=250:t=q:w=1.2:g=-3,equalizer=f=3000:t=q:w=1.5:g=3,acompressor=threshold=-20dB:ratio=2:attack=8:release=120,alimiter=limit=0.95')
# voice post-filter (Namiq 29 Kas 23:36: en_huss/tr_huss 'ince' = higher pitch + a bit faster)
POST = VOICES.get(MAINKEY, {}).get('post')
if POST: EQ = POST + ',' + EQ
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-af', EQ, '-c:a', 'pcm_s16le', out], check=True)
print('VoiceStudio 200', round(time.time() - t0), 's', sum(len(l['text']) for l in story['lines']), 'chars')
