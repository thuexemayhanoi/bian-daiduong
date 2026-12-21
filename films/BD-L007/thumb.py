from pathlib import Path
from PIL import Image,ImageDraw,ImageOps,ImageEnhance
from plate_helpers import text
P=Path(__file__).resolve().parent;O=P/'master';A=P/'plates'
thumb=(P/'thumb-source.txt').read_text().strip()
im=ImageOps.fit(Image.open(A/(thumb+'-60.jpg')).convert('RGB'),(1280,720));im=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.40)).enhance(1.10).convert('RGBA')
ov=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(ov)
for y in range(720):
 a=int(190*max(0,1-y/240)+215*max(0,(y-390)/330));d.line((0,y,1280,y),fill=(2,15,22,min(235,a)))
d.rounded_rectangle((32,29,330,83),radius=12,fill=(2,29,39,218));text(d,(49,40),'BÍ ẨN ĐẠI DƯƠNG',24,(179,236,232,255),True)
text(d,(48,88),'MỰC KÍNH',72,(255,213,132,255),True)
text(d,(51,535),'BÍ MẬT CỦA SỰ TRONG SUỐT',54,(245,248,244,255),True)
d.rounded_rectangle((980,646,1248,699),radius=9,fill=(3,20,30,212));text(d,(997,658),'CGI MINH HỌA',24,(238,247,243,255),True)
Image.alpha_composite(im,ov).convert('RGB').save(O/'11-BD-L007-thumbnail.jpg',quality=94)
