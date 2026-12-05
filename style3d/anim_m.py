import sys, math, json, subprocess, re
sys.path.insert(0,'/home/claude')
_a=sys.argv; sys.argv=sys.argv[:1]
from s import person
sys.argv=_a
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
K = 1.0; FPS = 30; DUR = 51.95
text = "Telefonun:0.0 az:0.6 önce:0.756 titredi.:0.978 Cebinden:1.796 çıkardın,:2.822 baktın...:3.556 hiçbir:4.255 şey:4.6 yok.:4.844 Ne:5.29 mesaj:5.578 var,:5.933 ne:6.111 arama.:6.311 Sakin:7.008 ol,:7.622 delirmiyorsun.:7.778 Buna:8.902 hayalet:9.178 titreşim:9.644 deniyor:10.289 ve:10.644 pek:10.933 çok:11.178 insan:11.333 bunu:11.644 yaşıyor.:11.889 Peki:12.602 neden?:12.844 Çünkü:13.572 beynin:13.911 sürekli:14.289 bir:14.733 mesaj:15.022 bekliyor.:15.222 Pantolonun:16.025 bacağına:16.733 sürtünüyor,:17.244 bir:18.351 kasın:18.622 hafifçe:18.933 seğiriyor,:19.489 çantanın:20.442 askısı:21.067 kayıyor...:21.6 Beynin:22.39 bu:22.778 küçücük:22.956 hissi:23.4 yakalıyor:23.689 ve:24.378 hemen:24.756 karar:25.022 veriyor::25.444 Mesaj:26.192 geldi!:26.689 Neden:27.341 bu:27.689 kadar:27.978 acele:28.2 ediyor?:28.6 Çünkü:29.233 ona:29.644 göre:29.867 önemli:30.311 bir:30.733 mesajı:31.222 kaçırmak,:31.622 yanlış:32.594 alarmdan:33.022 daha:33.489 kötü.:33.844 Telefonunu:34.456 sık:35.133 sık:35.311 kontrol:35.533 ediyorsan:36.067 bunu:36.556 daha:36.8 çok:37.067 yaşayabilirsin.:37.267 Denemek:38.345 ister:38.778 misin?:39.022 Telefonu:39.619 birkaç:40.133 gün:40.533 başka:40.622 cebine:40.956 koy.:41.422 Gereksiz:41.816 bildirimleri:42.356 kapat.:43.022 Beynine:43.508 biraz:44.022 sessizlik:44.311 ver.:44.911 Bu:45.438 arada...:45.689 cebin:46.407 az:47.252 önce:48.289 titremedi:48.578 mi?:49.289 Bir:49.822 daha:49.956 bak.:50.067"
W_ = [(m[0], float(m[1])*K) for m in (x.rsplit(':',1) for x in text.split())]
groups=[]; i=0
while i < len(W_):
    g=[W_[i]]
    if not re.search(r'[.?!,:]$', W_[i][0]) and i+1<len(W_): g.append(W_[i+1])
    groups.append(g); i+=len(g)
SC=[(0,'room'),(8.89,'ghost'),(13.55,'brain'),(16.05,'park'),(22.0,'brain'),(25.8,'alarm'),(33.4,'room'),(37.95,'dusk'),(46.05,'room')]
XO=[0, 0.58, 0.73, 0.95, 1.92, 2.43, 3.09, 4.06, 4.38, 4.55, 5.19, 5.36, 5.75, 6.12, 6.32, 7.13, 7.65, 7.94, 8.89, 9.17, 9.59, 10.09, 10.52, 10.7, 10.95, 11.16, 11.47, 11.67, 12.62, 12.9, 13.62, 13.99, 14.32, 14.72, 14.84, 15.21, 16.1, 16.77, 17.21, 17.97, 18.22, 18.8, 19.31, 20.12, 20.69, 21.08, 22.04, 22.5, 22.65, 23.12, 23.45, 24.04, 24.28, 24.64, 24.97, 25.86, 26.34, 26.96, 27.35, 27.47, 27.76, 28.06, 28.6, 28.93, 29.15, 29.54, 29.9, 30.0, 30.35, 31.31, 31.74, 32.24, 32.46, 33.51, 34.16, 34.39, 34.56, 35.03, 35.83, 36.15, 36.35, 36.58, 38.01, 38.41, 38.71, 39.44, 39.89, 40.23, 40.42, 40.75, 41.09, 41.88, 42.37, 42.97, 43.85, 44.28, 44.57, 45.14, 46.12, 46.34, 47.4, 47.69, 47.81, 48.01, 48.5, 48.87, 49.02, 49.25, 55]; XN=[0, 0.6, 0.756, 0.978, 1.796, 2.822, 3.556, 4.255, 4.6, 4.844, 5.29, 5.578, 5.933, 6.111, 6.311, 7.008, 7.622, 7.778, 8.902, 9.178, 9.644, 10.289, 10.644, 10.933, 11.178, 11.333, 11.644, 11.889, 12.602, 12.844, 13.572, 13.911, 14.289, 14.733, 15.022, 15.222, 16.025, 16.733, 17.244, 18.351, 18.622, 18.933, 19.489, 20.442, 21.067, 21.6, 22.39, 22.778, 22.956, 23.4, 23.689, 24.378, 24.756, 25.022, 25.444, 26.192, 26.689, 27.341, 27.689, 27.978, 28.2, 28.6, 29.233, 29.644, 29.867, 30.311, 30.733, 31.222, 31.622, 32.594, 33.022, 33.489, 33.844, 34.456, 35.133, 35.311, 35.533, 36.067, 36.556, 36.8, 37.067, 37.267, 38.345, 38.778, 39.022, 39.619, 40.133, 40.533, 40.622, 40.956, 41.422, 41.816, 42.356, 43.022, 43.508, 44.022, 44.311, 44.911, 45.438, 45.689, 46.407, 47.252, 48.289, 48.578, 49.289, 49.822, 49.956, 50.067, 54.95]
def interp(v,a,b):
    import bisect
    i=max(0,min(len(a)-2,bisect.bisect_right(a,v)-1)); return b[i]+(v-a[i])*(b[i+1]-b[i])/max(1e-6,a[i+1]-a[i])
SC=[(interp(t,XO,XN) if t else 0,n) for t,n in SC]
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
AUDIO='/home/claude/sv/voice.wav'; TEMPO=0.9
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
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r',str(FPS),'-i','-','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','vm.mp4'],stdin=subprocess.PIPE)
only=[float(a) for a in sys.argv[1:]]
for fi in ([int(a*FPS) for a in only] or range(int(DUR*FPS))):
    t=fi/FPS; si=max(i for i,(s,_) in enumerate(SC) if s<=t); s0,n=SC[si]; s1=SC[si+1][0] if si+1<len(SC) else DUR
    u=(t-s0)/(s1-s0); e=u*u*(3-2*u); T=interp(t,XN,XO)
    im=plates[n].copy(); px,py=pts[n][0]*1188, pts[n][1]*2112
    over=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(over)
    if (n=='room' and (T<1.7 or T>47.3)) or n=='ghost' and 9.1<T<11: buzz(d,px,py,t,95 if n=='room' else 70,260,(130,220,255))
    if n=='park' and 18<T<19.9: buzz(d,330,1420,t,60,200,(255,235,80))
    if n=='brain' and T>22: buzz(d,px,py,t,120,220,(255,220,60))
    if n=='alarm': buzz(d,px,py,t,150,300,(255,240,120)); d.rectangle([0,0,1188,2112],fill=(255,40,0,int(22+22*math.sin(t*6))))
    im.alpha_composite(over)
    bob=math.sin(t*2.4)*7; hop=-abs(math.sin(min(1,(t-s0)/.45)*math.pi))*38
    shake=math.sin(t*70)*5 if (n=='room' and T<1.6) else 0
    x=int(1188*.25-PW/2+shake); y=int(2112*.755-PH*672/700+bob*.5+hop)
    im.alpha_composite(sh,(x,int(2112*.755)-45)); im.alpha_composite(sprite(n,(t%3.1)<.13,MOUTH[fi],arms(t,fi)),(x,y))
    hx,hy=x+PW*.82,y-40
    if n=='room' and T<9: badge(im,hx,hy,(T-3.9)*K,'?')
    if n=='room' and T>47: badge(im,hx,hy,(T-48.0)*K,'!')
    if n=='brain' and T<16: badge(im,hx,hy,(T-14.85)*K,'msg')
    if n=='park' and T<22: badge(im,hx,hy,(T-18.2)*K,'?')
    if n=='alarm': badge(im,600,520,(T-25.86)*K,'msg'); badge(im,hx,hy,(T-26.3)*K,'!')
    if n=='room' and 33<T<38:
        for k,(bx,tt) in enumerate(((850,34.2),(640,35.0),(900,36.4))): badge(im,bx,520+k*150,(T-tt)*K,'msg')
    if n=='dusk' and T>42: badge(im,px,py-330,(T-42.4)*K,'mute')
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
