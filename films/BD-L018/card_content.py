import json
content=json.loads(r'''{
  "card_ident": [
    "Ốc chân vảy",
    "hero0",
    [
      "Chrysomallon squamiferum",
      "Động vật thân mềm hiện sinh",
      "Vỏ cuộn và chân mang nhiều vảy"
    ],
    "Nguồn: Chen et al. 2015; Sun et al. 2020"
  ],
  "card_discovery": [
    "Ba mốc phát hiện",
    "diagram_history",
    [
      "2001: phát hiện tại Kairei",
      "2003: báo cáo vảy chứa sulfua sắt",
      "2015: mô tả chính thức"
    ],
    "Nguồn: University Museum, Tokyo; Chen et al. 2015"
  ],
  "card_depth": [
    "Mẫu vật ở 2.780 mét",
    "diagram_depth",
    [
      "Mẫu paratype tại Đại học Tokyo",
      "Không phải giới hạn độ sâu của loài",
      "Ánh sáng trong CGI là ánh sáng nhân tạo"
    ],
    "Nguồn: University Museum, Tokyo — B14"
  ],
  "card_body": [
    "Vỏ và chân",
    "scale1",
    [
      "Vỏ cuộn chứa canxi cacbonat",
      "Vảy ngoài chân: nền hữu cơ chứa chitin",
      "CGI không phải phép đo mẫu vật"
    ],
    "Nguồn: Scaly-foot Snail genome, 2020"
  ],
  "card_fold": [
    "Cấu trúc phòng vệ",
    "diagram_fold",
    [
      "Nắp vỏ giảm phát triển ở cá thể trưởng thành",
      "Chân có vảy có thể gấp vào vùng mở",
      "Không chứng minh vảy chỉ có chức năng phòng vệ"
    ],
    "Nguồn: University Museum, Tokyo — B14"
  ],
  "card_vent": [
    "Miệng phun thủy nhiệt",
    "vent2",
    [
      "Chất lưu giàu khoáng và nước biển",
      "Cột hạt khoáng không phải lửa",
      "Điều kiện nhiệt độ thay đổi trong vùng pha trộn"
    ],
    "Nguồn: NOAA PMEL NeMO"
  ],
  "card_flow": [
    "Chất lưu và vùng pha trộn",
    "diagram_flow",
    [
      "Nguồn sulfua từ chất lưu",
      "Oxy từ nước biển xung quanh",
      "Không mô phỏng trường nhiệt thực tế"
    ],
    "Nguồn: NOAA PMEL; Chen et al. 2015"
  ],
  "card_layers": [
    "Ba lớp vỏ trong mẫu Kairei",
    "diagram_layers",
    [
      "Ngoài: khoáng sulfua sắt",
      "Giữa: lớp hữu cơ mềm hơn",
      "Trong: lớp vỏ khoáng chứa canxi"
    ],
    "Nguồn: Yao et al. 2010, PNAS 107:987–992"
  ],
  "card_mechanics": [
    "Không phải áo giáp bất hoại",
    "diagram_mech",
    [
      "Thí nghiệm ép và mô hình tính toán",
      "Tiêu tán năng lượng; đổi đường lan vết nứt",
      "Không phải quan sát một cuộc tấn công dưới biển"
    ],
    "Nguồn: Yao et al. 2010"
  ],
  "card_iron": [
    "Quá trình tạo khoáng trong vảy",
    "diagram_iron",
    [
      "Ốc đưa lưu huỳnh vào cấu trúc vảy",
      "Ion sắt từ chất lưu khuếch tán vào",
      "Các hạt sulfua sắt hình thành"
    ],
    "Nguồn: Okada et al. 2019, PNAS"
  ],
  "card_experiment": [
    "Thử nghiệm môi trường tự nhiên",
    "diagram_experiment",
    [
      "Vảy sáng từ quần thể khác",
      "Ủ trong môi trường Kairei",
      "Bằng chứng sắt đến từ môi trường"
    ],
    "Nguồn: Okada et al. 2019"
  ],
  "card_color": [
    "Ba dạng màu đã được ghi nhận",
    "diagram_color",
    [
      "Kairei: vỏ và vảy sẫm",
      "Solitaire: dạng sáng",
      "Longqi: vỏ nâu, vảy sẫm"
    ],
    "Nguồn: Frontiers in Marine Science, 2021"
  ],
  "card_compare": [
    "Vảy không đồng nghĩa với sắt",
    "scale2",
    [
      "Vảy có nền hữu cơ",
      "Lớp khoáng phụ thuộc môi trường",
      "CGI chỉ minh họa dạng sẫm"
    ],
    "Nguồn: Chen et al. 2015; Okada et al. 2019"
  ],
  "card_symbiosis": [
    "Vi khuẩn bên trong cơ thể",
    "diagram_symbio",
    [
      "Tuyến thực quản chứa vi khuẩn cộng sinh",
      "Ốc phụ thuộc dinh dưỡng từ vi khuẩn",
      "Sơ đồ chức năng, không định vị cơ quan"
    ],
    "Nguồn: Chen et al. 2015, Frontiers in Zoology"
  ],
  "card_chemo": [
    "Hóa tổng hợp",
    "diagram_chemo",
    [
      "Khai thác năng lượng hóa học",
      "Vi khuẩn tạo chất hữu cơ",
      "Không cần ánh sáng mặt trời"
    ],
    "Nguồn: Chen et al. 2015; NOAA PMEL"
  ],
  "card_heart": [
    "Phức hợp tim lớn",
    "diagram_heart",
    [
      "Auricle + ventricle khoảng 4% thể tích",
      "Kết quả từ mẫu giải phẫu tái dựng",
      "Tỷ lệ thể tích, không phải khối lượng"
    ],
    "Nguồn: Chen et al. 2015, Frontiers in Zoology"
  ],
  "card_circulation": [
    "Vận chuyển chất cho cộng sinh",
    "diagram_circ",
    [
      "Mang lớn và hệ tuần hoàn phát triển",
      "Tuyến thực quản chứa vi khuẩn",
      "Giả thuyết chức năng: cấp oxy / sulfua"
    ],
    "Nguồn: Chen et al. 2015"
  ],
  "card_conserve": [
    "Đánh giá IUCN năm 2019",
    "diagram_conserve",
    [
      "Mức Endangered (EN)",
      "Sinh cảnh miệng phun đặc thù",
      "Rủi ro tiềm tàng do khai khoáng biển sâu"
    ],
    "Nguồn: IUCN fact sheet; Australian Museum, 2019"
  ],
  "card_limits": [
    "Giáp tốt không thay thế sinh cảnh",
    "habitat0",
    [
      "Chưa biết đầy đủ về phân tán ấu trùng",
      "Số địa điểm đã biết có thể thay đổi",
      "Không suy diễn khả năng phục hồi chắc chắn"
    ],
    "Nguồn: IUCN; Australian Museum, 2019"
  ],
  "card_sources": [
    "Nguồn nghiên cứu chính",
    "diagram_sources",
    [
      "Cơ học vỏ, giải phẫu, khoáng hóa",
      "Nguồn và phương pháp ghi trong research",
      "CGI minh họa, không phải tư liệu thực địa"
    ],
    "Nguồn DOI và bảo tàng trong SEO/hồ sơ nghiên cứu"
  ]
}''')
