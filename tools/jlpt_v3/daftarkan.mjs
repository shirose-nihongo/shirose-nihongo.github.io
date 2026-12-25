// Daftarkan paket tools/jlpt_v3/* ke jlpt/index.json. Aman dijalankan ulang.
import fs from "fs";
import assert from "assert";
const root = new URL("../../jlpt/", import.meta.url);
const path = new URL("index.json", root);
const index = JSON.parse(fs.readFileSync(path));
let n = 0;
for (const dir of fs.readdirSync(new URL(".", import.meta.url)).sort()) {
  const m = dir.match(/^(n\d)-(\d+)$/);
  if (!m) continue;
  const [, lv, no] = m, file = `${lv}/full-${no}.json`;
  const pkg = JSON.parse(fs.readFileSync(new URL(file, root)));
  const list = index.level[lv].full;
  if (list.some(e => e.id === pkg.id)) continue;
  const hitung = new Map();
  for (const s of pkg.sections) hitung.set(s.tipe_jp, (hitung.get(s.tipe_jp) || 0) + s.items.length);
  const jumlah = [...hitung.values()].reduce((a, b) => a + b, 0);
  assert.strictEqual(jumlah, pkg.jumlah, file);
  list.push({ id: pkg.id, file, judul: pkg.judul, jumlah, durasi: pkg.durasi, mondai: [...hitung].map(([t, c]) => `${t} (${c})`) });
  n++;
}
fs.writeFileSync(path, JSON.stringify(index));
console.log("ditambahkan", n, Object.fromEntries(Object.entries(index.level).map(([k, v]) => [k, v.full.length])));
