# Sổ tài sản Bí Ẩn Đại Dương — 161 mã

> Ảnh các lô QA mới được lưu trong gói QA riêng; Git lưu [chỉ dẫn và biên bản](qa/PHIEU_QA_TAI_SAN.md).

> Đợt dựng nhanh: “Đang làm” = có bản nháp chạy và đã xuất ảnh; không đồng nghĩa đạt QA. Sửa dần từng lô 5, với ảnh/điểm/đối chiếu nguồn. Các mã đã chấm trước đó giữ nguyên trạng thái.

Nguồn mã và tên: `AGENTS.md`. Đặt định nghĩa ở `engine/assets/<MÃ>.json`, hồ sơ ở `docs/assets/<MÃ>.md`, ảnh ở `previews/<MÃ>.jpg`. Mã nào chưa có test hoặc chưa mở ảnh không được chấm Đạt. Dấu — là chưa có bằng chứng, không phải điểm 0.

Ngưỡng: hình thể/giải phẫu 8, tỉ lệ theo nguồn 8, màu/chất liệu 8, chuyển động 7, ánh sáng/bóng đổ 9; bối cảnh thêm kiến trúc và thiên nhiên đều 8. Đối với tài sản tĩnh/âm thanh, ghi rõ mục không áp dụng và kiểm riêng tiêu chí chức năng. Mỗi mã tối đa ba vòng, ghi thật điểm và lỗi.

| Mã | Tên | Loại | File | Test | Ảnh | Điểm | Trạng thái | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| SV001 | Cá cần câu | Sinh vật | [JSON](../engine/assets/SV001.json) | [PASS kỹ thuật](../previews/SV001.json) | [Trước](qa/before/SV001.jpg) · [Sau](../previews/SV001.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | CGI cái 12 cm. Mõm rộng, má nối hai hàm, răng cong bám môi và tia vây rõ. Đầu mồi hắt nhẹ trên trán, bóng dưới môi phân lớp, viền lưng tách nền cả hai cỡ. Đuôi và cuống lắc nhẹ, không thấy xuyên hay cắt khi bơi. Tỉ lệ chi tiết ước lượng, chưa duyệt cú đớp liên tục. Kiến trúc, đồ họa và âm thanh N/A vì đây là rig sinh vật. 10.155 s. [Nguồn](assets/SV001.md). |
| SV002 | Cá răng nanh | Sinh vật | [JSON](../engine/assets/SV002.json) | [PASS kỹ thuật](../previews/SV002.json) | [Trước](qa/before/SV002.jpg) · [Sau](../previews/SV002.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Thấy cặp nanh dưới cong và đường hàm xéo qua góc chéo đến ngang. Viền lưng và bóng khoang miệng đọc được cùng lúc. Mặt da còn nhẵn hơn mẫu vật. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 3.98 s. [Nguồn](assets/SV002.md). |
| SV003 | Cá mắt thùng | Sinh vật | [JSON](../engine/assets/SV003.json) | [PASS kỹ thuật](../previews/SV003.json) | [Trước](qa/before/SV003.jpg) · [Sau](../previews/SV003.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Vòm sáng mềm, thấu kính xanh tách khỏi nền sọ, thấy ống xoay về trước rồi trở lại. Góc ngang hai mắt trùng hình chiếu. Chưa mô phỏng khúc xạ vật lý. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 3.607 s. [Nguồn](assets/SV003.md). |
| SV004 | Cá rồng biển sâu | Sinh vật | [JSON](../engine/assets/SV004.json) | [PASS kỹ thuật](../previews/SV004.json) | [Trước](qa/before/SV004.jpg) · [Sau](../previews/SV004.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Viền trên tách thân tối khỏi nền, bóng dưới hàm còn chi tiết. Hai hàng quang quan và chấm đỏ dưới mắt đọc rõ ở ảnh gốc. Râu nhỏ dễ mất khi thu hình. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 5.287 s. [Nguồn](assets/SV004.md). |
| SV005 | Cá lươn bồ nông | Sinh vật | [JSON](../engine/assets/SV005.json) | [PASS kỹ thuật](../previews/SV005.json) | [Trước](qa/before/SV005.jpg) · [Sau](../previews/SV005.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Màng túi có nếp theo hàm, bóng dưới họng và ánh viền lưng tách rõ. Đuôi roi có thể mờ khi thu nhỏ. Chưa kiểm tư thế phồng cực đại. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 2.486 s. [Nguồn](assets/SV005.md). |
| SV006 | Mực ma cà rồng | Sinh vật | [JSON](../engine/assets/SV006.json) | [PASS kỹ thuật](../previews/SV006.json) | [Trước](qa/before/SV006.jpg) · [Sau](../previews/SV006.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Màng đỏ co mở, bóng ở các nếp và ánh bóng trên áo thay đổi theo góc nhìn. Hai sợi thu gom cùng thấy ở góc trước, một sợi khuất ở góc ngang. Chưa mô phỏng lộn màng tự vệ. Kiến trúc và đáy N/A vì mẫu bơi tự do. 6.211 s. [Nguồn](assets/SV006.md). |
| SV007 | Mực kính | Sinh vật | [JSON](../engine/assets/SV007.json) | [PASS kỹ thuật](../previews/SV007.json) | [Trước](qa/before/SV007.jpg) · [Sau](../previews/SV007.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Viền áo trong thấy được trên nền lam và khối nội tạng sáng ở một phần ba trước áo. Không cháy quanh mắt. Tư thế ngang có chồng hình chiếu của tay. Chưa mô phỏng tán xạ và khúc xạ trong mô. Kiến trúc và đáy N/A vì mẫu bơi tự do. 2.111 s. [Nguồn](assets/SV007.md). |
| SV008 | Bạch tuộc Dumbo | Sinh vật | [JSON](../engine/assets/SV008.json) | [PASS kỹ thuật](../previews/SV008.json) | [Trước](qa/before/SV008.jpg) · [Sau](../previews/SV008.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Bóng dưới đôi vây thay đổi liên tục theo nhịp quạt, màn giữa các tay sáng hơn nếp gấp, mắt và đầu tay tách nền. Một phần vây xa khuất sau áo ở góc nghiêng. Chưa thử bò sát đáy. Kiến trúc và đáy N/A vì mẫu bơi tự do. 4.669 s. [Nguồn](assets/SV008.md). |
| SV009 | Cá giọt nước | Sinh vật | [JSON](../engine/assets/SV009.json) | [PASS kỹ thuật](../previews/SV009.json) | [Trước](qa/before/SV009.jpg) · [Sau](../previews/SV009.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Màu xám tím có đốm sáng, cằm rộng, má liền da. Ánh viền trên lưng và bóng dọc mép hàm giữ rõ khối đầu. Đốm da còn hơi đều và mẫu thử chưa có ổ trứng. Kiến trúc và bóng trên nền đáy N/A vì thử bơi tách nền. Khi ghép cảnh đáy phải kiểm lại khoảng cách và bóng. 5.696 s. [Nguồn](assets/SV009.md). |
| SV010 | Cá ốc biển sâu | Sinh vật | [JSON](../engine/assets/SV010.json) | [PASS kỹ thuật](../previews/SV010.json) | [Trước](qa/before/SV010.jpg) · [Sau](../previews/SV010.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Nền hồng không cháy trên lưng, thấy ánh bên và bóng dưới má. Vây ngực xòe, vây lưng và hậu môn theo sóng đuôi. Không mô phỏng đĩa bám hay hành vi đào bùn. Kiến trúc và bóng trên nền đáy N/A vì thử bơi tách nền. Khi ghép cảnh đáy phải kiểm lại khoảng cách và bóng. 2.29 s. [Nguồn](assets/SV010.md). |
| SV011 | Cá mập yêu tinh | Sinh vật | [JSON](../engine/assets/SV011.json) | [PASS kỹ thuật](../previews/SV011.json) | [Trước](qa/before/SV011.jpg) · [Sau](../previews/SV011.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mõm dẹt, da hồng, đuôi dài lệch. Ánh lưng liên tục qua hai vây thấp và bóng dưới mõm vẫn thấy hàng răng. Hàm chỉ trượt nhẹ lúc bơi, chưa diễn lại toàn bộ pha bắt mồi. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 3.441 s. [Nguồn](assets/SV011.md). |
| SV012 | Cá mập mang xếp | Sinh vật | [JSON](../engine/assets/SV012.json) | [PASS kỹ thuật](../previews/SV012.json) | [Trước](qa/before/SV012.jpg) · [Sau](../previews/SV012.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Rìa lưng sáng trên nền lam, bóng bên dưới từng nếp mang và gốc vây. Vây hậu môn và đuôi đổi hướng cùng thân. Nếp mang khá đều, không dùng thay hình giải phẫu. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 2.742 s. [Nguồn](assets/SV012.md). |
| SV013 | Giun ống khổng lồ | Sinh vật | [JSON](../engine/assets/SV013.json) | [PASS kỹ thuật](../previews/SV013.json) | [Trước](qa/before/SV013.jpg) · [Sau](../previews/SV013.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Ánh tản trên ống trắng, bóng giữa các gốc và trên đá. Tán đỏ cong, có thể khuất một phần sau ống khác. Co tán giản lược, đá nền còn cạnh. Kiến trúc, bơi và tấn công N/A vì sinh vật bám đá. Thử co tán và dao động. 9.873 s. [Nguồn](assets/SV013.md). |
| SV014 | Bọ chân đều khổng lồ | Sinh vật | [JSON](../engine/assets/SV014.json) | [PASS kỹ thuật](../previews/SV014.json) | [Trước](qa/before/SV014.jpg) · [Sau](../previews/SV014.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Viền sáng và bóng dưới từng giáp, mắt đen tách trán, chân và râu cử động. Không còn mảng thân xuyên giáp như lượt đầu. Mẫu bước tại chỗ, chưa thử vùi bùn. Kiến trúc và bóng đổ lên đáy N/A vì mẫu kiểm độc lập trên nền màu. 6.088 s. [Nguồn](assets/SV014.md). |
| SV015 | Sứa vương miện | Sinh vật | [JSON](../engine/assets/SV015.json) | [PASS kỹ thuật](../previews/SV015.json) | [Trước](qa/before/SV015.jpg) · [Sau](../previews/SV015.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mũ trong có gờ và lõi đỏ, ánh rìa dịch liên tục, thấy bóng ở dưới các thùy. Xúc tu chồng hình chiếu lúc nghiêng. Chưa mô phỏng phát quang tự vệ hoặc khúc xạ. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 6.08 s. [Nguồn](assets/SV015.md). |
| SV016 | Sứa Atolla | Sinh vật | [JSON](../engine/assets/SV016.json) | [PASS kỹ thuật](../previews/SV016.json) | [Trước](qa/before/SV016.jpg) · [Sau](../previews/SV016.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Chuông đỏ dẹt co theo nhịp, viền sáng nổi các gờ, thấy bóng lõi qua lớp ngoài. Xúc tu dài nằm trọn khung, có chồng hình chiếu lúc nghiêng. Chưa mô phỏng phát quang. Kiến trúc và bóng trên đáy N/A vì sứa trôi trong cột nước. 7.13 s. [Nguồn](assets/SV016.md). |
| SV017 | Cua Yeti | Sinh vật | [JSON](../engine/assets/SV017.json) | [PASS kỹ thuật](../previews/SV017.json) | [Trước](qa/before/SV017.jpg) · [Sau](../previews/SV017.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Đèn bù thấp giữ sắc ngà, thấy bóng các chân dưới giáp. Càng và chân lệch pha, hai chùm tơ vẫn tách khi xoay. Tơ mảnh còn lấp lánh ở đầu, bước tại chỗ. Kiến trúc, bơi và bóng trên đáy N/A vì thử sinh vật đáy riêng trên nền màu. Cần kiểm tiếp xúc với đá khi ghép cảnh. 5.306 s. [Nguồn](assets/SV017.md). |
| SV018 | Ốc chân vảy | Sinh vật | [JSON](../engine/assets/SV018.json) | [PASS kỹ thuật](../previews/SV018.json) | [Trước](qa/before/SV018.jpg) · [Sau](../previews/SV018.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Vỏ tối có gân bắt viền sáng, bóng dưới mép vỏ và từng hàng vảy. Râu và chân chuyển động nhỏ tại chỗ, má còn đơn giản. Chỉ thể hiện biến thể vỏ tối. Kiến trúc, bơi và bóng trên đáy N/A vì thử sinh vật đáy riêng trên nền màu. Cần kiểm tiếp xúc với đá khi ghép cảnh. 11.303 s. [Nguồn](assets/SV018.md). |
| SV019 | Cá đèn lồng | Sinh vật | [JSON](../engine/assets/SV019.json) | [PASS kỹ thuật](../previews/SV019.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/SV019.jpg) · [Sau](../previews/SV019.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Cá đèn lồng 8 cm, mắt lớn, vây mỡ và hàng sáng đi cùng thân. Có viền sáng bụng, bóng mềm dưới mang, vây tách nền. Không thấy cắt hay đốm bay ra khi quẫy. Tia mảnh dễ mất khi thu nhỏ. Mẫu cấp họ, không định danh bằng hàng sáng. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 4.006 s. [Nguồn](assets/SV019.md). |
| SV020 | Cá quỷ đen (Melanocetus) | Sinh vật | [JSON](../engine/assets/SV020.json) | [PASS kỹ thuật](../previews/SV020.json) | [Trước](qa/before/SV020.jpg) · [Sau](../previews/SV020.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mẫu đực 25 mm, thon, mắt và vùng khứu giác riêng, không có cần hay đèn. Ánh viền lưng và hắt nhẹ dưới hàm giữ chi tiết vây. Đuôi quẫy ngang, không thấy xuyên hay cắt. Cần kiểm lại kích thước hiển thị khi đứng cạnh cá cái ở C17. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 2.99 s. [Nguồn](assets/SV020.md). |
| SV021 | Cá mập trắng | Sinh vật | [JSON](../engine/assets/SV021.json) | [PASS kỹ thuật](../previews/SV021.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/SV021.jpg) · [Sau](../previews/SV021.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mẫu 4,25 m có năm khe mang mỗi bên, hai gờ cuống đuôi và đầu vây ngực sẫm. Bóng dưới vây và viền sáng sống lưng không lấn vùng bụng trắng. Không cắt vây trong cung máy thử. Thân còn cứng ở nhịp tăng tốc, chưa dùng cho cận cảnh há hàm. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 3.708 s. [Nguồn](assets/SV021.md). |
| SV022 | Cá voi sát thủ | Sinh vật | [JSON](../engine/assets/SV022.json) | [PASS kỹ thuật](../previews/SV022.json) | [Trước](qa/before/SV022.jpg) · [Sau](../previews/SV022.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mảng mắt trắng và yên xám tách rõ trên da sẫm có phản quang. Bóng dưới chân vây giữ rõ đường bụng. Đuôi đập dọc, vây lưng đứng, biên mảng mắt còn hơi răng cưa khi nhìn sát. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 5.612 s. [Nguồn](assets/SV022.md). |
| SV023 | Cá nhà táng | Sinh vật | [JSON](../engine/assets/SV023.json) | [PASS kỹ thuật](../previews/SV023.json) | [Trước](qa/before/SV023.jpg) · [Sau](../previews/SV023.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Trán vuông, hàm dưới hẹp. Ánh lướt trên thân xám làm rõ nếp da, bóng phía dưới còn thấy mắt và mép hàm. Hàng gù đi theo đuôi, nhịp nếp da còn đều. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 5.144 s. [Nguồn](assets/SV023.md). |
| SV024 | Mực khổng lồ | Sinh vật | [JSON](../engine/assets/SV024.json) | [PASS kỹ thuật](../previews/SV024.json) | [Trước](qa/before/SV024.jpg) · [Sau](../previews/SV024.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Áo dài thuôn, vây sau tròn uốn được, mắt và hai chùy xúc tu tách rõ. Ánh viền dọc áo, bóng dưới tay và hốc mắt không mất chi tiết. Thước không che xúc tu. Từng giác bám vẫn nhỏ ở cảnh toàn. Chưa thử động tác chụp mồi. Kiến trúc và đáy biển N/A vì mực bơi trong cột nước. 5.508 s. [Nguồn](assets/SV024.md). |
| SV025 | Mực ống khổng lồ Nam Cực | Sinh vật | [JSON](../engine/assets/SV025.json) | [PASS kỹ thuật](../previews/SV025.json) | [Trước](qa/before/SV025.jpg) · [Sau](../previews/SV025.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mắt tách rõ, nếp sáng trên áo đỏ và bóng giữa các tay, thấy đủ chiều dài khi quạt vây. Hai chùy có lúc chồng hình chiếu. Chuyển động móc chỉ minh họa, không kết luận mực chủ động điều khiển từng móc. Kiến trúc và nền đáy N/A vì mực bơi giữa cột nước. 6.537 s. [Nguồn](assets/SV025.md). |
| SV026 | Cá mập hổ | Sinh vật | [JSON](../engine/assets/SV026.json) | [PASS kỹ thuật](../previews/SV026.json) | [Trước](qa/before/SV026.jpg) · [Sau](../previews/SV026.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mõm tù, mang có bóng hẹp, dải sáng lưng và bụng kem giữ được vằn khi đổi góc. Thùy đuôi trên dài có khía. Vằn hơi đều, chỉ minh họa cá còn hiện sọc. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 5.148 s. [Nguồn](assets/SV026.md). |
| SV027 | Cá mập đầu búa | Sinh vật | [JSON](../engine/assets/SV027.json) | [PASS kỹ thuật](../previews/SV027.json) | [Trước](qa/before/SV027.jpg) · [Sau](../previews/SV027.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Ánh sáng xiên làm rõ sống đầu rộng, bóng dưới mắt bên và khía nông. Vây lưng cao cong, đuôi sau có lúc sẫm khi quay xa đèn. Tư thế bơi ngang, chưa thử bơi nghiêng kéo dài. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 5.588 s. [Nguồn](assets/SV027.md). |
| SV028 | Cá kiếm | Sinh vật | [JSON](../engine/assets/SV028.json) | [PASS kỹ thuật](../previews/SV028.json) | [Trước](qa/before/SV028.jpg) · [Sau](../previews/SV028.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Dải sáng bạc chạy trên mỏ liền thân. Vây và bóng cạnh bụng tách nền khi đuôi đổi hướng. Chóp mỏ rất mảnh khi nhìn chính diện, nên dùng thêm góc chéo. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 4.731 s. [Nguồn](assets/SV028.md). |
| SV029 | Cá cờ | Sinh vật | [JSON](../engine/assets/SV029.json) | [PASS kỹ thuật](../previews/SV029.json) | [Trước](qa/before/SV029.jpg) · [Sau](../previews/SV029.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Vây xanh mở rõ trên nền tối, mép lưng có bóng và phản sáng nhẹ, mỏ luôn trong khung. Thấy cả chu kỳ cụp, mở và cụp lại. Tia mảnh còn nhiễu nhẹ khi xoay, vây cụp chưa ép sát hẳn. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 6.828 s. [Nguồn](assets/SV029.md). |
| SV030 | Cá barracuda | Sinh vật | [JSON](../engine/assets/SV030.json) | [PASS kỹ thuật](../previews/SV030.json) | [Trước](qa/before/SV030.jpg) · [Sau](../previews/SV030.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Hai vây lưng tách, hàm dưới nhô, vệt tối bên sườn còn rõ khi thân bạc hắt sáng. Bóng dưới hàm có chi tiết. Răng mảnh dễ mất nét ở cỡ nhỏ, nên dùng góc ba phần tư. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 5.026 s. [Nguồn](assets/SV030.md). |
| SV031 | Bạch tuộc vòng xanh | Sinh vật | [JSON](../engine/assets/SV031.json) | [PASS kỹ thuật](../previews/SV031.json) | [Trước](qa/before/SV031.jpg) · [Sau](../previews/SV031.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Vòng xanh viền nâu bám theo da khi tay cuộn. Tách được hai hàng giác sáng cả trong bóng. Một số tay chồng hình chiếu ở góc ngang. Chỉ dựng trạng thái cảnh báo, chưa mô phỏng đổi sắc. Kiến trúc và bóng tiếp xúc nền N/A vì đang kiểm tư thế tự do trong nước. 15.599 s. [Nguồn](assets/SV031.md). |
| SV032 | Tôm bọ ngựa | Sinh vật | [JSON](../engine/assets/SV032.json) | [PASS kỹ thuật](../previews/SV032.json) | [Trước](qa/before/SV032.jpg) · [Sau](../previews/SV032.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Hắt sáng trên đốt giáp và mắt, vẫn phân biệt các chi đỏ dưới bụng. Cử động mắt lệch pha. Râu mảnh và chân phía xa có lúc khuất. Không dùng để định thời cú đánh. Kiến trúc và bóng tiếp xúc nền N/A vì thử riêng khớp và bước chân trong nước, chưa đặt lên đáy. 6.557 s. [Nguồn](assets/SV032.md). |
| SV033 | Sứa hộp | Sinh vật | [JSON](../engine/assets/SV033.json) | [PASS kỹ thuật](../previews/SV033.json) | [Trước](qa/before/SV033.jpg) · [Sau](../previews/SV033.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Chuông trong, dịu sáng ở nếp gấp, đọc được cấu trúc bên trong khi co. Các bó tua tách rõ ở góc chéo, có chồng hình chiếu và răng cưa ở sợi mảnh. Không đổ bóng đặc qua mô trong. Kiến trúc và bóng đáy N/A vì sứa lơ lửng giữa nước. 8.355 s. [Nguồn](assets/SV033.md). |
| SV034 | Cá mặt quỷ | Sinh vật | [JSON](../engine/assets/SV034.json) | [PASS kỹ thuật](../previews/SV034.json) | [Trước](qa/before/SV034.jpg) · [Sau](../previews/SV034.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Rãnh mắt và bóng dưới môi giữ được độ nổi khi quay. Da sần nâu xám có vệt đỏ, gốc vây dày. Các đốm quanh vây còn đều, có đường nối mảnh ở chính giữa môi. Chỉ dùng cho góc toàn thân. Kiến trúc và bóng trên nền N/A vì chỉ kiểm cá cô lập, chưa thử khả năng ngụy trang trên đáy rạn. 14.892 s. [Nguồn](assets/SV034.md). |
| SV035 | Lươn moray | Sinh vật | [JSON](../engine/assets/SV035.json) | [PASS kỹ thuật](../previews/SV035.json) | [Trước](qa/before/SV035.jpg) · [Sau](../previews/SV035.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Vệt sáng mảnh chạy dọc khúc uốn ô liu, bóng dưới cằm giữ màu, mép lưng liền. Ở góc chéo đọc được chữ S và nhịp thở. Lỗ mũi dạng ống còn nhỏ ở cỡ toàn. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 6.43 s. [Nguồn](assets/SV035.md). |
| SV036 | Megalodon | Sinh vật | [JSON](../engine/assets/SV036.json) | [PASS kỹ thuật](../previews/SV036.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/SV036.jpg) · [Sau](../previews/SV036.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Tái dựng giả thuyết 15 m. Năm khe mang mỗi bên bám thiết diện. Lưng xanh xám, bụng nhạt, bóng vây ngực rõ. Đuôi quẫy ngang, không cắt khung. Chỉ chấm bơi, miệng đóng và chưa có hoạt cảnh săn. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 3.467 s. [Nguồn](assets/SV036.md). |
| SV037 | Mosasaurus | Sinh vật | [JSON](../engine/assets/SV037.json) | [PASS kỹ thuật](../previews/SV037.json) | [Trước](qa/before/SV037.jpg) · [Sau](../previews/SV037.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mép vây tối tách khỏi bụng sáng, thấy rõ hai thùy đuôi, mắt và răng trên nền miệng đỏ sẫm. Khi lia máy, vây xa có lúc khuất. Răng trong chỉ nên minh họa ở góc chéo. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 6.202 s. [Nguồn](assets/SV037.md). |
| SV038 | Livyatan | Sinh vật | [JSON](../engine/assets/SV038.json) | [PASS kỹ thuật](../previews/SV038.json) | [Trước](qa/before/SV038.jpg) · [Sau](../previews/SV038.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Sáng dịu trên trán, còn chi tiết ở bụng và gốc vây. Hàm, răng hai bên đọc rõ từ góc ba phần tư. Nhìn thẳng còn một nếp nhỏ trước trán. Đuôi ngang mỏng khi máy ngang tầm. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 6.8 s. [Nguồn](assets/SV038.md). |
| SV039 | Dunkleosteus | Sinh vật | [JSON](../engine/assets/SV039.json) | [PASS kỹ thuật](../previews/SV039.json) | [Trước](qa/before/SV039.jpg) · [Sau](../previews/SV039.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Bóng ở rãnh giáp và hốc mắt vừa đủ nổi khối, cạnh cắt sáng tách trên nền miệng. Các đường giáp và lưỡi xương còn giản lược ở góc cận. Đuôi quét đều, thân trước ổn định. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 7.599 s. [Nguồn](assets/SV039.md). |
| SV040 | Liopleurodon | Sinh vật | [JSON](../engine/assets/SV040.json) | [PASS kỹ thuật](../previews/SV040.json) | [Trước](qa/before/SV040.jpg) · [Sau](../previews/SV040.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Bụng sáng nâng rõ khối cổ, mặt dưới chân chèo vẫn có sắc xanh. Nhịp hai cặp chân lệch nhau, góc ngang dễ khuất mép chân xa. Hai hàm mảnh còn răng cưa ở cỡ nhỏ. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 7.376 s. [Nguồn](assets/SV040.md). |
| SV041 | Kronosaurus | Sinh vật | [JSON](../engine/assets/SV041.json) | [PASS kỹ thuật](../previews/SV041.json) | [Trước](qa/before/SV041.jpg) · [Sau](../previews/SV041.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Có viền lưng, bóng vây gần còn phân sắc với bụng, hàng răng trên rõ từ góc hông. Vây trước quét xuống trước cặp sau. Hông thẳng có lúc che vây xa. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 8.031 s. [Nguồn](assets/SV041.md). |
| SV042 | Elasmosaurus | Sinh vật | [JSON](../engine/assets/SV042.json) | [PASS kỹ thuật](../previews/SV042.json) | [Trước](qa/before/SV042.jpg) · [Sau](../previews/SV042.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Đầu đi theo cung cổ liền vai. Viền cổ xanh tách nền, dưới cổ có dải sáng, mặt dưới chân giữ màu. Vây gần thu sát thân giữa đoạn. Mắt và răng nhỏ trong cảnh toàn. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 6.818 s. [Nguồn](assets/SV042.md). |
| SV043 | Shonisaurus | Sinh vật | [JSON](../engine/assets/SV043.json) | [PASS kỹ thuật](../previews/SV043.json) | [Trước](qa/before/SV043.jpg) · [Sau](../previews/SV043.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Bụng sâu có bóng chuyển dần sang vây và mõm, hai chi sau dài vẫn tách đuôi khi góc máy đổi. Răng mảnh khó đọc ở góc sau. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 7.119 s. [Nguồn](assets/SV043.md). |
| SV044 | Temnodontosaurus | Sinh vật | [JSON](../engine/assets/SV044.json) | [PASS kỹ thuật](../previews/SV044.json) | [Trước](qa/before/SV044.jpg) · [Sau](../previews/SV044.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Đuôi đổi hướng liên tục, mắt sáng trên viền sẫm. Mặt dưới mõm vẫn đọc được răng và mảng tối. Mép lượn vây khá nhỏ ở góc ngang, thước đã cách khỏi mõm. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 7.984 s. [Nguồn](assets/SV044.md). |
| SV045 | Basilosaurus | Sinh vật | [JSON](../engine/assets/SV045.json) | [PASS kỹ thuật](../previews/SV045.json) | [Trước](qa/before/SV045.jpg) · [Sau](../previews/SV045.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Sóng dọc bụng chạy ra đuôi ngang, lưng có dải sáng, bụng đổ bóng mềm, miệng rõ trên nền xanh. Chân sau đi theo thân, cần cận cảnh riêng để thấy ngón. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 8.084 s. [Nguồn](assets/SV045.md). |
| SV046 | Pliosaurus | Sinh vật | [JSON](../engine/assets/SV046.json) | [PASS kỹ thuật](../previews/SV046.json) | [Trước](qa/before/SV046.jpg) · [Sau](../previews/SV046.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mõm và hai dải răng tách rõ trên nền miệng tối. Ánh xiên trên cổ, bụng chuyển màu dưới vây. Cặp sau quạt trễ, che một phần đuôi khi nhìn ngang. Răng nhỏ ở góc xa. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 6.839 s. [Nguồn](assets/SV046.md). |
| SV047 | Helicoprion | Sinh vật | [JSON](../engine/assets/SV047.json) | [PASS kỹ thuật](../previews/SV047.json) | [Trước](qa/before/SV047.jpg) · [Sau](../previews/SV047.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Nhìn nghiêng thấy cung răng sáng trong vùng miệng sẫm. Ánh lưng dịu và bóng dưới vây giữ sắc xanh. Hàm và cung răng cùng quay, cần cận cảnh nếu muốn chỉ từng răng. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 8.788 s. [Nguồn](assets/SV047.md). |
| SV048 | Xiphactinus | Sinh vật | [JSON](../engine/assets/SV048.json) | [PASS kỹ thuật](../previews/SV048.json) | [Trước](qa/before/SV048.jpg) · [Sau](../previews/SV048.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Miệng hướng lên, răng trước nổi trên khoang miệng tối. Vệt sáng hông liên tục tới đuôi, dưới nắp mang vẫn rõ bóng. Đuôi đảo ngang trong khung. Tia vây mảnh khó thấy ở cỡ nhỏ. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 7.825 s. [Nguồn](assets/SV048.md). |
| SV049 | Archelon | Sinh vật | [JSON](../engine/assets/SV049.json) | [PASS kỹ thuật](../previews/SV049.json) | [Trước](qa/before/SV049.jpg) · [Sau](../previews/SV049.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Viền mỏ sáng tách khỏi họng, mai có gờ thấp bắt sáng, bóng chi trước đổi dần trên bụng. Lúc nhìn đúng ngang chi gần trùng đường mai rồi quạt xuống. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 6.177 s. [Nguồn](assets/SV049.md). |
| SV050 | Thalassotitan | Sinh vật | [JSON](../engine/assets/SV050.json) | [PASS kỹ thuật](../previews/SV050.json) | [Trước](qa/before/SV050.jpg) · [Sau](../previews/SV050.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mõm rộng và ngắn, răng nổi trên miệng tối, bụng sáng hơn vây. Viền lưng ổn định tới khi đuôi đảo chiều, không mất đầu hoặc đuôi. Vết mòn chỉ đọc rõ ở cỡ gần. Kiến trúc và bóng tiếp xúc đáy N/A vì đang bơi trong cột nước. CGI tái dựng, màu và mô mềm giả định. 5.95 s. [Nguồn](assets/SV050.md). |
| SV051 | Kraken | Sinh vật | [JSON](../engine/assets/SV051.json) | [PASS kỹ thuật](../previews/SV051.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/SV051.jpg) · [Sau](../previews/SV051.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Lưng gồ dạng đảo, tám tay tỏa quanh thân và bọt lượn ở chân tay. Mắt hổ phách tách nền suốt đường máy. Sáng rõ gờ lưng và giác bám, vùng bóng dưới mắt và tay vẫn còn sắc độ. Đầu tay sau mảnh. Bọt chỉ minh họa, chưa thử ghép với mặt nước BC031. Kích thước sinh học và giải phẫu loài N/A vì là truyền thuyết. Kiến trúc và nền đáy N/A vì chỉ thử riêng thủy quái. 6.835 s. [Nguồn](assets/SV051.md). |
| SV052 | Leviathan | Sinh vật | [JSON](../engine/assets/SV052.json) | [PASS kỹ thuật](../previews/SV052.json) | [Trước](qa/before/SV052.jpg) · [Sau](../previews/SV052.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Bóng các phiến chuyển liên tục khi đuôi quét ngang. Răng sáng tách nền miệng tối, không cắt đuôi. Đầu che một phần thân khi nhìn dọc. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 8.25 s. [Nguồn](assets/SV052.md). |
| SV053 | Scylla | Sinh vật | [JSON](../engine/assets/SV053.json) | [PASS kỹ thuật](../previews/SV053.json) | [Trước](qa/before/SV053.jpg) · [Sau](../previews/SV053.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Góc chính diện đọc đủ sáu đầu, bóng cổ di chuyển trên thân, chân còn tách khỏi đá. Hướng chéo có che khuất tự nhiên. Cần cận cảnh để đếm hàng răng. Kích thước sinh học N/A vì là truyền thuyết. Chấm tỉ lệ nội tại. Đá tự nhiên tại cửa hang, kiến trúc nhân tạo và đáy biển N/A. 13.513 s. [Nguồn](assets/SV053.md). |
| SV054 | Charybdis | Sinh vật | [JSON](../engine/assets/SV054.json) | [PASS kỹ thuật](../previews/SV054.json) | [Trước](qa/before/SV054.jpg) · [Sau](../previews/SV054.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Đỉnh sóng và bọt sáng quanh lõi sẫm, mép chuyển mềm. Nhìn từ cao không lộ mặt dưới. Chu kỳ trào rồi hút đọc được, vẫn còn tính lặp. Minh họa xoáy mặt biển, chấm hình phễu và tỉ lệ lõi so với vùng bọt. Giải phẫu, kích thước sinh học, bóng vật rắn và kiến trúc N/A. 7.492 s. [Nguồn](assets/SV054.md). |
| SV055 | Jormungandr | Sinh vật | [JSON](../engine/assets/SV055.json) | [PASS kỹ thuật](../previews/SV055.json) | [Trước](qa/before/SV055.jpg) · [Sau](../previews/SV055.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Lớp giáp bắt sáng dọc vòng uốn, mặt bụng chuyển bóng. Miệng giữ đuôi khi thân nhấp nhô, góc cao thấy trọn vòng. Đuôi mảnh ở sát miệng. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 11.034 s. [Nguồn](assets/SV055.md). |
| SV056 | Ningen | Sinh vật | [JSON](../engine/assets/SV056.json) | [PASS kỹ thuật](../previews/SV056.json) | [Trước](qa/before/SV056.jpg) · [Sau](../previews/SV056.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Đã có khoảng trống trên đầu. Mặt trắng giữ sắc lam trong bóng, đọc được hai mắt và miệng. Tay quạt nhẹ, đuôi gập theo thân. Nét mặt nhỏ khi nhìn nghiêng. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 3.058 s. [Nguồn](assets/SV056.md). |
| SV057 | Umibozu | Sinh vật | [JSON](../engine/assets/SV057.json) | [PASS kỹ thuật](../previews/SV057.json) | [Trước](qa/before/SV057.jpg) · [Sau](../previews/SV057.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Viền xanh nhạt tách vai khỏi nước. Bóng dưới cằm chuyển theo nhịp nhô lên. Đỉnh sóng và mắt vẫn có chi tiết. Chỉ thử phần trên mặt biển và một mảng sóng cục bộ. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 6.632 s. [Nguồn](assets/SV057.md). |
| SV058 | Akkorokamui | Sinh vật | [JSON](../engine/assets/SV058.json) | [PASS kỹ thuật](../previews/SV058.json) | [Trước](qa/before/SV058.jpg) · [Sau](../previews/SV058.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Đỏ cam tách nền xanh. Bóng dưới đầu và giữa các tay vẫn cho thấy vân da, vòng giác hút sáng vừa. Các tay che một phần nhau theo góc nhìn chính diện, máy giữ trọn đầu và chóp tay. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 7.505 s. [Nguồn](assets/SV058.md). |
| SV059 | Bakunawa | Sinh vật | [JSON](../engine/assets/SV059.json) | [PASS kỹ thuật](../previews/SV059.json) | [Trước](qa/before/SV059.jpg) · [Sau](../previews/SV059.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Sống lưng và sừng bắt sáng, vảy giữ màu trong bóng. Hai hàm và chóp đuôi trong khung suốt cú quét. Râu chiếu lên răng khi nhìn ngang. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 7.406 s. [Nguồn](assets/SV059.md). |
| SV060 | Lusca | Sinh vật | [JSON](../engine/assets/SV060.json) | [PASS kỹ thuật](../previews/SV060.json) | [Trước](qa/before/SV060.jpg) · [Sau](../previews/SV060.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Bụng nhạt và gờ lưng tách khỏi nền. Bóng tay dưới bụng rõ, khe mang còn nét. Góc chéo có chồng hình giữa các tay. Không thấy cắt hàm hoặc đuôi. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 11.001 s. [Nguồn](assets/SV060.md). |
| SV061 | Aspidochelone | Sinh vật | [JSON](../engine/assets/SV061.json) | [PASS kỹ thuật](../previews/SV061.json) | [Trước](qa/before/SV061.jpg) · [Sau](../previews/SV061.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Vây và đuôi giữ trong khung. Ánh xiên làm rõ gờ bờ đất và bóng ở chân đá. Bếp nguội chỉ đọc rõ từ góc cao, không có lửa. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 7.34 s. [Nguồn](assets/SV061.md). |
| SV062 | Hafgufa | Sinh vật | [JSON](../engine/assets/SV062.json) | [PASS kỹ thuật](../previews/SV062.json) | [Trước](qa/before/SV062.jpg) · [Sau](../previews/SV062.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Hàm luôn rõ khi xoay. Nếp cằm ấm, vòm miệng có bóng chuyển, viền bụng tách nền. Lúc nhìn thẳng, hàm che thân. Chưa có mặt nước và cá mồi. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 10.037 s. [Nguồn](assets/SV062.md). |
| SV063 | Makara | Sinh vật | [JSON](../engine/assets/SV063.json) | [PASS kỹ thuật](../previews/SV063.json) | [Trước](qa/before/SV063.jpg) · [Sau](../previews/SV063.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Sống lưng vàng và nếp vòi sáng rõ trên nền lam, bóng dưới hàm vẫn hiện răng. Vòi che một phần mắt ở góc chính diện. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 20.94 s. [Nguồn](assets/SV063.md). |
| SV064 | Thuồng luồng | Sinh vật | [JSON](../engine/assets/SV064.json) | [PASS kỹ thuật](../previews/SV064.json) | [Trước](qa/before/SV064.jpg) · [Sau](../previews/SV064.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Sừng ngà bắt sáng, các lớp vảy xanh có bóng mềm. Đầu, đuôi đều lọt khung khi uốn chữ S. Râu có lúc chiếu ngang răng. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 19.212 s. [Nguồn](assets/SV064.md). |
| SV065 | Người cá | Sinh vật | [JSON](../engine/assets/SV065.json) | [PASS kỹ thuật](../previews/SV065.json) | [Trước](qa/before/SV065.jpg) · [Sau](../previews/SV065.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9, Trang phục 8, Phụ kiện 8 | Đạt | Áo chàm kín, đai và vòng tay màu đồng. Bóng búi tóc có chuyển sắc, viền đuôi xanh rõ. Vai che gốc đuôi ở góc thẳng, góc nghiêng tách rõ. Mặt cách điệu. Kích thước sinh học N/A vì đây là truyền thuyết. Chấm tỉ lệ nội tại. Kiến trúc và bóng chạm đáy N/A ở góc thử trong nước. 6.182 s. [Nguồn](assets/SV065.md). |
| SV066 | Đàn cá nhỏ (cá mồi) | Sinh vật | [JSON](../engine/assets/SV066.json) | [PASS kỹ thuật](../previews/SV066.json) | [Trước](qa/before/SV066.jpg) · [Sau](../previews/SV066.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Bụng bạc giữ chi tiết, bóng dưới nắp mang và viền lưng xanh tách nền. Toàn đàn lọt khung, vài con che nhau theo hướng nhìn. Góc thứ sáu kiểm riêng mắt và mõm. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 14.331 s. [Nguồn](assets/SV066.md). |
| SV067 | Sinh vật phù du và tuyết biển | Sinh vật | [JSON](../engine/assets/SV067.json) | [PASS kỹ thuật](../previews/SV067.json) | [Trước](qa/before/SV067.jpg) · [Sau](../previews/SV067.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Cụm 12 mm có sợi mờ và mảnh dẹt. Chân chèo khoảng 2 mm, tách khỏi đám chìm. Thấy nhịp chân và râu, đôi râu chồng nhau theo phối cảnh ở cuối. Bóng nhẹ ở hạt lớn, không lóa hoặc đổ bóng đặc trên sợi mỏng. Chưa đo tốc độ sinh học. Vây cá và bóng nền N/A vì mẫu trôi giữa cột nước. 3.857 s. [Nguồn](assets/SV067.md). |
| SV068 | Hải cẩu (con mồi cá mập trắng) | Sinh vật | [JSON](../engine/assets/SV068.json) | [PASS kỹ thuật](../previews/SV068.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/SV068.jpg) · [Sau](../previews/SV068.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mõm ngắn, hai khe mũi, râu, đốm từ màu đỉnh lưới và hai chân sau có màng. Bóng dưới cổ và chi trước có chuyển sắc, không mất chân sau vào nền. Góc ngang hai chi sau che nhau theo hướng nhìn. Chưa mô phỏng từng sợi lông, chỉ dùng cỡ vừa và xa. Đáy và kiến trúc N/A vì mẫu hải cẩu 1,5 m giữa nước. 7.268 s. [Nguồn](assets/SV068.md). |
| SV069 | Cá voi con mồi (Megalodon, Livyatan) | Sinh vật | [JSON](../engine/assets/SV069.json) | [PASS kỹ thuật](../previews/SV069.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/SV069.jpg) · [Sau](../previews/SV069.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Cá voi tấm sừng 2,5 m minh họa, lưng thuôn, cằm liền thân, thùy đuôi ngang quạt lên xuống. Viền sáng lưng và bóng dưới gốc vây còn chi tiết. Không thấy xuyên hình. Chỉ gợi hàng tấm sừng, chưa thể đếm từ cảnh rộng. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 2.786 s. [Nguồn](assets/SV069.md). |
| SV070 | Cá ốc biển sâu Mariana | Sinh vật | [JSON](../engine/assets/SV070.json) | [PASS kỹ thuật](../previews/SV070.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/SV070.jpg) · [Sau](../previews/SV070.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Vây ngực hình quạt, đuôi dài thuôn. Màng lưng sáng tách nền, vùng má và bụng không cháy khi xoay. Màu mô phỏng, chưa dựng nội tạng hoặc tán xạ dưới da vật lý. Kiến trúc và nền đáy N/A vì cá bơi giữa cột nước. 3.651 s. [Nguồn](assets/SV070.md). |
| SV071 | Giáp xác chân đều Mariana (amphipod) | Sinh vật | [JSON](../engine/assets/SV071.json) | [PASS kỹ thuật](../previews/SV071.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/SV071.jpg) · [Sau](../previews/SV071.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Đốt giáp và phần bụng tách nhờ bóng ở rãnh, râu và các chân rõ ở góc chéo, đôi lúc chồng theo hướng nhìn ngang. Chưa đủ chi tiết hiển vi để dùng làm khóa phân loại. Nền đáy và kiến trúc N/A vì mẫu amphipod bơi tách cảnh. 35 mm là chiều chiếu toàn mẫu gồm râu. 4.504 s. [Nguồn](assets/SV071.md). |
| SV072 | Tôm và cua quanh miệng phun | Sinh vật | [JSON](../engine/assets/SV072.json) | [PASS kỹ thuật](../previews/SV072.json) | [Biên bản ảnh](../previews/SV072.json) | Hình thể 7; Tỉ lệ 6; Màu/chất liệu 7; Chuyển động chưa chấm; Ánh sáng/bóng 7 | Chưa đạt | Tách hai thân rõ, thêm hai càng có ngàm, chân cua có khúc và bụng/đuôi tôm khớp, râu dài; bỏ mắt đen lớn kiểu hoạt hình ở tôm. Chưa đối chiếu phần phụ chính xác cấp loài hoặc tỉ lệ giữa hai con; góc chéo vẫn hơi gần nhau. [Nguồn](assets/SV072.md). |
| SV073 | Rùa biển | Sinh vật | [JSON](../engine/assets/SV073.json) | [PASS kỹ thuật](../previews/SV073.json) | [Biên bản ảnh](../previews/SV073.json) | Hình thể 8; Tỉ lệ 7; Màu/chất liệu 7; Chuyển động chưa chấm; Ánh sáng/bóng 7 | Chưa đạt | Tạo 5 scute trung tâm và 4 hàng đối bên, vảy đặt bám trực tiếp lên vây; mai hạ thấp và vây trước phẳng cong đều. Nhịp chèo hạ/nhấc lệch pha với mai, không xác minh số đo riêng hoặc kiểu cơ bắp. Đường scute còn mờ ở vài góc và chưa khớp đủ cấu trúc gáy để định loại. [Nguồn](assets/SV073.md). |
| SV074 | Cá heo | Sinh vật | [JSON](../engine/assets/SV074.json) | [PASS kỹ thuật](../previews/SV074.json) | [Biên bản ảnh](../previews/SV074.json) | Hình thể 8; Tỉ lệ 7; Màu/chất liệu 8; Chuyển động chưa chấm; Ánh sáng/bóng 7 | Chưa đạt | Nối melon và mõm bằng cùng bề mặt, tạo sống lưng cong hình liềm, mõm liền thân, biến dạng phần cuống đuôi, và mảng xanh xám–bụng sáng. Tỉ lệ mõm, cánh vây và tương quan vị trí lỗ thở chưa qua phép đo; vẫn còn đường nối phụ ở đuôi. [Nguồn](assets/SV074.md). |
| SV075 | Sứa nhỏ trôi nổi | Sinh vật | [JSON](../engine/assets/SV075.json) | [PASS kỹ thuật](../previews/SV075.json) | [Biên bản ảnh](../previews/SV075.json) | Hình thể 8; Tỉ lệ 7; Màu/chất liệu 8; Chuyển động chưa chấm; Ánh sáng/bóng 7 | Chưa đạt | Chuông hạ thấp; bốn dải màu nhạt gợi bộ phận hình móng ngựa, dải xúc tu viền ngắn và các tay miệng riêng; không đổ bóng đục như vật cứng. Không mô phỏng chính xác mạng ống/radial và nhiều xúc tu viền; bối cảnh khô tiêu chuẩn không đại diện quang học dưới nước. [Nguồn](assets/SV075.md). |
| SV076 | Đàn mực nhỏ | Sinh vật | [JSON](../engine/assets/SV076.json) | [PASS kỹ thuật](../previews/SV076.json) | [Biên bản ảnh](../previews/SV076.json) | Hình thể 7; Tỉ lệ 7; Màu/chất liệu 7; Chuyển động chưa chấm; Ánh sáng/bóng 7 | Chưa đạt | Mai áo thon và thêm cặp vây hình phiến ở phần sau thân. Mỗi cá thể có tám tay và hai xúc tu dài; nhóm chuyển động lệch pha, chỉ một mẫu gần nhất có gợi hai hàng giác bám chi tiết hơn. Vây chưa uốn theo sóng thật; còn đòi kiểm tra khi nhiều cá thể chồng bóng. [Nguồn](assets/SV076.md). |
| SV077 | Cá voi lưng gù (nền) | Sinh vật | [JSON](../engine/assets/SV077.json) | [PASS kỹ thuật](../previews/SV077.json) | [Biên bản ảnh](../previews/SV077.json) | Hình thể 8; Tỉ lệ 7; Màu/chất liệu 8; Chuyển động chưa chấm; Ánh sáng/bóng 7 | Chưa đạt | Thay vây ngực ngắn bằng phiến dài, có gờ/u mô phỏng, kéo dài vây gáy và mô hình hóa 13 rãnh họng gợi hình; cuống đuôi liền có biến dạng. Số rãnh là giản lược hình ảnh, không phải thông số sinh học; chưa xác thực tỉ lệ vây dài theo từng mẫu, không định tuổi/giới. [Nguồn](assets/SV077.md). |
| SV078 | Sao biển, hải sâm đáy biển | Sinh vật | [JSON](../engine/assets/SV078.json) | [PASS kỹ thuật](../previews/SV078.json) | [Biên bản ảnh](../previews/SV078.json) | Hình thể 8; Tỉ lệ 7; Màu/chất liệu 7; Chuyển động chưa chấm; Ánh sáng/bóng 7 | Chưa đạt | Đổi sao biển từ các que sang thân liền năm tia nối rộng như bat star, có mặt dưới và hạt nổi; hải sâm có mấu và tua quanh miệng. Hai loài dùng gợi ý khác nhau, không hiệu chuẩn tỉ lệ tương hỗ, không mô phỏng chân ống hoặc tốc độ bò thực. [Nguồn](assets/SV078.md). |
| SV079 | San hô và hải quỳ | Sinh vật | [JSON](../engine/assets/SV079.json) | [PASS kỹ thuật](../previews/SV079.json) | [Biên bản ảnh](../previews/SV079.json) | Hình thể 7; Tỉ lệ 6; Màu/chất liệu 7; Chuyển động chưa chấm; Ánh sáng/bóng 7 | Chưa đạt | Thêm nhánh cấp nhỏ và nốt/polyp gợi hình cho cụm san hô, bệ đá không đều; hải quỳ có đĩa miệng, thân/cột và 28 tua eo uốn độc lập. Không tuyên bố nhận dạng loài/collocation thật, kích thước cụm hay tần số dòng nước. Nhánh còn đều và vật liệu vẫn minh họa. [Nguồn](assets/SV079.md). |
| SV080 | Chim biển trên mặt nước | Sinh vật | [JSON](../engine/assets/SV080.json) | [PASS kỹ thuật](../previews/SV080.json) | [Biên bản ảnh](../previews/SV080.json) | Hình thể 8; Tỉ lệ 7; Màu/chất liệu 7; Chuyển động chưa chấm; Ánh sáng/bóng 7 | Chưa đạt | Làm mỏ có đốm dưới, chân hồng có màng, lớp lông vũ riêng và lông đen ở đầu cánh; tách khớp cánh trên–ngoài, có lượn và hạ cánh gợi ý. Tỉ lệ sải cánh không đo trong file; cánh còn cứng từng đoạn, chưa xác minh chuyển động quan sát tại bờ biển. [Nguồn](assets/SV080.md). |
| PT001 | Titanic | Tàu / đồ vật | [JSON](../engine/assets/PT001.json) | [PASS kỹ thuật](../previews/PT001.json) | [Biên bản ảnh](../previews/PT001.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 8; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Thân thon hơn, có bốn ống khói, hốc cửa theo hai dải, lan can, xuồng và dây néo. Sau chỉnh camera đã thấy đủ mũi/mạn/đuôi. Bóng nền bị giới hạn bởi mặt sàn preview, đai màu thân quá tương phản và cửa sổ còn đều kiểu đồ chơi. Chưa có đối chiếu từng sườn thân và boong theo tài liệu. [Nguồn](assets/PT001.md). |
| PT002 | Endurance | Tàu / đồ vật | [JSON](../engine/assets/PT002.json) | [PASS kỹ thuật](../previews/PT002.json) | [Biên bản ảnh](../previews/PT002.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 8; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Ba cột, dây néo, boong gỗ, ống khói và bánh lái trang trí đọc rõ. Dáng boong còn vuông và xuồng không giống ảnh đối chiếu từng chiếc; thiếu chi tiết gỗ, mũi tăng cường và vệt mòn thật. [Nguồn](assets/PT002.md). |
| PT003 | USS Johnston | Tàu / đồ vật | [JSON](../engine/assets/PT003.json) | [PASS kỹ thuật](../previews/PT003.json) | [Biên bản ảnh](../previews/PT003.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 8; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Dáng thon hẹp, cabin trước và hai ống khói tách rõ, bổ sung lan can và ô kính đầu. Mô hình tĩnh, chỉ vỏ tàu không có vũ khí. Mảng thân thiếu chi tiết, bóng chạm sàn chưa tự nhiên; không phải bản quét khảo cổ. [Nguồn](assets/PT003.md). |
| PT004 | Vasa | Tàu / đồ vật | [JSON](../engine/assets/PT004.json) | [PASS kỹ thuật](../previews/PT004.json) | [Biên bản ảnh](../previews/PT004.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Nhìn được ba cột buồm, cong nhẹ của vải và trang trí đuôi dày hơn. Họa tiết đuôi vẫn là giản lược dạng hạt, không nhận dạng từng tượng chạm; độ sẫm hai mặt buồm quá chênh. [Nguồn](assets/PT004.md). |
| PT005 | Mary Celeste | Tàu / đồ vật | [JSON](../engine/assets/PT005.json) | [PASS kỹ thuật](../previews/PT005.json) | [Biên bản ảnh](../previews/PT005.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Hai cột phân biệt buồm vuông mũi và buồm dọc phía sau; bổ sung nắp hầm, bánh lái trình diễn, dây néo và vải cong. Buồm sau là proxy, bố cục phòng boong còn chung. Bóng bất đối xứng vì buồm một mặt tối hơn; thiếu tư liệu sườn thân. [Nguồn](assets/PT005.md). |
| PT006 | Antikythera | Tàu / đồ vật | [JSON](../engine/assets/PT006.json) | [PASS kỹ thuật](../previews/PT006.json) | [Biên bản ảnh](../previews/PT006.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 6; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Đã bỏ bốn đĩa đều, dựng mảnh đồng gồ ghề, lớp ôxy hóa và cung răng đứt quãng thấy từ phía trước. Mặt sau còn thiếu vết gãy; các cạnh có góc nhọn cách điệu. Không đối chiếu từng mảnh với ảnh khảo cổ có thước hoặc mô phỏng vận hành. [Nguồn](assets/PT006.md). |
| PT007 | SS Central America | Tàu / đồ vật | [JSON](../engine/assets/PT007.json) | [PASS kỹ thuật](../previews/PT007.json) | [Biên bản ảnh](../previews/PT007.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Nhận ra tàu hơi ba cột, guồng bên có ốp vỏ và dây néo. Boong vẫn quá phẳng, ốp guồng còn cứng và màu sơn chưa có đối chiếu rõ. Đây là ngoại thất, không có chuyển động guồng. [Nguồn](assets/PT007.md). |
| PT008 | MS Estonia | Tàu / đồ vật | [JSON](../engine/assets/PT008.json) | [PASS kỹ thuật](../previews/PT008.json) | [Biên bản ảnh](../previews/PT008.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Thân hẹp hơn; nhìn rõ dãy cửa, dải màu, lan can, góc mũi nhiều tầng. Cabin còn khối hộp, cửa sổ lặp và không có đối chiếu vị trí chi tiết. Chỉ mô phỏng trạng thái nguyên vẹn; không suy diễn tai nạn từ cảnh CGI. [Nguồn](assets/PT008.md). |
| PT009 | HMS Erebus và Terror | Tàu / đồ vật | [JSON](../engine/assets/PT009.json) | [PASS kỹ thuật](../previews/PT009.json) | [Biên bản ảnh](../previews/PT009.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Đã tách hai bóng tàu rõ hơn, cong nhẹ vải, nắp hầm, mũi với dải ốp và bánh lái đôi trang trí. Hai thân vẫn quá giống, chồng bóng ở góc mạn và chưa khớp loại cột buồm/đuôi theo bản vẽ khảo cổ. Không có thiết bị vũ khí. [Nguồn](assets/PT009.md). |
| PT010 | MV Derbyshire | Tàu / đồ vật | [JSON](../engine/assets/PT010.json) | [PASS kỹ thuật](../previews/PT010.json) | [Biên bản ảnh](../previews/PT010.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 8; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Thân đã thu hẹp theo số đo, dãy nắp hầm, ống thông hơi ngoại thất và kính cabin dễ nhận hơn. Mảng sơn gỉ còn cứng, cabin và tầng sáng tối mỗi bên chưa thuyết phục, nền preview bị thấy cạnh. Không mô phỏng sự cố tàu. [Nguồn](assets/PT010.md). |
| PT011 | Tàu lặn sâu Trieste (rãnh Mariana 1960) | Tàu / đồ vật | [JSON](../engine/assets/PT011.json) | [PASS kỹ thuật](../previews/PT011.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/PT011.jpg) · [Sau](../previews/PT011.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Dải tối nổi trên thân sơn sáng. Bóng dưới thân và buồng cầu chuyển mềm, lan can mảnh đọc rõ nhất ở góc ngang. Giới hạn ở hình dáng ngoài theo ảnh, không khẳng định cấu hình chi tiết chuyến lặn. Cấu tạo, chức năng và chuyển động thiết bị N/A vì chỉ minh họa ngoại thất. Chuyển động chấm theo máy đi vòng và dao động cả khối. 3.884 s. [Nguồn](assets/PT011.md). |
| PT012 | Robot lặn ROV | Tàu / đồ vật | [JSON](../engine/assets/PT012.json) | [PASS kỹ thuật](../previews/PT012.json) | [Biên bản ảnh](../previews/PT012.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Khung rỗng có thanh chéo, ống bảo vệ, cặp đèn và camera tách ra rõ; không còn giống hộp có bốn chân. Chưa có đối chiếu mẫu cụ thể; bề mặt thiếu vết sơn, chốt và tỉ lệ module chưa đủ công nghiệp. [Nguồn](assets/PT012.md). |
| PT013 | Tàu lặn có người lái hiện đại | Tàu / đồ vật | [JSON](../engine/assets/PT013.json) | [PASS kỹ thuật](../previews/PT013.json) | [Biên bản ảnh](../previews/PT013.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Thân và vòm trước tách rõ, có vòng ghép, đèn ngoài và ray đáy. Vòm kính còn đục, thừa cảm giác thân trơn như đồ chơi; gờ ghép, tỉ lệ kính và thân chưa đối chiếu một thiết kế nguyên mẫu. [Nguồn](assets/PT013.md). |
| PT014 | Tàu nghiên cứu hải dương | Tàu / đồ vật | [JSON](../engine/assets/PT014.json) | [PASS kỹ thuật](../previews/PT014.json) | [Biên bản ảnh](../previews/PT014.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Đã rõ boong sau có khung A, cabin nhiều dải kính, các ô xếp đồ và lan can. Dáng còn giản lược ở cabin, bề mặt tàu sạch đồng nhất và chưa có đối chiếu với bản vẽ một tàu nghiên cứu cụ thể. [Nguồn](assets/PT014.md). |
| PT015 | Thợ lặn bình khí | Tàu / đồ vật | [JSON](../engine/assets/PT015.json) | [PASS kỹ thuật](../previews/PT015.json) | [Biên bản ảnh](../previews/PT015.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Hai kính, ống và đai bình, đường ghép bộ đồ và chân vịt đọc rõ hơn; mặt không cần có nét người. Hình thể vẫn khớp tròn, chân vịt ngắn, chưa có tư thế bơi hay duyệt cận chuyển động. Model trưng bày, không hướng dẫn lặn. [Nguồn](assets/PT015.md). |
| PT016 | Bộ đồ lặn sâu cứng (ADS) | Tàu / đồ vật | [JSON](../engine/assets/PT016.json) | [PASS kỹ thuật](../previews/PT016.json) | [Biên bản ảnh](../previews/PT016.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Nhìn rõ nắp cầu và vòng gờ kính, thân cứng, vòng mặt ngoài ở tay/chân và bốt nặng. Dáng còn như robot đồ chơi, vật liệu giáp trơn, khớp và mặt sau chưa khớp hiện vật cụ thể. Không có thông số áp lực hay cấu tạo vận hành. [Nguồn](assets/PT016.md). |
| PT017 | Máy sonar, phao thủy âm | Tàu / đồ vật | [JSON](../engine/assets/PT017.json) | [PASS kỹ thuật](../previews/PT017.json) | [Biên bản ảnh](../previews/PT017.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 6; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Đã thu về hai dáng nổi khác nhau, vòng nhận diện, đèn mô phỏng và đạo cụ tượng trưng bên dưới. Thiếu tỉ lệ hiện trường và lắp ráp theo hiện vật khoa học; dáng cáp treo còn cứng. Đây là props nghiên cứu thụ động ngoài hình, không có cơ chế sonar, thông số hay mục đích dò mục tiêu. [Nguồn](assets/PT017.md). |
| PT018 | Thuyền buồm thế kỷ 17–19 | Tàu / đồ vật | [JSON](../engine/assets/PT018.json) | [PASS kỹ thuật](../previews/PT018.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/PT018.jpg) · [Sau](../previews/PT018.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Hai cột, sáu buồm vuông và buồm mũi tam giác. Đường may có sắc độ, bóng vải trên boong và nẹp đồng đọc được từ mũi sang mạn. Sóng vải nhẹ và thân lắc đều, không cắt mũi hay đỉnh cột. Dây nhỏ khó đọc từ xa. Chỉ duyệt ngoại hình minh họa. Giải phẫu và thiên nhiên N/A vì chỉ xét thân thuyền và buồm trên nền kiểm tra. 4.924 s. [Nguồn](assets/PT018.md). |
| PT019 | Tàu galleon (Port Royal) | Tàu / đồ vật | [JSON](../engine/assets/PT019.json) | [PASS kỹ thuật](../previews/PT019.json) | [Biên bản ảnh](../previews/PT019.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Thân chuyển liên tục, đọc rõ đuôi cao, dây néo và cụm buồm vuông/xiên; dải trang trí mạn và boong rõ hơn. Vải và sơn gỗ còn độ chuyển thô, không căn cứ cho một danh tính tàu ở Port Royal. Không dựng thiết bị vũ khí. [Nguồn](assets/PT019.md). |
| PT020 | Thuyền cổ Hy Lạp / La Mã | Tàu / đồ vật | [JSON](../engine/assets/PT020.json) | [PASS kỹ thuật](../previews/PT020.json) | [Biên bản ảnh](../previews/PT020.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Thêm băng ghế, đai màu, lỗ/đỡ mái chèo và mũi cong trang trí; bỏ phần mũi chìa có thể gợi vũ khí. Hai mạn mỗi mạn một tầng chèo tĩnh; không mô tả trireme. Hàng chèo quá đều, thân chưa thoát kiểu low-poly đơn giản. [Nguồn](assets/PT020.md). |
| PT021 | Thuyền đánh cá Nhật xưa (Umibozu) | Tàu / đồ vật | [JSON](../engine/assets/PT021.json) | [PASS kỹ thuật](../previews/PT021.json) | [Biên bản ảnh](../previews/PT021.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 7; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Đã có gân thân uốn, ghế ngang, giỏ, vải và mái chèo rõ hơn; thân gỗ thấp phỏng dựng. Chưa xác nhận một mẫu tàu lịch sử hay bản truyện phù hợp; màu áo buồm và dây quá đều. Nhãn bối cảnh truyền thuyết giữ nguyên. [Nguồn](assets/PT021.md). |
| PT022 | Cơ cấu Antikythera | Tàu / đồ vật | [JSON](../engine/assets/PT022.json) | [PASS kỹ thuật](../previews/PT022.json) | [Biên bản ảnh](../previews/PT022.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 8; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Hộp gỗ đã thu về tỉ lệ nguồn giả thuyết; mặt trước có vòng đồng hồ và kim trang trí, mặt sau có hai vòng xoắn. Mặt cạnh quá trơn, không chép ký hiệu Hy Lạp hay cơ cấu có thể vận hành; vẫn là hình khái niệm, không thể coi là bản tái dựng khảo cổ chính xác. [Nguồn](assets/PT022.md). |
| PT023 | Vò gốm amphora | Tàu / đồ vật | [JSON](../engine/assets/PT023.json) | [PASS kỹ thuật](../previews/PT023.json) | [Biên bản ảnh](../previews/PT023.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 6; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Đã rõ hai quai, miệng có gờ và đáy nhọn ở ba góc. Bề mặt có chuyển sắc và vòng trang trí nhưng độ nhám còn phẳng, hai quai đối xứng quá đều; vai và cổ chưa khớp một hiện vật cụ thể. [Nguồn](assets/PT023.md). |
| PT024 | Tượng, cột đá thành phố chìm | Tàu / đồ vật | [JSON](../engine/assets/PT024.json) | [PASS kỹ thuật](../previews/PT024.json) | [Biên bản ảnh](../previews/PT024.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 6; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Ảnh cho thấy rãnh và khe nối cột, vết mất góc, tượng nhỏ và đá vụn dễ đọc hơn. Tượng vẫn cách điệu, chất liệu đá đều quá và vài chân cột/trụ nom tách khỏi mặt nền. [Nguồn](assets/PT024.md). |
| PT025 | Mỏ neo, la bàn, chuông tàu | Tàu / đồ vật | [JSON](../engine/assets/PT025.json) | [PASS kỹ thuật](../previews/PT025.json) | [Biên bản ảnh](../previews/PT025.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 6; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Neo hai ngạnh, mặt la bàn và miệng chuông nhận ra được, không cắt cạnh ở ba góc. Mặt la bàn phía dưới và chiều dày vỏ còn đơn giản; kim loại/chuông thiếu lớp patina tương ứng và có bóng rời trong ảnh mẫu. [Nguồn](assets/PT025.md). |
| PT026 | Tàu chiến hiện đại (nền, USS Johnston) | Tàu / đồ vật | [JSON](../engine/assets/PT026.json) | [PASS kỹ thuật](../previews/PT026.json) | [Biên bản ảnh](../previews/PT026.json) | Hình thể đạo cụ 7; Tỉ lệ đúng nguồn 6; Màu/chất liệu 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Thân dài, tầng cầu và sàn đuôi nhận ra được ở góc ngang; mặt sườn còn trơn, rìa trên thân mờ và hình thù cabin bị nén ở ảnh nhỏ. Mô hình chỉ là phông ngoại thất, không có vũ khí. [Nguồn](assets/PT026.md). |
| BC001 | reef_shallows – rạn san hô cạn | Bối cảnh | [JSON](../engine/assets/BC001.json) | [PASS kỹ thuật](../previews/BC001.json) | [Biên bản ảnh](../previews/BC001.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Bản nháp rời rạc, nhánh và đá tròn đều. Bản sửa có ba kiểu cụm san hô, khoang cát và nền loang. Ranh cụm, đầu nhánh và mặt cát vẫn giản lược; hai góc từ cao gần trùng bố cục. Chưa đối chiếu một rạn hoặc độ phủ thực đo. [Nguồn](assets/BC001.md). |
| BC002 | kelp_forest – rừng tảo bẹ | Bối cảnh | [JSON](../engine/assets/BC002.json) | [PASS kỹ thuật](../previews/BC002.json) | [Biên bản ảnh](../previews/BC002.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Đã thay phiến lá dạng viên bằng dải cuộn có gốc bám và phao khí; cây có nhịp dao động xác định khi test. Một vài phiến còn tối và lặp, tán còn thưa, vùng sáng và bóng lá chưa đủ tầng. Chưa có đối chiếu loài / chiều cao tại địa điểm cụ thể. [Nguồn](assets/BC002.md). |
| BC003 | open_ocean – biển khơi | Bối cảnh | [JSON](../engine/assets/BC003.json) | [PASS kỹ thuật](../previews/BC003.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/BC003.jpg) · [Sau](../previews/BC003.jpg) | Thiên nhiên 8, Màu/chất liệu 8, Máy quay 8, Ánh sáng 9, Chuyển động 7 | Đạt | Lia từ mặt nước xuống vùng xanh đậm, tia không còn đáy tròn, hạt trôi ở ba lớp. Còn cách điệu gợn sóng và tán xạ. Tỉ lệ vật chuẩn, bóng tiếp xúc, kiến trúc và nền đáy N/A vì cảnh nước trống, không có vật chắn. 1.762 s. [Nguồn](assets/BC003.md). |
| BC004 | twilight_zone – tầng chạng vạng | Bối cảnh | [JSON](../engine/assets/BC004.json) | [PASS kỹ thuật](../previews/BC004.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/BC004.jpg) · [Sau](../previews/BC004.jpg) | Tỉ lệ 8, Màu/chất liệu 8, Kiến trúc 8, Thiên nhiên 8, Máy quay 8, Chuyển động 7, Ánh sáng 9 | Đạt | Ba hướng phân tầng rõ, không tia trực tiếp. Hai lớp hạt tách khỏi nền khi hạ góc máy, không lóe ở sát ống kính. Chỉ kiểm cột nước mở. Giải phẫu và bóng vật rắn N/A vì chỉ có nước và hạt tán xạ. 1.499 s. [Nguồn](assets/BC004.md). |
| BC005 | abyss_plain – đồng bằng vực thẳm | Bối cảnh | [JSON](../engine/assets/BC005.json) | [PASS kỹ thuật](../previews/BC005.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/BC005.jpg) · [Sau](../previews/BC005.jpg) | Tỉ lệ 8, Màu/chất liệu 8, Kiến trúc 8, Thiên nhiên 8, Máy quay 8, Chuyển động 7, Ánh sáng 9, Bóng 9 | Đạt | Vệt đèn loang mềm, đọc được hạt cả ở rìa vùng chiếu. Bóng ngắn dưới sỏi, máy lướt không xuyên đáy. Xa đèn ít chi tiết, không dùng làm cảnh gặp cá ở 580 m. Giải phẫu N/A vì đây là nền trầm tích. 3.552 s. [Nguồn](assets/BC005.md). |
| BC006 | hydrothermal_vents – miệng phun thủy nhiệt | Bối cảnh | [JSON](../engine/assets/BC006.json) | [PASS kỹ thuật](../previews/BC006.json) | [Biên bản ảnh](../previews/BC006.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Ống đùn dạng trụ có nắp ở bản nháp đã đổi thành vách khoáng bất quy tắc và miệng rỗng, dòng hạt rõ hướng. Dòng hạt còn rời từng đốm, miệng có viền gần đều và ánh đáy quá rộng cho cảnh sâu. Không tuyên bố tái tạo hóa học hay tốc độ plume. [Nguồn](assets/BC006.md). |
| BC007 | shipwreck_site – xác tàu đắm | Bối cảnh | [JSON](../engine/assets/BC007.json) | [PASS kỹ thuật](../previews/BC007.json) | [Biên bản ảnh](../previews/BC007.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 7; Thiên nhiên 6 | Chưa đạt | Đã thay sàn dạng bè bằng sống dọc, sườn gãy, mạn thuôn hai đầu và các hàng ván thiếu đoạn. Bố cục cao còn sát mép, mặt cắt ván quá đều và vật liệu thiếu dấu phong hóa. Đây là xác tàu vô danh; không dùng để số hóa cấu trúc lịch sử. [Nguồn](assets/BC007.md). |
| BC008 | Thành phố chìm Thonis-Heracleion | Bối cảnh | [JSON](../engine/assets/BC008.json) | [PASS kỹ thuật](../previews/BC008.json) | [Biên bản ảnh](../previews/BC008.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Kiến trúc 7; Thiên nhiên 6 | Chưa đạt | Nền đứt quãng, cao độ và tỉ lệ các đoạn cột đã phân biệt; phù sa có sắc độ và hai tượng nay đọc được ở góc chính. Phiến lát còn thẳng và khá sạch, tượng thiếu chi tiết điêu khắc, nước và bóng còn phẳng. Không sao chép tượng hiện vật hoặc sơ đồ khai quật. [Nguồn](assets/BC008.md). |
| BC009 | Thành phố chìm Pavlopetri | Bối cảnh | [JSON](../engine/assets/BC009.json) | [PASS kỹ thuật](../previews/BC009.json) | [Biên bản ảnh](../previews/BC009.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Kiến trúc 7; Thiên nhiên 6 | Chưa đạt | Dấu chân phòng, lối mở và đường đá đọc rõ từ trên cao; cạnh đá bất quy tắc hơn trước. Một số đá vẫn tròn như sỏi và chưa có chuyển tiếp thuyết phục từ chân tường sang lớp trầm tích. Không phải bản đồ quét Pavlopetri. [Nguồn](assets/BC009.md). |
| BC010 | Thành phố chìm Baiae | Bối cảnh | [JSON](../engine/assets/BC010.json) | [PASS kỹ thuật](../previews/BC010.json) | [Biên bản ảnh](../previews/BC010.json) | Hình thể địa hình 8; Tỉ lệ đúng nguồn 6; Chất liệu và màu 7; Ánh sáng và bóng đổ 7; Kiến trúc 8; Thiên nhiên 6 | Chưa đạt | Bố cục vòm, cột, sàn mosaic rõ ở cả ba góc; màu tessera và mạch gãy làm mặt sàn thuyết phục hơn. Vòm vẫn đều, nền khá sạch và các cột chưa hòa vào vùng nước đục. Hoa văn tự dựng, không nhận là hoa văn hay hiện trường đo đạc ở Baiae. [Nguồn](assets/BC010.md). |
| BC011 | Thành phố chìm Port Royal | Bối cảnh | [JSON](../engine/assets/BC011.json) | [PASS kỹ thuật](../previews/BC011.json) | [Biên bản ảnh](../previews/BC011.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Kiến trúc 7; Thiên nhiên 6 | Chưa đạt | Mạch gạch đứt, dầm/ván và mảnh gốm phân biệt được; góc cao giải thích cấu trúc tốt hơn bản nháp. Gạch còn đều, một số vật rời không có bề mặt hư hại phù hợp và nước thiếu chiều sáng. Không phải mô hình đo hiện trường Port Royal. [Nguồn](assets/BC011.md). |
| BC012 | Thành phố chìm Dwarka | Bối cảnh | [JSON](../engine/assets/BC012.json) | [PASS kỹ thuật](../previews/BC012.json) | [Biên bản ảnh](../previews/BC012.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Kiến trúc 7; Thiên nhiên 6 | Chưa đạt | Ba neo đá tam giác nhận ra bằng ba lỗ xuyên; bề mặt và dãy đá bến không còn như hai thanh liền. Neo vẫn phẳng/sắc hơn đá mòn và chưa có chữ ký cấu trúc rõ trong góc rộng. Không kết luận bến và neo ở vị trí lịch sử, không khẳng định Dwarka thần thoại. [Nguồn](assets/BC012.md). |
| BC013 | Thành phố chìm Atlit Yam | Bối cảnh | [JSON](../engine/assets/BC013.json) | [PASS kỹ thuật](../previews/BC013.json) | [Biên bản ảnh](../previews/BC013.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Kiến trúc 7; Thiên nhiên 6 | Chưa đạt | Các phiến đá bảy khối có độ nghiêng và chiều cao khác nhau, miệng giếng và chân tường tách đọc rõ. Bề mặt đá vẫn như khối mới đục, bóng giống sàn khô; không dùng làm mặt bằng thực đo hay suy diễn công năng. [Nguồn](assets/BC013.md). |
| BC014 | Thành phố chìm Kekova | Bối cảnh | [JSON](../engine/assets/BC014.json) | [PASS kỹ thuật](../previews/BC014.json) | [Biên bản ảnh](../previews/BC014.json) | Hình thể địa hình 6; Tỉ lệ đúng nguồn 5; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Kiến trúc 6; Thiên nhiên 6 | Chưa đạt | Đã bỏ cầu thang đứng độc lập, thêm bậc cắt vào một sườn liền. Góc cận thấy bậc rõ, nhưng phần dốc che quá nhiều kiến trúc, chưa có đường bờ và mặt vách đủ thuyết phục. Không làm sơ đồ dẫn lặn. [Nguồn](assets/BC014.md). |
| BC015 | Thành phố chìm Yonaguni | Bối cảnh | [JSON](../engine/assets/BC015.json) | [PASS kỹ thuật](../previews/BC015.json) | [Biên bản ảnh](../previews/BC015.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 5; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 6 | Chưa đạt | Thay bậc chữ nhật đều bằng các lớp đá lệch, mặt cắt và đá vỡ có nhiều hướng hơn. Các mép vẫn dày và cách đều đến mức giống vật đúc; chưa có chi tiết địa tầng thực đo. Architecture WAIVED: không xem là kiến trúc do chưa xác định nguồn gốc. [Nguồn](assets/BC015.md). |
| BC016 | Thành phố chìm Doggerland | Bối cảnh | [JSON](../engine/assets/BC016.json) | [PASS kỹ thuật](../previews/BC016.json) | [Biên bản ảnh](../previews/BC016.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 5; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Thấy lòng trũng theo ba góc, hai bờ có phù sa và dấu thực vật gợi ý. Góc cao trông giống vệt phẳng vì màu thay đổi nhanh; chưa có mặt cắt cổ địa lý. Architecture WAIVED: không có di tích/nhà cửa. [Nguồn](assets/BC016.md). |
| BC017 | Thành phố chìm Atlantis | Bối cảnh | [JSON](../engine/assets/BC017.json) | [PASS kỹ thuật](../previews/BC017.json) | [Biên bản ảnh](../previews/BC017.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Kiến trúc 7; Thiên nhiên 6 | Chưa đạt | Các vòng đất/nước và cầu nối đọc được, vòng cột có phân biệt độ cao. Hàng đá lặp đều và kiến trúc trông như mô hình trưng bày, thiếu vật liệu/ánh sáng nhập nước. Tỉ lệ chỉ chấm theo logic tạo hình vì đây là truyền thuyết, không có địa điểm kiểm chứng. [Nguồn](assets/BC017.md). |
| BC018 | Rãnh Mariana – đáy Challenger Deep | Bối cảnh | [JSON](../engine/assets/BC018.json) | [PASS kỹ thuật](../previews/BC018.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/BC018.jpg) · [Sau](../previews/BC018.jpg) | Hình thể địa hình 8, Thiên nhiên 8, Tỉ lệ tương đối 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Đèn rọi xiên giữ được vân nền và bóng tiếp xúc dưới cụm đá lệch trái. Ba góc đọc được chuyển từ lòng bồn ít gồ sang dốc ngoài rìa. Hạt trôi khó thấy ở vùng xa. Chỉ dùng cho cảnh cục bộ, không suy tọa độ, độ sâu hay độ dốc thật từ CGI. Kiến trúc N/A vì không có công trình. 5.947 s. [Nguồn](assets/BC018.md). |
| BC019 | Biển băng Nam Cực / Bắc Cực (Endurance, Erebus) | Bối cảnh | [JSON](../engine/assets/BC019.json) | [PASS kỹ thuật](../previews/BC019.json) | [Biên bản ảnh](../previews/BC019.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Đã thay các khối tròn rời bằng mảng băng dẹt mép gãy, có khe nước, hạt mặt băng và vết nứt. Các cạnh vẫn quá sắc và đồng bẹt, có đoạn bọt như dây vẽ; cần phân biệt Bắc Cực/Nam Cực theo cảnh và mùa trước khi dùng. Không phải mật độ, kích thước hay tọa độ lịch sử. [Nguồn](assets/BC019.md). |
| BC020 | Mặt biển bão, sóng độc | Bối cảnh | [JSON](../engine/assets/BC020.json) | [PASS kỹ thuật](../previews/BC020.json) | [Biên bản ảnh](../previews/BC020.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Có đỉnh sóng cá biệt nổi bật, phổ gợn mặt nhỏ và bụi bọt bám gần lưng thay cho vạch trắng. Đỉnh vẫn trơn và không cuộn/vỡ tự nhiên, bóng và bọt chưa giải thích được quy mô. Hàm sóng chỉ minh họa, không dùng dự báo. [Nguồn](assets/BC020.md). |
| BC021 | Tam giác Bermuda – biển bão | Bối cảnh | [JSON](../engine/assets/BC021.json) | [PASS kỹ thuật](../previews/BC021.json) | [Biên bản ảnh](../previews/BC021.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Phân lớp gợn biển và dải mưa xa rõ hơn bản nháp, không vẽ một vệt sét cố định. Mây vẫn như khối đĩa tối, màn mưa/bọt quá nhạt ở góc rộng; chưa giống cảnh bão quay thật. Không gán tính siêu nhiên hoặc sự kiện thực cho Bermuda. [Nguồn](assets/BC021.md). |
| BC022 | Biển tảo Sargasso | Bối cảnh | [JSON](../engine/assets/BC022.json) | [PASS kỹ thuật](../previews/BC022.json) | [Biên bản ảnh](../previews/BC022.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 7; Ánh sáng và bóng đổ 7; Thiên nhiên 7 | Chưa đạt | Lá vàng nâu, trục nhánh và túi khí nhỏ thay các cụm chấm; các bè bám mặt sóng ở góc thấp. Cụm lá vẫn có nhịp lặp; thiếu khác biệt theo loài và chuyển tiếp phản quang tự nhiên. Không phải mật độ/range hải lưu thực đo. Giảm hình học từ 125.730 ở v2 xuống 78.626 tam giác. [Nguồn](assets/BC022.md). |
| BC023 | Hố xanh | Bối cảnh | [JSON](../engine/assets/BC023.json) | [PASS kỹ thuật](../previews/BC023.json) | [Biên bản ảnh](../previews/BC023.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Thành hố nay liền và có rìa không tròn đều, không còn các vành sỏi giống hạt. Góc cận thiếu chất đá karst/lớp phủ; các nếp trong hố còn trông mềm và ánh sáng quá phẳng để đọc chiều sâu. Không gán hố/độ sâu cụ thể. [Nguồn](assets/BC023.md). |
| BC024 | Hồ nước mặn đáy biển | Bối cảnh | [JSON](../engine/assets/BC024.json) | [PASS kỹ thuật](../previews/BC024.json) | [Biên bản ảnh](../previews/BC024.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Mặt brine phân biệt với nền và viền khoáng không thành tường. Đường viền mảnh hơn nhưng vẫn sắc nhân tạo; mặt quá đồng đều, chưa diễn tả đủ chuyển tiếp quang học tại halocline. Không gán nồng độ, độ độc, màu thực địa. [Nguồn](assets/BC024.md). |
| BC025 | Núi ngầm | Bối cảnh | [JSON](../engine/assets/BC025.json) | [PASS kỹ thuật](../previews/BC025.json) | [Biên bản ảnh](../previews/BC025.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Núi ngầm có sườn liên tục và nếp lồi lõm thay đống đá rời; cận sườn còn trơn/tối và cây/đá thay đổi chưa đủ theo độ sâu. Không coi là dữ liệu sonar hay hình núi xác định. [Nguồn](assets/BC025.md). |
| BC026 | Biển phát sáng ban đêm | Bối cảnh | [JSON](../engine/assets/BC026.json) | [PASS kỹ thuật](../previews/BC026.json) | [Biên bản ảnh](../previews/BC026.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 7; Ánh sáng và bóng đổ 7; Thiên nhiên 7 | Chưa đạt | Đốm ánh sáng tập trung gần dải gợn, bớt vệt sáng đặc và nền nước xanh đều của v2. Vẫn hơi thẳng/lặp ở hai góc thấp, chưa có vùng bọt/làn sáng tan tự nhiên. Màu và cường độ minh họa. [Nguồn](assets/BC026.md). |
| BC027 | Tuyết biển tầng sâu | Bối cảnh | [JSON](../engine/assets/BC027.json) | [PASS kỹ thuật](../previews/BC027.json) | [Biên bản ảnh](../previews/BC027.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Có nhiều lớp độ sâu và vài cụm hạt hữu cơ không đồng kích cỡ. Ảnh tĩnh vẫn dễ bị đọc thành bụi hoặc sao vì thiếu tham chiếu chiều sâu và lớp sáng theo đèn xe lặn; không lấy kích cỡ/mật độ làm số liệu. [Nguồn](assets/BC027.md). |
| BC028 | Thác nước dưới biển (eo Đan Mạch) | Bối cảnh | [JSON](../engine/assets/BC028.json) | [PASS kỹ thuật](../previews/BC028.json) | [Biên bản ảnh](../previews/BC028.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 6; Chất liệu và màu 6; Ánh sáng và bóng đổ 6; Thiên nhiên 7 | Chưa đạt | Hạt truy dấu đi theo nền dốc có rãnh thay các ống sáng đều. Mặt bằng từ trên cao vẫn ít tương phản, hạt chưa đủ đưa mắt đọc được dòng và sự trộn lẫn. Đây là đồ họa minh họa dòng tỉ trọng, không phải thác trông thấy. [Nguồn](assets/BC028.md). |
| BC029 | Biển kỷ Phấn Trắng / kỷ Jura (loài tiền sử) | Bối cảnh | [JSON](../engine/assets/BC029.json) | [PASS kỹ thuật](../previews/BC029.json) | [Biên bản ảnh](../previews/BC029.json) | Hình thể địa hình 7; Tỉ lệ đúng nguồn 5; Chất liệu và màu 6; Ánh sáng và bóng đổ 7; Thiên nhiên 6 | Chưa đạt | Xoáy vỏ đặt gần đáy, không còn bay như ở v2; bố cục vẫn trống và hình vỏ tròn kiểu lò xo, thiếu buồng/hoa văn nhận diện và bối cảnh cổ sinh riêng. Không gắn loài hoặc trộn Jura–Phấn Trắng tại một điểm. [Nguồn](assets/BC029.md). |
| BC030 | Biển Neogen (Megalodon, Livyatan) | Bối cảnh | [JSON](../engine/assets/BC030.json) | [PASS kỹ thuật](../previews/BC030.json) | [Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/BC030.jpg) · [Sau](../previews/BC030.jpg) | Hình thể địa hình 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9, Thiên nhiên 8 | Đạt | Rãnh cát gợn, vỉa phân lớp, sỏi và vỏ tách nhau. Bóng đổ mềm, mép vỉa sáng và khe đá còn chi tiết. Máy tiến dọc rãnh, thấy đường đáy suốt đoạn, lá lắc nhẹ. Vài cạnh còn đa giác. Không suy ra kích thước thực hoặc sự đồng hiện các loài từ cảnh này. Kiến trúc và giải phẫu N/A vì đây là địa hình không có công trình hay động vật. 6.747 s. [Nguồn](assets/BC030.md). |
| BC031 | Mặt biển thuyền buồm xưa (truyền thuyết) | Bối cảnh | [JSON](../engine/assets/BC031.json) | [PASS kỹ thuật](../previews/BC031.json) | [Trước](qa/before/BC031.jpg) · [Sau](../previews/BC031.jpg) | Hình thể địa hình 8, Tỉ lệ cảnh 8, Chất liệu/màu 8, Thiên nhiên 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9 | Đạt | Mây và ba lớp bờ tách nhau, có khoảng mở ở giữa. Nước tối dưới sống sóng còn sắc xanh, vệt nắng trên đỉnh không lấn bọt. Máy xuống thấp vẫn thấy chân trời. Phản chiếu bờ xấp xỉ theo hướng, chưa gồm phản xạ tàu hoặc bóng nhân vật. Kiến trúc, giải phẫu và tỉ lệ địa lý N/A vì đây là cảnh truyền thuyết hư cấu, không có công trình hay sinh vật. 5.363 s. [Nguồn](assets/BC031.md). |
| NG001 | Thợ lặn | Người | [JSON](../engine/assets/NG001.json) | [PASS kỹ thuật](../previews/NG001.json) | [Biên bản ảnh](../previews/NG001.json) | Hình thể/trang phục 7; Ánh sáng/bóng đổ 6; Đạo cụ 7 | Chưa đạt | Đường thân và chân vịt khi bơi đã hợp lý hơn; vai, bình khí và đai vẫn là proxy, ánh sáng studio không phải ánh sáng dưới biển. [Nguồn](assets/NG001.md). |
| NG002 | Nhà khoa học hải dương | Người | [JSON](../engine/assets/NG002.json) | [PASS kỹ thuật](../previews/NG002.json) | [Biên bản ảnh](../previews/NG002.json) | Hình thể/trang phục 7; Ánh sáng/bóng đổ 7; Đạo cụ 6 | Chưa đạt | Ống tay liền và bảng ghi rõ hơn; hai tay chưa giữ sát dụng cụ trong tư thế làm việc; chất áo và thớ vải còn đơn giản. [Nguồn](assets/NG002.md). |
| NG003 | Thủy thủ thời thuyền buồm | Người | [JSON](../engine/assets/NG003.json) | [PASS kỹ thuật](../previews/NG003.json) | [Trước](qa/before/NG003.jpg) · [Sau](../previews/NG003.jpg) | Hình thể 8, Tỉ lệ 8, Màu/chất liệu 8, Máy quay 8, Chuyển động 7, Ánh sáng/bóng 9, Trang phục 8, Đạo cụ 8 | Đạt | Sọc quần, khăn cổ, cổ tay áo và các vòng dây tách rõ. Viền mũ, tay áo và quần có vùng tối chuyển mềm, đọc được bàn tay trên dây khi xoay máy. Chỉ dùng trung/toàn cảnh minh họa, chưa mô phỏng co ngón hoặc lực căng dây. Khuôn mặt N/A vì nhân vật ẩn danh. Diễn thoại và khẩu hình N/A vì chỉ kéo dây. 3.977 s. [Nguồn](assets/NG003.md). |
| NG004 | Thuyền trưởng xưa | Người | [JSON](../engine/assets/NG004.json) | [PASS kỹ thuật](../previews/NG004.json) | [Biên bản ảnh](../previews/NG004.json) | Hình thể/trang phục 7; Ánh sáng/bóng đổ 7; Đạo cụ 7 | Chưa đạt | Áo đuôi dài, ve áo và hàng nút rõ hơn; ống nhòm chưa khóa ở đúng vị trí mắt và mũ còn thô. [Nguồn](assets/NG004.md). |
| NG005 | Ngư dân Nhật thời xưa | Người | [JSON](../engine/assets/NG005.json) | [PASS kỹ thuật](../previews/NG005.json) | [Biên bản ảnh](../previews/NG005.json) | Hình thể/trang phục 7; Ánh sáng/bóng đổ 7; Đạo cụ 6 | Chưa đạt | Dáng mũ và giỏ đọc được; mặt giỏ và áo thiếu chi tiết chất liệu, phục trang chưa đối chiếu sát theo địa phương. [Nguồn](assets/NG005.md). |
| NG006 | Phi hành đoàn tàu lặn | Người | [JSON](../engine/assets/NG006.json) | [PASS kỹ thuật](../previews/NG006.json) | [Biên bản ảnh](../previews/NG006.json) | Hình thể/trang phục 7; Ánh sáng/bóng đổ 7; Đạo cụ 6 | Chưa đạt | Đã liền mạch áo liền thân ở eo; thiết bị cầm tay vẫn sơ giản, chưa kiểm tư thế trong khoang thật. [Nguồn](assets/NG006.md). |
| NG007 | Nhà khảo cổ dưới nước | Người | [JSON](../engine/assets/NG007.json) | [PASS kỹ thuật](../previews/NG007.json) | [Biên bản ảnh](../previews/NG007.json) | Hình thể/trang phục 7; Ánh sáng/bóng đổ 6; Đạo cụ 7 | Chưa đạt | Cánh tay liền và chân vịt hướng theo chân khi bơi; khung nhìn nhỏ làm mờ chi tiết dụng cụ, bóng vẫn là bóng đèn test. [Nguồn](assets/NG007.md). |
| NG008 | Thủy thủ tàu chiến thế kỷ 20 | Người | [JSON](../engine/assets/NG008.json) | [PASS kỹ thuật](../previews/NG008.json) | [Biên bản ảnh](../previews/NG008.json) | Hình thể/trang phục 7; Ánh sáng/bóng đổ 7 | Chưa đạt | Cổ áo, mũ và ống tay rõ; cầu vai còn thô, dáng nhìn xa chưa khóa điểm tựa tay. [Nguồn](assets/NG008.md). |
| NG009 | Người dân thành cổ (thành phố chìm) | Người | [JSON](../engine/assets/NG009.json) | [PASS kỹ thuật](../previews/NG009.json) | [Biên bản ảnh](../previews/NG009.json) | Hình thể/trang phục 6; Ánh sáng/bóng đổ 7; Đạo cụ 6 | Chưa đạt | Áo choàng liền thay mảnh xếp cứng; dải đeo còn thấy đốt, mép áo và bình cầm vẫn thô. [Nguồn](assets/NG009.md). |
| NG010 | Người cá (truyền thuyết) | Người | [JSON](../engine/assets/NG010.json) | [PASS kỹ thuật](../previews/NG010.json) | [Biên bản ảnh](../previews/NG010.json) | Hình thể/trang phục 7; Ánh sáng/bóng đổ 6 | Chưa đạt | Đuôi uốn liền thay khớp tròn rời, vây có gân; nối eo và vây còn kiểu mô hình, chất liệu/bóng không đủ cho cận cảnh. [Nguồn](assets/NG010.md). |
| DH001 | Bản đồ vị trí (địa danh, vùng biển) | Đồ họa | [JSON](../engine/assets/DH001.json) | [PASS kỹ thuật](../previews/DH001.json) | [Biên bản ảnh](../previews/DH001.json) | Tỉ lệ/dữ kiện 8; Bố cục 8; Tương phản 9; Dễ đọc 8 | Đạt | Hai bố cục đã mở. Lưới/điểm, vị trí tương đối Guam–rãnh và hướng Bắc rõ; chỉ đạt cho sơ đồ định hướng lược hóa, không dùng hàng hải. [Nguồn](assets/DH001.md). |
| DH002 | Thước đo độ sâu bên cạnh khung hình | Đồ họa | [JSON](../engine/assets/DH002.json) | [PASS kỹ thuật](../previews/DH002.json) | [JPG](../previews/DH002.jpg) | Tỉ lệ 9; Màu/chất liệu 8; Độ tương phản 9; Dễ đọc 8 | Đạt | Hai vòng. Thước tuyến tính 0–1.000 m, nhấn mốc quan sát khoảng 580 m; đã mở cả 16:9, 9:16. Đạt cho SVG tĩnh; chuyển động/đổ bóng không áp dụng. 0.594 s. [Nguồn](assets/DH002.md). |
| DH003 | So sánh kích thước với người / xe buýt / tàu | Đồ họa | [JSON](../engine/assets/DH003.json) | [PASS kỹ thuật](../previews/DH003.json) | [JPG](../previews/DH003.jpg) | Tỉ lệ/bố cục 9; Màu/chất liệu 8; Tương phản 9; Dễ đọc 8 | Đạt | Đã mở cả hai tỷ lệ; thanh tỷ lệ tuyến tính, trục 0–20 m, ghi đúng đây là độ dài minh họa/giả thuyết. Chỉ đạt với đồ họa tĩnh. [Nguồn](assets/DH003.md). |
| DH004 | Dòng thời gian địa chất | Đồ họa | [JSON](../engine/assets/DH004.json) | [PASS kỹ thuật](../previews/DH004.json) | [Biên bản ảnh](../previews/DH004.json) | Tỉ lệ/dữ kiện 9; Bố cục 8; Tương phản 9; Dễ đọc 8 | Đạt | Sửa mốc 23,03 Ma theo ICS 2026/06, phân đoạn Miocen/Pliocen bằng thước tuyến tính, hai khung đọc đủ mốc. [Nguồn](assets/DH004.md). |
| DH005 | Sơ đồ giải phẫu (vd cơ quan phát sáng cá cần câu) | Đồ họa | [JSON](../engine/assets/DH005.json) | [PASS kỹ thuật](../previews/DH005.json) | [JPG](../previews/DH005.jpg) | Hình thể 8; Tỉ lệ 8; Màu/chất liệu 8; Độ tương phản 9; Dễ đọc 9 | Đạt | Sơ đồ tĩnh không theo tỉ lệ đo mẫu; chấm tương quan cấu trúc. Hai khung rõ ba nhãn số, không giao nhau. Không chấm chuyển động. 1.022 s. [Nguồn](assets/DH005.md). |
| DH006 | Nhãn trên màn: CGI tái dựng / Truyền thuyết / Giả thuyết / Dữ kiện (cổng Q03) | Đồ họa | [JSON](../engine/assets/DH006.json) | [PASS kỹ thuật](../previews/DH006.json) | [JPG](../previews/DH006.jpg) | Tỉ lệ/bố cục 8; Màu/chất liệu 8; Tương phản 9; Dễ đọc 8 | Đạt | 2 lượt. Đã sửa mất mép bản ngang, xem đủ bốn nhãn ở 16:9 và 9:16. Không áp tiêu chí chuyển động/đổ bóng cho SVG tĩnh. 0.417 s. [Nguồn](assets/DH006.md). |
| DH007 | Thẻ nguồn ở cuối phim | Đồ họa | [JSON](../engine/assets/DH007.json) | [PASS kỹ thuật](../previews/DH007.json) | [Biên bản ảnh](../previews/DH007.json) | Nhận diện nguồn 9; Bố cục 8; Tương phản 9; Dễ đọc 8 | Đạt | Mẫu tĩnh gồm tổ chức, dữ liệu và URL, đã mở cả 16:9 và 9:16. Không thay bảng nguồn của tập phim cụ thể. [Nguồn](assets/DH007.md). |
| DH008 | Tiêu đề chương và chữ Shorts trong vùng an toàn 9:16 | Đồ họa | [JSON](../engine/assets/DH008.json) | [PASS kỹ thuật](../previews/DH008.json) | [Biên bản ảnh](../previews/DH008.json) | Bố cục 8; Tương phản 9; Dễ đọc 8; Nhất quán 8 | Đạt | Chữ chương nằm trong lề biên tập có chú thích; đạt cho bản đồ họa tĩnh, không tuyên bố lề an toàn chính thức hoặc đã qua kiểm trên mọi app. [Nguồn](assets/DH008.md). |
| AT001 | Giọng dẫn Thiện Minh (VieNeu-TTS v3 Turbo) | Âm thanh / hiệu ứng | [JSON](../engine/assets/AT001.json) | [PASS kỹ thuật âm](qa/standalone-audio-levels.json) | [Ảnh nháp: chỉ mục](../previews/draft-index.json) | — | Chờ duyệt nghe | Đã đo WAV độc lập; chưa duyệt bằng tai hay chấm bản mix. [Báo cáo](qa/standalone-audio-levels.json). |
| AT002 | Nhạc nền phim tài liệu: hồi hộp, khám phá, hùng tráng | Âm thanh / hiệu ứng | [JSON](../engine/assets/AT002.json) | [PASS kỹ thuật âm](qa/standalone-audio-levels.json) | [Ảnh nháp: chỉ mục](../previews/draft-index.json) | — | Chờ duyệt nghe | Đã đo WAV độc lập; chưa duyệt bằng tai hay chấm bản mix. [Báo cáo](qa/standalone-audio-levels.json). |
| AT003 | Tiếng động dưới nước: ầm trầm, bọt khí, sonar, kim loại kêu, miệng phun | Âm thanh / hiệu ứng | [JSON](../engine/assets/AT003.json) | [PASS kỹ thuật âm](qa/standalone-audio-levels.json) | [Ảnh nháp: chỉ mục](../previews/draft-index.json) | — | Chờ duyệt nghe | Đã đo WAV độc lập; chưa duyệt bằng tai hay chấm bản mix. [Báo cáo](qa/standalone-audio-levels.json). |
| AT004 | Tiếng cá voi (tổng hợp, ghi rõ không phải bản ghi thật) | Âm thanh / hiệu ứng | [JSON](../engine/assets/AT004.json) | [PASS kỹ thuật âm](qa/standalone-audio-levels.json) | [Ảnh nháp: chỉ mục](../previews/draft-index.json) | — | Chờ duyệt nghe | Đã đo WAV độc lập; chưa duyệt bằng tai hay chấm bản mix. [Báo cáo](qa/standalone-audio-levels.json). |
| AT005 | Bản ghi thật Bloop, cá voi 52 Hz: chỉ dùng nếu xác minh được giấy phép (vd tài liệu công khai của NOAA) | Âm thanh / hiệu ứng | [JSON](../engine/assets/AT005.json) | [PASS kỹ thuật âm](qa/standalone-audio-levels.json) | [Ảnh nháp: chỉ mục](../previews/draft-index.json) | — | Chờ duyệt nghe | Đã đo WAV độc lập; chưa duyệt bằng tai hay chấm bản mix. [Báo cáo](qa/standalone-audio-levels.json). |
| AT006 | Hiệu ứng hình: sinh vật phát sáng, tuyết biển, tia nắng và vân sáng dưới nước, sóng bão, băng, khói miệng phun | Âm thanh / hiệu ứng | [JSON](../engine/assets/AT006.json) | [PASS kỹ thuật](../previews/AT006.json) | [Biên bản ảnh](../previews/AT006.json) | Hiệu ứng nhìn tĩnh 7; Chất liệu 7; Ánh sáng 7; Chuyển động chưa chấm | Chưa đạt | Tách 6 khung; tia sáng đã mềm hơn, plume thay bóng tròn bằng hạt. Sóng còn thành tấm, băng thô và plume mờ; chưa duyệt chuỗi động, không chấm hiệu ứng phim. [Nguồn](assets/AT006.md). |

### QA BD-L001 · lô 1, phần bối cảnh

Mốc `92cbbf6`. Ảnh trước ở hai dòng BC004/005 trùng SHA-256 với bản dựng lại. Biên bản JSON ghi từng vòng và SHA-256 chuỗi PNG nối theo thứ tự. Lệnh tái tạo từ gốc repo với Three 0.170.0 và Chromium CPU

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --clip BC004 BC005 --out out/evidence
node engine/cine3d/tools/test-assets.mjs BC004 BC005 BC003 BC018
node engine/cine3d/ocean/test-ocean.mjs
```

Mỗi đoạn 2 giây, 480×270, 12 fps. Đã duyệt cả chuỗi H.264 theo thứ tự 0–23 và soi PNG 0/12/23. BC004 hạ góc nhìn, BC005 tiến chéo xuống vùng sáng. Độ chói trung bình (0–255 theo hệ số 0,2126/0,7152/0,0722) lần lượt 67,73 → 55,83 → 44,28 và 51,51 → 50,84 → 49,35. Bước nhảy trung bình khung lớn nhất 1,64 và 0,20 trở xuống. Cả hai có 0 pixel độ chói dưới 3 và 0 pixel có kênh từ 250. Điểm áp dụng cho bối cảnh trống theo cấu hình tài sản, chưa xác nhận ánh sáng trên cá khi ghép cảnh.

### QA BD-L001 · lô 1 phần SV001

Vòng 1 (6,054 s) hạ ánh hắt, còn khe má. Vòng 2 (10,155 s) nối má biến dạng theo môi, bổ sung tia vây. Mẫu nữ 120 mm theo [hồ sơ](assets/SV001.md), trục Z đo lại 0,12 và 1,20 đơn vị. [Đo trên chủ thể](../previews/SV001.json) ở 48 khung mỗi cỡ cho độ chói trung bình 41,16–44,98 và 41,02–44,60, tỉ lệ điểm sáng từ 250 bằng 0. Hai đoạn bơi 2 s xem ghép 256×144 mỗi bên, xem thêm PNG gốc 0/12/23 ở cỡ thật. Điểm ánh sáng chỉ áp dụng cấu hình macro. Cỡ 10× (9,265 s) kiểm tỉ lệ và ánh hắt, chưa ghép vào phim. Bộ thước mm thay hình người để tránh che thân. Mở lại SV019, SV020, SV067 (1,511 / 0,677 / 0,464 s), cả ba còn cần sửa mô hình.

```sh
export CINE3D_CHROMIUM=/usr/bin/chromium
node engine/cine3d/tools/asset_preview.mjs --clip --motion SV001 --out out/fish2
node engine/cine3d/tools/asset_preview.mjs --clip --motion --stage SV001 --out out/stage2
node engine/cine3d/tools/asset_preview.mjs SV019 SV020 SV067 --out out/ruler
node engine/cine3d/tools/test-assets.mjs SV001 SV019 SV020 SV067 SV036
node engine/cine3d/ocean/test-ocean.mjs
```

### QA BD-L001 · lô 1 phần SV067

Vòng 1 FAST CPU 3,857 s, 17.532 tam giác. [Bản đo](../previews/SV067.json) ghi độ chói trung bình trên chủ thể 141,22–146,99 trong 48 khung, tỉ lệ từ 250 bằng 0. Đoạn bơi và trôi 2 s xem liên tiếp tại 416×234, soi thêm PNG gốc đầu/giữa/cuối. Hộp bao chiếm tối đa 0,907 tính từ tâm tới mép chuẩn hóa. Kiểm tách hai hộp trong 241 bước và xác minh phần sống không thay đổi thước 12 mm.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV067 --out out/flake1
node engine/cine3d/tools/test-assets.mjs SV067 SV019 SV020 SV036 SV001
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV019

Vòng 1 (4,018 s) bổ sung nắp mang, tia vây và 10 cặp đốm theo thiết diện. Vòng 2 đặt mắt sâu hơn để giảm phần mống mắt lộ chính diện. 24774 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 352 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV019.json) cho độ chói trung bình trên chủ thể 76.00–90.83, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.577 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV019 --out out/lantern2
node engine/cine3d/tools/test-assets.mjs SV019 SV020 SV036 SV067 SV001
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV020

Vòng 1 (2,908 s) thêm màng và tia vây, mắt và đường hàm. Vòng 2 hạ sắc độ vùng khứu giác và tăng hắt bụng. Ảnh và 24 PNG SV019 sau tách hàm tính thiết diện giống từng byte so với lần duyệt. 9378 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 352 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV020.json) cho độ chói trung bình trên chủ thể 64.34–69.35, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.581 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV020 --out out/male2
node engine/cine3d/tools/test-assets.mjs SV020 SV019 SV036 SV001 SV067
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV036

Đợt sau kiểm kê. Vòng 1 (3,458 s) thay thân và vây, vòng 2 đưa máy gần hơn. Theo phương án Cooper, đầu đến mép mang sau 29,67%, đuôi cao 24,00%, vây lưng nhô 9,04% chiều dài. Đây là chọn lựa tạo hình trong các giả thuyết nêu ở hồ sơ. 11328 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV036.json) cho độ chói trung bình trên chủ thể 102.43–107.58, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.678 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV036 --out out/neo2
node engine/cine3d/tools/test-assets.mjs SV036 SV069 SV001 SV019 SV020 SV067 SV062 SV068 SV070 SV074 SV077
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV069

Vòng 1 (2,712 s) bỏ khối hàm rời và sửa chiều quạt đuôi. Vòng 2 thêm viền cằm bám thiết diện, hạ độ bóng. Tỉ lệ mô hình SV036/SV069 đo lại là 6:1. Hai đoạn xem song song, máy riêng từng con. 15672 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV069.json) cho độ chói trung bình trên chủ thể 96.25–98.41, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.689 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV069 --out out/neo2
node engine/cine3d/tools/test-assets.mjs SV036 SV069 SV001 SV019 SV020 SV067 SV062 SV068 SV070 SV074 SV077
node engine/cine3d/ocean/test-ocean.mjs
```

### QA BC030

[Trước](https://github.com/thuexemayhanoi/bian-daiduong/blob/92cbbf6bc760e8767291bfa510602fa3d92ac38e/previews/BC030.jpg) · [Sau](../previews/BC030.jpg) · [Ba vòng, điểm và số đo](../previews/BC030.json). FAST CPU 5,734 / 6,576 / 6,747 s. Đã xem ba góc, PNG 0/12/23 và đủ 24 khung liên tiếp của đoạn thử 12 fps ở rộng 320 px. Độ chói trung bình 82,67 / 82,09 / 81,09. Không có pixel dưới 3 độ chói hoặc kênh từ 250. Đá, khe tối và bóng lá còn phân biệt được. Đá ở sát máy vẫn hơi đa giác. Tỉ lệ chỉ xét tương quan đá, sỏi, vỏ và lá.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --clip BC030 --out out/shelf3
node engine/cine3d/tools/test-assets.mjs BC030 BC029 BC031 SV036 SV069
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV051

Vòng 1 (6,726 s) tay che mắt khi xoay. Vòng 2 thêm bọt và nâng mắt nhưng máy quá sát, kiểm khung báo 1,1284 và dừng trước khi xuất thời gian. Vòng 3 hạ góc và lùi máy. Kiểm mẫu tiết diện tay tách nhau trên 48 khung, trừ gốc chung. Tỉ lệ chỉ xét tương quan tạo hình. 58600 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 320 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV051.json) cho độ chói trung bình trên chủ thể 108.55–110.21, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.789 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV051 --out out/kr3
node engine/cine3d/tools/test-assets.mjs SV051 SV052 SV053 SV054 SV055 SV056 SV057 SV058 SV059 SV060 SV036 SV069
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV024

Vòng 1 (5,512 s) lộ giao tiết diện ở z=0,22 ngay khung 0. Vòng 2 chỉnh chỗ bám, màu da, vây và đường máy. Thử 121 mặt cắt dọc từ z=0,22 qua 48 tư thế, tám tay và hai xúc tu không chồng ở các mẫu. Áo chiếm 29,13% chiều dài dàn mẫu 8,8 m, không suy ra tỉ lệ cố định của loài. 40104 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 320 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV024.json) cho độ chói trung bình trên chủ thể 92.54–94.11, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.753 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV024 --out out/squid2
node engine/cine3d/tools/test-assets.mjs SV024 SV025 SV006 SV007 SV008 SV031 SV051 SV036 SV069
node engine/cine3d/ocean/test-ocean.mjs
```

### QA PT018

Vòng 1 (4,747 s) sửa vỏ và buồm vuông. Vòng 2 (5,101 s) bịt đuôi và nối góc dưới buồm mũi, vải còn phẳng. Vòng 3 thêm màu đường may và uốn nếp. Kiểm mốc treo và biến dạng tại bảy tấm. Tỉ lệ xét tương quan kiểu brig ở hồ sơ, 30 m là quy ước, không khẳng định trùng một hiện vật. 18996 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 320 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/PT018.json) cho độ chói trung bình trên chủ thể 104.70–141.58, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.828 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip PT018 --out out/brig3
node engine/cine3d/tools/test-assets.mjs PT018 PT011 PT017 PT019 PT020 PT021 PT022 SV024 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA BC031

[Trước](qa/before/BC031.jpg) · [Sau](../previews/BC031.jpg) · [Điểm và thống kê](../previews/BC031.json). FAST CPU 4,760 / 5,363 s. Khung đầu vòng 1 có 8,71% pixel có kênh từ 250. Đã giảm sáng trời và phản chiếu, giảm bọt và tạo sóng nhỏ. Ba góc, PNG 0/12/23 và đoạn thử 24 khung liên tiếp ở rộng 288 px. Độ chói trung bình 120,73 / 117,79 / 118,71. Không có điểm dưới 3 độ chói hoặc kênh từ 250. Bờ xa được mô phỏng bằng ba lớp, bóng nước và phản chiếu tính gần đúng theo hướng. Không dùng cảnh để khẳng định địa danh.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --clip BC031 --out out/coast2
node engine/cine3d/tools/test-assets.mjs BC031 BC020 BC021 BC026 BC030 PT018 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA NG003

Vòng 1 (3,704 s) cố định chân, để vòng dây rủ và sửa phục trang. Vòng 2 (3,977 s) chỉnh ngón, cổ tay, quần và giày. Kiểm 97 tư thế ở chân và điểm nắm. 24184 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 320 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/NG003.json) cho độ chói trung bình trên chủ thể 104.63–116.20, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.866 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip NG003 --out out/crew2
node engine/cine3d/tools/test-assets.mjs NG001 NG002 NG003 NG004 NG005 NG006 NG007 NG008 NG009 NG010 PT018 SV024
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV021

Vòng 1 (3,628 s) dựng lại thân, vây và gờ cuống đuôi. Vòng 2 (3,708 s) làm dày vùng đầu, chỉnh đường miệng và ranh giới bụng. Đo chiều dài nghỉ và kiểm trục quẫy ở 49 tư thế. 13776 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 320 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV021.json) cho độ chói trung bình trên chủ thể 121.73–126.65, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.678 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV021 --out out/wh2
node engine/cine3d/tools/test-assets.mjs SV021 SV036 SV069 SV024 SV026 SV027
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV068

Vòng 1 (5,861 s) dựng lại mõm, lớp lông và hai cặp chân. Vòng 2 (7,008 s) phá lặp đốm, đổi góc chân. Vòng 3 (7,268 s) làm tròn trán, thu ngón vào màng, nâng sáng chân sau. Kiểm trục quẫy ở 48 tư thế. 35584 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 270 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV068.json) cho độ chói trung bình trên chủ thể 139.06–143.98, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.687 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV068 --out out/water3
node engine/cine3d/tools/test-assets.mjs SV068 BC003 SV021 SV069 BC004 BC005 BC030 BC031 SV070 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA BC003

Vòng 1 (2,128 s) thay cột hình nón bằng ánh sáng theo hướng nhìn. Vòng 2 (2,065 s) phá lặp vân sóng, làm mềm hạt nhưng còn mảng trắng phẳng. Vòng 3 (1,762 s) nén mềm vùng sáng. Xem đủ 24 khung liên tiếp H.264 12 fps, mỗi ô 270 px cạnh SV068, mở riêng PNG 0/12/23. Độ chói mã hóa trung bình giảm từ 146,92 qua 107,31 tới 68,72 theo hướng lia, không có điểm ảnh cả ba kênh ≥241 hoặc bất kỳ kênh nào ≥250. [Số đo](../previews/BC003.json).

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --clip BC003 --out out/water3
node engine/cine3d/tools/test-assets.mjs SV068 BC003 SV021 SV069 BC004 BC005 BC030 BC031 SV070 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA PT011

Vòng 1 (3,461 s) dựng lại phao có đai, tháp, buồng cầu. Vòng 2 (3,884 s) sửa hướng mũi và cửa nhìn, mép đuôi và viền sơn. Đối chiếu ảnh US Navy Electronics Laboratory ở Smithsonian Ocean. Cao thân và đường kính cầu so với dài phao xấp xỉ 1/4 và 1/6 trên ảnh, đo mô hình được 0,242 và 0,175. 16224 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/PT011.json) cho độ chói trung bình trên chủ thể 150.37–158.33, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.793 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip PT011 --out out/deep2
node engine/cine3d/tools/test-assets.mjs PT011 PT012 PT018 SV068 SV069 SV070 SV071 SV072 BC018
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV070

Vòng 1 (4,528 s) đối chiếu ảnh nghiêng P. swirei ở University of Washington. Từ mõm tới sau bụng phồng khoảng 2/5 chiều dài và đuôi thon dần. Vòng 2 (3,651 s) sửa biên vây ngực và trán. Kiểm 49 tư thế để gốc hai màng không rời thân. 9388 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV070.json) cho độ chói trung bình trên chủ thể 154.46–162.20, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.585 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV070 --out out/deep2
node engine/cine3d/tools/test-assets.mjs PT011 PT012 PT018 SV068 SV069 SV070 SV071 SV072 BC018
node engine/cine3d/ocean/test-ocean.mjs
```

### QA BC018

Đối chiếu ảnh đáy phải trên của Alan J. Jamieson trong IUGS, site 296, và đường xanh Hình 7E của Greenaway và cộng sự. Đoạn giữa mặt cắt 22/6 dao động dưới khoảng 1 m so với chênh khoảng 10 m tính cả rìa. Mô hình có biên độ vùng giữa (x từ −3 đến 3 tại z=0) bằng 8,32% toàn đoạn (−10 đến 10), đo 81 điểm trên lưới. Tỉ lệ chỉ xét tương quan độ gồ vùng giữa và rìa. Trục ngang của công bố là thời gian, không thể dùng để suy tỉ lệ chiều dài. Màu nền xám be có hạt mịn dưới vệt đèn. Máy đi qua 24 vị trí cách nền ít nhất 1,313 đơn vị, không lộ mép lưới. 114.608 tam giác. Đã mở ảnh ba góc cả ba vòng, xem trọn 24 khung liên tiếp giải mã từ H.264 ở chiều rộng 290 px và kiểm PNG gốc 0/12/23. [Số đo](../previews/BC018.json).

6,104 s · đá quá lớn, cỡ đều · 5,848 s · hạt mặt nền mịn hơn, còn dải đá xanh và đốm vuông · 5,947 s · giảm tương phản đá và làm mềm hạt lơ lửng.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --clip BC018 --out out/basin3
node engine/cine3d/tools/test-assets.mjs BC018 BC003 BC004 BC005 BC030 BC031 SV070 SV071 PT011
node engine/cine3d/ocean/test-ocean.mjs
```

Kiểm hồi quy BC018 khi đồng bộ main e4a264a. Chạy lại đúng lệnh preview ở trên với đầu ra `out/sync17` trong 5,481 s, ảnh JPG ba góc và cả 24 PNG đều trùng từng byte với lượt 3. Không có thay đổi tạo hình. Khoảng hở máy thấp nhất 1,313 đơn vị trong phép thử.

### QA SV071

Vòng 1 (3,650 s) đối chiếu dáng lưng cong và phần sau thuôn khoảng một phần ba thân ở Hình 1 của Kobayashi và cộng sự (PLOS ONE, 2019). Dựng hai đôi chân xúc vệ, bảy đôi tấm coxa, ba đôi chân đuôi. Vòng 2 (4,504 s) sửa gốc râu, màu và đốt bụng. Kiểm quỹ đạo đầu chi trong 48 tư thế. 20380 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 352 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV071.json) cho độ chói trung bình trên chủ thể 126.69–134.10, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.576 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV071 --out out/deep3
node engine/cine3d/tools/test-assets.mjs PT011 PT012 PT018 SV068 SV069 SV070 SV071 SV072 BC018
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV002

3,649 s dựng hàm chéo, vây tia · 3,980 s thu nhỏ chân răng và bổ sung gờ sọ. Theo ảnh nghiêng Monterey Bay Aquarium, phần đầu cao xấp xỉ hai phần năm chiều dài cá, mũi đến mang chiếm gần một phần ba. Mẫu dựng có chiều cao đầu khoảng 0,70 trên chiều dài 1,8. Lấy 11 tiết diện mỗi răng ở 96 tư thế cho khoảng hở nhỏ nhất giữa hai hàng khoảng 0,018 đơn vị. 13916 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV002.json) cho độ chói trung bình trên chủ thể 65.58–68.16, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.739 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV002 --out out/aby2
node engine/cine3d/tools/test-assets.mjs SV002 SV003 SV004 SV005 SV001 SV019 SV020 SV021 SV024 SV067 SV070 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV003

2,340 s vây quạt và xoay ống mắt · 2,478 s chỉnh mép vòm và đế mắt · 3,607 s thu lỗ mũi, mở biên độ xoay, sửa dáng vây. Đối chiếu ảnh MBARI, vùng vòm ở khoảng một phần ba trước thân, hai lỗ mũi nhỏ ở phía trước và vây ngực rộng. Cả hai thấu kính nằm trong vòm qua 96 tư thế, bán kính chuẩn hóa lớn nhất 0,829. 12268 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV003.json) cho độ chói trung bình trên chủ thể 71.53–94.37, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.754 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV003 --out out/aby3
node engine/cine3d/tools/test-assets.mjs SV002 SV003 SV004 SV005 SV001 SV019 SV020 SV021 SV024 SV067 SV070 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV004

6,106 s dựng thân dài, hai hàng đốm · 5,371 s sửa râu lệch theo khung trước và tách nanh · 5,287 s làm liền gáy và thân. Giữ nhãn Stomiidae. Dùng dáng Aristostomias scintillans ở MBARI làm mẫu hình, đầu chiếm khoảng một phần sáu chiều dài, vây lưng và hậu môn cùng lùi sát đuôi. Kiểm 96 tư thế, khoảng hở lấy mẫu giữa hai hàng răng tối thiểu 0,008 đơn vị. Đoạn râu tự do ở dưới thân. 62628 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV004.json) cho độ chói trung bình trên chủ thể 49.17–54.82, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.732 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV004 --out out/aby3
node engine/cine3d/tools/test-assets.mjs SV002 SV003 SV004 SV005 SV001 SV019 SV020 SV021 SV024 SV067 SV070 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV005

2,579 s dựng màng có nếp · 2,353 s sửa điểm tiếp giáp họng và giảm độ phồng · 2,486 s khớp tiết diện đầu và thân. Hình Eurypharynx cho thấy hàm khoảng một phần tư chiều dài tính cả đuôi uốn, mô hình khoảng 0,72 trên 2,94. Vây dài dọc thân, mắt nhỏ gần mõm. Qua 96 tư thế, gốc túi nằm trong họng và điểm sáng nằm tại đầu mút đuôi. 16928 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV005.json) cho độ chói trung bình trên chủ thể 59.99–64.66, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.726 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV005 --out out/aby3
node engine/cine3d/tools/test-assets.mjs SV002 SV003 SV004 SV005 SV001 SV019 SV020 SV021 SV024 SV067 SV070 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV006

6,147 s dựng màng và cặp sợi · 6,050 s lùi máy, chỉnh chân tay · 6,211 s sửa hướng bề mặt vây. Theo ba ảnh MBARI, áo ngắn và màng xòe chiếm trên nửa chiều dài khi duỗi. Phần từ gốc đến ngọn tay dài xấp xỉ 1,01–1,19 đơn vị so với đoạn phía sau 0,81. Tám tay và hai sợi tách riêng. Khoảng hở tối thiểu giữa tay ở các tiết diện lấy mẫu là 0,035 đơn vị qua 96 tư thế. 52112 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 272 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV006.json) cho độ chói trung bình trên chủ thể 81.12–93.19, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.859 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV006 --out out/six3
node engine/cine3d/tools/test-assets.mjs SV006 SV007 SV008 SV009 SV010 SV002 SV003 SV004 SV005 SV024 SV051 SV070
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV007

1,900 s áo trong, hai xúc tu và tám tay · 2,132 s tách gốc tay và tạo khối cơ quan · 2,111 s bo khối cơ quan và chỉnh sắc tố. Đối chiếu ảnh Galiteuthis phyllura trên trang Cranchiidae của MBARI. Đầu đến chót cặp xúc tu thu chiếm khoảng một phần ba dọc trục, áo dài vuốt nhọn với hai vây nhỏ ở cuối. Tám tay và hai xúc tu có khoảng hở tối thiểu 0,0049 đơn vị khi lấy mẫu 96 tư thế. 16312 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 272 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV007.json) cho độ chói trung bình trên chủ thể 108.43–120.76, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.734 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV007 --out out/six3
node engine/cine3d/tools/test-assets.mjs SV006 SV007 SV008 SV009 SV010 SV002 SV003 SV004 SV005 SV024 SV051 SV070
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV008

4,802 s dựng màng tám tay · 4,754 s giảm bán kính gốc tay sau khi phát hiện chồng lấn · 4,669 s sửa hướng vây, lùi máy. Theo ảnh Grimpoteuthis bathynectes của NOAA, chiều dài dọc trục phần sau gần 2/5, các tay uốn dài về trước. Áo tới gốc tay khoảng 0,83 đơn vị so với tay khoảng 1,05. Kiểm 96 tư thế, khoảng hở giữa tay nhỏ nhất đo trên các tiết diện tương ứng là 0,00645 đơn vị. 49816 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 272 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV008.json) cho độ chói trung bình trên chủ thể 148.83–162.25, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.780 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV008 --out out/six3
node engine/cine3d/tools/test-assets.mjs SV006 SV007 SV008 SV009 SV010 SV002 SV003 SV004 SV005 SV024 SV051 SV070
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV009

3,083 s thân bè và vây sát đáy · 5,696 s nối môi, chỉnh mắt và thêm đốm. Ảnh MBARI ở biển Beaufort cho thấy thân trước phình rộng rồi giảm nhanh bề ngang sau vây ngực. Mẫu có bề ngang tối đa 0,822 trên chiều dài 1,83 và đuôi hẹp. Kiểm 288 vị trí gốc vây ngực và đuôi bằng tia từ hai phía ở 96 tư thế. 51284 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 272 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV009.json) cho độ chói trung bình trên chủ thể 92.35–94.95, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.722 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV009 --out out/six2
node engine/cine3d/tools/test-assets.mjs SV006 SV007 SV008 SV009 SV010 SV002 SV003 SV004 SV005 SV024 SV051 SV070
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV010

2,389 s thay thân và vây dọc · 2,290 s nối đường môi, thu mắt và giảm biên độ vây. Đối chiếu ảnh Careproctus kamikawai của MBARI để chọn dáng trong họ Liparidae. Đầu tròn, thân thuôn về sau, vùng phình trước đến gốc vây dài khoảng một phần tư trục. Gốc cặp vây ngực và đuôi nằm trong thân ở 288 lần kiểm qua 96 tư thế. 8956 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 276 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV010.json) cho độ chói trung bình trên chủ thể 129.28–132.25, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.728 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV010 --out out/six2
node engine/cine3d/tools/test-assets.mjs SV006 SV007 SV008 SV009 SV010 SV002 SV003 SV004 SV005 SV024 SV051 SV070
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV011

3,373 s thay thân và đuôi · 3,479 s nối má, đổi thước và tư thế há miệng · 3,441 s neo răng và nối họng. Ảnh và hình nhìn ngang cho khoảng mõm tới mắt gần 15% chiều dài, mô hình 0,47/3,2. Năm khe mang mỗi bên. Kiểm chân của 40 chóp răng bằng tia ở tư thế cuối. Khe dọc nhỏ nhất giữa hai hàng 0,0544 đơn vị qua 96 tư thế. 13300 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV011.json) cho độ chói trung bình trên chủ thể 130.55–133.32, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.732 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV011 --out out/sev3
node engine/cine3d/tools/test-assets.mjs SV011 SV012 SV013 SV014 SV015 SV016 SV002 SV003 SV004 SV005 SV006 SV007 SV008 SV009 SV010 SV021 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV012

2,703 s đặt lại đầu và bộ vây, sửa cắt đuôi · 2,842 s nối má, dựng mép mang · 2,742 s tăng tách nền và sửa chân răng. Sáu nếp mang mỗi bên nằm trước vây ngực. Thân dài, bề cao đoạn giữa xấp xỉ 7% dọc trục, vây lưng lùi vào phần ba sau theo hình nhìn nghiêng. 120 chóp răng kiểm chân bằng tia ở tư thế cuối, khe dọc nhỏ nhất 0,0568 qua 96 tư thế. 14488 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV012.json) cho độ chói trung bình trên chủ thể 96.08–106.58, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.732 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV012 --out out/sev3
node engine/cine3d/tools/test-assets.mjs SV011 SV012 SV013 SV014 SV015 SV016 SV002 SV003 SV004 SV005 SV006 SV007 SV008 SV009 SV010 SV021 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV013

13,000 s thay cụm, nền và lá mang · 9,873 s tăng kích thước tán, giảm số cạnh và đưa máy gần hơn. MBARI cho thấy nhiều cỡ ống và tán cong dài hơn đường kính miệng vài lần. Mẫu 23 ống có tán vươn khoảng 3,8 lần đường kính khi mở. Chiều cao 1,6 m tính cả đá. Khoảng hở nhỏ nhất giữa ống 0,0219 đơn vị ở 241 cao độ, gốc không dịch ở 96 tư thế. 81128 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV013.json) cho độ chói trung bình trên chủ thể 125.70–132.91, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.739 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV013 --out out/sev2
node engine/cine3d/tools/test-assets.mjs SV011 SV012 SV013 SV014 SV015 SV016 SV002 SV003 SV004 SV005 SV006 SV007 SV008 SV009 SV010 SV021 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV014

5,935 s dựng lại giáp và mắt, thấy thân xuyên giáp · 5,991 s thu lõi và nối đốt đuôi · 6,088 s làm rõ mép giáp bằng bóng và giảm đèn bù. Đối chiếu thân bầu, mắt bên và râu phân đốt theo ảnh Bathynomus. Rộng tối đa xấp xỉ 0,87 trên chiều dài thân 1,96, không tính râu. 0,37 m trong preview đo trọn trục z có râu. Bảy giáp ngực, năm đốt bụng, bảy đôi chân. Hộp bao các bàn chân kề cùng bên cách tối thiểu 0,0256 đơn vị qua 96 tư thế. 40148 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV014.json) cho độ chói trung bình trên chủ thể 125.83–135.78, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.723 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV014 --out out/sev3
node engine/cine3d/tools/test-assets.mjs SV011 SV012 SV013 SV014 SV015 SV016 SV002 SV003 SV004 SV005 SV006 SV007 SV008 SV009 SV010 SV021 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV015

5,633 s thay mũ, thùy và 12 xúc tu · 6,080 s làm tròn mũ và tăng độ rõ đầu xúc tu. Đối chiếu hình Periphylla có mũ ngang rộng hơn chiều cao phần vòm. Mẫu rộng 0,91 trên chiều cao vòm 0,66, thước 22 cm đo cả xúc tu. Kiểm 12 xúc tu tại 39 tiết diện tương ứng qua 96 tư thế, khoảng hở nhỏ nhất đo được 0,0844 đơn vị. 35728 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV015.json) cho độ chói trung bình trên chủ thể 99.79–102.62, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.763 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV015 --out out/sev2
node engine/cine3d/tools/test-assets.mjs SV011 SV012 SV013 SV014 SV015 SV016 SV002 SV003 SV004 SV005 SV006 SV007 SV008 SV009 SV010 SV021 SV071
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV016

6,486 s thay đĩa và xúc tu · 14,606 s tăng sáng xúc tu dài. Chọn dáng Atolla wyvillei, 20 xúc tu ngắn và một xúc tu dài, khác A. reynoldsi. Dài nhất khoảng 1,76 trên đường kính chuông 1,12 đơn vị. Chiều cao minh họa 12 cm tính cả xúc tu. Khoảng hở tại 41 tiết diện tương ứng tối thiểu 0,092 qua 96 tư thế. 48776 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV016.json) cho độ chói trung bình trên chủ thể 90.03–95.00, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.777 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV016 --out out/eightSync
node engine/cine3d/tools/test-assets.mjs SV016 SV017 SV018 SV022 SV023 SV011 SV012 SV013 SV014 SV015 SV021 SV024 SV036 SV069 SV071 BC018
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV017

10,905 s thay càng, tơ và giáp · 6,140 s sửa chân cuối và đèn · 9,126 s nới sợi tơ và phân vùng mai. Đối chiếu Kiwa hirsuta nhìn từ lưng. Mai 0,87 trên chiều dài khoảng 1,9 đơn vị tới đầu càng, cỡ hai phần năm như ảnh. Thước 14 cm tính cả càng. Ba đôi chân lớn, đôi cuối thu nhỏ. Hai càng có tổng 2.200 sợi. Hộp bao hai ngón mỗi càng cách tối thiểu 0,01198 qua 96 tư thế. 31208 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV017.json) cho độ chói trung bình trên chủ thể 139.41–158.80, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.787 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV017 --out out/eightSync
node engine/cine3d/tools/test-assets.mjs SV016 SV017 SV018 SV022 SV023 SV011 SV012 SV013 SV014 SV015 SV021 SV024 SV036 SV069 SV071 BC018
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV018

20,865 s thay vỏ, còn hở thân · 11,913 s đỡ vỏ bằng màng áo và sửa mặt · 11,651 s hạ vỏ, giảm đầu, sửa vảy. So ảnh Chrysomallon squamiferum, dạng vỏ thấp tròn gần bằng bề ngang chân, gờ xoắn quanh đỉnh. Chân rộng khoảng 0,88 và lõi vỏ 0,81 đơn vị. 276 vảy, qua 96 tư thế có ít nhất 1.138 đỉnh của vỏ nằm trong khối màng áo. 62096 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 296 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV018.json) cho độ chói trung bình trên chủ thể 61.09–65.34, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.907 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV018 --out out/eightSync
node engine/cine3d/tools/test-assets.mjs SV016 SV017 SV018 SV022 SV023 SV011 SV012 SV013 SV014 SV015 SV021 SV024 SV036 SV069 SV071 BC018
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV022

5,843 s dựng lại thân và vây, ranh giới dưới hàm bị gãy · 5,612 s hòa đường bụng và yên, giới hạn nội suy ở hai đầu thân sau lỗi đọc ngoài miền. Dáng đực với vây lưng cao lộ ra khoảng 0,49 trên chiều dài 2,72 đơn vị, vây ngực bản rộng, đốm sau mắt tách yên lưng. Kiểm tia hai chiều qua hai gốc vây ngực và gốc đuôi đạt 288/288 ở 96 tư thế. 42536 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV022.json) cho độ chói trung bình trên chủ thể 52.36–62.20, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.893 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV022 --out out/eight2
node engine/cine3d/tools/test-assets.mjs SV016 SV017 SV018 SV022 SV023 SV011 SV012 SV013 SV014 SV015 SV021 SV024 SV036 SV069 SV071 BC018
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV023

4,897 s dựng lại trán và hàm, thêm nếp da · 5,144 s hạ gù và buộc theo đường cong thân. Phần đầu tới mắt khoảng 0,80 trên chiều dài 2,93 đơn vị. Lỗ thở phía trước lệch trái. Kiểm 864/864 điểm bám qua 96 tư thế bằng tia hai chiều cho cặp vây, gốc đuôi và sáu gù. 42992 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV023.json) cho độ chói trung bình trên chủ thể 87.97–93.19, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.719 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV023 --out out/eight2
node engine/cine3d/tools/test-assets.mjs SV016 SV017 SV018 SV022 SV023 SV011 SV012 SV013 SV014 SV015 SV021 SV024 SV036 SV069 SV071 BC018
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV025

6,304 s dựng lại thân và vòng tay · 6,41 s nới vây, phát hiện tay giao xúc tu · 6,537 s đưa gốc xúc tu vào trong, giảm độ xoắn. Tham chiếu Te Papa, tám tay dài khác nhau (0,85–1,15 m), hai xúc tu cỡ 2,1 m tính cả chùy, 24 móc xoay trong hai hàng mỗi chùy. Mẫu 4,5 m có áo dọc trục chiếm 47,74%. Kiểm 110 tiết diện ngoài gốc chung qua 96 tư thế, khoảng hở giữa các ống tay tối thiểu 0,00469 đơn vị. Chưa kiểm riêng tiếp xúc giác hút. 48800 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 314 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV025.json) cho độ chói trung bình trên chủ thể 111.00–115.31, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.837 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV025 --out out/nine3
node engine/cine3d/tools/test-assets.mjs SV025 SV026 SV027 SV028 SV029 SV024 SV021 SV022 SV023 SV016 SV017 SV018 SV030 SV036 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV026

5,106 s thay thân, sọc, mang và đuôi · 5,152 s đổi nền, góc máy và thước · 5,148 s sửa gốc vây ngực và đèn viền. So hình FAO, cao thân 0,40 trên chiều dài 3,02 đơn vị, vây lưng đầu ở khoảng một phần ba tính từ mõm. Mười khe mang. 96 tư thế cho khoảng dịch ngang chóp đuôi 1,028 đơn vị. Độ đậm của sọc giảm theo tuổi, không dùng mẫu để xác định tuổi. 34976 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV026.json) cho độ chói trung bình trên chủ thể 107.22–119.40, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.775 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV026 --out out/nine3
node engine/cine3d/tools/test-assets.mjs SV025 SV026 SV027 SV028 SV029 SV024 SV021 SV022 SV023 SV016 SV017 SV018 SV030 SV036 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV027

4,93 s dựng lại đầu và mắt · 4,774 s chỉnh độ cong vây và thước · 5,588 s đặt lại gốc vây, tăng tách nền. Chọn dáng trưởng thành, bờ trước gần thẳng, có khía giữa. Bề ngang phần đầu 24,71% chiều dài toàn mẫu, trong khoảng 23–27% tham khảo. Mười khe mang. Chóp đuôi dịch ngang 1,028 đơn vị qua 96 tư thế. 40784 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV027.json) cho độ chói trung bình trên chủ thể 109.26–124.70, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.843 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV027 --out out/nine3
node engine/cine3d/tools/test-assets.mjs SV025 SV026 SV027 SV028 SV029 SV024 SV021 SV022 SV023 SV016 SV017 SV018 SV030 SV036 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV028

3,965 s dựng mỏ liền, sửa hàm dưới · 3,863 s đổi đuôi và nền tối, vây hậu môn rõ hơn · 4,731 s tăng phản sáng mỏ và đổi gốc vây. Dáng trưởng thành với mỏ dài dẹt và không có vây bụng, thùy đuôi gần đối xứng. Tỉ lệ ngang trên cao ở tiết diện z≈1,14 là 2,99 trong mẫu. Đây là lựa chọn tạo hình theo dạng bầu dục dẹt. Dịch ngang chóp đuôi 0,778 đơn vị qua 96 tư thế. 34032 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV028.json) cho độ chói trung bình trên chủ thể 99.48–111.15, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.778 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV028 --out out/nine3
node engine/cine3d/tools/test-assets.mjs SV025 SV026 SV027 SV028 SV029 SV024 SV021 SV022 SV023 SV016 SV017 SV018 SV030 SV036 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV029

4,876 s dựng mỏ tròn, hai vây bụng và vây cờ · 5,128 s giảm gợn trên màng và đổi nền · 6,828 s đổi độ sáng mỏ, gốc vây và góc trên. Tỉ lệ ngang trên cao của mỏ ở z≈1,14 là 0,997. Hai vây bụng dài. Chiều cao vây cờ trong mẫu từ 0,115 khi cụp tới 0,606 khi mở, vượt chiều cao thân 0,336. Đo mở và khép ở 0, 1 và 1,96 giây trong cả hai động tác. Dịch ngang chóp đuôi 0,778 đơn vị. 45360 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV029.json) cho độ chói trung bình trên chủ thể 95.51–109.99, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.765 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV029 --out out/nine3
node engine/cine3d/tools/test-assets.mjs SV025 SV026 SV027 SV028 SV029 SV024 SV021 SV022 SV023 SV016 SV017 SV018 SV030 SV036 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV030

5,012 s thay thân, vây và hàm, kiểm thấy hai hàng răng chạm nhau · 5,026 s sửa độ mở, chiều cao và điểm đặt răng. Cá 1,25 m, thân dài mảnh, đốm tối và chóp đuôi nhạt. Chiếu tia hai phía xác nhận 40 chân răng nằm trong hàm tương ứng. Khoảng hở dọc giữa các chóp đối ứng ít nhất 0,00978 đơn vị qua 96 tư thế. Biên độ ngang từ cực trị tới cực trị ở gốc đuôi 0,4425. 34284 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV030.json) cho độ chói trung bình trên chủ thể 119.77–131.27, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.778 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV030 --out out/ten2
node engine/cine3d/tools/test-assets.mjs SV030 SV031 SV032 SV033 SV034 SV025 SV026 SV027 SV028 SV029 SV016 SV017 SV018 SV021 SV035
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV031

20,728 s gắn vòng lên lưới, vượt ngân sách FAST ở 229.504 tam giác · 15,599 s giảm đa giác từng giác hút, thưa vòng theo nghiên cứu. Chọn H. lunulata, mẫu 11 cm theo trục áo tới tay, khác sải tối đa. Khoảng 60 vòng phản xạ xanh, tám tay quanh miệng. Đo 116 tiết diện tương ứng ngoài gốc chung trong 96 tư thế, khe nhỏ nhất giữa các tay kề nhau 0,01826 đơn vị. Phép đo không bao gồm giác hút. 147904 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV031.json) cho độ chói trung bình trên chủ thể 138.53–149.82, tỉ lệ kênh từ 250 tối đa 0.00017. Khi khóa tâm camera, hộp bao tới 0.891 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV031 --out out/ten2
node engine/cine3d/tools/test-assets.mjs SV030 SV031 SV032 SV033 SV034 SV025 SV026 SV027 SV028 SV029 SV016 SV017 SV018 SV021 SV035
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV032

6,557 s dựng giáp, mắt, càng gập, chân, quạt đuôi và chỉnh cỡ khung. Chọn tôm bọ ngựa công O. scyllarus cỡ 18 cm theo trục mẫu, hai mắt trên cuống có đai giữa, hai chùy, ba đôi chân bò, sáu đốt bụng. Qua 96 tư thế, khe dọc nhỏ nhất giữa hộp bao chùy và chân bò 0,2641 đơn vị, độ dịch chùy trái theo trục thân 0,1388. 63472 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV032.json) cho độ chói trung bình trên chủ thể 104.04–111.60, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.798 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV032 --out out/ten1
node engine/cine3d/tools/test-assets.mjs SV030 SV031 SV032 SV033 SV034 SV025 SV026 SV027 SV028 SV029 SV016 SV017 SV018 SV021 SV035
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV033

8,279 s sửa mũ, bốn góc, tua và chiều cao khung · 8,355 s giảm sáng đường viền và tăng độ liền của tua. Mẫu nhỏ 28 cm tính cả tua đang thu. Bốn cụm có chín tua mỗi góc, khoảng cách hai gốc kề khoảng 8 cm, phù hợp xu hướng hình 3. Bốn nhóm sáu mắt cách các góc. Đo 31 độ sâu đầu mỗi bó ở 96 tư thế, khoảng hở ngang bảo thủ giữa các sợi kề nhau từ 0,00291 đơn vị. Không suy ra tuổi hay chiều dài khi duỗi. 51912 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV033.json) cho độ chói trung bình trên chủ thể 127.46–135.75, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.827 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV033 --out out/ten2
node engine/cine3d/tools/test-assets.mjs SV030 SV031 SV032 SV033 SV034 SV025 SV026 SV027 SV028 SV029 SV016 SV017 SV018 SV021 SV035
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV034

10,841 s thay da và dựng gai, môi chưa nối cằm · 12,666 s nối cằm, chỉnh màu màng vây và nắp mang · 14,892 s làm dày gốc vây, hạ độ sáng đốm và hòa sắc hốc mắt. Chọn S. verrucosa, 32 cm, miệng lớn chếch lên, 13 gai trong màng lưng. Nhịp mang và vây nhỏ khi nghỉ. Qua 96 tư thế, khe ngang hai hộp bao vây ngực từ 0,5005 đơn vị, góc xoay vây trái thay đổi 0,2536 rad. 150696 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 320 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV034.json) cho độ chói trung bình trên chủ thể 104.10–107.71, tỉ lệ kênh từ 250 tối đa 0.00013. Khi khóa tâm camera, hộp bao tới 0.847 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV034 --out out/ten3
node engine/cine3d/tools/test-assets.mjs SV030 SV031 SV032 SV033 SV034 SV025 SV026 SV027 SV028 SV029 SV016 SV017 SV018 SV021 SV035
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV035

6,35 s bỏ đốm rời, nối vây với thân uốn, thêm hàm thở · 6,43 s bổ sung hàng răng trong và nâng góc máy. Mẫu 0,95 m theo moray xanh G. funebris, màu do lớp nhầy, khe mang nhỏ, không có vây chẵn. Dao động ngang gốc đuôi 0,8015 đơn vị từ cực trị tới cực trị. 50 chân răng minh họa nằm trong hàm, khe dọc giữa các chóp đối ứng từ 0,01581 qua 96 tư thế. 63360 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV035.json) cho độ chói trung bình trên chủ thể 117.61–123.15, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.788 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV035 --out out/eleven2
node engine/cine3d/tools/test-assets.mjs SV035 SV037 SV038 SV039 SV040 SV030 SV031 SV032 SV033 SV034 SV041 SV042 SV046 SV050 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV037

6,554 s dựng thân, đuôi và bốn mái chèo, phát hiện khe răng âm 0,0151 · 6,202 s thêm 12 răng khẩu cái, thu mắt, sửa chân và chiều dài răng sau, độ mở hàm. Mẫu 10 m. Đuôi dọc có thùy dưới dài hơn suy từ Prognathodon. 74 chân răng gắn trong hàm. Qua 96 tư thế, gốc đuôi quét ngang 0,3173 đơn vị, khe dọc giữa các chóp đối ứng từ 0,03049. Khoảng cách dọc thân giữa hộp bao hai cặp chi từ 0,9780. 64184 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV037.json) cho độ chói trung bình trên chủ thể 102.70–109.78, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.715 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV037 --out out/eleven2
node engine/cine3d/tools/test-assets.mjs SV035 SV037 SV038 SV039 SV040 SV030 SV031 SV032 SV033 SV034 SV041 SV042 SV046 SV050 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV038

5,586 s dựng trán rộng, hàm răng và đuôi ngang · 6,927 s giảm vằn da và bỏ mảng đỏ ở mõm · 6,8 s bo tròn mặt trước đầu. Mẫu Livyatan 14 m. Từ bản lề tới mõm xấp xỉ 21% chiều dài, đối chiếu hộp sọ khoảng 3 m. Mỗi bên 9 răng trên và 11 dưới. Kiểm 40 điểm gắn. Qua 96 tư thế gốc đuôi lên xuống 0,3229 đơn vị, khe dọc chóp răng từ 0,02964. 60620 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 320 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV038.json) cho độ chói trung bình trên chủ thể 96.93–106.46, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.753 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV038 --out out/eleven3
node engine/cine3d/tools/test-assets.mjs SV035 SV037 SV038 SV039 SV040 SV030 SV031 SV032 SV033 SV034 SV041 SV042 SV046 SV050 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV039

5,82 s nối giáp vào thân ngắn cao, thêm hai cặp lưỡi xương và làm lộ mắt · 7,599 s thu mống mắt, sửa phép đo nhận nhầm hàm trên với dưới. Dunkleosteus 3,5 m theo ước tính thân ngắn. Đuôi lệch thùy là giả định. 96 tư thế có khoảng hở dọc giữa hộp bao lưỡi xương từ 0,01528 đơn vị, hai cặp vây cách dọc thân từ 0,1898, gốc đuôi quét ngang 0,3838. 63268 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV039.json) cho độ chói trung bình trên chủ thể 94.76–101.80, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.861 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV039 --out out/eleven2
node engine/cine3d/tools/test-assets.mjs SV035 SV037 SV038 SV039 SV040 SV030 SV031 SV032 SV033 SV034 SV041 SV042 SV046 SV050 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV040

5,194 s thay cổ, mõm, chân chèo và đuôi ngắn, ghi nhận khe răng âm 0,04155 · 7,376 s thu mắt, chỉnh chân răng, độ dài răng sau và độ mở miệng. Liopleurodon 6 m. Chuyển động ngoại suy từ nghiên cứu plesiosaur khác chi. 82 chân răng trong hàm. Qua 96 tư thế đuôi dịch ngang 0,0990 đơn vị, khe dọc chóp răng từ 0,03490 và hai cặp chi cách dọc thân từ 0,3872. 60320 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV040.json) cho độ chói trung bình trên chủ thể 93.50–101.34, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.785 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV040 --out out/eleven2
node engine/cine3d/tools/test-assets.mjs SV035 SV037 SV038 SV039 SV040 SV030 SV031 SV032 SV033 SV034 SV041 SV042 SV046 SV050 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV041

8,031 s hạ vòm sọ, thay hàm và răng, tăng sải cặp chân sau. Kronosaurus 9 m. Hộp sọ chiếm khoảng 1/5 chiều dài, cổ ngắn. 70 chân răng minh họa trong hàm. Qua 96 tư thế, khe chóp đối ứng từ 0,04142 đơn vị, hai hộp bao cặp chân cách dọc thân từ 0,36962. Đuôi quét ngang tổng 0,08175. 60032 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV041.json) cho độ chói trung bình trên chủ thể 104.89–117.52, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.825 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV041 --out out/twelve1
node engine/cine3d/tools/test-assets.mjs SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV046 SV047 SV048 SV049 SV050 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV042

6,818 s dựng cổ dài uốn nhẹ và vây lệch pha, sửa trục hàm và răng sau khi test kỹ thuật cho khe âm 0,01713. Elasmosaurus 10 m. Cổ hơn nửa thân theo mẫu có 72 đốt cổ, dùng cung liên tục nghiêng tối đa 0,148 rad. Khớp mũi với cổ sai lệch dưới 0,00001 đơn vị qua 96 tư thế. 42 chân răng gắn trong hàm, khe từ 0,00503. Hai cặp chi cách dọc thân từ 0,25926. Đuôi quét ngang tổng 0,05319. 57920 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV042.json) cho độ chói trung bình trên chủ thể 109.92–115.39, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.715 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV042 --out out/twelve1
node engine/cine3d/tools/test-assets.mjs SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV046 SV047 SV048 SV049 SV050 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV043

7,119 s kéo dài mõm, hạ vây lưng, dựng hai cặp chi hẹp và đuôi bất đối xứng. Shonisaurus 15 m, minh họa hàm có răng theo phát hiện ở Nevada. Dáng vây lưng và đuôi là giả thuyết. 84 chân răng nằm trong hàm. 96 tư thế cho khe chóp từ 0,02457 đơn vị và khoảng cách dọc thân hai cặp chi từ 1,35742. Đuôi quét ngang tổng 0,21850. 66452 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV043.json) cho độ chói trung bình trên chủ thể 117.14–127.73, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.803 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV043 --out out/twelve1
node engine/cine3d/tools/test-assets.mjs SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV046 SV047 SV048 SV049 SV050 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV044

7,984 s mở rộng hốc mắt, kéo mõm, thu vây sau, uốn đầu và viền sau vây trước. Temnodontosaurus 8 m, đường kính mắt mô phỏng gần 26 cm. Đầu vây mềm có phần nhô. Tác dụng giảm ồn là giả thuyết. 118 chân răng trong hàm. Qua 96 tư thế, khe chóp từ 0,02438 đơn vị, hai cặp chi cách dọc thân từ 1,32999. Đuôi quét ngang tổng 0,27924. 67268 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV044.json) cho độ chói trung bình trên chủ thể 106.34–115.39, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.778 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV044 --out out/twelve1
node engine/cine3d/tools/test-assets.mjs SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV046 SV047 SV048 SV049 SV050 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV045

8,084 s kéo dài thân, tạo đuôi ngang nhỏ, chân sau gập có ngón, lỗ mũi và răng má có múi phụ. Basilosaurus isis 17 m. Hai chi sau tiêu giảm, mỗi bên minh họa ba ngón rõ, không đạp bơi. 44 chân răng nằm trong hàm, thêm 48 múi nhỏ. Qua 96 tư thế, khe giữa chóp chính từ 0,00739 đơn vị, đuôi quét đứng tổng 0,44409. Khe giữa hai cặp vây N/A vì chỉ có cặp vây trước. 67760 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 288 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV045.json) cho độ chói trung bình trên chủ thể 108.87–114.28, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.726 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV045 --out out/twelve1
node engine/cine3d/tools/test-assets.mjs SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV046 SV047 SV048 SV049 SV050 SV051
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV046

6,839 s mở rộng hộp sọ, hạ cổ, làm mặt ngoài răng dẹt, quạt hai cặp chi lệch pha và dời thước. Pliosaurus, mốc 10 m, tham chiếu hộp sọ dài khoảng 2,4 m. Chọn 27 răng mỗi bên hàm dưới để minh họa, không suy ra đầy đủ số răng sống từ ổ răng. 112 chân răng nằm trong hàm ở tư thế kiểm cuối. Trong 96 tư thế, khe chóp từ 0,03873 đơn vị, hai cặp chi cách dọc thân từ 0,49042. Đuôi quét ngang tổng 0,12041. 61040 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV046.json) cho độ chói trung bình trên chủ thể 104.89–115.78, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.819 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV046 --out out/thirteen1
node engine/cine3d/tools/test-assets.mjs SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV051 SV052
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV047

5,957 s đưa 117 chóp về một hàng giữa hàm dưới, vây đuôi trên dài hơn dưới · 8,788 s nối các chóp lộ bằng chân xoắn để tránh cảm giác răng rời. Helicoprion, mốc 5 m. Đối chiếu CT IMNH 37899 có vòng đường kính 23 cm với 117 chóp trên 3¼ vòng. Dựng đường xoắn tăng dần, phần lớn nằm khuất. Kích thước tương đối, thân và vây là diễn giải. Trong 96 tư thế, khe dọc tới vòm miệng từ các chóp cao hơn y = −0,17 tối thiểu 0,05827 đơn vị, hai cặp vây cách dọc thân từ 0,95584. Đuôi quét ngang tổng 0,25658. 65606 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV047.json) cho độ chói trung bình trên chủ thể 121.69–131.69, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.816 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV047 --out out/thirteen2
node engine/cine3d/tools/test-assets.mjs SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV051 SV052
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV048

6,375 s ghép mắt sát sọ, dựng nắp mang, dịch vây lưng ra sau và thêm răng nanh. Phép đo khe chóp âm −0,00301 · 7,825 s mở góc hàm tối thiểu lên 0,369 rad và kiểm lại. Xiphactinus audax, mốc 5 m, thân thoi đuôi chẻ. Cặp nanh nổi bật và hàm chếch lên. 62 chân răng nằm trong hàm ở tư thế kiểm cuối. Qua 96 tư thế, khe chóp từ 0,01414 đơn vị, hai cặp vây cách dọc thân từ 0,57141. Đuôi quét ngang tổng 0,35782. 66512 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV048.json) cho độ chói trung bình trên chủ thể 126.37–138.91, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.799 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV048 --out out/thirteen2
node engine/cine3d/tools/test-assets.mjs SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV051 SV052
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV049

6,177 s thêm gờ mai mềm, mỏ quặp, chi trước có tiết diện dày và biên độ quạt lớn hơn chi sau. Archelon, mốc 4 m, sải danh định xấp xỉ 3,7 m ở tư thế duỗi. Bề mặt da là diễn giải. Khe giữa răng N/A do mỏ không răng. Qua 96 tư thế, mỏ dưới cách mặt phẳng z = 2,446 ở gốc móc từ 0,03446 đơn vị. Hai cặp chi cách dọc thân từ 0,93284. Đuôi quét ngang tổng 0,05713. 58352 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV049.json) cho độ chói trung bình trên chủ thể 110.27–115.80, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.703 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV049 --out out/thirteen1
node engine/cine3d/tools/test-assets.mjs SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV051 SV052
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV050

5,95 s làm mõm tù, răng hình nón có chóp mòn, thêm hàng trong và đuôi đứng thùy dưới dài. Thalassotitan atrox, mốc 9 m, tham chiếu sọ khoảng 1,4 m. Mức mòn minh họa. 70 chân răng trong hàm ở tư thế kiểm cuối. Qua 96 tư thế, khe chóp từ 0,02608 đơn vị, hai cặp chi cách dọc thân từ 0,97430. Đuôi quét ngang tổng 0,38018. 65768 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV050.json) cho độ chói trung bình trên chủ thể 112.13–123.48, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.714 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV050 --out out/thirteen1
node engine/cine3d/tools/test-assets.mjs SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040 SV051 SV052
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV052

8,592 s dựng da và giáp liền dọc trục uốn, mở hàm riêng, bỏ bóng nền giả · 8,25 s thu thân, thay nhịp giáp xen kẽ, giảm phản sáng trên vảy. Leviathan theo Job 41, hàm có răng và các hàng vảy áp sát. Biên độ và màu minh họa. 96 tư thế cho hành trình ngang chóp đuôi 1,91879 đơn vị, khe chóp răng từ 0,03152. Độ chói P1–P99 trong khoảng 29,4–177,2. 93776 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV052.json) cho độ chói trung bình trên chủ thể 108.60–121.63, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.703 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV052 --out out/fourteen2
node engine/cine3d/tools/test-assets.mjs SV052 SV053 SV054 SV055 SV056 SV051 SV057 SV058 SV059 SV060 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV053

9,5 s dựng sáu cổ uốn, 12 chân, 3 cung răng mỗi đầu · 10,945 s tạo lớp đá xói, vân thân và chỉnh đèn bù · 13,513 s chỉnh gờ mắt và chiều dài răng để đọc được viền hàm. Scylla theo Odyssey XII. 18 cung với 234 răng minh họa. Qua 96 tư thế, tâm vòng cuối mỗi cổ khớp đầu trong sai số 0,00001. Khoảng cách các tâm đầu và mõm sau khi trừ đường kính bao riêng còn ít nhất 0,10013 đơn vị. Đầu thứ nhất rướn 0,33190. Độ chói P1–P99 từ 27,3 đến 178,4. 111296 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV053.json) cho độ chói trung bình trên chủ thể 81.16–90.29, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.770 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV053 --out out/fourteen3
node engine/cine3d/tools/test-assets.mjs SV052 SV053 SV054 SV055 SV056 SV051 SV057 SV058 SV059 SV060 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV054

4,546 s tạo mặt nước có độ sâu và biên mờ, đo vị trí đỉnh lưới thay cho ma trận tĩnh · 4,629 s giảm ánh gương và nhiễu dọc vách xoáy · 7,492 s phá nhịp dải bọt, thêm 387 giọt theo pha trào. Charybdis theo Odyssey XII, nén thời gian để thử hình. Qua 96 tư thế, y ở tâm đổi từ −1,27120 tới −0,24006 đơn vị. Kiểm bán kính tăng trên các tia lấy mẫu và độ trong suốt toàn mép. Độ chói P1–P99 từ 60,9 đến 215,7. 53868 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV054.json) cho độ chói trung bình trên chủ thể 91.56–110.87, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.856 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV054 --out out/fourteen3
node engine/cine3d/tools/test-assets.mjs SV052 SV053 SV054 SV055 SV056 SV051 SV057 SV058 SV059 SV060 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV055

10,118 s khép vòng rắn với đầu mút ở giữa hai hàm · 9,331 s đưa trục đuôi về giữa mõm · 11,034 s làm trơn đoạn chuyển hướng sau miệng và đo thêm tám tiết diện. Jörmungandr cuộn vòng theo Gylfaginning. Qua 96 tư thế, điểm lưng mẫu thay đổi độ cao 0,77428 đơn vị. Tia dọc từ mút đuôi chạm hai hàm ở mọi tư thế. Khe hẹp nhất kể cả mẫu quanh đầu đuôi 0,03149. Độ chói P1–P99 từ 75,8 đến 178,7. 112592 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV055.json) cho độ chói trung bình trên chủ thể 131.01–134.16, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.830 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV055 --out out/fourteen3
node engine/cine3d/tools/test-assets.mjs SV052 SV053 SV054 SV055 SV056 SV051 SV057 SV058 SV059 SV060 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV056

2,904 s dựng thân liền và hai tay bơi, dùng biến thể đuôi chẻ, lùi máy · 3,058 s bo đỉnh đầu, hạ đèn bù và đổi cung máy qua chính diện. Ningen, truyền thuyết mạng. Chọn biến thể vây đuôi theo ghi chép trên web. Qua 96 tư thế, đầu vây đuôi dịch 0,45551 đơn vị theo trục z, khoảng cách hộp bao hai tay từ 0,48089. Độ chói P1–P99 từ 82,2 đến 205,3. 26912 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV056.json) cho độ chói trung bình trên chủ thể 153.57–171.90, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.819 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV056 --out out/fourteen2
node engine/cine3d/tools/test-assets.mjs SV052 SV053 SV054 SV055 SV056 SV051 SV057 SV058 SV059 SV060 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV057

5,666 s dựng đầu trọc và vai nổi giữa bọt nước, giữ đường chân trời · 6,632 s hạ phản sáng, phá nhịp đều của các vòng sóng. Umibōzu theo tranh Nhật. Quan sát 96 tư thế cho hành trình đầu từ −0,11758 đến 0,11760 theo y, mắt mẫu cách đỉnh sóng ít nhất 0,91144 đơn vị. Độ chói P1–P99 từ 25,8 đến 225,5. 44520 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 240 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV057.json) cho độ chói trung bình trên chủ thể 108.98–117.88, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.856 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV057 --out out/fifteen2
node engine/cine3d/tools/test-assets.mjs SV057 SV058 SV059 SV060 SV061 SV052 SV053 SV054 SV055 SV056 SV051 SV062 SV063 SV064 SV065 SV066 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV058

5,995 s dựng tám tay uốn với 240 giác hút bám theo tiếp tuyến, đổi khung máy · 7,505 s giảm nhiễu ở vân da đỏ. Akkorokamui ở vịnh Uchiura. Dùng bạch tuộc Thái Bình Dương để tham chiếu giải phẫu. Chưa đối chiếu bản kể tiếng Ainu. Qua 96 tư thế, chóp tay mẫu y từ −0,15890 đến 0,82547. Khoảng hở giữa các tay từ 0,08703 đơn vị ở 28 tiết diện mẫu sau màng gốc. Độ chói P1–P99 từ 35,8 đến 185,4. 63904 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 240 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV058.json) cho độ chói trung bình trên chủ thể 91.01–98.80, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.823 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV058 --out out/fifteen2
node engine/cine3d/tools/test-assets.mjs SV057 SV058 SV059 SV060 SV061 SV052 SV053 SV054 SV055 SV056 SV051 SV062 SV063 SV064 SV065 SV066 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV059

7,406 s dựng rồng có trục uốn liền, vảy, phiến lưng, hai râu và hai hàm. Bakunawa nuốt trăng theo tư liệu Panitan. Màu lam và sừng theo tranh minh họa, vây và râu là lựa chọn tạo hình. Qua 96 tư thế, chóp đuôi x từ −1,00999 đến 1,00916, khe răng hai hàm từ 0,04083 đơn vị. Độ chói P1–P99 từ 50,2 đến 206,2. 99728 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 240 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV059.json) cho độ chói trung bình trên chủ thể 121.33–131.42, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.651 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV059 --out out/fifteen1
node engine/cine3d/tools/test-assets.mjs SV057 SV058 SV059 SV060 SV061 SV052 SV053 SV054 SV055 SV056 SV051 SV062 SV063 SV064 SV065 SV066 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV060

12,468 s thêm tám tay với 240 giác hút, khe mang và đuôi đứng, đo được khoảng hở âm −0,01323 giữa hai tay · 11,001 s giãn gốc tay, thu bề ngang và lùi điểm bắt đầu cuộn. Lusca, chọn dị bản hiện đại đầu cá mập theo hồ sơ. Bản tổng hợp về Andros có cả mực hoặc bạch tuộc và rồng. Nguồn công viên chỉ xác nhận địa điểm hố xanh. Qua 96 tư thế, chóp tay mẫu y từ −0,95252 đến −0,78760. Khe giữa các tay từ 0,07375 đơn vị ở 28 tiết diện sau gốc. Kiểm thêm tia dọc về phía bụng và hàm tại sáu vị trí mỗi tay. Độ chói P1–P99 từ 38,7 đến 182,0. 108260 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 240 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV060.json) cho độ chói trung bình trên chủ thể 103.50–122.95, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.644 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV060 --out out/fifteen2
node engine/cine3d/tools/test-assets.mjs SV057 SV058 SV059 SV060 SV061 SV052 SV053 SV054 SV055 SV056 SV051 SV062 SV063 SV064 SV065 SV066 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV061

7,34 s gắn đảo có đường bờ vào lưng cá voi, đặt chín đá bếp, dựng hàm và đuôi gập dọc. Aspidochelone theo dị bản cá voi đảo. Tia kiểm 132 đỉnh đường bờ gặp lưng và kiểm chín điểm tựa đá bếp. Qua 96 tư thế, khoảng hở vây chèo từ 1,52341 đơn vị, y đuôi từ −0,04419 đến 0,04674. Độ chói P1–P99 từ 37,8 đến 195,3. 85040 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 240 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV061.json) cho độ chói trung bình trên chủ thể 111.47–125.29, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.835 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV061 --out out/fifteen1
node engine/cine3d/tools/test-assets.mjs SV057 SV058 SV059 SV060 SV061 SV052 SV053 SV054 SV055 SV056 SV051 SV062 SV063 SV064 SV065 SV066 SV046 SV047 SV048 SV049 SV050 SV041 SV042 SV043 SV044 SV045 SV035 SV037 SV038 SV039 SV040
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV062

5,955 s dựng dáng cá voi ngửa đầu giữ miệng mở, đuôi quạt dọc · 10,037 s giảm tốc khép hàm. 96 tư thế mở hàm 0,026–1,186 rad, khe dọc trục nửa trước nhỏ nhất 0,102. P1/50/99 độ chói 28/103/213 trên vùng khác nền của 24 khung. 56912 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV062.json) cho độ chói trung bình trên chủ thể 91.92–140.31, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.884 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV062 --out out/sixteen2
node engine/cine3d/tools/test-assets.mjs SV062 SV063 SV064 SV065 SV066 SV061 SV057 SV058 SV059 SV060 SV052 SV053 SV054 SV055 SV056 SV051 SV067 SV068 SV069 SV070 SV071 SV072 SV073 SV074 SV075 SV076 SV077 SV078 SV079 SV080
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV063

8,975 s dựng vòi cuộn, tai vây, khoen má và vảy nổi, nới khung · 8,846 s thu đuôi, sửa vòi, phát hiện khe răng âm −0,0075 · 20,94 s rút ngắn răng, mở hàm. 96 tư thế, khe răng tối thiểu 0,0264. Mẫu đuôi dao động ngang −0,476 đến 0,476. P1/50/99 độ chói 52/119/187. 113464 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV063.json) cho độ chói trung bình trên chủ thể 114.75–119.70, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.782 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV063 --out out/sixteen3
node engine/cine3d/tools/test-assets.mjs SV062 SV063 SV064 SV065 SV066 SV061 SV057 SV058 SV059 SV060 SV052 SV053 SV054 SV055 SV056 SV051 SV067 SV068 SV069 SV070 SV071 SV072 SV073 SV074 SV075 SV076 SV077 SV078 SV079 SV080
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV064

8,236 s tạo thân dài liền, sừng phân nhánh, râu và vảy nổi, chỉnh máy · 19,212 s tăng khoảng hở hai hàm. 96 tư thế, khe răng từ 0,0009 lên tối thiểu 0,0211. Đuôi quét ngang −0,870 đến 0,869. P1/50/99 độ chói 40/98/200. 110960 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV064.json) cho độ chói trung bình trên chủ thể 98.79–103.10, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.729 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV064 --out out/sixteen2
node engine/cine3d/tools/test-assets.mjs SV062 SV063 SV064 SV065 SV066 SV061 SV057 SV058 SV059 SV060 SV052 SV053 SV054 SV055 SV056 SV051 SV067 SV068 SV069 SV070 SV071 SV072 SV073 SV074 SV075 SV076 SV077 SV078 SV079 SV080
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV065

6,182 s dựng lại áo, tóc, cánh tay có khớp, đầu xoay, đuôi vảy chẻ hai thùy uốn dọc. 96 tư thế, biên độ mẫu đuôi theo chiều đứng −0,274 đến 0,413. Khe nhỏ nhất giữa bàn tay và áo 0,639. P1/50/99 độ chói 16/87/191. 57956 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV065.json) cho độ chói trung bình trên chủ thể 81.45–101.67, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.819 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV065 --out out/sixteen1
node engine/cine3d/tools/test-assets.mjs SV062 SV063 SV064 SV065 SV066 SV061 SV057 SV058 SV059 SV060 SV052 SV053 SV054 SV055 SV056 SV051 SV067 SV068 SV069 SV070 SV071 SV072 SV073 SV074 SV075 SV076 SV077 SV078 SV079 SV080
node engine/cine3d/ocean/test-ocean.mjs
```

### QA SV066

14,095 s uốn đuôi lệch pha cho 22 con, chỉnh máy và ánh sáng · 9,388 s thêm cận một cá thể · 14,331 s sửa mõm nhô, mắt, họng, vảy và nắp mang. 96 tư thế × 231 cặp, khoảng cách nhỏ nhất giữa hộp bao trong hệ đàn 0,0964. Góc đổi hướng −0,211 đến 0,290 rad. P1/50/99 độ chói 52/122/201. 125136 tam giác. Đã xem đoạn thử liên tiếp 24 khung ở chiều rộng 256 px và soi PNG gốc 0/12/23. [Đo riêng 48 khung](../previews/SV066.json) cho độ chói trung bình trên chủ thể 113.75–125.55, tỉ lệ kênh từ 250 tối đa 0.00000. Khi khóa tâm camera, hộp bao tới 0.854 từ tâm tới biên chuẩn hóa.

```sh
CINE3D_CHROMIUM=/usr/bin/chromium node engine/cine3d/tools/asset_preview.mjs --motion --clip SV066 --out out/sixteen3
node engine/cine3d/tools/test-assets.mjs SV062 SV063 SV064 SV065 SV066 SV061 SV057 SV058 SV059 SV060 SV052 SV053 SV054 SV055 SV056 SV051 SV067 SV068 SV069 SV070 SV071 SV072 SV073 SV074 SV075 SV076 SV077 SV078 SV079 SV080
node engine/cine3d/ocean/test-ocean.mjs
```
