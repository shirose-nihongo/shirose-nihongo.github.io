/* Efek senjata untuk Dunia & duel: dari id senjata yang dipakai → jenis gerak (jalan + serang), warna, dan tingkat kemewahan (0–5).
 * Senjata mahal = tebasan/ledakan berwarna sendiri dan berlapis; senjata biasa = efek polos. */
const T = (tipe, w, w2, tier) => ({ tipe, w, w2, tier });
const DAFTAR = {   // id tanpa prefix hh_
  katana: T("tebas", "#e2e8f0", "#94a3b8", 0), pedang_kayu: T("tebas", "#d6b98c", "#8b6b3d", 0), pensil_raksasa: T("tusuk", "#fde047", "#f59e0b", 0), payung: T("tusuk", "#fca5a5", "#dc2626", 0), bunga: T("sihir", "#fbcfe8", "#ec4899", 0), kipas: T("tebas", "#fef3c7", "#f59e0b", 0),
  kunai: T("tembak", "#cbd5e1", "#64748b", 1), shuriken: T("tembak", "#e2e8f0", "#475569", 1), busur: T("tembak", "#bbf7d0", "#16a34a", 1), tongkat_sihir: T("sihir", "#c4b5fd", "#7c3aed", 1), lentera: T("sihir", "#fed7aa", "#f97316", 1),
  yari: T("tusuk", "#bfdbfe", "#2563eb", 2), kapak: T("hantam", "#bfdbfe", "#1d4ed8", 2), palu: T("hantam", "#93c5fd", "#1e40af", 2), perisai: T("hantam", "#bfdbfe", "#3b82f6", 2), gitar: T("sihir", "#93c5fd", "#6366f1", 2),
  pedang_api: T("tebas", "#fdba74", "#ef4444", 3), pedang_es: T("tebas", "#bae6fd", "#38bdf8", 3), pedang_petir: T("tebas", "#fef08a", "#eab308", 3), sabit: T("tebas", "#ddd6fe", "#7c3aed", 3), tongkat_es: T("sihir", "#a5f3fc", "#06b6d4", 3),
  trisula: T("tusuk", "#67e8f9", "#0e7490", 4), pedang_naga: T("tebas", "#fde68a", "#f59e0b", 4), sabit_api: T("tebas", "#fb923c", "#b91c1c", 4),
  excalibur: T("tebas", "#fffbeb", "#fbbf24", 5), tongkat_galaxy: T("sihir", "#f0abfc", "#6366f1", 5),
};
const TIPE_WA = { sword: "tebas", katana: "tebas", hammer: "hantam", grimoire_held: "sihir", grimoire_float: "sihir" };
const RAR = { common: [0, "#e2e8f0", "#94a3b8"], uncommon: [1, "#bbf7d0", "#34d399"], rare: [2, "#bfdbfe", "#60a5fa"], epic: [3, "#ddd6fe", "#a78bfa"], legendary: [4, "#fde68a", "#fbbf24"], mythic: [5, "#fecdd3", "#fb7185"] };
const KOSONG = T("kosong", "#fef3c7", "#f59e0b", 0);

/** id senjata di slot handheld karakter → {tipe, w, w2, tier}; tanpa senjata = tangan kosong */
export function senjataFx(id) {
  if (!id || id === "none") return KOSONG;
  const m = /^wa_(\w+?)_(common|uncommon|rare|epic|legendary|mythic)$/.exec(id);
  if (m) { const [t, w, w2] = RAR[m[2]]; return T(TIPE_WA[m[1]] || "tebas", w, w2, t); }
  return DAFTAR[String(id).replace(/^hh_/, "")] || T("tebas", "#e2e8f0", "#94a3b8", 1);
}
/** gaya jalan dari jenis senjata (kelas CSS k-…) */
export const gayaJalan = (f) => ({ tebas: "k-pedang", tusuk: "k-tombak", hantam: "k-berat", sihir: "k-sihir", tembak: "k-lincah", kosong: "k-kosong" }[f.tipe] || "k-kosong");
/** HTML efek serangan (ditaruh di .du-fx pada sisi target) */
export function htmlSerang(f, sisi) {
  const n = 1 + Math.min(3, Math.floor(f.tier / 2)), gaya = `--w:${f.w};--w2:${f.w2};--n:${n}`;
  const bunga = Array.from({ length: 4 + f.tier * 3 }, (_, i) => `<i style="--a:${Math.round(i * 360 / (4 + f.tier * 3))}deg;--d:${(i % 3) * 40}ms"></i>`).join("");
  return `<span class="fx fx-${f.tipe} ${sisi}" style="${gaya}">${Array.from({ length: n }, (_, i) => `<b style="--k:${i}"></b>`).join("")}${bunga}</span>`;
}
