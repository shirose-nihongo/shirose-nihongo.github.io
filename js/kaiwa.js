/* =====================================================================
 * KAIWA 会話 — percakapan bergambar: (1) umum sehari-hari, (2) bertema SSW (dipisah)
 * ---------------------------------------------------------------------
 * Berdiri sendiri, tanpa pilih level. Satu adegan = foto (atas) + kosakata terkait + 1 contoh percakapan.
 * Data   : ./data/kaiwa/kaiwa.json (umum; tools/kaiwa/build.py) dan ./data/kaiwa/kaiwa-ssw.json (SSW; tools/kaiwa-ssw/build.py)
 * Foto   : ./data/jft/gambar/jft-<id>.webp (set Gemini: c & h = umum; g = kaigo, p = pabrik, b = konstruksi = SSW)
 * Route  : #kaiwa (pilih: Umum / SSW), #kaiwa-umum, #kaiwa-lihat/{id}, #kaiwa-ssw, #kaiwa-ssw-lihat/{id}
 * Akses  : Umum = langganan JLPT atau JFT (salah satu); SSW = per bidang mengikuti akses SSW bidang itu (js/ssw-core.js)
 * Global : window.KW (dipakai onclick di HTML)
 * Furigana memakai tanda 漢字[かんじ] seperti modul lain.
 * ===================================================================== */

import { kaiwaUmumBoleh, kaiwaBidangBoleh, loadKelasAkses } from "./ssw-core.js?v=20261213a";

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
const BIDANG = {
  kaigo: ["🧓", "Kaigo 介護"], pabrik: ["🏭", "Pabrik 製造"], mesin: ["⚙️", "Mesin & Logam 機械金属"], elektronik: ["🔌", "Elektronik 電気電子"], "logam-permukaan": ["🪙", "Pelapisan Logam 金属表面"],
  makanan: ["🍱", "Pabrik Makanan 飲食料品"], konstruksi: ["🏗️", "Konstruksi 建設"], gedung: ["🧹", "Kebersihan Gedung ビルクリーニング"], restoran: ["🍽️", "Restoran 外食"], penginapan: ["🏨", "Penginapan 宿泊"],
  pertanian: ["🌾", "Pertanian 農業"], peternakan: ["🐄", "Peternakan 畜産"], perikanan: ["🐟", "Perikanan 漁業"], kehutanan: ["🌲", "Kehutanan 林業"], kayu: ["🪵", "Industri Kayu 木材"],
  otomotif: ["🔧", "Otomotif 自動車整備"], truk: ["🚚", "Truk & Bus 運送"], kereta: ["🚆", "Kereta 鉄道"], kapal: ["🚢", "Kapal 造船"], penerbangan: ["✈️", "Penerbangan 航空"],
  logistik: ["📦", "Logistik 物流"], daurulang: ["♻️", "Daur Ulang 資源循環"], linen: ["🧺", "Linen リネン"],
};
const SUB = { pagi: "Pagi hari", "cek-kesehatan": "Cek kesehatan", berpindah: "Berpindah", makan: "Makan", kebersihan: "Kebersihan", kesehatan: "Kesehatan", rekreasi: "Rekreasi", komunikasi: "Komunikasi", laporan: "Laporan", persiapan: "Persiapan", pekerjaan: "Pekerjaan", keselamatan: "Keselamatan", pengemasan: "Pengemasan", istirahat: "Istirahat", makanan: "Makanan", dapur: "Dapur", "alur-kerja": "Alur kerja harian", "mesin-injeksi": "Mesin injeksi molding", "kontrol-kualitas": "Cek kualitas & cacat", pelayanan: "Pelayanan", penutupan: "Penutupan", pemeriksaan: "Pemeriksaan", panen: "Panen", pengiriman: "Pengiriman", poster: "Poster kosakata" };

/** Dua set konten. grup = [kunci, label, daftar nilai field `by`]. */
const SETS = {
  umum: {
    url: "./data/kaiwa/kaiwa.json", hub: "kaiwa-umum", lihat: "kaiwa-lihat", by: "tema", kelas: "",
    judul: "Kaiwa · Percakapan Sehari-hari", jp: "会話・かいわ",
    intro: "Belajar percakapan umum lewat gambar: lihat situasinya, pelajari kosakata yang berkaitan, lalu baca dan dengarkan contoh percakapannya.",
    tag: (s) => { const [e, n] = TEMA[s.tema] || ["💬", s.tema]; return `${e} ${n}`; },
    sub: (s) => "",
    grup: [
      ["semua", "Semua", null],
      ["kantor", "💼 Kantor", ["kantor"]],
      ["belanja", "🛍️ Belanja & makan", ["belanja", "restoran", "kafe", "salon"]],
      ["jalan", "🚉 Transportasi & jalan", ["stasiun", "kereta", "bus", "taksi", "jalan", "hujan"]],
      ["rumah", "🏠 Rumah & tetangga", ["rumah", "tetangga"]],
      ["sehat", "🏥 Kesehatan & darurat", ["rumahsakit", "darurat"]],
      ["urusan", "🏛️ Urusan resmi", ["kantor-pemerintah", "kantor-pos", "bank", "perpustakaan", "sekolah"]],
      ["sosial", "🎉 Pergaulan & wisata", ["teman", "perayaan", "taman", "wisata", "hotel"]],
    ],
  },
  ssw: {
    url: "./data/kaiwa/kaiwa-ssw.json", hub: "kaiwa-ssw", lihat: "kaiwa-ssw-lihat", by: "bidang", kelas: " kw-ssw",
    judul: "Kaiwa SSW · Percakapan di Tempat Kerja", jp: "特定技能・会話",
    intro: "Percakapan khusus tempat kerja SSW: kaigo, pabrik, konstruksi, dan lainnya. Kosakata kerja, perintah atasan, dan laporan, lengkap dengan contoh dialog.",
    tag: (s) => { const [e, n] = BIDANG[s.bidang] || ["🛠️", s.bidang]; return `${e} ${n}`; },
    sub: (s) => SUB[s.tema] || s.tema,
    grup: [
      ["semua", "Semua", null],
      ...Object.entries(BIDANG).map(([k, [e, n]]) => [k, `${e} ${n}`, [k]]),
    ],
  },
};

const foto = (id) => `./data/jft/gambar/jft-${id}.webp`;
const ST = { umum: { data: null, by: null, grup: "semua", q: "" }, ssw: { data: null, by: null, grup: "semua", q: "" } };
async function load(k) {
  const st = ST[k];
  if (st.data) return st.data;
  const r = await fetch(SETS[k].url);
  if (!r.ok) throw new Error("Data Kaiwa belum tersedia (" + SETS[k].url + ")");
  st.data = await r.json();
  if (k === "ssw") {   // poster kosakata bergambar: satu kartu per bidang, isinya galeri poster (data/kaiwa/poster-ssw.json)
    try { const pr = await fetch("./data/kaiwa/poster-ssw.json"); if (pr.ok) st.data.scenes = [...(await pr.json()).scenes, ...st.data.scenes]; } catch (e) {}
  }
  st.by = new Map(st.data.scenes.map(s => [s.id, s]));
  return st.data;
}

/** adegan yang boleh dibuka siswa ini (SSW: hanya bidang yang aksesnya dimiliki) */
const boleh = (k) => ST[k].data.scenes.filter(s => k === "umum" || kaiwaBidangBoleh(s.bidang));
const norm = (s) => String(s || "").toLowerCase().replace(/\[[^\]]*\]/g, "");
function daftar(k) {
  const S = SETS[k], st = ST[k];
  const g = S.grup.find(x => x[0] === st.grup);
  const kunci = norm(st.q).trim();
  return boleh(k).filter(s => {
    if (g && g[2] && !g[2].includes(s[S.by])) return false;
    if (!kunci) return true;
    const gudang = norm(s.judul) + " " + s.vocab.map(v => norm(v[0]) + " " + norm(v[1])).join(" ") + " " + norm(S.tag(s)) + " " + norm(S.sub(s));
    return gudang.includes(kunci);
  });
}
function kartu(k, s) {
  const S = SETS[k], sub = S.sub(s);
  return `<a class="kw-card" onclick="route('${S.lihat}/${s.id}')">
    <div class="kw-thumb${s.galeri ? " kw-poster" : ""}"><img src="${s.cover || foto(s.id)}" alt="${esc(s.judul)}" loading="lazy" decoding="async"/></div>
    <div class="kw-card-b"><span class="kw-tag">${esc(S.tag(s))}</span><h3>${esc(s.judul)}</h3><p>${s.galeri ? `${s.galeri.length} poster · kosakata bergambar` : `${sub ? esc(sub) + " · " : ""}${s.vocab.length} kosakata · ${s.dialog.length} baris`}</p></div>
  </a>`;
}
function isiDaftar(k) {
  const l = daftar(k);
  return l.length ? l.map(s => kartu(k, s)).join("") : `<div class="kw-empty">Tidak ada adegan yang cocok. Coba kata kunci lain.</div>`;
}
/** tab pindah antara dua set */
const sswAda = () => Object.keys(BIDANG).some(b => kaiwaBidangBoleh(b));
const tabs = (k) => { const u = kaiwaUmumBoleh(), w = sswAda(); return `<div class="kw-tabs">
  <button class="kw-tab${k === "umum" ? " on" : ""}${u ? "" : " lock"}" onclick="${u ? "route('kaiwa-umum')" : "KW.kunci('umum')"}">${u ? "" : "🔒 "}💬 Umum</button>
  <button class="kw-tab ssw${k === "ssw" ? " on" : ""}${w ? "" : " lock"}" onclick="${w ? "route('kaiwa-ssw')" : "KW.kunci('ssw')"}">${w ? "" : "🔒 "}🛠️ Kaiwa SSW</button>
</div>`; };

const KUNCI_TXT = {
  umum: ["Kaiwa umum belum dibuka", "Kaiwa umum didapat dari langganan JLPT atau JFT (salah satu level saja sudah cukup). Hubungi gurumu."],
  ssw: ["Kaiwa SSW belum dibuka", "Kaiwa SSW didapat dari paket SSW: tiap bidang SSW membuka Kaiwa bidangnya sendiri. Hubungi gurumu."],
};
const terkunci = (k) => `<div class="kw-wrap"><div class="kw-empty" style="padding:34px 16px"><div style="font-size:42px">🔒</div><h2>${KUNCI_TXT[k][0]}</h2><p>${KUNCI_TXT[k][1]}</p><button class="btn" onclick="route('kaiwa')">← Kembali</button></div></div>`;

/** Pintu masuk Kaiwa: dua pilihan (Umum / SSW). Yang tidak punya akses tampil gelap & terkunci seperti kartu JFT. */
async function renderPilih() {
  try { await loadKelasAkses(); } catch (e) {}
  const u = kaiwaUmumBoleh();
  const bd = Object.entries(BIDANG).map(([k, [e, n]]) => ({ k, e, n, ok: kaiwaBidangBoleh(k) }));
  const w = bd.some(x => x.ok);
  return `<div class="kw-wrap">
    <div class="kw-head"><div class="jp">会話・かいわ</div><h1>Kaiwa · Percakapan</h1><p>Pilih jenis percakapan yang ingin dipelajari.</p></div>
    <div class="kw-pilih">
      <button class="kw-big${u ? "" : " lock"}" onclick="${u ? "route('kaiwa-umum')" : "KW.kunci('umum')"}">
        <span class="kw-big-e">💬</span><b>Kaiwa Umum</b><span class="kw-big-jp">日常会話</span>
        <small>Percakapan sehari-hari: kantor, belanja, transportasi, kesehatan, urusan resmi, dll.</small>
        <span class="kw-big-st">${u ? "✓ Terbuka" : "🔒 Dari langganan JLPT / JFT"}</span>
      </button>
      <button class="kw-big ssw${w ? "" : " lock"}" onclick="${w ? "route('kaiwa-ssw')" : "KW.kunci('ssw')"}">
        <span class="kw-big-e">🛠️</span><b>Kaiwa SSW</b><span class="kw-big-jp">特定技能・会話</span>
        <small>Percakapan tempat kerja. Tiap bidang SSW mendapat Kaiwa bidangnya sendiri.</small>
        <span class="kw-big-st">${w ? "✓ " + bd.filter(x => x.ok).map(x => x.e + " " + x.n.split(" ")[0]).join(" · ") : "🔒 Dari paket SSW"}</span>
      </button>
    </div></div>`;
}

async function renderHub(k) {
  const S = SETS[k], st = ST[k];
  try { await loadKelasAkses(); } catch (e) {}
  if (k === "umum" ? !kaiwaUmumBoleh() : !sswAda()) return terkunci(k);
  try { await load(k); } catch (e) { return `<div class="kw-wrap"><div class="kw-empty">${esc(e.message)}</div></div>`; }
  if (k === "ssw") { const ok = new Set(Object.keys(BIDANG).filter(b => kaiwaBidangBoleh(b))); S.grup = S.grup.filter(g => g[0] === "semua" || ok.has(g[0])); if (!S.grup.some(g => g[0] === st.grup)) st.grup = "semua"; }
  const chips = S.grup.map(([key, n]) => `<button class="kw-chip${key === st.grup ? " on" : ""}" data-g="${key}" onclick="KW.grup('${k}','${key}')">${n}</button>`).join("");
  return `
  <div class="kw-wrap${S.kelas}">
    ${tabs(k)}
    <div class="kw-head">
      <div class="jp">${S.jp}</div>
      <h1>${S.judul}</h1>
      <p>${S.intro}</p>
    </div>
    <div class="kw-tools">
      <input class="kw-search" type="search" id="kw-q" placeholder="Cari adegan atau kosakata…" value="${esc(st.q)}" oninput="KW.cari('${k}',this.value)"/>
      <div class="kw-chips">${chips}</div>
      <div class="kw-count" id="kw-count">${daftar(k).length} adegan</div>
    </div>
    <div class="kw-grid" id="kw-grid">${isiDaftar(k)}</div>
  </div>`;
}

let ILUS = null;
async function ilusMap() {
  if (!ILUS) { try { const r = await fetch("./data/kaiwa/ilustrasi.json"); ILUS = r.ok ? await r.json() : {}; } catch (e) { ILUS = {}; } }
  return ILUS;
}
let panel = { furi: LS.get("shirose-kaiwa-furi", true), id: LS.get("shirose-kaiwa-id", true) };

async function renderLihat(k, [id]) {
  const S = SETS[k], st = ST[k];
  try { await loadKelasAkses(); } catch (e) {}
  if (k === "umum" ? !kaiwaUmumBoleh() : !sswAda()) return terkunci(k);
  try { await load(k); } catch (e) { return `<div class="kw-wrap"><div class="kw-empty">${esc(e.message)}</div></div>`; }
  const s0 = st.by.get(id), s = s0 && (k === "umum" || kaiwaBidangBoleh(s0.bidang)) ? s0 : null;
  const balik = `<a onclick="route('${S.hub}')">‹ ${k === "ssw" ? "Kaiwa SSW" : "Kaiwa"}</a>`;
  if (!s) return `<div class="kw-wrap${S.kelas}"><div class="kw-crumbs">${balik}</div><div class="kw-empty">Adegan tidak ditemukan.</div></div>`;
  const urut = boleh(k), i = urut.findIndex(x => x.id === id);
  const prev = urut[i - 1], next = urut[i + 1];
  const vocab = s.vocab.map(([kt, a], n) => `<button class="kw-v" onclick="KW.sayV('${k}','${id}',${n})"><span class="kw-vk">${rb(kt)}</span><span class="kw-va">${esc(a)}</span><span class="kw-spk">🔊</span></button>`).join("");
  const dlg = s.dialog.map(([w, jp, idn], n) => `<div class="kw-line ${n % 2 ? "r" : "l"}">
      <div class="kw-who">${esc(w)}</div>
      <div class="kw-bub"><div class="kw-jp">${rb(jp)}</div><div class="kw-id">${esc(idn)}</div></div>
      <button class="kw-say" aria-label="Dengarkan" onclick="KW.sayD('${k}','${id}',${n})">🔊</button>
    </div>`).join("");
  const sub = S.sub(s);
  if (s.galeri) return renderPoster(k, s, balik, sub, prev, next);
  const il = (await ilusMap())[id] || [];
  const ilus = il.length ? `<section class="kw-sec"><h2>🖼️ Ilustrasi situasi <small>situasi serupa</small></h2><div class="kw-ilus">${il.map(u => `<img src="${u}" alt="${esc(s.judul)}" loading="lazy" decoding="async"/>`).join("")}</div></section>` : "";
  return `
  <div class="kw-wrap kw-detail${S.kelas}${panel.furi ? "" : " kw-nofuri"}${panel.id ? "" : " kw-notr"}" id="kw-detail">
    <div class="kw-crumbs">${balik} · <b>${esc(S.tag(s))}</b>${sub ? ` · ${esc(sub)}` : ""}</div>
    <h1 class="kw-title">${esc(s.judul)}</h1>
    <div class="kw-photo"><img src="${foto(id)}" alt="${esc(s.judul)}" decoding="async"/></div>
    ${ilus}
    <section class="kw-sec">
      <h2>📝 Kosakata <small>ketuk untuk mendengar</small></h2>
      <div class="kw-vgrid">${vocab}</div>
    </section>
    <section class="kw-sec">
      <div class="kw-sec-h"><h2>💬 Contoh percakapan</h2>
        <div class="kw-opts">
          <button class="kw-opt${panel.furi ? " on" : ""}" onclick="KW.tog('furi',this)">ふりがな</button>
          <button class="kw-opt${panel.id ? " on" : ""}" onclick="KW.tog('id',this)">Terjemahan</button>
          <button class="kw-opt play" onclick="KW.semua('${k}','${id}')">▶ Putar semua</button>
        </div>
      </div>
      <div class="kw-dlg">${dlg}</div>
    </section>
    <div class="kw-nav">
      ${prev ? `<button class="btn sm ghost" onclick="route('${S.lihat}/${prev.id}')">‹ ${esc(prev.judul)}</button>` : "<span></span>"}
      ${next ? `<button class="btn sm" onclick="route('${S.lihat}/${next.id}')">${esc(next.judul)} ›</button>` : "<span></span>"}
    </div>
  </div>`;
}

/** Halaman poster kosakata: daftar poster bergambar (ketuk untuk memperbesar), tanpa dialog. */
function renderPoster(k, s, balik, sub, prev, next) {
  const S = SETS[k];
  const poster = s.galeri.map(([f, t], n) => `<figure class="kw-pfig"><button type="button" class="kw-pimg" onclick="KW.zoom('${f}')" aria-label="Perbesar poster ${n + 1}"><img src="./data/kaiwa/poster/${f}" alt="${esc(t)}" loading="lazy" decoding="async"/></button><figcaption><b>${n + 1}.</b> ${esc(t)}</figcaption></figure>`).join("");
  return `
  <div class="kw-wrap kw-detail${S.kelas}" id="kw-detail">
    <div class="kw-crumbs">${balik} · <b>${esc(S.tag(s))}</b>${sub ? ` · ${esc(sub)}` : ""}</div>
    <h1 class="kw-title">${esc(s.judul)}</h1>
    <section class="kw-sec"><h2>🖼️ Daftar kosakata <small>${s.galeri.length} poster · ketuk untuk memperbesar</small></h2>
      ${s.catatan ? `<p class="kw-pcat">${esc(s.catatan)}</p>` : ""}
      <div class="kw-pgrid">${poster}</div>
    </section>
    <div class="kw-nav">
      ${prev ? `<button class="btn sm ghost" onclick="route('${S.lihat}/${prev.id}')">‹ ${esc(prev.judul)}</button>` : "<span></span>"}
      ${next ? `<button class="btn sm" onclick="route('${S.lihat}/${next.id}')">${esc(next.judul)} ›</button>` : "<span></span>"}
    </div>
  </div>`;
}

export const renderKaiwaHub = () => renderHub("umum");
export const renderKaiwaLihat = (p) => renderLihat("umum", p);
export const renderKaiwaSswHub = () => renderHub("ssw");
export const renderKaiwaSswLihat = (p) => renderLihat("ssw", p);

/* ---------------- suara (TTS browser) ---------------- */
let antri = 0;
function sayTTS(teks, selesai) {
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
// Suara VOICEVOX (voice pack audio/vv/kaiwa-*): 3 pasang suara dewasa dipilih dari angka id adegan; cadangan = suara browser.
const pasang = (id) => (parseInt(String(id).replace(/\D/g, ""), 10) || 0) % 3;
function say(teks, selesai, opt) {
  const o = opt || {};
  const p = Promise.resolve(window.SV ? window.SV.speak(teks, { role: o.role || "kosakata", level: o.level }) : sayTTS(teks, selesai));
  if (window.SV) p.then(() => selesai && selesai(), () => selesai && selesai());
}
const rolDlg = (id, w) => "kaiwa-" + "abcdef"[pasang(id) * 2 + (w === "A" ? 0 : 1)];
const lvlOf = (k) => (k === "ssw" ? "kaiwa-ssw" : "kaiwa-umum");
function nyalakan(n) {
  document.querySelectorAll(".kw-line.on").forEach(e => e.classList.remove("on"));
  const el = document.querySelectorAll(".kw-line")[n];
  if (el) { el.classList.add("on"); el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
}
const segar = (k) => {
  const g = document.getElementById("kw-grid"); if (g) g.innerHTML = isiDaftar(k);
  const c = document.getElementById("kw-count"); if (c) c.textContent = `${daftar(k).length} adegan`;
};
window.KW = {
  grup(k, key) {
    ST[k].grup = key;
    document.querySelectorAll(".kw-chip").forEach(b => b.classList.toggle("on", b.dataset.g === key));
    segar(k);
  },
  kunci(k) { (window.toast || alert)(KUNCI_TXT[k][1]); },
  /** poster kosakata: tampilkan satu poster layar penuh, ketuk di mana saja untuk menutup */
  zoom(f) {
    const old = document.getElementById("kw-lb"); if (old) old.remove();
    const lb = document.createElement("div"); lb.id = "kw-lb";
    lb.innerHTML = `<button type="button" class="x" aria-label="Tutup">✕</button><img src="./data/kaiwa/poster/${f}" alt="">`;
    lb.onclick = () => lb.remove();
    document.body.append(lb);
  },
  cari(k, v) { ST[k].q = v || ""; segar(k); },
  tog(key, btn) {
    panel[key] = !panel[key]; LS.set(key === "furi" ? "shirose-kaiwa-furi" : "shirose-kaiwa-id", panel[key]);
    if (btn) btn.classList.toggle("on", panel[key]);
    const d = document.getElementById("kw-detail");
    if (d) { d.classList.toggle("kw-nofuri", !panel.furi); d.classList.toggle("kw-notr", !panel.id); }
  },
  sayV(k, id, n) { const s = ST[k].by && ST[k].by.get(id); if (s) say(s.vocab[n][0], null, { role: "kosakata", level: lvlOf(k) }); },
  sayD(k, id, n) { const s = ST[k].by && ST[k].by.get(id); if (!s) return; antri++; nyalakan(n); say(s.dialog[n][1], () => nyalakan(-1), { role: rolDlg(id, s.dialog[n][0]), level: lvlOf(k) }); },
  semua(k, id) {
    const s = ST[k].by && ST[k].by.get(id); if (!s) return;
    const mine = ++antri;
    const putar = (n) => {
      if (mine !== antri || n >= s.dialog.length) { nyalakan(-1); return; }
      nyalakan(n); say(s.dialog[n][1], () => setTimeout(() => putar(n + 1), 350), { role: rolDlg(id, s.dialog[n][0]), level: lvlOf(k) });
    };
    putar(0);
  },
};

export const KAIWA_ROUTES = {
  kaiwa: () => renderPilih(),
  "kaiwa-umum": () => renderKaiwaHub(),
  "kaiwa-lihat": (p) => renderKaiwaLihat(p || []),
  "kaiwa-ssw": () => renderKaiwaSswHub(),
  "kaiwa-ssw-lihat": (p) => renderKaiwaSswLihat(p || []),
};
