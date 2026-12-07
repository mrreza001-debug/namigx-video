import sys, math, json, subprocess, re
sys.path.insert(0,'/home/claude')
_a=sys.argv; sys.argv=sys.argv[:1]
from s import person
sys.argv=_a
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
K = 1.0; FPS = 30; DUR = 59.42
text = "Tam:0.0 uykuya:0.289 dalarken:0.844 birden:1.333 düşüyormuş:1.778 gibi:2.289 sıçradın:2.622 mı?:3.244 Kalbin:3.663 deli:4.067 gibi:4.4 çarptı,:4.6 ama:5.289 aslında:5.578 yatağından:5.956 bile:6.511 kıpırdamamıştın.:6.756 Bunun:8.0 bir:8.133 adı:8.333 var::8.6 uyku:8.933 sıçraması.:9.333 Peki:10.356 neden:10.644 oluyor?:11.0 Uyurken:11.75 vücudun:12.289 yavaş:12.933 yavaş:13.311 gevşer,:13.622 nefesin:14.511 ve:14.933 kalp:15.222 atışın:15.556 yavaşlar.:16.0 Beynin:16.844 bu:17.244 gevşemeyi:17.444 görünce:18.067 kafası:18.422 karışır.:18.844 Bazen:19.653 bunu:20.178 düşmeye:20.444 başlamak:20.867 gibi:21.489 yorumlar.:21.689 Hemen:22.481 kaslarına:22.8 alarm:23.333 gönderir::23.711 Tut:24.489 kendini!:24.711 İşte:25.556 o:25.844 ani:26.022 sıçrama:26.244 böyle:26.756 çıkar.:27.111 Bazı:27.773 bilim:28.267 insanları:28.556 bunun:29.089 çok:29.333 eski:29.6 bir:30.0 refleks:30.244 olduğunu:30.578 düşünüyor.:30.911 Atalarımız:31.66 ağaçlarda:32.356 uyurken,:32.889 düşmeyi:33.94 önleyen:34.511 bir:34.911 refleks:35.111 işe:35.533 yaramış:35.778 olabilir.:36.178 Bu:36.961 kesin:37.244 değil,:37.733 ama:38.022 akla:38.6 yatkın:39.0 bir:39.467 açıklama.:39.622 Çoğu:40.438 insan:40.844 bunu:41.111 yaşar:41.356 ve:41.8 çoğunlukla:42.022 tehlikeli:42.667 değildir.:43.222 Yorgunluk,:43.923 stres:44.867 ve:45.133 çok:45.622 kahve,:45.933 sıçramaları:46.289 artırabilir.:46.956 Bu:47.983 yüzden:48.133 akşam:48.422 telefonu:48.8 erken:49.333 bırak,:49.711 kahveyi:50.561 öğleden:51.111 sonra:51.556 bitir.:51.8 Beynine:52.524 sakin:53.0 bir:53.422 uyku:53.644 şansı:53.889 ver.:54.356 Bu:54.731 gece:54.911 sıçrarsan:55.133 korkma.:55.844 Beynin:56.61 sadece:57.067 seni:57.289 koruyor.:57.578"
W_ = [(m[0], float(m[1])*K) for m in (x.rsplit(':',1) for x in text.split())]
groups=[]; i=0
while i < len(W_):
    g=[W_[i]]
    if not re.search(r'[.?!,:]$', W_[i][0]) and i+1<len(W_): g.append(W_[i+1])
    groups.append(g); i+=len(g)
SC=[(0, 'room'), (8.0, 'dusk'), (11.84, 'brain'), (22.58, 'alarm'), (27.89, 'park'), (40.51, 'room'), (44.07, 'dusk'), (52.62, 'room')]
XO=[0,100]; XN=[0,100]
def interp(v,a,b):
    import bisect
    i=max(0,min(len(a)-2,bisect.bisect_right(a,v)-1)); return b[i]+(v-a[i])*(b[i+1]-b[i])/max(1e-6,a[i+1]-a[i])
SC=[(t,n) for t,n in SC]
sys.path.insert(0,'/home/claude/t')
from stick2 import stick
TINT={'room':(.9,.83,.86),'ghost':(.78,.74,.95),'brain':(.72,.84,1),'alarm':(1,.68,.62),'park':(1.02,.99,.94),'dusk':(1,.85,.8)}
RIM={'room':(255,185,110),'ghost':(190,120,255),'brain':(80,190,255),'alarm':(255,80,40),'park':(255,225,150),'dusk':(255,160,90)}
plates={n:Image.open(f'{n}.png').convert('RGBA') for n in TINT}; pts={n:json.load(open(f'{n}.json')) for n in TINT}
PH=int(2112*.37*700/660); PW=int(PH*400/700)
def prep(f,n):
    f=f.resize((PW,PH),Image.LANCZOS); a=f.getchannel('A')
    r=Image.merge('RGB',[c.point(lambda v,k=k:min(255,int(v*k))) for c,k in zip(f.split()[:3],[1-(1-q)*.35 for q in TINT[n]])]).convert('RGBA'); r.putalpha(a)
    e=ImageChops.subtract(a,ImageChops.offset(a,-6,4)).filter(ImageFilter.GaussianBlur(2)); c=Image.new('RGBA',r.size,RIM[n]+(0,)); c.putalpha(e.point(lambda v:int(v*.85)))
    return Image.alpha_composite(r,c)

import numpy as np, functools
AUDIO='/home/claude/m/r/short/voice.wav'; TEMPO=0.9
pcm=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',AUDIO,'-af',f'atempo={TEMPO}','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
N=int(DUR*FPS); hop_=16000//FPS
rms=np.array([np.sqrt(np.mean(pcm[i*hop_:(i+1)*hop_]**2)) if i*hop_<len(pcm) else 0 for i in range(N+2)])
lv=rms/np.percentile(rms[rms>.005],90)
MOUTH=[0 if v<.12 else 1 if v<.38 else 2 if v<.75 else 3 for v in lv]
for i in range(1,N):
    if MOUTH[i]-MOUTH[i-1]>2: MOUTH[i]=2
REST=((70,460),(330,460))
G=[((70,460),(372,290)),((34,335),(366,335)),((36,262),(330,458)),((70,458),(362,228)),((38,250),(362,250)),((70,460),(374,380)),((30,385),(370,385))]
starts=[0]+[W_[i+1][1] for i,(w,_) in enumerate(W_[:-1]) if re.search(r'[.?!,:]$',w)]
keys=[]
for s in starts:
    if not keys or s-keys[-1]>.7: keys.append(s)
def target(k): return G[k%len(G)]
def arms(t,fi):
    k=max(i for i,s in enumerate(keys) if s<=t); u=min(1,(t-keys[k])/.35); u=u*u*(3-2*u)
    prev=target(k-1) if k else REST; cur=target(k)
    if t>W_[-1][1]+.7: prev,cur,u=cur,REST,min(1,(t-W_[-1][1]-.7)/.35)
    e=float(np.mean(lv[max(0,fi-4):fi+3])); beat=math.sin(t*9)*9*min(1,e)
    return tuple((round((a[0]+(b[0]-a[0])*u)/3)*3, round((a[1]+(b[1]-a[1])*u+(beat if j==0 else -beat))/3)*3) for j,(a,b) in enumerate(zip(prev,cur)))
@functools.lru_cache(maxsize=900)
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
    elif kind=='msg':
        d.rounded_rectangle([20,70,280,220],30,fill=(255,255,255),outline=(40,25,20),width=10); d.polygon([(80,215),(65,270),(140,218)],fill=(255,255,255)); d.rectangle([60,105,215,125],fill=(60,130,230)); d.rectangle([60,155,175,175],fill=(160,170,185)); d.ellipse([230,40,295,105],fill=(230,50,40))
    else:
        d.ellipse([40,40,260,260],fill=(255,255,255),outline=(40,25,20),width=10); d.pieslice([100,85,200,205],180,360,fill=(70,75,90)); d.rectangle([100,143,200,190],fill=(70,75,90)); d.rectangle([80,185,220,205],fill=(70,75,90)); d.ellipse([132,200,168,232],fill=(70,75,90)); d.line([75,75,225,225],fill=(225,45,35),width=24)
    z=max(1,int(300*s)); L=L.resize((z,z),Image.LANCZOS); im.alpha_composite(L,(int(x-z/2),int(y-z/2)))
def buzz(d,x,y,t,w,h,col):
    ph=(t*4)%1
    for s in (-1,1):
        for k in range(3):
            r=w+k*34+ph*34; a=int(230*(1-(k+ph)/3.2))
            d.arc([x-r,y-h*.55,x+r,y+h*.55], 150 if s<0 else -30, 210 if s<0 else 30, fill=col+(a,), width=13)
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r',str(FPS),'-i','-','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','short_v.mp4'],stdin=subprocess.PIPE)
only=[float(a) for a in sys.argv[1:]]
for fi in ([int(a*FPS) for a in only] or range(int(DUR*FPS))):
    t=fi/FPS; si=max(i for i,(s,_) in enumerate(SC) if s<=t); s0,n=SC[si]; s1=SC[si+1][0] if si+1<len(SC) else DUR
    u=(t-s0)/(s1-s0); e=u*u*(3-2*u); T=t
    im=plates[n].copy(); px,py=pts[n][0]*1188, pts[n][1]*2112
    over=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(over)
    if n in('brain','alarm') and T>22.479999999999997: buzz(d,px,py,t,120,220,(255,220,60))
    if n=='alarm': d.rectangle([0,0,1188,2112],fill=(255,40,0,int(22+22*math.sin(t*6))))
    if n=='room' and T<8.0: buzz(d,px,py,t,95,260,(130,220,255))
    im.alpha_composite(over)
    bob=math.sin(t*2.4)*7; hop=-abs(math.sin(min(1,(t-s0)/.45)*math.pi))*38
    shake=math.sin(t*70)*5 if (n=='room' and T<1.6) else 0
    x=int(1188*.25-PW/2+shake); y=int(2112*.755-PH*672/700+bob*.5+hop)
    im.alpha_composite(sh,(x,int(2112*.755)-45)); im.alpha_composite(sprite(n,(t%3.1)<.13,MOUTH[fi],arms(t,fi)),(x,y))
    hx,hy=x+PW*.82,y-40
    badge(im,hx,hy,t-2.62,'?') if 2.62<=T<5.62 else None
    badge(im,hx,hy,t-24.53,'!') if 24.53<=T<27.53 else None
    badge(im,hx,hy,t-48.8,'mute') if 48.8<=T<51.8 else None
    badge(im,hx,hy,t-57.379999999999995,'!') if T>=57.379999999999995 else None
    z=1.0+.085*(e if si%2==0 else 1-e); cw,ch=1188/z,2112/z
    fx=.5+(.06*(e-.5) if si%3 else -.06*(e-.5))
    cx=min(max(1188*fx,cw/2),1188-cw/2); cy=min(max(2112*.52,ch/2),2112-ch/2)
    out=im.transform((1080,1920),Image.AFFINE,(cw/1080,0,cx-cw/2,0,ch/1920,cy-ch/2),Image.BICUBIC).convert('RGB')
    d=ImageDraw.Draw(out)
    g=next((g for k,g in enumerate(groups) if g[0][1]<=t<min(groups[k+1][0][1] if k+1<len(groups) else 99, g[-1][1]+1.0)),None)
    if g:
        words=[w.rstrip('.,:') for w,s in g]; fs=88
        while d.textlength(' '.join(words),font=F(fs))>940: fs-=4
        xx=540-d.textlength(' '.join(words),font=F(fs))/2
        for w,(_,s) in zip(words,g):
            if s<=t: d.text((xx,1545),w,font=F(fs),fill=(255,222,50) if w==words[sum(q<=t for _,q in g)-1] else 'white',stroke_width=9,stroke_fill=(15,10,10),anchor='ls')
            xx+=d.textlength(w+' ',font=F(fs))
    if only: out.save(f'f_{fi}.jpg')
    ff.stdin.write(out.tobytes())
ff.stdin.close(); ff.wait()
