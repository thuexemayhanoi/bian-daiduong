"""Close only delivery batch 05, after verified 10 Library MP4 receipts and 25 Drive sidecars.
Preserve every other ZIP member byte-for-byte; operate on exact original workbook from HEAD."""
from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from copy import deepcopy
from openpyxl import load_workbook
from hashlib import file_digest
import json,sys
original=Path(sys.argv[1]);output=Path(sys.argv[2]); receipts=json.loads(Path(sys.argv[3]).read_text())
assert receipts['library_verified']==10 and receipts['drive_verified']==25
assert file_digest(original.open('rb'),'sha256').hexdigest()=='57a228732b1c56497da0fc87d0ac4073e0b66841c24efbc4c1c55c47677d12b1'
assert len(sys.argv)==9, 'usage: script original.xlsx output.xlsx receipt-counts.json QA17 QA18 QA19 QA20 QA22'
qs={id:json.loads(Path(fn).read_text()) for id,fn in zip(['BD-L017','BD-L018','BD-L019','BD-L020','BD-L022'],sys.argv[4:])}
assert all(q['master_decode']=='PASS' and q['mobile_decode']=='PASS' for q in qs.values())
w=load_workbook(original);l=w['100 phim dài'];check=w['QA và checkpoint']
assert [l[f'A{r}'].value for r in [21,22,23,24,26]]==list(qs)
assert [l[f'F{r}'].value for r in [21,22,23,24,26]]==[10,12,13,11,9]
N='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}';xi='{http://www.w3.org/XML/1998/namespace}space'
def setval(c,val):
 for x in list(c):c.remove(x)
 if isinstance(val,(int,float)):
  c.set('t','n');E.SubElement(c,N+'v').text=str(val)
 else:
  c.set('t','inlineStr');t=E.SubElement(E.SubElement(c,N+'is'),N+'t');t.text=val
  if val.strip()!=val:t.set(xi,'preserve')
with ZipFile(original) as zin:
 r2=E.fromstring(zin.read('xl/worksheets/sheet2.xml'));r6=E.fromstring(zin.read('xl/worksheets/sheet6.xml'))
 changed={}
 for row,(id,q) in zip([21,22,23,24,26],qs.items()):
  assert abs(q['master_duration']-l[f'F{row}'].value*60)<.1
  mm=l[f'F{row}'].value
  vals={'M':'HOLD','N':'QA','O':'HOLD','P':f"Run {q['render_run']}\nfilms/{id}/master-qa.json",'V':round(q['render_total_seconds']/60,2),'W':q['api_usd'],'X':f"Thực tế {mm}:00. Master + mobile TECHNICAL PASS; {q['lufs']} LUFS; {q['accepted_motion_plates']} plate; {q['shots']} cảnh. CGI minh họa, 540p15 upscale; HOLD biên tập, Drive 5/5; chưa đăng. Render elapsed tổng, không phải CPU core/wall."}
  for col,v in vals.items():
   addr=f'{col}{row}';c=r2.find(f'.//{N}c[@r="{addr}"]');assert c is not None;setval(c,v);changed[addr]=v
 c=r6.find(f'.//{N}c[@r="A2"]');setval(c,'Tiêu chí QA theo từng video. Lô 01–05: 25 bản master kỹ thuật; chưa duyệt biên tập, chưa đăng YouTube.')
 changedQA={'A2':c.find(f'{N}is/{N}t').text}
 rows=[
 ['05','22/12/2026','5/5 master và bản xem mobile; thực tế 55:00 / kế hoạch 55:00. Lô giao 05, BD-L017–BD-L020, BD-L022.','Chờ Tổng Thống duyệt xem; tiếp lô 06 ở lượt sau.'],
 ['05','SEO / tài sản bàn giao','5 bộ SEO TXT/JSON, SRT, thumbnail, QA JSON; 25/25 tệp Drive. 10 MP4 lưu Library.','Không MP4 trên Drive/GitHub; chưa đăng.'],
 ['05','QA / mở lô','TECHNICAL PASS 5/5; HOLD biên tập. API trả phí 0 USD; Actions billing chưa biết. D7/D14 chưa có.','Chỉ phim dài; không tự xuất bản.'],
 ['05','Render (phút)',f"Tổng elapsed plate đo được: {sum(q['render_total_seconds'] for q in qs.values())/60:.2f} phút (không phải wall/core CPU time).",'150 Shorts giữ nguyên; dữ liệu chưa biết để trống.']]
 sd=r6.find(N+'sheetData')
 for n,vals in zip(range(38,42),rows):
  row=deepcopy(sd.find(f'{N}row[@r="{n-4}"]'));row.set('r',str(n))
  for i,(c,v) in enumerate(zip(row,vals)):
   addr=f'{chr(65+i)}{n}';c.set('r',addr);setval(c,v);changedQA[addr]=v
  sd.append(row)
 r6.find(N+'dimension').set('ref','A1:D41')
 replace={'xl/worksheets/sheet2.xml':E.tostring(r2,encoding='utf-8'),'xl/worksheets/sheet6.xml':E.tostring(r6,encoding='utf-8')}
 with ZipFile(output,'w') as zout:
  for f in zin.infolist():zout.writestr(f,replace.get(f.filename,zin.read(f.filename)))
with ZipFile(original) as a,ZipFile(output) as b:
 assert a.namelist()==b.namelist() and b.testzip() is None
 assert {f for f in a.namelist() if a.read(f)!=b.read(f)}==set(replace)
 assert a.read('xl/worksheets/sheet3.xml')==b.read('xl/worksheets/sheet3.xml')
out=load_workbook(output);assert out.sheetnames==w.sheetnames
for s in w:
 for row in s.iter_rows():
  for c in row:
   dst=out[s.title][c.coordinate]
   assert c.style_id==dst.style_id,(s.title,c.coordinate)
   expected=(changed if s.title=='100 phim dài' else changedQA if s.title=='QA và checkpoint' else {}).get(c.coordinate,c.value)
   assert expected==dst.value,(s.title,c.coordinate,expected,dst.value)
for a,v in changedQA.items():assert out['QA và checkpoint'][a].value==v
assert str(w['100 phim dài'].data_validations)==str(out['100 phim dài'].data_validations)
assert str(w['150 Shorts'].data_validations)==str(out['150 Shorts'].data_validations)
print('PASS original/opened final; exact changed entries sheet2/6 only; 150 Shorts byte identical; 5 film rows 35 cells updated, 4 QA rows appended; SHA256',file_digest(output.open('rb'),'sha256').hexdigest())
