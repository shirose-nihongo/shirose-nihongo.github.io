/* =====================================================================
 * JFT · PPT resmi (menu orbit SLIDE) + Latihan Dengar (menu orbit CHOUKAI)
 *  - PPT resmi Japan Foundation: gambar slide + hotspot audio + isi jawaban
 *  - Choukai JFT: audio saja per bab
 * Route: #jft-slide/{ir0|ir1|ir2}, #jft-ppt/{id}, #jft-dengar/{ir0|ir1|ir2}
 * ===================================================================== */
const S = () => window.__SHIROSE_STATE || window.state || {};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rb = (s) => esc(s).replace(/([一-鿿々]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>").replace(/\[([^\]]+)\]/g, "");
const plain = (s) => String(s ?? "").replace(/\[[^\]]*\]/g, "");
const LS = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const LV = {
  ir0: { jp: "入門", ke: "A1", nama: "Nyuumon · A1", file: "いろどり入門", url: "starter-5", dir: "2024/08" },
  ir1: { jp: "初級1", ke: "A2", nama: "Shokyuu 1 · A2", file: "いろどり初級1", url: "elementary-1-8", dir: "" },
  ir2: { jp: "初級2", ke: "A2", nama: "Shokyuu 2 · A2", file: "いろどり初級2", url: "", dir: "" },
};
const cache = {};
const dat = async (u) => cache[u] || (cache[u] = fetch(u).then(r => r.json()).catch(() => []));
const lvKini = () => (LV[S().level] ? S().level : "ir0");
const tabLv = (rute, lv) => Object.keys(LV).map(l => `<button class="${l === lv ? "on" : ""}" onclick="route('${rute}/${l}')">${LV[l].ke} · ${LV[l].jp}</button>`).join("");

/* ---------- daftar PPT ---------- */
async function renderList(lvIn) {
  if (!S().user) { setTimeout(() => route("login"), 0); return '<div class="loading">Memuat…</div>'; }
  const lv = LV[lvIn] ? lvIn : lvKini();
  const idx = (await dat("./data/jft/ppt/index.json")).filter(x => x.lv === lv);
  return `
  <div class="jfs-wrap">
    <div class="panel">
      <h2>📽️ Slide PPT — ${LV[lv].nama}</h2>
      <div class="jfs-tabs">${tabLv("jft-slide", lv)}</div>
      <p style="color:var(--gray);font-size:14px;margin:8px 0">Ketuk ikon 🔊 di slide untuk memutar audio.</p>
      <div class="jfs-grid">${idx.map(x => `<button class="jfs-bab" onclick="route('jft-ppt/${x.id}')"><b>Bab ${x.bab}</b><small>PPT</small></button>`).join("") || "<small>Belum ada PPT untuk level ini.</small>"}</div>
      <div class="jfs-links" style="margin-top:14px">
        <a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.irodori.jpf.go.jp/">🌐 Situs sumber resmi</a>
      </div>
      <small style="color:var(--gray-dim)">Sumber PPT &amp; audio: “Irodori”, © The Japan Foundation.</small>
    </div>
  </div>`;
}

const AK = (id) => `jfs_ans_${id}`;
const ansGet = (id) => { try { return JSON.parse(LS.get(AK(id), "{}")) || {}; } catch (e) { return {}; } };
const ansSet = (id, o) => LS.set(AK(id), JSON.stringify(o));
let ISI = false;
let DG = null;
function dgStop() { if (DG) { try { DG.a.pause(); } catch (e) {} DG.b?.classList.remove("on"); DG = null; } }
async function renderDengar(lv) {
  if (!S().user) { setTimeout(() => route("login"), 0); return '<div class="loading">Memuat…</div>'; }
  const idx = (await dat("./data/jft/ppt/index.json")).filter(x => x.lv === lv);
  return `<div class="panel"><h2>🎧 聴解 Choukai JFT</h2>
    <p style="color:var(--gray);font-size:13px">Cuma audio. Tanpa naskah, soal, atau jawaban. Ketuk ▶ untuk memutar, ketuk lagi untuk berhenti.</p>
    <div class="jfs-tabs">${tabLv("jft-dengar", lv)}</div>
    ${idx.map(x => `<details class="jfs-dg" ontoggle="if(this.open)JFTS.dgBuka('${x.id}',this)"><summary><b>${esc(x.judul)}</b></summary><div class="jfs-dgbox">Memuat…</div></details>`).join("") || "<small>Belum ada audio.</small>"}
    <small style="display:block;margin-top:10px;color:var(--gray-dim)">Sumber audio: “Irodori”, © The Japan Foundation.</small>
    <div style="margin-top:12px"><button class="btn ghost" onclick="route('home')">← Kembali</button></div></div>`;
}
const JFTS = window.JFTS = {
  isi() { ISI = !ISI; document.getElementById("jfs-isi")?.classList.toggle("gold", ISI); ppPaint(); },
  isiTulis(k, v, x, y, w, h) { const all = ansGet(PP.id), A = all[PP.i] = all[PP.i] || {}; const e = A[k] = A[k] || {}; e.v = v; if (k[0] === "c") e.p = { x, y, w, h }; ansSet(PP.id, all); },
  isiHapus(k) { const all = ansGet(PP.id); if (all[PP.i]) delete all[PP.i][k]; ansSet(PP.id, all); ppPaint(); },
  isiBaru(ev) {
    if (!ISI || ev.target.closest(".jfs-hot,.jfs-fld")) return;
    const r = ev.currentTarget.getBoundingClientRect(), x = Math.min(((ev.clientX - r.left) / r.width) * 100 - 4, 88), y = Math.max(((ev.clientY - r.top) / r.height) * 100 - 2.5, 0);
    const all = ansGet(PP.id), A = all[PP.i] = all[PP.i] || {}; const k = "c" + Date.now().toString(36);
    A[k] = { v: "", p: { x: +x.toFixed(2), y: +y.toFixed(2), w: 9, h: 5.5 } }; ansSet(PP.id, all); ppPaint();
    document.querySelector(`#jfs-ppt .jfs-fld:last-child input`)?.focus();
  },
  isiReset() { if (!confirm("Hapus semua jawaban di bab ini?")) return; ansSet(PP.id, {}); ppPaint(); },
  async dgBuka(id, el) {
    const box = el.querySelector(".jfs-dgbox"); if (box.dataset.ok) return;
    const m = await fetch(`./data/jft/ppt/${id}/m.json`).then(r => r.json()).catch(() => null);
    if (!m) { box.textContent = "Gagal memuat."; return; }
    const au = [...new Set(m.slides.flatMap(s => s.au.map(a => a.src)))].sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)));
    box.dataset.ok = 1;
    box.innerHTML = au.map((a, i) => `<button class="jfs-dgb" onclick="JFTS.dgPutar('${id}','${a}',this)">▶ ${i + 1}</button>`).join("");
  },
  dgPutar(id, src, b) {
    const sama = DG && DG.b === b; dgStop(); if (sama) return;
    const a = new Audio(`./data/jft/ppt/${id}/${src}`); DG = { a, b }; b.classList.add("on");
    a.onended = a.onerror = () => { b.classList.remove("on"); if (DG && DG.a === a) DG = null; }; a.play().catch(() => b.classList.remove("on"));
  },
  ppGo(d) { if (!PP) return; ppStop(); PP.i = Math.max(0, Math.min(PP.m.slides.length - 1, PP.i + d)); ppPaint(); },
  ppPlay(k, el) { if (!PP) return; if (el?.classList.contains("on")) { ppStop(); return; } ppPlay(PP.m.slides[PP.i].au[k].src, el); },
  ppAll() { if (!PP) return; const au = PP.m.slides[PP.i].au; const hs = [...document.querySelectorAll(".jfs-hot")]; const run = (k) => { if (k >= au.length) return; ppPlay(au[k].src, hs[k], () => run(k + 1)); }; run(0); },
  full() { const w = document.getElementById("jfs-wrap"); if (document.fullscreenElement) document.exitFullscreen(); else w?.requestFullscreen?.(); },
};
/* ---------- viewer PPT resmi (gambar slide + hotspot audio dari PPTX) ---------- */
let PP = null, ppAudio = null;
async function renderPpt(id) {
  const st = S();
  if (!st.user) { setTimeout(() => route("login"), 0); return '<div class="loading">Memuat…</div>'; }
  const m = await fetch(`./data/jft/ppt/${id}/m.json`).then(r => r.json()).catch(() => null);
  if (!m) return '<div class="panel">PPT tidak ditemukan.</div>';
  const info = ((await dat("./data/jft/ppt/index.json")).find(x => x.id === id)) || { judul: id, lv: "ir0" };
  ISI = false;
  PP = { id, m, i: PP && PP.id === id ? PP.i : 0, info };
  setTimeout(() => { ppPaint(); ppBind(); }, 0);
  return `
  <div class="jfs-wrap" id="jfs-wrap">
    <div class="jfs-top">
      <button class="btn ghost sm" onclick="route('jft-slide/${info.lv}')">← Daftar</button>
      <span id="jfs-pos" style="font-weight:700;color:var(--gray)"></span>
      <span class="jfs-tools"><button class="btn ghost sm" id="jfs-isi" onclick="JFTS.isi()">✍️ Isi jawaban</button><button class="btn ghost sm" onclick="JFTS.ppAll()">▶ Putar semua audio</button><button class="btn ghost sm" onclick="JFTS.full()">⛶</button></span>
    </div>
    <div class="jfs-progress"><i id="jfs-bar"></i></div>
    <div class="jfs-pptbox" id="jfs-ppt"></div>
    <div class="jfs-nav"><button class="btn" onclick="JFTS.ppGo(-1)">‹ Sebelumnya</button><button class="btn gold" onclick="JFTS.ppGo(1)">Berikutnya ›</button></div>
  </div>`;
}
function ppStop() { if (ppAudio) { try { ppAudio.pause(); } catch (e) {} ppAudio = null; } document.querySelectorAll(".jfs-hot.on").forEach(x => x.classList.remove("on")); }
function ppPlay(src, el, then) {
  ppStop(); const a = ppAudio = new Audio(`./data/jft/ppt/${PP.id}/${src}`); el?.classList.add("on");
  a.onended = () => { el?.classList.remove("on"); then?.(); }; a.onerror = () => el?.classList.remove("on"); a.play().catch(() => el?.classList.remove("on"));
}
function isiHtml(sl) {
  const A = ansGet(PP.id)[PP.i] || {};
  const auto = sl.au.map((a, k) => ({ k: "a" + k, x: Math.min(a.x + a.w + 3.4, 92), y: a.y, w: 6.5, h: Math.max(a.h, 5) }));
  const own = Object.entries(A).filter(([k]) => k[0] === "c").map(([k, v]) => ({ k, ...v.p }));
  return [...auto, ...own].map(f => `<span class="jfs-fld" style="left:${f.x}%;top:${f.y}%;width:${f.w}%;height:${f.h}%"><input value="${esc((A[f.k] || {}).v || "")}" maxlength="40" autocomplete="off" oninput="JFTS.isiTulis('${f.k}',this.value,${f.x},${f.y},${f.w},${f.h})" onclick="event.stopPropagation()">${f.k[0] === "c" ? `<i onclick="event.stopPropagation();JFTS.isiHapus('${f.k}')">×</i>` : ""}</span>`).join("");
}
function ppPaint() {
  const box = document.getElementById("jfs-ppt"); if (!box || !PP) return;
  const sl = PP.m.slides[PP.i];
  box.innerHTML = `<div class="jfs-pptwrap" style="aspect-ratio:${PP.m.w}/${PP.m.h}"><img src="./data/jft/ppt/${PP.id}/${sl.img}" alt="Slide ${PP.i + 1}" draggable="false">${sl.au.map((a, k) => `<button class="jfs-hot" data-k="${k}" title="Putar audio" style="left:${a.x}%;top:${a.y}%;width:${a.w}%;height:${a.h}%" onclick="JFTS.ppPlay(${k},this)"></button>`).join("")}${ISI ? isiHtml(sl) : ""}</div>`;
  document.getElementById("jfs-pos").textContent = `${PP.i + 1} / ${PP.m.slides.length}`;
  document.getElementById("jfs-bar").style.width = `${((PP.i + 1) / PP.m.slides.length) * 100}%`;
}
function ppBind() {
  if (!window.__jfsPpKey) { window.__jfsPpKey = true; document.addEventListener("keydown", (e) => { if (!document.getElementById("jfs-ppt")) return; if (e.key === "ArrowRight") JFTS.ppGo(1); else if (e.key === "ArrowLeft") JFTS.ppGo(-1); }); }
  const b = document.getElementById("jfs-ppt"); if (!b) return; let x0 = 0;
  b.addEventListener("click", (e) => { if (e.target.closest(".jfs-pptwrap")) JFTS.isiBaru({ target: e.target, currentTarget: e.target.closest(".jfs-pptwrap"), clientX: e.clientX, clientY: e.clientY }); });
  b.addEventListener("touchstart", (e) => { x0 = e.changedTouches[0].clientX; }, { passive: true });
  b.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - x0; if (!ISI && Math.abs(dx) > 70) JFTS.ppGo(dx < 0 ? 1 : -1); }, { passive: true });
}
window.addEventListener("hashchange", () => { ppStop(); dgStop(); });
export const JFTS_ROUTES = {
  "jft-dengar": (p) => { const v = Array.isArray(p) ? p[0] : String(p || ""); return renderDengar(v in LV ? v : lvKini()); },
  "jft-ppt": (p) => renderPpt(Array.isArray(p) ? p[0] : String(p || "")),
  "jft-slide": (p) => renderList(String(Array.isArray(p) ? p[0] : p || "").split("/")[0]),
};
