// Kiểm tra Duyệt nhanh, Đơn hàng, Báo cáo: không cần Zalo, không gọi AI thật.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, beforeEach, test } from 'node:test';

const TAM = fs.mkdtempSync(path.join(os.tmpdir(), 'bot-don-'));
process.env.BOT_DU_LIEU = path.join(TAM, 'data');
process.env.BOT_GOM_TIN = '20';
const KHO = path.join(TAM, 'kho');
fs.mkdirSync(KHO, { recursive: true });
fs.writeFileSync(path.join(KHO, 'Bao-hanh.md'), '# Bảo hành\nĐộng cơ 10 năm.');

const { luuCauHinh, MAC_DINH } = await import('../src/cau-hinh.js');
const { chay, coCuoc, db, ghiTin, lay } = await import('../src/so-tin.js');
const { datAiGiaLap } = await import('../src/ai.js');
const { datGuiGiaLap } = await import('../src/gui.js');
const { nhanTin } = await import('../src/tro-ly.js');
const crm = await import('../src/crm.js');
const bh = await import('../src/ban-hang.js');
const dh = await import('../src/don-hang.js');
const dn = await import('../src/duyet.js');
const bc = await import('../src/bao-cao.js');
const { chuoiVietQR, crc16, noiDungCk } = await import('../src/qr.js');
const { docTien } = await import('../src/doi-tac.js');
const { moMayChu } = await import('../src/may-chu.js');
const { bangDieuKhien, khoang } = await import('../src/bang-dieu-khien.js');
const hs = await import('../src/hop-sale.js');

const may = await moMayChu(0);
const G = `http://127.0.0.1:${may.address().port}`;
after(() => { may.closeAllConnections(); may.close(); db.close(); fs.rmSync(TAM, { recursive: true, force: true }); });

let gui = [];
let hoi = [];
let traAI = () => '{}';
let so = 0;
datAiGiaLap(async (p) => { hoi.push(p); return traAI(p); });
const tin = (cuoc, chu, vai = 'khach', truoc = 0, loai = 'chu') => { so += 1; return ghiTin({ cuoc, maTin: `t-${so}`, nguoi: vai === 'khach' ? cuoc : 'toi', ten: 'x', vai, loai, chu, luc: Date.now() - truoc }); };
const PHUT = 60000;
const nhap = (...ds) => JSON.stringify({ tin: ds.map((chu, i) => ({ k: i + 1, chu, lyDo: 'vì vậy' })) });

beforeEach(() => {
  for (const b of ['tin', 'cuoc', 'lienHe', 'luot', 'canHoi', 'khach', 'khachGhi', 'sanPham', 'baoGia', 'donHang', 'thuTien', 'nhapDuyet', 'moc', 'hoSo', 'danhGia', 'hopSale']) db.exec(`DELETE FROM ${b}`);
  gui = []; hoi = []; traAI = () => '{}';
  datGuiGiaLap(async (c, chu) => { gui.push([c.id, chu]); so += 1; return `g-${so}`; }, async (c, t) => { gui.push([c.id, `TEP ${t.ten}`]); so += 1; return `g-${so}`; });
  luuCauHinh({ ...structuredClone(MAC_DINH), bot: { ...MAC_DINH.bot, bat: false, hieuNhom: 'tat' }, boNao: { duongDan: KHO, thuMuc: ['*'], ghiHoiThoai: false }, congTy: { ...MAC_DINH.congTy, nganHang: '970436', soTk: '0123456789', chuTk: 'CUA HANG THU' } });
  for (const [id, ten] of [['a', 'Minh'], ['b', 'Hà'], ['c', 'Lan']]) coCuoc({ id, loai: 'rieng', ten });
  bh.luuSanPham({ ma: 'Q1', ten: 'Quạt một', gia: 1500000, ton: 5, baoHanh: 'động cơ 10 năm' });
  bh.luuSanPham({ ma: 'PK', ten: 'Điều khiển', gia: 200000, ton: 5 });
});
const minh = () => crm.themKhach({ ten: 'Nguyễn Văn Minh', gioiTinh: 'nam', cuoc: 'a' });
const chot = (k, dong = [{ ma: 'Q1', soLuong: 2 }]) => { const b = bh.luuBaoGia({ khach: k.so, dong }); bh.doiTrangBaoGia(b.so, 'chot'); return lay('SELECT so FROM donHang WHERE baoGia=?', b.so).so; };

/* ---- đơn hàng ---- */
test('chốt báo giá thì có đúng một đơn; chỉ người bán xác nhận mới tính là đã nhận tiền', () => {
  const d = chot(minh());
  assert.equal(dh.dsDon().length, 1);
  assert.equal(dh.layDon(d).con, 3000000);
  dh.thuTien(d, '1.000.000', 'cọc');
  assert.equal(dh.layDon(d).con, 2000000);
  assert.throws(() => dh.thuTien(d, 2000001), /chỉ còn phải thu/);
  dh.boThu(dh.layDon(d).thu[0].so);
  assert.equal(dh.layDon(d).con, 3000000);
});

test('giao, lắp, trả đủ thì đơn hoàn tất và khách sang chăm sóc sau bán', () => {
  const k = minh();
  const d = chot(k);
  dh.suaDon(d, { daLap: true });
  assert.ok(dh.layDon(d).giaoLuc, 'lắp xong thì coi như đã giao');
  assert.match(dh.layDon(d).viec.map((v) => v.chu).join(), /còn thu 3\.000\.000đ/);
  dh.thuTien(d, 3000000);
  assert.equal(dh.layDon(d).xong, true);
  assert.equal(crm.layKhach(k.so).giaiDoan, 'sau-ban');
});

test('hủy đơn: trả hàng về kho; đã thu tiền hoặc đã giao thì không cho hủy', () => {
  const d = chot(minh());
  assert.equal(lay("SELECT ton FROM sanPham WHERE ma='Q1'").ton, 3);
  dh.thuTien(d, 500000);
  assert.throws(() => dh.huyDon(d, 'đổi ý'), /đã thu/);
  dh.boThu(dh.layDon(d).thu[0].so);
  dh.huyDon(d, 'đổi ý');
  dh.huyDon(d, 'bấm lần hai');
  assert.equal(lay("SELECT ton FROM sanPham WHERE ma='Q1'").ton, 5);
  assert.throws(() => dh.thuTien(d, 1000), /đã hủy/);
});

test('mã chuyển khoản đúng chuẩn, đúng tiền, đúng nội dung; số tiền quá phần còn lại thì chặn', async () => {
  assert.equal(crc16('123456789'), '29B1');
  assert.equal(noiDungCk('DH5 Nguyễn Đức Ánh!'), 'DH5 NGUYEN DUC ANH');
  const s = chuoiVietQR({ nganHang: 970436, soTk: '0123456789', soTien: 900000, noiDung: 'DH1 MINH' });
  assert.match(s, /^00020101021238/);
  assert.match(s, /0006970436/);
  assert.match(s, /5406900000/);
  assert.equal(s.slice(-4), crc16(s.slice(0, -4)));
  const d = chot(minh());
  assert.equal(dh.thongTinCk(d).soTien, 900000, 'gợi ý cọc 30%');
  assert.throws(() => dh.thongTinCk(d, 3000001), /Số tiền/);
  await dh.guiQR(d, 900000);
  assert.match(gui[0][1], /tiền cọc đơn DH\d+[\s\S]*900\.000đ[\s\S]*Vietcombank/);
  assert.match(gui[1][1], /^TEP QR-DH/);
  assert.equal(dh.layDon(d).daTra, 0, 'gửi QR không phải là đã nhận tiền');
  luuCauHinh({ congTy: { soTk: '' } });
  assert.throws(() => dh.thongTinCk(d), /Chưa có tài khoản/);
});

test('phiếu bảo hành: hạn tính từ ngày lắp, mặt hàng không ghi bảo hành thì không đưa vào', () => {
  const tu = new Date(2026, 0, 31).getTime();
  assert.equal(new Date(dh.hanBaoHanh('động cơ 10 năm', tu)).getFullYear(), 2036);
  assert.equal(new Date(dh.hanBaoHanh('1 tháng', tu)).getDate(), 28, 'tháng 2 không có ngày 31');
  assert.equal(dh.hanBaoHanh('theo hãng', tu), null);
  const d = chot(minh(), [{ ma: 'Q1', soLuong: 1 }, { ma: 'PK', soLuong: 1 }]);
  assert.throws(() => dh.htmlBaoHanh(d), /Giao hoặc lắp xong/);
  dh.suaDon(d, { daLap: true });
  assert.match(dh.htmlBaoHanh(d), /Quạt một/);
  assert.doesNotMatch(dh.htmlBaoHanh(d), /Điều khiển/);
});

test('khách hỏi đơn: bot biết ngày hẹn, và được dặn không tự xác nhận đã nhận tiền', async () => {
  const d = chot(minh());
  dh.suaDon(d, { ngayGiao: '2027-03-05' });
  luuCauHinh({ bot: { bat: true } });
  traAI = () => '{"tra_loi":"Dạ hẹn giao 05/03 ạ","hanh_dong":[]}';
  await nhanTin({ cuoc: 'a', maTin: 'z1', nguoi: 'a', ten: 'Minh', cuaMinh: false, loai: 'chu', chu: 'bao giờ giao em, anh chuyển tiền rồi', cauHoi: 'bao giờ giao em, anh chuyển tiền rồi', nhacBot: false, luc: Date.now() });
  await new Promise((r) => setTimeout(r, 120));
  assert.match(hoi[0], /hẹn giao 05\/03\/2027/);
  assert.match(hoi[0], /không tự xác nhận đã nhận tiền/);
});

/* ---- duyệt nhanh ---- */
test('soạn sẵn cho đúng người cần nhắn; chưa bấm thì chưa gửi gì', async () => {
  const k = minh();
  crm.themKhach({ ten: 'Hà', cuoc: 'b' });
  tin('a', 'Giá bao nhiêu em', 'khach', 60 * PHUT);
  tin('b', 'chào', 'khach', 20 * PHUT); tin('b', 'Dạ chào chị', 'bot', 10 * PHUT);
  traAI = () => nhap('Dạ quạt một giá 1.500.000đ ạ, anh lắp phòng nào ạ?');
  assert.equal(await dn.soanNhap(), 1);
  assert.equal(gui.length, 0);
  const [v] = dn.xemDuyet().ds;
  assert.equal(v.so, k.so);
  assert.deepEqual(v.tienLa, []);
  await dn.duyetTin(k.so, 'gui', 'Dạ em sửa lại câu này ạ', v.denTin);
  assert.deepEqual(gui, [['a', 'Dạ em sửa lại câu này ạ']]);
  await assert.rejects(dn.duyetTin(k.so, 'gui', 'lần hai'), /đã xử lý/);
  assert.equal(dn.hangDuyet().length, 0);
});

test('khách vừa nhắn thêm thì câu soạn sẵn không được gửi, phải soạn lại', async () => {
  const k = minh();
  tin('a', 'Giá sao', 'khach', 60 * PHUT);
  traAI = () => nhap('Dạ em gửi anh giá quạt ạ, anh xem giúp em.');
  await dn.soanNhap();
  tin('a', 'Thôi anh không mua nữa');
  await assert.rejects(dn.duyetTin(k.so, 'gui', 'Dạ em gửi anh giá quạt ạ'), /tin mới/);
  assert.equal(gui.length, 0);
  assert.equal(dn.xemDuyet().chuaSoan, 1);
});

test('bỏ qua thì hôm nay thôi nhắc; để mai thì đặt lại hẹn', async () => {
  const k = minh();
  tin('a', 'hỏi chút', 'khach', 60 * PHUT);
  traAI = () => nhap('Dạ em nghe anh ạ, anh cần gì ạ?');
  await dn.soanNhap();
  await dn.duyetTin(k.so, 'mai');
  assert.equal(dn.hangDuyet().length, 0);
  assert.ok(crm.layKhach(k.so).hanLai > Date.now());
  tin('a', 'còn đó không');
  assert.equal(dn.hangDuyet().length, 1, 'khách nhắn tiếp thì hiện lại');
});

test('số tiền lạ trong tin soạn sẵn bị báo; tiền có trong kho hay báo giá thì không', () => {
  const k = crm.hienKhach(minh());
  tin('a', 'bên kia báo 1tr2');
  assert.deepEqual(dn.tienLa('Dạ 2 quạt là 3.000.000đ, bên kia 1.200.000đ', k), []);
  assert.deepEqual(dn.tienLa('Dạ em để anh 1.350.000đ thôi ạ', k), ['1.350.000đ']);
  assert.deepEqual(dn.tienLa('Dạ còn 990k ạ', k), ['990k']);
  assert.deepEqual(dn.tienLa('2 quạt 3.000.000đ, điều khiển 200.000đ, tổng 3.200.000đ', k), []);
  assert.deepEqual(dn.tienLa('2 quạt 3.000.000đ, điều khiển 200.000đ, tổng 3.300.000đ', k), ['3.300.000đ'], 'cộng sai thì báo');
  assert.deepEqual(dn.tienLa('Dạ phòng 20 m² lắp 2 đèn, 2 trần, 3 kiểu ạ', k), []);
  assert.deepEqual([...docTien('lắp 2 trần nhà')], []);
});

test('tới hạn bảo dưỡng thì vào danh sách; gửi xong thì hẹn lần sau', async () => {
  const k = minh();
  const d = chot(k);
  dh.suaDon(d, { daLap: true });
  dh.thuTien(d, 3000000);
  tin('a', 'ok em', 'khach', 200 * crm.NGAY); tin('a', 'Dạ', 'bot', 200 * crm.NGAY - PHUT);
  chay('UPDATE donHang SET giaoLuc=?, lapLuc=? WHERE so=?', Date.now() - 200 * crm.NGAY, Date.now() - 200 * crm.NGAY, d);
  assert.equal(dn.hangDuyet()[0].loai, 'bao-duong');
  traAI = () => nhap('Dạ quạt nhà anh Minh chạy ổn không ạ?');
  await dn.soanNhap();
  await dn.duyetTin(k.so, 'gui', 'Dạ quạt nhà anh Minh chạy ổn không ạ?');
  assert.ok(dh.layDon(d).baoDuong > Date.now());
});

test('AI trả sai khuôn thì báo lỗi, không tạo bản nháp rỗng; buổi sáng chỉ soạn khi bật, mỗi ngày một lần', async () => {
  minh();
  tin('a', 'hỏi', 'khach', 60 * PHUT);
  traAI = () => 'không phải json';
  await assert.rejects(dn.soanNhap(), /khuôn/);
  assert.equal(dn.xemDuyet().ds.length, 0);
  traAI = () => nhap('Dạ em nghe anh Minh ạ, anh cần gì ạ?');
  const sang = new Date().setHours(8, 30, 0, 0);
  assert.equal(await dn.soanSang(sang), 0);
  luuCauHinh({ crm: { soanSang: true } });
  assert.equal(await dn.soanSang(sang), 1);
  assert.equal(await dn.soanSang(sang + PHUT), 0);
});

test('câu AI soạn: gửi nguyên là đạt, sửa là phải sửa; lần soạn sau AI được xem cách người bán sửa', async () => {
  const k = minh();
  const soan = async (chu, viec, gui2) => { tin('a', `hỏi ${so}`, 'khach', 60 * PHUT); chay("UPDATE tin SET luc=? WHERE vai<>'khach'", Date.now() - 500 * PHUT); traAI = () => nhap(chu); await dn.soanNhap(); await dn.duyetTin(k.so, viec, gui2); };
  await soan('Dạ em chào anh Minh ạ, anh cần gì ạ?', 'gui', 'Dạ em chào anh Minh ạ,  anh cần gì ạ? ');
  await soan('Dạ kính chào quý khách thân mến ạ', 'gui', 'Anh Minh ơi, em đây ạ');
  await soan('Dạ câu này không hợp chút nào ạ', 'bo');
  const t = dn.tyLeDat(0);
  assert.deepEqual([t.dat, t.sua, t.bo, t.tong], [1, 1, 1, 3]);
  assert.match(hoi.at(-1), /Người bán sửa thành: Anh Minh ơi, em đây ạ/);
});

/* ---- trang chủ ---- */
test('kỳ xem: ngày, tuần bắt đầu thứ Hai, tháng đủ ngày; lùi qua năm vẫn đúng', () => {
  const bay = new Date(2027, 0, 3, 15); // Chủ nhật
  assert.equal(khoang('tuan', 0, bay).tu.getDate(), 28);
  assert.equal(khoang('thang', 1, bay).o.length, 31);
  assert.equal(khoang('thang', 1, bay).tu.getFullYear(), 2026);
  assert.equal(khoang('ngay', 3, bay).tu.getDate(), 31);
  assert.throws(() => khoang('nam'), /Chọn/);
});

test('trang chủ: mỗi lượt khách nhắn chỉ đếm một lần, đúng loại; doanh số chỉ tính đơn đã chốt', () => {
  const k = minh();
  crm.themKhach({ ten: 'Hà', cuoc: 'b' });
  tin('a', 'x', 'khach', 40 * PHUT); tin('a', 'dạ', 'bot', 38 * PHUT);
  tin('a', 'y', 'khach', 30 * PHUT); tin('a', 'dạ', 'minh', 10 * PHUT);
  tin('b', 'z', 'khach', 5 * PHUT); tin('b', 'z2', 'khach', 4 * PHUT);
  bh.luuBaoGia({ khach: k.so, dong: [{ ma: 'PK', soLuong: 1 }] });
  chot(k);
  const d = bangDieuKhien('thang');
  // Chạy sát đầu tháng thì vài tin có thể rơi vào tháng trước, nên cộng cả hai kỳ.
  const t = bangDieuKhien('thang', 1);
  const cong = (l) => d.traLoi.dem[l] + t.traLoi.dem[l];
  assert.deepEqual([cong('nhanh'), cong('muon'), cong('cho')], [1, 1, 1]);
  assert.equal(d.so.doanhSo.n, 3000000);
  assert.equal(d.so.doanhSo.cot.reduce((s, x) => s + x, 0), 3000000);
});

/* ---- họp sale ---- */
test('họp sale: việc phải gắn đúng khách; chỉ việc được tick mới thành hẹn; xác nhận rồi thì không họp lại', async () => {
  const a = minh();
  const b = crm.themKhach({ ten: 'Hà', cuoc: 'b' });
  tin('a', 'báo giá đi em', 'khach', 60 * PHUT); tin('b', 'chị hỏi chút', 'khach', 30 * PHUT);
  const nay = new Date(); const ng = `${nay.getFullYear()}-${String(nay.getMonth() + 1).padStart(2, '0')}-${String(nay.getDate()).padStart(2, '0')}`;
  traAI = (p) => { const ma = (ten) => /(K\d+) = /.exec(p.split('\n').find((d) => d.includes(` = ${ten}.`)))[1]; return JSON.stringify({ tomTat: 'Ổn (K1)', lamDuoc: ['Có khách (K2) hỏi'], dangVuong: [], canQuyet: [], viec: [{ k: ma('Nguyễn Văn Minh'), chu: 'Gửi báo giá', han: '2020-01-01' }, { k: ma('Hà'), chu: 'Gọi lại', han: ng }, { k: 'K99', chu: 'Việc của khách không có', han: ng }] }); };
  const h = await hs.hopNgay(ng);
  assert.equal(h.noiDung.viec.length, 2);
  assert.equal(h.noiDung.tomTat, 'Ổn');
  assert.ok(h.noiDung.viec[0].han > ng, 'hạn đã qua thì đổi sang ngày mai');
  assert.equal(crm.layKhach(a.so).viecTiep, '', 'chưa xác nhận thì chưa giao gì');
  assert.throws(() => hs.giaoViec(h.so, [{ khach: 999, chu: 'x', han: ng }]), /không có trong biên bản/);
  assert.equal(hs.giaoViec(h.so, [{ khach: a.so, chu: 'Gửi báo giá trước 9 giờ', han: h.noiDung.viec[0].han }]), 1);
  assert.equal(crm.layKhach(a.so).viecTiep, 'Gửi báo giá trước 9 giờ');
  assert.equal(crm.layKhach(b.so).viecTiep, '');
  assert.throws(() => hs.giaoViec(h.so, []), /đã xác nhận/);
  await assert.rejects(hs.hopNgay(ng), /đã xác nhận/);
  await assert.rejects(hs.hopNgay('2999-01-01'), /hôm nay/);
});

test('tự họp sau nửa đêm: chỉ khi bật, chỉ khi hôm qua có khách nhắn và chưa họp', async () => {
  minh();
  const dem = new Date().setHours(0, 10, 0, 0);
  tin('a', 'hỏi tối qua', 'khach', Date.now() - dem + 3 * 3600000);
  traAI = () => JSON.stringify({ tomTat: 'x', lamDuoc: [], dangVuong: [], canQuyet: [], viec: [] });
  assert.equal(await hs.tuHop(dem), false);
  luuCauHinh({ crm: { tuHop: true } });
  assert.equal(await hs.tuHop(new Date().setHours(9, 0, 0, 0)), false, 'ban ngày thì thôi');
  assert.equal(await hs.tuHop(dem), true);
  assert.equal(await hs.tuHop(dem), false);
  assert.equal(hs.dsHop()[0].xacNhan, null);
});

/* ---- báo cáo ---- */
test('tốc độ trả lời: tính từ tin đầu khách chờ, bỏ tin gửi chung', () => {
  minh();
  tin('a', 'alo', 'khach', 100 * PHUT);
  tin('a', 'có ai không', 'khach', 90 * PHUT);
  tin('a', 'Chúc mừng năm mới', 'bot', 80 * PHUT, 'hang-loat');
  tin('a', 'Dạ em đây', 'minh', 45 * PHUT);
  const [x, ...con] = bc.lanTraLoi('a', 0);
  assert.equal(Math.round(x.ms / PHUT), 55);
  assert.equal(con.length, 0);
  const b = bc.baoCao(30);
  assert.equal(b.traLoi.trong5, 0);
  assert.equal(b.traLoi.trong60, 100);
  assert.equal(b.traLoi.soSanh, null, 'ít khách quá thì không so');
});

test('lý do mất khách: AI phải dẫn đúng lời khách; người bán ghi thì AI không sửa', async () => {
  const a = minh();
  const b = crm.themKhach({ ten: 'Hà', cuoc: 'b' });
  const c = crm.themKhach({ ten: 'Lan', cuoc: 'c' });
  tin('a', 'Bên kia rẻ hơn 400 nghìn nên anh lấy bên đó'); tin('b', 'để chị nghĩ'); tin('c', 'thôi nhé');
  for (const k of [a, b, c]) crm.suaKhach(k.so, { giaiDoan: 'khong-mua' });
  bc.ghiLyDo(c.so, 'hoan', 'sang năm mới làm');
  traAI = (p) => { assert.doesNotMatch(p, /#3/); return JSON.stringify({ khach: [{ k: 2, ma: 'gia', trich: 'rẻ hơn 400 nghìn' }, { k: 1, ma: 'gia', trich: 'câu khách không nói' }] }); };
  // Danh sách đưa cho AI xếp khách mới trước: 1 là Hà, 2 là Minh.
  assert.equal(await bc.docLyDoMat(), 1);
  assert.equal(crm.layKhach(a.so).lyDoMat, 'gia');
  assert.equal(crm.layKhach(b.so).lyDoMat, '');
  assert.equal(crm.layKhach(c.so).lyDoMat, 'hoan');
  const r = bc.baoCao(30);
  assert.deepEqual(r.lyDo.map((x) => [x.ma, x.n]).sort(), [['gia', 1], ['hoan', 1]]);
  assert.deepEqual(r.chuaRo.map((k) => k.ten), ['Hà']);
  assert.equal(r.dem.tyLe, 0);
});

test('gom câu hỏi: đếm theo mã tin có thật, và chỉ ra câu bộ não chưa có', async () => {
  minh(); crm.themKhach({ ten: 'Hà', cuoc: 'b' });
  const [x, y, z] = [tin('a', 'bảo hành động cơ mấy năm'), tin('b', 'bảo hành thế nào em'), tin('b', 'có xuất hóa đơn đỏ không')];
  traAI = () => JSON.stringify({ nhom: [{ ten: 'Hóa đơn đỏ', ma: [`T${z}`, 'T999999'], goiY: '' }, { ten: 'Bảo hành động cơ mấy năm', ma: [`T${x}`, `T${y}`], goiY: 'gửi phiếu' }, { ten: 'Bịa', ma: ['T888888'] }] });
  assert.equal(await bc.docCauHoi(30), 2);
  const { nhom } = bc.baoCao(30).hoi;
  assert.deepEqual(nhom.map((n) => [n.ten, n.khach, n.tin]), [['Bảo hành động cơ mấy năm', 2, 2], ['Hóa đơn đỏ', 1, 1]]);
  assert.equal(nhom[0].coGhiChu, 'Bao-hanh');
  assert.equal(nhom[1].coGhiChu, '');
});

test('API: số tài khoản sai thì không lưu; trang lạ không gửi QR được', async () => {
  const goi = (d, b, h = { 'x-bot': '1' }) => fetch(`${G}/api/${d}`, { method: 'POST', headers: h, body: JSON.stringify(b) });
  assert.equal((await goi('ban-hang/cai-dat', { congTy: { nganHang: '970436', soTk: 'abc!', chuTk: 'X' } })).status, 400);
  assert.equal((await goi('ban-hang/cai-dat', { congTy: { nganHang: '999999', soTk: '0000000000', chuTk: 'X' } })).status, 400, 'ngân hàng mẫu chỉ có ở chế độ mẫu');
  const d = chot(minh());
  assert.equal((await goi('don-hang/qr', { so: d, gui: true }, {})).status, 403);
  const kq = await (await goi('don-hang/qr', { so: d })).json();
  assert.equal(kq.soTien, 900000);
  assert.ok(kq.bang.every((h) => h.length === kq.bang.length));
  assert.equal(gui.length, 0);
});

test('bot thật còn trống thì mở được cửa hàng mẫu, bấm nhiều lần vẫn một bản', async () => {
  const http = await import('node:http');
  let lan = 0;
  const gia = http.createServer((_, res) => { lan += 1; res.end(JSON.stringify({ mau: true })); });
  await new Promise((r) => gia.listen(0, '127.0.0.1', r));
  const { port } = gia.address();
  const { moMau } = await import('../src/mo-mau.js');
  const kq = await Promise.all([moMau(port), moMau(port), moMau(port)]);
  gia.closeAllConnections();
  gia.close();
  assert.deepEqual(kq.map((k) => k.cong), [port, port, port]);
  assert.equal(lan, 1);
});
