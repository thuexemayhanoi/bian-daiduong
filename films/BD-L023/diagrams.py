from PIL import Image,ImageDraw
import plate_helpers as b
import math
W,H=840,480
def draw_diagram(kind):
 im=Image.new('RGB',(W,H),'#102b35');d=ImageDraw.Draw(im)
 def txt(x,y,s,sz=28,color=b.WHITE,bold=False):b.text(d,(x,y),s,sz,color,bold)
 def box(x,y,w,h,s,col='#305660',fs=29):
  d.rounded_rectangle((x,y,x+w,y+h),radius=13,fill=col,outline=b.BLUE,width=2)
  lines=s.split('\n');h0=fs*1.2
  for i,l in enumerate(lines):d.text((x+w/2,y+h/2+(i-(len(lines)-1)/2)*h0),l,font=b.font(fs,True),fill=b.WHITE,anchor='mm')
 def arrow(x1,y1,x2,y2):
  d.line((x1,y1,x2,y2),fill=b.GOLD,width=5);a=math.atan2(y2-y1,x2-x1);d.polygon([(x2,y2),(x2-17*math.cos(a-.5),y2-17*math.sin(a-.5)),(x2-17*math.cos(a+.5),y2-17*math.sin(a+.5))],fill=b.GOLD)
 if kind=='diagram_taxonomy':
  box(220,25,400,80,'Cá voi có răng')
  arrow(420,105,420,149);box(205,150,430,80,'Physeteroidea')
  arrow(420,230,220,301);arrow(420,230,620,301)
  box(25,305,390,90,'Livyatan\n(nhánh cổ)',fs=28);box(425,305,390,90,'Cá nhà táng\nhiện đại',fs=28)
  txt(52,420,'Nhóm rút gọn, không phải cây đầy đủ',26,b.MUTED)
 elif kind=='diagram_evidence':
  box(34,65,350,145,'Bằng chứng\nxương, răng','#285862')
  box(456,65,350,145,'Suy luận\nhình dáng, chức năng','#3e5457',fs=27)
  arrow(385,138,454,138)
  box(166,299,508,95,'CGI có giả định','#294a4c')
  arrow(210,211,370,296);arrow(630,211,470,296)
 elif kind=='diagram_site':
  txt(47,28,'VỊ TRÍ KHÁI QUÁT',31,b.GOLD,True)
  d.polygon([(312,80),(385,83),(428,163),(400,230),(437,285),(557,341),(481,430),(348,372),(299,247),(208,166)],fill='#8c826a',outline=b.BLUE)
  d.ellipse((290,237,316,263),fill=b.GOLD)
  d.line((303,250,145,316),fill=b.GOLD,width=4);txt(35,325,'Pisco, Peru',28)
  txt(466,150,'Nam Mỹ',32,b.WHITE,True);txt(32,104,'Thái Bình',28,b.MUTED);txt(32,141,'Dương',28,b.MUTED)
  txt(32,435,'Sơ đồ vị trí, không phải bản đồ khảo sát',24,b.MUTED)
 elif kind in ('diagram_ageold','diagram_age'):
  txt(32,25,'TRIỆU NĂM TRƯỚC (Ma)',32,b.GOLD,True)
  d.line((72,250,764,250),fill=b.BLUE,width=5)
  conv=lambda t:72+(14-t)*115
  for t in range(8,15):
   x=conv(t);d.line((x,238,x,267),fill=b.WHITE,width=3);txt(x-14,280,str(t),24)
  lo,hi=(12,13) if kind=='diagram_ageold' else (8.9,9.9)
  d.rectangle((conv(hi),180,conv(lo),235),fill='#edc078')
  txt(80,93,'12–13 Ma (bài 2010)' if kind=='diagram_ageold' else '9,9–8,9 Ma (cập nhật 2017)',35,b.GOLD,True)
  txt(72,374,'Đã thay bằng tuổi cập nhật' if kind=='diagram_ageold' else 'Tortonian · Miocen muộn',29)
 elif kind=='diagram_dating':
  for i in range(5):d.rectangle((55,65+i*65,320,122+i*65),fill=['#a18a65','#5d6558','#c0a77b','#746a54','#9da096'][i])
  txt(62,390,'Lớp trầm tích',27)
  box(410,55,390,110,'Tảo cát',fs=30);box(410,212,390,110,'Địa niên đại',fs=30)
  arrow(320,145,405,110);arrow(320,257,405,265);txt(410,367,'Đối chiếu tuổi mẫu',27,b.GOLD,True)
 elif kind=='diagram_name':
  box(120,50,600,110,'Leviathan (2010)','#63584b')
  arrow(420,165,420,275)
  txt(465,200,'Tên đã dùng',27,b.MUTED)
  box(120,280,600,110,'Livyatan melvillei','#315d54')
 elif kind=='diagram_skull':
  txt(34,36,'SỌ MẪU CHUẨN',32,b.GOLD,True)
  d.rounded_rectangle((95,137,742,256),radius=38,fill='#b5a585',outline=b.GOLD,width=3)
  d.line((95,282,742,282),fill=b.BLUE,width=5)
  for i in (95,742):d.line((i,270,i,298),fill=b.BLUE,width=4)
  txt(303,315,'~ 3 mét',40,b.GOLD,True)
  txt(68,402,'Minh họa kích thước, không phải scan sọ',26,b.MUTED)
 elif kind=='diagram_tooth':
  txt(40,26,'MỘT RĂNG LỚN · MINH HỌA',29,b.GOLD,True)
  d.polygon([(380,72),(419,137),(445,220),(432,375),(378,411),(337,374),(325,228),(347,125)],fill='#d8c5a0',outline=b.GOLD,width=4)
  d.line((329,220,441,220),fill='#856f55',width=5)
  d.line((235,72,235,411),fill=b.BLUE,width=5)
  for y in (72,411):d.line((220,y,252,y),fill=b.BLUE,width=4)
  txt(50,222,'>36 cm',33,b.GOLD,True);txt(490,140,'Thân răng',29);txt(490,295,'Chân răng',29)
  d.line((450,173,485,173),fill=b.WHITE,width=3);d.line((440,315,485,315),fill=b.WHITE,width=3)
  txt(102,438,'Chiều dài gồm cả phần chân răng',26,b.MUTED)
 elif kind=='diagram_diet':
  box(90,50,660,115,'Răng và hàm lớn')
  arrow(420,170,420,270);box(90,275,660,115,'Con mồi lớn khả dĩ\n(suy luận)','#46564f',fs=30)
  txt(85,428,'Không có bữa ăn trực tiếp được quan sát',25,b.MUTED)
 elif kind=='diagram_compare':
  for x,title,upper in [(25,'Cá nhà táng',False),(430,'Livyatan',True)]:
   txt(x+20,40,title,31,b.GOLD,True)
   d.rounded_rectangle((x+25,125,x+365,324),radius=35,fill='#586d70',outline=b.BLUE,width=2)
   d.rounded_rectangle((x+45,190,x+345,250),radius=12,fill='#162731')
   for i in range(8):
    z=x+60+i*33
    d.polygon([(z,250),(z+13,221),(z+26,250)],fill='#d0c09d')
    if upper:d.polygon([(z,190),(z+13,219),(z+26,190)],fill='#d0c09d')
   txt(x+32,360,'Chủ yếu hàm dưới' if not upper else 'Cả hai hàm',26)
 elif kind in ('diagram_scale','diagram_range'):
  txt(45,39,'Chiều dài minh họa và ước tính',32,b.GOLD,True)
  d.line((75,244,765,244),fill=b.BLUE,width=6)
  for i in range(0,17,2):
   x=75+i*(690/16);d.line((x,228,x,263),fill=b.WHITE,width=3);txt(x-10,278,str(i),25)
  if kind=='diagram_scale':
   x=75+14*(690/16);d.line((x,110,x,225),fill=b.GOLD,width=6);txt(450,125,'14 m (CGI)',32,b.GOLD,True)
  else:
   d.rectangle((75+13*690/16,165,765,224),fill=b.GOLD);txt(448,100,'~ 13–16 m',36,b.GOLD,True)
  txt(60,385,'Không phải chiều dài đã đo trực tiếp',28,b.MUTED)
 elif kind=='diagram_upwelling':
  d.rectangle((0,100,840,480),fill='#235363');d.line((0,100,840,100),fill=b.BLUE,width=5)
  d.polygon([(0,480),(840,480),(840,240),(650,352),(430,395)],fill='#7c795f')
  arrow(140,380,140,170);arrow(270,380,270,170);arrow(400,365,400,170)
  txt(41,24,'NƯỚC GIÀU DINH DƯỠNG',31,b.GOLD,True);txt(485,155,'Nước trồi',32,b.WHITE,True)
 elif kind=='diagram_ecology':
  box(140,50,560,80,'Mạng lưới sinh vật nhỏ')
  arrow(420,130,420,180);box(140,185,560,85,'Động vật biển khác nhau')
  arrow(420,270,420,320);box(140,325,560,85,'Kẻ săn mồi lớn','#43534c')
 else:raise ValueError(kind)
 return im
