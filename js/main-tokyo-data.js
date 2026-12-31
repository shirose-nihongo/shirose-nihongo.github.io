/* Bahan permainan peta Tokyo (main-tokyo.js): nama Jepang tempat, misi おつかい, dan kata yang bertebaran di jalan & laut.
 * Furigana ditulis 漢字[かんじ]. */
export const NAMA_JP = {
  kerajaan: "千駄木[せんだぎ]", sekolah: "シロセの学校[がっこう]", pelabuhan: "シロセの港[みなと]", haneda: "羽田空港[はねだくうこう]", shibuya: "渋谷[しぶや]", shinjuku: "新宿[しんじゅく]",
  harajuku: "原宿[はらじゅく]", akihabara: "秋葉原[あきはばら]", asakusa: "浅草[あさくさ]", ueno: "上野[うえの]", tokyotower: "東京[とうきょう]タワー", skytree: "スカイツリー", nezu: "根津[ねづ]",
  yushima: "湯島[ゆしま]", ochanomizu: "新御茶ノ水[しんおちゃのみず]", ameyoko: "アメ横[よこ]", otemachi: "東京駅[とうきょうえき]", tsukiji: "築地[つきじ]", ikebukuro: "池袋[いけぶくろ]", sudou: "須藤公園[すどうこうえん]",
  odaiba: "お台場[だいば]", taman1: "舞浜[まいはま]", yokohama: "横浜[よこはま]", kamakura: "鎌倉[かまくら]",
};
const pergi = (ke, jp, arti) => ({ ke, antar: [jp, arti] });
const antar = (dari, ke, benda, artiBenda, tempatA, tempatB, siapa, artiSiapa, namaA, namaB) => ({
  dari, ke, benda: [benda, artiBenda],
  ambil: [`${tempatA}で${benda}をもらってください。`, `Ambil ${artiBenda} di ${namaA}.`],
  antar: [`${benda}を${tempatB}の${siapa}に届[とど]けてください。`, `Antar ${artiBenda} ke ${artiSiapa} di ${namaB}.`],
});
/** misi ambil → antar, dan misi mencari tempat dari petunjuknya */
export const MISI = [
  pergi("ueno", "上野[うえの]へ行[い]ってください。大[おお]きい公園[こうえん]があります。", "Pergilah ke Ueno. Di sana ada taman yang besar."),
  antar("tsukiji", "ueno", "魚[さかな]", "ikan", "築地[つきじ]", "上野[うえの]", "お店[みせ]の人[ひと]", "penjaga toko", "Tsukiji", "Ueno"),
  pergi("tokyotower", "赤[あか]くて高[たか]いタワーへ行[い]ってください。", "Pergilah ke menara yang merah dan tinggi. (Tokyo Tower)"),
  antar("akihabara", "sekolah", "パソコン", "komputer", "秋葉原[あきはばら]", "学校[がっこう]", "先生[せんせい]", "guru", "Akihabara", "Sekolah Shirose"),
  pergi("haneda", "友達[ともだち]が空港[くうこう]で待[ま]っています。船[ふね]で行[い]きましょう。", "Temanmu menunggu di bandara. Ayo pergi naik perahu. (Haneda)"),
  antar("sekolah", "kerajaan", "宿題[しゅくだい]", "PR", "学校[がっこう]", "千駄木[せんだぎ]", "友達[ともだち]", "teman", "Sekolah Shirose", "Sendagi"),
  pergi("asakusa", "赤[あか]い門[もん]と古[ふる]いお寺[てら]がある町[まち]へ行[い]ってください。", "Pergilah ke daerah yang punya gerbang merah dan kuil tua. (Asakusa)"),
  antar("ameyoko", "nezu", "お菓子[かし]", "camilan", "アメ横[よこ]", "根津[ねづ]", "おばあさん", "nenek", "Ameyoko", "Nezu"),
  pergi("shibuya", "犬[いぬ]のハチ公[こう]に会[あ]いに行[い]きましょう。", "Ayo temui anjing Hachiko. (Shibuya)"),
  antar("harajuku", "shinjuku", "服[ふく]", "baju", "原宿[はらじゅく]", "新宿[しんじゅく]", "お客[きゃく]さん", "pelanggan", "Harajuku", "Shinjuku"),
  pergi("yushima", "試験[しけん]の前[まえ]に、湯島[ゆしま]の神社[じんじゃ]でお祈[いの]りしましょう。", "Sebelum ujian, ayo berdoa di kuil Yushima."),
  antar("pelabuhan", "tsukiji", "荷物[にもつ]", "barang", "港[みなと]", "築地[つきじ]", "店長[てんちょう]", "kepala toko", "Pelabuhan SSW", "Tsukiji"),
  pergi("skytree", "日本[にほん]で一番[いちばん]高[たか]いタワーはどこですか。", "Di mana menara tertinggi di Jepang? (Skytree)"),
  antar("otemachi", "haneda", "切符[きっぷ]", "tiket", "東京駅[とうきょうえき]", "空港[くうこう]", "お客[きゃく]さん", "penumpang", "Stasiun Tokyo", "Bandara Haneda"),
  pergi("odaiba", "海[うみ]の近[ちか]くの観覧車[かんらんしゃ]へ行[い]ってください。", "Pergilah ke bianglala di dekat laut. (Odaiba)"),
  antar("ochanomizu", "shibuya", "ギター", "gitar", "新御茶ノ水[しんおちゃのみず]", "渋谷[しぶや]", "歌手[かしゅ]", "penyanyi", "Shin-Ochanomizu", "Shibuya"),
  pergi("ikebukuro", "ふくろうの像[ぞう]がある駅[えき]へ行[い]ってください。", "Pergilah ke stasiun yang punya patung burung hantu. (Ikebukuro)"),
  antar("kerajaan", "sudou", "お弁当[べんとう]", "bekal", "千駄木[せんだぎ]", "須藤公園[すどうこうえん]", "おじいさん", "kakek", "Sendagi", "Taman Sudou"),
];
/** [kata, arti, x%, y%]: diletakkan di titik kosong terdekat, dipilih supaya sesuai tempatnya */
export const KATA_KOTA = [
  ["家[いえ]", "rumah", 44, 25], ["駅[えき]", "stasiun", 50, 58], ["川[かわ]", "sungai", 70, 48], ["海[うみ]", "laut", 30, 86], ["船[ふね]", "kapal", 72, 86], ["魚[さかな]", "ikan", 60, 66], ["空港[くうこう]", "bandara", 47, 95], ["飛行機[ひこうき]", "pesawat", 58, 96],
  ["公園[こうえん]", "taman", 58, 14], ["木[き]", "pohon", 85, 33], ["花[はな]", "bunga", 91, 57], ["道[みち]", "jalan", 38, 53], ["電車[でんしゃ]", "kereta", 26, 32], ["橋[はし]", "jembatan", 63, 72], ["寺[てら]", "kuil Buddha", 79, 24], ["神社[じんじゃ]", "kuil Shinto", 52, 36],
  ["店[みせ]", "toko", 64, 40], ["学校[がっこう]", "sekolah", 36, 32], ["友達[ともだち]", "teman", 34, 68], ["買[か]い物[もの]", "belanja", 16, 55], ["高[たか]い", "tinggi, mahal", 15, 46], ["町[まち]", "kota kecil, daerah", 8, 25], ["北[きた]", "utara", 32, 8], ["東[ひがし]", "timur", 95, 28],
  ["南[みなみ]", "selatan", 78, 95], ["西[にし]", "barat", 5, 50], ["島[しま]", "pulau", 92, 90], ["遊園地[ゆうえんち]", "taman hiburan", 80, 66], ["旅行[りょこう]", "perjalanan", 18, 90], ["風[かぜ]", "angin", 84, 77],
];
