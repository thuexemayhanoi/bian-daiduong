from pathlib import Path
import subprocess as sp,json,os,hashlib
import plate_helpers as b
p=Path(__file__).resolve().parent;d=p/'delivery'
f=d/'12-BD-L008-Bach-tuoc-Dumbo-mobile.mp4';m=d/'12-BD-L008-Bach-tuoc-Dumbo.mp4';r=d/'mobile-revised.mp4'
if not r.exists():
 b.ff('-i',f,'-i',m,'-map','0:v:0','-map','1:a:0','-c:v','copy','-af','volume=0.45dB,alimiter=limit=0.59:attack=3:release=70:level=false,volume=0.7dB','-c:a','aac','-b:a','128k','-ar','48000','-ac','2','-movflags','+faststart',r)
l,pk=b.measure(r);print('mobile revised',l,pk,flush=True);assert abs(l+14)<=.5 and pk<=-1.5,(l,pk)
a=b.probe(r);v=next(s for s in a['streams'] if s['codec_type']=='video');assert abs(float(a['format']['duration'])-480)<.1 and v['codec_name']=='h264' and v['width']==960 and v['height']==540 and v['r_frame_rate']=='30/1' and int(v['nb_frames'])==14400
b.ff('-xerror','-err_detect','explode','-threads','3','-i',r,'-map','0:v','-map','0:a','-f','null','-')
os.replace(r,f)
q=p/'master'/'12-BD-L008-QA.json';x=json.loads(q.read_text());x.update(mobile_bytes=f.stat().st_size,mobile_sha256=hashlib.file_digest(f.open('rb'),'sha256').hexdigest(),mobile_duration=float(a['format']['duration']),mobile_lufs=l,mobile_true_peak_dbtp=pk,mobile_decode='PASS (full revised audio and video, xerror)',mobile_audio_revision='Audio-only remux from master / AAC LC 128k, limiter, +faststart; video and burn-in subtitles unchanged.')
q.write_text(json.dumps(x,ensure_ascii=False,indent=2))
print('REVISED MOBILE PASS',f.stat().st_size,flush=True)
