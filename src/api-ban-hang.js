// API của phần Bán hàng: khách, kho, báo giá, gửi tin theo nhóm, ngày lễ, đối tác.
import { dsBaoGia, doiTrangBaoGia, dsSanPham, guiBaoGia, layBaoGia, luuBaoGia, luuSanPham, nhapKho, soanBaoGia, thieuHang, tinBaoGia } from './ban-hang.js';
import { bangSale, chuanSdt, dsKhach, ghiNgoai, goiYCuoc, hienKhach, kiemCuoc, layKhach, loiNhap, luong, mot, nhapKhach, suaKhach, themKhach, xoaKhach } from './crm.js';
import { aiCaNhan, aiVietMau, daGuiHomNay, dsChienDich, dsNgayLe, layChienDich, lenhChienDich, luuNgayLe, soatNgayLe, suaTin, taoChienDich, vuongGi, xemLoc } from './chien-dich.js';
import { baoCao, docCauHoi, docLyDoMat, ghiLyDo, LY_DO } from './bao-cao.js';
import { bangDieuKhien } from './bang-dieu-khien.js';
import { dsHop, giaoViec, hopNgay, layHop } from './hop-sale.js';
import { cauHinh, luuCauHinh } from './cau-hinh.js';
import { docDoiTac, dsDoiTac, luuDoiTac, luuGia, soSanhGia, xemDoiTac, xinGia, xoaDoiTac } from './doi-tac.js';
import { boThu, coTaiKhoan, donCuaKhach, donToiHan, dsDon, goiYCoc, guiBaoHanh, guiQR, huyDon, layDon, suaDon, thongTinCk, thuTien, tinCk } from './don-hang.js';
import { duyetTin, hangDuyet, soanNhap, xemDuyet } from './duyet.js';
import { bangQR, NGAN_HANG } from './qr.js';
import { dangPhanTich, phanTich, vietTin } from './phan-tich.js';
import { chay, coCuoc, dsach, lay, phat, tinGanNhat } from './so-tin.js';
import { thanSo } from './than-so.js';
import { nhanTin } from './tro-ly.js';
import { timZalo } from './zalo.js';

export const LA_MAU = process.env.BOT_MAU === '1'; // chế độ mẫu cho buổi học: đóng vai khách, tin không ra Zalo thật
const chu = (v, max = 5000) => { if (typeof v !== 'string') throw loiNhap('Dữ liệu gửi lên không đúng.'); return v.slice(0, max); };
const so = (v, a, b, ten) => { const n = Number(v); if (!Number.isFinite(n) || n < a || n > b) throw loiNhap(`${ten} phải từ ${a} tới ${b}.`); return Math.round(n); };
const gio = (v) => { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) throw loiNhap('Giờ chưa đúng.'); return v; };
const motKhach = (id) => {
  const k = hienKhach(layKhach(id));
  return {
    khach: { ...k, dangDoc: dangPhanTich(k.so) }, ghi: dsach('SELECT * FROM khachGhi WHERE khach=? ORDER BY luc DESC, so DESC LIMIT 200', k.so), baoGia: dsBaoGia(k.so), don: donCuaKhach(k.so),
    tin: k.cuoc ? tinGanNhat(k.cuoc, 60) : [], cuoc: k.cuoc ? lay('SELECT * FROM cuoc WHERE id=?', k.cuoc) : null,
    thanSo: thanSo(k.ngaySinh, k.ten), goiY: k.cuoc ? [] : goiYCuoc(k), sanPham: k.pt.sanPham?.map((m) => lay('SELECT ma, ten, gia, ton, anh FROM sanPham WHERE ma=?', m)).filter(Boolean) || [],
  };
};
const caiDat = () => ({ nganHang: NGAN_HANG, crm: cauHinh().crm, congTy: cauHinh().congTy, gui: cauHinh().gui });

export const API_BAN_HANG = {
  'GET /api/sale': () => ({ ...bangSale(), coKho: dsSanPham().length, don: donToiHan().map((d) => ({ so: d.so, ma: d.ma, ten: d.tenKhach, viec: d.viec })) }),
  'GET /api/bang': (q) => bangDieuKhien(q.get('ky') || 'thang', so(q.get('lui') || 0, 0, 400, 'Kỳ')),
  'GET /api/hop': () => ({ ds: dsHop() }),
  'GET /api/hop/mot': (q) => layHop(q.get('so')),
  'POST /api/hop': async (q, b) => ({ so: (await hopNgay(chu(b.ngay, 10))).so }),
  'POST /api/hop/giao': (q, b) => ({ n: giaoViec(b.so, b.viec) }),
  'GET /api/khach': () => ({ ds: dsKhach(), luong: luong() }),
  'GET /api/khach/mot': (q) => motKhach(q.get('so')),
  'POST /api/khach': (q, b) => ({ so: (b.so ? suaKhach(b.so, b) : themKhach(b)).so }),
  'POST /api/khach/xoa': (q, b) => { xoaKhach(b.so); return { xong: true }; },
  'POST /api/khach/ghi': (q, b) => { ghiNgoai(b.so, b.loai, chu(b.chu, 2000)); return { xong: true }; },
  'POST /api/khach/nhap': (q, b) => nhapKhach(chu(b.chu, 900000)),
  'POST /api/khach/phan-tich': async (q, b) => { await phanTich(layKhach(b.so).so); return { xong: true }; },
  'POST /api/khach/viet-tin': async (q, b) => ({ tin: await vietTin(b.so, chu(b.yeuCau, 1000)) }),
  'POST /api/khach/tim-zalo': async (q, b) => {
    const k = layKhach(b.so);
    const sdt = chuanSdt(k.sdt);
    if (!sdt) throw loiNhap('Nhập số điện thoại cho khách trước.');
    const z = await timZalo(sdt);
    if (!b.dongY) return z;
    coCuoc({ id: z.id, loai: 'rieng', ten: z.ten, anh: z.anh });
    suaKhach(k.so, { cuoc: z.id });
    return z;
  },

  'GET /api/duyet': () => xemDuyet(),
  'POST /api/duyet/soan': async () => ({ n: await soanNhap() }),
  'POST /api/duyet': async (q, b) => { await duyetTin(b.so, b.viec, typeof b.chu === 'string' ? b.chu : '', b.denTin); return { xong: true }; },
  'GET /api/duyet/dem': () => ({ n: hangDuyet().length }),

  'GET /api/don-hang': () => ({ ds: dsDon(), coTk: coTaiKhoan() }),
  'GET /api/don-hang/mot': (q) => { const d = layDon(q.get('so')); return { ...d, coTk: coTaiKhoan(), coc: d.con ? goiYCoc(d) : 0 }; },
  'POST /api/don-hang': (q, b) => { suaDon(b.so, b); return { xong: true }; },
  'POST /api/don-hang/thu': (q, b) => { if (b.bo) boThu(b.bo); else thuTien(b.so, b.soTien, typeof b.ghiChu === 'string' ? b.ghiChu : ''); return { xong: true }; },
  'POST /api/don-hang/huy': (q, b) => { huyDon(b.so, typeof b.lyDo === 'string' ? b.lyDo : ''); return { xong: true }; },
  'POST /api/don-hang/qr': async (q, b) => { if (b.gui) { await guiQR(b.so, b.soTien); return { xong: true }; } const t = thongTinCk(b.so, b.soTien); return { soTien: t.soTien, noiDung: t.noiDung, nganHang: t.nganHang, soTk: t.soTk, chuTk: t.chuTk, tin: tinCk(t), bang: bangQR(t.chuoi).map((h) => h.map(Number).join('')) }; },
  'POST /api/don-hang/bao-hanh': async (q, b) => { await guiBaoHanh(b.so); return { xong: true }; },

  'GET /api/bao-cao': (q) => ({ ...baoCao(so(q.get('ngay') || 30, 1, 730, 'Số ngày')), LY_DO }),
  'POST /api/bao-cao/ly-do': (q, b) => { ghiLyDo(b.so, b.lyDo, typeof b.chu === 'string' ? b.chu : ''); return { xong: true }; },
  'POST /api/bao-cao/doc': async (q, b) => ({ mat: b.viec === 'hoi' ? 0 : await docLyDoMat(), nhom: b.viec === 'mat' ? 0 : await docCauHoi(so(b.ngay || 30, 1, 730, 'Số ngày')) }),

  'GET /api/kho': () => ({ ds: dsSanPham(true) }),
  'POST /api/kho': (q, b) => luuSanPham(b),
  'POST /api/kho/nhap': (q, b) => nhapKho(chu(b.chu, 900000)),
  'GET /api/bao-gia': () => ({ ds: dsBaoGia(), khach: dsach('SELECT so, ten, cuoc FROM khach ORDER BY ten') }),
  'GET /api/bao-gia/mot': (q) => { const b = layBaoGia(q.get('so')); return { ...b, tin: tinBaoGia(b), thieu: thieuHang(b) }; },
  'POST /api/bao-gia': (q, b) => luuBaoGia(b),
  'POST /api/bao-gia/ai': (q, b) => soanBaoGia(b.khach, typeof b.yeuCau === 'string' ? b.yeuCau : ''),
  'POST /api/bao-gia/gui': (q, b) => guiBaoGia(b.so, { kemTep: b.kemTep !== false, chu: typeof b.chu === 'string' ? b.chu : '' }),
  'POST /api/bao-gia/trang': (q, b) => doiTrangBaoGia(b.so, b.trang),

  'GET /api/chien-dich': () => ({ ds: dsChienDich(), homNay: daGuiHomNay(), vuong: vuongGi(), gui: cauHinh().gui, luong: luong() }),
  'GET /api/chien-dich/mot': (q) => ({ ...layChienDich(q.get('so')), vuong: vuongGi() }),
  'POST /api/chien-dich/loc': (q, b) => xemLoc(b),
  'POST /api/chien-dich': (q, b) => { const c = taoChienDich({ ten: b.ten, mau: b.mau, loc: b.loc, tep: b.tep }); return { so: c.so }; },
  'POST /api/chien-dich/tin': (q, b) => { suaTin(b.so, b); return { xong: true }; },
  'POST /api/chien-dich/lenh': (q, b) => { lenhChienDich(b.so, b.viec, { lucGui: b.lucGui }); return { xong: true }; },
  'POST /api/chien-dich/ai-mau': (q, b) => aiVietMau(chu(b.yeuCau, 1000), b.gioi),
  'POST /api/chien-dich/ai-rieng': async (q, b) => ({ doi: await aiCaNhan(b.so) }),
  'GET /api/ngay-le': () => dsNgayLe(),
  'POST /api/ngay-le': (q, b) => { luuNgayLe(b); return { xong: true }; },

  'GET /api/doi-tac': () => ({ ds: dsDoiTac(), soSanh: soSanhGia() }),
  'GET /api/doi-tac/mot': (q) => { const d = xemDoiTac(q.get('so')); return { ...d, tin: d.cuoc ? tinGanNhat(d.cuoc, 60) : [] }; },
  'POST /api/doi-tac': (q, b) => { if (b.xoa) { xoaDoiTac(b.xoa); return { xong: true }; } return luuDoiTac(b); },
  'POST /api/doi-tac/gia': (q, b) => { luuGia(b); return { xong: true }; },
  'POST /api/doi-tac/doc': async (q, b) => ({ them: (await docDoiTac(b.so)).them }),
  'POST /api/doi-tac/xin-gia': async (q, b) => ({ tin: await xinGia(b.so, chu(b.yeuCau, 1000)) }),

  'GET /api/ban-hang/cai-dat': caiDat,
  'POST /api/ban-hang/cai-dat': (q, b) => {
    const m = {};
    if (b.crm) {
      const c = {};
      for (const o of ['tuThem', 'tuPhanTich', 'tuGuiBaoGia', 'nhacSang', 'soanSang', 'tuHop']) if (o in b.crm) c[o] = b.crm[o] === true;
      if ('gioNhac' in b.crm) c.gioNhac = gio(b.crm.gioNhac);
      if (b.crm.luong) {
        const cu = luong();
        if (!Array.isArray(b.crm.luong) || b.crm.luong.length < 2 || b.crm.luong.length > 15) throw loiNhap('Luồng cần từ 2 tới 15 giai đoạn.');
        c.luong = b.crm.luong.map((g, i) => {
          const ten = mot(g.ten, 40);
          if (!ten) throw loiNhap('Mỗi giai đoạn cần có tên.');
          const goc = cu.find((x) => x.ma === g.ma);
          return { ma: goc ? goc.ma : `gd-${Date.now().toString(36)}-${i}`, ten, loai: goc ? goc.loai : 'mo', nhacSau: so(g.nhacSau, 0, 365, 'Số ngày nhắc'), moTa: mot(g.moTa, 300), viec: mot(g.viec, 300) };
        });
        const mat = cu.find((g) => !c.luong.some((x) => x.ma === g.ma) && lay('SELECT 1 x FROM khach WHERE giaiDoan=?', g.ma));
        if (mat) throw loiNhap(`Còn khách ở giai đoạn "${mat.ten}". Chuyển họ sang giai đoạn khác rồi mới bỏ.`);
        if (c.luong[0].loai !== 'mo' || !c.luong.some((g) => g.loai === 'thang') || !c.luong.some((g) => g.loai === 'thua')) throw loiNhap('Luồng phải bắt đầu bằng giai đoạn đang theo, và có giai đoạn chốt đơn, giai đoạn không mua.');
      }
      m.crm = c;
    }
    if (b.congTy) {
      m.congTy = {};
      for (const [c, dai] of [['ten', 100], ['sdt', 40], ['diaChi', 200], ['web', 100]]) if (c in b.congTy) m.congTy[c] = mot(b.congTy[c], dai);
      if ('dieuKhoan' in b.congTy) m.congTy.dieuKhoan = chu(b.congTy.dieuKhoan, 1500).trim();
      if ('hanBaoGia' in b.congTy) m.congTy.hanBaoGia = so(b.congTy.hanBaoGia, 1, 365, 'Hạn báo giá');
      if ('phanCoc' in b.congTy) m.congTy.phanCoc = so(b.congTy.phanCoc, 0, 100, 'Phần trăm cọc');
      if ('baoDuong' in b.congTy) m.congTy.baoDuong = so(b.congTy.baoDuong, 0, 60, 'Số tháng nhắc bảo dưỡng');
      if ('nganHang' in b.congTy) {
        const nh = mot(b.congTy.nganHang, 10);
        const tk = String(b.congTy.soTk || '').replace(/[\s.-]/g, '');
        const chuTk = mot(b.congTy.chuTk, 80);
        if (nh || tk || chuTk) {
          if (!NGAN_HANG[nh]) throw loiNhap('Chọn ngân hàng nhận tiền.');
          if (!/^[A-Za-z0-9]{4,19}$/.test(tk)) throw loiNhap('Số tài khoản chưa đúng.');
          if (!chuTk) throw loiNhap('Điền tên chủ tài khoản.');
        }
        Object.assign(m.congTy, { nganHang: nh, soTk: tk, chuTk });
      }
      if (m.congTy.ten === '') throw loiNhap('Điền tên cửa hàng, công ty.');
    }
    if (b.gui) {
      const g = { cachTu: so(b.gui.cachTu, 20, 3600, 'Khoảng cách'), cachDen: so(b.gui.cachDen, 20, 3600, 'Khoảng cách'), moiNgay: so(b.gui.moiNgay, 1, 200, 'Số tin mỗi ngày'), tuGio: gio(b.gui.tuGio), denGio: gio(b.gui.denGio) };
      if (g.cachDen < g.cachTu) throw loiNhap('Khoảng cách lớn nhất phải bằng hoặc hơn khoảng nhỏ nhất.');
      if (g.denGio <= g.tuGio) throw loiNhap('Giờ kết thúc phải sau giờ bắt đầu.');
      m.gui = g;
    }
    luuCauHinh(m);
    phat('cau-hinh');
    return caiDat();
  },

  ...(LA_MAU ? {
    'POST /api/mau/khach-nhan': async (q, b) => {
      const c = lay('SELECT * FROM cuoc WHERE id=?', chu(b.cuoc, 60));
      if (!c) throw loiNhap('Không thấy cuộc này.');
      const nd = chu(b.chu, 2000).trim();
      if (!nd) throw loiNhap('Chưa nhập nội dung.');
      const nguoi = c.loai === 'nhom' ? 'mau-khach' : c.id;
      chay('UPDATE cuoc SET nghiDen=0 WHERE id=?', c.id);
      await nhanTin({ cuoc: c.id, maTin: `mau-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, nguoi, ten: c.ten, cuaMinh: false, loai: 'chu', chu: nd, cauHoi: nd, nhacBot: c.loai === 'nhom', luc: Date.now() });
      return { xong: true };
    },
    'POST /api/mau/khach-moi': (q, b) => {
      const ten = mot(b.ten, 60) || 'Khách mới';
      const id = `mau-${Date.now()}`;
      coCuoc({ id, loai: 'rieng', ten });
      if (kiemCuoc(id)) return { so: themKhach({ ten, cuoc: id, nguon: 'Đóng vai trong buổi học' }).so };
      return {};
    },
    'POST /api/mau/thu-le': (q, b) => {
      const le = dsNgayLe().find((x) => x.ma === b.ma);
      if (!le?.toi) throw loiNhap('Không tính được ngày tới của dịp này.');
      const cu = lay('SELECT bat, lanCuoi FROM ngayLe WHERE ma=?', le.ma);
      const khac = dsach('SELECT ma FROM ngayLe WHERE bat=1 AND ma<>?', le.ma);
      for (const x of khac) chay('UPDATE ngayLe SET bat=0 WHERE ma=?', x.ma);
      chay("UPDATE ngayLe SET bat=1, lanCuoi='' WHERE ma=?", le.ma);
      let ds;
      try { ds = soatNgayLe(new Date(`${le.toi}T${le.gio}:30`).getTime()); } finally {
        chay('UPDATE ngayLe SET bat=?, lanCuoi=? WHERE ma=?', cu.bat, cu.lanCuoi, le.ma);
        for (const x of khac) chay('UPDATE ngayLe SET bat=1 WHERE ma=?', x.ma);
      }
      if (!ds.length) throw loiNhap('Chưa có khách nào nhận được tin của dịp này.');
      return { so: ds[0] };
    },
  } : {}),
};
