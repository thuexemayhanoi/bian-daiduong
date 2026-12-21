from pathlib import Path
import json, shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Cavanaugh et al. (1981), Science 213:340–342','url':'https://pubmed.ncbi.nlm.nih.gov/17819907/'},
 {'name':'Nussbaumer, Fisher & Bright (2006), Nature 441:345–348','url':'https://pubmed.ncbi.nlm.nih.gov/16710420/'},
 {'name':'NOAA Ocean Service, Hydrothermal vents','url':'https://oceanservice.noaa.gov/facts/vents.html'},
 {'name':'NOAA Ocean Exploration, Vent food web (p.10)','url':'https://origin.oceanexplorer.noaa.gov/wp-content/uploads/2025/04/vent-food-web.pdf'},
 {'name':'MBARI, Giant tubeworms (2020)','url':'https://www.youtube.com/watch?v=7j_RfzhddBM'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Giun ống khổng lồ Riftia pachyptila sống quanh miệng phun thủy nhiệt, khi trưởng thành không có miệng và hệ tiêu hóa. Tìm hiểu tán đỏ, ống bảo vệ, cộng sinh vi khuẩn trong trophosome, hóa tổng hợp, quá trình định cư và hệ sinh thái biển sâu. CGI minh họa, không phải tư liệu thực địa. HOLD biên tập, chưa công bố.'
tags=['giun ống khổng lồ','Riftia pachyptila','giant tubeworm','miệng phun thủy nhiệt','hóa tổng hợp','vi khuẩn cộng sinh','sinh vật biển sâu','phim tài liệu khoa học','Bí Ẩn Đại Dương']
hashtags=['#GiunOngKhongLo','#SinhVatBienSau','#BiAnDaiDuong']
meta=dict(id='BD-L013',sequence=17,delivery_batch=4,title=t['title'],duration_seconds=840,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'17-BD-L013-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'17-BD-L013-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['17-BD-L013.vi.srt','17-BD-L013-thumbnail.jpg','17-BD-L013-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5

