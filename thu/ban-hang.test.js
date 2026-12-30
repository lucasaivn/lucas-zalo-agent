// Kiểm tra phần Bán hàng: không cần Zalo, không gọi AI thật.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, beforeEach, test } from 'node:test';

const TAM = fs.mkdtempSync(path.join(os.tmpdir(), 'bot-sale-'));
process.env.BOT_DU_LIEU = path.join(TAM, 'data');
process.env.BOT_GOM_TIN = '20';
process.env.BOT_CHO_PHAN_TICH = '0';
const KHO = path.join(TAM, 'kho');
fs.mkdirSync(KHO, { recursive: true });
fs.writeFileSync(path.join(KHO, 'Bao-hanh.md'), '# Bảo hành\nĐộng cơ 10 năm.');

const { cauHinh, luuCauHinh, MAC_DINH } = await import('../src/cau-hinh.js');
const { chay, coCuoc, db, dsach, ghiTin, lay } = await import('../src/so-tin.js');
const { datAiGiaLap, loiCodex } = await import('../src/ai.js');
const { datGuiGiaLap, laTinBot } = await import('../src/gui.js');
const { nhanTin } = await import('../src/tro-ly.js');
const { coAnh } = await import('../src/zalo.js');
const crm = await import('../src/crm.js');
const bh = await import('../src/ban-hang.js');
const pt = await import('../src/phan-tich.js');
const cd = await import('../src/chien-dich.js');
const dt = await import('../src/doi-tac.js');
const { moMayChu } = await import('../src/may-chu.js');
const { amLich } = await import('../src/am-lich.js');
const { thanSo } = await import('../src/than-so.js');

const may = await moMayChu(0);
const G = `http://127.0.0.1:${may.address().port}`;
after(() => { may.closeAllConnections(); may.close(); db.close(); fs.rmSync(TAM, { recursive: true, force: true }); });

let gui = [];
let hoi = [];
let traAI = () => '{}';
let so = 0;
datAiGiaLap(async (p) => { hoi.push(p); return traAI(p); });
const guiThuong = async (c, chu) => { gui.push([c.id, chu]); so += 1; return `g-${so}`; };
const cho = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const tin = (cuoc, chu, vai = 'khach', truoc = 0, loai = 'chu') => { so += 1; return ghiTin({ cuoc, maTin: `t-${so}`, nguoi: vai === 'khach' ? cuoc : 'toi', ten: 'x', vai, loai, chu, luc: Date.now() - truoc }); };
const nhan = (cuoc, chu) => { so += 1; return nhanTin({ cuoc, maTin: `n-${so}`, nguoi: cuoc, ten: 'Khách', cuaMinh: false, loai: 'chu', chu, cauHoi: chu, nhacBot: false, luc: Date.now() }); };
const GIUA_NGAY = new Date(2026, 9, 20, 10, 0).getTime(); // 20/10, 10 giờ sáng
const PT = (them = {}) => JSON.stringify({ tomTat: 'Cần 2 quạt cho phòng khách.', giaiDoan: 'tim-hieu', lyDoGiaiDoan: 'đã rõ nhu cầu', tieuChi: { nhuCau: { diem: 18, lyDo: 'nói rõ' }, nganSach: { diem: 999, lyDo: 'x' }, quyetDinh: { diem: 15, lyDo: 'x' }, thoiGian: { diem: 12, lyDo: 'x' } }, nhuCau: ['2 quạt'], banKhoan: [], sanPham: ['Q1', 'BIA-RA'], disc: { nhom: 'D', chac: 'cao', dauHieu: ['chốt nhanh', 'câu khách không hề nói'] }, cachNoi: 'Nói ngắn.', canTraLoi: true, dangNhac: false, buocTiep: 'Gửi báo giá.', tinGoiY: ['Dạ em gửi anh báo giá ạ.'], ...them });

beforeEach(() => {
  for (const b of ['tin', 'cuoc', 'lienHe', 'luot', 'canHoi', 'khach', 'khachGhi', 'sanPham', 'baoGia', 'doiTac', 'giaDoiTac', 'chienDich', 'chienDichTin', 'moc', 'hoSo']) db.exec(`DELETE FROM ${b}`);
  db.exec("UPDATE ngayLe SET bat=0, tuGui=0, lanCuoi=''");
  gui = []; hoi = []; traAI = () => '{}';
  datGuiGiaLap(guiThuong);
  luuCauHinh({ ...structuredClone(MAC_DINH), bot: { ...MAC_DINH.bot, bat: false, hieuNhom: 'tat' }, boNao: { duongDan: KHO, thuMuc: ['*'], ghiHoiThoai: false } });
  coCuoc({ id: 'a', loai: 'rieng', ten: 'Minh' }); coCuoc({ id: 'b', loai: 'rieng', ten: 'Hà' }); coCuoc({ id: 'c', loai: 'rieng', ten: 'Kho Sỉ' });
  bh.luuSanPham({ ma: 'q1', ten: 'Quạt một', gia: '1.500.000', ton: 3 });
  bh.luuSanPham({ ma: 'Q2', ten: 'Quạt hai', gia: 900000, ton: 0 });
});
const minh = (them = {}) => crm.themKhach({ ten: 'Nguyễn Văn Minh', gioiTinh: 'nam', cuoc: 'a', ...them });
const ha = (them = {}) => crm.themKhach({ ten: 'Trần Thu Hà', gioiTinh: 'nữ', cuoc: 'b', ...them });

test('khách: gọi đúng tên, đúng xưng hô; số điện thoại và ngày sinh được chuẩn hóa', () => {
  const k = minh({ sdt: '+84 912.345.678', ngaySinh: '20/10/1990' });
  assert.equal(k.sdt, '0912345678');
  assert.equal(k.ngaySinh, '1990-10-20');
  assert.equal(crm.hienKhach(k).goi, 'anh Minh');
  assert.equal(crm.hienKhach(crm.themKhach({ ten: 'Chị Lan (Khách sạn)' })).goi, 'anh/chị Lan');
  assert.equal(crm.tenGoiCua({ ten: 'Phạm Ngọc Anh' }), 'Ngọc Anh');
  assert.throws(() => crm.themKhach({ ten: 'X', ngaySinh: '31/02/1990' }), /Ngày sinh/);
  assert.throws(() => crm.themKhach({ ten: 'Y', sdt: '0912345678' }), /đã có/);
});

test('mỗi cuộc Zalo chỉ gắn một khách hoặc một đối tác', () => {
  minh();
  assert.throws(() => crm.themKhach({ ten: 'Khác', cuoc: 'a' }), /đang gắn với khách/);
  assert.throws(() => dt.luuDoiTac({ ten: 'Kho', cuoc: 'a' }), /đang gắn với khách/);
  dt.luuDoiTac({ ten: 'Kho', cuoc: 'c' });
  assert.throws(() => crm.themKhach({ ten: 'Z', cuoc: 'c' }), /đối tác/);
});

test('ai chưa trả lời: tính theo tin cuối; tin gửi chung không tính là đã trả lời', () => {
  const k = minh();
  tin('a', 'Quạt này bao nhiêu?', 'khach', 60000);
  assert.equal(crm.hienKhach(crm.layKhach(k.so)).cho, true);
  tin('a', 'Chúc anh 20/10 vui vẻ', 'bot', 30000, 'hang-loat');
  assert.equal(crm.hienKhach(crm.layKhach(k.so)).cho, true);
  tin('a', 'Dạ 1.500.000đ ạ', 'minh', 1000);
  assert.equal(crm.hienKhach(crm.layKhach(k.so)).cho, false);
});

test('khách nhắc lại thì lên đầu danh sách; khách chỉ cảm ơn thì không cần trả lời', () => {
  const k = minh();
  const h = ha();
  tin('b', 'Cho hỏi giá', 'khach', 5 * 3600000);
  tin('a', 'Gửi báo giá nhé', 'khach', 3 * 3600000);
  tin('a', 'Sao chưa thấy gửi em', 'khach', 60000);
  assert.equal(crm.hienKhach(crm.layKhach(k.so)).dangNhac, true);
  assert.deepEqual(crm.viecHomNay().map((x) => x.so), [k.so, h.so]);
  chay('UPDATE khach SET phanTich=?, denTin=999999 WHERE so=?', JSON.stringify({ canTraLoi: false }), h.so);
  assert.equal(crm.hienKhach(crm.layKhach(h.so)).cho, false);
});

test('nhắc theo đúng số ngày của luồng công ty; gọi điện bên ngoài cũng tính là đã liên hệ', () => {
  const k = minh();
  tin('a', 'ok', 'khach', 5 * crm.NGAY + 1000);
  tin('a', 'Dạ', 'bot', 5 * crm.NGAY);
  chay("UPDATE khach SET giaiDoan='bao-gia' WHERE so=?", k.so);
  assert.equal(crm.hienKhach(crm.layKhach(k.so)).quaHan, true);
  crm.ghiNgoai(k.so, 'goi', 'Đã gọi, hẹn tuần sau');
  assert.equal(crm.hienKhach(crm.layKhach(k.so)).quaHan, false);
  chay("UPDATE khach SET giaiDoan='khong-mua' WHERE so=?", k.so);
  assert.equal(crm.hienKhach(crm.layKhach(k.so), Date.now() + 900 * crm.NGAY).han, null);
});

test('agent phân tích: máy cộng điểm, bỏ mã hàng bịa và câu khách không nói, đọc cả ghi chú ngoài', async () => {
  const k = minh();
  for (const t of ['chào shop', 'cần 2 quạt phòng khách', 'tôi chốt nhanh', 'gửi báo giá đi']) tin('a', t);
  crm.ghiNgoai(k.so, 'gap', 'Gặp ở showroom, vợ đã đồng ý');
  traAI = () => PT();
  const r = await pt.phanTich(k.so);
  assert.match(hoi[0], /vợ đã đồng ý/);
  assert.match(hoi[0], /tim-hieu = Đang tìm hiểu/);
  assert.equal(r.pt.tieuChi.nganSach.diem, 20);
  assert.equal(r.diem, Object.values(r.pt.tieuChi).reduce((s, t) => s + t.diem, 0));
  assert.equal(r.nhietThat, 'nong');
  assert.deepEqual(r.pt.sanPham, ['Q1']);
  assert.deepEqual(r.pt.disc.dauHieu, ['chốt nhanh']);
  assert.equal(r.giaiDoan, 'tim-hieu');
  assert.equal(pt.khachCanDoc(), null);
});

test('AI không tự chốt đơn hay bỏ khách, chỉ đề xuất; giai đoạn người bán đã đặt thì giữ nguyên', async () => {
  const k = minh();
  tin('a', 'ok lấy nhé');
  traAI = () => PT({ giaiDoan: 'chot' });
  let r = await pt.phanTich(k.so);
  assert.equal(r.giaiDoan, 'moi');
  assert.equal(r.deXuat, 'chot');
  crm.suaKhach(k.so, { giaiDoan: 'can-nhac' });
  traAI = () => PT({ giaiDoan: 'tim-hieu' });
  r = await pt.phanTich(k.so);
  assert.equal(r.giaiDoan, 'can-nhac');
  assert.equal(r.deXuat, 'tim-hieu');
});

test('AI trả sai khuôn: giữ nhận định cũ, ghi lỗi, chưa thử lại ngay', async () => {
  const k = minh();
  tin('a', 'chào');
  traAI = () => 'xin lỗi tôi không làm được';
  await assert.rejects(pt.phanTich(k.so), /khuôn/);
  assert.match(crm.layKhach(k.so).loi, /khuôn/);
  assert.equal(pt.khachCanDoc(), null);
});

test('bot trả lời khách: có giá kho, có tên gọi; không lộ điểm, DISC, số tồn, giá đối tác', async () => {
  const k = minh();
  tin('a', 'cần quạt');
  traAI = () => PT();
  await pt.phanTich(k.so);
  const d = dt.luuDoiTac({ ten: 'Kho Sỉ', cuoc: 'c' });
  dt.luuGia({ doiTac: d.so, sanPham: 'Quạt một', gia: '777.000' });
  luuCauHinh({ bot: { bat: true } });
  hoi = [];
  traAI = () => '{"tra_loi":"Dạ 1.500.000đ ạ","hanh_dong":[]}';
  await nhan('a', 'quạt một giá bao nhiêu');
  await cho();
  assert.equal(gui.at(-1)[1], 'Dạ 1.500.000đ ạ');
  assert.match(hoi[0], /Q1 \| Quạt một \| giá bán 1\.500\.000đ/);
  assert.match(hoi[0], /anh Minh/);
  assert.doesNotMatch(hoi[0], /777|Nói ngắn|điểm cơ hội|còn 3\b|"D"/);
  hoi = [];
  await nhan('c', 'bên em bán ra bao nhiêu?');
  await cho();
  assert.doesNotMatch(hoi[0], /1\.500\.000/);
  assert.match(hoi[0], /là đối tác/);
});

test('khách nhờ báo giá trong chat: bot soạn nháp theo giá kho, chưa gửi khi chưa duyệt', async () => {
  const k = minh();
  luuCauHinh({ bot: { bat: true } });
  traAI = () => '{"tra_loi":"Dạ em soạn báo giá ạ","hanh_dong":[{"viec":"bao_gia","dong":[{"ma":"Q1","so_luong":2,"gia":1}]}]}';
  await nhan('a', 'báo giá 2 cái');
  await cho();
  const [b] = bh.dsBaoGia(k.so);
  assert.equal(b.tong, 3000000);
  assert.equal(b.trang, 'nhap');
  assert.equal(gui.length, 1);
  traAI = () => '{"tra_loi":"Dạ em kiểm tra ạ","hanh_dong":[{"viec":"bao_gia","dong":[{"ma":"SAI-MA","so_luong":1}]}]}';
  await nhan('a', 'báo giá mẫu kia');
  await cho();
  assert.equal(gui.at(-1)[1], 'Dạ em kiểm tra ạ', 'lỗi nội bộ không lọt vào tin gửi khách');
});

test('AI soạn báo giá: chỉ lấy mã có trong kho, bỏ giá AI tự viết', async () => {
  const k = minh();
  traAI = () => '{"dong":[{"ma":"Q1","soLuong":2,"gia":5},{"ma":"KHONG-CO","soLuong":1}],"ghiChu":"","canHoi":["Lắp ở đâu?"]}';
  const b = await bh.soanBaoGia(k.so);
  assert.equal(b.tong, 3000000);
  assert.deepEqual(b.canHoi, ['Lắp ở đâu?']);
});

test('báo giá: giảm và phí do người bán nhập; chốt thì trừ kho đúng một lần, thiếu hàng thì không chốt', () => {
  const k = minh();
  const b = bh.luuBaoGia({ khach: k.so, dong: [{ ma: 'Q1', soLuong: 2 }], giam: '100.000', phi: 50000 });
  assert.equal(b.tong, 2950000);
  assert.equal(bh.docSo(b.tong), 'Hai triệu chín trăm năm mươi nghìn đồng');
  bh.doiTrangBaoGia(b.so, 'chot');
  bh.doiTrangBaoGia(b.so, 'chot');
  assert.equal(lay("SELECT ton FROM sanPham WHERE ma='Q1'").ton, 1);
  assert.equal(crm.layKhach(k.so).giaiDoan, 'chot');
  const b2 = bh.luuBaoGia({ khach: k.so, dong: [{ ma: 'Q1', soLuong: 2 }] });
  assert.throws(() => bh.doiTrangBaoGia(b2.so, 'chot'), /Kho không đủ/);
  assert.throws(() => bh.luuBaoGia({ khach: k.so, dong: [{ ma: 'Q1', soLuong: 1 }], giam: 9e9 }), /lớn hơn tiền hàng/);
});

test('gửi báo giá: tin có đủ tiền, khách sang giai đoạn Đã báo giá', async () => {
  const k = minh();
  const b = bh.luuBaoGia({ khach: k.so, dong: [{ ma: 'Q1', soLuong: 1 }] });
  await bh.guiBaoGia(b.so, { kemTep: false });
  assert.match(gui[0][1], /anh Minh[\s\S]*Tổng cộng: 1\.500\.000đ/);
  assert.equal(crm.layKhach(k.so).giaiDoan, 'bao-gia');
});

test('gửi theo nhóm: nam nữ khác lời, đúng tên; bỏ người chưa từng nhắn và người không muốn nhận', async () => {
  minh(); ha();
  crm.themKhach({ ten: 'Chưa Nối', gioiTinh: 'nu' });
  coCuoc({ id: 'd', loai: 'rieng', ten: 'Im Lặng' });
  crm.themKhach({ ten: 'Im Lặng', gioiTinh: 'nu', cuoc: 'd' });
  tin('a', 'hi'); tin('b', 'hi');
  const mau = { chung: 'Chúc {xung_ho} {ten}', nu: 'Chúc {xung_ho} {ten} 20/10', nam: 'Nhờ {xung_ho} {ten} chuyển lời chúc' };
  const c = cd.taoChienDich({ ten: 'x', mau, loc: {} });
  assert.deepEqual(c.tin.map((t) => t.chu).sort(), ['Chúc chị Hà 20/10', 'Nhờ anh Minh chuyển lời chúc']);
  assert.equal(cd.xemLoc({}).khong.length, 2);
  assert.deepEqual(cd.xemLoc({ gioi: ['nu'] }).duoc.map((k) => k.goi), ['chị Hà']);
  assert.throws(() => cd.kiemMau({ chung: 'Chào {tenn}' }), /\{tenn\}/);
});

test('khách nhắn thôi đừng gửi tin nữa thì bị loại khỏi lần gửi đang chờ', async () => {
  minh();
  tin('a', 'hi');
  const c = cd.taoChienDich({ ten: 'x', mau: { chung: 'Chào {ten}' }, loc: {} });
  await nhan('a', 'Đừng gửi tin nữa nhé');
  cd.lenhChienDich(c.so, 'gui');
  await cd.nhipGui(GIUA_NGAY + 100 * crm.NGAY);
  assert.equal(gui.length, 0);
  assert.equal(cd.layChienDich(c.so).tin[0].trang, 'bo');
});

test('gửi chậm, đúng giờ, có trần mỗi ngày; mỗi khách một lần; ba tin lỗi liền thì dừng', async () => {
  const ds = [];
  for (let i = 0; i < 5; i += 1) { coCuoc({ id: `k${i}`, loai: 'rieng', ten: `K${i}` }); crm.themKhach({ ten: `K${i}`, cuoc: `k${i}` }); tin(`k${i}`, 'hi'); }
  luuCauHinh({ gui: { moiNgay: 2 } });
  const c = cd.taoChienDich({ ten: 'x', mau: { chung: 'Chào {ho_ten}' }, loc: {} });
  cd.lenhChienDich(c.so, 'gui');
  const t = new Date().setHours(10, 0, 0, 0) + 30 * crm.NGAY;
  assert.match(cd.vuongGi(new Date(t).setHours(23)), /Ngoài giờ/);
  assert.equal(await cd.nhipGui(t), true);
  assert.equal(await cd.nhipGui(t + 5000), false, 'chưa đủ giãn cách');
  assert.equal(await cd.nhipGui(t + 200000), true);
  assert.equal(new Set(gui.map((g) => g[0])).size, 2);
  assert.match(cd.vuongGi(Date.now() - (Date.now() - new Date().setHours(10, 0, 0, 0))), /Đã đủ 2 tin/);
  luuCauHinh({ gui: { moiNgay: 50 } });
  datGuiGiaLap(async () => { throw new Error('mất mạng'); });
  for (let i = 2; i < 5; i += 1) ds.push(await cd.nhipGui(t + i * 200000));
  const sau = cd.layChienDich(c.so);
  assert.equal(sau.trang, 'dung');
  assert.equal(sau.tin.filter((x) => x.trang === 'loi').length, 3);
});

test('bot tắt giữa lúc gửi thì tin đó không bị gửi lại', () => {
  minh(); tin('a', 'hi');
  const c = cd.taoChienDich({ ten: 'x', mau: { chung: 'Chào' }, loc: {} });
  chay("UPDATE chienDichTin SET trang='dang-gui' WHERE chienDich=?", c.so);
  cd.donDangDo();
  assert.equal(cd.layChienDich(c.so).tin[0].trang, 'loi');
});

test('ngày lễ: tắt thì im; bật thì soạn đúng một lần; chọn tự gửi mới gửi', async () => {
  minh(); ha(); tin('a', 'hi'); tin('b', 'hi');
  assert.deepEqual(cd.soatNgayLe(GIUA_NGAY), []);
  cd.luuNgayLe({ ma: '20-10', bat: true });
  assert.deepEqual(cd.soatNgayLe(new Date(2026, 9, 20, 7, 0).getTime()), [], 'chưa tới giờ');
  const [n] = cd.soatNgayLe(GIUA_NGAY);
  const c = cd.layChienDich(n);
  assert.equal(c.trang, 'nhap');
  assert.deepEqual(c.tin.map((t) => t.ten), ['Trần Thu Hà']);
  assert.match(c.tin[0].chu, /chị Hà/);
  assert.deepEqual(cd.soatNgayLe(GIUA_NGAY + 60000), [], 'không soạn lần hai');
  chay("UPDATE ngayLe SET lanCuoi='' WHERE ma='20-10'");
  cd.luuNgayLe({ ma: '20-10', tuGui: true, gioi: 'tat-ca' });
  const c2 = cd.layChienDich(cd.soatNgayLe(GIUA_NGAY)[0]);
  assert.equal(c2.trang, 'dang-gui');
  assert.match(c2.tin.find((t) => t.ten === 'Nguyễn Văn Minh').chu, /anh Minh cho em gửi lời chúc/);
  await cd.nhipGui(GIUA_NGAY + 200 * crm.NGAY);
  assert.equal(gui.length, 0, 'qua ngày thì không chúc muộn');
  assert.equal(cd.layChienDich(c2.so).trang, 'dung');
});

test('sinh nhật chỉ chúc người sinh đúng hôm đó', () => {
  minh({ ngaySinh: '1990-10-20' }); ha({ ngaySinh: '1991-10-21' }); tin('a', 'hi'); tin('b', 'hi');
  cd.luuNgayLe({ ma: 'sinh-nhat', bat: true });
  const c = cd.layChienDich(cd.soatNgayLe(GIUA_NGAY)[0]);
  assert.deepEqual(c.tin.map((t) => t.ten), ['Nguyễn Văn Minh']);
});

test('đối tác: chỉ nhận giá có thật trong tin; so giá chỉ dùng giá đã xác nhận', async () => {
  const d = dt.luuDoiTac({ ten: 'Kho Sỉ', cuoc: 'c' });
  tin('c', 'Quạt 1m52 anh để 1tr250 một cái, lấy 20 cái thì 1.150.000đ');
  traAI = () => JSON.stringify({ tomTat: 'Đã báo giá', dieuKhoan: [], conThieu: [], tinGoiY: 'Dạ em cảm ơn', gia: [
    { sanPham: 'Quạt 1m52', gia: 1250000, donVi: 'cái', trich: 'Quạt 1m52 anh để 1tr250 một cái' },
    { sanPham: 'Quạt 1m52', gia: 990000, donVi: 'cái', trich: 'Quạt 1m52 anh để 1tr250 một cái' },
    { sanPham: 'Quạt bịa', gia: 500000, donVi: 'cái', trich: 'câu này không có' }] });
  assert.equal((await dt.docDoiTac(d.so)).them, 1);
  assert.equal(dt.soSanhGia().length, 0);
  dt.luuGia({ xacNhan: dt.xemDoiTac(d.so).gia[0].so });
  assert.equal(dt.soSanhGia()[0].gia[0].gia, 1250000);
  assert.deepEqual([...dt.docTien('850k, 1,2 triệu, 2.450.000đ')].sort((a, b) => a - b), [850000, 1200000, 2450000]);
});

test('nhập khách từ Excel: nhận cột tiếng Việt, báo dòng sai, không làm hỏng dòng đúng', () => {
  const r = crm.nhapKhach('Họ tên\tSĐT\tGiới tính\tNgày sinh\tGhi chú\nLê Lan\t912000111\tNữ\t1/2/1990\t"cần ""2"" quạt"\nSai Số\t12\t\t\t');
  assert.equal(r.them, 1);
  assert.match(r.loi[0], /Dòng 3/);
  const k = lay("SELECT * FROM khach WHERE ten='Lê Lan'");
  assert.equal(k.sdt, '0912000111');
  assert.match(crm.dsGhiNgoai(k.so), /cần "2" quạt/);
});

test('người lạ nhắn: chỉ tự vào sổ khi bật; tự ghi số điện thoại khách để lại', async () => {
  await nhan('a', 'chào shop');
  assert.equal(crm.khachCuaCuoc('a'), undefined);
  luuCauHinh({ crm: { tuThem: true } });
  await nhan('a', 'số mình 0912 345 678 nhé');
  assert.equal(crm.khachCuaCuoc('a').sdt, '0912345678');
});

test('trang quản trị: chặn trang lạ, tệp lạ; bản in không chạy mã khách gửi', async () => {
  const goi = (d, b, h = {}) => fetch(`${G}${d}`, { method: 'POST', headers: { 'x-bot': '1', ...h }, body: b });
  assert.equal((await fetch(`${G}/api/khach`, { method: 'POST', body: '{"ten":"x"}' })).status, 403);
  assert.equal((await goi('/api/tep', 'x', { 'x-ten': 'virus.exe' })).status, 400);
  assert.equal((await goi('/api/tep', 'x', { 'x-ten': encodeURIComponent('ảnh.png') })).status, 200);
  assert.equal((await goi('/api/chien-dich', JSON.stringify({ ten: 'x', mau: { chung: 'x' }, loc: {}, tep: [{ ma: '../cau-hinh.json' }] }))).status, 400);
  assert.equal((await goi('/api/mau/khach-nhan', '{}')).status, 404, 'đóng vai khách chỉ có ở chế độ mẫu');
  const k = crm.themKhach({ ten: '<script>alert(1)</script>' });
  const b = bh.luuBaoGia({ khach: k.so, dong: [{ ma: 'Q1', soLuong: 1 }] });
  const html = await (await fetch(`${G}/bao-gia/${b.so}`)).text();
  assert.doesNotMatch(html, /<script/);
});

test('ảnh mình vừa gửi dội về không bị tưởng là chủ tự nhắn', async () => {
  const { guiTepVaGhi } = await import('../src/gui.js');
  const f = path.join(TAM, 'a.png');
  fs.writeFileSync(f, 'x');
  await guiTepVaGhi(lay("SELECT * FROM cuoc WHERE id='a'"), f);
  assert.equal(laTinBot({ cuoc: 'a', loai: 'anh', maTin: 'la', chu: '[Ảnh]' }), true);
  assert.equal(laTinBot({ cuoc: 'a', loai: 'chu', maTin: 'la', chu: 'chào' }), false);
  const png = Buffer.alloc(26); png.writeUInt32BE(0x89504e47, 0); png.writeUInt32BE(640, 16); png.writeUInt32BE(480, 20);
  assert.deepEqual(coAnh(png), { width: 640, height: 480 });
});

test('âm lịch, thần số và câu báo lỗi hết lượt', () => {
  assert.deepEqual(amLich(new Date(2027, 1, 6)), { ngay: 1, thang: 1, nhuan: false });
  assert.deepEqual(amLich(new Date(2030, 1, 2)), { ngay: 1, thang: 1, nhuan: false });
  assert.equal(amLich(new Date(2025, 6, 25)).nhuan, true);
  assert.equal(thanSo('1984-08-08').chuDao.so, 11);
  assert.equal(thanSo('').chuDao, null);
  assert.match(loiCodex('warning: x\nERROR: Your workspace is out of credits. Add credits to continue.'), /hết lượt/);
});

test('xóa khách: còn báo giá đã gửi thì không cho xóa; tin Zalo vẫn còn', () => {
  const k = minh(); tin('a', 'hi');
  const b = bh.luuBaoGia({ khach: k.so, dong: [{ ma: 'Q1', soLuong: 1 }] });
  chay("UPDATE baoGia SET trang='da-gui' WHERE so=?", b.so);
  assert.throws(() => crm.xoaKhach(k.so), /báo giá/);
  chay("UPDATE baoGia SET trang='huy' WHERE so=?", b.so);
  crm.xoaKhach(k.so);
  assert.equal(dsach("SELECT * FROM tin WHERE cuoc='a'").length, 1);
  assert.ok(cauHinh().crm.luong.length >= 5);
});
