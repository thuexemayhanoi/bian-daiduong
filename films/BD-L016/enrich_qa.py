from pathlib import Path
import hashlib,json,re
from PIL import Image
p=Path(__file__).resolve().parent;o=p/'master'
qpath=o/'20-BD-L016-QA.json';q=json.loads(qpath.read_text())
a=json.loads((p/'artifacts.json').read_text())
assert len(a['artifacts'])==15 and all(x['verified'] for x in a['artifacts'])
def timing(name):
 t=(p/name).read_text()
 out={}
 for k,m,s in re.findall(r'^(real|user|sys)\s+(\d+)m([\d.]+)s$',t,re.M):out[k]=round(int(m)*60+float(s),3)
 assert len(out)==3,(name,out)
 return out
s=o/'c00-still.jpg'
assert Image.open(s).size==(640,360)
q.update(status='TECHNICAL PASS / EDITORIAL HOLD',
 render_fix_run=a['runs']['fix']['id'],workflow_runs=a['runs'],
 render_worker_elapsed_sum_seconds=q['render_total_seconds'],
 render_rejected_hero_plates=4,render_repaired_hero_plates=4,
 artifacts_size_sha256_crc_verified=len(a['artifacts']),
 local_mix_measured=timing('mix.log'),local_edit_measured=timing('edit.log'),local_final_qa_measured=timing('final-qa.log'),
 raw_voice_pcm_nonsilent_lines=45,
 still_representative=dict(name=s.name,dimensions=[640,360],bytes=s.stat().st_size,sha256=hashlib.file_digest(s.open('rb'),'sha256').hexdigest()),
 thumbnail_source='wave1 at 2.0 s',
 sampled_visual_review={'initial_source_stills':120,'repair_stills':12,'extra_signal_checks':2,'master_stills':8,'mobile_stills':14,'thumbnail':1,'cards':10,'note':'Sampled; full playback/phonetic listening not verified.'},
 limitations=q['limitations']+' 4 hero plates replaced after checking framing of elongated tentacle. The simplified 3D model and signal are illustrative, not a specimen measurement. No full real-time playback or physical iPhone test; no editorial approval.')
qpath.write_text(json.dumps(q,ensure_ascii=False,indent=2))
print(json.dumps(q,ensure_ascii=False,indent=2))
