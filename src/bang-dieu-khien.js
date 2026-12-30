// Số liệu cho trang chủ: so với kỳ trước, đồ thị theo thời gian. Tất cả do máy đếm từ sổ tin, không gọi AI.
import { lanTraLoi } from './bao-cao.js';
import { bangSale, dangCho, dsKhach, loiNhap, luong, NGAY } from './crm.js';
import { donToiHan } from './don-hang.js';
import { tyLeDat } from './duyet.js';
import { dsach, lay } from './so-tin.js';

const PHUT5 = 5 * 60000;
/** Khoảng thời gian của một kỳ. lui = 0 là kỳ này, 1 là kỳ trước. */
export function khoang(ky, lui = 0, bay = new Date()) {
  const [y, m, d] = [bay.getFullYear(), bay.getMonth(), bay.getDate()];
  if (ky === 'ngay') return { tu: new Date(y, m, d - lui), den: new Date(y, m, d - lui + 1), o: Array.from({ length: 24 }, (_, h) => ({ tu: new Date(y, m, d - lui, h), den: new Date(y, m, d - lui, h + 1), nhan: `${h}h` })) };
  if (ky === 'tuan') { const t2 = d - ((bay.getDay() + 6) % 7) - 7 * lui; return { tu: new Date(y, m, t2), den: new Date(y, m, t2 + 7), o: Array.from({ length: 7 }, (_, i) => ({ tu: new Date(y, m, t2 + i), den: new Date(y, m, t2 + i + 1), nhan: i === 6 ? 'CN' : `T${i + 2}` })) }; }
  if (ky === 'thang') { const n = new Date(y, m - lui + 1, 0).getDate(); return { tu: new Date(y, m - lui, 1), den: new Date(y, m - lui + 1, 1), o: Array.from({ length: n }, (_, i) => ({ tu: new Date(y, m - lui, i + 1), den: new Date(y, m - lui, i + 2), nhan: `${i + 1}` })) }; }
  throw loiNhap('Chọn ngày, tuần hoặc tháng.');
}

export function bangDieuKhien(ky = 'thang', lui = 0) {
  const k = khoang(ky, lui);
  const truoc = khoang(ky, lui + 1);
  const ds = dsKhach().filter((x) => x.cuoc);
  // Mỗi lượt khách nhắn: trả lời trong 5 phút, trả lời muộn, hoặc còn đang chờ.
  const luot = (r) => ds.flatMap((x) => {
    const xong = lanTraLoi(x.cuoc, r.tu.getTime()).filter((l) => l.luc < r.den.getTime()).map((l) => ({ luc: l.luc, loai: l.ms <= PHUT5 ? 'nhanh' : 'muon' }));
    const c = x.cho ? dangCho(x.cuoc).tin[0].luc : null;
    return c && c >= r.tu.getTime() && c < r.den.getTime() ? [...xong.filter((l) => l.luc < c), { luc: c, loai: 'cho' }] : xong;
  });
  const nay = luot(k);
  const cu = luot(truoc);
  const tien = (r) => dsach("SELECT lucChot luc, tong FROM baoGia WHERE trang='chot' AND lucChot>=? AND lucChot<?", r.tu.getTime(), r.den.getTime());
  const guiBg = (r) => dsach("SELECT lucGui luc, tong FROM baoGia WHERE lucGui>=? AND lucGui<? AND trang<>'nhap'", r.tu.getTime(), r.den.getTime());
  const moi = (r) => dsach('SELECT taoLuc luc FROM khach WHERE taoLuc>=? AND taoLuc<?', r.tu.getTime(), r.den.getTime());
  const cot = (a, f = (x) => x.length) => k.o.map((o) => f(a.filter((x) => x.luc >= o.tu.getTime() && x.luc < o.den.getTime())));
  const cong = (a) => a.reduce((s, x) => s + x.tong, 0);
  const [t1, t0, b1, m1, m0] = [tien(k), tien(truoc), guiBg(k), moi(k), moi(truoc)];
  const nhanh = (a) => (a.length ? Math.round((a.filter((x) => x.loai === 'nhanh').length * 100) / a.length) : null);
  const s = bangSale();
  const dat = tyLeDat(k.tu.getTime(), k.den.getTime());
  return {
    ky, lui, tu: k.tu.getTime(), den: k.den.getTime() - 1, nhan: k.o.map((o) => o.nhan), hienTai: k.o.findIndex((o) => Date.now() >= o.tu && Date.now() < o.den),
    so: {
      luot: { n: nay.length, truoc: cu.length, cot: cot(nay) }, doanhSo: { n: cong(t1), don: t1.length, truoc: cong(t0), cot: cot(t1, cong) }, moi: { n: m1.length, truoc: m0.length, cot: cot(m1) },
    },
    traLoi: { nhanh: nhanh(nay), truoc: nhanh(cu), dem: Object.fromEntries(['nhanh', 'muon', 'cho'].map((l) => [l, nay.filter((x) => x.loai === l).length])), cot: ['nhanh', 'muon', 'cho'].map((l) => cot(nay.filter((x) => x.loai === l))) },
    tien: { chot: cot(t1, cong), gui: cot(b1, cong) }, dat: { ...dat, truoc: tyLeDat(truoc.tu.getTime(), truoc.den.getTime()) },
    ai: { luot: lay('SELECT COUNT(*) n FROM luot WHERE luc>=? AND luc<?', k.tu.getTime(), k.den.getTime()).n },
    khach: s.dem, tongKhach: s.tong, pheu: s.pheu, viec: s.viec, nongNhat: s.nongNhat, chuaVao: s.chuaVao, luong: luong(),
    don: donToiHan().map((d) => ({ so: d.so, ma: d.ma, ten: d.tenKhach, viec: d.viec })), coLichSu: lay('SELECT MIN(luc) n FROM tin').n < k.tu.getTime() - NGAY,
  };
}
