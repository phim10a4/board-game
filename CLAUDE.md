# Ghi chú cho Claude: dự án Party Games

## Bối cảnh
- App trò chơi nhóm, chạy offline. Chuyền tay một máy, app làm quản trò. Nhóm thường có 4–5 người, đôi khi 7–8 người.
- Viết bằng HTML/CSS/JS thuần, không có bước build. Chạy dạng PWA, đăng bằng GitHub Pages. Sau này đóng gói Android bằng Capacitor.
- Lộ trình: (1) MVP Undercover + Heads Up, đã xong; (2) Ma Sói Một Đêm, có giọng đọc tiếng Việt bằng `speechSynthesis` sẵn trên máy (module `Voice` trong `app.js`), đã xong; (3) "Ai là Điệp viên?" (kiểu Spyfall, tên và địa điểm tự soạn), đã xong; (4) Ma Sói đầy đủ (`js/games/werewolf.js`, mã trò `ww`), đã xong. Tiếp theo: đóng gói Android bằng Capacitor.
- Mỗi trò mới đặt trong `js/games/<tên>.js`, gắn màn hình vào `SCREENS`, ván dở lưu qua `Current.save('<mã trò>', ...)` (thêm mã vào `Current.state`, `GAME_NAMES`, `resumeGame`).
- Undercover là game chính. Kho cặp từ phải lớn và không được lặp.

## Quy ước bắt buộc
- **Mọi luật và tham số** đặt trong khối `CONFIG` ở `js/config.js`. Không viết cứng con số luật vào code.
- **Bộ nhớ tập trung:** mọi dữ liệu đọc/ghi qua `Store` trong `js/storage.js`, gom vào một khóa duy nhất. Không gọi `localStorage` trực tiếp ở chỗ khác. Thêm loại dữ liệu mới thì ghi vào `Store.SCHEMA`.
- **Kho từ:** mỗi chủ đề có `id` cố định, không bao giờ đổi. Sửa `js/words.js` xong thì tăng `WORDS_VERSION`. Kiểm tra không trùng cặp, coi như trùng cả khi đảo thứ tự hai từ hoặc bỏ dấu. Nguyên tắc soạn từ ở `docs/BO-TU.md`.
- **Phát hành:** tăng `CONFIG.version` và `VERSION` trong `sw.js` cùng lúc. Có file mới thì thêm vào danh sách `ASSETS` của `sw.js`.
- **Ưu tiên trải nghiệm người dùng (UX/UI):**
  - Nút to, dễ bấm bằng một tay.
  - Không dùng `alert`/`confirm` của trình duyệt, dùng `modal`/`ask`/`tell`.
  - Nút Back của Android phải hoạt động đúng.
  - Có rung và âm thanh phản hồi.
  - Màn hình bí mật phải bấm giữ mới hiện.
  - Mọi thao tác phá dữ liệu phải hỏi xác nhận.
- **Ngôn ngữ:** giao diện và chú thích code viết bằng tiếng Việt.
- **Kiểm thử:** sau mỗi thay đổi, chạy thử bằng Playwright ở cỡ màn hình điện thoại và xem lại ảnh chụp các màn bị ảnh hưởng.
- **Khi trả code cho người dùng:** người dùng không đọc code từng dòng. Gửi file đầy đủ, không gửi diff.
