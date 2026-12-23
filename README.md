# bian-daiduong

Bí ẩn đại dương: kênh YouTube tiếng Việt về phim tài liệu khoa học và bí ẩn biển cả, kể chuyện có bằng chứng, không thổi phồng.

Kế hoạch hiện hành: [`matrix/MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO_V2.xlsx`](matrix/MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO_V2.xlsx) (V2, 23/12/2026, trọng tâm kho báu, tàu cổ và cướp biển). Bảng quy mô bên dưới là của bản gốc 15/12/2026 [`MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO1.xlsx`](matrix/MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO1.xlsx), chỉ để lưu.

## Quy mô: 250 video

| Series | Phim dài | Shorts | Tổng | Pilot dài | Pilot Shorts |
|---|---|---|---|---|---|
| Sinh vật biển sâu | 20 | 30 | 50 | 1 | 4 |
| Quái vật biển tiền sử | 15 | 20 | 35 | 1 | 3 |
| Thủy quái truyền thuyết | 15 | 20 | 35 | 1 | 3 |
| Sát thủ đại dương | 15 | 20 | 35 | 1 | 3 |
| Thành phố chìm | 10 | 15 | 25 | 0 | 2 |
| Tàu đắm và mất tích | 10 | 15 | 25 | 0 | 2 |
| Bí ẩn chưa có lời giải | 10 | 20 | 30 | 1 | 2 |
| Hiện tượng đại dương kỳ lạ | 5 | 10 | 15 | 0 | 1 |
| **Tổng** | **100** | **150** | **250** | **5** | **20** |

## Định dạng và phong cách

- **Phim dài:** 8–15 phút, 1920×1080, 16:9, 30 fps, MP4 H.264 + AAC, có phụ đề SRT và thumbnail 1280×720.
- **Shorts:** 40–55 giây, 1080×1920, 9:16, hook trong 0–3 giây, mỗi Short gắn với một phim dài.
- **Hình:** CGI photoreal / 3D điện ảnh, máy quay chuyển động thật trong không gian 3D (dolly, tracking, orbit), không làm slideshow giả phim.
- **Tiếng:** giọng nam trầm tiếng Việt, nhịp phim tài liệu, đọc đúng tên khoa học và địa danh; nhạc và tiếng động có quyền sử dụng; −14 LUFS.

## Pilot trước, mở rộng sau

5 phim dài + 20 Shorts. Không làm hàng loạt trước khi qua QA và theo dõi số liệu 7–14 ngày.

| ID | Series | Tiêu đề đề xuất | Phút |
|---|---|---|---|
| BD-L001 | Sinh vật biển sâu | Vì sao cá cần câu phát sáng giữa bóng tối biển sâu? | 10 |
| BD-L021 | Quái vật biển tiền sử | Megalodon: Điều hóa thạch kể về cá mập khổng lồ | 14 |
| BD-L036 | Thủy quái truyền thuyết | Kraken: Từ truyền thuyết thủy thủ đến mực khổng lồ | 11 |
| BD-L051 | Sát thủ đại dương | Cá mập trắng và chiến thuật phục kích ngoài khơi | 13 |
| BD-L086 | Bí ẩn chưa có lời giải | Rãnh Mariana: Điều gì sống ở nơi sâu nhất đại dương? | 9 |

Chỉ số theo dõi: CTR, thời lượng xem trung bình / giữ chân, stayed-to-watch, views ngày 7 và 14, người đăng ký, số phút render và chi phí API. Không hứa trước lượt xem.

## Workbook gồm những gì

| Sheet | Nội dung |
|---|---|
| Tổng quan | Bảng series, định vị kênh, định dạng, phong cách, pilot, chỉ số, lưu ý bản quyền |
| 100 phim dài | ID, series, lô, tiêu đề, phút, từ khóa, hook, hướng dẫn kịch bản, cảnh thumbnail, nguồn kiểm chứng, cột theo dõi sản xuất và số liệu |
| 150 Shorts | ID, phim nguồn, tiêu đề, giây, hook 0–3 giây, nhịp nội dung / CTA, cảnh dọc, nguồn |
| Keyword vidIQ | Cụm từ khóa (Đại dương, Biển sâu, Sinh vật biển, Đáy đại dương, Quái vật biển, Rãnh Mariana…), số liệu ước tính ngày 15/12/2026 |
| Lệnh Autopilot | 14 bước cho agent: nghiên cứu → SEO → kịch bản → storyboard → công cụ → hình → âm thanh → xuất → QA → đăng → checkpoint → mở rộng |
| QA và checkpoint | 15 cổng kiểm tra Q01–Q15: định danh, nguồn, thật hay truyền thuyết, bản quyền, kịch bản, hình thái sinh vật, chuyển động, thời lượng, kỹ thuật, âm thanh, phụ đề, thumbnail/SEO, công bố, checkpoint, đánh giá pilot |

Số liệu từ khóa là ước tính của vidIQ, không phải lượt xem. 250 tiêu đề là đề xuất biên tập, chưa xác minh từng đề tài: mỗi ID cần ít nhất 2 nguồn tin cậy trước khi viết kịch bản.

## Engine dựng hình

Kênh dùng engine 3D cine3d với bộ biển (7 bối cảnh: rạn san hô, rừng tảo bẹ, biển khơi, tầng chạng vạng, đồng bằng vực thẳm, miệng phun thủy nhiệt, xác tàu; 6 loại sinh vật; 7 kiểu máy quay; 8 tiếng động biển), hiện nằm ở repo `thuexemayhanoi/video-youtube`, nhánh `ocean-documentary-v1`. Bước tiếp theo là chép engine đó sang repo này rồi kiểm tra chạy thật; tình trạng hiện tại của nhánh đó là đã viết code nhưng chưa chạy kiểm tra (runtime QA pending).

Cấu trúc dự kiến:

```
matrix/        Master Matrix 250 video (nguồn kế hoạch gốc)
research/      nguồn kiểm chứng cho từng ID
scripts/       kịch bản lời dẫn
storyboards/   shot list có timecode
engine/        engine 3D cine3d + bộ biển
seo/           tiêu đề, mô tả, thẻ, playlist
out/           video render (không đưa lên git)
```

## Bản quyền và công bố

Hình CGI, giọng đọc, nhạc và tiếng động đều tự tạo hoặc có quyền sử dụng. Mô tả video ghi nguồn, gắn nhãn CGI / tái dựng và khai báo nội dung tổng hợp trên YouTube khi phù hợp. Giọng AI cần ghi rõ theo Luật Trí tuệ nhân tạo 134/2025/QH15.
