// Cek data cerita/berita: kosakata harus muncul persis di teks (supaya bisa diketuk), foto ada, kuis valid.
import fs from "node:fs";
import assert from "node:assert/strict";
const baca = (n) => JSON.parse(fs.readFileSync(`data/${n}.json`, "utf8")).cerita;
const semua = [...baca("cerita"), ...baca("berita")];
const ids = new Set();
for (const c of semua) {
  assert(!ids.has(c.id), `id ganda ${c.id}`); ids.add(c.id);
  assert(fs.existsSync(`data/jft/gambar/jft-${c.foto}.webp`), `foto tidak ada: ${c.foto}`);
  assert(c.kuis.benar >= 0 && c.kuis.benar < c.kuis.opsi.length, `kuis salah: ${c.id}`);
  const teks = c.kalimat.map(k => k[0]).join("");
  if (c.jenis === "berita") for (const [k] of c.vocab) assert(teks.includes(k) || c.judul.includes(k), `${c.id}: kosakata "${k}" tidak ada di teks`);
  for (const [jp, id] of c.kalimat) assert(jp && id, `${c.id}: kalimat kosong`);
}
const lv = {}; for (const c of semua) lv[c.level] = (lv[c.level] || 0) + 1;
for (const l of ["N5", "N4", "N3", "N2", "N1"]) assert(lv[l] >= 2, `level ${l} kurang`);
console.log("✅ cerita ok:", semua.length, "teks", JSON.stringify(lv));
