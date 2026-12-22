# Bí Ẩn Đại Dương — tiến độ
## Bước 1 — Nhập engine (19/12/2026, giờ Hà Nội)
- Đã đọc `README.md`, `CLAUDE.md`, `docs/PROMPT_CODEX.md` và workbook gốc, gồm toàn bộ 14 bước Autopilot và 15 cổng QA.
- Lệnh nguồn: `git clone --depth 1 --branch ocean-documentary-v1 https://github.com/thuexemayhanoi/video-youtube.git /tmp/vy`; đối chiếu Git HEAD `5ae6e5e1e53514a6d81b32e6dfc549cd2f280cf1`.
- Đã chép các file theo dõi của Cine3D, hai script QA bắt buộc, workflow và ghi nguồn tại `engine/SOURCE.md`. Không đưa video, build hay node_modules vào kho.
- `bash -n engine/cine3d/ocean/run-benchmark.sh` và kiểm tra cây Git: xong. Chưa khẳng định engine chạy được; runtime và xem still ở bước 2.
- Pilot BD-L001: chưa bắt đầu. Chưa tạo video phát hành, chưa đăng YouTube.

## Bước 2 — Kiểm thử thực tế (19/12/2026, giờ Hà Nội)
- Bước 1 đã ở `main`: `ad43c4e5417c0d816f1dc5813ce89a2dde0059fc`. Đã fetch lại để xác minh remote.
- Môi trường CPU: Node v24.24.0, three.js 0.170.0, FFmpeg có sẵn. Đã checkout Lemo-Opuscar ở commit ghim `439b98af08b04400f8fd8a8dd19cd773c0c96532` và cài npm/venv riêng. npm ban đầu không ghi được cache mặc định; cài lại bằng `npm_config_cache` trong thư mục làm việc đã thành công. Không cài toàn cục.
- `node engine/cine3d/ocean/test-ocean.mjs` — exit 0: 21 cấu hình môi trường, 6 rig, tính xác định của pose, đàn, camera và 6 manifest. Chưa phải QA ảnh.
- `python3 engine/cine3d/ocean/test_audio.py` — exit 0: 8 hiệu ứng tổng hợp xác định. Chưa phải QA mix phim.
- `npx playwright-core install chromium` — exit khác 0: endpoint Chrome for Testing 153.0.8010.12 trả HTTP 403. `chromium --version` báo thiếu binary `/usr/lib/chromium/chromium`; wrapper không phải Chromium chạy được.
- `bash engine/cine3d/ocean/run-benchmark.sh bench-reef FAST` — exit 1 ở `browserType.launch`, thiếu Chromium headless shell v1243; chưa render frame nào.
- `bash engine/cine3d/ocean/run-benchmark.sh ocean-demo-001 FAST` — exit 1 tại cùng chỗ; chưa render frame nào.
- Số still: 0; **không thể đánh giá hình**. Thời gian render / RAM đỉnh: **chưa đo**, cả hai lệnh dừng trước đoạn đo GNU time. Chi phí API: 0 USD.
- Trạng thái: **HOLD — thiếu Chromium**. Theo chỉ thị dừng sau bước 2. Bước tiếp theo trên môi trường có Chromium chạy được: chạy lại hai benchmark FAST, xem still, ghi số đo thật; chỉ làm BD-L001 sau khi vượt cổng. Workbook không đổi. 0 phim pilot đạt QA; chưa đăng YouTube.

## Ưu tiên: sửa Ocean V1 validation — 19/12/2026
- [Run 50507839906](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50507839906), commit `ad43c4e`: job unit đạt; đã đọc log tám job render thất bại. Cả tám đã render xong các phân đoạn rồi dừng ở FFmpeg `assemble: concat copy failed` trước mix và QA. Cảnh demo-003 vẫn chạy tại thời điểm truy xuất đầu tiên.
- Tải tám artifact qua GitHub API, kiểm tra ZIP và SHA-256 theo digest GitHub. Mỗi ZIP đều có hai JPG, `events.json` và `time.txt`; không có MP4 hoàn chỉnh, không có báo cáo QA cuối. Các lỗi 404 console trước đó không phải điểm pipeline dừng.
- Nguyên nhân tái hiện: danh sách concat ở thư mục build trỏ đến file phần bằng đường dẫn tương đối từ thư mục Cine3D. FFmpeg đọc các đường dẫn tương đối từ chính thư mục chứa danh sách, lặp tiền tố thư mục, nên không tìm thấy MP4 phân đoạn.
- Sửa `assemble_v2.mjs` dùng đường dẫn tuyệt đối cho từng MP4 phần. Thêm `bash engine/cine3d/ocean/test_assemble.sh` vào job unit, thử với hai MP4 nhỏ và đường dẫn chứa khoảng trắng. Mở điều kiện CI khi sửa file trong `engine/cine3d/tools/`.
- Kiểm chứng cục bộ: mã cũ tái hiện exit 1; mã mới ghép stream-copy đúng 48/48 khung. Hồi quy pipeline FAST cục bộ: reef ghép 240 khung, −13,9 LUFS/−1,9 dBTP; demo-001 ghép 720/720 khung, −14,0 LUFS/−1,9 dBTP, ba bước QA exit 0 (QA hình thủ công khác với kết quả CI). Render demo-001 679,844 s; RSS đỉnh tiến trình con 382.328 KiB. Không commit MP4 hoặc artifact.
- Đợi lượt CI mới cho bản sửa, giữ nguyên 9 cấu hình render và cổng QA. Tạm dừng kho tài sản đến khi cả 9 job render và unit đều xanh.

### Hồi quy CI: cài FFmpeg cho job unit
- [Run 50509666640](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50509666640) dừng ở job unit: log `test_assemble.sh: line 11: ffmpeg: command not found`, exit 127; nhóm render bị bỏ qua, chưa phải lỗi render mới.
- Commit `78249c0` kiểm tra cả `ffmpeg` lẫn `ffprobe` trước test unit. Nếu thiếu một trong hai, chạy `sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg`; in phiên bản hai chương trình vào log. Giữ nguyên 9 cấu hình render và các cổng QA.
- [Run 50509945052](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50509945052) đã được GitHub tạo; đang chờ xác minh kết quả unit và 9 job render.

### Xác minh Ocean CI hoàn tất (19/12/2026, 23:40 ICT)
- [Ocean V1 validation 50509945052](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50509945052), commit `78249c0`: **10/10 job thành công** (unit và 9/9 render). Bench reef, wreck và abyss đều đạt FAST + BALANCED; ba ocean demo đều đạt FAST. Không giảm QA hoặc ma trận.
- API GitHub xác nhận đủ 9 artifact đang còn hạn, mỗi cấu hình có một gói; [xem log và artifacts của run](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50509945052).
- Gỡ chặn kho 161 tài sản; tiếp tục từ lô pilot và kiểm tra ảnh riêng. CI xanh không thay cho QC hình thủ công; không dựng phim, không đăng YouTube.

## Kho tài sản — Bước 0–1: kiểm kê và đường xem trước
- Đã đọc AGENTS, hai sheet bắt buộc, SOURCE, OCEAN_UPGRADE, các rig/set/camera/cue và test gốc. Trích đủ 161 mã: SV 80, PT 26, BC 31, NG 10, DH 8, AT 6; bộ kiểm tra phát hiện thiếu/trùng mã.
- Đã khắc phục Chromium ở môi trường CPU: bản cài local `@sparticuz/chromium@153.0.0` chạy Chromium 153.0.8010.0. Wrapper hệ thống không có binary; CDN tải mặc định 403. Không cài toàn cục, không cần workflow fallback.
- Đã tạo `engine/cine3d/tools/asset_preview.mjs` và chạy thật cho SV001 BC004 BC005 DH002 DH005: xuất JPG 1280×870 + JSON đo thời gian. Thiết kế có 6 khung động vật, 3 góc set/đồ vật, 2 dáng người và khung 16:9/9:16 cho đồ họa. Dạng đồ vật/người/âm thanh chưa chạy trên mã thực tế.
- Chạy lại benchmark nền: bench-reef FAST, 240 khung ở 720p/24 fps, renderer 242,5 s; wrapper 244,6 s, RSS đỉnh tiến trình con 376.900 KiB, không phải RAM cộng dồn. Đã mở hai still của reef và hai still của demo. Bản ghép reef sau khi sửa đường dẫn đã xác minh −13,9 LUFS, −1,9 dBTP, QA tự động và kiểm tra heuristic ảnh đều chạy; không đồng nghĩa đạt QA sản xuất. ocean-demo-001 FAST đã ghép 720/720 khung, đo −14,0 LUFS/−1,9 dBTP; ba cổng QA tự động exit 0 (xem mục CI phía trên).
- Điểm dừng của bước chuẩn bị: chưa chấm mã nào. Chi phí API 0 USD. Không dựng phim/đăng YouTube, không sửa Matrix.

## Kho tài sản — Lô 01: SV001, BC004, BC005, DH002, DH005
- Đã lưu tài liệu nguồn và số đo/giới hạn, mã mô tả, JPG 1280×870, JSON thời gian/điểm. Đã mở từng ảnh. Không dùng mô hình/ảnh/âm thanh ngoài.
- `node engine/cine3d/tools/test-assets.mjs SV001 BC004 BC005 DH002 DH005`: PASS dữ liệu/pose/canvas; `node engine/cine3d/ocean/test-ocean.mjs`: PASS test hồi quy. Kiểm thử kỹ thuật không thay cho điểm ảnh. Model/set là bản xem trước; tích hợp vào scene phim chưa thực hiện.
- DH002 đạt cho đồ họa tĩnh: thang tuyến tính, mốc ~580 m, đã xem cả hai bố cục. SV001 chưa đạt (đầu/thân, răng và ánh sáng), BC004 chưa đạt (chiều sâu giữa ba góc), BC005 chưa đạt (nền đáy lặp, ánh sáng), DH005 chưa đạt (đường chú thích giao nhau ở bố cục ngang).
- Đã làm tối đa ba vòng ở BC004/DH005. Thời gian ảnh cuối theo mã: SV001 1,551 s; BC004 0,921 s; BC005 0,614 s; DH002 0,594 s; DH005 1,267 s. Bản demo FAST đầy đủ và Ocean CI đã PASS tự động; kết quả đó không thay thế duyệt từng asset bên trên.
- Tổng (Đạt / Chưa đạt / Chưa làm): SV 0/1/79; PT 0/0/26; BC 0/2/29; NG 0/0/10; DH 1/1/6; AT 0/0/6. Toàn kho 1/4/156.
- Tiếp theo: lô pilot 02 gồm SV020, SV019, SV067, SV036 và DH006 (xác minh tên/giới hạn theo catalog trước khi dựng); vẫn chưa sản xuất hoặc xuất bản phim.

## Kho tài sản — Lô 02: SV019, SV020, SV036, SV067, DH006
- Sau khi Ocean CI xanh 10/10, tạo bốn mẫu procedural mới: cá đèn lồng, cá quỷ đen đực, Megalodon có nhãn tái dựng giả thuyết, và cụm tuyết biển phóng đại. Thêm bộ bốn nhãn nguồn Q03. Không dùng ảnh/mô hình bên ngoài hay API trả phí.
- `node engine/cine3d/tools/test-assets.mjs SV019 SV020 SV036 SV067 DH006` và `node engine/cine3d/ocean/test-ocean.mjs`: exit 0. Preview Chromium FAST/CPU 1280×870, đã mở đủ 5 ảnh sau chỉnh. Thời gian và điểm từng mã ở JSON/ASSETS.
- 1 đạt: DH006 (SVG tĩnh, hai tỷ lệ khung). 4 chưa đạt: hình thể/ánh sáng ở cá, thiếu chi tiết ở Megalodon, cụm tuyết biển còn cứng và chưa dựng phù du sống. Ba vòng tối đa ở bốn mẫu sinh vật; chưa coi là asset sản xuất. Không dựng phim hoặc đăng YouTube.
- Tổng (Đạt / Chưa đạt / Chưa làm): SV 0/5/75; PT 0/0/26; BC 0/2/29; NG 0/0/10; DH 2/1/5; AT 0/0/6. Toàn kho **2 / 8 / 151**.
- Lô kế tiếp: nhóm pilot Megalodon/Kraken theo bảng AGENTS (cá voi con mồi, biển Neogen, mẫu răng, thước so sánh và Kraken); kiểm tra mã tương ứng trước khi dựng.

## 20/12/2026 ICT — Dựng nhanh đồng loạt trước, sửa dần theo yêu cầu mới
- Theo chỉ thị mới, hoàn thành lớp bản nháp của 151 mã còn lại trước khi chấm/chỉnh theo lô 5. Định nghĩa và tài liệu riêng: 75 SV, 26 PT, 29 BC, 10 NG, 5 DH và 6 AT. Cả 161 mã có định nghĩa hiện diện; giữ nguyên điểm của 10 mã pilot đã chấm.
- Đã chạy `test-assets.mjs` trên toàn bộ 161 mã; PASS kỹ thuật. `test-ocean.mjs` và `test_audio.py` hồi quy PASS. Tất cả 151 lượt xem trước mới đã tạo JPG 1280×870 FAST trên CPU; log từng mã ở `previews/draft-index.json`, tái render bằng `engine/cine3d/tools/run-draft-library.sh`. Đây là mốc dựng bản nháp, chưa phải nghiệm thu hình ảnh. Một số ảnh đã mở để phát hiện cắt khung và hình bị thô; chưa chấm 151 mã.
- AT001: đã tạo WAV mẫu Thiện Minh đúng mô hình VieNeu-TTS v3 Turbo offline, 2,96 s/48 kHz, chưa nghe duyệt. AT002–AT005: 11 mẫu WAV tự tổng hợp đã tạo và kiểm tra tín hiệu; AT005 không phải bản ghi NOAA. AT006 đã tạo cảnh thử 6 hiệu ứng. WAV thử và model để ngoài Git.
- Đếm theo nhóm (Đạt / Chưa đạt / Đang làm / Chưa làm): SV 0/5/75/0; PT 0/0/26/0; BC 0/2/29/0; NG 0/0/10/0; DH 2/1/5/0; AT 0/0/6/0. Tổng **2/8/151/0**. Không sử dụng API trả phí, không dựng phim, không đăng YouTube.
- Tiếp tục QA theo lô 5, ưu tiên Megalodon/Kraken: SV069, BC030, DH003, SV051 và PT018. Đối chiếu nguồn hình thái và tỉ lệ, mở ảnh, sửa rồi render lại; không tự nâng điểm. Lô này là checkpoint bản nháp đồng loạt theo chỉ thị mới; các lô tinh chỉnh lại commit/push theo từng nhóm 5 mã như yêu cầu gốc.

### Lô QA đầu sau mốc dựng nhanh: SV069, BC030, DH003, SV051, PT018
- Đã sửa, render lại ảnh FAST và mở đủ năm tệp; test-assets và test-ocean exit 0. DH003 đạt đồ họa tĩnh; bốn mã còn dưới ngưỡng, lý do và điểm ghi từng mã. Không coi kỹ thuật PASS là nghiệm thu hình.
- Tiến độ gốc (Đạt / Chưa đạt / Đang làm / Chưa làm): SV 0/7/73/0, PT 0/1/25/0, BC 0/3/28/0, NG 0/0/10/0, DH 3/1/4/0, AT 0/0/6/0. Tổng **3/12/146/0**.

### Kiểm kê nhân vật, công cụ và đạo cụ 5 pilot
- Đã đối chiếu 5 pilot: đủ 10 kiểu người gốc; thêm cấu hình vai nhà khoa học, thủy thủ, thuyền trưởng và hai bóng người Trieste dùng lại rig gốc, không dựng mặt thật.
- Tìm thấy ba thiếu sót có tên trong yêu cầu pilot nhưng chưa có asset riêng: răng Megalodon, rạn đá ven bờ ôn đới, thước Mariana tới 11.000 m. Thêm hai đạo cụ cận cảnh camera-đèn ROV và bộ ống mẫu nước hiện đại. Lập năm mã phụ XP001–XP005, **không tính vào 161 mã gốc**.
- Cả năm mã phụ có code, tài liệu nguồn và ảnh FAST 1280×870. Các ảnh đã mở để đối chiếu hình khớp đề mục, chưa chấm QA. `test-assets.mjs XP001 XP002 XP003 XP004 XP005`, `test-ocean.mjs` và `check-pilot-assets.mjs` exit 0. Manifest kiểm 34 mã được tham chiếu, không thiếu file định nghĩa; trạng thái chỉ là bản nháp.
- Chi tiết `docs/PILOT_ASSET_GAPS.md`. Chưa sản xuất phim/đăng YouTube. Tiếp tục năm mã pilot ở nhóm cá mập trắng/Mariana và QC công cụ ở các lô sau.

### Lô QA tiếp theo: SV021, SV068, BC003, PT011, SV070
- Đã mở ảnh trước và sau cải thiện thân/vây cá mập, thân hải cẩu, phân góc nhìn biển khơi, gờ thân Trieste và cá ốc Mariana. Test 5 mã và test-ocean đều exit 0; đã mở đủ năm JPG cuối. Chấm **5 mã chưa đạt**, không bù điểm thiếu bằng trung bình. Lỗi chính là hình thể/chi tiết còn thô, ánh sáng hoặc chuyển động chưa theo mục tiêu.
- Đã nhận bảng 13 tiêu chí gốc từ chủ dự án. Chỉ tiêu cần nghe/xem chuỗi cảnh được giữ PENDING; không đổi quy tắc che mặt người thật hoặc bật quyền sản xuất.
- Tổng kho 161 mã gốc: **3 Đạt / 17 Chưa đạt / 141 Đang làm / 0 chưa dựng**. Năm mã phụ không nằm trong phép đếm. Lô tiếp theo ưu tiên BC018, SV071, XP001, XP002, XP003 (2 mã gốc và 3 bản phụ), tách phép đếm.

### Lô QA Mariana và đạo cụ (20/12/2026)
- Đã sửa và mở ảnh trước/sau của **BC018, SV071, XP001, XP002, XP003**. Cả năm có JPG FAST/CPU 1280×870, chỉ số và điểm từng mã. Test-assets 5/5, test-ocean và phép kiểm đủ định nghĩa cho 5 pilot đều exit 0.
- **BC018, SV071 chưa đạt**: nền trầm tích/chiếu sáng còn mịn, cấu trúc amphipod đã rõ chân/râu nhưng chưa đủ chi tiết theo mẫu. **XP001, XP002 chưa đạt**; **XP003 đạt** cho đồ họa tĩnh, không tuyên bố đạt chuỗi cảnh.
- Kho gốc: **3 Đạt / 19 Chưa đạt / 139 Đang làm / 0 chưa dựng** (22 đã chấm). Mã phụ: **1 Đạt / 2 Chưa đạt / 2 Đang làm**. Không dựng phim hay đăng YouTube.
- Theo yêu cầu mới, hợp nhất lô vào `main` và dừng QA nội bộ tại checkpoint này để chuyển việc khác. Không gán nhãn Đạt cho hạng mục dưới ngưỡng.

### 20/12 — Mở lại QA theo nhóm
- Thực hiện từng mã từ checkpoint, không đổi 13 ngưỡng gốc. Nhiều lô ảnh tĩnh được sửa và mở lại; điểm hoạt ảnh, khẩu hình, diễn xuất, âm thanh phim và liên tục không suy từ still.
- DH001, DH004, DH007, DH008 đạt **đồ họa tĩnh** sau chỉnh. AT006 đã tách sáu góc/chức năng, sửa quầng/vân sáng và hạt phun nhưng còn dưới ngưỡng.
- 12 WAV độc lập, 5 mã âm thanh AT001–AT005, đã đo 48 kHz, LUFS, true peak trong `docs/qa/standalone-audio-levels.json`. Biên độ hữu hạn, không clip; **chưa duyệt nghe** và không có bản mix cảnh để chấm 9/10. Giữ các mã này chờ QA âm thanh.

### Lượt rà toàn kho — hoàn thành QA hình, QC kỹ thuật âm
- Đã mở ảnh **156/161 mã gốc**, gồm 134 mã mới trong đợt này; sửa rồi render lại theo nhóm, ghi rõ điểm và lỗi. Tổng kho gốc **7 đạt cho đồ họa tĩnh / 149 chưa đạt / 5 chờ duyệt nghe**. 5 mã phụ: 1 đạt đồ họa tĩnh, 4 chưa đạt; không tính vào 161.
- Kiểm thử Node 161 mã gốc và 5 mã phụ PASS. Hồi quy Ocean, test âm tổng hợp và phép kiểm đủ định nghĩa cho 5 pilot PASS. Cổng sản xuất 13 tiêu chí vẫn chưa mở: hình tĩnh không đủ bằng chứng cho diễn xuất, khẩu hình, mạch cảnh, chuyển động liên tục hay chất lượng bản mix.
- AT001–AT005: đo 12 WAV độc lập, 48 kHz, không clip theo true peak; duyệt nghe và mix cảnh còn chờ. Không đặt điểm nghe khi chưa nghe được mẫu.
- Đã lập [hàng đợi sửa tiếp](qa/BACKLOG_AFTER_FIRST_REVIEW.md) theo 5 pilot. JPG mới giữ trong các gói QA có biên bản; Git giữ code, đối chiếu nguồn và dữ liệu chấm. Không dựng phim hay đăng YouTube.

### 20/12 — QA theo giờ, lô DH005 (BD-L001)
- Ocean CI của mốc rà toàn kho [50519921061](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50519921061): 10/10 job xanh.
- Sửa DH005: mặt bên cá cái, đầu/miệng lớn, răng nhọn, cuống ngắn và đầu mồi hình bầu; dùng nhãn số trùng màu thay dây giao nhau. Đã mở ảnh trước/sau cả 16:9 và 9:16; FAST/CPU 1.022 s. Đạt **sơ đồ tĩnh**, không dùng đo mẫu và không đánh giá chuyển động.
- `node engine/cine3d/tools/asset_preview.mjs DH005 --out <thư mục ảnh>`; `node engine/cine3d/tools/test-assets.mjs DH005 DH002 DH006`; `node engine/cine3d/ocean/test-ocean.mjs`: qua. Sửa một lỗi đồng bộ nhãn với metadata rồi chạy lại.
- Kho gốc: **8 đạt tĩnh / 148 chưa đạt / 5 chờ duyệt nghe**. Không mở cổng phim. Lô tiếp theo ưu tiên SV001 hoặc BC004 theo hàng đợi BD-L001.

### 20/12 — QA theo giờ, lô BC004 (BD-L001)
- Sửa cột nước chạng vạng: chế độ nguồn tùy chọn bỏ đáy/đá, ánh sáng tán xạ phụ thuộc hướng nhìn, hai lớp tuyết biển hạt mềm. Cảnh cũ dùng preset mặc định không đổi. Đã mở ảnh FAST trước/sau và cả ba góc cuối; 0.543 s, 1280×870.
- `node engine/cine3d/tools/test-assets.mjs BC004 BC003 BC005`; `node engine/cine3d/ocean/test-ocean.mjs`; `node engine/cine3d/tools/asset_preview.mjs --out <thư mục> BC004`: exit 0 (24 cấu hình môi trường, gồm 3 chế độ cột nước).
- BC004 cải thiện nhưng **chưa đạt** (ánh sáng 8/9, thiên nhiên 7/8, chưa chấm chuyển động). Tổng **8 đạt tĩnh / 148 chưa đạt / 5 chờ nghe**. Lượt tiếp theo ưu tiên SV001; không dựng phim, không đăng YouTube.

### 20/12 — QA theo giờ, lô SV001 (BD-L001)
- Dựng lại thân cá cái thành lưới liền, nối vây, sửa răng cong lệch kích cỡ, thu ngắn cuống. Nền ảnh xem trước bỏ chân trời giả; đã mở ảnh trước/sau đủ sáu góc/tư thế. FAST/CPU 1.193 s, 20.860 tam giác.
- `node engine/cine3d/tools/test-assets.mjs SV001 SV020 SV019`; `node engine/cine3d/ocean/test-ocean.mjs`; `node engine/cine3d/tools/asset_preview.mjs SV001 --out <thư mục>`: exit 0. Kiểm tra dáng động xác định, không chấm từ ảnh.
- SV001 **chưa đạt**: hình thể 7, tỉ lệ 7, ánh sáng 8; chuyển động chờ. Tổng 8 đạt tĩnh / 148 chưa đạt / 5 chờ nghe. Kế tiếp ưu tiên SV020/SV019 của BD-L001.

### 20/12 — Lượt QA 04:15, SV020 (BD-L001)
- CI của lô SV001 trước: [50536000341](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50536000341), kết luận success trước khi mở lượt này.
- Sửa thân và thay hai khối hàm lồi bằng đường hàm nhỏ. Dựng khung máy quay macro theo hộp 3D, sửa frustum/bias bóng theo kích cỡ milimét, thêm ánh sáng bù và bỏ đường chân trời giả. Đã mở đủ 6 khung trước/sau và ảnh hồi quy SV019.
- `node engine/cine3d/tools/test-assets.mjs SV020 SV019 SV036`, `node engine/cine3d/ocean/test-ocean.mjs`, `node engine/cine3d/tools/asset_preview.mjs SV020 SV019 --out <thư mục>`: exit 0. SV020 1.083 s FAST/CPU, 2.464 tam giác; SV019 chỉ kiểm hồi quy, chưa thay đổi.
- SV020: máy quay tĩnh 8, ánh sáng 7 (bụng còn tối), hình thể/tỉ lệ/vật liệu 6/6/6. Chưa chấm chuyển động từ ảnh; chưa đủ bằng chứng xếp Đạt cơ bản toàn phần, chưa đạt sản xuất. Kho: **8 đạt tĩnh / 148 chưa đạt / 5 chờ duyệt nghe**. Kế tiếp SV019, ưu tiên bố cục/lấp sáng và sửa mắt/vây. Không dựng phim, không đăng.

### 20/12 — Lượt QA 05:15, SV019 (BD-L001)
- CI lô trước SV020 [50540721019](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50540721019) có kết luận success. SV019: hạ mắt sát thân, thêm vây mỡ/vây bụng, làm cong biên vây lưng và đuôi; giữ ký hiệu minh họa cấp họ. Máy quay macro/bóng tỉ lệ theo mẫu 80 mm; tách thước khỏi cá và kiểm tra ảnh không cắt nhãn.
- `node engine/cine3d/tools/test-assets.mjs SV019 SV020 SV036`, `node engine/cine3d/ocean/test-ocean.mjs`, `node engine/cine3d/tools/asset_preview.mjs SV019 SV020 --out <thư mục>`: exit 0. Đã mở 6 góc trước/sau và ảnh hồi quy SV020. Ảnh cuối SV019 sửa bố cục, FAST/CPU 0.913 s, 9.360 tam giác.
- Máy quay tĩnh 8, ánh sáng 8; hình thể/tỉ lệ/vật liệu 7/7/7. Chưa chấm chuyển động, chưa đạt sản xuất. Tổng **8 đạt tĩnh / 148 chưa đạt / 5 chờ nghe**. Lượt kế ưu tiên SV067 hoặc BC005, không dựng/đăng phim.

### 20/12 — Lượt QA 06:15, BC005 (BD-L001)
- CI của SV019 [50547344180](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50547344180) kết luận success. Thêm tùy chọn nền trầm tích, sỏi nhỏ thưa, đèn thiết bị có suy giảm, sương che rìa và ba góc phân biệt. Preset cũ không đổi nếu không bật tùy chọn.
- `node engine/cine3d/tools/test-assets.mjs BC005 BC004 BC018`, `node engine/cine3d/ocean/test-ocean.mjs`, `node engine/cine3d/tools/asset_preview.mjs BC005 BC004 --out <thư mục>`: exit 0. Ocean có 27 cấu hình. Đã mở ba góc trước/sau và ảnh hồi quy BC004. Sau khi bỏ vân lặp, ảnh cuối BC005 1.084 s FAST/CPU, 18.912 tam giác.
- Máy quay tĩnh 8, ánh sáng 8, trầm tích còn thiếu chi tiết; chưa có chuỗi động để chấm, **chưa đạt sản xuất**. Kho **8 đạt tĩnh / 148 chưa đạt / 5 chờ nghe**. Lô kế ưu tiên SV067. Không dựng/đăng phim.

### 20/12 — Lượt QA 07:15, SV067 (BD-L001)
- CI lô BC005 [50552881136](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50552881136) đã success. SV067 thay khung sợi tỏa tâm bằng cụm mảnh hữu cơ nhiều cỡ, sợi cong ngắn, nền macro không chân trời, điều chỉnh độ cao máy theo góc.
- `node engine/cine3d/tools/test-assets.mjs SV067 SV019 SV020`, `node engine/cine3d/ocean/test-ocean.mjs`, `node engine/cine3d/tools/asset_preview.mjs SV067 SV019 --out <thư mục>`: exit 0. Đã mở 6 ảnh trước/sau và ảnh hồi quy SV019. SV067 1.032 s FAST/CPU, 9.896 tam giác.
- Máy quay tĩnh 7, ánh sáng 7; thiếu vẻ bán trong, mẫu phù du sống và chuỗi động. Chưa đạt sản xuất; kho **8 đạt tĩnh / 148 chưa đạt / 5 chờ nghe**. Lượt kế ưu tiên phép thử camera/ánh sáng ngắn của cụm pilot. Không dựng/đăng phim.

### 20/12 — Lượt QA 08:15, bài thử bám máy và đèn macro
- CI của SV067 [50558526922](https://github.com/thuexemayhanoi/bian-daiduong/actions/runs/50558526922) success. Thêm `--motion` chạy bám quanh chủ thể trên rig thật của SV019/SV020/SV067; mỗi mã 48 khung WebGL CPU, 384×216, tại 24 fps. Không ghi video hoặc thay preset xuất phim.
- `node engine/cine3d/tools/asset_preview.mjs --motion SV019 SV020 SV067 --out <thư mục>`: cả 3 qua ngưỡng kỹ thuật. Biên hình chiếu lớn nhất 0.70 theo chuẩn mép khung 1.0; bước chênh sáng trung bình vùng chủ thể lớn nhất 0.96/255, không có điểm sáng ≥250 trong vùng nhận dạng. SV020 vẫn tối hơn rõ rệt (42.47–47.15/255). Số đo ngưỡng màu chỉ hợp nền trơn của phép thử, không đánh giá chiếu sáng phim.
- `test-assets.mjs SV019 SV020 SV067` và `test-ocean.mjs` exit 0; mở ảnh tĩnh hồi quy cả ba. [Số liệu phép thử](qa/macro-motion-diagnostic.json) không chấm độ tự nhiên chuyển động. Kho vẫn **8 đạt tĩnh / 148 chưa đạt / 5 chờ nghe**. Lô cuối ưu tiên kiểm tra kết quả tự động và một sửa nhỏ SV020 nếu còn đủ thời gian; dừng trước 10:00 Hà Nội.

### 20/12 — Claude (thay Codex hết quota), BD-L001 bước 1: sửa tài sản vòng 1
- Môi trường: Lemo-Opuscar ghim `439b98a`, Chromium cục bộ `@sparticuz/chromium@153.0.0` (`CINE3D_CHROMIUM=/tmp/chromium`), `engine/cine3d/node_modules` là symlink cục bộ (không commit).
- SV067: thay cụm "sỏi" đục bằng mảnh trắng trong mờ kết bằng màng nhầy, mảnh nhỏ và dày hơn. SV001: hàm dưới liền đường bụng (kiểu móm), bỏ tấm hàm rời, thu nhỏ khối miệng tối phía trước. Đã mở ảnh trước/sau.
- `node tools/test-assets.mjs SV001 SV067 SV019`, `node ocean/test-ocean.mjs`: PASS.
- Engine phim: thêm cast `kind: "asset"` (dựng từ `engine/assets/<MÃ>.json`, chuẩn hóa theo `length_m × filmScale`) để phim dùng được loài trong Asset Bible.

### 20/12 — Claude, BD-L001 bước 2–3 (research, kịch bản, giọng, storyboard, phim phân đoạn)
- research/BD-L001.md: 8 nguồn (MBARI 2014, NatGeo 2025, Hendry 2018 mBio, Baker 2019 eLife, Fishes of Australia, Pietsch 2005, Bergman 2026, Martini & Haddock 2017). Không nói cá đực *Melanocetus* dính vĩnh viễn.
- scripts/BD-L001.md + films/BD-L001/lines.json: 57 câu, 10 chương. Giọng VieNeu "Thiện Minh", QA pass, 336 s lời.
- films/BD-L001/build_film.py dựng timeline từ dur.json thật: 8,5 phút (ngắn hơn 10 phút của Matrix vì chỉ giữ nội dung có nguồn; ghi trong QA). Xuất 3 đoạn engine/cine3d/ocean/BD-L001/{A,B,C}/film.json và storyboards/BD-L001.json.
- Engine: film.json nhận `env`, `exposure` (biển thẳm tối thật), set abyss nhận `lamp`; SV001 có đèn điểm ở bầu đèn (esca_light) và nhịp sáng. test-assets + test-ocean PASS; stills đã xem trước khi render.
- Render 1080p 30 fps trên GitHub Actions (.github/workflows/render-bd-l001.yml, 21 khúc 750 khung song song, 30 fps theo Q09, release bd-l001-render) vì máy làm việc 2,5 s/khung.

### 20/12 — Lô nhánh Dot, khung 23:30 ICT: SV001 / SV019 / SV020 / BC005
- Tất cả là **bản nháp đã cải thiện**, không có mã mới đạt chuẩn sản xuất. Không thay cấu hình shot BD-L001, âm thanh, Matrix, workflow hay main. Giữ nguồn sinh học/địa hình đã ghi trong hồ sơ từng mã; các chi tiết mới là CGI minh họa, không phải số đo hay phân loại mới.
- **SV001**: giảm đèn điểm của mồi sáng trên tài sản xem trước; mở 6 góc trước/sau. Trán và vùng hàm bớt cháy, điểm phát sáng còn đọc được; thân nhìn ngang vẫn tối. Ánh sáng 8/10 ở ảnh tĩnh, chưa qua mốc 9, chuyển động chưa chấm. FAST/CPU 1,80 s, 20.860 tam giác. Định nghĩa cast đóng trong phim không sửa.
- **SV019**: thêm tia mềm minh họa ở vây lưng và đuôi, không gán số tia thật cho loài. Đã mở 6 góc; góc hông dễ đọc hơn, vật liệu vẫn 7/10. FAST/CPU 10.512 tam giác; chẩn đoán macro 48 khung qua kỹ thuật, không chấm độ tự nhiên từ phép đo.
- **SV020**: làm rõ sắc độ thân/vây bằng vật liệu phản xạ khuếch tán, không phát sáng, giữ nguyên hình và động tác. Đã mở 6 góc; ánh sáng ảnh tĩnh 8/10, chưa qua mốc 9. 48 khung macro: luma mã hóa trung bình vùng mẫu 42,47–47,15 trước và 52,14–56,99 sau; phần sáng bão hòa 0 ở cả hai; không quy đổi thành độ sáng sinh học hay chất lượng phim.
- **BC005**: tách biến thiên màu trầm tích theo hai tỷ lệ, bật riêng cho mã BC005. Mở 3 góc trước/sau; nền bớt đồng đều nhưng thay đổi nhẹ, thiên nhiên và chất liệu vẫn 7/10. FAST/CPU 1,18 s, 18.912 tam giác. Kiểm tra độc lập: màu opt-in hữu hạn, tái lập; lưới, vị trí vật thể và chế độ cũ khớp giá trị trước sửa.
- Kỹ thuật: `node --check` hai mô-đun, `test-assets.mjs SV001 SV019 SV020 BC005 SV067 SV036 BC004` và `test-ocean.mjs` đều PASS; 27 cấu hình biển, 161 ID kiểm kê. [Ảnh và JSON lượt này](../previews/dot-20261220). Lượt sau có thể tiếp tục SV067 hoặc duyệt chuyển động trong cảnh ngắn thay vì nâng điểm từ ảnh.

### 21/12 — Lô nhánh Dot, khung 00:30 ICT: SV067 / BC004
- **SV067**: biến dạng nhẹ màng trong để bớt giống khối cầu đều; giữ số tam giác, vật liệu, hạt, kích thước quy ước và quỹ đạo. Đã mở 6 góc trước/sau; viền không đều hơn, chênh lệch nhỏ. Chất liệu vẫn 7/10, chưa có duyệt tự nhiên chuyển động. Chẩn đoán macro 48 khung, không cháy sáng, bước đổi luma tối đa 1,12/255 (trước 1,23/255), không suy ra chất lượng phim.
- **BC004**: chỉ bật cho tài sản này lớp hạt gần dễ nhìn hơn cùng lớp xa cũ, giữ sáng tán xạ và không tạo đáy. Đã mở lại 3 góc CPU; góc ngang đỡ phẳng, hạt vẫn thưa, góc nhìn xuống vẫn tối. Thiên nhiên 7/10, ánh sáng 8/10; chưa có kiểm duyệt cảnh động. Kiểm riêng off/basic/full: preset cũ khớp, lớp xa và số hạt không đổi, kết quả opt-in tái lập, không đáy.
- Kỹ thuật: kiểm cú pháp, test-assets cho SV067/BC004/BC005/SV019/SV020 và test-ocean 27 cấu hình PASS. [Ảnh/JSON](../previews/dot-20261221-0030). Hai bản nháp cải thiện; **0 đạt mới**, không sửa phim, giọng, Matrix, workflow hay main.

### 21/12 — Lô nhánh Dot, khung 01:30 ICT: BC003 (pilot BD-L051)
- **BC003**: thay các cột hình nón viền cứng và đáy giả bằng trường sáng mềm chỉ bật cho tài sản này. Ba góc trước/sau đã mở: nhìn lên có gợn ánh tán xạ, nhìn ngang có chuyển sắc, nhìn xuống tối dần không lộ đáy. Chất liệu và ánh sáng tĩnh 7/10: gợn còn đều, góc ngang còn trơn; thiếu cảnh động ghép sinh vật để duyệt tự nhiên và liên tục. Không mô phỏng quang học định lượng.
- Kiểm cú pháp, `test-assets.mjs BC003 BC004 BC001` (161 mã kiểm kê), `test-ocean.mjs` (27 cấu hình) và kiểm riêng bật/tắt lớp cảnh, vị trí máy và giá trị thời gian đều PASS. FAST/CPU 1,29 s, 960 tam giác/góc. [Ảnh và biên bản](../previews/dot-20261221-0130). Lô này một nháp đã cải thiện, **0 đạt mới**. Không sửa phim, workflow, Matrix hay main.

### 21/12 — Lô nhánh Dot, khung 02:30 ICT: BC018 (pilot BD-L086)
- **BC018**: thêm biến thiên xám be nhẹ ở hai kích cỡ cho mặt trầm tích; rõ nhất ở góc cao. Ba góc ảnh trước/sau đã mở. Giữ nguyên vị trí đèn, đá, lưới đáy và góc máy. Vẫn thiếu chi tiết hạt sát đáy, bóng tiếp xúc, mặt cắt đối chiếu và mẫu động. Không nâng điểm, **0 đạt mới**; không dùng như dữ liệu địa hình.
- `test-assets.mjs BC018 BC005 BC003`, `test-ocean.mjs` và kiểm riêng màu chạy lặp, hữu hạn, hình học/đèn không đổi đều PASS. FAST/CPU 1,584 s, 23.272 tam giác/góc. [Ảnh và JSON](../previews/dot-20261221-0230). Không sửa phim, Matrix, workflow hay main.

### 21/12 — Lô nhánh Dot, khung 07:30 ICT: BC002
- **BC002**: chỉ sửa JSON xem trước. Toàn cảnh nhìn vào lối giữa các cụm, máy thấp thấy gốc bám và phao khí, góc cao nhìn rõ cụm lá thay vì khoảng đáy trống. Sương tiệp màu xanh và tách lớp rõ hơn. Không đổi hình học, giống loài, ánh sáng hay chuyển động. Vẫn còn đáy trơn, bóng cứng và tỷ lệ không theo khảo sát; **chưa đạt**, không nâng điểm phim.
- Mở đủ ba ảnh trước/sau, test-assets BC002/BC001/BC003, test-ocean 27 cấu hình PASS. FAST/CPU 1,178 s, 81.192 tam giác/góc. Kiểm riêng JSON trên bản main e4a264a ở máy cục bộ: PASS, ảnh ra cùng bố cục; không ghi main. [Ảnh/JSON](../previews/dot-20261221-0730). Một cải thiện, 0 mã mới đạt.

### 21/12 — Lô nhánh Dot, khung 08:30 ICT: BC001
- **BC001**: đổi riêng camera và khoảng sương trong JSON xem trước. Góc toàn cảnh chuyển từ nhìn gần thẳng xuống sang nhìn chéo qua nhiều cụm rạn, không còn trùng góc cao; góc sát đáy giảm vật tiền cảnh che hình. Không đổi hình học, vật liệu hay chiếu sáng.
- Mở ba ảnh trước/sau; test-assets BC001/BC002/BC003 và test-ocean 27 cấu hình PASS. FAST/CPU 1,537 s, 69.322 tam giác/góc; áp riêng JSON cho bản main cục bộ e4a264a, test BC001 và render lại cho cùng hình. [Ảnh và JSON](../previews/dot-20261221-0830). Cụm vẫn rời, san hô còn cách điệu, chưa duyệt động; **chưa đạt**, không sửa phim hay main.

### 21/12 — Lô nhánh Dot, khung 11:30 ICT: BC006
- **BC006**: làm mềm mép hạt phun và giảm lệch của gốc dòng theo thời gian. Chỉ bật trên JSON của BC006, không đổi địa hình, số hạt hay mô tả hóa học. Ba ảnh trước/sau và 24 khung FAST/CPU (12 fps, 480×270, máy lia nhẹ riêng ở máy cục bộ) đã mở. Hạt không còn vuông rõ ở gần, vẫn hơi rời; miệng ống và bóng nền còn cách điệu. Không chấm đạt ánh sáng hoặc cảnh động.
- Test BC006/BC005/BC018 và 27 cấu hình PASS. Bản vá chỉ áp thử trên checkout main b586f2c ở máy cục bộ: test BC006/BC018 PASS, ảnh tĩnh khớp theo pixel với nhánh. 17.088 tam giác/góc, 0,671 s. [Ảnh và 24 khung](../previews/dot-20261221-1130). Không đẩy công cụ chẩn đoán, workflow, phim hay main.

### Dot 21/12, lượt 12:30 · BC027 tuyết biển tầng sâu
- Mặt nạ hạt mềm và vùng đèn suy giảm theo khoảng cách; giữ cấu hình minh họa, không thay storyboard hoặc đường máy sản xuất. Ba góc trước/sau và 24 khung chẩn đoán FAST CPU trên bản main ghép patch cục bộ. Test-assets BC027/BC006 trên nhánh Dot, BC027/BC002 trên main thử nghiệm, test-ocean 27 cấu hình đều PASS kỹ thuật; bằng chứng tại [BC027](assets/BC027.md). Nền và hình cụm vẫn cần chỉnh, không đổi điểm hoặc trạng thái QA. API 0.

### Dot 21/12, lượt 13:30 · BC025 núi ngầm
- Bổ sung gờ địa hình, phân biệt mặt đá và chân dốc lắng đọng. Đã mở ba góc trước/sau và chuỗi kiểm 24 khung trên main 0a1803b ghép bản sửa cục bộ. Test-assets BC025/BC027 (nhánh Dot), BC025/BC018 (main thử nghiệm), test-ocean 27 preset PASS kỹ thuật. Lưới 16.882 → 30.322 tam giác/góc. Tỷ lệ, chất đá cận cảnh và tích hợp chưa đạt; không đổi trạng thái QA. [Bằng chứng](assets/BC025.md). API 0.

### Dot 21/12, lượt 14:30 · BC024 hồ nước mặn đáy biển
- Đổi viền thành chuyển sắc trên lưới nước, thêm gợn nhỏ có biên cố định. Đã mở 3 góc trước/sau và 24 khung chẩn đoán từ main 0a1803b ghép patch cục bộ. 16.502 → 15.988 tam giác/góc. Test-assets BC024/BC025 trên Dot, BC024/BC018 trên bản main thử nghiệm, test-ocean 27 cấu hình đều PASS kỹ thuật. Sỏi, tỷ lệ/khúc xạ và tích hợp cảnh vẫn chưa đạt; không đổi trạng thái QA. [Bằng chứng](assets/BC024.md). API 0.

### Dot 21/12, lượt 15:30 · BC023 hố xanh
- Tạo gờ karst nhẹ, tách tông miệng hố và thành sâu. 3 góc so sánh WebGL; 24 khung chẩn đoán 480×270, 12 fps trên main 0a1803b ghép bản sửa cục bộ. Lưới 16.498 → 38.098 tam giác/góc, chưa đo hiệu năng phim. Test-assets BC023/BC024 trên Dot, BC023/BC018 trên main thử nghiệm, test-ocean 27 cấu hình PASS kỹ thuật. Chưa đạt chất liệu và tỷ lệ; không đổi QA. [Bằng chứng](assets/BC023.md). API 0.

### Dot 21/12, lượt 16:30 · BC024 vòng tiếp
- Tách lỗi sỏi nổi khỏi bài toán quang học. Tia trung tâm/hộp bao: 70/85 → 0/85 khe vượt 0,004 đơn vị; 0 mẫu chìm hẳn theo phép gần đúng. Đã mở ba ảnh trước/sau và 24 khung chẩn đoán; không đổi 15.988 tam giác/góc. BC024/BC023 trên Dot, BC024/BC018 trên main 0a1803b áp hai patch cục bộ, test-ocean 27 preset PASS kỹ thuật. Đây là lần sửa thứ hai của BC024, không tính mã mới hoặc đổi Chưa đạt. [Bằng chứng](assets/BC024.md). API 0.

### Dot 21/12, lượt 17:30 · BC022 bè tảo Sargasso
- Gốc nhánh theo tam giác mặt sóng, lá bớt đồng dạng. 2.710 → 0/3.264 mẫu vượt ngưỡng cao độ gốc; giữ 78.626 tam giác/góc. Đã mở 3 góc và chuỗi 24 khung FAST CPU ở main thử nghiệm ghép patch. Test-assets BC022/BC023 trên Dot, BC022/BC018 trên main 0a1803b, test-ocean 27 cấu hình PASS kỹ thuật. Lóa nước, nhịp cụm và tỷ lệ/ghép cảnh còn thiếu; không đổi Chưa đạt. [Bằng chứng](assets/BC022.md). API 0.

### Dot 21/12, lượt 18:30 · BC001 vòng tiếp
- Vuốt nhỏ ngọn và lệch hướng nhánh con, giữ 69.322 tam giác/góc. Đo 120 thân chính và 360 nhánh con, mở ba góc trước/sau và 24 khung FAST CPU trên main 0a1803b ghép patch. Test-assets BC001/BC002 trên Dot, BC001/BC018 trên main, test-ocean 27 preset PASS kỹ thuật. Ghi nhận hình ngọn tốt hơn, không đổi điểm/Chưa đạt hoặc tính thành mã mới. [Bằng chứng](assets/BC001.md). API 0.

### Dot 21/12, lượt 19:30 · BC025 vòng tiếp
- Nghiêng và hạ đá theo mặt sườn, thêm cạnh gãy và biến thiên bề rộng/màu. Tia tâm vẫn 0/52 mẫu hở hoặc chìm theo ngưỡng 0,004, giữ 30.322 tam giác/góc. So ba góc và xem 24 khung FAST CPU, kiểm tra BC025/BC024 trên Dot, BC025/BC018 trên main thử nghiệm và 27 cấu hình Ocean. Chất liệu nền, tỷ lệ và ghép phim chưa xác nhận; giữ Chưa đạt, không tính mã mới. [Bằng chứng](assets/BC025.md). API 0.

### Dot 21/12, lượt 20:30 · BC027 vòng tiếp
- Hạt nhỏ thay đổi độ sáng khi đi qua vùng đèn minh họa và mờ ở hai biên vòng lặp; quỹ đạo và 4.400 tam giác/góc không đổi. Kiểm 2.171 lần qua biên, 3 ảnh so sánh và 24 khung FAST CPU. Test-assets BC027/BC025 trên Dot, BC027/BC018 trên main thử nghiệm, 27 cấu hình Ocean. Cụm lớn và tỷ lệ trong phim vẫn chưa đạt; không tính mã mới. [Bằng chứng](assets/BC027.md). API 0.

### Dot 21/12, lượt 21:30 · BC023 vòng tiếp
- Rãnh nhẹ ở thành trên và định vị đá trên lưới thật. Qua tia tâm, hở vượt 0,004 giảm 2/34 → 0/34, giữ 38.098 tam giác/góc. Ba ảnh so và 24 khung FAST CPU; test-assets BC023/BC024 trên Dot, BC023/BC018 trên main thử nghiệm và 27 preset Ocean PASS kỹ thuật. Cảnh sâu, tỷ lệ và ghép phim chưa được duyệt; giữ Chưa đạt, không tính mã mới. [Bằng chứng](assets/BC023.md). API 0.

### Dot 21/12, lượt 22:30 · BC002 vòng tiếp
- Neo chân tảo khi thân uốn và giữ lá/phao bám thân. 10.272 → 0/10.296 mẫu cuống cách trục thân quá 0,04. Giữ 81.192 tam giác/góc; xem ba góc và 24 khung. Test-assets BC002/BC001 trên Dot, BC002/BC018 trên main thử nghiệm, 27 preset Ocean PASS kỹ thuật. Bóng, độ lặp tán và tích hợp vẫn chưa đạt; không tính mã mới. [Bằng chứng](assets/BC002.md). API 0.

### Dot 21/12, lượt 23:30 · BC006 vòng tiếp
- Nối gờ khoáng vào vách, bỏ đĩa chắn gần miệng. Tia qua tâm: 7/7 → 0/7 bị chắn trong 0,15 đơn vị; 17.088 → 16.640 tam giác/góc. Đã xem ba góc và 24 khung FAST CPU; test-assets BC006/BC002 Dot, BC006/BC018 main thử nghiệm, Ocean 27 preset PASS kỹ thuật. Dòng hạt, ánh đáy và ghép phim chưa đạt; không tính mã mới. [Bằng chứng](assets/BC006.md). API 0.

### Dot 22/12, lượt 00:30 · BC026 biển phát sáng ban đêm
- Cụm sáng bám mặt lưới và thay đổi cường độ; 16/624 → 0/624 mẫu chìm, 556/624 → 0/624 ngoài khoảng cao độ kiểm thử. Vẫn 3.000 điểm, 22.050 tam giác/góc; đã xem ba góc và 24 khung mỗi bản. Bọt, tỷ lệ và tích hợp phim chưa đạt. [Bằng chứng](assets/BC026.md). Không đổi trạng thái; API trả phí 0.

### Dot 22/12, lượt 01:30 · BC028 dòng tỉ trọng
- Lõi điểm theo lưới đáy và biên tỏa dần; 575 mẫu không chìm. 184 lần qua biên vòng lặp, alpha tối đa 0,000175; vẫn 6.080 tam giác/góc. Đã mở ba góc và dãy 24 khung FAST CPU. Góc cao vẫn khó đọc hướng và chưa có tỷ lệ/ghép cảnh kiểm chứng. [Bằng chứng](assets/BC028.md). Chưa đạt, không dùng API trả phí.

### Dot 22/12, lượt 02:30 · BC029 vỏ ammonite minh họa
- Đổi 14 ống xoắn sang vỏ cuộn có sườn; 14/14 lưới kín, 1.876 mẫu tia xác minh cả 14 vỏ có phần bị vùi. Tổng 38.600 → 48.736 tam giác/góc. Đã xem ba góc và 24 khung mỗi bản. Khẩu độ, vật liệu, địa tầng và tỷ lệ phim chưa đạt. [Bằng chứng](assets/BC029.md). API trả phí 0.

### Dot 22/12, lượt 03:30 · BC019 mảng băng
- Đặt 47 mảng băng theo mặt lưới nước thực; bỏ 13 vệt bọt dạng dây. Tia tâm ngoài mặt nước 3.510 → 0/4.512, 73.966 → 68.246 tam giác/góc. Xem ba góc và 24 khung mỗi bản; QA vật liệu, độ dày và lịch sử chưa đạt. [Bằng chứng](assets/BC019.md). API trả phí 0.

### Dot 22/12, lượt 04:30 · BC021 màn mưa
- Thay 125 vệt lắc đồng loạt bằng 2.200 vệt rơi dưới mây; 3.908 lần vòng lặp đều alpha 0 tại nhịp kiểm 12 Hz, 1.232 tia mẫu đầu đoạn nhìn thấy không chìm. 30.350 → 22.850 tam giác/góc. Xem ba góc và hai dãy 24 khung. Mây, góc cao và ghép phim chưa đạt. [Bằng chứng](assets/BC021.md). API trả phí 0.

### Dot 22/12, lượt 05:30 · BC020 mặt trước sóng
- Làm mặt trước dốc hơn và neo 2.150 hạt bọt theo lưới; 38 → 0/1.667 mẫu chìm, vẫn 22.050 tam giác/góc. Xem ba góc và hai dãy 24 khung. Chưa có cuộn/vỡ sóng hoặc quy mô phim được xác minh. [Bằng chứng](assets/BC020.md). API trả phí 0.

### Dot 22/12, lượt 06:30 · BC007 xác tàu vô danh
- Thêm gò trầm tích phủ lệch thân; điểm sống dọc bị vùi tăng 9 → 39/78, hở tại tâm mảnh rời giảm 15 → 0/15. 12.952 → 20.120 tam giác/góc. Xem ba góc và hai dãy 24 khung; ván, bóng sát đáy và ghép phim chưa đạt. [Bằng chứng](assets/BC007.md). API trả phí 0.

### Dot 22/12, lượt 07:30 · BC009 chân đá
- Đặt 254 viên tường và 48 viên lối đi vào nền lưới; tia tâm hở giảm 302 → 0/302, tất cả đỉnh vẫn lộ; giữ 25.568 tam giác/góc. Đã xem ba góc và hai dãy 24 khung. Hình đá, vật liệu và ghép phim chưa đạt. [Bằng chứng](assets/BC009.md). API trả phí 0.

### Dot 22/12, lượt 08:30 · BC010 sàn khảm
- Gắn 2.462 tessera vào nền vữa liên tục; hở tại tâm 2.462 → 0/2.462, đáy vữa hở 80 → 0/80 tia mẫu. Vẫn đủ tessera lộ mặt, 39.464 → 39.528 tam giác/góc. Xem ba góc và hai dãy 24 khung. Mép, vật liệu và ghép phim chưa đạt. [Bằng chứng](assets/BC010.md). API trả phí 0.

### Dot 22/12, lượt 09:30 · BC008 phiến lát
- 85 phiến có góc sứt và gồ khác nhau, 85/85 lưới kín; giữ bố cục. 16.656 → 18.016 tam giác/góc. Xem ba góc và hai dãy 24 khung; lớp nền, tượng và ánh sáng còn nháp. [Bằng chứng](assets/BC008.md). API trả phí 0.

### Dot 22/12, lượt 10:30 · BC012 neo đá
- Bo mép và vành lỗ ba neo; 45/45 tia qua chín lỗ và ba tia đối chứng vẫn bị chắn. 10.968 → 12.432 tam giác/góc. Đã xem ba góc và hai dãy 24 khung; góc rộng, nền và bóng chưa đạt. [Bằng chứng](assets/BC012.md). API trả phí 0.

### 22/12/2026 · Nhánh Dot · BC013 Atlit Yam

Thử bề mặt đá bớt phẳng và mềm mép riêng cho BC013, không thay bố cục hay nhãn CGI. Test bốn bối cảnh và 27 preset Ocean qua; đã xem ba góc và 24 khung máy thấp. [Trước/sau và giới hạn](assets/BC013.md). Giữ Chưa đạt: bóng nền cứng, lòng giếng còn phẳng và chưa kiểm chứng trong phim.

### 22/12/2026 · Nhánh Dot · BC014 Kekova

Hạ thềm trước sườn và bám đá vào nền tại tâm: 14/14 chân tường đọc được thay vì bị lấp. [Ảnh và 24 khung kiểm tra](assets/BC014.md); vẫn Chưa đạt do sườn và bậc còn thô, chưa tích hợp phim.

### 22/12/2026 · Nhánh Dot · BC015 Yonaguni

Thử mép gãy và chiều dày địa tầng khác nhau, kéo sườn phụ về gần khối chính. [So sánh và kiểm tra](assets/BC015.md). Giữ nhãn nguồn gốc đang tranh luận và Chưa đạt: góc cao, chất đá, ánh sáng và ghép phim chưa đạt.

### 22/12/2026 · Nhánh Dot · BC016 Doggerland

Bỏ lớp nền che lòng dẫn và sửa tên hiển thị từ “thành phố” sang “cảnh quan cổ ngập nước”. [Bản xem và kiểm tra](assets/BC016.md): 25/25 điểm tim lộ đáy. Góc cao, vật liệu và ghép phim vẫn Chưa đạt.

### 22/12/2026 · Nhánh Dot · BC017 Atlantis

Thay hàng viên đều bằng mảng bờ đứt và bớt đều, giữ nhóm cột/vòm và nhãn Truyền thuyết. [Bản xem và kiểm tra](assets/BC017.md); chưa đạt vật liệu, ánh sáng và ghép phim.

### 22/12/2026 · Nhánh Dot · BC011 Port Royal

Gạch tường sứt nhẹ ở 119 vị trí và đặt 25 mảnh gạch rời sát lưới nền. [Ảnh và kiểm tra](assets/BC011.md). Giữ nhãn CGI, giữ Chưa đạt: vật liệu, ánh sáng và ghép phim còn thiếu.

### 22/12/2026 · Nhánh Dot · PT023 Amphora

Thêm lòng trong, mặt đáy ngoài và biến thể nhẹ ở hai quai. [Ảnh và kiểm tra 16 tia qua miệng, 16 tia từ dưới](assets/PT023.md). Giữ Chưa đạt: chất gốm cận cảnh, tỷ lệ hiện vật và ghép phim chưa được xác nhận.

### 22/12/2026 · Nhánh Dot · PT024 Tượng và cột đá

Thay thanh nổi bằng rãnh lõm thật và căn đế ở tư thế trung tính. [Ảnh và 168 cặp đo](assets/PT024.md). Giữ Chưa đạt: tượng, ánh sáng và ghép phim chưa đủ.
