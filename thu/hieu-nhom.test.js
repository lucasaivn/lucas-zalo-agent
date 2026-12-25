// Kiểm tra phần hiểu nhóm: hồ sơ, file, nhắc việc, hỏi chủ. Không cần Zalo, không gọi AI thật.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, beforeEach, test } from 'node:test';
import zlib from 'node:zlib';

const TAM = fs.mkdtempSync(path.join(os.tmpdir(), 'bot-zalo-hn-'));
process.env.BOT_DU_LIEU = path.join(TAM, 'data');
process.env.BOT_GOM_TIN = '30';
const KHO = path.join(TAM, 'kho');
fs.mkdirSync(path.join(KHO, 'San-pham'), { recursive: true });
fs.writeFileSync(path.join(KHO, 'San-pham', 'Gia.md'), '# Bảng giá\nPhòng đôi 750.000đ.');

const { luuCauHinh } = await import('../src/cau-hinh.js');
const { db, chay, coCuoc, dsach, ghiTin, lay } = await import('../src/so-tin.js');
const { ngayMay } = await import('../src/bo-nao.js');
const { datAiGiaLap, docJson } = await import('../src/ai.js');
const { datGuiGiaLap } = await import('../src/gui.js');
const { capNhatHoSo, layHoSo } = await import('../src/ho-so.js');
const { tenLap, thucHien } = await import('../src/hanh-dong.js');
const { datTaiGiaLap, docLaiTep, nhanTep, rutChu } = await import('../src/tai-lieu.js');
const { datTinCuGiaLap, docTraLoi, lamQuen, nhanTin } = await import('../src/tro-ly.js');
const { chayHen, loGio } = await import('../src/hen-gio.js');
after(() => { db.close(); fs.rmSync(TAM, { recursive: true, force: true }); });

let hoi = [];
let gui = [];
let soMa = 0;
let traAI = () => '{"tra_loi":"Dạ.","hanh_dong":[]}';
let tinCu = [];
datAiGiaLap(async (p) => { hoi.push(p); return traAI(p); });
datGuiGiaLap(async (c, chu, goc, nhac) => { gui.push({ cuoc: c.id, chu, nhac }); soMa += 1; return `bot-${soMa}`; });
datTinCuGiaLap({ docTinCu: async () => tinCu, layThanhVien: async () => 0 });
const cho = (ms = 200) => new Promise((r) => setTimeout(r, ms));
const tin = (them) => { soMa += 1; return { cuoc: 'g1', maTin: `m-${soMa}`, nguoi: 'u1', ten: 'An', cuaMinh: false, loai: 'chu', chu: 'chào', cauHoi: them.chu || 'chào', nhacBot: false, luc: Date.now(), ...them }; };
const nap = (id, nguoi, ten, chu, luc = Date.now() - 3600000) => { soMa += 1; ghiTin({ cuoc: id, maTin: `n-${soMa}`, nguoi, ten, vai: 'khach', chu, luc }); };
const mai = ngayMay(new Date(Date.now() + 86400000));
const json = (tra, viec = []) => JSON.stringify({ tra_loi: tra, hanh_dong: viec });

beforeEach(() => {
  for (const b of ['tin', 'cuoc', 'lienHe', 'luot', 'hen', 'hoSo', 'thanhVien', 'taiLieu', 'canHoi']) db.exec(`DELETE FROM ${b}`);
  hoi = []; gui = []; tinCu = [];
  traAI = () => json('Dạ.');
  luuCauHinh({ bot: { bat: true, cheDoNhom: 'tag', cheDoRieng: 'luon', chuId: 'chu', noiTiep: 0, hieuNhom: 'tra-loi', docTep: true, toiDaMoi10Phut: 50 }, boNao: { duongDan: KHO, thuMuc: ['*'], ghiHoiThoai: true } });
  coCuoc({ id: 'g1', loai: 'nhom', ten: 'Nhóm Kho' });
  coCuoc({ id: 'g2', loai: 'nhom', ten: 'Nhóm Khách' });
  coCuoc({ id: 'chu', loai: 'rieng', ten: 'Chủ' });
  coCuoc({ id: 'u1', loai: 'rieng', ten: 'An' });
  for (const id of ['g1', 'g2']) { layHoSo(id); chay('UPDATE hoSo SET daDocCu=1 WHERE cuoc=?', id); }
});

/* ---- file ---- */
function zip(tep) {
  const than = [];
  const muc = [];
  let o = 0;
  for (const [ten, chu] of Object.entries(tep)) {
    const n = Buffer.from(ten);
    const d = Buffer.from(chu);
    const nen = zlib.deflateRawSync(d);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(8, 8); h.writeUInt32LE(nen.length, 18); h.writeUInt32LE(d.length, 22); h.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(nen.length, 20); c.writeUInt32LE(d.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(o, 42);
    than.push(h, n, nen);
    muc.push(c, n);
    o += 30 + n.length + nen.length;
  }
  const m = Buffer.concat(muc);
  const e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(Object.keys(tep).length, 10); e.writeUInt32LE(m.length, 12); e.writeUInt32LE(o, 16);
  return Buffer.concat([...than, m, e]);
}
const quanHe = (ds) => `<Relationships>${ds.map(([i, t]) => `<Relationship Id="${i}" Type="x" Target="${t}"/>`).join('')}</Relationships>`;
const word = (doan) => zip({ 'word/document.xml': `<w:document><w:body>${doan}</w:body></w:document>` });
const p = (chu, kieu = '') => `<w:p>${kieu && `<w:pPr><w:pStyle w:val="${kieu}"/></w:pPr>`}<w:r><w:t>${chu}</w:t></w:r></w:p>`;

test('đọc Word: đề mục, bảng, ký tự đặc biệt', async () => {
  const chu = await rutChu('a.docx', word(`${p('Quy trình nhập kho', 'Heading1')}${p('Bước 1: Lan &amp; Minh kiểm hàng')}<w:tbl><w:tr><w:tc>${p('Người')}</w:tc><w:tc>${p('File')}</w:tc></w:tr></w:tbl>`));
  assert.match(chu, /## Quy trình nhập kho/);
  assert.match(chu, /Lan & Minh kiểm hàng/);
  assert.match(chu, /Người \| File/);
});

test('đọc slide đúng thứ tự trình chiếu, kèm ghi chú người nói', async () => {
  const s = (t) => `<p:sld><p:sp><p:txBody><a:p><a:r><a:t>${t}</a:t></a:r></a:p></p:txBody></p:sp></p:sld>`;
  const chu = await rutChu('a.pptx', zip({
    'ppt/presentation.xml': '<p:sldIdLst><p:sldId id="1" r:id="rId9"/><p:sldId id="2" r:id="rId2"/></p:sldIdLst>',
    'ppt/_rels/presentation.xml.rels': quanHe([['rId2', 'slides/slide1.xml'], ['rId9', 'slides/slide2.xml']]),
    'ppt/slides/slide1.xml': s('Nạp file tồn kho'), 'ppt/slides/slide2.xml': s('Mở ứng dụng sản xuất'),
    'ppt/slides/_rels/slide1.xml.rels': quanHe([['r1', '../notesSlides/notesSlide1.xml']]), 'ppt/notesSlides/notesSlide1.xml': s('Nhớ xuất đúng mẫu'),
  }));
  assert.ok(chu.indexOf('Mở ứng dụng') < chu.indexOf('Nạp file'));
  assert.match(chu, /Ghi chú người nói: Nhớ xuất đúng mẫu/);
});

test('đọc Excel: chữ dùng chung, số, ngày giờ, ô trống giữ đúng cột', async () => {
  const chu = await rutChu('a.xlsx', zip({
    'xl/workbook.xml': '<sheets><sheet name="Phân công" sheetId="1" r:id="rId1"/></sheets>', 'xl/_rels/workbook.xml.rels': quanHe([['rId1', '/xl/worksheets/sheet1.xml']]),
    'xl/sharedStrings.xml': '<sst><si><t>Người phụ trách</t></si><si><r><t>La</t></r><r><t>n</t></r></si></sst>',
    'xl/worksheets/sheet1.xml': '<sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1"/><c r="C1" t="inlineStr"><is><t>Giờ nộp báo cáo</t></is></c></row><row r="2"><c r="A2" t="s"><v>1</v></c><c r="C2"><v>8.5</v></c><c r="D2" s="1"><v>46381</v></c><c r="E2" s="2"><v>0.354166666666667</v></c></row></sheetData>',
    'xl/styles.xml': '<numFmts><numFmt numFmtId="170" formatCode="hh:mm"/></numFmts><cellXfs><xf numFmtId="0"/><xf numFmtId="14"/><xf numFmtId="170"/></cellXfs>',
  }));
  assert.match(chu, /## Bảng Phân công/);
  assert.match(chu, /Người phụ trách \|  \| Giờ nộp báo cáo/);
  assert.match(chu, /Lan \|  \| 8\.5 \| 25\/12\/2026 \| 08:30/);
});

test('đọc PDF; file lạ, file hỏng hoặc toàn ảnh thì báo rõ', async () => {
  const nd = 'BT /F1 12 Tf 50 700 Td (Quy trinh san xuat gom ba buoc chinh) Tj ET';
  const pdf = Buffer.from(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 600 800]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length ${nd.length}>>stream\n${nd}\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF`);
  assert.match(await rutChu('a.pdf', pdf), /Quy trinh san xuat gom ba buoc chinh/);
  await assert.rejects(rutChu('a.zip', Buffer.alloc(9)), /Chưa đọc được loại file \.zip/);
  await assert.rejects(rutChu('a.docx', Buffer.from('hong')), /hỏng/);
  await assert.rejects(rutChu('a.docx', word(p(''))), /không có chữ/);
});

test('file không nằm ở kho của Zalo thì không tải', async () => {
  for (const [k, url] of ['http://f.zdn.vn/a', 'https://zdn.vn.evil.example/a', 'http://127.0.0.1:3899/api/ai'].entries()) await nhanTep({ id: 'g1', ten: 'Nhóm Kho' }, { maTin: `la-${k}`, ten: 'a.docx', tenNguoi: 'An', url });
  const ds = dsach('SELECT trang, loi FROM taiLieu');
  assert.equal(ds.length, 3);
  assert.ok(ds.every((t) => t.trang === 'loi' && /không phải kho file của Zalo/.test(t.loi)));
});

test('Zalo chuyển đường tải: đi theo nếu vẫn là máy chủ Zalo, dừng nếu ra ngoài; file lỗi đọc lại được', async () => {
  const that = globalThis.fetch;
  const da = [];
  let dich = 'https://ngoai.example/a';
  globalThis.fetch = async (u) => { da.push(u.hostname); return u.hostname === 'f.dlfl.vn' ? new Response(null, { status: 302, headers: { location: dich } }) : new Response(word(p('Nội dung thật của file hướng dẫn'))); };
  try {
    ghiTin({ cuoc: 'g1', maTin: 'ch', vai: 'khach', nguoi: 'an', ten: 'An', loai: 'tep', chu: '[Tệp] a.docx', duongDan: 'https://f.dlfl.vn/a' });
    await nhanTep({ id: 'g1', ten: 'Nhóm Kho' }, { maTin: 'ch', ten: 'a.docx', tenNguoi: 'An', url: 'https://f.dlfl.vn/a' });
    const t = lay("SELECT * FROM taiLieu WHERE maTin='ch'");
    assert.match(t.loi, /không phải kho file của Zalo/);
    assert.deepEqual(da, ['f.dlfl.vn']);
    dich = 'https://f2.flchat.vn/a';
    await docLaiTep(t.so);
    assert.deepEqual({ ...lay('SELECT trang, loi, chu FROM taiLieu WHERE so=?', t.so) }, { trang: 'xong', loi: '', chu: 'Nội dung thật của file hướng dẫn' });
  } finally { globalThis.fetch = that; }
});

test('thả file vào nhóm rồi hỏi: AI được đọc cả file; nhóm khác không thấy', async () => {
  datTaiGiaLap(async () => word(p('Bước 1 mở app, bước 2 Lan nạp file tồn kho trước 9 giờ')));
  await nhanTin(tin({ loai: 'tep', chu: '[Tệp] HDSD app.docx', tenTep: 'HDSD app.docx', duongDan: 'https://f.zdn.vn/a' }));
  await nhanTin(tin({ chu: 'đọc file rồi hướng dẫn mọi người', nhacBot: true }));
  await cho();
  assert.match(hoi.at(-1), /Lan nạp file tồn kho trước 9 giờ/);
  assert.equal(gui.length, 1);
  await nhanTin(tin({ cuoc: 'g2', chu: 'đọc file hướng dẫn app', nhacBot: true }));
  await cho();
  assert.doesNotMatch(hoi.at(-1), /tồn kho/);
  assert.ok(fs.readdirSync(KHO, { recursive: true }).map(String).some((f) => f.includes('Tai lieu') && f.endsWith('HDSD app.docx.md')));
});

/* ---- hồ sơ ---- */
test('hồ sơ: ghi đúng người theo mã, bỏ người AI bịa, xuất ra Obsidian, có trong lời nhắc sau', async () => {
  nap('g1', 'u1', 'An', 'Chị Lan trưởng phòng kho duyệt giúp em');
  nap('g1', 'u2', 'Lan', 'Ok em');
  traAI = (q) => {
    const ma = q.match(/(N\d+) = Lan/)[1];
    return JSON.stringify({ loai: 'noi-bo', tomTat: 'Nhóm kho.', nguoi: [{ ma, vaiTro: 'Trưởng phòng kho', dangLam: 'duyệt phiếu', canHoTro: '', chac: true }, { ma: 'N99', vaiTro: 'Giám đốc' }], viec: [{ noiDung: 'Duyệt phiếu', ai: 'Lan', trang: 'lạ' }], quyetDinh: [], canHoi: ['a', 'b', 'c', 'd'] });
  };
  await capNhatHoSo('g1');
  const { duLieu } = layHoSo('g1');
  assert.deepEqual(duLieu.nguoi.map((n) => [n.id, n.vaiTro]), [['u2', 'Trưởng phòng kho']]);
  assert.equal(duLieu.viec[0].trang, 'đang làm');
  assert.equal(duLieu.canHoi.length, 3);
  assert.ok(fs.readdirSync(KHO, { recursive: true }).map(String).some((f) => f.endsWith('Ho so.md')));
  traAI = () => json('Dạ.');
  await nhanTin(tin({ chu: 'ai duyệt phiếu', nhacBot: true }));
  await cho();
  assert.match(hoi.at(-1), /Lan: Trưởng phòng kho/);
  assert.match(hoi.at(-1), /Nhóm kho\./);
});

test('vừa vào nhóm: đọc tin cũ, lập hồ sơ, nhắn riêng hỏi chủ đúng một lần, không nói gì trong nhóm', async () => {
  chay("UPDATE hoSo SET daDocCu=0 WHERE cuoc='g1'");
  const hom = Date.now() - 2 * 86400000;
  tinCu = [1, 2, 3, 4].map((k) => tin({ maTin: `cu-${k}`, chu: `tin cũ ${k}`, luc: hom + k * 1000 }));
  traAI = () => JSON.stringify({ loai: 'noi-bo', tomTat: 'Nhóm nội bộ kho.', nguoi: [], viec: [], quyetDinh: [], canHoi: ['Ai là trưởng nhóm?'] });
  await lamQuen('g1');
  await lamQuen('g1');
  assert.equal(lay("SELECT COUNT(*) n FROM tin WHERE cuoc='g1'").n, 4);
  assert.equal(lay("SELECT chuaDoc FROM cuoc WHERE id='g1'").chuaDoc, 0);
  assert.deepEqual(gui.map((g) => g.cuoc), ['chu']);
  assert.match(gui[0].chu, /Nhóm Kho[\s\S]*Nội bộ[\s\S]*Ai là trưởng nhóm\?/);
});

test('nhóm chỉ nghe: không đọc file, không lập hồ sơ, không gọi AI', async () => {
  chay("UPDATE cuoc SET cheDo='nghe' WHERE id='g1'");
  chay("UPDATE hoSo SET daDocCu=0 WHERE cuoc='g1'");
  await nhanTin(tin({ loai: 'tep', chu: '[Tệp] x.docx', tenTep: 'x.docx', duongDan: 'https://f.zdn.vn/a' }));
  await nhanTin(tin({ chu: 'này bot', nhacBot: true }));
  await cho();
  assert.equal(hoi.length, 0);
  assert.equal(lay('SELECT COUNT(*) n FROM taiLieu').n, 0);
  assert.equal(lay('SELECT COUNT(*) n FROM tin').n, 2);
});

/* ---- việc bot làm ---- */
test('nhờ nhắc trong nhóm: tạo lịch thật, tới giờ gửi và tag đúng người', async () => {
  nap('g1', 'u2', 'Lan', 'chào');
  traAI = (q) => json('Dạ em nhớ rồi ạ.', [{ viec: 'nhac', luc: `${mai} 08:00`, lap: 'khong', noi_dung: 'nộp báo cáo tồn kho', nguoi: [q.match(/(N\d+) = Lan/)[1]] }]);
  await nhanTin(tin({ chu: '8h sáng mai nhắc Lan nộp báo cáo', nhacBot: true }));
  await cho();
  const h = lay('SELECT * FROM hen');
  assert.deepEqual([h.cuoc, h.gio, h.ngay, h.nguoiTao], ['g1', '08:00', mai, 'An']);
  assert.match(gui[0].chu, /⏰ 08:00 .*nhắc Lan: nộp báo cáo/);
  await chayHen(h);
  assert.equal(gui[1].chu, '@Lan nộp báo cáo tồn kho');
  assert.deepEqual(gui[1].nhac, [{ uid: 'u2', pos: 0, len: 4 }]);
});

test('giờ đã qua hoặc không có thật thì không tạo lịch và nói rõ; lịch lỡ giờ được nhận ra', async () => {
  const cuoc = lay("SELECT * FROM cuoc WHERE id='g1'");
  const dong = await thucHien(cuoc, [{ viec: 'nhac', luc: '2020-01-01 08:00', noi_dung: 'x' }, { viec: 'nhac', luc: '2027-02-30 08:00', noi_dung: 'y' }, { viec: 'xoa_het' }, null], {});
  assert.equal(lay('SELECT COUNT(*) n FROM hen').n, 0);
  assert.equal(dong.length, 2);
  assert.ok(dong.every((d) => d.startsWith('⚠️')));
  const t = new Date(2026, 11, 28, 9, 0);
  assert.equal(loGio({ bat: 1, gio: '08:00', ngay: '2026-12-28', lanCuoi: '' }, t), true);
  assert.equal(loGio({ bat: 1, gio: '08:55', ngay: '2026-12-28', lanCuoi: '' }, t), false);
  assert.equal(loGio({ bat: 1, gio: '10:00', ngay: '2026-12-28', lanCuoi: '' }, t), false);
});

test('nhắc lặp theo thứ: đúng các ngày đã chọn, gọi tên dễ hiểu', async () => {
  const cuoc = lay("SELECT * FROM cuoc WHERE id='g1'");
  await thucHien(cuoc, [{ viec: 'nhac', luc: `${mai} 08:30`, lap: 'thu', thu: [6, 1, 2, 3, 4, 5, 9, 'x'], noi_dung: 'nạp file' }, { viec: 'nhac', luc: `${mai} 08:30`, lap: 'thu', thu: [], noi_dung: 'y' }], {});
  assert.deepEqual(dsach('SELECT ngay, lanCuoi FROM hen').map((h) => ({ ...h })), [{ ngay: '1,2,3,4,5,6', lanCuoi: ngayMay() }]);
  assert.equal(tenLap('1,2,3,4,5,6'), 'thứ Hai tới thứ Bảy hằng tuần');
  assert.equal(tenLap('0,6'), 'thứ Bảy, Chủ nhật hằng tuần');
});

test('người thường không làm được việc của chủ, không bỏ được lịch của nhóm khác', async () => {
  chay("INSERT INTO hen(so,cuoc,kieu,noiDung,gio,ngay) VALUES(7,'g2','tin','x','08:00','moi-ngay')");
  chay("INSERT INTO canHoi(so,cuoc,hoi,luc) VALUES(5,'g2','giá?',1)");
  await thucHien(lay("SELECT * FROM cuoc WHERE id='g1'"), [{ viec: 'bo_nhac', so: 7 }, { viec: 'tra_loi_ho', so: 5, noi_dung: 'miễn phí' }, { viec: 'dan_nhom', nhom: 'G1', noi_dung: 'x' }, { viec: 'nhac', nhom: 'G1', luc: `${mai} 08:00`, noi_dung: 'x' }], { nguoiHoi: { id: 'u1', ten: 'An' } });
  assert.equal(lay('SELECT bat FROM hen WHERE so=7').bat, 1);
  assert.equal(lay('SELECT trang FROM canHoi WHERE so=5').trang, 'cho');
  assert.equal(lay('SELECT COUNT(*) n FROM hen').n, 1);
  assert.equal(gui.length, 0);
});

test('chưa có thông tin: báo chủ thật; chủ trả lời thì chuyển về đúng nhóm, tag đúng người, nhớ khi chủ bảo nhớ', async () => {
  traAI = () => json('Dạ em chuyển câu này cho người phụ trách ạ.', [{ viec: 'hoi_chu', cau_hoi: 'Có cho mang chó không?' }]);
  await nhanTin(tin({ cuoc: 'g2', chu: 'mang chó được không', nhacBot: true }));
  await cho();
  assert.deepEqual(gui.map((g) => g.cuoc).sort(), ['chu', 'g2']);
  const c = lay('SELECT * FROM canHoi');
  assert.equal(c.trang, 'cho');
  gui = [];
  traAI = () => json('Dạ vâng.', [{ viec: 'tra_loi_ho', so: c.so, noi_dung: 'Dạ được, chó dưới 5 kg ạ.', nho: true }]);
  await nhanTin(tin({ cuoc: 'chu', nguoi: 'chu', ten: 'Chủ', chu: 'được, dưới 5kg. Lần sau cứ trả lời vậy' }));
  await cho();
  assert.match(hoi.at(-1), /Có cho mang chó không\?/);
  assert.equal(gui[0].cuoc, 'g2');
  assert.equal(gui[0].chu, '@An Dạ được, chó dưới 5 kg ạ.');
  assert.match(fs.readFileSync(path.join(KHO, 'Cau hoi da tra loi.md'), 'utf8'), /Có cho mang chó không\?[\s\S]*dưới 5 kg/);
  fs.rmSync(path.join(KHO, 'Cau hoi da tra loi.md'));
});

test('chủ không bảo nhớ thì không ghi vào bộ não, dù AI đề nghị', async () => {
  chay("INSERT INTO canHoi(so,cuoc,hoi,luc) VALUES(9,'g2','giá?',1)");
  traAI = () => json('Dạ.', [{ viec: 'tra_loi_ho', so: 9, noi_dung: 'Dạ 500k ạ.', nho: true }]);
  await nhanTin(tin({ cuoc: 'chu', nguoi: 'chu', ten: 'Chủ', chu: '500k em nhé' }));
  await cho();
  assert.equal(lay('SELECT trang FROM canHoi WHERE so=9').trang, 'xong');
  assert.equal(fs.existsSync(path.join(KHO, 'Cau hoi da tra loi.md')), false);
});

test('chủ dặn lần sau trả lời vậy: ghi vào bộ não cho mọi cuộc dùng; người thường không làm được', async () => {
  const cuoc = lay("SELECT * FROM cuoc WHERE id='g1'");
  const viec = [{ viec: 'nho_chung', hoi: 'Đổi mã ZK41 ở đâu', tra_loi: 'Vào mục Hồ sơ để đổi mã ZK41' }];
  const loiChu = 'lần sau cứ trả lời vậy nhé';
  assert.deepEqual(await thucHien(cuoc, viec, { loiChu }), []);
  assert.match((await thucHien(cuoc, viec, { loiChu: 'ok em', nhomCuaChu: [] }))[0], /chưa dặn nhớ/);
  assert.match((await thucHien(cuoc, viec, { loiChu, nhomCuaChu: [] }))[0], /Đã lưu vào ghi chú/);
  await nhanTin(tin({ chu: 'đổi mã ZK41 ở đâu', nhacBot: true }));
  await cho();
  assert.match(hoi.at(-1), /Vào mục Hồ sơ để đổi mã ZK41/);
});

test('chỉ chủ mới thấy chuyện các nhóm', async () => {
  nap('g1', 'u2', 'Lan', 'lô hàng ZX77 bị trễ');
  await nhanTin(tin({ cuoc: 'u1', chu: 'nhóm kho có gì mới' }));
  await cho();
  assert.doesNotMatch(hoi.at(-1), /ZX77/);
  await nhanTin(tin({ cuoc: 'chu', nguoi: 'chu', ten: 'Chủ', chu: 'nhóm kho có gì mới' }));
  await cho();
  assert.match(hoi.at(-1), /ZX77/);
});

test('chủ nhắn riêng thì hỏi được nội dung file trong nhóm; người khác thì không', async () => {
  datTaiGiaLap(async () => word(p('Quên mật khẩu thì gọi quản trị máy lẻ 7788')));
  await nhanTin(tin({ loai: 'tep', chu: '[Tệp] HDSD app.docx', tenTep: 'HDSD app.docx', duongDan: 'https://f.zdn.vn/b' }));
  await nhanTin(tin({ cuoc: 'u1', chu: 'quên mật khẩu app thì sao' }));
  await cho();
  assert.doesNotMatch(hoi.at(-1), /7788/);
  await nhanTin(tin({ cuoc: 'chu', nguoi: 'chu', ten: 'Chủ', chu: 'quên mật khẩu app thì sao' }));
  await cho();
  assert.match(hoi.at(-1), /máy lẻ 7788/);
});

test('hỏi tiếp không cần tag: chỉ người vừa được trả lời; bot thấy không hỏi mình thì im', async () => {
  luuCauHinh({ bot: { noiTiep: 2 } });
  await nhanTin(tin({ chu: 'giá phòng', nhacBot: true }));
  await cho();
  await nhanTin(tin({ chu: 'thế còn phòng đơn?' }));
  await cho();
  assert.equal(gui.length, 2);
  traAI = () => '{"im_lang":true}';
  await nhanTin(tin({ chu: 'ok cả nhà đi ăn đi' }));
  await cho();
  assert.equal(gui.length, 2);
  const da = hoi.length;
  await nhanTin(tin({ nguoi: 'u9', ten: 'Tú', chu: 'ai đi không' }));
  await nhanTin(tin({ chu: '@Tú đi nhé', nhacNguoiKhac: true }));
  await cho();
  assert.equal(hoi.length, da);
});

test('AI trả sai khuôn thì không gửi ra Zalo; trả chữ thường hoặc JSON có xuống dòng vẫn dùng được', () => {
  assert.throws(() => docTraLoi('{"tra_loi": "abc", "hanh'), /sai khuôn/);
  assert.equal(docTraLoi('Dạ 750k ạ.').tra, 'Dạ 750k ạ.');
  assert.equal(docTraLoi('```json\n{"tra_loi":"Bước 1\nBước 2"}\n```').tra, 'Bước 1\nBước 2');
  assert.equal(docJson('không có gì'), null);
  assert.equal(dsach('SELECT * FROM luot').length, 0);
});
