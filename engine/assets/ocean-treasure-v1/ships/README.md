# Tàu/xác tàu: PT801–PT815

Mười lăm tài sản procedural gốc, đầu ra là Three Object3D cho Cine3D, **CGI minh họa**. Không có mô hình, hình ảnh hay texture chép từ nguồn. Không có vũ khí hoạt động; bối cảnh tàu bị đắm chỉ mô tả mỹ thuật ở mức nháp. Bảng `matrix.json` giải thích chứng cứ và giới hạn riêng của từng mã: hồ sơ lịch sử không xác nhận tỷ lệ dựng; trường sườn/xác tàu giả thuyết không phải ảnh hiện trường. Các hệ số làm việc không phải kích thước khảo cổ đã đo.

`build(THREE, id[, condition])` tạo gốc +X hướng mũi, +Y lên; `pose(THREE, root, id, timeSeconds)` chỉ tạo chao thân trình diễn, không mô phỏng sóng/vải. `condition` chấp nhận `intact`, `damaged` hoặc `wreck`; test xác nhận đủ ba trạng thái có hình học khác cho PT801, PT804, PT810 và PT813. Mặt cắt hầm, xuồng hở, mảng đuôi vùi, sườn lộ và sống tàu thấp là kết cấu riêng. Thùng/kiện tùy phối cảnh do lệnh dựng tàu chèn để đọc tỷ lệ, không được đếm thành mã mới.

## Kiểm tra

Tại thư mục gốc repo, chạy `node engine/assets/ocean-treasure-v1/ships/test.mjs /đường/dẫn/node_modules/three/build/three.module.js`. Test dựng với Three thật, duyệt vị trí/chỉ số mesh, khung kích thước và vật liệu, kiểm tính lặp lại, khác biệt hình học từng ID, phản hồi của chao thân (hoặc tư thế tĩnh), và các biến thể trên. Kiểm hình theo ảnh ba góc ở pack; không dùng kết quả này thay duyệt hình thái lịch sử, chạy cảnh dài, hoặc duyệt xuất bản.
