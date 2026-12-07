import glob,re,json,wave,subprocess,sys
def dur(f):
    w=wave.open(f); d=w.getnframes()/w.getframerate(); w.close(); return d
out=[]
for p in range(1,9):
    fs={}
    for f in glob.glob(f'r/s{p}/*_n.wav'):
        m=re.match(r'.*/(\d+)_(\d+)_n\.wav',f); i,sd=int(m[1]),int(m[2])
        if i not in fs or sd>fs[i][0]: fs[i]=(sd,f)
    ds=[dur(fs[i][1]) for i in sorted(fs)]
    vd=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'r/s{p}/voice.wav']))
    print(p,len(ds),round(sum(d+.12 for d in ds),2),round(vd,2)); out+=ds
json.dump(out,open('sent_durs.json','w')); print(len(out))
