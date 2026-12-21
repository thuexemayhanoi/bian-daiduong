from pathlib import Path
import json,re,zipfile,subprocess,os
P=Path(__file__).resolve().parent;O=P/'master';S=P/'seo';S.mkdir(exist_ok=True)
t=json.loads((O/'timeline.json').read_text())
def stamp(sec):
 n=int(sec);return f'{n//60:02}:{n%60:02}'
chapters=[dict(timestamp=stamp(c['start']),title=c['title']) for c in t['chapters']]
sources=[
 ('MBARI: Vampire squid','https://www.mbari.org/animal/vampire-squid/'),
 ('Monterey Bay Aquarium','https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/vampire-squid'),
 ('Hoving & Robison (2012)','https://pubmed.ncbi.nlm.nih.gov/23015627/'),
 ('MBARI nghiên cứu thức ăn (2012)','https://www.mbari.org/news/mbari-researchers-discover-what-vampire-squids-eat-its-not-what-you-think/'),
 ('Seibel et al. (1997)','https://pubmed.ncbi.nlm.nih.gov/28581868/'),
 ('Seibel et al. (1999)','https://pure.lib.usf.edu/en/publications/vampire-blood-respiratory-physiology-of-the-vampire-squid-cephalo/'),
 ('Robison et al. (2003)','https://doi.org/10.2307/1543231')]
tags=['mực ma cà rồng','vampire squid','Vampyroteuthis infernalis','sinh vật biển sâu','vùng ít oxy','vùng ôxy cực tiểu','tuyết biển','phát quang sinh học','động vật chân đầu','bí ẩn đại dương','đại dương','sinh vật đại dương','tầng chạng vạng','phim tài liệu khoa học']
hashtags=['#MucMaCaRong','#SinhVatBienSau','#BiAnDaiDuong']
desc='Mực ma cà rồng sống thế nào ở vùng nước nghèo oxy? Khám phá Vampyroteuthis infernalis, tám tay có màng, hai sợi thu thức ăn, cách thu gom tuyết biển, trao đổi chất thấp và phòng thủ bằng ánh sáng sinh học. Phân biệt ánh phản xạ ở mắt với cơ quan phát quang ở đầu tay; vùng ít oxy không phải vùng không có oxy.\n\nChương phim:\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nHình ảnh CGI minh họa tự dựng, giọng đọc AI tiếng Việt; không phải tư liệu quay thực địa.\n\nNguồn khoa học:\n'+'\n'.join(k+': '+u for k,u in sources)+'\n\n'+' '.join(hashtags)
seo=dict(channel='Bí Ẩn Đại Dương',batch='02',sequence=10,matrix_id=t['id'],series='Sinh vật biển sâu',title=t['title'],planned_duration_minutes=9,language='vi',category='Education / Science & Technology (chọn khi xuất bản)',playlist='Sinh vật biển sâu',description=desc,primary_keyword='mực ma cà rồng',tags=tags,hashtags=hashtags,thumbnail_text='MỰC MA CÀ RỒNG — SỐNG GIỮA VÙNG ÍT OXY',sources=[dict(publisher=k,url=u) for k,u in sources],asset_ids=['SV006','SV067','PT012','BC004','BC027','DH005','DH002'],editorial_guardrail='Mô hình SV006 cách điệu, mắt phản chiếu đèn, 8 tay và 2 sợi thu thức ăn; áo choàng và ánh sáng phòng thủ minh họa, không đo động học hoặc phổ. OMZ không phải vùng không ôxy; không phóng đại hành vi.',disclosure='CGI minh họa, giọng đọc AI. Khai báo nội dung tổng hợp khi cần.',status='PILOT - chưa xuất bản, chờ nghiệm thu biên tập',keyword_metrics='Cụm từ khóa theo Matrix; chưa có số liệu volume/CTR mới.',source_check_date='2026-12-21',duration_seconds=540,chapters=chapters)
(S/'10-BD-L006-SEO.json').write_text(json.dumps(seo,ensure_ascii=False,indent=2))
(S/'10-BD-L006-SEO.txt').write_text(t['title']+'\n\n'+desc+'\n\nTags: '+', '.join(tags)+'\nPlaylist: Sinh vật biển sâu\nThumbnail: '+seo['thumbnail_text']+'\n'+seo['status']+'\n')
qpath=O/'10-BD-L006-QA.json'
if qpath.exists():
 q=json.loads(qpath.read_text())
 def ms(x):
  h,m,s,z=map(int,re.split('[:,]',x));return ((h*60+m)*60+s)*1000+z
 srt=(O/'10-BD-L006.vi.srt').read_text().strip().split('\n\n');end=0
 for i,c in enumerate(srt,1):
  l=c.splitlines();assert int(l[0])==i; a,b=map(ms,l[1].split(' --> '));assert end<=a<b<=540000 and 1<=len(l[2:])<=2;end=b
 assert len(srt)==q['srt_cues']
 runs=[]
 for p in P.glob('*.zip'):
  if p.stem=='voice':continue
  with zipfile.ZipFile(p) as z:
   if 'render.log' in z.namelist():runs+=list(map(float,re.findall(r' (\d+\.\d+)s ',z.read('render.log').decode())))
 v=json.loads((P/'voice/voice-report.json').read_text())
 q.update(master_decode='PASS',mobile_decode='PASS',srt_ordering_nonoverlap='PASS',render_job_seconds=sum(runs),rendered_plates=len(runs),refined_render_run=50819183150,narration_cpu_seconds=v['elapsed_seconds'],narration_lines=v['lines'],audio_post_seconds=t['audio_seconds'],api_usd=0,graphics_cards=15,sound_effects=['underwater_rumble','suspense_drone','bubble_drift','sonar_ping','reveal_sting'],music='Original synthesized harmonic beds with voice ducking',editorial_status='HOLD — full editorial/listening review required',review='Chapter stills and mobile samples inspected; full real-time playback/listening not performed.')
 qpath.write_text(json.dumps(q,ensure_ascii=False,indent=2))
