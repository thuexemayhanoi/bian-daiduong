#!/usr/bin/env python3
"""BD-L001 hậu kỳ: tiếng (giọng + nền + nhạc pad tự tổng hợp, ducking), SRT, phủ sơ đồ, nhãn, ghép bản giao −14 LUFS.

    python films/BD-L001/post.py <thư mục giọng> <thư mục có A.mp4 B.mp4 C.mp4> <thư mục ra> [DH002.png DH005.png]

Âm thanh nền dùng engine/cine3d/tools/ocean_audio.py (tổng hợp, không phải ghi âm thủy âm). Nhạc pad là hợp âm tổng hợp tại chỗ.
Bản cuối được đo lại trên file MP4 (ffmpeg ebur128): −14 LUFS ±0,5, đỉnh thật ≤ −1,5 dBTP; sai thì chỉnh gain và ghép lại.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'engine/cine3d/tools'))
from ocean_audio import cue  # noqa: E402

VO, SEGS, OUT = map(Path, sys.argv[1:4]); OUT.mkdir(parents=True, exist_ok=True)
DIAG_PNG = dict(zip(['DH002', 'DH005'], sys.argv[4:6]))
T = json.loads((Path(__file__).parent / 'timeline.json').read_text(encoding='utf-8'))
SR, N = 48000, int(round(T['total'] * 48000))
FONT = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'

def place(buf, y, t, g=1.0):
    i = int(round(t * SR)); j = min(len(buf), i + len(y))
    if j > i: buf[i:j] += g * y[:j - i]

def load(p):
    y, sr = sf.read(p, dtype='float32', always_2d=False)
    if y.ndim > 1: y = y.mean(1)
    if sr != SR: y = resample_poly(y, SR, sr).astype(np.float32)
    return y

def fade(y, a=.5, b=.5):
    n1, n2 = int(a * SR), int(b * SR); y = y.copy()
    if n1: y[:n1] *= np.linspace(0, 1, n1)
    if n2: y[-n2:] *= np.linspace(1, 0, n2)
    return y

# ---------------------------------------------------------------- giọng
voice = np.zeros(N, np.float32)
for l in T['lines']: place(voice, load(VO / f"{l['id']}.wav"), l['t'])
pk = np.abs(voice).max(); voice *= .5 / max(pk, 1e-6)

# ---------------------------------------------------------------- nền theo đoạn (tổng hợp)
amb = np.zeros(N, np.float32)
segcues = {'A': [('underwater_rumble', .55), ('suspense_drone', .22)], 'B': [('underwater_rumble', .45), ('bubble_drift', .18)],
           'C': [('underwater_rumble', .5), ('suspense_drone', .16)]}
for s, (k, v) in zip('ABC', T['segments'].items()):
    d = v['t1'] - v['t0'] + 1.5
    for name, g in segcues[k]:
        y = cue(name, d, SR).astype(np.float32); y /= max(np.abs(y).max(), 1e-6)
        place(amb, fade(y, 1.5, 1.5), max(0, v['t0'] - .75), g * .08)
bite = next(l['t'] for l in T['lines'] if l['sub'].startswith('Khi một con mồi')) + 2.0
for t, name, g in [(bite - .2, 'reveal_sting', .09)] + [(c['t0'] + .2, 'sonar_ping', .025) for c in T['chapters'][1:]]:
    y = cue(name, 3.0, SR).astype(np.float32); y /= max(np.abs(y).max(), 1e-6); place(amb, fade(y, .02, 1.0), t, g)

# ---------------------------------------------------------------- nhạc pad tự tổng hợp (Am – F – C – G, chậm), duck dưới giọng
t = np.arange(N, dtype=np.float32) / SR
chords = [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [130.81, 196.0, 261.63], [196.0, 246.94, 293.66]]
pad = np.zeros(N, np.float32); L8 = 12.0
for k, ch in enumerate(chords * int(T['total'] // (L8 * 4) + 2)):
    a = int(k * L8 * SR); b = min(N, int((k + 1) * L8 * SR + 3 * SR))
    if a >= N: break
    tt = t[a:b] - t[a]; env = np.minimum(1, tt / 3.0) * np.minimum(1, (tt[-1] - tt) / 3.0 + 1e-3)
    for f in ch:
        pad[a:b] += env * (np.sin(2 * np.pi * f * tt) * .5 + np.sin(2 * np.pi * f * 1.003 * tt + 1) * .35 + np.sin(2 * np.pi * f / 2 * tt) * .25)
pad = sosfilt(butter(2, 1400, 'low', fs=SR, output='sos'), pad).astype(np.float32)
pad *= 0.6 + 0.4 * np.sin(2 * np.pi * t / 23.0) ** 2; pad /= max(np.abs(pad).max(), 1e-6)
envv = np.convolve(np.abs(voice), np.ones(int(.25 * SR)) / int(.25 * SR), 'same')
duck = np.where(envv > .01, 10 ** (-9 / 20), 1.0).astype(np.float32)
duck = np.convolve(duck, np.ones(int(.4 * SR)) / int(.4 * SR), 'same').astype(np.float32)
mix = voice + amb + pad * .055 * duck
mix[: int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))
sf.write(OUT / 'mix_raw.wav', np.clip(mix, -1, 1), SR, subtype='PCM_24')

# ---------------------------------------------------------------- SRT
def fmt(s):
    ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); sec, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{sec:02d},{ms:03d}'
def wrap(s, w=42):
    words, lines, cur = s.split(), [], ''
    for x in words:
        if len(cur) + len(x) + 1 > w and cur: lines.append(cur); cur = x
        else: cur = (cur + ' ' + x).strip()
    lines.append(cur); return lines
cues = []
for l in T['lines']:
    s = l['sub']; parts = [s]
    if len(s) > 84:                                     # tách câu dài tại dấu câu gần giữa
        cut = [m.end() for m in re.finditer(r'[,.:;?!] ', s)]
        if cut: c = min(cut, key=lambda x: abs(x - len(s) / 2)); parts = [s[:c].strip(), s[c:].strip()]
    t0, tot = l['t'], sum(len(p) for p in parts)
    for p in parts:
        d = l['dur'] * len(p) / tot; cues.append((t0, t0 + d, '\n'.join(wrap(p)))); t0 += d
srt = '\n'.join(f'{i}\n{fmt(a)} --> {fmt(b + .15)}\n{x}\n' for i, (a, b, x) in enumerate(cues, 1))
(OUT / 'BD-L001.vi.srt').write_text(srt, encoding='utf-8')

# ---------------------------------------------------------------- hình: nối 3 đoạn, phủ sơ đồ + nhãn, mã hóa một lần
lst = OUT / 'segs.txt'; lst.write_text(''.join(f"file '{(SEGS / f'{s}.mp4').resolve()}'\n" for s in 'ABC'))
inputs, filt, last = ['-f', 'concat', '-safe', '0', '-i', str(lst)], [], '0:v'
for k, d in enumerate(T['diagrams']):
    png = DIAG_PNG.get(d['id'])
    if not png: continue
    inputs += ['-loop', '1', '-t', f"{d['t1'] - d['t0'] + 1:.2f}", '-i', png]
    a, b = d['t0'], d['t1']
    filt.append(f"[{k + 1}:v]scale=1600:-2,format=rgba,fade=in:st=0:d=0.6:alpha=1,fade=out:st={b - a - .6:.2f}:d=0.6:alpha=1,setpts=PTS+{a:.2f}/TB[g{k}]")
    filt.append(f"[{last}][g{k}]overlay=(W-w)/2:(H-h)/2:enable='between(t,{a:.2f},{b:.2f})'[v{k}]"); last = f'v{k}'
lab = "CGI minh họa · Giọng đọc AI"
filt.append(f"[{last}]drawtext=fontfile={FONT}:text='{lab}':fontsize=22:fontcolor=white@0.55:x=w-tw-36:y=30,"
            f"fade=in:st=0:d=1.2,fade=out:st={T['total'] - 1.5:.2f}:d=1.5[vo]")
inputs += ['-i', str(OUT / 'mix_raw.wav')]
ai = len([d for d in T['diagrams'] if DIAG_PNG.get(d['id'])]) + 1

def measure(f):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1]); return I, tp

final = OUT / 'BD-L001_final.mp4'; gain = None
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(OUT / 'mix_raw.wav'), '-af', 'loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
gain = -14 - float(json.loads(r[r.rindex('{'):r.rindex('}') + 1])['input_i'])
video_done = False
for it in range(4):
    af = f"[{ai}:a]volume={gain:.2f}dB,alimiter=limit=0.70:attack=3:release=60:level=false,lowpass=f=16000,aresample=48000[ao]"
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(filt + [af]), '-map', '[vo]', '-map', '[ao]',
           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', str(T['fps']), '-movflags', '+faststart',
           '-c:a', 'aac', '-b:a', '256k', '-t', f"{T['total']:.3f}", str(final)]
    if video_done:   # chỉ chỉnh tiếng: giữ hình đã mã hóa
        tmp = OUT / 'tmp.mp4'; final.rename(tmp)
        cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(tmp), '-i', str(OUT / 'mix_raw.wav'), '-filter_complex', af.replace(f'[{ai}:a]', '[1:a]'),
               '-map', '0:v', '-map', '[ao]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(final)]
    subprocess.run(cmd, check=True); video_done = True
    if (OUT / 'tmp.mp4').exists(): (OUT / 'tmp.mp4').unlink()
    I, tp = measure(final); print(f'pass {it}: gain {gain:.2f} dB → {I} LUFS, {tp} dBTP', flush=True)
    if abs(I + 14) <= .5 and tp <= -1.5: break
    gain += -14 - I
    if tp > -1.5: gain -= .3
json.dump({'lufs': I, 'true_peak_dbtp': tp, 'gain_db': round(gain, 2), 'cues': len(cues)}, open(OUT / 'audio_qa.json', 'w'))
print(json.dumps({'final': str(final), 'lufs': I, 'tp': tp, 'srt_cues': len(cues)}))
