# Kiểm kê phụ trợ cho 5 pilot
Không tăng, đổi tên hoặc điền trùng 161 mã gốc. Nhóm XP chỉ là nháp phụ trợ, không phải mục mới trong Asset Bible.
## Thiếu thực sự trong bảng
| Mã phụ | Thiếu ở đâu | Bản nháp bù |
|---|---|---|
| XP001 | BD-L021: răng hóa thạch chưa có mã riêng | Răng cưa Megalodon dạng hiện vật, không sao chép mẫu. |
| XP002 | BD-L051: rạn đá ven bờ không đồng nhất với BC001 rạn san hô | Cảnh thềm đá ôn đới có cụm tảo, dùng trước khi đối chiếu bờ biển cụ thể. |
| XP003 | BD-L086: DH002 hiện dừng ở 1.000 m | Thước tuyến tính 0–11.000 m, mốc NOAA 10.935 m. |
## Đạo cụ cận cảnh và nhân vật
- XP004: cụm camera/đèn quan sát, dùng lại robot PT012 cho toàn cảnh.
- XP005: ống mẫu nước và giá treo nghiên cứu hiện đại, không gán cho chuyến Trieste 1960.
- Các vai thủy thủ, thuyền trưởng, nhà hải dương học và phi hành đoàn dùng lại NG002/003/004/006. Piccard và Walsh chỉ là hai vai silhouette không mặt, không mô phỏng giọng.
- `node engine/cine3d/tools/check-pilot-assets.mjs` kiểm tra phụ thuộc của 5 pilot và bảo vệ số đếm; không tạo storyboard sản xuất, clip hay phát hành.
## Nợ QA/dụng cụ sản xuất
Đã có bộ dựng nháp, bộ xem ảnh, test hồi quy ocean, voice và các mẫu audio. Tài sản mới chủ yếu nối vào **trình xem trước**, chưa khẳng định 161 mã dùng thẳng được trong storyboard production. Phải kiểm thử cầu nối asset-ID → scene/motion, nghe mẫu âm thanh, đối chiếu chất liệu/tỷ lệ từng lô, kiểm nhãn nguồn và duyệt ảnh. Không tính đường dẫn tồn tại là đạt QA. Ngoài 5 pilot, kiểm khi đọc từng storyboard; không tự bịa đạo cụ của tập chưa có cảnh.
