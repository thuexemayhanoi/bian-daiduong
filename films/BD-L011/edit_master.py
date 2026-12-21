from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil,os,subprocess as sp,re
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
import plate_helpers as b
P=Path(__file__).resolve().parent; root=P.parents[1]; O=P/'master'; A=P/'plates'; G=O/'graphics'; C=O/'clips'; D=P/'delivery'
for x in [O,G,C,D]:x.mkdir(parents=True,exist_ok=True)
W,H=b.W,b.H; text=b.text; wrap=b.wrap; BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
id='BD-L011'; base='15-BD-L011-Ca-map-yeu-tinh'
content={
'ident':('Nhận diện Mitsukurina owstoni','side0',['Mõm dài và dẹt; mắt nhỏ.','Hàm nằm dưới mõm khi thu lại.','Đuôi có thùy dưới kém phát triển.'],'Australian Museum · Florida Museum'),
'depth':('Hẻm núi ngầm Tokyo','deep0',['Mẫu thu ở sườn dốc 100–350 m.','Phạm vi một khảo sát, không phải giới hạn loài.','Ghi nhận loài ở nhiều đại dương.'],'Yano et al. (2007) · Ichthyological Research'),
'sense':('Cảm nhận điện ở khoảng cách gần','sense0',['Bóng Lorenzini nhận tín hiệu điện yếu.','Các hệ cảm giác khác cũng góp phần.','Đường tín hiệu chỉ là sơ đồ, không phát sáng thật.'],'Florida Museum · Cảm giác điện ở cá mập'),
'jaws':('Bộ hàm không tách khỏi đầu','macro0',['Hàm trên và dưới cùng tham gia.','Răng dài, nhọn để chộp giữ mồi.','Mô mềm, khớp và sụn giữ kết nối.'],'Nakaya et al. (2016) · Sơ đồ khái niệm'),
'study':('Bằng chứng từ camera tốc độ cao','macro1',['Hai cá thể dài khoảng 1,3 m.','Năm đoạn ghi hình chộp mồi.','Bối cảnh sau khi thu bắt, không phải mọi cuộc săn tự nhiên.'],'Nakaya et al. (2016) · DOI 10.1038/srep27786'),
'phase':('Các giai đoạn trong một cú đớp','strike0',['Mở rộng → nhô hàm → khép giữ mồi.','Thu hàm; có mở lại trong hồi phục.','CGI chậm, không phải động học đo được.'],'Nakaya et al. (2016) · Scientific Reports'),
'measure':('Biên độ và tốc độ hàm đo được','strike1',['Hàm trên: 8,6% chiều dài cá.','Hàm dưới: 9,4% chiều dài cá.','Cực đại hàm dưới khoảng 3,1 m/s.'],'Nakaya et al. (2016) · số đo mẫu nghiên cứu'),
'strategy':('Giả thuyết về chiến thuật săn','swim1',['Thân và vây gợi kiểu bơi chậm.','Nhô hàm có thể bù khả năng tăng tốc.','Chưa đo tỷ lệ thành công trong tự nhiên.'],'Nakaya et al. (2016) · Giả thuyết chức năng'),
'food':('Dữ liệu dạ dày','feed1',['110 mẫu dạ dày; 32 mẫu trống.','Có cá xương, mực và giáp xác.','Cá xương là nhóm mồi quan trọng.'],'Yano et al. (2007) · DOI 10.1007/s10228-007-0414-2'),
'history':('Một dòng dõi cá mập lâu đời','side2',['Mô tả loài ở Nhật Bản năm 1898.','Đại diện còn sống họ Mitsukurinidae.','Hóa thạch không chứng minh hàm vận động giống hệt.'],'Australian Museum · Florida Museum'),
'unknown':('Điều còn cần khảo sát','deep2',['Sinh học sinh sản và vòng đời.','Tần suất săn mồi ngoài tự nhiên.','Bản đồ ghi nhận chưa phải bản đồ mật độ.'],'Yano et al. (2007) · Nakaya et al. (2016)'),
'summary':('Điều bộ hàm cho chúng ta biết','hero2',['Hàm có thể nhô nhanh và xa.','Mõm dài, các cơ quan cảm giác và răng giữ mồi.','Kết luận phải dựa bằng chứng thực nghiệm.'],'Bí Ẩn Đại Dương · CGI minh họa'),
'sources':('Nguồn khoa học và giới hạn','side3',['Nakaya et al. · Scientific Reports (2016)','Yano et al. · Ichthyological Research (2007)','Australian Museum · Goblin Shark','Florida Museum · Goblin Shark'],'CGI minh họa · Không phải tư liệu thực địa')
}
def still(n):return A/(n+'-60.jpg')
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 label='CGI · MINH HỌA CÁ MẬP YÊU TINH'
 if source.startswith('feed'):label='CGI · MINH HỌA KIẾM ĂN'
 if source.startswith('strike'):label='CGI · MINH HỌA CHẬM CHUYỂN ĐỘNG HÀM'
 boxwidth=int(d.textlength(label,font=b.font(29,True)))+52
 d.rounded_rectangle((W-boxwidth-42,38,W-42,101),radius=14,fill=(4,21,32,220),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-16,52),label,29,(226,247,246,255),True)
 if title:
  for y in range(520,H):d.line((0,y,W,y),fill=(2,14,24,int(235*(y-520)/(H-520))))
  text(d,(88,565),'BÍ ẨN ĐẠI DƯƠNG   ·   BD-L011',32,(255,214,144,255),True)
  text(d,(88,630),wrap(d,title,64,1720,True),64,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def draw_diagram(name,src):
 # 840x480 in left panel. Conceptual, never a measurement or actual sampled fish.
 im=Image.new('RGB',(840,480),'#102936');d=ImageDraw.Draw(im)
 def arrow(x1,y1,x2,y2,c,w=7):
  import math
  d.line((x1,y1,x2,y2),fill=c,width=w)
  a=math.atan2(y2-y1,x2-x1)
  d.polygon([(x2,y2),(x2-22*math.cos(a-.48),y2-22*math.sin(a-.48)),(x2-22*math.cos(a+.48),y2-22*math.sin(a+.48))],fill=c)
 if name=='sense':
  # Diagram: abstract rostrum and sensory pore dots, no literal glowing electric rays.
  d.polygon([(110,218),(200,149),(620,175),(735,222),(620,248),(205,295)],fill='#977b87',outline='#d2a9ab')
  for i in range(9):
   x=300+i*40;d.ellipse((x-6,199+(i%3)*13-6,x+6,199+(i%3)*13+6),fill=GOLD)
  d.ellipse((165,206,199,240),fill='#0c151d');d.ellipse((174,214,181,221),fill=WHITE)
  arrow(470,65,470,194,GOLD,7);text(d,(305,27),'Lỗ cảm giác',28,WHITE,True)
  text(d,(75,380),'Chấm: vị trí tượng trưng, không phải phát sáng.',25,MUTED)
 elif name in ('jaws','phase'):
  # Simple head silhouette in side orientation with three jaw states.
  for i,lab in enumerate(['Mở','Nhô và khép','Thu lại']):
   x=24+i*267
   d.polygon([(x+8,136),(x+195,136),(x+248,155),(x+205,176),(x+80,185),(x+8,210)],fill='#977b87',outline='#d2a9ab')
   d.ellipse((x+64,153,x+79,168),fill='#12222b')
   shift=[0,48,12][i];dy=[66,20,38][i]
   d.line((x+78+shift,202,x+181+shift,195),fill=BLUE,width=12)
   d.line((x+79+shift,208+dy,x+181+shift,218+dy),fill=GOLD,width=12)
   d.line((x+76,189,x+78+shift,202),fill='#d2a9ab',width=7)
   text(d,(x+13,328),lab,26,WHITE,True)
   if i==1:arrow(x+86,99,x+193,99,GOLD,8)
  text(d,(67,402),'Minh họa hướng chuyển động, không theo tỷ lệ giải phẫu.',22,MUTED)
 elif name=='measure':
  text(d,(65,42),'Khoảng di chuyển / chiều dài toàn thân',28,WHITE,True)
  for y,n,v,color in [(142,'Hàm trên',8.6,BLUE),(260,'Hàm dưới',9.4,GOLD)]:
   text(d,(66,y-40),n,28,WHITE)
   d.rounded_rectangle((65,y,695,y+42),radius=8,fill='#1f4354')
   d.rounded_rectangle((65,y,65+v*63,y+42),radius=8,fill=color)
   text(d,(695,y-1),str(v).replace('.',',')+'%',29,WHITE,True)
  text(d,(65,367),'Vận tốc cực đại hàm dưới ≈ 3,1 m/s',32,GOLD,True)
  text(d,(65,430),'Dữ liệu thí nghiệm, không phải mọi cá thể.',23,MUTED)
 return im
def card(name,fields,available):
 title,src,points,source=fields
 if src not in available:src=next((k for k in sorted(available) if k.rstrip('0123456789')==src.rstrip('0123456789')),sorted(available)[0])
 im=b.bg();d=ImageDraw.Draw(im);d.rectangle((0,0,16,H),fill=BLUE)
 text(d,(65,57),'BÍ ẨN ĐẠI DƯƠNG  /  KHÁM PHÁ BIỂN SÂU',31,GOLD,True)
 text(d,(65,116),title,58,WHITE,True)
 d.line((65,218,1855,218),fill='#41636f',width=3)
 img=draw_diagram(name,src) if name in ('sense','jaws','phase','measure') else ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480));im.paste(img,(66,262));d=ImageDraw.Draw(im)
 d.rectangle((66,262,905,741),outline='#75979d',width=3);text(d,(67,760),'Sơ đồ nguyên lý · không theo tỷ lệ' if name in ('sense','jaws','phase','measure') else 'CGI minh họa · không theo tỷ lệ mẫu thật',28,MUTED)
 x=964;y=280
 for i,p in enumerate(points):
  d.ellipse((x,y+6,x+18,y+24),fill=GOLD)
  q=wrap(d,p,36,820);text(d,(x+38,y),q,36,WHITE)
  y+=len(q.splitlines())*48+40
 text(d,(67,888),wrap(d,source,27,1740),27,MUTED)
 im.save(G/(name+'.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());plan=json.loads((root/'storyboards/BD-L011-plan.json').read_text())
 required=json.loads((P/'accepted.json').read_text())
 assert len(required)>=16 and all((A/(n+'.mkv')).exists() and still(n).exists() for n in required)
 available=set(required.to_list() if hasattr(required,'to_list') else required)
 for name,f in content.items():card(name,f,available)
 allnames=set(required)|set(content)
 def fallback(n):
  if n in allnames:return n
  return next((a for a in required if a.rstrip('0123456789')==n.rstrip('0123456789')),required[0])
 sequence=[
 ['hero0','strike0','side1','ident','deep0','swim0','hero2','macro1','hero3'],
 ['side0','side2','ident','hero1','macro0','macro3','side1','side3'],
 ['deep0','deep1','depth','deep2','swim2','side0','deep3','depth'],
 ['sense0','sense1','sense','sense2','sense3','macro0','sense','side0'],
 ['macro0','macro2','jaws','strike0','side2','macro3','jaws','side1'],
 ['macro1','study','strike0','macro2','strike2','side1','study','deep0'],
 ['strike0','phase','strike1','strike2','phase','strike3','macro1','phase'],
 ['strike1','measure','strike2','macro3','measure','strike0','side2','measure'],
 ['swim0','swim1','strategy','swim2','swim3','macro0','strategy','side0'],
 ['feed0','feed1','food','feed2','feed3','swim3','macro1','food'],
 ['side0','side1','history','macro1','side3','hero3','swim1','history'],
 ['deep0','unknown','deep2','feed1','side0','swim3','deep3','unknown'],
 ['hero0','side3','summary','strike1','macro1','sources','deep3','summary','sources']]
 openers=['hero0','side1','deep0','sense0','macro2','macro1','strike0','strike2','swim0','feed0','side2','deep1','hero2']
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mkv'),G/(n+'-overlay.png'),False))
 for n in content:jobs.append((n,G/(n+'.png'),None,True))
 for i,(ch,p) in enumerate(zip(T['chapters'],openers)):
  p=fallback(p);n=f'chapter{i}'
  overlay(n,p,'CÁ MẬP YÊU TINH' if i==0 else ch['title']);jobs.append((n,A/(p+'.mkv'),G/(n+'-overlay.png'),False))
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
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==23400 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=D/(base+'.mp4');srt=O/'15-BD-L011.vi.srt';mob=D/(base+'-mobile.mp4')
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',srt,'-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','780',out)
 p=b.probe(out);v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
 assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],a['codec_name'])==(1920,1080,'30/1','h264','aac') and abs(float(p['format']['duration'])-780)<.1 and int(v['nb_frames'])==23400
 thumb=fallback('hero1');tf=P/'thumb-source.txt'
 if tf.exists():thumb=tf.read_text().strip()
 im=ImageOps.fit(Image.open(still(thumb)).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.20)).enhance(1.08).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/230)+220*max(0,(y-420)/300));d.line((0,y,1280,y),fill=(2,15,22,min(235,a)))
 text(d,(48,30),'BÍ ẨN ĐẠI DƯƠNG',27,(179,236,232,255),True);text(d,(48,78),'CÁ MẬP YÊU TINH',67,(255,213,132,255),True)
 text(d,(53,596),'BỘ HÀM PHÓNG VỀ PHÍA TRƯỚC',43,(245,248,244,255),True)
 d.rounded_rectangle((982,646,1248,699),radius=10,fill=(3,20,30,215));text(d,(996,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'15-BD-L011-thumbnail.jpg',quality=94)
 def mobile():
  b.ff('-threads','3','-i',out,'-map','0:v','-map','0:a','-vf',f"scale=960:540:flags=lanczos,subtitles={srt}:force_style='FontName=DejaVu Sans,FontSize=16,Outline=2,Shadow=1,MarginV=12'",'-c:v','libx264','-preset','veryfast','-crf','25','-maxrate','290k','-bufsize','580k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','3','-af','alimiter=limit=0.61:attack=3:release=70:level=false,volume=0.55dB','-c:a','aac','-b:a','112k','-ar','48000','-ac','2','-movflags','+faststart',mob)
  mp=b.probe(mob);mv=next(s for s in mp['streams'] if s['codec_type']=='video');ma=next(s for s in mp['streams'] if s['codec_type']=='audio')
  assert abs(float(mp['format']['duration'])-780)<.1 and (mv['width'],mv['height'],int(mv['nb_frames']),mv['codec_name'],ma['codec_name'])==(960,540,23400,'h264','aac')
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
 ts=[(secs(a),secs(b)) for a,b in stamps];assert len(ts)==T['srt_cues'] and all(a<b for a,b in ts) and all(d<=a for (_,d),(a,_) in zip(ts,ts[1:])) and ts[-1][1]<=780
 for ch in T['chapters'][::2]:b.ff('-ss',str(min(ch['start']+9,ch['end']-1)),'-i',mob,'-frames:v','1',O/(ch['id']+'-mobile.jpg'))
 q={'id':id,'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL HOLD (pending visual inspection and delivery)','duration':780,'width':1920,'height':1080,'fps':30,'frames':23400,'codec':'H264/AAC','master_decode':'PASS','mobile_decode':'PASS','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':pk,'srt_cues':len(ts),'srt_no_overlap':True,'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mob.open('rb'),'sha256').hexdigest(),'mobile_bytes':mob.stat().st_size,'mobile_resolution':'960x540','mobile_duration':float(mp['format']['duration']),'source_resolution':'960x540 @15fps; upscale and repeat frames to 1080p30','render_run':int(os.environ['RENDER_RUN']),'voice_run':int(os.environ['VOICE_RUN']),'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'SV011 repository deepShark rig illustrates goblin shark, not exact anatomy or specimen. Jaw motion is deliberately slowed, approximate protrusion and simplified jaw cycle; not measured kinematics. Teleost prey and terrain are illustrative; repeating plates, simplified fins. Conceptual diagrams not physical simulations. Full editorial listening/anatomy review pending; no publication.'}
 (O/'15-BD-L011-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()

