import os, sys, math, random, bpy
HERE=os.path.dirname(os.path.abspath(__file__))
base=open(os.path.join(HERE,'base.py')).read()
# keep only materials and builders from the approved sample
head_=base.split("old_man((-.15,0,0)")[0]
mid=base[base.index("# counter with butter"):base.index("cx,cy,cz=")]
mid=mid[mid.index("bm_=bpy"):]
vill=base[base.index("def jar(p,s,m):"):base.index("protos=[]")]
head_=head_.replace("ico((0,-.47,-.275),(.11,.03,.032),dark,2)","ico((0,-.47,-.275),(.11,.03,.032),dark,2)")
head_=head_.replace("    new=[o for o in S.collection.objects if o not in before]","""    for s_ in (-1,1): ico((s_*.22,-.18,-2.40),(.15,.30,.10),fur,3)
    new=[o for o in S.collection.objects if o not in before]""")
exec(head_); exec(mid); exec(vill)
from mathutils import Vector as V

def group(fn):
    before=set(S.collection.objects); fn()
    new=[o for o in S.collection.objects if o not in before]
    e=bpy.data.objects.new('g',None); S.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent=e
    return e
def coll(fn):
    before=set(S.collection.objects); fn()
    c=bpy.data.collections.new('c')
    for o in [o for o in S.collection.objects if o not in before]: S.collection.objects.unlink(o); c.objects.link(o)
    return c
def put(c,loc,rz=0,sc=1):
    e=bpy.data.objects.new('i',None); e.instance_type='COLLECTION'; e.instance_collection=c
    e.location=loc; e.rotation_euler=(0,0,rz); e.scale=(sc,sc,sc); S.collection.objects.link(e); return e
def flat(name,col,rough=.5,metal=0,emit=0):
    m=mat(name,tuple(c*.8 for c in col),col,rough,6,(1,1,1),.15); p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Metallic'].default_value=metal
    if emit: p.inputs['Emission Color'].default_value=(*col,1); p.inputs['Emission Strength'].default_value=emit
    return m
tom=flat('tom',(.6,.02,.01),.25); cuc=flat('cuc',(.05,.22,.02),.4); app=flat('app',(.55,.12,.02),.22); gold=flat('gold',(.9,.62,.12),.18,1)
copper=flat('copper',(.65,.22,.09),.28,1); sunm=flat('sun',(1,.82,.45),.5,0,28); flame=flat('flame',(1,.45,.08),.5,0,12)
blk=mat('ashlar',(.38,.32,.23),(.62,.55,.42),.85,2.5,(1,1,3),.7)
blk2=mat('ashlar2',(.30,.25,.18),(.48,.42,.31),.85,3,(1,1,2),.7)

# ---------- characters (all with the same detail as the main man) ----------
def man(robe,wrap):
    return old_man((0,0,0),0,robe,wrap)
def man_coll(robe,wrap):
    def f():
        old_man((0,0,0),0,robe,wrap)
    return coll(f)
crowd=[man_coll(redv,linen),man_coll(cloth,linen),man_coll(fur,redv)]

def speaker(robe,wrap):
    before=set(S.collection.objects); e=man(robe,wrap)
    jaw=[]
    for o in S.collection.objects:
        if o in before or o==e: continue
        if o.type=='CURVE' and o.data.materials[0]==lip and o.data.splines[0].bezier_points[2].co.z<-.28: jaw.append(o)
        if o.type=='MESH' and o.data.materials[0]==teeth and o.location.z<-.28: jaw.append(o)
    return e,[(o,o.location.copy()) for o in jaw]
grocer,gjaw=speaker(robe1,linen)
seller,sjaw=speaker(cloth,redv)
kadi,kjaw=speaker(fur,linen)
def talk(jaw,a):
    for o,l in jaw: o.location=l+V((0,0,-.045*a))

# ---------- houses ----------
protos=[coll(lambda w=w,h=h,i=i: house(w,h,wall[i%4])) for i,(w,h) in enumerate(((2.2,2.3),(2.7,2.7),(1.9,3.0),(2.5,3.3),(2.1,2.2),(3.0,2.5)))] if False else None
wall=None
s_=vill
protos=[]
for i,(w,h) in enumerate(((2.2,2.3),(2.7,2.7),(1.9,3.0),(2.5,3.3),(2.1,2.2),(3.0,2.5))):
    wm=bpy.data.materials.get('w%d'%(i%4))
    protos.append(coll(lambda: house(w,h,wm)))

# ---------- stalls ----------
def pile(m,x,y,z,r,sx=1.0,n=(5,3,3)):
    for lv in range(n[2]):
        for i in range(n[0]-lv):
            for j in range(max(1,n[1]-lv)):
                ico((x+(i-(n[0]-lv-1)/2)*r*2*sx+random.uniform(-.01,.01),y+(j-(max(1,n[1]-lv)-1)/2)*r*2,z+lv*r*1.6),(r*sx,r,r),m,3)
def stall(kind,cm):
    box((0,0,.42),(2.1,.8,.84),wood,.04)
    for k in range(-4,5): box((k*.23,-.41,.42),(.2,.03,.74),wood,.01)
    for x in (-1.05,1.05): box((x,0,1.25),(.11,.11,2.5),wood,.02)
    for i in range(10):
        m_=cm if i%2 else linen
        box((-.99+i*.22,-.28,2.5),(.225,1.0,.025),m_,.004,(.3,0,0)); box((-.99+i*.22,-.76,2.31),(.21,.02,.13),m_,.004)
    if kind=='sebze':
        pile(tom,-.5,-.05,.92,.08); pile(cuc,.5,-.05,.9,.055,2.4,(2,4,3))
    elif kind=='elma':
        pile(app,-.5,-.05,.92,.085); pile(tom,.5,-.05,.92,.075)
        for x in (-.7,.1,.7): ico((x,-.55,.2),(.26,.26,.22),linen,3); pile(app,x,-.55,.42,.055,1,(3,3,2))
    elif kind=='bakir':
        for i in range(6):
            x=-.8+i*.32; tube([(x,0,.85),(x,0,.98),(x,0,1.1),(x,0,1.2)],[.09,.15,.05,.07],copper,10)
            tube([(x+.12,0,.98),(x+.2,0,1.08),(x+.1,0,1.14)],[.014,.014,.014],copper,3)
            ico((-.8+i*.32,-.3,.86),(.14,.14,.025),brass,3)
        for x in (-.7,0,.7):
            tube([(x,-.1,2.3),(x,-.1,1.85)],[.006,.006],iron,2); ico((x,-.1,1.72),(.17,.17,.13),copper,4)
    elif kind=='altin':
        box((0,0,.855),(1.9,.65,.025),redv,.005)
        for i in range(8):
            x=-.82+i*.23
            for k in range(3):
                tube([(x+.07*math.cos(a/12*math.tau),-.2+k*.17+.06*math.sin(a/12*math.tau),.88) for a in range(13)],[.014]*13,gold,3)
        for i in range(60): ico((random.uniform(-.8,.8),random.uniform(-.3,.3),.875+random.random()*.01),(.035,.035,.007),gold,2)
        for x in (-.5,.5):
            tube([(x+.2*math.cos(a/12*math.tau),.1,1.9+.25*math.sin(a/12*math.tau)) for a in range(13)],[.012]*13,gold,3)
stalls=[coll(lambda k=k,c=c: stall(k,c)) for k,c in (('sebze',cuc),('elma',redv),('bakir',robe1),('altin',redv))]
def vendor(x,y,rz,k,who):
    put(stalls[k],(x,y,-2.4),rz)
    back=V((-math.sin(rz),math.cos(rz),0))*.85
    put(crowd[who%3],(x+back.x,y+back.y,-.0-.02),rz)

# ---------- labyrinth market: winding lane x(y) ----------
def lane(y): return 2.4*math.sin(y*.23)+.8*math.sin(y*.61)
n=0
for k in range(0,17):
    y=-6+k*2.5
    for side in (-1,1):
        x=lane(y)+side*(4.6+random.uniform(-.3,.4))
        put(protos[(n*5+k)%6],(x,y,-2.4),-side*math.pi/2+random.uniform(-.25,.25),random.uniform(.92,1.08)); n+=1
        if k%2==0:
            put(protos[(n+2)%6],(x+side*3.4,y+1.2,-2.4),random.uniform(-.5,.5),1.25); n+=1
for k,y in enumerate((4.5,8,11.5,15,18.5,22,26,30)):
    side=-1 if k%2 else 1
    vendor(lane(y)+side*2.35,y,-side*math.pi/2,k%4,k)
for k,(dy,dx) in enumerate(((6,1.8),(19.5,-1.8),(13.5,1.8),(18,-1.7),(21,1.1),(24,-.4),(33,.6),(37,-.9))):
    put(crowd[k%3],(lane(dy)+dx,dy,-.02),random.uniform(-1.2,1.2),random.uniform(.9,1.0))
# lane-end houses close the view so it reads as a maze
for y,dx in ((20,5.5),(34,-4.5),(40,0),(40,3.5),(40,-7)):
    put(protos[int(y+dx)%6],(lane(y)+dx,y+2,-2.4),0,1.2)
for k in range(1300):
    y=random.uniform(-8,38)
    ico((lane(y)+random.uniform(-2.8,2.8),y,-2.42),(random.uniform(.07,.2),random.uniform(.07,.2),.03),stone if k%3 else bpy.data.materials['w2'],1)
box((0,25,-2.55),(120,130,.2),bpy.data.materials['w0'],0)
# grocer's stall, in the middle of the market, with butter, bread and the balance
box((0,-.95,-2.02),(3.0,.9,.62),wood,.05)
for k in range(-3,4): box((k*.4,-1.41,-2.05),(.36,.04,.52),wood,.015)
for x in (-1.55,1.55): box((x,-.2,-.5),(.2,.2,3.8),wood,.03)
box((0,-.25,1.42),(3.4,.3,.22),wood,.03)
for i in range(13):
    x=-1.56+i*.26; m_=redv if i%2 else linen
    box((x,-.62,1.62),(.265,1.05,.025),m_,.004,(.28,0,0)); box((x,-1.125,1.45),(.255,.02,.11),m_,.004)
for p,r in (((-.95,-1.05,-1.62),.3),((-.68,-1.18,-1.62),-.5),((-.84,-1.1,-1.45),.1)): loaf(p,1,r)
cx,cy,cz=.62,-1.12,-1.71
box((cx,cy,cz+.025),(.52,.2,.05),wood); tube([(cx,cy,cz),(cx,cy,cz+.56)],[.028,.022],brass); ico((cx,cy,cz+.6),(.04,.04,.04),brass)
def beam(): tube([(-.36,0,0),(0,0,.02),(.36,0,0)],[.014,.022,.014],brass); tube([(0,0,0),(0,0,.16)],[.008,.002],iron,2)
beamg=group(beam); beamg.location=(cx,cy,cz+.55)
def pan(food):
    for a in range(3):
        an=a/3*math.tau; tube([(0,0,0),(.17*math.cos(an),.17*math.sin(an),-.36)],[.004,.004],brass,2)
    ico((0,0,-.36),(.19,.19,.028),brass,4)
    food()
panL=group(lambda: pan(lambda: None)); panR=group(lambda: pan(lambda: loaf((0,0,-.26),.85,.2)))
butter_=group(lambda: box((0,0,0),(.2,.15,.12),butter,.03,(0,0,.3)))
def scale(tip,drop):   # tip>0: butter side rises (butter is light)
    beamg.rotation_euler=(0,tip,0)
    for p,sx in ((panL,-1),(panR,1)):
        p.location=(cx+sx*.36*math.cos(tip),cy,cz+.55-sx*.36*math.sin(tip))
    butter_.location=panL.location+V((0,0,-.27+drop))

# ---------- mosque ----------
def window(x,y,z,s=1):
    box((x,y,z),(.34*s,.08,.62*s),dark,.01); ico((x,y,z+.31*s),(.17*s,.04,.17*s),dark,3)
    tube([(x+.24*s*math.cos(a/8*math.pi),y-.05,z+.31*s+.24*s*math.sin(a/8*math.pi)) for a in range(9)],[.05*s]*9,blk2,3)
def cyl(x,y,z0,z1,r,m): tube([(x,y,z0),(x,y,z1)],[r,r],m,12)
def dome(x,y,z,r):
    cyl(x,y,z-.45,z+.05,r*1.04,blk2)
    ico((x,y,z),(r,r,r*.92),lead,6)
    for a in range(16):
        an=a/16*math.tau
        tube([(x+r*1.005*math.cos(an)*math.cos(t),y+r*1.005*math.sin(an)*math.cos(t),z+r*.925*math.sin(t)) for t in (0,.35,.7,1.05,1.4,1.55)],[.03]*6,lead,3)
    tube([(x,y,z+r*.9),(x,y,z+r*.92+r*.45)],[.07,.02],gold); ico((x,y,z+r*1.05),(.13,.13,.13),gold,2)
def mosque():
    for k in range(18):
        box((0,0,-2.3+k*.27),(7.0-(k%2)*.04,5,.25),blk,.025)
    for i in range(7):
        window(-3+i,-2.52,-1.2,1.15); window(-3+i,-2.52,.6,.9)
    box((0,0,2.5),(7.3,5.2,.18),blk2,.05)
    dome(0,0,3.4,2.1)
    for x,y in ((-2.6,-1.6),(2.6,-1.6),(-2.6,1.6),(2.6,1.6)): dome(x,y,2.95,.85)
    for a in range(12): window(2.12*math.sin((a-5.5)*.27),-2.16*math.cos((a-5.5)*.27),3.15,.55)
    for i in range(6):   # porch arcade
        x=-3.5+i*1.4; cyl(x,-3.6,-2.4,-.35,.12,stone)
        if i<5: tube([(x+.7-.7*math.cos(a/10*math.pi),-3.6,-.35+.55*math.sin(a/10*math.pi)) for a in range(11)],[.13]*11,blk2,5)
    box((0,-3.1,.42),(7.4,1.2,.2),lead,.04)
    for x in (-4.4,4.4):
        cyl(x,-1,-2.4,7.4,.34,blk);
        for z in (3.6,6.0):
            for k in range(4): cyl(x,-1,z+k*.07,z+k*.07+.06,.38+k*.07,blk2)
            for a in range(14):
                an=a/14*math.tau; cyl(x+.6*math.cos(an),-1+.6*math.sin(an),z+.28,z+.62,.025,stone)
            tube([(x+.6*math.cos(a/16*math.tau),-1+.6*math.sin(a/16*math.tau),z+.64) for a in range(17)],[.04]*17,stone,3)
        tube([(x,-1,7.4),(x,-1,9.3)],[.42,.01],lead,12); ico((x,-1,9.35),(.09,.09,.09),gold,2)
msq=coll(mosque)
put(msq,(lane(40)+.5,47,-1.2),0,1.25)

# ---------- home interior (x=100) and court (x=200) ----------
car1=flat('car1',(.32,.02,.02),.95); car2=flat('car2',(.02,.05,.17),.95); car3=flat('car3',(.7,.52,.2),.95); plaster=flat('plaster',(.62,.46,.28),1)
def carpet(w,h):
    for k,(f,m_) in enumerate(((1,car1),(.9,car3),(.84,car2),(.66,car3),(.62,car1))):
        box((0,0,k*.004),(w*f,h*f,.012),m_,.002)
    for i,(s,m_) in enumerate(((.30,car3),(.23,car2),(.16,car1),(.08,car3))):
        box((0,0,.024+i*.003),(s*w,s*w,.006),m_,0,(0,0,math.pi/4))
    for i in range(-4,5):
        for sy in (-1,1): box((i*w*.092,sy*h*.37,.024),(w*.038,w*.038,.008),car3 if i%2 else linen,0,(0,0,math.pi/4))
    for i in range(int(w/.05)):
        for sy in (-1,1): tube([(-w/2+i*.05,sy*h/2,0),(-w/2+i*.05,sy*(h/2+.12),0)],[.006,.004],linen,1)
def rug(loc,w,h,wallhung=False):
    e=group(lambda: carpet(w,h)); e.location=loc
    if wallhung: e.rotation_euler=(math.pi/2,0,0)
def ewer(x,y,z,s=1):
    tube([(x,y,z),(x,y,z+.1*s),(x,y,z+.24*s),(x,y,z+.42*s),(x,y,z+.52*s)],[.1*s,.18*s,.07*s,.05*s,.08*s],copper,10)
    tube([(x+.14*s,y,z+.16*s),(x+.3*s,y,z+.3*s),(x+.34*s,y,z+.46*s)],[.03*s,.022*s,.014*s],copper,4)
    tube([(x-.07*s,y,z+.42*s),(x-.24*s,y,z+.32*s),(x-.13*s,y,z+.14*s)],[.018*s]*3,copper,4)
def lamp(x,y,z,e=18):
    ico((x,y,z),(.09,.09,.05),brass); ico((x,y,z+.09),(.025,.025,.06),flame,2)
    l=bpy.data.lights.new('o','POINT'); l.energy=e; l.color=(1,.6,.25); l.shadow_soft_size=.08
    o=bpy.data.objects.new('o',l); S.collection.objects.link(o); o.location=(x,y-.1,z+.18)
def room(ox):
    box((ox,.5,-2.5),(9,8,.2),wood,0)
    for k in range(-14,15): box((ox+k*.3,.5,-2.395),(.012,8,.004),dark,0)
    box((ox,2.7,1.2),(11,.2,7.4),plaster,.02)
    for x in (-4,4): box((ox+x,.5,-.3),(.2,6,4.4),plaster,.02)
    for k in range(-4,5): box((ox+k*1.1,.9,1.75),(.2,4.4,.2),wood,.03)
    for x in (-3.2,3.2):   # arched niches
        box((ox+x,2.62,-.2),(.8,.06,1.2),dark,.02); ico((ox+x,2.62,.4),(.4,.03,.34),dark,3)
        tube([(ox+x-.46*math.cos(a/10*math.pi),2.55,.4+.46*math.sin(a/10*math.pi)) for a in range(11)],[.06]*11,wood,4)
        box((ox+x,2.5,-.82),(1,.25,.1),wood,.02); ewer(ox+x-.15,2.5,-.77,1); lamp(ox+x+.25,2.5,-.72)
    rug((ox,2.55,-.35),2.5,2.5,True)
    rug((ox,-.3,-2.37),4.2,3.0)
home=100; room(home)
# stone wall fountain with brass tap and basin
box((home+1.9,2.5,-1.55),(1.0,.22,1.7),stone,.05); ico((home+1.9,2.4,-.7),(.5,.1,.4),stone,4)
tube([(home+1.9,2.38,-1.2),(home+1.9,2.12,-1.2),(home+1.9,2.1,-1.3)],[.04,.04,.032],brass); ico((home+1.9,2.22,-1.14),(.02,.02,.06),brass)
tube([(home+1.82,2.22,-1.07),(home+1.98,2.22,-1.07)],[.018,.018],brass)
tube([(home+1.9,2.2,-2.2),(home+1.9,2.2,-1.95)],[.22,.38],stone,12); ico((home+1.9,2.2,-1.96),(.34,.34,.03),lead,3)
# chest with lace cover, low table with cloth
box((home-2.1,2.2,-2.0),(1.2,.6,.75),wood,.05); box((home-2.1,2.19,-1.6),(1.28,.68,.04),linen,.01)
for i in range(12): box((home-2.66+i*.102,1.84,-1.7),(.09,.01,.14),linen,0,(0,math.pi/4,0))
ewer(home-2.4,2.2,-1.58,1.1)
box((home+.55,-.75,-1.85),(1.3,.8,.08),wood,.03); box((home+.55,-.75,-1.8),(1.1,.66,.015),redv,.003)
for x in (-.55,.55):
    for y in (-.3,.3): tube([(home+.55+x,-.75+y,-2.4),(home+.55+x,-.75+y,-1.88)],[.05,.065],wood)
ico((home+.8,-.8,-1.74),(.26,.26,.06),copper,4); ico((home+.35,-.75,-1.74),(.22,.2,.045),linen,3)
home_butter=group(lambda: box((0,0,0),(.24,.18,.14),butter,.035))
court=200; room(court)
box((court,1.5,-2.15),(3.4,1.7,.5),wood,.05); rug((court,1.4,-1.88),3.2,1.5)
box((court,.55,-1.75),(1.3,.4,.55),wood,.04); box((court,.55,-1.46),(1.4,.5,.04),car2,.01)
box((court-.3,.45,-1.42),(.4,.3,.05),linen,.005); tube([(court+.2,.45,-1.43),(court+.2,.45,-1.3)],[.06,.045],copper); tube([(court+.2,.45,-1.3),(court+.34,.4,-1.0)],[.008,.002],linen,2)
for k,x in enumerate((-2.6,2.0,2.9)): put(crowd[k],(court+x,1.7,.0),(-.35 if x>0 else .35),.92)

# ---------- POV hands, sun, lights ----------
def povhands():
    hands(skin)
    for s_ in (-1,1): tube([(s_*.58,-.36,-1.54),(s_*.72,.25,-1.7)],[.12,.18],bpy.data.materials['cloth'])
def povbowl():
    povhands()
    ico((0,-.72,-1.60),(.42,.34,.09),copper,5); box((0,-.72,-1.46),(.34,.26,.2),butter,.05)
    box((0,-.72,-1.515),(.55,.44,.012),linen,.003,(0,0,.5))
pov=group(povbowl)
def knockhand():
    P=[tube([(0,0,0),(0,.12,0)],[.1,.11],skin)]
    for i in range(4):
        x=-.09+i*.06
        P+=[tube([(x,.1,0),(x,.22,.0),(x,.19,-.09),(x,.1,-.09)],[.038,.036,.03,.024],skin), ico((x,.22,0),(.036,.036,.036),skin,2)]
    P.append(tube([(-.1,.02,-.02),(-.12,.1,-.09),(-.04,.12,-.12)],[.05,.04,.03],skin))
    fuse(P,skin,.008)
    tube([(0,0,0),(0,-.28,-.03)],[.095,.12],skin); tube([(0,-.25,-.03),(.22,-.55,-.28),(.5,-.8,-.7)],[.11,.13,.15],bpy.data.materials['cloth'])
khand=group(knockhand)
door_set=put(protos[1],(60,0,-2.4),0)
box((60,3,-2.52),(14,10,.2),bpy.data.materials['w0'],0)
for x in (-3.1,3.1): put(protos[3],(60+x,.1,-2.4),0)

ico((-14,60,17),(2.2,2.2,2.2),sunm,4)
def light(kind,rot,e,col,loc=(0,0,0),size=1):
    l=bpy.data.lights.new('l',kind); l.energy=e; l.color=col
    if kind=='AREA': l.size=size
    if kind=='SUN': l.angle=.03
    o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.rotation_euler=rot; o.location=loc; return o
light('SUN',(math.radians(50),0,math.radians(32)),3.8,(1,.76,.48))
light('AREA',(math.radians(75),0,math.radians(-45)),40,(.65,.75,1),(-2.4,-2.8,.4),2)
light('AREA',(math.radians(80),0,0),30,(1,.8,.55),(.3,-4,-.6),1.5)
for ox in (100,200):
    light('AREA',(math.radians(68),0,math.radians(30)),140,(1,.82,.6),(ox+2,-3,1.2),2.5)
    light('AREA',(math.radians(70),0,math.radians(-55)),45,(.6,.7,1),(ox-3,-2,.2),2)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True
nt=w.node_tree; bg=nt.nodes['Background']
tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs['Z'],rp.inputs[0])
el=rp.color_ramp.elements; el[0].position=0; el[0].color=(.85,.66,.45,1); el[1].position=.35; el[1].color=(.16,.34,.72,1)
nt.links.new(rp.outputs[0],bg.inputs['Color']); bg.inputs['Strength'].default_value=.65

cam_d=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cam_d); S.collection.objects.link(cam); S.camera=cam
def look(p,t,lens,f=2.0):
    cam.location=p; d=V(t)-V(p); cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    cam_d.lens=lens; cam_d.dof.use_dof=True; cam_d.dof.aperture_fstop=f; cam_d.dof.focus_distance=d.length

# ---------- timeline ----------
FPS=24
SPEECH={'s':[(11.7,14.42),(32.3,40.78)],'b':[(20.2,24.8)],'k':[(27.7,31.86)]}
def mouth(who,t):
    for a,b in SPEECH[who]:
        if a<=t<=b: return .15+.85*abs(math.sin(t*11)*math.sin(t*4.3+1))
    return 0
def sm(u): u=max(0,min(1,u)); return u*u*(3-2*u)
def mix(a,b,u): return V(a).lerp(V(b),sm(u))
END=45.0
def pose(t):
    for e in (grocer,seller,kadi): e.rotation_euler=(0,0,0); e.scale=(1,1,1)
    grocer.location=(0,0,0); seller.location=(-30,0,0); kadi.location=(court,1.45,.35)
    pov.location=(0,0,-80); pov.rotation_euler=(0,0,0); khand.location=(0,0,-90)
    home_butter.location=(0,0,-70); scale(0,0); butter_.location=(0,0,-60)
    talk(gjaw,mouth('b',t)); talk(sjaw,mouth('s',t)); talk(kjaw,mouth('k',t))
    br=math.sin(t*2.1)*.008
    if t<4.2:            # at home: wrapping the butter
        u=t/4.2
        seller.location=(home-.15,.25,br); seller.rotation_euler=(.07*sm(math.sin(t*1.7)),0,-.25+.2*sm(u))
        home_butter.location=mix((home+.8,-.8,-1.66),(home+.35,-.75,-1.64),(t-1.2)/1.4)+V((0,0,.35*math.sin(math.pi*sm((t-1.2)/1.4))))
        look(mix((home+.9,-7.2,.35),(home+.35,-5.0,-.15),u),(home,0,-.85),38,2.2)
    elif t<9.0:          # POV walk through the maze market
        u=(t-4.2)/4.8; y=2.0+u*13.5
        bob=abs(math.sin(t*6.2))*.07
        p=V((lane(y),y,-.55+bob))
        glance=1.5*math.sin(u*math.pi*3.0)
        look(p,(lane(y+4)+glance,y+4,-.95),22,4.0)
        bpy.context.view_layer.update()
        q=cam.rotation_euler.to_quaternion()
        pov.rotation_euler=(0,0,cam.rotation_euler.z)
        hz=V((-math.sin(cam.rotation_euler.z),math.cos(cam.rotation_euler.z),0))
        pov.location=p+hz*1.75+V((0,0,.55+bob*.5))
        pov.rotation_euler=(0,0,cam.rotation_euler.z+math.pi); pov.location=p+hz*.55+V((0,0,.55+bob*.5))
    elif t<11.4:         # knocking on the door
        u=(t-9.0)/2.4
        dx=60-2.7*.22+.12
        hit=max(max(0,1-abs(t-k)/.12) for k in (9.65,10.05,10.45))
        khand.location=(dx-.1,-1.32+.26*hit,-1.35)
        look(mix((dx+.25,-3.6,-.75),(dx+.15,-3.0,-1.0),u),(dx-.05,-.85,-1.45),42,2.8)
    elif t<14.6:         # seller arrives at the grocer
        u=(t-11.4)/3.2
        grocer.location=(.35,0,br); grocer.rotation_euler=(0,0,-.35)
        seller.location=mix((-3.6,-1.4,0),(-1.75,-1.25,0),u*1.6)+V((0,0,abs(math.sin(t*7))*.05*(1-sm(u*1.6))))
        seller.rotation_euler=(.05*math.sin(t*3),0,.75)
        look(mix((-2.2,-9.0,.5),(-1.3,-7.2,.15),u),(-.6,-.5,-.6),38,2.2)
    elif t<20.0:         # weighing: butter side rises
        u=(t-14.6)/5.4
        grocer.location=(-.25,0,br)
        d=sm((t-15.0)/1.1)
        tip=.30*sm((t-16.4)/.9)+(.05*math.sin((t-16.4)*9)*math.exp(-(t-16.4)*1.6) if t>16.4 else 0)
        scale(tip,.55*(1-d))
        if t<17.6: look(mix((1.5,-4.0,-.55),(1.0,-3.4,-.8),u*1.8),(.6,-1.12,-1.38),52,2.4)
        else: look(mix((.7,-3.3,-1.0),(.66,-2.5,-1.05),(t-17.6)/2.4),(.62,-1.12,-1.25),52,2.2)
    elif t<25.0:         # grocer is furious
        u=(t-20.0)/5.0
        shake=math.sin(t*19)*.018*(1 if mouth('b',t)>0 else 0)
        grocer.location=(-.15+shake,0,.02*mouth('b',t)); grocer.rotation_euler=(.08,0,.1+.12*math.sin(t*2.4))
        scale(.30,0)
        look(mix((-.9,-4.6,.05),(-.45,-2.9,.05),u),(-.15,-.4,-.2),65,2.0)
    elif t<27.5:         # both walk through the market to the kadi
        u=(t-25.0)/2.5
        y=5+u*4.5
        for e,dx,ph in ((grocer,-.55,0),(seller,.75,1.6)):
            e.location=(lane(y)+dx,y,abs(math.sin(t*7+ph))*.08); e.rotation_euler=(.05,.03*math.sin(t*7+ph),math.pi*0+.1*math.sin(t+ph))
        look((lane(y-5.2)+.2,y-5.4,.15),(lane(y),y,-.75),35,2.4)
    elif t<32.3:         # the kadi asks
        u=(t-27.5)/4.8
        kadi.location=(court,1.45,.35+br); kadi.rotation_euler=(.04*mouth('k',t),0,.08*math.sin(t*1.3))
        grocer.location=(court-1.9,-.6,0); grocer.rotation_euler=(0,0,1.1)
        seller.location=(court+1.9,-.6,0); seller.rotation_euler=(0,0,-1.1)
        look(mix((court+.4,-8.8,.9),(court,-4.4,.35),u),(court,1.0,-.35),40,2.2)
    elif t<41.0:
        seller.location=(court+.55,-.5,br); seller.rotation_euler=(.03*math.sin(t*2.6),0,-.45+.12*math.sin(t*1.9))
        grocer.location=(court-1.55,.1,0); grocer.rotation_euler=(0,0,.8)
        if t<37.9 or t>=40.2:
            look(mix((court-1.1,-4.8,.15),(court-.4,-3.5,.1),(t-32.3)/5.6),(court+.45,-.6,-.3),55,2.0)
        else:            # what he does every day: bread as the weight
            seller.location=(-1.2,0,br); grocer.location=(-30,0,0)
            scale(.015*math.sin(t*6)*math.exp(-(t-37.9)),0)
            look(mix((1.25,-3.5,-.8),(.8,-2.7,-1.0),(t-37.9)/2.3),(.62,-1.12,-1.38),50,2.4)
    else:                # the grocer bows his head
        u=(t-41.0)/4.0
        if t<43.0:
            grocer.location=(court-.2,-.4,-.04*sm(u*2)); grocer.rotation_euler=(.22*sm((t-41.2)/1.2),0,.15)
            seller.location=(court+1.7,.2,0); seller.rotation_euler=(0,0,-.7)
            look(mix((court-.6,-4.4,.2),(court-.35,-3.5,.05),(t-41)/2),(court-.2,-.5,-.35),60,2.0)
        else:
            look(mix((-1.7,-3.3,-.6),(-1.3,-2.6,-.95),(t-43)/2),(-.82,-1.12,-1.55),75,1.8)

S.render.engine='CYCLES'; S.cycles.use_denoising=True; S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'; S.render.use_persistent_data=True
def shot(frame,path,res,samples):
    pose(frame/FPS); S.render.resolution_x,S.render.resolution_y=res; S.cycles.samples=samples
    S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03; S.cycles.max_bounces=6
    S.render.image_settings.file_format='JPEG'; S.render.image_settings.quality=93
    S.render.filepath=path; bpy.ops.render.render(write_still=True)

a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
if a[0]=='stills':
    for s in a[1].split(','):
        shot(int(float(s)*FPS),'%s/t_%s.jpg'%(a[2],s),(540,960),12); print('STILL',s,flush=True)
else:   # chunk i of n
    i,n,out=int(a[1]),int(a[2]),a[3]
    for f in range(i,int(END*FPS),n):
        shot(f,'%s/f_%05d.jpg'%(out,f),(1080,1920),20); print('FRAME',f,flush=True)
