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
  x,w=200,1500
  for i,(n,c,t) in enumerate([(80,BLUE,'Australian Museum: tới 80 cm'),(75,GOLD,'Fishes of Australia: tới 75 cm')]):
   y=390+i*150;text(d,(x,y),t,44,c,True);d.rounded_rectangle((x,y+65,x+w*n/80,y+108),radius=12,fill=c)
  y=744;d.line((x,y,x+w,y),fill=WHITE,width=4)
  for i in range(5):
   xx=x+w*i/4;d.line((xx,y-10,xx,y+12),fill=WHITE,width=4);text(d,(xx-20,y+22),str(i*20),34,WHITE)
  text(d,(1740,y+22),'cm',28,MUTED)
 b.card('size','Chiều dài gồm cả đuôi','SO SÁNH HỒ SƠ · KHÔNG PHẢI GIỚI HẠN TUYỆT ĐỐI','Nguồn: Australian Museum; Fishes of Australia. Chiều dài tổng, gồm đuôi.',size)
 b.card('identity','Cá lươn bồ nông','EURYPHARYNX PELECANOIDES','Nguồn: Australian Museum; Fishes of Australia (2018).',lambda d:rows(d,[('Loài','Đại diện duy nhất của họ Eurypharyngidae; mô tả năm 1882.'),('Thân','Dài, đen, không vảy, mắt nhỏ gần mút mõm.'),('Đuôi','Thuôn mảnh, không có vây đuôi thông thường; đầu mút phát sáng.')]))
 def depth(d):
  x,y,w,h=120,322,410,515
  for a,z,col in [(0,200,'#6c9aab'),(200,1000,'#245571'),(1000,3000,'#0d2639')]:
   d.rectangle((x,y+h*a/3000,x+w,y+h*z/3000),fill=col,outline='#7d9dac',width=2)
  for dep in [0,200,1000,3000]:
   yy=y+h*dep/3000;d.line((x+w,yy,x+w+30,yy),fill=WHITE,width=3);text(d,(x+w+42,yy-17),f'{dep:,}'.replace(',','.')+' m',32,WHITE)
  y1=y+h*500/3000;y2=y+h
  d.line((x+205,y1,x+205,y2),fill=GOLD,width=14)
  for yy in (y1,y2):d.line((x+169,yy,x+241,yy),fill=GOLD,width=6)
  text(d,(815,344),'200–1.000 m',48,WHITE,True);text(d,(815,404),'Tầng chạng vạng',36,MUTED)
  text(d,(815,535),'500–3.000 m',56,GOLD,True);text(d,(815,604),'Khoảng ghi nhận của Australian Museum',35,WHITE)
  text(d,(815,703),'Dưới 1.000 m',42,BLUE,True);text(d,(815,760),'Không có ánh sáng mặt trời',35,WHITE)
 b.card('depth','Từ chạng vạng đến vùng đêm','THƯỚC ĐỘ SÂU · NƠI SỐNG GIỮA CỘT NƯỚC','Nguồn: NOAA Ocean Exploration; Australian Museum. Phạm vi hồ sơ, không tuyệt đối.',depth)
 def anatomy(d):
  d.rounded_rectangle((100,310,1820,840),radius=22,fill='#173d4b')
  d.polygon([(337,506),(530,429),(685,482),(1130,528),(1630,606),(1720,589),(1700,638),(1160,582),(690,570),(530,632),(380,569)],fill='#202b35',outline='#96afb7',width=4)
  # broad jaw and buccal pouch under head
  d.polygon([(337,515),(505,593),(715,567),(600,688),(521,714),(420,678),(337,545)],fill='#5a4656',outline='#d5a9aa',width=5)
  d.ellipse((355,493,379,517),fill=BLUE)
  d.line((343,518,523,599),fill=GOLD,width=6)
  d.ellipse((1701,596,1726,621),fill='#f1adab')
  for pts,col in [([(365,505),(341,382),(173,382)],BLUE), ([(456,566),(277,720),(160,720)],GOLD), ([(551,682),(635,765),(855,765)],'#dfb0b0'), ([(1714,610),(1651,468),(1434,468)],'#dfb0b0')]:d.line(pts,fill=col,width=5)
  text(d,(160,340),'Mắt nhỏ',43,BLUE,True);text(d,(147,746),'Hàm dài',40,GOLD,True)
  text(d,(875,742),'Khoang miệng / họng',40,'#dfb0b0',True)
  text(d,(1190,409),'Cơ quan cuối đuôi',38,'#dfb0b0',True)
 b.card('anatomy','Miệng lớn, đuôi thuôn dài','SƠ ĐỒ BÊN THÂN · KHÔNG THEO TỶ LỆ','Nguồn: Australian Museum; Fishes of Australia. Không biểu diễn chính xác mặt cắt giải phẫu.',anatomy)
 def jawratio(d):
  x,w,y=155,1610,565
  d.rounded_rectangle((100,310,1820,840),radius=22,fill='#173d4b')
  d.line((x,y,x+w,y),fill=MUTED,width=16);d.line((x,y,x+w*.18,y),fill=GOLD,width=16);d.line((x+w*.18,y,x+w*.24,y),fill='#b18b58',width=16)
  for f,lab in [(0,'0'),(.18,'18%'),(.24,'24%'),(1,'100%')]:
   xx=x+w*f;d.line((xx,y-24,xx,y+24),fill=WHITE,width=4);text(d,(xx-26,y+43),lab,34,WHITE)
  text(d,(x,360),'18–24% chiều dài tổng',65,GOLD,True);text(d,(x,450),'Khoảng từ mút mõm tới góc hàm',38,WHITE)
  text(d,(x,750),'Không phải kích thước miệng khi mở tối đa, cũng không phải tỷ lệ thể tích.',34,MUTED)
 b.card('jawratio','Tỷ lệ hàm trong hồ sơ loài','MÕM ĐẾN GÓC HÀM · % CHIỀU DÀI TỔNG','Nguồn: Fishes of Australia. Thước minh họa số liệu công bố, không đo từ CGI.',jawratio)
 def expansion(d):
  for i,(lab,open_) in enumerate([('GẦN KHÉP',False),('MỞ RỘNG',True)]):
   x=100+i*880
   d.rounded_rectangle((x,310,x+830,840),radius=22,fill='#173d4b');text(d,(x+36,346),lab,40,BLUE if not open_ else GOLD,True)
   d.polygon([(x+109,498),(x+270,440),(x+390,508),(x+716,557),(x+779,579),(x+718,591),(x+383,554),(x+271,562),(x+109,515)],fill='#202b35',outline='#69808c',width=4)
   d.ellipse((x+139,482,x+163,506),fill=BLUE)
   if open_:
    d.polygon([(x+109,509),(x+232,624),(x+385,541),(x+339,681),(x+261,724),(x+180,687),(x+109,545)],fill='#755464',outline='#e8b1b4',width=6)
    d.line((x+111,510,x+231,624,x+384,541),fill=GOLD,width=6)
    text(d,(x+40,768),'Khoang miệng có thể giãn',34,WHITE)
   else:
    d.polygon([(x+110,518),(x+270,560),(x+385,541),(x+267,589),(x+140,549)],fill='#755464',outline='#e8b1b4',width=4)
    text(d,(x+40,768),'Khoang hẹp hơn',34,WHITE)
 b.card('expansion','Hai tư thế của khoang miệng','MINH HỌA KHI KHÉP VÀ KHI MỞ · KHÔNG ĐO GÓC','Nguồn: Nautilus Live (2018); Acta Zoologica 1989. Không suy ra thể tích hay vận tốc từ sơ đồ.',expansion)
 def flow(d):
  d.rounded_rectangle((100,310,1820,840),radius=22,fill='#173d4b')
  d.polygon([(700,470),(870,430),(1040,510),(1510,560),(1660,614),(1440,610),(1050,574),(888,638),(725,585)],fill='#202b35',outline='#8299a1',width=4)
  d.polygon([(700,474),(866,612),(1040,510),(991,700),(874,750),(771,681),(701,540)],fill='#624958',outline='#d3b3b0',width=5)
  for yy in [456,527,600]:
   d.line((190,yy,659,yy),fill=BLUE,width=7);d.polygon([(680,yy),(650,yy-17),(650,yy+17)],fill=BLUE)
  d.line([(885,638),(1119,690),(1290,690)],fill=BLUE,width=7);d.polygon([(1315,690),(1285,673),(1285,707)],fill=BLUE)
  d.line((890,620,1210,568),fill=GOLD,width=6);d.polygon([(1228,565),(1198,552),(1205,582)],fill=GOLD)
  for x,y in [(320,480),(455,560),(603,501),(817,581)]:d.ellipse((x-10,y-10,x+10,y+10),fill=GOLD)
  text(d,(184,372),'Nước đi vào',40,BLUE,True)
  text(d,(1130,735),'Nước ra qua mang',35,BLUE,True);text(d,(1230,491),'Thức ăn đi tiếp',35,GOLD,True)
 b.card('flow','Gom thức ăn cùng nước','GIẢ THUYẾT CƠ CHẾ · KHÔNG PHẢI MÔ PHỎNG DÒNG CHẢY','Nguồn: Australian Museum; FAO; Acta Zoologica (1989). Mũi tên chỉ khái niệm.',flow)
 def study(d):
  for x,n,t,c in [(100,'760','Mẫu cá Đại Tây Dương',BLUE),(980,'120','Mẫu phân tích dạ dày',GOLD)]:
   d.rounded_rectangle((x,310,x+830,840),radius=22,fill='#173d4b')
   text(d,(x+65,399),n,120,c,True);text(d,(x+65,565),wrap(d,t,42,710),42,WHITE,True)
   text(d,(x+65,732),'Nghiên cứu xuất bản năm 1989',32,MUTED)
 b.card('study','Bằng chứng đến từ mẫu vật','THE BIOLOGY OF EURYPHARYNX PELECANOIDES','Nguồn: Acta Zoologica 1989, DOI 10.1111/j.1463-6395.1989.tb01069.x.',study)
 b.card('diet','Thực đơn không phải quái vật','NỘI DUNG DẠ DÀY','Nguồn: Acta Zoologica (1989); Australian Museum; FAO. Không có tỷ lệ % trong tóm tắt.',lambda d:rows(d,[('Giáp xác','Một nhóm thức ăn quan trọng trong mẫu dạ dày.'),('Cá và mực','Các nhóm thức ăn cũng được ghi nhận.'),('Sargassum','Vật liệu tảo gặp trong mẫu; không chứng minh cá chuyên ăn tảo.')]))
 b.card('stomach','Miệng khác với dạ dày','KHÔNG ĐÁNH ĐỒNG HAI CƠ QUAN','Nguồn: FAO Species Identification Guide; Fishes of Australia. Không định lượng sức giãn dạ dày.',lambda d:rows(d,[('Khoang miệng / họng','Tiếp nhận thức ăn và nước, có thể giãn rất lớn.'),('Mang','Nước được cho là thoát ra qua các lỗ mang.'),('Dạ dày','Bộ phận tiêu hóa; FAO lưu ý không giãn mạnh như họ Saccopharyngidae.')]))
 b.card('mechanism','Không phải một máy hút thức ăn','CÁCH GIẢI THÍCH DO NGHIÊN CỨU ĐỀ XUẤT','Nguồn: Acta Zoologica (1989). Không khẳng định mọi lần cá săn đều làm như vậy.',lambda d:rows(d,[('Mõm tiến về phía trước','Nghiên cứu đề xuất chuyển động tiến tạo dòng nước vào miệng.'),('Khoang mở rộng','Nước và sinh vật nhỏ được thu nhận cùng nhau.'),('Giới hạn','Chưa mô phỏng hay đo áp suất, vận tốc hoặc lượng nước bằng CGI.')]))
 b.card('tail','Cơ quan phát sáng cuối đuôi','DỮ KIỆN HÌNH THÁI VÀ GIẢ THUYẾT','Nguồn: Australian Museum; Fishes of Australia (2018). Màu CGI không phải phổ đo.',lambda d:rows(d,[('Đã mô tả','Đuôi dài, thuôn nhỏ, kết thúc bằng cơ quan phát sáng.'),('Giả thuyết','Ánh sáng có thể chuyển hướng sự chú ý của kẻ săn về đuôi.'),('Chưa kết luận','Không khẳng định mọi cá thể dùng đuôi làm mồi nhử hoặc tránh kẻ săn.')]))
 b.card('life','Biến đổi khi trưởng thành','KHÁC BIỆT HÌNH THÁI GIỮA GIỚI','Nguồn: Australian Museum; FAO Species Identification Guide.',lambda d:rows(d,[('Con đực trưởng thành','Cơ quan khứu giác lớn lên; hàm và răng tiêu giảm.'),('Con cái','Ít thay đổi tương ứng ở những bộ phận đó.'),('Giới hạn','Không suy tuổi thọ, hành vi sinh sản hay tuổi cá từ hình ảnh đơn lẻ.')]))
 b.card('encounter','Một cuộc gặp năm 2018','NAUTILUS LIVE · PAPAHĀNAUMOKUĀKEA','Nguồn: Ocean Exploration Trust, công bố 20/09/2018. Không dùng footage gốc.',lambda d:rows(d,[('Quan sát','Cá lươn bồ nông sống thay đổi hình dạng khoang miệng trước ROV.'),('Có thể là cá non','Nhận định trong phần giới thiệu của đoàn thám hiểm.'),('Không suy rộng','Không biết mọi lý do mở miệng, con mồi hoặc thông số chuyển động từ video.')]))
 b.card('evidence','Nghiên cứu bằng nhiều cách','BA DẠNG BẰNG CHỨNG','Nguồn: Acta Zoologica (1989); FAO; Nautilus Live (2018).',lambda d:rows(d,[('Mẫu vật','Cấu trúc cơ thể, tỷ lệ và dấu hiệu trưởng thành.'),('Nội dung dạ dày','Bằng chứng về những loại vật chất đã ăn vào.'),('Quan sát ROV','Chuyển động ở môi trường tự nhiên, không suy ra mọi hành vi.')]))
 b.card('limits','Chiếc miệng rộng để làm gì?','DỮ KIỆN KHÁC VỚI GIẢ THUYẾT','Nguồn: Australian Museum; Acta Zoologica (1989); FAO; Nautilus Live.',lambda d:rows(d,[('Đã biết','Bộ hàm dài; khoang miệng mở rộng; thức ăn gồm giáp xác, cá, mực.'),('Đề xuất','Gom con mồi nhỏ cùng lượng nước, nước thoát qua mang.'),('Không kết luận','Nuốt con mồi khổng lồ, mức giãn dạ dày, chức năng đuôi ở mọi cá thể.')]))
 b.card('sources','Nguồn khoa học của phim','TƯ LIỆU ĐỐI CHIẾU','CGI tự dựng · giọng AI Thiện Minh · URL đầy đủ trong hồ sơ SEO.',lambda d:rows(d,[('Australian Museum + Fishes of Australia','Hồ sơ loài, kích thước, phân bố, hình thái và vòng đời.'),('Acta Zoologica (1989) + FAO','Nghiên cứu mẫu vật, thức ăn và giả thuyết mở khoang miệng.'),('Nautilus Live (2018) + NOAA','Ghi nhận cá sống; phân tầng ánh sáng đại dương.')]))
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 if source.startswith('tail'):label='CGI · CƠ QUAN CUỐI ĐUÔI / MÀU MINH HỌA'
 elif source.startswith('mouth'):label='CGI · MINH HỌA KHOANG MIỆNG MỞ / KHÔNG ĐO GÓC'
 elif source.startswith(('eel','macro')):label='CGI · CÁ LƯƠN BỒ NÔNG (THAM CHIẾU)'
 elif source.startswith('prey'):label='CGI · SINH VẬT THAM CHIẾU, KHÔNG PHẢI CẢNH SĂN THẬT'
 elif source.startswith('rov'):label='CGI · ROV THAM CHIẾU, KHÔNG PHẢI NAUTILUS THẬT'
 else:label='CGI · MÔI TRƯỜNG CỘT NƯỚC'
 boxwidth=int(d.textlength(label,font=b.font(30,True)))+65
 d.rounded_rectangle((W-boxwidth-45,40,W-45,106),radius=16,fill=(4,21,32,212),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-14,58),label,30,(226,247,246,255),True)
 if title:
  for y in range(490,H):d.line((0,y,W,y),fill=(2,14,24,int(230*(y-490)/(H-490))))
  text(d,(89,575),'BÍ ẨN ĐẠI DƯƠNG    ·    BD-L005',33,(255,214,144,255),True)
  text(d,(89,645),wrap(d,title,70,1715,True),70,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());graphics()
 allplates=[f'eel{i}' for i in range(12)]+[f'macro{i}' for i in range(6)]+[f'mouth{i}' for i in range(8)]+[f'tail{i}' for i in range(4)]+[f'prey{i}' for i in range(4)]+[f'rov{i}' for i in range(3)]
 acceptfile=P/'accepted.json'; required=json.loads(acceptfile.read_text()) if acceptfile.exists() else allplates
 cards=['size', 'identity', 'depth', 'anatomy', 'jawratio', 'expansion', 'flow', 'study', 'diet', 'stomach', 'mechanism', 'tail', 'life', 'encounter', 'evidence', 'limits', 'sources']
 allowed=set(required+cards); assert all((A/(n+'.mp4')).exists() for n in required)
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mp4'),G/(n+'-overlay.png'),False))
 for n in cards:jobs.append((n,G/(n+'.png'),None,True))
 chapters=['mouth4','eel0','eel2','macro0','mouth1','prey0','mouth3','tail1','eel9','rov0','mouth4']
 def fallback(n,idx=0):
  if n in allowed:return n
  prefix=''.join(x for x in n if not x.isdigit()); candidates=[a for a in required if a.startswith(prefix)]
  if not candidates: return 'depth' if prefix=='water' else 'eel0'
  return candidates[idx%len(candidates)]
 chapters=[fallback(p,i) for i,p in enumerate(chapters)]
 for i,(ch,p) in enumerate(zip(T['chapters'],chapters)):
  n=f'chapter{i}';overlay(n,p,'CÁ LƯƠN BỒ NÔNG — Chiếc miệng như túi' if i==0 else ch['title']);jobs.append((n,A/(p+'.mp4'),G/(n+'-overlay.png'),False))
 sequences=[
 ['mouth2','eel0','macro0','mouth0','expansion','eel2','mouth1','macro2','limits','eel3','mouth5'],
 ['identity','eel1','tail0','macro1','eel4','identity','eel5','tail1','macro2','eel8','anatomy'],
 ['size','eel2','depth','eel3','size','eel7','depth','eel9','eel10','macro4','depth'],
 ['anatomy','macro0','jawratio','macro2','macro3','anatomy','mouth2','macro4','jawratio','macro5','mouth6'],
 ['expansion','mouth0','mouth1','mechanism','mouth2','mouth3','expansion','mouth4','mouth5','mouth6','mouth7','flow'],
 ['study','prey0','diet','prey1','study','prey2','diet','mouth0','prey3','limits','eel5','diet'],
 ['flow','mouth3','stomach','mouth4','mechanism','prey0','flow','mouth5','stomach','macro3','limits'],
 ['tail','tail0','eel7','tail1','tail2','tail','tail3','eel8','tail0','eel11','limits'],
 ['life','eel9','macro4','eel10','life','macro0','evidence','eel2','macro3','life','eel7'],
 ['encounter','rov1','mouth0','rov2','encounter','mouth1','evidence','rov0','mouth4','macro5','limits'],
 ['limits','mouth4','study','mouth2','flow','eel8','sources','tail1','sources','mouth5','eel0']]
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
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==25200 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=O/'09-BD-L005-Ca-luon-bo-nong.mp4'
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',O/'09-BD-L005.vi.srt','-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','840',out)
 pp=b.probe(out);v=next(s for s in pp['streams'] if s['codec_type']=='video')
 print('MASTER',v['nb_frames'],pp['format']['duration'],flush=True)
 assert (v['width'],v['height'],v['r_frame_rate'])==(1920,1080,'30/1') and abs(float(pp['format']['duration'])-840)<.1 and int(v['nb_frames'])==25200
 thumb=fallback('eel0');thumbfile=P/'thumb-source.txt'
 if thumbfile.exists():thumb=thumbfile.read_text().strip()
 im=ImageOps.fit(Image.open(A/(thumb+'-60.jpg')).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(im).enhance(1.12).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/240)+215*max(0,(y-390)/330));d.line((0,y,1280,y), fill=(2,15,22,min(235,a)))
 d.rounded_rectangle((32,29,330,83),radius=12,fill=(2,29,39,218));text(d,(49,40),'BÍ ẨN ĐẠI DƯƠNG',24,(179,236,232,255),True)
 text(d,(48,88),'CÁ LƯƠN BỒ NÔNG',72,(255,213,132,255),True)
 text(d,(51,535),'CHIẾC MIỆNG NHƯ TÚI',61,(245,248,244,255),True)
 d.rounded_rectangle((980,646,1248,699),radius=9,fill=(3,20,30,212))
 text(d,(997,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'09-BD-L005-thumbnail.jpg',quality=94)
 shutil.copy2(out,D/out.name)
 mobile=D/'09-BD-L005-Ca-luon-bo-nong-mobile.mp4'
 def make_mobile():
  b.ff('-threads','3','-i',out,'-map','0:v','-map','0:a','-vf',f"scale=960:540:flags=lanczos,subtitles={O/'09-BD-L005.vi.srt'}:force_style='FontName=DejaVu Sans,FontSize=17,Outline=2,Shadow=1,MarginV=24'",'-c:v','libx264','-preset','veryfast','-crf','27','-maxrate','300k','-bufsize','600k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','5','-c:a','aac','-b:a','72k','-ar','48000','-ac','2','-movflags','+faststart',mobile)
  mp=b.probe(mobile);assert abs(float(mp['format']['duration'])-840)<.1;mv=next(s for s in mp['streams'] if s['codec_type']=='video');assert(int(mv['nb_frames'])==25200 and mv['width']==960 and mv['height']==540)
  print('MOBILE',mobile.stat().st_size,flush=True);b.ff('-threads','2','-i',mobile,'-map','0:v','-map','0:a','-f','null','-');print('MOBILE_DECODE_PASS',flush=True)
 def qa():
  I,peak=b.measure(out);assert abs(I+14)<=.5 and peak<=-1.5,(I,peak)
  b.ff('-threads','2','-i',out,'-map','0:v','-map','0:a','-f','null','-')
  for ch in T['chapters']:b.ff('-ss',str(min(ch['start']+6,ch['end']-1)),'-i',out,'-frames:v','1','-vf','scale=640:360',O/(ch['id']+'-still.jpg'))
  return I,peak
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
  m=ex.submit(make_mobile);q=ex.submit(qa);I,peak=q.result();m.result()
 q={'id':T['id'],'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL REVIEW REQUIRED','duration':840,'width':1920,'height':1080,'fps':30,'frames':25200,'codec':'H264/AAC','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':peak,'srt_cues':T['srt_cues'],'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mobile.open('rb'),'sha256').hexdigest(),'mobile_bytes':mobile.stat().st_size,'mobile_resolution':'960x540','source_resolution':'960x540 @15fps; upscaled to 1920x1080 and frames duplicated to 30fps','render_run':50807747351,'refined_render_run':50808360133,'voice_run':50807534334,'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'Stylized CGI from repeated motion plates; stylized Eurypharynx pelecanoides model with refined rear buccal webs and conceptual eased jaw/pouch movement, not measured angles, flow, or light spectrum; prey and ROV illustrative only, no reconstruction of real footage or hunting. Source 540p15; full editorial/listening/anatomy review pending.'}
 (O/'09-BD-L005-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()
