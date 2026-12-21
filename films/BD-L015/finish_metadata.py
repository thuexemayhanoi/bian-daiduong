from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Herring & Widder (2004 online), Marine Biology 146:39–51','url':'https://doi.org/10.1007/s00227-004-1430-7'},
 {'name':'Shimomura & Flood (1998), Biological Bulletin 194:244–252','url':'https://doi.org/10.2307/1543094'},
 {'name':'Shimomura et al. (2001), Biological Bulletin 201:339–347','url':'https://doi.org/10.2307/1543612'},
 {'name':'Sørnes et al. (2008), Marine Biology 153:653–659','url':'https://doi.org/10.1007/s00227-007-0839-1'},
 {'name':'Bozman et al. (2017), Journal of Plankton Research 39:280–289','url':'https://doi.org/10.1093/plankt/fbw097'},
 {'name':'Jarms et al. (1999), Sarsia 84:55–65','url':'https://doi.org/10.1080/00364827.1999.10420451'},
 {'name':'NOAA Ocean Exploration, Twirling Jelly (2019-06-25)','url':'https://prod-01-alb-www-oe.woc.noaa.gov/expedition-feature/okeanos-ex1903-dailyupdates-june25-media-jelly-log/'},
 {'name':'Naturalis, Zooplankton of the South Atlantic Ocean','url':'https://sat-zooplankton.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=25672'},
 {'name':'Monterey Bay Aquarium, Helmet jelly','url':'https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/helmet-jelly'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Khám phá sứa mũ sắt Periphylla periphylla: chiếc chuông có rãnh vương miện, 12 xúc tu, 16 thùy, phát quang xanh, phản ứng hóa học, sóng ánh sáng và hạt sáng ở mép chuông. Theo dõi tư thế bơi, con mồi, di cư ngày đêm và vòng đời trong cột nước. Phân biệt dữ kiện quan sát với giả thuyết phòng vệ. CGI minh họa, không phải tư liệu thực địa; HOLD biên tập, chưa công bố.'
tags=['sứa vương miện','sứa mũ sắt','Periphylla periphylla','helmet jelly','phát quang sinh học','sứa biển sâu','sinh vật biển sâu','phim tài liệu khoa học','Bí Ẩn Đại Dương']
hashtags=['#SuaVuongMien','#PhatQuangSinhHoc','#BiAnDaiDuong']
meta=dict(id='BD-L015',sequence=19,delivery_batch=4,title=t['title'],duration_seconds=900,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'19-BD-L015-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'19-BD-L015-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['19-BD-L015.vi.srt','19-BD-L015-thumbnail.jpg','19-BD-L015-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
