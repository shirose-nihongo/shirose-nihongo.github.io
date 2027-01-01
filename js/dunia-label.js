/* =====================================================================
 * Papan nama Jepang di peta Dunia: label Indonesia (dari titik di dunia.js) -> tulisan Jepang.
 * Furigana ditulis dalam kurung siku sesudah kanjinya: 冷蔵庫[れいぞうこ].
 * Label yang sudah memuat tulisan Jepang di belakangnya ("Camilan お菓子") dicari dengan bagian Indonesianya.
 * ===================================================================== */
import { JP_GEDUNG } from "./dunia-gedung.js?v=20270102c";
import { SARANA } from "./dunia-sarana.js?v=20261239a";   // sarana masyarakat, pachinko, diskotik
const JP = {
  ...JP_GEDUNG, ...SARANA.JP,
  "Ke Nezu": "根津[ねづ]", "Pachinko": "パチンコ", "Diskotik": "クラブ",
  // pintu keluar
  "Keluar": "出口[でぐち]", "Ke halaman": "出口[でぐち]", "Ke Sendagi": "千駄木[せんだぎ]へ", "Ke aula": "廊下[ろうか]へ", "Ke halaman sekolah": "外[そと]へ", "Ke pelabuhan": "港[みなと]へ", "Keluar dari arena": "出口[でぐち]",
  // kota
  "Shirose House": "白瀬[しろせ]ハウス", "Shirose Mart": "コンビニ", "Klinik": "診療所[しんりょうじょ]", "Bar Shirose · Game": "ゲームバー", "Halte bus": "バス停[てい]", "Akademi": "学院[がくいん]",
  "Toko Baju": "服屋[ふくや]", "Salon": "美容院[びよういん]", "Perpustakaan": "図書館[としょかん]", "Kuil Hafalan": "お寺[てら]", "Juku · Ujian": "塾[じゅく]", "Kafe Cerita": "喫茶店[きっさてん]",
  "Sudou Kouen": "須藤公園[すどうこうえん]", "Pasar Kerajaan": "市場[いちば]", "Istana · Kerajaan": "お城[しろ]へ", "Pasar": "市場[いちば]", "Rumah Pak Haryo": "ハリョさんの家[いえ]", "Onsen (Santai)": "温泉[おんせん]",
  "Toko Buku": "本屋[ほんや]", "Toko Serba Ada": "雑貨屋[ざっかや]", "Kedai Ramen": "ラーメン屋[や]", "Kolam mancing · Misi": "釣[つ]り堀[ぼり]", "Gerbang Oni · Arena Bos": "鬼[おに]の門[もん]",
  // Kerajaan Shirose (dunia game) & istana
  "Istana": "御所[ごしょ]", "Matikan game · kembali ke kamar": "部屋[へや]へ", "Dojo · Duel": "道場[どうじょう]", "Toko Kimono": "呉服屋[ごふくや]", "Penata rambut": "髪結[かみゆい]", "Balai Ilmu · Materi": "学問所[がくもんじょ]",
  "Balai Permainan · Game": "遊技場[ゆうぎじょう]", "Kuil Shinto · Hafalan": "神社[じんじゃ]", "Jembatan": "橋[はし]", "Kedai teh": "茶屋[ちゃや]",
  "Baju zirah": "鎧[よろい]", "Rak pedang": "刀掛[かたなか]け", "Pedupaan": "香炉[こうろ]", "Layar lipat": "屏風[びょうぶ]",
  // ruangan Sendagi: akademi, perpustakaan, kuil, dojo
  "Papan tulis": "黒板[こくばん]", "Bendera Jepang": "日[ひ]の丸[まる]", "Buku pelajaran": "教科書[きょうかしょ]", "Meja murid": "机[つくえ]", "Bantal duduk": "座布団[ざぶとん]", "Lampu andon": "行灯[あんどん]", "Jendela shoji": "障子[しょうじ]",
  "Lukisan gantung": "掛[か]け軸[じく]", "Buku baru": "新[あたら]しい本[ほん]", "Gulungan kuno": "巻物[まきもの]", "Meja kaligrafi": "書道[しょどう]", "Buku yang dikembalikan": "返[かえ]す本[ほん]", "Lampu baca": "明[あ]かり", "Rak kamus": "辞書[じしょ]",
  "Bendera kuil": "幟[のぼり]", "Lentera": "灯籠[とうろう]", "Altar": "祭壇[さいだん]", "Persembahan": "お供[そな]え", "Lampion kertas": "提灯[ちょうちん]", "Tempat dupa": "香炉[こうろ]",
  "Pajangan katana": "刀[かたな]", "Mesin kasir": "レジ", "Tombak & perisai": "槍[やり]と盾[たて]", "Tungku api": "炉[ろ]", "Landasan besi": "金床[かなとこ]", "Batu asah": "砥石[といし]", "Rak pedang latihan": "刀掛[かたなか]け", "Peti pedang": "刀[かたな]の箱[はこ]", "Tong kayu": "樽[たる]", "Pisau dapur": "包丁[ほうちょう]",
  // ruangan di pasar
  "Futon": "布団[ふとん]", "Meja teh": "ちゃぶ台[だい]", "Bonsai": "盆栽[ぼんさい]", "Bak air panas": "湯船[ゆぶね]", "Ruang ganti": "脱衣所[だついじょ]", "Handuk": "タオル", "Tempat istirahat": "休憩所[きゅうけいじょ]",
  "Meja baca": "机[つくえ]", "Gulungan": "巻物[まきもの]", "Kuas tulis": "筆[ふで]", "Buku murah": "古本[ふるほん]", "Yukata": "浴衣[ゆかた]", "Gantungan baju": "ハンガー", "Rak handuk": "タオル", "Furoshiki": "風呂敷[ふろしき]",
  // rumah
  "Rumah kamu": "あなたの部屋[へや]", "Papan info": "掲示板[けいじばん]", "Tempat ngerokok": "喫煙所[きつえんじょ]", "Mesin minuman": "自動販売機[じどうはんばいき]", "Jalan ke kota": "案内板[あんないばん]",
  "Meja belajar": "机[つくえ]", "Lemari · Ganti baju": "服[ふく]", "TV & konsol game": "テレビ", "Kasur": "ベッド", "Dapur": "台所[だいどころ]", "Buku jadwal": "予定帳[よていちょう]", "Olahraga": "運動[うんどう]",
  "Foto-foto Jepang": "写真[しゃしん]", "Akuarium": "水槽[すいそう]",
  "Wastafel": "流[なが]し", "Perlengkapan mandi": "お風呂[ふろ]セット", "Mesin cuci": "洗濯機[せんたくき]", "Tempat sampah": "ゴミ箱[ばこ]", "Rak sepatu": "靴箱[くつばこ]",
  // toko, klinik, kafe
  "Kasir · Shop": "レジ", "Minuman": "飲[の]み物[もの]", "Onigiri & bento": "おにぎりの棚[たな]", "Camilan": "お菓子[かし]の棚[たな]", "Mi cup": "カップ麺[めん]", "Es krim": "アイス", "Majalah": "雑誌[ざっし]", "Kopi & ATM": "コーヒー・ATM", "Bahan masak": "食材[しょくざい]",
  "Misi harian": "受付[うけつけ]", "Ranjang periksa": "診察室[しんさつしつ]", "Lemari obat": "薬[くすり]の棚[たな]", "Periksa mata": "視力検査[しりょくけんさ]", "Ruang tunggu": "待合室[まちあいしつ]",
  "Cerita & Berita": "お話[はなし]とニュース", "Rak buku": "本棚[ほんだな]", "Meja tamu": "お客様席[きゃくさませき]", "Meja jendela": "窓側[まどがわ]の席[せき]",
  // tokyo tower, haneda
  "Tokyo Tower": "東京[とうきょう]タワー", "Kuil Zojoji": "増上寺[ぞうじょうじ]", "Kafe": "喫茶店[きっさてん]", "Toko oleh-oleh": "お土産屋[みやげや]", "Kios krep": "クレープ", "Koinobori": "こいのぼり", "Taksi": "タクシー",
  // lobi kedatangan
  "Kedatangan": "到着[とうちゃく]", "Kios kode QR": "QRコード", "Imigrasi": "入国審査[にゅうこくしんさ]", "Pengambilan bagasi": "手荷物受取所[てにもつうけとりしょ]", "Bea cukai": "税関[ぜいかん]", "Penjemput": "登録支援機関[とうろくしえんきかん]",
  // akihabara, asakusa
  "Game center": "ゲームセンター", "Toko elektronik": "家電[かでん]", "Toko manga": "漫画[まんが]", "Komponen radio": "ラジオ会館[かいかん]", "Maid café": "メイド喫茶[きっさ]", "Stasiun Akihabara": "秋葉原駅[あきはばらえき]", "Kios takoyaki": "たこ焼[や]き",
  "Kaminarimon": "雷門[かみなりもん]", "Jalan Nakamise": "仲見世[なかみせ]", "Kuil Sensoji": "浅草寺[せんそうじ]", "Pagoda": "五重塔[ごじゅうのとう]", "Ramalan": "おみくじ", "Toko senbei": "煎餅屋[せんべいや]", "Becak Jepang": "人力車[じんりきしゃ]",
  // ueno, sudou, sekolah
  "Gajah": "ゾウ", "Gunung monyet": "サル山[やま]", "Beruang kutub": "ホッキョクグマ", "Harimau": "トラ", "Gorila": "ゴリラ", "Penguin": "ペンギン", "Burung shoebill": "ハシビロコウ", "Flamingo": "フラミンゴ", "Jerapah & zebra": "キリン・シマウマ",
  "Kuda nil & badak": "カバ・サイ", "Rumah reptil": "両生爬虫類館[りょうせいはちゅうるいかん]", "Kebun binatang anak": "こども動物園[どうぶつえん]", "Jembatan Isoppu": "いそっぷ橋[ばし]", "Kolam pelikan": "ペリカン", "Alun-alun air mancur": "噴水[ふんすい]", "Yatai": "屋台[やたい]",
  "Ke Taman Ueno": "上野公園[うえのこうえん]", "Gedung Ameyoko Center": "アメ横[よこ]センタービル", "Kuil Tokudaiji": "徳大寺[とくだいじ]", "Stasiun Okachimachi": "御徒町駅[おかちまちえき]",
  "Balai Benten": "弁天堂[べんてんどう]", "Museum Nasional": "国立博物館[こくりつはくぶつかん]", "Paus biru": "シロナガスクジラ", "Kebun binatang Ueno": "上野動物園[うえのどうぶつえん]", "Panda": "パンダ", "Kuil Toshogu": "上野東照宮[うえのとうしょうぐう]", "Kiyomizu Kannon-do": "清水観音堂[きよみずかんのんどう]", "Museum Seni Barat": "西洋美術館[せいようびじゅつかん]", "Stasiun Ueno": "上野駅[うえのえき]", "Sewa perahu": "貸[か]しボート", "Teratai": "蓮[はす]", "Patung Saigo": "西郷隆盛像[さいごうたかもりぞう]", "Warung dango": "お団子屋[だんごや]", "Wisata Jepang": "観光案内[かんこうあんない]",
  "Kuil Benten": "弁財天[べんざいてん]", "Tangga": "階段[かいだん]", "Atas air terjun": "滝[たき]", "Gubuk kuil": "お堂[どう]", "Tanjakan": "坂道[さかみち]", "Taman bermain": "遊[あそ]び場[ば]", "Tepi kolam": "池[いけ]",
  "Sekolah Shirose": "学校[がっこう]", "Gedung 8": "八号館[はちごうかん]", "Kantin": "学食[がくしょく]", "Patung pendiri": "銅像[どうぞう]", "Loket · Daftar JLPT": "受付[うけつけ]・JLPT",
  "Ruang N5": "N5の教室[きょうしつ]", "Ruang N4": "N4の教室[きょうしつ]", "Ruang N3": "N3の教室[きょうしつ]", "Ruang N2": "N2の教室[きょうしつ]", "Ruang N1": "N1の教室[きょうしつ]",
  "Ruang JFT": "JFTの教室[きょうしつ]", "Ruang Kaiwa": "会話[かいわ]の教室[きょうしつ]", "Ruang Mensetsu": "面接[めんせつ]の部屋[へや]", "Ruang Hiragana・Katakana": "ひらがな・カタカナ",
  // shibuya, shinjuku
  "Stasiun Shibuya": "渋谷駅[しぶやえき]", "Patung Hachiko": "ハチ公[こう]", "Penyeberangan Shibuya": "スクランブル交差点[こうさてん]", "Shirose 100 · Belanja": "買[か]い物[もの]", "Kafe & Buku · Cerita": "カフェと本[ほん]", "Toko Musik · Choukai": "音楽[おんがく]の店[みせ]",
  "Game Center": "ゲームセンター", "Gang ramen": "ラーメン横丁[よこちょう]", "Department store": "百貨店[ひゃっかてん]", "Pos polisi": "交番[こうばん]",
  "Stasiun Shinjuku": "新宿駅[しんじゅくえき]", "Gerbang Kabukicho": "歌舞伎町[かぶきちょう]", "Bioskop naga": "映画館[えいがかん]", "Kucing raksasa": "巨大[きょだい]な猫[ねこ]", "Gang kenangan": "思[おも]い出[で]横丁[よこちょう]",
  "Golden Gai · Kaiwa": "ゴールデン街[がい]", "Toko Buku · Rangkuman": "本屋[ほんや]", "Toko elektronik": "家電量販店[かでんりょうはんてん]", "Menara kembar": "都庁[とちょう]",
  // fitur di ruangan lama
  "Shop & lemari": "お店[みせ]", "Shop": "お店[みせ]", "Shiken (Ujian)": "試験[しけん]", "Choukai (Listening)": "聴解[ちょうかい]", "Rangkuman": "まとめ", "Seputar Jepang": "日本[にほん]のこと", "Ubah penampilan": "ヘアカット",
  "Ujian keterampilan": "試験[しけん]センター", "Kaiwa kerja": "職場[しょくば]の会話[かいわ]",   // pulau SSW
  "Materi": "教材[きょうざい]", "Silabus": "学習計画[がくしゅうけいかく]", "Kaiwa": "会話[かいわ]", "Ruang Game": "ゲーム", "Hafalan": "暗記[あんき]", "Kalender": "カレンダー",
};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/** bagian Indonesia dari label: tanpa ikon di depan dan tanpa tulisan Jepang di belakang */
export const labelId = (l) => String(l ?? "").replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s+[\u3040-\u30ff\u4e00-\u9fff々]+$/u, "");
/** 冷蔵庫[れいぞうこ] -> HTML dengan furigana */
export const furi = (jp) => esc(jp).replace(/([\u4e00-\u9fff々]+)\[([\u3040-\u309f]+)\]/gu, "<ruby>$1<rt>$2</rt></ruby>");
/** HTML papan nama: tulisan Jepang + furigana, dengan arti Indonesia kecil di bawahnya */
export function papanNama(label) {
  const id = labelId(label), ekor = String(label ?? "").match(/\s([\u3040-\u30ff\u4e00-\u9fff々]+)$/u)?.[1];   // tanpa entri JP: pakai tulisan Jepang di label (tanpa furigana)
  const jp = id.startsWith("Masuk lobi ") ? "受付[うけつけ]" : JP[id] || ekor;
  if (!jp) return `<b>${esc(id)}</b>`;
  return `<b lang="ja">${furi(jp)}</b><i>${esc(id)}</i>`;
}
export { JP };
