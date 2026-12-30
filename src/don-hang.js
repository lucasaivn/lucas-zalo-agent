// Đơn hàng sau khi khách chốt: cọc, QR chuyển khoản, giao, lắp, phiếu bảo hành, nhắc bảo dưỡng.
// Máy không biết tiền đã về hay chưa. Chỉ người bán bấm "Đã nhận tiền" thì đơn mới được ghi là đã trả.
import fs from 'node:fs';
import path from 'node:path';
import { inPdf, khungIn, layBaoGia, nguyen, tien } from './ban-hang.js';
import { ngayMay } from './bo-nao.js';
import { cauHinh, DU_LIEU } from './cau-hinh.js';
import { doiGiaiDoan, ghiKhach, giaiDoanCua, hanNgay, layKhach, loiNhap, luong, mot, tenGoiCua, xungHoCua } from './crm.js';
import { guiTepVaGhi, guiVaGhi } from './gui.js';
import { chuoiVietQR, NGAN_HANG, noiDungCk, pngQR } from './qr.js';
import { chay, db, dsach, lay, phat } from './so-tin.js';

const ngayViet = (t) => ngayMay(new Date(t)).split('-').reverse().join('/');
const dauNgay = (t) => new Date(t).setHours(0, 0, 0, 0);
const congThang = (t, n) => { const d = new Date(t); const ng = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(ng, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d.getTime(); };

/** Mỗi báo giá đã chốt có đúng một đơn. */
export function taoDon(baoGia) {
  chay('INSERT OR IGNORE INTO donHang(khach,baoGia,luc) SELECT khach, so, COALESCE(lucChot,luc) FROM baoGia WHERE so=? AND trang=\'chot\'', baoGia);
  return lay('SELECT so FROM donHang WHERE baoGia=?', baoGia)?.so;
}
export function layDon(so, bay = Date.now()) {
  const d = lay('SELECT * FROM donHang WHERE so=?', Number(so) || 0);
  if (!d) throw loiNhap('Không thấy đơn hàng này.');
  const b = layBaoGia(d.baoGia);
  const thu = dsach('SELECT * FROM thuTien WHERE don=? ORDER BY luc, so', d.so);
  const daTra = thu.reduce((s, t) => s + t.soTien, 0);
  const con = Math.max(0, b.tong - daTra);
  const xongViec = d.khongLap ? d.giaoLuc : d.lapLuc;
  const buoc = [['Chốt', true], ['Cọc', daTra > 0], ['Giao', Boolean(d.giaoLuc)], ...(d.khongLap ? [] : [['Lắp', Boolean(d.lapLuc)]]), ['Trả đủ', con === 0]].map(([ten, xong]) => ({ ten, xong }));
  const nay = dauNgay(bay);
  const baoDuong = xongViec && cauHinh().congTy.baoDuong > 0 && !d.huyLuc ? congThang(Math.max(xongViec, d.baoDuongLuc || 0), cauHinh().congTy.baoDuong) : null;
  const viec = d.huyLuc ? [] : [
    !d.giaoLuc && d.ngayGiao && dauNgay(d.ngayGiao) < nay && { chu: `Quá hẹn giao ${ngayViet(d.ngayGiao)}`, gap: true },
    !d.giaoLuc && d.ngayGiao && dauNgay(d.ngayGiao) === nay && { chu: 'Giao hôm nay', gap: true },
    !d.giaoLuc && !d.ngayGiao && { chu: 'Chưa hẹn ngày giao' },
    !d.khongLap && !d.lapLuc && d.ngayLap && dauNgay(d.ngayLap) < nay && { chu: `Quá hẹn lắp ${ngayViet(d.ngayLap)}`, gap: true },
    !d.khongLap && !d.lapLuc && d.ngayLap && dauNgay(d.ngayLap) === nay && { chu: 'Lắp hôm nay', gap: true },
    !d.khongLap && d.giaoLuc && !d.lapLuc && !d.ngayLap && { chu: 'Đã giao, chưa hẹn lắp' },
    xongViec && con > 0 && { chu: `Xong việc, còn thu ${tien(con)}`, gap: true },
    baoDuong && baoDuong <= bay && { chu: 'Tới hạn nhắc bảo dưỡng' },
  ].filter(Boolean);
  return { ...d, ma: `DH${d.so}`, bg: b, tong: b.tong, thu, daTra, con, buoc, viec, baoDuong, xong: Boolean(xongViec && con === 0), tenKhach: b.tenKhach, cuoc: b.cuoc };
}
export function dsDon() {
  for (const b of dsach("SELECT so FROM baoGia WHERE trang='chot' AND NOT EXISTS(SELECT 1 FROM donHang d WHERE d.baoGia=baoGia.so)")) taoDon(b.so);
  return dsach('SELECT so FROM donHang ORDER BY so DESC LIMIT 500').map((d) => layDon(d.so));
}
export const donCuaKhach = (khach) => dsach('SELECT so FROM donHang WHERE khach=? ORDER BY so DESC', khach).map((d) => layDon(d.so));

export function suaDon(so, b) {
  const d = layDon(so);
  if (d.huyLuc) throw loiNhap('Đơn này đã hủy.');
  const m = {};
  for (const [c, ten] of [['ngayGiao', 'Ngày giao'], ['ngayLap', 'Ngày lắp']]) if (c in b) { m[c] = b[c] ? hanNgay(b[c]) : null; if (b[c] && !m[c]) throw loiNhap(`${ten} không đúng.`); }
  if ('khongLap' in b) m.khongLap = b.khongLap ? 1 : 0;
  if ('ghiChu' in b) m.ghiChu = mot(b.ghiChu, 600);
  if (b.daGiao && !d.giaoLuc) { m.giaoLuc = Date.now(); ghiKhach(d.khach, 'don-hang', `${d.ma}: đã giao hàng.`); }
  if (b.daLap && !d.lapLuc) { if (!d.giaoLuc) m.giaoLuc = Date.now(); m.lapLuc = Date.now(); ghiKhach(d.khach, 'don-hang', `${d.ma}: đã lắp xong.`); }
  for (const [c, v] of Object.entries(m)) chay(`UPDATE donHang SET ${c}=? WHERE so=?`, v, d.so);
  if (b.diaChi !== undefined) chay('UPDATE khach SET diaChi=? WHERE so=?', mot(b.diaChi, 300), d.khach);
  sauDon(d.so);
  return layDon(d.so);
}
/** Giao, lắp và trả đủ thì khách sang giai đoạn sau bán. */
function sauDon(so) {
  const d = layDon(so);
  const k = layKhach(d.khach);
  const thang = luong().filter((g) => g.loai === 'thang');
  if (d.xong && thang[1] && k.giaiDoan === thang[0].ma) doiGiaiDoan(k.so, thang[1].ma, `xong ${d.ma}`);
  phat('don-hang', { khach: d.khach });
}
export function thuTien(so, soTien, ghiChu = '') {
  const d = layDon(so);
  if (d.huyLuc) throw loiNhap('Đơn này đã hủy.');
  const n = nguyen(soTien, 'Số tiền');
  if (!n) throw loiNhap('Nhập số tiền đã nhận.');
  if (n > d.con) throw loiNhap(`Đơn chỉ còn phải thu ${tien(d.con)}.`);
  chay('INSERT INTO thuTien(don,soTien,luc,ghiChu) VALUES(?,?,?,?)', d.so, n, Date.now(), mot(ghiChu, 200));
  ghiKhach(d.khach, 'don-hang', `${d.ma}: đã nhận ${tien(n)}, còn ${tien(d.con - n)}.`);
  sauDon(d.so);
  return layDon(d.so);
}
export function boThu(so) {
  const t = lay('SELECT * FROM thuTien WHERE so=?', Number(so) || 0);
  if (!t) throw loiNhap('Không thấy khoản thu này.');
  chay('DELETE FROM thuTien WHERE so=?', t.so);
  const d = layDon(t.don);
  ghiKhach(d.khach, 'don-hang', `${d.ma}: bỏ khoản thu ${tien(t.soTien)} ghi nhầm hoặc đã hoàn.`);
  phat('don-hang', { khach: d.khach });
}
export function huyDon(so, lyDo) {
  const d = layDon(so);
  if (d.huyLuc) return;
  if (d.giaoLuc) throw loiNhap('Hàng đã giao nên không hủy được ở đây.');
  if (d.daTra) throw loiNhap(`Đơn đã thu ${tien(d.daTra)}. Hoàn tiền cho khách, bỏ khoản thu rồi mới hủy.`);
  db.exec('BEGIN');
  try {
    for (const x of d.bg.dong) chay('UPDATE sanPham SET ton=ton+? WHERE ma=?', x.soLuong, x.ma);
    chay("UPDATE baoGia SET trang='huy' WHERE so=?", d.baoGia);
    chay('UPDATE donHang SET huyLuc=?, ghiChu=? WHERE so=?', Date.now(), mot(lyDo, 300) || d.ghiChu, d.so);
    ghiKhach(d.khach, 'don-hang', `${d.ma}: hủy đơn${mot(lyDo) ? `, ${mot(lyDo, 200)}` : ''}. Đã trả hàng về kho.`);
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  phat('don-hang', { khach: d.khach });
  phat('kho');
}

/* ---- chuyển khoản ---- */
export const coTaiKhoan = () => { const c = cauHinh().congTy; return Boolean(NGAN_HANG[c.nganHang] && c.soTk && c.chuTk); };
export const goiYCoc = (d) => (d.daTra ? d.con : Math.min(d.con, Math.max(1000, Math.round((d.tong * cauHinh().congTy.phanCoc) / 100 / 1000) * 1000)) || d.con);
export function thongTinCk(so, soTien) {
  const d = layDon(so);
  const c = cauHinh().congTy;
  if (d.huyLuc) throw loiNhap('Đơn này đã hủy.');
  if (!coTaiKhoan()) throw loiNhap('Chưa có tài khoản nhận tiền. Điền ở Cấu hình, thẻ Luồng bán hàng.');
  const n = nguyen(soTien || goiYCoc(d), 'Số tiền');
  if (!n || n > d.con) throw loiNhap(`Số tiền phải từ 1đ tới ${tien(d.con)}.`);
  const noiDung = noiDungCk(`${d.ma} ${tenGoiCua(layKhach(d.khach))}`);
  return { don: d, soTien: n, noiDung, chuoi: chuoiVietQR({ nganHang: c.nganHang, soTk: c.soTk, soTien: n, noiDung }), nganHang: NGAN_HANG[c.nganHang], soTk: c.soTk, chuTk: c.chuTk };
}
export function tinCk(t) {
  const k = layKhach(t.don.khach);
  const xh = xungHoCua(k);
  const phan = t.soTien === t.don.tong ? 'toàn bộ' : t.soTien === t.don.con ? 'phần còn lại của' : t.don.daTra ? 'đợt tiếp theo của' : 'tiền cọc';
  return [`Dạ em gửi ${xh} ${tenGoiCua(k)} thông tin chuyển khoản ${phan} đơn ${t.don.ma} ạ:`,
    `Số tiền: ${tien(t.soTien)}\nNgân hàng: ${t.nganHang}\nSố tài khoản: ${t.soTk}\nChủ tài khoản: ${t.chuTk}\nNội dung: ${t.noiDung}`, `Em gửi kèm mã QR đã điền sẵn số tiền, ${xh} quét là được ạ. Chuyển xong ${xh} nhắn em một câu, em kiểm tra rồi báo lại ngay.`].join('\n\n');
}
function ghiTam(ten, data) { const noi = path.join(DU_LIEU, 'bao-gia'); fs.mkdirSync(noi, { recursive: true }); const f = path.join(noi, ten); fs.writeFileSync(f, data); return f; }
const cuocCua = (d) => { const c = d.cuoc && lay('SELECT * FROM cuoc WHERE id=?', d.cuoc); if (!c) throw loiNhap('Khách này chưa gắn với cuộc Zalo nào.'); return c; };
export async function guiQR(so, soTien) {
  const t = thongTinCk(so, soTien);
  const c = cuocCua(t.don);
  const f = ghiTam(`QR-${t.don.ma}-${t.soTien}.png`, pngQR(t.chuoi)); // tạo ảnh trước, hỏng thì chưa có tin nào gửi đi
  await guiVaGhi(c, tinCk(t), { vai: 'minh' });
  await guiTepVaGhi(c, f, { vai: 'minh' });
  ghiKhach(t.don.khach, 'don-hang', `${t.don.ma}: đã gửi mã QR ${tien(t.soTien)}.`);
  phat('don-hang', { khach: t.don.khach });
}

/* ---- phiếu bảo hành ---- */
/** "động cơ 10 năm" → hạn cụ thể tính từ ngày lắp. Không đọc được số năm, số tháng thì không ghi hạn. */
export function hanBaoHanh(chu, tu) {
  const m = /(\d+)\s*(năm|tháng)/i.exec(chu || '');
  return m ? congThang(tu, Number(m[1]) * (m[2].toLowerCase() === 'năm' ? 12 : 1)) : null;
}
export function htmlBaoHanh(so) {
  const d = layDon(so);
  const tu = d.lapLuc || d.giaoLuc;
  if (!tu) throw loiNhap('Giao hoặc lắp xong mới có phiếu bảo hành.');
  const hang = d.bg.dong.filter((x) => x.baoHanh);
  if (!hang.length) throw loiNhap('Các mặt hàng trong đơn chưa ghi bảo hành ở trang Kho hàng.');
  const h = khungIn.h;
  return khungIn({ ten: 'PHIẾU BẢO HÀNH', ma: `BH-${d.ma}`, phu: [`Ngày ${ngayViet(tu)}`, `Đơn ${d.ma}`], than: `<p>Khách hàng: <b>${h(d.tenKhach)}</b>${d.bg.sdt ? `, ${h(d.bg.sdt)}` : ''}</p>${d.bg.diaChi ? `<p>Địa chỉ lắp: ${h(d.bg.diaChi)}</p>` : ''}
<table><thead><tr><th>STT</th><th>Mặt hàng</th><th class="s">SL</th><th>Bảo hành</th><th class="s">Tới ngày</th></tr></thead><tbody>${hang.map((x, i) => { const han = hanBaoHanh(x.baoHanh, tu); return `<tr><td>${i + 1}</td><td><b>${h(x.ten)}</b><br><span class="mo">Mã ${h(x.ma)}</span></td><td class="s">${x.soLuong}</td><td>${h(x.baoHanh)}</td><td class="s"><b>${han ? ngayViet(han) : ''}</b></td></tr>`; }).join('')}</tbody></table>
<p>Bảo hành tính từ ngày ${d.lapLuc && !d.khongLap ? 'lắp xong' : 'giao hàng'}. Cần hỗ trợ, khách nhắn Zalo cho cửa hàng và đọc số phiếu.</p>`, ky: ['Khách hàng', 'Cửa hàng'] });
}
export const pdfBaoHanh = (so) => inPdf(htmlBaoHanh(so), `Phieu-bao-hanh-DH${Number(so)}.pdf`);
export async function guiBaoHanh(so) {
  const d = layDon(so);
  const c = cuocCua(d);
  const f = await pdfBaoHanh(so);
  if (!f) throw loiNhap('Máy chưa tạo được PDF. Cần có Edge hoặc Chrome.');
  const k = layKhach(d.khach);
  await guiVaGhi(c, `Dạ em gửi ${xungHoCua(k)} ${tenGoiCua(k)} phiếu bảo hành BH-${d.ma} ạ. ${xungHoCua(k)[0].toUpperCase()}${xungHoCua(k).slice(1)} giữ lại giúp em, khi cần chỉ cần nhắn em số phiếu.`, { vai: 'minh' });
  await guiTepVaGhi(c, f, { vai: 'minh' });
  ghiKhach(d.khach, 'don-hang', `${d.ma}: đã gửi phiếu bảo hành.`);
  phat('don-hang', { khach: d.khach });
}

/** Đơn đang chạy, viết cho bot để trả lời khi khách hỏi "bao giờ giao". */
export const donChoBot = (khach) => donCuaKhach(khach).filter((d) => !d.huyLuc && !(d.xong && Date.now() - (d.lapLuc || d.giaoLuc) > 60 * 86400000)).slice(0, 3)
  .map((d) => `${d.ma}: ${d.bg.dong.map((x) => `${x.soLuong} x ${x.ten}`).join(', ')}; tổng ${tien(d.tong)}, đã nhận ${tien(d.daTra)}, còn ${tien(d.con)}; ${d.giaoLuc ? `đã giao ${ngayViet(d.giaoLuc)}` : d.ngayGiao ? `hẹn giao ${ngayViet(d.ngayGiao)}` : 'chưa hẹn ngày giao'}${d.khongLap ? '' : `; ${d.lapLuc ? `đã lắp ${ngayViet(d.lapLuc)}` : d.ngayLap ? `hẹn lắp ${ngayViet(d.ngayLap)}` : 'chưa hẹn ngày lắp'}`}`).join('\n');
export const donToiHan = () => dsDon().filter((d) => d.viec.length);
