# Dùng cảnh thật của NOAA trong phim

Chủ dự án yêu cầu ngày 27/12/2026: phim làm tiếp phải ghép cảnh quay thật, vì con vật và nước dựng 3D nhìn như đồ chơi nhựa. Áp dụng từ phim #31 (BD-K001). 30 phim đã giao chỉ dựng lại khi chủ dự án bảo.

## Thứ tự chọn hình cho mỗi cảnh

1. Cảnh thật NOAA đúng loài, đúng nơi, đúng vật đang nói tới.
2. Cảnh thật NOAA minh họa (đáy biển, xác tàu khác, robot lặn), có nhãn "minh họa".
3. Bản đồ, sơ đồ, thẻ chữ.
4. CGI, chỉ khi không thể có cảnh thật: bão, trận đánh, tàu lúc còn chạy, loài tuyệt chủng, thủy quái.

Mục tiêu: mọi cảnh dưới nước ở đáy sâu dùng cảnh thật nếu danh mục có. Ghi vào QA số giây cảnh thật trên tổng thời lượng.

## Tìm cảnh

- **Danh mục có sẵn:** `docs/noaa_sources.json`, 132 video đã thử link ngày 27/12/2026 (tiêu đề, tags, trang nguồn, link MP4, dung lượng, khung hình, dòng ghi nguồn). Phim kho báu và tàu đắm lọc `heritage`:

  ```bash
  jq -r '.[] | select(.rights=="NOAA" and (.tags|index("heritage"))) | [.title,.size,.mp4] | @tsv' docs/noaa_sources.json
  ```

  Tags khác: `invert`, `fish`, `watercolumn`, `coral`, `seeps`, `canyons`, `arctic`, `tech`, `bestof`.
- **Trang cũ trước 2019:** https://archive.oceanexplorer.noaa.gov/. Link cũ dạng `oceanexplorer.noaa.gov/okeanos/...` báo 404 thì đổi tên miền sang `archive.oceanexplorer.noaa.gov`.
- **Tìm bằng API trang mới:** `https://oceanexplorer.noaa.gov/wp-json/wp/v2/search?search=shipwreck&per_page=50`
- **Kho lớn, cảnh thô dài:** https://www.ncei.noaa.gov/access/ocean-exploration/video/. Bản nhẹ tải ngay thành ZIP. Bản ProRes phải để lại email và chờ, nên hỏi chủ dự án trước.

## Quyền sử dụng

- `rights: "NOAA"` thì dùng được. Phải ghi đúng dòng `credit` của từng video.
- `rights: "KIEM_TRA"` (23 video, gồm Titanic 2004 và mực khổng lồ 2019) có bên thứ ba đứng tên. **Không dùng** cho tới khi mở `page` và xác minh quyền.
- Nguồn mới ngoài danh mục: mở trang nguồn, thấy chữ "copyright", © hoặc tên bên khác thì bỏ qua.
- Không dùng cảnh của Ocean Exploration Trust / tàu Nautilus: họ thu phí với video bật kiếm tiền.
- Luôn bỏ âm thanh gốc (`-an`), vì có thể có nhạc và giọng người khác.
- Không lấy đoạn có logo NOAA, chữ, tên người hoặc mặt người nhận ra được. Không viết như thể NOAA bảo trợ kênh.

## Trung thực với người xem

- Xác tàu trong cảnh **không phải** con tàu của phim thì bắt buộc có nhãn trên hình, ví dụ: `Tư liệu thật: xác tàu 15377, vịnh Mexico` và `Minh họa, không phải tàu trong phim · NOAA Ocean Exploration`.
- Lời dẫn không được nói "đây là xác tàu Merchant Royal" trên cảnh tàu khác.
- Không thay loài này bằng loài khác. Ví dụ "Schaefer's Anglerfish" không phải cá quỷ đen của BD-L001.
- Cảnh thật không gắn nhãn CGI, cảnh CGI không gắn nhãn tư liệu.

## Tải, cắt, ghép

Đã chạy thử ngày 27/12/2026 với `plate_helpers.py` của BD-L027, ra 1920×1080, 30 fps, 240 frame.

```bash
F=films/BD-K001; mkdir -p $F/src $F/plates        # src và plates không commit
URL=$(jq -r '.[]|select(.title|startswith("The Shipwreck Puzzle")).mp4' docs/noaa_sources.json)
curl -fL --retry 3 -o $F/src/wreck15377.mp4 "$URL"

# Xem ảnh cả video trước khi chọn giây
ffmpeg -i $F/src/wreck15377.mp4 -vf "fps=1/5,scale=384:-2,tile=5x5" -frames:v 1 $F/src/sheet.jpg

# Cắt cảnh 8 giây từ giây 27. Dùng -frames:v 243, vì cắt bằng -t 8 có lúc thiếu 1 frame
ffmpeg -ss 27 -i $F/src/wreck15377.mp4 -an -vf "fps=30,scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1,format=yuv420p" -frames:v 243 -c:v libx264 -preset veryfast -crf 14 $F/plates/noaa_wreck15377_01.mkv
```

- Tên plate bắt đầu bằng `noaa_`. Trong `encode()` của `plate_helpers.py`, tắt chỉnh sáng dành cho CGI, nếu không cảnh thật bị bạc màu:

  ```python
  grade='' if src.stem.startswith('noaa_') else 'eq=gamma=1.33:contrast=1.03,' if ...   # giữ nguyên phần sau
  ```

- Video NOAA là bản dựng sẵn nên trong 8 giây có thể có chỗ chuyển cảnh. Xem lại từng plate, muốn cảnh liền thì cắt ngắn hơn.
- Bỏ vài giây đầu và cuối, thường có tiêu đề và logo.
- Ưu tiên nguồn 1080p, rồi 720p. Nguồn 540p chỉ dùng cảnh ngắn. Nguồn 360p trở xuống (Monterrey 2014) đặt trong khung nhỏ, không phóng toàn màn hình. QA ghi rõ độ phân giải gốc.
- Không lặp lại một cảnh trong cùng phim. Các phim khác nhau cũng tránh mở đầu bằng cùng một cảnh.

## Cảnh đã xem, hợp phim kho báu

Mốc giây là ước chừng, phải xem lại trước khi cắt. Mô tả theo mắt nhìn, chưa phải giám định khảo cổ.

| Nguồn trong danh mục | Giây | Thấy gì |
|---|---|---|
| The Shipwreck Puzzle (Wreck 15377), 720p | 5 | Bình tròn nằm rải cạnh xác tàu |
| | 15 | Chậu và cổ chai trong cát |
| | 25–30 | Mũi tàu còn đồ trên boong, chữ số trên vỏ |
| | 35–40 | Toàn cảnh xác tàu |
| | 60 | Mỏ neo |
| | 70–80 | Bánh xe sắt, bình gốm cận cảnh |
| | từ 88 | Có chữ, không dùng |
| Shipwreck 15577 highlights, 540p | 84 | Chai vuông và bình lớn |
| | 96–120 | Mũi tàu nhô khỏi cát |
| | 156 | Mạn tàu gỗ |
| | 168 | Mỏ neo |
| | 240–264 | Vỏ tàu bọc kim loại xanh |
| | 144, 204 | Góc hình bị đen, phải crop |

## Ghi hồ sơ mỗi phim

- `films/<ID>/noaa_used.json`: tên plate, `page`, `mp4`, `credit`, giây bắt đầu, số giây, nhãn đã gắn, độ phân giải gốc.
- Mô tả YouTube có mục "Nguồn hình ảnh", liệt kê từng dòng `credit`.
- Không commit video NOAA vào Git.
- Phim phải có lời kể, phân tích và cách dựng riêng của kênh. Không ghép cảnh NOAA nối nhau rồi thêm nhạc.
