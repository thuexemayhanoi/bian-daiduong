"""Measure narration, not a full film, exact CPU voice."""
from pathlib import Path
import sys,json,time
import soundfile as sf
import numpy as np
from vieneu import Vieneu
src=Path(sys.argv[1]);o=Path(sys.argv[2]);o.mkdir(exist_ok=True,parents=True);T=json.loads(src.read_text())
m=Vieneu(mode='v3turbo',device='cpu',backend='onnx',threads=2);v=m.get_preset_voice('Thiện Minh');sr=int(m.sample_rate);assert sr==48000
dur={};start=time.monotonic()
for i,l in enumerate(T['lines']):
 y=np.asarray(m.infer(l['vo'],voice=v),dtype=np.float32).reshape(-1);assert len(y)>sr*.2 and np.isfinite(y).all() and abs(y).max()>.001,l['id']
 sf.write(o/(l['id']+'.wav'),y,sr,subtype='PCM_16');dur[l['id']]=len(y)/sr
 print(l['id'],round(dur[l['id']],2),flush=True)
(o/'dur.json').write_text(json.dumps(dur,indent=2))
(o/'voice-report.json').write_text(json.dumps({'id':T['id'],'voice':'VieNeu-TTS v3 Turbo / Thiện Minh','total_read_seconds':sum(dur.values()),'lines':len(dur),'elapsed_seconds':time.monotonic()-start,'status':'MEASURED, editorial listening pending'}))
