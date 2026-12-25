# Hướng dẫn cho AI khi sửa bộ bot này

Người dùng thường không phải lập trình viên. Giải thích bằng tiếng Việt đời thường, tự chạy thử rồi mới báo xong.

## Cấu trúc

- `src/index.js`: khởi động.
- `src/zalo.js`: nối Zalo qua `zca-js`, đổi tin Zalo thành một đối tượng tin chung, gửi tin.
- `src/tro-ly.js`: ghi tin, hàm `xet()` quyết định có trả lời không, `dungLoiNhac()` dựng lời nhắc, `traLoi()` soạn và gửi.
- `src/bo-nao.js`: đọc và tìm trong kho Obsidian, ghi nhật ký hội thoại.
- `src/ai.js`: gọi Codex, Claude Code hoặc API. Thêm nguồn AI mới thì thêm vào `NGUON`.
- `src/so-tin.js`: SQLite. `src/hen-gio.js`: lịch hẹn. `src/may-chu.js`: API của trang quản trị.
- `public/`: giao diện, HTML/CSS/JS thuần, không có bước build. Mỗi trang là một hàm trong `TRANG`.
- `data/`: dữ liệu thật và phiên Zalo. Không đọc ra màn hình, không commit.

Node 22.13 trở lên, ES modules, thư viện duy nhất là `zca-js`. Tên biến và hàm viết tiếng Việt không dấu.

## Những điều phải giữ

- AI trả lời Zalo chỉ được soạn chữ. Không bật công cụ chạy lệnh, đọc file hay vào mạng cho nó, vì tin nhắn đến từ người lạ.
- Lời nhắc chỉ chứa lịch sử của đúng cuộc đang trả lời. Thư mục `Hoi thoai Zalo` không được làm nguồn trả lời.
- Chỉ đọc các thư mục người dùng đã chọn. Đường dẫn từ trình duyệt phải đi qua `duongGhiChu()`.
- Lỗi AI thì ghi lên trang quản trị, không gửi ra Zalo.
- Trang quản trị chỉ nghe ở 127.0.0.1, kiểm `Host`, và yêu cầu ghi phải có header `x-bot`. Muốn mở ra Internet thì phải thêm đăng nhập trước.
- Không trả khóa API về trình duyệt.
- Không làm tính năng nhắn hàng loạt hay tự kết bạn: dễ bị Zalo khóa số.

## Kiểm tra

Chạy `npm test` sau mỗi lần sửa phần `src/`, và thêm bài kiểm tra cho hành vi mới. Xem giao diện bằng `npm run demo` (cổng 3898). Không gửi tin Zalo thật để thử khi người dùng chưa đồng ý.
