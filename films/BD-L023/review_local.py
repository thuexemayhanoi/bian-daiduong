from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps
from subprocess import run
import json,sys
p=Path(__file__).resolve().parent
def contact(files,out,cols=3,w=320,h=180):
 rows=(len(files)+cols-1)//cols
 im=Image.new('RGB',(cols*w,rows*(h+27)),'#0a1c24');d=ImageDraw.Draw(im);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
 for i,q in enumerate(files):
  x=i%cols*w;y=i//cols*(h+27);im.paste(ImageOps.fit(Image.open(q).convert('RGB'),(w,h)),(x,y));d.text((x+5,y+h+3),q.stem,font=f,fill='white')
 im.save(out,quality=91)
if sys.argv[1]=='plates':
 for g in ['angle','side','jaw','tail','anatomy','dive','glide','shelf','surface','wide','head','belly']:
  fs=sorted((p/'plates').glob(g+'*.jpg'));assert len(fs)==15
  contact(fs,p/(g+'-contact.jpg'),cols=3,w=320,h=180)
elif sys.argv[1]=='final':
 m=p/'master';tl=json.loads((m/'timeline.json').read_text());d=p/'delivery'
 mobile=next(d.glob('*mobile.mp4'))
 for c in tl['chapters']:
  t=c['start']+2.5
  run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(mobile),'-frames:v','1','-vf','scale=640:360',str(m/(c['id']+'-mobileopener.jpg'))],check=True)
 seen=set();cards=[]
 for sh in tl['shots']:
  if sh['source'].startswith('card_') and sh['source'] not in seen:
   seen.add(sh['source']);cards.append(sh)
 for i,sh in enumerate(cards):
  t=(sh['start_frame']+sh['end_frame'])/60
  run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',str(mobile),'-frames:v','1','-vf','scale=640:360',str(m/(f'card{i:02d}-mobile.jpg'))],check=True)
 for label,fs in [
   ('master',sorted(m.glob('c*-still.jpg'))),
   ('mobileopener',sorted(m.glob('c*-mobileopener.jpg'))),
   ('mobilecard',sorted(m.glob('card*-mobile.jpg'))),
   ('graphics',sorted(q for q in (m/'graphics').glob('*.png') if 'overlay' not in q.name))]:
  for i in range(0,len(fs),6):contact(fs[i:i+6],p/(f'{label}-{i//6}.jpg'),cols=2,w=480,h=270)


