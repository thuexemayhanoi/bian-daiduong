from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[{"name":"Lambert et al., Nature 466 (2010)","url":"https://doi.org/10.1038/nature09067"},{"name":"Lambert, Bianucci & de Muizon, Zoological Journal of the Linnean Society 179:404–474 (2017)","url":"https://doi.org/10.1111/zoj.12456"},{"name":"Lambert et al. correction (2010)","url":"https://doi.org/10.1038/nature09381"},{"name":"NYIT","url":"https://www.nyit.edu/medicine/college-of-osteopathic-medicine/anatomy/evolution-of-dolphins-and-whales/cetacean-family-tree/evolution-of-dolphins-and-whaleslivyatan-melvillei/"},{"name":"NOAA Fisheries","url":"https://www.fisheries.noaa.gov/species/sperm-whale"},{"name":"Bianucci et al. 2021","url":"https://www.mdpi.com/2077-1312/9/11/1188"},{"name":"Lambert et al. 2016","url":"https://pmc.ncbi.nlm.nih.gov/articles/PMC5036081/"},{"name":"Royal Belgian Institute of Natural Sciences educational pack","url":"https://www.naturalsciences.be/file/cc73d96153bbd5448a56f19d925d05b1379c7f21/70dc922844a77034effd0f51c0b060e27b4e7ac2/dd-e-giants-2023-4.pdf?name=DD_E+Giants_2023_4.pdf&type=application%2Fpdf#page=15"},{"name":"Di Celma et al.","url":"https://app.ingemmet.gob.pe/biblioteca/pdf/Reg-285.pdf#page=2"},{"name":"Cerro Colorado elasmobranch assemblage","url":"https://doi.org/10.1016/j.jsames.2016.12.010"},{"name":"Sacaco ecosystem changes","url":"https://link.springer.com/article/10.1007/s00531-021-02003-1"}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Livyatan melvillei là cá voi có răng săn mồi đã tuyệt chủng của biển Miocen. Từ mẫu sọ và răng ở Peru, phim khám phá tuổi cập nhật 9,9–8,9 triệu năm, bộ hàm mang răng lớn, kích thước ước tính, giả thuyết con mồi và môi trường Pisco. Mô hình 14 m chỉ là mốc minh họa, màu và mô mềm chưa biết. CGI và sơ đồ ghi nhãn, không phải footage thật. HOLD biên tập; chưa công bố.'
tags=['Livyatan','Livyatan melvillei','cá voi săn mồi','cá voi thời Miocen','cá nhà táng','hóa thạch Peru','Megalodon','Bí Ẩn Đại Dương']
hashtags=['#Livyatan','#BienTienSu','#BiAnDaiDuong']
meta=dict(id='BD-L023',sequence=26,delivery_batch=6,title=t['title'],duration_seconds=900,description=desc,tags=tags,hashtags=hashtags,playlist='Quái vật biển',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'26-BD-L023-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'26-BD-L023-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['26-BD-L023.vi.srt','26-BD-L023-thumbnail.jpg','26-BD-L023-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5


