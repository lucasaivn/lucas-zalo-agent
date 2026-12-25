// Đọc file người ta thả vào cuộc trò chuyện: Word, PDF, slide, Excel, văn bản.
// Chữ rút ra chỉ dùng để trả lời trong đúng cuộc đó.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { boDau, catDoan, noiGhi, tenAnToan, timTrong } from './bo-nao.js';
import { chay, dsach, lay, phat, suKien } from './so-tin.js';

const MAX_TAI = 30 * 1024 * 1024;
const MAX_CHU = 400000;
const DUA_HET = 45000; // tài liệu ngắn hơn mức này thì đưa cả cho AI đọc
const NOI_ZALO = /(^|\.)(zdn\.vn|zadn\.vn|dlfl\.vn|dlfl\.me|dlmd\.me|flchat\.vn|zalo\.me|zaloapp\.com)$/;
export const DUOI_DOC = new Set(['.docx', '.pptx', '.xlsx', '.pdf', '.txt', '.md', '.csv']);

/* ---- file nén của Office ---- */

/** Đọc một file .docx/.pptx/.xlsx (bản chất là file zip). Trả về hàm lấy nội dung từng file con. */
export function moZip(buf) {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  if (e < 0) throw new Error('File bị hỏng hoặc có đặt mật khẩu.');
  const ds = new Map();
  let p = buf.readUInt32LE(e + 16);
  for (let n = buf.readUInt16LE(e + 10); n > 0 && buf.readUInt32LE(p) === 0x02014b50; n -= 1) {
    const dai = buf.readUInt16LE(p + 28);
    ds.set(buf.toString('utf8', p + 46, p + 46 + dai), { kieu: buf.readUInt16LE(p + 10), nen: buf.readUInt32LE(p + 20), o: buf.readUInt32LE(p + 42) });
    p += 46 + dai + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  let tong = 0;
  const doc = (ten) => {
    const f = ds.get(ten);
    if (!f) return '';
    const dau = f.o + 30 + buf.readUInt16LE(f.o + 26) + buf.readUInt16LE(f.o + 28);
    const tho = buf.subarray(dau, dau + f.nen);
    const ra = f.kieu === 0 ? tho : zlib.inflateRawSync(tho, { maxOutputLength: 60 * 1024 * 1024 });
    tong += ra.length;
    if (tong > 150 * 1024 * 1024) throw new Error('File bung ra quá lớn.');
    return ra.toString('utf8');
  };
  return { ten: [...ds.keys()], doc };
}

const KY_TU = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' };
const giaiMa = (s) => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (m, x, d, t) => {
  if (t) return KY_TU[t] ?? m;
  const n = x ? parseInt(x, 16) : Number(d);
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
});
const boThe = (s) => giaiMa(s.replace(/<[^>]+>/g, ''));
const gonDong = (s) => s.replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
/** Bảng liên kết của Office: mã rId → đường dẫn file con. */
function lienKet(zip, tep) {
  const noi = path.posix.dirname(tep);
  const m = new Map();
  for (const [the] of zip.doc(`${noi}/_rels/${path.posix.basename(tep)}.rels`).matchAll(/<Relationship\s[^>]*>/g)) {
    const id = the.match(/\bId="([^"]+)"/)?.[1];
    const dich = the.match(/\bTarget="([^"]+)"/)?.[1];
    if (id && dich) m.set(id, dich.startsWith('/') ? dich.slice(1) : path.posix.normalize(`${noi}/${dich}`));
  }
  return m;
}

function docWord(zip) {
  const x = zip.doc('word/document.xml');
  if (!x) throw new Error('Không thấy nội dung trong file Word.');
  return gonDong(boThe(x
    .replace(/<w:p[ >](?:(?!<\/w:p>)[\s\S])*?<w:pStyle w:val="(?:Heading|heading|Title|u)\s?(\d?)[^"]*"\/>/g, (m) => `\n## ${m}`)
    .replace(/<w:instrText[\s\S]*?<\/w:instrText>/g, '')
    .replace(/<w:tab\/>/g, ' ').replace(/<w:br[^>]*\/>/g, '\n')
    .replace(/<\/w:p>\s*<\/w:tc>/g, ' | ').replace(/<\/w:tr>|<\/w:p>/g, '\n')));
}

const chuSlide = (x) => gonDong(boThe(x.replace(/<a:br\s*\/>|<a:br>[\s\S]*?<\/a:br>/g, '\n').replace(/<\/a:p>\s*<\/a:txBody>\s*(?:<a:tcPr[\s\S]*?)?<\/a:tc>/g, ' | ').replace(/<\/a:p>|<\/a:tr>/g, '\n')));
function docSlide(zip) {
  const goc = 'ppt/presentation.xml';
  const lk = lienKet(zip, goc);
  const ds = [...zip.doc(goc).matchAll(/<p:sldId\s[^>]*r:id="([^"]+)"/g)].map((m) => lk.get(m[1])).filter(Boolean);
  if (!ds.length) throw new Error('Không thấy slide nào trong file.');
  return ds.map((tep, i) => {
    const phu = [...lienKet(zip, tep).values()].find((t) => t.includes('notesSlide'));
    const ghiChu = phu ? chuSlide(zip.doc(phu).replace(/<p:sp>(?:(?!<\/p:sp>)[\s\S])*?type="sldNum"[\s\S]*?<\/p:sp>/g, '')) : '';
    return `## Slide ${i + 1}\n${chuSlide(zip.doc(tep))}${ghiChu ? `\nGhi chú người nói: ${ghiChu}` : ''}`;
  }).join('\n\n');
}

/** Excel lưu ngày giờ thành số; xem kiểu ô để đổi lại cho người và AI đọc được. */
function kieuNgay(zip) {
  const x = zip.doc('xl/styles.xml');
  const rieng = new Set([...x.matchAll(/<numFmt\s[^>]*>/g)].filter(([t]) => /[dmyhs]/i.test((t.match(/formatCode="([^"]*)"/)?.[1] || '').replace(/&quot;.*?&quot;|\[[^\]]*\]|\\./g, ''))).map(([t]) => t.match(/numFmtId="(\d+)"/)?.[1]));
  const laNgay = (n) => rieng.has(n) || (n >= 14 && n <= 22) || (n >= 45 && n <= 47);
  return [...(x.match(/<cellXfs[\s\S]*?<\/cellXfs>/)?.[0] || '').matchAll(/<xf\s[^>]*>/g)].map(([t]) => laNgay(t.match(/numFmtId="(\d+)"/)?.[1]));
}
function doiNgay(v, goc1904) {
  const n = Number(v);
  if (!(n >= 0 && n < 2958466)) return v;
  const d = new Date(Math.round((n + (goc1904 ? 1462 : 0) - 25569) * 86400) * 1000).toISOString();
  const gio = d.slice(11, 16);
  if (n < 1) return gio;
  return `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}${Number.isInteger(n) ? '' : ` ${gio}`}`;
}

function docExcel(zip) {
  const ngay = kieuNgay(zip);
  const goc1904 = /date1904="(1|true)"/.test(zip.doc('xl/workbook.xml'));
  const chung = [...zip.doc('xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => boThe(m[1].replace(/<rPh[\s\S]*?<\/rPh>/g, '')));
  const goc = 'xl/workbook.xml';
  const lk = lienKet(zip, goc);
  const ra = [];
  for (const [the] of zip.doc(goc).matchAll(/<sheet\s[^>]*>/g)) {
    const dong = [];
    for (const [, r] of zip.doc(lk.get(the.match(/r:id="([^"]+)"/)?.[1]) || '').matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
      const o = [];
      for (const [, tt, nd = ''] of r.matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const cot = [...(tt.match(/r="([A-Z]+)/)?.[1] || 'A')].reduce((s, k) => s * 26 + k.charCodeAt(0) - 64, 0) - 1;
        const v = nd.match(/<v>([\s\S]*?)<\/v>/)?.[1];
        if (cot < 60) o[cot] = /t="s"/.test(tt) ? chung[Number(v)] : /t="inlineStr"/.test(tt) ? boThe(nd) : v === undefined ? '' : ngay[Number(tt.match(/\bs="(\d+)"/)?.[1])] && !/\bt=/.test(tt) ? doiNgay(v, goc1904) : giaiMa(v);
      }
      if (o.some((c) => c?.trim())) dong.push(Array.from(o, (c) => (c || '').replace(/\s+/g, ' ')).join(' | '));
      if (dong.length >= 2000) { dong.push('(còn nữa, bảng dài quá 2000 dòng)'); break; }
    }
    if (dong.length) ra.push(`## Bảng ${giaiMa(the.match(/name="([^"]*)"/)?.[1] || '')}\n${dong.join('\n')}`);
  }
  return ra.join('\n\n');
}

async function docPdf(buf) {
  const { extractText, getDocumentProxy } = await import('unpdf');
  const pdf = await getDocumentProxy(new Uint8Array(buf));
  const { text } = await extractText(pdf, { mergePages: false });
  return text.map((t, i) => (t.trim() ? `## Trang ${i + 1}\n${gonDong(t)}` : '')).filter(Boolean).join('\n\n');
}

/** Rút chữ từ một file. Báo lỗi bằng tiếng Việt nếu không đọc được. */
export async function rutChu(ten, buf) {
  const duoi = path.extname(ten).toLowerCase();
  if (!DUOI_DOC.has(duoi)) throw new Error(`Chưa đọc được loại file ${duoi || 'này'}. Bot đọc được Word, PDF, PowerPoint, Excel và file văn bản.`);
  let chu;
  if (duoi === '.docx') chu = docWord(moZip(buf));
  else if (duoi === '.pptx') chu = docSlide(moZip(buf));
  else if (duoi === '.xlsx') chu = docExcel(moZip(buf));
  else if (duoi === '.pdf') chu = await docPdf(buf);
  else chu = buf.toString('utf8').replace(/^\uFEFF/, '');
  if (chu.replace(/^## .*$/gm, '').replace(/\s/g, '').length < 20) throw new Error('File gần như không có chữ, có thể toàn ảnh chụp. Bot chưa đọc được chữ trong ảnh.');
  return chu.slice(0, MAX_CHU);
}

/* ---- tải về và cất ---- */

/** Zalo chuyển đường tải qua vài máy chủ, nên đi theo từng chặng và chặng nào cũng phải là của Zalo. */
async function moDuong(url) {
  const hetGio = AbortSignal.timeout(60000);
  let u = new URL(url);
  for (let chang = 0; chang < 6; chang += 1) {
    if (u.protocol !== 'https:' || !NOI_ZALO.test(u.hostname)) throw new Error(`File nằm ở ${u.hostname}, không phải kho file của Zalo, nên bot không tải.`);
    const r = await fetch(u, { signal: hetGio, redirect: 'manual' });
    const toi = r.status >= 300 && r.status < 400 && r.headers.get('location');
    if (!toi) return r;
    await r.body?.cancel();
    u = new URL(toi, u);
  }
  throw new Error('Đường tải file bị chuyển quá nhiều lần.');
}
let taiVe = async (url) => {
  const r = await moDuong(url);
  if (!r.ok) throw new Error(`Zalo không cho tải file (lỗi ${r.status}).`);
  if (Number(r.headers.get('content-length')) > MAX_TAI) throw new Error('File lớn hơn 30 MB.');
  const phan = [];
  let co = 0;
  for await (const p of r.body) {
    co += p.length;
    if (co > MAX_TAI) throw new Error('File lớn hơn 30 MB.');
    phan.push(p);
  }
  return Buffer.concat(phan);
};
/** Chỉ dùng cho bài kiểm tra tự động và nhóm mẫu. */
export const datTaiGiaLap = (f) => { taiVe = f; };

const dangDoc = new Map();
/** Đọc một file vừa được thả vào cuộc. Không làm hỏng việc khác nếu file lỗi. */
export function nhanTep(cuoc, { maTin, ten, tenNguoi, url, luc = Date.now() }) {
  const viec = (async () => {
    const cu = lay('SELECT so, trang FROM taiLieu WHERE cuoc=? AND maTin=?', cuoc.id, maTin);
    if (cu && cu.trang !== 'loi') return;
    if (cu) chay("UPDATE taiLieu SET trang='dang-doc', loi='' WHERE so=?", cu.so);
    const so = cu?.so ?? Number(chay('INSERT INTO taiLieu(cuoc,maTin,ten,nguoi,luc) VALUES(?,?,?,?,?)', cuoc.id, maTin, ten.slice(0, 200), tenNguoi, luc).lastInsertRowid);
    try {
      if (!DUOI_DOC.has(path.extname(ten).toLowerCase())) await rutChu(ten, Buffer.alloc(0));
      const chu = await rutChu(ten, await taiVe(url));
      chay("UPDATE taiLieu SET chu=?, trang='xong' WHERE so=?", chu, so);
      const noi = noiGhi(cuoc);
      if (noi) {
        fs.mkdirSync(path.join(noi, 'Tai lieu'), { recursive: true });
        fs.writeFileSync(path.join(noi, 'Tai lieu', `${tenAnToan(ten)}.md`), `---\nnguon: zalo\nnguoi_gui: ${JSON.stringify(tenNguoi)}\n---\n\n# ${tenAnToan(ten)}\n\n${chu}\n`);
      }
      suKien('tot', `Đã đọc file "${ten}" trong "${cuoc.ten || cuoc.id}" (${chu.length.toLocaleString('vi-VN')} ký tự).`);
    } catch (e) {
      const loi = String(e.message || e).slice(0, 300);
      chay("UPDATE taiLieu SET trang='loi', loi=? WHERE so=?", loi, so);
      suKien('loi', `Chưa đọc được file "${ten}": ${loi}`);
    }
    phat('tai-lieu', { cuoc: cuoc.id });
  })();
  const truoc = dangDoc.get(cuoc.id) || Promise.resolve();
  const ca = Promise.all([truoc, viec]).then(() => {});
  dangDoc.set(cuoc.id, ca);
  ca.finally(() => { if (dangDoc.get(cuoc.id) === ca) dangDoc.delete(cuoc.id); });
  return ca;
}
/** Thử đọc lại một file lần trước bị lỗi, ví dụ do mạng chập chờn. */
export async function docLaiTep(so) {
  const t = lay('SELECT taiLieu.cuoc, taiLieu.maTin, taiLieu.ten, taiLieu.nguoi, taiLieu.luc, tin.duongDan FROM taiLieu JOIN tin ON tin.cuoc=taiLieu.cuoc AND tin.maTin=taiLieu.maTin WHERE taiLieu.so=?', so);
  if (!t?.duongDan) throw new Error('Không còn đường tải file này. Hãy thả lại file vào cuộc.');
  await nhanTep(lay('SELECT * FROM cuoc WHERE id=?', t.cuoc), { maTin: t.maTin, ten: t.ten, tenNguoi: t.nguoi, url: t.duongDan, luc: t.luc });
}
/** Chờ file đang đọc dở, để người ta thả file rồi tag bot ngay vẫn được. */
export const choDocXong = (id, hetGio = 60000) => Promise.race([dangDoc.get(id) || Promise.resolve(), new Promise((r) => setTimeout(r, hetGio).unref())]);

const HOI_TEP = /\b(file|tep|tai lieu|slide|huong dan|quy trinh|doc|tom tat|excel|word|pdf|bang|buoc|app|phan mem)\b/;

/** Phần tài liệu của cuộc này đưa cho AI đọc cùng câu hỏi. */
export function tepCho(id, cauHoi, phu = '', duaHet = DUA_HET) {
  const ds = dsach('SELECT * FROM taiLieu WHERE cuoc=? ORDER BY luc DESC, so DESC LIMIT 20', id);
  if (!ds.length) return { danhSach: '', doan: [], nguon: [] };
  const danhSach = ds.map((t) => `- ${t.ten} (${t.nguoi || 'không rõ'} gửi ${new Date(t.luc).toLocaleString('vi-VN')})${t.trang === 'loi' ? `: CHƯA ĐỌC ĐƯỢC, ${t.loi}` : t.trang === 'dang-doc' ? ': đang đọc' : ''}`).join('\n');
  const xong = ds.filter((t) => t.trang === 'xong');
  const hoi = boDau(cauHoi);
  // File được gọi tên trong câu hỏi, không có thì lấy file mới nhất.
  const goiTen = xong.filter((t) => { const ten = boDau(path.parse(t.ten).name); return ten.length > 3 && hoi.includes(ten); });
  const chinh = goiTen.length ? goiTen : xong.slice(0, 1);
  const cat = (t) => catDoan(t.chu, t.ten);
  let doan = [];
  let con = duaHet;
  if (HOI_TEP.test(hoi) || goiTen.length) {
    for (const t of chinh) if (t.chu.length <= con) { doan.push(...cat(t)); con -= t.chu.length; }
  }
  const daCo = new Set(doan.map((d) => d.tep));
  const them = timTrong(xong.filter((t) => !daCo.has(t.ten)).flatMap(cat), cauHoi, { phu, soDoan: doan.length ? 4 : 12 });
  doan = [...doan, ...them].map(({ tep, muc, chu }) => ({ tep, muc, chu }));
  return { danhSach, doan, nguon: [...new Set(doan.map((d) => d.tep))].slice(0, 3) };
}

export const docTaiLieu = (so) => lay('SELECT * FROM taiLieu WHERE so=?', so);
