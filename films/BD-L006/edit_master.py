from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil,os
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
P=Path(__file__).resolve().parent
import importlib.util
spec=importlib.util.spec_from_file_location('plate_helpers',P/'plate_helpers.py')
b=importlib.util.module_from_spec(spec);spec.loader.exec_module(b)
D=Path(os.environ.get('DELIVERY_DIR',str(P/'delivery')));D.mkdir(parents=True,exist_ok=True)
O=P/'master'; A=P/'plates'; C=O/'clips';G=O/'graphics';C.mkdir(exist_ok=True);G.mkdir(exist_ok=True)
b.O=O;b.P=P;b.A=A;b.C=C;b.G=G
W,H=b.W,b.H; text=b.text;wrap=b.wrap
BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
def rows(d,vals):
 for i,(t,s) in enumerate(vals):
  y=295+i*195
  d.rounded_rectangle((100,y,1820,y+160),radius=18,fill='#173d4b')
  text(d,(140,y+19),t,40,[GOLD,BLUE,WHITE][i],True)
  text(d,(140,y+80),wrap(d,s,36,1620),36,MUTED)
def graphics():
 def card(name,title,kicker,source,vals): b.card(name,title,kicker,source,lambda d:rows(d,vals))
 card('identity','Mực ma cà rồng','VAMPYROTEUTHIS INFERNALIS','Nguồn: MBARI; Monterey Bay Aquarium.', [('Nhóm thân mềm chân đầu','Một nhánh riêng, khác mực ống và bạch tuộc thông thường.'),('Chiều dài tổng','Có thể tới khoảng 30 cm theo hồ sơ MBARI.'),('Môi trường','Giữa cột nước vùng nhiệt đới và ôn đới.')])
 def depth(d):
  x,y,w,h=155,330,430,540
  d.rectangle((x,y,x+w,y+h),fill='#102f46',outline='#6b9da9',width=3)
  d.rectangle((x,y,x+w,y+h*.2),fill='#4c8595')
  d.rectangle((x,y+h*.6,x+w,y+h*.9),fill='#684958')
  for dep in [0,200,600,900,1000]:
   yy=y+dep/1000*h;d.line((x+w,yy,x+w+25,yy),fill=WHITE,width=3);text(d,(x+w+38,yy-15),str(dep)+' m',34,WHITE)
  text(d,(840,380),'600–900 m',92,GOLD,True)
  text(d,(845,520),'Khoảng điển hình theo MBARI',45,WHITE,True)
  text(d,(845,625),'Tầng chạng vạng · vùng nghèo ôxy',37,BLUE)
  text(d,(845,702),'Độ sâu OMZ thay đổi theo khu vực.',36,MUTED)
 b.card('depth','Nơi sống giữa cột nước','PHẠM VI ĐIỂN HÌNH, KHÔNG PHẢI GIỚI HẠN TUYỆT ĐỐI','Nguồn: MBARI Vampire squid. Thước độ sâu khái niệm.',depth)
 def anatomy(d):
  # Frontal illustrative silhouette; show mantle, eyes and paired fins, radial arms on lower margin.
  cx=510;d.ellipse((cx-148,337,cx+148,588),fill='#6b3546',outline='#d09aab',width=4)
  d.polygon([(cx-110,400),(cx-258,438),(cx-148,505)],fill='#8c5663',outline='#d09aab',width=3)
  d.polygon([(cx+110,400),(cx+258,438),(cx+148,505)],fill='#8c5663',outline='#d09aab',width=3)
  d.ellipse((cx-150,520,cx+150,680),fill='#6b3546',outline='#d09aab',width=4)
  for dx in (-94,94):d.ellipse((cx+dx-47,542,cx+dx+47,636),fill='#98c7d6',outline='#dceff1',width=3);d.ellipse((cx+dx-28,562,cx+dx+28,618),fill='#102936')
  pts=[(cx+int((i-3.5)*74),830-abs(i-3.5)*10) for i in range(8)]
  d.polygon([(cx-130,635),*pts,(cx+130,635)],fill='#783a4c',outline='#d09aab',width=3)
  for p in pts:d.line((cx,640,*p),fill='#c08a94',width=5)
  for y,pt,label in [(395,(cx+108,395),'Áo / thân mềm'),(482,(cx+220,446),'Đôi vây'),(574,(cx+122,585),'Mắt lớn, phản xạ đèn'),(676,(cx+180,710),'Màng nối các tay'),(795,(cx+220,800),'Tám tay trong không gian 3D')]:
   d.line([pt,(1010,y),(1190,y)],fill=BLUE,width=4);text(d,(1225,y-20),label,38,WHITE,True)
 b.card('anatomy','Cấu tạo nhìn từ trước','SƠ ĐỒ TỔNG QUÁT · KHÔNG THEO TỈ LỆ','Nguồn: MBARI; Monterey Bay Aquarium. 8 tay phân bố quanh miệng, hình chiếu đơn giản.',anatomy)
 def omz(d):
  x,y,w,h=150,340,550,500;d.rectangle((x,y,x+w,y+h),fill='#16364d',outline='#57828f',width=3)
  # Conceptual profile, explicitly not measured
  pts=[(x+w*.80,y),(x+w*.67,y+h*.18),(x+w*.35,y+h*.43),(x+w*.18,y+h*.61),(x+w*.24,y+h*.78),(x+w*.42,y+h)]
  d.rectangle((x,y+h*.43,x+w,y+h*.76),fill='#604550');d.line(pts,fill=GOLD,width=12)
  text(d,(x+15,y+12),'Cao hơn',31,WHITE);text(d,(x+15,y+h*.56),'OMZ',39,WHITE,True)
  text(d,(840,377),'Ôxy hòa tan giảm',56,GOLD,True);text(d,(845,475),'Phân giải vật chất hữu cơ tiêu thụ ôxy.',37,WHITE)
  text(d,(845,580),'Nước lưu thông bổ sung ôxy.',37,WHITE)
  text(d,(845,692),'Không phải một mức ôxy cố định.',39,BLUE,True)
 b.card('omz','Vùng ôxy cực tiểu (OMZ)','ĐƯỜNG CONG KHÁI NIỆM · KHÔNG CÓ SỐ ĐO','Nguồn: Hoving & Robison (2012); MBARI. Trục dọc biểu diễn độ sâu tương đối.',omz)
 card('energy','Chiến lược ít tiêu hao','THÍCH NGHI SINH LÝ','Nguồn: Seibel et al. 1997; Seibel et al. 1999; MBARI.', [('Trao đổi chất thấp','Nhu cầu ôxy khi hoạt động thường ngày thấp.'),('Hemocyanin','Sắc tố vận chuyển ôxy chứa đồng, có ái lực cao.'),('Kiếm ăn thụ động','Tiết kiệm năng lượng; không đồng nghĩa không cần ôxy.')])
 card('snow','Tuyết biển gồm những gì?','VẬT CHẤT HỮU CƠ CHÌM XUỐNG','Nguồn: Hoving & Robison (2012); MBARI.', [('Mảnh sinh vật phù du','Mẩu xác và vật chất của sinh vật nhỏ.'),('Chất nhầy và phân','Những thành phần có nguồn gốc sinh học.'),('Vai trò','Chuyển chất hữu cơ và năng lượng xuống các vùng nước sâu.')])
 def collect(d):
  for i,(h,s) in enumerate([('1. Vươn sợi','Mẩu vụn bám vào sợi thu thức ăn.'),('2. Kéo sợi lại','Giác bám và chất nhầy tập hợp hạt.'),('3. Chuyển vào miệng','Cirri chuyển vật chất về trung tâm.')]):
   x=100+i*585;d.rounded_rectangle((x,310,x+550,840),radius=18,fill='#173d4b')
   text(d,(x+27,350),h,40,GOLD,True)
   if i==0:
    d.line((x+95,530,x+445,660),fill='#d997a0',width=7)
    for a,z in [(150,555),(230,586),(343,623),(418,646)]:d.ellipse((x+a-10,z-10,x+a+10,z+10),fill=BLUE)
   elif i==1:
    for yy in range(490,635,35):d.arc((x+110,yy,x+430,yy+100),0,180,fill='#cb8b94',width=10)
    for a,z in [(230,560),(260,590),(290,566)]:d.ellipse((x+a-12,z-12,x+a+12,z+12),fill=BLUE)
   else:
    d.ellipse((x+197,510,x+352,665),fill='#6d3748',outline='#d5a4a9',width=10)
    for i2 in range(8):
     import math
     a=i2*math.pi/4;d.line((x+274+110*math.cos(a),587+110*math.sin(a),x+274+44*math.cos(a),587+44*math.sin(a)),fill=BLUE,width=7)
   text(d,(x+27,742),wrap(d,s,31,485),31,WHITE)
 b.card('collect','Thu gom thay vì rượt đuổi','CƠ CHẾ KIẾM ĂN ĐƯỢC QUAN SÁT','Nguồn: Hoving & Robison (2012); MBARI. Hình minh họa các bước, không đo vận tốc.',collect)
 card('filaments','Hai sợi dài, tám tay','CÁC BỘ PHẬN KHÔNG ĐỒNG NHẤT','Nguồn: Hoving & Robison (2012); Monterey Bay Aquarium.', [('Sợi thu thức ăn','Hai sợi mảnh có thể vươn ra và thu lại.'),('Tám tay có màng','Tạo áo choàng bao quanh miệng.'),('Cirri và giác bám','Các phần phụ mềm và chất nhầy giúp chuyển mẩu thức ăn.')])
 card('study','Bằng chứng nghiên cứu năm 2012','HOVING & ROBISON','Nguồn: Proc. Royal Society B 279:4559–4567; DOI 10.1098/rspb.2012.1357.', [('Quan sát ROV','Ghi nhận các sợi và hành vi trong cột nước.'),('Thức ăn','Vật chất hữu cơ, mẩu vụn và sinh vật nhỏ.'),('Kết luận','Cơ chế thu gom giúp giải thích chiến lược sống ở OMZ.')])
 card('cloak','Chiếc áo choàng phòng thủ','ĐỔI HÌNH DẠNG KHI BỊ QUẤY NHIỄU','Nguồn: MBARI; Monterey Bay Aquarium.', [('Tay có màng','Lật ngược có thể phủ lên phần áo.'),('Cirri','Các phần phụ mềm trông như gai, không phải răng.'),('Mục đích','Có thể đánh lạc hướng, không mô phỏng cuộc tấn công thật.')])
 card('light','Hai hiện tượng ánh sáng','PHÁT QUANG KHÁC VỚI PHẢN XẠ','Nguồn: Robison et al. 2003; Monterey Bay Aquarium; MBARI.', [('Mắt','Phản xạ đèn ROV, không phải đèn phát sáng.'),('Đầu tay','Có cơ quan phát sáng xanh sinh học.'),('Chất phát sáng','Có thể được giải phóng để gây nhiễu kẻ săn mồi.')])
 card('carbon','Dòng vật chất từ mặt biển','MẠNG LƯỚI THỨC ĂN VÙNG NƯỚC SÂU','Nguồn: MBARI Vampire squid.', [('Bề mặt','Vật chất hữu cơ được sinh ra ở vùng có ánh sáng.'),('Cột nước','Tuyết biển chìm và được sinh vật thu gom.'),('Cacbon','Một phần vật chất tiếp tục được chuyển đi trong hệ sinh thái.')])
 card('evidence','Đọc đúng bằng chứng','PHÂN BIỆT DỮ KIỆN VÀ MÔ PHỎNG','Nguồn: MBARI; nghiên cứu Hoving & Robison (2012).', [('Đã quan sát','Kiếm ăn, lật màng, phát quang.'),('Không suy rộng','Một cá thể hoặc một đoạn quan sát không đại diện cho mọi hành vi.'),('CGI','Dáng, màu, ánh sáng, động học là minh họa, không phải số đo.')])
 card('summary','Sống nhờ tiết kiệm năng lượng','BA THÍCH NGHI ĐÁNG NHỚ','Nguồn: MBARI; Seibel et al.; Hoving & Robison.', [('Ôxy thấp','Nhu cầu trao đổi chất thấp và hemocyanin thích nghi.'),('Tuyết biển','Thu thức ăn trôi qua bằng sợi mảnh, chất nhầy và cirri.'),('Phòng thủ','Áo choàng lật ngược và ánh sáng sinh học.')])
 card('sources','Nguồn khoa học','TƯ LIỆU ĐỐI CHIẾU','CGI tự dựng · Giọng AI Thiện Minh · URL đầy đủ trong hồ sơ SEO.', [('MBARI và Monterey Bay Aquarium','Hồ sơ sinh vật, hình thái, nơi sống, thức ăn, phát quang.'),('Hoving & Robison (2012); Seibel et al.','Kiếm ăn và sinh lý hô hấp ở vùng ôxy thấp.'),('Robison et al. (2003)','Nghiên cứu phát sáng tại đầu tay.')])
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 if source.startswith('glow'):label='CGI · PHÁT QUANG MINH HỌA / KHÔNG ĐO PHỔ'
 elif source.startswith('cloak'):label='CGI · LẬT ÁO CHOÀNG / CHUYỂN ĐỘNG MINH HỌA'
 elif source.startswith('feed'):label='CGI · SỢI THU THỨC ĂN / KHÔNG ĐO TỈ LỆ'
 elif source.startswith(('squid','macro')):label='CGI · MỰC MA CÀ RỒNG (THAM CHIẾU)'
 elif source.startswith('rov'):label='CGI · ROV THAM CHIẾU, KHÔNG PHẢI TƯ LIỆU'
 else:label='CGI · TUYẾT BIỂN MINH HỌA'
 boxwidth=int(d.textlength(label,font=b.font(30,True)))+65
 d.rounded_rectangle((W-boxwidth-45,40,W-45,106),radius=16,fill=(4,21,32,212),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-14,58),label,30,(226,247,246,255),True)
 if title:
  for y in range(490,H):d.line((0,y,W,y),fill=(2,14,24,int(230*(y-490)/(H-490))))
  text(d,(89,575),'BÍ ẨN ĐẠI DƯƠNG    ·    BD-L006',33,(255,214,144,255),True)
  text(d,(89,645),wrap(d,title,70,1715,True),70,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());graphics()
 allplates=[f'{m}{i}' for m,n in [('squid',8),('macro',4),('feed',4),('cloak',4),('glow',3),('snow',3),('rov',2)] for i in range(n)]
 acceptfile=P/'accepted.json';required=json.loads(acceptfile.read_text()) if acceptfile.exists() else allplates
 cards=['identity','depth','anatomy','omz','energy','snow','collect','filaments','study','cloak','light','carbon','evidence','summary','sources']
 allowed=set(required+cards); assert all((A/(n+'.mp4')).exists() for n in required)
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mp4'),G/(n+'-overlay.png'),False))
 for n in cards:jobs.append((n,G/(n+'.png'),None,True))
 chapters=['squid0','macro0','squid1','squid2','snow0','feed0','cloak0','rov0','squid3']
 def fallback(n,idx=0):
  if n in allowed:return n
  prefix=''.join(x for x in n if not x.isdigit()); candidates=[a for a in required if a.startswith(prefix)]
  if not candidates: return 'depth' if prefix=='water' else 'squid0'
  return candidates[idx%len(candidates)]
 chapters=[fallback(p,i) for i,p in enumerate(chapters)]
 for i,(ch,p) in enumerate(zip(T['chapters'],chapters)):
  n=f'chapter{i}';overlay(n,p,'MỰC MA CÀ RỒNG — Sống giữa vùng ít oxy' if i==0 else ch['title']);jobs.append((n,A/(p+'.mp4'),G/(n+'-overlay.png'),False))
 sequences=[
 ['squid1','cloak0','macro0','squid2','identity','squid3','glow0','squid0'],
 ['identity','squid4','anatomy','macro1','squid5','filaments','macro2','squid6'],
 ['depth','snow0','omz','squid3','snow2','depth','squid1','squid7'],
 ['energy','squid2','macro1','squid4','energy','squid6','feed1','squid0'],
 ['snow','snow1','carbon','snow2','study','feed1','snow0','feed2'],
 ['filaments','feed0','collect','feed2','macro3','feed3','collect','feed1'],
 ['cloak','cloak1','cloak2','light','glow0','glow1','cloak3','glow2'],
 ['carbon','snow1','rov1','evidence','rov0','squid5','snow2','squid7'],
 ['summary','squid0','feed2','cloak0','glow1','sources','squid4','sources']]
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
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==16200 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=O/'10-BD-L006-Muc-ma-ca-rong.mp4'
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',O/'10-BD-L006.vi.srt','-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','540',out)
 pp=b.probe(out);v=next(s for s in pp['streams'] if s['codec_type']=='video')
 print('MASTER',v['nb_frames'],pp['format']['duration'],flush=True)
 assert (v['width'],v['height'],v['r_frame_rate'])==(1920,1080,'30/1') and abs(float(pp['format']['duration'])-540)<.1 and int(v['nb_frames'])==16200
 thumb=fallback('squid0');thumbfile=P/'thumb-source.txt'
 if thumbfile.exists():thumb=thumbfile.read_text().strip()
 im=ImageOps.fit(Image.open(A/(thumb+'-60.jpg')).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.40)).enhance(1.10).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/240)+215*max(0,(y-390)/330));d.line((0,y,1280,y), fill=(2,15,22,min(235,a)))
 d.rounded_rectangle((32,29,330,83),radius=12,fill=(2,29,39,218));text(d,(49,40),'BÍ ẨN ĐẠI DƯƠNG',24,(179,236,232,255),True)
 text(d,(48,88),'MỰC MA CÀ RỒNG',72,(255,213,132,255),True)
 text(d,(51,535),'SỐNG GIỮA VÙNG ÍT OXY',61,(245,248,244,255),True)
 d.rounded_rectangle((980,646,1248,699),radius=9,fill=(3,20,30,212))
 text(d,(997,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'10-BD-L006-thumbnail.jpg',quality=94)
 shutil.copy2(out,D/out.name)
 mobile=D/'10-BD-L006-Muc-ma-ca-rong-mobile.mp4'
 def make_mobile():
  b.ff('-threads','3','-i',out,'-map','0:v','-map','0:a','-vf',f"scale=960:540:flags=lanczos,subtitles={O/'10-BD-L006.vi.srt'}:force_style='FontName=DejaVu Sans,FontSize=17,Outline=2,Shadow=1,MarginV=24'",'-c:v','libx264','-preset','veryfast','-crf','27','-maxrate','300k','-bufsize','600k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','5','-c:a','aac','-b:a','72k','-ar','48000','-ac','2','-movflags','+faststart',mobile)
  mp=b.probe(mobile);assert abs(float(mp['format']['duration'])-540)<.1;mv=next(s for s in mp['streams'] if s['codec_type']=='video');assert(int(mv['nb_frames'])==16200 and mv['width']==960 and mv['height']==540)
  print('MOBILE',mobile.stat().st_size,flush=True);b.ff('-threads','2','-i',mobile,'-map','0:v','-map','0:a','-f','null','-');print('MOBILE_DECODE_PASS',flush=True)
 def qa():
  I,peak=b.measure(out);assert abs(I+14)<=.5 and peak<=-1.5,(I,peak)
  b.ff('-threads','2','-i',out,'-map','0:v','-map','0:a','-f','null','-')
  for ch in T['chapters']:b.ff('-ss',str(min(ch['start']+6,ch['end']-1)),'-i',out,'-frames:v','1','-vf','scale=640:360',O/(ch['id']+'-still.jpg'))
  return I,peak
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
  m=ex.submit(make_mobile);q=ex.submit(qa);I,peak=q.result();m.result()
 q={'id':T['id'],'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL REVIEW REQUIRED','duration':540,'width':1920,'height':1080,'fps':30,'frames':16200,'codec':'H264/AAC','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':peak,'srt_cues':T['srt_cues'],'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mobile.open('rb'),'sha256').hexdigest(),'mobile_bytes':mobile.stat().st_size,'mobile_resolution':'960x540','source_resolution':'960x540 @15fps; upscaled to 1920x1080 and frames duplicated to 30fps','render_run':50818592382,'voice_run':50818242992,'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'Stylized original SV006-referenced CGI from repeated motion plates; mantle, eyes, paired fins, eight webbed arms, cirri and retractile feeding filaments are approximations. No physiological or hydrodynamic simulation. Glow and ROV illustrative, not authentic observations. 540p15 source upscaled; full editorial/listening/anatomy review pending.'}
 (O/'10-BD-L006-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()

