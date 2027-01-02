/* DUNIA — selfie & foto di semua tempat: foto 1080x1350 (ukuran IG), lalu dibagikan atau disimpan. Karakternya dipotret langsung di dalam peta 3D (main-foto.js)
 * dengan kamera yang dibidikkan ke tempat ikonik terdekat (dunia-sudut.js). Perangkat tanpa WebGL 2: gambar peta + karakter (cara lama).
 * Web tidak bisa memposting langsung ke Instagram; lembar "Bagikan" HP (navigator.share) yang menawarkannya. */

import { SUDUT } from "./dunia-sudut.js?v=20270102c";

/* tempat → [nama Jepang, nama]; latarnya assets/dunia/selfie/<tempat>.webp, dipotret dari depan bangunan (tools/dunia-kyoto/selfie.py) */
export const SPOT = {
  tokyotower: ["東京タワー", "Tokyo Tower"],
  shibuya: ["渋谷", "Shibuya"],
  akihabara: ["秋葉原", "Akihabara"],
  haneda: ["羽田空港", "Bandara Haneda"],
};
/* gaya foto: arah hadap (0 = depan, 1 = serong 45°), sisi (-1 kiri, 1 kanan), kemiringan HP */
const GAYA = [[0, 1, -.05], [-.3, -1, .06], [.3, 1, .03], [0, -1, -.04]];
const L = 1080, T_ = 1350, SKALA = 2.15;   // SKALA = piksel foto per satuan karakter: kepala dan dada memenuhi bagian bawah

const esc = (s) => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const gambarDari = (src) => new Promise((ok, no) => { const g = new Image(); g.onload = () => ok(g); g.onerror = () => no(new Error("gambar gagal: " + src)); g.src = src; });

/* karakter satu arah, tajam; tanpa WebGL → gambar 2D biasa */
async function tokoh(kar, arah, sisi, svg) {
  try { const m = await import("./sprite-3d.js?v=20270102a"); return await m.potretSatu(kar, SKALA, arah, sisi); }
  catch (e) {
    console.warn("selfie 3D", e);
    const s = svg().replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"');
    return gambarDari("data:image/svg+xml;charset=utf-8," + encodeURIComponent(s));
  }
}

/* potong = { x, y, luar }: tempat tanpa latar khusus → potongan gambar peta di sekitar pemain (pemain di 3/4 tinggi foto) */
export async function susunFoto({ spot, latar, kar, svg, nama, level, gaya = 0, potong, tempatNama = "Shirose Tokyo" }) {
  const [jp, tempat] = SPOT[spot] || ["", tempatNama], [arah, sisi, miring] = GAYA[gaya % GAYA.length];
  const [bg, me] = await Promise.all([gambarDari(latar), tokoh(kar, arah, sisi, svg), document.fonts?.ready]);
  const c = document.createElement("canvas"); c.width = L; c.height = T_;
  const x = c.getContext("2d");
  x.save(); x.translate(L / 2, T_ / 2); x.rotate(miring);
  if (potong) {
    let w = bg.width * (potong.luar ? .3 : .46), h = w * T_ / L; if (h > bg.height) { h = bg.height; w = h * L / T_; }
    const sx = Math.max(0, Math.min(bg.width - w, potong.x / 100 * bg.width - w / 2)), sy = Math.max(0, Math.min(bg.height - h, potong.y / 100 * bg.height - h * .75));
    x.drawImage(bg, sx, sy, w, h, -L * .56, -T_ * .56, L * 1.12, T_ * 1.12);
  } else x.drawImage(bg, -L * .56, -T_ * .56, L * 1.12, T_ * 1.12);   // HP sedikit miring, seperti dipegang satu tangan
  const lb = 700 * SKALA, tb = 660 * SKALA;   // bidang potret karakter (satuan) di sprite-3d.js
  x.shadowColor = "rgba(20,20,45,.35)"; x.shadowBlur = 45; x.drawImage(me, sisi * 175 - lb / 2, T_ / 2 + 275 - tb, lb, tb); x.restore();
  return bingkaiFoto(c, { jp, tempat, sisi, nama, level });
}

/* tulisan di atas foto: tempat, nama pemain, alamat web */
function bingkaiFoto(c, { jp, tempat, sisi, nama, level }) {
  const x = c.getContext("2d");
  const teduh = x.createLinearGradient(0, T_ - 260, 0, T_); teduh.addColorStop(0, "rgba(10,14,40,0)"); teduh.addColorStop(1, "rgba(10,14,40,.7)");
  x.fillStyle = teduh; x.fillRect(0, T_ - 260, L, 260);
  // tag lokasi kecil ala story
  const tag = `📍 ${jp ? jp + " " : ""}${tempat}`; x.font = "700 38px 'Zen Maru Gothic','Noto Sans JP',sans-serif"; x.textBaseline = "middle";
  x.fillStyle = "rgba(255,255,255,.94)"; x.beginPath(); x.roundRect?.(36, 36, x.measureText(tag).width + 56, 78, 39); x.fill();
  x.fillStyle = "#3a2f3f"; x.fillText(tag, 64, 77);
  // nama pemain + alamat web, di sisi yang tidak tertutup karakter
  x.textAlign = sisi > 0 ? "left" : "right"; x.textBaseline = "alphabetic"; const tx = sisi > 0 ? 40 : L - 40;
  x.fillStyle = "#fff"; x.shadowColor = "rgba(0,0,0,.65)"; x.shadowBlur = 10;
  x.font = "900 44px 'Zen Maru Gothic',sans-serif"; x.fillText(nama, tx, T_ - 122);
  x.font = "700 28px 'Zen Maru Gothic',sans-serif"; x.fillText(`Belajar ${level} · ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}`, tx, T_ - 82);
  x.fillStyle = "#ffd166"; x.fillText("shirosenihongo.com", tx, T_ - 42);
  return c;
}

/** tempat ikonik peta ini, yang paling dekat dengan titik (x, y) lebih dulu. bebas = tombol Selfie: kalau tidak ada yang dekat, mulai dari ikon utama peta (yang pertama di daftar) */
export const pandangan = (id, x, y, bebas) => { const l = SUDUT[id] || [], j = (a) => Math.hypot(a.px - x, (a.py - y) * .6), u = [...l].sort((a, b) => j(a) - j(b)); return bebas && l.length && j(u[0]) > 12 ? [l[0], ...u.filter(a => a !== l[0])] : u; };

/** alat = { root, W(), latar(), kar(), svg(), nama(), level() }: dipasang ke window.DN oleh dunia.js */
export function pasangSelfie(DN, { root, W, latar, peta, tiga, kar, svg, nama, level }) {
  const namaTempat = () => SPOT[W().scene]?.[1] || peta?.().nama || "Jepang";
  let berkas = null, alamat = "", gaya = 0, urut = 0, latarKe = 0, daftar = [], studio = null, tempatFoto = "";
  /* studio 3D dibuat sekali per dialog; ikut tertutup saat dialognya ditutup */
  const bukaStudio = async (el) => {
    const M = await import("./main-mesin.js?v=20270116b"), o = tiga?.(); if (!o || !M.bisa3D()) return null;
    const wadah = document.createElement("div"); wadah.className = "dn-studio"; el.append(wadah);
    const F = await import("./main-foto.js?v=20270116b"), T = await F.studio(wadah, { ...o, kar: kar() }); return { ...T, GAYA: F.GAYA, ruang: F.ruangan };
  };
  const namaFile = () => `shirose-${W().scene}.jpg`;
  const jepret = async () => {
    const el = document.querySelector(".dn-foto"), w = W(); if (!el || !w) return;
    const no = ++urut, spot = w.scene, ket = document.getElementById("dn-foto-ket"); berkas = null; ket.textContent = "📸 Cheese…"; el.classList.add("proses");
    try {
      const T = await (studio ||= bukaStudio(el).catch(e => { console.warn("foto 3D", e); return null; })); if (no !== urut || !el.isConnected) return;
      const v = T && (daftar[latarKe % (daftar.length || 1)] || T.ruang(T, w.pos)), g = T && T.GAYA[gaya % T.GAYA.length], p = T || SPOT[spot] ? null : peta?.(); tempatFoto = v?.nama || "";
      const c = T ? bingkaiFoto(T.foto(v, v.pose && g.jauh ? { ...g, pose: v.pose } : g, L, T_), { jp: v.jp || "", tempat: v.nama || namaTempat(), sisi: g.sisi, nama: nama(), level: level() }) : await susunFoto({ spot, latar: p ? p.src : latar(), potong: p, tempatNama: p?.nama, kar: kar(), svg, nama: nama(), level: level(), gaya });
      const b = await new Promise(ok => c.toBlob(ok, "image/jpeg", .92)); if (!b) throw new Error("foto kosong");
      if (no !== urut || !el.isConnected) return;
      berkas = new File([b], namaFile(), { type: "image/jpeg" }); URL.revokeObjectURL(alamat); alamat = URL.createObjectURL(b);
      el.querySelector("img").src = alamat; el.classList.remove("proses"); ket.textContent = "";
    } catch (e) { console.warn("selfie", e); if (no === urut) ket.textContent = "Fotonya gagal dibuat. Coba tekan Ganti gaya."; }
  };
  /** s = tempat aksi "foto" (x, y persen): bidik ikon di situ; tanpa s = ikon terdekat dari pemain */
  DN.selfie = (s) => {
    const el = root(), w = W(); if (!el || !w || (!SPOT[w.scene] && !peta)) return;
    DN.tutupDlg(); w.dialog = "selfie"; gaya = latarKe = 0; studio = null; daftar = pandangan(w.scene, s?.x ?? w.pos.x, s?.y ?? w.pos.y, !s);
    el.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-foto proses" id="dn-dlg" role="dialog" aria-label="Selfie di ${esc(namaTempat())}"><div id="dn-foto">
      <img alt="Foto selfie di ${esc(namaTempat())}"><p id="dn-foto-ket" role="status"></p></div>
      <button class="btn" onclick="DN.selfieBagikan()">📤 Bagikan ke IG</button> <button class="btn" onclick="DN.selfieSimpan()">⬇️ Simpan</button>
      <button class="btn ghost" onclick="DN.selfieGaya()">🔄 Ganti gaya</button>${daftar.length > 1 ? ` <button class="btn ghost" onclick="DN.selfieLatar()">🏙️ Ganti latar</button>` : ""} <button class="btn ghost" onclick="DN.tutupDlg()">Tutup</button></div>`);
    jepret();
  };
  DN.selfieGaya = () => { gaya++; jepret(); };
  DN.selfieLatar = () => { latarKe++; jepret(); };
  DN.selfieSimpan = () => {
    if (!berkas) return;
    const a = document.createElement("a"); a.href = alamat; a.download = berkas.name; document.body.append(a); a.click(); a.remove();
  };
  DN.selfieBagikan = async () => {
    if (!berkas) return;
    const data = { files: [berkas], text: `Selfie di ${[tempatFoto, namaTempat()].filter((n, i, l) => n && l.indexOf(n) === i).join(", ")} 🇯🇵 shirosenihongo.com #shirosenihongo #belajarbahasajepang` };
    if (navigator.canShare?.(data)) {
      try { await navigator.share(data); return; } catch (e) { if (e.name === "AbortError") return; console.warn("share", e); }
    }
    DN.selfieSimpan(); (window.toast || alert)("Foto disimpan. Buka Instagram lalu unggah dari galeri.");
  };
}
