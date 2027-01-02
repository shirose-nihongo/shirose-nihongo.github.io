/* LATIH SSW — pelatihan kerja 20 hari per bidang di pulau SSW. Isi tiap bidang: data/latih-ssw/<slug>.json (format: docs/KOORDINASI-DUNIA.md).
 * Satu hari = deretan adegan; hari berikutnya terbuka sesudah hari sebelumnya selesai. Kemajuan disimpan di perangkat. */
import { furi } from "./dunia-label.js?v=20270102c";

export const JUMLAH_HARI = 20;
const K = (slug) => "shirose-latih-" + slug;
export const selesaiHari = (slug) => { try { return +localStorage.getItem(K(slug)) || 0; } catch (e) { return 0; } };
const simpan = (slug, n) => { try { if (n > selesaiHari(slug)) localStorage.setItem(K(slug), n); } catch (e) {} };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ja = (s) => `<span lang="ja">${furi(esc(s))}</span>`;
const ucap = (s) => { try { const u = new SpeechSynthesisUtterance(String(s).replace(/\[[^\]]*\]/g, "")); u.lang = "ja-JP"; u.rate = .92; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} };
const acak = (l) => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const sfx = (n) => window.Musik?.sfx(n);

/* adegan tambahan (mis. mini game 3D): daftarAdegan("nama", (wadah, adegan, lanjut) => {}) */
const ADEGAN = {};
export const daftarAdegan = (t, fn) => { ADEGAN[t] = fn; };

const tombolLanjut = (w, lanjut, teks = "Lanjut →") => { const b = document.createElement("button"); b.type = "button"; b.className = "btn lt-lanjut"; b.textContent = teks; b.onclick = lanjut; w.appendChild(b); };
const suaraTombol = (w) => w.querySelectorAll("[data-ucap]").forEach(b => { b.onclick = () => ucap(b.dataset.ucap); });
const spk = (s) => `<button type="button" class="dn-spk" data-ucap="${esc(s)}" aria-label="Dengarkan">🔊</button>`;

Object.assign(ADEGAN, {
  cerita(w, a, lanjut) {   // { siapa, ikon?, jp, id }
    w.innerHTML = `<div class="lt-ikon">${esc(a.ikon || "👷")}</div><b>${ja(a.siapa || "指導員")}</b><p class="dn-jp">「${ja(a.jp)}」 ${spk(a.jp)}</p><p>${esc(a.id)}</p>`;
    suaraTombol(w); ucap(a.jp); tombolLanjut(w, lanjut);
  },
  alat(w, a, lanjut) {   // { daftar: [[ikon, jp, arti, fungsi]] } — tiap alat diketuk dulu baru boleh lanjut
    const dilihat = new Set();
    w.innerHTML = `<b>Kenali alatnya</b><div class="lt-grid">${a.daftar.map(([g, jp], i) => `<button type="button" class="btn ghost dn-pil" data-i="${i}"><i>${esc(g)}</i>${ja(jp)}</button>`).join("")}</div><p class="lt-info" role="status">Ketuk tiap alat.</p>`;
    w.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      const [g, jp, arti, fungsi] = a.daftar[+b.dataset.i]; ucap(jp); b.classList.add("benar"); dilihat.add(b.dataset.i);
      const p = w.querySelector(".lt-info"); p.innerHTML = `${esc(g)} <b>${ja(jp)}</b> = ${esc(arti)}<br>${esc(fungsi)}`;
      if (dilihat.size === a.daftar.length && !w.querySelector(".lt-lanjut")) tombolLanjut(w, lanjut);
    }; });
  },
  aturan(w, a, lanjut) {   // { judul?, daftar: [[jp, id]] }
    w.innerHTML = `<b>${esc(a.judul || "Aturan kerja")}</b><ol class="lt-atur">${a.daftar.map(([jp, id]) => `<li>${ja(jp)} ${spk(jp)}<br><small>${esc(id)}</small></li>`).join("")}</ol>`;
    suaraTombol(w); tombolLanjut(w, lanjut, "はい、わかりました");
  },
  kuis(w, a, lanjut) {   // { tanya, jp?, pilihan: [teks], benar: indeks, jelas? } — salah boleh coba lagi
    w.innerHTML = `${a.jp ? `<p class="dn-jp">「${ja(a.jp)}」 ${spk(a.jp)}</p>` : ""}<b>${esc(a.tanya)}</b><div class="lt-pil">${acak(a.pilihan.map((p, i) => [p, i])).map(([p, i]) => `<button type="button" class="btn ghost" data-i="${i}">${ja(p)}</button>`).join("")}</div><p class="lt-info" role="status"></p>`;
    suaraTombol(w); if (a.jp) ucap(a.jp);
    w.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      if (+b.dataset.i !== a.benar) { b.disabled = true; sfx("salah"); w.querySelector(".lt-info").textContent = "ちがいます。Coba lagi."; return; }
      sfx("benar"); b.classList.add("benar"); w.querySelectorAll("[data-i]").forEach(x => { x.disabled = true; });
      w.querySelector(".lt-info").textContent = a.jelas || "Benar!"; tombolLanjut(w, lanjut);
    }; });
  },
  urut(w, a, lanjut) {   // { judul, langkah: [[jp, id]] } — ketuk sesuai urutan yang benar
    let n = 0;
    w.innerHTML = `<b>${esc(a.judul)}</b><p><small>Ketuk sesuai urutan kerja yang benar.</small></p><div class="lt-pil">${acak(a.langkah.map((l, i) => [l, i])).map(([[jp, id], i]) => `<button type="button" class="btn ghost" data-i="${i}">${ja(jp)}<br><small>${esc(id)}</small></button>`).join("")}</div>`;
    w.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      if (+b.dataset.i !== n) { sfx("salah"); b.classList.add("salah"); setTimeout(() => b.classList.remove("salah"), 400); return; }
      sfx("benar"); b.disabled = true; b.classList.add("benar"); ucap(a.langkah[n][0]); if (++n === a.langkah.length) tombolLanjut(w, lanjut);
    }; });
  },
  tahan(w, a, lanjut) {   // { judul, ikon, jp, kali? } — kerja fisik: tahan tombol sampai penuh, diulang beberapa kali
    const kali = a.kali || 3; let n = 0, isi = 0, tekan = false;
    w.innerHTML = `<b>${esc(a.judul)}</b><p class="dn-jp">${ja(a.jp)} ${spk(a.jp)}</p><div class="lt-ikon">${esc(a.ikon)}</div><progress max="100" value="0"></progress><p class="lt-info" role="status">0 / ${kali}</p><button type="button" class="btn lt-tahan">Tahan</button>`;
    suaraTombol(w);
    const b = w.querySelector(".lt-tahan"), bar = w.querySelector("progress");
    const maju = () => { if (n >= kali) return; isi = 0; n++; sfx("benar"); w.querySelector(".lt-info").textContent = n + " / " + kali; if (n === kali) { clearInterval(jam); b.remove(); bar.value = 100; tombolLanjut(w, lanjut); } };
    const jam = setInterval(() => { if (!b.isConnected) return clearInterval(jam); isi = Math.max(0, Math.min(100, isi + (tekan ? 5 : -7))); bar.value = isi; if (isi >= 100) maju(); }, 50);
    b.onpointerdown = (e) => { e.preventDefault(); tekan = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { tekan = false; }; b.oncontextmenu = (e) => e.preventDefault();
    b.onclick = (e) => { if (e.detail === 0) maju(); };   // papan ketik & pembaca layar
  },
});

const css = () => {
  if (document.getElementById("lt-css")) return;
  document.head.insertAdjacentHTML("beforeend", `<style id="lt-css">
/* tata letak saja: warna, huruf, kotak, dan tombol ikut dialog Dunia (.dn-dlg, .dn-jp, .dn-pil, .dn-spk di css/dunia.css) */
.lt{position:fixed;inset:0;z-index:10000;background:#101935;display:flex;justify-content:center;overflow:auto;padding:12px}
.lt .lt-k{position:static;transform:none;max-height:none;overflow:visible;width:min(560px,100%);height:max-content;margin:auto;display:flex;flex-direction:column;gap:10px}
.lt-atas{display:flex;justify-content:space-between;align-items:center;gap:8px}
.lt-isi{display:flex;flex-direction:column;gap:10px}.lt .lt-isi p{margin:0}
.lt-ikon{font-size:64px;text-align:center;line-height:1.1}.lt .dn-jp{line-height:2}
.lt-grid,.lt-hari{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.lt .dn-dlg .btn.dn-pil i,.lt-grid i{font-size:32px}
.lt-pil{display:flex;flex-direction:column;gap:8px}
.lt .dn-dlg .btn.benar{opacity:1;background:#2e9b5f;border-color:#2e9b5f;color:#fff}.lt .dn-dlg .btn.benar small{color:#fff}.lt .dn-dlg .btn.salah{background:#ffd9d9}
.lt-atur{margin:0;padding-left:22px}.lt rt{color:#5a6083}.lt .btn.benar rt{color:#fff}
.lt progress{width:100%;height:18px}.lt-tahan{touch-action:none;user-select:none}
</style>`);
};

/** buka pelatihan bidang (slug SSW, mis. "construction") */
export async function bukaLatih(slug) {
  css(); document.querySelector(".lt")?.remove();
  const el = document.createElement("div"); el.className = "lt"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Pelatihan SSW");
  el.innerHTML = `<div class="lt-k dn-dlg"><div class="lt-atas"><b class="lt-judul">研修 Pelatihan</b><button type="button" class="btn sm ghost lt-tutup">Tutup</button></div><div class="lt-isi" aria-live="polite">Memuat…</div></div>`;
  document.body.appendChild(el);
  const isi = el.querySelector(".lt-isi"), judul = el.querySelector(".lt-judul");
  el.querySelector(".lt-tutup").onclick = () => { try { speechSynthesis.cancel(); } catch (e) {} el.remove(); };
  const D = await fetch(`./data/latih-ssw/${slug}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
  if (!el.isConnected) return;
  if (!D) { isi.textContent = "Pelatihan bidang ini sedang disiapkan."; return; }
  const daftar = () => {
    const s = selesaiHari(slug); judul.textContent = `研修 ${D.nama} · ${s}/${JUMLAH_HARI} hari`;
    isi.innerHTML = `<div class="lt-hari">${Array.from({ length: JUMLAH_HARI }, (_, i) => { const h = D.hari.find(x => x.n === i + 1), buka = h && i <= s; return `<button type="button" class="btn ghost dn-pil" data-n="${i + 1}" ${buka ? "" : "disabled"}><b>Hari ${i + 1}${i < s ? " ✓" : ""}</b><br><small>${esc(h?.judul || "Segera hadir")}</small></button>`; }).join("")}</div>`;
    isi.querySelectorAll("[data-n]").forEach(b => { b.onclick = () => main(D.hari.find(x => x.n === +b.dataset.n)); });
  };
  const main = (h) => {
    let i = 0;
    const tampil = () => {
      if (!el.isConnected) return;
      const a = h.adegan[i];
      if (!a) {
        const baru = h.n > selesaiHari(slug); simpan(slug, h.n); sfx("lulus"); if (baru) window.awardXP?.(20, 10);
        isi.innerHTML = `<div class="lt-ikon">🎉</div><b>Hari ${h.n} selesai!</b><p class="dn-jp">${ja("お疲[つか]れ様[さま]でした。")}</p>`; tombolLanjut(isi, daftar, "Kembali ke daftar hari"); return;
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
