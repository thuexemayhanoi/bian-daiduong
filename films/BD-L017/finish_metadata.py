from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=[
 {'name':'Macpherson, Jones & Segonzac (2005), Zoosystema 27(4):709–723','url':'https://treatment.plazi.org/GgServer/xhtml/2A58197EFFDDFF93FEA94714FEEBFAE7'},
 {'name':'MNHN, Kiwa hirsuta holotype','url':'https://science.mnhn.fr/institution/mnhn/collection/iu/item/2010-1683?lang=en_US'},
 {'name':'WoRMS, Kiwa hirsuta','url':'https://www.marinespecies.org/aphia.php?id=249751&p=taxdetails'},
 {'name':'Goffredi et al. (2008), Epibiotic bacteria associated with the recently discovered Yeti crab, Kiwa hirsuta','url':'https://authors.library.caltech.edu/records/pscbq-0jh14'},
 {'name':'Thurber, Jones & Schnabel (2011), PLOS ONE 6:e26243','url':'https://doi.org/10.1371/journal.pone.0026243'},
 {'name':'Thatje et al. (2015), PLOS ONE 10:e0127621','url':'https://doi.org/10.1371/journal.pone.0127621'},
 {'name':'Marsh et al. (2015), Journal of Animal Ecology 84:898–913','url':'https://doi.org/10.1111/1365-2656.12337'},
 {'name':'NOAA PMEL NeMO, Hydrothermal vents','url':'https://www.pmel.noaa.gov/eoi/nemo/explorer/concepts/hydrothermal.html'},
 {'name':'NOAA PMEL, Circulation Zones','url':'https://www.pmel.noaa.gov/eoi/chemistry/circulation.html'}
]
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Khám phá cua Yeti, giáp xác có hai càng phủ tơ sống trong môi trường biển sâu. Theo mẫu chuẩn Kiwa hirsuta ở độ sâu 2.228 m, tìm hiểu hình thái, miệng phun thủy nhiệt và hóa tổng hợp. Đối chiếu nghiên cứu vi khuẩn bám ngoài của K. hirsuta, bằng chứng nuôi vi khuẩn ở K. puravida vùng rò methane Costa Rica và sự thích nghi nhiệt, sinh sản của K. tyleri ở East Scotia Ridge. Không gán hành vi của loài này cho loài khác. CGI minh họa, không tư liệu thực địa; HOLD biên tập, chưa công bố.'
tags=['cua Yeti','Kiwa hirsuta','Kiwa puravida','Kiwa tyleri','miệng phun thủy nhiệt','hóa tổng hợp','vi khuẩn','sinh vật biển sâu','Bí Ẩn Đại Dương']
hashtags=['#CuaYeti','#MiengPhunThuyNhiet','#BiAnDaiDuong']
meta=dict(id='BD-L017',sequence=21,delivery_batch=5,title=t['title'],duration_seconds=600,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'21-BD-L017-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'21-BD-L017-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['21-BD-L017.vi.srt','21-BD-L017-thumbnail.jpg','21-BD-L017-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
