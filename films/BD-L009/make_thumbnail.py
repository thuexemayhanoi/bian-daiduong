from pathlib import Path
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
import plate_helpers as b
p=Path(__file__).resolve().parent;src=(p/'thumb-source.txt').read_text().strip()
im=ImageOps.fit(Image.open(p/'plates'/(src+'-60.jpg')).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.20)).enhance(1.08).convert('RGBA')
ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
for y in range(720):
 a=int(190*max(0,1-y/230)+220*max(0,(y-420)/300));d.line((0,y,1280,y),fill=(2,15,22,min(235,a)))
b.text(d,(48,30),'BÍ ẨN ĐẠI DƯƠNG',27,(179,236,232,255),True)
b.text(d,(48,78),'CÁ GIỌT NƯỚC',67,(255,213,132,255),True)
b.text(d,(53,596),'KHI Ở DƯỚI ĐÁY BIỂN',43,(245,248,244,255),True)
d.rounded_rectangle((982,646,1248,699),radius=10,fill=(3,20,30,215));b.text(d,(996,658),'CGI MINH HỌA',24,(238,247,243,255),True)
Image.alpha_composite(im,ov).convert('RGB').save(p/'master'/'13-BD-L009-thumbnail.jpg',quality=94)
