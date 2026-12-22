from pathlib import Path
import hashlib,json,re,wave
import numpy as np
from PIL import Image
p=Path(__file__).resolve().parent;o=p/'master'
qpath=o/'29-BD-L026-QA.json';q=json.loads(qpath.read_text())
a=json.loads((p/'artifacts.json').read_text());review=json.loads((p/'review.json').read_text())
assert len(a['artifacts'])>=14 and all(x['verified'] for x in a['artifacts'])
def timing(name):
 t=(p/name).read_text()
 out={}
 for k,m,s in re.findall(r'^(real|user|sys)\s+(\d+)m([\d.]+)s$',t,re.M):out[k]=round(int(m)*60+float(s),3)
 assert len(out)==3,(name,out)
 return out
s=o/'c00-still.jpg'
assert Image.open(s).size==(640,360)
pcm=[]
for f in sorted((p/'voice').glob('*.wav')):
 with wave.open(str(f)) as w:
  assert w.getsampwidth()==2
  x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float64)/32768
  pcm.append((float(np.sqrt(np.mean(x*x))),float(np.max(np.abs(x))),float(np.mean(np.abs(x)>.001))))
assert len(pcm)==len(json.loads((p/'lines.json').read_text())['lines']) and all(x[0]>0.001 for x in pcm)
from card_content import content
preencoded_cards=[k for k,v in content.items() if v[1].startswith('diagram_')]
q.update(raw_voice_pcm_min_rms=min(x[0] for x in pcm),raw_voice_pcm_max_peak=max(x[1] for x in pcm),raw_voice_pcm_min_nonsilent_fraction=min(x[2] for x in pcm),status='TECHNICAL PASS / EDITORIAL HOLD',workflow_runs=a['runs'],
 render_worker_elapsed_sum_seconds=q['render_total_seconds'],
 artifacts_size_sha256_crc_verified=len(a['artifacts']),
 local_qa_history=json.loads((p/'qa-history.json').read_text()) if (p/'qa-history.json').exists() else None,
 local_preencoded_motion=0,local_preencode_motion_measured=None,local_preencoded_cards=len([x for x in (o/'graphics').glob('card*.png') if x.stem in preencoded_cards]),local_preencode_cards_measured=timing('preencode-cards.log'),local_preencode_cards_label_fix_measured=None,local_mix_measured=timing('mix.log'),local_edit_measured=timing('edit.log'),local_final_qa_measured=timing('final-qa.log'),

 raw_voice_pcm_nonsilent_lines=len(json.loads((p/'lines.json').read_text())['lines']),still_representative=dict(name=s.name,dimensions=[640,360],bytes=s.stat().st_size,sha256=hashlib.file_digest(s.open('rb'),'sha256').hexdigest()),
 thumbnail_source=(p/'thumb-source.txt').read_text().strip()+' at 2.0 s',sampled_visual_review=review,limitations=q['limitations'].split(' Subtitle timing aligned per narration segment')[0]+' Subtitle timing aligned proportionally per narration segment, not word-level alignment. No audible listening, full real-time playback or physical iPhone test; no editorial approval.')
qpath.write_text(json.dumps(q,ensure_ascii=False,indent=2));print(json.dumps(q,ensure_ascii=False,indent=2))


