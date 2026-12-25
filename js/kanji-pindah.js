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
