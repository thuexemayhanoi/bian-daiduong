from pathlib import Path
import json, shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Gerringer et al. (2017), Zootaxa 4358:161–177','url':'https://doi.org/10.11646/zootaxa.4358.1.7'},
 {'name':'Yancey et al. (2014), PNAS 111:4461–4465','url':'https://doi.org/10.1073/pnas.1322003111'},
 {'name':'Wang et al. (2019), Nature Ecology & Evolution 3:823–833','url':'https://www.nature.com/articles/s41559-019-0864-8'},
 {'name':'Jamieson et al. (2023), Deep Sea Research I 199:104132','url':'https://doi.org/10.1016/j.dsr.2023.104132'},
 {'name':'University of Western Australia (2023), record announcement','url':'https://www.uwa.edu.au/news/article/2023/april/scientists-break-new-record-after-finding-worlds-deepest-fish'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Cá ốc biển sâu sống thế nào dưới áp suất cực lớn? Khám phá họ Liparidae, rãnh Mariana, kỷ lục ghi hình 8.336 m, TMAO và giả thuyết giới hạn độ sâu của cá xương. Hình ảnh CGI minh họa, không phải tư liệu thực địa hay tái dựng chính xác một cá thể. Đang HOLD biên tập, chưa công bố.'
tags=['cá ốc biển sâu','snailfish','Liparidae','Pseudoliparis','rãnh Mariana','hadal','áp suất biển sâu','TMAO','phim tài liệu khoa học','Bí Ẩn Đại Dương']
hashtags=['#CaOcBienSau','#SinhVatBienSau','#BiAnDaiDuong']
meta=dict(id='BD-L010',sequence=14,delivery_batch=3,title=t['title'],duration_seconds=720,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'14-BD-L010-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'14-BD-L010-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['14-BD-L010.vi.srt','14-BD-L010-thumbnail.jpg','14-BD-L010-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5

