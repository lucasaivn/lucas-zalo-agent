// Trang chủ, bảng trượt, họp sale, bản đồ khách, chọn giao diện.
import { cotChong, duong, gon, MAU, nuaVong, vong } from './do-thi.js';

/* ---- giao diện: lưu trên trình duyệt này ---- */
export const BO = { tim: ['Tím đêm', '#c2a2ff', '#1c1729,#54417c'], kinh: ['Kính xanh', '#7cc4ff', '#0f1a2b,#23538f'], cat: ['Cát ấm', '#ffb27a', '#241812,#7a4428'], sang: ['Sáng', '#6b3fd4', '#f0ebfa,#d3c1ff'] };
export function docGiaoDien() { let g = {}; try { g = JSON.parse(localStorage.getItem('giao-dien')) || {}; } catch { /* chưa chọn */ } return { bo: BO[g.bo] ? g.bo : 'tim', mau: /^#[0-9a-f]{6}$/i.test(g.mau || '') ? g.mau : '', co: ['vua', 'lon'].includes(g.co) ? g.co : 'nho' }; }
export function apGiaoDien(moi) {
  const g = { ...docGiaoDien(), ...moi };
  if (moi) localStorage.setItem('giao-dien', JSON.stringify(g));
  const r = document.documentElement;
  r.dataset.bo = g.bo;
  r.dataset.toi = g.bo === 'sang' ? '0' : '1';
  r.style.colorScheme = g.bo === 'sang' ? 'light' : 'dark';
  if (g.mau) {
    const [a, b, c] = [1, 3, 5].map((i) => parseInt(g.mau.slice(i, i + 2), 16));
    r.style.setProperty('--chinh', g.mau);
    r.style.setProperty('--chinh-chu', 0.299 * a + 0.587 * b + 0.114 * c > 140 ? '#191126' : '#ffffff');
  } else { r.style.removeProperty('--chinh'); r.style.removeProperty('--chinh-chu'); }
  const t = document.querySelector('#trang');
  if (t) t.dataset.co = g.co;
  return g;
}

export function themTrangChu(c) {
  const { $, $$, e, so, i, goi, bao, lam, hop, nap, ve, chung, TRANG, HINH, tieu, the, canh, trong, anh, luc, ngay, thamSo, tien, tienGon, nhanNhiet, vongDiem, nhanCho, lamAI, chuaAI, nutAI, lau, viecDon, suaKhach } = c;
  Object.assign(HINH, { trai: 'M15 5l-7 7 7 7', phai: 'M9 5l7 7-7 7', chinh: 'M4 8h10M18 8h2M4 16h2M10 16h10M16 5.500v5M8 13.500v5', sao: 'M12 12m-3 0a3 3 0 106 0 3 3 0 10-6 0M3 12c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5z', hopSale: 'M4 6h11v12H4zM15 10l5-3v10l-5-3' });
  HINH.chinh = HINH.chinh.replace(/\.500/g, '.5');
  const tat = (t) => (t.trim().match(/[\p{L}\p{N}]+/gu) || ['?']).slice(-2).map((x) => [...x][0]).join('').toUpperCase();

  /* ---- bảng trượt bên phải: xử lý nhanh mà không rời trang ---- */
  const LOC = { tat: ['Tất cả', () => true], nhac: ['Đang nhắc', (k) => k.dangNhac], cho: ['Chưa trả lời', (k) => k.cho], han: ['Tới hẹn', (k) => k.quaHan && !k.cho] };
  function moNgan(viec, loc = 'tat') {
    let h = $('#ngan');
    if (!h) { h = Object.assign(document.createElement('dialog'), { id: 'ngan' }); document.body.append(h); h.addEventListener('click', (ev) => { if (ev.target === h) h.close(); }); }
    let ds = viec;
    const veN = () => {
      const hien = ds.filter(LOC[loc][1]);
      h.innerHTML = `<div class="hang" style="margin-bottom:14px"><h2 style="margin:0;font-size:19px">Khách cần xử lý</h2><button class="nut vuong" style="margin-left:auto" data-dong aria-label="Đóng">✕</button></div>
        <div class="loc-ngan">${Object.entries(LOC).map(([k, [t, f]]) => `<button data-l="${k}" aria-pressed="${k === loc}">${t} ${ds.filter(f).length}</button>`).join('')}</div>
        <div class="than-ngan">${hien.map((k) => `<article class="muc-ngan" data-so="${k.so}"><div class="hang">${vongDiem(k.diem)}<div style="flex:1;min-width:0"><b>${e(k.ten)}</b><div class="hang" style="margin-top:2px">${nhanCho(k)}${nhanNhiet(k.nhietThat)}</div></div></div>${k.cho ? `<p class="loi-khach">“${e(k.cauCho)}”</p>` : `<p class="mo">${e(k.pt.tomTat || '')}</p>`}<p><b>Nên làm:</b> ${e(k.viecTiep || k.viecLuong)}</p>
          <div class="soan"></div><div class="hang">${k.cuoc ? `<button class="nut be chinh" data-soan="${k.so}">${k.pt.tinGoiY?.length ? 'Xem câu AI soạn' : 'Trả lời'}</button><a class="nut be" href="#/hop-thu/${encodeURIComponent(k.cuoc)}">Mở chat</a>` : ''}<a class="nut be" href="#/khach/${k.so}">Hồ sơ</a>${k.cho ? '' : `<button class="nut be" data-mai="${k.so}">Để mai</button>`}</div></article>`).join('') || trong('duoc', 'Không còn ai trong mục này.')}</div>`;
      $$('[data-l]', h).forEach((n) => { n.onclick = () => { loc = n.dataset.l; veN(); }; });
      $('[data-dong]', h).onclick = () => h.close();
      $$('a', h).forEach((n) => n.addEventListener('click', () => h.close()));
      const xong = (id) => { ds = ds.filter((k) => k.so !== id); veN(); };
      $$('[data-mai]', h).forEach((n) => { n.onclick = () => lam(n, async () => { const d = new Date(Date.now() + 86400000); await goi('khach', { so: Number(n.dataset.mai), hanLai: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }); xong(Number(n.dataset.mai)); }, 'Mai sẽ nhắc lại.'); });
      $$('[data-soan]', h).forEach((n) => { n.onclick = () => {
        const k = ds.find((x) => x.so === Number(n.dataset.soan));
        const o = $('.soan', n.closest('article'));
        o.innerHTML = `<form><textarea name="chu" rows="4" required aria-label="Tin gửi ${e(k.ten)}">${e(k.pt.tinGoiY?.[0] || '')}</textarea><div class="hang" style="margin-top:7px"><button class="nut be chinh">${i('gui')}Gửi vào Zalo</button>${k.pt.tinGoiY?.[1] ? '<button type="button" class="nut be" data-dai>Dùng bản đầy đủ</button>' : ''}</div></form>`;
        n.hidden = true;
        $('textarea', o).focus();
        if ($('[data-dai]', o)) $('[data-dai]', o).onclick = () => { $('textarea', o).value = k.pt.tinGoiY[1]; };
        $('form', o).onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await goi('gui', { id: k.cuoc, chu: ev.target.chu.value }); xong(k.so); }, `Đã gửi cho ${k.goi}.`); };
      }; });
    };
    veN();
    if (!h.open) { h.onclose = () => ve(); h.showModal(); }
  }

  /* ---- trang chủ ---- */
  let ky = localStorage.getItem('ky') || 'thang';
  let lui = 0;
  const KY = { ngay: 'Ngày', tuan: 'Tuần', thang: 'Tháng' };
  const hai = (n) => String(n).padStart(2, '0');
  const tenKy = (d) => { const a = new Date(d.tu); const b = new Date(d.den); return d.ky === 'ngay' ? `${hai(a.getDate())}/${hai(a.getMonth() + 1)}/${a.getFullYear()}` : d.ky === 'tuan' ? `${hai(a.getDate())}/${hai(a.getMonth() + 1)} tới ${hai(b.getDate())}/${hai(b.getMonth() + 1)}` : `Tháng ${a.getMonth() + 1}/${a.getFullYear()}`; };
  const TRUOC = { ngay: 'hôm trước', tuan: 'tuần trước', thang: 'tháng trước' };
  TRANG.bang = async (g) => {
    const d = await nap(`bang?ky=${ky}&lui=${lui}`);
    const sanh = (o) => (o.truoc ? (() => { const p = Math.round(((o.n - o.truoc) * 100) / o.truoc); return p ? `<span class="${p > 0 ? 'tang' : 'giam'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p)}%</span> so với ${TRUOC[ky]}` : `Bằng ${TRUOC[ky]}`; })() : `Chưa có số ${TRUOC[ky]}`);
    const [nh, mu, ch] = d.traLoi.cot;
    const LOP = [{ ten: 'Trong 5 phút', mau: MAU.la, cot: nh }, { ten: 'Trả lời muộn', mau: MAU.cam, cot: mu }, { ten: 'Còn chờ', mau: MAU.do, cot: ch }];
    const kh = d.khach;
    const NH = [['nong', 'Nóng', MAU.do, kh.nong], ['am', 'Ấm', MAU.cam, kh.am], ['lanh', 'Lạnh', MAU.xanh, kh.lanh], ['', 'Chưa chấm', MAU.xam, kh.chua]];
    const dt = d.dat;
    const nhoTy = dt.tong ? Math.round((dt.dat * 100) / dt.tong) : null;
    const top = d.nongNhat.slice(0, 3);
    const buc = top.length === 3 ? [top[1], top[0], top[2]] : top;
    // Vẽ đúng bề rộng của thẻ, để chữ trong đồ thị luôn một cỡ dù màn hình to hay nhỏ.
    const cs = getComputedStyle(g);
    const long = g.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const rong = Math.max(260, Math.round((innerWidth > 1240 ? (long - 14) / 2 : long) - 40));
    const chuaCo = (chu) => `<p class="mo" style="padding:44px 12px;text-align:center">${chu}</p>`;
    g.innerHTML = `${tieu('Tổng quan', '')}<div class="ky"><div class="vien-thuoc" role="group" aria-label="Kỳ xem">${Object.entries(KY).map(([k, t]) => `<button data-ky="${k}" aria-pressed="${k === ky}">${t}</button>`).join('')}</div><button class="nut vuong" id="lui" aria-label="Kỳ trước">${i('trai')}</button><span class="ten-ky">${tenKy(d)}</span><button class="nut vuong" id="toi" aria-label="Kỳ sau" ${lui ? '' : 'disabled'}>${i('phai')}</button>${lui ? '<button class="nut" id="nay">Hiện tại</button>' : ''}<div class="phai"><button class="nut" id="them">${i('cong')}Thêm khách</button><a class="nut chinh" href="#/duyet">${i('nhanh')}Duyệt nhanh${chung().canDuyet ? ` ${chung().canDuyet}` : ''}</a></div></div>
      ${d.tongKhach ? '' : canh('m-tim', 'nguoi', '<b>Sổ khách của bạn còn trống.</b> Muốn xem trang này khi có đủ khách, đơn hàng, báo cáo thì mở cửa hàng mẫu.<div class="hang" style="margin-top:10px"><button class="nut chinh" data-mo-mau>Xem dữ liệu mẫu</button><a class="nut" href="#/khach">Nhập khách từ Excel</a><a class="nut" href="#/zalo">Nối Zalo</a></div>')}
      <div class="bdk">
        <button class="the r3 o-so" data-ngan="tat"><span>Khách cần xử lý lúc này</span><b>${d.viec.length}</b><span class="duoi"><span>${kh.nhac ? `<span class="giam">${kh.nhac} khách đang nhắc</span>` : 'Không ai phải nhắc'}, ${kh.quaHan} tới hẹn</span></span></button>
        <div class="the r3 o-so"><span>Lượt khách nhắn</span><b>${so(d.so.luot.n)}</b><span class="duoi"><span>${sanh(d.so.luot)}</span>${gon(d.so.luot.cot)}</span></div>
        <a class="the r3 o-so" href="#/don-hang"><span>Doanh số đã chốt</span><b>${d.so.doanhSo.n ? tienGon(d.so.doanhSo.n) : '0đ'}</b><span class="duoi"><span>${d.so.doanhSo.don} đơn. ${sanh(d.so.doanhSo)}</span>${gon(d.so.doanhSo.cot)}</span></a>
        <section class="the r3 rong cao"><div class="dt-dau"><h2>Khách đang theo</h2><a href="#/khach">Xem hết</a></div>${vong(NH.map(([, ten, mau, n]) => ({ ten, mau, n })), so(kh.nong + kh.am + kh.lanh + kh.chua), 'khách')}<div class="chu-giai" style="justify-content:center;margin-top:12px">${NH.filter((x) => x[3]).map(([, t, m, n]) => `<span><i style="background:${m}"></i>${t} ${n}</span>`).join('')}</div><div class="bang-nho">${d.pheu.filter((p) => p.loai !== 'thua').map((p) => `<a href="#/khach/gd-${encodeURIComponent(p.ma)}"><i class="cham" style="background:${p.loai === 'thang' ? MAU.la : MAU.tim}"></i>${e(p.ten)}${p.tien ? `<em class="mo nho">${tienGon(p.tien)}</em>` : ''}<b>${p.n}</b></a>`).join('')}</div></section>
        <section class="the r6"><div class="dt-dau"><h2>Mình trả lời khách thế nào</h2></div><div class="chu-giai">${LOP.map((l) => `<span><i style="background:${l.mau}"></i>${l.ten}</span>`).join('')}</div>${d.so.luot.n ? cotChong(d.nhan, LOP, 'lượt', { rong }) : chuaCo('Chưa có khách nhắn trong kỳ này.')}</section>
        <section class="the r3 rong"><div class="dt-dau"><h2>Trả lời trong 5 phút</h2></div>${nuaVong(LOP.map((l, n) => ({ ten: l.ten, mau: l.mau, n: Object.values(d.traLoi.dem)[n] })).reverse(), d.traLoi.nhanh === null ? 'Chưa có' : `${d.traLoi.nhanh}%`, d.traLoi.truoc === null ? `trên ${d.so.luot.n} lượt` : `${TRUOC[ky]} ${d.traLoi.truoc}%`)}<div class="bang-nho">${LOP.map((l, n) => { const v = Object.values(d.traLoi.dem)[n]; const o = `<i class="cham" style="background:${l.mau}"></i>${l.ten}<em class="mo">${d.so.luot.n ? Math.round((v * 100) / d.so.luot.n) : 0}%</em><b>${v}</b>`; return n === 2 ? `<button data-ngan="cho">${o}</button>` : `<div>${o}</div>`; }).join('')}</div></section>
        <section class="the r6"><div class="dt-dau"><h2>Tiền theo thời gian</h2></div><div class="chu-giai"><span><i style="background:${MAU.cam}"></i>Báo giá đã gửi ${tienGon(d.tien.gui.reduce((s, x) => s + x, 0))}</span><span><i style="background:${MAU.la}"></i>Đã chốt ${tienGon(d.so.doanhSo.n)}</span></div>${![...d.tien.gui, ...d.tien.chot].some(Boolean) ? chuaCo('Chưa gửi báo giá nào trong kỳ này.') : duong(d.nhan, [{ ten: 'Báo giá đã gửi', mau: MAU.cam, cot: d.tien.gui }, { ten: 'Đã chốt', mau: MAU.la, cot: d.tien.chot }], (v) => (v ? tienGon(v) : '0'), { rong })}</section>
        <section class="the r3 rong"><div class="dt-dau"><h2>Cơ hội cao nhất</h2></div>${buc.length ? `<div class="buc">${buc.map((k) => { const h = top.indexOf(k); return `<a href="#/khach/${k.so}"><span class="vong" style="--v:${[MAU.cam, MAU.do, MAU.tim][h]}">${e(tat(k.ten.replace(/\(.*?\)/g, '')))}<i>${h + 1}</i></span><span style="margin-top:6px">${e(k.ten.length > 22 ? k.goi : k.ten)}</span><b>${k.diem}</b></a>`; }).join('')}</div><div class="bang-nho">${d.nongNhat.slice(3).map((k, n) => `<a href="#/khach/${k.so}"><span class="mo" style="width:20px">${n + 4}</span><span class="mot">${e(k.ten)}</span><b>${k.diem}</b></a>`).join('')}</div>` : '<p class="mo">Agent chưa chấm khách nào.</p>'}</section>
        <section class="the r3 rong"><div class="dt-dau"><h2>Cần xem lại</h2><span class="nhan m-tim">${d.viec.length + d.don.length}</span></div>${d.don.slice(0, 2).map((x) => `<a class="muc-xem" style="text-decoration:none" href="#/don-hang/${x.so}"><i class="cham" style="background:${MAU.xanh}"></i><span><b>${e(x.ten)}</b><span class="mo nho" style="display:block">${x.ma}: ${x.viec.map((v) => e(v.chu)).join(', ')}</span></span></a>`).join('')}${d.viec.slice(0, 5).map((k) => `<button class="muc-xem" data-ngan="${k.dangNhac ? 'nhac' : k.cho ? 'cho' : 'han'}"><i class="cham" style="background:${k.dangNhac ? MAU.do : k.cho ? MAU.cam : MAU.tim}"></i><span><b>${e(k.ten)}</b><span class="mo nho hai-dong">${e(k.cho ? k.cauCho : k.viecTiep || k.viecLuong)}</span></span></button>`).join('') || (d.don.length ? '' : '<p class="mo">Không có gì cần xem.</p>')}</section>
        <section class="the r3 rong"><div class="dt-dau"><h2>Câu AI soạn dùng được</h2></div>${nuaVong([{ ten: 'Bỏ qua', mau: MAU.xam, n: dt.bo }, { ten: 'Phải sửa', mau: MAU.cam, n: dt.sua }, { ten: 'Gửi luôn', mau: MAU.la, n: dt.dat }], nhoTy === null ? 'Chưa có' : `${nhoTy}%`, dt.tong ? `gửi luôn trên ${dt.tong} câu` : 'từ Duyệt nhanh')}<div class="bang-nho"><div><i class="cham" style="background:${MAU.la}"></i>Gửi luôn<b>${dt.dat}</b></div><div><i class="cham" style="background:${MAU.cam}"></i>Bạn phải sửa<b>${dt.sua}</b></div><div><i class="cham" style="background:${MAU.xam}"></i>Bỏ qua<b>${dt.bo}</b></div></div><p class="mo nho" style="margin-top:9px">Mỗi lần bạn sửa, lần soạn sau agent viết theo cách của bạn.</p></section>
        <section class="the ${d.chuaVao.length ? 'r3 rong' : 'r9'}"><div class="dt-dau"><h2>Kỳ này còn có</h2></div><div class="bang-nho" style="margin-top:0"><div>Khách mới vào sổ<b>${d.so.moi.n}</b></div><a href="#/bao-gia">Báo giá đang chờ khách<b style="min-width:70px">${tienGon(kh.giaTriMo)}</b></a><div>Lượt bot gọi AI để trả lời<b>${d.ai.luot}</b></div><a href="#/hop">Họp sale hôm nay<b>${i('phai')}</b></a><a href="#/bao-cao">Vì sao mất khách<b>${i('phai')}</b></a></div></section>
        ${d.chuaVao.length ? `<section class="the r6"><div class="dt-dau"><h2>${d.chuaVao.length} cuộc nhắn riêng chưa có trong sổ</h2></div><div class="o-luoi">${d.chuaVao.slice(0, 12).map((x) => `<div class="chon">${anh(x)}<div style="min-width:0;flex:1"><b class="mot">${e(x.ten || 'Chưa có tên')}</b><span class="mo nho mot">${e(x.tinCuoi)}</span><div class="hang" style="margin-top:6px;gap:6px"><button class="nut be" data-vao="${e(x.id)}">Là khách</button><button class="nut be" data-dt="${e(x.id)}">Là đối tác</button></div></div></div>`).join('')}</div></section>` : ''}
      </div>`;
    $$('[data-ky]', g).forEach((n) => { n.onclick = () => { ky = n.dataset.ky; lui = 0; localStorage.setItem('ky', ky); ve(); }; });
    $('#lui').onclick = () => { lui += 1; ve(); };
    $('#toi').onclick = () => { lui = Math.max(0, lui - 1); ve(); };
    if ($('#nay')) $('#nay').onclick = () => { lui = 0; ve(); };
    $('#them').onclick = () => suaKhach(null);
    $$('[data-ngan]', g).forEach((n) => { n.onclick = () => moNgan(d.viec, n.dataset.ngan); });
    $$('[data-vao]', g).forEach((n) => { n.onclick = () => lam(n, async () => { const x = d.chuaVao.find((y) => y.id === n.dataset.vao); const kq = await goi('khach', { ten: x.ten || 'Khách mới', cuoc: x.id, nguon: 'Nhắn Zalo' }); location.hash = `#/khach/${kq.so}`; }, 'Đã đưa vào sổ khách. Agent đang đọc cuộc chat.'); });
    $$('[data-dt]', g).forEach((n) => { n.onclick = () => lam(n, async () => { const x = d.chuaVao.find((y) => y.id === n.dataset.dt); const kq = await goi('doi-tac', { ten: x.ten || 'Đối tác mới', cuoc: x.id }); location.hash = `#/doi-tac/${kq.so}`; }); });
  };

  /* ---- họp sale ---- */
  const viet = (s) => s.split('-').reverse().join('/');
  const ngayCach = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`; };
  TRANG.hop = async (g) => {
    if (/^\d+$/.test(thamSo())) return trangHop(g, Number(thamSo()));
    const { ds } = await nap('hop');
    const cho = ds.filter((h) => !h.xacNhan);
    const xong = ds.filter((h) => h.xacNhan);
    const dong = (h) => `<a class="dong" href="#/hop/${h.so}"><span class="o-hinh ${h.xacNhan ? 'm-la' : 'm-tim'}">${i('hopSale')}</span><div class="giua"><b>Họp sale ngày ${viet(h.ngay)}</b><div class="mo nho">${h.soViec} việc đề xuất, ${h.xacNhan ? 'đã xác nhận' : 'chưa giao việc nào'}</div></div><span class="nut be ${h.xacNhan ? '' : 'chinh'}">Xem</span></a>`;
    g.innerHTML = `${tieu('Họp sale', 'Agent đọc cả ngày bán hàng rồi viết biên bản: làm được gì, đang vướng gì, nên làm gì tiếp. Bạn tick việc nào thì việc đó mới được giao.')}
      <div class="luoi"><section class="the c5"><h2 style="font-size:17px;margin-bottom:12px">Họp cho ngày nào?</h2><div class="hang"><button class="nut chinh" data-hop="${ngayCach(0)}" ${chuaAI()}>${nutAI('Hôm nay')}</button><button class="nut" data-hop="${ngayCach(1)}" ${chuaAI()}>Hôm qua</button></div><form id="fh" class="hang" style="margin-top:12px"><input type="date" name="ngay" max="${ngayCach(0)}" required aria-label="Ngày khác" style="width:170px"><button class="nut" ${chuaAI()}>Họp ngày này</button></form><label class="chon" style="margin-top:16px"><input type="checkbox" id="tu-hop" ${chung().cauHinh.crm.tuHop ? 'checked' : ''}><span><b>Quên họp thì tự họp</b><br><span class="mo nho">Sau nửa đêm, nếu hôm trước có khách nhắn mà chưa họp, agent tự viết biên bản. Không tự giao việc.</span></span></label></section>
      <section class="the c7"><h2 style="font-size:17px;margin-bottom:6px">Biên bản chờ xác nhận</h2>${cho.map(dong).join('') || '<p class="mo">Không có biên bản nào đang chờ.</p>'}${xong.length ? `<h3>Đã họp</h3>${xong.map(dong).join('')}` : ''}</section></div>`;
    const hopN = (n, ngayHop) => lamAI(n, 'Đang họp', async () => { const kq = await goi('hop', { ngay: ngayHop }); location.hash = `#/hop/${kq.so}`; });
    $$('[data-hop]', g).forEach((n) => { n.onclick = () => hopN(n, n.dataset.hop); });
    $('#fh').onsubmit = (ev) => { ev.preventDefault(); hopN(ev.submitter, ev.target.ngay.value); };
    $('#tu-hop').onchange = (ev) => lam(ev.target, async () => { await goi('ban-hang/cai-dat', { crm: { tuHop: ev.target.checked } }); chung().cauHinh.crm.tuHop = ev.target.checked; }, 'Đã lưu.');
    return undefined;
  };
  async function trangHop(g, id) {
    const h = await nap(`hop/mot?so=${id}`);
    const n = h.noiDung;
    const s = h.soLieu;
    const ul = (t, hinh, mau, ds, rong) => the('', mau, hinh, t, ds.length ? `<ul>${ds.map((x) => `<li>${e(x)}</li>`).join('')}</ul>` : `<p class="mo">${rong}</p>`);
    g.innerHTML = `${tieu(`Họp sale ngày ${viet(h.ngay)}`, e(n.tomTat), `<a class="nut" href="#/hop">Về phòng họp</a>${h.xacNhan ? '' : `<button class="nut" id="lai" ${chuaAI()}>${nutAI('Họp lại')}</button>`}`)}
      <div class="so" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${[['s2', 'thu', s.khachNhan, 'khách nhắn'], ['s3', 'duoc', `${s.trong5}/${s.daTraLoi}`, 'lượt trả lời trong 5 phút'], ['s-do', 'gio', s.conCho, 'khách còn chờ lúc họp'], ['s5', 'phieu', s.baoGia, 'báo giá đã gửi'], ['s1', 'bat', tienGon(s.doanhSo), `chốt ${s.chot} đơn`]].map(([m, hi, v, t]) => `<div class="${m}">${i(hi)}<b>${v}</b><span>${t}</span></div>`).join('')}</div>
      <div class="luoi"><div class="c5 cot-doc">${ul('Làm được', 'duoc', 'm-la', n.lamDuoc, 'Chưa có gì đáng ghi.')}${ul('Đang vướng', 'canh', 'm-do', n.dangVuong, 'Không vướng gì.')}${n.canQuyet.length ? ul('Cần bạn quyết', 'hoi', 'm-vang', n.canQuyet, '') : ''}</div>
      <section class="the c7"><header><span class="o-hinh m-tim">${i('luongBh')}</span><h2>Việc đề xuất làm tiếp</h2></header>${h.xacNhan ? `<p class="mo" style="margin-bottom:6px">Đã xác nhận ${luc(h.xacNhan)}. Việc được giao nằm trong hồ sơ khách, tới hẹn sẽ tự hiện ra.</p>${n.viec.map((v) => `<div class="dong"><span class="o-hinh ${v.giao ? 'm-la' : 'm-vang'}">${i(v.giao ? 'duoc' : 'tin')}</span><div class="giua"><a class="ten-khach" href="#/khach/${v.khach}">${e(v.ten)}</a><div>${e(v.chu)}</div><div class="mo nho">${v.giao ? `Hạn ${viet(v.han)}` : 'Không giao'}</div></div></div>`).join('')}` : `<p class="mo" style="margin-bottom:8px">Bỏ tick việc không muốn làm, sửa chữ ngay trong ô.</p><form id="fg">${n.viec.map((v, k) => `<div class="hop-viec"><input type="checkbox" checked data-k="${k}" aria-label="Giao việc này"><div><a class="ten-khach" href="#/khach/${v.khach}">${e(v.ten)}</a><textarea rows="2" data-chu="${k}" aria-label="Nội dung việc">${e(v.chu)}</textarea><div class="hang"><span class="mo nho">Hạn</span><input type="date" data-han="${k}" value="${v.han}" min="${ngayCach(0)}" aria-label="Hạn"></div></div></div>`).join('') || '<p class="mo">Không có việc nào.</p>'}<div class="cuoi" style="justify-content:flex-start"><button class="nut chinh" id="giao"></button></div></form>`}</section></div>`;
    if (h.xacNhan) return;
    const chon = () => $$('[data-k]', g).filter((o) => o.checked).map((o) => ({ khach: n.viec[o.dataset.k].khach, chu: $(`[data-chu="${o.dataset.k}"]`, g).value, han: $(`[data-han="${o.dataset.k}"]`, g).value }));
    const nut = () => { const m = chon().length; $('#giao').textContent = m ? `Xác nhận, giao ${m} việc` : 'Xác nhận, không giao việc nào'; };
    nut();
    $$('[data-k]', g).forEach((o) => { o.onchange = nut; });
    $('#fg').onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await goi('hop/giao', { so: id, viec: chon() }); ev.target.reset(); await ve(); }, 'Đã xác nhận biên bản.'); };
    $('#lai').onclick = (ev) => lamAI(ev.currentTarget, 'Đang họp', async () => { await goi('hop', { ngay: h.ngay }); $('#fg')?.reset(); await ve(); });
  }

  /* ---- bản đồ khách: càng nóng càng gần tâm ---- */
  const VONG = [['nong', 'Nóng', 92, MAU.do], ['am', 'Ấm', 158, MAU.cam], ['lanh', 'Lạnh', 222, MAU.xanh], ['', 'Đã mua, chưa chấm', 278, MAU.xam]];
  function banDo(ds) {
    const nhom = (k) => Math.max(0, VONG.findIndex(([m]) => m === (k.loaiGiaiDoan === 'mo' ? k.nhietThat : '')));
    return `<div class="ban-do"><svg viewBox="-330 -310 660 620" role="group" aria-label="Bản đồ khách, càng nóng càng gần tâm"><defs><radialGradient id="mt"><stop offset="0" stop-color="#ffe6a6"/><stop offset="1" stop-color="#ffae42"/></radialGradient></defs>${VONG.map(([, t, r]) => `<circle class="quy" r="${r}"/><text class="ten-quy" y="${-r - 6}">${t}</text>`).join('')}<circle r="30" fill="url(#mt)"/><text y="5" style="fill:#3a2500;font-weight:700">Bạn</text>
      ${VONG.map(([, , r, mau], v) => { const n = ds.filter((k) => nhom(k) === v && k.loaiGiaiDoan !== 'thua').slice(0, 40); return n.map((k, x) => { const a = -Math.PI / 2 + 0.45 + (((x + 0.5) / n.length + v * 0.13) % 1) * (2 * Math.PI - 0.9); const [px, py] = [r * Math.cos(a), r * Math.sin(a)]; const c2 = 9 + (k.diem || 20) / 9; const m = k.loaiGiaiDoan === 'thang' ? MAU.la : mau; return `<a href="#/khach/${k.so}" data-meo="${e(`${k.ten}\n${k.giaiDoanTen}${k.diem ? `, ${k.diem} điểm` : ''}\n${k.pt.tomTat || 'Agent chưa đọc'}`)}" aria-label="${e(k.ten)}"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${c2.toFixed(1)}" fill="${m}"/>${k.cho ? `<circle class="nhay" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${c2.toFixed(1)}"/>` : ''}${n.length <= 14 ? `<text x="${px.toFixed(1)}" y="${(py + c2 + 14).toFixed(1)}">${e(k.goi.replace(/^\S+\s/, '').slice(0, 14))}</text>` : ''}</a>`; }).join(''); }).join('')}</svg>
      <div><h2 style="font-size:17px">Cách đọc</h2><ul style="margin-top:10px"><li>Càng gần bạn là càng nóng.</li><li>Chấm càng to thì điểm cơ hội càng cao.</li><li>Vòng đỏ nhấp nháy là khách đang chờ trả lời.</li><li>Xanh lá là khách đã mua.</li></ul><p class="mo nho" style="margin-top:12px">Bấm vào chấm để mở hồ sơ.</p></div></div>`;
  }

  /* ---- chọn giao diện ---- */
  TRANG['giao-dien'] = async (g) => {
    const v = docGiaoDien();
    const MN = ['', '#c2a2ff', '#7cc4ff', '#5fdca6', '#ffb27a', '#ff8fb8', '#ffd166'];
    g.innerHTML = `${tieu('Giao diện', 'Đổi xong thấy ngay. Lựa chọn lưu trên trình duyệt này.')}<div class="luoi"><section class="the c6"><h2 style="font-size:17px;margin-bottom:14px">Màu sắc và cỡ chữ</h2><p style="font-weight:600;margin-bottom:8px">Bộ màu</p><div class="bo-mau">${Object.entries(BO).map(([k, [t, , m]]) => `<button data-bo-mau="${k}" aria-pressed="${k === v.bo}"><i style="background:linear-gradient(100deg,${m})"></i>${t}</button>`).join('')}</div><p style="font-weight:600;margin:20px 0 8px">Màu nhấn</p><div class="mau-nhan">${MN.map((m) => `<button data-mn="${m}" style="--c:${m || BO[v.bo][1]}" aria-pressed="${m === v.mau}" aria-label="${m || 'Theo bộ màu'}" title="${m || 'Theo bộ màu'}"></button>`).join('')}<input type="color" id="mau-rieng" value="${v.mau || BO[v.bo][1]}" aria-label="Màu riêng" style="width:52px;padding:3px;height:36px"></div><p style="font-weight:600;margin:20px 0 8px">Cỡ chữ</p><div class="vien-thuoc">${[['nho', 'Nhỏ'], ['vua', 'Vừa'], ['lon', 'Lớn']].map(([k, t]) => `<button data-co-chu="${k}" aria-pressed="${k === v.co}">${t}</button>`).join('')}</div><div style="margin-top:22px"><button class="nut" id="mac-dinh">Về mặc định</button></div></section>
      <section class="the c6"><h2 style="font-size:17px;margin-bottom:14px">Xem trước</h2><div class="hai"><div class="the o-so"><span>Lượt khách nhắn</span><b>24</b><span class="duoi"><span><span class="tang">▲ 12%</span></span>${gon([3, 5, 4, 7, 6, 9, 11])}</span></div><div class="the">${nuaVong([{ ten: 'Còn chờ', mau: MAU.do, n: 1 }, { ten: 'Muộn', mau: MAU.cam, n: 3 }, { ten: 'Nhanh', mau: MAU.la, n: 9 }], '69%', 'số minh họa')}</div></div><div class="hang" style="margin-top:14px"><button class="nut chinh" type="button">Nút chính</button><button class="nut" type="button">Nút phụ</button><span class="nhan n-nong">Nóng</span><span class="nhan n-am">Ấm</span><span class="nhan n-lanh">Lạnh</span></div><div class="bong bot" style="margin-top:14px">Dạ em chào anh, mẫu này còn hàng ạ.</div></section></div>`;
    const doi = (m) => { apGiaoDien(m); ve(); };
    $$('[data-bo-mau]', g).forEach((n) => { n.onclick = () => doi({ bo: n.dataset.boMau, mau: '' }); });
    $$('[data-mn]', g).forEach((n) => { n.onclick = () => doi({ mau: n.dataset.mn }); });
    $('#mau-rieng').onchange = (ev) => doi({ mau: ev.target.value });
    $$('[data-co-chu]', g).forEach((n) => { n.onclick = () => doi({ co: n.dataset.coChu }); });
    $('#mac-dinh').onclick = () => doi({ bo: 'tim', mau: '', co: 'nho' });
  };
  return { banDo };
}

// Đổi cỡ cửa sổ thì vẽ lại trang chủ cho đồ thị vừa thẻ.
let rongCu = innerWidth;
let hen = 0;
addEventListener('resize', () => {
  clearTimeout(hen);
  hen = setTimeout(() => {
    if (Math.abs(innerWidth - rongCu) < 60 || !/^#\/(bang.*)?$/.test(location.hash)) return;
    rongCu = innerWidth;
    dispatchEvent(new HashChangeEvent('hashchange'));
  }, 250);
});
