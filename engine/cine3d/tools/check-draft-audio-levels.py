#!/usr/bin/env python3
"""Measure standalone WAV cues; not evidence of listening quality or a final mix."""
import argparse, json, re, subprocess, wave
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('draft_wav',type=Path)
p.add_argument('--out',type=Path,required=True)
args=p.parse_args()
rows=[]
for f in sorted(args.draft_wav.glob('AT00[1-5]-*.wav')):
    with wave.open(str(f),'rb') as w:
        sr=w.getframerate()
        duration=round(w.getnframes()/sr,3)
        assert sr==48000 and duration>0
    r=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',str(f),'-af','loudnorm=print_format=json','-f','null','-'],text=True,capture_output=True,check=True)
    m=json.loads(re.findall(r'\{\s*"input_i".*?\}',r.stderr,re.S)[-1])
    level=float(m['input_i']); peak=float(m['input_tp'])
    assert -80<level<0 and -80<peak<0
    rows.append(dict(clip=f.name,seconds=duration,sampleRate=sr,LUFS=level,truePeak_dBTP=peak))
assert len(rows)==12 and len({x['clip'].split('-')[0] for x in rows})==5
args.out.write_text(json.dumps({'measurements':rows,'listening':'PENDING','scene_mix':'PENDING','scope':'Raw independent samples; no movie or mix to grade.'},indent=2)+'\n')
print('12 WAV / 5 asset IDs: 48 kHz, finite loudness, true peaks below full scale; listening and scene mix PENDING.')
