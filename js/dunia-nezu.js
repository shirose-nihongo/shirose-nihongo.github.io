/* DUNIA: papan nama dan kartu kata Nezu 根津 (petanya di dunia.js; model lama musim dingin: tools/dunia-kyoto/nezu_salju.py). Berkas ini hanya data; digabung oleh dunia.js dan tabel kartunya. */
export const NEZU = {
  SCENES: {},   // peta Nezu kini di dunia.js: 4 musim, jalan dari samping Bar Shirose, jalur Chiyoda (model tools/dunia-kyoto/nezu.py)
  JP: {   // "Ke Sendagi" sudah ada di dunia-label.js
    "Ke Taman Ueno": "上野公園[うえのこうえん]へ", "Ke Kantor Kelurahan": "区役所[くやくしょ]へ", "Rumah Sakit Shirose": "白瀬病院[しろせびょういん]", "Kantor Pemadam Kebakaran": "消防署[しょうぼうしょ]", "Kantor Pos": "郵便局[ゆうびんきょく]",
    "Gerbang Kuil Nezu": "楼門[ろうもん]", "Terowongan torii": "千本鳥居[せんぼんとりい]", "Toko taiyaki": "たい焼[や]き", "Ambulans": "救急車[きゅうきゅうしゃ]", "Mobil pemadam": "消防車[しょうぼうしゃ]", "Kotak pos": "ポスト", "Stasiun Nezu": "根津駅[ねづえき]", "Boneka salju": "雪[ゆき]だるま",
  },
  KOSA: {
    "Ke Taman Ueno": ["Kōen artinya taman. Dari Nezu, Taman Ueno dan Kolam Shinobazu bisa dicapai dengan berjalan kaki. Nama jalan besar ini, Shinobazu-dōri, juga diambil dari kolam itu.", "池[いけ]|kolam; 歩[ある]く|berjalan kaki; 近[ちか]い|dekat", "上野公園[うえのこうえん]まで歩[ある]きます。|Saya berjalan kaki sampai Taman Ueno.", "上野公園[うえのこうえん]"],
    "Ke Kantor Kelurahan": ["Kuyakusho adalah kantor pemerintah distrik (区, ku). Di sini orang melapor alamat baru, mengurus asuransi kesehatan, dan mengambil surat keterangan.", "住所[じゅうしょ]|alamat; 紙[かみ]|kertas, formulir; 右[みぎ]|kanan", "区役所[くやくしょ]で住所[じゅうしょ]を変[か]えます。|Saya mengubah alamat di kantor distrik.", "区役所[くやくしょ]"],
    "Rumah Sakit Shirose": ["Byōin artinya rumah sakit. Jangan tertukar dengan 美容院 (biyōin), salon rambut. Untuk sakit ringan, orang Jepang biasanya ke klinik kecil dulu.", "医者[いしゃ]|dokter; 薬[くすり]|obat; 病気[びょうき]|sakit, penyakit", "昨日[きのう]、病院[びょういん]へ行[い]きました。|Kemarin saya pergi ke rumah sakit."],
    "Kantor Pemadam Kebakaran": ["Shōbōsho adalah kantor pemadam kebakaran. Ambulans di Jepang juga dikirim oleh dinas pemadam, jadi nomor daruratnya sama: 119.", "火事[かじ]|kebakaran; 火[ひ]|api; 電話[でんわ]|telepon", "消防署[しょうぼうしょ]は病院[びょういん]の近[ちか]くにあります。|Kantor pemadam ada di dekat rumah sakit."],
    "Kantor Pos": ["Yūbinkyoku artinya kantor pos. Tandanya 〒, dipakai juga di depan kode pos. Selain mengirim surat dan paket, di sini orang bisa menabung dan mengirim uang.", "手紙[てがみ]|surat; 切手[きって]|prangko; 送[おく]る|mengirim", "郵便局[ゆうびんきょく]で切手[きって]を買[か]います。|Saya membeli prangko di kantor pos."],
    "Gerbang Kuil Nezu": ["Rōmon adalah gerbang dua tingkat. Kuil Nezu adalah kuil Shinto yang bangunannya dari tahun 1706. Di musim semi, bukit di sampingnya penuh bunga azalea, tsutsuji.", "門[もん]|gerbang; 神社[じんじゃ]|kuil Shinto; 赤[あか]い|merah", ""],
    "Terowongan torii": ["Senbon torii berarti seribu torii: deretan gerbang merah kecil yang rapat sampai seperti terowongan. Tiap gerbang biasanya disumbangkan oleh orang yang berdoa di sana.", "鳥居[とりい]|gerbang kuil Shinto; 道[みち]|jalan; 赤[あか]い|merah", ""],
    "Toko taiyaki": ["Taiyaki adalah kue berbentuk ikan tai (kakap), biasanya berisi pasta kacang merah manis, anko. Tidak ada ikannya sama sekali.", "魚[さかな]|ikan; 甘[あま]い|manis; 温[あたた]かい|hangat", ""],
    "Ambulans": ["Kyūkyūsha artinya ambulans. Telepon 119, lalu katakan 救急です (kyūkyū desu). Memanggil ambulans di Jepang pada dasarnya gratis, tetapi pengobatannya tetap dibayar.", "痛[いた]い|sakit; 呼[よ]ぶ|memanggil; 早[はや]く|cepat", ""],
    "Mobil pemadam": ["Shōbōsha artinya mobil pemadam kebakaran. Kalau menelepon 119, petugas akan bertanya dulu: 火事ですか、救急ですか (kebakaran atau ambulans?).", "火事[かじ]|kebakaran; 水[みず]|air; 赤[あか]い|merah", ""],
    "Kotak pos": ["Posuto adalah kotak pos merah di pinggir jalan. Yang bundar seperti ini model lama dan sekarang sudah jarang.", "手紙[てがみ]|surat; はがき|kartu pos; 出[だ]す|mengirim", ""],
    "Stasiun Nezu": ["Pintu masuk kereta bawah tanah. Stasiun Nezu dilewati jalur Chiyoda, satu perhentian dari Sendagi.", "駅[えき]|stasiun; 地下鉄[ちかてつ]|kereta bawah tanah; 階段[かいだん]|tangga", ""],
    "Boneka salju": ["Yukidaruma dari kata 雪 (salju) dan だるま (boneka daruma yang bulat). Boneka salju Jepang biasanya hanya dua bola, bukan tiga.", "雪[ゆき]|salju; 寒[さむ]い|dingin (cuaca); 作[つく]る|membuat", ""],
  },
  KOTAK: {},   // kotak benda peta Nezu musim dingin lama tidak cocok dengan gambar baru
  LAIN: {},
  URUSAN: {},
};
