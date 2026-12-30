// Các đồ thị nhỏ vẽ bằng SVG, không dùng thư viện. Mỗi phần có chữ khi rê chuột (data-meo).
const an = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const ro = (n) => Math.round(n * 10) / 10;
export const MAU = { la: '#49c792', cam: '#ffae42', do: '#ff6a5c', xam: '#77708a', xanh: '#5b9bff', hong: '#ff7eb6', tim: '#a884ff' };

export function gon(cot, rong = 92, cao = 34) {
  if (!cot.some(Boolean)) return '';
  const max = Math.max(...cot);
  const p = cot.map((v, i) => [ro((i / Math.max(1, cot.length - 1)) * rong), ro(cao - 2 - (v / max) * (cao - 5))]);
  return `<svg width="${rong}" height="${cao}" viewBox="0 0 ${rong} ${cao}" aria-hidden="true"><path d="M${p.map((x) => x.join(' ')).join('L')}" fill="none" stroke="var(--chinh)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
/** Mốc trục tròn số, dễ đọc. */
function truc(max) {
  if (max <= 4) return [0, 1, 2, 3, 4].filter((x) => x <= Math.max(2, Math.ceil(max)));
  const b = 10 ** Math.floor(Math.log10(max / 3));
  const buoc = [1, 2, 2.5, 5, 10].map((x) => x * b).find((x) => max / x <= 4);
  return Array.from({ length: Math.ceil(max / buoc) + 1 }, (_, i) => i * buoc);
}
const nhanDuoi = (nhan, x, cao, rong) => { const cach = Math.ceil(nhan.length / Math.max(3, Math.min(16, Math.floor(rong / 46)))); return nhan.map((n, i) => (i % cach ? '' : `<text x="${ro(x(i))}" y="${cao - 3}" text-anchor="middle">${an(n)}</text>`)).join(''); };

/** Cột chồng: lop = [{ten, mau, cot}] */
export function cotChong(nhan, lop, donVi, { rong = 620, cao = 300 } = {}) {
  const tong = nhan.map((_, i) => lop.reduce((s, l) => s + l.cot[i], 0));
  const muc = truc(Math.max(...tong, 1));
  const [trai, day] = [34, cao - 24];
  const y = (v) => day - (v / muc.at(-1)) * (day - 10);
  const o = (rong - trai) / nhan.length;
  const w = Math.min(26, o * 0.62);
  return `<svg class="dt" viewBox="0 0 ${rong} ${cao}" role="img" aria-label="${an(lop.map((l) => `${l.ten}: ${l.cot.reduce((s, x) => s + x, 0)}`).join(', '))}">${muc.map((m) => `<line class="ke" x1="${trai}" x2="${rong}" y1="${ro(y(m))}" y2="${ro(y(m))}"/><text x="${trai - 8}" y="${ro(y(m)) + 4}" text-anchor="end">${m}</text>`).join('')}
    ${nhan.map((n, i) => { let nen = 0; const x = trai + o * i + (o - w) / 2; return `<g data-meo="${an(`${n}\n${lop.filter((l) => l.cot[i]).map((l) => `${l.ten}: ${l.cot[i]} ${donVi}`).join('\n') || 'Không có'}`)}"><rect x="${ro(trai + o * i)}" y="10" width="${ro(o)}" height="${day - 10}" fill="transparent"/>${lop.map((l) => { if (!l.cot[i]) return ''; const h = y(nen) - y(nen + l.cot[i]); const r = `<rect x="${ro(x)}" y="${ro(y(nen + l.cot[i]))}" width="${ro(w)}" height="${ro(Math.max(2, h - 2))}" rx="${Math.min(5, w / 3)}" fill="${l.mau}"/>`; nen += l.cot[i]; return r; }).join('')}</g>`; }).join('')}${nhanDuoi(nhan, (i) => trai + o * (i + 0.5), cao, rong)}</svg>`;
}
const cung = (cx, cy, r, a, b) => { const p = (g) => [ro(cx + r * Math.cos(g)), ro(cy + r * Math.sin(g))]; const [x1, y1] = p(a); const [x2, y2] = p(b); return `M${x1} ${y1}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${x2} ${y2}`; };
function vongCung(phan, cx, cy, r, day, tu, het) {
  const tong = phan.reduce((s, p) => s + p.n, 0);
  if (!tong) return `<path d="${cung(cx, cy, r, tu, het - 0.001)}" fill="none" stroke="${MAU.xam}" stroke-opacity=".45" stroke-width="${day}"/>`;
  const ho = phan.filter((p) => p.n).length > 1 ? 0.028 : 0;
  let a = tu;
  return phan.filter((p) => p.n).map((p) => { const b = a + ((het - tu) * p.n) / tong; const d = cung(cx, cy, r, a + ho / 2, Math.max(a + ho / 2 + 0.01, Math.min(b - ho / 2, het - 0.001))); a = b; return `<path d="${d}" fill="none" stroke="${p.mau}" stroke-width="${day}" data-meo="${an(`${p.ten}: ${p.n}`)}"/>`; }).join('');
}
export const nuaVong = (phan, so, chu) => `<svg class="dt" viewBox="0 0 240 134" role="img" aria-label="${an(`${so} ${chu}`)}" style="max-width:300px;margin:0 auto">${vongCung(phan, 120, 112, 88, 32, Math.PI, 2 * Math.PI)}<text class="giua" x="120" y="104" text-anchor="middle" style="font-size:${String(so).length > 4 ? 21 : 36}px">${an(so)}</text><text x="120" y="126" text-anchor="middle" style="font-size:13.5px">${an(chu)}</text></svg>`;
export const vong = (phan, so, chu) => `<svg class="dt" viewBox="0 0 220 220" role="img" aria-label="${an(phan.map((p) => `${p.ten}: ${p.n}`).join(', '))}" style="max-width:220px;margin:0 auto">${vongCung(phan, 110, 110, 88, 32, -Math.PI / 2, 1.5 * Math.PI)}<text class="giua" x="110" y="115" text-anchor="middle" style="font-size:36px">${an(so)}</text><text x="110" y="138" text-anchor="middle" style="font-size:13.5px">${an(chu)}</text></svg>`;

/** Đường có tô nền: lop = [{ten, mau, cot}], chu đổi số thành chữ. */
export function duong(nhan, lop, chu, { rong = 620, cao = 290 } = {}) {
  const max = Math.max(...lop.flatMap((l) => l.cot), 1);
  const muc = truc(max);
  const [trai, day] = [58, cao - 24];
  const y = (v) => day - (v / muc.at(-1)) * (day - 10);
  const x = (i) => trai + ((rong - trai - 12) * i) / Math.max(1, nhan.length - 1);
  return `<svg class="dt" viewBox="0 0 ${rong} ${cao}" role="img" aria-label="${an(lop.map((l) => `${l.ten}: ${chu(l.cot.reduce((s, v) => s + v, 0))}`).join(', '))}">${muc.map((m) => `<line class="ke" x1="${trai}" x2="${rong}" y1="${ro(y(m))}" y2="${ro(y(m))}"/><text x="${trai - 8}" y="${ro(y(m)) + 4}" text-anchor="end">${an(chu(m))}</text>`).join('')}
    ${lop.map((l) => { const d = l.cot.map((v, i) => `${ro(x(i))} ${ro(y(v))}`).join('L'); return `<path d="M${ro(x(0))} ${day}L${d}L${ro(x(nhan.length - 1))} ${day}Z" fill="${l.mau}" fill-opacity=".2"/><path d="M${d}" fill="none" stroke="${l.mau}" stroke-width="2.6" stroke-linejoin="round"/>`; }).join('')}
    ${nhan.map((n, i) => `<rect x="${ro(x(i) - (rong - trai) / nhan.length / 2)}" y="10" width="${ro((rong - trai) / nhan.length)}" height="${day - 10}" fill="transparent" data-meo="${an(`${n}\n${lop.map((l) => `${l.ten}: ${chu(l.cot[i])}`).join('\n')}`)}"/>`).join('')}${nhanDuoi(nhan, x, cao, rong)}</svg>`;
}
/** Chữ hiện theo chuột cho mọi phần tử có data-meo. */
export function batMeo() {
  const m = Object.assign(document.createElement('div'), { id: 'meo', hidden: true });
  document.body.append(m);
  document.addEventListener('pointermove', (ev) => {
    const o = ev.target.closest?.('[data-meo]');
    m.hidden = !o;
    if (!o) return;
    if (m.textContent !== o.dataset.meo) m.textContent = o.dataset.meo;
    m.style.left = `${Math.min(ev.clientX + 14, innerWidth - m.offsetWidth - 10)}px`;
    m.style.top = `${Math.min(ev.clientY + 14, innerHeight - m.offsetHeight - 10)}px`;
  });
}
