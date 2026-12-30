// Sinh nhiều khách, tin nhắn, đơn hàng giả lập cho chế độ mẫu. Cùng một hạt giống thì lần nào mở cũng ra giống nhau.
// Mọi tên, số điện thoại, tin nhắn đều do máy ghép, không phải người thật.
import { luuBaoGia } from '../src/ban-hang.js';
import { ngayMay } from '../src/bo-nao.js';
import { taoDon } from '../src/don-hang.js';
import { luuDoiTac, luuGia } from '../src/doi-tac.js';
import { chay, coCuoc, db, ghiTin, lay } from '../src/so-tin.js';
import { themKhach } from '../src/crm.js';

const PHUT = 60000;
const GIO = 60 * PHUT;
const NGAY = 24 * GIO;
let hat = 20261230;
const r = () => { hat = (hat + 0x6d2b79f5) | 0; let t = Math.imul(hat ^ (hat >>> 15), 1 | hat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tu = (a, b) => a + Math.floor(r() * (b - a + 1));
const chon = (ds) => ds[Math.floor(r() * ds.length)];
const co = (p) => r() < p;

const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý', 'Đinh', 'Mai', 'Tạ', 'Lương', 'Phan', 'Trịnh', 'Cao'];
const TEN_NU = ['Thu Trang', 'Ngọc Bích', 'Hồng Nhung', 'Khánh Vy', 'Bảo Ngọc', 'Thanh Tâm', 'Diệu Linh', 'Mỹ Hạnh', 'Phương Thảo', 'Kim Chi', 'Quỳnh Nga', 'Tuyết Mai', 'Lan Hương', 'Hải Yến', 'Minh Châu', 'Thùy Dung', 'Cẩm Tú', 'Như Quỳnh', 'Ánh Nguyệt', 'Bích Phượng'];
const TEN_NAM = ['Quốc Bảo', 'Minh Đức', 'Văn Hùng', 'Tuấn Kiệt', 'Đình Phong', 'Hữu Nghĩa', 'Thành Công', 'Gia Huy', 'Xuân Trường', 'Đức Mạnh', 'Hoàng Sơn', 'Trung Hiếu', 'Ngọc Quang', 'Việt Dũng', 'Công Danh', 'Hải Đăng', 'Nhật Nam', 'Tiến Đạt', 'Bá Thịnh', 'Anh Khoa'];
const NOI = ['Ba Đình', 'Cầu Giấy', 'Long Biên', 'Hà Đông', 'Đống Đa', 'Thanh Xuân', 'Gia Lâm', 'Bắc Ninh', 'Hải Phòng', 'Nam Định', 'Thái Nguyên', 'Vĩnh Phúc'];
const NGUON = ['Facebook', 'Facebook', 'Facebook', 'TikTok', 'TikTok', 'Google', 'Giới thiệu', 'Ghé showroom'];
const MAU = {
  AM30: { ten: 'AM30', gia: 2290000, phong: [15, 28], noi: ['phòng ngủ', 'phòng khách nhỏ', 'phòng ăn', 'phòng làm việc'] },
  AM801: { ten: 'AM801 vân gỗ', gia: 3390000, phong: [28, 42], noi: ['phòng khách', 'phòng khách nhiều đồ gỗ', 'nhà hàng'] },
  AM802: { ten: 'AM802 mạ vàng', gia: 3990000, phong: [30, 48], noi: ['phòng khách tân cổ điển', 'phòng khách', 'sảnh văn phòng'] },
  MV10: { ten: 'mẫu mạ vàng 10 cánh', gia: 5890000, phong: [50, 90], noi: ['sảnh biệt thự', 'sảnh khách sạn', 'phòng khách thông tầng'] },
};
const tien = (n) => `${n.toLocaleString('vi-VN')}đ`;
const HOI = [
  (x) => `Shop ơi cho hỏi quạt cho ${x.noi} ${x.m}m2 lấy loại nào hợp?`, (x) => `Mẫu ${x.m1.ten} giá bao nhiêu vậy ạ`, (x) => `Tư vấn giúp ${x.toi} quạt trần cho ${x.noi} với`,
  (x) => `${x.Toi} thấy ${x.m1.ten} trên mạng, bên mình còn hàng không`, (x) => `Cần lắp ${x.sl} quạt cho ${x.noi}, khoảng ${x.m}m2, báo giá giúp ${x.toi}`, (x) => `Quạt có đèn không shop, ${x.noi} nhà ${x.toi} rộng ${x.m}m2`,
];
const DAP = [(x) => `Dạ em chào ${x.xh} ${x.goi}. ${x.Noi} ${x.m} m² thì mẫu ${x.m1.ten} là hợp ạ, giá ${tien(x.m1.gia)}. ${x.Xh} cần lắp mấy cái ạ?`, (x) => `Dạ mẫu ${x.m1.ten} đang bán ${tien(x.m1.gia)}, động cơ bảo hành 10 năm ạ. ${x.Xh} lắp phòng rộng bao nhiêu ạ?`];
const TIEP = [
  [(x) => `Có êm không em, phòng có trẻ nhỏ`, (x) => `Dạ quạt có nhiều cấp gió, ban đêm ${x.xh} để mức nhỏ và hẹn giờ được ạ.`],
  [(x) => `Bảo hành thế nào`, () => 'Dạ động cơ bảo hành 10 năm, phụ kiện 12 tháng ạ.'],
  [(x) => `Ship về ${x.dc} có mất phí không`, () => 'Dạ bên em miễn phí vận chuyển toàn quốc, mình được kiểm hàng trước khi trả tiền ạ.'],
  [(x) => `Đèn có đổi được màu vàng không`, () => 'Dạ đèn có 3 màu trắng, vàng, trung tính ạ.'],
  [(x) => `Có ảnh thật lắp ở nhà khách không em`, (x) => `Dạ có ạ, em gửi ${x.xh} xem ngay ạ.`],
  [(x) => `Trần nhà ${x.toi} cao 2m8 lắp được không`, (x) => `Dạ để em nhờ kỹ thuật kiểm tra rồi báo ${x.xh} ngay ạ.`],
];
const CHOT = [(x) => `Ok chốt ${x.sl} cái ${x.m1.ten} nhé`, (x) => `Lấy cho ${x.toi} ${x.sl} cái, giao về ${x.dc}`, (x) => `Được rồi, ${x.toi} lấy ${x.sl} cái ${x.m1.ten}`];
const MAT = [
  ['gia', (x) => `Giá hơi cao so với dự tính của ${x.toi}, thôi để dịp khác`], ['gia', () => 'Bên kia báo rẻ hơn 300 nghìn nên mình lấy bên đó rồi'], ['cham', () => 'Nhắn từ sáng tới tối chưa ai trả lời, mình mua chỗ khác rồi'], ['mua-noi-khac', () => 'Mình mua ở cửa hàng gần nhà rồi nhé, cảm ơn shop'],
  ['hoan', () => 'Nhà mình hoãn sửa tới giữa năm sau, khi nào làm mình nhắn lại'], ['khong-hop', () => 'Mình cần loại điều khiển bằng điện thoại, mẫu này không hợp rồi'], ['cham', () => 'Hỏi từ hôm qua giờ mới trả lời, mình đặt chỗ khác rồi'], ['gia', () => 'Ngân sách nhà mình chỉ khoảng 2 triệu thôi, cảm ơn em'],
];
const CHO = [(x) => `Báo giá ${x.sl} cái ${x.m1.ten} giúp ${x.toi} với`, (x) => `Cuối tuần này lắp được không em?`, (x) => `Lấy ${x.sl} cái thì có giảm không shop`, (x) => `Gửi ${x.toi} xem ảnh thật ${x.m1.ten} nhé`];

/** Thời điểm trong giờ khách hay nhắn; nhiều nhất buổi tối và giờ trưa. */
function luc(bay, truocNgay) {
  const h = chon([8, 9, 9, 10, 10, 11, 12, 12, 13, 14, 15, 16, 17, 19, 20, 20, 21, 21, 22]);
  const t = new Date(bay).setHours(0, 0, 0, 0) - truocNgay * NGAY + h * GIO + tu(0, 59) * PHUT;
  return Math.min(t, bay - tu(35, 300) * PHUT);
}

export function themNhieu(bay = Date.now()) {
  let so = 0;
  const luot = [];
  let soMat = 0;
  const tin = (cuoc, ten, vai, chu, t, loai = 'chu') => { so += 1; ghiTin({ cuoc, maTin: `nhieu-${so}`, nguoi: vai === 'khach' ? cuoc : 'toi', ten: vai === 'khach' ? ten : vai === 'minh' ? 'Tôi' : 'Trợ lý Quạt Trần', vai, loai, chu, luc: Math.min(t, bay - 60000) }); };
  /** Bên mình trả lời sau bao lâu: tháng này nhanh hơn tháng trước, nhờ bot. */
  const tre = (t) => { const gan = bay - t < 30 * NGAY; if (co(gan ? 0.8 : 0.52)) return [tu(25, 230) * 1000, 'bot']; return [tu(8, gan ? 90 : 260) * PHUT, 'minh']; };
  const doi = (cuoc, ten, hoi, dap, t) => { tin(cuoc, ten, 'khach', hoi, t); const [cham, vai] = tre(t); const tl = Math.min(t + cham, bay - 90000); tin(cuoc, ten, vai, dap, tl); if (vai === 'bot') luot.push([tl, cuoc, hoi, dap, tu(2400, 6800)]); return tl; };
  const dung = new Set();
  const nguoi = () => { for (;;) { const nu = co(0.52); const ten = `${chon(HO)} ${chon(nu ? TEN_NU : TEN_NAM)}`; if (!dung.has(ten)) { dung.add(ten); return { ten, nu }; } } };
  const tc = (a, m) => { const d = [0, 1, 2, 3].map(() => Math.max(1, Math.min(20, Math.round(a / 5 + tu(-3, 3))))); return { nhuCau: { diem: d[0], lyDo: `Hỏi mẫu cho ${m.noi} ${m.m} m²` }, nganSach: { diem: d[1], lyDo: `Đã biết giá ${tien(m.m1.gia)}` }, quyetDinh: { diem: d[2], lyDo: d[2] > 11 ? 'Tự quyết' : 'Còn hỏi người nhà' }, thoiGian: { diem: d[3], lyDo: d[3] > 11 ? 'Muốn lắp sớm' : 'Chưa nói khi nào cần' }, tuongTac: { diem: Math.max(2, Math.min(20, Math.round(a / 5))), lyDo: 'Theo số tin và lần nhắn gần nhất' } }; };

  db.exec('BEGIN');
  try {
    /* loại: số khách, giai đoạn, cách đây mấy ngày */
    const KE = [
      ...Array.from({ length: 34 }, (_, i) => ['mua', i < 9 ? i % 5 : i < 20 ? tu(5, 27) : tu(30, 58)]), ...Array.from({ length: 18 }, (_, i) => ['mat', i < 11 ? tu(3, 28) : tu(31, 57)]),
      ...Array.from({ length: 10 }, () => ['moi', tu(0, 1)]), ...Array.from({ length: 13 }, () => ['tim-hieu', tu(0, 9)]), ...Array.from({ length: 12 }, () => ['bao-gia', tu(0, 12)]), ...Array.from({ length: 11 }, () => ['can-nhac', tu(1, 16)]),
      ...Array.from({ length: 8 }, () => ['cho', tu(1, 3)]), ...Array.from({ length: 14 }, () => ['cu', tu(60, 88)]),
    ];
    for (const [n, [loai, truoc]] of KE.entries()) {
      const { ten, nu } = nguoi();
      const id = `n${String(n + 1).padStart(3, '0')}`;
      const ma = chon(['AM30', 'AM30', 'AM30', 'AM801', 'AM801', 'AM802', 'AM802', 'MV10']);
      const m1 = MAU[ma];
      const x = { ten, m1, m: tu(...m1.phong), noi: chon(m1.noi), sl: chon(ma === 'MV10' ? [1, 1, 2] : [1, 1, 2, 2, 3, 4]), dc: chon(NOI), xh: nu ? 'chị' : 'anh', goi: ten.split(' ').at(-1), toi: chon(nu ? ['chị', 'mình'] : ['anh', 'mình']) };
      Object.assign(x, { Xh: nu ? 'Chị' : 'Anh', Toi: x.toi[0].toUpperCase() + x.toi.slice(1), Noi: x.noi[0].toUpperCase() + x.noi.slice(1) });
      coCuoc({ id, loai: 'rieng', ten });
      const dau = luc(bay, truoc + (['mua', 'mat', 'cu'].includes(loai) ? tu(1, 3) : 0));
      let t = doi(id, ten, chon(HOI)(x), chon(DAP)(x), dau);
      for (const [h, d] of [...TIEP].sort(() => r() - 0.5).slice(0, loai === 'moi' ? 0 : tu(1, 3))) if (bay - t > 30 * PHUT) t = doi(id, ten, h(x), d(x), t + tu(4, 50) * PHUT);
      const nhan = ma === 'MV10' && co(0.6) ? 'Công trình' : co(0.15) ? 'Khách quen' : '';
      const k = themKhach({ ten, cuoc: id, gioiTinh: nu ? 'nữ' : 'nam', sdt: `0900${String(100000 + n * 137).slice(0, 6)}`, nguon: chon(NGUON), nhan, diaChi: co(0.6) ? `${x.dc} (địa chỉ mẫu)` : '', ngaySinh: co(0.55) ? `${tu(1968, 1999)}-${String(tu(1, 12)).padStart(2, '0')}-${String(tu(1, 28)).padStart(2, '0')}` : '' });
      let gd = loai;
      let diem = 0;
      let tom = '';
      let buoc = '';
      let hen = null;
      let canTra = false;
      let lyDo = '';
      const sp = `${x.sl} ${m1.ten} cho ${x.noi} ${x.m} m²`;
      const bg = (trang, luc1, luc2 = null) => { const b = luuBaoGia({ khach: k.so, dong: [{ ma, soLuong: x.sl }] }); chay('UPDATE baoGia SET trang=?, luc=?, lucGui=?, lucChot=? WHERE so=?', trang, luc1, luc1, luc2, b.so); return b; };
      if (loai === 'mua' || loai === 'cu') {
        const tBg = Math.min(t + tu(20, 200) * PHUT, bay - 3 * GIO);
        tin(id, ten, 'minh', `Dạ em gửi ${x.xh} báo giá ${x.sl} ${m1.ten}, tổng ${tien(m1.gia * x.sl)} ạ.`, tBg);
        const tChot = Math.min(tBg + tu(3, 30) * GIO, bay - tu(40, 400) * PHUT);
        t = doi(id, ten, chon(CHOT)(x), `Dạ em cảm ơn ${x.xh} ạ, em lên đơn ngay.`, tChot);
        const b = bg('chot', tBg, tChot);
        const d = taoDon(b.so);
        const tuoi = (bay - tChot) / NGAY;
        const tong = m1.gia * x.sl;
        const xong = tuoi > 6 || loai === 'cu';
        const coc = Math.round((tong * 0.3) / 100000) * 100000;
        if (xong || co(0.75)) chay('INSERT INTO thuTien(don,soTien,luc,ghiChu) VALUES(?,?,?,?)', d, xong ? tong : coc, tChot + tu(1, 9) * GIO > bay ? bay - GIO : tChot + tu(1, 9) * GIO, xong ? 'Trả đủ khi lắp' : 'Tiền cọc');
        const giao = tChot + tu(2, 4) * NGAY;
        chay('UPDATE donHang SET ngayGiao=?, giaoLuc=?, ngayLap=?, lapLuc=? WHERE so=?', xong ? giao : bay + tu(-1, 3) * NGAY, xong ? giao : null, xong ? giao : bay + tu(2, 5) * NGAY, xong ? giao + 3 * GIO : null, d);
        if (xong && co(0.6)) t = doi(id, ten, chon(['Quạt chạy êm lắm em, cảm ơn shop', 'Lắp xong đẹp lắm em ơi', 'Ok rồi nhé, ưng lắm']), `Dạ em cảm ơn ${x.xh} ạ. Cần gì ${x.xh} nhắn em nhé.`, Math.min(giao + tu(20, 60) * GIO, bay - 2 * GIO));
        gd = xong ? 'sau-ban' : 'chot';
        diem = tu(70, 92);
        tom = xong ? `Đã mua ${sp}, lắp xong và hài lòng.` : `Đã chốt ${sp}, đang chờ giao và lắp.`;
        buoc = xong ? 'Hỏi thăm dùng có ổn không, xin ảnh thật và nhờ giới thiệu.' : 'Báo lịch giao, hẹn giờ thợ lắp.';
        if (!xong) hen = bay + tu(1, 3) * NGAY;
      } else if (loai === 'mat') {
        let lyDoCau;
        [lyDo, lyDoCau] = MAT[soMat % MAT.length];
        soMat += 1;
        t = doi(id, ten, lyDoCau(x), `Dạ em cảm ơn ${x.xh} đã báo ạ.`, Math.min(t + tu(10, 60) * GIO, bay - 5 * GIO));
        if (co(0.6)) bg('da-gui', t - 6 * GIO);
        gd = 'khong-mua';
        diem = tu(8, 34);
        tom = `Từng hỏi ${sp} nhưng không mua.`;
        buoc = 'Giữ liên hệ dịp lễ.';
      } else {
        if (loai === 'bao-gia' || loai === 'can-nhac') {
          t = Math.min(t + tu(15, 120) * PHUT, bay - 40 * PHUT);
          tin(id, ten, 'minh', `Dạ em gửi ${x.xh} báo giá ${x.sl} ${m1.ten}, tổng ${tien(m1.gia * x.sl)} ạ. ${x.Xh} xem giúp em nhé.`, t);
          bg('da-gui', t);
        }
        if (loai === 'can-nhac') t = doi(id, ten, chon(['Để mình bàn với nhà rồi báo lại', 'Mình đang so thêm một bên nữa', 'Đợi anh nhà về xem đã em nhé']), `Dạ vâng ạ, em chờ tin ${x.xh}.`, Math.min(t + tu(1, 6) * GIO, bay - 40 * PHUT));
        if (loai === 'cho') { t = bay - tu(12, 280) * PHUT; tin(id, ten, 'khach', chon(CHO)(x), t); canTra = true; gd = chon(['tim-hieu', 'tim-hieu', 'bao-gia', 'can-nhac']); }
        diem = { moi: tu(20, 48), 'tim-hieu': tu(38, 74), 'bao-gia': tu(48, 84), 'can-nhac': tu(36, 72), cho: tu(52, 90) }[loai];
        tom = { moi: `Mới hỏi ${m1.ten} cho ${x.noi} ${x.m} m², chưa rõ số lượng.`, 'tim-hieu': `Đang tìm hiểu ${sp}, hỏi kỹ bảo hành và cách lắp.`, 'bao-gia': `Đã nhận báo giá ${sp}, tổng ${tien(m1.gia * x.sl)}, chưa trả lời.`, 'can-nhac': `Đã có báo giá ${sp}, đang bàn với người nhà.`, cho: `Quan tâm ${sp}, vừa hỏi thêm và đang chờ trả lời.` }[loai];
        buoc = { moi: 'Hỏi số lượng và thời điểm lắp.', 'tim-hieu': `Gửi ảnh thật ${m1.ten} rồi mời nhận báo giá.`, 'bao-gia': 'Hỏi khách đã xem báo giá chưa, vướng chỗ nào.', 'can-nhac': 'Gửi thông số để cả nhà cùng xem, xin một ngày trả lời.', cho: 'Trả lời câu khách vừa hỏi.' }[loai];
        if (loai !== 'cho' && !co(0.2)) hen = bay + tu(1, 6) * NGAY; // số còn lại là tới hẹn hôm nay
      }
      const pt = {
        tomTat: tom, lyDoGiaiDoan: '', tieuChi: tc(diem, x), nhuCau: [`${sp}`], banKhoan: loai === 'can-nhac' ? ['Chờ người nhà đồng ý'] : loai === 'cho' ? ['Chưa được trả lời'] : [], sanPham: [ma],
        disc: { nhom: 'chua-ro', chac: 'thấp', dauHieu: [] }, cachNoi: chon(['Ngắn gọn, đưa số liệu ngay.', 'Thân thiện, hỏi thăm trước rồi vào việc.', 'Nhẹ nhàng, không giục.', 'Gửi ảnh thật, nói về sự yên tâm cho gia đình.']), canTraLoi: canTra, dangNhac: false, buocTiep: buoc,
        tinGoiY: canTra ? [`Dạ em chào ${x.xh} ${x.goi}, mẫu ${m1.ten} bên em còn hàng, giá ${tien(m1.gia)} một cái ạ. Em gửi ${x.xh} báo giá ${x.sl} cái nhé?`] : gd === 'khong-mua' ? [] : [`Dạ ${x.xh} ${x.goi} ơi, em hỏi thăm ${x.xh} đã xem mẫu ${m1.ten} chưa ạ? Cần gì ${x.xh} nhắn em nhé.`],
      };
      const that = Object.values(pt.tieuChi).reduce((s, v) => s + v.diem, 0);
      chay('UPDATE khach SET giaiDoan=?, lucGiaiDoan=?, taoLuc=?, canLai=0, phanTich=?, diem=?, nhiet=?, viecTiep=?, hanLai=?, denTin=?, lucPhanTich=?, lyDoMat=?, lyDoChu=?, lyDoTu=? WHERE so=?', gd, t, dau, JSON.stringify(pt), that, that >= 65 ? 'nong' : that >= 35 ? 'am' : 'lanh', buoc, hen,
        lay('SELECT MAX(so) n FROM tin WHERE cuoc=?', id).n, Math.min(t + 5 * PHUT, bay), lyDo, lyDo ? lay("SELECT chu FROM tin WHERE cuoc=? AND vai='khach' ORDER BY so DESC", id).chu : '', lyDo ? chon(['ai', 'ai', 'nguoi']) : '', k.so);
      chay('UPDATE khachGhi SET luc=? WHERE khach=?', dau, k.so);
      chay('INSERT INTO khachGhi(khach,luc,loai,chu) VALUES(?,?,?,?)', k.so, Math.min(t + 5 * PHUT, bay), 'ai', tom);
      if (co(0.22) && loai !== 'cho') chay('INSERT INTO khachGhi(khach,luc,loai,chu) VALUES(?,?,?,?)', k.so, Math.min(dau + 5 * GIO, bay - GIO), chon(['goi', 'gap', 'ghi-chu']), chon(['Gọi lại tư vấn thêm, khách nói đang xem hai mẫu.', 'Khách ghé showroom xem quạt chạy thật.', 'Khách nhờ giữ hàng tới cuối tuần.', 'Gọi hỏi địa chỉ, khách hẹn chụp ảnh trần nhà gửi sau.']));
      if (!canTra) chay('UPDATE cuoc SET chuaDoc=0 WHERE id=?', id); else chay('UPDATE cuoc SET chuaDoc=1 WHERE id=?', id);
    }

    /* người lạ vừa nhắn, chưa vào sổ */
    for (const [i, chu] of ['Chào shop, cho mình xin bảng giá quạt trần', 'Shop có nhận lắp ở Bắc Ninh không ạ', 'Mẫu 10 cánh có sẵn không, mình cần 3 cái cho sảnh'].entries()) { const { ten } = nguoi(); coCuoc({ id: `l${i}`, loai: 'rieng', ten }); tin(`l${i}`, ten, 'khach', chu, bay - tu(15, 200) * PHUT); }

    /* lần gửi theo nhóm đã xong */
    const nhanDuoc = db.prepare("SELECT k.so, k.cuoc, k.ten, k.gioiTinh, k.taoLuc FROM khach k WHERE k.cuoc LIKE 'n%'").all();
    for (const [ten, t, gioi, chu] of [['Chúc 20/11', new Date(new Date(bay).getFullYear(), 10, 20, 8, 30).getTime(), '', (k) => `Nhân ngày 20/11, em chúc ${k.gioiTinh === 'nu' ? 'chị' : 'anh'} ${k.ten.split(' ').at(-1)} và gia đình một ngày thật vui ạ.`], ['Giáng sinh', new Date(new Date(bay).getFullYear(), 11, 24, 8, 30).getTime(), '', (k) => `Em chúc ${k.gioiTinh === 'nu' ? 'chị' : 'anh'} ${k.ten.split(' ').at(-1)} và gia đình một mùa Giáng sinh ấm áp, an lành ạ 🎄`]]) {
      const ds = t < bay ? nhanDuoc.filter((k) => k.taoLuc < t && (!gioi || k.gioiTinh === gioi)).slice(0, 48) : [];
      if (!ds.length) continue;
      const c = Number(chay("INSERT INTO chienDich(ten,mau,trang,taoLuc,xongLuc) VALUES(?,?,'xong',?,?)", ten, JSON.stringify({ chung: chu({ ten: '{ten}', gioiTinh: '' }), nam: '', nu: '' }), t, t + ds.length * 80000).lastInsertRowid);
      ds.forEach((k, i) => { const l = t + i * 80000; chay("INSERT INTO chienDichTin(chienDich,khach,chu,trang,luc) VALUES(?,?,?,'da-gui',?)", c, k.so, chu(k), l); tin(k.cuoc, k.ten, 'bot', chu(k), l, 'hang-loat'); });
    }
    // Tin được ghép không theo thứ tự thời gian, nên xếp lại số thứ tự cho khớp với giờ nhắn.
    const theoSo = db.prepare("SELECT so FROM tin WHERE cuoc LIKE 'n%' ORDER BY so").all().map((x) => x.so);
    const theoGio = db.prepare("SELECT so FROM tin WHERE cuoc LIKE 'n%' ORDER BY luc, so").all().map((x) => x.so);
    const doiSo = db.prepare('UPDATE tin SET so=? WHERE so=?');
    theoGio.forEach((cu, n) => doiSo.run(-theoSo[n], cu));
    db.exec('UPDATE tin SET so=-so WHERE so<0');
    chay("UPDATE khach SET denTin=(SELECT MAX(so) FROM tin WHERE tin.cuoc=khach.cuoc) WHERE cuoc LIKE 'n%'");

    /* câu AI soạn: càng về sau càng ít phải sửa */
    for (let i = 0; i < 140; i += 1) { const t = bay - (56 - i * 0.4) * NGAY + tu(0, 9) * GIO; const p = r(); const tot = 0.5 + i / 400; const kq = p < tot ? 'dat' : p < tot + 0.3 - i / 900 ? 'sua' : 'bo'; if (t < bay) chay('INSERT INTO danhGia(luc,khach,ketQua,goc,gui) VALUES(?,?,?,?,?)', t, chon(nhanDuoc).so, kq, 'Dạ em chào anh, anh đã xem báo giá chưa ạ? Anh cần em hỗ trợ thêm gì không ạ?', kq === 'sua' ? 'Anh xem báo giá chưa ạ? Vướng chỗ nào anh nhắn em nhé.' : ''); }
    for (const [l, c, h, d, ms] of luot.sort((a, b) => a[0] - b[0])) chay('INSERT INTO luot(luc,cuoc,hoi,tra,nguon,ai,ms) VALUES(?,?,?,?,?,?,?)', l, c, h, d, JSON.stringify([chon(['San-pham/Quat-tran-AMU.md', 'Chinh-sach/Bao-hanh-giao-hang.md'])]), 'Claude · sonnet', ms);

    /* biên bản họp những ngày trước */
    const NOI_DUNG = [['Chốt thêm đơn AM801, khách khen quạt chạy êm.', 'Hai khách hỏi giảm giá khi mua từ 4 cái, chưa có chính sách.'], ['Trả lời khách nhanh hơn hôm trước, không ai phải chờ quá một giờ.', 'Ba khách đã nhận báo giá nhưng chưa phản hồi.'], ['Giao và lắp xong hai đơn trong ngày.', 'Khách ở tỉnh hỏi phí lắp, chưa có câu trả lời thống nhất.'], ['Khách công trình xin báo giá mẫu 10 cánh cho sảnh.', 'Tin buổi tối trả lời còn chậm.']];
    for (let i = 1; i <= 8; i += 1) {
      const ng = ngayMay(new Date(bay - i * NGAY));
      const dau = new Date(`${ng}T00:00:00`).getTime();
      const dem = (sql) => lay(sql, dau, dau + NGAY).n;
      const [lam, vuong] = NOI_DUNG[i % 4];
      const viec = [0, 1, 2].map((v) => { const k = nhanDuoc[(i * 7 + v * 11) % nhanDuoc.length]; return { khach: k.so, ten: k.ten, chu: ['Gọi hỏi khách đã xem báo giá chưa.', 'Gửi ảnh thật quạt đã lắp cho khách xem.', 'Hẹn lại ngày lắp với thợ.'][v], han: ngayMay(new Date(bay - (i - 1) * NGAY)), giao: v < 2 }; });
      const sl = { khachNhan: dem("SELECT COUNT(DISTINCT cuoc) n FROM tin WHERE vai='khach' AND luc>=? AND luc<?"), daTraLoi: dem("SELECT COUNT(*) n FROM tin WHERE vai IN ('bot','minh') AND loai<>'hang-loat' AND luc>=? AND luc<?"), trong5: dem("SELECT COUNT(*) n FROM tin WHERE vai='bot' AND loai<>'hang-loat' AND luc>=? AND luc<?"), conCho: tu(0, 4), baoGia: dem('SELECT COUNT(*) n FROM baoGia WHERE lucGui>=? AND lucGui<?'), chot: dem("SELECT COUNT(*) n FROM baoGia WHERE trang='chot' AND lucChot>=? AND lucChot<?"), doanhSo: dem("SELECT COALESCE(SUM(tong),0) n FROM baoGia WHERE trang='chot' AND lucChot>=? AND lucChot<?"), khachMoi: dem('SELECT COUNT(*) n FROM khach WHERE taoLuc>=? AND taoLuc<?'), thuTien: 0 };
      chay('INSERT OR IGNORE INTO hopSale(ngay,luc,soLieu,noiDung,xacNhan) VALUES(?,?,?,?,?)', ng, dau + 21 * GIO, JSON.stringify(sl), JSON.stringify({ tomTat: `Trong ngày có ${sl.khachNhan} khách nhắn, chốt ${sl.chot} đơn.`, lamDuoc: [lam], dangVuong: [vuong], canQuyet: i % 3 ? [] : ['Có giảm giá cho khách mua từ 4 cái không?'], viec }), i === 1 ? null : dau + 21.5 * GIO);
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }

  /* thêm đối tác, đã xác nhận giá để có bảng so sánh */
  for (const [i, [ten, loai, gia, chu]] of [
    ['Quạt Trần Quang Minh (mẫu)', 'Nhà cung cấp quạt', [['Quạt trần 8 cánh 1m52', 2520000, 'cái', 'từ 10 cái'], ['Quạt trần đèn 1m32', 1650000, 'cái', 'từ 10 cái']], 'Quạt 8 cánh 1m52 em để 2.520.000đ, đèn 1m32 là 1.650.000đ, lấy từ 10 cái nhé'],
    ['Đèn Quạt Hoàng Gia (mẫu)', 'Nhà cung cấp quạt', [['Quạt trần 8 cánh 1m52', 2440000, 'cái', 'từ 20 cái'], ['Quạt trần đèn 1m32', 1590000, 'cái', 'từ 30 cái']], 'Bên em giá 2.440.000đ quạt 8 cánh, 1.590.000đ quạt đèn 1m32'],
    ['Thợ điện Thành Đạt (mẫu)', 'Đội lắp đặt', [['Lắp quạt trần', 280000, 'bộ', 'nội thành'], ['Lắp trần cao trên 4 m', 380000, 'bộ', '']], 'Lắp nội thành 280k một bộ, trần cao trên 4m 380k'],
    ['Vận chuyển Nhanh Việt (mẫu)', 'Vận chuyển', [['Giao nội thành', 45000, 'chuyến', 'dưới 20 kg'], ['Giao liên tỉnh', 120000, 'chuyến', 'dưới 20 kg']], 'Nội thành 45k, liên tỉnh 120k cho kiện dưới 20kg'],
  ].entries()) {
    const id = `d1${i}`;
    coCuoc({ id, loai: 'rieng', ten });
    tin(id, ten, 'khach', chu, bay - (i + 2) * NGAY); tin(id, ten, 'minh', 'Dạ em cảm ơn, em báo lại ạ.', bay - (i + 2) * NGAY + 20 * PHUT);
    chay('UPDATE cuoc SET chuaDoc=0 WHERE id=?', id);
    const d = luuDoiTac({ ten, loai, cuoc: id });
    for (const [sp, g, dv, dk] of gia) luuGia({ doiTac: d.so, sanPham: sp, gia: g, donVi: dv, dieuKien: dk });
    chay('UPDATE doiTac SET phanTich=?, lucPhanTich=? WHERE so=?', JSON.stringify({ tomTat: `Đã báo giá ${gia.map((g) => g[0].toLowerCase()).join(', ')}.`, dieuKhoan: [], conThieu: ['Thời gian giao', 'Công nợ'], tinGoiY: '' }), bay - NGAY, d.so);
  }
}
