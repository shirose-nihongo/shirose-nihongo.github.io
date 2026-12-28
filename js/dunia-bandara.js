/* DUNIA — baru tiba di Jepang: kode QR → imigrasi → bagasi → bea cukai → dijemput lembaga pendukung (登録支援機関) → naik mobil ke kamar di Sendagi.
 * Tiap langkah = percakapan bersuara + satu permainan kecil. Kemajuan disimpan di perangkat; bisa diulang dari Kedatangan di Haneda. */
import { SKRIP } from "./dunia-cakap.js?v=20261234a";
import { furi } from "./dunia-label.js?v=20261241a";
import { immerse } from "./dunia-hidup.js?v=20261228rt1";
import { tempat } from "./dunia-kendaraan.js?v=20261233d";
import * as Suara from "./dunia-suara.js?v=20261228rt1";

const K = "shirose-dunia-tiba", acak = (a) => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
/* urutan langkah = titik di ruangan bandara (aksi "bandara", langkah ke-) */
export const LANGKAH = ["QRコード", "入国審査[にゅうこくしんさ]", "手荷物[てにもつ]", "税関[ぜいかん]", "登録支援機関[とうろくしえんきかん]"];
const WARNA = { biru: "#2f6fc4", merah: "#d8453c", kuning: "#f0b92d", hijau: "#2f9464" };
const KOPER = [["biru", 1, "青い大きいスーツケースです。"], ["merah", 0, "赤い小さいスーツケースです。"], ["kuning", 1, "黄色い大きいスーツケースです。"], ["hijau", 0, "緑の小さいスーツケースです。"]];
/* perjalanan pulang & tur pengenalan kota (2D Illustrated Map Cutscene non-3D menggunakan gambar peta asli):
 * tiap slide punya gambar peta asli, pin/overlay informasi, kalimat Kak Nisa, dan jawaban pemain */
const K_SELESAI = "shirose-dunia-tiba-selesai";
const CS_SLIDES = [
  {
    peta: "haneda",
    judul: "✈️ 1. Berangkat dari Bandara Haneda",
    sub: "羽田空港 → 東京・千駄木 (TSK 登録支援機関)",
    jp: "シートベルトを締めてくださいね。",
    jawab: "はい、締めました。",
    badge: "Mulai Perjalanan",
    pins: [
      { x: 72, y: 78, ico: "✈️", lbl: "Bandara Haneda", c: "#0284c7" },
      { x: 30, y: 82, ico: "🚗", lbl: "Mobil TSK menuju Tokyo", c: "#16a34a" },
    ],
    rute: "M 72 78 Q 52 68 30 82",
    tips: [
      "Kak Nisa (TSK / 登録支援機関) menjemputmu dari Bandara Haneda langsung ke tempat tinggalmu di Sendagi.",
      "Jangan lupa selalu pakai sabuk pengaman (シートベルト), termasuk di kursi belakang."
    ]
  },
  {
    peta: "tokyotower",
    judul: "🗼 2. Melewati Ikon Tokyo",
    sub: "東京タワー・都心の景色",
    jp: "左に見えるのが東京タワーですよ。",
    jawab: "わあ、本当にきれいですね。",
    badge: "Perjalanan ke Tokyo",
    pins: [
      { x: 50, y: 34, ico: "🗼", lbl: "Tokyo Tower", c: "#e11d48" },
      { x: 24, y: 82, ico: "🚗", lbl: "Dari Haneda", c: "#0284c7" },
      { x: 76, y: 82, ico: "🏠", lbl: "Ke Sendagi", c: "#16a34a" },
    ],
    rute: "M 24 82 Q 50 72 76 82",
    tips: [
      "Di Jepang, mobil melaju di jalur KIRI — sama seperti di Indonesia.",
      "Tokyo Tower juga bisa kamu kunjungi nanti kapan saja lewat Halte Bus di Sendagi."
    ]
  },
  {
    peta: "kerajaan",
    judul: "🏠 3. Selamat Datang di Shirose Sendagi!",
    sub: "千駄木 — Kota tempat tinggal & pusat aktivitas harianmu",
    jp: "ここが千駄木です。便利なお店がたくさんありますよ。",
    jawab: "わあ、いろんな場所がありますね。",
    badge: "Peta Utama Sendagi",
    pins: [
      { x: 67, y: 50, ico: "🏠", lbl: "Shirose House", c: "#16a34a" },
      { x: 18, y: 82, ico: "🏪", lbl: "Shirose Mart", c: "#0284c7" },
      { x: 31, y: 82, ico: "🏥", lbl: "Klinik", c: "#dc2626" },
      { x: 7,  y: 73, ico: "🚌", lbl: "Halte Bus", c: "#d97706" },
      { x: 27, y: 54, ico: "🏫", lbl: "Akademi", c: "#4f46e5" },
      { x: 45, y: 52, ico: "👕", lbl: "Toko Baju", c: "#db2777" },
      { x: 56, y: 22, ico: "📚", lbl: "Perpustakaan", c: "#0d9488" },
      { x: 31, y: 37, ico: "⛩️", lbl: "Kuil Hafalan", c: "#b45309" },
      { x: 56, y: 76, ico: "☕", lbl: "Kafe Cerita", c: "#7c2d12" },
      { x: 93, y: 50, ico: "🎮", lbl: "Bar Shirose", c: "#7c3aed" },
    ],
    rute: "",
    tips: [
      "🏠 Shirose House: kamarmu & tempat Kak Nisa (TSK) standby.",
      "🏪 Shirose Mart (konbini) & 🏥 Klinik ada di kiri bawah — cek label 豚肉 & bawa 在留カード.",
      "📚 Perpustakaan, ⛩️ Kuil Hafalan, 🏫 Akademi, ☕ Kafe Cerita, 📝 Juku・Ujian, dan 🎮 Bar Shirose semuanya ada di satu peta ini!"
    ]
  },
  {
    peta: "nezu",
    judul: "🚇 4. Akses Kereta: Jalur Chiyoda Line",
    sub: "千駄木 → 根津 → 湯島 → 新御茶ノ水 → 大手町・東京",
    jp: "駅のそばから、電車でいろんな町へ行けますよ。",
    jawab: "分かりました。便利ですね。",
    badge: "Akses Kereta & Taman",
    pins: [
      { x: 14, y: 56, ico: "🚇", lbl: "千駄木 Sendagi", c: "#059669" },
      { x: 32, y: 56, ico: "🚇", lbl: "根津 Nezu", c: "#059669" },
      { x: 50, y: 56, ico: "🚇", lbl: "湯島 Yushima", c: "#059669" },
      { x: 68, y: 56, ico: "🚇", lbl: "新御茶ノ水", c: "#059669" },
      { x: 86, y: 56, ico: "🏢", lbl: "大手町・東京", c: "#1d4ed8" },
      { x: 38, y: 24, ico: "🌳", lbl: "須藤公園 Sudou Kouen", c: "#16a34a" },
    ],
    rute: "M 14 56 L 86 56",
    tips: [
      "Jalan ke kanan (samping Bar Shirose) dari Sendagi langsung tembus ke Nezu 根津.",
      "Jalur bawah tanah Chiyoda Line menghubungkan 5 stasiun besar sampai pusat bisnis Otemachi・Tokyo.",
      "Di sisi utara Sendagi ada taman asri Sudou Kouen (須藤公園) buat jalan santai."
    ]
  },
  {
    peta: "ueno",
    judul: "🚌 5. Semua Kota & Pulau yang Bisa Dikunjungi",
    sub: "Dari Halte Bus Sendagi → 9 Tujuan Utama di Jepang",
    jp: "バスに乗れば、学校や観光地、特定技能の島にも行けますよ。",
    jawab: "たくさん行けますね。楽しみです！",
    badge: "Daftar Kota & Akses",
    pins: [
      { x: 20, y: 28, ico: "🏫", lbl: "Sekolah Shirose", c: "#4f46e5" },
      { x: 50, y: 24, ico: "🌸", lbl: "Taman Ueno", c: "#ec4899" },
      { x: 80, y: 28, ico: "🏮", lbl: "Asakusa", c: "#dc2626" },
      { x: 18, y: 54, ico: "🎮", lbl: "Akihabara", c: "#7c3aed" },
      { x: 50, y: 52, ico: "🗼", lbl: "Tokyo Tower", c: "#e11d48" },
      { x: 82, y: 54, ico: "✈️", lbl: "Haneda", c: "#0284c7" },
      { x: 22, y: 78, ico: "🚦", lbl: "Shibuya", c: "#d97706" },
      { x: 50, y: 80, ico: "🌃", lbl: "Shinjuku", c: "#0f766e" },
      { x: 80, y: 78, ico: "⛵", lbl: "Pelabuhan (20 Pulau SSW)", c: "#1d4ed8" },
    ],
    rute: "",
    tips: [
      "🏫 Sekolah Shirose (Hakusan): tempat belajar Kana, N5–N1, JFT, Kaiwa & Mensetsu.",
      "⛵ Pelabuhan: ada 20 kapal menuju 20 pulau bidang kerja SSW (特定技能1号).",
      "🌸 Ueno, Asakusa, Akihabara, Tokyo Tower, Shibuya, Shinjuku & Haneda semua bisa diakses dari Halte Bus di kiri Sendagi."
    ]
  }
];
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

export function pasangBandara(DN, { root, W, esc, nama, suara, SCENES, gambar }) {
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

  /* 2D Illustrated Map Cutscene (non-3D): memakai gambar peta asli dengan pin berwarna, jalur animasi, & penjelasan Kak Nisa */
  const pastikanCssCs = () => {
    if (document.getElementById("dn-cs-css")) return;
    const st = document.createElement("style"); st.id = "dn-cs-css";
    st.textContent = `
      .dn-cs{position:fixed;inset:0;z-index:260;background:#090d16;display:flex;flex-direction:column;align-items:stretch;justify-content:stretch;padding:0;margin:0;color:#fff;overflow:hidden;width:100vw;height:100dvh;}
      .dn-cs-card{width:100%;height:100%;display:flex;flex-direction:column;background:#111827;border:0;border-radius:0;overflow:hidden;box-shadow:none;}
      .dn-cs-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;padding:10px 14px;background:rgba(15,23,42,.96);border-bottom:1px solid rgba(148,163,184,.2);flex:none;}
      .dn-cs-head h3{margin:0;font-size:clamp(15px,2.8vw,19px);font-weight:800;color:#fff;}
      .dn-cs-head small{color:#94a3b8;font-size:12px;display:block;}
      .dn-cs-badge{font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(245,158,11,.2);color:#fcd34d;border:1px solid rgba(245,158,11,.45);}
      .dn-cs-map{position:relative;width:100%;flex:1 1 auto;min-height:42dvh;background:#0f172a;overflow:hidden;}
      .dn-cs-map img.bg{width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.86) saturate(1.12);animation:dnCsPan 16s ease-in-out infinite alternate;}
      @keyframes dnCsPan{from{transform:scale(1.16) translate(-1%,0)}to{transform:scale(1.26) translate(1%,-1%)}}
      .dn-cs-map svg.ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}
      .dn-cs-route{fill:none;stroke:#fde047;stroke-width:1.1;stroke-dasharray:2.4 1.6;stroke-linecap:round;animation:dnCsDash 1.4s linear infinite;}
      @keyframes dnCsDash{to{stroke-dashoffset:-8}}
      .dn-cs-pin{position:absolute;transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;color:#fff;font-size:clamp(10.5px,2.4vw,13px);font-weight:800;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.55);border:1.5px solid rgba(255,255,255,.9);animation:dnCsPop .45s cubic-bezier(.2,.9,.3,1.3) both;}
      @keyframes dnCsPop{from{transform:translate(-50%,-35%) scale(.5);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}
      .dn-cs-body{padding:12px 14px calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;background:#111827;flex:none;max-height:46dvh;overflow-y:auto;}
      .dn-cs-nisa{background:rgba(30,41,59,.88);border:1px solid rgba(148,163,184,.25);border-left:4px solid #f472b6;border-radius:12px;padding:9px 12px;}
      .dn-cs-nisa b{color:#f9a8d4;font-size:13px;}
      .dn-cs-tips{margin:0;padding-left:18px;font-size:12.5px;color:#cbd5e1;line-height:1.5;display:grid;gap:3px;}
      .dn-cs-foot{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;}
      .dn-cs-dots{display:flex;gap:6px;align-items:center;}
      .dn-cs-dots i{width:9px;height:9px;border-radius:999px;background:#475569;display:block;transition:all .2s;}
      .dn-cs-dots i.on{width:24px;background:#f472b6;}
      @media (min-width:900px){
        .dn-cs{padding:16px;align-items:center;justify-content:center;background:radial-gradient(ellipse at top,#1e293b,#090d16);}
        .dn-cs-card{width:min(1040px,100%);height:auto;max-height:94dvh;border-radius:20px;border:1.5px solid rgba(148,163,184,.3);box-shadow:0 24px 60px rgba(0,0,0,.65);}
        .dn-cs-map{min-height:0;aspect-ratio:16/9;max-height:56dvh;}
      }
    `;
    document.head.appendChild(st);
  };

  function naik(n) {
    const el = root(); if (!el) return;
    document.querySelector(".dn-cs")?.remove();
    document.querySelector(".dn-naik")?.remove();
    if (n >= CS_SLIDES.length) { sampai(); return; }
    pastikanCssCs();
    const sl = CS_SLIDES[n];
    W().dialog = "naik";
    const bgUrl = gambar(sl.peta);
    const pinsHtml = (sl.pins || []).map((p, i) =>
      `<span class="dn-cs-pin" style="left:${p.x}%;top:${p.y}%;background:${p.c};animation-delay:${i * 70}ms;"><span>${p.ico}</span><span>${esc(p.lbl)}</span></span>`
    ).join("");
    const routeHtml = sl.rute ? `<svg class="ov" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="dn-cs-route" d="${sl.rute}"/></svg>` : "";
    const dotsHtml = CS_SLIDES.map((_, i) => `<i class="${i === n ? "on" : ""}"></i>`).join("");
    const jpHtml = SKRIP[sl.jp] ? kata(sl.jp, "w") : `<p class="dn-jp" lang="ja">「${esc(sl.jp)}」</p>`;
    const jwbTxt = SKRIP[sl.jawab] ? furi(SKRIP[sl.jawab][0]) : esc(sl.jawab);
    const isLast = n === CS_SLIDES.length - 1;
    el.insertAdjacentHTML("beforeend", `
      <div class="dn-cs" role="dialog" aria-label="Pengenalan Kota bersama Kak Nisa">
        <div class="dn-cs-card">
          <div class="dn-cs-head">
            <div><h3>${esc(sl.judul)}</h3><small>${esc(sl.sub)}</small></div>
            <span class="dn-cs-badge">${esc(sl.badge)} · ${n + 1}/${CS_SLIDES.length}</span>
          </div>
          <div class="dn-cs-map">
            <img class="bg" src="${bgUrl}" alt="${esc(sl.judul)}"/>
            ${routeHtml}
            ${pinsHtml}
          </div>
          <div class="dn-cs-body">
            <div class="dn-cs-nisa">
              <b>👩 Kak Nisa (TSK · 登録支援機関)</b>
              ${jpHtml}
            </div>
            <ul class="dn-cs-tips">${(sl.tips || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
            <div class="dn-cs-foot">
              <div class="dn-cs-dots">${dotsHtml}</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${n > 0 ? `<button type="button" class="btn ghost sm" id="dn-cs-prev">← Sebelumnya</button>` : `<button type="button" class="btn ghost sm" id="dn-cs-skip">Lewati ke Sendagi</button>`}
                <button type="button" class="btn" id="dn-cs-next" lang="ja">${isLast ? "🏠 Turun di Sendagi bersama Kak Nisa →" : jwbTxt + " →"}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);
    document.getElementById("dn-cs-prev")?.addEventListener("click", () => naik(n - 1));
    document.getElementById("dn-cs-skip")?.addEventListener("click", () => sampai());
    document.getElementById("dn-cs-next")?.addEventListener("click", (e) => {
      e.target.closest("button").disabled = true;
      window.Musik?.sfx("pilih");
      naik(n + 1);
    });
  }
  function sampai() {
    document.querySelector(".dn-cs")?.remove();
    document.querySelector(".dn-naik")?.remove();
    localStorage.setItem(K, 0);
    localStorage.setItem(K_SELESAI, "1");
    window.__duniaScene = null;
    DN.pergi("kerajaan");
    const tunggu = setInterval(() => {
      if (!W()) return clearInterval(tunggu);
      if (document.querySelector(".dn-muat")) return;
      clearInterval(tunggu);
      kotak(`<b>👩 Kak Nisa (TSK · 登録支援機関)</b>
        <p>Kita sudah sampai di <b>Shirose Sendagi</b>! Kamu sekarang berada tepat di depan <b>Shirose House</b>.</p>
        <p>Mau langsung masuk ke kamarmu untuk keliling kamar bareng Kak Nisa, atau jalan-jalan dulu di Sendagi?</p>
        <div class="dn-jwb">
          <button type="button" class="btn" id="dn-sg-kamar">🏠 Masuk Shirose House (Keliling Kamar)</button>
          <button type="button" class="btn ghost" id="dn-sg-tur">🗺️ Lihat Ulang Tur Peta &amp; Kota</button>
          <button type="button" class="btn ghost" onclick="DN.tutupDlg()">🚶 Jalan-jalan di Sendagi dulu</button>
        </div>`);
      document.getElementById("dn-sg-kamar")?.addEventListener("click", () => {
        DN.tutupDlg();
        window.__duniaScene = null;
        DN.pergi("kamar");
        const t2 = setInterval(() => {
          if (!W()) return clearInterval(t2);
          if (document.querySelector(".dn-muat")) return;
          clearInterval(t2);
          cakap("shien", "w", [["着きました。ここがシロセハウスです。", "お世話になります。"], ["靴はここで脱いでください。", "はい、わかりました。"], ["これが鍵です。今日からここがあなたの家ですよ。", "ありがとうございます。お願いします。"]], () => { DN.ucap("tadaima"); window.Musik?.sfx("lulus"); tur(new Set()); });
        }, 200);
      });
      document.getElementById("dn-sg-tur")?.addEventListener("click", () => { DN.tutupDlg(); naik(0); });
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
    root().insertAdjacentHTML("beforeend", `<div class="dn-misi" style="display:flex;gap:8px;align-items:center;"><button type="button" style="background:none;border:0;color:inherit;text-align:left;cursor:pointer;padding:0;" onclick="DN.keLangkah()"><small>Baru tiba ${n + 1}/5</small><br><b lang="ja">${furi(LANGKAH[n])}</b></button><button type="button" class="btn sm ghost" style="padding:4px 8px;font-size:11px;min-height:28px;" onclick="DN.lewatiBandara()">Lewati →</button></div>`);
    document.getElementById("dn-stage")?.insertAdjacentHTML("beforeend", `<span class="dn-panah" style="left:${t.x}%;top:${t.y}%" aria-hidden="true">▼</span>`);
  }
  Object.assign(DN, {
    bandara(n) {
      const l = langkah(); if (n > l) { kotak(`<b lang="ja">${furi(LANGKAH[l])}</b><p>Selesaikan dulu langkah ini, baru ke <span lang="ja">${furi(LANGKAH[n])}</span>.</p><button class="btn" onclick="DN.keLangkah()">🚶 Jalan ke sana</button> ${tutup}`); return; }
      MAIN[n]();
    },
    keLangkah() { DN.tutupDlg(); const t = titik(Math.min(4, langkah())); W().jalanKe(t.x, t.y); },
    lewatiBandara() { localStorage.setItem(K_SELESAI, "1"); localStorage.setItem(K, 0); DN.tutupDlg(); naik(0); },
    turKota() { naik(0); },
    baruTiba() { document.querySelector(".dn-tawar")?.remove(); localStorage.setItem(K, 0); window.__duniaScene = null; DN.pergi("bandara"); },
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
  /** pemain baru (belum pernah ditawari): langsung mulai di Bandara Haneda, seperti baru mendarat di Jepang */
  const pertama = () => { if (localStorage.getItem(K + "-tawar")) return false; localStorage.setItem(K + "-tawar", "1"); localStorage.setItem(K, 0); return true; };
  return { tanda, tawarkan, pertama };
}
