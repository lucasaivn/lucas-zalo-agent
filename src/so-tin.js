// Sổ tin: mọi tin nhắn, cuộc trò chuyện, liên hệ nằm trong một file SQLite trên máy bạn.
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { DU_LIEU } from './cau-hinh.js';

export const db = new DatabaseSync(path.join(DU_LIEU, 'so-tin.db'));
db.exec(`
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS cuoc (
  id TEXT PRIMARY KEY, loai TEXT NOT NULL, ten TEXT NOT NULL DEFAULT '', anh TEXT DEFAULT '',
  cheDo TEXT, nghiDen INTEGER DEFAULT 0, soNguoi INTEGER DEFAULT 0, chuaDoc INTEGER DEFAULT 0,
  tinCuoi TEXT DEFAULT '', luc INTEGER DEFAULT 0, thuMuc TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS tin (
  so INTEGER PRIMARY KEY, cuoc TEXT NOT NULL, maTin TEXT, nguoi TEXT NOT NULL, ten TEXT DEFAULT '',
  vai TEXT NOT NULL, loai TEXT NOT NULL DEFAULT 'chu', chu TEXT NOT NULL DEFAULT '', duongDan TEXT DEFAULT '', luc INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS tin_ma ON tin(cuoc, maTin) WHERE maTin IS NOT NULL;
CREATE INDEX IF NOT EXISTS tin_cuoc ON tin(cuoc, so);
CREATE INDEX IF NOT EXISTS tin_luc ON tin(luc);
CREATE TABLE IF NOT EXISTS lienHe (
  id TEXT PRIMARY KEY, ten TEXT DEFAULT '', anh TEXT DEFAULT '', ghiChu TEXT DEFAULT '', nhan TEXT DEFAULT '',
  soTin INTEGER DEFAULT 0, dau INTEGER, cuoi INTEGER);
CREATE TABLE IF NOT EXISTS luot (
  so INTEGER PRIMARY KEY, luc INTEGER, cuoc TEXT, hoi TEXT, tra TEXT, nguon TEXT DEFAULT '[]',
  ai TEXT, ms INTEGER, loi TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS hen (
  so INTEGER PRIMARY KEY, cuoc TEXT NOT NULL, kieu TEXT NOT NULL, noiDung TEXT NOT NULL, gio TEXT NOT NULL,
  ngay TEXT NOT NULL DEFAULT 'moi-ngay', bat INTEGER DEFAULT 1, lanCuoi TEXT DEFAULT '', ketQua TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS hoSo (
  cuoc TEXT PRIMARY KEY, duLieu TEXT NOT NULL DEFAULT '{}', chuDan TEXT DEFAULT '', ghiNho TEXT DEFAULT '[]',
  denTin INTEGER DEFAULT 0, luc INTEGER DEFAULT 0, daHoiChu INTEGER DEFAULT 0, daDocCu INTEGER DEFAULT 0, loi TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS thanhVien (cuoc TEXT, id TEXT, ten TEXT, luc INTEGER, PRIMARY KEY(cuoc, id));
CREATE TABLE IF NOT EXISTS taiLieu (
  so INTEGER PRIMARY KEY, cuoc TEXT NOT NULL, maTin TEXT, ten TEXT NOT NULL, nguoi TEXT DEFAULT '', chu TEXT DEFAULT '',
  trang TEXT NOT NULL DEFAULT 'dang-doc', loi TEXT DEFAULT '', luc INTEGER);
CREATE UNIQUE INDEX IF NOT EXISTS taiLieu_ma ON taiLieu(cuoc, maTin);
CREATE TABLE IF NOT EXISTS canHoi (
  so INTEGER PRIMARY KEY, cuoc TEXT NOT NULL, nguoi TEXT DEFAULT '', tenNguoi TEXT DEFAULT '', hoi TEXT NOT NULL, luc INTEGER,
  trang TEXT NOT NULL DEFAULT 'cho', traLoi TEXT DEFAULT '', lucTra INTEGER, maTinBao TEXT);
CREATE TABLE IF NOT EXISTS suKien (so INTEGER PRIMARY KEY, luc INTEGER, muc TEXT, chu TEXT);
`);

// Sổ tạo từ bản cũ chưa có các cột này.
for (const [cot, kieu] of [['tag', "TEXT DEFAULT '[]'"], ['nguoiTao', "TEXT DEFAULT ''"]]) {
  if (!db.prepare('PRAGMA table_info(hen)').all().some((c) => c.name === cot)) db.exec(`ALTER TABLE hen ADD COLUMN ${cot} ${kieu}`);
}

const nho = new Map();
const cau = (sql) => {
  if (!nho.has(sql)) nho.set(sql, db.prepare(sql));
  return nho.get(sql);
};
export const lay = (sql, ...t) => cau(sql).get(...t);
export const dsach = (sql, ...t) => cau(sql).all(...t);
export const chay = (sql, ...t) => cau(sql).run(...t);

export function coCuoc({ id, loai, ten = '', anh = '' }) {
  chay(`INSERT INTO cuoc(id,loai,ten,anh) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET
    ten=CASE WHEN excluded.ten<>'' THEN excluded.ten ELSE ten END,
    anh=CASE WHEN excluded.anh<>'' THEN excluded.anh ELSE anh END`, id, loai, ten, anh);
  return lay('SELECT * FROM cuoc WHERE id=?', id);
}

/** Ghi một tin. Trả về false nếu tin này đã có trong sổ (Zalo đôi khi gửi lặp). */
export function ghiTin({ cuoc, maTin = null, nguoi, ten = '', vai, loai = 'chu', chu = '', duongDan = '', luc = Date.now(), cu = false }) {
  const kq = chay('INSERT OR IGNORE INTO tin(cuoc,maTin,nguoi,ten,vai,loai,chu,duongDan,luc) VALUES(?,?,?,?,?,?,?,?,?)',
    cuoc, maTin, nguoi, ten, vai, loai, chu, duongDan, luc);
  if (!kq.changes) return false;
  chay('UPDATE cuoc SET tinCuoi=CASE WHEN ?>=luc THEN ? ELSE tinCuoi END, luc=MAX(luc,?), chuaDoc=chuaDoc+? WHERE id=?',
    luc, chu.slice(0, 160), luc, vai === 'khach' && !cu ? 1 : 0, cuoc);
  if (vai === 'khach' && cuoc !== 'web') {
    chay(`INSERT INTO lienHe(id,ten,soTin,dau,cuoi) VALUES(?,?,1,?,?) ON CONFLICT(id) DO UPDATE SET
      ten=CASE WHEN excluded.ten<>'' THEN excluded.ten ELSE ten END, soTin=soTin+1, dau=MIN(dau,excluded.dau), cuoi=MAX(cuoi,excluded.cuoi)`, nguoi, ten, luc, luc);
  }
  return Number(kq.lastInsertRowid);
}

export const tinGanNhat = (cuoc, n) => dsach('SELECT * FROM tin WHERE cuoc=? ORDER BY luc DESC, so DESC LIMIT ?', cuoc, n).reverse();

let nghe = () => {};
export const khiCoThayDoi = (f) => { nghe = f; };
export const phat = (loai, dl = {}) => nghe(loai, dl);

export function suKien(muc, chu) {
  chay('INSERT INTO suKien(luc,muc,chu) VALUES(?,?,?)', Date.now(), muc, String(chu).slice(0, 500));
  chay('DELETE FROM suKien WHERE so <= (SELECT MAX(so) FROM suKien) - 500');
  console.log(`[${new Date().toLocaleTimeString('vi-VN')}] ${chu}`);
  phat('su-kien');
}
