from pathlib import Path
import json, shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Kubota et al. (1991), Nippon Suisan Gakkaishi 57:15–20','url':'https://doi.org/10.2331/suisan.57.15'},
 {'name':'Tanaka et al. (1990), Japanese Journal of Ichthyology 37:273–291','url':'https://doi.org/10.11369/jji1950.37.273'},
 {'name':'Australian Museum, Frill Shark (updated 2023)','url':'https://australian.museum/learn/animals/fishes/frill-shark-chlamydoselachus-anguineus-garman-1884/'},
 {'name':'FishBase, Chlamydoselachus anguineus','url':'https://www.fishbase.se/summary/635'},
 {'name':'Shark-References, Chlamydoselachus africana (Ebert & Compagno, 2009)','url':'https://www.shark-references.com/species/view/Chlamydoselachus-africana'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Cá mập mang xếp có thân dài, sáu cặp khe mang và bộ răng ba chóp. Khám phá cá mập mang xếp Chlamydoselachus anguineus, hình thái, môi trường sườn lục địa, nghiên cứu thức ăn và sinh sản tại vịnh Suruga, cùng ý nghĩa và giới hạn của cách gọi hóa thạch sống. CGI minh họa, không phải tư liệu thực địa. HOLD biên tập, chưa công bố.'
tags=['cá mập mang xếp','frilled shark','Chlamydoselachus anguineus','cá mập biển sâu','răng ba chóp','sáu khe mang','vịnh Suruga','sinh vật biển sâu','phim tài liệu khoa học','Bí Ẩn Đại Dương']
hashtags=['#CaMapMangXep','#SinhVatBienSau','#BiAnDaiDuong']
meta=dict(id='BD-L012',sequence=16,delivery_batch=4,title=t['title'],duration_seconds=660,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'16-BD-L012-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'16-BD-L012-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['16-BD-L012.vi.srt','16-BD-L012-thumbnail.jpg','16-BD-L012-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
