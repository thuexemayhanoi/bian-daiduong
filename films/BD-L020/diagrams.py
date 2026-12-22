from PIL import Image,ImageDraw
import plate_helpers as b
import math
def draw_diagram(kind):
 im=Image.new('RGB',(840,480),'#132b35');d=ImageDraw.Draw(im)
 def txt(x,y,s,n=28,c=b.WHITE,bold=False):b.text(d,(x,y),s,n,c,bold)
 def title(s):txt(28,21,s,30,b.GOLD,True)
 def box(x,y,w,h,s,c=b.BLUE,n=27):
  d.rounded_rectangle((x,y,x+w,y+h),14,fill='#203d48',outline=c,width=3)
  txt(x+15,y+15,b.wrap(d,s,n,w-30,True),n,c,True)
 def arrow(a,z,c=b.GOLD):
  d.line((a,z),fill=c,width=5);ang=math.atan2(z[1]-a[1],z[0]-a[0]);d.polygon([z,(z[0]-18*math.cos(ang-.45),z[1]-18*math.sin(ang-.45)),(z[0]-18*math.cos(ang+.45),z[1]-18*math.sin(ang+.45))],fill=c)
 def note(s):txt(35,432,s,22,b.MUTED)
 if kind=='diagram_size':
  title('TỶ LỆ CHIỀU DÀI MẪU CGI')
  for y,v,lab,c in [(150,12,'Cá cái · 12 cm',b.GOLD),(285,2.5,'Cá đực · 2,5 cm',b.BLUE)]:
   txt(55,y-43,lab,29,c,True);d.rounded_rectangle((55,y,55+v*55,y+49),10,fill=c)
  note('Mẫu lựa chọn — không phải giới hạn kích thước.')
 elif kind in ['diagram_depth','diagram_light']:
  title('CỘT NƯỚC · MINH HỌA')
  for y,h,c,lab in [(83,75,'#2d7b8e','0–200 m'),(158,170,'#164756','200–1.000 m'),(328,78,'#0b2435','Dưới 1.000 m')]:
   d.rectangle((40,y,800,y+h),fill=c,outline='#729aa4');txt(58,y+16,lab,27,b.WHITE,True)
  if kind=='diagram_depth':d.ellipse((482,226,510,254),fill=b.GOLD);txt(525,226,'~580 m',29,b.GOLD,True)
  else:arrow((712,102),(712,310));txt(510,266,'Ánh sáng yếu',25,b.GOLD,True)
  note('Độ sâu minh họa; không theo tỷ lệ trục.')
 elif kind=='diagram_symbiont':
  title('CẤU TRÚC PHÁT SÁNG')
  d.ellipse((75,116,395,377),fill='#29515c',outline=b.BLUE,width=4)
  d.ellipse((145,176,337,321),fill='#8c9f84',outline='#dbe4bc',width=3)
  for i in range(22):
   x=172+(i*43)%137;y=195+(i*37)%101;d.rounded_rectangle((x,y,x+18,y+8),4,fill=b.GOLD)
  arrow((315,214),(505,154));box(506,105,285,119,'Vi khuẩn phát sáng',b.GOLD)
  arrow((314,280),(504,302));box(506,259,285,115,'Cơ quan chứa vi khuẩn',b.BLUE)
  note('Sơ đồ khái niệm, không phải lát cắt giải phẫu.')
 elif kind=='diagram_cues':
  title('TÍN HIỆU TÌM BẠN · GIẢ THUYẾT')
  box(38,110,260,145,'Cá cái',b.BLUE,37);box(542,110,260,145,'Cá đực',b.BLUE,37)
  for x in range(311,530,27):d.line((x,185,x+14,185),fill=b.GOLD,width=5)
  txt(380,123,'?',48,b.GOLD,True);box(175,301,490,94,'Tín hiệu và khoảng cách: chưa rõ',b.GOLD,26)
 elif kind=='diagram_modes':
  title('CÁC DẠNG GẮN KẾT')
  for i,(a,c) in enumerate([('Gắn tạm, không ký sinh',b.BLUE),('Ký sinh tùy nghi',b.GOLD),('Ký sinh bắt buộc',b.GOLD)]):
   box(38,88+106*i,764,88,a,c,29)
  note('Phân loại so sánh giữa các nhóm cá cần câu.')
 elif kind=='diagram_temp':
  title('MELANOCETIDAE')
  box(38,135,348,165,'Bằng chứng: gắn tạm, không ký sinh',b.BLUE,30)
  box(455,135,348,165,'Không suy diễn: hợp nhất vĩnh viễn',b.GOLD,30)
  txt(401,191,'≠',42,b.WHITE,True)
  note('Suy luận cấp họ; hành vi cụ thể chưa rõ.')
 elif kind=='diagram_immune':
  title('MIỄN DỊCH THÍCH NGHI · SO SÁNH')
  for x,s,c in [(35,'Dạng gắn kết',b.BLUE),(315,'Các gen miễn dịch',b.GOLD),(595,'Liên hệ tiến hóa',b.BLUE)]:box(x,144,210,142,s,c,25)
  arrow((246,215),(310,215));arrow((526,215),(590,215))
  note('Liên hệ qua phân tích hệ gen, không phải cơ chế duy nhất.')
 elif kind=='diagram_evolution':
  title('THỜI GIAN TIẾN HÓA · SUY LUẬN')
  d.line((70,236,770,236),fill=b.MUTED,width=6);d.line((200,236,620,236),fill=b.GOLD,width=12)
  for x,t in [(200,'50'),(620,'35')]:d.line((x,216,x,255),fill=b.WHITE,width=4);txt(x-25,270,t,35,b.WHITE,True)
  txt(240,135,'Chuyển môi trường sống',30,b.GOLD,True);txt(287,327,'triệu năm trước',29,b.MUTED)
  note('Ước tính từ phân tích phát sinh chủng loại.')
 elif kind=='diagram_families':
  title('PHÂN BIỆT CÁC HỌ')
  box(45,95,750,102,'Melanocetidae · gắn tạm được suy luận',b.BLUE,27)
  box(45,231,750,156,'Một số dòng khác · có hợp nhất lâu dài (ví dụ Ceratiidae, Linophrynidae)',b.GOLD,27)
  note('Đặc điểm thay đổi theo dòng và loài.')
 elif kind=='diagram_survey':
  title('MẪU QUAN SÁT QUỐC TẾ · 2026')
  box(70,116,330,185,'49 quan sát',b.GOLD,43);box(440,116,330,185,'9 họ',b.BLUE,43)
  txt(70,342,'Không chỉ riêng Melanocetus johnsonii.',28,b.WHITE)
 elif kind=='diagram_archive':
  title('KHO VIDEO MBARI')
  box(60,106,720,126,'> 40.000 giờ video',b.BLUE,38)
  arrow((415,236),(415,278));box(145,285,550,111,'19 quan sát xác nhận',b.GOLD,33)
  note('Số liệu của nghiên cứu công bố tháng 12/2026.')
 elif kind=='diagram_evidence':
  title('MỨC ĐỘ CHẮC CHẮN')
  for i,(s,c) in enumerate([('Mẫu vật / video: quan sát',b.BLUE),('So sánh: suy luận khoa học',b.GOLD),('CGI: minh họa giả lập',b.MUTED)]):box(45,86+i*112,750,87,s,c,28)
 elif kind=='diagram_sources':
  title('NGHIÊN CỨU VÀ QUAN SÁT')
  for i,s in enumerate(['2007 · Copeia','2020 · Science','2024 · Current Biology','2026 · Deep Sea Research I']):
   txt(66,99+i*76,s,30,b.WHITE,True);d.line((65,146+i*76,770,146+i*76),fill='#637d89',width=2)
 else:raise ValueError(kind)
 return im
