/* DUNIA — baru tiba di Jepang: kode QR → imigrasi → bagasi → bea cukai → dijemput lembaga pendukung (登録支援機関) → naik mobil ke kamar di Sendagi.
 * Tiap langkah = percakapan bersuara + satu permainan kecil. Kemajuan disimpan di perangkat; bisa diulang dari Kedatangan di Haneda. */
import { SKRIP } from "./dunia-cakap.js?v=20261234a";
import { furi } from "./dunia-label.js?v=20261234a";
import { immerse } from "./dunia-hidup.js?v=20261235c";
import { tempat } from "./dunia-kendaraan.js?v=20261233d";
import * as Suara from "./dunia-suara.js?v=20261233d";

const K = "shirose-dunia-tiba", acak = (a) => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
/* urutan langkah = titik di ruangan bandara (aksi "bandara", langkah ke-) */
export const LANGKAH = ["QRコード", "入国審査[にゅうこくしんさ]", "手荷物[てにもつ]", "税関[ぜいかん]", "登録支援機関[とうろくしえんきかん]"];
const WARNA = { biru: "#2f6fc4", merah: "#d8453c", kuning: "#f0b92d", hijau: "#2f9464" };
const KOPER = [["biru", 1, "青い大きいスーツケースです。"], ["merah", 0, "赤い小さいスーツケースです。"], ["kuning", 1, "黄色い大きいスーツケースです。"], ["hijau", 0, "緑の小さいスーツケースです。"]];
/* perjalanan pulang: [gambar peta, jalannya di y %, dari x %, ke x %, ukuran mobil, kalimat pengantar, jawaban pemain] */
const JALAN = [["haneda", 92, 72, 34, 1.65, "シートベルトを締めてくださいね。", "はい、締めました。"], ["tokyotower", 96.6, 22, 60, 1.75, "左に見えるのが東京タワーですよ。", "わあ、本当にきれいですね。"], ["kerajaan", 53.3, 58, 90, .93, "日本でも、車は左側を走ります。", "インドネシアと同じですね。"]];
/* keliling kamar: [benda, ikon, label titik di kamar (pemain berjalan ke sana), kalimat Kak Nisa, jawaban pemain, catatan] */
const TUR = [
  ["鍵[かぎ]", "🔑", "", "出かけるときは、必ず鍵をかけてくださいね。", "はい、気をつけます。", "Kunci hilang? Segera kabari lembaga pendukung atau pengelola gedung (管理会社). Mengganti kunci bisa mahal."],
  ["ベッド", "🛏️", "Kasur", "シーツは、週に一回洗ってくださいね。", "はい、わかりました。", "Mesin cuci ada di pojok kanan kamar. Malam hari jangan mencuci terlalu larut supaya tidak mengganggu tetangga."],
  ["台所[だいどころ]", "🍳", "Dapur", "料理のあとは、必ず火を消してくださいね。", "はい、気をつけます。", "Minyak goreng bekas jangan dituang ke bak cuci: serap dengan kertas atau koran, lalu buang sebagai 燃えるゴミ."],
  ["ゴミ", "🗑️", "Tempat sampah","ゴミは分けて出します。燃えるゴミは月曜日と木曜日の朝です。", "はい、わかりました。", "Sampah dipilah: 燃えるゴミ (bisa dibakar), 燃えないゴミ (tidak bisa dibakar), 資源ゴミ (botol PET, kaleng, botol kaca). Buang pagi hari, biasanya sebelum jam 8, di ゴミ置き場 sesuai jadwal daerahmu."],
  ["ワイファイ", "📶", "", "ワイファイのパスワードは、ルーターの下に書いてあります。", "ありがとうございます。助かります。", "Kuota HP di Jepang mahal. Pakai Wi-Fi kamar untuk video call ke keluarga dan belajar."],
];
/* tujuan sesudah tiba: ke = scene tujuan (kosong = tetap di Sendagi) */
const KT = "shirose-dunia-tujuan";
const TUJUAN = {
  kerja: { ikon: "💼", nama: "Kerja SSW biasa", jp: "特定技能の仕事がしたいです。", jawab: "わかりました。特定技能の島へは、南の港から船で行きます。", ke: "pelabuhan", tombol: "⛵ Antar ke pelabuhan",
    info: "Pelabuhan Shirose ada di selatan, bisa juga didatangi naik bus. Di dermaganya ada 20 kapal, satu untuk tiap bidang SSW: naiki kapal bidangmu. Di pulaunya, gedung tengah (受付) membuka materi SSW 1 (特定技能1号) per bab, pintu 試験センター berisi latihan ujian keterampilan (技能評価試験), dan pojok 職場の会話 berisi kaiwa di tempat kerja." },
  belajar: { ikon: "📚", nama: "Belajar bahasa dulu", jp: "まず、日本語を勉強したいです。", jawab: "いいですね。白山のシロセ学校で勉強できますよ。", ke: "sekolah", tombol: "🏫 Antar ke sekolah",
    info: "Sekolah Shirose ada di Hakusan, bisa juga didatangi naik bus. Di aulanya ada ruang Hiragana・Katakana, N5 sampai N1, JFT, Kaiwa, dan Mensetsu (latihan wawancara kerja)." },
  hidup: { ikon: "🏠", nama: "Hidup sehari-hari dulu", jp: "まず、日本の生活に慣れたいです。", jawab: "いいですね。まず、近くのお店と病院を覚えましょう。", ke: "", tombol: "Mulai hidup di Jepang",
    info: "Kamu tetap di Sendagi. Yang perlu diingat:",
    tips: ["🏪 Shirose Mart (コンビニ) di kiri bawah Sendagi: makanan, minuman, bayar tagihan. Cek label 豚肉 (babi) dan アルコール.", "🏥 Klinik (診療所) di sebelah konbini. Bawa 在留カード dan kartu My Number (マイナ保険証) atau 資格確認書.", "🗑️ Buang sampah pagi hari di ゴミ置き場, sesuai jadwal 燃えるゴミ・燃えないゴミ・資源ゴミ.", "🚌 Halte bus di kiri Sendagi: ke sekolah, Ueno, Haneda, dan pelabuhan SSW.", "🙋 Ada masalah? Temui Kak Nisa di halaman Shirose House."] },
};

const koper = (w, besar) => `<svg viewBox="0 0 60 72" width="${besar ? 66 : 44}" aria-hidden="true"><path d="M20 14V4h20v10" fill="none" stroke="#3b3f52" stroke-width="4"/><rect x="5" y="13" width="50" height="50" rx="8" fill="${WARNA[w]}" stroke="#161b36" stroke-width="2.5"/><path d="M19 15v46M41 15v46" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><circle cx="15" cy="67" r="4" fill="#161b36"/><circle cx="45" cy="67" r="4" fill="#161b36"/></svg>`;
/* gambar mirip kode QR (tidak berisi data apa pun) */
const qr = (benih) => {
  let h = benih * 7919 + 13, kotak = ""; const N = 21, mata = (x, y) => (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { h = (h * 1103515245 + 12345) & 0x7fffffff; if (!mata(x, y) && (h >> 12) % 2) kotak += `M${x} ${y}h1v1h-1z`; }
  const m = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  return `<svg viewBox="-1 -1 23 23" aria-hidden="true"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><path fill-rule="evenodd" fill="#161b36" d="${kotak}${m(0, 0)}${m(14, 0)}${m(0, 14)}"/></svg>`;
};

const KS = "shirose-dunia-sinema", SINEMA = { 0: "qr", 1: "imigrasi", 3: "zeikan" };   // langkah → cutscene (dunia-sinema.js)
export function pasangBandara(DN, { root, W, esc, nama, suara, SCENES, gambar, occ, kar }) {
  let koperKu = 0, jam = 0;
  const titik = (n) => SCENES.bandara.titik.find(t => t.n === n);
  const langkah = () => { const n = +localStorage.getItem(K); return n >= 0 && n < 6 ? n : 0; };
  const kotak = (html, kelas = "") => { const el = root(); if (!el) return; clearInterval(jam); DN.tutupDlg(); W().dialog = "bandara"; W().jalur = null; el.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-bdr ${kelas}" id="dn-dlg">${html}</div>`); return document.getElementById("dn-dlg"); };
  const artinya = (a) => immerse() ? `<details class="dn-arti"><summary>Artinya</summary>${esc(a)}</details>` : `<p class="dn-arti">${esc(a)}</p>`;
  const kata = (jp, s, putar = 1) => { const [f, a] = SKRIP[jp], k = Suara.kunci(jp) + "-" + s; if (putar) Suara.putar(k, jp); return `<p class="dn-jp" lang="ja">「${furi(f)}」 <button class="dn-spk" onclick="DN.putar('${k}')" aria-label="Dengarkan lagi">🔊</button></p>${artinya(a)}`; };
  const tutup = `<button class="btn ghost" onclick="DN.tutupDlg()">Nanti dulu</button>`;
  const salah = (jp, s) => { window.Musik?.sfx("salah"); const p = document.getElementById("dn-bdr-p"); if (p) p.innerHTML = kata(jp, s); };
  const pesan = `<div id="dn-bdr-p" role="status"></div>`;

  /* percakapan: petugas berbicara, pemain memilih jawaban; jawaban keliru membuat petugas bertanya lagi */
  function cakap(judul, s, baris, lalu, catatan) {
    const [jp, ...pilihan] = baris[0], d = kotak(`<b>${judul === "shien" ? "Kak Nisa" : judul}</b>${kata(jp, s)}${catatan ? `<p><small>${esc(catatan)}</small></p>` : ""}${pesan}<div class="dn-jwb">${acak(pilihan).map(j => { const [t, benar = 1] = [].concat(j); return `<button class="btn" data-b="${benar}" data-t="${t}" lang="ja">${furi(SKRIP[t][0])}</button>`; }).join("")}</div>`);
    d.querySelectorAll(".dn-jwb .btn").forEach(b => { b.onclick = () => {
      if (b.dataset.b === "0") { b.disabled = true; salah("すみません、もう一度お願いします。", s); return; }
      window.Musik?.sfx("benar"); d.querySelectorAll(".btn").forEach(x => { x.disabled = true; });
      let sudah = 0; const maju = () => { if (sudah++ || !d.isConnected) return; baris.length > 1 ? cakap(judul, s, baris.slice(1), lalu) : lalu(); };
      Suara.putar(Suara.kunci(b.dataset.t) + "-" + suara(), b.dataset.t, maju); setTimeout(maju, Suara.aktif() ? 3500 : 300);
    }; });
  }
  /* pilih kode QR yang diminta, lalu tempelkan tepat di pemindai */
  function kodeQR(mau, tanya, s, lalu) {
    const kartu = acak([["入国審査[にゅうこくしんさ]", 3], ["税関[ぜいかん]", 8], ["搭乗券[とうじょうけん]", 21]]);
    const d = kotak(`<b>Kode QR</b>${kata(tanya, s)}<p>Layar HP-mu punya tiga kode. Pilih yang diminta.</p>${pesan}<div class="dn-qr3">${kartu.map(([n, b]) => `<button type="button" data-n="${n}" aria-label="Kode ${n.replace(/\[.*/, "")}">${qr(b)}<b lang="ja">${furi(n)}</b></button>`).join("")}</div>${tutup}`);
    d.querySelectorAll(".dn-qr3 button").forEach((b, i) => { b.onclick = () => {
      if (!b.dataset.n.startsWith(mau)) { b.disabled = true; salah("それは違うコードです。もう一度見てください。", "w"); return; }
      window.Musik?.sfx("pilih"); let x = 0, arah = 1, laju = 2.1;
      const p = kotak(`<b>Tempelkan di pemindai</b><p>Tekan saat kodenya tepat di dalam bingkai hijau.</p><div class="dn-pindai"><i></i><span>${qr(kartu[i][1])}</span></div><p id="dn-bdr-p" role="status"></p><button class="btn" lang="ja">かざす</button> ${tutup}`), kode = p.querySelector("span");
      jam = setInterval(() => { if (!p.isConnected) return clearInterval(jam); x += arah * laju; if (x > 100 || x < 0) { arah = -arah; x = Math.max(0, Math.min(100, x)); } kode.style.left = x + "%"; }, 33);
      p.querySelector(".btn").onclick = () => {
        if (Math.abs(x - 50) > 15) { laju = Math.max(.9, laju * .75); window.Musik?.sfx("salah"); p.querySelector("#dn-bdr-p").textContent = "Belum pas. Kodenya kupelankan, coba lagi."; return; }
        clearInterval(jam); kode.style.left = "50%"; p.querySelector(".dn-pindai").classList.add("kena"); window.Musik?.sfx("lulus"); p.querySelector(".btn").disabled = true; setTimeout(() => p.isConnected && lalu(), 800);
      };
    }; });
  }
  const selesai = (n, html) => { localStorage.setItem(K, Math.max(n, langkah())); tanda(); kotak(`${html}<button class="btn" onclick="DN.tutupDlg()">Lanjut: <span lang="ja">${furi(LANGKAH[n])}</span></button>`); };

  const MAIN = [
    () => kodeQR("入国審査", "入国審査のＱＲコードを見せてください。", "w", () => selesai(1, `<b>QR diterima</b>${kata("はい、確認できました。ありがとうございます。", "w")}`)),
    () => cakap("Petugas imigrasi", "c", [["パスポートをお願いします。", "はい、どうぞ。", ["五時に起きます。", 0]], ["日本に来た目的は何ですか？", "働くために来ました。", "勉強するために来ました。", ["昨日、カレーを食べました。", 0]], ["どのくらい日本にいますか？", "五年の予定です。", "一年の予定です。", ["五時に起きます。", 0]]], () => {
      const d = kotak(`<b>Sidik jari</b>${kata("人差し指をここに置いてください。", "c")}<p>Tahan jarimu di kaca sampai penuh.</p><button type="button" class="dn-jari" aria-label="Tahan untuk memindai sidik jari"><svg viewBox="0 0 60 70" aria-hidden="true"><path d="M30 8c-14 0-22 10-22 24v12M30 8c14 0 22 10 22 24v16M30 17c-9 0-14 7-14 16v20M30 17c9 0 14 7 14 16v24M30 26c-4 0-6 3-6 8v26M30 26c4 0 6 3 6 8v26M30 36v26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>`), b = d.querySelector(".dn-jari");
      let isi = 0, tahan = false;
      const beres = () => { clearInterval(jam); window.Musik?.sfx("lulus"); selesai(2, `<b>Selesai!</b>${kata("はい、けっこうです。こちらが在留カードです。なくさないでくださいね。", "c")}
        <div class="dn-krt"><b lang="ja">在留カード</b><small>みほん · contoh</small><dl><dt lang="ja">${furi("氏名[しめい]")}</dt><dd>${esc(nama())}</dd><dt lang="ja">${furi("国籍[こくせき]")}</dt><dd lang="ja">インドネシア</dd><dt lang="ja">${furi("在留資格[ざいりゅうしかく]")}</dt><dd lang="ja">${furi("特定技能[とくていぎのう]１号[ごう]")}</dd></dl></div>`); };
      b.onpointerdown = (e) => { e.preventDefault(); tahan = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { tahan = false; }; b.oncontextmenu = (e) => e.preventDefault();
      b.onclick = (e) => { if (e.detail === 0) beres(); };   // papan ketik & pembaca layar: cukup tekan sekali
      jam = setInterval(() => { if (!b.isConnected) return clearInterval(jam); isi = Math.max(0, Math.min(100, isi + (tahan ? 3.4 : -5))); b.style.setProperty("--isi", isi + "%"); if (isi >= 100) beres(); }, 50);
    }),
    () => {
      koperKu = Math.floor(Math.random() * 4); const [w, besar, jp] = KOPER[koperKu], semua = acak([...KOPER.map(([a, b]) => [a, b]), ...KOPER.map(([a, b]) => [a, 1 - b])]);
      const d = kotak(`<b>Pengambilan bagasi</b>${kata("荷物が出てきました。どれがあなたのですか？", "w", 0)}<p>Kopermu:</p>${kata(jp, "w", 0)}${pesan}<div class="dn-bgs"><div>${[...semua, ...semua].map(([a, b]) => `<button type="button" data-k="${a}${b}" aria-label="Koper ${a} ${b ? "besar" : "kecil"}">${koper(a, b)}</button>`).join("")}</div></div>${tutup}`);
      Suara.putarUrut(["荷物が出てきました。どれがあなたのですか？", jp].map(t => Suara.kunci(t) + "-w"), ["荷物が出てきました。どれがあなたのですか？", jp]);
      d.querySelectorAll(".dn-bgs button").forEach(b => { b.onclick = () => { if (b.dataset.k !== w + besar) { salah("それは他のお客様の荷物です。", "w"); return; } window.Musik?.sfx("koper"); selesai(3, `<b>Ketemu!</b><div class="dn-dapat">${koper(w, 1)}</div>${kata("見つかってよかったですね。", "w")}`); }; });
    },
    () => kodeQR("税関", "何か申告するものはありますか？", "c", () => cakap("Petugas bea cukai", "c", [["何か申告するものはありますか？", "いいえ、ありません。", "はい、友達へのお土産です。", ["五時に起きます。", 0]]], () => {
      const barang = acak([["👕", "服[ふく]", 0], ["🍫", "チョコレート", 0], ["🥩", "お肉[にく]", 1], ["📚", "本[ほん]", 0], ["🧴", "シャンプー", 0], ["👟", "靴[くつ]", 0]]);
      const d = kotak(`<b>Periksa koper</b>${kata("かばんの中を見せてください。", "c")}<p>Satu barang tidak boleh masuk ke Jepang. Yang mana?</p>${pesan}<div class="dn-isi">${barang.map(([g, n, x]) => `<button type="button" data-x="${x}"><i aria-hidden="true">${g}</i><span lang="ja">${furi(n)}</span></button>`).join("")}</div>`);
      d.querySelectorAll(".dn-isi button").forEach(b => { b.onclick = () => { if (b.dataset.x === "0") { b.disabled = true; window.Musik?.sfx("salah"); return; } window.Musik?.sfx("lulus"); kotak(`<b>Benar, daging</b>${kata("お肉は日本に持ち込めません。", "c")}<p>Daging dan olahannya, termasuk rendang dan sosis, tidak boleh dibawa masuk tanpa sertifikat karantina.</p><button class="btn" lang="ja">わかりました。</button>`).querySelector(".btn:last-child").onclick = () => selesai(4, `<b lang="ja">日本へようこそ！</b>${kata("はい、どうぞお通りください。日本へようこそ。", "c")}`); }; });
    })),
    () => cakap("shien", "w", [["はじめまして。登録支援機関の者です。お待ちしていました。", "はじめまして。これからよろしくお願いします。", ["昨日、カレーを食べました。", 0]], ["長旅でお疲れでしょう。荷物を持ちましょうか？", "ありがとうございます。お願いします。", "大丈夫です。自分で持ちます。"], ["車を用意しました。千駄木のアパートまで一緒に行きましょう。", "はい、お願いします。"]], () => { localStorage.setItem(K, 5); DN.tutupDlg(); naik(0); }),
  ];

  /* mobil melaju di atas peta aslinya; peta yang bergeser, mobil tetap di tengah layar */
  function naik(n) {
    const el = root(); if (!el) return; document.querySelector(".dn-naik")?.remove();
    if (n >= JALAN.length) { sampai(); return; }
    const [peta, y, dari, ke, s, jp, jawab] = JALAN[n], mobil = "mobil-nasi-" + (ke > dari ? "e" : "w"), lw = tempat(mobil, 0, 0, s).w, lebar = Math.max(innerWidth * 2, innerHeight * 3.2), tinggi = lebar * 9 / 16; W().dialog = "naik";
    el.insertAdjacentHTML("beforeend", `<div class="dn-naik" role="dialog" aria-label="Naik mobil ke Sendagi"><div class="dn-naik-p" style="width:${lebar}px;height:${tinggi}px;background-image:url('${gambar(peta)}')"><img src="./assets/dunia/kendaraan/${mobil}-${gambar(peta).includes("malam") ? "malam" : "siang"}.webp?v=20261233a" alt="" style="width:${lw}%"></div><div class="dn-dlg dn-bdr" id="dn-dlg"><b>Kak Nisa</b>${kata(jp, "w")}<div class="dn-jwb"><button class="btn" lang="ja">${furi(SKRIP[jawab][0])}</button></div></div></div>`);
    const p = el.querySelector(".dn-naik-p"), m = p.querySelector("img"), pas = (x) => `translate(${innerWidth / 2 - x / 100 * lebar}px,${Math.min(0, Math.max(innerHeight - tinggi, innerHeight * .68 - y / 100 * tinggi))}px)`;
    const jejak = (x) => { const t = tempat(mobil, x, y, s); return { left: t.x + "%", top: t.y + "%" }; }, o = { duration: 9000, easing: "ease-in-out", fill: "forwards" };
    p.animate([{ transform: pas(dari) }, { transform: pas(ke) }], o); m.animate([jejak(dari), jejak(ke)], o); window.Musik?.sfx("taksi");
    el.querySelector(".dn-naik .btn").onclick = (e) => { e.target.closest("button").disabled = true; let sudah = 0; const maju = () => { if (!sudah++ && p.isConnected) naik(n + 1); }; Suara.putar(Suara.kunci(jawab) + "-" + suara(), jawab, maju); setTimeout(maju, 3200); };
  }
  function sampai() {
    document.querySelector(".dn-naik")?.remove(); localStorage.setItem(K, 0); window.__duniaScene = null; DN.pergi("kamar");
    const tunggu = setInterval(() => { if (!W()) return clearInterval(tunggu); if (document.querySelector(".dn-muat")) return; clearInterval(tunggu);
      cakap("shien", "w", [["着きました。ここがシロセハウスです。", "お世話になります。"], ["靴はここで脱いでください。", "はい、わかりました。"], ["これが鍵です。今日からここがあなたの家ですよ。", "ありがとうございます。お願いします。"], ["今日はゆっくり休んでください。明日、市役所に行きましょう。", "はい、お願いします。"]], () => { DN.ucap("tadaima"); window.Musik?.sfx("lulus"); tur(new Set()); });
    }, 200);
  }

  /* keliling kamar bersama Kak Nisa: tiap benda diketuk, pemain berjalan ke sana (kalau ada titiknya) dan Kak Nisa menjelaskan aturannya */
  function tur(dilihat) {
    const d = kotak(`<div class="dn-dapat" aria-hidden="true">🔑</div><b lang="ja">ただいま！</b><p>Selamat datang di kamarmu di Sendagi, Tokyo. Kak Nisa mengajakmu keliling kamar: ketuk tiap benda.</p>
      <div class="dn-jwb">${TUR.map(([n, g], i) => `<button class="btn${dilihat.has(i) ? " ghost" : ""}" data-i="${i}"><span lang="ja">${g} ${furi(n)}</span>${dilihat.has(i) ? " ✓" : ""}</button>`).join("")}</div>
      ${dilihat.size === TUR.length ? `<button class="btn" data-lanjut="1">Lanjut →</button>` : `<button class="btn ghost" data-lanjut="1">Lewati</button>`}`);
    d.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      const i = +b.dataset.i, [, , ke, jp, jawab, catatan] = TUR[i], t = ke && SCENES.kamar.titik.find(z => z.label === ke);
      cakap("shien", "w", [[jp, jawab]], () => tur(dilihat.add(i)), catatan);
      if (t) W().jalanKe(t.x, t.y);
    }; });
    d.querySelector("[data-lanjut]").onclick = () => pilihTujuan();
  }
  /* sesudah keliling: pemain memilih tujuan; tiap pilihan membawanya ke tempat yang nyata */
  function pilihTujuan() {
    kotak(`<b>Kak Nisa</b>${kata("これから、何をしたいですか？", "w")}<div class="dn-jwb">${Object.entries(TUJUAN).map(([k, t]) => `<button class="btn" onclick="DN.tujuanPilih('${k}')"><span lang="ja">${furi(SKRIP[t.jp][0])}</span><small>${t.ikon} ${esc(t.nama)}</small></button>`).join("")}</div>${tutup}`);
  }
  const jelas = (t) => `<p>${esc(t.info)}</p>${t.tips ? `<ul class="dn-tips">${t.tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}`;
  const pergiKe = (k) => TUJUAN[k].ke ? `<button class="btn" onclick="DN.tujuanKe('${k}')">${TUJUAN[k].tombol}</button>` : `<button class="btn" onclick="DN.tutupDlg()">${TUJUAN[k].tombol}</button>`;

  /* petunjuk langkah berikutnya: panah di atas titiknya + keterangan kecil */
  function tanda() {
    document.querySelector(".dn-misi")?.remove(); document.querySelector(".dn-panah")?.remove();
    if (W()?.scene !== "bandara") return; const n = Math.min(4, langkah()), t = titik(n);
    root().insertAdjacentHTML("beforeend", `<button type="button" class="dn-misi" onclick="DN.keLangkah()"><small>Baru tiba ${n + 1}/5</small><b lang="ja">${furi(LANGKAH[n])}</b></button>`);
    document.getElementById("dn-stage")?.insertAdjacentHTML("beforeend", `<span class="dn-panah" style="left:${t.x}%;top:${t.y}%" aria-hidden="true">▼</span>`);
  }
  Object.assign(DN, {
    bandara(n) {
      const l = langkah(); if (n > l) { kotak(`<b lang="ja">${furi(LANGKAH[l])}</b><p>Selesaikan dulu langkah ini, baru ke <span lang="ja">${furi(LANGKAH[n])}</span>.</p><button class="btn" onclick="DN.keLangkah()">🚶 Jalan ke sana</button> ${tutup}`); return; }
      // cutscene di lobi asli sebelum langkahnya dimainkan; sekali per kedatangan (diulang lewat "baru tiba" di Haneda)
      const id = SINEMA[n], sudah = (localStorage.getItem(KS) || "").split(",");
      if (!id || sudah.includes(id) || DN.sinemaJalan) { MAIN[n](); return; }
      DN.tutupDlg(); DN.sinemaJalan = 1;
      import("./dunia-sinema.js?v=20261236b").then(m => m.putar(id, { bg: gambar("bandara"), occ: occ?.("bandara"), kar: kar?.(), suara: suara(), nama: esc(nama()), qr }))
        .then(ok => { if (ok) localStorage.setItem(KS, [...sudah, id].join(",")); }, () => {}).finally(() => { DN.sinemaJalan = 0; MAIN[n](); });
    },
    keLangkah() { DN.tutupDlg(); const t = titik(Math.min(4, langkah())); W().jalanKe(t.x, t.y); },
    baruTiba() { document.querySelector(".dn-tawar")?.remove(); localStorage.setItem(K, 0); localStorage.removeItem(KS); window.__duniaScene = null; DN.pergi("bandara"); },
    tujuanPilih(k) {
      const t = TUJUAN[k]; if (!t) return; localStorage.setItem(KT, k); window.Musik?.sfx("benar");
      kotak(`<b>Kak Nisa</b><p class="dn-aku" lang="ja">${furi(SKRIP[t.jp][0])}</p>${kata(t.jawab, "w", 0)}${jelas(t)}${pergiKe(k)} ${t.ke ? tutup : ""}`);
      Suara.putarUrut([Suara.kunci(t.jp) + "-" + suara(), Suara.kunci(t.jawab) + "-w"], [t.jp, t.jawab]);
    },
    tujuanKe(k) {
      const ke = TUJUAN[k]?.ke; DN.tutupDlg(); if (!ke) return; window.__duniaScene = null; DN.pergi(ke);
      if (k === "kerja") (window.toast || (() => {}))("⛵ Pilih kapal bidangmu, lalu ketuk gedung di pulaunya.");
    },
    /* Kak Nisa di halaman: mengingatkan tujuan pemain dan menawarkan ganti */
    tujuan() {
      const k = localStorage.getItem(KT), t = TUJUAN[k]; if (!t) { pilihTujuan(); return; }
      kotak(`<b>Kak Nisa</b>${kata("目標を覚えていますか？", "w")}<p>Tujuanmu: <b>${t.ikon} ${esc(t.nama)}</b></p>${jelas(t)}${pergiKe(k)} <button class="btn ghost" onclick="DN.tujuanUbah()">🔄 Ganti tujuan</button> ${t.ke ? tutup : ""}`);
    },
    tujuanUbah() { pilihTujuan(); },
  });
  /** sekali saja untuk pemain baru: mulai dari bandara atau langsung ke kota */
  const tawarkan = () => {
    if (localStorage.getItem(K + "-tawar") || !root()) return; localStorage.setItem(K + "-tawar", "1");
    root().insertAdjacentHTML("beforeend", `<div class="dn-tawar" role="status"><b>✈️ Rasakan hari pertama di Jepang</b><p>Turun di Bandara Haneda, lewati imigrasi, lalu dijemput ke kamarmu di Sendagi.</p><button class="btn" onclick="DN.baruTiba()">Mulai dari bandara</button> <button class="btn ghost" onclick="this.closest('.dn-tawar').remove()">Nanti saja</button></div>`);
  };
  return { tanda, tawarkan };
}
