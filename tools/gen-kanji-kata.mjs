// Bangun data/kanji-kata-<lv>.json (N5-N1): tiap kata kanji (anak) = SATU item datar, bukan kanji satuan berinduk.
// Pakai buildKanjiVocab yang sama dengan aplikasi → kunci SRS (skey) lama k:<no> / kv:<kata> tetap dipakai.
// Juga menulis data/silabus/<lv>.json ulang: id kanji induk "kanji-<lv>#i" diganti id anaknya "kanji-kata-<lv>#j".
// Jalankan: node tools/gen-kanji-kata.mjs
import fs from "node:fs";
import { buildKanjiVocab, isKanjiChar } from "../js/kanji-vocab.js";
import { junk } from "./kanji-junk.mjs";

const rd = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const LV = ["n5", "n4", "n3", "n2", "n1"];

// Bangun ulang dari nol menggeser posisi (progres siswa) setelah ada pindahan: pakai tools/pindah_kanji.py.
if (LV.some((lv) => rd(`data/kanji-${lv}.json`).some((k) => k.pindah))) throw new Error("Ada kanji pindah: jangan bangun ulang, pakai tools/pindah_kanji.py");

for (const lv of LV) {
  const kj = rd(`data/kanji-${lv}.json`), ks = rd(`data/kosakata-${lv}.json`);
  const idx = buildKanjiVocab(kj, ks);
  const info = new Map();   // karakter kanji -> {on,kun,a}
  kj.forEach((k) => { if (k.k) info.set(k.k, { on: k.on || "", kun: k.kun || "", a: k.a || "" }); });

  // Daftar anak: hanya kata dari data Kanji (bukan tambahan dari tabel kosakata), urut kemunculan pada induknya.
  const flat = [], flatOf = new Map();   // kata -> index flat
  const perInduk = [];                    // idx induk -> [idx flat] (hanya yang pertama kali muncul di induk ini)
  kj.forEach((k, ki) => {
    const mine = [];
    for (const v of idx.perKanji[ki] || []) {
      if (v.extra || junk(v.kata)) continue;
      let fi = flatOf.get(v.kata);
      if (fi === undefined) {
        fi = flat.length; flatOf.set(v.kata, fi);
        const chars = [...new Set(Array.from(v.kata).filter(isKanjiChar))];
        const kalimat = (k.kal || []).filter((x) => String(x.j).replace(/\[[^\]]*\]/g, "").includes(v.kata)).slice(0, 2);
        flat.push({
          n: fi + 1, no: fi + 1, k: v.kata, kata: v.kata, kana: v.kana, a: v.arti,
          skey: v.key, kt: 1, on: "", kun: "", c: [],
          komponen: chars.map((ch) => ({ k: ch, ...(info.get(ch) || { on: "", kun: "", a: "" }) })),
          kal: kalimat.length ? kalimat : (k.kal || []).slice(0, 1),
        });
        mine.push(fi);
      }
    }
    // Kanji tanpa anak (semua katanya sudah dipakai induk lain / tidak punya kata): berdiri sendiri sebagai kanji satuan.
    if (!mine.length && k.k) {
      const fi = flat.length;
      flat.push({
        n: fi + 1, no: fi + 1, k: k.k, kana: "", a: k.a || "", skey: "kj:" + k.k, kt: 1, satuan: 1, pno: k.no,
        on: k.on || "", kun: k.kun || "", c: [], komponen: [], kal: (k.kal || []).slice(0, 2), st: k.st || 0,
      });
      mine.push(fi);
    }
    perInduk[ki] = mine;
  });
  fs.writeFileSync(`data/kanji-kata-${lv}.json`, JSON.stringify(flat));

  // Silabus: induk di hari d → anak-anaknya di hari d (anak yang sudah muncul di induk lebih awal tidak diulang).
  const sp = `data/silabus/${lv}.json`;
  const sil = rd(sp);
  const peta = (id) => {
    const m = /^kanji-[a-z0-9]+#(\d+)$/.exec(id);
    return m ? (perInduk[+m[1]] || []).map((j) => `kanji-kata-${lv}#${j}`) : [id];
  };
  const tiapKey = (o) => Object.keys(o).forEach((key) => {
    if (key === "kanji" && Array.isArray(o[key])) { const out = []; for (const id of o[key]) for (const x of peta(id)) if (!out.includes(x)) out.push(x); o[key] = out; }
    else if (o[key] && typeof o[key] === "object") tiapKey(o[key]);
  });
  tiapKey(sil.hari);
  // Item yang belum dijadwalkan (kanji induk yang dulu tidak masuk silabus) disebar merata ke hari belajar: semua kanji ikut.
  const terjadwal = new Set(); const kumpul = (o) => { for (const key in o) { if (key === "kanji" && Array.isArray(o[key])) o[key].forEach((x) => terjadwal.add(x)); else if (o[key] && typeof o[key] === "object") kumpul(o[key]); } };
  kumpul(sil.hari);
  const sisa = flat.map((_, i) => `kanji-kata-${lv}#${i}`).filter((id) => !terjadwal.has(id));
  const hariBelajar = sil.hari.filter((h) => h.jenis === "belajar" && h.materi && Array.isArray(h.materi.kanji));
  sisa.forEach((id, i) => hariBelajar[Math.floor((i * hariBelajar.length) / sisa.length)].materi.kanji.push(id));
  if (sil.total) sil.total.kanji = flat.length;
  // Jumlah item kanji per hari ikut membesar (1 kanji induk → ±3 kata) supaya panjang jadwal tetap sama.
  const rasio = flat.length / kj.length;
  for (const b of ["tempo", "standar", "maks"]) if (sil[b] && sil[b].kanji) sil[b].kanji = Math.max(1, Math.round(sil[b].kanji * rasio));
  fs.writeFileSync(sp, JSON.stringify(sil));
  console.log(lv, "induk", kj.length, "→ kata", flat.length, "· silabus hari", sil.hari.length);
}
