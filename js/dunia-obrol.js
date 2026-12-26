/* Obrolan & Shiritori dengan NPC Dunia Shirose. Tanpa aset: kamus mini + aturan shiritori di sini. */

/* ---------- Obrolan tentang kota ---------- */
const OBROL = [
  ["おはよう！ きょうも いい てんきですね。", "Selamat pagi! Hari ini cuaca bagus ya. — Di Kerajaan Shirose, pagi dimulai dari lonceng istana."],
  ["おしろは とても おおきいですよ。", "Istananya besar sekali lho. — Raja membuka gerbang untuk siapa saja yang rajin belajar."],
  ["むらの いちばは あさから にぎやかです。", "Pasar desa ramai dari pagi. — Kalau mau menawar, pakai bahasa Jepang sopan: 「まけてください」."],
  ["おんせんに はいると げんきに なります。", "Berendam di onsen bikin segar. — Bu Sri di onsen selalu menanyakan satu kata sebelum kamu masuk."],
  ["おてらの さくらは はるが いちばん きれいです。", "Sakura di kuil paling cantik saat musim semi. — Pendeta kuil hafal ribuan kanji sambil menyapu."],
  ["みなとから ふねで SSWの しまへ いけます。", "Dari pelabuhan kamu bisa naik kapal ke pulau SSW. — Tiap pulau punya bidang kerja berbeda: restoran, kaigo, konstruksi…"],
  ["ラーメンは むらの おみせが いちばん おいしいです。", "Ramen di kedai desa paling enak. — Kuahnya direbus 18 jam, katanya."],
  ["アリーナの ボスは とても つよいですよ。", "Bos di arena kuat sekali. — Jawab soal dengan benar supaya serangannya kena."],
  ["がっこうで まいにち にほんごを べんきょうします。", "Aku belajar bahasa Jepang tiap hari di akademi. — Konsisten 15 menit lebih baik daripada 3 jam sekali."],
  ["JLPTの しけんは しちがつと じゅうにがつです。", "Ujian JLPT ada bulan Juli dan Desember. — Mulai dari N5, naik pelan-pelan."],
  ["きょうの ばんごはんは なににしますか。", "Makan malam hari ini mau apa? — Coba bilang: 「わたしは ごはんが すきです」."],
  ["この まちの ひとは みんな しんせつです。", "Orang-orang di kota ini ramah semua. — Sapa mereka dulu, biasanya mereka bercerita."],
  ["あしたは おまつりが あります。いっしょに いきませんか。", "Besok ada festival. Mau pergi bersama? — Ajakan sopan: 「〜ませんか」."],
  ["かわの はしを わたると おおきな とりいが あります。", "Menyeberangi jembatan sungai ada gerbang torii besar. — Di baliknya ada arena bos."],
  ["ありがとうございます。また はなしましょう。", "Terima kasih. Ayo ngobrol lagi nanti. — 「また あした」 artinya sampai jumpa besok."],
];
export const obrol = (id, n) => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997; return OBROL[(h + n) % OBROL.length]; };

/* ---------- Shiritori ---------- */
const DATA = `あめ:hujan あき:musim gugur あさ:pagi あし:kaki あお:biru あか:merah あたま:kepala あひる:bebek
いぬ:anjing いえ:rumah いし:batu いちご:stroberi いす:kursi いけ:kolam いと:benang いかり:jangkar
うみ:laut うた:lagu うし:sapi うま:kuda うさぎ:kelinci うで:lengan うめ:plum うどん:udon
えき:stasiun えび:udang えだ:ranting えさ:makanan hewan えほん:buku bergambar
おかね:uang おちゃ:teh おにぎり:onigiri おとこ:laki-laki おんな:perempuan おもちゃ:mainan おかし:camilan おべんとう:bekal
かさ:payung かばん:tas かぎ:kunci かお:wajah かめ:kura-kura かわ:sungai かぜ:angin かみ:kertas
きつね:rubah きのこ:jamur きく:krisan きもの:kimono きって:perangko きた:utara
くるま:mobil くつ:sepatu くも:awan くち:mulut くま:beruang くり:kastanye くすり:obat
けしき:pemandangan けむり:asap けさ:pagi ini
こめ:beras こえ:suara こども:anak こおり:es ことり:burung kecil こたえ:jawaban
さかな:ikan さくら:sakura さる:monyet さけ:sake さとう:gula さいふ:dompet
しろ:kastil しお:garam しか:rusa しごと:pekerjaan しま:pulau しんごう:lampu lalu lintas
すし:sushi すいか:semangka すな:pasir すずめ:pipit すいえい:renang
せかい:dunia せみ:tonggeret せなか:punggung せんせい:guru
そら:langit そば:soba そと:luar そうじ:bersih-bersih
たまご:telur たいこ:taiko たぬき:tanuki たこ:gurita たけ:bambu たいよう:matahari たなばた:festival bintang
ちず:peta ちから:tenaga ちょう:kupu-kupu ちち:ayah
つき:bulan つくえ:meja つばめ:walet つなみ:tsunami つる:bangau つめ:kuku
てがみ:surat てぶくろ:sarung tangan てら:kuil budha てんき:cuaca てつだい:bantuan
とり:burung とけい:jam ともだち:teman とまと:tomat とら:harimau とびら:pintu
なつ:musim panas なべ:panci なまえ:nama なし:pir なみ:ombak なす:terong
にく:daging にわ:taman にじ:pelangi にわとり:ayam にもつ:barang bawaan
ぬの:kain ぬま:rawa
ねこ:kucing ねずみ:tikus ねぎ:daun bawang ねつ:demam
のり:rumput laut のど:tenggorokan のみもの:minuman のはら:padang
はな:bunga はし:sumpit はる:musim semi はさみ:gunting はこ:kotak はた:bendera
ひと:orang ひかり:cahaya ひこうき:pesawat ひるごはん:makan siang ひだり:kiri
ふゆ:musim dingin ふね:kapal ふくろ:kantong ふとん:kasur ふで:kuas
へび:ular へや:kamar へそ:pusar
ほし:bintang ほたる:kunang-kunang ほね:tulang ほうき:sapu
まど:jendela まち:kota まつり:festival まめ:kacang まくら:bantal まいにち:setiap hari
みず:air みち:jalan みせ:toko みみ:telinga みなと:pelabuhan みどり:hijau みぎ:kanan
むし:serangga むら:desa むすめ:putri
めがね:kacamata めし:nasi めだか:ikan kecil
もり:hutan もも:persik もち:mochi もじ:huruf
やま:gunung やさい:sayur やね:atap やくそく:janji やすみ:libur
ゆき:salju ゆめ:mimpi ゆびわ:cincin ゆうひ:matahari terbenam ゆかた:yukata
よる:malam よこ:samping よなか:tengah malam
らくだ:unta らっぱ:terompet
りんご:apel りす:tupai りょこう:perjalanan りょうり:masakan
るす:tidak di rumah るり:biru lazuardi
れきし:sejarah れいぞうこ:kulkas
ろうそく:lilin ろば:keledai ろく:enam
わに:buaya わたし:saya わかめ:wakame わらい:tawa わさび:wasabi
がっこう:sekolah がくせい:pelajar ぎゅうにゅう:susu ごみ:sampah ざる:saringan じてんしゃ:sepeda ぞう:gajah でんしゃ:kereta どうぶつ:hewan ばなな:pisang ぶた:babi ぼうし:topi
ぱん:roti ぎんこう:bank ずかん:ensiklopedia でぐち:pintu keluar ごはん:nasi`;
export const KAMUS = new Map([...DATA.matchAll(/([^\s:]+):(.+?)(?=\s+[^\s:]+:|$)/gm)].map(m => [m[1], m[2].trim()]));   // arti boleh berspasi ("musim gugur")

const KECIL = { ゃ: "や", ゅ: "ゆ", ょ: "よ", ぁ: "あ", ぃ: "い", ぅ: "う", ぇ: "え", ぉ: "お" };
const dasar = (c) => c.normalize("NFD").replace(/[\u3099\u309a]/g, "").normalize("NFC");   // が→か: dakuten diabaikan
export const awal = (k) => dasar(k[0]);
export const akhir = (k) => { const c = k[k.length - 1]; return dasar(KECIL[c] || c); };

/* romaji → hiragana (agar bisa mengetik dari keyboard biasa) */
const RO = { a: "あ", i: "い", u: "う", e: "え", o: "お", ka: "か", ki: "き", ku: "く", ke: "け", ko: "こ", sa: "さ", shi: "し", si: "し", su: "す", se: "せ", so: "そ", ta: "た", chi: "ち", ti: "ち", tsu: "つ", tu: "つ", te: "て", to: "と", na: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の", ha: "は", hi: "ひ", fu: "ふ", hu: "ふ", he: "へ", ho: "ほ", ma: "ま", mi: "み", mu: "む", me: "め", mo: "も", ya: "や", yu: "ゆ", yo: "よ", ra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ", wa: "わ", wo: "を", ga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご", za: "ざ", ji: "じ", zu: "ず", ze: "ぜ", zo: "ぞ", da: "だ", de: "で", do: "ど", ba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ", pa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ", kya: "きゃ", kyu: "きゅ", kyo: "きょ", sha: "しゃ", shu: "しゅ", sho: "しょ", cha: "ちゃ", chu: "ちゅ", cho: "ちょ", nya: "にゃ", nyu: "にゅ", nyo: "にょ", hya: "ひゃ", hyu: "ひゅ", hyo: "ひょ", mya: "みゃ", myu: "みゅ", myo: "みょ", rya: "りゃ", ryu: "りゅ", ryo: "りょ", gya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ", ja: "じゃ", ju: "じゅ", jo: "じょ", bya: "びゃ", byu: "びゅ", byo: "びょ", pya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ" };
export function keHira(s) {
  s = String(s).trim().toLowerCase().replace(/\s+/g, ""); if (/^[ぁ-ゖー]+$/.test(s)) return s;
  let o = "", i = 0;
  while (i < s.length) {
    if (s[i] === "n" && (i + 1 === s.length || !/[aiueoy]/.test(s[i + 1]) || s[i + 1] === "'")) { o += "ん"; i += s[i + 1] === "'" ? 2 : 1; continue; }
    if (s[i + 1] === s[i] && /[kstpcgzdbhfjmr]/.test(s[i])) { o += "っ"; i++; continue; }
    let ok = false;
    for (const n of [3, 2, 1]) { const p = s.slice(i, i + n); if (RO[p]) { o += RO[p]; i += n; ok = true; break; } }
    if (!ok) return null;
  }
  return o;
}

/* ---------- Permainan ---------- */
const SEBELUM = ["Aku mulai ya! ", "Ayo, giliranku dulu. ", "Siap? "];
const lv = { n5: 0, n4: 1, n3: 2, n2: 3, n1: 4 };
/** NPC memilih kata: semakin tinggi level, semakin suka memilih kata yang ujungnya "sulit" (sedikit lanjutannya). */
function pilihNpc(S, mulaiDari) {
  const sisa = [...KAMUS.keys()].filter(k => !S.pakai.has(k) && akhir(k) !== "ん" && (!mulaiDari || awal(k) === mulaiDari));
  if (!sisa.length) return null;
  const sulit = (k) => [...KAMUS.keys()].filter(x => !S.pakai.has(x) && x !== k && awal(x) === akhir(k)).length;
  if (S.tingkat >= 2) { sisa.sort((a, b) => sulit(a) - sulit(b)); return sisa[Math.floor(Math.random() * Math.min(4, sisa.length))]; }
  return sisa[Math.floor(Math.random() * sisa.length)];
}
export function mulaiShiri(level) {
  const S = { pakai: new Set(), log: [], skor: 0, tingkat: lv[level] ?? 1, tamat: false, target: 8 };
  const k = pilihNpc(S); S.pakai.add(k); S.perlu = akhir(k);
  S.log.push({ dari: "npc", k }); return S;
}
/** Giliran pemain. Kembalikan pesan kesalahan (permainan lanjut) atau null kalau kata diterima. */
export function jawabShiri(S, masuk) {
  if (S.tamat) return "Permainan sudah selesai.";
  const k = keHira(masuk);
  if (!k || k.length < 2) return "Ketik kata hiragana (atau romaji) minimal 2 huruf.";
  if (awal(k) !== S.perlu) return `Kata harus diawali 「${S.perlu}」.`;
  if (S.pakai.has(k)) return "Kata itu sudah dipakai.";
  S.log.push({ dari: "kamu", k });
  if (akhir(k) === "ん") { S.tamat = true; S.hasil = "kalah"; S.alasan = "Kata berakhiran 「ん」 = kalah."; return null; }
  S.pakai.add(k); S.skor++;
  if (S.skor >= S.target) { S.tamat = true; S.hasil = "menang"; S.alasan = `Kamu menyambung ${S.skor} kata. NPC angkat tangan!`; return null; }
  const n = pilihNpc(S, akhir(k));
  if (!n) { S.tamat = true; S.hasil = "menang"; S.alasan = "NPC kehabisan kata. Kamu menang!"; return null; }
  S.pakai.add(n); S.perlu = akhir(n); S.log.push({ dari: "npc", k: n }); return null;
}
export function petunjuk(S) { const c = [...KAMUS.keys()].filter(k => !S.pakai.has(k) && awal(k) === S.perlu && akhir(k) !== "ん"); return c.length ? c[Math.floor(Math.random() * c.length)] : null; }
export const arti = (k) => KAMUS.get(k) || "";
export { SEBELUM };
