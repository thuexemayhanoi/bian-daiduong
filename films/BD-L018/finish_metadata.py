from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=json.loads(r'''[
  {
    "name": "Yao et al. (2010), PNAS 107:987–992",
    "url": "https://doi.org/10.1073/pnas.0912988107"
  },
  {
    "name": "Chen et al. (2015), Frontiers in Zoology 12:13",
    "url": "https://doi.org/10.1186/s12983-015-0105-1"
  },
  {
    "name": "Chen et al. (2015), Journal of Molluscan Studies 81:322–334",
    "url": "https://doi.org/10.1093/mollus/eyv013"
  },
  {
    "name": "Okada et al. (2019), The making of natural iron sulfide nanoparticles in a hot vent snail",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6789796/"
  },
  {
    "name": "Sun et al. (2020), Nature Communications, Scaly-foot Snail genome",
    "url": "https://www.nature.com/articles/s41467-020-15522-3"
  },
  {
    "name": "University Museum, University of Tokyo, specimen B14",
    "url": "https://www.um.u-tokyo.ac.jp/japanese/UMUTopenlab/en/library/b_14.html"
  },
  {
    "name": "Microbial communities of the hydrothermal scaly-foot snails (2021), Frontiers in Marine Science",
    "url": "https://doi.org/10.3389/fmars.2021.764000"
  },
  {
    "name": "Australian Museum, Mandy Reid (25 July 2019)",
    "url": "https://australian.museum/blog/amri-news/first-animal-officially-endangered-by-deep-sea-mining/"
  },
  {
    "name": "IUCN Amazing Species fact sheet (2020), Chrysomallon squamiferum",
    "url": "https://nc.iucnredlist.org/redlist/resources/files/1591026714-Amazing_Species_-_Scaly-foot_Snail__Chrysomallon_squamiferum_.pdf"
  }
]''')
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Khám phá ốc chân vảy Chrysomallon squamiferum ở miệng phun thủy nhiệt Ấn Độ Dương: vỏ ba lớp, vảy chitin, khoáng sulfua sắt từ môi trường, vi khuẩn hóa tổng hợp, hệ tuần hoàn và sự đa dạng màu sắc giữa các quần thể. Nghiên cứu của Yao, Chen, Okada và cộng sự; đánh giá IUCN 2019. CGI và sơ đồ minh họa, không phải footage thực địa. HOLD biên tập, chưa công bố.'
tags=['ốc chân vảy','Chrysomallon squamiferum','scaly-foot snail','giáp sắt','miệng phun thủy nhiệt','hóa tổng hợp','sinh vật biển sâu','Bí Ẩn Đại Dương']
hashtags=['#OcChanVay','#SinhVatBienSau','#BiAnDaiDuong']
meta=dict(id='BD-L018',sequence=22,delivery_batch=5,title=t['title'],duration_seconds=720,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'22-BD-L018-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'22-BD-L018-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['22-BD-L018.vi.srt','22-BD-L018-thumbnail.jpg','22-BD-L018-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5
