from PIL import Image,ImageDraw
import plate_helpers as b
W,H=840,480
def draw_diagram(kind):
 im=Image.new('RGB',(W,H),'#102b35');d=ImageDraw.Draw(im)
 def txt(x,y,s,sz=28,color=b.WHITE,bold=False):b.text(d,(x,y),s,sz,color,bold)
 def box(x,y,w,h,s,col='#305660',fs=29):
  d.rounded_rectangle((x,y,x+w,y+h),radius=13,fill=col,outline=b.BLUE,width=2)
  lines=s.split('\n');h0=fs*1.2
  for i,l in enumerate(lines):d.text((x+w/2,y+h/2+(i-(len(lines)-1)/2)*h0),l,font=b.font(fs,True),fill=b.WHITE,anchor='mm')
 def arrow(x1,y1,x2,y2):
  import math
  d.line((x1,y1,x2,y2),fill=b.GOLD,width=5);a=math.atan2(y2-y1,x2-x1);d.polygon([(x2,y2),(x2-17*math.cos(a-.5),y2-17*math.sin(a-.5)),(x2-17*math.cos(a+.5),y2-17*math.sin(a+.5))],fill=b.GOLD)
 if kind=='diagram_taxonomy':
  box(250,32,340,80,'Bò sát có vảy')
  arrow(420,112,420,159);box(245,164,350,80,'Họ Mosasauridae')
  arrow(420,244,420,291);box(204,296,432,82,'Chi Mosasaurus','#315d54')
  txt(32,415,'Sơ đồ rút gọn, không phải cây phát sinh đầy đủ',25,b.MUTED)
 elif kind=='diagram_evidence':
  box(34,65,350,145,'Bằng chứng\nxương, răng','#285862')
  box(456,65,350,145,'Suy luận\nhình dáng, da','#3e5457')
  arrow(385,138,454,138)
  box(166,299,508,95,'CGI có giả định','#294a4c')
  arrow(210,211,370,296);arrow(630,211,470,296)
 elif kind=='diagram_bones':
  txt(32,28,'NHÓM PHẦN XƯƠNG BẢO TỒN',30,b.GOLD,True)
  box(32,120,365,120,'Sọ + hàm');box(443,120,365,120,'Đốt sống')
  box(32,273,365,120,'Xương sườn');box(443,273,365,120,'Xương khác')
 elif kind in ('diagram_scale','diagram_ratio'):
  if kind=='diagram_scale':
   txt(40,45,'Mẫu CGI SV037',32,b.GOLD,True)
   d.line((92,212,748,212),fill=b.BLUE,width=9)
   for i in range(11):
    x=92+i*65.6;d.line((x,192,x,232),fill=b.WHITE,width=4)
    if i%2==0:txt(x-12,245,str(i),25)
   txt(278,304,'10 mét danh định',35,b.GOLD,True)
   txt(102,390,'Không phải số đo cá thể hóa thạch',28,b.MUTED)
  else:
   txt(42,45,'Quan hệ chiều dài đầu – thân',32,b.GOLD,True)
   box(40,146,225,116,'Sọ phục dựng\n> 1,7 m',fs=27)
   arrow(270,204,390,204);txt(289,146,'×10',30,b.GOLD,True)
   box(396,146,402,116,'Cơ thể ước tính\n~ 17 m',fs=30)
   txt(57,326,'Thay hệ số → thay ước tính',35,b.BLUE,True)
   txt(64,395,'Không phải chiều dài cơ thể đã đo',28,b.MUTED)
 elif kind=='diagram_wear':
  txt(30,27,'MINH HỌA VẾT MÒN',32,b.GOLD,True)
  d.rounded_rectangle((55,100,785,370),radius=35,fill='#b9a47e',outline=b.GOLD,width=4)
  import random
  r=random.Random(22)
  for i in range(44):
   x=r.randint(80,730);y=r.randint(115,330);d.line((x,y,x+r.randint(6,38),y+r.randint(2,25)),fill='#655a45',width=r.randint(1,4))
  txt(110,403,'Không phải ảnh kính hiển vi của mẫu thật',26,b.MUTED)
 elif kind=='diagram_groups':
  txt(40,35,'5 nhóm loài trong nghiên cứu',33,b.GOLD,True)
  for i in range(5):
   x=90+i*137;d.ellipse((x-40,145,x+40,225),fill='#315a61',outline=b.BLUE,width=3);txt(x-12,167,str(i+1),31,b.WHITE,True)
  txt(94,306,'So sánh vết mòn răng giữa các nhóm',30)
  txt(100,380,'Không vẽ dữ liệu định lượng giả',29,b.MUTED)
 elif kind=='diagram_ecology':
  box(140,50,560,80,'Mạng lưới sinh vật nhỏ')
  arrow(420,130,420,180);box(140,185,560,85,'Động vật biển khác nhau')
  arrow(420,270,420,320);box(140,325,560,85,'Kẻ săn mồi lớn','#43534c')
 elif kind=='diagram_timeline':
  txt(40,58,'Cuối kỷ Phấn Trắng',34,b.GOLD,True)
  d.line((70,251,770,251),fill=b.BLUE,width=6)
  for x,s in [(70,'68 Ma'),(300,'67 Ma'),(540,'66 Ma')]:
   d.line((x,229,x,273),fill=b.WHITE,width=4);txt(x-18,289,s,27)
  d.line((540,126,540,226),fill=b.GOLD,width=6);txt(445,83,'K–Pg',33,b.GOLD,True)
  txt(550,360,'Cổ Cận',27,b.MUTED)
 elif kind=='diagram_impact':
  box(100,38,640,84,'Va chạm Chicxulub','#46534e')
  arrow(420,122,420,170)
  box(34,175,370,103,'Ánh sáng,\nkhí hậu',fs=29)
  box(436,175,370,103,'Hóa học biển,\naxit hóa',fs=29)
  arrow(220,278,360,333);arrow(620,278,480,333)
  box(115,338,610,92,'Khủng hoảng sinh thái')
 else:raise ValueError(kind)
 return im
