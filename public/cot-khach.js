// Hồ sơ khách kiểu CRM ở cột bên phải Hộp thư: vừa chat vừa xem, sửa phân loại ngay tại chỗ.
const NHAN_SAN = ['Khách quen', 'Khách sỉ', 'Công trình', 'VIP'];
const tachNhan = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);
const oNgay = (t) => { if (!t) return ''; const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function themCotKhach({ $, $$, e, i, goi, lam, luc, ngay, chung, tien, tienGon, NHIET, DISC, nhanNhiet, vongDiem, nhanCho, hanChu, lamAI, chuaAI, nutAI, suaKhach, moBaoGia, hopLyDo }) {
  const o = () => $('#cot-k');
  const dangGo = () => { const c = o(); return Boolean(c && (c.querySelector('textarea')?.value || (c.contains(document.activeElement) && document.activeElement.matches('input,select,textarea')))); };

  /** Vẽ hồ sơ vào ô #cot-k. Đang gõ dở hoặc đang chọn thì để yên, khỏi mất chữ; epVe là vẽ lại sau khi chính mình vừa lưu. */
  async function ve(so, epVe = false) {
    if (!o() || (!epVe && dangGo())) return;
    const d = await goi(`khach/mot?so=${so}`);
    const c = o();
    if (!c || c.dataset.so !== String(so) || (!epVe && dangGo())) return;
    const k = d.khach;
    const p = k.pt;
    const { luong } = chung().cauHinh.crm;
    const nhan = tachNhan(k.nhan);
    const dong = (ten, v) => (v ? `<div><dt>${ten}</dt><dd>${v}</dd></div>` : '');
    const goiY = p.tinGoiY?.[0];
    c.innerHTML = `<div class="hang giua-hang" style="gap:6px">${nhanNhiet(k.nhietThat)}<span class="nhan m-xanh">${k.phanLoai}</span>${nhanCho(k)}${k.khongNhan ? '<span class="nhan m-do">Không nhận tin chung</span>' : ''}</div>
      <h3>Phân loại khách</h3>
      <div class="ck-chon"><label><span>Giai đoạn</span><select id="ck-gd">${luong.map((x) => `<option value="${e(x.ma)}" ${x.ma === k.giaiDoan ? 'selected' : ''}>${e(x.ten)}</option>`).join('')}</select></label>
        <label><span>Nóng lạnh</span><select id="ck-nhiet" ${k.loaiGiaiDoan === 'mo' ? '' : 'disabled title="Chỉ dùng cho khách đang theo"'}><option value="">${k.nhiet ? `Agent: ${NHIET[k.nhiet][0]}` : 'Agent chấm'}</option>${Object.entries(NHIET).map(([m, [t]]) => `<option value="${m}" ${k.nhietTay === m ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <div class="hang" style="gap:6px" role="group" aria-label="Nhãn khách">${[...new Set([...NHAN_SAN, ...nhan])].map((x) => `<button type="button" class="nut be ${nhan.includes(x) ? 'chinh' : ''}" aria-pressed="${nhan.includes(x)}" data-nhan="${e(x)}">${e(x)}</button>`).join('')}</div>
      ${k.deXuat ? `<div class="canh m-tim" style="margin-top:10px">${i('ai')}<div>Agent thấy nên chuyển sang <b>${e(luong.find((x) => x.ma === k.deXuat)?.ten)}</b>.<div class="hang" style="margin-top:7px;gap:6px"><button class="nut be chinh" id="ck-dx">Chuyển</button><button class="nut be" id="ck-bodx">Giữ nguyên</button></div></div></div>` : ''}
      <a class="ck-diem" href="#/khach/${k.so}">${vongDiem(k.diem)}<span><b>Điểm cơ hội</b><small class="mo">${k.diem === null ? 'Agent chưa chấm' : 'Bấm để xem vì sao'}</small></span></a>
      <h3 class="ck-dau">Đang trao đổi tới đâu<button class="nut be" id="ck-doc" ${k.dangDoc ? 'disabled' : chuaAI()}>${k.dangDoc ? 'Đang đọc' : 'Đọc lại'}</button></h3>
      ${p.tomTat ? `<p>${e(p.tomTat)}</p><p class="mo nho">Agent cập nhật ${luc(k.lucPhanTich)}</p>` : `<p class="mo">${k.dangDoc ? 'Agent đang đọc cuộc này.' : 'Agent chưa đọc khách này.'}</p>`}
      <div class="nen-lam"><b>Nên làm tiếp</b><p>${e(p.buocTiep || k.viecLuong)}</p></div>
      ${goiY ? `<div class="goi-y" style="margin-top:9px"><p>${e(goiY)}</p><button class="nut be chinh" id="ck-dua">Đưa vào ô nhắn</button></div>` : ''}
      <label class="o" style="margin-top:10px"><span>Hẹn liên hệ lại${k.han && !k.cho ? `: ${hanChu(k.han)}` : ''}</span><input type="date" id="ck-han" value="${oNgay(k.hanLai)}"></label>
      <button class="nut la" id="ck-bg" style="width:100%" ${chuaAI()}>${nutAI('Soạn báo giá')}</button>
      <h3 class="ck-dau">Thông tin<button class="nut be" id="ck-sua">Sửa</button></h3>
      <dl class="ck-tt">${dong('Điện thoại', e(k.sdt))}${dong('Nguồn', e(k.nguon))}${dong('Ngày sinh', k.ngaySinh ? e(k.ngaySinh.split('-').reverse().join('/')) : '')}${dong('Địa chỉ', e(k.diaChi))}${dong('Tính cách', p.disc && p.disc.nhom !== 'chua-ro' ? `${DISC[p.disc.nhom][0]} (${p.disc.nhom})` : '')}${dong('Báo giá chờ', k.giaTriMo ? tien(k.giaTriMo) : '')}${dong('Đã mua', k.daMua ? tienGon(k.daMua) : '')}${dong('Vào sổ', ngay(k.taoLuc))}</dl>
      <h3>Trao đổi bên ngoài Zalo</h3>
      <form id="ck-ghi"><textarea name="chu" rows="2" required placeholder="Vừa gọi, anh ấy hẹn thứ Bảy" aria-label="Nội dung trao đổi bên ngoài"></textarea><div class="ck-hai" style="margin-top:7px"><select name="loai" aria-label="Loại"><option value="goi">Gọi điện</option><option value="gap">Gặp trực tiếp</option><option value="ghi-chu">Ghi chú</option></select><button class="nut chinh">Lưu</button></div></form>
      <a class="nut" style="width:100%;margin-top:12px" href="#/khach/${k.so}">${i('nguoi')}Mở hồ sơ đầy đủ</a>`;

    const luu = (n, than, chu) => lam(n, async () => { await goi('khach', { so, ...than }); await ve(so, true); }, chu);
    const chuyen = async (n, ma) => { await luu(n, { giaiDoan: ma }, 'Đã chuyển giai đoạn.'); if (luong.find((x) => x.ma === ma)?.loai === 'thua') hopLyDo(so, (await goi('bao-cao?ngay=1')).LY_DO, () => ve(so, true)); };
    $('#ck-gd').onchange = (ev) => chuyen(ev.target, ev.target.value);
    $('#ck-nhiet').onchange = (ev) => luu(ev.target, { nhietTay: ev.target.value }, 'Đã lưu.');
    $('#ck-han').onchange = (ev) => luu(ev.target, { hanLai: ev.target.value }, ev.target.value ? 'Đã hẹn.' : 'Đã bỏ hẹn.');
    $$('[data-nhan]', c).forEach((n) => { n.onclick = () => luu(n, { nhan: (nhan.includes(n.dataset.nhan) ? nhan.filter((x) => x !== n.dataset.nhan) : [...nhan, n.dataset.nhan]).join(', ') }); });
    if (k.deXuat) { $('#ck-dx').onclick = (ev) => chuyen(ev.currentTarget, k.deXuat); $('#ck-bodx').onclick = (ev) => luu(ev.currentTarget, { boDeXuat: true }); }
    $('#ck-doc').onclick = (ev) => lamAI(ev.currentTarget, 'Đang đọc', async () => { await goi('khach/phan-tich', { so }); await ve(so, true); }, 'Agent đã đọc xong.');
    if (goiY) $('#ck-dua').onclick = () => { const t = $('#go textarea'); t.value = goiY; $('.thu').classList.remove('mo-tt'); t.focus(); };
    $('#ck-bg').onclick = (ev) => lamAI(ev.currentTarget, 'Đang chọn hàng', async () => { const b = await goi('bao-gia/ai', { khach: so }); await moBaoGia(b.so, b.canHoi); });
    $('#ck-sua').onclick = () => suaKhach(k, () => ve(so, true));
    $('#ck-ghi').onsubmit = (ev) => { ev.preventDefault(); const f = ev.target; lam(ev.submitter, async () => { await goi('khach/ghi', { so, loai: f.loai.value, chu: f.chu.value }); f.reset(); await ve(so, true); }, 'Đã lưu. Agent sẽ đọc lại khách này.'); };
  }
  return { ve: (so, ep) => ve(so, ep).catch(() => { const c = o(); if (c && !c.innerHTML) c.innerHTML = '<p class="mo">Chưa đọc được hồ sơ khách.</p>'; }) };
}
