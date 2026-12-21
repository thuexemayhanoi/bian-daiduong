from pathlib import Path
import json,hashlib,subprocess as sp,re,zipfile,struct,time
from PIL import Image
import plate_helpers as b
p=Path(__file__).resolve().parent;o=p/'master';d=p/'delivery'
q=json.loads((o/'12-BD-L008-QA.json').read_text());s=o/'12-BD-L008.vi.srt';th=o/'12-BD-L008-thumbnail.jpg'
master=d/'12-BD-L008-Bach-tuoc-Dumbo.mp4';mobile=d/'12-BD-L008-Bach-tuoc-Dumbo-mobile.mp4'
assert Image.open(th).size==(1280,720)
def sha(f):
 with f.open('rb') as h:return hashlib.file_digest(h,'sha256').hexdigest()
def boxes(path):
 out=[]
 with path.open('rb') as f:
  while True:
   off=f.tell();h=f.read(8)
   if len(h)!=8:break
   n,t=struct.unpack('>I4s',h);hdr=8
   if n==1:n=struct.unpack('>Q',f.read(8))[0];hdr=16
   if n==0:n=path.stat().st_size-off
   assert n>=hdr and off+n<=path.stat().st_size
   out.append((t.decode('ascii'),off));f.seek(off+n)
  assert f.tell()==path.stat().st_size
 return dict(out)
for f in [master,mobile]:
 atoms=boxes(f);assert atoms['moov']<atoms['mdat'],atoms
 probe=b.probe(f);v=next(x for x in probe['streams'] if x['codec_type']=='video');a=next(x for x in probe['streams'] if x['codec_type']=='audio');assert v['pix_fmt']=='yuv420p' and a['profile']=='LC'
def texts(x):
 return [' '.join(z.splitlines()[2:]) for z in re.split(r'\n\s*\n',x.strip())]
raw=sp.check_output(['ffmpeg','-v','error','-i',str(master),'-map','0:s:0','-f','srt','-']).decode();assert texts(raw)==texts(s.read_text())
I,pk=b.measure(mobile)
times={}
for pref in ['BD-L008-','v2-BD-L008-']:
 vals=[]
 for z in p.glob(pref+'*.zip'):
  if 'voice' in z.name:continue
  with zipfile.ZipFile(z) as f:
   vals += [(n,float(s)) for n,s in re.findall(r'^([a-z]+\d+) ([\d.]+)s \d+',f.read('render.log').decode(),re.M)]
 assert len(vals)==24
 times[pref]={'plates':len(vals),'elapsed_sum_seconds':round(sum(s for _,s in vals),2)}
voice=json.loads((p/'voice/dur.json').read_text());vr=json.loads((p/'voice/voice-report.json').read_text())
q.update(status='TECHNICAL PASS / EDITORIAL REVIEW HOLD',master_faststart=True,mobile_faststart=True,pix_fmt='yuv420p',aac_profile='LC',mobile_lufs=I,mobile_true_peak_dbtp=pk,srt_sha256=sha(s),srt_bytes=s.stat().st_size,subtitle_track_text_match=True,thumbnail_dimensions=[1280,720],thumbnail_sha256=sha(th),thumbnail_bytes=th.stat().st_size,render_measured=times,render_total_seconds=sum(x['elapsed_sum_seconds'] for x in times.values()),voice_raw_seconds=sum(voice.values()),voice_cpu_seconds=vr['elapsed_seconds'],audio_seconds=json.loads((o/'timeline.json').read_text())['audio_seconds'],api_usd=0,api_comment='No paid API used; CPU GitHub Actions and local FFmpeg; actual Actions billing not available; no paid service ordered.',visual_checks='Reviewed representative stills of 24 refined plates, rejected side0/feed0; 8 master chapter stills, 9 info cards, revised 1280x720 thumbnail; reviewed 4 mobile samples. Full editorial listening / real-time playback not completed.',limitations=q['limitations']+' Subtitle timings aligned per narration segment, within-segment split proportional to text length rather than word-level alignment.')
(o/'12-BD-L008-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2))
print(json.dumps(q,ensure_ascii=False,indent=2))
