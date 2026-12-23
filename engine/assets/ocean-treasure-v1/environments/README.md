# Ocean Treasure V1 — bối cảnh 3D, BC801–BC820

Bản nháp procedural dùng Three.js và quy ước của Cine3D Ocean: trục Y đứng, vật liệu MeshStandardMaterial, hình học gọn, có nhóm độc lập để ghép cảnh. Mỗi phim có bốn cảnh khác chức năng và hình thể (không đếm lại đổi màu). Một số mặt nước/cỏ có pose theo thời gian; các cảnh kiến trúc và diorama là tĩnh. Không có texture/ảnh tải ngoài hoặc API trả phí.

- `build(THREE, id)` trả Group nguyên gốc, thêm vào scene như một asset. Kích thước là đơn vị cảnh gần đúng, phù hợp diorama nhưng không đo từ hiện trường.
- `pose(THREE, group, id, seconds)` chạy chuyển động minh họa tại thời điểm tuyệt đối, có thể tua lùi.
- `buildSet(THREE, id)` trả hợp đồng `{ group, props, anchors, bg, fog, light, update }` tương thích lớp gọi Ocean set; caller có thể đăng ký tùy chọn, không ghi đè các set hiện có.
- `matrix.json` ghi mục đích, phim, tham khảo và nâng cấp từng ID. Các link hỗ trợ ngữ cảnh, không cung cấp tọa độ hoặc bản vẽ hiện vật và không biến CGI thành bằng chứng tìm thấy xác tàu.
- `npm install` theo môi trường Cine3D sẵn có, rồi chạy `TREASURE_THREE=/absolute/path/to/three/build/three.module.js node engine/assets/ocean-treasure-v1/environments/test.mjs` (biến môi trường có thể bỏ nếu hệ phân giải Node đã tìm được `three`). Kiểm tra sau đó bao gồm 20 bounds, hình học, vật liệu, khôi phục pose, không trùng hình, adapter structure. Đây không phải review hình ảnh hoặc chuẩn phát hành.

Điểm nháp sau render và các giới hạn QA của từng mã được quản lý riêng trong Master Asset Matrix của cả pack.
