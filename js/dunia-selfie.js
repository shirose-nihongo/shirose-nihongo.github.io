/* DUNIA — selfie di tempat terkenal: foto 1080x1350 (ukuran IG) dari gambar peta + karakter pemain, lalu dibagikan atau disimpan.
 * Web tidak bisa memposting langsung ke Instagram; lembar "Bagikan" HP (navigator.share) yang menawarkannya. */

/* tempat → [nama Jepang, nama]; latarnya assets/dunia/selfie/<tempat>.webp, dipotret dari depan bangunan (tools/dunia-kyoto/selfie.py) */
export const SPOT = {
  tokyotower: ["東京タワー", "Tokyo Tower"],
  shibuya: ["渋谷", "Shibuya"],
  akihabara: ["秋葉原", "Akihabara"],
  haneda: ["羽田空港", "Bandara Haneda"],
};
/* gaya foto: arah hadap karakter (0 = depan, 1/7 = serong), sisi (-1 kiri, 1 kanan), kemiringan HP */
const GAYA = [[0, 1, -.05], [7, -1, .06], [1, 1, .03], [0, -1, -.04]];
const L = 1080, T = 1350, SKALA = 2.15;   // SKALA = piksel foto per satuan karakter: kepala dan dada memenuhi bagian bawah

const gambarDari = (src) => new Promise((ok, no) => { const g = new Image(); g.onload = () => ok(g); g.onerror = () => no(new Error("gambar gagal: " + src)); g.src = src; });

/* karakter satu arah, tajam; tanpa WebGL → gambar 2D biasa */
async function tokoh(kar, arah, sisi, svg) {
  try { const m = await import("./sprite-3d.js?v=20261233b"); return await m.potretSatu(kar, SKALA, arah, sisi); }
  catch (e) {
    console.warn("selfie 3D", e);
    const s = svg().replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"');
    return gambarDari("data:image/svg+xml;charset=utf-8," + encodeURIComponent(s));
  }
}

export async function susunFoto({ spot, latar, kar, svg, nama, level, gaya = 0 }) {
  const [jp, tempat] = SPOT[spot], [arah, sisi, miring] = GAYA[gaya % GAYA.length];
  const [bg, me] = await Promise.all([gambarDari(latar), tokoh(kar, arah, sisi, svg), document.fonts?.ready]);
  const c = document.createElement("canvas"); c.width = L; c.height = T;
  const x = c.getContext("2d");
  x.save(); x.translate(L / 2, T / 2); x.rotate(miring); x.drawImage(bg, -L * .56, -T * .56, L * 1.12, T * 1.12);   // HP sedikit miring, seperti dipegang satu tangan
  const lb = 700 * SKALA, tb = 660 * SKALA;   // bidang potret karakter (satuan) di sprite-3d.js
  x.shadowColor = "rgba(20,20,45,.35)"; x.shadowBlur = 45; x.drawImage(me, sisi * 175 - lb / 2, T / 2 + 275 - tb, lb, tb); x.restore();
  const teduh = x.createLinearGradient(0, T - 260, 0, T); teduh.addColorStop(0, "rgba(10,14,40,0)"); teduh.addColorStop(1, "rgba(10,14,40,.7)");
  x.fillStyle = teduh; x.fillRect(0, T - 260, L, 260);
  // tag lokasi kecil ala story
  const tag = `📍 ${jp} ${tempat}`; x.font = "700 38px 'Zen Maru Gothic','Noto Sans JP',sans-serif"; x.textBaseline = "middle";
  x.fillStyle = "rgba(255,255,255,.94)"; x.beginPath(); x.roundRect?.(36, 36, x.measureText(tag).width + 56, 78, 39); x.fill();
  x.fillStyle = "#3a2f3f"; x.fillText(tag, 64, 77);
  // nama pemain + alamat web, di sisi yang tidak tertutup karakter
  x.textAlign = sisi > 0 ? "left" : "right"; x.textBaseline = "alphabetic"; const tx = sisi > 0 ? 40 : L - 40;
  x.fillStyle = "#fff"; x.shadowColor = "rgba(0,0,0,.65)"; x.shadowBlur = 10;
  x.font = "900 44px 'Zen Maru Gothic',sans-serif"; x.fillText(nama, tx, T - 122);
  x.font = "700 28px 'Zen Maru Gothic',sans-serif"; x.fillText(`Belajar ${level} · ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}`, tx, T - 82);
  x.fillStyle = "#ffd166"; x.fillText("shirosenihongo.com", tx, T - 42);
  return c;
}

/** alat = { root, W(), latar(), kar(), svg(), nama(), level() }: dipasang ke window.DN oleh dunia.js */
export function pasangSelfie(DN, { root, W, latar, kar, svg, nama, level }) {
  let berkas = null, alamat = "", gaya = 0, urut = 0;
  const namaFile = () => `shirose-${W().scene}.jpg`;
  const jepret = async () => {
    const el = document.querySelector(".dn-foto"), w = W(); if (!el || !w) return;
    const no = ++urut, spot = w.scene, ket = document.getElementById("dn-foto-ket"); berkas = null; ket.textContent = "📸 Cheese…"; el.classList.add("proses");
    try {
      const c = await susunFoto({ spot, latar: latar(), kar: kar(), svg, nama: nama(), level: level(), gaya });
      const b = await new Promise(ok => c.toBlob(ok, "image/jpeg", .92)); if (!b) throw new Error("foto kosong");
      if (no !== urut || !el.isConnected) return;
      berkas = new File([b], namaFile(), { type: "image/jpeg" }); URL.revokeObjectURL(alamat); alamat = URL.createObjectURL(b);
      el.querySelector("img").src = alamat; el.classList.remove("proses"); ket.textContent = "";
    } catch (e) { console.warn("selfie", e); if (no === urut) ket.textContent = "Fotonya gagal dibuat. Coba tekan Ganti gaya."; }
  };
  DN.selfie = () => {
    const el = root(), w = W(); if (!el || !w || !SPOT[w.scene]) return;
    DN.tutupDlg(); w.dialog = "selfie"; gaya = 0;
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-foto proses" id="dn-dlg" role="dialog" aria-label="Selfie di ${SPOT[w.scene][1]}"><div id="dn-foto">
      <img alt="Foto selfie di ${SPOT[w.scene][1]}"><p id="dn-foto-ket" role="status"></p></div>
      <button class="btn" onclick="DN.selfieBagikan()">📤 Bagikan ke IG</button> <button class="btn" onclick="DN.selfieSimpan()">⬇️ Simpan</button>
      <button class="btn ghost" onclick="DN.selfieGaya()">🔄 Ganti gaya</button> <button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button></div>`);
    jepret();
  };
  DN.selfieGaya = () => { gaya++; jepret(); };
  DN.selfieSimpan = () => {
    if (!berkas) return;
    const a = document.createElement("a"); a.href = alamat; a.download = berkas.name; document.body.append(a); a.click(); a.remove();
  };
  DN.selfieBagikan = async () => {
    if (!berkas) return;
    const data = { files: [berkas], text: `Selfie di ${SPOT[W().scene]?.[1] || "Jepang"} 🇯🇵 shirosenihongo.com #shirosenihongo #belajarbahasajepang` };
    if (navigator.canShare?.(data)) {
      try { await navigator.share(data); return; } catch (e) { if (e.name === "AbortError") return; console.warn("share", e); }
    }
    DN.selfieSimpan(); (window.toast || alert)("Foto disimpan. Buka Instagram lalu unggah dari galeri.");
  };
}
