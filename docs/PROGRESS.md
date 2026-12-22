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

## 21/12/2026 · Nhánh thử đồ họa tầng sâu
- Áp dụng cách tách chú thích và QA hai tỷ lệ khung: tạo công cụ độc lập `engine/cine3d/tools/render_depth_chart.py`. Không đổi ID, Matrix, engine, lịch hoặc cấu hình phim.
- Đã đối chiếu các tầng độ sâu với NOAA Ocean Exploration và NOAA Ocean Service. Khoảng hiển thị đến 11.000 m là giới hạn bản minh họa.
- Chạy `python3 engine/cine3d/tools/test_depth_chart.py`: 2 test đạt; kiểm cả 2 tỷ lệ và 5 mốc. Xuất và mở xem `docs/usage/depth-wide.jpg`, `docs/usage/depth-tall.jpg`: chữ nằm trong biên, các đường dóng đọc rõ. Đây là ảnh still, không phải render phim hoặc benchmark. Chi phí API 0.

### BD-L001 · QA sau kiểm kê, lô 1 (SV001, SV067, SV019, BC004, BC005)

- Fetch main `92cbbf6`. Đã đọc chỉ dẫn, sổ kho, backlog và hai sheet Autopilot/QA. Đối chiếu 80 SV + 26 PT + 31 BC + 10 NG + 8 DH + 6 AT = 161. Giữ 8 DH đã đạt mẫu tĩnh. Không sửa Matrix, không lấy tài nguyên bên ngoài, API 0.
- Mở mẫu đầu/giữa/cuối 26 cú máy của A/B/C trong release `bd-l001-render` (mốc giây theo từng file). A lóa trán, B mất đàn cá gần 99,63 s, C tối thân khi vòng hông ở 33,49 s, góc 5–7 cắt hàm/đuôi, 14 cắt mồi, 17 khó tách cá đực. Đây là chẩn đoán bố cục, không chấm chuyển động từ các mẫu này.
- Tách BC004, BC005 đạt riêng ở vòng 2. [Trước, sau, điểm từng tiêu chí và lệnh](ASSETS.md#qa-bd-l001--lô-1-phần-bối-cảnh). Ảnh và đoạn thử FAST CPU đo lại 1,499 s và 3,552 s. Đã duyệt toàn bộ 24 khung liên tiếp mỗi đoạn, độ phân giải xem ghép 224×126 mỗi bên, kiểm chi tiết thêm ở độ phân giải gốc. Không đánh giá nhịp phim ở 30 fps. Nền không có vật thể sống nên giải phẫu N/A. Không tự áp dụng kết quả cho góc có cá.
- `node engine/cine3d/tools/test-assets.mjs BC004 BC005 BC003 BC018` và `node engine/cine3d/ocean/test-ocean.mjs` đều qua, gồm kiểm hạt chìm, tua ngược xác định, tia dò tiếp xúc nền, 27 cấu hình và 6 rig. Đếm cả instance cho BC005 được 35.912 tam giác. 10 đạt trong phạm vi tài sản, 146 cần sửa/kiểm, 5 chờ nghe. Tiếp SV001, SV067, SV019, sau đó SV020. Không mở cổng sản xuất.

### BD-L001 · lô 1 tiếp SV001

- BC004 và BC005 đã vào main qua [#2](https://github.com/thuexemayhanoi/bian-daiduong/pull/2), c5f15f2. Unit qua, benchmark sau gộp còn đợi runner.
- SV001 đạt mẫu bơi vòng 2 sau sửa khe má, [trước/sau, điểm và kiểm hồi quy](ASSETS.md#qa-bd-l001--lô-1-phần-sv001). FAST CPU 6,054 → 10,155 s và 9,265 s ở 10×. Xem 24 khung liên tiếp mỗi cỡ, đo thêm 48 khung mỗi cỡ. Không xác nhận chuyển cảnh hoặc cú đớp trong phim. Test-assets SV001 SV019 SV020 SV067 SV036 và test-ocean đều qua. 11 đạt, 145 cần sửa/kiểm, 5 chờ nghe. Tiếp SV067 và SV019.

### BD-L001 · lô 1 tiếp SV067

- [#3](https://github.com/thuexemayhanoi/bian-daiduong/pull/3) đã gộp SV001 ở 9f3fd7d. Bổ sung đúng ảnh gốc chạy lại SV001 còn thiếu trong Git ở PR đó, sửa đường dẫn tương đối từ JSON.
- SV067 vòng 1 đạt. [Mẫu trước/sau, điểm, lệnh](ASSETS.md#qa-bd-l001--lô-1-phần-sv067). FAST CPU 3,857 s, 24 khung liên tiếp, đo thêm 48 khung. Hai râu chồng theo góc cuối, chưa có tốc độ đo tại chỗ. Đã qua test-assets SV067 SV019 SV020 SV036 SV001 và test-ocean. 12 đạt, 144 cần sửa/kiểm, 5 chờ nghe. Tiếp SV019, sau đó lô 2 SV020 SV036 SV069 BC030 SV051.

### BD-L001 · kết thúc lô 1 · SV019

- Vòng 1 (4,018 s) bổ sung nắp mang, tia vây và 10 cặp đốm theo thiết diện. Vòng 2 đặt mắt sâu hơn để giảm phần mống mắt lộ chính diện. FAST CPU 4.006 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv019). Cá đèn lồng 8 cm, mắt lớn, vây mỡ và hàng sáng đi cùng thân. Có viền sáng bụng, bóng mềm dưới mang, vây tách nền. Không thấy cắt hay đốm bay ra khi quẫy. Tia mảnh dễ mất khi thu nhỏ. Mẫu cấp họ, không định danh bằng hàng sáng.
- Đã qua test-assets SV019 SV020 SV036 SV067 SV001 và test-ocean. SV067 đã vào main qua [#4](https://github.com/thuexemayhanoi/bian-daiduong/pull/4), 6d35058. Hết lô 1, 13 đạt, 143 cần sửa/kiểm và 5 chờ nghe. Lô 2 bắt đầu với SV020.

### BD-L001 · lô 2 · SV020

- Vòng 1 (2,908 s) thêm màng và tia vây, mắt và đường hàm. Vòng 2 hạ sắc độ vùng khứu giác và tăng hắt bụng. Ảnh và 24 PNG SV019 sau tách hàm tính thiết diện giống từng byte so với lần duyệt. FAST CPU 2.99 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv020). Mẫu đực 25 mm, thon, mắt và vùng khứu giác riêng, không có cần hay đèn. Ánh viền lưng và hắt nhẹ dưới hàm giữ chi tiết vây. Đuôi quẫy ngang, không thấy xuyên hay cắt. Cần kiểm lại kích thước hiển thị khi đứng cạnh cá cái ở C17.
- Đã qua test-assets SV020 SV019 SV036 SV001 SV067 và test-ocean. SV019 đã vào main qua [#5](https://github.com/thuexemayhanoi/bian-daiduong/pull/5), 10d957b. 14 đạt, 142 cần sửa/kiểm và 5 chờ nghe. Tiếp SV036, SV069, BC030, SV051.

### BD-L021 · lô 2 · SV036

- Đợt sau kiểm kê. Vòng 1 (3,458 s) thay thân và vây, vòng 2 đưa máy gần hơn. Theo phương án Cooper, đầu đến mép mang sau 29,67%, đuôi cao 24,00%, vây lưng nhô 9,04% chiều dài. Đây là chọn lựa tạo hình trong các giả thuyết nêu ở hồ sơ. FAST CPU 3.467 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv036). Tái dựng giả thuyết 15 m. Năm khe mang mỗi bên bám thiết diện. Lưng xanh xám, bụng nhạt, bóng vây ngực rõ. Đuôi quẫy ngang, không cắt khung. Chỉ chấm bơi, miệng đóng và chưa có hoạt cảnh săn.
- Đã qua test-assets SV036 SV069 SV001 SV019 SV020 SV067 SV062 SV068 SV070 SV074 SV077 và test-ocean. SV020 đã vào main qua [#6](https://github.com/thuexemayhanoi/bian-daiduong/pull/6), 9270d3d. Cả 6 mẫu 3D BD-L001 đã đạt bài thử riêng.

### BD-L021 · lô 2 · SV069

- Vòng 1 (2,712 s) bỏ khối hàm rời và sửa chiều quạt đuôi. Vòng 2 thêm viền cằm bám thiết diện, hạ độ bóng. Tỉ lệ mô hình SV036/SV069 đo lại là 6:1. Hai đoạn xem song song, máy riêng từng con. FAST CPU 2.786 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv069). Cá voi tấm sừng 2,5 m minh họa, lưng thuôn, cằm liền thân, thùy đuôi ngang quạt lên xuống. Viền sáng lưng và bóng dưới gốc vây còn chi tiết. Không thấy xuyên hình. Chỉ gợi hàng tấm sừng, chưa thể đếm từ cảnh rộng.
- Đã qua test-assets SV036 SV069 SV001 SV019 SV020 SV067 SV062 SV068 SV070 SV074 SV077 và test-ocean. Tìm thấy hàm sideBend của SV068 bị bỏ khi dọn mô hình cũ. Đã khôi phục trước gộp và chạy lại toàn kho. 16 đạt, 140 cần sửa/kiểm, 5 chờ nghe. Tiếp BC030 và SV051.
- Chạy thêm `node engine/cine3d/tools/test-assets.mjs $(node -p "require('./engine/assets/catalog.json').map(s=>s.id).join(' ')")` qua 161 mã về kỹ thuật. Lệnh chỉ xác nhận cấu trúc SVG đối với AT001–005. Chưa chấm nghe.

### BD-L021 · lô 2 · BC030

- SV036 và SV069 vào main qua [#7](https://github.com/thuexemayhanoi/bian-daiduong/pull/7) ở 193abdd. BC030 sửa ba vòng, tách vỏ sò, làm mềm cạnh vỉa và tăng sáng lá. FAST CPU 5,734 / 6,576 / 6,747 s. [Trước/sau, điểm, lệnh](ASSETS.md#qa-bc030). Còn cạnh đa giác khi nhìn gần. Đã xem 24/24 khung thử, máy không chạm vỉa.
- Test 40 vỉa, 31 gốc lá bám đáy và chuyển động, hồi quy BC029 BC031 SV036 SV069, test-ocean và test-assets đủ 161 mã đều qua. 17 đạt, 139 còn sửa/kiểm và 5 chờ nghe. Tiếp SV051. Chi phí API 0.

### BD-L036 · lô 2 · SV051

- Vòng 1 (6,726 s) tay che mắt khi xoay. Vòng 2 thêm bọt và nâng mắt nhưng máy quá sát, kiểm khung báo 1,1284 và dừng trước khi xuất thời gian. Vòng 3 hạ góc và lùi máy. Kiểm mẫu tiết diện tay tách nhau trên 48 khung, trừ gốc chung. Tỉ lệ chỉ xét tương quan tạo hình. FAST CPU 6.835 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv051). Lưng gồ dạng đảo, tám tay tỏa quanh thân và bọt lượn ở chân tay. Mắt hổ phách tách nền suốt đường máy. Sáng rõ gờ lưng và giác bám, vùng bóng dưới mắt và tay vẫn còn sắc độ. Đầu tay sau mảnh. Bọt chỉ minh họa, chưa thử ghép với mặt nước BC031.
- Đã qua test-assets SV051 SV052 SV053 SV054 SV055 SV056 SV057 SV058 SV059 SV060 SV036 SV069 và test-ocean. BC030 đã vào main qua [#8](https://github.com/thuexemayhanoi/bian-daiduong/pull/8) ở 6746301. Đã chạy lại test-assets toàn kho. 18 đạt, 138 còn sửa/kiểm và 5 chờ nghe. Lô 3 tiếp SV024 PT018 NG003 BC031 SV021. Chi phí API 0.

### BD-L036 · lô 3 · SV024

- Vòng 1 (5,512 s) lộ giao tiết diện ở z=0,22 ngay khung 0. Vòng 2 chỉnh chỗ bám, màu da, vây và đường máy. Thử 121 mặt cắt dọc từ z=0,22 qua 48 tư thế, tám tay và hai xúc tu không chồng ở các mẫu. Áo chiếm 29,13% chiều dài dàn mẫu 8,8 m, không suy ra tỉ lệ cố định của loài. FAST CPU 5.508 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv024). Áo dài thuôn, vây sau tròn uốn được, mắt và hai chùy xúc tu tách rõ. Ánh viền dọc áo, bóng dưới tay và hốc mắt không mất chi tiết. Thước không che xúc tu. Từng giác bám vẫn nhỏ ở cảnh toàn. Chưa thử động tác chụp mồi.
- Đã qua test-assets SV024 SV025 SV006 SV007 SV008 SV031 SV051 SV036 SV069 và test-ocean. SV051 đã vào main qua [#9](https://github.com/thuexemayhanoi/bian-daiduong/pull/9) ở af2b330. Chạy lại test-assets toàn kho. 19 đạt, 137 còn sửa/kiểm, 5 chờ nghe. Lô 3 tiếp PT018 NG003 BC031 SV021. Chi phí API 0.

### BD-L036 · lô 3 · PT018

- Vòng 1 (4,747 s) sửa vỏ và buồm vuông. Vòng 2 (5,101 s) bịt đuôi và nối góc dưới buồm mũi, vải còn phẳng. Vòng 3 thêm màu đường may và uốn nếp. Kiểm mốc treo và biến dạng tại bảy tấm. Tỉ lệ xét tương quan kiểu brig ở hồ sơ, 30 m là quy ước, không khẳng định trùng một hiện vật. FAST CPU 4.924 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-pt018). Hai cột, sáu buồm vuông và buồm mũi tam giác. Đường may có sắc độ, bóng vải trên boong và nẹp đồng đọc được từ mũi sang mạn. Sóng vải nhẹ và thân lắc đều, không cắt mũi hay đỉnh cột. Dây nhỏ khó đọc từ xa. Chỉ duyệt ngoại hình minh họa.
- Đã qua test-assets PT018 PT011 PT017 PT019 PT020 PT021 PT022 SV024 SV051 và test-ocean. SV024 vào main qua [#10](https://github.com/thuexemayhanoi/bian-daiduong/pull/10) ở 54bca96. Đã chạy test-assets toàn kho. 20 đạt, 136 cần sửa/kiểm, 5 chờ nghe. Tiếp BC031 NG003 SV021. Chi phí API 0.

### BD-L036 · lô 3 · BC031

- PT018 đã vào main qua [#11](https://github.com/thuexemayhanoi/bian-daiduong/pull/11) ở a72a431. Mặt biển truyền thuyết hai vòng FAST CPU 4,760 / 5,363 s. Đã giảm sáng trời, thêm ba lớp bờ và phản chiếu gần đúng. Đã xem 24/24 khung thử. Chưa ghép tàu và Kraken. [Trước/sau, điểm và lệnh](ASSETS.md#qa-bc031).
- Test bước sóng theo thời gian và kiểm trạng thái sau tua lại, hồi quy BC020 BC021 BC026 BC030 PT018 SV051, test-assets 161 và test-ocean đều qua. 21 đạt, 135 cần sửa/kiểm, 5 chờ nghe. Tiếp NG003 SV021. Chi phí API 0.

### BD-L036 · lô 3 · NG003

- Vòng 1 (3,704 s) cố định chân, để vòng dây rủ và sửa phục trang. Vòng 2 (3,977 s) chỉnh ngón, cổ tay, quần và giày. Kiểm 97 tư thế ở chân và điểm nắm. FAST CPU 3.977 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-ng003). Sọc quần, khăn cổ, cổ tay áo và các vòng dây tách rõ. Viền mũ, tay áo và quần có vùng tối chuyển mềm, đọc được bàn tay trên dây khi xoay máy. Chỉ dùng trung/toàn cảnh minh họa, chưa mô phỏng co ngón hoặc lực căng dây.
- Đã qua test-assets NG001 NG002 NG003 NG004 NG005 NG006 NG007 NG008 NG009 NG010 PT018 SV024 và test-ocean. BC031 vào main qua [#12](https://github.com/thuexemayhanoi/bian-daiduong/pull/12) ở bee9092. Qua test-assets 161. 22 đạt, 134 cần sửa/kiểm, 5 chờ nghe. Tiếp SV021. Chi phí API 0.

### BD-L051 · cuối lô 3 · SV021

- Vòng 1 (3,628 s) dựng lại thân, vây và gờ cuống đuôi. Vòng 2 (3,708 s) làm dày vùng đầu, chỉnh đường miệng và ranh giới bụng. Đo chiều dài nghỉ và kiểm trục quẫy ở 49 tư thế. FAST CPU 3.708 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv021). Mẫu 4,25 m có năm khe mang mỗi bên, hai gờ cuống đuôi và đầu vây ngực sẫm. Bóng dưới vây và viền sáng sống lưng không lấn vùng bụng trắng. Không cắt vây trong cung máy thử. Thân còn cứng ở nhịp tăng tốc, chưa dùng cho cận cảnh há hàm.
- Đã qua test-assets SV021 SV036 SV069 SV024 SV026 SV027 và test-ocean. NG003 vào main qua [#13](https://github.com/thuexemayhanoi/bian-daiduong/pull/13) ở 3d940ed. Qua test-assets 161. 23 đạt, 133 cần sửa/kiểm, 5 chờ nghe. Lô 4 tiếp SV068 BC003 PT011 SV070 SV071. Chi phí API 0.

### BD-L051 · lô 4 · SV068

- Vòng 1 (5,861 s) dựng lại mõm, lớp lông và hai cặp chân. Vòng 2 (7,008 s) phá lặp đốm, đổi góc chân. Vòng 3 (7,268 s) làm tròn trán, thu ngón vào màng, nâng sáng chân sau. Kiểm trục quẫy ở 48 tư thế. FAST CPU 7.268 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv068). Mõm ngắn, hai khe mũi, râu, đốm từ màu đỉnh lưới và hai chân sau có màng. Bóng dưới cổ và chi trước có chuyển sắc, không mất chân sau vào nền. Góc ngang hai chi sau che nhau theo hướng nhìn. Chưa mô phỏng từng sợi lông, chỉ dùng cỡ vừa và xa.
- Đã qua test-assets SV068 BC003 SV021 SV069 BC004 BC005 BC030 BC031 SV070 SV071 và test-ocean. SV021 vào main qua [#14](https://github.com/thuexemayhanoi/bian-daiduong/pull/14) ở 0eac6bc.

### BD-L051 · lô 4 · BC003

- Bỏ hình nón và đáy kỹ thuật. Sửa lặp và vùng trắng phẳng. FAST CPU 2,128 / 2,065 / 1,762 s. [Ảnh, điểm và lệnh](ASSETS.md#qa-bc003). Sóng còn cách điệu, chưa kiểm ghép cùng cá mập.
- Qua test-assets 10 mã liên quan, test-ocean và test-assets 161. 25 đạt, 131 cần sửa/kiểm, 5 chờ nghe. Tiếp PT011 SV070 SV071 rồi BC018. Chi phí API 0.

### BD-L086 · lô 4 · PT011

- Vòng 1 (3,461 s) dựng lại phao có đai, tháp, buồng cầu. Vòng 2 (3,884 s) sửa hướng mũi và cửa nhìn, mép đuôi và viền sơn. Đối chiếu ảnh US Navy Electronics Laboratory ở Smithsonian Ocean. Cao thân và đường kính cầu so với dài phao xấp xỉ 1/4 và 1/6 trên ảnh, đo mô hình được 0,242 và 0,175. FAST CPU 3.884 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-pt011). Dải tối nổi trên thân sơn sáng. Bóng dưới thân và buồng cầu chuyển mềm, lan can mảnh đọc rõ nhất ở góc ngang. Giới hạn ở hình dáng ngoài theo ảnh, không khẳng định cấu hình chi tiết chuyến lặn.
- Đã qua test-assets PT011 PT012 PT018 SV068 SV069 SV070 SV071 SV072 BC018 và test-ocean. SV068 và BC003 vào main qua [#15](https://github.com/thuexemayhanoi/bian-daiduong/pull/15) ở c0e335f.

### BD-L086 · lô 4 · SV070

- Vòng 1 (4,528 s) đối chiếu ảnh nghiêng P. swirei ở University of Washington. Từ mõm tới sau bụng phồng khoảng 2/5 chiều dài và đuôi thon dần. Vòng 2 (3,651 s) sửa biên vây ngực và trán. Kiểm 49 tư thế để gốc hai màng không rời thân. FAST CPU 3.651 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv070). Vây ngực hình quạt, đuôi dài thuôn. Màng lưng sáng tách nền, vùng má và bụng không cháy khi xoay. Màu mô phỏng, chưa dựng nội tạng hoặc tán xạ dưới da vật lý.
- Đã qua test-assets PT011 PT012 PT018 SV068 SV069 SV070 SV071 SV072 BC018 và test-ocean. Cỡ mẫu 21 cm là quy ước dựng.

### BD-L086 · lô 5 · BC018

- PT011 SV070 SV071 đã vào main ở 83a7770 qua [#16](https://github.com/thuexemayhanoi/bian-daiduong/pull/16). BC018 FAST CPU qua ba vòng. 6,104 s · đá quá lớn, cỡ đều · 5,848 s · hạt mặt nền mịn hơn, còn dải đá xanh và đốm vuông · 5,947 s · giảm tương phản đá và làm mềm hạt lơ lửng. [Trước/sau, điểm, mặt cắt và lệnh](ASSETS.md#qa-bc018). Đèn rọi xiên giữ được vân nền và bóng tiếp xúc dưới cụm đá lệch trái. Ba góc đọc được chuyển từ lòng bồn ít gồ sang dốc ngoài rìa. Hạt trôi khó thấy ở vùng xa. Chỉ dùng cho cảnh cục bộ, không suy tọa độ, độ sâu hay độ dốc thật từ CGI.
- Qua test-assets 9 mã liên quan, 161 mã toàn kho và test-ocean. Mốc cũ của nhánh khi tách ở 83a7770 có 29 đạt, 127 cần sửa/kiểm, 5 chờ nghe. Chi phí API 0.

### Đồng bộ BC018 với main sau lô 7

- SV011–015 đã gộp qua [#20](https://github.com/thuexemayhanoi/bian-daiduong/pull/20), Ocean V1 sau gộp thành công ở e4a264a. Đã giữ các hồ sơ lô 5–7 khi đồng bộ [#17](https://github.com/thuexemayhanoi/bian-daiduong/pull/17).
- BC018 kiểm lại 5,481 s FAST CPU, ảnh và cả 24 khung trùng bản duyệt. Qua lại 9 mã liên quan, toàn bộ 161 mã kỹ thuật và test-ocean. [Lệnh và giới hạn](ASSETS.md#qa-bc018). Có 43 mã đạt trên nhánh tích hợp, 113 mã cần sửa hoặc kiểm và 5 chờ nghe. Tiếp SV016–018, SV022 và SV023.

### BD-L086 · lô 4 · SV071

- Vòng 1 (3,650 s) đối chiếu dáng lưng cong và phần sau thuôn khoảng một phần ba thân ở Hình 1 của Kobayashi và cộng sự (PLOS ONE, 2019). Dựng hai đôi chân xúc vệ, bảy đôi tấm coxa, ba đôi chân đuôi. Vòng 2 (4,504 s) sửa gốc râu, màu và đốt bụng. Kiểm quỹ đạo đầu chi trong 48 tư thế. FAST CPU 4.504 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv071). Đốt giáp và phần bụng tách nhờ bóng ở rãnh, râu và các chân rõ ở góc chéo, đôi lúc chồng theo hướng nhìn ngang. Chưa đủ chi tiết hiển vi để dùng làm khóa phân loại.
- Đã qua test-assets PT011 PT012 PT018 SV068 SV069 SV070 SV071 SV072 BC018 và test-ocean. Qua test-assets 161. Kết lô 4 có 28 đạt, 128 cần sửa/kiểm, 5 chờ nghe. Tiếp BC018 SV002 SV003 SV004 SV005. Chi phí API 0.

### Lô 5 · SV002

- 3,649 s dựng hàm chéo, vây tia · 3,980 s thu nhỏ chân răng và bổ sung gờ sọ. Theo ảnh nghiêng Monterey Bay Aquarium, phần đầu cao xấp xỉ hai phần năm chiều dài cá, mũi đến mang chiếm gần một phần ba. Mẫu dựng có chiều cao đầu khoảng 0,70 trên chiều dài 1,8. Lấy 11 tiết diện mỗi răng ở 96 tư thế cho khoảng hở nhỏ nhất giữa hai hàng khoảng 0,018 đơn vị. FAST CPU 3.98 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv002). Thấy cặp nanh dưới cong và đường hàm xéo qua góc chéo đến ngang. Viền lưng và bóng khoang miệng đọc được cùng lúc. Mặt da còn nhẵn hơn mẫu vật.
- Đã qua test-assets SV002 SV003 SV004 SV005 SV001 SV019 SV020 SV021 SV024 SV067 SV070 SV071 và test-ocean. Cỡ mẫu 15 cm do người dựng chọn.

### Lô 5 · SV003

- 2,340 s vây quạt và xoay ống mắt · 2,478 s chỉnh mép vòm và đế mắt · 3,607 s thu lỗ mũi, mở biên độ xoay, sửa dáng vây. Đối chiếu ảnh MBARI, vùng vòm ở khoảng một phần ba trước thân, hai lỗ mũi nhỏ ở phía trước và vây ngực rộng. Cả hai thấu kính nằm trong vòm qua 96 tư thế, bán kính chuẩn hóa lớn nhất 0,829. FAST CPU 3.607 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv003). Vòm sáng mềm, thấu kính xanh tách khỏi nền sọ, thấy ống xoay về trước rồi trở lại. Góc ngang hai mắt trùng hình chiếu. Chưa mô phỏng khúc xạ vật lý.
- Đã qua test-assets SV002 SV003 SV004 SV005 SV001 SV019 SV020 SV021 SV024 SV067 SV070 SV071 và test-ocean.

### Lô 5 · SV004

- 6,106 s dựng thân dài, hai hàng đốm · 5,371 s sửa râu lệch theo khung trước và tách nanh · 5,287 s làm liền gáy và thân. Giữ nhãn Stomiidae. Dùng dáng Aristostomias scintillans ở MBARI làm mẫu hình, đầu chiếm khoảng một phần sáu chiều dài, vây lưng và hậu môn cùng lùi sát đuôi. Kiểm 96 tư thế, khoảng hở lấy mẫu giữa hai hàng răng tối thiểu 0,008 đơn vị. Đoạn râu tự do ở dưới thân. FAST CPU 5.287 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv004). Viền trên tách thân tối khỏi nền, bóng dưới hàm còn chi tiết. Hai hàng quang quan và chấm đỏ dưới mắt đọc rõ ở ảnh gốc. Râu nhỏ dễ mất khi thu hình.
- Đã qua test-assets SV002 SV003 SV004 SV005 SV001 SV019 SV020 SV021 SV024 SV067 SV070 SV071 và test-ocean.

### Lô 5 · SV005

- 2,579 s dựng màng có nếp · 2,353 s sửa điểm tiếp giáp họng và giảm độ phồng · 2,486 s khớp tiết diện đầu và thân. Hình Eurypharynx cho thấy hàm khoảng một phần tư chiều dài tính cả đuôi uốn, mô hình khoảng 0,72 trên 2,94. Vây dài dọc thân, mắt nhỏ gần mõm. Qua 96 tư thế, gốc túi nằm trong họng và điểm sáng nằm tại đầu mút đuôi. FAST CPU 2.486 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv005). Màng túi có nếp theo hàm, bóng dưới họng và ánh viền lưng tách rõ. Đuôi roi có thể mờ khi thu nhỏ. Chưa kiểm tư thế phồng cực đại.
- Đã qua test-assets SV002 SV003 SV004 SV005 SV001 SV019 SV020 SV021 SV024 SV067 SV070 SV071 và test-ocean. Qua cả test-assets 161. Trên nhánh này có 32 đạt, 124 cần sửa/kiểm và 5 chờ nghe. BC018 đã qua QA riêng ở [#17](https://github.com/thuexemayhanoi/bian-daiduong/pull/17), chờ gộp. Tính cả BC018 là 33 đạt và 123 cần sửa/kiểm. Tiếp SV006–010. Chi phí API 0.

### Lô 6 · SV006

- 6,147 s dựng màng và cặp sợi · 6,050 s lùi máy, chỉnh chân tay · 6,211 s sửa hướng bề mặt vây. Theo ba ảnh MBARI, áo ngắn và màng xòe chiếm trên nửa chiều dài khi duỗi. Phần từ gốc đến ngọn tay dài xấp xỉ 1,01–1,19 đơn vị so với đoạn phía sau 0,81. Tám tay và hai sợi tách riêng. Khoảng hở tối thiểu giữa tay ở các tiết diện lấy mẫu là 0,035 đơn vị qua 96 tư thế. FAST CPU 6.211 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv006). Màng đỏ co mở, bóng ở các nếp và ánh bóng trên áo thay đổi theo góc nhìn. Hai sợi thu gom cùng thấy ở góc trước, một sợi khuất ở góc ngang. Chưa mô phỏng lộn màng tự vệ.
- Đã qua test-assets SV006 SV007 SV008 SV009 SV010 SV002 SV003 SV004 SV005 SV024 SV051 SV070 và test-ocean. SV002–005 vào main ở 416cbeb qua [#18](https://github.com/thuexemayhanoi/bian-daiduong/pull/18).

### Lô 6 · SV007

- 1,900 s áo trong, hai xúc tu và tám tay · 2,132 s tách gốc tay và tạo khối cơ quan · 2,111 s bo khối cơ quan và chỉnh sắc tố. Đối chiếu ảnh Galiteuthis phyllura trên trang Cranchiidae của MBARI. Đầu đến chót cặp xúc tu thu chiếm khoảng một phần ba dọc trục, áo dài vuốt nhọn với hai vây nhỏ ở cuối. Tám tay và hai xúc tu có khoảng hở tối thiểu 0,0049 đơn vị khi lấy mẫu 96 tư thế. FAST CPU 2.111 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv007). Viền áo trong thấy được trên nền lam và khối nội tạng sáng ở một phần ba trước áo. Không cháy quanh mắt. Tư thế ngang có chồng hình chiếu của tay. Chưa mô phỏng tán xạ và khúc xạ trong mô.
- Đã qua test-assets SV006 SV007 SV008 SV009 SV010 SV002 SV003 SV004 SV005 SV024 SV051 SV070 và test-ocean. Chỉ dùng để minh họa mẫu đã chọn trong họ Cranchiidae.

### Lô 6 · SV008

- 4,802 s dựng màng tám tay · 4,754 s giảm bán kính gốc tay sau khi phát hiện chồng lấn · 4,669 s sửa hướng vây, lùi máy. Theo ảnh Grimpoteuthis bathynectes của NOAA, chiều dài dọc trục phần sau gần 2/5, các tay uốn dài về trước. Áo tới gốc tay khoảng 0,83 đơn vị so với tay khoảng 1,05. Kiểm 96 tư thế, khoảng hở giữa tay nhỏ nhất đo trên các tiết diện tương ứng là 0,00645 đơn vị. FAST CPU 4.669 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv008). Bóng dưới đôi vây thay đổi liên tục theo nhịp quạt, màn giữa các tay sáng hơn nếp gấp, mắt và đầu tay tách nền. Một phần vây xa khuất sau áo ở góc nghiêng. Chưa thử bò sát đáy.
- Đã qua test-assets SV006 SV007 SV008 SV009 SV010 SV002 SV003 SV004 SV005 SV024 SV051 SV070 và test-ocean. Dáng và màu minh họa cấp chi.

### Lô 6 · SV009

- 3,083 s thân bè và vây sát đáy · 5,696 s nối môi, chỉnh mắt và thêm đốm. Ảnh MBARI ở biển Beaufort cho thấy thân trước phình rộng rồi giảm nhanh bề ngang sau vây ngực. Mẫu có bề ngang tối đa 0,822 trên chiều dài 1,83 và đuôi hẹp. Kiểm 288 vị trí gốc vây ngực và đuôi bằng tia từ hai phía ở 96 tư thế. FAST CPU 5.696 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv009). Màu xám tím có đốm sáng, cằm rộng, má liền da. Ánh viền trên lưng và bóng dọc mép hàm giữ rõ khối đầu. Đốm da còn hơi đều và mẫu thử chưa có ổ trứng.
- Đã qua test-assets SV006 SV007 SV008 SV009 SV010 SV002 SV003 SV004 SV005 SV024 SV051 SV070 và test-ocean. Giữ Psychrolutes ở cấp chi. Cá trên ảnh dài khoảng 18 cm, mẫu trong kho 29 cm, không đồng nhất hai cá thể.

### Lô 6 · SV010

- 2,389 s thay thân và vây dọc · 2,290 s nối đường môi, thu mắt và giảm biên độ vây. Đối chiếu ảnh Careproctus kamikawai của MBARI để chọn dáng trong họ Liparidae. Đầu tròn, thân thuôn về sau, vùng phình trước đến gốc vây dài khoảng một phần tư trục. Gốc cặp vây ngực và đuôi nằm trong thân ở 288 lần kiểm qua 96 tư thế. FAST CPU 2.29 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv010). Nền hồng không cháy trên lưng, thấy ánh bên và bóng dưới má. Vây ngực xòe, vây lưng và hậu môn theo sóng đuôi. Không mô phỏng đĩa bám hay hành vi đào bùn.
- Đã qua test-assets SV006 SV007 SV008 SV009 SV010 SV002 SV003 SV004 SV005 SV024 SV051 SV070 và test-ocean. Qua thêm test-assets toàn kho 161. Tổng trên nhánh 37 đạt, 119 cần sửa hoặc kiểm, 5 chờ nghe. BC018 riêng [#17](https://github.com/thuexemayhanoi/bian-daiduong/pull/17) chưa gộp. Tính cả nhánh đó có 38 mã đạt QA và 118 cần sửa hoặc kiểm. Lô kế SV011–015. Chi phí API 0.

### Lô 7 · SV011

- 3,373 s thay thân và đuôi · 3,479 s nối má, đổi thước và tư thế há miệng · 3,441 s neo răng và nối họng. Ảnh và hình nhìn ngang cho khoảng mõm tới mắt gần 15% chiều dài, mô hình 0,47/3,2. Năm khe mang mỗi bên. Kiểm chân của 40 chóp răng bằng tia ở tư thế cuối. Khe dọc nhỏ nhất giữa hai hàng 0,0544 đơn vị qua 96 tư thế. FAST CPU 3.441 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv011). Mõm dẹt, da hồng, đuôi dài lệch. Ánh lưng liên tục qua hai vây thấp và bóng dưới mõm vẫn thấy hàng răng. Hàm chỉ trượt nhẹ lúc bơi, chưa diễn lại toàn bộ pha bắt mồi.
- Đã qua test-assets SV011 SV012 SV013 SV014 SV015 SV016 SV002 SV003 SV004 SV005 SV006 SV007 SV008 SV009 SV010 SV021 SV071 và test-ocean. SV006–010 đã vào main ở 4fac659 qua [#19](https://github.com/thuexemayhanoi/bian-daiduong/pull/19).

### Lô 7 · SV012

- 2,703 s đặt lại đầu và bộ vây, sửa cắt đuôi · 2,842 s nối má, dựng mép mang · 2,742 s tăng tách nền và sửa chân răng. Sáu nếp mang mỗi bên nằm trước vây ngực. Thân dài, bề cao đoạn giữa xấp xỉ 7% dọc trục, vây lưng lùi vào phần ba sau theo hình nhìn nghiêng. 120 chóp răng kiểm chân bằng tia ở tư thế cuối, khe dọc nhỏ nhất 0,0568 qua 96 tư thế. FAST CPU 2.742 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv012). Rìa lưng sáng trên nền lam, bóng bên dưới từng nếp mang và gốc vây. Vây hậu môn và đuôi đổi hướng cùng thân. Nếp mang khá đều, không dùng thay hình giải phẫu.
- Đã qua test-assets SV011 SV012 SV013 SV014 SV015 SV016 SV002 SV003 SV004 SV005 SV006 SV007 SV008 SV009 SV010 SV021 SV071 và test-ocean.

### Lô 7 · SV013

- 13,000 s thay cụm, nền và lá mang · 9,873 s tăng kích thước tán, giảm số cạnh và đưa máy gần hơn. MBARI cho thấy nhiều cỡ ống và tán cong dài hơn đường kính miệng vài lần. Mẫu 23 ống có tán vươn khoảng 3,8 lần đường kính khi mở. Chiều cao 1,6 m tính cả đá. Khoảng hở nhỏ nhất giữa ống 0,0219 đơn vị ở 241 cao độ, gốc không dịch ở 96 tư thế. FAST CPU 9.873 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv013). Ánh tản trên ống trắng, bóng giữa các gốc và trên đá. Tán đỏ cong, có thể khuất một phần sau ống khác. Co tán giản lược, đá nền còn cạnh.
- Đã qua test-assets SV011 SV012 SV013 SV014 SV015 SV016 SV002 SV003 SV004 SV005 SV006 SV007 SV008 SV009 SV010 SV021 SV071 và test-ocean. Giữ Matrix nguyên vẹn.

### Lô 7 · SV014

- 5,935 s dựng lại giáp và mắt, thấy thân xuyên giáp · 5,991 s thu lõi và nối đốt đuôi · 6,088 s làm rõ mép giáp bằng bóng và giảm đèn bù. Đối chiếu thân bầu, mắt bên và râu phân đốt theo ảnh Bathynomus. Rộng tối đa xấp xỉ 0,87 trên chiều dài thân 1,96, không tính râu. 0,37 m trong preview đo trọn trục z có râu. Bảy giáp ngực, năm đốt bụng, bảy đôi chân. Hộp bao các bàn chân kề cùng bên cách tối thiểu 0,0256 đơn vị qua 96 tư thế. FAST CPU 6.088 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv014). Viền sáng và bóng dưới từng giáp, mắt đen tách trán, chân và râu cử động. Không còn mảng thân xuyên giáp như lượt đầu. Mẫu bước tại chỗ, chưa thử vùi bùn.
- Đã qua test-assets SV011 SV012 SV013 SV014 SV015 SV016 SV002 SV003 SV004 SV005 SV006 SV007 SV008 SV009 SV010 SV021 SV071 và test-ocean. Cần kiểm tiếp xúc và bóng trên nền thật khi ghép cảnh.

### Lô 7 · SV015

- 5,633 s thay mũ, thùy và 12 xúc tu · 6,080 s làm tròn mũ và tăng độ rõ đầu xúc tu. Đối chiếu hình Periphylla có mũ ngang rộng hơn chiều cao phần vòm. Mẫu rộng 0,91 trên chiều cao vòm 0,66, thước 22 cm đo cả xúc tu. Kiểm 12 xúc tu tại 39 tiết diện tương ứng qua 96 tư thế, khoảng hở nhỏ nhất đo được 0,0844 đơn vị. FAST CPU 6.08 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv015). Mũ trong có gờ và lõi đỏ, ánh rìa dịch liên tục, thấy bóng ở dưới các thùy. Xúc tu chồng hình chiếu lúc nghiêng. Chưa mô phỏng phát quang tự vệ hoặc khúc xạ.
- Đã qua test-assets SV011 SV012 SV013 SV014 SV015 SV016 SV002 SV003 SV004 SV005 SV006 SV007 SV008 SV009 SV010 SV021 SV071 và test-ocean. Qua thêm test-assets toàn kho. Trên nhánh có 42 mã đạt gồm 8 DH, 114 cần sửa hoặc kiểm, 5 chờ nghe. BC018 đạt riêng ở [#17](https://github.com/thuexemayhanoi/bian-daiduong/pull/17), chưa gộp. Tính cả nhánh đó có 43 đạt và 113 cần sửa hoặc kiểm. Lô kế SV016, SV017, SV018, SV022, SV023. API 0.

### Lô 8 · SV016

- 6,486 s thay đĩa và xúc tu · 14,606 s tăng sáng xúc tu dài. Chọn dáng Atolla wyvillei, 20 xúc tu ngắn và một xúc tu dài, khác A. reynoldsi. Dài nhất khoảng 1,76 trên đường kính chuông 1,12 đơn vị. Chiều cao minh họa 12 cm tính cả xúc tu. Khoảng hở tại 41 tiết diện tương ứng tối thiểu 0,092 qua 96 tư thế. FAST CPU 7.13 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv016). Chuông đỏ dẹt co theo nhịp, viền sáng nổi các gờ, thấy bóng lõi qua lớp ngoài. Xúc tu dài nằm trọn khung, có chồng hình chiếu lúc nghiêng. Chưa mô phỏng phát quang.
- Đã qua test-assets SV016 SV017 SV018 SV022 SV023 SV011 SV012 SV013 SV014 SV015 SV021 SV024 SV036 SV069 SV071 BC018 và test-ocean. Đã đồng bộ main sau [#17](https://github.com/thuexemayhanoi/bian-daiduong/pull/17) BC018 ở 1149e9d. Render kiểm lại SV016–018, 3 JPG và 72 PNG khớp từng byte sau đồng bộ.

### Lô 8 · SV017

- 10,905 s thay càng, tơ và giáp · 6,140 s sửa chân cuối và đèn · 9,126 s nới sợi tơ và phân vùng mai. Đối chiếu Kiwa hirsuta nhìn từ lưng. Mai 0,87 trên chiều dài khoảng 1,9 đơn vị tới đầu càng, cỡ hai phần năm như ảnh. Thước 14 cm tính cả càng. Ba đôi chân lớn, đôi cuối thu nhỏ. Hai càng có tổng 2.200 sợi. Hộp bao hai ngón mỗi càng cách tối thiểu 0,01198 qua 96 tư thế. FAST CPU 5.306 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv017). Đèn bù thấp giữ sắc ngà, thấy bóng các chân dưới giáp. Càng và chân lệch pha, hai chùm tơ vẫn tách khi xoay. Tơ mảnh còn lấp lánh ở đầu, bước tại chỗ.
- Đã qua test-assets SV016 SV017 SV018 SV022 SV023 SV011 SV012 SV013 SV014 SV015 SV021 SV024 SV036 SV069 SV071 BC018 và test-ocean. Chi phí API 0.

### Lô 8 · SV018

- 20,865 s thay vỏ, còn hở thân · 11,913 s đỡ vỏ bằng màng áo và sửa mặt · 11,651 s hạ vỏ, giảm đầu, sửa vảy. So ảnh Chrysomallon squamiferum, dạng vỏ thấp tròn gần bằng bề ngang chân, gờ xoắn quanh đỉnh. Chân rộng khoảng 0,88 và lõi vỏ 0,81 đơn vị. 276 vảy, qua 96 tư thế có ít nhất 1.138 đỉnh của vỏ nằm trong khối màng áo. FAST CPU 11.303 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv018). Vỏ tối có gân bắt viền sáng, bóng dưới mép vỏ và từng hàng vảy. Râu và chân chuyển động nhỏ tại chỗ, má còn đơn giản. Chỉ thể hiện biến thể vỏ tối.
- Đã qua test-assets SV016 SV017 SV018 SV022 SV023 SV011 SV012 SV013 SV014 SV015 SV021 SV024 SV036 SV069 SV071 BC018 và test-ocean. Chi phí API 0.

### Lô 8 · SV022

- 5,843 s dựng lại thân và vây, ranh giới dưới hàm bị gãy · 5,612 s hòa đường bụng và yên, giới hạn nội suy ở hai đầu thân sau lỗi đọc ngoài miền. Dáng đực với vây lưng cao lộ ra khoảng 0,49 trên chiều dài 2,72 đơn vị, vây ngực bản rộng, đốm sau mắt tách yên lưng. Kiểm tia hai chiều qua hai gốc vây ngực và gốc đuôi đạt 288/288 ở 96 tư thế. FAST CPU 5.612 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv022). Mảng mắt trắng và yên xám tách rõ trên da sẫm có phản quang. Bóng dưới chân vây giữ rõ đường bụng. Đuôi đập dọc, vây lưng đứng, biên mảng mắt còn hơi răng cưa khi nhìn sát.
- Đã qua test-assets SV016 SV017 SV018 SV022 SV023 SV011 SV012 SV013 SV014 SV015 SV021 SV024 SV036 SV069 SV071 BC018 và test-ocean. Chi phí API 0.

### Lô 8 · SV023

- 4,897 s dựng lại trán và hàm, thêm nếp da · 5,144 s hạ gù và buộc theo đường cong thân. Phần đầu tới mắt khoảng 0,80 trên chiều dài 2,93 đơn vị. Lỗ thở phía trước lệch trái. Kiểm 864/864 điểm bám qua 96 tư thế bằng tia hai chiều cho cặp vây, gốc đuôi và sáu gù. FAST CPU 5.144 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv023). Trán vuông, hàm dưới hẹp. Ánh lướt trên thân xám làm rõ nếp da, bóng phía dưới còn thấy mắt và mép hàm. Hàng gù đi theo đuôi, nhịp nếp da còn đều.
- Đã qua test-assets SV016 SV017 SV018 SV022 SV023 SV011 SV012 SV013 SV014 SV015 SV021 SV024 SV036 SV069 SV071 BC018 và test-ocean. Đã chạy thêm test-assets đủ 161 mã. Tính cả lô này có 48 đạt, 108 cần sửa hoặc kiểm, 5 chờ nghe. Tiếp theo SV025–029. API 0.

### Lô 9 · SV025

- 6,304 s dựng lại thân và vòng tay · 6,41 s nới vây, phát hiện tay giao xúc tu · 6,537 s đưa gốc xúc tu vào trong, giảm độ xoắn. Tham chiếu Te Papa, tám tay dài khác nhau (0,85–1,15 m), hai xúc tu cỡ 2,1 m tính cả chùy, 24 móc xoay trong hai hàng mỗi chùy. Mẫu 4,5 m có áo dọc trục chiếm 47,74%. Kiểm 110 tiết diện ngoài gốc chung qua 96 tư thế, khoảng hở giữa các ống tay tối thiểu 0,00469 đơn vị. Chưa kiểm riêng tiếp xúc giác hút. FAST CPU 6.537 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv025). Mắt tách rõ, nếp sáng trên áo đỏ và bóng giữa các tay, thấy đủ chiều dài khi quạt vây. Hai chùy có lúc chồng hình chiếu. Chuyển động móc chỉ minh họa, không kết luận mực chủ động điều khiển từng móc.
- Đã qua test-assets SV025 SV026 SV027 SV028 SV029 SV024 SV021 SV022 SV023 SV016 SV017 SV018 SV030 SV036 SV051 và test-ocean. Lô 8 vào main ở 9c76817 qua [#21](https://github.com/thuexemayhanoi/bian-daiduong/pull/21).

### Lô 9 · SV026

- 5,106 s thay thân, sọc, mang và đuôi · 5,152 s đổi nền, góc máy và thước · 5,148 s sửa gốc vây ngực và đèn viền. So hình FAO, cao thân 0,40 trên chiều dài 3,02 đơn vị, vây lưng đầu ở khoảng một phần ba tính từ mõm. Mười khe mang. 96 tư thế cho khoảng dịch ngang chóp đuôi 1,028 đơn vị. Độ đậm của sọc giảm theo tuổi, không dùng mẫu để xác định tuổi. FAST CPU 5.148 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv026). Mõm tù, mang có bóng hẹp, dải sáng lưng và bụng kem giữ được vằn khi đổi góc. Thùy đuôi trên dài có khía. Vằn hơi đều, chỉ minh họa cá còn hiện sọc.
- Đã qua test-assets SV025 SV026 SV027 SV028 SV029 SV024 SV021 SV022 SV023 SV016 SV017 SV018 SV030 SV036 SV051 và test-ocean. Chi phí API 0.

### Lô 9 · SV027

- 4,93 s dựng lại đầu và mắt · 4,774 s chỉnh độ cong vây và thước · 5,588 s đặt lại gốc vây, tăng tách nền. Chọn dáng trưởng thành, bờ trước gần thẳng, có khía giữa. Bề ngang phần đầu 24,71% chiều dài toàn mẫu, trong khoảng 23–27% tham khảo. Mười khe mang. Chóp đuôi dịch ngang 1,028 đơn vị qua 96 tư thế. FAST CPU 5.588 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv027). Ánh sáng xiên làm rõ sống đầu rộng, bóng dưới mắt bên và khía nông. Vây lưng cao cong, đuôi sau có lúc sẫm khi quay xa đèn. Tư thế bơi ngang, chưa thử bơi nghiêng kéo dài.
- Đã qua test-assets SV025 SV026 SV027 SV028 SV029 SV024 SV021 SV022 SV023 SV016 SV017 SV018 SV030 SV036 SV051 và test-ocean. Chi phí API 0.

### Lô 9 · SV028

- 3,965 s dựng mỏ liền, sửa hàm dưới · 3,863 s đổi đuôi và nền tối, vây hậu môn rõ hơn · 4,731 s tăng phản sáng mỏ và đổi gốc vây. Dáng trưởng thành với mỏ dài dẹt và không có vây bụng, thùy đuôi gần đối xứng. Tỉ lệ ngang trên cao ở tiết diện z≈1,14 là 2,99 trong mẫu. Đây là lựa chọn tạo hình theo dạng bầu dục dẹt. Dịch ngang chóp đuôi 0,778 đơn vị qua 96 tư thế. FAST CPU 4.731 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv028). Dải sáng bạc chạy trên mỏ liền thân. Vây và bóng cạnh bụng tách nền khi đuôi đổi hướng. Chóp mỏ rất mảnh khi nhìn chính diện, nên dùng thêm góc chéo.
- Đã qua test-assets SV025 SV026 SV027 SV028 SV029 SV024 SV021 SV022 SV023 SV016 SV017 SV018 SV030 SV036 SV051 và test-ocean. Chi phí API 0.

### Lô 9 · SV029

- 4,876 s dựng mỏ tròn, hai vây bụng và vây cờ · 5,128 s giảm gợn trên màng và đổi nền · 6,828 s đổi độ sáng mỏ, gốc vây và góc trên. Tỉ lệ ngang trên cao của mỏ ở z≈1,14 là 0,997. Hai vây bụng dài. Chiều cao vây cờ trong mẫu từ 0,115 khi cụp tới 0,606 khi mở, vượt chiều cao thân 0,336. Đo mở và khép ở 0, 1 và 1,96 giây trong cả hai động tác. Dịch ngang chóp đuôi 0,778 đơn vị. FAST CPU 6.828 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv029). Vây xanh mở rõ trên nền tối, mép lưng có bóng và phản sáng nhẹ, mỏ luôn trong khung. Thấy cả chu kỳ cụp, mở và cụp lại. Tia mảnh còn nhiễu nhẹ khi xoay, vây cụp chưa ép sát hẳn.
- Đã qua test-assets SV025 SV026 SV027 SV028 SV029 SV024 SV021 SV022 SV023 SV016 SV017 SV018 SV030 SV036 SV051 và test-ocean. Đã chạy thêm test-assets đủ 161. Tính cả lô này 53 đạt, 103 cần sửa hoặc kiểm, 5 chờ nghe. Kế tiếp SV030–034. Chi phí API 0.

### Lô 10 · SV030

- 5,012 s thay thân, vây và hàm, kiểm thấy hai hàng răng chạm nhau · 5,026 s sửa độ mở, chiều cao và điểm đặt răng. Cá 1,25 m, thân dài mảnh, đốm tối và chóp đuôi nhạt. Chiếu tia hai phía xác nhận 40 chân răng nằm trong hàm tương ứng. Khoảng hở dọc giữa các chóp đối ứng ít nhất 0,00978 đơn vị qua 96 tư thế. Biên độ ngang từ cực trị tới cực trị ở gốc đuôi 0,4425. FAST CPU 5.026 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv030). Hai vây lưng tách, hàm dưới nhô, vệt tối bên sườn còn rõ khi thân bạc hắt sáng. Bóng dưới hàm có chi tiết. Răng mảnh dễ mất nét ở cỡ nhỏ, nên dùng góc ba phần tư.
- Đã qua test-assets SV030 SV031 SV032 SV033 SV034 SV025 SV026 SV027 SV028 SV029 SV016 SV017 SV018 SV021 SV035 và test-ocean. Lô 9 vào main ở 3372714 qua [#22](https://github.com/thuexemayhanoi/bian-daiduong/pull/22). API 0.

### Lô 10 · SV031

- 20,728 s gắn vòng lên lưới, vượt ngân sách FAST ở 229.504 tam giác · 15,599 s giảm đa giác từng giác hút, thưa vòng theo nghiên cứu. Chọn H. lunulata, mẫu 11 cm theo trục áo tới tay, khác sải tối đa. Khoảng 60 vòng phản xạ xanh, tám tay quanh miệng. Đo 116 tiết diện tương ứng ngoài gốc chung trong 96 tư thế, khe nhỏ nhất giữa các tay kề nhau 0,01826 đơn vị. Phép đo không bao gồm giác hút. FAST CPU 15.599 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv031). Vòng xanh viền nâu bám theo da khi tay cuộn. Tách được hai hàng giác sáng cả trong bóng. Một số tay chồng hình chiếu ở góc ngang. Chỉ dựng trạng thái cảnh báo, chưa mô phỏng đổi sắc.
- Đã qua test-assets SV030 SV031 SV032 SV033 SV034 SV025 SV026 SV027 SV028 SV029 SV016 SV017 SV018 SV021 SV035 và test-ocean. Chi phí API 0.

### Lô 10 · SV032

- 6,557 s dựng giáp, mắt, càng gập, chân, quạt đuôi và chỉnh cỡ khung. Chọn tôm bọ ngựa công O. scyllarus cỡ 18 cm theo trục mẫu, hai mắt trên cuống có đai giữa, hai chùy, ba đôi chân bò, sáu đốt bụng. Qua 96 tư thế, khe dọc nhỏ nhất giữa hộp bao chùy và chân bò 0,2641 đơn vị, độ dịch chùy trái theo trục thân 0,1388. FAST CPU 6.557 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv032). Hắt sáng trên đốt giáp và mắt, vẫn phân biệt các chi đỏ dưới bụng. Cử động mắt lệch pha. Râu mảnh và chân phía xa có lúc khuất. Không dùng để định thời cú đánh.
- Đã qua test-assets SV030 SV031 SV032 SV033 SV034 SV025 SV026 SV027 SV028 SV029 SV016 SV017 SV018 SV021 SV035 và test-ocean. Chi phí API 0.

### Lô 10 · SV033

- 8,279 s sửa mũ, bốn góc, tua và chiều cao khung · 8,355 s giảm sáng đường viền và tăng độ liền của tua. Mẫu nhỏ 28 cm tính cả tua đang thu. Bốn cụm có chín tua mỗi góc, khoảng cách hai gốc kề khoảng 8 cm, phù hợp xu hướng hình 3. Bốn nhóm sáu mắt cách các góc. Đo 31 độ sâu đầu mỗi bó ở 96 tư thế, khoảng hở ngang bảo thủ giữa các sợi kề nhau từ 0,00291 đơn vị. Không suy ra tuổi hay chiều dài khi duỗi. FAST CPU 8.355 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv033). Chuông trong, dịu sáng ở nếp gấp, đọc được cấu trúc bên trong khi co. Các bó tua tách rõ ở góc chéo, có chồng hình chiếu và răng cưa ở sợi mảnh. Không đổ bóng đặc qua mô trong.
- Đã qua test-assets SV030 SV031 SV032 SV033 SV034 SV025 SV026 SV027 SV028 SV029 SV016 SV017 SV018 SV021 SV035 và test-ocean. Chi phí API 0.

### Lô 10 · SV034

- 10,841 s thay da và dựng gai, môi chưa nối cằm · 12,666 s nối cằm, chỉnh màu màng vây và nắp mang · 14,892 s làm dày gốc vây, hạ độ sáng đốm và hòa sắc hốc mắt. Chọn S. verrucosa, 32 cm, miệng lớn chếch lên, 13 gai trong màng lưng. Nhịp mang và vây nhỏ khi nghỉ. Qua 96 tư thế, khe ngang hai hộp bao vây ngực từ 0,5005 đơn vị, góc xoay vây trái thay đổi 0,2536 rad. FAST CPU 14.892 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv034). Rãnh mắt và bóng dưới môi giữ được độ nổi khi quay. Da sần nâu xám có vệt đỏ, gốc vây dày. Các đốm quanh vây còn đều, có đường nối mảnh ở chính giữa môi. Chỉ dùng cho góc toàn thân.
- Đã qua test-assets SV030 SV031 SV032 SV033 SV034 SV025 SV026 SV027 SV028 SV029 SV016 SV017 SV018 SV021 SV035 và test-ocean. Đã chạy thêm test-assets đủ 161. Tính cả lô này 58 đạt, 98 cần sửa hoặc kiểm, 5 chờ nghe. Kế tiếp SV035 SV037 SV038 SV039 SV040. Chi phí API 0.

### Lô 11 · SV035

- 6,35 s bỏ đốm rời, nối vây với thân uốn, thêm hàm thở · 6,43 s bổ sung hàng răng trong và nâng góc máy. Mẫu 0,95 m theo moray xanh G. funebris, màu do lớp nhầy, khe mang nhỏ, không có vây chẵn. Dao động ngang gốc đuôi 0,8015 đơn vị từ cực trị tới cực trị. 50 chân răng minh họa nằm trong hàm, khe dọc giữa các chóp đối ứng từ 0,01581 qua 96 tư thế. FAST CPU 6.43 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv035). Vệt sáng mảnh chạy dọc khúc uốn ô liu, bóng dưới cằm giữ màu, mép lưng liền. Ở góc chéo đọc được chữ S và nhịp thở. Lỗ mũi dạng ống còn nhỏ ở cỡ toàn.
- Đã qua test-assets SV035 SV037 SV038 SV039 SV040 SV030 SV031 SV032 SV033 SV034 SV041 SV042 SV046 SV050 SV051 và test-ocean. Lô 10 đã gộp qua [#23](https://github.com/thuexemayhanoi/bian-daiduong/pull/23) tại b7f98cc. API 0.

### Lô 11 · SV037

- 6,554 s dựng thân, đuôi và bốn mái chèo, phát hiện khe răng âm 0,0151 · 6,202 s thêm 12 răng khẩu cái, thu mắt, sửa chân và chiều dài răng sau, độ mở hàm. Mẫu 10 m. Đuôi dọc có thùy dưới dài hơn suy từ Prognathodon. 74 chân răng gắn trong hàm. Qua 96 tư thế, gốc đuôi quét ngang 0,3173 đơn vị, khe dọc giữa các chóp đối ứng từ 0,03049. Khoảng cách dọc thân giữa hộp bao hai cặp chi từ 0,9780. FAST CPU 6.202 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv037). Mép vây tối tách khỏi bụng sáng, thấy rõ hai thùy đuôi, mắt và răng trên nền miệng đỏ sẫm. Khi lia máy, vây xa có lúc khuất. Răng trong chỉ nên minh họa ở góc chéo.
- Đã qua test-assets SV035 SV037 SV038 SV039 SV040 SV030 SV031 SV032 SV033 SV034 SV041 SV042 SV046 SV050 SV051 và test-ocean. Chi phí API 0.

### Lô 11 · SV038

- 5,586 s dựng trán rộng, hàm răng và đuôi ngang · 6,927 s giảm vằn da và bỏ mảng đỏ ở mõm · 6,8 s bo tròn mặt trước đầu. Mẫu Livyatan 14 m. Từ bản lề tới mõm xấp xỉ 21% chiều dài, đối chiếu hộp sọ khoảng 3 m. Mỗi bên 9 răng trên và 11 dưới. Kiểm 40 điểm gắn. Qua 96 tư thế gốc đuôi lên xuống 0,3229 đơn vị, khe dọc chóp răng từ 0,02964. FAST CPU 6.8 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv038). Sáng dịu trên trán, còn chi tiết ở bụng và gốc vây. Hàm, răng hai bên đọc rõ từ góc ba phần tư. Nhìn thẳng còn một nếp nhỏ trước trán. Đuôi ngang mỏng khi máy ngang tầm.
- Đã qua test-assets SV035 SV037 SV038 SV039 SV040 SV030 SV031 SV032 SV033 SV034 SV041 SV042 SV046 SV050 SV051 và test-ocean. Chi phí API 0.

### Lô 11 · SV039

- 5,82 s nối giáp vào thân ngắn cao, thêm hai cặp lưỡi xương và làm lộ mắt · 7,599 s thu mống mắt, sửa phép đo nhận nhầm hàm trên với dưới. Dunkleosteus 3,5 m theo ước tính thân ngắn. Đuôi lệch thùy là giả định. 96 tư thế có khoảng hở dọc giữa hộp bao lưỡi xương từ 0,01528 đơn vị, hai cặp vây cách dọc thân từ 0,1898, gốc đuôi quét ngang 0,3838. FAST CPU 7.599 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv039). Bóng ở rãnh giáp và hốc mắt vừa đủ nổi khối, cạnh cắt sáng tách trên nền miệng. Các đường giáp và lưỡi xương còn giản lược ở góc cận. Đuôi quét đều, thân trước ổn định.
- Đã qua test-assets SV035 SV037 SV038 SV039 SV040 SV030 SV031 SV032 SV033 SV034 SV041 SV042 SV046 SV050 SV051 và test-ocean. Chi phí API 0.

### Lô 11 · SV040

- 5,194 s thay cổ, mõm, chân chèo và đuôi ngắn, ghi nhận khe răng âm 0,04155 · 7,376 s thu mắt, chỉnh chân răng, độ dài răng sau và độ mở miệng. Liopleurodon 6 m. Chuyển động ngoại suy từ nghiên cứu plesiosaur khác chi. 82 chân răng trong hàm. Qua 96 tư thế đuôi dịch ngang 0,0990 đơn vị, khe dọc chóp răng từ 0,03490 và hai cặp chi cách dọc thân từ 0,3872. FAST CPU 7.376 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv040). Bụng sáng nâng rõ khối cổ, mặt dưới chân chèo vẫn có sắc xanh. Nhịp hai cặp chân lệch nhau, góc ngang dễ khuất mép chân xa. Hai hàm mảnh còn răng cưa ở cỡ nhỏ.
- Đã qua test-assets SV035 SV037 SV038 SV039 SV040 SV030 SV031 SV032 SV033 SV034 SV041 SV042 SV046 SV050 SV051 và test-ocean. Đã chạy thêm test-assets đủ 161. Tính cả lô này 63 đạt, 93 cần sửa hoặc kiểm, 5 chờ nghe. Kế tiếp SV041 SV042 SV043 SV044 SV045. API 0.

### Lô 12 · SV041

- 8,031 s hạ vòm sọ, thay hàm và răng, tăng sải cặp chân sau. Kronosaurus 9 m. Hộp sọ chiếm khoảng 1/5 chiều dài, cổ ngắn. 70 chân răng minh họa trong hàm. Qua 96 tư thế, khe chóp đối ứng từ 0,04142 đơn vị, hai hộp bao cặp chân cách dọc thân từ 0,36962. Đuôi quét ngang tổng 0,08175. FAST CPU 8.031 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv041). Có viền lưng, bóng vây gần còn phân sắc với bụng, hàng răng trên rõ từ góc hông. Vây trước quét xuống trước cặp sau. Hông thẳng có lúc che vây xa.
- Đã qua test-assets SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV046 SV047 SV048 SV049 SV050 SV051 và test-ocean. Lô 11 đã gộp qua [#24](https://github.com/thuexemayhanoi/bian-daiduong/pull/24) tại 3c350c8. API 0.

### Lô 12 · SV042

- 6,818 s dựng cổ dài uốn nhẹ và vây lệch pha, sửa trục hàm và răng sau khi test kỹ thuật cho khe âm 0,01713. Elasmosaurus 10 m. Cổ hơn nửa thân theo mẫu có 72 đốt cổ, dùng cung liên tục nghiêng tối đa 0,148 rad. Khớp mũi với cổ sai lệch dưới 0,00001 đơn vị qua 96 tư thế. 42 chân răng gắn trong hàm, khe từ 0,00503. Hai cặp chi cách dọc thân từ 0,25926. Đuôi quét ngang tổng 0,05319. FAST CPU 6.818 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv042). Đầu đi theo cung cổ liền vai. Viền cổ xanh tách nền, dưới cổ có dải sáng, mặt dưới chân giữ màu. Vây gần thu sát thân giữa đoạn. Mắt và răng nhỏ trong cảnh toàn.
- Đã qua test-assets SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV046 SV047 SV048 SV049 SV050 SV051 và test-ocean. Chi phí API 0.

### Lô 12 · SV043

- 7,119 s kéo dài mõm, hạ vây lưng, dựng hai cặp chi hẹp và đuôi bất đối xứng. Shonisaurus 15 m, minh họa hàm có răng theo phát hiện ở Nevada. Dáng vây lưng và đuôi là giả thuyết. 84 chân răng nằm trong hàm. 96 tư thế cho khe chóp từ 0,02457 đơn vị và khoảng cách dọc thân hai cặp chi từ 1,35742. Đuôi quét ngang tổng 0,21850. FAST CPU 7.119 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv043). Bụng sâu có bóng chuyển dần sang vây và mõm, hai chi sau dài vẫn tách đuôi khi góc máy đổi. Răng mảnh khó đọc ở góc sau.
- Đã qua test-assets SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV046 SV047 SV048 SV049 SV050 SV051 và test-ocean. Chi phí API 0.

### Lô 12 · SV044

- 7,984 s mở rộng hốc mắt, kéo mõm, thu vây sau, uốn đầu và viền sau vây trước. Temnodontosaurus 8 m, đường kính mắt mô phỏng gần 26 cm. Đầu vây mềm có phần nhô. Tác dụng giảm ồn là giả thuyết. 118 chân răng trong hàm. Qua 96 tư thế, khe chóp từ 0,02438 đơn vị, hai cặp chi cách dọc thân từ 1,32999. Đuôi quét ngang tổng 0,27924. FAST CPU 7.984 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv044). Đuôi đổi hướng liên tục, mắt sáng trên viền sẫm. Mặt dưới mõm vẫn đọc được răng và mảng tối. Mép lượn vây khá nhỏ ở góc ngang, thước đã cách khỏi mõm.
- Đã qua test-assets SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV046 SV047 SV048 SV049 SV050 SV051 và test-ocean. Chi phí API 0.

### Lô 12 · SV045

- 8,084 s kéo dài thân, tạo đuôi ngang nhỏ, chân sau gập có ngón, lỗ mũi và răng má có múi phụ. Basilosaurus isis 17 m. Hai chi sau tiêu giảm, mỗi bên minh họa ba ngón rõ, không đạp bơi. 44 chân răng nằm trong hàm, thêm 48 múi nhỏ. Qua 96 tư thế, khe giữa chóp chính từ 0,00739 đơn vị, đuôi quét đứng tổng 0,44409. Khe giữa hai cặp vây N/A vì chỉ có cặp vây trước. FAST CPU 8.084 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv045). Sóng dọc bụng chạy ra đuôi ngang, lưng có dải sáng, bụng đổ bóng mềm, miệng rõ trên nền xanh. Chân sau đi theo thân, cần cận cảnh riêng để thấy ngón.
- Đã qua test-assets SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV046 SV047 SV048 SV049 SV050 SV051 và test-ocean. Test-assets đủ 161 đã qua. Tính cả lô này 68 đạt, 88 cần sửa hoặc kiểm, 5 chờ nghe. Kế tiếp SV046 SV047 SV048 SV049 SV050. API 0.

PR [#25](https://github.com/thuexemayhanoi/bian-daiduong/pull/25) đã gộp. Đã fetch và so cây main dea3e41 với bản kiểm. SV051 đã đạt, giữ nguyên.

### Lô 13 · SV046

- 6,839 s mở rộng hộp sọ, hạ cổ, làm mặt ngoài răng dẹt, quạt hai cặp chi lệch pha và dời thước. Pliosaurus, mốc 10 m, tham chiếu hộp sọ dài khoảng 2,4 m. Chọn 27 răng mỗi bên hàm dưới để minh họa, không suy ra đầy đủ số răng sống từ ổ răng. 112 chân răng nằm trong hàm ở tư thế kiểm cuối. Trong 96 tư thế, khe chóp từ 0,03873 đơn vị, hai cặp chi cách dọc thân từ 0,49042. Đuôi quét ngang tổng 0,12041. FAST CPU 6.839 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv046). Mõm và hai dải răng tách rõ trên nền miệng tối. Ánh xiên trên cổ, bụng chuyển màu dưới vây. Cặp sau quạt trễ, che một phần đuôi khi nhìn ngang. Răng nhỏ ở góc xa.
- Đã qua test-assets SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV051 SV052 và test-ocean. Chi phí API 0.

### Lô 13 · SV047

- 5,957 s đưa 117 chóp về một hàng giữa hàm dưới, vây đuôi trên dài hơn dưới · 8,788 s nối các chóp lộ bằng chân xoắn để tránh cảm giác răng rời. Helicoprion, mốc 5 m. Đối chiếu CT IMNH 37899 có vòng đường kính 23 cm với 117 chóp trên 3¼ vòng. Dựng đường xoắn tăng dần, phần lớn nằm khuất. Kích thước tương đối, thân và vây là diễn giải. Trong 96 tư thế, khe dọc tới vòm miệng từ các chóp cao hơn y = −0,17 tối thiểu 0,05827 đơn vị, hai cặp vây cách dọc thân từ 0,95584. Đuôi quét ngang tổng 0,25658. FAST CPU 8.788 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv047). Nhìn nghiêng thấy cung răng sáng trong vùng miệng sẫm. Ánh lưng dịu và bóng dưới vây giữ sắc xanh. Hàm và cung răng cùng quay, cần cận cảnh nếu muốn chỉ từng răng.
- Đã qua test-assets SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV051 SV052 và test-ocean. Chi phí API 0.

### Lô 13 · SV048

- 6,375 s ghép mắt sát sọ, dựng nắp mang, dịch vây lưng ra sau và thêm răng nanh. Phép đo khe chóp âm −0,00301 · 7,825 s mở góc hàm tối thiểu lên 0,369 rad và kiểm lại. Xiphactinus audax, mốc 5 m, thân thoi đuôi chẻ. Cặp nanh nổi bật và hàm chếch lên. 62 chân răng nằm trong hàm ở tư thế kiểm cuối. Qua 96 tư thế, khe chóp từ 0,01414 đơn vị, hai cặp vây cách dọc thân từ 0,57141. Đuôi quét ngang tổng 0,35782. FAST CPU 7.825 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv048). Miệng hướng lên, răng trước nổi trên khoang miệng tối. Vệt sáng hông liên tục tới đuôi, dưới nắp mang vẫn rõ bóng. Đuôi đảo ngang trong khung. Tia vây mảnh khó thấy ở cỡ nhỏ.
- Đã qua test-assets SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV051 SV052 và test-ocean. Chi phí API 0.

### Lô 13 · SV049

- 6,177 s thêm gờ mai mềm, mỏ quặp, chi trước có tiết diện dày và biên độ quạt lớn hơn chi sau. Archelon, mốc 4 m, sải danh định xấp xỉ 3,7 m ở tư thế duỗi. Bề mặt da là diễn giải. Khe giữa răng N/A do mỏ không răng. Qua 96 tư thế, mỏ dưới cách mặt phẳng z = 2,446 ở gốc móc từ 0,03446 đơn vị. Hai cặp chi cách dọc thân từ 0,93284. Đuôi quét ngang tổng 0,05713. FAST CPU 6.177 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv049). Viền mỏ sáng tách khỏi họng, mai có gờ thấp bắt sáng, bóng chi trước đổi dần trên bụng. Lúc nhìn đúng ngang chi gần trùng đường mai rồi quạt xuống.
- Đã qua test-assets SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV051 SV052 và test-ocean. Chi phí API 0.

### Lô 13 · SV050

- 5,95 s làm mõm tù, răng hình nón có chóp mòn, thêm hàng trong và đuôi đứng thùy dưới dài. Thalassotitan atrox, mốc 9 m, tham chiếu sọ khoảng 1,4 m. Mức mòn minh họa. 70 chân răng trong hàm ở tư thế kiểm cuối. Qua 96 tư thế, khe chóp từ 0,02608 đơn vị, hai cặp chi cách dọc thân từ 0,97430. Đuôi quét ngang tổng 0,38018. FAST CPU 5.95 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv050). Mõm rộng và ngắn, răng nổi trên miệng tối, bụng sáng hơn vây. Viền lưng ổn định tới khi đuôi đảo chiều, không mất đầu hoặc đuôi. Vết mòn chỉ đọc rõ ở cỡ gần.
- Đã qua test-assets SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV051 SV052 và test-ocean. Test-assets đủ 161 đã qua. Tính cả lô này 73 đạt, 83 cần sửa hoặc kiểm, 5 chờ nghe. Kế tiếp SV052 SV053 SV054 SV055 SV056. API 0.

PR [#26](https://github.com/thuexemayhanoi/bian-daiduong/pull/26) đã gộp. Đã so cây main aca27e9 với bản kiểm. Lô 14 dùng đơn vị sân khấu, nhãn truyền thuyết. Độ chói P1–P99 đo trên 24 khung gốc sau khi loại nền theo tổng độ lệch RGB so với góc trái trên, ngưỡng 12.

### Lô 14 · SV052

- 8,592 s dựng da và giáp liền dọc trục uốn, mở hàm riêng, bỏ bóng nền giả · 8,25 s thu thân, thay nhịp giáp xen kẽ, giảm phản sáng trên vảy. Leviathan theo Job 41, hàm có răng và các hàng vảy áp sát. Biên độ và màu minh họa. 96 tư thế cho hành trình ngang chóp đuôi 1,91879 đơn vị, khe chóp răng từ 0,03152. Độ chói P1–P99 trong khoảng 29,4–177,2. FAST CPU 8.25 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv052). Bóng các phiến chuyển liên tục khi đuôi quét ngang. Răng sáng tách nền miệng tối, không cắt đuôi. Đầu che một phần thân khi nhìn dọc.
- Đã qua test-assets SV052 SV053 SV054 SV055 SV056 SV051 SV057 SV058 SV059 SV060 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 và test-ocean. Chi phí API 0.

### Lô 14 · SV053

- 9,5 s dựng sáu cổ uốn, 12 chân, 3 cung răng mỗi đầu · 10,945 s tạo lớp đá xói, vân thân và chỉnh đèn bù · 13,513 s chỉnh gờ mắt và chiều dài răng để đọc được viền hàm. Scylla theo Odyssey XII. 18 cung với 234 răng minh họa. Qua 96 tư thế, tâm vòng cuối mỗi cổ khớp đầu trong sai số 0,00001. Khoảng cách các tâm đầu và mõm sau khi trừ đường kính bao riêng còn ít nhất 0,10013 đơn vị. Đầu thứ nhất rướn 0,33190. Độ chói P1–P99 từ 27,3 đến 178,4. FAST CPU 13.513 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv053). Góc chính diện đọc đủ sáu đầu, bóng cổ di chuyển trên thân, chân còn tách khỏi đá. Hướng chéo có che khuất tự nhiên. Cần cận cảnh để đếm hàng răng.
- Đã qua test-assets SV052 SV053 SV054 SV055 SV056 SV051 SV057 SV058 SV059 SV060 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 và test-ocean. Chi phí API 0.

### Lô 14 · SV054

- 4,546 s tạo mặt nước có độ sâu và biên mờ, đo vị trí đỉnh lưới thay cho ma trận tĩnh · 4,629 s giảm ánh gương và nhiễu dọc vách xoáy · 7,492 s phá nhịp dải bọt, thêm 387 giọt theo pha trào. Charybdis theo Odyssey XII, nén thời gian để thử hình. Qua 96 tư thế, y ở tâm đổi từ −1,27120 tới −0,24006 đơn vị. Kiểm bán kính tăng trên các tia lấy mẫu và độ trong suốt toàn mép. Độ chói P1–P99 từ 60,9 đến 215,7. FAST CPU 7.492 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv054). Đỉnh sóng và bọt sáng quanh lõi sẫm, mép chuyển mềm. Nhìn từ cao không lộ mặt dưới. Chu kỳ trào rồi hút đọc được, vẫn còn tính lặp.
- Đã qua test-assets SV052 SV053 SV054 SV055 SV056 SV051 SV057 SV058 SV059 SV060 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 và test-ocean. Chi phí API 0.

### Lô 14 · SV055

- 10,118 s khép vòng rắn với đầu mút ở giữa hai hàm · 9,331 s đưa trục đuôi về giữa mõm · 11,034 s làm trơn đoạn chuyển hướng sau miệng và đo thêm tám tiết diện. Jörmungandr cuộn vòng theo Gylfaginning. Qua 96 tư thế, điểm lưng mẫu thay đổi độ cao 0,77428 đơn vị. Tia dọc từ mút đuôi chạm hai hàm ở mọi tư thế. Khe hẹp nhất kể cả mẫu quanh đầu đuôi 0,03149. Độ chói P1–P99 từ 75,8 đến 178,7. FAST CPU 11.034 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv055). Lớp giáp bắt sáng dọc vòng uốn, mặt bụng chuyển bóng. Miệng giữ đuôi khi thân nhấp nhô, góc cao thấy trọn vòng. Đuôi mảnh ở sát miệng.
- Đã qua test-assets SV052 SV053 SV054 SV055 SV056 SV051 SV057 SV058 SV059 SV060 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 và test-ocean. Chi phí API 0.

### Lô 14 · SV056

- 2,904 s dựng thân liền và hai tay bơi, dùng biến thể đuôi chẻ, lùi máy · 3,058 s bo đỉnh đầu, hạ đèn bù và đổi cung máy qua chính diện. Ningen, truyền thuyết mạng. Chọn biến thể vây đuôi theo ghi chép trên web. Qua 96 tư thế, đầu vây đuôi dịch 0,45551 đơn vị theo trục z, khoảng cách hộp bao hai tay từ 0,48089. Độ chói P1–P99 từ 82,2 đến 205,3. FAST CPU 3.058 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv056). Đã có khoảng trống trên đầu. Mặt trắng giữ sắc lam trong bóng, đọc được hai mắt và miệng. Tay quạt nhẹ, đuôi gập theo thân. Nét mặt nhỏ khi nhìn nghiêng.
- Đã qua test-assets SV052 SV053 SV054 SV055 SV056 SV051 SV057 SV058 SV059 SV060 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 và test-ocean. Test-assets đủ 161 đã qua. Tính cả lô này 78 đạt, 78 cần sửa hoặc kiểm, 5 chờ nghe. Kế tiếp SV057 SV058 SV059 SV060 SV061. API 0.

### Lô 15 · SV057

- 5,666 s dựng đầu trọc và vai nổi giữa bọt nước, giữ đường chân trời · 6,632 s hạ phản sáng, phá nhịp đều của các vòng sóng. Umibōzu theo tranh Nhật. Quan sát 96 tư thế cho hành trình đầu từ −0,11758 đến 0,11760 theo y, mắt mẫu cách đỉnh sóng ít nhất 0,91144 đơn vị. Độ chói P1–P99 từ 25,8 đến 225,5. FAST CPU 6.632 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv057). Viền xanh nhạt tách vai khỏi nước. Bóng dưới cằm chuyển theo nhịp nhô lên. Đỉnh sóng và mắt vẫn có chi tiết. Chỉ thử phần trên mặt biển và một mảng sóng cục bộ.
- Đã qua test-assets SV057 SV058 SV059 SV060 SV061 SV052 SV053 SV054 SV055 SV056 SV051 SV062 SV063 SV064 SV065 SV066 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 và test-ocean. Chi phí API 0.

### Lô 15 · SV058

- 5,995 s dựng tám tay uốn với 240 giác hút bám theo tiếp tuyến, đổi khung máy · 7,505 s giảm nhiễu ở vân da đỏ. Akkorokamui ở vịnh Uchiura. Dùng bạch tuộc Thái Bình Dương để tham chiếu giải phẫu. Chưa đối chiếu bản kể tiếng Ainu. Qua 96 tư thế, chóp tay mẫu y từ −0,15890 đến 0,82547. Khoảng hở giữa các tay từ 0,08703 đơn vị ở 28 tiết diện mẫu sau màng gốc. Độ chói P1–P99 từ 35,8 đến 185,4. FAST CPU 7.505 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv058). Đỏ cam tách nền xanh. Bóng dưới đầu và giữa các tay vẫn cho thấy vân da, vòng giác hút sáng vừa. Các tay che một phần nhau theo góc nhìn chính diện, máy giữ trọn đầu và chóp tay.
- Đã qua test-assets SV057 SV058 SV059 SV060 SV061 SV052 SV053 SV054 SV055 SV056 SV051 SV062 SV063 SV064 SV065 SV066 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 và test-ocean. Chi phí API 0.

### Lô 15 · SV059

- 7,406 s dựng rồng có trục uốn liền, vảy, phiến lưng, hai râu và hai hàm. Bakunawa nuốt trăng theo tư liệu Panitan. Màu lam và sừng theo tranh minh họa, vây và râu là lựa chọn tạo hình. Qua 96 tư thế, chóp đuôi x từ −1,00999 đến 1,00916, khe răng hai hàm từ 0,04083 đơn vị. Độ chói P1–P99 từ 50,2 đến 206,2. FAST CPU 7.406 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv059). Sống lưng và sừng bắt sáng, vảy giữ màu trong bóng. Hai hàm và chóp đuôi trong khung suốt cú quét. Râu chiếu lên răng khi nhìn ngang.
- Đã qua test-assets SV057 SV058 SV059 SV060 SV061 SV052 SV053 SV054 SV055 SV056 SV051 SV062 SV063 SV064 SV065 SV066 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 và test-ocean. Chi phí API 0.

### Lô 15 · SV060

- 12,468 s thêm tám tay với 240 giác hút, khe mang và đuôi đứng, đo được khoảng hở âm −0,01323 giữa hai tay · 11,001 s giãn gốc tay, thu bề ngang và lùi điểm bắt đầu cuộn. Lusca, chọn dị bản hiện đại đầu cá mập theo hồ sơ. Bản tổng hợp về Andros có cả mực hoặc bạch tuộc và rồng. Nguồn công viên chỉ xác nhận địa điểm hố xanh. Qua 96 tư thế, chóp tay mẫu y từ −0,95252 đến −0,78760. Khe giữa các tay từ 0,07375 đơn vị ở 28 tiết diện sau gốc. Kiểm thêm tia dọc về phía bụng và hàm tại sáu vị trí mỗi tay. Độ chói P1–P99 từ 38,7 đến 182,0. FAST CPU 11.001 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv060). Bụng nhạt và gờ lưng tách khỏi nền. Bóng tay dưới bụng rõ, khe mang còn nét. Góc chéo có chồng hình giữa các tay. Không thấy cắt hàm hoặc đuôi.
- Đã qua test-assets SV057 SV058 SV059 SV060 SV061 SV052 SV053 SV054 SV055 SV056 SV051 SV062 SV063 SV064 SV065 SV066 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 và test-ocean. Chi phí API 0.

### Lô 15 · SV061

- 7,34 s gắn đảo có đường bờ vào lưng cá voi, đặt chín đá bếp, dựng hàm và đuôi gập dọc. Aspidochelone theo dị bản cá voi đảo. Tia kiểm 132 đỉnh đường bờ gặp lưng và kiểm chín điểm tựa đá bếp. Qua 96 tư thế, khoảng hở vây chèo từ 1,52341 đơn vị, y đuôi từ −0,04419 đến 0,04674. Độ chói P1–P99 từ 37,8 đến 195,3. FAST CPU 7.34 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv061). Vây và đuôi giữ trong khung. Ánh xiên làm rõ gờ bờ đất và bóng ở chân đá. Bếp nguội chỉ đọc rõ từ góc cao, không có lửa.
- Đã qua test-assets SV057 SV058 SV059 SV060 SV061 SV052 SV053 SV054 SV055 SV056 SV051 SV062 SV063 SV064 SV065 SV066 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 và test-ocean. PR #27 đã gộp tại 72c6f85. Test-assets đủ 161 đã qua. Tính cả lô này 83 đạt, 73 cần sửa hoặc kiểm, 5 chờ nghe. Kế tiếp SV062 SV063 SV064 SV065 SV066. API 0.

Đã đối chiếu main b90bf79 sau PR #28. Lô 16 thử hình SV062–066, giữ nhãn Truyền thuyết cho bốn mã đầu. Các số khoảng cách đo bằng đơn vị mô hình.

### Lô 16 · SV062

- 5,955 s dựng dáng cá voi ngửa đầu giữ miệng mở, đuôi quạt dọc · 10,037 s giảm tốc khép hàm. 96 tư thế mở hàm 0,026–1,186 rad, khe dọc trục nửa trước nhỏ nhất 0,102. P1/50/99 độ chói 28/103/213 trên vùng khác nền của 24 khung. FAST CPU 10.037 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv062). Hàm luôn rõ khi xoay. Nếp cằm ấm, vòm miệng có bóng chuyển, viền bụng tách nền. Lúc nhìn thẳng, hàm che thân. Chưa có mặt nước và cá mồi.
- Đã qua test-assets SV062 SV063 SV064 SV065 SV066 SV061 SV057 SV058 SV059 SV060 SV052 SV053 SV054 SV055 SV056 SV051 SV067 SV068 SV069 SV070 SV071 SV072 SV073 SV074 SV075 SV076 SV077 SV078 SV079 SV080 và test-ocean. Chi phí API 0.

### Lô 16 · SV063

- 8,975 s dựng vòi cuộn, tai vây, khoen má và vảy nổi, nới khung · 8,846 s thu đuôi, sửa vòi, phát hiện khe răng âm −0,0075 · 20,94 s rút ngắn răng, mở hàm. 96 tư thế, khe răng tối thiểu 0,0264. Mẫu đuôi dao động ngang −0,476 đến 0,476. P1/50/99 độ chói 52/119/187. FAST CPU 20.94 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv063). Sống lưng vàng và nếp vòi sáng rõ trên nền lam, bóng dưới hàm vẫn hiện răng. Vòi che một phần mắt ở góc chính diện.
- Đã qua test-assets SV062 SV063 SV064 SV065 SV066 SV061 SV057 SV058 SV059 SV060 SV052 SV053 SV054 SV055 SV056 SV051 SV067 SV068 SV069 SV070 SV071 SV072 SV073 SV074 SV075 SV076 SV077 SV078 SV079 SV080 và test-ocean. Chi phí API 0.

### Lô 16 · SV064

- 8,236 s tạo thân dài liền, sừng phân nhánh, râu và vảy nổi, chỉnh máy · 19,212 s tăng khoảng hở hai hàm. 96 tư thế, khe răng từ 0,0009 lên tối thiểu 0,0211. Đuôi quét ngang −0,870 đến 0,869. P1/50/99 độ chói 40/98/200. FAST CPU 19.212 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv064). Sừng ngà bắt sáng, các lớp vảy xanh có bóng mềm. Đầu, đuôi đều lọt khung khi uốn chữ S. Râu có lúc chiếu ngang răng.
- Đã qua test-assets SV062 SV063 SV064 SV065 SV066 SV061 SV057 SV058 SV059 SV060 SV052 SV053 SV054 SV055 SV056 SV051 SV067 SV068 SV069 SV070 SV071 SV072 SV073 SV074 SV075 SV076 SV077 SV078 SV079 SV080 và test-ocean. Chi phí API 0.

### Lô 16 · SV065

- 6,182 s dựng lại áo, tóc, cánh tay có khớp, đầu xoay, đuôi vảy chẻ hai thùy uốn dọc. 96 tư thế, biên độ mẫu đuôi theo chiều đứng −0,274 đến 0,413. Khe nhỏ nhất giữa bàn tay và áo 0,639. P1/50/99 độ chói 16/87/191. FAST CPU 6.182 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv065). Áo chàm kín, đai và vòng tay màu đồng. Bóng búi tóc có chuyển sắc, viền đuôi xanh rõ. Vai che gốc đuôi ở góc thẳng, góc nghiêng tách rõ. Mặt cách điệu.
- Đã qua test-assets SV062 SV063 SV064 SV065 SV066 SV061 SV057 SV058 SV059 SV060 SV052 SV053 SV054 SV055 SV056 SV051 SV067 SV068 SV069 SV070 SV071 SV072 SV073 SV074 SV075 SV076 SV077 SV078 SV079 SV080 và test-ocean. Chi phí API 0.

### Lô 16 · SV066

- 14,095 s uốn đuôi lệch pha cho 22 con, chỉnh máy và ánh sáng · 9,388 s thêm cận một cá thể · 14,331 s sửa mõm nhô, mắt, họng, vảy và nắp mang. 96 tư thế × 231 cặp, khoảng cách nhỏ nhất giữa hộp bao trong hệ đàn 0,0964. Góc đổi hướng −0,211 đến 0,290 rad. P1/50/99 độ chói 52/122/201. FAST CPU 14.331 s. [Trước/sau, điểm và lệnh](ASSETS.md#qa-sv066). Bụng bạc giữ chi tiết, bóng dưới nắp mang và viền lưng xanh tách nền. Toàn đàn lọt khung, vài con che nhau theo hướng nhìn. Góc thứ sáu kiểm riêng mắt và mõm.
- Đã qua test-assets SV062 SV063 SV064 SV065 SV066 SV061 SV057 SV058 SV059 SV060 SV052 SV053 SV054 SV055 SV056 SV051 SV067 SV068 SV069 SV070 SV071 SV072 SV073 SV074 SV075 SV076 SV077 SV078 SV079 SV080 và test-ocean. Chi phí API 0.

Các phân vị trên dùng Y′ Rec.709 thang 0–255, tổng chênh RGB với góc nền ≥12, 24 PNG. Đỉnh kênh 228/231/228/232/232 theo thứ tự mã. Lô 16 đạt tại máy, sau gộp dự kiến 88 đạt (gồm 8 DH đã có), 68 cần xử lý, 5 chờ nghe. Tiếp SV072–SV076.

## Lô 01 — phim dài (21/12/2026)
- Các ID BD-L001, BD-L021, BD-L036, BD-L051, BD-L086. Chỉ phim dài, giữ ID và Matrix; không đăng YouTube.
- BD-L001: 3 đoạn hình 1080p/30fps đã kiểm và 57 câu giọng Thiện Minh đã tổng hợp. Run 50731266343 thất bại tại cú pháp fade=d=.5; sửa 0.5, thử filtergraph cục bộ thành công, chạy lại. Chưa có MP4 cuối/QA.
- Cập nhật Matrix sau khi có kết quả lô. Không lưu liên kết hoặc nội dung Drive riêng tư trong repo công khai.


## 2026-12-21 — Long pilot lot 01, BD-L021 render checkpoint
- BD-L001 master rendered and technically verified; editorial review pending (see docs/qa/BD-L001.md).
- BD-L021 measured narration: 130 lines, 603.52 s natural-speed, exact VieNeu v3 Turbo Thiện Minh. Run 50732169379 succeeded.
- CPU plate render adapter built for SV036 / SV069 / XP001 / BC030, with camera movement and rig animation. Input plate resolution 960×540 at 15 fps; intended output 1920×1080 at 30 fps with scaling. CGI draft review pending. No claim of photorealism. Will edit against actual voice timing and check final loudness, cues, and duration.
- Matrix unchanged until 5 master films delivered. No YouTube publication.


## 2026-12-21 — lot 01, film 02 rendered master
# BD-L021 — long film 02
Technical PASS / editorial review HOLD.

- Matrix 14:00; actual 14:00, 1920×1080 @ 30 fps, 25,200 frames. H.264/AAC, Vietnamese subtitles.
- Source CGI plates 960×540 at 15 fps, 26 distinct motion plates and 114 edits; source plates repeated and upscaled. Not photorealistic. Draft morphology, full editorial listening, and final 15-gate QA not yet approved.
- VieNeu v3 Turbo Thiện Minh, 130 lines, tempo 0.81 for the 14-minute target; −14.5 LUFS, −2.7 dBTP; 207 SRT cues, ordered and non-overlapping. Full master decode passed.
- CPU plate render run 50733501484 and composite render run 50733871366 (success); summed measured plate render seconds 330.3; narration run 50732169379 (success), narration 204.03 s; measured audio post 52.78 s, edit 44.97 s. USD 0 API. Sum across jobs is not elapsed wall time.
- 243,782,952 bytes; SHA256 d955c524a88d28c56485dca29c86ae61198a478c15933f17ecf33c90ad5c2398.
- Master delivered separately; thumbnail/SRT/SEO/QA JSON stored privately, no private storage links in Git. No MP4 committed and not published.
- BD-L036 voice complete (100 lines), 11:00 audio at −14.5 LUFS, −2.8 dBTP; motion plates running in workflow 50734124795. Other pilot voices measured; no masters yet.
- Lot 01: 2/5 masters, Matrix remains unchanged until 5 deliverables.


## 2026-12-21 — quy tắc bàn giao phim dài và khôi phục qua phiên mới
- Áp dụng AGENTS.md mới: chỉ phim dài, từng phim, MP4 riêng trong chat; Drive chỉ SEO/SRT/thumbnail/JSON, không MP4. Bản mobile 01 (17,14 MB) và 02 (18,09 MB) đã render/full decode và gửi lại trong chat, lưu riêng Library. Bản master 1080p vẫn giữ; chưa xác minh phản hồi người xem/QA biên tập.
- BD-L036: 4 job render plate run 50734124795 success, voice và audio 11:00 đã tạo; chưa master. Đọc docs/LONG_FORM_CHECKPOINT.md để bắt đầu đúng checkpoint. Đợi lệnh tiếp theo, không tạo phim đồng thời.
- Lô 01: 2/5 master đã giao, Excel chưa đánh dấu hoàn thành. Không đăng YouTube.


## 2026-12-21 — lô 01, phim 03 đã render và giao bản xem
# BD-L036 — phim dài 03, Kraken
TECHNICAL PASS / EDITORIAL REVIEW HOLD (21/12/2026).

- Matrix 11:00; thực tế 11:00, 19.800 frame 1920×1080/30 fps H.264/AAC; nguồn plate 960×540/15 fps upscale/duplication, không phải native 1080p60/30.
- 92 shot, 15 plate động CGI trong 20 plate đã render; loại kraken2, legend1–3, ship2 vì mép biển hoặc lỗi khung. Đồ họa 7 loại; cảnh Kraken gắn nhãn TRUYỀN THUYẾT · CGI, cảnh mực thật và bối cảnh được ghi CGI MINH HỌA. 8 still chương và 2 mẫu mobile đã xem; không phải duyệt toàn bộ khung/hình thái/lời thoại.
- Voice VieNeu-TTS v3 Turbo Thiện Minh, 100 dòng, tempo 0.81; 161 cue SRT theo thứ tự, không chồng; −14.5 LUFS, −2.8 dBTP, nhạc nền gốc tổng hợp, SFX underwater_rumble, suspense_drone, bubble_drift, metal_creak, sonar_ping, reveal_sting và ducking. Full decode master và mobile PASS.
- Render 50734124795 SUCCESS, tổng thời gian 20 plate 575,4 s CPU (tổng job, không phải wall time), voice 50732589634 SUCCESS (174,5 s), phối âm 48,24 s, dựng + encode + kiểm tra 122,22 s. API USD 0.
- Master 204136809 bytes, SHA256 21ded1638e0eae2ec2b9a906cecd9e6765deac0bebef03654c3d359fa64b8df1. Mobile 20960887 bytes, 960×540, 660,01 s, SHA256 a85a9f764463f18582aad43d346678813d0da9586fa606f21f05c8e01728cbc2. Master lưu riêng; mobile đã gửi trong chat.
- 5 tệp hồ sơ SEO/TXT/JSON, SRT, thumbnail, QA JSON đã xác minh trong thư mục riêng; không MP4 trên Drive/GitHub. Chưa xuất bản và chưa có phản hồi xác nhận xem/tải của chủ dự án.
- Hạn chế: CGI cách điệu, lặp lại những đoạn motion ngắn, chưa chân thực; vẫn HOLD nghiệm thu biên tập/nghe toàn bộ, QA hình thái và cổng xuất bản.

- Lô 01: 3/5 master đã render/giao bản xem; chưa sửa Excel cho tới khi đủ 5. Bước kế tiếp BD-L051 (chỉ khi có lệnh tiếp).

## 2026-12-21 — BD-L051 phim 04, render đang bắt đầu
- Khôi phục TTS 110 câu, voice run 50732589634 artifact 17408513912, 497,76 s tốc độ gốc, CPU 175,91 s. Chuẩn bị 25 plate CGI theo kịch bản: SV021, SV068, SV066, BC003, BC001; không tiếp xúc, không máu me, nhãn CGI minh họa. Mẫu hải cẩu SV068 không phải hải cẩu lông mao Cape, không gọi cảnh là quan sát Seal Island. Workflow CPU pilot-render-04.yml. Chưa MP4, chưa giao, chưa cập nhật Excel.

## 2026-12-21 — lô 01, phim 04 đã render và giao bản xem
# BD-L051 — phim dài 04, Cá mập trắng và chiến thuật phục kích ngoài khơi
TECHNICAL PASS / EDITORIAL REVIEW HOLD (21/12/2026).

- Matrix 13:00; thực tế 13:00, 23.400 frame 1920×1080/30 fps H.264/AAC; nguồn plate 960×540/15 fps upscale/duplication, không phải native 1080p30.
- 107 shot, 24 plate động CGI trong 25 plate đã render; loại reef2 do góc rạn có nguy cơ gây hiểu nhầm. Đồ họa 9 loại. Cảnh CGI có nhãn; mô hình SV068 là hải cẩu tham chiếu Phoca vitulina, không phải hải cẩu lông mao Cape. Cảnh minh họa hướng tiếp cận, không tiếp xúc/không máu me và không tái hiện địa điểm/sự kiện Seal Island. Nguồn NOAA Fisheries, Martin et al. (2005), PubMed Central PMC8790382.
- Voice VieNeu-TTS v3 Turbo Thiện Minh, 110 dòng, tempo 0.755 để đạt 13:00; 167 cue SRT theo thứ tự, không chồng; −14.4 LUFS, −2.5 dBTP. Nhạc nền gốc tổng hợp, SFX underwater_rumble, suspense_drone, bubble_drift, sonar_ping, reveal_sting và ducking. Full decode master và mobile PASS; 9 still chương, 3 mẫu mobile kiểm; chỉnh phụ đề FontSize 17 MarginV 24 để không che đồ họa.
- Render 50742148159 4 job SUCCESS, tổng thời gian 25 plate 291,5 s CPU (tổng job, không phải wall time); voice 50732589634 SUCCESS 175,91 s; phối âm 52,07 s; dựng + encode + QA 126,78 s + xuất lại mobile 102,91 s. API USD 0.
- Master 242039474 bytes, SHA256 31e801cc143730924d186930d09e9b507ecf8b41114eead3526a00d7512aac96. Mobile 23009361 bytes, 960×540, 780,01 s, SHA256 e868284504b2334d644d9e4347327611b2c98007fbb843aa767403d908b427d5. Master lưu riêng; mobile đã gửi trong chat.
- 5 tệp hồ sơ SEO/TXT/JSON, SRT, thumbnail, QA JSON đã xác minh trong thư mục riêng; không MP4 trên Drive/GitHub. Chưa xuất bản và chưa có phản hồi xác nhận xem/tải của chủ dự án.
- Hạn chế: CGI cách điệu, lặp lại đoạn motion ngắn; giọng đã giảm tốc, chưa nghe/duyệt toàn bộ; vẫn HOLD nghiệm thu biên tập, QA hình thái và cổng xuất bản.

- Lô 01: 4/5 master đã render/giao bản xem; chưa sửa Excel cho tới khi đủ 5. Bước kế tiếp BD-L086 (chỉ khi có lệnh tiếp).

## 2026-12-21 — BD-L086 phim 05, bắt đầu render
- TTS 86 câu từ run 50732589634 artifact 17408174596, 398,96 s tốc độ gốc, CPU 303,60 s. Chuẩn bị 24 plate CGI theo kịch bản: PT011, SV070, SV071, BC018, BC003. Thiết bị chiếu sáng ở môi trường hadal; cá ốc mô hình, amphipod mô hình tách mốc độ sâu/mẫu báo cáo, không gán cho Challenger Deep. Workflow CPU pilot-render-05.yml. Chưa có master, chưa giao, chưa đổi Excel.

## 2026-12-21 — lô 01, phim 05 đã render và giao bản xem
# BD-L086 — Rãnh Mariana: Điều gì sống ở nơi sâu nhất đại dương?

Thứ tự 05, lô 01. TECHNICAL PASS / EDITORIAL REVIEW HOLD (21/12/2026). Không duyệt đăng.

- Matrix 9:00; thực tế 9:00, 16.200 frame 1920×1080/30 fps H.264/AAC; nguồn plate 960×540/15 fps upscale và duplication. Không phải native 1080p30.
- 75 shot, 23 plate CGI cung cấp chuyển động camera/rig trong 24 plate đã render; loại dark0 gần như trống. 9 thẻ thông tin. Các cảnh mô hình tàu Trieste, cá ốc và amphipod chỉ minh họa, không phải hiện vật hay footage thám hiểm thật. Mẫu cá ốc thu 6.898–7.974 m; mẫu amphipod Sirena Deep 10.500 m, không gán cho Challenger Deep. Xem research/BD-L086.md.
- VieNeu-TTS v3 Turbo Thiện Minh, 86 dòng, tempo 0,86, 134 cue SRT có thứ tự không chồng. Nhạc nền gốc tổng hợp và hiệu ứng underwater_rumble, suspense_drone, bubble_drift, sonar_ping, reveal_sting với ducking. −14,5 LUFS, −2,8 dBTP. Master/mobile full decode PASS. 8 still chương và 6 mẫu mobile kiểm; phụ đề FontSize 17 MarginV 24.
- Run render 50744658043 SUCCESS; tổng 24 plate 238,3 s CPU (không phải wall time); voice 50732589634 SUCCESS 303,60 s, artifact 17408174596; phối âm 47,52 s, dựng/encode/QA 103,32 s. API USD 0.
- Master 153870343 bytes, SHA256 43f6c7765d4e1f144020759372082be6fe649e2dc5d62a742189bafa2b8e08d5. Mobile 12708223 bytes, 960×540, 540,01 s, SHA256 732b3396c17c0510e23c7afca7f8ed4aa5b02a1ee11c285358f21e8d335e79b5. Master và mobile lưu riêng; bản mobile giao trong chat. Chưa có xác nhận tải/xem từ chủ dự án.
- 5 tệp SEO TXT/JSON, SRT, thumbnail 1280×720, JSON QA đã xác minh trong thư mục riêng của phim. Không MP4 trong Drive/GitHub.
- Hạn chế: CGI cách điệu, sử dụng lại plate ngắn, giọng giảm tốc; nguồn 540p15; cần duyệt hình thái, nguồn/lời dẫn, nghe và xem đầy đủ. Không gọi đạt 15-gate QA, chưa công bố.

## Lô 01 — checkpoint bàn giao 5/5, chờ duyệt
- 5 master và 5 bản mobile đã tạo, lưu riêng trong ChatGPT Library và giao trong chat; chưa có xác nhận nghiệm thu/tải-xem của chủ dự án. Tổng thời lượng thực tế 55:28,3 (57:00 kế hoạch; BD-L001 thiếu 1:31,7, vẫn trong 8–15 phút).
- Matrix `matrix/MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO1.xlsx` cập nhật chính xác 5 hàng 5/25/40/55/90, ghi M=HOLD (có nguồn cụ thể, chờ rà soát đầy đủ), N=QA, O=HOLD, run/QA, phí API ghi nhận 0 USD, phút render CPU thực đo nếu có, thời lượng thực và ghi chú. BD-L001 thiếu tổng phút render nguồn; giữ trống. Sheet QA và checkpoint thêm checkpoint A21:D25; giữ 100 phim dài, 150 Shorts và các sheet khác không đổi; không có dữ liệu YouTube D7/D14. Kiểm tra ZIP/XLSX mở được, xác minh 34 giá trị cập nhật ở đúng 5 dòng, toàn bộ các tab và validation cũ giữ nguyên, thay đúng 3 thành phần XML (sheet2, sheet6, workbook calc settings).
- Không mở lô 02/Shorts, không đăng YouTube nếu chưa có chỉ thị và đánh giá pilot. Bước kế tiếp: chủ dự án duyệt/tải xem năm phim; rà soát toàn bộ âm thanh, phụ đề, hình thái/nguồn và phương án chỉnh sửa, sau đó trình duyệt xuất bản và đo D7/D14 nếu được phép. Không dựng lại phim đã giao chỉ vì đổi phiên.

## 21/12/2026 — Chủ dự án yêu cầu tiếp lô 02
- Đã nhận chỉ thị mở lô 02, chỉ dựng từng bản phim dài để duyệt, vẫn HOLD QA biên tập pilot, chưa có số liệu D7/D14, không công bố hay tự chạy hàng loạt. Lô 02 gồm 06 BD-L002 (12 phút), 07 BD-L003 (13), 08 BD-L004 (11), 09 BD-L005 (14), 10 BD-L006 (9). Giữ nguyên Matrix (lô gốc và lô giao khác nhau).
- BD-L002: nghiên cứu MBARI/Australian Museum/NOAA/Smithsonian, kịch bản 128 câu, kế hoạch 9 chương, workflow TTS Thiện Minh CPU. Chưa master, chưa giao. Bắt đầu render CGI tham chiếu SV002. Không sửa workbook cho tới khi đủ năm phim của lô.

## Lô 02 — 1/5 phim đã giao bản xem
# BD-L002 — Cá răng nanh: Bộ hàm đáng sợ của vùng biển tối

Thứ tự 06, lô 02. TECHNICAL PASS / EDITORIAL REVIEW HOLD (21/12/2026). Không duyệt đăng.

- Matrix 12:00; thực tế 12:00, 21.600 frame 1920×1080/30 fps H.264/AAC; nguồn plate 960×540/15 fps upscale và duplication, không phải native 1080p30.
- 98 shot, 24 plate động CGI trong 26 plate đã render; loại water0 và water1 vì gần như trống. 12 thẻ đồ họa. Mô hình SV002 là cá răng nanh trưởng thành cách điệu; sơ đồ hốc đón nanh không theo tỷ lệ; cá/giáp xác và ROV tham chiếu, không phải cảnh săn hay ROV Ventana thật. Xem research/BD-L002.md. Hình ảnh có nhãn CGI.
- VieNeu-TTS v3 Turbo Thiện Minh 128 câu, tempo 0,857; 196 cue SRT có thứ tự, không chồng. Nhạc nền tổng hợp gốc và SFX underwater_rumble, suspense_drone, bubble_drift, sonar_ping, reveal_sting; ducking. −14,5 LUFS, −2,7 dBTP. Full decode master và mobile PASS. Kiểm 9 still chương, 6 mẫu mobile, thumbnail; phụ đề burn-in FontSize 17 MarginV 24.
- Render 50750626383, 26 plate (4 artifact), tổng thời lượng render theo log từng job 206,9 s CPU; voice 50750501605, artifact 17416383975, 349,60 s; phối âm 55,70 s; dựng/encode/QA 138,74 s (không bao gồm các clip encode trước checkpoint). API USD 0.
- Master 207152110 bytes, SHA256 59095ceeb28c1f44b66917c6dc37fb4224d8c3ea328d0888496b08a5c9adf90a. Mobile 19108704 bytes, 960×540 H.264/AAC, 720,0 s, SHA256 7206a7c1a36fe8672852c38309077361434bd3d4865db23729e9f301070447d0. Hai bản lưu riêng; bản mobile đã giao trong chat. Chưa xác nhận tải/xem từ chủ dự án.
- 5 tệp SEO TXT/JSON, SRT, thumbnail 1280×720, QA JSON đã xác minh trong thư mục riêng phim. Không MP4 trên Drive hoặc GitHub.
- Hạn chế: CGI cách điệu, plate lặp, nguồn 540p15; chưa nghe/xem toàn bộ thời gian thực, cần duyệt hình thái, lời dẫn/nguồn, SRT và âm thanh toàn phim. Không gọi đạt 15-gate QA, không công bố.
- Artifact render: 17416522116 (fang-a), 17416313460 (jaw), 17416117081 (fang-b), 17415259344 (context); kiểm hạn trước khi phục hồi. Workflow `.github/workflows/pilot-render-06.yml`, nguồn `films/BD-L002/stage.html`, `films/BD-L002/render-plates.mjs`; hồ sơ `films/BD-L002/master-qa.json`, `storyboards/BD-L002-rendered.json`. Tìm đúng master/mobile đã lưu theo tên nếu cần; không làm lại khi đổi phiên.

- Tiến độ lô 02: 1/5; tổng cộng 6/100 phim dài đã dựng/giao bản xem. Chưa sửa Excel cho tới khi đủ 5 phim lô 02, không đụng 150 Shorts. Tiếp theo phim 07 BD-L003 (13:00) khi có chỉ thị. Không công bố, không có D7/D14; HOLD biên tập.

## 21/12/2026 — BD-L003, phim 07 / lô 02 bắt đầu
- Chủ dự án yêu cầu tiếp; giữ phim dài theo Matrix, chính xác 13:00, "Cá mắt thùng nhìn xuyên qua chiếc đầu trong suốt". Nghiên cứu MBARI, Monterey Bay Aquarium, Robison & Reisenbichler (2008), NOAA; 129 câu 9 chương; workflow TTS Thiện Minh CPU. Chưa master, chưa giao. CGI tham chiếu SV003, phân biệt mắt và nares, không mô phỏng thị trường đo được. Không sửa Excel trước đủ 5 phim lô 02, không đăng.

## 21/12/2026 — BD-L003 phim 07, cảnh và giọng đang sản xuất
- Giọng run 50771720360. Render run 50771892964: đủ 29 plate CPU đã tải và xem ảnh đại diện, tất cả dùng cho draft (góc cận cắt thân có chủ đích; vật liệu CGI cách điệu, thấu kính sáng dưới đèn, không mô phỏng khúc xạ). 14 thẻ thông tin đã dựng và kiểm bố cục. Artifact BD-L003-plates-eyemotion:17425665605, BD-L003-plates-barrel-b:17425630659, BD-L003-plates-context:17424839832, BD-L003-plates-barrel-a:17424044509, BD-L003-plates-macro:17423614696; hết hạn theo Actions, kiểm trước khi tải. Script khôi phục `films/BD-L003/REPRODUCE.md` và helper/mix/edit/metadata đã bổ sung, kiểm cú pháp; đang phối và dựng, chưa master, chưa giao. Excel chưa sửa, không công bố.

## Lô 02 — 2/5 phim đã giao bản xem
# BD-L003 — Cá mắt thùng nhìn xuyên qua chiếc đầu trong suốt

Thứ tự 07, lô 02. TECHNICAL PASS / EDITORIAL REVIEW HOLD (21/12/2026). Không duyệt đăng.

- Matrix 13:00; thực tế 13:00, 23.400 frame 1920×1080/30 fps H.264/AAC; nguồn plate 960×540/15 fps upscale và duplication, không phải native 1080p30.
- 107 shot, đủ 29 plate động đã render/kiểm ảnh đại diện, 14 thẻ thông tin. Mô hình SV003 cách điệu, mắt ống xoay bên trong vòm; màu thấu kính sáng nhạt dưới đèn; sơ đồ vòm/nares, đường nhìn và chuyển động không phải đo góc/khúc xạ thực tế. SV067/SV071 và ROV tham chiếu, không phải cuộc săn/thiết bị/video thực tế. Nguồn MBARI, Monterey Bay Aquarium, Robison & Reisenbichler (2008), NOAA. Xem research/BD-L003.md.
- VieNeu-TTS v3 Turbo Thiện Minh, 129 câu, tempo 0,9854; 257 cue SRT đúng thứ tự, không chồng. Âm thanh −14,2 LUFS, −2,8 dBTP. Nhạc nền tổng hợp gốc và SFX underwater_rumble, suspense_drone, bubble_drift, sonar_ping, reveal_sting, ducking. Cả master và mobile full decode PASS, kiểm 9 still chương, 6 mẫu mobile, thumbnail. Phụ đề mobile FontSize 17 MarginV 24.
- Render run 50771892964 5 job SUCCESS, 29 plate, tổng elapsed CPU render theo log từng plate 176,8 s (không phải wall time); voice run 50771720360 artifact 17425386889, 345,04 s; phối âm 99,77 s, dựng/encode/QA 104,07 s (không bao gồm preencode clips đã làm trước). API USD 0.
- Master 223057671 bytes SHA256 7be417f00eaa6558ecb6a9ee9a800bc47cda3c8cfec68d3376b7c7296152bcf0; mobile 19343152 bytes 960×540 H.264/AAC 780,01 s SHA256 2c122a3e8030683c8769bc85fb2dc775550e767343d88e7b8793f6a728590323. Hai bản lưu riêng; mobile giao bản xem trong chat, chưa xác nhận tải/xem từ chủ dự án.
- 5 tệp SEO TXT/JSON, SRT, thumbnail, QA JSON đã xác minh trong thư mục riêng phim, không MP4 trên Drive/GitHub.
- Hạn chế: CGI cách điệu, plate ngắn lặp; không có quang học đo thực, thấu kính có highlight nhạt. Chưa nghe/xem thời gian thực toàn bộ; cần duyệt phát âm tên khoa học, hình thái, lời dẫn và SRT. Không gọi đạt 15-gate QA, không công bố.
- Workflow `.github/workflows/pilot-render-07.yml`, `.github/workflows/pilot-voice-07.yml`. Artifact render 17424044509 (barrel-a), 17425630659 (barrel-b), 17423614696 (macro), 17425665605 (eyemotion), 17424839832 (context). Kiểm hạn trước khi phục hồi. Xem `films/BD-L003/REPRODUCE.md`, `films/BD-L003/master-qa.json`, `storyboards/BD-L003-rendered.json`. Không dựng lại phim đã giao nếu vẫn tìm được Library đúng tên.

- Tiến độ lô 02: 2/5, thực tế 25:00; tổng 7/100 phim dài dựng/giao bản xem. Chưa sửa workbook trước khi đủ 5 phim lô 02, giữ nguyên Shorts. Tiếp theo phim 08 BD-L004 (11:00) khi có chỉ thị. HOLD biên tập, chưa công bố và chưa có D7/D14.


## Phim 08 — BD-L004 (đang sản xuất)
- Lô giao 02, 11:00 theo Matrix: Cá rồng biển sâu săn mồi bằng thứ ánh sáng nào? Đã soạn 108 câu/9 chương, nghiên cứu MBARI, NOAA và bài báo thị giác; TTS CPU run 50777055816. Render run 50777169541 đủ 29 plate, đã xem ảnh đại diện, bỏ dragon6 và dragon11 (góc nhỏ/tối), 27 plate chấp nhận bản nháp; 14 card đã kiểm bố cục. Artifact 17426519108 (dragon-a), 17428295156 (dragon-b), 17427254107 (macro), 17426358845 (glow), 17426519194 (context); kiểm hạn trước khi phục hồi. Script dựng, mix, metadata, và REPRODUCE.md đã bổ sung. Chưa master/giao, chưa cập nhật workbook. Giữ HOLD biên tập và không công bố.


## Lô 02 — 3/5 phim đã giao bản xem
# BD-L004 — Cá rồng biển sâu săn mồi bằng thứ ánh sáng nào?

Thứ tự 08, lô 02. TECHNICAL PASS / EDITORIAL REVIEW HOLD (21/12/2026). Không duyệt đăng.
- Matrix 11:00; thực tế 11:00, 19.800 frame 1920×1080/30 fps H.264/AAC; nguồn plate 960×540/15 fps upscale và duplication, không phải native 1080p30.
- 92 shot, 27/29 plate được dùng (bỏ dragon6 và dragon11 vì góc nhỏ/tối), 14 thẻ đồ họa. SV004 là mô hình họ Stomiidae, không định danh loài; đỏ xa chỉ ở một số chi, màu và độ sáng mô phỏng không phải phổ đo. Đặc điểm cơ quan phát sáng dưới mắt, râu cằm và chấm thân phân biệt trong sơ đồ. Không khẳng định mọi con mồi không thấy đỏ hoặc đã quan sát cuộc săn. SV066/SV067 và PT012 tham chiếu. Nguồn MBARI, NOAA và các bài báo Douglas/Kenaley; research/BD-L004.md.
- VieNeu-TTS v3 Turbo Thiện Minh 108 câu, tempo 1.0356, 215 cue SRT đúng thứ tự không chồng; -14.4 LUFS, -2.8 dBTP. Nhạc nền tổng hợp gốc, ducking và 5 SFX underwater_rumble, suspense_drone, bubble_drift, sonar_ping, reveal_sting. Master/mobile full decode PASS, kiểm ảnh 9 chương, 6 mẫu subtitle mobile, thumbnail. Mobile FontSize 17 MarginV 24.
- Render run 50777169541, 5 job, 29 plate, tổng thời lượng render theo log từng plate 232.0 s (không phải wall time); voice run 50777055816, artifact 17427487392, 298.51 s. Phối âm 48.23 s; dựng/encode/QA 88.19 s không gồm preencode. API USD 0.
- Master 179645153 bytes SHA256 6490f1e9c6dab85947844f822ac79ec91365021cb3713f15b6a5e733b8f703a1, mobile 14959579 bytes 960×540 H.264/AAC 660.01 s SHA256 2169a86f1641d8afb185c580c9ec3b6567c29f20d1eaf875d4676fe30f5a6213. Hai bản lưu riêng đã xác minh receipt/bytes; bản mobile đã giao trong chat. Chưa có xác nhận tải/xem từ chủ dự án. Không MP4 trong Drive hoặc GitHub.
- 5 tệp SEO TXT/JSON, SRT, thumbnail và QA JSON đã upload và list xác minh trong thư mục riêng 08; không video trong Drive. Hạn chế: CGI cách điệu, plate ngắn lặp, nguồn 540p15; chưa nghe/xem trọn phim theo thời gian thực, cần duyệt phát âm tên khoa học, hình thái, nội dung và âm thanh. Không gọi đạt toàn bộ 15 cổng QA; chưa công bố.
- Workflow pilot-render-08.yml, pilot-voice-08.yml; artifact 17426519108 dragon-a, 17428295156 dragon-b, 17427254107 macro, 17426358845 glow, 17426519194 context. Kiểm hạn artifact trước phục hồi. Xem films/BD-L004/REPRODUCE.md, films/BD-L004/master-qa.json, storyboards/BD-L004-rendered.json. Không dựng lại nếu còn bản đã lưu.

- Lô 02: 3/5, thực tế 36:00; tổng 8/100 phim dài dựng/giao bản xem. Chưa sửa workbook trước đủ 5 phim lô 02, giữ nguyên 150 Shorts. Tiếp phim 09 BD-L005, 14:00 (Cá lươn bồ nông và chiếc miệng như túi khổng lồ) khi được chỉ thị. HOLD biên tập, không công bố, chưa có D7/D14.


## Phim 09 — BD-L005 (đang sản xuất)
- Lô giao 02, 14:00: Cá lươn bồ nông và chiếc miệng như túi khổng lồ. 141 câu/11 chương; đối chiếu Australian Museum, Fishes of Australia, Acta Zoologica 1989, FAO, Nautilus 2018 và NOAA. Phân biệt khoang họng/miệng với dạ dày, giả thuyết ăn và ánh sáng đuôi; TTS CPU. Chưa master/giao; chưa cập nhật workbook đến hết lô. Không công bố.


## Phim 09 — BD-L005, hình đã render và đang phối/dựng
- Voice run 50807534334. Render 50807747351: 37 plate gốc; sau QA ảnh, 50808360133 chạy lại 26 plate eel/macro/mouth, màu da tối hơn, thêm màng mềm nối sau hàm; dùng 26 plate sửa (trừ 4 góc eel4 eel6 eel11 mouth7), 11 plate gốc tail/context, 33 plate chấp nhận bản nháp; 17 bảng minh họa kiểm bố cục. Không sửa engine chung. Artifact gốc 17439829008 eel-a, 17441425178 eel-b, 17440068541 macro, 17440832458 mouth-a, 17441305308 mouth-b, 17438954752 tail, 17441515036 context. Artifact sửa 17441630358 eel-a, 17441196797 eel-b, 17441151914 macro, 17441151869 mouth-a, 17441380488 mouth-b. Kiểm hạn trước phục hồi. Code dựng/mix/metadata và REPRODUCE.md đã ghi. Chưa master/giao, không sửa Excel, không công bố.


## Lô 02 — 4/5 phim đã dựng bản xem
# BD-L005 — Cá lươn bồ nông và chiếc miệng như túi khổng lồ

Thứ tự 09, lô 02. TECHNICAL PASS / EDITORIAL REVIEW HOLD (21/12/2026). Không duyệt đăng.
- Matrix 14:00, thực tế 14:00; 25.200 frame 1920×1080/30 fps H.264/AAC. Nguồn motion plate 960×540/15 fps upscale và duplication, không native 1080p30. 115 cảnh dựng, 33 plate chọn từ 37 plate ban đầu và 26 plate render sửa; bỏ eel4 eel6 eel11 mouth7 từ bản sửa; 17 bảng minh họa, 11 chương. Sơ đồ và CGI Eurypharynx pelecanoides, mô mềm phía sau hàm đã cải thiện nhưng vẫn xấp xỉ hình thái và chuyển động; không mô phỏng dòng chảy hay phổ ánh sáng, không tái dựng hành vi săn thực tế. Khoang miệng/họng không phải dạ dày; phân biệt dữ kiện và giả thuyết. Nguồn Australian Museum, Fishes of Australia, Acta Zoologica 1989, FAO, Nautilus Live 2018, NOAA; research/BD-L005.md.
- VieNeu-TTS v3 Turbo / Thiện Minh 141 câu, tempo 1.0829; 282 cue SRT đúng thứ tự không chồng; -14.4 LUFS, -2.7 dBTP. Nhạc nền tổng hợp gốc, ducking, 5 SFX underwater_rumble, suspense_drone, bubble_drift, sonar_ping, reveal_sting. Master/mobile full decode PASS; kiểm ảnh 11 chương master, 11 mẫu phụ đề mobile, thumbnail.
- Render run 50807747351 (7 job, 37 plate), refined 50808360133 (5 job, 26 plate); tổng thời lượng render theo log plate 463.1 s (không phải wall time). Voice run 50807534334 artifact 17439644460, 510.80 s; phối âm 61.16 s; dựng/encode/QA 101.15 s không gồm preencode. API USD 0.
- Master 216506289 bytes SHA256 191a626808678e6e4b2d153e178f188601c4214a21b6dacf68672d83ebf72854, mobile 17479942 bytes 960×540 H.264/AAC 840.000 s SHA256 ae32e7ca9c5744f959675183f870b366dc784c77a6aa878e2bcec47474d4567a. Cả hai bản đã lưu riêng và size/receipt xác minh; bản nhẹ giao trong chat. Chưa có xác nhận tải/xem từ chủ dự án. Không MP4 trong Drive/GitHub.
- Drive riêng phim 09: đã upload và list xác minh đúng 5 tệp SEO TXT, SEO JSON, SRT, thumbnail, QA JSON; không video. Không công bố. CGI cách điệu, có lặp plate, nguồn 540p15, chưa nghe/xem trọn phim theo thời gian thực, cần duyệt phát âm, hình thái, tính chính xác và âm thanh. Không tuyên bố qua đủ 15 cổng QA.
- Xem films/BD-L005/REPRODUCE.md, films/BD-L005/master-qa.json, storyboards/BD-L005-rendered.json; artifact gốc và sửa theo mục ở trên. Kiểm hạn trước phục hồi; không dựng lại nếu còn hai bản đã lưu.

- Lô 02: 4/5, thực tế 50:00; tổng 9/100 phim dài đã dựng bản xem. Workbook cập nhật sau phim 10, giữ nguyên 150 Shorts. Tiếp phim 10 BD-L006, 9:00 — Mực ma cà rồng: Sinh vật sống giữa vùng nước ít oxy. HOLD biên tập, không công bố, chưa có D7/D14.


## Phim 10 — BD-L006 đang sản xuất
- 9:00 theo Matrix, 86 câu/9 chương; nghiên cứu MBARI, Hoving & Robison 2012, Monterey Bay Aquarium, Robison et al. 2003. TTS CPU Thiện Minh. Chưa master/giao; chỉ cập nhật Excel khi đủ 5 phim lô 02; HOLD biên tập, không công bố.


## Phim 10 — BD-L006, đầu vào hoàn tất / dựng master
- Voice run 50818242992, artifact 17444992369, 86 câu, CPU 322.42 s. Phối âm 540.000 s, 171 cue, -14.4 LUFS, -2.1 dBTP trên audio AAC; còn kiểm master.
- Render gốc run 50818592382 đủ 28 plate; render sửa 50819183150 23 plate đổi màu, vật liệu, ánh sáng và mắt bớt giống hoạt hình. Job feed lần đầu lỗi apt 403, rerun job thành công. Tổng 51 plate/776.8 s đo theo log; 25 plate chọn (bỏ snow1 snow2 squid5); 15 thẻ đồ họa đã kiểm bố cục. Nguồn ảnh 540p15, CGI vẫn cách điệu, không mô phỏng động học, sinh lý, phổ hoặc tỉ lệ thật. Filament mảnh, cirri và lật màng xấp xỉ. Mắt không có emission; hiệu ứng đầu tay là CGI.
- Artifact gốc: cloak:17446250572, macro:17446250459, squid-a:17446200739, squid-b:17446020577, feed:17445941501, glow:17445757105, context:17445123545. Artifact sửa: refined-squid-a:17445677897, refined-squid-b:17445642072, refined-glow:17444973361, refined-feed:17444849084, refined-macro:17444813948, refined-cloak:17444224219. Kiểm hạn trước tải. Chưa master/giao; chưa cập nhật Excel. Không công bố.


## Phim 10 — BD-L006 — hoàn thành bản master kỹ thuật (21/12/2026)
- Mực ma cà rồng: Sinh vật sống giữa vùng nước ít oxy. 9:00 theo Matrix; thực tế master 540.000 s, 1920×1080, H.264/AAC 30 fps, 16.200 frame; 146.677.869 byte, SHA256 a7586c730f5e7af23821a6a81186fda342210e760bc8abb576f1447eea802445.
- Mobile 540.010 s, 960×540, 30 fps, 16.200 frame; 12.644.069 byte, SHA256 4457dbf83fa3679a9a421120f1e41bfc4fadf72e1a0edcf2ead7a929b831ae7f; phụ đề Việt tích hợp, cỡ 16/margin 12 sau sửa để không chồng nhãn độ sâu. Cả hai bản decode PASS, đã lưu riêng và bản mobile giao trong chat; chưa xác nhận tải/xem của chủ dự án.
- 77 cảnh, 9 chương, 25 plate chọn / 51 plate render (hai run gồm sửa: 50818592382 / 50819183150), 15 thẻ đồ họa, 86 câu Thiện Minh/171 cue phụ đề; 5 SFX, nhạc nền tổng hợp gốc có ducking; master -14,4 LUFS/-2,1 dBTP. CPU render plate 776,8 giây; voice 322,42 giây, audio post 41,60 giây; edit/encode/QA 97,41 giây trước encode lại mobile. API ghi nhận 0 USD.
- Drive riêng phim 10: xác minh list đúng 5 tệp: 10-BD-L006-SEO.txt, 10-BD-L006-SEO.json, 10-BD-L006.vi.srt, 10-BD-L006-thumbnail.jpg, 10-BD-L006-QA.json. Không đưa video lên Drive hoặc GitHub; không công bố YouTube.
- TECHNICAL PASS / HOLD editorial: CGI cách điệu có lặp plate; 540p15 upscale + lặp frame, không phải render native 1080p. Hình thái các chi tiết chỉ xấp xỉ; kiểm still theo chương và các đoạn mẫu, chưa nghe/xem toàn bộ thời gian thực; cần duyệt phát âm, hình thái, tính chính xác, nhạc và hiệu ứng. Không tuyên bố qua đủ 15 cổng QA. Xem films/BD-L006/REPRODUCE.md, films/BD-L006/master-qa.json, storyboards/BD-L006-rendered.json.

## Chốt lô 02 — 5/5 master kỹ thuật
- BD-L002/L003/L004/L005/L006: 12:00 + 13:00 + 11:00 + 14:00 + 9:00 = 59:00 / 59:00 kế hoạch. Đã list kiểm 25 tệp SEO/QA trong 5 thư mục từng phim, video gửi riêng chat. Tổng thời lượng 10 phim thực tế 114:28,3 / kế hoạch 116:00. Tổng 10/100 phim dài có master kỹ thuật; tất cả HOLD nghiệm thu biên tập. Chưa có số liệu D7/D14 do chưa công bố.
- Đã chốt matrix/MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO1.xlsx: cập nhật M:N:O:P,V:W:X của 5 phim lô 02; QA và checkpoint thêm 4 dòng, giữ nguyên 150 Shorts, các sheet khác, format, validation, comment, bảng. Cột V tổng thời gian render CPU đo được lô 02 30,93 phút gồm lần sửa, không phải thời gian chờ. API ghi nhận 0 USD.
- Checkpoint kế tiếp khi có lệnh tiếp: lô 03, phim 11, BD-L007 — Mực kính và chiến thuật biến mất trong làn nước (15:00). Chỉ làm phim dài; không Shorts, không tự đăng; mỗi lần giao một phim, SEO/thumbnail/SRT/JSON vào Drive, MP4 vào chat; cập nhật Excel sau 5 phim.


## Phim 11 — BD-L007 bắt đầu lô 03
- Theo Matrix và lệnh tiếp: 15:00, 12 chương, 122 câu lời dẫn, nguồn MBARI, WHOI, Holt & Sweeney 2016, Johnsen 2013, Shashar et al. 1998. Nguồn tại research/BD-L007.md; CGI theo SV007, không định danh loài. TTS CPU Thiện Minh, chia 4 phần trong cùng phim. Chưa master/giao, HOLD biên tập, không đăng; Excel chỉ chốt sau đủ 5 phim.

- Voice run 50824159533 đã khởi chạy, chia 4 phần trong cùng phim. Stage SV007 minh họa họ Cranchiidae, 8 tay + 2 xúc tu, thân trong mờ (Fresnel giả lập không khúc xạ vật lý), cơ quan sáng dưới mắt, pigment, vây, mực non có cuống mắt, prey và đám mực phòng thủ. Render CPU 960×540 15fps, 8 job/44 plate dự kiến; cần kiểm từng plate. Chưa QA, chưa giao.

- Render đầu 50824445527 FAIL (tất cả job): ReferenceError trong hàm tissue, biến opa không định nghĩa; đã sửa binding opa:opacity, chạy lại workflow; không sử dụng artifact lỗi.

- Voice 50824159533: 4 artifact đủ 122 WAV, 765,44 s nguyên bản, 415,866 s CPU đo theo log; conform atempo 0,933691, khoảng nghỉ 0,433 s; audio 900s, 244 cue SRT không chồng, AAC -14,3 LUFS/-2,6 dBTP trước khi ghép. Render sửa 50825003764 thành công cả 8 job, 44 plate × 8 s 960×540 15 fps, 474,8 s tổng CPU đo theo log; chọn 42 plate, 21 đồ họa. Sơ đồ và CGI cách điệu, không phải mô phỏng quang học vật lý; bản master đang encode. Đã upload 3 tệp SEO TXT/JSON/SRT; chưa đủ QA/thumbnail, chưa giao MP4. Excel chưa chốt lô 03.


## Phim 11 — BD-L007 — bản master kỹ thuật hoàn tất (21/12/2026)
- Mực kính và chiến thuật biến mất trong làn nước. 15:00 theo Matrix; master 900.000 s, 1920×1080 30fps, H264/AAC, 27.000 frame, 255.459.181 byte SHA256 13fefc68e491be307591e62d03f557041bbafbd39dc9f598dfbc5e74b7091b43. Mobile 900.010 s, 960×540 30fps, 27.000 frame, 20.891.478 byte SHA256 6e25124609ad68745e12593ecca231af708021088088226b094dbd7850fc199d; phụ đề Việt in hình font 16 margin 12. Cả hai decode PASS, đã lưu riêng, đối chiếu size/hash và bản mobile giao trong chat; chưa xác nhận tải/xem từ chủ dự án.
- 124 cảnh dựng, 12 chương, 42 plate được chọn trong 44 plate render thành công run 50825003764, tổng đo 474,8 s CPU (run lỗi 50824445527 chưa render plate, không cộng thời gian không đo). 21 sơ đồ/đồ họa, 122 câu giọng Thiện Minh (voice run 50824159533, 4 artifact IDs trong REPRODUCE.md, 415,87 s CPU), 244 cue SRT, phối âm 68,68 s; master -14,3 LUFS/-2,6 dBTP; edit/master/mobile/QA 193,85 s. 5 SFX và BGM tổng hợp gốc, ducking. API ghi nhận 0 USD.
- Drive riêng phim 11: upload và list xác minh đủ 5 tệp 11-BD-L007-SEO.txt, 11-BD-L007-SEO.json, 11-BD-L007.vi.srt, 11-BD-L007-thumbnail.jpg, 11-BD-L007-QA.json. Không MP4 trên Drive/GitHub; chưa công bố.
- TECHNICAL PASS / HOLD nghiệm thu biên tập: mô hình SV007 cách điệu, không định danh đến loài, có lặp plate, giải phẫu và quang học xấp xỉ, mô phỏng phát sáng không phải khúc xạ/phổ thực; 540p15 upscale + lặp frame thay vì 1080p native. Kiểm still 44 plate, 12 chương, tiêu đề, mẫu mobile và 6 đồ họa; chưa nghe/xem trọn phim theo thời gian thực, cần duyệt thoại, phát âm, độ rõ và hình thái. Không tuyên bố qua đủ 15 gate. Hồ sơ: films/BD-L007/REPRODUCE.md, films/BD-L007/master-qa.json, storyboards/BD-L007-rendered.json.
- Lô 03: 1/5 master kỹ thuật, 15:00 thực tế; tổng 11/100 phim dài, tổng thời lượng thực 129:28,3. Excel repo giữ nguyên tới khi đủ 5 phim, 150 Shorts giữ nguyên. Tiếp khi có lệnh: phim 12, BD-L008 — Bạch tuộc Dumbo bay bằng đôi vây giữa vực thẳm (8:00). Chỉ phim dài, không đăng, HOLD biên tập.


## Phim 12 — BD-L008 đang sản xuất (21/12/2026)
- Đã đọc HEAD, Matrix (3 sheet yêu cầu, giữ 150 Shorts), QA và checkpoint: 11/100, lô 03 1/5. Đã khóa BD-L008 trong films/BD-L008/WORK_STATE.md. Tựa đề Bạch tuộc Dumbo bay bằng đôi vây giữa vực thẳm, 8:00. Nghiên cứu NOAA, NHM, UiB và Shea et al. 2018; 64 đoạn lời dẫn tiếng Việt/8 chương. Xem research/BD-L008.md.
- Voice run 50843471694 SUCCESS, bốn WAV ZIP theo REPRODUCE.md. 64 WAV, raw 439,52 s; CPU 247,3157 s đo theo tổng các part; audio 480 s, tempo 1,021, 128 cue SRT; AAC -14,4 LUFS/-2,8 dBTP trước ghép. Mix 37,1 s.
- Render CPU 24 MKV plate run 50843927482 SUCCESS. Sau kiểm still, cải thiện vây và màng/tay SV008 ở stage riêng; rerender run 50844492798 đang chạy. Không upload MP4 lên Drive/GitHub. Master và mobile chưa hoàn tất/chưa giao, vẫn HOLD biên tập. Không đụng Matrix trước khi đủ lô.


## Phim 12 — BD-L008 — master kỹ thuật hoàn tất (21/12/2026, ICT)
- Bạch tuộc Dumbo bay bằng đôi vây giữa vực thẳm. Matrix 8:00; cả hai bản thực tế 480,000 s, 14.400 frame, 30 fps, H.264/AAC LC yuv420p faststart. Nguồn CGI 960×540/15 fps upscale và lặp frame, không phải native 1080p30.
- Master `12-BD-L008-Bach-tuoc-Dumbo.mp4`: 1920×1080, 150.917.628 byte, SHA256 9df93d14602b50bd03d99624d000cdae9695110843ef59b83d81b182a039c656; -14,4 LUFS/-2,8 dBTP; track phụ đề tiếng Việt. Mobile `12-BD-L008-Bach-tuoc-Dumbo-mobile.mp4`: 960×540, 19.644.039 byte, SHA256 9cb7d035794ea34a060d4566d83be6ba16c2f083b7a64438de50271649087b06; -14,1 LUFS/-3,2 dBTP; phụ đề Việt burn-in. Cả hai full decode PASS; đã lưu riêng vào Library, xác minh receipt, tên và size; giao link mobile trong báo cáo lượt này. Chưa có xác nhận tải/xem thực tế trên iPhone của chủ dự án.
- 8 chương, 69 shot, 22 plate chuyển động được chọn từ 24 plate sửa (loại side0/feed0), 9 thẻ đồ họa. Voice 64 đoạn Thiện Minh CPU; 128 cue SRT đúng thứ tự không chồng, nội dung track khớp SRT, split theo độ dài văn bản từng đoạn không phải word alignment. Nhạc gốc tổng hợp, SFX và ducking. Nguồn: NOAA, NHM, UiB, Shea et al. (2018), research/BD-L008.md.
- Voice run 50843471694 SUCCESS, 247,3157 s tổng thời gian đo theo part; render 50843927482 và 50844492798 SUCCESS, tổng 552,8 s (277,0 + 275,8; tổng elapsed của từng plate CPU, không phải wall clock); mix 37,1 s, edit/encode/QA 114,62 s trước sửa âm thanh mobile. API trả phí sử dụng: 0 USD; hóa đơn GitHub Actions/quota chưa xác minh. Chỉ artifact trung gian MKV/WAV/JPG/log; không MP4 lên GitHub.
- Drive: upload và list xác minh đúng 5 tệp, không trùng: 12-BD-L008-SEO.txt, 12-BD-L008-SEO.json, 12-BD-L008.vi.srt, 12-BD-L008-thumbnail.jpg, 12-BD-L008-QA.json. Không upload MP4, không đổi chia sẻ.
- TECHNICAL PASS / EDITORIAL HOLD: đã kiểm still của 24 plate sửa, 8 chương, 9 thẻ thông tin, 4 mẫu mobile và thumbnail JPEG 1280×720. CGI cách điệu không định danh loài, hình thái/vận động/tỉ lệ xấp xỉ, lặp plate, không mô phỏng thủy động lực học; chưa nghe/xem toàn bộ thời gian thực. Cần duyệt biên tập, phát âm, hình thái, nội dung và xuất bản. Không tuyên bố vượt đủ 15 gate hoặc đã đăng. Hồ sơ: films/BD-L008/REPRODUCE.md, films/BD-L008/master-qa.json, films/BD-L008/render-artifacts.json, storyboards/BD-L008-rendered.json, docs/qa/BD-L008.md.
- Checkpoint mới nhất: lô giao 03 **2/5**, 23:00; toàn bộ **12/100 master kỹ thuật**, 137:28,3 thực tế. Matrix **không đổi** đến khi đủ lô 03, 150 Shorts giữ nguyên. Lượt này chỉ phim 12. Phim kế tiếp khi đến lượt theo JSON: **13 — BD-L009 — Cá giọt nước trông ra sao trong môi trường tự nhiên? (10:00)**. Không bắt đầu trong cùng lượt; không đăng YouTube.


## Phim 13 — BD-L009 đang sản xuất (22/12/2026 ICT)
- Preflight HEAD 12be194bc8afd588c8c760824ae1cd77fe9478a8, checkpoint 12/100, lô 03 2/5; các run phim 12 kết thúc SUCCESS, Library đủ hai bản theo tên/size, Drive phim 12 đủ 5. Matrix đúng SHA, BD-L009 10:00. Chưa có phim 13 trong repo/Library. Bắt đầu đúng ID, khóa một phim tại films/BD-L009/WORK_STATE.md. Chưa render/giao, không MP4 lên GitHub/Drive, không sửa Excel/Shorts.

- Nghiên cứu Australian Museum, Te Ara, NOAA, MBARI, Drazen et al. 2003; 78 đoạn lời dẫn tiếng Việt/10 chương. TTS CPU Thiện Minh workflow pilot-voice-13.yml, chạy theo push; sẽ ghi run và artifact khi có. Chưa master, HOLD biên tập.

- Storyboard 10 chương, dùng rig SV009 engine hiện có; cảnh cá họ hàng canh trứng chỉ minh họa. Workflow pilot-render-13.yml 8 job/32 plate MKV 960×540 15fps, không MP4. Chưa QA; render và TTS trong cùng ID, không chạy phim khác.

- Thực tế đã khởi chạy TTS run 50855327550, render MKV run 50855511191, cả hai đang active. Chưa đo toàn bộ; các ZIP có sẵn được kiểm CRC trước dùng. Xem films/BD-L009/REPRODUCE.md; chưa có master, không chuyển phim. Giữ khóa và HOLD biên tập.

- Voice 50855327550 SUCCESS, 4 artifact WAV đủ 78 đoạn, 593,04 s raw, tổng elapsed CPU 426,599 s. Conform 1,0953; tạo audio 600s, -14,4 LUFS/-2,6 dBTP, 161 cue SRT, phối 49,02 s. Render 50855511191 SUCCESS 8 job, 32 plate, tổng elapsed từng plate 515,6 s; ZIP 12/12 digest/CRC khớp. Kiểm still 0/60 cả 32 plate, loại deep1/deep3 tối và xa; dùng 30 plate. Đồ họa áp suất, lực nổi và so sánh mô mềm, phân biệt P. phrictus ở cảnh trứng. Dựng master/mobile đang chạy; chưa bàn giao. API trả phí 0; hóa đơn Actions chưa biết.

- Bản master/mobile đầu encode đủ 600s/18.000 frame, giải mã PASS. Phát hiện 5 cue SRT quá ngắn (ngắn nhất 0,191s), đã tạo lại group cân bằng 161 cue (min ~2,485s) từ timecode lời dẫn, không đổi thoại; đang remux master và re-encode mobile đủ thời lượng, sau đó full QA lại. Thumbnail dời dòng phụ để không che cá. Không giao bản cũ; giữ lock và HOLD. Chưa lưu MP4/Drive.


## Phim 13 — BD-L009 — master kỹ thuật hoàn tất (22/12/2026 ICT)
- Cá giọt nước trông ra sao trong môi trường tự nhiên? Matrix 10:00, master/mobile thực tế 600,000 s, 18.000 frame, 30 fps, H.264/AAC LC yuv420p + faststart. CGI plate 960×540/15fps upscale và lặp frame 1080p30, không native 1080p; 11 đồ họa tĩnh 1920×1080.
- Master `13-BD-L009-Ca-giot-nuoc.mp4`: 1920×1080, 183003682 byte, SHA256 45d4b5e84250370549ba1ffa3bfaf95f6aff5489cbf414eb1b3ec459f7375fee, −14,4 LUFS/−2,6 dBTP, track phụ đề Việt. Mobile `13-BD-L009-Ca-giot-nuoc-mobile.mp4`: 960×540, 22155166 byte, SHA256 267e4a7c61d43b3b958fcbddce6fb1d1882b7ec607c3aff672fd2adbe7378748, −14,4 LUFS/−2,4 dBTP, phụ đề Việt burn-in. FFmpeg full decode xerror/err_detect explode tất cả audio/video PASS ở file cuối; cả hai Library receipt thành công, list kiểm tên/size, xattr local xác minh; link mobile trong báo cáo lượt này. Chưa xác nhận thiết bị iPhone thực.
- 10 chương, 85 shot, 30/32 plate chọn; 11 đồ họa, có sơ đồ áp suất, lực nổi và mô mềm khi ra khỏi nước. Nghiên cứu Australian Museum, Te Ara, NOAA, MBARI và Drazen et al. 2003 (research/BD-L009.md). Voice 78 đoạn Thiện Minh, 161 SRT cue đối chiếu toàn nội dung, không chồng, tối đa 2 dòng; đã sửa 5 cue ngắn, cue ngắn nhất 2,484 s, remux master và encode lại mobile. SRT split theo độ dài đoạn thoại, không word alignment. BGM nguyên bản tổng hợp và SFX engine ducking.
- Voice run 50855327550 SUCCESS, 4 WAV ZIP; raw 593,04 s, tổng elapsed từng part CPU 426,599 s, tempo 1,0953. Render run 50855511191 SUCCESS 8 job, 32 MKV plate; tổng elapsed từng plate 515,6 s (không phải wall time), cả 12 ZIP digest + CRC xác minh. Mix 49,01 s. Edit/encode/QA 100,82 s không gồm preencode 36 clip/card (chưa đo); sửa phụ đề 64,65 s, full QA cuối không đo riêng. API trả phí sử dụng 0 USD, hóa đơn Actions/quota chưa biết. Không MP4 qua artifact GitHub.
- Drive phim 13: upload/list chính xác 5 tệp 13-BD-L009-SEO.txt, 13-BD-L009-SEO.json, 13-BD-L009.vi.srt, 13-BD-L009-thumbnail.jpg, 13-BD-L009-QA.json; không MP4, không đổi quyền chia sẻ.
- TECHNICAL PASS / EDITORIAL HOLD. Kiểm still đầu/giữa 32 plate, loại deep1/deep3 (tối/xa), 10 still chương master, 11 card, thumbnail 1280×720, 5 mẫu mobile sau sửa và 6 mẫu card/title mobile. SV009 cách điệu, vây/vận động/tỉ lệ xấp xỉ, lặp plate, không định danh chính xác loài; cảnh trứng P. phrictus là minh họa họ hàng, không gán cho P. microporos. Sơ đồ không phải mô phỏng vật lý thật. Chưa nghe/xem trọn phim thời gian thực, cần duyệt phát âm/hình thái/nội dung/âm thanh. Không khẳng định đủ 15 gate, không đăng YouTube. Hồ sơ: films/BD-L009/REPRODUCE.md, films/BD-L009/master-qa.json, films/BD-L009/render-artifacts.json, storyboards/BD-L009-rendered.json, docs/qa/BD-L009.md.
- Checkpoint mới nhất: lô giao 03 **3/5**, 33:00; tổng **13/100 master kỹ thuật**, 147:28,3 thực tế. Matrix giữ nguyên cho đến khi đủ lô 03; 150 Shorts không đổi. Chỉ giao phim 13 trong lượt này. Phim kế tiếp theo JSON: **14 — BD-L010 — Cá ốc biển sâu: Cuộc sống dưới áp suất cực lớn (12:00)**. Không bắt đầu phim tiếp theo trong cùng lượt; chưa đăng YouTube.


## Phim 14 — BD-L010 đang sản xuất (22/12/2026 ICT)
- Preflight HEAD 8f9c5e2af6a9947a8a50932b88d2b4e858c4b16a, Matrix nguyên SHA; 13/100, lô 03 3/5. Hai run phim 13 SUCCESS, Library đúng 2 MP4 theo tên/size, Drive đúng 5 hồ sơ; không thấy phim 14 trong repo/Library/Drive. Workspace cũ đã dọn, lấy code đúng HEAD qua connector. Khóa phim 14, 12:00; chưa render/giao, HOLD biên tập. Không sửa Matrix/Shorts.


### 22/12/2026 — Autopilot lượt 03: BD-L010 (14/100), IN PROGRESS
- Đã khóa đúng phim 14; kịch bản tiếng Việt 96 câu/12 chương, storyboard và CGI dùng SV010, workflow voice 4 phần và render 8 phần chạy CPU. Chưa giao, chưa tính tiến độ; không sửa Matrix giữa lô. Khôi phục: xem run theo commit này, tải ZIP trung gian WAV/MKV/JPG, không render lại nếu thành công.

- 01:15 ICT: voice workflow run 50866962606; CGI run 50866961607, HEAD 81c8b790ee7d957f7f24fda3307c1055b498fc26; cả hai in_progress. Nghiên cứu 5 nguồn (4 bài báo/1 thông báo UWA), mixer, edit/QA/SEO/recovery đã có. Chưa có MP4 cuối, không thay đổi số giao. Nếu phiên ngắt, tiếp tục từ hai run này, không tạo run trùng; kiểm artifact, QA và Library/Drive trước khi bàn giao.

- 01:18: cả hai run thành công; tải và kiểm SHA256/CRC 12/12 artifact trung gian; 96 WAV Thiện Minh, raw 668,08 s, total worker elapsed 410,093 s (không phải CPU core-time); 32 plate MKV. Kiểm still đầu/giữa, chọn 30/32 (loại bottom3, bait2 góc/che khuất), thumbnail macro2. Phối audio, local edit/QA đang tiến hành; khôi phục theo render-artifacts.json và REPRODUCE.md; không render trùng. Chưa lưu/giao.


## Phim 14 — BD-L010 — master kỹ thuật hoàn tất (22/12/2026 ICT, lượt 03/10)
- Cá ốc biển sâu: Cuộc sống dưới áp suất cực lớn. Matrix 12:00; master/mobile đúng 720,000 s, 21.600 frame 30fps H.264/AAC LC yuv420p faststart. 30 plate 960×540/15fps upscale và lặp frame lên 1080p30, không native; 12 card 1920×1080. 101 shot.
- Master `14-BD-L010-Ca-oc-bien-sau.mp4`: 1920×1080, 221579243 byte, SHA256 3fb99e01d4be3eed198b849f3f3ead4dea9e7feed005d46dffa75b4fc631ef4f, −14,4 LUFS/−2,6 dBTP, track phụ đề Việt. Mobile `14-BD-L010-Ca-oc-bien-sau-mobile.mp4`: 960×540, 26629757 byte, SHA256 259514f11d0c4071a717f5445a59f0ed3188400c6e6b72c190dba45fa828ba96, −14,4 LUFS/−2,9 dBTP, phụ đề Việt burn-in. 26,63 MB, hơi trên khoảng ưu tiên nhưng giữ chất lượng. FFmpeg full decode tất cả video/audio PASS trên file cuối, ffprobe, faststart, checksum verified. Cả hai Library lưu thành công, receipt và list kiểm đúng tên/size, xattr local verified; giao mobile trực tiếp trong báo cáo lượt này. Chưa xác nhận phát/tải trên iPhone thực.
- 96 đoạn Thiện Minh CPU offline, 192 cue SRT (min 2,958s, max 2 dòng/42 ký tự), đối chiếu nội dung narration và subtitle track, không chồng; phân chia theo độ dài đoạn, không forced word alignment. Nhạc tổng hợp gốc, SFX và ducking. Nguồn khoa học Gerringer 2017, Yancey 2014, Wang 2019, Jamieson 2023 và UWA 2023; phân biệt quan sát 8.336m/thu mẫu 8.022m và giới hạn giả thuyết.
- Voice run 50866962606 SUCCESS 4 artifact WAV, raw 668,08s; tổng elapsed worker 410,093s / wall 173s; tempo 1,026678. Render run 50866961607 SUCCESS 8 artifact MKV/JPG, tổng elapsed plate 501,7s / wall 128s (không phải core CPU time). 12/12 ZIP SHA256 + CRC verified. Mix 50,545s wall, local edit/encode/QA 155,102s wall, QA cuối 43,470s wall (84,705s CPU user, 11,400s CPU sys). API trả phí 0 USD; hóa đơn Actions/quota chưa biết, không đặt mua dịch vụ. Chỉ trung gian WAV/MKV/JPG/log, không MP4 GitHub.
- Drive đúng 5 file tên/size đã đối chiếu: 14-BD-L010-SEO.txt, 14-BD-L010-SEO.json, 14-BD-L010.vi.srt, 14-BD-L010-thumbnail.jpg, 14-BD-L010-QA.json. Không trùng, không đổi quyền, không MP4.
- TECHNICAL PASS / EDITORIAL HOLD. Kiểm 64 still render (32 plate đầu/giữa), chọn 30/32 (loại bottom3/bait2 góc/che khuất), 12 still chương master, 12 card, 16 still mobile và thumbnail JPEG 1280×720. 96 WAV có tín hiệu; môi trường không hỗ trợ nghe, chưa xem/nghe toàn phim realtime. SV010 cá ốc cách điệu, không định danh tới loài, giải phẫu/vận động/tỉ lệ còn xấp xỉ, lặp plate, amphipod/lander minh họa, mô hình nguyên lý áp suất/TMAO không phải mô phỏng vật lý. Cần duyệt nội dung, phát âm, hình thái và âm thanh; không nhận đủ 15 cổng QA hoặc duyệt xuất bản, không YouTube. Hồ sơ: films/BD-L010/REPRODUCE.md, films/BD-L010/master-qa.json, films/BD-L010/render-artifacts.json, storyboards/BD-L010-rendered.json, docs/qa/BD-L010.md.
- Checkpoint mới nhất: lô giao 03 **4/5**, 45:00; tổng **14/100 master kỹ thuật**, 159:28,3 thực tế. Matrix nguyên blob 498599bb8be316bc5fb2b6e3436a2fa23b360923; không sửa giữa lô; 150 Shorts không đổi. Đợt lịch 03/10, mỗi lượt tối đa 1 phim. Phim kế tiếp từ JSON: **15 — BD-L011 — Cá mập yêu tinh và bộ hàm phóng về phía trước (13:00)**; không bắt đầu ngay trong cùng lượt.


## Phim 15 — BD-L011 đang sản xuất (22/12/2026 ICT)
- Preflight HEAD 6996ba472db5629a3d422221d022c1634c74dddf, 14/100, lô 03 4/5. Voice/render phim 14 SUCCESS, 12 artifact còn hạn, Library 2 bản đúng tên/size, Drive 4 phim lô 03 đều 5/5 tệp, Matrix blob 498599bb8be316bc5fb2b6e3436a2fa23b360923 khớp file đọc. Không có phim BD-L011 trong repo hoặc Library/Drive, chưa render. Khóa phim 15, Cá mập yêu tinh và bộ hàm phóng về phía trước, 13:00; HOLD biên tập, không sửa Matrix giữa lô. Không MP4 lên Drive/GitHub.

- 104 đoạn lời dẫn/13 chương, nguồn Nakaya et al. 2016, Yano et al. 2007, Australian Museum, Florida Museum, Hokkaido University. Storyboard SV011 deepShark rig, 8 nhóm cảnh gồm close-up nhô hàm chậm, 32 plate 960×540/15fps, 4 phần voice CPU offline. Workflow push đúng nhánh, không MP4. Chưa có final, giữ lock. Khôi phục đúng run theo commit này nếu ngắt.

- Voice run 50879944538, render run 50879944654 (source 5e8131ab236ca1dc942f43dfa52eb5a3ed343469), cả hai đang active. Research, mixer, edit/QA/SEO và REPRODUCE.md đã chuẩn bị. Khôi phục từ hai run, không chạy lại nếu thành công; chờ artifact trung gian, chưa có file cuối. Đối chiếu hồ sơ QA/Library cả 4 phim lô 03 theo tên/size và 20 tệp Drive; không sửa Matrix trước giao phim 15.

- Voice 50879944538 SUCCESS (wall 180s), render 50879944654 SUCCESS (wall 128s); 12 ZIP trung gian SHA256/CRC verified, 104 WAV có tín hiệu, 32 plate đầu/giữa 64 still được kiểm, giữ 32/32; góc close-up cắt đuôi có chủ đích và deep shot xa. Trộn audio 780s 208 cue, AAC −14,4 LUFS/−2,8 dBTP. Local edit/encode đang chạy, chưa có file cuối hoặc giao. Nếu ngắt, dùng artifact manifest, accepted.json, thumb-source.txt và REPRODUCE.md; không chạy lại voice/render.

- QA cuối phim 15 TECHNICAL PASS, HOLD biên tập: master 241098857 byte SHA256 3a179cd4b2d84e0c66641e10e5dd6d77e3a4cc35e442fd5362157b805c879931; mobile 28448864 byte SHA256 902bb89c368fb4992fbe8ea303c830cc2e5eb17613748a4ac2c329f411dbc692; 780,00/780,01s, 23400 frame, H264/AAC LC, 30fps, −14,4 LUFS, −2,8/−2,9 dBTP, faststart, decode toàn bộ. 208 cue, kiểm text SRT/narration; 64 plate still, 4 strike sample, 13 card, 13 master still, 19 mobile still, thumbnail đã xem. Chưa nghe toàn phim hoặc xác minh iPhone, HOLD. File cuối đã có local, chưa lưu Library/Drive; giữ lock. Tiếp tục lưu đúng hai file theo hash, chỉ 5 metadata Drive. Nếu môi trường mất file, phục hồi từ artifact manifest; không render lại nếu còn file.


## Phim 15 — BD-L011 đã hoàn tất bản master kỹ thuật và bàn giao (22/12/2026 ICT)
- **15 — BD-L011 — Cá mập yêu tinh và bộ hàm phóng về phía trước (13:00)**, lô giao 03. 780,00 giây master và 780,01 giây mobile; 23400 frame 30fps mỗi bản; H.264/AAC LC, yuv420p, faststart. 109 shot, 32 CGI plate động / 13 card, nguồn CGI 960×540/15fps upscale và lặp frame lên 1080p30 (không native 1080p); card 1080p.
- Master `15-BD-L011-Ca-map-yeu-tinh.mp4` 1920×1080, 241098857 byte SHA256 3a179cd4b2d84e0c66641e10e5dd6d77e3a4cc35e442fd5362157b805c879931, −14,4 LUFS/−2,8 dBTP, phụ đề Việt track. Mobile `15-BD-L011-Ca-map-yeu-tinh-mobile.mp4` 960×540, 28448864 byte SHA256 902bb89c368fb4992fbe8ea303c830cc2e5eb17613748a4ac2c329f411dbc692, −14,4 LUFS/−2,9 dBTP, burn-in Việt. 28,45 MB hơi vượt khoảng ưu tiên 15–25 MB để giữ chất lượng. Full decode video/audio cuối bằng FFmpeg và ffprobe PASS, SHA256 verified. Cả hai MP4 lưu ChatGPT Library, receipt, tìm lại đúng tên/size/xattr đã kiểm; giao link trực tiếp mobile trong báo cáo lượt này. Chưa thử tải/phát trên iPhone thực.
- Kịch bản 104 đoạn/13 chương, voice VieNeu-TTS v3 Turbo/Thiện Minh CPU offline, 208 cue có thứ tự không chồng, min 2,727s, max 2 dòng/42 ký tự; SRT trùng text track và lời dẫn, không forced word alignment. Nhạc và SFX tổng hợp gốc/ducking. 5 nguồn Nakaya 2016, Yano 2007, Australian Museum, Florida Museum, Hokkaido University; phân biệt quan sát, nghiên cứu, giả thuyết.
- Run render 50879944654 SUCCESS (8 artifact MKV/JPG; 367,9s tổng elapsed plate, wall 128s, không phải core CPU time); voice 50879944538 SUCCESS (4 WAV ZIP; raw 738,48s; tổng elapsed worker 432,731s / wall 180s; tempo 1,04633). 12/12 ZIP SHA256/CRC verified. Mix 50,827s wall; local edit/encode/QA 158,867s wall; final QA 39,437s wall (79,821s user CPU + 10,320s system CPU). API trả phí 0 USD; Actions billing/quota chưa biết, không mua dịch vụ.
- TECHNICAL PASS / EDITORIAL HOLD. Kiểm 64 still render + bốn mẫu strike, 13 still master, 13 card, 19 still mobile, thumbnail JPEG 1280×720, SRT ở vùng an toàn mẫu đã xem, 104 WAV có tín hiệu. SV011 stylized deepShark: mõm dài dẹt, 5 khe mang, mắt nhỏ, đuôi không đối xứng; mô hình nhô hàm chậm/cơ học đơn giản, chưa xác chứng tỷ lệ/động học, con mồi và địa hình minh họa, có lặp plate. Chưa nghe hoặc xem toàn phim realtime, chưa duyệt nguồn/lời dẫn/hình thái/âm thanh; không nhận 15 cổng QA hay duyệt xuất bản. Hồ sơ `films/BD-L011/master-qa.json`, `films/BD-L011/render-artifacts.json`, `storyboards/BD-L011-rendered.json`, `docs/qa/BD-L011.md`.
- Drive đúng 5 tệp, tên/size đối chiếu: 15-BD-L011-SEO.txt, 15-BD-L011-SEO.json, 15-BD-L011.vi.srt, 15-BD-L011-thumbnail.jpg, 15-BD-L011-QA.json; không trùng, không thay quyền. Không MP4 trên Drive/GitHub (chỉ trung gian MKV/WAV/JPG/log trên Actions), không YouTube.
- **CHỐT LÔ 03 5/5**: BD-L007–BD-L011, 58:00 thực tế/kế hoạch, 10 MP4 Library đúng tên/size, 25/25 Drive metadata. Tổng elapsed plate đo được 40,21 phút (gồm lượt sửa phim 12; lượt lỗi trước plate phim 11 chưa đo; không phải wall/core CPU time). Đã cập nhật Matrix đúng 35 ô tại năm dòng BD-L007–BD-L011, sheet QA và checkpoint thêm 4 hàng lô 03 và A2; kiểm openpyxl mở được, ZIP CRC, tất cả member ngoài hai sheet byte-identical, toàn bộ 150 Shorts, styles/tab/validation/formulas nguyên. Blob Matrix 3a6c8b3c73d171fbd9602f47c14722783f0a536d. Không điền CTR/AVD/D7/D14, chưa công bố.
- Checkpoint mới nhất: **15/100 master kỹ thuật**, tổng 172:28,3 thực tế. Lô 03 **5/5**, lô 04 chưa mở. Lượt 04/10, còn 6 lượt theo lịch; không tạo lịch mới. Phim kế tiếp theo JSON: **16 — BD-L012 — Cá mập mang xếp: Dáng vẻ như sinh vật thời cổ đại (11:00)**. Giải phóng lock phim 15 khi đủ hai Library + Drive 5/5 và cập nhật Matrix; không mở phim 16 trong cùng lượt.


## Phim 16 — BD-L012 đang sản xuất (22/12/2026 ICT)
- Preflight HEAD bf3ac585cc74e1292ae73d86178dbe89855feb47: 15/100 master, lô 03 5/5, lô giao 04 0/5. Matrix blob 3a6c8b3c73d171fbd9602f47c14722783f0a536d đọc đúng, không sửa giữa lô. Phim 15 voice/render thành công, 12 artifact còn hạn; QA cuối + 2 MP4 Library đúng tên/size, Drive đúng 5 tệp; không workflow active/queued. Không có BD-L012 trong sản xuất/Library hoặc lô 04 Drive. Khóa phim 16, BD-L012 — Cá mập mang xếp: Dáng vẻ như sinh vật thời cổ đại (11:00), mở lô 04 theo lệnh. Chưa render, chưa giao. Không sửa Shorts, không MP4 Drive/GitHub, không YouTube.

- Nghiên cứu Kubota 1991, Tanaka 1990, Australian Museum 2023, FishBase và Ebert/Compagno 2009. Kịch bản 88 câu/11 chương, 2988 từ; storyboard SV012 frilled deepShark, 32 plate 960×540/15fps, 8 nhóm, 4 phần voice Thiện Minh CPU offline. Push workflow giọng/render, only MKV/WAV/JPG/log intermediate. Chưa có file cuối, không lặp run; giữ khóa.

- Voice run 50889850167, render run 50889850140 (source 8e5cdef6db55dd114ca861717d513204289cf18e), cả hai in_progress. Code local mix, edit/QA/SEO compiled; recovery REPRODUCE.md. Chờ artifact, không render lại nếu thành công; chưa file cuối, giữ lock.

- Voice 50889850167 SUCCESS (wall 169s), render 50889850140 SUCCESS (wall 125s), đủ 12 ZIP SHA256/CRC verified. 88 WAV non-silent, raw 684,8s; tempo 1,149649; 64 still render reviewed, chọn 30/32 (deep1/deep3 quá xa/tối); thumbnail teeth1. Đang mix/dựng local 660s; chưa có final, chưa giao. Tiếp sử dụng manifest/accepted.json/thumb-source.txt/REPRODUCE.md, không render lại.

- QA cuối phim 16 TECHNICAL PASS / EDITORIAL HOLD: master 205887984 byte SHA256 dab657683c9036acbbf9a11d4bf2949fec8eddb6a459e8f0f07b0dc31e34663f; mobile 24133388 byte SHA256 433718fd63f965fed1fc05cf35c1fba173cb0de795c9989499d1c81bade5eba6; 660,00/660,01s, 19800 frame, H264/AAC LC, 30fps, −14,4 LUFS cả hai, −2,9/−3,2 dBTP, faststart, full decode. 181 cue text khớp SRT/narration, 64 plate still/4 teeth sample, 11 card, 11 master still, 17 mobile still, thumbnail đã xem. Giọng tempo 1,149649; 88 WAV có tín hiệu; chưa nghe toàn phim hoặc thử iPhone, HOLD. File thật có local, chưa lưu Library/Drive; giữ lock. Tiếp tục lưu hai file theo hash và 5 metadata Drive, không render lại nếu còn local.


## Phim 16 — BD-L012 hoàn tất master kỹ thuật và bàn giao (22/12/2026 ICT)
- **16 — BD-L012 — Cá mập mang xếp: Dáng vẻ như sinh vật thời cổ đại (11:00)**, lô giao 04. Master 660,00s và mobile 660,01s; 19800 frame mỗi file, 30fps, H.264/AAC LC, yuv420p, faststart. 91 shot từ 30/32 CGI plate động, 11 card đồ họa 1080p. Nguồn CGI 960×540/15fps upscale/lặp frame 1080p30, không native 1080p.
- Master `16-BD-L012-Ca-map-mang-xep.mp4`: 1920×1080, 205887984 byte SHA256 dab657683c9036acbbf9a11d4bf2949fec8eddb6a459e8f0f07b0dc31e34663f, −14,4 LUFS/−2,9 dBTP, track phụ đề Việt. Mobile `16-BD-L012-Ca-map-mang-xep-mobile.mp4`: 960×540, 24133388 byte SHA256 433718fd63f965fed1fc05cf35c1fba173cb0de795c9989499d1c81bade5eba6, −14,4 LUFS/−3,2 dBTP, burn-in Việt, 24,13 MB. FFmpeg full decode video/audio và ffprobe trên hai file cuối PASS, local SHA256 verified. Hai MP4 lưu ChatGPT Library, receipt và danh sách đọc lại đúng tên/size/xattr. Giao link mobile trực tiếp trong báo cáo lượt này. Chưa xác nhận phát/tải trên iPhone thực.
- 88 đoạn/11 chương, giọng Thiện Minh VieNeu-TTS v3 Turbo CPU offline, nhạc/SFX tổng hợp gốc ducking; 181 cue SRT min 2,364s, 2 dòng/42 ký tự, không chồng, text trùng nội dung lời dẫn và track master. Timecode theo từng đoạn và phân chia theo độ dài, chưa forced word alignment. Nguồn Kubota 1991, Tanaka 1990, Australian Museum 2023, FishBase và phân loại Ebert/Compagno 2009; tần suất thức ăn theo dạ dày có thức ăn, thai kỳ là ước tính, không gán hóa thạch sống là bất biến. Hồ sơ research/BD-L012.md.
- Render run 50889850140 SUCCESS (8 ZIP MKV/JPG/log; 418,4s tổng elapsed plate, wall 125s, không phải core CPU time); voice run 50889850167 SUCCESS (4 ZIP WAV/log, raw 684,8s; tổng worker elapsed 431,867s, wall 169s, tempo 1,149649). 12 ZIP SHA256/CRC verified. Mix 44,761s wall; local edit/encode/QA 142,373s wall; QA cuối 34,387s wall (67,906s user CPU, 9,234s system CPU). API trả phí 0 USD; Actions billing/quota chưa biết, không mua dịch vụ.
- TECHNICAL PASS / EDITORIAL HOLD. 64 still render (loại deep1/deep3 vì xa/tối), 4 sample chuyển động teeth, 11 still master, 11 card, 17 still mobile, thumbnail JPEG 1280×720 xem thực; 88 WAV có tín hiệu. SV012 frilled deepShark rig thân thuôn, 6 nếp mang mỗi bên, vây trước/sau và răng ba chóp cách điệu; tỷ lệ và chi tiết chưa định lượng, răng nhỏ trong CGI, bơi/hàm xấp xỉ, mực & môi trường minh họa, lặp plate. Không giả định chiến thuật săn đã ghi nhận. Chưa nghe/xem toàn phim realtime, cần duyệt giọng phát âm/tempo, hình thái, nội dung và âm thanh; không tuyên bố 15 cổng QA hay phê duyệt xuất bản.
- Drive lô 04/phim 16 đúng 5 tệp tên/size verified: 16-BD-L012-SEO.txt, 16-BD-L012-SEO.json, 16-BD-L012.vi.srt, 16-BD-L012-thumbnail.jpg, 16-BD-L012-QA.json. Không trùng, không thay quyền, tuyệt đối không MP4 Drive/GitHub; chỉ trung gian MKV/WAV/JPG/log. Không YouTube.
- Checkpoint **16/100 master kỹ thuật**, tổng 183:28,3 thực tế; lô giao 04 **1/5**, 11:00. Giữ nguyên workbook blob 3a6c8b3c73d171fbd9602f47c14722783f0a536d tới đủ năm phim; 150 Shorts giữ nguyên. Lượt 05/10. Tiếp theo theo JSON: **17 — BD-L013 — Giun ống khổng lồ sống quanh miệng phun thủy nhiệt (14:00)**. Lock phim 16 giải phóng sau đủ hai Library + Drive 5/5, giao mobile trong báo cáo. Không mở phim 17 trong lượt này.


## Phim 17 — BD-L013 — khóa sản xuất lượt 06/10 (22/12/2026 ICT)
- IN_PROGRESS: Giun ống khổng lồ sống quanh miệng phun thủy nhiệt (14:00). HEAD trước khóa 62dc5964cbd538d30c9bce6a6e9a6fa11aeae16c; 0 run queued/in_progress; phim 16 WORK_STATE released, Library 2 đúng tên/size, Drive 5/5; phim 17 chưa có Library/Drive/film code. Matrix SHA 3a6c8b3c73d171fbd9602f47c14722783f0a536d, đọc 100 phim dài, Autopilot, QA, JSON. Giữ nguyên workbook, Shorts. Lô 04 1/5, 16/100. Khóa giữ đến đủ QA và bàn giao; chưa khởi chạy workflow; nghiên cứu/CGI SV013/BC006 tiếp theo. Không mở phim 18.

- Nghiên cứu hoàn tất: Cavanaugh et al. 1981 Science, Nussbaumer et al. 2006 Nature, NOAA, MBARI và tổng quan hóa sinh; không dùng nhiệt độ chất lưu làm nhiệt độ giun. 14 chương/112 đoạn tiếng Việt; storyboard 840s. CGI SV013/BC006, 32 plate 960×540/15fps, 8 nhóm, tán đỏ/ống cố định, plume khoáng, không bơi; giọng Thiện Minh CPU 4 phần. Launch workflow chỉ trung gian MKV/WAV/JPG/log; chưa file cuối. Giữ lock, không lặp run.

- Voice run 50901290148, render run 50901289754 (source e5945c1969604e3110f4edba1217fd917ec344b9), đều in_progress. Mix/edit/QA/SEO scripts compiled; khôi phục REPRODUCE.md. Chưa có file cuối, chờ artifact, không chạy lại job thành công.

- BD-L013 voice 50901290148 SUCCESS (wall 191s), render 50901289754 SUCCESS (wall 192s), đủ 12 ZIP digest SHA256/CRC/size verified; render 32 plate tổng 783,8s elapsed, không phải core CPU. 112 WAV non-silent, raw 931,04s, tổng worker elapsed 490,695s, tempo 1,223700. 64 still nguồn + 4 mẫu retract0 (0/2/4/6s) xem thực; loại mix2 có đá trông nổi, deep3 quá xa; 30 plate sử dụng, macro1 chọn thumbnail. Cảnh cách điệu, plume khoáng khó thấy trên nền tối, sơ đồ giải thích; HOLD hình thái/biên tập. Audio đang mix, chưa file cuối. Manifest/accepted/REPRODUCE.md phục hồi đúng phần thiếu; giữ khóa.

- Mix 57,533s wall, -14,4 LUFS/-2,9 dBTP; 261 cue. Bản encode nháp 840s/25200 frame full decode, nhưng kiểm still phát hiện macroblocking rõ ở đỉnh chimney do preset ultrafast/bitrate cap; chưa giao/lưu. Kiểm vent0 t=2s đối chiếu source và bản thử veryfast CRF18 đã giảm block rõ. Sửa encode cục bộ cả phim veryfast CRF18/vbv 4200k, giữ nguyên 30 plate/112 giọng, không rerender workflow. Mobile 2-pass 145k video/96k AAC nhằm ~25MB, kiểm đọc chữ; bản cũ giữ tạm để so sánh. Re-run toàn bộ QA trên final sửa, chưa giao; lock vẫn giữ. Work state và code mới là đường phục hồi.

- BD-L013 final QA TECHNICAL PASS / EDITORIAL HOLD, cả 2 video full decode, 840s/25200 frame, master 1080p30 H264/AAC LC faststart yuv420p -14,4 LUFS/-2,9 dBTP, 390857555 bytes SHA256 2e7777c26c0387b1fb0af1b367757569e9c951abff563d8402d4370acc52b307; mobile 540p30 hard-sub faststart -14,1 LUFS/-2,1 dBTP, 26827651 bytes SHA256 2996ef1b49fe3af2316a88c3bad0a054483390dcad180e36886564de3f23daee. Source 540p15 upscale/frame repeat. Xem 14 still master, 14 opener mobile, 6 still card mobile, thumbnail, graphics; sửa macroblocking nháp, đọc chữ ở mẫu. Encode sửa 303,014s wall, QA final 73,484s wall /154,376s user CPU /13,020s sys CPU. SRT 261 cue; năm metadata đã tạo. QA, timeline, SRT/SEO đã ghi repo. **IN_PROGRESS — cần lưu 2 file thật Library, xác minh Drive đúng 5 tệp, giao mobile. Không chạy render/voice lại, không mở phim 18.** Chưa tăng tổng phim hoặc sửa Excel. 

## Phim 17 — BD-L013 — bàn giao kỹ thuật lượt 06/10 (22/12/2026 ICT)
- **Giun ống khổng lồ sống quanh miệng phun thủy nhiệt** — 14:00 chính xác (840s, 25200 frame), master `17-BD-L013-Giun-ong-khong-lo.mp4` 390857555 bytes SHA256 2e7777c26c0387b1fb0af1b367757569e9c951abff563d8402d4370acc52b307; mobile `17-BD-L013-Giun-ong-khong-lo-mobile.mp4` 26827651 bytes SHA256 2996ef1b49fe3af2316a88c3bad0a054483390dcad180e36886564de3f23daee. Library create receipt SUCCESS cả hai, search readback đúng hai ID tương ứng, tên, MIME và size; SHA256 local verified. Giao mobile trong báo cáo lượt 06/10; chưa test tải/phát trên iPhone thật. Không ghi ID/link riêng tư repo.
- Master 1920×1080 30fps, H264/AAC LC yuv420p faststart, -14,4 LUFS/-2,9 dBTP, mobile 960×540 30fps burn-in Việt -14,1 LUFS/-2,1 dBTP, H264/AAC LC faststart; cả hai full decode PASS. 540p15 source upscale/lặp frame, không native. 112 đoạn giọng VieNeu-TTS v3 Turbo Thiện Minh CPU, nhạc/SFX nguyên bản ducking, 261 cue SRT trùng text, không chồng, min 2,143s; thumbnail JPEG 1280×720 kiểm thực. 14 chương/120 shot/30 plate. Sửa artifact nén bằng re-encode cục bộ, mobile 26,83 MB để giữ dễ đọc; không render lại workflow. TECHNICAL PASS / EDITORIAL HOLD: CGI cách điệu, chuyển động tán/luồng khoáng và colony nền giản lược, plate lặp, chưa định lượng hình thái, chưa nghe/xem realtime toàn bộ, timing phụ đề theo câu không word-level, tempo 1,224; vẫn cần duyệt biên tập, không tuyên bố 15 cổng QA hay duyệt xuất bản. Chi tiết docs/qa/BD-L013.md và films/BD-L013/master-qa.json.
- Render run 50901289754 SUCCESS wall 192s, tổng worker elapsed plate 783,8s; voice run 50901290148 SUCCESS wall 191s, tổng worker elapsed 490,695s, raw 931,04s; 12 ZIP intermediate verified. Mix 57,533s wall, encode nháp 167,560s/QA nháp 87,263s; encode sửa 303,014s wall, QA cuối 73,484s wall /154,376s user CPU /13,020s sys CPU. API trả phí 0 USD; Actions billing/quota chưa biết, không mua dịch vụ. Nguồn khoa học Cavanaugh 1981, Nussbaumer et al. 2006, NOAA, MBARI ghi research.
- Drive lô 04/phim 17: đúng 5/5 tên và size xác minh readback `17-BD-L013-SEO.txt` 1942 B, `17-BD-L013-SEO.json` 3126 B, `17-BD-L013.vi.srt` 33407 B, `17-BD-L013-thumbnail.jpg` 196623 B, `17-BD-L013-QA.json` 3729 B. Không trùng, không đổi quyền. Không upload MP4 lên Drive/GitHub, chỉ intermediate MKV/WAV/JPG/log; không YouTube.
- **Checkpoint 17/100 master kỹ thuật; tổng 197:28,3 thực tế; lô giao 04 2/5**, 25:00 của lô. Lượt 06/10. Matrix giữ nguyên blob 3a6c8b3c73d171fbd9602f47c14722783f0a536d đến khi đủ năm phim lô 04; giữ nguyên 150 Shorts. Lock phim 17 RELEASED sau QA, Library, Drive; giao mobile ở báo cáo. Kế tiếp theo JSON **18 — BD-L014 — Bọ chân đều khổng lồ: Người dọn dẹp đáy đại dương (9:00)**. Không bắt đầu trong lượt này.


## Phim 18 — BD-L014 — IN_PROGRESS lượt 07/10 (22/12/2026 ICT)
- HEAD trước khóa 15a0ac1332a31e3f68c7e73577cb89eeb95f1d29; 17/100 master kỹ thuật, lô 04 2/5; phim 17 RELEASED, Library đúng hai tên/size, Drive 5/5, workflow completed, 12 artifact trung gian còn hạn; 0 queued/in_progress. Matrix SHA 3a6c8b3c73d171fbd9602f47c14722783f0a536d đọc đúng 100 phim dài, Autopilot, QA, JSON; giữ nguyên Excel và Shorts. Chưa có BD-L014 trong phim/Library/Drive. Khóa duy nhất phim 18 — Bọ chân đều khổng lồ: Người dọn dẹp đáy đại dương (9:00), SV014/BC005; chưa render/voice. Không mở phim 19. Không MP4 Drive/GitHub, không YouTube.

- Nghiên cứu trước dựng: Briones-Fourzán & Lozano-Alvarez (1991, JCB), NOAA 2017 observation/2023 update, Aquarium of Pacific, Ng et al. 2025 ZooKeys, Smithsonian Ocean, Kensley & Schotte; 9 chương/63 đoạn lời Việt, 540s. SV014 rig có sẵn 7 đôi chân, 7 giáp, râu, tấm chắn đuôi; nền BC005 điều chỉnh trầm tích sườn dốc, không gọi là địa điểm đo thực. 32 CGI plate 960x540/15fps, 8 nhóm; chỉ MKV/JPG/log trung gian và WAV/log, không MP4 artifact. Đã chuẩn bị workflow giọng Thiện Minh CPU bốn phần và render CPU. Giữ khóa; chờ run thật, không chạy trùng.

- Source commit e1a209ac5afa01993be0525e8ac8c9c507e0f063, render run 50913766020 và voice run 50913766006 đã được GitHub tạo (push). Local mix/edit/QA/SEO/review scripts compiled, dùng 540s/16200 frames, mobile two-pass 210k/96k. Chờ artifact; giữ khóa, không chạy lại các job thành công. REPRODUCE.md hướng dẫn phục hồi.

- Render 50913766020 SUCCESS wall 154s, 32 plates elapsed sum 582,3s; voice 50913766006 SUCCESS wall 138s, 63 WAV non-silent 482,32s raw, worker elapsed 286,430s. 12 ZIP SHA256/CRC/size verified. Mix 34,571s wall, tempo 0,985694, -14,4 LUFS/-2,8 dBTP, SRT 128 cues. Tuy nhiên 64 still nguồn cho thấy chân ở tất cả cảnh đáy có khoảng hở/đi lơ lửng do cao độ rig, bóng contact bị dải nhẹ, prop cá dựng chưa nằm nghiêng thuyết phục. Không dùng bản render đầu. Sửa scene: căn đáy bounding box 14 foot mesh theo nền phẳng cục bộ, bóng contact phẳng, food prop nằm nghiêng; camera hero/deep/food gần hơn. Chỉ render lại cảnh lỗi bằng push stage, giữ giọng/mix nguyên, không làm lại phim trước. Chưa xuất MP4. Render lần đầu và chi phí thời gian vẫn ghi QA; manifest cũ retained. Giữ khóa.

- Render sửa (source 191b801281ee113a09f68f3929cff573ef0e9feb) run 50914526039 đã khởi tạo; giữ 50913766006 voice và mix local. Chờ job sửa; không phát động lần thứ ba trừ lỗi có chứng cứ. Đồ họa giải thích tách luồng chất hữu cơ tới vi sinh vật/ăn xác; chưa final MP4.

- Render sửa 50914526039 SUCCESS wall 135s, 32 plate elapsed sum 465,8s, 8 ZIP SHA256/CRC/size verified. 64 still nguồn và 8 mẫu walk0/swim0 t=0/2/4/6s xem thực: contact chân đã cải thiện, động tác đi/bơi còn giản lược. Riêng 4 food plate prop cá nghiêng làm trông như đứng/không chạm nền; loại đúng 4 plate, sửa riêng scene food với cao độ bbox, bóng riêng, thân/fin và góc nhìn tự nhiên hơn, chỉ render 4 plate food bằng workflow riêng, không lặp 28 plate còn lại hoặc giọng. Không xuất MP4 trước kiểm hình sửa. Giữ lock.

- Food-only repair 50915249161 SUCCESS wall 143s (4 plate elapsed 73,9s). ZIP digest/CRC/size verified; 8 food still xem thật, cá nằm sát nền/bóng riêng đã đọc rõ. Final 32 plate từ corrected render 50914526039 (28; bỏ 4 food lỗi) + food-only 50915249161 (4), 30 plate chọn (loại deep3 xa & antenna0 góc chính diện khe giáp tối), hero3 thumbnail. Final plate elapsed 488,4s (465,8-51,3+73,9); tất cả render kể cả bản loại 1122,0s worker elapsed, không phải core CPU; 154+135+143s wall từng run. Voice không chạy lại. 540s mix và 128 cue đã có; đang encode local master và mobile, 15/30fps source upscale; chưa có delivery. Giữ khóa; sử dụng final artifacts.json, accepted.json, REPRODUCE.md.

- Local master/mobile QA cuối PASS (chưa giao): 540,000/540,010s; 16200 frames/preset 30fps H264/AAC LC; master 1920×1080 upscale 960×540/15fps, mobile 960×540 burn-in. Full decode cả hình/tiếng, loudness -14,4/-2,8 và -14,0/-1,8 LUFS/dBTP, faststart, SRT 128 không chồng trùng nội dung track/lời dẫn, thumbnail 1280×720 và still xem thực. Master 194189555 bytes SHA256 8dc5ab7f3ed985be783ad9fe301a5f6ac8366d484ac59e0b5df1a9f1a06778bb; mobile 21610389 bytes SHA256 9962c6543916316c144610abde059bbc764c43a45d834a6850103148e5aa2dbd. 75 shots/30 plate; 9 still master, 9 mobile opener, 6 card mobile, đồ họa/thumbnail đã kiểm. Mix 34,570s wall, encode 226,786s wall, QA 38,767s wall / user 80,438s / sys 8,314s. HOLD biên tập/giải phẫu/động học, CGI cách điệu, nghe xem toàn bộ và iPhone chưa thử; 0 USD paid API, Actions billing/quota chưa biết. QA, storyboard, SEO/SRT đã chuẩn bị. Đang giữ lock DELIVERY_PENDING để lưu 2 MP4 Library và 5 sidecar Drive, chưa tăng tiến độ; không MP4 lên Drive/GitHub.

## Phim 18 — BD-L014 — bàn giao kỹ thuật 22/12/2026 ICT (lượt 07/10)
- **TECHNICAL PASS / EDITORIAL HOLD** — Bọ chân đều khổng lồ: Người dọn dẹp đáy đại dương (Matrix 9:00, thực tế 9:00). Master `18-BD-L014-Bo-chan-deu-khong-lo.mp4` 194189555 bytes SHA256 8dc5ab7f3ed985be783ad9fe301a5f6ac8366d484ac59e0b5df1a9f1a06778bb; mobile `18-BD-L014-Bo-chan-deu-khong-lo-mobile.mp4` 21610389 bytes SHA256 9962c6543916316c144610abde059bbc764c43a45d834a6850103148e5aa2dbd; 2/2 Library save receipts và readback chính xác tên/size, xattr identity/version kiểm local; link riêng chỉ giao trong chat. Bản mobile 540p30 phụ đề burn-in faststart, master 1080p30 (upscale nguồn 540p15), H264/AAC LC, -14,4/-2,8 master, -14,0/-1,8 mobile; full decode PASS. 128 cue SRT, thumbnail JPEG 1280×720, QA hash/size và still đã kiểm. CGI cách điệu, không hình thật. Chưa thử iPhone, chưa nghe xem toàn bộ realtime, chưa duyệt giải phẫu/biên tập/xuất bản.
- Drive lô 04/phim 18: đúng 5/5 và size khớp local: SEO.txt 1790, SEO.json 2708, vi.srt 16979, thumbnail.jpg 146576, QA.json 5255 bytes. Không trùng, không đổi quyền, không MP4 Drive/GitHub; không YouTube. Code/research/timed storyboard/QA/SRT/SEO/recovery đã commit; QA pending commit f67e47b495aaeb700a1b906c83998d31fc192d2f. Render 50913766020 (loại), 50914526039 (28 non-food), 50915249161 (4 food), voice 50913766006 SUCCESS. Render tất cả sum 1122,0s worker elapsed (không core CPU), final 488,4s; wall từng run 154/135/143s; voice wall 138s, mix 34,570s, encode 226,786s, final QA 38,767s. Phí paid API 0 USD; Actions billing/quota chưa biết.
- **Checkpoint 18/100 master kỹ thuật; tổng 206:28,3 thực tế; lô giao 04 3/5, 34:00 của lô.** Lượt 07/10. Matrix giữ nguyên blob 3a6c8b3c73d171fbd9602f47c14722783f0a536d tới khi đủ năm phim lô 04; giữ nguyên 150 Shorts. Lock phim 18 RELEASED sau QA, Library, Drive; giao mobile trong báo cáo. Kế tiếp theo JSON **19 — BD-L015 — Sứa vương miện và những tín hiệu ánh sáng trong đêm (15:00)**. Không bắt đầu trong lượt này.


## Phim 19 — BD-L015 — IN_PROGRESS lượt 08/10 (22/12/2026 ICT)
- HEAD trước khóa 01f7108d1f720981e28e2fc2a99b122d81f8659a; phim 18 RELEASED, QA, Library chính xác 2 tên/size, Drive 5/5, các run render/voice completed SUCCESS và artifact còn hạn, 0 queued/in_progress. Matrix SHA 3a6c8b3c73d171fbd9602f47c14722783f0a536d, đã đối chiếu 100 phim dài, Autopilot, QA và JSON. 18/100, lô 04 3/5; chưa có phim 19 tại repo/Library/Drive. Giữ khóa phim 19 — Sứa vương miện và những tín hiệu ánh sáng trong đêm (15:00), SV015 Periphylla periphylla/BC004; không mở #20. Không MP4 Drive/GitHub, không YouTube, giữ nguyên Matrix/Shorts. Chưa có render/voice hay file cuối.

- Nghiên cứu trước dựng: Herring & Widder (2004 online), Shimomura & Flood (1998, 2001), Sørnes et al. (2008), Bozman et al. (2017), Jarms et al. (1999), NOAA 2019, Naturalis/Monterey Bay; SVG/CGI minh họa không ảnh nguồn, phân biệt quan sát và giả thuyết phòng vệ. 13 chương, 92 đoạn tiếng Việt, kịch bản 3864 từ (whitespace), target 900s. Rig SV015/BC004 đúng HEAD; 12 xúc tu, 16 thùy, 4 marker cảm giác giản lược, tư thế aboral/oral, mô phỏng điểm nguồn/sóng/hạt ánh sáng chậm, không định lượng, không Atolla. 40 plate CGI 960x540/15fps, 10 nhóm, 4 phần voice CPU. Push workflow chỉ MKV/JPG/log/WAV intermediate; chưa MP4. Giữ khóa, kiểm run thật và không chạy trùng.

- Source commit 4b655417bf322ea2581b0ad7c69349abedac8109, render run 50923399492 (10 CPU jobs) và voice run 50923399544 (4 CPU jobs): in_progress theo GitHub; local mix/edit/QA/SEO/review scripts compiled, target 900s/27000 frame, mobile two-pass 135k/96k. REPRODUCE.md chỉ phục hồi phần thiếu. Chờ artifact; không chạy lại job đang sống, chưa có MP4 hoặc bàn giao.

- 40 MKV gốc (10 ZIP) + 92 WAV giọng Thiện Minh (4 ZIP) đã hoàn thành và kiểm SHA256/size/CRC, kiểm 80 stills (0s/4s), 24 sample flash/wave/spark: hình thái minh họa đọc được, nhưng điểm sáng nhỏ khó thấy. Giữ nguyên 28 plate hero/groove/oral/rise/drift/dark/prey đã chấp nhận; sửa có mục tiêu 12 plate flash/wave/spark bằng stage-fix.html, render-fix.mjs và workflow riêng (chỉ MKV/JPG/log) để tăng độ đọc tín hiệu xanh, không thay đổi nhịp/định lượng, không dựng lại 28 plate hoặc TTS. Raw voice 903,6s (92 WAV, non-silent PCM); worker elapsed tổng 597,259s, voice run wall 242s. Mix đang chạy local; chưa file MP4. Checkpoint giữ lock #19; nếu ngắt, lấy artifact fix mới và 7 nhóm gốc, không chạy lại voice.

- Fix commit 3470d500cddef6bd30484eb905f9bde00013858b, signal fix run 50924556777 in_progress (3 groups/12 plate). Mix local hoàn tất 900s, tempo 1,0876002, 272 cue SRT (min 2,451s, không cue dưới 1,6s), AAC -14,4 LUFS/-2,4 dBTP, wall 61,975s, user 69,516s/sys 8,079s đo bằng time. artifacts.json lưu 14 digest/size đã đối chiếu; REPRODUCE.md cập nhật run fix. Chưa MP4, QA/Nộp Library/Drive chưa thực hiện. Nếu ngắt, kiểm run fix thật rồi tải 3 ZIP, ghép 7 nhóm gốc + 3 nhóm fix. Không mở #20.

- Run fix 50924556777 completed SUCCESS, wall 105s; 3 ZIP fix SHA256/size/CRC verified (tổng 17 ZIP gồm 13 render + 4 voice). Kiểm 36 still fix 0s/2,2s/4s: tín hiệu cyan cục bộ, lan qua mặt vòm và hạt sáng tách rìa đều đọc được; fade và số lượng biểu tượng CGI, không photometry. Chấp nhận 40 plate = 28 gốc + 12 fix; loại 12 gốc tối khó đọc. Tổng 52 lần render, worker elapsed gốc 469,2s + fix 123,6s (sum elapsed, không CPU core), workflow gốc wall 116s + fix 105s. 13 card đã xem không thấy tràn chữ, đủ nhãn khoa học. Local encode đang chạy (RENDER_RUN=50923399492 VOICE_RUN=50923399544 python edit_master.py), target 900s/27000 frames; thumbnail từ wave1 ở 2,2s. Chưa giao/QA cuối; không mở #20.

- DELIVERY_PENDING #19: MASTER + MOBILE MP4 thật local, full FFmpeg decode video/audio PASS cả 2, 27000 frames/30fps H264/AAC LC/yuv420p faststart, 900,000s master /900,010s mobile. Master 1920×1080 -14,4 LUFS/-2,4dBTP, 214695030 byte, SHA256 7707a3b7359f42f65d9546d0c0c66b8bd628f571662be204197029952000d5f9; mobile 960×540 -14,1 LUFS/-2,0dBTP 27564086 byte, SHA256 df903f285df7acc64b11a870f79617b1a0e5ce57065dd5a4cf5368782c7582ba. File 19-BD-L015-Sua-vuong-mien.mp4 + 19-BD-L015-Sua-vuong-mien-mobile.mp4. 272 cue SRT, min 2,451s, không chồng và khớp narration/master track; thumbnail 1280×720, kiểm 13 master still, 13 mobile opener + 6 mobile card still, 13 source cards. TECHNICAL PASS / EDITORIAL HOLD: 540p15 upscale/lặp frame, 40 plates/125 shots, CGI giản lược/tín hiệu tăng độ đọc, chưa nghe/xem toàn bộ và iPhone thật, chưa duyệt xuất bản. Mix 61,975s, edit 283,490s (user 1420,473s/sys 53,042s), final QA 55,616s (user 120,563s/sys 12,252s). API trả phí 0 USD, billing Actions không có dữ liệu. QA/SEO/SRT/timed storyboard cập nhật; chờ 2 Library receipt và 5 Drive sidecars, KHÔNG tăng tiến độ khi chưa xác minh. 18/100 lô04 3/5 vẫn giữ. Matrix giữ nguyên. 

## Phim 19 — BD-L015 — bàn giao kỹ thuật 22/12/2026 ICT (lượt 08/10)
- **TECHNICAL PASS / EDITORIAL HOLD** — Sứa vương miện và những tín hiệu ánh sáng trong đêm (Matrix 15:00, master 900,000s). Master `19-BD-L015-Sua-vuong-mien.mp4` 214695030 bytes SHA256 7707a3b7359f42f65d9546d0c0c66b8bd628f571662be204197029952000d5f9; mobile `19-BD-L015-Sua-vuong-mien-mobile.mp4` 27564086 bytes SHA256 df903f285df7acc64b11a870f79617b1a0e5ce57065dd5a4cf5368782c7582ba. 2/2 Library receipt succeeded và readback tên/size/IDs khớp, local SHA/xattr identity/version verified; link riêng chỉ giao chat. Master 1080p30 (nguồn 540p15 upscale/lặp frame), mobile 540p30 faststart burn-in, H264/AAC LC, -14,4/-2,4 master, -14,1/-2,0 mobile; full decode PASS. 272 cue SRT, JPEG thumbnail 1280×720, QA SHA/size/still checked. 40 plate khác nhau/125 shots có lặp, CGI minh họa không native, chưa test iPhone hoặc nghe/xem toàn bộ thời gian thực, chưa duyệt hình thái/biên tập/xuất bản.
- Drive lô04/phim19 đúng 5/5 tên/size khớp local: SEO.txt 2506, SEO.json 3802, vi.srt 32689, thumbnail.jpg 96121, QA.json 4762 bytes. Không trùng, không đổi quyền. Không MP4 lên Drive/GitHub, không YouTube. Code/research/timed storyboard/QA/SRT/SEO/recovery đã commit; QA DELIVERY_PENDING commit 4f098bff89d24034fdc272fb9b548068c4dfb42b. Run render 50923399492 (28 giữ/12 loại), fix 50924556777 (12 giữ) và voice 50923399544 SUCCESS; verified 17 ZIP chỉ intermediate. Tổng 52 render worker elapsed 592,8s (không core CPU), wall từng run 116/105s; voice wall 242s; mix wall 61,975s, edit 283,490s, final QA 55,616s. Phí API trả phí 0 USD; billing Actions/quota chưa biết. Không queued/in_progress trước giải phóng khóa.
- **Checkpoint 19/100 master kỹ thuật đã giao; tổng 221:28,3 thực tế; lô giao 04 4/5, 49:00 của lô.** Lượt 08/10. Matrix giữ nguyên blob 3a6c8b3c73d171fbd9602f47c14722783f0a536d tới khi đủ 5 phim lô 04; 150 Shorts giữ nguyên. Lock phim19 RELEASED sau QA, Library, Drive; giao mobile trong báo cáo. Kế tiếp theo JSON **20 — BD-L016 — Sứa Atolla: Tín hiệu báo động giữa biển sâu (8:00)**. Không bắt đầu trong lượt này.

## Phim 20 — BD-L016 — IN_PROGRESS lượt 09/10 (22/12/2026 ICT)
- HEAD trước khóa 0699849c2c8a3dc4252e082fcfac46cf4ce74b0f; phim 19 RELEASED, QA/hash, Library 2 tên/size khớp; Drive 5/5; 3 run render/voice completed SUCCESS, 17 artifact còn hạn/digest khớp; 0 queued/in_progress. Matrix blob 3a6c8b3c73d171fbd9602f47c14722783f0a536d đọc từ HEAD, 100 phim dài + QA + Autopilot; JSON lô04 phim cuối #20 BD-L016 — Sứa Atolla: Tín hiệu báo động giữa biển sâu (8:00). 19/100, lô04 4/5, 221:28,3. Không trùng #20 trong repo/Library/Drive. Lock #20 trước nghiên cứu, chưa có render/TTS/MP4. Chỉ SV016, dựng CPU, không sửa phim đã giao/Shorts/Matrix tới khi 5/5 giao, không MP4 Drive/GitHub, không YouTube. Không mở #21.

- Research BD-L016: Herring & Widder (2004 online), Naturalis adult A. wyvillei, MBARI, Matsumoto et al. (2022), Widder (2007), NOAA; phân biệt cơ chế sóng ngoài rãnh/tâm không phát quang và giả thuyết chuông báo động, ghi e-jelly 86s là quan sát mồi đèn, không chứng minh sứa thoát. 45 đoạn tiếng Việt/2080 từ whitespace, 8 chương. Reuse engine livingCoronates SV016, chỉnh 22 xúc tu (21 ngắn+1 dài), 44 lappets, 22 marker rhopalia; không gọi mẫu CGI số đo. 40 plate 8s 960x540/15fps, thật 3D chuyển động, tín hiệu ngoài rãnh fade chậm, no strobe, không phát sáng trung tâm/xúc tu, không bắt mồi giả. Source push workflow only intermediate MKV/JPG/WAV/log; no MP4. Chờ render và TTS 4 phần CPU.

- Source commit 7ceae840548ac8977a33579fef2a72e5263fcd15, render run 50933821372 (10 CPU jobs) và voice 50933821368 (4 CPU jobs) in_progress. Local mix/edit/QA/review/SEO scripts compiled, target master 480s/14400 frames, mobile 235k video /96k AAC 540p30 ước ~20MB, 8 chương. REPRODUCE.md ghi khôi phục đúng phần thiếu. Nguồn Widder (2007) xác minh tiêu đề Sly Eye for the Shy Guy: Peering into the Depths with New Sensors. Chưa MP4/giao; giữ lock #20.

- BD-L016 lượt 09: 14/14 ZIP trung gian đã xác minh size/SHA256/CRC; 40 nguồn 540p15, 45 PCM Thiện Minh (492.96s); mix local đủ 480s, AAC -14.4 LUFS/-2.8 dBTP, 136 cue. Kiểm still 10 nhóm: tín hiệu đúng vành, trung tâm không phát sáng. 4 hero cần chỉnh khung để giữ đầu xúc tu dài, chỉ render lại 4 hero qua `pilot-render-20-fix.yml` (cùng concurrency lock); không render trùng 36 plate/voice. Tiến độ vẫn 19/100, 4/5; chưa lưu/giao phim20.

- Run render gốc 50933821372 SUCCESS 132s wall, voice 50933821368 SUCCESS 134s wall, fix hero 50934536313 SUCCESS 82s wall. 15/15 ZIP size/SHA256/CRC verified. 4 hero thay khung, 12 fix still 0/2/4s đã review: xúc tu dài nằm trong khung với margin; giữ 36 plate gốc, 4 fix. Tín hiệu wave/multi rõ ở vành, tâm tối; flash sample tại peak đã kiểm. Tổng 44 lần render 547.8s worker elapsed (không phải CPU core/wall), 40 selected. Voice 45 PCM raw 492,96s, worker elapsed 287,066s; local mix wall 37,076s, 136 cue. Local encode đang chạy (RENDER_RUN=50933821372 VOICE_RUN=50933821368 python edit_master.py), sau đó python qa_finalize.py, python review_local.py final và enrich_qa.py. Chưa giao #20, 19/100, lô04 4/5; giữ khóa, không mở #21. Artifact manifest, source selection và recovery cập nhật.

- DELIVERY_PENDING #20: hai MP4 thật local đã full decode v+a PASS; 480,000s/14400 frames, H264/AAC LC yuv420p 30fps faststart. Master `20-BD-L016-Sua-Atolla.mp4` 1920×1080, -14,4 LUFS/-2,8dBTP, 100952421 byte, SHA256 4ec10d35a8f1b8b23f8e19645a091502b4456ee8e7a288885138b5a90ea65c73; mobile `20-BD-L016-Sua-Atolla-mobile.mp4` 960×540 burn-in, -14,1 LUFS/-2,3dBTP, 20708854 byte, SHA256 2c094418afd3e0d1f1deab9b448a21d629024600c310210c22f0d9846a90f939. 136 cue không chồng, min 2,591s khớp narration/master SRT; JPEG 1280×720; 8 master still/14 mobile still/10 cards + thumbnail kiểm trực quan. TECHNICAL PASS / EDITORIAL HOLD: 540p15 upscale/lặp frame, 36 distinct motion plates/70 shots, CGI giản lược, tín hiệu mô phỏng không số đo; chưa nghe/xem full realtime, chưa iPhone thật/duyệt hình thái/biên tập/xuất bản. Render 44 lần 547,8s worker elapsed, voice 287,066s worker elapsed, mix wall 37,076s/edit 198,213s/final QA 32,649s, API trả phí 0 USD, billing Actions chưa biết. QA/research/timed storyboard/SRT/SEO/recovery có trong repo; 5 file sidecar sẵn sàng. Chờ Library 2/2 + Drive 5/5, chưa tăng 19/100, lô04 4/5 hay sửa Matrix. Không MP4 GitHub/Drive; không mở #21.

## Phim 20 — BD-L016 — bàn giao kỹ thuật 22/12/2026 ICT (lượt 09/10)
- **TECHNICAL PASS / EDITORIAL HOLD** — Sứa Atolla: Tín hiệu báo động giữa biển sâu (Matrix 8:00, thực tế cả 2 bản 480,000s). Master `20-BD-L016-Sua-Atolla.mp4` 100952421 byte, SHA256 4ec10d35a8f1b8b23f8e19645a091502b4456ee8e7a288885138b5a90ea65c73; mobile `20-BD-L016-Sua-Atolla-mobile.mp4` 20708854 byte, SHA256 2c094418afd3e0d1f1deab9b448a21d629024600c310210c22f0d9846a90f939. Library 2/2 receipt succeeded và readback đúng tên/size/identity; local SHA/xattr version verified, link riêng chỉ gửi trong chat. Master 1080p30 (nguồn 540p15 upscale/lặp frame), mobile 540p30 burn-in H264/AAC LC yuv420p faststart, -14,4/-2,8 master, -14,1/-2,3 mobile. FFmpeg full decode v+a PASS, 14400 frames, SRT 136 cue không chồng khớp text, JPEG 1280×720, 8 master + 14 mobile still và 10 cards, SHA/size/thumbnail/still. 40 accepted plate, 36 distinct motion plate/70 shots có lặp, CGI giản lược và tín hiệu mô phỏng ngoài rãnh, chưa nghe/xem toàn bộ hoặc test iPhone thật, chưa duyệt morphology/biên tập/xuất bản.
- Drive lô04/phim20 đúng 5/5 tên/size: SEO.txt 2407, SEO.json 3402, vi.srt 17123, thumbnail.jpg 92125, QA.json 4761 bytes. Không trùng, không đổi quyền. Chỉ 5 sidecars; không MP4 trên Drive/GitHub (kể cả workflow artifact/release); không YouTube. QA/SEO/SRT/timed storyboard/research/recovery đã commit, DELIVERY_PENDING commit 59d9d0e56aec884c340d851740603bbd36be1a54. Render 50933821372 SUCCESS 132s wall, fix hero 50934536313 SUCCESS 82s wall, voice 50933821368 SUCCESS 134s wall. 15 ZIP verified SHA256/size/CRC chỉ MKV/JPG/WAV/log intermediate. 36 gốc, 4 hero thay; 44 lần render tổng worker elapsed 547,8s (không phải core CPU/wall), voice 287,066s worker elapsed, local mix 37,076s/edit 198,213s/final QA 32,649s wall (QA JSON ghi user/sys). API trả phí 0 USD; billing Actions/quota không có dữ liệu. 0 queued/in_progress trước release lock.
- **ĐÓNG LÔ GIAO 04 5/5: #16–20 (BD-L012–BD-L016), thời lượng thật 57:00 / 57:00, 10 MP4 Library và Drive 25/25 sidecars xác minh theo từng tên/size; 5 folder đúng, không trùng.** Tổng elapsed render đo 57,75 phút gồm các lượt sửa (sum worker elapsed, khác core CPU/wall). Workbook Matrix mới Git blob b2f6aeef26ab605acccefc44c67c7ffc09a47a59 / SHA256 57a228732b1c56497da0fc87d0ac4073e0b66841c24efbc4c1c55c47677d12b1. Chỉ sửa 35 ô 5 dòng phim dài + QA A2 và 4 dòng đóng lô; ZIP mở được, chỉ sheet2/sheet6 thay đổi, tất cả phần XML khác bao gồm 150 Shorts byte-identical, giữ styles/tab/validation/formulas; không bịa D7/D14. Script close_batch04.py và QA manifest phục hồi có trong repo. HOLD biên tập tất cả 5, chưa đăng.
- **Checkpoint 20/100 master kỹ thuật đã giao; tổng 229:28,3; lô giao 04 5/5 đã đóng; lô05 0/5.** Lượt 09/10 hoàn tất; từ checkpoint 11/100 đã giao 9 phim, còn đúng 1 lượt theo lịch. Lock #20 RELEASED sau Library/Drive/QA/Matrix; mobile giao trong báo cáo chat. Kế tiếp theo JSON **21 — BD-L017 — Cua Yeti và hệ sinh thái quanh miệng phun đáy biển (10:00)**. Không bắt đầu phim 21 trong lượt này; sau lượt10 báo tổng kết, dừng, không gia hạn.

## Phim 21 — BD-L017 — IN_PROGRESS lượt 10/10 (22/12/2026 ICT)
- HEAD trước khóa cb0292a82a9f77668d2e0bf5605392b5e61d393b; phim20 RELEASED, QA/hash verified từ HEAD, Library 2 tên/size khớp; Drive 5/5, 3 runs SUCCESS/15 artifact digest size khớp còn hạn; 0 queued/in_progress. Matrix HEAD b2f6aeef26ab605acccefc44c67c7ffc09a47a59 đã mở và đọc, lô04 đóng 5/5; JSON lô05 #21 BD-L017 — Cua Yeti và hệ sinh thái quanh miệng phun đáy biển (10:00). Checkpoint 20/100, 229:28,3; lô05 0/5. Không trùng #21 repo/Library/Drive (lô05 chưa có). Khóa nguyên tử phim21, chưa render/voice/MP4. Chỉ SV017, BC006, tài sản phụ cần thiết; giữ nguyên phim đã giao/150 Shorts/Matrix giữa lô. Lượt cuối, không mở #22, không tự gia hạn, không MP4 Drive/GitHub, không YouTube.

- Research BD-L017: mô tả Macpherson/Jones/Segonzac 2005 (K. hirsuta mẫu chuẩn 2228m, ghi rõ CL/TL), Goffredi 2008 vi khuẩn trên tơ, Thurber et al. 2011 K. puravida rò methane Costa Rica (hành vi/đồng vị/axit béo), Thatje và Marsh et al. 2015 K. tyleri nhiệt/đẻ trứng, NOAA PMEL nhiệt/pha trộn. Không gán hành vi farming cho K. hirsuta. 10 chương 55 đoạn/2725 từ whitespace; script + storyboard + research source. Reuse SV017 livingYeti 2 càng/3 đôi chân chính + đôi cuối nhỏ/tơ/khớp; BC006 dựng đá, khoáng plume và khuếch tán; CGI hirsuta duy nhất; loài khác thẻ đồ họa. 40 plate 8s 540p15, CPU render 10 job, TTS Thiện Minh 4 phần offline CPU; chỉ MKV/JPG/WAV/log intermediate ZIP, không MP4. Chờ run thực tế; giữ lock 21, không mở 22.

- BD-L017 #21 (lượt 10/10): original render 50943088699 (158s wall), speech 50943088749 (169s wall), all 14 intermediate ZIP SHA256/size/CRC verified. 55 PCM segments non-silent; mix 600s, 171 SRT cues, AAC preflight −14.4 LUFS/−2.6 dBTP. Reviewed 120 source stills; vent plume weak/mesh winding inward in close shots; targeted vent/habitat correction only, no voice rerun. IN_PROGRESS, 20/100 technical masters, no delivery increment. Original intermediates retain 7-day retention; correction workflow produces MKV/JPG only.

- Run sửa 50943916407 SUCCESS, wall 116s; 16/16 ZIP intermediate đã kiểm đúng size/SHA256/CRC, chỉ MKV/JPG/WAV/log. 8 vent/habitat thay mesh hướng normal và plume, 24 still fix 0/2/4s review: thân ống liên tục, luồng khoáng nhìn rõ, cua xa vùng plume; CGI cách điệu. 40 plate selected (32 gốc, 8 fix), 20 card đã kiểm bố cục. 32 clip không sửa preencode trong lúc chạy fix (không đo riêng wall/user/sys), local edit đang chạy; `accepted.json`, `thumb-source.txt` (claw1), `artifacts.json` và REPRODUCE.md cập nhật. Giữ IN_PROGRESS, 20/100 lô05 0/5; chưa có MP4 cuối/giao. Không mở #22.

- DELIVERY_PENDING #21: hai MP4 local thật, FFmpeg full decode v+a PASS, 600,000s/18000 frames H264/AAC LC yuv420p faststart. Master `21-BD-L017-Cua-Yeti.mp4` 1920×1080 30fps, 230610649 bytes SHA256 ed448337b4c514f05e125cdc82bbb15a226efb7aab19a563b2a2d98fab7aca12, −14,4 LUFS/−2,6 dBTP; mobile `21-BD-L017-Cua-Yeti-mobile.mp4` 960×540 30fps burn-in, 25674337 bytes SHA256 229852bd2dfca90410d2ae2d35d4772dde486475f3d26e2ee4f4e90f4d47af67, −14,1 LUFS/−2,3 dBTP. 171 cues, min 2,580s, no overlap; khớp narrative/muxed SRT, JPEG 1280×720, representative still/hash. 120 original +24 fix stills, 20 graphics cards, 10 master still/20 mobile still/thumbnail đã review. 38 distinct motion plates/84 shots, CGI giản lược (nguồn 540p15 upscale/lặp frame, không native), chưa nghe/xem full reel hoặc iPhone, chưa duyệt biên tập/hình thái/phát hành. 48 plate renders sum worker elapsed 731,5s, render wall 158s + fix 116s; voice wall169s, raw 653,69s, worker elapsed 411,675s; local mix 44,152s/edit 243,829s (không gồm 32 clip preencode chưa đo riêng)/QA 48,054s wall. API trả phí 0 USD, billing Actions/quota chưa biết. 5 metadata sidecars đã tạo; chưa lưu Library 2/2, Drive 5/5. TECHNICAL PASS / EDITORIAL HOLD; giữ lock và checkpoint tổng đã giao 20/100, lô05 0/5, Matrix không sửa. Không bắt đầu #22.

## Phim 21 — BD-L017 — bàn giao kỹ thuật 22/12/2026 ICT (lượt 10/10, kết thúc đợt)
- **TECHNICAL PASS / EDITORIAL HOLD** — Cua Yeti và hệ sinh thái quanh miệng phun đáy biển (Matrix 10:00, cả hai 600,000s/18000 frame). Master `21-BD-L017-Cua-Yeti.mp4` 230610649 byte, SHA256 ed448337b4c514f05e125cdc82bbb15a226efb7aab19a563b2a2d98fab7aca12; mobile `21-BD-L017-Cua-Yeti-mobile.mp4` 25674337 byte, SHA256 229852bd2dfca90410d2ae2d35d4772dde486475f3d26e2ee4f4e90f4d47af67. Library 2/2 create succeeded, readback exact filenames/size/identity, local SHA256 and xattr version0 verified. Link riêng chỉ giao chat; không đăng ID/link riêng tư lên repo. Master 1080p30 (nguồn 540p15 upscale/lặp frame, không native), mobile 540p30 burn-in, H264/AAC LC yuv420p faststart; loudness master −14,4 LUFS/−2,6 dBTP, mobile −14,1 LUFS/−2,3 dBTP. Full FFmpeg decode cả video/audio PASS; 171 SRT cue text match, no overlap, min 2,580s, JPEG 1280×720. 120+24 source still, 20 graphics, 10 master still, 20 mobile still, thumbnail/still SHA256 kiểm. 38 distinct plates/84 shots, CGI cách điệu/8s plates tái dùng, chưa nghe/xem đầy đủ hoặc iPhone thật, chưa duyệt hình thái/biên tập/YouTube. 
- Drive lô05/phim21 đủ đúng 5/5 tên/size & receipt identity: SEO.txt 2365, SEO.json 3505, vi.srt 22125, thumbnail.jpg 179447, QA.json 6221 bytes. Không trùng/đổi quyền. Không MP4 lên Drive/GitHub kể cả artifact/release. QA/research/SEO/SRT/timed storyboard/recovery đã commit, DELIVERY_PENDING commit 3009dc3274659cfc9eb202d1cdf0f0379b67f63d. Render 50943088699 SUCCESS 158s wall, fix 50943916407 SUCCESS 116s wall, voice 50943088749 SUCCESS 169s wall; 16 ZIP trung gian MKV/JPG/WAV/log hash/size/CRC verified, 0 queued/in_progress trước release; 48 renders 731,5s sum worker elapsed (khác core CPU/wall), 55 PCM raw 653,69s / voice worker elapsed 411,675s; mix wall44,152s/edit243,829s (không gồm 32 preencoded chưa đo riêng)/QA48,054s; API trả phí 0 USD, Actions billing/quota không có số liệu.
- **Checkpoint 21/100 master kỹ thuật đã bàn giao; thời lượng tổng 239:28,3; lô05 1/5 (10:00), chưa đóng.** Không cập nhật workbook giữa lô; giữ nguyên blob b2f6aeef26ab605acccefc44c67c7ffc09a47a59, 150 Shorts. Lock #21 RELEASED sau QA/Library/Drive. Kế tiếp theo JSON **22 — BD-L018 — Ốc chân vảy và bộ giáp đặc biệt dưới đáy biển (12:00)**. Chưa mở phim22.
- **Tổng kết đợt 10 lượt:** 10/10 phim mới #12–21 (BD-L008–BD-L017) theo đúng thứ tự, 110:00 thực tế, tăng 11/100→21/100. Readback tổng đợt: 20/20 MP4 Library đúng tên (10 master, 10 mobile), 10 thư mục phim Drive × đúng 5 sidecar = 50/50, không MP4. Lô03 và lô04 đóng 5/5, lô05 1/5. Tất cả technical pass/HOLD biên tập theo QA. Kết thúc lịch COUNT=10, không tự gia hạn, không bắt đầu phim22, không YouTube; chờ lệnh mới.


## Phim 22 — BD-L018 — IN_PROGRESS (đợt 22–31, lượt 01/10, 22/12/2026 ICT)
- HEAD trước khóa 641bf44697b827bd433ed7257bb5fddc22b554e0; phim21 RELEASED, QA/hash hồ sơ HEAD, Library 2 tên/size và Drive 5/5 khớp; 3 runs success/16 intermediate artifacts còn hạn, digest/size khớp; 0 queued/in_progress. Matrix b2f6aeef26ab605acccefc44c67c7ffc09a47a59 mở được, SHA256 57a228732b1c56497da0fc87d0ac4073e0b66841c24efbc4c1c55c47677d12b1; JSON #22 BD-L018 — Ốc chân vảy và bộ giáp đặc biệt dưới đáy biển (12:00). 21/100, lô05 1/5, 239:28,3; không trùng #22 repo/Library/Drive. Khóa nguyên tử #22 trước nghiên cứu; chưa có render/voice/MP4. Không sửa Matrix/Shorts/phim đã giao; không MP4 Drive/GitHub, không YouTube; không mở #23.

- Research BD-L018: Yao et al. (2010) multilayer shell mechanics, Chen et al. (2015) anatomy/taxonomy, Okada et al. (2019) sulfur pathways/ambient iron, genome (2020), Frontiers (2021) three morphotypes, museum and IUCN historical assessment. 62 narration segments/3097 Vietnamese whitespace words, 10 chapters; SV018 dark morphotype 276 procedural scales, in-place movement, no specimen measurement; BC006 vent/mat no fire; schematics other colors, organs, materials. CPU 40 8s 540p15 plates and 4 voice jobs, only MKV/JPG/WAV/log intermediate artifacts; no MP4. Source and render/voice workflows prepared; pending actual runs, keeping lock #22.

- Source commit d74e83cbfc2aaea058d58aa3860bb278fdea05a0; actual render run 50985405903, narration 50985405907 in_progress. Local edit, QA, metadata and recovery scripts generated and Python compiled successfully; target 720s/21600 frames. No master yet; keep #22 lock.

- 14/14 ZIP intermediates verified size/SHA256/CRC, all 10 CGI groups + 4 voice jobs completed SUCCESS. Reviewed 120 source stills (3 per 40 plates), including scale/shell/front/top/vent. CGI simplified; microorganism mats intersect rocks; intentional macro framing; no claim of actual footage, precision, or editorial acceptance. Accepted 40 plates and side1 thumbnail source. 62 voice segments merged, natural read 717.3s, measured worker elapsed sum 404.963s. Mixing local CPU, no MP4 yet. Keep #22 lock, no new render needed; resume from artifact manifest.

- DELIVERY_PENDING / QA kỹ thuật thực: 2 MP4 thật 720.000s / 21600 frames; master 1920×1080 30fps H264/AAC LC yuv420p faststart, 292189914 bytes SHA256 82509609f300daa9cb3c1a38fb4fd64eac25ff76f87cf720e369e0ce4bfba7c3, −14.4 LUFS / −2.6 dBTP; mobile 960×540 30fps H264/AAC LC yuv420p faststart burn-in, 28358613 bytes SHA256 933db00f33d77c700cba1a0be5f3ad0eb24a0cf0e3c64b17f431fada347a977a, −14.1 LUFS / −1.6 dBTP. Full video/audio decode FFmpeg PASS both. 190 cues không chồng, min 2.801s, đối chiếu SRT với lời dẫn/track master; thumbnail JPEG 1280×720 SHA256 933dcdd764aecf91a0849ab201de9740589239792936edf037be4deaeab14f2f; still SHA256 5999cb2a5d2dec209da5db787cee9bf23ef05e5ad3cad59cc03c661e26bf2018. 40 plates/98 shots; 120 source stills, 20 graphic cards, 10 master stills, 20 mobile stills + thumbnail reviewed. Source 540p15 upscale/frame repetitions not native; stylized CGI (simplified microbial mat overlap stones), masks/cards/diagrams, 8s plate reuse, approximate cue splitting; full editorial morphology/listening/iPhone playback HOLD, no publication. Render run 50985405903 SUCCESS wall193s; voice 50985405907 SUCCESS wall196s; 14/14 intermediate ZIP size/hash/CRC verified, 40 renders 980.1s sum per-plate worker elapsed (not core CPU/wall); 62 raw voice segments 717.3s / worker sum404.963s; local mix wall67.107s/edit334.271s/final QA59.653s (user/sys in QA JSON); API trả phí 0 USD, Actions billing unavailable. Library and Drive not yet written; keep lock #22, checkpoint delivered 21/100 until receipts verified.

- **BÀN GIAO KỸ THUẬT #22 / RELEASED (lượt 01/10 đợt phim22–31, 22/12/2026 ICT).** Local SHA256 được kiểm lại trước lưu. Library create receipt SUCCESS + readback đúng 2/2 tên/identity/dung lượng: 22-BD-L018-Oc-chan-vay.mp4 292189914 bytes; 22-BD-L018-Oc-chan-vay-mobile.mp4 28358613 bytes. Library không cung cấp remote SHA256 nên không tuyên bố remote hash; version xattr ghi vào file local. Drive lô05/phim22 xác nhận đúng 5/5 tên/size & receipt identity: SEO.txt 2409; SEO.json 3543; vi.srt 25234; thumbnail.jpg 162585; QA.json 5161 bytes. Không trùng, không đổi quyền, không MP4 Drive/GitHub (kể cả artifact/release); không YouTube. QA + code + research + timed storyboard + recovery đã commit, DELIVERY_PENDING a63fcf7d0cfc13c152e95f2ca3fde4bb2e5babba; 0 queued / 0 in_progress trước release.
- **Checkpoint 22/100 master bàn giao kỹ thuật, tổng 251:28,3; lô05 2/5 (22:00), chưa đóng.** Đợt 22–31: lượt 01/10 đã giao 1 phim / 12:00; không mở phim kế trong lượt. Workbook nguyên trạng blob b2f6aeef26ab605acccefc44c67c7ffc09a47a59; SHA256 57a228732b1c56497da0fc87d0ac4073e0b66841c24efbc4c1c55c47677d12b1; không sửa 150 Shorts. Lock #22 RELEASED. Kế tiếp theo JSON: **23 — BD-L019 — Cá đèn lồng và cuộc di cư thẳng đứng mỗi đêm (13:00)**. TECHNICAL PASS / EDITORIAL HOLD; không coi là duyệt. Không tự gia hạn lịch.


## Phim 23 — BD-L019 — IN_PROGRESS (đợt 22–31, lượt 02/10, 22/12/2026 ICT)
- HEAD trước khóa a4412f45e410d51fc5647dd9672498c91a5cda63; #22 RELEASED, QA hồ sơ HEAD, Library đúng 2/2 tên/size, Drive 5/5 đúng tên/size; cả 2 workflow prior SUCCESS, 14/14 intermediate artifacts digest/size khớp còn hạn; 0 queued/in_progress. Matrix blob b2f6aeef26ab605acccefc44c67c7ffc09a47a59, mở workbook cùng SHA256 57a228732b1c56497da0fc87d0ac4073e0b66841c24efbc4c1c55c47677d12b1; JSON và Matrix #23 BD-L019 — Cá đèn lồng và cuộc di cư thẳng đứng mỗi đêm (13:00). No duplicate #23 repo/Library/Drive. 22/100, lô05 2/5, 251:28,3. Atomic lock #23 trước research/render/voice, chưa có MP4. No Matrix/Shorts changes, no MP4 Drive/GitHub, no YouTube; no #24.

- Research BD-L019: 11 groups of verified scientific/regulatory sources, including Martin et al. 2024 (252 species / 34 genera then), de Busserolles & Marshall 2017, Mullan et al. 2023, Kwong et al. 2020 (regional weighted mean depth), Yang et al. 2026 (partial DVM), NOAA, MBARI and WHOI. 62 narration segments, 3552 Vietnamese whitespace words, 10 chapters; storyboard #23 780s. Existing SV019 lanternfish rig (20 stylized photophores, distinct fins, tail animation), BC004 midwaterColumn, SV067 copepod macro, grouped dusk ascent/dawn descent compressed in time and scale; original BGM/SFX, no real footage; editorial HOLD. CPU 40×8s plates and 4 VieNeu Thiện Minh jobs; workflow upload only MKV/JPG/WAV/log. New source committed, pending actual render/voice runs. Keep lock #23.

- Intermediate jobs completed SUCCESS: render 50994665408 wall 136 s, voice 50994665342 wall 215 s; 14/14 ZIP size SHA256 CRC verified; artifacts.json records exact IDs/digests and source HEAD. 40 distinct 8s 540p15 MKV source plates and 120 stills, 62 voice WAV segments 829.46s natural, summed voice worker elapsed 451.260s. Sampled all 120 source stills and all 26 rendered card images for gross morphology/layout: representative lanternfish/copepod, no gross clipping or unintended intersections identified, editorial specialist review pending. Intentional depth/night dimness; brighter grade for deep/night. Mix + editing in progress, no MP4 delivery yet; 22/100 unchanged, #23 remains locked. Recovery: use verified ZIP artifacts per REPRODUCE.md, no rerender or next film. No paid API.

- **DELIVERY_PENDING #23 — TECHNICAL PASS / EDITORIAL HOLD, 13:00.** Master `23-BD-L019-Ca-den-long.mp4` 1920×1080 H.264/AAC-LC yuv420p 30fps, 23400 frames, duration 780.0s, -14.4 LUFS / -2.5 dBTP, 191952407 bytes, SHA256 d9c1756f74307abf60cc1c05f58cf5e3fc5965fc733523cd607cfa52666cd778; mobile `23-BD-L019-Ca-den-long-mobile.mp4` 960×540 30fps 23400 frames, 780.01s, H.264/AAC-LC yuv420p + burn-in, -14.3 LUFS / -2.7 dBTP, 29778920 bytes, SHA256 dd6ffb4fe6664968aadb20538738f72f63dc3da5d5eaa33d803df087733d6bfe. Both faststart, full audio/video decode FFmpeg PASS after final mobile audio remux; 228 cues no overlap, 2 lines max, min 2.67s, master subtitle text matches SRT and narration. JPEG thumbnail 1280×720, 640×360 representative still (QA hashes). 40 source MKV plates 960×540 @15fps uplift to 1080p30 by upscale/frame repeat, not native; 26 cards, 107 shots, reused 8s plates; visual sample review 120 source stills, 10 decoded master chapter frames, 10 decoded mobile opener frames, 26 decoded distinct mobile cards and thumbnail. Approximate generic morphology, partial projected overlaps/dim night views, compressed time/scale, proportional subtitle timing; specialist morphology, audible listening/pronunciation, uninterrupted playback and physical iPhone HOLD. Mobile ~29.8MB rather than 15–25MB to preserve text readability. Research 13 source links/11 groups; no publication. Render 50994665408 wall 136s + 458.3s summed per-plate elapsed; voice 50994665342 wall 215s, 829.46s raw/451.260s summed worker elapsed, conform tempo 1.13912; local CPU mix 56.696s, edit 312.058s, first QA 54.162s, final QA including remux 107.471s wall (user/sys values in QA JSON), no paid API 0USD, Actions billing unavailable. Local hashes rechecked. No Library/Drive writes yet, keep lock #23 and checkpoint 22/100 until verified receipts. No MP4 Drive/GitHub and no #24. Workbook/150 Shorts unchanged.

- **BÀN GIAO KỸ THUẬT #23 / RELEASED (lượt 02/10 đợt phim22–31, 22/12/2026 ICT).** MP4 local final QA và SHA256 được kiểm lại trước lưu. Library create SUCCESS + readback 2/2 đúng tên/identity/dung lượng: 23-BD-L019-Ca-den-long.mp4 191952407 bytes; 23-BD-L019-Ca-den-long-mobile.mp4 29778920 bytes. No remote SHA256 exposed by Library; local SHA256 in QA; xattrs version/identity recorded locally. Drive lô05/phim23 xác minh đúng 5/5 tên, size & receipt identity: SEO.txt 2917; SEO.json 4227; vi.srt 28940; thumbnail.jpg 108344; QA.json 6527 bytes. Không trùng, không đổi quyền, không MP4 Drive/GitHub (kể cả artifact/release), không YouTube. QA + code + research + timed storyboard + recovery committed, DELIVERY_PENDING 801369f894754001ea768befea4323fb6d14472d; 0 queued / 0 in_progress before release. Technical pass; editorial HOLD remains.
- **Checkpoint 23/100 master bàn giao kỹ thuật, tổng 264:28,3; lô05 3/5 (35:00), chưa đóng.** Đợt 22–31: lượt 02/10 đã giao 1 phim / 13:00; cộng 2 phim / 25:00 (#22–23). Không mở phim kế trong lượt. Workbook nguyên trạng blob b2f6aeef26ab605acccefc44c67c7ffc09a47a59, SHA256 57a228732b1c56497da0fc87d0ac4073e0b66841c24efbc4c1c55c47677d12b1; không sửa 150 Shorts. Lock #23 RELEASED. Kế tiếp theo JSON: **24 — BD-L020 — Cá quỷ đen: Bí mật sinh sản dưới biển sâu (11:00)**. TECHNICAL PASS / EDITORIAL HOLD; không coi là duyệt. Không tự gia hạn lịch; đúng 10 lượt, không vượt #31.

## Lượt 03/10 — phim 24 BD-L020 — BLOCKED_PREPRODUCTION (22/12/2026 ICT)
- HEAD preflight 873ccb3fa639783512e600675afe3fced7f924e1; read AGENTS.md, PROGRESS.md, LONG_FORM_CHECKPOINT.md, delivery JSON, workbook exact Git blob b2f6aeef26ab605acccefc44c67c7ffc09a47a59 / SHA256 57a228732b1c56497da0fc87d0ac4073e0b66841c24efbc4c1c55c47677d12b1; opened sheets 100 phim dài, Lệnh Autopilot, QA và checkpoint. Correct next #24 BD-L020 — Cá quỷ đen: Bí mật sinh sản dưới biển sâu (11:00). No #24 repo production files or Library exact files found; Drive duplicate search could not be completed. Previous #23 RELEASED, QA TECHNICAL PASS / EDITORIAL HOLD; workflow render 50994665408 and voice 50994665342 SUCCESS; 14/14 intermediates digest/size valid and unexpired; 0 queued / 0 in_progress. Library #23 master 191952407 and mobile 29778920 bytes verified. Drive metadata readback of all 5 known #23 receipts: SEO.txt 2917, SEO.json 4227, vi.srt 28940, thumbnail.jpg 108344, QA.json 6527 bytes; all same known parent. This confirms five files still exist; exact folder count cannot be refreshed in this session.
- **BLOCKER:** Google Drive plugin installed/connected with read/write scope; metadata works, but runtime does not expose list_folder/list_folder_page/search/create_folder/upload_file, so cannot check folder duplicate or guarantee exactly five binary sidecars. Browser fallback reached Google sign-in, not an authenticated Drive folder; no login or changes attempted. No uploads, no MP4 generated, no workflow launched, no API paid costs, no production lock acquired or seized. No new film delivered. This appears to be session capability availability, not confirmed permanent; leave existing finite batch schedule intact, no new schedule.
- **RECOVERY:** On next authorized run check latest branch HEAD and active workflows again; inspect same #24 only. Restore/use Drive list/search, create folder and binary file upload via connected Drive tools; verify #23 exact 5/5 and #24 names/no duplicates. Only then acquire atomic production lock, research, write narration and storyboard, use existing SV020 male Melanocetus rig and SV001 female as appropriate (species-specific distinction, verify reproductive facts; do not assume permanent fusion), render CPU and QA, store Library/Drive and release. No #25 until #24 genuinely delivered. No Matrix edit mid-batch; no 150 Shorts changes, no MP4 Drive/GitHub, no YouTube. **Checkpoint remains 23/100, total 264:28,3; lô05 3/5, 35:00; next #24 BD-L020, 11:00.**

## Phim 24 — BD-L020 — IN_PROGRESS (lượt 04/10, 22/12/2026 ICT)
- Recovered preflight from HEAD 0e81b06ddc72dad570a248783c387b1b25e48c74. Drive list/create-folder/upload tools available again; #23 exact 5/5 verified same names/sizes, batch folders #21–23 only; #24 Library search no exact result. Prior run #23 render/voice SUCCESS, 14/14 artifacts valid, QA TECHNICAL PASS / HOLD, 0 queued/in_progress. Matrix blob b2f6aeef26ab605acccefc44c67c7ffc09a47a59 (workbook opened with identical Git blob), delivery JSON #24 BD-L020 — Cá quỷ đen: Bí mật sinh sản dưới biển sâu, 660s. Current 23/100, lô05 3/5. Acquire atomic lock #24 before production; no MP4 yet. No #25, workbook/150 Shorts unchanged, no MP4 Drive/GitHub, no YouTube.

## 22/12/2026 ICT — AUTOPILOT lượt 04/10: BD-L020 in progress

- IN_PROGRESS source 993d0f28f25082103b2fcddd206c374562bc1d50, film 24 only: render workflow 51015758340 / voice 51015758384 started. Source files, research, plan and recovery code now committed. Await completion, verify artifacts, inspect CGI, assemble & QA locally, Library master/mobile only, Drive sidecars exact 5. No completion increment, Matrix untouched. No duplicate render. API paid costs $0; render time pending measurement.

## Lượt 04/10 — Phim 24 BD-L020 — ĐÃ BÀN GIAO KỸ THUẬT / LOCK RELEASED (22/12/2026 ICT)
- **24 — BD-L020 — Cá quỷ đen: Bí mật sinh sản dưới biển sâu (11:00)**. TECHNICAL PASS / EDITORIAL HOLD; no YouTube, no publication approval. Source 993d0f28f25082103b2fcddd206c374562bc1d50; render workflow 51015758340 / voice 51015758384 SUCCESS; 14 verified intermediate ZIPs (size/SHA256/CRC), no MP4. QA DELIVERY_PENDING commit 0bb013d57473822af705413d63852d9d33a43402; now final delivery readback.
- Master `24-BD-L020-Ca-quy-den.mp4`, 660.000s, 1920×1080 30fps, 132175749 bytes; SHA256 ac9d7d3b3e3fbd427bbf82a25f9d191306e2c41fa5f16e02ceac5b42e17e925e, -14.4 LUFS / -2.7 dBTP. Mobile `24-BD-L020-Ca-quy-den-mobile.mp4`, 660.010s container, 960×540 30fps, 25180560 bytes; SHA256 bc293b9dbc7c5465eb6d5f5a4b93a87e72f2663cded7bdfb2ce740e051860add, -14.1 LUFS / -2 dBTP. Both 19,800 frames, H.264/AAC-LC yuv420p faststart, full decode video/audio PASS. Source CPU 540p15 upscale/repeat (not native). Mobile burn-in VI; 185 SRT cues, non-overlap, track text/narration match; 1280×720 thumbnail. 92 shots / 40 source plates / 23 cards, 120 source stills, 9 decoded master stills, 9 mobile openers and 23 mobile cards sampled. 13 research references; SV001 female, SV020 male, same-scale examples 12/2.5 cm and enlarged male, separate male/no lure, no manufactured physical contact/mating. CGI procedural, repeated shots, small subjects in wide view; HOLD continuous listening/viewing, morphology and physical iPhone playback/download test. No claim of all 15 gates. QA details docs/qa/BD-L020.md and films/BD-L020/master-qa.json.
- Actual measured sum per plate elapsed 390s (not CPU core-seconds); TTS worker elapsed sum 341.470s; local mix wall 51.133s/user 55.431s/sys 7.048s, edit wall 290.628s/user 1420.417s/sys 60.590s, final QA wall 45.893s/user 93.890s/sys 11.185s; API cost USD 0, Actions billing not observed. Offline CPU VieNeu-TTS v3 Turbo Thiện Minh, original synthetic music and SFX, ducking.
- Library unique master + mobile 2/2 receipt/readback exact names, media type, byte sizes 132175749 and 25180560; actual local SHA256 above. Drive batch 05 episode 24 folder readback **5/5, exact sizes and names**: 24-BD-L020-thumbnail.jpg 112805 bytes; 24-BD-L020-SEO.json 4403 bytes; 24-BD-L020.vi.srt 23805 bytes; 24-BD-L020-SEO.txt 3151 bytes; 24-BD-L020-QA.json 5873 bytes. No other files, no sharing change; no MP4 Drive/GitHub. Links/IDs private, not in Git. Source, scripts, research, SRT, SEO, QA, timed storyboard, recovery code committed.
- **Checkpoint 24/100 master bàn giao kỹ thuật, tổng 275:28,3; lô05 4/5 (46:00), chưa đóng.** Đợt 22–31: lượt 04/10 giao đúng 1 phim 11:00; cộng 3 phim #22–24 / 36:00. Workbook remains original blob b2f6aeef26ab605acccefc44c67c7ffc09a47a59 / SHA256 57a228732b1c56497da0fc87d0ac4073e0b66841c24efbc4c1c55c47677d12b1; 150 Shorts untouched. **Lock #24 RELEASED. Next #25 BD-L022 — Mosasaurus: Kẻ săn mồi của đại dương cuối kỷ Phấn Trắng (9:00)** per delivery JSON. Stop this run; no #25 production now. Existing finite 10-run schedule unchanged, no extension, no #32.

## Phim 25 — BD-L022 — IN_PROGRESS / LOCKED (22/12/2026 ICT)
- Atomic lock for only #25, Mosasaurus: Kẻ săn mồi của đại dương cuối kỷ Phấn Trắng, 540s, lô giao05. HEAD preflight 933f2fcaed0908bf66435452f5a9db888653968a; AGENTS/PROGRESS/checkpoint/order JSON fetched from exact HEAD, Matrix blob b2f6aeef26ab605acccefc44c67c7ffc09a47a59 / SHA256 57a228732b1c56497da0fc87d0ac4073e0b66841c24efbc4c1c55c47677d12b1 verified/opened; 0 queued/in-progress. #24 lock released, 2/2 Library names/sizes, Drive #21–24 each exact 5/5, #24 both run SUCCESS and 14/14 artifact size/digest/current expiry checked. #25 no existing production files, no matching Library or Drive folder. Checkpoint 24/100, lô05 4/5; no #26. Existing SV037/BC029, keep morphology limitations, label CGI. No MP4 Drive/GitHub, no YouTube. Matrix changes only after #25 exact delivery and QA, 150 Shorts unchanged.

- Research (13 sources), VO script 34 sections, storyboard and CGI stage ready. This source commit triggers 10 render workers (40 MKV 540p15 plates) and 4 offline CPU voice workers; recover from exact commit's workflow runs/artifacts, verify before edit. No MP4 artifacts. Local postproduction pending.

- Workflow source 24b1b7adc145c235f12eb87c6ab6be28fc460990, render run 51027007284, voice run 51027007184; at latest status queued/in_progress, no duplicate launch. Recovery scripts and original diagrams/edit/metadata code saved; actual QA, delivery and Matrix updates pending.

- Sampled initial source stills show small wide full-body composition, repeated side angles and limited visibility of far flippers. Add 8 genuinely new shot names (angle0–3/anatomy0–3) closer, oblique/overhead, gentler gape, using SV037; no duplicate renders or replacement of live jobs. Keep only visually accepted plates after review. All intermediate MKV, JPEG only.

- Render 51027007284 + supplementary 51027727438 + voice 51027007184 all SUCCESS, exact 16/16 artifacts verified byte size, SHA256 and CRC; 48 MKV plates each 960x540 15fps 120 frames; inspected 144 sampled source stills and chose 40, substituting all 8 new angle/anatomy shots for initial hero/fins. VO 34 WAV lines measured 455.19s, sum worker elapsed 227.7315s. Mix normalized (-14.3 LUFS / -2.8 dBTP, AAC intermediate), 122 SRT cues non-overlap. Local mastering in progress, no Library/Drive writes yet, no #26. Recovery exact artifact manifest and accepted list; reuse 32 locally preencoded clips if valid, or regenerate solely locally from verified intermediates. Matrix unchanged.

- **LOCAL TECHNICAL PASS / EDITORIAL HOLD; DELIVERY_PENDING.** Master 540.000 s, 1920x1080 30fps, H264/AAC-LC yuv420p faststart, 16200 frames, 110238546 bytes SHA256 44b6e6db562839882154f4a48917e6585b2cde434f8e2bfae099c520e6a8be4a, -14.3 LUFS -2.8 dBTP; mobile 540.010 s 960x540 30fps 20594176 bytes SHA256 8b79b6db7a31df5b324ab4256bb74bbe7297521497636d8110c947b515ca7e25, -14 LUFS -1.7 dBTP. Both FFmpeg full video/audio decode PASS; 122 SRT cues, no overlap, sampled burn-in. JPEG 1280x720, 22 cards, 75 shots, 40 distinct selected motion plates, source 540p15 upscale/lặp frame, not native. Measured plate elapsed sum 485.0s incl 8 new supplementary, not CPU-core/wall; TTS elapsed worker sum 227.7315s; API USD 0; Actions billing unknown. 144 source stills, 8 master stills, 8 mobile openers, 22 mobile cards sampled; HOLD procedural morphology, repeated shots, wide small subjects, audible listening, full editorial playback, physical iPhone test. QA/docs/recovery committed; **Library 0/2, Drive 0/5 (not yet uploaded, preserve pending lock); batch 05 remains 4/5, total 24/100; Matrix unchanged.**

## Phim 25 — BD-L022 — BÀN GIAO KỸ THUẬT / HOLD — LOCK RELEASED (22/12/2026 ICT, lượt 05/10)
- Mosasaurus: Kẻ săn mồi của đại dương cuối kỷ Phấn Trắng. Kế hoạch 09:00; master 540.000s, mobile 540.010s. Research 13 sources; SV037/BC029 CGI reconstruction, 10m nominal chosen; 48 plates rendered / 40 selected, 75 shots and 22 original source cards; tail fluke inference from related fossil, no claim of measured body or direct observation. Source 960x540 15fps upscale/repeat to master 1920x1080 30fps, not native. VieNeu-TTS v3 Turbo CPU Thiện Minh, original synthetic music/SFX ducking.
- Master 25-BD-L022-Mosasaurus.mp4, 110238546 bytes, SHA256 44b6e6db562839882154f4a48917e6585b2cde434f8e2bfae099c520e6a8be4a, -14.3 LUFS, -2.8 dBTP. Mobile 25-BD-L022-Mosasaurus-mobile.mp4, 20594176 bytes, SHA256 8b79b6db7a31df5b324ab4256bb74bbe7297521497636d8110c947b515ca7e25, -14 LUFS, -1.7 dBTP, 960x540 30fps burn-in; both H.264/AAC LC yuv420p faststart full video/audio FFmpeg decode PASS, 16200 frames, ffprobe exact. 122 SRT cues non-overlap and matches embedded track and narrative text; min 3.368s. Thumbnail JPEG 1280x720 (117926 bytes SHA256 638d67755a1fa29c63ee19cb89c7c3048f19f380a88328c1a240c570db820276); sampled representative still, all 144 source stills, 8 master stills, 8 mobile openers and 22 cards reviewed. No blanket assertion of all 15 gates. **HOLD** morphology stylized, repeated shots, small wide subject, proportional SRT timing, full audible listening/playback and physical iPhone download/playback unverified, no publication.
- Source commit 24b1b7adc145c235f12eb87c6ab6be28fc460990; supplementary 4cc41ed1d528ba3e331e4e7605341889124d0a4d; render 51027007284 + 51027727438 + voice 51027007184 SUCCESS, 16/16 artifact ZIP size/SHA256/CRC verified, no MP4. Measured plate elapsed sum 485.0s incl supplementary (not core CPU/wall). TTS worker elapsed sum 227.7315s. Local real/user/sys seconds mix {"real":38.811,"user":42.562,"sys":4.576}, preencode {"real":38.738,"user":268.67,"sys":10.378}, edit {"real":194.182,"user":910.22,"sys":33.754}, final QA {"real":33.931,"user":70.536,"sys":7.305}. Paid API USD 0, actual Actions billing unavailable. QA films/BD-L022/master-qa.json + docs/qa/BD-L022.md; timed storyboard, scripts, source, research and recovery saved.
- Library master + mobile 2/2 unique exact names, video/mp4, receipt and readback size 110238546 and 20594176; local SHA256 above, Library API not exposing remote hash. Drive 5/5 exact names/readback, SHA256 remote matches local all five, not shared: 25-BD-L022-SEO.txt 3004 bytes; 25-BD-L022-SEO.json 4198 bytes; 25-BD-L022.vi.srt 15716 bytes; 25-BD-L022-thumbnail.jpg 117926 bytes; 25-BD-L022-QA.json 6470 bytes. Batch05 retrospect verified all 10 Library names/sizes and all 25 sidecars across five folders. No private IDs/links in Git; no MP4 Drive/GitHub.
- **Lô giao 05 CLOSED 5/5: #21 BD-L017 10:00, #22 BD-L018 12:00, #23 BD-L019 13:00, #24 BD-L020 11:00, #25 BD-L022 9:00; total 55:00 / kế hoạch 55:00.** Technical PASS 5/5, editorial HOLD. API paid 0 USD; measured total plate elapsed 50.75 minutes, not core/wall. Excel after verified delivery: blob a2ce92d84de6292522e4197a76b5178d1d3abc20, SHA256 76732248e45385eb28f240e98ef4fb8e324356e13d34ebb3f3c8aad0bc9390a2; only long rows 21,22,23,24,26 columns M,N,O,P,V,W,X and QA A2/A38:D41 changed; original ZIP entries except sheets2/6 identical, 150 Shorts sheet3 byte identical, tabs, format, validation preserved; opened/verified. Matrix verification record matrix/batch05-verified.json. No D7/D14 or publication claims.
- **Checkpoint 25/100 master bàn giao kỹ thuật, tổng 284:28,3; lô05 5/5, lô06 0/5.** Đợt 22–31: lượt 05/10 giao đúng 1 phim 09:00, cộng #22–25 4 phim/45:00, mục tiêu tối đa 31/100. Lock #25 RELEASED only after all checks. **Phim kế tiếp #26 BD-L023 — Livyatan: Cá voi săn mồi của biển thời Miocen (15:00)** per JSON. Dừng lượt tại đây; không mở #26. Existing 10-run finite schedule unchanged, no extension, no #32; no YouTube publication.

## Phim 26 — BD-L023 — IN_PROGRESS / LOCKED (22/12/2026 ICT)
- Atomic lock on #26 only, Livyatan: Cá voi săn mồi của biển thời Miocen, 900s, lô giao 06. HEAD preflight 68c8afb0f2afacfbc0391a532d9a6b50028f70e3, AGENTS/PROGRESS/checkpoint/order JSON and Matrix fetched from exact HEAD. Workbook blob a2ce92d84de6292522e4197a76b5178d1d3abc20 / SHA256 76732248e45385eb28f240e98ef4fb8e324356e13d34ebb3f3c8aad0bc9390a2 opened; row 27 BD-L023 15 min, lô06 0/5, total 25/100. Zero queued/in-progress runs; #25 released, 3 successful runs and 16 artifact manifests checked; Library #25 2/2 exact sizes, batch05 Drive each 5/5; no #26 matching name/folder/work file; lô06 folder absent. No duplicate job. Use existing SV038/BC030 and original scientific CGI; no MP4 on Drive/GitHub, no YouTube, no Matrix edit until full batch06.

- Research from 11 source URLs and 60 Vietnamese segments/12 chapters; SV038/BC030 procedural CGI and 12×5 distinct intermediate plates, 4 voice partitions VieNeu-TTS v3 Turbo CPU Thiện Minh. Source push triggers the two workflows; no MP4 artifacts. Do not re-run active jobs. Local postproduction/QA pending.

- Source commit 75801a45237f23a4a3fe44c98692d31040a5a16e. Render workflow 51039521228 queued, voice workflow 51039521251 in progress; check actual workflow/job state and don't duplicate. Plan and local mastering/QA/metadata scripts committed; recover exact intermediate artifact IDs after SUCCESS, verify ZIP size hash CRC and every plate. No final MP4, QA, Library/Drive delivery yet. No Matrix edit.

- Initial sampled plates show large jaws and many near-identical left-side angles; added only 6 genuinely new opposite-side/front shots (reverse0–2, approach0–2), no rerender of any existing plate. Supplementary workflow triggered by this commit; use only visually accepted new plates, preserve originals for recovery. No MP4 artifacts.

- Initial CGI run 51039521228 and voice 51039521251: all jobs success; 16 ZIPs verified size/SHA256/CRC; 60 MKV and 180 stills sampled. Supplementary source 32f7de16f91cfc13d3a397db575e2d39479f41fa, run 51040398726 in progress (6 genuinely new plates, no duplicate render). VO raw 856.21s, worker elapsed sum 422.342416514s; mixed 900s, measured intermediate AAC -14.4 LUFS/-2.7 dBTP, 231 proportional SRT cues, tempo 1.01226. Mix local real 63.396s/user 68.827s/sys 6.762s. Preencode selected initial 54 plates (omit near-duplicate wide1,3,4, side3,4, surface4), in progress. Wait for exact supplementary artifacts before final mastering. No final QA/Library/Drive or Matrix changes.

- All 3 workflows SUCCESS (render 51039521228, supplemental 51040398726, voice 51039521251); 18/18 ZIP size SHA256 CRC verified, 66 MKVs each ffprobe -count_frames =120 960×540 @15 fps H.264; 198 JPEG samples viewed. Selected 60 =54 initial +6 new reverse/front; 6 wide/repetitious omitted. Two pectoral flippers, horizontal fluke and large paired tooth rows visible in sampled views; stylized reconstruction not specimen-valid, HOLD. Preencoded 54 clips local real71.202s/user492.155s/sys21.265s. Mastering now active, no new film. Artifact manifest and accepted list committed; reuse already valid local clips or reconstitute locally from exact ZIPs; never upload MP4 to GitHub/Drive. No Library/Drive write, no QA PASS until full check.


- **TECHNICAL PASS / EDITORIAL HOLD — DELIVERY_PENDING** 22/12/2026. Rendered master actual 900.000s 1920×1080 30 fps (27000 frames), 227540879 bytes SHA256 `906d708833f7706ac914f62279346ca98ee541791934e36e2bffb51c8d9c8660`, -14.4 LUFS/-2.7 dBTP; mobile 900.010s 960×540 30fps, 27889597 bytes SHA256 `a10df180c9742e671e4d25f375d55c1ea6eb91e9b670678cdda33cf1ff7d58c5`, -14.3 LUFS/-1.9 dBTP, H.264/AAC-LC yuv420p faststart, burn-in. Both full FFmpeg decode PASS; 231 non-overlap SRT cues, text matched narration/embedded stream. 1280×720 thumbnail and 60 decoded representative images viewed, 36 cards. 66 rendered/60 accepted/57 distinct selected actually used, 123 shots; rendered 540p15 upscale/duplicated frames, not native. HOLD Q06/editorial due illustrative morphology, simplified motion, repeated plates, pronunciation/listening/continuous playback/iPhone not verified, no publishing. Actual sum plate elapsed 748.9s, voice 422.342s, local post edit wall 356.411s (user 1657.555s/sys 69.275s), local QA wall 130.385s (user 205.181s/sys 22.213s). Paid API USD 0 (Actions bill unknown). See QA/recovery/manifest. Local 2 MP4s and 5 sidecars ready, Library 0/2 and Drive 0/5 not yet written. Lock retained, total 25/100 and batch06 0/5 until verified delivery; Matrix unchanged. Reuse files by exact size/hash; do not rerender. No MP4 on GitHub/Drive.


## Phim 26 — BD-L023 — ĐÃ BÀN GIAO KỸ THUẬT / EDITORIAL HOLD — RELEASED (22/12/2026 ICT)
- QA commit f1431af8f1e12db1658e86eaf3430a45395ecd23. Master `26-BD-L023-Livyatan.mp4` (227540879 bytes, SHA256 `906d708833f7706ac914f62279346ca98ee541791934e36e2bffb51c8d9c8660`), mobile `26-BD-L023-Livyatan-mobile.mp4` (27889597 bytes, SHA256 `a10df180c9742e671e4d25f375d55c1ea6eb91e9b670678cdda33cf1ff7d58c5`). Both actual local MP4 SHA256 and complete decode verified. Created 2/2 new persistent Library files once, receipt success and list verified exact unique names/sizes, version xattrs set; Library metadata has no server SHA256, no claim of remote hash. Deliver mobile via verified Library link in task chat, no duplicate save. No physical download/iPhone test yet. 27.89 MB mobile slightly over 25 MB preference, retained quality at 15 min. No MP4 committed/uploaded to GitHub/Drive.
- Drive `Bí Ẩn Đại Dương / Lô 06 - Phim dài / 26 - BD-L023 - Livyatan` exactly 5/5 sidecars (SEO.txt, SEO.json, vi.srt, thumbnail.jpg, QA.json with 26-BD-L023 prefix); all verified exact byte sizes and SHA256 matching local, correct folder, private, no permission changes, no duplicates. QA sidecar SHA256 `67b11a7cb16003ffaf38da690c885347153bda04fe446e3caf7ead2a98e10e89`; technical and editorial states separate. No 15/15 claim, no YouTube publication, no D7/D14.
- Matrix unchanged: batch06 not yet 5/5, workbook blob a2ce92d84de6292522e4197a76b5178d1d3abc20 and preflight SHA256 76732248e45385eb28f240e98ef4fb8e324356e13d34ebb3f3c8aad0bc9390a2. No Shorts or already delivered film edits.
- **Checkpoint 26/100 master bàn giao kỹ thuật, tổng 299:28,3; lô05 5/5, lô06 1/5.** Đợt 22–31 lượt 06/10: giao đúng 1 phim 15:00, cộng #22–26 5 phim/60:00. Lock #26 RELEASED after Library 2/2 and Drive 5/5 verified. **Phim kế tiếp #27 BD-L024 — Dunkleosteus: Cá bọc giáp của thời Devon (08:00)** per JSON. Dừng lượt; không mở #27 trước lượt kế tiếp. Existing schedule only; no extension, no extra schedule. No production of #32 in this round.


## Phim 27 — BD-L024 — IN_PROGRESS / LOCKED (22/12/2026 ICT)
- Atomic lock for #27 only, Dunkleosteus: Cá bọc giáp của thời Devon, 480s, lô giao 06. HEAD preflight 26edebef76443e07a50eb8aa836bbe4f67f2e7de, exact AGENTS/PROGRESS/checkpoint/order JSON and workbook blob a2ce92d84de6292522e4197a76b5178d1d3abc20 SHA256 76732248e45385eb28f240e98ef4fb8e324356e13d34ebb3f3c8aad0bc9390a2 opened, row BD-L024 8m; total 26/100, batch06 1/5. #26 lock released, all three runs completed success, 18 artifacts listed, Library 2/2 verified exact sizes, Drive 5/5 and no #27 folder/file; HEAD no active push run. No #27 state. Do not start another film, no MP4 on GitHub/Drive, no YouTube, no Matrix change until batch06 completed. Research, production and QA pending.

- Research 6 verified scientific/institutional sources; 32 Vietnamese narration segments / 8 chapters; original CGI SV039 using existing asset-swimmers rig (armored head/anterior torso, gnathal plates, side-to-side vertical caudal fin) with generalized sediment and water column; 40 8s MKV plates 540p15 in 8 render jobs; 4 voice partitions CPU VieNeu-TTS v3 Turbo Thiện Minh. Push of source triggers two workflows with per-ID concurrency and no MP4 artifacts. Do not duplicate; record actual run IDs and finish exact film. No technical delivery yet.

- Source f19158e6e3cd06dfce9623e55ebfcf985670436b. CGI run 51050286232 (8 job matrix), narration run 51050286155 (4 job matrix), actual all jobs active; no duplicated dispatch. Source review and local 480s mastering/metadata scripts committed; use exact artifacts after SUCCESS. SV039 rig from asset-swimmers; diffuse twilight-zone water column reused with neutral colors and original sediment; no actual twilight depth inference or Neogene scene (workflow label BC003 shorthand only). 16 explanatory cards with scientific citations; 8 chapters, 32 voice segments, 2263 words; actual chapter/shot timecodes generated after measured VO. No final MP4 or delivery yet. Lock retained.

- Initial runs 51050286232 and 51050286155 completed SUCCESS; 12/12 artifact ZIP sizes, digests and CRC verified. Voice 32 segments raw 536.68s, elapsed sum 330.129s, conformed tempo 1.2089566 to 480s; intermediate AAC -14.4 LUFS/-2.8 dBTP, 138 SRT cues, mix local real35.558s/user39.278s/sys4.149s. Inspected 120 source JPGs and checked all source frames with luma scan (downscaled 240×136). Identified actual black polygon beyond fish in angle0–4, side0–4, anatomy0–4, shelf0–4, reverse0–4, tail1/3/4; camera far=150 with radius145 environment and camera offset clips background. Fix film-specific far=250, same exact SV039 rig, rerender ONLY these 28 defective plates with separate recovery workflow/ZIP names; reuse 12 unaffected originals (jaw0–4, approach0–4, tail0/2; worst-dark-frame samples checked, dark area in mouth intentional). No re-render of voice, no new film; no MP4 upload. Preserve both manifests and validate new frame samples before final edit. Production lock retained, no delivery yet.

- Corrected source 2c35668539909c24b3a6ffca76cbcf99256677c1, run 51051144104 queued; render 28 rejected plates only. No other active film. Local mix completed; preencode 12 accepted originals only (jaw/approach/tail0/2), final compositor will reuse verified clips. Restore correction via six exact fix ZIPs; check_plates.py validates full decode/shape/count and black-luma scan after replacement. No final QA/delivery; total 26/100.


- Recovery workflow 51051144104: side/reverse/anatomy/shelf/tail jobs completed SUCCESS, 5 corrective ZIPs verified (17 ZIPs in total), corrected 23 plates sampled and black clipping no longer visible; angle job still active in Install rendering dependencies, do not rerender/cancel or steal lock. 35 motion plates encoded locally for reuse, 15 unaffected graphic cards preencoded. Local corrected preencode wall 38.111s/user260.332s/sys15.076s; card preencode 22.798s/user159.776s/sys7.904s. Await final angle artifact; if runner terminal failure, recover failed job only or decision from exact evidence; no next film. No final MP4, no technical QA or storage yet. Total remains 26/100.


- All three workflows completed SUCCESS (51050286232, 51050286155, 51051144104); 18/18 ZIP exact byte size, SHA256 and CRC verified, no MP4 artifact. Inspected 84 corrected JPG samples in addition to 120 initial and 12 worst-dark frames, 28 corrected plates now free of clipped horizon polygons in samples; all 40 final MKV full source decode, each 120 frames, H264 960x540 15fps. Final max black-luma pixels in corrected frames at 240x136 = 12; retained jaw closeups naturally dark. Select exact 40 accepted plates and angle3 thumbnail. Local final edit started, reuse 50 preencoded clips (35 motion, 15 cards). See artifacts.json, accepted.json, plate-scan.json, repair-record.json, recovery guide. No final QA/storage yet, lock retained; no next film. Total 26/100.


- #27 final local MP4 QA measured: TECHNICAL PASS / EDITORIAL HOLD. Master 480.000s 1920x1080 30fps H264/AAC-LC yuv420p faststart, 135148977 byte SHA256 b1ea789b856addca9098659c1173730d0d98aa71cc87f33833106aa6b6520dd6, -14.4 LUFS/-2.8 dBTP. Mobile 480.000s 960x540 30fps H264/AAC-LC yuv420p faststart and Vietnamese burn-in, 19991108 byte SHA256 8e4b130e625fb3e72dd95e2c507513ea20acfbff9fb732059c860bf8d244a2b8, -14.4 LUFS/-2.1 dBTP. Both full FFmpeg decode PASS, 14400 frames; 138 no-overlap SRT cues, text matched narration & embedded track, shortest 2.65s; JPEG 1280x720. 32 decoded still samples inspected (8 master, 8 mobile openers, 16 cards), thumbnail inspected; source CGI 540p15 upscale/repeat frame, NOT native. 40 unique plates, 68 shots, 28 corrective plates; actual plate elapsed sum 827.5s (not CPU core or workflow wall), voice elapsed sum 330.1285594439999s, local edit wall 171.321s and local QA wall 75.863s, API USD 0 (Actions billing unavailable). HOLD Q06, procedural stylized morphology/jaw/soft tissue, accelerated narration 1.209x, no independent audible listening/continuous playback/physical iPhone test. No 15/15 claim, no YouTube. Two local final MP4s + exactly five sidecars ready, no Library/Drive storage yet. Reuse exact sizes/hashes, do not re-render. Lock retained; progress remains 26/100, lô06 1/5. Matrix unchanged; no Shorts.


## Phim 27 — BD-L024 — ĐÃ BÀN GIAO KỸ THUẬT / EDITORIAL HOLD — RELEASED (22/12/2026 ICT)
- QA checkpoint 620b8264d8b090297fca764233e17e79eba4d1aa. Master `27-BD-L024-Dunkleosteus.mp4` (135148977 bytes, SHA256 `b1ea789b856addca9098659c1173730d0d98aa71cc87f33833106aa6b6520dd6`), mobile `27-BD-L024-Dunkleosteus-mobile.mp4` (19991108 bytes, SHA256 `8e4b130e625fb3e72dd95e2c507513ea20acfbff9fb732059c860bf8d244a2b8`). Both genuine MP4, full decode and exact local SHA256 verified, 480.000s. Created exactly 2/2 persistent Library files once; successful receipts and fresh list verify unique exact names and byte sizes matching verified local files; version attributes set. Library metadata does not provide remote SHA256: no assertion of remote hash. Deliver mobile via verified Library link in task chat; direct attachment unavailable. No physical iPhone download/playback test. No MP4 uploaded to GitHub, Drive, release or artifact.
- Drive `Bí Ẩn Đại Dương / Lô 06 - Phim dài / 27 - BD-L024 - Dunkleosteus` contains precisely 5/5 sidecar files; every listed file has exact local bytes and SHA256 matching remote metadata, correct parent folder, all private, no shares changed, no duplicates. `27-BD-L024-QA.json` 7208 bytes SHA256 `a16839998adc41078f6a825c0b93c41b1843a45cd58abf7646ea4b2e5a7dcd15`; `27-BD-L024-thumbnail.jpg` 125942 bytes SHA256 `dcabdc6140d20ead297a07fc8c7f13bc6f3102945de8392ded897fad395aeb0d`; `27-BD-L024.vi.srt` 18338 bytes SHA256 `2bcdd9736db3d4c874d3e295be94b295fdeb61a63fa2e772677107059f0222cc`; `27-BD-L024-SEO.json` 2720 bytes SHA256 `a575a155de03c16717a829b69de0bb4f059e0459210bfbd2f809928bbec0ff8a`; `27-BD-L024-SEO.txt` 1806 bytes SHA256 `3ad685fa75dd5b652d742828ab7fb6194e0ba443dd20cd0cf784d30e0602964d`. QA doc and recovery source committed, no YouTube publication; no D7/D14 or 15/15 claim.
- Technical PASS / editorial HOLD. Master -14.4 LUFS/-2.8 dBTP; mobile -14.4 LUFS/-2.1 dBTP; 540p15 CGI upscale/duplicate frames to 1080p30 not native; 138 nonoverlap cues, final visual samples reviewed. Q06 morphology pending: stylized skull/gnathal plates, guessed soft tissues, repeated shots and accelerated narration; no audible independent playback, continuous viewing, or iPhone test. Render plate elapsed sum 827.5s (68 attempts, 40 accepted, 28 repaired); TTS worker elapsed sum 330.129s; local edit 171.321s wall/user716.224s/sys30.299s; local QA 75.863s wall/user120.873s/sys13.649s. Paid API USD 0 (actual Actions billing unavailable).
- Matrix unchanged: batch06 not yet 5/5, workbook blob a2ce92d84de6292522e4197a76b5178d1d3abc20 and preflight SHA256 76732248e45385eb28f240e98ef4fb8e324356e13d34ebb3f3c8aad0bc9390a2. No Shorts or previously delivered films edited.
- **Checkpoint 27/100 master bàn giao kỹ thuật, tổng 307:28,3; lô05 5/5, lô06 2/5.** Đợt 22–31 lượt 07/10: giao đúng 1 phim 08:00; cộng #22–27 6 phim/68:00. Lock #27 RELEASED after Library 2/2 and Drive 5/5 verified. **Phim kế tiếp #28 BD-L025 — Liopleurodon: Thực hư kích thước bò sát biển cổ (10:00)** per JSON. Dừng lượt; không mở #28 trước lượt kế tiếp. Existing schedule only; no extension or extra schedule. No production of #32 in this round.


## Phim 28 — BD-L025 — IN_PROGRESS / LOCKED (22/12/2026 ICT)
- Atomic lock for #28 only, Liopleurodon: Thực hư kích thước bò sát biển cổ, 600s, lô giao 06. HEAD preflight 3a8d380c8bf51cc4472492bc035e0ce4ff774d3a, exact AGENTS/PROGRESS/checkpoint/order JSON and workbook blob a2ce92d84de6292522e4197a76b5178d1d3abc20 SHA256 76732248e45385eb28f240e98ef4fb8e324356e13d34ebb3f3c8aad0bc9390a2 opened, Matrix BD-L025 10m; total 27/100 and batch06 2/5. #27 RELEASED, 3 runs completed SUCCESS (8+4+6 artifact manifests), Library 2/2 exact sizes and Drive 5/5 confirmed; no #28 WORK_STATE/Library/Drive folder and HEAD no active push runs. No other film, no MP4 on GitHub/Drive, no YouTube or Matrix edit mid-lot. Research and production pending.


- Research completed: 2026 Bartlett et al. peer-reviewed publication record (37 assigned specimens, model range 2.46–8.09m; skull 24% skeletal length; historical 25m speculative, not contemporary evidence), Noè et al. 2003, Vincent et al. 2024, Muscutt et al. 2017 and University of Portsmouth report; primary links/limitations in research/BD-L025.md. Original narration 2593 Vietnamese space-separated words, 40 segments, 10 chapters, SV040 existing 6m nominal preview rig with distinct two pairs of flippers, short neck, short tail; camera far=250 avoids prior horizon clipping; generalized Jurassic sediment, no depth claim. 50 source MKV 540p15 plates on CPU across 10 job partitions; 4 CPU voice jobs VieNeu-TTS v3 Turbo Thiện Minh; source pushes trigger workflows once, per-ID concurrency, no MP4 artifacts. Storyboard plan, research, renderer/voice code committed. No QA or final MP4 yet; retain lock.


- Actual source run 51056600544 and voice 51056600503 at 81fc8442801ccbb1fdf6576d7fc8cf6a23a7d177. Voice 4 jobs active. Render 9 jobs terminal failure before first frame (apt stale package index, 404 libsndfile1_1.2.2-1ubuntu5.24.04.1 in FFmpeg dependency, exit 100, no plate files or artifacts), side job still active installing deps; wait for actual terminal before recovery; no duplicate plate render. No render-time numbers for failed dependency step. Recovery install refresh APT metadata before installing Chromium dependencies/FFmpeg; retry only missing groups after run terminal. Post-production scripts and 20 original diagrams/graphics layout verified text wrap (one line titles, no >2 body lines per bullet), no local MP4 yet. Lock retained; total 27/100; Matrix unchanged.


- Voice run 51056600503 all four artifacts received and exact bytes/SHA256/CRC verified; 40 CPU Thiện Minh segments raw 630.68s, worker elapsed sum 364.772s, mix tempo 1.1314675278, conformed narration 557.6498s, 0.412s ordinary gaps, audio 600s and 163 SRT cues; audio intermediate -14.4 LUFS/-2.6 dBTP. Local mix real58.411s/user53.667s/sys8.161s. Preencoded 14 original diagram cards, inspected samples; corrected label on 5 quantitative charts (not 'not to scale'), rereencoded only those 5; wall22.693s +9.429s (user149.711+56.113, sys6.009+4.637). Reuse these 14 cards and audio; no voice rerender. Render run 9 failed pre-render, side still active dependency install, no completed render artifacts yet; no production of other film. Total 27/100; lock held.


- Recovery decision: at 19:34 ICT nine partitions (angle, approach, dorsal, shelf, reverse, fin, tail, jaw, anatomy) are terminal FAILED before first render, zero artifacts; side remains live in installation. To avoid waiting on an unrelated stalled partition, retry ONLY the 9 terminal missing groups enumerated in recovery workflow, using refreshed APT / Playwright --with-deps, unique artifact names and separate per-ID recovery concurrency. Never dispatch side while its original job is live; do not cancel or touch that job, leave it to complete. Same single locked film; no overlapping plate names or next film. Voice remains complete and reused. No MP4 or technical delivery yet.


- Recovery run 51058788317 at b2651521ca88d86d8f74a3c795a0198c3313ed48 now active: 9 failure-only partitions; seven reached actual render, 2 installing; original side remains active in install. Do not rerender or dispatch already active names. Voice artifacts retained (4/4) and local audio mix ready. Recovery guide records exact run. Lock retained.


- At 19:40 ICT eight recovery groups verified (angle, anatomy, reverse, tail, shelf, approach, dorsal, jaw): 8 ZIPs exact bytes/digests/CRC, 40 distinct MKVs and 120 JPGs; all 120 images sampled visually, no former horizon black polygon seen; four flippers visible in dorsal view, jaw closeups intentionally crop rear body. Original side and recovery fin remain in dependency-install step; do not rerender either active group. Preencoded 40 received plates locally with consistent output settings; measured real 54.571s, user 384.513s, sys 18.956s, no final master/mobile yet. Reuse these clips; await exact two other groups; no next film. Lock retained, unchanged release count 27/100.


- At 19:45 ICT original job 157641921674 (side) is terminal CANCELLED during dependency installation, before render step (skipped), run 51056600544 terminal FAILURE, exact artifact list empty. Recovery fin is now rendering in run 51058788317 (do not touch). Atomic side-only recovery permitted after verified terminal status and absent artifact. New push workflow `.github/workflows/pilot-render-28-side.yml`, only side0..4 MKVs/JPGs, refreshed dependencies, independent concurrency; no MP4. No rerender of any previously validated group; retain lock.
