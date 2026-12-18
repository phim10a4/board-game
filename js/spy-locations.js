/* =====================================================================
 *  ĐỊA ĐIỂM CHO "AI LÀ ĐIỆP VIÊN?"
 *  Mỗi dòng: "Tên địa điểm: vai 1, vai 2, ..." (dân thường được chia ngẫu nhiên 1 vai)
 *  Thêm địa điểm mới: thêm một dòng. Tên địa điểm không được trùng.
 * ===================================================================== */
const SPY_LOCATIONS_TEXT = `
Bệnh viện: Bác sĩ, Y tá, Bệnh nhân, Người nhà, Bảo vệ, Dược sĩ, Lao công, Người bán cơm
Trường học: Giáo viên, Học sinh, Hiệu trưởng, Bảo vệ, Lao công, Phụ huynh, Cô căng tin, Học sinh cá biệt
Sân bay: Phi công, Tiếp viên, Hành khách, Hải quan, Nhân viên check-in, Bảo vệ, Người đón khách, Nhân viên kéo hành lý
Siêu thị: Thu ngân, Khách hàng, Bảo vệ, Nhân viên kho, Quản lý, Nhân viên mời ăn thử, Người xếp hàng lên kệ, Trẻ con đòi quà
Rạp chiếu phim: Khán giả, Nhân viên soát vé, Người bán bỏng ngô, Cặp đôi, Kỹ thuật viên, Người đến muộn, Trẻ con, Quản lý rạp
Bãi biển: Du khách, Cứu hộ, Người bán dạo, Ngư dân, Trẻ con, Nhiếp ảnh gia, Người tắm nắng, Người cho thuê ghế
Đám cưới: Cô dâu, Chú rể, MC, Khách mời, Bố mẹ cô dâu, Phục vụ, Thợ chụp ảnh, Ban nhạc
Quán karaoke: Khách hát, Phục vụ, Người giữ micro mãi, Người say, Thu ngân, Nhân viên kỹ thuật, Người hát dở, Bảo vệ
Tàu hỏa: Hành khách, Nhân viên soát vé, Người bán đồ ăn, Lái tàu, Trẻ con, Trưởng tàu, Người ngủ giường tầng trên, Du khách nước ngoài
Chợ: Người bán cá, Người bán rau, Bà nội trợ, Người giữ xe, Khách du lịch, Người bán thịt, Ban quản lý chợ, Người khuân vác
Phòng gym: Huấn luyện viên, Người tập lâu năm, Lễ tân, Người mới tập, Vận động viên, Người tập yoga, Người chỉ đến chụp ảnh, Nhân viên bán gói tập
Ngân hàng: Giao dịch viên, Bảo vệ, Khách hàng, Giám đốc chi nhánh, Kẻ cướp, Nhân viên tín dụng, Người rút tiền ATM, Lễ tân
Đồn công an: Công an, Nghi phạm, Người báo án, Luật sư, Nhân chứng, Trưởng đồn, Người mất xe, Người làm căn cước
Nhà hàng sang trọng: Đầu bếp, Phục vụ, Thực khách, Quản lý, Nhạc công, Người pha rượu, Cặp đôi cầu hôn, Bảo vệ
Quán phở: Chủ quán, Khách quen, Người rửa bát, Shipper, Khách du lịch, Người thái thịt, Người bán quẩy, Khách ăn sáng vội
Công viên nước: Cứu hộ, Trẻ con, Phụ huynh, Người bán vé, Du khách, Nhân viên trượt máng, Người bán kem, Người tắm nắng
Sở thú: Người chăm thú, Bác sĩ thú y, Du khách, Trẻ con, Người bán vé, Người bán bóng bay, Nhân viên vệ sinh, Nhiếp ảnh gia
Tiệm cắt tóc: Thợ cắt tóc, Khách, Người gội đầu, Người chờ đến lượt, Thợ nhuộm, Chủ tiệm, Người cạo râu, Trẻ con khóc
Chùa: Nhà sư, Phật tử, Du khách, Người bán hương, Người xin xăm, Sư trụ trì, Người ăn chay, Người dọn chùa
Nhà thờ: Linh mục, Giáo dân, Ca đoàn, Du khách, Cô dâu, Chú rể, Người kéo chuông, Người dọn nhà thờ
Tàu ngầm: Thuyền trưởng, Thủy thủ, Kỹ sư, Đầu bếp, Người trực sonar, Lính thủy, Bác sĩ tàu, Thợ máy
Trạm vũ trụ: Phi hành gia, Kỹ sư, Nhà khoa học, Người ngoài hành tinh, Chỉ huy, Bác sĩ, Kỹ thuật viên liên lạc, Khách du lịch vũ trụ
Rạp xiếc: Chú hề, Ảo thuật gia, Người huấn luyện thú, Khán giả, Diễn viên nhào lộn, Người đi dây, Ông bầu, Người bán vé
Sân vận động: Cầu thủ, Trọng tài, Cổ động viên, Bình luận viên, Người bán nước, Huấn luyện viên, Bảo vệ, Phóng viên
Phim trường: Đạo diễn, Diễn viên, Quay phim, Thợ trang điểm, Diễn viên đóng thế, Biên kịch, Diễn viên quần chúng, Nhà sản xuất
Khách sạn 5 sao: Lễ tân, Khách, Nhân viên buồng phòng, Người xách hành lý, Quản lý, Đầu bếp, Bảo vệ, Khách nước ngoài
Bến xe: Tài xế, Hành khách, Người bán vé, Xe ôm, Người bán đồ ăn, Phụ xe, Bảo vệ, Người chờ đón
Cây xăng: Nhân viên bơm xăng, Tài xế ô tô, Thu ngân, Người đi xe máy, Người rửa xe, Quản lý cây xăng, Người hỏi đường, Người đổ nhầm xăng
Quán cà phê: Pha chế, Khách ngồi làm việc, Cặp đôi, Chủ quán, Người chơi guitar, Phục vụ, Khách quen, Người hẹn hò lần đầu
Thư viện: Thủ thư, Sinh viên, Người đọc báo, Bảo vệ, Học sinh ôn thi, Người ngủ gật, Nhà nghiên cứu, Nhân viên sắp xếp sách
Bảo tàng: Hướng dẫn viên, Du khách, Bảo vệ, Học sinh, Nhà sử học, Nhà khảo cổ, Người bán vé, Họa sĩ vẽ ký họa
Công trường: Kỹ sư, Công nhân, Kiến trúc sư, Bảo vệ, Tài xế xe ben, Chỉ huy trưởng, Thợ hàn, Người giao vật liệu
Nông trại: Nông dân, Người vắt sữa bò, Khách tham quan, Người chăn vịt, Bác sĩ thú y, Chủ trang trại, Trẻ con, Người lái máy cày
Tàu du lịch: Thuyền trưởng, Du khách, Phục vụ, Ca sĩ, Đầu bếp, Hướng dẫn viên, Thủy thủ, Cặp đôi tuần trăng mật
Đảo hoang: Người sống sót, Thổ dân, Cướp biển, Nhà thám hiểm, Phi công rơi máy bay, Người đi tìm kho báu, Nhà khoa học, Đội cứu hộ
Lâu đài cổ: Vua, Hoàng hậu, Hiệp sĩ, Người hầu, Hồn ma, Công chúa, Phù thủy, Người gác cổng
Tàu cướp biển: Thuyền trưởng, Thủy thủ, Tù binh, Đầu bếp, Người canh gác, Thuyền phó, Người giữ bản đồ, Thợ mộc
Trường quay truyền hình: MC, Khách mời, Quay phim, Đạo diễn, Khán giả, Biên tập viên, Thợ trang điểm, Ca sĩ
Phòng khám nha khoa: Nha sĩ, Bệnh nhân, Y tá, Lễ tân, Đứa trẻ sợ hãi, Phụ huynh, Kỹ thuật viên chụp X-quang, Người niềng răng
Trường mẫu giáo: Cô giáo, Em bé, Phụ huynh, Cô nuôi, Bảo vệ, Hiệu trưởng, Bác lao công, Em bé khóc nhè
Quán bar: DJ, Bartender, Bảo vệ, Khách nhảy, Người say, Ca sĩ, Phục vụ, Người tổ chức sinh nhật
Văn phòng công ty: Giám đốc, Nhân viên, Thực tập sinh, Kế toán, Lễ tân, Trưởng phòng, IT, Bảo vệ
Phòng thi: Thí sinh, Giám thị, Thí sinh quay cóp, Thanh tra, Thí sinh đến muộn, Thí sinh ngủ gật, Phụ huynh đứng ngoài, Bảo vệ
Tiệm vàng: Chủ tiệm, Khách mua, Bảo vệ, Thợ kim hoàn, Thợ đánh bóng, Người bán vàng, Cô dâu tương lai, Nhân viên thu ngân
Hội chợ Tết: Người bán hàng, Người chơi lô tô, Trẻ con, Người múa lân, Khách tham quan, Người bán bóng bay, Ông đồ cho chữ, Bảo vệ
Đám giỗ: Chủ nhà, Họ hàng xa, Trẻ con, Người nấu cỗ, Ông bà cụ, Con rể, Người thắp hương, Khách quen
Phòng cấp cứu: Bác sĩ, Y tá, Bệnh nhân, Tài xế cấp cứu, Người nhà, Bảo vệ, Bác sĩ trực đêm, Người bị tai nạn
Xe khách đường dài: Tài xế, Phụ xe, Hành khách say xe, Hành khách ngủ gật, Người bán đồ ăn ở trạm dừng, Du khách balo, Người say ngủ, Cụ già
Homestay Đà Lạt: Chủ nhà, Khách phượt, Cặp đôi, Người chụp ảnh, Nhóm bạn đi chơi, Người nấu lẩu, Người đốt lửa trại, Nhân viên dọn phòng
Quán nhậu vỉa hè: Khách nhậu, Chủ quán, Người bán lạc rang, Người say, Người hát rong, Người nướng mực, Phục vụ, Người trả tiền
Tiệm net: Game thủ, Chủ quán, Học sinh trốn học, Người bán mì tôm, Người chơi xuyên đêm, Người dọn máy, Người in tài liệu, Phụ huynh đi tìm con
Phòng trọ sinh viên: Sinh viên, Chủ trọ, Bạn cùng phòng, Shipper, Bạn gái của bạn cùng phòng, Người nấu mì, Người sửa điện, Hàng xóm
Lớp học online: Giáo viên, Học sinh tắt camera, Phụ huynh, Học sinh rớt mạng, Trợ giảng, Học sinh giơ tay, Em bé chạy qua màn hình, Học sinh quên tắt mic
Spa: Kỹ thuật viên, Khách, Lễ tân, Chủ spa, Khách nam, Người làm nail, Cô dâu chuẩn bị cưới, Quản lý
Bể bơi: Cứu hộ, Người học bơi, Huấn luyện viên, Trẻ con, Người bán vé, Người tắm nắng, Vận động viên, Người sợ nước
Ga tàu điện ngầm: Hành khách, Nhân viên an ninh, Người bán vé, Du khách lạc đường, Lái tàu, Lao công, Người đi làm sớm, Nghệ sĩ đường phố
Trạm cứu hỏa: Lính cứu hỏa, Chỉ huy, Tài xế xe cứu hỏa, Người báo cháy, Lính mới, Người trực tổng đài, Thợ lặn cứu hộ, Chó nghiệp vụ
Đồn biên phòng: Bộ đội biên phòng, Chỉ huy đồn, Người dân bản, Kẻ buôn lậu, Chó nghiệp vụ, Người đưa thư, Nhà báo, Khách du lịch lạc đường
Tiệm bánh mì: Thợ làm bánh, Chủ tiệm, Khách mua sáng, Shipper, Người giao bột, Học sinh, Người bán pate, Khách nước ngoài
Phòng họp Quốc hội: Đại biểu, Phóng viên, Thư ký, Bảo vệ, Người phiên dịch, Chủ tọa, Kỹ thuật âm thanh, Khách tham quan
Đám ma: Người nhà, Thầy cúng, Ban nhạc kèn, Khách viếng, Người nấu cỗ, Trẻ con, Hàng xóm, Người chụp ảnh
Rừng quốc gia: Kiểm lâm, Nhà nghiên cứu, Người đi trekking, Hướng dẫn viên, Người đốn gỗ lậu, Nhiếp ảnh gia, Người dân tộc, Đội cứu hộ
Hang động: Nhà thám hiểm, Hướng dẫn viên, Du khách, Nhà địa chất, Người chèo thuyền, Nhiếp ảnh gia, Người bán vé, Kẻ đi lạc
Sân golf: Golf thủ, Caddie, Người chăm cỏ, Doanh nhân, Huấn luyện viên, Người lái xe điện, Phục vụ, Khách mới tập
Trại hè: Trưởng trại, Học sinh, Huấn luyện viên, Đầu bếp, Y tá, Học sinh nhớ nhà, Người tổ chức trò chơi, Bảo vệ
Ruộng lúa mùa gặt: Nông dân, Người lái máy gặt, Trẻ con, Người mang cơm, Thương lái, Người phơi lúa, Nhiếp ảnh gia, Người chăn trâu
Làng chài: Ngư dân, Vợ ngư dân, Người bán cá, Thợ sửa lưới, Trẻ con, Thương lái, Du khách, Người đóng thuyền
Nhà tù: Quản giáo, Phạm nhân, Luật sư, Người thăm nuôi, Bác sĩ, Đầu bếp, Phạm nhân mới, Giám đốc trại
Tòa án: Thẩm phán, Luật sư, Bị cáo, Nhân chứng, Thư ký, Công an, Người dự khán, Nhà báo
Bưu điện: Nhân viên bưu điện, Người gửi hàng, Người nhận thư, Shipper, Bảo vệ, Người dán tem, Người hỏi đường, Chủ shop online
Tiệm sửa xe máy: Thợ sửa xe, Chủ tiệm, Khách xe hỏng, Thợ học việc, Người bán phụ tùng, Người vá săm, Khách chờ, Người rửa xe
Hồ bơi khách sạn: Cứu hộ, Khách nghỉ dưỡng, Phục vụ quầy bar, Trẻ con, Người tắm nắng, Nhân viên dọn dẹp, Cặp đôi, Huấn luyện viên bơi
Phòng livestream bán hàng: Người livestream, Trợ lý, Quay phim, Người đóng gói, Chủ shop, Người mẫu, Người trả lời bình luận, Shipper
Cửa hàng tiện lợi: Thu ngân, Khách mua mì, Học sinh, Shipper, Quản lý ca, Người xếp hàng lên kệ, Người say, Bảo vệ
Bến phà: Người lái phà, Người bán vé, Người đi xe máy, Người bán bánh, Tài xế xe tải, Du khách, Người bán vé số, Cảnh sát giao thông
Lễ hội đền: Thủ từ, Người đi lễ, Người bán vàng mã, Đội múa rồng, Du khách, Người xin chữ, Ban tổ chức, Người bán đồ chơi
Show thực tế truyền hình: Thí sinh, Giám khảo, MC, Đạo diễn, Quay phim, Khán giả, Người hâm mộ, Thợ trang điểm
Concert ca nhạc: Ca sĩ, Fan cuồng, Bảo vệ, Kỹ thuật âm thanh, Vũ công, Người bán lightstick, Quản lý ca sĩ, Phóng viên
Studio chụp ảnh cưới: Nhiếp ảnh gia, Cô dâu, Chú rể, Thợ trang điểm, Người chỉnh váy, Chủ studio, Trợ lý ánh sáng, Phụ huynh
Phòng thí nghiệm: Nhà khoa học, Trợ lý nghiên cứu, Sinh viên, Bảo vệ, Chuột bạch, Thanh tra, Kỹ thuật viên, Giáo sư
Nhà máy: Công nhân, Quản đốc, Kỹ sư, Bảo vệ, Tài xế xe nâng, Kiểm tra chất lượng, Đầu bếp căng tin, Công nhân mới
Giàn khoan dầu: Kỹ sư, Công nhân khoan, Đầu bếp, Bác sĩ, Phi công trực thăng, Giám sát, Thợ lặn, Nhân viên an toàn
Tàu hỏa tốc hành Bắc Nam: Hành khách, Nhân viên toa, Người bán xe đẩy, Trưởng tàu, Cụ già, Sinh viên về quê, Du khách balo, Lái tàu
Khu vui chơi trong trung tâm thương mại: Trẻ con, Phụ huynh, Nhân viên đổi xu, Người gắp thú, Bảo vệ, Người bán bắp rang, Game thủ, Nhân viên kỹ thuật
Siêu xe triển lãm: Người mẫu, Nhân viên bán xe, Đại gia, Nhiếp ảnh gia, Bảo vệ, Người xem chụp ảnh, Phóng viên, Giám đốc showroom
Phòng cưới: Cô dâu, Chú rể, Mẹ chồng, Bạn thân cô dâu, Thợ trang điểm, Người trang trí, Phù dâu, Nhiếp ảnh gia
Câu lạc bộ võ thuật: Võ sư, Học viên, Học viên mới, Trọng tài, Phụ huynh, Vận động viên thi đấu, Lễ tân, Bác sĩ thể thao
Sân bóng mini: Cầu thủ phủi, Chủ sân, Trọng tài, Người bán nước, Thủ môn, Cổ động viên, Người đặt kèo, Người nhặt bóng
Trường lái xe: Thầy dạy lái, Học viên, Học viên run tay, Người chấm thi, Bảo vệ, Lễ tân, Người bán hồ sơ, Thợ sửa xe
Tiệm xăm: Thợ xăm, Khách xăm lần đầu, Chủ tiệm, Người xỏ khuyên, Người đi cùng, Lễ tân, Thợ học việc, Khách xóa hình xăm
Viện dưỡng lão: Cụ ông, Cụ bà, Điều dưỡng, Bác sĩ, Con cháu đến thăm, Đầu bếp, Tình nguyện viên, Quản lý
Đường hầm bí mật: Kẻ đào tẩu, Kẻ trộm, Lính gác, Nhà khảo cổ, Người lạc đường, Thợ mỏ, Hồn ma, Nhà báo điều tra
Căn cứ quân sự: Đại tá, Binh nhì, Lính gác, Bác sĩ quân y, Đầu bếp, Phi công, Lính thông tin, Lính mới
Phi thuyền người ngoài hành tinh: Người ngoài hành tinh, Con người bị bắt cóc, Thuyền trưởng, Nhà khoa học, Robot, Phi công, Lính gác, Kẻ trốn vé
Thị trấn miền Tây sông nước: Người bán trái cây trên ghe, Du khách, Người chèo xuồng, Ngư dân, Người làm kẹo dừa, Trẻ con, Hướng dẫn viên, Người hát đờn ca tài tử
Phố cổ Hội An: Người bán đèn lồng, Du khách, Thợ may, Người chèo thuyền, Người bán cao lầu, Nhiếp ảnh gia, Hướng dẫn viên, Người bán bánh mì
Đỉnh Fansipan: Người leo núi, Porter, Hướng dẫn viên, Nhân viên cáp treo, Du khách, Nhiếp ảnh gia, Người bán đồ ăn, Người dân tộc
Chợ nổi Cái Răng: Người bán trái cây, Du khách, Người chèo thuyền, Người bán hủ tiếu, Thương lái, Nhiếp ảnh gia, Trẻ con, Hướng dẫn viên
Văn phòng công chứng: Công chứng viên, Người mua nhà, Người bán nhà, Môi giới, Thư ký, Luật sư, Người làm chứng, Bảo vệ
Tiệc sinh nhật: Nhân vật chính, Khách mời, Người cầm bánh, Trẻ con, Người chụp ảnh, Bố mẹ, Người tổ chức tiệc, Chú hề
`;
