from PIL import Image,ImageDraw
import plate_helpers as b
import math
def draw_diagram(kind):
 im=Image.new('RGB',(840,480),'#132b35');d=ImageDraw.Draw(im)
 def text(x,y,s,n=27,c=b.WHITE,bold=False):b.text(d,(x,y),s,n,c,bold)
 def title(s):text(28,17,s,29,b.GOLD,True)
 def box(x,y,w,h,s,c=b.BLUE,n=26):
  d.rounded_rectangle((x,y,x+w,y+h),15,fill='#203d48',outline=c,width=3)
  text(x+13,y+12,b.wrap(d,s,n,w-26,True),n,c,True)
 def arrow(a,z,c=b.GOLD,width=5):
  d.line((a,z),fill=c,width=width);ang=math.atan2(z[1]-a[1],z[0]-a[0]);d.polygon([z,(z[0]-17*math.cos(ang-.45),z[1]-17*math.sin(ang-.45)),(z[0]-17*math.cos(ang+.45),z[1]-17*math.sin(ang+.45))],fill=c)
 def fish(x,y,s=1,col='#718a99',direction=1,lamp=False):
  def p(a,b):return (x+direction*a*s,y+b*s)
  pol=[p(-105,0),p(-142,-45),p(-136,0),p(-142,45),p(-105,0),p(-66,-32),p(29,-43),p(86,-15),p(105,0),p(81,25),p(10,34),p(-68,24)]
  d.polygon(pol,fill=col,outline='#c4d4d9')
  a,c=p(63,-11),p(53,-21);cx,cy=p(57,-13);d.ellipse((cx-7*s,cy-7*s,cx+7*s,cy+7*s),fill='#131f2f')
  if lamp:
   for j in range(6):
    cx,cy=p(-54+j*22,19);r=4*s;d.ellipse((cx-r,cy-r,cx+r,cy+r),fill='#c0f3ee')
 def foot(s='Sơ đồ nguyên lý · không theo tỷ lệ'):
  d.rounded_rectangle((56,410,784,454),10,fill='#10212c');text(70,418,s,22,b.MUTED)
 def flow(labels,head):
  title(head)
  for i,v in enumerate(labels):
   x=33+i*270;box(x,143,235,144,v,b.GOLD if i==1 else b.BLUE,n=25)
   if i<2:arrow((x+236,215),(x+267,215))
 if kind=='diagram_diversity':
  title('PHÂN LOẠI TRONG NGHIÊN CỨU 2024')
  box(65,112,318,172,'252 loài',b.GOLD,42);box(456,112,318,172,'34 chi',b.BLUE,42)
  text(67,315,'Không phải số liệu phân loại cố định.',28,b.WHITE)
 elif kind=='diagram_fins':
  title('CÁ XƯƠNG · VÂY')
  fish(426,253,1.9,lamp=True)
  d.polygon([(373,186),(418,123),(454,186)],fill='#7a9fab',outline='#cee3dc')
  d.ellipse((300,185,326,211),fill='#afcbd0')
  d.polygon([(454,300),(477,325),(492,300)],fill='#7a9fab',outline='#cee3dc')
  arrow((285,105),(313,184));text(65,77,'Vây mỡ',29,b.GOLD,True)
  arrow((530,99),(431,149));text(528,76,'Vây lưng',29,b.GOLD,True)
  arrow((579,358),(477,316));text(566,351,'Vây bụng',27,b.GOLD,True)
  arrow((127,342),(184,273));text(58,343,'Đuôi',26,b.GOLD,True)
 elif kind in ('diagram_depth','diagram_light'):
  title('CỘT NƯỚC · ÁNH SÁNG')
  for y,h,c,lab in [(75,85,'#26788c','0–200 m · tầng sáng'),(160,165,'#164653','200–1.000 m · chạng vạng'),(325,70,'#092134','> 1.000 m · sâu hơn')]:
   d.rectangle((40,y,800,y+h),fill=c,outline='#678a95');text(58,y+21,lab,30,b.WHITE,True)
  if kind=='diagram_light':arrow((734,106),(734,305),b.GOLD);text(510,275,'Ánh sáng yếu',24,b.GOLD,True)
 elif kind=='diagram_lamp':
  title('CẤU TRÚC CƠ QUAN PHÁT SÁNG')
  d.ellipse((120,95,470,382),fill='#213d46',outline=b.BLUE,width=4);d.ellipse((190,152,415,322),fill='#557a88',outline='#cbdae1',width=3)
  d.ellipse((260,187,345,269),fill='#e7ce8b');text(445,105,'Tế bào sáng',28,b.WHITE,True);arrow((445,143),(338,200))
  text(504,188,'Hướng sáng',27,b.GOLD,True);arrow((343,230),(727,231));text(445,290,'Cấu trúc quang học',25,b.WHITE)
 elif kind=='diagram_counter':
  title('NHÌN TỪ PHÍA DƯỚI')
  for i in range(2):
   x=39+i*397;d.rectangle((x,90,x+365,340),fill='#38677a');d.rectangle((x,90,x+365,146),fill='#739ba2')
   fish(x+194,210,1.1,'#132c3c' if i==0 else '#6c98a0',lamp=i==1)
   for j in range(3):arrow((x+80+j*100,99),(x+80+j*100,149),'#d4ddc7',3)
   text(x+12,350,'Không đối nền' if i==0 else 'Giảm tương phản',27,b.WHITE,True)
 elif kind=='diagram_control':
  title('THỬ NGHIỆM MULLAN VÀ CỘNG SỰ')
  box(45,106,345,145,'Ảnh cắt lớp + giải phẫu',b.BLUE)
  box(450,106,345,145,'9 loài trong mẫu',b.GOLD)
  arrow((391,184),(448,184));box(203,284,434,107,'Chưa thấy phát sáng hướng vào hốc mắt',b.BLUE,24)
 elif kind=='diagram_cycle':
  title('CHU KỲ NGÀY — ĐÊM')
  x=[130,315,505,705];y=[302,124,124,302]
  for j in range(3):arrow((x[j]+25,y[j]),(x[j+1]-12,y[j+1]))
  for j in range(4):fish(x[j],y[j],.46,lamp=True)
  for j,lab in enumerate(['Ngày','Hoàng hôn','Đêm','Rạng đông']):text(x[j]-54,338,lab,24,b.WHITE,True)
  text(42,78,'NÔNG HƠN',23,b.MUTED,True);text(42,220,'SÂU HƠN',23,b.MUTED,True)
 elif kind=='diagram_eddy':
  title('ĐỘ SÂU TRUNG BÌNH CÓ TRỌNG SỐ')
  left,right=150,690;top=91;h=250
  for m in [0,200,400,600,800]:
   y=top+m*h/800;d.line((118,y,759,y),fill='#55727f',width=2);text(40,y-12,str(m)+' m',22,b.MUTED)
  for i,(a,z,c) in enumerate([(497,296,b.GOLD),(652,202,b.BLUE)]):
   y=top+a*h/800;y2=top+z*h/800;arrow((left,y),(right,y2),c,5)
   text(left+10,y-43 if i==0 else y+11,f'{a} m',25,c,True);text(right-110,y2+12 if i==0 else y2-37,f'{z} m',25,c,True)
  text(left-15,365,'Ngày',28,b.WHITE,True);text(right-25,365,'Đêm',28,b.WHITE,True)
  text(50,412,'Số liệu 2 khối nước · Kwong et al., 2020',23,b.MUTED);return im
 elif kind=='diagram_drivers':
  title('YẾU TỐ ẢNH HƯỞNG')
  for i,lab in enumerate(['Ánh sáng','Thức ăn','Điều kiện nước']):
   x=38+i*269;box(x,112,228,118,lab,b.BLUE,25);arrow((x+114,235),(420,294),b.GOLD,3)
  box(230,295,380,90,'Hành vi đổi độ sâu',b.GOLD,27)
 elif kind=='diagram_food':flow(['Thực vật phù du','Động vật phù du','Cá đèn lồng'],'MỘT NHÁNH LƯỚI THỨC ĂN')
 elif kind=='diagram_predators':flow(['Vùng sâu','Cá đang di cư','Mực săn mồi'],'NGUY CƠ TRÊN ĐƯỜNG DI CƯ')
 elif kind=='diagram_partial':
  title('KHÔNG PHẢI MỌI CÁ THỂ ĐỀU DI CƯ')
  for j in range(4):fish(155+j*172,294,.49,lamp=True)
  for j in [0,2]:arrow((155+j*172,248),(155+j*172,135))
  for j in [0,2]:fish(155+j*172,112,.49,lamp=True)
  text(72,350,'Minh họa, không phải tỷ lệ quần thể',26,b.WHITE)
 elif kind=='diagram_sonar':
  title('THIẾT BỊ THỦY ÂM')
  d.line((35,104,805,104),fill=b.BLUE,width=4);d.polygon([(280,82),(540,82),(487,104),(318,104)],fill='#d0c0a7')
  d.polygon([(414,107),(244,300),(590,300)],fill='#234855',outline='#88cad2');arrow((414,119),(414,274),b.GOLD)
  for j in range(5):fish(220+j*94,299,.33,lamp=False)
  arrow((430,272),(430,123),b.BLUE);text(540,152,'Hồi âm',27,b.WHITE,True);text(48,353,'Tầng sinh vật phản xạ âm',28,b.GOLD,True)
 elif kind=='diagram_echo':
  title('HỒI ÂM GIẢ LẬP · KHÔNG PHẢI DỮ LIỆU')
  d.rectangle((95,82,787,338),fill='#102c42',outline='#7298a3',width=3)
  for j in range(1,4):d.line((95,82+j*64,787,82+j*64),fill='#315971',width=1)
  pts=[(96,267),(225,267),(325,119),(505,119),(618,267),(782,267)]
  for w,c in [(37,'#355b65'),(21,'#70a6a4'),(10,'#e1a15c')]:d.line(pts,fill=c,width=w,joint='curve')
  text(28,100,'Nông',19,b.WHITE);text(34,288,'Sâu',19,b.WHITE)
  for x,lab in [(99,'Ngày'),(376,'Đêm'),(643,'Ngày')]:text(x,352,lab,26,b.WHITE,True)
 elif kind=='diagram_sampling':
  title('KẾT HỢP BẰNG CHỨNG')
  for i,lab in enumerate(['Thủy âm','Lưới lấy mẫu','Camera']):
   x=38+i*269;box(x,112,228,118,lab,b.BLUE,25);arrow((x+114,235),(420,294),b.GOLD,3)
  box(230,295,380,90,'Bức tranh tổng hợp',b.GOLD,27)
 elif kind=='diagram_carbon':
  title('DI CƯ VẬN CHUYỂN VẬT CHẤT')
  d.rectangle((55,95,780,170),fill='#26788c');text(67,111,'Tầng nông: thức ăn',30,b.WHITE,True)
  fish(208,208,.72,lamp=True);fish(616,335,.72,lamp=True);arrow((315,218),(535,316))
  text(64,346,'Mang chất hữu cơ xuống sâu',27,b.GOLD,True)
 elif kind=='diagram_pump':
  title('BƠM CARBON SINH HỌC')
  d.rectangle((35,85,805,135),fill='#26788c');text(50,95,'Tầng nước mặt',30,b.WHITE,True)
  arrow((210,151),(210,333),b.BLUE,8);arrow((622,151),(622,333),b.GOLD,8)
  for i in range(5):d.ellipse((215+i%2*14,172+i*27,228+i%2*14,185+i*27),fill=b.MUTED)
  fish(648,222,.46,lamp=True);text(82,350,'Chìm thụ động',27,b.BLUE,True);text(481,350,'Di cư chủ động',27,b.GOLD,True)
 elif kind=='diagram_sources':
  title('NGHIÊN CỨU GỐC')
  for i,s in enumerate(['2017 · de Busserolles & Marshall','2020 · Kwong et al.','2023 · Mullan et al.','2024 · Martin, Carr & Sparks','2026 · Yang et al.']):text(49,77+61*i,s,30,b.WHITE,True)
 else:raise ValueError(kind)
 foot('Sơ đồ minh họa · không theo tỷ lệ' if kind!='diagram_echo' else 'Không phải biểu đồ hồi âm đo ngoài biển')
 return im
