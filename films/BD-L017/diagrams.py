from PIL import Image,ImageDraw
import plate_helpers as b
import math
text,wrap=b.text,b.wrap
BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
def draw_diagram(kind):
 im=Image.new('RGB',(840,480),'#102936');d=ImageDraw.Draw(im)
 def title(s):text(d,(30,25),s,30,GOLD,True)
 def box(x,y,w,h,s,sz=27,col=BLUE):
  d.rounded_rectangle((x,y,x+w,y+h),radius=12,fill='#254453',outline=col,width=3)
  q=wrap(d,s,sz,w-20,True);text(d,(x+10,y+(h-len(q.splitlines())*(sz+5))/2),q,sz,WHITE,True)
 def arrow(a,z,col=GOLD):
  d.line((*a,*z),fill=col,width=5)
  ang=math.atan2(z[1]-a[1],z[0]-a[0]);d.polygon([z,(z[0]-18*math.cos(ang-.5),z[1]-18*math.sin(ang-.5)),(z[0]-18*math.cos(ang+.5),z[1]-18*math.sin(ang+.5))],fill=col)
 def footer(s):text(d,(30,440),wrap(d,s,21,780),21,MUTED)
 if kind=='diagram_depth':
  for y in range(70,412):
   u=(y-70)/342;d.line((40,y,785,y),fill=(int(37-26*u),int(104-82*u),int(130-97*u)))
  for y,t in [(70,'Mặt biển'),(144,'200 m'),(220,'1.000 m'),(350,'2.228 m')]:
   d.line((45,y,785,y),fill='#84a8b5',width=2);text(d,(54,y+6),t,27,WHITE,True)
  d.ellipse((534,335,565,366),fill=GOLD);text(d,(575,325),'Mẫu chuẩn',25,GOLD,True);title('ĐỘ SÂU THU MẪU');footer('Sơ đồ không theo tỷ lệ độ sâu')
 elif kind=='diagram_tax':
  title('PHÂN LOẠI')
  for y,w,s in [(82,720,'Decapoda · giáp xác mười chân'),(186,572,'Anomura'),(291,420,'Kiwaidae · họ cua Yeti')]:
   x=(840-w)//2;box(x,y,w,78,s,29)
  arrow((420,160),(420,182));arrow((420,264),(420,289));footer('Tên thông dụng không phải tên nhánh phân loại')
 elif kind=='diagram_size':
  title('MỘT MẪU ĐỰC — BA PHÉP ĐO')
  for i,(lab,v) in enumerate([('Mai gồm mũi',58.6),('Mai không mũi',51.5),('Tổng chiều dài thân',88.4)]):
   y=111+103*i;text(d,(37,y-34),lab,27,WHITE,True);w=round(v*6.8);d.rounded_rectangle((38,y,38+w,y+33),radius=9,fill=BLUE if i<2 else GOLD);text(d,(48+w,y-4),str(v).replace('.',',')+' mm',28,WHITE,True)
  footer('Thanh theo tỷ lệ số đo; không đo sải càng')
 elif kind in ('diagram_flow','diagram_seep'):
  title('DÒNG CHẤT LƯU')
  d.rectangle((32,265,808,415),fill='#5c574d')
  for i in range(10):d.line((40,281+i*13,802,281+i*13),fill='#746b58',width=2)
  if kind=='diagram_flow':
   d.polygon([(102,266),(148,127),(198,110),(239,265)],fill='#7d8277',outline=GOLD,width=3)
   for i in range(36):
    x=172+math.sin(i*2.43)*(i*.9+3);y=105-i*2.1;d.ellipse((x-5,y-4,x+7,y+5),fill='#76878c')
   arrow((170,372),(170,145));text(d,(52,218),'Tập trung',26,WHITE,True)
   for x in (473,566,670):arrow((x,365),(x+16,237),BLUE)
   text(d,(459,189),'Khuếch tán',27,WHITE,True)
  else:
   for x in (270,376,480,582):arrow((x,366),(x-1,225),BLUE)
   box(35,82,300,100,'Chất lưu rò lạnh',28);box(504,82,294,100,'Costa Rica',28,GOLD)
   text(d,(67,300),'Nền trầm tích / đá',25,WHITE,True)
  footer('Không theo tỷ lệ; không mô phỏng nhiệt độ hay tốc độ')
 elif kind=='diagram_chemo':
  title('HÓA TỔNG HỢP')
  box(35,87,340,112,'Chất khử + chất nhận điện tử',29)
  box(465,87,340,112,'Năng lượng hóa học',29)
  arrow((376,143),(461,143));box(220,270,400,100,'Vi sinh vật tạo chất hữu cơ',30,GOLD);arrow((640,200),(420,265),BLUE)
  footer('Cơ chế giản lược; không phải phương trình hóa học')
 elif kind=='diagram_food':
  title('NĂNG LƯỢNG HÓA HỌC → MẠNG THỨC ĂN')
  box(252,78,335,86,'Vi sinh vật',31,GOLD)
  for x,w,s in [(34,235,'Động vật dùng vi khuẩn'),(548,252,'Động vật ăn mồi')]:box(x,232,w,110,s,26)
  arrow((335,166),(177,225));arrow((269,283),(544,283),BLUE)
  box(295,365,240,49,'Phân hủy',25);arrow((646,343),(527,364))
  footer('Sơ đồ khái niệm; quần xã khác nhau theo địa điểm')
 elif kind=='diagram_micro':
  title('VI KHUẨN BÁM NGOÀI SỢI TƠ')
  d.line((100,369,730,125),fill='#cebd91',width=32)
  for i in range(28):
   u=.08+.031*i;x=100+630*u;y=369-244*u
   for n in range(2):
    dx=(i%5-2)*4;dy=-36-9*n
    d.line([(x,y),(x+dx-13,y+dy/2),(x+dx+2,y+dy),(x+dx+8,y+dy-12)],fill=BLUE,width=4)
  text(d,(50,122),'Cụm vi khuẩn',26,BLUE,True);arrow((241,153),(334,228),BLUE)
  text(d,(451,349),'Bề mặt chitin',27,GOLD,True);arrow((560,340),(555,229))
  footer('Chỉ sơ đồ, không ảnh kính hiển vi và không đo kích thước')
 elif kind in ('diagram_evidence','diagram_harvest'):
  title('KIWA PURAVIDA · CƠ CHẾ / BẰNG CHỨNG')
  labels=['Hành vi đưa càng','Cấu trúc dạng lược','Đồng vị + axit béo'] if kind=='diagram_evidence' else ['Dòng chất lưu','Vi khuẩn trên tơ','Phần phụ miệng']
  for i,l in enumerate(labels):box(34+i*268,103,234,126,l,27)
  if kind=='diagram_harvest':
   arrow((269,165),(300,165));arrow((537,165),(568,165))
  for i in range(3):arrow((151+i*268,229),(420,294),BLUE)
  box(215,300,410,88,'Nguồn thức ăn từ vi khuẩn',28,GOLD);footer('Sơ đồ chức năng riêng K. puravida')
 elif kind in ('diagram_tyleri','diagram_brood'):
  title('KIWA TYLERI · EAST SCOTIA RIDGE')
  box(35,94,365,120,'Vùng phun ấm / gần nguồn',29,GOLD);box(440,94,365,120,'Nước lạnh ngoại vi',29)
  if kind=='diagram_brood':
   arrow((402,153),(436,153));box(35,270,365,96,'Đám cua trưởng thành',26);box(440,270,365,96,'Con cái mang trứng',26)
  else:
   box(35,270,365,96,'Nguồn hóa năng',28);box(440,270,365,96,'Giới hạn nhiệt độ',28)
  footer('Sơ đồ môi trường, không phải mẫu vật K. tyleri')
 elif kind=='diagram_compare':
  title('SO SÁNH BA ĐỊA ĐIỂM')
  for i,(s,t) in enumerate([('K. hirsuta','SE Pacific · ngoại vi phun'),('K. puravida','Costa Rica · rò methane'),('K. tyleri','East Scotia · phun ấm')]):
   y=80+i*113;box(32,y,297,91,s,27,GOLD);box(351,y,455,91,t,26);arrow((330,y+45),(349,y+45))
  footer('So sánh quan sát công bố, không phải bản đồ định vị')
 elif kind=='diagram_sources':
  title('HỒ SƠ THAM KHẢO')
  for i,s in enumerate(['2005 · Macpherson et al.','2008 · Goffredi et al.','2011 · Thurber et al.','2015 · Thatje & Marsh et al.','NOAA PMEL · NeMO']):
   text(d,(52,88+i*65),s,31,WHITE,True)
  footer('Nguồn gốc ghi trong research và SEO')
 else:raise ValueError(kind)
 return im
