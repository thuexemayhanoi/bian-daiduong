from pathlib import Path
import json,shutil,zipfile,re
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text());q=json.loads((o/'12-BD-L008-QA.json').read_text())
sources=[
 {'name':'NOAA Ocean Exploration – Hidden Ocean 2016','url':'https://oceanexplorer.noaa.gov/multimedia/video-playlist-arctic-dumbo/'},
 {'name':'Natural History Museum – Dumbo octopus','url':'https://www.nhm.ac.uk/discover/what-is-a-dumbo-octopus.html'},
 {'name':'University of Bergen – Dumbo (2009)','url':'https://www.uib.no/en/geobio/56663/dumbo'},
 {'name':'Shea, Ziegler, Faber & Shank (2018), Current Biology','url':'https://doi.org/10.1016/j.cub.2018.01.032'},
 {'name':'NOAA – Cephalopods below 1000 meters','url':'https://oceanexplorer.noaa.gov/expedition-feature/19biolum-background-cephalopods/'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Hai chiếc “tai” kỳ lạ của bạch tuộc Dumbo thực ra là đôi vây bơi. Khám phá nhóm bạch tuộc có vây sống ở biển sâu, tám tay nối bằng màng, hình thái, vận động, cách kiếm ăn còn đang được nghiên cứu và bằng chứng về con non thuộc chi Grimpoteuthis. Bộ phim sử dụng CGI minh họa khoa học, không phải tư liệu quay thực tế và không định danh đến loài. Chờ duyệt biên tập trước khi công bố.'
tags=['bạch tuộc Dumbo','Dumbo octopus','Grimpoteuthis','bạch tuộc có vây','Cirrata','sinh vật biển sâu','đại dương','bạch tuộc biển sâu','động vật chân đầu','phim tài liệu khoa học','Bí Ẩn Đại Dương']
hashtags=['#BachTuocDumbo','#SinhVatBienSau','#BiAnDaiDuong']
meta={'id':'BD-L008','sequence':12,'delivery_batch':3,'title':t['title'],'duration_seconds':480,'description':desc,'tags':tags,'hashtags':hashtags,'playlist':'Sinh vật biển sâu','chapters':chapters,'sources':sources,'status':'HOLD — chưa công bố'}
(s/'12-BD-L008-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'12-BD-L008-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['12-BD-L008.vi.srt','12-BD-L008-thumbnail.jpg','12-BD-L008-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
