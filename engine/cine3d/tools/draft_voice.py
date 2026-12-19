#!/usr/bin/env python3
"""Render the licensed built-in Thiện Minh preset; no voice cloning or fallback speaker."""
import argparse, json, os
from pathlib import Path
import numpy as np
import soundfile as sf

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--model',type=Path,required=True)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--def',dest='definition',type=Path,required=True)
    p.add_argument('--allow-download-cache',action='store_true',help='Populate the public model cache before offline runs.')
    a=p.parse_args()
    if not a.allow_download_cache: os.environ.setdefault('HF_HUB_OFFLINE','1')
    from vieneu import Vieneu
    d=json.loads(a.definition.read_text())
    if d['voice']!='Thiện Minh' or d['engine']!='VieNeu-TTS v3 Turbo':
        raise ValueError('Draft voice requires the exact Turbo model and Thiện Minh preset')
    m=Vieneu(mode='v3turbo',backbone_repo=str(a.model),onnx_dir=str(a.model/'onnx_update'),device='cpu',backend='onnx',threads=2)
    voice=m.get_preset_voice('Thiện Minh')
    y=np.asarray(m.infer(d['sample_text'],voice=voice),dtype=np.float32).reshape(-1)
    sr=int(m.sample_rate)
    if sr!=48000 or not np.isfinite(y).all() or len(y)<sr or np.max(np.abs(y))<.001:
        raise ValueError('Invalid or silent voice preview')
    a.out.mkdir(parents=True,exist_ok=True)
    sf.write(a.out/'AT001-thien-minh.wav',y,sr,subtype='PCM_16')
    d['waveform']=[round(float(x[np.argmax(np.abs(x))]),4) for x in np.array_split(y,108)]
    d['labels']=['VieNeu-TTS v3 Turbo offline','Thiện Minh · 48 kHz · đã tạo WAV, chưa duyệt nghe']
    d['audio_status']='WAV_RENDERED_UNREVIEWED'
    d['audio_qa']={'sample_rate_hz':sr,'duration_each_s':round(len(y)/sr,3),'sample_peak_linear':round(float(np.max(np.abs(y))),4),'listen_review':'PENDING'}
    a.definition.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
    print(d['audio_qa'])
if __name__=='__main__':main()
