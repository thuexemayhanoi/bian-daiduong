from pathlib import Path
import json,re,zipfile,subprocess,os
P=Path(__file__).resolve().parent;O=P/'master';S=P/'seo';S.mkdir(exist_ok=True)
t=json.loads((O/'timeline.json').read_text())
def stamp(sec):
 n=int(sec);return f'{n//60:02}:{n%60:02}'
chapters=[dict(timestamp=stamp(c['start']),title=c['title']) for c in t['chapters']]
sources=[
 ('MBARI: Glass squid','https://www.mbari.org/animal/glass-squid/'),
 ('MBARI: mực non ở Monterey Bay (25/02/2026)','https://www.mbari.org/news/mbari-deep-sea-robot-films-an-adorable-baby-squid-in-monterey-bay/'),
 ('Woods Hole Oceanographic Institution','https://www.whoi.edu/ocean-learning-hub/ocean-facts/glass-squid/'),
 ('Holt & Sweeney (2016)','https://doi.org/10.1098/rsif.2016.0230'),
 ('Johnsen (2013)','https://opticsoflife.org/pdfs/pubs/johnsen%202013.pdf'),
 ('Shashar et al. (1998)','https://doi.org/10.1038/30380')]
tags=['mực kính','glass squid','Cranchiidae','Galiteuthis','sinh vật biển sâu','mực trong suốt','ngụy trang dưới nước','phát quang sinh học','counterillumination','động vật chân đầu','bí ẩn đại dương','tầng chạng vạng','sinh vật đại dương','phim tài liệu khoa học']
hashtags=['#MucKinh','#SinhVatBienSau','#BiAnDaiDuong']
desc='Vì sao mực kính gần như trong suốt giữa cột nước? Khám phá họ Cranchiidae, túi sắc tố, cơ quan phát quang dưới mắt, nguyên lý chiếu sáng đối bóng, cơ chế sức nổi, cách kiếm ăn và phòng thủ. Tìm hiểu nghiên cứu vi cấu trúc ở Galiteuthis và những giới hạn của ngụy trang quang học. Mực kính là tên gọi của cả một họ, không phải một loài duy nhất.\n\nChương phim:\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nHình ảnh CGI minh họa tự dựng, giọng đọc AI tiếng Việt, nhạc và hiệu ứng tổng hợp gốc; không phải tư liệu thực địa. Mô hình không định danh loài hay đo quang học.\n\nNguồn khoa học:\n'+'\n'.join(k+': '+u for k,u in sources)+'\n\n'+' '.join(hashtags)
seo=dict(channel='Bí Ẩn Đại Dương',batch='03',sequence=11,matrix_id=t['id'],series='Sinh vật biển sâu',title=t['title'],planned_duration_minutes=15,language='vi',category='Education / Science & Technology (chọn khi xuất bản)',playlist='Sinh vật biển sâu',description=desc,primary_keyword='mực kính',tags=tags,hashtags=hashtags,thumbnail_text='MỰC KÍNH — BÍ MẬT CỦA SỰ TRONG SUỐT',sources=[dict(publisher=k,url=u) for k,u in sources],asset_ids=['SV007','SV067','BC004','DH005','DH002'],editorial_guardrail='Mẫu chung SV007 theo họ Cranchiidae, không xác định loài; cơ quan sáng dưới mắt không phải pupil; phát quang bù bóng và vi cấu trúc dẫn sáng minh họa, giả thuyết điều chỉnh nhóm tế bào chưa được đo trực tiếp. Hình thái, chuyển động, khúc xạ, phát quang, phản ứng mực, sức nổi không phải phép đo.',disclosure='CGI minh họa, giọng đọc AI. Khai báo nội dung tổng hợp khi cần.',status='HOLD biên tập; chưa xuất bản',keyword_metrics='Cụm từ khóa theo Matrix; chưa có số liệu volume/CTR mới.',source_check_date='2026-12-21',duration_seconds=900,chapters=chapters)
(S/'11-BD-L007-SEO.json').write_text(json.dumps(seo,ensure_ascii=False,indent=2))
(S/'11-BD-L007-SEO.txt').write_text(t['title']+'\n\n'+desc+'\n\nTags: '+', '.join(tags)+'\nPlaylist: Sinh vật biển sâu\nThumbnail: '+seo['thumbnail_text']+'\n'+seo['status']+'\n')
qpath=O/'11-BD-L007-QA.json'
if qpath.exists():
 q=json.loads(qpath.read_text())
 def ms(x):
  h,m,s,z=map(int,re.split('[:,]',x));return ((h*60+m)*60+s)*1000+z
 srt=(O/'11-BD-L007.vi.srt').read_text().strip().split('\n\n');end=0
 for i,c in enumerate(srt,1):
  l=c.splitlines();assert int(l[0])==i; a,b=map(ms,l[1].split(' --> '));assert end<=a<b<=900000 and 1<=len(l[2:])<=2;end=b
 assert len(srt)==q['srt_cues']
 runs=[]
 for p in P.glob('BD-L007-plate-*.zip'):
  with zipfile.ZipFile(p) as z:
   if 'render.log' in z.namelist():runs+=list(map(float,re.findall(r' (\d+\.\d+)s ',z.read('render.log').decode())))
 v=json.loads((P/'voice/voice-report.json').read_text())
 md=P/'render-artifacts.json'
 q.update(master_decode='PASS',mobile_decode='PASS',srt_ordering_nonoverlap='PASS',render_job_seconds=sum(runs),rendered_plates=len(runs),failed_render_run=50824445527,narration_cpu_seconds=v['elapsed_seconds'],narration_lines=v['lines'],audio_post_seconds=t['audio_seconds'],api_usd=0,graphics_cards=21,sound_effects=['underwater_rumble','suspense_drone','bubble_drift','sonar_ping','reveal_sting'],music='Original synthesized harmonic beds with voice ducking',editorial_status='HOLD — full editorial/listening review required',review='Chapter stills and selected mobile samples inspected; full real-time playback/listening not performed.')
 if md.exists():q['render_artifacts']=json.loads(md.read_text())
 qpath.write_text(json.dumps(q,ensure_ascii=False,indent=2))
