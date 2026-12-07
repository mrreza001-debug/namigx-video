import sys, math, json, subprocess, re, glob, os, bisect, functools
sys.path.insert(0,'/home/claude/t')
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from stick2 import stick
W,H,FPS=1920,1080,30; TEMPO=0.92
S=json.load(open('story_sent.json')); N=len(S)
AUD=sys.argv[1]; DUR_S=json.load(open('sent_durs.json'))   # per-sentence raw durations
OUT=sys.argv[2]; only=[float(a) for a in sys.argv[3:]]
t0=0; ST=[]
for d in DUR_S: ST.append(t0/TEMPO); t0+=d+0.12
END=t0/TEMPO; DUR=END+1.5
pcm=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',AUD,'-af',f'atempo={TEMPO}','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
hop=16000//FPS; NF=int(DUR*FPS)+2
rms=np.array([np.sqrt(np.mean(pcm[i*hop:(i+1)*hop]**2)) if i*hop<len(pcm) else 0 for i in range(NF)])
lv=rms/np.percentile(rms[rms>.005],90)
MOUTH=[0 if v<.12 else 1 if v<.38 else 2 if v<.75 else 3 for v in lv]
for i in range(1,NF):
    if MOUTH[i]-MOUTH[i-1]>2: MOUTH[i]=2
REST=((70,460),(330,460))
G=[((70,460),(372,290)),((34,335),(366,335)),((36,262),(330,458)),((70,458),(362,228)),((38,250),(362,250)),((70,460),(374,380)),((30,385),(370,385))]
keys=[0.0]+[ST[i] for i in range(1,N) if re.search(r'[.?!:]$',S[i-1][1])]
gk=[]; 
for s in keys:
    if not gk or s-gk[-1]>1.6: gk.append(s)
keys=gk
def arms(t,fi):
    k=max(i for i,s in enumerate(keys) if s<=t); u=min(1,(t-keys[k])/.4); u=u*u*(3-2*u)
    pv=G[(k-1)%len(G)] if k else REST; cu=G[k%len(G)]
    if t>END-.2: pv,cu,u=cu,REST,min(1,(t-END+.2)/.5)
    e=float(np.mean(lv[max(0,fi-4):fi+3])); beat=math.sin(t*9)*9*min(1,e)
    return tuple((round((a[0]+(b[0]-a[0])*u)/3)*3, round((a[1]+(b[1]-a[1])*u+(beat if j==0 else -beat))/3)*3) for j,(a,b) in enumerate(zip(pv,cu)))
TINT={'street':(1.02,.99,.94),'bridge':(1.02,.99,.94),'bridge2':(1.02,.99,.94),'nermin':(.95,.88,.8),'home':(.85,.8,.92)}
RIM={'street':(255,225,150),'bridge':(255,225,150),'bridge2':(255,225,150),'nermin':(255,185,110),'home':(255,170,100)}
plates={n:Image.open(f'{n}.png').convert('RGBA') for n in TINT}
PH=int(H*.83); PW=int(PH*400/700)
def prep(f,n):
    f=f.resize((PW,PH),Image.LANCZOS); a=f.getchannel('A')
    r=Image.merge('RGB',[c.point(lambda v,k=k:min(255,int(v*k))) for c,k in zip(f.split()[:3],[1-(1-q)*.35 for q in TINT[n]])]).convert('RGBA'); r.putalpha(a)
    e=ImageChops.subtract(a,ImageChops.offset(a,-6,4)).filter(ImageFilter.GaussianBlur(2)); c=Image.new('RGBA',r.size,RIM[n]+(0,)); c.putalpha(e.point(lambda v:int(v*.85)))
    return Image.alpha_composite(r,c)
@functools.lru_cache(maxsize=700)
def sprite(n,bl,m,a): return prep(stick(bl,m,*a),n)
sh=Image.new('RGBA',(PW,90),(0,0,0,0)); ImageDraw.Draw(sh).ellipse([PW*.18,25,PW*.82,65],fill=(0,0,0,140)); sh=sh.filter(ImageFilter.GaussianBlur(9))
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
def pop(t): return 0 if t<0 else min(1,t/.18)*(1+.25*math.sin(min(1,t/.35)*math.pi))
def badge(im,x,y,t,kind):
    s=pop(t)
    if s<=0: return
    L=Image.new('RGBA',(300,300),(0,0,0,0)); d=ImageDraw.Draw(L)
    if kind in '?!':
        d.ellipse([40,40,260,260],fill=(255,205,40),outline=(40,25,20),width=12); d.text((150,150),kind,font=F(150),fill=(40,25,20),anchor='mm')
    else:  # envelope
        d.rounded_rectangle([20,70,280,230],18,fill=(250,245,230),outline=(40,25,20),width=10); d.line([(25,78),(150,170),(275,78)],fill=(40,25,20),width=10); d.ellipse([125,135,175,185],fill=(200,50,40),outline=(40,25,20),width=6)
    z=max(1,int(300*s)); L=L.resize((z,z),Image.LANCZOS); im.alpha_composite(L,(int(x-z/2),int(y-z/2)))
# events by keyword: (sentence index -> kinds)
ev=[]
for i,(sc,t) in enumerate(S):
    if 'zarf' in t and ('buldu' in t or 'ikinci' in t): ev.append((ST[i],'env',5))
    if 'Köprüden geçme' in t or 'Nermin Teyze\'ye bugün git' in t: ev.append((ST[i],'!',4))
    if 'çatırtı' in t: ev.append((ST[i],'crash',2.5))
    if 'yağmur' in t.lower() and ('başla' in t or 'sağanak' in t): ev.append((ST[i],'rain',4))
    if t.startswith('Haklıydın') or 'Özür dilerim' in t: ev.append((ST[i],'?',3))
rain_spans=[(a,a+b) for a,k,b in ev if k=='rain']
crash=[a for a,k,b in ev if k=='crash']
scene_of=lambda t: S[max(0,bisect.bisect_right(ST,t)-1)][0] if True else 0
def plate_for(t):
    i=max(0,bisect.bisect_right(ST,t)-1); sc=S[i][0]
    if sc=='bridge' and crash and t>=crash[0]-.1: return 'bridge2'
    return sc
# scene boundaries for crossfade
bounds=[ST[i] for i in range(1,N) if plate_for(ST[i])!=plate_for(ST[i]-.01) or S[i][0]!=S[i-1][0]]
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p',OUT],stdin=subprocess.PIPE)
rng=np.random.RandomState(3)
def frame(fi):
    t=fi/FPS; n=plate_for(t)
    nb=[b for b in bounds if b<=t]; sb=nb[-1] if nb else 0
    im=plates[n].copy()
    if nb and t-sb<.5:   # crossfade from previous plate
        pn=plate_for(sb-.02); im=Image.blend(plates[pn],im,min(1,(t-sb)/.5))
    over=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(over)
    if any(a<=t<b for a,b in rain_spans) and n=='street':
        d.rectangle([0,0,W,H],fill=(20,30,60,70))
        for k in range(230):
            x=(rng.randint(0,W)+int(t*900))%W; y=(rng.randint(0,H)+int(t*1300))%H; d.line([x,y,x-14,y+46],fill=(190,210,240,150),width=3)
    if crash and crash[0]<=t<crash[0]+1.0 and n in('bridge','bridge2'):
        u=(t-crash[0]); d.rectangle([0,0,W,H],fill=(255,255,255,int(90*max(0,1-u*2.5))))
    im.alpha_composite(over)
    bob=math.sin(t*2.4)*5
    x=int(W*.06); feet=int(H*.95); y=int(feet-PH*658/700+bob*.5)
    if crash and crash[0]<=t<crash[0]+.6: x+=int(math.sin(t*90)*5)
    im.alpha_composite(sh,(x,feet-45)); im.alpha_composite(sprite(n,(t%3.3)<.13,MOUTH[min(fi,NF-1)],arms(t,fi)),(x,y))
    hx,hy=x+PW*.98,y+30
    for a,k,b in ev:
        if a<=t<a+b:
            if k=='env': badge(im,W*.55,H*.28,t-a,'env')
            elif k in('!','?'): badge(im,hx,hy,t-a,k)
    z=1.0+.045*min(1,(t-sb)/12) if True else 1
    cw,ch=W/z,H/z; cx=W*.5+(8*(t-sb))%1; 
    out=im.convert('RGB').transform((W,H),Image.AFFINE,(cw/W,0,W/2-cw/2,0,ch/H,H*.5-ch/2),Image.BICUBIC)
    if t>DUR-1: out=Image.blend(out,Image.new('RGB',(W,H)),min(1,(t-(DUR-1))/1))
    if t<.5: out=Image.blend(Image.new('RGB',(W,H)),out,t/.5)
    return out
if only:
    for a in only: frame(int(a*FPS)).save(f'g_{a}.jpg')
else:
    tot=int(DUR*FPS); a,b=int(os.environ.get('RS',0)),int(os.environ.get('RE',tot))
    for fi in range(a,b): ff.stdin.write(frame(fi).tobytes())
ff.stdin.close(); ff.wait()
print('dur',DUR,'end',END,'bounds',[round(b,1) for b in bounds])
