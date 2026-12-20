# Depth chart · still QA (Đại Dương)

Mượn ý của Explainer Video: một nhãn chính cho mỗi điểm, tách ô thông tin khỏi hình và kiểm 16:9/9:16. Không lấy mẫu, logo hoặc video của upstream. Bảng PNG CPU minh họa các tầng theo [NOAA Ocean Exploration](https://oceanexplorer.noaa.gov/ocean-fact/light-distributed/) bằng thang sâu tuyến tính. 11.000 m là giới hạn minh họa của biểu đồ, không phải độ sâu đo của một địa điểm. Giữ nguyên mã tài sản/Matrix; không sửa camera Cine3D, không render phim hay xuất bản.

```sh
python3 engine/cine3d/tools/test_depth_chart.py
python3 engine/cine3d/tools/render_depth_chart.py --aspect 16:9 --depth 1000 --out /tmp/depth-wide.png
python3 engine/cine3d/tools/render_depth_chart.py --aspect 9:16 --depth 6000 --out /tmp/depth-tall.png
```

Cần Pillow và phông DejaVu Sans. Công cụ đo bounding box chữ thật, báo lỗi nếu tràn vùng an toàn hoặc chồng chữ nhau. Khi dùng làm chèn cảnh, gọi công cụ với mốc cần kể và bố trí ảnh này như một insert riêng; không đặt phụ đề vào vùng nhãn. Không coi đây là QA toàn bộ engine.

Đối chiếu thêm: [NOAA Ocean Service](https://oceanservice.noaa.gov/facts/light_travel.html). Ảnh đã xem: [16:9](depth-wide.jpg), [9:16](depth-tall.jpg).
