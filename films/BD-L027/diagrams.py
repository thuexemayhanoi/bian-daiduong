from PIL import Image,ImageDraw
import plate_helpers as b
import math
W,H=840,480
def draw_diagram(kind):
 im=Image.new('RGB',(W,H),'#102b35');d=ImageDraw.Draw(im)
 def txt(x,y,s,sz=28,color=b.WHITE,bold=False):b.text(d,(x,y),s,sz,color,bold)
 def box(x,y,w,h,s,col='#305660',fs=27):
  d.rounded_rectangle((x,y,x+w,y+h),radius=13,fill=col,outline=b.BLUE,width=2)
  lines=s.split('\n')
  for i,l in enumerate(lines):d.text((x+w/2,y+h/2+(i-(len(lines)-1)/2)*fs*1.2),l,font=b.font(fs,True),fill=b.WHITE,anchor='mm')
 def arrow(x1,y1,x2,y2):
  d.line((x1,y1,x2,y2),fill=b.GOLD,width=5);a=math.atan2(y2-y1,x2-x1)
  d.polygon([(x2,y2),(x2-17*math.cos(a-.5),y2-17*math.sin(a-.5)),(x2-17*math.cos(a+.5),y2-17*math.sin(a+.5))],fill=b.GOLD)
 def flow(a,c,e):
  box(65,48,710,102,a);arrow(420,151,420,207);box(65,208,710,102,c);arrow(420,311,420,367);box(135,368,570,83,e,'#52605b')
 if kind=='diagram_evidence':
  box(25,55,380,130,'Xương và đốt sống\n(dữ kiện)');box(435,55,380,130,'Mô mềm và màu\n(suy luận)','#52605b');arrow(215,186,344,282);arrow(625,186,496,282);box(178,285,484,110,'Tái dựng có giả định')
 elif kind=='diagram_site':
  txt(32,27,'SƠ ĐỒ BIỂN NỘI ĐỊA',32,b.GOLD,True)
  d.polygon([(200,78),(350,40),(500,60),(600,130),(620,240),(565,365),(490,420),(378,429),(290,341),(182,208)],fill='#958c75',outline=b.BLUE,width=3)
  d.polygon([(385,68),(465,74),(454,151),(481,242),(438,375),(403,410),(379,321),(399,239),(370,166)],fill='#5d8a9d')
  d.ellipse((410,214,429,233),fill=b.GOLD);d.line((429,225,612,195),fill=b.GOLD,width=4);txt(610,160,'Kansas',29,b.GOLD,True)
  txt(30,442,'Sơ đồ khái quát, không phải bản đồ chính xác',24,b.MUTED)
 elif kind=='diagram_time':
  txt(28,30,'LỊCH SỬ MẪU ĐỊNH DANH',31,b.GOLD,True)
  box(45,150,215,116,'1867\nPhát hiện');box(313,150,215,116,'1868\nĐặt tên');box(580,150,215,116,'2013\nĐếm lại')
  arrow(260,205,310,205);arrow(529,205,576,205);txt(70,350,'Một mẫu, nhiều lần nghiên cứu',32);txt(70,407,'Số đốt thay đổi theo cách đọc chứng cứ',26,b.MUTED)
 elif kind=='diagram_reverse':
  for y,label,rev in [(130,'Cách hiểu ban đầu',True),(317,'Cách hiểu đã sửa',False)]:
   txt(35,y-85,label,28,b.GOLD,True)
   for i in range(18):d.rounded_rectangle((100+i*34,y,126+i*34,y+31),7,fill='#cbb998',outline='#917d68')
   x=760 if rev else 68; d.ellipse((x-30,y-6,x+30,y+37),fill='#6ea6ad',outline=b.BLUE,width=3)
   txt(32,y+42,'Sơ đồ hướng, không theo tỷ lệ',24,b.MUTED)
 elif kind=='diagram_count':
  txt(35,28,'SỐ ĐỐT CỔ ĐƯỢC BÁO CÁO',32,b.GOLD,True)
  for y,lab,n,col in [(135,'Elasmosaurus',72,'#79c4c9'),(275,'Albertonectes',75,'#d7b274')]:
   txt(54,y-36,lab,28);d.rounded_rectangle((54,y,54+8.7*n,y+54),7,fill=col);txt(65+8.7*n,y+4,str(n),35,b.GOLD,True)
  txt(54,415,'Đếm đốt không phải đo chiều dài',29,b.MUTED)
 elif kind=='diagram_joint':
  box(38,83,230,124,'Đốt cổ');box(305,83,230,124,'Chuyển tiếp');box(572,83,230,124,'Đốt thân')
  for x,y in [(150,240),(420,260),(690,280)]:d.ellipse((x-53,y-25,x+53,y+25),fill='#a8bcb4');d.line((x,y,x+55,y+90),fill=b.GOLD,width=8)
  txt(45,392,'Vị trí khớp sườn thay đổi theo vùng',30);txt(45,437,'Sơ đồ nguyên lý, không sao chép mẫu',24,b.MUTED)
 elif kind=='diagram_curve':
  txt(35,32,'CUNG CỔ TỪ NHIỀU KHỚP',31,b.GOLD,True)
  pts=[(80+i*50,275-110*math.sin(i/13*1.25)) for i in range(14)]
  d.line(pts,fill=b.BLUE,width=12)
  for x,y in pts:d.ellipse((x-18,y-18,x+18,y+18),fill='#b7ad90',outline=b.GOLD,width=3)
  txt(38,380,'Mỗi khớp chỉ góp một phần góc uốn',30);txt(38,431,'Không biểu thị số đốt hoặc góc thực đo',26,b.MUTED)
 elif kind=='diagram_pose':
  txt(36,29,'CỔ THẲNG / CỔ CONG RỘNG',31,b.GOLD,True)
  for y,points,lab in [(135,[(70,135),(700,135)],'Cổ tương đối thẳng'),(300,[(70,300),(260,292),(475,255),(690,198)],'Cung cong nhẹ')]:
   d.line(points,fill=b.BLUE,width=13,joint='curve');d.ellipse((points[-1][0]-15,points[-1][1]-15,points[-1][0]+15,points[-1][1]+15),fill=b.GOLD);txt(50,y+34,lab,29)
  txt(40,435,'Không dựng tư thế thiên nga dựng đứng',27,b.MUTED)
 elif kind=='diagram_model':flow('Xương Aphrosaurus','Giả định sụn giữa đốt','Khoảng uốn mô hình')
 elif kind=='diagram_drag':
  txt(32,28,'MA SÁT & ÁP SUẤT',32,b.GOLD,True)
  d.ellipse((235,170,590,320),fill='#7d9894',outline=b.BLUE,width=3)
  for y in (115,160,360):arrow(60,y,745,y)
  arrow(108,240,228,240);arrow(730,245,596,245);txt(45,407,'Minh họa lực, không phải trường dòng CFD',26,b.MUTED)
 elif kind=='diagram_trunk':
  box(42,70,345,140,'Cổ kéo dài\nChi phí có thể tăng');box(453,70,345,140,'Thân lớn\nCó thể bù hiệu ứng')
  arrow(214,212,349,295);arrow(626,212,491,295);box(165,298,510,110,'Phụ thuộc quy mô so sánh','#52605b')
 elif kind=='diagram_swim':
  txt(35,35,'HAI CẶP CHÂN CHÈO',32,b.GOLD,True)
  for y,lab in [(150,'Cặp trước'),(330,'Cặp sau')]:
   for x in (280,560):d.ellipse((x-70,y-38,x+70,y+38),fill='#77a5a2',outline=b.BLUE,width=3)
   txt(55,y-16,lab,27)
  for x in (280,560):arrow(x,195,x,282)
  txt(38,430,'Tương tác dòng nước, sơ đồ nguyên lý',26,b.MUTED)
 elif kind=='diagram_diet':flow('Hai mẫu elasmosaurid','Thức ăn đáy hóa thạch','Không gán cho mẫu Kansas')
 elif kind=='diagram_stones':
  txt(35,30,'GASTROLITH · ĐÁ VÙNG BỤNG',30,b.GOLD,True)
  d.ellipse((95,115,745,386),outline=b.BLUE,width=4)
  for i in range(15):
   x=200+(i*137)%430;y=170+(i*73)%155
   d.ellipse((x-25,y-16,x+25,y+16),fill=['#b3a487','#8c8e7f','#c7b696'][i%3],outline=b.GOLD,width=2)
  txt(45,430,'Minh họa, không phải vị trí đo ở mẫu thật',25,b.MUTED)
 elif kind=='diagram_context':flow('Vị trí và trầm tích','Dấu vết trên xương','Suy luận thận trọng')
 elif kind=='diagram_type':
  txt(35,27,'ANSP 10081 · MẪU ĐỊNH DANH',31,b.GOLD,True)
  for i in range(12):
   x=75+i*58;d.rounded_rectangle((x,185,x+43,235),8,fill='#c8b58e',outline=b.GOLD)
  d.polygon([(55,275),(143,280),(164,333),(60,347)],fill='#b0a080',outline=b.GOLD,width=3)
  txt(230,283,'Mảnh sọ + đốt sống',34);txt(52,418,'Sơ đồ, không sao chép vật mẫu',28,b.MUTED)
 elif kind=='diagram_sources':flow('Hóa thạch · 2013','Mô hình khớp · 2008','Động lực học · 2022')
 else:raise ValueError(kind)
 return im
