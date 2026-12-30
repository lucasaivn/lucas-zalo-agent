# Bot Zalo có bộ não Obsidian

**Bản số 3** (30/12/2026): thêm sổ khách hàng và agent giúp sale, giao diện mới. Đang dùng bản cũ thì xem mục [Nâng cấp từ bản cũ](#nâng-cấp-từ-bản-cũ).

Con bot chạy ngay trên máy bạn, dùng một số Zalo phụ. Nó làm sáu việc:

1. **Trả lời từ bộ não số.** Có người hỏi, bot tra ghi chú trong kho Obsidian của bạn rồi soạn câu trả lời. Không có trong ghi chú thì bot nói chưa có thông tin.
2. **Lưu mọi cuộc trò chuyện.** Tin trong nhóm và tin nhắn riêng đều được ghi lại, kể cả khi bot không trả lời. Mỗi nhóm một thư mục, mỗi ngày một file, mở được bằng Obsidian.
3. **Hiểu nhóm.** Vừa được thêm vào nhóm, bot đọc các tin Zalo còn cho xem, tự lập hồ sơ: nhóm để làm gì, ai là ai, đang làm gì, cần hỗ trợ gì. Chỗ nào chưa rõ thì bot nhắn riêng hỏi bạn.
4. **Đọc file thả vào nhóm.** Word, PDF, PowerPoint, Excel. Thả file hướng dẫn vào rồi tag bot nhờ chỉ từng bước, ai làm gì, nộp gì, lúc nào.
5. **Nhắc việc và báo lại.** Nói "8 giờ sáng mai nhắc Lan nộp báo cáo", tới giờ bot tag đúng Lan. Câu nào chưa có thông tin thì bot chuyển cho bạn, bạn trả lời xong bot gửi lại đúng người hỏi.

6. **Giúp sale chăm khách.** Sổ khách nối với từng cuộc Zalo, chấm điểm cơ hội, nhắc đúng hẹn, soạn báo giá, chúc ngày lễ. Xem mục [Bán hàng](#bán-hàng).

AI chạy bằng tài khoản ChatGPT hoặc Claude bạn đang có, không bắt buộc mua khóa API.

![Trang tổng quan](anh/tong-quan.jpg)

![Hồ sơ một khách: đang trao đổi tới đâu, điểm cơ hội, nên nhắn gì tiếp](anh/khach-hang.jpg)

![Hộp thư](anh/hop-thu.jpg)

![Hồ sơ bot tự lập cho một nhóm](anh/ho-so-nhom.jpg)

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
6. **Chọn chủ bot:** dùng Zalo chính của bạn nhắn cho số bot một tin, rồi vào trang Bot, ô **Chủ bot**, chọn tên mình. Hai số nên kết bạn với nhau để bot nhắn riêng được.
7. Bật công tắc **Bot đang trả lời** ở góc trên bên phải. Khi tắt, bot vẫn nghe và ghi.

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

## Cho bot hiểu nhóm

Thêm số bot vào nhóm là xong, không phải cấu hình gì thêm. Bot đọc nhóm, lập hồ sơ, rồi nhắn riêng cho chủ bot: em hiểu nhóm này như vậy đúng chưa, còn mấy điều chưa rõ. Bạn trả lời ngay trong Zalo, bot ghi vào hồ sơ.

Vào trang **Nhóm Zalo**, bấm **Hồ sơ** để xem bot đang hiểu gì. Hiểu sai chỗ nào thì sửa ở ô **Bạn dặn bot về cuộc này**, bot tin phần đó nhất.

| Muốn gì | Nói trong nhóm |
|---|---|
| Hướng dẫn từ file | Thả file vào, rồi "@Bot đọc file này, hướng dẫn từng bước cho từng người" |
| Nhắc việc | "@Bot 16h30 các ngày làm việc nhắc Tú nạp file" |
| Bỏ nhắc | "@Bot thôi không nhắc Tú nữa" |
| Nhờ nhớ | "@Bot nhớ giúp: phiếu xuất phải có chữ ký tổ trưởng" |

Người vừa được bot trả lời có thể hỏi tiếp trong 2 phút mà không cần tag lại.

Chủ bot nhắn riêng thì hỏi được chuyện của mọi nhóm bot được trả lời, ví dụ "nhóm xưởng hôm nay có gì kẹt không?", và đặt nhắc hộ cho từng nhóm. Người khác chỉ hỏi được chuyện của đúng cuộc họ đang ở.

**Những điều bot chưa làm được:** đọc chữ trong ảnh, nghe tin thoại, xem video. File PDF chụp ảnh cũng không đọc được. Máy tắt đúng lúc tới giờ nhắc thì bot báo cho chủ là đã lỡ, không gửi bù.

## Bán hàng

Muốn xem trước thì bấm đúp `chay-mau-ban-hang.bat`: một cửa hàng quạt trần mẫu, đóng vai khách được, không tin nào ra Zalo thật. Các bước làm thử nằm trong [BUOI-3.md](BUOI-3.md).

**Lưu ý:** phần bán hàng mới được thử trên cửa hàng mẫu. Gửi ảnh, PDF và gửi theo nhóm chưa được thử trên Zalo thật, nên hãy gửi thử cho chính bạn trước khi gửi cho khách.

| Trang | Để làm gì |
|---|---|
| Trang chủ | Khách cần xử lý, lượt khách nhắn, tốc độ trả lời, tiền theo ngày, tuần, tháng. Bấm vào số là mở bảng xử lý nhanh |
| Họp sale | Agent viết biên bản cuối ngày và đề xuất việc. Bạn tick việc nào thì việc đó mới được giao |
| Duyệt nhanh | Agent soạn sẵn tin cho khách đang chờ, tới hẹn, tới hạn bảo dưỡng. Bạn đọc, sửa rồi gửi từng tin |
| Khách hàng | Mỗi khách nối với một cuộc Zalo. Agent tự cập nhật đang trao đổi tới đâu, giai đoạn, nóng ấm lạnh, điểm, cách nói chuyện |
| Báo giá, Kho hàng | AI chọn hàng theo lời khách, máy lấy giá từ kho và tính tiền, bạn duyệt rồi gửi kèm PDF |
| Đơn hàng | Từ lúc chốt: cọc, mã QR chuyển khoản đúng số tiền, giao, lắp, phiếu bảo hành, nhắc bảo dưỡng |
| Báo cáo | Vì sao khách không mua (kèm lời khách), khách hay hỏi gì, trả lời nhanh hay chậm, khách nào đang nguội |
| Gửi tin theo nhóm | Một nội dung, mỗi khách nhận một bản đúng tên, xưng hô, nam nữ. Kèm được ảnh, tệp |
| Tự chúc ngày lễ | Bật công tắc từng dịp. Chọn tự gửi luôn hoặc soạn sẵn chờ duyệt |
| Đối tác | Rút giá nhà cung cấp từ chat và so các bên |
| Luồng bán hàng | Các giai đoạn, số ngày nhắc, việc cần làm theo công ty bạn |
| Giao diện | Bốn bộ màu, màu nhấn riêng, cỡ chữ |

- Trao đổi ngoài Zalo (gọi điện, gặp mặt) thì ghi vào hồ sơ khách, agent đọc cả phần đó.
- Mã QR được tạo ngay trên máy theo chuẩn VietQR, không gửi số tài khoản cho dịch vụ nào. Bot không biết tiền đã về hay chưa, bạn phải tự xác nhận.
- PDF được tạo bằng Edge hoặc Chrome có sẵn trên máy. Không có thì bot gửi báo giá dạng tin nhắn.
- Tin gửi theo nhóm và lời chúc chỉ tới người **đã từng nhắn cho bạn**, cách nhau 45 tới 120 giây, tối đa 50 tin mỗi ngày. Các mức này giảm nguy cơ chứ không loại hẳn việc Zalo khóa số.
- Máy tắt suốt ngày lễ thì lời chúc hôm đó không được gửi.
- Mỗi lần agent đọc lại một khách là một lượt AI.

## Lưu ý trước khi dùng

- **Zalo có thể khóa tài khoản.** Bot nối qua [zca-js](https://github.com/RFS-ADRENO/zca-js), một thư viện không phải của Zalo. Hãy dùng số phụ, gửi tin theo nhóm ở mức chậm, không kết bạn dồn dập.
- **Không mở Zalo Web bằng số đó khi bot đang chạy**, vì bot sẽ bị ngắt.
- **Tắt máy là bot nghỉ.** Tin đến lúc đó có thể không được ghi.
- **Ai nhắn cho bot cũng có thể hỏi ra nội dung trong thư mục bạn đã tick.** Đừng tick thư mục có lương, mật khẩu, thông tin riêng của khách.
- **Báo cho nhóm biết có bot ghi tin.**
- Câu hỏi, các tin gần nhất, hồ sơ nhóm, file trong nhóm và ghi chú liên quan được gửi tới nhà cung cấp AI bạn chọn để soạn câu trả lời.
- **Chọn đúng chủ bot.** Người này hỏi được chuyện của mọi nhóm.
- Mỗi câu trả lời và mỗi lần cập nhật hồ sơ là một lượt AI. Muốn tiết kiệm thì vào trang Bot, tăng số tin mới giữa hai lần cập nhật, hoặc tắt lập hồ sơ.
- Gói ChatGPT và Claude có hạn mức. Bot phục vụ khách thật cả ngày thì nên dùng khóa API và xem điều khoản của nhà cung cấp.

## Dữ liệu nằm ở đâu

| Thứ | Chỗ lưu |
|---|---|
| Tin nhắn, liên hệ, hồ sơ, chữ trong file, lịch hẹn, sổ khách, kho, báo giá, đối tác | `data/so-tin.db` |
| Phiên đăng nhập Zalo | `data/zalo-phien.json` |
| Cài đặt và khóa API | `data/cau-hinh.json` |
| Nhật ký hội thoại, hồ sơ nhóm, chữ trong file | thư mục `Hoi thoai Zalo` trong kho Obsidian |
| Câu bạn trả lời giúp và cho bot nhớ | ghi chú `Cau hoi da tra loi.md` trong thư mục bot được đọc |

Thư mục `data` cho phép người khác vào Zalo của bạn, nên đừng gửi cho ai và đừng đẩy lên GitHub. File `.gitignore` đã chặn sẵn thư mục này. Trang quản trị chỉ mở được trên chính máy đang chạy bot.

Bot không dùng nhật ký hội thoại để trả lời người khác, để chuyện của nhóm này không lọt sang nhóm kia.

## Nâng cấp từ bản cũ

Tắt bot, tải bản mới về giải nén sang thư mục khác, chép thư mục `data` của bản cũ vào đó rồi mở `chay.bat`. Tin nhắn, cài đặt và phiên Zalo giữ nguyên. Giữ thư mục cũ tới khi bản mới chạy ổn. Đừng mở hai bản cùng lúc.

## Tự phát triển tiếp

Mở thư mục này bằng Claude Code hoặc Codex rồi nói điều bạn muốn. File `AGENTS.md` đã ghi sẵn cách bot hoạt động để AI đọc trước khi sửa. Vài ý để bắt đầu:

- "Khi khách để lại số điện thoại thì ghi vào một file trong Obsidian và nhắn riêng cho tôi."
- "Mỗi tối 9 giờ tóm tắt các nhóm trong ngày thành một ghi chú."
- "Thêm trang báo cáo câu hỏi nào khách hỏi nhiều nhất."
- "Cho bot đọc được chữ trong ảnh chụp."
- "Cho bot chạy 24/7 trên máy chủ bằng Docker."

| Lệnh | Việc |
|---|---|
| `npm start` | Chạy bot |
| `npm run demo` | Xem giao diện với dữ liệu mẫu, không cần Zalo |
| `npm run demo:sale` | Xem phần Bán hàng với cửa hàng quạt trần mẫu |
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
