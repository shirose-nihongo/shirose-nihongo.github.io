# Daftar aksi Dunia Shirose Tokyo (untuk cutscene komik POV)

Dibuat otomatis oleh tools/buat-daftar-aksi.mjs. Jumlah: 91 aksi.

Cara game memakai cutscene: saat pemain menjalankan aksi, game mencari action_id di manifest.json.
Kalau ada, panel diputar berurutan (pudar, ketuk = lanjut, tombol Lewati), lalu animasi aksi biasa berjalan. Kalau tidak ada, aksi langsung berjalan.

- Folder panel: assets/dunia/cutscenes/<action_id>/01.webp, 02.webp, ... (1080x1920 potret, 3 sampai 6 panel)
- Manifest: assets/dunia/cutscenes/manifest.json, berupa array:
  [{ "action_id": "nezu-doa", "tempat": "Nezu", "judul": "Berdoa di kuil", "panel": ["01.webp", "02.webp", "03.webp"], "teks": ["satu baris per panel", "...", "..."] }]
- action_id hanya huruf kecil, angka, dan tanda minus. Nama file panel hanya huruf, angka, minus, garis bawah, berakhiran .webp/.png/.jpg.

| action_id | Tempat | Aksi | Kalimat Jepang di game |
|---|---|---|---|
| kerajaan-minum | Sendagi · Shirose Tokyo | 飲[の]み物[もの]を買[か]う | 冷[つめ]たいお茶[ちゃ]を買[か]います。 |
| kerajaan-duduk | Sendagi · Shirose Tokyo | 座[すわ]る | ちょっと座[すわ]ります。 |
| istana-ojigi | Istana Shirose | お辞儀[じぎ]する | お目[め]にかかれて光栄[こうえい]です。 |
| lapakbuku-baca | Toko Buku Bekas | 本[ほん]を読[よ]む | 静[しず]かに本[ほん]を読[よ]みます。 |
| lapakbuku-kaligrafi | Toko Buku Bekas | 書道[しょどう] | 筆[ふで]で「夢[ゆめ]」と書[か]きます。 |
| rumah-tidur | Rumah Pak Haryo | 寝[ね]る | おやすみなさい。 |
| rumah-teh | Rumah Pak Haryo | お茶[ちゃ]を飲[の]む | お茶[ちゃ]がおいしいです。 |
| rumah-lampu | Rumah Pak Haryo | 電気[でんき] | 電気[でんき]を消[け]します。 |
| onsen-rendam | Onsen | お湯[ゆ]につかる | いいお湯[ゆ]ですね。 |
| onsen-teh | Onsen | お茶[ちゃ]を飲[の]む | お茶[ちゃ]がおいしいです。 |
| halaman-rokok | Halaman Shirose House | タバコを吸[す]う | ここでタバコを吸[す]ってもいいですか。 |
| halaman-minum | Halaman Shirose House | 飲[の]み物[もの]を買[か]う | 冷[つめ]たいお茶[ちゃ]を買[か]います。 |
| halaman-ikan | Halaman Shirose House | えさをあげる | 鯉[こい]にえさをあげます。 |
| halaman-duduk | Halaman Shirose House | 座[すわ]る | ちょっと座[すわ]ります。 |
| kamar-duduk | Kamar kamu | 座[すわ]る | ちょっと座[すわ]ります。 |
| kamar-gitar | Kamar kamu | ギターを弾[ひ]く | ギターを弾[ひ]くのが好[す]きです。 |
| kamar-ikan | Kamar kamu | えさをあげる | 鯉[こい]にえさをあげます。 |
| kamar-lampu | Kamar kamu | 電気[でんき] | 電気[でんき]を消[け]します。 |
| klinik-tunggu | Klinik Sendagi | 待[ま]つ | 順番[じゅんばん]を待[ま]ちます。 |
| klinik-minum | Klinik Sendagi | 飲[の]み物[もの]を買[か]う | 冷[つめ]たいお茶[ちゃ]を買[か]います。 |
| kafe-kopi | Kafe Cerita | コーヒーを飲[の]む | コーヒーを一[ひと]つお願[ねが]いします。 |
| ueno-duduk | Taman Ueno · Kolam Shinobazu | 座[すわ]る | ちょっと座[すわ]ります。 |
| tokyotower-teropong | Tokyo Tower · Taman Shiba | 望遠鏡[ぼうえんきょう]で見[み]る | 遠[とお]くまでよく見[み]えます。 |
| tokyotower-minum | Tokyo Tower · Taman Shiba | 飲[の]み物[もの]を買[か]う | 冷[つめ]たいお茶[ちゃ]を買[か]います。 |
| tokyotower-duduk | Tokyo Tower · Taman Shiba | 座[すわ]る | ちょっと座[すわ]ります。 |
| haneda-minum | Bandara Haneda | 飲[の]み物[もの]を買[か]う | 冷[つめ]たいお茶[ちゃ]を買[か]います。 |
| bandara-duduk | Lobi Kedatangan Haneda | 座[すわ]る | ちょっと座[すわ]ります。 |
| buku-baca | Perpustakaan | 本[ほん]を読[よ]む | 静[しず]かに本[ほん]を読[よ]みます。 |
| buku-kaligrafi | Perpustakaan | 書道[しょどう] | 筆[ふで]で「夢[ゆめ]」と書[か]きます。 |
| salon-potong | Salon | 髪[かみ]を切[き]る | 少[すこ]し短[みじか]くしてください。 |
| salon-tunggu | Salon | 待[ま]つ | 順番[じゅんばん]を待[ま]ちます。 |
| akademi-belajar | Akademi | 授業[じゅぎょう] | よろしくお願[ねが]いします。 |
| kedai-arkade | Kedai Permainan | ゲームをする | もう一回[いっかい]やりたい！ |
| kedai-shogi | Kedai Permainan | 将棋[しょうぎ]を指[さ]す | 王手[おうて]！ |
| kedai-teh | Kedai Permainan | お茶[ちゃ]を飲[の]む | お茶[ちゃ]がおいしいです。 |
| kuil-doa | Kuil Hafalan | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| kuil-dupa | Kuil Hafalan | お線香[せんこう] | 煙[けむり]を頭[あたま]にかけます。 |
| nezu-doa | Nezu | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| nezu-ikan | Nezu | えさをあげる | 鯉[こい]にえさをあげます。 |
| yushima-doa | Yushima | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| yushima-ema | Yushima | 絵馬[えま]を書[か]く | 試験[しけん]に合格[ごうかく]できますように。 |
| yushima-elus | Yushima | 撫[な]でる | 頭[あたま]がよくなりますように。 |
| harajuku-doa | Meiji Jingu · Harajuku | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| tsukiji-doa | Pasar Luar Tsukiji · 築地 | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| fushimi-doa | Fushimi Inari · 伏見稲荷 | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| fushimi-ema | Fushimi Inari · 伏見稲荷 | 絵馬[えま]を書[か]く | 試験[しけん]に合格[ごうかく]できますように。 |
| nara-rusa | Nara · 奈良公園 | 鹿[しか]せんべい | 鹿[しか]せんべいをどうぞ。 |
| nara-doa | Nara · 奈良公園 | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| fuji-teropong | Fuji · Kawaguchiko | 望遠鏡[ぼうえんきょう]で見[み]る | 遠[とお]くまでよく見[み]えます。 |
| miyajima-doa | Miyajima · 宮島 | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| miyajima-sapa | Miyajima · 宮島 | 鹿[しか] | かわいい鹿[しか]ですね。 |
| kamakura-doa | Kamakura · 鎌倉 | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| sekolah-minum | Sekolah Shirose · Hakusan | 飲[の]み物[もの]を買[か]う | 冷[つめ]たいお茶[ちゃ]を買[か]います。 |
| sudou-ayun | Sudou Kouen | ブランコに乗[の]る | ブランコに乗[の]ります。 |
| sudou-doa | Sudou Kouen | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| sudou-ikan | Sudou Kouen | えさをあげる | 鯉[こい]にえさをあげます。 |
| sudou-duduk | Sudou Kouen | 座[すわ]る | ちょっと座[すわ]ります。 |
| aula-tunggu | Aula Sekolah | 待[ま]つ | 順番[じゅんばん]を待[ま]ちます。 |
| aula-minum | Aula Sekolah | 飲[の]み物[もの]を買[か]う | 冷[つめ]たいお茶[ちゃ]を買[か]います。 |
| kelas-n5-belajar | Ruang N5 | 授業[じゅぎょう] | よろしくお願[ねが]いします。 |
| kelas-n4-belajar | Ruang N4 | 授業[じゅぎょう] | よろしくお願[ねが]いします。 |
| kelas-n3-belajar | Ruang N3 | 授業[じゅぎょう] | よろしくお願[ねが]いします。 |
| kelas-n2-belajar | Ruang N2 | 授業[じゅぎょう] | よろしくお願[ねが]いします。 |
| kelas-n1-belajar | Ruang N1 | 授業[じゅぎょう] | よろしくお願[ねが]いします。 |
| kelas-jft-belajar | Ruang JFT | 授業[じゅぎょう] | よろしくお願[ねが]いします。 |
| kelas-kaiwa-belajar | Ruang Kaiwa | 授業[じゅぎょう] | よろしくお願[ねが]いします。 |
| kelas-kana-belajar | Ruang Hiragana・Katakana | 授業[じゅぎょう] | よろしくお願[ねが]いします。 |
| stasiun-kereta | Stasiun Kereta | 待[ま]つ | 次[つぎ]の電車[でんしゃ]を待[ま]ちます。 |
| stasiun-minum | Stasiun Kereta | 飲[の]み物[もの]を買[か]う | 冷[つめ]たいお茶[ちゃ]を買[か]います。 |
| stasiun-duduk | Stasiun Kereta | 座[すわ]る | ちょっと座[すわ]ります。 |
| ramen-makan | Kedai Ramen | 食[た]べる | いただきます！ |
| gamecenter-arkade | Game Center Shirose | ゲームをする | もう一回[いっかい]やりたい！ |
| gamecenter-taiko | Game Center Shirose | 太鼓[たいこ]を叩[たた]く | ドン！カッ！楽[たの]しい！ |
| manga-manga | Toko Manga & Buku | 立[た]ち読[よ]み | この漫画[まんが]、面白[おもしろ]い！ |
| maid-makan | Maid Café Shirose | 食[た]べる | いただきます！ |
| bioskop-popcorn | Bioskop Shirose | 映画[えいが]を待[ま]つ | 映画[えいが]は何時[なんじ]からですか。 |
| dek-teropong | Dek Pandang Tokyo Tower | 望遠鏡[ぼうえんきょう]で見[み]る | 遠[とお]くまでよく見[み]えます。 |
| dek-kaca | Dek Pandang Tokyo Tower | 怖[こわ]い | 下[した]を見[み]ると怖[こわ]い！ |
| aulakuil-doa | Aula Utama Kuil | お参[まい]りする | 日本語[にほんご]が上手[じょうず]になりますように。 |
| sento-rendam | Pemandian Umum 銭湯 | お湯[ゆ]につかる | いいお湯[ゆ]ですね。 |
| sento-pijat | Pemandian Umum 銭湯 | マッサージ | あ〜、気持[きも]ちいい。 |
| sento-susu | Pemandian Umum 銭湯 | 牛乳[ぎゅうにゅう] | お風呂[ふろ]上[あ]がりの牛乳[ぎゅうにゅう]は最高[さいこう]！ |
| sushi-makan | Sushi Ban Berjalan 回転寿司 | 食[た]べる | いただきます！ |
| bank-tunggu | Bank 銀行 | 待[ま]つ | 順番[じゅんばん]を待[ま]ちます。 |
| kuyaku-ayun | Kawasan Kantor Distrik | ブランコに乗[の]る | ブランコに乗[の]ります。 |
| kuyaku-minum | Kawasan Kantor Distrik | 飲[の]み物[もの]を買[か]う | 冷[つめ]たいお茶[ちゃ]を買[か]います。 |
| gakuen-minum | Kawasan Sekolah | 飲[の]み物[もの]を買[か]う | 冷[つめ]たいお茶[ちゃ]を買[か]います。 |
| pachinko-rokok | Pachinko Shirose | タバコを吸[す]う | ここでタバコを吸[す]ってもいいですか。 |
| diskotik-joget | Klub Shirose | 踊[おど]る | 一緒[いっしょ]に踊[おど]りましょう！ |
| diskotik-duduk | Klub Shirose | 座[すわ]る | ちょっと座[すわ]ります。 |
| diskotik-jus | Klub Shirose | 飲[の]む | オレンジジュースをください。 |
