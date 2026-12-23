#!/usr/bin/env python3
"""Package verified Ocean Treasure drafts, retaining the original film/asset catalog."""
import argparse,csv,hashlib,json,subprocess
from collections import Counter
from pathlib import Path
H=Path(__file__).resolve().parent
R=H.parents[2]
ap=argparse.ArgumentParser()
ap.add_argument('--batches',type=int,required=True)
ap.add_argument('--base',required=True,help='Original production branch tip before this pack')
a=ap.parse_args()
assert 1<=a.batches<=15
cats={'ships':15,'treasure':25,'props':25,'characters':15,'survey':15,'environments':20,'graphics':15,'effects':20}
paths=['ships/matrix.json','objects/matrix.json','crew-survey/matrix.json','environments/matrix.json','graphics/matrix.json','fx/fx-matrix.json']
allrows=[r for p in paths if (H/p).is_file() for r in json.loads((H/p).read_text())]
def order(r): return (list(cats).index(r['category']),r['id'])
allrows.sort(key=order)
pool=list(dict.fromkeys(r['id'] for r in allrows))
assert len(pool)==len(allrows),'Duplicate asset ID'
assert all(v<=cats[k] for k,v in Counter(r['category'] for r in allrows).items())
# Full category order must remain stable even when another worker still has unpublished files.
selected=[]
for c,n in cats.items():
 rows=[r for r in allrows if r['category']==c]
 if len(rows)!=n: break
 selected.extend(rows)
 if len(selected)>=10*a.batches: break
selected=selected[:10*a.batches]
assert len(selected)==10*a.batches,'not enough complete category rows'
catalog=subprocess.check_output(['git','grep','-IoEh','(PT|BC|NG|DH|AT)[0-9]{3}',a.base,'--','AGENTS.md','docs','engine'],cwd=R,text=True)
assert not (set(catalog.split()) & set(pool)), 'Overlap with existing asset codes'
img_hashes=set()
for i,r in enumerate(selected):
 for k in ['id','category','name','function','upgrade','definition','sources','films']: assert r[k], (r['id'],k)
 if not r.get('preview'):
  r.update(json.loads((H/'evidence'/f"{r['id']}.json").read_text()))
 assert r['status'] in ('DRAFT PASS','HOLD') and ((r['qa']>=3)==(r['status']=='DRAFT PASS')), (r['id'],r['status'],r['qa'])
 r['batch']=1+i//10
 for k in ['preview','definition']:
  f=R/r[k]; assert f.is_file() and f.stat().st_size>0 and f.is_relative_to(H),(r['id'],k,f)
 h=hashlib.sha256((R/r['preview']).read_bytes()).hexdigest()
 assert h not in img_hashes,('Duplicate preview',r['id'])
 img_hashes.add(h)
 r['preview_sha256']=h
matrix={'pack':'OCEAN TREASURE ASSET PACK V1','base_sha':a.base,'expected_per_category':cats,'assets':selected}
(H/'MASTER_ASSET_MATRIX.json').write_text(json.dumps(matrix,ensure_ascii=False,indent=2)+'\n')
fields=['batch','id','name','category','function','films','sources','status','qa','render_seconds','upgrade','definition','preview','evidence']
with (H/'MASTER_ASSET_MATRIX.csv').open('w',newline='',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fields,extrasaction='ignore',lineterminator='\n'); w.writeheader()
 for row in selected:
  w.writerow({**row,**{k:json.dumps(row.get(k),ensure_ascii=False) for k in ['films','sources'] if not isinstance(row.get(k),str)}})
def t(r):return float(r.get('render_seconds',0))
batch=selected[-10:]
with (H/'BATCHES.md').open('w') as f:
 f.write('# Ocean Treasure · nghiệm thu bản nháp\n\nCột thời gian: tổng thời gian đo riêng từng tài sản; không phải thời gian thực của cả lô. PASS V1 không đồng nghĩa duyệt làm phim.\n\n')
 for pos in range(0,len(selected),10):
  bb=selected[pos:pos+10]; f.write(f"## Lô {pos//10+1:02}/15\n\n")
  for r in bb:
   href=Path(r['preview']).relative_to(H.relative_to(R)).as_posix()
   f.write(f"- {r['id']} · {r['name']} · {r['status']} ({r['qa']}/10) · [Preview]({href}) · {t(r):.3f} s\n")
  f.write('\n')
bfile=H/"BATCHES.md"; bfile.write_text(bfile.read_text().rstrip()+"\n")
(H/'PACK_CHECKPOINT.md').write_text(f'# Ocean Treasure Asset Pack V1 · checkpoint\n\n- Git base: `{a.base}`.\n- {a.batches}/15 lô đã kiểm; {len(selected)}/150 mục trong Asset Matrix.\n- Điểm V1 chỉ đủ bản nháp. Vòng sau: {'V2 tối thiểu 5/10, chỉ khi được giao' if a.batches==15 else f'lô {a.batches+1:02}/15'}.\n- Không mở phim, không xuất bản.\n')
print(json.dumps({'count':len(selected),'pass':sum(r['status']=='DRAFT PASS' for r in selected),'hold':sum(r['status']=='HOLD' for r in selected),'seconds':round(sum(map(t,selected)),3),'batch_ids':[r['id'] for r in batch],'batch_seconds':round(sum(map(t,batch)),3),'batch_pass':sum(r['status']=='DRAFT PASS' for r in batch)},ensure_ascii=False))
