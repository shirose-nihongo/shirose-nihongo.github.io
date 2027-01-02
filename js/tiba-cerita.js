/* KEDATANGAN adegan 1-8: satu cerita layar penuh dari dalam pesawat sampai mobil berhenti di Sendagi. Adegan 9-13 di peta (tiba-tur.js).
 * Tiap adegan = fungsi async: gambar (tiba-gambar.js) + dialog Jepang bersuara + ketukan pemain. "Lewati" pindah ke adegan berikutnya.
 * Kemajuan: localStorage "shirose-dunia-cerita" = {a: adegan terakhir, s: 1 bila tamat, l: [adegan yang sudah ditemui]}. */
import { ADEGAN, LAYAR, polos, roma, romaHtml } from "./tiba-data.js?v=20270115b";
import { panggung as buat3D, datarkan } from "./tiba-3d.js?v=20270115b";
import { furi } from "./dunia-label.js?v=20270102c";
import * as Suara from "./dunia-suara.js?v=20270102a";

export const K = "shirose-dunia-cerita";
export const muat = () => { try { return JSON.parse(localStorage.getItem(K)) || null; } catch (e) { return null; } };
export const simpan = (isi) => { const lama = muat() || { a: 1, s: isi.a ? 0 : 1, l: [] };   // hanya mencatat kosakata (tanpa a) tidak membuat cerita dianggap berjalan
  try { localStorage.setItem(K, JSON.stringify({ ...lama, ...isi, l: [...new Set([...(lama.l || []), ...(isi.l || []), ...(isi.a ? [isi.a] : [])])] })); } catch (e) {} };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const acak = (a) => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
export const sfx = (n) => window.Musik?.sfx(n);
/** bacakan kalimat: rekaman bila ada, kalau tidak suara bawaan perangkat (dunia-suara.js) */
export const bicarakan = (jp, s = "w") => { const t = polos(jp); Suara.putar(Suara.kunci(t) + "-" + s, t); };

const SIAPA = { umum: ["📢 Pengumuman di pesawat", "w"], bandara: ["📢 Pengumuman bandara", "w"], pramugari: ["Pramugari", "w"], petugas: ["Petugas", "c"], nisa: ["👩 Kak Nisa", "w"] };

const CSS = `
.tb{position:fixed;inset:0;z-index:2100;background:#0d1230;display:flex;justify-content:center;color:#10183a;font-size:14px;line-height:1.45}
.tb-isi{position:relative;width:min(100%,480px);height:100%;display:flex;flex-direction:column;background:#eef2fb;overflow:hidden}
.tb-atas{display:flex;gap:6px;align-items:center;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:#161b36;color:#fff;flex:none}
.tb-atas div{flex:1;min-width:0}.tb-atas small{display:block;font-size:11px;color:#aab6e8}.tb-atas b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tb button{font:inherit;cursor:pointer;color:inherit;line-height:1.35}
.tb-atas button{background:#2a3270;border:1.5px solid #6d7ac0;border-radius:99px;color:#fff;padding:6px 11px;font-size:12.5px;font-weight:700;flex:none;min-height:34px}
.tb-kata{display:flex;gap:6px;overflow-x:auto;padding:6px 10px;background:#dfe6f8;flex:none;scrollbar-width:none}
.tb-kata button{flex:none;background:#fff;border:1.5px solid #b9c6ee;border-radius:10px;padding:2px 10px 3px;text-align:center}
.tb-kata b{display:block;font-size:14px}.tb-kata small{display:block;font-size:10.5px;color:#4a5580}
.tb rt{font-size:.55em;font-weight:500}
.tb-panggung{position:relative;flex:1 1 44%;min-height:190px;overflow:hidden;background:#c9d2ea}
.tb-panel{flex:0 1 auto;max-height:50%;overflow-y:auto;background:#fff;border-top:3px solid #161b36;padding:10px 12px calc(12px + env(safe-area-inset-bottom))}
.tb-panel p{margin:0 0 7px}
.tb-tugas{font-weight:800;color:#2a3270}
.tb-siapa{font-size:11.5px;font-weight:800;color:#a02a62;display:block}
.tb-jp{font-size:17px;font-weight:700;line-height:1.9}
.tb-arti{color:#3f4a75;font-size:13px}
.tb-spk{background:#eef2fb;border:1.5px solid #b9c6ee;border-radius:99px;width:32px;height:32px;vertical-align:middle}
.tb-btn{display:block;width:100%;background:#1e4fb0;color:#fff!important;border:0;border-radius:12px;padding:11px 12px;font-weight:800;margin-top:7px;min-height:44px}
.tb-btn:disabled{opacity:.45;cursor:default}
.tb-btn.ghost{background:#eef2fb;color:#161b36!important;border:1.5px solid #b9c6ee}
.tb-btn small{display:block;font-weight:500;font-size:11.5px;opacity:.85}
.tb-catat{background:#fff6d6;border:1.5px solid #e4b83c;border-radius:12px;padding:8px 12px;margin:4px 0}
.tb-catat b{display:block}.tb-catat ul{margin:4px 0 0;padding-left:18px}
.tb-salah{color:#b3261e;font-weight:700}
.tb-sentuh{cursor:pointer;outline:none}
.tb-menutupi{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(13,18,48,.72);overflow:auto}
.tb-krt{position:relative;width:100%;max-width:356px;background:linear-gradient(150deg,#e7f7ee,#cfe6f7);border:2px solid #2b6f5a;border-radius:14px;padding:10px;color:#10183a;margin:auto;animation:tb-keluar .7s ease-out}
@keyframes tb-keluar{from{transform:translateY(-40px) scale(.6);opacity:0}}
.tb-krt h4{margin:0 0 6px;display:flex;justify-content:space-between;align-items:center;font-size:15px}
.tb-krt h4 em{font-style:normal;font-size:11px;background:#b3261e;color:#fff;border-radius:6px;padding:2px 8px}
.tb-krt>button{display:flex;gap:8px;width:100%;text-align:left;background:#ffffffcc;border:1.5px solid #9cc4b4;border-radius:8px;padding:4px 8px;margin-top:4px;align-items:center}
.tb-krt>button span{width:112px;flex:none;font-size:12px;color:#2b6f5a}.tb-krt>button b{flex:1;font-size:13.5px}
.tb-krt>button.sudah{border-color:#2b6f5a;background:#fff}.tb-krt>button.sudah b::after{content:" ✓";color:#15803d}
.tb-cap{position:absolute;right:14px;top:44%;transform:rotate(-18deg);font-size:46px;font-weight:900;color:#b3261e2e;pointer-events:none}
.tb-qr{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.tb-qr button{background:#fff;border:2px solid #b9c6ee;border-radius:10px;padding:6px}.tb-qr svg{width:100%;display:block}.tb-qr b{font-size:12px}
.tb-pindai{position:relative;height:92px;background:#161b36;border-radius:12px;overflow:hidden;margin-bottom:6px}
.tb-pindai i{position:absolute;left:50%;top:8px;width:84px;height:76px;margin-left:-42px;border:4px solid #4ade80;border-radius:10px}
.tb-pindai span{position:absolute;top:18px;width:56px;height:56px;margin-left:-28px}.tb-pindai svg{width:100%;height:100%}
.tb-jari{display:block;margin:2px auto;width:96px;height:96px;border-radius:50%;border:3px solid #2a3270;touch-action:none;user-select:none;background:linear-gradient(0deg,#86efac var(--isi,0%),#eef2fb var(--isi,0%))}
.tb-jari svg{width:56px;height:66px}
.tb-isian{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.tb-isian button{background:#fff;border:2px solid #b9c6ee;border-radius:10px;padding:5px}.tb-isian i{display:block;font-style:normal;font-size:24px}
.tb-buku{position:fixed;inset:0;z-index:2200;background:rgba(13,18,48,.75);display:flex;align-items:center;justify-content:center;padding:12px;color:#10183a;font-size:14px;line-height:1.45}
.tb-buku>div{width:min(100%,460px);max-height:100%;overflow:auto;background:#fff;border-radius:16px;padding:14px}
.tb-buku h3{margin:0 0 8px;font-size:17px}.tb-buku h4{margin:12px 0 4px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px}
.tb-buku button{font:inherit;cursor:pointer;color:#10183a;background:#eef2fb;border:1.5px solid #b9c6ee;border-radius:10px;padding:4px 10px}
.tb-buku ul{margin:4px 0;padding-left:18px;font-size:12.5px;color:#3f4a75}
.tb-buku .tb-daftar{display:flex;flex-wrap:wrap;gap:6px}.tb-buku .tb-btn{background:#1e4fb0;color:#fff}.tb-buku rt{font-size:.55em}
`;
/* tema winter: biru gelap berombak dengan salju, sama dengan balon obrolan Dunia (variabel --sh-* dari css/dunia.css) */
const SALJU = "radial-gradient(ellipse 15px 10px at 15px 0,#fff 95%,transparent) 0 0/26px 11px repeat-x,radial-gradient(ellipse 11px 8px at 11px 0,#eaf6ff 95%,transparent) 13px 0/34px 11px repeat-x";
const MALAM = `${SALJU},var(--sh-ombak,linear-gradient(transparent,transparent)),linear-gradient(165deg,var(--sh-nila,#3c6285),var(--sh-malam,#18283a))`;
const BIRU = `
.tb-roma{display:block;font-size:13px;font-style:italic;font-weight:600;color:var(--sh-emas,#9bd7ff);line-height:1.4}
.tb-roma.tb-sebaris{display:inline}
.tb-tanpa-roma .tb-roma{display:none}
.tb-atas button[aria-pressed="false"]{opacity:.5;text-decoration:line-through}
.tb-isi{background:var(--sh-malam,#18283a)}
.tb-atas{background:var(--sh-malam,#18283a)}
.tb-atas small{color:var(--sh-emas,#9bd7ff)}
.tb-atas button{background:linear-gradient(var(--sh-btn1,#3c6285),var(--sh-btn2,#243a52));border:2px solid var(--sh-emas,#9bd7ff)}
.tb .tb-semua,#dn-root .tb-coach .tb-semua{display:block;width:100%;flex:none;border:0;background:var(--sh-btn1,#3c6285);color:#fff;font-weight:800;font-size:12.5px;padding:6px}
#dn-root .tb-coach .tb-semua{border-radius:10px;margin-top:6px}
.tb-kata{background:var(--sh-btn2,#243a52)}
.tb-kata button{background:linear-gradient(165deg,var(--sh-nila,#3c6285),var(--sh-malam,#18283a));border:2px solid var(--sh-emas,#9bd7ff);color:#fff}
.tb .tb-kata small,#dn-root .tb-coach .tb-kata small{color:#cdeaff}
.tb .tb-kata .tb-roma,#dn-root .tb-coach .tb-kata .tb-roma{font-size:10.5px}
.tb .tb-panel,#dn-root .tb-coach,.tb-buku>div,#dn-root .dn-dlg.dn-bdr.dn-bdr{background:${MALAM};color:var(--sh-krem,#f2faff);border:3px solid var(--sh-emas,#9bd7ff);border-radius:18px;padding-top:17px}
.tb .tb-panel,#dn-root .tb-coach{font-size:15px}
.tb .tb-panel{margin:6px;box-shadow:0 0 0 3px var(--sh-malam,#18283a)}
#dn-root .tb-coach{box-shadow:0 0 0 4px var(--sh-malam,#18283a),0 20px 34px rgba(6,12,30,.5)}
#dn-root .tb-coach header span{color:var(--sh-emas,#9bd7ff)}
#dn-root .tb-coach header button,.tb-buku button{background:linear-gradient(var(--sh-btn1,#3c6285),var(--sh-btn2,#243a52));border:2px solid var(--sh-emas,#9bd7ff);color:#fff}
.tb-buku ul{color:var(--sh-krem,#f2faff)}
.tb-siapa{font-size:1.05rem;color:var(--sh-emas,#9bd7ff)}
.tb-jp{font-size:19px;color:#fff}
.tb-arti,#dn-root .tb-coach .tb-arti{color:#fff;font-size:14.5px;font-weight:600}
.tb-tugas{background:rgba(155,215,255,.18);border:1.5px solid rgba(155,215,255,.5);border-radius:10px;padding:7px 10px;color:#fff}
.tb .tb-spk{background:var(--sh-krem2,#cdeaff);border-color:var(--sh-emas,#9bd7ff)}
.tb .tb-catat,#dn-root .tb-coach .tb-catat{background:rgba(9,18,32,.6);border:0;border-left:4px solid #ffd66b;color:var(--sh-krem,#f2faff)}
.tb-catat b{color:#ffd66b}
.tb .tb-salah,#dn-root .tb-coach .tb-salah{color:#ffb3b3}
.tb .tb-btn,#dn-root .tb-coach .tb-btn,.tb-buku .tb-btn{background:linear-gradient(var(--sh-btn1,#3c6285),var(--sh-btn2,#243a52));color:#fff!important;border:2px solid var(--sh-emas,#9bd7ff);box-shadow:0 4px 0 var(--sh-emas-tua,#4aa3df);margin-bottom:4px}
.tb .tb-btn small{font-size:13px;font-weight:700;opacity:1}
.tb-qr button,.tb-isian button,.tb-jari{color:#18283a}
.tb-qr .tb-roma,.tb-isian .tb-roma{color:#24618f}
#dn-root .dn-dlg.dn-bdr.dn-bdr :is(p,small,summary,.dn-jp,.dn-arti,li),#dn-root .dn-dlg.dn-bdr.dn-bdr>b:first-child{color:var(--sh-krem,#f2faff)}
.dn-dlg .btn .tb-roma{color:inherit}
.tb .tb-benar{border:3px solid #1f9d55!important;box-shadow:0 0 0 3px #86efac!important}
.tb .tb-panel{max-height:58%}
.tb .tb-panel>.tb-btn[data-lanjut]{position:sticky;bottom:0}
`;
/* pemula: romaji tampil kecuali dimatikan */
const ROMA_MATI = "shirose-dunia-cerita-roma";
const pakaiRoma = () => localStorage.getItem(ROMA_MATI) !== "0";
const terapkanRoma = () => document.documentElement.classList.toggle("tb-tanpa-roma", !pakaiRoma());
export const tombolRoma = () => `<button type="button" data-roma aria-pressed="${pakaiRoma()}" onclick="DN.romajiTiba()">Aa</button>`;
export function gantiRoma() { try { localStorage.setItem(ROMA_MATI, pakaiRoma() ? "0" : "1"); } catch (e) {} terapkanRoma(); document.querySelectorAll("[data-roma]").forEach(b => b.setAttribute("aria-pressed", pakaiRoma())); }
/** pemain lama boleh melewati semuanya sekaligus */
export const tombolSemua = () => { const m = muat(); return m?.lama && !m.s ? `<button type="button" class="tb-semua" onclick="DN.lewatiCerita()">Sudah lama main? Lewati semua cerita ⏭</button>` : ""; };
export const pasangCss = () => { terapkanRoma(); if (!document.getElementById("tb-css")) document.head.insertAdjacentHTML("beforeend", `<style id="tb-css">${CSS}${BIRU}</style>`); };

/** buku kosakata & aturan dari adegan yang sudah ditemui. ulang(n) = putar lagi adegan itu; lewati() = tombol lewati seluruh cerita (hanya saat cerita berjalan) */
export function bukaBuku({ ulang, lewati } = {}) {
  pasangCss(); document.querySelector(".tb-buku")?.remove();
  const ada = (muat()?.l || []).filter(n => ADEGAN[n - 1]).sort((a, b) => a - b), el = document.createElement("div"); el.className = "tb-buku";
  el.innerHTML = `<div role="dialog" aria-label="Kosakata kedatangan"><h3>📚 Kosakata yang sudah ditemui</h3>${ada.length ? ada.map(n => { const a = ADEGAN[n - 1]; return `<h4><span>${n}. ${esc(a.judul)}</span>${ulang ? `<button data-u="${n}">↻ Ulang</button>` : ""}</h4>
    <div class="tb-daftar">${a.kata.map(([j, arti]) => `<button data-s="${esc(j)}"><span lang="ja">${furi(j)}</span> · ${esc(arti)}</button>`).join("")}</div>${a.aturan.length ? `<ul>${a.aturan.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}`; }).join("") : "<p>Belum ada.</p>"}
    ${lewati ? `<button class="tb-btn" data-x="lewati">Lewati seluruh cerita → Sendagi</button>` : ""}<button class="tb-btn" data-x="tutup">Tutup</button></div>`;
  el.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) { if (e.target === el) el.remove(); return; }
    if (b.dataset.s) return bicarakan(b.dataset.s);
    el.remove(); if (b.dataset.u) ulang(+b.dataset.u); else if (b.dataset.x === "lewati") lewati();
  };
  (document.getElementById("dn-root") || document.body).appendChild(el);
}

/** alat = { root, nama(), kar() }. main(n, { sekali, selesai }): mulai dari adegan n; sekali = hanya adegan itu */
export function pasangCerita({ root, nama, kar }) {
  let gen = 0, jam = [], el = null, opsi = {}, T = null, siap = null;
  const berhenti = () => { gen++; jam.forEach(j => { clearInterval(j); clearTimeout(j); cancelAnimationFrame(j); }); jam = []; };
  const tutup = () => { berhenti(); T?.tutup(); T = null; el?.remove(); el = null; document.querySelector(".tb-buku")?.remove(); };
  const hidup = (g) => g === gen && !!el?.isConnected;
  const q = (s) => el.querySelector(s);

  /* ---- alat bantu adegan: semua janji diam selamanya kalau adegannya sudah ditinggalkan ---- */
  const jeda = (ms) => { const g = gen; return new Promise(r => jam.push(setTimeout(() => hidup(g) && r(), ms))); };
  /* ganti set 3D; janji diam kalau adegannya ditinggalkan selagi memuat */
  const panggung = async (nama, o) => { const g = gen; q(".tb-menutupi")?.remove(); try { await T.set(nama, o); } catch (e) { if (hidup(g) && e.message !== "ganti") { console.warn("set 3D:", nama, e.message); T.tutup(); T = datarkan(q(".tb-panggung")); await T.set(nama); } } if (!hidup(g)) await new Promise(() => {}); };
  const panel = (html) => { const p = q(".tb-panel"); p.innerHTML = html; p.scrollTop = 0; return p; };
  const dialog = (siapa, jp, arti, putar = 1) => { const [n, s] = SIAPA[siapa]; if (putar) bicarakan(jp, s); return `<div><span class="tb-siapa">${n}</span><p class="tb-jp" lang="ja">「${furi(jp)}」 <button class="tb-spk" data-jp="${esc(jp)}" data-s="${s}" aria-label="Dengarkan lagi">🔊</button></p>${romaHtml(jp)}<p class="tb-arti">${esc(arti)}</p></div>`; };
  const klik = (b) => { const g = gen; return new Promise(r => { b.onclick = () => { if (hidup(g)) { b.onclick = null; r(); } }; }); };
  /* label berbahasa Jepang diberi romaji + artinya */
  const lanjut = (html, label = "Lanjut →", arti = "") => { const p = panel(`${html}<button class="tb-btn" data-lanjut>${/[ぁ-んァ-ヶ一-龠]/.test(label) ? `<span lang="ja">${furi(label)}</span>${romaHtml(label)}${arti ? `<small>${esc(arti)}</small>` : ""}` : esc(label)}</button>`); return klik(p.querySelector("[data-lanjut]")); };
  const kata = (siapa, jp, arti, label, tambah = "", artiLabel = "") => lanjut(dialog(siapa, jp, arti) + tambah, label, artiLabel);
  const catat = (judul, list) => `<div class="tb-catat"><b>${judul}</b><ul>${list.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  const aturan = (n, label = "Saya mengerti ✓") => lanjut(catat("📋 Aturan", ADEGAN[n - 1].aturan), label);
  /* tunggu benda di panggung diketuk */
  async function sentuh(k, tugas, atas = "", label = "") {
    panel(`${atas}<p class="tb-tugas">👆 ${esc(tugas)}</p>`);
    const g = gen; await T.sentuh(k, label); if (!hidup(g)) await new Promise(() => {}); sfx("pilih");
  }
  /* petugas bertanya, pemain memilih jawaban. pilihan = [jp, arti, benar?] */
  function tanya(siapa, jp, arti, pilihan) {
    const p = panel(`${dialog(siapa, jp, arti)}<p class="tb-salah" role="status"></p>${acak(pilihan).map(([j, a, b]) => `<button class="tb-btn ghost" data-b="${b ? 1 : 0}" data-j="${esc(j)}"><span lang="ja">${furi(j)}</span>${romaHtml(j)}<small>${esc(a)}</small></button>`).join("")}`);
    return new Promise(r => { const g = gen; p.querySelectorAll("[data-b]").forEach(t => { t.onclick = () => {
      if (!hidup(g)) return;
      if (t.dataset.b === "0") { t.disabled = true; sfx("salah"); bicarakan("すみません、もう一度[いちど]お願[ねが]いします。", SIAPA[siapa][1]); p.querySelector(".tb-salah").textContent = "Maaf, sekali lagi. Coba jawaban yang berbingkai hijau."; p.querySelectorAll('[data-b="1"]').forEach(x => x.classList.add("tb-benar")); return; }
      sfx("benar"); p.querySelectorAll("[data-b]").forEach(x => { x.disabled = true; }); bicarakan(t.dataset.j, suaraAku()); jeda(900).then(r);
    }; }); });
  }
  const suaraAku = () => (kar().body === "female" ? "w" : "c");

  /* ---- mini game: kode QR imigrasi & sidik jari ---- */
  const qr = (benih) => {   // mirip kode QR, tidak berisi data apa pun
    let h = benih * 7919 + 13, d = ""; const N = 21, mata = (x, y) => (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { h = (h * 1103515245 + 12345) & 0x7fffffff; if (!mata(x, y) && (h >> 12) % 2) d += `M${x} ${y}h1v1h-1z`; }
    const m = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
    return `<svg viewBox="-1 -1 23 23" aria-hidden="true"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><path fill-rule="evenodd" fill="#161b36" d="${d}${m(0, 0)}${m(14, 0)}${m(0, 14)}"/></svg>`;
  };
  async function kodeQR() {
    const kartu = acak([["入国審査[にゅうこくしんさ]", 3], ["税関[ぜいかん]", 8], ["搭乗券[とうじょうけん]", 21]]);
    const p = panel(`${dialog("petugas", "入国審査[にゅうこくしんさ]のＱＲコードを見[み]せてください。", "Tolong tunjukkan kode QR untuk imigrasi.")}<p class="tb-salah" role="status"></p><div class="tb-qr">${kartu.map(([n, b]) => `<button type="button" data-n="${esc(polos(n))}" aria-label="Kode ${esc(polos(n))}">${qr(b)}<b lang="ja">${furi(n)}</b>${romaHtml(n)}</button>`).join("")}</div>`);
    const benih = await new Promise(r => { const g = gen; p.querySelectorAll(".tb-qr button").forEach((b, i) => { b.onclick = () => {
      if (!hidup(g)) return;
      if (b.dataset.n !== "入国審査") { b.disabled = true; sfx("salah"); p.querySelector(".tb-salah").textContent = "Itu kode yang salah. Pilih 入国審査 (pemeriksaan imigrasi)."; p.querySelector('[data-n="入国審査"]').classList.add("tb-benar"); return; }
      sfx("pilih"); r(kartu[i][1]);
    }; }); });
    let x = 0, arah = 1, laju = 2.1;
    const s = panel(`<p class="tb-tugas">Tekan かざす saat kodenya di dalam bingkai hijau.</p><div class="tb-pindai"><i></i><span>${qr(benih)}</span></div><p class="tb-salah" role="status"></p><button class="tb-btn" lang="ja" data-kazasu>かざす (tempelkan)</button>`), kode = s.querySelector("span");
    const t = setInterval(() => { x += arah * laju; if (x > 100 || x < 0) { arah = -arah; x = Math.max(0, Math.min(100, x)); } kode.style.left = x + "%"; }, 33); jam.push(t);
    await new Promise(r => { const g = gen; s.querySelector("[data-kazasu]").onclick = (e) => {
      if (!hidup(g)) return;
      if (Math.abs(x - 50) > 15) { laju = Math.max(.9, laju * .75); sfx("salah"); s.querySelector(".tb-salah").textContent = "Belum pas. Kodenya kupelankan, coba lagi."; return; }
      clearInterval(t); kode.style.left = "50%"; e.currentTarget.disabled = true; sfx("lulus"); jeda(700).then(r);
    }; });
  }
  function sidikJari() {
    const p = panel(`${dialog("petugas", "人差[ひとさ]し指[ゆび]をここに置[お]いてください。", "Letakkan jari telunjuk di sini.")}<p class="tb-tugas">Tahan jarimu di kaca sampai penuh.</p><button type="button" class="tb-jari" aria-label="Tahan untuk memindai sidik jari"><svg viewBox="0 0 60 70" aria-hidden="true"><path d="M30 8c-14 0-22 10-22 24v12M30 8c14 0 22 10 22 24v16M30 17c-9 0-14 7-14 16v20M30 17c9 0 14 7 14 16v24M30 26c-4 0-6 3-6 8v26M30 26c4 0 6 3 6 8v26M30 36v26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>`), b = p.querySelector(".tb-jari");
    let isi = 0, tahan = false;
    b.onpointerdown = (e) => { e.preventDefault(); tahan = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { tahan = false; }; b.oncontextmenu = (e) => e.preventDefault();
    return new Promise(r => {
      const g = gen, beres = () => { if (!hidup(g)) return; clearInterval(t); sfx("lulus"); r(); };
      b.onclick = (e) => { if (e.detail === 0) beres(); };   // papan ketik & pembaca layar: cukup tekan sekali
      const t = setInterval(() => { isi = Math.max(0, Math.min(100, isi + (tahan ? 3.4 : -5))); b.style.setProperty("--isi", isi + "%"); if (isi >= 100) beres(); }, 50); jam.push(t);
    });
  }

  /* ================= ADEGAN ================= */
  const MAIN = {
    async 1() {
      await panggung("kabin"); sfx("pesawat");
      await kata("umum", "まもなく羽田空港[はねだくうこう]に着陸[ちゃくりく]します。", "Sebentar lagi mendarat di Haneda.");
      await sentuh("sabuk", "Ketuk sabuk pengamanmu untuk memakainya.", dialog("pramugari", "シートベルトをお締[し]めください。", "Silakan kencangkan sabuk pengaman."), "シートベルト");
      T.aksi("pasang");
      await sentuh("jendela", "Sudah terpasang (カチッ). Sekarang lihat ke luar jendela.", "", "窓[まど]");
      T.aksi("turun"); bicarakan("窓[まど]の外[そと]を見[み]てください。東京[とうきょう]です。");
      await lanjut(dialog("pramugari", "窓[まど]の外[そと]をご覧[らん]ください。東京[とうきょう]です。", "Silakan lihat ke luar jendela. Itu Tokyo.", 0), "Pesawat mendarat →");
      sfx("pesawat"); T.aksi("berhenti"); await aturan(1, "Tunggu lampunya padam ✓");
      T.aksi("padam"); sfx("benar");
      await sentuh("tas", "Pesawat sudah berhenti dan lampunya padam. Ambil tasmu di atas.", dialog("pramugari", "お忘[わす]れ物[もの]のないようにご注意[ちゅうい]ください。", "Pastikan tidak ada barang yang tertinggal."), "かばん");
      sfx("koper"); await T.aksi("ambil");
      await kata("pramugari", "ご利用[りよう]ありがとうございました。", "Terima kasih sudah terbang bersama kami.", "Keluar pesawat →");
    },
    async 2() {
      await panggung("lorong");
      await kata("bandara", "足元[あしもと]にご注意[ちゅうい]ください。", "Perhatikan langkah Anda.", "Jalan lewat garbarata →");
      sfx("pintu"); await T.aksi("maju");
      const simpang = [
        [["到着[とうちゃく]", "🛬"], ["出発[しゅっぱつ]", "🛫"], "kiri", "Kamu baru mendarat. Ikuti papan 到着 (kedatangan)."],
        [["乗[の]り継[つ]ぎ", "🔁"], ["入国審査[にゅうこくしんさ]", "🛂"], "kanan", "Kamu masuk ke Jepang, bukan transit. Ikuti 入国審査."],
        [["出口[でぐち]", "🚪"], ["お手洗[てあら]い", "🚻"], "kiri", "Lorong terakhir: cari 出口 (pintu keluar), lewat imigrasi dulu."],
      ];
      for (const [i, [kiri, kanan, benar, tugas]] of simpang.entries()) {
        const gbrPapan = ([j, ikon]) => [polos(j), ikon];
        await panggung("lorong", { tahap: i + 1, kiri: gbrPapan(kiri), kanan: gbrPapan(kanan) });
        const p = panel(`<p class="tb-tugas">${esc(tugas)}</p><p class="tb-arti">Ketuk papan petunjuk di gambar. <span lang="ja">⬅ ${furi(kiri[0])}</span> (${romaHtml(kiri[0]).replace("tb-roma", "tb-roma tb-sebaris")}) · <span lang="ja">➡ ${furi(kanan[0])}</span> (${romaHtml(kanan[0]).replace("tb-roma", "tb-roma tb-sebaris")})</p><p class="tb-salah" role="status"></p>`);
        const pasang = T.pilih([["kiri", polos(kiri[0])], ["kanan", polos(kanan[0])]]);
        await new Promise(r => { const g = gen, lepas = pasang((k) => {
          if (!hidup(g)) return;
          if (k !== benar) { sfx("salah"); p.querySelector(".tb-salah").textContent = `Bukan ke situ: ${polos((k === "kiri" ? kiri : kanan)[0])}.`; return; }
          sfx("benar"); lepas(); r();
        }); });
        await T.aksi("maju", benar);
      }
      await panggung("lorong", { tahap: 3, kiri: ["入国審査", "🛂"], kanan: ["案内", "ℹ️"] });
      await kata("bandara", "この通路[つうろ]をまっすぐ進[すす]んでください。", "Silakan terus lurus di lorong ini.", "Ke imigrasi →");
      await T.aksi("maju");
    },
    async 3() {
      await panggung("imigrasi");
      await sentuh("garis", "Antrean panjang. Ketuk garis kuning untuk antre di belakangnya.", catat("📋 Aturan", ADEGAN[2].aturan));
      await panggung("imigrasi", { maju: 1 });
      await kata("petugas", "次[つぎ]の方[かた]、どうぞ。", "Berikutnya, silakan.", "Maju ke loket →");
      await panggung("imigrasi", { maju: 2 });
      await kodeQR();
      await tanya("petugas", "パスポートをお願[ねが]いします。", "Tolong paspornya.", [["はい、どうぞ。", "Ini, silakan.", 1], ["五時[ごじ]に起[お]きます。", "Saya bangun jam lima.", 0]]);
      await sidikJari();
      await sentuh("kamera", "Ketuk kamera untuk foto wajah.", dialog("petugas", "カメラを見[み]てください。", "Tolong lihat ke kamera."), "カメラ");
      T.aksi("jepret"); sfx("pilih"); await jeda(700);
      await tanya("petugas", "日本[にほん]に来[き]た目的[もくてき]は何[なん]ですか。", "Apa tujuan Anda datang ke Jepang?", [["働[はたら]くために来[き]ました。", "Saya datang untuk bekerja.", 1], ["昨日[きのう]、カレーを食[た]べました。", "Kemarin saya makan kari.", 0]]);
      await tanya("petugas", "どのくらい日本[にほん]にいますか。", "Berapa lama Anda akan di Jepang?", [["五年[ごねん]の予定[よてい]です。", "Rencananya lima tahun.", 1], ["七時半[しちじはん]です。", "Jam setengah delapan.", 0]]);
      await kata("petugas", "はい、けっこうです。あちらでカードを受[う]け取[と]ってください。", "Baik, cukup. Silakan ambil kartu Anda di sana.", "Ke loket kartu →");
    },
    async 4() {
      await panggung("loket");
      await sentuh("mesin", "Petugas siap mencetak. Ketuk mesin cetak kartu.", dialog("petugas", "カードを作[つく]りますので、少々[しょうしょう]お待[ま]ちください。", "Kartunya saya buatkan, mohon tunggu sebentar."), "印刷機[いんさつき]");
      sfx("koper"); panel(`<p class="tb-tugas">🖨️ Kartu sedang dicetak…</p>`); await T.aksi("cetak"); await jeda(500); sfx("lulus");
      const kolom = [["氏名[しめい]", esc(nama().toUpperCase()), "氏名 = nama lengkap, ditulis sama seperti di paspor."],
        ["国籍[こくせき]・地域[ちいき]", "インドネシア", "国籍・地域 = kewarganegaraan atau wilayah asal."],
        ["在留資格[ざいりゅうしかく]", furi("特定技能[とくていぎのう]１号[ごう]"), "在留資格 = status tinggal. 特定技能1号 = pekerja berketerampilan tertentu tingkat 1."],
        ["在留期間[ざいりゅうきかん]", furi("１年[ねん]"), "在留期間 = masa tinggal. Perpanjang sebelum habis (在留期間更新)."]];
      q(".tb-panggung").insertAdjacentHTML("beforeend", `<div class="tb-menutupi"><div class="tb-krt"><h4><span lang="ja">${furi("在留[ざいりゅう]カード")}</span><em>みほん · CONTOH</em></h4>${kolom.map(([j, v], i) => `<button type="button" data-kolom="${i}"><span lang="ja">${furi(j)}</span><b lang="ja">${v}</b></button>`).join("")}<span class="tb-cap" aria-hidden="true">みほん</span></div></div>`);
      const atas = dialog("petugas", "在留[ざいりゅう]カードです。いつも持[も]っていてください。", "Ini kartu izin tinggal. Selalu bawa.");
      const p = panel(`${atas}<p class="tb-tugas">👆 Ketuk keempat kolom kartu untuk tahu artinya. <span data-n>0/4</span></p><div data-arti></div><button class="tb-btn" data-lanjut disabled>Simpan kartu →</button>`), sudah = new Set();
      el.querySelectorAll("[data-kolom]").forEach(b => { b.onclick = () => {
        const i = +b.dataset.kolom; sudah.add(i); b.classList.add("sudah"); bicarakan(kolom[i][0], "c"); sfx("pilih");
        p.querySelector("[data-arti]").innerHTML = `<div class="tb-catat">${esc(kolom[i][2])}</div>`; p.querySelector("[data-n]").textContent = sudah.size + "/4"; p.querySelector("[data-lanjut]").disabled = sudah.size < 4; p.scrollTop = p.scrollHeight;
      }; });
      await klik(p.querySelector("[data-lanjut]"));
      q(".tb-menutupi").remove(); await aturan(4, "Kartu kusimpan di dompet ✓");
    },
    async 5() {
      await panggung("bagasi"); sfx("koper");
      const semua = acak(["青", "赤"].flatMap(w => [true, false].flatMap(b => ["リボン", "シール"].map(t => ({ w, b, t }))))), mau = semua[Math.floor(Math.random() * semua.length)];
      const ciri = `${mau.w}[${mau.w === "青" ? "あお" : "あか"}]くて${mau.b ? "大[おお]きい" : "小[ちい]さい"}スーツケースです。${mau.t === "リボン" ? "黄色[きいろ]いリボンがついています。" : "星[ほし]のシールがついています。"}`;
      const arti = `Koper ${mau.w === "青" ? "biru" : "merah"} yang ${mau.b ? "besar" : "kecil"}. ${mau.t === "リボン" ? "Ada pita kuningnya." : "Ada stiker bintangnya."}`;
      bicarakan("あなたの荷物[にもつ]は、" + ciri);
      const p = panel(`<span class="tb-siapa">👩 Kak Nisa (pesan di HP)</span><p class="tb-jp" lang="ja">「${furi(ciri)}」 <button class="tb-spk" data-jp="${esc(ciri)}" data-s="w" aria-label="Dengarkan lagi">🔊</button></p>${romaHtml("", `${mau.w === "青" ? "Aokute" : "Akakute"} ${mau.b ? "ōkii" : "chiisai"} sūtsukēsu desu. ${mau.t === "リボン" ? "Kiiroi ribon ga tsuite imasu." : "Hoshi no shīru ga tsuite imasu."}`)}<details open><summary>Bantuan arti</summary><p class="tb-arti">${esc(arti)}</p></details><p class="tb-tugas">👆 Ketuk kopermu di ban berjalan.</p><p class="tb-salah" role="status"></p>`);
      const ban = T.koper(semua);
      const pilih = await new Promise(r => { const g = gen; ban.saatDipilih((n) => {
        if (!hidup(g)) return;
        if (semua[n] !== mau) { sfx("salah"); bicarakan("それは他[ほか]のお客様[きゃくさま]の荷物[にもつ]です。", "c"); p.querySelector(".tb-salah").innerHTML = `<span lang="ja">${furi("それは他[ほか]のお客様[きゃくさま]の荷物[にもつ]です。")}</span> (Itu bagasi penumpang lain.)`; return; }
        r(n);
      }); });
      sfx("koper"); await ban.ambil(pilih); sfx("lulus");
      await lanjut(`${dialog("nisa", "見[み]つかってよかったですね。", "Syukurlah kopernya ketemu.")}<p class="tb-arti">手荷物 = bagasi. Koper sudah di troli.</p>`, "Dorong troli ke bea cukai →");
    },
    async 6() {
      await panggung("cukai");
      await tanya("petugas", "申告[しんこく]するものはありますか。", "Ada barang yang perlu dilaporkan?", [["いいえ、ありません。", "Tidak ada.", 1], ["はい、友達[ともだち]へのお土産[みやげ]だけです。", "Ya, cuma oleh-oleh untuk teman.", 1], ["五時[ごじ]に起[お]きます。", "Saya bangun jam lima.", 0]]);
      await sentuh("tas", "Petugas ingin memeriksa. Ketuk kopermu untuk membukanya.", dialog("petugas", "かばんの中[なか]を見[み]せてください。", "Tolong perlihatkan isi tasnya."), "スーツケース");
      await T.aksi("buka");
      const barang = acak([["👕", "服[ふく]", 0], ["🍫", "チョコレート", 0], ["🥩", "お肉[にく]", 1], ["📚", "本[ほん]", 0], ["🧴", "シャンプー", 0], ["👟", "靴[くつ]", 0]]);
      const p = panel(`<p class="tb-tugas">Satu barang tidak boleh dibawa masuk ke Jepang. Yang mana?</p><p class="tb-salah" role="status"></p><div class="tb-isian">${barang.map(([g, n, x]) => `<button type="button" data-x="${x}"><i aria-hidden="true">${g}</i><span lang="ja">${furi(n)}</span>${romaHtml(n)}</button>`).join("")}</div>`);
      await new Promise(r => { const g = gen; p.querySelectorAll("[data-x]").forEach(b => { b.onclick = () => { if (!hidup(g)) return; if (b.dataset.x === "0") { b.disabled = true; sfx("salah"); p.querySelector(".tb-salah").textContent = "Itu boleh dibawa. Yang dilarang berbingkai hijau."; p.querySelector('[data-x="1"]').classList.add("tb-benar"); return; } sfx("lulus"); r(); }; }); });
      await kata("petugas", "お肉[にく]は日本[にほん]に持[も]ち込[こ]めません。", "Daging tidak bisa dibawa masuk ke Jepang.", "わかりました。", catat("📋 Aturan", ADEGAN[5].aturan), "Baik, mengerti.");
      await kata("petugas", "はい、どうぞお通[とお]りください。日本[にほん]へようこそ。", "Silakan lewat. Selamat datang di Jepang.", "Ke pintu kedatangan →");
    },
    async 7() {
      const papan = (nama().split(/\s+/)[0] || "Kamu").slice(0, 10);
      await panggung("jemput", { papan });
      await sentuh("nisa", `Cari penjemputmu: ketuk orang yang memegang papan bertuliskan namamu (${nama().split(/\s+/)[0]}).`);
      await T.aksi("dekati");
      await tanya("nisa", "登録支援機関[とうろくしえんきかん]の者[もの]です。お待[ま]ちしていました。", "Saya dari lembaga pendukung terdaftar. Sudah menunggu Anda.", [["はじめまして。よろしくお願[ねが]いします。", "Salam kenal. Mohon bantuannya.", 1], ["昨日[きのう]、カレーを食[た]べました。", "Kemarin saya makan kari.", 0]]);
      await tanya("nisa", "ニサです。荷物[にもつ]を持[も]ちましょうか。", "Saya Nisa. Mau saya bawakan barangnya?", [["ありがとうございます。お願[ねが]いします。", "Terima kasih, tolong ya.", 1], ["大丈夫[だいじょうぶ]です。自分[じぶん]で持[も]ちます。", "Tidak usah, saya bawa sendiri.", 1], ["いただきます。", "Selamat makan.", 0]]);
      await kata("nisa", "車[くるま]で千駄木[せんだぎ]まで送[おく]ります。こちらです。", "Saya antar pakai mobil sampai Sendagi. Lewat sini.", "Naik mobil →", `<p class="tb-arti">出迎え = penjemputan. Kak Nisa akan membantumu selama awal tinggal di Jepang.</p>`);
    },
    async 8() {
      const panelMobil = [
        ["sabuk", "🚗 Sabuk", "まず、シートベルトを締[し]めてください。後[うし]ろの席[せき]でも必要[ひつよう]ですよ。", "Pertama, pakai sabuk pengaman. Di kursi belakang juga wajib, lho.", "Di Jepang semua penumpang wajib memakai sabuk, termasuk di kursi belakang.", "はい、締[し]めました。", "Sudah saya pasang."],
        ["kiri", "⬅️ Jalur kiri", "日本[にほん]では、車[くるま]は左側[ひだりがわ]を走[はし]ります。", "Di Jepang, mobil melaju di sisi kiri.", "Kendaraan di jalur kiri. Saat menyeberang, lihat ke kanan dulu. Sepeda juga di kiri.", "インドネシアと同[おな]じですね。", "Sama seperti Indonesia, ya."],
        ["menara", "🗼 Tokyo Tower", "あれが東京[とうきょう]タワーです。緊急[きんきゅう]のとき、救急[きゅうきゅう]は１１９番[ばん]、警察[けいさつ]は１１０番[ばん]です。", "Itu Tokyo Tower. Kalau darurat: ambulans 119, polisi 110.", "119 juga untuk pemadam kebakaran. Telepon ini gratis.", "覚[おぼ]えておきます。", "Akan saya ingat."],
        ["toko", "🏪 Konbini & stasiun", "駅[えき]の近[ちか]くにコンビニがあります。支払[しはら]いもＡＴＭも使[つか]えて、便利[べんり]ですよ。", "Dekat stasiun ada minimarket. Bisa bayar tagihan dan pakai ATM, praktis lho.", "Di kereta, setel HP ke mode senyap (マナーモード) dan jangan menelepon.", "便利[べんり]ですね。", "Praktis, ya."],
        ["rumah", "🏠 Sendagi", "もうすぐ千駄木[せんだぎ]です。ゴミは曜日[ようび]ごとに分[わ]けて出[だ]してくださいね。", "Sebentar lagi Sendagi. Sampah dipilah dan dibuang sesuai harinya, ya.", "Buang pagi hari di tempat sampah (ゴミ置き場) sesuai jadwal daerahmu.", "はい、わかりました。", "Baik, mengerti."],
      ];
      for (const [i, [k, judul, jp, arti, catatan, jawab, artiJawab]] of panelMobil.entries()) {
        await panggung("mobil", { latar: k });
        const atas = `<p class="tb-tugas">${judul} · ${i + 1}/${panelMobil.length}</p>${dialog("nisa", jp, arti)}`;
        if (k === "sabuk") { sfx("mobil"); await sentuh("sabuk", "Ketuk sabuk pengamanmu.", atas, "シートベルト"); T.aksi("pasang"); }
        await lanjut(`${k === "sabuk" ? `<p class="tb-tugas">✓ ${judul}</p>` : atas}<div class="tb-catat">${esc(catatan)}</div>`, jawab, artiJawab);
      }
    },
  };

  async function jalankan(n) {
    berhenti(); const g = gen, a = ADEGAN[n - 1]; el.dataset.n = n;
    simpan(opsi.sekali ? { l: [n] } : { a: n });
    q("[data-judul]").innerHTML = `<small>Adegan ${n}/${ADEGAN.length} · <span lang="ja">${furi(a.jp)}</span></small><b>${esc(a.judul)}</b>`;
    q(".tb-kata").innerHTML = a.kata.map(([j, arti]) => `<button type="button" data-jp="${esc(j)}" data-s="w"><b lang="ja">${furi(j)}</b>${romaHtml(j)}<small>${esc(arti)}</small></button>`).join("");
    q(".tb-kata").scrollLeft = 0;
    q(".tb-menutupi")?.remove(); panel(`<p class="tb-tugas">Menyiapkan…</p>`);
    const t = await siap; if (!hidup(g)) return; T = t;
    await MAIN[n](); if (hidup(g)) maju(n);
  }
  function maju(n) {
    if (!opsi.sekali && n < LAYAR) return jalankan(n + 1);
    const s = opsi.selesai; tutup(); s?.(false);
  }
  function main(n = 1, o = {}) {
    pasangCss(); tutup(); opsi = o; const r = root(); if (!r) return;
    r.insertAdjacentHTML("beforeend", `<div class="tb" role="dialog" aria-label="Cerita kedatangan"><div class="tb-isi"><div class="tb-atas"><div data-judul></div>${tombolRoma()}<button type="button" data-buku aria-label="Kosakata">📚</button><button type="button" data-lewat>Lewati ⏭</button></div>${tombolSemua()}<div class="tb-kata"></div><div class="tb-panggung"></div><div class="tb-panel" aria-live="polite"></div></div></div>`);
    el = r.lastElementChild;
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || !el) return;
      if (b.dataset.jp) bicarakan(b.dataset.jp, b.dataset.s);
      else if (b.hasAttribute("data-lewat")) { sfx("pilih"); maju(+el.dataset.n); }
      else if (b.hasAttribute("data-buku")) bukaBuku({ ulang: (n) => { if (n <= LAYAR) return jalankan(n); const p = opsi.peta; tutup(); p?.(n); }, lewati: opsi.sekali ? null : () => { const s = opsi.selesai; tutup(); s?.(true); } });
    });
    const w = r.lastElementChild.querySelector(".tb-panggung");
    siap = buat3D(w, { kar: kar(), nama: nama(), hemat: localStorage.getItem("shirose-dunia-grafik") === "hemat" }).then(t => { if (!w.isConnected) t.tutup(); return t; });
    jalankan(Math.max(1, Math.min(LAYAR, n)));
  }
  return { main, tutup };
}
