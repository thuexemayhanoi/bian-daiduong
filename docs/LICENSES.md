# Nguồn tham khảo và quyền sử dụng tài sản

- Tài sản hình học, đồ họa và ảnh xem trước mới: do dự án sinh bằng code hoặc render từ tài sản thủ tục; không chép ảnh hay hình từ trang nguồn khoa học.
- Thiết kế sinh cảnh cũ: import nguồn dự án tại `engine/SOURCE.md` và mô tả quyền trong `engine/cine3d/README.md`. Bằng chứng quyền của tài liệu tham khảo không đồng nghĩa quyền tải tài sản nghe nhìn.
- Preview: Three.js r170 (MIT, dùng như phụ thuộc ngoài Git); Chromium/Playwright theo giấy phép của các gói tương ứng. Gói Chromium được cài cục bộ và không commit nhị phân.
- AT001–AT006: chưa đưa âm thanh tải ngoài vào bộ tài sản. Đặc biệt không đưa bản ghi Bloop hoặc 52 Hz lên repo khi chưa xác minh quyền theo từng tệp.
- Kho bản nháp chỉ thêm mô hình, SVG, hiệu ứng và âm thanh tổng hợp tự dựng. Hồ sơ khoa học chỉ dùng tham chiếu dữ kiện, không nhúng tài liệu/ảnh nguồn. AT005 không sao chép âm thanh NOAA.
- AT001 chạy offline bằng [VieNeu-TTS v3 Turbo](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo), preset chính thức Thiện Minh, không nhân bản; model, codec và file WAV thử không được vendoring. Kiểm tra lại điều khoản phiên bản model/codec trước phân phối giọng.
- Video NOAA Ocean Exploration (từ 27/12/2026): được dùng trong phim theo `docs/NOAA_FOOTAGE.md`, chỉ với mục `rights: "NOAA"`, ghi đúng dòng credit, không commit file video. Mục `KIEM_TRA` phải xác minh quyền trước.
