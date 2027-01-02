/* KEDATANGAN — isi pelajaran 13 adegan: judul, kosakata, dan aturan. Dialognya ada di tiba-cerita.js (adegan 1-8) dan tiba-tur.js (9-13).
 * Furigana: 漢字[かんじ]. kata = [jepang, arti], aturan = kalimat Indonesia. Tes: node tools/test-dunia-bandara.mjs */
export const ADEGAN = [
  { judul: "Di dalam pesawat", jp: "機内[きない]", kata: [["飛行機[ひこうき]", "pesawat"], ["座席[ざせき]", "kursi"], ["窓[まど]", "jendela"], ["着陸[ちゃくりく]", "mendarat"], ["シートベルト", "sabuk pengaman"]],
    aturan: ["Pakai sabuk pengaman sampai lampu tandanya padam.", "Jangan berdiri selagi pesawat masih bergerak."] },
  { judul: "Keluar pesawat", jp: "通路[つうろ]", kata: [["出口[でぐち]", "pintu keluar"], ["到着[とうちゃく]", "kedatangan"], ["通路[つうろ]", "lorong"], ["案内[あんない]", "petunjuk"]], aturan: [] },
  { judul: "Imigrasi", jp: "入国審査[にゅうこくしんさ]", kata: [["入国審査[にゅうこくしんさ]", "pemeriksaan imigrasi"], ["旅券[りょけん]", "paspor"], ["指紋[しもん]", "sidik jari"], ["目的[もくてき]", "tujuan"]],
    aturan: ["Antre di belakang garis sampai dipanggil petugas.", "Jangan memotret atau menelepon di area pemeriksaan."] },
  { judul: "Loket Zairyu Card", jp: "在留[ざいりゅう]カード", kata: [["氏名[しめい]", "nama"], ["国籍[こくせき]", "kewarganegaraan"], ["在留資格[ざいりゅうしかく]", "status tinggal"], ["在留期間[ざいりゅうきかん]", "masa tinggal"]],
    aturan: ["Kartu izin tinggal wajib selalu dibawa.", "Jangan pernah meminjamkan kartumu kepada siapa pun."] },
  { judul: "Ambil bagasi", jp: "手荷物[てにもつ]", kata: [["手荷物[てにもつ]", "bagasi"], ["青[あお]い", "biru"], ["赤[あか]い", "merah"], ["大[おお]きい", "besar"], ["小[ちい]さい", "kecil"]], aturan: [] },
  { judul: "Bea cukai", jp: "税関[ぜいかん]", kata: [["税関[ぜいかん]", "bea cukai"], ["申告[しんこく]", "pelaporan barang"], ["お肉[にく]", "daging"], ["禁止[きんし]", "dilarang"]],
    aturan: ["Daging dan olahannya (termasuk rendang, abon, sosis) tidak boleh dibawa masuk tanpa sertifikat karantina."] },
  { judul: "Dijemput TSK", jp: "出迎[でむか]え", kata: [["出迎[でむか]え", "penjemputan"], ["荷物[にもつ]", "barang"], ["車[くるま]", "mobil"], ["登録支援機関[とうろくしえんきかん]", "lembaga pendukung (TSK)"]], aturan: [] },
  { judul: "Di dalam mobil", jp: "車[くるま]の中[なか]", kata: [["左側[ひだりがわ]", "sisi kiri"], ["救急[きゅうきゅう]", "gawat darurat"], ["駅[えき]", "stasiun"], ["コンビニ", "minimarket"], ["曜日[ようび]", "nama hari"]],
    aturan: ["Kendaraan melaju di jalur kiri.", "Sabuk pengaman dipakai juga di kursi belakang.", "Sampah dipilah dan dibuang sesuai jadwal harinya."] },
  { judul: "Sampai di Sendagi", jp: "千駄木[せんだぎ]", kata: [["部屋[へや]", "kamar"], ["鍵[かぎ]", "kunci"], ["靴[くつ]", "sepatu"], ["玄関[げんかん]", "pintu masuk rumah"]], aturan: ["Lepas sepatu di 玄関 sebelum masuk ke dalam rumah."] },
  { judul: "Kenali tombolnya", jp: "使[つか]い方[かた]", kata: [["歩[ある]く", "berjalan"], ["言葉[ことば]", "kata"], ["写真[しゃしん]", "foto"], ["地図[ちず]", "peta"]], aturan: [] },
  { judul: "Keliling Sendagi", jp: "町[まち]の案内[あんない]", kata: [["病院[びょういん]", "rumah sakit"], ["図書館[としょかん]", "perpustakaan"], ["お寺[てら]", "kuil Buddha"], ["バス停[てい]", "halte bus"]], aturan: [] },
  { judul: "Cara pindah tempat", jp: "移動[いどう]", kata: [["公園[こうえん]", "taman"], ["右[みぎ]", "kanan"], ["上[うえ]", "atas"], ["乗[の]る", "naik (kendaraan)"]], aturan: [] },
  { judul: "Pilih tujuanmu", jp: "目標[もくひょう]", kata: [["仕事[しごと]", "pekerjaan"], ["勉強[べんきょう]", "belajar"], ["生活[せいかつ]", "kehidupan"]], aturan: [] },
];
/** jumlah adegan layar penuh (1-8); sisanya dimainkan di peta */
export const LAYAR = 8;
export const polos = (jp) => String(jp).replace(/\[[^\]]*\]/g, "");
/** cara baca: kanji diganti furigananya */
export const baca = (jp) => String(jp).replace(/[\u4e00-\u9fff々]+\[([\u3040-\u309f]+)\]/g, "$1");
