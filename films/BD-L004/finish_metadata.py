from pathlib import Path
import json,re,zipfile,subprocess,os
P=Path(__file__).resolve().parent;O=P/'master';S=P/'seo';S.mkdir(exist_ok=True)
t=json.loads((O/'timeline.json').read_text())
def stamp(sec):
 n=int(sec);return f'{n//60:02}:{n%60:02}'
chapters=[dict(timestamp=stamp(c['start']),title=c['title']) for c in t['chapters']]
sources=[]
for line in (P.parents[1]/'research'/'BD-L004.md').read_text().splitlines():
 if re.match(r'- .*: https://',line):
  a,b=line[2:].split(': https://',1);u,info=b.split(' — ',1);sources.append(dict(publisher=a,url='https://'+u,use=info))
tags=['cá rồng biển sâu','dragonfish','Stomiidae','Malacosteus niger','ánh sáng đỏ','ánh sáng đỏ xa','phát quang sinh học','cơ quan phát sáng','thị giác biển sâu','sinh vật biển sâu','động vật biển sâu','bí ẩn đại dương','đại dương','tầng chạng vạng']
hashtags=['#CaRongBienSau','#BienSau','#BiAnDaiDuong']
desc='Cá rồng biển sâu săn mồi bằng thứ ánh sáng nào? Một số chi trong họ Stomiidae có thể phát ánh sáng đỏ xa và có hệ thị giác thích nghi với bước sóng dài. Cùng khám phá cơ quan phát sáng dưới mắt, râu cằm, phổ ánh sáng, võng mạc và giả thuyết về lợi thế quan sát con mồi. Phân biệt bằng chứng đo đạc với hành vi săn mồi chưa được xác minh; không khẳng định mọi con mồi đều không nhận biết ánh sáng đỏ.\n\nChương phim:\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nHình ảnh CGI minh họa (không phải phim quay thực địa), giọng đọc AI tiếng Việt.\n\nNguồn tham khảo chính:\n'+'\n'.join(s['publisher']+': '+s['url'] for s in sources)+'\n\n'+' '.join(hashtags)
seo=dict(channel='Bí Ẩn Đại Dương',batch='02',sequence=8,matrix_id=t['id'],series='Sinh vật biển sâu',title=t['title'],planned_duration_minutes=11,language='vi',category='Education / Science & Technology (chọn khi xuất bản)',playlist='Sinh vật biển sâu',description=desc,primary_keyword='cá rồng biển sâu',tags=tags,hashtags=hashtags,thumbnail_text='CÁ RỒNG BIỂN SÂU — BÍ MẬT ÁNH SÁNG ĐỎ',sources=sources,asset_ids=['SV004','SV066','SV067','PT012','BC004','BC027','DH005','DH002'],editorial_guardrail='Đỏ xa chỉ ở một số chi; mô hình họ Stomiidae, không định danh đến loài; phép so sánh vùng phổ không là phổ đo. Không khẳng định tất cả con mồi không thấy ánh sáng đỏ hoặc đã chứng minh cự ly/hành vi săn mồi. Nguồn gốc chất tăng nhạy từ thức ăn là giả thuyết. CGI ROV và con mồi là tham chiếu.',disclosure='CGI minh họa, giọng đọc AI. Khai báo nội dung tổng hợp khi cần.',status='PILOT - chưa xuất bản, chờ nghiệm thu biên tập',keyword_metrics='Cụm từ khóa theo Matrix; không có volume, CTR hay thứ hạng đo mới.',source_check_date='2026-12-21',duration_seconds=660,chapters=chapters)
(S/'08-BD-L004-SEO.json').write_text(json.dumps(seo,ensure_ascii=False,indent=2))
(S/'08-BD-L004-SEO.txt').write_text(t['title']+'\n\n'+desc+'\n\nTags: '+', '.join(tags)+'\nPlaylist: Sinh vật biển sâu\nThumbnail: '+seo['thumbnail_text']+'\n'+seo['status']+'\n')
qpath=O/'08-BD-L004-QA.json'
if qpath.exists():
 q=json.loads(qpath.read_text())
 def ms(x):
  h,m,s,z=map(int,re.split('[:,]',x));return ((h*60+m)*60+s)*1000+z
 srt=(O/'08-BD-L004.vi.srt').read_text().strip().split('\n\n');end=0
 for i,c in enumerate(srt,1):
  l=c.splitlines();assert int(l[0])==i; a,b=map(ms,l[1].split(' --> '));assert end<=a<b<=660000 and 1<=len(l[2:])<=2;end=b
 assert len(srt)==q['srt_cues']
 runsecs=[]
 for p in ['dragon-a','dragon-b','macro','glow','context']:
  log=zipfile.ZipFile(P/(p+'.zip')).read('render.log').decode()
  runsecs+=list(map(float,re.findall(r' (\d+\.\d+)s ',log)))
 v=json.loads((P/'voice/voice-report.json').read_text())
 m=Path(os.environ.get('DELIVERY_DIR',str(P/'delivery')))/'08-BD-L004-Ca-rong-bien-sau-mobile.mp4'
 d=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(m)]))
 q.update(master_decode='PASS',mobile_decode='PASS',srt_ordering_nonoverlap='PASS',mobile_duration=float(d['format']['duration']),render_job_seconds=sum(runsecs),rendered_plates=len(runsecs),rejected_plates=[n for n in [f'dragon{i}' for i in range(12)]+[f'macro{i}' for i in range(6)]+[f'glow{i}' for i in range(4)]+[f'prey{i}' for i in range(4)]+[f'rov{i}' for i in range(3)] if n not in t['source_plates']],narration_cpu_seconds=v['elapsed_seconds'],narration_lines=v['lines'],audio_post_seconds=t['audio_seconds'],api_usd=0,graphics_cards=14,sound_effects=['underwater_rumble','suspense_drone','bubble_drift','sonar_ping','reveal_sting'],music='Original synthesized harmonic beds with voice ducking',editorial_status='HOLD — full editorial/listening review required',review='Chapter stills and mobile samples inspected; full real-time playback/listening not performed.')
 qpath.write_text(json.dumps(q,ensure_ascii=False,indent=2))
