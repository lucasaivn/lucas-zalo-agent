// Mã QR chuyển khoản theo chuẩn VietQR, tạo ngay trên máy: số tài khoản và số tiền không gửi cho dịch vụ nào.
import zlib from 'node:zlib';
import { boDau } from './bo-nao.js';

export const NGAN_HANG = {
  970436: 'Vietcombank', 970415: 'VietinBank', 970418: 'BIDV', 970405: 'Agribank', 970407: 'Techcombank', 970422: 'MB Bank', 970416: 'ACB', 970432: 'VPBank', 970423: 'TPBank',
  970403: 'Sacombank', 970437: 'HDBank', 970441: 'VIB', 970443: 'SHB', 970426: 'MSB', 970448: 'OCB', 970440: 'SeABank', 970449: 'LPBank', 970431: 'Eximbank',
  ...(process.env.BOT_MAU === '1' ? { 999999: 'Ngân hàng mẫu (quét không trả được tiền)' } : {}),
};

const truong = (ma, gt) => `${ma}${String(gt.length).padStart(2, '0')}${gt}`;
export function crc16(s) {
  let c = 0xffff;
  for (const k of Buffer.from(s)) { c ^= k << 8; for (let i = 0; i < 8; i += 1) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; }
  return c.toString(16).toUpperCase().padStart(4, '0');
}
export const noiDungCk = (s) => boDau(s).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 25);
/** Chuỗi VietQR chuyển tới tài khoản, điền sẵn số tiền và nội dung. */
export function chuoiVietQR({ nganHang, soTk, soTien, noiDung }) {
  if (!NGAN_HANG[nganHang]) throw new Error('Ngân hàng không có trong danh sách.');
  if (!/^[A-Z0-9]{4,19}$/i.test(soTk)) throw new Error('Số tài khoản không đúng.');
  if (!(Number.isInteger(soTien) && soTien > 0 && soTien < 1e10)) throw new Error('Số tiền không đúng.');
  const s = truong('00', '01') + truong('01', '12') + truong('38', truong('00', 'A000000727') + truong('01', truong('00', String(nganHang)) + truong('01', soTk)) + truong('02', 'QRIBFTTA'))
    + truong('53', '704') + truong('54', String(soTien)) + truong('58', 'VN') + truong('62', truong('08', noiDungCk(noiDung))) + '6304';
  return s + crc16(s);
}

/* ---- vẽ mã QR: kiểu byte, mức sửa lỗi M, cỡ 1 tới 10 ---- */
const KHOI = [null, [10, [16]], [16, [28]], [26, [44]], [18, [32, 32]], [24, [43, 43]], [16, [27, 27, 27, 27]], [18, [31, 31, 31, 31]], [22, [38, 38, 39, 39]], [22, [36, 36, 36, 37, 37]], [26, [43, 43, 43, 43, 44]]];
const CANH = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const PHIEN = { 7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3 };
const MU = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i += 1) { MU[i] = x; MU[i + 255] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const nhan = (a, b) => (a && b ? MU[LOG[a] + LOG[b]] : 0);
function suaLoi(dl, n) {
  let g = [1];
  for (let i = 0; i < n; i += 1) { const m = Array(g.length + 1).fill(0); g.forEach((h, j) => { m[j] ^= h; m[j + 1] ^= nhan(h, MU[i]); }); g = m; }
  const du = [...dl, ...Array(n).fill(0)];
  for (let i = 0; i < dl.length; i += 1) { const h = du[i]; if (h) g.forEach((v, j) => { du[i + j] ^= nhan(v, h); }); }
  return du.slice(dl.length);
}
const MAT_NA = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0, (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0];

function diemXau(m) {
  const n = m.length;
  let d = 0;
  let den = 0;
  for (const lay of [(a, b) => m[a][b], (a, b) => m[b][a]]) {
    for (let a = 0; a < n; a += 1) {
      let dai = 1;
      let chuoi = '';
      for (let b = 0; b < n; b += 1) {
        chuoi += lay(a, b) ? '1' : '0';
        if (b && lay(a, b) === lay(a, b - 1)) { dai += 1; if (dai === 5) d += 3; else if (dai > 5) d += 1; } else dai = 1;
      }
      for (let i = 0; i + 11 <= n; i += 1) { const s = chuoi.slice(i, i + 11); if (s === '10111010000' || s === '00001011101') d += 40; }
    }
  }
  for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) { if (m[r][c]) den += 1; if (r && c && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) d += 3; }
  return d + Math.floor(Math.abs((den * 100) / (n * n) - 50) / 5) * 10;
}

/** Trả về bảng ô đen (true) và trắng (false). */
export function bangQR(chu) {
  const b = Buffer.from(chu, 'utf8');
  let v = 1;
  const sucChua = (k) => KHOI[k][1].reduce((s, x) => s + x, 0);
  while (v <= 10 && b.length + (v > 9 ? 3 : 2) > sucChua(v)) v += 1;
  if (v > 10) throw new Error('Nội dung quá dài cho mã QR.');
  const [soEc, khoi] = KHOI[v];
  const tong = sucChua(v);
  let bit = '0100' + b.length.toString(2).padStart(v > 9 ? 16 : 8, '0') + [...b].map((x) => x.toString(2).padStart(8, '0')).join('');
  bit += '0'.repeat(Math.min(4, tong * 8 - bit.length));
  bit += '0'.repeat((8 - (bit.length % 8)) % 8);
  const dl = bit.match(/.{8}/g).map((x) => parseInt(x, 2));
  for (let i = 0; dl.length < tong; i += 1) dl.push(i % 2 ? 0x11 : 0xec);
  let vt = 0;
  const cac = khoi.map((n) => { const d = dl.slice(vt, vt + n); vt += n; return { d, e: suaLoi(d, soEc) }; });
  const ma = [];
  for (let i = 0; i < Math.max(...khoi); i += 1) for (const k of cac) if (i < k.d.length) ma.push(k.d[i]);
  for (let i = 0; i < soEc; i += 1) for (const k of cac) ma.push(k.e[i]);

  const n = 17 + 4 * v;
  const goc = Array.from({ length: n }, () => Array(n).fill(false));
  const khoa = Array.from({ length: n }, () => Array(n).fill(false));
  const dat = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) { goc[r][c] = x; khoa[r][c] = true; } };
  for (let i = 0; i < n; i += 1) { dat(6, i, i % 2 === 0); dat(i, 6, i % 2 === 0); }
  for (const [r0, c0] of [[3, 3], [3, n - 4], [n - 4, 3]]) for (let r = -4; r <= 4; r += 1) for (let c = -4; c <= 4; c += 1) { const x = Math.max(Math.abs(r), Math.abs(c)); dat(r0 + r, c0 + c, x !== 2 && x !== 4); }
  for (const r0 of CANH[v]) for (const c0 of CANH[v]) {
    if ((r0 === 6 && c0 === 6) || (r0 === 6 && c0 === n - 7) || (r0 === n - 7 && c0 === 6)) continue;
    for (let r = -2; r <= 2; r += 1) for (let c = -2; c <= 2; c += 1) dat(r0 + r, c0 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  }
  if (PHIEN[v]) for (let i = 0; i < 18; i += 1) { const x = ((PHIEN[v] >> i) & 1) === 1; const a = n - 11 + (i % 3); const c = Math.floor(i / 3); dat(a, c, x); dat(c, a, x); }
  const dinhDang = (g, mn) => {
    let du = mn; // mức M có hai bit đầu là 00
    for (let i = 0; i < 10; i += 1) du = (du << 1) ^ ((du >> 9) * 0x537);
    const f = ((mn << 10) | du) ^ 0x5412;
    const x = (i) => ((f >> i) & 1) === 1;
    const d = (r, c, gt) => { g[r][c] = gt; khoa[r][c] = true; };
    for (let i = 0; i <= 5; i += 1) d(i, 8, x(i));
    d(7, 8, x(6)); d(8, 8, x(7)); d(8, 7, x(8));
    for (let i = 9; i < 15; i += 1) d(8, 14 - i, x(i));
    for (let i = 0; i < 8; i += 1) d(8, n - 1 - i, x(i));
    for (let i = 8; i < 15; i += 1) d(n - 15 + i, 8, x(i));
    d(n - 8, 8, true);
  };
  dinhDang(goc, 0);
  let i = 0;
  for (let phai = n - 1; phai >= 1; phai -= 2) {
    if (phai === 6) phai = 5;
    for (let k = 0; k < n; k += 1) for (let j = 0; j < 2; j += 1) {
      const c = phai - j;
      const r = ((phai + 1) & 2) === 0 ? n - 1 - k : k;
      if (!khoa[r][c] && i < ma.length * 8) { goc[r][c] = ((ma[i >> 3] >> (7 - (i & 7))) & 1) === 1; i += 1; }
    }
  }
  let tot = null;
  for (let mn = 0; mn < 8; mn += 1) {
    const g = goc.map((h, r) => h.map((x, c) => (khoa[r][c] ? x : x !== MAT_NA[mn](r, c))));
    dinhDang(g, mn);
    const d = diemXau(g);
    if (!tot || d < tot.d) tot = { d, g };
  }
  return tot.g;
}

/** Ảnh PNG đen trắng của mã QR. */
export function pngQR(chu, o = 12) {
  const m = bangQR(chu);
  const le = 4;
  const canh = (m.length + le * 2) * o;
  const dong = [];
  for (let y = 0; y < canh; y += 1) {
    const h = Buffer.alloc(canh + 1, 255);
    h[0] = 0;
    const r = Math.floor(y / o) - le;
    if (m[r]) for (let x = 0; x < canh; x += 1) if (m[r][Math.floor(x / o) - le]) h[x + 1] = 0;
    dong.push(h);
  }
  const khoi = (loai, d) => { const t = Buffer.concat([Buffer.from(loai), d]); const ra = Buffer.alloc(d.length + 12); ra.writeUInt32BE(d.length, 0); t.copy(ra, 4); ra.writeUInt32BE(zlib.crc32(t), d.length + 8); return ra; };
  const dau = Buffer.alloc(13);
  dau.writeUInt32BE(canh, 0); dau.writeUInt32BE(canh, 4); dau[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), khoi('IHDR', dau), khoi('IDAT', zlib.deflateSync(Buffer.concat(dong))), khoi('IEND', Buffer.alloc(0))]);
}
