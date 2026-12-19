/* Layar pilihan tujuan sesudah login: Belajar / Seputar Jepang / Kerajaan Shirose.
 * Layar penuh (3 kartu besar memenuhi tinggi & lebar). Muncul tiap login baru; bisa dibuka lagi dari tombol Tujuan. */
const PILIHAN = [
  ["belajar", "📚", "Belajar", "JLPT, JFT, Kana, Kaiwa, SSW. Pilih level dan mulai.", "home", "linear-gradient(135deg,#2b3a8c,#5a46c8)"],
  ["jepang", "🗾", "Seputar Jepang", "Info Jepang, Peta Wisata, Dialek, Cerita & Berita.", "lainnya", "linear-gradient(135deg,#0f6b6b,#2aa38f)"],
  ["kerajaan", "🏰", "Kerajaan Shirose", "Jalan-jalan di kerajaan, masuk toko, akademi, kuil, pelabuhan, dan arena bos.", "dunia", "linear-gradient(135deg,#6b2236,#a8412f)", "./assets/dunia/peta-kerajaan.webp"],
];
const CSS = `#tj-ov{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;gap:14px;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));background:linear-gradient(160deg,#0d1230,#1b1740);overflow:auto}
#tj-ov h2{margin:0;text-align:center;color:#fff;font-size:clamp(1.4rem,4.5vw,2.2rem)}
.tj-grid{flex:1;display:grid;grid-template-rows:repeat(3,minmax(150px,1fr));gap:14px;width:100%;max-width:1100px;margin:0 auto}
@media(min-width:900px){.tj-grid{grid-template-rows:none;grid-template-columns:repeat(3,1fr)}}
.tj-card{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:18px;border:3px solid rgba(255,255,255,.35);border-radius:22px;color:#fff;font:inherit;cursor:pointer;text-align:center;box-shadow:0 10px 26px rgba(0,0,0,.45);transition:transform .15s,border-color .15s}
.tj-card:hover,.tj-card:focus-visible{transform:translateY(-3px);border-color:#ffd166;outline:none}
.tj-card::before{content:"";position:absolute;inset:0;background:var(--bg) center/cover;opacity:.38}
.tj-card>*{position:relative}
.tj-ik{font-size:clamp(3rem,11vw,5rem);line-height:1}.tj-card b{font-size:clamp(1.4rem,5vw,2rem)}.tj-ds{font-size:clamp(.85rem,2.6vw,1.05rem);opacity:.92;max-width:34ch}
.tj-x{align-self:center;background:none;border:0;color:#aeb4dd;font:inherit;text-decoration:underline;cursor:pointer;padding:6px}`;

export function tampilkanPilihan(paksa = false) {
  try { if (!paksa && sessionStorage.getItem("shirose-tujuan")) return; } catch (e) {}
  if (document.getElementById("tj-ov")) return;
  if (!document.getElementById("tj-css")) { const st = document.createElement("style"); st.id = "tj-css"; st.textContent = CSS; document.head.append(st); }   // gaya dibawa sendiri: tidak tergantung cache css
  const ov = document.createElement("div"); ov.id = "tj-ov";
  ov.innerHTML = `<h2>Mau ke mana hari ini?</h2><div class="tj-grid">${PILIHAN.map(([id, ik, n, d, , bg, img]) =>
    `<button class="tj-card" data-id="${id}" style="background:${bg};--bg:${img ? `url(${img})` : "none"}"><span class="tj-ik">${ik}</span><b>${n}</b><span class="tj-ds">${d}</span></button>`).join("")}</div>
    <button class="tj-x">Lewati, ke beranda</button>`;
  document.body.append(ov);
  const tutup = () => { try { sessionStorage.setItem("shirose-tujuan", "1"); } catch (e) {} ov.remove(); };
  ov.onclick = (e) => {
    const c = e.target.closest(".tj-card");
    if (c) { const p = PILIHAN.find(x => x[0] === c.dataset.id); tutup(); if (p && window.route) window.route(p[4]); }
    else if (e.target.closest(".tj-x")) tutup();
  };
}
window.bukaTujuan = () => tampilkanPilihan(true);
