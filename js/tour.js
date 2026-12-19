/* =====================================================================
 * TUR AWAL — sorotan langkah demi langkah di halaman pilih-level (muncul sekali per perangkat)
 * Pakai: import("./js/tour.js").then(m => m.mulaiTurKalauBaru())   |   window.mulaiTur() untuk mengulang
 * Langkah yang targetnya tidak ada di layar (kartu terkunci/tersembunyi) dilewati otomatis.
 * ===================================================================== */
const FLAG = "shirose-tur-v1";
const LANGKAH = [
  { judul: "Selamat datang di Shirose 👋", isi: "Tur singkat 30 detik: kenalan dengan menu utama. Kamu bisa melewatinya kapan saja." },
  { sel: ".jlpt-grid .jlpt-card", judul: "Pilih levelmu", isi: "Kartu N5–N1 membuka materi, hafalan, dan ujian. Level bergembok dibuka oleh gurumu." },
  { sel: '.jlpt-card[data-kanji="あ"]', judul: "Mulai dari huruf", isi: "Hiragana & Katakana: tabel, urutan goresan, latihan menulis, dan tes baca." },
  { sel: ".jlpt-card[onclick*=\"route('game')\"]", judul: "Ruang Game", isi: "Main sambil mengulang kosakata, dapat XP dan koin tiap hari." },
  { sel: ".jlpt-card[onclick*=\"route('dialek')\"]", judul: "Dialek", isi: "Kenali kata-kata Osaka, Fukuoka, Okinawa, dan lainnya." },
  { sel: ".jlpt-card[onclick*=\"route('info-jepang')\"]", judul: "Info Jepang", isi: "Kalkulator gaji bersih dan uang nenkin untuk calon pekerja." },
  { sel: ".foot .btn", judul: "Butuh bantuan lagi?", isi: "Tombol ❓ Tur di bawah halaman ini mengulang panduan ini kapan pun." },
];
let ov = null, i = 0, aktif = [];

function tutup(selesai) {
  if (ov) { ov.remove(); ov = null; }
  document.removeEventListener("keydown", tombol);
  window.removeEventListener("resize", gambar);
  if (selesai) { try { localStorage.setItem(FLAG, "1"); } catch (e) {} }
}
const tombol = (e) => { if (e.key === "Escape") tutup(true); else if (e.key === "ArrowRight" || e.key === "Enter") maju(1); else if (e.key === "ArrowLeft") maju(-1); };
function maju(d) { i += d; if (i < 0) i = 0; if (i >= aktif.length) return tutup(true); gambar(); }

function gambar() {
  if (!ov) return;
  const s = aktif[i], el = s.sel ? document.querySelector(s.sel) : null;
  if (el) el.scrollIntoView({ block: "center", behavior: "instant" });
  const r = el ? el.getBoundingClientRect() : null, pad = 6;
  const spot = ov.querySelector(".tr-spot"), box = ov.querySelector(".tr-box");
  if (r) Object.assign(spot.style, { display: "block", left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
  else spot.style.display = "none";
  ov.querySelector(".tr-bg").style.display = r ? "none" : "block";   // tanpa target: latar gelap penuh
  box.innerHTML = `<div class="tr-n">${i + 1} / ${aktif.length}</div><b>${s.judul}</b><p>${s.isi}</p>
    <div class="tr-btn"><button class="tr-skip" onclick="TR.tutup()">Lewati</button><span>
      ${i ? `<button onclick="TR.maju(-1)">‹ Kembali</button>` : ""}<button class="utama" onclick="TR.maju(1)">${i === aktif.length - 1 ? "Selesai" : "Lanjut ›"}</button></span></div>`;
  // kotak penjelasan di bawah target bila muat, kalau tidak di atasnya; tanpa target: tengah layar
  const bh = box.offsetHeight, vh = innerHeight;
  let top = r ? (r.bottom + pad + 12 + bh < vh ? r.bottom + pad + 12 : Math.max(8, r.top - pad - 12 - bh)) : (vh - bh) / 2;
  box.style.top = top + "px";
}
window.TR = { maju, tutup: () => tutup(true) };

export function mulaiTur() {
  tutup(false);
  aktif = LANGKAH.filter(s => !s.sel || document.querySelector(s.sel));
  if (!aktif.length) return;
  i = 0;
  ov = document.createElement("div"); ov.className = "tr-ov";
  ov.innerHTML = `<div class="tr-bg"></div><div class="tr-spot"></div><div class="tr-box" role="dialog" aria-live="polite"></div>`;
  document.body.appendChild(ov);
  document.addEventListener("keydown", tombol); window.addEventListener("resize", gambar);
  gambar();
}
window.mulaiTur = mulaiTur;
export function mulaiTurKalauBaru() {
  try { if (localStorage.getItem(FLAG)) return; } catch (e) {}
  setTimeout(mulaiTur, 600);   // beri waktu kartu selesai tergambar
}
