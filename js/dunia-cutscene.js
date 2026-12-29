/* DUNIA — cutscene komik POV orang pertama per aksi (panel dibuat di luar, misalnya oleh Antigravity).
 * Kontrak: assets/dunia/cutscenes/manifest.json = [{ action_id, tempat, judul, panel: ["01.webp", ...], teks: ["...", ...] }]
 * dan gambarnya di assets/dunia/cutscenes/<action_id>/<panel>. action_id = "<id peta>-<jenis aksi>" (daftar: cutscenes/ACTIONS.md).
 * Aksi yang belum punya cutscene berjalan seperti biasa. */

const DIR = "./assets/dunia/cutscenes/";
let daftar = null;   // Map action_id → entri manifest
const muat = () => daftar ? Promise.resolve(daftar) : fetch(DIR + "manifest.json", { cache: "no-cache" })
  .then(r => r.ok ? r.json() : []).catch(() => [])
  .then(l => (daftar = new Map((Array.isArray(l) ? l : []).filter(e => e && /^[\w-]+$/.test(e.action_id) && Array.isArray(e.panel) && e.panel.length).map(e => [e.action_id, e]))));
muat();

/** ada cutscene untuk aksi ini? (false selama manifest belum termuat) */
export const adaCutscene = (id) => !!daftar?.has(id);

/** putar panel berurutan: ketuk = lanjut, tombol Lewati. Selesai → resolve(true); tidak ada → resolve(false) */
export function putarCutscene(id) {
  return muat().then(d => new Promise(selesai => {
    const e = d.get(id); if (!e) return selesai(false);
    const panel = e.panel.filter(f => /^[\w-]+\.(webp|png|jpg)$/.test(f)); if (!panel.length) return selesai(false);
    const el = document.createElement("div"); el.className = "dn-cs"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", e.judul || "Cutscene");
    el.innerHTML = `<div class="dn-cs-p">${panel.map((f, i) => `<img src="${DIR}${id}/${f}" alt="" class="${i ? "" : "on"}" draggable="false">`).join("")}</div>
      <p class="dn-cs-t" aria-live="polite"></p><button type="button" class="btn ghost dn-cs-lewat">Lewati ⏭</button><small class="dn-cs-n"></small>`;
    document.body.appendChild(el);
    let i = 0;
    const img = el.querySelectorAll(".dn-cs-p img"), teks = el.querySelector(".dn-cs-t"), no = el.querySelector(".dn-cs-n");
    const tampil = () => { img.forEach((m, k) => m.classList.toggle("on", k === i)); teks.textContent = e.teks?.[i] || ""; teks.hidden = !teks.textContent; no.textContent = `${i + 1} / ${panel.length} · ketuk untuk lanjut`; };
    const tutup = () => { el.classList.add("hilang"); setTimeout(() => el.remove(), 350); removeEventListener("keydown", kunci); selesai(true); };
    const lanjut = () => { if (++i >= panel.length) tutup(); else tampil(); };
    const kunci = (k) => { if (k.key === "Escape") tutup(); else if (k.key === "Enter" || k.key === " " || k.key === "ArrowRight") { k.preventDefault(); lanjut(); } };
    el.querySelector(".dn-cs-lewat").onclick = (k) => { k.stopPropagation(); tutup(); };
    el.onclick = lanjut; addEventListener("keydown", kunci);
    tampil(); requestAnimationFrame(() => el.classList.add("buka"));
  }));
}
