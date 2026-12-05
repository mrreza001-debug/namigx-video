import sys, math, json, subprocess, re
sys.path.insert(0,'/home/claude')
_a=sys.argv; sys.argv=sys.argv[:1]
from s import person
sys.argv=_a
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
K = 1/0.93; FPS = 30; DUR = 55.0
text = "Telefonun:0 az:.58 önce:.73 titredi.:.95 Cebinden:1.92 çıkardın,:2.43 baktın...:3.09 hiçbir:4.06 şey:4.38 yok.:4.55 Ne:5.19 mesaj:5.36 var,:5.75 ne:6.12 arama.:6.32 Sakin:7.13 ol,:7.65 delirmiyorsun.:7.94 Buna:8.89 hayalet:9.17 titreşim:9.59 deniyor:10.09 ve:10.52 pek:10.7 çok:10.95 insan:11.16 bunu:11.47 yaşıyor.:11.67 Peki:12.62 neden?:12.9 Çünkü:13.62 beynin:13.99 sürekli:14.32 bir:14.72 mesaj:14.84 bekliyor.:15.21 Pantolonun:16.1 bacağına:16.77 sürtünüyor,:17.21 bir:17.97 kasın:18.22 hafifçe:18.8 seğiriyor,:19.31 çantanın:20.12 askısı:20.69 kayıyor...:21.08 Beynin:22.04 bu:22.5 küçücük:22.65 hissi:23.12 yakalıyor:23.45 ve:24.04 hemen:24.28 karar:24.64 veriyor::24.97 Mesaj:25.86 geldi!:26.34 Neden:26.96 bu:27.35 kadar:27.47 acele:27.76 ediyor?:28.06 Çünkü:28.6 ona:28.93 göre:29.15 önemli:29.54 bir:29.9 mesajı:30.0 kaçırmak,:30.35 yanlış:31.31 alarmdan:31.74 daha:32.24 kötü.:32.46 Telefonunu:33.51 sık:34.16 sık:34.39 kontrol:34.56 ediyorsan:35.03 bunu:35.83 daha:36.15 çok:36.35 yaşayabilirsin.:36.58 Denemek:38.01 ister:38.41 misin?:38.71 Telefonu:39.44 birkaç:39.89 gün:40.23 başka:40.42 cebine:40.75 koy.:41.09 Gereksiz:41.88 bildirimleri:42.37 kapat.:42.97 Beynine:43.85 biraz:44.28 sessizlik:44.57 ver.:45.14 Bu:46.12 arada...:46.34 cebin:47.4 az:47.69 önce:47.81 titremedi:48.01 mi?:48.5 Bir:48.87 daha:49.02 bak.:49.25"
W_ = [(m[0], float(m[1])*K) for m in (x.rsplit(':',1) for x in text.split())]
groups=[]; i=0
while i < len(W_):
    g=[W_[i]]
    if not re.search(r'[.?!,:]$', W_[i][0]) and i+1<len(W_): g.append(W_[i+1])
    groups.append(g); i+=len(g)
SC=[(0,'room'),(8.89,'ghost'),(13.55,'brain'),(16.05,'park'),(22.0,'brain'),(25.8,'alarm'),(33.4,'room'),(37.95,'dusk'),(46.05,'room')]
SC=[(t*K,n) for t,n in SC]
base = person("#e6ab82","#2b1a12","#d9663a","#2f4260",'boy')
blink = base.copy(); d=ImageDraw.Draw(blink)
for x in (170,234):
    d.ellipse([(x-19)*3,134*3,(x+19)*3,177*3], fill="#e6ab82"); d.arc([(x-16)*3,142*3,(x+16)*3,166*3], 20,160, fill="#2a1a16", width=15)
TINT={'room':(.9,.83,.86),'ghost':(.78,.74,.95),'brain':(.72,.84,1),'alarm':(1,.68,.62),'park':(1.02,.99,.94),'dusk':(1,.85,.8)}
RIM={'room':(255,185,110),'ghost':(190,120,255),'brain':(80,190,255),'alarm':(255,80,40),'park':(255,225,150),'dusk':(255,160,90)}
plates={n:Image.open(f'{n}.png').convert('RGBA') for n in TINT}; pts={n:json.load(open(f'{n}.json')) for n in TINT}
PH=int(2112*.37*700/660); PW=int(PH*400/700)
def prep(f,n):
    f=f.resize((PW,PH),Image.LANCZOS); a=f.getchannel('A')
    r=Image.merge('RGB',[c.point(lambda v,k=k:min(255,int(v*k))) for c,k in zip(f.split()[:3],TINT[n])]).convert('RGBA'); r.putalpha(a)
    e=ImageChops.subtract(a,ImageChops.offset(a,-6,4)).filter(ImageFilter.GaussianBlur(2)); c=Image.new('RGBA',r.size,RIM[n]+(0,)); c.putalpha(e.point(lambda v:int(v*.85)))
    return Image.alpha_composite(r,c)
P={n:(prep(base,n),prep(blink,n)) for n in TINT}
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
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r',str(FPS),'-i','-','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','v.mp4'],stdin=subprocess.PIPE)
only=[float(a) for a in sys.argv[1:]]
for fi in ([int(a*FPS) for a in only] or range(int(DUR*FPS))):
    t=fi/FPS; si=max(i for i,(s,_) in enumerate(SC) if s<=t); s0,n=SC[si]; s1=SC[si+1][0] if si+1<len(SC) else DUR
    u=(t-s0)/(s1-s0); e=u*u*(3-2*u); T=t/K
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
    im.alpha_composite(sh,(x,int(2112*.755)-45)); im.alpha_composite(P[n][1 if (t%3.1)<.13 else 0],(x,y))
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
