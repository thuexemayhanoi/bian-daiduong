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
  for i,l in enumerate(lines):d.text((x+w/2,y+h/2+(i-(len(lines)-1)/2)*fs*1.20),l,font=b.font(fs,True),fill=b.WHITE,anchor='mm')
 def arrow(x1,y1,x2,y2):
  d.line((x1,y1,x2,y2),fill=b.GOLD,width=5);a=math.atan2(y2-y1,x2-x1);d.polygon([(x2,y2),(x2-17*math.cos(a-.5),y2-17*math.sin(a-.5)),(x2-17*math.cos(a+.5),y2-17*math.sin(a+.5))],fill=b.GOLD)
 def lineaxes(maximum):
  x=lambda v:76+700*v/maximum
  d.line((76,382,776,382),fill=b.BLUE,width=3)
  for i in range(0,maximum+1,2):
   d.line((x(i),372,x(i),392),fill=b.WHITE,width=2);d.text((x(i),406),str(i),font=b.font(25),fill=b.WHITE,anchor='mt')
  return x
 if kind=='diagram_evidence':
  box(25,55,380,130,'Xương và răng\n(dữ kiện)');box(435,55,380,130,'Mô mềm và màu\n(suy luận)','#52605b');arrow(215,186,344,282);arrow(625,186,496,282);box(178,285,484,110,'Tái dựng có giả định')
 elif kind=='diagram_site':
  txt(30,25,'SƠ ĐỒ KHÁI QUÁT VỊ TRÍ',28,b.GOLD,True)
  d.polygon([(164,156),(238,104),(335,90),(422,120),(484,68),(566,78),(631,140),(670,236),(596,339),(459,365),(390,320),(290,352),(158,277)],fill='#93836b',outline=b.BLUE,width=3)
  d.ellipse((414,146,549,265),fill='#668a95',outline=b.GOLD,width=3);d.line((510,193,687,135),fill=b.GOLD,width=4);txt(525,97,'Eromanga',31,b.GOLD,True)
  txt(44,392,'Biển cổ trong nội địa Australia',30);txt(44,438,'Không phải bản đồ cổ địa lý chính xác',25,b.MUTED)
 elif kind=='diagram_type':
  txt(32,27,'1924 · MẪU QM F1609',32,b.GOLD,True)
  for j in range(2):
   x=65+j*390;y=162+j*36
   d.polygon([(x,y+45),(x+25,y),(x+330,y+8),(x+340,y+88),(x+38,y+104)],fill='#a59775',outline=b.GOLD,width=3)
   for i in range(3):
    a=x+62+i*86;d.ellipse((a,y+8,a+43,y+51),fill='#6f6655',outline='#dbcc9e',width=4)
  txt(45,350,'2 mảnh hàm · dấu tích 6 răng',37,b.GOLD,True);txt(45,420,'Sơ đồ, không sao chép mẫu vật',27,b.MUTED)
 elif kind=='diagram_identity':
  box(70,48,700,102,'Mẫu gốc: tên khoa học');arrow(420,150,420,207);box(70,208,700,102,'Đối chiếu đặc điểm mẫu khác');arrow(420,310,420,367);box(142,368,556,85,'Gán tên có giới hạn','#52605b')
 elif kind=='diagram_teeth':
  txt(29,26,'RĂNG LỚN: GẦN 30 cm',31,b.GOLD,True)
  d.polygon([(277,362),(278,236),(310,120),(362,45),(404,152),(430,258),(432,362)],fill='#d8c6a0',outline=b.GOLD,width=3)
  d.rectangle((277,362,432,438),fill='#857962');d.line((215,52,215,438),fill=b.BLUE,width=4)
  for y in (52,438):d.line((198,y,232,y),fill=b.BLUE,width=4)
  txt(465,145,'Chiều dài răng',32);txt(465,193,'không đồng nghĩa',29);txt(465,236,'phần lộ ngoài lợi.',29);txt(35,447,'Sơ đồ hình nón · không theo tỷ lệ',24,b.MUTED)
 elif kind=='diagram_lever':
  txt(29,30,'NGUYÊN LÝ ĐÒN BẨY HÀM',31,b.GOLD,True)
  d.polygon([(102,190),(674,200),(715,236),(102,243)],fill='#c5b18a',outline=b.GOLD,width=3)
  d.polygon([(102,245),(700,316),(690,355),(102,287)],fill='#9c8469',outline=b.GOLD,width=3)
  d.ellipse((73,215,132,274),fill=b.BLUE);txt(32,310,'Khớp',30)
  arrow(285,310,282,116);txt(327,90,'Hướng cơ (sơ đồ)',29);arrow(651,350,651,272);txt(495,386,'Vị trí cắn',28)
  txt(30,440,'Không phải phép đo lực cắn',26,b.MUTED)
 elif kind=='diagram_mount':
  txt(30,25,'CHIỀU DÀI TRƯNG BÀY (m)',30,b.GOLD,True)
  x=lineaxes(14);d.rectangle((x(0),160,x(12.8),234),fill='#a38a75');txt(78,94,'12,8 m · bộ dựng Harvard',34,b.GOLD,True)
  txt(70,286,'Không phải chiều dài xương nguyên vẹn',29)
 elif kind=='diagram_plaster':
  txt(30,25,'TỶ LỆ VẬT LIỆU TRƯNG BÀY',30,b.GOLD,True)
  for i in range(12):
   d.rounded_rectangle((58+i*60,140,108+i*60,236),radius=10,fill='#aa927d' if i>=8 else '#65b5b2')
  txt(57,261,'~2/3 phần còn lại',32,b.WHITE,True);txt(518,261,'~1/3',32,b.GOLD,True);txt(518,305,'thạch cao',28)
  txt(40,416,'Minh họa tỉ lệ, không vị trí xương thật',26,b.MUTED)
 elif kind=='diagram_tax1':
  box(46,42,748,92,'Kronosaurus: chỉ mẫu gốc')
  box(25,203,387,116,'Eiectus\n(mẫu Harvard)');box(428,203,387,116,'Monquirasaurus\n(mẫu Colombia)')
  txt(36,376,'Phương án của nghiên cứu 2022',30,b.GOLD,True);txt(36,425,'Không phải đồng thuận tuyệt đối',27,b.MUTED)
 elif kind=='diagram_tax2':
  box(38,43,764,103,'Eiectus: MCZ 1285 / 1284')
  box(38,207,764,116,'QM F18827: ứng viên\nmẫu định danh thay thế')
  txt(38,363,'Đánh giá tiếp · chưa chỉ định chính thức',29,b.GOLD,True);txt(38,426,'Quan điểm trong danh sách 2023',26,b.MUTED)
 elif kind=='diagram_scale':
  txt(32,25,'HAI ƯỚC TÍNH LỊCH SỬ (m)',31,b.GOLD,True);x=lineaxes(12)
  d.rectangle((x(8),120,x(10),178),fill='#65b5b2');txt(76,70,'8–10 m · Australian Museum',32)
  d.rectangle((x(0),272,x(11),330),fill='#a38b74');txt(76,224,'Tới 11 m · Queensland Museum 2018',29)
  txt(47,447,'Không phải cực trị đã được xác nhận',25,b.MUTED)
 elif kind=='diagram_ratio':
  box(32,52,350,119,'Sọ bảo tồn');box(458,52,350,119,'Tỷ lệ sọ/thân');arrow(207,171,327,265);arrow(633,171,513,265)
  box(141,270,558,112,'Ước tính có giả định');txt(31,426,'Không quy mốc CGI 9 m thành số đo',26,b.MUTED)
 elif kind=='diagram_swim':
  txt(28,25,'DÒNG NƯỚC VÀ HAI CẶP CHI',30,b.GOLD,True)
  for y in (135,313):
   d.ellipse((150,y-50,326,y+50),fill='#659d9e',outline=b.BLUE,width=3);d.ellipse((520,y-50,696,y+50),fill='#759c87',outline=b.BLUE,width=3)
  for y in (130,230,320):arrow(349,y,493,y)
  txt(172,393,'Cặp trước',31);txt(531,393,'Cặp sau',31);txt(34,447,'Sơ đồ luồng, không mô phỏng vật lý',25,b.MUTED)
 elif kind=='diagram_diet':
  box(44,58,752,106,'Các mảnh xương liên quan');arrow(420,164,420,220)
  box(44,225,752,106,'Vị trí + dấu vết + trầm tích');arrow(420,331,420,384);box(152,387,536,75,'Giả thuyết thức ăn',fs=28)
 elif kind=='diagram_conserve':
  box(39,56,350,125,'Mảnh xương gốc');box(451,56,350,125,'Giá đỡ bảo quản','#52605b');arrow(214,181,341,275);arrow(626,181,499,275);box(134,279,572,112,'Trưng bày có chú giải')
 elif kind=='diagram_time':
  txt(30,29,'MỐC NGHIÊN CỨU',31,b.GOLD,True)
  for x,year,lab in [(57,'1924','Đặt tên'),(330,'2022','Xem lại'),(600,'2023','Đối chiếu')]:
   box(x,142,186,91,year,fs=31);txt(x,260,lab,29)
  arrow(244,187,325,187);arrow(517,187,595,187)
  txt(37,399,'Trình tự sự kiện, khoảng cách không tỷ lệ',26,b.MUTED)
 elif kind=='diagram_sources':
  box(50,47,740,100,'Hóa thạch và mô tả gốc');arrow(420,147,420,201);box(50,205,740,104,'Kiểm tra các giả thuyết');arrow(420,309,420,360);box(139,365,562,91,'Kết luận có giới hạn')
 else:raise ValueError(kind)
 return im
