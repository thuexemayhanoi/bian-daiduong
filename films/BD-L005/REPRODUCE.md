# BD-L005 — phục hồi phim 09
Chỉ làm lại nếu không phục hồi được master/mobile đã giao. Giữ HOLD biên tập, không đưa MP4 lên Drive/Git. Không sản xuất phim khác song song.
- Nhánh production/pilot-long-01. Trong films/BD-L005, giải nén artifact voice run 50807534334 vào voice.
- Run 50807747351: 7 ZIP ban đầu (eel-a, eel-b, macro, mouth-a, mouth-b, tail, context), giải nén vào plates. Run 50808360133: 5 ZIP sửa hình (refined-eel-a, refined-eel-b, refined-macro, refined-mouth-a, refined-mouth-b), giải nén sau vào plates để ghi đè các plate eel/macro/mouth. Giữ toàn bộ ZIP theo tên đã nêu để finish_metadata.py tính thời lượng đo theo log từng plate. Kiểm hạn artifact, nếu hết hạn dùng workflow pilot-render-09.yml, pilot-render-09-refined.yml, pilot-voice-09.yml.
- Các bản chỉnh sửa chỉ áp dụng cho phim, không sửa engine chung. Chọn đúng 33 plate trong accepted.json; bỏ eel4, eel6, eel11, mouth7. 17 đồ họa. Thumbnail mouth4.
- Python 3.11+, numpy, scipy, pillow, FFmpeg/ffprobe, DejaVu Sans, module audio engine. Từ thư mục phim:
  mkdir -p master/clips master/graphics seo delivery
  python mix_audio.py
  DELIVERY_DIR=delivery python edit_master.py
  DELIVERY_DIR=delivery python mobile_check.py
  DELIVERY_DIR=delivery python finish_metadata.py
- Kiểm full decode, frame, duration, audio loudness/peak, SRT không chồng, ảnh chương và subtitle, thumbnail. SHA/time cần đo lại khi phục hồi môi trường khác. Không gọi technical PASS là duyệt biên tập.
- CGI stylized, nguồn 540p15 upscale và nhân khung. Khoang miệng và đuôi chỉ minh họa, không đo góc, thể tích, quang phổ, CFD hoặc hành vi săn. Dùng đúng SEO TXT/JSON, SRT, thumbnail và QA JSON trên Drive; master/mobile riêng tư, mobile giao chat. Chỉ cập nhật Excel sau phim 10.
