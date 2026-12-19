/* =====================================================================
 * DIALEK 方言 — kata standar vs. enam dialek (kapsul bisa diketuk untuk didengar)
 * Data  : ./data/dialek.json (disusun sendiri) — Hafalan: localStorage `shirose-dialek:{uid}`
 * Route : #dialek
 * ===================================================================== */
const S = () => window.__SHIROSE_STATE || window.state || {};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KEY = () => "shirose-dialek:" + (S().user?.uid || "guest");
const getHafal = () => { try { return JSON.parse(localStorage.getItem(KEY()) || "{}"); } catch (e) { return {}; } };
let DATA = null, pilih = new Set(), cari = "", sembunyiHafal = false;

async function muat() {
  if (DATA) return DATA;
  const r = await fetch("./data/dialek.json");
  if (!r.ok) throw new Error("Data dialek belum tersedia");
  return (DATA = await r.json());
}
// "好いとう（すいとう）" → bagian sebelum kurung kalau ada, supaya suara tidak membaca tanda kurung
const untukSuara = (t) => String(t).replace(/（.*?）/g, "").replace(/\(.*?\)/g, "").split(/\s*\/\s*/)[0].replace(/[〜~]/g, "");
function ucap(t) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(untukSuara(t)); u.lang = "ja-JP"; u.rate = 0.85;
  const v = speechSynthesis.getVoices().find(x => /^ja/i.test(x.lang)); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
function daftar() {
  const hafal = getHafal(), q = cari.trim().toLowerCase();
  const wil = DATA.wilayah.filter(w => !pilih.size || pilih.has(w.id));
  const rows = DATA.kata.filter(k => {
    if (sembunyiHafal && hafal[k.std]) return false;
    if (pilih.size && !wil.some(w => k.d[w.id])) return false;   // hanya kata yang punya bentuk di wilayah terpilih
    return !q || (k.std + k.arti + Object.values(k.d).join("")).toLowerCase().includes(q);
  });
  if (!rows.length) return `<div class="dk-kosong">Tidak ada kata yang cocok.</div>`;
  return rows.map(k => `
    <div class="dk-kartu ${hafal[k.std] ? "hafal" : ""}">
      <div class="dk-top"><div><div class="dk-std jp">${esc(k.std)}</div><div class="dk-arti">${esc(k.arti)} <span class="dk-lv">${esc(k.lv)}</span></div></div>
        <button class="dk-h" onclick="DK.hafal(${JSON.stringify(k.std).replace(/"/g, "&quot;")})">${hafal[k.std] ? "✓ Hafal" : "Hafal?"}</button></div>
      <div class="dk-caps">${wil.map(w => k.d[w.id]
        ? `<button class="dk-cap" onclick="DK.say(${JSON.stringify(k.d[w.id]).replace(/"/g, "&quot;")})"><small>${esc(w.nama)}</small><b class="jp">${esc(k.d[w.id])}</b></button>`
        : `<span class="dk-cap pudar"><small>${esc(w.nama)}</small><b>sama dengan standar</b></span>`).join("")}</div>
    </div>`).join("");
}
function chips() {
  return DATA.wilayah.map(w => `<button class="dk-chip ${pilih.has(w.id) ? "on" : ""}" onclick="DK.wil('${w.id}')">${esc(w.nama)}<small>${esc(w.kota)}</small></button>`).join("");
}
function gambar() { const el = document.getElementById("dk-isi"); if (el) { document.getElementById("dk-chips").innerHTML = chips(); el.innerHTML = daftar(); } }

window.DK = {
  say: ucap,
  wil(id) { pilih.has(id) ? pilih.delete(id) : pilih.add(id); gambar(); },
  cari(v) { cari = v; const el = document.getElementById("dk-isi"); if (el) el.innerHTML = daftar(); },
  sembunyi(v) { sembunyiHafal = !!v; gambar(); },
  hafal(std) { const h = getHafal(); h[std] ? delete h[std] : (h[std] = 1); try { localStorage.setItem(KEY(), JSON.stringify(h)); } catch (e) {} gambar(); },
};

export async function renderDialek() {
  try { await muat(); } catch (e) { return `<div class="dk-wrap"><div class="dk-kosong">${esc(e.message)}</div></div>`; }
  return `<div class="dk-wrap">
    <div class="dk-head"><div class="jp">方言</div><h1>Dialek Jepang</h1>
      <p>Kata standar di atas, bentuk dialeknya di bawah. Ketuk kapsul untuk mendengar (suara standar, jadi logatnya hanya perkiraan).</p></div>
    <div class="dk-chips" id="dk-chips">${chips()}</div>
    <div class="dk-tools"><input type="search" placeholder="Cari kata / arti…" oninput="DK.cari(this.value)">
      <label><input type="checkbox" onchange="DK.sembunyi(this.checked)"> Sembunyikan yang sudah hafal</label></div>
    <div id="dk-isi">${daftar()}</div>
    <p class="dk-note">${esc(DATA.catatan)}</p></div>`;
}
export const DIALEK_ROUTES = {
  dialek: () => renderDialek(),
};
