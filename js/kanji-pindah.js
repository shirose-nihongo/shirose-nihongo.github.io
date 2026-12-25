// Kanji yang pindah N1 -> N2 (tools/pindah_kanji.py): salin progres lama ke level baru.
// Hanya mengisi yang masih kosong dan tidak menghapus data N1, jadi aman dijalankan berulang.
export function salinSrs(daftarN2, srsN2, srsN1) {
  for (const it of daftarN2 || []) if (it.dari && !srsN2[it.skey] && srsN1?.[it.dari]) srsN2[it.skey] = { ...srsN1[it.dari] };
  return srsN2;
}

/** progresKanji = {n1:{no:{..}}, n2:{..}} (latihan menulis). true bila ada yang disalin. */
export function salinTulis(daftarN2, progresKanji) {
  let ubah = false;
  for (const it of daftarN2 || []) {
    if (!it.dw) continue;
    const lama = progresKanji.n1?.[it.dw], baru = it.satuan ? it.pno : 300000 + it.no;
    if (!lama || progresKanji.n2?.[baru]) continue;
    (progresKanji.n2 = progresKanji.n2 || {})[baru] = { ...lama };
    ubah = true;
  }
  return ubah;
}
