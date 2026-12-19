/* =====================================================================
 * INFO JEPANG — kalkulator perkiraan gaji bersih & uang nenkin (脱退一時金)
 * Semua tarif ada di DEF dan bisa diubah pengguna di layar ("Asumsi tarif"): tarif berubah tiap tahun,
 * jadi hasilnya HANYA perkiraan, bukan slip gaji. Tanpa server, tanpa API.
 * Route : #info-jepang (hub), #info-gaji, #info-nenkin
 * ===================================================================== */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const yen = (n) => "¥" + Math.round(n).toLocaleString("id-ID");
const TAHUN_DATA = "2026";   // tahun pajak yang dipakai angka default; periksa ulang tiap tahun

/** Tarif default (porsi karyawan). Ubah di layar atau di sini. */
export const DEF = {
  kenpo: 0.05,        // asuransi kesehatan, ±4,9–5,3% tergantung wilayah/asosiasi
  kaigo: 0.009,       // asuransi perawatan, hanya usia 40+
  nenkin: 0.0915,     // dana pensiun (kosei nenkin): 18,3% dibagi dua
  koyo: 0.0055,       // asuransi kerja
  rekon: 0.021,       // pajak tambahan rekonstruksi atas pajak penghasilan
  jumin: 0.10,        // pajak daerah (jūminzei)
  juminDasar: 430000, // potongan dasar pajak daerah
  juminMerata: 5000,  // pajak daerah per kepala (均等割), perkiraan
  nenkinCap: 60,      // batas bulan uang nenkin
  nenkinPajak: 0.2042 // potongan pajak uang nenkin untuk non-residen
};

// Potongan penghasilan gaji (給与所得控除) setelah revisi 2025
export function potonganGaji(g) {
  if (g <= 1900000) return 650000;
  if (g <= 3600000) return g * 0.3 + 80000;
  if (g <= 6600000) return g * 0.2 + 440000;
  if (g <= 8500000) return g * 0.1 + 1100000;
  return 1950000;
}
// Potongan dasar pajak penghasilan (基礎控除) tahun pajak 2025–2026, menurut total penghasilan
export function potonganDasar(sh) {
  return sh <= 1320000 ? 950000 : sh <= 3360000 ? 880000 : sh <= 4890000 ? 680000 : sh <= 6550000 ? 630000 : sh <= 23500000 ? 580000 : 0;
}
// Pajak penghasilan progresif (kokuzei) atas penghasilan kena pajak, dibulatkan ke bawah per 1.000
export function pajakProgresif(t) {
  t = Math.floor(Math.max(0, t) / 1000) * 1000;
  const B = [[1950000, .05, 0], [3300000, .10, 97500], [6950000, .20, 427500], [9000000, .23, 636000], [18000000, .33, 1536000], [40000000, .40, 2796000], [Infinity, .45, 4796000]];
  const [, r, d] = B.find(b => t <= b[0]); return t * r - d;
}

export function hitungGaji({ gaji, bonus = 0, usia40 = false, tahunPertama = false }, P = DEF) {
  gaji = Math.max(0, +gaji || 0); bonus = Math.max(0, +bonus || 0);
  const kotorTahun = gaji * 12 + bonus;
  const rSos = P.kenpo + (usia40 ? P.kaigo : 0) + P.nenkin + P.koyo;
  const sosTahun = kotorTahun * rSos;
  const pot = potonganGaji(kotorTahun), totalPenghasilan = Math.max(0, kotorTahun - pot);
  const kena = Math.max(0, totalPenghasilan - sosTahun - potonganDasar(totalPenghasilan));
  const pph = pajakProgresif(kena) * (1 + P.rekon);
  const kenaJumin = Math.max(0, totalPenghasilan - sosTahun - P.juminDasar);
  const jumin = tahunPertama ? 0 : kenaJumin * P.jumin + (kenaJumin > 0 ? P.juminMerata : 0);
  const bln = {
    kotor: gaji, kenpo: gaji * P.kenpo, kaigo: usia40 ? gaji * P.kaigo : 0, nenkin: gaji * P.nenkin, koyo: gaji * P.koyo,
    pph: pph / 12, jumin: jumin / 12,
  };
  bln.bersih = bln.kotor - bln.kenpo - bln.kaigo - bln.nenkin - bln.koyo - bln.pph - bln.jumin;
  return { bln, tahun: { kotor: kotorTahun, potonganGaji: pot, sos: sosTahun, kena, pph, jumin } };
}

export function hitungNenkin({ rata, bulan }, P = DEF) {
  rata = +rata || 0; bulan = Math.floor(+bulan || 0);
  if (bulan < 6) return { ok: false, alasan: "Masa iuran kurang dari 6 bulan: tidak berhak mengajukan uang nenkin." };
  const dipakai = Math.min(P.nenkinCap, Math.floor(bulan / 6) * 6);
  const kotor = rata * P.nenkin * dipakai, pajak = kotor * P.nenkinPajak;
  return { ok: true, dipakai, kotor, pajak, bersih: kotor - pajak };
}

/* ============================== UI ============================== */
const num = (id) => +document.getElementById(id)?.value || 0;
const chk = (id) => !!document.getElementById(id)?.checked;
const baris = (l, v, min) => `<tr class="${min ? "min" : ""}"><td>${l}</td><td>${min ? "−" : ""}${yen(v)}</td></tr>`;
const asumsi = (...ks) => `<details class="ij-as"><summary>Asumsi tarif (bisa diubah)</summary><div class="ij-grid">${ks.map(k => `<label>${k}<input id="as-${k}" type="number" step="any" value="${DEF[k]}"></label>`).join("")}</div>
  <small>Default untuk tahun pajak ${TAHUN_DATA}. Tarif asli bisa berbeda per wilayah dan tahun; cek slip gaji atau kantor pajak/kantor pensiun setempat.</small></details>`;
const ambilP = (...ks) => Object.fromEntries(ks.map(k => [k, num("as-" + k) || (document.getElementById("as-" + k)?.value === "0" ? 0 : DEF[k])]));

window.IJ = {
  gaji() {
    const P = { ...DEF, ...ambilP("kenpo", "kaigo", "nenkin", "koyo", "jumin") };
    const r = hitungGaji({ gaji: num("ij-gaji"), bonus: num("ij-bonus"), usia40: chk("ij-40"), tahunPertama: chk("ij-th1") }, P), b = r.bln;
    document.getElementById("ij-out").innerHTML = `
      <div class="ij-hasil"><small>Perkiraan gaji bersih per bulan</small><div class="ij-big">${yen(b.bersih)}</div></div>
      <table class="ij-tbl">${baris("Gaji kotor", b.kotor)}${baris("Asuransi kesehatan", b.kenpo, 1)}${b.kaigo ? baris("Asuransi perawatan", b.kaigo, 1) : ""}${baris("Dana pensiun (nenkin)", b.nenkin, 1)}${baris("Asuransi kerja", b.koyo, 1)}${baris("Pajak penghasilan", b.pph, 1)}${baris("Pajak daerah", b.jumin, 1)}</table>
      <p class="ij-note">Pajak penghasilan dihitung dari penghasilan setahun lalu dibagi 12, jadi bisa beda dengan potongan di slip (yang memakai tabel bulanan). ${chk("ij-th1") ? "Tahun pertama: pajak daerah belum dikenakan." : "Pajak daerah dihitung dari penghasilan tahun sebelumnya; angka ini hanya gambaran."}</p>`;
  },
  nenkin() {
    const P = { ...DEF, ...ambilP("nenkin", "nenkinCap", "nenkinPajak") };
    const r = hitungNenkin({ rata: num("ij-rata"), bulan: num("ij-bulan") }, P);
    document.getElementById("ij-out").innerHTML = !r.ok ? `<div class="ij-hasil"><b>${esc(r.alasan)}</b></div>` : `
      <div class="ij-hasil"><small>Perkiraan uang nenkin diterima (setelah pajak)</small><div class="ij-big">${yen(r.bersih)}</div></div>
      <table class="ij-tbl"><tr><td>Bulan dihitung (kelipatan 6, maks ${P.nenkinCap})</td><td>${r.dipakai} bulan</td></tr>${baris("Uang nenkin kotor", r.kotor)}${baris("Pajak " + (P.nenkinPajak * 100).toFixed(2) + "%", r.pajak, 1)}</table>
      <p class="ij-note">Rumus: rata-rata gaji standar × ${(P.nenkin * 100).toFixed(2)}% × bulan dihitung. Syarat umum: sudah meninggalkan Jepang, mengajukan dalam 2 tahun, dan tidak punya hak pensiun biasa. Konfirmasi syarat dan batas bulan terbaru ke Japan Pension Service.</p>`;
  },
};

const kep = (jp, judul, desk) => `<div class="ij-head"><div class="jp">${jp}</div><h1>${judul}</h1><p>${desk}</p></div>`;
export const renderHub = () => `<div class="ij-wrap">${kep("日本ガイド", "Info Jepang", "Alat bantu untuk calon pekerja di Jepang. Semua hasil berupa perkiraan.")}
  <div class="ij-cards">
    <button class="ij-card" onclick="route('info-gaji')"><span>💴</span><b>Kalkulator Gaji Bersih</b><small>Potongan asuransi, pensiun, dan pajak dari gaji kotormu.</small></button>
    <button class="ij-card" onclick="route('info-nenkin')"><span>🏦</span><b>Kalkulator Uang Nenkin</b><small>Uang pensiun yang bisa diajukan setelah pulang dari Jepang.</small></button>
  </div></div>`;
export const renderGaji = () => `<div class="ij-wrap">${kep("給与", "Kalkulator Gaji Bersih", "Isi gaji kotor sebulan. Hasil berupa perkiraan, bukan slip gaji.")}
  <div class="ij-form"><label>Gaji kotor per bulan (¥)<input id="ij-gaji" type="number" inputmode="numeric" value="200000" oninput="IJ.gaji()"></label>
    <label>Bonus per tahun (¥)<input id="ij-bonus" type="number" inputmode="numeric" value="0" oninput="IJ.gaji()"></label>
    <label class="cb"><input id="ij-40" type="checkbox" onchange="IJ.gaji()"> Usia 40 tahun ke atas</label>
    <label class="cb"><input id="ij-th1" type="checkbox" onchange="IJ.gaji()"> Tahun pertama di Jepang</label>
    ${asumsi("kenpo", "kaigo", "nenkin", "koyo", "jumin")}</div>
  <div id="ij-out"></div><button class="btn ghost" onclick="IJ.gaji()">Hitung</button></div>`;
export const renderNenkin = () => `<div class="ij-wrap">${kep("年金", "Kalkulator Uang Nenkin", "脱退一時金 — perkiraan uang pensiun yang dikembalikan saat pulang.")}
  <div class="ij-form"><label>Rata-rata gaji standar per bulan (¥)<input id="ij-rata" type="number" inputmode="numeric" value="200000" oninput="IJ.nenkin()"></label>
    <label>Lama membayar iuran (bulan)<input id="ij-bulan" type="number" inputmode="numeric" value="36" oninput="IJ.nenkin()"></label>
    ${asumsi("nenkin", "nenkinCap", "nenkinPajak")}</div>
  <div id="ij-out"></div><button class="btn ghost" onclick="IJ.nenkin()">Hitung</button></div>`;

export const INFO_ROUTES = {
  "info-jepang": () => renderHub(),
  "info-gaji": () => { setTimeout(() => window.IJ.gaji(), 0); return renderGaji(); },
  "info-nenkin": () => { setTimeout(() => window.IJ.nenkin(), 0); return renderNenkin(); },
};
