"""The 206 bones of the adult skeleton (Wikipedia: 'List of bones of the human skeleton'), each placed
between joint centres of the built body. Writes character/<name>_skeleton.json: [{name, region, a, b, r, kind}]."""
import json, numpy as np
def run(name):
    C = json.load(open(f'character/{name}.json')); J = {k: np.array(v) for k, v in C['joints'].items()}
    H = C['spec']['height_m']; B = []
    def add(n, reg, a, b, r, kind='long'): B.append({'name': n, 'region': reg, 'a': np.round(a, 4).tolist(), 'b': np.round(b, 4).tolist(), 'r': round(float(r), 4), 'kind': kind})
    j = lambda k: J[k]
    head, neck = j('head'), j('neck')
    # --- skull: 8 cranial + 14 facial = 22
    hc = (j('l-eye') + j('r-eye')) / 2; top = head + [0, .11 * H / 1.8, -.02]
    cran = [('frontal', [0, .06, .05]), ('parietal (L)', [.05, .08, -.02]), ('parietal (R)', [-.05, .08, -.02]), ('occipital', [0, .02, -.08]), ('temporal (L)', [.07, .01, -.01]), ('temporal (R)', [-.07, .01, -.01]), ('sphenoid', [0, .0, .02]), ('ethmoid', [0, .01, .05])]
    s = H / 1.8
    sk = hc + np.array([0, .035, -.065]) * s
    for n, o in cran:
        d = np.array(o, float); d /= np.linalg.norm(d); c = sk + d * .078 * s; add(n, 'skull/cranium', c, c, .04 * s, 'plate'); B[-1]['nrm'] = np.round(d, 3).tolist()
    face = [('nasal (L)', [.008, -.0, .095]), ('nasal (R)', [-.008, -.0, .095]), ('maxilla (L)', [.022, -.035, .085]), ('maxilla (R)', [-.022, -.035, .085]), ('zygomatic / cheekbone (L)', [.05, -.02, .06]), ('zygomatic / cheekbone (R)', [-.05, -.02, .06]),
            ('palatine (L)', [.01, -.04, .05]), ('palatine (R)', [-.01, -.04, .05]), ('inferior nasal concha (L)', [.01, -.02, .07]), ('inferior nasal concha (R)', [-.01, -.02, .07]), ('lacrimal (L)', [.02, .0, .08]), ('lacrimal (R)', [-.02, .0, .08]), ('vomer', [0, -.02, .07]), ('mandible', [0, -.085, .06])]
    for n, o in face: c = hc + np.array(o) * s - [0, 0, .045 * s]; add(n, 'skull/face', c, c, (.028 if n == 'mandible' else .009) * s, 'flat')
    # --- ossicles 6, hyoid 1
    for side, sx in (('L', 1), ('R', -1)):
        for k, n in enumerate(['malleus', 'incus', 'stapes']): c = hc + np.array([sx * .065, -.015, -.04 - k * .003]) * s; add(f'{n} ({side})', 'middle ear', c, c, .003 * s, 'tiny')
    c = neck + [0, .02 * s, .05 * s]; add('hyoid', 'neck', c, c, .01 * s, 'flat')
    # --- vertebral column: 7 cervical, 12 thoracic, 5 lumbar, sacrum, coccyx = 26
    spine = [j('neck'), j('spine-1'), j('spine-2'), j('spine-3'), j('spine-4'), j('pelvis')][::-1] if 'spine-1' in J else None
    pts = np.array([j('pelvis'), j('spine-4'), j('spine-3'), j('spine-2'), j('spine-1'), j('neck'), head])
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; t /= t[-1]
    P = lambda u: np.array([np.interp(u, t, pts[:, d]) for d in range(3)]) + [0, 0, -.035 * s]
    names = [('coccyx', 'spine/coccyx', .0, .02), ('sacrum', 'spine/sacrum', .02, .1)] + [(f'L{5 - k}', 'spine/lumbar', .1 + k * .065, .1 + (k + 1) * .065) for k in range(5)] + \
            [(f'T{12 - k}', 'spine/thoracic', .425 + k * .033, .425 + (k + 1) * .033) for k in range(12)] + [(f'C{7 - k}', 'spine/cervical', .82 + k * .022, .82 + (k + 1) * .022) for k in range(7)]
    for n, reg, u0, u1 in names: add(n, reg, P(u0), P(u1), (.022 if reg != 'spine/cervical' else .015) * s, 'vertebra')
    # --- thorax: sternum (1, counted as one), 24 ribs
    chest = j('spine-1'); stern_top = j('neck') + [0, -.06 * s, .09 * s]; stern_bot = j('spine-2') + [0, .02 * s, .11 * s]
    add('sternum', 'thorax', stern_top, stern_bot, .015 * s)
    for side, sx in (('L', 1), ('R', -1)):
        for k in range(12):
            u = .79 - k * .03; back = P(u); fr = stern_top + (stern_bot - stern_top) * min(1, k / 7) + [sx * .03 * s, 0, 0]
            w = (.11 if k < 3 else .14 if k < 9 else .12 - (k - 9) * .025) * s
            mid = (back + fr) / 2 + [sx * w, -.02 * s, 0]
            add(f'rib {k + 1} ({side})', 'thorax/ribs', back, mid, .006 * s, 'rib'); B[-1]['c'] = np.round(fr if k < 10 else mid + [0, -.01, .05 * s], 4).tolist()
    # --- upper limbs: clavicle, scapula, humerus, radius, ulna, 8 carpals, 5 metacarpals, 14 phalanges = 32 per side
    for side in ('l', 'r'):
        S = side.upper(); g = lambda k: j(f'{side}-{k}')
        add(f'clavicle ({S})', 'shoulder girdle', g('clavicle'), g('shoulder'), .009 * s)
        add(f'scapula ({S})', 'shoulder girdle', g('scapula'), g('scapula') + [0, -.1 * s, -.01 * s], .04 * s, 'flat')
        add(f'humerus ({S})', 'arm', g('shoulder'), g('elbow'), .013 * s)
        el, wr = g('elbow'), g('hand'); off = np.cross(wr - el, [0, 0, 1]); off = off / (np.linalg.norm(off) + 1e-9) * .012 * s
        add(f'radius ({S})', 'forearm', el + off, wr + off, .008 * s); add(f'ulna ({S})', 'forearm', el - off, wr - off, .008 * s)
        for k, n in enumerate(['scaphoid', 'lunate', 'triquetrum', 'pisiform', 'trapezium', 'trapezoid', 'capitate', 'hamate']):
            c = wr + (g('hand-2') - wr) * (.25 + .5 * (k // 4)) + off * (1.5 - (k % 4)) * .9; add(f'{n} ({S})', 'wrist/carpals', c, c, .006 * s, 'tiny')
        for f in range(1, 6):
            base = g(f'finger-{f}-1'); add(f'metacarpal {f} ({S})', 'hand/metacarpals', g('hand-2') if f > 1 else wr, base, .005 * s)
            segs = ([2, 3, 4] if f > 1 else [2, 3])
            prev = base
            for k, sg in enumerate(segs):
                nx = g(f'finger-{f}-{sg}'); add(f'{["proximal", "intermediate", "distal"][k if f > 1 else (0 if k == 0 else 2)]} phalanx {f} ({S})', 'hand/phalanges', prev, nx, .004 * s); prev = nx
    # --- lower limbs: hip bone, femur, patella, tibia, fibula, 7 tarsals, 5 metatarsals, 14 phalanges = 31 per side
    for side in ('l', 'r'):
        S = side.upper(); g = lambda k: j(f'{side}-{k}')
        add(f'hip bone / os coxae ({S})', 'pelvis', j('pelvis') + [(1 if side == 'l' else -1) * .08 * s, .04 * s, -.01 * s], g('upper-leg'), .045 * s, 'flat')
        add(f'femur ({S})', 'thigh', g('upper-leg'), g('knee'), .016 * s)
        add(f'patella ({S})', 'knee', g('knee') + [0, 0, .045 * s], g('knee') + [0, 0, .045 * s], .02 * s, 'flat')
        kn, an = g('knee'), g('ankle'); lat = np.array([(1 if side == 'l' else -1) * .025 * s, 0, -.01 * s])
        add(f'tibia ({S})', 'leg', kn, an, .014 * s); add(f'fibula ({S})', 'leg', kn + lat, an + lat, .007 * s)
        f1, f2 = g('foot-1'), g('foot-2')
        for k, n in enumerate(['talus', 'calcaneus', 'navicular', 'cuboid', 'medial cuneiform', 'intermediate cuneiform', 'lateral cuneiform']):
            c = an + (f2 - an) * (k / 7) + [0, -.03 * s * (k == 1), -.04 * s * (k == 1)]; add(f'{n} ({S})', 'ankle/tarsals', c, c, .012 * s if k < 2 else .008 * s, 'tiny')
        for t in range(1, 6):
            b0 = g(f'toe-{t}-1'); add(f'metatarsal {t} ({S})', 'foot/metatarsals', f2, b0, .006 * s)
            segs = [2, 3, 4] if t > 1 else [2, 3]; prev = b0
            for k, sg in enumerate(segs):
                key = f'toe-{t}-{sg}'
                if f'{side}-{key}' not in J: continue
                nx = g(key); add(f'{["proximal", "intermediate", "distal"][k if t > 1 else (0 if k == 0 else 2)]} phalanx {t} ({S})', 'foot/phalanges', prev, nx, .004 * s); prev = nx
    from collections import Counter
    print(name, 'bones:', len(B)); print(dict(Counter(b['region'].split('/')[0] for b in B)))
    json.dump(B, open(f'character/{name}_skeleton.json', 'w'))
for n in ('erkek', 'kadin'): run(n)
