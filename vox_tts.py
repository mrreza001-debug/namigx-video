# vox_tts.py <job.json> <out.wav> : direct VoxCPM2 (Apache-2.0) on CPU, no docker. Same outputs as vs_tts.py.
import json, sys, os, re, time, wave, subprocess
import numpy as np, soundfile as sf
job=json.load(open(sys.argv[1])); out=sys.argv[2]
VO=json.load(open('voices/v2.json')); VO.update(json.load(open('voices/narrator.json')) if os.path.exists('voices/narrator.json') else {})
from voxcpm import VoxCPM
m=VoxCPM.from_pretrained('openbmb/VoxCPM2'); SR=m.tts_model.sample_rate
os.makedirs('tmp/vs',exist_ok=True); refs={}
def tone(x): return np.asarray(x,dtype=np.float32).reshape(-1)
def ref(key):
    if key in refs: return refs[key]
    v=VO[key]; f=f'tmp/vs/ref_{key}.wav'
    if v.get('file') and os.path.exists(v['file']): refs[key]=(v['file'],v['text'])
    else:
        w=m.generate(text=f"({v['instruct']}){v['text']}",cfg_value=2.0,inference_timesteps=10); sf.write(f,tone(w),SR); refs[key]=(f,v['text'])
    print('ref',key,flush=True); return refs[key]
units=[]
for l in job['lines']:
    sp=[x.strip() for x in re.split(r'(?<=[.!?])\s+',l['text']) if x.strip()] or [l['text']]
    units+=[(x,l.get('vs_voice') or job.get('vs_voice')) for x in sp]
parts=[]; t0=time.time()
for i,(text,vk) in enumerate(units):
    rf,rt=ref(vk)
    for sd in (1,2,3):
        import torch; torch.manual_seed(job.get('vs_seed',7)+sd*101)
        w=tone(m.generate(text=text,prompt_wav_path=rf,prompt_text=rt,cfg_value=2.0,inference_timesteps=10))
        d=len(w)/SR
        if d<=len(text)/6.0+3 and d>.3: break
        print('retry',i,round(d,1),flush=True)
    f=f'tmp/vs/{i}_{sd}.wav'; sf.write(f,w,SR); g=f.replace('.wav','_n.wav')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-ar','48000','-ac','1',g],check=True); parts.append(g)
    print('line',i,round(d,1),round(time.time()-t0),'s',flush=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','lavfi','-i','anullsrc=r=48000:cl=mono','-t','0.12','tmp/vs/gap.wav'],check=True)
open('tmp/vs/list.txt','w').write(''.join(f"file '{os.path.basename(g)}'\nfile 'gap.wav'\n" for g in parts))
EQ='highpass=f=80,equalizer=f=250:t=q:w=1.2:g=-3,equalizer=f=3000:t=q:w=1.5:g=3,acompressor=threshold=-20dB:ratio=2:attack=8:release=120,alimiter=limit=0.95'
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i','tmp/vs/list.txt','-af',EQ,'-c:a','pcm_s16le',out],check=True)
