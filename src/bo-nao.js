// Bộ não số: đọc các ghi chú trong kho Obsidian (thư mục file .md) và tìm đoạn liên quan tới câu hỏi.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cauHinh, DU_LIEU } from './cau-hinh.js';
import { chay } from './so-tin.js';

export const THU_MUC_CHAT = 'Hoi thoai Zalo'; // nơi bot ghi hội thoại; không bao giờ dùng làm nguồn trả lời
const DUOI = new Set(['.md', '.txt', '.csv']);
const MAX_TEP = 1024 * 1024;
const MAX_SO_TEP = 5000;
const KHO_NHO = 12000; // kho ít chữ hơn mức này thì đưa hết cho AI đọc

export const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const DUNG = new Set('la va cua co cho thi ma o tai duoc khong nhu the nao gi bao nhieu a ah oi em anh chi minh ban toi voi cac nhung mot nay do kia den tu se da dang di nhe nha vay hay hoac ve ra vao'.split(' '));
const tachTu = (s) => boDau(s).match(/[a-z0-9]+/g) || [];

/** Kho Obsidian đã mở trên máy này (Obsidian tự ghi danh sách vào obsidian.json). */
export function khoTrenMay() {
  const nha = os.homedir();
  const noi = process.platform === 'win32' ? path.join(process.env.APPDATA || '', 'obsidian')
    : process.platform === 'darwin' ? path.join(nha, 'Library/Application Support/obsidian') : path.join(nha, '.config/obsidian');
  try {
    const { vaults } = JSON.parse(fs.readFileSync(path.join(noi, 'obsidian.json'), 'utf8'));
    return Object.values(vaults || {}).map((v) => v.path).filter((p) => p && fs.existsSync(p));
  } catch {
    return [];
  }
}

export function thuMucCap1(goc = cauHinh().boNao.duongDan) {
  try {
    const ds = fs.readdirSync(goc, { withFileTypes: true });
    return {
      thuMuc: ds.filter((d) => d.isDirectory() && !d.name.startsWith('.') && d.name !== THU_MUC_CHAT).map((d) => d.name).sort(),
      coTepNgoai: ds.some((d) => d.isFile() && DUOI.has(path.extname(d.name).toLowerCase())),
    };
  } catch {
    return null;
  }
}

// '*' = cả kho, '.' = các file nằm ngoài cùng, còn lại là tên thư mục cấp 1
const duocDoc = (td, chon) => chon.includes('*') || chon.includes(td.includes('/') ? td.split('/')[0] : '.');

function quet(goc) {
  const ra = [];
  const cho = [''];
  while (cho.length && ra.length < MAX_SO_TEP) {
    const cha = cho.pop();
    let ds;
    try { ds = fs.readdirSync(path.join(goc, cha), { withFileTypes: true }); } catch { continue; }
    for (const d of ds) {
      if (d.name.startsWith('.') || d.isSymbolicLink()) continue;
      const td = cha ? `${cha}/${d.name}` : d.name;
      if (d.isDirectory()) {
        if (d.name !== THU_MUC_CHAT && d.name !== 'node_modules') cho.push(td);
      } else if (DUOI.has(path.extname(d.name).toLowerCase())) ra.push(td);
    }
  }
  return ra;
}

export function catDoan(chu, tep) {
  const than = chu.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n/, '').replace(/\r/g, '');
  const doan = [];
  let muc = '';
  let gom = '';
  const chot = () => {
    if (gom.trim()) doan.push({ tep, muc, chu: gom.trim() });
    gom = '';
  };
  for (const dong of than.split('\n')) {
    const h = dong.match(/^#{1,6}\s+(.+)/);
    if (h) { chot(); muc = h[1].trim(); continue; }
    if (gom.length + dong.length > 1000) chot();
    gom += dong.slice(0, 4000) + '\n';
  }
  chot();
  for (const d of doan) {
    d.tu = tachTu(d.chu);
    d.dau = new Set(tachTu(`${tep} ${d.muc}`));
    d.dem = new Map();
    for (const t of d.tu) d.dem.set(t, (d.dem.get(t) || 0) + 1);
    d.lien = ` ${d.tu.join(' ')} `;
  }
  return doan;
}

const nhoTep = new Map();
let lanQuet = { khoa: '', luc: 0, doan: [], tep: [] };

export function napKho(batBuoc = false) {
  const { duongDan, thuMuc } = cauHinh().boNao;
  const khoa = `${duongDan}|${thuMuc.join('|')}`;
  if (!batBuoc && lanQuet.khoa === khoa && Date.now() - lanQuet.luc < 4000) return lanQuet;
  const doan = [];
  const tep = [];
  for (const td of duongDan ? quet(duongDan).filter((t) => duocDoc(t, thuMuc)) : []) {
    const day = path.join(duongDan, td);
    try {
      const st = fs.statSync(day);
      if (st.size > MAX_TEP) continue;
      let c = nhoTep.get(day);
      if (!c || c.sua !== st.mtimeMs || c.co !== st.size) {
        c = { sua: st.mtimeMs, co: st.size, doan: catDoan(fs.readFileSync(day, 'utf8'), td) };
        nhoTep.set(day, c);
      }
      doan.push(...c.doan);
      tep.push({ tep: td, co: st.size, sua: st.mtimeMs });
    } catch { /* file vừa bị xóa hoặc đang khóa: bỏ qua lần này */ }
  }
  lanQuet = { khoa, luc: Date.now(), doan, tep };
  return lanQuet;
}

export const tim = (cauHoi, tuy) => timTrong(napKho().doan, cauHoi, tuy);

/** Tìm đoạn liên quan (BM25, gõ không dấu vẫn ra). `phu` là các tin trước đó, để hiểu câu hỏi nối tiếp. */
export function timTrong(doan, cauHoi, { phu = '', soDoan = 6 } = {}) {
  if (!doan.length) return [];
  const N = doan.length;
  const tb = doan.reduce((s, d) => s + d.tu.length, 0) / N;
  const trong = new Map();
  const them = (chu, w) => {
    for (const t of new Set(tachTu(chu))) if (t.length > 1 && !DUNG.has(t) && !trong.has(t)) trong.set(t, w);
  };
  them(cauHoi, 1);
  them(phu, 0.3);
  const df = new Map([...trong.keys()].map((t) => [t, doan.reduce((s, d) => s + (d.dem.has(t) || d.dau.has(t) ? 1 : 0), 0)]));
  const tu = tachTu(cauHoi);
  const cap = tu.slice(1).map((t, i) => [tu[i], t]).filter(([a, b]) => !(DUNG.has(a) && DUNG.has(b)));
  return doan.map((d) => {
    let diem = 0;
    for (const [t, w] of trong) {
      const n = df.get(t);
      if (!n) continue;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      const f = d.dem.get(t) || 0;
      diem += w * idf * ((f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.tu.length) / tb)) + (d.dau.has(t) ? 1.2 : 0));
    }
    if (diem > 0) for (const [a, b] of cap) if (d.lien.includes(` ${a} ${b} `)) diem += 1.5;
    return { tep: d.tep, muc: d.muc, chu: d.chu, diem: Math.round(diem * 100) / 100 };
  }).filter((d) => d.diem > 0.3).sort((a, b) => b.diem - a.diem).slice(0, soDoan);
}

/** Tài liệu đưa cho AI: kho nhỏ thì đưa hết cho chắc, kho lớn thì chỉ đưa đoạn liên quan. */
export function taiLieuCho(cauHoi, phu) {
  const { doan } = napKho();
  const tong = doan.reduce((s, d) => s + d.chu.length, 0);
  const trung = tim(cauHoi, { phu });
  const nguon = [...new Set(trung.filter((d) => d.diem >= trung[0].diem * 0.5).map((d) => d.tep))].slice(0, 3);
  return { doan: tong <= KHO_NHO ? doan.map(({ tep, muc, chu }) => ({ tep, muc, chu })) : trung, nguon };
}

/** Đường dẫn thật của một ghi chú; báo lỗi nếu nằm ngoài kho. */
export function duongGhiChu(td) {
  const goc = path.resolve(cauHinh().boNao.duongDan);
  const day = path.resolve(goc, td);
  const loi = new Error('Đường dẫn không nằm trong kho.');
  if (!DUOI.has(path.extname(day).toLowerCase()) || !day.startsWith(goc + path.sep)) throw loi;
  if (td.split(/[\\/]/).some((p) => p.startsWith('.'))) throw loi;
  let cha = day;
  while (!fs.existsSync(cha)) cha = path.dirname(cha);
  const that = fs.realpathSync(cha);
  const gocThat = fs.realpathSync(goc);
  if (that !== gocThat && !that.startsWith(gocThat + path.sep)) throw loi;
  return day;
}

export const tenAnToan = (s) => (s || '').replace(/[\\/:*?"<>|#^[\]\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim()
  .replace(/^\.+|\.+$/g, '').slice(0, 70).trim() || 'Khong ten';

const hai = (n) => String(n).padStart(2, '0');
export const ngayMay = (d = new Date()) => `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`;
export const gioMay = (d = new Date()) => `${hai(d.getHours())}:${hai(d.getMinutes())}`;

/** Thư mục riêng của một cuộc trong kho: Hoi thoai Zalo/<tên cuộc>. Trả về null nếu chủ tắt việc ghi vào kho. */
export function noiGhi(cuoc) {
  const { duongDan, ghiHoiThoai } = cauHinh().boNao;
  if (!ghiHoiThoai || cuoc.id === 'web') return null;
  const goc = duongDan && fs.existsSync(duongDan) ? path.join(duongDan, THU_MUC_CHAT) : path.join(DU_LIEU, 'hoi-thoai');
  if (!cuoc.thuMuc) {
    cuoc.thuMuc = `${tenAnToan(cuoc.ten)} (${cuoc.id.slice(-6)})`;
    chay('UPDATE cuoc SET thuMuc=? WHERE id=?', cuoc.thuMuc, cuoc.id);
  }
  const noi = path.join(goc, cuoc.thuMuc);
  fs.mkdirSync(noi, { recursive: true });
  return noi;
}

const dauNgay = (cuoc, d) => `---\nnguon: zalo\nloai: ${cuoc.loai}\nngay: ${ngayMay(d)}\n---\n\n# ${tenAnToan(cuoc.ten)}, ngày ${ngayMay(d)}\n\n`;
function dongTin(tin) {
  const ai = tin.vai === 'bot' ? `🤖 ${tin.ten}` : tin.ten || 'Không tên';
  return `- **${gioMay(new Date(tin.luc))} ${ai}:** ${tin.chu.replace(/\r?\n/g, '\n  ')}\n`;
}

/** Ghi thêm một tin vào nhật ký Markdown của ngày đó, mở được bằng Obsidian. */
export function ghiNhatKy(cuoc, tin) {
  const noi = noiGhi(cuoc);
  if (!noi) return;
  const d = new Date(tin.luc);
  const tep = path.join(noi, `${ngayMay(d)}.md`);
  fs.appendFileSync(tep, (fs.existsSync(tep) ? '' : dauNgay(cuoc, d)) + dongTin(tin));
}

/** Viết lại nhật ký của những ngày vừa đọc thêm tin cũ, để tin đúng thứ tự. */
export function vietLaiNhatKy(cuoc, tin) {
  const noi = noiGhi(cuoc);
  if (!noi) return;
  for (const [ngay, ds] of Map.groupBy(tin, (t) => ngayMay(new Date(t.luc)))) {
    fs.writeFileSync(path.join(noi, `${ngay}.md`), dauNgay(cuoc, new Date(ds[0].luc)) + ds.map(dongTin).join(''));
  }
}

/** Lưu một câu hỏi đáp chủ đã duyệt vào kho, ở nơi bot được đọc. Trả về tên ghi chú. */
export function luuHoiDap(hoi, dap) {
  const { thuMuc } = cauHinh().boNao;
  if (!thuMuc.length) throw new Error('Chưa chọn thư mục bot được đọc nên chưa có chỗ lưu.');
  const tm = thuMuc.includes('*') || thuMuc.includes('.') ? '' : `${thuMuc[0]}/`;
  const tep = `${tm}Cau hoi da tra loi.md`;
  const day = duongGhiChu(tep);
  const gon = (s) => s.replace(/\s+/g, ' ').trim();
  fs.appendFileSync(day, `${fs.existsSync(day) ? '' : '# Câu hỏi đã trả lời\n\nBot tự thêm khi bạn trả lời giúp và chọn ghi nhớ.\n'}\n## ${gon(hoi).slice(0, 200)}\n\n${dap.trim()}\n`);
  napKho(true);
  return tep;
}
