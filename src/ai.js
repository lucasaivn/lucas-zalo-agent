// Gọi AI bằng tài khoản có sẵn: Codex CLI (gói ChatGPT), Claude Code (gói Claude) hoặc một khóa API.
// AI chỉ được soạn chữ: mọi công cụ chạy lệnh, đọc file, vào mạng đều tắt, vì tin nhắn đến từ người lạ.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { cauHinh, DU_LIEU } from './cau-hinh.js';

const WIN = process.platform === 'win32';
const PHONG = path.join(DU_LIEU, 'phong-ai'); // thư mục trống để AI đứng làm việc
fs.mkdirSync(PHONG, { recursive: true });

function ngoac(a) {
  if (/^[\w.\-/:=@,]+$/.test(a)) return a;
  if (/["%\r\n!^&|<>]/.test(a)) throw new Error('Tham số lệnh không hợp lệ.');
  return `"${a}"`;
}

function chayLenh(lenh, ts, { vao = '', hetGio = 20000 } = {}) {
  return new Promise((xong) => {
    const env = { ...process.env };
    for (const k of Object.keys(env)) if (/^CLAUDE(CODE$|_CODE_)/.test(k) && k !== 'CLAUDE_CODE_GIT_BASH_PATH') delete env[k];
    const p = WIN ? spawn([lenh, ...ts].map(ngoac).join(' '), { shell: true, windowsHide: true, cwd: PHONG, env })
      : spawn(lenh, ts, { cwd: PHONG, env });
    const ra = [];
    const loi = [];
    let het = false;
    const dong = setTimeout(() => {
      het = true;
      if (WIN) spawn('taskkill', ['/pid', String(p.pid), '/T', '/F'], { windowsHide: true });
      else p.kill('SIGKILL');
    }, hetGio);
    p.stdout.on('data', (d) => ra.push(d));
    p.stderr.on('data', (d) => loi.push(d));
    p.stdin.on('error', () => {});
    p.on('error', (e) => { clearTimeout(dong); xong({ ma: -1, ra: '', loi: e.message, het }); });
    p.on('close', (ma) => {
      clearTimeout(dong);
      xong({ ma, ra: Buffer.concat(ra).toString('utf8'), loi: Buffer.concat(loi).toString('utf8'), het });
    });
    p.stdin.end(vao);
  });
}

const gon = (s) => s.replace(/\x1b\[[0-9;]*m/g, '').trim().split('\n').slice(-4).join(' ').slice(-400);
const modelOk = (m) => {
  if (m && !/^[\w.\-:/]+$/.test(m)) throw new Error('Tên model không hợp lệ.');
  return m;
};

// Các tính năng cho phép Codex chạm vào máy hoặc mạng. Chỉ tắt những cái mà bản Codex đang cài đang bật.
const TAT = ['shell_tool', 'unified_exec', 'apps', 'plugins', 'remote_plugin', 'browser_use', 'browser_use_external', 'computer_use',
  'view_image', 'multi_agent', 'in_app_local_automation', 'code_mode_host', 'image_generation', 'skill_search', 'tool_suggest'];
let tatDuoc = null;
async function coTat() {
  if (tatDuoc) return tatDuoc;
  const kq = await chayLenh('codex', ['features', 'list']);
  const dangBat = new Set(kq.ra.split('\n').filter((d) => /\btrue\s*$/.test(d)).map((d) => d.trim().split(/\s+/)[0]));
  if (kq.ma !== 0 || !dangBat.size) throw new Error('Chưa cài Codex, hoặc bản trên máy quá cũ. Bấm "Cài đặt" ở trang AI để lấy bản mới.');
  tatDuoc = TAT.filter((t) => dangBat.has(t)).flatMap((t) => ['--disable', t]);
  return tatDuoc;
}

/** Codex in kèm nhiều dòng cảnh báo; chỉ lấy dòng lỗi thật và nói cho dễ hiểu. */
export function loiCodex(chu) {
  const loi = [...String(chu).matchAll(/ERROR:\s*([^\n]+)/g)].at(-1)?.[1].trim() || '';
  if (/out of credits|usage limit|rate limit|quota/i.test(loi || chu)) return 'Tài khoản ChatGPT đang dùng đã hết lượt. Chờ tới kỳ mới, hoặc vào trang AI đổi sang tài khoản khác, Claude hay khóa API.';
  if (/not logged in|401|unauthorized|token.*(expired|invalid)/i.test(loi || chu)) return 'Phiên đăng nhập ChatGPT đã hết hạn. Vào trang AI bấm Đăng nhập lại.';
  return loi ? `Codex báo lỗi: ${gon(loi)}` : '';
}

async function goiCodex(loiNhac, hetGio) {
  const tep = `tra-loi-${process.pid}-${Math.random().toString(36).slice(2)}.txt`;
  const day = path.join(PHONG, tep);
  const m = modelOk(cauHinh().ai.codexModel);
  try {
    const kq = await chayLenh('codex', ['exec', '--sandbox', 'read-only', '--skip-git-repo-check', '--ephemeral', '--ignore-user-config',
      '--ignore-rules', '--color', 'never', '-c', 'web_search=disabled', '-c', 'project_doc_max_bytes=0', '-c', 'model_reasoning_effort=low', ...(await coTat()),
      ...(m ? ['-m', m] : []), '-o', tep, '-'], { vao: loiNhac, hetGio });
    if (kq.het) throw new Error('ChatGPT trả lời quá lâu nên đã dừng.');
    const chu = fs.existsSync(day) ? fs.readFileSync(day, 'utf8').trim() : '';
    if (kq.ma !== 0 || !chu) throw new Error(loiCodex(`${kq.loi}\n${kq.ra}`) || 'Codex báo lỗi: ' + (gon(kq.loi) || gon(kq.ra) || `mã ${kq.ma}`));
    return chu;
  } finally {
    fs.rmSync(day, { force: true });
  }
}

async function goiClaude(loiNhac, hetGio) {
  const m = modelOk(cauHinh().ai.claudeModel);
  const kq = await chayLenh('claude', ['-p', '--safe-mode', '--tools', '', '--strict-mcp-config', '--no-session-persistence',
    '--output-format', 'json', '--system-prompt', 'You write one chat reply. Follow the instructions in the user message.',
    ...(m ? ['--model', m] : [])], { vao: loiNhac, hetGio });
  if (kq.het) throw new Error('Claude trả lời quá lâu nên đã dừng.');
  let j;
  try { j = JSON.parse(kq.ra); } catch { /* báo lỗi bên dưới */ }
  if (Array.isArray(j)) j = j.findLast((x) => x.type === 'result');
  if (kq.ma !== 0 || !j || j.is_error || !j.result) throw new Error('Claude báo lỗi: ' + (j?.result || gon(kq.loi) || gon(kq.ra) || `mã ${kq.ma}`));
  return j.result.trim();
}

async function goiApi(loiNhac, hetGio) {
  const { apiUrl, apiKey, apiModel } = cauHinh().ai;
  if (!apiUrl || !apiModel) throw new Error('Chưa điền địa chỉ API hoặc tên model ở trang AI.');
  let r;
  try {
    r = await fetch(apiUrl.replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      signal: AbortSignal.timeout(hetGio),
      headers: { 'content-type': 'application/json', ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}) },
      body: JSON.stringify({ model: apiModel, messages: [{ role: 'user', content: loiNhac }] }),
    });
  } catch (e) {
    throw new Error(e.name === 'TimeoutError' ? 'API trả lời quá lâu nên đã dừng.' : `Không nối được tới ${apiUrl}.`);
  }
  const chu = await r.text();
  if (!r.ok) throw new Error(`API báo lỗi ${r.status}: ${(apiKey ? chu.replaceAll(apiKey, '***') : chu).slice(0, 300)}`);
  let tra;
  try { tra = JSON.parse(chu).choices?.[0]?.message?.content; } catch { /* báo lỗi bên dưới */ }
  if (!tra) throw new Error('API không trả về nội dung.');
  return tra.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
}

const NGUON = { codex: goiCodex, claude: goiClaude, api: goiApi };
let giaLap = null;
/** Chỉ dùng cho bài kiểm tra tự động. */
export const datAiGiaLap = (f) => { giaLap = f; };

let dangChay = 0;
const doiCho = [];
/** Hỏi AI một lượt. Tối đa 2 lượt cùng lúc cho nhẹ máy. */
export async function hoiAI(loiNhac, { hetGio = 180000 } = {}) {
  if (dangChay >= 2) await new Promise((r) => doiCho.push(r));
  else dangChay += 1;
  try {
    if (giaLap) return await giaLap(loiNhac);
    const goi = NGUON[cauHinh().ai.nguon];
    if (!goi) throw new Error('Chưa chọn nguồn AI.');
    return await goi(loiNhac, hetGio);
  } finally {
    const ke = doiCho.shift();
    if (ke) ke(); else dangChay -= 1;
  }
}

/** Lấy đối tượng JSON trong câu trả lời của AI. Không có thì trả về null. */
export function docJson(chu) {
  const a = chu.indexOf('{');
  const b = chu.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  const s = chu.slice(a, b + 1);
  try { return JSON.parse(s); } catch { /* thử lại bên dưới */ }
  // AI hay xuống dòng thật bên trong chuỗi, JSON không cho phép.
  try { return JSON.parse(s.replace(/"(?:[^"\\]|\\[\s\S])*"/g, (m) => m.replace(/\r?\n/g, '\\n').replace(/\t/g, ' '))); } catch { return null; }
}

export function tenAI() {
  const a = cauHinh().ai;
  if (a.nguon === 'codex') return a.codexModel ? `ChatGPT · ${a.codexModel}` : 'ChatGPT';
  if (a.nguon === 'claude') return a.claudeModel ? `Claude · ${a.claudeModel}` : 'Claude';
  return a.apiModel || 'API';
}

let nhoTT = { luc: 0 };
let dangXem = null;
export async function trangThaiAI(moi = false) {
  if (moi || Date.now() - nhoTT.luc > 300000) await (dangXem ||= xemLai().finally(() => { dangXem = null; }));
  const a = cauHinh().ai;
  const sanSang = a.nguon === 'api' ? Boolean(a.apiUrl && a.apiModel) : Boolean(nhoTT[a.nguon]?.dangNhap);
  return { codex: nhoTT.codex, claude: nhoTT.claude, sanSang };
}
async function xemLai() {
  tatDuoc = null;
  const [cv, cl, dv, dl] = await Promise.all([
    chayLenh('codex', ['--version']), chayLenh('codex', ['login', 'status']),
    chayLenh('claude', ['--version']), chayLenh('claude', ['auth', 'status']),
  ]);
  nhoTT = {
    luc: Date.now(),
    codex: { cai: cv.ma === 0, ban: cv.ma === 0 ? cv.ra.trim() : '', dangNhap: cl.ma === 0 && /logged in/i.test(cl.ra + cl.loi) },
    claude: { cai: dv.ma === 0, ban: dv.ma === 0 ? dv.ra.trim() : '', dangNhap: /"loggedIn"\s*:\s*true/.test(dl.ra) },
  };
}

const LENH = {
  codex: { cai: 'npm install -g @openai/codex@latest', dangNhap: 'codex login' },
  claude: { cai: 'npm install -g @anthropic-ai/claude-code@latest', dangNhap: 'claude auth login' },
};
/** Mở một cửa sổ dòng lệnh để người dùng tự cài hoặc tự đăng nhập; bot không thấy mật khẩu. */
export function moCuaSo(ai, viec) {
  const lenh = LENH[ai]?.[viec];
  if (!lenh) throw new Error('Không có việc này.');
  if (WIN) spawn(`start "Tai khoan AI" cmd /k ${lenh}`, { shell: true, windowsHide: true, cwd: PHONG });
  else if (process.platform === 'darwin') spawn('osascript', ['-e', `tell application "Terminal" to do script "${lenh}"`, '-e', 'tell application "Terminal" to activate']);
  else return { lenh, daMo: false };
  return { lenh, daMo: true };
}
