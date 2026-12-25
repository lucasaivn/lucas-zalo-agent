# Bot Zalo có bộ não Obsidian

Con bot chạy ngay trên máy bạn, dùng một số Zalo phụ. Nó làm hai việc:

1. **Trả lời từ bộ não số.** Có người hỏi, bot tra ghi chú trong kho Obsidian của bạn rồi soạn câu trả lời. Không có trong ghi chú thì bot nói chưa có thông tin.
2. **Lưu mọi cuộc trò chuyện.** Tin trong nhóm và tin nhắn riêng đều được ghi lại, kể cả khi bot không trả lời. Mỗi nhóm một thư mục, mỗi ngày một file, mở được bằng Obsidian.

AI chạy bằng tài khoản ChatGPT hoặc Claude bạn đang có, không bắt buộc mua khóa API.

![Trang tổng quan](anh/tong-quan.jpg)

![Hộp thư](anh/hop-thu.jpg)

![Trang Bot: tên, nhiệm vụ, tính cách](anh/bot.jpg)

*Tên và tin nhắn trong ảnh là dữ liệu mẫu.*

## Cần chuẩn bị

- Máy tính Windows, Mac hoặc Linux.
- [Node.js](https://nodejs.org/en/download) bản LTS, từ 22.13 trở lên. Đây là phần mềm nền để chạy bot.
- Một **số Zalo phụ**, đang đăng nhập trên điện thoại. Đừng dùng số chính, xem phần [Lưu ý](#lưu-ý-trước-khi-dùng).
- Một tài khoản ChatGPT hoặc Claude, hoặc một khóa API.
- Một kho Obsidian hay thư mục bất kỳ có file `.md`. Chưa có thì dùng kho mẫu đi kèm để thử.

## Cài đặt

1. Bấm nút **Code** màu xanh ở đầu trang này, chọn **Download ZIP**, rồi giải nén. Ai quen Git thì `git clone` cũng được.
2. Windows: bấm đúp file **`chay.bat`**. Mac, Linux: mở cửa sổ dòng lệnh trong thư mục và gõ `sh chay.sh`.
3. Lần đầu máy tải thư viện khoảng một phút, rồi tự mở trang quản trị ở http://localhost:3899.

Giữ cửa sổ dòng lệnh mở trong lúc dùng. Đóng cửa sổ là bot dừng.

## Dùng lần đầu

1. **Trang AI:** bấm Cài đặt nếu máy chưa có, rồi bấm Đăng nhập. Xong thì bấm Kiểm tra lại và chọn "Dùng cái này".
2. **Trang Chat thử:** hỏi một câu có trong kho mẫu, ví dụ "phòng đôi cuối tuần bao nhiêu?", rồi một câu không có, ví dụ "có cho mang chó không?".
3. **Trang Bộ não Obsidian:** chọn kho Obsidian của bạn, rồi tick những thư mục bot được đọc.
4. **Trang Bot:** đặt tên, nhiệm vụ, tính cách và việc không được làm.
5. **Trang Kết nối Zalo:** bấm Lấy mã QR, dùng điện thoại có số phụ quét.
6. Bật công tắc **Bot đang trả lời** ở góc trên bên phải. Khi tắt, bot vẫn nghe và ghi.

Mặc định, trong nhóm bot chỉ trả lời khi được tag hoặc khi có người trả lời vào tin của nó. Nhắn riêng thì bot trả lời mọi tin. Khi bạn tự nhắn vào một cuộc, bot nghỉ 30 phút ở cuộc đó.

## Nối kho Obsidian

Vào trang **Bộ não Obsidian**. Bot tự tìm các kho Obsidian đã mở trên máy, bạn bấm vào tên kho là xong. Không thấy thì dán đường dẫn thư mục kho.

- Tick thư mục nào thì bot chỉ đọc thư mục đó.
- Sửa ghi chú trong Obsidian là bot dùng nội dung mới ngay, không phải nạp lại.
- Dùng ô **Thử tìm** để xem một câu hỏi sẽ ra ghi chú nào.
- Hội thoại Zalo được ghi ngược vào kho, trong thư mục `Hoi thoai Zalo`.

## Đặt tên, nhiệm vụ và tính cách

Vào trang **Bot**, viết như đang dặn một nhân viên mới, rồi bấm Lưu.

| Ô | Ví dụ |
|---|---|
| Tên bot | Mây |
| Nhiệm vụ | Tư vấn phòng và báo giá. Khách muốn đặt thì hỏi ngày đến, số người, rồi báo lễ tân. |
| Tính cách và cách nói chuyện | Trẻ trung, hài nhẹ. Xưng "Mây", gọi người nhắn là "sếp". Tối đa ba câu, luôn kết bằng một câu hỏi. |
| Không được làm | Không tự giảm giá, không hứa còn phòng. |

Ô **Điều bot luôn phải nhớ** dành cho việc quan trọng, ngắn hạn, như lịch nghỉ lễ. Đổi xong thì qua trang **Chat thử** nói vài câu, ưng rồi mới bật công tắc.

## Lưu ý trước khi dùng

- **Zalo có thể khóa tài khoản.** Bot nối qua [zca-js](https://github.com/RFS-ADRENO/zca-js), một thư viện không phải của Zalo. Hãy dùng số phụ, không nhắn hàng loạt, không kết bạn dồn dập.
- **Không mở Zalo Web bằng số đó khi bot đang chạy**, vì bot sẽ bị ngắt.
- **Tắt máy là bot nghỉ.** Tin đến lúc đó có thể không được ghi.
- **Ai nhắn cho bot cũng có thể hỏi ra nội dung trong thư mục bạn đã tick.** Đừng tick thư mục có lương, mật khẩu, thông tin riêng của khách.
- **Báo cho nhóm biết có bot ghi tin.**
- Câu hỏi, các tin gần nhất và ghi chú liên quan được gửi tới nhà cung cấp AI bạn chọn để soạn câu trả lời.
- Gói ChatGPT và Claude có hạn mức. Bot phục vụ khách thật cả ngày thì nên dùng khóa API và xem điều khoản của nhà cung cấp.

## Dữ liệu nằm ở đâu

| Thứ | Chỗ lưu |
|---|---|
| Tin nhắn, liên hệ, lịch hẹn | `data/so-tin.db` |
| Phiên đăng nhập Zalo | `data/zalo-phien.json` |
| Cài đặt và khóa API | `data/cau-hinh.json` |
| Nhật ký hội thoại để đọc | thư mục `Hoi thoai Zalo` trong kho Obsidian |

Thư mục `data` cho phép người khác vào Zalo của bạn, nên đừng gửi cho ai và đừng đẩy lên GitHub. File `.gitignore` đã chặn sẵn thư mục này. Trang quản trị chỉ mở được trên chính máy đang chạy bot.

Bot không dùng nhật ký hội thoại để trả lời người khác, để chuyện của nhóm này không lọt sang nhóm kia.

## Tự phát triển tiếp

Mở thư mục này bằng Claude Code hoặc Codex rồi nói điều bạn muốn. File `AGENTS.md` đã ghi sẵn cách bot hoạt động để AI đọc trước khi sửa. Vài ý để bắt đầu:

- "Khi khách để lại số điện thoại thì ghi vào một file trong Obsidian và nhắn riêng cho tôi."
- "Mỗi tối 9 giờ tóm tắt các nhóm trong ngày thành một ghi chú."
- "Thêm trang báo cáo câu hỏi nào khách hỏi nhiều nhất."
- "Cho bot chạy 24/7 trên máy chủ bằng Docker."

| Lệnh | Việc |
|---|---|
| `npm start` | Chạy bot |
| `npm run demo` | Xem giao diện với dữ liệu mẫu, không cần Zalo |
| `npm test` | Kiểm tra lại sau khi sửa mã |

## Khi gặp trục trặc

| Hiện tượng | Cách xử lý |
|---|---|
| Bấm Đăng nhập AI mà không thấy cửa sổ | Mở PowerShell, gõ `codex login` hoặc `claude auth login` |
| PowerShell báo không chạy được script | Mở Command Prompt (gõ `cmd` ở nút Start) rồi chạy lại lệnh đó |
| Bot báo Zalo Web mở ở nơi khác | Đóng Zalo Web, bấm "Nối lại" |
| Quét QR xong vẫn không nối | Bấm "Lấy mã khác" và quét lại |
| Bot không trả lời | Xem trang Nhật ký, lỗi được ghi rõ ở đó |
| Báo cổng 3899 đang bận | Bot đã chạy ở cửa sổ khác, mở http://localhost:3899 |

## Giấy phép

MIT. Bộ mẫu của Lucas Nguyễn, [lucas.ai.vn](https://lucas.ai.vn). Dự án độc lập, không liên kết với Zalo, OpenAI, Anthropic hay Obsidian.
