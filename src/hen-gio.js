// Hẹn giờ: tới giờ thì gửi một tin soạn sẵn, hoặc nhờ AI soạn rồi gửi, vào đúng một cuộc trò chuyện.
import { gioMay, ngayMay } from './bo-nao.js';
import { chay, dsach, lay, phat, suKien } from './so-tin.js';
import { guiVaGhi, nhanChu } from './gui.js';
import { soanCau } from './tro-ly.js';

const TRE = 10; // máy bận hoặc vừa mở lại: trễ tối đa 10 phút vẫn gửi

/** ngay: 'moi-ngay', các thứ '1,3,5' (0 là Chủ nhật), hoặc một ngày '2026-12-31'. */
export function denGio(hen, bay = new Date()) {
  if (!hen.bat || hen.lanCuoi === ngayMay(bay)) return false;
  if (hen.ngay.includes('-') && hen.ngay !== 'moi-ngay' && hen.ngay !== ngayMay(bay)) return false;
  if (/^[0-6](,[0-6])*$/.test(hen.ngay) && !hen.ngay.split(',').includes(String(bay.getDay()))) return false;
  const phut = (g) => Number(g.slice(0, 2)) * 60 + Number(g.slice(3));
  const tre = phut(gioMay(bay)) - phut(hen.gio);
  return tre >= 0 && tre <= TRE;
}

export async function chayHen(hen) {
  const cuoc = lay('SELECT * FROM cuoc WHERE id=?', hen.cuoc);
  let ketQua;
  try {
    if (!cuoc) throw new Error('Cuộc trò chuyện không còn trong sổ.');
    const chu = hen.kieu === 'ai' ? (await soanCau(cuoc, '', { viec: hen.noiDung, gocHoi: `[Hẹn giờ] ${hen.noiDung}` })).tra : hen.noiDung;
    await guiVaGhi(cuoc, chu, { tag: JSON.parse(hen.tag || '[]') });
    ketQua = `Đã gửi lúc ${gioMay()} ngày ${ngayMay()}`;
    suKien('tot', `Hẹn giờ ${hen.gio}: đã gửi vào "${cuoc.ten || cuoc.id}".`);
  } catch (e) {
    ketQua = `Chưa gửi được (${gioMay()} ngày ${ngayMay()}): ${e.message}`;
    suKien('loi', `Hẹn giờ ${hen.gio} chưa gửi được: ${e.message}`);
  }
  chay('UPDATE hen SET ketQua=? WHERE so=?', ketQua.slice(0, 300), hen.so);
  phat('hen');
  return ketQua;
}

/** Lịch một lần đã quá giờ mà chưa gửi (máy tắt lúc đó): báo cho chủ biết, không im lặng bỏ qua. */
export function loGio(hen, bay = new Date()) {
  return Boolean(hen.bat) && /^\d{4}-/.test(hen.ngay) && !denGio(hen, bay) && `${hen.ngay} ${hen.gio}` < `${ngayMay(bay)} ${gioMay(bay)}`;
}

export function batHenGio() {
  return setInterval(() => {
    for (const h of dsach('SELECT * FROM hen WHERE bat=1')) {
      if (loGio(h)) {
        chay("UPDATE hen SET bat=0, ketQua='Lỡ giờ vì lúc đó bot không chạy' WHERE so=?", h.so);
        const ten = lay('SELECT ten FROM cuoc WHERE id=?', h.cuoc)?.ten || h.cuoc;
        suKien('loi', `Lỡ lịch nhắc ${h.gio} ngày ${h.ngay} trong "${ten}" vì lúc đó bot không chạy.`);
        nhanChu(`⚠️ Lúc ${h.gio} ngày ${h.ngay} em không chạy nên lỡ một lịch nhắc trong "${ten}": ${h.noiDung}`);
        phat('hen');
        continue;
      }
      if (!denGio(h)) continue;
      // Đánh dấu trước khi gửi: thà sót một tin còn hơn gửi lặp nhiều lần vào nhóm.
      const motLan = /^\d{4}-/.test(h.ngay);
      chay('UPDATE hen SET lanCuoi=?, bat=? WHERE so=?', ngayMay(), motLan ? 0 : 1, h.so);
      chayHen(h);
    }
  }, 20000);
}
