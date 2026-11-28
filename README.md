# Ngũ Uẩn và quan niệm về con người trong Phật giáo

Bài trình chiếu tương tác — Lớp Định III · Niên khóa 2024–2027.
Slide bìa "Ngũ Uẩn" → giới thiệu trò chơi → mini game **"Chinh Phục Núi Pháp Bảo"**.

## Mở bài trình chiếu

1. Mở `index.html` (nhấp đúp, hoặc mở trang đã deploy) bằng **Chrome** hoặc **Edge** bản mới.
2. Bấm **F** để toàn màn hình (nhạc bìa bắt đầu sau lần bấm phím đầu tiên).
3. Không cần Internet, không cần cài đặt: ảnh, font và âm thanh đã đóng gói sẵn.

## Phím tắt

| Phím | Chức năng |
|---|---|
| → · Space · PageDown · bút trình chiếu | Hiện ý tiếp theo / sang slide sau |
| ← · PageUp | Lùi lại |
| Home / End | Về đầu / về cuối |
| F | Bật/tắt toàn màn hình |
| M | Tắt/bật âm thanh |
| G | Nhảy thẳng tới trò chơi |

**Trong trò chơi:**

| Phím | Chức năng |
|---|---|
| Enter | Bắt đầu · xác nhận đáp án · tiếp tục |
| 1–4 hoặc A–D | Chọn đáp án |
| N | Tiếp tục |
| **Giữ H** | Xem đáp án đúng (nhả ra là ẩn) — chỉ người dẫn dùng |
| S | Bỏ qua câu khởi động |
| T | Bật/tắt đồng hồ (và nhạc) đếm ngược |
| P | Mở/đóng ngăn điều khiển của người dẫn |
| R | Chơi lại từ đầu (đang chơi dở thì bấm 2 lần) |

Mỗi câu hỏi 15 giây. Trả lời sai câu chính thì đi đường vòng và trả lời một câu phụ; sai câu phụ thì công bố đáp án rồi đi tiếp. Khi đang chơi, phím chuyển slide bị khóa để tránh lỡ tay. Lỡ tải lại trang giữa ván thì trò chơi tiếp tục đúng chỗ cũ.

## Âm thanh

| Lúc nào | Âm thanh |
|---|---|
| Slide bìa | Nhạc chào mừng (lặp) |
| Slide giới thiệu trò chơi | Nhạc nền luật chơi (lặp) |
| Vào bản đồ | Tiếng chuyển slide |
| Bắt đầu hành trình | Nhạc khởi hành |
| Mỗi câu hỏi | Nhạc đếm ngược 15 giây, chạy cùng đồng hồ |
| Chọn đáp án · Đúng · Sai | Tiếng "tách" · tiếng đúng · tiếng sai |
| Hiện đường vòng | Tiếng chướng ngại vật |
| Lên tới Đỉnh Pháp Bảo | Nhạc chiến thắng, sau đó nhạc chào mừng |

Sang slide khác thì nhạc của slide cũ tắt.

## Hiệu ứng

- Slide giới thiệu trò chơi: tiêu đề bay lên, vệt sáng vàng lướt qua chữ, pháo giấy cỡ lớn bắn từ hai góc dưới mỗi 2,5 giây cho tới khi chuyển slide, cánh sen rơi nhẹ.
- Trả lời đúng (câu khởi động, câu chính, câu phụ): pháo giấy bung ra từ ô đáp án đúng.
- Lên tới Đỉnh Pháp Bảo: hai ống pháo giấy, mưa giấy và cánh sen rơi.

Hiệu ứng tự giảm bớt khi máy bật chế độ "giảm chuyển động" (reduce motion). Mã nằm trong `js/effects.js`, không dùng thư viện ngoài.

## Sửa nội dung

- Câu hỏi trò chơi: `js/questions.js`.
- Chữ trên slide: `index.html`.
- Âm thanh: `js/audio.js` (file trong `assets/audio/`).

## Nguồn

- Câu hỏi: 5 câu chính và câu phụ cổng 1 lấy từ Tạp chí Nghiên cứu Phật học, "Đố vui Phật học: Bộ câu hỏi về Ngũ uẩn" (11/04/2025); các câu còn lại do người biên soạn soạn, đối chiếu Tương Ưng Bộ SN 22.59, Trung Bộ MN 38 (bản dịch HT. Thích Minh Châu).
- Ảnh slide giới thiệu trò chơi: "Entrance chua thien mu" — Gaodanielbo, Wikimedia Commons, CC BY 4.0.
- Ảnh cổng thử thách: tam quan chùa cổ xứ Huế — sovaba.travel.
- Ảnh bìa và bản đồ: ảnh AI do người trình bày cung cấp.
- Font: Be Vietnam Pro (SIL Open Font License).
- Nhạc và hiệu ứng âm thanh: lấy từ file trình chiếu trò chơi "Trí tuệ toả sáng" (Khoá tu mùa hè 2026). Một số bản nhạc có bản quyền (nhạc chương trình truyền hình, Beethoven Virus): chỉ dùng trình chiếu trong lớp.

Bản đầy đủ 19 slide bài giảng, kịch bản lời dẫn, ảnh gốc, công cụ build và kiểm thử được lưu ở thư mục `dinh-3-luu-tru` (cạnh thư mục này).
