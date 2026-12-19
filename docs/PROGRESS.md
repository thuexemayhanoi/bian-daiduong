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
