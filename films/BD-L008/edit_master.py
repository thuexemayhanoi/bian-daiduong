from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil,os,subprocess as sp,re
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
import plate_helpers as b
P=Path(__file__).resolve().parent; root=P.parents[1]; O=P/'master'; A=P/'plates'; G=O/'graphics'; C=O/'clips'; D=P/'delivery'
for x in [O,G,C,D]:x.mkdir(parents=True,exist_ok=True)
W,H=b.W,b.H; text=b.text; wrap=b.wrap; BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
id='BD-L008'; base='12-BD-L008-Bach-tuoc-Dumbo'
content={
'identity':('Hai vây, không phải hai tai','hero0',['Bạch tuộc có vây thuộc nhóm Cirrata.','Tên Dumbo còn được dùng cho những chi khác.','Mô hình ở đây minh họa Grimpoteuthis.'],'Natural History Museum · NOAA Ocean Exploration'),
'anatomy':('Màng nối tám tay','web1',['Đôi vây ở hai bên áo, gần mắt.','Tám tay có màng mềm nối với nhau.','Sụn bên trong hỗ trợ vận động của vây.'],'NHM · Sơ đồ giải thích, không theo tỷ lệ'),
'depth':('Một lần gặp ở độ sâu 900 m','deep1',['Hidden Ocean 2016 · ROV Global Explorer','NOAA ghi hình một bạch tuộc có vây.','Không phải giới hạn độ sâu của cả chi.'],'NOAA Ocean Exploration · Hidden Ocean 2016'),
'motion':('Vây tạo lực vận động','fin0',['Vây mềm vẫy và uốn trong nước.','Tám tay và màng hỗ trợ đổi tư thế.','Có thể treo trôi gần đáy biển.'],'NOAA · University of Bergen · CGI, không đo lực'),
'cirri':('Giác hút và cirri','web0',['Giác hút nằm trên mặt trong của tay.','Cirri là các cấu trúc mềm cạnh giác hút.','Vai trò đưa thức ăn về miệng là giả thuyết.'],'Natural History Museum · CGI giản lược'),
'food':('Con mồi nhỏ gần đáy','feed1',['Có thể ăn giun và giáp xác nhỏ.','Màng và tay có thể phối hợp khi kiếm ăn.','Không phải cảnh bắt mồi thật.'],'Natural History Museum · University of Bergen'),
'hatch':('Mới nở đã có thể bơi','young1',['2018: video cá thể mới nở thuộc Grimpoteuthis.','MRI cho thấy cơ quan vận động và cảm nhận đã phát triển.','Túi noãn hoàng giúp dự trữ giai đoạn đầu.'],'Shea và cộng sự · Current Biology 2018'),
'summary':('Ba điều cần nhớ','hero2',['Hai vây mềm giúp di chuyển.','Tám tay nối bởi màng như chiếc ô.','Đời sống biển sâu còn nhiều điều chưa quan sát được.'],'Bí Ẩn Đại Dương · CGI, không định danh loài'),
'sources':('Nguồn và giới hạn','drift1',['NOAA Ocean Exploration · Hidden Ocean 2016','Natural History Museum · Dumbo octopus','Shea et al. 2018 · DOI 10.1016/j.cub.2018.01.032','University of Bergen · Dumbo (2009)'],'CGI minh họa · không phải tư liệu thực địa')
}
def still(n):return A/(n+'-60.jpg')
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 label='CGI · MINH HỌA GRIMPOTEUTHIS'
 if source.startswith('feed'):label='CGI · GIẢ THUYẾT KIẾM ĂN'
 if source.startswith('young'):label='CGI · CON NON MINH HỌA'
 boxwidth=int(d.textlength(label,font=b.font(29,True)))+52
 d.rounded_rectangle((W-boxwidth-42,38,W-42,101),radius=14,fill=(4,21,32,220),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-16,52),label,29,(226,247,246,255),True)
 if title:
  for y in range(520,H):d.line((0,y,W,y),fill=(2,14,24,int(235*(y-520)/(H-520))))
  text(d,(88,565),'BÍ ẨN ĐẠI DƯƠNG   ·   BD-L008',32,(255,214,144,255),True)
  text(d,(88,630),wrap(d,title,64,1720,True),64,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def card(name,fields,available):
 title,src,points,source=fields
 if src not in available:src=next(iter(available))
 im=b.bg();d=ImageDraw.Draw(im);d.rectangle((0,0,16,H),fill=BLUE)
 text(d,(65,57),'BÍ ẨN ĐẠI DƯƠNG  /  KHÁM PHÁ BIỂN SÂU',31,GOLD,True)
 text(d,(65,116),title,64,WHITE,True)
 d.line((65,218,1855,218),fill='#41636f',width=3)
 img=ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480));im.paste(img,(66,262));d=ImageDraw.Draw(im)
 d.rectangle((66,262,905,741),outline='#75979d',width=3);text(d,(67,760),'CGI minh họa · không theo tỷ lệ mẫu thật',28,MUTED)
 x=964;y=280
 for i,p in enumerate(points):
  d.ellipse((x,y+6,x+18,y+24),fill=GOLD)
  q=wrap(d,p,36,820);text(d,(x+38,y),q,36,WHITE)
  y+=len(q.splitlines())*48+40
 text(d,(67,888),wrap(d,source,27,1740),27,MUTED)
 im.save(G/(name+'.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());plan=json.loads((root/'storyboards/BD-L008-plan.json').read_text())
 required=json.loads((P/'accepted.json').read_text())
 assert len(required)>=16 and all((A/(n+'.mkv')).exists() and still(n).exists() for n in required)
 available=set(required.to_list() if hasattr(required,'to_list') else required)
 for name,f in content.items():card(name,f,available)
 allnames=set(required)|set(content)
 def fallback(n):
  if n in allnames:return n
  return next((a for a in required if a.rstrip('0123456789')==n.rstrip('0123456789')),required[0])
 sequence=[
 ['hero0','hero1','fin1','identity','side0','drift0','hero2','fin2'],
 ['side1','web0','anatomy','fin0','hero2','side2','web1','identity'],
 ['deep0','deep1','depth','drift0','deep2','side0','deep1','drift2'],
 ['fin0','fin1','motion','fin2','drift1','side1','fin0','drift2','motion'],
 ['web0','web1','anatomy','web2','cirri','fin2','web1','side0','cirri'],
 ['feed0','feed1','food','feed2','deep2','web1','feed0','food'],
 ['young0','young1','hatch','young2','hero1','young0','hatch','young2'],
 ['drift0','side2','summary','hero2','sources','drift2','fin1','sources']]
 openers=['hero0','side1','deep0','fin0','web0','feed0','young0','drift0']
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mkv'),G/(n+'-overlay.png'),False))
 for n in content:jobs.append((n,G/(n+'.png'),None,True))
 for i,(ch,p) in enumerate(zip(T['chapters'],openers)):
  p=fallback(p);n=f'chapter{i}'
  overlay(n,p,'BẠCH TUỘC DUMBO' if i==0 else ch['title']);jobs.append((n,A/(p+'.mkv'),G/(n+'-overlay.png'),False))
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(lambda x:b.encode(*x),jobs))
 shots=[]
 for i,(ch,seq) in enumerate(zip(T['chapters'],sequence)):
  at=ch['start_frame'];end=ch['end_frame'];n=min(120,end-at);p=fallback(openers[i])
  shots.append(dict(name=f'chapter{i}',source=p,chapter=ch['id'],start_frame=at,end_frame=at+n));at+=n;j=0
  while at<end:
   remain=end-at;n=min(240,remain)
   if 240<remain<300:n=remain-60
   name=fallback(seq[j%len(seq)])
   if shots[-1]['source']==name:name=fallback(seq[(j+1)%len(seq)])
   shots.append(dict(name=name,source=name,chapter=ch['id'],start_frame=at,end_frame=at+n));at+=n;j+=1
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==14400 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=D/(base+'.mp4');srt=O/'12-BD-L008.vi.srt';mob=D/(base+'-mobile.mp4')
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',srt,'-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','480',out)
 p=b.probe(out);v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
 assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],a['codec_name'])==(1920,1080,'30/1','h264','aac') and abs(float(p['format']['duration'])-480)<.1 and int(v['nb_frames'])==14400
 thumb=fallback('hero1');tf=P/'thumb-source.txt'
 if tf.exists():thumb=tf.read_text().strip()
 im=ImageOps.fit(Image.open(still(thumb)).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.20)).enhance(1.08).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/230)+220*max(0,(y-420)/300));d.line((0,y,1280,y),fill=(2,15,22,min(235,a)))
 text(d,(48,30),'BÍ ẨN ĐẠI DƯƠNG',27,(179,236,232,255),True);text(d,(48,78),'BẠCH TUỘC DUMBO',67,(255,213,132,255),True)
 text(d,(53,543),'ĐÔI VÂY GIỮA VỰC THẲM',45,(245,248,244,255),True)
 d.rounded_rectangle((982,646,1248,699),radius=10,fill=(3,20,30,215));text(d,(996,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'12-BD-L008-thumbnail.jpg',quality=94)
 def mobile():
  b.ff('-threads','3','-i',out,'-map','0:v','-map','0:a','-vf',f"scale=960:540:flags=lanczos,subtitles={srt}:force_style='FontName=DejaVu Sans,FontSize=16,Outline=2,Shadow=1,MarginV=12'",'-c:v','libx264','-preset','veryfast','-crf','25','-maxrate','420k','-bufsize','840k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','3','-c:a','aac','-b:a','72k','-ar','48000','-ac','2','-movflags','+faststart',mob)
  mp=b.probe(mob);mv=next(s for s in mp['streams'] if s['codec_type']=='video');ma=next(s for s in mp['streams'] if s['codec_type']=='audio')
  assert abs(float(mp['format']['duration'])-480)<.1 and (mv['width'],mv['height'],int(mv['nb_frames']),mv['codec_name'],ma['codec_name'])==(960,540,14400,'h264','aac')
  b.ff('-threads','2','-i',mob,'-map','0:v','-map','0:a','-f','null','-')
  return mp
 def qa():
  I,peak=b.measure(out);assert abs(I+14)<=.5 and peak<=-1.5,(I,peak)
  b.ff('-threads','2','-i',out,'-map','0:v','-map','0:a','-f','null','-')
  for ch in T['chapters']:b.ff('-ss',str(min(ch['start']+6,ch['end']-1)),'-i',out,'-frames:v','1','-vf','scale=640:360',O/(ch['id']+'-still.jpg'))
  return I,peak
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
  m=ex.submit(mobile);q=ex.submit(qa);I,pk=q.result();mp=m.result()
 stamps=re.findall(r'(\d\d:\d\d:\d\d,\d\d\d) --> (\d\d:\d\d:\d\d,\d\d\d)',srt.read_text())
 def secs(s):
  h,m,ss=s.split(':');return int(h)*3600+int(m)*60+float(ss.replace(',','.'))
 ts=[(secs(a),secs(b)) for a,b in stamps];assert len(ts)==T['srt_cues'] and all(a<b for a,b in ts) and all(d<=a for (_,d),(a,_) in zip(ts,ts[1:])) and ts[-1][1]<=480
 for ch in T['chapters'][::2]:b.ff('-ss',str(min(ch['start']+9,ch['end']-1)),'-i',mob,'-frames:v','1',O/(ch['id']+'-mobile.jpg'))
 q={'id':id,'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL HOLD (pending visual inspection and delivery)','duration':480,'width':1920,'height':1080,'fps':30,'frames':14400,'codec':'H264/AAC','master_decode':'PASS','mobile_decode':'PASS','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':pk,'srt_cues':len(ts),'srt_no_overlap':True,'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mob.open('rb'),'sha256').hexdigest(),'mobile_bytes':mob.stat().st_size,'mobile_resolution':'960x540','mobile_duration':float(mp['format']['duration']),'source_resolution':'960x540 @15fps; upscale and repeat frames to 1080p30','render_run':int(os.environ.get('RENDER_RUN','50844492798')),'initial_render_run':50843927482,'voice_run':50843471694,'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'SV008 procedural original geometry, not species-specific. Simplified fins/web/eyes/suckers; cirri schematic, young model scaled illustrative not specimen-specific. Reused motion plates, not physical hydrodynamics. Full editorial listening/anatomy review pending; no publication.'}
 (O/'12-BD-L008-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()
