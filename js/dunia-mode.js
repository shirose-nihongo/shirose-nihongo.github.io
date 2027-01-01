/* DUNIA — pemilih mode: tiap cara menjelajah ditunjukkan dulu lewat cuplikan bergerak dari gamenya sendiri (assets/pratinjau, dibuat tools/potret-mode.mjs), baru dipilih.
 * Sepeda bukan mode: diambil dan dikembalikan di tempat sepeda (aksi "gowes", dunia-aksi.js). */
const MODE = [
  ["peta", "🗺️ Peta", "Lihat dari atas. Ketuk jalannya untuk berjalan. Paling ringan."],
  ["belakang", "🚶 3D Belakang", "Jalan kaki, kamera di belakang karakter."],
  ["atas", "🚁 3D Atas", "Kota 3D dilihat dari udara."],
];
const gambar = (k) => new URL(`../assets/pratinjau/mode-${k}.webp?v=1`, import.meta.url).href;

/** alat = { root, W(), ada3D(id) } */
export function pasangMode(DN, { root, W, ada3D }) {
  const kini = () => W()?.tiga?.sudut() || "peta";
  DN.pilihMode = () => {
    const w = W(); if (!w) return; DN.tutupDlg(); w.dialog = "mode"; w.jalur = null; w.keys = {}; const k0 = kini();
    const ada = MODE.filter(([k]) => k === "peta" || ada3D(w.scene));
    root().insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-mode" id="dn-dlg" role="dialog" aria-label="Pilih mode"><b>Pilih mode</b><div class="dn-mode-g">${ada.map(([k, n, d]) =>
      `<button type="button" class="${k === k0 ? "kini" : ""}" aria-pressed="${k === k0}" onclick="DN.pakaiMode('${k}')"><img src="${gambar(k)}" alt="" width="320" height="180"><b>${n}</b><small>${d}</small></button>`).join("")}</div><button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button></div>`);
  };
  DN.pakaiMode = async (k) => {
    const w = W(); if (!w) return; DN.tutupDlg(); if (k === kini()) return;
    if (k === "peta") { if (w.tiga) await DN.mode3D(); return; }
    if (!w.tiga) { await DN.mode3D(); if (W() !== w || !w.tiga) return; }
    for (let i = 0; i < 2 && w.tiga.sudut() !== k; i++) w.tiga.gantiSudut(); DN.segar3D();
  };
}
