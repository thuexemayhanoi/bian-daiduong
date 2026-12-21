from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil,os,subprocess as sp,re
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
import plate_helpers as b
P=Path(__file__).resolve().parent; root=P.parents[1]; O=P/'master'; A=P/'plates'; G=O/'graphics'; C=O/'clips'; D=P/'delivery'
for x in [O,G,C,D]:x.mkdir(parents=True,exist_ok=True)
W,H=b.W,b.H; text=b.text; wrap=b.wrap; BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
id='BD-L012'; base='16-BD-L012-Ca-map-mang-xep'
content={
'ident':('Cá mập mang xếp','hero0',['Chlamydoselachus anguineus.','Mô tả bởi Garman, năm 1884.','Loài hiện sinh, không phải rắn biển.'],'Australian Museum · Hồ sơ loài'),
'body':('Nhận diện qua hình dáng','side0',['Thân dài, giống lươn; màu nâu hoặc xám.','Một vây lưng ở phần sau thân.','Chiều dài tối đa khoảng 2 m.'],'Australian Museum · FishBase'),
'gills':('Sáu cặp khe mang','gills0',['Cặp khe đầu nối qua phía dưới cổ.','Nằm phía trước vây ngực.','Đếm khe kết hợp với các dấu hiệu khác.'],'FishBase · Australian Museum'),
'teeth':('Răng có ba chóp lớn','teeth0',['Răng nhiều chóp, có chóp nhỏ giữa.','Miệng nằm ở đầu mút.','Răng phía sau thay thế dần răng ở mép hàm.'],'Australian Museum · Sơ đồ khái niệm'),
'depth':('Nơi ánh sáng suy giảm','deep0',['Thường 500–1.000 m theo bảo tàng.','Phạm vi tổng hợp 120–1.500 m.','Mẫu Eden: 400 m, tháng 11/1998.'],'Australian Museum · Hồ sơ mẫu AMS I.39050-001'),
'motion':('Thân dài và vây nhỏ','swim1',['Thân uốn, đuôi chuyển động.','CGI minh họa không định lượng vận tốc.','Hình dạng không chứng minh chiến thuật săn.'],'SV012 · Minh họa / giả thuyết'),
'diet':('Dữ liệu thức ăn tại Suruga','feed1',['139 mẫu, thu từ 1984 đến 1988.','Tần suất xuất hiện trong dạ dày có thức ăn.','Động vật chân đầu 10 tay: 60,5%; cá: 10,5%.'],'Kubota et al. (1991) · DOI 10.2331/suisan.57.15'),
'hypothesis':('Bằng chứng và suy luận','feed2',['Dạ dày cho biết nhóm con mồi đã ăn.','Răng có thể giúp giữ con mồi mềm.','Cách săn ngoài tự nhiên chưa được khẳng định.'],'Kubota et al. (1991) · Giả thuyết chức năng'),
'repro':('Dữ liệu sinh sản tại Suruga','side1',['264 mẫu khảo sát. Sơ sinh ≈ 55 cm.','2–10 con mỗi lứa, trung bình 6.','Thai kỳ ước tính ít nhất 3,5 năm.'],'Tanaka et al. (1990) · DOI 10.11369/jji1950.37.273'),
'history':('Dòng dõi chứ không phải bản sao','side2',['Mô tả C. anguineus năm 1884.','C. africana được mô tả năm 2009.','“Hóa thạch sống” là cách nói hình tượng.'],'Australian Museum · Shark-References'),
'sources':('Nguồn khoa học và giới hạn','hero2',['Kubota et al. · Nippon Suisan Gakkaishi (1991)','Tanaka et al. · Japanese Journal of Ichthyology (1990)','Australian Museum · Frill Shark','FishBase · Chlamydoselachus anguineus'],'CGI minh họa · Không phải tư liệu thực địa')
}
def still(n):return A/(n+'-60.jpg')
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 label='CGI · MINH HỌA CÁ MẬP MANG XẾP'
 if source.startswith('feed'):label='CGI · MINH HỌA NHÓM CON MỒI'
 if source.startswith('teeth'):label='CGI · MINH HỌA BỘ RĂNG'
 boxwidth=int(d.textlength(label,font=b.font(29,True)))+52
 d.rounded_rectangle((W-boxwidth-42,38,W-42,101),radius=14,fill=(4,21,32,220),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-16,52),label,29,(226,247,246,255),True)
 if title:
  for y in range(520,H):d.line((0,y,W,y),fill=(2,14,24,int(235*(y-520)/(H-520))))
  text(d,(88,565),'BÍ ẨN ĐẠI DƯƠNG   ·   BD-L012',32,(255,214,144,255),True)
  text(d,(88,630),wrap(d,title,64,1720,True),64,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def draw_diagram(name,src):
 im=Image.new('RGB',(840,480),'#102936');d=ImageDraw.Draw(im)
 if name=='gills':
  d.polygon([(70,165),(170,120),(335,128),(810,190),(810,276),(320,285),(120,255),(70,218)],fill='#91776d',outline='#c6aea0')
  d.ellipse((116,158,148,190),fill='#0b1d27',outline=WHITE)
  for i in range(6):
   x=205+i*47
   d.arc((x,138,x+36,285),-90,85,fill=GOLD,width=7)
   text(d,(x+5,304),str(i+1),24,WHITE,True)
  text(d,(76,400),'Sáu khe ở một bên · minh họa nguyên lý.',27,MUTED)
 elif name=='teeth':
  for i in range(3):
   x=160+255*i
   d.polygon([(x-70,330),(x-53,225),(x-17,299),(x,106),(x+20,299),(x+53,225),(x+70,330)],fill='#e2dcd0',outline=GOLD)
   d.line((x-70,330,x+70,330),fill=GOLD,width=3)
  text(d,(79,48),'Ba chóp lớn trên mỗi răng',31,WHITE,True)
  text(d,(65,407),'Sơ đồ quy giản; không thể hiện mọi chóp nhỏ.',25,MUTED)
 elif name=='diet':
  text(d,(65,34),'Tần suất xuất hiện · dạ dày có thức ăn',27,WHITE,True)
  for y,n,v,color in [(150,'Động vật chân đầu 10 tay',60.5,BLUE),(285,'Cá',10.5,GOLD)]:
   text(d,(65,y-40),n,27,WHITE);d.rounded_rectangle((65,y,695,y+42),radius=8,fill='#1f4354');d.rounded_rectangle((65,y,65+v*6.3,y+42),radius=8,fill=color);text(d,(700,y-1),str(v).replace('.',',')+'%',29,WHITE,True)
  text(d,(65,405),'Không phải tỷ lệ khối lượng thức ăn.',27,MUTED)
 return im
def card(name,fields,available):
 title,src,points,source=fields
 if src not in available:src=next((k for k in sorted(available) if k.rstrip('0123456789')==src.rstrip('0123456789')),sorted(available)[0])
 im=b.bg();d=ImageDraw.Draw(im);d.rectangle((0,0,16,H),fill=BLUE)
 text(d,(65,57),'BÍ ẨN ĐẠI DƯƠNG  /  KHÁM PHÁ BIỂN SÂU',31,GOLD,True)
 text(d,(65,116),title,58,WHITE,True)
 d.line((65,218,1855,218),fill='#41636f',width=3)
 img=draw_diagram(name,src) if name in ('gills','teeth','diet') else ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480));im.paste(img,(66,262));d=ImageDraw.Draw(im)
 d.rectangle((66,262,905,741),outline='#75979d',width=3);text(d,(67,760),'Sơ đồ nguyên lý · không theo tỷ lệ' if name in ('gills','teeth','diet') else 'CGI minh họa · không theo tỷ lệ mẫu thật',28,MUTED)
 x=964;y=280
 for i,p in enumerate(points):
  d.ellipse((x,y+6,x+18,y+24),fill=GOLD)
  q=wrap(d,p,36,820);text(d,(x+38,y),q,36,WHITE)
  y+=len(q.splitlines())*48+40
 text(d,(67,850),wrap(d,source,27,1740),27,MUTED)
 im.save(G/(name+'.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());plan=json.loads((root/'storyboards/BD-L012-plan.json').read_text())
 required=json.loads((P/'accepted.json').read_text())
 assert len(required)>=16 and all((A/(n+'.mkv')).exists() and still(n).exists() for n in required)
 available=set(required.to_list() if hasattr(required,'to_list') else required)
 for name,f in content.items():card(name,f,available)
 allnames=set(required)|set(content)
 def fallback(n):
  if n in allnames:return n
  return next((a for a in required if a.rstrip('0123456789')==n.rstrip('0123456789')),required[0])
 sequence=[
 ['hero0','side1','ident','deep0','swim0','hero2','macro1','hero3'],
 ['side0','side2','body','hero1','macro0','side1','swim1','side3'],
 ['gills0','gills1','gills','gills2','macro0','gills3','gills','side0'],
 ['teeth0','teeth1','teeth','macro2','teeth2','side2','teeth3','teeth'],
 ['deep0','deep1','depth','deep2','swim2','side0','deep3','depth'],
 ['swim0','swim1','motion','swim2','swim3','macro0','motion','side0'],
 ['feed0','feed1','diet','feed2','feed3','swim3','macro1','diet'],
 ['feed1','hypothesis','feed2','macro1','hypothesis','feed3','deep2','side2'],
 ['side1','macro1','repro','deep2','side0','swim3','deep3','repro'],
 ['side0','side1','history','macro1','side3','hero3','swim1','history'],
 ['hero0','side3','sources','gills1','teeth0','deep3','hero2','sources']]
 openers=['hero0','side1','gills0','teeth0','deep0','swim0','feed0','feed1','side2','side3','hero2']
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mkv'),G/(n+'-overlay.png'),False))
 for n in content:jobs.append((n,G/(n+'.png'),None,True))
 for i,(ch,p) in enumerate(zip(T['chapters'],openers)):
  p=fallback(p);n=f'chapter{i}'
  overlay(n,p,'CÁ MẬP MANG XẾP' if i==0 else ch['title']);jobs.append((n,A/(p+'.mkv'),G/(n+'-overlay.png'),False))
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
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==19800 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=D/(base+'.mp4');srt=O/'16-BD-L012.vi.srt';mob=D/(base+'-mobile.mp4')
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',srt,'-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','660',out)
 p=b.probe(out);v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
 assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],a['codec_name'])==(1920,1080,'30/1','h264','aac') and abs(float(p['format']['duration'])-660)<.1 and int(v['nb_frames'])==19800
 thumb=fallback('hero1');tf=P/'thumb-source.txt'
 if tf.exists():thumb=tf.read_text().strip()
 im=ImageOps.fit(Image.open(still(thumb)).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.20)).enhance(1.08).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/230)+220*max(0,(y-420)/300));d.line((0,y,1280,y),fill=(2,15,22,min(235,a)))
 text(d,(48,30),'BÍ ẨN ĐẠI DƯƠNG',27,(179,236,232,255),True);text(d,(48,78),'CÁ MẬP MANG XẾP',67,(255,213,132,255),True)
 text(d,(53,596),'DÁNG VẺ NHƯ THỜI CỔ ĐẠI',43,(245,248,244,255),True)
 d.rounded_rectangle((982,646,1248,699),radius=10,fill=(3,20,30,215));text(d,(996,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'16-BD-L012-thumbnail.jpg',quality=94)
 def mobile():
  b.ff('-threads','3','-i',out,'-map','0:v','-map','0:a','-vf',f"scale=960:540:flags=lanczos,subtitles={srt}:force_style='FontName=DejaVu Sans,FontSize=16,Outline=2,Shadow=1,MarginV=12'",'-c:v','libx264','-preset','veryfast','-crf','25','-maxrate','290k','-bufsize','580k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','3','-af','alimiter=limit=0.61:attack=3:release=70:level=false,volume=0.55dB','-c:a','aac','-b:a','112k','-ar','48000','-ac','2','-movflags','+faststart',mob)
  mp=b.probe(mob);mv=next(s for s in mp['streams'] if s['codec_type']=='video');ma=next(s for s in mp['streams'] if s['codec_type']=='audio')
  assert abs(float(mp['format']['duration'])-660)<.1 and (mv['width'],mv['height'],int(mv['nb_frames']),mv['codec_name'],ma['codec_name'])==(960,540,19800,'h264','aac')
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
 ts=[(secs(a),secs(b)) for a,b in stamps];assert len(ts)==T['srt_cues'] and all(a<b for a,b in ts) and all(d<=a for (_,d),(a,_) in zip(ts,ts[1:])) and ts[-1][1]<=660
 for ch in T['chapters'][::2]:b.ff('-ss',str(min(ch['start']+9,ch['end']-1)),'-i',mob,'-frames:v','1',O/(ch['id']+'-mobile.jpg'))
 q={'id':id,'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL HOLD (pending visual inspection and delivery)','duration':660,'width':1920,'height':1080,'fps':30,'frames':19800,'codec':'H264/AAC','master_decode':'PASS','mobile_decode':'PASS','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':pk,'srt_cues':len(ts),'srt_no_overlap':True,'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mob.open('rb'),'sha256').hexdigest(),'mobile_bytes':mob.stat().st_size,'mobile_resolution':'960x540','mobile_duration':float(mp['format']['duration']),'source_resolution':'960x540 @15fps; upscale and repeat frames to 1080p30','render_run':int(os.environ['RENDER_RUN']),'voice_run':int(os.environ['VOICE_RUN']),'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'SV012 repository frilled deepShark rig: six gill folds on each side, elongated body, three-prong teeth, small posterior dorsal fin. Stylized anatomical proportions and tooth/gill details, approximate swimming/jaw motion, not measured kinematics. Squid silhouettes and terrain are generic illustrations; no recorded hunt. Repeating plates, simplified fins. Conceptual diagrams not physical simulations; full editorial listening/anatomy review pending; no publication.'}
 (O/'16-BD-L012-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()

