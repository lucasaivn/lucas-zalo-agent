// Trang quản trị. Mỗi trang là một hàm trong TRANG; dữ liệu lấy từ /api của bot trên máy này.
import { themBanHang, VE_LAI } from './ban-hang.js';
import { batMeo } from './do-thi.js';
import { apGiaoDien, docGiaoDien } from './trang-chu.js';

apGiaoDien();
batMeo();

const $ = (s, g = document) => g.querySelector(s);
const $$ = (s, g = document) => [...g.querySelectorAll(s)];
const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const so = (n) => Number(n || 0).toLocaleString('vi-VN');

const HINH = {
  nha: 'M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5', thu: 'M4 5h16v11H9l-5 4z', nguoi: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  nhom: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20a7 7 0 0114 0M16 4.5a3.5 3.5 0 010 6.5M18 14a7 7 0 014 6', bot: 'M12 3v4M5 7h14v12H5zM9 12v2M15 12v2M2 12v3M22 12v3',
  sach: 'M4 5a2 2 0 012-2h14v16H6a2 2 0 00-2 2zM4 21V5M20 19v2H6', gio: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', ai: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16v4M17 18h4',
  noi: 'M9 15l6-6M10 6l2-2a4.5 4.5 0 016.5 6.5l-2 2M14 18l-2 2A4.5 4.5 0 015.5 13.5l2-2', so: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4', thuNghiem: 'M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M7.5 15h9',
  hoi: 'M4 5h16v11H9l-5 4zM10 8.5a2 2 0 113 1.7c-.7.4-1 .7-1 1.3M12 13.6v.1',
  tim: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4', trang: 'M20 14A8 8 0 1110 4a6.5 6.5 0 0010 10z', menu: 'M4 6h16M4 12h16M4 18h16', gui: 'M4 12l16-8-6 16-3-6z', canh: 'M12 4l9 16H3zM12 10v4M12 17v.1', duoc: 'M5 12l5 5 9-10', tai: 'M20 11A8 8 0 006 6L4 8M4 4v4h4M4 13a8 8 0 0014 5l2-2M20 20v-4h-4', lui: 'M15 5l-7 7 7 7', tin: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 8v.1', bang: 'M4 20V10M10 20V4M16 20v-7M21 20H3',
};
const i = (t) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${HINH[t]}"/></svg>`;

async function goi(duong, than) {
  let r;
  try {
    r = await fetch(`/api/${duong}`, than ? { method: 'POST', headers: { 'content-type': 'application/json', 'x-bot': '1' }, body: JSON.stringify(than) } : {});
  } catch { throw new Error('Bot đã dừng. Mở lại file chay.bat rồi tải lại trang này.'); }
  const j = await r.json();
  if (!r.ok) throw new Error(j.loi || 'Có lỗi.');
  return j;
}
function bao(chu, hong = false) {
  const d = document.createElement('div');
  d.textContent = chu;
  if (hong) d.className = 'hong';
  $('#bao').append(d);
  setTimeout(() => d.remove(), hong ? 8000 : 3500);
}
/** Chạy một việc sau khi bấm nút: khóa nút trong lúc chờ, báo lỗi nếu hỏng. */
async function lam(nut, viec, xong) {
  if (nut) nut.disabled = true;
  try { const kq = await viec(); if (xong) bao(xong); return kq; } catch (l) { bao(l.message, true); return undefined; } finally { if (nut) nut.disabled = false; }
}

const cungNgay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
const gio = (t) => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
const ngay = (t) => new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const luc = (t) => (!t ? '' : cungNgay(t, Date.now()) ? gio(t) : `${gio(t)} ${ngay(t).slice(0, 5)}`);
const MAU = ['m-cam', 'm-xanh', 'm-la', 'm-tim', 'm-vang'];
const tenCuoc = (c) => c.ten || c.tenCuoc || `${c.loai === 'nhom' ? 'Nhóm' : 'Người'} ${String(c.id || c.cuoc || '').slice(-5)}`;
function anh(c) {
  const t = tenCuoc(c).trim();
  if (/^https:\/\//.test(c.anh || '')) return `<img class="anh" src="${e(c.anh)}" alt="" loading="lazy" referrerpolicy="no-referrer">`;
  const mau = MAU[[...String(c.id || t)].reduce((s, k) => s + k.charCodeAt(0), 0) % MAU.length];
  return `<span class="anh ${mau}" aria-hidden="true">${e((t.match(/[\p{L}\p{N}]+/gu) || ["?"]).slice(0, 2).map((x) => [...x][0]).join('').toUpperCase())}</span>`;
}
const trong = (hinh, chu) => `<div class="trong">${i(hinh)}<div>${chu}</div></div>`;
const CHE_DO = { nghe: ['Chỉ nghe và ghi', 'm-vang'], tag: ['Trả lời khi được tag', 'm-xanh'], luon: ['Trả lời mọi tin', 'm-la'] };
const nhanCheDo = (c) => (c.nghiDen > Date.now() ? `<span class="nhan m-tim">Bot nghỉ tới ${gio(c.nghiDen)}</span>` : `<span class="nhan ${CHE_DO[c.cheDoThat][1]}">${CHE_DO[c.cheDoThat][0]}</span>`);
const chonCheDo = (c, thuocTinh = '') => `<select ${thuocTinh} aria-label="Cách trả lời của ${e(tenCuoc(c))}"><option value="">Theo mặc định</option>${Object.entries(CHE_DO)
  .filter(([k]) => c.loai === 'nhom' || k !== 'tag').map(([k, v]) => `<option value="${k}" ${c.cheDo === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>`;
const tieu = (t, mo, phai = '') => `<div class="tieu"><div><h1>${t}</h1><p>${mo}</p></div><div class="phai">${phai}</div></div>`;
const the = (cot, mau, hinh, ten, than, phai = '') => `<section class="the ${cot}"><header><span class="o-hinh ${mau}">${i(hinh)}</span><h2>${ten}</h2><div class="phai">${phai}</div></header>${than}</section>`;
const canh = (mau, hinh, chu) => `<div class="canh ${mau}">${i(hinh)}<div>${chu}</div></div>`;

let chung = null;
// Mỗi biểu tượng bên trái là một nhóm; các trang trong nhóm là thẻ ở đầu trang.
const NHOM = [
  ['Trang chủ', 'bang', [['bang', 'Tổng quan'], ['duyet', 'Duyệt nhanh'], ['hop', 'Họp sale'], ['bao-cao', 'Báo cáo']]],
  ['Hộp thư', 'thu', [['hop-thu', 'Hộp thư'], ['can-tra-loi', 'Cần bạn trả lời'], ['chat-thu', 'Chat thử']]],
  ['Khách', 'nguoi', [['khach', 'Khách hàng'], ['doi-tac', 'Đối tác'], ['lien-he', 'Liên hệ']]],
  ['Bán hàng', 'phieu', [['bao-gia', 'Báo giá'], ['don-hang', 'Đơn hàng'], ['kho', 'Kho hàng']]],
  ['Chăm sóc', 'qua', [['gui-tin', 'Gửi tin theo nhóm'], ['ngay-le', 'Tự chúc ngày lễ'], ['tu-dong', 'Hẹn giờ']]],
  ['Bot', 'bot', [['bot', 'Tính cách bot'], ['kien-thuc', 'Bộ não Obsidian'], ['nhom', 'Nhóm Zalo'], ['tong-quan', 'Hoạt động']]],
  ['Cấu hình', 'chinh', [['giao-dien', 'Giao diện'], ['luong', 'Luồng bán hàng'], ['zalo', 'Kết nối Zalo'], ['ai', 'AI'], ['nhat-ky', 'Nhật ký']]],
];
const TT_ZALO = { 'chua-noi': ['Zalo chưa nối', 'm-vang'], 'cho-quet': ['Chờ quét QR', 'm-xanh'], 'da-quet': ['Chờ xác nhận', 'm-xanh'], 'dang-noi': ['Đang nối Zalo', 'm-xanh'], 'da-noi': ['Zalo đã nối', 'm-la'], 'mat-noi': ['Mất kết nối', 'm-do'] };

const BI_DANH = { sale: 'bang' };
const dangO = () => { const t = location.hash.slice(2).split('/')[0]; return BI_DANH[t] || t || (chung?.soKhach ? 'bang' : 'tong-quan'); };
const MUC_CHA = { 'ho-so': 'nhom' }; // trang con thì sáng mục cha
const thamSo = () => decodeURIComponent(location.hash.slice(2).split('/')[1] || '');

function veKhung() {
  const t = MUC_CHA[dangO()] || dangO();
  const nhom = NHOM.find((n) => n[2].some((x) => x[0] === t)) || NHOM[0];
  const dem = { 'hop-thu': chung.chuaDoc, 'can-tra-loi': chung.canHoi, duyet: chung.canDuyet };
  const tongDem = (n) => n[2].reduce((s, x) => s + (dem[x[0]] || 0), 0);
  const nut = (n) => { const d = tongDem(n); return `<a class="muc" href="#/${n[2][0][0]}" ${n === nhom ? 'aria-current="page"' : ''}>${i(n[1])}${n[0]}${d ? `<b>${d > 99 ? '99+' : d}</b>` : ''}</a>`; };
  $('#ben').innerHTML = `<a class="hieu" href="https://lucas.ai.vn" target="_blank" rel="noopener" title="${e(chung.cauHinh.bot.ten)}, bộ mẫu của lucas.ai.vn"><img src="/logo.svg" alt="lucas.ai.vn"></a>${NHOM.slice(0, -1).map(nut).join('')}<div class="day-ben">${nut(NHOM.at(-1))}</div>`;
  const z = chung.mau ? ['Chế độ mẫu, không gửi Zalo thật', 'm-tim'] : TT_ZALO[chung.zalo.trang];
  if (!$('#dau .day')) {
    $('#dau').innerHTML = `<h1></h1><nav class="the-trang" aria-label="Trang trong mục"></nav><div class="day"><form class="tim">${i('tim')}<input type="search" placeholder="Tìm tin nhắn" aria-label="Tìm trong mọi tin nhắn"></form><span id="tt-dau" class="hang" style="flex-wrap:nowrap"></span></div>`;
    $('#dau form').onsubmit = (ev) => { ev.preventDefault(); timTin($('#dau input').value.trim()); };
  }
  $('#dau h1').textContent = nhom[0];
  $('#dau .the-trang').innerHTML = nhom[2].map(([id, ten]) => `<a href="#/${id}" ${id === t ? 'aria-current="page"' : ''}>${ten}${dem[id] ? `<b>${dem[id]}</b>` : ''}</a>`).join('');
  $('#tt-dau').innerHTML = `${!chung.mau && !chung.soKhach ? '<button class="nut chinh an-nho" data-mo-mau>Xem dữ liệu mẫu</button>' : ''}<a class="nhan ${z[1]} an-nho" href="#/zalo" style="text-decoration:none">${z[0]}</a>
    <button class="cong" role="switch" aria-checked="${chung.cauHinh.bot.bat}" id="cong-tong"><i></i>${chung.cauHinh.bot.bat ? 'Bot trả lời' : 'Bot chỉ nghe'}</button>
    <button class="nut vuong" id="doi-mau" aria-label="Đổi nền sáng, tối" title="Đổi nền sáng, tối">${i('trang')}</button>`;
  $('#cong-tong').onclick = (ev) => lam(ev.currentTarget, async () => { await goi('bot', { bat: !chung.cauHinh.bot.bat }); await napChung(); if (['tong-quan', 'bot'].includes(dangO())) await ve(); });
  $('#doi-mau').onclick = async () => { const g = docGiaoDien(); apGiaoDien({ bo: g.bo === 'sang' ? 'tim' : 'sang', mau: '' }); if (dangO() === 'giao-dien') await ve(); };
}
function moBen(mo) { $('#ben').classList.toggle('mo-ra', mo); $('#phu-ben').hidden = !mo; }
// Bot mới thì sổ khách trống: một nút là sang cửa hàng mẫu đủ dữ liệu.
document.addEventListener('click', (ev) => {
  const n = ev.target.closest?.('[data-mo-mau]');
  if (n) lam(n, async () => { const cu = n.textContent; n.textContent = 'Đang mở, chờ chút...'; try { const { cong } = await goi('mo-mau', {}); location.href = `http://${location.hostname}:${cong}/#/bang`; } finally { n.textContent = cu; } });
});
async function napChung() { chung = await goi('chung'); veKhung(); }

function hop(html, khiMo) {
  const h = $('#hop');
  h.className = '';
  h.innerHTML = html;
  if (!h.open) h.showModal();
  $$('[data-dong]', h).forEach((n) => { n.onclick = () => h.close(); });
  khiMo?.(h);
}
async function timTin(q) {
  if (!q) return;
  const ds = await lam(null, () => goi(`tim-tin?q=${encodeURIComponent(q)}`));
  if (!ds) return;
  hop(`<h2>Tìm “${e(q)}”</h2>${ds.map((t) => `<a class="dong" href="${t.cuoc === 'web' ? '#/chat-thu' : `#/hop-thu/${encodeURIComponent(t.cuoc)}`}" data-dong><div class="giua"><b>${e(t.ten)}</b> <span class="mo nho">trong ${e(tenCuoc({ ...t, ten: t.tenCuoc, id: t.cuoc }))}, ${luc(t.luc)}</span><div class="hai-dong">${e(t.chu)}</div></div></a>`).join('') || trong('tim', 'Không có tin nào khớp.')}<div class="cuoi"><button class="nut" data-dong>Đóng</button></div>`);
}

const nguonCua = (l) => { const ds = JSON.parse(l.nguon || '[]'); return ds.length ? `Đã tra: ${ds.map((n) => e(n.replace(/\.md$/, ''))).join(', ')}` : 'Không dùng ghi chú hay file nào'; };
const dongLuot = (l) => `<div class="dong"><span class="o-hinh ${l.loi ? 'm-do' : 'm-tim'}">${i(l.loi ? 'canh' : 'ai')}</span><div class="giua"><div class="hai-dong"><b>${e(l.hoi)}</b></div><div class="hai-dong ${l.loi ? '' : 'mo'}">${e(l.loi || l.tra)}</div><div class="mo nho">${e(l.cuoc === 'web' ? 'Chat thử' : tenCuoc({ ...l, ten: l.tenCuoc, id: l.cuoc }))}, ${luc(l.luc)}, ${e(l.ai)}, ${(l.ms / 1000).toFixed(1).replace('.', ',')} giây. ${l.loi ? '' : nguonCua(l)}</div></div></div>`;
const dongSuKien = (s) => `<div class="dong"><span class="o-hinh ${s.muc === 'loi' ? 'm-do' : s.muc === 'tot' ? 'm-la' : 'm-xanh'}">${i(s.muc === 'loi' ? 'canh' : s.muc === 'tot' ? 'duoc' : 'tin')}</span><div class="giua" style="overflow-wrap:anywhere">${e(s.chu)}<div class="mo nho">${luc(s.luc)}</div></div></div>`;

const tenThu = (ds) => { const t = (x) => (x === 7 ? 'Chủ nhật' : `Thứ ${x + 1}`); return ds.length > 2 && ds.at(-1) - ds[0] === ds.length - 1 ? `${t(ds[0])} tới ${t(ds.at(-1))}` : ds.map(t).join(', '); };
const tenNgay = (n) => (n === 'moi-ngay' ? 'Mỗi ngày' : /^\d{4}/.test(n) ? `Một lần, ${n.split('-').reverse().join('/')}` : tenThu(n.split(',').map((x) => Number(x) || 7).sort((a, b) => a - b)));

let lanVe = 0;
/** Tải dữ liệu để vẽ trang; nếu người dùng đã sang trang khác thì bỏ, không vẽ đè. */
async function nap(duong) {
  const lan = lanVe;
  const kq = await goi(duong);
  if (lan !== lanVe) throw new Error('đã sang trang khác');
  return kq;
}
let soNgay = 7;
let boLoc = 'tat-ca';
const TRANG = {
  async 'tong-quan'(g) {
    const d = await nap(`tong-quan?ngay=${soNgay}`);
    const z = chung.zalo.trang === 'da-noi';
    const buoc = [[chung.ai.sanSang, 'ai', 'ai', 'Đăng nhập AI', chung.ai.sanSang ? `Đang dùng ${chung.ai.ten}` : 'Dùng gói ChatGPT hoặc Claude của bạn'],
      [!chung.kho.laMau && chung.kho.soTep > 0, 'kien-thuc', 'sach', 'Chọn kho Obsidian', chung.kho.laMau ? 'Đang dùng kho mẫu' : `Bot đọc được ${so(chung.kho.soTep)} ghi chú`],
      [z, 'zalo', 'noi', 'Quét QR Zalo', z ? `Đã nối ${e(chung.zalo.ten)}` : 'Dùng một số Zalo phụ']];
    const ke = buoc.findIndex((b) => !b[0]);
    const nay = new Date();
    const cot = Array.from({ length: soNgay }, (_, k) => {
      const n = new Date(nay.getFullYear(), nay.getMonth(), nay.getDate() - (soNgay - 1 - k));
      const khoa = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
      return { nhan: `${n.getDate()}/${n.getMonth() + 1}`, khach: 0, bot: 0, ...d.bieuDo.find((x) => x.ngay === khoa) };
    });
    const max = Math.max(1, ...cot.flatMap((c) => [c.khach, c.bot]));
    const chao = nay.getHours() < 11 ? 'Chào buổi sáng' : nay.getHours() < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
    g.innerHTML = `${tieu(chao, chung.cauHinh.bot.bat ? 'Bot đang nghe, ghi lại và trả lời theo cách bạn đã đặt.' : 'Bot đang nghe và ghi lại. Bật công tắc ở góc trên khi muốn bot trả lời.')}
    ${ke >= 0 ? `<div class="buoc">${buoc.map((b, k) => `<a href="#/${b[1]}" class="${b[0] ? 'xong' : k === ke ? 'ke' : ''}"><span class="o-hinh ${b[0] ? 'm-la' : 'm-cam'}">${i(b[0] ? 'duoc' : b[2])}</span><div><b>${b[3]}</b><div class="mo nho">${b[4]}</div></div></a>`).join('')}</div>` : ''}
    ${chung.canHoi ? canh('m-vang', 'hoi', `<b>${chung.canHoi} câu đang chờ bạn trả lời.</b> Bot chưa có thông tin nên đã chuyển cho bạn. <a href="#/can-tra-loi">Mở danh sách</a>`) : ''}
    ${z && !chung.cauHinh.bot.chuId ? canh('m-xanh', 'nguoi', 'Chưa chọn chủ bot, nên bot chưa có ai để hỏi lại khi gặp câu khó. <a href="#/bot">Chọn ở trang Bot</a>') : ''}
    <div class="so">
      <div class="s1">${i('thu')}<b>${so(d.homNay.khach)}</b><span>tin nhận hôm nay</span></div>
      <div class="s2">${i('bot')}<b>${so(d.homNay.bot)}</b><span>tin bot trả lời hôm nay</span></div>
      <div class="s3">${i('ai')}<b>${so(d.homNay.ai)}</b><span>lượt gọi AI hôm nay${d.homNay.loi ? `, ${d.homNay.loi} lượt lỗi` : ''}</span></div>
      <div class="s4">${i('sach')}<b>${so(chung.kho.soTep)}</b><span>ghi chú bot đọc được</span></div>
      <div class="s5">${i('nguoi')}<b>${so(d.tong.lienHe)}</b><span>người đã nhắn</span></div>
      <div class="s6">${i('so')}<b>${so(d.tong.tin)}</b><span>tin đã lưu trên máy</span></div>
    </div>
    <div class="luoi">
      ${the('c8', 'm-cam', 'bang', 'Hoạt động', `<div class="bieu" role="img" aria-label="Số tin mỗi ngày trong ${soNgay} ngày">${cot.map((c, k) => `<div title="${c.nhan}: nhận ${c.khach}, bot trả lời ${c.bot}"><div class="cot"><i style="height:${(c.khach / max) * 100}%"></i><i style="height:${(c.bot / max) * 100}%"></i></div>${soNgay <= 14 || k % 5 === 0 ? c.nhan : '&nbsp;'}</div>`).join('')}</div><div class="chu-thich"><span><i style="background:#e8714a"></i>Tin nhận</span><span><i style="background:#3b76f0"></i>Bot trả lời</span>${d.giay ? `<span>AI soạn trung bình ${String(d.giay).replace('.', ',')} giây</span>` : ''}</div>`, [7, 14, 30].map((n) => `<button class="nut be ${n === soNgay ? 'chinh' : ''}" data-ngay="${n}">${n} ngày</button>`).join(''))}
      ${the('c4', 'm-la', 'noi', 'Kênh và bot', `
        <div class="dong"><div class="giua"><b>Zalo</b><div class="mo nho mot">${e(chung.zalo.ten || 'Chưa có tài khoản')}</div></div><span class="nhan ${TT_ZALO[chung.zalo.trang][1]}">${TT_ZALO[chung.zalo.trang][0]}</span></div>
        <div class="dong"><div class="giua"><b>AI</b><div class="mo nho mot">${e(chung.ai.ten)}</div></div><span class="nhan ${chung.ai.sanSang ? 'm-la' : 'm-vang'}">${chung.ai.sanSang ? 'Sẵn sàng' : 'Chưa đăng nhập'}</span></div>
        <div class="dong"><div class="giua"><b>Bộ não</b><div class="mo nho mot">${e(chung.cauHinh.boNao.duongDan.split(/[\\/]/).pop())}</div></div><span class="nhan ${chung.kho.soTep ? 'm-la' : 'm-vang'}">${so(chung.kho.soTep)} ghi chú</span></div>
        <div class="dong"><div class="giua"><b>Hẹn giờ</b><div class="mo nho mot">${d.hen[0] ? `Gần nhất: ${d.hen[0].gio}` : 'Chưa có lịch'}</div></div><span class="nhan m-tim">${d.tong.hen} đang bật</span></div>`)}
      ${the('c7', 'm-xanh', 'thu', 'Hội thoại gần đây', d.cuoc.map((c) => `<a class="dong" href="#/hop-thu/${encodeURIComponent(c.id)}">${anh(c)}<div class="giua"><b class="mot">${e(tenCuoc(c))}</b><span class="mo nho mot">${e(c.tinCuoi)}</span></div><span class="mo nho">${luc(c.luc)}</span></a>`).join('') || trong('thu', 'Chưa có tin nào. Nối Zalo xong, tin mới sẽ hiện ở đây.'), '<a class="nut be" href="#/hop-thu">Mở hộp thư</a>')}
      ${the('c5', 'm-vang', 'ai', 'Thao tác nhanh', `<div class="hai" style="gap:9px">${[['chat-thu', 'thuNghiem', 'Chat thử với bot'], ['kien-thuc', 'sach', 'Kết nối Obsidian'], ['nhom', 'nhom', 'Phân quyền nhóm'], ['tu-dong', 'gio', 'Hẹn giờ gửi tin'], ['ai', 'ai', 'Đổi nguồn AI'], ['bot', 'bot', 'Sửa nhiệm vụ, tính cách']].map((x) => `<a class="nut" style="justify-content:flex-start;white-space:normal" href="#/${x[0]}">${i(x[1])}${x[2]}</a>`).join('')}</div>`)}
      ${the('c7', 'm-tim', 'ai', 'Bot vừa trả lời', d.luot.map(dongLuot).join('') || trong('ai', 'Chưa có lượt nào. Vào Chat thử để hỏi bot câu đầu tiên.'))}
      ${the('c5', 'm-xanh', 'so', 'Sự kiện gần đây', d.suKien.map(dongSuKien).join('') || trong('so', 'Chưa có sự kiện nào.'), '<a class="nut be" href="#/nhat-ky">Xem hết</a>')}
    </div>`;
    $$('[data-ngay]', g).forEach((n) => { n.onclick = () => { soNgay = Number(n.dataset.ngay); ve(); }; });
  },

  async 'hop-thu'(g) {
    g.classList.add('day-khung');
    g.innerHTML = `<div class="thu"><div class="thu-ds"><div class="loc"><input type="search" id="loc-ten" placeholder="Lọc theo tên" aria-label="Lọc theo tên"><div class="hang" style="gap:6px">${[['tat-ca', 'Tất cả'], ['rieng', 'Cá nhân'], ['nhom', 'Nhóm'], ['chua-doc', 'Chưa đọc']].map(([k, t]) => `<button class="nut be ${k === boLoc ? 'chinh' : ''}" data-loc="${k}">${t}</button>`).join('')}</div></div><div class="cuon" id="ds"></div></div><div class="thu-chat" id="chat">${trong('thu', 'Chọn một cuộc trò chuyện để xem.')}</div><div class="thu-tt" id="tt"></div></div>`;
    $('#loc-ten').oninput = veDs;
    $$('[data-loc]', g).forEach((n) => { n.onclick = () => { boLoc = n.dataset.loc; $$('[data-loc]', g).forEach((x) => x.classList.toggle('chinh', x === n)); veDs(); }; });
    dsCuoc = await nap('cuoc');
    veDs();
    if (thamSo()) await moCuoc(thamSo());
  },

  async 'can-tra-loi'(g) {
    const ds = await nap('can-hoi');
    const cho = ds.filter((c) => c.trang === 'cho');
    const xong = ds.filter((c) => c.trang !== 'cho');
    const noi = (c) => (c.loaiCuoc === 'nhom' ? `${e(c.tenNguoi || 'Một người')} hỏi trong nhóm ${e(c.tenCuoc)}` : `${e(c.tenCuoc || c.tenNguoi)} nhắn riêng`);
    g.innerHTML = `${tieu('Cần bạn trả lời', 'Những câu bot chưa có thông tin. Bạn trả lời ở đây, bot gửi lại đúng người, đúng nhóm đã hỏi.')}
      ${chung.chuTen ? canh('m-la', 'duoc', `Bot cũng nhắn riêng từng câu cho <b>${e(chung.chuTen)}</b>. Trả lời ngay trong Zalo cũng được.`) : canh('m-xanh', 'tin', 'Muốn bot nhắn riêng từng câu cho bạn qua Zalo thì <a href="#/bot">chọn chủ bot</a>.')}
      <div class="luoi">${cho.map((c) => `<section class="the c6"><div class="hang" style="margin-bottom:8px"><span class="nhan m-vang">Câu ${c.so}</span><span class="mo nho">${noi(c)}, ${luc(c.luc)}</span></div><p style="font-weight:600;margin-bottom:12px;overflow-wrap:anywhere">${e(c.hoi)}</p>
        <form data-so="${c.so}"><textarea name="traLoi" rows="3" required aria-label="Câu trả lời cho câu ${c.so}" placeholder="Viết câu trả lời sẽ gửi cho người hỏi"></textarea><label class="hang" style="margin-top:9px;flex-wrap:nowrap"><input type="checkbox" name="nho"><span>Lưu vào bộ não để lần sau bot tự trả lời</span></label><div class="cuoi"><button type="button" class="nut" data-bo="${c.so}">Bỏ qua câu này</button><button class="nut chinh">Gửi trả lời</button></div></form></section>`).join('') || `<section class="the c12">${trong('duoc', 'Không có câu nào đang chờ.')}</section>`}
      ${xong.length ? the('c12', 'm-la', 'duoc', 'Đã xử lý', xong.slice(0, 30).map((c) => `<div class="dong"><div class="giua"><b>${e(c.hoi)}</b><div class="${c.trang === 'xong' ? '' : 'mo'}">${c.trang === 'xong' ? e(c.traLoi) : 'Đã bỏ qua'}</div><div class="mo nho">${noi(c)}, ${luc(c.lucTra || c.luc)}</div></div></div>`).join('')) : ''}</div>`;
    $$('form[data-so]', g).forEach((f) => { f.onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { const kq = await goi('can-hoi', { so: Number(f.dataset.so), traLoi: f.traLoi.value, nho: f.nho.checked }); bao(kq.ghiChu ? `Đã gửi và lưu vào ghi chú ${kq.ghiChu}.` : 'Đã gửi.'); await napChung(); await ve(); }); }; });
    $$('[data-bo]', g).forEach((n) => { n.onclick = () => lam(n, async () => { await goi('can-hoi', { so: Number(n.dataset.bo), bo: true }); await napChung(); await ve(); }, 'Đã bỏ qua.'); });
  },

  async 'lien-he'(g) {
    const ds = await nap('lien-he');
    g.innerHTML = `${tieu('Liên hệ', 'Những người đã nhắn cho số Zalo này. Ghi chú bạn thêm ở đây sẽ được bot đọc khi người đó hỏi.', `<button class="nut" id="xuat">${i('so')}Xuất CSV</button>`)}
      <section class="the"><div class="hang" style="margin-bottom:16px"><input class="gian" type="search" id="loc" placeholder="Tìm theo tên, nhãn hoặc ghi chú" aria-label="Tìm liên hệ"><span class="mo">${so(ds.length)} người</span></div><div class="bang"><table><thead><tr><th>Tên</th><th>Nhãn</th><th>Ghi chú</th><th>Số tin</th><th>Nhắn gần nhất</th><th></th></tr></thead><tbody id="than-bang"></tbody></table></div></section>`;
    const veBang = () => {
      const q = $('#loc').value.trim().toLowerCase();
      const loc = ds.filter((x) => `${x.ten} ${x.nhan} ${x.ghiChu}`.toLowerCase().includes(q)).slice(0, 300);
      $('#than-bang').innerHTML = loc.map((x) => `<tr><td><div class="hang" style="flex-wrap:nowrap">${anh(x)}<b>${e(x.ten || 'Chưa có tên')}</b></div></td><td>${x.nhan ? `<span class="nhan m-tim">${e(x.nhan)}</span>` : '<span class="mo">Chưa có</span>'}</td><td><div class="hai-dong" style="max-width:340px">${e(x.ghiChu)}</div></td><td>${so(x.soTin)}</td><td>${luc(x.cuoi)}</td><td><button class="nut be" data-sua="${e(x.id)}">Sửa</button></td></tr>`).join('') || `<tr><td colspan="6">${trong('nguoi', ds.length ? 'Không có ai khớp.' : 'Chưa có ai nhắn. Người nhắn đầu tiên sẽ tự có mặt ở đây.')}</td></tr>`;
      $$('[data-sua]').forEach((n) => { n.onclick = () => suaLienHe(ds.find((x) => x.id === n.dataset.sua), ve); });
    };
    $('#loc').oninput = veBang;
    veBang();
    $('#xuat').onclick = () => {
      const o = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
      const csv = '\uFEFF' + [['Tên', 'Mã Zalo', 'Nhãn', 'Ghi chú', 'Số tin', 'Nhắn gần nhất'], ...ds.map((x) => [x.ten, `ID ${x.id}`, x.nhan, x.ghiChu, x.soTin, x.cuoi ? `${ngay(x.cuoi)} ${gio(x.cuoi)}` : ''])].map((r) => r.map(o).join(',')).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = 'lien-he-zalo.csv';
      a.click();
      URL.revokeObjectURL(a.href);
    };
  },

  async 'chat-thu'(g) {
    g.innerHTML = `${tieu('Chat thử', `Hỏi như một khách nhắn Zalo. Câu trả lời dùng đúng bộ não và tính cách bot đang có, qua ${e(chung.ai.ten)}.`, '<button class="nut" id="xoa">Bắt đầu lại</button>')}
      ${chung.ai.sanSang ? '' : canh('m-vang', 'canh', 'Chưa đăng nhập AI nên bot chưa trả lời được. <a href="#/ai">Mở trang AI</a>.')}
      <section class="the" style="padding:0;display:flex;flex-direction:column;height:calc(100vh - 230px);min-height:380px;overflow:hidden"><div class="khung-tin" id="khung" style="background:var(--nen)"></div><form class="go" id="go"><textarea rows="1" placeholder="Nhập câu hỏi cho bot" aria-label="Câu hỏi" ${chung.ai.sanSang ? '' : 'disabled'}></textarea><button class="nut chinh" ${chung.ai.sanSang ? '' : 'disabled'}>${i('gui')}Gửi</button></form></section>`;
    const veLai = async () => {
      const { tin, luot } = await goi('tin?cuoc=web');
      const k = $('#khung');
      if (!k) return;
      k.innerHTML = tin.map(bong).join('') || trong('thuNghiem', chung.kho.laMau ? 'Thử hỏi: phòng đôi cuối tuần bao nhiêu? Hủy phòng có mất cọc không?' : 'Hỏi một câu có trong ghi chú của bạn, rồi hỏi một câu không có để xem bot xử lý thế nào.');
      if (tin.length && luot[0] && !luot[0].loi) k.insertAdjacentHTML('beforeend', `<div class="mo nho" style="align-self:flex-end;text-align:right">${nguonCua(luot[0])}</div>`);
      k.scrollTop = k.scrollHeight;
    };
    await veLai();
    const f = $('#go');
    const o = $('textarea', f);
    phimGui(o, f);
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const chu = o.value.trim();
      if (!chu || $('button', f).disabled) return;
      o.value = '';
      $('.trong', g)?.remove();
      $('#khung').insertAdjacentHTML('beforeend', `${bong({ vai: 'khach', ten: 'Bạn', chu, luc: Date.now() })}<div class="bong bot"><span class="quay"></span> Đang tra bộ não và soạn câu</div>`);
      $('#khung').scrollTop = 1e9;
      await lam($('button', f), () => goi('chat-thu', { chu }));
      if (dangO() === 'chat-thu') { await veLai(); o.focus(); }
    };
    $('#xoa').onclick = (ev) => lam(ev.currentTarget, async () => { await goi('xoa-chat-thu', {}); await veLai(); });
  },

  async bot(g) {
    const b = chung.cauHinh.bot;
    const nguoi = await nap('lien-he');
    g.innerHTML = `${tieu('Bot', 'Đặt tên, giao nhiệm vụ, chọn tính cách và quyết định khi nào bot được lên tiếng.')}
      ${b.bat ? canh('m-la', 'duoc', 'Bot đang trả lời theo các lựa chọn bên dưới.') : canh('m-vang', 'canh', 'Bot đang chỉ nghe và ghi. Nên chat thử cho ổn rồi mới bật công tắc ở góc trên.')}
      <form class="luoi" id="f">
        ${the('c7', 'm-cam', 'bot', 'Hồ sơ của bot', `
          <label class="o"><span>Tên bot</span><input name="ten" value="${e(b.ten)}" maxlength="60" required></label>
          <label class="o"><span>Nhiệm vụ</span><textarea name="nhiemVu" rows="4" placeholder="Ví dụ: Tư vấn phòng, báo giá, nhắc khách đặt cọc.">${e(b.nhiemVu)}</textarea><small>Bot được giao việc gì, gặp tình huống nào thì làm gì. Viết như dặn một nhân viên mới.</small></label>
          <label class="o"><span>Tính cách và cách nói chuyện</span><textarea name="tinhCach" rows="4" placeholder="Ví dụ: Trẻ trung, xưng em, gọi anh/chị, trả lời tối đa ba câu.">${e(b.tinhCach)}</textarea></label>
          <label class="o"><span>Không được làm</span><textarea name="khongLam" rows="3" placeholder="Ví dụ: Không tự giảm giá, không hứa ngày giao hàng.">${e(b.khongLam)}</textarea></label>
          <label class="o"><span>Điều bot luôn phải nhớ</span><textarea name="ghiNho" rows="5" placeholder="Ví dụ: Từ 28/12 tới 02/01 nghỉ lễ, không nhận đặt phòng.">${e(b.ghiNho)}</textarea><small>Bot đọc phần này ở mọi câu trả lời, nên chỉ ghi việc quan trọng và ngắn hạn. Kiến thức dài thì để trong Obsidian.</small></label>`)}
        ${the('c5', 'm-xanh', 'thu', 'Khi nào trả lời', `
          <label class="o"><span>Trong nhóm</span><select name="cheDoNhom">${['tag', 'nghe', 'luon'].map((k) => `<option value="${k}" ${b.cheDoNhom === k ? 'selected' : ''}>${CHE_DO[k][0]}</option>`).join('')}</select></label>
          <label class="o"><span>Nhắn riêng</span><select name="cheDoRieng">${['luon', 'nghe'].map((k) => `<option value="${k}" ${b.cheDoRieng === k ? 'selected' : ''}>${CHE_DO[k][0]}</option>`).join('')}</select><small>Từng nhóm, từng người có thể đặt khác ở trang Nhóm Zalo hoặc trong Hộp thư.</small></label>
          <label class="o"><span>Khi bạn tự nhắn, bot nghỉ bao nhiêu phút</span><input type="number" name="nghiKhiChuNhan" min="0" max="1440" value="${b.nghiKhiChuNhan}"><small>Để bot không chen vào lúc bạn đang nói chuyện. Đặt 0 nếu không cần.</small></label>
          <label class="o"><span>Số tin gần nhất đưa cho AI đọc</span><input type="number" name="soTinNguCanh" min="5" max="100" value="${b.soTinNguCanh}"></label>
          <label class="o"><span>Tối đa số lượt trả lời mỗi cuộc trong 10 phút</span><input type="number" name="toiDaMoi10Phut" min="1" max="100" value="${b.toiDaMoi10Phut}"><small>Chặn trường hợp bị hỏi dồn dập làm hết lượt AI.</small></label>`)}
        ${the('c12', 'm-tim', 'nhom', 'Hiểu nhóm và báo lại cho bạn', `<div class="hai"><div>
          <label class="o"><span>Chủ bot</span><select name="chuId"><option value="">Chưa chọn</option>${nguoi.map((n) => `<option value="${e(n.id)}" ${n.id === b.chuId ? 'selected' : ''}>${e(n.ten || 'Chưa có tên')} (${so(n.soTin)} tin, mã ${e(n.id.slice(-4))})</option>`).join('')}</select><small>Tài khoản Zalo chính của bạn. Bot nhắn riêng cho người này khi vừa vào nhóm mới và khi gặp câu chưa có thông tin. Chủ hỏi được chuyện của mọi nhóm, nên chọn đúng người. Chưa thấy tên mình thì nhắn cho số bot một tin rồi tải lại trang.</small></label>
          <label class="o"><span>Lập hồ sơ nhóm</span><select name="hieuNhom">${[['tra-loi', 'Các cuộc bot được trả lời'], ['tat-ca', 'Mọi cuộc, kể cả cuộc chỉ nghe'], ['tat', 'Không lập hồ sơ']].map(([k, t]) => `<option value="${k}" ${b.hieuNhom === k ? 'selected' : ''}>${t}</option>`).join('')}</select><small>Hồ sơ gồm: nhóm để làm gì, ai là ai, việc đang chạy, điều đã chốt. Mỗi lần cập nhật tốn một lượt AI.</small></label></div><div>
          <label class="o"><span>Cập nhật hồ sơ sau mỗi bao nhiêu tin mới</span><input type="number" name="moiBaoNhieuTin" min="10" max="500" value="${b.moiBaoNhieuTin}"></label>
          <label class="o"><span>Được hỏi tiếp không cần tag trong bao nhiêu phút</span><input type="number" name="noiTiep" min="0" max="30" value="${b.noiTiep}"><small>Chỉ áp dụng cho người vừa được bot trả lời. AI tự xét câu đó có hỏi bot không, nên tốn thêm lượt. Đặt 0 để luôn phải tag.</small></label>
          <label class="chon"><input type="checkbox" name="docTep" ${b.docTep ? 'checked' : ''}><span>Đọc file thả vào nhóm<br><span class="mo nho">Word, PDF, PowerPoint, Excel, văn bản, tối đa 30 MB. Nội dung chỉ dùng trong đúng nhóm đó.</span></span></label></div></div>`)}
        <div class="c12"><button class="nut chinh">Lưu thay đổi</button> <a class="nut" href="#/chat-thu">Chat thử</a></div>
      </form>`;
    $('#f').onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await goi('bot', { ...Object.fromEntries(new FormData(ev.target)), docTep: ev.target.docTep.checked }); await napChung(); }, 'Đã lưu.'); };
  },

  async nhom(g) {
    const ds = (await nap('cuoc')).filter((c) => c.loai === 'nhom');
    g.innerHTML = `${tieu('Nhóm Zalo', `Mặc định cho nhóm: ${CHE_DO[chung.cauHinh.bot.cheDoNhom][0].toLowerCase()}. Tin trong nhóm luôn được ghi lại, kể cả khi bot không trả lời.`, `<button class="nut chinh" id="dong-bo" ${chung.zalo.trang === 'da-noi' ? '' : 'disabled'}>${i('tai')}Lấy danh sách nhóm</button>`)}
      <section class="the"><div class="bang" style="margin-top:-18px"><table><thead><tr><th>Nhóm</th><th>Thành viên</th><th>Tin gần nhất</th><th>Đang áp dụng</th><th>Cách trả lời</th><th></th></tr></thead><tbody>${ds.map((c) => `<tr><td><a class="hang" style="flex-wrap:nowrap;color:inherit;text-decoration:none" href="#/hop-thu/${encodeURIComponent(c.id)}">${anh(c)}<b>${e(tenCuoc(c))}</b></a></td><td>${c.soNguoi ? so(c.soNguoi) : ''}</td><td>${luc(c.luc)}</td><td>${nhanCheDo(c)}</td><td>${chonCheDo(c, `data-cd="${e(c.id)}"`)}</td><td><a class="nut be" href="#/ho-so/${encodeURIComponent(c.id)}">Hồ sơ</a></td></tr>`).join('') || `<tr><td colspan="6">${trong('nhom', chung.zalo.trang === 'da-noi' ? 'Bấm Lấy danh sách nhóm để xem các nhóm số này đang ở.' : 'Nối Zalo trước, rồi lấy danh sách nhóm.')}</td></tr>`}</tbody></table></div></section>`;
    $('#dong-bo').onclick = (ev) => lam(ev.currentTarget, async () => { const { so: n } = await goi('zalo', { viec: 'dong-bo-nhom' }); bao(`Đã lấy ${n} nhóm.`); await ve(); });
    $$('[data-cd]', g).forEach((n) => { n.onchange = () => lam(n, async () => { await goi('cuoc', { id: n.dataset.cd, cheDo: n.value || null }); await ve(); }, 'Đã đổi cách trả lời.'); });
  },

  async 'ho-so'(g) {
    const id = thamSo();
    const d = await nap(`ho-so?cuoc=${encodeURIComponent(id)}`);
    const h = d.hoSo.duLieu;
    const LOAI = { 'noi-bo': 'Nội bộ', khach: 'Có khách hàng', 'doi-tac': 'Đối tác', 'hoc-vien': 'Lớp học', 'gia-dinh': 'Gia đình, bạn bè', khac: 'Khác', 'chua-ro': 'Chưa rõ loại' };
    const mauViec = { 'đang làm': 'm-xanh', xong: 'm-la', 'đang kẹt': 'm-do' };
    const coTin = d.nguoi.filter((n) => n.vaiTro || n.dangLam || n.canHoTro);
    const conLai = d.nguoi.filter((n) => !coTin.includes(n));
    g.innerHTML = `${tieu(e(tenCuoc(d.cuoc)), d.hoSo.luc ? `Bot cập nhật hồ sơ lúc ${luc(d.hoSo.luc)}.` : 'Bot chưa lập hồ sơ cho cuộc này.', `<a class="nut" href="#/hop-thu/${encodeURIComponent(id)}">${i('thu')}Xem tin nhắn</a><button class="nut chinh" id="doc-lai" ${chung.ai.sanSang ? '' : 'disabled'}>${i('tai')}Đọc lại ngay</button>`)}
      ${d.hoSo.loi ? canh('m-do', 'canh', `Lần cập nhật gần nhất chưa xong: ${e(d.hoSo.loi)}`) : ''}
      <div class="luoi">
        ${the('c7', 'm-cam', 'nhom', 'Bot hiểu cuộc này là', h.tomTat ? `<span class="nhan m-cam">${LOAI[h.loai]}</span><p style="margin-top:10px">${e(h.tomTat)}</p>${h.canHoi.length ? `<p style="font-weight:600;margin:16px 0 4px">Bot còn chưa rõ</p><ul style="margin:0;padding-left:20px">${h.canHoi.map((c) => `<li>${e(c)}</li>`).join('')}</ul>` : ''}` : trong('nhom', 'Chưa có gì. Bot tự lập hồ sơ khi cuộc này có từ 8 tin trở lên, hoặc bấm Đọc lại ngay.'))}
        ${the('c5', 'm-vang', 'bot', 'Bạn dặn bot về cuộc này', `<form id="dan"><label class="o"><textarea name="chuDan" rows="5" aria-label="Điều dặn bot về cuộc này" placeholder="Ví dụ: Đây là nhóm nội bộ. Lan là trưởng phòng kho, có việc gì về hàng thì hỏi Lan.">${e(d.hoSo.chuDan)}</textarea><small>Bot tin phần này hơn những gì nó tự đoán. Sửa chỗ bot hiểu sai cũng viết ở đây.</small></label><button class="nut chinh">Lưu</button></form>`)}
        ${the('c7', 'm-xanh', 'nguoi', 'Ai là ai', `${coTin.map((n) => `<div class="dong">${anh({ id: n.id, ten: n.ten })}<div class="giua"><b>${e(n.ten)}</b>${n.vaiTro ? ` <span class="nhan ${n.chac === false ? 'm-vang' : 'm-la'}">${e(n.vaiTro)}${n.chac === false ? ', bot đoán' : ''}</span>` : ''}${n.dangLam ? `<div>Đang làm: ${e(n.dangLam)}</div>` : ''}${n.canHoTro ? `<div>Cần hỗ trợ: ${e(n.canHoTro)}</div>` : ''}</div></div>`).join('')}${conLai.length ? `<p class="mo nho" style="margin-top:12px">Chưa rõ vai trò: ${conLai.slice(0, 40).map((n) => e(n.ten)).join(', ')}${conLai.length > 40 ? ` và ${conLai.length - 40} người khác` : ''}.</p>` : ''}${d.nguoi.length ? '' : trong('nguoi', 'Chưa biết ai trong cuộc này.')}`)}
        ${the('c5', 'm-tim', 'gio', 'Việc và lịch nhắc', `${h.viec.map((v) => `<div class="dong"><div class="giua"><b>${e(v.noiDung)}</b><div class="mo nho">${[v.ai, v.han && `hạn ${v.han}`].filter(Boolean).map(e).join(', ')}</div></div><span class="nhan ${mauViec[v.trang]}">${v.trang}</span></div>`).join('')}${d.hen.map((x) => `<div class="dong"><span class="o-hinh m-tim">${i('gio')}</span><div class="giua"><b>${e(x.gio)}, ${tenNgay(x.ngay)}</b><div class="hai-dong">${e(x.noiDung)}</div></div></div>`).join('')}${h.viec.length || d.hen.length ? '<a class="nut be" style="margin-top:10px" href="#/tu-dong">Sửa lịch nhắc</a>' : trong('gio', 'Chưa có việc hay lịch nhắc nào.')}`)}
        ${the('c7', 'm-la', 'so', 'File đã gửi vào cuộc này', d.taiLieu.map((t) => `<div class="dong"><span class="o-hinh ${t.trang === 'loi' ? 'm-do' : t.trang === 'xong' ? 'm-la' : 'm-xanh'}">${i(t.trang === 'loi' ? 'canh' : 'so')}</span><div class="giua"><b style="overflow-wrap:anywhere">${e(t.ten)}</b><div class="${t.trang === 'loi' ? '' : 'mo'} nho">${t.trang === 'loi' ? e(t.loi) : t.trang === 'xong' ? `${e(t.nguoi)} gửi, ${luc(t.luc)}, đọc được ${so(t.dai)} ký tự` : 'Đang đọc'}</div></div>${t.trang === 'xong' ? `<button class="nut be" data-xem="${t.so}">Xem</button>` : t.trang === 'loi' ? `<button class="nut be" data-doc-lai="${t.so}">Đọc lại</button>` : ''}<button class="nut be do" data-xoa="${t.so}">Xóa</button></div>`).join('') || trong('so', 'Chưa có file nào. Thả file Word, PDF, slide hoặc Excel vào nhóm rồi tag bot hỏi.'))}
        ${the('c5', 'm-xanh', 'sach', 'Đã chốt và nhờ nhớ', `${h.quyetDinh.map((q) => `<div class="dong"><div class="giua">${e(q)}</div></div>`).join('')}${d.hoSo.ghiNho.map((x, k) => `<div class="dong"><div class="giua">${e(x.chu)}<div class="mo nho">${e(x.ai)} nhờ nhớ, ${e(x.ngay)}</div></div><button class="nut be do" data-bo-nho="${k}">Xóa</button></div>`).join('')}${h.quyetDinh.length || d.hoSo.ghiNho.length ? '' : trong('sach', 'Chưa có. Trong nhóm, tag bot và nói "nhớ giúp…".')}`)}
      </div>`;
    const luu = (n, than, chu) => lam(n, async () => { await goi('ho-so', { cuoc: id, ...than }); await ve(); }, chu);
    $('#doc-lai').onclick = (ev) => { ev.currentTarget.innerHTML = '<span class="quay"></span>Đang đọc'; luu(ev.currentTarget, { docLai: true }, 'Đã cập nhật hồ sơ.').then(() => { if ($('#doc-lai .quay')) ve(); }); };
    $('#dan').onsubmit = (ev) => { ev.preventDefault(); luu(ev.submitter, { chuDan: ev.target.chuDan.value }, 'Đã lưu.'); };
    $$('[data-bo-nho]', g).forEach((n) => { n.onclick = () => luu(n, { boNho: Number(n.dataset.boNho) }, 'Đã xóa.'); });
    $$('[data-xem]', g).forEach((n) => { n.onclick = async () => { const t = await lam(n, () => goi(`tai-lieu?so=${n.dataset.xem}`)); if (t) hop(`<h2>${e(t.ten)}</h2><pre class="ghi">${e(t.chu.slice(0, 60000))}</pre><div class="cuoi"><button class="nut" data-dong>Đóng</button></div>`); }; });
    $$('[data-doc-lai]', g).forEach((n) => { n.onclick = () => lam(n, async () => { await goi('tai-lieu', { docLai: Number(n.dataset.docLai) }); await ve(); }); });
    $$('[data-xoa]', g).forEach((n) => { n.onclick = () => lam(n, async () => { await goi('tai-lieu', { xoa: Number(n.dataset.xoa) }); await ve(); }, 'Đã xóa khỏi trí nhớ của bot.'); });
  },

  async 'kien-thuc'(g) {
    const k = await nap('bo-nao');
    const chon = new Set(k.thuMuc);
    const ca = chon.has('*');
    g.innerHTML = `${tieu('Bộ não Obsidian', 'Bot chỉ trả lời thông tin doanh nghiệp có trong các ghi chú bạn cho đọc. Sửa trong Obsidian xong là bot dùng ngay.', `<button class="nut chinh" id="moi" ${k.cap1 ? '' : 'disabled'}>Viết ghi chú mới</button>`)}
      <div class="luoi">
        ${the('c7', 'm-tim', 'sach', 'Kết nối kho Obsidian', `
          ${chung.kho.laMau ? canh('m-vang', 'tin', 'Đang dùng kho mẫu của một homestay không có thật. Đổi sang kho của bạn trước khi cho bot trả lời khách.') : ''}
          <form id="doi-kho" class="hang"><input class="gian" name="duongDan" value="${e(k.duongDan)}" aria-label="Đường dẫn kho Obsidian"><button class="nut">Dùng kho này</button></form>
          ${k.trenMay.length ? `<p class="mo nho" style="margin:12px 0 7px">Kho Obsidian tìm thấy trên máy này:</p><div class="hang">${k.trenMay.map((p) => `<button class="nut be" data-kho="${e(p)}" title="${e(p)}">${e(p.split(/[\\/]/).pop())}</button>`).join('')}</div>` : ''}
          <p style="font-weight:600;margin:20px 0 4px">Thư mục bot được đọc</p><p class="mo nho" style="margin-bottom:10px">Ai nhắn cho bot cũng có thể hỏi ra nội dung ở đây. Đừng chọn thư mục có lương, mật khẩu hay thông tin riêng của khách.</p>
          ${!k.cap1 ? canh('m-do', 'canh', 'Không mở được thư mục này. Kiểm tra lại đường dẫn.') : `<form id="tm"><div class="o-luoi"><label class="chon"><input type="checkbox" value="*" ${ca ? 'checked' : ''}><span><b>Cả kho</b></span></label>${k.cap1.coTepNgoai ? `<label class="chon"><input type="checkbox" value="." ${ca || chon.has('.') ? 'checked' : ''} ${ca ? 'disabled' : ''}><span>Ghi chú ngoài cùng</span></label>` : ''}${k.cap1.thuMuc.map((t) => `<label class="chon"><input type="checkbox" value="${e(t)}" ${ca || chon.has(t) ? 'checked' : ''} ${ca ? 'disabled' : ''}><span style="overflow-wrap:anywhere;min-width:0">${e(t)}</span></label>`).join('')}</div><div class="cuoi" style="justify-content:flex-start"><button class="nut chinh">Lưu lựa chọn</button></div></form>`}
          <label class="chon" style="margin-top:16px"><input type="checkbox" id="ghi" ${k.ghiHoiThoai ? 'checked' : ''}><span>Ghi hội thoại vào kho, thư mục <b>${e(k.thuMucChat)}</b><br><span class="mo nho">Mỗi nhóm một thư mục, mỗi ngày một file, mở được trong Obsidian. Bot không dùng phần này để trả lời người khác.</span></span></label>`)}
        ${the('c5', 'm-xanh', 'tim', 'Thử tìm', `<form id="thu-tim" class="hang"><input class="gian" type="search" name="q" placeholder="Ví dụ: hủy phòng" aria-label="Thử tìm trong bộ não"><button class="nut">Tìm</button></form><div id="kq" style="margin-top:12px"><p class="mo">Gõ câu khách hay hỏi để xem bot tìm ra ghi chú nào. Phần này không tốn lượt AI.</p></div>`)}
        ${the('c12', 'm-la', 'so', `${so(k.tep.length)} ghi chú bot đọc được`, k.tep.length ? `<div class="o-luoi">${k.tep.slice(0, 200).map((t) => `<button class="nut" style="justify-content:flex-start;white-space:normal;text-align:left;overflow-wrap:anywhere" data-tep="${e(t.tep)}">${i('so')}<span>${e(t.tep.replace(/\.md$/, ''))}</span></button>`).join('')}</div>${k.tep.length > 200 ? '<p class="mo" style="margin-top:12px">Chỉ hiện 200 ghi chú đầu.</p>' : ''}` : trong('sach', 'Chưa có ghi chú nào. Chọn ít nhất một thư mục ở trên rồi lưu.'))}
      </div>`;
    const luu = (nut, than, chu) => lam(nut, async () => { await goi('bo-nao', than); await napChung(); await ve(); }, chu);
    $('#doi-kho').onsubmit = (ev) => { ev.preventDefault(); luu(ev.submitter, { duongDan: ev.target.duongDan.value }, 'Đã đổi kho. Chọn thư mục bot được đọc.'); };
    $$('[data-kho]', g).forEach((n) => { n.onclick = () => luu(n, { duongDan: n.dataset.kho }, 'Đã đổi kho. Chọn thư mục bot được đọc.'); });
    const f = $('#tm');
    if (f) {
      const tatCa = $('input[value="*"]', f);
      tatCa.onchange = () => $$('input:not([value="*"])', f).forEach((o) => { o.disabled = tatCa.checked; o.checked = tatCa.checked; });
      f.onsubmit = (ev) => { ev.preventDefault(); luu(ev.submitter, { thuMuc: tatCa.checked ? ['*'] : $$('input:checked', f).map((o) => o.value) }, 'Đã lưu.'); };
    }
    $('#ghi').onchange = (ev) => luu(ev.target, { ghiHoiThoai: ev.target.checked }, 'Đã lưu.');
    $('#thu-tim').onsubmit = async (ev) => {
      ev.preventDefault();
      const ds = await lam(ev.submitter, () => goi(`bo-nao/tim?q=${encodeURIComponent(ev.target.q.value)}`));
      if (ds) $('#kq').innerHTML = ds.map((d) => `<div class="dong"><div class="giua"><b>${e(d.tep.replace(/\.md$/, ''))}</b>${d.muc ? ` <span class="mo">› ${e(d.muc)}</span>` : ''}<div class="mo hai-dong">${e(d.chu)}</div></div></div>`).join('') || '<p class="mo">Không thấy ghi chú nào liên quan. Bot sẽ nói là chưa có thông tin.</p>';
    };
    $$('[data-tep]', g).forEach((n) => { n.onclick = async () => { const d = await lam(n, () => goi(`bo-nao/ghi-chu?tep=${encodeURIComponent(n.dataset.tep)}`)); if (d) soanGhiChu(d, k); }; });
    $('#moi').onclick = () => soanGhiChu(null, k);
  },

  async 'tu-dong'(g) {
    const [ds, cuoc] = await Promise.all([nap('hen'), nap('cuoc')]);
    g.innerHTML = `${tieu('Tự động', 'Hẹn giờ gửi một tin vào một nhóm hoặc một người. Trong nhóm, tag bot và nói "8 giờ sáng mai nhắc Lan nộp báo cáo" thì lịch cũng hiện ở đây. Lịch vẫn gửi kể cả khi công tắc trả lời đang tắt, miễn là Zalo đang nối và máy đang mở.', `<button class="nut chinh" id="moi" ${cuoc.length ? '' : 'disabled'}>Thêm lịch hẹn</button>`)}
      <section class="the">${ds.map((h) => `<div class="dong"><span class="o-hinh ${h.bat ? 'm-tim' : 'm-vang'}">${i('gio')}</span><div class="giua"><b>${e(h.gio)}, ${tenNgay(h.ngay)}</b> <span class="mo">vào ${e(tenCuoc({ ...h, ten: h.tenCuoc, id: h.cuoc }))}</span><div class="hai-dong">${h.kieu === 'ai' ? 'AI soạn theo yêu cầu: ' : ''}${e(h.noiDung)}</div>${h.nguoiTao || JSON.parse(h.tag || '[]').length ? `<div class="mo nho">${[h.nguoiTao && `${e(h.nguoiTao)} nhờ`, JSON.parse(h.tag || '[]').length && `nhắc tên ${JSON.parse(h.tag).map((x) => e(x.ten)).join(', ')}`].filter(Boolean).join(', ')}</div>` : ''}${h.ketQua ? `<div class="mo nho">${e(h.ketQua)}</div>` : ''}</div><button class="cong" role="switch" aria-checked="${Boolean(h.bat)}" aria-label="Bật lịch này" data-bat="${h.so}"><i></i></button><button class="nut be" data-gui="${h.so}">Gửi ngay</button><button class="nut be do" data-xoa="${h.so}">Xóa</button></div>`).join('') || trong('gio', cuoc.length ? 'Chưa có lịch nào. Ví dụ hay dùng: 8 giờ sáng nhắc nhóm báo cáo việc trong ngày.' : 'Cần có ít nhất một cuộc trò chuyện. Nối Zalo rồi lấy danh sách nhóm trước.')}</section>`;
    $('#moi').onclick = () => hop(`<h2>Thêm lịch hẹn</h2><form id="fh"><label class="o"><span>Gửi vào</span><select name="cuoc" required>${cuoc.map((c) => `<option value="${e(c.id)}">${e(tenCuoc(c))}${c.loai === 'nhom' ? ' (nhóm)' : ''}</option>`).join('')}</select></label>
      <div class="hai"><label class="o"><span>Giờ</span><input type="time" name="gio" value="08:00" required></label><label class="o"><span>Lặp lại</span><select name="lap"><option value="moi-ngay">Mỗi ngày</option><option value="1,2,3,4,5">Thứ 2 tới thứ 6</option>${[1, 2, 3, 4, 5, 6, 0].map((x) => `<option value="${x}">${x ? `Thứ ${x + 1}` : 'Chủ nhật'} hằng tuần</option>`).join('')}<option value="mot">Một lần</option></select></label></div>
      <label class="o" id="o-ngay" hidden><span>Ngày gửi</span><input type="date" name="mot"></label>
      <label class="o"><span>Loại</span><select name="kieu"><option value="tin">Gửi đúng câu tôi viết</option><option value="ai">Để AI soạn theo yêu cầu</option></select><small>AI đọc bộ não và các tin gần nhất của cuộc đó, ví dụ để tóm tắt việc trong ngày.</small></label>
      <label class="o"><span>Nội dung hoặc yêu cầu</span><textarea name="noiDung" rows="4" required></textarea></label><div class="cuoi"><button type="button" class="nut" data-dong>Bỏ qua</button><button class="nut chinh">Thêm lịch</button></div></form>`, (h) => {
      const f = $('#fh', h);
      f.lap.onchange = () => { $('#o-ngay').hidden = f.lap.value !== 'mot'; f.mot.required = f.lap.value === 'mot'; };
      f.onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await goi('hen', { cuoc: f.cuoc.value, gio: f.gio.value, ngay: f.lap.value === 'mot' ? f.mot.value : f.lap.value, kieu: f.kieu.value, noiDung: f.noiDung.value }); h.close(); await ve(); }, 'Đã thêm lịch.'); };
    });
    $$('[data-bat]', g).forEach((n) => { n.onclick = () => lam(n, async () => { await goi('hen', { so: Number(n.dataset.bat), bat: n.getAttribute('aria-checked') !== 'true' }); await ve(); }); });
    const hoi = (tieuDe, chu, nhan, viec) => hop(`<h2>${tieuDe}</h2><p>${chu}</p><div class="cuoi"><button class="nut" data-dong>Bỏ qua</button><button class="nut chinh" id="dong-y">${nhan}</button></div>`, (h) => { $('#dong-y', h).onclick = (ev) => lam(ev.currentTarget, async () => { const kq = await viec(); h.close(); if (kq?.ketQua) bao(kq.ketQua, kq.ketQua.startsWith('Chưa')); await ve(); }); });
    $$('[data-gui]', g).forEach((n) => { n.onclick = () => { const h = ds.find((x) => x.so === Number(n.dataset.gui)); hoi('Gửi ngay bây giờ?', `Tin sẽ được gửi thật vào <b>${e(tenCuoc({ ...h, ten: h.tenCuoc, id: h.cuoc }))}</b>.`, 'Gửi ngay', () => goi('hen/chay', { so: h.so })); }; });
    $$('[data-xoa]', g).forEach((n) => { n.onclick = () => hoi('Xóa lịch hẹn này?', 'Lịch sẽ không gửi nữa.', 'Xóa lịch', () => goi('hen', { xoa: Number(n.dataset.xoa) })); });
  },

  async zalo(g) {
    const z = chung.zalo;
    const cho = ['cho-quet', 'da-quet', 'dang-noi'].includes(z.trang);
    g.innerHTML = `${tieu('Kết nối Zalo', 'Số Zalo bạn quét ở đây chính là con bot. Thêm số đó vào nhóm như thêm một người bình thường.')}
      ${canh('m-vang', 'canh', '<b>Hãy dùng một số Zalo phụ.</b> Zalo không hỗ trợ chính thức cách nối này và có thể khóa tài khoản. Gửi tin theo nhóm thì giữ mức chậm, đừng kết bạn dồn dập.')}
      <div class="luoi"><section class="the c5" style="text-align:center">
        ${z.trang === 'da-noi' ? `<div style="display:grid;justify-items:center;gap:8px;padding:20px 0">${anh({ id: z.uid, ten: z.ten || 'Zalo', anh: z.anh })}<h2>${e(z.ten || 'Đã nối')}</h2><span class="nhan m-la">Đang nghe tin</span></div><div class="hang" style="justify-content:center"><button class="nut do" data-viec="dang-xuat">Ngắt và xóa phiên</button></div>`
      : `<div class="qr">${z.trang === 'da-quet' ? `<div><b style="color:#1c2540">${e(z.quet?.ten)}</b><br>Bấm xác nhận trên điện thoại</div>` : z.qr ? `<img src="${e(z.qr)}" alt="Mã QR đăng nhập Zalo">` : cho ? '<div><span class="quay"></span><br>Đang nối Zalo</div>' : 'Bấm nút bên dưới để lấy mã QR'}</div>
        ${z.loi ? `<p style="color:var(--do);margin-top:12px">${e(z.loi)}</p>` : ''}
        <div class="hang" style="justify-content:center;margin-top:16px">${z.coPhien && !cho ? `<button class="nut la" data-viec="noi-lai">${i('tai')}Nối lại</button>` : ''}<button class="nut ${z.coPhien && !cho ? '' : 'chinh'}" data-viec="quet">${z.qr ? 'Lấy mã khác' : 'Lấy mã QR'}</button></div>`}
      </section>
      ${the('c7', 'm-xanh', 'tin', 'Cách quét', `<ol style="margin:0;padding-left:20px;display:grid;gap:9px"><li>Mở Zalo trên điện thoại có <b>số phụ</b>.</li><li>Bấm biểu tượng quét QR ở góc trên, rồi hướng vào mã bên trái.</li><li>Bấm <b>Đăng nhập</b> trên điện thoại.</li><li>Trang này báo đã nối là xong. Lần sau mở lại bot tự vào, không phải quét nữa.</li></ol>
        <p style="font-weight:600;margin:20px 0 6px">Nhớ thêm</p><ul style="margin:0;padding-left:20px;display:grid;gap:7px"><li>Đừng mở Zalo Web bằng số này khi bot đang chạy, vì bot sẽ bị ngắt.</li><li>Tắt máy là bot nghỉ. Tin đến lúc đó có thể không được ghi.</li><li>Báo cho mọi người trong nhóm biết có bot đang ghi tin.</li></ul>`)}</div>`;
    $$('[data-viec]', g).forEach((n) => { n.onclick = () => lam(n, async () => { await goi('zalo', { viec: n.dataset.viec }); await napChung(); await ve(); }); });
  },

  async ai(g) {
    const d = await nap('ai');
    const c = d.cauHinh;
    const nut = (ai) => (d[ai].dangNhap ? '<span class="nhan m-la">Đã đăng nhập</span>' : d[ai].cai ? '<span class="nhan m-vang">Chưa đăng nhập</span>' : '<span class="nhan m-do">Chưa cài</span>');
    const theAI = (ai, ten, mo, o, sanSang) => `<section class="ai-the ${c.nguon === ai ? 'chon-roi' : ''}"><div class="hang"><h2 style="font-size:17px">${ten}</h2><span style="margin-left:auto">${ai === 'api' ? (c.coKhoa ? '<span class="nhan m-la">Đã có khóa</span>' : '<span class="nhan m-vang">Chưa có khóa</span>') : nut(ai)}</span></div><p class="mo">${mo}</p>${o}
      <div class="hang" style="margin-top:auto">${ai !== 'api' && !d[ai].cai ? `<button class="nut chinh" data-mo="${ai}" data-v="cai">Cài đặt</button>` : ''}${ai !== 'api' && d[ai].cai ? `<button class="nut ${d[ai].dangNhap ? '' : 'chinh'}" data-mo="${ai}" data-v="dangNhap">${d[ai].dangNhap ? 'Đổi tài khoản' : 'Đăng nhập'}</button>` : ''}${c.nguon === ai ? `<span class="nhan m-la">${i('duoc')}Đang dùng</span>` : `<button class="nut la" data-dung="${ai}" ${sanSang ? '' : 'disabled'}>Dùng cái này</button>`}</div></section>`;
    const API = [['Google Gemini', 'https://generativelanguage.googleapis.com/v1beta/openai'], ['OpenAI', 'https://api.openai.com/v1'], ['OpenRouter', 'https://openrouter.ai/api/v1'], ['Ollama trên máy này', 'http://localhost:11434/v1']];
    g.innerHTML = `${tieu('AI', 'Chọn tài khoản AI để bot suy nghĩ. Có sẵn gói ChatGPT hoặc Claude thì chỉ cần đăng nhập, không phải mua khóa API.', `<button class="nut" id="lai">${i('tai')}Kiểm tra lại</button>`)}
      <div class="ba">
      ${theAI('codex', 'ChatGPT', 'Dùng tài khoản ChatGPT của bạn, qua công cụ Codex của OpenAI.', `<label class="o" style="margin:0"><span>Model</span><input data-m="codexModel" value="${e(c.codexModel)}" placeholder="Để trống: theo mặc định của gói"></label>`, d.codex.dangNhap)}
      ${theAI('claude', 'Claude', 'Dùng tài khoản Claude của bạn, qua Claude Code của Anthropic.', `<label class="o" style="margin:0"><span>Model</span><select data-m="claudeModel">${[['haiku', 'Haiku, nhanh và tiết kiệm lượt'], ['sonnet', 'Sonnet, cân bằng'], ['opus', 'Opus, suy nghĩ kỹ nhất']].map(([k, t]) => `<option value="${k}" ${c.claudeModel === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`, d.claude.dangNhap)}
      ${theAI('api', 'Khóa API', 'Trả tiền theo lượng dùng. Hợp khi bot phục vụ khách thật, chạy cả ngày.', `<form id="f-api"><label class="o"><span>Nhà cung cấp</span><select id="nha"><option value="">Tự điền</option>${API.map(([t, u]) => `<option value="${u}" ${c.apiUrl === u ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label class="o"><span>Địa chỉ API</span><input name="apiUrl" value="${e(c.apiUrl)}" placeholder="https://"></label><label class="o"><span>Tên model</span><input name="apiModel" value="${e(c.apiModel)}" placeholder="Chép từ trang nhà cung cấp"></label><label class="o"><span>Khóa API</span><input name="apiKey" type="password" autocomplete="off" placeholder="${c.coKhoa ? 'Đã lưu. Để trống nếu không đổi' : 'Dán khóa vào đây'}"><small>Khóa chỉ lưu trên máy này, trong thư mục data.</small></label><button class="nut">Lưu khóa</button></form>`, c.apiUrl && c.apiModel)}
      </div>
      <section class="the" style="margin-top:16px"><div class="hang"><span class="o-hinh m-xanh">${i('tin')}</span><div class="gian">Bấm Cài đặt hoặc Đăng nhập sẽ mở một cửa sổ dòng lệnh. Làm theo hướng dẫn ở đó, bot không nhìn thấy mật khẩu của bạn. Xong thì quay lại bấm Kiểm tra lại.</div><a class="nut" href="#/chat-thu">Chat thử</a></div></section>`;
    const luu = (n, than, chu) => lam(n, async () => { await goi('ai', than); await napChung(); await ve(); }, chu);
    $('#lai').onclick = (ev) => lam(ev.currentTarget, async () => { await ve(); await napChung(); });
    $$('[data-dung]', g).forEach((n) => { n.onclick = () => luu(n, { nguon: n.dataset.dung }, 'Đã đổi nguồn AI.'); });
    $$('[data-m]', g).forEach((n) => { n.onchange = () => luu(n, { [n.dataset.m]: n.value }, 'Đã lưu model.'); });
    $$('[data-mo]', g).forEach((n) => { n.onclick = async () => { const kq = await lam(n, () => goi('ai/mo', { ai: n.dataset.mo, viec: n.dataset.v })); if (kq) hop(`<h2>${kq.daMo ? 'Đã mở cửa sổ dòng lệnh' : 'Chạy lệnh này trong cửa sổ dòng lệnh'}</h2><p>${kq.daMo ? 'Làm theo hướng dẫn trong cửa sổ vừa mở. Nếu không thấy cửa sổ nào, tự mở PowerShell và chạy:' : 'Mở cửa sổ dòng lệnh, dán lệnh dưới đây rồi nhấn Enter:'}</p><p style="margin:12px 0"><code>${e(kq.lenh)}</code></p><div class="cuoi"><button class="nut chinh" id="xong">Tôi làm xong rồi</button></div>`, (h) => { $('#xong', h).onclick = (ev) => lam(ev.currentTarget, async () => { await ve(); await napChung(); h.close(); }); }); }; });
    $('#nha').onchange = (ev) => { if (ev.target.value) $('#f-api').apiUrl.value = ev.target.value; };
    $('#f-api').onsubmit = (ev) => { ev.preventDefault(); luu(ev.submitter, Object.fromEntries(new FormData(ev.target)), 'Đã lưu.'); };
  },

  async 'nhat-ky'(g) {
    const d = await nap('nhat-ky');
    g.innerHTML = `${tieu('Nhật ký', 'Bot đã làm gì, trả lời gì, lấy từ ghi chú nào và lỗi ở đâu.')}<div class="luoi">${the('c7', 'm-tim', 'ai', 'Các lượt trả lời', d.luot.map(dongLuot).join('') || trong('ai', 'Chưa có lượt nào.'))}${the('c5', 'm-xanh', 'so', 'Sự kiện', d.suKien.map(dongSuKien).join('') || trong('so', 'Chưa có sự kiện nào.'))}
      <section class="the c12"><div class="hang"><span class="o-hinh m-cam">${i('so')}</span><div class="gian">Toàn bộ dữ liệu nằm trên máy này: <code>${e(chung.duLieu)}</code>. Chép thư mục đó để sao lưu. Đừng gửi cho ai hay đẩy lên GitHub vì bên trong có phiên đăng nhập Zalo.</div></div></section></div>`;
  },
};

/* ---- hộp thư ---- */
let dsCuoc = [];
let dangMo = null;
function veDs() {
  if (!$('#ds')) return;
  const q = $('#loc-ten').value.trim().toLowerCase();
  const ds = dsCuoc.filter((c) => tenCuoc(c).toLowerCase().includes(q) && (boLoc === 'tat-ca' || (boLoc === 'chua-doc' ? c.chuaDoc : c.loai === boLoc)));
  $('#ds').innerHTML = ds.map((c) => `<button class="o-cuoc" data-id="${e(c.id)}" ${c.id === dangMo ? 'aria-current="true"' : ''}>${anh(c)}<span class="giua"><b class="mot">${e(tenCuoc(c))}</b><span class="mo nho mot">${e(c.tinCuoi || 'Chưa có tin')}</span></span><span class="phai">${luc(c.luc)}${c.chuaDoc ? `<br><b>${c.chuaDoc}</b>` : ''}</span></button>`).join('') || trong('thu', dsCuoc.length ? 'Không có cuộc nào khớp.' : 'Chưa có cuộc trò chuyện nào.');
  $$('[data-id]', $('#ds')).forEach((n) => { n.onclick = () => { history.replaceState(null, '', `#/hop-thu/${encodeURIComponent(n.dataset.id)}`); moCuoc(n.dataset.id); }; });
}
const bong = (t) => `<div class="bong ${t.vai}">${t.vai === 'khach' || t.vai === 'bot' ? `<small class="ten">${e(t.ten)}</small>` : ''}${e(t.chu)}${/^https:\/\//.test(t.duongDan || '') && t.loai !== 'lien-ket' ? ` <a href="${e(t.duongDan)}" target="_blank" rel="noopener noreferrer">Mở</a>` : ''}<small>${gio(t.luc)}</small></div>`;
const cacBong = (tin) => tin.map((t, k) => (k === 0 || !cungNgay(t.luc, tin[k - 1].luc) ? `<div class="ngay">${ngay(t.luc)}</div>` : '') + bong(t)).join('');
function phimGui(o, f) { o.onkeydown = (ev) => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); f.requestSubmit(); } }; }

async function moCuoc(id) {
  dangMo = id;
  const c = dsCuoc.find((x) => x.id === id);
  if (!c) return;
  const d = await goi(`tin?cuoc=${encodeURIComponent(id)}`);
  if (dangMo !== id || !$('#chat')) return;
  $('.thu').classList.add('dang-xem');
  $('#chat').innerHTML = `<div class="thu-dau"><button class="nut vuong nut-lui" aria-label="Về danh sách">${i('lui')}</button>${anh(c)}<div style="min-width:0;flex:1"><b class="mot">${e(tenCuoc(c))}</b><span id="nhan-cd">${nhanCheDo(c)}</span></div><button class="nut be nut-tt">Thông tin</button></div>
    <div class="khung-tin" id="khung">${d.tin.length === 60 ? '<button class="nut be" id="them" style="align-self:center">Xem tin cũ hơn</button>' : ''}${cacBong(d.tin)}</div>
    <form class="go" id="go"><textarea rows="1" placeholder="Tự nhắn vào cuộc này" aria-label="Nội dung tin"></textarea><button class="nut chinh">${i('gui')}Gửi</button></form>`;
  $('#khung').scrollTop = 1e9;
  $('.nut-lui').onclick = () => { dangMo = null; $('.thu').classList.remove('dang-xem'); veDs(); };
  $('.nut-tt').onclick = () => $('.thu').classList.toggle('mo-tt');
  $('#them')?.addEventListener('click', async (ev) => {
    const cu = await lam(ev.currentTarget, () => goi(`tin?cuoc=${encodeURIComponent(id)}&truoc=${d.tin[0].so}`));
    if (!cu) return;
    const k = $('#khung');
    const cao = k.scrollHeight;
    d.tin.unshift(...cu.tin);
    $$('.bong,.ngay', k).forEach((x) => x.remove());
    k.insertAdjacentHTML('beforeend', cacBong(d.tin));
    if (cu.tin.length < 60) $('#them').remove();
    k.scrollTop = k.scrollHeight - cao;
  });
  const f = $('#go');
  phimGui($('textarea', f), f);
  f.onsubmit = (ev) => { ev.preventDefault(); const o = $('textarea', f); const chu = o.value.trim(); if (!chu || $('button', f).disabled) return; lam($('button', f), async () => { await goi('gui', { id, chu }); o.value = ''; await capNhatThu(id); }); };
  veTT(c, d);
  if (c.chuaDoc) { await goi('cuoc', { id, daDoc: true }); c.chuaDoc = 0; napChung(); }
  veDs();
}
function veTT(c, d) {
  const nghi = c.nghiDen > Date.now();
  const cot = $('#tt');
  const cungCuoc = cot.dataset.id === String(c.id);
  // Đang gõ hoặc đang chọn trong cột này thì để yên, khỏi mất chữ.
  if (cungCuoc && cot.contains(document.activeElement) && document.activeElement.matches('input,select,textarea')) return;
  const khachCu = cungCuoc ? $('#cot-k') : null;
  const moBot = cungCuoc ? $('#tt-bot')?.open : null;
  const cuon = cungCuoc ? cot.scrollTop : 0;
  cot.dataset.id = c.id;
  const chuaVaoSo = !d.khach && !d.doiTac && c.loai !== 'nhom';
  cot.innerHTML = `<button class="nut be nut-tt" id="dong-tt">Đóng</button><div style="text-align:center;display:grid;justify-items:center;gap:7px">${anh(c)}<b>${e(tenCuoc(c))}</b><span class="mo nho">${c.loai === 'nhom' ? `Nhóm${c.soNguoi ? `, ${so(c.soNguoi)} người` : ''}` : d.doiTac ? 'Đối tác' : 'Nhắn riêng'}</span></div>
    ${d.khach ? `<div id="cot-k" data-so="${d.khach}"><p class="mo" style="text-align:center;margin-top:12px">Đang mở hồ sơ...</p></div>` : ''}
    ${d.doiTac ? `<a class="nut la" style="width:100%;margin-top:14px" href="#/doi-tac/${d.doiTac}">${i('nguoi')}Hồ sơ đối tác</a>` : ''}
    ${chuaVaoSo ? `<h3>Người này là ai?</h3><p class="mo nho">Đưa vào sổ để phân loại, chấm điểm và nhắc chăm sóc.</p><div class="ck-hai" style="margin-top:8px"><button class="nut chinh" id="vao-so">Là khách</button><button class="nut" id="vao-dt">Là đối tác</button></div>` : ''}
    <details id="tt-bot" ${(moBot ?? !d.khach) ? 'open' : ''}><summary>Bot trong cuộc này</summary>${chonCheDo(c, 'id="cd"')}
    <button class="nut" id="nghi" style="width:100%;margin-top:9px">${nghi ? 'Cho bot làm việc lại' : 'Cho bot nghỉ 1 giờ'}</button>
    <a class="nut" style="width:100%;margin-top:9px" href="#/ho-so/${encodeURIComponent(c.id)}">${i('nhom')}Bot hiểu gì về cuộc này</a>
    ${d.lienHe ? `<h3>Dặn bot về người này</h3><p class="${d.lienHe.ghiChu ? '' : 'mo'}" style="white-space:pre-wrap">${e(d.lienHe.ghiChu || 'Chưa có.')}</p><button class="nut be" id="sua-lh" style="margin-top:8px">Sửa</button>` : ''}
    <h3>Bot vừa soạn</h3>${d.luot.map((l) => `<div class="dong"><div class="giua nho"><div class="hai-dong">${e(l.hoi)}</div><div class="${l.loi ? '' : 'mo'}">${l.loi ? `Lỗi: ${e(l.loi)}` : nguonCua(l)}</div></div></div>`).join('') || '<p class="mo">Chưa có lượt nào.</p>'}</details>`;
  if (khachCu?.dataset.so === String(d.khach)) $('#cot-k').replaceWith(khachCu); // giữ phần đang xem, rồi cập nhật tại chỗ
  cot.scrollTop = cuon;
  if (d.khach) cotKhach.ve(d.khach);
  const doi = (n, than, chu) => lam(n, async () => { await goi('cuoc', { id: c.id, ...than }); n.blur(); await capNhatThu(c.id); }, chu);
  if (chuaVaoSo) {
    $('#vao-so').onclick = (ev) => lam(ev.currentTarget, async () => { await goi('khach', { ten: tenCuoc(c), cuoc: c.id, nguon: 'Nhắn Zalo' }); await capNhatThu(c.id); }, 'Đã đưa vào sổ khách. Agent sẽ đọc cuộc này.');
    $('#vao-dt').onclick = (ev) => lam(ev.currentTarget, async () => { await goi('doi-tac', { ten: tenCuoc(c), cuoc: c.id }); await capNhatThu(c.id); }, 'Đã đưa vào danh sách đối tác.');
  }
  $('#dong-tt').onclick = () => $('.thu').classList.remove('mo-tt');
  $('#cd').onchange = (ev) => doi(ev.target, { cheDo: ev.target.value || null }, 'Đã đổi cách trả lời.');
  $('#nghi').onclick = (ev) => doi(ev.currentTarget, { nghi: nghi ? 0 : 60 });
  if ($('#sua-lh')) $('#sua-lh').onclick = () => suaLienHe({ ...d.lienHe, ten: d.lienHe.ten || c.ten }, () => capNhatThu(c.id));
}
/** Có tin mới: chỉ vẽ lại danh sách và khung tin, giữ nguyên câu đang gõ dở. */
async function capNhatThu(id) {
  dsCuoc = await goi('cuoc');
  if (id === dangMo && $('#khung')) {
    const c = dsCuoc.find((x) => x.id === id);
    const d = await goi(`tin?cuoc=${encodeURIComponent(id)}`);
    const k = $('#khung');
    if (dangMo !== id || !k || !c) return;
    const oCuoi = k.scrollHeight - k.scrollTop - k.clientHeight < 120;
    if (oCuoi) { $$('.bong,.ngay,.trong', k).forEach((x) => x.remove()); k.insertAdjacentHTML('beforeend', cacBong(d.tin)); k.scrollTop = 1e9; }
    $('#nhan-cd').innerHTML = nhanCheDo(c);
    veTT(c, d);
    if (c.chuaDoc) { await goi('cuoc', { id, daDoc: true }); c.chuaDoc = 0; }
  }
  veDs();
}

function suaLienHe(x, sau) {
  hop(`<h2>${e(x.ten || 'Liên hệ')}</h2><form id="flh"><label class="o"><span>Nhãn</span><input name="nhan" maxlength="60" value="${e(x.nhan)}" placeholder="Ví dụ: khách quen, học viên K4"></label><label class="o"><span>Ghi chú</span><textarea name="ghiChu" rows="5" placeholder="Ví dụ: thích phòng tầng cao, hay đặt cuối tuần">${e(x.ghiChu)}</textarea><small>Bot đọc ghi chú này khi người đó hỏi. Đừng ghi điều bạn không muốn bot vô tình nhắc tới.</small></label><div class="cuoi"><button type="button" class="nut" data-dong>Bỏ qua</button><button class="nut chinh">Lưu</button></div></form>`, (h) => {
    $('#flh', h).onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await goi('lien-he', { id: x.id, nhan: ev.target.nhan.value, ghiChu: ev.target.ghiChu.value }); h.close(); await sau(); }, 'Đã lưu.'); };
  });
}
function soanGhiChu(d, k) {
  hop(`<h2>${d ? e(d.tep) : 'Ghi chú mới'}</h2><form id="fg">${d ? '' : `<div class="hai"><label class="o"><span>Tiêu đề</span><input name="tieuDe" required maxlength="70" placeholder="Ví dụ: Câu hỏi hay gặp"></label><label class="o"><span>Thư mục</span><select name="thuMuc"><option value="">Ngoài cùng</option>${k.cap1.thuMuc.map((t) => `<option>${e(t)}</option>`).join('')}</select></label></div>`}<label class="o"><span>Nội dung</span><textarea name="chu" rows="14" required>${e(d?.chu || '')}</textarea><small>Dùng dấu # đầu dòng để chia mục, bot tìm sẽ chính xác hơn.</small></label><div class="cuoi"><button type="button" class="nut" data-dong>Đóng</button><button class="nut chinh">Lưu vào kho</button></div></form>`, (h) => {
    $('#fg', h).onsubmit = (ev) => { ev.preventDefault(); const f = ev.target; lam(ev.submitter, async () => { const kq = await goi('bo-nao/ghi-chu', d ? { tep: d.tep, chu: f.chu.value } : { tieuDe: f.tieuDe.value, thuMuc: f.thuMuc.value, chu: f.chu.value }); h.close(); await napChung(); await ve(); bao(kq.docDuoc ? 'Đã lưu, bot dùng được ngay.' : 'Đã lưu, nhưng thư mục này chưa được chọn cho bot đọc.', !kq.docDuoc); }); };
  });
}

const { cotKhach } = themBanHang({ $, $$, e, so, i, goi, bao, lam, hop, nap, ve: () => ve(), napChung, chung: () => chung, TRANG, HINH, tieu, the, canh, trong, anh, luc, ngay, gio, cacBong, phimGui, thamSo });

/* ---- khởi động ---- */
async function ve() {
  const lan = ++lanVe;
  const ten = TRANG[dangO()] ? dangO() : 'tong-quan';
  const g = $('#trang');
  const cuon = g.dataset.trang === ten ? g.scrollTop : 0;
  try {
    g.className = '';
    g.dataset.co = docGiaoDien().co;
    await TRANG[ten](g);
    if (lan !== lanVe) return;
    g.dataset.trang = ten;
    g.scrollTop = cuon;
    document.title = `${NHOM.flatMap((m) => m[2]).find((m) => m[0] === (MUC_CHA[ten] || ten))?.[1] || 'Bot Zalo'} · Bot Zalo`;
    // Tên trang đã có ở thẻ phía trên thì không viết lại; trang chi tiết vẫn giữ tên riêng.
    if (!thamSo() || /^(loc|gd)-/.test(thamSo())) $('.tieu', g)?.classList.add('trung');
  } catch (l) { if (lan === lanVe) g.innerHTML = trong('canh', e(l.message)); }
}
let henVe = null;
function khiCoTin(m) {
  if (m.loai === 'tin' && dangO() === 'hop-thu') capNhatThu(m.cuoc).catch(() => {});
  if (['khach', 'bao-gia', 'don-hang'].includes(m.loai) && dangO() === 'hop-thu' && $('#cot-k') && (!m.khach || $('#cot-k').dataset.so === String(m.khach))) cotKhach.ve(Number($('#cot-k').dataset.so));
  clearTimeout(henVe);
  henVe = setTimeout(async () => {
    try {
      await napChung();
      const t = dangO();
      if ($('#hop').open || $('#fcd')) return;
      // Đang gõ dở thì không vẽ lại, để khỏi mất chữ.
      if ($$('textarea', $('#trang')).some((o) => o.value !== o.defaultValue) || $('#trang :focus')?.matches('textarea,input')) return;
      if ((t === 'can-tra-loi' && m.loai === 'can-hoi') || (t === 'ho-so' && ['ho-so', 'tai-lieu', 'hen'].includes(m.loai)) || (t === 'tu-dong' && m.loai === 'hen')) { await ve(); return; }
      if (VE_LAI[t]?.includes(m.loai)) { await ve(); return; }
      if (t === 'tong-quan' || t === 'nhat-ky' || (t === 'zalo' && m.loai !== 'tin')) await ve();
    } catch { /* bot vừa dừng: nút bấm sẽ báo */ }
  }, 400);
}

window.addEventListener('hashchange', async () => { moBen(false); dangMo = null; $('#hop').open && $('#hop').close(); veKhung(); await ve(); $('#trang').focus({ preventScroll: true }); });
$('#phu-ben').onclick = () => moBen(false);
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') moBen(false); });
document.addEventListener('error', (ev) => { if (ev.target.classList?.contains('anh')) ev.target.replaceWith(Object.assign(document.createElement('span'), { className: 'anh m-xanh', textContent: '?' })); }, true);

try {
  await napChung();
  await ve();
  const luong = new EventSource('/api/luong');
  luong.onmessage = (ev) => khiCoTin(JSON.parse(ev.data));
} catch (l) { $('#trang').innerHTML = trong('canh', e(l.message)); }
