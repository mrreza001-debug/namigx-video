import sys, math, random, json
args = sys.argv[1:]; sys.argv = sys.argv[:1]
sys.path.insert(0,'/home/claude'); from s import *
W,H=1920,1080
def fence(x0,x1,y,z=0):
    M=mat((.45,.3,.15),.8,bump=12)
    for x in [x0+i*.35 for i in range(int((x1-x0)/.35))]: box((x,y,z+.3),(.08,.05,.6),M,bevel=.01)
    for h in (.2,.45): box(((x0+x1)/2,y-.03,z+h),(x1-x0,.04,.07),M,bevel=.01)
def cat(x,y,z):
    M=mat((.15,.14,.13),.9,bump=40)
    ball((x,y,z+.12),(.2,.1,.12),M); ball((x-.2,y,z+.2),(.09,.08,.09),M)
    for s in(-1,1): cone((x-.2,y+s*.05,z+.31),.035,0,.09,M)
    ball((x+.25,y,z+.1),(.18,.04,.04),M,(0,.3,0))
def street():
    reset((.14,.35,.8),(.78,.86,.92),.9); random.seed(21)
    ground((.2,.3,.1),6,80,.9)
    box((0,0,.01),(12,1.8,.02),mat((.45,.36,.25),.95,bump=30))
    house(.9,3.4,2.6,2.2,(.85,.7,.45),(.55,.15,.1),False)
    house(3.9,3.8,2.2,2.0,(.8,.82,.78),(.25,.2,.3),False)
    house(-2.2,4.2,2.2,1.9,(.7,.55,.5),(.3,.3,.35),False)
    box((.9,2.55,1.65),(1.6,.12,.35),mat((.7,.15,.1),.5))
    cat(1.9,3.4,2.55)
    scatter(18,lambda x,y:pine(x,y,random.uniform(.9,1.6),(.03,random.uniform(.15,.25),.06)),(-9,9),(7,13))
    fence(1.5,5,1.6)
    quad(.95,-.4,(.45,.25,.1),(.9,.8,.6),'dog')
    sun((45,15,35),(1,.9,.72),4.5,5); sun((60,-30,-120),(.6,.75,1),1)
    render('street.png',W,H,(0,-6.4,1.7),(.3,0,1.35),36,(.5,0,1.2),1.6)
def bridge(broken):
    reset((.14,.35,.8),(.78,.86,.92),.9); random.seed(22)
    ground((.15,.3,.08),6,80,.9)
    box((0,0,.03),(5.0,9,.06),mat((.08,.3,.5),.04,.4,metal=.3),bevel=0)   # water
    for sx in (-1,1): box((sx*3.7,0,.25),(2.4,9,.5),mat((.22,.3,.1),.95,bump=8),bevel=.1)
    M=mat((.42,.27,.13),.8,bump=14)
    for i in range(14):
        x=-2.3+i*.36
        if broken and abs(x-1.0)<.2: continue
        box((x,0,.62),(.33,1.4,.07),M,(0,0,random.uniform(-.01,.01)),.01)
    for sy in (-.7,.7):
        for i in range(8): box((-2.2+i*.7,sy,1.0),(.08,.08,.8),M,bevel=.01)
        box((0,sy,1.4),(5.2,.07,.07),M,bevel=.01)
    box((0,-.6,.5),(5,.12,.2),M)
    if broken:
        for k in range(5): ball((1.0+random.uniform(-.2,.2),random.uniform(-.2,.2),.12+k*.08),(.15,.15,.1),mat((.9,.95,1),.1,.5))
    scatter(26,lambda x,y:pine(x,y,random.uniform(.9,1.7),(.03,random.uniform(.15,.25),.06)),(-9,9),(4,12))
    sun((45,15,35),(1,.88,.7),4,5); sun((60,-30,-120),(.6,.75,1),1)
    render(('bridge2' if broken else 'bridge')+'.png',W,H,(0,-6.6,1.6),(.3,0,.9),36,(.5,0,.8),1.8)
def room(kind):
    night = kind=='home'
    reset((.02,.02,.04) if night else (.1,.08,.07),(.05,.04,.05),.5)
    random.seed(23)
    ground((.28,.15,.07),4,30,.55)
    for i in range(-10,11): box((i*.5,0,.003),(.015,20,.006),mat((.1,.05,.02)),bevel=0)
    box((0,3.2,2.2),(14,.2,5),mat((.5,.42,.32) if not night else (.28,.2,.24),.9,bump=12))
    box((2.4,3.07,2.0),(1.7,.1,1.6),mat((.02,.04,.12) if night else (.7,.85,1),.2,1.4 if night else 3))
    F=mat((.35,.22,.12))
    for dx in(-.85,0,.85): box((2.4+dx,3.0,2.0),(.07,.07,1.7),F)
    for dz in(-.8,0,.8): box((2.4,3.0,2.0+dz),(1.8,.07,.07),F)
    if kind=='nermin':
        box((1.0,2.0,.3),(1.2,.7,.6),mat((.3,.17,.08),.7,bump=25)); box((1.0,2.0,.63),(1.25,.75,.12),mat((.35,.2,.1),.7,bump=25))
        for x in(.65,1.35): box((x,1.64,.35),(.1,.04,.65),mat((.5,.4,.2),.3,metal=.9))
        box((-.9,2.6,.45),(1.3,.8,.07),mat((.3,.18,.09))); 
        for x in(-1.4,-.4):box((x,2.6,.2),(.07,.07,.4),mat((.3,.18,.09)))
        cone((-.9,2.6,.58),.1,.08,.14,mat((.9,.85,.75)));cone((-.65,2.6,.52),.08,.06,.1,mat((.9,.85,.75)))
        ball((.2,1.3,.01),(1.4,1.0,.02),mat((.5,.12,.1),1,bump=30))
        point((-.3,1.5,2.5),(1,.7,.4),160,.4); sun((50,10,40),(1,.85,.65),2.5,5)
    else:
        box((1.3,2.0,.75),(2.2,1.1,.09),mat((.4,.25,.12),.7,bump=14))
        for x in(.4,2.2):
            for y in(1.6,2.4): box((x,y,.37),(.09,.09,.74),mat((.35,.2,.1)))
        box((1.0,1.85,.82),(.6,.45,.05),mat((.95,.93,.88),.8)); box((1.35,1.9,.84),(.04,.3,.02),mat((.1,.1,.4)))
        cone((1.9,2.1,.9),.18,.08,.35,mat((1,.7,.3),.5,4)); point((1.9,1.8,1.3),(1,.65,.3),90,.15)
        for x in(.2,2.4): box((x,1.2,.45),(.45,.45,.08),mat((.4,.22,.1))); box((x,1.4,.85),(.45,.07,.8),mat((.4,.22,.1)))
        point((-.5,1,2.4),(1,.6,.3),70,.4); sun((50,10,40),(.35,.45,1),.8,5)
    render(kind+'.png',W,H,(0,-8.2,1.9),(.4,0,1.5),38,(.5,0,1.1),1.8)
for a in args or ['street','bridge','bridge2','nermin','home']:
    {'street':street,'bridge':lambda:bridge(False),'bridge2':lambda:bridge(True),'nermin':lambda:room('nermin'),'home':lambda:room('home')}[a]()
