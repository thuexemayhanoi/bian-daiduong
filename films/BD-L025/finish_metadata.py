from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Bartlett, Martill & Smith, Journal of Vertebrate Paleontology (2026) · tỷ lệ và chiều dài','url':'https://doi.org/10.1080/02724634.2026.2691149'},
 {'name':'University of Portsmouth (2026) · abstract peer-reviewed','url':'https://researchportal.port.ac.uk/en/publications/re-evaluating-body-size-in-the-middle-jurassic-pliosaur-iliopleur/'},
 {'name':'Noè, Liston & Evans, Geological Magazine (2003) · xương sau sọ','url':'https://doi.org/10.1017/S0016756803007829'},
 {'name':'Vincent et al., Palaeontologia Electronica (2024) · mẫu Pháp','url':'https://doi.org/10.26879/1280'},
 {'name':'Muscutt et al. (2017) · thí nghiệm chân chèo','url':'https://pmc.ncbi.nlm.nih.gov/articles/PMC5577481/'},
 {'name':'University of Portsmouth (2026) · bối cảnh hình tượng truyền hình','url':'https://www.port.ac.uk/news-events-and-blogs/news/jurassic-sea-monster-was-smaller-than-once-thought-but-no-less-formidable'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Liopleurodon ferox là bò sát biển giữa kỷ Jura. Liệu kích thước 25 m từng được mô tả trên màn ảnh có phù hợp hóa thạch? Phim đối chiếu các mẫu Oxford Clay, mẫu Pháp, nghiên cứu tỷ lệ năm 2026 trên 37 mẫu (2,46–8,09 m là khoảng ước tính của tập mẫu) và mô hình thủy động học bốn chân chèo. Mốc CGI 6 m chỉ minh họa; màu da, mô mềm và động tác là giả định. Không phải footage thật. HOLD biên tập, chưa công bố.'
tags=['Liopleurodon','Liopleurodon ferox','pliosaur','bò sát biển tiền sử','biển Jura','Oxford Clay','hóa thạch','Bí Ẩn Đại Dương']
hashtags=['#Liopleurodon','#BienJura','#QuaiVatBien','#BiAnDaiDuong']
meta=dict(id='BD-L025',sequence=28,delivery_batch=6,title=t['title'],duration_seconds=600,description=desc,tags=tags,hashtags=hashtags,playlist='Quái vật biển',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'28-BD-L025-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'28-BD-L025-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['28-BD-L025.vi.srt','28-BD-L025-thumbnail.jpg','28-BD-L025-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
