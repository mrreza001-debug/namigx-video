import bpy, sys, math, random, io
from mathutils import Vector
import cairosvg
from PIL import Image, ImageDraw, ImageFilter

def reset(sky, horizon, strength=0.8):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes["Background"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], ramp.inputs[0])
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (*horizon, 1)
    ramp.color_ramp.elements[1].position = 0.45; ramp.color_ramp.elements[1].color = (*sky, 1)
    nt.links.new(ramp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength

mats = {}
def mat(c, rough=0.7, emit=0, bump=0, metal=0):
    m = bpy.data.materials.new("m"); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = (*c, 1); b.inputs["Emission Strength"].default_value = emit
    if bump:
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = bump
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.5; bp.inputs["Distance"].default_value = 0.08
        tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
        nt.links.new(n.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m

def obj(m, smooth=True):
    o = bpy.context.object; o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o
def ball(loc, sc, m, rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=loc, rotation=rot)
    o = obj(m); o.scale = sc; return o
def box(loc, sc, m, rot=(0,0,0), bevel=0.04):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = obj(m, False); o.scale = (sc[0]/2, sc[1]/2, sc[2]/2)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 2; return o
def cone(loc, r1, r2, h, m, rot=(0,0,0), v=32):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot); return obj(m, v > 12)
def limb(a, b, r1, r2, m):
    a, b = Vector(a), Vector(b); d = b - a
    o = cone((a+b)/2, r1, r2, d.length, m); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    ball(a, (r1,)*3, m); ball(b, (r2,)*3, m); return o

def organic(parts, m, voxel=0.035):
    made = []
    for p in parts:
        if p[0] == 'b': made.append(ball(p[1], p[2], m))
        else:
            before = set(bpy.data.objects); limb(p[1], p[2], p[3], p[4], m)
            made += [o for o in bpy.data.objects if o not in before]
    bpy.ops.object.select_all(action='DESELECT')
    for o in made: o.select_set(True)
    bpy.context.view_layer.objects.active = made[0]
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.join(); o = bpy.context.object
    r = o.modifiers.new("r", "REMESH"); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new("s", "SMOOTH"); s.iterations = 8; s.factor = 0.6
    return o

def quad(x, y, body, belly, kind):
    """four-legged animal facing -y/left; fox or dog"""
    B, W, K = mat(body, .85, bump=45), mat(belly, .85, bump=45), mat((.012,.008,.006), .25)
    P = lambda a,b,c: (x+a, y+b, c)
    parts = [('b', P(.25,0,.62), (.55,.34,.36)), ('b', P(-.12,0,.66), (.34,.31,.36)),
             ('l', P(-.2,0,.75), P(-.45,-.05,1.15), .24, .18), ('b', P(-.48,-.06,1.24), (.3,.29,.27))]
    for dx, dy in ((-.2,-.2),(-.2,.2),(.55,-.2),(.55,.2)):
        parts.append(('l', P(dx,dy,.55), P(dx-.02,dy,.08), .12, .075)); parts.append(('b', P(dx-.07,dy,.07), (.13,.1,.075)))
    if kind == 'fox': parts += [('l',P(.7,0,.7),P(1.15,.05,.85),.1,.23), ('l',P(1.15,.05,.85),P(1.45,.08,1.25),.23,.07)]
    else: parts += [('l',P(.72,0,.75),P(1.05,0,1.2),.11,.06)]
    organic(parts, B)
    organic([('l',P(-.62,-.1,1.19),P(-.92,-.16,1.12),.15,.065), ('b',P(-.38,-.1,.75),(.19,.2,.25))], W)
    ball(P(-.97,-.17,1.14), (.065,)*3, K)
    for s in (-1, 1):
        ey = -.06 + s*.13
        ball(P(-.73, ey-.03, 1.32), (.055,.05,.065), K); ball(P(-.775, ey-.065, 1.35), (.014,)*3, mat((1,1,1), .2, 2))
        if kind == 'fox':
            cone(P(-.4,-.06+s*.19,1.58), .13, 0, .36, B, (s*-.25, .1, 0)); cone(P(-.43,-.07+s*.19,1.55), .07, 0, .24, K, (s*-.25,.1,0))
        else: ball(P(-.38,-.06+s*.28,1.2), (.11,.07,.24), mat(tuple(c*.45 for c in body), .9, bump=40), (s*.35,0,0))
    if kind == 'fox': ball(P(1.45,.08,1.27), (.11,.11,.13), W)

def seal(x, y, z):
    B, K = mat((.17,.19,.22), .3, bump=25), mat((.008,.008,.01), .15)
    P = lambda a,b,c: (x+a, y+b, z+c)
    organic([('l',P(1.0,0,.14),P(.35,0,.32),.1,.36), ('b',P(.12,0,.38),(.52,.38,.36)), ('l',P(-.1,0,.45),P(-.4,-.04,.95),.32,.22),
             ('b',P(-.44,-.05,1.05),(.27,.26,.24)), ('b',P(1.12,.17,.1),(.24,.13,.05)), ('b',P(1.12,-.17,.1),(.24,.13,.05)),
             ('l',P(-.05,-.3,.35),P(-.3,-.55,.07),.13,.07), ('l',P(-.05,.3,.35),P(-.3,.55,.07),.13,.07)], B, .03)
    organic([('b',P(-.66,-.13,.99),(.13,.1,.09)), ('b',P(-.66,0,.99),(.13,.1,.09))], mat((.38,.38,.38), .5))
    ball(P(-.78,-.075,1.04), (.05,.06,.035), K)
    for ey in (-.2, .08): ball(P(-.63,ey-.02,1.13), (.055,)*3, K); ball(P(-.68,ey-.05,1.155), (.013,)*3, mat((1,1,1),.2,3))
    for i in range(6): limb(P(-.72,-.2,.98-i%3*.025), P(-.8,-.5-(i//3)*.07,1.0-i%3*.08), .004, .001, mat((.8,.8,.8)))

def gull(x, y, z):
    W, G, O, K = mat((.8,.8,.8), .6, bump=40), mat((.2,.24,.3), .6), mat((.9,.35,.02), .4), mat((.01,.01,.01), .2)
    P = lambda a,b,c: (x+a, y+b, z+c)
    organic([('b',P(.05,0,.42),(.36,.22,.23)), ('l',P(-.15,0,.5),P(-.25,0,.72),.15,.12), ('b',P(-.27,0,.8),(.15,.14,.13))], W, .025)
    for s in (-1,1):
        ball(P(.17,s*.17,.47), (.36,.09,.15), G, (0,.2,0)); limb(P(.02,s*.09,.25), P(.0,s*.09,0), .025,.02, O)
        for t in (-1,0,1): limb(P(0,s*.09,.015), P(-.13,s*.09+t*.07,.01), .018,.008, O)
        ball(P(-.34,s*.105,.84), (.028,)*3, K)
    limb(P(-.37,0,.79), P(-.58,0,.75), .055, .015, O); cone(P(.5,0,.43), .1, .01, .35, G, (0, math.radians(100), 0))

def ground(c, bump=3, size=60, rough=.9):
    bpy.ops.mesh.primitive_plane_add(size=size); obj(mat(c, rough, bump=bump), False)

def scatter(n, fn, xr, yr, keep=lambda x,y: True):
    i = 0
    while i < n:
        x, y = random.uniform(*xr), random.uniform(*yr)
        if keep(x,y): fn(x,y); i += 1

def house(x, y, w, h, wall, roof, lit=True, snow=False):
    box((x,y,h/2), (w,1.6,h), mat(wall, .85, bump=9))
    R = mat(roof, .7, bump=14); a = math.radians(35); L = (w/2+.2)/math.cos(a)
    for s in (-1,1): box((x+s*w/4*1.02, y, h+math.tan(a)*w/4+.02), (L,1.9,.13), R, (0, s*a, 0))
    bpy.ops.mesh.primitive_cylinder_add(vertices=3, radius=1, depth=1.55, location=(x,y,h)); o = bpy.context.object
    bpy.data.objects.remove(o)
    me = bpy.data.meshes.new("g"); t = math.tan(a)*w/2
    me.from_pydata([(x-w/2,y-.79,h),(x+w/2,y-.79,h),(x,y-.79,h+t)], [], [(0,1,2)])
    g = bpy.data.objects.new("g", me); bpy.context.collection.objects.link(g); me.materials.append(mat(wall,.85))
    for dx in (-w*.25, w*.25):
        for z in ([.65*h] if h < 2.5 else [h*.35, h*.72]):
            box((x+dx,y-.81,z), (.46,.05,.56), mat((1,.55,.15) if lit else (.05,.1,.16), .2, 5 if lit else 0))
            F = mat((.12,.06,.03))
            for fx in (-.25,0,.25): box((x+dx+fx,y-.85,z), (.04,.04,.62), F, bevel=.008)
            for fz in (-.3,0,.3): box((x+dx,y-.85,z+fz), (.54,.04,.04), F, bevel=.008)
    box((x+w*.25,y+.2,h+t*.8), (.28,.28,.8), mat((.25,.09,.06), bump=20))

def pine(x, y, s, green, snow=False):
    cone((x,y,.3*s), .13*s, .1*s, .6*s, mat((.09,.045,.02), bump=20))
    G = mat(green, .9, bump=18)
    for i in range(4):
        cone((x,y,(.75+i*.48)*s), (.85-i*.17)*s, 0, .85*s, G, v=40)
        if snow: cone((x,y,(.96+i*.48)*s), (.5-i*.1)*s, 0, .46*s, mat((.85,.9,1), .5, bump=12), v=40)

def sun(rot, col, e, angle=3):
    l = bpy.data.lights.new("s", 'SUN'); l.energy = e; l.color = col; l.angle = math.radians(angle)
    o = bpy.data.objects.new("s", l); o.rotation_euler = [math.radians(a) for a in rot]; bpy.context.collection.objects.link(o)
def point(loc, col, e, r=.2):
    l = bpy.data.lights.new("p", 'POINT'); l.energy = e; l.color = col; l.shadow_soft_size = r
    o = bpy.data.objects.new("p", l); o.location = loc; bpy.context.collection.objects.link(o)

def render(path, W, H, cam, target, lens, focus, fstop=1.4):
    s = bpy.context.scene
    c = bpy.data.cameras.new("c"); c.lens = lens; o = bpy.data.objects.new("c", c); s.collection.objects.link(o)
    o.location = cam; o.rotation_euler = (Vector(target)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); s.camera = o
    c.dof.use_dof = True; c.dof.focus_distance = (Vector(focus)-Vector(cam)).length; c.dof.aperture_fstop = fstop
    s.render.engine = 'CYCLES'; s.cycles.samples = 40; s.cycles.use_denoising = True; s.cycles.max_bounces = 4
    s.render.resolution_x, s.render.resolution_y = W, H
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.filepath = path; bpy.ops.render.render(write_still=True)

# ---------- 2D people (SVG) ----------
def person(skin, hair, top, bottom, kind, line="#2a1a16", rim=None):
    L = f'stroke="{line}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
    def p(d, f, extra=''): return f'<path d="{d}" fill="{f}" {L} {extra}/>'
    s = ['<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="2100" viewBox="0 0 400 700">']
    if kind == 'girl': s.append(p("M112 150 Q95 40 205 38 Q315 40 292 170 Q330 260 300 300 Q270 270 262 230 L140 230 Q120 280 88 285 Q115 220 112 150Z", hair))
    # legs
    s += [p("M150 450 L142 645 L190 645 L202 480 L214 645 L262 645 L252 450Z", bottom),
          p("M142 638 L190 638 L192 672 Q150 686 116 672 Q118 648 142 638Z", "#3b2720"), p("M214 638 L262 638 Q286 648 290 672 Q250 686 212 672Z", "#3b2720")]
    # arms
    s += [p("M148 270 Q100 300 86 420 L120 430 Q135 345 168 320Z", top), p("M255 270 Q308 295 322 415 L288 428 Q272 345 236 320Z", top),
          p("M88 421 Q78 462 103 466 Q126 460 120 430Z", skin), p("M320 416 Q334 456 308 464 Q284 460 288 428Z", skin)]
    s.append(p("M183 225 L183 268 Q202 285 220 268 L220 225Z", skin))
    s.append(p("M150 268 Q202 245 255 268 Q272 350 266 462 Q202 482 138 462 Q132 350 150 268Z", top))
    s.append('<path d="M232 270 Q256 360 245 466 L266 460 Q272 350 255 268Z" fill="#000" opacity=".16"/>')
    if kind in ('man','taxi'): s.append(p("M202 275 L202 466", "none")); s.append(p("M178 262 L202 295 L226 262", "none"))
    if kind == 'girl': s.append(p("M140 440 Q202 465 266 440 L284 530 Q202 555 122 530Z", top))
    if kind == 'shep': s.append(p("M165 262 Q205 290 245 262 L252 292 Q205 318 158 292Z", "#d9a23b") + p("M228 295 L252 380 L220 385 L212 305Z", "#d9a23b"))
    # head
    for x in (122, 282): s.append(f'<ellipse cx="{x}" cy="160" rx="14" ry="20" fill="{skin}" {L}/>')
    s.append(p("M122 135 Q124 62 202 62 Q282 62 282 135 Q284 205 245 228 Q202 252 160 228 Q120 205 122 135Z", skin))
    s.append('<path d="M258 90 Q285 160 245 228 Q225 240 215 240 Q268 195 258 90Z" fill="#7a2e1a" opacity=".16"/>')
    for x in (170, 234):
        s.append(f'<ellipse cx="{x}" cy="155" rx="16" ry="19" fill="#fff" {L}/><circle cx="{x-4}" cy="158" r="10" fill="#3a2418"/><circle cx="{x-8}" cy="153" r="3.8" fill="#fff"/>')
        s.append(p(f"M{x-18} 124 Q{x} 112 {x+17} 123", "none"))
        s.append(f'<ellipse cx="{x+(-12 if x<200 else 12)}" cy="188" rx="14" ry="8" fill="#e8675a" opacity=".35"/>')
    s.append(p("M199 168 Q190 188 204 190", "none"))
    s.append(p("M180 204 Q202 232 226 203 Q202 212 180 204Z", "#8c3032"))
    if kind == 'girl': s.append(p("M122 140 Q118 55 205 55 Q290 57 283 145 Q255 125 245 92 Q200 135 122 140Z", hair))
    if kind == 'shep':
        s.append(p("M120 150 Q110 52 203 50 Q295 52 284 152 Q258 100 205 97 Q148 100 120 150Z", "#a3342c"))
        s.append(p("M135 108 Q170 80 215 98 Q175 105 150 125Z", hair)); s.append(p("M272 170 Q300 250 275 330 Q260 300 262 245 Q250 210 272 170Z", hair))
    if kind == 'man':
        s.append(p("M122 192 Q135 188 160 198 Q202 182 245 198 Q268 188 282 190 Q285 262 202 288 Q120 262 122 192Z", hair)); s.append(p("M180 214 Q202 232 226 213", "none"))
        s.append(p("M120 112 Q125 40 202 40 Q282 40 284 112 Q202 88 120 112Z", "#27425e")); s.append(p("M112 112 Q202 82 292 112 Q202 128 112 112Z", "#1b2e42"))
    if kind == 'boy': s.append(p("M120 140 Q108 55 170 48 Q205 25 245 50 Q298 62 282 142 Q268 105 240 92 Q200 118 160 104 Q135 110 120 140Z", hair))
    if kind == 'taxi':
        s.append(p("M118 125 Q125 48 205 50 Q288 54 288 112 Q310 118 318 128 Q240 108 118 125Z", "#5b4632"))
        s.append(p("M158 200 Q180 186 202 197 Q224 186 246 200 Q225 214 202 205 Q180 214 158 200Z", hair))
    s.append('</svg>')
    im = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=''.join(s).encode()))).convert('RGBA')
    return im

def composite(bg, fg, cx, feet, height, tint, out, rim=None):
    im = Image.open(bg).convert('RGBA'); W, H = im.size
    h = int(H*height*700/660); w = int(h*400/700); f = fg.resize((w,h), Image.LANCZOS)
    a = f.getchannel('A')
    r = Image.merge('RGB', [ch.point(lambda v, k=k: min(255, int(v*k))) for ch, k in zip(f.split()[:3], tint)]).convert('RGBA'); r.putalpha(a); f = r
    if rim:
        from PIL import ImageChops
        edge = ImageChops.subtract(a, ImageChops.offset(a, -max(3,w//60), max(2,w//90))).filter(ImageFilter.GaussianBlur(2))
        c = Image.new('RGBA', f.size, rim+(0,)); c.putalpha(edge.point(lambda v: int(v*.85))); f = Image.alpha_composite(f, c)
    x = int(W*cx - w/2); y = int(H*feet - h*672/700)
    sh = Image.new('RGBA', im.size, (0,0,0,0)); ImageDraw.Draw(sh).ellipse([x+w*.2, H*feet-h*.025, x+w*.82, H*feet+h*.025], fill=(0,0,0,150))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(h*.012)))
    im.alpha_composite(f, (x, y)); im.convert('RGB').save(out, quality=93)

def project(pt):
    from bpy_extras.object_utils import world_to_camera_view as w
    bpy.context.view_layer.update(); v = w(bpy.context.scene, bpy.context.scene.camera, Vector(pt)); return v.x, 1-v.y

def s1():
    reset((.12,.35,.85), (.75,.85,.9), .85); random.seed(1)
    ground((.09,.22,.03), 14)
    G = [mat((.12,.33,.03)), mat((.22,.42,.04))]
    scatter(1100, lambda x,y: cone((x,y,.07), .018, 0, random.uniform(.1,.24), random.choice(G), (random.uniform(-.3,.3), random.uniform(-.3,.3),0), 4), (-5,5), (-3,3))
    F = [mat((1,.75,.05),.5), mat((.9,.9,.95),.5), mat((.85,.15,.3),.5)]
    scatter(90, lambda x,y: ball((x,y,.17), (.04,.04,.025), random.choice(F)), (-5,5), (-2.5,5))
    scatter(60, lambda x,y: pine(x,y,random.uniform(.8,1.7),(.02,random.uniform(.1,.2),.05)), (-14,14), (6,17))
    for i in range(22): ball((random.uniform(-.5,.5)+1.8*math.sin(i*.4), -3+i*.45, .0), (.45,.3,.025), mat((.38,.24,.11), bump=10))
    for x,y,s in ((-3.2,2.2,.55),(3.4,1.4,.4),(2.8,3.5,.7)): ball((x,y,s*.3), (s,s*.8,s*.65), mat((.2,.2,.19), bump=6))
    quad(.95, 0, (.72,.19,.015), (.88,.82,.7), 'fox')
    sun((48,18,35), (1,.88,.68), 4.2, 5); sun((60,-30,-120), (.6,.75,1), 1)
    render('/home/claude/b.png', 1600, 900, (0,-6.4,1.75), (0,0,1.05), 50, (.3,0,1), 1.1)
    u,v = project((-1.15,0,0)); composite('/home/claude/b.png', person("#f4bd92","#5a2f1d","#e8574a","#35507c",'girl'), u, v, .66, (1.02,.99,.94), '/home/claude/Ornek_1_Orman.jpg', (255,225,150))

def s2():
    reset((.004,.008,.035), (.03,.08,.17), 1); random.seed(2)
    ground((.008,.03,.06), 1.6, 200, .08)
    D = mat((.17,.09,.04), .7, bump=7)
    for i in range(24): box((-4+i*.34, 0, .12), (.31,3.2,.16), D, (0,0,random.uniform(-.015,.015)))
    for x in (-4,-2,0,2,4):
        for y in (-1.6,1.6): cone((x,y,.1), .15,.13,.95, mat((.07,.04,.02), bump=15))
    for i in range(70): ball((random.gauss(4.5,1.5), random.gauss(15,1), .05), (random.uniform(.3,1.1),)*2+(random.uniform(.2,.8),), mat((.035,.04,.05), bump=2))
    for i in range(7): cone((4.5,15,1+i*.62), .8-i*.055, .745-i*.055, .62, mat((.75,.72,.68) if i%2==0 else (.45,.04,.03)))
    ball((4.5,15,5.4), (.33,)*3, mat((1,.75,.25), .3, 45)); cone((4.5,15,5.95), .55,0,.5, mat((.2,.03,.02)))
    ball((-9,35,11), (1.3,)*3, mat((.75,.82,1), 1, 4))
    scatter(260, lambda x,y: ball((x,60,y), (.045,)*3, mat((1,1,1),1,8)), (-30,30), (4,24))
    seal(.95, -.15, .2)
    point((-1.2,-.8,1.0), (1,.5,.12), 70, .12); ball((-.35,-.9,.42), (.13,.13,.17), mat((1,.55,.15), .3, 12))
    sun((55,-20,-30), (.35,.5,1), 1.4); point((2,-3,3), (.5,.65,1), 110, .8)
    render('/home/claude/b.png', 1600, 900, (0,-6.8,2.1), (0,0,1.2), 48, (.2,0,.9), 1.3)
    u,v = project((-1.3,0,.2)); composite('/home/claude/b.png', person("#d9a07c","#e8e6e0","#d89b22","#2c3445",'man'), u, v, .68, (.8,.72,.78), '/home/claude/Ornek_2_Liman_Gecesi.jpg', (255,160,60))

def s3():
    reset((.055,.025,.12), (.8,.22,.13), .8); random.seed(3)
    ground((.025,.022,.03), 5, 80, .12)
    cols = [(.45,.12,.07),(.08,.2,.24),(.55,.33,.1),(.25,.1,.2),(.12,.18,.1)]
    for i,x in enumerate((-6.6,-4,-1.4,1.3,4,6.7)): house(x, 7+(i%2)*.4, 2.3, random.uniform(2,3.1), cols[i%5], (.07,.035,.04))
    box((0,3.4,.07), (18,2.2,.14), mat((.12,.1,.1), bump=8))
    Y, K = mat((.95,.52,.01), .22, metal=.2), mat((.012,.012,.015), .45)
    box((2.0,2.0,.62), (2.7,1.25,.52), Y, bevel=.2); box((2.15,2.0,1.07), (1.5,1.16,.52), Y, bevel=.24)
    for x in (1.77,2.53): box((x,1.4,1.1), (.62,.05,.3), mat((.08,.15,.22), .05, metal=.7))
    for x in (1.15,2.9):
        cone((x,1.38,.36), .36,.36,.22, K, (math.pi/2,0,0)); cone((x,1.25,.36), .16,.16,.04, mat((.6,.6,.65),.2,metal=1), (math.pi/2,0,0))
    box((2.15,2.0,1.43), (.5,.3,.2), mat((1,.85,.35), .3, 5)); ball((.68,1.55,.68), (.07,.14,.09), mat((1,.9,.6), .2, 15))
    for x in (-3.3,4.7):
        cone((x,2.6,1.5), .055,.045,3, K); ball((x,2.6,3.08), (.17,)*3, mat((1,.62,.25), .3, 14)); point((x,2.2,3), (1,.6,.25), 130)
    box((.75,-.2,.28), (1.0,.8,.56), mat((.2,.09,.04), .5, bump=12))
    gull(.75, -.2, .56)
    sun((70,25,40), (1,.45,.35), 1.6); point((-2,-3,2.6), (1,.75,.6), 120, .8); point((3,-1,2), (.35,.5,1), 70, .5)
    render('/home/claude/b.png', 1600, 900, (0,-6.2,1.7), (0,0,1.1), 45, (0,-.2,.9), 1.2)
    u,v = project((-1.05,-.1,0)); composite('/home/claude/b.png', person("#d8996f","#6d6a68","#5c6b45","#33302f",'taxi'), u, v, .68, (.95,.82,.82), '/home/claude/Ornek_3_Sehir_Aksami.jpg', (255,190,100))

def s4():
    reset((.14,.27,.55), (.95,.62,.52), .75); random.seed(4)
    ground((.72,.78,.88), 2.2, 120, .55)
    for x,y,r,h in ((-14,45,13,12),(5,55,18,17),(20,40,11,10)):
        cone((x,y,h/2), r,0,h, mat((.17,.2,.3), bump=.7), v=11); cone((x,y,h*.8), r*.405,0,h*.405, mat((.85,.88,.95), bump=1), v=11)
    house(-2.7, 8, 2.2, 1.7, (.28,.13,.07), (.8,.85,.93)); house(2.9, 11, 2.4, 1.9, (.34,.27,.2), (.8,.85,.93))
    scatter(34, lambda x,y: pine(x,y,random.uniform(.8,1.6),(.015,.075,.065), True), (-10,10), (6,22), lambda x,y: not (-4.5<x<4.8 and y<14))
    pine(-2.6,2.4,1.35,(.015,.085,.06),True)
    scatter(240, lambda x,y: ball((x,y,random.uniform(.1,5.5)), (.013,)*3, mat((1,1,1),1,1.2)), (-3,3), (-4,5))
    quad(.55, -.45, (.42,.22,.09), (.74,.6,.42), 'dog')
    cone((.07,-.62,.93), .2,.2,.07, mat((.6,.03,.02),.5), (.3,-.75,0))
    sun((65,40,25), (1,.7,.45), 3.2, 4); sun((50,-40,-60), (.45,.6,1), 1.1)
    render('/home/claude/b.png', 1080, 1920, (0,-8.6,2.3), (0,0,1.7), 60, (0,-.3,.9), 1.2)
    u,v = project((-.7,0,0)); composite('/home/claude/b.png', person("#efb48b","#3a2015","#2f6f73","#4a3b52",'shep'), u, v, .37, (.98,.93,.97), '/home/claude/Ornek_4_Karli_Dag_9x16.jpg', (255,200,160))

for n in sys.argv[1:]: globals()['s'+n]()
