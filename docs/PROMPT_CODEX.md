# Lệnh cho Codex (hoặc Claude Code): dựng kênh Bí Ẩn Đại Dương

Mở Codex với repo `thuexemayhanoi/bian-daiduong`, dán nguyên khối dưới. Hết phiên thì dán lại: Codex đọc mục "Tiến độ" trong `docs/PROGRESS.md` để làm tiếp.

```
Bạn làm việc trong repo thuexemayhanoi/bian-daiduong (kênh YouTube tiếng Việt "Bí Ẩn Đại Dương").
Đọc AGENTS.md, README.md và file matrix/MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO_V2.xlsx (đọc kỹ sheet "Lệnh Autopilot"
và "QA và checkpoint"). Luật trong CLAUDE.md là bắt buộc. Ghi tiến độ sau mỗi bước vào docs/PROGRESS.md
(đã làm gì, lệnh đã chạy, kết quả, lỗi còn lại) và commit + push sau mỗi bước.

BƯỚC 1 – Chép engine:
- git clone --depth 1 --branch ocean-documentary-v1 https://github.com/thuexemayhanoi/video-youtube /tmp/vy
- Chép sang repo này: /tmp/vy/cine3d -> engine/cine3d (bỏ thư mục build, node_modules, file video),
  cùng những file mà cine3d/ocean cần chạy (đọc cine3d/docs/OCEAN_UPGRADE.md, cine3d/tools/ci_v2.sh,
  .github/workflows/ocean-validation.yml để biết phụ thuộc). Ghi rõ nguồn và commit gốc vào engine/SOURCE.md.
- Chép workflow ocean-validation.yml sang .github/workflows/, sửa đường dẫn cho cấu trúc mới.

BƯỚC 2 – Chạy kiểm tra thật (không được báo đạt nếu chưa chạy):
- Cài theo hướng dẫn của engine (Node 22+, three.js r170, Chromium, ffmpeg, numpy/scipy/soundfile; không cài toàn cục).
- Chạy: node engine/cine3d/ocean/test-ocean.mjs ; python3 engine/cine3d/ocean/test_audio.py ;
  bash engine/cine3d/ocean/run-benchmark.sh bench-reef FAST ; bash engine/cine3d/ocean/run-benchmark.sh ocean-demo-001 FAST
- Xem các ảnh still xuất ra. Ghi thời gian render, RAM, lỗi vào docs/PROGRESS.md. Sửa lỗi tới khi chạy được.
  Nếu môi trường không có mạng hoặc thiếu Chromium thì ghi rõ bước nào không chạy được và dừng ở đó.

BƯỚC 3 – Pilot phim BD-L001 "Vì sao cá cần câu phát sáng giữa bóng tối biển sâu?" (10 phút):
1. research/BD-L001.md: ít nhất 2 nguồn tin cậy có URL (nghiên cứu khoa học, viện hải dương, bảo tàng), ghi rõ dữ kiện / suy đoán.
2. scripts/BD-L001.md: lời dẫn tiếng Việt, mở bằng câu hỏi trong 5–15 giây, mạch kể tự nhiên, 8–15 phút đọc.
3. storyboards/BD-L001.json: shot list có timecode, bối cảnh biển (twilight_zone, abyss_plain…), sinh vật, góc máy
   (reveal_from_dark, wide_abyss_establish…), ánh sáng, tiếng động, nhạc.
4. Giọng: VieNeu-TTS v3 Turbo offline, giọng nam "Thiện Minh" (cài theo https://github.com/pnnbao97/VieNeu-TTS;
   không dùng 6 giọng v2 Binh/Tuyen/Vinh/Doan/Ly/Ngoc vì giấy phép phi thương mại). Xuất phụ đề SRT khớp giọng.
5. Render 1920x1080, 30 fps bằng engine; trộn giọng + tiếng động + nhạc, master -14 LUFS, đỉnh <= -1.5 dBTP, MP4 H.264/AAC.
6. Thumbnail 1280x720 đúng nội dung, không câu view sai sự thật.
7. Chấm 15 cổng Q01–Q15 trong sheet "QA và checkpoint", ghi kết quả vào docs/qa/BD-L001.md.
8. Cập nhật dòng BD-L001 trong Matrix: Trạng thái nguồn, Trạng thái sản xuất, QA, MP4/run/commit, Render (phút), API (USD).
   Không commit file MP4 (out/ đã bị bỏ qua); ghi đường dẫn hoặc link nơi lưu.

BƯỚC 4 – Làm tương tự 4 phim pilot còn lại (BD-L021, BD-L036, BD-L051, BD-L086) rồi 20 Shorts pilot gắn với chúng
(9:16, 1080x1920, 40–55 giây, hook 0–3 giây).

KHÔNG: đăng YouTube, sửa Matrix của kênh khác, dùng API trả phí, commit video, báo "xong" khi chưa có bằng chứng chạy thật.
Cuối phiên: tóm tắt trong docs/PROGRESS.md số phim đạt QA, lỗi còn lại và bước tiếp theo.
```
