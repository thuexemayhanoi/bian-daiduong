from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil,os,subprocess as sp,re
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
import plate_helpers as b
P=Path(__file__).resolve().parent; root=P.parents[1]; O=P/'master'; A=P/'plates'; G=O/'graphics'; C=O/'clips'; D=P/'delivery'
for x in [O,G,C,D]:x.mkdir(parents=True,exist_ok=True)
W,H=b.W,b.H; text=b.text; wrap=b.wrap; BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
id='BD-L016'; base='20-BD-L016-Sua-Atolla'
content={
'ident':('Atolla wyvillei — dạng sứa đĩa','top0',['Chuông thấp, rãnh vòng phân cách vùng trung tâm.','Một xúc tu dài nổi bật; không phải mọi loài.','Hình minh họa, không tỷ lệ mẫu vật.'],'Naturalis · MBARI'),
'depth':('Cột nước tối nơi Atolla sinh sống','drift0',['MBARI ghi nhận chi Atolla: 500–5.000 m.','Thường ở tầng nửa đêm, không giới hạn tuyệt đối.','Ánh đèn quan sát giả lập, không tia nắng.'],'MBARI · NOAA National Ocean Service'),
'body':('Đếm cấu trúc quanh vành chuông','top1',['44 thùy rìa ở dạng điển hình.','22 xúc tu (một dài), 22 cơ quan cảm giác.','Số lượng biến thiên giữa cá thể và loài.'],'Naturalis · Zooplankton of the South Atlantic Ocean'),
'trailer':('Chiếc xúc tu kéo dài','hero1',['Có thể tới 6 lần đường kính chuông ở chi Atolla.','Giả thuyết bắt mồi, được quan sát hỗ trợ.','Không phải số đo của mẫu CGI.'],'MBARI · Deep-sea crown jelly'),
'species':('Một chi, nhiều hình dạng','macro1',['A. wyvillei: thường có xúc tu kéo dài.','A. reynoldsi (2022): không có xúc tu dài điển hình.','Không dùng một mẫu để định danh mọi loài.'],'Matsumoto et al. · Animals (2022)'),
'light':('Vùng phát sáng ngoài rãnh','wave1',['Chớp tại chỗ hoặc sóng lan trên mô.','Vùng trung tâm không có tế bào phát quang.','Không minh họa xúc tu như dải đèn sáng.'],'Herring & Widder · Marine Biology (2004 online)'),
'wavecard':('Làn sóng lan quanh vành','wave2',['Có thể chia thành hai hướng ở chân xúc tu/rãnh.','Kích thích lặp: tốc độ thay đổi, có thể giảm.','Mô phỏng chậm, không phải tốc độ đo.'],'Herring & Widder · Marine Biology (2004 online)'),
'alarm':('Giả thuyết: chuông báo động','wave3',['A: sứa bị phát hiện; B: sinh vật săn mồi.','C: sinh vật lớn hơn có thể bị thu hút.','Sứa có thoát được không? Cần kiểm chứng.'],'Widder · Oceanography (2007)'),
'ejelly':('Eye-in-the-Sea: mồi đèn mô phỏng','wave1',['Gulf of Mexico, 2004: mồi đèn kiểu vòng sáng.','Một con mực chưa định danh ghi hình sau 86 giây.','Quan sát thiết bị ≠ chứng minh sứa sống sót.'],'Widder · Oceanography (2007), Fig. 3'),
'sources':('Nguồn khoa học và giới hạn','hero2',['Herring & Widder (2004 online); Naturalis; MBARI.','Matsumoto et al. (2022); Widder (2007); NOAA.','CGI mô phỏng, không tư liệu thực địa; HOLD biên tập.'],'Xem đầy đủ URL/DOI trong hồ sơ nguồn')
}
def still(n):
 return A/(n+('-30.jpg' if n.startswith(('flash','wave','multi')) else '-60.jpg'))
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 label='CGI · ATOLLA WYVILLEI'
 if source.startswith('prey'):label='CGI · PHÙ DU MINH HỌA'
 if source.startswith(('flash','wave','multi')):label='CGI · MÔ PHỎNG TÍN HIỆU'
 boxwidth=int(d.textlength(label,font=b.font(29,True)))+52
 d.rounded_rectangle((W-boxwidth-42,38,W-42,101),radius=14,fill=(4,21,32,220),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-16,52),label,29,(226,247,246,255),True)
 if title:
  for y in range(520,H):d.line((0,y,W,y),fill=(2,14,24,int(235*(y-520)/(H-520))))
  text(d,(88,565),'BÍ ẨN ĐẠI DƯƠNG   ·   BD-L016',32,(255,214,144,255),True)
  text(d,(88,630),wrap(d,title,64,1720,True),64,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def draw_diagram(name,src):
 import math
 im=Image.new('RGB',(840,480),'#102936');d=ImageDraw.Draw(im)
 def arrow(a,b,color=GOLD,width=5):
  d.line((*a,*b),fill=color,width=width);ang=math.atan2(b[1]-a[1],b[0]-a[0]);d.polygon([b,(b[0]-18*math.cos(ang-.5),b[1]-18*math.sin(ang-.5)),(b[0]-18*math.cos(ang+.5),b[1]-18*math.sin(ang+.5))],fill=color)
 def box(x,y,w,h,st,sz=27,color=BLUE):
  d.rounded_rectangle((x,y,x+w,y+h),radius=12,fill='#254453',outline=color,width=3)
  q=wrap(d,st,sz,w-24,True);text(d,(x+12,y+(h-len(q.splitlines())*(sz+5))/2),q,sz,WHITE,True)
 def bell(cx,cy,rad,signal=False):
  d.ellipse((cx-rad,cy-rad,cx+rad,cy+rad),fill='#613a44',outline='#bc757c',width=4)
  d.ellipse((cx-rad*.58,cy-rad*.58,cx+rad*.58,cy+rad*.58),fill='#352c3b',outline=GOLD,width=3)
  for i in range(44):
   a=(i+.5)*2*math.pi/44; x=cx+rad*.91*math.cos(a);y=cy+rad*.91*math.sin(a)
   d.ellipse((x-6,y-6,x+6,y+6),fill=BLUE if signal and i<30 else '#b97579')
 if name=='depth':
  for y in range(34,438):
   u=(y-34)/404;d.line((45,y,795,y),fill=(int(30-24*u),int(92-74*u),int(118-94*u)))
  for yy,label in [(35,'Mặt nước'),(107,'200 m'),(177,'1.000 m'),(407,'5.000 m')]:
   d.line((49,yy,790,yy),fill='#90aeb8',width=2);text(d,(57,yy+4),label,24,WHITE,True)
  d.rounded_rectangle((526,130,575,406),radius=18,fill='#6c9ba9',outline=BLUE,width=4);text(d,(588,190),'500–5.000 m',27,GOLD,True);text(d,(588,225),'Chi Atolla',24,WHITE)
  text(d,(240,286),'TẦNG NỬA ĐÊM',27,WHITE,True);text(d,(225,443),'Sơ đồ độ sâu không theo tỷ lệ',23,MUTED)
 elif name=='body':
  cx,cy=254,225;rad=159;bell(cx,cy,rad)
  for i in range(22):
   a=i*2*math.pi/22;c=math.cos(a);s=math.sin(a);d.line((cx+148*c,cy+148*s,cx+192*c,cy+192*s),fill=BLUE,width=4)
   a+=math.pi/22;x=cx+163*math.cos(a);y=cy+163*math.sin(a);d.ellipse((x-5,y-5,x+5,y+5),fill=GOLD)
  for y,col,st in [(95,'#b97579','44 thùy'),(179,BLUE,'22 xúc tu'),(262,GOLD,'22 cơ quan cảm giác')]:
   d.ellipse((494,y+5,518,y+29),fill=col);text(d,(532,y),wrap(d,st,29,285,True),29,WHITE,True)
  text(d,(45,443),'Sơ đồ nhìn từ trên · không theo tỷ lệ',24,MUTED)
 elif name=='light':
  bell(245,224,166,True)
  text(d,(449,103),'VÙNG TRUNG TÂM',29,GOLD,True);text(d,(449,149),'Không phát sáng',26,WHITE);arrow((447,174),(351,207))
  text(d,(450,243),'VÙNG NGOÀI RÃNH',29,BLUE,True);text(d,(450,289),'Chớp/sóng quanh vành',26,WHITE);arrow((439,286),(374,309),BLUE)
  text(d,(56,442),'Mô phỏng vị trí, không phải phép đo cường độ',23,MUTED)
 elif name=='wavecard':
  for i,(x,label) in enumerate([(170,'1. Kích thích'),(420,'2. Lan vào rãnh'),(670,'3. Hai hướng')]):
   bell(x,218,102)
   for j in range(1 if i==0 else 9 if i==1 else 22):
    a=(j-(0 if i==0 else 4 if i==1 else 11))*math.pi/22
    d.ellipse((x+95*math.cos(a)-6,218+95*math.sin(a)-6,x+95*math.cos(a)+6,218+95*math.sin(a)+6),fill=BLUE)
   text(d,(x-105,345),label,23,WHITE,True)
  arrow((277,218),(310,218));arrow((527,218),(560,218))
  text(d,(55,442),'Sơ đồ minh họa diễn tiến, không theo thời gian đo',22,MUTED)
 elif name=='alarm':
  box(33,52,232,110,'A · Sứa phát sáng',29);box(308,52,232,110,'B · Kẻ săn mồi',29);box(575,52,232,110,'C · Sinh vật lớn hơn',26,GOLD)
  arrow((267,106),(305,106));arrow((574,107),(543,107),BLUE)
  arrow((684,168),(684,221),BLUE);box(210,252,492,135,'Cơ hội thoát cho A ?',34,GOLD)
  text(d,(42,438),'GIẢ THUYẾT · chưa chứng minh mọi trường hợp',25,GOLD,True)
 elif name=='ejelly':
  bell(190,216,121,True);text(d,(65,359),'Mồi đèn mô phỏng',25,WHITE,True)
  arrow((330,216),(483,216),BLUE);box(487,115,327,205,'Máy quay ghi một con mực chưa định danh',30)
  text(d,(334,160),'86 giây',25,GOLD,True);text(d,(47,438),'Quan sát thiết bị · không phải sứa thật',25,MUTED)
 else:return ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480))
 return im
def card(name,fields,available):
 title,src,points,source=fields
 if src not in available:src=next((k for k in sorted(available) if k.rstrip('0123456789')==src.rstrip('0123456789')),sorted(available)[0])
 im=b.bg();d=ImageDraw.Draw(im);d.rectangle((0,0,16,H),fill=BLUE)
 text(d,(65,57),'BÍ ẨN ĐẠI DƯƠNG  /  KHÁM PHÁ BIỂN SÂU',31,GOLD,True)
 text(d,(65,116),wrap(d,title,55,1790,True),55,WHITE,True)
 d.line((65,218,1855,218),fill='#41636f',width=3)
 img=draw_diagram(name,src) if name in ('body','depth','light','wavecard','alarm','ejelly') else ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480));im.paste(img,(66,262));d=ImageDraw.Draw(im)
 d.rectangle((66,262,905,741),outline='#75979d',width=3);text(d,(67,760),'Sơ đồ nguyên lý · không theo tỷ lệ' if name in ('body','depth','light','wavecard','alarm','ejelly') else 'CGI minh họa · không theo tỷ lệ mẫu thật',28,MUTED)
 x=964;y=280
 for i,p in enumerate(points):
  d.ellipse((x,y+6,x+18,y+24),fill=GOLD)
  q=wrap(d,p,36,820);text(d,(x+38,y),q,36,WHITE)
  y+=len(q.splitlines())*48+40
 text(d,(67,850),wrap(d,source,27,1740),27,MUTED)
 im.save(G/(name+'.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());plan=json.loads((root/'storyboards/BD-L016-plan.json').read_text())
 required=json.loads((P/'accepted.json').read_text())
 assert len(required)>=24 and all((A/(n+'.mkv')).exists() and still(n).exists() for n in required)
 available=set(required.to_list() if hasattr(required,'to_list') else required)
 for name,f in content.items():card(name,f,available)
 allnames=set(required)|set(content)
 def fallback(n):
  if n in allnames:return n
  return next((a for a in required if a.rstrip('0123456789')==n.rstrip('0123456789')),required[0])
 sequence=[x['source_sequence'] for x in plan['chapters']]
 openers=[x[0] for x in sequence]
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mkv'),G/(n+'-overlay.png'),False))
 for n in content:jobs.append((n,G/(n+'.png'),None,True))
 for i,(ch,p) in enumerate(zip(T['chapters'],openers)):
  p=fallback(p);n=f'chapter{i}'
  overlay(n,p,'SỨA ATOLLA' if i==0 else ch['title']);jobs.append((n,A/(p+'.mkv'),G/(n+'-overlay.png'),False))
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
 out=D/(base+'.mp4');srt=O/'20-BD-L016.vi.srt';mob=D/(base+'-mobile.mp4')
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',srt,'-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','480',out)
 p=b.probe(out);v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
 assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],a['codec_name'])==(1920,1080,'30/1','h264','aac') and abs(float(p['format']['duration'])-480)<.1 and int(v['nb_frames'])==14400
 thumb=fallback('hero1');tf=P/'thumb-source.txt'
 if tf.exists():thumb=tf.read_text().strip()
 im=ImageOps.fit(Image.open(still(thumb)).convert('RGB'),(1280,720),bleed=.065);im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.20)).enhance(1.08).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/230)+220*max(0,(y-420)/300));d.line((0,y,1280,y),fill=(2,15,22,min(235,a)))
 text(d,(48,30),'BÍ ẨN ĐẠI DƯƠNG',27,(179,236,232,255),True);text(d,(48,78),'SỨA ATOLLA',56,(255,213,132,255),True)
 text(d,(53,596),'CHUÔNG BÁO ĐỘNG BIỂN SÂU',43,(245,248,244,255),True)
 d.rounded_rectangle((982,646,1248,699),radius=10,fill=(3,20,30,215));text(d,(996,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'20-BD-L016-thumbnail.jpg',quality=94)
 def mobile():
  video_args=['-threads','3','-i',str(out),'-map','0:v','-vf',f"scale=960:540:flags=lanczos,subtitles={srt}:force_style='FontName=DejaVu Sans,FontSize=16,Outline=2,Shadow=1,MarginV=12'",'-c:v','libx264','-preset','medium','-b:v','235k','-maxrate','410k','-bufsize','820k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','3','-passlogfile',str(O/'mobile-2pass')]
  b.ff(*video_args,'-pass','1','-an','-f','null','/dev/null')
  b.ff(*video_args,'-pass','2','-map','0:a','-af','volume=0.55dB,alimiter=limit=0.61:attack=3:release=70:level=false,volume=0.55dB','-c:a','aac','-b:a','96k','-ar','48000','-ac','2','-movflags','+faststart',mob)
  mp=b.probe(mob);mv=next(s for s in mp['streams'] if s['codec_type']=='video');ma=next(s for s in mp['streams'] if s['codec_type']=='audio')
  assert abs(float(mp['format']['duration'])-480)<.1 and (mv['width'],mv['height'],int(mv['nb_frames']),mv['codec_name'],ma['codec_name'])==(960,540,14400,'h264','aac')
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
 ts=[(secs(a),secs(b)) for a,b in stamps];assert len(ts)==T['srt_cues'] and all(a<b for a,b in ts) and all(d<=a for (_,d),(a,_) in zip(ts,ts[1:])) and ts[-1][1]<=480
 for ch in T['chapters'][::2]:b.ff('-ss',str(min(ch['start']+9,ch['end']-1)),'-i',mob,'-frames:v','1',O/(ch['id']+'-mobile.jpg'))
 q={'id':id,'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL HOLD (pending visual inspection and delivery)','duration':480,'width':1920,'height':1080,'fps':30,'frames':14400,'codec':'H264/AAC','master_decode':'PASS','mobile_decode':'PASS','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':pk,'srt_cues':len(ts),'srt_no_overlap':True,'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mob.open('rb'),'sha256').hexdigest(),'mobile_bytes':mob.stat().st_size,'mobile_resolution':'960x540','mobile_duration':float(mp['format']['duration']),'source_resolution':'960x540 @15fps; upscale and repeat frames to 1080p30','render_run':int(os.environ['RENDER_RUN']),'voice_run':int(os.environ['VOICE_RUN']),'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(set(sh['source'] for sh in shots if sh['source'] in required)),'accepted_motion_plates':len(required),'limitations':'SV016 repository Atolla wyvillei-type rig corrected to 22 tentacles (one elongated), 44 lappets and 22 stylized sensory markers. Central disk stays non-emitting; conceptual slow outer-rim waves at groove, tentacle bases and lappets. Not quantitative anatomy, hydrodynamics, measured light intensity/rate or actual filmed attack. 8s plates reused; no strobe. Full editorial anatomy, listening, pronunciation and motion review pending; no publication.'}
 (O/'20-BD-L016-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()


