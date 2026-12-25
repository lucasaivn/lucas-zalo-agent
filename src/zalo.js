// Nối Zalo cá nhân qua thư viện zca-js (không chính thức): quét QR, nghe tin, gửi tin, tự nối lại.
import fs from 'node:fs';
import path from 'node:path';
import { LoginQRCallbackEventType as QR, ThreadType, Zalo } from 'zca-js';
import { DU_LIEU } from './cau-hinh.js';
import { chay, coCuoc, lay, phat, suKien } from './so-tin.js';

const TEP_PHIEN = path.join(DU_LIEU, 'zalo-phien.json');
const TUY_CHON = { selfListen: true, checkUpdate: false, logging: false };
const tt = { trang: 'chua-noi', qr: '', ten: '', anh: '', uid: '', loi: '', quet: null };
let api = null;
let lan = 0; // mỗi lần nối là một số mới, để bỏ qua tin báo của lần nối cũ
let huyQR = null;
let henNoiLai = null;
let soLanHong = 0;
let khiCoTin = async () => {};

export const trangThaiZalo = () => ({ ...tt, coPhien: fs.existsSync(TEP_PHIEN) });
export const khiTinDen = (f) => { khiCoTin = f; };
const doi = (moi) => { Object.assign(tt, moi); phat('zalo'); };
const loiGon = (e) => String(e?.message || e || 'không rõ').slice(0, 200);

function dungNghe() {
  clearTimeout(henNoiLai);
  const cu = api;
  api = null;
  try { cu?.listener.stop(); } catch { /* đã đóng sẵn */ }
}

export async function quetQR() {
  const so = ++lan;
  try { huyQR?.(); } catch { /* mã cũ đã hết hạn */ }
  huyQR = null;
  dungNghe();
  soLanHong = 0;
  doi({ trang: 'cho-quet', qr: '', loi: '', quet: null });
  let soMa = 0;
  let phien = null;
  try {
    const moi = await new Zalo(TUY_CHON).loginQR({}, (e) => {
      if (so !== lan) { try { e.actions?.abort(); } catch { /* bỏ */ } return; }
      if (e.type === QR.QRCodeGenerated) {
        huyQR = () => e.actions.abort();
        const anh = e.data.image;
        doi({ trang: 'cho-quet', qr: anh.startsWith('data:') ? anh : `data:image/png;base64,${anh}` });
      } else if (e.type === QR.QRCodeExpired) {
        if (++soMa < 5) e.actions.retry();
        else { e.actions.abort(); doi({ trang: 'chua-noi', qr: '', loi: 'Mã QR đã hết hạn. Bấm lấy mã mới.' }); }
      } else if (e.type === QR.QRCodeScanned) {
        doi({ trang: 'da-quet', quet: { ten: e.data.display_name, anh: e.data.avatar } });
      } else if (e.type === QR.QRCodeDeclined) {
        e.actions.abort();
        doi({ trang: 'chua-noi', qr: '', loi: 'Bạn đã bấm từ chối trên điện thoại.' });
      } else if (e.type === QR.GotLoginInfo) {
        phien = e.data;
        doi({ trang: 'dang-noi', qr: '' });
      }
    });
    if (so !== lan) return;
    if (phien) fs.writeFileSync(TEP_PHIEN, JSON.stringify(phien), { mode: 0o600 });
    await batDauNghe(moi, so);
  } catch (e) {
    if (so !== lan) return;
    doi({ trang: 'chua-noi', qr: '', loi: tt.loi || `Chưa đăng nhập được: ${loiGon(e)}` });
    suKien('loi', `Đăng nhập Zalo chưa xong: ${loiGon(e)}`);
  }
}

export async function noiLai() {
  if (!fs.existsSync(TEP_PHIEN)) return;
  const so = ++lan;
  dungNghe();
  doi({ trang: 'dang-noi', loi: '', qr: '' });
  try {
    const moi = await new Zalo(TUY_CHON).login(JSON.parse(fs.readFileSync(TEP_PHIEN, 'utf8')));
    if (so !== lan) return;
    await batDauNghe(moi, so);
  } catch (e) {
    if (so === lan) henLai(`Chưa nối lại được Zalo: ${loiGon(e)}`);
  }
}

function henLai(lyDo) {
  soLanHong += 1;
  if (soLanHong > 8) {
    doi({ trang: 'mat-noi', loi: `${lyDo} Đã thử nhiều lần. Bấm "Nối lại", hoặc quét QR lại nếu phiên đã hết hạn.` });
    suKien('loi', 'Ngừng tự nối lại Zalo sau 8 lần hỏng.');
    return;
  }
  const giay = [5, 15, 30, 60, 120, 300, 600, 900][soLanHong - 1];
  doi({ trang: 'mat-noi', loi: `${lyDo} Tự thử lại sau ${giay} giây.` });
  suKien('loi', `${lyDo} Thử lại sau ${giay} giây.`);
  clearTimeout(henNoiLai);
  henNoiLai = setTimeout(noiLai, giay * 1000);
}

async function batDauNghe(moi, so) {
  api = moi;
  const uid = String(moi.getOwnId());
  let ten = '';
  let anh = '';
  try {
    const { profile } = await moi.fetchAccountInfo();
    ten = profile?.displayName || profile?.zaloName || '';
    anh = profile?.avatar || '';
  } catch { /* thiếu tên vẫn chạy được */ }
  if (so !== lan) return;
  moi.listener.on('connected', () => {
    if (so !== lan) return;
    soLanHong = 0;
    doi({ trang: 'da-noi', ten, anh, uid, loi: '', qr: '', quet: null });
    suKien('tot', `Đã nối Zalo${ten ? `: ${ten}` : ''}.`);
  });
  moi.listener.on('message', (m) => {
    if (so === lan) nhan(m, uid).catch((e) => suKien('loi', `Không xử lý được một tin: ${loiGon(e)}`));
  });
  moi.listener.on('error', () => {});
  moi.listener.on('closed', (ma) => {
    if (so !== lan) return;
    api = null;
    if (ma === 3000 || ma === 3003) {
      doi({ trang: 'mat-noi', loi: 'Zalo Web đang mở số này ở nơi khác nên bot bị ngắt. Đóng Zalo Web rồi bấm "Nối lại".' });
      suKien('loi', 'Bot bị ngắt vì Zalo Web mở cùng số ở nơi khác.');
    } else henLai('Mất kết nối Zalo.');
  });
  moi.listener.start({ retryOnClose: true });
}

export function dangXuat() {
  lan += 1;
  try { huyQR?.(); } catch { /* bỏ */ }
  huyQR = null;
  dungNghe();
  fs.rmSync(TEP_PHIEN, { force: true });
  doi({ trang: 'chua-noi', qr: '', ten: '', anh: '', uid: '', loi: '', quet: null });
  suKien('tin', 'Đã ngắt Zalo và xóa phiên đăng nhập trên máy.');
}

export function dongZalo() {
  lan += 1;
  dungNghe();
}

const NHAN = [[/photo|gif/, 'anh', 'Ảnh'], [/voice/, 'thoai', 'Tin thoại'], [/sticker/, 'sticker', 'Sticker'], [/video/, 'video', 'Video'],
  [/file/, 'tep', 'Tệp'], [/location/, 'vi-tri', 'Vị trí'], [/recommend|link/, 'lien-ket', 'Liên kết']];

/** Đổi nội dung tin Zalo (chữ, ảnh, tệp…) thành chữ đọc được để ghi vào sổ. */
export function docNoiDung(data) {
  const nd = data.content;
  if (typeof nd === 'string') return { loai: 'chu', chu: nd, duongDan: '' };
  const [, loai, nhan] = NHAN.find(([mau]) => mau.test(data.msgType || '')) || [null, 'khac', 'Tin khác'];
  const phu = [nd?.title, nd?.description].filter((s) => typeof s === 'string' && s.trim()).join(' · ');
  const href = typeof nd?.href === 'string' && /^https?:\/\//.test(nd.href) ? nd.href : '';
  return { loai, chu: `[${nhan}]${phu ? ` ${phu}` : ''}${loai === 'lien-ket' && href ? ` ${href}` : ''}`, duongDan: href };
}

/** Bỏ phần "@Tên" khỏi câu hỏi. */
export function boNhac(chu, nhac, uid) {
  return (nhac || []).filter((n) => String(n.uid) === uid).sort((a, b) => b.pos - a.pos)
    .reduce((s, n) => s.slice(0, n.pos) + s.slice(n.pos + n.len), chu).replace(/\s+/g, ' ').trim();
}

const dangHoiTen = new Map();
async function timTen(id, laNhom) {
  const cu = lay('SELECT * FROM cuoc WHERE id=?', id);
  if (cu?.ten) return;
  if (!dangHoiTen.has(id)) {
    dangHoiTen.set(id, (async () => {
      const cho = new Promise((_, hong) => setTimeout(() => hong(new Error('quá lâu')), 6000));
      try {
        if (laNhom) {
          const g = (await Promise.race([api.getGroupInfo(id), cho])).gridInfoMap?.[id];
          coCuoc({ id, loai: 'nhom', ten: g?.name || '', anh: g?.avt || '' });
          if (g?.totalMember) chay('UPDATE cuoc SET soNguoi=? WHERE id=?', g.totalMember, id);
        } else {
          const ds = (await Promise.race([api.getUserInfo(id), cho])).changed_profiles || {};
          const u = ds[id] || ds[`${id}_0`];
          coCuoc({ id, loai: 'rieng', ten: u?.displayName || u?.zaloName || '', anh: u?.avatar || '' });
          if (u?.avatar) chay('UPDATE lienHe SET anh=? WHERE id=?', u.avatar, id);
        }
      } catch { /* chưa có tên thì dùng tạm mã số */ } finally { dangHoiTen.delete(id); }
    })());
  }
  await dangHoiTen.get(id);
}

const hang = new Map(); // mỗi cuộc một hàng, để tin luôn được ghi đúng thứ tự
function nhan(m, uid) {
  const viec = (hang.get(m.threadId) || Promise.resolve()).then(() => xuLy(m, uid));
  const xong = viec.catch(() => {});
  hang.set(m.threadId, xong);
  xong.then(() => { if (hang.get(m.threadId) === xong) hang.delete(m.threadId); });
  return viec;
}

async function xuLy(m, uid) {
  const laNhom = m.type === ThreadType.Group;
  const d = m.data;
  const id = String(m.threadId);
  await timTen(id, laNhom);
  coCuoc({ id, loai: laNhom ? 'nhom' : 'rieng', ten: !laNhom && !m.isSelf ? d.dName || '' : '' });
  const nd = docNoiDung(d);
  const nhacBot = !m.isSelf && laNhom && ((d.mentions || []).some((n) => String(n.uid) === uid) || String(d.quote?.ownerId || '') === uid);
  await khiCoTin({
    cuoc: id, maTin: String(d.msgId), nguoi: String(d.uidFrom), ten: d.dName || '', cuaMinh: m.isSelf, ...nd,
    cauHoi: nd.loai === 'chu' ? boNhac(nd.chu, d.mentions, uid) : nd.chu, nhacBot, luc: Number(d.ts) || Date.now(), goc: d,
  });
}

export async function dongBoNhom() {
  if (!api) throw new Error('Chưa nối Zalo.');
  const ids = Object.keys((await api.getAllGroups()).gridVerMap || {});
  for (let i = 0; i < ids.length; i += 40) {
    const { gridInfoMap = {} } = await api.getGroupInfo(ids.slice(i, i + 40));
    for (const [id, g] of Object.entries(gridInfoMap)) {
      coCuoc({ id, loai: 'nhom', ten: g.name || '', anh: g.avt || '' });
      chay('UPDATE cuoc SET soNguoi=? WHERE id=?', g.totalMember || 0, id);
    }
  }
  return ids.length;
}

export function chiaTin(chu, max = 1800) {
  const ra = [];
  let con = chu.trim();
  while (con.length > max) {
    let cat = con.lastIndexOf('\n', max);
    if (cat < max / 2) cat = con.lastIndexOf(' ', max);
    if (cat < max / 2) cat = max;
    ra.push(con.slice(0, cat).trim());
    con = con.slice(cat).trim();
  }
  return con ? [...ra, con] : ra;
}

/** Gửi chữ vào một cuộc. Trả về mã từng tin đã gửi. */
export async function guiZalo(cuoc, chu, goc = null) {
  if (!api || tt.trang !== 'da-noi') throw new Error('Zalo chưa nối nên không gửi được.');
  const loai = cuoc.loai === 'nhom' ? ThreadType.Group : ThreadType.User;
  const { msgId } = (await api.sendMessage(goc && typeof goc.content === 'string' ? { msg: chu, quote: goc } : { msg: chu }, cuoc.id, loai)).message || {};
  return msgId ? String(msgId) : null;
}

export async function dangGo(cuoc) {
  try { await api?.sendTypingEvent(cuoc.id, cuoc.loai === 'nhom' ? ThreadType.Group : ThreadType.User); } catch { /* không quan trọng */ }
}
