from pathlib import Path
import json,shutil
p=Path(__file__).resolve().parent;o=p/'master';s=p/'seo';s.mkdir(exist_ok=True)
t=json.loads((o/'timeline.json').read_text())
sources=json.loads(r'''[
  {
    "name": "Martin, Carr & Sparks (2024), PLOS ONE",
    "url": "https://doi.org/10.1371/journal.pone.0310976"
  },
  {
    "name": "NOAA identification guide — Myctophidae",
    "url": "https://repository.library.noaa.gov/view/noaa/8475/noaa_8475_DS1.pdf#page=16"
  },
  {
    "name": "Fishes of Australia — Myctophidae",
    "url": "https://fishesofaustralia.net.au/Home/family/332"
  },
  {
    "name": "de Busserolles & Marshall (2017), Phil. Trans. R. Soc. B",
    "url": "https://doi.org/10.1098/rstb.2016.0070"
  },
  {
    "name": "Mullan et al. (2023), Biological Bulletin",
    "url": "https://doi.org/10.1086/724803"
  },
  {
    "name": "Kwong et al. (2020), Frontiers in Marine Science",
    "url": "https://doi.org/10.3389/fmars.2019.00825"
  },
  {
    "name": "Yang et al. (2026), Proc. R. Soc. B",
    "url": "https://doi.org/10.1098/rspb.2025.2264"
  },
  {
    "name": "NOAA — What is the deep scattering layer?",
    "url": "https://oceanexplorer.noaa.gov/ocean-fact/dsl/"
  },
  {
    "name": "NOAA — Observing Life in the Deep Scattering Layers",
    "url": "https://oceanexplorer.noaa.gov/expedition-feature/technology-development-partnerships-21scattering-layer-features-scattering-layer/"
  },
  {
    "name": "MBARI — Running the gauntlet",
    "url": "https://www.mbari.org/news/running-the-gauntlet-deep-sea-animals-face-multiple-dangers-in-their-daily-migration/"
  },
  {
    "name": "WHOI — Biological Carbon Pump",
    "url": "https://www.whoi.edu/ocean-learning-hub/ocean-topics/how-the-ocean-works/cycles/biological-carbon-pump/"
  },
  {
    "name": "WHOI — Food Webs of the Ocean Twilight Zone",
    "url": "https://twilightzone.whoi.edu/explore-the-otz/food-webs/"
  },
  {
    "name": "Frontiers in Marine Science (2020), Distribution of Myctophidae",
    "url": "https://doi.org/10.3389/fmars.2020.00015"
  }
]''')
chapters=[{'timestamp':f"{int(x['start'])//60:02d}:{int(x['start'])%60:02d}",'title':x['title']} for x in t['chapters']]
desc='Khám phá cá đèn lồng (Myctophidae), một họ cá nhỏ có mắt lớn, vây mỡ và cơ quan phát sáng. Tại sao nhiều loài bơi lên vùng nước nông hơn khi hoàng hôn và quay xuống khi bình minh? Tìm hiểu phát sáng đối nền, tầng tán xạ sâu, lưới thức ăn, di cư không đồng nhất và vai trò vận chuyển carbon. Nguồn khoa học gồm Martin và cộng sự (2024), Kwong (2020), Yang (2026), NOAA, MBARI, WHOI. CGI và sơ đồ minh họa ở cấp họ, không phải footage thực địa. HOLD biên tập; chưa công bố.'
tags=['cá đèn lồng','Myctophidae','lanternfish','di cư thẳng đứng','tầng chạng vạng','phát sáng sinh học','tầng tán xạ sâu','carbon đại dương','sinh vật biển sâu','Bí Ẩn Đại Dương']
hashtags=['#CaDenLong','#SinhVatBienSau','#BiAnDaiDuong']
meta=dict(id='BD-L019',sequence=23,delivery_batch=5,title=t['title'],duration_seconds=780,description=desc,tags=tags,hashtags=hashtags,playlist='Sinh vật biển sâu',chapters=chapters,sources=sources,status='HOLD — chưa công bố')
(s/'23-BD-L019-SEO.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
(s/'23-BD-L019-SEO.txt').write_text(meta['title']+'\n\n'+desc+'\n\nCHƯƠNG\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nPLAYLIST: '+meta['playlist']+'\n\nTỪ KHÓA: '+', '.join(tags)+'\n'+' '.join(hashtags)+'\n\nNGUỒN\n'+'\n'.join(x['name']+' — '+x['url'] for x in sources)+'\n\nHOLD biên tập; chưa công bố.\n')
for name in ['23-BD-L019.vi.srt','23-BD-L019-thumbnail.jpg','23-BD-L019-QA.json']:shutil.copy2(o/name,s/name)
assert len(list(s.iterdir()))==5

