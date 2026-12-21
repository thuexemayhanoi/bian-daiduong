from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Briones-Fourzán & Lozano-Alvarez (1991), Journal of Crustacean Biology 11(3):375–385','url':'https://doi.org/10.2307/1548464'},
 {'name':'NOAA Ocean Exploration, What is an isopod? (updated 2023)','url':'https://oceanexplorer.noaa.gov/ocean-fact/isopod/'},
 {'name':'Ng, Sidabalok & Nguyen (2025), ZooKeys 1223:289–310','url':'https://doi.org/10.3897/zookeys.1223.139335'},
 {'name':'Aquarium of the Pacific, Giant Isopod (2020)','url':'https://www.aquariumofpacific.org/onlinelearningcenter/species/giant_isopod/P2'},
 {'name':'Smithsonian Ocean, Meet the Giant Isopods','url':'https://ocean.si.edu/ocean-life/invertebrates/meet-giant-isopods'}]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Khám phá bọ chân đều khổng lồ Bathynomus giganteus: bảy đôi chân, lớp giáp phân đốt, râu cảm nhận, nguồn thức ăn từ xác động vật và vai trò tái chế vật chất dưới đáy biển. Phân biệt các loài trong chi Bathynomus, quan sát và giả thuyết khổng lồ hóa. CGI minh họa, không phải tư liệu thực địa; HOLD biên tập, chưa công bố.'
tags=['bọ chân đều khổng lồ','Bathynomus giganteus','giant isopod','giáp xác biển sâu','sinh vật ăn xác','sinh vật biển sâu','phim tài liệu khoa học','Bí Ẩn Đại Dương']
hashtags=['#BoChanDeuKhongLo','#SinhVatBienSau','#BiAnDaiDuong']
meta=dict(id='BD-L014',sequence=18,delivery_batch=4,title=t['title'],duration_seconds=540,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'18-BD-L014-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'18-BD-L014-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['18-BD-L014.vi.srt','18-BD-L014-thumbnail.jpg','18-BD-L014-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
