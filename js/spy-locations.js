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
Tiệc sinh nhật: Nhân vật chính, Khách mời, Người cầm bánh, Trẻ con, Người chụp ảnh, Bố mẹ, Người tổ chức tiệc, Chú hề
`;
