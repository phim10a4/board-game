/* =====================================================================
 *  KHO TỪ MẶC ĐỊNH  (nguyên tắc soạn từ: xem docs/BO-TU.md)
 *  - Undercover: mỗi dòng "Từ A | Từ B" (hai từ cùng loại, gần giống nhau).
 *  - Heads Up: tự lấy tất cả từ ở các chủ đề Undercover + các chủ đề riêng bên dưới.
 *  - Mỗi chủ đề có "id" cố định: KHÔNG đổi id, chỉ thêm chủ đề mới với id mới.
 *  - Sau khi sửa file này, tăng WORDS_VERSION để máy đã cài nhận từ mới
 *    (chủ đề người dùng đã tự sửa trong app sẽ không bị ghi đè).
 * ===================================================================== */

const WORDS_VERSION = 3;

const DEFAULT_UNDERCOVER_TOPICS = [
  { id: 'food-vn', name: 'Món ăn Việt', pairs: `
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
Thịt kho | Cá kho
Bún riêu | Bún mắm
Bánh canh | Bánh đa cua
Cao lầu | Mì vằn thắn
Bún đậu mắm tôm | Bún mọc
Bánh căn | Bánh bèo
Chè bưởi | Chè đỗ đen
Nem chua | Tré
Chả cá Lã Vọng | Cá nướng
Cơm rang | Mì xào giòn
Gà luộc | Vịt luộc
Lẩu dê | Lẩu bò
Phá lấu | Lòng xào
Bánh bột lọc | Bánh nậm
Cháo lòng | Cháo sườn
Bò kho | Cà ri gà
Gỏi gà | Nộm đu đủ
Cá kho tộ | Cá chiên
Ốc len xào dừa | Ốc bươu nhồi thịt
Bánh mì chảo | Bít tết
Xôi xéo | Xôi gấc` },

  { id: 'snack-intl', name: 'Ăn vặt & món nước ngoài', pairs: `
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
Há cảo | Xíu mại
Bánh crepe | Bánh pancake
Waffle | Bánh kẹp
Donut | Bánh mì nướng bơ
Macaron | Bánh su kem
Tiramisu | Cheesecake
Kem que | Kem ốc quế
Sữa chua nếp cẩm | Chè khúc bạch
Kẹo cao su | Kẹo bạc hà
Mì cay | Lẩu Tứ Xuyên
Onigiri | Cơm nắm muối vừng
Gà rán Hàn Quốc | Gà sốt cay
Bánh bao chiên | Quẩy
Takoyaki | Chả cá viên
Bò viên | Cá viên chiên
Spaghetti | Lasagna
Bánh mì que | Bánh mì phô mai
Chè thái | Sương sáo` },

  { id: 'drinks', name: 'Đồ uống', pairs: `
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
Nước ép dưa hấu | Nước ép táo
Nước sâm | Nước mát
Trà gừng | Trà mật ong
Sữa bắp | Sữa hạt sen
Cà phê phin | Cà phê hòa tan
Espresso | Cappuccino
Latte | Mocha
Rượu soju | Rượu sake
Bia hơi | Bia chai
Whisky | Vodka
Nước ép cần tây | Nước ép cà rốt
Sinh tố dâu | Sữa lắc
Nước sâm bí đao | Nước rau má
Trà atiso | Trà hoa cúc
Nước khoáng có ga | Nước ngọt
Cacao sữa | Milo` },

  { id: 'fruit-veg', name: 'Trái cây & rau củ', pairs: `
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
Rau muống | Rau cải
Na | Mãng cầu xiêm
Lựu | Hồng
Kiwi | Chanh dây
Cherry | Dâu tằm
Thanh long | Dứa
Táo đỏ | Táo xanh
Mướp | Bầu
Bí đỏ | Khoai môn
Ngô | Khoai mì
Đậu bắp | Đậu đũa
Su hào | Củ đậu
Măng | Nấm
Nấm kim châm | Nấm hương
Rau ngót | Mồng tơi
Xà lách | Cải thảo
Cà tím | Bí ngòi
Me | Sấu
Bưởi | Cam sành` },

  { id: 'animals', name: 'Động vật', pairs: `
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
Chuột | Sóc
Cá sấu | Rùa biển
Chim cánh cụt | Hải cẩu
Chó sói | Linh cẩu
Báo | Mèo rừng
Lạc đà | Đà điểu
Vẹt | Sáo
Cú mèo | Dơi
Nhím | Chuột chũi
Hươu | Nai
Lợn | Lợn rừng
Ngỗng | Thiên nga
Gà trống | Gà mái
Bò sữa | Bò tót
Hồng hạc | Cò
Chồn | Rái cá
Tê giác | Bò rừng` },

  { id: 'home-items', name: 'Đồ vật trong nhà', pairs: `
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
Ổ cắm | Công tắc
Bàn | Ghế
Tủ quần áo | Kệ sách
Lọ hoa | Chậu cây
Ấm trà | Bình giữ nhiệt
Thùng rác | Hộp đựng giấy
Giấy vệ sinh | Khăn giấy
Chăn điện | Túi chườm
Màn | Vợt muỗi
Mắc áo | Giá phơi
Ga giường | Vỏ gối
Hộp thuốc | Hộp đồ nghề
Ống hút | Thìa nhựa
Hộp nhựa | Hũ thủy tinh
Tranh treo tường | Ảnh gia đình
Thảm chùi chân | Dép đi trong nhà` },

  { id: 'jobs', name: 'Nghề nghiệp', pairs: `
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
Họa sĩ | Nhiếp ảnh gia
Cảnh sát giao thông | Thanh tra
Lính cứu hỏa | Cứu hộ
Dược sĩ | Điều dưỡng
Thợ may | Thợ giặt là
Thợ mộc | Thợ hồ
Thợ sửa xe | Thợ điện lạnh
Phát thanh viên | Biên tập viên
Đạo diễn | Nhà sản xuất
Nhà văn | Nhà thơ
Huấn luyện viên | Trọng tài
Cầu thủ | Vận động viên
Phi hành gia | Nhà khoa học
Thám tử | Điệp viên
Giao dịch viên | Nhân viên bảo hiểm
Bác sĩ phẫu thuật | Bác sĩ tâm lý
Giáo sư | Tiến sĩ
Bán hàng rong | Tiểu thương
Lao công | Giúp việc
DJ | Nhạc công
Thợ làm bánh | Pha chế` },

  { id: 'places', name: 'Địa điểm', pairs: `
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
Trung tâm thương mại | Cửa hàng tiện lợi
Sân vận động | Nhà thi đấu
Bến xe | Bến tàu
Trạm xăng | Gara sửa xe
Tiệm tóc | Spa
Hiệu sách | Cửa hàng văn phòng phẩm
Đồn công an | Tòa án
Bưu điện | Điểm giao hàng
Trung tâm tiếng Anh | Trường đại học
Nhà trẻ | Trường tiểu học
Chợ đêm | Phố đi bộ
Khu vui chơi | Công viên nước
Quán ốc | Quán lẩu
Rạp xiếc | Sân khấu kịch
Cầu | Phà
Nhà thuốc | Trạm y tế
Tiệm net | Quán game
Đảo | Bán đảo
Làng quê | Thị trấn
Tiệm giặt là | Tiệm may` },

  { id: 'vehicles', name: 'Phương tiện', pairs: `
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
Mô tô phân khối lớn | Xe Vespa
Xe ôm | Xe thồ
Tàu cao tốc | Tàu điện trên cao
Xe jeep | Xe bán tải
Xe limousine | Xe giường nằm
Xe máy điện | Xe số
Xe tay ga | Xe côn tay
Xe đua F1 | Xe go-kart
Máy cày | Máy gặt
Xe cẩu | Xe nâng
Tàu du lịch | Tàu hàng
Thuyền buồm | Thuyền rồng
Xe trượt tuyết | Xe chó kéo
Máy bay giấy | Máy bay mô hình
Xe cảnh sát | Xe quân sự
Xe rác | Xe tưới nước` },

  { id: 'sports-games', name: 'Thể thao & trò chơi', pairs: `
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
Thả diều | Bắn bi
Bóng bầu dục | Bóng chày
Cử tạ | Thể hình
Marathon | Chạy tiếp sức
Đấu kiếm | Kendo
Karate | Taekwondo
Judo | Sumo
Vovinam | Kungfu
Bóng ném | Bóng nước
Đua thuyền | Chèo kayak
Cờ vây | Cờ úp
Domino | Mạt chược
Uno | Ma Sói
Rubik | Sudoku
Ô chữ | Đuổi hình bắt chữ
Thể dục dụng cụ | Nhảy cầu
Nhảy xa | Nhảy cao
Ném lao | Ném tạ
Squash | Pickleball` },

  { id: 'clothes', name: 'Quần áo & phụ kiện', pairs: `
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
Tất | Tất da chân
Áo hoodie | Áo khoác gió
Quần jogger | Quần thể thao
Áo ba lỗ | Áo croptop
Váy công sở | Váy dạ hội
Giày lười | Giày tây
Ủng | Bốt
Nón lá | Mũ cối
Mũ len | Mũ bucket
Bờm tóc | Băng đô
Khuyên mũi | Khuyên rốn
Pyjama | Váy ngủ
Áo đấu | Áo cổ động viên
Vòng cổ | Mặt dây chuyền
Đồng hồ cơ | Đồng hồ điện tử
Kính áp tròng | Kính lão
Túi đeo chéo | Túi tote
Kẹp tóc | Dây buộc tóc` },

  { id: 'tech', name: 'Công nghệ & mạng xã hội', pairs: `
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
Netflix | Truyền hình cáp
Android | iOS
Windows | MacOS
Ổ cứng | Google Drive
Màn hình cong | Màn hình cảm ứng
Webcam | Micro
Bàn phím cơ | Bàn phím ảo
Robot | Trí tuệ nhân tạo
Kính VR | Kính 3D
Kindle | iPad
Mã QR | Mã vạch
Xe tự lái | Drone giao hàng
Sim điện thoại | Số điện thoại
Virus máy tính | Lừa đảo qua mạng
Ứng dụng | Trang web
Google Maps | Waze
Gmail | Outlook
Zoom | Google Meet
Excel | Word
PowerPoint | Canva` },

  { id: 'arts', name: 'Giải trí & nghệ thuật', pairs: `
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
Múa rối nước | Hát chèo
Opera | Nhạc kịch
Ballet | Múa đương đại
Ca trù | Quan họ
Đờn ca tài tử | Vọng cổ
Hát xẩm | Hát văn
Nhạc EDM | Nhạc pop
K-pop | V-pop
Phim Hàn | Phim Trung
Phim ma | Phim zombie
Phim tình cảm | Phim hài
Tượng | Phù điêu
Graffiti | Tranh tường
Truyện cổ tích | Truyện ngụ ngôn
Nhật ký | Hồi ký
Thư pháp | Tranh thủy mặc
Đàn bầu | Đàn tranh
Violin | Cello
Saxophone | Kèn trumpet
Beatbox | Rap
Hòa nhạc | Liveshow` },

  { id: 'nature', name: 'Thiên nhiên & thời tiết', pairs: `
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
Sóng thần | Lũ lụt
Cát | Bụi
Đất | Bùn
Gió mùa | Gió Lào
Nắng nóng | Hạn hán
Mưa đá | Mưa phùn
Sao băng | Sao chổi
Nhật thực | Nguyệt thực
Trăng tròn | Trăng khuyết
Đồi chè | Ruộng bậc thang
Cánh đồng lúa | Cánh đồng hoa
Xương rồng | Lô hội
Cây phượng | Cây bằng lăng
Cây đa | Cây si
Cây dừa | Cây cau
Cây thông | Cây bạch đàn
Hoa hướng dương | Hoa cúc
Hoa lan | Hoa nhài
Hoa tulip | Hoa oải hương
Lá phong | Lá bàng
Đầm lầy | Rừng ngập mặn` },

  { id: 'school', name: 'Trường học & văn phòng', pairs: `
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
Đồng phục | Khăn quàng đỏ
Học sinh giỏi | Học sinh cá biệt
Chép phạt | Bị ghi sổ đầu bài
Phòng thí nghiệm | Phòng máy tính
Căng tin | Nhà ăn
Thi đại học | Thi tốt nghiệp
Học kỳ | Năm học
Thẻ học sinh | Thẻ sinh viên
Luận văn | Tiểu luận
Thuyết trình | Làm bài nhóm
Cúp học | Đi học muộn
Quay cóp | Nhắc bài
Trống trường | Chuông hết giờ
Hóa học | Công nghệ
Âm nhạc | Mỹ thuật
Thể dục | Quốc phòng
Giáo dục công dân | Đạo đức
Bàn học | Bục giảng
Kính lúp | Kính hiển vi` },

  { id: 'festivals', name: 'Lễ hội & đời sống', pairs: `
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
Mua sắm online | Đi chợ đêm
Chùa Hương | Yên Tử
Chọi trâu | Chọi gà
Hội Lim | Hội Gióng
Lễ Vu Lan | Lễ Phật Đản
Rước đèn | Phá cỗ
Xem bói | Xem tử vi
Đốt vàng mã | Thắp hương
Cúng ông Công ông Táo | Cúng giao thừa
Chúc Tết | Đi lễ đầu năm
Hội chợ | Hội làng
Ăn cưới | Ăn tân gia
Tiệc sinh nhật | Tiệc chia tay
Đi bão | Cổ vũ bóng đá
Countdown | Đón giao thừa
Lễ hội ánh sáng | Lễ hội âm nhạc` },
  { id: 'spices', name: 'Gia vị & nguyên liệu', pairs: `
Muối | Đường
Nước mắm | Xì dầu
Tiêu | Ớt
Hành tím | Hành tây
Gừng | Nghệ
Sả | Riềng
Bột ngọt | Hạt nêm
Dầu ăn | Mỡ lợn
Giấm | Chanh
Mắm tôm | Mắm tép
Tương ớt | Tương cà
Mayonnaise | Bơ đậu phộng
Bột mì | Bột gạo
Trứng gà | Trứng vịt
Đậu phụ | Phô mai
Rau mùi | Rau răm
Húng quế | Tía tô
Thịt bò | Thịt trâu
Thịt lợn | Thịt gà
Cá hồi | Cá ngừ
Lạp xưởng | Xúc xích
Giò lụa | Chả quế
Mì gói | Miến
Bún | Bánh phở
Gạo nếp | Gạo tẻ
Tỏi phi | Hành phi
Bột chiên giòn | Bột chiên xù
Nước cốt dừa | Sữa đặc
Đường phèn | Mật ong
Hạt điều | Hạt dẻ
Vừng rang | Lạc rang` },

  { id: 'cooking', name: 'Bếp & nấu nướng', pairs: `
Chiên | Xào
Luộc | Hấp
Nướng | Quay
Kho | Rim
Chảo | Nồi
Thớt | Mâm
Vá múc canh | Xẻng lật
Nồi áp suất | Nồi lẩu điện
Bếp than | Bếp củi
Lò nướng | Bếp nướng điện
Máy xay sinh tố | Máy ép trái cây
Ấm siêu tốc | Phích nước
Rổ | Rá
Giấy bạc | Màng bọc thực phẩm
Tạp dề | Găng tay nhà bếp
Hộp cơm | Cặp lồng
Nêm nếm | Ướp
Gọt | Thái
Băm | Giã
Đun sôi | Hâm nóng
Nấu cơm | Nấu cháo
Nồi gang | Nồi đất
Cối đá | Máy xay thịt
Đánh trứng | Nhào bột
Muối dưa | Ngâm rượu
Rã đông | Ướp lạnh` },

  { id: 'family', name: 'Gia đình & các mối quan hệ', pairs: `
Bố | Chú
Mẹ | Dì
Ông nội | Ông ngoại
Bà nội | Bà ngoại
Anh trai | Em trai
Chị gái | Em gái
Vợ | Người yêu
Chồng | Bạn trai
Con dâu | Con rể
Mẹ chồng | Mẹ vợ
Cô | Thím
Cháu | Chắt
Anh họ | Anh rể
Bạn thân | Bạn cùng phòng
Hàng xóm | Đồng nghiệp
Thầy giáo | Sư phụ
Người yêu cũ | Crush
Bố dượng | Mẹ kế
Con nuôi | Con riêng
Sinh đôi | Sinh ba
Họ hàng | Thông gia
Bạn qua mạng | Bạn qua thư
Phù dâu | Phù rể
Ông bà | Cha mẹ
Cô dâu | Chú rể
Anh em cột chèo | Chị em dâu
Bạn cùng lớp | Bạn cùng bàn
Hội bạn thân | Hội đồng hương` },

  { id: 'feelings', name: 'Cảm xúc & tính cách', pairs: `
Vui | Hào hứng
Buồn | Cô đơn
Giận | Ghét
Sợ | Lo lắng
Ngại | Xấu hổ
Ghen | Đố kỵ
Lười | Chậm chạp
Keo kiệt | Tiết kiệm
Hào phóng | Phung phí
Thông minh | Lanh lợi
Hiền | Nhút nhát
Nóng tính | Cáu kỉnh
Lạc quan | Vô tư
Chăm chỉ | Cầu toàn
Hài hước | Nhây
Lãng mạn | Sến
Thật thà | Ngây thơ
Kiêu ngạo | Tự tin
Bướng bỉnh | Cố chấp
Mít ướt | Nhạy cảm
Đãng trí | Hậu đậu
Nói nhiều | Nhiều chuyện
Trầm tính | Lạnh lùng
Tò mò | Soi mói
Bình tĩnh | Lì lợm
Tham lam | Ích kỷ
Kiên nhẫn | Chịu khó
Sĩ diện | Tự ái
Ngoan | Lễ phép
Liều lĩnh | Dũng cảm
Thờ ơ | Vô tâm` },

  { id: 'body-health', name: 'Cơ thể & sức khỏe', pairs: `
Tay | Chân
Mắt | Tai
Mũi | Miệng
Tóc | Lông mày
Răng | Lưỡi
Tim | Phổi
Gan | Thận
Đầu gối | Khuỷu tay
Vai | Lưng
Móng tay | Móng chân
Cảm cúm | Sốt
Ho | Hắt xì
Đau đầu | Chóng mặt
Đau bụng | Tiêu chảy
Gãy xương | Bong gân
Mụn | Nốt ruồi
Sẹo | Hình xăm
Thuốc viên | Thuốc nước
Tiêm | Truyền dịch
Băng cá nhân | Dầu gió
Khẩu trang | Kính bảo hộ
Nhiệt kế | Máy đo huyết áp
Mất ngủ | Ngủ mơ
Giảm cân | Ăn kiêng
Mát-xa | Bấm huyệt
Cằm | Má
Cổ | Gáy
Rốn | Bụng
Lông mi | Lông tay
Ngón cái | Ngón út
Vân tay | Lòng bàn tay` },

  { id: 'daily', name: 'Sinh hoạt hằng ngày', pairs: `
Tắm | Rửa mặt
Đánh răng | Súc miệng
Ngủ | Nằm
Dậy sớm | Thức khuya
Ăn sáng | Ăn khuya
Đi làm | Đi học
Giặt đồ | Phơi đồ
Quét nhà | Lau nhà
Nấu ăn | Rửa bát
Đi chợ | Đi siêu thị
Tập thể dục | Đi dạo
Lướt điện thoại | Xem TV
Gọi video | Nhắn tin
Đọc sách | Đọc báo
Tưới cây | Cho cá ăn
Dắt chó đi dạo | Tắm cho mèo
Đổ rác | Dọn phòng
Gấp quần áo | Là quần áo
Đổ xăng | Rửa xe
Chờ xe buýt | Kẹt xe
Chợp mắt | Ngồi thiền
Trang điểm | Làm tóc
Chụp ảnh | Quay video
Nghe nhạc | Nghe podcast
Đặt đồ ăn | Đi ăn ngoài
Đi vệ sinh | Rửa tay
Khóa cửa | Tắt đèn
Đặt báo thức | Sạc điện thoại
Đón con | Đưa con đi học
Uống thuốc | Đo nhiệt độ` },

  { id: 'brands', name: 'Thương hiệu quen thuộc', pairs: `
KFC | Lotteria
Highlands | Phúc Long
Starbucks | The Coffee House
Grab | Be
WinMart | Bách Hóa Xanh
Circle K | 7-Eleven
Vinamilk | TH True Milk
Mì Hảo Hảo | Mì Omachi
Sting | Red Bull
Nike | Adidas
Uniqlo | Zara
Toyota | Honda
VinFast | Tesla
Xe Wave | Xe Sirius
MacBook | Laptop Dell
MoMo | ZaloPay
Netflix | Disney+
Spotify | Zing MP3
McDonald's | Burger King
Pizza Hut | Domino's
Jollibee | Popeyes
Gong Cha | Koi Thé
Thế Giới Di Động | FPT Shop
Tiki | Sendo
Biti's | Converse
Shopee Food | Grab Food
Kinh Đô | Orion
Dove | Lifebuoy
Colgate | P/S
Omo | Ariel
Panasonic | Toshiba` },

  { id: 'travel', name: 'Du lịch', pairs: `
Vé máy bay | Vé tàu
Hộ chiếu | Visa
Vali kéo | Túi du lịch
Hướng dẫn viên | Lễ tân
Resort | Nhà nghỉ
Check-in | Check-out
Tour trọn gói | Du lịch tự túc
La bàn | Bản đồ
Lều | Võng
Kem chống nắng | Mũ rộng vành
Đổi tiền | Rút tiền
Say xe | Say sóng
Quà lưu niệm | Đặc sản
Delay | Hủy chuyến
Ngắm bình minh | Ngắm hoàng hôn
Cáp treo | Cầu kính
Hải quan | An ninh sân bay
Đặt phòng | Đặt bàn
Ghế cạnh cửa sổ | Ghế lối đi
Phòng đơn | Phòng đôi
Bể bơi vô cực | Bãi biển riêng
Buffet sáng | Room service
Thuê xe máy | Thuê xe đạp` },

  { id: 'countries', name: 'Quốc gia & thành phố', pairs: `
Nhật Bản | Hàn Quốc
Trung Quốc | Đài Loan
Thái Lan | Lào
Campuchia | Myanmar
Singapore | Malaysia
Mỹ | Canada
Anh | Úc
Pháp | Ý
Đức | Hà Lan
Tây Ban Nha | Bồ Đào Nha
Nga | Mông Cổ
Ấn Độ | Nepal
Brazil | Argentina
Ai Cập | Dubai
Thụy Sĩ | Áo
Hà Nội | Hải Phòng
Đà Nẵng | Nha Trang
Đà Lạt | Sa Pa
Phú Quốc | Côn Đảo
Huế | Hội An
Cần Thơ | Bến Tre
Vũng Tàu | Phan Thiết
Hạ Long | Cát Bà
Tokyo | Seoul
Paris | London
New York | Los Angeles
Bangkok | Bali
Indonesia | Philippines
Hy Lạp | Thổ Nhĩ Kỳ
Mexico | Cuba
Na Uy | Thụy Điển
New Zealand | Iceland
Hà Giang | Cao Bằng
Ninh Bình | Thanh Hóa` },

  { id: 'bugs', name: 'Côn trùng & sinh vật nhỏ', pairs: `
Muỗi | Ruồi
Gián | Dế
Kiến | Mối
Nhện | Bọ cạp
Châu chấu | Cào cào
Đom đóm | Bọ rùa
Chuồn chuồn | Bọ ngựa
Sâu | Giun
Đỉa | Vắt
Thằn lằn | Tắc kè
Rết | Cuốn chiếu
Ve sầu | Bọ cánh cứng
Rệp | Chấy
Bọ xít | Bọ hung
Ong mật | Ong vò vẽ
Con tằm | Sâu bướm
Kỳ nhông | Kỳ đà
Sứa | Sao biển
Ốc sên | Ốc bươu
Cá vàng | Cá betta
Bướm đêm | Thiêu thân
Ốc mượn hồn | Cua đá
Rận | Bọ chét
Sên trần | Giun đất` },

  { id: 'seafood', name: 'Biển & hải sản', pairs: `
Tôm hùm | Cua hoàng đế
Sò điệp | Hàu
Mực ống | Mực lá
Ghẹ | Cua đồng
Tôm sú | Tôm càng
Bề bề | Tôm hùm đất
Ốc hương | Ốc móng tay
Ngao | Sò huyết
Cá thu | Cá nục
Cá lóc | Cá rô
Cá chép | Cá trắm
Cá basa | Cá tra
Rong biển | Tảo xoắn
Nhum | Bào ngư
Cá khô | Mực khô
San hô | Hải quỳ
Câu cá | Đánh lưới
Thủy triều | Sóng biển
Phao bơi | Áo phao
Cá mú | Cá chim
Cá kèo | Cá linh
Tôm khô | Ruốc
Cua lột | Cua gạch` },

  { id: 'tools', name: 'Dụng cụ & đồ nghề', pairs: `
Búa | Rìu
Tua vít | Cờ lê
Đinh | Ốc vít
Kìm | Mỏ lết
Cưa | Dao rựa
Thang | Giàn giáo
Máy khoan | Máy mài
Băng dính | Keo dán
Thước dây | Ê ke
Xẻng | Cuốc
Cái xô | Cái chậu
Dây thừng | Dây xích
Ổ khóa | Chìa khóa
Đèn pin | Bật lửa
Sơn | Vôi
Bình xịt muỗi | Nhang muỗi
Ống nước | Vòi sen
Kéo cắt cỏ | Máy cắt cỏ
Bao tải | Túi nilon
Pin | Ắc quy
Mũi khoan | Lưỡi cưa
Bút thử điện | Đồng hồ vạn năng
Xà beng | Búa tạ
Ròng rọc | Đòn bẩy
Dây điện | Ống dẫn ga` },

  { id: 'house', name: 'Nhà cửa', pairs: `
Cửa chính | Cổng
Tường | Hàng rào
Mái nhà | Trần nhà
Ban công | Sân thượng
Cầu thang | Bậc thềm
Phòng khách | Phòng ăn
Phòng ngủ | Phòng làm việc
Nhà vệ sinh | Nhà tắm
Bếp | Nhà kho
Gác xép | Tầng hầm
Sân vườn | Sân sau
Chung cư | Nhà phố
Biệt thự | Nhà vườn
Nhà trọ | Ký túc xá
Hồ cá | Bể bơi
Gạch | Ngói
Gara | Nhà xe
Chuông cửa | Mắt thần
Camera an ninh | Khóa vân tay
Cửa cuốn | Cửa kéo
Lan can | Tay vịn
Ống khói | Lò sưởi
Bồn rửa | Bồn cầu
Ô thoáng | Cửa sổ trời` },

  { id: 'love', name: 'Tình yêu & hẹn hò', pairs: `
Nắm tay | Khoác vai
Ôm | Hôn
Thả thính | Tán tỉnh
Buổi hẹn đầu tiên | Kỷ niệm 1 năm
Nhẫn đính hôn | Nhẫn cưới
Váy cưới | Áo vest
Chụp ảnh cưới | Chụp ảnh kỷ yếu
Tuần trăng mật | Du lịch cặp đôi
Thư tình | Tin nhắn chúc ngủ ngon
Hoa hồng đỏ | Socola Valentine
Ghen tuông | Giận dỗi
Yêu xa | Yêu đơn phương
Friendzone | Bị từ chối
Chia tay | Ly hôn
Tái hợp | Làm lành
Đồ đôi | Ảnh đôi
Bắt cá hai tay | Ngoại tình
Mai mối | Hẹn hò qua app
Lễ ăn hỏi | Lễ dạm ngõ
Đi xem phim | Đi ăn tối lãng mạn
Quà kỷ niệm | Thiệp tình yêu
Cặp đôi hoàn hảo | Thanh mai trúc mã
Tình đầu | Tình cũ` },

  { id: 'work-money', name: 'Công việc & tiền bạc', pairs: `
Lương | Thưởng
Sếp | Trưởng phòng
Tăng ca | Trực đêm
Phỏng vấn | Thử việc
Nghỉ phép | Nghỉ ốm
Họp | Báo cáo
Deadline | KPI
Nghỉ việc | Bị đuổi việc
Thực tập sinh | Nhân viên mới
Tiền mặt | Chuyển khoản
Thẻ tín dụng | Thẻ ATM
Tiết kiệm | Đầu tư
Cổ phiếu | Bitcoin
Vay ngân hàng | Vay bạn bè
Hóa đơn | Biên lai
Thuế | Phí
Tiền tiêu vặt | Tiền tiết kiệm
Làm thêm | Làm tự do
Khởi nghiệp | Kinh doanh online
Danh thiếp | CV
Công ty | Nhà máy
Bán hàng | Chăm sóc khách hàng
Ví điện tử | Tài khoản ngân hàng
Lãi suất | Cổ tức
Phá sản | Vỡ nợ
Nghỉ hưu | Thất nghiệp
Ngoại tệ | Vàng miếng` },

  { id: 'childhood', name: 'Đồ chơi & tuổi thơ', pairs: `
Lego | Xếp hình
Búp bê | Gấu bông
Xe điều khiển | Máy bay điều khiển
Bi ve | Con quay
Diều | Chong chóng
Trốn tìm | Bịt mắt bắt dê
Rồng rắn lên mây | Mèo đuổi chuột
Chơi chuyền | Chơi ô ăn quan
Truyện Doraemon | Truyện Conan
Gameboy | Điện tử 4 nút
Kẹo mút | Kẹo kéo
Bim bim | Ô mai
Súng nước | Bong bóng xà phòng
Chơi đồ hàng | Chơi cô giáo
Cầu trượt | Xích đu
Bập bênh | Đu quay
Sáp màu | Bút dạ
Tò he | Kẹo hồ lô
Đèn ông sao | Đèn kéo quân
Bánh gấu | Bánh Chocopie
Thú nhồi bông | Gối ôm
Ná cao su | Súng gỗ
Đánh khăng | Đánh đáo
Gấp giấy | Cắt giấy
Ô tô đồ chơi | Tàu hỏa đồ chơi` },

  { id: 'characters', name: 'Nhân vật nổi tiếng', pairs: `
Doraemon | Nobita
Người Nhện | Người Dơi
Superman | Iron Man
Harry Potter | Gandalf
Pikachu | Hello Kitty
Chuột Mickey | Vịt Donald
Tôn Ngộ Không | Trư Bát Giới
Bạch Tuyết | Lọ Lem
Nàng tiên cá | Công chúa Elsa
Tom | Jerry
Shin cậu bé bút chì | Maruko
Conan | Sherlock Holmes
Luffy | Naruto
Sói xám | Cáo
Ông Bụt | Bà Tiên
Thánh Gióng | Sơn Tinh
Tấm | Cám
Chú Cuội | Chị Hằng
Lão Hạc | Chí Phèo
Thúy Kiều | Thúy Vân
Dế Mèn | Dế Choắt
Joker | Thanos
Shrek | Hulk
Minion | Xì Trum
Bart Simpson | Mr. Bean
Mulan | Pocahontas
Kungfu Panda | Vua sư tử` },

  { id: 'time', name: 'Thời gian & ngày lễ', pairs: `
Buổi sáng | Buổi trưa
Buổi tối | Nửa đêm
Thứ Hai | Thứ Sáu
Thứ Bảy | Chủ nhật
Mùa hè | Mùa xuân
Mùa thu | Mùa đông
Ngày nghỉ lễ | Cuối tuần
Năm mới | Giao thừa
Rằm | Mùng một
Tết Dương lịch | Tết Âm lịch
Ngày Nhà giáo | Ngày Phụ nữ
Ngày Quốc khánh | Ngày Giải phóng
Quốc tế Thiếu nhi | Ngày của Mẹ
Lễ tốt nghiệp | Lễ khai giảng
Đám giỗ | Mừng thọ
Tân gia | Khai trương
Đầy tháng | Thôi nôi
Black Friday | Ngày độc thân 11/11
Tiệc tất niên | Year End Party
Giờ cao điểm | Giờ hành chính
Ca sáng | Ca chiều
Thế kỷ | Thập kỷ
Đồng hồ cát | Đồng hồ mặt trời
Lịch âm | Lịch dương
Năm nhuận | Tháng nhuận` },

  { id: 'appliances', name: 'Đồ điện gia dụng', pairs: `
Máy sấy tóc | Máy duỗi tóc
Nồi chiên không dầu | Lò nướng
Máy giặt | Máy sấy quần áo
Bàn là | Máy là hơi nước
Máy lọc nước | Bình nóng lạnh
Máy hút bụi | Robot lau nhà
Quạt trần | Quạt cây
Loa kéo | Loa bluetooth
Đèn LED | Đèn huỳnh quang
Máy rửa bát | Máy sấy bát
Cây nước nóng lạnh | Máy pha cà phê
Ổ cắm kéo dài | Phích cắm
Điều hòa | Máy sưởi
Máy cạo râu | Tông đơ
Bàn chải điện | Máy tăm nước
Tủ lạnh mini | Tủ mát
Đồng hồ treo tường | Đồng hồ báo thức
Máy massage | Ghế massage
Điều khiển TV | Điều khiển điều hòa
Máy hút mùi | Quạt thông gió
Máy phát điện | Bộ lưu điện
Máy làm sữa hạt | Máy làm bánh mì` },

  { id: 'online', name: 'Mạng xã hội & đời sống số', pairs: `
Like | Share
Story | Reels
Hashtag | Tag tên
Meme | Sticker
Seen không rep | Bị chặn
Livestream bán hàng | Review sản phẩm
Influencer | KOL
Follow | Kết bạn
Bình luận | Thả tim
Group chat | Nhóm Facebook
Mật khẩu | Mã OTP
Hết pin | Mất sóng
Xin wifi | Phát 4G
Ảnh đại diện | Ảnh bìa
Lọc ảnh | Photoshop
Tin nhắn thoại | Ghi âm
Hủy kết bạn | Hủy theo dõi
Bị hack nick | Quên mật khẩu
Trending | Viral
Fanpage | Kênh YouTube
Tải app | Cập nhật app
Đăng xuất | Xóa tài khoản
Dark mode | Chế độ máy bay
Chặn quảng cáo | Bỏ qua quảng cáo
Thông báo | Tin nhắn chờ` },

  { id: 'street-life', name: 'Đường phố Việt Nam', pairs: `
Vỉa hè | Lòng đường
Đèn đỏ | Đèn vàng
Bấm còi | Vượt đèn đỏ
Gửi xe | Trông xe
Vé gửi xe | Biên lai phạt
Bán vé số | Đánh giày
Xe bánh mì | Xe nước mía
Gánh hàng rong | Xe đẩy bán hàng
Quán cóc | Trà đá vỉa hè
Quán bia hơi | Quán nhậu bình dân
Sửa xe ven đường | Vá xe
Cắt tóc vỉa hè | Lấy ráy tai
Ngập phố | Mất điện
Bãi gửi xe | Hầm để xe
Chợ cóc | Chợ tạm
Loa phường | Còi báo cháy
Hẻm | Ngõ
Khu tập thể | Chung cư cũ
Cầu vượt | Hầm chui
Vòng xuyến | Ngã tư
Đường một chiều | Đường cấm
Bị phạt nguội | Bị giam bằng lái` },

  { id: 'office', name: 'Văn phòng', pairs: `
Máy chấm công | Thẻ nhân viên
Email công việc | Nhóm Zalo công ty
Bàn làm việc | Ghế xoay
Teambuilding | Du lịch công ty
Họp online | Họp trực tiếp
Pantry | Phòng nghỉ
In tài liệu | Scan tài liệu
Hợp đồng | Biên bản
Con dấu | Chữ ký
Giám đốc | Chủ tịch
Phòng nhân sự | Phòng kế toán
Đi muộn | Về sớm
Làm việc tại nhà | Làm việc ở quán cà phê
Bảng lương | Bảng chấm công
Đánh giá cuối năm | Tăng lương
Thăng chức | Chuyển phòng ban
Cơm văn phòng | Cơm hộp
Bàn giao công việc | Viết báo cáo tuần` },

  { id: 'beauty', name: 'Làm đẹp & chăm sóc', pairs: `
Sữa rửa mặt | Tẩy trang
Kem dưỡng | Serum
Mặt nạ giấy | Mặt nạ đất sét
Son kem | Son thỏi
Mascara | Kẻ mắt
Phấn nền | Kem che khuyết điểm
Sơn móng tay | Móng giả
Nhuộm tóc | Uốn tóc
Tóc ngắn | Tóc dài
Wax lông | Cạo lông
Xăm môi | Phun mày
Nối mi | Mi giả
Gội đầu dưỡng sinh | Mát-xa mặt
Xông hơi | Tắm bùn
Lược chải tóc | Kẹp càng cua
Bông tẩy trang | Tăm bông
Dầu dừa | Dầu oliu` },

  { id: 'student', name: 'Đời sinh viên', pairs: `
Mì tôm cuối tháng | Cơm bụi
Xin tiền bố mẹ | Vay tiền bạn
Thi lại | Học lại
Tân sinh viên | Sinh viên năm cuối
Đồ án | Bài tập lớn
Điểm danh | Học hộ
Giảng đường | Phòng tự học
Câu lạc bộ | Đội tình nguyện
Mùa hè xanh | Tiếp sức mùa thi
Chạy deadline | Thức trắng ôn thi
Tốt nghiệp | Bảo vệ khóa luận
Áo cử nhân | Mũ tốt nghiệp
Ở ghép | Thuê trọ một mình
Giáo trình | Tài liệu photo` },

  { id: 'gestures', name: 'Cử chỉ & hành động', pairs: `
Cười | Mỉm cười
Khóc | Nức nở
Vỗ tay | Búng tay
Vẫy tay | Bắt tay
Gật đầu | Lắc đầu
Nháy mắt | Lườm
Huýt sáo | Ngâm nga
Nhảy | Múa
Chạy nước rút | Đi bộ nhanh
Ngồi | Quỳ
Bò | Lăn
Cúi chào | Khoanh tay
Thì thầm | Hét
Nói dối | Nói đùa
Xin lỗi | Cảm ơn
Đập bàn | Đóng sầm cửa
Gãi đầu | Xoa cằm
Ngáp | Vươn vai
Cắn móng tay | Rung chân` },

  { id: 'shopping', name: 'Mua sắm', pairs: `
Giảm giá | Khuyến mãi
Mã giảm giá | Hoàn tiền
Trả góp | Trả trước
Hàng chính hãng | Hàng xách tay
Hàng fake | Hàng thanh lý
Giỏ hàng | Xe đẩy siêu thị
Thanh toán | Quẹt thẻ
Đổi trả | Bảo hành
Mặc cả | Chốt đơn
Ship COD | Chuyển khoản trước
Sale 50% | Mua 1 tặng 1
Quầy thu ngân | Quầy dịch vụ
Phiếu quà tặng | Thẻ thành viên
Săn sale | Flash sale
Hàng Quảng Châu | Hàng Nhật nội địa
Đặt cọc | Thanh toán đủ` },

  { id: 'hobbies', name: 'Sở thích', pairs: `
Sưu tầm tem | Sưu tầm tiền xu
Nuôi chó | Nuôi mèo
Trồng rau | Trồng hoa
Đan len | Thêu thùa
Chơi cây cảnh | Chơi chim cảnh
Xem bóng đá | Xem đua xe
Chụp ảnh phim | Chụp ảnh điện thoại
Làm bánh | Pha chế đồ uống
Đọc truyện tranh | Xem anime
Chơi đàn | Hát
Nuôi cá cảnh | Nuôi rùa
Lắp mô hình | Xếp domino
Tập gym | Đạp xe đường dài
Viết blog | Làm vlog
Vẽ móng | Cắm hoa` },

  { id: 'street-food', name: 'Ăn vặt đường phố', pairs: `
Cà phê bệt | Trà chanh chém gió
Bánh mì nướng muối ớt | Bánh mì nướng mật ong
Xiên que | Xúc xích nướng
Chân gà nướng | Cánh gà nướng
Ngô nướng | Khoai nướng
Bắp xào | Ngô luộc
Trứng nướng | Trứng cút lộn
Bột chiên | Bánh khoai chiên
Hột vịt lộn xào me | Ốc xào me
Kem bơ | Kem xôi
Bò bía ngọt | Bánh kẹp kem
Cơm cháy chà bông | Bánh tráng chà bông
Nem nướng | Nem lụi
Gỏi khô bò | Nộm bò khô
Phở cuốn | Phở trộn
Bánh đa nướng | Bánh phồng tôm
Chè chuối | Chuối chiên` },

  { id: 'colors-shapes', name: 'Màu sắc & hình dạng', pairs: `
Đỏ | Hồng
Xanh dương | Xanh lá
Vàng | Cam
Đen | Xám
Trắng | Màu kem
Nâu | Màu be
Bạc | Vàng kim
Hình tròn | Hình bầu dục
Hình vuông | Hình chữ nhật
Hình tam giác | Kim tự tháp
Hình trái tim | Hình ngôi sao
Kẻ sọc | Chấm bi` },

  { id: 'genz', name: 'Ngôn ngữ giới trẻ', pairs: `
Flex | Sống ảo
Chill | Healing
Toxic | Drama
Fan cứng | Anti-fan
Simp | Lụy tình
Ghost | Bơ
Red flag | Green flag
Overthinking | Tự ái vặt
Mukbang | Review đồ ăn
Đu idol | Đu trend
Cringe | Quê độ
Hóng biến | Bóc phốt
Gét gô | Lên đồ
Xu cà na | Đen đủi
Còn cái nịt | Trắng tay
Ố dề | Hết nước chấm
Mãi mận | Bánh bèo` },

  { id: 'science', name: 'Khoa học & vũ trụ', pairs: `
Trái Đất | Sao Hỏa
Sao Kim | Sao Thủy
Sao Mộc | Sao Thổ
Lỗ đen | Thiên hà
Tàu vũ trụ | Vệ tinh
Kính thiên văn | Đài quan sát
Nguyên tử | Phân tử
Điện | Từ trường
Trọng lực | Lực ma sát
Nam châm | La bàn
Khủng long | Voi ma mút
Hóa thạch | Xác ướp
DNA | Tế bào
Vi khuẩn | Virus
Oxy | Hydro
Axit | Bazơ
Thí nghiệm | Phát minh
Người ngoài hành tinh | UFO` },

  { id: 'spooky', name: 'Ma quái & huyền bí', pairs: `
Ma | Quỷ
Ma cà rồng | Người sói
Zombie | Cương thi
Phù thủy | Pháp sư
Thầy bói | Thầy cúng
Bùa yêu | Bùa hộ mệnh
Nhà hoang | Nghĩa địa
Ma da | Ma trơi
Bóng đè | Ác mộng
Búp bê ma | Gương ma
Trừ tà | Gọi hồn
Rồng | Rắn thần
Kỳ lân | Phượng hoàng
Người tuyết | Bigfoot` },

  { id: 'hospital', name: 'Bệnh viện', pairs: `
Cấp cứu | Khám bệnh
Phòng mổ | Phòng hồi sức
X-quang | Siêu âm
Xét nghiệm máu | Nội soi
Đơn thuốc | Sổ khám bệnh
Bảo hiểm y tế | Viện phí
Nằm viện | Khám ngoại trú
Ống nghe | Đèn soi tai
Bông gạc | Cồn sát trùng
Nạng | Bó bột
Vắc-xin | Thuốc kháng sinh
Hiến máu | Hiến tạng` },

  { id: 'countryside', name: 'Làng quê', pairs: `
Ruộng | Vườn
Trâu cày | Bò kéo xe
Cấy lúa | Gặt lúa
Rơm | Rạ
Ao cá | Chuồng gà
Giếng | Bể nước
Cây rơm | Đống củi
Bù nhìn | Hàng rào tre
Liềm | Hái
Chợ quê | Chợ phiên
Đình làng | Chùa làng
Lũy tre | Cổng làng
Phân bón | Thuốc trừ sâu
Thóc | Ngô hạt` },

  { id: 'cars', name: 'Xe cộ & lái xe', pairs: `
Vô lăng | Phanh
Lốp xe | Vành xe
Xăng | Dầu diesel
Gương chiếu hậu | Đèn pha
Còi xe | Xi nhan
Bằng lái | Đăng ký xe
Trạm thu phí | Trạm dừng nghỉ
Đỗ xe | Lùi xe
Cao tốc | Quốc lộ
Biển số xe | Tem kiểm định
Dây an toàn | Túi khí
Ghế trẻ em | Cốp xe` },

  { id: 'vn-sweets', name: 'Bánh kẹo Việt', pairs: `
Bánh đậu xanh | Bánh cốm
Bánh pía | Bánh in
Kẹo dừa | Kẹo chuối
Mè xửng | Kẹo cu đơ
Bánh ít | Bánh gai
Bánh da lợn | Bánh chuối hấp
Bánh tai heo | Bánh quai chèo
Bánh gạo | Bánh phồng
Ô mai mơ | Ô mai sấu
Chè lam | Bánh khảo
Mứt gừng | Mứt quất
Bánh bò | Bánh xu xê
Bánh cáy | Kẹo vừng` },

  { id: 'sports-gear', name: 'Dụng cụ thể thao', pairs: `
Vợt cầu lông | Vợt tennis
Quả bóng | Quả cầu
Găng đấm bốc | Găng thủ môn
Giày đá bóng | Giày chạy bộ
Kính bơi | Mũ bơi
Ván lướt sóng | Ván chèo SUP
Tạ tay | Dây kháng lực
Máy chạy bộ | Xe đạp tập
Lưới bóng chuyền | Rổ bóng rổ
Còi trọng tài | Thẻ đỏ
Huy chương vàng | Cúp vô địch
Thảm yoga | Bóng tập yoga` },

  { id: 'music', name: 'Âm nhạc', pairs: `
Ca sĩ solo | Nhóm nhạc
Album | Single
MV | Lyric video
Hát nhép | Hát live
Remix | Cover
Ballad | R&B
Nhạc sĩ | Ca sĩ
Fan meeting | Concert
Hát song ca | Hát tốp ca
Đĩa than | Băng cát-sét
Micro không dây | Micro cài áo
Nhạc Trịnh | Nhạc cách mạng
Nhạc thiếu nhi | Nhạc Tết
Nốt nhạc | Khuông nhạc` },

  { id: 'pets', name: 'Thú cưng', pairs: `
Chó Husky | Chó Alaska
Chó Corgi | Chó Shiba
Chó Poodle | Chó Phốc sóc
Mèo Anh lông ngắn | Mèo Ba Tư
Mèo mướp | Mèo tam thể
Chuột lang | Chuột hamster
Vẹt xám | Vẹt Macaw
Cá Koi | Cá chép
Rùa cạn | Rùa nước
Chim chào mào | Chim họa mi
Thức ăn cho chó | Pate cho mèo
Vòng cổ chó | Dây dắt
Cát vệ sinh cho mèo | Bỉm cho chó
Tiêm phòng dại | Triệt sản` },

  { id: 'wedding', name: 'Đám cưới', pairs: `
Thiệp cưới | Phong bì mừng cưới
Cổng hoa | Phông cưới
Bánh cưới | Tháp ly sâm panh
Rước dâu | Lễ gia tiên
MC đám cưới | Ban nhạc đám cưới
Áo dài cưới | Khăn xếp
Tiệc cưới nhà hàng | Cỗ cưới ở nhà
Ném hoa cưới | Cắt bánh cưới
Phòng tân hôn | Xe hoa` },

  { id: 'tet', name: 'Tết Việt', pairs: `
Câu đối | Tranh Tết
Dưa hành | Củ kiệu
Giò thủ | Thịt đông
Mứt Tết | Hạt bí
Xông đất | Mừng tuổi
Áo mới | Giày mới
Dọn nhà | Sơn nhà
Chợ hoa | Chợ Tết
Về quê ăn Tết | Du lịch Tết
Tất niên | Tân niên
Gói bánh | Canh nồi bánh
Bầu cua | Lô tô` },

  { id: 'landmarks', name: 'Địa danh nổi tiếng', pairs: `
Hồ Gươm | Hồ Tây
Lăng Bác | Văn Miếu
Chợ Bến Thành | Chợ Đồng Xuân
Nhà thờ Đức Bà | Nhà thờ Lớn Hà Nội
Cầu Rồng | Cầu Vàng
Bà Nà Hills | Sun World Fansipan
Phố cổ Hội An | Phố cổ Hà Nội
Dinh Độc Lập | Hoàng thành Thăng Long
Landmark 81 | Bitexco
Đảo Lý Sơn | Đảo Phú Quý
Động Phong Nha | Hang Sơn Đoòng
Tràng An | Tam Cốc
Đồi cát Mũi Né | Đồi cát Bàu Trắng
Chùa Một Cột | Chùa Trấn Quốc
Cột cờ Lũng Cú | Cột cờ Hà Nội` },

  { id: 'babies', name: 'Em bé & mẫu giáo', pairs: `
Bỉm | Tã vải
Bình sữa | Ti giả
Xe tập đi | Địu em bé
Nôi | Cũi
Cháo ăn dặm | Bột ăn dặm
Sữa công thức | Sữa mẹ
Truyện trước khi ngủ | Hát ru
Mọc răng | Tập nói
Bé trai | Bé gái
Lớp mầm | Lớp lá
Xúc xắc đồ chơi | Gặm nướu
Bảo mẫu | Cô giáo mầm non` },

  { id: 'intl-dishes', name: 'Món Âu & quốc tế', pairs: `
Salad | Nộm
Súp kem nấm | Súp bí đỏ
Pad Thái | Mì xào thập cẩm
Cơm chiên kiểu Thái | Cơm chiên Dương Châu
Lẩu nấm | Lẩu gà lá é
Vịt quay Bắc Kinh | Heo quay
Bánh mì Pháp | Bánh sừng bò
Phô mai que | Khoai tây lắc
Cà ri Ấn | Cà ri Nhật
Kebab | Shawarma
Paella | Risotto` },

  { id: 'mishaps', name: 'Tình huống dở khóc dở cười', pairs: `
Quên chìa khóa | Mất ví
Trễ xe buýt | Lỡ chuyến tàu
Bị ướt mưa | Bị bùn bắn vào
Gửi nhầm tin nhắn | Gọi nhầm số
Ngã xe | Thủng lốp
Mất điện | Mất nước
Bị chó đuổi | Bị ong đuổi
Đi nhầm nhà vệ sinh | Vào nhầm phòng
Ngủ quên | Quên báo thức
Rơi điện thoại | Vỡ màn hình
Tắc bồn cầu | Rò nước
Hết tiền giữa đường | Hết xăng giữa đường
Quên sinh nhật người yêu | Quên ngày kỷ niệm
Ngồi cạnh người ngáy | Ngồi cạnh người nói nhiều` },
];

// Chủ đề riêng cho Heads Up (mỗi dòng một từ)
const DEFAULT_HEADSUP_EXTRA_TOPICS = [
  { id: 'hu-actions', name: 'Hành động (diễn tả)', words: `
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
Bơi bướm
Đạp xe
Chèo thuyền
Bắn cung
Đánh golf
Đấm bốc
Gõ cửa
Huýt sáo
Ngáp
Xỏ kim
Cưa gỗ
Đóng đinh
Ném bóng bowling
Trượt patin
Ăn lẩu
Thổi bong bóng
Bơi ngửa
Lau kính
Trồng cây
Hái dừa
Bế em bé
Thay tã
Cho gà ăn
Ăn kem bị ê răng
Chờ thang máy
Selfie với thần tượng
Nhảy dù
Dắt xe máy hết xăng
Mặc áo mưa
Đuổi gà
Bị ong đốt` },

  { id: 'hu-vn-places', name: 'Địa danh Việt Nam', words: `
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

  { id: 'hu-legends', name: 'Cổ tích & lịch sử', words: `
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

  { id: 'hu-idioms', name: 'Thành ngữ & tục ngữ', words: `
Đàn gảy tai trâu
Nước đổ lá khoai
Ếch ngồi đáy giếng
Mèo mù vớ cá rán
Vẽ rắn thêm chân
Đẽo cày giữa đường
Ăn cháo đá bát
Cá lớn nuốt cá bé
Gậy ông đập lưng ông
Nước chảy đá mòn
Tre già măng mọc
Uống nước nhớ nguồn
Ăn quả nhớ kẻ trồng cây
Có công mài sắt có ngày nên kim
Một con ngựa đau cả tàu bỏ cỏ
Ở hiền gặp lành
Tham thì thâm
Mật ngọt chết ruồi
Nói một đằng làm một nẻo
Đi một ngày đàng học một sàng khôn
Không thầy đố mày làm nên
Thùng rỗng kêu to
Mất bò mới lo làm chuồng
Đứng núi này trông núi nọ
Ném đá giấu tay
Gần mực thì đen
Cháy nhà ra mặt chuột
Nồi nào úp vung nấy
Rút dây động rừng
Một cây làm chẳng nên non
Lá lành đùm lá rách
Ăn không ngồi rồi
Há miệng chờ sung
Tay làm hàm nhai
Trâu chậm uống nước đục
Chuột sa chĩnh gạo
Cõng rắn cắn gà nhà
Chó cắn áo rách
Nước đến chân mới nhảy
Ăn cây nào rào cây nấy` },
];
