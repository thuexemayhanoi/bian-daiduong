from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil,os
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
from graphics import make as graphics
P=Path(__file__).resolve().parent
import importlib.util
spec=importlib.util.spec_from_file_location('plate_helpers',P/'plate_helpers.py')
b=importlib.util.module_from_spec(spec);spec.loader.exec_module(b)
D=Path(os.environ.get('DELIVERY_DIR',str(P/'delivery')));D.mkdir(parents=True,exist_ok=True)
O=P/'master'; A=P/'plates'; C=O/'clips';G=O/'graphics';C.mkdir(exist_ok=True);G.mkdir(exist_ok=True)
b.O=O;b.P=P;b.A=A;b.C=C;b.G=G
W,H=b.W,b.H; text=b.text;wrap=b.wrap
BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 if source.startswith('light'):label='CGI · PHÁT QUANG MINH HỌA'
 elif source.startswith(('defense','escape')):label='CGI · PHÒNG THỦ MINH HỌA'
 elif source.startswith('feed'):label='CGI · KIẾM ĂN MINH HỌA'
 elif source.startswith('young'):label='CGI · MỰC NON MINH HỌA'
 elif source.startswith('deep'):label='CGI · CỘT NƯỚC MINH HỌA'
 else:label='CGI · MỰC KÍNH MINH HỌA'
 boxwidth=int(d.textlength(label,font=b.font(30,True)))+65
 d.rounded_rectangle((W-boxwidth-45,40,W-45,106),radius=16,fill=(4,21,32,212),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-14,58),label,30,(226,247,246,255),True)
 if title:
  for y in range(480,H):d.line((0,y,W,y),fill=(2,14,24,int(225*(y-480)/(H-480))))
  text(d,(89,570),'BÍ ẨN ĐẠI DƯƠNG    ·    BD-L007',33,(255,214,144,255),True)
  text(d,(89,640),wrap(d,title,66,1715,True),66,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());graphics()
 allplates=[f'{m}{i}' for m,n in [('squid',6),('types',4),('shell',4),('macro',4),('light',4),('drift',4),('deep',4),('feed',4),('defense',3),('escape',3),('young',4)] for i in range(n)]
 acceptfile=P/'accepted.json';required=json.loads(acceptfile.read_text()) if acceptfile.exists() else allplates
 cards=sorted(p.stem for p in G.glob('*.png') if not p.name.endswith('-overlay.png'))
 allowed=set(required+cards); assert all((A/(n+'.mp4')).exists() for n in required)
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mp4'),G/(n+'-overlay.png'),False))
 for n in cards:jobs.append((n,G/(n+'.png'),None,True))
 chapters=['squid0','deep0','types0','shell0','macro0','light0','macro2','drift0','feed0','defense0','young0','squid5']
 def fallback(n,idx=0):
  if n in allowed:return n
  prefix=''.join(x for x in n if not x.isdigit()); candidates=[a for a in required if a.startswith(prefix)]
  if not candidates:return 'depth' if prefix=='deep' else 'squid0'
  return candidates[idx%len(candidates)]
 chapters=[fallback(p,i) for i,p in enumerate(chapters)]
 for i,(ch,p) in enumerate(zip(T['chapters'],chapters)):
  n=f'chapter{i}';overlay(n,p,'MỰC KÍNH — Chiến thuật biến mất' if i==0 else ch['title']);jobs.append((n,A/(p+'.mp4'),G/(n+'-overlay.png'),False))
 sequences=[
 ['squid1','macro0','squid2','identity','shell1','squid3','light0','squid4','types0','squid5'],
 ['drift0','depth','squid2','lightfield','drift1','squid3','deep0','depth','drift2','squid1','drift3'],
 ['types1','anatomy','types2','macro1','types3','shell0','identity','squid4','anatomy','types0','drift3'],
 ['shell1','transparency','shell2','pigment','shell3','macro2','squid5','transparency','defense0','shell0','squid1'],
 ['macro1','eye','macro2','squid3','macro3','light0','counter','macro0','light1','eye','macro2'],
 ['light1','counter','light2','lightfield','light3','macro1','counter','squid4','light0','shell3','macro3'],
 ['fiber','macro3','fiber2','light1','study','light2','fiber','shell2','light3','study','squid0'],
 ['drift1','buoyancy','drift2','shell1','jet','drift3','squid1','buoyancy','drift0','feed0','squid3'],
 ['feed1','food','feed2','squid5','feed3','limitations','macro3','feed0','food','feed1','squid2'],
 ['defense1','pigment','defense2','defense','escape0','escape1','escape2','defense0','shell3','defense','squid1'],
 ['young1','growth','young2','observation','young3','types0','young0','types1','growth','young1','squid4'],
 ['summary','squid4','light2','drift2','deep3','sources1','squid5','sources2','summary','squid0','sources1']]
 sequences=[[fallback(n,j) for j,n in enumerate(s)] for s in sequences]
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(lambda x:b.encode(*x),jobs))
 shots=[]
 for i,(ch,seq) in enumerate(zip(T['chapters'],sequences)):
  at=ch['start_frame'];end=ch['end_frame'];n=min(120,end-at)
  shots.append(dict(name=f'chapter{i}',source=chapters[i],chapter=ch['id'],start_frame=at,end_frame=at+n));at+=n;j=0
  while at<end:
   remain=end-at;n=min(240,remain)
   if 240<remain<300:n=remain-60
   name=seq[j%len(seq)]
   if shots[-1]['source']==name:name=seq[(j+1)%len(seq)]
   shots.append(dict(name=name,source=name,chapter=ch['id'],start_frame=at,end_frame=at+n));at+=n;j+=1
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==27000 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=O/'11-BD-L007-Muc-kinh.mp4'
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',O/'11-BD-L007.vi.srt','-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','900',out)
 pp=b.probe(out);v=next(s for s in pp['streams'] if s['codec_type']=='video')
 print('MASTER',v['nb_frames'],pp['format']['duration'],flush=True)
 assert (v['width'],v['height'],v['r_frame_rate'])==(1920,1080,'30/1') and abs(float(pp['format']['duration'])-900)<.1 and int(v['nb_frames'])==27000
 thumb=fallback('squid0');thumbfile=P/'thumb-source.txt'
 if thumbfile.exists():thumb=thumbfile.read_text().strip()
 im=ImageOps.fit(Image.open(A/(thumb+'-60.jpg')).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.40)).enhance(1.10).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/240)+215*max(0,(y-390)/330));d.line((0,y,1280,y), fill=(2,15,22,min(235,a)))
 d.rounded_rectangle((32,29,330,83),radius=12,fill=(2,29,39,218));text(d,(49,40),'BÍ ẨN ĐẠI DƯƠNG',24,(179,236,232,255),True)
 text(d,(48,88),'MỰC KÍNH',72,(255,213,132,255),True)
 text(d,(51,535),'BÍ MẬT CỦA SỰ TRONG SUỐT',54,(245,248,244,255),True)
 d.rounded_rectangle((980,646,1248,699),radius=9,fill=(3,20,30,212))
 text(d,(997,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'11-BD-L007-thumbnail.jpg',quality=94)
 shutil.copy2(out,D/out.name)
 mobile=D/'11-BD-L007-Muc-kinh-mobile.mp4'
 def make_mobile():
  b.ff('-threads','3','-i',out,'-map','0:v','-map','0:a','-vf',f"scale=960:540:flags=lanczos,subtitles={O/'11-BD-L007.vi.srt'}:force_style='FontName=DejaVu Sans,FontSize=16,Outline=2,Shadow=1,MarginV=12'",'-c:v','libx264','-preset','veryfast','-crf','25','-maxrate','400k','-bufsize','800k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','5','-c:a','aac','-b:a','72k','-ar','48000','-ac','2','-movflags','+faststart',mobile)
  mp=b.probe(mobile);assert abs(float(mp['format']['duration'])-900)<.1;mv=next(s for s in mp['streams'] if s['codec_type']=='video');assert(int(mv['nb_frames'])==27000 and mv['width']==960 and mv['height']==540)
  print('MOBILE',mobile.stat().st_size,flush=True);b.ff('-threads','2','-i',mobile,'-map','0:v','-map','0:a','-f','null','-');print('MOBILE_DECODE_PASS',flush=True)
 def qa():
  I,peak=b.measure(out);assert abs(I+14)<=.5 and peak<=-1.5,(I,peak)
  b.ff('-threads','2','-i',out,'-map','0:v','-map','0:a','-f','null','-')
  for ch in T['chapters']:b.ff('-ss',str(min(ch['start']+6,ch['end']-1)),'-i',out,'-frames:v','1','-vf','scale=640:360',O/(ch['id']+'-still.jpg'))
  return I,peak
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
  m=ex.submit(make_mobile);q=ex.submit(qa);I,peak=q.result();m.result()
 q={'id':T['id'],'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL REVIEW REQUIRED','duration':900,'width':1920,'height':1080,'fps':30,'frames':27000,'codec':'H264/AAC','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':peak,'srt_cues':T['srt_cues'],'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mobile.open('rb'),'sha256').hexdigest(),'mobile_bytes':mobile.stat().st_size,'mobile_resolution':'960x540','source_resolution':'960x540 @15fps; upscaled to 1920x1080 and frames duplicated to 30fps','render_run':int(os.environ['RENDER_RUN']),'voice_run':50824159533,'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'Stylized original SV007-referenced CGI from repeated motion plates; mantle, fins, eyes, eight arms, two tentacles, chromatophores, photophores and juvenile eye stalks are approximations, not species-specific anatomy. Translucent shading is not physical refraction; optical and behavioral scenes illustrative. 540p15 source upscaled; full editorial/listening/anatomy review pending.'}
 (O/'11-BD-L007-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()

