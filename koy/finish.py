import sys,subprocess,numpy as np,wave
# words with their times inside each voice file; (file, from, to, start in video)
W={'n':[("Bu",0,.16),("yaşlı",.24,.48),("köylü,",.56,1.08),("bakkala",1.2,1.6),("her",1.68,1.84),("sabah",1.92,2.24),("bir",2.32,2.48),("kilo",2.56,2.72),("yağ",2.8,2.96),("satardı.",3.04,3.8),("Ta",4.08,4.24),("ki",4.32,4.48),("bakkal,",4.64,5.2),("yağı",5.28,5.44),("tartana",5.52,5.92),("kadar...",6,6.88),("Meğer",6.96,7.28),("hile,",7.36,7.88),("bakkalın",8,8.4),("kendi",8.48,8.72),("ekmeğindeymiş.",8.8,9.92)],
'k':[("Selamün",0,.4),("aleyküm",.48,.8),("Hasan",.88,1.04),("Efendi!",1.12,1.72),("Yağını",1.92,2.16),("getirdim.",2.24,2.72),("Kadı",3.2,3.4),("efendi,",3.44,4),("benim",4.16,4.4),("terazimin",4.48,4.96),("ağırlığı",5.04,5.36),("yoktur.",5.44,5.92),("Her",6.24,6.4),("gün",6.48,6.64),("bu",6.72,6.8),("adamdan",6.96,7.28),("bir",7.36,7.52),("kiloluk",7.6,7.92),("ekmek",8,8.24),("alırım.",8.32,8.8),("Onu",8.96,9.16),("kefeye",9.2,9.52),("koyar,",9.6,10.16),("yağı",10.24,10.48),("ona",10.56,10.72),("göre",10.8,10.96),("tartarım.",11,11.68)],
'b':[("Sekiz",0,.48),("yüz",.56,.64),("gram",.72,.96),("mı?!",1.04,1.68),("Bunca",1.72,2),("zaman",2.08,2.32),("beni",2.4,2.52),("kandırmış!",2.56,3.28),("Doğru",3.68,3.92),("kadıya!",4,4.64)],
'q':[("Söyle",0,.24),("bakalım...",.32,1.04),("Neden",1.08,1.36),("sekiz",1.44,1.68),("yüz",1.76,1.92),("gramı,",2,2.52),("bir",2.64,2.72),("kilo",2.88,3.04),("diye",3.12,3.28),("satarsın?",3.4,4.16)]}
SEG=[('n',0,3.9,.2),('k',0,2.9,11.7),('n',4.0,6.9,14.7),('b',0,4.7,20.2),('q',0,4.2,27.7),('k',3.1,11.75,32.3),('n',6.92,9.95,41.2)]
def ts(t): return "0:%02d:%05.2f"%(t//60,t%60)
def subs():
    L=["[Script Info]","PlayResX: 1080","PlayResY: 1920","[V4+ Styles]",
    "Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginV",
    "Style: d,DejaVu Sans,74,&H00FFFFFF,&H00101010,1,1,6,2,2,260","[Events]","Format: Layer,Start,End,Style,Text"]
    for f,a,b,at in SEG:
        ws=[w for w in W[f] if a<=w[1]<b]; i=0
        while i<len(ws):
            g=ws[i:i+2]; i+=2
            L.append("Dialogue: 0,%s,%s,d,%s"%(ts(at+g[0][1]-a),ts(at+g[-1][2]-a),' '.join(x[0] for x in g)))
    open('subs.ass','w',encoding='utf-8').write('\n'.join(L))
def run(*a): subprocess.run(['ffmpeg','-y','-loglevel','error',*a],check=True)
if sys.argv[1]=='video':   # finish.py video FRAMEDIR  -> silent.mp4 (sun glow + captions)
    subs()
    run('-framerate','24','-i',sys.argv[2]+'/f_%05d.jpg','-filter_complex',
        "format=gbrp,split[a][b];[b]curves=all='0/0 0.82/0 1/1',scale=270:480,gblur=sigma=14,scale=1080:1920[g];[a][g]blend=all_mode=screen,ass=subs.ass,format=yuv420p",
        '-c:v','libx264','-crf','19','-preset','medium','silent.mp4')
else:                      # finish.py audio VOICEDIR (n.mp3 k.mp3 b.mp3 q.mp3) -> final.mp4
    sr=44100; mix=np.zeros(45*sr,np.float32); rng=np.random.default_rng(3)
    def add(x,at,g=1.0):
        i=int(at*sr); x=x[:len(mix)-i]; mix[i:i+len(x)]+=x*g
    for f,a,b,at in SEG:
        raw=subprocess.run(['ffmpeg','-loglevel','error','-ss',str(a),'-t',str(b-a),'-i',f'{sys.argv[2]}/{f}.mp3','-f','f32le','-ac','1','-ar',str(sr),'-'],capture_output=True,check=True).stdout
        x=np.frombuffer(raw,np.float32).copy(); n=int(.02*sr); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); add(x,at)
    t=np.arange(int(.25*sr))/sr
    knock=(sum(g*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f,g,d in ((170,.8,30),(620,.45,22),(1430,.3,18),(2380,.18,26)))+rng.standard_normal(len(t))*np.exp(-t*160)*.5).astype(np.float32)
    for k in (9.65,10.05,10.45): add(knock,k,.6)
    step=(rng.standard_normal(int(.09*sr))*np.exp(-np.arange(int(.09*sr))/sr*55)).astype(np.float32)
    step=np.convolve(step,np.ones(14)/14,'same').astype(np.float32)
    for k in np.concatenate([np.arange(4.3,8.9,.5),np.arange(25.1,27.4,.42)]): add(step,k,.5)
    clink=(np.sin(2*np.pi*1850*t)*np.exp(-t*14)).astype(np.float32); add(clink,16.1,.18); add(clink,16.4,.12)
    mix=np.clip(mix,-1,1)
    with wave.open('mix.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((mix*32767).astype(np.int16).tobytes())
    run('-i','silent.mp4','-i','mix.wav','-c:v','copy','-af','loudnorm=I=-15:TP=-1.5','-ar','48000','-c:a','aac','-b:a','192k','-shortest','final.mp4')
