# AGENTS.md – Bí Ẩn Đại Dương

Hướng dẫn cho mọi agent (Codex, Claude Code…) làm việc trong repo này. Đọc hết file này trước khi làm. `CLAUDE.md` trỏ về đây.


## Ưu tiên hiện hành — PHIM DÀI TRƯỚC (cập nhật 21/12/2026)

**Repo chính:** https://github.com/thuexemayhanoi/bian-daiduong  
**Nhánh sản xuất hiện tại:** `production/pilot-long-01` — https://github.com/thuexemayhanoi/bian-daiduong/tree/production/pilot-long-01.  
**Checkpoint bàn giao:** [docs/LONG_FORM_CHECKPOINT.md trên nhánh sản xuất](https://github.com/thuexemayhanoi/bian-daiduong/blob/production/pilot-long-01/docs/LONG_FORM_CHECKPOINT.md).

Đây là chỉ thị mới nhất cho giai đoạn này, ưu tiên hơn các lệnh cũ về pilot Shorts tại Matrix, README, PROMPT_CODEX và tài liệu khác. Không sửa hay xóa kế hoạch Shorts; **CHỈ sản xuất phim dài BD-L và BD-K, chưa làm Shorts, cho tới khi chủ dự án đổi chỉ thị.**

**Matrix V2 (23/12/2026, chủ dự án duyệt):** chuyển trọng tâm sang kho báu, tàu cổ, cướp biển. 30 phim đã giao giữ nguyên; từ phim #31 làm theo `matrix/LONG_ONLY_DELIVERY_ORDER.json`, bắt đầu bằng BD-K001–BD-K005. Không làm phim ở hai sheet "để dành". Bản cũ `matrix/MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO1.xlsx` chỉ để lưu, không cập nhật nữa.

### Cảnh thật NOAA (27/12/2026, chủ dự án yêu cầu)

Từ phim #31, cảnh dưới nước phải ưu tiên video quay thật của NOAA, CGI chỉ dùng khi không thể có cảnh thật. **Đọc `docs/NOAA_FOOTAGE.md` trước khi làm storyboard**; danh mục 132 video có link tải ở `docs/noaa_sources.json`. Bắt buộc: ghi nguồn từng cảnh, gắn nhãn "minh họa" khi xác tàu trong cảnh không phải tàu của phim, bỏ âm thanh gốc, không commit video. Mục này ưu tiên hơn các chỗ cũ yêu cầu dựng CGI cho cảnh đáy biển. 30 phim đã giao không dựng lại khi chưa có lệnh.

### Khi bắt đầu phiên mới hoặc phiên trước bị gián đoạn

1. Kết nối đúng GitHub repo trên; đọc AGENTS.md, kiểm tra HEAD nhánh sản xuất và các commit mới nhất, đọc checkpoint và phần cuối `docs/PROGRESS.md`. Không tự chuyển sang repo/kênh khác, không reset về main hoặc bắt đầu lại.
2. Đọc workbook `matrix/MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO_V2.xlsx` (sheet "100 phim dài", "Lệnh Autopilot", "QA và checkpoint") và thứ tự giao `matrix/LONG_ONLY_DELIVERY_ORDER.json` **trên nhánh sản xuất**. Giữ nguyên ID, tiêu đề, thứ tự Matrix. Tổng kế hoạch 100 phim dài / 20 lô giao, 5 phim/lô, bắt đầu bằng 5 phim pilot.
3. Khi nhận lệnh "Tiếp", "Duyệt" hoặc "Autopilot", kiểm tra phim đang làm, workflow run/job/artifact thực tế, bản MP4 và hồ sơ QA trước khi tiếp tục. Tận dụng tệp/giọng/cảnh đã tạo; không dựng lại phim đã giao, không bịa trạng thái. Nếu phiên cũ mất tệp cục bộ, tìm đúng tên tệp trong ChatGPT Library hoặc tải lại artifact hợp lệ; artifact có hạn lưu, không hardcode đường dẫn scratch hoặc token. Nếu artifact đã hết hạn, chạy lại đúng bước thiếu theo workflow/code của repo.
4. **Làm lần lượt từng phim, không chạy song song các phim**: nghiên cứu → kịch bản → storyboard → giọng đọc → render → phối âm → SRT/thumbnail/SEO/JSON → QA → gửi MP4 trong chat → ghi checkpoint. Khi chủ dự án báo không nhận/tải được, ưu tiên giao lại đúng phim, không mở phim kế tiếp. Chỉ chuyển sang phim tiếp theo sau khi giao phim hiện tại và nhận lệnh tiếp tục.
5. Sau từng phim cập nhật `docs/PROGRESS.md` và `docs/LONG_FORM_CHECKPOINT.md` (ID, thứ tự, trạng thái thực tế, thời lượng dự kiến/thực tế, QA, tên tệp, run/commit, lỗi cần xử lý). Commit/push code/tài liệu vào nhánh đang làm, không đẩy MP4. Sau **đủ 5 phim thực sự giao xong của một lô**, cập nhật đúng các dòng phim dài và checkpoint lô trong workbook Excel của repo, xác minh lại workbook; không ghi lô hoàn thành khi còn thiếu, không sửa sheet Shorts hay thay đổi Matrix gốc. Ghi phí API và thời gian render thực đo, để trống số liệu chưa biết.
6. Hoàn thành pilot; vẫn giữ cổng QA, kiểm duyệt và điều kiện đánh giá pilot trước khi mở rộng hàng loạt. Không đăng YouTube nếu chưa có lệnh đăng.

### Quy tắc giao MP4 và lưu tài liệu

- Từng phim mang số thứ tự cố định 01, 02, 03... và mã BD-Lxxx; gửi tiêu đề và **tệp MP4 trong chính phiên chat**. Không gửi MP4 lên Google Drive, không đính vào GitHub commit/release do mình tạo và không xuất bản YouTube. Không đưa link Drive thay cho MP4.
- Giữ bản master đúng chuẩn Matrix 1920×1080, 16:9, 30 FPS, H.264/AAC, VieNeu-TTS v3 Turbo giọng Thiện Minh, −14 LUFS (±0,5), đỉnh ≤ −1,5 dBTP, nhạc nền và SFX có quyền, SRT tiếng Việt. Nếu nguồn cảnh render độ phân giải/FPS thấp hơn, ghi rõ là upscale/duplication, không quảng cáo native 1080p/30FPS hoặc photorealistic khi chưa đạt. Phim dài theo thời lượng từng dòng Matrix (8–15 phút); ghi rõ chênh lệch nếu có.
- Để giao trên điện thoại, ưu tiên bản MP4 mobile nhẹ `XX-BD-Lxxx-Ten-phim-mobile.mp4` (960×540, H.264/AAC, faststart, phụ đề tiếng Việt burn-in có safe zone, cố gắng khoảng 15–25 MB nếu phù hợp). Giữ nguyên toàn bộ thời lượng, nội dung và âm thanh, không biến thành teaser/Shorts. Bản master 1080p vẫn giữ riêng trong ChatGPT Library; bản mobile là bản xem, ghi rõ độ phân giải. Tùy dung lượng có thể dùng bitrate phù hợp, không giảm đến mức khó xem. 
- Kiểm tra file thật bằng ffprobe (thời lượng, codec, kích thước, fps), giải mã toàn bộ video/âm bằng FFmpeg, SRT đúng thứ tự không chồng, xem still đại diện, kiểm loudness/peak bản master. Lưu file trong ChatGPT Library và trả tệp/link tải trực tiếp trong chat; nếu mất link, tìm theo tên đã ghi và giao lại, không upload trùng. Không báo đã nhận được khi người dùng chưa xác nhận.
- **Google Drive chỉ lưu bộ hồ sơ của kênh** trong thư mục riêng theo lô/phim: SEO (.txt/.json: title, description, keyword/tag/hashtag, playlist, chương khớp thời gian thật, nguồn), 01 SRT tiếng Việt, 01 thumbnail 1280×720 và JSON hồ sơ/QA. Không có MP4 trong Drive, không thay đổi quyền chia sẻ. Tìm thư mục kênh "Bí Ẩn Đại Dương" và phim theo mã/tên, dùng thư mục hiện có, tránh tạo bản trùng. Repo công khai: tuyệt đối không ghi link/ID Drive, Library riêng tư hoặc credential/token vào Git.
- Nếu tài sản/giọng/cảnh còn cần duyệt, ghi HOLD cụ thể; phân biệt TECHNICAL PASS với QA hình thái/biên tập/duyệt xuất bản. Không tự công bố kết quả QA chưa kiểm.

## Luật bắt buộc

- Kế hoạch gốc: `matrix/MASTER_MATRIX_BI_AN_DAI_DUONG_250_VIDEO_V2.xlsx`. Đọc sheet "Lệnh Autopilot" và "QA và checkpoint" trước khi làm. Giữ nguyên ID phim (BD-L…, BD-K… cho phim kho báu), ID Short và liên kết Short với phim nguồn.
- Kênh này tách biệt với kênh Linh Thú: không sửa Matrix hay file của kênh khác.
- Làm pilot trước (5 phim dài). Shorts trong Matrix tạm hoãn, chỉ làm khi có lệnh mới. Không sản xuất hàng loạt khi chưa qua QA và chưa có số liệu 7–14 ngày.
- Mỗi ID cần ít nhất 2 nguồn tin cậy (nghiên cứu khoa học, cơ quan hải dương, bảo tàng, khảo cổ, báo cáo điều tra). Phân biệt rõ dữ kiện, suy đoán, truyền thuyết; gắn nhãn CGI / tái dựng trên màn.
- Giọng đọc: giọng nam trầm tiếng Việt, VieNeu-TTS v3 Turbo offline, giọng "Thiện Minh"; một giọng cho cả kênh. Không dùng 6 giọng v2 (Binh, Tuyen, Vinh, Doan, Ly, Ngoc) vì giấy phép phi thương mại.
- Âm thanh −14 LUFS, đỉnh ≤ −1,5 dBTP đo trên file MP4 cuối, lời dẫn luôn rõ hơn nhạc và tiếng động.
- Video hiện hành: phim dài 1920×1080, 16:9, 30 fps; MP4 H.264 + AAC; phụ đề SRT tiếng Việt. Thông số Shorts 1080×1920, 9:16, 30 fps chỉ để tham chiếu cho giai đoạn sau.
- Chỉ dùng công cụ miễn phí chạy trên CPU. Ghi số phút render và chi phí API thực tế vào Matrix.
- Không đăng YouTube khi chưa có chỉ thị đăng. Không commit video hay thư mục `out/`.
- Không báo "xong" khi chưa có bằng chứng chạy thật (lệnh đã chạy, log, ảnh still, file MP4).
- Ghi tiến độ sau mỗi bước vào `docs/PROGRESS.md`, commit và push sau mỗi bước. Lệnh làm việc đầy đủ: `docs/PROMPT_CODEX.md`.

## Tình trạng engine

Engine 3D cine3d + bộ biển lấy từ repo `thuexemayhanoi/video-youtube`, nhánh `ocean-documentary-v1` (chép vào `engine/` theo bước 1 của `docs/PROMPT_CODEX.md`). Hiện có: 7 bối cảnh, 6 loại sinh vật chung (cá, cá mập, sứa, mực, cá voi, lươn), 7 kiểu máy quay, 8 tiếng động tổng hợp. Trạng thái gốc: đã viết code, chưa chạy kiểm tra thật.

## Tài sản cần dựng (Asset Bible)

Tổng khoảng 80 sinh vật, 30 phương tiện và đồ vật, 30 bối cảnh, 10 kiểu người, một bộ đồ họa giải thích. Mã tài sản: `SV` sinh vật, `PT` phương tiện / đồ vật, `BC` bối cảnh, `NG` người, `DH` đồ họa, `AT` âm thanh / hiệu ứng. Mỗi tài sản đặt ở `engine/assets/<mã>.…` và có một dòng trong `docs/ASSETS.md` (trạng thái, ảnh still, nguồn tham khảo hình thái).

Yêu cầu chung cho sinh vật (cổng Q06): đúng giải phẫu, tỉ lệ kích thước, màu, tầng sâu sống và cách bơi theo nguồn khoa học; loài tuyệt chủng dựng theo hóa thạch và tái dựng khoa học hiện hành, ghi rõ là tái dựng; thủy quái truyền thuyết dựng theo mô tả trong truyền thuyết gốc, gắn nhãn "Truyền thuyết", không trình bày như sinh vật có thật.


## Sinh vật – 35 loài đang sống

| Mã | Tên | Nhóm | Phim |
|---|---|---|---|
| SV001 | Cá cần câu | Biển sâu | BD-L001 |
| SV002 | Cá răng nanh | Biển sâu | BD-L002 |
| SV003 | Cá mắt thùng | Biển sâu | BD-L003 |
| SV004 | Cá rồng biển sâu | Biển sâu | BD-L004 |
| SV005 | Cá lươn bồ nông | Biển sâu | BD-L005 |
| SV006 | Mực ma cà rồng | Biển sâu | BD-L006 |
| SV007 | Mực kính | Biển sâu | BD-L007 |
| SV008 | Bạch tuộc Dumbo | Biển sâu | BD-L008 |
| SV009 | Cá giọt nước | Biển sâu | BD-L009 |
| SV010 | Cá ốc biển sâu | Biển sâu | BD-L010 |
| SV011 | Cá mập yêu tinh | Biển sâu | BD-L011 |
| SV012 | Cá mập mang xếp | Biển sâu | BD-L012 |
| SV013 | Giun ống khổng lồ | Biển sâu | BD-L013 |
| SV014 | Bọ chân đều khổng lồ | Biển sâu | BD-L014 |
| SV015 | Sứa vương miện | Biển sâu | BD-L015 |
| SV016 | Sứa Atolla | Biển sâu | BD-L016 |
| SV017 | Cua Yeti | Biển sâu | BD-L017 |
| SV018 | Ốc chân vảy | Biển sâu | BD-L018 |
| SV019 | Cá đèn lồng | Biển sâu | BD-L019 |
| SV020 | Cá quỷ đen (Melanocetus) | Biển sâu | BD-L020 |
| SV021 | Cá mập trắng | Săn mồi | BD-L051 |
| SV022 | Cá voi sát thủ | Săn mồi | BD-L052 |
| SV023 | Cá nhà táng | Săn mồi | BD-L053 |
| SV024 | Mực khổng lồ | Săn mồi | BD-L054 |
| SV025 | Mực ống khổng lồ Nam Cực | Săn mồi | BD-L055 |
| SV026 | Cá mập hổ | Săn mồi | BD-L056 |
| SV027 | Cá mập đầu búa | Săn mồi | BD-L057 |
| SV028 | Cá kiếm | Săn mồi | BD-L058 |
| SV029 | Cá cờ | Săn mồi | BD-L059 |
| SV030 | Cá barracuda | Săn mồi | BD-L060 |
| SV031 | Bạch tuộc vòng xanh | Săn mồi | BD-L061 |
| SV032 | Tôm bọ ngựa | Săn mồi | BD-L062 |
| SV033 | Sứa hộp | Săn mồi | BD-L063 |
| SV034 | Cá mặt quỷ | Săn mồi | BD-L064 |
| SV035 | Lươn moray | Săn mồi | BD-L065 |

## Sinh vật – 15 loài tiền sử (tái dựng theo hóa thạch)

| Mã | Tên | Nhóm | Phim |
|---|---|---|---|
| SV036 | Megalodon | Tuyệt chủng | BD-L021 |
| SV037 | Mosasaurus | Tuyệt chủng | BD-L022 |
| SV038 | Livyatan | Tuyệt chủng | BD-L023 |
| SV039 | Dunkleosteus | Tuyệt chủng | BD-L024 |
| SV040 | Liopleurodon | Tuyệt chủng | BD-L025 |
| SV041 | Kronosaurus | Tuyệt chủng | BD-L026 |
| SV042 | Elasmosaurus | Tuyệt chủng | BD-L027 |
| SV043 | Shonisaurus | Tuyệt chủng | BD-L028 |
| SV044 | Temnodontosaurus | Tuyệt chủng | BD-L029 |
| SV045 | Basilosaurus | Tuyệt chủng | BD-L030 |
| SV046 | Pliosaurus | Tuyệt chủng | BD-L031 |
| SV047 | Helicoprion | Tuyệt chủng | BD-L032 |
| SV048 | Xiphactinus | Tuyệt chủng | BD-L033 |
| SV049 | Archelon | Tuyệt chủng | BD-L034 |
| SV050 | Thalassotitan | Tuyệt chủng | BD-L035 |

## Sinh vật – 15 thủy quái truyền thuyết (gắn nhãn Truyền thuyết)

| Mã | Tên | Nhóm | Phim |
|---|---|---|---|
| SV051 | Kraken | Truyền thuyết | BD-L036 |
| SV052 | Leviathan | Truyền thuyết | BD-L037 |
| SV053 | Scylla | Truyền thuyết | BD-L038 |
| SV054 | Charybdis | Truyền thuyết | BD-L039 |
| SV055 | Jormungandr | Truyền thuyết | BD-L040 |
| SV056 | Ningen | Truyền thuyết | BD-L041 |
| SV057 | Umibozu | Truyền thuyết | BD-L042 |
| SV058 | Akkorokamui | Truyền thuyết | BD-L043 |
| SV059 | Bakunawa | Truyền thuyết | BD-L044 |
| SV060 | Lusca | Truyền thuyết | BD-L045 |
| SV061 | Aspidochelone | Truyền thuyết | BD-L046 |
| SV062 | Hafgufa | Truyền thuyết | BD-L047 |
| SV063 | Makara | Truyền thuyết | BD-L048 |
| SV064 | Thuồng luồng | Truyền thuyết | BD-L049 |
| SV065 | Người cá | Truyền thuyết | BD-L050 |

## Sinh vật phụ – khoảng 15 loại

| Mã | Tên |
|---|---|
| SV066 | Đàn cá nhỏ (cá mồi) |
| SV067 | Sinh vật phù du và tuyết biển |
| SV068 | Hải cẩu (con mồi cá mập trắng) |
| SV069 | Cá voi con mồi (Megalodon, Livyatan) |
| SV070 | Cá ốc biển sâu Mariana |
| SV071 | Giáp xác chân đều Mariana (amphipod) |
| SV072 | Tôm và cua quanh miệng phun |
| SV073 | Rùa biển |
| SV074 | Cá heo |
| SV075 | Sứa nhỏ trôi nổi |
| SV076 | Đàn mực nhỏ |
| SV077 | Cá voi lưng gù (nền) |
| SV078 | Sao biển, hải sâm đáy biển |
| SV079 | San hô và hải quỳ |
| SV080 | Chim biển trên mặt nước |

## Phương tiện, tàu đắm và đồ vật – khoảng 30 món

| Mã | Tên | Nhóm | Phim |
|---|---|---|---|
| PT001 | Titanic | Tàu đắm / mất tích | BD-L076 |
| PT002 | Endurance | Tàu đắm / mất tích | BD-L077 |
| PT003 | USS Johnston | Tàu đắm / mất tích | BD-L078 |
| PT004 | Vasa | Tàu đắm / mất tích | BD-L079 |
| PT005 | Mary Celeste | Tàu đắm / mất tích | BD-L080 |
| PT006 | Antikythera | Tàu đắm / mất tích | BD-L081 |
| PT007 | SS Central America | Tàu đắm / mất tích | BD-L082 |
| PT008 | MS Estonia | Tàu đắm / mất tích | BD-L083 |
| PT009 | HMS Erebus và Terror | Tàu đắm / mất tích | BD-L084 |
| PT010 | MV Derbyshire | Tàu đắm / mất tích | BD-L085 |
| PT011 | Tàu lặn sâu Trieste (rãnh Mariana 1960) | Thiết bị lặn |  |
| PT012 | Robot lặn ROV | Thiết bị lặn |  |
| PT013 | Tàu lặn có người lái hiện đại | Thiết bị lặn |  |
| PT014 | Tàu nghiên cứu hải dương | Tàu |  |
| PT015 | Thợ lặn bình khí | Thiết bị lặn |  |
| PT016 | Bộ đồ lặn sâu cứng (ADS) | Thiết bị lặn |  |
| PT017 | Máy sonar, phao thủy âm | Thiết bị |  |
| PT018 | Thuyền buồm thế kỷ 17–19 | Tàu |  |
| PT019 | Tàu galleon (Port Royal) | Tàu |  |
| PT020 | Thuyền cổ Hy Lạp / La Mã | Tàu |  |
| PT021 | Thuyền đánh cá Nhật xưa (Umibozu) | Tàu |  |
| PT022 | Cơ cấu Antikythera | Cổ vật |  |
| PT023 | Vò gốm amphora | Cổ vật |  |
| PT024 | Tượng, cột đá thành phố chìm | Cổ vật |  |
| PT025 | Mỏ neo, la bàn, chuông tàu | Đồ vật |  |
| PT026 | Tàu chiến hiện đại (nền, USS Johnston) | Tàu |  |

## Bối cảnh – khoảng 30 cảnh (7 cảnh đã có trong engine)

| Mã | Tên | Ghi chú | Phim |
|---|---|---|---|
| BC001 | reef_shallows – rạn san hô cạn | Đã có, cần kiểm tra |  |
| BC002 | kelp_forest – rừng tảo bẹ | Đã có, cần kiểm tra |  |
| BC003 | open_ocean – biển khơi | Đã có, cần kiểm tra |  |
| BC004 | twilight_zone – tầng chạng vạng | Đã có, cần kiểm tra |  |
| BC005 | abyss_plain – đồng bằng vực thẳm | Đã có, cần kiểm tra |  |
| BC006 | hydrothermal_vents – miệng phun thủy nhiệt | Đã có, cần kiểm tra |  |
| BC007 | shipwreck_site – xác tàu đắm | Đã có, cần kiểm tra |  |
| BC008 | Thành phố chìm Thonis-Heracleion | kiến trúc Ai Cập | BD-L066 |
| BC009 | Thành phố chìm Pavlopetri | Hy Lạp thời đồ đồng | BD-L067 |
| BC010 | Thành phố chìm Baiae | La Mã | BD-L068 |
| BC011 | Thành phố chìm Port Royal | Caribe thế kỷ 17 | BD-L069 |
| BC012 | Thành phố chìm Dwarka | Ấn Độ cổ | BD-L070 |
| BC013 | Thành phố chìm Atlit Yam | làng thời đồ đá mới | BD-L071 |
| BC014 | Thành phố chìm Kekova | Lycia cổ | BD-L072 |
| BC015 | Thành phố chìm Yonaguni | khối đá ngầm (đang tranh luận) | BD-L073 |
| BC016 | Thành phố chìm Doggerland | vùng đất tiền sử bị biển nhấn chìm | BD-L074 |
| BC017 | Thành phố chìm Atlantis | truyền thuyết, gắn nhãn | BD-L075 |
| BC018 | Rãnh Mariana – đáy Challenger Deep |  | BD-L086 |
| BC019 | Biển băng Nam Cực / Bắc Cực (Endurance, Erebus) |  |  |
| BC020 | Mặt biển bão, sóng độc |  |  |
| BC021 | Tam giác Bermuda – biển bão |  |  |
| BC022 | Biển tảo Sargasso |  |  |
| BC023 | Hố xanh |  |  |
| BC024 | Hồ nước mặn đáy biển |  |  |
| BC025 | Núi ngầm |  |  |
| BC026 | Biển phát sáng ban đêm |  |  |
| BC027 | Tuyết biển tầng sâu |  |  |
| BC028 | Thác nước dưới biển (eo Đan Mạch) |  |  |
| BC029 | Biển kỷ Phấn Trắng / kỷ Jura (loài tiền sử) |  |  |
| BC030 | Biển Neogen (Megalodon, Livyatan) |  |  |
| BC031 | Mặt biển thuyền buồm xưa (truyền thuyết) |  |  |

## Người – khoảng 10 kiểu (chủ yếu để so tỉ lệ, dựng dạng bóng hoặc tái hiện mờ)

| Mã | Kiểu |
|---|---|
| NG001 | Thợ lặn |
| NG002 | Nhà khoa học hải dương |
| NG003 | Thủy thủ thời thuyền buồm |
| NG004 | Thuyền trưởng xưa |
| NG005 | Ngư dân Nhật thời xưa |
| NG006 | Phi hành đoàn tàu lặn |
| NG007 | Nhà khảo cổ dưới nước |
| NG008 | Thủy thủ tàu chiến thế kỷ 20 |
| NG009 | Người dân thành cổ (thành phố chìm) |
| NG010 | Người cá (truyền thuyết) |

Người thật (Shackleton, Piccard và Walsh…) chỉ xuất hiện dạng bóng hoặc tái hiện mờ, không cố làm giống mặt người thật.

## Đồ họa giải thích

| Mã | Món |
|---|---|
| DH001 | Bản đồ vị trí (địa danh, vùng biển) |
| DH002 | Thước đo độ sâu bên cạnh khung hình |
| DH003 | So sánh kích thước với người / xe buýt / tàu |
| DH004 | Dòng thời gian địa chất |
| DH005 | Sơ đồ giải phẫu (vd cơ quan phát sáng cá cần câu) |
| DH006 | Nhãn trên màn: CGI tái dựng / Truyền thuyết / Giả thuyết / Dữ kiện (cổng Q03) |
| DH007 | Thẻ nguồn ở cuối phim |
| DH008 | Tiêu đề chương và chữ Shorts trong vùng an toàn 9:16 |

## Âm thanh và hiệu ứng

| Mã | Món |
|---|---|
| AT001 | Giọng dẫn Thiện Minh (VieNeu-TTS v3 Turbo) |
| AT002 | Nhạc nền phim tài liệu: hồi hộp, khám phá, hùng tráng |
| AT003 | Tiếng động dưới nước: ầm trầm, bọt khí, sonar, kim loại kêu, miệng phun |
| AT004 | Tiếng cá voi (tổng hợp, ghi rõ không phải bản ghi thật) |
| AT005 | Bản ghi thật Bloop, cá voi 52 Hz: chỉ dùng nếu xác minh được giấy phép (vd tài liệu công khai của NOAA) |
| AT006 | Hiệu ứng hình: sinh vật phát sáng, tuyết biển, tia nắng và vân sáng dưới nước, sóng bão, băng, khói miệng phun |

## Ưu tiên cho 5 phim pilot

| Phim | Tài sản cần làm trước |
|---|---|
| BD-L001 Cá cần câu | cá cần câu, cá quỷ đen, cá đèn lồng, tuyết biển, tầng chạng vạng, vực thẳm, sơ đồ cơ quan phát sáng, thước độ sâu |
| BD-L021 Megalodon | Megalodon, cá voi con mồi, biển Neogen, hóa thạch răng, so sánh kích thước với người và xe buýt |
| BD-L036 Kraken | Kraken (truyền thuyết), mực khổng lồ, thuyền buồm xưa, thủy thủ, nhãn Truyền thuyết / Dữ kiện |
| BD-L051 Cá mập trắng | cá mập trắng, hải cẩu, biển khơi, rạn đá ven bờ |
| BD-L086 Rãnh Mariana | tàu Trieste, cá ốc biển sâu, giáp xác chân đều, đáy Challenger Deep, thước độ sâu 11.000 m |

## Quy trình

Theo `docs/PROMPT_CODEX.md`: chép engine → chạy kiểm tra thật → dựng tài sản cho phim pilot → nghiên cứu (2 nguồn) → kịch bản → storyboard → giọng → render → trộn âm → phụ đề, thumbnail → chấm 15 cổng QA → cập nhật Matrix → ghi `docs/PROGRESS.md` → commit, push.

