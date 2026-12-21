from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
P=Path(__file__).resolve().parent
import os
import plate_helpers as b
DELIVERY=Path(os.environ.get('DELIVERY_DIR',P/'delivery')).resolve();DELIVERY.mkdir(parents=True,exist_ok=True)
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
 def size(d):
  d.rounded_rectangle((100,300,1820,830),radius=25,fill='#173d4b')
  x0,x1,y=200,1720,570
  d.line((x0,y,x1,y),fill=WHITE,width=6)
  for i in range(16):
   x=x0+(x1-x0)*i/15;d.line((x,y-22 if i%5==0 else y-10,x,y+21),fill=WHITE,width=3)
   if i%5==0:text(d,(x-12,y+39),str(i),40,WHITE,True)
  d.rounded_rectangle((x0,424,x1,506),radius=20,fill=BLUE)
  text(d,(x0,333),'Tối đa 15 cm theo hồ sơ MBARI',52,BLUE,True);text(d,(1640,653),'cm',37,MUTED)
  text(d,(x0,719),'Mô hình không phải số đo mẫu vật.',44,GOLD)
 b.card('size','Nhỏ hơn vẻ ngoài','MACROPINNA MICROSTOMA','Nguồn: MBARI và Monterey Bay Aquarium. Thước đo theo chiều dài tối đa hồ sơ.',size)
 b.card('identity','Nhận diện cá mắt thùng','ĐẶC ĐIỂM HÌNH THÁI','Nguồn: MBARI, Monterey Bay Aquarium. Chất liệu và tỷ lệ CGI chỉ tham chiếu.',lambda d:rows(d,[('Đầu','Vòm trong suốt chứa dịch; hai mắt hình ống ở bên trong.'),('Cơ quan ngửi','Hai chấm phía trên miệng là nares, không phải mắt.'),('Thân và vây','Thân sẫm, vây lớn và dẹt; thích nghi với giữ vị trí giữa nước.')]))
 def depth(d):
  x,y,w,h=142,320,370,500
  for a,z,col in [(0,200,'#568eac'),(200,1000,'#235275')]:
   d.rectangle((x,y+h*a/1000,x+w,y+h*z/1000),fill=col,outline='#7d9dac',width=2)
  for dep in [0,200,1000]:
   yy=y+h*dep/1000;d.line((x+w,yy,x+w+30,yy),fill=WHITE,width=3);text(d,(x+w+43,yy-19),f'{dep:,}'.replace(',','.')+' m',32,WHITE)
  for a,z,off,c in [(460,800,110,GOLD),(600,800,242,BLUE)]:
   y1=y+h*a/1000;y2=y+h*z/1000;d.line((x+off,y1,x+off,y2),fill=c,width=13)
   for yy in (y1,y2):d.line((x+off-25,yy,x+off+25,yy),fill=c,width=6)
  text(d,(740,328),'200–1.000 m',48,WHITE,True);text(d,(740,393),'Tầng chạng vạng',34,MUTED)
  text(d,(740,505),'460–800 m',50,GOLD,True);text(d,(740,570),'Phạm vi theo MBARI',36,WHITE)
  text(d,(740,668),'600–800 m',50,BLUE,True);text(d,(740,737),'Đông bắc Thái Bình Dương · Monterey Bay Aquarium',32,WHITE)
 b.card('depth','Hai khoảng độ sâu','THƯỚC TUYẾN TÍNH · KHÔNG VẼ ĐÁY','Nguồn: MBARI, Monterey Bay Aquarium, NOAA. Hai hồ sơ có phạm vi mô tả khác nhau.',depth)
 def silhouette(d):
  d.rounded_rectangle((100,310,1820,840),radius=22,fill='#183c50')
  for i in range(1,8):
   x=130+i*202; d.line((x,350,x-65,525),fill='#597e8f',width=3)
  d.ellipse((865,395,1040,445),fill='#0f2533');d.polygon([(1035,419),(1110,382),(1110,458)],fill='#0f2533')
  d.polygon([(710,728),(840,671),(1070,678),(1200,711),(1300,655),(1300,797),(1200,745),(1040,775),(840,775)],fill='#0b2230')
  d.ellipse((722,648,873,741),fill='#4b797b',outline=BLUE,width=5);d.ellipse((762,663,801,701),fill='#95d275')
  d.line((784,663,956,451),fill=GOLD,width=6);d.polygon([(956,451),(925,466),(952,487)],fill=GOLD)
  text(d,(140,363),'Ánh sáng yếu từ trên',38,WHITE,True);text(d,(1185,389),'Hình bóng mục tiêu',36,GOLD,True)
  text(d,(180,747),'Hướng nhìn lên',40,BLUE,True)
 b.card('silhouette','Phát hiện bóng trong nước','SƠ ĐỒ KHÁI NIỆM','Nguồn: MBARI; tia và hình bóng minh họa, không mô phỏng phổ sáng hoặc độ nhạy thực.',silhouette)
 def anatomy(d):
  d.rounded_rectangle((100,310,1820,840),radius=22,fill='#173d4b')
  d.ellipse((300,462,1370,755),fill='#0c2531',outline='#708d95',width=5)
  d.polygon([(1295,600),(1555,479),(1555,773),(1295,661)],fill='#607f80')
  d.ellipse((280,391,812,699),fill='#3a676e',outline=BLUE,width=6)
  d.rounded_rectangle((515,490,620,624),radius=20,fill='#5b906e',outline='#9fceb1',width=5)
  d.ellipse((505,455,630,530),fill='#a5dc86',outline='#d9edc8',width=5)
  d.ellipse((320,576,360,607),fill='#0c222d',outline=GOLD,width=4)
  d.line((303,643,403,658),fill=WHITE,width=6)
  for pts,col in [([(568,455),(650,370),(910,370)],GOLD), ([(324,591),(190,560),(145,560)],BLUE), ([(380,645),(185,745),(145,745)],WHITE), ([(796,444),(875,477),(1025,477)],BLUE)]:
   d.line(pts,fill=col,width=5)
  text(d,(930,349),'Mắt hình ống',39,GOLD,True)
  text(d,(145,516),'Nares',38,BLUE,True)
  text(d,(145,770),'Miệng',38,WHITE,True)
  text(d,(1050,460),'Vòm chứa dịch',38,BLUE,True)
 b.card('anatomy','Đâu mới là đôi mắt?','SƠ ĐỒ BÊN THÂN · KHÔNG THEO TỶ LỆ','Nguồn: MBARI (2009); một mắt nhìn từ bên, hai mắt thật nằm cạnh nhau trong vòm.',anatomy)
 def rotation(d):
  for i,(label,angle,col) in enumerate([('NHÌN LÊN',0,BLUE),('NHÌN VỀ TRƯỚC',1,GOLD)]):
   x=100+880*i
   d.rounded_rectangle((x,302,x+830,850),radius=23,fill='#173d4b')
   text(d,(x+40,334),label,40,col,True)
   cx=x+395;cy=660
   d.ellipse((cx-220,cy-235,cx+208,cy+105),fill='#2f5862',outline=BLUE,width=5)
   if not angle:
    d.rounded_rectangle((cx-49,cy-104,cx+49,cy+32),radius=18,fill='#659c7a')
    d.ellipse((cx-62,cy-142,cx+62,cy-62),fill='#a1d887')
    d.line((cx,cy-142,cx,cy-240),fill=col,width=8);d.polygon([(cx,cy-240),(cx-21,cy-203),(cx+21,cy-203)],fill=col)
   else:
    d.rounded_rectangle((cx-25,cy-48,cx+117,cy+47),radius=18,fill='#659c7a')
    d.ellipse((cx+83,cy-60,cx+165,cy+60),fill='#a1d887')
    d.line((cx+165,cy,cx+330,cy),fill=col,width=8);d.polygon([(cx+330,cy),(cx+290,cy-21),(cx+290,cy+21)],fill=col)
   d.ellipse((cx+178,cy+58,cx+205,cy+80),fill='#142f3a')
   text(d,(x+44,787),'Đường nhìn minh họa',32,MUTED)
 b.card('rotation','Mắt đổi hướng bên trong vòm','HAI TƯ THẾ · KHÔNG ĐO GÓC','Nguồn: Robison & Reisenbichler (2008), MBARI. Không diễn tả trường nhìn đo thực tế.',rotation)
 b.card('shield','Vai trò của vòm trong','DỮ KIỆN VÀ GIẢ THUYẾT','Nguồn: MBARI (2009); Copeia 2008(4):780–784.',lambda d:rows(d,[('Quan sát','Vòm chứa dịch bao quanh mắt, còn nguyên ở các quan sát tại chỗ.'),('Giả thuyết','Tấm chắn có thể giúp bảo vệ mắt khỏi xúc tu sinh vật khác.'),('Hạn chế','Không phải lớp kính cứng; chưa chứng minh mọi lần tiếp xúc đều an toàn.')]))
 b.card('light','Màu xanh của thấu kính','THỊ GIÁC VÙNG NƯỚC TỐI','Nguồn: MBARI. Hình ảnh màu dưới ánh đèn robot không chứng minh cá tự phát sáng.',lambda d:rows(d,[('Ánh sáng từ trên','Tầng chạng vạng còn nhận ánh sáng mặt trời rất yếu.'),('Ánh sáng sinh học','Một số sinh vật tạo ánh sáng để che hình bóng.'),('Thấu kính xanh','Hỗ trợ phân biệt các tín hiệu sáng theo hồ sơ MBARI.')]))
 b.card('diet','Thức ăn nhỏ giữa cột nước','ZOOPLANKTON','Nguồn: MBARI và Monterey Bay Aquarium. Không tái hiện hành vi săn mồi thật.',lambda d:rows(d,[('Hồ sơ thức ăn','Động vật phù du gồm giáp xác và siphonophore.'),('Giả thuyết','Có thể lấy sinh vật nhỏ mắc trong xúc tu siphonophore.'),('Giới hạn','Không suy rộng một giả thuyết thành hành vi của mọi cá thể.')]))
 b.card('fins','Giữ vị trí giữa nước','VÂY LỚN, DẸT','Nguồn: MBARI. Không mô phỏng năng lượng hay tốc độ thực.',lambda d:rows(d,[('Tư thế','Thường được quan sát nằm ngang, mắt hướng lên.'),('Vây','Vây lớn và dẹt hỗ trợ giữ vị trí, điều chỉnh chính xác.'),('Quan sát','Mô hình chuyển động chậm giải thích nguyên lý, không phải quỹ đạo đo thật.')]))
 def timeline(d):
  d.line((210,602,1710,602),fill=BLUE,width=10)
  for x,y,s,desc in [(260,430,'1939','Mô tả loài'),(960,430,'2008','Nghiên cứu Copeia'),(1660,430,'2009','MBARI giới thiệu')]:
   d.ellipse((x-20,581,x+20,623),fill=GOLD);tw=d.textlength(s,font=b.font(57,True));text(d,(x-tw/2,y),s,57,GOLD,True);tw=d.textlength(desc,font=b.font(33,True));text(d,(x-tw/2,675),desc,33,WHITE,True)
  text(d,(190,810),'Bài báo và thông báo phổ biến là hai mốc khác nhau.',39,MUTED)
 b.card('history','Ba mốc nghiên cứu','DÒNG THỜI GIAN · KHÔNG THEO TỶ LỆ','Nguồn: MBARI 23/02/2009; Robison & Reisenbichler, Copeia 2008(4).',timeline)
 b.card('evidence','Bằng chứng cá sống','GHI NHẬN ROV VÀ BỂ TRÊN TÀU','Nguồn: MBARI (2009) và bài báo Copeia (2008).',lambda d:rows(d,[('600–800 m','Khoảng độ sâu của các quan sát ngoài khơi miền trung California.'),('744 m','Một khung hình được chú thích trong bài nghiên cứu.'),('Quan sát trên tàu','Cá sống vài giờ; ghi nhận mắt xoay khi cơ thể thay đổi tư thế.')]))
 b.card('limits','Điều đã biết và còn mở','DỮ KIỆN KHÁC VỚI SUY ĐOÁN','Mô hình SV003 tham chiếu; không đo góc mắt, vùng nhìn hoặc khúc xạ thực.',lambda d:rows(d,[('Đã biết','Mắt hình ống có thể đổi hướng trong vòm chứa dịch.'),('Giả thuyết','Vai trò bảo vệ mắt; cách lấy mồi từ xúc tu.'),('Chưa đo','Không suy ra khoảng nhìn, trường nhìn hay năng lượng từ CGI.')]))
 b.card('sources','Nguồn khoa học của phim','TƯ LIỆU ĐỐI CHIẾU','CGI tự dựng · giọng AI Thiện Minh · URL đầy đủ trong hồ sơ SEO.',lambda d:rows(d,[('MBARI & Monterey Bay Aquarium','Hồ sơ loài Macropinna microstoma và hành vi thị giác.'),('Robison & Reisenbichler','Copeia 2008(4): 780–784 · DOI 10.1643/CG-07-082.'),('NOAA Ocean Exploration','Phân tầng ánh sáng của đại dương.')]))
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 if source.startswith(('barrel','macro','eyes')):label='CGI · CÁ MẮT THÙNG (THAM CHIẾU)'
 elif source.startswith('prey'):label='CGI · SINH VẬT THAM CHIẾU, KHÔNG PHẢI CẢNH SĂN THẬT'
 elif source.startswith('rov'):label='CGI · ROV THAM CHIẾU, KHÔNG PHẢI THIẾT BỊ THẬT'
 else:label='CGI · MÔI TRƯỜNG CỘT NƯỚC'
 boxwidth=int(d.textlength(label,font=b.font(30,True)))+65
 d.rounded_rectangle((W-boxwidth-45,40,W-45,106),radius=16,fill=(4,21,32,212),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-14,58),label,30,(226,247,246,255),True)
 if title:
  for y in range(490,H):d.line((0,y,W,y),fill=(2,14,24,int(230*(y-490)/(H-490))))
  text(d,(89,575),'BÍ ẨN ĐẠI DƯƠNG    ·    BD-L003',33,(255,214,144,255),True)
  text(d,(89,645),wrap(d,title,70,1715,True),70,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());graphics()
 allplates=[f'barrel{i}' for i in range(12)]+[f'macro{i}' for i in range(6)]+[f'eyes{i}' for i in range(4)]+[f'prey{i}' for i in range(4)]+[f'rov{i}' for i in range(3)]
 acceptfile=P/'accepted.json'; required=json.loads(acceptfile.read_text()) if acceptfile.exists() else allplates
 cards=['size','identity','depth','silhouette','anatomy','rotation','shield','light','diet','fins','history','evidence','limits','sources']
 allowed=set(required+cards); assert all((A/(n+'.mp4')).exists() for n in required)
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mp4'),G/(n+'-overlay.png'),False))
 for n in cards:jobs.append((n,G/(n+'.png'),None,True))
 chapters=['barrel0','barrel1','barrel2','macro1','eyes0','macro2','barrel7','rov0','barrel9']
 def fallback(n,idx=0):
  if n in allowed:return n
  prefix=''.join(x for x in n if not x.isdigit()); candidates=[a for a in required if a.startswith(prefix)]
  if not candidates: return 'depth' if prefix=='water' else 'barrel0'
  return candidates[idx%len(candidates)]
 chapters=[fallback(p,i) for i,p in enumerate(chapters)]
 for i,(ch,p) in enumerate(zip(T['chapters'],chapters)):
  n=f'chapter{i}';overlay(n,p,'CÁ MẮT THÙNG — Nhìn qua chiếc đầu trong suốt' if i==0 else ch['title']);jobs.append((n,A/(p+'.mp4'),G/(n+'-overlay.png'),False))
 sequences=[
 ['barrel0','macro1','barrel3','macro2','identity','barrel8','macro4','barrel1','limits','barrel5'],
 ['size','barrel2','identity','barrel4','macro0','barrel6','size','barrel10','barrel7','identity','barrel11'],
 ['depth','barrel1','silhouette','barrel2','depth','barrel5','silhouette','barrel8','macro5','depth','barrel6','barrel4'],
 ['anatomy','macro1','macro2','shield','macro3','anatomy','macro4','macro5','shield','macro0','barrel9','macro1','identity','macro3'],
 ['rotation','eyes0','eyes1','rotation','eyes2','macro1','eyes3','rotation','barrel4','eyes0','eyes2','macro5','limits','eyes1'],
 ['light','macro2','prey0','silhouette','prey1','diet','prey2','barrel5','prey3','diet','light','macro3','barrel9'],
 ['fins','barrel7','barrel3','barrel4','fins','barrel6','barrel10','macro0','barrel2','fins','barrel5','barrel11'],
 ['history','rov1','evidence','rov2','macro3','evidence','barrel4','rov0','history','barrel5','evidence','limits','rov2'],
 ['limits','barrel2','rotation','macro4','limits','barrel9','sources','barrel1','sources','barrel7','macro0','barrel3']]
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
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==23400 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=O/'07-BD-L003-Ca-mat-thung.mp4'
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',O/'07-BD-L003.vi.srt','-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','780',out)
 pp=b.probe(out);v=next(s for s in pp['streams'] if s['codec_type']=='video')
 print('MASTER',v['nb_frames'],pp['format']['duration'],flush=True)
 assert (v['width'],v['height'],v['r_frame_rate'])==(1920,1080,'30/1') and abs(float(pp['format']['duration'])-780)<.1 and int(v['nb_frames'])==23400
 thumb=fallback('barrel0');thumbfile=P/'thumb-source.txt'
 if thumbfile.exists():thumb=thumbfile.read_text().strip()
 im=ImageOps.fit(Image.open(A/(thumb+'-60.jpg')).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(im).enhance(1.12).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/240)+215*max(0,(y-390)/330));d.line((0,y,1280,y), fill=(2,15,22,min(235,a)))
 d.rounded_rectangle((32,29,330,83),radius=12,fill=(2,29,39,218));text(d,(49,40),'BÍ ẨN ĐẠI DƯƠNG',24,(179,236,232,255),True)
 text(d,(48,88),'CÁ MẮT THÙNG',77,(255,213,132,255),True)
 text(d,(51,535),'CHIẾC ĐẦU TRONG SUỐT',61,(245,248,244,255),True)
 d.rounded_rectangle((980,646,1248,699),radius=9,fill=(3,20,30,212))
 text(d,(997,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'07-BD-L003-thumbnail.jpg',quality=94)
 shutil.copy2(out,DELIVERY/out.name)
 mobile=DELIVERY/'07-BD-L003-Ca-mat-thung-mobile.mp4'
 def make_mobile():
  b.ff('-threads','3','-i',out,'-map','0:v','-map','0:a','-vf',f"scale=960:540:flags=lanczos,subtitles={O/'07-BD-L003.vi.srt'}:force_style='FontName=DejaVu Sans,FontSize=17,Outline=2,Shadow=1,MarginV=24'",'-c:v','libx264','-preset','veryfast','-crf','27','-maxrate','300k','-bufsize','600k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','5','-c:a','aac','-b:a','72k','-ar','48000','-ac','2','-movflags','+faststart',mobile)
  mp=b.probe(mobile);assert abs(float(mp['format']['duration'])-780)<.1;mv=next(s for s in mp['streams'] if s['codec_type']=='video');assert(int(mv['nb_frames'])==23400 and mv['width']==960 and mv['height']==540)
  print('MOBILE',mobile.stat().st_size,flush=True);b.ff('-threads','2','-i',mobile,'-map','0:v','-map','0:a','-f','null','-');print('MOBILE_DECODE_PASS',flush=True)
 def qa():
  I,peak=b.measure(out);assert abs(I+14)<=.5 and peak<=-1.5,(I,peak)
  b.ff('-threads','2','-i',out,'-map','0:v','-map','0:a','-f','null','-')
  for ch in T['chapters']:b.ff('-ss',str(min(ch['start']+6,ch['end']-1)),'-i',out,'-frames:v','1','-vf','scale=640:360',O/(ch['id']+'-still.jpg'))
  return I,peak
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
  m=ex.submit(make_mobile);q=ex.submit(qa);I,peak=q.result();m.result()
 q={'id':T['id'],'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL REVIEW REQUIRED','duration':780,'width':1920,'height':1080,'fps':30,'frames':23400,'codec':'H264/AAC','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':peak,'srt_cues':T['srt_cues'],'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mobile.open('rb'),'sha256').hexdigest(),'mobile_bytes':mobile.stat().st_size,'mobile_resolution':'960x540','source_resolution':'960x540 @15fps; upscaled to 1920x1080 and frames duplicated to 30fps','render_run':50771892964,'voice_run':50771720360,'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'Stylized CGI from repeated motion plates; modeled barreleye with conceptual eye rotation; eye positions and optical properties are not scientifically measured; prey and ROV illustrative only, no reconstruction of real footage or hunting. Source 540p15; full editorial/listening/anatomy review pending.'}
 (O/'07-BD-L003-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()
