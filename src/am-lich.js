// Đổi ngày dương sang ngày âm theo thuật toán của Hồ Ngọc Đức, múi giờ Việt Nam. Dùng cho Tết và Trung thu.
const TZ = 7;
const { floor, sin, PI } = Math;

export function soNgay(d, m, y) {
  const a = floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + floor((153 * mm + 2) / 5) + 365 * yy + floor(yy / 4) - floor(yy / 100) + floor(yy / 400) - 32045;
}
function trangMoi(k) {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  const jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C = (0.1734 - 0.000393 * T) * sin(M * dr) + 0.0021 * sin(2 * dr * M);
  C = C - 0.4068 * sin(Mp * dr) + 0.0161 * sin(dr * 2 * Mp) - 0.0004 * sin(dr * 3 * Mp);
  C = C + 0.0104 * sin(dr * 2 * F) - 0.0051 * sin(dr * (M + Mp)) - 0.0074 * sin(dr * (M - Mp)) + 0.0004 * sin(dr * (2 * F + M));
  C = C - 0.0004 * sin(dr * (2 * F - M)) - 0.0006 * sin(dr * (2 * F + Mp)) + 0.001 * sin(dr * (2 * F - Mp)) + 0.0005 * sin(dr * (2 * Mp + M));
  const lech = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return floor(jd + C - lech + 0.5 + TZ / 24);
}
function matTroi(jdn) {
  const T = (jdn - 2451545.5 - TZ / 24) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  const DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * sin(dr * M) + (0.019993 - 0.000101 * T) * sin(dr * 2 * M) + 0.00029 * sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L -= PI * 2 * floor(L / (PI * 2));
  return floor((L / PI) * 6);
}
function thang11(y) {
  const k = floor((soNgay(31, 12, y) - 2415021) / 29.530588853);
  const nm = trangMoi(k);
  return matTroi(nm) >= 9 ? trangMoi(k - 1) : nm;
}
function thangNhuan(a11) {
  const k = floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let i = 1;
  let cung = matTroi(trangMoi(k + i));
  let truoc;
  do { truoc = cung; i += 1; cung = matTroi(trangMoi(k + i)); } while (cung !== truoc && i < 14);
  return i - 1;
}
/** Trả về {ngay, thang, nhuan} âm lịch của một ngày dương. */
export function amLich(d) {
  const [dd, mm, yy] = [d.getDate(), d.getMonth() + 1, d.getFullYear()];
  const n = soNgay(dd, mm, yy);
  const k = floor((n - 2415021.076998695) / 29.530588853);
  let dau = trangMoi(k + 1);
  if (dau > n) dau = trangMoi(k);
  let a11 = thang11(yy);
  let b11 = a11;
  if (a11 >= dau) a11 = thang11(yy - 1); else b11 = thang11(yy + 1);
  const lech = floor((dau - a11) / 29);
  let thang = lech + 11;
  let nhuan = false;
  if (b11 - a11 > 365) {
    const o = thangNhuan(a11);
    if (lech >= o) { thang = lech + 10; nhuan = lech === o; }
  }
  if (thang > 12) thang -= 12;
  return { ngay: n - dau + 1, thang, nhuan };
}
