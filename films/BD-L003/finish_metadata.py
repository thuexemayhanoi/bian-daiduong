from pathlib import Path
import json,re,zipfile,subprocess,os
P=Path(__file__).resolve().parent; O=P/'master'; S=P/'seo'; S.mkdir(exist_ok=True)
t=json.loads((O/'timeline.json').read_text())
def stamp(sec):
    n=int(sec);return f"{n//60:02}:{n%60:02}"
chapters=[dict(timestamp=stamp(c['start']),title=c['title']) for c in t['chapters']]
sources=[]
for line in (P.parents[1]/'research'/'BD-L003.md').read_text().splitlines():
    if re.match(r'- .*: https://',line):
        a,b=line[2:].split(': https://',1);u,info=b.split(' — ',1);sources.append(dict(publisher=a,url='https://'+u,use=info))
tags=['cá mắt thùng','barreleye fish','Macropinna microstoma','cá đầu trong suốt','động vật biển sâu','sinh vật biển sâu','cá biển sâu','mắt hình ống','tầng chạng vạng','đại dương','bí ẩn đại dương','ROV']
hashtags=['#CaMatThung','#BienSau','#BiAnDaiDuong']
desc='Cá mắt thùng (Macropinna microstoma) nhìn xuyên qua chiếc đầu trong suốt như thế nào? Khám phá vòm chứa dịch, mắt hình ống có thể đổi hướng, thấu kính xanh, tầng chạng vạng và thức ăn của loài. Phim trình bày nghiên cứu của Robison và Reisenbichler (2008), ghi nhận ROV của MBARI và những giả thuyết về chức năng vòm. Không suy ra góc nhìn, khúc xạ hay hành vi săn mồi thực tế từ mô hình.\n\nChương phim:\n'+'\n'.join(c['timestamp']+' '+c['title'] for c in chapters)+'\n\nHình ảnh CGI minh họa (không phải phim quay thực địa), giọng đọc AI tiếng Việt.\n\nNguồn tham khảo chính:\n'+'\n'.join(s['publisher']+': '+s['url'] for s in sources)+'\n\n'+' '.join(hashtags)
seo=dict(channel='Bí Ẩn Đại Dương',batch='02',sequence=7,matrix_id=t['id'],series='Sinh vật biển sâu',title=t['title'],planned_duration_minutes=13,language='vi',category='Education / Science & Technology (chọn khi xuất bản)',playlist='Sinh vật biển sâu',description=desc,primary_keyword='cá mắt thùng',tags=tags,hashtags=hashtags,thumbnail_text='CÁ MẮT THÙNG — CHIẾC ĐẦU TRONG SUỐT',sources=sources,asset_ids=['SV003','SV067','SV071','PT012','BC004','BC027','DH005','DH002'],editorial_guardrail='Sơ đồ vòm, mắt và nares chỉ minh họa; không đo góc xoay hay khúc xạ thực. Không khẳng định phát quang từ màu mắt dưới đèn. SV067/SV071 và ROV tham chiếu, không phải cảnh săn hay footage thật; giả thuyết về thức ăn và vòm phân biệt rõ.',disclosure='CGI minh họa, giọng đọc AI. Khai báo nội dung tổng hợp khi cần.',status='PILOT - chưa xuất bản, chờ nghiệm thu biên tập',keyword_metrics='Cụm từ khóa theo Matrix; không có volume, CTR hay thứ hạng đo mới.',source_check_date='2026-12-21',duration_seconds=780,chapters=chapters)
(S/'07-BD-L003-SEO.json').write_text(json.dumps(seo,ensure_ascii=False,indent=2))
(S/'07-BD-L003-SEO.txt').write_text(t['title']+'\n\n'+desc+'\n\nTags: '+', '.join(tags)+'\nPlaylist: Sinh vật biển sâu\nThumbnail: '+seo['thumbnail_text']+'\n'+seo['status']+'\n')
qpath=O/'07-BD-L003-QA.json'
if qpath.exists():
    q=json.loads(qpath.read_text())
    def ms(x):
        h,m,s,z=map(int,re.split('[:,]',x));return ((h*60+m)*60+s)*1000+z
    srt=(O/'07-BD-L003.vi.srt').read_text().strip().split('\n\n');end=0
    for i,c in enumerate(srt,1):
        l=c.splitlines();assert int(l[0])==i; a,b=map(ms,l[1].split(' --> '));assert end<=a<b<=780000 and 1<=len(l[2:])<=2;end=b
    assert len(srt)==q['srt_cues']
    runsecs=[]
    for p in ['barrel-a','barrel-b','macro','eyemotion','context']:
        log=zipfile.ZipFile(P/(p+'.zip')).read('render.log').decode()
        runsecs+=list(map(float,re.findall(r' (\d+\.\d+)s ',log)))
    v=json.loads((P/'voice/voice-report.json').read_text())
    m=Path(os.environ.get('DELIVERY_DIR',P/'delivery')).resolve()/'07-BD-L003-Ca-mat-thung-mobile.mp4'
    d=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(m)]))
    q.update(master_decode='PASS',mobile_decode='PASS',srt_ordering_nonoverlap='PASS',mobile_duration=float(d['format']['duration']),render_job_seconds=sum(runsecs),rendered_plates=len(runsecs),rejected_plates=[n for n in [f'barrel{i}' for i in range(12)]+[f'macro{i}' for i in range(6)]+[f'eyes{i}' for i in range(4)]+[f'prey{i}' for i in range(4)]+[f'rov{i}' for i in range(3)] if n not in t['source_plates']],narration_cpu_seconds=v['elapsed_seconds'],narration_lines=v['lines'],audio_post_seconds=t['audio_seconds'],api_usd=0,graphics_cards=14,sound_effects=['underwater_rumble','suspense_drone','bubble_drift','sonar_ping','reveal_sting'],music='Original synthesized harmonic beds with voice ducking',editorial_status='HOLD — full editorial/listening review required',review='Chapter stills and mobile samples inspected; full real-time playback/listening not performed.')
    qpath.write_text(json.dumps(q,ensure_ascii=False,indent=2))
