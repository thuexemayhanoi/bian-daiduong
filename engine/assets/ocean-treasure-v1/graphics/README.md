# Đồ họa lịch sử — Ocean Treasure Asset Pack V1

15 thiết kế vector tự vẽ (DH801–DH815), ba thiết kế riêng cho từng phim. PNG sRGB 1280×720 là bản xem trước và cũng là texture. Không có ảnh, font nhúng, trích trang sách, bản sao hiện vật hay tư liệu phim của bên thứ ba; các URL chỉ để tham chiếu. Đường bờ chỉ là sơ đồ khu vực, không có tọa độ, đường tìm kiếm hoặc điểm nghi xác tàu chưa xác nhận. Hồ sơ La Buse không chứa mã thật, bản sao mật thư hay phương pháp giải. “Minh họa” không đồng nghĩa bằng chứng trực tiếp.

| ID | Mục |
|---|---|
| DH801–803 | Merchant Royal: sơ đồ Land’s End, mốc hồ sơ 1641, phân biệt ước tính và giá trị kiểm kê |
| DH804–806 | Flor de la Mar: sơ đồ eo, hành trình theo hồ sơ, giới hạn của hình mô hình |
| DH807–809 | La Buse: sơ đồ Réunion, hai mốc tiểu sử, phân tầng hồ sơ/giai thoại |
| DH810–812 | El Juncal: sơ đồ ba địa danh, tri thức về hồ sơ hợp tác, sơ đồ nguyên tắc khảo cổ |
| DH813–815 | Blackbeard: sơ đồ hai khu vực, lịch sử đổi tên, chuông năm 1705 và vật chứng |

## Nhập vào Cine3D

Giữ nguyên hệ tọa độ và tỉ lệ 16:9, cấp cho camera orthographic hoặc compositing sau render. Từ một stage nằm ở `films/<id>/stage.html`:

```js
import { build, previewURL } from '../../engine/assets/ocean-treasure-v1/graphics/assets.mjs';
// THREE là module Three.js đang dùng trong stage Cine3D.
const tex = await new THREE.TextureLoader().loadAsync(previewURL('DH813'));
const card = build(THREE, 'DH813', tex);
scene.add(card);
```

Plane 16×9; scale theo scene, hướng về camera, cấp khoảng trống phụ đề. Vật liệu unlit, sRGB, không tone map để giữ màu chữ. Với cảnh lịch sử phải giữ nhãn trên SVG và lời dẫn phải phân biệt nguồn, suy luận và minh họa. Chuyển động mẫu dùng chuyển vị camera, không nói rằng các sơ đồ tĩnh là vật thể rigged. Ưu tiên màn hình và chữ trước chuyển động mạnh.

## Build và QA

```bash
python generate.py                     # Inkscape CLI, DejaVu Sans, Pillow
node test-render.mjs /path/to/node_modules /path/to/chromium
```

**DRAFT PASS 3/10**: soát bố cục hình thể/silhouette, tỉ lệ 16:9 (bản đồ cố ý không theo tỉ lệ địa lý), texture sRGB unlit, độ tương phản sáng chữ, vùng cắt và chuyển động camera nhẹ; 15 ảnh CPU thực tế và 45 khung tích hợp Three.js/SwiftShader, đo đọc ngược pixel, nhận dạng 15 bảng khác nhau và lỗi GL bằng 0. Chi tiết lịch sử, tỉ lệ hình thể minh họa, vùng an toàn phụ đề di động và soát biên tập ở kích thước phim chưa duyệt. QA đồ họa tĩnh không đánh giá rig hay âm thanh. Kết quả từng mẫu nằm trong `qa-render.json`; thời gian raster + ghi PNG từng mẫu nằm trong `matrix.json`, thời gian tích hợp riêng nằm trong báo cáo, không cộng thành thời gian thực do raster song song. V2 kiểm chữ trên điện thoại và nhãn nguồn cùng biên tập; V3 polish đồ họa/chuyển cảnh; V4 duyệt lịch sử và trình chiếu hoàn chỉnh. Không phải QA cuối phim.
