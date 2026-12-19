/* Pilihan tujuan sesudah login: Belajar / Seputar Jepang / Kerajaan Shirose. Muncul sekali per sesi tab (bisa dibuka lagi dari tombol Tujuan). */
const PILIHAN = [
  ["belajar", "📚", "Belajar", "JLPT, JFT, Kana, Kaiwa, SSW — pilih level dan mulai.", "home"],
  ["jepang", "🗾", "Seputar Jepang", "Info Jepang, Peta Wisata, Dialek, Cerita & Berita.", "lainnya"],
  ["kerajaan", "🏰", "Kerajaan Shirose", "Jalan-jalan di kerajaan, masuk toko, akademi, kuil, dan arena bos.", "dunia"],
];
export function tampilkanPilihan(paksa = false) {
  try { if (!paksa && sessionStorage.getItem("shirose-tujuan")) return; sessionStorage.setItem("shirose-tujuan", "1"); } catch (e) {}
  if (document.getElementById("tj-ov")) return;
  // gaya dibawa sendiri: modal tidak boleh muncul tanpa gaya kalau css/dunia.css di cache browser masih versi lama
  if (!document.getElementById("tj-css")) {
    const st = document.createElement("style"); st.id = "tj-css";
    st.textContent = `#tj-ov{position:fixed;inset:0;z-index:9000;background:rgba(8,12,30,.72);display:flex;align-items:center;justify-content:center;padding:14px}
.tj-box{background:var(--white,#fff);color:var(--navy,#1a2340);border-radius:18px;padding:18px;max-width:520px;width:100%;text-align:center;max-height:92vh;overflow:auto}
.tj-box h2{margin:0 0 12px}.tj-grid{display:grid;gap:10px;margin-bottom:12px}
.tj-card{display:flex;flex-direction:column;align-items:center;gap:3px;padding:14px 10px;border:2px solid var(--border,#ddd);border-radius:14px;background:var(--white,#fff);cursor:pointer;font:inherit;color:inherit}
.tj-card:hover{border-color:var(--pink,#ff5c9d)}.tj-ik{font-size:2rem}.tj-ds{font-size:.8rem;color:var(--gray,#667)}`;
    document.head.append(st);
  }
  const ov = document.createElement("div"); ov.id = "tj-ov";
  ov.innerHTML = `<div class="tj-box"><h2>Mau ke mana hari ini?</h2><div class="tj-grid">${PILIHAN.map(([id, ik, n, d]) =>
    `<button class="tj-card" data-id="${id}"><span class="tj-ik">${ik}</span><b>${n}</b><span class="tj-ds">${d}</span></button>`).join("")}</div>
    <button class="btn ghost tj-x">Tutup</button></div>`;
  document.body.append(ov);
  ov.onclick = (e) => {
    const c = e.target.closest(".tj-card");
    if (c) { const p = PILIHAN.find(x => x[0] === c.dataset.id); ov.remove(); if (p && window.route) window.route(p[4]); }
    else if (e.target === ov || e.target.closest(".tj-x")) ov.remove();
  };
}
window.bukaTujuan = () => tampilkanPilihan(true);
