from pathlib import Path
import json,hashlib,subprocess as sp,re,zipfile,struct,os
from PIL import Image
import plate_helpers as b
p=Path(__file__).resolve().parent;o=p/'master';d=p/'delivery'
q=json.loads((o/'27-BD-L024-QA.json').read_text());s=o/'27-BD-L024.vi.srt';th=o/'27-BD-L024-thumbnail.jpg'
master=d/'27-BD-L024-Dunkleosteus.mp4';mobile=d/'27-BD-L024-Dunkleosteus-mobile.mp4'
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
def validate(f,w,h):
 atoms=boxes(f);assert atoms['moov']<atoms['mdat'],atoms
 probe=b.probe(f);v=next(x for x in probe['streams'] if x['codec_type']=='video');a=next(x for x in probe['streams'] if x['codec_type']=='audio')
 assert v['pix_fmt']=='yuv420p' and a['profile']=='LC' and v['codec_name']=='h264' and a['codec_name']=='aac'
 assert (v['width'],v['height'],int(v['nb_frames']),v['avg_frame_rate'])==(w,h,14400,'30/1')
 assert abs(float(probe['format']['duration'])-480)<.1
 b.ff('-xerror','-err_detect','explode','-threads','3','-i',f,'-map','0:v','-map','0:a','-f','null','-')
 l,pk=b.measure(f);return l,pk,float(probe['format']['duration'])
I,pk,dur=validate(master,1920,1080);assert abs(I+14)<=.5 and pk<=-1.5
mI,mpk=b.measure(mobile)
if abs(mI+14)>.5 or mpk>-1.7:
 revised=d/'revised.mp4'
 gain=0.4
 for _ in range(6):
  b.ff('-i',mobile,'-i',master,'-map','0:v','-map','1:a','-c:v','copy','-af',f'volume={gain:.3f}dB,alimiter=limit=0.575:attack=3:release=70:level=false,volume=0.45dB','-c:a','aac','-b:a','80k','-ar','48000','-ac','2','-movflags','+faststart',revised)
  mI,mpk=b.measure(revised);print('mobile retry',mI,mpk,flush=True)
  if abs(mI+14)<=.5 and mpk<=-1.7:break
  gain+=-14-mI
 assert abs(mI+14)<=.5 and mpk<=-1.7
 os.replace(revised,mobile)
mI,mpk,mdur=validate(mobile,960,540);assert abs(mI+14)<=.5 and mpk<=-1.7
def texts(x):return [' '.join(z.splitlines()[2:]) for z in re.split(r'\n\s*\n',x.strip())]
raw=sp.check_output(['ffmpeg','-v','error','-i',str(master),'-map','0:s:0','-f','srt','-']).decode();assert texts(raw)==texts(s.read_text())
def stamp(v):
 h,m,s=v.split(':');return int(h)*3600+int(m)*60+float(s.replace(',','.'))
blocks=re.split(r'\n\s*\n',s.read_text().strip())
times=[]
for i,block in enumerate(blocks,1):
 l=block.splitlines();assert int(l[0])==i and 3<=len(l)<=4 and all(len(x)<=42 for x in l[2:])
 start,end=map(stamp,l[1].split(' --> '));assert start<end;times.append((start,end))
assert len(times)==q['srt_cues'] and all(b<=c for (a,b),(c,d) in zip(times,times[1:])) and times[-1][1]<=480
minimum=min(b-a for a,b in times);assert minimum>=1.6
q.update(srt_no_overlap=True,srt_min_cue_seconds=round(minimum,3),srt_max_lines=2)
timeline=json.loads((o/'timeline.json').read_text())
narr=' '.join(t['text'] for t in timeline['lines']); subs=' '.join(texts(s.read_text()));assert ' '.join(narr.split())==' '.join(subs.split())
vals=[]
for z in p.glob('BD-L024-*.zip'):
 if 'voice' in z.name:continue
 with zipfile.ZipFile(z) as f:
  vals += [(n,float(v)) for n,v in re.findall(r'^([a-z]+\d+) ([\d.]+)s \d+',f.read('render.log').decode(),re.M)]
voice=json.loads((p/'voice/dur.json').read_text());vr=json.loads((p/'voice/voice-report.json').read_text())
assert len(vals)==68 and len(set(n for n,_ in vals))==40
q.update(status='TECHNICAL PASS / EDITORIAL HOLD (visual review pending)',master_faststart=True,mobile_faststart=True,pix_fmt='yuv420p',aac_profile='LC',lufs=I,true_peak_dbtp=pk,mobile_lufs=mI,mobile_true_peak_dbtp=mpk,master_duration=dur,mobile_duration=mdur,sha256=sha(master),bytes=master.stat().st_size,mobile_sha256=sha(mobile),mobile_bytes=mobile.stat().st_size,srt_sha256=sha(s),srt_bytes=s.stat().st_size,subtitle_track_text_match=True,srt_matches_narration_text=True,thumbnail_dimensions=[1280,720],thumbnail_sha256=sha(th),thumbnail_bytes=th.stat().st_size,render_measured={'plates_rendered':len(vals),'selected':q['accepted_motion_plates'],'elapsed_sum_seconds':round(sum(v for _,v in vals),2),'measurement':'sum per plate elapsed time, not core CPU'},render_total_seconds=round(sum(v for _,v in vals),2),voice_raw_seconds=sum(voice.values()),voice_worker_elapsed_sum_seconds=vr['elapsed_seconds'],audio_seconds=dur,audio_mix_internal_elapsed_seconds=timeline['audio_seconds'],api_usd=0,api_comment='No paid API used; CPU GitHub Actions/local FFmpeg; actual Actions billing unavailable; no paid service ordered.',limitations=q['limitations']+' Subtitle timing aligned per narration segment; splits proportional to text length, not word-level alignment.')
(o/'27-BD-L024-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print(json.dumps(q,ensure_ascii=False,indent=2))




