// Cấu hình của bot, lưu ở data/cau-hinh.json (thư mục data/ không bao giờ đẩy lên GitHub).
import fs from 'node:fs';
import path from 'node:path';

export const GOC = path.resolve(import.meta.dirname, '..');
export const DU_LIEU = path.resolve(process.env.BOT_DU_LIEU || path.join(GOC, 'data'));
fs.mkdirSync(DU_LIEU, { recursive: true });
const TEP = path.join(DU_LIEU, 'cau-hinh.json');

export const MAC_DINH = {
  bot: {
    bat: false, // công tắc tổng: tắt thì bot chỉ nghe và ghi
    ten: 'Trợ lý AI',
    nhiemVu: 'Trả lời câu hỏi về sản phẩm, giá, chính sách và thông tin của doanh nghiệp. Khách muốn mua hoặc đặt thì hỏi nhu cầu và báo người phụ trách liên hệ lại.',
    tinhCach: 'Xưng "em", gọi người nhắn là "anh/chị". Thân thiện, trả lời ngắn gọn, đi thẳng vào ý.',
    khongLam: 'Không tự giảm giá, không hứa thay chủ, không bàn chuyện riêng của khách khác.',
    ghiNho: '',
    cheDoNhom: 'tag',
    cheDoRieng: 'luon',
    soTinNguCanh: 30,
    nghiKhiChuNhan: 30, // số phút bot im sau khi chủ tự nhắn vào cuộc đó
    toiDaMoi10Phut: 15,
    chuId: '', // mã Zalo của chủ bot: người được bot hỏi lại và báo việc
    hieuNhom: 'tra-loi', // lập hồ sơ: 'tat', 'tra-loi' (nhóm bot được nói) hoặc 'tat-ca'
    moiBaoNhieuTin: 30, // cứ từng này tin mới thì đọc lại để cập nhật hồ sơ nhóm
    noiTiep: 2, // số phút người vừa được trả lời có thể hỏi tiếp mà không cần tag
    docTep: true, // đọc file Word, PDF, slide, Excel thả vào nhóm
  },
  boNao: { duongDan: path.join(GOC, 'bo-nao-mau'), thuMuc: ['*'], ghiHoiThoai: true },
  crm: {
    tuThem: false, // người lạ nhắn riêng thì tự đưa vào sổ khách
    tuPhanTich: true, // có tin mới thì AI tự đọc lại và cập nhật khách
    tuGuiBaoGia: false, // khách nhờ báo giá: tắt thì bot soạn nháp chờ người bán duyệt
    nhacSang: true, // mỗi sáng nhắn cho chủ danh sách khách cần chăm
    gioNhac: '08:00',
    tuHop: false, // quên họp sale thì sau nửa đêm agent tự viết biên bản
    soanSang: false, // mỗi sáng AI soạn sẵn tin cho khách tới hẹn, chờ người bán duyệt
    // Luồng bán hàng: nhacSau là số ngày không ai liên hệ thì nhắc, 0 là không nhắc. loai: mo, thang, thua.
    luong: [
      { ma: 'moi', ten: 'Khách mới', loai: 'mo', nhacSau: 1, moTa: 'Vừa nhắn hoặc vừa được nhập, chưa rõ cần gì.', viec: 'Chào, hỏi nhu cầu: dùng ở đâu, phòng rộng bao nhiêu, cần mấy cái.' },
      { ma: 'tim-hieu', ten: 'Đang tìm hiểu', loai: 'mo', nhacSau: 2, moTa: 'Đã nói nhu cầu, đang hỏi mẫu và thông số.', viec: 'Gợi ý 1 tới 2 mẫu hợp nhất kèm lý do, rồi mời nhận báo giá.' },
      { ma: 'bao-gia', ten: 'Đã báo giá', loai: 'mo', nhacSau: 2, moTa: 'Đã nhận báo giá, chưa trả lời dứt khoát.', viec: 'Hỏi khách đã xem báo giá chưa, còn vướng chỗ nào.' },
      { ma: 'can-nhac', ten: 'Đang cân nhắc', loai: 'mo', nhacSau: 3, moTa: 'Đang so sánh, hỏi giảm giá, chờ người nhà hoặc sếp quyết.', viec: 'Gỡ đúng điều khách băn khoăn, xin một mốc quyết định.' },
      { ma: 'chot', ten: 'Đã chốt', loai: 'thang', nhacSau: 3, moTa: 'Đồng ý mua, đang giao hoặc lắp.', viec: 'Báo lịch giao, sau khi lắp thì hỏi dùng có ổn không.' },
      { ma: 'sau-ban', ten: 'Chăm sóc sau bán', loai: 'thang', nhacSau: 90, moTa: 'Đã dùng ổn, giữ quan hệ.', viec: 'Hỏi thăm, nhắc bảo dưỡng, xin giới thiệu người quen.' },
      { ma: 'khong-mua', ten: 'Không mua', loai: 'thua', nhacSau: 0, moTa: 'Từ chối hoặc đã mua nơi khác.', viec: 'Cảm ơn, hỏi lý do, không nhắn thêm trừ dịp lễ.' },
    ],
  },
  congTy: { ten: 'Cửa hàng của bạn', sdt: '', diaChi: '', web: '', hanBaoGia: 7, dieuKhoan: '', nganHang: '', soTk: '', chuTk: '', phanCoc: 30, baoDuong: 6 }, // phanCoc: phần trăm cọc gợi ý; baoDuong: mấy tháng nhắc một lần, 0 là không nhắc
  // Gửi tin theo nhóm: đi chậm và có trần mỗi ngày để giảm nguy cơ Zalo khóa số.
  gui: { cachTu: 45, cachDen: 120, moiNgay: 50, tuGio: '08:00', denGio: '20:30' },
  ai: { nguon: 'codex', codexModel: '', claudeModel: 'sonnet', apiUrl: '', apiKey: '', apiModel: '' },
};

const laObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function tron(goc, moi) {
  const kq = { ...goc };
  for (const k of Object.keys(goc)) {
    if (moi?.[k] === undefined) continue;
    if (laObj(goc[k])) kq[k] = tron(goc[k], moi[k]);
    else if (typeof moi[k] === typeof goc[k] && Array.isArray(moi[k]) === Array.isArray(goc[k])) kq[k] = moi[k];
  }
  return kq;
}

let hienTai = MAC_DINH;
if (fs.existsSync(TEP)) {
  try {
    hienTai = tron(MAC_DINH, JSON.parse(fs.readFileSync(TEP, 'utf8')));
  } catch (e) {
    throw new Error(`File cấu hình ${TEP} bị hỏng (${e.message}). Sửa lại hoặc đổi tên file đó rồi chạy lại.`);
  }
}

export const cauHinh = () => hienTai;

export function luuCauHinh(phan) {
  hienTai = tron(hienTai, phan);
  const tam = TEP + '.tam';
  fs.writeFileSync(tam, JSON.stringify(hienTai, null, 2), { mode: 0o600 });
  fs.renameSync(tam, TEP);
  return hienTai;
}
