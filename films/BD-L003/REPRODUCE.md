# BD-L003 — phục hồi phim 07
Chỉ làm lại khi tệp đã giao không thể phục hồi; không dựng lại hay tải lên trùng. Giữ HOLD biên tập. Không đưa MP4 vào Git/Drive; không chạy phim khác cùng lúc.
- Clone đúng nhánh production/pilot-long-01. Trong films/BD-L003, giải nén đúng artifact voice run 50771720360 vào thư mục voice; giải nén 5 ZIP CGI run 50771892964 vào plates (barrel-a, barrel-b, macro, eyemotion, context). Giữ các ZIP ở thư mục phim với tên tương ứng để tính tổng elapsed render job. Không để lộ URL đăng nhập/credentials; kiểm hạn artifact. Nếu expired, dùng workflows pilot-render-07 và pilot-voice-07.
- Yêu cầu Python 3.11+, numpy, scipy, pillow, FFmpeg/ffprobe, font DejaVu Sans và mã audio trong engine. Chạy trong thư mục phim:
  `mkdir -p master/clips master/graphics seo delivery`
  `python mix_audio.py`
  `DELIVERY_DIR=delivery python edit_master.py`
  `DELIVERY_DIR=delivery python finish_metadata.py`
- Kiểm tra đầy đủ thời lượng, frame, decode, caption, loudness, peak, ảnh chương + ảnh mobile trực tiếp. Nếu tái render bằng môi trường khác, đo lại hash và thời gian; không dùng số đo cũ như số mới. Không coi technical PASS là review toàn phim.
- Drive chỉ chứa SEO TXT/JSON, SRT, thumbnail và QA JSON; master/mobile riêng tư, mobile gửi trong chat. Sau đủ phim 06–10 mới cập nhật đúng 5 hàng Excel.
