# Foto tempat wisata (opsional) — render di Gemini

Peta Jepang sekarang memakai data peta nyata (tidak perlu gambar peta dari Gemini). Gemini hanya dipakai untuk **foto/ilustrasi tiap tempat**, yang tampil di kartu info saat pin diketuk.

Simpan tiap gambar sebagai `assets/wisata/<id>.webp` (rasio 3:2, lebar 1200 px cukup). Kalau file belum ada, kartu tetap jalan tanpa foto.

Catatan: Gemini bisa salah detail bentuk tempat nyata. Cek hasilnya; kalau mau akurat, pakai foto sendiri atau foto berlisensi bebas.

## Templat (ganti isi dalam kurung siku)

```
A photorealistic travel photograph of [NAMA EN] ([JP]) in Japan: [KETERANGAN]. Natural daylight, wide 3:2 composition, vivid but realistic colors, sharp detail, no text, no watermark, no logos, no close-up of people.
```

## Daftar (id → bahan prompt)

| File | Nama | Keterangan singkat untuk prompt |
|---|---|---|
| `sapporo-odori.webp` | Taman Odori, Sapporo (大通公園) | Taman memanjang di tengah Sapporo. Februari: Festival Salju; musim panas: festival bir. |
| `otaru.webp` | Kanal Otaru (小樽運河) | Kanal tua dengan gudang bata dan lampu gas; indah saat senja. |
| `hakodate.webp` | Pemandangan malam Gunung Hakodate (函館山夜景) | Pemandangan kota di antara dua teluk, terkenal sebagai salah satu pemandangan malam terbaik Jepang. |
| `furano.webp` | Ladang lavender Furano/Biei (富良野・美瑛) | Hamparan ladang bunga dan perbukitan; puncak lavender sekitar Juli. |
| `noboribetsu.webp` | Onsen Noboribetsu (登別温泉) | Kawasan pemandian air panas dengan lembah belerang "Jigokudani". |
| `shiretoko.webp` | Taman Nasional Shiretoko (知床) | Semenanjung liar yang diakui UNESCO; terkenal dengan beruang cokelat dan hamparan es laut di musim dingin. |
| `matsushima.webp` | Teluk Matsushima (松島) | Teluk dengan sekitar dua ratus pulau kecil berpohon pinus; salah satu "tiga pemandangan terindah Jepang". |
| `chusonji.webp` | Kuil Chusonji, Hiraizumi (中尊寺) | Kuil bersejarah dengan Aula Emas (Konjikido); bagian dari situs warisan dunia Hiraizumi. |
| `hirosaki.webp` | Kastel Hirosaki (弘前城) | Kastel kecil dikelilingi parit; terkenal dengan sakura awal-pertengahan musim semi. |
| `nebuta.webp` | Festival Nebuta, Aomori (ねぶた祭) | Parade lentera raksasa berbentuk pahlawan dan makhluk mitos, awal Agustus. |
| `ginzan.webp` | Ginzan Onsen (銀山温泉) | Desa onsen bergaya Taisho dengan penginapan kayu tepi sungai, sangat indah saat bersalju. |
| `kakunodate.webp` | Distrik samurai Kakunodate (角館) | Jalan rumah samurai lama dengan pohon sakura menjuntai (shidare-zakura) di sepanjang jalan. |
| `sensoji.webp` | Kuil Sensoji, Asakusa (浅草寺) | Kuil tertua di Tokyo, dengan gerbang lentera merah Kaminarimon dan jalan toko Nakamise. |
| `shibuya.webp` | Perempatan Shibuya (渋谷スクランブル交差点) | Perempatan yang dilalui ribuan orang tiap kali lampu hijau; ikon wajah Tokyo modern. |
| `meiji.webp` | Kuil Meiji Jingu (明治神宮) | Kuil di tengah hutan kota dekat Harajuku, didedikasikan untuk Kaisar Meiji. |
| `skytree.webp` | Tokyo Skytree (東京スカイツリー) | Menara penyiar tertinggi di Jepang dengan dek pemandangan dan pusat belanja di kakinya. |
| `disney.webp` | Tokyo Disney Resort (東京ディズニーリゾート) | Dua taman hiburan di Chiba: Disneyland dan DisneySea. |
| `kamakura-daibutsu.webp` | Patung Buddha Besar, Kamakura (鎌倉大仏(高徳院)) | Patung Buddha perunggu setinggi sekitar 11 meter di kuil Kotokuin, simbol kota Kamakura. |
| `tsurugaoka.webp` | Tsurugaoka Hachimangu (鶴岡八幡宮) | Kuil utama Kamakura, di ujung jalan lurus Wakamiya Oji dari pantai. |
| `enoshima.webp` | Pulau Enoshima (江の島) | Pulau kecil tersambung jembatan dari pantai Shonan; kuil, gua, dan pemandangan Gunung Fuji pada hari cerah. |
| `yokohama.webp` | Minato Mirai & Chinatown Yokohama (横浜みなとみらい・中華街) | Kawasan pelabuhan modern dengan kincir raksasa dan pecinan terbesar di Jepang. |
| `hakone.webp` | Hakone (箱根) | Daerah pegunungan dengan onsen, Danau Ashi, dan lembah vulkanik Owakudani; Gunung Fuji tampak pada hari cerah. |
| `nikko.webp` | Nikko Toshogu (日光東照宮) | Kuil megah penuh ukiran untuk Tokugawa Ieyasu; terkenal dengan ukiran "tiga monyet bijak". |
| `fuji.webp` | Gunung Fuji & Danau Kawaguchiko (富士山・河口湖) | Gunung tertinggi Jepang (3.776 m). Danau Kawaguchiko adalah titik pandang favorit. |
| `takayama.webp` | Kota tua Takayama (高山) | Jalan toko dan rumah kayu era Edo, pasar pagi, dan sake lokal. |
| `shirakawago.webp` | Shirakawa-go (白川郷) | Desa dengan rumah beratap jerami curam (gassho-zukuri), warisan dunia UNESCO; indah saat bersalju. |
| `kenrokuen.webp` | Taman Kenrokuen, Kanazawa (兼六園) | Salah satu "tiga taman terindah Jepang"; pohon pinus disangga tali di musim dingin (yukitsuri). |
| `matsumoto.webp` | Kastel Matsumoto (松本城) | Kastel asli berwarna hitam, salah satu yang tertua di Jepang, dengan latar Alpen. |
| `nagoya-castle.webp` | Kastel Nagoya (名古屋城) | Kastel dengan ikan emas (shachihoko) di atapnya, pusat kota Nagoya. |
| `kamikochi.webp` | Kamikochi (上高地) | Lembah pegunungan dengan sungai jernih; hanya dapat dikunjungi sekitar pertengahan April sampai November. |
| `fushimi.webp` | Fushimi Inari Taisha (伏見稲荷大社) | Ribuan gerbang torii merah yang menanjak di lereng gunung; kuil rubah (kitsune). |
| `kinkakuji.webp` | Kinkakuji (Paviliun Emas) (金閣寺) | Paviliun berlapis emas yang terpantul di kolam. |
| `kiyomizu.webp` | Kiyomizudera (清水寺) | Kuil dengan panggung kayu besar menghadap kota Kyoto, warisan dunia. |
| `arashiyama.webp` | Hutan bambu Arashiyama (嵐山竹林) | Lorong bambu tinggi di barat Kyoto; dekat jembatan Togetsukyo. |
| `osaka-castle.webp` | Kastel Osaka (大阪城) | Kastel besar dengan taman luas, simbol kota Osaka. |
| `dotonbori.webp` | Dotonbori (道頓堀) | Jalan tepi kanal dengan papan neon dan makanan jalanan: takoyaki, okonomiyaki. |
| `usj.webp` | Universal Studios Japan (ユニバーサル・スタジオ・ジャパン) | Taman hiburan di Osaka dengan area bertema film dan permainan. |
| `nara.webp` | Todaiji & rusa Nara (東大寺・奈良公園) | Todaiji menyimpan Buddha raksasa; di Taman Nara, ratusan rusa berkeliaran bebas. |
| `himeji.webp` | Kastel Himeji (姫路城) | Kastel putih "Bangau Putih", salah satu kastel asli terbaik dan warisan dunia. |
| `koyasan.webp` | Koyasan (高野山) | Pusat Buddhisme Shingon di pegunungan; bisa menginap di kuil (shukubo) dan berjalan di pemakaman Okunoin. |
| `hiroshima-peace.webp` | Taman Peringatan Perdamaian, Hiroshima (平和記念公園) | Taman dan museum untuk mengenang bom atom 1945, dengan Kubah Genbaku. |
| `miyajima.webp` | Itsukushima & torii terapung, Miyajima (厳島神社) | Gerbang torii yang tampak mengambang saat air pasang; pulau dengan rusa dan momiji manju. |
| `izumo.webp` | Izumo Taisha (出雲大社) | Salah satu kuil tertua, terkenal sebagai tempat dewa-dewa berkumpul dan berdoa untuk jodoh. |
| `tottori.webp` | Bukit pasir Tottori (鳥取砂丘) | Bukit pasir terbesar di Jepang menghadap Laut Jepang. |
| `kurashiki.webp` | Kurashiki Bikan (倉敷美観地区) | Kawasan kanal dengan rumah tradisional putih-hitam; pusat denim Jepang di dekatnya. |
| `dogo.webp` | Dogo Onsen, Matsuyama (道後温泉) | Salah satu onsen tertua Jepang dengan bangunan utama bergaya Meiji. |
| `naoshima.webp` | Pulau seni Naoshima (直島) | Pulau di Laut Pedalaman dengan museum seni dan karya seni di ruang terbuka. |
| `awaodori.webp` | Awa Odori, Tokushima (阿波おどり) | Festival tari jalanan pertengahan Agustus, dengan teriakan khas "yatto sa". |
| `hakata.webp` | Ramen Hakata & Yatai Fukuoka (博多ラーメン・屋台) | Ramen kuah tonkotsu dan warung tenda (yatai) tepi sungai pada malam hari. |
| `dazaifu.webp` | Dazaifu Tenmangu (太宰府天満宮) | Kuil untuk dewa pelajar; banyak pelajar berdoa untuk ujian di sini. |
| `nagasaki.webp` | Nagasaki Peace Park & Glover Garden (長崎平和公園) | Taman peringatan bom atom 1945 dan kawasan rumah gaya Barat dari masa pembukaan pelabuhan. |
| `kumamoto.webp` | Kastel Kumamoto (熊本城) | Kastel besar yang rusak gempa 2016 dan terus dipulihkan. |
| `aso.webp` | Gunung Aso (阿蘇山) | Kaldera vulkanik terbesar di Jepang; kawah aktif dan padang rumput luas. |
| `beppu.webp` | Beppu & Yufuin (別府・湯布院) | Kota onsen dengan "neraka" (jigoku) berwarna-warni; Yufuin lebih tenang dengan danau dan toko kerajinan. |
| `sakurajima.webp` | Sakurajima, Kagoshima (桜島) | Gunung berapi aktif di teluk Kagoshima yang sering mengeluarkan abu. |
| `yakushima.webp` | Yakushima (屋久島) | Pulau hutan lebat warisan dunia dengan pohon sugi berusia ribuan tahun, termasuk Jomon Sugi. |
| `churaumi.webp` | Akuarium Churaumi (美ら海水族館) | Akuarium besar dengan bak raksasa berisi hiu paus. |
| `shuri.webp` | Kastel Shuri (首里城) | Istana kerajaan Ryukyu; bangunan utama terbakar 2019 dan sedang dibangun kembali. |
| `kokusai.webp` | Jalan Kokusai-dori, Naha (国際通り) | Jalan utama Naha dengan toko oleh-oleh dan rumah makan Okinawa. |
| `kerama.webp` | Kepulauan Kerama (慶良間諸島) | Pulau-pulau kecil dengan air laut sangat jernih, terkenal untuk snorkeling dan menyelam. |
| `taketomi.webp` | Pulau Taketomi (竹富島) | Desa dengan rumah beratap genteng merah dan jalan berpasir putih; dapat dikelilingi naik sepeda atau gerobak kerbau. |
| `manza.webp` | Tanjung Manzamo (万座毛) | Tebing karang dengan pemandangan laut luas di pantai barat Okinawa. |
