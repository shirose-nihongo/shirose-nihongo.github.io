/* Layar pilihan tujuan sesudah login. Memakai kartu yang sama dengan daftar level (.jlpt-pick / .jlpt-card), jadi gayanya mengikuti aplikasi.
 * Muncul tiap login baru (sekali per sesi tab); bisa dibuka lagi dari tombol Tujuan. */
const PILIHAN = [
  ["belajar", "学", "勉強", "Belajar", "JLPT, JFT, Kana, Kaiwa, SSW, dan Mensetsu. Pilih level dan mulai.", "home"],
  ["jepang", "日", "日本", "Seputar Jepang", "Info Jepang, Budaya, Peta Wisata, Dialek, Cerita & Berita.", "lainnya"],
  ["kerajaan", "都", "みやこ", "Shirose Tokyo", "Keliling Tokyo naik kereta: rumahmu di Sendagi, toko, sento, kuil, Ameyoko, Shibuya, tempat wisata, dan dunia King SSW.", "dunia"],
  ["game", "遊", "ゲーム", "Ruang Game", "Mini game kosakata: Kilat Arti, Kartu Kembar, dan Tebak Bacaan.", "game"],
];
/* cuplikan layar asli tiap tujuan ; Shirose Tokyo bergerak (tools/potret-mode.mjs) */
const GAMBAR = (id) => new URL(`../assets/pratinjau/${id === "kerajaan" ? "mode-belakang" : "tuju-" + id}.webp?v=1`, import.meta.url).href;
const CSS = `#tj-ov{display:block!important;position:fixed;inset:0;z-index:9000;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:24px 16px;background:linear-gradient(to bottom,var(--navy-4,#16213a),var(--navy,#0b1426))}
#tj-ov .foot{text-align:center;margin-top:14px}
#tj-ov .jlpt-card{padding-top:0}
#tj-ov .tj-gb{display:block;width:calc(100% + 40px);margin:0 -20px 10px;height:auto;aspect-ratio:16/9;object-fit:cover;background:var(--navy-2,#1d2a4a)}
@media (max-width:560px){#tj-ov{padding:16px 10px}#tj-ov .jlpt-grid{grid-template-columns:1fr 1fr;gap:10px}#tj-ov .jlpt-card{padding:0 12px 12px}#tj-ov .tj-gb{width:calc(100% + 24px);margin:0 -12px 8px}#tj-ov .jlpt-card .lv{font-size:26px}#tj-ov .jlpt-card .desc{font-size:12px}}
@media (orientation:landscape) and (max-height:500px){#tj-ov .jlpt-grid{grid-template-columns:repeat(4,1fr)}#tj-ov .tj-gb{width:calc(100% + 24px);margin:0 -12px 6px}}`;

export function tampilkanPilihan(paksa = false) {
  try { if (!paksa && sessionStorage.getItem("shirose-tujuan")) return; } catch (e) {}
  if (document.getElementById("tj-ov")) return;
  if (!document.getElementById("tj-css")) { const st = document.createElement("style"); st.id = "tj-css"; st.textContent = CSS; document.head.append(st); }
  const ov = document.createElement("div"); ov.id = "tj-ov";
  ov.innerHTML = `<div class="jlpt-pick">
    <div class="head"><div class="jp">どこへ行く?</div><h1>Mau ke mana hari ini?</h1><p>Pilih tujuan. Kamu bisa kembali ke sini lewat tombol Tujuan di beranda.</p></div>
    <div class="jlpt-grid">${PILIHAN.filter(p => p[0] !== "jepang" || !window.akunTerkunci?.()).map(([id, kanji, lv, n, d]) =>
      `<button class="jlpt-card kana" data-id="${id}" data-kanji="${kanji}"><img class="tj-gb" src="${GAMBAR(id)}" alt="" width="480" height="270"><span class="lv">${lv}</span><span class="jpname">${n}</span><span class="desc">${d}</span><span class="st">Buka</span></button>`).join("")}</div>
    <div class="foot"><button class="btn ghost tj-x">Lewati, ke beranda</button></div></div>`;
  document.querySelector(".tr-kartu")?.remove(); document.body.append(ov);
  const tutup = () => { try { sessionStorage.setItem("shirose-tujuan", "1"); } catch (e) {} ov.remove(); };
  ov.onclick = (e) => {
    const c = e.target.closest(".jlpt-card");
    if (c) { const p = PILIHAN.find(x => x[0] === c.dataset.id); window.__langsung = true; try { tutup(); if (p && window.route) window.route(p[5]); } finally { setTimeout(() => { window.__langsung = false; }, 1200); } }   // sampai alih rute (home -> pilih-level) selesai
   
    else if (e.target.closest(".tj-x")) tutup();
  };
}
window.bukaTujuan = () => tampilkanPilihan(true);
