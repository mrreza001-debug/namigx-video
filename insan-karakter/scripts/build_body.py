"""Builds the male and female bodies from the MakeHuman CC0 base mesh + its morph targets.
Output: character/<name>.json (positions in metres, triangle faces, groups, joint centres)."""
import json, sys, numpy as np
MH = '/tmp/mh/makehuman/data'
def load_obj(p):
    V, F, G, cur = [], [], [], None
    for l in open(p):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): cur = l.split()[1]
        elif l.startswith('f '):
            idx = [int(t.split('/')[0]) - 1 for t in l.split()[1:]]
            F.append((cur, idx))
    return np.array(V, np.float64), F
def target(name, w):
    d = np.zeros_like(BASE)
    if w == 0: return d
    for l in open(f'{MH}/targets/{name}.target'):
        if l[0] in '#\n': continue
        i, x, y, z = l.split(); d[int(i)] += [float(x), float(y), float(z)]
    return d * w
BASE, FACES = load_obj(f'{MH}/3dobjs/base.obj')
def lerp3(prefix, muscle, weight, tail=''):
    """MakeHuman macro blend: muscle/weight in [0,1] (0.5 = average)."""
    def axis(v, lo, mid, hi):
        return [(lo, 1 - v * 2), (mid, v * 2)] if v < .5 else [(mid, 2 - v * 2), (hi, v * 2 - 1)]
    out = np.zeros_like(BASE)
    for m, wm in axis(muscle, 'minmuscle', 'averagemuscle', 'maxmuscle'):
        for wt, ww in axis(weight, 'minweight', 'averageweight', 'maxweight'):
            if wm * ww: out += target(f'{prefix}-{m}-{wt}{tail}', wm * ww)
    return out
def build(spec):
    g = spec['gender']
    v = BASE.copy()
    v += target(f"macrodetails/{'caucasian'}-{g}-young", 1.0)
    v += lerp3(f'macrodetails/universal-{g}-young', spec['muscle'], spec['weight'])
    if g == 'female': v += lerp3('breast/female-young', .5, spec['weight'], '-maxcup-averagefirmness') * spec['cup']
    for t, w in spec.get('extra', {}).items(): v += target(t, w)
    # scale to the requested standing height (feet on y=0); base units are decimetres
    body = sorted({i for grp, f in FACES if grp == 'body' for i in f})
    ys = v[body, 1]; h = ys.max() - ys.min()
    v = (v - [0, ys.min(), 0]) * (spec['height_m'] / h)
    joints = {}
    for grp, f in FACES:
        if grp.startswith('joint-'): joints.setdefault(grp[6:], set()).update(f)
    J = {k: v[list(s)].mean(0).round(4).tolist() for k, s in joints.items()}
    keep = ('body', 'helper-l-eye', 'helper-r-eye', 'helper-upper-eyelashes', 'helper-lower-eyelashes', 'helper-tongue', 'helper-upper-teeth', 'helper-lower-teeth')
    tri = {}
    for grp, f in FACES:
        if grp not in keep: continue
        for k in range(1, len(f) - 1): tri.setdefault(grp, []).append([f[0], f[k], f[k + 1]])
    used = sorted({i for t in tri.values() for f in t for i in f}); remap = {o: n for n, o in enumerate(used)}
    sk = json.load(open(f'{MH}/rigs/default.mhskel')); W = json.load(open(f'{MH}/rigs/default_weights.mhw'))['weights']
    jp = lambda key: v[sk['joints'][key]].mean(0)
    bones = [{'name': n, 'parent': b['parent'], 'head': jp(b['head']).round(5).tolist(), 'tail': jp(b['tail']).round(5).tolist()} for n, b in sk['bones'].items()]
    order, seen = [], set()
    def visit(n):
        if n in seen or n is None: return
        visit(sk['bones'][n]['parent']); seen.add(n); order.append(n)
    for n in sk['bones']: visit(n)
    bones = sorted(bones, key=lambda b: order.index(b['name'])); bi = {b['name']: i for i, b in enumerate(bones)}
    per = {}
    for bn, lst in W.items():
        for vi, w in lst: per.setdefault(vi, []).append((w, bi[bn]))
    sidx, swt = [], []
    for o in used:
        l = sorted(per.get(o, [(1.0, 0)]), reverse=True)[:4]; t = sum(w for w, _ in l) or 1
        l += [(0, 0)] * (4 - len(l)); sidx += [i for _, i in l]; swt += [round(w / t, 4) for w, _ in l]
    out = {'bones': bones, 'skinIndex': sidx, 'skinWeight': swt,
           'name': spec['name'], 'spec': spec, 'pos': v[used].round(5).flatten().tolist(),
           'groups': {k: [remap[i] for f in t for i in f] for k, t in tri.items()}, 'joints': J}
    json.dump(out, open(f"character/{spec['name']}.json", 'w'))
    print(spec['name'], 'verts', len(used), 'height', spec['height_m'], 'joints', len(J))
SPECS = json.load(open('character/specs.json'))
for s in SPECS: build(s)
