/* Istilah di pembahasan JFT bisa diketuk -> rangkuman singkat (bunpou / kosakata / kanji) + simpan ke Rangkuman JFT.
 * Sumber hanya JSON statis ir0-ir2; tidak ada baca Firestore. */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rb = (s) => esc(s).replace(/([㐀-鿿々]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
const polos = (s) => String(s ?? "").replace(/\[[^\]]*\]/g, "");
const NAMA = { ir0: "Nyuumon", ir1: "Shokyuu 1", ir2: "Shokyuu 2" };
const JENIS = { bunpou: "Bunpou", kosakata: "Kosakata", kanji: "Kanji" };
const KJ = /[㐀-鿿々]/, HIRA = /^[ぁ-ゖー]+$/, KATA = /^[ァ-ヺー]+$/, JP = /[ぁ-ゖァ-ヺ㐀-鿿]/;
const getJ = (u) => fetch(u).then(r => r.ok ? r.json() : []).catch(() => []);
/* frasa umum yang hampir selalu cuma bagian kalimat, bukan pola yang perlu dibuka */
const LEWATI = new Set(["ですか", "ですね", "ですよ", "ました", "ません", "ますか", "ください", "でした", "じゃない"]);

/** potongan Jepang dari judul pola: "V-てもいいですか" -> "てもいいですか" */
export function potonganPola(kata) {
  const out = new Set();
  polos(kata).replace(/（[^（）]*）|\([^()]*\)|【[^】]*】|[①-⑨]/g, " ")
    .split(/V[12]?[-－]?(?:（[ら]*れ）)?|N[12]?|S[12]?|ナA|イA|[A-Za-z0-9０-９]+|[／/・、。…～〜＋+\-－？?！!：:「」\s]/)
    .forEach(f => { if (f.length >= 3 && [...f].every(c => JP.test(c) || c === "ー") && !LEWATI.has(f)) out.add(f); });
  return [...out];
}
let _kamus = null;
export function muatKamus() {
  return _kamus || (_kamus = (async () => {
    const M = new Map(), stem = new Map(); let maks = 1;
    const tambah = (key, e, m = M) => { if (!key) return; const a = m.get(key) || []; if (a.length < 3 && !a.some(x => x.jp === e.jp && x.arti === e.arti)) a.push(e); m.set(key, a); maks = Math.max(maks, key.length); };
    for (const lv of ["ir0", "ir1", "ir2"]) {
      const [bun, kos, kan] = await Promise.all(["bunpou", "kosakata", "kanji"].map(t => getJ(`./data/${t}-${lv}.json`)));
      bun.forEach(b => { const e = { t: "bunpou", lv, bab: b.bab, no: b.no, jp: polos(b.kata || b.pola), judul: b.pola, arti: b.arti, ket: b.penjelasan, rumus: b.rumus || [], contoh: b.contoh, ct: b.arti_contoh }; potonganPola(b.kata || b.pola).forEach(f => tambah(f, e)); });
      kos.forEach(k => {
        if (!k.kata || !k.arti) return;
        const e = { t: "kosakata", lv, bab: k.bab, jp: k.kata, judul: k.kata, kana: k.kana, arti: k.arti };
        [k.kata, k.kana].forEach(v => String(v || "").replace(/（[^（）]*）|\([^()]*\)|[～〜]/g, "").split(/[／/]/).forEach(w => {
          w = w.replace(/[\s　。、！？]/g, "");
          if (w.length < 2 || (HIRA.test(w) && (w.length < 3 || LEWATI.has(w)))) return;
          tambah(w, e);
          const akhir = w[w.length - 1];   // kata berkanji tanpa huruf akhir supaya bentuk ubahan tetap tertaut (帰り, 帰る)
          if (w.length >= 3 && HIRA.test(akhir) && KJ.test(w.slice(0, -1))) tambah(w.slice(0, -1), e, stem);
        }));
      });
      kan.forEach(k => {
        tambah(k.k, { t: "kanji", lv, bab: k.bab, jp: k.k, judul: k.k, arti: k.a, on: k.on, kun: k.kun, c: k.c || [] });
        (k.c || []).forEach(c => { if (c.c && c.r && c.c.length >= 2 && KJ.test(c.c)) { if (!M.has(c.c)) tambah(c.c, { t: "kosakata", lv, bab: k.bab, jp: c.c, judul: c.c, kana: c.r, arti: c.a }); } });
      });
    }
    for (const [k, v] of stem) if (!M.has(k)) M.set(k, v);
    return { M, maks: Math.min(maks, 16) };
  })());
}
export function pecah(teks, D) {
  const out = []; let buf = "", i = 0;
  const flush = () => { if (buf) { out.push({ t: buf }); buf = ""; } };
  while (i < teks.length) {
    let hit = "", ujung = i;
    if (JP.test(teks[i])) {
      // calon frasa boleh melewati satu spasi pemisah kata: "いって らっしゃい" dicocokkan sebagai いってらっしゃい
      const calon = []; let s = "", j = i;
      while (j < teks.length && s.length < D.maks) { if (/[ 　]/.test(teks[j])) { if (!JP.test(teks[j + 1] || "")) break; j++; continue; } s += teks[j++]; calon.push([s, j]); }
      for (let c = calon.length - 1; c >= 0 && !hit; c--) {
        const [k, akhirPos] = calon[c], es = D.M.get(k); if (!es) continue;
        const sebelum = teks[i - 1] || "", sesudah = teks[akhirPos] || "";
        // kata yang isinya hiragana saja harus mulai di batas kata (soal JFT memakai spasi antar kata)
        if (HIRA.test(k) && es.every(e => e.t !== "bunpou") && /[ぁ-ゖ\u3400-\u9fff]/.test(sebelum)) continue;
        // hiragana pendek yang cuma cocok dengan BACAAN kata berkanji sering salah (いって らっしゃい bukan 行って)
        if (HIRA.test(k) && k.length < 4 && es.every(e => e.t === "kosakata" && KJ.test(e.jp))) continue;
        if (KATA.test(k) && (/[ァ-ヺー]/.test(sebelum) || /[ァ-ヺー]/.test(sesudah))) continue;
        hit = k; ujung = akhirPos;
      }
    }
    if (!hit) { buf += teks[i++]; continue; }
    flush(); out.push({ t: teks.slice(i, ujung), key: hit }); i = ujung;
  }
  flush(); return out;
}
const SEL = ".jft-rv .q, .jft-rv .a, .jft-rv .n, .jft-rv .jft-jelas, .jft-rv .jft-passage, .jft-rv .jft-pre";
export async function tautkanIstilah(root) {
  if (!root || root.dataset.ist) return; root.dataset.ist = "1";
  const D = await muatKamus();
  const tanda = (el, key) => { el.classList.add("jft-ist"); el.dataset.key = key; el.tabIndex = 0; el.setAttribute("role", "button"); };
  // kata berfurigana: seluruh <ruby> jadi satu tombol
  root.querySelectorAll(SEL).forEach(box => box.querySelectorAll("ruby").forEach(r => { const k = r.firstChild && r.firstChild.nodeValue; if (k && D.M.has(k) && !r.closest(".jft-ist")) tanda(r, k); }));
  const sudah = new Set();
  for (const box of root.querySelectorAll(SEL)) {
    const tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest("ruby,rt,svg,button,.jft-ist") || !JP.test(n.nodeValue) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; let n; while ((n = tw.nextNode())) if (!sudah.has(n)) nodes.push(n);
    for (const nd of nodes) {
      const tok = pecah(nd.nodeValue, D); if (!tok.some(t => t.key)) continue;
      const fr = document.createDocumentFragment();
      tok.forEach(t => { if (!t.key) { const x = document.createTextNode(t.t); sudah.add(x); fr.append(x); return; } const s = document.createElement("span"); s.textContent = t.t; tanda(s, t.key); fr.append(s); });
      nd.replaceWith(fr);
    }
  }
}
const tutup = () => document.getElementById("jft-ist-pop")?.remove();
function kartu(e, i) {
  const isi = e.t === "bunpou"
    ? `<div class="m"><b>${rb(e.arti)}</b></div><p>${rb(e.ket)}</p>${e.rumus.length ? `<ul>${e.rumus.map(r => `<li>${rb(r)}</li>`).join("")}</ul>` : ""}${e.contoh ? `<p class="jp">${rb(e.contoh)}<br><small>${esc(e.ct)}</small></p>` : ""}`
    : e.t === "kanji"
      ? `<div class="m"><b>${esc(e.arti)}</b></div><p>On: ${esc(e.on || "-")} · Kun: ${esc(e.kun || "-")}</p>${e.c.length ? `<ul>${e.c.slice(0, 4).map(c => `<li>${esc(c.c || c.k)}（${esc(c.r)}）${esc(c.a)}</li>`).join("")}</ul>` : ""}`
      : `<p>Bacaan: <b>${esc(e.kana)}</b></p><div class="m"><b>${esc(e.arti)}</b></div>`;
  return `<section><div class="h"><span class="jp">${rb(e.judul)}</span><small>${JENIS[e.t]} · ${NAMA[e.lv]}${e.bab ? " · Bab " + e.bab : ""}</small></div>${isi}<button type="button" class="btn gold" data-rk="${i}">➕ Rangkum</button></section>`;
}
async function buka(el) {
  const D = await muatKamus(); const es = D.M.get(el.dataset.key); if (!es) return;
  tutup();
  const w = document.createElement("div"); w.id = "jft-ist-pop";
  w.innerHTML = `<div class="bg" data-tutup></div><div class="in" role="dialog" aria-label="Rangkuman istilah"><button type="button" class="x" data-tutup aria-label="Tutup">✕</button>${es.map(kartu).join("")}
    <div class="aksi"><button type="button" class="btn ghost" data-buka>📒 Buka Rangkuman JFT</button><button type="button" class="btn ghost" data-tutup>Tutup</button></div></div>`;
  w.addEventListener("click", async ev => {
    if (ev.target.closest("[data-tutup]")) return tutup();
    if (ev.target.closest("[data-buka]")) { tutup(); return window.route && window.route("jft-rangkuman"); }
    const b = ev.target.closest("[data-rk]"); if (!b || !window.rangkumCepat) return;
    const e = es[+b.dataset.rk];
    const ok = await window.rangkumCepat({ jp: e.jp, kana: e.t === "kosakata" ? e.kana : "", arti: e.arti }, `JFT ${JENIS[e.t]} ${NAMA[e.lv]}`, "jft");
    if (ok) { b.textContent = "✓ Masuk Rangkuman"; b.disabled = true; }
  });
  document.body.append(w);
}
if (typeof document !== "undefined" && !window.__jftIst) {
  window.__jftIst = true;
  const go = e => { const s = e.target.closest?.(".jft-ist"); if (!s) return; e.preventDefault(); buka(s); };
  document.addEventListener("click", go);
  document.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") go(e); else if (e.key === "Escape") tutup(); });
  window.addEventListener("hashchange", tutup);
}
