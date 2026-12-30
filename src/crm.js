// Sổ khách hàng: mỗi khách nối với đúng một cuộc nhắn Zalo. Phần tính ai chờ, ai tới hạn đều bằng luật, không gọi AI.
import fs from 'node:fs';
import path from 'node:path';
import { boDau, gioMay, ngayMay, noiGhi } from './bo-nao.js';
import { cauHinh } from './cau-hinh.js';
import { chay, db, dsach, lay, phat, suKien } from './so-tin.js';

db.exec(`
CREATE TABLE IF NOT EXISTS khach (
  so INTEGER PRIMARY KEY, ten TEXT NOT NULL, tenGoi TEXT DEFAULT '', xungHo TEXT DEFAULT '', gioiTinh TEXT DEFAULT '', sdt TEXT DEFAULT '',
  ngaySinh TEXT DEFAULT '', diaChi TEXT DEFAULT '', nguon TEXT DEFAULT '', nhan TEXT DEFAULT '', cuoc TEXT,
  giaiDoan TEXT NOT NULL, giaiDoanTay INTEGER DEFAULT 0, lucGiaiDoan INTEGER, deXuat TEXT DEFAULT '',
  diem INTEGER, nhiet TEXT DEFAULT '', nhietTay TEXT DEFAULT '', phanTich TEXT DEFAULT '{}', denTin INTEGER DEFAULT 0,
  lucPhanTich INTEGER DEFAULT 0, loi TEXT DEFAULT '', canLai INTEGER DEFAULT 0,
  hanLai INTEGER, viecTiep TEXT DEFAULT '', khongNhan INTEGER DEFAULT 0, taoLuc INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS khach_cuoc ON khach(cuoc) WHERE cuoc IS NOT NULL;
CREATE TABLE IF NOT EXISTS khachGhi (so INTEGER PRIMARY KEY, khach INTEGER NOT NULL, luc INTEGER NOT NULL, loai TEXT NOT NULL, chu TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS khachGhi_khach ON khachGhi(khach, luc);
CREATE TABLE IF NOT EXISTS moc (khoa TEXT PRIMARY KEY, giaTri TEXT);
CREATE TABLE IF NOT EXISTS sanPham (
  so INTEGER PRIMARY KEY, ma TEXT NOT NULL UNIQUE, ten TEXT NOT NULL, nhom TEXT DEFAULT '', giaNiemYet INTEGER DEFAULT 0, gia INTEGER NOT NULL DEFAULT 0,
  ton INTEGER NOT NULL DEFAULT 0, donVi TEXT DEFAULT 'cái', moTa TEXT DEFAULT '', baoHanh TEXT DEFAULT '', anh TEXT DEFAULT '', trangWeb TEXT DEFAULT '', an INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS baoGia (
  so INTEGER PRIMARY KEY, khach INTEGER NOT NULL, luc INTEGER NOT NULL, dong TEXT NOT NULL, giam INTEGER DEFAULT 0, phi INTEGER DEFAULT 0, tong INTEGER NOT NULL,
  ghiChu TEXT DEFAULT '', trang TEXT NOT NULL DEFAULT 'nhap', lucGui INTEGER, lucChot INTEGER, nguon TEXT DEFAULT 'tay');
CREATE TABLE IF NOT EXISTS doiTac (
  so INTEGER PRIMARY KEY, ten TEXT NOT NULL, loai TEXT DEFAULT '', sdt TEXT DEFAULT '', cuoc TEXT, ghiChu TEXT DEFAULT '', phanTich TEXT DEFAULT '{}',
  lucPhanTich INTEGER DEFAULT 0, loi TEXT DEFAULT '', taoLuc INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS doiTac_cuoc ON doiTac(cuoc) WHERE cuoc IS NOT NULL;
CREATE TABLE IF NOT EXISTS giaDoiTac (
  so INTEGER PRIMARY KEY, doiTac INTEGER NOT NULL, sanPham TEXT NOT NULL, gia INTEGER NOT NULL, donVi TEXT DEFAULT '', dieuKien TEXT DEFAULT '',
  trich TEXT DEFAULT '', luc INTEGER NOT NULL, xacNhan INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS chienDich (
  so INTEGER PRIMARY KEY, ten TEXT NOT NULL, mau TEXT NOT NULL, loc TEXT NOT NULL DEFAULT '{}', tep TEXT NOT NULL DEFAULT '[]', trang TEXT NOT NULL DEFAULT 'nhap',
  lucGui INTEGER, dip TEXT DEFAULT '', loi TEXT DEFAULT '', taoLuc INTEGER NOT NULL, xongLuc INTEGER);
CREATE TABLE IF NOT EXISTS chienDichTin (
  so INTEGER PRIMARY KEY, chienDich INTEGER NOT NULL, khach INTEGER NOT NULL, chu TEXT NOT NULL, trang TEXT NOT NULL DEFAULT 'cho', loi TEXT DEFAULT '', luc INTEGER,
  UNIQUE(chienDich, khach));
CREATE TABLE IF NOT EXISTS ngayLe (
  ma TEXT PRIMARY KEY, ten TEXT NOT NULL, loai TEXT NOT NULL, ngay TEXT DEFAULT '', gio TEXT NOT NULL DEFAULT '08:30', gioi TEXT NOT NULL DEFAULT 'tat-ca',
  mau TEXT NOT NULL, bat INTEGER DEFAULT 0, tuGui INTEGER DEFAULT 0, lanCuoi TEXT DEFAULT '', thuTu INTEGER DEFAULT 99);
CREATE TABLE IF NOT EXISTS donHang (
  so INTEGER PRIMARY KEY, khach INTEGER NOT NULL, baoGia INTEGER NOT NULL UNIQUE, luc INTEGER NOT NULL, ngayGiao INTEGER, giaoLuc INTEGER, ngayLap INTEGER, lapLuc INTEGER,
  khongLap INTEGER DEFAULT 0, baoDuongLuc INTEGER, huyLuc INTEGER, ghiChu TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS thuTien (so INTEGER PRIMARY KEY, don INTEGER NOT NULL, soTien INTEGER NOT NULL, luc INTEGER NOT NULL, ghiChu TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS nhapDuyet (
  khach INTEGER PRIMARY KEY, chu TEXT NOT NULL, lyDo TEXT DEFAULT '', vi TEXT DEFAULT '', loai TEXT DEFAULT '', don INTEGER, luc INTEGER NOT NULL, denTin INTEGER DEFAULT 0, trang TEXT NOT NULL DEFAULT 'cho');
`);
db.exec(`
CREATE TABLE IF NOT EXISTS danhGia (so INTEGER PRIMARY KEY, luc INTEGER NOT NULL, khach INTEGER NOT NULL, ketQua TEXT NOT NULL, goc TEXT NOT NULL, gui TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS hopSale (so INTEGER PRIMARY KEY, ngay TEXT NOT NULL UNIQUE, luc INTEGER NOT NULL, soLieu TEXT NOT NULL, noiDung TEXT NOT NULL, xacNhan INTEGER);
`);
// Sổ khách tạo từ bản trước chưa có các cột này.
for (const cot of ['lyDoMat', 'lyDoChu', 'lyDoTu']) if (!db.prepare('PRAGMA table_info(khach)').all().some((c) => c.name === cot)) db.exec(`ALTER TABLE khach ADD COLUMN ${cot} TEXT DEFAULT ''`);

export const NGAY = 86400000;
export const NHIET = { nong: 'Nóng', am: 'Ấm', lanh: 'Lạnh' };
/** Việc trao đổi ngoài Zalo mà người bán tự ghi lại, để AI biết cả phần nó không nhìn thấy. */
export const NGOAI = { 'ghi-chu': 'Ghi chú', goi: 'Gọi điện', gap: 'Gặp trực tiếp' };
export const mot = (s, n = 200) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '');
export const loiNhap = (chu) => Object.assign(new Error(chu), { ma: 400 });
export const docMoc = (k) => lay('SELECT giaTri FROM moc WHERE khoa=?', k)?.giaTri || '';
export const ghiMoc = (k, v) => chay('INSERT INTO moc(khoa,giaTri) VALUES(?,?) ON CONFLICT(khoa) DO UPDATE SET giaTri=excluded.giaTri', k, String(v));

export const luong = () => cauHinh().crm.luong;
export const giaiDoanCua = (ma) => luong().find((g) => g.ma === ma) || luong()[0];

export function chuanSdt(s) {
  const n = String(s || '').replace(/[^\d+]/g, '').replace(/^\+?84(?=\d{9}$)/, '0');
  return /^0\d{9}$/.test(n) ? n : '';
}
export const timSdt = (chu) => { const m = /(?:\+?84|0)(?:[\s.-]?\d){9}(?!\d)/.exec(chu || ''); return m ? chuanSdt(m[0]) : ''; };
export function chuanNgay(s) {
  const t = String(s || '').trim();
  if (!t) return '';
  const a = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
  const b = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t);
  const [y, m, d] = a ? [a[1], a[2], a[3]] : b ? [b[3], b[2], b[1]] : [];
  const n = new Date(Number(y), Number(m) - 1, Number(d));
  if (!y || Number(y) < 1900 || n > new Date() || n.getMonth() !== Number(m) - 1 || n.getDate() !== Number(d)) throw loiNhap('Ngày sinh chưa đúng. Viết theo dạng 20/10/1990.');
  return ngayMay(n);
}
const chuanGioi = (v) => { const t = boDau(String(v || '')).trim(); return ['nam', 'anh', 'ong', 'male'].includes(t) ? 'nam' : ['nu', 'chi', 'ba', 'co', 'female'].includes(t) ? 'nu' : ''; };

export const xungHoCua = (k) => k.xungHo || { nam: 'anh', nu: 'chị' }[k.gioiTinh] || 'anh/chị';
/** Tên để gọi: "Nguyễn Văn Minh" thành "Minh". Người bán sửa được khi tên Zalo là tên shop hay biệt danh. */
export function tenGoiCua(k) {
  if (k.tenGoi) return k.tenGoi;
  const t = k.ten.replace(/\([^)]*\)/g, ' ').replace(/^(anh|chị|cô|chú|bác|em|mr|ms|mrs)\.?\s+/i, '').replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/);
  // "Phạm Ngọc Anh" gọi là "Ngọc Anh", vì "chị Anh" dễ lẫn với cách xưng hô.
  if (t.length > 2 && t.at(-1) === 'Anh') return t.slice(-2).join(' ');
  return t.at(-1) || k.ten;
}

export const layKhach = (so) => { const k = lay('SELECT * FROM khach WHERE so=?', Number(so) || 0); if (!k) throw loiNhap('Không thấy khách này.'); return k; };
export const khachCuaCuoc = (id) => lay('SELECT * FROM khach WHERE cuoc=?', id);
export const ghiKhach = (so, loai, chu, luc = Date.now()) => chay('INSERT INTO khachGhi(khach,luc,loai,chu) VALUES(?,?,?,?)', so, luc, loai, mot(chu, 2000));

export function kiemCuoc(id, tru = null) {
  const c = lay('SELECT * FROM cuoc WHERE id=?', id);
  if (!c || c.id === 'web') throw loiNhap('Không thấy cuộc trò chuyện này.');
  if (id === cauHinh().bot.chuId) throw loiNhap('Đây là cuộc nhắn của chủ bot, không phải khách.');
  const k = khachCuaCuoc(id);
  if (k && k.so !== tru?.khach) throw loiNhap(`Cuộc này đang gắn với khách "${k.ten}".`);
  const d = lay('SELECT so, ten FROM doiTac WHERE cuoc=?', id);
  if (d && d.so !== tru?.doiTac) throw loiNhap(`Cuộc này đang gắn với đối tác "${d.ten}".`);
  return c;
}

const COT = { ten: 100, tenGoi: 40, xungHo: 20, diaChi: 300, nguon: 60, nhan: 120, viecTiep: 300 };
function locTruong(b) {
  const m = {};
  for (const [c, dai] of Object.entries(COT)) if (c in b) m[c] = mot(b[c], dai);
  if ('ten' in m && !m.ten) throw loiNhap('Khách cần có tên.');
  if ('gioiTinh' in b) m.gioiTinh = chuanGioi(b.gioiTinh);
  if ('sdt' in b) { m.sdt = chuanSdt(b.sdt); if (String(b.sdt || '').trim() && !m.sdt) throw loiNhap('Số điện thoại chưa đúng, cần 10 số.'); }
  if ('ngaySinh' in b) m.ngaySinh = chuanNgay(b.ngaySinh);
  if ('khongNhan' in b) m.khongNhan = b.khongNhan ? 1 : 0;
  if ('nhietTay' in b) { if (b.nhietTay && !NHIET[b.nhietTay]) throw loiNhap('Mức nóng, ấm, lạnh không đúng.'); m.nhietTay = b.nhietTay || ''; }
  if ('hanLai' in b) m.hanLai = b.hanLai ? hanNgay(b.hanLai) : null;
  return m;
}
/** Hẹn theo ngày thì lấy mốc 9 giờ sáng ngày đó. */
export function hanNgay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 9);
  return d.getDate() === Number(m[3]) ? d.getTime() : null;
}
const suaCot = (so, m) => { for (const [c, v] of Object.entries(m)) chay(`UPDATE khach SET ${c}=? WHERE so=?`, v, so); };

export function themKhach(b) {
  const m = locTruong(b);
  if (!m.ten) throw loiNhap('Khách cần có tên.');
  if (m.sdt && lay('SELECT 1 x FROM khach WHERE sdt=?', m.sdt)) throw loiNhap(`Số ${m.sdt} đã có trong danh sách khách.`);
  const c = b.cuoc ? kiemCuoc(b.cuoc) : null;
  const bay = Date.now();
  const so = Number(chay('INSERT INTO khach(ten,cuoc,giaiDoan,lucGiaiDoan,taoLuc,canLai) VALUES(?,?,?,?,?,1)', m.ten, c?.id || null, luong()[0].ma, bay, bay).lastInsertRowid);
  suaCot(so, m);
  ghiKhach(so, 'he-thong', c ? 'Đưa vào danh sách khách từ cuộc nhắn Zalo.' : 'Thêm vào danh sách khách.');
  if (b.ghiChu) ghiKhach(so, 'ghi-chu', b.ghiChu);
  phat('khach', { khach: so });
  return layKhach(so);
}
export function suaKhach(so, b) {
  const k = layKhach(so);
  const m = locTruong(b);
  if (m.sdt && lay('SELECT 1 x FROM khach WHERE sdt=? AND so<>?', m.sdt, k.so)) throw loiNhap(`Số ${m.sdt} đang thuộc khách khác.`);
  if ('cuoc' in b) { m.cuoc = b.cuoc ? kiemCuoc(b.cuoc, { khach: k.so }).id : null; if (m.cuoc !== k.cuoc) { m.denTin = 0; m.canLai = 1; } }
  suaCot(k.so, m);
  if (b.giaiDoan && b.giaiDoan !== k.giaiDoan) doiGiaiDoan(k.so, b.giaiDoan, 'người bán chuyển', true);
  if (b.moKhoa) suaCot(k.so, { giaiDoanTay: 0 });
  if (b.boDeXuat) suaCot(k.so, { deXuat: '' });
  phat('khach', { khach: k.so });
  return layKhach(k.so);
}
/** Chỉ xóa khỏi sổ khách. Tin nhắn Zalo và nhật ký vẫn còn. */
export function xoaKhach(so) {
  const k = layKhach(so);
  if (lay("SELECT 1 x FROM baoGia WHERE khach=? AND trang IN ('da-gui','chot')", k.so)) throw loiNhap('Khách này đã có báo giá gửi đi nên không xóa được. Chuyển sang giai đoạn "Không mua" nếu không theo nữa.');
  for (const b of ['khachGhi', 'baoGia', 'chienDichTin', 'nhapDuyet']) chay(`DELETE FROM ${b} WHERE khach=?`, k.so);
  chay('DELETE FROM khach WHERE so=?', k.so);
  phat('khach');
}
export function doiGiaiDoan(so, ma, lyDo, tay = false) {
  const g = luong().find((x) => x.ma === ma);
  if (!g) throw loiNhap('Không có giai đoạn này.');
  const k = layKhach(so);
  if (k.giaiDoan === ma) return;
  suaCot(k.so, { giaiDoan: ma, giaiDoanTay: tay ? 1 : 0, lucGiaiDoan: Date.now(), hanLai: null, deXuat: '' });
  ghiKhach(k.so, 'giai-doan', `${giaiDoanCua(k.giaiDoan).ten} → ${g.ten}${lyDo ? `: ${lyDo}` : ''}`);
}
export function ghiNgoai(so, loai, chu) {
  const k = layKhach(so);
  if (!NGOAI[loai]) throw loiNhap('Loại ghi chú không đúng.');
  if (!mot(chu)) throw loiNhap('Chưa nhập nội dung.');
  ghiKhach(k.so, loai, chu);
  suaCot(k.so, { canLai: 1, loi: '' });
  phat('khach', { khach: k.so });
}

/** Nhập nhiều khách từ bảng Excel dán vào hoặc file CSV. Dòng đầu là tên cột. */
export function nhapKhach(chu) {
  const dong = tachBang(chu);
  const COT_NHAP = { ten: ['ten', 'ho ten', 'ho va ten', 'khach', 'khach hang', 'ten khach', 'ten khach hang'], sdt: ['sdt', 'so dien thoai', 'dien thoai', 'phone', 'zalo'], gioiTinh: ['gioi tinh', 'gioi'], ngaySinh: ['ngay sinh', 'sinh nhat'], diaChi: ['dia chi'], nguon: ['nguon'], nhan: ['nhan', 'nhom'], ghiChu: ['ghi chu', 'note'] };
  const dau = (dong[0] || []).map((o) => Object.keys(COT_NHAP).find((c) => COT_NHAP[c].includes(boDau(o).trim())));
  if (!dau.includes('ten')) throw loiNhap('Dòng đầu phải là tên cột và có cột "Tên". Ví dụ: Tên, Số điện thoại, Giới tính, Ngày sinh, Ghi chú.');
  const loi = [];
  let them = 0;
  for (const [i, o] of dong.slice(1, 2001).entries()) {
    const b = {};
    dau.forEach((c, j) => { if (c) b[c] = o[j] || ''; });
    if (!Object.values(b).some((v) => v.trim())) continue;
    if (/^\d{9}$/.test(b.sdt || '')) b.sdt = `0${b.sdt}`; // Excel hay nuốt số 0 đầu
    try { themKhach(b); them += 1; } catch (e) { loi.push(`Dòng ${i + 2}${b.ten ? ` (${mot(b.ten, 40)})` : ''}: ${e.message}`); }
  }
  return { them, loi };
}
export function tachBang(chu) {
  const s = chu.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const dau = s.split('\n', 1)[0];
  const cach = dau.includes('\t') ? '\t' : dau.split(';').length > dau.split(',').length ? ';' : ',';
  const ra = [];
  let o = '';
  let h = [];
  let trong = false;
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (trong) { if (c === '"') { if (s[i + 1] === '"') { o += '"'; i += 1; } else trong = false; } else o += c; }
    else if (c === '"' && !o) trong = true;
    else if (c === cach) { h.push(o.trim()); o = ''; }
    else if (c === '\n') { h.push(o.trim()); ra.push(h); h = []; o = ''; }
    else o += c;
  }
  if (o || h.length) { h.push(o.trim()); ra.push(h); }
  return ra;
}

/** Khách chưa gắn Zalo: đoán cuộc nhắn nào là của họ. Chỉ gợi ý, người bán bấm chọn. */
export function goiYCuoc(k) {
  const ranh = dsach("SELECT c.* FROM cuoc c WHERE c.loai='rieng' AND c.id<>? AND NOT EXISTS(SELECT 1 FROM khach k WHERE k.cuoc=c.id) AND NOT EXISTS(SELECT 1 FROM doiTac d WHERE d.cuoc=c.id) ORDER BY c.luc DESC LIMIT 1000", cauHinh().bot.chuId || '-');
  const ten = boDau(k.ten);
  const goi = boDau(tenGoiCua(k));
  return ranh.map((c) => {
    if (k.sdt && dsach("SELECT chu FROM tin WHERE cuoc=? AND vai='khach' AND chu GLOB '*[0-9][0-9][0-9]*'", c.id).some((t) => timSdt(t.chu) === k.sdt)) return { c, diem: 3, vi: 'Khách từng nhắn đúng số điện thoại này' };
    const t = boDau(c.ten);
    if (t && t === ten) return { c, diem: 2, vi: 'Trùng tên' };
    if (goi.length > 1 && t.split(/\s+/).includes(goi)) return { c, diem: 1, vi: 'Có tên gọi giống' };
    return null;
  }).filter(Boolean).sort((a, b) => b.diem - a.diem).slice(0, 5).map(({ c, vi }) => ({ id: c.id, ten: c.ten, luc: c.luc, tinCuoi: c.tinCuoi, vi }));
}

/* ---- ai đang chờ, ai tới hạn ---- */

const NHAC = /sao (chưa|không) (thấy )?(trả lời|rep|báo|gửi)|chưa (thấy )?(trả lời|rep|báo giá|gửi)|đâu rồi|còn (đó|đấy) không|nhắc lại|rep (mình|em|anh|chị|giúp)|hóng|lâu (thế|quá|vậy)|quên (mình|em|anh|chị) rồi/i;

/** Tin gửi hàng loạt không tính là đã trả lời. */
export function dangCho(cuoc) {
  if (!cuoc) return { cho: false, tin: [], di: 0, den: 0 };
  const di = lay("SELECT COALESCE(MAX(luc),0) n FROM tin WHERE cuoc=? AND vai<>'khach' AND loai<>'hang-loat'", cuoc).n;
  const tin = dsach("SELECT so, chu, luc FROM tin WHERE cuoc=? AND vai='khach' AND luc>? ORDER BY luc, so", cuoc, di);
  return { cho: tin.length > 0, tin, di, den: tin.at(-1)?.luc || lay("SELECT COALESCE(MAX(luc),0) n FROM tin WHERE cuoc=? AND vai='khach'", cuoc).n };
}

const docJ = (s) => { try { return JSON.parse(s) || {}; } catch { return {}; } };
export function hienKhach(k, bay = Date.now()) {
  const pt = docJ(k.phanTich);
  const c = dangCho(k.cuoc);
  const moi = c.tin.at(-1);
  // AI đã đọc tới tin cuối và thấy khách chỉ cảm ơn, đồng ý thì không cần trả lời nữa.
  const cho = c.cho && !(pt.canTraLoi === false && k.denTin >= moi.so);
  const dangNhac = cho && ((pt.dangNhac === true && k.denTin >= moi.so) || c.tin.some((t) => NHAC.test(t.chu)) || (c.tin.length > 1 && moi.luc - c.tin[0].luc > 30 * 60000));
  const g = giaiDoanCua(k.giaiDoan);
  const ngoai = lay("SELECT COALESCE(MAX(luc),0) n FROM khachGhi WHERE khach=? AND loai IN ('goi','gap')", k.so).n;
  const lienHe = Math.max(c.di, c.den, ngoai);
  const henRieng = k.hanLai && Math.max(c.di, ngoai) < k.hanLai - NGAY / 2 ? k.hanLai : null; // đã liên hệ đúng hẹn thì hẹn đó xong
  const han = cho ? null : henRieng || (g.nhacSau > 0 ? (lienHe || k.taoLuc) + g.nhacSau * NGAY : null);
  const chot = lay("SELECT COUNT(*) n, COALESCE(SUM(tong),0) tien FROM baoGia WHERE khach=? AND trang='chot'", k.so);
  const mo = lay("SELECT COALESCE(MAX(tong),0) tien FROM baoGia WHERE khach=? AND trang='da-gui'", k.so).tien;
  const { phanTich, ...con } = k;
  return {
    ...con, pt, goi: `${xungHoCua(k)} ${tenGoiCua(k)}`, giaiDoanTen: g.ten, loaiGiaiDoan: g.loai,
    nhietThat: g.loai === 'mo' ? k.nhietTay || k.nhiet : '', phanLoai: chot.n > 1 ? 'Thân thiết' : chot.n || g.loai === 'thang' ? 'Đã mua' : g.loai === 'thua' ? 'Không mua' : 'Tiềm năng',
    cho, choTu: cho ? c.tin[0].luc : null, cauCho: cho ? c.tin.slice(-3).map((t) => t.chu).join(' / ').slice(0, 300) : '', dangNhac,
    han, quaHan: Boolean(han && han <= bay), viecLuong: g.viec, lienHe, daMua: chot.tien, giaTriMo: mo,
    anh: k.cuoc ? lay('SELECT anh FROM cuoc WHERE id=?', k.cuoc)?.anh || '' : '',
  };
}
export const dsKhach = () => dsach('SELECT * FROM khach ORDER BY so DESC LIMIT 5000').map((k) => hienKhach(k));

const uuTien = (k, bay) => (k.dangNhac ? 1000 : 0) + (k.cho ? 500 + Math.min(48, (bay - k.choTu) / 3600000) * 3 : 0) + (k.quaHan ? 200 : 0) + (k.diem || 0) * 2;
/** Danh sách việc hôm nay, việc gấp lên trước. */
export function viecHomNay(ds = dsKhach(), bay = Date.now()) {
  return ds.filter((k) => k.cho || (k.quaHan && k.loaiGiaiDoan !== 'thua')).sort((a, b) => uuTien(b, bay) - uuTien(a, bay));
}
export function bangSale(bay = Date.now()) {
  const ds = dsKhach();
  const dau = new Date(bay).setHours(0, 0, 0, 0);
  const thang = new Date(new Date(bay).getFullYear(), new Date(bay).getMonth(), 1).getTime();
  const mo = ds.filter((k) => k.loaiGiaiDoan === 'mo');
  const nhanHomNay = ds.filter((k) => k.cuoc && lay("SELECT 1 x FROM tin WHERE cuoc=? AND vai='khach' AND luc>=? LIMIT 1", k.cuoc, dau));
  return {
    tong: ds.length, viec: viecHomNay(ds, bay).slice(0, 40),
    dem: {
      cho: ds.filter((k) => k.cho).length, nhac: ds.filter((k) => k.dangNhac).length, daTra: nhanHomNay.filter((k) => !k.cho).length, nhanHomNay: nhanHomNay.length,
      quaHan: ds.filter((k) => k.quaHan && k.loaiGiaiDoan !== 'thua').length, nong: mo.filter((k) => k.nhietThat === 'nong').length, am: mo.filter((k) => k.nhietThat === 'am').length, lanh: mo.filter((k) => k.nhietThat === 'lanh').length, chua: mo.filter((k) => !k.nhietThat).length,
      giaTriMo: mo.reduce((s, k) => s + k.giaTriMo, 0),
      doanhSo: lay("SELECT COALESCE(SUM(tong),0) n FROM baoGia WHERE trang='chot' AND lucChot>=?", thang).n, donChot: lay("SELECT COUNT(*) n FROM baoGia WHERE trang='chot' AND lucChot>=?", thang).n,
    },
    pheu: luong().map((g) => ({ ma: g.ma, ten: g.ten, loai: g.loai, n: ds.filter((k) => k.giaiDoan === g.ma).length, tien: ds.filter((k) => k.giaiDoan === g.ma).reduce((s, k) => s + (g.loai === 'thang' ? k.daMua : k.giaTriMo), 0) })),
    nongNhat: mo.filter((k) => k.diem).sort((a, b) => b.diem - a.diem).slice(0, 6),
    chuaVao: dsach("SELECT c.id, c.ten, c.anh, c.luc, c.tinCuoi FROM cuoc c WHERE c.loai='rieng' AND c.luc>0 AND c.id<>? AND NOT EXISTS(SELECT 1 FROM khach k WHERE k.cuoc=c.id) AND NOT EXISTS(SELECT 1 FROM doiTac d WHERE d.cuoc=c.id) ORDER BY c.luc DESC LIMIT 30", cauHinh().bot.chuId || '-'),
  };
}
/** Tóm tắt cho chủ hỏi trong Zalo, và cho tin nhắc buổi sáng. */
export function tomTatSale(n = 10) {
  const ds = viecHomNay().slice(0, n);
  return ds.map((k, i) => `${i + 1}. ${k.ten} (${k.giaiDoanTen}${k.nhietThat ? `, ${NHIET[k.nhietThat].toLowerCase()}` : ''}${k.diem ? `, ${k.diem} điểm` : ''}): ${k.dangNhac ? 'khách đang nhắc' : k.cho ? 'chờ trả lời' : 'tới hạn liên hệ lại'}. ${k.cho ? `Khách hỏi: ${mot(k.cauCho, 120)}` : mot(k.viecTiep || k.viecLuong, 160)}`).join('\n');
}

const THOI = /(đừng|không|ngừng|dừng|thôi|khỏi|bỏ)\s+(gửi|nhận|nhắn)\s+(tin|nữa|quảng cáo)|hủy nhận tin/i;
/** Gọi sau mỗi tin khách nhắn riêng. Chỉ làm việc bằng luật. */
export function theoTin(cuoc, tin) {
  let k = khachCuaCuoc(cuoc.id);
  if (!k && cauHinh().crm.tuThem && cuoc.loai === 'rieng' && cuoc.id !== cauHinh().bot.chuId && !lay('SELECT 1 x FROM doiTac WHERE cuoc=?', cuoc.id)) {
    k = themKhach({ ten: cuoc.ten || tin.ten || 'Khách mới', cuoc: cuoc.id, nguon: 'Nhắn Zalo' });
  }
  if (!k) return;
  const sdt = !k.sdt && cuoc.loai === 'rieng' && timSdt(tin.chu);
  if (sdt && !lay('SELECT 1 x FROM khach WHERE sdt=?', sdt)) {
    suaCot(k.so, { sdt });
    ghiKhach(k.so, 'he-thong', `Khách để lại số điện thoại ${sdt}.`);
    suKien('tot', `Khách "${k.ten}" vừa để lại số điện thoại.`);
  }
  if (!k.khongNhan && THOI.test(tin.chu)) {
    suaCot(k.so, { khongNhan: 1 });
    ghiKhach(k.so, 'he-thong', 'Khách nhắn không muốn nhận tin. Đã bỏ khỏi mọi lần gửi theo nhóm.');
  }
  phat('khach', { khach: k.so });
}

/** Ghi hồ sơ khách vào kho Obsidian, cạnh nhật ký chat của khách. */
export function vietKhach(so) {
  const k = hienKhach(layKhach(so));
  const cuoc = k.cuoc && lay('SELECT * FROM cuoc WHERE id=?', k.cuoc);
  const noi = cuoc && noiGhi(cuoc);
  if (!noi) return;
  const p = k.pt;
  const ghi = dsach('SELECT * FROM khachGhi WHERE khach=? ORDER BY luc DESC LIMIT 40', k.so);
  fs.writeFileSync(path.join(noi, 'Khach hang.md'), `---\nnguon: zalo\ncap_nhat: ${ngayMay()} ${gioMay()}\ngiai_doan: ${JSON.stringify(k.giaiDoanTen)}\ndiem: ${k.diem ?? ''}\n---\n\n# Khách ${k.ten}\n\n> Bot tự viết lại file này. Muốn sửa thì vào trang Khách hàng.\n\n${[
    `- Phân loại: ${k.phanLoai}${k.nhietThat ? `, ${NHIET[k.nhietThat].toLowerCase()}` : ''}`, p.tomTat && `- Đang trao đổi tới: ${p.tomTat}`,
    p.nhuCau?.length && `- Nhu cầu: ${p.nhuCau.join('; ')}`, p.banKhoan?.length && `- Còn băn khoăn: ${p.banKhoan.join('; ')}`, k.viecTiep && `- Việc tiếp theo: ${k.viecTiep}`,
  ].filter(Boolean).join('\n')}\n\n## Dòng thời gian\n${ghi.map((g) => `- ${ngayMay(new Date(g.luc))} ${gioMay(new Date(g.luc))}: ${g.chu}`).join('\n')}\n`);
}
export const dsGhiNgoai = (so) => dsach("SELECT * FROM khachGhi WHERE khach=? AND loai IN ('ghi-chu','goi','gap') ORDER BY luc DESC LIMIT 30", so).reverse()
  .map((g) => `[${ngayMay(new Date(g.luc))} ${gioMay(new Date(g.luc))}] ${NGOAI[g.loai]}: ${g.chu}`).join('\n');
