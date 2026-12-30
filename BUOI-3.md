# Buổi 3: Kinh doanh và chăm sóc khách

Chấm điểm cơ hội, nhắc theo khách đúng luồng công ty, trả lời khách theo tài liệu của bạn.

Bài này dùng một cửa hàng quạt trần mẫu. Khách, đối tác, số điện thoại và số tồn đều là giả lập. Tên, giá, thông số quạt lấy từ amusmart.com ngày 30/12/2026.

## Mở lên

1. Bấm đúp **`chay-mau-ban-hang.bat`**. Mac, Linux: gõ `npm install` rồi `npm run demo:sale`. Cửa hàng mẫu có sẵn hơn 130 khách và gần ba tháng trao đổi; tên, số điện thoại, tin nhắn đều do máy ghép, không phải người thật.
2. Trang mẫu: http://localhost:3897/#/bang
   Mở nhầm bot thật (cổng 3899) thì trang sẽ trống. Bấm nút **Xem dữ liệu mẫu** ở đó để sang trang mẫu.
3. Vào **Cấu hình**, thẻ **AI**, chọn ChatGPT hoặc Claude và đăng nhập. Chưa đăng nhập thì vẫn xem được, nhưng agent chưa đọc và chưa viết được.

Ở chế độ mẫu, không tin nào ra Zalo thật. Đóng cửa sổ rồi mở lại là về dữ liệu ban đầu.

## Agent làm được gì cho sale

Mở một cuộc trong **Hộp thư**, cột bên phải là hồ sơ khách: giai đoạn, nóng lạnh, nhãn, điểm, đang trao đổi tới đâu, nên nhắn gì, hẹn lại ngày nào. Sửa ngay tại đó, không phải rời cuộc chat.

| Việc sale hay mất thời gian | Agent làm | Bạn làm |
|---|---|---|
| Lục chat xem ai chưa trả lời | Xếp sẵn danh sách, ai đang nhắc thì lên đầu | Trả lời |
| Nhớ khách này nói tới đâu | Đọc chat và ghi chú, viết lại 1 tới 2 câu | Ghi thêm chuyện ngoài Zalo |
| Đoán khách nào dễ chốt | Chấm 5 tiêu chí, mỗi tiêu chí có lý do | Đồng ý hoặc sửa |
| Nghĩ xem nên nhắn gì | Soạn 2 câu hợp với từng khách | Đọc lại rồi gửi |
| Làm báo giá | Chọn hàng, tính tiền, tạo PDF | Duyệt rồi gửi |
| Nhớ gọi lại đúng hẹn | Nhắc theo luồng của công ty | Gọi |
| Ngồi nhắn từng khách mỗi sáng | Soạn sẵn tin cho mọi khách tới hẹn | Lướt qua, sửa, bấm gửi |
| Theo dõi cọc, giao, lắp | Tạo mã QR đúng số tiền, nhắc hẹn giao, làm phiếu bảo hành | Xác nhận tiền về |
| Họp cuối ngày, ghi biên bản | Đếm số, viết biên bản, đề xuất việc cho từng khách | Tick việc nào thì giao việc đó |
| Tự hỏi vì sao mất khách | Gom lý do từ chính lời khách, đo tốc độ trả lời | Sửa cách làm |
| Chúc khách ngày lễ | Soạn riêng từng người, đúng xưng hô | Bật công tắc |
| Hỏi giá nhà cung cấp | Rút giá từ chat, so các bên | Xác nhận giá đúng |

## Làm thử theo thứ tự

**1. Trang chủ.** Bấm ô *Khách cần xử lý lúc này*, bảng trượt ra từ bên phải. Anh Minh đang nhắc báo giá, bấm *Xem câu AI soạn*. Thử hỏi: nếu không có danh sách này, bao lâu nữa bạn mới nhớ ra anh Minh?

**2. Duyệt nhanh.** Bấm *Soạn cho … khách*, chờ khoảng nửa phút. Mỗi khách một câu khác nhau, kèm lý do. Sửa thử một câu rồi gửi, bỏ qua một câu. Tin có số tiền lạ thì máy báo đỏ.

**3. Hồ sơ khách.** Mở anh Minh rồi mở chị Hà. So điểm, so cách nói agent gợi ý. Anh Minh muốn nhanh và có con số, chị Hà cần thời gian để hỏi chồng.

**4. Đóng vai khách.** Mở chị Ngô Phương Linh, chọn *Đóng vai khách*, nhắn: "Tư vấn giúp mình mẫu nào hợp, báo giá 1 cái nhé". Khoảng 15 giây sau bot trả lời theo kho hàng và tài liệu, đồng thời soạn sẵn một báo giá nháp. Chờ thêm khoảng nửa phút, phần Agent nhận định tự đổi.

**5. Chuyện ngoài Zalo.** Ở chị Hà, phần *Trao đổi bên ngoài*, ghi: "Vừa gọi, chồng chị đồng ý rồi, thứ Bảy muốn lắp". Xem điểm và việc nên làm thay đổi.

**6. Báo giá.** Ở chị Lan (Khách sạn Hoa Sữa), bấm *Soạn báo giá*. Agent chọn hàng, máy tính tiền và báo ngay nếu kho thiếu. Bấm *Xem bản in*.

**7. Đơn hàng.** Mở đơn của chị Trịnh Bảo Châu, đã cọc và hôm nay tới hẹn giao. Bấm *Tạo mã QR* cho phần còn lại, rồi *Đã giao*, *Đã lắp xong*, *Đã nhận tiền*. Đủ các bước thì gửi được phiếu bảo hành, và 6 tháng sau khách tự hiện lại để nhắc bảo dưỡng. Mã QR trong bản mẫu dùng ngân hàng không có thật, quét không trả được tiền.

**8. Lời chúc.** Vào *Gửi tin theo nhóm*, soạn tin mới, gõ "chúc 20/10, ấm áp, không bán hàng" rồi bấm cho AI viết. Xem bản cho nam và cho nữ khác nhau. Rồi vào *Tự chúc ngày lễ*, bấm *Chạy thử như đúng ngày*.

**9. Đối tác.** Mở Kho Điện Minh Phát, bấm *Đọc chat, rút giá*. Mỗi giá đều kèm đúng câu họ nhắn để bạn đối chiếu.

**10. Họp sale.** Bấm *Hôm nay*. Khoảng nửa phút sau có biên bản: làm được gì, đang vướng gì, việc nên làm tiếp. Bỏ tick một việc, sửa chữ một việc rồi xác nhận. Mở hồ sơ khách đó để thấy việc và ngày hẹn đã nằm trong đó.

**11. Bản đồ khách.** Ở trang Khách hàng bấm *Bản đồ*. Càng gần tâm càng nóng, vòng đỏ nhấp nháy là đang chờ trả lời.

**12. Chấm agent như chấm nhân viên.** Ở Trang chủ, ô *Câu AI soạn dùng được* đếm câu nào gửi luôn, câu nào bạn phải sửa. Sửa vài câu theo giọng của bạn ở Duyệt nhanh rồi soạn lại, xem câu mới có giống bạn hơn không.

**13. Báo cáo.** Bấm *Agent đọc lý do* và *Agent gom câu hỏi*. Mở từng lý do để đọc đúng câu khách đã nói. Thử hỏi: trong các khách này, ai mất vì giá, ai mất vì mình trả lời chậm?

**14. Luồng của bạn.** Vào *Cấu hình*, thẻ *Luồng bán hàng*, sửa tên giai đoạn, số ngày nhắc và việc cần làm theo công ty bạn. Agent làm theo đúng những gì bạn viết.

## Phần nào vẫn là của người

- Tin agent gợi ý, báo giá: người đọc rồi mới bấm gửi.
- Giảm giá, chốt đơn, bỏ khách: agent chỉ đề xuất, người quyết.
- Tiền về hay chưa: bot không nhìn thấy tài khoản ngân hàng. Người bán xem rồi mới bấm *Đã nhận tiền*.
- Điểm, nóng lạnh, DISC là nhận định, có thể sai. DISC đoán từ vài tin nhắn. Thần số học không có cơ sở khoa học, chỉ để tham khảo cách mở lời và không tính vào điểm.

## Đem về dùng thật

1. Mở `chay.bat`, quét số Zalo phụ dùng để bán hàng.
2. Vào *Kho hàng* bấm *Nhập từ Excel*, rồi *Khách hàng* bấm *Nhập từ Excel*.
3. Gắn từng khách với cuộc chat của họ. Bot gợi ý sẵn người trùng tên hoặc trùng số.
4. Sửa *Luồng bán hàng* theo công ty bạn, điền thông tin in trên báo giá và tài khoản nhận tiền. Tự quét thử mã QR một lần trước khi gửi khách.
5. Thử vài ngày với *Bot chỉ nghe*, thấy agent hiểu đúng rồi mới bật cho bot trả lời.
