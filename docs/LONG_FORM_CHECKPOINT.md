# ĐIỂM TIẾP TỤC — LÔ 01 / PHIM DÀI
Cập nhật 21/12/2026. Repo: https://github.com/thuexemayhanoi/bian-daiduong. Nhánh: `production/pilot-long-01`. Đọc AGENTS.md trước khi tiếp tục. Không tạo phim song song; chỉ mở phim tiếp theo khi có lệnh tiếp tục. Không đưa MP4 lên Drive/GitHub. Không đăng YouTube.

## Lô 01 (pilot) — 2/5 master đã render và giao trong chat
| Số | Matrix | Tiêu đề | Mục tiêu / thực tế | Trạng thái |
|---:|---|---|---|---|
| 01 | BD-L001 | Vì sao cá cần câu phát sáng giữa bóng tối biển sâu? | 10:00 / 08:28 | Master TECHNICAL PASS, editorial HOLD; bản mobile đã gửi lại trong chat; chưa có xác nhận chất lượng người xem. |
| 02 | BD-L021 | Megalodon: Điều hóa thạch kể về cá mập khổng lồ | 14:00 / 14:00 | Master TECHNICAL PASS, editorial HOLD; bản mobile đã gửi lại trong chat; chưa có xác nhận chất lượng người xem. |
| 03 | BD-L036 | Kraken: Từ truyền thuyết thủy thủ đến mực khổng lồ | 11:00 / chưa có MP4 | Giọng đọc, audio 11:00 và các plate CGI đã render/đo; chưa ghép master hoặc giao video. Tiếp đúng phim này khi chủ dự án nói tiếp. |
| 04 | BD-L051 | Cá mập trắng và chiến thuật phục kích ngoài khơi | 13:00 / chưa có MP4 | Tiền kỳ và giọng đọc đã tạo; chưa render/giao master. |
| 05 | BD-L086 | Rãnh Mariana: Điều gì sống ở nơi sâu nhất đại dương? | 09:00 / chưa có MP4 | Tiền kỳ và giọng đọc đã tạo; chưa render/giao master. |

Chưa cập nhật Excel hoàn thành lô vì mới 2/5. 5 bộ SEO nháp đã có trong Drive; phim 01–02 đã có SRT, thumbnail, JSON QA và SEO. Không ghi link hoặc ID Drive/Library ở repo công khai. Tìm lại theo tên tập và tên tệp nếu cần.

## Tệp MP4 đã giao
- BD-L001 master `01-BD-L001-Ca-can-cau.mp4` — 127769454 bytes, 508,3 giây, SHA256 f79f26d77ab952a7ea4fb5be847e3cfb21332c329150a5d48a44f6f1fc8a5030. Bản xem `01-BD-L001-Ca-can-cau-mobile.mp4` — 17141935 bytes, 540p, 508,309 giây, SHA256 bf0fed9f15f62679488aa810cb7235e335984c9df576ba16bd8b6c0287587e71.
- BD-L021 master `02-BD-L021-Megalodon.mp4` — 243782952 bytes, 840 giây, SHA256 d955c524a88d28c56485dca29c86ae61198a478c15933f17ecf33c90ad5c2398. Bản xem `02-BD-L021-Megalodon-mobile.mp4` — 18085941 bytes, 540p, 840 giây, SHA256 9c57072e18f1ea780efb254b9650bd753c84b98ac4cfd11a8a76b11b8eefc619.
- Hai bản master và hai bản xem đã được lưu trong ChatGPT Library, tìm bằng tên nếu phiên mất. Bản mobile đã kiểm ffprobe và full decode; SRT được burn-in. Không commit/upload MP4 lên Drive. Xem `docs/qa/BD-L001.md` và `docs/qa/BD-L021.md`. Các bản kỹ thuật chưa phải duyệt xuất bản. 

## Phim 03 — bước tiếp theo
- Đọc `scripts/BD-L036.md`, `research/BD-L036.md`, `storyboards/BD-L036-chapter-plan.json`, `films/BD-L036/lines.json`. Voice CPU Thiện Minh 100 dòng, đọc gốc 469,6 giây, workflow [50732589634](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50732589634) thành công, artifact **17409445811** (`BD-L036-narration`). Bản phối âm 660 giây được tạo và đo −14,5 LUFS, −2,8 dBTP; 161 cue SRT, chưa có MP4.
- CGI plate run [50734124795](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50734124795) cả 4 job SUCCESS. Artifact IDs: 17410405494 (folklore), 17409741440 (legend), 17409602955 (zoology), 17409389921 (sailing). Hết hạn khoảng 28/12/2026; kiểm tra trước khi tải. Nếu hết hạn, chạy lại workflow `.github/workflows/pilot-render-03.yml` với đúng branch và `films/BD-L036/stage.html`, `films/BD-L036/render-plates.mjs`, CPU. Không báo đủ cảnh đạt hình nếu chưa xem.
- Một số góc kraken2, legend2 và mép biển ở vài góc legend1/legend3 lộ rìa plane; loại hoặc sửa, kiểm ảnh toàn khung. Dán nhãn **TRUYỀN THUYẾT / CGI** toàn các cảnh Kraken tưởng tượng, phân biệt mực khổng lồ là sinh vật có thật; tránh suy diễn. Xem sheet QA, dựng 11:00, kiểm master, tạo thumbnail/SRT/SEO/JSON, gửi 1 phim trong chat. Hình CGI 540p/15fps là nguồn plate; output 1080p/30fps upscale, phải khai báo.
- Giọng đọc phim 04/05 từ run 50732589634: artifacts 17408513912 (BD-L051), 17408174596 (BD-L086), chỉ dùng sau khi phim 03 được giao và có lệnh tiếp.
- Nếu workspace cũ còn tệp, dùng lại và kiểm file trước; nếu không, tải artifact hợp lệ hoặc dựng lại đúng phần thiếu, không tự giả tạo tệp từ tên/hashes.

### Ví dụ tạo bản mobile (giữ file master nguyên)
```bash
ffmpeg -y -i MASTER.mp4 -map 0:v:0 -map 0:a:0 \
  -vf "scale=960:540:flags=lanczos,subtitles=CAPTIONS.srt:force_style='FontName=DejaVu Sans,FontSize=18,Outline=2,Shadow=1,MarginV=42'" \
  -c:v libx264 -preset veryfast -crf 27 -maxrate 340k -bufsize 680k -profile:v main -level:v 3.1 -pix_fmt yuv420p \
  -c:a aac -b:a 72k -ar 48000 -ac 2 -movflags +faststart FILM-mobile.mp4
ffprobe -v error -show_streams -show_format FILM-mobile.mp4
ffmpeg -v error -i FILM-mobile.mp4 -f null -
```
Thay tên file thật. Kiểm tra ảnh subtitle, thời lượng, âm thanh, dung lượng. Dùng bản 540p như bản xem; không thay master 1080p. Nếu bản mobile/audio chưa đạt, sửa rồi mới giao.
