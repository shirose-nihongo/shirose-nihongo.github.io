/* Pilihan tujuan sesudah login: Belajar / Seputar Jepang / Kerajaan Shirose. Muncul sekali per sesi tab (bisa dibuka lagi dari tombol Tujuan). */
const PILIHAN = [
  ["belajar", "📚", "Belajar", "JLPT, JFT, Kana, Kaiwa, SSW — pilih level dan mulai.", "home"],
  ["jepang", "🗾", "Seputar Jepang", "Info Jepang, Peta Wisata, Dialek, Cerita & Berita.", "lainnya"],
  ["kerajaan", "🏰", "Kerajaan Shirose", "Jalan-jalan di kerajaan, masuk toko, akademi, kuil, dan arena bos.", "dunia"],
];
export function tampilkanPilihan(paksa = false) {
  try { if (!paksa && sessionStorage.getItem("shirose-tujuan")) return; sessionStorage.setItem("shirose-tujuan", "1"); } catch (e) {}
  if (document.getElementById("tj-ov")) return;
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
