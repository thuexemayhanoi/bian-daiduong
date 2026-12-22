from pathlib import Path
import hashlib,json,re
from PIL import Image
p=Path(__file__).resolve().parent;o=p/'master'
qpath=o/'21-BD-L017-QA.json';q=json.loads(qpath.read_text())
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
q.update(status='TECHNICAL PASS / EDITORIAL HOLD',workflow_runs=a['runs'],
 render_worker_elapsed_sum_seconds=q['render_total_seconds'],
 artifacts_size_sha256_crc_verified=len(a['artifacts']),
 local_mix_measured=timing('mix.log'),local_edit_measured=timing('edit.log'),local_final_qa_measured=timing('final-qa.log'),
 local_preencoded_clips=32,local_preencode_wall_seconds=None,local_preencode_comment='32 unaffected plates pre-encoded while vent correction ran; separate command wall/CPU timing not recorded; local_edit_measured excludes this phase.',
 raw_voice_pcm_nonsilent_lines=55,still_representative=dict(name=s.name,dimensions=[640,360],bytes=s.stat().st_size,sha256=hashlib.file_digest(s.open('rb'),'sha256').hexdigest()),
 thumbnail_source=(p/'thumb-source.txt').read_text().strip()+' at 2.0 s',sampled_visual_review=review,limitations=q['limitations']+' Subtitle timing proportional per narration segment; no full real-time playback or physical iPhone test; no editorial approval.')
qpath.write_text(json.dumps(q,ensure_ascii=False,indent=2));print(json.dumps(q,ensure_ascii=False,indent=2))
