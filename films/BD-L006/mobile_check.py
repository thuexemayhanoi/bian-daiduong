from pathlib import Path
from PIL import Image,ImageDraw
import json,subprocess as s, concurrent.futures as f,os
p=Path(__file__).resolve().parent;t=json.loads((p/'master/timeline.json').read_text())
m=Path(os.environ.get('DELIVERY_DIR',str(p/'delivery')))/'10-BD-L006-Muc-ma-ca-rong-mobile.mp4'
ss=[]
for i in range(len(t["chapters"])):
 c=t['chapters'][i]
 for l in t['lines']:
  if l['chapter']==c['id'] and l['start']+1>=c['start']+4 and l['start']+1<=c['start']+11:
   ss.append(l['start']+1);break
 else:ss.append(c['start']+6)
def frame(sec):
 out=p/f'mobile-{sec:.1f}.jpg';s.run(['ffmpeg','-y','-v','error','-threads','1','-ss',str(sec),'-i',str(m),'-frames:v','1','-vf','scale=640:360',str(out)],check=True);return out
with f.ThreadPoolExecutor(3) as x: paths=list(x.map(frame,ss))
im=Image.new('RGB',(1280,1900),'#101820');d=ImageDraw.Draw(im)
for i,(path,sec) in enumerate(zip(paths,ss)):
 x=i%2*640;y=i//2*380;im.paste(Image.open(path),(x,y));d.text((x+8,y+360),f"{sec:.1f} s",fill='white')
im.save(p/'mobile-contact.jpg')

