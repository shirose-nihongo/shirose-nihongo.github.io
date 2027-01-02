/* LATIH SSW — pelatihan kerja 20 hari per bidang di pulau SSW. Isi tiap bidang: data/latih-ssw/<slug>.json (format: docs/KOORDINASI-DUNIA.md).
 * Satu hari = deretan adegan; hari berikutnya terbuka sesudah hari sebelumnya selesai. Kemajuan disimpan di perangkat. */
import { furi } from "./dunia-label.js?v=20270102c";

export const JUMLAH_HARI = 20;
/* tempat tiap bidang di dunia 3D (js/main-latih.js): lapangan di pulaunya (x, y = persen gambar peta) + seragam */
const pulau = (id, baju, lain) => ({ peta: "pulau-" + id, x: 50, y: 70, baju, ...lain });
const proyek = { helm: "#ffd23f", rompi: "#ff8a2a", alat: "palu" }, dapur = { helm: "#ffffff", kerudung: true, alat: "lap" };
export const TEMPAT = {
  construction: pulau("konstruksi", "hoodie_biru", proyek),
  agriculture: pulau("pertanian", "hoodie_hijau", { helm: "#d9b36a", caping: true, alat: "sekop" }),
  "aviation-gh": { peta: "haneda", x: 15, y: 70, baju: "kaos_kuning", helm: "#ff8a2a", rompi: "#ff8a2a", alat: "palu" },
  "food-manufacturing": pulau("makanan", "kemeja_putih", dapur),
  "food-service": pulau("restoran", "kemeja_putih", dapur),
  "linen-supply": pulau("linen", "kemeja_putih", dapur),
  kaigo: pulau("kaigo", "kemeja_putih", { alat: "lap" }),
  accommodation: pulau("akomodasi", "kemeja_putih", { alat: "sapu" }),
  "building-cleaning": pulau("kebersihan", "hoodie_hijau", { alat: "sapu" }),
  livestock: pulau("peternakan", "hoodie_hijau", { helm: "#d9b36a", caping: true, alat: "sekop" }),
  "auto-maintenance": pulau("mobil", "hoodie_biru", { helm: "#2c5aa0", alat: "palu" }),
  "auto-transport": pulau("angkutan", "hoodie_biru", { ...proyek, helm: "#ffffff", alat: "lap" }),
  "jaim-machine-metal": pulau("industri", "hoodie_biru", { ...proyek, rompi: null }),
  logistics: pulau("logistik", "hoodie_biru", { ...proyek, helm: "#ffffff" }),
  "railway-track": pulau("kereta", "hoodie_biru", proyek),
  recycling: pulau("daurulang", "hoodie_hijau", { ...proyek, alat: "sekop" }),
  shipbuilding: pulau("perkapalan", "hoodie_biru", proyek),
};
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

/* Tampilan = balon ngobrol NPC di Dunia (.dn-ngobrol #dn-dlg-isi): nama = <b>, Jepang = <p class="dn-jp">, arti = <p class="dn-arti">, pilihan = .dn-jwb. Gayanya ada di css/dunia.css. */
const tombolLanjut = (w, lanjut, teks = "Lanjut →") => { const b = document.createElement("button"); b.type = "button"; b.className = "btn lt-lanjut"; b.textContent = teks; b.onclick = lanjut; w.appendChild(b); };
const suaraTombol = (w) => w.querySelectorAll("[data-ucap]").forEach(b => { b.onclick = () => ucap(b.dataset.ucap); });
const spk = (s) => `<button type="button" class="dn-spk" data-ucap="${esc(s)}" aria-label="Dengarkan">🔊</button>`;
const balon = (jp, id) => `<p class="dn-jp">「${ja(jp)}」 ${spk(jp)}</p>${id ? `<p class="dn-arti">${esc(id)}</p>` : ""}`;
const centang = (b) => { if (!b.dataset.ok) { b.dataset.ok = 1; b.insertAdjacentText("afterbegin", "✓ "); } };
const salah = (b) => { sfx("salah"); b.disabled = true; setTimeout(() => { b.disabled = false; }, 500); };

Object.assign(ADEGAN, {
  cerita(w, a, lanjut) {   // { siapa, ikon?, jp, id }
    w.innerHTML = `<b>${ja(a.siapa || "指導員")}</b><div class="lt-ikon">${esc(a.ikon || "👷")}</div>${balon(a.jp, a.id)}`;
    suaraTombol(w); ucap(a.jp); tombolLanjut(w, lanjut);
  },
  alat(w, a, lanjut) {   // { daftar: [[ikon, jp, arti, fungsi]] } — tiap alat diketuk dulu baru boleh lanjut
    const dilihat = new Set();
    w.innerHTML = `<b>Kenali alatnya</b><div class="dn-jwb lt-grid">${a.daftar.map(([g, jp], i) => `<button type="button" class="btn" data-i="${i}"><i>${esc(g)}</i>${ja(jp)}</button>`).join("")}</div><p class="lt-info" role="status">Ketuk tiap alat.</p><p class="dn-arti" hidden></p>`;
    const p = w.querySelector(".lt-info"), d = w.querySelector(".dn-arti");
    w.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      const [g, jp, arti, fungsi] = a.daftar[+b.dataset.i]; ucap(jp); centang(b); dilihat.add(b.dataset.i);
      p.innerHTML = `${esc(g)} <span class="dn-jp">${ja(jp)}</span>`; d.innerHTML = `<b>${esc(arti)}</b><br>${esc(fungsi)}`; d.hidden = false;
      if (dilihat.size === a.daftar.length && !w.querySelector(".lt-lanjut")) tombolLanjut(w, lanjut);
    }; });
  },
  aturan(w, a, lanjut) {   // { judul?, daftar: [[jp, id]] }
    w.innerHTML = `<b>${furi(a.judul || "Aturan kerja")}</b>${a.daftar.map(([jp, id]) => balon(jp, id)).join("")}`;
    suaraTombol(w); tombolLanjut(w, lanjut, "はい、わかりました");
  },
  kuis(w, a, lanjut) {   // { tanya, jp?, pilihan: [teks], benar: indeks, jelas? } — salah boleh coba lagi
    w.innerHTML = `<b>Kuis</b>${a.jp ? balon(a.jp) : ""}<p>${furi(a.tanya)}</p><div class="dn-jwb">${acak(a.pilihan.map((p, i) => [p, i])).map(([p, i]) => `<button type="button" class="btn" data-i="${i}">${ja(p)}</button>`).join("")}</div><p class="lt-info" role="status" hidden></p>`;
    suaraTombol(w); if (a.jp) ucap(a.jp);
    const info = w.querySelector(".lt-info");
    w.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      info.hidden = false;
      if (+b.dataset.i !== a.benar) { b.disabled = true; sfx("salah"); info.textContent = "ちがいます。Coba lagi."; return; }
      if (b.dataset.ok) return;
      sfx("benar"); centang(b); w.querySelectorAll("[data-i]").forEach(x => { if (x !== b) x.disabled = true; });
      info.innerHTML = furi(a.jelas || "Benar!"); tombolLanjut(w, lanjut);
    }; });
  },
  urut(w, a, lanjut) {   // { judul, langkah: [[jp, id]] } — ketuk sesuai urutan yang benar
    let n = 0;
    w.innerHTML = `<b>${furi(a.judul)}</b><p>Ketuk sesuai urutan kerja yang benar.</p><div class="dn-jwb">${acak(a.langkah.map((l, i) => [l, i])).map(([[jp, id], i]) => `<button type="button" class="btn" data-i="${i}">${ja(jp)}<small>${esc(id)}</small></button>`).join("")}</div>`;
    w.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => {
      if (b.dataset.ok) return;
      if (+b.dataset.i !== n) return salah(b);
      sfx("benar"); centang(b); ucap(a.langkah[n][0]); if (++n === a.langkah.length) tombolLanjut(w, lanjut);
    }; });
  },
  tahan(w, a, lanjut) {   // { judul, ikon, jp, kali? } — kerja fisik: tahan tombol sampai penuh, diulang beberapa kali
    const kali = a.kali || 3; let n = 0, isi = 0, tekan = false;
    w.innerHTML = `<b>${furi(a.judul)}</b>${balon(a.jp)}<div class="lt-ikon">${esc(a.ikon)}</div><progress max="100" value="0"></progress><p class="lt-info" role="status">0 / ${kali}</p><button type="button" class="btn lt-tahan">Tahan</button>`;
    suaraTombol(w);
    const b = w.querySelector(".lt-tahan"), bar = w.querySelector("progress"), info = w.querySelector(".lt-info");
    const maju = () => { if (n >= kali) return; isi = 0; n++; sfx("benar"); info.textContent = n + " / " + kali; if (n === kali) { clearInterval(jam); b.remove(); bar.value = 100; tombolLanjut(w, lanjut); } };
    const jam = setInterval(() => { if (!b.isConnected) return clearInterval(jam); isi = Math.max(0, Math.min(100, isi + (tekan ? 5 : -7))); bar.value = isi; if (isi >= 100) maju(); }, 50);
    b.onpointerdown = (e) => { e.preventDefault(); tekan = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { tekan = false; }; b.oncontextmenu = (e) => e.preventDefault();
    b.onclick = (e) => { if (e.detail === 0) maju(); };   // papan ketik & pembaca layar
  },
});

/* tanpa WebGL 2: adegan "3d-*" jadi langkah "urut" (versi kartu) */
const keUrut = (a) => ({ judul: a.judul, langkah: a.langkah ? a.langkah.map(([jp, id]) => [jp, id]) : a.t === "3d-angkat" ? a.benda.map(([jp, id]) => [jp, `${id} → ${a.tujuan[1]}`]) : a.t === "3d-pilah" ? a.benda.map(([jp, id, k]) => [jp, `${id} → ${a.wadah[k][1]}`]) : a.t === "3d-kendali" ? a.periksa || [["前[まえ]へ", "maju"], ["下[さ]げて", "turunkan"], ["上[あ]げて", "naikkan"]] : (a.bagian || []).map(([jp, id]) => [jp, id]) });
for (const t of ["3d-angkat", "3d-pilah", "3d-pasang", "3d-kendali", "3d-pesawat"]) ADEGAN[t] = (w, a, lanjut) => ADEGAN.urut(w, keUrut(a), lanjut);

const css = () => {
  if (document.getElementById("lt-css")) return;
  document.head.insertAdjacentHTML("beforeend", `<style id="lt-css">
/* tata letak saja; kotak, warna, huruf, balon, dan tombol ikut css/dunia.css */
#dn-dlg.lt-dlg{max-height:76%}
.lt-atas{display:flex;justify-content:flex-end}
.lt-isi>.lt-lanjut,.lt-isi>.lt-tahan{display:block;width:100%;margin-top:12px}
.lt-ikon{font-size:44px;text-align:center;line-height:1.1}
.lt-isi .lt-grid,.lt-hari{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin:10px 0}
.lt-grid i{display:block;font-style:normal;font-size:32px;text-align:center}
.lt-isi progress{width:100%;height:18px}.lt-tahan{touch-action:none;user-select:none}
</style>`);
};

/** buka pelatihan bidang (slug SSW, mis. "construction"): dialog Dunia biasa, seperti ngobrol dengan NPC di pulau itu.
 * opsi: { kar, hemat, sinema } — sinema = pemutar cutscene 3D untuk adegan cerita (js/sinema-latih.js) */
export async function bukaLatih(slug, opsi = {}) {
  const root = document.getElementById("dn-root"); if (!root) return;
  css(); window.DN?.tutupDlg?.();
  const D = await fetch(`./data/latih-ssw/${slug}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
  if (!root.isConnected) return;
  let el, isi, judul;
  const tutup = () => { try { speechSynthesis.cancel(); } catch (e) {} window.DN?.tutupDlg?.(); el.remove(); root.classList.remove("dn-hadap"); };
  const buka = () => {
    window.DN?.tutupDlg?.();
    root.insertAdjacentHTML("beforeend", `<div class="dn-dlg dn-ngobrol lt-dlg" id="dn-dlg" role="dialog" aria-label="Pelatihan SSW"><div class="lt-atas"><button type="button" class="btn ghost lt-tutup" title="Tutup pelatihan">✕ <span class="lt-judul">研修 Pelatihan</span></button></div><div class="lt-isi" id="dn-dlg-isi" aria-live="polite"></div></div>`);
    el = root.querySelector("#dn-dlg"); isi = el.querySelector(".lt-isi"); judul = el.querySelector(".lt-judul");
    el.querySelector(".lt-tutup").onclick = tutup; root.classList.add("dn-hadap");   // HUD peta disembunyikan seperti saat ngobrol dengan NPC
  };
  buka();
  if (!D) { isi.innerHTML = "<p>Pelatihan bidang ini sedang disiapkan.</p>"; return; }
  const daftar = () => {
    const s = selesaiHari(slug); judul.textContent = `研修 ${D.nama} · ${s}/${JUMLAH_HARI} hari`;
    isi.innerHTML = `<b>Pilih hari</b><div class="lt-hari">${Array.from({ length: JUMLAH_HARI }, (_, i) => { const h = D.hari.find(x => x.n === i + 1), buka = h && i <= s; return `<button type="button" class="btn ghost" data-n="${i + 1}" ${buka ? "" : "disabled"}><b>Hari ${i + 1}${i < s ? " ✓" : ""}</b><br><small>${furi(h?.judul || "Segera hadir")}</small></button>`; }).join("")}</div>`;
    isi.querySelectorAll("[data-n]").forEach(b => { b.onclick = () => main(D.hari.find(x => x.n === +b.dataset.n)); });
  };
  /* selesai satu hari: simpan, hadiah, kembali ke daftar */
  const lulus = (h) => { const baru = h.n > selesaiHari(slug); simpan(slug, h.n); sfx("lulus"); if (baru) window.awardXP?.(20, 10); };
  /* dimainkan di dunia 3D (cutscene + tugas); tanpa WebGL 2 atau gagal dimuat: versi kartu */
  const main = async (h) => {
    let M = null; try { M = await import("./main-mesin.js?v=20270116b"); } catch (e) {}
    if (TEMPAT[slug] && M?.bisa3D()) {
      try {
        const L = await import("./main-latih.js?v=20270117a"); el.style.display = "none";
        if (await L.mainkanHari(h, D, slug, { ...opsi, tempat: TEMPAT[slug] })) lulus(h);
        el.style.display = ""; if (el.isConnected) daftar(); return;
      } catch (e) { console.warn("latih 3D:", e.message); el.style.display = ""; }
    }
    let i = 0;
    const tampil = () => {
      if (!el.isConnected) return;
      const a = h.adegan[i];
      if (!a) {
        lulus(h);
        isi.innerHTML = `<b>Hari ${h.n} selesai!</b><div class="lt-ikon">🎉</div><p class="dn-jp">${ja("お疲[つか]れ様[さま]でした。")}</p>`; tombolLanjut(isi, daftar, "Kembali ke daftar hari"); return;
      }
      judul.textContent = `Hari ${h.n} · ${i + 1}/${h.adegan.length}`; isi.innerHTML = ""; el.scrollTop = 0;
      const maju = () => { i++; tampil(); };
      // sesudah mengenal alat: praktik di game シゴト pulau itu (atasan minta barang, pemain mengambilkan), lalu kembali ke pelatihan
      const lanjut = a.t !== "alat" || !window.DN?.kerjaLatih ? maju : () => {
        const pulang = () => { if (!root.isConnected) return; buka(); maju(); };
        if (!window.DN.kerjaLatih(a.daftar, pulang)) maju();
      };
      const kartu = ADEGAN[a.t] || (a.t.startsWith("3d-") && a.langkah ? (w, x, l) => ADEGAN.urut(w, keUrut(x), l) : (w) => tombolLanjut(w, maju, "Lewati"));
      kartu(isi, a, lanjut);
      if (a.t === "cerita") opsi.sinema?.(a, { slug, kotak: el, pembuka: i === 0, lanjut: () => { if (el.isConnected) maju(); } });
    };
    tampil();
  };
  daftar();
}
