from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil,os,subprocess as sp,re
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
import plate_helpers as b
P=Path(__file__).resolve().parent; root=P.parents[1]; O=P/'master'; A=P/'plates'; G=O/'graphics'; C=O/'clips'; D=P/'delivery'
for x in [O,G,C,D]:x.mkdir(parents=True,exist_ok=True)
W,H=b.W,b.H; text=b.text; wrap=b.wrap; BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
id='BD-L010'; base='14-BD-L010-Ca-oc-bien-sau'
content={
'ident':('Cá ốc: cá xương, không phải ốc','hero1',['Họ Liparidae gồm nhiều loài.','Đầu rộng, thân thuôn, vây mềm.','Không định danh loài từ mô hình CGI.'],'Gerringer et al. (2017) · Zootaxa'),
'depth':('Từ mặt biển xuống vùng hadal','deep1',['Vùng hadal: khoảng 6.000 m trở xuống.','Ở 8.000 m: khoảng 80 MPa.','Không có ánh sáng mặt trời ở đây.'],'Mức áp suất xấp xỉ · Sơ đồ nguyên lý'),
'pressure':('Áp suất tăng theo độ sâu','deep2',['Mỗi 10 m nước: tăng khoảng 1 atm.','8.000 m: tăng khoảng 800 atm.','Áp suất mô gần cân bằng với nước.'],'Áp suất thủy tĩnh · Mức tăng gần đúng'),
'buoyancy':('Khác biệt giữa khoang khí và mô nước','side1',['Khí dễ nén hơn nước.','Cá ốc rãnh sâu không có bóng hơi chứa khí.','Áp suất vẫn tác động tới tế bào.'],'Yancey et al. (2014) · PNAS'),
'compare':('Protein và chất hòa tan TMAO','macro1',['Áp suất có thể ảnh hưởng cấu trúc protein.','TMAO có thể giúp ổn định protein.','Không phải lớp giáp hay cơ chế duy nhất.'],'Yancey et al. (2014) · DOI 10.1073/pnas.1322003111'),
'limit':('Một giả thuyết, không phải bức tường','deep1',['Mô hình 2014: khoảng 8.200 m.','Quan sát thực địa: 8.336 m.','Cần kiểm tra thêm sinh lý và môi trường.'],'Yancey et al. (2014) · Jamieson et al. (2023)'),
'mariana':('Hồ sơ Pseudoliparis swirei','side3',['37 mẫu ở rãnh Mariana.','Thu mẫu: 6.898–7.966 m.','Mô tả loài công bố năm 2017.'],'Gerringer et al. (2017) · DOI 10.11646/zootaxa.4358.1.7'),
'food':('Lưới thức ăn vùng rãnh sâu','feed1',['Chất hữu cơ có thể chìm xuống đáy.','Giáp xác nhỏ: nguồn mồi của cá ốc hadal.','Cảnh săn mồi chỉ mang tính minh họa.'],'Gerringer et al. (2017) · Wang et al. (2019)'),
'record':('Kỷ lục quan sát và thu mẫu','deep3',['8.336 m: ghi hình tại Izu-Ogasawara.','8.022 m: thu hai cá thể ở rãnh Nhật Bản.','Không gọi tất cả là P. swirei.'],'UWA (2023) · Jamieson et al. (2023)'),
'lander':('Đo độ sâu và ghi nhận sinh vật','bait1',['Thiết bị có đèn, camera, cảm biến.','Hình ảnh và mẫu vật bổ sung cho nhau.','Mô hình thiết bị chỉ minh họa.'],'Jamieson et al. (2023) · Deep Sea Research I'),
'summary':('Ba điều cần nhớ','hero2',['Sống sâu cần thích nghi cấp tế bào.','Kỷ lục quan sát cá xương: 8.336 m.','Giới hạn sinh học cần thêm bằng chứng.'],'Bí Ẩn Đại Dương · CGI minh họa'),
'sources':('Nguồn khoa học và giới hạn','side3',['Gerringer et al. · Zootaxa (2017)','Yancey et al. · PNAS (2014)','Wang et al. · Nature Ecology & Evolution (2019)','Jamieson et al. · Deep Sea Research I (2023)'],'CGI minh họa · Không phải tư liệu thực địa')
}
def still(n):return A/(n+'-60.jpg')
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 label='CGI · MINH HỌA CÁ ỐC BIỂN SÂU'
 if source.startswith('feed'):label='CGI · MINH HỌA KIẾM ĂN'
 if source.startswith('bait'):label='CGI · THIẾT BỊ MINH HỌA'
 boxwidth=int(d.textlength(label,font=b.font(29,True)))+52
 d.rounded_rectangle((W-boxwidth-42,38,W-42,101),radius=14,fill=(4,21,32,220),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-16,52),label,29,(226,247,246,255),True)
 if title:
  for y in range(520,H):d.line((0,y,W,y),fill=(2,14,24,int(235*(y-520)/(H-520))))
  text(d,(88,565),'BÍ ẨN ĐẠI DƯƠNG   ·   BD-L010',32,(255,214,144,255),True)
  text(d,(88,630),wrap(d,title,64,1720,True),64,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def draw_diagram(name,src):
 # 840x480 in left panel. Conceptual, never a measurement or actual sampled fish.
 im=Image.new('RGB',(840,480),'#102936');d=ImageDraw.Draw(im)
 def arrow(x1,y1,x2,y2,c,w=7):
  import math
  d.line((x1,y1,x2,y2),fill=c,width=w)
  a=math.atan2(y2-y1,x2-x1)
  d.polygon([(x2,y2),(x2-22*math.cos(a-.48),y2-22*math.sin(a-.48)),(x2-22*math.cos(a+.48),y2-22*math.sin(a+.48))],fill=c)
 if name=='pressure':
  d.rectangle((80,60,760,408),fill='#0c3548')
  for yy,n in [(80,'0 m'),(226,'4.000 m'),(380,'8.000 m')]:
   d.line((105,yy,750,yy),fill='#528298',width=2);text(d,(115,yy-35),n,28,WHITE,True)
  arrow(380,110,380,360,GOLD,9)
  text(d,(450,125),'Áp suất tăng',31,WHITE,True);text(d,(450,270),'≈ +800 atm',35,GOLD,True)
  text(d,(90,430),'Mức tăng xấp xỉ, không phải áp suất tuyệt đối.',22,MUTED)
 elif name=='buoyancy':
  for x,label in [(210,'Khoang khí'),(600,'Mô nhiều nước')]:
   d.ellipse((x-94,135,x+94,323),fill='#466a7d' if x==210 else '#659ca3',outline='#b8e0df',width=4)
   for dx,dy in [(0,-1),(0,1),(-1,0),(1,0)]:arrow(x+dx*155,230+dy*155,x+dx*101,230+dy*101,GOLD,8)
   text(d,(x-95,385),label,28,WHITE,True)
  text(d,(180,430),'Sức ép từ mọi hướng · không theo tỷ lệ',24,MUTED)
 elif name=='compare':
  import math
  for cx,lab in [(215,'Protein'),(620,'Protein + TMAO')]:
   pts=[(cx+78*math.cos(i*.6)+25*math.sin(i*1.3),240+95*math.sin(i*.6)) for i in range(19)]
   d.line(pts,fill='#77d9d4',width=12,joint='curve')
   for x,y in pts:d.ellipse((x-9,y-9,x+9,y+9),fill='#daf7e9')
   text(d,(cx-130,60),lab,27,WHITE,True)
   if cx==620:
    for i in range(10):
     x=cx+135*math.cos(i*.628);y=240+135*math.sin(i*.628)
     d.ellipse((x-8,y-8,x+8,y+8),fill=GOLD)
  text(d,(56,425),'Sơ đồ khái niệm · không mô phỏng cấu trúc hóa học.',23,MUTED)
 return im
def card(name,fields,available):
 title,src,points,source=fields
 if src not in available:src=next((k for k in sorted(available) if k.rstrip('0123456789')==src.rstrip('0123456789')),sorted(available)[0])
 im=b.bg();d=ImageDraw.Draw(im);d.rectangle((0,0,16,H),fill=BLUE)
 text(d,(65,57),'BÍ ẨN ĐẠI DƯƠNG  /  KHÁM PHÁ BIỂN SÂU',31,GOLD,True)
 text(d,(65,116),title,58,WHITE,True)
 d.line((65,218,1855,218),fill='#41636f',width=3)
 img=draw_diagram(name,src) if name in ('pressure','buoyancy','compare') else ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480));im.paste(img,(66,262));d=ImageDraw.Draw(im)
 d.rectangle((66,262,905,741),outline='#75979d',width=3);text(d,(67,760),'Sơ đồ nguyên lý · không theo tỷ lệ' if name in ('pressure','buoyancy','compare') else 'CGI minh họa · không theo tỷ lệ mẫu thật',28,MUTED)
 x=964;y=280
 for i,p in enumerate(points):
  d.ellipse((x,y+6,x+18,y+24),fill=GOLD)
  q=wrap(d,p,36,820);text(d,(x+38,y),q,36,WHITE)
  y+=len(q.splitlines())*48+40
 text(d,(67,888),wrap(d,source,27,1740),27,MUTED)
 im.save(G/(name+'.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());plan=json.loads((root/'storyboards/BD-L010-plan.json').read_text())
 required=json.loads((P/'accepted.json').read_text())
 assert len(required)>=16 and all((A/(n+'.mkv')).exists() and still(n).exists() for n in required)
 available=set(required.to_list() if hasattr(required,'to_list') else required)
 for name,f in content.items():card(name,f,available)
 allnames=set(required)|set(content)
 def fallback(n):
  if n in allnames:return n
  return next((a for a in required if a.rstrip('0123456789')==n.rstrip('0123456789')),required[0])
 sequence=[
 ['hero0','hero1','side1','ident','deep0','swim0','hero2','macro1','hero3'],
 ['macro0','macro2','ident','hero1','side0','macro3','side2','side3'],
 ['deep0','deep1','depth','deep2','pressure','bottom1','side0','deep3'],
 ['swim0','swim1','buoyancy','side1','swim2','swim3','macro2','pressure'],
 ['macro1','compare','hero2','macro0','side3','macro3','compare','side0'],
 ['deep1','limit','macro2','compare','deep2','swim2','limit','bottom1'],
 ['side0','side1','mariana','macro1','side3','hero3','swim1','mariana'],
 ['feed0','feed1','food','feed2','feed3','bottom3','macro3','food'],
 ['deep0','record','deep2','side2','deep3','record','hero1','swim3'],
 ['bait0','bait1','lander','bait2','bait3','deep1','lander','bait0'],
 ['deep0','limit','swim1','bottom1','side0','swim3','deep3','summary'],
 ['hero0','side3','summary','swim3','macro1','sources','deep3','summary','sources']]
 openers=['hero0','macro1','deep0','swim0','macro2','deep1','side1','feed0','deep2','bait0','swim2','hero2']
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mkv'),G/(n+'-overlay.png'),False))
 for n in content:jobs.append((n,G/(n+'.png'),None,True))
 for i,(ch,p) in enumerate(zip(T['chapters'],openers)):
  p=fallback(p);n=f'chapter{i}'
  overlay(n,p,'CÁ ỐC BIỂN SÂU' if i==0 else ch['title']);jobs.append((n,A/(p+'.mkv'),G/(n+'-overlay.png'),False))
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
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==21600 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=D/(base+'.mp4');srt=O/'14-BD-L010.vi.srt';mob=D/(base+'-mobile.mp4')
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',srt,'-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','720',out)
 p=b.probe(out);v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
 assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],a['codec_name'])==(1920,1080,'30/1','h264','aac') and abs(float(p['format']['duration'])-720)<.1 and int(v['nb_frames'])==21600
 thumb=fallback('hero1');tf=P/'thumb-source.txt'
 if tf.exists():thumb=tf.read_text().strip()
 im=ImageOps.fit(Image.open(still(thumb)).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.20)).enhance(1.08).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/230)+220*max(0,(y-420)/300));d.line((0,y,1280,y),fill=(2,15,22,min(235,a)))
 text(d,(48,30),'BÍ ẨN ĐẠI DƯƠNG',27,(179,236,232,255),True);text(d,(48,78),'CÁ ỐC BIỂN SÂU',67,(255,213,132,255),True)
 text(d,(53,596),'SỐNG DƯỚI ÁP SUẤT CỰC LỚN',43,(245,248,244,255),True)
 d.rounded_rectangle((982,646,1248,699),radius=10,fill=(3,20,30,215));text(d,(996,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'14-BD-L010-thumbnail.jpg',quality=94)
 def mobile():
  b.ff('-threads','3','-i',out,'-map','0:v','-map','0:a','-vf',f"scale=960:540:flags=lanczos,subtitles={srt}:force_style='FontName=DejaVu Sans,FontSize=16,Outline=2,Shadow=1,MarginV=12'",'-c:v','libx264','-preset','veryfast','-crf','25','-maxrate','320k','-bufsize','640k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','3','-af','alimiter=limit=0.61:attack=3:release=70:level=false,volume=0.55dB','-c:a','aac','-b:a','112k','-ar','48000','-ac','2','-movflags','+faststart',mob)
  mp=b.probe(mob);mv=next(s for s in mp['streams'] if s['codec_type']=='video');ma=next(s for s in mp['streams'] if s['codec_type']=='audio')
  assert abs(float(mp['format']['duration'])-720)<.1 and (mv['width'],mv['height'],int(mv['nb_frames']),mv['codec_name'],ma['codec_name'])==(960,540,21600,'h264','aac')
  b.ff('-xerror','-err_detect','explode','-threads','2','-i',mob,'-map','0:v','-map','0:a','-f','null','-')
  return mp
 def qa():
  I,peak=b.measure(out);assert abs(I+14)<=.5 and peak<=-1.5,(I,peak)
  b.ff('-xerror','-err_detect','explode','-threads','2','-i',out,'-map','0:v','-map','0:a','-f','null','-')
  for ch in T['chapters']:b.ff('-ss',str(min(ch['start']+6,ch['end']-1)),'-i',out,'-frames:v','1','-vf','scale=640:360',O/(ch['id']+'-still.jpg'))
  return I,peak
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
  m=ex.submit(mobile);q=ex.submit(qa);I,pk=q.result();mp=m.result()
 stamps=re.findall(r'(\d\d:\d\d:\d\d,\d\d\d) --> (\d\d:\d\d:\d\d,\d\d\d)',srt.read_text())
 def secs(s):
  h,m,ss=s.split(':');return int(h)*3600+int(m)*60+float(ss.replace(',','.'))
 ts=[(secs(a),secs(b)) for a,b in stamps];assert len(ts)==T['srt_cues'] and all(a<b for a,b in ts) and all(d<=a for (_,d),(a,_) in zip(ts,ts[1:])) and ts[-1][1]<=720
 for ch in T['chapters'][::2]:b.ff('-ss',str(min(ch['start']+9,ch['end']-1)),'-i',mob,'-frames:v','1',O/(ch['id']+'-mobile.jpg'))
 q={'id':id,'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL HOLD (pending visual inspection and delivery)','duration':720,'width':1920,'height':1080,'fps':30,'frames':21600,'codec':'H264/AAC','master_decode':'PASS','mobile_decode':'PASS','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':pk,'srt_cues':len(ts),'srt_no_overlap':True,'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mob.open('rb'),'sha256').hexdigest(),'mobile_bytes':mob.stat().st_size,'mobile_resolution':'960x540','mobile_duration':float(mp['format']['duration']),'source_resolution':'960x540 @15fps; upscale and repeat frames to 1080p30','render_run':int(os.environ['RENDER_RUN']),'voice_run':int(os.environ['VOICE_RUN']),'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'SV010 repository Liparidae CGI, not exact species-specific reconstruction. Amphipods and lander are illustrative, not field footage. Simplified fins and movement, repeated plates. Pressure and molecular graphics are conceptual, not physical simulations. Full editorial listening/anatomy review pending; no publication.'}
 (O/'14-BD-L010-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()

