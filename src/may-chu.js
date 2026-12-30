// Trang quản trị: máy chủ web nhỏ, chỉ mở trên chính máy này (127.0.0.1).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { moCuaSo, tenAI, trangThaiAI } from './ai.js';
import { duongGhiChu, khoTrenMay, napKho, tenAnToan, THU_MUC_CHAT, thuMucCap1, tim } from './bo-nao.js';
import { cauHinh, DU_LIEU, GOC, luuCauHinh } from './cau-hinh.js';
import { chayHen } from './hen-gio.js';
import { chay, dsach, khiCoThayDoi, lay, phat, suKien } from './so-tin.js';
import { guiVaGhi } from './gui.js';
import { traLoiHo } from './hanh-dong.js';
import { capNhatHoSo, danVeCuoc, layHoSo, nguoiTrong } from './ho-so.js';
import { docLaiTep, docTaiLieu } from './tai-lieu.js';
import { chatThu, cheDoCua, docLai } from './tro-ly.js';
import { API_BAN_HANG, LA_MAU } from './api-ban-hang.js';
import { htmlBaoHanh, pdfBaoHanh } from './don-hang.js';
import { hangDuyet } from './duyet.js';
import { htmlBaoGia, layBaoGia, pdfBaoGia } from './ban-hang.js';
import { luuTep } from './chien-dich.js';
import { moMau } from './mo-mau.js';
import { bangSale, khachCuaCuoc } from './crm.js';
import { dangXuat, dongBoNhom, noiLai, quetQR, trangThaiZalo } from './zalo.js';

const LOAI = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };
const loi400 = (chu) => Object.assign(new Error(chu), { ma: 400 });
const chuoi = (v, max = 5000) => { if (typeof v !== 'string') throw loi400('Dữ liệu gửi lên không đúng.'); return v.slice(0, max); };
const trongDs = (v, ds) => { if (!ds.includes(v)) throw loi400('Lựa chọn không hợp lệ.'); return v; };
const soTrong = (v, a, b) => { const n = Math.round(Number(v)); if (!(n >= a && n <= b)) throw loi400(`Số phải nằm trong khoảng ${a} đến ${b}.`); return n; };
const CHE_DO = ['nghe', 'tag', 'luon'];
const hienCuoc = (c) => ({ ...c, cheDoThat: c.loai === 'web' ? 'luon' : cheDoCua(c) });
const layCuoc = (id) => { const c = lay('SELECT * FROM cuoc WHERE id=?', id); if (!c) throw loi400('Không thấy cuộc trò chuyện này.'); return c; };
const anKhoa = () => { const c = structuredClone(cauHinh()); c.ai.coKhoa = Boolean(c.ai.apiKey); delete c.ai.apiKey; return c; };
const dauNgay = () => new Date().setHours(0, 0, 0, 0);

const API = {
  ...API_BAN_HANG,
  'GET /api/chung': async () => {
    const kho = napKho();
    return {
      zalo: trangThaiZalo(), ai: { ...(await trangThaiAI()), ten: tenAI() }, cauHinh: anKhoa(),
      kho: { soTep: kho.tep.length, soDoan: kho.doan.length, coThuMuc: Boolean(thuMucCap1()), laMau: cauHinh().boNao.duongDan === path.join(GOC, 'bo-nao-mau') },
      canHoi: lay("SELECT COUNT(*) n FROM canHoi WHERE trang='cho'").n, chuTen: lay('SELECT ten FROM lienHe WHERE id=?', cauHinh().bot.chuId)?.ten || '',
      chuaDoc: lay("SELECT COALESCE(SUM(chuaDoc),0) n FROM cuoc WHERE id<>'web'").n, duLieu: DU_LIEU, mau: LA_MAU, canCham: bangSale().viec.length, canDuyet: hangDuyet().length, soKhach: lay('SELECT COUNT(*) n FROM khach').n,
    };
  },
  'POST /api/mo-mau': () => { if (LA_MAU) throw loi400('Bạn đang ở cửa hàng mẫu rồi.'); return moMau(); },
  'GET /api/tong-quan': (q) => {
    const ngay = soTrong(q.get('ngay') || 7, 1, 90);
    const tu = dauNgay() - (ngay - 1) * 86400000;
    const dem = (sql, ...t) => lay(sql, ...t).n;
    return {
      homNay: {
        khach: dem("SELECT COUNT(*) n FROM tin WHERE vai='khach' AND cuoc<>'web' AND luc>=?", dauNgay()),
        bot: dem("SELECT COUNT(*) n FROM tin WHERE vai='bot' AND cuoc<>'web' AND luc>=?", dauNgay()),
        ai: dem('SELECT COUNT(*) n FROM luot WHERE luc>=?', dauNgay()),
        loi: dem("SELECT COUNT(*) n FROM luot WHERE loi<>'' AND luc>=?", dauNgay()),
      },
      tong: { tin: dem("SELECT COUNT(*) n FROM tin WHERE cuoc<>'web'"), lienHe: dem('SELECT COUNT(*) n FROM lienHe'), nhom: dem("SELECT COUNT(*) n FROM cuoc WHERE loai='nhom'"), hen: dem('SELECT COUNT(*) n FROM hen WHERE bat=1') },
      giay: Math.round((lay("SELECT AVG(ms) n FROM luot WHERE loi='' AND luc>=?", tu).n || 0) / 100) / 10,
      bieuDo: dsach("SELECT date(luc/1000,'unixepoch','localtime') ngay, SUM(vai='khach') khach, SUM(vai='bot') bot FROM tin WHERE cuoc<>'web' AND luc>=? GROUP BY 1", tu),
      cuoc: dsach("SELECT * FROM cuoc WHERE id<>'web' AND luc>0 ORDER BY luc DESC LIMIT 6").map(hienCuoc),
      luot: dsach('SELECT l.*, c.ten tenCuoc FROM luot l LEFT JOIN cuoc c ON c.id=l.cuoc ORDER BY l.so DESC LIMIT 6'),
      suKien: dsach('SELECT * FROM suKien ORDER BY so DESC LIMIT 8'),
      hen: dsach('SELECT h.*, c.ten tenCuoc FROM hen h LEFT JOIN cuoc c ON c.id=h.cuoc WHERE bat=1 ORDER BY gio LIMIT 5'),
    };
  },
  'GET /api/cuoc': () => dsach("SELECT * FROM cuoc WHERE id<>'web' ORDER BY luc DESC, ten LIMIT 1000").map(hienCuoc),
  'GET /api/tin': (q) => {
    const id = q.get('cuoc') || '';
    const truoc = Number(q.get('truoc')) || Number.MAX_SAFE_INTEGER;
    return {
      tin: dsach('SELECT * FROM tin WHERE cuoc=? AND so<? ORDER BY so DESC LIMIT 60', id, truoc).reverse(),
      luot: dsach('SELECT * FROM luot WHERE cuoc=? ORDER BY so DESC LIMIT 5', id),
      lienHe: lay('SELECT * FROM lienHe WHERE id=?', id) || null, khach: khachCuaCuoc(id)?.so || null, doiTac: lay('SELECT so FROM doiTac WHERE cuoc=?', id)?.so || null,
    };
  },
  'GET /api/tim-tin': (q) => dsach(`SELECT t.*, c.ten tenCuoc FROM tin t JOIN cuoc c ON c.id=t.cuoc WHERE t.chu LIKE ? ESCAPE '\\' ORDER BY t.so DESC LIMIT 50`,
    `%${(q.get('q') || '').slice(0, 100).replace(/[\\%_]/g, '\\$&')}%`),
  'POST /api/cuoc': (q, b) => {
    const c = layCuoc(chuoi(b.id));
    if (b.daDoc) chay('UPDATE cuoc SET chuaDoc=0 WHERE id=?', c.id);
    if ('cheDo' in b) chay('UPDATE cuoc SET cheDo=? WHERE id=?', b.cheDo === null ? null : trongDs(b.cheDo, CHE_DO), c.id);
    if ('nghi' in b) chay('UPDATE cuoc SET nghiDen=? WHERE id=?', b.nghi ? Date.now() + soTrong(b.nghi, 1, 10080) * 60000 : 0, c.id);
    return hienCuoc(layCuoc(c.id));
  },
  'POST /api/gui': async (q, b) => {
    const c = layCuoc(chuoi(b.id));
    const chu = chuoi(b.chu, 8000).trim();
    if (!chu) throw loi400('Chưa nhập nội dung.');
    await guiVaGhi(c, chu, { vai: 'minh' });
    const phut = cauHinh().bot.nghiKhiChuNhan;
    if (phut) chay('UPDATE cuoc SET nghiDen=? WHERE id=?', Date.now() + phut * 60000, c.id);
    return { xong: true };
  },
  'GET /api/lien-he': () => dsach('SELECT * FROM lienHe ORDER BY cuoi DESC LIMIT 2000'),
  'POST /api/lien-he': (q, b) => {
    chay('UPDATE lienHe SET ghiChu=?, nhan=? WHERE id=?', chuoi(b.ghiChu, 2000), chuoi(b.nhan, 60), chuoi(b.id));
    return { xong: true };
  },
  'POST /api/chat-thu': (q, b) => {
    const chu = chuoi(b.chu, 4000).trim();
    if (!chu) throw loi400('Chưa nhập câu hỏi.');
    return chatThu(chu);
  },
  'POST /api/xoa-chat-thu': () => {
    chay("DELETE FROM tin WHERE cuoc='web'");
    chay("DELETE FROM luot WHERE cuoc='web'");
    return { xong: true };
  },
  'POST /api/bot': (q, b) => {
    const m = {};
    if ('bat' in b) m.bat = b.bat === true;
    if ('ten' in b) { m.ten = chuoi(b.ten, 60).trim(); if (!m.ten) throw loi400('Bot cần có tên.'); }
    if ('tinhCach' in b) m.tinhCach = chuoi(b.tinhCach);
    if ('nhiemVu' in b) m.nhiemVu = chuoi(b.nhiemVu);
    if ('khongLam' in b) m.khongLam = chuoi(b.khongLam);
    if ('ghiNho' in b) m.ghiNho = chuoi(b.ghiNho, 8000);
    if ('cheDoNhom' in b) m.cheDoNhom = trongDs(b.cheDoNhom, CHE_DO);
    if ('cheDoRieng' in b) m.cheDoRieng = trongDs(b.cheDoRieng, ['nghe', 'luon']);
    if ('soTinNguCanh' in b) m.soTinNguCanh = soTrong(b.soTinNguCanh, 5, 100);
    if ('nghiKhiChuNhan' in b) m.nghiKhiChuNhan = soTrong(b.nghiKhiChuNhan, 0, 1440);
    if ('chuId' in b) { m.chuId = chuoi(b.chuId, 60); if (m.chuId && !lay('SELECT 1 x FROM lienHe WHERE id=?', m.chuId)) throw loi400('Chưa thấy người này trong danh bạ. Nhờ họ nhắn cho số bot một tin trước.'); }
    if ('hieuNhom' in b) m.hieuNhom = trongDs(b.hieuNhom, ['tat', 'tra-loi', 'tat-ca']);
    if ('moiBaoNhieuTin' in b) m.moiBaoNhieuTin = soTrong(b.moiBaoNhieuTin, 10, 500);
    if ('noiTiep' in b) m.noiTiep = soTrong(b.noiTiep, 0, 30);
    if ('docTep' in b) m.docTep = b.docTep === true;
    if ('toiDaMoi10Phut' in b) m.toiDaMoi10Phut = soTrong(b.toiDaMoi10Phut, 1, 100);
    const cu = cauHinh().bot.bat;
    luuCauHinh({ bot: m });
    if ('bat' in m && m.bat !== cu) suKien('tin', m.bat ? 'Đã bật bot trả lời.' : 'Đã tắt bot trả lời, chỉ nghe và ghi.');
    phat('cau-hinh');
    return anKhoa();
  },
  'GET /api/bo-nao': () => ({ ...cauHinh().boNao, cap1: thuMucCap1(), trenMay: khoTrenMay(), tep: napKho(true).tep.slice(0, 1000), thuMucChat: THU_MUC_CHAT }),
  'POST /api/bo-nao': (q, b) => {
    const m = {};
    if ('duongDan' in b) {
      const d = chuoi(b.duongDan, 500).trim().replace(/^"|"$/g, '');
      if (!path.isAbsolute(d) || !fs.existsSync(d) || !fs.statSync(d).isDirectory()) throw loi400('Không thấy thư mục này. Dán đường dẫn đầy đủ của kho Obsidian, ví dụ D:\\Bo-nao-cong-ty.');
      if (path.resolve(d) !== path.resolve(cauHinh().boNao.duongDan)) m.thuMuc = []; // kho mới: chờ chủ chọn thư mục được đọc
      m.duongDan = path.resolve(d);
    }
    if ('thuMuc' in b) {
      if (!Array.isArray(b.thuMuc)) throw loi400('Danh sách thư mục không đúng.');
      m.thuMuc = b.thuMuc.map((t) => chuoi(t, 300));
    }
    if ('ghiHoiThoai' in b) m.ghiHoiThoai = b.ghiHoiThoai === true;
    luuCauHinh({ boNao: m });
    napKho(true);
    phat('cau-hinh');
    return API['GET /api/bo-nao']();
  },
  'GET /api/bo-nao/tim': (q) => tim((q.get('q') || '').slice(0, 500), { soDoan: 8 }),
  'GET /api/bo-nao/ghi-chu': (q) => {
    const tep = q.get('tep') || '';
    if (!napKho().tep.some((t) => t.tep === tep)) throw loi400('Ghi chú này không nằm trong phần bot được đọc.');
    return { tep, chu: fs.readFileSync(duongGhiChu(tep), 'utf8') };
  },
  'POST /api/bo-nao/ghi-chu': (q, b) => {
    let tep = b.tep ? chuoi(b.tep, 400) : '';
    if (tep) {
      if (!napKho(true).tep.some((t) => t.tep === tep)) throw loi400('Ghi chú này không nằm trong phần bot được đọc.');
    } else {
      const tm = chuoi(b.thuMuc || '', 200);
      if (tm && !thuMucCap1()?.thuMuc.includes(tm)) throw loi400('Không thấy thư mục này trong kho.');
      tep = `${tm ? `${tm}/` : ''}${tenAnToan(chuoi(b.tieuDe, 100))}.md`;
      if (fs.existsSync(duongGhiChu(tep))) throw loi400('Đã có ghi chú trùng tên. Đặt tên khác hoặc mở ghi chú đó ra sửa.');
    }
    fs.writeFileSync(duongGhiChu(tep), chuoi(b.chu, 500000));
    napKho(true);
    return { tep, docDuoc: napKho().tep.some((t) => t.tep === tep) };
  },
  'GET /api/ai': async () => ({ ...(await trangThaiAI(true)), ten: tenAI(), cauHinh: anKhoa().ai }),
  'POST /api/ai': (q, b) => {
    const m = {};
    if ('nguon' in b) m.nguon = trongDs(b.nguon, ['codex', 'claude', 'api']);
    for (const k of ['codexModel', 'claudeModel', 'apiModel']) {
      if (!(k in b)) continue;
      m[k] = chuoi(b[k], 120).trim();
      if (m[k] && !/^[\w.\-:/]+$/.test(m[k])) throw loi400('Tên model chỉ gồm chữ không dấu, số và các dấu . - _ : /');
    }
    if ('apiUrl' in b) {
      m.apiUrl = chuoi(b.apiUrl, 300).trim();
      if (m.apiUrl && !/^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(m.apiUrl)) throw loi400('Địa chỉ API phải bắt đầu bằng https:// (hoặc http://localhost nếu chạy trên máy này).');
      // Đổi địa chỉ thì bỏ khóa cũ, để khóa không bị gửi nhầm sang nơi khác.
      if (m.apiUrl !== cauHinh().ai.apiUrl) m.apiKey = '';
    }
    if (b.apiKey) m.apiKey = chuoi(b.apiKey, 500).trim();
    luuCauHinh({ ai: m });
    if (m.nguon || m.apiKey) chay("UPDATE khach SET loi='' WHERE loi<>''"); // đổi AI thì thử lại ngay những khách vừa đọc lỗi
    phat('cau-hinh');
    return API['GET /api/ai']();
  },
  'POST /api/ai/mo': (q, b) => moCuaSo(chuoi(b.ai), chuoi(b.viec)),
  'POST /api/zalo': async (q, b) => {
    if (b.viec === 'quet') quetQR();
    else if (b.viec === 'noi-lai') noiLai();
    else if (b.viec === 'dang-xuat') dangXuat();
    else if (b.viec === 'dong-bo-nhom') return { so: await dongBoNhom() };
    else throw loi400('Không có việc này.');
    return trangThaiZalo();
  },
  'GET /api/ho-so': (q) => {
    const c = layCuoc(q.get('cuoc') || '');
    return { cuoc: hienCuoc(c), hoSo: layHoSo(c.id), nguoi: nguoiTrong(c.id), taiLieu: dsach('SELECT so, ten, nguoi, trang, loi, luc, length(chu) dai FROM taiLieu WHERE cuoc=? ORDER BY luc DESC LIMIT 100', c.id), hen: dsach('SELECT * FROM hen WHERE cuoc=? AND bat=1 ORDER BY ngay, gio', c.id) };
  },
  'POST /api/ho-so': async (q, b) => {
    const c = layCuoc(chuoi(b.cuoc));
    if ('chuDan' in b) danVeCuoc(c.id, chuoi(b.chuDan, 4000).trim());
    if ('boNho' in b) { const g = layHoSo(c.id).ghiNho; g.splice(soTrong(b.boNho, 0, 100), 1); chay('UPDATE hoSo SET ghiNho=? WHERE cuoc=?', JSON.stringify(g), c.id); }
    if (b.docLai) {
      if (c.loai === 'nhom' && trangThaiZalo().trang === 'da-noi') await docLai(c.id);
      await capNhatHoSo(c.id);
    }
    return API['GET /api/ho-so'](new URLSearchParams({ cuoc: c.id }));
  },
  'GET /api/tai-lieu': (q) => { const t = docTaiLieu(soTrong(q.get('so'), 1, 1e12)); if (!t) throw loi400('Không thấy tài liệu này.'); return t; },
  'POST /api/tai-lieu': async (q, b) => { if (b.docLai) await docLaiTep(soTrong(b.docLai, 1, 1e12)); else chay('DELETE FROM taiLieu WHERE so=?', soTrong(b.xoa, 1, 1e12)); return { xong: true }; },
  'GET /api/can-hoi': () => dsach("SELECT h.*, c.ten tenCuoc, c.loai loaiCuoc FROM canHoi h LEFT JOIN cuoc c ON c.id=h.cuoc ORDER BY trang='cho' DESC, so DESC LIMIT 100"),
  'POST /api/can-hoi': async (q, b) => {
    const so = soTrong(b.so, 1, 1e12);
    if (b.bo) { chay("UPDATE canHoi SET trang='bo', lucTra=? WHERE so=? AND trang='cho'", Date.now(), so); phat('can-hoi'); return { xong: true }; }
    const { ghiChu } = await traLoiHo(so, chuoi(b.traLoi, 4000), { nho: b.nho === true });
    return { xong: true, ghiChu };
  },
  'GET /api/hen': () => dsach('SELECT h.*, c.ten tenCuoc FROM hen h LEFT JOIN cuoc c ON c.id=h.cuoc ORDER BY h.gio'),
  'POST /api/hen': (q, b) => {
    if (b.xoa) { chay('DELETE FROM hen WHERE so=?', soTrong(b.xoa, 1, 1e12)); return { xong: true }; }
    if (b.so) { chay('UPDATE hen SET bat=? WHERE so=?', b.bat ? 1 : 0, soTrong(b.so, 1, 1e12)); return { xong: true }; }
    const c = layCuoc(chuoi(b.cuoc));
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.gio)) throw loi400('Giờ chưa đúng.');
    if (!/^(moi-ngay|[0-6](,[0-6])*|\d{4}-\d{2}-\d{2})$/.test(b.ngay)) throw loi400('Ngày chưa đúng.');
    const nd = chuoi(b.noiDung, 3000).trim();
    if (!nd) throw loi400('Chưa nhập nội dung.');
    chay('INSERT INTO hen(cuoc,kieu,noiDung,gio,ngay) VALUES(?,?,?,?,?)', c.id, trongDs(b.kieu, ['tin', 'ai']), nd, b.gio, b.ngay);
    return { xong: true };
  },
  'POST /api/hen/chay': async (q, b) => {
    const h = lay('SELECT * FROM hen WHERE so=?', soTrong(b.so, 1, 1e12));
    if (!h) throw loi400('Không thấy lịch hẹn này.');
    return { ketQua: await chayHen(h) };
  },
  'GET /api/nhat-ky': () => ({ suKien: dsach('SELECT * FROM suKien ORDER BY so DESC LIMIT 200'), luot: dsach('SELECT l.*, c.ten tenCuoc FROM luot l LEFT JOIN cuoc c ON c.id=l.cuoc ORDER BY l.so DESC LIMIT 100') }),
};

async function docTho(req, max) {
  const phan = [];
  let co = 0;
  for await (const p of req) {
    co += p.length;
    if (co > max) throw loi400(`Nội dung quá lớn, tối đa ${max / 1048576} MB.`);
    phan.push(p);
  }
  return Buffer.concat(phan);
}
async function docThan(req) {
  const tho = await docTho(req, 1048576);
  try {
    const j = JSON.parse(tho.toString('utf8') || '{}');
    if (j && typeof j === 'object') return j;
  } catch { /* báo lỗi bên dưới */ }
  throw loi400('Dữ liệu gửi lên không đọc được.');
}

export function moMayChu(cong) {
  const nguoiXem = new Set();
  khiCoThayDoi((loai, dl) => { for (const r of nguoiXem) r.write(`data: ${JSON.stringify({ loai, ...dl })}\n\n`); });

  const may = http.createServer(async (req, res) => {
    const tra = (ma, dl) => {
      res.writeHead(ma, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(JSON.stringify(dl));
    };
    try {
      res.setHeader('x-content-type-options', 'nosniff');
      res.setHeader('x-frame-options', 'DENY');
      res.setHeader('referrer-policy', 'no-referrer');
      res.setHeader('content-security-policy', "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
      const c = may.address().port;
      // Chặn trang web lạ mượn trình duyệt của bạn để gọi vào bot.
      if (![`127.0.0.1:${c}`, `localhost:${c}`].includes(req.headers.host)) return tra(403, { loi: 'Trang này chỉ mở được trên chính máy đang chạy bot.' });
      if (req.method !== 'GET' && req.headers['x-bot'] !== '1') return tra(403, { loi: 'Yêu cầu bị chặn.' });
      const u = new URL(req.url, 'http://127.0.0.1');

      if (u.pathname === '/api/luong') {
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
        res.write(': chao\n\n');
        nguoiXem.add(res);
        const nhip = setInterval(() => res.write(': nhip\n\n'), 25000);
        req.on('close', () => { clearInterval(nhip); nguoiXem.delete(res); });
        return undefined;
      }
      if (req.method === 'POST' && u.pathname === '/api/tep') {
        let ten = 'tep';
        try { ten = decodeURIComponent(req.headers['x-ten'] || ''); } catch { /* tên lạ thì báo sai đuôi ở dưới */ }
        return tra(200, luuTep(ten, await docTho(req, 20 * 1048576)));
      }
      const viec = API[`${req.method} ${u.pathname}`];
      if (viec) return tra(200, await viec(u.searchParams, req.method === 'GET' ? {} : await docThan(req)));
      if (req.method !== 'GET' || u.pathname.startsWith('/api/')) return tra(404, { loi: 'Không có đường này.' });

      const bg = /^\/(bao-gia|bao-hanh)\/(\d+)(\.pdf)?$/.exec(u.pathname);
      if (bg) {
        // Trang in: kiểu dáng nằm ngay trong trang, không có mã chạy.
        const laBh = bg[1] === 'bao-hanh';
        if (bg[3]) {
          const tep = laBh ? await pdfBaoHanh(bg[2]) : await pdfBaoGia(layBaoGia(bg[2]));
          if (!tep) return tra(400, { loi: 'Máy chưa tạo được PDF. Mở bản in rồi bấm Ctrl+P.' });
          res.writeHead(200, { 'content-type': 'application/pdf', 'content-disposition': `inline; filename="${path.basename(tep)}"`, 'cache-control': 'no-store' });
          return res.end(fs.readFileSync(tep));
        }
        const html = laBh ? htmlBaoHanh(bg[2]) : htmlBaoGia(layBaoGia(bg[2]));
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
        return res.end(html);
      }

      const ten = u.pathname === '/' ? 'index.html' : u.pathname.slice(1);
      if (!/^[\w-]+\.(html|css|js|svg|png)$/.test(ten)) return tra(404, { loi: 'Không có trang này.' });
      const tep = path.join(GOC, 'public', ten);
      if (!fs.existsSync(tep)) return tra(404, { loi: 'Không có trang này.' });
      res.writeHead(200, { 'content-type': `${LOAI[path.extname(ten)]}; charset=utf-8`, 'cache-control': 'no-cache' });
      return res.end(fs.readFileSync(tep));
    } catch (e) {
      if (res.headersSent) return res.end();
      return tra(e.ma || 500, { loi: e.message });
    }
  });
  return new Promise((xong, hong) => {
    may.once('error', hong);
    may.listen(cong, '127.0.0.1', () => xong(may));
  });
}
