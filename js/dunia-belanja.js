/* DUNIA — belanja seperti di Jepang: ambil barang dari rak (atau pesan dari menu), bawa ke kasir, jawab pertanyaan kasir, lalu bayar dengan uang yen dan terima kembaliannya.
 * Uangnya uang latihan (bukan koin game): disimpan di perangkat dan diisi lagi tiap hari.
 * RAK[kunci] = { nama, pesan: 1 bila dipesan ke pelayan, isi: [[tulisan Jepang, arti, harga yen, gambar, "h" bila bisa dihangatkan | "b" bila bukan makanan]] } */
import { TOKO_GEDUNG } from "./dunia-gedung.js?v=20261233a";
import { SKRIP } from "./dunia-cakap.js?v=20261233a";
import { furi } from "./dunia-label.js?v=20261233a";
import { kana } from "./dunia-kata.js?v=20261230f";
import { immerse } from "./dunia-hidup.js?v=20261233a";
import * as Suara from "./dunia-suara.js?v=20261233a";

export const RAK = {
  minuman: { nama: "飲[の]み物[もの]", isi: [["お茶[ちゃ]", "Teh hijau", 160, "🍵"], ["水[みず]", "Air mineral", 120, "💧"], ["麦茶[むぎちゃ]", "Teh jelai", 150, "🫖"], ["牛乳[ぎゅうにゅう]", "Susu", 210, "🥛"], ["オレンジジュース", "Jus jeruk", 170, "🧃"], ["コーラ", "Kola", 180, "🥤"], ["豆乳[とうにゅう]", "Susu kedelai", 140, "🫘"], ["スポーツドリンク", "Minuman isotonik", 190, "🧴"]] },
  onigiri: { nama: "おにぎり・弁当[べんとう]", isi: [["鮭[さけ]おにぎり", "Onigiri salmon", 170, "🍙", "h"], ["梅[うめ]おにぎり", "Onigiri plum asin", 140, "🍙"], ["昆布[こんぶ]おにぎり", "Onigiri rumput laut", 145, "🍙"], ["唐揚[からあ]げ弁当[べんとう]", "Bento ayam goreng", 580, "🍱", "h"], ["焼[や]き魚[ざかな]弁当[べんとう]", "Bento ikan bakar", 620, "🐟", "h"], ["サンドイッチ", "Roti lapis", 320, "🥪"], ["サラダ", "Salad", 298, "🥗"], ["味噌汁[みそしる]", "Sup miso", 180, "🥣", "h"]] },
  camilan: { nama: "お菓子[かし]", isi: [["ポテトチップス", "Keripik kentang", 168, "🥔"], ["チョコレート", "Cokelat", 148, "🍫"], ["クッキー", "Kue kering", 220, "🍪"], ["あめ", "Permen", 118, "🍬"], ["せんべい", "Kerupuk beras", 198, "🍘"], ["ガム", "Permen karet", 128, "🫧"], ["団子[だんご]", "Dango", 138, "🍡"], ["メロンパン", "Roti melon", 158, "🍈"]] },
  mi: { nama: "カップ麺[めん]", isi: [["しょうゆラーメン", "Mi cup rasa kecap asin", 236, "🍜"], ["シーフード", "Mi cup rasa boga bahari", 236, "🦐"], ["カレー味[あじ]", "Mi cup rasa kari", 248, "🍛"], ["きつねうどん", "Udon tahu goreng", 228, "🦊"], ["焼[や]きそば", "Mi goreng Jepang", 258, "🍝"], ["わかめスープ", "Sup rumput laut", 158, "🌿"]] },
  es: { nama: "アイス", isi: [["バニラアイス", "Es krim vanila", 160, "🍨"], ["抹茶[まっちゃ]アイス", "Es krim matcha", 180, "🍵"], ["ソーダアイス", "Es loli soda", 90, "🧊"], ["チョコアイス", "Es krim cokelat", 170, "🍫"], ["かき氷[ごおり]", "Es serut", 150, "🍧"], ["ソフトクリーム", "Es krim cone", 250, "🍦"]] },
  majalah: { nama: "雑誌[ざっし]・文房具[ぶんぼうぐ]", isi: [["漫画雑誌[まんがざっし]", "Majalah komik", 320, "📕", "b"], ["旅行雑誌[りょこうざっし]", "Majalah wisata", 780, "🗾", "b"], ["新聞[しんぶん]", "Koran", 180, "📰", "b"], ["ノート", "Buku tulis", 150, "📓", "b"], ["ボールペン", "Pulpen", 120, "🖊️", "b"], ["封筒[ふうとう]", "Amplop", 110, "✉️", "b"], ["傘[かさ]", "Payung", 660, "☂️", "b"], ["マスク", "Masker", 330, "😷", "b"]] },
  kopi: { nama: "コーヒー", isi: [["ホットコーヒーＳ", "Kopi panas kecil", 120, "☕"], ["ホットコーヒーＭ", "Kopi panas sedang", 180, "☕"], ["アイスコーヒー", "Kopi dingin", 150, "🧋"], ["カフェラテ", "Kopi susu", 220, "🥛"], ["肉[にく]まん", "Bakpao daging babi", 160, "🥟"], ["あんまん", "Bakpao kacang merah", 150, "🫘"], ["おでん", "Oden", 130, "🍢"]] },
  kafe: { nama: "メニュー", pesan: 1, isi: [["ブレンドコーヒー", "Kopi racikan", 480, "☕"], ["カフェラテ", "Kopi susu", 560, "🥛"], ["抹茶[まっちゃ]ラテ", "Matcha susu", 580, "🍵"], ["ココア", "Cokelat hangat", 520, "🍫"], ["紅茶[こうちゃ]", "Teh hitam", 460, "🫖"], ["チーズケーキ", "Kue keju", 520, "🍰"], ["ホットケーキ", "Panekuk", 680, "🥞"], ["プリン", "Puding karamel", 420, "🍮"], ["クリームソーダ", "Soda es krim", 620, "🍹"]] },
  ramen: { nama: "券売機[けんばいき]", pesan: 1, isi: [["しょうゆラーメン", "Ramen kecap asin", 850, "🍜"], ["味噌[みそ]ラーメン", "Ramen miso", 900, "🍜"], ["鶏[とり]ラーメン", "Ramen ayam", 880, "🐔"], ["つけ麺[めん]", "Mi celup", 950, "🥢"], ["餃子[ぎょうざ]", "Gyoza", 400, "🥟"], ["味玉[あじたま]", "Telur bumbu", 150, "🥚"], ["ライス", "Nasi", 150, "🍚"], ["替[か]え玉[だま]", "Tambah mi", 120, "🍝"]] },
  maid: { nama: "メニュー", pesan: 1, isi: [["オムライス", "Omurice", 1200, "🍳"], ["パフェ", "Parfait", 980, "🍨"], ["くまのカレー", "Kari beruang", 1250, "🍛"], ["いちごミルク", "Susu stroberi", 680, "🍓"], ["メロンソーダ", "Soda melon", 650, "🍈"], ["ハートのケーキ", "Kue hati", 820, "🍰"]] },
  manga: { nama: "漫画[まんが]", isi: [["冒険[ぼうけん]の漫画[まんが]", "Komik petualangan", 528, "🗺️", "b"], ["恋愛[れんあい]の漫画[まんが]", "Komik romansa", 506, "💗", "b"], ["料理[りょうり]の漫画[まんが]", "Komik masak", 572, "🍳", "b"], ["歴史[れきし]の漫画[まんが]", "Komik sejarah", 640, "🏯", "b"], ["絵本[えほん]", "Buku bergambar", 990, "🐻", "b"], ["日本語[にほんご]の辞書[じしょ]", "Kamus bahasa Jepang", 2200, "📖", "b"]] },
  elektronik: { nama: "電化製品[でんかせいひん]", isi: [["イヤホン", "Earphone", 1980, "🎧", "b"], ["充電器[じゅうでんき]", "Pengisi daya", 1480, "🔌", "b"], ["電池[でんち]", "Baterai", 480, "🔋", "b"], ["マウス", "Tetikus", 1680, "🖱️", "b"], ["ＳＤカード", "Kartu memori", 1280, "💾", "b"], ["ドライヤー", "Pengering rambut", 3480, "💨", "b"], ["炊飯器[すいはんき]", "Penanak nasi", 6980, "🍚", "b"], ["電球[でんきゅう]", "Bohlam", 380, "💡", "b"]] },
  depato: { nama: "売[う]り場[ば]", isi: [["マフラー", "Syal", 2980, "🧣", "b"], ["手袋[てぶくろ]", "Sarung tangan", 1500, "🧤", "b"], ["帽子[ぼうし]", "Topi", 2400, "🧢", "b"], ["靴下[くつした]", "Kaus kaki", 480, "🧦", "b"], ["シャツ", "Kemeja", 2990, "👔", "b"], ["かばん", "Tas", 4980, "👜", "b"], ["香水[こうすい]", "Parfum", 3800, "🌸", "b"], ["ハンカチ", "Sapu tangan", 700, "🟦", "b"]] },
  oleholeh: { nama: "お土産[みやげ]", isi: [["人形焼[にんぎょうや]き", "Kue bentuk boneka", 600, "🎎"], ["雷[かみなり]おこし", "Kue beras renyah", 650, "⚡"], ["扇子[せんす]", "Kipas lipat", 1200, "🪭", "b"], ["招[まね]き猫[ねこ]", "Kucing pemanggil rezeki", 1500, "🐱", "b"], ["箸[はし]", "Sumpit", 800, "🥢", "b"], ["お守[まも]り", "Jimat", 500, "🧧", "b"], ["だるま", "Daruma", 900, "🔴", "b"], ["絵葉書[えはがき]", "Kartu pos", 150, "🏞️", "b"]] },
  jimat: { nama: "お守[まも]り", isi: [["合格[ごうかく]のお守[まも]り", "Jimat lulus ujian", 800, "🎓", "b"], ["健康[けんこう]のお守[まも]り", "Jimat kesehatan", 800, "💪", "b"], ["交通安全[こうつうあんぜん]のお守[まも]り", "Jimat selamat di jalan", 800, "🚲", "b"], ["縁結[えんむす]びのお守[まも]り", "Jimat jodoh", 1000, "💞", "b"], ["絵馬[えま]", "Papan kayu permohonan", 500, "🐴", "b"], ["お線香[せんこう]", "Dupa", 100, "🪔", "b"]] },
  bioskop: { nama: "売店[ばいてん]", pesan: 1, isi: [["大人[おとな]一枚[いちまい]", "Tiket dewasa", 1900, "🎟️", "b"], ["学生[がくせい]一枚[いちまい]", "Tiket pelajar", 1500, "🎫", "b"], ["塩[しお]ポップコーン", "Popcorn asin", 480, "🍿"], ["キャラメルポップコーン", "Popcorn karamel", 560, "🍿"], ["コーラ", "Kola", 350, "🥤"], ["ホットドッグ", "Hotdog", 450, "🌭"]] },
  stasiun: { nama: "売店[ばいてん]", isi: [["駅弁[えきべん]", "Bento stasiun", 1100, "🍱"], ["お茶[ちゃ]", "Teh hijau", 160, "🍵"], ["みかん", "Jeruk", 300, "🍊"], ["ゆで卵[たまご]", "Telur rebus", 120, "🥚"], ["新聞[しんぶん]", "Koran", 180, "📰", "b"], ["あめ", "Permen", 130, "🍬"]] },
};
/* tempat → [label titik, rak]; kasir = titik tempat membayar */
export const TOKO = {
  konbini: { kasir: "Kasir · Shop", rak: { "Minuman 飲み物": "minuman", "Onigiri & bento": "onigiri", "Camilan お菓子": "camilan", "Mi cup カップ麺": "mi", "Es krim アイス": "es", "Majalah 雑誌": "majalah", "Kopi & ATM": "kopi" } },
  kafe: { kasir: "Cerita & Berita", menu: "kafe" },
  ...TOKO_GEDUNG,
};
const UANG = [10000, 5000, 1000, 500, 100, 50, 10, 5, 1], K = "shirose-dunia-dompet", SAKU = 10000;

/** cara membaca jumlah yen dalam hiragana (sampai 99.999) */
export function yomi(n) {
  const S = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"], rb = ["", "せん", "にせん", "さんぜん", "よんせん", "ごせん", "ろくせん", "ななせん", "はっせん", "きゅうせん"], rt = ["", "ひゃく", "にひゃく", "さんびゃく", "よんひゃく", "ごひゃく", "ろっぴゃく", "ななひゃく", "はっぴゃく", "きゅうひゃく"];
  const d = (p) => Math.floor(n / p) % 10, pl = d(10), st = d(1), akhir = st === 4 ? "よ" : S[st];
  return (d(10000) ? S[d(10000)] + "まん" : "") + rb[d(1000)] + rt[d(100)] + (pl ? (pl > 1 ? S[pl] : "") + "じゅう" : "") + akhir + "えん";
}
/** pecahan uang kembali, dari yang terbesar */
export const pecah = (n) => UANG.flatMap(u => { const j = Math.floor(n / u); n -= j * u; return Array(j).fill(u); });

export function pasangBelanja(DN, { root, W, esc, SCENES, suara }) {
  let isi = [], B = null;   // isi = barang yang dipegang [rak, nomor]; B = pembayaran yang sedang jalan
  for (const [id, t] of Object.entries(TOKO)) for (const p of SCENES[id]?.titik || []) {
    if (t.rak?.[p.label]) { p.rak = t.rak[p.label]; p.tombol = "🛒 " + (RAK[p.rak].pesan ? "Pesan" : "Ambil barang"); }
    if (p.label === t.kasir) p.kasir = 1;
  }
  const hari = () => new Date().toDateString();
  const dompet = (ubah) => {   // shortcut: uang saku kembali ¥10.000 tiap hari baru; pakai saldo server bila nanti ingin dilombakan
    let d = null; try { d = JSON.parse(localStorage.getItem(K)); } catch (e) {}
    if (!d || d.hari !== hari() || !(d.yen >= 0)) d = { hari: hari(), yen: Math.max(SAKU, +d?.yen || 0) };
    if (ubah) d.yen += ubah; localStorage.setItem(K, JSON.stringify(d)); return d.yen;
  };
  const barang = ([r, i]) => RAK[r].isi[i], total = (a) => a.reduce((n, x) => n + barang(x)[2], 0), rp = (n) => "¥" + n.toLocaleString("ja-JP");
  const kasirNya = () => { const p = SCENES[W().scene].titik.find(t => t.kasir); return p?.npc ? Suara.suaraNpc(p.npc) : "w"; };
  const kotak = (html, kelas = "") => { const el = root(); if (!el) return; DN.tutupDlg(); W().dialog = "toko"; W().jalur = null; el.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-toko ${kelas}" id="dn-dlg" role="dialog" aria-label="Toko">${html}</div>`); };
  /* kalimat petugas: suara + tulisan; arti disembunyikan saat Immerse */
  const petugas = (jp, putar = 1) => {
    const [f, a] = SKRIP[jp], k = Suara.kunci(jp) + "-" + kasirNya(); if (putar) Suara.putar(k, jp);
    return `<p class="dn-jp" lang="ja">「${furi(f)}」 <button class="dn-spk" onclick="DN.putar('${k}')" aria-label="Dengarkan lagi">🔊</button></p>${artinya(a)}`;
  };
  const artinya = (a) => immerse() ? `<details class="dn-arti"><summary>Artinya</summary>${esc(a)}</details>` : `<p class="dn-arti">${esc(a)}</p>`;
  const sebut = (jp) => Suara.aktif() && Suara.putar(Suara.kunci(jp.replace(/\[[^\]]*\]/g, "")), kana(jp));
  const tutup = (t = "Tutup") => `<button class="btn ghost" onclick="DN.tutupDlg()">${t}</button>`;

  const kartu = (r, b, i) => { const n = isi.filter(x => x[0] === r && x[1] === i).length;
    return `<div class="dn-brg${n ? " ada" : ""}"><button type="button" onclick="DN.ambil('${r}',${i})" aria-label="Ambil ${esc(b[1])}, ${b[2]} yen"><i aria-hidden="true">${b[3]}</i><b lang="ja">${furi(b[0])}</b>${immerse() ? "" : `<small>${esc(b[1])}</small>`}<em>${rp(b[2])}</em></button>${n ? `<span><button type="button" onclick="DN.taruh('${r}',${i})" aria-label="Kembalikan satu">−</button>${n}</span>` : ""}</div>`; };
  function gambarRak(r) {
    const R = RAK[r], n = isi.length;
    const kaki = `<div class="dn-rak-k"><small>Dompet ${rp(dompet())}</small><button class="btn" ${n ? "" : "disabled"} onclick="DN.${R.pesan ? "bayarToko" : "keKasir"}()">${R.pesan ? "これをお願いします" : "🧾 Ke kasir"}${n ? ` · ${n} · ${rp(total(isi))}` : ""}</button>${tutup()}</div>`;
    const d = document.querySelector(`#dn-dlg.dn-toko[data-r="${r}"]`), rak = `<div class="dn-rak">${R.isi.map((b, i) => kartu(r, b, i)).join("")}</div>${kaki}`;
    if (d) { d.querySelector(".dn-rak-isi").innerHTML = rak; return; }
    kotak(`<b lang="ja">${furi(R.nama)}</b>${petugas(R.pesan ? "ご注文はお決まりですか。" : "ごゆっくりお選びください。")}<div class="dn-rak-isi">${rak}</div>`, "dn-rak-d");
    document.getElementById("dn-dlg").dataset.r = r;
  }
  const tahap = {
    hangat: () => kotak(`<b>Kasir</b>${petugas("お弁当は温めますか。")}<div class="dn-jwb"><button class="btn" lang="ja" onclick="DN.kasirJawab('はい、お願いします。')">はい、お願いします。</button><button class="btn" lang="ja" onclick="DN.kasirJawab('いいえ、大丈夫です。')">いいえ、大丈夫です。</button></div>`),
    tas: () => kotak(`<b>Kasir</b>${petugas("レジ袋はご利用ですか。")}<div class="dn-jwb"><button class="btn" lang="ja" onclick="DN.kasirJawab('はい、一枚お願いします。',5)">はい、一枚お願いします。<small>+¥5</small></button><button class="btn" lang="ja" onclick="DN.kasirJawab('いいえ、袋はいりません。')">いいえ、袋はいりません。</button></div>`),
    tempat: () => kotak(`<b>Pelayan</b>${petugas("店内でお召し上がりですか、お持ち帰りですか。")}<div class="dn-jwb"><button class="btn" lang="ja" onclick="DN.kasirJawab('店内で食べます。')">店内で食べます。</button><button class="btn" lang="ja" onclick="DN.kasirJawab('持ち帰りでお願いします。')">持ち帰りでお願いします。</button></div>`),
    uang: (diam) => {
      const jp = `合計で${B.total}円です。`; if (!diam && Suara.aktif()) DN.sebutTotal();
      kotak(`<b>Kasir</b><p class="dn-jp" lang="ja">「${immerse() ? "合計で、" + yomi(B.total).replace(/えん$/, "円") + "です。" : jp}」 <button class="dn-spk" onclick="DN.sebutTotal()" aria-label="Dengarkan lagi">🔊</button></p>
        ${artinya(`Semuanya ${rp(B.total)} (${yomi(B.total)}). Silakan bayar.`)}<p class="dn-beri" role="status">Uangmu: <b>${rp(B.beri)}</b></p>
        <div class="dn-uang">${UANG.filter(u => u > 1).map(u => `<button type="button" class="${u >= 1000 ? "kertas" : "koin"} u${u}" onclick="DN.beri(${u})" aria-label="${u} yen">${u.toLocaleString("ja-JP")}</button>`).join("")}</div>
        <div class="dn-rak-k"><small>Dompet ${rp(dompet() - B.beri)}</small><button class="btn" onclick="DN.serahkan()" ${B.beri >= B.total ? "" : "disabled"} lang="ja">これでお願いします</button><button class="btn ghost" onclick="DN.beri(0)">Ulang</button>${tutup("Batal")}</div>`);
    },
  };
  const lanjut = () => { const t = B.langkah.shift(); tahap[t](); };

  Object.assign(DN, {
    rak: (r) => gambarRak(r),
    ambil(r, i) { if (isi.length >= 12) { (window.toast || alert)("Tanganmu sudah penuh, bayar dulu."); return; } isi.push([r, i]); window.Musik?.sfx("koper", .5); sebut(RAK[r].isi[i][0]); gambarRak(r); },
    taruh(r, i) { const n = isi.findIndex(x => x[0] === r && x[1] === i); if (n >= 0) isi.splice(n, 1); gambarRak(r); },
    dipegang: () => isi.length,
    keKasir() { const p = SCENES[W().scene].titik.find(t => t.kasir); DN.tutupDlg(); if (!p) return; if (Math.hypot(p.x - W().pos.x, (p.y - W().pos.y) * 1.3) < 5.5) DN.bayarToko(); else W().jalanKe(p.x, p.y); },
    menuToko() { const t = TOKO[W().scene]; isi = isi.filter(x => x[0] === t.menu); gambarRak(t.menu); },
    bayarToko() {
      if (!isi.length) return; const pesan = RAK[isi[0][0]].pesan;
      B = { total: total(isi), beri: 0, pesan, langkah: [...(pesan ? (isi[0][0] === "bioskop" ? [] : ["tempat"]) : [...(isi.some(x => barang(x)[4] === "h") ? ["hangat"] : []), "tas"]), "uang"] };
      if (B.total > dompet()) { kotak(`<b>Kasir</b>${petugas("申し訳ありません、お金が足りないようです。")}<p>Dompetmu ${rp(dompet())}, belanjaanmu ${rp(B.total)}. Kembalikan sebagian dulu, atau datang lagi besok: uang saku diisi tiap hari.</p>${tutup()}`); B = null; return; }
      if (pesan) { lanjut(); return; }
      kotak(`<b>Kasir</b>${petugas("お会計ですね。商品をこちらにどうぞ。")}<ul class="dn-struk">${isi.map(x => `<li><span lang="ja">${barang(x)[3]} ${furi(barang(x)[0])}</span><b>${rp(barang(x)[2])}</b></li>`).join("")}</ul><button class="btn" lang="ja" onclick="DN.kasirLanjut()">お願いします。</button> ${tutup("Belum jadi")}`);
    },
    kasirLanjut: () => B && lanjut(),
    kasirJawab(jp, tambah = 0) { if (!B) return; B.total += tambah; if (/持ち帰り/.test(jp)) B.bawa = 1; let sudah = 0; const maju = () => { if (!sudah++ && B && W()?.dialog === "toko") lanjut(); };   // maju sesudah jawabannya selesai diucapkan, atau paling lama 2,6 detik
      Suara.putar(Suara.kunci(jp) + "-" + suara(), jp, maju); setTimeout(maju, Suara.aktif() ? 2600 : 200); document.querySelectorAll("#dn-dlg .btn").forEach(b => { b.disabled = true; }); },
    sebutTotal: () => window.speakJP?.(`ごうけいで、${yomi(B.total)}です。`),
    beri(u) { if (!B) return; if (!u) B.beri = 0; else if (B.beri + u > dompet()) { (window.toast || alert)("Uang di dompetmu tidak cukup untuk itu."); return; } else B.beri += u; tahap.uang(1); window.Musik?.sfx("koin", .5); },
    serahkan() {
      if (!B || B.beri < B.total) return; const kembali = B.beri - B.total, beli = isi, { pesan, bawa } = B; dompet(-B.total); B = null; isi = [];
      const makan = beli.filter(x => barang(x)[4] !== "b"), k = kasirNya(), urut = [kembali ? "お釣りです。ご確認ください。" : "ちょうどお預かりします。", pesan ? "お待たせしました。どうぞ。" : "ありがとうございました。またお越しくださいませ。"];
      kotak(`<b>Kasir</b>${petugas(urut[0], 0)}${kembali ? `<div class="dn-uang">${pecah(kembali).map(u => `<span class="${u >= 1000 ? "kertas" : "koin"} u${u}">${u.toLocaleString("ja-JP")}</span>`).join("")}</div><p>Kembalian ${rp(kembali)} (${yomi(kembali)})</p>` : ""}
        ${petugas(urut[1], 0)}<div class="dn-dapat" aria-hidden="true">${beli.map(x => barang(x)[3]).join(" ")}</div>
        ${makan.length && !bawa ? `<button class="btn" lang="ja" onclick="DN.santap('${makan.map(x => barang(x)[3]).join(" ")}')">いただきます。</button> ` : ""}${tutup(pesan ? "ごちそうさまでした。" : "ありがとうございました。")}`);
      Suara.putarUrut(urut.map(jp => Suara.kunci(jp) + "-" + k), urut);
    },
    santap(gb) { kotak(`<div class="dn-dapat dn-santap" aria-hidden="true">${gb}</div><b lang="ja">いただきます。</b><p>Selamat makan!</p><button class="btn" lang="ja" onclick="DN.tutupDlg()">ごちそうさまでした。</button>`); DN.ucap("itadakimasu"); },
  });
  /** tombol tambahan di dekat kasir */
  return { tombol: (t) => !t?.kasir ? "" : TOKO[W().scene].menu ? ` <button class="btn" onclick="DN.menuToko()">☕ Pesan</button>` : isi.length ? ` <button class="btn" onclick="DN.bayarToko()">🧾 Bayar (${isi.length})</button>` : "", jumlah: () => isi.length };
}
