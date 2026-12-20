import sys, io, math, subprocess, json, os
import chess, cairosvg
from PIL import Image, ImageDraw, ImageFont
from lines import L as _L
import os
L=[_L[int(i)] for i in os.environ.get("GI","5,7").split(",")]

W, H, FPS = 1080, 1920, 30
BX, BY, BS = 20, 330, 1040
SQ = BS // 8
CPS = 34          # typing speed chars/s
MOVE_T = 0.9      # time per move
ANIM = 0.28       # slide time
FD = '/usr/share/fonts/truetype/dejavu/'
f_title = ImageFont.truetype(FD + 'DejaVuSans-Bold.ttf', 40)
f_list = ImageFont.truetype(FD + 'DejaVuSans.ttf', 32)
f_listb = ImageFont.truetype(FD + 'DejaVuSans-Bold.ttf', 32)
f_lab = ImageFont.truetype(FD + 'DejaVuSans-Bold.ttf', 24)
f_head = ImageFont.truetype(FD + 'DejaVuSans-Bold.ttf', 30)
f_mono = ImageFont.truetype(FD + 'DejaVuSansMono.ttf', 36)
f_coord = ImageFont.truetype(FD + 'DejaVuSans-Bold.ttf', 20)

LIGHT, DARK = (240, 217, 181), (181, 136, 99)
PC = {}
for c in 'wb':
    for p in 'KQRBNP':
        png = cairosvg.svg2png(url=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'pc',f'{c}{p}.svg'), output_width=SQ, output_height=SQ)
        PC[c + p] = Image.open(io.BytesIO(png)).convert('RGBA')

def rr(d, box, r, fill):
    d.rounded_rectangle(box, r, fill=fill)

# static background
BG = Image.new('RGB', (W, H), (22, 21, 18))
d = ImageDraw.Draw(BG)
rr(d, (20, 1400, 1060, 1880), 6, (38, 36, 33))
d.line((40, 1640, 1040, 1640), fill=(61, 58, 55), width=1)
d.text((48, 1656), 'ENGLISH', font=f_lab, fill=(255, 255, 255))
# board shadow
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
ImageDraw.Draw(sh).rectangle((BX - 6, BY - 2, BX + BS + 6, BY + BS + 10), fill=(0, 0, 0, 120))
from PIL import ImageFilter
sh = sh.filter(ImageFilter.GaussianBlur(10))
BG.paste(sh, (0, 0), sh)
d = ImageDraw.Draw(BG)
for r in range(8):
    for f in range(8):
        col = LIGHT if (r + f) % 2 == 0 else DARK
        d.rectangle((BX + f * SQ, BY + r * SQ, BX + (f + 1) * SQ - 1, BY + (r + 1) * SQ - 1), fill=col)
        oc = DARK if (r + f) % 2 == 0 else LIGHT
        if r == 7: d.text((BX + (f + 1) * SQ - 16, BY + BS - 24), 'abcdefgh'[f], font=f_coord, fill=oc)
        if f == 0: d.text((BX + 4, BY + r * SQ + 2), str(8 - r), font=f_coord, fill=oc)

def list_panel(cur):
    im = BG.copy()
    d = ImageDraw.Draw(im)
    rr(d, (20, 60, 620, 300), 6, (38, 36, 33))
    d.text((48, 84), f'{len(L)} GAMBİT TUZAĞI', font=f_title, fill=(255, 255, 255))
    for i, (n, _, _) in enumerate(L):
        y = 160 + i * 60
        txt = f'{i+1:02d}. {n}'
        if i == cur:
            d.rectangle((20, y - 6, 620, y + 50), fill=(54, 146, 231))
            d.text((48, y + 2), txt, font=f_listb, fill=(255, 255, 255))
        elif i < cur:
            d.text((48, y + 2), txt, font=f_list, fill=(255, 255, 255))
            w = d.textlength(txt, font=f_list)
            d.text((48 + w + 10, y + 2), '✓', font=f_list, fill=(98, 153, 36))
        else:
            d.text((48, y + 2), txt, font=f_list, fill=(77, 74, 70))
    return im

def sqxy(s):
    return BX + chess.square_file(s) * SQ, BY + (7 - chess.square_rank(s)) * SQ

def wrap(t, width=52):
    out, line = [], ''
    for w in t.split(' '):
        if len(line) + len(w) + (1 if line else 0) > width:
            out.append(line); line = w
        else:
            line = (line + ' ' + w) if line else w
    if line: out.append(line)
    return out

def draw_text(d, x, y, text, n, cursor):
    lines = wrap(text)
    shown, k = [], n
    for ln in lines:
        if k <= 0: break
        shown.append(ln[:k]); k -= len(ln) + 1
    for i, ln in enumerate(shown):
        d.text((x, y + i * 50), ln, font=f_mono, fill=(255, 255, 255))
    if cursor:
        li = max(0, len(shown) - 1)
        cx = x + d.textlength(shown[li] if shown else '', font=f_mono) + 3
        d.rectangle((cx, y + li * 50 + 4, cx + 20, y + li * 50 + 44), fill=(255, 255, 255))

def arrow(ov, a, b):
    d = ImageDraw.Draw(ov)
    x1, y1 = sqxy(a); x2, y2 = sqxy(b)
    x1 += SQ / 2; y1 += SQ / 2; x2 += SQ / 2; y2 += SQ / 2
    ang = math.atan2(y2 - y1, x2 - x1)
    L_ = math.hypot(x2 - x1, y2 - y1) - SQ * 0.28
    ex, ey = x1 + math.cos(ang) * L_, y1 + math.sin(ang) * L_
    col = (21, 120, 27, 200)
    d.line((x1, y1, ex - math.cos(ang) * 30, ey - math.sin(ang) * 30), fill=col, width=int(SQ * 0.16))
    hw = SQ * 0.27
    p = [(ex, ey), (ex - math.cos(ang) * 48 + math.sin(ang) * hw, ey - math.sin(ang) * 44 - math.cos(ang) * hw),
         (ex - math.cos(ang) * 48 - math.sin(ang) * hw, ey - math.sin(ang) * 44 + math.cos(ang) * hw)]
    d.polygon(p, fill=col)

CHECK = Image.new('RGBA', (SQ, SQ), (0, 0, 0, 0))
_cd = ImageDraw.Draw(CHECK)
for r in range(SQ // 2, 0, -2):
    a = int(255 * (1 - r / (SQ / 2)) ** 0.6)
    _cd.ellipse((SQ / 2 - r, SQ / 2 - r, SQ / 2 + r, SQ / 2 + r), fill=(255, 0, 0, a))

# ---------- timeline ----------
events = []  # (t_start, kind, data)
sounds = []
HOOK = float(os.environ.get('HOOK', '2.0'))
t = HOOK
VOICE_DIR = os.environ.get('VOICE_DIR')
ci = 0
segs = []
for gi, (name, moves, com) in enumerate(L):
    b = chess.Board()
    seg = {'gi': gi, 't0': t, 'steps': []}
    head = f'{gi+1}. {name}'
    t += 1.6
    for pi, san in enumerate(moves.split()):
        mv = b.parse_san(san)
        if pi in com:
            tr, en = com[pi]
            dur = (len(tr) + len(en)) / CPS + 1.0
            if VOICE_DIR:
                vp = os.path.join(VOICE_DIR, f'line_{ci:02d}.wav')
                if os.path.exists(vp):
                    import soundfile as _sf
                    dur = max(dur, _sf.info(vp).duration + 0.6)
                    sounds.append((t + 0.15, 'V:' + vp))
            ci += 1
            seg['steps'].append(('type', t, dur, tr, en, mv, b.copy()))
            t += dur
        cap = b.is_capture(mv); cast = b.is_castling(mv)
        before = b.copy()
        b.push(mv)
        snd = 'Victory' if b.is_checkmate() else 'Check' if b.is_check() else 'Capture' if cap else 'Move'
        sounds.append((t + ANIM, snd))
        seg['steps'].append(('move', t, MOVE_T, before, mv, b.copy()))
        t += MOVE_T
    t += 3.0
    seg['t1'] = t; seg['head'] = head
    segs.append(seg)
TOTAL = t
# hook: final position of first line
_hb = chess.Board()
for _s in L[0][1].split(): _hb.push_san(_s)
_hlast = _hb.peek()
_n = (len(L[0][1].split()) + 1) // 2
HOOK_TEXT = os.environ.get('HOOK_TEXT') or (f'{_n} hamlede MAT!' if _hb.is_checkmate() else f'{_n} hamlede tuzak!')
if HOOK > 0: sounds.insert(0, (0.25, 'Victory' if _hb.is_checkmate() else 'Check'))
HOOK_IMG = None
if os.environ.get('HOOK_IMG'):
    HOOK_IMG = Image.open(os.environ['HOOK_IMG']).convert('RGBA')
    HB = (640, 60, 1060, 300)
    HOOK_IMG.thumbnail((HB[2]-HB[0], HB[3]-HB[1]))
f_hook = ImageFont.truetype(FD + 'DejaVuSans-Bold.ttf', 84)
def hook_frame(tt):
    im = list_panel(0) if 0 not in lists else lists[0].copy()
    for sq_ in (_hlast.from_square, _hlast.to_square):
        hl = Image.new('RGBA', (SQ, SQ), (155, 199, 0, 105)); im.paste(hl, sqxy(sq_), hl)
    if _hb.is_check(): im.paste(CHECK, sqxy(_hb.king(_hb.turn)), CHECK)
    for sq_, pc in _hb.piece_map().items():
        key = ('w' if pc.color else 'b') + pc.symbol().upper(); im.paste(PC[key], sqxy(sq_), PC[key])
    if HOOK_IMG is not None:
        x = HB[0] + (HB[2]-HB[0]-HOOK_IMG.width)//2; y = HB[1] + (HB[3]-HB[1]-HOOK_IMG.height)//2
        im.paste(HOOK_IMG, (x, y), HOOK_IMG)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    sc = min(1.0, 0.7 + tt * 1.5)
    f = ImageFont.truetype(FD + 'DejaVuSans-Bold.ttf', int(84 * sc))
    tw = d.textlength(HOOK_TEXT, font=f); cx, cy = BX + BS / 2, BY + BS / 2
    d.rounded_rectangle((cx - tw / 2 - 40, cy - 70 * sc, cx + tw / 2 + 40, cy + 70 * sc), 18, fill=(0, 0, 0, 200))
    d.text((cx - tw / 2, cy - 52 * sc), HOOK_TEXT, font=f, fill=(255, 255, 255))
    im.paste(ov, (0, 0), ov)
    return im
print('total', TOTAL, file=sys.stderr)

def state_at(tt):
    for s in segs:
        if s['t0'] <= tt < s['t1']: return s
    return segs[-1]

lists = {}
def frame(tt):
    if tt < HOOK: return hook_frame(tt)
    s = state_at(tt)
    gi = s['gi']
    if gi not in lists: lists[gi] = list_panel(gi)
    im = lists[gi].copy()
    d = ImageDraw.Draw(im)
    d.text((48, 1420), s['head'], font=f_head, fill=(255, 255, 255))
    d.text((48, 1466), 'TÜRKÇE', font=f_lab, fill=(255, 255, 255))
    board = chess.Board(); last = None; anim = None; arr = None; tr = en = ''; ntr = nen = 0; typing = False
    for st in s['steps']:
        if st[1] > tt: break
        if st[0] == 'type':
            _, t0, dur, tr, en, mv, bb = st
            board = bb
            k = int((tt - t0) * CPS)
            ntr = min(len(tr), k); nen = max(0, min(len(en), k - len(tr)))
            typing = tt < t0 + dur
            arr = mv if typing else None
        else:
            _, t0, dur, before, mv, after = st
            arr = None
            if tt < t0 + ANIM:
                board = before; anim = (mv, (tt - t0) / ANIM)
            else:
                board = after; anim = None; last = mv
            if ntr: ntr, nen = len(tr), len(en)
    # highlights
    hl = Image.new('RGBA', (SQ, SQ), (155, 199, 0, 105))
    if last:
        for sq_ in (last.from_square, last.to_square):
            im.paste(hl, sqxy(sq_), hl)
    if board.is_check() and not anim:
        k = board.king(board.turn)
        im.paste(CHECK, sqxy(k), CHECK)
    moving = set()
    if anim:
        mv, p = anim
        moving.add(mv.from_square)
        rk = None
        if board.is_castling(mv):
            rk = {chess.G1: (chess.H1, chess.F1), chess.C1: (chess.A1, chess.D1), chess.G8: (chess.H8, chess.F8), chess.C8: (chess.A8, chess.D8)}[mv.to_square]
            moving.add(rk[0])
    for sq_, pc in board.piece_map().items():
        if sq_ in moving: continue
        if anim and sq_ == anim[0].to_square: continue
        key = ('w' if pc.color else 'b') + pc.symbol().upper()
        im.paste(PC[key], sqxy(sq_), PC[key])
    if anim:
        mv, p = anim
        e = 1 - (1 - p) ** 3
        def slide(a, b_, key):
            x1, y1 = sqxy(a); x2, y2 = sqxy(b_)
            im.paste(PC[key], (int(x1 + (x2 - x1) * e), int(y1 + (y2 - y1) * e)), PC[key])
        pc = board.piece_at(mv.from_square)
        slide(mv.from_square, mv.to_square, ('w' if pc.color else 'b') + pc.symbol().upper())
        if rk:
            r = board.piece_at(rk[0]); slide(rk[0], rk[1], ('w' if r.color else 'b') + 'R')
    if arr:
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); arrow(ov, arr.from_square, arr.to_square)
        im.paste(ov, (0, 0), ov)
    d = ImageDraw.Draw(im)
    blink = (tt * 2) % 2 < 1.3
    draw_text(d, 48, 1506, tr, ntr, typing and nen == 0 and blink or (not typing and tr and blink and False))
    draw_text(d, 48, 1696, en, nen, typing and nen > 0 and blink)
    return im

if __name__ == '__main__':
    if sys.argv[1] == 'stills':
        for x in sys.argv[2:]:
            frame(float(x)).save(f's9_{x}.png')
    elif sys.argv[1] == 'sounds':
        json.dump({'total': TOTAL, 's': sounds}, open('sounds916_'+os.environ.get('GI','5,7')+'.json', 'w'))
    else:
        out = sys.argv[2]
        p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
        n = int(TOTAL * FPS)
        for i in range(n):
            p.stdin.write(frame(i / FPS).tobytes())
            if i % 900 == 0: print(i, n, file=sys.stderr, flush=True)
        p.stdin.close(); p.wait()
