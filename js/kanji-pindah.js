// Entri yang pindah/digabung ke level lain (tools/pindah_kanji.py): salin progres lama ke level tujuan.
// "dari"/"dw" = [[level, kunci SRS / nomor latihan tulis]]. Hanya mengisi yang masih kosong dan tidak
// menghapus data level asal, jadi aman dijalankan berulang.

/** Level asal yang progresnya perlu dibaca untuk daftar ini. */
export const levelAsal = (daftar, field = "dari") => [...new Set((daftar || []).flatMap(it => (it[field] || []).map(x => x[0])))];

/** srsAsal = {n4:{kunci:{..}}, ..}. Kunci tujuan: skey (kata kanji) atau k:<no> (kosakata). */
export function salinSrs(daftar, srs, srsAsal) {
  for (const it of daftar || []) {
    const kunci = it.skey || "k:" + it.no;
    for (const [lv, lama] of it.dari || []) if (!srs[kunci] && srsAsal[lv]?.[lama]) srs[kunci] = { ...srsAsal[lv][lama] };
  }
  return srs;
}

/** daftar = kata kanji level lv; progresKanji = {n1:{no:{..}}, ..} (latihan menulis). true bila ada yang disalin. */
export function salinTulis(lv, daftar, progresKanji) {
  let ubah = false;
  for (const it of daftar || []) {
    const baru = it.satuan ? it.pno : 300000 + it.no;
    for (const [asal, no] of it.dw || []) {
      const lama = progresKanji[asal]?.[no];
      if (!lama || progresKanji[lv]?.[baru]) continue;
      (progresKanji[lv] = progresKanji[lv] || {})[baru] = { ...lama };
      ubah = true;
    }
  }
  return ubah;
}

/** Urutan TAMPIL daftar Kanji: kata yang berbagi huruf kanji berdekatan (学生, 学校, 大学 ...). Data & kunci progres tidak berubah.
 *  Balik: urut[i] = posisi tampil item ke-i. Daftar non-kata (tanpa `kt`) tetap urutan asli. */
export function urutKanjiKata(daftar) {
  const huruf = daftar.map(it => it.kt ? String(it.k).match(/[\u3400-\u4dbf\u4e00-\u9fff]/g) || [] : []);
  const punya = new Map();
  huruf.forEach((h, i) => h.forEach(c => (punya.get(c) || punya.set(c, []).get(c)).push(i)));
  const urut = new Array(daftar.length);
  let n = 0;
  const taruh = (i, antre) => { if (urut[i] === undefined) { urut[i] = n++; antre.push(...huruf[i]); } };
  daftar.forEach((_, mulai) => {
    if (urut[mulai] !== undefined) return;
    const antre = [];
    taruh(mulai, antre);
    for (let q = 0; q < antre.length; q++) for (const i of punya.get(antre[q])) taruh(i, antre);
  });
  return urut;
}
