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
 if kind=='diagram_evidence':
  box(35,55,360,135,'Sọ và giáp\n(hóa thạch)','#285862');box(445,55,360,135,'Thân sau\n(suy luận)','#52605b');arrow(210,190,340,285);arrow(625,190,500,285);box(200,288,440,105,'CGI có giả định')
 elif kind=='diagram_site':
  txt(33,26,'VỊ TRÍ NGÀY NAY',30,b.GOLD,True)
  d.polygon([(80,100),(248,70),(385,114),(515,93),(644,190),(698,281),(542,356),(360,345),(277,286),(120,250)],fill='#8f866f',outline=b.BLUE,width=3)
  d.ellipse((520,176,545,201),fill=b.GOLD);d.line((533,188,674,126),fill=b.GOLD,width=4);txt(594,79,'Ohio',34,b.GOLD,True);txt(285,222,'Bắc Mỹ',34);txt(40,404,'Sơ đồ vị trí, không phải cổ bản đồ',27,b.MUTED)
 elif kind=='diagram_shale':
  for i in range(6):d.rectangle((70,65+i*54,490,108+i*54),fill=['#657471','#52605e','#2d3538','#48504c','#303c3d','#6e7060'][i])
  txt(70,410,'Các lớp trầm tích',28);arrow(530,80,530,380);txt(570,180,'Thời gian',32,b.GOLD,True);txt(570,230,'Nén ép',30)
 elif kind=='diagram_joint':
  d.polygon([(100,125),(400,78),(553,150),(530,248),(285,269),(109,218)],fill='#a28a62',outline=b.GOLD,width=4)
  d.polygon([(425,152),(669,106),(785,194),(720,312),(551,302),(511,250)],fill='#536c69',outline=b.BLUE,width=4)
  d.ellipse((515,171,555,211),fill=b.GOLD);arrow(532,190,530,51);txt(375,12,'Khớp sọ–thân',29,b.GOLD,True);txt(190,160,'Sọ',34);txt(617,205,'Giáp',34);txt(68,374,'Sơ đồ khái niệm, không phải cấu trúc đo',26,b.MUTED)
 elif kind=='diagram_feeding':
  box(55,55,730,100,'Nâng sọ + hạ hàm dưới');arrow(420,155,420,205);box(85,208,670,100,'Miệng mở nhanh');arrow(420,310,420,358);box(175,360,490,80,'Hút nước? (suy luận)','#4e5b52',28)
 elif kind=='diagram_scale':
  txt(36,24,'CHIỀU DÀI ƯỚC TÍNH (m)',31,b.GOLD,True)
  x=lambda n:80+68*n
  d.line((80,350,760,350),fill=b.BLUE,width=4)
  for i in range(11):
   d.line((x(i),336,x(i),362),fill=b.WHITE,width=2);txt(x(i)-10,370,str(i),23)
  d.rectangle((x(5),100,x(10),153),fill='#7e827a');txt(x(5),59,'5–10 m (cũ)',27)
  d.rectangle((x(3.4)-5,232,x(3.4)+5,330),fill=b.GOLD);txt(37,198,'~3,4',29,b.GOLD,True)
  d.rectangle((x(4.1)-5,232,x(4.1)+5,330),fill='#a7dfd1');txt(371,198,'~4,1',29,'#a7dfd1',True)
  txt(50,439,'Hai giá trị ước tính năm 2023',27,b.MUTED)
 elif kind=='diagram_proxy':
  box(40,60,345,100,'Đo vùng sọ');box(455,60,345,100,'Đo miệng');arrow(210,165,210,260);arrow(625,165,625,260)
  box(35,268,355,108,'So với cá\nhiện đại',fs=28);box(450,268,355,108,'Kiểm tra\ntỉ lệ cơ thể',fs=28);txt(76,419,'Không ngoại suy máy móc từ cá mập',28,b.GOLD,True)
 elif kind=='diagram_ecology':
  box(120,55,600,112,'Hình dạng hàm');arrow(420,167,420,253);box(82,260,676,110,'Con mồi có phần cứng?','#495c53',30);txt(93,405,'Giả thuyết chức năng, không phải ghi hình',26,b.MUTED)
 else:raise ValueError(kind)
 return im
