/* Layar pilihan tujuan sesudah login. Memakai kartu yang sama dengan daftar level (.jlpt-pick / .jlpt-card), jadi gayanya mengikuti aplikasi.
 * Muncul tiap login baru (sekali per sesi tab); bisa dibuka lagi dari tombol Tujuan. */
const PILIHAN = [
  ["belajar", "学", "勉強", "Belajar", "JLPT, JFT, Kana, Kaiwa, SSW, dan Mensetsu. Pilih level dan mulai.", "home"],
  ["jepang", "日", "日本", "Seputar Jepang", "Info Jepang, Budaya, Peta Wisata, Dialek, Cerita & Berita.", "lainnya"],
  ["kerajaan", "都", "みやこ", "Shirose Tokyo", "Keliling Tokyo naik kereta: rumahmu di Sendagi, toko, sento, kuil, Ameyoko, Shibuya, tempat wisata, dan dunia King SSW.", "dunia"],
  ["game", "遊", "ゲーム", "Ruang Game", "Mini game kosakata: Kilat Arti, Kartu Kembar, dan Tebak Bacaan.", "game"],
];
const CSS = `#tj-ov{display:block!important;position:fixed;inset:0;z-index:9000;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:24px 16px;background:linear-gradient(to bottom,var(--navy-4,#16213a),var(--navy,#0b1426))}
#tj-ov .foot{text-align:center;margin-top:14px}`;

export function tampilkanPilihan(paksa = false) {
  try { if (!paksa && sessionStorage.getItem("shirose-tujuan")) return; } catch (e) {}
  if (document.getElementById("tj-ov")) return;
  if (!document.getElementById("tj-css")) { const st = document.createElement("style"); st.id = "tj-css"; st.textContent = CSS; document.head.append(st); }
  const ov = document.createElement("div"); ov.id = "tj-ov";
  ov.innerHTML = `<div class="jlpt-pick">
    <div class="head"><div class="jp">どこへ行く?</div><h1>Mau ke mana hari ini?</h1><p>Pilih tujuan. Kamu bisa kembali ke sini lewat tombol Tujuan di beranda.</p></div>
    <div class="jlpt-grid">${PILIHAN.filter(p => p[0] !== "jepang" || !window.akunTerkunci?.()).map(([id, kanji, lv, n, d]) =>
      `<button class="jlpt-card kana" data-id="${id}" data-kanji="${kanji}"><span class="lv">${lv}</span><span class="jpname">${n}</span><span class="desc">${d}</span><span class="st">Buka</span></button>`).join("")}</div>
    <div class="foot"><button class="btn ghost tj-x">Lewati, ke beranda</button></div></div>`;
  document.body.append(ov);
  const tutup = () => { try { sessionStorage.setItem("shirose-tujuan", "1"); } catch (e) {} ov.remove(); };
  ov.onclick = (e) => {
    const c = e.target.closest(".jlpt-card");
    if (c) { const p = PILIHAN.find(x => x[0] === c.dataset.id); tutup(); if (p && window.route) window.route(p[5]); }
    else if (e.target.closest(".tj-x")) tutup();
  };
}
window.bukaTujuan = () => tampilkanPilihan(true);
