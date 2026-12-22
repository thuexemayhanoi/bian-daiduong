from pathlib import Path
from zipfile import ZipFile
from copy import deepcopy
from lxml import etree as E
import openpyxl,json,re,hashlib
p=Path(__file__).resolve().parent
import argparse
ap=argparse.ArgumentParser()
ap.add_argument('--verified-delivery-5-of-5',action='store_true')
ap.add_argument('--source',type=Path,default=p/'MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO1.xlsx')
ap.add_argument('--dest',type=Path,default=p/'BATCH04-CLOSED.xlsx')
a=ap.parse_args();assert a.verified_delivery_5_of_5, 'Run only once all five Library/Drive deliveries verified'
src=a.source;dst=a.dest;assert src.resolve()!=dst.resolve()
f=p.parent/'films/BD-L016/master-qa.json'
qs=json.loads((p/'batch04-prior.json').read_text())+[json.loads(f.read_text())]
assert [q['id'] for q in qs]==[f'BD-L{i:03d}' for i in range(12,17)]
assert sum(q['duration'] for q in qs)==3420
assert all(q['master_decode'].startswith('PASS') and q['mobile_decode'].startswith('PASS') for q in qs)
NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
N=lambda n:f'{{{NS}}}{n}'
def setcell(c,v):
 for ch in list(c):c.remove(ch)
 if isinstance(v,(float,int)):
  c.set('t','n');E.SubElement(c,N('v')).text=str(v)
 else:
  c.set('t','inlineStr');t=E.SubElement(E.SubElement(c,N('is')),N('t'));t.text=v
  if v!=v.strip() or '\n' in v:t.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
def find(root,addr):
 matches=root.xpath(f'.//m:c[@r="{addr}"]',namespaces={'m':NS});assert len(matches)==1,addr
 return matches[0]
changes={}
with ZipFile(src) as zin:
 sheet2='xl/worksheets/sheet2.xml';sheet6='xl/worksheets/sheet6.xml'
 r2=E.fromstring(zin.read(sheet2));r6=E.fromstring(zin.read(sheet6))
 total=0
 for i,q in enumerate(qs,16):
  sec=q.get('render_worker_elapsed_sum_seconds',q.get('render_total_seconds',q.get('render_job_seconds')));assert isinstance(sec,(float,int)) and sec>0;total+=sec
  note=f"Thực tế {q['duration']//60}:00. Master + mobile TECHNICAL PASS; {q['lufs']} LUFS; {q['distinct_motion_plates']} plate; {q['shots']} cảnh. CGI cách điệu, 540p15 upscale; HOLD biên tập, Drive 5/5; chưa đăng."
  if i in (18,19,20):note+=' Render elapsed tổng gồm sửa nếu có; không phải CPU core/wall.'
  for col,value in {'M':'HOLD','N':'QA','O':'HOLD','P':f"Run {q['render_run']}\nfilms/{q['id']}/master-qa.json",'V':round(sec/60,2),'W':0,'X':note}.items():
   addr=f'{col}{i}';setcell(find(r2,addr),value);changes[addr]=value
 setcell(find(r6,'A2'),'Tiêu chí QA theo từng video. Lô 01–04: 20 bản master kỹ thuật; chưa duyệt biên tập, chưa đăng YouTube.')
 rows=[
 ['04','22/12/2026','5/5 master và bản xem mobile; thực tế 57:00 / kế hoạch 57:00. Lô giao 04, BD-L012–BD-L016.','Chờ Tổng Thống duyệt xem; tiếp lô 05 ở lượt sau.'],
 ['04','SEO / tài sản bàn giao','5 bộ SEO TXT/JSON, SRT, thumbnail, QA JSON; 25/25 tệp Drive. 10 MP4 lưu Library.','Không MP4 trên Drive/GitHub; chưa đăng.'],
 ['04','QA / mở lô','TECHNICAL PASS 5/5; HOLD biên tập. API trả phí 0 USD; Actions billing chưa biết. D7/D14 chưa có.','Chỉ phim dài; không tự xuất bản.'],
 ['04','Render (phút)',f'Tổng elapsed plate đo được: {total/60:.2f} phút (gồm các lượt sửa; không phải wall/core CPU time).','150 Shorts giữ nguyên; dữ liệu chưa biết để trống.']]
 sd=r6.find(N('sheetData'))
 for i,vals in enumerate(rows,34):
  old=sd.find(f"{N('row')}[@r='{i-4}']");assert old is not None
  new=deepcopy(old);new.set('r',str(i))
  cells=new.findall(N('c'));assert len(cells)==4
  for c,val in zip(cells,vals):c.set('r',re.sub(r'\d+$',str(i),c.get('r')));setcell(c,val)
  sd.append(new)
 r6.find(N('dimension')).set('ref','A1:D37')
 with ZipFile(dst,'w') as zout:
  for info in zin.infolist():
   data=E.tostring(r2,encoding='utf-8') if info.filename==sheet2 else E.tostring(r6,encoding='utf-8') if info.filename==sheet6 else zin.read(info.filename)
   zout.writestr(info,data)
with ZipFile(src) as a,ZipFile(dst) as b:
 assert b.testzip() is None and a.namelist()==b.namelist()
 assert [n for n in a.namelist() if a.read(n)!=b.read(n)]==[sheet2,sheet6]
 assert a.read('xl/worksheets/sheet3.xml')==b.read('xl/worksheets/sheet3.xml')
w0=openpyxl.load_workbook(src);w1=openpyxl.load_workbook(dst)
assert w0.sheetnames==w1.sheetnames
for j,(s0,s1) in enumerate(zip(w0,w1)):
 for row in s0.iter_rows():
  for c0 in row:
   c1=s1[c0.coordinate]
   assert c0.style_id==c1.style_id,(s0.title,c0.coordinate)
   exp=changes[c0.coordinate] if j==1 and c0.coordinate in changes else ('Tiêu chí QA theo từng video. Lô 01–04: 20 bản master kỹ thuật; chưa duyệt biên tập, chưa đăng YouTube.' if j==5 and c0.coordinate=='A2' else c0.value)
   assert c1.value==exp,(s0.title,c0.coordinate,c1.value,exp)
assert w1.worksheets[5].max_row==37
for i,vals in enumerate(rows,34):assert [c.value for c in w1.worksheets[5][i]]==vals
print('VALID',dst, 'changed 35 long cells / QA A2 and four rows only, all other ZIP entries byte-identical, including entire 150 Shorts sheet, styles, formulas, validation.', 'total measured plate minutes',round(total/60,2),'SHA256',hashlib.file_digest(dst.open('rb'),'sha256').hexdigest())
