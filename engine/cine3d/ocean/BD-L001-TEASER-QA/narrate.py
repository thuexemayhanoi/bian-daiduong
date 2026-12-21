"""Private 30s preview voice, exact official preset, no replacement voices."""
import json, sys
from pathlib import Path
import numpy as np
import soundfile as sf
from vieneu import Vieneu
out=Path(sys.argv[1]); out.mkdir(parents=True,exist_ok=True)
lines=[
  {"start":2.3,"end":7.4,"text":"Dưới đại dương sâu thẳm, ánh sáng mặt trời không còn chiếu tới."},
  {"start":8.0,"end":14.8,"text":"Cá cần câu mang theo một chiếc đèn sống. Ánh sáng ấy đến từ vi khuẩn phát quang."},
  {"start":15.7,"end":22.0,"text":"Giữa bóng tối, đốm sáng nhỏ có thể thu hút con mồi đến gần miệng cá."},
  {"start":23.1,"end":28.4,"text":"Một thích nghi kỳ lạ của sự sống dưới đáy đại dương."}
]
m=Vieneu(mode='v3turbo',device='cpu',backend='onnx',threads=2)
voice=m.get_preset_voice('Thiện Minh')
for i,l in enumerate(lines):
  y=np.asarray(m.infer(l['text'],voice=voice),dtype=np.float32).reshape(-1)
  sr=int(m.sample_rate)
  assert sr==48000 and np.isfinite(y).all() and len(y)>sr and abs(y).max()>.001
  l['file']=f'voice-{i}.wav';l['seconds']=len(y)/sr
  sf.write(out/l['file'],y,sr,subtype='PCM_16')
(out/'voice.json').write_text(json.dumps({'voice':'VieNeu-TTS v3 Turbo / Thiện Minh','lines':lines},ensure_ascii=False,indent=2),encoding='utf-8')
