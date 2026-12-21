from pathlib import Path
import math
from PIL import ImageDraw
import plate_helpers as b
text,wrap=b.text,b.wrap
BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
def arrow(d,a,z,color=BLUE,width=7,head=22):
 d.line((a,z),fill=color,width=width);ang=math.atan2(z[1]-a[1],z[0]-a[0]);d.polygon([z,(z[0]-head*math.cos(ang-.5),z[1]-head*math.sin(ang-.5)),(z[0]-head*math.cos(ang+.5),z[1]-head*math.sin(ang+.5))],fill=color)
def label(d,coord,s,size=36,color=WHITE):text(d,coord,s,size,color,True)
def rows(d,vals):
 for i,(t,s) in enumerate(vals):
  y=300+i*182
  d.rounded_rectangle((100,y,1820,y+153),radius=18,fill='#173d4b')
  label(d,(140,y+15),t,42,[GOLD,BLUE,WHITE][i])
  text(d,(140,y+79),wrap(d,s,33,1620),33,MUTED)
def card(n,title,kicker,src,vals):b.card(n,title,kicker,src,lambda d:rows(d,vals))
def squid(d,cx,cy,scale=1,color='#537c89',eye='#081b25',light=False):
 def p(x,y):return(cx+round(x*scale),cy+round(y*scale))
 d.ellipse((*p(-85,-225),*p(85,5)),fill=color,outline='#9ac9d1',width=max(2,int(scale*4)))
 for s in [-1,1]:
  d.polygon([p(s*15,-214),p(s*113,-204),p(s*75,-157)],fill='#517d8c',outline='#9ac9d1',width=max(2,int(scale*3)))
 d.ellipse((*p(-62,-40),*p(62,50)),fill='#4f7888',outline='#9ac9d1',width=3)
 for x in [-55,55]:
  d.ellipse((*p(x-27,-22),*p(x+27,32)),fill=eye,outline='#aeced2',width=3)
  if light:d.ellipse((*p(x-22,23),*p(x+22,43)),fill='#9cdbe1')
 for i in range(8):
  x=(i-3.5)*30;d.line([p((i-3.5)*10,36),p(x*.55,105),p(x,147-abs(i-3.5)*8)],fill='#99b8bc',width=max(2,int(scale*6)),joint='curve')
 for s in [-1,1]:
  d.line([p(25*s,29),p(74*s,146),p(106*s,224)],fill='#adcacd',width=max(2,int(scale*4)),joint='curve')
def make():
 card('identity','Mực kính','CRANCHIIDAE · HỌ MỰC, KHÔNG PHẢI MỘT LOÀI','Nguồn: MBARI, Woods Hole Oceanographic Institution.',[('Tên chung','Nhiều loài mực có mô trong mờ, hình dạng và kích thước khác nhau.'),('Nơi sống','Giữa cột nước; nhiều dạng ở vùng chạng vạng.'),('Thích nghi','Trong suốt, sức nổi và phát quang hỗ trợ giảm khả năng bị phát hiện.')])
 def depth(d):
  x,y,w,h=150,330,455,570
  for i in range(h):
   a=i/h;d.line((x,y+i,x+w,y+i),fill=(int(46-40*a),int(102-80*a),int(129-100*a)))
  for dep in [0,200,1000,2000]:
   yy=y+dep/2000*h;d.line((x+w,yy,x+w+27,yy),fill=WHITE,width=3);text(d,(x+w+37,yy-15),str(dep)+' m',32,WHITE)
  d.rectangle((x,y+h*.1,x+w,y+h*.5),outline=GOLD,width=4)
  label(d,(840,381),'200–1.000 m',84,GOLD);label(d,(840,520),'Tầng chạng vạng',49)
  text(d,(840,612),wrap(d,'Phạm vi môi trường của nhiều loài; mực non và một số loài có thể gặp ngoài vùng này.',39,905),39,MUTED)
 b.card('depth','Từ mặt biển xuống vùng thiếu sáng','THƯỚC ĐỘ SÂU KHÁI NIỆM','Nguồn: MBARI Glass squid; Johnsen (2013). Không phải độ sâu của mọi cá thể.',depth)
 def lightfield(d):
  for i in range(525):
   a=i/525;d.line((110,350+i,825,350+i),fill=(int(48-40*a),int(110-85*a),int(150-110*a)))
  for x in [250,420,590,750]:arrow(d,(x,390),(x,760),color='#8ed4e3',width=8)
  for x in [270,620]:arrow(d,(x,730),(x+110,720),color='#6b92a2',width=4)
  label(d,(930,378),'Nguồn sáng từ trên',46,GOLD);text(d,(930,450),wrap(d,'Ánh sáng đi xuống thường mạnh hơn ánh sáng đi ngang hay đi lên ở tầng chạng vạng.',36,850),36,MUTED)
  label(d,(930,654),'Hướng nhìn thay đổi',46,BLUE);text(d,(930,730),wrap(d,'Một vật tối dễ tạo hình bóng khi nhìn từ phía dưới.',36,850),36,MUTED)
 b.card('lightfield','Ánh sáng không đến đều từ mọi hướng','SƠ ĐỒ QUANG HỌC · KHÔNG ĐO CƯỜNG ĐỘ','Nguồn: Holt & Sweeney (2016); Johnsen (2013). Tia vẽ minh họa.',lightfield)
 def anatomy(d):
  squid(d,515,585,1.17)
  for y,pt,t in [(360,(610,380),'Vây ở cuối áo'),(448,(603,477),'Áo chứa nội tạng'),(545,(600,584),'Mắt và cơ quan sáng'),(660,(615,685),'Tám tay'),(790,(641,835),'Hai xúc tu dài hơn')]:
   d.line([pt,(1080,y),(1190,y)],fill=BLUE,width=4);label(d,(1225,y-23),t,38)
 b.card('anatomy','Cấu tạo điển hình của mực kính','HÌNH CHIẾU ĐƠN GIẢN · KHÔNG THEO TỈ LỆ','Nguồn: MBARI; WHOI. Mẫu chung SV007, không định danh cấp loài.',anatomy)
 def transparency(d):
  for i,(title,c) in enumerate([('Vật đục','#142533'),('Mô trong mờ','#5a9bab'),('Vùng còn cản sáng','#245366')]):
   x=105+i*585
   d.rounded_rectangle((x,315,x+550,880),radius=24,fill='#1c607a')
   for j in range(5):arrow(d,(x+45,445+j*68),(x+505,445+j*68),'#a9dce6',4,17)
   d.ellipse((x+125,430,x+425,740),fill=c,outline='#acd1d7',width=6)
   if i==1:
    for j in range(3):arrow(d,(x+220,530+j*62),(x+385,530+j*62),'#b1dfe6',4,17)
   if i==2:d.ellipse((x+235,538,x+315,622),fill='#071b26')
   label(d,(x+28,348),title,38)
  text(d,(125,875),'Không mô phỏng khúc xạ, hấp thụ hay phân cực thật.',34,MUTED)
 b.card('transparency','Trong suốt làm giảm độ tương phản','SƠ ĐỒ NGUYÊN LÝ · KHÔNG PHẢI THÍ NGHIỆM','Nguồn: MBARI; Johnsen (2013).',transparency)
 def pigment(d):
  for i,(name,rs) in enumerate([('Túi sắc tố thu gọn',11),('Túi sắc tố giãn',43)]):
   x=135+i*865
   d.rounded_rectangle((x,335,x+780,860),radius=22,fill='#477984')
   for r in range(4):
    for col in range(7):
     xx=x+100+col*95;yy=440+r*96;d.ellipse((xx-rs,yy-rs,xx+rs,yy+rs),fill='#633a3f',outline='#b29287',width=3)
   label(d,(x+35,350),name,40)
 b.card('pigment','Túi sắc tố thay đổi diện mạo','CHROMATOPHORES · MINH HỌA PHÓNG ĐẠI','Nguồn: MBARI; tế bào vẽ không theo tỉ lệ.',pigment)
 def eye(d):
  squid(d,540,585,1.16)
  d.ellipse((455,566,623,637),outline=GOLD,width=6)
  arrow(d,(650,608),(950,608))
  label(d,(1010,460),'Mắt đục',66,GOLD)
  text(d,(1010,565),wrap(d,'Mắt hấp thụ ánh sáng để tạo hình ảnh, nên có thể tạo bóng trên nền nước sáng hơn.',39,800),39,MUTED)
 b.card('eye','Điểm yếu nằm ở đôi mắt','CẤU TRÚC KHÔNG THỂ TRONG SUỐT HOÀN TOÀN','Nguồn: Holt & Sweeney (2016); MBARI.',eye)
 def counter(d):
  for i,on in enumerate([False,True]):
   x=105+i*870;d.rounded_rectangle((x,310,x+820,870),radius=25,fill='#417f94')
   label(d,(x+34,338),['Chưa bù bóng','Bù ánh sáng từ dưới mắt'][i],41,GOLD)
   for rx in [x+305,x+525]:d.ellipse((rx-60,500,rx+60,620),fill='#4f899b' if on else '#091c2b',outline='#7dabbc',width=2)
   if on:
    for rx in [x+305,x+525]:
     for m in [-1,0,1]:arrow(d,(rx,628),(rx+m*70,735),color='#b4e8ed',width=6,head=18)
   label(d,(x+42,785),'Góc nhìn từ dưới lên',33)
 b.card('counter','Phát sáng để che bớt bóng','CHIẾU SÁNG ĐỐI BÓNG · COUNTERILLUMINATION','Nguồn: Holt & Sweeney (2016); MBARI. Độ sáng minh họa, không số đo.',counter)
 def fiber(d):
  for i,angle in enumerate([0,1,2]):
   x=110+i*585
   d.rounded_rectangle((x,310,x+548,905),radius=20,fill='#173d4b')
   label(d,(x+24,348),['Tiết diện A','Tiết diện B','Tiết diện C'][i],36,GOLD)
   for k in range(4):d.rounded_rectangle((x+165+k*23,455+k*23,x+385-k*23,720-k*23),radius=30,outline='#83c7d0',width=8)
   arrow(d,(x+273,748),(x+273,820))
   for m in range(i+1):arrow(d,(x+280,530+m*60),(x+465,485+m*65),GOLD,5,17)
 b.card('fiber','Các dạng tế bào dẫn sáng','SƠ ĐỒ KHÁI NIỆM · KHÔNG PHẢI ẢNH HIỂN VI','Nguồn: Holt & Sweeney (2016); DOI 10.1098/rsif.2016.0230.',fiber)
 card('fiber2','Tại sao ánh sáng “thoát” có ích?','MÔ HÌNH QUANG HỌC','Nguồn: Holt & Sweeney (2016).',[('Sợi khác nhau','Độ dẫn sáng và độ rò ánh sáng không giống nhau.'),('Môi trường biến đổi','Phân bố ánh sáng thay đổi theo độ sâu và hướng nhìn.'),('Giả thuyết','Có thể dùng các nhóm tế bào khác nhau để điều chỉnh phát xạ.')])
 card('study','Nghiên cứu năm 2016','AMANDA HOLT & ALISON SWEENEY','J. R. Soc. Interface 13:20160230 · mô hình và cấu trúc vi mô.',[('Quan sát cấu trúc','Mô dưới mắt Galiteuthis chứa các tế bào dạng sợi.'),('Mô phỏng vật lý','So sánh phân bố ánh sáng qua các hình học khác nhau.'),('Còn cần kiểm tra','Không quy kết đã quan sát đầy đủ hoạt động điều khiển trong mực sống.')])
 def buoy(d):
  squid(d,490,580,1.12)
  arrow(d,(490,365),(490,310),BLUE,13)
  arrow(d,(715,440),(715,345),BLUE,12)
  arrow(d,(715,682),(715,808),GOLD,12)
  label(d,(850,348),'Lực đẩy lên',56,BLUE);label(d,(850,730),'Trọng lượng',56,GOLD)
  text(d,(850,475),wrap(d,'Dịch chứa hợp chất amoni giúp giảm khối lượng riêng, hỗ trợ cân bằng sức nổi.',39,925),39,MUTED)
 b.card('buoyancy','Giữ cơ thể lơ lửng','SỨC NỔI · KHÔNG PHẢI BONG BÓNG KHÍ','Nguồn: MBARI. Các mũi tên không biểu diễn lực đo được.',buoy)
 card('jet','Hai cách di chuyển','BƠI CHẬM VÀ PHẢN LỰC','Nguồn: MBARI; đồ họa giải thích nguyên lý.',[('Đập vây','Những điều chỉnh nhỏ về tư thế và hướng.'),('Phễu','Đẩy nước ra tạo chuyển động theo hướng đối diện.'),('Sức nổi','Giảm nhu cầu bơi liên tục chỉ để giữ độ sâu.')])
 card('food','Một mắt xích của lưới thức ăn','THỨC ĂN VÀ THÚ SĂN MỒI','Nguồn: MBARI; WHOI.',[('Động vật nhỏ','Giáp xác, cá và các động vật chân đầu, tùy loài.'),('Mực kính','Kẻ săn mồi đồng thời có thể bị săn.'),('Hệ sinh thái','Sự trao đổi vật chất và năng lượng trong cột nước.')])
 card('limitations','Ngụy trang không phải tàng hình','CÁC GIỚI HẠN','Nguồn: Shashar et al. (1998); Johnsen (2013).',[('Tương phản','Mép mô, mắt, nội tạng có thể vẫn hiện ra.'),('Góc và ánh sáng','Mỗi hướng nhìn và điều kiện sáng là một bài toán khác.'),('Phân cực','Nghiên cứu ở mực khác minh họa giới hạn; không quy kết riêng Cranchiidae.')])
 card('defense','Thay đổi khi bị phát hiện','PHẢN ỨNG PHÒNG THỦ CÓ THỂ GẶP','Nguồn: MBARI. Không áp dụng đồng nhất cho mọi loài.',[('Đổi sắc tố','Túi sắc tố giãn làm cơ thể tối hơn.'),('Phun mực','Có thể tạo màn che hoặc đánh lạc hướng.'),('Phản lực','Di chuyển nhanh để rời vùng nguy hiểm.')])
 def growth(d):
  squid(d,460,545,.67);squid(d,1420,585,1.12)
  arrow(d,(735,550),(1130,550),GOLD,8)
  label(d,(230,795),'Mực non',46);label(d,(1180,795),'Trưởng thành',46)
  # Stalk-eye detail presented separately, not all juvenile species.
  text(d,(185,865),'Một số có mắt dài trên cuống',29,MUTED);text(d,(1140,865),'Tỉ lệ thân, vây, mắt thay đổi',29,MUTED)
 b.card('growth','Cơ thể thay đổi khi lớn lên','GIAI ĐOẠN NON VÀ TRƯỞNG THÀNH','Nguồn: MBARI (25/02/2026). Minh họa dạng chung, không theo tỉ lệ.',growth)
 card('observation','Một cuộc gặp ở Monterey Bay','MBARI · 2026','Nguồn: MBARI, news brief 25/02/2026.',[('475 m','Robot ghi hình mực kính giai đoạn non.'),('Định danh','Nghi ngờ Galiteuthis phyllura; chưa chắc chắn chỉ dựa vào video.'),('Bài học','Cần mẫu hoặc chi tiết nhận dạng để xác định loài.')])
 card('summary','Bốn thích nghi của mực kính','KHÓ THẤY, KHÔNG PHẢI VÔ HÌNH','Nguồn: MBARI; Holt & Sweeney (2016).',[('Mô trong và sắc tố','Giảm tương phản hoặc thay đổi màu.'),('Phát quang','Cơ quan dưới mắt có thể bù bóng; không phải đèn rọi.'),('Sức nổi và vây','Lơ lửng và điều chỉnh chuyển động.')])
 card('sources1','Nguồn khoa học','NGHIÊN CỨU SỰ SỐNG BIỂN SÂU','CGI và âm thanh tự dựng · giọng AI Thiện Minh.',[('MBARI','Glass squid; MBARI news brief 25/02/2026.'),('WHOI','Creature feature: Glass Squid.'),('Holt & Sweeney (2016)','J. R. Soc. Interface · DOI 10.1098/rsif.2016.0230.')])
 card('sources2','Nguồn và giới hạn','DỮ KIỆN KHÁC VỚI MINH HỌA','Chi tiết URL trong bộ hồ sơ SEO.',[('Johnsen (2013)','Hide and Seek in the Open Sea.'),('Shashar et al. (1998)','Polarization vision helps detect transparent prey.'),('CGI minh họa','Không phải tư liệu ROV; hình thái, động học và quang học còn xấp xỉ.')])
if __name__=='__main__':make()
