from pathlib import Path
import sys,json,hashlib,time,concurrent.futures,shutil,os,subprocess as sp,re
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
import plate_helpers as b
P=Path(__file__).resolve().parent; root=P.parents[1]; O=P/'master'; A=P/'plates'; G=O/'graphics'; C=O/'clips'; D=P/'delivery'
for x in [O,G,C,D]:x.mkdir(parents=True,exist_ok=True)
W,H=b.W,b.H; text=b.text; wrap=b.wrap; BLUE,GOLD,WHITE,MUTED=b.BLUE,b.GOLD,b.WHITE,b.MUTED
id='BD-L013'; base='17-BD-L013-Giun-ong-khong-lo'
content={
'ident':('Rừng giun ống khổng lồ','hero0',['Riftia pachyptila · giun đốt.','Cố định trên đá, không bơi.','Trưởng thành không có miệng hay ruột.'],'NOAA Ocean Exploration · MBARI'),
'ridge':('Vùng thủy nhiệt biển sâu','deep0',['Nước đi qua khe nứt, nóng lên và phản ứng với đá.','Riftia gắn với vùng Đông Thái Bình Dương.','Các cụm giun sống trong nước đã trộn.'],'NOAA Ocean Service · Oceanography 20(1)'),
'chimney':('Ống khói đen và dòng trộn','vent0',['Hạt khoáng kết tủa tạo màu tối.','Chất lưu có thể vượt 340°C.','Không phải nhiệt độ cơ thể của giun.'],'NOAA Ocean Service · What is a hydrothermal vent?'),
'body':('Cấu tạo một cá thể trưởng thành','colony0',['Ống bảo vệ màu trắng, có thể dài hơn 1 m.','Tán đỏ tiếp xúc nước và có thể rút lại.','Phần thân chứa cơ quan cộng sinh.'],'NOAA Ocean Exploration · Giản lược'),
'plumecard':('Tán đỏ và đường vận chuyển','plume0',['Trao đổi chất qua tán mang.','Máu mang ôxy và sulfide.','Các chất tới vi khuẩn trong cơ thể.'],'Ramirez-Llodra et al. · Oceanography 20(1)'),
'organs':('Trophosome · cơ quan cộng sinh','macro0',['Không phải dạ dày.','Vi khuẩn nội cộng sinh trong mô giàu mạch máu.','Vật chủ phụ thuộc chất hữu cơ do vi khuẩn tạo.'],'Cavanaugh et al. (1981) · Science 213'),
'chemical':('Nguồn năng lượng hóa học','mix0',['Sulfide → năng lượng hóa học.','CO₂ → nguồn carbon vô cơ.','Vi khuẩn cố định carbon thành chất hữu cơ.'],'Cavanaugh et al. · NOAA · Sơ đồ khái niệm'),
'larva':('Mối cộng sinh hình thành','retract0',['Ấu trùng giun ống ban đầu chưa có cộng sinh.','Vi khuẩn xâm nhập qua da sau định cư.','Trophosome phát triển; hệ tiêu hóa mất dần.'],'Nussbaumer, Fisher & Bright (2006) · Nature 441'),
'time':('Dòng thủy nhiệt biến đổi','colony1',['Nguồn chất lưu có thể suy giảm.','Cá thể trưởng thành bám cố định.','Ấu trùng có thể định cư tại khu vực mới.'],'MBARI · NOAA Ocean Today'),
'web':('Cộng đồng quanh miệng phun','deep1',['Vi khuẩn hỗ trợ sản xuất vật chất hữu cơ.','Nhiều loài kiếm ăn bằng cơ chế khác nhau.','Không phải mọi loài đều nội cộng sinh.'],'NOAA Ocean Today · Vent food web'),
'history':('Từ phát hiện đến nghiên cứu','vent1',['1977: phát hiện miệng phun vùng Galápagos.','1981: bằng chứng mô học và enzyme.','2006: nghiên cứu tiếp nhận vi khuẩn.'],'NOAA · Science (1981) · Nature (2006)'),
'evidence':('Quan sát không phải số đo','macro1',['Camera: hình thái và vị trí.','Thiết bị đo: nhiệt độ, thành phần hóa học.','Mẫu mô: cấu trúc, vi khuẩn và trao đổi chất.'],'Phương pháp nghiên cứu · Minh họa'),
'limits':('Giới hạn môi trường sống','mix1',['Không sống trong tia chất lưu nóng nhất.','Phụ thuộc cân bằng hóa chất và ôxy.','Biến đổi dòng phun có thể làm cụm suy giảm.'],'MBARI · NOAA Ocean Service'),
'sources':('Nguồn khoa học và giới hạn','hero2',['Cavanaugh et al. · Science (1981)','Nussbaumer et al. · Nature (2006)','NOAA Ocean Service · Hydrothermal vents','NOAA Ocean Exploration · Vent food web'],'CGI minh họa · Không phải tư liệu thực địa')
}
def still(n):return A/(n+'-60.jpg')
def overlay(name,source,title=''):
 im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
 label='CGI · MINH HỌA GIUN ỐNG RIFTIA'
 if source.startswith('vent'):label='CGI · MIỆNG PHUN THỦY NHIỆT'
 if source.startswith('mix'):label='CGI · VÙNG HÒA TRỘN'
 boxwidth=int(d.textlength(label,font=b.font(29,True)))+52
 d.rounded_rectangle((W-boxwidth-42,38,W-42,101),radius=14,fill=(4,21,32,220),outline=(100,176,187,170),width=2)
 text(d,(W-boxwidth-16,52),label,29,(226,247,246,255),True)
 if title:
  for y in range(520,H):d.line((0,y,W,y),fill=(2,14,24,int(235*(y-520)/(H-520))))
  text(d,(88,565),'BÍ ẨN ĐẠI DƯƠNG   ·   BD-L013',32,(255,214,144,255),True)
  text(d,(88,630),wrap(d,title,64,1720,True),64,(240,247,241,255),True)
 im.save(G/(name+'-overlay.png'))
def draw_diagram(name,src):
 im=Image.new('RGB',(840,480),'#102936');d=ImageDraw.Draw(im)
 def arrow(a,b,color=GOLD,width=7):
  import math
  d.line((*a,*b),fill=color,width=width);ang=math.atan2(b[1]-a[1],b[0]-a[0]);d.polygon([b,(b[0]-22*math.cos(ang-.5),b[1]-22*math.sin(ang-.5)),(b[0]-22*math.cos(ang+.5),b[1]-22*math.sin(ang+.5))],fill=color)
 def box(x,y,w,h,label,fill='#204652',size=28):
  d.rounded_rectangle((x,y,x+w,y+h),radius=16,fill=fill,outline=BLUE,width=2);text(d,(x+14,y+14),label,size,WHITE,True)
 if name=='chimney':
  d.polygon([(20,365),(215,290),(282,320),(333,165),(390,116),(464,135),(490,330),(595,330),(820,390),(820,480),(20,480)],fill='#62584c',outline='#aca38a')
  for i in range(8):
   x=420+i*16;y=130-i*12;d.ellipse((x-24,y-28,x+31,y+21),fill='#334149')
  arrow((410,298),(419,106));arrow((75,135),(345,188),BLUE);arrow((742,130),(493,195),BLUE)
  text(d,(40,38),'Nước biển lạnh',29,BLUE,True);text(d,(493,32),'Hạt khoáng',29,WHITE,True)
  text(d,(35,409),'Khe thoát chất lưu nóng · vùng hòa trộn phía ngoài',25,WHITE)
 elif name in ('body','organs','plumecard'):
  d.rounded_rectangle((262,120,420,421),radius=25,fill='#ddd0ab',outline='#f0e2bf',width=4)
  d.rounded_rectangle((285,135,396,410),radius=22,fill='#a56d54',outline='#af9068',width=2)
  d.rounded_rectangle((301,215,378,383),radius=20,fill='#776b40',outline=GOLD,width=3)
  for j in range(18):
   x=310+(j%4)*16;y=228+(j//4)*30;d.ellipse((x,y,x+10,y+10),fill='#dec771')
  for j in range(10):
   x=300+j*9;d.line((341,152,x,52+int(abs(j-4.5)*5),x+int((j-4.5)*5),29+int(abs(j-4.5)*6)),fill='#e05158',width=9)
  d.line((327,170,327,214),fill='#ea6c73',width=6)
  d.line((352,170,352,214),fill=BLUE,width=6)
  text(d,(35,56),'Tán đỏ',29,WHITE,True);arrow((144,77),(289,75),BLUE,4)
  text(d,(457,149),'Ống bảo vệ',29,WHITE,True);arrow((455,190),(420,190),GOLD,4)
  text(d,(457,279),'Trophosome',29,WHITE,True);arrow((455,318),(378,318),GOLD,4)
  text(d,(55,444),'Giản lược các phần · không phải lát cắt mô thật.',26,MUTED)
 elif name=='chemical':
  box(24,48,235,105,'Sulfide\n+ ôxy');box(24,253,235,105,'CO₂\nnguồn carbon')
  box(340,133,210,153,'Vi khuẩn\ntrong cơ thể');box(620,133,190,153,'Chất\nhữu cơ')
  arrow((260,100),(334,162));arrow((260,305),(334,257));arrow((551,209),(613,209))
  text(d,(40,411),'Các phản ứng và trao đổi chất được giản lược.',26,MUTED)
 elif name=='larva':
  for x,label,col in [(145,'Ấu trùng',BLUE),(425,'Định cư',GOLD),(700,'Cộng sinh','#ea777e')]:
   d.ellipse((x-75,110,x+75,260),fill='#264957',outline=col,width=5)
   if x==145:d.ellipse((x-32,154,x+32,216),fill='#c4b49a')
   elif x==425:
    d.ellipse((x-33,153,x+33,216),fill='#c4b49a')
    for j in range(8):d.ellipse((x-60+j*15,135+j%2*104,x-51+j*15,144+j%2*104),fill=GOLD)
   else:
    d.rounded_rectangle((x-30,137,x+30,232),radius=12,fill='#c4b49a')
    d.ellipse((x-18,175,x+18,212),fill='#8e683f');d.ellipse((x-28,115,x+28,161),fill='#c13b4e')
   text(d,(x-70,282),label,29,WHITE,True)
  arrow((228,185),(342,185));arrow((509,185),(616,185))
  text(d,(45,405),'Vi khuẩn từ môi trường · phát triển trophosome',26,MUTED)
 return im
def card(name,fields,available):
 title,src,points,source=fields
 if src not in available:src=next((k for k in sorted(available) if k.rstrip('0123456789')==src.rstrip('0123456789')),sorted(available)[0])
 im=b.bg();d=ImageDraw.Draw(im);d.rectangle((0,0,16,H),fill=BLUE)
 text(d,(65,57),'BÍ ẨN ĐẠI DƯƠNG  /  KHÁM PHÁ BIỂN SÂU',31,GOLD,True)
 text(d,(65,116),title,58,WHITE,True)
 d.line((65,218,1855,218),fill='#41636f',width=3)
 img=draw_diagram(name,src) if name in ('chimney','body','organs','plumecard','chemical','larva') else ImageOps.fit(Image.open(still(src)).convert('RGB'),(840,480));im.paste(img,(66,262));d=ImageDraw.Draw(im)
 d.rectangle((66,262,905,741),outline='#75979d',width=3);text(d,(67,760),'Sơ đồ nguyên lý · không theo tỷ lệ' if name in ('chimney','body','organs','plumecard','chemical','larva') else 'CGI minh họa · không theo tỷ lệ mẫu thật',28,MUTED)
 x=964;y=280
 for i,p in enumerate(points):
  d.ellipse((x,y+6,x+18,y+24),fill=GOLD)
  q=wrap(d,p,36,820);text(d,(x+38,y),q,36,WHITE)
  y+=len(q.splitlines())*48+40
 text(d,(67,850),wrap(d,source,27,1740),27,MUTED)
 im.save(G/(name+'.png'))
def main():
 start=time.monotonic();T=json.loads((O/'timeline.json').read_text());plan=json.loads((root/'storyboards/BD-L013-plan.json').read_text())
 required=json.loads((P/'accepted.json').read_text())
 assert len(required)>=16 and all((A/(n+'.mkv')).exists() and still(n).exists() for n in required)
 available=set(required.to_list() if hasattr(required,'to_list') else required)
 for name,f in content.items():card(name,f,available)
 allnames=set(required)|set(content)
 def fallback(n):
  if n in allnames:return n
  return next((a for a in required if a.rstrip('0123456789')==n.rstrip('0123456789')),required[0])
 sequence=[
 ['hero0','colony1','ident','deep0','macro0','hero2','plume1','hero3'],
 ['deep0','mix1','ridge','vent0','deep2','colony2','mix2','ridge'],
 ['vent0','vent1','chimney','mix0','vent2','deep3','chimney','vent3'],
 ['colony0','macro0','body','plume1','colony2','retract0','body','hero1'],
 ['plume0','plume1','plumecard','macro2','plume2','retract1','plumecard','plume3'],
 ['macro0','hero1','organs','plume0','macro1','colony3','organs','macro3'],
 ['mix0','vent0','chemical','plume2','mix3','colony0','chemical','mix1'],
 ['retract0','colony0','larva','macro3','deep2','retract3','larva','hero2'],
 ['colony1','deep1','time','vent2','colony3','mix3','time','hero1'],
 ['deep1','colony3','web','hero3','vent1','deep3','web','colony2'],
 ['vent1','deep0','history','mix1','hero0','vent3','history','deep2'],
 ['macro1','plume1','evidence','retract2','mix0','colony2','evidence','macro2'],
 ['mix1','vent2','limits','deep2','colony1','plume3','limits','mix3'],
 ['hero0','colony3','sources','plume2','vent0','macro0','hero2','sources']]
 openers=['hero0','deep0','vent0','colony0','plume0','macro0','mix0','retract0','colony1','deep1','vent1','macro1','mix1','hero2']
 jobs=[]
 for n in required:overlay(n,n);jobs.append((n,A/(n+'.mkv'),G/(n+'-overlay.png'),False))
 for n in content:jobs.append((n,G/(n+'.png'),None,True))
 for i,(ch,p) in enumerate(zip(T['chapters'],openers)):
  p=fallback(p);n=f'chapter{i}'
  overlay(n,p,'GIUN ỐNG KHỔNG LỒ' if i==0 else ch['title']);jobs.append((n,A/(p+'.mkv'),G/(n+'-overlay.png'),False))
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
 assert shots[0]['start_frame']==0 and shots[-1]['end_frame']==25200 and all(a['end_frame']==c['start_frame'] for a,c in zip(shots,shots[1:]))
 lst=O/'edit.ffconcat';lst.write_text('ffconcat version 1.0\n'+''.join(f"file '{(C/(x['name']+'.mp4')).resolve()}'\noutpoint {(x['end_frame']-x['start_frame'])/30:.9f}\nduration {(x['end_frame']-x['start_frame'])/30:.9f}\n" for x in shots))
 T.update(shots=shots,source_plates=required,source_resolution='960x540 @15 fps',editorial_status='HOLD — full editorial review required')
 (O/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2))
 out=D/(base+'.mp4');srt=O/'17-BD-L013.vi.srt';mob=D/(base+'-mobile.mp4')
 b.ff('-f','concat','-safe','0','-i',lst,'-i',O/'audio.m4a','-i',srt,'-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t','840',out)
 p=b.probe(out);v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
 assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],a['codec_name'])==(1920,1080,'30/1','h264','aac') and abs(float(p['format']['duration'])-840)<.1 and int(v['nb_frames'])==25200
 thumb=fallback('hero1');tf=P/'thumb-source.txt'
 if tf.exists():thumb=tf.read_text().strip()
 im=ImageOps.fit(Image.open(still(thumb)).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.20)).enhance(1.08).convert('RGBA')
 ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
 for y in range(720):
  a=int(190*max(0,1-y/230)+220*max(0,(y-420)/300));d.line((0,y,1280,y),fill=(2,15,22,min(235,a)))
 text(d,(48,30),'BÍ ẨN ĐẠI DƯƠNG',27,(179,236,232,255),True);text(d,(48,78),'GIUN ỐNG KHỔNG LỒ',67,(255,213,132,255),True)
 text(d,(53,596),'SỰ SỐNG BÊN MIỆNG PHUN',43,(245,248,244,255),True)
 d.rounded_rectangle((982,646,1248,699),radius=10,fill=(3,20,30,215));text(d,(996,658),'CGI MINH HỌA',24,(238,247,243,255),True)
 Image.alpha_composite(im,ov).convert('RGB').save(O/'17-BD-L013-thumbnail.jpg',quality=94)
 def mobile():
  video_args=['-threads','3','-i',str(out),'-map','0:v','-vf',f"scale=960:540:flags=lanczos,subtitles={srt}:force_style='FontName=DejaVu Sans,FontSize=16,Outline=2,Shadow=1,MarginV=12'",'-c:v','libx264','-preset','medium','-b:v','145k','-maxrate','245k','-bufsize','490k','-profile:v','main','-level:v','3.1','-pix_fmt','yuv420p','-threads','3','-passlogfile',str(O/'mobile-2pass')]
  b.ff(*video_args,'-pass','1','-an','-f','null','/dev/null')
  b.ff(*video_args,'-pass','2','-map','0:a','-af','volume=0.55dB,alimiter=limit=0.61:attack=3:release=70:level=false,volume=0.55dB','-c:a','aac','-b:a','96k','-ar','48000','-ac','2','-movflags','+faststart',mob)
  mp=b.probe(mob);mv=next(s for s in mp['streams'] if s['codec_type']=='video');ma=next(s for s in mp['streams'] if s['codec_type']=='audio')
  assert abs(float(mp['format']['duration'])-840)<.1 and (mv['width'],mv['height'],int(mv['nb_frames']),mv['codec_name'],ma['codec_name'])==(960,540,25200,'h264','aac')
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
 ts=[(secs(a),secs(b)) for a,b in stamps];assert len(ts)==T['srt_cues'] and all(a<b for a,b in ts) and all(d<=a for (_,d),(a,_) in zip(ts,ts[1:])) and ts[-1][1]<=840
 for ch in T['chapters'][::2]:b.ff('-ss',str(min(ch['start']+9,ch['end']-1)),'-i',mob,'-frames:v','1',O/(ch['id']+'-mobile.jpg'))
 q={'id':id,'title':T['title'],'status':'TECHNICAL PASS / EDITORIAL HOLD (pending visual inspection and delivery)','duration':840,'width':1920,'height':1080,'fps':30,'frames':25200,'codec':'H264/AAC','master_decode':'PASS','mobile_decode':'PASS','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','voice_tempo':T['voice_tempo'],'lufs':I,'true_peak_dbtp':pk,'srt_cues':len(ts),'srt_no_overlap':True,'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'mobile_sha256':hashlib.file_digest(mob.open('rb'),'sha256').hexdigest(),'mobile_bytes':mob.stat().st_size,'mobile_resolution':'960x540','mobile_duration':float(mp['format']['duration']),'source_resolution':'960x540 @15fps; upscale and repeat frames to 1080p30','render_run':int(os.environ['RENDER_RUN']),'voice_run':int(os.environ['VOICE_RUN']),'edit_seconds':time.monotonic()-start,'shots':len(shots),'distinct_motion_plates':len(required),'limitations':'SV013 repository Riftia rig anchored white tubes and red plumes, simplified plume motion and scale-based retraction. Supplementary distant colonies are simplified. BC006-guided mineral chimney/plume is not measured fluid flow or temperature; no actual field footage. Model size illustrative, repeated plates, no quantitative anatomy or locomotion validation. Diagram conceptual, full editorial listening/anatomy review pending; no publication.'}
 (O/'17-BD-L013-QA.json').write_text(json.dumps(q,ensure_ascii=False,indent=2));print('QA',json.dumps(q,ensure_ascii=False),flush=True)
if __name__=='__main__':main()


