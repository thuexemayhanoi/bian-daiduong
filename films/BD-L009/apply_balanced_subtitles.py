from pathlib import Path
import json,os,subprocess as sp,re,time
import plate_helpers as b
p=Path(__file__).resolve().parent;o=p/'master';d=p/'delivery'
s=o/'13-BD-L009.vi.srt';new=o/'13-BD-L009-balanced.vi.srt'
assert new.exists()
m=d/'13-BD-L009-Ca-giot-nuoc.mp4';mobile=d/'13-BD-L009-Ca-giot-nuoc-mobile.mp4'
mr=d/'master-sub-revised.mp4';mm=d/'mobile-sub-revised.mp4'
start=time.monotonic()
b.ff('-i',m,'-i',new,'-map','0:v:0','-map','0:a:0','-map','1:s:0','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart',mr)
# Same original full-resolution image stream; do not re-encode master video/audio.
b.ff('-threads','3','-i',mr,'-i',mobile,'-map','0:v:0','-map','1:a:0','-vf',f"scale=960:540:flags=lanczos,subtitles={new}:force_style='FontName=DejaVu Sans,FontSize=16,Outline=2,Shadow=1,MarginV=12'",'-c:v','libx264','-preset','veryfast','-crf','25','-maxrate','360k','-bufsize','720k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','3','-c:a','copy','-movflags','+faststart',mm)
for f,w,h in [(mr,1920,1080),(mm,960,540)]:
 x=b.probe(f);v=next(z for z in x['streams'] if z['codec_type']=='video')
 assert (v['width'],v['height'],int(v['nb_frames']))==(w,h,18000) and abs(float(x['format']['duration'])-600)<.1
os.replace(mr,m);os.replace(mm,mobile);os.replace(new,s)
q=o/'13-BD-L009-QA.json';x=json.loads(q.read_text());x['subtitle_revision_seconds']=time.monotonic()-start;x['subtitle_revision']='Balanced segment text groups; no cue shorter than 2.48 s. Master stream copy and full mobile re-encode from master; original audio kept. Full QA follows.';q.write_text(json.dumps(x,ensure_ascii=False,indent=2))
t=o/'timeline.json';x=json.loads(t.read_text());x['subtitle_revision']='Balanced cue groups within original speech segment boundaries';t.write_text(json.dumps(x,ensure_ascii=False,indent=2))
for ch in x['chapters'][::2]:b.ff('-ss',str(min(ch['start']+9,ch['end']-1)),'-i',mobile,'-frames:v','1',o/(ch['id']+'-mobile.jpg'))
print('Subtitle revision complete',time.monotonic()-start,flush=True)
