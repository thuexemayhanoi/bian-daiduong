from pathlib import Path
from PIL import Image,ImageDraw,ImageOps,ImageEnhance,ImageFont
p=Path(__file__).resolve().parent
src=(p/'thumb-source.txt').read_text().strip()
img=Image.open(p/'plates'/f'{src}-60.jpg').convert('RGB')
W,H=1280,720
im=Image.new('RGB',(W,H),'#071722')
# Oversize the still, shift the subject right; fade dark water across the seam.
crop=ImageOps.fit(img,(960,720),centering=(.5,.5))
crop=ImageEnhance.Contrast(ImageEnhance.Brightness(crop).enhance(1.08)).enhance(1.08)
mask=Image.new('L',(960,720));md=ImageDraw.Draw(mask)
for x in range(960):md.line((x,0,x,720),fill=min(255,int(255*x/250)))
im.paste(crop,(320,0),mask)
d=ImageDraw.Draw(im)
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font=lambda s:ImageFont.truetype(B,s)
d.text((54,46),'BÍ ẨN ĐẠI DƯƠNG',font=font(29),fill='#a9dfde')
d.line((54,105,504,105),fill='#74d5db',width=3)
d.text((52,145),'BẠCH TUỘC',font=font(66),fill='#ffd68a')
d.text((49,232),'DUMBO',font=font(110),fill='#ffd68a')
d.text((54,397),'ĐÔI VÂY GIỮA',font=font(42),fill='#f2f7f7')
d.text((54,455),'VỰC THẲM',font=font(56),fill='#f2f7f7')
d.rounded_rectangle((54,624,333,682),radius=10,fill='#102c3b',outline='#65949c',width=2)
d.text((73,638),'CGI MINH HỌA',font=font(26),fill='#e5f4f4')
im.save(p/'master'/'12-BD-L008-thumbnail.jpg',quality=95)
