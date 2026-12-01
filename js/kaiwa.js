/* =====================================================================
 * KAIWA 会話 — percakapan umum sehari-hari (di luar tema SSW)
 * ---------------------------------------------------------------------
 * Berdiri sendiri, tanpa pilih level. Satu adegan = foto (atas) + kosakata terkait + 1 contoh percakapan.
 * Data   : ./data/kaiwa/kaiwa.json  — dibangun tools/kaiwa/build.py dari tools/kaiwa/src/s*.json
 * Foto   : ./data/jft/gambar/jft-<id>.webp (set c & h buatan Gemini; set g/p/b = tema SSW, tidak dipakai di sini)
 * Route  : #kaiwa, #kaiwa-lihat/{id}
 * Global : window.KW (dipakai onclick di HTML)
 * Furigana memakai tanda 漢字[かんじ] seperti modul lain.
 * ===================================================================== */

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rb = (s) => esc(s).replace(/([一-鿿々]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>").replace(/\[([^\]]+)\]/g, "");
/** teks untuk suara: kanji[yomi] → yomi */
const bacaan = (s) => String(s).replace(/[一-鿿々]+\[([^\]]+)\]/g, "$1").replace(/\[[^\]]+\]/g, "");
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};

const TEMA = {
  kantor: ["💼", "Kantor"], belanja: ["🛍️", "Belanja"], restoran: ["🍜", "Restoran"], kafe: ["☕", "Kafe"], salon: ["✂️", "Salon"],
  stasiun: ["🚉", "Stasiun"], kereta: ["🚃", "Kereta"], bus: ["🚌", "Bus"], taksi: ["🚕", "Taksi"], jalan: ["🚶", "Di jalan"], hujan: ["☔", "Hujan"],
  rumah: ["🏠", "Rumah"], tetangga: ["🏘️", "Tetangga"], rumahsakit: ["🏥", "Kesehatan"], darurat: ["🚨", "Darurat"],
  "kantor-pemerintah": ["🏛️", "Kantor pemerintah"], "kantor-pos": ["📮", "Kantor pos"], bank: ["🏦", "Bank"], perpustakaan: ["📚", "Perpustakaan"], sekolah: ["🏫", "Sekolah"],
  teman: ["🤝", "Teman"], perayaan: ["🎁", "Perayaan"], taman: ["🌸", "Taman"], wisata: ["🎨", "Wisata"], hotel: ["🏨", "Hotel"],
};
const GRUP = [
  ["semua", "Semua", null],
  ["kantor", "💼 Kantor", ["kantor"]],
  ["belanja", "🛍️ Belanja & makan", ["belanja", "restoran", "kafe", "salon"]],
  ["jalan", "🚉 Transportasi & jalan", ["stasiun", "kereta", "bus", "taksi", "jalan", "hujan"]],
  ["rumah", "🏠 Rumah & tetangga", ["rumah", "tetangga"]],
  ["sehat", "🏥 Kesehatan & darurat", ["rumahsakit", "darurat"]],
  ["urusan", "🏛️ Urusan resmi", ["kantor-pemerintah", "kantor-pos", "bank", "perpustakaan", "sekolah"]],
  ["sosial", "🎉 Pergaulan & wisata", ["teman", "perayaan", "taman", "wisata", "hotel"]],
];
const temaLabel = (t) => { const [e, n] = TEMA[t] || ["💬", t]; return `${e} ${n}`; };
const foto = (id) => `./data/jft/gambar/jft-${id}.webp`;

let DATA = null, BY = null;
async function load() {
  if (DATA) return DATA;
  const r = await fetch("./data/kaiwa/kaiwa.json");
  if (!r.ok) throw new Error("Data Kaiwa belum tersedia (data/kaiwa/kaiwa.json)");
  DATA = await r.json();
  BY = new Map(DATA.scenes.map(s => [s.id, s]));
  return DATA;
}

let grup = "semua", q = "";
const norm = (s) => String(s || "").toLowerCase().replace(/\[[^\]]*\]/g, "");
function daftar() {
  const g = GRUP.find(x => x[0] === grup);
  const kunci = norm(q).trim();
  return DATA.scenes.filter(s => {
    if (g && g[2] && !g[2].includes(s.tema)) return false;
    if (!kunci) return true;
    const gudang = norm(s.judul) + " " + s.vocab.map(v => norm(v[0]) + " " + norm(v[1])).join(" ") + " " + norm(temaLabel(s.tema));
    return gudang.includes(kunci);
  });
}
function kartu(s) {
  return `<a class="kw-card" onclick="route('kaiwa-lihat/${s.id}')">
    <div class="kw-thumb"><img src="${foto(s.id)}" alt="${esc(s.judul)}" loading="lazy" decoding="async"/></div>
    <div class="kw-card-b"><span class="kw-tag">${esc(temaLabel(s.tema))}</span><h3>${esc(s.judul)}</h3><p>${s.vocab.length} kosakata · ${s.dialog.length} baris percakapan</p></div>
  </a>`;
}
function isiDaftar() {
  const l = daftar();
  return l.length ? l.map(kartu).join("") : `<div class="kw-empty">Tidak ada adegan yang cocok. Coba kata kunci lain.</div>`;
}

export async function renderKaiwaHub() {
  try { await load(); } catch (e) { return `<div class="kw-wrap"><div class="kw-empty">${esc(e.message)}</div></div>`; }
  const chips = GRUP.map(([k, n]) => `<button class="kw-chip${k === grup ? " on" : ""}" onclick="KW.grup('${k}')">${n}</button>`).join("");
  return `
  <div class="kw-wrap">
    <div class="kw-head">
      <div class="jp">会話・かいわ</div>
      <h1>Kaiwa · Percakapan Sehari-hari</h1>
      <p>Belajar percakapan umum lewat gambar: lihat situasinya, pelajari kosakata yang berkaitan, lalu baca dan dengarkan contoh percakapannya. Di luar tema SSW.</p>
    </div>
    <div class="kw-tools">
      <input class="kw-search" type="search" id="kw-q" placeholder="Cari adegan atau kosakata…" value="${esc(q)}" oninput="KW.cari(this.value)"/>
      <div class="kw-chips">${chips}</div>
      <div class="kw-count" id="kw-count">${daftar().length} adegan</div>
    </div>
    <div class="kw-grid" id="kw-grid">${isiDaftar()}</div>
  </div>`;
}

let panel = { furi: LS.get("shirose-kaiwa-furi", true), id: LS.get("shirose-kaiwa-id", true) };

export async function renderKaiwaLihat([id]) {
  try { await load(); } catch (e) { return `<div class="kw-wrap"><div class="kw-empty">${esc(e.message)}</div></div>`; }
  const s = BY.get(id);
  if (!s) return `<div class="kw-wrap"><div class="kw-crumbs"><a onclick="route('kaiwa')">‹ Kaiwa</a></div><div class="kw-empty">Adegan tidak ditemukan.</div></div>`;
  const urut = DATA.scenes, i = urut.findIndex(x => x.id === id);
  const prev = urut[i - 1], next = urut[i + 1];
  const vocab = s.vocab.map(([k, a], n) => `<button class="kw-v" onclick="KW.sayV('${id}',${n})"><span class="kw-vk">${rb(k)}</span><span class="kw-va">${esc(a)}</span><span class="kw-spk">🔊</span></button>`).join("");
  const dlg = s.dialog.map(([w, jp, idn], n) => `<div class="kw-line ${n % 2 ? "r" : "l"}">
      <div class="kw-who">${esc(w)}</div>
      <div class="kw-bub"><div class="kw-jp">${rb(jp)}</div><div class="kw-id">${esc(idn)}</div></div>
      <button class="kw-say" aria-label="Dengarkan" onclick="KW.sayD('${id}',${n})">🔊</button>
    </div>`).join("");
  return `
  <div class="kw-wrap kw-detail${panel.furi ? "" : " kw-nofuri"}${panel.id ? "" : " kw-notr"}" id="kw-detail">
    <div class="kw-crumbs"><a onclick="route('kaiwa')">‹ Kaiwa</a> · <b>${esc(temaLabel(s.tema))}</b></div>
    <h1 class="kw-title">${esc(s.judul)}</h1>
    <div class="kw-photo"><img src="${foto(id)}" alt="${esc(s.judul)}" decoding="async"/></div>
    <section class="kw-sec">
      <h2>📝 Kosakata <small>ketuk untuk mendengar</small></h2>
      <div class="kw-vgrid">${vocab}</div>
    </section>
    <section class="kw-sec">
      <div class="kw-sec-h"><h2>💬 Contoh percakapan</h2>
        <div class="kw-opts">
          <button class="kw-opt${panel.furi ? " on" : ""}" onclick="KW.tog('furi',this)">ふりがな</button>
          <button class="kw-opt${panel.id ? " on" : ""}" onclick="KW.tog('id',this)">Terjemahan</button>
          <button class="kw-opt play" onclick="KW.semua('${id}')">▶ Putar semua</button>
        </div>
      </div>
      <div class="kw-dlg">${dlg}</div>
    </section>
    <div class="kw-nav">
      ${prev ? `<button class="btn sm ghost" onclick="route('kaiwa-lihat/${prev.id}')">‹ ${esc(prev.judul)}</button>` : "<span></span>"}
      ${next ? `<button class="btn sm" onclick="route('kaiwa-lihat/${next.id}')">${esc(next.judul)} ›</button>` : "<span></span>"}
    </div>
  </div>`;
}

/* ---------------- suara (TTS browser) ---------------- */
let antri = 0;
function say(teks, selesai) {
  const ss = window.speechSynthesis;
  if (!ss || !window.SpeechSynthesisUtterance) { (window.toast || console.log)("Suara tidak didukung di perangkat ini"); if (selesai) selesai(); return; }
  ss.cancel();
  const u = new SpeechSynthesisUtterance(bacaan(teks));
  u.lang = "ja-JP"; u.rate = 0.9;
  const v = ss.getVoices().find(x => /^ja/i.test(x.lang));
  if (v) u.voice = v;
  if (selesai) { u.onend = selesai; u.onerror = selesai; }
  ss.speak(u);
}
function nyalakan(n) {
  document.querySelectorAll(".kw-line.on").forEach(e => e.classList.remove("on"));
  const el = document.querySelectorAll(".kw-line")[n];
  if (el) { el.classList.add("on"); el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
}
window.KW = {
  grup(k) {
    grup = k;
    document.querySelectorAll(".kw-chip").forEach(b => b.classList.toggle("on", b.getAttribute("onclick") === `KW.grup('${k}')`));
    const g = document.getElementById("kw-grid"); if (g) g.innerHTML = isiDaftar();
    const c = document.getElementById("kw-count"); if (c) c.textContent = `${daftar().length} adegan`;
  },
  cari(v) {
    q = v || "";
    const g = document.getElementById("kw-grid"); if (g) g.innerHTML = isiDaftar();
    const c = document.getElementById("kw-count"); if (c) c.textContent = `${daftar().length} adegan`;
  },
  tog(k, btn) {
    panel[k] = !panel[k]; LS.set(k === "furi" ? "shirose-kaiwa-furi" : "shirose-kaiwa-id", panel[k]);
    if (btn) btn.classList.toggle("on", panel[k]);
    const d = document.getElementById("kw-detail");
    if (d) { d.classList.toggle("kw-nofuri", !panel.furi); d.classList.toggle("kw-notr", !panel.id); }
  },
  sayV(id, n) { const s = BY && BY.get(id); if (s) say(s.vocab[n][0]); },
  sayD(id, n) { const s = BY && BY.get(id); if (!s) return; antri++; nyalakan(n); say(s.dialog[n][1], () => nyalakan(-1)); },
  semua(id) {
    const s = BY && BY.get(id); if (!s) return;
    const mine = ++antri;
    const putar = (n) => {
      if (mine !== antri || n >= s.dialog.length) { nyalakan(-1); return; }
      nyalakan(n); say(s.dialog[n][1], () => setTimeout(() => putar(n + 1), 350));
    };
    putar(0);
  },
};

export const KAIWA_ROUTES = {
  kaiwa: () => renderKaiwaHub(),
  "kaiwa-lihat": (p) => renderKaiwaLihat(p || []),
};
