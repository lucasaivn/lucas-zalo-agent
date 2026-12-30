// Điểm khởi động: mở trang quản trị, nối lại Zalo nếu đã từng đăng nhập, bật hẹn giờ.
import { spawn } from 'node:child_process';
import { batBanHang } from './chien-dich.js';
import { batHenGio } from './hen-gio.js';
import { moMayChu } from './may-chu.js';
import { soatKhach } from './phan-tich.js';
import { db, lay } from './so-tin.js';
import { duocNoi, lamQuen, nhanTin, soatHoSo } from './tro-ly.js';
import { dongZalo, khiDuocThem, khiTinDen, noiLai } from './zalo.js';

const CONG = Number(process.env.PORT) || 3899;
const diaChi = `http://localhost:${CONG}`;

function moTrinhDuyet() {
  if (process.env.KHONG_MO) return;
  if (process.platform === 'win32') spawn(`start "" "${diaChi}"`, { shell: true, windowsHide: true });
  else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [diaChi]).on('error', () => {});
}

try {
  await moMayChu(CONG);
} catch (e) {
  if (e.code !== 'EADDRINUSE') throw e;
  console.log(`Cổng ${CONG} đang có chương trình dùng, có thể bot đã chạy ở cửa sổ khác. Mở thử ${diaChi}`);
  moTrinhDuyet();
  process.exit(1);
}
console.log(`\n  Bot Zalo đang chạy. Trang quản trị: ${diaChi}\n  Đóng cửa sổ này là bot dừng.\n`);
khiTinDen(nhanTin);
// Vừa được thêm vào nhóm: chờ Zalo sắp xếp xong rồi mới đọc và làm quen.
khiDuocThem((id) => setTimeout(() => { if (duocNoi(lay('SELECT * FROM cuoc WHERE id=?', id))) lamQuen(id); }, 8000));
setInterval(soatHoSo, 60000);
setInterval(soatKhach, 30000);
batHenGio();
batBanHang();
noiLai();
moTrinhDuyet();

for (const t of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(t, () => {
    dongZalo();
    db.close();
    process.exit(0);
  });
}
process.on('unhandledRejection', (e) => console.error('Lỗi chưa xử lý:', e?.message || e));
