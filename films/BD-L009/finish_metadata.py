from pathlib import Path
import json, shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Australian Museum – Blobfish (aka Mr Blobby), updated 2025','url':'https://australian.museum/learn/animals/fishes/fathead-psychrolutes-aka-mr-blobby/'},
 {'name':'Paddy Ryan – Te Ara, Blobfish and snailfish (2009)','url':'https://teara.govt.nz/en/photograph/5281/blobfish-and-snailfish'},
 {'name':'NOAA Ocean Exploration – How does pressure impact animals in the ocean?','url':'https://oceanexplorer.noaa.gov/ocean-fact/animal-pressure/'},
 {'name':'MBARI – Nurseries in the deep sea (2003)','url':'https://www.mbari.org/news/nurseries-in-the-deep-sea/'},
 {'name':'Drazen et al. 2003, Biological Bulletin 205:1–7','url':'https://doi.org/10.2307/1543439'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Cá giọt nước trông thế nào khi ở đáy biển? Cùng tìm hiểu mẫu Mr Blobby, bằng chứng ROV về họ Psychrolutidae, áp suất, sức nổi, sự thay đổi hình dạng khi thu mẫu và quan sát cá họ hàng Psychrolutes phrictus bên ổ trứng. Hình ảnh CGI minh họa, không phải tư liệu thực địa hay tái dựng chính xác một cá thể. Đang HOLD biên tập, chưa công bố.'
tags=['cá giọt nước','blobfish','Psychrolutes','Mr Blobby','cá biển sâu','áp suất biển sâu','sức nổi','sinh vật biển sâu','phim tài liệu khoa học','Bí Ẩn Đại Dương']
hashtags=['#CaGiotNuoc','#SinhVatBienSau','#BiAnDaiDuong']
meta=dict(id='BD-L009',sequence=13,delivery_batch=3,title=t['title'],duration_seconds=600,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'13-BD-L009-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'13-BD-L009-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['13-BD-L009.vi.srt','13-BD-L009-thumbnail.jpg','13-BD-L009-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
