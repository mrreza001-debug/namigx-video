import sys, math, random, json
args = sys.argv[1:]; sys.argv = sys.argv[:1]
sys.path.insert(0, '/home/claude'); from s import *
W, H = 1188, 2112; info = {}
def phone(x, y, z, s=1, tilt=0.12):
    box((x,y,z), (.62*s,.12*s,1.22*s), mat((.015,.015,.02), .25, metal=.5), (0,tilt,0), .06*s)
    box((x,y-.065*s,z), (.53*s,.01,1.08*s), mat((.05,.22,.6), .15, 2.2), (0,tilt,0), .004)
def room():
    reset((.02,.02,.05), (.05,.04,.07), 1); random.seed(11)
    ground((.2,.09,.035), 6, 40, .45)
    for i in range(-12,13): box((i*.55,0,.002), (.015,30,.004), mat((.05,.02,.01)), bevel=0)
    box((0,3.2,3), (16,.2,8), mat((.09,.2,.24), .9, bump=25))
    box((-.9,3.07,3.2), (1.9,.1,2.2), mat((.015,.03,.12), .2, 1.2))
    F = mat((.55,.45,.32))
    for dx in (-.98,0,.98): box((-.9+dx,3.0,3.2), (.09,.08,2.3), F)
    for dz in (-1.12,0,1.12): box((-.9,3.0,3.2+dz), (2.05,.08,.09), F)
    ball((-1.35,3.02,3.75), (.2,.02,.2), mat((.85,.9,1), 1, 5))
    C = mat((.45,.1,.07), .95, bump=30)
    box((.2,2.3,.45), (3.4,1.0,.6), C, bevel=.2); box((.2,2.75,1.0), (3.4,.35,.9), C, bevel=.17)
    for x in (-1.55,1.95): box((x,2.3,.75), (.38,1.05,.7), C, bevel=.17)
    cone((1.75,1.6,1.0), .03,.03,2.0, mat((.03,.03,.03))); cone((1.75,1.6,2.15), .4,.22,.45, mat((1,.62,.25), .6, 2.2)); point((1.75,1.2,2.05), (1,.6,.25), 90)
    cone((-1.75,1.2,.25), .2,.28,.5, mat((.4,.15,.07)))
    for i in range(26):
        a = random.uniform(0,6.3); e = (-1.75+math.cos(a)*random.uniform(0,.35), 1.2+math.sin(a)*.25, random.uniform(.65,1.4)); limb((-1.75,1.2,.45), e, .015,.008, mat((.03,.15,.03))); ball(e, (.14,.09,.04), mat((.04,.25,.05)), (random.random(),random.random(),a))
    ball((.4,.1,.0), (1.5,1.1,.02), mat((.5,.36,.16), 1, bump=40))
    phone(.72, -.1, 1.85, 1.05)
    quad(.78, .45, (.18,.18,.2), (.8,.78,.74), 'fox')
    sun((55,20,-30), (.4,.55,1), 1.1); point((-2,-3,3), (1,.8,.65), 130, .8); point((.7,-1,1.9), (.3,.6,1), 25)
    return (.72,-.1,1.85)
def ghost():
    reset((.012,.004,.045), (.13,.05,.22), 1); random.seed(12)
    ground((.025,.015,.06), 2, 80, .3)
    scatter(180, lambda x,y: ball((x,18,y), (.025,)*3, mat((1,.9,1),1,7)), (-8,8), (.5,11))
    scatter(26, lambda x,y: pine(x,y,random.uniform(.7,1.4),(.015,.02,.06)), (-8,8), (5,13))
    G = mat((.75,.9,1), .35, .7)
    p = [('b',(.65,0,2.25),(.48,.42,.5)), ('l',(.65,0,2.2),(.65,0,1.35),.46,.52), ('l',(.3,-.1,1.9),(-.05,-.3,2.05),.14,.09), ('l',(1.0,-.1,1.9),(1.35,-.3,1.7),.14,.09)]
    p += [('l',(.65+dx,0,1.4),(.65+dx*1.2,0,.92),.17,.04) for dx in (-.32,0,.32)]
    organic(p, G)
    K = mat((.005,.005,.015), .15)
    for x in (.46,.82): ball((x,-.43,2.34), (.085,.05,.12), K); ball((x-.03,-.48,2.39), (.022,)*3, mat((1,1,1),.2,4))
    ball((.64,-.43,2.05), (.1,.05,.13), K)
    phone(-.15,-.45,1.85,.65,-.3)
    point((.65,-.6,1.2), (.5,.8,1), 45); point((-2,-3,3), (.8,.4,1), 140, .8); sun((50,-30,40), (.5,.5,1), 1)
    return (-.15,-.45,1.85)
def brain(alarm=False):
    reset((.004,.01,.03) if not alarm else (.04,.003,.003), (.02,.08,.14) if not alarm else (.22,.02,.01), 1); random.seed(13)
    ground((.02,.03,.05), 2, 80, .2)
    c = Vector((.25,.3,2.35)); P = mat((.82,.27,.3), .4, bump=22)
    parts = [('b',(c.x-.22,c.y,c.z),(.78,.62,.6)), ('b',(c.x+.28,c.y,c.z-.03),(.68,.6,.55)), ('b',(c.x+.45,c.y,c.z-.45),(.34,.4,.22)), ('l',(c.x+.2,c.y,c.z-.4),(c.x+.3,c.y,c.z-.9),.17,.12)]
    for i in range(210):
        u, v = random.uniform(0,6.283), math.acos(random.uniform(-.55,1))
        a = c + Vector((math.cos(u)*math.sin(v)*.9, math.sin(u)*math.sin(v)*.6, math.cos(v)*.57))
        d = Vector((random.uniform(-.2,.2), random.uniform(-.1,.1), random.uniform(-.15,.15)))
        parts.append(('l', tuple(a), tuple(a+d), .085, .085))
    organic(parts, P, .03)
    cone((.25,.3,.55), 1.0,.85,.5, mat((.08,.1,.16), .3, metal=.8)); cone((.25,.3,.84), .8,.8,.07, mat((1,.1,.03) if alarm else (.05,.6,1), .3, 6))
    cone((.25,.3,3.0), .25,.25,.15, mat((.1,.1,.12), .3, metal=1)); ball((.25,.3,3.1), (.22,.22,.17), mat((1,.04,.01), .2, 8 if alarm else 1.5))
    for i in range(40): ball((random.uniform(-4,4), random.uniform(3,10), random.uniform(.3,7)), (.045,)*3, mat((1,.3,.2) if alarm else (.2,.7,1),1,6))
    if alarm:
        E = mat((.9,.85,.7), .6)
        box((.8,-.75,1.25), (.95,.1,.62), E, (0,.15,0))
        for s_ in (-1,1): limb((.8+s_*.45,-.83,1.5-s_*.06), (.8,-.83,1.2), .018,.018, mat((.35,.2,.1)))
        ball((.8,-.83,1.2), (.09,.04,.09), mat((.9,.05,.02),.3,2))
    point((-2,-3,3.5), (1,.8,.75), 160, .8); point((2.5,-1,2), (1,.15,.05) if alarm else (.15,.5,1), 160, .5); point((0,2,4), (1,.5,.5), 120)
    return (.25,.3,3.1)
def park(day=True):
    reset((.1,.32,.8) if day else (.12,.1,.35), (.85,.85,.8) if day else (.95,.45,.25), .85); random.seed(14 if day else 15)
    ground((.1,.23,.04), 14)
    scatter(700, lambda x,y: cone((x,y,.06), .018,0,random.uniform(.08,.2), mat((.16,.36,.04)), (random.uniform(-.3,.3),0,0), 4), (-3,3), (-3,4))
    scatter(40, lambda x,y: pine(x,y,random.uniform(.8,1.7),(.02,random.uniform(.12,.22),.05)), (-10,10), (7,18))
    D = mat((.28,.12,.04), .6, bump=9)
    for z in (.55,): box((.45,1.0,z), (2.4,.7,.12), D)
    for z in (.95,1.25): box((.45,1.36,z), (2.4,.1,.22), D)
    for x in (-.6,1.5): box((x,1.0,.27), (.12,.6,.54), mat((.03,.03,.03), .4, metal=.8))
    if day:
        quad(.55,-.35,(.72,.19,.015),(.88,.82,.7),'fox')
        B = mat((.12,.04,.22), .6, bump=20); box((-.1,1.0,.95), (.7,.4,.62), B, bevel=.15); limb((-.35,1.0,1.2),(-.1,1.0,1.55),.03,.03,B); limb((-.1,1.0,1.55),(.15,1.0,1.2),.03,.03,B)
        out = (.1,-.4,1.2)
    else:
        phone(.7,.85,1.25,1.0,.25); gull(-.15,.95,.61); out = (.7,.85,1.25)
    sun((48,18,35), (1,.88,.68) if day else (1,.6,.35), 3.8, 5); sun((60,-30,-120), (.6,.75,1), 1.1)
    return out
scenes = {'room':room, 'ghost':ghost, 'brain':brain, 'alarm':lambda: brain(True), 'park':park, 'dusk':lambda: park(False)}
for n in args:
    pt = scenes[n]()
    render(f'/home/claude/t/{n}.png', W, H, (0,-9.4,2.75), (0,0,1.75), 62, (.3,0,1.6), 1.2)
    json.dump(project(pt), open(f'/home/claude/t/{n}.json','w'))
