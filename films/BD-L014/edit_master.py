from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil,os,subprocess as sp,re
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
import plate_helpers as b
P=Path(__file__).resolve().parent; root=P.parents[1]; O=P/'master'; A=P/'plates'; G=O/'graphics'; C=O/'clips'; D=P/'delivery'
for x in [O,G,C,D]:x.mkdir(parents=True,exist_ok=True)
W,H=b.W,b.H; text=b.text; wrap=b.wrap; BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
id='BD-L014'; base='18-BD-L014-Bo-chan-deu-khong-lo'
content={
'ident':('Một loài giáp xác biển sâu','hero0',['Bathynomus giganteus.','Không phải côn trùng hay quái vật.','Bộ giáp gồm các tấm đốt xếp nối.'],'NOAA Ocean Exploration · Smithsonian Ocean'),
'depth':('Mẫu nghiên cứu ở Yucatán','deep0',['Nghiên cứu năm 1991: 5 chuyến lấy mẫu.','Vị trí thu mẫu: 349–733 m.','Không phải giới hạn độ sâu toàn loài.'],'Briones-Fourzán & Lozano-Alvarez · JCB 11(3)'),
'body':('Bảy đôi chân đi','armor0',['7 đốt ngực mang 7 đôi chân.','Phần bụng có phần phụ bơi và hô hấp.','Tấm chắn đuôi và phần phụ hai bên.'],'NOAA Ocean Exploration · Sơ đồ giản lược'),
'senses':('Cảm nhận trong bóng tối','antenna0',['Hai đôi râu, một dài và một ngắn.','Dấu hiệu hóa học và tiếp xúc.','NOAA quan sát cá thể bơi rồi đáp đáy (2017).'],'NOAA Ocean Exploration · Aquarium of the Pacific'),
'diet':('Dấu vết trong 158 mẫu ruột','food0',['Cá, động vật chân đầu, giáp xác mười chân.','Ủng hộ vai trò ăn xác và thức ăn đa dạng.','Không xác định mọi mồi sống hay đã chết.'],'Briones-Fourzán & Lozano-Alvarez (1991)'),
'size':('Khi thức ăn khan hiếm','walk0',['Nguồn thức ăn có thể đến không đều.','Có quan sát nhịn ăn lâu trong nuôi.','Khổng lồ hóa: nhiều cơ chế còn được nghiên cứu.'],'Smithsonian Ocean · Aquarium of the Pacific'),
'cycle':('Phân biệt loài và giai đoạn sống','tail0',['Con cái có túi ấp phía bụng.','Manca: đôi chân đi cuối chưa hoàn thiện.','B. vaderi (2025) là loài khác tại vùng biển Việt Nam.'],'Aquarium of the Pacific · Ng et al. ZooKeys (2025)'),
'web':('Nguồn hữu cơ tới đáy','food1',['Xác sinh vật → nguồn dinh dưỡng.','Động vật ăn xác và vi sinh vật chuyển hóa.','Bọ chân đều cũng có thể là thức ăn.'],'Sơ đồ khái niệm · JCB (1991) · Smithsonian Ocean'),
'sources':('Nguồn khoa học và giới hạn','hero2',['Briones-Fourzán & Lozano-Alvarez (1991)','NOAA Ocean Exploration · What is an isopod?','Ng et al. · ZooKeys 1223 (2025)','Aquarium of the Pacific · Smithsonian Ocean'],'CGI minh họa · Không phải tư liệu thực địa')
}
def still(n):return A/(n+'-60.jpg')
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 label='CGI · MINH HỌA BỌ CHÂN ĐỀU'
 if source.startswith('food'):label='CGI · NGUỒN THỨC ĂN MINH HỌA'
 if source.startswith('swim'):label='CGI · CHUYỂN ĐỘNG BƠI MINH HỌA'
 boxwidth=int(d.textlength(label,font=b.font(29,True)))+52
 d.rounded_rectangle((W-boxwidth-42,38,W-42,101),radius=14,fill=(4,21,32,220),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-16,52),label,29,(226,247,246,255),True)
 if title:
  for y in range(520,H):d.line((0,y,W,y),fill=(2,14,24,int(235*(y-520)/(H-520))))
  text(d,(88,565),'BÍ ẨN ĐẠI DƯƠNG   ·   BD-L014',32,(255,214,144,255),True)
  text(d,(88,630),wrap(d,title,64,1720,True),64,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def draw_diagram(name,src):
 im=Image.new('RGB',(840,480),'#102936');d=ImageDraw.Draw(im)
 def arrow(a,b,color=GOLD,width=6):
  import math
  d.line((*a,*b),fill=color,width=width);ang=math.atan2(b[1]-a[1],b[0]-a[0]);d.polygon([b,(b[0]-21*math.cos(ang-.5),b[1]-21*math.sin(ang-.5)),(b[0]-21*math.cos(ang+.5),b[1]-21*math.sin(ang+.5))],fill=color)
 if name=='body':
  # Diagram ventral pairs deliberately countable, not an anatomical dissection.
  x=365;d.ellipse((x-80,50,x+80,126),fill='#b1a7a5',outline=GOLD,width=3)
  for i in range(7):
   y=118+i*33;w=95+int(15*(1-abs(i-3)/3))
   d.rounded_rectangle((x-w,y,x+w,y+30),radius=9,fill='#837a86',outline='#c2bcb6',width=3)
   for s in [-1,1]:
    d.line((x+s*w,y+12,x+s*(w+36),y+8,x+s*(w+54),y+24),fill=BLUE,width=8)
   text(d,(x-8,y+3),str(i+1),20,WHITE,True)
  for i in range(5):
   y=350+i*14;w=81-i*4;d.rounded_rectangle((x-w,y,x+w,y+13),radius=5,fill='#91858c',outline='#c2bcb6')
  d.polygon([(307,419),(423,419),(386,458),(345,458)],fill='#b1a7a5',outline=GOLD)
  for s in [-1,1]:
   d.line((x+s*35,63,x+s*60,30,x+s*91,18),fill=BLUE,width=5)
   d.line((x+s*17,60,x+s*20,24),fill=GOLD,width=5)
  for y,label,pt in [(66,'Đầu, 2 đôi râu',(278,70)),(178,'7 đôi chân\nđi',(211,248)),(386,'Đốt bụng',(285,390))]:
   text(d,(28,y),label,24,WHITE,True);arrow((148,y+64) if '\n' in label else (190,y+32),pt,GOLD,3)
  text(d,(525,415),'Tấm chắn đuôi',23,WHITE,True);arrow((535,449),(420,436),BLUE,4)
 elif name=='depth':
  d.rectangle((34,54,806,430),fill='#173a4c');d.polygon([(30,169),(190,220),(315,295),(480,377),(803,430),(803,459),(30,459)],fill='#605f59')
  d.line((70,74,70,400),fill=BLUE,width=4)
  for y,s in [(82,'0 m'),(220,'349 m'),(360,'733 m')]:
   d.line((64,y,96,y),fill=WHITE,width=3);text(d,(108,y-15),s,27,WHITE,True)
  d.rounded_rectangle((350,229,768,350),radius=15,fill='#1e4050',outline=GOLD,width=3)
  text(d,(373,245),'Khoảng lấy mẫu',29,GOLD,True);text(d,(373,293),'Không phải giới hạn loài',24,WHITE)
  text(d,(35,14),'MẶT BIỂN / SƯỜN ĐÁY MINH HỌA',24,WHITE,True)
 elif name=='web':
  for x,y,w,h,label in [(26,172,225,112,'Xác động vật'),(313,55,232,124,'Bọ chân đều'),(313,309,232,115,'Vi sinh vật'),(606,55,208,124,'Sinh vật ăn mồi')]:
   d.rounded_rectangle((x,y,x+w,y+h),radius=17,fill='#264957',outline=BLUE,width=3)
   text(d,(x+12,y+40),wrap(d,label,25,w-24,True),25,WHITE,True)
  arrow((252,203),(309,116),GOLD);arrow((252,258),(309,365),GOLD);arrow((547,114),(601,114),GOLD)
  text(d,(35,444),'Nhiều tuyến luân chuyển vật chất · không theo tỷ lệ',24,MUTED)
 elif name=='diet':
  labels=['Cá','Mực / chân đầu','Giáp xác']
  for i,z in enumerate(labels):
   y=55+i*122;d.rounded_rectangle((35,y,295,y+80),radius=15,fill='#264957',outline=BLUE,width=2);text(d,(55,y+22),wrap(d,z,24,215,True),24,WHITE,True)
   arrow((295,y+39),(480,200+i*21))
  d.rounded_rectangle((480,130,809,312),radius=20,fill='#4c4b4a',outline=GOLD,width=3)
  text(d,(505,165),'Bọ chân đều',29,GOLD,True);text(d,(505,220),'Nguồn hữu cơ',27,WHITE)
  text(d,(35,435),'Sơ đồ khái niệm · không biểu thị tỷ lệ khẩu phần',24,MUTED)
 else: return ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480))
 return im
def card(name,fields,available):
 title,src,points,source=fields
 if src not in available:src=next((k for k in sorted(available) if k.rstrip('0123456789')==src.rstrip('0123456789')),sorted(available)[0])
 im=b.bg();d=ImageDraw.Draw(im);d.rectangle((0,0,16,H),fill=BLUE)
 text(d,(65,57),'BÍ ẨN ĐẠI DƯƠNG  /  KHÁM PHÁ BIỂN SÂU',31,GOLD,True)
 text(d,(65,116),wrap(d,title,55,1790,True),55,WHITE,True)
 d.line((65,218,1855,218),fill='#41636f',width=3)
 img=draw_diagram(name,src) if name in ('body','depth','diet','web') else ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480));im.paste(img,(66,262));d=ImageDraw.Draw(im)
 d.rectangle((66,262,905,741),outline='#75979d',width=3);text(d,(67,760),'Sơ đồ nguyên lý · không theo tỷ lệ' if name in ('body','depth','diet','web') else 'CGI minh họa · không theo tỷ lệ mẫu thật',28,MUTED)
 x=964;y=280
 for i,p in enumerate(points):
  d.ellipse((x,y+6,x+18,y+24),fill=GOLD)
  q=wrap(d,p,36,820);text(d,(x+38,y),q,36,WHITE)
  y+=len(q.splitlines())*48+40
 text(d,(67,850),wrap(d,source,27,1740),27,MUTED)
 im.save(G/(name+'.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());plan=json.loads((root/'storyboards/BD-L014-plan.json').read_text())
 required=json.loads((P/'accepted.json').read_text())
 assert len(required)>=16 and all((A/(n+'.mkv')).exists() and still(n).exists() for n in required)
 available=set(required.to_list() if hasattr(required,'to_list') else required)
 for name,f in content.items():card(name,f,available)
 allnames=set(required)|set(content)
 def fallback(n):
  if n in allnames:return n
  return next((a for a in required if a.rstrip('0123456789')==n.rstrip('0123456789')),required[0])
 sequence=[
 ['hero0','walk1','ident','armor2','hero2','antenna1','deep1','hero3'],
 ['deep0','deep1','depth','walk0','deep2','hero1','deep3','walk2'],
 ['armor0','walk0','body','armor2','tail0','armor3','walk1','tail1'],
 ['antenna0','antenna1','senses','walk2','swim0','antenna3','swim2','hero1'],
 ['food0','food1','diet','food2','antenna2','food3','walk0','food1'],
 ['walk0','deep2','size','walk3','hero1','deep0','armor1','walk2'],
 ['tail0','armor0','cycle','tail2','hero3','armor3','tail3','antenna2'],
 ['food1','deep1','web','food3','walk3','deep3','hero0','food2'],
 ['hero2','armor1','sources','swim1','walk1','tail1','hero0','sources']]
 openers=['hero0','deep0','armor0','antenna0','food0','walk0','tail0','food1','hero2']
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mkv'),G/(n+'-overlay.png'),False))
 for n in content:jobs.append((n,G/(n+'.png'),None,True))
 for i,(ch,p) in enumerate(zip(T['chapters'],openers)):
  p=fallback(p);n=f'chapter{i}'
  overlay(n,p,'BỌ CHÂN ĐỀU KHỔNG LỒ' if i==0 else ch['title']);jobs.append((n,A/(p+'.mkv'),G/(n+'-overlay.png'),False))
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
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==16200 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=D/(base+'.mp4');srt=O/'18-BD-L014.vi.srt';mob=D/(base+'-mobile.mp4')
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',srt,'-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','540',out)
 p=b.probe(out);v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
 assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],a['codec_name'])==(1920,1080,'30/1','h264','aac') and abs(float(p['format']['duration'])-540)<.1 and int(v['nb_frames'])==16200
 thumb=fallback('hero1');tf=P/'thumb-source.txt'
 if tf.exists():thumb=tf.read_text().strip()
 im=ImageOps.fit(Image.open(still(thumb)).convert('RGB'),(1280,720),bleed=.065);im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.20)).enhance(1.08).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/230)+220*max(0,(y-420)/300));d.line((0,y,1280,y),fill=(2,15,22,min(235,a)))
 text(d,(48,30),'BÍ ẨN ĐẠI DƯƠNG',27,(179,236,232,255),True);text(d,(48,78),'BỌ CHÂN ĐỀU KHỔNG LỒ',56,(255,213,132,255),True)
 text(d,(53,596),'NGƯỜI DỌN DẸP ĐÁY BIỂN',43,(245,248,244,255),True)
 d.rounded_rectangle((982,646,1248,699),radius=10,fill=(3,20,30,215));text(d,(996,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'18-BD-L014-thumbnail.jpg',quality=94)
 def mobile():
  video_args=['-threads','3','-i',str(out),'-map','0:v','-vf',f"scale=960:540:flags=lanczos,subtitles={srt}:force_style='FontName=DejaVu Sans,FontSize=16,Outline=2,Shadow=1,MarginV=12'",'-c:v','libx264','-preset','medium','-b:v','210k','-maxrate','340k','-bufsize','680k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','3','-passlogfile',str(O/'mobile-2pass')]
  b.ff(*video_args,'-pass','1','-an','-f','null','/dev/null')
  b.ff(*video_args,'-pass','2','-map','0:a','-af','volume=0.55dB,alimiter=limit=0.61:attack=3:release=70:level=false,volume=0.55dB','-c:a','aac','-b:a','96k','-ar','48000','-ac','2','-movflags','+faststart',mob)
  mp=b.probe(mob);mv=next(s for s in mp['streams'] if s['codec_type']=='video');ma=next(s for s in mp['streams'] if s['codec_type']=='audio')
  assert abs(float(mp['format']['duration'])-540)<.1 and (mv['width'],mv['height'],int(mv['nb_frames']),mv['codec_name'],ma['codec_name'])==(960,540,16200,'h264','aac')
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
 ts=[(secs(a),secs(b)) for a,b in stamps];assert len(ts)==T['srt_cues'] and all(a<b for a,b in ts) and all(d<=a for (_,d),(a,_) in zip(ts,ts[1:])) and ts[-1][1]<=540
 for ch in T['chapters'][::2]:b.ff('-ss',str(min(ch['start']+9,ch['end']-1)),'-i',mob,'-frames:v','1',O/(ch['id']+'-mobile.jpg'))
 q={'id':id,'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL HOLD (pending visual inspection and delivery)','duration':540,'width':1920,'height':1080,'fps':30,'frames':16200,'codec':'H264/AAC','master_decode':'PASS','mobile_decode':'PASS','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':pk,'srt_cues':len(ts),'srt_no_overlap':True,'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mob.open('rb'),'sha256').hexdigest(),'mobile_bytes':mob.stat().st_size,'mobile_resolution':'960x540','mobile_duration':float(mp['format']['duration']),'source_resolution':'960x540 @15fps; upscale and repeat frames to 1080p30','render_run':int(os.environ['RENDER_RUN']),'voice_run':int(os.environ['VOICE_RUN']),'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'SV014 rig 7 pairs of walking legs, 2 antenna pairs, segmented plates and tail shield; simplified joints and ventral anatomy; no measured gait, foot contacts, swimming pleopods or body-size quantification. Sediment slope and generic fish food prop illustrative, not actual location or recorded feeding. Repeated plates, CGI stylized not photorealistic, full editorial listening/anatomy review pending; no publication.'}
 (O/'18-BD-L014-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()


