from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil,os,subprocess as sp,re
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
import plate_helpers as b
P=Path(__file__).resolve().parent; root=P.parents[1]; O=P/'master'; A=P/'plates'; G=O/'graphics'; C=O/'clips'; D=P/'delivery'
for x in [O,G,C,D]:x.mkdir(parents=True,exist_ok=True)
W,H=b.W,b.H; text=b.text; wrap=b.wrap; BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
id='BD-L015'; base='19-BD-L015-Sua-vuong-mien'
content={
'ident':('Sứa mũ sắt — một loài cụ thể','hero0',['Periphylla periphylla, bộ Coronatae.','Rãnh vòng nổi bật và chuông hình vòm.','Không đồng nhất các loài sứa vương miện.'],'Naturalis · NOAA Ocean Exploration'),
'depth':('Từ nước mờ đến biển tối','drift0',['Tầng chạng vạng thường khoảng 200–1.000 m.','NOAA gặp một cá thể gần 860 m (2019).','Đây là độ sâu quan sát, không phải giới hạn loài.'],'NOAA · Monterey Bay Aquarium'),
'body':('Cấu trúc quanh vành chuông','groove0',['16 thùy dọc theo vành.','12 xúc tu, chia thành 4 nhóm 3.','4 cơ quan cảm giác ở các khe.'],'Naturalis · Zooplankton of the South Atlantic Ocean'),
'pigment':('Màu nhìn thấy phụ thuộc tia sáng','dark0',['Mô thường đỏ nâu dưới đèn.','Ánh đỏ từ mặt trời suy giảm trong nước.','Che ánh mồi: giả thuyết chức năng.'],'NOAA Ocean Exploration (2019)'),
'motion':('Tư thế xúc tu khi bơi','rise0',['90% cá thể quan sát hướng xúc tu về phía vòm.','Có cả tư thế hướng về miệng.','Không phải tỷ lệ cho mọi quần thể.'],'Sørnes et al. · Marine Biology (2008)'),
'diet':('Dữ liệu dạ dày — 70 cá thể','prey0',['92,9% có giáp xác chân chèo.','15,7% có krill; 8,6% có ostracod.','Tỷ lệ hiện diện, không chia khẩu phần.'],'Sørnes et al. · Marine Biology (2008)'),
'chem':('Phản ứng tạo ánh sáng','flash0',['Coelenterazine bị oxy hóa; luciferase xúc tác.','Đỉnh 465/470 nm trong mẫu thí nghiệm.','Không phải phổ đo ở mọi cá thể.'],'Shimomura & Flood · Biological Bulletin (1998)'),
'pattern':('Điểm sáng và sóng qua mô','wave1',['Phát sáng tại chỗ và lan qua bề mặt.','Có điểm phát sáng trên phần vòm.','Mô phỏng chậm, không phải tốc độ đo.'],'Herring & Widder · Marine Biology (2004 online)'),
'particles':('Hạt sáng từ mép thùy','spark0',['Hạt phát sáng tách từ rìa chuông.','Được ghi nhận khi có kích thích.','Số lượng và thời gian CGI chỉ minh họa.'],'Herring & Widder · Marine Biology (2004 online)'),
'defense':('Phản ứng ≠ chức năng đã giải mã','flash2',['Đã ghi: phát sáng do kích thích.','Có thể khiến sinh vật khác chần chừ.','Cần quan sát hành vi để kiểm giả thuyết.'],'Herring & Widder · Monterey Bay Aquarium'),
'fjord':('Lurefjorden: ánh sáng và vị trí','drift2',['Lòng vịnh sâu tối đa khoảng 440 m.','Ngưỡng ở cửa vịnh khoảng 20 m.','Phân bố thay đổi theo ánh sáng; không đồng loạt.'],'Bozman et al. · Journal of Plankton Research (2017)'),
'cycle':('Phát triển trực tiếp trong cột nước','hero0',['Trứng → các giai đoạn phát triển → sứa non.','8 giai đoạn được mô tả trong nghiên cứu.','Không polyp bám đáy, thiếu planula/ephyra điển hình.'],'Jarms et al. · Sarsia (1999)'),
'sources':('Nguồn khoa học và giới hạn','hero2',['Herring & Widder (2004 online); Shimomura et al.','Sørnes et al. (2008); Bozman et al. (2017)','Jarms et al. (1999); NOAA; Naturalis','CGI không thay thế quan sát hoặc số đo ngoài biển.'],'Xem đường dẫn trong hồ sơ nguồn · HOLD biên tập')
}
def still(n):
 return A/(n+('-33.jpg' if n.startswith(('flash','wave','spark')) else '-60.jpg'))
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 label='CGI · SỨA MŨ SẮT (PERIPHYLLA)'
 if source.startswith('prey'):label='CGI · PHÙ DU MINH HỌA'
 if source.startswith(('flash','wave','spark')):label='CGI · MÔ PHỎNG PHÁT SÁNG'
 boxwidth=int(d.textlength(label,font=b.font(29,True)))+52
 d.rounded_rectangle((W-boxwidth-42,38,W-42,101),radius=14,fill=(4,21,32,220),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-16,52),label,29,(226,247,246,255),True)
 if title:
  for y in range(520,H):d.line((0,y,W,y),fill=(2,14,24,int(235*(y-520)/(H-520))))
  text(d,(88,565),'BÍ ẨN ĐẠI DƯƠNG   ·   BD-L015',32,(255,214,144,255),True)
  text(d,(88,630),wrap(d,title,64,1720,True),64,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def draw_diagram(name,src):
 import math
 im=Image.new('RGB',(840,480),'#102936');d=ImageDraw.Draw(im)
 def arrow(a,b,color=GOLD,width=5):
  d.line((*a,*b),fill=color,width=width);ang=math.atan2(b[1]-a[1],b[0]-a[0]);d.polygon([b,(b[0]-18*math.cos(ang-.5),b[1]-18*math.sin(ang-.5)),(b[0]-18*math.cos(ang+.5),b[1]-18*math.sin(ang+.5))],fill=color)
 def box(x,y,w,h,s,sz=27,color=BLUE):
  d.rounded_rectangle((x,y,x+w,y+h),radius=13,fill='#254453',outline=color,width=3)
  q=wrap(d,s,sz,w-26,True);text(d,(x+13,y+(h-len(q.splitlines())*(sz+7))/2),q,sz,WHITE,True)
 if name=='depth':
  for y in range(37,437):
   u=(y-37)/400;d.line((45,y,795,y),fill=(int(31-24*u),int(86-70*u),int(118-92*u)))
  for yy,label in [(38,'Mặt nước'),(126,'200 m'),(385,'1.000 m')]:
   d.line((50,yy,790,yy),fill='#95afb3',width=2);text(d,(60,yy+4),label,25,WHITE,True)
  d.ellipse((466,327,490,351),fill=GOLD);text(d,(502,321),'~860 m',26,GOLD,True);text(d,(502,352),'Quan sát NOAA',23,WHITE)
  text(d,(286,188),'TẦNG CHẠNG VẠNG',27,WHITE,True);text(d,(275,441),'Độ sâu sơ đồ, không theo tỷ lệ',24,MUTED)
 elif name=='body':
  cx,cy=299,224
  d.ellipse((cx-144,cy-144,cx+144,cy+144),fill='#59434c',outline='#c48a87',width=5)
  d.ellipse((cx-99,cy-99,cx+99,cy+99),fill='#402d42',outline=GOLD,width=4)
  for i in range(16):
   a=(i+.5)*math.pi/8;c=math.cos(a);s=math.sin(a);x=cx+151*c;y=cy+151*s
   d.ellipse((x-19,y-19,x+19,y+19),fill='#bc757c',outline='#e3afa7',width=2)
   if i%4!=3:d.line((cx+163*c,cy+163*s,cx+199*c,cy+199*s),fill=BLUE,width=7)
   else:d.ellipse((cx+169*c-9,cy+169*s-9,cx+169*c+9,cy+169*s+9),fill=GOLD)
  for y,col,s in [(76,'#bc757c','16 thùy'),(155,BLUE,'12 xúc tu'),(234,GOLD,'4 cơ quan cảm giác')]:
   d.ellipse((550,y+5,572,y+27),fill=col);text(d,(586,y),wrap(d,s,27,226,True),27,WHITE,True)
  text(d,(46,442),'Sơ đồ nhìn dọc trục chuông · giản lược',23,MUTED)
 elif name=='diet':
  for i,(v,s) in enumerate([(92.9,'Chân chèo'),(15.7,'Krill'),(8.6,'Ostracod')]):
   y=65+i*127;text(d,(34,y),s,29,WHITE,True);d.rounded_rectangle((265,y,735,y+45),radius=8,fill='#243f4b');d.rounded_rectangle((265,y,265+470*v/100,y+45),radius=8,fill=BLUE);text(d,(266,y+53),str(v).replace('.',',')+'%',25,GOLD,True)
  text(d,(34,441),'Tỷ lệ mẫu có nhóm mồi · n = 70',24,MUTED)
 elif name=='chem':
  box(35,60,315,105,'Coelenterazine + O₂',27);box(490,60,315,105,'Sản phẩm oxy hóa',27);arrow((351,113),(484,113))
  text(d,(309,15),'Luciferase xúc tác',24,GOLD,True)
  arrow((648,171),(648,250),BLUE);box(458,255,368,112,'Ánh sáng xanh',31,BLUE)
  text(d,(43,264),'Đỉnh phát xạ đo:',27,WHITE,True);text(d,(43,311),'465 / 470 nm',37,GOLD,True)
  text(d,(34,434),'Sơ đồ phản ứng giản lược · không cấu trúc phân tử',22,MUTED)
 elif name=='fjord':
  d.rectangle((32,52,808,420),fill='#19374a')
  d.polygon([(32,52),(115,52),(183,374),(280,417),(627,417),(718,100),(758,70),(808,70),(808,444),(32,444)],fill='#5b5c59')
  d.line((44,74,798,74),fill=BLUE,width=4);text(d,(49,12),'VỊNH HẸP (SƠ ĐỒ KHÔNG THEO TỶ LỆ)',24,WHITE,True)
  arrow((414,103),(414,350));arrow((458,350),(458,110),BLUE);text(d,(248,204),'Ngày / đêm',30,WHITE,True)
  text(d,(278,372),'~440 m',28,GOLD,True);text(d,(688,128),'~20 m',25,GOLD,True)
  text(d,(30,449),'Không phải quỹ đạo hay mặt cắt khảo sát',23,MUTED)
 elif name=='cycle':
  box(25,112,180,154,'Trứng',29);box(286,112,268,154,'Các giai đoạn phát triển',27);box(633,112,182,154,'Sứa non',28)
  arrow((207,188),(280,188));arrow((557,188),(627,188))
  text(d,(45,322),'Không có polyp bám đáy',37,GOLD,True);text(d,(45,383),'Trứng đến sứa non: 8 giai đoạn mô tả',26,WHITE)
  text(d,(45,439),'Sơ đồ vòng đời · không tỷ lệ mẫu vật',24,MUTED)
 elif name=='defense':
  box(32,70,315,120,'Kích thích → phát sáng',30);box(480,70,328,120,'Phản ứng sinh vật khác?',29,GOLD);arrow((351,130),(472,130))
  text(d,(55,243),'Quan sát đã ghi',35,BLUE,True);text(d,(475,243),'Cần kiểm chứng',33,GOLD,True)
  text(d,(45,365),'Không suy ra mục đích chỉ từ hình ánh sáng.',26,WHITE,True)
 else:return ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480))
 return im
def card(name,fields,available):
 title,src,points,source=fields
 if src not in available:src=next((k for k in sorted(available) if k.rstrip('0123456789')==src.rstrip('0123456789')),sorted(available)[0])
 im=b.bg();d=ImageDraw.Draw(im);d.rectangle((0,0,16,H),fill=BLUE)
 text(d,(65,57),'BÍ ẨN ĐẠI DƯƠNG  /  KHÁM PHÁ BIỂN SÂU',31,GOLD,True)
 text(d,(65,116),wrap(d,title,55,1790,True),55,WHITE,True)
 d.line((65,218,1855,218),fill='#41636f',width=3)
 img=draw_diagram(name,src) if name in ('body','depth','diet','chem','fjord','cycle','defense') else ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480));im.paste(img,(66,262));d=ImageDraw.Draw(im)
 d.rectangle((66,262,905,741),outline='#75979d',width=3);text(d,(67,760),'Sơ đồ nguyên lý · không theo tỷ lệ' if name in ('body','depth','diet','chem','fjord','cycle','defense') else 'CGI minh họa · không theo tỷ lệ mẫu thật',28,MUTED)
 x=964;y=280
 for i,p in enumerate(points):
  d.ellipse((x,y+6,x+18,y+24),fill=GOLD)
  q=wrap(d,p,36,820);text(d,(x+38,y),q,36,WHITE)
  y+=len(q.splitlines())*48+40
 text(d,(67,850),wrap(d,source,27,1740),27,MUTED)
 im.save(G/(name+'.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());plan=json.loads((root/'storyboards/BD-L015-plan.json').read_text())
 required=json.loads((P/'accepted.json').read_text())
 assert len(required)>=16 and all((A/(n+'.mkv')).exists() and still(n).exists() for n in required)
 available=set(required.to_list() if hasattr(required,'to_list') else required)
 for name,f in content.items():card(name,f,available)
 allnames=set(required)|set(content)
 def fallback(n):
  if n in allnames:return n
  return next((a for a in required if a.rstrip('0123456789')==n.rstrip('0123456789')),required[0])
 sequence=[x['source_sequence'] for x in plan['chapters']]
 openers=[x[0] for x in sequence]
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mkv'),G/(n+'-overlay.png'),False))
 for n in content:jobs.append((n,G/(n+'.png'),None,True))
 for i,(ch,p) in enumerate(zip(T['chapters'],openers)):
  p=fallback(p);n=f'chapter{i}'
  overlay(n,p,'SỨA VƯƠNG MIỆN' if i==0 else ch['title']);jobs.append((n,A/(p+'.mkv'),G/(n+'-overlay.png'),False))
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(lambda x:b.encode(*x),jobs))
 shots=[]
 for i,(ch,seq) in enumerate(zip(T['chapters'],sequence)):
  at=ch['start_frame'];end=ch['end_frame'];n=min(120,end-at);p=fallback(openers[i])
  shots.append(dict(name=f'chapter{i}',source=p,chapter=ch['id'],start_frame=at,end_frame=at+n));at+=n;j=0
  while at<end:
   remain=end-at;n=min(240,remain)
   if 240<remain<300:n=remain-60
   name=fallback(seq[j%len(seq)])
   if shots[-1]['source']==name:name=fallback(seq[(j+1)%len(seq)])
   shots.append(dict(name=name,source=name,chapter=ch['id'],start_frame=at,end_frame=at+n));at+=n;j+=1
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==27000 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=D/(base+'.mp4');srt=O/'19-BD-L015.vi.srt';mob=D/(base+'-mobile.mp4')
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',srt,'-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','900',out)
 p=b.probe(out);v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
 assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],a['codec_name'])==(1920,1080,'30/1','h264','aac') and abs(float(p['format']['duration'])-900)<.1 and int(v['nb_frames'])==27000
 thumb=fallback('hero1');tf=P/'thumb-source.txt'
 if tf.exists():thumb=tf.read_text().strip()
 im=ImageOps.fit(Image.open(still(thumb)).convert('RGB'),(1280,720),bleed=.065);im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.20)).enhance(1.08).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/230)+220*max(0,(y-420)/300));d.line((0,y,1280,y),fill=(2,15,22,min(235,a)))
 text(d,(48,30),'BÍ ẨN ĐẠI DƯƠNG',27,(179,236,232,255),True);text(d,(48,78),'SỨA VƯƠNG MIỆN',56,(255,213,132,255),True)
 text(d,(53,596),'TÍN HIỆU TRONG ĐÊM TỐI',43,(245,248,244,255),True)
 d.rounded_rectangle((982,646,1248,699),radius=10,fill=(3,20,30,215));text(d,(996,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'19-BD-L015-thumbnail.jpg',quality=94)
 def mobile():
  video_args=['-threads','3','-i',str(out),'-map','0:v','-vf',f"scale=960:540:flags=lanczos,subtitles={srt}:force_style='FontName=DejaVu Sans,FontSize=16,Outline=2,Shadow=1,MarginV=12'",'-c:v','libx264','-preset','medium','-b:v','135k','-maxrate','240k','-bufsize','480k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','3','-passlogfile',str(O/'mobile-2pass')]
  b.ff(*video_args,'-pass','1','-an','-f','null','/dev/null')
  b.ff(*video_args,'-pass','2','-map','0:a','-af','volume=0.55dB,alimiter=limit=0.61:attack=3:release=70:level=false,volume=0.55dB','-c:a','aac','-b:a','96k','-ar','48000','-ac','2','-movflags','+faststart',mob)
  mp=b.probe(mob);mv=next(s for s in mp['streams'] if s['codec_type']=='video');ma=next(s for s in mp['streams'] if s['codec_type']=='audio')
  assert abs(float(mp['format']['duration'])-900)<.1 and (mv['width'],mv['height'],int(mv['nb_frames']),mv['codec_name'],ma['codec_name'])==(960,540,27000,'h264','aac')
  b.ff('-xerror','-err_detect','explode','-threads','2','-i',mob,'-map','0:v','-map','0:a','-f','null','-')
  return mp
 def qa():
  I,peak=b.measure(out);assert abs(I+14)<=.5 and peak<=-1.5,(I,peak)
  b.ff('-xerror','-err_detect','explode','-threads','2','-i',out,'-map','0:v','-map','0:a','-f','null','-')
  for ch in T['chapters']:b.ff('-ss',str(min(ch['start']+6,ch['end']-1)),'-i',out,'-frames:v','1','-vf','scale=640:360',O/(ch['id']+'-still.jpg'))
  return I,peak
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
  m=ex.submit(mobile);q=ex.submit(qa);I,pk=q.result();mp=m.result()
 stamps=re.findall(r'(\d\d:\d\d:\d\d,\d\d\d) --> (\d\d:\d\d:\d\d,\d\d\d)',srt.read_text())
 def secs(s):
  h,m,ss=s.split(':');return int(h)*3600+int(m)*60+float(ss.replace(',','.'))
 ts=[(secs(a),secs(b)) for a,b in stamps];assert len(ts)==T['srt_cues'] and all(a<b for a,b in ts) and all(d<=a for (_,d),(a,_) in zip(ts,ts[1:])) and ts[-1][1]<=900
 for ch in T['chapters'][::2]:b.ff('-ss',str(min(ch['start']+9,ch['end']-1)),'-i',mob,'-frames:v','1',O/(ch['id']+'-mobile.jpg'))
 q={'id':id,'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL HOLD (pending visual inspection and delivery)','duration':900,'width':1920,'height':1080,'fps':30,'frames':27000,'codec':'H264/AAC','master_decode':'PASS','mobile_decode':'PASS','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':pk,'srt_cues':len(ts),'srt_no_overlap':True,'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mob.open('rb'),'sha256').hexdigest(),'mobile_bytes':mob.stat().st_size,'mobile_resolution':'960x540','mobile_duration':float(mp['format']['duration']),'source_resolution':'960x540 @15fps; upscale and repeat frames to 1080p30','render_run':int(os.environ['RENDER_RUN']),'voice_run':int(os.environ['VOICE_RUN']),'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'SV015 repository helmet-jelly rig with 16 lappets and 12 tentacles; four stylized sensory markers; aboral/oral posture approximated via mirrored arm mesh. Model dimensions, internal anatomy, swimming dynamics, light propagation amplitude, spectra, particle secretion and prey interactions not quantitatively validated. Non-strobe CGI conceptual slow light patterns, not field footage; plates repeated. Full editorial anatomy, listening, pronunciation and motion review pending; no publication.'}
 (O/'19-BD-L015-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()


