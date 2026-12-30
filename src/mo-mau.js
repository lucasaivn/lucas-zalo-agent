// Mở cửa hàng mẫu ngay từ trang bot thật. Bản mẫu chạy riêng, có dữ liệu riêng, không đụng vào sổ khách và Zalo của bot này.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { GOC } from './cau-hinh.js';

export const CONG_MAU = 3897;
let con = null;
let dangMo = null;
process.on('exit', () => con?.kill());

const hoiMau = (cong) => fetch(`http://127.0.0.1:${cong}/api/chung`, { signal: AbortSignal.timeout(2000) }).then((r) => r.json()).then((j) => j.mau === true, () => false);

async function khoiDong(cong) {
  if (await hoiMau(cong)) return;
  const moi = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(GOC, 'thu', 'chay-mau-sale.js'), `--cong=${cong}`, '--khong-mo'], { cwd: GOC, stdio: 'ignore', windowsHide: true });
  con = moi;
  let dung = false;
  moi.once('error', () => { dung = true; });
  moi.once('exit', () => { dung = true; if (con === moi) con = null; });
  for (let i = 0; i < 60; i += 1) {
    await new Promise((r) => setTimeout(r, 500));
    if (await hoiMau(cong)) return;
    if (dung) break;
  }
  throw new Error('Chưa mở được cửa hàng mẫu. Bấm đúp file chay-mau-ban-hang.bat để xem lý do.');
}

/** Trả về cổng của trang mẫu khi trang đã sẵn sàng. Bấm nhiều lần thì chỉ mở một bản. */
export async function moMau(cong = CONG_MAU) {
  dangMo ??= khoiDong(cong).finally(() => { dangMo = null; });
  await dangMo;
  return { cong };
}
