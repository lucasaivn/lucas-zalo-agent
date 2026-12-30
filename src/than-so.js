// Thần số học kiểu Pythagoras: chỉ là phép cộng chữ số, máy tự tính, không gọi AI.
// Không có cơ sở khoa học, nên chỉ dùng để gợi ý cách mở lời, không dùng để chấm điểm hay phân loại khách.
import { boDau } from './bo-nao.js';

const Y = {
  1: ['Độc lập, thích tự quyết', 'Đưa 2 lựa chọn rõ ràng rồi để khách chọn.'],
  2: ['Nhẹ nhàng, cần cảm giác được lắng nghe', 'Hỏi thăm trước, nói chậm, tránh giục.'],
  3: ['Vui vẻ, thích trò chuyện', 'Nói tươi, gửi ảnh thật, chen chút hài.'],
  4: ['Thực tế, thích rõ ràng', 'Đưa thông số, bảo hành, các bước cụ thể.'],
  5: ['Thích tự do, ngại bị ép', 'Nói ngắn, nhiều lựa chọn, không gọi dồn.'],
  6: ['Sống vì gia đình', 'Nói về sự thoải mái, an toàn cho người nhà.'],
  7: ['Kỹ tính, tin vào trải nghiệm', 'Cho xem đánh giá thật, để khách có thời gian nghĩ.'],
  8: ['Coi trọng hiệu quả và vị thế', 'Nói thẳng giá trị, độ bền, tiết kiệm được gì.'],
  9: ['Rộng rãi, sống có lý tưởng', 'Nói về câu chuyện, sự tử tế, dịch vụ sau bán.'],
  10: ['Lạc quan, linh hoạt', 'Giữ cuộc nói chuyện nhẹ và vui, chốt gọn.'],
  11: ['Nhạy cảm, trực giác tốt', 'Chân thành, giữ đúng lời, tránh nói quá.'],
  22: ['Tầm nhìn lớn, thực tế', 'Nói cả giải pháp trọn gói, không chỉ từng món.'],
};
const rut = (n) => { let x = n; while (x > 11 && x !== 22) x = [...String(x)].reduce((s, c) => s + Number(c), 0); return x; };

/** ngaySinh dạng YYYY-MM-DD. Thiếu năm thì chưa tính được số chủ đạo. */
export function thanSo(ngaySinh, ten = '') {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ngaySinh || '');
  const chuDao = m && m[1] !== '0000' ? rut([...ngaySinh].filter((c) => /\d/.test(c)).reduce((s, c) => s + Number(c), 0)) : null;
  const chu = boDau(ten).replace(/[^a-z]/g, '');
  const tenSo = chu ? rut([...chu].reduce((s, c) => s + ((c.charCodeAt(0) - 97) % 9) + 1, 0)) : null;
  const doc = (n) => (n ? { so: n, y: Y[n][0], cach: Y[n][1] } : null);
  return { chuDao: doc(chuDao), ten: doc(tenSo) };
}
