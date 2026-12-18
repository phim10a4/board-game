# Party Games

App trò chơi nhóm, chuyền tay một điện thoại, app làm quản trò. Chạy offline, cài được ra màn hình chính (PWA). Giao diện tiếng Việt, nền tối.

**Đang có:** Undercover, Heads Up, Ma Sói Một Đêm, Ma Sói (nhiều đêm, 5–18 người, 13 vai: Sói, Sói đầu đàn, Sói trắng, Tiên tri, Bảo vệ, Phù thủy, Thợ săn, Cupid, Bán sói, Thằng ngốc, Già làng, Cáo, Dân làng; đông người thì app tự gợi ý thêm vai), Ai là Điệp viên?. Hai trò Ma Sói có app đọc lời quản trò bằng giọng tiếng Việt có sẵn trên máy, chỉnh được tốc độ đọc.

## Chạy thử trên máy tính

```bash
python3 -m http.server 8000
```

Mở trình duyệt vào `http://localhost:8000`. Phải chạy qua máy chủ như trên thì service worker (phần giúp chạy offline) mới hoạt động. Mở thẳng file `index.html` thì không.

## Đăng lên GitHub Pages

Vào repo → **Settings → Pages**, chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`. Sau đó mở link Pages trên điện thoại rồi chọn **Thêm vào màn hình chính**.

## Cấu trúc

| File | Nội dung |
|---|---|
| `js/config.js` | **Khối CONFIG:** toàn bộ luật, tham số, điểm số, thời gian. Muốn chỉnh luật thì sửa ở đây. |
| `js/words.js` | Kho từ mặc định: 1.506 cặp Undercover trong 61 chủ đề. Nguyên tắc soạn từ ở `docs/BO-TU.md`. |
| `js/storage.js` | Bộ nhớ tập trung: mọi dữ liệu nằm trong một khối duy nhất của app. |
| `js/app.js` | Khung app: điều hướng, hộp thoại, âm thanh, giọng đọc, các màn chung, Undercover và Heads Up. |
| `js/games/onenight.js` | Ma Sói Một Đêm. |
| `js/games/spy.js` | Ai là Điệp viên? |
| `js/games/werewolf.js` | Ma Sói (nhiều đêm). |
| `js/spy-locations.js` | 100 địa điểm cho Ai là Điệp viên?, mỗi nơi 8 vai. Thêm địa điểm: thêm một dòng. |
| `css/style.css` | Giao diện tối. |
| `sw.js` | Lưu sẵn app để chạy offline. **Tăng `VERSION` mỗi lần phát hành.** |
| `mockups/` | Ảnh chụp các màn hình. |

## Dữ liệu

Mọi thứ đều lưu ngay trên máy, không có máy chủ, không gửi gì lên mạng. Dữ liệu gồm người chơi, kho từ đã sửa, lịch sử, bảng điểm, cài đặt và tiến độ chống lặp từ.

Tất cả nằm gọn trong **một khối** (`party-games`). Màn Cài đặt có các nút sao lưu ra file, khôi phục từ file và xóa sạch.

- **Bản cài từ trình duyệt (PWA):** dữ liệu thuộc về trình duyệt chứ không thuộc về app. Gỡ app khỏi màn hình chính thì dữ liệu chưa chắc đã bị xóa. Muốn xóa hẳn thì dùng nút *Xóa toàn bộ dữ liệu* trong app.
- **Bản Android đóng gói bằng Capacitor (dự kiến):** dữ liệu nằm trong vùng riêng của app, gỡ app là mất sạch theo.
