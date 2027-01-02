/* DUNIA — kedatangan di Jepang: cerita layar penuh (tiba-cerita.js, adegan 1-8) lalu tur di peta (tiba-tur.js, adegan 9-13).
 * Di sini penyambungnya, keliling kamar di Sendagi, dan pilihan tujuan. Kemajuan disimpan di perangkat; bisa diulang. */
import { SKRIP } from "./dunia-cakap.js?v=20261230h";
import { furi } from "./dunia-label.js?v=20270102c";
import { immerse } from "./dunia-hidup.js?v=20270115a";
import * as Suara from "./dunia-suara.js?v=20270102a";
import { bukaKomik } from "./dunia-komik.js?v=20270115a";
import { LAYAR } from "./tiba-data.js?v=20270115a";
import { pasangCerita, bukaBuku, muat, simpan } from "./tiba-cerita.js?v=20270115a";
import { pasangTur } from "./tiba-tur.js?v=20270115a";

const acak = (a) => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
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
  jft: { ikon: "📘", nama: "Belajar JFT", jp: "JFTの勉強がしたいです。", jawab: "いいですね。白山のシロセ学校で勉強できますよ。", ke: "kelas-jft", tombol: "📘 Antar ke ruang JFT",
    info: "Ruang JFT ada di aula Sekolah Shirose: menu belajar dan ujian JFT-Basic." },
  hidup: { ikon: "🏠", nama: "Hidup sehari-hari dulu", jp: "まず、日本の生活に慣れたいです。", jawab: "いいですね。まず、近くのお店と病院を覚えましょう。", ke: "", tombol: "Mulai hidup di Jepang",
    info: "Kamu tetap di Sendagi. Yang perlu diingat:",
    tips: ["🏪 Shirose Mart (コンビニ) di kiri bawah Sendagi: makanan, minuman, bayar tagihan. Cek label 豚肉 (babi) dan アルコール.", "🏥 Klinik (診療所) di sebelah konbini. Bawa 在留カード dan kartu My Number (マイナ保険証) atau 資格確認書.", "🗑️ Buang sampah pagi hari di ゴミ置き場, sesuai jadwal 燃えるゴミ・燃えないゴミ・資源ゴミ.", "🚌 Halte bus di kiri Sendagi: ke sekolah, Ueno, Haneda, dan pelabuhan SSW.", "🙋 Ada masalah? Temui Kak Nisa di halaman Shirose House."] },
};

/* adegan yang diputar ulang dari titik di Lobi Kedatangan (kode QR, imigrasi, bagasi, bea cukai, penjemput) */
const DI_LOBI = [3, 3, 5, 6, 7];

export function pasangBandara(DN, { root, W, esc, nama, suara, kar, SCENES, gambar, taruh }) {
  let terakhir = null;   // langkah keliling kamar yang sedang berjalan, supaya bisa dibuka lagi kalau kotaknya tertutup
  const kotak = (html) => { const el = root(); if (!el) return; DN.tutupDlg(); W().dialog = "bandara"; W().jalur = null; el.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-bdr" id="dn-dlg">${html}</div>`); return document.getElementById("dn-dlg"); };
  const artinya = (a) => immerse() ? `<details class="dn-arti"><summary>Artinya</summary>${esc(a)}</details>` : `<p class="dn-arti">${esc(a)}</p>`;
  const kata = (jp, s, putar = 1) => { const [f, a] = SKRIP[jp], k = Suara.kunci(jp) + "-" + s; if (putar) Suara.putar(k, jp); return `<p class="dn-jp" lang="ja">「${furi(f)}」 <button class="dn-spk" onclick="DN.putar('${k}')" aria-label="Dengarkan lagi">🔊</button></p>${artinya(a)}`; };
  const tutup = `<button class="btn ghost" onclick="DN.tutupDlg()">Nanti dulu</button>`;
  const salah = (jp, s) => { window.Musik?.sfx("salah"); const p = document.getElementById("dn-bdr-p"); if (p) p.innerHTML = kata(jp, s); };
  const pesan = `<div id="dn-bdr-p" role="status"></div>`;

  /* percakapan: lawan bicara berbicara, pemain memilih jawaban; jawaban keliru membuatnya bertanya lagi */
  function cakap(judul, s, baris, lalu, catatan) {
    terakhir = () => cakap(judul, s, baris, lalu, catatan);
    const [jp, ...pilihan] = baris[0], d = kotak(`<b>${judul === "shien" ? "Kak Nisa" : judul}</b>${kata(jp, s)}${catatan ? `<p><small>${esc(catatan)}</small></p>` : ""}${pesan}<div class="dn-jwb">${acak(pilihan).map(j => { const [t, benar = 1] = [].concat(j); return `<button class="btn" data-b="${benar}" data-t="${t}" lang="ja">${furi(SKRIP[t][0])}</button>`; }).join("")}</div>`);
    d.querySelectorAll(".dn-jwb .btn").forEach(b => { b.onclick = () => {
      if (b.dataset.b === "0") { b.disabled = true; salah("すみません、もう一度お願いします。", s); return; }
      window.Musik?.sfx("benar"); d.querySelectorAll(".btn").forEach(x => { x.disabled = true; });
      let sudah = 0; const maju = () => { if (sudah++ || !d.isConnected) return; baris.length > 1 ? cakap(judul, s, baris.slice(1), lalu) : lalu(); };
      Suara.putar(Suara.kunci(b.dataset.t) + "-" + suara(), b.dataset.t, maju); setTimeout(maju, Suara.aktif() ? 3500 : 300);
    }; });
  }

  /* keliling kamar bersama Kak Nisa: tiap benda diketuk, pemain berjalan ke sana (kalau ada titiknya) dan Kak Nisa menjelaskan aturannya */
  function turKamar(dilihat, lalu) {
    terakhir = () => turKamar(dilihat, lalu);
    const d = kotak(`<div class="dn-dapat" aria-hidden="true">🔑</div><b lang="ja">ただいま！</b><p>Selamat datang di kamarmu di Sendagi, Tokyo. Kak Nisa mengajakmu keliling kamar: ketuk tiap benda.</p>
      <div class="dn-jwb">${TUR.map(([n, g], i) => `<button class="btn${dilihat.has(i) ? " ghost" : ""}" data-i="${i}"><span lang="ja">${g} ${furi(n)}</span>${dilihat.has(i) ? " ✓" : ""}</button>`).join("")}</div>
      ${dilihat.size === TUR.length ? `<button class="btn" data-lanjut="1">Lanjut →</button>` : `<button class="btn ghost" data-lanjut="1">Lewati</button>`}`);
    d.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      const i = +b.dataset.i, [, , ke, jp, jawab, catatan] = TUR[i], t = ke && SCENES.kamar.titik.find(z => z.label === ke);
      cakap("shien", "w", [[jp, jawab]], () => turKamar(dilihat.add(i), lalu), catatan);
      if (t) W().jalanKe(t.x, t.y);
    }; });
    d.querySelector("[data-lanjut]").onclick = () => { DN.tutupDlg(); lalu(); };
  }
  /* masuk kamar pertama kali; mengembalikan fungsi "buka lagi langkah ini" */
  const masukKamar = (selesai) => {
    cakap("shien", "w", [["着きました。ここがシロセハウスです。", "お世話になります。"], ["靴はここで脱いでください。", "はい、わかりました。"], ["これが鍵です。今日からここがあなたの家ですよ。", "ありがとうございます。お願いします。"]], () => { DN.ucap("tadaima"); window.Musik?.sfx("lulus"); turKamar(new Set(), selesai); });
    return () => terakhir();
  };

  /* pemain memilih tujuan; tiap pilihan membawanya ke tempat yang nyata. wajib = adegan terakhir cerita, tanpa "Nanti dulu" */
  function pilihTujuan(wajib) {
    kotak(`<b>Kak Nisa</b>${kata("これから、何をしたいですか？", "w")}<div class="dn-jwb">${Object.entries(TUJUAN).map(([k, t]) => `<button class="btn" onclick="DN.tujuanPilih('${k}')"><span lang="ja">${furi(SKRIP[t.jp][0])}</span><small>${t.ikon} ${esc(t.nama)}</small></button>`).join("")}</div>${wajib ? "" : tutup}`);
  }
  const jelas = (t) => `<p>${esc(t.info)}</p>${t.tips ? `<ul class="dn-tips">${t.tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}`;
  const pergiKe = (k) => TUJUAN[k].ke ? `<button class="btn" onclick="DN.tujuanKe('${k}')">${TUJUAN[k].tombol}</button>` : `<button class="btn" onclick="DN.tutupDlg()">${TUJUAN[k].tombol}</button>`;

  const cerita = pasangCerita({ root, nama, kar });
  const tur = pasangTur(DN, { root, W, SCENES, gambar, taruh, kamar: masukKamar, tujuan: () => pilihTujuan(true), kar });
  /** cerita belum tamat, atau pemain baru (belum pernah ditawari dan belum memilih tujuan) */
  const perlu = () => { const m = muat(); return m ? !m.s : ![KT, "shirose-dunia-tiba-tawar", "shirose-dunia-tujuan"].some(k => localStorage.getItem(k)); };   // pemain lama (sudah pernah memilih tujuan) tidak disodori cerita
  /** lanjut dari adegan yang tersimpan */
  function lanjutkan() {
    if (!muat()) simpan({ a: 1 });
    localStorage.setItem("shirose-dunia-tiba-tawar", "1");
    const a = muat()?.a || 1; tur.bersih();
    if (a > LAYAR) return tur.mulai(a);
    DN.tutupDlg(); if (W()) { W().dialog = "bandara"; W().jalur = null; }
    cerita.main(a, { peta: tur.mulai, selesai: (lewatSemua) => { if (W()) W().dialog = null; tur.mulai(lewatSemua ? 13 : LAYAR + 1); } });
  }
  /* putar lagi satu adegan (dari buku kosakata atau titik di lobi) */
  function putarUlang(n) {
    const m = muat(), belum = !!m && !m.s;
    DN.tutupDlg(); tur.bersih();
    if (n > LAYAR) return tur.mulai(n);
    cerita.main(n, { sekali: true, peta: tur.mulai, selesai: () => { if (belum) lanjutkan(); else if (!document.getElementById("dn-stage")) DN.pergi("kerajaan"); } });
  }
  tur.aturUlang(putarUlang);

  Object.assign(DN, {
    bandara(n) { putarUlang(DI_LOBI[n]); },
    bukuTiba() { DN.tutupDlg(); bukaBuku({ ulang: putarUlang }); },
    baruTiba() { document.querySelector(".dn-tawar")?.remove(); document.querySelector(".tb-buku")?.remove(); simpan({ a: 1, s: 0 }); window.__duniaScene = null; lanjutkan(); },
    tujuanPilih(k) {
      const t = TUJUAN[k]; if (!t) return; localStorage.setItem(KT, k); window.Musik?.sfx("benar");
      const m = muat(); if (m && !m.s && m.a === 13) { simpan({ s: 1 }); tur.bersih(); }
      kotak(`<b>Kak Nisa</b><p class="dn-aku" lang="ja">${furi(SKRIP[t.jp][0])}</p>${kata(t.jawab, "w", 0)}${jelas(t)}${pergiKe(k)} ${t.ke ? tutup : ""}`);
      Suara.putarUrut([Suara.kunci(t.jp) + "-" + suara(), Suara.kunci(t.jawab) + "-w"], [t.jp, t.jawab]);
    },
    tujuanKe(k) {
      const ke = TUJUAN[k]?.ke; DN.tutupDlg();
      const kmKey = k === "kerja" ? "jalur_ssw" : k === "belajar" ? "jalur_jlpt" : "jalur_jalan";
      bukaKomik(kmKey, {
        gambar,
        onDone: () => {
          if (!ke) return;
          window.__duniaScene = null;
          DN.pergi(ke);
          if (k === "kerja") (window.toast || (() => {}))("⛵ Pilih kapal bidangmu, lalu ketuk gedung di pulaunya.");
        }
      });
    },
    /* Kak Nisa di halaman: mengingatkan tujuan pemain dan menawarkan ganti */
    tujuan() {
      const k = localStorage.getItem(KT), t = TUJUAN[k]; if (!t) { pilihTujuan(); return; }
      kotak(`<b>Kak Nisa</b>${kata("目標を覚えていますか？", "w")}<p>Tujuanmu: <b>${t.ikon} ${esc(t.nama)}</b></p>${jelas(t)}${pergiKe(k)} <button class="btn ghost" onclick="DN.tujuanUbah()">🔄 Ganti tujuan</button> ${t.ke ? tutup : ""}`);
    },
    tujuanUbah() { pilihTujuan(); },
  });
  /* menu pengaturan: kosakata kedatangan bisa dibuka lagi */
  const menu = DN.menu;
  DN.menu = function (...x) {
    menu.apply(this, x);
    if (muat()?.l?.length) document.querySelector("#dn-set .btn.ghost:last-of-type")?.insertAdjacentHTML("beforebegin", `<button class="btn ghost" style="display:block;width:100%;margin-bottom:6px" onclick="DN.bukuTiba()">📚 Kosakata kedatangan</button>`);
  };
  /** sekali saja untuk pemain lama yang belum pernah melihatnya */
  const tawarkan = () => {
    if (localStorage.getItem("shirose-dunia-tiba-tawar") || perlu() || !root()) return; localStorage.setItem("shirose-dunia-tiba-tawar", "1");
    root().insertAdjacentHTML("beforeend", `<div class="dn-tawar" role="status"><b>✈️ Rasakan hari pertama di Jepang</b><p>Dari dalam pesawat, lewati imigrasi, lalu dijemput ke kamarmu di Sendagi.</p><button class="btn" onclick="DN.baruTiba()">Mulai dari pesawat</button> <button class="btn ghost" onclick="this.closest('.dn-tawar').remove()">Nanti saja</button></div>`);
  };
  return { tawarkan, perlu, lanjutkan };
}
