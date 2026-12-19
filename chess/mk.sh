g=$1; out=$2
GI=$g python3 render916.py sounds 2>/dev/null
GI=$g python3 - <<'PY'
import json, os, numpy as np, soundfile as sf
J=json.load(open('sounds916_'+os.environ['GI']+'.json'));sr=48000
out=np.zeros((int(J['total']*sr)+sr,2),np.float32)
S={k:sf.read(os.path.join('snd',k+'.wav'),dtype='float32')[0] for k in ['Move','Capture','Check','Victory']}
for t,k in J['s']:
  for kk,g in ([('Move',.9),('Check',.6)] if k=='Check' else [('Capture',.9),('Victory',.8)] if k=='Victory' else [(k,.9)]):
    a=S[kk];i=int(t*sr);out[i:i+len(a)]+=a*g
sf.write('sfx_'+os.environ['GI']+'.wav',np.clip(out,-1,1),sr)
PY
GI=$g python3 render916.py video v_$g.mp4 2>/dev/null && ffmpeg -loglevel error -y -i v_$g.mp4 -i sfx_$g.wav -c:v copy -c:a aac -b:a 192k -shortest $out
