from PIL import Image,ImageDraw
import plate_helpers as b
import math
W,H=840,480
def draw_diagram(kind):
 im=Image.new('RGB',(W,H),'#102b35');d=ImageDraw.Draw(im)
 def txt(x,y,s,sz=28,color=b.WHITE,bold=False):b.text(d,(x,y),s,sz,color,bold)
 def box(x,y,w,h,s,col='#305660',fs=29):
  d.rounded_rectangle((x,y,x+w,y+h),radius=13,fill=col,outline=b.BLUE,width=2)
  lines=s.split('\n')
  for i,l in enumerate(lines):d.text((x+w/2,y+h/2+(i-(len(lines)-1)/2)*fs*1.2),l,font=b.font(fs,True),fill=b.WHITE,anchor='mm')
 def arrow(x1,y1,x2,y2):
  d.line((x1,y1,x2,y2),fill=b.GOLD,width=5);a=math.atan2(y2-y1,x2-x1);d.polygon([(x2,y2),(x2-17*math.cos(a-.5),y2-17*math.sin(a-.5)),(x2-17*math.cos(a+.5),y2-17*math.sin(a+.5))],fill=b.GOLD)
 def lineaxes(maximum):
  x=lambda v:76+700*v/maximum
  d.line((76,370,776,370),fill=b.BLUE,width=3)
  step=5 if maximum>=20 else 2
  for i in range(0,maximum+1,step):
   d.line((x(i),360,x(i),380),fill=b.WHITE,width=2);d.text((x(i),394),str(i),font=b.font(25),fill=b.WHITE,anchor='mt')
  return x
 if kind=='diagram_evidence':
  box(30,55,375,133,'Răng · sọ · xương\n(hóa thạch)','#285862');box(435,55,375,133,'Mô mềm · màu\n(suy luận)','#52605b');arrow(217,188,345,282);arrow(620,188,495,282);box(178,285,484,105,'Tái dựng có giả định')
 elif kind=='diagram_site':
  txt(28,20,'VỊ TRÍ NGÀY NAY',28,b.GOLD,True)
  d.polygon([(365,96),(420,77),(463,128),(451,193),(402,235),(372,193),(385,151)],fill='#96866e',outline=b.BLUE,width=3)
  d.polygon([(360,251),(443,217),(575,243),(638,305),(562,390),(435,411),(365,357),(302,298)],fill='#85745e',outline=b.BLUE,width=3)
  d.ellipse((400,166,423,189),fill=b.GOLD);d.line((413,177,632,128),fill=b.GOLD,width=3);txt(520,84,'Peterborough',30,b.GOLD,True);txt(215,250,'Pháp',33);d.ellipse((393,248,416,271),fill='#a7dfd1');txt(46,428,'Sơ đồ vị trí, không phải bản đồ Jura',28,b.MUTED)
 elif kind=='diagram_tooth':
  d.polygon([(172,349),(162,167),(188,97),(258,32),(293,112),(315,200),(322,349)],fill='#ccbd91',outline=b.GOLD,width=3)
  for i in range(5):d.line((185+i*27,340,244+i*6,99),fill='#907e5f',width=3)
  d.rectangle((162,349,323,435),fill='#8f826a')
  txt(424,87,'1873',57,b.GOLD,True);txt(420,163,'Mẫu định danh',35);txt(420,216,'BHN 3R 197',32);txt(420,297,'Lille, Pháp',32,b.MUTED);txt(31,442,'Răng sơ đồ, không sao chép mẫu',26,b.MUTED)
 elif kind=='diagram_old':
  txt(32,34,'ƯỚC TÍNH THEO MẢNH XƯƠNG (2003)',28,b.GOLD,True)
  box(84,102,665,100,'Xương sau hộp sọ (mẫu rời)');arrow(420,202,420,266)
  box(34,271,363,120,'Sọ ~1,26 m',fs=33);box(443,271,363,120,'Thân ~6,39 m',fs=33)
  txt(42,430,'Suy ra; không đo toàn bộ cá thể',28,b.MUTED)
 elif kind=='diagram_french':
  # 45 vertebral elements, schematic rows, not anatomical reconstruction
  for i in range(45):
   x=45+(i%15)*51;y=65+(i//15)*74
   d.rounded_rectangle((x,y,x+40,y+52),radius=8,fill='#a6977e',outline=b.GOLD,width=1)
  txt(48,305,'45 đốt sống',40,b.GOLD,True);txt(48,368,'~3,2 m phần xương bảo tồn',36);txt(48,437,'Không phải chiều dài toàn thân',27,b.MUTED)
 elif kind=='diagram_tv':
  x=lineaxes(25);txt(34,30,'CHIỀU DÀI (m) · HAI NGỮ CẢNH',30,b.GOLD,True)
  d.rectangle((x(0),108,x(25),164),fill='#907e71');txt(80,69,'25 m · tái dựng truyền hình 1999',28)
  d.rectangle((x(0),241,x(8.09),297),fill=b.BLUE);txt(80,199,'8,09 m · ước tính cao trong tập mẫu 2026',27,b.GOLD,True)
  txt(50,445,'Không phải hai cá thể được đo trực tiếp',25,b.MUTED)
 elif kind=='diagram_identify':
  box(87,54,665,90,'Mảnh xương (chưa rõ loài)');arrow(420,144,420,200);box(63,206,718,104,'Đối chiếu mẫu + địa tầng + đặc điểm');arrow(420,310,420,366);box(205,368,430,82,'Định danh có giới hạn','#4d5f56',27)
 elif kind=='diagram_scale':
  x=lineaxes(10);txt(35,25,'MÔ HÌNH 37 MẪU 2026 (m)',30,b.GOLD,True)
  d.rectangle((x(2.46),175,x(8.09),255),fill='#62b8b4')
  d.line((x(2.46),150,x(2.46),276),fill=b.GOLD,width=4);d.line((x(8.09),150,x(8.09),276),fill=b.GOLD,width=4)
  txt(x(2.46)-48,97,'2,46',37,b.GOLD,True);txt(x(8.09)-40,97,'8,09',37,b.GOLD,True)
  txt(48,435,'Khoảng kết quả tính toán, không phải CI',25,b.MUTED)
 elif kind=='diagram_skull':
  txt(30,25,'TỶ LỆ SỌ / CHIỀU DÀI BỘ XƯƠNG',29,b.GOLD,True)
  d.rectangle((70,153,770,239),fill='#385a65');d.rectangle((70,153,70+700*.24,239),fill=b.GOLD)
  txt(78,260,'24% sọ',32,b.GOLD,True);txt(345,260,'76% phần còn lại',32)
  txt(40,370,'Tỷ lệ trên mô hình bộ xương 2026',28);txt(40,420,'Không phải số đo da, mô mềm',27,b.MUTED)
 elif kind=='diagram_tank':
  txt(30,25,'SO VỚI CHÂN SAU HOẠT ĐỘNG RIÊNG',28,b.GOLD,True)
  for y,val,lab in [(130,60,'Lực đẩy'),(275,40,'Hiệu suất')]:
   txt(36,y-46,lab,32);d.rectangle((36,y,36+700*(val/100),y+50),fill='#65b5b2');txt(50+700*(val/100),y+4,'+'+str(val)+'%',36,b.GOLD,True)
  txt(42,416,'Tối đa trong điều kiện bể thử nghiệm',28,b.MUTED)
 elif kind=='diagram_bite':
  box(55,55,340,115,'Xương sọ');box(445,55,340,115,'Cơ và đòn bẩy');arrow(230,170,330,265);arrow(615,170,510,265);box(168,269,504,110,'Mô hình cơ học');txt(35,421,'Cần giả định, không phải phép đo trực tiếp',25,b.MUTED)
 elif kind=='diagram_family':
  x=lineaxes(15);txt(34,27,'ƯỚC TÍNH KHÁC LOÀI (m)',30,b.GOLD,True);d.rectangle((x(0),107,x(8.09),162),fill='#65b5b2');txt(80,66,'Liopleurodon: 8,09',28)
  d.rectangle((x(0),251,x(12.2),306),fill='#8f8372');txt(80,205,'Một số pliosaurid khác: 12,2',29);txt(38,445,'Không gán kích thước họ hàng sang loài',25,b.MUTED)
 elif kind=='diagram_sources':
  box(42,48,756,105,'Dữ liệu mẫu hóa thạch');arrow(420,153,420,205);box(42,210,756,105,'Mô hình tỷ lệ / cơ học');arrow(420,315,420,369);box(124,370,592,86,'Kết luận có giới hạn',fs=29)
 else:raise ValueError(kind)
 return im
