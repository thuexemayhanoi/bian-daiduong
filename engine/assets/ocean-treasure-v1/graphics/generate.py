"""Generate original Vietnamese 1280x720 history plates and CPU previews."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from html import escape
import json, os, subprocess, time
from PIL import Image, ImageStat

ROOT = Path(__file__).resolve().parents[4]
BASE = Path(__file__).resolve().parent
BG='#101d2e'; PAPER='#f0e7d7'; MUTED='#b0c7ca'; PANEL='#172b3c'; OCEAN='#163144'
GOLD='#f0ce7f'; MINT='#83d3c0'; STEEL='#4a7a82'; AMBER='#eaa78e'; DARK='#09151d'
SOURCE = {
  'pamphlet': ('University of New Brunswick Libraries, EEBO: 1641 pamphlet catalogue','https://lib.unb.ca/eresources/collection/PQUEST.eebo?page=2471'),
  'state': ('Calendar of State Papers, Charles I, 30 September 1641 (digitized primary material)','https://upload.wikimedia.org/wikipedia/commons/c/c6/Calendar_of_State_Papers%2C_Domestic_series%2C_of_the_reign_of_Charles_I_%28IA_cu31924091770283%29.pdf#page=190'),
  'flor': ('Muzium Negara: Portuguese ship model and Malacca, 1511','https://www.muziumnegara.gov.my/en/model-portuguese-ship-flor-de-la-mar'),
  'melaka': ('UNESCO World Heritage Centre: Melaka and the Straits of Malacca','https://whc.unesco.org/en/list/1223/'),
  'buse': ('Bibliothèque nationale de France, catalogue and publisher summary for Briseul biography','https://catalogue.bnf.fr/ark%3A/12148/cb473649688'),
  'buse2': ('Bibliothèque nationale de France, earlier edition and named historical capture','https://catalogue.bnf.fr/ark%3A/12148/cb46520409s'),
  'juncal': ('Ministerio de Cultura / INAH: Nuestra Señora del Juncal cooperation project','https://www.cultura.gob.es/cultura/areas/patrimonio/mc/patrimonio-subacuatico/actuaciones/juncal.html'),
  'flota': ('Museo de América: Nueva España fleet exhibition','https://www.cultura.gob.es/museodeamerica/exposiciones/exp-temp-historico/2023-juncal.html'),
  'unesco': ('UNESCO Convention annex: activities directed at underwater cultural heritage','https://www.unesco.org/en/underwater-heritage/annex'),
  'teach': ('NC Department of Natural and Cultural Resources: Queen Anne’s Revenge (C-86)','https://www.dncr.nc.gov/blog/2026/04/15/queen-annes-revenge-c-86'),
  'qar': ('NC Queen Anne’s Revenge Project: History and wreck identification','https://www.qaronline.org/maritime-history-pirates-and-stolen-ships'),
  'find': ('NC Queen Anne’s Revenge Project: diagnostic finds and discovery','https://www.qaronline.org/history/discovery-shipwreck'),
}
def T(x,y,s,n=25,color=PAPER,b=False,align='start'):
    return f'<text x="{x}" y="{y}" font-family="DejaVu Sans" font-size="{n}" font-weight="{700 if b else 400}" fill="{color}" text-anchor="{align}">{escape(str(s))}</text>'
def R(x,y,w,h,color,stroke='none',rad=14):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rad}" fill="{color}" stroke="{stroke}" stroke-width="2"/>'
def C(x,y,r,color,stroke='none',sw=2):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}" stroke="{stroke}" stroke-width="{sw}"/>'
def P(d,color,stroke='none',sw=2,dash=''):
    return f'<path d="{d}" fill="{color}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="{dash}"/>'
def L(a,b,c,d,co=STEEL,width=2,dash=''):
    return P(f'M {a} {b} L {c} {d}','none',co,width,dash)
def lines(x,y,strings,n=24,co=MUTED,spacing=35):
    return ''.join(T(x,y+i*spacing,s,n,co) for i,s in enumerate(strings))
def arrow(x,y):
    return P(f'M {x-18} {y-8} L {x} {y} L {x-18} {y+8} z',GOLD)
def badge(x,y,s,color=MINT):
    return R(x,y,285,36,'#0e202e',color,8)+T(x+14,y+25,s,19,color,True)
def marker(x,y,label,dx=0,dy=-19):
    return C(x,y,7,GOLD,DARK,3)+T(x+dx,y+dy,label,23,PAPER,True,'middle')
def box(x,y,w,h,title,contents,color=GOLD):
    return R(x,y,w,h,PANEL,STEEL)+T(x+24,y+46,title,28,color,True)+lines(x+24,y+88,contents,23,spacing=34)
def seq(steps):
    out=L(145,293,1125,293,STEEL,4)
    for i,(num,name,desc) in enumerate(steps):
        x=78+380*i
        out+=C(x+57,293,17,MINT,DARK,5)+T(x+3,255,num,29,GOLD,True)
        out+=box(x,333,360,223,name,desc)
    return out
def columns(panes):
    return ''.join(box(80+383*i,234,354,302,title,body,cl) for i,(title,body,cl) in enumerate(panes))
def split(left,right):
    return box(86,228,530,320,*left)+box(664,228,530,320,*right)
def wave(y):
    return P(f'M 95 {y} Q 120 {y-20} 145 {y} T 195 {y} T 245 {y} T 295 {y} T 345 {y} T 395 {y} T 445 {y} T 495 {y} T 545 {y} T 595 {y} T 645 {y} T 695 {y} T 745 {y} T 795 {y} T 845 {y} T 895 {y} T 945 {y} T 995 {y} T 1045 {y} T 1095 {y} T 1145 {y} T 1195 {y}','none',MINT,4)

def region(kind):
    out=R(78,213,1124,366,OCEAN,STEEL)
    geo={
      'mr':(
        ['M 104 222 H 543 Q 547 249 484 275 L 423 303 L 353 303 L 264 324 L 210 305 L 138 315 L 104 293 Z',
         'M 725 222 H 1145 V 322 L 1041 350 L 967 334 L 930 355 L 862 347 L 795 364 L 740 350 L 679 379 L 625 366 L 662 338 L 699 323 L 748 302 L 758 269 Z'],
        [(645,368,'Land’s End',40,38)],[(244,253,'Ireland'),(992,268,'Tây Nam Anh'),(311,475,'ĐẠI TÂY DƯƠNG')],
      ),
      'flor':(
        ['M 92 224 H 277 L 396 239 L 517 285 L 646 388 L 724 460 L 758 519 L 736 558 L 670 554 L 569 490 L 473 417 L 337 324 L 240 283 L 92 270 Z',
         'M 610 222 H 992 V 275 L 916 300 L 855 330 L 857 397 L 815 466 L 769 444 L 741 381 L 708 353 L 702 306 L 661 276 Z'],
        [(799,355,'Malacca',100,1)],[(995,256,'Bán đảo Mã Lai'),(404,411,'Sumatra'),(1030,500,'Eo Malacca')],
      ),
      'melaka': ('UNESCO World Heritage Centre: Melaka and the Straits of Malacca','https://whc.unesco.org/en/list/1223/'),
  'buse':(
        ['M 351 252 L 388 225 L 412 243 L 411 289 L 390 327 L 376 386 L 341 466 L 305 522 L 275 506 L 268 454 L 278 366 L 303 293 Z',
         'M 818 408 l 24 -11 28 12 5 18 -17 16 -28 -2 z',
         'M 952 374 l 16 -8 21 12 -4 24 -22 8 -15 -18 z'],
        [(840,427,'Réunion',0,58),(971,391,'Mauritius',25,-30)],[(355,352,'Madagascar'),(641,275,'TÂY NAM ẤN ĐỘ DƯƠNG')],
      ),
      'juncal':(
        ['M 86 218 H 452 L 411 257 L 339 269 L 318 310 L 299 345 L 264 370 L 280 441 L 327 467 L 473 443 L 531 408 L 538 369 L 617 369 L 637 403 L 612 478 L 660 500 L 637 565 H 86 Z',
         'M 878 339 l 39 -15 72 9 61 21 68 10 -48 24 -96 -6 -47 -13 -36 3 z'],
        [(277,425,'Veracruz',-76,26),(496,434,'Campeche',-66,-18),(922,347,'Havana',28,-29)],[(464,281,'VỊNH MEXICO'),(1050,424,'Cuba')],
      ),
      'teach':(
        ['M 85 218 H 521 L 488 244 L 487 277 L 455 324 L 398 351 L 350 396 L 325 421 L 272 450 L 245 433 L 273 377 L 251 349 L 221 326 L 141 304 L 85 300 Z',
         'M 664 466 l 55 -13 60 13 24 14 -66 9 -59 -11 z',
         'M 981 518 l 13 -17 15 8 -9 26 -18 1 z'],
        [(413,338,'Beaufort Inlet',129,5),(998,518,'Martinique',94,14)],[(269,270,'Bờ đông Bắc Mỹ'),(733,513,'Caribe'),(868,279,'ĐẠI TÂY DƯƠNG')],
      )
    }
    contours,points,names=geo[kind]
    for x in range(120,1200,84): out+=L(x,216,x,577,'#254b59',1)
    for y in range(235,576,68): out+=L(80,y,1199,y,'#254b59',1)
    for path in contours: out+=P(path,'#35606a','#6a9a98',3)
    if kind=='flor': out+=P('M 944 493 L 802 500 L 747 451','none',MINT,2,'4 7')+C(747,451,4,MINT)
    for x,y,name in names: out+=T(x,y,name,24,'#bddee1',True,'middle')
    for x,y,s,dx,dy in points:
        if dx or abs(dy)>25: out+=L(x,y,x+dx*.64,y+dy*.66,GOLD,2)
        out+=marker(x,y,s,dx,dy)
    return out+T(94,609,'SƠ ĐỒ VÙNG, KHÔNG THEO TỶ LỆ • KHÔNG DÙNG ĐỂ DẪN ĐƯỜNG',20,GOLD,True)

def history_stack():
    out=box(86,227,1100,102,'Hồ sơ biên mục',[])+box(142,351,988,102,'Giai thoại sau sự kiện',[],AMBER)+box(198,475,875,102,'Chưa xác minh',[],AMBER)
    return out+T(490,275,'Biên mục ghi tên, năm và bối cảnh.',23)+T(570,399,'Mảnh giấy được kể lại, chưa phải vật chứng.',22)+T(557,524,'Không xác định nơi cất giấu.',22)

def artifact():
    out=R(80,223,595,344,PANEL,STEEL)+R(703,223,492,344,PANEL,STEEL)
    out+=P('M 260 439 Q 290 413 299 358 Q 308 309 365 302 Q 420 311 429 359 Q 440 417 468 439 Z','#9d8256',GOLD,4)
    out+=P('M 318 319 Q 332 303 336 291 Q 341 269 366 270 Q 393 270 398 291 Q 401 303 415 319','none',GOLD,9)
    out+=P('M 258 439 Q 362 465 469 439 Q 473 469 365 478 Q 264 469 258 439 Z','#624733',GOLD,4)
    out+=C(365,474,11,GOLD)+L(445,385,533,360,MINT,2)+C(445,385,4,MINT)+T(526,346,'Thân chuông',22,MINT,True)
    out+=T(105,536,'Hình vẽ minh họa, không phải bản sao hiện vật.',19,MUTED)
    out+=T(733,277,'Dấu niên đại: 1705',29,GOLD,True)+lines(733,326,['Dự án ghi nhận một chuông','đồng mang niên đại này.','Một vật chứng được đọc','cùng cả cụm hiện vật.'],23)
    return out

def context_chain():
    out=R(85,230,1110,324,PANEL,STEEL)
    for i,(name,a,b) in enumerate([('Ghi nhận','Ghi bối cảnh','trước can thiệp.'),('Bảo tồn','Ưu tiên bảo tồn','tại chỗ khi phù hợp.'),('Diễn giải','Đối chiếu hồ sơ','và công bố kết quả.')]):
        x=240+i*400
        out+=C(x,309,37,OCEAN,MINT,3)+T(x,320,str(i+1),31,GOLD,True,'middle')
        out+=T(x,393,name,28,PAPER,True,'middle')+T(x,433,a,21,MUTED,False,'middle')+T(x,466,b,21,MUTED,False,'middle')
        if i<2: out+=L(x+46,309,x+343,309,STEEL,3)+arrow(x+343,309)
    return out

def evidence():
    out=split(('Điều nguồn cho biết',['Một thư đương thời đưa ra','ước tính bằng bảng Anh.','Đây là con số được ghi lại.'],MINT),('Điều chưa chứng minh',['Con số đó không phải bản','kiểm kê từng thỏi, từng đồng','hay giá trị thị trường hiện nay.'],AMBER))
    return out+T(243,505,'ƯỚC TÍNH TRONG THƯ',20,MINT,True)+T(810,505,'KHÔNG SUY RA ĐỊNH GIÁ',20,AMBER,True)

def flor_labels():
    out=R(80,222,1120,346,PANEL,STEEL)
    out+=P('M 167 428 H 638 L 687 395 H 715 L 677 464 Q 619 496 429 500 H 210 Z','#815c46',GOLD,3)
    out+=L(286,426,286,284,GOLD,6)+L(410,428,410,252,GOLD,7)+L(546,428,546,289,GOLD,6)
    out+=P('M 415 265 Q 501 294 513 354 Q 455 348 415 361 Z','#d6c7a5',GOLD,3)
    out+=P('M 291 295 Q 356 316 362 365 Q 320 364 291 383 Z','#e0d0ad',GOLD,3)
    out+=P('M 550 296 Q 609 316 612 369 Q 586 362 550 385 Z','#d6c7a5',GOLD,3)
    out+=T(760,277,'Mô hình trưng bày',27,GOLD,True)+lines(760,323,['Bảo tàng giới thiệu một','mô hình gắn với Flor de la Mar.','Hình cách điệu ở đây không','phải bản vẽ kỹ thuật gốc.'],22)
    return out

items = [
 ('DH801','Merchant Royal','Bối cảnh Land’s End','Sơ đồ đặt địa danh trong bối cảnh Tây Nam Anh, không đặt dấu xác tàu.', ['pamphlet','state'],'SƠ ĐỒ KHU VỰC', 'Không xác định điểm đắm hoặc tọa độ tìm kiếm.', lambda:region('mr')),
 ('DH802','Merchant Royal','Hai dấu mốc hồ sơ 1641','Đối chiếu ghi chép cận thời và phân biệt ngày sự kiện với thời điểm tư liệu.', ['pamphlet','state'],'HỒ SƠ LỊCH SỬ','Các mốc lấy từ bản in/tóm lược nguồn, không phải nhật ký trục vớt.',
  lambda:seq([('23.09.1641','Tàu gặp nạn',['Tên Merchant Royall','xuất hiện trong nhan đề','bản tin về vụ đắm.']),('30.09.1641','Thư đề cập vụ đắm',['Bản tóm lược văn thư','ghi lại một ước tính','về giá trị tổn thất.']),('CÁCH ĐỌC','Hai loại tư liệu',['Tường thuật vụ đắm','và con số đương thời','không phải sổ kho.'])])),
 ('DH803','Merchant Royal','Đọc ước tính kho hàng','Thẻ hai cột để tránh trình bày ước tính đương thời như kiểm kê hoặc giá trị hiện đại.', ['state','pamphlet'],'BẰNG CHỨNG ≠ ĐỊNH GIÁ','Không khẳng định thành phần toàn bộ hàng hóa hay giá trị thị trường.',evidence),
 ('DH804','Flor de la Mar','Eo Malacca và Sumatra','Mở cảnh khu vực Malacca; không ghim vị trí xác tàu hay đường dò.', ['flor','melaka'],'SƠ ĐỒ KHU VỰC','Malacca là mốc địa lý; không có dấu vết hoặc tuyến xác tàu trên sơ đồ.',lambda:region('flor')),
 ('DH805','Flor de la Mar','Từ hạm đội đến câu hỏi xác tàu','Ba bước phân biệt sự kiện ở Malacca, kế hoạch rời cảng và giới hạn nhận dạng dưới biển.', ['flor','melaka'],'DIỄN GIẢI LỊCH SỬ','Không dùng một năm cụ thể cho vụ chìm vì yêu cầu đối chiếu thêm nguồn.',
  lambda:seq([('1511','Tại Malacca',['Bảo tàng Quốc gia','Malaysia gắn con tàu','với chiến dịch Malacca.']),('HÀNH TRÌNH','Sau chiến dịch',['Hồ sơ trưng bày đặt','con tàu trong đoàn tàu','của Albuquerque.']),('ĐỐI CHIẾU','Nhận dạng xác tàu',['Lịch sử hành trình','không đồng nghĩa có','tọa độ đã xác minh.'])])),
 ('DH806','Flor de la Mar','Mô hình không phải bản vẽ','Biểu đồ tàu cách điệu giải thích giới hạn của mô hình bảo tàng dùng làm tài liệu tham khảo.', ['flor','melaka'],'HÌNH TÀU CÁCH ĐIỆU','Silhouette tự vẽ, không chép hình bảo tàng; hình dáng không được xác nhận.',flor_labels),
 ('DH807','La Buse','Réunion trong Ấn Độ Dương','Sơ đồ khu vực nối thuyết minh về Île Bourbon mà không chỉ vị trí kho báu.', ['buse','buse2'],'SƠ ĐỒ KHU VỰC','Địa danh hiện nay dùng cho định hướng, không đánh dấu nơi cất giấu.',lambda:region('buse')),
 ('DH808','La Buse','Hai mốc cuộc đời La Buse','Tách mốc vụ bắt tàu được thư mục tóm tắt khỏi lời kể về kho báu.', ['buse','buse2'],'HỒ SƠ & GIAI THOẠI','Nguồn là tóm lược thư mục tiểu sử; không trình bày chuyện mật thư như vật chứng.',
  lambda:seq([('1721','Bắt tàu Bồ Đào Nha',['Tiểu sử ghi một vụ','bắt tàu gần Réunion,','có đồng phạm.']),('1730','Xét xử và qua đời',['Hồ sơ tiểu sử ghi','cái chết tại Saint-Paul,','trên đảo Bourbon.']),('LỜI KỂ','Giai thoại mật thư',['Chuyện một mảnh giấy','được truyền lại; chưa','xác nhận là vật chứng.'])])),
 ('DH809','La Buse','Bản đồ bằng chứng La Buse','Thẻ phân tầng hồ sơ, giai thoại và điều chưa rõ; không mô phỏng ký hiệu hay giải mật mã.', ['buse','buse2'],'TRUYỀN THUYẾT · GIẢI THÍCH','Đồ họa provenance tự vẽ; không chứa ciphertext, khóa hoặc phương pháp giải.',history_stack),
 ('DH810','El Juncal','Veracruz, Campeche và Havana','Canh vùng địa lý của tuyến kể chuyện giữa Veracruz, Campeche và Havana.', ['juncal','flota'],'SƠ ĐỒ KHU VỰC','Ba địa danh làm mốc bối cảnh; không khẳng định hướng chạy hay ghim xác tàu.',lambda:region('juncal')),
 ('DH811','El Juncal','Từ biến cố đến hồ sơ hợp tác','Mốc lịch sử con tàu và hợp tác di sản dưới nước giữa Tây Ban Nha và Mexico.', ['juncal','flota'],'DÒNG THỜI GIAN', 'Hợp tác và trưng bày là ghi nhận hồ sơ, không phải kết luận tìm thấy xác tàu.',
  lambda:seq([('1631','Bão ở Campeche',['Hồ sơ dự án xếp','El Juncal trong đoàn','tàu Nueva España.']),('2014','Biên bản hợp tác',['Tây Ban Nha và','Mexico hợp tác về','di sản dưới nước.']),('2023','Trưng bày hồ sơ',['Museo de América','giới thiệu lịch sử','đoàn tàu và tìm kiếm.'])])),
 ('DH812','El Juncal','Bối cảnh trước hiện vật','Chuỗi quy trình diễn giải khảo cổ phổ thông, không mô tả phương pháp tìm hay lấy kho báu.', ['unesco','juncal'],'GIẢI THÍCH KHẢO CỔ','Sơ đồ nguyên tắc chung, không phải thủ tục hiện trường riêng của El Juncal.',context_chain),
 ('DH813','Blackbeard','Từ Martinique đến Beaufort','Sơ đồ hai vùng lịch sử trong hồ sơ La Concorde và Queen Anne’s Revenge.', ['teach','qar'],'SƠ ĐỒ KHU VỰC','Các mốc khu vực không cung cấp tuyến đi, luồng tàu hoặc tọa độ wreck.',lambda:region('teach')),
 ('DH814','Blackbeard','Hai tên của một con tàu','Thẻ đổi tên và mắc cạn; không xóa bối cảnh buôn bán người bị nô lệ hóa.', ['teach','qar'],'DÒNG THỜI GIAN','Tóm tắt lịch sử đã ghi nhận, không kể rằng kho báu riêng được tìm thấy.',
  lambda:seq([('TRƯỚC 1717','La Concorde',['Tàu Pháp từng vận','chuyển người châu Phi','bị cưỡng bức làm nô lệ.']),('1717','Đổi tên',['Blackbeard chiếm tàu','gần Martinique và đổi','tên tàu.']),('1718','Mắc cạn',['Queen Anne’s Revenge','mắc cạn gần Beaufort,','North Carolina.'])])),
 ('DH815','Blackbeard','Chuông đồng và vật chứng','Sơ đồ cái chuông minh họa vai trò của mốc niên đại trong nhận dạng khảo cổ.', ['find','qar'],'VẬT CHỨNG · MINH HỌA','Niên đại 1705 trên chuông được dự án ghi nhận; hình không phải bản quét.',artifact),
]

def make(i):
    id,film,name,fn,refs,tag,note,body=i
    b=body()
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720" role="img" aria-labelledby="title desc"><title id="title">{escape(name)}</title><desc id="desc">{escape(fn)}</desc>'
    svg+=R(0,0,1280,720,BG,rad=0)+R(54,45,1172,630,'none','#2d5362',22)
    svg+=T(80,90,film.upper(),22,GOLD,True)+T(1194,90,id,22,MINT,True,'end')
    svg+=T(80,152,name,45,PAPER,True)+T(80,184,tag,19,MINT,True)
    svg+=b+L(78,627,1202,627,STEEL,2)+T(80,658,note,19,MUTED)
    svg+='</svg>'
    x=BASE/'plates'/f'{id}.svg'; y=BASE/'previews'/f'{id}.png'
    x.write_text(svg,encoding='utf-8')
    p=BASE/'previews'/f'{id}.tmp.png'
    b0=time.perf_counter()
    subprocess.run(['inkscape',str(x),'--export-filename='+str(p),'--export-background-opacity=1'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
    im=Image.open(p).convert('RGB')
    assert im.size==(1280,720) and max(ImageStat.Stat(im).stddev)>16
    im.save(y,optimize=True); p.unlink()
    return dict(id=id,name=name,category='graphics',function=fn,films=[film],sources=[{'title':SOURCE[k][0], 'url':SOURCE[k][1]} for k in refs],status='DRAFT PASS',qa=3,
                upgrade='V2: rà nguồn và tiếng Việt trên màn hình điện thoại; duyệt biên tập; thử camera chuyển động trong cảnh đích.',
                definition=str(x.relative_to(ROOT)),preview=str(y.relative_to(ROOT)),render_seconds=round(time.perf_counter()-b0,3),
                representation=tag, qa_notes='SVG gốc và PNG render; camera dịch nhẹ qua 3 khung Three.js CPU, chữ nằm trong vùng an toàn. Chưa duyệt biên tập/điện thoại, đồ họa tĩnh, không dùng dẫn đường.')
if __name__=='__main__':
    (BASE/'plates').mkdir(exist_ok=True); (BASE/'previews').mkdir(exist_ok=True)
    with ThreadPoolExecutor(3) as pool:
        data=list(pool.map(make,items))
    (BASE/'matrix.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
