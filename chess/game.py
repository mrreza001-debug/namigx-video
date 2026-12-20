# 16:9 famous-game renderer (Lichess look) with move badges and optional Namiq voice
# usage: GAME=carlsen_ernst [VOICE_DIR=dir] [HOOK_IMG=img] python3 game.py video out.mp4 | sounds | stills t1 t2
import sys, io, os, math, json, subprocess, importlib
import chess, cairosvg
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, 'games'))
G = importlib.import_module(os.environ.get('GAME', 'carlsen_ernst'))

W, H, FPS = 1920, 1080, 30
BX, BY, BS = 440, 60, 960
SQ = BS // 8
CPS = 34; MOVE_T = float(os.environ.get('MOVE_T', '1.6')); ANIM = 0.3; HOOK = float(os.environ.get('HOOK', '2.5'))
FD = '/usr/share/fonts/truetype/dejavu/'
F = lambda n, s: ImageFont.truetype(FD + n, s)
f_title, f_sub, f_mv, f_mvb = F('DejaVuSans-Bold.ttf', 28), F('DejaVuSans.ttf', 19), F('DejaVuSans.ttf', 22), F('DejaVuSans-Bold.ttf', 22)
f_lab, f_head, f_mono, f_coord = F('DejaVuSans-Bold.ttf', 20), F('DejaVuSans-Bold.ttf', 26), F('DejaVuSansMono.ttf', 29), F('DejaVuSans-Bold.ttf', 20)
f_badge, f_big = F('DejaVuSans-Bold.ttf', 30), F('DejaVuSans-Bold.ttf', 34)
LIGHT, DARK = (240, 217, 181), (181, 136, 99)
# own badge design (not chess.com icons)
BADGE = {'brilliant': ((155, 93, 229), '!!', 'MÜKEMMEL · BRILLIANT'), 'great': ((58, 134, 255), '!', 'HARİKA · GREAT'),
         'best': ((82, 183, 136), '★', 'EN İYİ · BEST'), 'good': ((120, 170, 90), '✓', 'İYİ · GOOD'),
         'inaccuracy': ((233, 196, 106), '?!', 'KÜÇÜK HATA · INACCURACY'), 'mistake': ((244, 162, 89), '?', 'HATA · MISTAKE'),
         'blunder': ((230, 57, 70), '??', 'BÜYÜK HATA · BLUNDER')}
PC = {}
for c in 'wb':
    for p in 'KQRBNP':
        png = cairosvg.svg2png(url=os.path.join(HERE, 'pc', f'{c}{p}.svg'), output_width=SQ, output_height=SQ)
        PC[c + p] = Image.open(io.BytesIO(png)).convert('RGBA')

BG = Image.new('RGB', (W, H), (22, 21, 18))
d = ImageDraw.Draw(BG)
d.rounded_rectangle((1440, 60, 1880, 1020), 6, fill=(38, 36, 33))
d.line((1460, 600, 1860, 600), fill=(61, 58, 55), width=1)
d.text((1468, 616), 'ENGLISH', font=f_lab, fill=(255, 255, 255))
d.rounded_rectangle((40, 60, 400, 1020), 6, fill=(38, 36, 33))
d.text((60, 78), G.TITLE, font=f_title, fill=(255, 255, 255))
d.text((60, 118), G.SUB, font=f_sub, fill=(186, 186, 186))
d.rectangle((60, 156, 72, 168), fill=(255, 255, 255)); d.text((82, 150), G.WHITE, font=f_sub, fill=(255, 255, 255))
d.rectangle((60, 186, 72, 198), fill=(10, 10, 10), outline=(150, 150, 150)); d.text((82, 180), G.BLACK, font=f_sub, fill=(255, 255, 255))
d.line((60, 220, 380, 220), fill=(61, 58, 55))
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
ImageDraw.Draw(sh).rectangle((BX - 6, BY - 2, BX + BS + 6, BY + BS + 10), fill=(0, 0, 0, 120))
sh = sh.filter(ImageFilter.GaussianBlur(10)); BG.paste(sh, (0, 0), sh); d = ImageDraw.Draw(BG)
for r in range(8):
    for f in range(8):
        col = LIGHT if (r + f) % 2 == 0 else DARK
        d.rectangle((BX + f * SQ, BY + r * SQ, BX + (f + 1) * SQ - 1, BY + (r + 1) * SQ - 1), fill=col)
        oc = DARK if (r + f) % 2 == 0 else LIGHT
        if r == 7: d.text((BX + (f + 1) * SQ - 16, BY + BS - 24), 'abcdefgh'[f], font=f_coord, fill=oc)
        if f == 0: d.text((BX + 4, BY + r * SQ + 2), str(8 - r), font=f_coord, fill=oc)

def sqxy(s): return BX + chess.square_file(s) * SQ, BY + (7 - chess.square_rank(s)) * SQ
def wrap(t, width=21):
    out, line = [], ''
    for w in t.split(' '):
        if len(line) + len(w) + (1 if line else 0) > width: out.append(line); line = w
        else: line = (line + ' ' + w) if line else w
    if line: out.append(line)
    return out
def draw_text(d, x, y, text, n, cursor):
    shown, k = [], n
    for ln in wrap(text):
        if k <= 0: break
        shown.append(ln[:k]); k -= len(ln) + 1
    for i, ln in enumerate(shown): d.text((x, y + i * 42), ln, font=f_mono, fill=(255, 255, 255))
    if cursor:
        li = max(0, len(shown) - 1); cx = x + d.textlength(shown[li] if shown else '', font=f_mono) + 3
        d.rectangle((cx, y + li * 42 + 4, cx + 15, y + li * 42 + 36), fill=(255, 255, 255))
CHECK = Image.new('RGBA', (SQ, SQ), (0, 0, 0, 0)); _cd = ImageDraw.Draw(CHECK)
for r in range(SQ // 2, 0, -2):
    _cd.ellipse((SQ / 2 - r, SQ / 2 - r, SQ / 2 + r, SQ / 2 + r), fill=(255, 0, 0, int(255 * (1 - r / (SQ / 2)) ** 0.6)))
def arrow(ov, a, b):
    d = ImageDraw.Draw(ov); x1, y1 = sqxy(a); x2, y2 = sqxy(b)
    x1 += SQ / 2; y1 += SQ / 2; x2 += SQ / 2; y2 += SQ / 2
    ang = math.atan2(y2 - y1, x2 - x1); L_ = math.hypot(x2 - x1, y2 - y1) - SQ * 0.28
    ex, ey = x1 + math.cos(ang) * L_, y1 + math.sin(ang) * L_; col = (21, 120, 27, 200)
    d.line((x1, y1, ex - math.cos(ang) * 30, ey - math.sin(ang) * 30), fill=col, width=int(SQ * 0.16)); hw = SQ * 0.27
    d.polygon([(ex, ey), (ex - math.cos(ang) * 48 + math.sin(ang) * hw, ey - math.sin(ang) * 48 - math.cos(ang) * hw),
               (ex - math.cos(ang) * 48 - math.sin(ang) * hw, ey - math.sin(ang) * 48 + math.cos(ang) * hw)], fill=col)
def badge(im, sq_, lab, scale=1.0):
    col, sym, _ = BADGE[lab]; r = int(26 * scale); x, y = sqxy(sq_); cx, cy = x + SQ - 10, y + 10
    o = Image.new('RGBA', (2 * r + 8, 2 * r + 8), (0, 0, 0, 0)); od = ImageDraw.Draw(o)
    od.ellipse((2, 4, 2 * r + 4, 2 * r + 6), fill=(0, 0, 0, 110)); od.ellipse((2, 2, 2 * r + 2, 2 * r + 2), fill=col + (255,), outline=(255, 255, 255, 255), width=3)
    f = F('DejaVuSans-Bold.ttf', int(26 * scale)); tw = od.textlength(sym, font=f); od.text((r + 2 - tw / 2, r + 2 - 16 * scale), sym, font=f, fill=(255, 255, 255))
    im.paste(o, (cx - r - 2, cy - r - 2), o)

# ---- timeline
MV = G.MOVES.split(); VOICE_DIR = os.environ.get('VOICE_DIR')
steps, sounds = [], []; t = HOOK; b = chess.Board(); sans = []; ci = 0
for pi, san in enumerate(MV):
    mv = b.parse_san(san)
    if pi in G.COM:
        tr, en = G.COM[pi]; dur = (len(tr) + len(en)) / CPS + 1.2
        if VOICE_DIR:
            vp = os.path.join(VOICE_DIR, f'line_{ci:02d}.wav')
            if os.path.exists(vp):
                import soundfile as _sf
                dur = max(dur, _sf.info(vp).duration + 0.7); sounds.append((t + 0.15, 'V:' + vp))
        ci += 1
        steps.append(('type', t, dur, tr, en, mv, b.copy(), pi)); t += dur
    cap = b.is_capture(mv); before = b.copy(); b.push(mv)
    snd = 'Victory' if b.is_checkmate() else 'Check' if b.is_check() else 'Capture' if cap else 'Move'
    sounds.append((t + ANIM, snd))
    steps.append(('move', t, MOVE_T, before, mv, b.copy(), pi)); t += MOVE_T + (0.8 if pi in G.LABELS else 0)
FINAL = b; t += 4.0; TOTAL = t
for _i, _s in enumerate(MV):
    pass
_b = chess.Board(); SAN = []
for s in MV: SAN.append(s); _b.push_san(s)
HOOK_TEXT = os.environ.get('HOOK_TEXT', '13 yaşında, 29 hamlede MAT!')
HOOK_IMG = None
if os.environ.get('HOOK_IMG'):
    HOOK_IMG = Image.open(os.environ['HOOK_IMG']).convert('RGBA'); HOOK_IMG.thumbnail((400, 520))
if HOOK > 0: sounds.insert(0, (0.3, 'Victory'))

def movelist(d, upto, cur_label):
    rows = (upto + 1 + 1) // 2; first = max(0, rows - 18)
    for ri in range(first, rows):
        y = 236 + (ri - first) * 42
        d.text((60, y + 8), f'{ri+1}.', font=f_mv, fill=(130, 130, 130))
        for side in (0, 1):
            p = ri * 2 + side
            if p > upto: break
            x = 116 + side * 136; cur = p == upto
            if cur: d.rectangle((x - 8, y + 2, x + 124, y + 38), fill=(54, 146, 231))
            txt = SAN[p]; lab = G.LABELS.get(p)
            d.text((x, y + 8), txt, font=f_mvb if cur else f_mv, fill=(255, 255, 255))
            if lab:
                col, sym, _ = BADGE[lab]; tw = d.textlength(txt, font=f_mvb if cur else f_mv)
                d.text((x + tw + 4, y + 8), sym, font=f_mvb, fill=(255, 255, 255) if cur else col)

def draw_board(im, board, last=None, anim=None, lab=None):
    if last:
        hl = Image.new('RGBA', (SQ, SQ), (155, 199, 0, 105))
        for s_ in (last.from_square, last.to_square): im.paste(hl, sqxy(s_), hl)
        if lab:
            col = BADGE[lab][0]; tint = Image.new('RGBA', (SQ, SQ), col + (90,)); im.paste(tint, sqxy(last.to_square), tint)
    if board.is_check() and not anim: im.paste(CHECK, sqxy(board.king(board.turn)), CHECK)
    moving = set(); rk = None
    if anim:
        mv, p = anim; moving.add(mv.from_square)
        if board.is_castling(mv):
            rk = {chess.G1: (chess.H1, chess.F1), chess.C1: (chess.A1, chess.D1), chess.G8: (chess.H8, chess.F8), chess.C8: (chess.A8, chess.D8)}[mv.to_square]; moving.add(rk[0])
    for s_, pc in board.piece_map().items():
        if s_ in moving or (anim and s_ == anim[0].to_square): continue
        k = ('w' if pc.color else 'b') + pc.symbol().upper(); im.paste(PC[k], sqxy(s_), PC[k])
    if anim:
        mv, p = anim; e = 1 - (1 - p) ** 3
        def slide(a, b_, k):
            x1, y1 = sqxy(a); x2, y2 = sqxy(b_); im.paste(PC[k], (int(x1 + (x2 - x1) * e), int(y1 + (y2 - y1) * e)), PC[k])
        pc = board.piece_at(mv.from_square); slide(mv.from_square, mv.to_square, ('w' if pc.color else 'b') + pc.symbol().upper())
        if rk: r = board.piece_at(rk[0]); slide(rk[0], rk[1], ('w' if r.color else 'b') + 'R')
    if last and lab and not anim: badge(im, last.to_square, lab)

def hook_frame(tt):
    im = BG.copy(); d = ImageDraw.Draw(im); movelist(d, len(MV) - 1, None)
    draw_board(im, FINAL, FINAL.peek())
    if HOOK_IMG is not None: im.paste(HOOK_IMG, (1460 + (400 - HOOK_IMG.width) // 2, 80 + (520 - HOOK_IMG.height) // 2), HOOK_IMG)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov); sc = min(1.0, 0.7 + tt * 1.5)
    f = F('DejaVuSans-Bold.ttf', int(76 * sc)); tw = od.textlength(HOOK_TEXT, font=f); cx, cy = BX + BS / 2, BY + BS / 2
    od.rounded_rectangle((cx - tw / 2 - 40, cy - 66 * sc, cx + tw / 2 + 40, cy + 66 * sc), 18, fill=(0, 0, 0, 205))
    od.text((cx - tw / 2, cy - 48 * sc), HOOK_TEXT, font=f, fill=(255, 255, 255)); im.paste(ov, (0, 0), ov); return im

def frame(tt):
    if tt < HOOK: return hook_frame(tt)
    im = BG.copy(); d = ImageDraw.Draw(im)
    board = chess.Board(); last = None; anim = None; arr = None; tr = en = ''; ntr = nen = 0; typing = False; upto = -1; lab = None; head = ''
    for st in steps:
        if st[1] > tt: break
        if st[0] == 'type':
            _, t0, dur, tr, en, mv, bb, pi = st; board = bb; k = int((tt - t0) * CPS)
            ntr = min(len(tr), k); nen = max(0, min(len(en), k - len(tr))); typing = tt < t0 + dur; arr = mv if typing else None
            head = f"{pi//2+1}{'.' if pi % 2 == 0 else '...'} {SAN[pi]}"; hl_lab = G.LABELS.get(pi)
        else:
            _, t0, dur, before, mv, after, pi = st; arr = None; upto = pi
            if tt < t0 + ANIM: board = before; anim = (mv, (tt - t0) / ANIM); last = None; lab = None
            else: board = after; anim = None; last = mv; lab = G.LABELS.get(pi)
            if ntr: ntr, nen = len(tr), len(en)
    if upto >= 0: movelist(d, upto, lab)
    draw_board(im, board, last, anim, lab)
    if arr is not None:
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); arrow(ov, arr.from_square, arr.to_square); im.paste(ov, (0, 0), ov)
    d = ImageDraw.Draw(im)
    if head: d.text((1468, 76), head, font=f_head, fill=(255, 255, 255))
    labk = None
    for st in steps:
        if st[1] > tt: break
        if st[0] == 'type': labk = G.LABELS.get(st[7])
    if head and labk:
        col, sym, word = BADGE[labk]; d.rounded_rectangle((1466, 112, 1466 + 22 + d.textlength(word, font=f_lab), 144), 6, fill=col)
        d.text((1477, 117), word, font=f_lab, fill=(255, 255, 255)); ty = 160
    else: ty = 120
    d.text((1468, ty), 'TÜRKÇE', font=f_lab, fill=(255, 255, 255))
    blink = (tt * 2) % 2 < 1.3
    draw_text(d, 1468, ty + 40, tr, ntr, typing and nen == 0 and blink)
    draw_text(d, 1468, 656, en, nen, typing and nen > 0 and blink)
    return im

if __name__ == '__main__':
    if sys.argv[1] == 'stills':
        for x in sys.argv[2:]: frame(float(x)).save(f'g_{x}.png')
    elif sys.argv[1] == 'sounds':
        json.dump({'total': TOTAL, 's': sounds}, open('sounds_game.json', 'w'))
    else:
        p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', sys.argv[2]], stdin=subprocess.PIPE)
        n = int(TOTAL * FPS)
        for i in range(n):
            p.stdin.write(frame(i / FPS).tobytes())
            if i % 900 == 0: print(i, n, file=sys.stderr, flush=True)
        p.stdin.close(); p.wait()
    print('total', TOTAL, file=sys.stderr)
