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
 def size(d):
  d.rounded_rectangle((100,310,1820,840),radius=22,fill='#173d4b')
  x,w=200,1510
  for i,(n,c,t) in enumerate([(50,BLUE,'Tối đa của họ theo hồ sơ MBARI: 50 cm'),(16.5,GOLD,'Cá rồng vây cao: tới 16,5 cm')]):
   y=392+i*155;text(d,(x,y),t,40,c,True);d.rounded_rectangle((x,y+66,x+w*n/50,y+111),radius=12,fill=c)
  y=744;d.line((x,y,x+w,y),fill=WHITE,width=4)
  for i in range(6):
   xx=x+w*i/5;d.line((xx,y-10,xx,y+12),fill=WHITE,width=4);text(d,(xx-14,y+22),str(i*10),34,WHITE)
  text(d,(1740,y+22),'cm',32,MUTED)
 b.card('size','Không phải cá khổng lồ','SO SÁNH KÍCH THƯỚC','Nguồn: MBARI Dragonfish và Annual Report 2022. Mô hình không phải số đo cá thể.',size)
 b.card('identity','Một họ cá, nhiều loài','STOMIIDAE','Nguồn: MBARI. Hình dáng CGI đại diện, không định danh đến loài.',lambda d:rows(d,[('Thân và hàm','Nhiều loài có thân thuôn dài, răng nhọn, màu sẫm.'),('Môi trường sống','Cột nước vùng chạng vạng và vùng đêm; một số loài di cư lên nông ban đêm.'),('Thức ăn','Cá và giáp xác; không suy rộng cùng hành vi cho mọi loài.')]))
 def depth(d):
  x,y,w,h=132,330,370,510
  for y0,y1,c in [(0,.15,'#698fa4'),(.15,.65,'#235575'),(.65,1,'#0b2639')]:
   d.rectangle((x,y+h*y0,x+w,y+h*y1),fill=c,outline='#91a8ad',width=2)
  for f,lab in [(0,'0 m'),(.15,'200 m'),(.65,'1.000 m')]:
   yy=y+h*f;d.line((x+w,yy,x+w+28,yy),fill=WHITE,width=4);text(d,(x+w+44,yy-18),lab,34,WHITE)
  for yy,t,sub,col in [(335,'0–200 m','Vùng được chiếu sáng',BLUE),(489,'200–1.000 m','Tầng chạng vạng: ánh sáng suy yếu',GOLD),(690,'Trên 1.000 m','Không có ánh sáng mặt trời',WHITE)]:
   text(d,(830,yy),t,51,col,True);text(d,(830,yy+62),sub,36,MUTED)
 b.card('depth','Ánh sáng giảm theo độ sâu','PHÂN TẦNG KHÁI NIỆM · KHÔNG THEO TỶ LỆ','Nguồn: NOAA Ocean Exploration. Các ranh giới gần đúng, điều kiện nước thay đổi.',depth)
 def anatomy(d):
  d.rounded_rectangle((100,310,1820,840),radius=22,fill='#173d4b')
  # Stylized left-facing profile with clearly distinguished structures.
  d.polygon([(414,480),(565,421),(820,467),(1230,534),(1570,524),(1700,485),(1670,660),(1570,590),(1240,604),(818,647),(552,660),(398,572)],fill='#102330',outline='#68838d',width=4)
  d.ellipse((448,477,514,543),fill='#1a2730',outline=BLUE,width=5)
  d.ellipse((455,551,514,573),fill='#bd3d37',outline='#f17869',width=3)
  d.line((399,575,568,605),fill=WHITE,width=5)
  for i in range(6):
   px=422+i*22;d.polygon([(px,580+i*4),(px+10,608+i*4),(px+17,583+i*4)],fill='#e8ded3')
  for i in range(19):
   xx=630+i*45; yy=620-i*2;d.ellipse((xx,yy,xx+11,yy+11),fill=BLUE)
  d.line([(539,630),(532,682),(578,709),(724,721)],fill='#b2a4ac',width=6);d.ellipse((715,710,737,732),fill='#ebc996')
  for pts,col in [([(480,488),(460,359),(260,359)],BLUE), ([(491,562),(284,600),(147,600)],'#f17869'), ([(719,627),(852,715),(935,715)],BLUE), ([(588,702),(607,786),(660,786)],GOLD)]:d.line(pts,fill=col,width=5)
  text(d,(165,335),'Mắt',38,BLUE,True);text(d,(142,625),'Cơ quan dưới mắt',34,'#f17869',True)
  text(d,(953,695),'Chấm phát sáng trên thân',36,BLUE,True);text(d,(801,767),'Râu cằm (một số loài)',36,GOLD,True)
 b.card('anatomy','Phân biệt ba cấu trúc','SƠ ĐỒ HỌ CÁ RỒNG · KHÔNG THEO TỶ LỆ','Nguồn: MBARI; Douglas et al. (2000). Màu minh họa, không phải phổ phát xạ đo.',anatomy)
 def spectrum(d):
  d.rounded_rectangle((100,310,1820,840),radius=22,fill='#173d4b')
  x,w,y=177,1560,567
  def xp(n):return x+w*(n-400)/350
  colors=['#57439a','#405dba','#367caf','#3aa89c','#77b362','#d7be54','#e69942','#ca5141','#8b2730']
  for i,c in enumerate(colors):d.rectangle((x+w*i/9,y,x+w*(i+1)/9,y+62),fill=c)
  for n in [400,450,500,550,600,650,700,750]:
   xx=xp(n);d.line((xx,y+62,xx,y+83),fill=WHITE,width=3);text(d,(xx-32,y+98),str(n),31,WHITE)
  d.line((xp(450),519,xp(500),519),fill=BLUE,width=8);d.line((xp(450),501,xp(450),540),fill=BLUE,width=4);d.line((xp(500),501,xp(500),540),fill=BLUE,width=4)
  d.line((xp(700),519,xp(750)-5,519),fill='#f17869',width=8);d.polygon([(xp(750),519),(xp(750)-25,504),(xp(750)-25,534)],fill='#f17869')
  text(d,(225,365),'450–500 nm',51,BLUE,True);text(d,(225,429),'Vùng nhạy thường gặp',34,WHITE)
  text(d,(1260,365),'>700 nm',50,'#f17869',True);text(d,(1120,429),'Cực đại đỏ xa được mô tả',34,WHITE)
  text(d,(177,772),'Dải so sánh, không phải đường phổ đo; màu màn hình chỉ minh họa.',39,MUTED)
 b.card('spectrum','Hai vùng bước sóng','ĐƠN VỊ: NANÔ MÉT (nm)','Nguồn: Douglas et al. (2000). Vùng nhạy thị giác và cực đại phát xạ là hai đại lượng khác nhau.',spectrum)
 b.card('barbel','Râu cằm và cơ quan dưới mắt','VỊ TRÍ KHÁC NHAU','Nguồn: MBARI và Douglas et al. (2000).',lambda d:rows(d,[('Râu cằm','Một số loài có mồi nhử phát sáng phía dưới hàm.'),('Dưới mắt','Một số chi có cơ quan phát ánh sáng đỏ xa.'),('Trên thân','Các chấm sáng có kiểu bố trí khác nhau; không khẳng định đều đỏ.')]))
 b.card('genera','Ba chi được nghiên cứu','KHÔNG PHẢI TOÀN HỌ STOMIIDAE','Nguồn: Douglas et al. (2000); Kenaley (2010).',lambda d:rows(d,[('Aristostomias','Có cơ quan phát đỏ xa; thị giác thích nghi với bước sóng dài.'),('Pachystomias','Có cơ quan phát đỏ xa; thị giác thích nghi với bước sóng dài.'),('Malacosteus','Phát đỏ xa; M. niger có chất tăng nhạy liên quan đến diệp lục.')]))
 b.card('retina','Hai con đường thị giác','THÍCH NGHI VỚI BƯỚC SÓNG DÀI','Nguồn: Douglas et al., Nature 1998; bài nghiên cứu 1999, 2000.',lambda d:rows(d,[('Aristostomias và Pachystomias','Sắc tố thị giác dịch độ nhạy về bước sóng dài.'),('Malacosteus niger','Chất tăng nhạy quang có liên quan đến dẫn xuất diệp lục.'),('Không phải quang hợp','Cơ chế hỗ trợ tiếp nhận tín hiệu sáng của võng mạc.')]))
 b.card('diet','Thức ăn và chất tăng nhạy','GIẢ THUYẾT NGUỒN GỐC','Nguồn: Douglas et al. (2000).',lambda d:rows(d,[('Thức ăn của cá rồng','Có thể gồm cá và giáp xác, tùy loài.'),('Giả thuyết ở M. niger','Chất tăng nhạy liên quan đến dẫn xuất diệp lục có thể đến từ khẩu phần.'),('Chưa kết luận','Không khẳng định nguồn gốc được chứng minh trên mọi cá thể.')]))
 def channel(d):
  for i,(title,col,sub) in enumerate([('CÁ RỒNG NHẠY ĐỎ','#f17869','Có thể nhận tín hiệu ở bước sóng dài'),('ĐỘNG VẬT ÍT NHẠY ĐỎ',BLUE,'Có thể khó phát hiện nguồn sáng đỏ xa')]):
   x=100+i*880;d.rounded_rectangle((x,310,x+830,842),radius=20,fill='#173d4b');text(d,(x+40,344),title,38,col,True)
   d.ellipse((x+90,465,x+250,625),outline=col,width=8);d.ellipse((x+141,516,x+199,574),fill=col)
   d.ellipse((x+615,505,x+663,553),fill='#d4d6d3')
   for j in range(4):
    if i==0:d.line((x+270+j*80,530,x+312+j*80,530),fill='#f17869',width=5)
    else:d.line((x+270+j*80,530,x+312+j*80,530),fill='#83585b',width=3)
   text(d,(x+40,699),wrap(d,sub,37,740),37,WHITE)
 b.card('channel','Một kênh quan sát tương đối kín','GIẢ THUYẾT · KHÔNG VẼ CỰ LY','Nguồn: Douglas et al. (2000). Không khẳng định mọi loài khác hoàn toàn không nhận ra ánh sáng.',channel)
 b.card('preycard','Cách tìm thức ăn','TÌNH HUỐNG MINH HỌA','Nguồn: MBARI, Douglas et al. (2000). Không tái hiện cuộc săn đã ghi hình.',lambda d:rows(d,[('Con mồi tiềm năng','Cá nhỏ, giáp xác.'),('Ánh sáng phản xạ','Có thể được nhận biết nếu tín hiệu và độ nhạy đủ lớn.'),('Giới hạn','Hấp thụ trong nước, khoảng cách và phản ứng con mồi đều quan trọng.')]))
 b.card('evidence','Từ video đến phép đo','BA CÁCH TÌM HIỂU','Nguồn: MBARI; Douglas et al. (1998–2000).',lambda d:rows(d,[('ROV','Quan sát hình thái và chuyển động tại chỗ.'),('Đo phổ ánh sáng','Phân biệt bước sóng nguồn phát; không chỉ nhìn màu camera.'),('Nghiên cứu võng mạc','Đo độ nhạy và phân tích các sắc tố/chất tăng nhạy.')]))
 b.card('limits','Dữ kiện khác với suy đoán','ĐỌC BẰNG CHỨNG ĐÚNG CÁCH','Nguồn: MBARI và Douglas et al. (2000).',lambda d:rows(d,[('Đã ghi nhận','Một số chi phát đỏ xa và có thị giác thích nghi.'),('Có thể','Lợi thế quan sát con mồi tương đối kín đáo.'),('Chưa khẳng định','Mọi con mồi không thấy đỏ; cự ly săn; hành vi của mọi cá thể.')]))
 b.card('sources','Nguồn khoa học của phim','TƯ LIỆU ĐỐI CHIẾU','CGI tự dựng · giọng AI Thiện Minh · URL đầy đủ trong hồ sơ SEO.',lambda d:rows(d,[('MBARI','Hồ sơ họ Stomiidae; báo cáo cá rồng vây cao 2022.'),('Douglas và cộng sự','Nature 1998; nghiên cứu thị giác 1999 và 2000.'),('NOAA Ocean Exploration','Phân tầng ánh sáng trong đại dương.')]))
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 if source.startswith('glow'):label='CGI · MINH HỌA ĐỎ XA, KHÔNG PHẢI PHỔ ĐO'
 elif source.startswith(('dragon','macro')):label='CGI · CÁ RỒNG BIỂN SÂU (THAM CHIẾU STOMIIDAE)'
 elif source.startswith('prey'):label='CGI · SINH VẬT THAM CHIẾU, KHÔNG PHẢI CẢNH SĂN THẬT'
 elif source.startswith('rov'):label='CGI · ROV THAM CHIẾU, KHÔNG PHẢI THIẾT BỊ THẬT'
 else:label='CGI · MÔI TRƯỜNG CỘT NƯỚC'
 boxwidth=int(d.textlength(label,font=b.font(30,True)))+65
 d.rounded_rectangle((W-boxwidth-45,40,W-45,106),radius=16,fill=(4,21,32,212),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-14,58),label,30,(226,247,246,255),True)
 if title:
  for y in range(490,H):d.line((0,y,W,y),fill=(2,14,24,int(230*(y-490)/(H-490))))
  text(d,(89,575),'BÍ ẨN ĐẠI DƯƠNG    ·    BD-L004',33,(255,214,144,255),True)
  text(d,(89,645),wrap(d,title,70,1715,True),70,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());graphics()
 allplates=[f'dragon{i}' for i in range(12)]+[f'macro{i}' for i in range(6)]+[f'glow{i}' for i in range(4)]+[f'prey{i}' for i in range(4)]+[f'rov{i}' for i in range(3)]
 acceptfile=P/'accepted.json'; required=json.loads(acceptfile.read_text()) if acceptfile.exists() else allplates
 cards=['size','identity','depth','anatomy','spectrum','barbel','genera','retina','diet','channel','preycard','evidence','limits','sources']
 allowed=set(required+cards); assert all((A/(n+'.mp4')).exists() for n in required)
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mp4'),G/(n+'-overlay.png'),False))
 for n in cards:jobs.append((n,G/(n+'.png'),None,True))
 chapters=['glow1','dragon1','dragon2','macro1','glow0','macro2','dragon7','rov0','dragon9']
 def fallback(n,idx=0):
  if n in allowed:return n
  prefix=''.join(x for x in n if not x.isdigit()); candidates=[a for a in required if a.startswith(prefix)]
  if not candidates: return 'depth' if prefix=='water' else 'dragon0'
  return candidates[idx%len(candidates)]
 chapters=[fallback(p,i) for i,p in enumerate(chapters)]
 for i,(ch,p) in enumerate(zip(T['chapters'],chapters)):
  n=f'chapter{i}';overlay(n,p,'CÁ RỒNG BIỂN SÂU — Bí mật ánh sáng đỏ' if i==0 else ch['title']);jobs.append((n,A/(p+'.mp4'),G/(n+'-overlay.png'),False))
 sequences=[
 ['macro1','macro0','glow0','dragon3','spectrum','dragon8','macro4','dragon1','limits','dragon5'],
 ['size','dragon2','identity','dragon4','macro0','dragon6','size','dragon10','dragon7','identity','dragon11'],
 ['depth','dragon1','spectrum','dragon2','depth','dragon5','glow1','dragon8','macro5','depth','dragon6'],
 ['anatomy','macro1','macro2','barbel','macro3','anatomy','macro4','macro5','barbel','macro0','dragon9','identity'],
 ['spectrum','glow0','genera','glow2','spectrum','macro1','glow3','genera','dragon4','glow0','limits'],
 ['retina','macro2','genera','retina','glow1','diet','glow2','retina','dragon5','diet','macro3'],
 ['channel','dragon7','prey0','preycard','prey1','glow2','channel','prey2','dragon10','prey3','limits'],
 ['evidence','rov1','spectrum','rov2','macro3','evidence','dragon4','rov0','limits','dragon5','evidence'],
 ['limits','dragon2','retina','macro4','channel','dragon9','sources','dragon1','sources','dragon7','macro0']]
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
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==19800 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=O/'08-BD-L004-Ca-rong-bien-sau.mp4'
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',O/'08-BD-L004.vi.srt','-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','660',out)
 pp=b.probe(out);v=next(s for s in pp['streams'] if s['codec_type']=='video')
 print('MASTER',v['nb_frames'],pp['format']['duration'],flush=True)
 assert (v['width'],v['height'],v['r_frame_rate'])==(1920,1080,'30/1') and abs(float(pp['format']['duration'])-660)<.1 and int(v['nb_frames'])==19800
 thumb=fallback('dragon0');thumbfile=P/'thumb-source.txt'
 if thumbfile.exists():thumb=thumbfile.read_text().strip()
 im=ImageOps.fit(Image.open(A/(thumb+'-60.jpg')).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(im).enhance(1.12).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/240)+215*max(0,(y-390)/330));d.line((0,y,1280,y), fill=(2,15,22,min(235,a)))
 d.rounded_rectangle((32,29,330,83),radius=12,fill=(2,29,39,218));text(d,(49,40),'BÍ ẨN ĐẠI DƯƠNG',24,(179,236,232,255),True)
 text(d,(48,88),'CÁ RỒNG BIỂN SÂU',70,(255,213,132,255),True)
 text(d,(51,535),'BÍ MẬT ÁNH SÁNG ĐỎ',61,(245,248,244,255),True)
 d.rounded_rectangle((980,646,1248,699),radius=9,fill=(3,20,30,212))
 text(d,(997,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'08-BD-L004-thumbnail.jpg',quality=94)
 shutil.copy2(out,D/out.name)
 mobile=D/'08-BD-L004-Ca-rong-bien-sau-mobile.mp4'
 def make_mobile():
  b.ff('-threads','3','-i',out,'-map','0:v','-map','0:a','-vf',f"scale=960:540:flags=lanczos,subtitles={O/'08-BD-L004.vi.srt'}:force_style='FontName=DejaVu Sans,FontSize=17,Outline=2,Shadow=1,MarginV=24'",'-c:v','libx264','-preset','veryfast','-crf','27','-maxrate','300k','-bufsize','600k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','5','-c:a','aac','-b:a','72k','-ar','48000','-ac','2','-movflags','+faststart',mobile)
  mp=b.probe(mobile);assert abs(float(mp['format']['duration'])-660)<.1;mv=next(s for s in mp['streams'] if s['codec_type']=='video');assert(int(mv['nb_frames'])==19800 and mv['width']==960 and mv['height']==540)
  print('MOBILE',mobile.stat().st_size,flush=True);b.ff('-threads','2','-i',mobile,'-map','0:v','-map','0:a','-f','null','-');print('MOBILE_DECODE_PASS',flush=True)
 def qa():
  I,peak=b.measure(out);assert abs(I+14)<=.5 and peak<=-1.5,(I,peak)
  b.ff('-threads','2','-i',out,'-map','0:v','-map','0:a','-f','null','-')
  for ch in T['chapters']:b.ff('-ss',str(min(ch['start']+6,ch['end']-1)),'-i',out,'-frames:v','1','-vf','scale=640:360',O/(ch['id']+'-still.jpg'))
  return I,peak
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
  m=ex.submit(make_mobile);q=ex.submit(qa);I,peak=q.result();m.result()
 q={'id':T['id'],'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL REVIEW REQUIRED','duration':660,'width':1920,'height':1080,'fps':30,'frames':19800,'codec':'H264/AAC','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':peak,'srt_cues':T['srt_cues'],'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mobile.open('rb'),'sha256').hexdigest(),'mobile_bytes':mobile.stat().st_size,'mobile_resolution':'960x540','source_resolution':'960x540 @15fps; upscaled to 1920x1080 and frames duplicated to 30fps','render_run':50777169541,'voice_run':50777055816,'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'Stylized CGI from repeated motion plates; family-level dragonfish model with illustrative red emission, not measured spectrum or species-level anatomy; prey and ROV illustrative only, no reconstruction of real footage or hunting. Source 540p15; full editorial/listening/anatomy review pending.'}
 (O/'08-BD-L004-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()
