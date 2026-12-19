# Hướng dẫn cho Claude khi làm việc trong repo này

- Kế hoạch gốc là `matrix/MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO1.xlsx`. Đọc sheet "Lệnh Autopilot" và "QA và checkpoint" trước khi làm. Giữ nguyên ID (BD-L…, Short) và liên kết Short với phim nguồn.
- Kênh này tách biệt với kênh Linh Thú: không sửa Matrix hay file của kênh khác.
- Làm pilot trước (5 phim dài + 20 Shorts). Không sản xuất hàng loạt khi chưa qua QA và chưa có số liệu 7–14 ngày.
- Mỗi ID cần ít nhất 2 nguồn tin cậy (nghiên cứu khoa học, cơ quan hải dương, bảo tàng, khảo cổ, báo cáo điều tra). Phân biệt rõ dữ kiện, suy đoán và truyền thuyết; gắn nhãn CGI / tái dựng.
- Giọng đọc: giọng nam trầm tiếng Việt (VieNeu-TTS v3 Turbo, đề xuất "Thiện Minh"); giữ một giọng cho cả kênh. Âm thanh −14 LUFS, không clipping.
- Chỉ dùng công cụ miễn phí chạy trên CPU; ghi lại số phút render và chi phí API thực tế vào Matrix.
- Không đăng YouTube khi chưa có chỉ thị đăng. Không commit video hay thư mục `out/`.
