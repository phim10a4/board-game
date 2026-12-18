/* =====================================================================
 *  BỘ TỪ MẶC ĐỊNH
 *  - Undercover: mỗi dòng "Từ A | Từ B" (hai từ gần giống nhau).
 *  - Heads Up: tự lấy tất cả từ ở các chủ đề Undercover + các chủ đề riêng bên dưới.
 *  Sửa/thêm được ngay trong app (màn "Bộ từ"); file này chỉ là bản gốc.
 * ===================================================================== */

const DEFAULT_UNDERCOVER_TOPICS = [
  { name: 'Món ăn Việt', pairs: `
Phở | Bún bò Huế
Bánh mì | Bánh bao
Bánh chưng | Bánh tét
Chả giò | Gỏi cuốn
Cơm tấm | Cơm gà
Bún chả | Bún thịt nướng
Bánh xèo | Bánh khọt
Hủ tiếu | Mì Quảng
Xôi | Cơm nắm
Cháo | Súp
Bánh cuốn | Bánh ướt
Lẩu thái | Lẩu mắm
Gà rán | Gà nướng
Trứng vịt lộn | Trứng gà luộc
Bò bía | Bò lá lốt
Canh chua | Canh cua
Bánh đúc | Bánh giò
Ốc luộc | Nghêu hấp
Bánh tráng trộn | Bánh tráng nướng
Thịt kho | Cá kho` },

  { name: 'Ăn vặt & món nước ngoài', pairs: `
Pizza | Bánh mì kẹp
Hamburger | Sandwich
Sushi | Kimbap
Mì Ý | Mì xào
Kem | Sữa chua
Chè | Tào phớ
Bánh flan | Rau câu
Khoai tây chiên | Snack
Bỏng ngô | Kẹo bông
Socola | Kẹo dẻo
Bánh kem | Bánh bông lan
Tokbokki | Xúc xích chiên
Bánh trung thu | Bánh dẻo
Hạt dưa | Hạt hướng dương
Mứt dừa | Kẹo lạc
Kimchi | Dưa muối
Lẩu | Đồ nướng
Ramen | Udon
Bánh quy | Bánh xốp
Há cảo | Xíu mại` },

  { name: 'Đồ uống', pairs: `
Trà sữa | Trà đào
Cà phê sữa | Bạc xỉu
Bia | Rượu
Nước cam | Nước chanh
Sinh tố bơ | Sinh tố xoài
Coca | Pepsi
Nước mía | Nước dừa
Trà đá | Trà nóng
Sữa tươi | Sữa đậu nành
Rượu vang | Sâm panh
Cacao | Socola nóng
Trà chanh | Trà tắc
Soda | Nước suối
Rượu nếp | Rượu đế
Matcha | Trà xanh
Sữa chua uống | Sữa chua dẻo
Nước tăng lực | Nước điện giải
Cocktail | Mocktail
Cà phê muối | Cà phê trứng
Nước ép dưa hấu | Nước ép táo` },

  { name: 'Trái cây & rau củ', pairs: `
Táo | Lê
Cam | Quýt
Xoài | Đu đủ
Dưa hấu | Dưa lưới
Nho | Việt quất
Dâu tây | Mâm xôi
Sầu riêng | Mít
Chôm chôm | Vải
Nhãn | Bòn bon
Măng cụt | Vú sữa
Ổi | Mận
Khế | Cóc
Dừa | Thốt nốt
Bơ | Hồng xiêm
Cà rốt | Củ cải
Khoai lang | Khoai tây
Cà chua | Ớt chuông
Bắp cải | Súp lơ
Hành | Tỏi
Rau muống | Rau cải` },

  { name: 'Động vật', pairs: `
Chó | Mèo
Hổ | Sư tử
Gà | Vịt
Bò | Trâu
Ngựa | Lừa
Cá heo | Cá voi
Cá mập | Cá đuối
Thỏ | Chuột hamster
Khỉ | Tinh tinh
Rắn | Lươn
Ếch | Nhái
Đại bàng | Chim ưng
Bồ câu | Chim sẻ
Ong | Bướm
Gấu trúc | Gấu koala
Voi | Hà mã
Hươu cao cổ | Ngựa vằn
Cừu | Dê
Rùa | Ốc sên
Cua | Tôm
Bạch tuộc | Mực
Chuột | Sóc` },

  { name: 'Đồ vật trong nhà', pairs: `
Gối | Chăn
Bàn chải đánh răng | Kem đánh răng
Tủ lạnh | Tủ đông
Quạt | Điều hòa
Ghế sofa | Giường
Đèn | Nến
Chổi | Cây lau nhà
Nồi cơm điện | Lò vi sóng
Bếp ga | Bếp từ
Đũa | Thìa
Dao | Kéo
Bát | Đĩa
Cốc | Bình nước
Gương | Cửa sổ
Rèm cửa | Thảm
Xà phòng | Sữa tắm
Dầu gội | Dầu xả
Khăn tắm | Áo choàng tắm
Móc treo | Kẹp phơi đồ
Ổ cắm | Công tắc` },

  { name: 'Nghề nghiệp', pairs: `
Bác sĩ | Y tá
Giáo viên | Gia sư
Công an | Bộ đội
Đầu bếp | Phục vụ
Ca sĩ | Rapper
Diễn viên | Người mẫu
Phi công | Tiếp viên hàng không
Kỹ sư | Kiến trúc sư
Lập trình viên | Hacker
Thợ cắt tóc | Thợ trang điểm
Tài xế taxi | Xe ôm công nghệ
Nông dân | Ngư dân
Luật sư | Thẩm phán
Nhà báo | MC
Bảo vệ | Vệ sĩ
Thợ điện | Thợ sửa ống nước
Nha sĩ | Bác sĩ thú y
Youtuber | Streamer
Kế toán | Thu ngân
Shipper | Bưu tá
Họa sĩ | Nhiếp ảnh gia` },

  { name: 'Địa điểm', pairs: `
Bệnh viện | Phòng khám
Trường học | Thư viện
Siêu thị | Chợ
Rạp chiếu phim | Nhà hát
Sân bay | Ga tàu
Bãi biển | Hồ bơi
Công viên | Sở thú
Quán cà phê | Quán trà sữa
Nhà hàng | Quán nhậu
Quán karaoke | Quán bar
Chùa | Nhà thờ
Khách sạn | Homestay
Phòng gym | Sân bóng
Ngân hàng | Cây ATM
Văn phòng | Phòng họp
Tiệm vàng | Tiệm cầm đồ
Núi | Đồi
Hang động | Đường hầm
Bảo tàng | Triển lãm
Trung tâm thương mại | Cửa hàng tiện lợi` },

  { name: 'Phương tiện', pairs: `
Xe máy | Xe đạp
Ô tô | Xe tải
Máy bay | Trực thăng
Tàu hỏa | Tàu điện ngầm
Thuyền | Ca nô
Xe buýt | Xe khách
Taxi | Xe công nghệ
Xe cứu thương | Xe cứu hỏa
Tàu ngầm | Tàu chiến
Xích lô | Xe ba gác
Khinh khí cầu | Dù lượn
Xe điện | Xe đạp điện
Tên lửa | Phi thuyền
Ván trượt | Giày patin
Xe lăn | Xe đẩy em bé
Thang máy | Thang cuốn
Cáp treo | Tàu lượn siêu tốc
Xe container | Xe ben
Xuồng ba lá | Thuyền thúng
Mô tô phân khối lớn | Xe Vespa` },

  { name: 'Thể thao & trò chơi', pairs: `
Bóng đá | Futsal
Bóng rổ | Bóng chuyền
Cầu lông | Tennis
Bơi lội | Lặn biển
Chạy bộ | Đi bộ
Cờ vua | Cờ tướng
Bóng bàn | Bi-a
Võ thuật | Quyền anh
Yoga | Pilates
Golf | Bowling
Đá cầu | Nhảy dây
Trượt tuyết | Lướt sóng
Leo núi | Leo vách đá
Tiến lên | Poker
Cờ caro | Cờ cá ngựa
Ô ăn quan | Nhảy lò cò
Kéo co | Đấu vật
Đua xe | Đua ngựa
Bắn cung | Bắn súng
Game điện thoại | Game máy tính
Thả diều | Bắn bi` },

  { name: 'Quần áo & phụ kiện', pairs: `
Áo sơ mi | Áo phông
Quần jean | Quần kaki
Chân váy | Quần short
Áo dài | Áo bà ba
Giày thể thao | Giày cao gót
Dép | Sandal
Mũ bảo hiểm | Mũ lưỡi trai
Kính râm | Kính cận
Đồng hồ | Vòng tay
Nhẫn | Bông tai
Cà vạt | Nơ
Thắt lưng | Dây giày
Ví | Túi xách
Balo | Vali
Áo khoác | Áo len
Khăn quàng | Găng tay
Đồ ngủ | Đồ bơi
Ô | Áo mưa
Son môi | Phấn má
Nước hoa | Lăn khử mùi
Tất | Tất da chân` },

  { name: 'Công nghệ & mạng xã hội', pairs: `
iPhone | Samsung
Điện thoại | Máy tính bảng
Laptop | Máy tính bàn
Tai nghe | Loa
Facebook | Instagram
Zalo | Messenger
TikTok | YouTube
Chuột máy tính | Bàn phím
Sạc dự phòng | Củ sạc
USB | Thẻ nhớ
Wifi | 4G
Tivi | Máy chiếu
Máy ảnh | Flycam
Robot hút bụi | Máy lọc không khí
Email | Tin nhắn SMS
Shopee | Lazada
ChatGPT | Siri
Máy in | Máy photo
Selfie | Livestream
Netflix | Truyền hình cáp` },

  { name: 'Giải trí & nghệ thuật', pairs: `
Phim kinh dị | Phim trinh thám
Phim hoạt hình | Truyện tranh
Nhạc rock | Nhạc rap
Bolero | Cải lương
Đàn guitar | Đàn ukulele
Piano | Organ
Trống | Cồng chiêng
Sáo | Kèn
Múa lân | Múa rồng
Xiếc | Ảo thuật
Hài kịch | Talkshow
Gameshow | Truyền hình thực tế
Tiểu thuyết | Truyện ngắn
Thơ | Ca dao
Vẽ tranh | Nặn tượng
Nhảy hiện đại | Khiêu vũ
Tranh Đông Hồ | Tranh sơn mài
Ngôn tình | Kiếm hiệp
Siêu anh hùng | Phù thủy
Múa rối nước | Hát chèo` },

  { name: 'Thiên nhiên & thời tiết', pairs: `
Mưa | Tuyết
Bão | Lốc xoáy
Sấm | Sét
Mặt trời | Mặt trăng
Ngôi sao | Hành tinh
Sông | Suối
Biển | Hồ
Núi lửa | Động đất
Cầu vồng | Cực quang
Mây | Sương mù
Rừng | Đồng cỏ
Sa mạc | Đồi cát
Hoa hồng | Hoa ly
Hoa sen | Hoa súng
Hoa mai | Hoa đào
Cây tre | Cây trúc
Thác nước | Đài phun nước
Đá | Sỏi
Lửa | Khói
Sóng thần | Lũ lụt` },

  { name: 'Trường học & văn phòng', pairs: `
Bút bi | Bút chì
Thước kẻ | Compa
Tẩy | Bút xóa
Sách | Vở
Bảng đen | Bảng trắng
Phấn | Bút lông
Cặp sách | Hộp bút
Toán | Vật lý
Ngữ văn | Lịch sử
Địa lý | Sinh học
Tiếng Anh | Tiếng Nhật
Kiểm tra 15 phút | Thi học kỳ
Học thêm | Học online
Lớp trưởng | Bí thư
Hiệu trưởng | Giám thị
Họp phụ huynh | Họp lớp
Giờ ra chơi | Giờ tan học
Học bổng | Giấy khen
Ghim bấm | Kẹp giấy
Máy tính cầm tay | Bàn tính
Đồng phục | Khăn quàng đỏ` },

  { name: 'Lễ hội & đời sống', pairs: `
Tết | Trung thu
Đám cưới | Đám hỏi
Sinh nhật | Kỷ niệm ngày cưới
Lì xì | Tiền mừng cưới
Pháo hoa | Pháo giấy
Valentine | Ngày 8/3
Giáng sinh | Halloween
Ông già Noel | Ông Táo
Mâm ngũ quả | Mâm cỗ
Đi chùa | Đi nhà thờ
Hái lộc | Xin xăm
Cây quất | Cây thông Noel
Du lịch | Phượt
Cắm trại | Dã ngoại
Đi nhậu | Đi hát karaoke
Ngủ nướng | Ngủ trưa
Hẹn hò | Xem mắt
Cãi nhau | Chia tay
Tỏ tình | Cầu hôn
Mua sắm online | Đi chợ đêm` },
];

// Chủ đề riêng cho Heads Up (mỗi dòng một từ)
const DEFAULT_HEADSUP_EXTRA_TOPICS = [
  { name: 'Hành động (diễn tả)', words: `
Đánh răng
Tắm mưa
Chạy trốn chó
Câu cá
Nấu cơm
Rửa bát
Phơi quần áo
Lái xe máy
Chụp ảnh tự sướng
Ngủ gật
Hắt xì
Đánh đàn
Đá bóng
Nhảy dây
Bơi ếch
Ăn mì cay
Uống thuốc đắng
Đi giày cao gót
Leo cây
Thổi nến sinh nhật
Gói bánh chưng
Múa lân
Bắt muỗi
Trang điểm
Cạo râu
Gọi điện thoại
Hát karaoke
Khiêng tủ lạnh
Thả diều
Cầu hôn
Tập yoga
Đi cà kheo
Vắt sữa bò
Lướt sóng
Bị kẹt thang máy
Ăn chuối
Mở quà
Chơi game
Đi dây
Bơi bướm` },

  { name: 'Địa danh Việt Nam', words: `
Hà Nội
TP. Hồ Chí Minh
Đà Nẵng
Hội An
Huế
Sa Pa
Đà Lạt
Nha Trang
Phú Quốc
Vũng Tàu
Hạ Long
Ninh Bình
Hà Giang
Mũi Né
Cần Thơ
Côn Đảo
Hồ Gươm
Lăng Bác
Chợ Bến Thành
Văn Miếu
Cầu Rồng
Phố cổ Hà Nội
Bà Nà Hills
Động Phong Nha
Núi Fansipan
Cố đô Huế
Chùa Một Cột
Nhà thờ Đức Bà
Dinh Độc Lập
Tháp Rùa
Hồ Tây
Đảo Lý Sơn
Mũi Cà Mau
Cột cờ Lũng Cú
Tam Đảo
Mộc Châu
Cát Bà
Quy Nhơn
Chợ nổi Cái Răng
Đèo Hải Vân` },

  { name: 'Cổ tích & lịch sử', words: `
Thánh Gióng
Sơn Tinh
Thủy Tinh
Lạc Long Quân
Âu Cơ
Tấm
Cám
Thạch Sanh
Lý Thông
Chú Cuội
Chị Hằng
Mai An Tiêm
Sọ Dừa
Cây khế
Con rồng cháu tiên
Bánh chưng bánh giầy
Hai Bà Trưng
Bà Triệu
Ngô Quyền
Lý Thường Kiệt
Trần Hưng Đạo
Lê Lợi
Quang Trung
Rùa vàng
Nỏ thần
Mỵ Châu
Trọng Thủy
Ông Gióng
Thần Đèn
Cô bé Lọ Lem
Bạch Tuyết
Bảy chú lùn
Nàng tiên cá
Cô bé quàng khăn đỏ
Sói già
Ông Bụt
Ba chú heo con
Aladdin
Tôn Ngộ Không
Trư Bát Giới` },
];
