// Đẩy khối quy tắc PNL (firebase/firestore-pnl.rules) lên Firestore của dự án phuc-nguyen-library — chạy trong GitHub Actions.
// Giống nút "Cập nhật ngay" (lop/rules-sync.js): đọc quy tắc đang chạy, chỉ thay khối PNL ("===== PNL" … "Hết khối PNL"),
// giữ nguyên các khối khác (PNW, PND…), máy chủ kiểm cú pháp rồi mới xuất bản. Đã đúng phiên bản thì không làm gì.
// Đầu vào: biến môi trường TOKEN (access token của tài khoản dịch vụ, cấp qua Workload Identity Federation), PROJECT.
import { readFileSync } from "node:fs";
const P = process.env.PROJECT || "phuc-nguyen-library", TOK = process.env.TOKEN;
const API = "https://firebaserules.googleapis.com/v1/";
const call = async (url, opt = {}) => {
  const r = await fetch(url, { ...opt, headers: { Authorization: "Bearer " + TOK, "Content-Type": "application/json" } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(url + " → HTTP " + r.status + ": " + ((j.error && j.error.message) || JSON.stringify(j)));
  return j;
};
export function khoi(t) { const L = t.split("\n"); const a = L.findIndex(l => /=====\s*PNL\b/.test(l)); let b = -1; L.forEach((l, i) => { if (/Hết khối PNL/.test(l)) b = i; }); return a < 0 || b < a ? null : { L, a, b }; }
export function ghep(live, repo) {
  const r = khoi(repo), l = khoi(live);
  if (!r) throw new Error("Kho thiếu khối PNL");
  if (!l) throw new Error("Quy tắc đang chạy không có dấu mốc khối PNL");
  return l.L.slice(0, l.a).concat(r.L.slice(r.a, r.b + 1), l.L.slice(l.b + 1)).join("\n");
}
const ver = t => (t.match(/pnl_rules_v\/\{v\}\s*\{\s*allow get: if v == '([^']+)'/) || [])[1];
if (process.argv[1] && process.argv[1].endsWith("dang_quy_tac.mjs")) {
  if (!TOK) { console.error("Thiếu TOKEN"); process.exit(1); }
  const repo = readFileSync("firebase/firestore-pnl.rules", "utf8");
  const proj = "projects/" + P;
  const rel = await call(API + proj + "/releases/cloud.firestore");
  const cur = await call(API + rel.rulesetName);
  const files = (cur.source && cur.source.files) || [];
  const f = files.find(x => /=====\s*PNL\b/.test(x.content || "")) || files[0];
  if (!f) throw new Error("Không đọc được tệp quy tắc đang chạy");
  console.log("Đang chạy:", ver(f.content), "· Kho:", ver(repo));
  const merged = ghep(f.content, repo);
  if (merged === f.content) { console.log("Quy tắc trên máy chủ đã giống kho — không đổi gì."); process.exit(0); }
  const rs = await call(API + proj + "/rulesets", { method: "POST", body: JSON.stringify({ source: { files: files.map(x => x === f ? { name: x.name, content: merged } : x) } }) });
  await call(API + proj + "/releases/cloud.firestore", { method: "PATCH", body: JSON.stringify({ release: { name: proj + "/releases/cloud.firestore", rulesetName: rs.name } }) });
  console.log("Đã xuất bản", rs.name, "· phiên bản", ver(merged));
}
