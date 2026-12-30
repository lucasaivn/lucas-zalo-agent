// Gửi tin ra Zalo, ghi vào sổ và nhật ký. Mọi tin bot gửi đều đi qua đây.
import { ghiNhatKy } from './bo-nao.js';
import { cauHinh } from './cau-hinh.js';
import { coCuoc, ghiTin, lay, phat, suKien } from './so-tin.js';
import fs from 'node:fs';
import path from 'node:path';
import { chiaTin, guiTepZalo, guiZalo, trangThaiZalo } from './zalo.js';

let guiRa = guiZalo;
let guiTepRa = guiTepZalo;
let giaLap = false;
/** Chỉ dùng cho bài kiểm tra tự động và chế độ mẫu. */
export const datGuiGiaLap = (f, fTep = async (c, t) => f(c, `[Tệp] ${t.ten}`)) => { guiRa = f; guiTepRa = fTep; giaLap = true; };
export const sanSangGui = () => giaLap || trangThaiZalo().trang === 'da-noi';

const vuaGui = [];
const khoaChu = (s) => s.replace(/\s+/g, ' ').trim();
/** Zalo dội lại tin của chính bot; nhận ra để không tưởng là chủ tự nhắn. */
const dangGuiTep = new Map(); // ảnh, tệp dội về không mang chữ mình viết, nên nhận ra bằng thời điểm đang gửi
export const laTinBot = (tin) => (tin.loai !== 'chu' && (dangGuiTep.get(tin.cuoc) || 0) > Date.now()) || vuaGui.some((v) => v.cuoc === tin.cuoc && (v.ma === tin.maTin || (!v.ma && v.chu === khoaChu(tin.chu))));

export function nhatKy(cuoc, tin) {
  try { ghiNhatKy(cuoc, tin); } catch (e) { suKien('loi', `Không ghi được nhật ký vào Obsidian: ${e.message}`); }
}

/** Gửi một câu và ghi vào sổ. `tag` là danh sách {id, ten} cần nhắc tên. Trả về mã các tin đã gửi. */
export async function guiVaGhi(cuoc, chu, { vai = 'bot', goc = null, tag = [], loai = 'chu' } = {}) {
  const ten = vai === 'bot' ? cauHinh().bot.ten : 'Tôi';
  let dau = '';
  const nhac = [];
  if (cuoc.loai === 'nhom') {
    for (const n of tag) {
      const t = `@${n.ten}`;
      nhac.push({ uid: n.id, pos: dau.length, len: t.length });
      dau += `${t} `;
    }
  }
  const ma = [];
  for (const [i, phan] of chiaTin(dau + chu).entries()) {
    const dauVet = { cuoc: cuoc.id, chu: khoaChu(phan), ma: null };
    vuaGui.push(dauVet);
    if (vuaGui.length > 200) vuaGui.shift();
    try {
      dauVet.ma = await guiRa(cuoc, phan, i === 0 ? goc : null, i === 0 ? nhac : []);
    } catch (e) {
      vuaGui.splice(vuaGui.indexOf(dauVet), 1);
      throw e;
    }
    ma.push(dauVet.ma);
    const tin = { cuoc: cuoc.id, maTin: dauVet.ma, nguoi: 'toi', ten, vai, loai, chu: phan, luc: Date.now() };
    if (ghiTin(tin)) nhatKy(cuoc, tin);
  }
  phat('tin', { cuoc: cuoc.id });
  return ma;
}

/** Gửi một ảnh hoặc tệp từ máy, rồi ghi vào sổ. */
export async function guiTepVaGhi(cuoc, duong, { ten = path.basename(duong), vai = 'bot', loai = 'chu' } = {}) {
  dangGuiTep.set(cuoc.id, Date.now() + 120000);
  let ma = null;
  try { ma = await guiTepRa(cuoc, { ten, duong, data: fs.readFileSync(duong) }); } finally { dangGuiTep.set(cuoc.id, Date.now() + 15000); }
  const tin = { cuoc: cuoc.id, maTin: ma, nguoi: 'toi', ten: vai === 'bot' ? cauHinh().bot.ten : 'Tôi', vai, loai, chu: `[${/\.(jpe?g|png)$/i.test(ten) ? 'Ảnh' : 'Tệp'}] ${ten}`, luc: Date.now() };
  if (ghiTin(tin)) nhatKy(cuoc, tin);
  phat('tin', { cuoc: cuoc.id });
}

/** Nhắn riêng cho chủ bot. Trả về mã tin, hoặc null nếu chưa chọn chủ hay chưa gửi được. */
export async function nhanChu(chu) {
  const { chuId } = cauHinh().bot;
  if (!chuId) return null;
  try {
    const cuoc = coCuoc({ id: chuId, loai: 'rieng', ten: lay('SELECT ten FROM lienHe WHERE id=?', chuId)?.ten || '' });
    return (await guiVaGhi(cuoc, chu))[0] || 'da-gui';
  } catch (e) {
    suKien('loi', `Chưa nhắn riêng được cho chủ: ${e.message}. Hãy kết bạn giữa số chủ và số bot.`);
    return null;
  }
}
