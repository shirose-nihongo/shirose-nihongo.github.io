// node tools/admin-worker-paket.mjs — salin blok /*AKSES*/ dan /*PAKETKODE*/ dari js/akses-paket.js ke cloudflare/admin-worker.js
// (worker satu file, tanpa import). Jalankan ulang setiap js/akses-paket.js berubah. tools/test-atur-paket.mjs memeriksa salinannya.
import { readFileSync, writeFileSync } from "node:fs";
const src = readFileSync(new URL("../js/akses-paket.js", import.meta.url), "utf8");
const f = new URL("../cloudflare/admin-worker.js", import.meta.url);
let w = readFileSync(f, "utf8");
for (const m of ["AKSES", "PAKETKODE"]) {
  const re = new RegExp("/\\*" + m + "\\*/[\\s\\S]*?/\\*/" + m + "\\*/");
  const blok = re.exec(src); if (!blok) throw new Error("penanda /*" + m + "*/ tidak ada di js/akses-paket.js");
  if (!re.test(w)) throw new Error("penanda /*" + m + "*/ tidak ada di cloudflare/admin-worker.js");
  w = w.replace(re, () => blok[0]);
}
writeFileSync(f, w);
console.log("admin-worker: blok paket disalin");
