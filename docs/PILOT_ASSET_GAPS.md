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

## Mục tiêu QA do chủ dự án gửi
Thang đo ở `engine/pilots/qa-targets.json`: kiến trúc, thiên nhiên, đạo cụ, khuôn mặt hư cấu, hình thể/trang phục, diễn xuất, góc máy ≥8; chuyển động và khẩu hình Việt ≥7; ánh sáng/bóng, hiệu ứng kinh dị nếu có, âm thanh/lồng tiếng và liên tục ≥9.

Điểm về khẩu hình, diễn xuất, liên tục, góc máy và nghe phải dựa trên mẫu động/chuỗi cảnh có âm thanh; **không được chấm dựa vào JPG hoặc PASS CI**. Gương mặt người thật vẫn là bóng/mờ; khẩu hình không áp dụng cho voice-over; hiệu ứng kinh dị không áp dụng nếu pilot không có cảnh như vậy. Dùng `check-pilot-qa.mjs <biên-bản.json>` để liệt kê tiêu chí chờ/bị thiếu bằng chứng. Chạy không đối số phải return 3 và tất cả PENDING, không mở quyền sản xuất tự động.

## Đã duyệt lần đầu ở lô Mariana (20/12/2026)
- [XP001](../previews/XP001.jpg) Chưa đạt: rìa men–chân răng và răng cưa đã rõ, màu/chất liệu và độ dày chưa khớp mẫu đo.
- [XP002](../previews/XP002.jpg) Chưa đạt: đã rõ gờ đá, cát và cụm tảo; mảng đá còn lặp, ánh sáng còn phẳng.
- [XP003](../previews/XP003.jpg) Đạt cho **đồ họa tĩnh** 16:9 và 9:16; thang 0–11.000 m, đánh dấu 10.935 m là trị số tham chiếu của NOAA.
- XP004 và XP005 vẫn bản nháp. Không trộn năm mã XP vào tổng Asset Bible.

XP004 và XP005 đã duyệt lại ảnh sau chỉnh, vẫn Chưa đạt; bề mặt còn đồng đều và chưa đối chiếu với một thiết bị thật đủ tư liệu. Tổng phụ trợ: 1 đạt tĩnh, 4 chưa đạt; không làm đổi số đếm 161 mã gốc.
