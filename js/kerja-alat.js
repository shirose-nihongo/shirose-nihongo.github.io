/* KERJA · ALAT — pembuat langkah kerja (jenisnya di kerja-mesin.js) dan salam dasar yang dipakai semua tempat.
 * Pada jawab/kuis pilihan pertama selalu yang benar (diacak saat tampil). */
export const bicara = (siapa, jp, id) => ({ t: "bicara", siapa, jp, id });
/** pilih = [[jp, arti, kenapa salah?], …] */
export const jawab = (siapa, jp, id, soal, pilih, o) => ({ t: "jawab", siapa, jp, id, soal, pilih, ...o });
/** v = gerakan (AKSI di kerja-panggung.js) */
export const aksi = (v, ikon, label, o) => ({ t: "aksi", v, ikon, label, ...o });
export const pilih = (soal, opsi, benar, o) => ({ t: "pilih", soal, opsi, benar, ...o });
/** langkah = [[ikon, jp, arti, v, tempat, hasil?]] dalam urutan yang benar */
export const urut = (judul, langkah, o) => ({ t: "urut", judul, langkah, ...o });
export const ukur = (label, o) => ({ t: "ukur", label, ...o });
export const datang = (orang, npc, di, teks) => ({ t: "datang", orang, npc, di, teks });
export const pergi = (orang) => ({ t: "pergi", orang });
/** barang = [[ikon, jp, harga]] */
export const kasir = (orang, barang, o) => ({ t: "kasir", orang, barang, ...o });

export const SALAM = {
  irasshai: ["いらっしゃいませ", "selamat datang"],
  kashikomari: ["かしこまりました", "baik, dimengerti"],
  shosho: ["少々[しょうしょう]お待[ま]ちください", "mohon tunggu"],
  omatase: ["お待[ま]たせしました", "maaf menunggu"],
  arigatou: ["ありがとうございました", "terima kasih"],
  otsukare: ["お疲[つか]れ様[さま]でした", "terima kasih atas kerjanya"],
};
export const salamDasar = () => Object.values(SALAM);
export const CUCI = ["手[て]を洗[あら]ってから仕事[しごと]をします。", "Cuci tangan dulu sebelum bekerja."];
/** barang dari RAK dunia-belanja.js -> [ikon, jp, harga] */
export const dariRak = (rak, ...i) => i.map(n => [rak.isi[n][3], rak.isi[n][0], rak.isi[n][2]]);
export const opsiRak = (rak) => rak.isi.map(x => [x[3], x[0], x[1]]);
