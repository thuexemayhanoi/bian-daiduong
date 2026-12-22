from pathlib import Path
import json,sys,subprocess as sp,math,time,hashlib,re,concurrent.futures
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageOps,ImageEnhance,ImageFilter
P=Path(__file__).resolve().parent;O=P/'master';A=P/'plates'; C=O/'clips'; G=O/'graphics';C.mkdir(parents=True,exist_ok=True);G.mkdir(parents=True,exist_ok=True)
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
W,H=1920,1080; BLUE='#74d5db'; GOLD='#ffd28b'; WHITE='#e6f0ed'; MUTED='#a5c0c8'
font=lambda s,b=False:ImageFont.truetype(B if b else F,s)
def text(d,xy,s,size=42,fill=WHITE,b=False):d.text(xy,s,font=font(size,b),fill=fill)
def wrap(d,s,size,maxwidth,b=False):
 f=font(size,b);arr=[];line=''
 for word in s.split():
  t=(line+' '+word).strip()
  if d.textlength(t,font=f)>maxwidth and line:arr.append(line);line=word
  else:line=t
 return '\n'.join(arr+[line])
def bg():
 ar=np.zeros((H,W,3),dtype=np.uint8)
 for y in range(H):
  a=y/H;ar[y,:,0]=int(12-4*a);ar[y,:,1]=int(48-24*a);ar[y,:,2]=int(62-30*a)
 return Image.fromarray(ar)
def card(name,title,kicker,footer,fn):
 im=bg();d=ImageDraw.Draw(im);d.rectangle((0,0,16,H),fill=BLUE)
 text(d,(94,64),kicker,30,GOLD,True);text(d,(94,133),title,68,WHITE,True);d.line((96,235,1824,235),fill='#3b6671',width=3)
 text(d,(96,248),footer,25,MUTED);fn(d);im.save(G/(name+'.png'))
def ff(*args):sp.run(['ffmpeg','-y','-hide_banner','-loglevel','error',*map(str,args)],check=True)
def probe(p):return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(p)]))
def encode(name,src,overlay_path=None,static=False):
 dest=C/(name+'.mp4')
 if dest.exists():
  try:
   v=probe(dest)['streams'][0]
   if v['width']==1920 and v['height']==1080 and int(v['nb_frames'])==240:return
  except: pass
 # identical H264 settings and DTS=PTS permit exact concat packet trimming without recompression
 filters=['-filter_complex_threads','1']
 if static: inp=['-loop','1','-framerate','30','-i',str(src)]; filters+=['-vf','format=yuv420p,setsar=1']
 else:
  inp=['-i',str(src),'-i',str(overlay_path)]
  grade='eq=gamma=1.33:contrast=1.03,' if src.stem.startswith(('deep','drift','pair','apart')) else 'eq=gamma=1.17:contrast=1.03,'
  filters+=['-filter_complex',f'[0:v]fps=30,scale=1920:1080:flags=lanczos,{grade}setsar=1[base];[base][1:v]overlay=0:0:format=auto,format=yuv420p[v]','-map','[v]']
 ff(*inp,*filters,'-t','8','-an','-c:v','libx264','-preset','veryfast','-crf','18','-maxrate','4200k','-bufsize','5400k','-threads','2','-g','30','-keyint_min','30','-sc_threshold','0','-bf','0','-pix_fmt','yuv420p','-video_track_timescale','30000','-r','30',dest)
 v=probe(dest)['streams'][0];assert int(v['nb_frames'])==240,(name,v['nb_frames'])
 print('ENCODED',name,dest.stat().st_size,flush=True)
def measure(f):
 x=sp.run(['ffmpeg','-hide_banner','-nostats','-i',str(f),'-map','0:a','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True).stderr
 return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',x)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',x)[-1])





