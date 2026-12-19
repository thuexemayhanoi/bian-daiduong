# Lệnh cho Codex: dựng toàn bộ tài sản từ A đến Z (155 món)

Dán nguyên khối dưới vào Codex mở repo `thuexemayhanoi/bian-daiduong`. Hết phiên thì dán lại: tiến độ nằm trong `docs/ASSETS.md`.

```
Bạn làm việc trong repo thuexemayhanoi/bian-daiduong. Đọc AGENTS.md (luật + Asset Bible), docs/PROGRESS.md,
engine/SOURCE.md và engine/cine3d/docs/OCEAN_UPGRADE.md. Luật trong AGENTS.md là bắt buộc.

NHIỆM VỤ: dựng TOÀN BỘ tài sản trong Asset Bible của AGENTS.md: 80 sinh vật SV001–SV080, 26 tàu và đồ vật PT001–PT026,
31 bối cảnh BC001–BC031, 10 kiểu người NG001–NG010, 8 đồ họa DH001–DH008, 6 âm thanh/hiệu ứng AT001–AT006.
Giữ đúng mã. Tự dựng bằng code (procedural) theo cách engine hiện có dựng 6 loại sinh vật và 7 bối cảnh; chỉ dùng
mô hình/âm thanh tải ngoài nếu giấy phép CC0 hoặc công khai, và ghi giấy phép vào docs/LICENSES.md.

BƯỚC 0 – Chuẩn bị:
- Đọc code ocean hiện có (engine/cine3d/engine/ocean-*.js, kit, presets, ocean/test-ocean.mjs) để nắm cách khai báo
  một "kind" sinh vật (hình khối, vật liệu, khớp, động tác), một "set" bối cảnh, một camera preset, một cue âm thanh.
- Tạo docs/ASSETS.md: bảng tất cả 161 mã với cột Mã | Tên | Loại | File | Test | Ảnh | Điểm | Trạng thái (Chưa làm/Đang làm/Đạt/Chưa đạt) | Ghi chú.
- Thử cài Chromium để render tại chỗ: apt-get install -y chromium (hoặc chromium-headless-shell), hoặc
  PLAYWRIGHT_DOWNLOAD_HOST=https://cdn.npmmirror.com/binaries/playwright npx playwright-core install chromium.
  Ghi kết quả vào docs/PROGRESS.md.

BƯỚC 1 – Đường xem ảnh (bắt buộc trước khi dựng):
- Viết engine/cine3d/tools/asset_preview.mjs: nhận danh sách mã, dựng cảnh xem trước cho từng mã (sinh vật: 4 góc +
  2 tư thế bơi/tấn công + thước tỉ lệ 1 m và hình người cao 1,8 m; tàu/đồ vật: 3 góc + thước; bối cảnh: 3 góc máy;
  người: đứng + bơi/làm việc; đồ họa: khung 16:9 và 9:16), xuất previews/<MÃ>.jpg (rộng 1280).
- Nếu Chromium chạy được tại chỗ: render ngay. Nếu KHÔNG: tạo .github/workflows/asset-previews.yml
  (workflow_dispatch + push vào engine/**/assets/** hoặc engine/cine3d/engine/**) chạy asset_preview.mjs trên
  ubuntu-24.04 với toolchain giống ocean-validation.yml, rồi commit previews/*.jpg về main. Sau mỗi lần push, đợi workflow
  xong, git pull, rồi MỞ từng previews/<MÃ>.jpg để xem. Không được chấm điểm khi chưa xem ảnh.

BƯỚC 2 – Dựng theo thứ tự, mỗi đợt 5 mã:
  a) Tài sản pilot trước (bảng "Ưu tiên cho 5 phim pilot" trong AGENTS.md).
  b) Toàn bộ sinh vật SV001–SV080 → c) PT001–PT026 → d) BC001–BC031 → e) NG001–NG010 → f) DH001–DH008 → g) AT001–AT006.
  Với mỗi mã:
  1. Ghi docs/assets/<MÃ>.md: ít nhất 2 nguồn hình thái/kích thước/tầng sâu (bài báo khoa học, bảo tàng, NOAA, MBARI,
     viện hải dương; truyền thuyết: văn bản gốc); số đo chính (dài, nặng, tỉ lệ đầu/thân/vây), màu, cách bơi, môi trường.
  2. Viết code tài sản + test node (hình khối dựng được, động tác xác định theo thời gian, không NaN, số tam giác hợp lý).
  3. Render xem trước, MỞ ẢNH, tự chấm khắt khe (thang 10) theo mục tiêu: Hình thể/giải phẫu 8, Tỉ lệ đúng nguồn 8,
     Chất liệu/màu 8, Chuyển động 7, Ánh sáng-bóng đổ 9; bối cảnh thêm Kiến trúc 8, Thiên nhiên 8.
     Hạng mục nào dưới mục tiêu thì sửa và render lại, tối đa 3 vòng; không đạt thì ghi điểm thật và lỗi còn lại.
  4. Cập nhật dòng mã đó trong docs/ASSETS.md.
  Sau mỗi đợt 5 mã: chạy test-ocean.mjs và test của tài sản mới, commit "Tài sản: <mã đầu>–<mã cuối>", push.

QUY TẮC NỘI DUNG:
- Loài tuyệt chủng: tái dựng theo hóa thạch và nghiên cứu hiện hành, ghi "tái dựng" trong metadata.
- Thủy quái truyền thuyết: theo mô tả truyền thuyết gốc, metadata "Truyền thuyết"; Người cá, Atlantis cũng vậy.
- Người thật (Shackleton, Piccard, Walsh…): chỉ dạng bóng hoặc tái hiện mờ, không làm giống mặt thật.
- Âm thanh Bloop, cá voi 52 Hz: chỉ dùng bản ghi thật nếu xác minh được giấy phép; nếu không thì tổng hợp và ghi rõ.
- Không máu me quá mức: cảnh săn mồi chỉ gợi ý, không chi tiết thương tích.
- Mỗi tài sản phải chạy được trên CPU ở cấu hình FAST; ghi thời gian render ảnh xem trước.

KHÔNG: sửa Matrix của kênh khác, dùng API trả phí, commit video/out/, báo "Đạt" khi chưa mở ảnh, bỏ qua mã nào.
KẾT THÚC mỗi phiên: ghi vào docs/PROGRESS.md số mã Đạt / Chưa đạt / Chưa làm theo từng nhóm và đợt tiếp theo.
Khi 161/161 có trạng thái Đạt hoặc Chưa đạt kèm lý do: dừng, không tự làm phim, báo lại.
```
