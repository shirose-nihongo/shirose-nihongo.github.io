/* =====================================================================
 * DUNIA — Shirose Sendagi (kota Tokyo modern; id scene tetap "kerajaan"): peta datar dari atas, jalan ke bangunan, masuk = pindah "dunia" (ruangan dalam).
 * Karakter : chibi dari sistem karakter repo. Gambar: ./assets/dunia/*.webp
 * Kontrol  : ketuk tempat di peta untuk berjalan, atau tombol panah/WASD. Dekat pintu/NPC muncul tombol aksi.
 * Route    : #dunia
 * ===================================================================== */
import { labelId, papanNama, furi } from "./dunia-label.js?v=20270102c";
import { KATA, kataDi, kana, kamera } from "./dunia-kata.js?v=20270113b";   // benda yang bisa diketuk
import { lengkapi } from "./dunia-kosakata.js?v=20270116a";   // kartu untuk semua papan nama
import { charSvg } from "./chibi.js";
import { Musik } from "./musik.js?v=20270102a";
import { senjataFx, gayaJalan } from "./senjata-fx.js?v=20261223c";   // proporsi normal (kepala kecil) + baju & aksesori yang dipakai
import { terhalang, carijalan, bebas, pakai3D, koreksi3D, GRID } from "./dunia-rintangan.js?v=20270113e";
import { DEPAN } from "./dunia-kyoto.js?v=20270116a";   // benda depan dari model Blender
import { LANGKAH } from "./dunia-langkah.js?v=20270116a";   // petak yang menghalangi jalan
import { hadap } from "./arah.js?v=20261225b";   // karakter menoleh 8 arah
Object.assign(GRID, LANGKAH);
GRID.shinjuku = (x, y, t) => LANGKAH.shinjuku(x, y, t) && !(x > 80.9 && x < 82.1 && y > 33 && y < 47);   // gang sempit ke toko kamera di belakang
GRID.ramen = (x, y, t) => LANGKAH.ramen(x, y, t) || (x > 24 && x < 76 && y < 38);   // dapur di belakang konter: hanya untuk kokinya
/* Benda depan (pohon, torii, kios, lentera): potongan gambar peta yang digambar lagi di atas karakter bila kakinya di belakang benda (z-index = y × 10). */
const VG = (n) => n.startsWith("sendagi/pulau-") ? "20270115a" : n.startsWith("sendagi/dotonbori-") ? "20270114a" : /^sendagi\/(asakusa|shinjuku)-/.test(n) ? "tokyo7" : /^sendagi\/(ueno|kebun|ameyoko|tsukiji|ikebukuro|harajuku|odaiba|otemachi|ochanomizu)-/.test(n) ? "20270112a" : n.startsWith("sendagi/kerajaan-") ? "20270104a" : "20270102a";   // versi gambar: naikkan untuk peta yang dirender ulang saja
const occ = (id) => (DEPAN[id] || []).map(([x, y, w, h, dasar], i) => {
  const g = `left:${x}%;top:${y}%;width:${w}%;height:${h}%;z-index:${Math.round(dasar * 10)}`;
  if (!SCENES[id].bg.startsWith("sendagi/")) return `<img class="dn-occ" alt="" draggable="false" src="./assets/dunia/kyoto/${id}-${i}.webp?v=20270102a" style="${g}">`;
  // tempat bervarian: potongan diambil dari gambar peta yang sedang tampil, bentuknya dari topeng (satu set untuk semua suasana)
  const m = `url(${IMG(`${SCENES[id].bg}-${i}`)})`;
  return `<i class="dn-occ" style="${g};background:var(--peta) ${x / (100 - w) * 100}% ${y / (100 - h) * 100}% / ${10000 / w}% ${10000 / h}%;-webkit-mask:${m} 0 0/100% 100%;mask:${m} 0 0/100% 100%"></i>`;
}).join("");
/* suasana Sendagi mengikuti tanggal & jam perangkat: 4 musim (belahan utara) x siang (06.00-17.59) / malam */
export const suasana = (t = new Date()) => ["dingin", "semi", "panas", "gugur"][Math.floor((t.getMonth() + 1) % 12 / 3)] + (t.getHours() >= 6 && t.getHours() < 18 ? "" : "-malam");
const teksHint = (id) => immerse() ? "Geser · ketuk titik merah / orang" : KATA[id] ? "Dekati bendanya, lalu ketuk: kosakata" : "Ketuk peta untuk berjalan · atau tombol panah / WASD.";
const waktuBusana = () => suasana().endsWith("-malam") ? "malam" : "siang";
const acak = (l) => [...l].sort(() => Math.random() - .5);
/* Shibuya & Shinjuku malam hari: cewek dari kedua daftar warga, dua cewek tiap satu cowok */
function daftarWarga(id, sc) {
  if ((id !== "shibuya" && id !== "shinjuku") || waktuBusana() !== "malam") return acak(sc.warga || []);
  const semua = [...WARGA.kerajaan, ...WARGA.desa], cewek = acak(semua.filter(n => CEWEK_LAIN.includes(n) || lawanNpc(n)?.kar?.body === "female")), cowok = acak(semua.filter(n => !cewek.includes(n) && NPC[n].rupa));
  return cewek.flatMap((c, i) => i % 2 ? [c, cowok[i >> 1]] : [c]).filter(Boolean);
}
const bgScene = (sc) => { const [m, malam] = suasana().split("-"); return sc.bg + (sc.varian === "musim" ? "-" + m + (malam ? "-malam" : "") : sc.varian === "jam" ? (malam ? "-malam" : "-siang") : ""); };
const gambarPeta = (sc) => new URL(IMG(bgScene(sc) + (Grafik.tingkat() === "hemat" && innerWidth < 1200 && sc.bg.startsWith("sendagi/") ? "-kecil" : "")), location.href).href;
import * as Grafik from "./dunia-grafik.js?v=20270116a";
import { pasangRumah } from "./dunia-rumah.js?v=20270102c";   // tidur, masak, kartu profil
import { pasangSelfie } from "./dunia-selfie.js?v=20270116a";   // selfie di tempat terkenal
import { NPC, WARGA, svgNpc, lawanNpc, karBusana, busanaAda, CEWEK_LAIN } from "./dunia-npc.js?v=20270102a";
import { pasangKaki } from "./kaki.js?v=20261223c";
import { mulaiShiri, jawabShiri, petunjuk, arti } from "./dunia-obrol.js?v=20261233d";
import { KATA_TAMBAH } from "./dunia-kalimat.js?v=20270113b";
import * as Suara from "./dunia-suara.js?v=20270102a";
import { pasangBelanja } from "./dunia-belanja.js?v=20270116a";   // rak, kasir, uang yen
import { GEDUNG, BUKA, PINDAH } from "./dunia-gedung.js?v=20270102c";   // bagian dalam gedung kota
import { pasangKendaraan } from "./dunia-kendaraan.js?v=20261231c";   // mobil, bus, pesawat yang bergerak
import { pasangHati } from "./dunia-hati.js?v=20270116a";   // tetangga yang ingat, bab cerita, kerja, keluarga, buku harian
import { pasangBandara } from "./dunia-bandara.js?v=20270116a";   // baru tiba: dari pesawat sampai kamar di Sendagi
import { bukaKomik, CERITA_KOMIK } from "./dunia-komik.js?v=20270116a";
import { pasangKota } from "./dunia-kota.js?v=20270116a";   // kota bawah Sendagi: rumah sakit, kantor kelurahan, pos, bank, dll.
import { pasangMode } from "./dunia-mode.js?v=20270116a";
import { pasangHidup, immerse } from "./dunia-hidup.js?v=20270116a";   // mode Immerse + obrolan tiap NPC
import { pasangAwal, ID_RUTE } from "./dunia-awal.js?v=20270116a";
import { pasangZoom, TOMBOL_ZOOM } from "./dunia-rute.js?v=20270109f";   // zoom peta kecil
import { SARANA } from "./dunia-sarana.js?v=20261239a";   // Nezu, kantor kelurahan, kawasan sekolah, pachinko, diskotik
import { pasangAksi, daftarTempat } from "./dunia-aksi.js?v=20270116a";   // duduk, tidur, merokok, lampu, joget, berdoa, dll.
/* satu NPC = satu elemen: sprite lukisan (img) atau karakter SVG (rupa) */
const npcEl = (id, kelas, gaya, idEl = "") => NPC[id]?.img
  ? `<img class="dn-npc ${kelas}"${idEl} data-n="${id}" src="${IMG("npc3d-" + NPC[id].img)}" alt="" draggable="false" style="${gaya}">`
  : `<div class="dn-npc dn-ni ${kelas}"${idEl} data-n="${id}" style="${gaya}"><span class="dn-av">${svgNpc(id).match(/^\s*<svg[^>]*>/)?.[0] || "<svg>"}</svg></span></div>`;   // svg kosong = pemegang ukuran; isinya menyusul dari sprite-3d.js (ribuan elemen SVG membuat HP berat)

const nm = (id, x, y, elId) => NPC[id] ? `<span class="dn-nm" id="nm-${elId}" style="left:${x}%;top:${y}%"><b>${NPC[id].nama}</b><i>${NPC[id].lv.toUpperCase()}</i></span>` : "";
/* label nama menempel tepat di atas kepala NPC: tinggi NPC diukur langsung (sprite lukisan dan karakter SVG tingginya beda) */
const HT = {};   // tinggi sprite per elemen (px), diukur sekali saat ukuran berubah, bukan tiap frame
const letakNm = (elId, x, y, ukurUlang) => { const tg = document.getElementById("nm-" + elId); if (!tg) return; if (ukurUlang || HT[elId] == null) { const el = document.getElementById(elId); if (!el) return; HT[elId] = el.offsetHeight; } tg.style.left = x + "%"; tg.style.top = `calc(${y}% - ${HT[elId] * .92 + 2}px)`; };
const S = () => window.__SHIROSE_STATE || window.state || {};
const namaSaya = () => { const s = S(), u = s.user || {}; return String(s.siswa?.nama || s.siswa?.name || u.displayName || "Kamu").split(" ").slice(0, 2).join(" "); };
const levelSaya = () => { const l = String(S().level || ""); return /^n[1-5]$/i.test(l) ? l.toUpperCase() : l ? l.toUpperCase() : "N5"; };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const IMG = (n) => `./assets/dunia/${n}.webp?v=${VG(n)}`;

/* Koordinat dalam persen gambar (x kanan, y bawah). Tempat pintu diperkirakan dari gambar; geser di sini kalau meleset. */
/* tempat NPC berdiri di tiap ruangan: tepat di depan meja/altar supaya pemain bisa mendekat */
const NPC_Y = { baju: 45, buku: 46, salon: 45, akademi: 45, kedai: 46, ramen: 51, onsen: 38, lapakbuku: 46, serbaada: 45, senjata: 50, kuil: 42, rumah: 42, istana: 36 };
const dalam = (id, nama, npc, fitur, induk = "kerajaan", bg = id) => ({
  warga: WARGA[id],
  bg: "dalam-" + bg, ratio: "3/2", nama, spawn: [50, 86], induk,   // induk = scene tempat pintu keluar membawa pemain kembali
  titik: [
    { x: 50, y: 97, aksi: "keluar", label: "Keluar" },
    fitur ? { x: 50, y: NPC_Y[id] || 38, npc, aksi: "fitur", dalam: 1, label: [].concat(fitur)[0].label, route: [].concat(fitur)[0].route }
          : { x: 50, y: NPC_Y[id] || 38, npc, aksi: "npc", label: nama },
    ...[].concat(fitur || []).slice(1).map((f, i) => ({ x: [18, 82, 32, 68][i], y: (NPC_Y[id] || 38) + 6, aksi: "fitur", dalam: 1, label: f.label, route: f.route })),   // fitur tambahan: pintu di kiri/kanan ruangan
  ],
});
const isi = (sc, titik) => (sc.titik.push(...titik), sc);   // tambah benda yang bisa diketuk ke ruangan dalam()
/* 20 kapal di peta pelabuhan. y = tempat berdiri di dermaga, ky = letak koin di haluan kapalnya. [nama, ikon cadangan, slug penanda, slug bidang SSW, pulau (scene) bila sudah digambar]. Titik berdiri dihitung dari urutan di dermaga. */
const KAPAL_X = Array.from({ length: 20 }, (_, i) => +(6.5 + (i % 10) * 9.667).toFixed(1));   // dermaga tengah: 10 kapal di utara, 10 di selatan (urutan sama dengan tools/dunia-kyoto/pelabuhan.py)
const KAPAL = [
  ["Kebersihan Gedung", "🧹", "kebersihan", "building-cleaning", "pulau-kebersihan"], ["Perawatan (Kaigo)", "🤝", "kaigo", "kaigo", "pulau-kaigo"], ["Manufaktur Makanan", "🍞", "makanan", "food-manufacturing", "pulau-makanan"], ["Restoran", "🍜", "restoran", "food-service", "pulau-restoran"],
  ["Pertanian", "🌾", "pertanian", "agriculture", "pulau-pertanian"], ["Konstruksi", "🏗️", "konstruksi", "construction", "pulau-konstruksi"], ["Akomodasi", "🏨", "akomodasi", "accommodation", "pulau-akomodasi"], ["Peternakan", "🐄", "peternakan", "livestock", "pulau-peternakan"],
  ["Perikanan", "🐟", "perikanan", "fishery", "pulau-perikanan"], ["Perawatan Mobil", "🔧", "mobil", "auto-maintenance", "pulau-mobil"], ["Manufaktur Industri", "⚙️", "industri", "industrial-mfg", "pulau-industri"], ["Industri Kayu", "🪵", "kayu", "wood-industry", "pulau-kayu"],
  ["Transportasi Mobil", "🚚", "angkutan", "auto-transport", "pulau-angkutan"], ["Kehutanan", "🌲", "hutan", "forestry", "pulau-hutan"], ["Linen", "🧺", "linen", "linen-supply", "pulau-linen"], ["Kereta", "🚆", "kereta", "railway", "pulau-kereta"], ["Perkapalan", "🚢", "perkapalan", "shipbuilding", "pulau-perkapalan"], ["Logistik", "📦", "logistik", "logistics", "pulau-logistik"], ["Daur Ulang", "♻️", "daurulang", "recycling", "pulau-daurulang"], ["Penerbangan", "✈️", "penerbangan", "aviation", "pulau-penerbangan"],
].map(([nama, ikon, slug, ssw, pulau], i) => ({ x: KAPAL_X[i], y: i < 10 ? 39.8 : 47.4, ky: i < 10 ? 17 : 71, nama, ikon, slug, ssw, pulau }));
/* pulau: lobby bidang di tengah pulau → modul SSW asli; dermaga di bawah → kembali ke pelabuhan */
/* bidang yang punya beberapa buku/kategori: bukan satu peta belajar, jadi di lobi pemain memilih dulu */
const ANAK = {
  "industrial-mfg": [["⚙️ Mesin & Logam", "jaim-machine-metal"], ["🔌 Elektrik & Elektronik", "jaim-elec-electronic"], ["🧪 Perlakuan Permukaan Logam", "jaim-metal-surface"]],
  railway: [["🛤️ Jalur Rel", "railway-track"], ["⚡ Kelistrikan", "railway-electrical"], ["🚆 Manufaktur Kereta", "railway-vehicle"]],
  construction: [["🏗️ Sipil (Doboku)", "construction"], ["🏢 Bangunan (Kenchiku)", "construction-bangunan"], ["🔧 Lifeline & Peralatan", "construction-lifeline"]],
  kaigo: [["🇮🇩 Bahasa Indonesia", "kaigo"], ["🇯🇵 Bahasa Jepang", "kaigo-jp"]],
  aviation: [["🛫 Ground Handling", "aviation-gh"], ["🔧 Aircraft Maintenance", "aviation-am"]],
  "food-service": [["🇮🇩 Bahasa Indonesia", "food-service"], ["🇯🇵 Bahasa Jepang", "food-service-jp"]],
};
/* adegan pertama Kaiwa SSW (data/kaiwa/kaiwa-ssw.json) tiap bidang; tombol ‹ › di halamannya lanjut ke adegan berikutnya */
const KAIWA_SSW = { "building-cleaning": "bc01", kaigo: "g01", "food-manufacturing": "fm01", "food-service": "fs01", agriculture: "ag01", construction: "b01", accommodation: "ac01", livestock: "lv01", fishery: "fi01", "auto-maintenance": "au01", "industrial-mfg": "i01", "wood-industry": "wd01", "auto-transport": "tr01", forestry: "fo01", "linen-supply": "ln01", railway: "rw01", shipbuilding: "sb01", logistics: "lg01", recycling: "rc01", aviation: "av02" };
const pulau = (id, nama, ssw) => ({
  bg: "sendagi/pulau-" + id, ratio: "1344/756", luas: 1500, nama, spawn: [50, 90], induk: "pelabuhan",
  titik: [
    { x: 50, y: 96, aksi: "keluar", label: "Ke pelabuhan" },
    { x: 50, y: 47, ...(ANAK[ssw] ? { aksi: "pilih", ssw } : { aksi: "route", route: "ssw-peta/" + ssw }), label: "Masuk lobi " + nama.replace("Pulau ", "") },   // materi SSW 1 per bab
    // sayap kiri gedung lobi: 試験センター = kuis per bab + ujian penuh (latihan ujian keterampilan)
    { x: 37, y: 46, ...(ANAK[ssw] ? { aksi: "kelas", tanya: "Mau latihan ujian bidang yang mana?", menu: ANAK[ssw].map(([label, sl]) => ({ label, route: "ssw-kuis/" + sl })) } : { aksi: "route", route: "ssw-kuis/" + ssw }), label: "Ujian keterampilan" },
    { x: 63, y: 46, aksi: "route", route: "kaiwa-ssw-lihat/" + KAIWA_SSW[ssw], label: "Kaiwa kerja" },   // sayap kanan: percakapan di tempat kerja
    { x: 50, y: 70, aksi: "dn", fn: "latih", ssw, label: "Pelatihan 研修" },   // 20 hari pelatihan kerja (js/latih-ssw.js)
  ],
});
const K = (id) => KAPAL.find(k => k.slug === id);
/* halte bus: tiap halte menawarkan semua tempat lain */
const BUS = [["kerajaan", "🏠 Pulang ke Sendagi"], ["sekolah", "🏫 Sekolah Shirose"], ["ueno", "🌸 Taman Ueno & Kolam Shinobazu"], ["tokyotower", "🗼 Tokyo Tower"], ["akihabara", "🎮 Akihabara"], ["asakusa", "🏮 Asakusa"], ["haneda", "✈️ Bandara Haneda"], ["shibuya", "🚦 Shibuya"], ["shinjuku", "🌃 Shinjuku"], ["pelabuhan", "⛵ Pelabuhan · pulau-pulau SSW"]];
const bus = (dari) => BUS.filter(([ke]) => ke !== dari).map(([ke, label]) => ({ label, ke }));
const CHIYODA = [["kerajaan", "🚇 Sendagi 千駄木"], ["nezu", "🚇 Nezu 根津"], ["yushima", "🚇 Yushima 湯島"], ["ochanomizu", "🚇 Shin-Ochanomizu 新御茶ノ水"], ["otemachi", "🚇 Otemachi · Tokyo 大手町"]];   // kereta bawah tanah jalur Chiyoda, urut seperti aslinya
const chiyoda = (dari) => CHIYODA.filter(([ke]) => ke !== dari).map(([ke, label]) => ({ label, ke }));
/* ===== SEKOLAH SHIROSE (gedung kayu era Meiji): jalan batu kanan-bawah Miyako → halaman sekolah → aula → ruang kelas ===== */
const JL = (lv) => [{ label: "📘 Materi", route: "materi" }, { label: "🧠 Hafalan", route: "hafalan" }, { label: "🗓️ Silabus", route: "sylabus" }, { label: "📝 Ujian (Shiken)", route: "ujian" }, { label: "🎧 Choukai (Listening)", route: "choukai" }].map(m => ({ ...m, level: lv }));
const kelas = (id, nama, menu, x = 50.0, y = 40.5) => ({   // x, y = di depan meja guru
  bg: "sendagi/kelas-" + id, varian: "jam", ratio: "1344/756", nama, spawn: [50.0, 77.3], induk: "aula",
  titik: [{ x: 50.0, y: 82.3, aksi: "keluar", label: "Ke aula" }, { x, y, aksi: "kelas", label: nama, menu }],
});
/* pilihan game di TV kamar: id sama dengan GAMES di game-center.js */
const BOS = [["slime", "Raja Slime · N5", "スライム王", 27, 50], ["karakasa", "Payung Karakasa · N5", "から傘お化け", 38, 46], ["hitodama", "Api Hitodama · N5", "人魂", 62, 46], ["golem", "Golem Lumut · N4", "ゴーレム", 73, 50], ["kappa", "Kappa Sungai · N4", "河童", 21, 60], ["nekomata", "Nekomata · N4", "猫又", 79, 60], ["oni", "Oni Merah · N3", "赤鬼", 50, 44], ["daruma", "Daruma Raksasa · N3", "だるま", 29, 69], ["kitsune", "Rubah Ekor Sembilan · N3", "九尾の狐", 71, 69], ["tengu", "Tengu · N2", "天狗", 35, 81], ["kumo", "Laba-laba Tsuchigumo · N2", "土蜘蛛", 38, 62], ["ryu", "Naga Biru · N1", "龍", 65, 81], ["gasha", "Tengkorak Gashadokuro · N1", "がしゃどくろ", 62, 62], ["samurai", "Samurai Bayangan · N1", "影武者", 50, 70]];   // id = LAWAN di duel.js; model 3D m-bos-<id>.bin (tools/dunia-kyoto/bos.py)
const GAME = [...[["rain", "🌧️ Rain · hujan kata"], ["shiri", "🔗 Shiritori"], ["kilat", "⚡ Speed Round"], ["kartu", "🃏 Memory Match"], ["susun", "🧩 Susun Kalimat"], ["lawan", "↔️ Lawan Kata"], ["sinonim", "🤝 Persamaan Kata"], ["dengar", "🎧 Dengar"], ["partikel", "は Partikel"], ["trans", "⇄ Transitif ⇔ Intransitif"], ["baca", "📖 Tebak Bacaan"], ["ulang", "🔁 Ulangi yang Salah"]].map(([id, label]) => ({ label, route: "game/" + id })), { label: "⚔️ Duel", route: "duel" }];
/* pintu ruang di aula: papan namanya sudah tergambar di dinding, jadi tidak diberi papan lagi (polos) */
const PINTU_AULA = [["kana", 17.1, 33.4, "Ruang Hiragana・Katakana"], ["n5", 25.3, 33.4, "Ruang N5"], ["n4", 33.5, 33.4, "Ruang N4"], ["n3", 41.8, 33.4, "Ruang N3"], ["n2", 50.0, 33.4, "Ruang N2"], ["n1", 58.2, 33.4, "Ruang N1"], ["jft", 66.4, 33.4, "Ruang JFT"], ["kaiwa", 74.7, 33.3, "Ruang Kaiwa"], ["mensetsu", 82.9, 33.3, "Ruang Mensetsu"]]
  .map(([k, x, y, label]) => ({ x, y, aksi: "masuk", ke: "kelas-" + k, label, polos: 1 }));
export const SCENES = {
  // luas = lebar peta dalam px: peta lebih besar dari layar, kamera mengikuti karakter (bisa dijelajahi)
  kerajaan: {
    bg: "sendagi/kerajaan", varian: "musim", ratio: "1344/756", luas: 2400, nama: "Sendagi · Shirose Tokyo", spawn: [71.5, 52.5], spawnDari: { sudou: [39, 10], nezu: [96.5, 58], yushima: [96.5, 58], ochanomizu: [96.5, 58], otemachi: [96.5, 58], sekolah: [7.6, 75.7], ueno: [7.6, 75.7], tokyotower: [7.6, 75.7], akihabara: [7.6, 75.7], asakusa: [7.6, 75.7], haneda: [7.6, 75.7], shibuya: [7.6, 75.7], shinjuku: [7.6, 75.7], pelabuhan: [7.6, 75.7] }, warga: WARGA.kerajaan,
    titik: [
      { x: 66.9, y: 51.8, aksi: "masuk", ke: "halaman", label: "Shirose House" },
      { x: 20.6, y: 85.7, aksi: "masuk", ke: "konbini", label: "Shirose Mart" },
      { x: 33.4, y: 86.2, aksi: "masuk", ke: "klinik", label: "Klinik" },
      { x: 94.8, y: 51.2, aksi: "masuk", ke: "kedai", label: "Bar Shirose · Game" },
      { x: 5.8, y: 74.8, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("kerajaan") },
      { x: 27.3, y: 56.5, aksi: "masuk", ke: "akademi", label: "Akademi" },
      { x: 45.3, y: 53.8, aksi: "masuk", ke: "baju", label: "Toko Baju" },
      { x: 59.3, y: 37.2, aksi: "masuk", ke: "salon", label: "Salon" },
      { x: 55.8, y: 21.3, aksi: "masuk", ke: "buku", label: "Perpustakaan" },
      { x: 30.8, y: 37.9, aksi: "masuk", ke: "kuil", label: "Kuil Hafalan" },
      { x: 66.9, y: 98.6, aksi: "masuk", ke: "senjata", label: "Juku · Ujian" },
      { x: 56.4, y: 78.1, aksi: "masuk", ke: "kafe", label: "Kafe Cerita" },
      { x: 98.5, y: 58.0, aksi: "masuk", ke: "nezu", label: "Jalan ke Nezu 根津" },   // jalan di samping Bar Shirose ke peta Nezu
      /* toko yang hanya tergambar di peta: berdiri di depan tokonya = kalimat yang dipakai di sana */
      { x: 16.3, y: 28.0, aksi: "info", label: "Toko sayur 八百屋", kata: [["このトマトはいくらですか。", "Kono tomato wa ikura desu ka.", "Tomat ini berapa?"], ["りんごを三つください。", "Ringo o mittsu kudasai.", "Minta apel tiga buah."], ["今日は何が安いですか。", "Kyō wa nani ga yasui desu ka.", "Hari ini apa yang murah?"]], catatan: "Sayur dan buah musiman (旬, shun) biasanya paling murah dan segar." },
      { x: 7.0, y: 38.4, aksi: "info", label: "Pemandian umum 銭湯", kata: [["大人一人お願いします。", "Otona hitori onegai shimasu.", "Dewasa satu orang."], ["タオルを借りられますか。", "Taoru o kariraremasu ka.", "Bisa pinjam handuk?"], ["入る前に体を洗ってください。", "Hairu mae ni karada o aratte kudasai.", "Cuci badan dulu sebelum masuk bak."]], catatan: "Mandi tanpa pakaian, pria dan wanita terpisah (男湯・女湯). Handuk kecil jangan dicelupkan ke bak. Sebagian tempat menolak tamu bertato." },
      { x: 9.0, y: 56.8, aksi: "info", label: "Apotek くすり", kata: [["頭痛の薬はありますか。", "Zutsū no kusuri wa arimasu ka.", "Ada obat sakit kepala?"], ["この薬は眠くなりますか。", "Kono kusuri wa nemuku narimasu ka.", "Apakah obat ini bikin mengantuk?"], ["子ども用ですか、大人用ですか。", "Kodomo-yō desu ka, otona-yō desu ka.", "Untuk anak atau dewasa?"]], catatan: "Obat bebas bisa dibeli tanpa resep; tanyakan dosisnya ke apoteker (薬剤師). Obat dari dokter diambil di 薬局 dengan resep." },
      { x: 36.3, y: 54.5, aksi: "info", label: "Kedai ramen ラーメン", kata: [["食券はどこで買いますか。", "Shokken wa doko de kaimasu ka.", "Tiket makannya dibeli di mana?"], ["豚肉が入っていないラーメンはありますか。", "Butaniku ga haitte inai rāmen wa arimasu ka.", "Ada ramen tanpa daging babi?"], ["麺はかためでお願いします。", "Men wa katame de onegai shimasu.", "Minya agak keras, ya."]], catatan: "Kuah ramen umumnya dari tulang babi (豚骨) atau ayam, dan チャーシュー adalah daging babi. Cari tanda ハラール kalau perlu." },
      { x: 65.5, y: 76.5, aksi: "info", label: "Toko kue ケーキ", kata: [["このいちごのケーキを二つください。", "Kono ichigo no kēki o futatsu kudasai.", "Minta dua kue stroberi ini."], ["お持ち帰りのお時間はどのくらいですか。", "Omochikaeri no ojikan wa dono kurai desu ka.", "Perjalanan pulangnya berapa lama?"], ["誕生日のプレートをお願いできますか。", "Tanjōbi no purēto o onegai dekimasu ka.", "Bisa minta papan tulisan ulang tahun?"]], catatan: "Pegawai menanyakan lama perjalanan pulang untuk menambah es pendingin (保冷剤). Kue bisa mengandung gelatin atau rum (alkohol)." },
      { x: 74.5, y: 76.5, aksi: "info", label: "Toko bunga 花屋", kata: [["プレゼント用に包んでください。", "Purezento-yō ni tsutsunde kudasai.", "Tolong dibungkus untuk hadiah."], ["三千円くらいで花束を作ってください。", "Sanzen-en kurai de hanataba o tsukutte kudasai.", "Tolong buatkan buket sekitar 3.000 yen."], ["この花の名前は何ですか。", "Kono hana no namae wa nan desu ka.", "Apa nama bunga ini?"]], catatan: "Krisan putih (菊) biasanya untuk pemakaman, jadi jangan dijadikan hadiah perayaan atau untuk orang sakit." },
      { x: 90.5, y: 75.6, aksi: "info", label: "Kedai sushi 寿司", kata: [["二人です。カウンターでもいいですか。", "Futari desu. Kauntā demo ii desu ka.", "Dua orang. Di konter juga boleh?"], ["わさび抜きでお願いします。", "Wasabi nuki de onegai shimasu.", "Tanpa wasabi, ya."], ["お会計をお願いします。", "Okaikei o onegai shimasu.", "Minta tagihannya."]], catatan: "Kecap asin dicolek ke ikannya, bukan nasinya. Saus manis tertentu bisa mengandung alkohol (みりん)." },
      { x: 89.6, y: 29.0, aksi: "info", label: "Apartemen 花見荘", kata: [["駅から近い部屋はありますか。", "Eki kara chikai heya wa arimasu ka.", "Ada kamar yang dekat stasiun?"], ["家賃はいくらですか。", "Yachin wa ikura desu ka.", "Sewanya berapa?"], ["外国人でも借りられますか。", "Gaikokujin demo kariraremasu ka.", "Orang asing juga bisa menyewa?"]], catatan: "Sewa apartemen biasanya perlu uang jaminan (敷金), uang terima kasih (礼金), dan penjamin atau perusahaan penjamin (保証会社). Tanyakan dulu ke perusahaan atau lembaga pendukungmu." },
      { x: 15.4, y: 90.5, aksi: "info", label: "Lapak festival 屋台", kata: [["焼きそばを一つください。", "Yakisoba o hitotsu kudasai.", "Minta yakisoba satu."], ["これは何が入っていますか。", "Kore wa nani ga haitte imasu ka.", "Ini isinya apa?"], ["お祭りは何時までですか。", "Omatsuri wa nanji made desu ka.", "Festivalnya sampai jam berapa?"]], catatan: "Yakisoba sering memakai daging babi; tanyakan dulu isinya." },
      { x: 37.5, y: 4.0, aksi: "masuk", ke: "sudou", label: "Sudou Kouen" },   // jalan atas Sendagi
    ],
  },
  /* ===== KERAJAAN SHIROSE (dunia game, masuk dari TV kamar): istana 御所 di atas, jalan kanan → pasar → kanan atas → arena monster ===== */
  miyako: {
    bg: "kyoto/miyako", ratio: "1344/756", luas: 1800, nama: "Kerajaan Shirose", spawn: [50, 49], spawnDari: { kamar: [62, 94.5], desa: [92, 55.5] }, warga: WARGA.kerajaan,
    titik: [
      { x: 50, y: 30.5, aksi: "masuk", ke: "istana", label: "Istana" },
      { x: 96, y: 55.5, aksi: "masuk", ke: "desa", label: "Pasar Kerajaan" },
      { x: 79, y: 96.5, aksi: "masuk", ke: "kamar", label: "📺 Matikan game · kembali ke kamar" },
      { x: 16, y: 29, aksi: "route", route: "duel", label: "Dojo · Duel" },
      { x: 17.5, y: 53, aksi: "info", label: "Toko Kimono 呉服屋", kata: [["この着物はいくらですか。", "Kono kimono wa ikura desu ka.", "Kimono ini berapa harganya?"], ["着てみてもいいですか。", "Kite mite mo ii desu ka.", "Boleh saya coba pakai?"], ["夏は浴衣を着ます。", "Natsu wa yukata o kimasu.", "Musim panas memakai yukata."]] },
      { x: 16.5, y: 76, aksi: "info", label: "Penata rambut 髪結", kata: [["髪を切ってください。", "Kami o kitte kudasai.", "Tolong potong rambut saya."], ["少しだけ短くしてください。", "Sukoshi dake mijikaku shite kudasai.", "Tolong pendekkan sedikit saja."], ["予約はいりますか。", "Yoyaku wa irimasu ka.", "Perlu reservasi?"]] },
      { x: 82, y: 28, aksi: "info", label: "Perpustakaan 図書館", kata: [["本を借りたいです。", "Hon o karitai desu.", "Saya ingin meminjam buku."], ["図書館の中では静かにしてください。", "Toshokan no naka de wa shizuka ni shite kudasai.", "Di dalam perpustakaan harap tenang."], ["いつまでに返しますか。", "Itsu made ni kaeshimasu ka.", "Dikembalikan paling lambat kapan?"]] },
      { x: 84, y: 53, aksi: "route", route: "materi", label: "Balai Ilmu · Materi" },
      { x: 82.5, y: 77, aksi: "kelas", label: "Balai Permainan · Game", tanya: "Mau main apa?", menu: GAME },
      { x: 54.5, y: 91.5, aksi: "route", route: "hafalan", label: "Kuil Shinto · Hafalan" },
      { x: 70, y: 88, aksi: "info", label: "Pagoda 五重塔", kata: [["五重塔には屋根が五つあります。", "Gojū no tō ni wa yane ga itsutsu arimasu.", "Pagoda lima tingkat punya lima atap."], ["とても高いですね。", "Totemo takai desu ne.", "Tinggi sekali, ya."]] },
      { x: 36, y: 63, aksi: "info", label: "Kedai teh 茶屋", kata: [["お茶とお団子をください。", "Ocha to o-dango o kudasai.", "Minta teh dan dango."], ["ここに座ってもいいですか。", "Koko ni suwatte mo ii desu ka.", "Boleh duduk di sini?"], ["抹茶は少し苦いです。", "Maccha wa sukoshi nigai desu.", "Matcha agak pahit."]] },
      { x: 14.5, y: 97, aksi: "info", label: "Jembatan 橋", kata: [["橋を渡って、まっすぐ行ってください。", "Hashi o watatte, massugu itte kudasai.", "Seberangi jembatan, lalu jalan lurus."], ["川に魚がいます。", "Kawa ni sakana ga imasu.", "Di sungai ada ikan."]] },
    ],
  },
  istana: isi(dalam("istana", "Istana Shirose", "raja", null, "miyako"), [
    { x: 16, y: 58, aksi: "info", label: "Baju zirah 鎧", kata: [["これは昔の侍の鎧です。", "Kore wa mukashi no samurai no yoroi desu.", "Ini baju zirah samurai zaman dulu."], ["とても重そうですね。", "Totemo omosō desu ne.", "Kelihatannya berat sekali, ya."]] },
    { x: 25, y: 51, aksi: "info", label: "Rak pedang 刀掛け", kata: [["触らないでください。", "Sawaranaide kudasai.", "Tolong jangan disentuh."], ["この刀は三百年前のものです。", "Kono katana wa sanbyaku-nen mae no mono desu.", "Pedang ini dari tiga ratus tahun lalu."]] },
    { x: 39, y: 53, aksi: "info", label: "Pedupaan 香炉", kata: [["いいにおいがしますね。", "Ii nioi ga shimasu ne.", "Wangi, ya."], ["ここでは静かにしてください。", "Koko de wa shizuka ni shite kudasai.", "Di sini harap tenang."]] },
    { x: 76, y: 52, aksi: "info", label: "Layar lipat 屏風", kata: [["きれいな絵ですね。", "Kirei na e desu ne.", "Lukisannya indah, ya."], ["この絵は金色です。", "Kono e wa kin-iro desu.", "Lukisan ini berwarna emas."]] },
    { x: 66, y: 51, aksi: "info", label: "Lampion berdiri 行灯", kata: [["暗いので、明かりをつけましょう。", "Kurai node, akari o tsukemashō.", "Karena gelap, ayo nyalakan lampunya."], ["行灯は紙でできています。", "Andon wa kami de dekite imasu.", "Andon terbuat dari kertas."]] },
    { x: 50, y: 64, aksi: "info", label: "Karpet merah 赤いじゅうたん", kata: [["失礼します。", "Shitsurei shimasu.", "Permisi (saat masuk ruangan orang yang dihormati)."], ["王様の前で、おじぎをします。", "Ōsama no mae de, ojigi o shimasu.", "Di depan raja, kita membungkuk."], ["まっすぐ前へ進んでください。", "Massugu mae e susunde kudasai.", "Silakan maju lurus ke depan."]] },
    { x: 24, y: 80, aksi: "info", label: "Tiang kayu 柱", kata: [["この柱はとても太いですね。", "Kono hashira wa totemo futoi desu ne.", "Tiang ini besar sekali, ya."], ["柱に絵がかいてあります。", "Hashira ni e ga kaite arimasu.", "Di tiang ada gambarnya."]] },
    { x: 84, y: 51, aksi: "info", label: "Bendera lambang 家紋", kata: [["これは家紋です。家のマークです。", "Kore wa kamon desu. Ie no māku desu.", "Ini kamon, lambang keluarga."], ["同じマークが二つありますね。", "Onaji māku ga futatsu arimasu ne.", "Ada dua lambang yang sama, ya."]] },
    { x: 39, y: 72, aksi: "info", label: "Tatami 畳", kata: [["畳はいいにおいがします。", "Tatami wa ii nioi ga shimasu.", "Tatami wangi."], ["畳のふちを踏まないでください。", "Tatami no fuchi o fumanaide kudasai.", "Jangan injak pinggiran tatami."]] },
  ]),
  desa: {
    bg: "sendagi/desa", varian: "jam", ratio: "1344/756", luas: 1800, nama: "Pasar Kerajaan Shirose", spawn: [8, 50.5], spawnDari: { miyako: [7, 50.5], arena: [88, 28] }, warga: WARGA.desa,
    titik: [
      { x: 3, y: 50.5, aksi: "masuk", ke: "miyako", label: "Istana · Kerajaan" },
      { x: 24, y: 34, aksi: "masuk", ke: "rumah", label: "Rumah Pak Haryo" },
      { x: 58, y: 29, aksi: "masuk", ke: "onsen", label: "Onsen (Santai)" },
      { x: 12, y: 73.5, aksi: "masuk", ke: "lapakbuku", label: "Toko Buku" },
      { x: 30, y: 92.5, aksi: "masuk", ke: "serbaada", label: "Toko Serba Ada" },
      { x: 52, y: 93.5, aksi: "masuk", ke: "ramen", label: "Kedai Ramen" },
      { x: 50.5, y: 47, aksi: "route", route: "shop", label: "Pasar" },
      { x: 74.5, y: 74, aksi: "route", route: "misi", label: "Kolam mancing · Misi" },
      { x: 88, y: 24, aksi: "masuk", ke: "arena", label: "Gerbang Oni · Arena Bos" },
    ],
  },
  lapakbuku: isi(dalam("lapakbuku", "Toko Buku Bekas", "lapakbuku", { label: "Cerita & Berita", route: "cerita" }, "desa", "buku"), [
    { x: 42, y: 62, aksi: "info", label: "Meja baca 机", kata: [["ここで読んでもいいですか。", "Koko de yonde mo ii desu ka.", "Boleh baca di sini?"], ["この本はとても古いです。", "Kono hon wa totemo furui desu.", "Buku ini sangat tua."]] },
    { x: 21, y: 44, aksi: "info", label: "Rak buku 本棚", kata: [["日本語の辞書はありますか。", "Nihongo no jisho wa arimasu ka.", "Ada kamus bahasa Jepang?"], ["漫画はどこですか。", "Manga wa doko desu ka.", "Manga di mana?"]] },
    { x: 62, y: 52, aksi: "info", label: "Gulungan 巻物", kata: [["これは何と書いてありますか。", "Kore wa nan to kaite arimasu ka.", "Ini tulisannya apa?"], ["昔の字は読みにくいです。", "Mukashi no ji wa yominikui desu.", "Tulisan zaman dulu susah dibaca."]] },
    { x: 63, y: 71, aksi: "info", label: "Kuas tulis 筆", kata: [["筆で名前を書きます。", "Fude de namae o kakimasu.", "Menulis nama dengan kuas."], ["字が上手ですね。", "Ji ga jōzu desu ne.", "Tulisanmu bagus, ya."]] },
    { x: 84, y: 66, aksi: "info", label: "Buku murah 古本", kata: [["この本は百円です。", "Kono hon wa hyaku-en desu.", "Buku ini seratus yen."], ["三冊買うと安くなりますか。", "Sansatsu kau to yasuku narimasu ka.", "Kalau beli tiga buku, jadi lebih murah?"]] },
    { x: 72, y: 41, aksi: "info", label: "Rak novel 小説", kata: [["やさしい小説はありますか。", "Yasashii shōsetsu wa arimasu ka.", "Ada novel yang mudah?"], ["この作家が好きです。", "Kono sakka ga suki desu.", "Saya suka pengarang ini."], ["この本は何ページありますか。", "Kono hon wa nan pēji arimasu ka.", "Buku ini berapa halaman?"]] },
    { x: 20, y: 78, aksi: "info", label: "Buku pelajaran 教科書", kata: [["日本語の教科書を探しています。", "Nihongo no kyōkasho o sagashite imasu.", "Saya sedang mencari buku pelajaran bahasa Jepang."], ["この本はN5の人にいいですよ。", "Kono hon wa enu-go no hito ni ii desu yo.", "Buku ini bagus untuk pelajar N5."], ["CDはついていますか。", "Shī-dī wa tsuite imasu ka.", "Ada CD-nya?"]] },
    { x: 34, y: 42, aksi: "info", label: "Lampu kertas 行灯", kata: [["もう少し明るくしてください。", "Mō sukoshi akaruku shite kudasai.", "Tolong buat sedikit lebih terang."], ["静かに本を読みましょう。", "Shizuka ni hon o yomimashō.", "Mari membaca dengan tenang."]] },
    { x: 31, y: 79, aksi: "info", label: "Bantal duduk 座布団", kata: [["どうぞ、座ってください。", "Dōzo, suwatte kudasai.", "Silakan duduk."], ["座布団の上に立たないでください。", "Zabuton no ue ni tatanaide kudasai.", "Jangan berdiri di atas zabuton."], ["足が痛いです。", "Ashi ga itai desu.", "Kaki saya sakit."]] },
  ]),
  serbaada: isi(dalam("serbaada", "Toko Serba Ada", "serbaada", { label: "Shop", route: "shop" }, "desa", "baju"), [
    { x: 42, y: 62, aksi: "info", label: "Yukata 浴衣", kata: [["夏祭りに浴衣を着て行きます。", "Natsu matsuri ni yukata o kite ikimasu.", "Ke festival musim panas memakai yukata."], ["Ｍサイズはありますか。", "Emu saizu wa arimasu ka.", "Ada ukuran M?"]] },
    { x: 40, y: 49, aksi: "info", label: "Gantungan baju ハンガー", kata: [["これを試着してもいいですか。", "Kore o shichaku shite mo ii desu ka.", "Boleh saya coba ini?"], ["鏡はどこですか。", "Kagami wa doko desu ka.", "Cerminnya di mana?"], ["よく似合いますね。", "Yoku niaimasu ne.", "Cocok sekali, ya."]] },
    { x: 70, y: 41, aksi: "info", label: "Rak handuk タオル", kata: [["このタオルは柔らかいです。", "Kono taoru wa yawarakai desu.", "Handuk ini lembut."], ["プレゼント用に包んでください。", "Purezento-yō ni tsutsunde kudasai.", "Tolong dibungkus untuk hadiah."]] },
    { x: 82, y: 70, aksi: "info", label: "Furoshiki 風呂敷", kata: [["風呂敷で荷物を包みます。", "Furoshiki de nimotsu o tsutsumimasu.", "Membungkus barang dengan furoshiki."], ["この布はいくらですか。", "Kono nuno wa ikura desu ka.", "Kain ini berapa?"], ["袋はいりません。", "Fukuro wa irimasen.", "Tidak perlu kantong."]] },
    { x: 80, y: 52, aksi: "info", label: "Kimono 着物", kata: [["着物を着てみたいです。", "Kimono o kite mitai desu.", "Saya ingin mencoba memakai kimono."], ["着物はちょっと高いですね。", "Kimono wa chotto takai desu ne.", "Kimono agak mahal, ya."], ["着物の着方を教えてください。", "Kimono no kikata o oshiete kudasai.", "Tolong ajari cara memakai kimono."]] },
    { x: 24, y: 58, aksi: "info", label: "Tumpukan kaos Tシャツ", kata: [["ほかの色はありますか。", "Hoka no iro wa arimasu ka.", "Ada warna lain?"], ["このTシャツは洗濯機で洗えますか。", "Kono T-shatsu wa sentakuki de araemasu ka.", "Kaos ini bisa dicuci pakai mesin cuci?"], ["二枚で千円です。", "Nimai de sen-en desu.", "Dua lembar seribu yen."]] },
    { x: 66, y: 71, aksi: "info", label: "Tempat duduk tamu 座敷", kata: [["少しここで待ってください。", "Sukoshi koko de matte kudasai.", "Tolong tunggu sebentar di sini."], ["靴を脱いで上がってください。", "Kutsu o nuide agatte kudasai.", "Silakan lepas sepatu lalu naik."], ["ちょっと休んでもいいですか。", "Chotto yasunde mo ii desu ka.", "Boleh istirahat sebentar?"]] },
    { x: 44, y: 77, aksi: "info", label: "Lampu kertas 行灯", kata: [["これは売り物ですか。", "Kore wa urimono desu ka.", "Ini dijual?"], ["この明かりはいくらですか。", "Kono akari wa ikura desu ka.", "Lampu ini berapa?"]] },
  ]),
  rumah: isi(dalam("rumah", "Rumah Pak Haryo", "haru", null, "desa"), [
    { x: 30, y: 71, aksi: "info", label: "Futon 布団", kata: [["夜は布団で寝ます。", "Yoru wa futon de nemasu.", "Malam hari tidur di futon."], ["朝、布団をたたみます。", "Asa, futon o tatamimasu.", "Pagi hari futon dilipat."], ["天気がいい日は布団を干します。", "Tenki ga ii hi wa futon o hoshimasu.", "Kalau cuaca cerah, futon dijemur."]] },
    { x: 57, y: 61, aksi: "info", label: "Meja teh ちゃぶ台", kata: [["お茶をどうぞ。", "Ocha o dōzo.", "Silakan tehnya."], ["いただきます。", "Itadakimasu.", "Selamat makan (sebelum makan atau minum)."], ["このお茶はおいしいです。", "Kono ocha wa oishii desu.", "Teh ini enak."]] },
    { x: 80, y: 75, aksi: "info", label: "Bonsai 盆栽", kata: [["この木は小さいですが、とても古いです。", "Kono ki wa chiisai desu ga, totemo furui desu.", "Pohon ini kecil, tapi sangat tua."], ["毎朝、水をやります。", "Maiasa, mizu o yarimasu.", "Tiap pagi saya menyiramnya."]] },
    { x: 76, y: 47, aksi: "info", label: "Rak buku 本棚", kata: [["この本を読んでもいいですか。", "Kono hon o yonde mo ii desu ka.", "Boleh saya baca buku ini?"], ["読んだら、元の場所に戻してください。", "Yondara, moto no basho ni modoshite kudasai.", "Sesudah dibaca, tolong kembalikan ke tempat semula."]] },
    { x: 24, y: 47, aksi: "info", label: "Jendela 窓", kata: [["窓を開けてもいいですか。", "Mado o akete mo ii desu ka.", "Boleh saya buka jendelanya?"], ["外に竹が見えます。", "Soto ni take ga miemasu.", "Di luar kelihatan bambu."], ["寒いので、窓を閉めてください。", "Samui node, mado o shimete kudasai.", "Dingin, jadi tolong tutup jendelanya."]] },
    { x: 38, y: 45, aksi: "info", label: "Lampu kertas 行灯", kata: [["電気をつけてください。", "Denki o tsukete kudasai.", "Tolong nyalakan lampunya."], ["寝る前に電気を消します。", "Neru mae ni denki o keshimasu.", "Sebelum tidur, lampu dimatikan."]] },
    { x: 16, y: 62, aksi: "info", label: "Lukisan gantung 掛け軸", kata: [["この絵はだれがかきましたか。", "Kono e wa dare ga kakimashita ka.", "Siapa yang melukis ini?"], ["とても古い掛け軸です。", "Totemo furui kakejiku desu.", "Ini kakejiku yang sangat tua."]] },
    { x: 44, y: 82, aksi: "info", label: "Pintu masuk 玄関", kata: [["ただいま。", "Tadaima.", "Saya pulang."], ["お帰りなさい。", "Okaerinasai.", "Selamat datang kembali (menyambut orang pulang)."], ["玄関で靴を脱ぎます。", "Genkan de kutsu o nugimasu.", "Sepatu dilepas di genkan."]] },
    { x: 30, y: 55, aksi: "info", label: "Tatami 畳", kata: [["畳の上では靴を脱いでください。", "Tatami no ue de wa kutsu o nuide kudasai.", "Di atas tatami, tolong lepas sepatu."], ["おじゃまします。", "Ojama shimasu.", "Permisi (saat masuk rumah orang)."]] },
  ]),
  onsen: isi(dalam("onsen", "Onsen", "sumire", null, "desa"), [
    { x: 40, y: 72, aksi: "info", label: "Bak air panas 湯船", kata: [["お湯に入る前に、体を洗ってください。", "O-yu ni hairu mae ni, karada o aratte kudasai.", "Sebelum masuk ke air panas, cuci badan dulu."], ["タオルをお湯に入れないでください。", "Taoru o o-yu ni irenaide kudasai.", "Jangan masukkan handuk ke air panas."], ["お湯が熱いですね。", "O-yu ga atsui desu ne.", "Airnya panas, ya."]] },
    { x: 28, y: 34, aksi: "info", label: "Ruang ganti 脱衣所", catatan: "Pemandian laki-laki dan perempuan dipisah: lihat tulisan 男 dan 女 di tirai pintu. Banyak onsen menolak tamu bertato.", kata: [["ここで服を脱ぎます。", "Koko de fuku o nugimasu.", "Di sini melepas baju."], ["荷物はロッカーに入れてください。", "Nimotsu wa rokkā ni irete kudasai.", "Tolong masukkan barang ke loker."], ["入れ墨があっても入れますか。", "Irezumi ga atte mo hairemasu ka.", "Kalau punya tato, boleh masuk?"]] },
    { x: 78, y: 64, aksi: "info", label: "Handuk タオル", kata: [["タオルを借りてもいいですか。", "Taoru o karite mo ii desu ka.", "Boleh pinjam handuk?"], ["小さいタオルは頭の上に置きます。", "Chiisai taoru wa atama no ue ni okimasu.", "Handuk kecil ditaruh di atas kepala."]] },
    { x: 66, y: 78, aksi: "info", label: "Tempat istirahat 休憩所", kata: [["お風呂の後で、水を飲みましょう。", "O-furo no ato de, mizu o nomimashō.", "Sesudah berendam, ayo minum air."], ["ここで少し休みます。", "Koko de sukoshi yasumimasu.", "Saya istirahat sebentar di sini."], ["気持ちよかったです。", "Kimochi yokatta desu.", "Segar sekali rasanya."]] },
    { x: 50, y: 62, aksi: "info", label: "Anak tangga 段差", kata: [["段差に気をつけてください。", "Dansa ni ki o tsukete kudasai.", "Hati-hati ada undakan."], ["床がぬれていて、すべりやすいです。", "Yuka ga nurete ite, suberiyasui desu.", "Lantainya basah, jadi licin."], ["走らないでください。", "Hashiranaide kudasai.", "Jangan berlari."]] },
    { x: 58, y: 54, aksi: "info", label: "Lampu kertas 行灯", kata: [["ここは明るくて、静かですね。", "Koko wa akarukute, shizuka desu ne.", "Di sini terang dan tenang, ya."], ["夜の温泉もいいですね。", "Yoru no onsen mo ii desu ne.", "Onsen malam hari juga enak, ya."]] },
    { x: 70, y: 35, aksi: "info", label: "Rak sepatu 靴箱", kata: [["靴を脱いで、靴箱に入れてください。", "Kutsu o nuide, kutsubako ni irete kudasai.", "Lepas sepatu, lalu masukkan ke rak sepatu."], ["かぎは手首につけます。", "Kagi wa tekubi ni tsukemasu.", "Kuncinya dipakai di pergelangan tangan."], ["一人いくらですか。", "Hitori ikura desu ka.", "Satu orang berapa?"]] },
    { x: 28, y: 85, aksi: "info", label: "Pancuran air panas 湯口", kata: [["お湯はどこから来ますか。", "O-yu wa doko kara kimasu ka.", "Air panasnya dari mana?"], ["長く入らないでください。", "Nagaku hairanaide kudasai.", "Jangan berendam terlalu lama."], ["このお湯は飲めません。", "Kono o-yu wa nomemasen.", "Air panas ini tidak bisa diminum."]] },
  ]),
  pelabuhan: {
    bg: "sendagi/pelabuhan", varian: "jam", ratio: "1344/756", luas: 1800, nama: "Dunia King SSW", spawn: [50, 76], spawnDari: Object.fromEntries(["kerajaan", "sekolah", "ueno", "tokyotower", "akihabara", "asakusa", "haneda", "shibuya", "shinjuku"].map(k => [k, [50, 90]])), induk: "kerajaan",   // didatangi naik bus
    titik: [
      { x: 50, y: 97, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("pelabuhan") },
      ...KAPAL.map(k => k.pulau
        ? { x: k.x, y: k.y, ky: k.ky, aksi: "masuk", ke: k.pulau, label: "⛵ " + k.nama, nama: k.nama, ikon: k.ikon, slug: k.slug }
        : { x: k.x, y: k.y, ky: k.ky, aksi: "route", route: "ssw-peta/" + k.ssw, label: "⛵ " + k.nama, nama: k.nama, ikon: k.ikon, slug: k.slug }),
    ],
  },
  "pulau-restoran": pulau("restoran", "Pulau Restoran", K("restoran").ssw),
  "pulau-kaigo": pulau("kaigo", "Pulau Perawatan (Kaigo)", K("kaigo").ssw),
  "pulau-kereta": pulau("kereta", "Pulau Kereta", K("kereta").ssw),
  "pulau-konstruksi": pulau("konstruksi", "Pulau Konstruksi", K("konstruksi").ssw),
  "pulau-perikanan": pulau("perikanan", "Pulau Perikanan", K("perikanan").ssw),
  "pulau-pertanian": pulau("pertanian", "Pulau Pertanian", K("pertanian").ssw),
  "pulau-kebersihan": pulau("kebersihan", "Pulau Kebersihan Gedung", K("kebersihan").ssw),
  "pulau-makanan": pulau("makanan", "Pulau Manufaktur Makanan", K("makanan").ssw),
  "pulau-akomodasi": pulau("akomodasi", "Pulau Akomodasi", K("akomodasi").ssw),
  "pulau-peternakan": pulau("peternakan", "Pulau Peternakan", K("peternakan").ssw),
  "pulau-mobil": pulau("mobil", "Pulau Perawatan Mobil", K("mobil").ssw),
  "pulau-industri": pulau("industri", "Pulau Manufaktur Industri", K("industri").ssw),
  "pulau-kayu": pulau("kayu", "Pulau Industri Kayu", K("kayu").ssw),
  "pulau-angkutan": pulau("angkutan", "Pulau Transportasi Mobil", K("angkutan").ssw),
  "pulau-hutan": pulau("hutan", "Pulau Kehutanan", K("hutan").ssw),
  "pulau-perkapalan": pulau("perkapalan", "Pulau Perkapalan", K("perkapalan").ssw),
  "pulau-logistik": pulau("logistik", "Pulau Logistik", K("logistik").ssw),
  "pulau-daurulang": pulau("daurulang", "Pulau Daur Ulang", K("daurulang").ssw),
  "pulau-linen": pulau("linen", "Pulau Linen", K("linen").ssw),
  "pulau-penerbangan": pulau("penerbangan", "Pulau Penerbangan", K("penerbangan").ssw),
  /* rumah pemain: halaman asrama (ada pojok merokok) -> kamar */
  halaman: {
    bg: "sendagi/halaman", varian: "musim", ratio: "1344/756", luas: 1800, dekat: 1, jumlah: 5, nama: "Halaman Shirose House", spawn: [50, 88], spawnDari: { kerajaan: [50, 88] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 50, y: 96, aksi: "keluar", label: "Ke Sendagi" },
      { x: 50, y: 53, aksi: "masuk", ke: "kamar", label: "Rumah kamu" },
      { x: 37, y: 69, aksi: "kelas", label: "Papan info", menu: [{ label: "Pilih Level N5–N1", route: "pilih-level" }, { label: "Peringkat", route: "leaderboard" }] },
      { x: 58.5, y: 65, aksi: "npc", npc: "shien", label: "Kak Nisa" },
      { x: 82, y: 74, aksi: "info", asap: 1, label: "Tempat ngerokok 喫煙所", tombol: "🚬 Nongkrong di 喫煙所", kata: [["ここでタバコを吸ってもいいですか。", "Koko de tabako o sutte mo ii desu ka.", "Boleh merokok di sini?"], ["ライターを貸してください。", "Raitā o kashite kudasai.", "Tolong pinjamkan korek."]], catatan: "Di Jepang merokok baru boleh mulai umur 20 tahun, dan di tempat umum hanya di area bertanda 喫煙所." },
      { x: 65.6, y: 69, aksi: "info", label: "Mesin minuman 自動販売機", kata: [["温かいお茶が飲みたいです。", "Atatakai ocha ga nomitai desu.", "Saya ingin minum teh hangat."]] },
      { x: 17.0, y: 75.0, aksi: "info", label: "Parkir sepeda 駐輪場", kata: [["ここに自転車を止めてもいいですか。", "Koko ni jitensha o tomete mo ii desu ka.", "Boleh parkir sepeda di sini?"], ["自転車のかぎをかけてください。", "Jitensha no kagi o kakete kudasai.", "Tolong kunci sepedanya."], ["夜はライトをつけてください。", "Yoru wa raito o tsukete kudasai.", "Malam hari tolong nyalakan lampu."]] },
      { x: 31.0, y: 63.0, aksi: "info", label: "Kolam kecil 池", kata: [["池に魚がいます。", "Ike ni sakana ga imasu.", "Ada ikan di kolam."], ["池に石を投げないでください。", "Ike ni ishi o nagenaide kudasai.", "Jangan lempar batu ke kolam."]] },
      { x: 60.5, y: 56.0, aksi: "info", label: "Kotak surat 郵便受け", kata: [["手紙が来ていますよ。", "Tegami ga kite imasu yo.", "Ada surat datang, lho."], ["部屋の番号は何番ですか。", "Heya no bangō wa nanban desu ka.", "Nomor kamarnya berapa?"], ["郵便受けに名前を書きます。", "Yūbinuke ni namae o kakimasu.", "Saya tulis nama di kotak surat."]] },
      { x: 14.0, y: 84.5, aksi: "info", label: "Bangku ベンチ", kata: [["ここに座ってもいいですか。", "Koko ni suwatte mo ii desu ka.", "Boleh duduk di sini?"], ["少し休みましょう。", "Sukoshi yasumimashō.", "Ayo istirahat sebentar."]] },
      { x: 36.0, y: 82.0, aksi: "info", label: "Pohon sakura 桜の木", kata: [["春に桜が咲きます。", "Haru ni sakura ga sakimasu.", "Sakura mekar di musim semi."], ["一緒にお花見をしませんか。", "Issho ni ohanami o shimasen ka.", "Mau hanami bareng?"]] },
      { x: 44.0, y: 85.0, aksi: "info", label: "Gerbang asrama 寮の門", kata: [["ここは白瀬館です。", "Koko wa Shirose-kan desu.", "Ini Shirose-kan."], ["寮は何時に閉まりますか。", "Ryō wa nanji ni shimarimasu ka.", "Asrama tutup jam berapa?"], ["夜は静かにしてください。", "Yoru wa shizuka ni shite kudasai.", "Malam hari tolong tenang."]] },
    ],
  },
  kamar: {
    bg: "sendagi/kamar", varian: "jam", ratio: "1344/756", nama: "Kamar kamu", spawn: [50.0, 77.3], induk: "halaman",
    titik: [
      { x: 50.0, y: 82.3, aksi: "keluar", label: "Ke halaman" },
      { x: 40.1, y: 41.2, kecil: 1, aksi: "kelas", label: "Meja belajar", menu: [{ label: "🧠 Hafalan", route: "hafalan" }, { label: "📘 Materi", route: "materi" }, { label: "📝 Ujian", route: "ujian" }] },
      { x: 24.5, y: 58.3, kecil: 1, aksi: "route", route: "wardrobe", label: "Lemari · Ganti baju" },
      { x: 57.2, y: 35.7, kecil: 1, aksi: "kelas", label: "TV & konsol game", tv: 1, tanya: "Pilih saluran:", menu: [{ label: "🏯 Masuk dunia game · Kerajaan Shirose", ke: "miyako" }, { label: "👹 Lawan monster & bos", ke: "arena" }, { label: "🛩️ Shirose Tokyo dari atas", fn: "terbang" }, { label: "🎮 Game lain", menu: GAME }] },
      { x: 24.1, y: 46.8, aksi: "tidur", label: "Kasur", tombol: "🛏️ Tidur" },
      { x: 69.5, y: 37.8, aksi: "masak", label: "Dapur", tombol: "🍳 Masak" },
      { x: 51.4, y: 64.5, kecil: 1, aksi: "kelas", label: "Buku jadwal", menu: [{ label: "🗓️ Silabus", route: "sylabus" }, { label: "⏰ Jadwal belajar", route: "sylabus-jadwal" }, { label: "📅 Kalender belajarku", route: "kalender" }] },
      { x: 31.3, y: 68.1, aksi: "olahraga", label: "Olahraga", tombol: "💪 Olahraga" },
      { x: 81.6, y: 67.5, kecil: 1, aksi: "kelas", label: "Foto-foto Jepang", menu: [{ label: "🗾 Seputar Jepang", route: "lainnya" }, { label: "🎌 Budaya Jepang", route: "budaya" }, { label: "🗺️ Wisata Jepang", route: "peta" }, { label: "💴 Info gaji & nenkin", route: "info-jepang" }] },
      { x: 76.0, y: 79.3, aksi: "info", label: "Akuarium 水槽", kata: [["水がきれいですね。", "Mizu ga kirei desu ne.", "Airnya jernih, ya."]] },
      /* rutinitas harian (js/dunia-rumah.js) */
      { x: 66.0, y: 28.0, kecil: 1, aksi: "dn", fn: "pagi", tombol: "🪥 Rutinitas pagi", label: "Wastafel" },
      { x: 42.0, y: 68.5, kecil: 1, aksi: "dn", fn: "mandi", tombol: "🛁 Mandi", label: "Perlengkapan mandi" },
      { x: 82.5, y: 47.0, kecil: 1, aksi: "dn", fn: "cuci", tombol: "🧺 Cuci baju", label: "Mesin cuci" },
      { x: 47.5, y: 32.5, kecil: 1, aksi: "dn", fn: "gomi", tombol: "🗑️ Pilah sampah", label: "Tempat sampah" },
      { x: 64.5, y: 76.5, kecil: 1, aksi: "dn", fn: "berangkat", tombol: "👟 Siap keluar", label: "Rak sepatu" },
    ],
  },
  konbini: {
    bg: "sendagi/konbini", varian: "jam", ratio: "1344/756", jumlah: 3, nama: "Shirose Mart", spawn: [50.0, 77.3], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 50.0, y: 82.3, aksi: "keluar", label: "Keluar" },
      { x: 77.1, y: 52.0, nx: 76.2, ny: 43.5, npc: "kasir", aksi: "fitur", dalam: 1, label: "Kasir · Shop", route: "shop" },
      { x: 25.7, y: 38.0, aksi: "info", label: "Minuman 飲み物", kata: [["お茶を二本ください。", "Ocha o nihon kudasai.", "Minta dua botol teh."], ["冷たい水はどこですか。", "Tsumetai mizu wa doko desu ka.", "Air dingin di mana?"]] },
      { x: 50.7, y: 38.7, aksi: "info", label: "Onigiri & bento", kata: [["お弁当を温めますか。", "O-bentō o atatamemasu ka.", "Bentonya mau dihangatkan?"], ["鮭のおにぎりを一つください。", "Sake no onigiri o hitotsu kudasai.", "Minta satu onigiri salmon."], ["お箸をつけてください。", "O-hashi o tsukete kudasai.", "Tolong sertakan sumpit."]] },
      { x: 28.0, y: 52.5, aksi: "info", label: "Camilan お菓子", kata: [["このお菓子は甘いですか。", "Kono okashi wa amai desu ka.", "Camilan ini manis?"], ["豚肉が入っていますか。", "Butaniku ga haitte imasu ka.", "Ada daging babinya?"]] },
      { x: 26.2, y: 71.9, aksi: "info", label: "Mi cup カップ麺", kata: [["お湯はありますか。", "O-yu wa arimasu ka.", "Ada air panas?"], ["三分待ってください。", "Sanpun matte kudasai.", "Tunggu tiga menit."]] },
      { x: 56.0, y: 67.0, aksi: "info", label: "Es krim アイス", kata: [["アイスを食べましょう。", "Aisu o tabemashō.", "Ayo makan es krim."]] },
      { x: 82.7, y: 70.5, aksi: "info", label: "Majalah 雑誌", kata: [["この雑誌はいくらですか。", "Kono zasshi wa ikura desu ka.", "Majalah ini berapa harganya?"]] },
      { x: 60.7, y: 43.4, aksi: "info", label: "Kopi & ATM", kata: [["ホットコーヒーのＭをください。", "Hotto kōhī no emu o kudasai.", "Minta kopi panas ukuran M."]] },
      { x: 14.5, y: 38.0, aksi: "info", label: "Bahan masak 食材", kata: [["豆腐と卵を買います。", "Tōfu to tamago o kaimasu.", "Saya beli tahu dan telur."], ["今晩はカレーを作ります。", "Konban wa karē o tsukurimasu.", "Malam ini saya masak kari."]] },
      { x: 35.5, y: 80.5, aksi: "info", label: "Tempat sampah ゴミ箱", kata: [["缶はこちらに捨ててください。", "Kan wa kochira ni sutete kudasai.", "Kaleng tolong dibuang di sini."], ["燃えるゴミはどれですか。", "Moeru gomi wa dore desu ka.", "Tempat sampah bakar yang mana?"], ["瓶と缶は分けてください。", "Bin to kan wa wakete kudasai.", "Tolong pisahkan botol kaca dan kaleng."]] },
      { x: 63.5, y: 79.5, aksi: "info", label: "Keranjang belanja かご", kata: [["かごはどこですか。", "Kago wa doko desu ka.", "Keranjangnya di mana?"], ["袋はいりません。", "Fukuro wa irimasen.", "Saya tidak perlu kantong plastik."], ["袋をください。", "Fukuro o kudasai.", "Minta kantong plastik."]] },
      { x: 66.0, y: 51.0, aksi: "info", label: "Rokok たばこ", kata: [["十番のたばこをください。", "Jūban no tabako o kudasai.", "Minta rokok nomor sepuluh."], ["画面のボタンを押してください。", "Gamen no botan o oshite kudasai.", "Tolong tekan tombol di layar."]], catatan: "Rokok di konbini dipesan dengan menyebut nomornya. Kasir meminta kamu menekan tombol konfirmasi umur di layar, karena rokok baru boleh mulai umur 20 tahun." },
      { x: 70.0, y: 58.5, aksi: "info", label: "Antrean kasir レジの列", kata: [["次の方、どうぞ。", "Tsugi no kata, dōzo.", "Silakan, berikutnya."], ["こちらに並んでください。", "Kochira ni narande kudasai.", "Silakan antre di sini."], ["カードで払えますか。", "Kādo de haraemasu ka.", "Bisa bayar pakai kartu?"]] },
      { x: 88.0, y: 52.0, aksi: "info", label: "Oden & karaage おでん", kata: [["大根と卵をください。", "Daikon to tamago o kudasai.", "Minta lobak dan telur."], ["からあげを一つください。", "Karaage o hitotsu kudasai.", "Minta satu karaage."], ["これは何の肉ですか。", "Kore wa nan no niku desu ka.", "Ini daging apa?"]] },
    ],
  },
  klinik: {
    bg: "sendagi/klinik", varian: "jam", ratio: "1344/756", jumlah: 2, nama: "Klinik Sendagi", spawn: [50.0, 77.3], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 50.0, y: 82.3, aksi: "keluar", label: "Keluar" },
      { x: 74.4, y: 50.8, nx: 73.4, ny: 40.9, npc: "dokter", aksi: "fitur", dalam: 1, label: "Misi harian", route: "misi" },
      { x: 27.8, y: 48.4, aksi: "info", label: "Ranjang periksa 診察", kata: [["どこが痛いですか。", "Doko ga itai desu ka.", "Bagian mana yang sakit?"], ["昨日から熱があります。", "Kinō kara netsu ga arimasu.", "Saya demam sejak kemarin."], ["頭が痛いです。", "Atama ga itai desu.", "Kepala saya sakit."], ["口を開けてください。", "Kuchi o akete kudasai.", "Tolong buka mulutnya."]] },
      { x: 39.0, y: 38.0, aksi: "info", label: "Lemari obat 薬", kata: [["この薬は一日に三回飲んでください。", "Kono kusuri wa ichinichi ni sankai nonde kudasai.", "Minum obat ini tiga kali sehari."],  ["薬にアレルギーがあります。", "Kusuri ni arerugī ga arimasu.", "Saya punya alergi obat."]] },
      { x: 52.6, y: 38.7, aksi: "info", label: "Periksa mata 視力検査", kata: [["右ですか、左ですか。", "Migi desu ka, hidari desu ka.", "Kanan atau kiri?"], ["よく見えません。", "Yoku miemasen.", "Tidak terlihat jelas."]] },
      { x: 46.0, y: 63.4, aksi: "info", label: "Ruang tunggu 待合室", kata: [["ここで待ってください。", "Koko de matte kudasai.", "Silakan tunggu di sini."]], catatan: "Kartu asuransi lama (保険証) sudah tidak diterbitkan sejak Desember 2024." },
      { x: 38.0, y: 48.0, aksi: "info", label: "Kuesioner 問診票", kata: [["これを書いてください。", "Kore o kaite kudasai.", "Tolong isi ini."], ["書き方がわかりません。", "Kakikata ga wakarimasen.", "Saya tidak tahu cara mengisinya."], ["英語の紙はありますか。", "Eigo no kami wa arimasu ka.", "Ada formulir bahasa Inggris?"]] },
      { x: 60.0, y: 38.0, aksi: "info", label: "Dispenser air 水", kata: [["水を飲んでもいいですか。", "Mizu o nonde mo ii desu ka.", "Boleh minum air?"], ["紙コップはどこですか。", "Kami koppu wa doko desu ka.", "Gelas kertasnya di mana?"], ["薬は水で飲んでください。", "Kusuri wa mizu de nonde kudasai.", "Minum obatnya dengan air putih."]] },
      { x: 33.0, y: 36.0, aksi: "info", label: "Poster kesehatan 手洗い", kata: [["手を洗ってください。", "Te o aratte kudasai.", "Tolong cuci tangan."], ["うがいをしましょう。", "Ugai o shimashō.", "Ayo berkumur."], ["せきが出るときは、マスクをしてください。", "Seki ga deru toki wa, masuku o shite kudasai.", "Kalau batuk, tolong pakai masker."]] },
      { x: 66.0, y: 51.0, aksi: "info", label: "Resepsi 受付", kata: [["初めてです。", "Hajimete desu.", "Ini pertama kali saya ke sini."], ["予約していません。", "Yoyaku shite imasen.", "Saya tidak membuat janji."], ["マイナンバーカードを持っています。", "Mai nanbā kādo o motte imasu.", "Saya membawa kartu My Number."]] },
      { x: 72.0, y: 72.0, aksi: "info", label: "Pojok anak 子ども", kata: [["子どもが熱を出しました。", "Kodomo ga netsu o dashimashita.", "Anak saya demam."], ["何歳ですか。", "Nansai desu ka.", "Umurnya berapa?"], ["ここで静かに遊んでね。", "Koko de shizuka ni asonde ne.", "Main dengan tenang di sini, ya."]] },
      { x: 22.0, y: 72.0, aksi: "info", label: "Kursi roda 車いす", kata: [["車いすを借りられますか。", "Kurumaisu o kariraremasu ka.", "Bisa pinjam kursi roda?"], ["足がとても痛いです。", "Ashi ga totemo itai desu.", "Kaki saya sakit sekali."], ["歩けません。", "Arukemasen.", "Saya tidak bisa berjalan."]] },
    ],
  },
  kafe: {
    bg: "sendagi/kafe", varian: "jam", ratio: "1344/756", jumlah: 2, nama: "Kafe Cerita", spawn: [50.0, 77.3], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 50.0, y: 82.3, aksi: "keluar", label: "Keluar" },
      { x: 69.1, y: 48.9, nx: 68.3, ny: 39.0, npc: "barista", aksi: "fitur", dalam: 1, label: "Cerita & Berita", route: "cerita" },
      { x: 26.6, y: 42.4, aksi: "info", label: "Rak buku 本棚", kata: [["この本を借りてもいいですか。", "Kono hon o karite mo ii desu ka.", "Boleh saya pinjam buku ini?"]] },
      { x: 48.0, y: 46.1, aksi: "info", label: "Meja tamu", kata: [["ホットコーヒーをお願いします。", "Hotto kōhī o onegai shimasu.", "Minta kopi panas."], ["ケーキセットはいくらですか。", "Kēki setto wa ikura desu ka.", "Paket kuenya berapa?"]] },
      { x: 28.0, y: 67.4, aksi: "info", label: "Meja jendela", kata: [["ここに座ってもいいですか。", "Koko ni suwatte mo ii desu ka.", "Boleh duduk di sini?"], ["ワイファイはありますか。", "Waifai wa arimasu ka.", "Ada Wi-Fi?"]] },
      { x: 60.0, y: 48.0, aksi: "info", label: "Etalase kue ケーキ", kata: [["どのケーキがおすすめですか。", "Dono kēki ga osusume desu ka.", "Kue mana yang direkomendasikan?"], ["いちごのケーキを一つください。", "Ichigo no kēki o hitotsu kudasai.", "Minta satu kue stroberi."], ["持ち帰りできますか。", "Mochikaeri dekimasu ka.", "Bisa dibawa pulang?"]] },
      { x: 78.0, y: 48.0, aksi: "info", label: "Mesin kopi コーヒー", kata: [["アイスコーヒーをください。", "Aisu kōhī o kudasai.", "Minta kopi dingin."], ["砂糖とミルクはいりません。", "Satō to miruku wa irimasen.", "Tidak usah gula dan susu."], ["一番小さいサイズでお願いします。", "Ichiban chiisai saizu de onegai shimasu.", "Ukuran paling kecil, ya."]] },
      { x: 56.0, y: 58.0, aksi: "info", label: "Papan menu メニュー", kata: [["コーヒーは三百円です。", "Kōhī wa sanbyaku-en desu.", "Kopi tiga ratus yen."], ["本日のケーキセットは何ですか。", "Honjitsu no kēki setto wa nan desu ka.", "Paket kue hari ini apa?"], ["抹茶ラテを一つお願いします。", "Matcha rate o hitotsu onegai shimasu.", "Minta satu matcha latte."]] },
      { x: 54.0, y: 36.0, aksi: "info", label: "Gramofon 音楽", kata: [["いい音楽ですね。", "Ii ongaku desu ne.", "Musiknya enak, ya."], ["これは古いレコードです。", "Kore wa furui rekōdo desu.", "Ini piringan hitam lama."], ["音を少し小さくしてください。", "Oto o sukoshi chiisaku shite kudasai.", "Tolong kecilkan suaranya sedikit."]] },
      { x: 26.0, y: 77.0, aksi: "info", label: "Sofa ソファ", kata: [["ソファで本を読みます。", "Sofa de hon o yomimasu.", "Saya membaca buku di sofa."], ["荷物を置いてもいいですか。", "Nimotsu o oite mo ii desu ka.", "Boleh taruh barang di sini?"], ["ここは禁煙です。", "Koko wa kin'en desu.", "Di sini dilarang merokok."]] },
      { x: 57.0, y: 71.0, aksi: "info", label: "Meja bundar テーブル", kata: [["フォークをください。", "Fōku o kudasai.", "Minta garpu."], ["すみません、お会計お願いします。", "Sumimasen, o-kaikei onegai shimasu.", "Permisi, minta bonnya."], ["ごちそうさまでした。", "Gochisōsama deshita.", "Terima kasih atas hidangannya."]] },
      { x: 73.0, y: 69.0, aksi: "info", label: "Meja belajar 勉強", kata: [["ここで勉強してもいいですか。", "Koko de benkyō shite mo ii desu ka.", "Boleh belajar di sini?"], ["コンセントはありますか。", "Konsento wa arimasu ka.", "Ada colokan listrik?"], ["静かにしましょう。", "Shizuka ni shimashō.", "Ayo jaga ketenangan."]] },
      { x: 34.0, y: 48.0, aksi: "info", label: "Meja berdua 席", kata: [["二人です。", "Futari desu.", "Kami berdua."], ["窓の近くの席がいいです。", "Mado no chikaku no seki ga ii desu.", "Saya mau kursi dekat jendela."], ["お水のおかわりをお願いします。", "O-mizu no okawari o onegai shimasu.", "Minta tambah air putih lagi."]] },
    ],
  },
  ueno: {
    bg: "sendagi/ueno", varian: "musim", ratio: "1344/756", luas: 2700, jumlah: 12, nama: "Taman Ueno · Kolam Shinobazu", spawn: [46.6, 97.4], spawnDari: { nezu: [7, 33], ameyoko: [58.8, 92.5], kebun: [45, 34] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 58.9, y: 97, aksi: "masuk", ke: "ameyoko", label: "Jalan ke Ameyoko アメ横" },
      { x: 4.4, y: 28.6, aksi: "masuk", ke: "nezu", label: "Ke Nezu" },
      { x: 35.4, y: 99, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("ueno") },
      { x: 31.6, y: 65.6, aksi: "info", label: "Balai Benten 弁天堂", kata: [["このお寺は古いです。", "Kono o-tera wa furui desu.", "Kuil ini tua."]] },
      { x: 26.6, y: 64.2, aksi: "info", label: "Sewa perahu 貸ボート", kata: [["ボートに乗りましょう。", "Bōto ni norimashō.", "Ayo naik perahu."], ["一時間いくらですか。", "Ichijikan ikura desu ka.", "Satu jam berapa?"]] },
      { x: 43.6, y: 75, aksi: "info", label: "Teratai 蓮", kata: [["夏に蓮の花が咲きます。", "Natsu ni hasu no hana ga sakimasu.", "Bunga teratai mekar di musim panas."], ["不忍池はとても広いです。", "Shinobazu no ike wa totemo hiroi desu.", "Kolam Shinobazu sangat luas."]] },
      { x: 56, y: 69.4, aksi: "info", label: "Patung Saigo 西郷隆盛像", kata: [["この人は誰ですか。", "Kono hito wa dare desu ka.", "Orang ini siapa?"]] },
      { x: 62.6, y: 67.8, aksi: "info", label: "Warung dango", kata: [["お団子を二本ください。", "O-dango o nihon kudasai.", "Minta dua tusuk dango."]] },
      { x: 52.8, y: 79.6, aksi: "route", route: "peta", label: "Wisata Jepang" },
      { x: 71.6, y: 17.6, aksi: "info", label: "Museum Nasional 国立博物館", kata: [["大人一人、いくらですか。", "Otona hitori, ikura desu ka.", "Dewasa satu orang berapa?"], ["中は静かにしてください。", "Naka wa shizuka ni shite kudasai.", "Di dalam, harap tenang."]] },
      { x: 71, y: 31, aksi: "info", label: "Paus biru シロナガスクジラ", kata: [["とても大きいですね。", "Totemo ōkii desu ne.", "Besar sekali, ya."], ["一緒に写真を撮りましょう。", "Issho ni shashin o torimashō.", "Ayo foto bersama."]] },
      { x: 45, y: 30.6, aksi: "masuk", ke: "kebun", label: "Kebun binatang Ueno 上野動物園" },
      { x: 57.6, y: 34.4, aksi: "info", label: "Alun-alun air mancur 噴水", kata: [["水がきれいですね。", "Mizu ga kirei desu ne.", "Airnya bersih, ya."], ["一緒に写真を撮りましょう。", "Issho ni shashin o torimashō.", "Ayo foto bersama."]] },
      { x: 60.2, y: 32.4, aksi: "info", label: "Yatai 屋台", kata: [["たこ焼きを一つください。", "Takoyaki o hitotsu kudasai.", "Minta takoyaki satu porsi."], ["焼き鳥を三本ください。", "Yakitori o sanbon kudasai.", "Minta tiga tusuk yakitori."], ["焼きそばを一つください。", "Yakisoba o hitotsu kudasai.", "Minta yakisoba satu."]], catatan: "Di alun-alun air mancur hampir tiap akhir pekan ada festival: deretan kios yatai mengelilingi kolam." },
      { x: 22.4, y: 42.8, aksi: "info", label: "Panda パンダ", kata: [["とてもかわいいですね。", "Totemo kawaii desu ne.", "Lucu banget, ya."], ["大きい声で話さないでください。", "Ōkii koe de hanasanaide kudasai.", "Tolong jangan bicara keras-keras."]] },
      { x: 30, y: 37.6, aksi: "info", label: "Kuil Toshogu 上野東照宮", kata: [["明るくてきれいですね。", "Akarukute kirei desu ne.", "Terang dan indah, ya."], ["ここにお金を入れて、お祈りします。", "Koko ni o-kane o irete, o-inori shimasu.", "Masukkan uang di sini, lalu berdoa."]] },
      { x: 50.4, y: 59.8, aksi: "info", label: "Kiyomizu Kannon-do 清水観音堂", kata: [["上から池が見えます。", "Ue kara ike ga miemasu.", "Dari atas terlihat kolamnya."], ["古いお寺ですね。", "Furui o-tera desu ne.", "Kuilnya tua, ya."]] },
      { x: 66, y: 44.4, aksi: "info", label: "Museum Seni Barat 西洋美術館", kata: [["この絵はだれがかきましたか。", "Kono e wa dare ga kakimashita ka.", "Siapa yang melukis ini?"], ["写真を撮ってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya memotret?"]] },
      { x: 80.6, y: 69, aksi: "info", label: "Stasiun Ueno 上野駅", kata: [["次の電車は何時ですか。", "Tsugi no densha wa nan-ji desu ka.", "Kereta berikutnya jam berapa?"], ["電車で行きます。", "Densha de ikimasu.", "Saya pergi naik kereta."]] },
    ],
  },
  /* Kebun Binatang Ueno (model: tools/dunia-kyoto/kebun.py): taman timur di bukit, taman barat di tepi kolam, disambung Jembatan Isoppu */
  kebun: {
    bg: "sendagi/kebun", varian: "musim", ratio: "1344/756", luas: 2700, jumlah: 12, nama: "上野動物園 · Kebun Binatang Ueno", spawn: [80, 34.6], spawnDari: { ueno: [87.5, 35.4], nezu: [9, 65.5] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 92.4, y: 36.4, aksi: "masuk", ke: "ueno", label: "Ke Taman Ueno 上野公園" },
      { x: 6.4, y: 65.6, aksi: "masuk", ke: "nezu", label: "Ke Nezu" },
      { x: 3.4, y: 71.4, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("kebun") },
      { x: 29.4, y: 57, aksi: "info", label: "Panda パンダ", kata: [["とてもかわいいですね。", "Totemo kawaii desu ne.", "Lucu banget, ya."], ["大きい声で話さないでください。", "Ōkii koe de hanasanaide kudasai.", "Tolong jangan bicara keras-keras."]] },
      { x: 70.8, y: 32.4, aksi: "info", label: "Gajah ゾウ", kata: [["とても大きいですね。", "Totemo ōkii desu ne.", "Besar sekali, ya."], ["写真を撮ってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya memotret?"]] },
      { x: 56, y: 32.4, aksi: "info", label: "Gunung monyet サル山", kata: [["一緒に写真を撮りましょう。", "Issho ni shashin o torimashō.", "Ayo foto bersama."], ["走らないでください。", "Hashiranaide kudasai.", "Jangan berlari."]] },
      { x: 86.4, y: 29, aksi: "info", label: "Beruang kutub ホッキョクグマ", kata: [["水がきれいですね。", "Mizu ga kirei desu ne.", "Airnya bersih, ya."], ["とてもかわいいですね。", "Totemo kawaii desu ne.", "Lucu banget, ya."]] },
      { x: 56.2, y: 16.6, aksi: "info", label: "Harimau トラ", kata: [["気をつけてください。危ないです。", "Ki o tsukete kudasai. Abunai desu.", "Hati-hati. Berbahaya."], ["写真を撮ってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya memotret?"]] },
      { x: 71.6, y: 16.6, aksi: "info", label: "Gorila ゴリラ", kata: [["とても大きいですね。", "Totemo ōkii desu ne.", "Besar sekali, ya."], ["ここでは静かにしてください。", "Koko de wa shizuka ni shite kudasai.", "Di sini harap tenang."]] },
      { x: 43.6, y: 59.4, aksi: "info", label: "Penguin ペンギン", kata: [["とてもかわいいですね。", "Totemo kawaii desu ne.", "Lucu banget, ya."], ["水がきれいですね。", "Mizu ga kirei desu ne.", "Airnya bersih, ya."]] },
      { x: 19.4, y: 66.8, aksi: "info", label: "Burung shoebill ハシビロコウ", kata: [["ここはとても静かですね。", "Koko wa totemo shizuka desu ne.", "Di sini sangat tenang, ya."], ["写真を撮ってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya memotret?"]] },
      { x: 28.6, y: 67, aksi: "info", label: "Flamingo フラミンゴ", kata: [["とてもかわいいですね。", "Totemo kawaii desu ne.", "Lucu banget, ya."], ["一緒に写真を撮りましょう。", "Issho ni shashin o torimashō.", "Ayo foto bersama."]] },
      { x: 16, y: 81.8, aksi: "info", label: "Jerapah & zebra キリン・シマウマ", kata: [["とても高いですね。", "Totemo takai desu ne.", "Tinggi sekali, ya."], ["写真を撮ってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya memotret?"]] },
      { x: 30.6, y: 75.4, aksi: "info", label: "Kuda nil & badak カバ・サイ", kata: [["とても大きいですね。", "Totemo ōkii desu ne.", "Besar sekali, ya."], ["池の水は冷たいです。", "Ike no mizu wa tsumetai desu.", "Air kolamnya dingin."]] },
      { x: 18.6, y: 93.4, aksi: "info", label: "Rumah reptil 両生爬虫類館", kata: [["中は静かにしてください。", "Naka wa shizuka ni shite kudasai.", "Di dalam, harap tenang."], ["触らないでください。", "Sawaranaide kudasai.", "Tolong jangan disentuh."]] },
      { x: 76.4, y: 74, aksi: "info", label: "Kebun binatang anak こども動物園", kata: [["とてもかわいいですね。", "Totemo kawaii desu ne.", "Lucu banget, ya."], ["手を洗ってください。", "Te o aratte kudasai.", "Tolong cuci tangan."]] },
      { x: 57.8, y: 61.6, aksi: "info", label: "Jembatan Isoppu いそっぷ橋", kata: [["景色がきれいですね。", "Keshiki ga kirei desu ne.", "Pemandangannya indah, ya."]] },
      { x: 68.4, y: 49, aksi: "info", label: "Kuil Toshogu 上野東照宮", kata: [["明るくてきれいですね。", "Akarukute kirei desu ne.", "Terang dan indah, ya."], ["ここにお金を入れて、お祈りします。", "Koko ni okane o irete, o-inori shimasu.", "Masukkan uang di sini, lalu berdoa."]] },
      { x: 67.4, y: 63.6, aksi: "info", label: "Toko oleh-oleh お土産", kata: [["お土産を買いたいです。", "Omiyage o kaitai desu.", "Saya mau beli oleh-oleh."], ["全部でいくらですか。", "Zenbu de ikura desu ka.", "Semuanya berapa?"]] },
      { x: 46, y: 68.6, aksi: "info", label: "Kolam pelikan ペリカン", kata: [["池に魚がいます。", "Ike ni sakana ga imasu.", "Ada ikan di kolam."], ["池に石を投げないでください。", "Ike ni ishi o nagenaide kudasai.", "Jangan lempar batu ke kolam."]] },
    ],
  },
  /* Tokyo ramai: Shibuya & Shinjuku (model: tools/dunia-kyoto/shibuya.py), dicapai dengan bus dari Sendagi, saling terhubung dengan kereta */
  shibuya: {
    bg: "sendagi/shibuya", varian: "musim", ratio: "1344/756", luas: 2400, nama: "Shibuya", spawn: [31.5, 96], spawnDari: { shinjuku: [86.4, 91] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 86.4, y: 88.6, aksi: "kelas", label: "Stasiun Shibuya", tanya: "Mau naik kereta ke mana?", menu: "PULANG" },
      { x: 23, y: 97.4, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("shibuya") },
      { x: 61.5, y: 86, aksi: "info", label: "Patung Hachiko ハチ公", kata: [["銅像の前で会いましょう。", "Dōzō no mae de aimashō.", "Mari bertemu di depan patung."], ["とてもかわいいですね。", "Totemo kawaii desu ne.", "Lucu banget, ya."]] },
      { x: 48, y: 61, aksi: "info", label: "Penyeberangan Shibuya スクランブル交差点", kata: [["信号が青になりました。", "Shingō ga ao ni narimashita.", "Lampunya sudah hijau."],  ["人が多いですね。", "Hito ga ōi desu ne.", "Orangnya banyak, ya."]] },
      { x: 17, y: 59.5, aksi: "route", route: "shop", label: "Shirose 100 · Belanja" },
      { x: 47.6, y: 48, aksi: "route", route: "cerita", label: "Kafe & Buku · Cerita" },
      { x: 76.6, y: 23.6, aksi: "route", route: "choukai", label: "Toko Musik · Choukai" },
      { x: 39.2, y: 25, aksi: "route", route: "game", label: "Game Center" },
      { x: 28.2, y: 29.6, aksi: "info", label: "Gang ramen ラーメン横丁", kata: [["ラーメンを一つお願いします。", "Rāmen o hitotsu onegai shimasu.", "Minta satu ramen."], ["豚肉が入っていますか。", "Butaniku ga haitte imasu ka.", "Ada daging babinya?"]] },
      { x: 76.4, y: 55.4, aksi: "info", label: "Department store 百貨店", kata: [["これをください。", "Kore o kudasai.", "Saya mau yang ini."], ["もう少し大きいサイズはありますか。", "Mō sukoshi ōkii saizu wa arimasu ka.", "Ada ukuran yang sedikit lebih besar?"], ["カードで払えますか。", "Kādo de haraemasu ka.", "Bisa bayar pakai kartu?"]] },
      { x: 71.6, y: 82.4, aksi: "info", label: "Pos polisi 交番", kata: [["道を教えてください。", "Michi o oshiete kudasai.", "Tolong tunjukkan jalannya."], ["まっすぐ行って、右に曲がってください。", "Massugu itte, migi ni magatte kudasai.", "Jalan lurus, lalu belok kanan."]] },
    ],
  },
  shinjuku: {
    bg: "sendagi/shinjuku", varian: "musim", ratio: "1344/756", luas: 2400, nama: "Shinjuku", spawn: [59, 89.6], spawnDari: { shibuya: [20, 97] }, induk: "kerajaan", warga: WARGA.desa,
    titik: [
      { x: 17.6, y: 95.6, aksi: "kelas", label: "Stasiun Shinjuku", tanya: "Mau naik kereta ke mana?", menu: "PULANG" },
      { x: 62, y: 88.6, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("shinjuku") },
      { x: 50, y: 60, aksi: "info", label: "Gerbang Kabukicho 歌舞伎町", kata: [["夜の新宿はにぎやかです。", "Yoru no Shinjuku wa nigiyaka desu.", "Shinjuku di malam hari ramai."], ["けっこうです。", "Kekkō desu.", "Tidak, terima kasih (menolak ajakan)."], ["駅はどこですか。", "Eki wa doko desu ka.", "Stasiunnya di mana?"]], catatan: "Kalau ada orang di jalan yang mengajak masuk ke bar (客引き), tolak dengan sopan dan jalan terus." },
      { x: 50, y: 40.4, aksi: "info", label: "Bioskop naga 映画館", kata: [["大人二枚ください。", "Otona nimai kudasai.", "Minta dua tiket dewasa."],  ["映画は何時に始まりますか。", "Eiga wa nan-ji ni hajimarimasu ka.", "Filmnya mulai jam berapa?"]] },
      { x: 74, y: 34.6, aksi: "info", label: "Kucing raksasa 巨大な猫", kata: [["大きい猫が見えます。", "Ōkii neko ga miemasu.", "Terlihat kucing besar."], ["とてもかわいいですね。", "Totemo kawaii desu ne.", "Lucu banget, ya."], ["一緒に写真を撮りましょう。", "Issho ni shashin o torimashō.", "Ayo foto bersama."]] },
      { x: 17.6, y: 51, aksi: "info", label: "Gang kenangan 思い出横丁", kata: [["焼き鳥を三本ください。", "Yakitori o sanbon kudasai.", "Minta tiga tusuk yakitori."], ["お酒は飲めません。", "Osake wa nomemasen.", "Saya tidak bisa minum alkohol."], ["お茶をお願いします。", "Ocha o onegai shimasu.", "Minta teh."]], catatan: "Banyak kedai kecil di sini menyajikan alkohol dan daging babi. Tanya dulu: 豚肉が入っていますか。" },
      { x: 68.5, y: 47.5, aksi: "masuk", ke: "pachinko", label: "Pachinko" },
      { x: 76.5, y: 47.5, aksi: "masuk", ke: "diskotik", label: "Diskotik" },
      { x: 80.6, y: 65.6, aksi: "route", route: "kaiwa", label: "Golden Gai · Kaiwa" },
      { x: 61.4, y: 26.6, aksi: "route", route: "rangkuman", label: "Toko Buku · Rangkuman" },
      { x: 89.4, y: 34.4, aksi: "info", label: "Toko elektronik 家電量販店", kata: [["このカメラはいくらですか。", "Kono kamera wa ikura desu ka.", "Kamera ini berapa harganya?"], ["もう少し安くなりますか。", "Mō sukoshi yasuku narimasu ka.", "Bisa lebih murah sedikit?"], ["これをください。", "Kore o kudasai.", "Saya mau yang ini."]] },
      { x: 9.4, y: 34.4, aksi: "info", label: "Menara kembar 都庁", kata: [["とても高いですね。", "Totemo takai desu ne.", "Tinggi sekali, ya."], ["天気がいい日は富士山が見えます。", "Tenki ga ii hi wa Fuji-san ga miemasu.", "Kalau cuaca cerah, Gunung Fuji terlihat."]] },
      { x: 42, y: 87.6, aksi: "info", label: "Pos polisi 交番", kata: [["道を教えてください。", "Michi o oshiete kudasai.", "Tolong tunjukkan jalannya."], ["東口はどちらですか。", "Higashi-guchi wa dochira desu ka.", "Pintu keluar timur di sebelah mana?"], ["地図を見せてください。", "Chizu o misete kudasai.", "Tolong perlihatkan petanya."]] },
    ],
  },
  tokyotower: {
    bg: "sendagi/tokyotower", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 9, nama: "Tokyo Tower · Taman Shiba", spawn: [24, 88], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 18, y: 92, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("tokyotower") },
      { x: 50, y: 71.5, aksi: "info", polos: 1, label: "Tokyo Tower 東京タワー", kata: [["とても高いですね。", "Totemo takai desu ne.", "Tinggi sekali, ya."], ["大人二枚ください。", "Otona ni-mai kudasai.", "Minta dua tiket dewasa."], ["天気がいい日は富士山が見えます。", "Tenki ga ii hi wa Fujisan ga miemasu.", "Kalau cuaca cerah, Gunung Fuji kelihatan."]] },
      { x: 17, y: 57, aksi: "info", label: "Kuil Zojoji 増上寺", kata: [["増上寺は東京タワーの近くにあります。", "Zōjōji wa Tōkyō Tawā no chikaku ni arimasu.", "Kuil Zojoji ada di dekat Tokyo Tower."], ["門の前で写真を撮りましょう。", "Mon no mae de shashin o torimashō.", "Ayo berfoto di depan gerbang."]] },
      { x: 76, y: 62, aksi: "info", label: "Kafe 喫茶店", kata: [["窓から東京タワーが見えます。", "Mado kara Tōkyō Tawā ga miemasu.", "Dari jendela kelihatan Tokyo Tower."], ["アイスコーヒーを一つください。", "Aisu kōhī o hitotsu kudasai.", "Minta satu es kopi."]] },
      { x: 90, y: 62, aksi: "info", label: "Toko oleh-oleh お土産", kata: [["お土産を買いたいです。", "O-miyage o kaitai desu.", "Saya mau beli oleh-oleh."], ["これをください。", "Kore o kudasai.", "Saya mau yang ini."]] },
      { x: 73, y: 79, aksi: "info", label: "Kios krep クレープ", kata: [["いちごのクレープをください。", "Ichigo no kurēpu o kudasai.", "Minta krep stroberi."], ["ここで食べてもいいですか。", "Koko de tabete mo ii desu ka.", "Boleh makan di sini?"]] },
      { x: 31, y: 86, aksi: "info", label: "Koinobori こいのぼり", kata: [["五月五日はこどもの日です。", "Gogatsu itsuka wa Kodomo no Hi desu.", "Tanggal 5 Mei adalah Hari Anak."], ["とても大きいですね。", "Totemo ōkii desu ne.", "Besar sekali, ya."]] },
    ],
  },
  akihabara: {
    bg: "sendagi/akihabara", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 9, nama: "Akihabara · Kota Elektronik", spawn: [24, 88], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 18, y: 92, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("akihabara") },
      { x: 18.5, y: 60, aksi: "info", polos: 1, label: "Game center ゲームセンター", kata: [["ゲームが好きです。", "Gēmu ga suki desu.", "Saya suka game."], ["いっしょに遊びましょう。", "Issho ni asobimashō.", "Ayo main bareng."]] },
      { x: 3, y: 60, aksi: "info", polos: 1, label: "Toko elektronik 家電", kata: [["このカメラはいくらですか。", "Kono kamera wa ikura desu ka.", "Kamera ini berapa harganya?"], ["これをください。", "Kore o kudasai.", "Saya mau yang ini."]] },
      { x: 33.6, y: 60, aksi: "info", polos: 1, label: "Toko manga 漫画", kata: [["この漫画はおもしろいです。", "Kono manga wa omoshiroi desu.", "Manga ini seru."], ["漫画で日本語を勉強しています。", "Manga de Nihongo o benkyō shite imasu.", "Saya belajar bahasa Jepang lewat manga."]] },
      { x: 67, y: 60, aksi: "info", polos: 1, label: "Komponen radio ラジオ会館", kata: [["電池はどこにありますか。", "Denchi wa doko ni arimasu ka.", "Baterai ada di mana?"], ["小さいラジオがほしいです。", "Chiisai rajio ga hoshii desu.", "Saya mau radio kecil."]] },
      { x: 79.5, y: 60, aksi: "info", polos: 1, label: "Maid café メイド喫茶", kata: [["コーヒーを一つください。", "Kōhī o hitotsu kudasai.", "Minta satu kopi."], ["とてもかわいいですね。", "Totemo kawaii desu ne.", "Lucu banget, ya."], ["写真を撮ってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya memotret?"]] },
      { x: 92.8, y: 60, aksi: "info", polos: 1, label: "Stasiun Akihabara 秋葉原駅", kata: [["駅はどこですか。", "Eki wa doko desu ka.", "Stasiunnya di mana?"], ["電車で行きます。", "Densha de ikimasu.", "Saya pergi naik kereta."]] },
      { x: 64.8, y: 87, aksi: "info", label: "Kios takoyaki たこ焼き", kata: [["たこ焼きを一つください。", "Takoyaki o hitotsu kudasai.", "Minta satu porsi takoyaki."], ["とても熱いですよ。", "Totemo atsui desu yo.", "Panas banget, lho."]] },
    ],
  },
  asakusa: {
    bg: "sendagi/asakusa", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 9, nama: "Asakusa · Kuil Sensoji", spawn: [26, 89], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 18, y: 92, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("asakusa") },
      { x: 42, y: 91, aksi: "info", polos: 1, label: "Kaminarimon 雷門", kata: [["とても大きいですね。", "Totemo ōkii desu ne.", "Besar sekali, ya."], ["門の前で写真を撮りましょう。", "Mon no mae de shashin o torimashō.", "Ayo foto di depan gerbang."]] },
      { x: 42, y: 64, aksi: "info", label: "Jalan Nakamise 仲見世", kata: [["お土産を買いたいです。", "O-miyage o kaitai desu.", "Saya ingin beli oleh-oleh."], ["これは何ですか。", "Kore wa nan desu ka.", "Ini apa?"]] },
      { x: 42, y: 31.5, aksi: "info", label: "Kuil Sensoji 浅草寺", kata: [["古いお寺ですね。", "Furui o-tera desu ne.", "Kuilnya tua, ya."], ["人がたくさんいます。", "Hito ga takusan imasu.", "Orangnya banyak."]] },
      { x: 20.5, y: 47, aksi: "info", label: "Pagoda 五重塔", kata: [["あれは何ですか。", "Are wa nan desu ka.", "Yang di sana itu apa?"], ["とても高いですね。", "Totemo takai desu ne.", "Tinggi sekali, ya."]] },
      { x: 29.5, y: 39, aksi: "info", label: "Ramalan おみくじ", kata: [["おみくじは百円です。", "O-mikuji wa hyaku-en desu.", "Kertas ramalannya seratus yen."], ["今日はいい日です。", "Kyō wa ii hi desu.", "Hari ini hari yang baik."]] },
      { x: 27, y: 83, aksi: "info", label: "Toko senbei 煎餅", kata: [["せんべいはおいしいです。", "Senbei wa oishii desu.", "Senbei itu enak."], ["ここで食べてもいいですか。", "Koko de tabete mo ii desu ka.", "Boleh makan di sini?"]] },
      { x: 65, y: 91.5, aksi: "info", label: "Becak Jepang 人力車", kata: [["いっしょに乗りましょう。", "Issho ni norimashō.", "Ayo naik bareng."], ["一時間いくらですか。", "Ichi-jikan ikura desu ka.", "Satu jam berapa?"]] },
    ],
  },
  haneda: {   // tujuan kapal Penerbangan di pelabuhan, juga bisa didatangi naik bus
    bg: "sendagi/haneda", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 9, nama: "Bandara Haneda", spawn: [50, 76], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 18, y: 80, aksi: "kelas", label: "Halte bus", tanya: "Mau pergi ke mana?", menu: bus("haneda") },
      { x: 26.9, y: 67.5, aksi: "masuk", ke: "bandara", polos: 1, label: "Kedatangan 到着", kata: [["ここで待ってください。", "Koko de matte kudasai.", "Silakan tunggu di sini."],  ["この紙に名前と住所を書いてください。", "Kono kami ni namae to jūsho o kaite kudasai.", "Tolong tulis nama dan alamat di kertas ini."]] },
      { x: 73.1, y: 67.5, aksi: "info", polos: 1, label: "Keberangkatan 出発", kata: [["パスポートを見せてください。", "Pasupōto o misete kudasai.", "Tolong perlihatkan paspornya."],  ["窓側の席をお願いします。", "Madogawa no seki o onegai shimasu.", "Minta kursi dekat jendela."]] },
      { x: 6.5, y: 67.5, aksi: "info", polos: 1, label: "Stasiun monorel モノレール駅", kata: [["モノレールで浜松町まで行きます。", "Monorēru de Hamamatsuchō made ikimasu.", "Naik monorel sampai Hamamatsucho."], ["次の電車は何時ですか。", "Tsugi no densha wa nan-ji desu ka.", "Kereta berikutnya jam berapa?"]] },
      { x: 50, y: 80, aksi: "dn", fn: "latih", ssw: K("penerbangan").ssw, label: "Pelatihan 研修" },   // 20 hari Ground Handling (js/latih-ssw.js)
      { x: 66, y: 79.5, aksi: "info", label: "Taksi タクシー", kata: [["千駄木までお願いします。", "Sendagi made onegai shimasu.", "Tolong antar ke Sendagi."], ["ここで止めてください。", "Koko de tomete kudasai.", "Tolong berhenti di sini."]] },
    ],
  },
  bandara: {   // lobi kedatangan: titik 0-4 memutar ulang adegan cerita (js/dunia-bandara.js)
    bg: "sendagi/bandara", varian: "jam", ratio: "1344/756", jumlah: 4, nama: "Lobi Kedatangan Haneda", spawn: [50, 77.3], induk: "haneda", warga: WARGA.kerajaan,
    titik: [
      { x: 50, y: 82.3, aksi: "keluar", label: "Keluar" },
      { x: 80.5, y: 65.5, aksi: "bandara", n: 0, label: "Kios kode QR" },
      { x: 20.5, y: 57.5, aksi: "bandara", n: 1, label: "Imigrasi" },
      { x: 51.3, y: 53, aksi: "bandara", n: 2, label: "Pengambilan bagasi" },
      { x: 77.8, y: 48, aksi: "bandara", n: 3, label: "Bea cukai" },
      { x: 72, y: 77, nx: 78.4, ny: 76.2, npc: "shien", aksi: "bandara", n: 4, label: "Penjemput" },
      /* benda lain di lobi (bukan langkah): jaraknya >= 5% dari titik langkah */
      { x: 88.0, y: 46.0, aksi: "info", label: "Papan kedatangan 到着案内", kata: [["ジャカルタからの便は何時に着きますか。", "Jakaruta kara no bin wa nanji ni tsukimasu ka.", "Pesawat dari Jakarta tiba jam berapa?"], ["スラバヤからの便は遅れています。", "Surabaya kara no bin wa okurete imasu.", "Pesawat dari Surabaya terlambat."], ["到着は八時十分です。", "Tōchaku wa hachiji juppun desu.", "Tibanya jam delapan lewat sepuluh."]] },
      { x: 34.0, y: 36.0, aksi: "info", label: "Papan imigrasi 入国審査", kata: [["入国審査はどこですか。", "Nyūkoku shinsa wa doko desu ka.", "Pemeriksaan imigrasi di mana?"], ["パスポートを見せてください。", "Pasupōto o misete kudasai.", "Tolong tunjukkan paspor."], ["外国人の方はこちらに並んでください。", "Gaikokujin no kata wa kochira ni narande kudasai.", "Warga asing silakan antre di sini."]] },
      { x: 50.0, y: 33.0, aksi: "info", label: "Papan pengambilan bagasi 手荷物受取所", kata: [["荷物はどこで受け取りますか。", "Nimotsu wa doko de uketorimasu ka.", "Bagasi diambil di mana?"], ["私のスーツケースが出てきません。", "Watashi no sūtsukēsu ga dete kimasen.", "Koper saya belum keluar."], ["赤いスーツケースです。", "Akai sūtsukēsu desu.", "Kopernya warna merah."]] },
      { x: 67.0, y: 50.0, aksi: "info", label: "Papan bea cukai 税関", kata: [["申告するものはありますか。", "Shinkoku suru mono wa arimasu ka.", "Ada barang yang perlu dilaporkan?"], ["いいえ、ありません。", "Iie, arimasen.", "Tidak, tidak ada."], ["タバコは何本まで大丈夫ですか。", "Tabako wa nanbon made daijōbu desu ka.", "Rokok boleh dibawa sampai berapa batang?"]], catatan: "Rokok bebas bea sampai 200 batang. Lebih dari itu wajib dilaporkan (申告) di bea cukai." },
      { x: 37.5, y: 67.0, aksi: "info", label: "Troli bagasi カート", kata: [["カートはどこにありますか。", "Kāto wa doko ni arimasu ka.", "Troli ada di mana?"], ["荷物をカートに乗せます。", "Nimotsu o kāto ni nosemasu.", "Saya taruh bagasi di troli."]] },
      { x: 19.0, y: 80.0, aksi: "info", label: "Kursi tunggu 椅子", kata: [["この席は空いていますか。", "Kono seki wa aite imasu ka.", "Kursi ini kosong?"], ["ここで少し休みます。", "Koko de sukoshi yasumimasu.", "Saya istirahat sebentar di sini."]] },
      { x: 34.0, y: 79.5, aksi: "info", label: "Tempat sampah ゴミ箱", kata: [["ゴミ箱はどこですか。", "Gomibako wa doko desu ka.", "Tempat sampah di mana?"], ["ペットボトルはこちらです。", "Petto botoru wa kochira desu.", "Botol plastik di sebelah sini."]] },
      { x: 44.0, y: 79.0, aksi: "info", label: "Papan selamat datang ようこそ日本へ", kata: [["ようこそ日本へ。", "Yōkoso Nihon e.", "Selamat datang di Jepang."], ["日本は初めてです。", "Nihon wa hajimete desu.", "Ini pertama kali saya ke Jepang."], ["これからよろしくお願いします。", "Korekara yoroshiku onegaishimasu.", "Mohon bantuannya mulai sekarang."]] },
      { x: 63.0, y: 80.5, aksi: "info", label: "Tanaman hias 植物", kata: [["きれいな花ですね。", "Kirei na hana desu ne.", "Bunganya cantik, ya."], ["花に触らないでください。", "Hana ni sawaranaide kudasai.", "Jangan sentuh bunganya."]] },
    ],
  },
  baju: isi(dalam("baju", "Toko Baju", "penjahit", { label: "Shop & lemari", route: "shop" }), [
    { x: 39, y: 47, aksi: "info", label: "Kamar pas & cermin 試着室", kata: [["試着室はどこですか。", "Shichakushitsu wa doko desu ka.", "Kamar pas di mana?"], ["これを着てみてもいいですか。", "Kore o kite mite mo ii desu ka.", "Boleh saya coba pakai ini?"], ["ちょっと大きいです。もう少し小さいのはありますか。", "Chotto ōkii desu. Mō sukoshi chiisai no wa arimasu ka.", "Agak kebesaran. Ada yang sedikit lebih kecil?"]] },
    { x: 24, y: 57, aksi: "info", label: "Rak kaos Ｔシャツ", kata: [["このＴシャツは何色がありますか。", "Kono T-shatsu wa nani-iro ga arimasu ka.", "Kaos ini ada warna apa saja?"], ["青いのをください。", "Aoi no o kudasai.", "Minta yang biru."], ["洗濯機で洗えますか。", "Sentakki de araemasu ka.", "Bisa dicuci pakai mesin cuci?"]] },
    { x: 41, y: 56, aksi: "info", label: "Gantungan kemeja シャツ", kata: [["白いシャツを探しています。", "Shiroi shatsu o sagashite imasu.", "Saya sedang mencari kemeja putih."], ["仕事で着るシャツです。", "Shigoto de kiru shatsu desu.", "Kemeja untuk dipakai kerja."], ["長袖と半袖、どちらがいいですか。", "Nagasode to hansode, dochira ga ii desu ka.", "Lengan panjang atau lengan pendek, mana yang bagus?"]] },
    { x: 28, y: 80, aksi: "info", label: "Rak obral セール", kata: [["これはセールですか。", "Kore wa sēru desu ka.", "Ini sedang diskon?"], ["半額になっています。", "Hangaku ni natte imasu.", "Sudah jadi setengah harga."], ["全部でいくらですか。", "Zenbu de ikura desu ka.", "Semuanya berapa?"]] },
    { x: 18, y: 78, aksi: "info", label: "Manekin mantel コート", kata: [["冬はコートが必要です。", "Fuyu wa kōto ga hitsuyō desu.", "Musim dingin perlu mantel."], ["このコートは暖かいですか。", "Kono kōto wa atatakai desu ka.", "Mantel ini hangat?"], ["マフラーもありますか。", "Mafurā mo arimasu ka.", "Ada syal juga?"]] },
    { x: 61, y: 49, aksi: "info", label: "Kasir レジ", kata: [["カードで払えますか。", "Kādo de haraemasu ka.", "Bisa bayar pakai kartu?"], ["袋をください。", "Fukuro o kudasai.", "Minta kantong."], ["レシートをお願いします。", "Reshīto o onegai shimasu.", "Minta struknya."]] },
    { x: 71, y: 43, aksi: "info", label: "Rak sweter セーター", kata: [["このセーターはＬサイズですか。", "Kono sētā wa eru saizu desu ka.", "Sweter ini ukuran L?"], ["ほかの色を見せてください。", "Hoka no iro o misete kudasai.", "Tolong tunjukkan warna lain."]] },
    { x: 80, y: 52, aksi: "info", label: "Kimono 着物", kata: [["着物を着てみたいです。", "Kimono o kite mitai desu.", "Saya ingin mencoba memakai kimono."], ["着物はレンタルできますか。", "Kimono wa rentaru dekimasu ka.", "Kimononya bisa disewa?"], ["一人で着るのは難しいです。", "Hitori de kiru no wa muzukashii desu.", "Memakainya sendiri itu sulit."]] },
    { x: 77, y: 71, aksi: "info", label: "Tempat duduk tatami 座布団", kata: [["どうぞ、座ってお待ちください。", "Dōzo, suwatte o-machi kudasai.", "Silakan duduk dan tunggu."], ["座布団を使ってください。", "Zabuton o tsukatte kudasai.", "Silakan pakai bantal duduknya."], ["上がる前に靴を脱ぎます。", "Agaru mae ni kutsu o nugimasu.", "Lepas sepatu sebelum naik."]] },
    { x: 84, y: 79, aksi: "info", label: "Gulungan kain 布", kata: [["ズボンを短くしてください。", "Zubon o mijikaku shite kudasai.", "Tolong pendekkan celananya."], ["いつできますか。", "Itsu dekimasu ka.", "Kapan selesai?"], ["この布でシャツを作れますか。", "Kono nuno de shatsu o tsukuremasu ka.", "Bisa dibuatkan kemeja dari kain ini?"]] },
    { x: 40, y: 80, aksi: "info", label: "Lampion lantai 行灯", kata: [["これは日本の古いランプです。", "Kore wa Nihon no furui ranpu desu.", "Ini lampu Jepang zaman dulu."], ["電気をつけてください。", "Denki o tsukete kudasai.", "Tolong nyalakan lampunya."], ["電気を消してください。", "Denki o keshite kudasai.", "Tolong matikan lampunya."]] },
  ]),
  senjata: isi(dalam("senjata", "Dojo Shiken", "pandai-besi", [{ label: "Shiken (Ujian)", route: "ujian" }, { label: "Choukai (Listening)", route: "choukai" }]), [
    { x: 28, y: 40, aksi: "info", label: "Pajangan katana 刀", kata: [["本物の刀ですか。", "Honmono no katana desu ka.", "Ini pedang asli?"], ["写真だけとってもいいですか。", "Shashin dake totte mo ii desu ka.", "Boleh foto saja?"], ["刀はとても高いです。", "Katana wa totemo takai desu.", "Katana sangat mahal."]] },
    { x: 22, y: 48, aksi: "info", label: "Baju zirah 鎧", kata: [["鎧を着てみたいです。", "Yoroi o kite mitai desu.", "Saya ingin mencoba memakai baju zirah."], ["かぶとはかっこいいですね。", "Kabuto wa kakkoii desu ne.", "Helmnya keren, ya."]] },
    { x: 34, y: 46, aksi: "info", label: "Mesin kasir レジ", kata: [["お会計をお願いします。", "O-kaikei o onegai shimasu.", "Saya mau bayar."], ["カードで払えますか。", "Kādo de haraemasu ka.", "Bisa bayar pakai kartu?"], ["レシートをください。", "Reshīto o kudasai.", "Minta struknya."]] },
    { x: 66, y: 40, aksi: "info", label: "Tombak & perisai 槍と盾", kata: [["これは槍です。とても長いです。", "Kore wa yari desu. Totemo nagai desu.", "Ini tombak. Panjang sekali."], ["盾は重いですか。", "Tate wa omoi desu ka.", "Perisainya berat?"]] },
    { x: 76, y: 38, aksi: "info", label: "Tungku api 炉", kata: [["火が強いですから、近づかないでください。", "Hi ga tsuyoi desu kara, chikazukanaide kudasai.", "Apinya besar, jadi jangan mendekat."], ["ここで鉄を熱くします。", "Koko de tetsu o atsuku shimasu.", "Di sini besi dipanaskan."], ["暑いですね。水を飲みましょう。", "Atsui desu ne. Mizu o nomimashō.", "Panas, ya. Ayo minum air."]] },
    { x: 72, y: 52, aksi: "info", label: "Landasan besi 金床", kata: [["ハンマーで鉄をたたきます。", "Hanmā de tetsu o tatakimasu.", "Besi dipukul dengan palu."], ["音が大きいですね。", "Oto ga ōkii desu ne.", "Suaranya keras, ya."], ["手袋をしてください。", "Tebukuro o shite kudasai.", "Tolong pakai sarung tangan."]] },
    { x: 80, y: 55, aksi: "info", label: "Batu asah 砥石", kata: [["砥石で包丁を研ぎます。", "Toishi de hōchō o togimasu.", "Pisau diasah dengan batu asah."], ["気をつけてください。危ないです。", "Ki o tsukete kudasai. Abunai desu.", "Hati-hati. Berbahaya."]] },
    { x: 30, y: 66, aksi: "info", label: "Rak pedang latihan 刀掛け", kata: [["練習用の刀はどれですか。", "Renshū-yō no katana wa dore desu ka.", "Pedang untuk latihan yang mana?"], ["木刀もありますか。", "Bokutō mo arimasu ka.", "Ada pedang kayu juga?"], ["使った後で、ここに戻してください。", "Tsukatta ato de, koko ni modoshite kudasai.", "Sesudah dipakai, kembalikan ke sini."]] },
    { x: 84, y: 66, aksi: "info", label: "Peti pedang 刀の箱", kata: [["箱の中に刀が入っています。", "Hako no naka ni katana ga haitte imasu.", "Di dalam kotak ada pedang."], ["これを見せてください。", "Kore o misete kudasai.", "Tolong perlihatkan ini."]] },
    { x: 13, y: 87, aksi: "info", label: "Tong kayu 樽", kata: [["この樽は何ですか。", "Kono taru wa nan desu ka.", "Tong ini apa?"], ["重いですから、二人で運びましょう。", "Omoi desu kara, futari de hakobimashō.", "Berat, jadi ayo angkat berdua."]] },
    { x: 26, y: 86, aksi: "info", label: "Pisau dapur 包丁", kata: [["この包丁はよく切れます。", "Kono hōchō wa yoku kiremasu.", "Pisau ini tajam sekali."], ["料理に使います。", "Ryōri ni tsukaimasu.", "Dipakai untuk memasak."], ["この包丁はいくらですか。", "Kono hōchō wa ikura desu ka.", "Pisau ini berapa?"]] },
  ]),
  buku: isi(dalam("buku", "Perpustakaan", "penjaga-buku", [{ label: "Rangkuman", route: "rangkuman" }, { label: "Cerita & Berita", route: "cerita" }, { label: "Seputar Jepang", route: "lainnya" }, { label: "Wisata Jepang", route: "peta" }]), [
    { x: 28, y: 40, aksi: "info", label: "Rak buku 本棚", kata: [["日本語の本はどこにありますか。", "Nihongo no hon wa doko ni arimasu ka.", "Buku bahasa Jepang ada di mana?"], ["この本を借りたいです。", "Kono hon o karitai desu.", "Saya ingin meminjam buku ini."], ["何冊まで借りられますか。", "Nansatsu made kariraremasu ka.", "Boleh pinjam sampai berapa buku?"]] },
    { x: 37, y: 39, aksi: "info", label: "Lukisan gantung 掛け軸", kata: [["これは掛け軸です。", "Kore wa kakejiku desu.", "Ini lukisan gulung yang digantung (kakejiku)."], ["写真をとってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya memotretnya?"], ["図書館では静かにしてください。", "Toshokan de wa shizuka ni shite kudasai.", "Di perpustakaan, harap tenang."]] },
    { x: 70, y: 40, aksi: "info", label: "Buku baru 新しい本", kata: [["新しい本はこの棚にあります。", "Atarashii hon wa kono tana ni arimasu.", "Buku baru ada di rak ini."], ["返す日はいつですか。", "Kaesu hi wa itsu desu ka.", "Kapan harus dikembalikan?"], ["図書館のカードを作りたいです。", "Toshokan no kādo o tsukuritai desu.", "Saya ingin membuat kartu perpustakaan."]] },
    { x: 72, y: 59, aksi: "info", label: "Gulungan kuno 巻物", kata: [["これは昔の巻物です。", "Kore wa mukashi no makimono desu.", "Ini gulungan zaman dulu."], ["見るだけです。", "Miru dake desu.", "Saya cuma melihat saja."], ["字が小さくて読めません。", "Ji ga chiisakute yomemasen.", "Tulisannya kecil, jadi tidak bisa dibaca."]] },
    { x: 65, y: 70, aksi: "info", label: "Meja kaligrafi 書道", kata: [["書道を習いたいです。", "Shodō o naraitai desu.", "Saya ingin belajar kaligrafi."], ["筆と墨を使います。", "Fude to sumi o tsukaimasu.", "Memakai kuas dan tinta."], ["名前を書いてみましょう。", "Namae o kaite mimashō.", "Ayo coba tulis nama."]] },
    { x: 84, y: 65, aksi: "info", label: "Buku yang dikembalikan 返す本", kata: [["本を返しに来ました。", "Hon o kaeshi ni kimashita.", "Saya datang untuk mengembalikan buku."], ["遅くなって、すみません。", "Osoku natte, sumimasen.", "Maaf, saya terlambat."]] },
    { x: 87, y: 76, aksi: "info", label: "Lampu baca 明かり", kata: [["ここは明るくて、読みやすいです。", "Koko wa akarukute, yomiyasui desu.", "Di sini terang, jadi mudah membaca."], ["図書館は何時までですか。", "Toshokan wa nanji made desu ka.", "Perpustakaan buka sampai jam berapa?"]] },
    { x: 41, y: 62, aksi: "info", label: "Meja baca 机", kata: [["この席、空いていますか。", "Kono seki, aite imasu ka.", "Kursi ini kosong?"], ["ここで食べないでください。", "Koko de tabenaide kudasai.", "Tolong jangan makan di sini."], ["コピーはできますか。", "Kopī wa dekimasu ka.", "Bisa fotokopi?"]] },
    { x: 30, y: 77, aksi: "info", label: "Bantal duduk 座布団", kata: [["靴を脱いで、座ってください。", "Kutsu o nuide, suwatte kudasai.", "Silakan lepas sepatu, lalu duduk."], ["友だちと一緒に勉強します。", "Tomodachi to issho ni benkyō shimasu.", "Belajar bersama teman."]] },
    { x: 20, y: 63, aksi: "info", label: "Rak kamus 辞書", kata: [["辞書はこの棚にあります。", "Jisho wa kono tana ni arimasu.", "Kamus ada di rak ini."], ["この漢字の読み方を教えてください。", "Kono kanji no yomikata o oshiete kudasai.", "Tolong ajari cara baca kanji ini."], ["辞書は持って帰れません。", "Jisho wa motte kaeremasen.", "Kamus tidak boleh dibawa pulang."]] },
  ]),
  salon: isi(dalam("salon", "Salon", "penata-rias", { label: "Ubah penampilan", route: "profile" }), [
    { x: 36, y: 42, aksi: "info", label: "Rak sampo シャンプー", kata: [["このシャンプーはいくらですか。", "Kono shanpū wa ikura desu ka.", "Sampo ini berapa?"], ["髪にやさしいシャンプーです。", "Kami ni yasashii shanpū desu.", "Sampo yang lembut untuk rambut."], ["スリッパをどうぞ。", "Surippa o dōzo.", "Silakan pakai sandal ini."]] },
    { x: 37, y: 50, aksi: "info", label: "Kursi potong 鏡", kata: [["今日はどうしますか。", "Kyō wa dō shimasu ka.", "Hari ini mau diapakan?"], ["短く切ってください。", "Mijikaku kitte kudasai.", "Tolong potong pendek."], ["前髪は少しだけお願いします。", "Maegami wa sukoshi dake onegai shimasu.", "Poninya sedikit saja."]] },
    { x: 36, y: 67, aksi: "info", label: "Gunting & sisir はさみ", kata: [["三センチぐらい切ってください。", "San-senchi gurai kitte kudasai.", "Tolong potong kira-kira tiga senti."], ["この写真みたいにしてください。", "Kono shashin mitai ni shite kudasai.", "Tolong buat seperti foto ini."], ["後ろはこれでいいですか。", "Ushiro wa kore de ii desu ka.", "Bagian belakang begini sudah oke?"]] },
    { x: 60, y: 50, aksi: "info", label: "Meja reservasi 予約", kata: [["予約していないんですが、大丈夫ですか。", "Yoyaku shite inai n desu ga, daijōbu desu ka.", "Saya belum reservasi, apakah bisa?"], ["明日の三時に予約したいです。", "Ashita no sanji ni yoyaku shitai desu.", "Saya mau reservasi besok jam tiga."], ["カットはいくらですか。", "Katto wa ikura desu ka.", "Potong rambut berapa?"]] },
    { x: 72, y: 53, aksi: "info", label: "Tempat keramas シャンプー台", kata: [["お湯は熱くないですか。", "O-yu wa atsuku nai desu ka.", "Airnya tidak terlalu panas?"], ["ちょうどいいです。", "Chōdo ii desu.", "Pas."], ["かゆいところはありませんか。", "Kayui tokoro wa arimasen ka.", "Ada bagian yang gatal?"]] },
    { x: 75, y: 59, aksi: "info", label: "Lemari handuk タオル", kata: [["タオルをもう一枚ください。", "Taoru o mō ichimai kudasai.", "Minta satu handuk lagi."], ["ドライヤーをお願いします。", "Doraiyā o onegai shimasu.", "Tolong dikeringkan pakai pengering rambut."]] },
    { x: 63, y: 78, aksi: "info", label: "Tanaman 植物", kata: [["この植物に毎日水をやります。", "Kono shokubutsu ni mainichi mizu o yarimasu.", "Tanaman ini disiram tiap hari."], ["緑があると落ち着きます。", "Midori ga aru to ochitsukimasu.", "Kalau ada tanaman hijau, rasanya tenang."]] },
    { x: 75, y: 78, aksi: "info", label: "Bangku tunggu 待合", kata: [["あとどのくらい待ちますか。", "Ato dono kurai machimasu ka.", "Masih tunggu berapa lama lagi?"], ["十分ぐらいです。", "Juppun gurai desu.", "Sekitar sepuluh menit."], ["雑誌を読んでもいいですか。", "Zasshi o yonde mo ii desu ka.", "Boleh baca majalah?"]] },
    { x: 86, y: 79, aksi: "info", label: "Vas bunga 花瓶", kata: [["きれいな花ですね。", "Kirei na hana desu ne.", "Bunganya cantik, ya."], ["これは何という花ですか。", "Kore wa nan to iu hana desu ka.", "Ini bunga apa namanya?"]] },
  ]),
  akademi: isi(dalam("akademi", "Akademi", "guru", [{ label: "Materi", route: "materi" }, { label: "Silabus", route: "sylabus" }, { label: "Kaiwa", route: "kaiwa" }]), [
    { x: 31, y: 36.5, aksi: "info", label: "Papan tulis 黒板", kata: [["黒板の字が見えません。", "Kokuban no ji ga miemasen.", "Tulisan di papan tulis tidak kelihatan."], ["もう一度言ってください。", "Mō ichido itte kudasai.", "Tolong ulangi sekali lagi."], ["ノートに書いてください。", "Nōto ni kaite kudasai.", "Silakan tulis di buku catatan."]] },
    { x: 22, y: 41, aksi: "info", label: "Bendera Jepang 日の丸", kata: [["これは日本の国旗です。", "Kore wa Nihon no kokki desu.", "Ini bendera nasional Jepang."], ["赤い丸は太陽です。", "Akai maru wa taiyō desu.", "Lingkaran merah itu matahari."]] },
    { x: 30, y: 47.5, aksi: "info", label: "Buku pelajaran 教科書", kata: [["教科書の十ページを開いてください。", "Kyōkasho no jū-pēji o hiraite kudasai.", "Silakan buka buku pelajaran halaman sepuluh."], ["この言葉の意味は何ですか。", "Kono kotoba no imi wa nan desu ka.", "Arti kata ini apa?"]] },
    { x: 64, y: 38, aksi: "info", label: "Kalender カレンダー", kata: [["試験は何日ですか。", "Shiken wa nan-nichi desu ka.", "Ujiannya tanggal berapa?"], ["宿題は金曜日までです。", "Shukudai wa kin'yōbi made desu.", "PR-nya paling lambat hari Jumat."], ["来週は休みです。", "Raishū wa yasumi desu.", "Minggu depan libur."]] },
    { x: 75, y: 40, aksi: "info", label: "Rak buku 本棚", kata: [["この本を借りてもいいですか。", "Kono hon o karite mo ii desu ka.", "Boleh saya pinjam buku ini?"], ["使ったら、本棚に戻してください。", "Tsukattara, hondana ni modoshite kudasai.", "Kalau sudah dipakai, kembalikan ke rak."], ["小さい木もありますね。", "Chiisai ki mo arimasu ne.", "Ada tanaman kecil juga, ya."]] },
    { x: 45, y: 53, aksi: "info", label: "Meja murid 机", kata: [["ここはわたしの席です。", "Koko wa watashi no seki desu.", "Ini tempat duduk saya."], ["鉛筆を貸してください。", "Enpitsu o kashite kudasai.", "Tolong pinjamkan pensil."], ["質問があります。", "Shitsumon ga arimasu.", "Saya punya pertanyaan."]] },
    { x: 60, y: 72, aksi: "info", label: "Bantal duduk 座布団", kata: [["どうぞ、座ってください。", "Dōzo, suwatte kudasai.", "Silakan duduk."], ["座布団の上に座ります。", "Zabuton no ue ni suwarimasu.", "Duduk di atas zabuton."], ["足が痛くなりました。", "Ashi ga itaku narimashita.", "Kaki saya jadi sakit."]] },
    { x: 14, y: 77, aksi: "info", label: "Lampu andon 行灯", kata: [["行灯は昔の明かりです。", "Andon wa mukashi no akari desu.", "Andon adalah lampu zaman dulu."], ["暗いですから、電気をつけてください。", "Kurai desu kara, denki o tsukete kudasai.", "Gelap, jadi tolong nyalakan lampunya."]] },
    { x: 86, y: 77, aksi: "info", label: "Jendela shoji 障子", kata: [["窓を開けてもいいですか。", "Mado o akete mo ii desu ka.", "Boleh saya buka jendelanya?"], ["寒いので、閉めてください。", "Samui node, shimete kudasai.", "Dingin, jadi tolong ditutup."], ["障子は破れやすいです。", "Shōji wa yabureyasui desu.", "Shoji mudah robek."]] },
  ]),
  kedai: isi(dalam("kedai", "Kedai Permainan", "juru-masak", { label: "Ruang Game", route: "game" }), [
    { x: 27, y: 40, aksi: "info", label: "Rak permainan おもちゃ", kata: [["このゲームはどうやって遊びますか。", "Kono gēmu wa dō yatte asobimasu ka.", "Permainan ini mainnya bagaimana?"], ["借りてもいいですか。", "Karite mo ii desu ka.", "Boleh saya pinjam?"], ["使ったら、棚に戻してください。", "Tsukattara, tana ni modoshite kudasai.", "Sesudah dipakai, kembalikan ke rak."]] },
    { x: 38, y: 52, aksi: "info", label: "Papan go 囲碁", kata: [["囲碁ができますか。", "Igo ga dekimasu ka.", "Kamu bisa main go?"], ["一緒にやりましょう。", "Issho ni yarimashō.", "Ayo main bersama."], ["あなたの番です。", "Anata no ban desu.", "Giliranmu."]] },
    { x: 36, y: 70, aksi: "info", label: "Papan shogi 将棋", kata: [["将棋のルールを教えてください。", "Shōgi no rūru o oshiete kudasai.", "Tolong ajari aturan shogi."], ["負けました。", "Makemashita.", "Saya kalah."], ["もう一回やりませんか。", "Mō ikkai yarimasen ka.", "Mau main sekali lagi?"]] },
    { x: 61, y: 50, aksi: "info", label: "Meja pesan 注文", kata: [["何がおすすめですか。", "Nani ga osusume desu ka.", "Apa yang direkomendasikan?"], ["お酒は飲みません。ジュースはありますか。", "O-sake wa nomimasen. Jūsu wa arimasu ka.", "Saya tidak minum alkohol. Ada jus?"], ["豚肉が入っていますか。", "Butaniku ga haitte imasu ka.", "Ada daging babinya?"]] },
    { x: 70, y: 43, aksi: "info", label: "Mesin game ゲーム機", kata: [["一回百円です。", "Ikkai hyaku-en desu.", "Sekali main seratus yen."], ["百円玉がありません。両替できますか。", "Hyaku-en-dama ga arimasen. Ryōgae dekimasu ka.", "Saya tidak punya koin seratus yen. Bisa tukar uang?"], ["次、やってもいいですか。", "Tsugi, yatte mo ii desu ka.", "Boleh saya main berikutnya?"]] },
    { x: 81, y: 50, aksi: "info", label: "Teko besi 鉄瓶", kata: [["お湯が熱いので、気をつけてください。", "O-yu ga atsui node, ki o tsukete kudasai.", "Airnya panas, hati-hati."], ["お茶をもう一杯いかがですか。", "Ocha o mō ippai ikaga desu ka.", "Mau teh secangkir lagi?"], ["はい、お願いします。", "Hai, onegai shimasu.", "Ya, boleh."]] },
    { x: 77, y: 72, aksi: "info", label: "Meja tatami 座敷", kata: [["靴を脱いで上がってください。", "Kutsu o nuide agatte kudasai.", "Silakan lepas sepatu lalu naik."], ["四人ですが、座れますか。", "Yonin desu ga, suwaremasu ka.", "Kami berempat, bisa duduk?"], ["足を楽にしてください。", "Ashi o raku ni shite kudasai.", "Silakan duduk santai saja."]] },
    { x: 15, y: 80, aksi: "info", label: "Lampion 行灯", kata: [["暗いですね。電気をつけましょうか。", "Kurai desu ne. Denki o tsukemashō ka.", "Gelap, ya. Saya nyalakan lampunya?"], ["このランプはきれいですね。", "Kono ranpu wa kirei desu ne.", "Lampu ini cantik, ya."]] },
  ]),
  kuil: isi(dalam("kuil", "Kuil Hafalan", "pendeta", [{ label: "Hafalan", route: "hafalan" }, { label: "Misi harian", route: "misi" }, { label: "Kalender", route: "kalender" }]), [
    { x: 22, y: 42, aksi: "info", label: "Bendera kuil 幟", kata: [["赤い旗がありますね。", "Akai hata ga arimasu ne.", "Ada bendera merah, ya."], ["お祭りはいつですか。", "O-matsuri wa itsu desu ka.", "Festivalnya kapan?"]] },
    { x: 31, y: 39, aksi: "info", label: "Lentera 灯籠", kata: [["夜になると、明かりがつきます。", "Yoru ni naru to, akari ga tsukimasu.", "Kalau malam tiba, lampunya menyala."], ["灯籠の前で写真をとってもいいですか。", "Tōrō no mae de shashin o totte mo ii desu ka.", "Boleh foto di depan lentera?"]] },
    { x: 42, y: 39, aksi: "info", label: "Altar 祭壇", kata: [["鏡としめ縄があります。", "Kagami to shimenawa ga arimasu.", "Ada cermin dan tali suci (shimenawa)."], ["ここでは帽子を取ってください。", "Koko de wa bōshi o totte kudasai.", "Di sini, tolong lepas topi."], ["大きい声で話さないでください。", "Ōkii koe de hanasanaide kudasai.", "Tolong jangan bicara keras-keras."]] },
    { x: 58, y: 39, aksi: "info", label: "Persembahan お供え", kata: [["白いお餅があります。", "Shiroi o-mochi ga arimasu.", "Ada mochi putih."], ["食べてもいいですか。", "Tabete mo ii desu ka.", "Boleh dimakan?"], ["いいえ、それは神様のです。", "Iie, sore wa kamisama no desu.", "Tidak, itu untuk dewa."]] },
    { x: 68, y: 39, aksi: "info", label: "Lampion kertas 提灯", kata: [["提灯は紙でできています。", "Chōchin wa kami de dekite imasu.", "Lampion ini terbuat dari kertas."], ["明るくてきれいですね。", "Akarukute kirei desu ne.", "Terang dan indah, ya."]] },
    { x: 32, y: 62, aksi: "info", label: "Kotak persembahan 賽銭箱", catatan: "Cara berdoa di kuil Shinto: membungkuk 2 kali, tepuk tangan 2 kali, membungkuk 1 kali. Kalau tidak ingin ikut berdoa, cukup melihat dengan sopan.", kata: [["ここにお金を入れて、お祈りします。", "Koko ni okane o irete, o-inori shimasu.", "Masukkan uang di sini, lalu berdoa."], ["二回おじぎをして、二回手をたたきます。", "Nikai ojigi o shite, nikai te o tatakimasu.", "Membungkuk dua kali, lalu tepuk tangan dua kali."], ["最後にもう一回おじぎをします。", "Saigo ni mō ikkai ojigi o shimasu.", "Terakhir, membungkuk sekali lagi."]] },
    { x: 28, y: 74, aksi: "info", label: "Tempat dupa 香炉", kata: [["煙が出ています。", "Kemuri ga dete imasu.", "Asapnya keluar."], ["熱いですから、触らないでください。", "Atsui desu kara, sawaranaide kudasai.", "Panas, jadi jangan disentuh."], ["お線香はいくらですか。", "O-senkō wa ikura desu ka.", "Dupanya berapa?"]] },
    { x: 85, y: 68, aksi: "info", label: "Tatami 畳", kata: [["畳の部屋で少し休みます。", "Tatami no heya de sukoshi yasumimasu.", "Istirahat sebentar di ruang tatami."], ["靴をそろえて置きましょう。", "Kutsu o soroete okimashō.", "Ayo susun sepatu dengan rapi."]] },
  ]),
  /* ---- jalur Chiyoda: Sendagi → Nezu → Yushima → Shin-Ochanomizu → Otemachi (Tokyo). Jalan kaki lewat tepi kiri/kanan, atau naik kereta bawah tanah dari pintu stasiun ---- */
  nezu: {
    bg: "sendagi/nezu", varian: "musim", ratio: "1344/756", luas: 2400, nama: "Nezu", spawn: [4, 58.5], spawnDari: { kerajaan: [4, 58.5], yushima: [96, 58.5], ueno: [60, 95], kuyaku: [91, 95], ochanomizu: [45.5, 58], otemachi: [45.5, 58] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 1.5, y: 58.5, aksi: "masuk", ke: "kerajaan", label: "Jalan ke Sendagi 千駄木" },
      { x: 98.5, y: 58.5, aksi: "masuk", ke: "yushima", label: "Jalan ke Yushima 湯島" },
      { x: 60, y: 98, aksi: "masuk", ke: "ueno", label: "Jalan ke Ueno 上野" },
      { x: 45.5, y: 55.5, aksi: "kelas", label: "Stasiun Nezu 根津駅", tanya: "Naik kereta Chiyoda ke mana?", menu: chiyoda("nezu") },
      { x: 74, y: 71.5, aksi: "kelas", label: "Stasiun Nezu 根津駅", tanya: "Naik kereta Chiyoda ke mana?", menu: chiyoda("nezu") },
      /* tempat urusan sehari-hari: percakapan langkah demi langkah di dunia-kota.js */
      { x: 73.6, y: 50, aksi: "masuk", ke: "rumahsakit", label: "Rumah sakit 病院" },
      { x: 85, y: 52, aksi: "masuk", ke: "kantorpos", label: "Kantor pos 郵便局" },
      { x: 95.2, y: 52, aksi: "dn", fn: "urusan", urusan: "bank", tombol: "🏦 Masuk bank", label: "Bank 銀行" },
      { x: 77, y: 93, aksi: "dn", fn: "urusan", urusan: "super", tombol: "🛒 Belanja di supermarket", label: "Supermarket スーパー" },
      { x: 91, y: 92, aksi: "masuk", ke: "kuyaku", label: "Kantor kelurahan 区民事務所" },
      { x: 45.6, y: 92, aksi: "dn", fn: "urusan", urusan: "hp", tombol: "📱 Masuk toko HP", label: "Toko HP 携帯ショップ" },
      { x: 50.3, y: 40, aksi: "dn", fn: "urusan", urusan: "bosai", tombol: "🌳 Lihat tempat evakuasi", label: "Taman evakuasi 避難場所" },
      /* Kuil Nezu */
      { x: 26, y: 50.5, aksi: "info", label: "Torii Kuil Nezu 鳥居", kata: [["鳥居の真ん中は神様の道です。", "Torii no mannaka wa kamisama no michi desu.", "Bagian tengah torii adalah jalan dewa."], ["はしを歩きましょう。", "Hashi o arukimashō.", "Ayo berjalan di pinggir."], ["入る前に、軽くおじぎをします。", "Hairu mae ni, karuku ojigi o shimasu.", "Sebelum masuk, membungkuk sedikit."]] },
      { x: 26, y: 39.5, aksi: "info", label: "Gerbang Romon 楼門", kata: [["この門はとても古いです。", "Kono mon wa totemo furui desu.", "Gerbang ini sangat tua."], ["江戸時代に建てられました。", "Edo jidai ni tateraremashita.", "Dibangun pada zaman Edo."], ["門の前で写真をとりましょう。", "Mon no mae de shashin o torimashō.", "Ayo foto di depan gerbang."]] },
      { x: 26, y: 24, aksi: "info", label: "Aula utama Kuil Nezu 拝殿", catatan: "Cara berdoa di kuil Shinto: membungkuk 2 kali, tepuk tangan 2 kali, membungkuk 1 kali. Kalau tidak ingin ikut berdoa, cukup melihat dengan sopan.", kata: [["ここでお参りします。", "Koko de o-mairi shimasu.", "Di sini orang berdoa."], ["お守りはどこで買えますか。", "O-mamori wa doko de kaemasu ka.", "Jimat bisa dibeli di mana?"], ["おみくじを引いてみたいです。", "Omikuji o hiite mitai desu.", "Saya ingin coba ambil kertas ramalan."]] },
      { x: 7.8, y: 39.5, aksi: "info", label: "Terowongan torii 千本鳥居", kata: [["赤い鳥居がたくさん並んでいます。", "Akai torii ga takusan narande imasu.", "Banyak torii merah berjajar."], ["鳥居の中を通ってみましょう。", "Torii no naka o tōtte mimashō.", "Ayo coba lewat di dalam torii."], ["写真を撮る人が多いですね。", "Shashin o toru hito ga ōi desu ne.", "Banyak orang yang foto, ya."]] },
      { x: 4, y: 18.5, aksi: "info", label: "Kuil kecil Otome Inari 乙女稲荷", kata: [["稲荷の神様はきつねです。", "Inari no kamisama wa kitsune desu.", "Dewa Inari itu rubah."], ["上から池が見えます。", "Ue kara ike ga miemasu.", "Dari atas, kolamnya kelihatan."]] },
      { x: 14, y: 37.4, aksi: "info", label: "Taman azalea つつじ苑", kata: [["春になると、つつじが咲きます。", "Haru ni naru to, tsutsuji ga sakimasu.", "Kalau musim semi tiba, azalea mekar."], ["四月はつつじまつりがあります。", "Shigatsu wa tsutsuji matsuri ga arimasu.", "Bulan April ada festival azalea."], ["いろいろな色がありますね。", "Iroiro na iro ga arimasu ne.", "Warnanya macam-macam, ya."]] },
      { x: 13.5, y: 46.5, aksi: "info", label: "Kolam koi 池", kata: [["池にこいがいます。", "Ike ni koi ga imasu.", "Di kolam ada ikan koi."], ["えさをあげないでください。", "Esa o agenaide kudasai.", "Tolong jangan memberi makan."]] },
      /* kota lama Yanesen */
      { x: 26, y: 76, aksi: "info", label: "Gang berliku へび道", kata: [["この道はへびのように曲がっています。", "Kono michi wa hebi no yō ni magatte imasu.", "Jalan ini berkelok seperti ular."], ["昔はここに川がありました。", "Mukashi wa koko ni kawa ga arimashita.", "Dulu di sini ada sungai."], ["自転車に気をつけてください。", "Jitensha ni ki o tsukete kudasai.", "Hati-hati dengan sepeda."]] },
      { x: 6.5, y: 92, aksi: "info", label: "Pemandian umum 銭湯", kata: [["大人一人、いくらですか。", "Otona hitori, ikura desu ka.", "Dewasa satu orang berapa?"], ["タトゥーがあっても入れますか。", "Tatū ga atte mo hairemasu ka.", "Kalau punya tato, boleh masuk?"], ["体を洗ってから、お湯に入ります。", "Karada o aratte kara, o-yu ni hairimasu.", "Cuci badan dulu, baru masuk ke air panas."]] },
      { x: 17, y: 92, aksi: "info", label: "Toko taiyaki 鯛焼き", kata: [["たい焼きを二つください。", "Taiyaki o futatsu kudasai.", "Minta dua taiyaki."], ["中はあんこですか。", "Naka wa anko desu ka.", "Isinya pasta kacang merah?"], ["熱いので、気をつけて食べてください。", "Atsui node, ki o tsukete tabete kudasai.", "Panas, jadi hati-hati makannya."]] },
      { x: 35.3, y: 92, aksi: "info", label: "Toko senbei せんべい", kata: [["しょうゆ味のせんべいはありますか。", "Shōyu aji no senbei wa arimasu ka.", "Ada senbei rasa kecap?"], ["おみやげにしたいです。", "Omiyage ni shitai desu.", "Saya mau jadikan oleh-oleh."], ["一枚から買えますか。", "Ichimai kara kaemasu ka.", "Bisa beli satu keping saja?"]] },
      { x: 88, y: 68.2, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("nezu") },
      { x: 60, y: 66, aksi: "info", label: "Perempatan Nezu 根津交差点", kata: [["信号が赤です。待ちましょう。", "Shingō ga aka desu. Machimashō.", "Lampunya merah. Ayo tunggu."], ["この道は不忍通りです。", "Kono michi wa Shinobazu-dōri desu.", "Jalan ini Shinobazu-dori."], ["上野へはどう行きますか。", "Ueno e wa dō ikimasu ka.", "Ke Ueno lewat mana?"]] },
    ],
  },
  yushima: {
    bg: "sendagi/yushima", varian: "musim", ratio: "1344/756", luas: 2400, nama: "Yushima", spawn: [4, 51.5], spawnDari: { nezu: [4, 51.5], ochanomizu: [96, 52.4], kerajaan: [18.5, 56], otemachi: [18.5, 56] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 1.5, y: 58.5, aksi: "masuk", ke: "nezu", label: "Jalan ke Nezu 根津" },
      { x: 98.5, y: 58.5, aksi: "masuk", ke: "ochanomizu", label: "Jalan ke Ochanomizu 御茶ノ水" },
      { x: 18.5, y: 55, aksi: "kelas", label: "Stasiun Yushima 湯島駅", tanya: "Naik kereta Chiyoda ke mana?", menu: chiyoda("yushima") },
      { x: 60, y: 48.5, aksi: "info", label: "Torii Yushima Tenjin 鳥居", kata: [["ここは湯島天神です。", "Koko wa Yushima Tenjin desu.", "Ini Yushima Tenjin."], ["学問の神様がいます。", "Gakumon no kamisama ga imasu.", "Di sini ada dewa ilmu pengetahuan."], ["試験の前に、たくさんの学生が来ます。", "Shiken no mae ni, takusan no gakusei ga kimasu.", "Sebelum ujian, banyak pelajar datang."]] },
      { x: 60, y: 39, aksi: "info", label: "Tangga curam 男坂", kata: [["この階段はとても急です。", "Kono kaidan wa totemo kyū desu.", "Tangga ini curam sekali."], ["ゆっくり上りましょう。", "Yukkuri noborimashō.", "Ayo naik pelan-pelan."]] },
      { x: 90.5, y: 51.5, aksi: "info", label: "Tangga landai 女坂", kata: [["こちらの坂はゆるやかです。", "Kochira no saka wa yuruyaka desu.", "Tanjakan yang ini landai."], ["足が疲れました。少し休みましょう。", "Ashi ga tsukaremashita. Sukoshi yasumimashō.", "Kaki saya capek. Ayo istirahat sebentar."]] },
      { x: 76, y: 26.5, aksi: "info", label: "Aula utama 湯島天神", catatan: "Yushima Tenjin memuja Sugawara no Michizane, dewa ilmu pengetahuan. Banyak pelajar Jepang berdoa di sini sebelum ujian, termasuk ujian bahasa.", kata: [["試験に合格しますように。", "Shiken ni gōkaku shimasu yō ni.", "Semoga lulus ujian."], ["日本語が上手になりますように。", "Nihongo ga jōzu ni narimasu yō ni.", "Semoga bahasa Jepang saya makin lancar."], ["お守りを一つください。", "O-mamori o hitotsu kudasai.", "Minta satu jimat."]] },
      { x: 63.5, y: 25.5, aksi: "info", label: "Papan doa 絵馬", kata: [["絵馬に願いを書きます。", "Ema ni negai o kakimasu.", "Menulis harapan di papan ema."], ["合格祈願と書きましょう。", "Gōkaku kigan to kakimashō.", "Ayo tulis 'doa kelulusan'."], ["名前も書いてもいいですか。", "Namae mo kaite mo ii desu ka.", "Boleh tulis nama juga?"]] },
      { x: 87, y: 28.5, aksi: "info", label: "Patung sapi 撫で牛", kata: [["牛の頭をなでると、頭がよくなるそうです。", "Ushi no atama o naderu to, atama ga yoku naru sō desu.", "Katanya kalau mengelus kepala sapi, jadi pintar."], ["わたしもなでてみます。", "Watashi mo nadete mimasu.", "Saya juga mau coba mengelus."]] },
      { x: 90, y: 27, aksi: "info", label: "Taman plum 梅園", kata: [["二月に梅の花が咲きます。", "Nigatsu ni ume no hana ga sakimasu.", "Bunga plum mekar di bulan Februari."], ["梅まつりはいつですか。", "Ume matsuri wa itsu desu ka.", "Festival plum kapan?"], ["白い梅と赤い梅があります。", "Shiroi ume to akai ume ga arimasu.", "Ada plum putih dan plum merah."]] },
      { x: 49.4, y: 53.5, aksi: "info", label: "Kedai manisan 甘味", kata: [["あんみつを一つください。", "Anmitsu o hitotsu kudasai.", "Minta satu anmitsu."], ["抹茶もお願いします。", "Matcha mo onegai shimasu.", "Matcha juga, ya."]] },
      { x: 76, y: 53.5, aksi: "info", label: "Hotel ホテル梅坂", kata: [["予約した者です。チェックインをお願いします。", "Yoyaku shita mono desu. Chekkuin o onegai shimasu.", "Saya sudah reservasi. Mau check-in."], ["朝ごはんは何時からですか。", "Asagohan wa nanji kara desu ka.", "Sarapan mulai jam berapa?"], ["荷物を預かってもらえますか。", "Nimotsu o azukatte moraemasu ka.", "Bisa titip barang?"]] },
      { x: 9.5, y: 90, aksi: "info", label: "Kedai ramen らーめん", kata: [["食券を先に買ってください。", "Shokken o saki ni katte kudasai.", "Silakan beli tiket makan dulu."], ["麺はかためでお願いします。", "Men wa katame de onegai shimasu.", "Mienya agak keras, ya."]] },
      { x: 24, y: 90, aksi: "info", label: "Shirose Mart コンビニ", kata: [["おにぎりを温めますか。", "Onigiri o atatamemasu ka.", "Onigirinya mau dihangatkan?"], ["袋はいりません。", "Fukuro wa irimasen.", "Tidak perlu kantong."]] },
      { x: 55, y: 91, aksi: "info", label: "Izakaya 居酒屋", kata: [["お酒は飲めません。ウーロン茶をください。", "O-sake wa nomemasen. Ūroncha o kudasai.", "Saya tidak bisa minum alkohol. Minta teh oolong."], ["焼き鳥を五本お願いします。", "Yakitori o gohon onegai shimasu.", "Minta yakitori lima tusuk."]] },
      { x: 70, y: 90, aksi: "info", label: "Kafe 喫茶", kata: [["ホットコーヒーを一つ。", "Hotto kōhī o hitotsu.", "Kopi panas satu."], ["ここでWi-Fiは使えますか。", "Koko de waifai wa tsukaemasu ka.", "Di sini bisa pakai Wi-Fi?"]] },
      { x: 84, y: 91, aksi: "info", label: "Toko kue Jepang 和菓子", kata: [["梅の和菓子がおすすめです。", "Ume no wagashi ga osusume desu.", "Kue Jepang rasa plum direkomendasikan."], ["日持ちはどのくらいですか。", "Himochi wa dono kurai desu ka.", "Tahan berapa lama?"]] },
      { x: 61.5, y: 69.5, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("yushima") },
    ],
  },
  ochanomizu: {
    bg: "sendagi/ochanomizu", varian: "musim", ratio: "1344/756", luas: 2400, nama: "Ochanomizu", spawn: [4, 58.5], spawnDari: { yushima: [4, 58.5], otemachi: [96, 58.5], kerajaan: [87, 53.5], nezu: [87, 53.5] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 1.5, y: 58.5, aksi: "masuk", ke: "yushima", label: "Jalan ke Yushima 湯島" },
      { x: 98.5, y: 58.5, aksi: "masuk", ke: "otemachi", label: "Jalan ke Otemachi 大手町" },
      { x: 87, y: 52, aksi: "kelas", label: "Stasiun Shin-Ochanomizu 新御茶ノ水駅", tanya: "Naik kereta Chiyoda ke mana?", menu: chiyoda("ochanomizu") },
      { x: 56, y: 52.5, aksi: "info", label: "Stasiun Ochanomizu 御茶ノ水駅", kata: [["秋葉原までいくらですか。", "Akihabara made ikura desu ka.", "Ke Akihabara berapa?"], ["この電車は新宿に行きますか。", "Kono densha wa Shinjuku ni ikimasu ka.", "Kereta ini ke Shinjuku?"], ["ICカードにチャージしたいです。", "Ai shī kādo ni chāji shitai desu.", "Saya mau isi saldo kartu IC."]] },
      { x: 34, y: 58.5, aksi: "info", label: "Jembatan Hijiribashi 聖橋", kata: [["橋の上から電車が見えます。", "Hashi no ue kara densha ga miemasu.", "Dari atas jembatan kereta kelihatan."], ["下に神田川が流れています。", "Shita ni Kanda-gawa ga nagarete imasu.", "Di bawah mengalir Sungai Kanda."], ["三本の電車が同時に通りました。", "Sanbon no densha ga dōji ni tōrimashita.", "Tiga kereta lewat bersamaan."]] },
      { x: 70, y: 48, aksi: "info", label: "Katedral Nikolai ニコライ堂", kata: [["ここは教会です。", "Koko wa kyōkai desu.", "Ini gereja."], ["中は静かにしてください。", "Naka wa shizuka ni shite kudasai.", "Di dalam, harap tenang."], ["屋根が緑色できれいですね。", "Yane ga midori-iro de kirei desu ne.", "Atapnya hijau, cantik, ya."]] },
      { x: 56.2, y: 84.6, aksi: "info", label: "Toko gitar ギター", kata: [["このギターを弾いてみてもいいですか。", "Kono gitā o hiite mite mo ii desu ka.", "Boleh saya coba main gitar ini?"], ["初心者におすすめはどれですか。", "Shoshinsha ni osusume wa dore desu ka.", "Yang direkomendasikan untuk pemula yang mana?"], ["もう少し安いのはありますか。", "Mō sukoshi yasui no wa arimasu ka.", "Ada yang sedikit lebih murah?"]] },
      { x: 68.3, y: 84.6, aksi: "info", label: "Toko musik 楽器", kata: [["弦を買いたいです。", "Gen o kaitai desu.", "Saya mau beli senar."], ["免税できますか。", "Menzei dekimasu ka.", "Bisa bebas pajak?"]] },
      { x: 80.6, y: 84.6, aksi: "info", label: "Toko gitar bekas 中古", kata: [["これは中古ですか。", "Kore wa chūko desu ka.", "Ini barang bekas?"], ["保証はありますか。", "Hoshō wa arimasu ka.", "Ada garansinya?"]] },
      { x: 93, y: 84.6, aksi: "info", label: "Toko drum ドラム", kata: [["ドラムをたたいてみたいです。", "Doramu o tataite mitai desu.", "Saya ingin coba memukul drum."], ["音が大きいですね。", "Oto ga ōkii desu ne.", "Suaranya keras, ya."]] },
      { x: 9.5, y: 49.5, aksi: "info", label: "Aula Konghucu 湯島聖堂", kata: [["ここは孔子をまつる所です。", "Koko wa Kōshi o matsuru tokoro desu.", "Ini tempat menghormati Konfusius."], ["昔は学校でした。", "Mukashi wa gakkō deshita.", "Dulu tempat ini sekolah."]] },
      { x: 8, y: 68.6, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("ochanomizu") },
      { x: 9, y: 87.5, aksi: "info", label: "Shirose Mart コンビニ", kata: [["コピー機はありますか。", "Kopīki wa arimasu ka.", "Ada mesin fotokopi?"], ["お弁当を温めてください。", "O-bentō o atatamete kudasai.", "Tolong hangatkan bentonya."]] },
      { x: 2.8, y: 87.5, aksi: "info", label: "Rumah sakit 病院", kata: [["受付はどこですか。", "Uketsuke wa doko desu ka.", "Resepsionis di mana?"]], catatan: "Di tepi sungai sisi utara berderet rumah sakit kampus. Stasiun Ochanomizu ramai oleh mahasiswa dan pasien." },
      { x: 9.5, y: 31.5, aksi: "info", label: "Kanda Myojin 神田明神", kata: [["お守りを一つください。", "O-mamori o hitotsu kudasai.", "Minta satu jimat."], ["門の前で写真を撮りましょう。", "Mon no mae de shashin o torimashō.", "Ayo berfoto di depan gerbang."], ["写真を撮ってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya memotret?"]], catatan: "Kuil pelindung Kanda dan Akihabara, berumur lebih dari 1200 tahun. Gerbang merahnya bernama 随神門." },
      { x: 34, y: 92.5, aksi: "info", label: "Jembatan Ochanomizu お茶の水橋", kata: [["橋を渡って、まっすぐ行ってください。", "Hashi o watatte, massugu itte kudasai.", "Seberangi jembatan, lalu jalan lurus."], ["川に魚がいます。", "Kawa ni sakana ga imasu.", "Di sungai ada ikan."], ["次の電車は何時ですか。", "Tsugi no densha wa nanji desu ka.", "Kereta berikutnya jam berapa?"]], catatan: "Dari sini Jembatan Hijiribashi kelihatan utuh: lengkungnya, sungai, dan kereta di bawahnya." },
    ],
  },
  otemachi: {
    bg: "sendagi/otemachi", varian: "musim", ratio: "1344/756", luas: 2400, nama: "Otemachi · Tokyo", spawn: [4, 61.5], spawnDari: { ochanomizu: [4, 61.5], kerajaan: [33.8, 61], nezu: [33.8, 61], yushima: [33.8, 61] }, induk: "kerajaan", warga: WARGA.desa,
    titik: [
      { x: 1.5, y: 61.5, aksi: "masuk", ke: "ochanomizu", label: "Jalan ke Ochanomizu 御茶ノ水" },
      { x: 33.8, y: 59, aksi: "kelas", label: "Stasiun Otemachi 大手町駅", tanya: "Naik kereta Chiyoda ke mana?", menu: chiyoda("otemachi") },
      { x: 50, y: 30, aksi: "kelas", label: "Stasiun Tokyo 東京駅", tanya: "Dari Stasiun Tokyo mau ke mana?", menu: bus("otemachi") },
      { x: 25.7, y: 30.5, aksi: "info", label: "Pintu utara 丸の内北口", kata: [["新幹線の乗り場はどこですか。", "Shinkansen no noriba wa doko desu ka.", "Tempat naik shinkansen di mana?"], ["大阪までの切符を一枚ください。", "Ōsaka made no kippu o ichimai kudasai.", "Minta satu tiket ke Osaka."], ["指定席はありますか。", "Shiteiseki wa arimasu ka.", "Ada kursi reservasi?"]] },
      { x: 74.3, y: 30.5, aksi: "info", label: "Pintu selatan 丸の内南口", kata: [["コインロッカーはどこですか。", "Koin rokkā wa doko desu ka.", "Loker koin di mana?"], ["駅弁を買いたいです。", "Ekiben o kaitai desu.", "Saya mau beli bento stasiun."]] },
      { x: 50, y: 38, aksi: "info", label: "Alun-alun Marunouchi 駅前広場", kata: [["この駅は百年以上前に建てられました。", "Kono eki wa hyakunen ijō mae ni tateraremashita.", "Stasiun ini dibangun lebih dari seratus tahun lalu."], ["赤いれんががきれいですね。", "Akai renga ga kirei desu ne.", "Bata merahnya cantik, ya."], ["ここで写真を撮ってもらえますか。", "Koko de shashin o totte moraemasu ka.", "Bisa tolong fotokan saya di sini?"]] },
      { x: 50, y: 73, aksi: "info", label: "Jalan Gyoko-dori 行幸通り", kata: [["この道は皇居まで続いています。", "Kono michi wa Kōkyo made tsuzuite imasu.", "Jalan ini menyambung sampai Istana Kekaisaran."], ["秋はいちょうが黄色になります。", "Aki wa ichō ga kiiro ni narimasu.", "Saat musim gugur, ginkgo jadi kuning."]] },
      { x: 77, y: 66.2, aksi: "info", label: "Parit istana 皇居のお濠", kata: [["あれは皇居の石垣です。", "Are wa Kōkyo no ishigaki desu.", "Itu tembok batu Istana Kekaisaran."], ["お濠の周りを走る人が多いです。", "O-hori no mawari o hashiru hito ga ōi desu.", "Banyak orang lari keliling parit."]] },
      { x: 77.1, y: 58.5, aksi: "info", label: "Pos polisi 交番", kata: [["財布を落としました。", "Saifu o otoshimashita.", "Dompet saya jatuh."], ["東京駅はどちらですか。", "Tōkyō-eki wa dochira desu ka.", "Stasiun Tokyo ke arah mana?"]] },
      { x: 12.9, y: 52, aksi: "info", label: "Gedung kantor オフィスビル", kata: [["受付はどこですか。", "Uketsuke wa doko desu ka.", "Resepsionis di mana?"], ["十時に面接があります。", "Jūji ni mensetsu ga arimasu.", "Saya ada wawancara jam sepuluh."], ["会議室は何階ですか。", "Kaigishitsu wa nankai desu ka.", "Ruang rapat di lantai berapa?"]] },
      { x: 66, y: 59, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("otemachi") },
      { x: 27.6, y: 96.5, aksi: "info", label: "Air mancur 噴水", kata: [["ここで待ち合わせしましょう。", "Koko de machiawase shimashō.", "Ayo janjian ketemu di sini."], ["ベンチで少し休みます。", "Benchi de sukoshi yasumimasu.", "Istirahat sebentar di bangku."]] },
      { x: 32.9, y: 85, aksi: "info", label: "Kafe 丸の内カフェ", kata: [["テイクアウトでお願いします。", "Teikuauto de onegai shimasu.", "Dibawa pulang, ya."], ["サイズはSでお願いします。", "Saizu wa esu de onegai shimasu.", "Ukuran S, ya."]] },
      { x: 3.5, y: 45.7, aksi: "info", label: "Toko buku 書店", kata: [["日本語の教科書はありますか。", "Nihongo no kyōkasho wa arimasu ka.", "Ada buku pelajaran bahasa Jepang?"], ["JLPTの問題集を探しています。", "Jē eru pī tī no mondaishū o sagashite imasu.", "Saya cari buku latihan soal JLPT."]] },
      { x: 82.4, y: 52, aksi: "info", label: "Toko roti パン屋", kata: [["メロンパンを一つください。", "Meronpan o hitotsu kudasai.", "Minta satu melon pan."], ["焼きたてですか。", "Yakitate desu ka.", "Baru dipanggang?"]] },
      { x: 91.1, y: 52, aksi: "info", label: "Restoran レストラン", kata: [["ランチセットはありますか。", "Ranchi setto wa arimasu ka.", "Ada paket makan siang?"], ["ハラールのメニューはありますか。", "Harāru no menyū wa arimasu ka.", "Ada menu halal?"]] },
      { x: 96.5, y: 45.7, aksi: "info", label: "Kantor pos 郵便局", kata: [["八十五円の切手を三枚ください。", "Hachijūgo-en no kitte o sanmai kudasai.", "Minta tiga perangko 85 yen."], ["手紙をポストに入れます。", "Tegami o posuto ni iremasu.", "Saya masukkan surat ke kotak pos."]], catatan: "Di samping Stasiun Tokyo ada gedung kantor pos lama yang sekarang jadi pusat belanja, lengkap dengan taman atap." },
      { x: 65, y: 86.3, aksi: "info", label: "Jembatan Nijubashi 二重橋", kata: [["景色がきれいですね。", "Keshiki ga kirei desu ne.", "Pemandangannya indah, ya."], ["一緒に写真を撮りましょう。", "Issho ni shashin o torimashō.", "Ayo foto bersama."], ["門の前で写真を撮りましょう。", "Mon no mae de shashin o torimashō.", "Ayo berfoto di depan gerbang."]], catatan: "Jembatan batu dua lengkung di muka gerbang Istana Kekaisaran. Biasanya ditutup; dibuka untuk umum hanya di hari tertentu, misalnya 2 Januari." },
      { x: 20, y: 90.3, aksi: "info", label: "Menara Tatsumi 巽櫓", kata: [["とても高いですね。", "Totemo takai desu ne.", "Tinggi sekali, ya."], ["写真を撮ってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya memotret?"]], catatan: "Menara jaga Kastil Edo di sudut parit, tidak jauh dari Stasiun Tokyo." },
    ],
  },
  /* ---- tempat wisata: satu peta khusus per tempat. Datang dan pulang lewat halte/stasiun di kiri bawah (peta rute) ---- */
  ameyoko: {
    bg: "sendagi/ameyoko", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 10, nama: "Ameyoko · アメ横", spawn: [17.5, 81], spawnDari: { ueno: [7, 66] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 34, y: 90.6, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 12, y: 76, aksi: "info", label: "Gerbang Ameyoko アメ横", kata: [["ここがアメ横です。", "Koko ga Ameyoko desu.", "Ini Ameyoko."], ["上野駅から歩いて二分です。", "Ueno-eki kara aruite ni-fun desu.", "Dua menit jalan kaki dari Stasiun Ueno."], ["いつもにぎやかですね。", "Itsumo nigiyaka desu ne.", "Selalu ramai, ya."]], catatan: "Nama Ameyoko berasal dari 'ame' (permen) dan juga dikaitkan dengan 'America', karena dulu banyak barang Amerika dijual di sini." },
      { x: 39.1, y: 70, aksi: "info", label: "Lapak ikan 鮮魚", kata: [["このかには一つ千円です。", "Kono kani wa hitotsu sen-en desu.", "Kepiting ini seribu yen per ekor."], ["まぐろを少しください。", "Maguro o sukoshi kudasai.", "Minta tuna sedikit."], ["安いよ、安いよ！", "Yasui yo, yasui yo!", "Murah, murah!"]] },
      { x: 50.5, y: 68.2, aksi: "info", label: "Cokelat sekantong チョコ", kata: [["チョコレートを一袋ください。", "Chokorēto o hito-fukuro kudasai.", "Minta cokelat satu kantong."], ["一袋千円です。", "Hito-fukuro sen-en desu.", "Satu kantong seribu yen."], ["もっと入れますよ！", "Motto iremasu yo!", "Saya tambahkan lagi, lho!"]], catatan: "Penjual cokelat terkenal dengan gaya 'tatakiuri': terus menambah isi kantong sambil berteriak." },
      { x: 76.5, y: 63.8, aksi: "info", label: "Buah tusuk フルーツ串", kata: [["パイナップルを一本ください。", "Painappuru o ippon kudasai.", "Minta nanas satu tusuk."], ["メロンは一本三百円です。", "Meron wa ippon sanbyaku-en desu.", "Melon satu tusuk tiga ratus yen."], ["ここで食べてもいいですか。", "Koko de tabete mo ii desu ka.", "Boleh dimakan di sini?"]] },
      { x: 36.5, y: 53, aksi: "info", label: "Bumbu & makanan kering 乾物", kata: [["これは何のスパイスですか。", "Kore wa nan no supaisu desu ka.", "Ini rempah apa?"], ["干しいかもありますよ。", "Hoshi-ika mo arimasu yo.", "Ada cumi kering juga, lho."], ["少し味見してもいいですか。", "Sukoshi ajimi shite mo ii desu ka.", "Boleh cicip sedikit?"]] },
      { x: 86.7, y: 62.2, aksi: "info", label: "Sepatu & baju 靴・衣料", kata: [["このくつはいくらですか。", "Kono kutsu wa ikura desu ka.", "Sepatu ini berapa?"], ["ほかの色はありますか。", "Hoka no iro wa arimasu ka.", "Ada warna lain?"], ["はいてみてもいいですか。", "Haite mite mo ii desu ka.", "Boleh saya coba pakai?"]] },
      { x: 94, y: 61.6, aksi: "info", label: "Izakaya bangku jalan 大衆酒場", kata: [["やきとりを五本ください。", "Yakitori o go-hon kudasai.", "Minta yakitori lima tusuk."], ["お酒は飲みません。ウーロン茶をください。", "O-sake wa nomimasen. Ūroncha o kudasai.", "Saya tidak minum alkohol. Minta teh oolong."], ["外の席は空いていますか。", "Soto no seki wa aite imasu ka.", "Kursi di luar kosong?"]], catatan: "Di izakaya pinggir jalan orang duduk di bangku kecil dengan meja dari peti bir; biasanya pesan minuman dulu." },
      { x: 49.7, y: 50.4, aksi: "info", label: "Toko kolong rel ガード下", kata: [["電車の下にも店があります。", "Densha no shita ni mo mise ga arimasu.", "Di bawah rel kereta juga ada toko."], ["このお菓子を三つください。", "Kono okashi o mittsu kudasai.", "Minta kue ini tiga."], ["カードで払えますか。", "Kādo de haraemasu ka.", "Bisa bayar pakai kartu?"]], catatan: "Banyak lapak kecil di Ameyoko hanya menerima uang tunai." },
      { x: 70.7, y: 48, aksi: "info", label: "Rel JR Yamanote 山手線", kata: [["山手線の電車が通ります。", "Yamanote-sen no densha ga tōrimasu.", "Kereta Yamanote lewat."], ["緑の電車は山手線です。", "Midori no densha wa Yamanote-sen desu.", "Kereta hijau itu Yamanote."], ["うるさいですが、楽しいです。", "Urusai desu ga, tanoshii desu.", "Berisik, tapi menyenangkan."]] },
      { x: 3, y: 63, aksi: "masuk", ke: "ueno", label: "Jalan ke Taman Ueno 上野" },
      { x: 87.2, y: 45.4, aksi: "info", label: "Stasiun Okachimachi 御徒町駅", kata: [["御徒町駅まで歩いて五分です。", "Okachimachi-eki made aruite go-fun desu.", "Lima menit jalan kaki ke Stasiun Okachimachi."], ["この道をまっすぐ行ってください。", "Kono michi o massugu itte kudasai.", "Silakan jalan lurus di jalan ini."]] },
      { x: 27, y: 73.4, aksi: "info", label: "Gedung Ameyoko Center アメ横センタービル", kata: [["ほかの色を見せてください。", "Hoka no iro o misete kudasai.", "Tolong tunjukkan warna lain."], ["全部でいくらですか。", "Zenbu de ikura desu ka.", "Semuanya berapa?"]], catatan: "Gedung berujung runcing di pertigaan. Lantai bawah tanahnya terkenal dengan bahan makanan dari seluruh Asia." },
      { x: 63.4, y: 68.6, aksi: "info", label: "Kuil Tokudaiji 徳大寺", kata: [["古いお寺ですね。", "Furui o-tera desu ne.", "Kuilnya tua, ya."], ["赤い提灯がきれいですね。", "Akai chōchin ga kirei desu ne.", "Lampion merahnya cantik, ya."]], catatan: "Kuil Marishiten ini berdiri di atas deretan toko. Naik tangga batunya dari jalan pasar." },
    ],
  },
  skytree: {
    bg: "sendagi/skytree", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 10, nama: "Tokyo Skytree · 押上", spawn: [20, 99], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 12, y: 98, aksi: "kelas", label: "Stasiun Oshiage 押上駅", tanya: "Mau naik kereta ke mana?", menu: "PULANG" },
      { x: 44, y: 71, aksi: "info", label: "Tokyo Skytree 東京スカイツリー", kata: [["東京スカイツリーは六百三十四メートルです。", "Tōkyō Sukaitsurī wa roppyaku sanjūyon mētoru desu.", "Tokyo Skytree tingginya 634 meter."], ["展望台のチケットはどこで買いますか。", "Tenbōdai no chiketto wa doko de kaimasu ka.", "Tiket dek pandang dibeli di mana?"], ["上から富士山が見えますか。", "Ue kara Fujisan ga miemasu ka.", "Dari atas Gunung Fuji kelihatan?"]], catatan: "Angka 634 bisa dibaca 'mu-sa-shi', nama lama wilayah Tokyo." },
      { x: 12, y: 56, aksi: "info", label: "Pusat belanja ソラマチ", kata: [["ここで買い物しましょう。", "Koko de kaimono shimashō.", "Ayo belanja di sini."], ["お土産売り場は何階ですか。", "Omiyage uriba wa nan-gai desu ka.", "Tempat oleh-oleh di lantai berapa?"], ["トイレはどこですか。", "Toire wa doko desu ka.", "Toilet di mana?"]] },
      { x: 23, y: 69, aksi: "info", label: "Akuarium 水族館", kata: [["水族館のチケットを二枚ください。", "Suizokukan no chiketto o ni-mai kudasai.", "Minta tiket akuarium dua lembar."], ["ペンギンがかわいいですね。", "Pengin ga kawaii desu ne.", "Penguinnya lucu, ya."]] },
      { x: 70, y: 57, aksi: "info", label: "Planetarium プラネタリウム", kata: [["次の回は何時からですか。", "Tsugi no kai wa nan-ji kara desu ka.", "Pertunjukan berikutnya mulai jam berapa?"], ["星がとてもきれいでした。", "Hoshi ga totemo kirei deshita.", "Bintangnya tadi cantik sekali."]] },
      { x: 90, y: 59, aksi: "info", label: "East Tower イーストタワー", kata: [["レストランは上の階にあります。", "Resutoran wa ue no kai ni arimasu.", "Restoran ada di lantai atas."], ["エレベーターはどこですか。", "Erebētā wa doko desu ka.", "Lift di mana?"]] },
      { x: 30, y: 78, aksi: "info", label: "Jembatan 橋", kata: [["この橋を渡ってください。", "Kono hashi o watatte kudasai.", "Silakan seberangi jembatan ini."], ["橋からスカイツリーがよく見えます。", "Hashi kara Sukaitsurī ga yoku miemasu.", "Dari jembatan Skytree terlihat jelas."]] },
      { x: 50, y: 71, aksi: "info", label: "Sungai Kitajikken 北十間川", kata: [["これは北十間川です。", "Kore wa Kitajikken-gawa desu.", "Ini Sungai Kitajikken."], ["小さい船が通っています。", "Chiisai fune ga tōtte imasu.", "Perahu kecil sedang lewat."]] },
      { x: 81, y: 71, aksi: "info", label: "Pohon sakura 桜", kata: [["桜がとてもきれいです。", "Sakura ga totemo kirei desu.", "Sakuranya cantik sekali."], ["桜の下を散歩しましょう。", "Sakura no shita o sanpo shimashō.", "Ayo jalan-jalan di bawah sakura."], ["夜はライトアップがあります。", "Yoru wa raitoappu ga arimasu.", "Malam hari ada iluminasi."]] },
      { x: 85, y: 98, aksi: "kelas", label: "Halte bus バス停", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
    ],
  },
  harajuku: {
    bg: "sendagi/harajuku", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 10, nama: "Meiji Jingu · Harajuku", spawn: [12, 97], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 10, y: 97, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 25.3, y: 74, aksi: "info", label: "Torii selatan 南参道鳥居", kata: [["大きい鳥居ですね。", "Ōkii torii desu ne.", "Torii-nya besar, ya."], ["鳥居の前で一回おじぎします。", "Torii no mae de ikkai ojigi shimasu.", "Membungkuk sekali di depan torii."], ["道の真ん中は神様の道です。", "Michi no mannaka wa kamisama no michi desu.", "Tengah jalan adalah jalan untuk dewa."]], catatan: "Berjalanlah di sisi kiri atau kanan jalan; bagian tengah dianggap jalan para dewa." },
      { x: 36, y: 51.5, aksi: "info", label: "Tong sake 酒樽", kata: [["これはお酒のたるです。", "Kore wa osake no taru desu.", "Ini tong sake."], ["神様にお酒をささげます。", "Kamisama ni osake o sasagemasu.", "Sake dipersembahkan kepada dewa."], ["たくさんありますね。", "Takusan arimasu ne.", "Banyak sekali, ya."]] },
      { x: 20, y: 52.5, aksi: "info", label: "Tong anggur ワイン樽", kata: [["ワインのたるもあります。", "Wain no taru mo arimasu.", "Ada juga tong anggur."], ["フランスから来たワインです。", "Furansu kara kita wain desu.", "Anggur yang datang dari Prancis."]], catatan: "Tong anggur dari Prancis dipersembahkan karena Kaisar Meiji menyukai budaya Barat." },
      { x: 18.1, y: 38, aksi: "info", label: "Torii raksasa 大鳥居", kata: [["もう少しで本殿です。", "Mō sukoshi de honden desu.", "Sebentar lagi sampai aula utama."], ["森の中は涼しいですね。", "Mori no naka wa suzushii desu ne.", "Di dalam hutan sejuk, ya."]] },
      { x: 20.7, y: 20, aksi: "info", label: "Aula utama Meiji Jingu 本殿", kata: [["お賽銭を入れて、お参りしましょう。", "Osaisen o irete, omairi shimashō.", "Masukkan uang persembahan, lalu berdoa."], ["二回おじぎして、二回手をたたきます。", "Ni-kai ojigi shite, ni-kai te o tatakimasu.", "Membungkuk dua kali, lalu tepuk tangan dua kali."], ["お守りはどこで買えますか。", "Omamori wa doko de kaemasu ka.", "Jimat bisa dibeli di mana?"]], catatan: "Urutan berdoa di kuil Shinto: dua kali membungkuk, dua kali tepuk tangan, satu kali membungkuk." },
      { x: 45.2, y: 73.5, aksi: "kelas", label: "Stasiun Harajuku 原宿駅", tanya: "Mau naik kereta ke mana?", menu: "PULANG" },
      { x: 66.8, y: 50, aksi: "info", label: "Gerbang Takeshita-dori 竹下通り", kata: [["ここから竹下通りです。", "Koko kara Takeshita-dōri desu.", "Dari sini Takeshita-dori."], ["週末はとても混んでいます。", "Shūmatsu wa totemo konde imasu.", "Akhir pekan sangat padat."]] },
      { x: 76.4, y: 51.5, aksi: "info", label: "Kios krep クレープ", kata: [["いちごのクレープを一つください。", "Ichigo no kurēpu o hitotsu kudasai.", "Minta satu krep stroberi."], ["クリームを多めにできますか。", "Kurīmu o ōme ni dekimasu ka.", "Bisa krimnya dibanyakin?"], ["歩きながら食べてもいいですか。", "Arukinagara tabete mo ii desu ka.", "Boleh makan sambil jalan?"]], catatan: "Di Takeshita-dori makanan biasanya dihabiskan di dekat kios, tidak sambil berjalan." },
      { x: 76.1, y: 44, aksi: "info", label: "Purikura プリクラ", kata: [["友だちとプリクラを撮りましょう。", "Tomodachi to purikura o torimashō.", "Ayo foto purikura dengan teman."], ["一回五百円です。", "Ikkai gohyaku-en desu.", "Sekali lima ratus yen."]] },
      { x: 83.4, y: 44, aksi: "info", label: "Toko barang lucu 雑貨", kata: [["このキーホルダーはかわいいですね。", "Kono kīhorudā wa kawaii desu ne.", "Gantungan kunci ini lucu, ya."], ["プレゼント用に包んでください。", "Purezento-yō ni tsutsunde kudasai.", "Tolong dibungkus untuk hadiah."]] },
      { x: 95.8, y: 44, aksi: "info", label: "Toko baju bekas 古着", kata: [["このジャケットは古着ですか。", "Kono jaketto wa furugi desu ka.", "Jaket ini barang bekas?"], ["試着してもいいですか。", "Shichaku shite mo ii desu ka.", "Boleh dicoba?"]] },
      { x: 9.4, y: 24.5, aksi: "info", label: "Pohon kamper suami-istri 夫婦楠", kata: [["きれいな緑ですね。", "Kirei na midori desu ne.", "Hijaunya segar, ya."], ["絵馬に願いを書きます。", "Ema ni negai o kakimasu.", "Menulis harapan di papan ema."], ["ここで写真を撮ってもいいですか。", "Koko de shashin o totte mo ii desu ka.", "Boleh berfoto di sini?"]], catatan: "Dua pohon kamper ini ditanam tahun 1920 dan diikat tali suci. Orang berdoa di sini untuk pernikahan dan keluarga." },
      { x: 87.7, y: 28, aksi: "info", label: "Kuil Togo 東郷神社", kata: [["五円玉を入れて、お参りします。", "Go-en dama o irete, omairi shimasu.", "Saya masukkan koin lima yen lalu berdoa."], ["池に魚がいます。", "Ike ni sakana ga imasu.", "Ada ikan di kolam."], ["魚が元気に泳いでいます。", "Sakana ga genki ni oyoide imasu.", "Ikannya berenang dengan lincah."]], catatan: "Kuil tenang dengan kolam ikan koi ini hanya beberapa langkah dari Takeshita-dori yang ramai." },
      { x: 51.5, y: 90.5, aksi: "info", label: "Omotesando 表参道", kata: [["明るくてきれいですね。", "Akarukute kirei desu ne.", "Terang dan indah, ya."], ["一緒に写真を撮りましょう。", "Issho ni shashin o torimashō.", "Ayo foto bersama."], ["写真を撮る人が多いですね。", "Shashin o toru hito ga ōi desu ne.", "Banyak orang yang foto, ya."]], catatan: "Omotesando artinya 'jalan utama menuju kuil'. Saat musim dingin pohon zelkova di sini dipasangi lampu emas." },
      { x: 97, y: 73, aksi: "info", label: "Pintu cermin 鏡の入口", kata: [["写真をとってもいいですか。", "Shashin o totte mo ii desu ka.", "Boleh saya memotretnya?"], ["きれいな絵ですね。", "Kirei na e desu ne.", "Lukisannya indah, ya."]], catatan: "Pintu masuk dari ratusan cermin di pojok Omotesando ini tempat foto terkenal." },
    ],
  },
  tsukiji: {
    bg: "sendagi/tsukiji", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 10, nama: "Pasar Luar Tsukiji · 築地", spawn: [12, 97], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 11, y: 97, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 19.2, y: 59.5, aksi: "info", label: "Kuil Tsukiji Hongwanji 築地本願寺", kata: [["築地本願寺はお寺です。", "Tsukiji Hongan-ji wa otera desu.", "Tsukiji Hongwanji adalah kuil Buddha."], ["インドのような建物ですね。", "Indo no yō na tatemono desu ne.", "Bangunannya seperti di India, ya."], ["中に入ってもいいですか。", "Naka ni haitte mo ii desu ka.", "Boleh masuk ke dalam?"]], catatan: "Hongwanji adalah kuil Buddha, jadi saat berdoa di sini orang tidak bertepuk tangan." },
      { x: 67.2, y: 74, aksi: "info", label: "Gerbang pasar 築地場外市場", kata: [["築地場外市場へようこそ。", "Tsukiji Jōgai Shijō e yōkoso.", "Selamat datang di Pasar Luar Tsukiji."], ["朝早く来るといいですよ。", "Asa hayaku kuru to ii desu yo.", "Sebaiknya datang pagi-pagi."]], catatan: "Banyak kedai buka pagi dan sudah tutup sekitar jam 2 siang." },
      { x: 61.5, y: 70.5, aksi: "info", label: "Kedai tuna 鮪", kata: [["このまぐろは新しいですか。", "Kono maguro wa atarashii desu ka.", "Tuna ini segar?"], ["トロを二切れください。", "Toro o futa-kire kudasai.", "Minta toro dua potong."]] },
      { x: 54.4, y: 70.5, aksi: "info", label: "Tamagoyaki 玉子焼", kata: [["玉子焼きを一本ください。", "Tamagoyaki o ippon kudasai.", "Minta tamagoyaki satu tusuk."], ["あまくておいしいです。", "Amakute oishii desu.", "Manis dan enak."], ["温かいうちに食べてください。", "Atatakai uchi ni tabete kudasai.", "Silakan makan selagi hangat."]] },
      { x: 79.4, y: 71.5, aksi: "info", label: "Kerang panggang 帆立焼", kata: [["ほたてを一つ焼いてください。", "Hotate o hitotsu yaite kudasai.", "Tolong panggangkan satu kerang hotate."], ["しょうゆをかけますか。", "Shōyu o kakemasu ka.", "Pakai kecap asin?"]] },
      { x: 72.5, y: 71.5, aksi: "info", label: "Konter sushi 寿司", kata: [["おまかせでお願いします。", "Omakase de onegaishimasu.", "Terserah koki saja."], ["わさびをぬいてください。", "Wasabi o nuite kudasai.", "Tolong tanpa wasabi."], ["お茶をもう一杯ください。", "Ocha o mō ippai kudasai.", "Minta teh satu gelas lagi."]] },
      { x: 87.6, y: 70.5, aksi: "info", label: "Toko pisau 包丁", kata: [["この包丁は何に使いますか。", "Kono hōchō wa nani ni tsukaimasu ka.", "Pisau ini untuk apa?"], ["名前を入れられますか。", "Namae o ireraremasu ka.", "Bisa diukir nama?"]], catatan: "Toko pisau di Tsukiji sering bisa mengukir nama pembeli di bilah pisau." },
      { x: 70.9, y: 54.2, aksi: "info", label: "Stroberi いちご", kata: [["いちごを一パックください。", "Ichigo o hito-pakku kudasai.", "Minta stroberi satu pak."], ["とてもあまいですよ。", "Totemo amai desu yo.", "Manis sekali, lho."]] },
      { x: 54.1, y: 54.2, aksi: "info", label: "Kaisendon 海鮮丼", kata: [["海鮮丼を一つお願いします。", "Kaisendon o hitotsu onegaishimasu.", "Kaisendon satu, ya."], ["何分ぐらい待ちますか。", "Nan-pun gurai machimasu ka.", "Kira-kira tunggu berapa menit?"]] },
      { x: 60.8, y: 54.2, aksi: "info", label: "Tiram 牡蠣", kata: [["かきはここで食べられますか。", "Kaki wa koko de taberaremasu ka.", "Tiram bisa dimakan di sini?"], ["レモンをかけてください。", "Remon o kakete kudasai.", "Tolong beri lemon."]] },
      { x: 53.9, y: 39.5, aksi: "info", label: "Katsuobushi 鰹節", kata: [["かつおぶしはだしに使います。", "Katsuobushi wa dashi ni tsukaimasu.", "Katsuobushi dipakai untuk kaldu dashi."], ["小さい袋はありますか。", "Chiisai fukuro wa arimasu ka.", "Ada kantong kecil?"]] },
      { x: 45.8, y: 26.5, aksi: "info", label: "Jembatan Kachidoki 勝鬨橋", kata: [["橋を渡ってください。", "Hashi o watatte kudasai.", "Silakan menyeberangi jembatan."], ["景色がきれいですね。", "Keshiki ga kirei desu ne.", "Pemandangannya indah, ya."], ["ここで写真を撮ってもいいですか。", "Koko de shashin o totte mo ii desu ka.", "Boleh berfoto di sini?"]], catatan: "Jembatan tahun 1940 di atas Sungai Sumida ini dulu bisa membuka di tengah supaya kapal besar lewat. Sekarang selalu tertutup." },
      { x: 92.8, y: 33.5, aksi: "info", label: "Kuil Namiyoke 波除神社", kata: [["ここでお参りします。", "Koko de o-mairi shimasu.", "Di sini orang berdoa."], ["五円玉を入れて、お参りします。", "Go-en dama o irete, omairi shimasu.", "Saya masukkan koin lima yen lalu berdoa."], ["絵馬に願いを書きます。", "Ema ni negai o kakimasu.", "Menulis harapan di papan ema."]], catatan: "Namiyoke artinya 'penolak ombak'. Dua kepala singa besar di sini diarak saat festival musim panas." },
      { x: 94.6, y: 50.4, aksi: "info", label: "Pasar ikan Uogashi 築地魚河岸", kata: [["赤い魚が一番好きです。", "Akai sakana ga ichiban suki desu.", "Saya paling suka ikan yang merah."], ["写真を撮る前に聞いてください。", "Shashin o toru mae ni kiite kudasai.", "Tanya dulu sebelum memotret."]], catatan: "Pasar dalam tempat lelang tuna pindah ke Toyosu tahun 2018. Pasar luar dan gedung Uogashi tetap berjualan di Tsukiji." },
    ],
  },
  ikebukuro: {
    bg: "sendagi/ikebukuro", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 10, nama: "Ikebukuro · 池袋", spawn: [12, 97], induk: "kerajaan", warga: WARGA.desa,
    titik: [
      { x: 10, y: 97, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 26.4, y: 47.5, aksi: "kelas", label: "Stasiun Ikebukuro pintu timur 池袋駅東口", tanya: "Mau naik kereta ke mana?", menu: "PULANG" },
      { x: 20.8, y: 56.5, aksi: "info", label: "Patung burung hantu いけふくろう", kata: [["いけふくろうの前で会いましょう。", "Ikefukurō no mae de aimashō.", "Ayo bertemu di depan Ikefukuro."], ["ふくろうは池袋のシンボルです。", "Fukurō wa Ikebukuro no shinboru desu.", "Burung hantu adalah simbol Ikebukuro."]], catatan: "Namanya permainan kata 'Ikebukuro' + 'fukurō' (burung hantu); patung ini terkenal sebagai tempat janjian." },
      { x: 29.5, y: 61, aksi: "info", label: "Penyeberangan diagonal 交差点", kata: [["斜めにも渡れます。", "Naname ni mo wataremasu.", "Bisa menyeberang secara diagonal juga."], ["信号を待ちましょう。", "Shingō o machimashō.", "Mari tunggu lampu."]] },
      { x: 57.6, y: 53, aksi: "info", label: "Game center ゲームセンター", kata: [["クレーンゲームをやってみましょう。", "Kurēn gēmu o yatte mimashō.", "Ayo coba mesin capit."], ["両替機はどこですか。", "Ryōgaeki wa doko desu ka.", "Mesin penukar uang di mana?"]] },
      { x: 60.7, y: 26.2, aksi: "info", label: "Toko anime アニメの森", kata: [["アニメのグッズがたくさんあります。", "Anime no guzzu ga takusan arimasu.", "Banyak merchandise anime."], ["このキャラクターのグッズはありますか。", "Kono kyarakutā no guzzu wa arimasu ka.", "Ada merchandise karakter ini?"]] },
      { x: 83.4, y: 77.5, aksi: "info", label: "Toko figur ホビー館", kata: [["フィギュアは三階です。", "Figyua wa san-gai desu.", "Figur ada di lantai tiga."], ["さわらないでください。", "Sawaranaide kudasai.", "Mohon jangan disentuh."]] },
      { x: 66.2, y: 53, aksi: "info", label: "Karaoke カラオケ", kata: [["カラオケは一時間いくらですか。", "Karaoke wa ichi-jikan ikura desu ka.", "Karaoke satu jam berapa?"], ["二人です。二時間お願いします。", "Futari desu. Ni-jikan onegaishimasu.", "Berdua. Dua jam, ya."]] },
      { x: 65.3, y: 77.5, aksi: "info", label: "Toko manga まんが堂", kata: [["この漫画の一巻はありますか。", "Kono manga no ikkan wa arimasu ka.", "Ada volume satu manga ini?"], ["立ち読みはだめです。", "Tachiyomi wa dame desu.", "Tidak boleh membaca di tempat."]] },
      { x: 47.2, y: 77.5, aksi: "info", label: "Kedai ramen ラーメン", kata: [["食券を買ってください。", "Shokken o katte kudasai.", "Silakan beli tiket makan dulu."], ["しょうゆラーメンを一つください。", "Shōyu rāmen o hitotsu kudasai.", "Minta ramen shoyu satu."], ["麺はかためでお願いします。", "Men wa katame de onegaishimasu.", "Mienya agak keras, ya."]], catatan: "Banyak kedai ramen memakai mesin tiket (shokken) di pintu masuk; beli tiket dulu, lalu berikan ke staf." },
      { x: 74.4, y: 77.5, aksi: "info", label: "Toko game bekas 中古ゲーム", kata: [["このゲームは中古ですか。", "Kono gēmu wa chūko desu ka.", "Game ini bekas?"], ["新しいのはいくらですか。", "Atarashii no wa ikura desu ka.", "Yang baru berapa?"]] },
      { x: 56.3, y: 77.5, aksi: "info", label: "Tsukemen つけ麺", kata: [["つけ麺の大盛りをお願いします。", "Tsukemen no ōmori o onegaishimasu.", "Tsukemen porsi besar, ya."], ["スープ割りをください。", "Sūpu-wari o kudasai.", "Minta kuah pengencer (sūpu-wari)."]] },
      { x: 92.4, y: 77.5, aksi: "info", label: "Mesin kapsul ガチャガチャ", kata: [["ガチャガチャを回しましょう。", "Gachagacha o mawashimashō.", "Ayo putar gacha."], ["百円玉が三枚いります。", "Hyaku-en-dama ga san-mai irimasu.", "Perlu tiga koin seratus yen."]] },
      { x: 93, y: 53, aksi: "info", label: "Sunshine 60 サンシャインシティ", kata: [["あの高いビルは何ですか。", "Ano takai biru wa nan desu ka.", "Gedung tinggi itu apa?"], ["とても高いですね。", "Totemo takai desu ne.", "Tinggi sekali, ya."], ["景色がきれいですね。", "Keshiki ga kirei desu ne.", "Pemandangannya indah, ya."]], catatan: "Sunshine 60 selesai tahun 1978, tingginya 240 meter dengan 60 lantai. Dulu gedung tertinggi di Asia." },
      { x: 84.5, y: 53, aksi: "info", label: "Akuarium サンシャイン水族館", kata: [["大人二枚お願いします。", "Otona nimai onegai shimasu.", "Dua tiket dewasa."], ["魚が元気に泳いでいます。", "Sakana ga genki ni oyoide imasu.", "Ikannya berenang dengan lincah."], ["赤い魚が一番好きです。", "Akai sakana ga ichiban suki desu.", "Saya paling suka ikan yang merah."]], catatan: "Akuarium ini ada di atap gedung, sekitar 40 meter di atas tanah." },
      { x: 74.6, y: 53, aksi: "info", label: "Bioskop シネマ", kata: [["映画は何時に始まりますか。", "Eiga wa nan-ji ni hajimarimasu ka.", "Filmnya mulai jam berapa?"], ["どの映画が見たいですか。", "Dono eiga ga mitai desu ka.", "Mau nonton film yang mana?"], ["怖い映画は苦手です。", "Kowai eiga wa nigate desu.", "Saya tidak kuat film seram."]], catatan: "Film asing di Jepang ada dua versi: 字幕 (teks Jepang) dan 吹替 (suara Jepang)." },
      { x: 36.8, y: 46, aksi: "info", label: "Pos polisi burung hantu ふくろう交番", kata: [["駅はどこですか。", "Eki wa doko desu ka.", "Stasiunnya di mana?"], ["写真だけとってもいいですか。", "Shashin dake totte mo ii desu ka.", "Boleh foto saja?"]], catatan: "Atap pos polisi pintu timur berbentuk muka burung hantu, simbol Ikebukuro." },
      { x: 48.1, y: 53, aksi: "info", label: "Toko kamera カメラ館", kata: [["このカメラはいくらですか。", "Kono kamera wa ikura desu ka.", "Kamera ini berapa harganya?"], ["このカメラで写真を撮ってみてもいいですか。", "Kono kamera de shashin o totte mite mo ii desu ka.", "Boleh saya coba memotret dengan kamera ini?"]], catatan: "Toko elektronik besar sering memberi 'tax free' untuk turis. Bawa paspor." },
      { x: 81.8, y: 87.8, aksi: "info", label: "Kafe Taman Minami-Ikebukuro 南池袋公園", kata: [["コーヒーを一つください。", "Kōhī o hitotsu kudasai.", "Minta satu kopi."], ["公園で遊びます。", "Kōen de asobimasu.", "Saya bermain di taman."], ["きれいな緑ですね。", "Kirei na midori desu ne.", "Hijaunya segar, ya."]], catatan: "Taman berumput luas di tengah kota. Banyak orang duduk santai di rumputnya saat akhir pekan." },
    ],
  },
  odaiba: {
    bg: "sendagi/odaiba", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 9, nama: "Odaiba · お台場", spawn: [16, 94], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 16, y: 93, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 10.1, y: 46.5, aksi: "info", label: "Patung Liberty 自由の女神像", kata: [["自由の女神の前で写真を撮りましょう。", "Jiyū no megami no mae de shashin o torimashō.", "Ayo berfoto di depan Patung Liberty."], ["すみません、写真を撮っていただけますか。", "Sumimasen, shashin o totte itadakemasu ka.", "Permisi, bolehkah Anda memotretkan kami?"], ["本物はニューヨークにありますね。", "Honmono wa Nyūyōku ni arimasu ne.", "Yang asli ada di New York, ya."]] },
      { x: 42, y: 42.5, aksi: "info", label: "Pantai Odaiba お台場海浜公園", kata: [["ここでは泳げません。", "Koko de wa oyogemasen.", "Di sini tidak boleh berenang."], ["砂浜を散歩しましょう。", "Sunahama o sanpo shimashō.", "Ayo jalan-jalan di pantai berpasir."]], catatan: "Pantai Odaiba untuk bersantai; berenang biasanya dilarang kecuali saat acara khusus." },
      { x: 60, y: 42, aksi: "info", label: "Rainbow Bridge レインボーブリッジ", kata: [["レインボーブリッジは夜とてもきれいです。", "Reinbō Burijji wa yoru totemo kirei desu.", "Rainbow Bridge sangat indah di malam hari."], ["橋の上を歩いて渡れますか。", "Hashi no ue o aruite wataremasu ka.", "Apakah jembatannya bisa diseberangi dengan jalan kaki?"], ["はい、遊歩道があります。", "Hai, yūhodō ga arimasu.", "Ya, ada jalur pejalan kaki."]] },
      { x: 29.5, y: 42, aksi: "info", label: "Perahu yakatabune 屋形船", kata: [["屋形船で晩ご飯を食べたいです。", "Yakatabune de bangohan o tabetai desu.", "Saya ingin makan malam di perahu yakatabune."], ["予約が必要ですか。", "Yoyaku ga hitsuyō desu ka.", "Apakah perlu reservasi?"]] },
      { x: 55, y: 87, aksi: "info", label: "Gedung stasiun TV テレビ局", kata: [["あの丸い所は展望室です。", "Ano marui tokoro wa tenbōshitsu desu.", "Bagian bulat itu ruang observasi."], ["中を見学できますか。", "Naka o kengaku dekimasu ka.", "Bolehkah melihat-lihat ke dalam?"]] },
      { x: 89, y: 47, aksi: "info", label: "Bianglala 観覧車", kata: [["観覧車に乗りましょう。", "Kanransha ni norimashō.", "Ayo naik bianglala."], ["一周何分ぐらいですか。", "Isshū nanpun gurai desu ka.", "Satu putaran kira-kira berapa menit?"], ["大人二枚お願いします。", "Otona nimai onegai shimasu.", "Tolong dua tiket dewasa."]], catatan: "Bianglala besar Odaiba yang asli berhenti tahun 2022 dan sudah dibongkar. Di sini masih bisa dinaiki!" },
      { x: 18.4, y: 75, aksi: "kelas", label: "Stasiun kereta layang お台場海浜公園駅", tanya: "Mau naik kereta ke mana?", menu: "PULANG" },
      { x: 31.5, y: 83.5, aksi: "info", label: "Kios es serut かき氷", kata: [["かき氷を一つください。", "Kakigōri o hitotsu kudasai.", "Minta satu es serut."], ["いちご味とメロン味があります。", "Ichigo aji to meron aji ga arimasu.", "Ada rasa stroberi dan rasa melon."]] },
      { x: 70.5, y: 88.3, aksi: "info", label: "Kios oleh-oleh お土産", kata: [["これはいくらですか。", "Kore wa ikura desu ka.", "Ini berapa harganya?"], ["袋は要りません。", "Fukuro wa irimasen.", "Saya tidak perlu kantong."]] },
      { x: 85.8, y: 91, aksi: "info", label: "Robot raksasa 実物大ロボット", kata: [["とても高いですね。", "Totemo takai desu ne.", "Tinggi sekali, ya."], ["一緒に写真を撮りましょう。", "Issho ni shashin o torimashō.", "Ayo foto bersama."], ["写真を撮る人が多いですね。", "Shashin o toru hito ga ōi desu ne.", "Banyak orang yang foto, ya."]], catatan: "Di Odaiba berdiri robot setinggi hampir 20 meter di depan mal. Ini versi rancangan Shirose." },
      { x: 78.2, y: 81.5, aksi: "info", label: "Mal ショッピングモール", kata: [["三階へはエスカレーターでどうぞ。", "Sangai e wa esukarētā de dōzo.", "Ke lantai tiga silakan naik eskalator."], ["もう少し大きいサイズはありますか。", "Mō sukoshi ōkii saizu wa arimasu ka.", "Ada ukuran yang sedikit lebih besar?"]], catatan: "Mal besar di Odaiba biasanya punya フードコート: tempat makan bersama dengan banyak pilihan kedai." },
      { x: 70, y: 42, aksi: "info", label: "Pulau benteng Daiba 台場公園", kata: [["島に橋があります。", "Shima ni hashi ga arimasu.", "Ada jembatan ke pulaunya."], ["景色がきれいですね。", "Keshiki ga kirei desu ne.", "Pemandangannya indah, ya."]], catatan: "Nama Odaiba berasal dari 'daiba', benteng meriam yang dibangun di laut tahun 1853 untuk menjaga Edo." },
    ],
  },
  yokohama: {
    bg: "sendagi/yokohama", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 10, nama: "Yokohama · 横浜", spawn: [16, 94], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 16, y: 93, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 11, y: 48, aksi: "info", label: "Gedung pencakar langit みらいタワー", kata: [["展望台から富士山が見えますか。", "Tenbōdai kara Fujisan ga miemasu ka.", "Dari dek observasi, apakah Gunung Fuji terlihat?"], ["晴れた日は見えますよ。", "Hareta hi wa miemasu yo.", "Kalau hari cerah terlihat, lho."], ["エレベーターはとても速いです。", "Erebētā wa totemo hayai desu.", "Liftnya sangat cepat."]] },
      { x: 27, y: 41, aksi: "info", label: "Kapal layar 帆船", kata: [["大きい帆船ですね。", "Ōkii hansen desu ne.", "Kapal layarnya besar, ya."], ["中に入ることができます。", "Naka ni hairu koto ga dekimasu.", "Kita bisa masuk ke dalamnya."]] },
      { x: 38, y: 41, aksi: "info", label: "Pelabuhan Yokohama 横浜港", kata: [["海の風が気持ちいいですね。", "Umi no kaze ga kimochi ii desu ne.", "Angin lautnya enak, ya."], ["シーバスで横浜駅まで行けます。", "Shībasu de Yokohama-eki made ikemasu.", "Dengan bus air kita bisa ke Stasiun Yokohama."]] },
      { x: 48, y: 47, aksi: "info", label: "Bianglala berjam 観覧車", kata: [["観覧車の真ん中は時計です。", "Kanransha no mannaka wa tokei desu.", "Bagian tengah bianglala itu jam."], ["夜はライトがきれいです。", "Yoru wa raito ga kirei desu.", "Malam hari lampunya indah."], ["今、何時ですか。", "Ima, nanji desu ka.", "Sekarang jam berapa?"]] },
      { x: 68, y: 47, aksi: "info", label: "Gudang Bata Merah 赤レンガ倉庫", kata: [["赤レンガ倉庫は昔の倉庫です。", "Aka Renga Sōko wa mukashi no sōko desu.", "Gudang Bata Merah dulunya gudang."], ["今はお店やレストランがあります。", "Ima wa omise ya resutoran ga arimasu.", "Sekarang ada toko dan restoran."]] },
      { x: 36, y: 63, aksi: "info", label: "Tulip Taman Yamashita 山下公園", kata: [["春はチューリップがたくさん咲きます。", "Haru wa chūrippu ga takusan sakimasu.", "Saat musim semi banyak tulip mekar."], ["花に触らないでください。", "Hana ni sawaranaide kudasai.", "Tolong jangan sentuh bunganya."]] },
      { x: 43, y: 80, aksi: "info", label: "Air mancur 噴水", kata: [["噴水の前で待ち合わせしましょう。", "Funsui no mae de machiawase shimashō.", "Ayo janjian bertemu di depan air mancur."], ["ベンチで少し休みませんか。", "Benchi de sukoshi yasumimasen ka.", "Bagaimana kalau istirahat sebentar di bangku?"]] },
      { x: 74, y: 75, aksi: "info", label: "Restoran Tionghoa 中華料理", kata: [["何名様ですか。", "Nanmei-sama desu ka.", "Untuk berapa orang?"], ["二人です。", "Futari desu.", "Dua orang."], ["チャーハンとギョーザをお願いします。", "Chāhan to gyōza o onegai shimasu.", "Tolong nasi goreng dan gyoza."]] },
      { x: 67, y: 85, aksi: "info", label: "Lapak bakpao 肉まん", kata: [["肉まんを二つください。", "Nikuman o futatsu kudasai.", "Minta dua bakpao daging."], ["熱いので気をつけてください。", "Atsui node ki o tsukete kudasai.", "Hati-hati karena panas."]], catatan: "Makanlah di dekat lapak; jangan makan sambil berjalan di tengah keramaian Chinatown." },
      { x: 81, y: 89, aksi: "info", label: "Gerbang Chinatown 中華街", kata: [["ここから中華街です。", "Koko kara Chūkagai desu.", "Dari sini mulai Chinatown."], ["門の前で写真を撮りましょう。", "Mon no mae de shashin o torimashō.", "Ayo berfoto di depan gerbang."]] },
    ],
  },
  fushimi: {
    bg: "sendagi/fushimi", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 9, nama: "Fushimi Inari · 伏見稲荷", spawn: [16, 93], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 16, y: 92, aksi: "kelas", label: "Stasiun Inari 稲荷駅", tanya: "Mau naik kereta ke mana?", menu: "PULANG" },
      { x: 50, y: 86, aksi: "info", label: "Torii besar 大鳥居", kata: [["鳥居をくぐる時、少し頭を下げます。", "Torii o kuguru toki, sukoshi atama o sagemasu.", "Saat melewati torii, sedikit menundukkan kepala."], ["真ん中は神様の道です。", "Mannaka wa kamisama no michi desu.", "Bagian tengah adalah jalan para dewa."]], catatan: "Berjalanlah di sisi kiri atau kanan jalan kuil, karena bagian tengah dianggap jalan dewa." },
      { x: 29, y: 76, aksi: "info", label: "Toko inari-zushi いなり寿司", kata: [["いなり寿司を一つください。", "Inarizushi o hitotsu kudasai.", "Minta satu porsi inari-zushi."], ["きつねは油揚げが好きだと言われています。", "Kitsune wa aburaage ga suki da to iwarete imasu.", "Konon rubah suka tahu goreng."]] },
      { x: 71, y: 76, aksi: "info", label: "Toko kitsune udon きつねうどん", kata: [["きつねうどんを二つお願いします。", "Kitsune udon o futatsu onegai shimasu.", "Tolong dua kitsune udon."], ["お揚げが甘くておいしいです。", "Oage ga amakute oishii desu.", "Tahu gorengnya manis dan enak."]] },
      { x: 38, y: 83, aksi: "info", label: "Kios topeng rubah きつね面", kata: [["このお面はいくらですか。", "Kono omen wa ikura desu ka.", "Topeng ini berapa?"], ["白いのと赤いのがあります。", "Shiroi no to akai no ga arimasu.", "Ada yang putih dan yang merah."]] },
      { x: 42, y: 60, aksi: "info", label: "Patung rubah 狐の像", kata: [["きつねは稲荷の神様のお使いです。", "Kitsune wa Inari no kamisama no otsukai desu.", "Rubah adalah utusan dewa Inari."], ["口にかぎをくわえています。", "Kuchi ni kagi o kuwaete imasu.", "Ia menggigit kunci di mulutnya."]] },
      { x: 50, y: 58, aksi: "info", label: "Gerbang Romon 楼門", kata: [["大きくて赤い門ですね。", "Ōkikute akai mon desu ne.", "Gerbangnya besar dan merah, ya."], ["門の前で一礼しましょう。", "Mon no mae de ichirei shimashō.", "Mari membungkuk sekali di depan gerbang."]] },
      { x: 50, y: 42, aksi: "info", label: "Aula utama 本殿", kata: [["お賽銭を入れて、二回お辞儀をします。", "Osaisen o irete, nikai ojigi o shimasu.", "Masukkan uang persembahan, lalu membungkuk dua kali."], ["それから二回手をたたきます。", "Sorekara nikai te o tatakimasu.", "Lalu bertepuk tangan dua kali."]], catatan: "Tata cara berdoa di kuil Shinto: membungkuk dua kali, bertepuk dua kali, lalu membungkuk sekali lagi." },
      { x: 35, y: 47, aksi: "info", label: "Papan doa ema 絵馬", kata: [["ここの絵馬はきつねの顔の形です。", "Koko no ema wa kitsune no kao no katachi desu.", "Ema di sini berbentuk wajah rubah."], ["絵馬に願い事を書きましょう。", "Ema ni negaigoto o kakimashō.", "Ayo tulis permohonan di ema."]] },
      { x: 66, y: 47, aksi: "info", label: "Ramalan omikuji おみくじ", kata: [["おみくじを引いてみましょう。", "Omikuji o hiite mimashō.", "Ayo coba ambil omikuji."], ["大吉でした！", "Daikichi deshita!", "Dapat keberuntungan besar!"]], catatan: "Kalau hasilnya kurang baik, kertas omikuji biasanya diikat di tempat yang disediakan." },
      { x: 60, y: 40, aksi: "info", label: "Senbon Torii 千本鳥居", kata: [["千本鳥居は山の上まで続いています。", "Senbon Torii wa yama no ue made tsuzuite imasu.", "Senbon Torii berlanjut sampai ke atas gunung."], ["頂上まで二時間ぐらいかかります。", "Chōjō made nijikan gurai kakarimasu.", "Sampai puncak kira-kira dua jam."], ["鳥居には会社の名前が書いてあります。", "Torii ni wa kaisha no namae ga kaite arimasu.", "Di torii tertulis nama-nama perusahaan."]] },
      { x: 18, y: 27, aksi: "info", label: "Kuil batu kecil お塚", kata: [["小さい鳥居がたくさんありますね。", "Chiisai torii ga takusan arimasu ne.", "Banyak torii kecil, ya."], ["静かにお参りしましょう。", "Shizuka ni omairi shimashō.", "Mari berdoa dengan tenang."]] },
    ],
  },
  kinkakuji: {
    bg: "sendagi/kinkakuji", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 8, nama: "Kinkakuji · 金閣寺", spawn: [14, 94], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 14, y: 93, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 22, y: 89, aksi: "info", label: "Gerbang Rokuon-ji 鹿苑寺", kata: [["金閣寺の正しい名前は鹿苑寺です。", "Kinkakuji no tadashii namae wa Rokuonji desu.", "Nama resmi Kinkakuji adalah Rokuon-ji."], ["拝観料はいくらですか。", "Haikanryō wa ikura desu ka.", "Biaya masuknya berapa?"], ["お札のチケットをもらいました。", "Ofuda no chiketto o moraimashita.", "Saya mendapat tiket berupa jimat kertas."]] },
      { x: 44, y: 73, aksi: "info", label: "Kolam Cermin 鏡湖池", kata: [["池に金閣が映っています。", "Ike ni Kinkaku ga utsutte imasu.", "Paviliun emas terpantul di kolam."], ["風がない日はもっときれいです。", "Kaze ga nai hi wa motto kirei desu.", "Saat tidak berangin, lebih indah lagi."]] },
      { x: 60, y: 74, aksi: "info", label: "Paviliun Emas 金閣", kata: [["わあ、金色でとてもきれいですね。", "Wā, kin'iro de totemo kirei desu ne.", "Wah, keemasan dan sangat indah, ya."], ["屋根の上に鳳凰がいます。", "Yane no ue ni hōō ga imasu.", "Di atas atap ada burung phoenix."], ["中には入れません。", "Naka ni wa hairemasen.", "Tidak bisa masuk ke dalam."]] },
      { x: 6, y: 50, aksi: "info", label: "Pulau pinus 松の島", kata: [["池の中に小さい島があります。", "Ike no naka ni chiisai shima ga arimasu.", "Di dalam kolam ada pulau kecil."], ["松の木がきれいに切ってあります。", "Matsu no ki ga kirei ni kitte arimasu.", "Pohon pinusnya dipangkas dengan rapi."]] },
      { x: 9, y: 66, aksi: "info", label: "Pohon momiji もみじ", kata: [["秋になると、もみじが赤くなります。", "Aki ni naru to, momiji ga akaku narimasu.", "Saat musim gugur, momiji menjadi merah."], ["春の緑もきれいですね。", "Haru no midori mo kirei desu ne.", "Hijaunya musim semi juga indah, ya."]] },
      { x: 50, y: 31, aksi: "info", label: "Jalan taman 庭園の道", kata: [["道に沿って進んでください。", "Michi ni sotte susunde kudasai.", "Silakan maju mengikuti jalan."], ["コケの上を歩かないでください。", "Koke no ue o arukanaide kudasai.", "Tolong jangan berjalan di atas lumut."]] },
      { x: 80, y: 29, aksi: "info", label: "Rumah teh 夕佳亭", kata: [["ここで抹茶が飲めますか。", "Koko de matcha ga nomemasu ka.", "Apakah di sini bisa minum matcha?"], ["お菓子と一緒にどうぞ。", "Okashi to issho ni dōzo.", "Silakan, bersama kue manisnya."]] },
      { x: 94, y: 88, aksi: "info", label: "Pintu keluar 出口", kata: [["出口はこちらです。", "Deguchi wa kochira desu.", "Pintu keluar di sebelah sini."], ["お守りを買いたいです。", "Omamori o kaitai desu.", "Saya ingin membeli jimat."]] },
    ],
  },
  nara: {
    bg: "sendagi/nara", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 8, nama: "Nara · 奈良公園", spawn: [16, 94], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 16, y: 93, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 40, y: 90, aksi: "info", label: "Rusa Nara 鹿", kata: [["鹿がおじぎをしました！", "Shika ga ojigi o shimashita!", "Rusanya membungkuk!"], ["鹿は神様のお使いと言われています。", "Shika wa kamisama no otsukai to iwarete imasu.", "Rusa dikatakan sebagai utusan dewa."], ["かまれないように気をつけてください。", "Kamarenai yō ni ki o tsukete kudasai.", "Hati-hati supaya tidak digigit."]], catatan: "Membungkuklah ke rusa sebelum memberi senbei; banyak rusa akan membungkuk balik. Beri hanya senbei rusa, bukan makanan manusia." },
      { x: 38, y: 83, aksi: "info", label: "Lapak senbei rusa 鹿せんべい", kata: [["鹿せんべいを一つください。", "Shika senbei o hitotsu kudasai.", "Minta satu ikat senbei rusa."], ["二百円です。", "Nihyaku en desu.", "Dua ratus yen."], ["人は食べられませんよ。", "Hito wa taberaremasen yo.", "Ini tidak bisa dimakan manusia, lho."]] },
      { x: 72, y: 74, aksi: "info", label: "Rusa di padang rumput 芝生の鹿", kata: [["鹿が草を食べています。", "Shika ga kusa o tabete imasu.", "Rusa sedang makan rumput."], ["もうせんべいはありません。", "Mō senbei wa arimasen.", "Senbeinya sudah habis."]], catatan: "Kalau senbei sudah habis, tunjukkan kedua tangan kosong agar rusa tahu dan berhenti mengikuti." },
      { x: 14, y: 77, aksi: "info", label: "Pagoda Kōfukuji 興福寺五重塔", kata: [["五重塔はとても古いです。", "Gojūnotō wa totemo furui desu.", "Pagoda lima tingkat ini sangat tua."], ["高さは五十メートルぐらいです。", "Takasa wa gojū mētoru gurai desu.", "Tingginya sekitar lima puluh meter."]] },
      { x: 50, y: 75, aksi: "info", label: "Gerbang Nandaimon 南大門", kata: [["門の中に大きい仁王像があります。", "Mon no naka ni ōkii Niō-zō ga arimasu.", "Di dalam gerbang ada patung penjaga Niō yang besar."], ["こわい顔ですね。", "Kowai kao desu ne.", "Wajahnya seram, ya."]] },
      { x: 54, y: 61, aksi: "info", label: "Lentera batu 灯籠", kata: [["灯籠がたくさん並んでいますね。", "Tōrō ga takusan narande imasu ne.", "Banyak lentera berjajar, ya."], ["夜は明かりがついてきれいです。", "Yoru wa akari ga tsuite kirei desu.", "Malam hari lampunya menyala dan indah."]] },
      { x: 31, y: 62, aksi: "info", label: "Kolam Kagami-ike 鏡池", kata: [["池のそばで少し休みましょう。", "Ike no soba de sukoshi yasumimashō.", "Mari istirahat sebentar di dekat kolam."], ["大仏殿が池に映っています。", "Daibutsuden ga ike ni utsutte imasu.", "Daibutsuden terpantul di kolam."]] },
      { x: 50, y: 50, aksi: "info", label: "Gerbang Tengah 中門", kata: [["入口は左側です。", "Iriguchi wa hidarigawa desu.", "Pintu masuknya di sebelah kiri."], ["チケットはあちらで買えます。", "Chiketto wa achira de kaemasu.", "Tiket bisa dibeli di sana."]] },
      { x: 45.5, y: 40.9, aksi: "info", label: "Aula Buddha Agung 大仏殿", kata: [["世界で一番大きい木の建物の一つです。", "Sekai de ichiban ōkii ki no tatemono no hitotsu desu.", "Salah satu bangunan kayu terbesar di dunia."], ["中に大きい大仏があります。", "Naka ni ōkii Daibutsu ga arimasu.", "Di dalamnya ada patung Buddha besar."], ["柱の穴をくぐると、いいことがあるそうです。", "Hashira no ana o kuguru to, ii koto ga aru sō desu.", "Katanya kalau melewati lubang tiang, akan dapat keberuntungan."]] },
    ],
  },
  dotonbori: {
    bg: "sendagi/dotonbori", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 11, nama: "Dōtonbori · 道頓堀", spawn: [23, 92], induk: "kerajaan", warga: WARGA.desa,
    titik: [
      { x: 13, y: 97.5, aksi: "kelas", label: "Stasiun Namba なんば駅", tanya: "Mau naik kereta ke mana?", menu: "PULANG" },
      { x: 50, y: 45, aksi: "info", label: "Jembatan Ebisu 戎橋", kata: [["戎橋はどこですか。", "Ebisubashi wa doko desu ka.", "Jembatan Ebisu di mana?"], ["ここで写真を撮りましょう。", "Koko de shashin o torimashō.", "Ayo foto di sini."], ["夜の看板がとてもきれいですね。", "Yoru no kanban ga totemo kirei desu ne.", "Papan reklame malamnya cantik sekali, ya."]] },
      { x: 50, y: 79, aksi: "info", label: "Gerbang Dōtonbori 道頓堀", kata: [["道頓堀は大阪で有名な所です。", "Dōtonbori wa Ōsaka de yūmei na tokoro desu.", "Dōtonbori adalah tempat terkenal di Osaka."], ["人がたくさんいますね。", "Hito ga takusan imasu ne.", "Banyak orang, ya."]], catatan: "Orang Osaka bilang 「食い倒れ」 (kuidaore), makan sampai bangkrut, dan Dōtonbori adalah pusatnya." },
      { x: 7, y: 78.5, aksi: "info", label: "Toko takoyaki たこ焼き", kata: [["たこ焼きを一つください。", "Takoyaki o hitotsu kudasai.", "Minta takoyaki satu porsi."], ["熱いですから、気をつけてください。", "Atsui desu kara, ki o tsukete kudasai.", "Panas, jadi hati-hati ya."], ["八個で五百円です。", "Hakko de gohyaku-en desu.", "Delapan biji 500 yen."]] },
      { x: 96, y: 78.5, aksi: "info", label: "Restoran ikan buntal ふぐ料理", kata: [["ふぐ料理を食べたことがありますか。", "Fugu ryōri o tabeta koto ga arimasu ka.", "Pernah makan masakan ikan buntal?"], ["二人です。席はありますか。", "Futari desu. Seki wa arimasu ka.", "Dua orang. Ada tempat duduk?"]], catatan: "Fugu beracun, jadi hanya koki berlisensi yang boleh mengolahnya." },
      { x: 66, y: 92.5, aksi: "info", label: "Kedai es serut かき氷", kata: [["かき氷のいちごを一つください。", "Kakigōri no ichigo o hitotsu kudasai.", "Minta satu es serut rasa stroberi."], ["冷たくておいしいです。", "Tsumetakute oishii desu.", "Dingin dan enak."]] },
      { x: 36, y: 78.5, aksi: "info", label: "Okonomiyaki お好み焼き", kata: [["お好み焼きは自分で焼きますか。", "Okonomiyaki wa jibun de yakimasu ka.", "Okonomiyaki dipanggang sendiri?"], ["イカ玉を一つお願いします。", "Ikatama o hitotsu onegai shimasu.", "Minta satu okonomiyaki isi cumi."]], catatan: "Okonomiyaki standar (豚玉) berisi daging babi; tanyakan 「豚肉が入っていますか。」 kalau perlu." },
      { x: 78.5, y: 78.5, aksi: "info", label: "Toko oleh-oleh お土産", kata: [["お土産を買いたいです。", "Omiyage o kaitai desu.", "Saya mau beli oleh-oleh."], ["これはいくらですか。", "Kore wa ikura desu ka.", "Ini berapa?"]] },
      { x: 24, y: 36.5, aksi: "info", label: "Jalan tepi kanal とんぼりリバーウォーク", kata: [["川沿いを散歩しましょう。", "Kawazoi o sanpo shimashō.", "Ayo jalan-jalan di sepanjang sungai."], ["あの大きい看板を見てください。", "Ano ōkii kanban o mite kudasai.", "Lihat papan besar itu."]] },
      { x: 78, y: 54, aksi: "info", label: "Dermaga perahu wisata 乗船場", kata: [["クルーズのチケットはどこで買えますか。", "Kurūzu no chiketto wa doko de kaemasu ka.", "Tiket cruise bisa dibeli di mana?"], ["次の船は何時ですか。", "Tsugi no fune wa nanji desu ka.", "Kapal berikutnya jam berapa?"]] },
      { x: 50, y: 33.5, aksi: "info", label: "Arkade Shinsaibashi 心斎橋筋商店街", kata: [["心斎橋は買い物の町です。", "Shinsaibashi wa kaimono no machi desu.", "Shinsaibashi adalah kawasan belanja."], ["雨の日も歩きやすいです。", "Ame no hi mo arukiyasui desu.", "Di hari hujan pun nyaman untuk berjalan."]] },
      { x: 36, y: 36.5, aksi: "info", label: "Papan pelari ランナーの看板", kata: [["ここで写真を撮ってもいいですか。", "Koko de shashin o totte mo ii desu ka.", "Boleh berfoto di sini?"], ["とても高いですね。", "Totemo takai desu ne.", "Tinggi sekali, ya."]], catatan: "Papan pelari neon adalah lambang Dōtonbori. Orang berfoto dengan pose yang sama: satu kaki diangkat, kedua tangan ke atas." },
      { x: 80, y: 36.5, aksi: "info", label: "Bianglala Ebisu えびす観覧車", kata: [["とても高いですね。", "Totemo takai desu ne.", "Tinggi sekali, ya."]], catatan: "Bianglala berbentuk oval ini menempel di dinding toko. Ebisu adalah dewa keberuntungan para pedagang Osaka." },
      { x: 63, y: 78.5, aksi: "info", label: "Restoran kepiting かに料理", kata: [["おすすめは何ですか。", "Osusume wa nan desu ka.", "Yang direkomendasikan apa?"], ["この席は空いていますか。", "Kono seki wa aite imasu ka.", "Kursi ini kosong?"]], catatan: "Kepiting raksasa di papan restoran adalah ikon Dōtonbori. 「かに」 = kepiting." },
      { x: 21.5, y: 78.5, aksi: "info", label: "Kushikatsu 串カツ", kata: [["おすすめは何ですか。", "Osusume wa nan desu ka.", "Yang direkomendasikan apa?"], ["カウンター席でもいいですか。", "Kauntā-seki demo ii desu ka.", "Boleh duduk di kursi konter?"]], catatan: "Sate goreng khas Osaka. Aturannya: celup saus hanya sekali. 「ソースの二度づけ禁止」" },
      { x: 33, y: 96.5, aksi: "info", label: "Ramen naga ラーメン", kata: [["ラーメンを一つお願いします。", "Rāmen o hitotsu onegai shimasu.", "Minta satu ramen."], ["麺はかためでお願いします。", "Men wa katame de onegaishimasu.", "Mienya agak keras, ya."], ["ラーメンは音を立てて食べてもいいです。", "Rāmen wa oto o tatete tabete mo ii desu.", "Makan ramen boleh sambil berbunyi (menyeruput)."]], catatan: "Kedai buka sampai larut malam, makannya di kursi pinggir jalan." },
      { x: 84, y: 98.7, aksi: "info", label: "Patung berlumut Hozenji 水かけ不動", kata: [["門の前で一礼しましょう。", "Mon no mae de ichirei shimashō.", "Mari membungkuk sekali di depan gerbang."], ["ここで写真を撮ってもいいですか。", "Koko de shashin o totte mo ii desu ka.", "Boleh berfoto di sini?"]], catatan: "Siram patungnya dengan air sambil memohon. Karena disiram terus, seluruh patung tertutup lumut." },
    ],
  },
  osakajo: {
    bg: "sendagi/osakajo", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 9, nama: "Istana Osaka · 大阪城", spawn: [25, 93], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 17, y: 94, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 50, y: 47, aksi: "info", label: "Menara utama 天守閣", kata: [["大阪城の天守閣は八階まであります。", "Ōsaka-jō no tenshukaku wa hakkai made arimasu.", "Menara utama Istana Osaka punya delapan lantai."], ["入場券を一枚ください。", "Nyūjōken o ichimai kudasai.", "Minta satu tiket masuk."], ["上の展望台から町が見えます。", "Ue no tenbōdai kara machi ga miemasu.", "Dari dek pandang di atas, kota terlihat."]], catatan: "Menara yang sekarang adalah bangunan beton tahun 1931 berisi museum, dan ada liftnya." },
      { x: 50, y: 62, aksi: "info", label: "Gerbang Sakuramon 桜門", kata: [["この門は桜門です。", "Kono mon wa Sakuramon desu.", "Gerbang ini adalah Sakuramon."], ["門の中に入りましょう。", "Mon no naka ni hairimashō.", "Ayo masuk ke dalam gerbang."]] },
      { x: 34, y: 51.5, aksi: "info", label: "Batu raksasa Takoishi 蛸石", kata: [["これは大阪城でいちばん大きい石です。", "Kore wa Ōsaka-jō de ichiban ōkii ishi desu.", "Ini batu terbesar di Istana Osaka."], ["本当に大きいですね。", "Hontō ni ōkii desu ne.", "Benar-benar besar, ya."]], catatan: "Beratnya diperkirakan lebih dari 100 ton." },
      { x: 19, y: 49.5, aksi: "info", label: "Kios matcha 抹茶", kata: [["抹茶アイスを一つください。", "Matcha aisu o hitotsu kudasai.", "Minta satu es krim matcha."], ["ここで食べてもいいですか。", "Koko de tabete mo ii desu ka.", "Boleh makan di sini?"]] },
      { x: 73, y: 50, aksi: "info", label: "Kios oleh-oleh お土産", kata: [["お土産に大阪城のキーホルダーを買いました。", "Omiyage ni Ōsaka-jō no kīhorudā o kaimashita.", "Saya beli gantungan kunci Istana Osaka untuk oleh-oleh."], ["これを二つください。", "Kore o futatsu kudasai.", "Minta yang ini dua."]] },
      { x: 84, y: 49.2, aksi: "info", label: "Toko oleh-oleh お土産屋", kata: [["何時まで開いていますか。", "Nanji made aite imasu ka.", "Buka sampai jam berapa?"], ["カードで払えますか。", "Kādo de haraemasu ka.", "Bisa bayar pakai kartu?"]] },
      { x: 30, y: 72, aksi: "info", label: "Parit istana 内堀", kata: [["お堀の石垣はとても高いですね。", "Ohori no ishigaki wa totemo takai desu ne.", "Tembok batu paritnya tinggi sekali, ya."], ["昔、お城を守るためのお堀でした。", "Mukashi, oshiro o mamoru tame no ohori deshita.", "Dulu ini parit untuk melindungi istana."]] },
      { x: 40, y: 81.5, aksi: "info", label: "Taman Nishinomaru 西の丸庭園", kata: [["桜の季節はお花見の人が多いです。", "Sakura no kisetsu wa ohanami no hito ga ōi desu.", "Saat musim sakura banyak orang hanami."], ["ここでお弁当を食べましょう。", "Koko de obentō o tabemashō.", "Ayo makan bekal di sini."]] },
      { x: 60, y: 81.5, aksi: "info", label: "Kebun plum 梅林", kata: [["梅の花は二月ごろ咲きます。", "Ume no hana wa nigatsu goro sakimasu.", "Bunga plum mekar sekitar Februari."], ["いいにおいがしますね。", "Ii nioi ga shimasu ne.", "Harum, ya."]] },
    ],
  },
  fuji: {
    bg: "sendagi/fuji", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 7, nama: "Fuji · Kawaguchiko", spawn: [24, 92], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 16, y: 94, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 16, y: 35.5, aksi: "info", label: "Pagoda Chūreitō 忠霊塔", kata: [["忠霊塔は五重塔です。", "Chūreitō wa gojū no tō desu.", "Chūreitō adalah pagoda lima tingkat."], ["富士山と一緒に写真を撮りたいです。", "Fujisan to issho ni shashin o toritai desu.", "Saya mau foto bersama Gunung Fuji."]] },
      { x: 30.5, y: 37.6, aksi: "info", label: "Anjungan pandang Fuji 展望台", kata: [["今日は富士山がよく見えますね。", "Kyō wa Fujisan ga yoku miemasu ne.", "Hari ini Gunung Fuji terlihat jelas, ya."], ["富士山は日本でいちばん高い山です。", "Fujisan wa Nihon de ichiban takai yama desu.", "Gunung Fuji adalah gunung tertinggi di Jepang."]], catatan: "Fuji paling sering terlihat jelas pada pagi hari di musim dingin; siang hari di musim panas sering tertutup awan." },
      { x: 22, y: 60, aksi: "info", label: "Tangga Chūreitō 階段", kata: [["階段は四百段ぐらいあります。", "Kaidan wa yonhyaku-dan gurai arimasu.", "Tangganya sekitar 400 anak tangga."], ["少し休みましょう。", "Sukoshi yasumimashō.", "Ayo istirahat sebentar."]] },
      { x: 54.5, y: 68, aksi: "info", label: "Perahu angsa 貸しボート", kata: [["スワンボートに乗りたいです。", "Suwan bōto ni noritai desu.", "Saya mau naik perahu angsa."], ["三十分いくらですか。", "Sanjuppun ikura desu ka.", "30 menit berapa?"]] },
      { x: 80, y: 68, aksi: "info", label: "Danau Kawaguchi 河口湖", kata: [["河口湖は富士五湖の一つです。", "Kawaguchiko wa Fuji goko no hitotsu desu.", "Danau Kawaguchi adalah salah satu dari Lima Danau Fuji."], ["湖のまわりを散歩しませんか。", "Mizuumi no mawari o sanpo shimasen ka.", "Mau jalan-jalan keliling danau?"]] },
      { x: 69, y: 76, aksi: "info", label: "Sakura tepi danau 桜並木", kata: [["桜と富士山がきれいですね。", "Sakura to Fujisan ga kirei desu ne.", "Sakura dan Gunung Fuji indah, ya."], ["ベンチで少し休みましょう。", "Benchi de sukoshi yasumimashō.", "Ayo istirahat sebentar di bangku."]] },
      { x: 34, y: 74.5, aksi: "info", label: "Kedai hōtō ほうとう", kata: [["ほうとうは山梨の名物です。", "Hōtō wa Yamanashi no meibutsu desu.", "Hōtō adalah makanan khas Yamanashi."], ["かぼちゃのほうとうをください。", "Kabocha no hōtō o kudasai.", "Minta hōtō labu."]], catatan: "Hōtō adalah mi pipih tebal yang direbus dalam kuah miso bersama sayur, cocok di hari dingin." },
      { x: 9, y: 74.5, aksi: "info", label: "Penginapan tradisional 旅館", kata: [["今晩、予約した田中です。", "Konban, yoyaku shita Tanaka desu.", "Saya Tanaka yang sudah reservasi untuk malam ini."], ["チェックインは何時からですか。", "Chekkuin wa nanji kara desu ka.", "Check-in mulai jam berapa?"]], catatan: "Di ryokan, lepas sepatu di pintu masuk dan pakai yukata yang disediakan." },
    ],
  },
  miyajima: {
    bg: "sendagi/miyajima", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 8, nama: "Miyajima · 宮島", spawn: [22, 96], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 16, y: 95, aksi: "kelas", label: "Dermaga feri 宮島桟橋", tanya: "Mau naik feri ke mana?", menu: "PULANG" },
      { x: 18, y: 53.5, aksi: "info", label: "Torii Besar 大鳥居", kata: [["大鳥居は海の中に立っています。", "Ōtorii wa umi no naka ni tatte imasu.", "Torii besar berdiri di tengah laut."], ["潮が引くと、歩いて近くまで行けます。", "Shio ga hiku to, aruite chikaku made ikemasu.", "Saat air surut, bisa berjalan kaki sampai dekat."]], catatan: "Cek jadwal pasang-surut: saat pasang torii tampak mengapung, saat surut bisa didekati dengan berjalan kaki." },
      { x: 52, y: 52.5, aksi: "info", label: "Kuil Itsukushima 厳島神社", kata: [["厳島神社は世界遺産です。", "Itsukushima-jinja wa sekai isan desu.", "Kuil Itsukushima adalah Warisan Dunia."], ["拝観料はいくらですか。", "Haikanryō wa ikura desu ka.", "Biaya masuknya berapa?"], ["お参りの前に手を洗いましょう。", "Omairi no mae ni te o araimashō.", "Sebelum berdoa, ayo cuci tangan."]] },
      { x: 33, y: 52.5, aksi: "info", label: "Koridor merah 回廊", kata: [["回廊は海の上にあります。", "Kairō wa umi no ue ni arimasu.", "Koridornya ada di atas laut."], ["ゆっくり歩いてください。", "Yukkuri aruite kudasai.", "Silakan berjalan pelan-pelan."]] },
      { x: 22, y: 58, aksi: "info", label: "Rusa Miyajima 鹿", kata: [["鹿に食べ物をあげないでください。", "Shika ni tabemono o agenaide kudasai.", "Jangan beri makan rusa."], ["かわいいですね。でも、紙を食べますよ。", "Kawaii desu ne. Demo, kami o tabemasu yo.", "Lucu, ya. Tapi mereka makan kertas lho."]], catatan: "Berbeda dengan Nara, di Miyajima memberi makan rusa dilarang; simpan peta dan tiket kertas baik-baik." },
      { x: 29.5, y: 89, aksi: "info", label: "Toko momiji manjū もみじ饅頭", kata: [["もみじ饅頭を五個ください。", "Momiji manjū o goko kudasai.", "Minta lima momiji manjū."], ["中はあんこですか。", "Naka wa anko desu ka.", "Isinya pasta kacang merah?"], ["焼きたてでおいしいですよ。", "Yakitate de oishii desu yo.", "Baru dipanggang, enak lho."]] },
      { x: 48, y: 89, aksi: "info", label: "Nasi belut laut あなごめし", kata: [["あなごめしを一つお願いします。", "Anago meshi o hitotsu onegai shimasu.", "Satu anago meshi, ya."], ["あなごめしは宮島の名物です。", "Anago meshi wa Miyajima no meibutsu desu.", "Anago meshi adalah makanan khas Miyajima."]] },
      { x: 56.5, y: 88.5, aksi: "info", label: "Centong raksasa しゃもじ", kata: [["宮島はしゃもじが有名です。", "Miyajima wa shamoji ga yūmei desu.", "Miyajima terkenal dengan centong nasi."], ["お土産にしゃもじを買いましょう。", "Omiyage ni shamoji o kaimashō.", "Ayo beli centong untuk oleh-oleh."]] },
      { x: 71.5, y: 89, aksi: "info", label: "Tiram bakar 焼がき", kata: [["焼きがきを二つください。", "Yakigaki o futatsu kudasai.", "Minta dua tiram bakar."], ["広島のかきは大きいですね。", "Hiroshima no kaki wa ōkii desu ne.", "Tiram Hiroshima besar, ya."]] },
      { x: 88, y: 41.5, aksi: "info", label: "Pagoda lima tingkat 五重塔", kata: [["五重塔は赤くてきれいです。", "Gojū no tō wa akakute kirei desu.", "Pagoda lima tingkatnya merah dan indah."], ["あの丘まで歩きましょう。", "Ano oka made arukimashō.", "Ayo jalan sampai bukit itu."]] },
    ],
  },
  kamakura: {
    bg: "sendagi/kamakura", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 9, nama: "Kamakura · 鎌倉", spawn: [18, 92], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 18, y: 92, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: "PULANG" },
      { x: 61, y: 60, aksi: "info", label: "Buddha Agung Kamakura 鎌倉大仏", kata: [["これは鎌倉の大仏です。", "Kore wa Kamakura no Daibutsu desu.", "Ini Buddha Agung Kamakura."], ["とても大きいですね。", "Totemo ōkii desu ne.", "Besar sekali, ya."], ["大仏の中に入ることができます。", "Daibutsu no naka ni hairu koto ga dekimasu.", "Kita bisa masuk ke dalam Buddha Agung."]], catatan: "Patung perunggu ini tingginya sekitar 11 meter dan sudah duduk di luar ruangan sejak aulanya hanyut oleh tsunami pada abad ke-15." },
      { x: 61, y: 74, aksi: "info", label: "Gerbang Niōmon 仁王門", kata: [["ここは高徳院の門です。", "Koko wa Kōtoku-in no mon desu.", "Ini gerbang kuil Kōtoku-in."], ["入口でチケットを買います。", "Iriguchi de chiketto o kaimasu.", "Tiket dibeli di pintu masuk."]] },
      { x: 19.5, y: 49, aksi: "info", label: "Tsurugaoka Hachimangū 鶴岡八幡宮", kata: [["鶴岡八幡宮は鎌倉でいちばん有名な神社です。", "Tsurugaoka Hachimangū wa Kamakura de ichiban yūmei na jinja desu.", "Tsurugaoka Hachimangū adalah kuil Shinto paling terkenal di Kamakura."], ["長い石段を上りましょう。", "Nagai ishidan o noborimashō.", "Ayo naik tangga batu yang panjang."], ["鳥居の前でおじぎをします。", "Torii no mae de ojigi o shimasu.", "Membungkuk dulu di depan torii."]], catatan: "Berjalanlah di pinggir: bagian tengah jalan menuju kuil dianggap jalan para dewa." },
      { x: 19.5, y: 72, aksi: "info", label: "Komachi-dōri 小町通り", kata: [["小町通りはお店がたくさんあります。", "Komachi-dōri wa omise ga takusan arimasu.", "Di Komachi-dōri ada banyak toko."], ["週末はとてもにぎやかです。", "Shūmatsu wa totemo nigiyaka desu.", "Akhir pekan ramai sekali."]], catatan: "Banyak toko di sini meminta pengunjung tidak makan sambil berjalan; habiskan di depan toko." },
      { x: 28, y: 63, aksi: "info", label: "Es krim matcha 抹茶ソフト", kata: [["抹茶ソフトをひとつください。", "Matcha sofuto o hitotsu kudasai.", "Minta satu es krim lembut matcha."], ["少しにがくて、おいしいです。", "Sukoshi nigakute, oishii desu.", "Agak pahit dan enak."]] },
      { x: 36.5, y: 63, aksi: "info", label: "Shirasu-don しらす丼", kata: [["しらす丼は鎌倉の名物です。", "Shirasu-don wa Kamakura no meibutsu desu.", "Shirasu-don adalah makanan khas Kamakura."], ["しらすは小さい魚です。", "Shirasu wa chiisai sakana desu.", "Shirasu adalah ikan kecil."]] },
      { x: 6, y: 63, aksi: "info", label: "Toko senbei せんべい", kata: [["焼きたてのせんべいはいかがですか。", "Yakitate no senbei wa ikaga desu ka.", "Mau senbei yang baru dipanggang?"], ["しょうゆの味がします。", "Shōyu no aji ga shimasu.", "Rasanya kecap asin."]] },
      { x: 54, y: 83, aksi: "info", label: "Trem pantai 路面電車", kata: [["この電車は海の近くを走ります。", "Kono densha wa umi no chikaku o hashirimasu.", "Kereta ini melaju di dekat laut."], ["踏切では止まって、左右を見てください。", "Fumikiri de wa tomatte, sayū o mite kudasai.", "Di perlintasan, berhentilah dan lihat ke kiri dan kanan."]] },
      { x: 87, y: 60, aksi: "info", label: "Laut Shōnan 湘南の海", kata: [["湘南の海はきれいですね。", "Shōnan no umi wa kirei desu ne.", "Laut Shōnan indah, ya."], ["夏はたくさんの人が泳ぎに来ます。", "Natsu wa takusan no hito ga oyogi ni kimasu.", "Saat musim panas banyak orang datang berenang."]] },
      { x: 58, y: 66, aksi: "info", label: "Bunga ajisai あじさい", kata: [["あじさいは六月にさきます。", "Ajisai wa rokugatsu ni sakimasu.", "Ajisai mekar di bulan Juni."], ["青やむらさきの花がきれいです。", "Ao ya murasaki no hana ga kirei desu.", "Bunganya yang biru dan ungu cantik."]], catatan: "Kamakura terkenal dengan jalan setapak ajisai saat musim hujan (tsuyu)." },
    ],
  },
  /* ---- Shirose Dreamland: taman hiburan rekaan sendiri di Maihama, 4 peta 2x2 yang tersambung ---- */
  taman1: {
    bg: "sendagi/taman1", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 12, nama: "Shirose Dreamland · Gerbang", spawn: [16, 93], spawnDari: { taman2: [96, 57], taman3: [50, 96] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 16, y: 92, aksi: "kelas", label: "Stasiun Maihama 舞浜駅", tanya: "Mau ke mana?", menu: "PULANG" },
      { x: 98.5, y: 57, aksi: "masuk", ke: "taman2", label: "Ke Area Kastil" },
      { x: 50, y: 98.5, aksi: "masuk", ke: "taman3", label: "Ke Area Petualangan" },
      { x: 36, y: 76, aksi: "info", label: "Loket Tiket チケット", kata: [["大人一枚と子ども一枚、お願いします。", "Otona ichimai to kodomo ichimai, onegaishimasu.", "Satu tiket dewasa dan satu tiket anak, tolong."], ["ワンデーパスはいくらですか。", "Wan dē pasu wa ikura desu ka.", "Berapa harga tiket terusan satu hari?"], ["カードで払えますか。", "Kādo de haraemasu ka.", "Bisa bayar pakai kartu?"]] },
      { x: 22, y: 63, aksi: "info", label: "Gerbang Masuk 入口", kata: [["シロセ・ドリームランドへようこそ！", "Shirose Dorīmurando e yōkoso!", "Selamat datang di Shirose Dreamland!"], ["チケットをかざしてください。", "Chiketto o kazashite kudasai.", "Silakan tempelkan tiketnya ke pemindai."], ["再入場はできますか。", "Sainyūjō wa dekimasu ka.", "Boleh masuk lagi setelah keluar?"]] },
      { x: 5, y: 95, aksi: "info", label: "Loker Koin コインロッカー", kata: [["コインロッカーはいくらですか。", "Koin rokkā wa ikura desu ka.", "Loker koin berapa harganya?"], ["一回五百円です。", "Ikkai gohyaku-en desu.", "Sekali pakai 500 yen."], ["大きい荷物は入りますか。", "Ōkii nimotsu wa hairimasu ka.", "Barang besar muat?"]] },
      { x: 12, y: 21.5, aksi: "info", label: "Pusat Tamu ゲストセンター", kata: [["すみません、子どもが迷子になりました。", "Sumimasen, kodomo ga maigo ni narimashita.", "Permisi, anak saya terpisah (hilang)."], ["赤い帽子をかぶった五歳の男の子です。", "Akai bōshi o kabutta go-sai no otoko no ko desu.", "Anak laki-laki lima tahun yang memakai topi merah."], ["パークの地図をもらえますか。", "Pāku no chizu o moraemasu ka.", "Boleh minta peta taman?"]] },
      { x: 35.5, y: 28, aksi: "info", label: "Patung Shiro-chan シロちゃん", kata: [["シロちゃんと写真を撮りたいです。", "Shiro-chan to shashin o toritai desu.", "Saya ingin berfoto dengan Shiro-chan."], ["すみません、写真を撮っていただけませんか。", "Sumimasen, shashin o totte itadakemasen ka.", "Permisi, maukah Anda memotretkan kami?"], ["はい、チーズ！", "Hai, chīzu!", "Siap, cheese!"]] },
      { x: 62, y: 70.5, aksi: "info", label: "Gerobak Popcorn ポップコーン", kata: [["ポップコーンは何味がありますか。", "Poppukōn wa nani aji ga arimasu ka.", "Popcorn ada rasa apa saja?"], ["キャラメル味とカレー味があります。", "Kyarameru aji to karē aji ga arimasu.", "Ada rasa karamel dan rasa kari."], ["キャラメルを一つください。", "Kyarameru o hitotsu kudasai.", "Minta satu yang karamel."]] },
      { x: 90, y: 70.5, aksi: "info", label: "Gerobak Churros チュロス", kata: [["チュロスを二本ください。", "Churosu o nihon kudasai.", "Minta dua batang churros."], ["シナモン味はありますか。", "Shinamon aji wa arimasu ka.", "Ada rasa kayu manis?"], ["熱いので、気をつけてください。", "Atsui node, ki o tsukete kudasai.", "Masih panas, hati-hati ya."]] },
      { x: 62, y: 52.5, aksi: "info", label: "Toko Oleh-oleh おみやげ", kata: [["このぬいぐるみはいくらですか。", "Kono nuigurumi wa ikura desu ka.", "Boneka ini berapa harganya?"], ["プレゼント用に包んでください。", "Purezento-yō ni tsutsunde kudasai.", "Tolong dibungkus untuk hadiah."], ["袋は要りません。", "Fukuro wa irimasen.", "Tidak perlu kantong."]] },
      { x: 90, y: 52.5, aksi: "info", label: "Toko Kamera カメラ", kata: [["モバイルバッテリーはありますか。", "Mobairu batterī wa arimasu ka.", "Ada power bank?"], ["写真をプリントできますか。", "Shashin o purinto dekimasu ka.", "Bisa cetak foto?"], ["何時にできますか。", "Nanji ni dekimasu ka.", "Jam berapa selesai?"]] },
      { x: 79, y: 86, aksi: "info", label: "Air Mancur & Rute Parade 噴水", kata: [["噴水の前で待ち合わせしましょう。", "Funsui no mae de machiawase shimashō.", "Ayo ketemuan di depan air mancur."], ["パレードは何時からですか。", "Parēdo wa nanji kara desu ka.", "Paradenya mulai jam berapa?"], ["三時からこの通りを通ります。", "Sanji kara kono tōri o tōrimasu.", "Mulai jam tiga lewat jalan ini."]] },
    ],
  },
  taman2: {
    bg: "sendagi/taman2", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 12, nama: "Shirose Dreamland · Kastil", spawn: [4, 58], spawnDari: { taman1: [4, 58], taman4: [50, 96] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 1.5, y: 58, aksi: "masuk", ke: "taman1", label: "Ke Gerbang & Jalan Utama" },
      { x: 50, y: 98.5, aksi: "masuk", ke: "taman4", label: "Ke Area Masa Depan" },
      { x: 50, y: 45, aksi: "info", label: "Istana Mimpi ゆめのお城", kata: [["お城の中に入れますか。", "Oshiro no naka ni hairemasu ka.", "Bisa masuk ke dalam istana?"], ["夜はお城がライトアップされます。", "Yoru wa oshiro ga raitoappu saremasu.", "Malam hari istananya diterangi lampu."], ["とてもきれいですね。", "Totemo kirei desu ne.", "Indah sekali ya."]] },
      { x: 60, y: 50, aksi: "info", label: "Tempat Foto Istana フォトスポット", kata: [["ここからお城がよく見えます。", "Koko kara oshiro ga yoku miemasu.", "Dari sini istana kelihatan jelas."], ["お城と一緒に撮ってもらえますか。", "Oshiro to issho ni totte moraemasu ka.", "Bisa memotret saya bersama istana?"], ["もう一枚お願いします。", "Mō ichimai onegaishimasu.", "Satu kali lagi, tolong."]] },
      { x: 50, y: 66.5, aksi: "info", label: "Air Mancur Alun-alun 噴水広場", kata: [["ここで少し休みましょう。", "Koko de sukoshi yasumimashō.", "Ayo istirahat sebentar di sini."], ["噴水にコインを入れないでください。", "Funsui ni koin o irenaide kudasai.", "Jangan melempar koin ke air mancur."]] },
      { x: 20, y: 91, aksi: "info", label: "Komidi Putar メリーゴーランド", kata: [["メリーゴーランドの待ち時間は何分ですか。", "Merīgōrando no machijikan wa nanpun desu ka.", "Waktu tunggu komidi putar berapa menit?"], ["今、十五分ぐらいです。", "Ima, jūgofun gurai desu.", "Sekarang sekitar 15 menit."], ["小さい子どもと一緒に乗れますか。", "Chiisai kodomo to issho ni noremasu ka.", "Boleh naik bersama anak kecil?"]] },
      { x: 80, y: 91.5, aksi: "info", label: "Cangkir Tulip くるくるチューリップ", kata: [["真ん中のハンドルを回すと、速くなります。", "Mannaka no handoru o mawasu to, hayaku narimasu.", "Kalau setir di tengah diputar, jadi lebih cepat."], ["回りすぎて、目が回りました。", "Mawarisugite, me ga mawarimashita.", "Berputar terlalu kencang, saya jadi pusing."], ["荷物はここに置いてください。", "Nimotsu wa koko ni oite kudasai.", "Silakan taruh barang di sini."]] },
      { x: 90, y: 56, aksi: "info", label: "Toko Gaun プリンセスドレス", kata: [["このドレスを試着してもいいですか。", "Kono doresu o shichaku shite mo ii desu ka.", "Boleh saya coba gaun ini?"], ["子ども用のサイズはありますか。", "Kodomo-yō no saizu wa arimasu ka.", "Ada ukuran untuk anak?"], ["カチューシャもください。", "Kachūsha mo kudasai.", "Bando-nya juga, tolong."]] },
      { x: 70, y: 79.5, aksi: "info", label: "Gerobak Es Krim アイス", kata: [["いちごアイスを一つください。", "Ichigo aisu o hitotsu kudasai.", "Minta satu es krim stroberi."], ["コーンとカップ、どちらにしますか。", "Kōn to kappu, dochira ni shimasu ka.", "Mau pakai cone atau cup?"], ["カップでお願いします。", "Kappu de onegaishimasu.", "Pakai cup, tolong."]] },
      { x: 30, y: 79.5, aksi: "info", label: "Gerobak Popcorn ポップコーン", kata: [["ポップコーンバケツを買いたいです。", "Poppukōn baketsu o kaitai desu.", "Saya mau beli ember popcorn."], ["おかわりはいくらですか。", "Okawari wa ikura desu ka.", "Isi ulangnya berapa?"], ["しお味をお願いします。", "Shio aji o onegaishimasu.", "Rasa asin, tolong."]] },
    ],
  },
  taman3: {
    bg: "sendagi/taman3", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 12, nama: "Shirose Dreamland · Petualangan", spawn: [50, 5], spawnDari: { taman1: [50, 5], taman4: [96, 58] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 50, y: 1.5, aksi: "masuk", ke: "taman1", label: "Ke Gerbang & Jalan Utama" },
      { x: 98.5, y: 58, aksi: "masuk", ke: "taman4", label: "Ke Area Masa Depan" },
      { x: 50, y: 26, aksi: "info", label: "Gapura Petualangan アドベンチャーランド", kata: [["アドベンチャーランドへようこそ！", "Adobenchārando e yōkoso!", "Selamat datang di Adventureland!"], ["トイレはどこですか。", "Toire wa doko desu ka.", "Toiletnya di mana?"], ["まっすぐ行って、右にあります。", "Massugu itte, migi ni arimasu.", "Jalan lurus, ada di sebelah kanan."]] },
      { x: 36, y: 48.5, aksi: "info", label: "Coaster Tambang 鉱山コースター", kata: [["このコースターは何分待ちですか。", "Kono kōsutā wa nanpun machi desu ka.", "Coaster ini antre berapa menit?"], ["今、四十五分待ちです。", "Ima, yonjūgofun machi desu.", "Sekarang antre 45 menit."], ["ちょっとこわいけど、乗ってみたいです。", "Chotto kowai kedo, notte mitai desu.", "Agak seram, tapi saya ingin mencoba naik."]] },
      { x: 43, y: 51.5, aksi: "info", label: "Batas Tinggi Badan 身長制限", kata: [["身長制限は百十センチです。", "Shinchō seigen wa hyakujussenchi desu.", "Batas tinggi badan 110 cm."], ["ここに立って、身長をはかってください。", "Koko ni tatte, shinchō o hakatte kudasai.", "Silakan berdiri di sini untuk mengukur tinggi badan."], ["すみません、この子は乗れません。", "Sumimasen, kono ko wa noremasen.", "Maaf, anak ini belum bisa naik."]] },
      { x: 22, y: 67, aksi: "info", label: "Dermaga Jungle River ジャングルリバー", kata: [["ジャングルリバーの船に乗りましょう。", "Janguru ribā no fune ni norimashō.", "Ayo naik perahu Jungle River."], ["前の席に座ってもいいですか。", "Mae no seki ni suwatte mo ii desu ka.", "Boleh duduk di kursi depan?"], ["水がかかるかもしれません。", "Mizu ga kakaru kamoshiremasen.", "Mungkin kena cipratan air."]] },
      { x: 76, y: 66.5, aksi: "info", label: "Kapal Umikaze うみかぜ号", kata: [["あの船は何という名前ですか。", "Ano fune wa nan to iu namae desu ka.", "Kapal itu namanya apa?"], ["「うみかぜ号」です。中を見学できます。", "\"Umikaze-gō\" desu. Naka o kengaku dekimasu.", "Namanya Umikaze-gō. Bagian dalamnya bisa dikunjungi."], ["船の上から写真を撮りましょう。", "Fune no ue kara shashin o torimashō.", "Ayo berfoto dari atas kapal."]] },
      { x: 68, y: 45, aksi: "info", label: "Kios Jus Tropis トロピカルジュース", kata: [["おすすめは何ですか。", "Osusume wa nan desu ka.", "Yang direkomendasikan apa?"], ["パイナップルジュースが人気です。", "Painappuru jūsu ga ninki desu.", "Jus nanas yang paling populer."], ["氷を少なめにしてください。", "Kōri o sukuname ni shite kudasai.", "Esnya sedikit saja, tolong."]] },
      { x: 84, y: 45, aksi: "info", label: "Kios Jagung Bakar やきとうもろこし", kata: [["やきとうもろこしを一本ください。", "Yaki tōmorokoshi o ippon kudasai.", "Minta satu jagung bakar."], ["しょうゆ味でおいしいですよ。", "Shōyu aji de oishii desu yo.", "Rasa kecap asin, enak lho."], ["ここで食べてもいいですか。", "Koko de tabete mo ii desu ka.", "Boleh makan di sini?"]] },
      { x: 97, y: 45, aksi: "info", label: "Kios Es Mangga マンゴーアイス", kata: [["マンゴーアイスはまだありますか。", "Mangō aisu wa mada arimasu ka.", "Es krim mangga masih ada?"], ["すみません、今日は売り切れました。", "Sumimasen, kyō wa urikiremashita.", "Maaf, hari ini sudah habis."], ["では、ココナッツ味をください。", "Dewa, kokonattsu aji o kudasai.", "Kalau begitu, minta rasa kelapa."]] },
    ],
  },
  taman4: {
    bg: "sendagi/taman4", varian: "jam", ratio: "1344/756", luas: 2100, jumlah: 12, nama: "Shirose Dreamland · Masa Depan", spawn: [50, 5], spawnDari: { taman2: [50, 5], taman3: [4, 58] }, induk: "kerajaan", warga: WARGA.desa,
    titik: [
      { x: 50, y: 1.5, aksi: "masuk", ke: "taman2", label: "Ke Area Kastil" },
      { x: 1.5, y: 58, aksi: "masuk", ke: "taman3", label: "Ke Area Petualangan" },
      { x: 78, y: 40, aksi: "info", label: "Coaster Kubah ほしぞらコースター", kata: [["ほしぞらコースターは暗い中を走ります。", "Hoshizora kōsutā wa kurai naka o hashirimasu.", "Hoshizora Coaster melaju di dalam gelap."], ["待ち時間は六十分です。", "Machijikan wa rokujuppun desu.", "Waktu tunggunya 60 menit."], ["優先チケットはありますか。", "Yūsen chiketto wa arimasu ka.", "Ada tiket prioritas?"]] },
      { x: 90, y: 49.5, aksi: "info", label: "Batas Tinggi Badan 身長制限", kata: [["身長百二十センチ以上の方が乗れます。", "Shinchō hyakunijussenchi ijō no kata ga noremasu.", "Yang tingginya 120 cm ke atas bisa naik."], ["帽子とめがねを外してください。", "Bōshi to megane o hazushite kudasai.", "Topi dan kacamata tolong dilepas."]] },
      { x: 22, y: 42, aksi: "info", label: "Roket Putar くるくるロケット", kata: [["ロケットに乗って、空を飛びましょう！", "Roketto ni notte, sora o tobimashō!", "Ayo naik roket dan terbang ke langit!"], ["レバーを引くと、上に上がります。", "Rebā o hiku to, ue ni agarimasu.", "Kalau tuasnya ditarik, roketnya naik."], ["シートベルトをしめてください。", "Shīto beruto o shimete kudasai.", "Silakan kencangkan sabuk pengaman."]] },
      { x: 50, y: 62, aksi: "info", label: "Patung Shiro Astronot 宇宙のシロちゃん", kata: [["宇宙服のシロちゃん、かわいいですね。", "Uchūfuku no Shiro-chan, kawaii desu ne.", "Shiro-chan berbaju astronot, imut ya."], ["夜になると、リングが光ります。", "Yoru ni naru to, ringu ga hikarimasu.", "Saat malam, cincinnya menyala."]] },
      { x: 75, y: 88.5, aksi: "info", label: "Teater Pertunjukan ショー", kata: [["次のショーは何時からですか。", "Tsugi no shō wa nanji kara desu ka.", "Pertunjukan berikutnya mulai jam berapa?"], ["ショーの間、写真を撮ってもいいですか。", "Shō no aida, shashin o totte mo ii desu ka.", "Selama pertunjukan, boleh ambil foto?"], ["フラッシュは使わないでください。", "Furasshu wa tsukawanaide kudasai.", "Tolong jangan pakai flash."]] },
      { x: 63, y: 81.5, aksi: "info", label: "Jadwal Pertunjukan ショーの時間", kata: [["ショーは三時と七時半です。", "Shō wa sanji to shichiji han desu.", "Pertunjukannya jam 3 dan jam 7.30."], ["十五分前に並びましょう。", "Jūgofun mae ni narabimashō.", "Ayo antre 15 menit sebelumnya."]] },
      { x: 26, y: 88.5, aksi: "info", label: "Kios Robot ロボット・スナック", kata: [["ロボまんを一つと、ポテトをください。", "Robo-man o hitotsu to, poteto o kudasai.", "Minta satu bakpao robot dan kentang goreng."], ["飲み物はいかがですか。", "Nomimono wa ikaga desu ka.", "Mau minumannya sekalian?"], ["全部で千二百円です。", "Zenbu de sen nihyaku-en desu.", "Semuanya 1.200 yen."]] },
    ],
  },
  sekolah: {   // kampus di Hakusan
    bg: "sendagi/sekolah", varian: "musim", ratio: "1344/756", luas: 2100, dekat: 1, nama: "Sekolah Shirose · Hakusan", spawn: [50, 64], spawnDari: { kerajaan: [31, 94], ueno: [31, 94], tokyotower: [31, 94], akihabara: [31, 94], asakusa: [31, 94], haneda: [31, 94], shibuya: [31, 94], shinjuku: [31, 94], pelabuhan: [31, 94] }, induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 25, y: 93.8, aksi: "kelas", label: "Halte bus", tanya: "Mau naik bus ke mana?", menu: bus("sekolah") },
      { x: 50, y: 54, aksi: "masuk", ke: "aula", label: "Sekolah Shirose", polos: 1 },   // papan "SHIROSE NIHONGO" sudah ada di gambar
      { x: 82, y: 58, aksi: "info", label: "Gedung 8 八号館", kata: [["八号館で授業があります。", "Hachi-gōkan de jugyō ga arimasu.", "Ada kuliah di gedung 8."]] },
      { x: 19, y: 84, aksi: "info", label: "Kantin 学生食堂", kata: [["学食で昼ご飯を食べます。", "Gakushoku de hirugohan o tabemasu.", "Saya makan siang di kantin kampus."]] },
      { x: 33, y: 71, aksi: "info", label: "Patung pendiri 銅像", kata: [["銅像の前で会いましょう。", "Dōzō no mae de aimashō.", "Mari bertemu di depan patung."]] },
    ],
  },
  sudou: {   // taman dua tingkat: lapangan di atas tebing, kolam di bawah, disambung tangga
    bg: "sendagi/sudou", varian: "musim", ratio: "1344/756", luas: 2100, dekat: 1, jumlah: 7, nama: "Sudou Kouen", spawn: [55, 93], induk: "kerajaan", warga: WARGA.kerajaan,
    titik: [
      { x: 55, y: 98, aksi: "keluar", label: "Ke Sendagi" },
      { x: 55, y: 57, aksi: "info", label: "Kuil Benten 弁財天", kata: [["島に小さい神社があります。", "Shima ni chiisai jinja ga arimasu.", "Di pulau itu ada kuil kecil."], ["橋を渡ってください。", "Hashi o watatte kudasai.", "Silakan menyeberangi jembatan."]] },
      { x: 83, y: 45, aksi: "info", label: "Tangga 階段", kata: [["階段を下りて、池へ行きます。", "Kaidan o orite, ike e ikimasu.", "Turun tangga lalu ke kolam."]] },
      { x: 20, y: 24, aksi: "info", label: "Atas air terjun 滝", kata: [["滝の音が聞こえます。", "Taki no oto ga kikoemasu.", "Terdengar suara air terjun."], ["上から池が見えます。", "Ue kara ike ga miemasu.", "Dari atas terlihat kolamnya."]] },
      { x: 93, y: 28, aksi: "info", label: "Gubuk kuil お堂", kata: [["靴を脱いでください。", "Kutsu o nuide kudasai.", "Silakan lepas sepatunya."]] },
      { x: 9.5, y: 52, aksi: "info", label: "Tanjakan 坂道", kata: [["坂を上ってください。", "Saka o nobotte kudasai.", "Silakan naik tanjakannya."]] },
      { x: 53, y: 22, aksi: "info", label: "Taman bermain 遊び場", kata: [["子供たちがブランコで遊んでいます。", "Kodomo-tachi ga buranko de asonde imasu.", "Anak-anak sedang bermain ayunan."], ["一緒に遊びましょう。", "Issho ni asobimashō.", "Ayo main bersama."]] },
      { x: 29, y: 86, aksi: "info", label: "Tepi kolam 池", kata: [["池に鯉がいます。", "Ike ni koi ga imasu.", "Ada ikan koi di kolam."], ["藤の花がきれいですね。", "Fuji no hana ga kirei desu ne.", "Bunga wisterianya indah, ya."]] },
    ],
  },
  aula: {
    bg: "sendagi/aula", varian: "jam", ratio: "1344/756", jumlah: 4, nama: "Aula Sekolah", spawn: [50.0, 77.3], induk: "sekolah", warga: WARGA.kerajaan,
    titik: [{ x: 50.0, y: 82.3, aksi: "keluar", label: "Ke halaman sekolah" }, { x: 77.0, y: 62.5, aksi: "kelas", label: "Loket · Daftar JLPT", tanya: "Mau daftar dan bayar level yang mana?", menu: ["N5", "N4", "N3", "N2", "N1"].map(n => ({ label: "💳 JLPT " + n, bayar: n })) }, ...PINTU_AULA,
      { x: 16.0, y: 48.0, aksi: "info", label: "Lemari piala トロフィー", kata: [["これは何のトロフィーですか。", "Kore wa nan no torofī desu ka.", "Ini piala apa?"], ["スピーチ大会で一位になりました。", "Supīchi taikai de ichii ni narimashita.", "Juara satu di lomba pidato."]] },
      { x: 28.0, y: 48.0, aksi: "info", label: "Mesin minuman 自動販売機", kata: [["百円玉がありますか。", "Hyaku-en dama ga arimasu ka.", "Ada koin seratus yen?"], ["冷たいお茶を買います。", "Tsumetai ocha o kaimasu.", "Saya beli teh dingin."]] },
      { x: 20.0, y: 62.0, aksi: "info", label: "Papan pengumuman お知らせ", kata: [["お知らせを読んでください。", "Oshirase o yonde kudasai.", "Tolong baca pengumumannya."], ["試験は何日ですか。", "Shiken wa nannichi desu ka.", "Ujiannya tanggal berapa?"], ["来週、休みがあります。", "Raishū, yasumi ga arimasu.", "Minggu depan ada libur."]] },
      { x: 18.0, y: 79.0, aksi: "info", label: "Rak sepatu 下駄箱", kata: [["ここで靴を脱いでください。", "Koko de kutsu o nuide kudasai.", "Tolong lepas sepatu di sini."], ["スリッパをはいてください。", "Surippa o haite kudasai.", "Tolong pakai sandal dalam."], ["靴を下駄箱に入れます。", "Kutsu o getabako ni iremasu.", "Saya masukkan sepatu ke rak sepatu."]] },
      { x: 50.0, y: 62.0, aksi: "info", label: "Lambang sekolah 白瀬学校", kata: [["白瀬学校へようこそ。", "Shirose Gakkō e yōkoso.", "Selamat datang di Sekolah Shirose."], ["毎日日本語を勉強しています。", "Mainichi Nihongo o benkyō shite imasu.", "Saya belajar bahasa Jepang setiap hari."]] },
      { x: 63.0, y: 65.0, aksi: "info", label: "Alat tulis 鉛筆", kata: [["鉛筆を貸してください。", "Enpitsu o kashite kudasai.", "Tolong pinjamkan pensil."], ["消しゴムはありますか。", "Keshigomu wa arimasu ka.", "Ada penghapus?"], ["名前を書いてください。", "Namae o kaite kudasai.", "Tolong tulis nama."]] },
      { x: 78.5, y: 79.0, aksi: "info", label: "Bangku tunggu ベンチ", kata: [["ここで待ってください。", "Koko de matte kudasai.", "Silakan tunggu di sini."], ["順番を待ちます。", "Junban o machimasu.", "Saya menunggu giliran."]] },
      { x: 85.0, y: 40.0, aksi: "info", label: "Alat pemadam api 消火器", kata: [["消火器はここにあります。", "Shōkaki wa koko ni arimasu.", "Alat pemadam api ada di sini."], ["火事です！", "Kaji desu!", "Kebakaran!"], ["119番に電話してください。", "Ichi-ichi-kyū ban ni denwa shite kudasai.", "Tolong telepon 119."]] }],
  },
  "kelas-n5": kelas("n5", "Ruang N5", JL("n5")),
  "kelas-n4": kelas("n4", "Ruang N4", JL("n4")),
  "kelas-n3": kelas("n3", "Ruang N3", JL("n3")),
  "kelas-n2": kelas("n2", "Ruang N2", JL("n2")),
  "kelas-n1": kelas("n1", "Ruang N1", JL("n1")),
  "kelas-jft": kelas("jft", "Ruang JFT", [{ label: "📘 Belajar JFT", route: "jft-belajar", level: "ir0" }, { label: "📝 Ujian JFT", route: "jft-ujian", level: "ir0" }, { label: "📒 Rangkuman JFT", route: "jft-rangkuman", level: "ir0" }]),
  "kelas-kaiwa": kelas("kaiwa", "Ruang Kaiwa", [{ label: "🗣️ Latihan Kaiwa", route: "kaiwa" }]),
  "kelas-mensetsu": kelas("mensetsu", "Ruang Mensetsu", [{ label: "🤝 Latihan Mensetsu (wawancara)", route: "mensetsu" }], 50.0, 51.3),
  "kelas-kana": kelas("kana", "Ruang Hiragana・Katakana", [{ label: "あ Pusat Kana", route: "kana" }, { label: "📋 Tabel", route: "kana-tabel" }, { label: "✍️ Tulis", route: "kana-tulis" }, { label: "🧠 Hafalan", route: "kana-hafalan" }, { label: "📝 Tes", route: "kana-tes" }]),
  arena: {
    bg: "sendagi/arena", ratio: "1344/756", luas: 1500, dekat: 1, nama: "Arena Bos", spawn: [50, 88], induk: "kamar",
    titik: [
      { x: 50, y: 97, aksi: "keluar", label: "Keluar dari arena" },
      ...BOS.map(([id, label, jp, x, y]) => ({ x, y, aksi: "route", route: "duel", lawan: id, bos: id, jp, label, tombol: "⚔️ Lawan " + label })),
    ],
  },
};
// pintu bangunan tempat keluar muncul: (scene tujuan → posisi pintunya di scene induk)
/* gedung kota yang bisa dimasuki; `bersama` = dipakai beberapa kota, jadi pintu keluarnya kembali ke tempat masuknya (ASAL) */
const TAMBAHAN = { ...GEDUNG, ...SARANA.SCENES };
for (const id in TAMBAHAN) if (LANGKAH[id]) SCENES[id] = TAMBAHAN[id];   // hanya yang rendernya sudah ada
for (const id of ["kafe", "bandara", "konbini", "baju", "salon", "buku", "istana", "aula"]) SCENES[id].bersama = 1;   // dipakai beberapa kota: keluarnya ke tempat masuk
/* ruangan lama memakai ruangan 3D yang baru: gambar, tabrakan, benda depan, dan letak semua titiknya ikut pindah */
for (const [id, p] of Object.entries(PINDAH)) if (LANGKAH[p.bg]) {
  const sc = SCENES[id]; GRID[id] = LANGKAH[p.bg]; DEPAN[id] = DEPAN[p.bg]; delete KATA[id]; Object.assign(sc, { bg: "sendagi/" + p.bg, varian: "jam", ratio: "1344/756", spawn: [50, 77.3] });
  sc.titik = sc.titik.filter(t => { if (t.aksi === "keluar") { t.x = 50; t.y = 82.3; return true; } const k = Object.keys(p.titik).find(k => t.label.startsWith(k)); if (!k) return false; const [x, y, nx, ny] = p.titik[k]; Object.assign(t, { x, y }, t.npc ? { nx: nx ?? x, ny: ny ?? y } : {}); return true; });
}
for (const sc of [...Object.values(TAMBAHAN), ...Object.keys(PINDAH).map(id => SCENES[id]).filter(sc => !sc.warga)]) { const tetap = sc.titik.map(t => t.npc); sc.warga = WARGA.kerajaan.concat(WARGA.desa).filter(n => !tetap.includes(n)); for (const t of sc.titik) if (t.menu === "GAME") t.menu = GAME; }
for (const [kota, a] of Object.entries(BUKA)) for (const t of SCENES[kota].titik) { const ke = a[labelId(t.label)]; if (SCENES[ke]) { Object.assign(t, { aksi: "masuk", ke }); delete t.menu; delete t.route; delete t.tanya; } }
const ASAL = {};
lengkapi(KATA, SCENES);
const PINTU = {};
Object.values(SCENES).forEach(sc => (sc.titik || []).forEach(t => { if (t.ke && !PINTU[t.ke]) PINTU[t.ke] = [t.x, t.y]; }));

const R = 5.5, LAJU = 340;   // R: jarak (persen) untuk memicu tombol aksi; LAJU: kecepatan jalan pemain, px layar per detik
let W = null;              // keadaan dunia yang sedang jalan

const root = () => document.getElementById("dn-root");
for (const sc of Object.values(SCENES)) for (const t of sc.titik) if (t.kata) t.kata = [...t.kata, ...(KATA_TAMBAH[t.label] || [])];
const stop = () => { simpanPos(); W?.tiga?.tutup(); if (W) { clearInterval(W.gerakT); cancelAnimationFrame(W.raf); document.removeEventListener("keydown", W.kd); document.removeEventListener("keyup", W.ku); window.removeEventListener("resize", W.rs); W = null; } Grafik.jaga(false); document.body.classList.remove("dn-aktif"); Musik.tutupPeta(); };
const simpanPos = () => { if (W && W.pos) window.__duniaPos = { s: W.scene, x: W.pos.x, y: W.pos.y }; };

/* di dunia SSW (pelabuhan & pulau) pemain menjadi KING SSW: wajah tetap milik pemain, tapi rambut jabrik, mahkota, dan jubah */
const KING = { rambut: "spiky", aksesori: "mahkota", pakaian: "o2_jubah_api", item_tangan: "hh_katana" };
const jadiKing = () => !!W && /^(pelabuhan|pulau)/.test(W.scene);
const karSaya = () => { const k = S().siswa?.karakter || {}; return jadiKing() ? { ...k, equipped: { ...(k.equipped || {}), ...KING } } : k; };
function avatar() { try { return charSvg(karSaya(), "netral"); } catch (e) { return "🙂"; } }

let akun = null, Hati = null;   // akun = sambungan simpan progres (null = tamu / tes)
export function initDunia(FB, state) {
  const uid = () => state.user?.uid;
  akun = { uid, muat: () => FB.loadDunia(), simpan: (d) => FB.saveDunia(d), papan: () => FB.leaderboardAdvanced?.("global", 20) };
  Hati?.pakai(akun);
  setInterval(() => Hati.simpan(), 30000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") Hati.simpan(); });
}

export async function renderDunia() {
  return `<div class="dn-wrap" id="dn-root"><div class="dn-msg">Memuat…</div></div>`;
}

/* Penanda di peta: kapal = koin bidang; sisanya = papan nama Jepang berfurigana di atas bendanya + kotak kuning di lantai tempat berdiri. */
/* tempat yang isinya hanya kalimat (tidak ada yang bisa dilakukan) tidak diberi kotak kuning / papan nama / tombol: cukup kartu kosakata */
const hanyaBaca = (sc, t) => t.aksi === "info" && !t.npc && !t.rak && !t.kasir && !t.kaiwa;
const adaKotak = (sc, t) => !hanyaBaca(sc, t) && t.aksi !== "npc" && !t.polos;   // tempat yang diberi kotak kuning / kapal: ikut ditandai di peta kecil
function penanda(t) {
  if (hanyaBaca(SCENES[W.scene], t)) return "";
  const pos = `left:${t.x}%;top:${t.y}%`, kotak = `<span class="dn-ttk" style="${pos}" aria-hidden="true"></span>`;
  const kt = (KATA[W.scene] || []).findIndex(b => b.ke === t.label), buka = kt < 0 ? "" : ` onclick="event.stopPropagation();DN.ketuk(${kt})"`;   // papan nama diketuk = kartu kosakata
  const papan = (kelas, isi) => `${kotak}<button type="button" class="dn-lb dn-lb-kt${kelas}" data-l="${esc(t.label)}" style="${pos}"${buka}>${isi}</button>`;
  if (t.ikon) return `<button type="button" class="dn-koin" data-s="${esc(t.slug)}" style="left:${t.x}%;top:${t.ky}%"${buka}><b>${t.ikon}<img src="${IMG("koin-" + t.slug)}" alt="" onerror="this.remove()"></b><small>${esc(t.nama)}</small></button>`;
  if (t.bos) return `<img class="dn-npc dn-bos" src="${IMG("bos3d-" + t.bos)}" alt="" draggable="false" style="left:${t.x}%;top:${t.y - 5}%;z-index:${Math.round(t.y * 10 - 50)}">${papan(" dn-lb-npc", `<b lang="ja">${esc(t.jp)}</b><i>${esc(t.label)}</i>`)}`;
  if (t.aksi === "keluar") return papan(" dn-lb-pintu", papanNama(t.label));
  if (t.aksi === "npc" || t.polos) return "";
  return papan(t.npc ? " dn-lb-npc" : "", papanNama(t.label));
}

const suaraSaya = () => (karSaya().body === "female" ? "w" : "c");
const GAYA_JALAN = () => { try { return gayaJalan(senjataFx(karSaya().equipped?.item_tangan)); } catch (e) { return "k-kosong"; } };
/* bunyi saat pindah tempat, disusul bunyi khas tempat yang baru didatangi */
const TIBA = { haneda: "bandara", bandara: "bandara", sekolah: "bel", asakusa: "kuil", kuil: "kuil", arena: "bos", konbini: "toko", serbaada: "toko", kafe: "toko", ramen: "toko", gamecenter: "arkade", pachinko: "arkade", kantorpos: "toko", fudousan: "toko", nezu: "kuil", gakuen: "bel", sd: "bel", smp: "bel", sma: "bel", elektronik: "toko", manga: "toko", maid: "toko", depato: "toko", oleholeh: "toko", aulakuil: "kuil", dek: "menara", stasiun: "monorel", baju: "toko", salon: "toko", lapakbuku: "toko" };
function bunyiPindah(ke, dari) {
  if (!SCENES[dari]) return;
  const dua = (f) => f(ke) && f(dari), bis = dua(k => BUS.some(([b]) => b === k));
  if (dari === "stasiun" && BUS.some(([b]) => b === ke) && ASAL.stasiun?.[0] !== ke) Musik.sfx("kereta"); else if (bis) Musik.sfx("bus"); else if (dua(k => /^(pelabuhan|pulau)/.test(k))) Musik.sfx("perahu"); else if (!dua(k => SCENES[k].luas)) Musik.sfx("pintu");
  if (TIBA[ke] && SCENES[dari].induk !== ke) setTimeout(() => { if (W?.scene === ke) Musik.sfx(TIBA[ke]); }, bis ? 2600 : 500);
}
/* benda yang dilihat → bunyinya */
const BUNYI = [[/Kuil|Balai Benten|Gubuk|Pagoda/, "doa"], [/おみくじ/, "omikuji"], [/Keberangkatan/, "pesawat"], [/Kedatangan/, "koper"], [/Stasiun/, "monorel"], [/Taksi/, "taksi"], [/Becak/, "becak"], [/Penyeberangan/, "lampu"], [/^Tokyo Tower|Menara kembar/, "menara"], [/Koinobori|Tanjakan/, "angin"],
  [/Game center/, "arkade"], [/krep|takoyaki|dango|senbei|Gang (ramen|kenangan)/, "goreng"], [/Mesin minuman|Kopi & ATM/, "kaleng"], [/perahu|air terjun|kolam|Teratai|Akuarium/, "cipratan"], [/Rak buku|Majalah|manga/, "halaman"]];
const MUTU_SAYA = () => Grafik.tingkat() === "hemat" ? .4 : .62;   // ketajaman lembar karakter pemain
/* mode 3D (js/main-jalan.js): peta yang bisa dijalani dari belakang karakter → nama modelnya di assets/dunia/3d */
const bersepeda = (id) => !!SCENES[id].luas && id !== "arena", SKALA_RUANG = .24, SKALA_ARENA = .62;   // ruangan & arena digambar lebih besar daripada kota; disamakan dengan ukuran orang
const PETA_3D = Object.fromEntries(Object.keys(SCENES).map(k => [k, { kerajaan: "sendagi", miyako: "kota", desa: "pasar" }[k] || (SCENES[k].luas ? k : String(SCENES[k].bg).split("/").pop())])), K_3D = "shirose-dunia-mode3d", mode3D = () => { try { return localStorage.getItem(K_3D) === "1"; } catch (e) { return false; } };
/* Pulau Penerbangan: gambar bandara kecil (belum ada model 3D), jadi petak jalan dan titiknya ditulis tangan: dermaga, jalan batu, halaman depan gedung, apron */
delete PETA_3D["pulau-penerbangan"];
{ const JALAN = [[44, 80, 56, 99], [45.5, 62, 54.5, 81], [39, 59, 59, 68], [49, 53, 58, 62], [56, 50, 66, 60]];   // [kiri, atas, kanan, bawah] dalam persen
  GRID["pulau-penerbangan"] = (x, y) => !JALAN.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
  const di = [[52, 55.5], [42, 62], [62, 54], [50, 71]];   // lobi, ujian, kaiwa, pelatihan
  SCENES["pulau-penerbangan"].titik.slice(1).forEach((t, i) => { [t.x, t.y] = di[i]; }); }
const GRATIS = new Set(["kerajaan", "halaman", "haneda", "pelabuhan"]);
function masukScene(id, dariId) {
  const sc = SCENES[id]; if (!sc) return;
  if (DN.berbayar(id)) { if (W) { W.dialog = null; W.jalur = null; W.mati = performance.now() + 1500; } (window.toast || alert)(`🔒 ${sc.nama} dibuka dengan berlangganan`); window.openPricing?.(0); return; }
  const el = root(); if (!el) return; W.tiga?.tutup();
  const kata = Suara.pindah(id, dariId, suaraSaya(), W?.naik); if (W) W.naik = false; if (kata) Suara.ucap(kata[0], kata[1]);
  let spawn = sc.spawn;
  if (dariId && sc.spawnDari && sc.spawnDari[dariId]) spawn = sc.spawnDari[dariId];   // lewat tepi peta
  else if (ASAL[dariId]?.[0] === id) spawn = [ASAL[dariId][1], ASAL[dariId][2] + 4];
  else if (sc.titik.some(t => t.ke === dariId && SCENES[dariId]?.bersama)) { const t = sc.titik.find(t => t.ke === dariId); spawn = [t.x, t.y + 4]; }   // naik kereta: turun di stasiun kota tujuan
  else if (dariId && PINTU[dariId] && SCENES[dariId]?.induk === id) spawn = [PINTU[dariId][0], PINTU[dariId][1] + 4];   // keluar dari pintu bangunan
  const hub = bebas(id, sc.spawn[0], sc.spawn[1]);
  const nyambung = (q) => { const j = carijalan(id, q, hub), e = j && j.length ? j.at(-1) : null; return !!e && Math.hypot(e.x - hub.x, e.y - hub.y) <= 3; };
  let p = bebas(id, Math.min(97, spawn[0]), Math.min(96, spawn[1]));   // titik muncul selalu di tempat yang bisa dilewati
  if (!nyambung(p)) outer: for (let r = 2; r < 50; r += 2) for (let a = 0; a < 360; a += 20) {   // jangan muncul di kantong buntu: cari titik terdekat yang tersambung ke jalan utama
    const q = { x: spawn[0] + Math.cos(a * Math.PI / 180) * r, y: spawn[1] + Math.sin(a * Math.PI / 180) * r * .8 };
    if (q.x > 3 && q.x < 97 && q.y > 4 && q.y < 96 && !terhalang(id, q.x, q.y) && nyambung(q)) { p = q; break outer; }
  }
  W.dialog = null; W.zoom = null; root().classList.remove("dn-fokus", "dn-hadap", "dn-fokus-gerak"); W.dari = dariId; W.scene = id; W.pos = { x: p.x, y: p.y }; W.tujuan = null; W.jalur = null; W.mati = performance.now() + 700;   // jeda singkat agar tidak langsung memicu pintu
  root().classList.toggle("dn-lihat", immerse()); W.lihat = null;
  W.warga = daftarWarga(id, sc).slice(0, jumlahWarga(sc)).map(n => wargaBaru(id, n));
  const bg = gambarPeta(sc), cuaca = sc.salju ? "dingin" : sc.varian === "musim" ? suasana().split("-")[0] : "";
  el.innerHTML = `<div class="dn-view" id="dn-view" style="--peta:url('${bg}')"><div class="dn-stage" id="dn-stage"${sc.luas ? " data-peta=1" : " data-dalam=1"}${id === "pelabuhan" ? " data-pelabuhan=1" : ""}${sc.dekat ? " data-dekat=1" : ""}${id.startsWith("pulau") ? " data-pulau=1" : ""} style="--peta:url('${bg}');background-image:var(--peta)">
      ${occ(id)}
      ${sc.titik.filter(t => t.npc).map((t, n) => npcEl(t.npc, "", `left:${t.nx ?? t.x}%;top:${t.ny ?? t.y}%;z-index:${Math.round((t.ny ?? t.y) * 10)}`, ` id="dn-s${n}"`) + nm(t.npc, t.nx ?? t.x, t.ny ?? t.y, "dn-s" + n)).join("")}
      ${W.warga.map((w, i) => npcEl(w.n, "dn-warga", `left:${w.x}%;top:${w.y}%;z-index:${Math.round(w.y * 10)}`, ` id="dn-w${i}"`) + nm(w.n, w.x, w.y, "dn-w" + i)).join("")}
      ${sc.titik.map(penanda).join("")}
      ${(KATA[id] || []).filter(b => !b.ke || sc.luas).map(b => b.k[0]).map(([l, t, w, h]) => `<i class="dn-kt-t" style="left:${l + w / 2}%;top:${t + h / 2}%" aria-hidden="true"></i>`).join("")}
      <span class="dn-tuju" id="dn-tuju" hidden></span>
      <div class="dn-me ${GAYA_JALAN()}" id="dn-me"><span class="dn-av">${avatar()}</span></div>
      <span class="dn-nm dn-nm-me" id="nm-dn-me"><b>${esc(namaSaya())}</b><i>${jadiKing() ? "👑 KING SSW" : esc(levelSaya())}</i></span>
    </div></div>
    ${cuaca && cuaca !== "panas" ? `<div class="dn-cuaca dn-${cuaca}" aria-hidden="true"></div>` : ""}
    ${["kerajaan", "ueno", "kebun", "ameyoko", "tsukiji", "ikebukuro", "harajuku", "odaiba", "otemachi", "ochanomizu", "asakusa", "shinjuku"].includes(id) ? `<a class="dn-osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Data peta © OpenStreetMap contributors</a>` : ""}
    <div class="dn-bar"><b>${esc(sc.nama)}</b><span style="display:flex;gap:6px;align-items:center;"><button type="button" class="btn sm ghost" style="padding:5px 10px;min-height:32px;font-size:12px;" onclick="DN.peta3d()" aria-label="Buka peta Jepang">🗾</button>${CERITA_KOMIK[id] ? `<button type="button" class="btn sm ghost" style="padding:5px 10px;min-height:32px;font-size:12px;" onclick="DN.komik('${id}')" aria-label="Putar komik POV kota ini">🎬</button>` : ""}<button class="btn dn-hamb" aria-label="Pengaturan" onclick="DN.menu()">☰</button></span></div>
    <div class="dn-mini" id="dn-mini"><div class="dn-mini-peta" id="dn-mini-peta" data-r="${sc.ratio.split("/").reduce((a, b) => a / b)}" style="aspect-ratio:${sc.ratio.replace("/", " / ")};background-image:url('${bg}')">${sc.titik.map((t, i) => adaKotak(sc, t) ? `<button type="button" class="dn-mini-ttk" data-i="${i}" style="left:${t.x}%;top:${t.y}%" aria-label="${esc(labelId(t.nama || t.label))}"></button>` : "").join("")}<i class="dn-mini-me" id="dn-mini-me"></i><b class="dn-mini-flag" id="dn-mini-flag" hidden>🚩</b><div class="dn-mini-pop" id="dn-mini-pop" hidden></div></div>${TOMBOL_ZOOM}<small>Cubit atau + untuk memperbesar · ketuk kotak kuning atau tujuanmu · ketuk di luar untuk menutup</small></div>
    ${Hidup.tombol()}
    <button class="dn-pf" onclick="DN.profil()" aria-label="Buka profil"><span class="dn-pf-m"><span>${avatar()}</span><canvas id="dn-pf-k" width="96" height="96" hidden></canvas></span><span><b>${esc(namaSaya())}</b><small>${esc(levelSaya())}${S().gami?.level_karakter ? " · Lv " + esc(S().gami.level_karakter) : ""}</small></span></button>
    <button class="btn dn-selfie" onclick="DN.selfie()">📸 Selfie</button>
    ${KATA[id]?.length ? `<button class="btn dn-belajar" onclick="DN.belajar()" aria-label="Belajar kosakata tempat ini">📖 Kata</button>` : ""}
    <div class="dn-act" id="dn-act"></div>
    <p class="dn-hint${KATA[id] ? " dn-hint-kt" : ""}">${teksHint(id)}</p>`;
  terapGrafik(); Grafik.ulangPantau(); W.masuk = performance.now();
  W.ro?.disconnect(); W.ro?.observe(document.getElementById("dn-view"));
  const st = document.getElementById("dn-stage"); pasangKaki(document.getElementById("dn-me"));
  // semua karakter 3D disiapkan di balik layar "Memuat" supaya tidak tersendat saat bermain
  let maju = () => {};
  const tokoh = import("./sprite-3d.js?v=20270102a").then(m => {
    const kerja = [m.pasang3D(document.getElementById("dn-me"), karSaya(), MUTU_SAYA()).then(() => DN.kepingProfil())];
    st.querySelectorAll(".dn-ni").forEach(e => { const p = gambarWarga(m, e, sc); if (p) kerja.push(p); });
    let n = 0; kerja.forEach(p => p.then(() => maju(++n / kerja.length)));
    return Promise.all(kerja);
  }).catch(() => {});
  const tiga = mode3D() && PETA_3D[id] ? DN.buka3D().catch(() => {}) : null;   // terakhir dimainkan dalam mode 3D: langsung 3D lagi
  /* pelabuhan: bidang yang belum dibuka guru untuk akunmu diberi gembok (aturan akses sama dengan halaman SSW) */
  if (id === "pelabuhan") import("./ssw-core.js?v=20270101c").then(async m => {
    try { await m.loadKelasAkses(); } catch (e) {}
    if (!W || W.scene !== "pelabuhan") return;
    KAPAL.forEach(k => { if (!m.sswAllowed(k.ssw)) document.querySelector(`.dn-koin[data-s="${k.slug}"]`)?.classList.add("kunci"); });
  }).catch(() => {});
  document.querySelectorAll("#dn-stage svg").forEach(s => { try { s.__frozen = 1; s.setCurrentTime(0.04); s.pauseAnimations(); } catch (e) {} });   // __frozen: js/perf.js tidak menggerakkan ulang SVG ini (dulu setCurrentTime + getBoundingClientRect ~8x/detik per warga)   // animasi SMIL aksesori NPC dihentikan: tiap frame mengubah atribut SVG dan membuat jalan tersendat
  const jalanKe = (x, y) => {
    if (immerse() && !W.tiga) { pandangKe(x, y); return; }   // Immerse: tidak berjalan, hanya pindah pandangan
    const d = (t) => Math.min(jarak(sc, t.x - x, t.y - y), t.ky ? jarak(sc, t.x - x, t.ky - y) : 99);
    const pintu = sc.titik.filter(t => jarak(sc, t.x - x, t.y - y) < 2.6 || (t.ky && jarak(sc, t.x - x, t.ky - y) < 3)).sort((a, b) => d(a) - d(b))[0];   // ketuk dekat pintu atau kapalnya = jalan ke yang TERDEKAT
    const tuju = pintu ? { x: pintu.x, y: pintu.y } : { x: Math.max(2, Math.min(98, x)), y: Math.max(4, Math.min(98, y)) };
    lepaskan(); W.jalur = carijalan(W.scene, W.pos, tuju);   // jalan memutar menghindari rintangan
    W.tujuan = null; W.tiba = !W.jalur.length;
    const a = W.jalur.at(-1) || tuju;
    const m = document.getElementById("dn-tuju");   // tanda tujuan: cincin berdenyut di titik akhir jalur
    if (m) { m.style.left = a.x + "%"; m.style.top = a.y + "%"; m.hidden = !W.jalur.length; }
    const f = document.getElementById("dn-mini-flag"); if (f) { f.style.left = a.x + "%"; f.style.top = a.y + "%"; f.hidden = !W.jalur.length; }
  };
  W.jalanKe = jalanKe;
  st.onclick = (e) => {
    const b = st.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100;
    const kena = ((W.zoom && W.dialog === "kata") || (immerse() && !W.dialog)) && kataDi(id, x, y, 3000 / b.width, 3000 / b.height);   // benda kosakata hanya bisa diketuk di mode Immerse; bidang sentuh minimal 30px
    if (performance.now() - (W.geser || 0) < 400) return;   // ujung dari gerakan geser, bukan ketukan
    if (kena) DN.ketuk(...kena);
    else if (W.zoom) DN.tutupDlg();
    else jalanKe(x, y);
  };
  let awal = null, tarik = null;   // kartu terbuka: geser = benda berikutnya/sebelumnya. Immerse: geser = melihat-lihat peta
  el.onpointerdown = (e) => {
    awal = W?.zoom ? [e.clientX, e.clientY] : null;
    tarik = immerse() && !W.zoom && !W.dialog && e.target.closest("#dn-stage") ? { x: e.clientX, y: e.clientY, c: { ...(W.lihat || W.pos) } } : null;
  };
  el.onpointermove = (e) => {
    if (!tarik) return;
    const dx = e.clientX - tarik.x, dy = e.clientY - tarik.y;
    if (!tarik.gerak && Math.hypot(dx, dy) < 8) return;
    tarik.gerak = true; pandangKe(tarik.c.x - dx / W.d.sw * 100, tarik.c.y - dy / W.d.sh * 100);
  };
  el.onpointerup = el.onpointercancel = (e) => {
    if (tarik?.gerak) W.geser = performance.now();
    tarik = null;
    if (!awal || !W?.zoom) return;
    const dx = e.clientX - awal[0], dy = e.clientY - awal[1]; awal = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { W.geser = performance.now(); DN.kata(W.kataN + (dx < 0 ? 1 : -1)); }
  };
  const mini = document.getElementById("dn-mini"), mp = document.getElementById("dn-mini-peta");
  const pop = document.getElementById("dn-mini-pop");
  const zm = pasangZoom(mini, mp, mini.querySelector(".dn-zm"), null, 5, () => mini.classList.contains("buka"));
  const tutupMini = () => { mini.classList.remove("buka"); mp.style.width = ""; pop.hidden = true; mini.scrollTo(0, 0); };
  mp.onclick = (e) => {   // peta kecil: ketuk = buka utuh satu layar (bisa diperbesar). Kotak kuning = nama tempat + "Ke sana"; ketuk tempat lain = jalan ke situ
    e.stopPropagation();
    if (!mini.classList.contains("buka")) { mini.classList.add("buka"); zm.atur(1); return; }
    const kk = e.target.closest(".dn-mini-ttk"), ke = e.target.closest(".dn-mini-pop button");
    if (kk) {
      const t = sc.titik[+kk.dataset.i];
      pop.innerHTML = `${t.nama ? `<b>${esc(t.nama)}</b>` : papanNama(t.label)}<button type="button" class="btn" data-i="${kk.dataset.i}">Ke sana</button>`;
      pop.style.left = t.x + "%"; pop.style.top = t.y + "%"; pop.classList.toggle("bawah", t.y < 25); pop.classList.toggle("kiri", t.x < 15); pop.classList.toggle("kanan", t.x > 85); pop.hidden = false; return;
    }
    if (ke) { const t = sc.titik[+ke.dataset.i]; jalanKe(t.x, t.y); setTimeout(tutupMini, 350); return; }
    if (e.target.closest(".dn-mini-pop")) return;
    const b = mp.getBoundingClientRect();
    jalanKe((e.clientX - b.left) / b.width * 100, (e.clientY - b.top) / b.height * 100);
    setTimeout(tutupMini, 350);
  };
  mini.onclick = (e) => { if (e.target === mini) tutupMini(); };
  W.lalin = pasangKendaraan(st, id, bg.includes("malam"), Grafik.tingkat() === "hemat", () => Musik.sfx("pesawat"));
  if (id === "kerajaan" && !dariId) Bandara.tawarkan();
  ukur();
  Musik.peta(id, sc.salju ? suasana().replace(/^\w+/, "dingin") : suasana()); bunyiPindah(id, dariId); W.dBunyi = null;
  // layar "Memuat…" sampai gambar peta selesai dimuat, supaya tidak ada kilatan kosong saat pindah dunia
  const tut = document.createElement("div"); tut.className = "dn-muat"; tut.style.backgroundImage = `url("${bg.replace(/(-kecil)?\.webp/, "-kecil.webp")}")`;   // latarnya langsung peta tujuan
  const kj = KANJI[id] || (id.startsWith("pulau") ? "島" : "世");
  tut.innerHTML = `<div class="dn-kartu"><i>${kj}</i><b class="jp">${kj}</b><h3>${esc(sc.nama)}</h3><span class="dn-garis"></span><small class="dn-persen" role="status">Menyiapkan…</small></div>`; document.body.appendChild(tut);
  maju = (p) => { tut.querySelector(".dn-garis").style.transform = `scaleX(${p})`; tut.querySelector(".dn-persen").textContent = `Menyiapkan… ${Math.round(p * 100)}%`; };
  let gambar = false, waktu = false, siap = false, selesai = false; Promise.all([tokoh, tiga]).then(() => { siap = true; beres(); });
  const beres = () => { if (selesai || !gambar || !waktu || !siap) return; selesai = true; Grafik.ulangPantau(); W && (W.masuk = performance.now()); tut.classList.add("selesai"); st.classList.add("dn-zoom"); setTimeout(() => tut.remove(), 800);
    setTimeout(() => { const r = root(); if (!r || !W) return; r.classList.add("dn-judul-off"); setTimeout(() => { try { ukur(); } catch (e) {} }, 420); }, 3000); };   // judul tempat tampil 3 detik lalu hilang (peta jadi layar penuh, ☰ tetap ada)
  /* sesudah peta tujuan selesai diunduh, latarnya bergeser ke peta-peta Shirose lain */
  const slide = () => { if (!selesai) import("./peta-slide.js?v=20270113b").then(m => { if (tut.isConnected && !selesai) m.pasangSlide(tut, 1600); }).catch(() => {}); };
  const im = new Image(); let ulang = 0;   // unduhan gagal (jaringan putus, situs baru diperbarui): coba lagi dua kali, lalu pasang ulang latarnya
  im.onload = () => { if (ulang && st.isConnected) for (const e of [st, st.parentElement]) { e.style.setProperty("--peta", "none"); void e.offsetWidth; e.style.setProperty("--peta", `url('${bg}')`); } const m = document.getElementById("dn-mini-peta"); if (ulang && m) { m.style.backgroundImage = "none"; void m.offsetWidth; m.style.backgroundImage = `url('${bg}')`; } gambar = true; beres(); setTimeout(slide, 900); };
  im.onerror = () => { if (ulang++ < 2) setTimeout(() => { im.src = ""; im.src = bg; }, 1500); else { gambar = true; beres(); } }; im.src = bg; if (im.complete) gambar = true;
  setTimeout(() => { waktu = true; beres(); }, 700); setTimeout(() => { gambar = waktu = siap = true; beres(); }, 15000);   // jaringan/HP sangat lambat: jangan mengurung pemain
  Hati?.masuk(id);
  W.raf ||= requestAnimationFrame(loop);
}

/* huruf di kartu layar muat */
const KANJI = { nezu: "根", kuyaku: "区", gakuen: "学", rumahsakit: "病", pemadam: "消", kantorpos: "郵", kuyakusho: "役", fudousan: "家", tk: "幼", sd: "小", smp: "中", sma: "高", pachinko: "玉", diskotik: "踊", sekolah: "校", aula: "校", "kelas-n5": "五", "kelas-n4": "四", "kelas-n3": "三", "kelas-n2": "二", "kelas-n1": "一", "kelas-jft": "日", "kelas-kaiwa": "話", "kelas-mensetsu": "面", "kelas-kana": "仮", halaman: "寮", kamar: "室", klinik: "医", kafe: "珈", ueno: "桜", tokyotower: "塔", akihabara: "電", asakusa: "雷", haneda: "空", bandara: "着", shibuya: "渋", shinjuku: "宿", sudou: "園", lapakbuku: "本", serbaada: "店", konbini: "店", kerajaan: "都", miyako: "王", desa: "市", pelabuhan: "港", arena: "闘", istana: "城", baju: "服", senjata: "試", buku: "本", salon: "髪", akademi: "学", kedai: "遊", kuil: "社", rumah: "家", onsen: "湯", ramen: "麺", stasiun: "駅", gamecenter: "遊", elektronik: "電", manga: "漫", maid: "茶", depato: "百", bioskop: "映", oleholeh: "産", dek: "眺", aulakuil: "堂", koban: "交", rumahwarga: "家", izakaya: "飲", bunga: "花", musik: "音", apotek: "薬", roti: "麦", karaoke: "歌", kantor: "社", harajuku: "原", ameyoko: "市", skytree: "塔", tsukiji: "魚", ikebukuro: "池", odaiba: "湾", yokohama: "浜", kamakura: "鎌", fuji: "富", kinkakuji: "金", fushimi: "稲", nara: "鹿", dotonbori: "食", osakajo: "城", miyajima: "宮", yushima: "湯", ochanomizu: "茶", otemachi: "手", taman1: "楽", taman2: "楽", taman3: "楽", taman4: "楽", supermarket: "店", sento: "湯", sushi: "寿", bank: "銀" };

/* jarak untuk ketukan dekat pintu: persen y dibobot 1,5 karena peta lebih lebar daripada tinggi */
const jarak = (sc, dx, dy) => Math.hypot(dx, dy * 1.5) / 3;

/* Peta menutupi seluruh layar: lebar = yang terbesar antara layar, "cover" rasio gambar, dan (peta bertile) 38px per tile. Kamera mengikuti karakter. */
/* layar penuh sungguhan (bilah browser hilang). Browser hanya mengizinkannya sesudah ketukan; iPhone tidak punya fitur ini, di sana peta tetap memenuhi jendela.
   Kalau pemain menutupnya sendiri, tidak dipaksa lagi selama tab ini terbuka. */
let penuhPernah = false;
function layarPenuh(ya, paksa) {
  if (!ya) { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); return; }
  if (document.fullscreenElement || (penuhPernah && !paksa) || !document.documentElement.requestFullscreen || !navigator.userActivation?.isActive) return;
  penuhPernah = true; document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => { penuhPernah = false; });
}
function ukur() {
  const v = document.getElementById("dn-view"), st = document.getElementById("dn-stage"); if (!v || !st || !W) return;
  const sc = SCENES[W.scene], [rw, rh] = sc.ratio.split("/").map(Number), r = rw / rh;
  const hp = v.clientWidth < 700, kecil = Math.min(v.clientWidth, v.clientHeight) < 520;   // kecil: layar HP, tegak maupun dimiringkan   // HP: setinggi layar (sejauh mungkin tanpa bar kosong) + kamera mengikuti karakter; laptop/layar lebar: SELURUH peta muat dalam satu layar
  const utuh = !sc.luas || /^(pulau|pelabuhan|arena)/.test(W.scene);
  const penuh = Math.max(v.clientWidth, v.clientHeight * r);   // "cover": peta memenuhi seluruh layar tanpa bar kosong
  const w = penuh * (hp ? 1 : utuh ? (/^sendagi/.test(sc.bg) && !sc.luas ? 1.16 : 1) : 1.22);   // selalu penuh atas-bawah di HP maupun laptop; tidak ada bar kosong/kepotong
  if (hp) st.dataset.hp = 1; else delete st.dataset.hp;
  st.style.width = w + "px"; st.style.height = (w / r) + "px";
  W.d = { sw: st.offsetWidth, sh: st.offsetHeight, vw: v.clientWidth, vh: v.clientHeight }; lukisPeta(st);
  tampil(true);
  document.querySelectorAll(".dn-nm").forEach(t => { const id = t.id.slice(3), e = document.getElementById(id); if (e) letakNm(id, parseFloat(e.style.left), parseFloat(e.style.top), true); });
}

/* titik tengah pandangan saat Immerse, dijepit supaya geseran di tepi peta tidak terbuang */
function pandangKe(x, y) {
  const d = W.d, j = (v, s, vs) => { const t = Math.min(50, vs / 2 / s * 100); return Math.max(t, Math.min(100 - t, v)); };
  W.lihat = { x: j(x, d.sw, d.vw), y: j(y, d.sh, d.vh) }; tampil();
}
function tampil(ukurUlang) {
  const me = document.getElementById("dn-me"); if (!me) return;
  me.style.left = W.pos.x + "%"; me.style.top = W.pos.y + "%"; const zz = Math.round(W.pos.y * 10) + 1; if (me._z !== zz) { me._z = zz; me.style.zIndex = zz; }
  letakNm("dn-me", W.pos.x, W.pos.y, ukurUlang);
  const md = document.getElementById("dn-mini-me"); if (md) { md.style.left = W.pos.x + "%"; md.style.top = W.pos.y + "%"; }
  const v = document.getElementById("dn-view"), st = document.getElementById("dn-stage");
  if (!v || !st) return;
  const geser = (c, s, vs) => s <= vs ? (vs - s) / 2 : -Math.max(0, Math.min(s - vs, c - vs / 2));
  const d = W.d || (W.d = { sw: st.offsetWidth, sh: st.offsetHeight, vw: v.clientWidth, vh: v.clientHeight });
  const c = (immerse() && W.lihat) || W.pos, tx = geser(c.x / 100 * d.sw, d.sw, d.vw), ty = geser(c.y / 100 * d.sh, d.sh, d.vh); W.cam = { tx, ty };
  if (W.zoom) { const hadap = W.dialog !== "kata", k = kamera(W.zoom, d, hadap); if (hadap) k.tx = Math.max(d.vw - d.sw * (1 + k.s) / 2, Math.min(d.sw * (k.s - 1) / 2, k.tx)); st.style.setProperty("--s", k.s); st.style.transform = `translate(${k.tx}px,${k.ty}px) scale(${k.s})`; return; }
  st.style.transform = `translate(${tx}px,${ty}px)`;
}

/* Warga berkeliaran: tiap warga memilih titik acak yang bisa dilewati, berjalan memutar rintangan, berhenti sebentar, lalu ulang. */
function gerakWarga(dt) {
  const st = document.getElementById("dn-stage"); if (!st || !W.warga || W.dialog) return;
  const kx = 100 / W.d.sw, ky = 100 / W.d.sh, cam = W.cam, d = W.d, mx = d.vw * .2, my = d.vh * .2;
  const lihat = (x, y) => { if (!cam) return true; const px = x / 100 * d.sw + cam.tx, py = y / 100 * d.sh + cam.ty; return px > -mx && px < d.vw + mx && py > -my - 60 && py < d.vh + my + 100; };
  W.warga.forEach((w, i) => {
    const el = document.getElementById("dn-w" + i); if (!el) return;
    if (!w.jalur) {
      el.classList.remove("jalan"); if (w.diam) return; w.tunggu -= dt;   // 60% warga berdiri diam di tempatnya (bisa diajak bicara), sisanya sesekali jalan
      if (w.tunggu <= 0) { w.jalur = carijalan(W.scene, w, bebas(W.scene, 15 + Math.random() * 70, 30 + Math.random() * 62)); w.tunggu = 2 + Math.random() * 6; if (!w.jalur.length) w.jalur = null; }
      return;
    }
    const p = w.jalur[0], vx = p.x - w.x, vy = p.y - w.y, d = Math.hypot(vx, vy);
    if (d < .9) { w.jalur.shift(); if (!w.jalur.length) w.jalur = null; return; }
    const px = vx / kx, py = vy / ky, n = Math.hypot(px, py);   // arah dihitung dalam piksel agar lurus menuju titik (persen x ≠ persen y)
    const kc = W.tiga ? w.kec * W.d.sw / 5000 : w.kec;   // mode 3D: secepat orang berjalan, tidak tergantung lebar layar
    w.x += px / n * kc * kx * dt; w.y += py / n * kc * ky * dt;
    if (!lihat(w.x, w.y)) return;   // di luar layar: tidak perlu menggambar
    el.style.left = w.x + "%"; el.style.top = w.y + "%"; const zz = Math.round(w.y * 10); if (w._z !== zz) { w._z = zz; el.style.zIndex = zz; }
    letakNm("dn-w" + i, w.x, w.y);
    if (!w.kaki) { w.kaki = 1; pasangKaki(el); }   // animasi kaki baru dipasang saat warga mulai jalan (hemat render)
    el.classList.add("jalan"); hadap(el, px, py);
  });
}

/* warga berkeliaran yang berada dekat pemain */
function wargaDekat() {
  if (!W.warga) return null;
  let b = null, bd = R;
  W.warga.forEach(w => { const d = Math.hypot(w.x - W.pos.x, (w.y - W.pos.y) * 1.3); if (d < bd) { bd = d; b = w; } });
  return b;
}
/* karakter terdekat (warga atau penjaga tempat) dalam jarak r persen */
function siapDekat(r) {
  const cari = [...W.warga.map((w, i) => ({ n: w.n, el: "dn-w" + i, x: w.x, y: w.y, w })), ...SCENES[W.scene].titik.filter(t => t.npc).map((t, i) => ({ n: t.npc, el: "dn-s" + i, x: t.nx ?? t.x, y: t.ny ?? t.y }))]
    .map(o => ({ ...o, d: Math.hypot(o.x - W.pos.x, (o.y - W.pos.y) * 1.3) })).filter(o => o.d < r && NPC[o.n]).sort((a, b) => a.d - b.d);
  return cari[0] || null;
}
/* jarak pemain ke tepi kotak benda, dalam persen lebar peta (gambar 16:9) */
const jarakKotak = ([l, t, w, h], p) => Math.hypot(Math.max(l - p.x, 0, p.x - l - w), Math.max(t - p.y, 0, p.y - t - h) * .5625);
function dekat() {
  const sc = SCENES[W.scene];
  return sc.titik.find(t => !hanyaBaca(sc, t) && Math.hypot(t.x - W.pos.x, (t.y - W.pos.y) * 1.3) < R) || null;
}

function aksi(t) {
  if (!t) return;
  if (t.aksi === "npc") { DN.bicara(t.npc); return; }
  if ((t.aksi === "masuk" || t.aksi === "keluar") && !W.dialog) { DN.tanya(t); return; }   // pindah tempat: konfirmasi dulu
  if (W.dialog) return;
  jalankan(t);
}
function jalankan(t) {
  if (t.aksi === "masuk" || t.aksi === "keluar") window.__duniaScene = null;
  if (t.aksi === "masuk") { if (SCENES[t.ke]?.bersama) ASAL[t.ke] = [W.scene, t.x, t.y]; masukScene(t.ke, W.scene); }
  else if (t.aksi === "keluar") masukScene(W.scene === "arena" && W.dari === "desa" ? "desa" : ASAL[W.scene]?.[0] || SCENES[W.scene].induk || "kerajaan", W.scene);   // arena bisa dimasuki dari TV atau dari Pasar
  else if (t.aksi === "pilih") DN.pilih(t.ssw);
  else if (t.aksi === "kelas") DN.kelas(t);
  else if (t.rak) DN.rak(t.rak);
  else if (t.aksi === "info") DN.info(t);
  else if (t.aksi === "bandara") DN.bandara(t.n);
  else if (/^(olahraga|tidur|masak)$/.test(t.aksi)) DN[t.aksi]();
  else if (t.aksi === "dn") DN[t.fn]?.(t);   // kegiatan dari modul lain: { aksi: "dn", fn: "namaFungsiDN", tombol }
  else if (t.aksi === "route" || t.aksi === "fitur") {
    const jft = String(S().level || "").startsWith("ir");   // level JFT punya menu belajar sendiri
    const rute = jft ? ({ materi: "jft-belajar", hafalan: "jft-belajar", ujian: "jft-ujian", choukai: "jft-ujian", rangkuman: "jft-rangkuman", sylabus: "jft-belajar" }[t.route] || t.route) : t.route;
    if (t.lawan) { window.__duelLawan = t.lawan; Suara.ucap("kakugo"); }
    window.__duniaAsal = true; window.__duniaScene = W.scene; window.__duniaRoot = rute.split("/")[0];   // halaman tujuan tahu harus kembali ke sini (dan ke scene mana)
    stop(); window.route && window.route(rute);
  }
}

const jumlahWarga = (sc) => Math.min(sc.jumlah || 19, Grafik.WARGA_MAKS[Grafik.tingkat()]);
const wargaBaru = (id, n) => ({ n, ...bebas(id, 12 + Math.random() * 76, 15 + Math.random() * 75), jalur: null, diam: Math.random() < .1, tunggu: 1 + Math.random() * 5, kec: 55 + Math.random() * 35 });
/** gambar 3D satu warga / penjaga; gagal dimuat = memakai gambar SVG-nya */
function gambarWarga(m, e, sc) {
  const n = e.dataset.n, w = e.classList.contains("dn-warga") && busanaAda(n) ? waktuBusana() : "", k = w ? karBusana(n, w) : lawanNpc(n)?.kar;
  return k && m.pasang3D(e, k, sc.luas ? .3 : .5, w ? n + "-" + w : n).then(() => { if (!e.classList.contains("s3d")) e.querySelector(".dn-av").innerHTML = svgNpc(n, w); });
}
/* mutu dinaikkan saat peta sedang tampil: warga tambahan menyusul tanpa memuat ulang peta */
function tambahWarga(st) {
  const sc = SCENES[W.scene], ada = new Set(W.warga.map(w => w.n)), baru = daftarWarga(W.scene, sc).filter(n => !ada.has(n)).slice(0, Math.max(0, jumlahWarga(sc) - W.warga.length)); if (!baru.length) return;
  const els = baru.map(n => { const w = wargaBaru(W.scene, n), id = "dn-w" + W.warga.length; W.warga.push(w); st.insertAdjacentHTML("beforeend", npcEl(n, "dn-warga", `left:${w.x}%;top:${w.y}%;z-index:${Math.round(w.y * 10)}`, ` id="${id}"`) + nm(n, w.x, w.y, id)); return document.getElementById(id); }).filter(e => e.classList.contains("dn-ni"));
  import("./sprite-3d.js?v=20270102a").then(m => els.forEach(e => e.isConnected && gambarWarga(m, e, sc))).catch(() => {});
}

/* Peta dilukis sekali ke kanvas seukuran layar, lalu kamera tinggal menggeser kanvas itu di GPU. Gambar latar CSS biasa diperkecil ulang
 * potong demi potong tiap kali kamera bergeser (patah-patah di HP). Gagal dilukis = gambar latarnya tetap dipakai. */
const PIKSEL_PETA = 12e6;   // batas kanvas Safari iPhone 16,7 juta piksel
async function lukisPeta(st) {
  const src = gambarPeta(SCENES[W.scene]), lebar = Math.round(W.d?.sw * Math.min(devicePixelRatio || 1, 3)) || 0; if (!lebar || st.__lukis && st.__lukis.src === src && st.__lukis.lebar === lebar) return;
  const ini = st.__lukis = { src, lebar };
  try {
    const im = new Image(); im.src = src; await im.decode(); if (st.__lukis !== ini || !st.isConnected) return;
    const r = im.naturalHeight / im.naturalWidth, w = Math.round(Math.min(lebar, im.naturalWidth, 4096, Math.sqrt(PIKSEL_PETA / r))), c = document.createElement("canvas"); c.className = "dn-lukis"; c.width = w; c.height = Math.round(w * r); c.setAttribute("aria-hidden", "true");
    const b = await createImageBitmap(im, { resizeWidth: c.width, resizeHeight: c.height, resizeQuality: "high" }); if (st.__lukis !== ini || !st.isConnected) { b.close(); return; }   // dikecilkan di luar thread utama
    c.getContext("bitmaprenderer", { alpha: false }).transferFromImageBitmap(b);
    st.querySelector(".dn-lukis")?.remove(); st.prepend(c); st.dataset.lukis = 1;
  } catch (e) { if (st.__lukis === ini) { st.__lukis = null; st.querySelector(".dn-lukis")?.remove(); delete st.dataset.lukis; } }
}

/* pasang mutu grafik pada peta yang sedang tampil: gambar, efek (kelas g-*), dan jumlah warga */
function terapGrafik() {
  const st = document.getElementById("dn-stage"), g = Grafik.tingkat(); if (!st || !W) return;
  root().dataset.grafik = g; st.style.setProperty("--peta", `url('${gambarPeta(SCENES[W.scene])}')`);
  W.warga.splice(Grafik.WARGA_MAKS[g]).forEach((_, i) => { const id = "dn-w" + (Grafik.WARGA_MAKS[g] + i); document.getElementById(id)?.remove(); document.getElementById("nm-" + id)?.remove(); });
  tambahWarga(st); lukisPeta(st);
}

/* pemain terjebak di dalam rintangan (mis. sesudah ngobrol berhadapan): pindahkan ke titik bebas terdekat supaya bisa jalan lagi */
/* kembali ke mode atas: yang sedang berada di balik gedung dipindah ke tempat terbuka terdekat */
function keluar3D(w) { pakai3D(false); if (W !== w) return; w.jalur = null; w.warga.forEach(g => { g.jalur = null; Object.assign(g, bebas(w.scene, g.x, g.y)); }); lepaskan(); }
function lepaskan() { if (W && terhalang(W.scene, W.pos.x, W.pos.y)) { W.pos = bebas(W.scene, W.pos.x, W.pos.y); tampil(); } }

function loop(t0) {
  if (!W) return;
  if (!root()) { stop(); return; }   // halaman sudah pindah
  const now = t0 || performance.now(), dt = Math.max(0, Math.min(.05, (now - (W.t || now)) / 1000)); W.t = now;   // waktu dari layar, bukan dari jam: jeda antargambar rata
  if (document.getElementById("dn-main")) { W.masuk = now; W.raf = requestAnimationFrame(loop); return; }   // mini game 3D menutupi peta: petanya istirahat
  if (now - W.masuk > 6000 && Grafik.pantau(now)) terapGrafik();   // 6 detik pertama selalu berat (memuat gambar), tidak dihitung
  if (W.dialog !== W.dBunyi) { Musik.sfx(!W.dialog ? "tutup" : NPC[W.dialog] && !Suara.aktif() ? "ngomong" : "buka"); W.dBunyi = W.dialog; }   // kotak dialog dibuka / ditutup
  W.lalin?.(dt, [W.pos, ...W.warga.map(w => ({ x: w.x, y: w.y, minggir: () => { w.diam = false; w.tunggu = 0; } }))]);
  const gerak3 = W.tiga?.langkah(dt, W.keys);   // mode 3D menggerakkan W.pos sendiri
  let dx = 0, dy = 0;
  if (W.tiga) { if (gerak3) { Musik.langkah(); tampil(); } } else {
  if (W.keys.left) dx -= 1; if (W.keys.right) dx += 1; if (W.keys.up) dy -= 1; if (W.keys.down) dy += 1;
  if ((dx || dy) && W.zoom) DN.tutupDlg();   // mulai jalan = kamera kembali ke karakter
  if (immerse()) { if (dx || dy) { const c = W.lihat || W.pos; pandangKe(c.x + dx * 40 * dt, c.y + dy * 40 * dt); } W.jalur = null; dx = dy = 0; }   // Immerse: tombol panah menggeser pandangan
  if (dx || dy) { W.jalur = null; const n = Math.hypot(dx, dy); dx /= n; dy /= n; lepaskan(); }
  else if (W.jalur && W.jalur.length) {   // ikuti titik-titik jalan yang menghindari rintangan
    const w = W.jalur[0], vx = w.x - W.pos.x, vy = w.y - W.pos.y, px = vx * W.d.sw / 100, py = vy * W.d.sh / 100, n = Math.hypot(px, py);   // jarak dalam piksel, bukan persen
    if (n <= LAJU * dt) { W.pos.x = w.x; W.pos.y = w.y; tampil(); W.jalur.shift(); if (!W.jalur.length) { W.jalur = null; W.tiba = true; } }   // tepat di titik belok: memotong sebelum sampai bisa menyangkut di sudut tembok
    else { dx = px / n; dy = py / n; }
  }
  if (dx || dy) {
    const kx = LAJU / W.d.sw * 100, ky = LAJU / W.d.sh * 100;   // kecepatan tetap dalam px (dikalibrasi dengan lebar peta di layar)
    const nx = Math.max(2, Math.min(98, W.pos.x + dx * kx * dt)), ny = Math.max(4, Math.min(98, W.pos.y + dy * ky * dt));
    const kena = terhalang(W.scene, nx, ny), bx = kena && terhalang(W.scene, nx, W.pos.y), by = kena && (!bx || terhalang(W.scene, W.pos.x, ny));   // geser menyusuri rintangan, tidak menembus
    if (!bx) W.pos.x = nx; if (!by) W.pos.y = ny;
    const me = document.getElementById("dn-me");
    if (bx && by) {   // mentok rintangan: berhenti + getar sebentar
      W.jalur = null;
      if (me && now > (W.tbk || 0)) { W.tbk = now + 400; me.classList.add("tabrak"); setTimeout(() => me.classList.remove("tabrak"), 260); }
    }
    if (me) hadap(me, dx, dy, now);
    tampil();
  }
  }
  const meA = document.getElementById("dn-me"); if (meA) meA.classList.toggle("jalan", !!(dx || dy) && !(W.tbk > now));
  if (dx || dy) Musik.langkah();   // animasi langkah hanya saat bergerak
  if (!W.jalur && !(dx || dy)) { const m = document.getElementById("dn-tuju"); if (m && !m.hidden) m.hidden = true; }
  gerakWarga(dt);   // tiap gambar: digeser berselang-seling membuat warga bergetar saat kamera ikut bergerak
  Hidup.detik(now);
  const t = dekat(), wd = wargaDekat(), act = document.getElementById("dn-act");
  if (act) {
    act.classList.toggle("naik", W.pos.y > 80);   // karakter di tepi bawah peta tidak tertutup tombol
    const kunci = (t ? t.label + "|" + t.aksi + (t.kasir ? Belanja.jumlah() : "") : "") + "#" + (wd ? wd.n : "") + Aksi.kunci();
    if (act.dataset.k !== kunci) {
      act.dataset.k = kunci;
      document.querySelectorAll("#dn-stage .dn-lb").forEach(b => b.classList.toggle("dekat", !!t && b.dataset.l === t.label));   // nama gedung muncul saat kita di depannya
      const bicara = (id) => `<button class="btn" onclick="DN.bicara('${id}')">💬 ${esc(NPC[id].nama)}</button>`;
      act.innerHTML = (t ? (t.aksi === "npc" ? bicara(t.npc) : t.aksi === "fitur"
        ? bicara(t.npc) + ` <button class="btn" onclick="DN.aksi()">${esc(t.label)}</button>`
        : `<button class="btn" onclick="DN.aksi()">${t.tombol ? "" : { keluar: "⬅ ", kelas: "📖 ", info: "👀 " }[t.aksi] || "➡ "}${esc(t.tombol || t.label)}</button>`) : "") + Belanja.tombol(t) + Aksi.tombol() + (wd ? " " + bicara(wd.n) : "");
    }
  }
  W.tiba = false;   // tiba di pintu TIDAK membuka pop-up sendiri (HP = laptop): pemain menekan tombol Masuk yang muncul di bawah
  W.raf = requestAnimationFrame(loop);
}

const GERAK = [["push", "🙇 Push up"], ["squat", "🦵 Squat"], ["lompat", "🤸 Lompat"]];
const HITUNG = [["いち", "ichi"], ["に", "ni"], ["さん", "san"], ["し", "shi"], ["ご", "go"], ["ろく", "roku"], ["しち", "shichi"], ["はち", "hachi"], ["きゅう", "kyū"], ["じゅう", "jū"]];
const berhentiGerak = () => { clearInterval(W?.gerakT); document.getElementById("dn-me")?.classList.remove(...GERAK.map(([k]) => "or-" + k)); };

const tombolSuara = (klip) => `<button class="dn-spk" onclick="DN.putar('${klip}')" aria-label="Dengarkan lagi">🔊</button>`;
const DN = window.DN = {
  pandang() {   // Immerse dinyalakan / dimatikan
    root()?.classList.toggle("dn-lihat", immerse()); if (!W) return;
    DN.tutupDlg(); W.lihat = null; W.jalur = null;
    const h = document.querySelector(".dn-hint"); if (h) h.textContent = teksHint(W.scene);
    ukur();
  },
  putar(klip) { if (!Suara.aktif()) Suara.setAktif(true); Suara.putar(klip); },   // menekan 🔊 = memang mau mendengar
  ucap(id, npc) { Suara.ucap(id, npc ? Suara.suaraNpc(npc) : suaraSaya()); },
  suara() { Suara.setAktif(!Suara.aktif()); document.getElementById("dn-set")?.remove(); W.dialog = null; DN.menu(); },
  bicara(id, sama) {   // sama = lanjutkan kalimat yang tadi diucapkannya di balon
    const n = NPC[id], el = root(); if (!n || !el) return;
    W.dialog = id; document.getElementById("dn-dlg")?.remove();
    const wb = W.warga?.some(w => w.n === id) && busanaAda(id) ? waktuBusana() : "";
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg" id="dn-dlg"><div class="dn-dlg-k"><div class="dn-dlg-av">${n.img ? `<img src="${IMG("npc3d-" + n.img)}" alt="">` : svgNpc(id, wb)}</div>
      <div id="dn-dlg-isi"></div></div></div>`);
    W.obn = Math.floor(Math.random() * 2); W.shiri = null;
    if (immerse() || sama) DN.ngobrol(id, sama); else { DN.menu0(id); Suara.ucap(Suara.salam(), Suara.suaraNpc(id)); }
    if (!n.img) import("./sprite-3d.js?v=20270102a").then(m => m.potretDepan(wb ? karBusana(id, wb) : lawanNpc(id).kar, .5, 0, wb ? id + "-" + wb : id)).then(c => document.querySelector("#dn-dlg .dn-dlg-av")?.replaceChildren(c)).catch(() => {});   // gagal: gambar 2D tetap tampil
  },
  /* menu utama NPC: cerita + pilihan duel / shiritori / ngobrol */
  menu0(id) {
    const n = NPC[id], b = document.getElementById("dn-dlg-isi"); if (!n || !b) return; W.shiri = null;
    b.innerHTML = `<b>${esc(n.nama)}</b> <small>${esc(n.jp)} · ${esc(n.lv.toUpperCase())}</small><p>${esc(n.cerita)}</p>
      <button class="btn" onclick="DN.duelNpc('${id}')">⚔️ Duel</button> <button class="btn" onclick="DN.shiri('${id}')">🔤 Shiritori</button> <button class="btn" onclick="DN.ngobrol('${id}')">💬 Ngobrol</button> <button class="btn ghost" onclick="DN.ucap('mata','${id}');DN.tutupDlg()">Tutup</button>`;
  },
  shiri(id) { Suara.ucap("shiritori", Suara.suaraNpc(id)); W.shiri = { id, S: mulaiShiri(NPC[id].lv), pesan: "" }; DN.shiriTampil(); },
  shiriTampil() {
    const b = document.getElementById("dn-dlg-isi"), Z = W.shiri; if (!b || !Z) return; const { S, id } = Z, n = NPC[id];
    const baris = S.log.map(l => `<div class="dn-sr ${l.dari}"><b>${l.dari === "npc" ? esc(n.nama) : "Kamu"}</b> ${esc(l.k)} <small>${esc(arti(l.k))}</small></div>`).join("");
    const akhirnya = S.tamat
      ? `<p><b>${S.hasil === "menang" ? "🎉 Kamu menang!" : "😵 Kamu kalah."}</b> ${esc(S.alasan)}</p><button class="btn" onclick="DN.shiri('${id}')">Main lagi</button> <button class="btn ghost" onclick="DN.menu0('${id}')">Kembali</button>`
      : `<p>Sambung kata dengan 「<b>${esc(S.perlu)}</b>」 (${S.skor}/${S.target})${Z.pesan ? ` <span class="dn-salah">${esc(Z.pesan)}</span>` : ""}</p>
         <div class="dn-sr-in"><input id="dn-sr-i" type="text" autocomplete="off" autocapitalize="off" placeholder="hiragana / romaji" onkeydown="if(event.key==='Enter')DN.shiriKirim()"><button class="btn" onclick="DN.shiriKirim()">Kirim</button></div>
         <button class="btn ghost" onclick="DN.shiriPetunjuk()">💡 Petunjuk</button> <button class="btn ghost" onclick="DN.menu0('${id}')">Menyerah</button>`;
    b.innerHTML = `<b>🔤 Shiritori dengan ${esc(n.nama)}</b><small> · aturan: sambung huruf terakhir, tidak boleh berakhiran 「ん」, tidak boleh mengulang</small><div class="dn-sr-log" id="dn-sr-log">${baris}</div>${akhirnya}`;
    const lg = document.getElementById("dn-sr-log"); if (lg) lg.scrollTop = lg.scrollHeight;
    const i = document.getElementById("dn-sr-i"); if (i) i.focus({ preventScroll: true });
  },
  shiriKirim() { const Z = W.shiri, i = document.getElementById("dn-sr-i"); if (!Z || !i) return; Z.pesan = jawabShiri(Z.S, i.value) || ""; Musik.sfx(Z.S.tamat ? (Z.S.hasil === "menang" ? "menang" : "kalah") : Z.pesan ? "salah" : "benar"); DN.shiriTampil(); },
  shiriPetunjuk() { const Z = W.shiri; if (!Z) return; const k = petunjuk(Z.S); Z.pesan = k ? `Petunjuk: ${k} (${arti(k)})` : "Tidak ada petunjuk, kamu bisa menang!"; DN.shiriTampil(); },
  pilih(ssw) {
    const el = root(), a = ANAK[ssw]; if (!el || !a) return;
    W.dialog = "pilih"; document.getElementById("dn-dlg")?.remove();
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg" id="dn-dlg"><b>Pilih buku / kategori</b><p>Bidang ini punya beberapa materi. Mau belajar yang mana?</p>
      ${a.map(([n, sl]) => `<button class="btn" style="display:block;width:100%;margin:6px 0" onclick="DN.ke('${sl}')">${esc(n)}</button>`).join("")}
      <button class="btn" onclick="DN.tutupDlg()">Tutup</button></div>`);
  },
  /* ruang kelas sekolah: pilih apa yang mau dipelajari (level dipindah otomatis ke level ruangan itu) */
  kelas(t) {
    const el = root(); if (!el) return;
    const kendaraan = t.menu === "PULANG" || /^(Halte|Stasiun|Dermaga)/.test(labelId(t.label)) || /naik (bus|kereta)/i.test(t.tanya || "")
      || (Array.isArray(t.menu) && t.menu.length > 1 && t.menu.every(m => m.ke && ID_RUTE.has(m.ke)));
    if (kendaraan) { DN.rute(t); return; }   // halte, stasiun, dermaga: peta yang sama dengan saat masuk Dunia (dunia-awal.js)
    W.kelasT = t;
    if (t.menu.length === 1) { DN.buka(0); return; }
    W.dialog = "kelas"; document.getElementById("dn-dlg")?.remove();
    const tv = t.tv ? " dn-tv" : "", kunci = (m) => m.level && window.canAccessLevel && !window.canAccessLevel(m.level);
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg${tv}" id="dn-dlg"><b>${esc(t.label)}</b><p>${esc(t.tanya || (W.scene.startsWith("kelas-") ? "Mau belajar apa di sini?" : "Mau buka yang mana?"))}</p>
      ${t.menu.map((m, i) => `<button class="btn" style="display:block;width:100%;margin:6px 0" onclick="DN.buka(${i})">${kunci(m) ? "🔒 " : ""}${esc(m.label)}</button>`).join("")}
      <button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button></div>`);
  },
  naik(id) {
    if (!SCENES[id] || id === W.scene) return; DN.tutupDlg(); const dari = W.scene;
    window.__duniaScene = null; W.naik = true; Musik.sfx(W.moda || "kereta", .8); masukScene(id, dari);
  },   // naik kendaraan dari peta: penyiar menyebut tujuannya
  /* benda di ruangan: satu kalimat Jepang yang dipakai di situ; di tempat merokok, karakter mengepulkan asap */
  info(t, i = t.acak ? Math.floor(Math.random() * t.kata.length) : 0) {
    const el = root(); if (!el) return;
    W.dialog = "info"; W.infoT = t; W.infoI = i % t.kata.length; document.getElementById("dn-dlg")?.remove();
    const [jp, baca, arti] = t.kata[W.infoI], klip = Suara.kunci(jp); Suara.putar(klip);
    if (!i) Musik.sfx(BUNYI.find(([re]) => re.test(t.label))?.[1], .7);
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg" id="dn-dlg"><b>${esc(t.label)}</b><p class="dn-jp">「${esc(jp)}」 ${tombolSuara(klip)}</p><p><i>${esc(baca)}</i><br>${esc(arti)}</p>${t.catatan ? `<p><small>${esc(t.catatan)}</small></p>` : ""}
      ${t.kata.length > 1 ? `<button class="btn" onclick="DN.infoLagi()">${t.acak ? "Ambil lagi" : `Kalimat lain (${W.infoI + 1}/${t.kata.length})`}</button> ` : ""}${t.kaiwa ? `<button class="btn" onclick="DN.kaiwa('${t.kaiwa}')">💬 Latihan Kaiwa</button> ` : ""}<button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button></div>`);
    const st = document.getElementById("dn-stage");
    if (t.asap && !st.querySelector(".dn-asap")) st.insertAdjacentHTML("beforeend", `<span class="dn-asap" style="left:${W.pos.x}%;top:${W.pos.y}%;z-index:${Math.round(W.pos.y * 10) + 2}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`);
  },
  /* olahraga di kamar: 10 hitungan bahasa Jepang, karakter ikut bergerak */
  olahraga() {
    const el = root(); if (!el) return;
    W.dialog = "olahraga"; document.getElementById("dn-dlg")?.remove();
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-atas" id="dn-dlg"><b>Olahraga 運動</b><p id="dn-or">Pilih gerakan, lalu ikut berhitung dalam bahasa Jepang.</p>
      ${GERAK.map(([k, n]) => `<button class="btn" onclick="DN.gerak('${k}')">${n}</button>`).join(" ")} <button class="btn ghost" onclick="DN.tutupDlg()">Selesai</button></div>`);
  },
  gerak(k) {
    const me = document.getElementById("dn-me"), p = document.getElementById("dn-or"); if (!me || !p) return;
    berhentiGerak();
    if (k === "push") { me.__hadap = 2; me.__sprite?.(2, 0, false); }
    me.classList.add("or-" + k);
    let n = 0;
    const hitung = () => {
      if (!p.isConnected) return berhentiGerak();
      if (n === HITUNG.length) { berhentiGerak(); Suara.ucap("yoku"); p.innerHTML = "<b>よくできました！</b> Yoku dekimashita! Sepuluh kali, mantap."; return; }
      const [kj, baca] = HITUNG[n++]; Suara.ucap(n); p.innerHTML = `<b>${n}</b> · ${kj} (${baca})`;
    };
    hitung(); W.gerakT = setInterval(hitung, 1200);
  },
  /* benda atau papan namanya diketuk: masih jauh = jalan ke sana dulu; sudah dekat, atau memang tidak bisa didatangi = kartunya terbuka */
  ketuk(i, j = 0) {
    const b = KATA[W?.scene]?.[i]; if (!b) return;
    const [l, t, w, h] = b.k[j] || b.k[0], ti = b.ke && SCENES[W.scene].titik.find(z => z.label === b.ke);
    const dekatnya = (p) => jarakKotak(b.k[j] || b.k[0], p) < 6 || (ti && Math.hypot(ti.x - p.x, (ti.y - p.y) * 1.3) < R);
    if (immerse() || W.zoom || dekatnya(W.pos)) { DN.kata(i, j); return; }
    const tuju = ti ? { x: ti.x, y: ti.y } : { x: l + w / 2, y: Math.min(98, t + h + 1) }, ujung = carijalan(W.scene, W.pos, tuju).at(-1);
    if (ujung && dekatnya(ujung)) W.jalanKe(ujung.x, ujung.y); else DN.kata(i, j);
  },
  /* tombol 📖: langsung belajar tanpa berjalan, mulai dari benda terdekat lalu digeser */
  belajar() {
    const a = KATA[W?.scene]; if (!a?.length) return;
    const d = a.map(b => jarakKotak(b.k[0], W.pos)); DN.kata(d.indexOf(Math.min(...d)));
  },
  /* kartu kosakata: kamera mendekat ke benda ke-i (kotak ke-j) di tempat ini */
  kata(i, j = 0) {
    const el = root(), st = document.getElementById("dn-stage"), semua = KATA[W?.scene]; if (!el || !st || !semua) return;
    const n = (i + semua.length) % semua.length, b = semua[n], [l, t, w, h] = b.k[j] || b.k[0], [jp, baca, arti] = b.contoh;
    DN.tutupDlg(); clearTimeout(W.zoomT);
    W.jalur = null; W.dialog = "kata"; W.zoom = [l, t, w, h]; W.kataN = n;
    el.classList.add("dn-fokus", "dn-fokus-gerak");
    st.insertAdjacentHTML("beforeend", `<span class="dn-sorot" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%" aria-hidden="true"></span>`);
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-kt" id="dn-dlg" role="dialog" aria-label="${esc(b.arti)}">
      <button class="dn-kt-x" onclick="DN.tutupDlg()" aria-label="Tutup">✕</button>
      <div class="dn-kt-k"><h3 lang="ja">${furi(b.jp)}</h3><button class="dn-kt-s" onclick="DN.kataSuara()" aria-label="Dengarkan kata">🔊</button></div>
      <p class="dn-kt-a"><i>${esc(b.baca)}</i><strong>${esc(b.arti)}</strong></p>
      <p>${esc(b.apa)}</p>
      ${jp ? `<div class="dn-kt-c"><button class="dn-kt-s" onclick="DN.kataSuara(1)" aria-label="Dengarkan contoh kalimat">🔊</button><p><b lang="ja">${furi(jp)}</b>${baca ? `<i>${esc(baca)}</i>` : ""}${esc(arti)}</p></div>` : ""}
      ${b.kata?.length ? `<ul class="dn-kt-l">${b.kata.map(([k, a]) => `<li><b lang="ja">${furi(k)}</b><small>${esc(a)}</small></li>`).join("")}</ul>` : ""}
      ${b.ke ? `<button class="btn dn-kt-j" onclick="DN.kataJalan()">🚶 Jalan ke sini</button>` : ""}
      <div class="dn-kt-n"><button class="btn ghost" onclick="DN.kata(${n - 1})" aria-label="Benda sebelumnya">◀</button><small>${n + 1} / ${semua.length} · geser ⇄</small><button class="btn ghost" onclick="DN.kata(${n + 1})" aria-label="Benda berikutnya">▶</button></div></div>`);
    tampil();
  },
  kataSuara(kalimat) { const b = KATA[W?.scene]?.[W.kataN]; if (b && window.speakJP) window.speakJP(kana(kalimat ? b.contoh[0] : b.jp)); },
  kataJalan() { const b = KATA[W?.scene]?.[W.kataN], t = b && SCENES[W.scene].titik.find(t => t.label === b.ke); DN.tutupDlg(); if (t) W.jalanKe(t.x, t.y); },
  infoLagi() { if (W?.infoT) DN.info(W.infoT, W.infoI + 1); },
  buka(i) {
    const m = W && W.kelasT && W.kelasT.menu[i]; if (!m) return;
    if (m.level && window.canAccessLevel && !window.canAccessLevel(m.level)) { (window.toast || alert)("🔒 Level " + m.level.toUpperCase() + " dikunci guru"); return; }
    if (m.menu) { DN.kelas({ label: m.label, tanya: "Pilih game-nya:", menu: m.menu, tv: W.kelasT.tv }); return; }
    DN.tutupDlg();
    if (m.ke) { window.__duniaScene = null; masukScene(m.ke, W.scene); return; }
    if (m.fn) { DN[m.fn]?.(m); return; }
    if (m.bayar) { DN.bayar(m.bayar); return; }
    window.__duniaAsal = true; window.__duniaScene = W.scene; window.__duniaRoot = m.route.startsWith("game/") ? m.route : m.route.split("/")[0];
    stop();
    if (m.level && window.pilihLevelKe) window.pilihLevelKe(m.level, m.route); else window.route(m.route);
  },
  /* loket sekolah: buka daftar harga JLPT yang sudah ada, langsung di kartu level yang dipilih */
  bayar(lv) {
    if (!window.openPricing) { (window.toast || alert)("Daftar harga belum siap, coba lagi sebentar."); return; }
    window.openPricing(0);
    [...document.querySelectorAll("#mb-root .mb-k")].find(k => k.querySelector(".mb-big")?.textContent.trim() === lv)?.scrollIntoView({ block: "center" });
  },
  ke(slug) { window.__duniaAsal = true; window.__duniaScene = W.scene; window.__duniaRoot = "ssw-peta/" + slug; stop(); window.route("ssw-peta/" + slug); },
  tanya(t) {
    const el = root(); if (!el) return;
    W.dialog = "tanya"; W.tanyaT = t; document.getElementById("dn-dlg")?.remove();
    const nama = String(t.label || "").replace("⛵ ", "");
    const q = t.aksi === "keluar" ? `${nama}?` : `Masuk ke ${nama}?`;
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg" id="dn-dlg"><b>${esc(q)}</b><p>${t.aksi === "keluar" ? "Kamu akan meninggalkan tempat ini." : "Kamu akan pindah ke sana."}</p>
      <button class="btn" onclick="DN.yakin()">${t.aksi === "keluar" ? "Ya, pergi" : "Ya, masuk"}</button> <button class="btn ghost" onclick="DN.tutupDlg()">Batal</button></div>`);
  },
  yakin() { const t = W && W.tanyaT; DN.tutupDlg(); if (t) jalankan(t); },
  menu() {
    const el = root(); if (!el) return;
    if (document.getElementById("dn-set")) { DN.tutupDlg(); return; }
    DN.tutupDlg(); W.dialog = "menu";
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-set" id="dn-set"><b>Pengaturan</b>
      <div class="dn-mus dn-grf"><b>📱 Grafik</b> ${[["oto", "Otomatis"], ["hemat", "Hemat"], ["sedang", "Sedang"], ["tinggi", "Tinggi"], ["ultra", "Ultra"]].map(([k, n]) => `<button class="btn ${Grafik.pilihan() === k ? "" : "ghost"}" onclick="DN.grafik('${k}')">${n}</button>`).join("")}
        <small>Berlaku untuk peta dan mode 3D. Hemat: paling ringan, gambar lebih kasar. Ultra: paling bagus, HP bisa panas. Sekarang: ${Grafik.tingkat()}.</small></div>
      <div class="dn-mus"><b>🎥 Ketinggian / Zoom Kamera</b> <span id="dn-cz-lbl" style="color:#7dd3fc;font-weight:800;">${Math.round(Grafik.camZoom() * 100)}%</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">${[[1.0, "Jauh"], [1.15, "Normal"], [1.35, "Dekat"], [1.6, "Sangat Dekat"]].map(([v, l]) => `<button type="button" class="btn sm ${Math.abs(Grafik.camZoom() - v) < 0.06 ? "" : "ghost"}" onclick="DN.camZoom(${v});DN.menu();">${l}</button>`).join("")}</div>
        <small>Layar selalu penuh di semua pilihan zoom.</small>
      </div>
      <div class="dn-mus"><b>🔊 Suara karakter</b> <button class="btn ghost" onclick="DN.suara()">${Suara.aktif() ? "Nyala" : "Mati"}</button></div>
      <small class="dn-kredit">VOICEVOX: もち子(cv 明日葉よもぎ)・玄野武宏・青山龍星・麒ヶ島宗麟・九州そら・波音リツ</small>
      <div class="dn-mus"><b>🎵 Musik</b> <button class="btn ghost" onclick="DN.musik()">${Musik.aktif() ? "Nyala" : "Mati"}</button>
        <input type="range" min="0" max="100" value="${Math.round(Musik.vol() * 100)}" aria-label="Volume" oninput="Musik.setVol(this.value/100)">
        <small>Lagunya otomatis mengikuti tempat.</small></div>
      ${document.documentElement.requestFullscreen ? `<button class="btn ghost" style="display:block;width:100%;margin-top:10px" onclick="DN.layar()">⛶ ${document.fullscreenElement ? "Keluar dari layar penuh" : "Layar penuh"}</button>` : ""}
      <button class="btn ghost" style="display:block;width:100%;margin-top:6px" onclick="DN.putarLayar()">🔄 Putar Layar (Potret / Lanskap)</button>
      <button class="btn" style="display:block;width:100%;margin:10px 0 6px" onclick="DN.keluarDunia()">🚪 Keluar dari Shirose Tokyo</button>
      <button class="btn ghost" style="display:block;width:100%" onclick="DN.tutupDlg()">Kembali bermain</button></div>`);
  },
  keHalaman(r) { DN.tutupDlg(); jalankan({ aksi: "route", route: r }); },
  tutupDlg() {
    if (W?.zoom) {   // kamera kembali ke karakter
      W.zoom = null; document.querySelector(".dn-sorot")?.remove(); root()?.classList.remove("dn-fokus", "dn-hadap"); tampil();
      clearTimeout(W.zoomT); W.zoomT = setTimeout(() => root()?.classList.remove("dn-fokus-gerak"), 520);
    }
    DN.bangun(); berhentiGerak(); if (W) W.dialog = null; document.querySelector(".dn-asap")?.remove(); document.getElementById("dn-dlg")?.remove(); document.getElementById("dn-set")?.remove();
  },
  duelNpc(id) { Suara.ucap("makemasen", Suara.suaraNpc(id)); window.__duniaAsal = true; window.__duniaScene = W.scene; window.__duniaRoot = "duel"; window.__duelNpc = lawanNpc(id); window.__duelLawan = "__npc"; window.route("duel"); },
  async mulai() {
    const akunSiap = Hati.mulai(); if (akunSiap) await akunSiap;   // progres dari akun dulu, baru main; tamu tidak menunggu
    stop();
    const el = root(); if (!el) return;
    Grafik.jaga(true);
    W = { scene: "kerajaan", pos: { x: 50, y: 62 }, keys: {}, tujuan: null, mati: 0, t: 0 };
    const map = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowUp: "up", w: "up", ArrowDown: "down", s: "down" };
    W.kd = (e) => {
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (document.getElementById("dn-awal")) { if (e.key === "Escape") Awal.batal(); return; }   // layar awal terbuka: karakter tidak ikut bergerak
      if (e.key === "Escape" && (W?.dialog || document.getElementById("dn-dlg") || document.getElementById("dn-set"))) { e.preventDefault(); DN.tutupDlg(); return; }
      if (W?.zoom && W.dialog === "kata" && /^(Arrow(Left|Right)|Escape)$/.test(e.key)) { e.preventDefault(); if (e.key === "Escape") DN.tutupDlg(); else DN.kata(W.kataN + (e.key === "ArrowRight" ? 1 : -1)); return; }
      const k = map[e.key]; if (k && root()) { W.keys[k] = true; e.preventDefault(); } };
    W.ku = (e) => { const k = map[e.key]; if (k && W) W.keys[k] = false; };
    document.addEventListener("keydown", W.kd); document.addEventListener("keyup", W.ku);
    W.rs = () => ukur(); window.addEventListener("resize", W.rs);
    W.ro = new ResizeObserver(() => ukur());   // judul menghilang = ruang peta bertambah tanpa event resize
    layarPenuh(true);
    document.body.classList.add("dn-aktif");
    const balik = window.__duniaScene;   // pulang dari SSW → muncul lagi di pelabuhan; dihapus saat pemain pindah scene sendiri (route bisa merender dua kali)
    const asal = balik && SCENES[balik] && !DN.berbayar(balik) ? balik : "kerajaan";   // selalu mulai di peta luar, tidak pernah di dalam ruangan
    if (!balik) { W.scene = asal; if (Bandara.perlu()) { Bandara.lanjutkan(); return; } Awal.sambut(() => { if (W && !document.getElementById("dn-stage")) masukScene(asal); }); return; }   // masuk Dunia = peta dulu, tanpa memuat ruangan; peta ditutup = ke tempat pulang
    masukScene(asal);
    const ps = window.__duniaPos; if (balik && ps && ps.s === W.scene) { W.pos = { x: ps.x, y: ps.y }; W.mati = performance.now() + 900; tampil(); }   // kembali dari fitur/game: berdiri di tempat yang sama
  },
  aksi() { aksi(dekat()); },
  async latih(t) { const pilihan = ANAK[t.ssw]?.[0]?.[1] || t.ssw, pulau = W.scene, hemat = Grafik.tingkat() === "hemat", [L, C] = await Promise.all([import("./latih-ssw.js?v=20270116a"), import("./sinema-latih.js?v=20270116a")]);
    L.bukaLatih(pilihan, { kar: S().siswa?.karakter || {}, hemat, sinema: C.sinema({ pulau, kar: karSaya(), hemat }) }); },
  musik() { Musik.setAktif(!Musik.aktif()); document.getElementById('dn-set')?.remove(); DN.menu(); if (window.__musikSync) window.__musikSync(); },
  grafik(k) { Grafik.pilih(k); terapGrafik(); document.getElementById("dn-set")?.remove(); W.dialog = null; DN.menu(); },
  camZoom(v) {
    const z = Grafik.setCamZoom(v);
    const lbl = document.getElementById("dn-cz-lbl"); if (lbl) lbl.textContent = Math.round(z * 100) + "%";
    const vw = document.getElementById("dn-view"), st = document.getElementById("dn-stage");
    if (vw) { vw.style.overflow = "hidden"; vw.style.maxWidth = "100vw"; vw.style.maxHeight = "100dvh"; }
    const syncOrigin = () => {
      const s = document.getElementById("dn-stage");
      if (!s || !W) return;
      const cz = Grafik.camZoom();
      if (cz <= 1.001) { s.style.scale = ""; s.style.transformOrigin = "50% 50%"; return; }
      const px = W.pos ? Math.max(0, Math.min(100, W.pos.x)) : 50;
      const py = W.pos ? Math.max(0, Math.min(100, W.pos.y)) : 50;
      s.style.transformOrigin = `${px.toFixed(1)}% ${py.toFixed(1)}%`;
      s.style.scale = String(cz);
    };
    syncOrigin();
    if (!window.__dnCamLoop) {
      window.__dnCamLoop = setInterval(() => {
        if (!document.getElementById("dn-stage")) { clearInterval(window.__dnCamLoop); window.__dnCamLoop = 0; return; }
        if (Grafik.camZoom() > 1.001) syncOrigin();
      }, 80);
    }
  },
  /** tombol di bawah peta kecil: pemilih mode berpratinjau (dunia-mode.js). 3D hanya dari belakang; sepeda hanya dari tempat sepeda (aksi "gowes") */
  tombol3D() { return !W || !PETA_3D[W.scene] ? "" : `<button type="button" class="dn-tg" onclick="DN.pilihMode()">🎬 Mode</button>`; },
  segar3D() { root()?.classList.toggle("dn-tiga", !!W?.tiga); document.getElementById("dn-imr")?.replaceWith(document.createRange().createContextualFragment(Hidup.tombol())); const h = document.querySelector(".dn-hint"); if (h && W) h.textContent = W.tiga ? "WASD = jalan · geser = putar pandangan · klik tanah = jalan ke situ" : teksHint(W.scene); },
  async sepeda3D() { if (!bersepeda(W.scene)) return; try { await W?.tiga?.sepeda(); } catch (e) { (window.toast || alert)("Sepeda gagal dimuat. Cek koneksi internetmu, ya."); } DN.segar3D(); },
  /** sepeda parkir di peta (jenis aksi "gowes"): buka mode 3D kalau belum, lalu langsung naik; kalau sedang naik, turun */
  async naikSepeda() {
    if (!W || !bersepeda(W.scene)) return; const w = W, m = window.toast || alert;
    if (!w.tiga) { m("Mengambil sepeda…"); try { await DN.buka3D(); } catch (e) { if (e.message !== "ditutup") m(e.message === "webgl" ? "Naik sepeda butuh HP atau browser yang mendukung WebGL 2." : "Sepeda gagal dimuat. Cek koneksi internetmu, ya."); return; } }
    if (W === w && w.tiga) await DN.sepeda3D();
  },
  /** untuk tes: keadaan mode 3D; dengan x, y (persen): pindahkan pemain ke situ */
  uji3D(x, y) { if (x != null) { W.pos = bebas(W.scene, x, y); W.jalur = null; tampil(); } const w = W.warga.map(g => ({ n: g.n, x: g.x, y: g.y, d: Math.hypot(g.x - W.pos.x, g.y - W.pos.y) })).sort((a, b) => a.d - b.d); return { pos: { ...W.pos }, dekat: w[0], ...W.tiga?.info() }; },
  uji3Dlangkah(dt, k) { W.tiga.langkah(dt, k); }, peta3Dada: () => Object.keys(PETA_3D), peta3Dnama: () => ({ ...PETA_3D }),
  async mode3D() {
    if (!W) return; DN.tutupDlg();
    if (W.tiga) { localStorage.setItem(K_3D, "0"); W.tiga.tutup(); tampil(); return; }
    const b = document.querySelector(".dn-tg"); if (b) { b.disabled = true; b.textContent = "Memuat…"; }
    try { await DN.buka3D(); localStorage.setItem(K_3D, "1"); } catch (e) { if (e.message === "ditutup") return; DN.segar3D(); (window.toast || alert)(e.message === "webgl" ? "Mode 3D butuh HP atau browser yang mendukung WebGL 2." : "Mode 3D gagal dimuat. Cek koneksi internetmu, ya."); }
  },
  async buka3D() {
    const w = W, id = w.scene, el = root(), sc = SCENES[id], [M, B] = await Promise.all([import("./main-jalan.js?v=20270116a"), import("./main-mesin.js?v=20270116a")]);
    if (!B.bisa3D()) throw Error("webgl"); if (W !== w || w.scene !== id || w.tiga || !el.isConnected) return;
    const wadah = document.createElement("div"); wadah.className = "dn-3d-w"; document.getElementById("dn-view").after(wadah);
    const penjaga = sc.titik.filter(t => t.npc).map((t, i) => ({ id: "dn-s" + i, n: t.npc, kunci: t.npc, kar: lawanNpc(t.npc)?.kar && (() => lawanNpc(t.npc).kar), x: t.nx ?? t.x, y: t.ny ?? t.y })), wb = waktuBusana();
    let J = null; try {
      J = await M.bukaJalan({ wadah, W: w, bilik: Aksi.bilik(id), peta: PETA_3D[id], ruang: !sc.luas, skala: !sc.luas ? SKALA_RUANG : id === "arena" ? SKALA_ARENA : 1, bos: sc.titik.filter(t => t.bos), laut: /^(pelabuhan|pulau)/.test(id), kar: karSaya(), hemat: Grafik.tingkat() === "hemat", malam: suasana().endsWith("-malam"), terhalang: (x, y) => terhalang(id, x, y, true), kisi: (x, y) => !!GRID[id]?.(x, y, true), koreksi: (m) => koreksi3D(id, m), asal: sc.spawn, tujuan: [...sc.titik.filter(t => !t.ky && !t.lihat).map(t => [t.x, t.y]), ...daftarTempat(id, KATA, bebas).filter(a => a.x != null).map(a => [a.bx, a.by])], pintu: sc.titik.filter(t => adaKotak(sc, t)),
        warga: () => [...penjaga, ...w.warga.map((g, i) => ({ id: "dn-w" + i, n: g.n, kunci: g.n + (busanaAda(g.n) ? "-" + wb : ""), kar: () => busanaAda(g.n) ? karBusana(g.n, wb) : lawanNpc(g.n).kar, x: g.x, y: g.y }))], ketuk: (x, y) => w.jalanKe(x, y), bicara: (n) => DN.bicara(n), tutup: () => { wadah.remove(); if (J && w.tiga === J) { w.tiga = null; keluar3D(w); DN.segar3D(); } } });
    } catch (e) { wadah.remove(); throw e; }
    if (W !== w || w.scene !== id) { J.tutup(); return; }
    w.tiga = J; w.jalur = null; pakai3D(true); w.warga.forEach(g => { g.jalur = null; }); DN.segar3D();
  },
  layar() { layarPenuh(!document.fullscreenElement, true); DN.tutupDlg(); },
  async putarLayar() {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen().catch(() => {});
      }
      const ori = screen.orientation;
      if (ori && ori.lock) {
        const next = String(ori.type || "").startsWith("landscape") ? "portrait" : "landscape";
        await ori.lock(next);
        (window.toast || (() => {}))(next === "landscape" ? "🔄 Layar diputar ke Lanskap" : "🔄 Layar diputar ke Potret");
      } else {
        (window.toast || (() => {}))("Putar HP-mu secara manual (browser ini mengunci rotasi otomatis).");
      }
    } catch (e) {
      (window.toast || (() => {}))("Putar HP-mu secara manual (aktifkan rotasi otomatis di HP).");
    }
    DN.tutupDlg();
  },
  keluarDunia() { layarPenuh(false); stop(); window.route && window.route("home"); },
  pergi(id) { if (W) masukScene(id, W.scene); },
  /** akun gratis / demo habis: hanya Sendagi, Haneda, dan pelabuhan + pulau SSW (beserta isi gedungnya). Kota lain dan sekolah untuk yang berlangganan */
  berbayar: (id) => !!window.akunTerkunci?.() && !!SCENES[id] && (!!SCENES[id].luas && !GRATIS.has(id) && !id.startsWith("pulau-") || /^(aula$|kelas-)/.test(id)),
  komik(k) { const key = k || (W && CERITA_KOMIK[W.scene] ? W.scene : "arrival"); bukaKomik(key, { gambar: (id) => gambarPeta(SCENES[id] || SCENES.kerajaan) }); },
};
const bisaWebgl = (() => { let y; return () => y ??= (() => { try { const g = typeof DecompressionStream !== "undefined" && document.createElement("canvas").getContext("webgl2"); g && g.getExtension("WEBGL_lose_context")?.loseContext(); return !!g; } catch (e) { return false; } })(); })();
const Awal = pasangAwal(DN, { root, W: () => W, SCENES, gambar: (id) => gambarPeta(SCENES[id]), siapkan: () => import("./sprite-3d.js?v=20270102a").then(m => m.ambil(karSaya(), MUTU_SAYA())).catch(() => {}),
});   // jalan-jalan 3D di peta Tokyo awal dihapus (Jan 2027): tanpa opsi main, peta awal hanya gambar dan pin
const Hidup = pasangHidup(DN, { root, W: () => W, esc, suara: suaraSaya, suasana, SCENES, siapDekat });
const Bandara = pasangBandara(DN, { root, W: () => W, esc, nama: namaSaya, suara: suaraSaya, kar: karSaya, SCENES, gambar: (id) => gambarPeta(SCENES[id]), taruh: (x, y) => { W.pos = bebas(W.scene, x, y); W.jalur = null; tampil(); } });
pasangMode(DN, { root, W: () => W, immerse, ada3D: (id) => !!PETA_3D[id] });
const Belanja = pasangBelanja(DN, { root, W: () => W, esc, SCENES, suara: suaraSaya, kar: karSaya });
/* busana beberapa warga peta ini, dipilih acak: penumpang wahana & orang lewat di foto */
const temanDi = (id, n) => acak((SCENES[id].warga || WARGA.kerajaan).filter(n => lawanNpc(n).kar)).slice(0, n).map(n => busanaAda(n) ? karBusana(n, waktuBusana()) : lawanNpc(n).kar);
pasangSelfie(DN, { root, W: () => W, latar: () => new URL(IMG("selfie/" + W.scene), location.href).href, peta: () => ({ src: gambarPeta(SCENES[W.scene]).replace("-kecil.webp", ".webp"), x: W.pos.x, y: W.pos.y, nama: SCENES[W.scene].nama, luar: !!SCENES[W.scene].luas }), tiga: () => { const id = W.scene, sc = SCENES[id]; return PETA_3D[id] && { peta: PETA_3D[id], ruang: !sc.luas, skala: !sc.luas ? SKALA_RUANG : id === "arena" ? SKALA_ARENA : 1, laut: /^(pelabuhan|pulau)/.test(id), malam: suasana().endsWith("-malam"), hemat: Grafik.tingkat() === "hemat", teman: sc.luas ? temanDi(id, 3) : [] }; }, kar: karSaya, svg: avatar, nama: namaSaya, level: levelSaya });
pasangRumah(DN, { root, W: () => W, esc, S, nama: namaSaya, level: levelSaya, avatar });
pasangKota(DN, { root, W: () => W, esc });
const Aksi = pasangAksi(DN, { root, W: () => W, SCENES, KATA, bebas, gambar: (id) => SCENES[id] && gambarPeta(SCENES[id]), kar: karSaya, terhalang, malam: () => suasana().endsWith("-malam"), musim: () => suasana().split("-")[0],
  teman: (id) => temanDi(id, 5) });
Hati = pasangHati(DN, { root, W: () => W, esc, nama: namaSaya, kar: karSaya, KATA, fb: akun, halangan: terhalang, tampil: () => tampil(), musim: () => suasana().split("-")[0] });

export const DUNIA_ROUTES = { dunia: () => { setTimeout(() => window.DN && window.DN.mulai(), 0); return renderDunia(); } };
