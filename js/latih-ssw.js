/* LATIH SSW — pelatihan kerja 20 hari per bidang di pulau SSW. Isi tiap bidang: data/latih-ssw/<slug>.json (format: docs/KOORDINASI-DUNIA.md).
 * Satu hari = deretan adegan; hari berikutnya terbuka sesudah hari sebelumnya selesai. Kemajuan disimpan di perangkat. */
import { furi } from "./dunia-label.js?v=20270102c";

export const JUMLAH_HARI = 20;
const K = (slug) => "shirose-latih-" + slug;
export const selesaiHari = (slug) => { try { return +localStorage.getItem(K(slug)) || 0; } catch (e) { return 0; } };
const simpan = (slug, n) => { try { if (n > selesaiHari(slug)) localStorage.setItem(K(slug), n); } catch (e) {} };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ja = (s) => `<span lang="ja">${furi(s)}</span>`;
const ucap = (s) => { try { const u = new SpeechSynthesisUtterance(String(s).replace(/\[[^\]]*\]/g, "")); u.lang = "ja-JP"; u.rate = .92; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} };
const acak = (l) => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const sfx = (n) => window.Musik?.sfx(n);

/* adegan tambahan (mis. mini game 3D): daftarAdegan("nama", (wadah, adegan, lanjut) => {}) */
const ADEGAN = {};
export const daftarAdegan = (t, fn) => { ADEGAN[t] = fn; };

const tombolLanjut = (w, lanjut, teks = "Lanjut →") => { const b = document.createElement("button"); b.type = "button"; b.className = "btn lt-lanjut"; b.textContent = teks; b.onclick = lanjut; w.appendChild(b); };
const suaraTombol = (w) => w.querySelectorAll("[data-ucap]").forEach(b => { b.onclick = () => ucap(b.dataset.ucap); });
const spk = (s) => `<button type="button" class="lt-spk" data-ucap="${esc(s)}" aria-label="Dengarkan">🔊</button>`;

Object.assign(ADEGAN, {
  cerita(w, a, lanjut) {   // { siapa, ikon?, jp, id }
    w.innerHTML = `<div class="lt-ikon">${esc(a.ikon || "👷")}</div><b>${ja(a.siapa || "指導員")}</b><p class="lt-jp">「${ja(a.jp)}」 ${spk(a.jp)}</p><p>${esc(a.id)}</p>`;
    suaraTombol(w); ucap(a.jp); tombolLanjut(w, lanjut);
  },
  alat(w, a, lanjut) {   // { daftar: [[ikon, jp, arti, fungsi]] } — tiap alat diketuk dulu baru boleh lanjut
    const dilihat = new Set();
    w.innerHTML = `<b>Kenali alatnya</b><div class="lt-grid">${a.daftar.map(([g, jp], i) => `<button type="button" data-i="${i}"><i>${esc(g)}</i>${ja(jp)}</button>`).join("")}</div><p class="lt-info" role="status">Ketuk tiap alat.</p>`;
    w.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      const [g, jp, arti, fungsi] = a.daftar[+b.dataset.i]; ucap(jp); b.classList.add("ok"); dilihat.add(b.dataset.i);
      const p = w.querySelector(".lt-info"); p.innerHTML = `${esc(g)} <b>${ja(jp)}</b> = ${esc(arti)}<br>${esc(fungsi)}`;
      if (dilihat.size === a.daftar.length && !w.querySelector(".lt-lanjut")) tombolLanjut(w, lanjut);
    }; });
  },
  aturan(w, a, lanjut) {   // { judul?, daftar: [[jp, id]] }
    w.innerHTML = `<b>${furi(a.judul || "Aturan kerja")}</b><ol class="lt-atur">${a.daftar.map(([jp, id]) => `<li>${ja(jp)} ${spk(jp)}<br><small>${esc(id)}</small></li>`).join("")}</ol>`;
    suaraTombol(w); tombolLanjut(w, lanjut, "はい、わかりました");
  },
  kuis(w, a, lanjut) {   // { tanya, jp?, pilihan: [teks], benar: indeks, jelas? } — salah boleh coba lagi
    w.innerHTML = `${a.jp ? `<p class="lt-jp">「${ja(a.jp)}」 ${spk(a.jp)}</p>` : ""}<b>${furi(a.tanya)}</b><div class="lt-pil">${acak(a.pilihan.map((p, i) => [p, i])).map(([p, i]) => `<button type="button" class="btn ghost" data-i="${i}">${ja(p)}</button>`).join("")}</div><p class="lt-info" role="status"></p>`;
    suaraTombol(w); if (a.jp) ucap(a.jp);
    w.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      if (+b.dataset.i !== a.benar) { b.disabled = true; sfx("salah"); w.querySelector(".lt-info").textContent = "ちがいます。Coba lagi."; return; }
      sfx("benar"); b.classList.add("ok"); w.querySelectorAll("[data-i]").forEach(x => { x.disabled = true; });
      w.querySelector(".lt-info").innerHTML = furi(a.jelas || "Benar!"); tombolLanjut(w, lanjut);
    }; });
  },
  urut(w, a, lanjut) {   // { judul, langkah: [[jp, id]] } — ketuk sesuai urutan yang benar
    let n = 0;
    w.innerHTML = `<b>${furi(a.judul)}</b><p><small>Ketuk sesuai urutan kerja yang benar.</small></p><div class="lt-pil">${acak(a.langkah.map((l, i) => [l, i])).map(([[jp, id], i]) => `<button type="button" class="btn ghost" data-i="${i}">${ja(jp)}<br><small>${esc(id)}</small></button>`).join("")}</div>`;
    w.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      if (+b.dataset.i !== n) { sfx("salah"); b.classList.add("salah"); setTimeout(() => b.classList.remove("salah"), 400); return; }
      sfx("benar"); b.disabled = true; b.classList.add("ok"); ucap(a.langkah[n][0]); if (++n === a.langkah.length) tombolLanjut(w, lanjut);
    }; });
  },
  tahan(w, a, lanjut) {   // { judul, ikon, jp, kali? } — kerja fisik: tahan tombol sampai penuh, diulang beberapa kali
    const kali = a.kali || 3; let n = 0, isi = 0, tekan = false;
    w.innerHTML = `<b>${furi(a.judul)}</b><p class="lt-jp">${ja(a.jp)} ${spk(a.jp)}</p><div class="lt-ikon">${esc(a.ikon)}</div><progress max="100" value="0"></progress><p class="lt-info" role="status">0 / ${kali}</p><button type="button" class="btn lt-tahan">Tahan</button>`;
    suaraTombol(w);
    const b = w.querySelector(".lt-tahan"), bar = w.querySelector("progress");
    const maju = () => { if (n >= kali) return; isi = 0; n++; sfx("benar"); w.querySelector(".lt-info").textContent = n + " / " + kali; if (n === kali) { clearInterval(jam); b.remove(); bar.value = 100; tombolLanjut(w, lanjut); } };
    const jam = setInterval(() => { if (!b.isConnected) return clearInterval(jam); isi = Math.max(0, Math.min(100, isi + (tekan ? 5 : -7))); bar.value = isi; if (isi >= 100) maju(); }, 50);
    b.onpointerdown = (e) => { e.preventDefault(); tekan = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { tekan = false; }; b.oncontextmenu = (e) => e.preventDefault();
    b.onclick = (e) => { if (e.detail === 0) maju(); };   // papan ketik & pembaca layar
  },
});

/* tanpa WebGL 2: adegan "3d-*" jadi langkah "urut" (versi kartu) */
const keUrut = (a) => ({ judul: a.judul, langkah: a.t === "3d-angkat" ? a.benda.map(([jp, id]) => [jp, `${id} → ${a.tujuan[1]}`]) : a.t === "3d-pilah" ? a.benda.map(([jp, id, k]) => [jp, `${id} → ${a.wadah[k][1]}`]) : a.t === "3d-kendali" ? a.periksa || [["前[まえ]へ", "maju"], ["下[さ]げて", "turunkan"], ["上[あ]げて", "naikkan"]] : (a.bagian || a.langkah).map(([jp, id]) => [jp, id]) });
for (const t of ["3d-angkat", "3d-pilah", "3d-pasang", "3d-kendali", "3d-pesawat"]) ADEGAN[t] = (w, a, lanjut) => ADEGAN.urut(w, keUrut(a), lanjut);

const css = () => {
  if (document.getElementById("lt-css")) return;
  document.head.insertAdjacentHTML("beforeend", `<style id="lt-css">
.lt{position:fixed;inset:0;z-index:10000;background:#101935;display:flex;justify-content:center;overflow:auto;padding:12px}
.lt-k{width:min(560px,100%);height:max-content;margin:auto;background:#fff8ea;color:#3b2a14;border:3px solid #8b5a2b;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px}
.lt-atas{display:flex;justify-content:space-between;align-items:center;gap:8px}
.lt-isi{display:flex;flex-direction:column;gap:10px}.lt-isi p{margin:0}
.lt-ikon{font-size:64px;text-align:center;line-height:1.1}.lt-jp{font-size:1.15rem;line-height:2}
.lt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}
.lt-grid button,.lt-hari button{background:#fff;color:#3b2a14;border:2px solid #8b5a2b;border-radius:10px;padding:8px;cursor:pointer}
.lt-grid i{display:block;font-style:normal;font-size:32px}
.lt .ok{background:#d9f2dc!important}.lt .salah{background:#ffd9d9!important}
.lt .btn.ghost{color:#3b2a14;border-color:#8b5a2b}
.lt-pil{display:flex;flex-direction:column;gap:8px}.lt-spk{background:none;border:0;cursor:pointer;font-size:1rem}
.lt-hari{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.lt-hari button:disabled{opacity:.45;cursor:default}
.lt progress{width:100%;height:18px}.lt-tahan{touch-action:none;user-select:none;padding:18px}
</style>`);
};

/** buka pelatihan bidang (slug SSW, mis. "construction") */
export async function bukaLatih(slug, opsi = {}) {
  css(); document.querySelector(".lt")?.remove();
  const el = document.createElement("div"); el.className = "lt"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Pelatihan SSW");
  el.innerHTML = `<div class="lt-k"><div class="lt-atas"><b class="lt-judul">研修 Pelatihan</b><button type="button" class="btn sm ghost lt-tutup">Tutup</button></div><div class="lt-isi" aria-live="polite">Memuat…</div></div>`;
  document.body.appendChild(el);
  const isi = el.querySelector(".lt-isi"), judul = el.querySelector(".lt-judul");
  el.querySelector(".lt-tutup").onclick = () => { try { speechSynthesis.cancel(); } catch (e) {} el.remove(); };
  const D = await fetch(`./data/latih-ssw/${slug}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
  if (!el.isConnected) return;
  if (!D) { isi.textContent = "Pelatihan bidang ini sedang disiapkan."; return; }
  const daftar = () => {
    const s = selesaiHari(slug); judul.textContent = `研修 ${D.nama} · ${s}/${JUMLAH_HARI} hari`;
    isi.innerHTML = `<div class="lt-hari">${Array.from({ length: JUMLAH_HARI }, (_, i) => { const h = D.hari.find(x => x.n === i + 1), buka = h && i <= s; return `<button type="button" data-n="${i + 1}" ${buka ? "" : "disabled"}><b>Hari ${i + 1}${i < s ? " ✓" : ""}</b><br><small>${furi(h?.judul || "Segera hadir")}</small></button>`; }).join("")}</div>`;
    isi.querySelectorAll("[data-n]").forEach(b => { b.onclick = () => main(D.hari.find(x => x.n === +b.dataset.n)); });
  };
  /* selesai satu hari: simpan, hadiah, kembali ke daftar */
  const lulus = (h) => { const baru = h.n > selesaiHari(slug); simpan(slug, h.n); sfx("lulus"); if (baru) window.awardXP?.(20, 10); };
  /* dimainkan di dunia 3D (cutscene + tugas); tanpa WebGL 2 atau gagal dimuat: versi kartu */
  const main = async (h) => {
    let M = null; try { M = await import("./main-mesin.js?v=20270115a"); } catch (e) {}
    if (M?.bisa3D()) {
      try {
        const L = await import("./main-latih.js?v=20270115a"); el.style.display = "none";
        if (await L.mainkanHari(h, D, slug, opsi)) lulus(h);
        el.style.display = ""; if (el.isConnected) daftar(); return;
      } catch (e) { console.warn("latih 3D:", e.message); el.style.display = ""; }
    }
    let i = 0;
    const tampil = () => {
      if (!el.isConnected) return;
      const a = h.adegan[i];
      if (!a) {
        lulus(h);
        isi.innerHTML = `<div class="lt-ikon">🎉</div><b>Hari ${h.n} selesai!</b><p class="lt-jp">${ja("お疲[つか]れ様[さま]でした。")}</p>`; tombolLanjut(isi, daftar, "Kembali ke daftar hari"); return;
      }
      judul.textContent = `Hari ${h.n} · ${i + 1}/${h.adegan.length}`; isi.innerHTML = "";
      const w = document.createElement("div"); w.className = "lt-isi"; isi.appendChild(w); el.scrollTop = 0;
      const maju = () => { i++; tampil(); };
      (ADEGAN[a.t] || ((x) => tombolLanjut(x, maju, "Lewati")))(w, a, maju);
    };
    tampil();
  };
  daftar();
}
