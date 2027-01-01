/* =====================================================================
 * KAMUS 辞書 — halaman cari kosakata (#kamus)
 * Mesin : js/kamus-cari.js — Data: data/kamus/ (Jitendex JP-ID, CC BY-SA 4.0)
 * ===================================================================== */
import { buatMesin } from "./kamus-cari.js?v=20261231a";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const V = "20261231a";   // naikkan bila data/kamus dibangun ulang

async function ambil(p) {
  if (p === "meta") {
    const r = await fetch(`./data/kamus/meta.json?v=${V}`);
    if (!r.ok) throw new Error("Data kamus belum tersedia");
    return r.json();
  }
  if (!window.DecompressionStream) throw new Error("Browser ini terlalu lama untuk membuka kamus. Perbarui browser dulu.");
  const r = await fetch(`./data/kamus/${p}.json.gz?v=${V}`);
  if (!r.ok) throw new Error("Gagal mengunduh data kamus");
  let buf = new Uint8Array(await r.arrayBuffer());
  // sebagian server sudah membuka gzip sendiri; cek 2 byte penanda gzip
  if (buf[0] === 0x1f && buf[1] === 0x8b) buf = new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip")));
  else buf = new Response(buf);
  return buf.json();
}
const mesin = buatMesin(ambil);
let terakhir = "", urutan = 0, timer = 0;

function ucap(t) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = "ja-JP"; u.rate = 0.85;
  const v = speechSynthesis.getVoices().find(x => /^ja/i.test(x.lang)); if (v) u.voice = v;
  speechSynthesis.speak(u);
}

const kartu = (x) => `
  <div class="km-kartu" data-id="${x.id}">
    <button class="km-kepala" aria-expanded="false" onclick="KM.buka(this)">
      <span class="km-kata jp">${esc(x.f)}</span>
      ${x.r !== x.f ? `<span class="km-baca jp">${esc(x.r)}</span>` : ""}
      ${x.umum ? `<span class="km-umum">umum</span>` : ""}
      <span class="km-arti">${esc(x.arti)}</span>
      ${x.dari ? `<span class="km-dari">dari bentuk kamus <b class="jp">${esc(x.dari)}</b></span>` : ""}
    </button>
    <div class="km-rinci" hidden></div>
  </div>`;

function rinciHtml(e) {
  return `
    <div class="km-baris">
      <button class="km-suara" data-t="${esc(e.r[0])}" onclick="KM.ucap(this.dataset.t)">🔊 Dengar</button>
      <span class="jp">${e.r.map(esc).join("・")}</span>
    </div>
    ${e.p?.length ? `<div class="km-kelas">${e.p.map(p => `<span>${esc(p)}</span>`).join("")}</div>` : ""}
    <ol class="km-makna">${e.s.map(([g, cat]) => `<li>${esc(g.join(", "))}${cat ? `<small>${esc(cat)}</small>` : ""}</li>`).join("")}</ol>
    ${e.k ? `<p class="km-konsep">${esc(e.k)}</p>` : ""}
    ${(e.c || []).map(([j, i]) => `<div class="km-contoh"><div class="jp">${esc(j)}</div><div>${esc(i)}</div></div>`).join("")}
    ${e.f.length > 1 ? `<div class="km-lain">Tulisan lain: <span class="jp">${e.f.slice(1).map(esc).join("、")}</span></div>` : ""}`;
}

async function jalankan(q) {
  terakhir = q;
  const no = ++urutan;
  const el = document.getElementById("km-isi");
  if (!el) return;
  if (!q.trim()) { el.innerHTML = `<div class="km-kosong">Ketik kata Jepang, romaji, atau arti bahasa Indonesia.<br>Contoh: <span class="jp">掃除</span> · <span class="jp">たべました</span> · benkyou · bersih</div>`; return; }
  const sudahAda = el.querySelector(".km-kartu");
  if (!sudahAda) el.innerHTML = `<div class="km-kosong">Mencari…</div>`;
  try {
    const grup = await mesin.cari(q);
    if (no !== urutan || !el.isConnected) return;
    el.innerHTML = grup.length
      ? grup.map(g => `<h2 class="km-judul">${esc(g.judul)}</h2>${g.hasil.map(kartu).join("")}`).join("")
      : `<div class="km-kosong">Tidak ketemu. Coba bentuk kamus (contoh: <span class="jp">食べる</span>) atau kata yang lebih pendek.</div>`;
  } catch (e) {
    if (no === urutan) el.innerHTML = `<div class="km-kosong">${esc(e.message)}. Periksa internet lalu ketik lagi.</div>`;
  }
}

window.KM = {
  ketik(v) { clearTimeout(timer); timer = setTimeout(() => jalankan(v), 220); },
  cariSekarang(v) { clearTimeout(timer); jalankan(v); },
  ucap,
  async buka(btn) {
    const box = btn.nextElementSibling;
    const buka = box.hidden;
    box.hidden = !buka; btn.setAttribute("aria-expanded", String(buka));
    if (!buka || box.dataset.isi) return;
    box.innerHTML = "Memuat…";
    try {
      box.innerHTML = rinciHtml(await mesin.rinci(+btn.parentElement.dataset.id));
      box.dataset.isi = "1";
    } catch (e) { box.innerHTML = esc(e.message); }
  },
};

export async function renderKamus(params) {
  if (!document.querySelector('link[data-km]')) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "./css/kamus.css?v=20261231a"; l.dataset.km = "1";
    await new Promise(ok => { l.onload = l.onerror = ok; document.head.appendChild(l); });
  }
  const awal = params?.[0] ? decodeURIComponent(params[0]) : terakhir;
  setTimeout(() => { jalankan(awal); const i = document.getElementById("km-q"); if (i && !("ontouchstart" in window)) i.focus(); }, 0);
  return `<div class="km-wrap">
    <div class="km-head"><div class="jp">辞書</div><h1>Kamus</h1><p>Jepang ⇄ Indonesia</p></div>
    <form class="km-form" role="search" onsubmit="event.preventDefault(); KM.cariSekarang(this.q.value); this.q.blur();">
      <input id="km-q" name="q" type="search" value="${esc(awal)}" placeholder="Cari kosakata…" aria-label="Cari kosakata"
        autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" oninput="KM.ketik(this.value)">
    </form>
    <div id="km-isi" aria-live="polite"></div>
    <p class="km-sumber">Sumber: <a href="https://github.com/philiaspaceai/jitendex-jp-id" target="_blank" rel="noopener">Jitendex JP-ID</a>,
      berdasarkan <a href="https://jitendex.org" target="_blank" rel="noopener">Jitendex</a> © Stephen Kraus dan data JMdict © EDRDG.
      Contoh kalimat dari Tatoeba (CC BY 2.0 FR). Lisensi <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.id" target="_blank" rel="noopener">CC BY-SA 4.0</a>.
      Arti Indonesia disusun proyek Jitendex JP-ID, jadi bisa saja ada yang keliru.</p>
  </div>`;
}
export const KAMUS_ROUTES = {
  kamus: (p) => renderKamus(p),
};
