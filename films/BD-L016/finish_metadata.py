from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Herring & Widder (2004 online), Marine Biology 146:39–51','url':'https://doi.org/10.1007/s00227-004-1430-7'},
 {'name':'Naturalis, Zooplankton and Micronekton of the North Sea 2.0, Atolla wyvillei','url':'https://ns-zooplankton.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=131575'},
 {'name':'Naturalis, Zooplankton of the South Atlantic Ocean, Atolla wyvillei','url':'https://sat-zooplankton.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=25663'},
 {'name':'MBARI, Deep-sea crown jelly','url':'https://www.mbari.org/animal/deep-sea-crown-jelly/'},
 {'name':'Matsumoto et al. (2022), Animals 12(6):742','url':'https://doi.org/10.3390/ani12060742'},
 {'name':'MBARI, Scientists discover a new species of deep-sea crown jelly (19/04/2022)','url':'https://www.mbari.org/news/scientists-discover-a-new-species-of-deep-sea-crown-jelly-in-monterey-bay/'},
 {'name':'Widder (2007), Sly Eye for the Shy Guy: Peering into the Depths with New Sensors, Oceanography 20(4)','url':'https://tos.org/oceanography/assets/docs/20-4_widder.pdf'},
 {'name':'NOAA National Ocean Service, How far does light travel in the ocean?','url':'https://oceanservice.noaa.gov/facts/light_travel.html'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Khám phá sứa Atolla wyvillei, chiếc chuông đỏ dẹt có rãnh vòng, xúc tu kéo dài và chớp phát quang xanh lan ngoài rãnh. Tìm hiểu mô tả 22 xúc tu, 44 thùy, vùng trung tâm không phát sáng, những phản ứng phát quang đã ghi nhận, và giả thuyết chuông báo động thu hút kẻ săn mồi thứ cấp. Đối chiếu nghiên cứu của Herring & Widder, Naturalis, MBARI và mồi đèn Eye-in-the-Sea. CGI minh họa, không phải tư liệu thực địa; chưa khẳng định giả thuyết được chứng minh. HOLD biên tập, chưa công bố.'
tags=['sứa Atolla','Atolla wyvillei','sứa vương miện','sứa biển sâu','phát quang sinh học','chuông báo động','sinh vật biển sâu','phim tài liệu khoa học','Bí Ẩn Đại Dương']
hashtags=['#SuaAtolla','#PhatQuangSinhHoc','#BiAnDaiDuong']
meta=dict(id='BD-L016',sequence=20,delivery_batch=4,title=t['title'],duration_seconds=480,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'20-BD-L016-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'20-BD-L016-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['20-BD-L016.vi.srt','20-BD-L016-thumbnail.jpg','20-BD-L016-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
