import bpy, bmesh, math, random, sys
from mathutils import Vector as V, noise
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

def mat(name, c1, c2, rough=.6, scale=3, stretch=(6,6,.7), bump=.15, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = stretch
    no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 6
    no.inputs['Distortion'].default_value = 1.2
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position, e[0].color = .35, (*c1,1); e[1].position, e[1].color = .65, (*c2,1)
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .05
    L = nt.links.new
    L(tc.outputs['Object'], mp.inputs['Vector']); L(mp.outputs['Vector'], no.inputs['Vector'])
    L(no.outputs['Fac'], r.inputs['Fac']); L(r.outputs['Color'], b.inputs['Base Color'])
    L(no.outputs['Fac'], bp.inputs['Height']); L(bp.outputs['Normal'], b.inputs['Normal'])
    return m

skin  = mat('skin', (.27,.11,.04), (.52,.27,.11), .5, 2.2, (7,7,1.1), .12)
lip   = mat('lip', (.23,.06,.03), (.40,.14,.08), .55, 14, (3,3,3), .5)
hair  = mat('hair', (.42,.34,.24), (.80,.72,.57), .42, 4, (14,14,1.2), .35)
teeth = mat('teeth', (.7,.62,.42), (.8,.72,.52), .3, 5)
dark  = mat('dark', (.012,.006,.003), (.025,.012,.006), .35)
white = mat('white', (.65,.6,.52), (.75,.7,.62), .2, 3)
nail  = mat('nail', (.55,.30,.17), (.66,.40,.24), .22, 3, (5,5,1), .03)
cloth = mat('cloth', (.045,.10,.075), (.07,.15,.11), .95, 40, (1,1,1), .4)
cloth2= mat('cloth2', (.33,.06,.035), (.45,.10,.05), .95, 40, (1,1,1), .4)
linen = mat('linen', (.62,.55,.40), (.75,.68,.52), .95, 40, (1,1,1), .4)
wood  = mat('wood', (.09,.04,.015), (.22,.11,.04), .55, 2, (.6,8,8), .3)
mud   = mat('mud', (.38,.22,.10), (.50,.32,.16), 1, 3, (1,1,1), .8)
brass = mat('brass', (.55,.35,.09), (.75,.52,.17), .28, 5, (2,2,2), .05)
brass.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 1
bread = mat('bread', (.30,.11,.02), (.62,.33,.09), .8, 7, (2,2,2), .6)
butter= mat('butter', (.80,.55,.10), (.90,.68,.18), .35, 5, (2,2,2), .25)
stone = mat('stone', (.45,.40,.31), (.60,.54,.43), .9, 4, (2,2,2), .6)
lead  = mat('lead', (.11,.16,.19), (.18,.24,.27), .5, 4, (2,2,2), .1)

def obj(me, m, name='o'):
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
def ico(loc, sc, m, sub=3, rot=(0,0,0)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free()
    o = obj(me, m); o.location = loc; o.scale = sc; o.rotation_euler = rot; smooth(o); return o
def box(loc, sc, m, bev=.03, rot=(0,0,0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=sc, verts=bm.verts)
    me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
    o = obj(me, m); o.location = loc; o.rotation_euler = rot
    if bev: md = o.modifiers.new('b','BEVEL'); md.width = bev; md.segments = 2
    return o
def tube(pts, radii, m, res=6):
    c = bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=res//2; c.use_fill_caps=True
    sp = c.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for p,co,r in zip(sp.bezier_points, pts, radii):
        p.co=co; p.radius=r; p.handle_left_type=p.handle_right_type='AUTO'
    o = bpy.data.objects.new('t',c); S.collection.objects.link(o); c.materials.append(m); return o
def fuse(parts, m, voxel):
    dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new()
    for o in parts:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); bm.from_mesh(me)
    me = bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free()
    for o in parts: bpy.data.objects.remove(o)
    o = obj(me, m); md = o.modifiers.new('r','REMESH'); md.mode='VOXEL'; md.voxel_size = voxel
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    n = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = n
    bm = bmesh.new(); bm.from_mesh(n)
    for _ in range(3): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(n); bm.free(); smooth(o); return o
def seg_d(p, a, b):
    ab=b-a; t=max(0,min(1,(p-a).dot(ab)/ab.length_squared)); return (p-a-ab*t).length
def carve(o, lines):  # (points, width, depth): groove (+) or ridge (-)
    me=o.data; nr=[v.normal.copy() for v in me.vertices]
    for v,n in zip(me.vertices,nr):
        for pts,w,d in lines:
            dist=min(seg_d(v.co,V(a),V(b)) for a,b in zip(pts,pts[1:]))
            if dist<w*3: v.co -= n*d*math.exp(-(dist/w)**2)
    me.update()

redv  = mat('redv', (.16,.012,.012), (.28,.03,.025), .9, 30, (1,1,1), .5)
goldc = mat('goldc', (.45,.25,.03), (.65,.42,.07), .6, 30, (1,1,1), .5)
fur   = mat('fur', (.035,.015,.006), (.12,.06,.025), 1, 25, (1,1,1), 1)
stripe= mat('stripe', (.60,.45,.22), (.30,.05,.03), .8, 1, (9,9,.05), .1)
robe1 = mat('robe1', (.012,.035,.07), (.02,.06,.11), .85, 18, (1,1,1), .7)
def old_man(at, turn, robe, wrap, smile=1.0):
    before=set(S.collection.objects)
    # head: skull, cheekbones, jaw line, chin, brow, nose bone  (faces -Y)
    P=[ico((0,0,.08),(.50,.50,.56),skin,4), ico((0,-.07,-.2),(.38,.40,.36),skin)]
    for s in (-1,1):
        P+=[ico((s*.27,-.35,-.04),(.15,.12,.105),skin), tube([(s*.40,-.02,-.12),(s*.31,-.22,-.42),(0,-.44,-.50)],[.085,.075,.085],skin),
            tube([(s*.05,-.47,.17),(s*.21,-.47,.22),(s*.37,-.36,.16)],[.06,.062,.04],skin),
            ico((s*.075,-.535,-.115),(.062,.062,.05),skin), ico((s*.50,.02,-.02),(.055,.11,.17),skin)]
    P+=[tube([(0,-.47,.17),(0,-.56,.02),(0,-.62,-.09)],[.045,.045,.07],skin), ico((0,-.6,-.095),(.075,.07,.062),skin),
        ico((0,-.42,-.47),(.14,.11,.11),skin), tube([(0,.04,-.3),(0,.04,-.8)],[.21,.22],skin)]
    head=fuse(P,skin,.016)
    L=[]
    for z,d in ((.30,.016),(.37,.018),(.44,.012)):   # forehead
        L.append(([(x/10,-.49+.016*(x/2)**2,z+random.uniform(-.008,.008)) for x in range(-3,4)],.012,d))
    for s in (-1,1):
        for dz in (-.05,0,.05): L.append(([(s*.34,-.38,.08+dz*.4),(s*.44,-.28,.08+dz*1.4)],.008,.011))  # crow feet
        L+= [([(s*.1,-.54,-.1),(s*.19,-.49,-.2),(s*.21,-.45,-.31)],.014,.022),  # smile fold
             ([(s*.27,-.43,-.17),(s*.31,-.38,-.28)],.022,.02*smile),            # dimple
             ([(s*.08,-.47,.0),(s*.2,-.47,-.035),(s*.31,-.42,.0)],.01,.01),
             ([(s*.035,-.54,.17),(s*.045,-.52,.28)],.01,.012)]
    L.append(([(-.14,-.50,-.272),(0,-.535,-.272),(.14,-.50,-.272)],.028,.075))  # mouth cavity
    carve(head,L)
    for s in (-1,1):
        ico((s*.048,-.625,-.128),(.025,.025,.016),dark,2)          # nostril
        ico((s*.175,-.425,.07),(.082,.07,.062),white)
        ico((s*.168,-.492,.068),(.032,.014,.032),mat('iris',(.07,.03,.008),(.16,.07,.02),.15,20,(1,1,1),0),2)
        ico((s*.167,-.505,.068),(.014,.006,.014),dark,2)
        tube([(s*.085,-.475,.08),(s*.17,-.515,.123),(s*.262,-.45,.078)],[.013,.022,.012],skin)   # lids
        tube([(s*.09,-.475,.06),(s*.17,-.502,.022),(s*.255,-.448,.062)],[.01,.015,.01],skin)
        for i in range(90):   # brows
            t=random.random(); p=V((s*(.04+.31*t), -.535+.14*t*t, .185+.055*math.sin(t*2.6)+random.uniform(-.018,.018)))
            tube([p,p+V((s*.04,-.018,.012)),p+V((s*.085,0,-.006))],[.0045,.003,.0008],hair,2)
    for i in range(-4,5):
        ico((i*.021,-.508+.0016*i*i,-.254),(.0098,.011,.019),teeth,2)
        if abs(i)<4: ico((i*.02,-.50+.0017*i*i,-.297),(.0092,.01,.013),teeth,2)
    ico((0,-.47,-.275),(.11,.03,.032),dark,2)
    tube([(-.15,-.485,-.255),(-.06,-.535,-.225),(0,-.538,-.238),(.06,-.535,-.225),(.15,-.485,-.255)],[.008,.02,.017,.02,.008],lip)
    tube([(-.15,-.485,-.262),(-.07,-.522,-.315),(0,-.532,-.322),(.07,-.522,-.315),(.15,-.485,-.262)],[.008,.026,.029,.026,.008],lip)
    def strand(p,d,ln,r):
        x=d.cross(V((0,0,1))); x=x.normalized() if x.length>.01 else V((1,0,0))
        ph=random.random()*6; w=r*2.2
        pts=[p+d*ln*t+x*math.sin(ph+t*5)*.022*t for t in (0,.25,.5,.75,1)]
        tube(pts,[r*2.3,r*2.8,r*2.3,r*1.5,r*.25],hair,4)
    for i in range(110):   # short moustache
        s=random.choice((-1,1)); t=random.random()
        strand(V((s*t*.17,-.56+.08*t,-.19-.05*t+random.uniform(-.012,.012))), V((s*.9,-.12,-.55)).normalized(), .06, .004)
    # long beard, grown from the jaw surface, mouth left visible
    for v in head.data.vertices:
        c=v.co
        if c.z<-.17 and c.y<-.02 and c.z>-.6 and not (abs(c.x)<.18 and c.z>-.37 and c.y<-.40) and random.random()<.075:
            d=(v.normal*.45+V((0,-.12,-1))).normalized()
            strand(c.copy(), d, random.uniform(.1,.26)+max(0,-c.z-.35)*.7, .0045)
    for i in range(260):   # side and back hair
        a=random.uniform(.12,1.88)*math.pi; z=random.uniform(-.05,.28)
        ang=a/1.0
        p=V((math.sin(ang)*.50, -math.cos(ang)*.47, z))
        if p.y<-.22: continue
        strand(p, V((p.x*.25,p.y*.25,-1)).normalized(), random.uniform(.15,.32), .005)
    # kavuk + sarik
    tube([(0,.03,.36),(0,.04,.72),(0,.05,.98)],[.43,.36,.24],redv); ico((0,.05,.98),(.24,.24,.11),redv)
    for k in range(7):
        z=.36+k*.052; r=.55-.012*k; tilt=.09*(-1)**k; ph=k*.5
        pts=[(r*math.sin(a/16*math.tau),.02-r*math.cos(a/16*math.tau),z+tilt*math.sin(a/16*math.tau+ph)) for a in range(17)]
        tube(pts,[.05]*17,wrap)
        tube([V(q)*1.0+V((0,0,.028)) for q in pts],[.042]*17,wrap,4)
    # entari (inner), kaftan (outer, open), kusak, fur collar, wide sleeves
    B=[ico((0,.08,-1.14),(.66,.37,.44),stripe,4), tube([(0,.08,-1.0),(0,.08,-2.5)],[.50,.62],stripe)]
    fuse(B,stripe,.025)
    for s_ in (-1,1):
        K=[tube([(s_*.34,.10,-.82),(s_*.47,.04,-1.3),(s_*.50,.03,-2.5)],[.25,.31,.36],robe),
           ico((s_*.45,.1,-1.02),(.34,.30,.24),robe),
           tube([(s_*.52,.07,-1.0),(s_*.84,-.05,-1.43),(s_*.60,-.42,-1.55)],[.20,.22,.21],robe)]
        fuse(K,robe,.022)
        tube([(s_*.16,.0,-.74),(s_*.27,-.34,-1.05),(s_*.22,-.40,-1.5),(s_*.26,-.42,-2.4)],[.07,.065,.05,.05],fur)
        for k in range(130):
            t=random.random(); a=V((s_*.15,-.02,-.72)); b=V((s_*.29,-.40,-1.15)); p=a.lerp(b,t)
            ico(p+V((random.uniform(-.06,.06),random.uniform(-.05,.0),random.uniform(-.05,.05))),(.028,.028,.045),fur,1)
        for k in range(9):
            z=-1.1-k*.045
            ico((s_*.285,-.425,z-k*.09),(.026,.014,.026),brass,2)
        ring=[(s_*.60+.20*math.cos(a/12*math.tau),-.43+.07*math.cos(a/12*math.tau),-1.55+.2*math.sin(a/12*math.tau)) for a in range(13)]
        tube(ring,[.012]*13,fur,3) if False else None
    for k in range(6):
        z=-1.50-k*.055; m_=(redv,linen,goldc)[k%3]
        pts=[(.58*math.sin(a/16*math.tau),.06-.46*math.cos(a/16*math.tau),z+.018*math.sin(a/16*math.tau*2+k)) for a in range(17)]
        tube(pts,[.036]*17,m_,3)
    for k in range(5): ico((0,-.30-.012*k,-1.05-k*.095),(.026,.022,.026),brass,2)
    hands(skin)
    new=[o for o in S.collection.objects if o not in before]
    e=bpy.data.objects.new('man',None); S.collection.objects.link(e)
    for o in new: o.parent=e
    e.location=at; e.rotation_euler=(0,0,turn); return e

def hands(m):
    for s in (-1,1):
        W=V((s*.50,-.52,-1.55)); f=V((-s*.35,-1,-.08)).normalized(); side=V((f.y,-f.x,0)).normalized()*(-s)
        P=[tube([(s*.58,-.36,-1.54),W],[.095,.075],m), tube([W,W+f*.17],[.085,.10],m)]
        P[-1].scale=(1,1,1)
        fingers=[]
        for i,ln in enumerate((.19,.23,.21,.16)):
            off=side*((i-1.5)*.058)
            a=W+f*.17+off; b=a+f*ln*.5+off*.12+V((0,0,.008)); c=b+f*ln*.5+off*.12-V((0,0,.035))
            P+=[tube([W+f*.04+off*.4,a,b,c],[.045,.036,.03,.025],m), ico(b,(.032,.032,.032),m,2), ico(a+V((0,0,.012)),(.034,.034,.03),m,2)]
            fingers.append((a,b,c))
        a=W+f*.04-side*.1; b=a+f*.11-side*.05; c=b+f*.08
        P.append(tube([W,a,b,c],[.07,.05,.036,.028],m)); fingers.append((a,b,c))
        h=fuse(P,m,.0085)
        L=[]
        for a,b,c in fingers:
            d=(c-a).normalized(); x=d.cross(V((0,0,1))).normalized()*.04
            for q in (b, a.lerp(b,.92), b.lerp(c,.55)):   # joint creases
                L.append(([tuple(q-x+V((0,0,.025))), tuple(q+V((0,0,.032))), tuple(q+x+V((0,0,.025)))],.0045,.0065))
        for i in (0,1,2,3):   # raised veins up to the arm
            a=fingers[i][0]
            L.append(([tuple(a+V((0,0,.035))), tuple(W+f*.07+side*((i-1.5)*.03)+V((0,0,.092))), tuple(W+V((s*.01,0,.078))), (s*.57,-.38,-1.455)],.0085,-.0095))
        carve(h,L)
        for a,b,c in fingers:
            d=(c-b).normalized(); p=b.lerp(c,.78)+V((0,0,.023))
            n=ico(p,(.019,.032,.006),nail,3); n.rotation_euler=d.to_track_quat('Y','Z').to_euler()

old_man((-.15,0,0), .12, robe1, linen)

# counter with butter, bread and balance scale
box((0,-.95,-2.02),(4.4,.9,.62),wood,.05)
for k in range(-5,6): box((k*.4,-1.41,-2.05),(.36,.04,.52),wood,.015)
bm_=bpy.data.materials.new('crust'); bm_.use_nodes=True
nt=bm_.node_tree; pb=nt.nodes['Principled BSDF']; pb.inputs['Roughness'].default_value=.58
at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='c'; nt.links.new(at.outputs['Color'],pb.inputs['Base Color'])
nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=38; nz.inputs['Detail'].default_value=8
bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.7; bp.inputs['Distance'].default_value=.018
tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],nz.inputs['Vector'])
nt.links.new(nz.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],pb.inputs['Normal'])
def mix(a,b,t): t=max(0,min(1,t)); return [x+(y-x)*t for x,y in zip(a,b)]
def loaf(p,s=1,r=0):
    o=ico(p,(.23*s,.17*s,.125*s),bm_,6,(.42,0,r)); me=o.data
    col=me.color_attributes.new('c','FLOAT_COLOR','POINT'); off=V((random.random()*9,random.random()*9,0))
    for i,v in enumerate(me.vertices):
        q=v.co.copy(); n=noise.noise(q*2.3+off); f=noise.noise(q*7+off)
        c=mix((.72,.42,.12),(.33,.11,.018),q.z*.9+n*.8)
        c=mix(c,(.045,.014,.004),(noise.noise(q*3.4+off*2)-.22)*3*max(0,q.z+.3))
        k=1+.07*n+.025*f
        if q.z>0:
            d=abs(q.y-.10*math.sin(q.x*2.5)); w=.30*max(0,1-(q.x/.88)**2)
            if w>0 and d<w:
                u=d/w; k*=1-.30*(1-u*u); c=mix((.93,.74,.40),(.62,.33,.07),u**3+f*.5)
            elif w>0 and d<w+.12:
                k*=1+.09*(1-(d-w)/.12); c=mix(c,(.09,.028,.005),1-(d-w)/.12)
        if q.z<-.45: v.co.z=-.45+(q.z+.45)*.25
        v.co.x*=k; v.co.y*=k; v.co.z*=k
        if noise.noise(q*11+off)>.58 and q.z>.1: c=mix(c,(.9,.75,.45),.5)
        col.data[i].color=(*c,1)
cx,cy,cz=.78,-1.12,-1.71
box((cx,cy,cz+.025),(.52,.2,.05),wood); tube([(cx,cy,cz),(cx,cy,cz+.56)],[.028,.022],brass); ico((cx,cy,cz+.6),(.04,.04,.04),brass)
tube([(cx-.36,cy,cz+.50),(cx,cy,cz+.54),(cx+.36,cy,cz+.58)],[.014,.022,.014],brass)
for s,dz in ((-1,.50),(1,.58)):
    top=V((cx+s*.36,cy,cz+dz)); pz=top.z-.36
    for a in range(3):
        an=a/3*math.tau; tube([top,(top.x+.17*math.cos(an),cy+.17*math.sin(an),pz)],[.004,.004],brass,2)
    ico((top.x,cy,pz),(.19,.19,.028),brass,4)
    if s<0: box((top.x,cy,pz+.08),(.2,.15,.12),butter,.03,(0,0,.3))
    else: loaf((top.x,cy,pz+.1),.85,.2)
for p,r in (((-.95,-1.05,-1.62),.3),((-.68,-1.18,-1.62),-.5),((-.84,-1.1,-1.45),.1)): loaf(p,1,r)
for k in range(3):
    tube([(1.42+k*.0,-.75,-1.7+k*.0),(1.42,-.75,-1.5)],[.12,.14],mud) if k==0 else None

# shop: posts, beam, sloped cloth awning
for x in (-1.75,1.75): box((x,-.2,-.5),(.2,.2,3.8),wood,.03)
box((0,-.25,1.42),(3.9,.3,.22),wood,.03)
for i in range(15):
    x=-1.82+i*.26; m_=redv if i%2 else linen
    box((x,-.62,1.62),(.265,1.05,.025),m_,.004,(.28,0,0)); box((x,-1.125,1.45),(.255,.02,.11),m_,.004); box((x,-1.125,1.37),(.15,.02,.08),m_,.004)
def jar(p,s,m):
    ico(p,(.13*s,.13*s,.17*s),m); tube([V(p)+V((0,0,.12*s)),V(p)+V((0,0,.23*s))],[.06*s,.07*s],m)
wall=[mat('w%d'%i,a,b,1,5,(1,1,1),1) for i,(a,b) in enumerate((((.36,.20,.09),(.52,.33,.16)),((.45,.29,.15),(.60,.43,.24)),((.28,.15,.07),(.42,.25,.12)),((.52,.40,.24),(.66,.53,.34))))]
door=mat('door',(.045,.022,.01),(.17,.09,.04),.8,3,(14,14,.5),1)
iron=mat('iron',(.012,.011,.01),(.06,.035,.02),.45,20,(1,1,1),.4); iron.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.85
straw=mat('straw',(.55,.38,.12),(.75,.58,.25),.9,9,(1,1,1),.2)
def ring(c,r,th,m):
    tube([(c[0]+r*math.cos(a/12*math.tau),c[1],c[2]+r*math.sin(a/12*math.tau)) for a in range(13)],[th]*13,m,3)
def house(w,h,wm):
    G=0
    box((0,0,h/2),(w,1.6,h),wm,.14)
    box((0,0,h+.05),(w+.18,1.75,.16),wm,.07)
    for k in range(int(w/.34)): tube([(-w/2+.2+k*.34,-.98,h-.2),(-w/2+.2+k*.34,-.75,h-.2)],[.055,.055],wood,3)
    for k in range(int(w*60)): 
        p=V((random.uniform(-w/2+.1,w/2-.1),-.805,random.uniform(.1,h-.1))); tube([p,p+V((random.uniform(-.07,.07),0,random.uniform(-.03,.03)))],[.004,.002],straw,0)
    for k in range(5):
        x=random.uniform(-w/2+.2,w/2-.2); z=random.uniform(.4,h-.3); pts=[(x,-.808,z)]
        for q in range(4): x+=random.uniform(-.09,.09); z-=random.uniform(.05,.14); pts.append((x,-.808,z))
        tube(pts,[.008,.007,.006,.004,.001],fur,1)
    for k in range(int(w*5)): ico((-w/2+k*.2,-.82,.05),(random.uniform(.09,.15),.09,random.uniform(.07,.14)),stone,2)
    dx=-w*.22
    box((dx,-.80,.68),(.82,.06,1.36),dark,.01)
    for k in range(5):
        px=dx-.32+k*.16; hh=1.30-random.uniform(0,.04)
        box((px,-.845,hh/2+.02),(.145,.06,hh),door,.012,(0,random.uniform(-.012,.012),0))
        tube([(px+.02,-.878,random.uniform(.9,1.2)),(px+random.uniform(-.02,.03),-.878,.65),(px+.01,-.878,random.uniform(.15,.4))],[.003,.007,.002],dark,1)
    for z in (.28,1.1):
        box((dx,-.885,z),(.80,.02,.075),iron,.006)
        for k in range(7): ico((dx-.33+k*.11,-.9,z),(.02,.014,.02),iron,1)
    ico((dx+.2,-.89,.8),(.055,.025,.055),brass,2); ring((dx+.2,-.925,.72),.085,.016,iron)
    box((dx+.25,-.895,.55),(.045,.02,.075),iron,.005); box((dx+.25,-.91,.545),(.012,.008,.035),dark,0)
    box((dx,-.86,1.46),(1.05,.18,.17),wood,.03)
    for s_ in (-1,1): box((dx+s_*.47,-.84,.68),(.11,.14,1.4),wood,.025)
    box((dx,-1.05,.05),(1.0,.36,.12),stone,.04)
    box((dx,-1.45,.015),(.7,.4,.025),straw,.008)
    wx=w*.26; wz=h*.62
    box((wx,-.805,wz),(.52,.04,.62),dark,.01)
    for k in (-1,0,1):
        box((wx+k*.16,-.84,wz),(.035,.035,.62),wood,.006); box((wx,-.84,wz+k*.19),(.52,.035,.035),wood,.006)
    box((wx,-.86,wz-.36),(.68,.16,.08),wood,.015); box((wx,-.86,wz+.36),(.68,.16,.1),wood,.015)
protos=[]
for i,(w,h) in enumerate(((2.2,2.1),(2.7,2.5),(1.9,2.8),(2.5,3.1),(2.1,1.9),(3.0,2.3))):
    before=set(S.collection.objects); house(w,h,wall[i%4])
    c=bpy.data.collections.new('h%d'%i)
    for o in [o for o in S.collection.objects if o not in before]: S.collection.objects.unlink(o); c.objects.link(o)
    protos.append(c)
def put(c,loc,rz,sc=1):
    e=bpy.data.objects.new('i',None); e.instance_type='COLLECTION'; e.instance_collection=c
    e.location=loc; e.rotation_euler=(0,0,rz); e.scale=(sc,sc,sc); S.collection.objects.link(e)
n=0
for side in (-1,1):            # street walls receding from the shop
    for k in range(11):
        put(protos[(n*5+k)%6],(side*(4.0+random.uniform(-.3,.5)+k*.04),-.5+k*2.5,-2.4),-side*math.pi/2+random.uniform(-.1,.1),random.uniform(.9,1.1)); n+=1
for row,y in enumerate((17,23,30)):
    for k in range(7):
        x=-12+k*4+random.uniform(-1,1)+row
        if abs(x)<2.2: continue
        put(protos[(k+row*2)%6],(x,y+random.uniform(-1.5,1.5),-2.4+row*.5),random.uniform(-.2,.2),random.uniform(.9,1.15)); n+=1
print('HOUSES',n)
mx,my=.3,27
box((mx,my,-.4),(5,4,4.0),stone,.15); ico((mx,my,2.4),(2.3,2.1,2.0),lead,5); tube([(mx,my,4.3),(mx,my,5.2)],[.07,.03],brass)
for x in (mx-3.4,mx+3.4):
    tube([(x,my,-2.4),(x,my,7)],[.36,.3],stone); tube([(x,my,4.6),(x,my,4.95)],[.58,.58],stone,8); tube([(x,my,7),(x,my,8.4)],[.37,.01],lead)
for k in range(700):
    ico((random.uniform(-3.2,3.2),random.uniform(-3,15),-2.42),(random.uniform(.05,.17),random.uniform(.05,.17),.035),stone if k%3 else wall[2],1)
def villager(c,m,hm):
    tube([(0,0,0),(0,0,.75),(0,0,1.25)],[.34,.24,.2],m); ico((0,0,1.22),(.27,.2,.2),m)
    ico((0,-.02,1.52),(.15,.15,.18),skin); ico((0,0,1.68),(.2,.2,.13),hm); ico((0,-.12,1.42),(.11,.06,.14),hair)
    for s_ in (-1,1):
        tube([(s_*.24,0,1.24),(s_*.35,-.03,.95),(s_*.3,-.15,.78)],[.09,.08,.07],m); ico((s_*.3,-.17,.74),(.05,.05,.07),skin,2)
        ico((s_*.13,-.2,.02),(.09,.16,.06),fur,2)
    ring((0,-.25,.8),.01,.02,goldc); tube([(.25*math.sin(a/12*math.tau),-.25*math.cos(a/12*math.tau),.82) for a in range(13)],[.04]*13,goldc,3)
vp=[]
for i,(m,hm) in enumerate(((redv,linen),(robe1,redv),(cloth,linen),(linen,redv))):
    before=set(S.collection.objects); villager(i,m,hm)
    c=bpy.data.collections.new('v%d'%i)
    for o in [o for o in S.collection.objects if o not in before]: S.collection.objects.unlink(o); c.objects.link(o)
    vp.append(c)
for k,(x,y) in enumerate(((-2.6,1.8),(-2.1,2.2),(2.5,3.2),(-1.9,6),(1.6,7.5),(2.2,8),(-.9,11),(2.8,12),(-2.7,13),(1.0,15))):
    put(vp[k%4],(x,y,-2.4),random.uniform(-1.3,1.3),random.uniform(1,1.1))
for k in range(14): jar((random.choice((-1,1))*random.uniform(1.9,2.6),random.uniform(.2,2.2),-2.2),random.uniform(1,1.9),mud)
box((0,5,-2.5),(40,30,.2),mud,0)

def light(kind,rot,e,col,loc=(0,0,0),size=1):
    l=bpy.data.lights.new('l',kind); l.energy=e; l.color=col
    if kind=='AREA': l.size=size
    if kind=='SUN': l.angle=.04
    o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.rotation_euler=rot; o.location=loc; return o
light('SUN',(math.radians(52),0,math.radians(38)),3.6,(1,.78,.52))
light('AREA',(math.radians(75),0,math.radians(-45)),35,(.65,.75,1),(-2.2,-2.4,.4),2)
light('AREA',(math.radians(-70),0,math.radians(-25)),60,(1,.65,.35),(-1.4,1.4,.9),.8)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True
bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(.50,.62,.85,1); bg.inputs['Strength'].default_value=.55

def cam(loc,target,lens,fstop,path,res,samples):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.dof.use_dof=True; c.dof.aperture_fstop=fstop
    c.dof.focus_distance=(V(target)-V(loc)).length
    o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.location=loc
    o.rotation_euler=(V(target)-V(loc)).to_track_quat('-Z','Y').to_euler(); S.camera=o
    S.render.resolution_x,S.render.resolution_y=res; S.cycles.samples=samples
    S.render.filepath=path; bpy.ops.render.render(write_still=True)
S.render.engine='CYCLES'; S.cycles.use_denoising=True; S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
put(protos[1],(40,0,-2.4),0)
cam((41.1,-5.6,-.7),(39.75,-.8,-1.5),55,2.8,'/home/claude/v3_kapi.png',(1080,1350),32)
cam((.5,-8.4,.55),(0,0,-.45),42,1.6,'/home/claude/v3_carsi.png',(1080,1920),32)
cam((-1.45,-2.9,-.45),(-.82,-1.12,-1.6),80,1.8,'/home/claude/v3_ekmek.png',(1080,1080),32)
