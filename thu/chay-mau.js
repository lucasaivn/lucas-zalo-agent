// Mở trang quản trị với dữ liệu mẫu để xem giao diện. Không nối Zalo. Mọi tên và tin nhắn đều do máy đặt ra.
import fs from 'node:fs';
import path from 'node:path';

const noi = path.join(import.meta.dirname, '..', 'data-mau');
fs.rmSync(noi, { recursive: true, force: true });
process.env.BOT_DU_LIEU = noi;

const { luuCauHinh } = await import('../src/cau-hinh.js');
const { chay, coCuoc, ghiTin, suKien } = await import('../src/so-tin.js');
const { layHoSo } = await import('../src/ho-so.js');
const { moMayChu } = await import('../src/may-chu.js');

luuCauHinh({ boNao: { ghiHoiThoai: false }, bot: { ten: 'Trợ lý Homestay Mẫu' } });
const PHUT = 60000;
const bay = Date.now();
let so = 0;
const them = (cuoc, nguoi, ten, vai, chu, luc) => { so += 1; ghiTin({ cuoc, maTin: `mau-${so}`, nguoi, ten, vai, chu, luc }); };

coCuoc({ id: '900001', loai: 'nhom', ten: 'Khách đoàn tháng 1 (mẫu)' });
coCuoc({ id: '900002', loai: 'nhom', ten: 'Nội bộ lễ tân (mẫu)' });
coCuoc({ id: '900003', loai: 'nhom', ten: 'Đối tác tour (mẫu)' });
chay("UPDATE cuoc SET soNguoi=24 WHERE id='900001'");
chay("UPDATE cuoc SET soNguoi=6, cheDo='nghe' WHERE id='900002'");
chay("UPDATE cuoc SET soNguoi=11 WHERE id='900003'");
for (const [id, ten] of [['800001', 'Khách Mẫu A'], ['800002', 'Khách Mẫu B'], ['800003', 'Khách Mẫu C']]) coCuoc({ id, loai: 'rieng', ten });

for (let n = 13; n >= 1; n -= 1) {
  const g = bay - n * 1440 * PHUT;
  for (let k = 0; k < 4 + ((n * 7) % 9); k += 1) {
    const c = ['900001', '800001', '900003', '800002'][k % 4];
    them(c, `8000${10 + k}`, `Khách Mẫu ${k + 1}`, 'khach', 'Cho mình hỏi phòng gia đình còn trống không?', g + k * 9 * PHUT);
    if (k % 3 !== 2) them(c, 'toi', 'Trợ lý Homestay Mẫu', 'bot', 'Dạ anh/chị cho em xin ngày đến để em báo lễ tân kiểm tra phòng ạ.', g + k * 9 * PHUT + PHUT);
  }
}
const t = (p) => bay - p * PHUT;
them('900001', '800011', 'Khách Mẫu D', 'khach', 'Cả nhà chốt đi cuối tuần này nhé, khoảng 8 người', t(42));
them('900001', '800012', 'Khách Mẫu E', 'khach', '@Trợ lý phòng gia đình cuối tuần giá bao nhiêu vậy?', t(38));
them('900001', 'toi', 'Trợ lý Homestay Mẫu', 'bot', 'Dạ phòng gia đình 4 người cuối tuần là 1.200.000đ một đêm, đã gồm ăn sáng ạ. Đoàn mình 8 người thì cần 2 phòng.', t(37));
them('900001', '800011', 'Khách Mẫu D', 'khach', '@Trợ lý hủy thì có mất cọc không?', t(12));
them('900001', 'toi', 'Trợ lý Homestay Mẫu', 'bot', 'Dạ báo trước ít nhất 3 ngày thì bên em hoàn lại toàn bộ tiền cọc. Dưới 3 ngày thì không hoàn cọc, nhưng mình được đổi sang ngày khác một lần ạ.', t(11));
them('800003', '800003', 'Khách Mẫu C', 'khach', 'Bên mình có cho mang chó không?', t(6));
them('800003', 'toi', 'Trợ lý Homestay Mẫu', 'bot', 'Dạ phần thú cưng em chưa có thông tin, em báo lễ tân trả lời anh/chị ngay ạ.', t(5));
them('800001', '800001', 'Khách Mẫu A', 'khach', 'Mấy giờ nhận phòng em ơi', t(2));

const luot = (cuoc, hoi, tra, nguon, ms, luc, loi = '') => chay('INSERT INTO luot(luc,cuoc,hoi,tra,nguon,ai,ms,loi) VALUES(?,?,?,?,?,?,?,?)', luc, cuoc, hoi, tra, JSON.stringify(nguon), 'ChatGPT', ms, loi);
luot('900001', 'phòng gia đình cuối tuần giá bao nhiêu vậy?', 'Dạ phòng gia đình 4 người cuối tuần là 1.200.000đ một đêm, đã gồm ăn sáng ạ.', ['San-pham/Bang-gia-phong.md'], 6200, t(38));
luot('900001', 'hủy thì có mất cọc không?', 'Dạ báo trước ít nhất 3 ngày thì bên em hoàn lại toàn bộ tiền cọc.', ['Chinh-sach/Dat-va-huy-phong.md'], 5400, t(12));
luot('800003', 'Bên mình có cho mang chó không?', 'Dạ phần thú cưng em chưa có thông tin, em báo lễ tân trả lời anh/chị ngay ạ.', [], 4900, t(6));
chay("INSERT INTO hen(cuoc,kieu,noiDung,gio,ngay) VALUES('900002','tin','Cả nhà kiểm tra lại phòng trống trong ngày giúp mình nhé.','08:00','1,2,3,4,5')");
chay("INSERT INTO hen(cuoc,kieu,noiDung,gio,ngay) VALUES('900002','ai','Tóm tắt những việc còn dở trong nhóm hôm nay, tối đa 5 ý.','17:30','moi-ngay')");
chay("UPDATE lienHe SET nhan='Khách quen', ghiChu='Thích phòng tầng cao' WHERE id='800001'");

// Nhóm nội bộ: hồ sơ, file, việc và câu đang chờ chủ trả lời.
chay("UPDATE cuoc SET cheDo=NULL, ten='Xưởng gỗ Mẫu: sản xuất' WHERE id='900002'");
const nguoi = [['800021', 'Lan Mẫu'], ['800022', 'Hùng Mẫu'], ['800023', 'Tú Mẫu'], ['800024', 'Mai Mẫu']];
for (const [id, ten] of nguoi) chay('INSERT INTO thanhVien(cuoc,id,ten,luc) VALUES(?,?,?,?)', '900002', id, ten, bay);
them('900002', '800022', 'Hùng Mẫu', 'khach', 'Chị Lan duyệt giúp em phiếu xuất gỗ sồi nhé, xưởng đang chờ', t(24));
them('900002', '800021', 'Lan Mẫu', 'khach', 'Chị duyệt rồi đó. Từ mai cả nhà nạp số liệu lên app trước 17h nha', t(22));
them('900002', '800023', 'Tú Mẫu', 'khach', 'Em chưa biết nạp file chỗ nào ạ', t(20));
layHoSo('900002');
chay('UPDATE hoSo SET duLieu=?, chuDan=?, ghiNho=?, luc=?, daDocCu=1 WHERE cuoc=?', JSON.stringify({
  loai: 'noi-bo', tomTat: 'Nhóm điều hành xưởng, đang chuyển sang nhập số liệu sản xuất bằng ứng dụng mới.',
  nguoi: [{ id: '800021', ten: 'Lan Mẫu', vaiTro: 'Trưởng phòng kế hoạch', dangLam: 'duyệt phiếu xuất gỗ', canHoTro: '', chac: true }, { id: '800022', ten: 'Hùng Mẫu', vaiTro: 'Tổ trưởng xưởng', dangLam: 'chờ gỗ sồi để chạy đơn', canHoTro: '', chac: false }, { id: '800023', ten: 'Tú Mẫu', vaiTro: '', dangLam: 'tập dùng ứng dụng', canHoTro: 'cách nạp file sản lượng', chac: true }],
  viec: [{ noiDung: 'Nạp số liệu lên ứng dụng', ai: 'Cả nhóm', han: 'trước 17h mỗi ngày', trang: 'đang làm' }, { noiDung: 'Xuất gỗ sồi cho xưởng', ai: 'Hùng Mẫu', han: '', trang: 'đang kẹt' }],
  quyetDinh: ['Từ mai nhập số liệu trên ứng dụng, bỏ sổ giấy'], canHoi: ['Ai duyệt khi Lan Mẫu nghỉ?'],
}), 'Lan Mẫu là người quyết cuối về kế hoạch.', JSON.stringify([{ chu: 'Phiếu xuất gỗ phải có chữ ký tổ trưởng', ai: 'Lan Mẫu', ngay: '2026-12-20' }]), t(18), '900002');
chay("INSERT INTO taiLieu(cuoc,maTin,ten,nguoi,chu,trang,luc) VALUES('900002','mau-tep-1','Huong dan ung dung san xuat.docx','Lan Mẫu',?,'xong',?)", '## Bước 1\nMở ứng dụng, chọn đúng xưởng.\n\n## Bước 2\nTổ trưởng nạp file sản lượng trước 17h.', t(21));
chay("INSERT INTO taiLieu(cuoc,maTin,ten,nguoi,trang,loi,luc) VALUES('900002','mau-tep-2','Bang ve chup.pdf','Hùng Mẫu','loi','File gần như không có chữ, có thể toàn ảnh chụp. Bot chưa đọc được chữ trong ảnh.',?)", t(20));
chay("INSERT INTO hen(cuoc,kieu,noiDung,gio,ngay,tag,nguoiTao) VALUES('900002','tin','nạp file sản lượng lên ứng dụng nhé','16:30','1,2,3,4,5',?,'Lan Mẫu')", JSON.stringify([{ id: '800023', ten: 'Tú Mẫu' }]));
chay("INSERT INTO canHoi(cuoc,nguoi,tenNguoi,hoi,luc) VALUES('800003','800003','Khách Mẫu C','Homestay có cho khách mang chó theo không?',?)", t(6));
chay("INSERT INTO canHoi(cuoc,nguoi,tenNguoi,hoi,luc,trang,traLoi,lucTra) VALUES('900001','800012','Khách Mẫu E','Đoàn 8 người có được trả phòng muộn tới 14h không?',?,'xong','Dạ được ạ, bên em không thu thêm phí.',?)", t(90), t(80));
luuCauHinh({ bot: { chuId: '800001' } });
chay("UPDATE lienHe SET ten='Chủ Mẫu' WHERE id='800001'");
suKien('tin', 'Đang xem bằng dữ liệu mẫu, chưa nối Zalo.');

const cong = Number(process.env.PORT) || 3898;
await moMayChu(cong);
console.log(`Trang mẫu: http://localhost:${cong}`);
