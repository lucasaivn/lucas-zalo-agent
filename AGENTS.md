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
- `src/crm.js`: sổ khách, mọi bảng của phần Bán hàng, ai đang chờ, ai tới hẹn (tính bằng luật).
- `src/phan-tich.js`: agent đọc chat và ghi chú ngoài, chấm điểm, gợi ý tin. `locPhanTich()` chỉ giữ phần đúng khuôn.
- `src/ban-hang.js`: kho và báo giá. `src/doi-tac.js`: nhà cung cấp, giá đầu vào.
- `src/duyet.js`: soạn sẵn tin chờ duyệt. `src/don-hang.js`: đơn, cọc, QR, giao, lắp, bảo hành. `src/qr.js`: mã VietQR tự tạo. `src/bao-cao.js`: lý do mất khách, câu hay hỏi, tốc độ trả lời.
- `src/chien-dich.js`: gửi tin theo nhóm, tự chúc ngày lễ, nhắc buổi sáng. `src/am-lich.js`, `src/than-so.js`: phép tính thuần.
- `src/api-ban-hang.js`: API phần Bán hàng. `public/ban-hang.js`, `public/don-bao-cao.js`, `public/trang-chu.js`: giao diện phần Bán hàng. `public/do-thi.js`: đồ thị SVG tự vẽ.
- `src/bang-dieu-khien.js`: số liệu trang chủ, chỉ đếm từ sổ. `src/hop-sale.js`: biên bản và giao việc.
- `public/giao-dien.css` đè lên `public/app.css` và giữ mọi màu trong biến theo `data-bo`. Thêm trang mới thì khai báo trong `NHOM` ở `public/app.js`. Không viết màu cứng, vì có cả nền sáng lẫn nền tối.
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
- Gửi tin theo nhóm phải giữ các chốt trong `nhipGui()` và `viSaoKhong()`: chỉ gửi người đã từng nhắn cho mình, bỏ người không muốn nhận, giãn cách, khung giờ, trần mỗi ngày, ba lỗi liền thì dừng, không gửi lại tin chưa rõ đã tới chưa. Không làm tính năng tự kết bạn hay nhắn người lạ: dễ bị Zalo khóa số.
- Giá, số lượng, tổng tiền trong báo giá do máy lấy từ kho và tính. AI chỉ chọn mã và số lượng. Giảm giá, chốt đơn, chuyển sang "Không mua" phải có người bấm.
- Điểm, nóng lạnh, DISC, ghi chú nội bộ, số tồn thật và giá đối tác không được có trong lời nhắc của câu trả lời gửi khách.
- Đã nhận tiền hay chưa chỉ do người bán xác nhận. Lời khách "đã chuyển rồi" không được đổi trạng thái đơn.
- Tin ở Duyệt nhanh chỉ gửi khi người bán bấm từng tin, và không gửi nếu khách vừa nhắn thêm. Không thêm nút gửi hết.
- Việc trong biên bản họp sale chỉ được giao khi người bán xác nhận. Tự họp ban đêm cũng không được tự giao.
- Câu AI soạn được chấm theo việc người bán làm thật (gửi nguyên, sửa, bỏ), không để AI tự chấm mình.
- Lý do mất khách do AI xếp phải có câu trích đúng lời khách; lý do người bán ghi thì AI không sửa.
- Giá rút từ chat đối tác phải khớp với câu trích trong tin thật, và chờ người xác nhận.
- Thần số học không dùng để chấm điểm, và luôn ghi là chỉ để tham khảo.

## Kiểm tra

Chạy `npm test` sau mỗi lần sửa phần `src/`, và thêm bài kiểm tra cho hành vi mới. Xem giao diện bằng `npm run demo` (cổng 3898), phần Bán hàng bằng `npm run demo:sale` (cổng 3897, đóng vai khách được, tin không ra Zalo). Không gửi tin Zalo thật để thử khi người dùng chưa đồng ý.
