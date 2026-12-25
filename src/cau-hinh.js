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
