"""Assemble checked local effect definitions and V1 QA matrix; no renders are invented."""
from pathlib import Path
import json
HERE=Path(__file__).resolve().parent
REPO=HERE.parents[3]
read=lambda f:json.loads((HERE/f).read_text())
dump=lambda p,o:p.write_text(json.dumps(o,indent=2,ensure_ascii=False)+'\n')
rel=lambda p:p.relative_to(REPO).as_posix()
all_films=['Merchant Royal','Flor de la Mar','La Buse','El Juncal','Blackbeard']
merchant,flor,labuse,juncal,beard=all_films
rov='https://oceanexplorer.noaa.gov/ocean-fact/rov/'
sonar='https://oceanexplorer.noaa.gov/technology/sonar/'
bell='https://www.rmg.co.uk/collections/objects/rmgc-object-18053'
# Each reference is a technique/context analogy, not a historical attribution.
ref3='https://threejs.org/docs/#api/en/core/Object3D'
fxmeta=[
  ('Trợ âm cho thao tác kéo dây dưới tải, nhiều nhịp cọ sát.', [merchant,flor,juncal], 'Một vài lớp sợi tổng hợp còn đơn giản; nghe trên loa điện thoại và tinh chỉnh transient.'),
  ('Trợ âm ván gỗ vặn dưới tải và các xung nứt ngắn.', [merchant,flor,juncal], 'Tinh chỉnh cộng hưởng theo kích thước ván và không gian đặt micro ảo.'),
  ('Hai tiếng chuông boong gốc với dãy cộng hưởng kim loại không điều hòa.',all_films,'Nghe trong cảnh, lớp cộng hưởng sau tiếng gõ còn mang chất tổng hợp.'),
  ('Chuỗi ma sát, lách cách và đóng chốt cho cảnh mở rương CGI.',[merchant,flor,labuse,beard],'Tách stem thao tác và khóa, khớp frame chủ lực khi có animatic.'),
  ('Nhiều âm va chạm kim loại có số lần, nhịp rơi và cao độ khác nhau.',[merchant,flor,labuse,juncal],'Thêm biến thể theo bề mặt bàn gỗ, nền đá và lớp cát khi dựng cảnh.'),
  ('Hai lớp va đập nước ở mạn, có vùng trầm trước khi bọt tách.',[merchant,flor,juncal,beard],'Tách trong cabin và ngoài boong cùng không gian giả lập riêng.'),
  ('Lớp sóng rút và hạt sỏi lăn cho bối cảnh bờ biển tự dựng.',[labuse,juncal,beard],'Thêm stereo và vòng ambience nếu thực tế cảnh cần, giữ riêng khỏi sóng táp mạn.'),
  ('Ba xung quét theo nhịp và các phản âm giả lập, không phải bản ghi sonar.',[merchant,juncal,flor],'Cân tần số và mức mix dưới lời dẫn; không tái hiện thiết bị khảo sát thật.'),
  ('Một lượt tăng tốc và giảm tải của động cơ ROV minh họa.',[merchant,flor,juncal],'Tách hai lớp motor/thân và thử fade chồng trên cảnh động.'),
  ('Tiếng trượt bùn dạng một sự kiện có hạt vỡ, thay vì ambience trầm liên tục.',[merchant,flor,juncal],'Tái phối âm khi có chuyển động mesh và shot âm thanh song song.'),
  ('Quét mặt cắt địa hình minh họa bằng một mặt phẳng mỏng và đường xung.',[merchant,juncal],'Đổi sang volumetric sweep mềm, thử giao với mesh thực và mây hạt.'),
  ('Nở bụi bùn từ điểm va chạm rồi loãng dần, có vòng lan theo nền.',[merchant,flor,juncal],'Thay các hạt thô bằng kernel opacity nhiều kích thước và thêm lớp phẳng.'),
  ('Hai dải bọt có nhịp chảy tách sang hai bên khi mũi tàu lướt.',[merchant,flor,labuse,juncal,beard],'Dựng biển và bọt theo tốc độ tàu, thêm ribbon phân rã mịn, kiểm bố cục góc sát sóng.'),
  ('Chuỗi bọt lớn nổi từ khe ván và tan ở mặt trên của thể tích.',[merchant,flor,juncal],'Thêm biến dạng và khúc xạ mềm, dùng biến thể cụm khí ở ngách tàu.'),
  ('Vệt lóe ngắn quét trên các cạnh kim loại, dùng để lộ kho báu CGI.',[merchant,flor,labuse,juncal,beard],'Nâng hình học bề mặt và khớp chuyển động tia ánh sáng với góc camera thực.'),
  ('Nguồn sáng cục bộ, ngọn lửa, quầng trượt và muội đèn trong không khí.',[merchant,flor,labuse,juncal,beard],'Tách emissive và quầng theo kích thước đèn, thử ta-lông sắc tối cho cảnh khoang tàu.'),
  ('Vòng xung lan và đánh dấu tiếp xúc, không dùng để chỉ vị trí thực.',[merchant,juncal,flor],'Chuyển hướng sóng thành mặt cắt/sonar view theo storyboard, không thêm dữ liệu địa điểm suy đoán.'),
  ('Các mảnh bám nhỏ tách khỏi hiện vật khi mô phỏng cảnh làm sạch.',[merchant,flor,juncal],'Thử mesh hiện vật và vật liệu tham chiếu; bỏ chuyển động không phù hợp quy trình bảo tồn.'),
  ('Chuyển cảnh bằng mặt phẳng có shader khuếch tán, không phải ảnh tư liệu.',[labuse,beard,merchant],'Thêm nhiễu đa tần, pan không gian camera và kiểm tra dải tối trên màn hình nhỏ.'),
  ('Các mảnh ván tách và lật khỏi liên kết khi công trình gỗ hư sập.',[merchant,flor,juncal,beard],'Thêm thớ gỗ thật và va chạm nền thay cho nội suy giản lược.'),
]
references=[None,None,bell,None,None,None,None,sonar,rov,rov,rov,rov,None,None,None,None,sonar,None,None,None]
def build():
    audio=read('audio-qa.json');visual=read('visual-qa.json')
    expected=[f'AT{i}' for i in range(801,821)]
    rows=[]
    for i,(a,(fn,films,upgrade)) in enumerate(zip(audio+visual,fxmeta,strict=True)):
        ident=a['id'];assert ident==expected[i]
        is_audio=i<10
        medium='âm thanh tổng hợp' if is_audio else 'CGI minh họa'
        preview=HERE/'previews'/(ident+('.png' if is_audio else '.jpg'))
        media=HERE/'audio'/(ident+'.wav') if is_audio else HERE/'visual.mjs'
        definition=HERE/'definitions'/(ident+'.json')
        definition.parent.mkdir(exist_ok=True)
        assert preview.stat().st_size>6000 and media.stat().st_size>0
        if is_audio:
            checks={'hình thể / tỷ lệ / vật liệu / màu / ánh sáng / camera / chuyển động': 'không áp dụng cho âm thanh', 'tín hiệu':{'decoder':'FFmpeg giải mã đầy đủ PASS','RMS_dBFS':a['rms_dbfs'],'peak_dBFS':a['peak_dbfs']},'ổn định':'Sóng có thể tái sinh xác định; không clip hoặc dính DC ở đầu/cuối.','tích hợp':'WAV PCM phù hợp nhập FFmpeg; chưa phối mix trong phim.','nghe duyệt':a['listening_review']}
            runtime={'type':'wav','path':rel(media),'duration_seconds':a['duration'],'sample_rate':a['sample_rate'],'channels':1,'sha256':a['sha256']}
        else:
            assert a['motion_fraction']>.0015 and a['repeat_fraction']<=.004 and len(a['frames'])==3
            checks={'hình thể / tỷ lệ':'Có silhouette/hiệu ứng đọc được trên ba frame; thang cảnh stylized không phải kích thước khảo cổ.','vật liệu / màu / ánh sáng':'Kiểm tra tấm contact sheet CPU; hình đơn giản, chất liệu/tông màu chưa khóa với phim.','chi tiết / camera':'Ba frame có bố cục; chi tiết V1, chưa duyệt theo shot.','chuyển động':{'pixel_motion_fraction':a['motion_fraction']},'ổn định render':{'repeated_frame_difference':a['repeat_fraction'],'renderer':a['renderer']},'tích hợp':'THREE r170 Group + update(seconds) đã thực thi trong trình preview; dựng kèm cảnh Cine3D sẽ cần xem lại bố cục.','biên tập':'HOLD ở mức sản xuất phim.'}
            runtime={'type':'three-group','path':rel(media),'export':'buildTreasureVFX','args':[ident], 'removable_preview_floor':True}
        sources=['Tự tạo bằng tổng hợp procedural, không dùng ghi âm, ảnh hay mô hình bên thứ ba.']
        if references[i]:sources.append('Tham chiếu nguyên lý/hiện vật tương tự, không sao chép media và không quy thuộc cho tàu cụ thể: '+references[i])
        if not is_audio:sources.append(ref3)
        row=dict(id=ident,name=a['name'],category='effects',function=fn,films=films,sources=sources,status='DRAFT PASS',qa=3,upgrade=upgrade,preview=rel(preview),definition=rel(definition),render_seconds=a['render_seconds'])
        dump(definition,dict(**row,media_kind=medium,classification='Sáng tác minh họa; không phải hiện vật/hình ảnh khảo cổ hay bản ghi thực địa.',runtime=runtime,checks=checks))
        rows.append(row)
    assert len(rows)==20
    dump(HERE/'fx-matrix.json',rows)
    print(f'{len(rows)} rows; CPU QA/preview total {sum(r["render_seconds"] for r in rows):.3f}s')
if __name__=='__main__':build()
