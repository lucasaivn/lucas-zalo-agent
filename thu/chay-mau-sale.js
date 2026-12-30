// Chế độ mẫu cho buổi học bán hàng: cửa hàng quạt trần, khách và đối tác giả lập. Không nối Zalo, tin không ra ngoài.
// AI thì dùng thật (tài khoản đã đăng nhập ở trang AI). Mỗi lần mở lại là về dữ liệu ban đầu.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const thamSo = process.argv.slice(2);
const cong = Number(thamSo.find((x) => x.startsWith('--cong='))?.slice(7)) || Number(process.env.PORT) || 3897;
const diaChi = `http://localhost:${cong}/#/bang`;
function moTrinhDuyet() {
  if (thamSo.includes('--khong-mo')) return;
  if (process.env.KHONG_MO) return;
  if (process.platform === 'win32') spawn(`start "" "${diaChi}"`, { shell: true, windowsHide: true });
  else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [diaChi]).on('error', () => {});
}
if (await fetch(`http://127.0.0.1:${cong}/api/chung`, { signal: AbortSignal.timeout(3000) }).then(() => true, (e) => e.name === 'TimeoutError')) {
  console.log(`\n  Chế độ mẫu đang chạy ở cửa sổ khác. Mở ${diaChi}\n`);
  moTrinhDuyet();
  process.exit(0);
}

const GOC = path.join(import.meta.dirname, '..');
const noi = path.join(GOC, 'data-mau-sale');
// Giữ lại lựa chọn AI của lần trước, còn lại làm mới.
let ai = null;
try { ai = JSON.parse(fs.readFileSync(path.join(noi, 'cau-hinh.json'), 'utf8')).ai; } catch { /* lần đầu */ }
try { fs.rmSync(noi, { recursive: true, force: true }); } catch {
  console.log('\n  Dữ liệu mẫu đang được một cửa sổ khác dùng. Đóng cửa sổ đó rồi mở lại.\n');
  process.exit(1);
}
Object.assign(process.env, { BOT_DU_LIEU: noi, BOT_MAU: '1' });
process.env.BOT_CHO_PHAN_TICH ??= '9000';
process.env.BOT_NHIP_GUI ??= '1000';

const { luuCauHinh } = await import('../src/cau-hinh.js');
const { chay, coCuoc, db, ghiTin, lay, suKien } = await import('../src/so-tin.js');
db.exec('PRAGMA synchronous=OFF'); // dữ liệu mẫu bỏ đi được, không cần chờ ổ đĩa ghi chắc từng dòng
const { datGuiGiaLap } = await import('../src/gui.js');
const { luuSanPham, luuBaoGia } = await import('../src/ban-hang.js');
const { ghiKhach, themKhach } = await import('../src/crm.js');
const { luuDoiTac, luuGia } = await import('../src/doi-tac.js');
const { taoDon } = await import('../src/don-hang.js');
const { batBanHang } = await import('../src/chien-dich.js');
const { soatKhach } = await import('../src/phan-tich.js');
const { moMayChu } = await import('../src/may-chu.js');
const { themNhieu } = await import('./du-lieu-nhieu.js');

luuCauHinh({
  boNao: { duongDan: path.join(GOC, 'bo-nao-mau-quat'), thuMuc: ['*'], ghiHoiThoai: false },
  bot: { bat: true, ten: 'Trợ lý Quạt Trần', nhiemVu: 'Tư vấn quạt trần, trả lời theo kho hàng và ghi chú. Hỏi phòng rộng bao nhiêu, cần mấy cái, rồi gợi ý mẫu hợp và mời nhận báo giá.', tinhCach: 'Xưng "em", gọi khách theo đúng xưng hô trong thẻ khach_hang. Thân thiện, ngắn, mỗi tin tối đa một câu hỏi.', khongLam: 'Không tự giảm giá, không hứa ngày giao, không nói số tồn kho.', nghiKhiChuNhan: 0, hieuNhom: 'tat', cheDoRieng: 'luon' },
  congTy: { ten: 'Cửa hàng quạt trần (mẫu)', sdt: '0900 000 000', diaChi: 'Địa chỉ mẫu, Hà Nội', web: '', hanBaoGia: 7, nganHang: '999999', soTk: '0000000000', chuTk: 'CUA HANG MAU', dieuKhoan: 'Miễn phí vận chuyển toàn quốc.\nKhách kiểm hàng trước khi thanh toán.' },
  crm: { nhacSang: false }, ...(ai ? { ai } : {}),
});
let ma = 0;
datGuiGiaLap(async () => { ma += 1; await new Promise((r) => setTimeout(r, 300)); return `gui-${ma}`; });

/* kho: tên, giá, thông số theo amusmart.com ngày 30/12/2026; số tồn là giả lập */
const W = 'https://amusmart.com/san-pham/';
const A = 'https://amusmart.com/wp-content/uploads/2026/';
const QT = 'Quạt trần';
for (const [maHang, ten, nhom, niem, gia, ton, moTa, baoHanh, anh, web] of [
  ['AM30', 'Quạt trần đèn 5 cánh AM30', QT, 3290000, 2290000, 14, 'Đường kính 1,32 m, phòng 15 tới 30 m². Quạt 40W, đèn 72W 3 màu trắng, vàng, trung tính. 6 cấp gió, đảo chiều, hẹn giờ, điều khiển từ xa.', 'động cơ 10 năm', '07/IMG_8678.jpeg', 'quat-tran-den-5-canh-amu-smart-am30'],
  ['AM801', 'Quạt trần 8 cánh vân gỗ AM801', QT, 4390000, 3390000, 6, 'Đường kính 1,52 m, cánh ABS vân gỗ, động cơ 65W, đèn LED 3 màu trắng, vàng, trung tính. 9 cấp gió, đảo chiều, hẹn giờ, điều khiển từ xa.', 'động cơ 10 năm', '07/IMG_4616-1.jpeg', 'quat-tran-8-canh-van-go-am801'],
  ['AM802', 'Quạt trần 8 cánh mạ vàng AM802', QT, 4990000, 3990000, 3, 'Đường kính 1,52 m, cánh ABS mạ vàng, động cơ 65W, đèn LED 3 màu trắng, vàng, trung tính. 9 cấp gió, đảo chiều, hẹn giờ, điều khiển từ xa. Hợp phòng khách rộng, biệt thự.', 'động cơ 10 năm', '07/1783776792872_6637879573996168406_6637879573996168406_4f59eb4530a8925d91555171788b3cf6.jpg', 'quat-tran-8-canh-ma-vang-am802'],
  ['MV10', 'Quạt mạ vàng 10 cánh', QT, 6890000, 5890000, 2, 'Đường kính 1,92 m, quạt 70W, đèn LED 96W, cánh ABS mạ vàng. Đảo chiều, hẹn giờ, điều khiển từ xa. Hợp biệt thự, sảnh lớn.', 'động cơ 10 năm', '07/1783770127608_6461921902880328236_6461921902880328236_8a8a42eadafb43425632c5cf350121e1.jpg', 'quat-ma-vang-10-canh'],
  ['DEN60', 'Đèn ốp nổi pha lê kim cương vuông 60x60', 'Đèn', 2990000, 1990000, 5, 'Đèn ốp trần 60x60 cm, 3 tầng, tối đa 240W, 3 màu ánh sáng, điều khiển từ xa.', '', '11/1795341387239_2381096451802548850_2381096451802548850_d94574a369f82fb71c027b128b0daefc.jpg', 'den-op-noi-pha-le-kim-cuong-ban-vuong-60x60'],
  ...[['PK-CHAO', 'Chao đèn thủy tinh', 250000, 9, 'chao-den-thuy-tinh'], ['PK-MACH', 'Mạch đèn LED', 250000, 12, 'mach-den-led'], ['PK-NGUON', 'Nguồn động cơ', 250000, 7, 'nguon-dong-co'], ['PK-DK', 'Điều khiển quạt', 220000, 20, 'dieu-khien-quat'], ['PK-VO', 'Vỏ động cơ', 200000, 4, 'vo-dong-co'], ['PK-NLED', 'Nguồn đèn LED', 150000, 11, 'nguon-den-led'], ['PK-LAN', 'Phụ kiện con lăn', 100000, 0, 'phu-kien-con-lan'], ['PK-CANH', 'Cánh quạt', 100000, 16, 'canh-quat']]
    .map(([m, t, g, n, w]) => [m, t, 'Phụ kiện', 0, g, n, '', '12 tháng', '', w]),
]) luuSanPham({ ma: maHang, ten, nhom, giaNiemYet: niem, gia, ton, moTa, baoHanh, anh: anh && A + anh, trangWeb: W + web });

const PHUT = 60000;
const GIO = 60 * PHUT;
const NGAY = 24 * GIO;
const bay = Date.now();
const NAY = new Date(bay);
let soTin = 0;
/** Cuộc nhắn: 'K: …' là khách, 'B: …' là bot, 'M: …' là người bán tự nhắn; số đứng trước là cách đây bao lâu. */
function cuoc(id, ten, dong) {
  coCuoc({ id, loai: 'rieng', ten });
  for (const [truoc, chu] of dong) {
    const laK = chu.startsWith('K: ');
    soTin += 1;
    ghiTin({ cuoc: id, maTin: `mau-${soTin}`, nguoi: laK ? id : 'toi', ten: laK ? ten : chu.startsWith('M: ') ? 'Tôi' : 'Trợ lý Quạt Trần', vai: laK ? 'khach' : chu.startsWith('M: ') ? 'minh' : 'bot', chu: chu.slice(3), luc: bay - truoc });
  }
  chay('UPDATE cuoc SET chuaDoc=0 WHERE id=?', id);
}
const tc = (a, b, c, d, e) => ({ nhuCau: { diem: a[0], lyDo: a[1] }, nganSach: { diem: b[0], lyDo: b[1] }, quyetDinh: { diem: c[0], lyDo: c[1] }, thoiGian: { diem: d[0], lyDo: d[1] }, tuongTac: { diem: e[0], lyDo: e[1] } });
/** Khách đã được agent đọc sẵn, để mở ra là có cái xem. */
function khach(b, gd, pt, { truoc = NGAY, dotGhi = [] } = {}) {
  const k = themKhach(b);
  for (const [t, loai, chu] of dotGhi) ghiKhach(k.so, loai, chu, bay - t);
  chay('UPDATE khachGhi SET luc=? WHERE khach=? AND loai=?', bay - 12 * NGAY, k.so, 'he-thong');
  chay('UPDATE khach SET giaiDoan=?, taoLuc=?, canLai=0 WHERE so=?', gd, bay - 12 * NGAY, k.so);
  if (pt) {
    const diem = Object.values(pt.tieuChi).reduce((s, t) => s + t.diem, 0);
    const den = b.cuoc ? lay('SELECT MAX(so) n FROM tin WHERE cuoc=?', b.cuoc).n : 0;
    chay('UPDATE khach SET phanTich=?, diem=?, nhiet=?, viecTiep=?, denTin=?, lucPhanTich=? WHERE so=?', JSON.stringify({ canTraLoi: true, dangNhac: false, ...pt }), diem, diem >= 65 ? 'nong' : diem >= 35 ? 'am' : 'lanh', pt.buocTiep, den, bay - Math.min(truoc, 3 * GIO), k.so);
    ghiKhach(k.so, 'ai', pt.tomTat, bay - truoc);
  }
  return k;
}
const cungNgaySinh = `1988-${String(NAY.getMonth() + 1).padStart(2, '0')}-${String(NAY.getDate()).padStart(2, '0')}`;

cuoc('k01', 'Nguyễn Hoàng Minh', [[3 * NGAY, 'K: Shop ơi quạt 8 cánh vân gỗ giá sao'], [3 * NGAY - 2 * PHUT, 'B: Dạ em chào anh, mẫu AM801 vân gỗ đang bán 3.390.000đ ạ. Anh lắp phòng rộng bao nhiêu mét vuông ạ?'], [3 * NGAY - 9 * PHUT, 'K: phòng khách 35m, trần 3m2. Lấy 2 cái'], [3 * NGAY - 12 * PHUT, 'B: Dạ phòng 35 m² nhà mình lắp 2 quạt 1,52 m là mát đều ạ. Em gửi báo giá anh nhé?'], [2 * NGAY, 'K: Gửi đi. Tôi chốt nhanh, thứ Bảy này thợ vào rồi'], [5 * GIO, 'K: Báo giá đâu em?'], [70 * PHUT, 'K: Sao chưa thấy gửi, để anh tính'] ]);
khach({ ten: 'Nguyễn Hoàng Minh', cuoc: 'k01', gioiTinh: 'nam', sdt: '0900000001', ngaySinh: '1984-08-08', nguon: 'Facebook', nhan: 'Nhà mới' }, 'tim-hieu', {
  tomTat: 'Muốn lấy 2 quạt AM801 cho phòng khách 35 m², thợ vào thứ Bảy. Đã hỏi báo giá 2 lần mà chưa nhận được.', lyDoGiaiDoan: 'Đã rõ mẫu và số lượng, đang chờ báo giá', dangNhac: true,
  tieuChi: tc([20, 'Nói rõ mẫu vân gỗ, phòng 35 m², lấy 2 cái'], [15, 'Biết giá 3.390.000đ và không chê'], [18, 'Tự nói "tôi chốt nhanh"'], [19, 'Thợ vào thứ Bảy này'], [17, 'Nhắn 5 tin, vừa nhắn hôm nay']),
  nhuCau: ['2 quạt trần 8 cánh vân gỗ', 'Phòng khách 35 m², trần cao 3,2 m'], banKhoan: ['Chưa nhận được báo giá'], sanPham: ['AM801'],
  disc: { nhom: 'D', chac: 'vừa', dauHieu: ['Tôi chốt nhanh', 'Báo giá đâu em?'] }, cachNoi: 'Nói thẳng, ngắn, có con số ngay. Đừng hỏi lại điều anh đã nói, đừng xin lỗi dài.',
  buocTiep: 'Gửi báo giá 2 quạt AM801 ngay, hỏi giờ thợ vào thứ Bảy.', tinGoiY: ['Dạ em xin lỗi anh Minh vì để anh chờ. 2 quạt AM801 là 6.780.000đ, em gửi báo giá ngay đây ạ.', 'Dạ em xin lỗi vì để anh Minh chờ ạ. 2 quạt AM801 vân gỗ, 3.390.000đ một cái, tổng 6.780.000đ, đã miễn phí vận chuyển, động cơ bảo hành 10 năm. Anh cho em xin địa chỉ và giờ thợ vào thứ Bảy, em kiểm tra lịch giao rồi báo anh ngay ạ.'],
}, { truoc: 60 * PHUT });

cuoc('k02', 'Trần Thu Hà', [[4 * NGAY, 'K: Em ơi cho chị hỏi quạt đèn cho phòng ngủ 18m với ạ 🥰'], [4 * NGAY - 3 * PHUT, 'B: Dạ em chào chị Hà. Phòng 18 m² thì mẫu AM30 đường kính 1,32 m là hợp nhất ạ, giá 2.290.000đ, có đèn 3 màu.'], [4 * NGAY - 8 * PHUT, 'K: Xinh quá, chị thích lắm 😍'], [4 * NGAY - 10 * PHUT, 'K: Để chị hỏi ý chồng chị đã nhé, chị sợ quạt kêu to anh ấy khó ngủ'], [3 * NGAY, 'B: Dạ vâng chị cứ xem thêm ạ, cần gì chị nhắn em nhé.'], [3 * NGAY - 5 * PHUT, 'K: Ừ cảm ơn em nha']]);
khach({ ten: 'Trần Thu Hà', cuoc: 'k02', gioiTinh: 'nu', sdt: '0900000002', ngaySinh: '1991-03-15', nguon: 'Facebook' }, 'can-nhac', {
  tomTat: 'Thích mẫu AM30 cho phòng ngủ 18 m², đang chờ hỏi ý chồng và lo quạt kêu to.', lyDoGiaiDoan: 'Đã ưng mẫu, chờ người nhà', canTraLoi: false,
  tieuChi: tc([17, 'Nói rõ phòng ngủ 18 m², thích mẫu AM30'], [12, 'Biết giá, không chê đắt'], [7, 'Phải "hỏi ý chồng"'], [8, 'Chưa nói khi nào cần'], [14, 'Nhắn 5 tin, gần nhất 2 ngày trước']),
  nhuCau: ['Quạt có đèn cho phòng ngủ 18 m²', 'Chạy êm'], banKhoan: ['Sợ quạt kêu to, chồng khó ngủ', 'Chờ chồng đồng ý'], sanPham: ['AM30'],
  disc: { nhom: 'S', chac: 'vừa', dauHieu: ['hỏi ý chồng', 'chị sợ quạt kêu to'] }, cachNoi: 'Nhẹ nhàng, trấn an, cho chị thời gian. Gửi thứ gì để chị đưa chồng xem, đừng giục chốt.',
  buocTiep: 'Hỏi thăm chồng chị đã xem chưa, gửi thông số để cả nhà cùng xem, xin một ngày hỏi lại.', tinGoiY: ['Dạ chị Hà ơi, anh nhà mình đã xem mẫu AM30 chưa ạ? Có gì anh chị còn phân vân, chị cứ nhắn em nhé.', 'Dạ em chào chị Hà ạ. Em gửi lại thông số AM30 để anh chị cùng xem: đường kính 1,32 m, 6 cấp gió nên buổi tối mình để mức nhỏ, có hẹn giờ 1, 2, 4 tiếng. Khách được kiểm hàng trước khi trả tiền ạ. Cuối tuần này em hỏi lại chị được không ạ?'],
});

cuoc('k03', 'Lê Quốc Tuấn', [[6 * NGAY, 'K: Cho hỏi AM802 động cơ bao nhiêu W, mấy cấp gió, đường kính chính xác bao nhiêu cm?'], [6 * NGAY - 4 * PHUT, 'B: Dạ AM802 động cơ 65W, 9 cấp gió, đường kính 152 cm ạ.'], [6 * NGAY - 20 * PHUT, 'K: So với AM801 thì khác gì ngoài màu? Có giấy tờ bảo hành 10 năm không?'], [6 * NGAY - 24 * PHUT, 'B: Dạ hai mẫu cùng động cơ và kích thước, khác ở cánh vân gỗ và cánh mạ vàng ạ. Động cơ bảo hành 10 năm.'], [5 * NGAY, 'K: Gửi tôi báo giá bằng file, ghi rõ từng mục'], [5 * NGAY - 10 * PHUT, 'K: Bên khác báo 3tr5 mẫu tương tự, để tôi so sánh thêm'], [4 * NGAY, 'M: Dạ em gửi anh báo giá rồi ạ, anh xem giúp em.']]);
const k3 = khach({ ten: 'Lê Quốc Tuấn', cuoc: 'k03', gioiTinh: 'nam', sdt: '0900000003', nguon: 'Google' }, 'bao-gia', {
  tomTat: 'Đã nhận báo giá AM802, đang so với bên khác báo 3,5 triệu. Rất để ý thông số và giấy bảo hành.', lyDoGiaiDoan: 'Đã gửi báo giá',
  tieuChi: tc([16, 'Hỏi kỹ AM802 và so với AM801'], [8, 'Nói bên khác báo 3tr5'], [13, 'Tự hỏi, tự so sánh'], [7, 'Chưa nói khi nào lắp'], [11, 'Nhắn 4 tin, gần nhất 4 ngày trước']),
  nhuCau: ['1 quạt trần 8 cánh, thông số rõ ràng'], banKhoan: ['Giá cao hơn bên khác', 'Muốn thấy giấy tờ bảo hành 10 năm'], sanPham: ['AM802', 'AM801'],
  disc: { nhom: 'C', chac: 'cao', dauHieu: ['đường kính chính xác bao nhiêu cm', 'ghi rõ từng mục', 'để tôi so sánh thêm'] }, cachNoi: 'Trả lời bằng số liệu, gửi bảng so sánh, dẫn nguồn. Tránh lời khen chung chung.',
  buocTiep: 'Hỏi mẫu 3,5 triệu là mẫu nào, gửi bảng so sánh thông số và phiếu bảo hành.', tinGoiY: ['Dạ anh Tuấn cho em xin tên mẫu 3,5 triệu bên kia, em lập bảng so từng thông số để anh dễ quyết ạ.', 'Dạ em chào anh Tuấn. Để anh dễ so, em tóm lại AM802: đường kính 152 cm, động cơ 65W, 9 cấp gió, động cơ bảo hành 10 năm, được kiểm hàng trước khi trả tiền. Anh gửi em tên mẫu bên kia, em so từng mục. Nếu anh không cần cánh mạ vàng thì AM801 cùng động cơ, giá 3.390.000đ ạ.'],
}, { truoc: 4 * NGAY });
const bg3 = luuBaoGia({ khach: k3.so, dong: [{ ma: 'AM802', soLuong: 1 }] });
chay("UPDATE baoGia SET trang='da-gui', luc=?, lucGui=? WHERE so=?", bay - 4 * NGAY, bay - 4 * NGAY, bg3.so);

cuoc('k04', 'Khách sạn Hoa Sữa', [[9 * NGAY, 'K: Chào em, bên chị sửa lại 12 phòng khách sạn, cần quạt có đèn'], [9 * NGAY - 6 * PHUT, 'B: Dạ em chào chị. Phòng rộng khoảng bao nhiêu mét vuông ạ?'], [9 * NGAY - 15 * PHUT, 'K: 22 tới 25 m2 một phòng em ạ. Sảnh thì tầm 60m2'], [8 * NGAY, 'B: Dạ phòng thì AM30 hợp ạ, sảnh thì chị tham khảo mẫu 10 cánh 1,92 m.'], [2 * NGAY, 'K: Sếp chị duyệt ngân sách trong tháng 1 em nhé. Lấy 12 cái thì chính sách thế nào?'], [26 * GIO, 'K: Em gửi chị báo giá cả sảnh luôn để chị trình']]);
khach({ ten: 'Chị Lan (Khách sạn Hoa Sữa)', tenGoi: 'Lan', cuoc: 'k04', gioiTinh: 'nu', sdt: '0900000004', nguon: 'Giới thiệu', nhan: 'Công trình' }, 'tim-hieu', {
  tomTat: 'Cần 12 quạt có đèn cho phòng 22 tới 25 m² và 1 quạt lớn cho sảnh 60 m². Đang xin báo giá để trình sếp duyệt trong tháng 1.', lyDoGiaiDoan: 'Đã rõ nhu cầu, chờ báo giá',
  tieuChi: tc([20, '12 phòng 22 tới 25 m², sảnh 60 m²'], [14, 'Có ngân sách, hỏi chính sách khi lấy nhiều'], [10, '"Sếp chị duyệt", người nhắn chưa tự quyết'], [15, 'Duyệt trong tháng 1'], [14, 'Nhắn 4 tin, vừa nhắn hôm qua']),
  nhuCau: ['12 quạt có đèn cho phòng khách sạn', '1 quạt lớn cho sảnh 60 m²', 'Báo giá để trình sếp'], banKhoan: ['Chính sách khi mua số lượng nhiều'], sanPham: ['AM30', 'MV10'],
  disc: { nhom: 'chua-ro', chac: 'thấp', dauHieu: [] }, cachNoi: 'Gọn, đủ giấy tờ để chị trình sếp. Hỏi rõ ai duyệt và sếp quan tâm điều gì.',
  buocTiep: 'Soạn báo giá 12 AM30 và 1 mẫu 10 cánh. Chính sách mua nhiều phải hỏi người phụ trách.', tinGoiY: ['Dạ chị Lan, em soạn báo giá 12 AM30 và 1 quạt 10 cánh cho sảnh để chị trình sếp ngay ạ.', 'Dạ em chào chị Lan. Em soạn báo giá gồm 12 quạt AM30 cho phòng và 1 quạt mạ vàng 10 cánh 1,92 m cho sảnh ạ. Chính sách khi lấy số lượng nhiều em xin phép hỏi người phụ trách rồi báo chị. Sếp mình thường quan tâm nhất điều gì để em ghi rõ trong báo giá ạ?'],
}, { truoc: 25 * GIO });

cuoc('k05', 'Phạm Ngọc Anh', [[15 * NGAY, 'K: Hello shop, quạt vàng lung linh quá trời luôn á 🤩🤩'], [15 * NGAY - 5 * PHUT, 'B: Dạ em cảm ơn chị ạ. Đó là mẫu AM802 mạ vàng 3.990.000đ ạ.'], [14 * NGAY, 'K: Chốt nha em, nhà chị làm kiểu tân cổ điển nên hợp ghê 🥳'], [14 * NGAY - 10 * PHUT, 'K: Ship cho chị càng sớm càng tốt nhaaa'], [14 * NGAY - 14 * PHUT, 'B: Dạ em cảm ơn chị, em báo kho giao sớm cho chị ạ.'], [10 * NGAY, 'B: Dạ quạt đã giao và lắp xong rồi ạ, chị dùng có ổn không ạ?'], [10 * NGAY - 30 * PHUT, 'K: Đẹp mê luôn em ơi, bạn chị qua ai cũng hỏi 😆']]);
const k5 = khach({ ten: 'Phạm Ngọc Anh', cuoc: 'k05', gioiTinh: 'nu', sdt: '0900000005', ngaySinh: cungNgaySinh, nguon: 'TikTok', nhan: 'Khách quen' }, 'chot', {
  tomTat: 'Đã mua AM802, lắp xong và rất thích. Bạn bè tới chơi đều hỏi mẫu này.', lyDoGiaiDoan: 'Đã mua và dùng', canTraLoi: false,
  tieuChi: tc([18, 'Đã mua AM802'], [18, 'Đã trả 3.990.000đ'], [19, 'Tự quyết'], [15, 'Đã lắp xong'], [8, 'Nhắn 4 tin, gần nhất 10 ngày trước']),
  nhuCau: ['Quạt hợp nhà tân cổ điển'], banKhoan: [], sanPham: ['AM802'], disc: { nhom: 'I', chac: 'cao', dauHieu: ['lung linh quá trời luôn', 'Đẹp mê luôn em ơi'] }, cachNoi: 'Vui, có cảm xúc, hỏi chuyện nhà cửa. Nhờ chị khoe ảnh là chị thích.',
  buocTiep: 'Hỏi thăm sau 10 ngày dùng, xin ảnh phòng khách và nhờ giới thiệu bạn bè.', tinGoiY: ['Chị Ngọc Anh ơi, quạt chạy mấy hôm nay êm không chị? Chị cho em xin tấm ảnh phòng khách với ạ 😍', 'Chị Ngọc Anh ơi, quạt nhà mình chạy ổn không ạ? Chị kể bạn chị qua ai cũng hỏi làm em vui quá 😍 Chị cho em xin tấm ảnh phòng khách nhé, bạn nào cần tư vấn chị cứ gửi em ạ.'],
}, { truoc: 9 * NGAY });
const bg5 = luuBaoGia({ khach: k5.so, dong: [{ ma: 'AM802', soLuong: 1 }] });
chay("UPDATE baoGia SET trang='chot', luc=?, lucGui=?, lucChot=? WHERE so=?", bay - 14 * NGAY, bay - 14 * NGAY, Math.max(bay - 14 * NGAY, new Date(NAY.getFullYear(), NAY.getMonth(), 1).getTime()), bg5.so);
const d5 = taoDon(bg5.so);
chay('UPDATE donHang SET giaoLuc=?, lapLuc=? WHERE so=?', bay - 11 * NGAY, bay - 11 * NGAY, d5);
chay('INSERT INTO thuTien(don,soTien,luc,ghiChu) VALUES(?,?,?,?)', d5, 3990000, bay - 11 * NGAY, 'Chuyển khoản');

cuoc('k06', 'Đỗ Văn Khải', [[11 * NGAY, 'K: quạt nào rẻ nhất shop'], [11 * NGAY - 3 * PHUT, 'B: Dạ mẫu AM30 giá 2.290.000đ là thấp nhất trong các mẫu quạt trần ạ.'], [11 * NGAY - 5 * PHUT, 'K: đắt thế, ngoài chợ có mấy trăm']]);
khach({ ten: 'Đỗ Văn Khải', cuoc: 'k06', gioiTinh: 'nam', nguon: 'Facebook' }, 'moi', {
  tomTat: 'Chỉ hỏi mẫu rẻ nhất, chê 2.290.000đ là đắt.', lyDoGiaiDoan: 'Chưa rõ nhu cầu',
  tieuChi: tc([4, 'Chỉ hỏi mẫu rẻ nhất'], [2, 'Nói "đắt thế, ngoài chợ có mấy trăm"'], [10, 'Tự nhắn hỏi'], [2, 'Chưa rõ'], [4, 'Nhắn 2 tin, 11 ngày trước']),
  nhuCau: ['Quạt giá rẻ'], banKhoan: ['Giá cao hơn quạt ngoài chợ'], sanPham: ['AM30'], disc: { nhom: 'chua-ro', chac: 'thấp', dauHieu: [] }, cachNoi: 'Không tranh luận về giá. Hỏi phòng nào, rồi nói một điểm khác biệt.',
  buocTiep: 'Trả lời một câu về khác biệt, hỏi phòng rộng bao nhiêu. Khách không đáp thì để lại chăm dịp lễ.', tinGoiY: ['Dạ anh Khải lắp phòng nào, rộng bao nhiêu ạ? Em xem mẫu nào vừa đủ dùng cho anh đỡ tốn.', 'Dạ em hiểu ạ. Mẫu AM30 là quạt liền đèn, đường kính 1,32 m, động cơ bảo hành 10 năm nên giá khác quạt thường anh ạ. Anh lắp phòng rộng bao nhiêu để em tư vấn đúng mẫu ạ?'],
}, { truoc: 11 * NGAY });

khach({ ten: 'Vũ Đức Long', gioiTinh: 'nam', sdt: '0900000007', ngaySinh: '1979-11-02', nguon: 'Ghé showroom', nhan: 'Công trình' }, 'can-nhac', {
  tomTat: 'Chủ thầu 3 căn biệt thự, đã xem mẫu 10 cánh tại showroom và hẹn chốt sau Tết. Chỉ trao đổi trực tiếp, chưa gắn Zalo.', lyDoGiaiDoan: 'Đã xem mẫu, hẹn chốt',
  tieuChi: tc([18, '3 căn biệt thự, thích mẫu 10 cánh'], [15, 'Đã nghe giá, không chê'], [16, 'Là chủ thầu, tự chọn vật tư'], [9, 'Hẹn sau Tết'], [0, 'Chưa gắn cuộc Zalo nào']),
  nhuCau: ['Quạt sảnh cho 3 căn biệt thự'], banKhoan: ['Muốn xem quạt chạy thật'], sanPham: ['MV10'], disc: { nhom: 'chua-ro', chac: 'thấp', dauHieu: [] }, cachNoi: 'Nói theo kiểu làm ăn lâu dài, giữ đúng hẹn.', buocTiep: 'Xin Zalo để gửi video quạt chạy và báo giá 3 căn.', tinGoiY: ['Dạ em chào anh Long, em gửi anh báo giá mẫu 10 cánh cho 3 căn như hôm anh ghé showroom ạ.'],
}, { truoc: 6 * NGAY, dotGhi: [[8 * NGAY, 'gap', 'Anh Long ghé showroom, xem mẫu 10 cánh, hỏi giá cho 3 căn biệt thự.'], [6 * NGAY, 'goi', 'Gọi lại, anh nói sau Tết mới hoàn thiện, muốn xem video quạt chạy thật.']] });

cuoc('k08', 'Bùi Thanh Mai', [[192 * NGAY, 'K: Chị lấy 1 AM30 nhé'], [192 * NGAY - 5 * PHUT, 'B: Dạ em cảm ơn chị ạ.'], [186 * NGAY, 'K: Quạt chạy êm em ạ, cảm ơn em'], [186 * NGAY - 5 * PHUT, 'B: Dạ em cảm ơn chị, cần gì chị nhắn em ạ.']]);
const k8 = khach({ ten: 'Bùi Thanh Mai', cuoc: 'k08', gioiTinh: 'nu', sdt: '0900000008', ngaySinh: '1986-05-22', nguon: 'Giới thiệu', nhan: 'Khách quen' }, 'sau-ban', { tomTat: 'Đã mua AM30, dùng êm, hài lòng.', canTraLoi: false, tieuChi: tc([15, 'Đã mua AM30'], [15, 'Đã trả tiền'], [17, 'Tự quyết'], [5, 'Chưa có nhu cầu mới'], [4, 'Gần nhất 6 tháng trước']), nhuCau: [], banKhoan: [], sanPham: ['AM30'], disc: { nhom: 'chua-ro', chac: 'thấp', dauHieu: [] }, cachNoi: 'Hỏi thăm nhẹ nhàng.', buocTiep: 'Giữ liên hệ dịp lễ, hỏi nhà còn phòng nào cần quạt.', tinGoiY: ['Dạ chị Mai ơi, quạt nhà mình vẫn chạy êm chứ ạ?'] }, { truoc: 186 * NGAY });
/** Đơn mẫu: chốt báo giá cách đây `truoc`, rồi ghi tiền, giao, lắp. */
function don(k, dong, truoc, { thu = [], giao = null, lap = null, henGiao = null, henLap = null } = {}) {
  const b = luuBaoGia({ khach: k.so, dong });
  chay("UPDATE baoGia SET trang='chot', luc=?, lucGui=?, lucChot=? WHERE so=?", bay - truoc - NGAY, bay - truoc - NGAY, bay - truoc, b.so);
  const d = taoDon(b.so);
  chay('UPDATE donHang SET giaoLuc=?, lapLuc=?, ngayGiao=?, ngayLap=? WHERE so=?', giao && bay - giao, lap && bay - lap, henGiao && bay - henGiao, henLap && bay - henLap, d);
  for (const [t, n, chu] of thu) chay('INSERT INTO thuTien(don,soTien,luc,ghiChu) VALUES(?,?,?,?)', d, n, bay - t, chu);
}
don(k8, [{ ma: 'AM30', soLuong: 1 }], 192 * NGAY, { thu: [[188 * NGAY, 2290000, 'Tiền mặt khi lắp']], giao: 188 * NGAY, lap: 188 * NGAY });

cuoc('k09', 'Hoàng Gia Bảo', [[20 * NGAY, 'K: Mình mua bên khác rồi nhé, cảm ơn shop'], [20 * NGAY - 4 * PHUT, 'B: Dạ em cảm ơn anh đã báo ạ.']]);
khach({ ten: 'Hoàng Gia Bảo', cuoc: 'k09', gioiTinh: 'nam', nguon: 'Google' }, 'khong-mua', { tomTat: 'Đã mua bên khác.', canTraLoi: false, tieuChi: tc([0, 'Đã mua nơi khác'], [0, 'Chưa rõ'], [5, 'Tự báo'], [0, 'Hết nhu cầu'], [4, 'Nhắn 1 tin, 20 ngày trước']), nhuCau: [], banKhoan: [], sanPham: [], disc: { nhom: 'chua-ro', chac: 'thấp', dauHieu: [] }, cachNoi: '', buocTiep: 'Giữ liên hệ dịp lễ.', tinGoiY: [] }, { truoc: 20 * NGAY });

/* Đơn đang chạy: đã cọc, hôm nay tới hẹn giao. */
cuoc('k13', 'Trịnh Bảo Châu', [[5 * NGAY, 'K: Em ơi chị lấy 2 cái AM801 cho 2 phòng nhé'], [5 * NGAY - 4 * PHUT, 'B: Dạ em cảm ơn chị, em gửi chị báo giá ạ.'], [4 * NGAY, 'K: Chị chuyển cọc rồi đó em kiểm tra giúp chị'], [4 * NGAY - 20 * PHUT, 'M: Dạ em nhận được 2.000.000đ tiền cọc rồi ạ.']]);
don(khach({ ten: 'Trịnh Bảo Châu', cuoc: 'k13', gioiTinh: 'nu', sdt: '0900000013', diaChi: 'Địa chỉ mẫu, Long Biên, Hà Nội', nguon: 'Facebook' }, 'chot', { tomTat: 'Đã chốt 2 quạt AM801, đã cọc, chờ giao và lắp.', canTraLoi: false, tieuChi: tc([19, 'Đã chốt 2 quạt AM801'], [18, 'Đã cọc'], [18, 'Tự quyết'], [18, 'Đang chờ giao'], [13, 'Nhắn 2 tin, 4 ngày trước']), nhuCau: ['2 quạt AM801 cho 2 phòng'], banKhoan: [], sanPham: ['AM801'], disc: { nhom: 'chua-ro', chac: 'thấp', dauHieu: [] }, cachNoi: 'Báo đúng lịch, ngắn gọn.', buocTiep: 'Giao hàng hôm nay, hẹn giờ lắp.', tinGoiY: ['Dạ chị Châu ơi, hôm nay bên em giao 2 quạt AM801 ạ. Chị có nhà khoảng mấy giờ để em báo thợ?'] }, { truoc: 4 * NGAY }), [{ ma: 'AM801', soLuong: 2 }], 5 * NGAY, { thu: [[4 * NGAY, 2000000, 'Tiền cọc']], henGiao: 1, henLap: -NGAY });

/* Khách không mua: agent tự tìm lý do từ chat ở trang Báo cáo. */
const mat = (id, ten, gioiTinh, truoc, dong) => { cuoc(id, ten, dong); const k = khach({ ten, cuoc: id, gioiTinh, nguon: 'Facebook' }, 'khong-mua', null); chay('UPDATE khach SET lucGiaiDoan=?, taoLuc=?, denTin=999999 WHERE so=?', bay - truoc, bay - truoc - 4 * NGAY, k.so); };
mat('m01', 'Nguyễn Hữu Phước', 'nam', 6 * NGAY, [[8 * NGAY, 'K: AM802 bớt được không em, bên kia báo anh 3tr6'], [8 * NGAY - 9 * PHUT, 'B: Dạ mẫu này đang giá 3.990.000đ rồi ạ.'], [6 * NGAY, 'K: Thôi anh lấy bên kia nhé, rẻ hơn gần 400 nghìn'], [6 * NGAY - 6 * PHUT, 'B: Dạ em cảm ơn anh ạ.']]);
mat('m02', 'Lý Mỹ Duyên', 'nu', 9 * NGAY, [[12 * NGAY, 'K: Shop ơi quạt cho phòng 20m2 loại nào hợp, lắp trong tuần được không'], [10 * NGAY - 5 * GIO, 'M: Dạ em chào chị, phòng 20 m² thì AM30 hợp ạ.'], [9 * NGAY, 'K: Chị hỏi 2 ngày mới trả lời, chị mua chỗ khác mất rồi em ạ'], [9 * NGAY - 8 * PHUT, 'M: Dạ em xin lỗi chị ạ.']]);
mat('m03', 'Phan Văn Tài', 'nam', 14 * NGAY, [[15 * NGAY, 'K: có quạt nào điều khiển bằng điện thoại không shop'], [15 * NGAY - 12 * PHUT, 'B: Dạ các mẫu bên em dùng điều khiển từ xa đi kèm, chưa có loại dùng ứng dụng điện thoại ạ.'], [14 * NGAY, 'K: Vậy không hợp rồi, mình cần loại nối được nhà thông minh'], [14 * NGAY - 5 * PHUT, 'B: Dạ em cảm ơn anh ạ.']]);
mat('m04', 'Đặng Kim Oanh', 'nu', 18 * NGAY, [[20 * NGAY, 'K: Quạt 10 cánh giá sao em'], [20 * NGAY - 7 * PHUT, 'B: Dạ 5.890.000đ ạ.'], [18 * NGAY, 'K: Nhà chị hoãn sửa sang năm rồi, để khi nào làm chị nhắn'], [18 * NGAY - 4 * PHUT, 'B: Dạ vâng, em chờ tin chị ạ.']]);
mat('m05', 'Cao Đức Thịnh', 'nam', 22 * NGAY, [[23 * NGAY, 'K: Gần 4 triệu một cái quạt thì cao quá, ngân sách mình có 2 triệu'], [23 * NGAY - 15 * PHUT, 'B: Dạ mẫu AM30 bên em 2.290.000đ ạ.'], [22 * NGAY, 'K: Vẫn hơi cao so với mình, cảm ơn shop'], [22 * NGAY - 3 * PHUT, 'B: Dạ em cảm ơn anh ạ.']]);

/* Ba cuộc agent chưa đọc, để xem agent làm việc ngay trên lớp. */
cuoc('k10', 'Ngô Phương Linh', [[50 * PHUT, 'K: Chào shop, mình cần quạt cho phòng khách 28m2, nhà nhiều đồ gỗ'], [48 * PHUT, 'K: Mình sinh con nhỏ nên cần quạt có mức gió nhẹ, đèn vàng dịu mắt'], [47 * PHUT, 'K: Tầm dưới 4 triệu, tuần sau lắp luôn được không?'], [46 * PHUT, 'K: Chồng mình đi công tác nên mình quyết luôn nha']]);
themKhach({ ten: 'Ngô Phương Linh', cuoc: 'k10', gioiTinh: 'nu', nguon: 'Nhắn Zalo' });
chay("UPDATE khach SET canLai=0, lucPhanTich=0 WHERE cuoc='k10'");
cuoc('k11', 'Minh Quạt', [[3 * GIO, 'K: Anh hỏi con quạt vàng 10 cánh còn hàng không, số anh 0900000011'], [2 * GIO, 'K: Alo em ơi còn không để anh qua lấy']]);
cuoc('k12', 'Thảo Nguyễn', [[30 * PHUT, 'K: Bên mình có quạt cho phòng ngủ trẻ em không ạ?']]);

/* đối tác */
cuoc('d01', 'Kho Điện Minh Phát (mẫu)', [[7 * NGAY, 'B: Em chào anh, cho em xin giá quạt trần 1m52 loại 8 cánh lấy 20 cái ạ.'], [7 * NGAY - GIO, 'K: Chào em, quạt 8 cánh 1m52 anh để 2.450.000đ/cái, từ 20 cái trở lên. Dưới 20 cái là 2.600.000đ/cái'], [6 * NGAY, 'K: Thanh toán trước 30%, giao trong 5 ngày. Bảo hành động cơ 5 năm nhé'], [6 * NGAY - GIO, 'K: Điều khiển thay thế thì 120k một cái'], [5 * NGAY, 'B: Dạ em cảm ơn anh, em báo lại ạ.']]);
luuDoiTac({ ten: 'Kho Điện Minh Phát (mẫu)', loai: 'Nhà cung cấp quạt', cuoc: 'd01', sdt: '0900000021' });
cuoc('d02', 'Tổng kho Ánh Dương (mẫu)', [[4 * NGAY, 'K: Quạt 8 cánh 1m52 bên chị 2 triệu 380 một chiếc, đặt tối thiểu 30 chiếc'], [4 * NGAY - GIO, 'K: Hàng có sẵn, giao 3 ngày, thanh toán khi nhận']]);
const d2 = luuDoiTac({ ten: 'Tổng kho Ánh Dương (mẫu)', loai: 'Nhà cung cấp quạt', cuoc: 'd02', sdt: '0900000022' });
luuGia({ doiTac: d2.so, sanPham: 'Quạt trần 8 cánh 1m52', gia: 2380000, donVi: 'cái', dieuKien: 'tối thiểu 30 cái' });
cuoc('d03', 'Đội lắp đặt Hùng Cường (mẫu)', [[3 * NGAY, 'K: Lắp quạt trần thường 250k một bộ, trần cao trên 4m thì 400k'], [3 * NGAY - GIO, 'K: Ngoại thành cộng 100k tiền đi lại nhé']]);
const d3 = luuDoiTac({ ten: 'Đội lắp đặt Hùng Cường (mẫu)', loai: 'Đội lắp đặt', cuoc: 'd03', sdt: '0900000023' });
luuGia({ doiTac: d3.so, sanPham: 'Lắp quạt trần', gia: 250000, donVi: 'bộ', dieuKien: 'trần dưới 4 m' });

// Thêm hơn trăm khách và hai tháng trao đổi, để đồ thị và danh sách giống một cửa hàng đang chạy thật.
if (!process.env.MAU_IT) themNhieu(bay);

suKien('tin', 'Đang chạy chế độ mẫu cho buổi học bán hàng. Tin không ra Zalo thật.');
await moMayChu(cong);
if (!process.env.MAU_IM) { batBanHang(); setInterval(soatKhach, 3000); }
console.log(`\n  Mở trang mẫu: ${diaChi}\n  Đóng cửa sổ này là dừng. Mở lại là về dữ liệu ban đầu.\n`);
moTrinhDuyet();
