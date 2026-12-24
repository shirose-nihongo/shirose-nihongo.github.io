// Tebalkan alasan penjelasan yang tipis.
//   node tebal.mjs lihat <pkg>          -> soal yang alasannya masih tipis
//   node tebal.mjs pasang <pkg> <file>  -> baris "noSoal|noOpsi(1..4)|alasan"
import fs from "fs";
import assert from "assert";
const [mode, nama, patch] = process.argv.slice(2);
const [lv, no] = nama.split("-");
const src = new URL(`./${nama}/penjelasan.mjs`, import.meta.url);
const data = (await import(src)).default;
const tipis = (a) => a.length < 25;

if (mode === "lihat") {
  const f = JSON.parse(fs.readFileSync(new URL(`../../jlpt/${lv}/full-${no}.json`, import.meta.url)));
  const items = f.sections.flatMap((s) => s.items);
  let pid, dialog;
  for (const [n, p] of Object.entries(data)) {
    const t = p.opsi.map((a, i) => (tipis(a) ? i + 1 : 0)).filter(Boolean);
    if (!t.length) continue;
    const it = items[n - 1];
    if (it.pid && it.pid !== pid) console.log("=== " + f.passages[it.pid].jp.replace(/<[^>]+>/g, " ").replace(/ +/g, " "));
    pid = it.pid;
    const d = it.ck && it.ck.script.slice(1).filter((l) => !/^\d、/.test(l.t)).map((l) => l.s + ":" + l.t).join(" ");
    console.log(`#${n} isi ${t.join(",")}`);
    if (!it.ck) console.log(it.q);
    else if (d !== dialog) console.log((dialog = d));
    console.log(it.opts.map((o, i) => `${i + 1}${i === it.ans ? "*" : ""} ${o}`).join(" / "));
  }
} else {
  let n = 0;
  for (const baris of fs.readFileSync(patch, "utf8").split("\n").filter(Boolean)) {
    const [q, o, alasan] = baris.split("|");
    assert(data[q]?.opsi[o - 1] !== undefined && alasan, "baris salah: " + baris);
    data[q].opsi[o - 1] = alasan;
    n++;
  }
  const isi = Object.entries(data).map(([q, p]) => `  ${q}: ${JSON.stringify(p)},`).join("\n");
  fs.writeFileSync(src, `// Penjelasan detail dokkai + choukai. Urutan opsi = urutan tampil.\nexport default {\n${isi}\n};\n`);
  const sisa = Object.values(data).flatMap((p) => p.opsi).filter(tipis).length;
  console.log(`${nama}: ${n} alasan diganti, masih tipis ${sisa}`);
}
