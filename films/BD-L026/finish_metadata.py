from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Noè & Gómez-Pérez (2022) · Cretaceous Research','url':'https://doi.org/10.1016/j.cretres.2021.105122'},
 {'name':'Poropat và cs. (2023) · Alcheringa','url':'https://doi.org/10.1080/03115518.2023.2228367'},
 {'name':'Australian Museum · Kronosaurus queenslandicus (2026)','url':'https://australian.museum/learn/australia-over-time/extinct-animals/kronosaurus-queenslandicus/'},
 {'name':'Queensland Museum · Reconstructing the Kronosaurus (2018)','url':'https://blog.qm.qld.gov.au/2018/12/12/reconstructing-the-kronosaurus/'},
 {'name':'Muscutt và cs. (2017) · chuyển động chân chèo','url':'https://pubmed.ncbi.nlm.nih.gov/28855360/'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Kronosaurus: đầu lớn, hàm có răng hình nón và bốn chân chèo. Cùng lần theo mẫu hàm QM F1609, bộ trưng bày Harvard, những ước tính kích thước lịch sử và tranh luận phân loại năm 2022–2023. Cảnh 3D SV041 là tái dựng minh họa danh định 9 m, không phải số đo hóa thạch hay cảnh quay thật. Không suy ra lực cắn hoặc một cuộc săn cụ thể. HOLD biên tập, chưa công bố.'
tags=['Kronosaurus','pliosaur','bò sát biển tiền sử','biển Eromanga','hóa thạch Australia','bộ hàm','Bí Ẩn Đại Dương']
hashtags=['#Kronosaurus','#Pliosaur','#BienTienSu','#BiAnDaiDuong']
meta=dict(id='BD-L026',sequence=29,delivery_batch=6,title=t['title'],duration_seconds=720,description=desc,tags=tags,hashtags=hashtags,playlist='Quái vật biển',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'29-BD-L026-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'29-BD-L026-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['29-BD-L026.vi.srt','29-BD-L026-thumbnail.jpg','29-BD-L026-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
