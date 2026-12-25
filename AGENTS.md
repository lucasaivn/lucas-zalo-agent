# Hướng dẫn cho AI khi sửa bộ bot này

Người dùng thường không phải lập trình viên. Giải thích bằng tiếng Việt đời thường, tự chạy thử rồi mới báo xong.

## Cấu trúc

- `src/index.js`: khởi động.
- `src/zalo.js`: nối Zalo qua `zca-js`, đổi tin Zalo thành một đối tượng tin chung, gửi tin.
- `src/tro-ly.js`: ghi tin, `xet()` quyết định có trả lời không, `lamQuen()` làm quen nhóm mới, `dungLoiNhac()` dựng lời nhắc, `traLoi()` soạn và gửi.
- `src/ho-so.js`: hồ sơ từng cuộc (nhóm là gì, ai là ai, việc, điều đã chốt). AI trả JSON, `locHoSo()` chỉ giữ phần đúng khuôn.
- `src/tai-lieu.js`: tải và rút chữ từ file thả vào nhóm, chọn phần đưa cho AI.
- `src/hanh-dong.js`: việc AI được nhờ máy làm (nhắc, bỏ nhắc, ghi nhớ, nhớ chung, hỏi chủ, trả lời hộ, dặn nhóm). Thêm việc mới ở `thucHien()` và `VIEC` trong `tro-ly.js`.
- `src/gui.js`: mọi tin bot gửi ra Zalo đều đi qua `guiVaGhi()`.
- `src/bo-nao.js`: đọc và tìm trong kho Obsidian, ghi nhật ký hội thoại.
- `src/ai.js`: gọi Codex, Claude Code hoặc API. Thêm nguồn AI mới thì thêm vào `NGUON`.
- `src/so-tin.js`: SQLite. `src/hen-gio.js`: lịch hẹn. `src/may-chu.js`: API của trang quản trị.
- `public/`: giao diện, HTML/CSS/JS thuần, không có bước build. Mỗi trang là một hàm trong `TRANG`.
- `data/`: dữ liệu thật và phiên Zalo. Không đọc ra màn hình, không commit.

Node 22.13 trở lên, ES modules, chỉ hai thư viện: `zca-js` và `unpdf` (đọc PDF). Tên biến và hàm viết tiếng Việt không dấu.

## Những điều phải giữ

- AI trả lời Zalo chỉ được soạn chữ và đề nghị việc bằng JSON. Không bật công cụ chạy lệnh, đọc file hay vào mạng cho nó, vì tin nhắn đến từ người lạ.
- Việc AI đề nghị phải được `thucHien()` kiểm lại: đúng cuộc, đúng người, đúng giờ. Câu xác nhận do máy viết, không để AI tự nói là đã làm.
- Việc chạm tới nhóm khác chỉ dành cho chủ bot, nhận ra bằng mã Zalo `chuId`, không bằng tên hay lời tự xưng.
- Bot không hứa điều máy không làm. Nói "đã chuyển cho người phụ trách" thì phải có dòng trong bảng `canHoi`.
- File trong nhóm nào chỉ dùng cho nhóm đó. Chỉ tải từ máy chủ file của Zalo.
- Lời nhắc chỉ chứa lịch sử của đúng cuộc đang trả lời. Thư mục `Hoi thoai Zalo` không được làm nguồn trả lời.
- Chỉ đọc các thư mục người dùng đã chọn. Đường dẫn từ trình duyệt phải đi qua `duongGhiChu()`.
- Lỗi AI thì ghi lên trang quản trị, không gửi ra Zalo.
- Trang quản trị chỉ nghe ở 127.0.0.1, kiểm `Host`, và yêu cầu ghi phải có header `x-bot`. Muốn mở ra Internet thì phải thêm đăng nhập trước.
- Không trả khóa API về trình duyệt.
- Không làm tính năng nhắn hàng loạt hay tự kết bạn: dễ bị Zalo khóa số.

## Kiểm tra

Chạy `npm test` sau mỗi lần sửa phần `src/`, và thêm bài kiểm tra cho hành vi mới. Xem giao diện bằng `npm run demo` (cổng 3898). Không gửi tin Zalo thật để thử khi người dùng chưa đồng ý.
