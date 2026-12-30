// Ba trang: Duyệt nhanh, Đơn hàng, Báo cáo.
export function themDonBaoCao({ $, $$, e, so, i, goi, bao, lam, hop, nap, ve, chung, TRANG, HINH, tieu, the, canh, trong, anh, luc, ngay, cacBong, thamSo, tien, tienGon, nhanNhiet, vongDiem, lamAI, chuaAI, nutAI, hoi, lau, DM }) {
  Object.assign(HINH, { nhanh: 'M4 5h10M4 10h10M4 15h6M13 16l3 3 5-6', donHang: 'M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a1.8 1.8 0 100-3.6A1.8 1.8 0 007 19zM17 19a1.8 1.8 0 100-3.6 1.8 1.8 0 000 3.6z', bieuDo: 'M4 20V10M10 20V4M16 20v-7M21 20H3', khien: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4' });

  /* ---- duyệt nhanh ---- */
  const MAU_VI = { cho: 'm-cam', hen: 'm-tim', 'bao-duong': 'm-la' };
  let dangXem = 0;
  TRANG.duyet = async (g) => {
    const d = await nap('duyet');
    const tieuDe = (phai = '') => tieu('Duyệt nhanh', 'Agent soạn sẵn tin cho khách đang chờ, tới hẹn hoặc tới hạn bảo dưỡng. Bạn đọc, sửa nếu cần, rồi gửi từng tin.', phai);
    const nutSoan = (chinh) => `<button class="nut ${chinh ? 'chinh' : ''}" id="soan" ${d.soan ? 'disabled' : chuaAI()}>${d.soan ? `<span class="quay"></span>Đang soạn ${d.soan.xong}/${d.soan.tong}` : nutAI(`Soạn cho ${d.chuaSoan} khách`)}</button>`;
    if (!d.ds.length) {
      g.innerHTML = `${tieuDe()}<section class="the duyet-trong">${d.chuaSoan || d.soan ? `<span class="o-hinh m-tim">${i('ai')}</span><h2>${d.soan ? 'Agent đang soạn' : `${d.chuaSoan} khách cần nhắn hôm nay`}</h2><p class="mo">Chưa có tin nào được gửi cho tới khi bạn bấm.</p>${nutSoan(true)}` : `<span class="o-hinh m-la">${i('duoc')}</span><h2>Xong hết rồi</h2><p class="mo">${d.daGui ? `Hôm nay bạn đã gửi ${d.daGui} tin từ đây.` : 'Chưa có khách nào cần nhắn lúc này.'}</p><a class="nut" href="#/bang">Về trang chủ</a>`}</section>`;
    } else {
      dangXem = Math.min(dangXem, d.ds.length - 1);
      const v = d.ds[dangXem];
      g.innerHTML = `${tieuDe(d.chuaSoan ? nutSoan(false) : '')}<div class="duyet"><nav aria-label="Danh sách chờ duyệt">${d.ds.map((x, n) => `<button data-n="${n}" ${n === dangXem ? 'aria-current="true"' : ''}>${anh({ id: x.so, ten: x.ten, anh: x.anh })}<span><b class="mot">${e(x.ten)}</b><span class="nhan ${MAU_VI[x.loai]}">${e(x.vi)}</span></span></button>`).join('')}<p class="mo nho">Hôm nay đã gửi ${d.daGui} tin.</p></nav>
        <section class="the duyet-the"><div class="hang" style="margin-bottom:12px">${anh({ id: v.so, ten: v.ten, anh: v.anh })}<div style="flex:1;min-width:0"><h2><a class="ten-khach" href="#/khach/${v.so}">${e(v.ten)}</a></h2><div class="hang" style="gap:6px"><span class="nhan ${MAU_VI[v.loai]}">${e(v.vi)}${v.choTu ? `, chờ ${lau(v.choTu)}` : ''}</span>${nhanNhiet(v.nhietThat)}<span class="mo nho">${e(v.giaiDoanTen)}</span></div></div>${vongDiem(v.diem)}</div>
          ${v.tomTat ? `<p class="mo" style="margin-bottom:10px">${e(v.tomTat)}</p>` : ''}<div class="khung-tin" id="khung-dn">${cacBong(v.tin)}</div>
          <form id="fdn"><div class="goi-y" style="margin:12px 0 0"><span class="nho"><b>Agent soạn.</b> ${e(v.lyDo)}</span><textarea name="chu" rows="5" required aria-label="Tin sẽ gửi cho ${e(v.ten)}">${e(v.chu)}</textarea></div>
          ${v.tienLa.length ? canh('m-do', 'canh', `Tin có số tiền <b>${v.tienLa.map(e).join(', ')}</b> không thấy trong kho, báo giá hay cuộc chat. Kiểm lại trước khi gửi.`) : ''}
          <div class="duyet-nut"><button type="button" class="nut" data-v="bo">Bỏ qua hôm nay</button><button type="button" class="nut" data-v="mai">Để ngày mai</button><button class="nut chinh">${i('gui')}Gửi cho ${e(v.goi)}</button></div></form></section></div>`;
      $('#khung-dn').scrollTop = 1e9;
      const xuLy = (n, viec, chu) => lam(n, async () => { try { await goi('duyet', { so: v.so, viec, chu, denTin: v.denTin }); } finally { $('#fdn')?.reset(); await ve(); } }, viec === 'gui' ? `Đã gửi cho ${v.goi}.` : viec === 'mai' ? 'Mai sẽ nhắc lại.' : 'Đã bỏ qua.');
      $('#fdn').onsubmit = (ev) => { ev.preventDefault(); xuLy(ev.submitter, 'gui', ev.target.chu.value); };
      $$('[data-v]', g).forEach((n) => { n.onclick = () => xuLy(n, n.dataset.v); });
      $$('[data-n]', g).forEach((n) => { n.onclick = () => { dangXem = Number(n.dataset.n); ve(); }; });
    }
    if ($('#soan')) $('#soan').onclick = (ev) => lam(ev.currentTarget, async () => { const viec = goi('duyet/soan', {}); setTimeout(() => { if (location.hash === '#/duyet') ve(); }, 300); const kq = await viec; if (location.hash === '#/duyet') await ve(); bao(`Đã soạn ${kq.n} tin.`); });
  };

  /* ---- đơn hàng ---- */
  const buocDon = (d) => `<ol class="buoc-don">${d.buoc.map((b) => `<li class="${b.xong ? 'xong' : ''}">${b.xong ? i('duoc') : '<i></i>'}${b.ten}</li>`).join('')}</ol>`;
  const viecDon = (d) => (d.huyLuc ? '<span class="nhan m-do">Đã hủy</span>' : d.viec.map((v) => `<span class="nhan ${v.gap ? 'm-do' : 'm-vang'}">${e(v.chu)}</span>`).join('') || (d.xong ? '<span class="nhan m-la">Hoàn tất</span>' : ''));
  TRANG['don-hang'] = async (g) => {
    if (/^\d+$/.test(thamSo())) return trangDon(g, Number(thamSo()));
    const { ds, coTk } = await nap('don-hang');
    const chay = ds.filter((d) => !d.huyLuc && !d.xong);
    const xong = ds.filter((d) => d.huyLuc || d.xong);
    const gap = (d) => (d.viec.some((v) => v.gap) ? 0 : d.viec.length ? 1 : 2);
    const o = (d) => `<a class="the the-dt don" href="#/don-hang/${d.so}"><div class="hang"><b style="font-size:16px">${e(d.tenKhach)}</b><span class="mo nho">${d.ma}, ${ngay(d.luc)}</span><b style="margin-left:auto">${tien(d.tong)}</b></div><p class="mo nho">${d.bg.dong.map((x) => `${x.soLuong} x ${e(x.ten)}`).join('; ')}</p>${buocDon(d)}<div class="hang" style="gap:6px">${viecDon(d)}${d.con && !d.huyLuc ? `<span class="mo nho" style="margin-left:auto">Còn thu ${tien(d.con)}</span>` : ''}</div></a>`;
    g.innerHTML = `${tieu('Đơn hàng', 'Khách chốt báo giá là có đơn ở đây. Theo dõi cọc, giao, lắp, thu đủ tiền rồi gửi phiếu bảo hành.')}
      ${coTk ? '' : canh('m-vang', 'phieu', 'Chưa có tài khoản nhận tiền nên chưa tạo được mã QR. <a href="#/luong">Điền ở Cấu hình, thẻ Luồng bán hàng</a>.')}
      <div class="so" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))"><div class="s1">${i('donHang')}<b>${chay.length}</b><span>đơn đang chạy</span></div><div class="s-do">${i('canh')}<b>${ds.filter((d) => gap(d) === 0).length}</b><span>đơn cần làm ngay</span></div><div class="s5">${i('phieu')}<b>${tienGon(chay.reduce((s, d) => s + d.con, 0))}</b><span>còn phải thu</span></div><div class="s3">${i('khien')}<b>${ds.filter((d) => d.baoDuong && d.baoDuong <= Date.now()).length}</b><span>khách tới hạn bảo dưỡng</span></div></div>
      <div class="luoi-don">${chay.sort((a, b) => gap(a) - gap(b) || b.luc - a.luc).map(o).join('') || `<section class="the">${trong('donHang', 'Chưa có đơn nào đang chạy. Mở một báo giá đã gửi rồi bấm "Khách chốt, trừ kho".')}</section>`}</div>
      ${xong.length ? `<h2 style="margin:22px 0 12px;font-size:16px">Đã xong hoặc đã hủy</h2><div class="luoi-don">${xong.map(o).join('')}</div>` : ''}`;
    return undefined;
  };
  const oNgay = (t) => { if (!t) return ''; const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const veQR = (bang) => { const n = bang.length + 8; return `<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="Mã QR chuyển khoản" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path fill="#000" d="${bang.map((h, r) => [...h].map((x, c) => (x === '1' ? `M${c + 4} ${r + 4}h1v1h-1z` : '')).join('')).join('')}"/></svg>`; };
  async function trangDon(g, id) {
    const d = await nap(`don-hang/mot?so=${id}`);
    const huy = Boolean(d.huyLuc);
    const xongViec = d.khongLap ? d.giaoLuc : d.lapLuc;
    g.innerHTML = `${tieu(`Đơn ${d.ma}, ${e(d.tenKhach)}`, `${ngay(d.luc)}, từ báo giá ${e(d.bg.ma)}`, `<a class="nut" href="#/don-hang">Quay lại</a><a class="nut" href="#/khach/${d.khach}">${i('nguoi')}Hồ sơ khách</a>${!huy && !d.giaoLuc ? '<button class="nut do" id="huy">Hủy đơn</button>' : ''}`)}
      <section class="the" style="margin-bottom:16px">${buocDon(d)}<div class="hang" style="gap:6px;margin-top:10px">${viecDon(d)}</div></section>
      <div class="luoi"><div class="c7 cot-doc">
        ${the('', 'm-cam', 'phieu', 'Tiền', `<div class="ba tien-don"><div><span class="mo nho">Tổng đơn</span><b>${tien(d.tong)}</b></div><div><span class="mo nho">Đã nhận</span><b style="color:var(--la)">${tien(d.daTra)}</b></div><div><span class="mo nho">Còn thu</span><b style="color:var(--cam-dam)">${tien(d.con)}</b></div></div>
          ${d.thu.map((t) => `<div class="dong"><span class="o-hinh m-la">${i('duoc')}</span><div class="giua"><b>${tien(t.soTien)}</b><div class="mo nho">${luc(t.luc)}${t.ghiChu ? `, ${e(t.ghiChu)}` : ''}</div></div>${huy ? '' : `<button class="nut be do" data-bo-thu="${t.so}">Bỏ khoản này</button>`}</div>`).join('')}
          ${!huy && d.con ? `<form id="fthu" class="hang" style="margin-top:14px"><input name="soTien" inputmode="numeric" required value="${so(d.coc)}" aria-label="Số tiền" style="width:150px"><button class="nut chinh" type="button" id="qr" ${d.coTk ? '' : 'disabled title="Điền tài khoản nhận tiền ở Cấu hình, thẻ Luồng bán hàng"'}>${i('phieu')}Tạo mã QR</button><button class="nut la">Đã nhận tiền</button></form><p class="mo nho" style="margin-top:8px">Bot không nhìn thấy tài khoản ngân hàng. Bạn xem tiền về rồi mới bấm "Đã nhận tiền".</p>` : ''}`)}
        ${the('', 'm-xanh', 'hopHang', 'Hàng trong đơn', d.bg.dong.map((x) => `<div class="dong"><div class="giua"><b>${e(x.ten)}</b><div class="mo nho">${e(x.ma)}${x.baoHanh ? `, bảo hành ${e(x.baoHanh)}` : ''}</div></div><span>${x.soLuong} ${e(x.donVi)}</span><b>${tien(x.tien)}</b></div>`).join(''))}
      </div><div class="c5 cot-doc">
        ${the('', 'm-tim', 'donHang', 'Giao và lắp', `<form id="fd2"><label class="o"><span>Địa chỉ</span><input name="diaChi" value="${e(d.bg.diaChi)}" ${huy ? 'disabled' : ''}></label><div class="hai"><label class="o"><span>Hẹn giao</span><input type="date" name="ngayGiao" value="${oNgay(d.ngayGiao)}" ${huy || d.giaoLuc ? 'disabled' : ''}>${d.giaoLuc ? `<small>Đã giao ${ngay(d.giaoLuc)}</small>` : ''}</label><label class="o"><span>Hẹn lắp</span><input type="date" name="ngayLap" value="${oNgay(d.ngayLap)}" ${huy || d.lapLuc || d.khongLap ? 'disabled' : ''}>${d.lapLuc ? `<small>Đã lắp ${ngay(d.lapLuc)}</small>` : ''}</label></div><label class="chon" style="margin-bottom:12px"><input type="checkbox" name="khongLap" ${d.khongLap ? 'checked' : ''} ${huy || d.lapLuc ? 'disabled' : ''}><span>Khách tự lắp</span></label><label class="o"><span>Ghi chú</span><textarea name="ghiChu" rows="2" ${huy ? 'disabled' : ''}>${e(d.ghiChu)}</textarea></label>${huy ? '' : `<div class="hang"><button class="nut">Lưu</button>${d.giaoLuc ? '' : '<button type="button" class="nut la" data-xong="daGiao">Đã giao hàng</button>'}${d.khongLap || d.lapLuc ? '' : '<button type="button" class="nut la" data-xong="daLap">Đã lắp xong</button>'}</div>`}</form>`)}
        ${the('', 'm-la', 'khien', 'Bảo hành, bảo dưỡng', xongViec && !huy ? `<p>${d.baoDuong ? `Nhắc bảo dưỡng ngày <b>${ngay(d.baoDuong)}</b>. Tới hạn, khách tự hiện ở Duyệt nhanh.` : 'Đang tắt nhắc bảo dưỡng.'}</p><div class="hang" style="margin-top:12px"><a class="nut" href="/bao-hanh/${d.so}" target="_blank">${i('tep')}Xem phiếu</a><a class="nut" href="/bao-hanh/${d.so}.pdf" target="_blank">Tải PDF</a>${d.cuoc ? `<button class="nut chinh" id="gui-bh">${i('gui')}Gửi phiếu qua Zalo</button>` : ''}</div>` : `<p class="mo">${huy ? 'Đơn đã hủy.' : 'Giao và lắp xong thì có phiếu bảo hành, hạn tự tính theo từng mặt hàng.'}</p>`)}
      </div></div>`;
    const luu = (n, than, chu) => lam(n, async () => { await goi('don-hang', { so: id, ...than }); $('#fd2')?.reset(); await ve(); }, chu);
    $('#fd2').onsubmit = (ev) => { ev.preventDefault(); const f = ev.target; luu(ev.submitter, { diaChi: f.diaChi.value, ...(f.ngayGiao.disabled ? {} : { ngayGiao: f.ngayGiao.value }), ...(f.ngayLap.disabled ? {} : { ngayLap: f.ngayLap.value }), khongLap: f.khongLap.checked, ghiChu: f.ghiChu.value }, 'Đã lưu.'); };
    $$('[data-xong]', g).forEach((n) => { n.onclick = () => luu(n, { [n.dataset.xong]: true }, 'Đã cập nhật đơn.'); });
    $$('[data-bo-thu]', g).forEach((n) => { n.onclick = () => hoi('Bỏ khoản thu này?', '<p>Dùng khi ghi nhầm hoặc đã hoàn tiền cho khách.</p>', 'Bỏ khoản thu', () => goi('don-hang/thu', { bo: Number(n.dataset.boThu) })); });
    if ($('#huy')) $('#huy').onclick = () => hop(`<h2>Hủy đơn ${d.ma}?</h2><p>Hàng sẽ được cộng lại vào kho, báo giá chuyển sang đã hủy.</p><form id="fh2" style="margin-top:12px"><label class="o"><span>Lý do</span><input name="lyDo" required></label><div class="cuoi"><button type="button" class="nut" data-dong>Để sau</button><button class="nut chinh">Hủy đơn</button></div></form>`, (h) => { $('#fh2', h).onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await goi('don-hang/huy', { so: id, lyDo: ev.target.lyDo.value }); h.close(); await ve(); }, 'Đã hủy đơn.'); }; });
    if ($('#gui-bh')) $('#gui-bh').onclick = (ev) => lamAI(ev.currentTarget, 'Đang gửi', () => goi('don-hang/bao-hanh', { so: id }), 'Đã gửi phiếu bảo hành.');
    const f = $('#fthu');
    if (!f) return;
    const n0 = () => Number(f.soTien.value.replace(/\D/g, ''));
    f.onsubmit = (ev) => { ev.preventDefault(); const n = n0(); hoi(`Xác nhận đã nhận ${tien(n)}?`, '<p>Chỉ bấm khi bạn đã thấy tiền trong tài khoản hoặc đã cầm tiền mặt.</p>', 'Đã nhận', () => goi('don-hang/thu', { so: id, soTien: n })); };
    $('#qr').onclick = (ev) => lam(ev.currentTarget, async () => {
      const t = await goi('don-hang/qr', { so: id, soTien: n0() });
      hop(`<h2>Mã QR ${tien(t.soTien)}</h2><div class="qr-khung"><div class="qr-anh">${veQR(t.bang)}</div><dl><dt>Ngân hàng</dt><dd>${e(t.nganHang)}</dd><dt>Số tài khoản</dt><dd>${e(t.soTk)}</dd><dt>Chủ tài khoản</dt><dd>${e(t.chuTk)}</dd><dt>Số tiền</dt><dd><b>${tien(t.soTien)}</b></dd><dt>Nội dung</dt><dd><b>${e(t.noiDung)}</b></dd></dl></div><details><summary>Tin gửi kèm</summary><p class="goi-y" style="white-space:pre-wrap">${e(t.tin)}</p></details><div class="cuoi"><button class="nut" data-dong>Đóng</button>${d.cuoc ? `<button class="nut chinh" id="gui-qr">${i('gui')}Gửi QR qua Zalo</button>` : ''}</div>`, (h) => { if ($('#gui-qr', h)) $('#gui-qr', h).onclick = (e2) => lamAI(e2.currentTarget, 'Đang gửi', async () => { await goi('don-hang/qr', { so: id, soTien: t.soTien, gui: true }); h.close(); }, 'Đã gửi mã QR.'); });
    });
  }

  /* ---- báo cáo ---- */
  let kyBc = 30;
  const phutChu = (p) => (p === null ? 'chưa có' : p < 1 ? 'dưới 1 phút' : p < 60 ? `${Math.round(p)} phút` : p < 1440 ? `${(p / 60).toFixed(1).replace('.', ',').replace(',0', '')} giờ` : `${(p / 1440).toFixed(1).replace('.', ',').replace(',0', '')} ngày`);
  TRANG['bao-cao'] = async (g) => {
    const d = await nap(`bao-cao?ngay=${kyBc}`);
    const maxL = Math.max(1, ...d.lyDo.map((x) => x.n));
    const maxK = Math.max(0.1, ...d.traLoi.khung.map((x) => x.phut || 0));
    g.innerHTML = `${tieu('Báo cáo', 'Vì sao mất khách, khách hay hỏi gì, và bên mình trả lời nhanh hay chậm.', `${[7, 30, 90].map((n) => `<button class="nut ${n === kyBc ? 'chinh' : ''}" data-ky="${n}">${n} ngày</button>`).join('')}`)}
      <div class="so" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))"><div class="s2">${i('nguoi')}<b>${d.dem.moi}</b><span>khách mới vào sổ</span></div><div class="s5">${i('phieu')}<b>${d.dem.baoGia}</b><span>báo giá đã gửi</span></div><div class="s3">${i('duoc')}<b>${d.dem.thang}</b><span>khách mua, ${tienGon(d.dem.doanhSo)}</span></div><div class="s-do">${i('canh')}<b>${d.dem.mat}</b><span>khách không mua</span></div><div class="s4">${i('gio')}<b style="font-size:22px">${phutChu(d.traLoi.phut)}</b><span>thời gian trả lời thường gặp</span></div></div>
      <div class="luoi"><div class="c7 cot-doc">
        ${the('', 'm-do', 'canh', 'Vì sao khách không mua', `${d.lyDo.map((x) => `<details class="ly-do"><summary><span>${x.ten}</span><i><u style="width:${(x.n / maxL) * 100}%"></u></i><b>${x.n}</b></summary>${x.khach.map((k) => `<div class="dong"><div class="giua"><a class="ten-khach" href="#/khach/${k.so}">${e(k.ten)}</a>${k.chu ? `<div>“${e(k.chu)}”</div>` : ''}<div class="mo nho">${k.tu === 'nguoi' ? 'Người bán ghi' : 'Agent đọc từ chat'}${k.tien ? `, báo giá ${tien(k.tien)}` : ''}</div></div><button class="nut be" data-ld="${k.so}">Sửa</button></div>`).join('')}</details>`).join('') || (d.chuaRo.length ? '' : `<p class="mo">Trong ${kyBc} ngày qua chưa có khách nào ở giai đoạn Không mua.</p>`)}
          ${d.chuaRo.length ? `<p style="font-weight:600;margin:14px 0 4px">Chưa rõ lý do (${d.chuaRo.length})</p>${d.chuaRo.map((k) => `<div class="dong"><div class="giua"><a class="ten-khach" href="#/khach/${k.so}">${e(k.ten)}</a></div><button class="nut be" data-ld="${k.so}">Ghi lý do</button></div>`).join('')}` : ''}`, `<button class="nut be" id="doc-mat" ${chuaAI()}>${nutAI('Agent đọc lý do')}</button>`)}
        ${the('', 'm-tim', 'hoi', 'Khách hay hỏi, hay băn khoăn', d.hoi?.nhom?.length ? `<p class="mo nho" style="margin-bottom:6px">Gom từ ${d.hoi.soTin} tin trong ${d.hoi.ngay} ngày, đọc lúc ${luc(d.hoi.luc)}.</p>${d.hoi.nhom.map((x) => `<div class="dong"><b class="so-khach">${x.khach}<small>khách</small></b><div class="giua"><b>${e(x.ten)}</b><div class="mo nho">${x.vd.map((v) => `“${e(v)}”`).join(' ')}</div>${x.goiY ? `<div>${e(x.goiY)}</div>` : ''}<span class="nhan ${x.coGhiChu ? 'm-la' : 'm-vang'}">${x.coGhiChu ? `Có ghi chú liên quan: ${e(x.coGhiChu)}` : 'Bộ não chưa có ghi chú về câu này'}</span></div></div>`).join('')}` : trong('hoi', 'Bấm "Agent gom câu hỏi" để xem khách hay hỏi gì.'), `<button class="nut be" id="doc-hoi" ${chuaAI()}>${nutAI('Agent gom câu hỏi')}</button>`)}
      </div><div class="c5 cot-doc">
        ${the('', 'm-cam', 'gio', 'Tốc độ trả lời', d.traLoi.n ? `<div class="hai tien-don"><div><span class="mo nho">Trả lời trong 5 phút</span><b>${d.traLoi.trong5}%</b></div><div><span class="mo nho">Trong 1 giờ</span><b>${d.traLoi.trong60}%</b></div><div><span class="mo nho">Bot trả lời</span><b>${phutChu(d.traLoi.bot)}</b></div><div><span class="mo nho">Người trả lời</span><b>${phutChu(d.traLoi.nguoi)}</b></div></div><h3>Theo giờ khách nhắn</h3>${d.traLoi.khung.map((x) => `<div class="pheu khung"><span>${x.ten}</span><i><u style="width:${((x.phut || 0) / maxK) * 100}%"></u></i><small>${x.n ? phutChu(x.phut) : 'không có'}</small></div>`).join('')}<h3>Để khách chờ lâu nhất</h3>${d.traLoi.cham.map((x) => `<a class="dong" href="#/khach/${x.so}"><div class="giua"><b>${e(x.ten)}</b><div class="mo nho">Nhắn ${luc(x.luc)}</div></div><b>${phutChu(x.phut)}</b></a>`).join('')}${d.traLoi.soSanh ? `<p style="margin-top:12px">Khách mua được trả lời sau <b>${phutChu(d.traLoi.soSanh.thang)}</b>, khách không mua sau <b>${phutChu(d.traLoi.soSanh.mat)}</b>.</p>` : ''}<p class="mo nho" style="margin-top:10px">Tính trên ${d.traLoi.n} lần khách nhắn đã được trả lời, lấy mức giữa. Tin gửi chung không tính.</p>` : '<p class="mo">Chưa có cuộc trao đổi nào trong kỳ này.</p>')}
        ${the('', 'm-vang', 'lua', 'Đang nguội dần', d.nguoi.map((k) => `<a class="dong" href="#/khach/${k.so}">${vongDiem(k.diem)}<div class="giua"><b>${e(k.ten)}</b><div class="mo nho hai-dong">Im ${lau(k.lienHe)}${k.tien ? `, báo giá ${tien(k.tien)}` : ''}. ${e(k.tomTat)}</div></div></a>`).join('') || '<p class="mo">Không có khách tiềm năng nào bị bỏ quên quá 5 ngày.</p>')}
      </div></div>`;
    $$('[data-ky]', g).forEach((n) => { n.onclick = () => { kyBc = Number(n.dataset.ky); ve(); }; });
    $('#doc-mat').onclick = (ev) => lamAI(ev.currentTarget, 'Đang đọc', async () => { const kq = await goi('bao-cao/doc', { viec: 'mat' }); await ve(); bao(kq.mat ? `Đã tìm được lý do của ${kq.mat} khách.` : 'Không tìm thêm được lý do nào có căn cứ.'); });
    $('#doc-hoi').onclick = (ev) => lamAI(ev.currentTarget, 'Đang gom', async () => { await goi('bao-cao/doc', { viec: 'hoi', ngay: kyBc }); await ve(); });
    $$('[data-ld]', g).forEach((n) => { n.onclick = (ev) => { ev.preventDefault(); hopLyDo(Number(n.dataset.ld), d.LY_DO); }; });
  };
  function hopLyDo(id, LY_DO, xong = ve) {
    hop(`<h2>Vì sao khách không mua?</h2><form id="fld"><div class="hang" style="gap:7px;margin-bottom:12px">${Object.entries(LY_DO).map(([m, t]) => `<label class="chon be"><input type="radio" name="lyDo" value="${m}" required><span>${t}</span></label>`).join('')}</div><label class="o"><span>Ghi thêm</span><input name="chu" placeholder="Ví dụ: bên kia rẻ hơn 400 nghìn"></label><div class="cuoi"><button type="button" class="nut" data-dong>Để sau</button><button class="nut chinh">Lưu lý do</button></div></form>`, (h) => { $('#fld', h).onsubmit = (ev) => { ev.preventDefault(); lam(ev.submitter, async () => { await goi('bao-cao/ly-do', { so: id, ...DM(ev.target) }); h.close(); await xong(); }, 'Đã lưu. Lý do này vào Báo cáo.'); }; });
  }
  return { hopLyDo, viecDon };
}
