# BD-L004 — phục hồi phim 08
Chỉ làm lại nếu không khôi phục được tệp đã giao. HOLD biên tập. Không đưa MP4 lên Drive/Git. Không chạy phim khác cùng lúc.
- Nhánh production/pilot-long-01. Trong films/BD-L004, giải nén artifact voice run 50777055816 vào voice; giải nén 5 ZIP CGI run 50777169541 vào plates (dragon-a, dragon-b, macro, glow, context). Giữ ZIP đúng tên ở thư mục phim để tính tổng thời gian render theo log. Kiểm hạn artifact; nếu expired, chạy lại workflows pilot-render-08 / pilot-voice-08.
- Python 3.11+, numpy, scipy, pillow, FFmpeg/ffprobe, DejaVu Sans, mã audio trong engine. Trong thư mục phim:
  mkdir -p master/clips master/graphics seo delivery
  python mix_audio.py
  DELIVERY_DIR=delivery python edit_master.py
  DELIVERY_DIR=delivery python mobile_check.py
  DELIVERY_DIR=delivery python finish_metadata.py
- Kiểm full decode, thời lượng, số frame, SRT, loudness/peak, ảnh chương, ảnh subtitle, thumbnail. Nếu tái render môi trường khác, đo lại hash và thời gian; không dùng số đo cũ.
- Mô hình họ Stomiidae, không phải hình thái chính xác một loài; màu và độ sáng minh họa. Nguồn 540p15 upscale, có plate lặp; technical PASS không phải nghiệm thu biên tập. Drive chỉ có TXT/JSON SEO, SRT, thumbnail và QA JSON; master/mobile riêng tư, bản mobile giao chat. Sau đủ phim 06–10 mới sửa đúng 5 dòng Excel.
