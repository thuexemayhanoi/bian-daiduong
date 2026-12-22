from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Sachs (2005) · Paludicola','url':'https://rivp-paludicola.org/wp-content/uploads/2025/09/5-3-sachs-2005.pdf'},
 {'name':'Sachs, Kear & Everhart (2013) · PLoS ONE','url':'https://doi.org/10.1371/journal.pone.0070877'},
 {'name':'Zammit, Daniels & Kear (2008)','url':'https://doi.org/10.1016/j.cbpa.2007.09.004'},
 {'name':'Gutarra và cs. (2022) · Communications Biology','url':'https://doi.org/10.1038/s42003-022-03322-y'},
 {'name':'Muscutt và cs. (2017)','url':'https://doi.org/10.1098/rspb.2017.0951'},
 {'name':'Pourfarzan và cs. (2022)','url':'https://doi.org/10.1088/1748-3190/ac7fd2'},
 {'name':'McHenry, Cook & Wroe (2005)','url':'https://doi.org/10.1126/science.1117241'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Elasmosaurus: một bò sát biển có cổ rất dài. Tìm hiểu mẫu ANSP 10081 từ Kansas, lịch sử đọc ngược bộ xương, 72 đốt cổ được bảo tồn, giới hạn uốn cổ, sức cản và bốn chân chèo. Phân biệt hóa thạch, mô hình khoa học và giả thuyết kiếm ăn. CGI SV042 danh định 10 m, không phải đo mẫu thật hay cảnh quay thật. HOLD biên tập, chưa công bố.'
tags=['Elasmosaurus','bò sát biển tiền sử','plesiosaur','cổ dài','Phấn Trắng','hóa thạch Kansas','Bí Ẩn Đại Dương']
hashtags=['#Elasmosaurus','#Plesiosaur','#BienTienSu','#BiAnDaiDuong']
meta=dict(id='BD-L027',sequence=30,delivery_batch=6,title=t['title'],duration_seconds=780,description=desc,tags=tags,hashtags=hashtags,playlist='Quái vật biển',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'30-BD-L027-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'30-BD-L027-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['30-BD-L027.vi.srt','30-BD-L027-thumbnail.jpg','30-BD-L027-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
