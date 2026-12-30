// Những việc AI được nhờ máy làm khi trò chuyện. AI chỉ đề nghị; phần kiểm tra và thực hiện nằm ở đây.
// Không có việc nào chạm tới file, lệnh hay mạng. Người thường chỉ tác động được tới đúng cuộc đang nói.
import { luuHoiDap, ngayMay } from './bo-nao.js';
import { capNhatHoSo, danVeCuoc, ghiNhoCuoc, layHoSo } from './ho-so.js';
import { chay, dsach, lay, phat, suKien } from './so-tin.js';
import { guiVaGhi, nhanChu } from './gui.js';
import { khachXinBaoGia } from './ban-hang.js';
import { khachCuaCuoc } from './crm.js';

// Chỉ lưu câu trả lời vào bộ não khi chính lời chủ có ý đó, không chỉ dựa vào AI.
const MUON_NHO = /nhớ|lưu|ghi lại|lần sau|từ nay|từ giờ|luôn trả lời|cứ trả lời/i;
const THU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
export const tenThu = (d) => THU[d.getDay()];
const mot = (s, n) => (typeof s === 'string' ? s.trim().slice(0, n) : '');

export function tenLap(ngay) {
  if (ngay === 'moi-ngay') return 'mỗi ngày';
  if (/^\d{4}-/.test(ngay)) { const [n, t, d] = ngay.split('-').map(Number); return `${tenThu(new Date(n, t - 1, d))} ${d}/${t}`; }
  // Xếp tuần bắt đầu từ thứ Hai, các ngày liền nhau thì gộp lại: thứ Hai tới thứ Bảy.
  const ds = ngay.split(',').map((x) => Number(x) || 7).sort((a, b) => a - b);
  const ten = (x) => THU[x % 7];
  if (ds.length > 2 && ds.at(-1) - ds[0] === ds.length - 1) return `${ten(ds[0])} tới ${ten(ds.at(-1))} hằng tuần`;
  return `${ds.map(ten).join(', ')} hằng tuần`;
}

function datNhac(cuoc, a, nguoi, nguoiTao, thu) {
  const m = mot(a.luc, 20).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  const noiDung = mot(a.noi_dung, 1500);
  if (!m || !noiDung) throw new Error('chưa rõ giờ hoặc nội dung');
  const [n, t, d, g, p] = m.slice(1).map(Number);
  const luc = new Date(n, t - 1, d, g, p);
  if (luc.getMonth() !== t - 1 || luc.getDate() !== d || g > 23 || p > 59) throw new Error('ngày giờ không có thật');
  const thuLap = [...new Set((Array.isArray(a.thu) ? a.thu : []).map(Number))].filter((x) => Number.isInteger(x) && x >= 0 && x <= 6).sort();
  if (a.lap === 'thu' && !thuLap.length) throw new Error('chưa rõ lặp vào thứ mấy');
  const lap = a.lap === 'ngay' ? 'moi-ngay' : a.lap === 'thu' ? thuLap.join(',') : '';
  if (!lap && luc < Date.now() - 60000) throw new Error('giờ đó đã qua');
  if (luc > Date.now() + 2 * 366 * 86400000) throw new Error('ngày quá xa');
  if (lay('SELECT COUNT(*) n FROM hen WHERE cuoc=? AND bat=1', cuoc.id).n >= 40) throw new Error('cuộc này đã có quá nhiều lịch nhắc');
  const tag = (Array.isArray(a.nguoi) ? a.nguoi : []).map((x) => nguoi.find((k) => k.ma === x)).filter(Boolean).slice(0, 10).map(({ id, ten }) => ({ id, ten }));
  const ngay = lap || ngayMay(luc);
  const gio = `${m[4]}:${m[5]}`;
  if (!thu) {
    // Lịch lặp hẹn từ hôm khác, hoặc giờ hôm nay đã qua, thì hôm nay chưa gửi.
    const qua = lap && (ngayMay(luc) > ngayMay() || gio <= new Date().toTimeString().slice(0, 5)) ? ngayMay() : '';
    chay("INSERT INTO hen(cuoc,kieu,noiDung,gio,ngay,tag,nguoiTao,lanCuoi) VALUES(?,'tin',?,?,?,?,?,?)", cuoc.id, noiDung, gio, ngay, JSON.stringify(tag), nguoiTao, qua);
    phat('hen');
  }
  return `⏰ ${gio} ${tenLap(ngay)}${tag.length ? `, nhắc ${tag.map((x) => x.ten).join(', ')}` : ''}: ${noiDung}`;
}

/** Ghi một câu bot chưa trả lời được vào danh sách chờ, và nhắn riêng cho chủ nếu đã chọn chủ. */
export async function hoiChu(cuoc, cauHoi, nguoi) {
  const hoi = mot(cauHoi, 600);
  if (!hoi) return;
  if (lay("SELECT COUNT(*) n FROM canHoi WHERE cuoc=? AND luc>?", cuoc.id, Date.now() - 3600000).n >= 10) return;
  if (lay("SELECT 1 x FROM canHoi WHERE cuoc=? AND trang='cho' AND hoi=?", cuoc.id, hoi)) return;
  const so = Number(chay('INSERT INTO canHoi(cuoc,nguoi,tenNguoi,hoi,luc) VALUES(?,?,?,?,?)', cuoc.id, nguoi?.id || '', nguoi?.ten || '', hoi, Date.now()).lastInsertRowid);
  phat('can-hoi');
  const ma = await nhanChu(`❓ Câu số ${so}, từ ${cuoc.loai === 'nhom' ? `nhóm "${cuoc.ten}"` : `tin nhắn riêng của ${cuoc.ten || 'một người'}`}${nguoi?.ten && cuoc.loai === 'nhom' ? `, ${nguoi.ten} hỏi` : ''}:\n${hoi}\n\nEm chưa có thông tin. Anh/chị trả lời ngay ở đây, em chuyển lại giúp.`);
  if (ma) chay('UPDATE canHoi SET maTinBao=? WHERE so=?', ma, so);
}

/** Chủ đã trả lời: chuyển câu trả lời về đúng cuộc, và lưu vào bộ não nếu chủ muốn. */
export async function traLoiHo(so, chu, { nho = false } = {}) {
  const c = lay("SELECT * FROM canHoi WHERE so=? AND trang='cho'", so);
  if (!c) throw new Error('câu này không còn trong danh sách chờ');
  const traLoi = mot(chu, 4000);
  if (!traLoi) throw new Error('chưa có nội dung trả lời');
  const cuoc = lay('SELECT * FROM cuoc WHERE id=?', c.cuoc);
  chay("UPDATE canHoi SET trang='dang-gui' WHERE so=?", so);
  try {
    await guiVaGhi(cuoc, traLoi, { tag: c.nguoi ? [{ id: c.nguoi, ten: c.tenNguoi }] : [] });
  } catch (e) {
    chay("UPDATE canHoi SET trang='cho' WHERE so=?", so);
    throw e;
  }
  chay("UPDATE canHoi SET trang='xong', traLoi=?, lucTra=? WHERE so=?", traLoi, Date.now(), so);
  phat('can-hoi');
  return { cuoc, ghiChu: nho ? luuHoiDap(c.hoi, traLoi) : '' };
}

/**
 * Làm những việc AI đề nghị. Trả về các dòng xác nhận do máy viết, để người dùng biết việc nào làm thật.
 * thu = chat thử: chỉ nói sẽ làm gì. nhomCuaChu = danh sách {ma, cuoc, nguoi} khi người nhắn chính là chủ.
 */
export async function thucHien(cuoc, viec, { nguoi = [], nguoiHoi = null, thu = false, nhomCuaChu = null, loiChu = '' } = {}) {
  const dong = [];
  for (const a of (Array.isArray(viec) ? viec : []).slice(0, 15)) {
    const nhom = nhomCuaChu?.find((g) => g.ma === a?.nhom);
    try {
      if (a?.viec === 'nhac') {
        if (a.nhom && !nhom) throw new Error('không rõ nhóm nào');
        dong.push(`${datNhac(nhom?.cuoc || cuoc, a, nhom?.nguoi || nguoi, nguoiHoi?.ten || '', thu)}${nhom ? ` (nhóm ${nhom.cuoc.ten})` : ''}`);
      } else if (a?.viec === 'bo_nhac') {
        const noi = nhomCuaChu ? [cuoc.id, ...nhomCuaChu.map((g) => g.cuoc.id)] : [cuoc.id];
        const h = lay('SELECT * FROM hen WHERE so=? AND bat=1', Number(a.so) || 0);
        if (!h || !noi.includes(h.cuoc)) throw new Error('không thấy lịch này');
        if (!thu) { chay('UPDATE hen SET bat=0 WHERE so=?', h.so); phat('hen'); }
        dong.push(`🔕 Đã bỏ nhắc ${h.gio} ${tenLap(h.ngay)}: ${h.noiDung}`);
      } else if (a?.viec === 'ghi_nho') {
        const chu = mot(a.noi_dung, 400);
        if (!chu) throw new Error('chưa rõ cần nhớ gì');
        if (!thu) ghiNhoCuoc(cuoc.id, chu, nguoiHoi?.ten || 'không rõ');
        dong.push(`📝 Đã nhớ${nhomCuaChu ? ' (chỉ dùng khi nói riêng với anh/chị)' : ''}: ${chu}`);
      } else if (a?.viec === 'bao_gia') {
        const k = khachCuaCuoc(cuoc.id);
        // Lỗi ở đây là chuyện nội bộ (sai mã, chưa có hàng): báo người bán, không viết vào tin gửi khách.
        if (k && !thu) await khachXinBaoGia(k, a.dong).catch((e) => { suKien('loi', `Chưa soạn được báo giá cho "${k.ten}": ${e.message}`); return nhanChu(`🧾 ${k.ten} nhờ báo giá nhưng em chưa soạn được: ${e.message} Anh/chị soạn giúp em ở trang Báo giá.`); });
      } else if (a?.viec === 'hoi_chu') {
        if (thu) dong.push(`(Trên Zalo thật, câu này được chuyển cho chủ: ${mot(a.cau_hoi, 300)})`);
        else if (!nhomCuaChu) await hoiChu(cuoc, a.cau_hoi, nguoiHoi);
      } else if (a?.viec === 'tra_loi_ho' && nhomCuaChu) {
        const kq = await traLoiHo(Number(a.so) || 0, a.noi_dung, { nho: a.nho === true && MUON_NHO.test(loiChu) });
        dong.push(`✅ Đã gửi vào "${kq.cuoc.ten}": ${mot(a.noi_dung, 300)}${kq.ghiChu ? `\n📚 Đã lưu vào ghi chú "${kq.ghiChu}"` : ''}`);
      } else if (a?.viec === 'nho_chung' && nhomCuaChu) {
        const hoi = mot(a.hoi, 300);
        const dap = mot(a.tra_loi, 2000);
        if (!hoi || !dap) throw new Error('chưa rõ câu hỏi hoặc câu trả lời cần nhớ');
        if (!MUON_NHO.test(loiChu)) throw new Error('anh/chị chưa dặn nhớ câu này');
        dong.push(`📚 Đã lưu vào ghi chú "${luuHoiDap(hoi, dap)}". Từ giờ ai hỏi em cũng trả lời theo ý này: ${dap}`);
      } else if (a?.viec === 'dan_nhom' && nhomCuaChu) {
        const chu = mot(a.noi_dung, 1500);
        if (!nhom || !chu) throw new Error('không rõ nhóm hoặc nội dung');
        const cu = layHoSo(nhom.cuoc.id).chuDan;
        danVeCuoc(nhom.cuoc.id, a.thay_the === true ? chu : `${cu}\n${chu}`.trim());
        capNhatHoSo(nhom.cuoc.id).catch((e) => suKien('loi', `Chưa cập nhật được hồ sơ "${nhom.cuoc.ten}": ${e.message}`));
        dong.push(`📝 Đã ghi vào hồ sơ nhóm "${nhom.cuoc.ten}".`);
      }
    } catch (e) {
      dong.push(`⚠️ Chưa làm được${a?.viec === 'nhac' ? ` lịch nhắc "${mot(a.noi_dung, 80)}"` : ''}: ${e.message}.`);
    }
  }
  return dong.filter(Boolean);
}

export const lichCua = (id) => dsach('SELECT * FROM hen WHERE cuoc=? AND bat=1 ORDER BY ngay, gio LIMIT 40', id);
