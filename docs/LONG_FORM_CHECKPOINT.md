# ĐIỂM TIẾP TỤC — LÔ 01 / PHIM DÀI
Cập nhật 21/12/2026. Repo: https://github.com/thuexemayhanoi/bian-daiduong. Nhánh: `production/pilot-long-01`. Đọc AGENTS.md trước khi tiếp tục. Không tạo phim song song; chỉ mở phim tiếp theo khi có lệnh tiếp tục. Không đưa MP4 lên Drive/GitHub. Không đăng YouTube.

## Lô 01 (pilot) — 4/5 master đã render và giao trong chat
| Số | Matrix | Tiêu đề | Mục tiêu / thực tế | Trạng thái |
|---:|---|---|---|---|
| 01 | BD-L001 | Vì sao cá cần câu phát sáng giữa bóng tối biển sâu? | 10:00 / 08:28 | Master TECHNICAL PASS, editorial HOLD; bản mobile đã gửi lại trong chat; chưa có xác nhận chất lượng người xem. |
| 02 | BD-L021 | Megalodon: Điều hóa thạch kể về cá mập khổng lồ | 14:00 / 14:00 | Master TECHNICAL PASS, editorial HOLD; bản mobile đã gửi lại trong chat; chưa có xác nhận chất lượng người xem. |
| 03 | BD-L036 | Kraken: Từ truyền thuyết thủy thủ đến mực khổng lồ | 11:00 / 11:00 | Master TECHNICAL PASS, editorial HOLD; bản mobile đã gửi trong chat; chưa xác nhận tải/xem. |
| 04 | BD-L051 | Cá mập trắng và chiến thuật phục kích ngoài khơi | 13:00 / 13:00 | Master TECHNICAL PASS, editorial HOLD; bản mobile đã gửi trong chat; chưa xác nhận tải/xem. |
| 05 | BD-L086 | Rãnh Mariana: Điều gì sống ở nơi sâu nhất đại dương? | 09:00 / chưa có MP4 | Tiền kỳ và giọng đọc đã tạo; chưa render/giao master. |

Chưa cập nhật Excel hoàn thành lô vì mới 4/5. 5 bộ SEO đã có trong Drive; phim 01–04 đã có đủ SRT, thumbnail, JSON QA và SEO. Không ghi link hoặc ID Drive/Library ở repo công khai. Tìm lại theo tên tập và tên tệp nếu cần.

## Tệp MP4 đã giao
- BD-L001 master `01-BD-L001-Ca-can-cau.mp4` — 127769454 bytes, 508,3 giây, SHA256 f79f26d77ab952a7ea4fb5be847e3cfb21332c329150a5d48a44f6f1fc8a5030. Bản xem `01-BD-L001-Ca-can-cau-mobile.mp4` — 17141935 bytes, 540p, 508,309 giây, SHA256 bf0fed9f15f62679488aa810cb7235e335984c9df576ba16bd8b6c0287587e71.
- BD-L021 master `02-BD-L021-Megalodon.mp4` — 243782952 bytes, 840 giây, SHA256 d955c524a88d28c56485dca29c86ae61198a478c15933f17ecf33c90ad5c2398. Bản xem `02-BD-L021-Megalodon-mobile.mp4` — 18085941 bytes, 540p, 840 giây, SHA256 9c57072e18f1ea780efb254b9650bd753c84b98ac4cfd11a8a76b11b8eefc619.
- BD-L036 master `03-BD-L036-Kraken.mp4` — 204136809 bytes, 660 giây, SHA256 21ded1638e0eae2ec2b9a906cecd9e6765deac0bebef03654c3d359fa64b8df1. Bản xem `03-BD-L036-Kraken-mobile.mp4` — 20960887 bytes, 540p, 660,01 giây, SHA256 a85a9f764463f18582aad43d346678813d0da9586fa606f21f05c8e01728cbc2.
- BD-L051 master `04-BD-L051-Ca-map-trang.mp4` — 242039474 bytes, 780 giây, SHA256 31e801cc143730924d186930d09e9b507ecf8b41114eead3526a00d7512aac96. Bản xem `04-BD-L051-Ca-map-trang-mobile.mp4` — 23009361 bytes, 540p, 780,01 giây, SHA256 e868284504b2334d644d9e4347327611b2c98007fbb843aa767403d908b427d5.
- Bốn bản master và bốn bản xem đã được lưu trong ChatGPT Library, tìm bằng tên nếu phiên mất. Bản mobile đã kiểm ffprobe và full decode; SRT được burn-in. Không commit/upload MP4 lên Drive. Xem `docs/qa/BD-L001.md` ; `docs/qa/BD-L021.md` ; `docs/qa/BD-L036.md` và `docs/qa/BD-L051.md`. Các bản kỹ thuật chưa phải duyệt xuất bản. 

## Phim 03 — đã giao bản xem
- 11:00, 92 shot / 15 plate động; 20 plate đã render, loại 5 cảnh lộ mép biển. Cảnh Kraken luôn có nhãn TRUYỀN THUYẾT · CGI; mực khổng lồ khác Kraken. Master 1080p30 upscale từ plate 540p15; bản mobile 540p, phụ đề burn-in. Cả hai full decode PASS; 161 cue SRT có thứ tự, không chồng. −14,5 LUFS, −2,8 dBTP. Hình ảnh CGI cách điệu, lặp plate; HOLD nghe/duyệt toàn bộ/hình thái. Xem docs/qa/BD-L036.md, films/BD-L036/master-qa.json, storyboards/BD-L036-rendered.json.
- Giọng 100 dòng CPU 174,5 s (run 50732589634; artifact 17409445811); render run 50734124795 success, artifact 17410405494, 17409741440, 17409602955, 17409389921 (hạn khoảng 28/12/2026, kiểm trước khi dùng lại). Không cần dựng lại phim đã giao; tìm Library đúng tên nếu người dùng không tải được.
- 5 tệp SEO/SRT/thumbnail/JSON được xác minh trong Drive; không công khai liên kết riêng. Không MP4 trên Drive hoặc Git.

## Phim 04 — đã giao bản xem
- 13:00, 107 shot / 24 plate động từ 25 plate render; 1 góc rạn loại. CGI minh họa, mô hình hải cẩu tham chiếu SV068 không phải hải cẩu lông mao Cape; không tái hiện một cuộc săn/địa điểm thật. Master 1080p30 upscale từ plate 540p15, mobile 540p phụ đề burn-in đã chỉnh FontSize 17 / MarginV 24 để không che thẻ thông tin. Cả hai full decode PASS; 167 cue đúng thứ tự, −14,4 LUFS, −2,5 dBTP. CGI cách điệu và lặp plate, voice tempo .755; HOLD duyệt toàn bộ, nghe, hình thái. Xem docs/qa/BD-L051.md, films/BD-L051/master-qa.json, storyboards/BD-L051-rendered.json.
- Voice 110 dòng, artifact 17408513912 (run 50732589634); plate run 50742148159 cả 4 job SUCCESS, artifact 17413047358, 17413020920, 17412757990, 17412413709 (hạn khoảng 28/12/2026, kiểm trước khi dùng). Workflow `.github/workflows/pilot-render-04.yml`, source `films/BD-L051/stage.html`. Không dựng lại phim đã giao, tìm Library theo tên nếu cần.
- 5 tệp SEO/SRT/thumbnail/JSON đã kiểm trong Drive; không công khai liên kết riêng. Không MP4 trong Drive/Git.

## Phim 05 — bước tiếp theo khi chủ dự án nói tiếp
- BD-L086: **Rãnh Mariana: Điều gì sống ở nơi sâu nhất đại dương?**, 9 phút theo Matrix. Đọc `scripts/BD-L086.md`, `research/BD-L086.md`, `storyboards/BD-L086-chapter-plan.json`, `films/BD-L086/lines.json`. TTS Thiện Minh đã có từ run 50732589634, artifact 17408174596. Chưa master, chưa render; bối cảnh BC018, giáp xác SV071, cá ốc SV070 và Trieste PT011 theo kịch bản; tách rõ mức sâu quan sát thực của từng sinh vật, không gán loài sống đúng điểm sâu nhất khi không có chứng cứ. 
- Nếu phiên mất workspace, tìm tệp Library đúng tên hoặc tải artifact còn hạn; nếu hết hạn chạy lại đúng phần thiếu, không hardcode scratch/token. Sau phim 05 được giao, cập nhật đúng 5 dòng phim dài và checkpoint lô 01 trong workbook Excel, kiểm lại. Không sửa Shorts. Không xuất bản YouTube. Không tự mở lô 02 khi chưa có lệnh và đánh giá pilot phù hợp.
 
### Ví dụ tạo bản mobile (giữ file master nguyên)
```bash
ffmpeg -y -i MASTER.mp4 -map 0:v:0 -map 0:a:0 \
  -vf "scale=960:540:flags=lanczos,subtitles=CAPTIONS.srt:force_style='FontName=DejaVu Sans,FontSize=17,Outline=2,Shadow=1,MarginV=24'" \
  -c:v libx264 -preset veryfast -crf 27 -maxrate 340k -bufsize 680k -profile:v main -level:v 3.1 -pix_fmt yuv420p \
  -c:a aac -b:a 72k -ar 48000 -ac 2 -movflags +faststart FILM-mobile.mp4
ffprobe -v error -show_streams -show_format FILM-mobile.mp4
ffmpeg -v error -i FILM-mobile.mp4 -f null -
```
Thay tên file thật. Kiểm tra ảnh subtitle, thời lượng, âm thanh, dung lượng. Dùng bản 540p như bản xem; không thay master 1080p. Nếu bản mobile/audio chưa đạt, sửa rồi mới giao.
