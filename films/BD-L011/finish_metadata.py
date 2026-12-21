from pathlib import Path
import json, shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Nakaya et al. (2016), Scientific Reports 6:27786','url':'https://doi.org/10.1038/srep27786'},
 {'name':'Yano et al. (2007), Ichthyological Research 54:388–398','url':'https://doi.org/10.1007/s10228-007-0414-2'},
 {'name':'Australian Museum, Goblin Shark (2022)','url':'https://australian.museum/learn/animals/fishes/goblin-shark-mitsukurina-owstoni/'},
 {'name':'Florida Museum, Goblin Shark (2019)','url':'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/goblin-shark/'},
 {'name':'Hokkaido University, Unraveling the jaw-dropping goblin shark (2016)','url':'https://www.global.hokudai.ac.jp/blog/unraveling-the-jaw-dropping-goblin-shark/index.htm'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Cá mập yêu tinh phóng hàm về phía trước bằng cách nào? Khám phá Mitsukurina owstoni, mõm dài, cảm giác điện, các giai đoạn nhô hàm, bằng chứng camera tốc độ cao và thức ăn ở hẻm núi Tokyo. CGI minh họa chậm, không phải tư liệu thực địa hay mô phỏng động học chính xác. HOLD biên tập, chưa công bố.'
tags=['cá mập yêu tinh','goblin shark','Mitsukurina owstoni','cá mập biển sâu','hàm cá mập','slingshot feeding','cảm giác điện','sinh vật biển sâu','phim tài liệu khoa học','Bí Ẩn Đại Dương']
hashtags=['#CaMapYeuTinh','#SinhVatBienSau','#BiAnDaiDuong']
meta=dict(id='BD-L011',sequence=15,delivery_batch=3,title=t['title'],duration_seconds=780,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'15-BD-L011-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'15-BD-L011-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['15-BD-L011.vi.srt','15-BD-L011-thumbnail.jpg','15-BD-L011-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5

