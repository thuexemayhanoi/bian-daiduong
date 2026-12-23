# Ocean Treasure Asset Pack — V1

150 bản nháp dành cho Merchant Royal, Flor de la Mar, La Buse, El Juncal và Blackbeard. Phân loại và kết quả từng lô ở [Matrix](MASTER_ASSET_MATRIX.csv), [báo cáo](BATCHES.md). Không mở phim, không thay đổi Matrix phim hoặc các mã tài sản cũ.

## Dùng trong Cine3D

- Mesh: `import {buildTreasureAsset} from './engine/assets/ocean-treasure-v1/index.mjs'`; lấy hàng từ `MASTER_ASSET_MATRIX.json`, gọi với cùng đối tượng THREE của Cine3D, thêm `root` vào scene, dùng `applyPose(t)` nếu model có tư thế chuyển động. Các mesh dùng đơn vị cảnh và bị chuẩn hoá khung ở preview; đặt tỉ lệ theo cảnh trước khi dùng. Các tên tài sản và mốc thời đại là tư liệu cho tái dựng, không phải nhận dạng khảo cổ.
- Chạy QA cục bộ: `TREASURE_NODE_MODULES=/path/to/node_modules node engine/assets/ocean-treasure-v1/render.mjs engine/assets/ocean-treasure-v1/ships/matrix.json`. Thư mục dependencies phải có Three 0.170.x, playwright-core và bản Chromium CPU (`@sparticuz/chromium` hoặc `CINE3D_CHROMIUM` đặt đường dẫn executable). Lặp lại với matrix của nhóm mesh khác; đồ họa và hiệu ứng có bộ kiểm thử riêng.
- Preview được dựng bằng CPU/SwiftShader, ba góc; evidence chứa bounding box, số mesh/triangles, vùng pixel khác nền, biên clipping, thời gian đo và ghi chú chuyển động. Đây là bộ thử vào scene graph Cine3D, không phải render phim hoặc benchmark toàn pipeline.

## Ngưỡng

- V1 **3/10 DRAFT PASS**: đúng loại khối/chức năng ở mức sơ bộ, vật liệu/màu và ánh sáng nhận ra trong preview, camera thấy tài sản và kiểm được hình thực, scene graph và file đầu ra hợp lệ. Giới hạn chi tiết/tỉ lệ thời đại/màu sắc vật lý và ổn định trong shot dài chưa được duyệt. Tài sản tĩnh ghi chuyển động N/A; nếu có rig, ảnh là mẫu tư thế, không thay kiểm chuyển động liên tục. Âm thanh kiểm file/tín hiệu/quyền dùng riêng, không giả định đã nghe.
- HOLD nếu không có bằng chứng kiểm thử hoặc dưới ngưỡng. V2 5/10: sửa hình thể/tỉ lệ và chức năng; V3 7/10: làm chi tiết và duyệt ánh sáng/chuyển động; V4 9/10: xác minh tư liệu, xem cảnh hoàn chỉnh và kiểm độ ổn định trong shot thật.
- Chi phí API trả phí: 0 USD. Không commit MP4, thông tin tài khoản hoặc dữ liệu riêng tư. Hình/âm procedural gốc; nguồn tham khảo không ngầm cấp quyền sao chép.
