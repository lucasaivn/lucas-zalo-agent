// Gửi tin ra Zalo, ghi vào sổ và nhật ký. Mọi tin bot gửi đều đi qua đây.
import { ghiNhatKy } from './bo-nao.js';
import { cauHinh } from './cau-hinh.js';
import { coCuoc, ghiTin, lay, phat, suKien } from './so-tin.js';
import { chiaTin, guiZalo } from './zalo.js';

let guiRa = guiZalo;
/** Chỉ dùng cho bài kiểm tra tự động và nhóm mẫu. */
export const datGuiGiaLap = (f) => { guiRa = f; };

const vuaGui = [];
const khoaChu = (s) => s.replace(/\s+/g, ' ').trim();
/** Zalo dội lại tin của chính bot; nhận ra để không tưởng là chủ tự nhắn. */
export const laTinBot = (tin) => vuaGui.some((v) => v.cuoc === tin.cuoc && (v.ma === tin.maTin || (!v.ma && v.chu === khoaChu(tin.chu))));

export function nhatKy(cuoc, tin) {
  try { ghiNhatKy(cuoc, tin); } catch (e) { suKien('loi', `Không ghi được nhật ký vào Obsidian: ${e.message}`); }
}

/** Gửi một câu và ghi vào sổ. `tag` là danh sách {id, ten} cần nhắc tên. Trả về mã các tin đã gửi. */
export async function guiVaGhi(cuoc, chu, { vai = 'bot', goc = null, tag = [] } = {}) {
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
    const tin = { cuoc: cuoc.id, maTin: dauVet.ma, nguoi: 'toi', ten, vai, chu: phan, luc: Date.now() };
    if (ghiTin(tin)) nhatKy(cuoc, tin);
  }
  phat('tin', { cuoc: cuoc.id });
  return ma;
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
