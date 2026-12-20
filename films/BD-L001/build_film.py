#!/usr/bin/env python3
"""BD-L001: dựng timeline từ thời lượng giọng thật (dur.json), xuất 3 film.json phân đoạn + storyboard.

    python films/BD-L001/build_film.py <thư mục giọng có dur.json>

Đoạn A (abyss_plain, tối) mở đầu; đoạn B (twilight_zone, BC004) chương 1–1b; đoạn C (abyss_plain, BC005) chương 2–8.
Tài sản dùng nguyên định nghĩa Asset Bible (cast kind "asset", filmScale 10). Hai sơ đồ DH002, DH005 phủ lên ở khâu dựng cuối.
"""
import json, math, random, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'engine/cine3d/ocean/BD-L001'
A = lambda i: json.loads((ROOT / f'engine/assets/{i}.json').read_text(encoding='utf-8'))

FPS, GAP, CARD = 30, 1.8, 4.5
BREATH = {"c0": 5.0, "c1b": 4.0, "c4": 6.0, "c6": 5.0, "c7": 3.0}   # khoảng thở không lời sau các chương này
INTRO, OUTRO = 4.0, 9.0
SEG_OF = {'c0': 'A', 'c1': 'B', 'c1b': 'B'}               # còn lại: C

L = json.loads((HERE / 'lines.json').read_text(encoding='utf-8'))
dur = json.loads((Path(sys.argv[1]) / 'dur.json').read_text())

# ---------------------------------------------------------------- timeline toàn phim
t, lines, chapters, segs = INTRO, [], [], {}
segs['A'] = [0.0, None]
order = list(L['chapters'])
for ci, ch in enumerate(order):
    seg = SEG_OF.get(ch, 'C')
    if seg not in segs:
        segs[[k for k in segs][-1]][1] = t
        segs[seg] = [t, None]
    c0 = t
    t += CARD if ch != 'c0' else 0.0
    for i, ln in enumerate(L['lines']):
        if ln['ch'] != ch: continue
        d = float(dur['l%02d' % i])
        lines.append({'id': 'l%02d' % i, 'ch': ch, 't': round(t, 3), 'dur': round(d, 3), 'sub': ln['sub'], 'seg': seg})
        t += d + GAP
    t += BREATH.get(ch, 0.0)
    chapters.append({'ch': ch, 'title': L['chapters'][ch], 't0': round(c0, 3), 't1': round(t, 3), 'seg': seg, 'n': ci})
t += OUTRO
segs['C'][1] = t
TOTAL = round(t, 3)

def chap(ch): return next(c for c in chapters if c['ch'] == ch)
def line_t(text_start):
    return next(x['t'] for x in lines if x['sub'].startswith(text_start))

# ---------------------------------------------------------------- dựng film.json từng đoạn
def drift(x, y, z, t0, t1, amp=.12, step=6.0, seed=1):
    r = random.Random(seed); pts, tt = [], t0
    while tt < t1 + step:
        pts.append([round(tt, 2), round(x + amp * (r.random() - .5), 3), round(y + amp * .6 * (r.random() - .5), 3), round(z + amp * (r.random() - .5), 3)])
        tt += step
    return pts

def floc_field(cast, blk, n, T, box, seed, scale=(.5, 1.3)):
    r = random.Random(seed); (x0, x1), (y0, y1), (z0, z1) = box
    for k in range(n):
        x, y, z = r.uniform(x0, x1), r.uniform(y0, y1), r.uniform(z0, z1)
        cast[f'fl{k}'] = {'kind': 'asset', 'def': A('SV067'), 'scale': round(r.uniform(*scale), 2)}
        sink = r.uniform(.006, .02) * T                      # tuyết biển chìm chậm, trôi ngang nhẹ
        blk[f'fl{k}'] = {'ease': 'linear', 'path': [[0, round(x, 2), round(y, 2), round(z, 2)], [round(T, 2), round(x + r.uniform(-.3, .3), 2), round(y - sink, 2), round(z + r.uniform(-.3, .3), 2)]]}

def base(seg, set_, opts, T, env, exposure):
    return {'id': f'BD-L001-{seg}', 'title': 'Vì sao cá cần câu phát sáng giữa bóng tối biển sâu?', 'set': set_, 'dur': round(T, 3),
            'look': 'photoreal', 'fps': FPS, 'env': env, 'exposure': exposure, 'light': {'fill': .05} if set_ == 'abyss_plain' else {},
            'setOptions': opts, 'cast': {}, 'blocking': {}, 'shots': [], 'lines': [], 'sfx': [], 'titles': []}

def card(F, off, c, sub=None):
    F['titles'].append({'t0': round(c['t0'] - off + .3, 3), 't1': round(c['t0'] - off + CARD - .2, 3), 'text': c['title'],
                        'sub': sub or f'Phần {c["n"]} · Minh họa CGI', 'pos': 'lower'})

ABYSS = {'seed': 9105, 'waterFX': 'basic', 'abyssSediment': True, 'lamp': .25}
TWI = {'seed': 9104, 'waterFX': 'basic', 'midwaterColumn': True}
AC = (0.0, 1.9, 0.0)            # tâm thân cá cái (quay mặt về +z); gốc mô hình y=1.55, cao 0,7
LURE = (0.03, 2.15, 0.49)       # bầu đèn: tính từ PointLight của SV001 trong rig (không đoán)
MOUTH = (0.0, 1.8, 0.62)
P = lambda o, dx=0, dy=0, dz=0: [round(o[0] + dx, 3), round(o[1] + dy, 3), round(o[2] + dz, 3)]

def angler(F, T, face=0, esca=1.6):
    d = dict(A('SV001')); d['esca_light'] = esca
    F['cast']['ang'] = {'kind': 'asset', 'def': d}
    F['blocking']['ang'] = {'path': drift(AC[0], AC[1] - .35, AC[2], 0, T, amp=.06, seed=11), 'face': [[0, face]]}

# --- Đoạn A: bóng tối, một đốm sáng, lộ dần con cá
a0, a1 = segs['A']; TA = a1 - a0
FA = base('A', 'abyss_plain', {**ABYSS, 'lamp': .06}, TA, .02, .8)
angler(FA, TA, face=-12, esca=1.9)
floc_field(FA['cast'], FA['blocking'], 10, TA, ((-3, 3), (1.2, 3.6), (-2, 4)), 21)
FA['shots'] = [
    {'t0': 0, 't1': round(TA * .55, 3), 'from': P(LURE, .6, .2, 8.5), 'to': P(LURE, .4, .15, 5.0), 'aim': list(LURE), 'fov': 30},
    {'t0': round(TA * .55, 3), 't1': round(TA, 3), 'from': P(AC, 1.6, .35, 3.4), 'to': P(AC, 1.0, .25, 2.2), 'aim': P(AC, 0, .1, .2), 'fov': [40, 36]},
]
FA['titles'].append({'t0': .5, 't1': 3.8, 'text': 'Vì sao cá cần câu phát sáng?', 'sub': 'Bí Ẩn Đại Dương · Minh họa CGI', 'pos': 'lower'})

# --- Đoạn B: tầng chạng vạng, đàn cá đèn lồng, tuyết biển
b0, b1 = segs['B']; TB = b1 - b0
FB = base('B', 'twilight_zone', TWI, TB, .25, .95)
r = random.Random(5)
for k in range(10):
    x, y, z = r.uniform(-4, 2), r.uniform(1.0, 4.0), r.uniform(-4, 1)
    FB['cast'][f'lf{k}'] = {'kind': 'asset', 'def': A('SV019')}
    sp = r.uniform(.05, .09) * TB
    FB['blocking'][f'lf{k}'] = {'ease': 'linear', 'path': [[0, round(x, 2), round(y, 2), round(z, 2)], [round(TB, 2), round(x + sp, 2), round(y + r.uniform(-.4, .4), 2), round(z + r.uniform(-.8, .8), 2)]]}
floc_field(FB['cast'], FB['blocking'], 18, TB, ((-4, 4), (0.8, 5.0), (-3, 4)), 31)
c1, c1b = chap('c1'), chap('c1b')
u1, u2 = c1['t0'] - b0, c1b['t0'] - b0
FB['shots'] = [
    {'t0': 0, 't1': round(u1 + (u2 - u1) * .5, 3), 'from': [0, 7.5, 8], 'to': [0, 3.2, 5.5], 'aim': [0, 2.4, -2], 'fov': 46},   # chìm dần
    {'t0': round(u1 + (u2 - u1) * .5, 3), 't1': round(u2, 3), 'center': [0, 2.4, -1.5], 'r': 6, 'h': .4, 'a0': -25, 'a1': 15, 'fov': 44},
    {'t0': round(u2, 3), 't1': round(u2 + (TB - u2) * .55, 3), 'from': [-1.5, 2.6, 4.2], 'to': [.5, 2.5, 3.0], 'aim': [1.0, 2.4, -1.5], 'fov': 38},
    {'t0': round(u2 + (TB - u2) * .55, 3), 't1': round(TB, 3), 'center': [0, 2.4, -1.5], 'r': 4.2, 'h': -.2, 'a0': 40, 'a1': 75, 'fov': 40},
]
card(FB, b0, c1); card(FB, b0, c1b)

# --- Đoạn C: cá quỷ đen trên đồng bằng biển thẳm
c0_, c1_ = segs['C']; TC = c1_ - c0_
FC = base('C', 'abyss_plain', ABYSS, TC, .08, .85)
angler(FC, TC, face=0)
floc_field(FC['cast'], FC['blocking'], 14, TC, ((-3, 3), (1.0, 3.8), (-2.5, 3.5)), 41)
for c in chapters:
    if c['seg'] == 'C': card(FC, c0_, c)
L_ = lambda ch: (chap(ch)['t0'] - c0_, chap(ch)['t1'] - c0_)

# cá đèn lồng bơi ngang xa trong chương 5 (đốm sáng thu hút con mồi)
s5, e5 = L_('c5')
for k in range(4):
    FC['cast'][f'lf{k}'] = {'kind': 'asset', 'def': A('SV019')}
    y, z = 2.0 + .35 * k, -2.5 - .6 * k
    FC['blocking'][f'lf{k}'] = {'ease': 'linear', 'hide': [[0, s5 - .1], [e5 + .1, TC + 1]],
                                'path': [[round(s5, 2), -6 - k, y, z], [round(e5, 2), 4.5 - k, y + .2, z + .6]]}
# con mồi tiến lại gần bầu đèn rồi bị đớp (chương 6)
s6, e6 = L_('c6'); tb = line_t('Khi một con mồi') - c0_; bite = tb + 2.0
FC['cast']['prey'] = {'kind': 'asset', 'def': A('SV019')}
FC['blocking']['prey'] = {'hide': [[0, s6 - .1], [bite + .25, TC + 1]],
                          'path': [[round(s6, 2), 3.0, 2.3, 2.4], [round(tb, 2), .35, 2.2, 1.05], [round(bite, 2), .05, 1.86, .82]]}
FC['blocking']['ang']['acts'] = [[round(bite - .35, 2), round(bite + 1.1, 2), 'attack']]
# con đực tí hon tìm đến, bám tạm thời rồi rời đi (chương 7)
s7, e7 = L_('c7'); ta = line_t('Ở cá quỷ đen, con đực') - c0_
FC['cast']['male'] = {'kind': 'asset', 'def': A('SV020'), 'scale': 1.6}   # phóng to nhẹ để nhìn rõ; lời dẫn nói rõ "vài cm"
FC['blocking']['male'] = {'hide': [[0, s7 - .1], [e7 + .1, TC + 1]], 'ease': 'smooth',
                          'path': [[round(s7, 2), -3.2, 2.1, 1.8], [round(ta, 2), -.42, 1.66, .15], [round(ta + 6, 2), -.36, 1.62, .05],
                                   [round(e7, 2), -3.6, 2.6, -1.2]]}

shots = []
def S(a, b, **kw): shots.append({'t0': round(a, 3), 't1': round(b, 3), **kw})
def split(ch, specs):
    a, b = L_(ch); n = len(specs)
    for i, sp in enumerate(specs): S(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, **sp)
split('c2', [dict(oceanCamera='reveal_from_dark', **{'from': P(AC, 5, 1.2, 7), 'to': P(AC, 2.4, .4, 3.0)}, aim=list(AC), fov=[40, 34]),
             dict(center=list(AC), r=2.4, h=.1, a0=60, a1=95, fov=36),
             dict(**{'from': P(MOUTH, .3, .15, 1.6), 'to': P(MOUTH, .2, .1, 1.0)}, aim=P(MOUTH, 0, .05, 0), fov=34),
             dict(center=list(AC), r=4.0, h=.5, a0=-40, a1=-10, fov=40)])
split('c3', [dict(**{'from': P(LURE, 1.3, .25, 1.2), 'to': P(LURE, .85, .15, .75)}, aim=list(LURE), fov=34),
             dict(center=P(AC, 0, .15, .2), r=1.6, h=.15, a0=75, a1=110, fov=36),
             dict(**{'from': P(LURE, -.9, .3, .9), 'to': P(LURE, -.55, .2, .6)}, aim=P(LURE, 0, -.05, -.15), fov=32)])
split('c4', [dict(center=list(LURE), r=.8, h=.05, a0=20, a1=70, fov=32),
             dict(**{'from': P(LURE, .15, .05, 1.1), 'to': P(LURE, .1, .02, .6)}, aim=list(LURE), fov=30),
             dict(center=list(AC), r=2.8, h=.35, a0=-20, a1=25, fov=38),
             dict(center=list(LURE), r=1.0, h=.2, a0=150, a1=200, fov=34)])
split('c5', [dict(**{'from': P(AC, 2.2, .4, 5.3), 'to': P(AC, 1.6, .4, 4.1)}, aim=P(AC, 0, .3, -1.5), fov=42),
             dict(center=list(AC), r=3.4, h=.3, a0=30, a1=-10, fov=40)])
S(*L_('c6')[:1], tb - .3, center=list(AC), r=3.2, h=.3, a0=55, a1=35, fov=40)
S(tb - .3, L_('c6')[1], **{'from': P(MOUTH, 1.7, .3, 1.5), 'to': P(MOUTH, 1.4, .25, 1.25)}, aim=P(MOUTH, .1, .15, .1), fov=36)
split('c7', [dict(**{'from': P(AC, -2.6, .3, 3.3), 'to': P(AC, -1.9, .2, 2.5)}, aim=P(AC, -.5, -.1, .3), fov=38),
             dict(center=P(AC, -.35, -.2, .1), r=1.5, h=.1, a0=-80, a1=-45, fov=36),
             dict(center=list(AC), r=3.0, h=.5, a0=-60, a1=-20, fov=40)])
a8, b8 = L_('c8')
S(a8, a8 + (b8 - a8) * .5, center=list(AC), r=2.5, h=.3, a0=0, a1=35, fov=38)
S(a8 + (b8 - a8) * .5, TC, **{'from': P(LURE, .5, .2, 2.6), 'to': P(LURE, .8, .7, 9.5)}, aim=list(LURE), fov=[36, 30])   # lùi xa, chỉ còn đốm sáng
FC['shots'] = shots

OUT.mkdir(parents=True, exist_ok=True)
for seg, F in (('A', FA), ('B', FB), ('C', FC)):
    (OUT / seg).mkdir(exist_ok=True)
    (OUT / seg / 'film.json').write_text(json.dumps(F, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

DIAG = [{'id': 'DH002', 't0': round(line_t('Từ khoảng 200') - .3, 2), 't1': round(line_t('Thứ thức ăn phổ biến') - .4, 2)},
        {'id': 'DH005', 't0': round(line_t('Đó là một chiếc cần câu') - .3, 2), 't1': round(line_t('Hình dạng của bầu đèn') - .4, 2)}]
TL = {'id': 'BD-L001', 'fps': FPS, 'total': TOTAL, 'segments': {k: {'t0': round(v[0], 3), 't1': round(v[1], 3)} for k, v in segs.items()},
      'chapters': chapters, 'lines': lines, 'diagrams': DIAG}
(HERE / 'timeline.json').write_text(json.dumps(TL, ensure_ascii=False, indent=1), encoding='utf-8')

# storyboard có mã thời gian (toàn phim)
SB = {'id': 'BD-L001', 'total_s': TOTAL, 'fps': FPS, 'resolution': '1920x1080', 'label': 'Minh họa CGI', 'shots': []}
for seg, F in (('A', FA), ('B', FB), ('C', FC)):
    off = segs[seg][0]
    for s in F['shots']:
        SB['shots'].append({'t0': round(s['t0'] + off, 2), 't1': round(s['t1'] + off, 2), 'segment': seg, 'set': F['set'],
                            'camera': s.get('oceanCamera') or ('orbit' if 'center' in s else 'move'),
                            'subjects': sorted({k.rstrip('0123456789') for k in F['cast']} & {'ang', 'lf', 'prey', 'male'})})
for d in DIAG: SB['shots'].append({'t0': d['t0'], 't1': d['t1'], 'segment': 'overlay', 'camera': 'graphic', 'subjects': [d['id']]})
SB['shots'].sort(key=lambda s: s['t0'])
(ROOT / 'storyboards').mkdir(exist_ok=True)
(ROOT / 'storyboards/BD-L001.json').write_text(json.dumps(SB, ensure_ascii=False, indent=1), encoding='utf-8')
print(json.dumps({'total_s': TOTAL, 'min': round(TOTAL / 60, 2), 'segments': TL['segments'], 'frames': {k: round((v[1] - v[0]) * FPS) for k, v in segs.items()}, 'diagrams': DIAG}))
