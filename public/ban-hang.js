import { themCotKhach } from './cot-khach.js';
import { themDonBaoCao } from './don-bao-cao.js';
import { themTrangChu } from './trang-chu.js';

// Các trang Bán hàng: bàn làm việc sale, khách, báo giá, kho, gửi tin theo nhóm, ngày lễ, đối tác, luồng.
export function themBanHang({ $, $$, e, so, i, goi, bao, lam, hop, nap, ve, napChung, chung, TRANG, HINH, tieu, the, canh, trong, anh, luc, ngay, gio, cacBong, phimGui, thamSo }) {
  Object.assign(HINH, {
    lua: 'M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .3 1.5 1 2 1.5 2C11 8.5 10.5 6 12 3z', phieu: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', hopHang: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',
    bat: 'M8 12l3 3 5-5M12 21a9 9 0 100-18 9 9 0 000 18z', qua: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S10.5 3 8 3.5 8.5 7 12 7zM12 7s1.5-4 4-3.5S15.5 7 12 7z', luongBh: 'M4 6h6v5H4zM14 13h6v5h-6zM10 8.5h3a2 2 0 012 2V13',
    goiDien: 'M6 3h3l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v3a3 3 0 01-3 3A14 14 0 013 6a3 3 0 013-3z', tep: 'M14 3H6v18h12V7zM14 3v4h4', cong: 'M12 5v14M5 12h14', tay: 'M7 11V5.5a1.5 1.5 0 013 0V10m0-5.5a1.5 1.5 0 013 0V10m0-4a1.5 1.5 0 013 0V12m0-3.5a1.5 1.5 0 013 0V15a6 6 0 01-6 6h-1.5a6 6 0 01-5-2.700L4 14.5a1.600 1.600 0 012.5-2L7 13',
  });

  const tien = (n) => `${so(Math.round(n || 0))}đ`;
  const tienGon = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1).replace('.', ',')} tỷ` : n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',').replace(',0', '')} tr` : tien(n));
  const NHIET = { nong: ['Nóng', 'n-nong'], am: ['Ấm', 'n-am'], lanh: ['Lạnh', 'n-lanh'] };
  const nhanNhiet = (n) => (NHIET[n] ? `<span class="nhan ${NHIET[n][1]}">${i('lua')}${NHIET[n][0]}</span>` : '');
  const vongDiem = (d) => (d === null || d === undefined ? '<span class="diem trong-diem" title="AI chưa chấm">?</span>' : `<span class="diem ${d >= 65 ? 'n-nong' : d >= 35 ? 'n-am' : 'n-lanh'}" title="${d}/100 điểm cơ hội">${d}</span>`);
  const lau = (t) => { const p = Math.max(0, Math.round((Date.now() - t) / 60000)); return p < 1 ? 'vừa xong' : p < 60 ? `${p} phút` : p < 1440 ? `${Math.floor(p / 60)} giờ` : `${Math.floor(p / 1440)} ngày`; };
  const hanChu = (t) => { const n = Math.floor((new Date(t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000); return n < 0 ? `quá hẹn ${-n} ngày` : n === 0 ? 'hôm nay' : n === 1 ? 'ngày mai' : `còn ${n} ngày`; };
  const maMau = (ds, ma) => ['m-xanh', 'm-tim', 'm-cam', 'm-vang', 'm-la', 'm-la', 'm-do'][Math.max(0, ds.findIndex((g) => g.ma === ma)) % 7];
  const nhanCho = (k) => (k.dangNhac ? `<span class="nhan m-do">${i('canh')}Đang nhắc, chờ ${lau(k.choTu)}</span>` : k.cho ? `<span class="nhan m-cam">Chờ trả lời ${lau(k.choTu)}</span>` : k.quaHan && k.loaiGiaiDoan !== 'thua' ? `<span class="nhan m-tim">${i('gio')}Tới hẹn, ${hanChu(k.han)}</span>` : '');
  const nutAI = (chu) => `${i('ai')}${chu}`;
  const quay = (n, chu) => { n.dataset.cu = n.innerHTML; n.innerHTML = `<span class="quay"></span>${chu}`; };
  const lamAI = async (n, chu, viec, xong) => { quay(n, chu); const kq = await lam(n, viec, xong); if (n.isConnected) n.innerHTML = n.dataset.cu; return kq; };
  const hoi = (ten, chu, nut, viec, mau = 'chinh') => hop(`<h2>${ten}</h2><div>${chu}</div><div class="cuoi"><button class="nut" data-dong>Để sau</button><button class="nut ${mau}" id="dong-y">${nut}</button></div>`, (h) => { $('#dong-y', h).onclick = (ev) => lam(ev.currentTarget, async () => { await viec(); h.close(); await ve(); }); });
  const chuaAI = () => (chung().ai.sanSang ? '' : 'disabled title="Đăng nhập AI ở trang AI trước"');
  const chonGioi = (v) => `<select name="gioiTinh"><option value="">Chưa rõ</option><option value="nam" ${v === 'nam' ? 'selected' : ''}>Nam</option><option value="nu" ${v === 'nu' ? 'selected' : ''}>Nữ</option></select>`;
  const DM = (f) => Object.fromEntries(new FormData(f));
  const phu = themDonBaoCao({ $, $$, e, so, i, goi, bao, lam, hop, nap, ve, chung, TRANG, HINH, tieu, the, canh, trong, anh, luc, ngay, cacBong, thamSo, tien, tienGon, nhanNhiet, vongDiem, lamAI, chuaAI, nutAI, hoi, lau, DM });

  const chu = themTrangChu({ $, $$, e, so, i, goi, bao, lam, hop, nap, ve, chung, TRANG, HINH, tieu, the, canh, trong, anh, luc, ngay, thamSo, tien, tienGon, nhanNhiet, vongDiem, nhanCho, lamAI, chuaAI, nutAI, lau, viecDon: phu.viecDon, suaKhach: (k) => suaKhach(k) });

  /* ---- khách ---- */
  let kieuXem = localStorage.getItem('kieu-khach') || 'bang';
  let timKhach = '';
  TRANG.khach = async (g) => {
    const t = thamSo();
    if (/^\d+$/.test(t)) return trangKhach(g, Number(t));
    const { ds, luong } = await nap('khach');
    const LOC = { cho: ['Chưa trả lời', (k) => k.cho], nhac: ['Đang nhắc', (k) => k.dangNhac], han: ['Tới hẹn', (k) => k.quaHan && k.loaiGiaiDoan !== 'thua'], nong: ['Nóng', (k) => k.nhietThat === 'nong'], am: ['Ấm', (k) => k.nhietThat === 'am'], lanh: ['Lạnh', (k) => k.nhietThat === 'lanh'], mua: ['Đã mua', (k) => ['Đã mua', 'Thân thiết'].includes(k.phanLoai)], 'chua-noi': ['Chưa gắn Zalo', (k) => !k.cuoc] };
    const loc = t.startsWith('loc-') ? t.slice(4) : '';
    const gd = t.startsWith('gd-') ? t.slice(3) : '';
    g.innerHTML = `${tieu('Khách hàng', 'Cột "Đang trao đổi tới đâu" do agent tự cập nhật sau mỗi lần khách nhắn hoặc bạn ghi chú.', `<button class="nut" id="nhap">${i('tep')}Nhập từ Excel</button><button class="nut chinh" id="them">${i('cong')}Thêm khách</button>`)}
      <section class="the"><div class="hang" style="margin-bottom:14px"><input class="gian" type="search" id="tk" value="${e(timKhach)}" placeholder="Tìm tên, số điện thoại, nhãn, nhu cầu" aria-label="Tìm khách"><div class="hang" style="gap:6px"><button class="nut be ${kieuXem === 'bang' ? 'chinh' : ''}" data-kieu="bang">Bảng</button><button class="nut be ${kieuXem === 'cot' ? 'chinh' : ''}" data-kieu="cot">Cột theo giai đoạn</button><button class="nut be ${kieuXem === 'sao' ? 'chinh' : ''}" data-kieu="sao">Bản đồ</button></div></div>
      <div class="hang" style="gap:6px;margin-bottom:16px"><a class="nut be ${loc || gd ? '' : 'chinh'}" href="#/khach">Tất cả ${ds.length}</a>${Object.entries(LOC).map(([k, [ten, f]]) => { const n = ds.filter(f).length; return n || k === loc ? `<a class="nut be ${k === loc ? 'chinh' : ''}" href="#/khach/loc-${k}">${ten} ${n}</a>` : ''; }).join('')}${gd ? `<a class="nut be chinh" href="#/khach">${e(luong.find((x) => x.ma === gd)?.ten || '')} ✕</a>` : ''}</div><div id="kq-khach"></div></section>`;
    const veDsKhach = () => {
      const q = timKhach.trim().toLowerCase();
      const hien = ds.filter((k) => (!loc || LOC[loc]?.[1](k)) && (!gd || k.giaiDoan === gd) && `${k.ten} ${k.sdt} ${k.nhan} ${k.nguon} ${k.pt.tomTat || ''} ${(k.pt.nhuCau || []).join(' ')}`.toLowerCase().includes(q)).sort((a, b) => Number(b.dangNhac) - Number(a.dangNhac) || Number(b.cho) - Number(a.cho) || (b.lienHe || b.taoLuc) - (a.lienHe || a.taoLuc));
      const o = $('#kq-khach');
      if (!hien.length) { o.innerHTML = trong('nguoi', ds.length ? 'Không có khách nào khớp.' : 'Chưa có khách. Thêm từng người, nhập từ Excel, hoặc vào Trang chủ để đưa cuộc nhắn Zalo vào sổ.'); return; }
      o.innerHTML = kieuXem === 'sao' ? chu.banDo(hien) : kieuXem === 'bang'
        ? `<div class="bang"><table class="bang-khach"><thead><tr><th>Khách</th><th>Cơ hội</th><th>Giai đoạn</th><th>Đang trao đổi tới đâu</th><th>Việc tiếp theo</th><th>Zalo</th></tr></thead><tbody>${hien.slice(0, 400).map((k) => `<tr data-mo="${k.so}"><td><div class="hang" style="flex-wrap:nowrap">${anh({ id: k.so, ten: k.ten, anh: k.anh })}<div style="min-width:0"><a class="ten-khach" href="#/khach/${k.so}">${e(k.ten)}</a><div class="mo nho">${[k.sdt, k.phanLoai, k.nhan].filter(Boolean).map(e).join(', ')}</div></div></div></td><td><div class="hang" style="flex-wrap:nowrap">${vongDiem(k.diem)}${nhanNhiet(k.nhietThat)}</div></td><td><span class="nhan ${maMau(luong, k.giaiDoan)}">${e(k.giaiDoanTen)}</span></td><td><div class="tom">${e(k.pt.tomTat || 'Agent chưa đọc')}</div>${k.lucPhanTich ? `<div class="mo nho">Cập nhật ${luc(k.lucPhanTich)}</div>` : ''}</td><td><div class="tom">${nhanCho(k) || ''}${nhanCho(k) ? '<br>' : ''}${e(k.viecTiep || k.viecLuong)}</div></td><td>${k.cuoc ? `<a class="nut be" href="#/hop-thu/${encodeURIComponent(k.cuoc)}">Mở chat</a>` : '<span class="nhan m-vang">Chưa gắn</span>'}</td></tr>`).join('')}</tbody></table></div>`
        : `<div class="cot-gd">${luong.map((x) => { const c = hien.filter((k) => k.giaiDoan === x.ma); return `<section data-gd="${e(x.ma)}"><header><span class="nhan ${maMau(luong, x.ma)}">${e(x.ten)}</span><b>${c.length}</b></header>${c.map((k) => `<a class="the-khach" draggable="true" data-so="${k.so}" href="#/khach/${k.so}"><div class="hang" style="flex-wrap:nowrap;gap:8px">${anh({ id: k.so, ten: k.ten, anh: k.anh })}<b style="flex:1;min-width:0">${e(k.ten)}</b>${vongDiem(k.diem)}</div><p class="mo nho hai-dong">${e(k.pt.tomTat || 'Agent chưa đọc')}</p><div class="hang" style="gap:5px">${nhanCho(k)}${k.giaTriMo ? `<span class="nhan m-la">${tienGon(k.giaTriMo)}</span>` : ''}</div></a>`).join('')}</section>`; }).join('')}</div>`;
      $$('.the-khach', o).forEach((n) => { n.ondragstart = (ev) => ev.dataTransfer.setData('text/plain', n.dataset.so); });
      $$('[data-gd]', o).forEach((n) => { n.ondragover = (ev) => ev.preventDefault(); n.ondrop = (ev) => { ev.preventDefault(); const id = Number(ev.dataTransfer.getData('text/plain')); if (id) lam(null, async () => { await goi('khach', { so: id, giaiDoan: n.dataset.gd }); await ve(); }, 'Đã chuyển giai đoạn.'); }; });
      $$('tr[data-mo]', o).forEach((n) => { n.onclick = (ev) => { if (!ev.target.closest('a,button')) location.hash = `#/khach/${n.dataset.mo}`; }; });
    };
    $('#tk').oninput = (ev) => { timKhach = ev.target.value; veDsKhach(); };
    $$('[data-kieu]', g).forEach((n) => { n.onclick = () => { kieuXem = n.dataset.kieu; localStorage.setItem('kieu-khach', kieuXem); $$('[data-kieu]', g).forEach((x) => x.classList.toggle('chinh', x === n)); veDsKhach(); }; });
    $('#them').onclick = () => suaKhach(null);
    $('#nhap').onclick = () => hopNhap('Nhập khách từ Excel', 'Tên, Số điện thoại, Giới tính, Ngày sinh, Địa chỉ, Nguồn, Nhãn, Ghi chú', 'Tên\tSố điện thoại\tGiới tính\tNgày sinh\tGhi chú', 'khach/nhap', (kq) => `Đã thêm ${kq.them} khách`);
    veDsKhach();
    return undefined;
  };
  function hopNhap(ten, cot, vd, duong, xong) {
    hop(`<h2>${ten}</h2><p>Trong Excel hoặc Google Sheets, bôi đen cả bảng gồm dòng tên cột, bấm sao chép rồi dán vào đây. Cũng chọn được tệp CSV.</p><p class="mo nho" style="margin:6px 0 12px">Các cột nhận ra: ${cot}.</p><form id="fn"><textarea name="chu" rows="9" required placeholder="${e(vd)}" aria-label="Bảng dán từ Excel"></textarea><input type="file" accept=".csv,.txt,.tsv" aria-label="Chọn tệp CSV" style="margin-top:9px"><div id="loi-nhap"></div><div class="cuoi"><button type="button" class="nut" data-dong>Đóng</button><button class="nut chinh">Nhập</button></div></form>`, (h) => {
      const f = $('#fn', h);
      $('input[type=file]', f).onchange = async (ev) => { if (ev.target.files[0]) f.chu.value = await ev.target.files[0].text(); };
      f.onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { const kq = await goi(duong, { chu: f.chu.value }); bao(`${xong(kq)}.`); if (kq.loi.length) $('#loi-nhap', h).innerHTML = canh('m-vang', 'canh', `${kq.loi.length} dòng chưa nhập được:<br>${kq.loi.slice(0, 20).map(e).join('<br>')}`); else h.close(); await ve(); }); };
    });
  }
  function suaKhach(k, sau = ve) {
    const v = k || {};
    hop(`<h2>${k ? 'Sửa thông tin khách' : 'Thêm khách'}</h2><form id="fk"><div class="hai"><label class="o"><span>Tên khách</span><input name="ten" value="${e(v.ten)}" required maxlength="100"></label><label class="o"><span>Số điện thoại</span><input name="sdt" value="${e(v.sdt)}" inputmode="tel" placeholder="10 số"></label></div>
      <div class="ba"><label class="o"><span>Giới tính</span>${chonGioi(v.gioiTinh)}</label><label class="o"><span>Xưng hô</span><input name="xungHo" value="${e(v.xungHo)}" placeholder="anh, chị, cô, chú"></label><label class="o"><span>Tên để gọi</span><input name="tenGoi" value="${e(v.tenGoi)}" placeholder="Ví dụ: Minh"></label></div>
      <div class="hai"><label class="o"><span>Ngày sinh</span><input type="date" name="ngaySinh" value="${e(v.ngaySinh)}"></label><label class="o"><span>Nguồn</span><input name="nguon" value="${e(v.nguon)}" placeholder="Facebook, giới thiệu, showroom"></label></div>
      <label class="o"><span>Địa chỉ</span><input name="diaChi" value="${e(v.diaChi)}"></label><label class="o"><span>Nhãn</span><input name="nhan" value="${e(v.nhan)}" placeholder="Công trình, khách sỉ, khách quen"></label>
      ${k ? '' : '<label class="o"><span>Ghi chú</span><textarea name="ghiChu" rows="3" placeholder="Ví dụ: gặp ở hội chợ, cần quạt cho 2 phòng khách"></textarea></label>'}
      ${k ? `<label class="chon"><input type="checkbox" name="khongNhan" ${k.khongNhan ? 'checked' : ''}><span>Khách không muốn nhận tin gửi theo nhóm</span></label>` : ''}
      <div class="cuoi">${k ? '<button type="button" class="nut do" id="xoa-k" style="margin-right:auto">Xóa khỏi sổ</button>' : ''}<button type="button" class="nut" data-dong>Bỏ qua</button><button class="nut chinh">Lưu</button></div></form>`, (h) => {
      $('#fk', h).onsubmit = (ev) => { ev.preventDefault(); const f = ev.target; lam(ev.submitter, async () => { const kq = await goi('khach', { ...DM(f), ...(k ? { so: k.so, khongNhan: f.khongNhan.checked } : {}) }); h.close(); if (k) await sau(); else location.hash = `#/khach/${kq.so}`; }, 'Đã lưu.'); };
      if (k) $('#xoa-k', h).onclick = () => hoi('Xóa khách này khỏi sổ?', `<p>Ghi chú và điểm của <b>${e(k.ten)}</b> sẽ mất. Tin nhắn Zalo vẫn còn trong Hộp thư.</p>`, 'Xóa khách', async () => { await goi('khach/xoa', { so: k.so }); location.hash = '#/khach'; });
    });
  }

  const TIEU_CHI = { nhuCau: 'Nhu cầu rõ', nganSach: 'Hợp túi tiền', quyetDinh: 'Người quyết định', thoiGian: 'Thời điểm mua', tuongTac: 'Mức tương tác' };
  const DISC = { D: ['Quyết đoán', '#c93a3a'], I: ['Cởi mở', '#b87400'], S: ['Ôn hòa', '#0d7a55'], C: ['Kỹ tính', '#2457cf'] };
  const LOAI_GHI = { 'ghi-chu': ['so', 'm-vang', 'Ghi chú'], goi: ['goiDien', 'm-la', 'Gọi điện'], gap: ['nguoi', 'm-la', 'Gặp trực tiếp'], ai: ['ai', 'm-tim', 'Agent cập nhật'], 'giai-doan': ['luongBh', 'm-xanh', 'Giai đoạn'], 'bao-gia': ['phieu', 'm-cam', 'Báo giá'], gui: ['gui', 'm-xanh', 'Tin gửi chung'], 'he-thong': ['tin', 'm-xanh', 'Sổ khách'] };
  let vaiKhach = false;
  async function trangKhach(g, id) {
    const d = await nap(`khach/mot?so=${id}`);
    const { khach: k, thanSo: ts } = d;
    const p = k.pt;
    const { luong } = chung().cauHinh.crm;
    const mau = chung().mau;
    const buoc = luong.filter((x) => x.loai !== 'thua');
    const viTri = buoc.findIndex((x) => x.ma === k.giaiDoan);
    const cu = $('#khung-k')?.dataset.so === String(id) ? $('#khung-k') : null;
    const cuonCu = cu && cu.scrollHeight - cu.scrollTop - cu.clientHeight > 120 ? cu.scrollTop : null;
    g.innerHTML = `<div class="k-dau">${anh({ id: k.so, ten: k.ten, anh: k.anh })}<div style="min-width:0"><h1>${e(k.ten)}</h1><div class="hang" style="gap:6px">${nhanNhiet(k.nhietThat)}<span class="nhan m-xanh">${k.phanLoai}</span>${k.nhan ? `<span class="nhan m-tim">${e(k.nhan)}</span>` : ''}${nhanCho(k)}${k.khongNhan ? '<span class="nhan m-do">Không nhận tin chung</span>' : ''}</div></div>
        <div class="phai"><button class="nut" id="sua">Sửa thông tin</button>${k.cuoc ? `<a class="nut" href="#/hop-thu/${encodeURIComponent(k.cuoc)}">${i('thu')}Mở trong Hộp thư</a>` : ''}${k.sdt ? `<a class="nut" href="https://zalo.me/${e(k.sdt)}" target="_blank" rel="noopener">Mở ứng dụng Zalo</a>` : ''}<button class="nut la" id="tao-bg" ${chuaAI()}>${nutAI('Soạn báo giá')}</button></div></div>
      <div class="buoc-gd" role="group" aria-label="Giai đoạn">${buoc.map((x, n) => `<button class="${n < viTri ? 'qua' : n === viTri ? 'day' : ''}" data-gd="${e(x.ma)}" title="${e(x.moTa)}">${e(x.ten)}</button>`).join('')}${luong.filter((x) => x.loai === 'thua').map((x) => `<button class="thua ${x.ma === k.giaiDoan ? 'day' : ''}" data-gd="${e(x.ma)}">${e(x.ten)}</button>`).join('')}</div>
      ${k.deXuat ? canh('m-tim', 'ai', `Agent thấy khách này nên chuyển sang <b>${e(luong.find((x) => x.ma === k.deXuat)?.ten)}</b>. ${e(p.lyDoGiaiDoan || '')}<div class="hang" style="margin-top:8px"><button class="nut be chinh" id="nhan-dx">Đúng, chuyển đi</button><button class="nut be" id="bo-dx">Giữ nguyên</button></div>`) : ''}
      ${k.loi ? canh('m-do', 'canh', `Lần đọc gần nhất chưa xong: ${e(k.loi)}`) : ''}
      <div class="k-khung">
        <section class="the k-chat"><header><span class="o-hinh m-xanh">${i('thu')}</span><h2>Cuộc chat Zalo</h2>${k.cuoc ? `<div class="phai"><button class="nut be" id="go-zalo">Đổi cuộc</button></div>` : ''}</header>
          ${k.cuoc ? `<div class="khung-tin" id="khung-k" data-so="${id}">${cacBong(d.tin) || trong('thu', 'Chưa có tin nào.')}</div>
            <form id="go-k">${mau ? `<div class="hang doi-vai"><button type="button" class="nut be ${vaiKhach ? '' : 'chinh'}" data-vai="0">Nhắn với vai người bán</button><button type="button" class="nut be ${vaiKhach ? 'chinh' : ''}" data-vai="1">Đóng vai khách</button><span class="mo nho">Chế độ mẫu, tin không ra Zalo thật</span></div>` : ''}<div class="hang" style="flex-wrap:nowrap;align-items:flex-end"><textarea rows="2" name="chu" aria-label="Nội dung tin" placeholder="${vaiKhach && mau ? 'Khách nhắn gì?' : 'Nhắn cho khách, hoặc gõ ý rồi bấm Viết giúp'}"></textarea><div style="display:grid;gap:6px"><button type="button" class="nut be" id="viet" ${chuaAI()}>${nutAI('Viết giúp')}</button><button class="nut be chinh">${i('gui')}Gửi</button></div></div></form>`
    : `${canh('m-vang', 'noi', 'Khách này chưa gắn với cuộc Zalo nào, nên agent chưa đọc được trao đổi.')}${d.goiY.map((x) => `<div class="dong">${anh(x)}<div class="giua"><b>${e(x.ten)}</b><div class="mo nho">${e(x.vi)}${x.tinCuoi ? `, tin cuối: ${e(x.tinCuoi)}` : ''}</div></div><button class="nut be chinh" data-gan="${e(x.id)}">Đúng người này</button></div>`).join('')}<div class="hang" style="margin-top:12px"><button class="nut" id="chon-cuoc">Chọn từ danh sách chat</button>${k.sdt && !mau ? '<button class="nut" id="tim-zalo">Tìm Zalo theo số điện thoại</button>' : ''}</div>`}
        </section>
        <div class="k-giua">
          <section class="the the-ai"><header><span class="o-hinh m-tim">${i('ai')}</span><h2>Agent nhận định</h2><div class="phai"><button class="nut be" id="doc-lai" ${k.dangDoc ? 'disabled' : chuaAI()}>${k.dangDoc ? '<span class="quay"></span>Đang đọc' : `${i('tai')}Đọc lại`}</button></div></header>
            ${p.tomTat ? `<p class="to">${e(p.tomTat)}</p><p class="mo nho">Cập nhật ${luc(k.lucPhanTich)}, từ chat Zalo và ghi chú bên ngoài.</p>
              <div class="nen-lam"><b>Nên làm ngay</b><p>${e(p.buocTiep || k.viecLuong)}</p>${k.han && !k.cho ? `<p class="nho">Hẹn liên hệ lại: ${ngay(k.han)}, ${hanChu(k.han)}</p>` : ''}</div>
              ${p.tinGoiY?.length ? `<h3>Nên gửi gì tiếp theo</h3>${p.tinGoiY.map((t, n) => `<div class="goi-y"><p>${e(t)}</p><button class="nut be ${n ? '' : 'chinh'}" data-dung="${n}">${k.cuoc ? 'Đưa vào ô nhắn' : 'Sao chép'}</button></div>`).join('')}` : ''}
              ${p.nhuCau?.length ? `<h3>Khách cần</h3><ul>${p.nhuCau.map((x) => `<li>${e(x)}</li>`).join('')}</ul>` : ''}${p.banKhoan?.length ? `<h3>Còn băn khoăn</h3><ul>${p.banKhoan.map((x) => `<li>${e(x)}</li>`).join('')}</ul>` : ''}
              ${d.sanPham.length ? `<h3>Mẫu đang quan tâm</h3>${d.sanPham.map((x) => `<div class="dong">${x.anh ? `<img class="sp" src="${e(x.anh)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<div class="giua"><b>${e(x.ten)}</b><div class="mo nho">${tien(x.gia)}, còn ${x.ton}</div></div></div>`).join('')}` : ''}`
    : trong('ai', k.dangDoc ? 'Agent đang đọc cuộc trao đổi.' : 'Agent chưa đọc khách này. Có tin Zalo hoặc ghi chú thì bấm Đọc lại.')}
          </section>
        </div>
        <div class="k-phai">
          <section class="the"><header><span class="o-hinh m-do">${i('lua')}</span><h2>Điểm cơ hội</h2><div class="phai">${vongDiem(k.diem)}</div></header>${p.tieuChi ? Object.entries(TIEU_CHI).map(([c, ten]) => `<div class="tc"><div><span>${ten}</span><b>${p.tieuChi[c]?.diem ?? 0}/20</b></div><i><u style="width:${(p.tieuChi[c]?.diem ?? 0) * 5}%"></u></i><small class="mo">${e(p.tieuChi[c]?.lyDo)}</small></div>`).join('') : '<p class="mo">Agent chấm sau khi đọc cuộc trao đổi.</p>'}
            <label class="o" style="margin:12px 0 0"><span>Mức nóng lạnh</span><select id="nhiet"><option value="">Theo điểm agent chấm</option>${Object.entries(NHIET).map(([m, [t]]) => `<option value="${m}" ${k.nhietTay === m ? 'selected' : ''}>Tôi đặt: ${t}</option>`).join('')}</select></label></section>
          <section class="the"><header><span class="o-hinh m-vang">${i('nguoi')}</span><h2>Tính cách và cách nói</h2></header>${p.disc && p.disc.nhom !== 'chua-ro' ? `<div class="disc"><b style="background:${DISC[p.disc.nhom][1]}">${p.disc.nhom}</b><div><b>${DISC[p.disc.nhom][0]}</b><div class="mo nho">DISC, đoán từ cách nhắn, độ chắc ${p.disc.chac}</div></div></div>${p.disc.dauHieu.length ? `<p class="mo nho">Dấu hiệu: ${p.disc.dauHieu.map((x) => `“${e(x)}”`).join(', ')}</p>` : ''}` : '<p class="mo">DISC: cần ít nhất 4 tin của khách mới đoán được.</p>'}
            ${p.cachNoi ? `<p style="margin-top:8px">${e(p.cachNoi)}</p>` : ''}
            <div class="than-so"><b>Thần số học</b>${ts.chuDao ? `<p><span class="nhan m-tim">Số chủ đạo ${ts.chuDao.so}</span> ${e(ts.chuDao.y)}. ${e(ts.chuDao.cach)}</p>` : '<p class="mo">Nhập ngày sinh đủ năm để tính số chủ đạo.</p>'}${ts.ten ? `<p><span class="nhan m-xanh">Số theo tên ${ts.ten.so}</span> ${e(ts.ten.y)}.</p>` : ''}<small class="mo">Chỉ để tham khảo cách mở lời, không có cơ sở khoa học và không tính vào điểm.</small></div></section>
          ${the('', 'm-la', 'goiDien', 'Trao đổi bên ngoài', `<p class="mo nho" style="margin-bottom:8px">Gọi điện, gặp mặt, khách ghé showroom. Ghi vào đây để agent biết cả phần ngoài Zalo.</p><form id="fg-k"><div class="hang" style="gap:6px;margin-bottom:8px">${[['goi', 'Gọi điện'], ['gap', 'Gặp trực tiếp'], ['ghi-chu', 'Ghi chú']].map(([m, t], n) => `<label class="chon be"><input type="radio" name="loai" value="${m}" ${n ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div><textarea name="chu" rows="3" required placeholder="Ví dụ: vừa gọi, anh ấy đang chờ vợ xem mẫu, hẹn thứ Bảy" aria-label="Nội dung trao đổi"></textarea><button class="nut chinh" style="margin-top:8px">Lưu cho agent đọc</button></form>`)}
          ${d.don.length ? the('', 'm-la', 'donHang', 'Đơn hàng', d.don.map((x) => `<a class="dong" href="#/don-hang/${x.so}"><div class="giua"><b>${x.ma}, ${tien(x.tong)}</b><div class="hang" style="gap:5px">${phu.viecDon(x)}</div></div></a>`).join('')) : ''}
          ${d.baoGia.length ? the('', 'm-cam', 'phieu', 'Báo giá', d.baoGia.map((b) => dongBaoGia(b, false)).join('')) : ''}
          ${the('', 'm-xanh', 'gio', 'Dòng thời gian', `<div class="tg">${d.ghi.slice(0, 40).map((x) => { const [h, m, t] = LOAI_GHI[x.loai] || LOAI_GHI['he-thong']; return `<div class="dong"><span class="o-hinh ${m}">${i(h)}</span><div class="giua"><span class="mo nho">${t}, ${luc(x.luc)}</span><div>${e(x.chu)}</div></div></div>`; }).join('')}</div>`)}
        </div>
      </div>`;
    const khung = $('#khung-k');
    if (khung) khung.scrollTop = cuonCu ?? 1e9;
    const luu = (n, than, chu) => lam(n, async () => { await goi('khach', { so: id, ...than }); await ve(); }, chu);
    $('#sua').onclick = () => suaKhach(k);
    // Chuyển sang "Không mua" thì hỏi luôn lý do, để báo cáo có số liệu thật.
    const chuyen = async (n, ma) => { if (ma === k.giaiDoan) return; await luu(n, { giaiDoan: ma }, 'Đã chuyển giai đoạn.'); if (luong.find((x) => x.ma === ma)?.loai === 'thua') phu.hopLyDo(id, (await goi('bao-cao?ngay=1')).LY_DO); };
    $$('[data-gd]', g).forEach((n) => { n.onclick = () => chuyen(n, n.dataset.gd); });
    if (k.deXuat) { $('#nhan-dx').onclick = (ev) => chuyen(ev.currentTarget, k.deXuat); $('#bo-dx').onclick = (ev) => luu(ev.currentTarget, { boDeXuat: true }); }
    $('#nhiet').onchange = (ev) => luu(ev.target, { nhietTay: ev.target.value }, 'Đã lưu.');
    $('#doc-lai').onclick = (ev) => lamAI(ev.currentTarget, 'Đang đọc', async () => { await goi('khach/phan-tich', { so: id }); await ve(); }, 'Agent đã đọc xong.');
    $('#fg-k').onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await goi('khach/ghi', { so: id, loai: ev.target.loai.value, chu: ev.target.chu.value }); ev.target.reset(); await ve(); if (chung().ai.sanSang && !chung().cauHinh.crm.tuPhanTich) $('#doc-lai')?.click(); }, 'Đã lưu. Agent sẽ đọc lại khách này.'); };
    $('#tao-bg').onclick = (ev) => lamAI(ev.currentTarget, 'Đang chọn hàng', async () => { const b = await goi('bao-gia/ai', { khach: id }); await ve(); await moBaoGia(b.so, b.canHoi); });
    $$('[data-dung]', g).forEach((n) => { n.onclick = async () => { const t = p.tinGoiY[n.dataset.dung]; if ($('#go-k')) { vaiKhach = false; $$('[data-vai]', g).forEach((x) => x.classList.toggle('chinh', x.dataset.vai === '0')); $('#go-k').chu.value = t; $('#go-k').chu.focus(); } else { await navigator.clipboard.writeText(t); bao('Đã sao chép.'); } }; });
    $$('[data-gan]', g).forEach((n) => { n.onclick = () => luu(n, { cuoc: n.dataset.gan }, 'Đã gắn. Agent sẽ đọc cuộc này.'); });
    const chonCuoc = () => lam(null, async () => { const ds = (await goi('cuoc')).filter((c) => c.luc); hop(`<h2>Chọn cuộc chat của ${e(k.ten)}</h2><input type="search" id="tc" placeholder="Tìm theo tên" aria-label="Tìm cuộc chat"><div id="dtc" style="max-height:50vh;overflow:auto;margin-top:10px"></div><div class="cuoi">${k.cuoc ? '<button class="nut do" id="go-ra" style="margin-right:auto">Gỡ cuộc hiện tại</button>' : ''}<button class="nut" data-dong>Đóng</button></div>`, (h) => {
      const veC = () => { $('#dtc', h).innerHTML = ds.filter((c) => (c.ten || '').toLowerCase().includes($('#tc', h).value.toLowerCase())).slice(0, 60).map((c) => `<div class="dong">${anh(c)}<div class="giua"><b class="mot">${e(c.ten)}</b><span class="mo nho mot">${e(c.tinCuoi)}</span></div><button class="nut be" data-c="${e(c.id)}">Chọn</button></div>`).join('') || trong('tim', 'Không có cuộc nào khớp.'); $$('[data-c]', h).forEach((n) => { n.onclick = () => lam(n, async () => { await goi('khach', { so: id, cuoc: n.dataset.c }); h.close(); await ve(); }, 'Đã gắn.'); }); };
      $('#tc', h).oninput = veC; veC();
      if (k.cuoc) $('#go-ra', h).onclick = (ev) => lam(ev.currentTarget, async () => { await goi('khach', { so: id, cuoc: '' }); h.close(); await ve(); });
    }); });
    if ($('#chon-cuoc')) $('#chon-cuoc').onclick = chonCuoc;
    if ($('#go-zalo')) $('#go-zalo').onclick = chonCuoc;
    if ($('#tim-zalo')) $('#tim-zalo').onclick = (ev) => lam(ev.currentTarget, async () => { const z = await goi('khach/tim-zalo', { so: id }); hoi('Đúng người này không?', `<div class="dong">${anh(z)}<div class="giua"><b>${e(z.ten)}</b><div class="mo nho">Zalo của số ${e(k.sdt)}</div></div></div>`, 'Đúng, gắn vào khách', () => goi('khach/tim-zalo', { so: id, dongY: true })); });
    const f = $('#go-k');
    if (!f) return;
    phimGui(f.chu, f);
    $$('[data-vai]', f).forEach((n) => { n.onclick = () => { vaiKhach = n.dataset.vai === '1'; $$('[data-vai]', f).forEach((x) => x.classList.toggle('chinh', x === n)); f.chu.placeholder = vaiKhach ? 'Khách nhắn gì?' : 'Nhắn cho khách, hoặc gõ ý rồi bấm Viết giúp'; f.chu.focus(); }; });
    f.onsubmit = (ev) => { ev.preventDefault(); const chu = f.chu.value.trim(); if (!chu) return; lam($('button.chinh:not([data-vai])', f), async () => { if (mau && vaiKhach) await goi('mau/khach-nhan', { cuoc: k.cuoc, chu }); else await goi('gui', { id: k.cuoc, chu }); f.chu.value = ''; await ve(); $('#go-k')?.chu.focus(); }); };
    $('#viet').onclick = (ev) => { const y = f.chu.value.trim(); if (!y) { bao('Gõ ý muốn nói trước, ví dụ: mời qua showroom xem quạt thứ Bảy.', true); return; } lamAI(ev.currentTarget, 'Đang viết', async () => { f.chu.value = (await goi('khach/viet-tin', { so: id, yeuCau: y })).tin; f.chu.rows = 5; }); };
  }

  /* ---- báo giá ---- */
  const TT_BG = { nhap: ['Bản nháp', 'm-vang'], 'da-gui': ['Đã gửi, chờ khách', 'm-xanh'], chot: ['Đã chốt', 'm-la'], huy: ['Đã hủy', 'm-do'] };
  const dongBaoGia = (b, coTen = true) => `<button class="dong dong-nut" data-bg="${b.so}"><div class="giua"><b>${coTen ? `${e(b.tenKhach)}, ` : ''}${tien(b.tong)}</b><div class="mo nho hai-dong">${b.dong.map((x) => `${x.soLuong} x ${e(x.ten)}`).join('; ')}</div><div class="mo nho">${e(b.ma)}, ${luc(b.luc)}${b.nguon === 'tay' ? '' : ', AI chọn hàng'}</div></div><span class="nhan ${TT_BG[b.trang][1]}">${TT_BG[b.trang][0]}</span></button>`;
  document.addEventListener('click', (ev) => { const n = ev.target.closest('[data-bg]'); if (n) moBaoGia(Number(n.dataset.bg)); });
  async function moBaoGia(id, canHoi = []) {
    const b = await lam(null, () => goi(`bao-gia/mot?so=${id}`));
    if (!b) return;
    const kho = (await goi('kho')).ds.filter((p) => !p.an);
    let dong = b.dong.map((x) => ({ ma: x.ma, soLuong: x.soLuong, gia: x.gia }));
    const sua = b.trang !== 'chot';
    hop(`<h2>Báo giá ${e(b.ma)} <span class="nhan ${TT_BG[b.trang][1]}">${TT_BG[b.trang][0]}</span></h2><p class="mo" style="margin-top:-8px">Khách: ${e(b.tenKhach)}</p>
      ${canHoi.length ? canh('m-vang', 'hoi', `Nên hỏi khách thêm: ${canHoi.map(e).join(' ')}`) : ''}<div id="thieu"></div>
      <form id="fbg"><table class="bang-bg"><thead><tr><th>Mặt hàng</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th><th></th></tr></thead><tbody></tbody></table>${sua ? `<button type="button" class="nut be" id="them-d" style="margin:10px 0">${i('cong')}Thêm mặt hàng</button>` : ''}
      <div class="hai" style="margin-top:8px"><label class="o"><span>Giảm (đồng)</span><input name="giam" inputmode="numeric" value="${b.giam || ''}" ${sua ? '' : 'disabled'}></label><label class="o"><span>Phí thêm (đồng)</span><input name="phi" inputmode="numeric" value="${b.phi || ''}" placeholder="Lắp đặt, vận chuyển" ${sua ? '' : 'disabled'}></label></div>
      <label class="o"><span>Ghi chú cho khách</span><textarea name="ghiChu" rows="2" ${sua ? '' : 'disabled'}>${e(b.ghiChu)}</textarea></label><div class="tong-bg">Tổng cộng <b id="tong"></b></div>
      <div class="cuoi" style="flex-wrap:wrap"><a class="nut" style="margin-right:auto" href="/bao-gia/${b.so}" target="_blank">${i('tep')}Xem bản in</a><a class="nut" href="/bao-gia/${b.so}.pdf" target="_blank">Tải PDF</a>${sua ? '<button class="nut">Lưu</button>' : ''}${b.trang === 'da-gui' ? '<button type="button" class="nut la" id="chot">Khách chốt, trừ kho</button>' : ''}${sua && b.cuoc ? `<button type="button" class="nut chinh" id="gui-bg">${i('gui')}Lưu và gửi Zalo</button>` : ''}<button type="button" class="nut" data-dong>Đóng</button></div></form>`, (h) => {
      const f = $('#fbg', h);
      const n0 = (v) => Number(String(v).replace(/\D/g, '')) || 0;
      const tinh = () => { $('#tong', h).textContent = tien(dong.reduce((s, x) => s + x.soLuong * x.gia, 0) - n0(f.giam.value) + n0(f.phi.value)); const thieu = dong.map((x) => ({ ...x, ton: kho.find((p) => p.ma === x.ma)?.ton ?? 0 })).filter((x) => x.ton < x.soLuong); $('#thieu', h).innerHTML = thieu.length && sua ? canh('m-do', 'canh', `Kho không đủ: ${thieu.map((x) => `${e(x.ma)} cần ${x.soLuong}, còn ${x.ton}`).join('; ')}.`) : ''; };
      const veD = () => {
        $('tbody', f).innerHTML = dong.map((x, n) => `<tr><td>${sua ? `<select data-o="ma" data-n="${n}" aria-label="Mặt hàng">${kho.some((p) => p.ma === x.ma) ? '' : `<option>${e(x.ma)}</option>`}${kho.map((p) => `<option value="${e(p.ma)}" ${p.ma === x.ma ? 'selected' : ''}>${e(p.ma)}, ${e(p.ten)}</option>`).join('')}</select>` : e(b.dong[n].ten)}</td><td><input data-o="soLuong" data-n="${n}" value="${x.soLuong}" inputmode="numeric" aria-label="Số lượng" ${sua ? '' : 'disabled'}></td><td><input data-o="gia" data-n="${n}" value="${so(x.gia)}" inputmode="numeric" aria-label="Đơn giá" ${sua ? '' : 'disabled'}></td><td class="phai-chu">${tien(x.gia * x.soLuong)}</td><td>${sua && dong.length > 1 ? `<button type="button" class="nut be do" data-bo-d="${n}" aria-label="Bỏ dòng này">✕</button>` : ''}</td></tr>`).join('');
        $$('[data-o]', f).forEach((o) => { o.onchange = () => { const x = dong[o.dataset.n]; if (o.dataset.o === 'ma') { x.ma = o.value; x.gia = kho.find((p) => p.ma === o.value)?.gia || x.gia; } else x[o.dataset.o] = n0(o.value); veD(); }; });
        $$('[data-bo-d]', f).forEach((o) => { o.onclick = () => { dong = dong.filter((_, n) => n !== Number(o.dataset.boD)); veD(); }; });
        tinh();
      };
      veD();
      f.giam.oninput = tinh; f.phi.oninput = tinh;
      if ($('#them-d', h)) $('#them-d', h).onclick = () => { const p = kho.find((x) => !dong.some((y) => y.ma === x.ma)); if (p) { dong.push({ ma: p.ma, soLuong: 1, gia: p.gia }); veD(); } };
      const luu = () => goi('bao-gia', { so: b.so, khach: b.khach, dong, giam: n0(f.giam.value), phi: n0(f.phi.value), ghiChu: f.ghiChu.value });
      f.onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await luu(); h.close(); await ve(); }, 'Đã lưu báo giá.'); };
      if ($('#gui-bg', h)) $('#gui-bg', h).onclick = (ev) => lamAI(ev.currentTarget, 'Đang gửi', async () => { await luu(); const kq = await goi('bao-gia/gui', { so: b.so }); h.close(); bao(kq.kemTep ? 'Đã gửi báo giá kèm file PDF.' : 'Đã gửi báo giá dạng tin nhắn. Máy chưa tạo được PDF.'); await ve(); });
      if ($('#chot', h)) $('#chot', h).onclick = (ev) => lam(ev.currentTarget, async () => { await goi('bao-gia/trang', { so: b.so, trang: 'chot' }); h.close(); location.hash = '#/don-hang'; }, 'Đã chốt đơn và trừ kho. Mở đơn để gửi QR và hẹn giao.');
    });
    $('#hop').classList.add('rong');
  }
  TRANG['bao-gia'] = async (g) => {
    const d = await nap('bao-gia');
    const nhom = [['nhap', 'Chờ bạn duyệt', 'm-vang'], ['da-gui', 'Đã gửi, chờ khách', 'm-xanh'], ['chot', 'Đã chốt', 'm-la']];
    g.innerHTML = `${tieu('Báo giá', 'AI đọc chat rồi chọn hàng và số lượng. Giá, tổng tiền do máy lấy từ kho, bạn xem lại rồi bấm gửi.', `<button class="nut chinh" id="moi" ${d.khach.length ? '' : 'disabled'}>${i('cong')}Soạn báo giá</button>`)}<div class="luoi">${nhom.map(([m, t, mau]) => { const ds = d.ds.filter((b) => b.trang === m); return the('c4', mau, 'phieu', `${t} (${ds.length})`, `<p class="to" style="margin-bottom:6px">${tien(ds.reduce((s, b) => s + b.tong, 0))}</p>${ds.slice(0, 50).map((b) => dongBaoGia(b)).join('') || '<p class="mo">Chưa có.</p>'}`); }).join('')}</div>`;
    $('#moi').onclick = () => hop(`<h2>Soạn báo giá</h2><form id="fm"><label class="o"><span>Khách</span><select name="khach" required>${d.khach.map((k) => `<option value="${k.so}">${e(k.ten)}</option>`).join('')}</select></label><label class="o"><span>Dặn thêm (không bắt buộc)</span><textarea name="yeuCau" rows="3" placeholder="Ví dụ: 2 quạt AM801 cho phòng khách, 1 AM30 cho phòng ngủ"></textarea><small>Để trống thì AI đọc cuộc chat của khách để chọn hàng.</small></label><div class="cuoi"><button type="button" class="nut" data-dong>Đóng</button><button class="nut chinh" ${chuaAI()}>${nutAI('AI soạn')}</button></div></form>`, (h) => { $('#fm', h).onsubmit = (ev) => { ev.preventDefault(); lamAI(ev.submitter, 'Đang soạn', async () => { const b = await goi('bao-gia/ai', { khach: Number(ev.target.khach.value), yeuCau: ev.target.yeuCau.value }); h.close(); await ve(); await moBaoGia(b.so, b.canHoi); }); }; });
  };

  /* ---- kho ---- */
  TRANG.kho = async (g) => {
    const { ds } = await nap('kho');
    g.innerHTML = `${tieu('Kho hàng', 'Agent lấy giá và tình trạng hàng ở đây khi trả lời khách và làm báo giá. Khách chỉ được biết còn hay hết, không biết số tồn.', `<button class="nut" id="nhap">${i('tep')}Nhập từ Excel</button><button class="nut chinh" id="them">${i('cong')}Thêm mặt hàng</button>`)}
      ${mauKho(ds)}<section class="the"><div class="bang" style="margin-top:-18px"><table><thead><tr><th>Mặt hàng</th><th>Nhóm</th><th>Giá bán</th><th>Tồn</th><th>Bảo hành</th><th></th></tr></thead><tbody>${ds.map((p) => `<tr ${p.an ? 'style="opacity:.55"' : ''}><td><div class="hang" style="flex-wrap:nowrap">${p.anh ? `<img class="sp" src="${e(p.anh)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span class="o-hinh m-xanh">${i('hopHang')}</span>`}<div><b>${e(p.ten)}</b><div class="mo nho">${e(p.ma)}${p.an ? ', đang ẩn' : ''}${p.trangWeb ? `, <a href="${e(p.trangWeb)}" target="_blank" rel="noopener">trang web</a>` : ''}</div></div></div></td><td>${e(p.nhom)}</td><td><b>${tien(p.gia)}</b>${p.giaNiemYet > p.gia ? `<div class="mo nho"><s>${tien(p.giaNiemYet)}</s></div>` : ''}</td><td><span class="nhan ${p.ton <= 0 ? 'm-do' : p.ton <= 3 ? 'm-vang' : 'm-la'}">${p.ton <= 0 ? 'Hết' : `${so(p.ton)} ${e(p.donVi)}`}</span></td><td>${e(p.baoHanh)}</td><td><button class="nut be" data-sua="${p.so}">Sửa</button></td></tr>`).join('') || `<tr><td colspan="6">${trong('hopHang', 'Kho chưa có gì. Thêm vài mặt hàng để agent báo giá được.')}</td></tr>`}</tbody></table></div></section>`;
    const sua = (p = {}) => hop(`<h2>${p.so ? 'Sửa mặt hàng' : 'Thêm mặt hàng'}</h2><form id="fp"><div class="hai"><label class="o"><span>Mã</span><input name="ma" required value="${e(p.ma)}"></label><label class="o"><span>Nhóm</span><input name="nhom" value="${e(p.nhom)}"></label></div><label class="o"><span>Tên</span><input name="ten" required value="${e(p.ten)}"></label><div class="ba"><label class="o"><span>Giá bán</span><input name="gia" required inputmode="numeric" value="${p.gia || ''}"></label><label class="o"><span>Giá niêm yết</span><input name="giaNiemYet" inputmode="numeric" value="${p.giaNiemYet || ''}"></label><label class="o"><span>Số tồn</span><input name="ton" inputmode="numeric" value="${p.ton ?? 0}"></label></div><label class="o"><span>Mô tả, thông số</span><textarea name="moTa" rows="4">${e(p.moTa)}</textarea><small>Agent dùng phần này để tư vấn: kích thước, phòng rộng bao nhiêu, công suất.</small></label><div class="hai"><label class="o"><span>Bảo hành</span><input name="baoHanh" value="${e(p.baoHanh)}"></label><label class="o"><span>Đường dẫn ảnh</span><input name="anh" value="${e(p.anh)}" placeholder="https://"></label></div><label class="chon"><input type="checkbox" name="an" ${p.an ? 'checked' : ''}><span>Ẩn, không cho agent bán mặt hàng này</span></label><div class="cuoi"><button type="button" class="nut" data-dong>Đóng</button><button class="nut chinh">Lưu</button></div></form>`, (h) => { $('#fp', h).onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await goi('kho', { ...DM(ev.target), an: ev.target.an.checked, ...(p.so ? { so: p.so } : {}) }); h.close(); await ve(); }, 'Đã lưu.'); }; });
    $('#them').onclick = () => sua();
    $('#nhap').onclick = () => hopNhap('Nhập kho từ Excel', 'Mã, Tên, Nhóm, Giá bán, Giá niêm yết, Tồn, Mô tả, Bảo hành, Đơn vị. Mã đã có thì cập nhật', 'Mã\tTên\tGiá bán\tTồn\tMô tả', 'kho/nhap', (kq) => `Đã nhập ${kq.so} mặt hàng`);
    $$('[data-sua]', g).forEach((n) => { n.onclick = () => sua(ds.find((p) => p.so === Number(n.dataset.sua))); });
  };
  const mauKho = (ds) => (chung().mau && ds.length ? canh('m-vang', 'tin', 'Kho mẫu cho buổi học: tên, giá và thông số lấy từ amusmart.com ngày 30/12/2026, <b>số tồn là giả lập</b>.') : '');

  /* ---- gửi tin theo nhóm ---- */
  const TT_CD = { nhap: ['Bản nháp', 'm-vang'], 'dang-gui': ['Đang gửi', 'm-xanh'], dung: ['Đã dừng', 'm-do'], xong: ['Đã xong', 'm-la'] };
  const TT_TIN = { cho: ['Chờ gửi', 'm-vang'], 'dang-gui': ['Đang gửi', 'm-xanh'], 'da-gui': ['Đã gửi', 'm-la'], loi: ['Lỗi', 'm-do'], bo: ['Bỏ qua', 'm-tim'] };
  TRANG['gui-tin'] = async (g) => {
    if (/^\d+$/.test(thamSo())) return trangGui(g, Number(thamSo()));
    if (thamSo() === 'moi') return soanGui(g);
    const d = await nap('chien-dich');
    g.innerHTML = `${tieu('Gửi tin theo nhóm', 'Chọn nhóm khách, viết một tin, mỗi người nhận một bản đúng tên và xưng hô. Kèm được ảnh và tệp.', `<a class="nut chinh" href="#/gui-tin/moi">${i('cong')}Soạn tin mới</a>`)}
      ${canh('m-vang', 'canh', `<b>Gửi vừa phải để giữ số Zalo.</b> Bot chỉ gửi cho người đã từng nhắn cho bạn, cách nhau ${d.gui.cachTu} tới ${d.gui.cachDen} giây, tối đa ${d.gui.moiNgay} tin mỗi ngày, trong khung ${d.gui.tuGio} tới ${d.gui.denGio}. Cách này giảm nguy cơ chứ không loại hẳn việc Zalo khóa số. <a href="#/luong">Đổi mức</a>`)}
      <section class="the"><div class="hang" style="margin-bottom:8px"><h2 style="font-size:16px">Các lần gửi</h2><span class="mo" style="margin-left:auto">Hôm nay đã gửi ${d.homNay}/${d.gui.moiNgay} tin</span></div>${d.ds.map((c) => `<a class="dong" href="#/gui-tin/${c.so}"><span class="o-hinh ${TT_CD[c.trang][1]}">${i(c.dip ? 'qua' : 'gui')}</span><div class="giua"><b>${e(c.ten)}</b><div class="mo nho">${luc(c.taoLuc)}, đã gửi ${c.daGui}/${c.tong}${c.hong ? `, ${c.hong} lỗi` : ''}${c.trang === 'dang-gui' && c.lucGui > Date.now() ? `, hẹn ${luc(c.lucGui)}` : ''}</div>${c.trang === 'dang-gui' ? `<div class="tien-do"><u style="width:${(c.daGui / Math.max(1, c.tong)) * 100}%"></u></div>` : ''}</div><span class="nhan ${TT_CD[c.trang][1]}">${TT_CD[c.trang][0]}</span></a>`).join('') || trong('gui', 'Chưa gửi lần nào. Bấm Soạn tin mới để thử.')}</section>`;
    return undefined;
  };
  async function soanGui(g) {
    const { luong } = await nap('chien-dich');
    const tep = [];
    const oChon = (ten, ds) => `<div class="hang" style="gap:6px">${ds.map(([v, t]) => `<label class="chon be"><input type="checkbox" name="${ten}" value="${e(v)}"><span>${e(t)}</span></label>`).join('')}</div>`;
    g.innerHTML = `${tieu('Soạn tin mới', 'Làm lần lượt ba bước. Bước cuối bạn xem từng tin trước khi gửi, chưa có gì được gửi ở trang này.', `<a class="nut" href="#/gui-tin">Quay lại</a>`)}
      <form class="luoi" id="fcd"><div class="c7 cot-doc">
        ${the('', 'm-cam', 'nguoi', '1. Gửi cho ai', `<p class="mo nho" style="margin-bottom:8px">Không chọn gì là gửi mọi khách nhận được tin.</p><div class="o"><span>Giới tính</span>${oChon('gioi', [['nam', 'Nam'], ['nu', 'Nữ'], ['', 'Chưa rõ']])}</div><div class="o"><span>Mức nóng lạnh</span>${oChon('nhiet', [['nong', 'Nóng'], ['am', 'Ấm'], ['lanh', 'Lạnh']])}</div><div class="o"><span>Giai đoạn</span>${oChon('giaiDoan', luong.map((x) => [x.ma, x.ten]))}</div><label class="o"><span>Nhãn có chữ</span><input name="nhan" placeholder="Ví dụ: công trình"></label>`)}
        ${the('', 'm-tim', 'gui', '2. Nội dung', `<div class="hop-ai"><label class="o"><span>Nói ý, AI viết giúp</span><input id="y" placeholder="Ví dụ: chúc 20/10, ấm áp, không bán hàng"></label><button type="button" class="nut" id="ai-mau" ${chuaAI()}>${nutAI('Viết ba bản nam, nữ, chung')}</button></div>
          <label class="o"><span>Tên lần gửi (chỉ bạn thấy)</span><input name="ten" required maxlength="100" placeholder="Chúc 20/10"></label>
          <label class="o"><span>Tin chung</span><textarea name="chung" rows="4" placeholder="{Xung_ho} {ten} ơi, em chúc {xung_ho}…"></textarea></label>
          <div class="hai"><label class="o"><span>Riêng cho khách nữ</span><textarea name="nu" rows="5" placeholder="Để trống thì dùng tin chung"></textarea></label><label class="o"><span>Riêng cho khách nam</span><textarea name="nam" rows="5" placeholder="Để trống thì dùng tin chung"></textarea></label></div>
          <p class="mo nho">Ô tự điền: ${['xung_ho', 'Xung_ho', 'ten', 'ho_ten', 'san_pham', 'cua_hang'].map((o) => `<button type="button" class="nut be o-dien" data-o="{${o}}">{${o}}</button>`).join(' ')}</p>
          <div class="o" style="margin-top:14px"><span>Ảnh, tệp gửi kèm</span><input type="file" id="tep" multiple accept=".jpg,.jpeg,.png,.pdf,.docx,.xlsx,.pptx"><div id="ds-tep"></div></div>`)}
      </div><div class="c5"><section class="the dinh"><header><span class="o-hinh m-la">${i('duoc')}</span><h2>3. Xem trước</h2></header><div id="xem"></div><button class="nut chinh" style="width:100%;margin-top:14px">Soạn cho từng khách</button></section></div></form>`;
    const f = $('#fcd');
    let cuoi = f.chung;
    let ds = { duoc: [], khong: [] };
    const loc = () => ({ gioi: $$('[name=gioi]:checked', f).map((o) => o.value), nhiet: $$('[name=nhiet]:checked', f).map((o) => o.value), giaiDoan: $$('[name=giaiDoan]:checked', f).map((o) => o.value), nhan: f.nhan.value });
    const mau = () => ({ chung: f.chung.value, nam: f.nam.value, nu: f.nu.value });
    const veXem = () => {
      const thu = (k) => { const m = mau(); const [xh, ...t] = k.goi.split(' '); const gt = { xung_ho: xh, Xung_ho: xh[0].toUpperCase() + xh.slice(1), ten: t.join(' '), ho_ten: k.ten, cua_hang: chung().cauHinh.congTy.ten, san_pham: 'sản phẩm khách quan tâm' }; return ((k.gioiTinh === 'nam' && m.nam) || (k.gioiTinh === 'nu' && m.nu) || m.chung || m.nam).replace(/\{(\w+)\}/g, (x, o) => gt[o] ?? x); };
      const vd = [ds.duoc.find((k) => k.gioiTinh === 'nu'), ds.duoc.find((k) => k.gioiTinh === 'nam'), ds.duoc.find((k) => !k.gioiTinh)].filter(Boolean);
      $('#xem').innerHTML = `<p class="to">${ds.duoc.length} khách sẽ nhận</p>${vd.map((k) => { const t = thu(k); return `<div class="mo nho" style="margin-top:10px">${e(k.ten)}</div><div class="bong bot" style="max-width:100%;align-self:auto">${t ? e(t) : '<i>Chưa có nội dung</i>'}</div>`; }).join('')}${ds.khong.length ? `<details style="margin-top:12px"><summary>${ds.khong.length} khách không gửi được</summary>${ds.khong.slice(0, 50).map((k) => `<div class="nho">${e(k.ten)}: <span class="mo">${e(k.vi)}</span></div>`).join('')}</details>` : ''}`;
    };
    const napLoc = async () => { const kq = await lam(null, () => goi('chien-dich/loc', loc())); if (kq && $('#xem')) { ds = kq; veXem(); } };
    $$('input[type=checkbox]', f).forEach((o) => { o.onchange = napLoc; });
    f.nhan.onchange = napLoc;
    for (const o of [f.chung, f.nam, f.nu]) { o.oninput = veXem; o.onfocus = () => { cuoi = o; }; }
    $$('.o-dien', f).forEach((n) => { n.onclick = () => { cuoi.setRangeText(n.dataset.o, cuoi.selectionStart, cuoi.selectionEnd, 'end'); cuoi.focus(); veXem(); }; });
    $('#ai-mau').onclick = (ev) => lamAI(ev.currentTarget, 'Đang viết', async () => { const gi = loc().gioi; const m = await goi('chien-dich/ai-mau', { yeuCau: $('#y').value, gioi: gi.length === 1 && gi[0] ? gi[0] : 'tat-ca' }); f.chung.value = m.chung; f.nam.value = m.nam; f.nu.value = m.nu; if (!f.ten.value) f.ten.value = $('#y').value.slice(0, 60); veXem(); });
    $('#tep').onchange = (ev) => lam(ev.target, async () => {
      for (const t of ev.target.files) {
        const r = await fetch('/api/tep', { method: 'POST', headers: { 'x-bot': '1', 'x-ten': encodeURIComponent(t.name) }, body: t });
        const j = await r.json();
        if (!r.ok) throw new Error(j.loi);
        tep.push(j);
      }
      ev.target.value = '';
      veTep();
    });
    const veTep = () => { $('#ds-tep').innerHTML = tep.map((t, n) => `<div class="dong"><div class="giua">${i('tep')} ${e(t.ten)}</div><button type="button" class="nut be do" data-bt="${n}">Bỏ</button></div>`).join(''); $$('[data-bt]', f).forEach((n) => { n.onclick = () => { tep.splice(Number(n.dataset.bt), 1); veTep(); }; }); };
    f.onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { const kq = await goi('chien-dich', { ten: f.ten.value, mau: mau(), loc: loc(), tep }); location.hash = `#/gui-tin/${kq.so}`; }); };
    await napLoc();
  }
  async function trangGui(g, id) {
    const c = await nap(`chien-dich/mot?so=${id}`);
    const dem = (t) => c.tin.filter((x) => x.trang === t).length;
    const chay = c.trang === 'dang-gui';
    g.innerHTML = `${tieu(e(c.ten), `${c.tin.length} khách. ${c.tep.length ? `Gửi kèm: ${c.tep.map((t) => e(t.ten)).join(', ')}.` : ''}`, `<a class="nut" href="#/gui-tin">Quay lại</a>${['nhap', 'dung'].includes(c.trang) && dem('cho') ? `${c.trang === 'nhap' ? `<button class="nut" id="rieng" ${chuaAI()}>${nutAI('AI viết riêng từng người')}</button>` : ''}<button class="nut chinh" id="gui">${i('gui')}Gửi ${dem('cho')} tin</button>` : ''}${chay ? '<button class="nut do" id="dung">Dừng gửi</button>' : ''}${!dem('da-gui') && !chay ? '<button class="nut do" id="xoa">Xóa</button>' : ''}`)}
      ${c.loi ? canh('m-do', 'canh', e(c.loi)) : ''}${chay ? canh('m-xanh', 'gui', `${c.lucGui > Date.now() ? `Hẹn bắt đầu lúc ${luc(c.lucGui)}.` : c.vuong ? `${e(c.vuong)}. Tới lúc được gửi, bot tự gửi tiếp.` : 'Đang gửi lần lượt từng khách, có giãn cách.'}<div class="tien-do"><u style="width:${(dem('da-gui') / Math.max(1, c.tin.length)) * 100}%"></u></div>`) : ''}
      <div class="hang" style="margin-bottom:12px">${Object.entries(TT_TIN).filter(([k]) => dem(k)).map(([k, [t, m]]) => `<span class="nhan ${m}">${t}: ${dem(k)}</span>`).join('')}</div>
      <div class="luoi-tin">${c.tin.map((t) => `<article class="the"><div class="hang" style="flex-wrap:nowrap;margin-bottom:9px">${anh({ id: t.khach, ten: t.ten })}<a class="ten-khach" style="flex:1;min-width:0" href="#/khach/${t.khach}">${e(t.ten || 'Khách đã xóa')}</a><span class="nhan ${TT_TIN[t.trang][1]}">${TT_TIN[t.trang][0]}</span></div>${['cho', 'bo'].includes(t.trang) && !chay ? `<textarea rows="5" data-t="${t.so}" aria-label="Tin gửi ${e(t.ten)}">${e(t.chu)}</textarea><div class="hang" style="margin-top:8px"><button class="nut be" data-luu="${t.so}" hidden>Lưu sửa</button><button class="nut be ${t.trang === 'bo' ? '' : 'do'}" data-bo-t="${t.so}" data-gt="${t.trang === 'bo' ? 0 : 1}" style="margin-left:auto">${t.trang === 'bo' ? 'Gửi lại cho người này' : 'Không gửi người này'}</button></div>` : `<p style="white-space:pre-wrap">${e(t.chu)}</p>`}${t.loi ? `<p class="nho" style="color:var(--do);margin-top:6px">${e(t.loi)}</p>` : ''}</article>`).join('')}</div>`;
    $$('[data-t]', g).forEach((o) => { o.oninput = () => { $(`[data-luu="${o.dataset.t}"]`, g).hidden = o.value === o.defaultValue; }; });
    $$('[data-luu]', g).forEach((n) => { n.onclick = () => lam(n, async () => { const o = $(`[data-t="${n.dataset.luu}"]`, g); await goi('chien-dich/tin', { so: Number(n.dataset.luu), chu: o.value }); o.defaultValue = o.value; n.hidden = true; }, 'Đã lưu.'); });
    $$('[data-bo-t]', g).forEach((n) => { n.onclick = () => lam(n, async () => { await goi('chien-dich/tin', { so: Number(n.dataset.boT), bo: n.dataset.gt === '1' }); await ve(); }); });
    const lenh = (viec, them = {}) => goi('chien-dich/lenh', { so: id, viec, ...them });
    if ($('#rieng')) $('#rieng').onclick = (ev) => lamAI(ev.currentTarget, 'Đang viết', async () => { const kq = await goi('chien-dich/ai-rieng', { so: id }); await ve(); bao(`AI đã viết lại ${kq.doi} tin. Đọc qua trước khi gửi.`); });
    if ($('#gui')) $('#gui').onclick = () => {
      if ($$('[data-t]', g).some((o) => o.value !== o.defaultValue)) { bao('Có tin sửa dở chưa lưu.', true); return; }
      hop(`<h2>Gửi ${dem('cho')} tin?</h2><p>${chung().mau ? 'Đang ở chế độ mẫu, tin không ra Zalo thật.' : 'Tin sẽ được gửi thật vào Zalo của từng khách, lần lượt và có giãn cách.'}</p><form id="fg2" style="margin-top:12px"><label class="o"><span>Hẹn giờ bắt đầu (không bắt buộc)</span><input type="datetime-local" name="luc"></label><div class="cuoi"><button type="button" class="nut" data-dong>Để sau</button><button class="nut chinh">${i('gui')}Đồng ý gửi</button></div></form>`, (h) => { $('#fg2', h).onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await lenh('gui', ev.target.luc.value ? { lucGui: new Date(ev.target.luc.value).getTime() } : {}); h.close(); await ve(); }, 'Đã bắt đầu gửi.'); }; });
    };
    if ($('#dung')) $('#dung').onclick = (ev) => lam(ev.currentTarget, async () => { await lenh('dung'); await ve(); }, 'Đã dừng.');
    if ($('#xoa')) $('#xoa').onclick = () => hoi('Xóa lần gửi này?', '<p>Chưa có tin nào được gửi.</p>', 'Xóa', async () => { await lenh('xoa'); location.hash = '#/gui-tin'; });
  }

  /* ---- ngày lễ ---- */
  TRANG['ngay-le'] = async (g) => {
    const ds = await nap('ngay-le');
    const AI = { 'tat-ca': 'Mọi khách', nam: 'Khách nam', nu: 'Khách nữ' };
    g.innerHTML = `${tieu('Tự chúc ngày lễ', 'Bật dịp nào, tới ngày bot tự soạn lời chúc riêng cho từng khách. Bạn chọn để bot gửi luôn hay chờ bạn duyệt.', `<button class="nut chinh" id="moi">${i('cong')}Thêm dịp riêng</button>`)}
      <div class="luoi-le">${ds.map((l) => `<article class="the le ${l.bat ? 'dang-bat' : ''}"><div class="hang" style="flex-wrap:nowrap"><span class="o-hinh ${l.bat ? 'm-la' : 'm-cam'}">${i('qua')}</span><div style="flex:1;min-width:0"><h2 style="font-size:16px">${e(l.ten)}</h2><span class="mo nho">${l.toi ? `Lần tới ${l.toi.split('-').reverse().join('/')} lúc ${l.gio}` : 'Chưa có khách nào có ngày sinh'}</span></div><button class="cong" role="switch" aria-checked="${Boolean(l.bat)}" aria-label="Tự chúc ${e(l.ten)}" data-bat="${e(l.ma)}"><i></i></button></div>
        <p class="mau-le">${e(l.thu || l.mau.nu || l.mau.chung)}</p><div class="hang" style="gap:6px"><span class="nhan m-xanh">${AI[l.gioi]}</span><span class="nhan m-tim">${l.soNhan} người nhận được</span><span class="nhan ${l.tuGui ? 'm-la' : 'm-vang'}">${l.tuGui ? 'Tự gửi luôn' : 'Soạn sẵn, chờ duyệt'}</span></div>
        <div class="hang" style="margin-top:12px"><button class="nut be" data-sua="${e(l.ma)}">Sửa lời chúc</button>${chung().mau ? `<button class="nut be" data-thu="${e(l.ma)}">Chạy thử như đúng ngày</button>` : ''}</div></article>`).join('')}</div>`;
    const sua = (l) => { const m = l?.mau || { chung: '', nam: '', nu: '' }; hop(`<h2>${l ? e(l.ten) : 'Thêm dịp riêng'}</h2><form id="fl">${l ? '' : '<div class="hai"><label class="o"><span>Tên dịp</span><input name="ten" required placeholder="Kỷ niệm ngày mở cửa hàng"></label><label class="o"><span>Ngày, lặp lại mỗi năm</span><input type="date" name="ngay" required></label></div>'}
      <div class="hai"><label class="o"><span>Giờ gửi</span><input type="time" name="gio" value="${l?.gio || '08:30'}" required></label><label class="o"><span>Gửi cho</span><select name="gioi">${Object.entries(AI).map(([k, t]) => `<option value="${k}" ${l?.gioi === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <div class="hop-ai"><label class="o"><span>Nói ý, AI viết giúp</span><input id="yl" placeholder="Ấm áp, ngắn, không bán hàng"></label><button type="button" class="nut" id="ai-l" ${chuaAI()}>${nutAI('Viết giúp')}</button></div>
      <label class="o"><span>Lời chúc chung</span><textarea name="chung" rows="3" required>${e(m.chung)}</textarea></label><div class="hai"><label class="o"><span>Riêng cho khách nữ</span><textarea name="nu" rows="4">${e(m.nu)}</textarea></label><label class="o"><span>Riêng cho khách nam</span><textarea name="nam" rows="4">${e(m.nam)}</textarea></label></div><p class="mo nho" style="margin-bottom:12px">{xung_ho}, {Xung_ho}, {ten}, {cua_hang} sẽ được điền theo từng khách.</p>
      <label class="chon"><input type="checkbox" name="tuGui" ${l?.tuGui ? 'checked' : ''}><span><b>Tự gửi luôn khi tới giờ</b><br><span class="mo nho">Bỏ chọn thì bot chỉ soạn sẵn và báo bạn vào duyệt.</span></span></label><div class="cuoi">${l && l.ma.startsWith('rieng-') ? '<button type="button" class="nut do" id="xoa-l" style="margin-right:auto">Xóa dịp này</button>' : ''}<button type="button" class="nut" data-dong>Đóng</button><button class="nut chinh">Lưu</button></div></form>`, (h) => {
      const f = $('#fl', h);
      $('#ai-l', h).onclick = (ev) => lamAI(ev.currentTarget, 'Đang viết', async () => { const x = await goi('chien-dich/ai-mau', { yeuCau: `${l?.ten || f.ten.value}. ${$('#yl', h).value}`, gioi: f.gioi.value }); f.chung.value = x.chung; f.nam.value = x.nam; f.nu.value = x.nu; });
      if ($('#xoa-l', h)) $('#xoa-l', h).onclick = (ev) => lam(ev.currentTarget, async () => { await goi('ngay-le', { ma: l.ma, xoa: true }); h.close(); await ve(); });
      f.onsubmit = (ev) => { ev.preventDefault(); const x = DM(f); lam(ev.submitter, async () => { await goi('ngay-le', { ...(l ? { ma: l.ma } : { ten: x.ten, ngay: x.ngay, bat: true }), gio: x.gio, gioi: x.gioi, mau: { chung: x.chung, nam: x.nam, nu: x.nu }, tuGui: f.tuGui.checked }); h.close(); await ve(); }, 'Đã lưu.'); };
    }); };
    $('#moi').onclick = () => sua(null);
    $$('[data-sua]', g).forEach((n) => { n.onclick = () => sua(ds.find((l) => l.ma === n.dataset.sua)); });
    $$('[data-bat]', g).forEach((n) => { n.onclick = () => lam(n, async () => { await goi('ngay-le', { ma: n.dataset.bat, bat: n.getAttribute('aria-checked') !== 'true' }); await ve(); }); });
    $$('[data-thu]', g).forEach((n) => { n.onclick = () => lam(n, async () => { const kq = await goi('mau/thu-le', { ma: n.dataset.thu }); location.hash = `#/gui-tin/${kq.so}`; }); });
  };

  /* ---- đối tác ---- */
  TRANG['doi-tac'] = async (g) => {
    if (/^\d+$/.test(thamSo())) return trangDoiTac(g, Number(thamSo()));
    const { ds, soSanh } = await nap('doi-tac');
    g.innerHTML = `${tieu('Đối tác', 'Nhà cung cấp, đội lắp đặt, vận chuyển. Agent đọc chat và rút giá họ báo. Giá ở đây là giá đầu vào, bot không bao giờ nói cho khách.', `<button class="nut chinh" id="them">${i('cong')}Thêm đối tác</button>`)}
      <div class="luoi">${ds.map((d) => `<a class="the c4 the-dt" href="#/doi-tac/${d.so}"><div class="hang" style="flex-wrap:nowrap">${anh({ id: d.so, ten: d.ten })}<div style="min-width:0"><b>${e(d.ten)}</b><div class="mo nho">${e(d.loai || 'Đối tác')}</div></div></div><p class="hai-dong" style="margin:10px 0">${e(d.pt.tomTat || d.ghiChu || 'Agent chưa đọc cuộc trao đổi.')}</p><div class="hang" style="gap:6px"><span class="nhan m-la">${d.gia.filter((x) => x.xacNhan).length} giá</span>${d.gia.some((x) => !x.xacNhan) ? `<span class="nhan m-vang">${d.gia.filter((x) => !x.xacNhan).length} giá chờ xác nhận</span>` : ''}${d.cuoc ? '' : '<span class="nhan m-do">Chưa gắn Zalo</span>'}</div></a>`).join('') || `<section class="the c12">${trong('tay', 'Chưa có đối tác nào.')}</section>`}
      ${soSanh.length ? the('c12', 'm-vang', 'bang', 'So giá đầu vào', `<div class="bang"><table><thead><tr><th>Hàng, dịch vụ</th><th>Rẻ nhất</th><th>Các bên khác</th></tr></thead><tbody>${soSanh.map((x) => `<tr><td><b>${e(x.sanPham)}</b>${x.donVi ? `<div class="mo nho">theo ${e(x.donVi)}</div>` : ''}</td><td><span class="nhan m-la">${tien(x.gia[0].gia)}</span> ${e(x.gia[0].tenDoiTac)}<div class="mo nho">${e(x.gia[0].dieuKien)} ${ngay(x.gia[0].luc)}</div></td><td>${x.gia.slice(1).map((y) => `${tien(y.gia)} ${e(y.tenDoiTac)}`).join('<br>') || '<span class="mo">Mới có một bên báo</span>'}</td></tr>`).join('')}</tbody></table></div>`) : ''}</div>`;
    $('#them').onclick = () => suaDoiTac(null);
    return undefined;
  };
  function suaDoiTac(d) {
    lam(null, async () => { const cuoc = (await goi('cuoc')).filter((c) => c.luc || c.id === d?.cuoc); hop(`<h2>${d ? 'Sửa đối tác' : 'Thêm đối tác'}</h2><form id="fd"><div class="hai"><label class="o"><span>Tên</span><input name="ten" required value="${e(d?.ten)}"></label><label class="o"><span>Loại</span><input name="loai" value="${e(d?.loai)}" placeholder="Nhà cung cấp, đội lắp đặt"></label></div><label class="o"><span>Số điện thoại</span><input name="sdt" value="${e(d?.sdt)}"></label><label class="o"><span>Cuộc chat Zalo</span><select name="cuoc"><option value="">Chưa gắn</option>${cuoc.map((c) => `<option value="${e(c.id)}" ${c.id === d?.cuoc ? 'selected' : ''}>${e(c.ten)}${c.loai === 'nhom' ? ' (nhóm)' : ''}</option>`).join('')}</select></label><label class="o"><span>Ghi chú</span><textarea name="ghiChu" rows="3">${e(d?.ghiChu)}</textarea></label><div class="cuoi">${d ? '<button type="button" class="nut do" id="xoa-d" style="margin-right:auto">Xóa</button>' : ''}<button type="button" class="nut" data-dong>Đóng</button><button class="nut chinh">Lưu</button></div></form>`, (h) => {
      $('#fd', h).onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { const kq = await goi('doi-tac', { ...DM(ev.target), ...(d ? { so: d.so } : {}) }); h.close(); if (d) await ve(); else location.hash = `#/doi-tac/${kq.so}`; }, 'Đã lưu.'); };
      if (d) $('#xoa-d', h).onclick = () => hoi('Xóa đối tác này?', `<p>Mọi giá đã ghi của <b>${e(d.ten)}</b> sẽ mất. Tin nhắn Zalo vẫn còn.</p>`, 'Xóa', async () => { await goi('doi-tac', { xoa: d.so }); location.hash = '#/doi-tac'; });
    }); });
  }
  async function trangDoiTac(g, id) {
    const d = await nap(`doi-tac/mot?so=${id}`);
    const p = d.pt;
    g.innerHTML = `${tieu(e(d.ten), e([d.loai, d.sdt].filter(Boolean).join(', ') || 'Đối tác'), `<a class="nut" href="#/doi-tac">Quay lại</a><button class="nut" id="sua">Sửa</button>${d.cuoc ? `<a class="nut" href="#/hop-thu/${encodeURIComponent(d.cuoc)}">${i('thu')}Mở chat</a><button class="nut chinh" id="doc" ${chuaAI()}>${nutAI('Đọc chat, rút giá')}</button>` : ''}`)}${d.loi ? canh('m-do', 'canh', e(d.loi)) : ''}
      <div class="luoi"><div class="c7 cot-doc">
        ${the('', 'm-vang', 'phieu', 'Giá họ báo', `${d.gia.map((x) => `<div class="dong"><div class="giua"><b>${e(x.sanPham)}</b><div><b class="gia-dt">${tien(x.gia)}</b>${x.donVi ? `/${e(x.donVi)}` : ''} ${x.dieuKien ? `<span class="mo">${e(x.dieuKien)}</span>` : ''}</div>${x.trich ? `<div class="mo nho">Lấy từ tin ${luc(x.luc)}: “${e(x.trich)}”</div>` : `<div class="mo nho">Bạn nhập ${luc(x.luc)}</div>`}</div>${x.xacNhan ? '' : `<button class="nut be la" data-xn="${x.so}">Đúng giá này</button>`}<button class="nut be do" data-xg="${x.so}">Bỏ</button></div>`).join('') || '<p class="mo">Chưa có giá nào.</p>'}
          <form id="fgia" class="hang" style="margin-top:14px"><input class="gian" name="sanPham" required placeholder="Hàng, dịch vụ" aria-label="Hàng, dịch vụ"><input name="gia" required inputmode="numeric" placeholder="Giá" aria-label="Giá" style="width:130px"><input name="donVi" placeholder="Đơn vị" aria-label="Đơn vị" style="width:90px"><button class="nut">Thêm giá</button></form>`)}
        ${the('', 'm-tim', 'ai', 'Agent nhận định', p.tomTat ? `<p class="to">${e(p.tomTat)}</p>${p.dieuKhoan?.length ? `<h3>Điều khoản</h3><ul>${p.dieuKhoan.map((x) => `<li>${e(x)}</li>`).join('')}</ul>` : ''}${p.conThieu?.length ? `<h3>Cần hỏi thêm</h3><ul>${p.conThieu.map((x) => `<li>${e(x)}</li>`).join('')}</ul>` : ''}${p.tinGoiY && d.cuoc ? `<div class="goi-y"><p>${e(p.tinGoiY)}</p><button class="nut be chinh" id="dung-gy">Đưa vào ô nhắn</button></div>` : ''}` : trong('ai', d.cuoc ? 'Bấm "Đọc chat, rút giá" để agent đọc.' : 'Gắn với cuộc Zalo để agent đọc được.'))}
      </div><section class="the c5 k-chat"><header><span class="o-hinh m-xanh">${i('thu')}</span><h2>Trao đổi Zalo</h2></header>${d.cuoc ? `<div class="khung-tin" id="khung-d">${cacBong(d.tin) || trong('thu', 'Chưa có tin nào.')}</div><form id="go-d"><div class="hop-ai"><label class="o"><span>Xin giá món gì</span><input name="y" placeholder="Ví dụ: 20 quạt trần 1m52, giao Hà Nội"></label><button type="button" class="nut" id="xin" ${chuaAI()}>${nutAI('Soạn tin xin giá')}</button></div><textarea name="chu" rows="4" placeholder="Nhắn cho đối tác" aria-label="Nội dung tin"></textarea><div class="cuoi" style="margin-top:8px"><button class="nut chinh">${i('gui')}Gửi</button></div></form>` : trong('noi', 'Chưa gắn cuộc Zalo. Bấm Sửa để chọn.')}</section></div>`;
    if ($('#khung-d')) $('#khung-d').scrollTop = 1e9;
    $('#sua').onclick = () => suaDoiTac(d);
    if ($('#doc')) $('#doc').onclick = (ev) => lamAI(ev.currentTarget, 'Đang đọc', async () => { const kq = await goi('doi-tac/doc', { so: id }); await ve(); bao(kq.them ? `Tìm thấy ${kq.them} giá mới, xem lại rồi xác nhận.` : 'Đã đọc, không có giá mới.'); });
    $$('[data-xn]', g).forEach((n) => { n.onclick = () => lam(n, async () => { await goi('doi-tac/gia', { xacNhan: Number(n.dataset.xn) }); await ve(); }); });
    $$('[data-xg]', g).forEach((n) => { n.onclick = () => lam(n, async () => { await goi('doi-tac/gia', { xoa: Number(n.dataset.xg) }); await ve(); }); });
    $('#fgia').onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await goi('doi-tac/gia', { doiTac: id, ...DM(ev.target) }); await ve(); }, 'Đã thêm.'); };
    const f = $('#go-d');
    if (!f) return;
    if ($('#dung-gy')) $('#dung-gy').onclick = () => { f.chu.value = p.tinGoiY; f.chu.focus(); };
    $('#xin').onclick = (ev) => lamAI(ev.currentTarget, 'Đang soạn', async () => { f.chu.value = (await goi('doi-tac/xin-gia', { so: id, yeuCau: f.y.value })).tin; });
    f.onsubmit = (ev) => { ev.preventDefault(); if (!f.chu.value.trim()) return; lam(ev.submitter, async () => { await goi('gui', { id: d.cuoc, chu: f.chu.value }); f.reset(); await ve(); }, 'Đã gửi.'); };
  }

  /* ---- luồng và cài đặt ---- */
  TRANG.luong = async (g) => {
    const d = await nap('ban-hang/cai-dat');
    const c = d.crm;
    let ds = c.luong.map((x) => ({ ...x }));
    const LOAI = { mo: 'Đang theo', thang: 'Đã mua', thua: 'Không mua' };
    const tich = (ten, v, t, mo) => `<label class="chon" style="margin-bottom:8px"><input type="checkbox" name="${ten}" ${v ? 'checked' : ''}><span><b>${t}</b><br><span class="mo nho">${mo}</span></span></label>`;
    g.innerHTML = `${tieu('Luồng và cài đặt bán hàng', 'Đây là quy trình của công ty bạn. Agent xếp khách vào đúng giai đoạn, và nhắc đúng số ngày, đúng việc bạn viết ở đây.')}
      <div class="luoi">${the('c12', 'm-tim', 'luongBh', 'Luồng bán hàng', `<form id="flu"><div id="dlu"></div><div class="hang" style="margin-top:12px"><button type="button" class="nut" id="them-gd">${i('cong')}Thêm giai đoạn</button><button class="nut chinh">Lưu luồng</button></div></form>`)}
      ${the('c6', 'm-cam', 'bot', 'Agent tự làm gì', `<form id="fcrm">${tich('tuPhanTich', c.tuPhanTich, 'Tự đọc lại khách khi có tin mới', 'Khách ngừng nhắn vài phút thì agent đọc. Mỗi lần là một lượt AI.')}${tich('tuThem', c.tuThem, 'Người lạ nhắn riêng thì tự đưa vào sổ', 'Nên bật khi số này chỉ dùng để bán hàng.')}${tich('tuGuiBaoGia', c.tuGuiBaoGia, 'Khách nhờ báo giá thì bot gửi luôn', 'Chỉ theo giá kho, không giảm. Bỏ chọn thì bot soạn nháp chờ bạn duyệt.')}${tich('nhacSang', c.nhacSang, 'Mỗi sáng nhắn tôi danh sách khách cần chăm', 'Nhắn vào Zalo của chủ bot. Chọn chủ bot ở trang Bot.')}${tich('soanSang', c.soanSang, 'Mỗi sáng soạn sẵn tin cho khách tới hẹn', 'Tin nằm ở Duyệt nhanh, chưa gửi cho tới khi bạn bấm. Khoảng 6 khách một lượt AI.')}<label class="o"><span>Giờ buổi sáng</span><input type="time" name="gioNhac" value="${c.gioNhac}" required></label><button class="nut chinh">Lưu</button></form>`)}
      <div class="c6 cot-doc">${the('', 'm-la', 'phieu', 'Thông tin in trên báo giá', `<form id="fct"><label class="o"><span>Tên cửa hàng, công ty</span><input name="ten" value="${e(d.congTy.ten)}" required></label><div class="hai"><label class="o"><span>Điện thoại</span><input name="sdt" value="${e(d.congTy.sdt)}"></label><label class="o"><span>Trang web</span><input name="web" value="${e(d.congTy.web)}"></label></div><label class="o"><span>Địa chỉ</span><input name="diaChi" value="${e(d.congTy.diaChi)}"></label><label class="o"><span>Báo giá có hiệu lực mấy ngày</span><input type="number" name="hanBaoGia" min="1" max="365" value="${d.congTy.hanBaoGia}"></label><label class="o"><span>Điều khoản</span><textarea name="dieuKhoan" rows="3">${e(d.congTy.dieuKhoan)}</textarea></label><button class="nut chinh">Lưu</button></form>`)}
      ${the('', 'm-xanh', 'phieu', 'Nhận tiền và sau bán', `<form id="ftk"><label class="o"><span>Ngân hàng</span><select name="nganHang"><option value="">Chưa chọn</option>${Object.entries(d.nganHang).map(([m, t]) => `<option value="${m}" ${d.congTy.nganHang === m ? 'selected' : ''}>${e(t)}</option>`).join('')}</select></label><div class="hai"><label class="o"><span>Số tài khoản</span><input name="soTk" value="${e(d.congTy.soTk)}" autocomplete="off"></label><label class="o"><span>Chủ tài khoản</span><input name="chuTk" value="${e(d.congTy.chuTk)}" autocomplete="off"></label></div><p class="mo nho" style="margin:-4px 0 12px">Mã QR được tạo trên máy này. Quét thử bằng ứng dụng ngân hàng của bạn một lần trước khi gửi khách.</p><div class="hai"><label class="o"><span>Cọc gợi ý (%)</span><input type="number" name="phanCoc" min="0" max="100" value="${d.congTy.phanCoc}"></label><label class="o"><span>Nhắc bảo dưỡng sau mấy tháng</span><input type="number" name="baoDuong" min="0" max="60" value="${d.congTy.baoDuong}"></label></div><button class="nut chinh">Lưu</button></form>`)}
      ${the('', 'm-do', 'gui', 'Mức gửi tin theo nhóm', `<form id="fgui"><div class="hai"><label class="o"><span>Cách nhau ít nhất (giây)</span><input type="number" name="cachTu" min="20" value="${d.gui.cachTu}"></label><label class="o"><span>Nhiều nhất (giây)</span><input type="number" name="cachDen" min="20" value="${d.gui.cachDen}"></label></div><div class="ba"><label class="o"><span>Tối đa mỗi ngày</span><input type="number" name="moiNgay" min="1" max="200" value="${d.gui.moiNgay}"></label><label class="o"><span>Từ giờ</span><input type="time" name="tuGio" value="${d.gui.tuGio}"></label><label class="o"><span>Tới giờ</span><input type="time" name="denGio" value="${d.gui.denGio}"></label></div><p class="mo nho" style="margin-bottom:10px">Gửi càng nhanh, càng nhiều thì càng dễ bị Zalo khóa số.</p><button class="nut chinh">Lưu</button></form>`)}</div></div>`;
    const veLuong = () => {
      $('#dlu').innerHTML = ds.map((x, n) => `<div class="dong-gd"><span class="nhan ${maMau(ds, x.ma)}">${n + 1}. ${LOAI[x.loai]}</span><input data-c="ten" data-n="${n}" value="${e(x.ten)}" aria-label="Tên giai đoạn"><textarea data-c="moTa" data-n="${n}" rows="2" aria-label="Khi nào khách ở giai đoạn này">${e(x.moTa)}</textarea><textarea data-c="viec" data-n="${n}" rows="2" aria-label="Việc cần làm">${e(x.viec)}</textarea><label class="nho sau-ngay">Nhắc sau <input type="number" min="0" max="365" data-c="nhacSau" data-n="${n}" value="${x.nhacSau}"> ngày</label>${x.loai === 'mo' && n ? `<button type="button" class="nut be do" data-bo-gd="${n}">Bỏ</button>` : '<span></span>'}</div>`).join('');
      $$('[data-c]', $('#dlu')).forEach((o) => { o.oninput = () => { ds[o.dataset.n][o.dataset.c] = o.dataset.c === 'nhacSau' ? Number(o.value) : o.value; }; });
      $$('[data-bo-gd]', $('#dlu')).forEach((n) => { n.onclick = () => { ds = ds.filter((_, k) => k !== Number(n.dataset.boGd)); veLuong(); }; });
    };
    veLuong();
    $('#them-gd').onclick = () => { ds.splice(ds.findIndex((x) => x.loai !== 'mo'), 0, { ma: '', ten: 'Giai đoạn mới', loai: 'mo', nhacSau: 2, moTa: '', viec: '' }); veLuong(); };
    const luu = (n, than) => lam(n, async () => { await goi('ban-hang/cai-dat', than); await napChung(); await ve(); }, 'Đã lưu.');
    $('#flu').onsubmit = (ev) => { ev.preventDefault(); luu(ev.submitter, { crm: { luong: ds } }); };
    $('#fcrm').onsubmit = (ev) => { ev.preventDefault(); const f = ev.target; luu(ev.submitter, { crm: { tuPhanTich: f.tuPhanTich.checked, tuThem: f.tuThem.checked, tuGuiBaoGia: f.tuGuiBaoGia.checked, nhacSang: f.nhacSang.checked, soanSang: f.soanSang.checked, gioNhac: f.gioNhac.value } }); };
    $('#fct').onsubmit = (ev) => { ev.preventDefault(); luu(ev.submitter, { congTy: DM(ev.target) }); };
    $('#ftk').onsubmit = (ev) => { ev.preventDefault(); luu(ev.submitter, { congTy: DM(ev.target) }); };
    $('#fgui').onsubmit = (ev) => { ev.preventDefault(); luu(ev.submitter, { gui: DM(ev.target) }); };
  };
  return { cotKhach: themCotKhach({ $, $$, e, i, goi, lam, luc, ngay, chung, tien, tienGon, NHIET, DISC, nhanNhiet, vongDiem, nhanCho, hanChu, lamAI, chuaAI, nutAI, suaKhach, moBaoGia: (...x) => moBaoGia(...x), hopLyDo: phu.hopLyDo }) };
}
/** Trang nào cần vẽ lại khi có tin báo loại này. */
export const VE_LAI = { duyet: ['duyet', 'tin'], 'don-hang': ['don-hang', 'bao-gia'], 'bao-cao': ['bao-cao'], bang: ['tin', 'khach', 'bao-gia', 'don-hang', 'duyet'], hop: ['hop'], khach: ['tin', 'khach', 'bao-gia', 'don-hang'], 'bao-gia': ['bao-gia'], kho: ['kho', 'bao-gia'], 'gui-tin': ['chien-dich'], 'doi-tac': ['doi-tac', 'tin'] };
