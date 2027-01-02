/* DUNIA — kota bawah Sendagi: urusan sehari-hari (rumah sakit, kantor kelurahan, pos, bank, supermarket, toko HP, siaga bencana).
 * Tidak ada peta baru: tiap tempat = percakapan langkah demi langkah di kotak dialog, dibuka dari papan jalan di tepi bawah peta Sendagi.
 * Suara: suara perangkat (klip mp3-nya belum ada). Urusan yang sudah selesai disimpan di perangkat (tanda ✓). */
import { furi } from "./dunia-label.js?v=20270102c";
import { immerse } from "./dunia-hidup.js?v=20270102kj";
import { SARANA } from "./dunia-sarana.js?v=20261239a";
import * as Suara from "./dunia-suara.js?v=20270102a";

const K = "shirose-dunia-kota", acak = (a) => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
/* langkah = [kalimat petugas, romaji, arti, pilihan, siapa (bila bukan petugas utama), catatan]; pilihan = [jp, romaji, arti, alasan salah]
 * pilihan PERTAMA selalu jawaban yang benar (diacak saat tampil). "antre" = ambil nomor antrean lalu tunggu dipanggil. */
export const URUSAN = {
  rs: { ikon: "🏥", nama: "Rumah sakit", jp: "病院[びょういん]", staf: "Petugas resepsionis", ringkas: "Berobat pertama kali sampai ambil obat di apotek",
    tips: "Sakit ringan: datang dulu ke klinik dekat rumah (クリニック). Rumah sakit besar tanpa surat rujukan (紹介状) biasanya menarik biaya tambahan. Dengan asuransi, umumnya kamu membayar 30% biaya. Bawa お薬手帳 (buku catatan obat) tiap ke apotek.",
    langkah: [
      ["こんにちは。初診[しょしん]ですか。", "Konnichiwa. Shoshin desu ka.", "Halo. Ini kunjungan pertama?", [["はい、初[はじ]めてです。", "Hai, hajimete desu.", "Ya, baru pertama kali."], ["はい、二枚[にまい]ください。", "Hai, nimai kudasai.", "Ya, minta dua lembar."], ["いいえ、ラーメンです。", "Iie, rāmen desu.", "Bukan, ramen."]]],
      ["マイナンバーカードをお持[も]ちですか。", "Mai nanbā kādo o omochi desu ka.", "Apakah Anda membawa Kartu My Number?", [["はい、これです。", "Hai, kore desu.", "Ya, ini."], ["はい、毎日[まいにち]飲[の]みます。", "Hai, mainichi nomimasu.", "Ya, saya minum setiap hari."], ["いいえ、晴[は]れです。", "Iie, hare desu.", "Tidak, cerah."]], "", "Kartu asuransi kertas (保険証) sudah tidak diterbitkan sejak Desember 2024. Sekarang dipakai Kartu My Number yang didaftarkan sebagai kartu asuransi (マイナ保険証)."],
      ["この問診票[もんしんひょう]に書[か]いてください。", "Kono monshinhyō ni kaite kudasai.", "Tolong isi kuesioner kesehatan ini.", [["はい、わかりました。", "Hai, wakarimashita.", "Baik, saya mengerti."], ["はい、食[た]べました。", "Hai, tabemashita.", "Ya, sudah makan."], ["いいえ、書[か]きません。", "Iie, kakimasen.", "Tidak, saya tidak mau menulis.", "Kuesioner (問診票) wajib diisi supaya dokter tahu keluhanmu."]]],
      ["今日[きょう]はどうされましたか。", "Kyō wa dō saremashita ka.", "Hari ini keluhannya apa?", [["昨日[きのう]から熱[ねつ]があって、のどが痛[いた]いです。", "Kinō kara netsu ga atte, nodo ga itai desu.", "Sejak kemarin saya demam dan tenggorokan sakit."], ["明日[あした]から休[やす]みです。", "Ashita kara yasumi desu.", "Mulai besok saya libur."], ["熱[あつ]いお茶[ちゃ]が好[す]きです。", "Atsui ocha ga suki desu.", "Saya suka teh panas."]], "Perawat"],
      "antre",
      ["風邪[かぜ]ですね。薬[くすり]を出[だ]しますから、薬局[やっきょく]でもらってください。", "Kaze desu ne. Kusuri o dashimasu kara, yakkyoku de moratte kudasai.", "Ini flu. Saya beri resep obat, ambil di apotek ya.", [["わかりました。ありがとうございました。", "Wakarimashita. Arigatō gozaimashita.", "Baik. Terima kasih banyak."], ["いただきます。", "Itadakimasu.", "Selamat makan."], ["おやすみなさい。", "Oyasuminasai.", "Selamat tidur."]], "Dokter"],
      ["この薬[くすり]は一日[いちにち]三回[さんかい]、食後[しょくご]に飲[の]んでください。", "Kono kusuri wa ichinichi sankai, shokugo ni nonde kudasai.", "Minum obat ini tiga kali sehari, sesudah makan.", [["食後[しょくご]ですね。わかりました。", "Shokugo desu ne. Wakarimashita.", "Sesudah makan, ya. Baik."], ["一日[いちにち]十回[じゅっかい]ですね。", "Ichinichi jukkai desu ne.", "Sepuluh kali sehari, ya.", "Dengarkan lagi: 三回 = tiga kali."], ["ごちそうさまでした。", "Gochisōsama deshita.", "Terima kasih atas makanannya."]], "Apoteker 薬剤師", "食前 = sebelum makan, 食後 = sesudah makan, 食間 = di antara waktu makan (sekitar 2 jam sesudah makan)."],
    ] },
  kuyakusho: { ikon: "🏛️", nama: "Kantor kelurahan", jp: "区役所[くやくしょ]", staf: "Petugas loket", ringkas: "Lapor alamat baru, kartu izin tinggal, My Number, asuransi & pensiun",
    tips: "Bawa 在留カード dan paspor. Kalau nanti perlu bukti alamat (misalnya untuk bank atau kontrak HP), minta 住民票 (surat keterangan domisili) di kantor ini. Bingung? Minta 登録支援機関-mu menemani.",
    langkah: [
      ["こんにちは。今日[きょう]はどんなご用[よう]ですか。", "Konnichiwa. Kyō wa donna go-yō desu ka.", "Halo. Ada keperluan apa hari ini?", [["引[ひ]っ越[こ]してきました。転入届[てんにゅうとどけ]を出[だ]したいです。", "Hikkoshite kimashita. Tennyū todoke o dashitai desu.", "Saya baru pindah ke sini. Saya mau menyerahkan laporan pindah masuk."], ["切手[きって]を三枚[さんまい]ください。", "Kitte o sanmai kudasai.", "Minta tiga lembar perangko.", "Perangko dijual di kantor pos atau konbini."], ["髪[かみ]を短[みじか]くしてください。", "Kami o mijikaku shite kudasai.", "Tolong potong rambut saya pendek."]], "", "Laporan alamat (転入届) wajib diserahkan dalam 14 hari sejak mulai tinggal di alamat baru."],
      "antre",
      ["在留[ざいりゅう]カードとパスポートをお願[ねが]いします。", "Zairyū kādo to pasupōto o onegai shimasu.", "Kartu izin tinggal dan paspornya, silakan.", [["はい、どうぞ。", "Hai, dōzo.", "Ya, silakan."], ["いいえ、けっこうです。", "Iie, kekkō desu.", "Tidak, terima kasih."], ["はい、いただきます。", "Hai, itadakimasu.", "Ya, saya terima (makan)."]]],
      ["この紙[かみ]に、新[あたら]しい住所[じゅうしょ]を書[か]いてください。", "Kono kami ni, atarashii jūsho o kaite kudasai.", "Tolong tulis alamat barumu di kertas ini.", [["はい。アパートの名前[なまえ]と部屋[へや]の番号[ばんごう]も書[か]きますね。", "Hai. Apāto no namae to heya no bangō mo kakimasu ne.", "Baik. Nama apartemen dan nomor kamar juga saya tulis, ya."], ["住所[じゅうしょ]はインドネシアです。", "Jūsho wa Indoneshia desu.", "Alamat saya Indonesia.", "Yang diminta alamat barumu di Jepang."], ["書[か]いてください。", "Kaite kudasai.", "Tolong tulis."]]],
      ["在留[ざいりゅう]カードの裏[うら]に、新[あたら]しい住所[じゅうしょ]を書[か]きました。", "Zairyū kādo no ura ni, atarashii jūsho o kakimashita.", "Alamat baru sudah saya tulis di balik kartu izin tinggal.", [["ありがとうございます。", "Arigatō gozaimasu.", "Terima kasih."], ["いってきます。", "Ittekimasu.", "Saya berangkat dulu."], ["はじめまして。", "Hajimemashite.", "Salam kenal."]]],
      ["マイナンバーの通知[つうち]は、あとで郵便[ゆうびん]で届[とど]きます。", "Mai nanbā no tsūchi wa, ato de yūbin de todokimasu.", "Pemberitahuan nomor My Number nanti dikirim lewat pos.", [["わかりました。カードも作[つく]りたいです。", "Wakarimashita. Kādo mo tsukuritai desu.", "Baik. Saya juga ingin membuat kartunya."], ["明日[あした]、雨[あめ]が降[ふ]ります。", "Ashita, ame ga furimasu.", "Besok hujan."], ["はい、電話[でんわ]を食[た]べます。", "Hai, denwa o tabemasu.", "Ya, saya makan telepon."]], "", "Kartu My Number juga dipakai sebagai kartu asuransi kesehatan. Pembuatannya bisa makan waktu sekitar satu bulan atau lebih, jadi ajukan secepatnya."],
      ["健康保険[けんこうほけん]と年金[ねんきん]は、会社[かいしゃ]で入[はい]っていますか。", "Kenkō hoken to nenkin wa, kaisha de haitte imasu ka.", "Asuransi kesehatan dan pensiun, sudah ikut lewat perusahaan?", [["まだわかりません。会社[かいしゃ]に聞[き]いてみます。", "Mada wakarimasen. Kaisha ni kiite mimasu.", "Belum tahu. Saya akan tanya ke perusahaan."], ["はい、毎日[まいにち]入[はい]ります。お風呂[ふろ]が好[す]きです。", "Hai, mainichi hairimasu. Ofuro ga suki desu.", "Ya, saya masuk tiap hari. Saya suka berendam.", "入る di sini artinya ikut serta (asuransi), bukan masuk bak mandi."], ["年金[ねんきん]は要[い]りません。", "Nenkin wa irimasen.", "Saya tidak perlu pensiun.", "Asuransi kesehatan dan pensiun itu wajib."]], "", "Pekerja perusahaan biasanya ikut 健康保険 dan 厚生年金 lewat kantor. Kalau tidak, kamu mendaftar sendiri 国民健康保険 dan 国民年金 di kantor kelurahan. Keduanya wajib."],
    ] },
  pos: { ikon: "📮", nama: "Kantor pos", jp: "郵便局[ゆうびんきょく]", staf: "Petugas pos", ringkas: "Kirim paket ke Indonesia, beli perangko, antar ulang",
    tips: "Korek api, semprotan (spray), dan baterai litium yang lepas tidak boleh dikirim ke luar negeri lewat pos udara. Simpan nomor resi (追跡番号) untuk melacak paketmu.",
    langkah: [
      ["いらっしゃいませ。", "Irasshaimase.", "Selamat datang.", [["この荷物[にもつ]をインドネシアに送[おく]りたいです。", "Kono nimotsu o Indoneshia ni okuritai desu.", "Saya mau mengirim paket ini ke Indonesia."], ["ホットコーヒーをください。", "Hotto kōhī o kudasai.", "Minta kopi panas."], ["髪[かみ]を切[き]ってください。", "Kami o kitte kudasai.", "Tolong potong rambut saya."]]],
      ["ＥＭＳと航空便[こうくうびん]がありますが、どちらにしますか。", "Ī emu esu to kōkūbin ga arimasu ga, dochira ni shimasu ka.", "Ada EMS dan pos udara biasa. Mau yang mana?", [["急[いそ]いでいるので、ＥＭＳでお願[ねが]いします。", "Isoide iru node, ī emu esu de onegai shimasu.", "Saya buru-buru, jadi EMS saja."], ["はい、そうです。", "Hai, sō desu.", "Ya, betul.", "Pertanyaannya \"yang mana\", jadi sebutkan pilihanmu."], ["電車[でんしゃ]でお願[ねが]いします。", "Densha de onegai shimasu.", "Dengan kereta, ya."]], "", "EMS paling cepat dan bisa dilacak, tapi lebih mahal. Pos udara biasa lebih murah dan lebih lama."],
      ["中[なか]には何[なに]が入[はい]っていますか。", "Naka ni wa nani ga haitte imasu ka.", "Isinya apa?", [["服[ふく]とお菓子[かし]です。", "Fuku to okashi desu.", "Baju dan camilan."], ["ライターとスプレーです。", "Raitā to supurē desu.", "Korek api dan semprotan.", "Korek api dan spray tidak boleh dikirim lewat pos udara."], ["わかりません。", "Wakarimasen.", "Tidak tahu.", "Isi paket harus kamu tulis di formulir."]]],
      ["このラベルに、住所[じゅうしょ]と中身[なかみ]を書[か]いてください。", "Kono raberu ni, jūsho to nakami o kaite kudasai.", "Tolong tulis alamat dan isi paket di label ini.", [["英語[えいご]で書[か]いてもいいですか。", "Eigo de kaite mo ii desu ka.", "Boleh saya tulis dalam bahasa Inggris?"], ["いいえ、書[か]きたくないです。", "Iie, kakitaku nai desu.", "Tidak, saya tidak mau menulis."], ["はい、おいしいです。", "Hai, oishii desu.", "Ya, enak."]]],
      ["はい、英語[えいご]で大丈夫[だいじょうぶ]です。ほかに何[なに]かありますか。", "Hai, eigo de daijōbu desu. Hoka ni nani ka arimasu ka.", "Ya, bahasa Inggris tidak apa-apa. Ada lagi?", [["切手[きって]を五枚[ごまい]ください。", "Kitte o gomai kudasai.", "Minta lima lembar perangko."], ["魚[さかな]を五匹[ごひき]ください。", "Sakana o gohiki kudasai.", "Minta lima ekor ikan."], ["いってらっしゃい。", "Itterasshai.", "Hati-hati di jalan."]]],
      ["家[いえ]にいないときは、ポストに不在票[ふざいひょう]が入[はい]りますよ。", "Ie ni inai toki wa, posuto ni fuzaihyō ga hairimasu yo.", "Kalau kamu tidak di rumah, kertas pemberitahuan dimasukkan ke kotak pos.", [["じゃあ、再配達[さいはいたつ]を頼[たの]めばいいですね。", "Jā, saihaitatsu o tanomeba ii desu ne.", "Berarti saya tinggal minta antar ulang, ya."], ["じゃあ、ポストを捨[す]てます。", "Jā, posuto o sutemasu.", "Kalau begitu, kotak posnya saya buang."], ["おかえりなさい。", "Okaerinasai.", "Selamat datang kembali (di rumah)."]], "", "Antar ulang (再配達) bisa diminta lewat telepon, situs web, atau kode QR di kertas 不在票."],
    ] },
  bank: { ikon: "🏦", nama: "Bank", jp: "銀行[ぎんこう]", staf: "Petugas bank", ringkas: "Buka rekening, kartu ATM, kirim uang ke rumah",
    tips: "Jangan pernah menjual, meminjamkan, atau memberikan rekening dan kartu ATM-mu kepada siapa pun, termasuk saat pulang ke Indonesia: itu kejahatan di Jepang. Sebelum pulang, tutup rekeningmu. Syarat buka rekening tiap bank berbeda; tanyakan ke perusahaan atau lembaga pendukungmu.",
    langkah: [
      ["いらっしゃいませ。ご用件[ようけん]をお伺[うかが]いします。", "Irasshaimase. Go-yōken o oukagai shimasu.", "Selamat datang. Ada keperluan apa?", [["口座[こうざ]を開[ひら]きたいです。", "Kōza o hirakitai desu.", "Saya mau membuka rekening."], ["窓[まど]を開[あ]けたいです。", "Mado o aketai desu.", "Saya mau membuka jendela.", "開く (hiraku) untuk rekening, 開ける (akeru) untuk jendela."], ["お腹[なか]が空[す]きました。", "Onaka ga sukimashita.", "Saya lapar."]]],
      "antre",
      ["在留[ざいりゅう]カードをお願[ねが]いします。お仕事[しごと]は何[なん]ですか。", "Zairyū kādo o onegai shimasu. O-shigoto wa nan desu ka.", "Kartu izin tinggalnya, silakan. Pekerjaan Anda apa?", [["はい、どうぞ。食品工場[しょくひんこうじょう]で働[はたら]いています。", "Hai, dōzo. Shokuhin kōjō de hataraite imasu.", "Silakan. Saya bekerja di pabrik makanan."], ["はい、どうぞ。仕事[しごと]は嫌[きら]いです。", "Hai, dōzo. Shigoto wa kirai desu.", "Silakan. Saya benci kerja."], ["いいえ、ありません。", "Iie, arimasen.", "Tidak, tidak ada.", "Tanpa kartu izin tinggal, rekening tidak bisa dibuka."]]],
      ["暗証番号[あんしょうばんごう]を四桁[よんけた]で決[き]めてください。", "Anshō bangō o yonketa de kimete kudasai.", "Tentukan PIN empat angka.", [["はい。誕生日[たんじょうび]じゃない番号[ばんごう]にします。", "Hai. Tanjōbi ja nai bangō ni shimasu.", "Baik. Saya pakai angka yang bukan tanggal lahir."], ["友達[ともだち]に決[き]めてもらいます。", "Tomodachi ni kimete moraimasu.", "Biar teman yang menentukan.", "PIN jangan pernah diberi tahu siapa pun."], ["四[よん]キロです。", "Yon kiro desu.", "Empat kilo."]]],
      ["キャッシュカードは、一[いち]、二週間[にしゅうかん]で家[いえ]に届[とど]きます。", "Kyasshu kādo wa, ichi, nishūkan de ie ni todokimasu.", "Kartu ATM akan sampai di rumah dalam satu atau dua minggu.", [["わかりました。待[ま]っています。", "Wakarimashita. Matte imasu.", "Baik. Saya tunggu."], ["はい、毎週[まいしゅう]行[い]きます。", "Hai, maishū ikimasu.", "Ya, saya pergi tiap minggu."], ["いただきます。", "Itadakimasu.", "Selamat makan."]]],
      ["国[くに]に送金[そうきん]しますか。", "Kuni ni sōkin shimasu ka.", "Mau kirim uang ke negara asal?", [["はい。毎月[まいつき]、家族[かぞく]に送[おく]りたいです。", "Hai. Maitsuki, kazoku ni okuritai desu.", "Ya. Saya ingin mengirim ke keluarga tiap bulan."], ["はい。友達[ともだち]に口座[こうざ]を売[う]ります。", "Hai. Tomodachi ni kōza o urimasu.", "Ya. Saya jual rekening ke teman.", "Menjual atau meminjamkan rekening adalah kejahatan di Jepang."], ["いいえ、国[くに]は大[おお]きいです。", "Iie, kuni wa ōkii desu.", "Tidak, negaranya besar."]], "", "Kirim uang ke luar negeri lewat bank atau jasa transfer resmi yang terdaftar. Bandingkan biaya dan kursnya."],
    ] },
  super: { ikon: "🛒", nama: "Supermarket", jp: "スーパー", staf: "Pegawai supermarket", ringkas: "Cari barang, stiker diskon, cek daging babi, kasir mandiri",
    tips: "Kantong plastik di kasir berbayar sejak Juli 2020, jadi biasakan bawa tas sendiri (マイバッグ). Menjelang malam, lauk dan bento sering diberi stiker 割引 (diskon) atau 半額 (setengah harga).",
    langkah: [
      ["いらっしゃいませ。何[なに]かお探[さが]しですか。", "Irasshaimase. Nani ka osagashi desu ka.", "Selamat datang. Sedang mencari sesuatu?", [["はい、卵[たまご]はどこですか。", "Hai, tamago wa doko desu ka.", "Ya, telur di mana?"], ["はい、元気[げんき]です。", "Hai, genki desu.", "Ya, saya sehat."], ["いいえ、三[みっ]つです。", "Iie, mittsu desu.", "Tidak, tiga buah."]]],
      ["卵[たまご]は、三番[さんばん]の棚[たな]にあります。", "Tamago wa, sanban no tana ni arimasu.", "Telur ada di rak nomor tiga.", [["ありがとうございます。", "Arigatō gozaimasu.", "Terima kasih."], ["三番[さんばん]、どうぞ。", "Sanban, dōzo.", "Nomor tiga, silakan."], ["ごちそうさまでした。", "Gochisōsama deshita.", "Terima kasih atas makanannya."]]],
      ["このシール、半額[はんがく]ですよ。夜[よる]は安[やす]くなります。", "Kono shīru, hangaku desu yo. Yoru wa yasuku narimasu.", "Stiker ini artinya setengah harga. Malam hari jadi murah.", [["本当[ほんとう]ですか。じゃあ、これにします。", "Hontō desu ka. Jā, kore ni shimasu.", "Benarkah? Kalau begitu, saya ambil ini."], ["シールを食[た]べます。", "Shīru o tabemasu.", "Saya makan stikernya."], ["半分[はんぶん]、寝[ね]ます。", "Hanbun, nemasu.", "Setengahnya saya tidur."]]],
      ["何[なに]か質問[しつもん]はありますか。", "Nani ka shitsumon wa arimasu ka.", "Ada pertanyaan?", [["このお弁当[べんとう]に豚肉[ぶたにく]は入[はい]っていますか。", "Kono obentō ni butaniku wa haitte imasu ka.", "Apakah bento ini ada daging babinya?"], ["はい、明日[あした]です。", "Hai, ashita desu.", "Ya, besok."], ["質問[しつもん]は高[たか]いです。", "Shitsumon wa takai desu.", "Pertanyaannya mahal."]]],
      ["はい、入[はい]っています。ラベルの「豚」が豚肉[ぶたにく]です。", "Hai, haitte imasu. Raberu no \"buta\" ga butaniku desu.", "Ya, ada. Huruf 豚 di label artinya daging babi.", [["教[おし]えてくれて、ありがとうございます。", "Oshiete kurete, arigatō gozaimasu.", "Terima kasih sudah memberi tahu."], ["いただきます。", "Itadakimasu.", "Selamat makan."], ["おやすみなさい。", "Oyasuminasai.", "Selamat tidur."]], "", "Cek label bahan (原材料): 豚・ポーク = babi, ラード = lemak babi, ゼラチン bisa dari babi. Alkohol: アルコール, 酒, みりん."],
      ["セルフレジはあちらです。袋[ふくろ]はお持[も]ちですか。", "Serufu reji wa achira desu. Fukuro wa omochi desu ka.", "Kasir mandiri di sebelah sana. Bawa kantong?", [["はい、マイバッグがあります。", "Hai, mai baggu ga arimasu.", "Ya, saya bawa tas sendiri."], ["はい、袋[ふくろ]を食[た]べます。", "Hai, fukuro o tabemasu.", "Ya, saya makan kantongnya."], ["いいえ、レジは寒[さむ]いです。", "Iie, reji wa samui desu.", "Tidak, kasirnya dingin."]], "", "Di kasir mandiri (セルフレジ): pindai barkode tiap barang, pilih cara bayar, lalu tekan お会計 (bayar)."],
    ] },
  hp: { ikon: "📱", nama: "Toko HP", jp: "携帯[けいたい]ショップ", staf: "Pegawai toko HP", ringkas: "Kontrak HP dan kartu SIM",
    tips: "Jangan pernah menjual atau meminjamkan HP atau kartu SIM atas namamu ke orang lain: bisa dipakai untuk penipuan dan kamu ikut kena masalah hukum. Sebelum pulang ke Indonesia, batalkan kontraknya (解約).",
    langkah: [
      ["いらっしゃいませ。今日[きょう]はどうされましたか。", "Irasshaimase. Kyō wa dō saremashita ka.", "Selamat datang. Ada yang bisa dibantu hari ini?", [["スマホの契約[けいやく]をしたいです。", "Sumaho no keiyaku o shitai desu.", "Saya mau membuat kontrak HP."], ["お腹[なか]が痛[いた]いです。", "Onaka ga itai desu.", "Perut saya sakit.", "Itu jawaban untuk dokter."], ["口座[こうざ]を開[ひら]きたいです。", "Kōza o hirakitai desu.", "Saya mau membuka rekening.", "Itu di bank."]]],
      "antre",
      ["在留[ざいりゅう]カードと、キャッシュカードかクレジットカードはありますか。", "Zairyū kādo to, kyasshu kādo ka kurejitto kādo wa arimasu ka.", "Ada kartu izin tinggal dan kartu ATM atau kartu kredit?", [["はい、在留[ざいりゅう]カードとキャッシュカードがあります。", "Hai, zairyū kādo to kyasshu kādo ga arimasu.", "Ya, ada kartu izin tinggal dan kartu ATM."], ["はい、ポイントカードがあります。", "Hai, pointo kādo ga arimasu.", "Ya, ada kartu poin.", "Untuk bayar bulanan perlu rekening bank atau kartu kredit."], ["いいえ、何[なに]も持[も]っていません。", "Iie, nani mo motte imasen.", "Tidak, saya tidak bawa apa-apa.", "Tanpa identitas dan cara bayar, kontrak tidak bisa dibuat."]]],
      ["データはどのくらい使[つか]いますか。", "Dēta wa dono kurai tsukaimasu ka.", "Kira-kira pakai data berapa banyak?", [["家族[かぞく]とビデオ通話[つうわ]をするので、たくさん使[つか]います。", "Kazoku to bideo tsūwa o suru node, takusan tsukaimasu.", "Saya sering video call dengan keluarga, jadi banyak."], ["データは青[あお]いです。", "Dēta wa aoi desu.", "Datanya biru."], ["五時[ごじ]に起[お]きます。", "Goji ni okimasu.", "Saya bangun jam lima."]]],
      ["格安[かくやす]ＳＩＭなら、毎月[まいつき]の料金[りょうきん]が安[やす]いですよ。", "Kakuyasu shimu nara, maitsuki no ryōkin ga yasui desu yo.", "Kalau pakai SIM murah, biaya bulanannya murah, lho.", [["そうですか。じゃあ、格安[かくやす]ＳＩＭにします。", "Sō desu ka. Jā, kakuyasu shimu ni shimasu.", "Oh begitu. Kalau begitu, saya pakai SIM murah."], ["高[たか]いほうがおいしいです。", "Takai hō ga oishii desu.", "Yang mahal lebih enak."], ["ＳＩＭは食[た]べません。", "Shimu wa tabemasen.", "Saya tidak makan SIM."]]],
      ["契約期間[けいやくきかん]と解約[かいやく]の料金[りょうきん]を確認[かくにん]してください。", "Keiyaku kikan to kaiyaku no ryōkin o kakunin shite kudasai.", "Tolong cek masa kontrak dan biaya pembatalan.", [["はい、よく読[よ]んでからサインします。", "Hai, yoku yonde kara sain shimasu.", "Baik, saya baca dulu baru tanda tangan."], ["読[よ]まないでサインします。", "Yomanaide sain shimasu.", "Saya tanda tangan tanpa membaca.", "Jangan tanda tangan kontrak yang belum kamu pahami."], ["はい、おやすみなさい。", "Hai, oyasuminasai.", "Ya, selamat tidur."]]],
    ] },
  bosai: { ikon: "🌳", nama: "Taman & siaga gempa", jp: "公園[こうえん]・防災[ぼうさい]", staf: "Warga setempat", ringkas: "Tempat evakuasi dan apa yang dilakukan saat gempa",
    tips: "Cari tahu sekarang tempat evakuasi (避難場所) dekat rumah dan tempat kerjamu, dan sepakati titik kumpul dengan teman serumah. Nomor darurat: 110 polisi, 119 pemadam kebakaran & ambulans.",
    langkah: [
      ["こんにちは。この公園[こうえん]は、地震[じしん]のときの避難場所[ひなんばしょ]ですよ。", "Konnichiwa. Kono kōen wa, jishin no toki no hinan basho desu yo.", "Halo. Taman ini tempat evakuasi saat gempa, lho.", [["そうなんですか。知[し]りませんでした。", "Sō nan desu ka. Shirimasen deshita.", "Oh, begitu? Saya tidak tahu."], ["はい、地震[じしん]が好[す]きです。", "Hai, jishin ga suki desu.", "Ya, saya suka gempa."], ["いいえ、ここは駅[えき]です。", "Iie, koko wa eki desu.", "Bukan, ini stasiun."]], "", "Tempat evakuasi biasanya taman atau sekolah, ditandai papan hijau bergambar orang berlari."],
      ["大[おお]きい地震[じしん]が来[き]たら、まず何[なに]をしますか。", "Ōkii jishin ga kitara, mazu nani o shimasu ka.", "Kalau gempa besar datang, apa yang pertama kamu lakukan?", [["机[つくえ]の下[した]に入[はい]って、頭[あたま]を守[まも]ります。", "Tsukue no shita ni haitte, atama o mamorimasu.", "Masuk ke bawah meja dan melindungi kepala."], ["すぐ外[そと]に走[はし]って出[で]ます。", "Sugu soto ni hashitte demasu.", "Langsung lari keluar.", "Saat masih berguncang, lari keluar berbahaya: kaca dan genteng bisa jatuh."], ["エレベーターに乗[の]ります。", "Erebētā ni norimasu.", "Naik lift.", "Lift bisa berhenti dan kamu terkurung."]]],
      ["揺[ゆ]れが止[と]まったら、どうしますか。", "Yure ga tomattara, dō shimasu ka.", "Kalau guncangannya berhenti, apa yang kamu lakukan?", [["火[ひ]を消[け]して、階段[かいだん]でここに来[き]ます。", "Hi o keshite, kaidan de koko ni kimasu.", "Mematikan api, lalu ke sini lewat tangga."], ["エレベーターで来[き]ます。", "Erebētā de kimasu.", "Datang naik lift.", "Setelah gempa, pakai tangga."], ["すぐお風呂[ふろ]に入[はい]ります。", "Sugu ofuro ni hairimasu.", "Langsung mandi berendam."]]],
      ["家[いえ]に水[みず]と食[た]べ物[もの]はありますか。", "Ie ni mizu to tabemono wa arimasu ka.", "Di rumah ada persediaan air dan makanan?", [["まだです。三日分[みっかぶん]、買[か]っておきます。", "Mada desu. Mikkabun, katte okimasu.", "Belum. Saya akan beli untuk tiga hari."], ["はい、ジュースが一本[いっぽん]あります。", "Hai, jūsu ga ippon arimasu.", "Ya, ada satu botol jus.", "Siapkan minimal untuk 3 hari: sekitar 3 liter air per orang per hari."], ["いいえ、地震[じしん]は来[き]ません。", "Iie, jishin wa kimasen.", "Tidak, gempa tidak akan datang."]]],
      ["スマホに、防災[ぼうさい]アプリを入[い]れておくと安心[あんしん]ですよ。", "Sumaho ni, bōsai apuri o irete oku to anshin desu yo.", "Pasang aplikasi siaga bencana di HP, biar tenang.", [["いいですね。今日[きょう]入[い]れます。", "Ii desu ne. Kyō iremasu.", "Bagus. Hari ini saya pasang."], ["アプリは食[た]べられません。", "Apuri wa taberaremasen.", "Aplikasi tidak bisa dimakan."], ["はい、さようなら。", "Hai, sayōnara.", "Ya, selamat tinggal."]], "", "Contoh: aplikasi Safety tips dari Badan Pariwisata Jepang memberi peringatan gempa, tsunami, dan cuaca dalam banyak bahasa."],
    ] },
};

Object.assign(URUSAN, SARANA.URUSAN);

/** alat = { root, W(), esc }: dipasang ke window.DN oleh dunia.js. Papan jalan di peta: { aksi: "dn", fn: "kota" } */
export function pasangKota(DN, { root, W, esc }) {
  let jam = 0;
  const sudah = () => { try { return JSON.parse(localStorage.getItem(K)) || []; } catch (e) { return []; } };
  const kotak = (html) => { const el = root(); if (!el) return; clearInterval(jam); DN.tutupDlg(); W().dialog = "kota"; W().jalur = null; el.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-bdr" id="dn-dlg">${html}</div>`); return document.getElementById("dn-dlg"); };
  const bunyi = (jp, lalu) => { const t = jp.replace(/\[[^\]]*\]/g, ""), k = Suara.kunci(t); Suara.putar(k, t, lalu); return k; };   // tanpa klip: dibacakan suara perangkat
  const artinya = (a) => immerse() ? `<details class="dn-arti"><summary>Artinya</summary>${esc(a)}</details>` : `<p class="dn-arti">${esc(a)}</p>`;
  const ucapan = (jp, ro, arti) => `<p class="dn-jp" lang="ja">「${furi(jp)}」 <button class="dn-spk" onclick="DN.putar('${bunyi(jp)}')" aria-label="Dengarkan lagi">🔊</button></p><p><i>${esc(ro)}</i></p>${artinya(arti)}`;
  const tutup = `<button class="btn ghost" onclick="DN.tutupDlg()">Nanti dulu</button>`;
  const kepala = (u, n) => `<small>${u.ikon} ${esc(u.nama)} · ${n + 1}/${u.langkah.length}</small><br>`;

  function langkah(id, n) {
    const u = URUSAN[id], l = u.langkah[n];
    if (!l) return beres(id);
    if (l === "antre") return antre(id, n);
    const [jp, ro, arti, pilihan, siapa, catatan] = l;
    const d = kotak(`${kepala(u, n)}<b>${esc(siapa || u.staf)}</b>${ucapan(jp, ro, arti)}${catatan ? `<p><small>💡 ${esc(catatan)}</small></p>` : ""}<div id="dn-bdr-p" role="status"></div>
      <div class="dn-jwb">${acak(pilihan.map((p, i) => [p, i])).map(([[pj, pr, pa], i]) => `<button class="btn" data-i="${i}" lang="ja">${furi(pj)}<small lang="id">${esc(pr)}${immerse() ? "" : " · " + esc(pa)}</small></button>`).join("")}</div>${tutup}`);
    if (!d) return;
    d.querySelectorAll(".dn-jwb .btn").forEach(b => { b.onclick = () => {
      const p = pilihan[b.dataset.i];
      if (+b.dataset.i) { b.disabled = true; window.Musik?.sfx("salah"); bunyi("すみません、もう一度[いちど]お願[ねが]いします。"); d.querySelector("#dn-bdr-p").innerHTML = `<p><span lang="ja">「${furi("すみません、もう一度[いちど]お願[ねが]いします。")}」</span><br>Kamu bilang: ${esc(p[2])}. ${esc(p[3] || "Kurang pas di sini, coba lagi.")}</p>`; return; }
      window.Musik?.sfx("benar"); d.querySelectorAll(".btn").forEach(x => { x.disabled = true; });
      let lewat = 0; const maju = () => { if (!lewat++ && d.isConnected) langkah(id, n + 1); };
      bunyi(p[0], maju); setTimeout(maju, Suara.aktif() ? 3500 : 300);
    }; });
  }
  /* tugas kecil: ambil nomor antrean, tunggu, lalu jawab saat nomormu dipanggil */
  function antre(id, n) {
    const ku = 10 + Math.floor(Math.random() * 80); let kini = ku - 3;
    const d = kotak(`${kepala(URUSAN[id], n)}<b lang="ja">${furi("番号札[ばんごうふだ]")} · Nomor antrean</b><div class="dn-dapat" aria-hidden="true">🎫</div><p>Nomormu <b>${ku}</b>. Tunggu, lalu tekan <b lang="ja">はい</b> saat nomormu dipanggil.</p><p class="dn-jp" lang="ja" id="dn-kota-pgl"></p><div id="dn-bdr-p" role="status"></div><button class="btn" lang="ja">はい！</button> ${tutup}`);
    if (!d) return;
    const panggil = () => { const t = `${kini}番[ばん]の方[かた]、どうぞ。`; d.querySelector("#dn-kota-pgl").innerHTML = `「${furi(t)}」`; bunyi(t); };
    panggil(); jam = setInterval(() => { if (!d.isConnected) return clearInterval(jam); if (kini < ku) { kini++; panggil(); } }, 2800);
    d.querySelector("#dn-kota-pgl ~ .btn").onclick = () => {
      if (kini !== ku) { window.Musik?.sfx("salah"); d.querySelector("#dn-bdr-p").textContent = `Belum. Yang dipanggil nomor ${kini}, nomormu ${ku}.`; return; }
      window.Musik?.sfx("benar"); langkah(id, n + 1);
    };
  }
  function beres(id) {
    const u = URUSAN[id], s = sudah(); if (!s.includes(id)) localStorage.setItem(K, JSON.stringify([...s, id]));
    window.Musik?.sfx("lulus"); DN.catat?.("urusan:" + id);   // misi bercerita (dunia-hati.js)
    kotak(`<div class="dn-dapat" aria-hidden="true">${u.ikon}</div><b>Selesai: ${esc(u.nama)} <span lang="ja">${furi(u.jp)}</span></b><p>💡 ${esc(u.tips)}</p><button class="btn" onclick="DN.kota()">Urusan lain</button> <button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button>`);
  }
  Object.assign(DN, {
    kota() {
      const s = sudah();
      kotak(`<b>Jalan ke Nezu</b><p>Mau mengurus apa hari ini? Tiap tempat berisi percakapan langkah demi langkah.</p>
        <div class="dn-jwb">${Object.entries(URUSAN).filter(([id]) => !/^(pachinko|diskotik)$/.test(id)).map(([id, u]) => `<button class="btn" onclick="DN.urusan('${id}')">${u.ikon} ${esc(u.nama)} <span lang="ja">${furi(u.jp)}</span>${s.includes(id) ? " ✓" : ""}<small>${esc(u.ringkas)}</small></button>`).join("")}</div>${tutup}`);
    },
    urusan(t) { const id = typeof t === "object" ? t?.urusan || t?.id : t; if (URUSAN[id]) langkah(id, 0); },   // id, atau titik peta { urusan } / { id }
  });
}
