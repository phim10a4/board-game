# Nguyên tắc soạn kho từ

Kho từ mặc định nằm ở `js/words.js`. Trong app (màn **Bộ từ**) vẫn sửa, thêm được.

## Undercover: cặp từ

Mỗi dòng là một cặp `Từ A | Từ B`. Một cặp tốt phải qua được 5 điều sau:

1. **Cùng loại.** Hai từ thuộc cùng một nhóm, ví dụ hai món ăn hay hai con vật.
2. **Giống nhau nhiều, khác nhau một điểm chính.** Câu mô tả chung chung đúng cho cả hai, ví dụ “ăn sáng hay gặp”, “có nước dùng”. Phải nói kỹ mới lộ khác biệt.
   - Tốt: `Phở | Bún bò Huế`, `Cà phê sữa | Bạc xỉu`, `Hổ | Sư tử`.
   - Quá xa, gián điệp lộ ngay: `Phở | Ô tô`.
   - Quá gần, không phân biệt được: `Chả giò | Nem rán`, vì đây là cùng một món.
3. **Ai cũng biết.** Dùng từ quen thuộc với người Việt, tránh từ chuyên môn hay địa phương hiếm.
4. **Mô tả được bằng một câu.** Mỗi người chỉ nói một câu mỗi vòng, nên từ quá trừu tượng sẽ khó chơi.
5. **Không nhạy cảm.** Tránh chính trị, tôn giáo gây tranh cãi, nỗi đau cá nhân hay chuyện thô tục.

Thứ tự hai từ trong một dòng không quan trọng, vì app tự chọn ngẫu nhiên từ nào thuộc về Dân.

Hiện có **1.506 cặp** chia thành **61 chủ đề**. Không có cặp nào trùng nhau, kể cả khi đảo thứ tự hai từ hay bỏ dấu.

## Heads Up: từ đơn

Heads Up tự lấy **tất cả các từ** có trong các cặp Undercover. Ngoài ra có thêm vài chủ đề riêng: Hành động, Địa danh Việt Nam, Cổ tích & lịch sử, Thành ngữ. Tổng cộng khoảng 3.000 từ.

## Chống lặp

- App nhớ mọi cặp (và mọi từ Heads Up) đã ra. Mỗi ván chỉ bốc trong những cặp **chưa chơi**. Hết cả kho thì mới quay vòng lại từ đầu.
- Màn **Bộ từ** hiện tiến độ, ví dụ “Đã chơi 37/1506”. Có nút đặt lại nếu muốn.
- Mỗi ván dùng một cặp. Nếu một buổi chơi khoảng 15 ván thì 1.500 cặp đủ cho khoảng **100 buổi** trước khi gặp lại cặp cũ.

## Thêm từ vào file gốc

- **Thêm chủ đề mới:** thêm một khối `{ id: 'ten-moi', name: '...', pairs: \`...\` }`. `id` phải khác mọi id đã có và **không bao giờ đổi**.
- **Thêm cặp vào chủ đề đã có:** thêm dòng vào trong khối của chủ đề đó.
- **Sau khi sửa:** tăng `WORDS_VERSION`. Những máy đã cài app sẽ nhận từ mới. Chủ đề nào người dùng đã tự sửa trong app thì giữ nguyên, không bị ghi đè.
