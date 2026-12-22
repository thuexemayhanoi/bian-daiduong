from PIL import Image,ImageDraw
import plate_helpers as b
import math
def draw_diagram(kind):
 im=Image.new('RGB',(840,480),'#132b35');d=ImageDraw.Draw(im)
 def text(x,y,s,n=27,c=b.WHITE,bold=False):b.text(d,(x,y),s,n,c,bold)
 def title(s):text(28,17,s,30,b.GOLD,True)
 def box(x,y,w,h,s,c=b.BLUE):
  d.rounded_rectangle((x,y,x+w,y+h),15,fill='#203d48',outline=c,width=3)
  text(x+13,y+15,b.wrap(d,s,26,w-26,True),26,c,True)
 def arrow(a,z,c=b.GOLD):
  d.line((a,z),fill=c,width=5);ang=math.atan2(z[1]-a[1],z[0]-a[0]);d.polygon([z,(z[0]-17*math.cos(ang-.45),z[1]-17*math.sin(ang-.45)),(z[0]-17*math.cos(ang+.45),z[1]-17*math.sin(ang+.45))],fill=c)
 def foot():d.rounded_rectangle((72,403,768,449),10,fill='#10212c');text(85,412,'Sơ đồ nguyên lý · không theo tỷ lệ',23,b.MUTED)
 if kind=='diagram_history':
  title('PHÁT HIỆN → MÔ TẢ LOÀI')
  for i,(y,s) in enumerate([('2001','Phát hiện'),('2003','Báo cáo'),('2015','Đặt tên')]):
   x=36+i*264;box(x,150,238,150,y+' '+s); 
   if i<2:arrow((x+238,225),(x+260,225))
 elif kind=='diagram_depth':
  title('MẪU VẬT B14 · 2.780 m')
  for y,lab in [(92,'Mặt biển'),(155,'200 m'),(238,'1.000 m'),(346,'2.780 m')]:
   d.line((42,y,795,y),fill='#7199a8',width=3);text(55,y+5,lab,25,b.WHITE,True)
  d.ellipse((601,332,631,362),fill=b.GOLD);text(643,322,'Mẫu vật',25,b.GOLD,True)
 elif kind=='diagram_layers':
  title('MẶT CẮT VỎ MẪU KAIREI')
  for y,h,c,l in [(90,66,'#4d5961','Sulfua sắt'),(162,110,'#9a634e','Hữu cơ'),(278,104,'#9db8bc','Canxi cacbonat')]:
   d.rectangle((65,y,775,y+h),fill=c,outline=b.WHITE,width=2);text(85,y+16,l,31,'#fffafa',True)
 elif kind=='diagram_mech':
  title('VẾT NỨT TRONG KẾT CẤU NHIỀU LỚP')
  for y,c in [(105,'#4f5e65'),(190,'#ad7258'),(275,'#87a9b2')]:d.rectangle((60,y,780,y+84),fill=c,outline='#bfc9c8',width=2)
  arrow((405,55),(405,105));d.line([(405,105),(380,144),(429,168),(386,190),(445,205),(510,214)],fill=b.GOLD,width=7);text(540,142,'Vết nứt',27,b.WHITE,True)
 elif kind=='diagram_iron':
  title('SỰ KHOÁNG HÓA')
  box(30,100,362,110,'Lưu huỳnh từ ốc');box(449,100,362,110,'Ion sắt từ chất lưu');arrow((210,212),(315,283));arrow((625,212),(525,283))
  box(195,285,450,100,'Hạt sulfua sắt trong vảy',b.GOLD)
 elif kind=='diagram_experiment':
  title('MÔI TRƯỜNG ẢNH HƯỞNG KHOÁNG HÓA')
  for i,lab in enumerate(['Vảy sáng','Ủ trong Kairei','Khoáng sẫm']):
   x=30+i*268;box(x,135,240,128,lab)
   d.ellipse((x+72,280,x+165,365),fill=['#c7beb0','#9b9e94','#42434a'][i],outline=b.WHITE,width=3)
   if i<2:arrow((x+240,200),(x+265,200))
 elif kind=='diagram_color':
  title('DẠNG MÀU · CÙNG LOÀI')
  for i,(label,col,sc) in enumerate([('Kairei','#44464d','#3d3836'),('Solitaire','#c6b9a7','#ddcab3'),('Longqi','#8e684d','#353233')]):
   x=140+280*i;d.ellipse((x-80,96,x+80,231),fill=col,outline=b.WHITE,width=2)
   for j in range(8):d.ellipse((x-92+j*23,233,x-66+j*23,267),fill=sc,outline='#7f7771')
   text(x-95,289,label,27,b.WHITE,True)
 elif kind in ('diagram_symbio','diagram_circ','diagram_chemo'):
  title({'diagram_symbio':'CỘNG SINH DINH DƯỠNG','diagram_circ':'HỆ VẬN CHUYỂN','diagram_chemo':'HÓA TỔNG HỢP'}[kind])
  labels={'diagram_symbio':['Ốc cấp môi trường','Vi khuẩn trong tuyến thực quản','Chất hữu cơ cho ốc'],'diagram_circ':['Mang lớn','Tim và hệ tuần hoàn','Tuyến thực quản'],'diagram_chemo':['Chất khử + chất nhận điện tử','Năng lượng hóa học','Chất hữu cơ'] }[kind]
  for i,lab in enumerate(labels):
   x=35+i*268;box(x,138,238,155,lab,b.GOLD if i==1 else b.BLUE)
   if i<2:arrow((x+239,216),(x+265,216))
 elif kind=='diagram_heart':
  title('TỶ LỆ THỂ TÍCH TRONG MẪU')
  x,y=40,162
  d.rounded_rectangle((x,y,x+760,y+104),13,fill='#4b6872',outline=b.WHITE,width=2)
  d.rectangle((x,y,x+30,y+104),fill=b.GOLD);arrow((x+15,y),(x+15,103));text(70,85,'~4% thể tích: phức hợp tim',30,b.GOLD,True)
  text(59,285,'Phần còn lại: ~96%',29,b.WHITE,True)
 elif kind=='diagram_fold':
  title('CHÂN PHỦ VẢY · THU VỀ MIỆNG VỎ')
  for i in range(2):
   x=220+400*i;d.ellipse((x-100,94,x+100,260),fill='#5d554a',outline=b.WHITE,width=3)
   d.rounded_rectangle((x-120,245,x+120,315 if i==0 else 280),24,fill='#413b38',outline=b.GOLD,width=2)
   for j in range(9):d.ellipse((x-103+j*23,250,x-78+j*23,281),fill='#8c775e')
   text(x-95,340,'Mở' if i==0 else 'Thu vào',26,b.WHITE,True)
  arrow((360,200),(477,200))
 elif kind=='diagram_flow':
  title('ĐÁY BIỂN · VÙNG PHA TRỘN')
  d.rectangle((36,280,802,388),fill='#6d6155')
  d.polygon([(85,280),(137,126),(195,126),(245,280)],fill='#454b4b',outline=b.GOLD,width=3)
  for i in range(30):
   x=165+math.sin(i*2.4)*(i*.6+5);y=126-i*2.4;d.ellipse((x-6,y-4,x+6,y+4),fill='#7d8e94')
  arrow((166,354),(166,140));text(240,104,'Chất lưu',29,b.GOLD,True)
  for x in [400,526,652]:arrow((x,78),(x,247),b.BLUE)
  text(398,263,'Nước biển',29,b.WHITE,True)
 elif kind=='diagram_conserve':
  title('SINH CẢNH ĐẶC THÙ · IUCN 2019')
  box(58,100,300,126,'EN — Nguy cấp',b.GOLD);box(445,100,332,126,'Nguy cơ sinh cảnh');arrow((360,163),(442,163))
  box(224,272,390,104,'Cần nghiên cứu và bảo tồn')
 elif kind=='diagram_sources':
  title('NGHIÊN CỨU GỐC')
  for i,s in enumerate(['2010 · Yao et al.','2015 · Chen et al.','2019 · Okada et al.','2020 · Scaly-foot genome','2019/2020 · IUCN, Australian Museum']):text(48,78+61*i,s,30,b.WHITE,True)
 else:raise ValueError(kind)
 if kind=='diagram_heart':text(85,412,'Tỷ lệ thể tích gần đúng theo mẫu nghiên cứu',23,b.MUTED)
 else:foot()
 return im

