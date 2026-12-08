# Penjelasan, rumus, catatan, tabel versi Shirose — bab 1–17 (A1, tanpa perubahan bentuk kata kerja)
T = lambda judul, kepala, baris, cat='': dict(j=judul, h=kepala, r=baris, c=cat)
TULIS = {
'0-101': dict(
  p='Salam dipakai sesuai waktu dan sesuai siapa lawan bicaramu. Ke atasan, guru, atau orang yang baru dikenal, pakai versi panjang (ございます／ます). Ke teman dekat, versi pendek sudah cukup. Di kelas juga ada beberapa kalimat siap pakai berakhiran ～てください untuk minta guru mengulang atau memperlambat; hafalkan saja sebagai satu paket.',
  r=['Sopan: おはようございます／ありがとうございます／お疲れさまです', 'Akrab: おはよう／ありがとう／お疲れ', 'Kelas: もう一度お願いします／ゆっくり言ってください'],
  n='こんにちは dan こんばんは tidak punya versi panjang; ke siapa pun bentuknya sama.',
  t=[T('Salam per waktu', ['Waktu', 'Sopan', 'Akrab'], [['Pagi', 'おはようございます', 'おはよう'], ['Siang', 'こんにちは', 'こんにちは'], ['Malam', 'こんばんは', 'こんばんは'], ['Pulang duluan', 'お先に失礼します', 'じゃあ、また'], ['Mau tidur', 'おやすみなさい', 'おやすみ']])]),
'0-301': dict(
  p='です adalah "penutup sopan" untuk kalimat kata benda, artinya kira-kira "adalah". Untuk menyebut sesuatu tentang sebuah topik, pakai pola N1 は N2 です: N1 jadi topik, N2 jadi keterangannya. Kalau topiknya sudah jelas (misalnya saat memperkenalkan diri), topik boleh tidak diucapkan.',
  r=['[KB] ＋ です', '[KB1] ＋ は ＋ [KB2] ＋ です'],
  n='は sebagai partikel dibaca "wa", bukan "ha".'),
'0-902': dict(
  p='から menandai titik mulai, まで menandai titik akhir. Bisa untuk waktu (jam, hari, tanggal) maupun tempat. Boleh dipakai berpasangan atau salah satu saja.',
  r=['[waktu／tempat A] ＋ から ＋ [waktu／tempat B] ＋ まで', 'Tanya: 何時からですか／何日までですか'],
  n='Kalau hanya pakai から atau まで, kalimatnya tetap bisa ditutup dengan です: 休みは5日までです.'),
'0-903': dict(
  p='Pola untuk menjawab "kapan kamu bisa?". Hari atau jam yang cocok ditandai が lalu ditutup いいです. Kalau tidak bisa, jangan langsung bilang "tidak", cukup gantung kalimatnya dengan ちょっと….',
  r=['[hari／jam] ＋ が ＋ いいです', 'Tanya: いつがいいですか／何時がいいですか', 'Menolak halus: [hari／jam] ＋ は、ちょっと…'],
  n='だめです juga bisa dipakai, tapi terdengar lebih tegas.'),
'0-1101': dict(
  p='Cara paling dasar menanyakan "apa". Benda atau hal yang ditanyakan dijadikan topik dengan は, lalu ditutup 何ですか. 何 dibaca なん sebelum です, satuan hitung, atau bunyi t/d/n; selain itu biasanya なに.',
  r=['[KB] ＋ は ＋ 何ですか', 'Jawab: [KB] ＋ です'],
  n='Contoh baca: 何ですか (なん), 何時 (なん), 何が (なに).'),
'1-306': dict(
  p='や dipakai untuk menyebut beberapa contoh saja dari daftar yang lebih panjang. など di akhir menegaskan "dan sebagainya". Bedanya dengan と: と menyebut semuanya, や hanya sebagian.',
  r=['[KB1] ＋ や ＋ [KB2] ＋（など）'],
  n='など boleh dihilangkan, artinya tetap "antara lain".'),
'1-307': dict(
  p='とか mirip や (menyebut contoh), tapi lebih santai dan sering dipakai dalam obrolan. Biasanya とか diulang setelah setiap contoh.',
  r=['[KB1] ＋ とか、[KB2] ＋ とか'],
  n='Untuk tulisan resmi lebih baik pakai や～など.'),
'0-303': dict(
  p='Pertanyaan singkat: cukup sebut topiknya lalu は dengan nada naik. Dipakai saat menanyakan balik ("kalau kamu?") atau menanyakan data seperti nama dan pekerjaan. Tambah お／ご di depan kata benda supaya lebih sopan.',
  r=['[KB] ＋ は？（nada naik）', 'Sopan: お名前は？／お仕事は？／ご出身は？'],
  n='Jangan pakai お／ご untuk hal milik sendiri.'),
'0-304': dict(
  p='Kalimat tanya dibuat sangat gampang: tambahkan か di akhir kalimat sopan dan naikkan nadanya. Urutan kata tidak berubah. Untuk memanggil lawan bicara, orang Jepang memakai nama ＋ さん, bukan あなた.',
  r=['[kalimat] ＋ か（nada naik）', 'Jawab: はい、～です／いいえ、～じゃないです'],
  n='さん tidak dipakai untuk nama sendiri.'),
'0-305': dict(
  p='も artinya "juga". も menggantikan は (atau が) di kalimat. Untuk menjawab "saya juga" cukup 私もです.',
  r=['[KB] ＋ も ＋ ～です', 'Singkat: [KB] ＋ もです'],
  n='Salah umum: 私はもです. Yang benar 私もです (は hilang).'),
'0-1601': dict(
  p='これ／それ／あれ menunjuk benda tanpa menyebut namanya. Pilihannya tergantung jarak benda dari pembicara dan pendengar. いくら menanyakan harga. は boleh dihilangkan dalam percakapan.',
  r=['これ／それ／あれ ＋（は）＋ いくらですか', 'Jawab: [angka] ＋ 円です'],
  n='Kata tanya bendanya: どれ (yang mana).',
  t=[T('Kata tunjuk こ・そ・あ・ど', ['', 'Benda', 'Di depan KB', 'Tempat'], [['こ (dekat saya)', 'これ', 'この N', 'ここ'], ['そ (dekat kamu)', 'それ', 'その N', 'そこ'], ['あ (jauh dari kita)', 'あれ', 'あの N', 'あそこ'], ['ど (tanya)', 'どれ', 'どの N', 'どこ']])]),
'2-702': dict(
  p='で setelah jumlah atau total artinya "kalau dihitung semuanya". Sering dipakai kasir atau saat menghitung harga paket.',
  r=['[jumlah／全部] ＋ で ＋ [harga] ＋ です'],
  n='全部で (zenbu de) = totalnya.'),
'0-1603': dict(
  p='ずつ artinya "masing-masing sebanyak". Ditaruh langsung setelah angka, biasanya saat memesan beberapa barang dengan jumlah sama.',
  r=['[KB1] と [KB2]、[jumlah] ＋ ずつ ＋ お願いします'],
  n='Satuan hitung ikut sebelum ずつ: 2個ずつ, 1本ずつ.'),
'0-302': dict(
  p='Ungkapan hafalan untuk menyebut asal. Tempat asal ditandai から ("dari"), lalu 来ました ("sudah datang"). Di tahap ini cukup hafalkan sebagai satu kalimat utuh; perubahan bentuk kata kerjanya dipelajari nanti.',
  r=['[negara／kota] ＋ から来ました', 'Tanya: どちらから来ましたか'],
  n='どちら lebih sopan daripada どこ.'),
'1-603': dict(
  p='Untuk membetulkan informasi: "bukan A, tapi B". Kata benda yang salah diikuti じゃなくて, lalu sebut yang benar.',
  r=['[KB salah] ＋ じゃなくて、[KB benar] ＋ です'],
  n='Versi tulisan: ではなく.'),
'0-401': dict(
  p='と menghubungkan dua kata benda atau lebih: "A dan B". Hanya untuk kata benda, bukan untuk menyambung kalimat.',
  r=['[KB1] ＋ と ＋ [KB2]（＋ と ＋ [KB3]…）'],
  n='Untuk menyambung kalimat jangan pakai と; pakai そして atau bentuk lain.'),
'0-402': dict(
  p='Kata tanya (siapa, di mana, berapa, umur berapa) langsung diikuti ですか. Untuk umur ada versi sopan おいくつですか.',
  r=['[KB] ＋ は ＋ [kata tanya] ＋ ですか', 'だれ／どこ／何歳（おいくつ）'],
  n='どなた adalah versi sopan dari だれ.',
  t=[T('Kata tanya dasar', ['Kata tanya', 'Arti', 'Contoh'], [['だれ', 'siapa', 'これはだれですか'], ['どこ', 'di mana', 'ご家族はどこですか'], ['何歳', 'umur berapa', 'お子さんは何歳ですか'], ['いくつ', 'berapa (umur/buah)', 'おいくつですか']])]),
'0-404': dict(
  p='の menyambung dua kata benda: kata benda depan menjelaskan kata benda belakang. Paling sering artinya "milik", tapi bisa juga asal, isi, atau jenis. Kalau kata benda belakangnya sudah jelas, boleh dihilangkan: ブディさんのです.',
  r=['[KB pemilik] ＋ の ＋ [KB]', 'Singkat: [KB pemilik] ＋ のです'],
  n='Urutan Indonesia terbalik: "tas Budi" = ブディさんのかばん.'),
'0-1602': dict(
  p='Kalau kata tunjuk langsung diikuti kata benda, pakai この／その／あの (bukan これ／それ／あれ). Tanyanya: どの.',
  r=['この／その／あの ＋ [KB]', 'Tanya: どの ＋ [KB]'],
  n='Salah umum: これかばん. Yang benar このかばん.'),
'0-306': dict(
  p='Bentuk negatif kalimat kata benda: です menjadi じゃないです. Ada versi yang lebih rapi, じゃありません, dan versi tulisan ではありません.',
  r=['[KB] ＋ じゃないです', 'Lebih rapi: [KB] ＋ じゃありません', 'Tulisan: [KB] ＋ ではありません'],
  n='Jawaban "bukan": いいえ、～じゃないです.'),
'0-1002': dict(
  p='ね di akhir kalimat dipakai untuk memastikan informasi yang baru didengar, misalnya nomor, alamat, atau tanggal. Ulangi bagian pentingnya lalu tambah ですね.',
  r=['[KB yang diulang] ＋ ですね'],
  n='Kalau belum jelas, tanya ulang dulu: すみません、何番ですか.'),
'0-701': dict(
  p='ここ menunjuk tempat di mana pembicara berada. Dipakai saat mengenalkan ruangan atau bangunan. Untuk memastikan lokasi, ubah jadi pertanyaan.',
  r=['ここ ＋ は ＋ [tempat] ＋ です', 'Tanya: ここは [tempat] ですか／ここはどこですか'],
  n='そこ = tempat dekat lawan bicara, あそこ = tempat yang jauh dari keduanya.'),
'0-704': dict(
  p='Kata sifat Jepang ada dua jenis. Kata sifat い berakhiran い (暑い, 寒い) dan langsung ditambah です. Kata sifat な (きれい, 静か) juga langsung ditambah です; な-nya hanya muncul kalau diikuti kata benda.',
  r=['[KSい] ＋ です（暑いです）', '[KSな] ＋ です（きれいです）'],
  n='きれい dan 有名 adalah kata sifat な walaupun bunyinya berakhiran い.'),
'0-705': dict(
  p='Negatif kata sifat. Untuk kata sifat い, い diganti くない. Untuk kata sifat な, ditambah じゃない. Ujungnya tetap です.',
  r=['[KSい]（～い）→ ～くないです', '[KSな] ＋ じゃないです'],
  n='Pengecualian: いい → よくないです.',
  t=[T('Kata sifat: positif & negatif', ['Jenis', 'Positif', 'Negatif'], [['い: 寒い', '寒いです', '寒くないです'], ['い: いい', 'いいです', 'よくないです'], ['な: 静か', '静かです', '静かじゃないです']])]),
'1-404': dict(), '1-1204': dict(
  p='Pertanyaan negatif untuk minta persetujuan, seperti "dingin, nggak sih?". Pembicara sebenarnya sudah menduga jawabannya "iya".',
  r=['[KSい]（～い）＋ くないですか', '[KSな／KB] ＋ じゃないですか'],
  n='Nada akhirnya naik. Kalau nadanya turun, maknanya bisa jadi "kan sudah kubilang".'),
'0-1403': dict(
  p='Kata sifat yang menerangkan kata benda ditaruh di depannya. Kata sifat い langsung, kata sifat な perlu な. Tambahkan ですね untuk mengungkapkan kesan.',
  r=['[KSい] ＋ [KB] ＋ ですね', '[KSな] ＋ な ＋ [KB] ＋ ですね'],
  n='大きい／小さい juga punya bentuk 大きな／小さな sebelum kata benda.'),
'2-1102': dict(
  p='の setelah kata sifat menggantikan kata benda yang sudah jelas, seperti "yang merah" atau "yang besar". Praktis saat memilih barang di toko.',
  r=['[KSい] ＋ の', '[KSな] ＋ な ＋ の'],
  n='Dalam bahasa Indonesia, の ini mirip "yang …".'),
'2-1502': dict(
  p='Akhiran さ mengubah kata sifat jadi kata benda yang menyatakan ukuran atau tingkat: 大きい → 大きさ (ukuran), 長い → 長さ (panjangnya).',
  r=['[KSい]（～い）＋ さ', '[KSな] ＋ さ'],
  n='Sering dipakai di label produk: 重さ (berat), 長さ (panjang), 高さ (tinggi).'),
'0-1501': dict(
  p='Kalimat setengah jadi untuk meminta bantuan di toko: sebut barang yang dicari, lalu んですが…. Kalimatnya sengaja digantung supaya lawan bicara yang melanjutkan (menunjukkan atau menjelaskan).',
  r=['[KB] ＋ が ＋ ほしいんですが…', '[KB] ＋ が ＋ ほしいんですが、[pertanyaan]'],
  n='ほしい hanya untuk keinginan sendiri, bukan orang lain.'),
'1-1104': dict(
  p='Untuk memilih yang "paling" dari tiga hal atau lebih. Kelompoknya ditandai で (atau の中で), lalu tanya どれが いちばん.',
  r=['[kelompok]（の中）で ＋ どれが ＋ いちばん ＋ [KS] ＋ ですか'],
  n='Kalau pilihannya orang: だれが; tempat: どこが.'),
'0-702': dict(
  p='あります menyatakan adanya benda mati atau tumbuhan. Tempatnya ditandai に, bendanya ditandai が. Kalau mau sebut jumlah, taruh angka tepat sebelum あります.',
  r=['[tempat] ＋ に ＋ [KB] ＋ が ＋ あります', '[tempat] ＋ に ＋ [KB] ＋ が ＋ [jumlah] ＋ あります'],
  n='Untuk orang dan hewan pakai います.'),
'0-703': dict(
  p='Negatif dari あります adalah ありません (atau ないです dalam obrolan). Untuk orang/hewan: いません. Di kalimat negatif, が biasanya berubah jadi は.',
  r=['[KB] ＋ は ＋ ありません／ないです', '[orang] ＋ は ＋ いません'],
  n='Jawaban singkat "tidak ada": ないです／ありません.'),
'1-501': dict(
  p='Untuk menderetkan dua sifat atau lebih dalam satu kalimat. Kata sifat い: い → くて. Kata sifat な dan kata benda: tambah で.',
  r=['[KSい]（～い）＋ くて、～', '[KSな／KB] ＋ で、～'],
  n='いい → よくて. Biasanya sifat yang dideretkan searah (sama-sama baik atau sama-sama buruk).'),
'0-1502': dict(
  p='Mengungkapkan perasaan atau kesan secara spontan. Ke lawan bicara, tambahkan ですね. Kalau reaksi spontan sendiri, cukup kata sifatnya saja.',
  r=['[KS] ＋ ですね（ke lawan bicara）', '[KS]！（seruan）'],
  n='ね mengajak lawan bicara setuju; jangan dipakai saat bicara sendiri.'),
'0-802': dict(
  p='Untuk menyebut di mana sesuatu berada. Yang dicari jadi topik dengan は, tempatnya ditandai に. Orang dan hewan memakai います, benda memakai あります. Dalam obrolan, bisa disingkat jadi ～です.',
  r=['[orang／hewan] ＋ は ＋ [tempat] ＋ に ＋ います', '[benda] ＋ は ＋ [tempat] ＋ に ＋ あります', 'Singkat: [KB] ＋ は ＋ [tempat] ＋ です'],
  n='Bedakan: に～があります (memperkenalkan sesuatu baru) vs ～は～にあります (mencari lokasi).'),
'1-902': dict(
  p='Untuk menjelaskan ciri sesuatu lewat salah satu bagiannya. Benda utama jadi topik (は), bagiannya ditandai が, lalu sifatnya.',
  r=['[KB utama] ＋ は ＋ [bagian] ＋ が ＋ [KS] ＋ です'],
  n='Pola yang sama dipakai untuk orang: リナさんは髪が長いです.'),
'0-1102': dict(
  p='どんな artinya "yang seperti apa". Ditaruh sebelum kata benda untuk menanyakan jenis atau ciri.',
  r=['どんな ＋ [KB] ＋ ですか', 'どんな ＋ [KB] ＋ が好きですか'],
  n='Jawabannya biasanya kata sifat ＋ kata benda: 小さい犬です.'),
'1-303': dict(
  p='Untuk menanyakan "yang paling …" di dalam suatu kelompok, dengan jawaban berupa satu benda, orang, atau tempat.',
  r=['[kelompok] ＋（の中）で ＋ いちばん ＋ [KS] ＋ [KB] ＋ は ＋ 何／だれ／どこ ＋ ですか'],
  n='Jawab: [jawaban] ＋ です.'),
'0-501': dict(
  p='好き (suka) adalah kata sifat な. Hal yang disukai ditandai が. Negatifnya 好きじゃないです; di kalimat negatif が biasanya jadi は.',
  r=['[KB] ＋ が ＋ 好きです', '[KB] ＋ は ＋ 好きじゃないです', 'Tanya: 何が好きですか'],
  n='Lebih kuat: 大好きです. Tidak kuat menghadapi sesuatu: 苦手です.'),
'0-502': dict(
  p='Cara menolak atau bilang "kurang suka" tanpa menyakiti. Sebut bendanya, lalu gantung kalimat dengan ちょっと…. Orang Jepang jarang menolak terang-terangan.',
  r=['[KB] ＋ は、ちょっと…'],
  n='Lebih sopan lagi: すみません、[KB]はちょっと….'),
'1-1201': dict(
  p='そう setelah kata sifat artinya "kelihatannya". Dipakai untuk kesan dari penglihatan, sebelum mencoba atau memastikan sendiri.',
  r=['[KSい]（～い）＋ そうです', '[KSな] ＋ そうです'],
  n='Pengecualian: いい → よさそうです. かわいい dan きれい biasanya tidak dipakai dengan そう karena sudah terlihat langsung.'),
'1-1202': dict(
  p='Versi そう yang menerangkan kata benda: "N yang kelihatan …". そう diubah menjadi そうな sebelum kata benda.',
  r=['[KSい]（～い）／[KSな] ＋ そうな ＋ [KB]'],
  n='Contoh: おいしそうなケーキ, 元気そうな人.'),
'0-1803': dict(
  p='あと di awal kalimat artinya "terus, satu lagi". Dipakai untuk menambahkan hal yang kepikiran belakangan dalam obrolan.',
  r=['[kalimat 1]。あと、[kalimat 2]。'],
  n='Lebih santai dari それに.'),
'2-1205': dict(
  p='より artinya "daripada". Ada dua susunan: (1) topik は pembanding より sifat; (2) pembanding より, topik のほうが sifat. Susunan kedua menekankan pilihan.',
  r=['[A] ＋ は ＋ [B] ＋ より ＋ [KS] ＋ です', '[B] ＋ より ＋ [A] ＋ のほうが ＋ [KS] ＋ です'],
  n='Arti dua pola sama: A lebih … daripada B.'),
'1-1103': dict(
  p='Untuk menanyakan mana yang lebih … dari dua pilihan. Kedua pilihan disambung と. Jawabannya pakai のほうが.',
  r=['[A] ＋ と ＋ [B] ＋（と）＋ どっちが ＋ [KS] ＋ ですか', 'Jawab: [pilihan] ＋ のほうが ＋ [KS] ＋ です'],
  n='どちら adalah versi sopan dari どっち.'),
'1-302': dict(
  p='いちばん artinya "paling". Diletakkan langsung sebelum kata sifat. Kelompok perbandingannya bisa ditandai で.',
  r=['[KB] ＋ は／が ＋ いちばん ＋ [KS] ＋ です', '[kelompok] ＋ で ＋ [KB] ＋ が ＋ いちばん ＋ [KS] ＋ です'],
  n='Dalam bahasa lisan bisa juga 一番.'),
'0-1103': dict(
  p='Kata keterangan tingkat. とても (sangat) dipakai dengan kalimat positif. あまり (tidak begitu) dan ぜんぜん (sama sekali tidak) dipakai dengan kalimat negatif.',
  r=['とても ＋ [KS positif]', 'あまり ＋ [KS negatif]', 'ぜんぜん ＋ [KS negatif]'],
  n='Dalam obrolan anak muda, ぜんぜん kadang dipakai dengan positif, tapi untuk belajar pakai negatif dulu.'),
'0-1806': dict(
  p='Dua kata sambung untuk komentar. それに menambah poin yang searah ("selain itu"). でも membalik arah ("tapi").',
  r=['[kalimat 1]。それに、[kalimat 2]。（searah）', '[kalimat 1]。でも、[kalimat 2]。（berlawanan）'],
  n='でも di awal kalimat; dalam satu kalimat panjang pakai が／けど (dipelajari nanti).'),
'2-202': dict(),
'0-1401': dict(
  p='Untuk menanyakan ada atau tidaknya sesuatu, misalnya fasilitas di dekat sini. Tempatnya boleh disebut dengan に; hal yang ditanyakan ditandai は (atau が).',
  r=['[tempat] ＋ に ＋ [KB] ＋（は）＋ ありますか', 'Tanpa tempat: [KB] ＋（は）＋ ありますか', 'Cari lokasi: [KB] ＋ は ＋ どこですか'],
  n='この近くに = di dekat sini.'),
'0-805': dict(
  p='Untuk menjelaskan posisi persis, gabungkan benda patokan ＋ の ＋ kata posisi ＋ に. Benda memakai あります, orang memakai います.',
  r=['[KB patokan] ＋ の ＋ [posisi] ＋ に ＋ あります／います'],
  n='Posisi juga bisa dipakai tanpa あります: 駅の前です.',
  t=[T('Kata posisi', ['Kata', 'Baca', 'Arti'], [['上', 'うえ', 'atas'], ['下', 'した', 'bawah'], ['中', 'なか', 'dalam'], ['前', 'まえ', 'depan'], ['後ろ', 'うしろ', 'belakang'], ['横', 'よこ', 'samping'], ['隣', 'となり', 'sebelah (sejenis)'], ['近く', 'ちかく', 'dekat']])]),
}
# A1 yang memang sudah ditulis ulang di build (rumus/penjelasan khusus A1)
TULIS['1-404'] = dict(p='でしょう menyatakan perkiraan. Paling sering terdengar di ramalan cuaca dan berita. Di tahap ini cukup pakai dengan kata benda dan kata sifat.', r=['[KB] ＋ でしょう（雨でしょう）', '[KSい] ＋ でしょう（寒いでしょう）', '[KSな] ＋ でしょう'], n='Dengan nada naik, でしょう? jadi "kan?" (minta persetujuan).')
TULIS['2-202'] = dict(p='し dipakai untuk menderetkan beberapa alasan atau ciri sekaligus, seperti "udah …, … juga". Bagian terakhir biasanya kesimpulan.', r=['[KSい] ＋ し', '[KSな／KB] ＋ だ ＋ し', '[alasan 1] し、[alasan 2] し、[kesimpulan]'], n='Partikel も sering dipakai di alasan kedua: 公園も多いし.')
