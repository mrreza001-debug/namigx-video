# vox2: natural cloned narration with per-line emotion, automatic QC and studio post-processing.
# usage: python3 vox2.py job.json outdir     job: {"ref": "voices/x.wav", "lang": "tr", "lines": [{"text": "...", "style": "whispering"}]}
import json, sys, os, re, subprocess, difflib, numpy as np, soundfile as sf
job = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True); lang = job['lang']
from voxcpm import VoxCPM
from faster_whisper import WhisperModel
import pyloudnorm as pyln
m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False); SR = m.tts_model.sample_rate
asr = WhisperModel('medium', device='cpu', compute_type='int8')
def ff(inp, outp, af, sr=48000): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', inp, '-af', af, '-ar', str(sr), '-ac', '1', outp], check=True)
# 1) reference: denoise, de-click, trim silences, level it; keep the speaker's own timbre (no pitch/eq tricks)
ref = os.path.join(out, 'ref_clean.wav')
ff(job['ref'], ref, job.get('ref_af', 'highpass=f=60,afftdn=nf=-30:nr=10,adeclick') + ',silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_threshold=-45dB:stop_duration=0.35,loudnorm=I=-20:TP=-2:LRA=7')
def nz(s): s = s.lower().replace('i̇', 'i'); return re.sub(r"[^\w ]", "", s).strip()
def score(wav, text, style):
    au = wav.astype(np.float32); a16 = np.interp(np.arange(0, len(au), SR / 16000), np.arange(len(au)), au).astype(np.float32)
    segs, _ = asr.transcribe(a16, language=lang, beam_size=5, condition_on_previous_text=False)
    hyp = ' '.join(s.text for s in segs); sim = difflib.SequenceMatcher(None, nz(text), nz(hyp)).ratio()
    d = len(au) / SR; cps = len(text) / max(d, .1)
    peak = np.abs(au).max(); clip = (np.abs(au) > .98).mean()
    fr = int(.05 * SR); rms = np.array([np.sqrt(np.mean(au[i:i + fr] ** 2)) for i in range(0, len(au) - fr, fr)]); voiced = rms[rms > rms.max() * .1]
    dips = (np.sum(np.diff((voiced < np.median(voiced) * .25).astype(int)) == 1) if len(voiced) else 9)   # sudden drop-outs mid sentence
    pace_ok = 5 <= cps <= (24 if 'whisper' not in style else 20)
    s = sim - (0 if pace_ok else .25) - clip * 5 - dips * .03 - (.2 if peak < .05 else 0)
    return s, sim, hyp
meta = []
CFG, STEPS, MODE = job.get('cfg', 2.0), job.get('steps', 18), job.get('mode', 'style')
PTXT = None
if MODE == 'prompt' or any(l.get('mode') == 'prompt' for l in job['lines']):
    r16, _ = sf.read(ref); r16 = np.interp(np.arange(0, len(r16), 48000 / 16000), np.arange(len(r16)), r16).astype(np.float32)
    PTXT = ' '.join(x.text.strip() for x in asr.transcribe(r16, language=lang, beam_size=5)[0]); print('REF TEXT', PTXT, flush=True)
def gen(text, prompt, md=None):
    md = md or MODE
    if md == 'prompt': return m.generate(text=text, prompt_wav_path=ref, prompt_text=PTXT, cfg_value=1.8, inference_timesteps=STEPS)
    return m.generate(text=prompt, reference_wav_path=ref, cfg_value=CFG, inference_timesteps=STEPS)
for i, l in enumerate(job['lines']):
    text, style = l['text'], l.get('style', '')
    prompt = (f'({style})' if style else '') + text
    best = None
    for tries, seed in enumerate([11, 23, 37, 51, 73]):
        import torch; torch.manual_seed(seed + i * 7)
        w = np.asarray(gen(text, prompt, l.get('mode')), dtype=np.float32).reshape(-1)
        sc = score(w, text, style)
        print(f'line {i} seed {seed} score {sc[0]:.3f} sim {sc[1]:.3f} :: {sc[2]}', flush=True)
        if best is None or sc[0] > best[0]: best = (sc[0], w, sc)
        if tries >= 2 and best[0] > .9: break
    w = best[1]
    raw = os.path.join(out, f'raw_{i:02d}.wav'); sf.write(raw, w, SR)
    # 2) post: trim, gentle denoise, de-ess, even loudness per line so the voice never jumps closer/further
    fin = os.path.join(out, f'line_{i:02d}.wav')
    ff(raw, fin, job.get('post_af', 'highpass=f=60,adeclick,afftdn=nf=-35:nr=6,deesser=i=0.3') + ',silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,afade=t=in:d=0.01,areverse,afade=t=in:d=0.04,areverse')
    y, sr = sf.read(fin); meter = pyln.Meter(sr); target = -21 if 'whisper' in style else -19
    try: y = pyln.normalize.loudness(y, meter.integrated_loudness(y), target)
    except Exception: pass
    y = np.clip(y, -.95, .95); sf.write(fin, y, sr)
    # word timings for captions
    a16 = np.interp(np.arange(0, len(y), sr / 16000), np.arange(len(y)), y).astype(np.float32)
    segs, _ = asr.transcribe(a16, language=lang, word_timestamps=True, condition_on_previous_text=False)
    words = [[x.word.strip(), x.start, x.end] for s in segs for x in s.words]
    meta.append({'i': i, 'text': text, 'style': style, 'dur': len(y) / sr, 'score': best[2][0], 'sim': best[2][1], 'words': words})
json.dump(meta, open(os.path.join(out, 'meta.json'), 'w'), ensure_ascii=False, indent=1)
bad = [x['i'] for x in meta if x['sim'] < .8]; print('LOW-SIM LINES', bad)
