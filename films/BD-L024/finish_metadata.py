from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[{'name':'Engelman, Diversity (2023) · body length','url':'https://doi.org/10.3390/d15030318'},{'name':'Engelman, PeerJ (2023) · mouth dimensions','url':'https://pubmed.ncbi.nlm.nih.gov/37065696/'},{'name':'Engelman, Palaeontologia Electronica (2024) · reconstruction','url':'https://palaeo-electronica.org/content/2024/5307-dunkleosteus-reconstruction'},{'name':'Anderson & Westneat, Biology Letters (2007) · feeding mechanics','url':'https://pubmed.ncbi.nlm.nih.gov/17443970/'},{'name':'Anderson & Westneat, Paleobiology (2009) · feeding kinematics','url':'https://doi.org/10.1666/08011.1'},{'name':'Ohio DNR, Peter (2025) · Ohio fossil fish','url':'https://dam.assets.ohio.gov/image/upload/ohiodnr.gov/documents/geology/GF35_Dunkleosteus_Peter_2025.pdf'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Dunkleosteus terrelli, cá bọc giáp cổ cuối Devon, có bản xương hàm thay răng rời. Từ hóa thạch Ohio, phim khám phá cơ chế hàm, các giả thuyết bơi và ước tính chiều dài mới năm 2023. Mô hình 3,5 m chỉ là mốc minh họa; thân sau, màu sắc và chuyển động là giả định. CGI có nhãn, không phải footage thật. HOLD biên tập, chưa công bố.'
tags=['Dunkleosteus','Dunkleosteus terrelli','cá bọc giáp','cá thời Devon','Arthrodira','hóa thạch Ohio','quái vật biển tiền sử','Bí Ẩn Đại Dương']
hashtags=['#Dunkleosteus','#CaBocGiap','#BienTienSu','#BiAnDaiDuong']
meta=dict(id='BD-L024',sequence=27,delivery_batch=6,title=t['title'],duration_seconds=480,description=desc,tags=tags,hashtags=hashtags,playlist='Quái vật biển',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'27-BD-L024-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'27-BD-L024-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['27-BD-L024.vi.srt','27-BD-L024-thumbnail.jpg','27-BD-L024-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
