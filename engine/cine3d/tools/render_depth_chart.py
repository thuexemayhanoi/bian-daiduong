"""CPU depth overlays for Bian Dai Duong: stills only, no upload/video."""
import argparse
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ZONES = (
    (0, 200, "Tầng sáng", "0–200 m", "#69dec9"),
    (200, 1000, "Tầng chạng vạng", "200–1.000 m", "#5ab6ce"),
    (1000, 4000, "Tầng tối", "1.000–4.000 m", "#5d90c8"),
    (4000, 6000, "Tầng thẳm", "4.000–6.000 m", "#827bd2"),
    (6000, 11000, "Tầng rãnh sâu", "6.000 m trở xuống", "#9a77b6"),
)
PROFILES={
    '16:9': dict(wh=(1280,720), safe=(70,42,1210,671), x=110, rowx=353, top=167, bottom=590, step=83, title=45, subtitle=23, name=32, value=22),
    '9:16': dict(wh=(720,1280), safe=(37,73,630,1128), x=71, rowx=215, top=260, bottom=962, step=143, title=39, subtitle=23, name=30, value=22),
}
FONT_DIR=Path('/usr/share/fonts/truetype/dejavu')

def y_at(depth, top, bottom):
    if not math.isfinite(depth) or depth < 0 or depth > 11000:
        raise ValueError("độ sâu phải thuộc đoạn 0–11.000 m")
    return top+(bottom-top)*depth/11000

def overlap(a,b):
    return min(a[2],b[2])>max(a[0],b[0]) and min(a[3],b[3])>max(a[1],b[1])

def render(aspect, depth, font_dir=FONT_DIR):
    p=PROFILES[aspect]; w,h=p['wh']; sl,st,sr,sb=p['safe']
    mark=y_at(depth,p['top'],p['bottom'])
    img=Image.new('RGB',(w,h),'#091829')
    draw=ImageDraw.Draw(img)
    boxes=[]
    def txt(x,y,content,size,ink,bold=False):
        font=ImageFont.truetype(str(Path(font_dir)/('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')),size)
        bound=draw.textbbox((x,y),content,font=font,anchor='lt')
        if bound[0]<sl or bound[1]<st or bound[2]>sr or bound[3]>sb:
            raise ValueError(f"Chữ vượt biên: {content}, {bound}")
        if any(overlap(bound,other) for other in boxes):
            raise ValueError(f"Chữ chồng lấn: {content}, {bound}")
        boxes.append(bound);draw.text((x,y),content,font=font,fill=ink,anchor='lt')
    for y in range(0,h,12):
        v=y/h;draw.rectangle((0,y,w,min(y+11,h)),fill=(int(13-6*v),int(39-18*v),int(61-23*v)))
    txt(sl+18,st+15,"LÁT CẮT ĐẠI DƯƠNG",p['title'],'#f4edda',True)
    txt(sl+18,st+78,"Mặt biển → 11.000 m · Thang tuyến tính",p['subtitle'],'#bae9ed')
    x=p['x']; top=p['top']; bottom=p['bottom']; rowx=p['rowx']
    for idx,(lo,hi,name,label,ink) in enumerate(ZONES):
        y0=round(y_at(lo,top,bottom)); y1=round(y_at(hi,top,bottom))
        draw.rectangle((x,y0,x+43,y1),fill=ink)
        mid=(y0+y1)//2; row=top+idx*p['step']
        draw.line(((x+45,mid),(x+62,mid),(rowx-28,row+18),(rowx-12,row+18)), fill=ink,width=2)
        txt(rowx,row,name,p['name'],'#f4edda',True)
        txt(rowx,row+45,label,p['value'],ink)
    draw.line((x-9,mark,x+48,mark),fill='#fff9d8',width=4)
    for cy,cx in ((top,x-7),(bottom,x-7)):
        draw.line((cx-7,cy,cx,cy),fill='#bfe6ee',width=2)
    txt(sl+18,sb-54,"Mốc minh họa: "+f"{depth:,.0f}".replace(',','.')+" m",p['value'],'#fff9da',True)
    txt(sl+18,sb-21,"Sơ đồ minh họa · Nguồn: NOAA Ocean Exploration",17,'#bad2dc')
    return img,boxes

def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--aspect',choices=PROFILES,required=True);ap.add_argument('--depth',type=float,default=1000);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--font-dir',type=Path,default=FONT_DIR)
    v=ap.parse_args();v.out.parent.mkdir(parents=True,exist_ok=True)
    render(v.aspect,v.depth,v.font_dir)[0].save(v.out)
    print(f"Đã kiểm biên và xuất still: {v.out}")
if __name__=='__main__':main()
