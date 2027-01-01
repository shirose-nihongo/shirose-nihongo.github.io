// Deck Hafalan ala Anki — KHUSUS GURU (dashboard guru).
// Fungsi hafalan (flashcard SRS, pilihan ganda, cocokkan, ketik) disalin dari sisi siswa, tapi isi kartu
// 100% buatan guru: input manual, tempel massal, atau impor Excel/CSV. Satu file = satu deck.
// Penyimpanan: Firestore guru_deck (guru-only) bila aturan sudah dipublish; kalau ditolak -> lokal (IndexedDB).
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DAY = 864e5, MAXB = 900000;
const rnd = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const newId = () => "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- Penyimpanan ---------- */
const IDB = {
  _db: null,
  open() { return this._db || (this._db = new Promise((ok, no) => { const r = indexedDB.open("shirose-deck-guru", 1); r.onupgradeneeded = () => r.result.createObjectStore("deck", { keyPath: "id" }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); },
  async tx(mode, fn) { const d = await this.open(); return new Promise((ok, no) => { const t = d.transaction("deck", mode), rq = fn(t.objectStore("deck")); t.oncomplete = () => ok(rq.result); t.onerror = () => no(t.error); }); },
  all() { return this.tx("readonly", s => s.getAll()); },
  get(id) { return this.tx("readonly", s => s.get(id)); },
  put(x) { return this.tx("readwrite", s => s.put(x)); },
  del(id) { return this.tx("readwrite", s => s.delete(id)); },
};
let LOKAL = false, FB = null, CTX = { toast: () => {}, rerender: () => {} };
const meta = d => ({ id: d.id, nama: d.nama, n: d.cards.length, updated: Date.now(), pub: d.pub ? { aktif: d.pub.aktif !== false, semua: !!d.pub.semua, kelas: d.pub.kelas || [], siswa: d.pub.siswa || [] } : null });
const ST = {
  async index() {
    if (!LOKAL) { try { return await FB.deckIndex(); } catch (e) { LOKAL = true; } }
    return (await IDB.all()).map(meta);
  },
  async get(id) { return LOKAL ? await IDB.get(id) : await FB.deckGet(id); },
  async put(d) {
    if (JSON.stringify(d.cards).length > MAXB) throw new Error("Deck terlalu besar (± > 4000 kartu). Pecah jadi beberapa file.");
    if (LOKAL) await IDB.put(d); else await FB.deckPut(d);
  },
  async setIndex(l) { if (!LOKAL) await FB.deckSetIndex(l); },
  async del(id) { if (LOKAL) await IDB.del(id); else await FB.deckDelete(id); },
};

/* ---------- State ---------- */
let IDX = [], LOKALN = 0;
const V = { ro: false, kelasList: [], siswaList: [], pubQ: "", pubDraft: null, pubList: [], pubErr: "", view: "list", id: "", deck: null, q: "", page: 0, edit: null, stage: null, busy: false, S: null,
  cfg: { mode: "flash", arah: "jp", sumber: "due", jumlah: 20, urut: "acak" }, sort: "asli" };
const MODES = { flash: "🃏 Flashcard (SRS)", pg: "🔘 Pilihan ganda", cocok: "🧩 Cocokkan", ketik: "⌨️ Ketik" };
const toast = m => CTX.toast(m);
/* Furigana: "漢字[かんじ]" -> ruby; atau otomatis dari kolom Kana bila Kata berisi kanji. Pilihan ON/OFF dipakai bersama hafalan siswa. */
const pk = c => String(c.k || "").replace(/\[[^\]]*\]/g, "");
const rubyBr = t => esc(t).replace(/([\u3400-\u9fff々〆]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
const furi = c => { const k = String(c.k || ""); if (/\[[^\]]+\]/.test(k)) return rubyBr(k); if (c.y && c.y !== k && /[\u3400-\u9fff]/.test(k)) return `<ruby>${esc(k)}<rt>${esc(c.y)}</rt></ruby>`; return esc(k); };
const furiOn = () => { try { return localStorage.getItem("shirose-haf-furi") === "1"; } catch (e) { return false; } };
const applyFuri = () => document.body.classList.toggle("dk-furi-on", furiOn());
const arahBtn = () => { const it = V.S && (V.S.q[V.S.i] || V.S.q[0]); return it ? `<button class="btn ghost sm" onclick="DK.arah()" title="Balik arah hafalan">🔁 ${it.ar === "jp" ? "Jepang → Arti" : "Arti → Jepang"}</button>` : ""; };
const furiBtn = () => `<button class="btn ghost sm" id="dk-furi-btn" onclick="DK.furi()" aria-pressed="${furiOn()}">${furiOn() ? "ふりがな ON" : "ふりがな OFF"}</button>`;
const paint = () => { const r = document.getElementById("dk-root"); if (r) { r.innerHTML = view(); setTimeout(() => { const i = document.getElementById("dk-in"); if (i) i.focus(); bindSwipe(); fit(); }, 0); } };
let _tm = null;
const simpanTunda = () => { clearTimeout(_tm); _tm = setTimeout(async () => { try { await simpan(); } catch (e) { toast("❌ Gagal menyimpan: " + (e.message || e)); } }, 700); };
const simpan = async () => {
  const d = V.deck;
  if (V.ro) {   // siswa: hanya progres SRS pribadi yang disimpan (isi deck milik guru, tidak berubah)
    const m = {}; d.cards.forEach(c => { if (c.r || c.l || c.due || c.x) m[c.id] = { iv: c.iv, ez: c.ez, r: c.r, l: c.l, due: c.due, last: c.last, x: c.x ? 1 : 0 }; });
    await FB.deckProgresSet(d.id, JSON.parse(JSON.stringify(m))); return;
  }
  await ST.put(d); const m = meta(d); IDX = [...IDX.filter(x => x.id !== d.id), m]; await ST.setIndex(IDX);
};
/* hash kecil: id kartu stabil (kunci progres siswa) + tanda tangan isi deck (deteksi "belum diterbitkan ulang") */
const hash = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + str.length.toString(36); };
const cid = c => "c" + hash([c.k, c.y, c.a].join("\u0001"));
const sigOf = d => hash(d.nama + "\u0002" + d.cards.filter(c => !c.x).map(c => [c.k, c.y, c.a, c.c, c.ca, c.n, c.t, c.g].join("\u0001")).join("\u0002"));

/* ---------- Impor / ekspor Excel ---------- */
const norm = s => String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9]/g, "");
const ALIAS = {
  k: ["kata", "kanji", "jp", "jepang", "nihongo", "depan", "front", "word", "kosakata", "katakanji", "tangoo", "tango"],
  y: ["kana", "bacaan", "baca", "furigana", "yomi", "reading", "hiragana", "cara baca", "carabaca"],
  a: ["arti", "artiindonesia", "makna", "meaning", "belakang", "back", "indo", "indonesia", "terjemahan"],
  c: ["contoh", "contohkalimat", "kalimat", "example", "reibun"],
  ca: ["articontoh", "artikalimat", "terjemahancontoh", "artikontoh", "translation", "artiindocontoh"],
  n: ["catatan", "note", "notes", "keterangan", "memo"],
  t: ["tag", "tags", "kategori", "bab", "label"],
};
const POS = { k: 0, y: 1, a: 2, c: 3, ca: 4, n: 5, t: 6 };
const colMap = row => { const m = {}; row.forEach((h, i) => { const n = norm(h); if (!n) return; for (const f in ALIAS) if (m[f] === undefined && ALIAS[f].map(norm).includes(n)) { m[f] = i; break; } }); return m; };
const keyOf = c => [c.k, c.y, c.a].join("\u0001");
// aoa = array of arrays dari sheet. Kembalikan { cards, skip:[{row,alasan}] }
function parseRows(aoa) {
  const rows = aoa.map((r, i) => ({ r, no: i + 1 })).filter(x => x.r.some(c => String(c == null ? "" : c).trim() !== ""));
  let m = null, start = 0;
  for (let i = 0; i < Math.min(rows.length, 5); i++) { const mm = colMap(rows[i].r); if (Object.keys(mm).length >= 2 && (mm.k !== undefined || mm.a !== undefined)) { m = mm; start = i + 1; break; } }
  if (!m) m = POS;
  const cards = [], skip = [], seen = new Set();
  for (const { r, no } of rows.slice(start)) {
    const v = f => m[f] === undefined ? "" : String(r[m[f]] == null ? "" : r[m[f]]).trim();
    const c = { k: v("k"), y: v("y"), a: v("a"), c: v("c"), ca: v("ca"), n: v("n"), t: v("t") };
    if (!c.k) { skip.push({ row: no, alasan: "kolom Kata kosong" }); continue; }
    if (!c.a && !c.y) { skip.push({ row: no, alasan: "Arti & Kana kosong" }); continue; }
    const key = keyOf(c); if (seen.has(key)) { skip.push({ row: no, alasan: "dobel" }); continue; }
    seen.add(key); cards.push(c);
  }
  return { cards, skip, header: start > 0 };
}
async function bacaFile(f) {
  await window.ensureXlsx();
  const base = f.name.replace(/\.[^.]+$/, "");
  const wb = /\.csv$/i.test(f.name) ? XLSX.read(await f.text(), { type: "string" }) : XLSX.read(await f.arrayBuffer(), { type: "array" });
  const names = wb.SheetNames.filter(n => !/^(petunjuk|readme|info|panduan)$/i.test(n.trim()));
  const out = [];
  for (const sn of names) {
    const aoa = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "", raw: false });
    const p = parseRows(aoa); if (!p.cards.length && !p.skip.length) continue;
    out.push({ nama: names.length > 1 ? `${base} – ${sn}` : base, cards: p.cards, skip: p.skip, on: p.cards.length > 0, target: "new", file: f.name });
  }
  return out;
}
const HEAD = ["Kata", "Kana", "Arti", "Contoh", "Arti Contoh", "Catatan", "Tag"];
async function buatTemplate() {
  await window.ensureXlsx();
  const ws = XLSX.utils.aoa_to_sheet([HEAD,
    ["食べる", "たべる", "makan", "毎日ごはんを食べる。", "Setiap hari makan nasi.", "KK golongan 2", "N5 bab1"],
    ["学校", "がっこう", "sekolah", "学校へ行きます。", "Pergi ke sekolah.", "", "N5 bab1"],
    ["きれい", "きれい", "cantik / bersih", "このへやはきれいです。", "Kamar ini bersih.", "KS-na", "N5 bab2"]]);
  ws["!cols"] = [{ wch: 14 }, { wch: 14 }, { wch: 22 }, { wch: 28 }, { wch: 28 }, { wch: 18 }, { wch: 14 }];
  const pt = XLSX.utils.aoa_to_sheet([["PETUNJUK IMPOR DECK"], [""],
    ["1. Isi sheet 'Kosakata'. Baris pertama = judul kolom, jangan diubah urutannya (boleh diubah kalau namanya mirip)."],
    ["2. Wajib: kolom Kata + (Arti atau Kana). Kolom lain (Contoh, Arti Contoh, Catatan, Tag) boleh kosong."],
    ["3. Satu file = satu deck. Kalau ada banyak sheet, tiap sheet jadi deck sendiri (sheet bernama 'Petunjuk' diabaikan)."],
    ["4. Hapus 3 baris contoh sebelum dipakai (atau biarkan, tinggal hapus kartunya nanti)."],
    ["5. Di dashboard: Deck → ⬆ Impor Excel / CSV → pilih file → cek pratinjau → tekan ✅ Submit."],
    ["6. Baris dobel (Kata+Kana+Arti sama) dilewati otomatis."]]);
  pt["!cols"] = [{ wch: 110 }];
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Kosakata"); XLSX.utils.book_append_sheet(wb, pt, "Petunjuk");
  XLSX.writeFile(wb, "format-deck-shirose.xlsx");
}
async function ekspor() {
  const d = V.deck; if (!d) return;
  await window.ensureXlsx();
  const ws = XLSX.utils.aoa_to_sheet([HEAD, ...d.cards.map(c => [c.k, c.y, c.a, c.c || "", c.ca || "", c.n || "", c.t || ""])]);
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Kosakata");
  XLSX.writeFile(wb, (d.nama.replace(/[\\/:*?"<>|]+/g, "_") || "deck") + ".xlsx");
}

/* ---------- SRS (ala Anki) ---------- */
function sched(c, q) {
  const iv0 = c.iv || 0, ez0 = c.ez || 2.5;
  if (q === 0) return { iv: 0, ez: Math.max(1.3, ez0 - 0.2) };
  if (q === 1) return { iv: Math.max(1, Math.round(iv0 * 1.2)), ez: Math.max(1.3, ez0 - 0.15) };
  if (q === 2) return { iv: iv0 < 1 ? 1 : Math.max(iv0 + 1, Math.round(iv0 * ez0)), ez: ez0 };
  return { iv: iv0 < 1 ? 4 : Math.max(iv0 + 2, Math.round(iv0 * ez0 * 1.3)), ez: ez0 + 0.15 };
}
const ivLbl = iv => iv === 0 ? "hari ini" : iv + " hari";
const baru = c => !c.r;
const jatuhTempo = c => c.r > 0 && (c.due || 0) <= Date.now();
const lemah = c => (c.l || 0) > 0 || (c.r > 0 && (c.iv || 0) < 3);
const hafal = c => (c.iv || 0) >= 21;
const aktif = d => d.cards.filter(c => !c.x);
const hitung = d => { const a = aktif(d); return { n: d.cards.length, on: a.length, baru: a.filter(baru).length, due: a.filter(jatuhTempo).length, lemah: a.filter(lemah).length, hafal: a.filter(hafal).length }; };

/* ---------- Sesi belajar ---------- */
const sumberKartu = (d, s) => { const a = aktif(d); return s === "due" ? [...a.filter(jatuhTempo).sort((x, y) => (x.due || 0) - (y.due || 0)), ...a.filter(baru)] : s === "lemah" ? a.filter(lemah) : a; };
const arahItem = (c, ar) => ({ c, ar: ar === "acak" ? (Math.random() < .5 ? "jp" : "id") : ar });
const teksJawab = (c, ar) => ar === "jp" ? (c.a || c.y) : (c.y && c.y !== pk(c) ? `${pk(c)}（${c.y}）` : pk(c));
function mulai() {
  const d = V.deck, cfg = V.cfg;
  const sumber = cfg.mode === "flash" ? cfg.sumber : (cfg.sumber === "due" ? "semua" : cfg.sumber);
  let pool = sumberKartu(d, sumber);
  if (cfg.urut !== "urut") pool = rnd(pool);   // "urut" = sesuai urutan deck (mode Jadwal: yang jatuh tempo dulu)
  if (cfg.jumlah > 0) pool = pool.slice(0, cfg.jumlah);
  if (!pool.length) return toast(hitung(d).on ? "Tidak ada kartu untuk sumber ini" : "Semua kartu dimatikan. Centang kartu yang mau dihafalkan dulu.");
  if (cfg.mode === "pg" && d.cards.length < 2) return toast("Pilihan ganda butuh minimal 2 kartu di deck");
  if (cfg.mode === "cocok" && pool.length < 2) return toast("Cocokkan butuh minimal 2 kartu");
  let items = pool.map(c => arahItem(c, cfg.arah));
  if (cfg.mode === "ketik") items = items.filter(it => tujuanKetik(it).length);
  if (!items.length) return toast("Kartu tidak punya jawaban yang bisa diketik");
  if (cfg.mode === "pg") items.forEach(it => buatOpsi(it, d.cards));
  V.S = { mode: cfg.mode, q: items, i: 0, flip: false, pick: -1, cek: null, b: 0, s: 0, salah: [], rev: 0, round: null, dirty: 0 };
  if (cfg.mode === "cocok") mulaiRonde();
  V.view = "study"; paint();
}
function buatOpsi(it, semua) {
  const benar = teksJawab(it.c, it.ar);
  const ds = rnd([...new Set(semua.filter(x => x !== it.c).map(x => teksJawab(x, it.ar)).filter(t => t && t !== benar))]).slice(0, 3);
  it.opsi = rnd([benar, ...ds]); it.ans = it.opsi.indexOf(benar);
}
const pisah = s => String(s || "").split(/[\/;；,、]/).map(x => x.trim()).filter(Boolean);
function tujuanKetik(it) { const c = it.c; return it.ar === "jp" ? (c.y ? [c.y] : pisah(c.a).concat(c.a ? [c.a] : [])) : [pk(c), c.y].filter(Boolean); }
const n2 = s => String(s || "").toLowerCase().replace(/[\s・.,、。!?！？~〜]/g, "");
function mulaiRonde() {
  const S = V.S, chunk = S.q.slice(S.i, S.i + 6);
  S.round = { L: chunk, R: rnd(chunk), done: new Set(), sl: -1, sr: -1, bad: null };
}
const selesaiItem = () => { const S = V.S; S.i++; S.flip = false; S.pick = -1; S.cek = null; };
async function simpanSesi() { if (V.S && V.S.dirty) { V.S.dirty = 0; try { await simpan(); } catch (e) { toast("❌ Gagal menyimpan progres: " + (e.message || e)); } } }

/* ---------- View ---------- */
const CSS = `<style>
.dk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;}
.dk-deck{cursor:pointer;background:var(--navy-2);border:1px solid var(--border);border-radius:14px;padding:14px;}
.dk-deck:hover{border-color:var(--pink);}
.dk-card{background:var(--navy-4);border:2px solid var(--border);border-radius:18px;min-height:280px;padding:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;cursor:pointer;gap:8px;}
.dk-big{font-family:var(--font-jp);font-size:44px;font-weight:700;line-height:1.3;word-break:break-word;}
.dk-mid{font-size:22px;color:var(--gold);}
.dk-sm{font-size:13px;color:var(--gray);}
.dk-rate{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px;}
.dk-rate .btn{display:flex;flex-direction:column;gap:2px;align-items:center;}
.dk-rate small{font-weight:400;font-size:11px;opacity:.85;}
.dk-opt{display:block;width:100%;text-align:left;margin-bottom:8px;background:var(--navy-2);border:2px solid var(--border);color:var(--white);padding:12px 14px;border-radius:12px;font:600 15px var(--font-sans);cursor:pointer;}
.dk-opt:hover{border-color:var(--pink);}
.dk-opt.ok{border-color:var(--green);background:rgba(16,185,129,.2);}
.dk-opt.no{border-color:var(--red);background:rgba(239,68,68,.2);}
.dk-bar{height:6px;background:var(--navy-4);border-radius:99px;overflow:hidden;margin:8px 0 14px;}
.dk-bar i{display:block;height:100%;background:var(--pink);}
.dk-mt{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.dk-tile{padding:14px 10px;border-radius:12px;border:2px solid var(--border);background:var(--navy-2);color:var(--white);font:600 15px var(--font-jp);cursor:pointer;text-align:center;min-height:54px;}
.dk-tile.sel{border-color:var(--gold);}
.dk-tile.ok{border-color:var(--green);background:rgba(16,185,129,.2);opacity:.45;cursor:default;}
.dk-tile.bad{border-color:var(--red);background:rgba(239,68,68,.25);}
.dk-in{width:100%;padding:12px;border-radius:10px;border:2px solid var(--border);background:var(--navy-4);color:var(--white);font:600 20px var(--font-jp);}
.dk-frm{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;}
.dk-frm input,.dk-frm textarea,.dk-ta{padding:8px;border-radius:8px;border:1px solid var(--border);background:var(--navy-4);color:var(--white);font:14px var(--font-sans);width:100%;}
.dk-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}
/* tombol pilihan: yang sedang dipilih tetap terlihat — tepi hijau tebal + centang + latar hijau */
.btn-chip{position:relative;border-width:2px;transition:background .12s,border-color .12s;}
.btn-chip.on{background:rgba(16,185,129,.22);border-color:var(--green);color:#fff;font-weight:800;box-shadow:inset 7px 0 0 var(--green);padding-left:22px;}
.btn-chip.on::before{content:"✓ ";color:var(--green);font-weight:900;}
button[aria-pressed="true"].btn.ghost.sm{background:rgba(16,185,129,.22);border-color:var(--green);box-shadow:inset 6px 0 0 var(--green);padding-left:16px;font-weight:800;}
/* baris kartu: seluruh baris bisa diketuk */
tr.dk-pick{cursor:pointer;user-select:none;-webkit-user-select:none;transition:background .1s;}
tr.dk-pick.on{box-shadow:inset 6px 0 0 var(--green);background:rgba(16,185,129,.12);}
tr.dk-pick.off{opacity:.5;box-shadow:inset 6px 0 0 transparent;}
tr.dk-pick:hover{background:rgba(255,255,255,.08);}
tr.dk-pick td{padding-top:10px;padding-bottom:10px;}
.dk-ck{width:48px;text-align:center;}
.dk-tags{margin-bottom:12px;padding:10px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid var(--border);}
.dk-tag{display:inline-flex;border-radius:999px;border:2px solid var(--border);overflow:hidden;background:var(--navy-2);}
.dk-tag button{background:none;border:none;color:var(--white);cursor:pointer;font:600 14px var(--font-sans);padding:8px 12px;min-height:40px;}
.dk-tag.on{border-color:var(--green);background:rgba(16,185,129,.22);box-shadow:inset 6px 0 0 var(--green);}
.dk-tag.half{border-color:#f59e0b;box-shadow:inset 6px 0 0 #f59e0b;}
.dk-tag .dk-tag-o{border-left:1px solid var(--border);padding:8px 10px;}
.dk-furi rt{display:none;font-size:.45em;font-weight:600;color:var(--pink-light,#f9a8c9);} body.dk-furi-on .dk-furi rt{display:revert;}
.flash-stage{position:relative;min-height:min(68vh,520px);display:flex;align-items:center;justify-content:center;margin:10px 0 18px;overflow:visible;user-select:none;-webkit-user-select:none;touch-action:pan-y;}
.flash-card{position:relative;width:100%;max-width:520px;height:clamp(380px,62vh,500px);overflow-x:hidden;overflow-y:auto;box-sizing:border-box;background:linear-gradient(160deg,rgba(42,50,112,.85),rgba(22,27,54,.85));border:1px solid var(--border);border-radius:24px;padding:32px 24px;text-align:center;box-shadow:0 12px 44px rgba(0,0,0,.4);transition:transform .25s ease,box-shadow .25s ease,opacity .25s ease;cursor:pointer;will-change:transform,opacity;display:flex;flex-direction:column;align-items:center;justify-content:center;}
.flash-card .no-pill{position:absolute;top:14px;left:16px;font-size:12px;color:var(--gray);}
.flash-card .front{font-family:var(--font-jp);font-weight:800;font-size:min(22vw,120px);line-height:1.05;color:var(--pink-light);margin:14px 0 10px;word-break:break-all;max-width:100%;overflow-wrap:anywhere;}
.flash-card .reading{display:inline-block;padding:8px 18px;border-radius:999px;background:rgba(42,50,112,.6);color:var(--white);font-family:var(--font-jp);font-size:26px;margin:10px 0 14px;}
.flash-card .arti{font-size:22px;font-weight:700;color:var(--white);line-height:1.4;margin-top:8px;}
.flash-card .contoh{font-size:14px;color:var(--gray);margin-top:12px;padding:10px;background:rgba(255,255,255,.04);border-radius:10px;text-align:left;font-family:var(--font-jp);}
.flash-card .tap-hint{margin-top:18px;font-size:13px;color:var(--gray);animation:dkHint 1.6s ease-in-out infinite;}
@keyframes dkHint{0%,100%{opacity:.4}50%{opacity:.9}}
.flash-card .back-face{display:none;}
.flash-card.revealed .back-face{display:block;animation:dkReveal .25s ease-out;}
.flash-card.revealed .tap-hint{display:none;}
.flash-card.revealed .front.f-jp{font-size:72px;margin-top:0;}
@keyframes dkReveal{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
.flash-card .say-btn{position:absolute;top:12px;right:12px;width:52px;height:52px;border-radius:50%;border:2px solid var(--border);background:rgba(255,255,255,.06);color:var(--white);font-size:24px;cursor:pointer;z-index:3;display:none;}
.flash-card.revealed .say-btn{display:block;}
.flash-card.swiping{transition:none;}
.flash-card.leave-left{transform:translateX(-120%) rotate(-14deg);opacity:0;}
.flash-card.leave-right{transform:translateX(120%) rotate(14deg);opacity:0;}
.flash-card.enter{animation:dkEnter .35s ease-out;}
@keyframes dkEnter{0%{transform:translateY(16px) scale(.96);opacity:0;}100%{transform:translateY(0) scale(1);opacity:1;}}
.flash-badge{position:absolute;top:24px;padding:6px 16px;border-radius:8px;font-weight:800;font-size:14px;letter-spacing:1px;opacity:0;pointer-events:none;transition:opacity .15s;border:2px solid currentColor;text-transform:uppercase;z-index:4;}
.flash-badge.left{left:20px;color:#ef5350;transform:rotate(-10deg);} .flash-badge.right{right:20px;color:#10b981;transform:rotate(10deg);}
.flash-actions{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;margin-top:8px;}
.flash-btn{padding:20px 16px;border-radius:16px;border:none;font-weight:800;font-size:18px;cursor:pointer;font-family:var(--font-sans);transition:transform .12s,filter .12s;display:flex;flex-direction:column;align-items:center;gap:4px;min-height:76px;color:#fff;}
.flash-btn .ico{font-size:24px;}
.flash-btn.lupa{background:linear-gradient(135deg,#ef5350,#c62828);box-shadow:0 6px 18px rgba(239,83,80,.5);}
.flash-btn.ingat{background:linear-gradient(135deg,#10b981,#059669);box-shadow:0 6px 18px rgba(16,185,129,.5);}
.flash-btn.back{background:rgba(255,255,255,.08);border:1px solid var(--border);padding:20px 22px;}
.flash-btn:disabled{opacity:.4;cursor:not-allowed;} .flash-btn:not(:disabled):active{transform:scale(.97);}
@media(max-width:640px){.dk-big{font-size:34px;}.dk-rate{grid-template-columns:repeat(2,1fr);}.flash-card .reading{font-size:22px;}.flash-card .arti{font-size:20px;}.flash-btn{font-size:16px;padding:18px 12px;min-height:84px;}.flash-card.revealed .front.f-jp{font-size:58px;}}
</style>`;

const chip = (on, js, txt) => `<button class="chip btn-chip ${on ? "on" : ""}" onclick="${js}">${txt}</button>`;

function view() {
  if (V.view === "study" && V.S) return CSS + viewStudy();
  if (V.view === "deck" && V.deck) return CSS + viewDeck();
  return CSS + (V.ro ? viewListSiswa() : viewList());
}

function viewList() {
  const lokal = LOKAL ? `<div class="alert" style="background:rgba(245,158,11,.12);border:1px solid #f59e0b;color:#fde68a;">● <b>Mode lokal</b>: deck tersimpan di browser ini saja (aturan Firestore <code>guru_deck</code> belum dipublish). Ganti browser/perangkat = deck tidak ikut. Tambahkan aturan dari <code>firestore.rules.example</code> supaya tersimpan di cloud.</div>` : "";
  const mig = !LOKAL && LOKALN ? `<div class="alert alert-ok">☁️ Ada <b>${LOKALN}</b> deck lokal di browser ini. <button class="btn sm" onclick="DK.migrasi()">Pindahkan ke cloud</button></div>` : "";
  const decks = [...IDX].sort((a, b) => String(a.nama).localeCompare(String(b.nama))).map(x => `<div class="dk-deck" onclick="DK.buka('${esc(x.id)}')">
      <b style="font-size:16px;">${esc(x.nama)}</b><div class="dk-sm" style="margin-top:4px;">${x.n} kartu</div><div class="dk-sm" style="margin-top:2px;">${x.pub ? (x.pub.aktif === false ? "⏸ Nonaktif" : x.pub.semua ? "🌐 Semua siswa" : "🏫 " + esc([...(x.pub.kelas || []), ...((x.pub.siswa || []).length ? [(x.pub.siswa.length) + " siswa"] : [])].join(", "))) : "📝 Draft (belum diterbitkan)"}</div></div>`).join("");
  return `<div class="panel">
    <h2>🗂️ Deck Hafalan <small style="font-size:12px;color:var(--gray);font-weight:400;">ala Anki · khusus guru</small></h2>
    <p class="dk-sm" style="margin-bottom:12px;">Isi kosakata sendiri, satu deck per file. Belajar pakai Flashcard (jadwal SRS), Pilihan ganda, Cocokkan, atau Ketik. Masukkan kartu manual, tempel massal, atau impor Excel.</p>
    <div class="dk-row">
      <button class="btn" onclick="DK.baru()">➕ Deck baru</button>
      <label class="btn gold" style="cursor:pointer;">⬆ Impor Excel / CSV<input type="file" accept=".xlsx,.xls,.csv" multiple style="display:none" onchange="DK.pilihFile(this)"></label>
      <button class="btn ghost" onclick="DK.template()">⬇ Template Excel</button>
      <button class="btn ghost" onclick="DK.bawaan()">🖼️ Impor deck bergambar (Pabrik Plastik + Tobi)</button>
    </div></div>${lokal}${mig}${V.stage ? viewStage() : ""}
    ${decks ? `<div class="dk-grid">${decks}</div>` : `<div class="panel" style="color:var(--gray);">Belum ada deck. Klik <b>➕ Deck baru</b> atau <b>⬆ Impor Excel</b>. Unduh <b>Template Excel</b> dulu untuk format kolomnya.</div>`}`;
}

let PUBNAMES = [];
function boxSiswa(pd) {
  const q = String(V.pubQ || "").trim().toLowerCase(), pil = new Set(pd.siswa || []);
  const l = V.siswaList.filter(x => pil.has(x.uid) || !q || (x.nama + " " + x.kelas).toLowerCase().includes(q)).sort((a, b) => (pil.has(b.uid) - pil.has(a.uid)) || String(a.nama).localeCompare(String(b.nama), "id")).slice(0, 80);
  if (!l.length) return `<span class="dk-sm">${V.siswaList.length ? "Tidak ada siswa yang cocok." : "Belum ada siswa."}</span>`;
  return l.map(x => `<label style="display:flex;gap:8px;align-items:center;padding:5px 6px;cursor:pointer;"><input type="checkbox" ${pil.has(x.uid) ? "checked" : ""} ${pd.semua ? "disabled" : ""} onchange="DK.pubSiswa('${esc(x.uid)}',this.checked)"> <span>${esc(x.nama || x.uid)}</span><span class="dk-sm" style="margin-left:auto">${esc(x.kelas || "tanpa kelas")}</span></label>`).join("");
}
function viewTerbit() {
  const d = V.deck, pd = V.pubDraft || { aktif: true, semua: false, kelas: [], siswa: [] }, pub = d.pub, dirty = pub && pub.sig !== sigOf(d);
  PUBNAMES = [...new Set([...V.kelasList, ...(pd.kelas || [])])];
  const status = !pub ? `<span class="chip">📝 Belum diterbitkan ke siswa</span>`
    : `<span class="chip on">${pub.aktif === false ? "⏸ Nonaktif" : "✅ Terbit"} · ${pub.semua ? "semua siswa" : esc([...(pub.kelas || []), ...((pub.siswa || []).length ? [pub.siswa.length + " siswa"] : [])].join(", "))} · ${pub.n} kartu</span>${dirty ? `<span class="chip" style="background:#f59e0b;">⚠ Ada perubahan yang belum diterbitkan</span>` : ""}`;
  const kelasBox = PUBNAMES.length ? PUBNAMES.map((n, i) => `<label style="display:flex;gap:6px;align-items:center;padding:6px 10px;border:1px solid var(--border);border-radius:10px;cursor:pointer;"><input type="checkbox" ${pd.kelas.includes(n) ? "checked" : ""} ${pd.semua ? "disabled" : ""} onchange="DK.pubKelas(${i},this.checked)"> ${esc(n)}</label>`).join("")
    : `<span class="dk-sm">Belum ada kelas. Buat kelas di tab <b>Kelas</b> dulu, atau pakai "Semua siswa".</span>`;
  return `<div class="panel"><h2>🏫 Kelas &amp; Terbit</h2>
    <div style="margin-bottom:8px;">${status}</div>
    ${LOKAL ? `<div class="alert" style="background:rgba(245,158,11,.12);border:1px solid #f59e0b;color:#fde68a;">Menerbitkan ke siswa butuh Firestore. Publish aturan <code>guru_deck</code> dan <code>deck_kelas</code> dari <code>firestore.rules.example</code> dulu.</div>` : ""}
    <p class="dk-sm" style="margin-bottom:8px;">Siswa hanya bisa <b>belajar</b> (tidak bisa menambah / mengubah kartu). Yang diterbitkan hanya kartu yang <b>dicentang (Hafal?)</b>. Setelah mengubah kartu, tekan terbitkan lagi.</p>
    <div class="dk-row" style="margin-bottom:8px;"><label style="display:flex;gap:6px;align-items:center;cursor:pointer;"><input type="checkbox" ${pd.aktif !== false ? "checked" : ""} onchange="DK.pubSet('aktif',this.checked)"> <b>Aktif</b> (tampil di menu Hafalan siswa)</label>
      <label style="display:flex;gap:6px;align-items:center;cursor:pointer;"><input type="checkbox" ${pd.semua ? "checked" : ""} onchange="DK.pubSet('semua',this.checked)"> 🌐 <b>Semua siswa</b></label></div>
    <div class="dk-sm" style="margin-bottom:6px;">Untuk kelas:</div>
    <div class="dk-row" style="margin-bottom:12px;">${kelasBox}</div>
    <div class="dk-sm" style="margin-bottom:6px;">Atau siswa tertentu <span style="opacity:.7">(siswa dari kelas lain yang tidak dipilih tidak akan melihat deck ini, walau punya akses Pelajaran)</span>:</div>
    <input type="text" id="dk-ps-q" placeholder="Cari nama / kelas siswa…" value="${esc(V.pubQ || "")}" oninput="DK.pubSiswaCari(this.value)" style="width:100%;box-sizing:border-box;margin-bottom:6px;" ${pd.semua ? "disabled" : ""}/>
    <div id="dk-pubsiswa" style="max-height:220px;overflow:auto;border:1px solid var(--border);border-radius:10px;padding:6px;margin-bottom:12px;">${boxSiswa(pd)}</div>
    <div class="dk-row"><button class="btn" onclick="DK.terbit()" ${V.busy ? "disabled" : ""}>${V.busy ? "Menyimpan…" : pub ? "💾 Simpan &amp; terbitkan ulang" : "🚀 Terbitkan ke siswa"}</button>${pub ? `<button class="btn ghost" onclick="DK.tarik()">🚫 Tarik dari siswa</button>` : ""}</div></div>`;
}

function viewListSiswa() {
  const l = V.pubList;
  const kelas = CTX.kelas ? `Kelas: <b>${esc(CTX.kelas)}</b>` : "Kamu belum punya kelas (hubungi guru)";
  const head = `<div class="panel"><div class="dk-row" style="margin-bottom:8px;"><button class="btn ghost" onclick="route('pilih-level')">← Kembali</button></div>
    <h2>暗記 Hafalan · Anki dari guru</h2><p class="dk-sm">${kelas}. Deck disiapkan gurumu; kamu tinggal menghafal (flashcard geser, pilihan ganda, cocokkan, ketik). Kemajuanmu tersimpan otomatis.</p></div>`;
  if (l === null) return head + `<div class="alert alert-err">Gagal memuat deck${V.pubErr ? ` (${esc(V.pubErr)})` : ""}. Coba muat ulang; kalau tetap gagal, hubungi guru.</div>`;
  if (!l.length) return head + `<div class="panel" style="color:var(--gray);">Belum ada deck untuk ${CTX.kelas ? "kelasmu" : "akunmu"}. Tunggu gurumu menerbitkannya.</div>`;
  return head + `<div class="dk-grid">${[...l].sort((a, b) => String(a.nama).localeCompare(String(b.nama))).map(x => `<div class="dk-deck" onclick="DK.buka('${esc(x.id)}')"><b style="font-size:16px;">${esc(x.nama)}</b><div class="dk-sm" style="margin-top:4px;">${x.n} kartu</div></div>`).join("")}</div>`;
}

function viewStage() {
  const opsiDeck = IDX.map(x => `<option value="${esc(x.id)}">${esc(x.nama)} (${x.n})</option>`).join("");
  const rows = V.stage.map((s, i) => `<div style="border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:10px;${s.on ? "" : "opacity:.5;"}">
      <div class="dk-row" style="margin-bottom:8px;">
        <label style="display:flex;gap:6px;align-items:center;"><input type="checkbox" ${s.on ? "checked" : ""} onchange="DK.stOn(${i},this.checked)"> <b>${s.cards.length} kartu</b></label>
        <span class="dk-sm">dari ${esc(s.file)}</span>
        ${s.skip.length ? `<span class="chip off" title="${esc(s.skip.slice(0, 20).map(x => "baris " + x.row + ": " + x.alasan).join("\n"))}">⚠ ${s.skip.length} baris dilewati</span>` : ""}
      </div>
      <div class="dk-row">
        <select onchange="DK.stTarget(${i},this.value)"><option value="new" ${s.target === "new" ? "selected" : ""}>➕ Deck baru</option>${opsiDeck.replace(`value="${esc(s.target)}"`, `value="${esc(s.target)}" selected`)}</select>
        ${s.target === "new" ? `<input value="${esc(s.nama)}" onchange="DK.stNama(${i},this.value)" placeholder="Nama deck" style="flex:1;min-width:160px;">` : `<span class="dk-sm">ditambahkan ke deck terpilih (kartu dobel dilewati)</span>`}
      </div>
      <div class="dk-sm" style="margin-top:8px;">Pratinjau: ${s.cards.slice(0, 4).map(c => `<b>${esc(pk(c))}</b> ${esc(c.y && c.y !== pk(c) ? "(" + c.y + ")" : "")} = ${esc(c.a)}`).join(" · ") || "—"}</div></div>`).join("");
  return `<div class="panel"><h2>📥 Pratinjau impor</h2>${rows}
    <div class="dk-row"><button class="btn" onclick="DK.submit()" ${V.busy ? "disabled" : ""}>${V.busy ? "Menyimpan…" : "✅ Submit ke deck"}</button><button class="btn ghost" onclick="DK.batalStage()">Batal</button></div></div>`;
}

/* Pilih per tag: ketuk chip = seluruh kartu tag itu ikut/tidak ikut dihafalkan; 🎯 = hafalkan HANYA tag itu. */
const tagList = d => { const m = new Map(); d.cards.forEach(c => { const t = String(c.t || "").trim() || "(tanpa tag)"; const e = m.get(t) || { t, n: 0, on: 0 }; e.n++; if (!c.x) e.on++; m.set(t, e); }); return [...m.values()].sort((a, b) => a.t.localeCompare(b.t, "id")); };
const tagBar = d => {
  const L = tagList(d); if (L.length < 2) return "";
  return `<div class="dk-tags"><div class="dk-sm" style="margin-bottom:6px;"><b>Pilih per tag</b> — ketuk tag = seluruh kartu tag itu dihafalkan / dilepas. 🎯 = hafalkan hanya tag itu.</div>
    <div class="dk-row">${L.map(e => { const st = e.on === e.n ? "on" : e.on ? "half" : ""; const k = encodeURIComponent(e.t);
      return `<span class="dk-tag ${st}"><button class="dk-tag-b" onclick="DK.tagAktif(decodeURIComponent('${k}'))" aria-pressed="${st === "on"}">${st === "on" ? "✓ " : st === "half" ? "◐ " : ""}${esc(e.t)} <small>${e.on}/${e.n}</small></button><button class="dk-tag-o" title="Hafalkan hanya tag ini" onclick="DK.tagSaja(decodeURIComponent('${k}'))">🎯</button></span>`; }).join("")}</div></div>`;
};
function viewDeck() {
  const ro = V.ro, d = V.deck, h = hitung(d), cfg = V.cfg;
  const q = V.q.trim().toLowerCase();
  const all = d.cards.map((c, i) => ({ c, i })).filter(x => !q || [x.c.k, x.c.y, x.c.a, x.c.c, x.c.t, x.c.n].join(" ").toLowerCase().includes(q));
  const cmp = { kana: (a, b) => String(a.c.y || a.c.k).localeCompare(String(b.c.y || b.c.k), "ja"), arti: (a, b) => String(a.c.a).localeCompare(String(b.c.a), "id"), tag: (a, b) => String(a.c.t).localeCompare(String(b.c.t), "id") || a.i - b.i }[V.sort];
  if (cmp) all.sort(cmp);
  const per = 50, pages = Math.max(1, Math.ceil(all.length / per)), pg = Math.min(V.page, pages - 1);
  const rows = all.slice(pg * per, pg * per + per).map(({ c, i }) => `<tr class="dk-pick ${c.x ? "off" : "on"}" onclick="DK.aktif(${i},${c.x ? "true" : "false"})" role="checkbox" aria-checked="${c.x ? "false" : "true"}"><td class="dk-ck"><input type="checkbox" style="width:26px;height:26px;pointer-events:none;accent-color:var(--green);" ${c.x ? "" : "checked"} tabindex="-1"></td>
      <td style="font-family:var(--font-jp);font-size:16px;">${esc(pk(c))}</td><td>${esc(c.y)}</td><td>${esc(c.a)}</td>
      <td class="dk-sm">${esc(c.c)}</td><td class="dk-sm">${esc(c.t)}</td>
      ${ro ? "" : `      <td style="white-space:nowrap;" onclick="event.stopPropagation()"><button class="btn sm ghost" onclick="DK.edit(${i})">✏️</button> <button class="btn sm ghost" onclick="DK.hapusKartu(${i})">🗑</button></td>`}</tr>`).join("");
  const ed = V.edit;
  const cEd = ed !== null && ed >= 0 ? d.cards[ed] : null;
  const fv = f => esc(cEd ? cEd[f] || "" : "");
  const srcN = { due: h.due + h.baru, semua: h.on, lemah: h.lemah };
  const stat = `<span class="chip on">Dihafalkan ${h.on}/${h.n}</span><span class="chip on">Baru ${h.baru}</span><span class="chip" style="background:#f59e0b;">Jatuh tempo ${h.due}</span><span class="chip" style="background:#ef4444;">Lemah ${h.lemah}</span><span class="chip on" style="background:#6366f1;">Hafal ${h.hafal}</span>`;
  const sumberTombol = (cfg.mode === "flash" ? [["due", "📅 Jadwal Anki"], ["semua", "Semua"], ["lemah", "Lemah"]] : [["semua", "Semua"], ["lemah", "Lemah"]])
    .map(([k, t]) => chip((cfg.mode !== "flash" && cfg.sumber === "due" ? "semua" : cfg.sumber) === k, `DK.cfg('sumber','${k}')`, `${t} (${srcN[k]})`)).join("");
  return `<div class="dk-row" style="margin-bottom:12px;">
      <button class="btn ghost" onclick="DK.list()">← Daftar deck</button>
      <b style="font-size:18px;">${esc(d.nama)}</b><span class="dk-sm">${h.n} kartu</span>${!ro && d.pub && d.pub.sig !== sigOf(d) ? `<span class="chip" style="background:#f59e0b;">⚠ belum diterbitkan ulang</span>` : ""}
      <span style="flex:1"></span>
      ${ro ? "" : `      <button class="btn sm ghost" onclick="DK.rename()">✏️ Nama</button>
      <button class="btn sm ghost" onclick="DK.ekspor()">⬇ Ekspor Excel</button>
      <button class="btn sm ghost" style="color:var(--red);" onclick="DK.hapusDeck()">🗑 Hapus deck</button>`}</div>
    <div class="panel"><h2>🎯 Belajar</h2>
      <div style="margin-bottom:8px;">${stat}</div>
      <div class="dk-row" style="margin-bottom:8px;">${Object.entries(MODES).map(([k, t]) => chip(cfg.mode === k, `DK.cfg('mode','${k}')`, t)).join("")}</div>
      <div class="dk-row" style="margin-bottom:8px;"><span class="dk-sm">Arah:</span>${[["jp", "Jepang → Arti"], ["id", "Arti → Jepang"], ["acak", "Acak"]].map(([k, t]) => chip(cfg.arah === k, `DK.cfg('arah','${k}')`, t)).join("")}</div>
      <div class="dk-row" style="margin-bottom:8px;"><span class="dk-sm">Sumber:</span>${sumberTombol}</div>
      <div class="dk-row" style="margin-bottom:8px;"><span class="dk-sm">Urutan:</span>${[["acak", "🔀 Acak"], ["urut", "🔢 Urut"]].map(([k, t]) => chip(cfg.urut === k, `DK.cfg('urut','${k}')`, t)).join("")}</div>
      <div class="dk-row" style="margin-bottom:12px;"><span class="dk-sm">Jumlah:</span>${[10, 20, 50, 0].map(n => chip(cfg.jumlah === n, `DK.cfg('jumlah',${n})`, n || "Semua")).join("")}</div>
      <button class="btn" onclick="DK.mulai()" ${h.n ? "" : "disabled"}>▶ Mulai</button>
      ${cfg.mode === "flash" ? `<span class="dk-sm" style="margin-left:8px;">Geser kartu / ← Lupa · → Ingat · Spasi balik · Backspace kembali</span>` : ""}</div>
    ${ro ? "" : viewTerbit()}
    ${ro ? "" : `    <div class="panel"><h2>${cEd ? "✏️ Edit kartu" : "➕ Tambah kartu"}</h2>
      <div class="dk-frm">
        <input id="dk-k" placeholder="Kata (kanji/kana) *" value="${fv("k")}">
        <input id="dk-y" placeholder="Kana / bacaan" value="${fv("y")}">
        <input id="dk-a" placeholder="Arti *" value="${fv("a")}">
      </div>
      <details style="margin:8px 0;" ${cEd ? "open" : ""}><summary class="dk-sm" style="cursor:pointer;">Opsional: contoh, arti contoh, catatan, tag</summary>
        <div class="dk-frm" style="margin-top:8px;"><input id="dk-c" placeholder="Contoh kalimat" value="${fv("c")}"><input id="dk-ca" placeholder="Arti contoh" value="${fv("ca")}"><input id="dk-n" placeholder="Catatan" value="${fv("n")}"><input id="dk-t" placeholder="Tag" value="${fv("t")}"></div></details>
      <div class="dk-row"><button class="btn" onclick="DK.simpanKartu()">${cEd ? "💾 Simpan perubahan" : "➕ Tambah"}</button>${cEd ? `<button class="btn ghost" onclick="DK.batalEdit()">Batal</button>` : ""}</div>
      ${cEd ? "" : `<details style="margin-top:12px;"><summary class="dk-sm" style="cursor:pointer;">📋 Tempel massal (satu baris = satu kartu)</summary>
        <p class="dk-sm" style="margin:8px 0;">Format: <code>kata | kana | arti</code> atau <code>kata | arti</code>. Pemisah boleh <code>|</code>, Tab (tempel dari Excel), atau <code>;</code>.</p>
        <textarea id="dk-bulk" class="dk-ta" rows="6" placeholder="食べる | たべる | makan&#10;学校 | がっこう | sekolah"></textarea>
        <button class="btn" style="margin-top:8px;" onclick="DK.bulk()">➕ Tambahkan semua</button></details>`}</div>
`}
    <div class="panel"><h2>📇 Kartu <small style="font-size:12px;color:var(--gray);font-weight:400;">${all.length}${q ? "/" + h.n : ""}</small></h2>
      <div class="dk-row" style="margin-bottom:10px;"><input placeholder="Cari kata / arti / tag…" value="${esc(V.q)}" onchange="DK.cari(this.value)" style="max-width:260px;">
        <select onchange="DK.urutTabel(this.value)" title="Urutkan daftar">${[["asli", "🔢 Urutan masuk"], ["kana", "あ→ん Kana"], ["arti", "A→Z Arti"], ["tag", "🏷 Tag"]].map(([k, t]) => `<option value="${k}" ${V.sort === k ? "selected" : ""}>${t}</option>`).join("")}</select>
        ${`        <button class="btn sm ghost" onclick="DK.pilihSemua(true)">☑ Centang semua${q ? " hasil" : ""}</button><button class="btn sm ghost" onclick="DK.pilihSemua(false)">☐ Kosongkan${q ? " hasil" : ""}</button>${q ? `<button class="btn sm ghost" onclick="DK.hanyaTampil()" title="Hanya kartu hasil pencarian ini yang dihafalkan">🎯 Hafalkan hanya hasil ini</button>` : ""}`}</div>
      ${tagBar(d)}
      ${`      <div class="dk-sm" style="margin-bottom:8px;"><b>Ketuk kartu</b> = centang / batal centang (hijau = ikut dihafalkan, ${h.on} dari ${h.n} kartu). Tips: cari tag/bab lalu "Hafalkan hanya hasil ini".</div>`}
      <div class="table-wrap"><table><thead><tr><th title="Ikut dihafalkan?">Hafal?</th><th>Kata</th><th>Kana</th><th>Arti</th><th>Contoh</th><th>Tag</th>${ro ? "" : "<th></th>"}</tr></thead><tbody>${rows || `<tr><td colspan="${ro ? 6 : 7}" style="color:var(--gray);">Belum ada kartu.</td></tr>`}</tbody></table></div>
      ${pages > 1 ? `<div class="dk-row" style="margin-top:10px;"><button class="btn sm ghost" ${pg ? "" : "disabled"} onclick="DK.page(${pg - 1})">‹</button><span class="dk-sm">${pg + 1} / ${pages}</span><button class="btn sm ghost" ${pg < pages - 1 ? "" : "disabled"} onclick="DK.page(${pg + 1})">›</button></div>` : ""}</div>`;
}

function viewStudy() {
  const S = V.S, total = S.q.length, pct = Math.min(100, Math.round(S.i / total * 100));
  const top = `<div class="dk-row" style="margin-bottom:4px;"><button class="btn sm ghost" onclick="DK.keluar()">← Keluar</button><b>${MODES[S.mode]}</b><span class="dk-sm">${Math.min(S.i + 1, total)} / ${total}</span><span style="flex:1"></span>${arahBtn()}${furiBtn()}${!V.ro && S.mode !== "cocok" && S.i < total ? `<button class="btn ghost sm" onclick="DK.lewati()" title="Kartu ini tidak dihafalkan lagi (bisa dicentang lagi di daftar kartu)">🚫 Skip kartu</button>` : ""}<span class="chip on">✓ ${S.b}</span><span class="chip" style="background:var(--red);">✗ ${S.s}</span></div><div class="dk-bar"><i style="width:${pct}%"></i></div>`;
  if (S.mode === "cocok") return top + viewCocok();
  if (S.i >= total) return top + viewSelesai();
  const it = S.q[S.i], c = it.c;
  const depan = it.ar === "jp" ? pk(c) : c.a, depanH = it.ar === "jp" ? `<span class="dk-furi">${furi(c)}</span>` : esc(c.a);
  const speak = it.ar === "jp" ? `<button class="btn sm ghost" onclick="event.stopPropagation();DK.suara()">🔊</button>` : "";
  if (S.mode === "flash") {
    const rev = it.ar === "id", ada = c.y && c.y !== pk(c);
    const reading = ada ? `<div class="reading">${esc(c.y)}</div>` : "";
    const extra = `${c.c ? `<div class="contoh dk-furi">${rubyBr(c.c)}${c.ca ? `<br><i style="font-family:var(--font-sans);">${esc(c.ca)}</i>` : ""}</div>` : ""}${c.n ? `<div class="dk-sm" style="margin-top:8px;">📝 ${esc(c.n)}</div>` : ""}`;
    const gam = !rev && c.g;   // kartu bergambar: depan = gambar, belakang = Jepang + arti + fungsi (kolom catatan)
    const front = gam ? `<div class="front"><img src="${esc(c.g)}" alt="" style="max-width:100%;max-height:230px;border-radius:12px;background:#fff;"></div>` : rev ? `<div class="front" style="font-size:clamp(26px,7vw,48px);font-family:var(--font-sans);">${esc(c.a)}</div>` : `<div class="front f-jp dk-furi">${furi(c)}</div>`;
    const back = gam ? `<div class="front f-jp dk-furi" style="font-size:clamp(28px,8vw,44px);margin-top:0;">${furi(c)}</div>${reading}<div class="arti">${esc(c.a)}</div>${extra}` : rev ? `<div class="front f-jp dk-furi" style="font-size:clamp(34px,10vw,64px);margin-top:0;">${furi(c)}</div>${reading}${extra}` : `${reading}<div class="arti">${esc(c.a)}</div>${extra}`;
    const kembali = S.hist && S.hist.length ? `<button class="flash-btn back" onclick="DK.undo()" title="Kembali ke kartu sebelumnya">↶ Kembali</button>` : `<button class="flash-btn back" disabled>↶ Kembali</button>`;
    return top + `<div class="flash-stage"><span class="flash-badge left" id="badge-lupa">✕ LUPA</span><span class="flash-badge right" id="badge-ingat">✓ INGAT</span>
      <div class="flash-card enter ${S.flip ? "revealed" : ""}" id="flash-card" data-say="${esc(pk(c) || c.y)}" onclick="DK.tap(event)">
        <div class="no-pill">${S.i + 1}${baru(c) ? " · 🆕" : ""}${c.t ? " · " + esc(c.t) : ""}</div>
        ${front}<div class="back-face">${back}</div>
        <button class="say-btn" title="Dengarkan" onclick="event.stopPropagation();DK.suara()">🔊</button>
        <div class="tap-hint">👆 Tap kartu = bolak-balik · ← Geser Lupa · Ingat Geser →</div></div></div>
      <div class="flash-actions"><button class="flash-btn lupa" onclick="DK.rate(0)"><span class="ico">←</span><span>Lupa</span></button>${kembali}<button class="flash-btn ingat" onclick="DK.rate(2)"><span class="ico">→</span><span>Ingat</span></button></div>`;
  }
  if (S.mode === "pg") {
    const opts = it.opsi.map((o, i) => {
      const cl = S.pick < 0 ? "" : i === it.ans ? "ok" : i === S.pick ? "no" : "";
      return `<button class="dk-opt ${cl}" ${S.pick >= 0 ? "disabled" : ""} onclick="DK.pilih(${i})">${i + 1}. ${esc(o)}</button>`;
    }).join("");
    return top + `<div class="dk-card" style="min-height:160px;cursor:default;"><div class="dk-sm">${it.ar === "jp" ? "Apa artinya?" : "Kata Jepangnya?"}</div><div class="dk-big" ${it.ar === "id" ? `style="font-size:30px;font-family:var(--font-sans);"` : ""}>${depanH}</div>${speak}</div><div style="margin-top:12px;">${opts}</div>
      ${S.pick >= 0 ? `<button class="btn" style="width:100%;" onclick="DK.lanjut()">Lanjut ›</button>` : ""}`;
  }
  // ketik
  const tj = tujuanKetik(it), tanya = it.ar === "jp" ? (c.y ? "Ketik cara baca (kana)" : "Ketik artinya") : "Ketik kata Jepangnya (kanji/kana)";
  const hasil = S.cek ? `<div class="alert ${S.cek.ok ? "alert-ok" : "alert-err"}" style="margin-top:12px;">${S.cek.ok ? "✓ Benar!" : "✗ Salah"} — jawaban: <b>${esc(tj.join(" / "))}</b>${S.cek.ok ? "" : `<br>Jawabanmu: ${esc(S.cek.val)}`}</div>` : "";
  return top + `<div class="dk-card" style="min-height:160px;cursor:default;"><div class="dk-sm">${tanya}</div><div class="dk-big" ${it.ar === "id" ? `style="font-size:30px;font-family:var(--font-sans);"` : ""}>${depanH}</div>${speak}</div>
    <div style="margin-top:12px;"><input id="dk-in" class="dk-in" autocomplete="off" ${S.cek ? "disabled" : ""} value="${esc(S.cek ? S.cek.val : "")}" onkeydown="if(event.key==='Enter'&&!event.isComposing){event.preventDefault();DK.cek();}" placeholder="…"></div>
    ${hasil}<div style="margin-top:10px;">${S.cek ? `<button class="btn" style="width:100%;" onclick="DK.lanjut()">Lanjut ›</button>` : `<button class="btn" style="width:100%;" onclick="DK.cek()">Periksa</button>`}</div>`;
}

function viewCocok() {
  const S = V.S, R = S.round;
  if (!R) return viewSelesai();
  const lt = it => it.ar === "jp" ? `<span class="dk-furi">${furi(it.c)}</span>` : esc(it.c.a), rt = it => it.ar === "jp" ? esc(it.c.a) : esc(teksJawab(it.c, "id"));
  const tile = (it, side, i) => {
    const key = side + i, done = R.done.has(it), sel = (side === "L" ? R.sl : R.sr) === i;
    const bad = R.bad && R.bad[side] === i;
    return `<button class="dk-tile ${done ? "ok" : bad ? "bad" : sel ? "sel" : ""}" ${done ? "disabled" : ""} onclick="DK.mt('${side}',${i})">${side === "L" ? lt(it) : rt(it)}</button>`;
  };
  return `<div class="dk-sm" style="margin-bottom:8px;">Pilih satu di kiri, lalu pasangannya di kanan.</div><div class="dk-mt"><div>${R.L.map((it, i) => `<div style="margin-bottom:8px;">${tile(it, "L", i)}</div>`).join("")}</div><div>${R.R.map((it, i) => `<div style="margin-bottom:8px;">${tile(it, "R", i)}</div>`).join("")}</div></div>
    ${R.done.size === R.L.length ? `<button class="btn" style="width:100%;margin-top:8px;" onclick="DK.lanjut()">${S.i + R.L.length >= S.q.length ? "Selesai ›" : "Ronde berikutnya ›"}</button>` : ""}`;
}

function viewSelesai() {
  const S = V.S, tot = S.b + S.s, p = tot ? Math.round(S.b / tot * 100) : 100;
  return `<div class="panel" style="text-align:center;"><h2>🎉 Selesai</h2><div style="font-size:42px;font-weight:800;">${p}%</div>
    <p class="dk-sm" style="margin:8px 0 14px;">${S.b} benar · ${S.s} salah · ${S.q.length} kartu</p>
    <div class="dk-row" style="justify-content:center;">${S.salah.length ? `<button class="btn" onclick="DK.ulangSalah()">🔁 Ulangi yang salah (${S.salah.length})</button>` : ""}<button class="btn ghost" onclick="DK.keluar()">Kembali ke deck</button></div></div>`;
}

/* ---------- Aksi ---------- */
const val = id => (document.getElementById(id) || {}).value || "";
let swiped = false, drag = null, winOn = false;
const THRESH = 90;
function fit() {   // kata panjang / banyak furigana dikecilkan sampai muat di kartu
  const card = document.getElementById("flash-card"), f = card && card.querySelector(".front.f-jp"); if (!f) return;
  f.style.fontSize = ""; let fs = parseFloat(getComputedStyle(f).fontSize) || 72, n = 0;
  const over = () => f.scrollWidth > card.clientWidth - 40 || card.scrollHeight > card.clientHeight + 1;
  while (n++ < 30 && fs > 18 && over()) { fs *= 0.88; f.style.fontSize = fs + "px"; }
}
function bindSwipe() {
  const card = document.getElementById("flash-card"); if (!card) return;
  const bl = () => document.getElementById("badge-lupa"), br = () => document.getElementById("badge-ingat");
  const down = (x, y) => { drag = { x, y, dx: 0, card }; swiped = false; card.classList.add("swiping"); };
  card.addEventListener("touchstart", e => down(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  card.addEventListener("touchmove", e => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  card.addEventListener("touchend", up); card.addEventListener("touchcancel", cancel);
  card.addEventListener("mousedown", e => down(e.clientX, e.clientY));
  if (!winOn) { winOn = true; window.addEventListener("mousemove", e => { if (drag) move(e.clientX, e.clientY); }); window.addEventListener("mouseup", () => { if (drag) up(); }); }
  function move(x, y) {
    if (!drag) return; const dx = x - drag.x, dy = y - drag.y; drag.dx = dx;
    if (Math.abs(dy) > Math.abs(dx) * 1.2 && Math.abs(dy) > 20) return cancel();
    if (Math.abs(dx) > 8) swiped = true;
    drag.card.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
    if (bl()) bl().style.opacity = dx < 0 ? Math.min(1, -dx / THRESH) : 0; if (br()) br().style.opacity = dx > 0 ? Math.min(1, dx / THRESH) : 0;
  }
  function up() {
    const d = drag; if (!d) return; drag = null; d.card.classList.remove("swiping");
    if (d.dx <= -THRESH) { d.card.classList.add("leave-left"); setTimeout(() => DK.rate(0), 180); }
    else if (d.dx >= THRESH) { d.card.classList.add("leave-right"); setTimeout(() => DK.rate(2), 180); }
    else cancel(d.card);
  }
  function cancel(c) { const cd = (c && c.style ? c : drag && drag.card) || card; drag = null; cd.classList.remove("swiping"); cd.style.transform = ""; if (bl()) bl().style.opacity = 0; if (br()) br().style.opacity = 0; }
}
let keyOn = false;
function installKeys() {
  if (keyOn) return; keyOn = true;
  document.addEventListener("visibilitychange", () => { if (document.hidden) simpanSesi(); });
  document.addEventListener("keydown", e => {
    if (!document.getElementById("dk-root") || V.view !== "study" || !V.S) return;
    const t = e.target && e.target.tagName; if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
    const S = V.S;
    if (S.mode === "flash" && S.i < S.q.length) {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); DK.tap({}); }
      else if (e.key === "ArrowLeft") DK.rate(0);
      else if (e.key === "ArrowRight") DK.rate(2);
      else if (e.key === "Backspace" || e.key === "ArrowUp") { e.preventDefault(); DK.undo(); }
    } else if (S.mode === "pg" && S.i < S.q.length) {
      if (S.pick < 0 && /^[1-4]$/.test(e.key) && +e.key <= S.q[S.i].opsi.length) DK.pilih(+e.key - 1);
      else if (S.pick >= 0 && (e.key === " " || e.key === "Enter")) { e.preventDefault(); DK.lanjut(); }
    }
  });
}

export async function renderDeckTab(fb, ctx) {
  FB = fb; CTX = ctx; V.ro = false;
  if (!FB.userIsGuru()) return `<div class="card">Khusus guru.</div>`;
  { // nama kelas = koleksi kelas + kelas yang tercatat di profil siswa (kelas bisa hanya ada di siswa)
    const nm = new Set(); V.siswaList = [];
    try { (await FB.listKelas()).forEach(k => { const n = String(k.nama || "").trim(); if (n) nm.add(n); }); } catch (e) {}
    try { (await FB.listSiswa()).forEach(x => { const n = String(x.kelas || "").trim(); if (n) nm.add(n); if ((x.role || "student") === "student") V.siswaList.push({ uid: x.uid, nama: x.nama || x.email || x.uid, kelas: n }); }); } catch (e) {}
    V.kelasList = [...nm].sort((a, b) => a.localeCompare(b, "id"));
  }
  try { IDX = await ST.index(); } catch (e) { return `<div class="alert alert-err">Gagal memuat deck: ${esc(e.message || e)}</div>`; }
  LOKALN = 0;
  if (!LOKAL) { try { const ids = new Set(IDX.map(x => x.id)); LOKALN = (await IDB.all()).filter(x => !ids.has(x.id)).length; } catch (e) {} }
  if (V.view === "study" && !V.S) V.view = V.deck ? "deck" : "list";
  if (V.view === "deck" && !V.deck) V.view = "list";
  window.DK = buatDK();
  installKeys(); applyFuri();
  return `<div id="dk-root">${view()}</div>`;
}

/* ---------- Mode SISWA: daftar deck dari guru untuk kelasnya, hanya baca. ctx = { toast, kelas, guru } ---------- */
export async function renderDeckSiswa(fb, ctx) {
  FB = fb; CTX = ctx; V.ro = true; V.view = "list"; V.deck = null; V.S = null; V.edit = null; V.stage = null; V.q = ""; V.page = 0; V.sort = "asli";
  window.DK = buatDK();
  for (const k of ["baru", "rename", "hapusDeck", "simpanKartu", "hapusKartu", "bulk", "pilihFile", "submit", "template", "ekspor", "edit", "batalEdit", "terbit", "tarik", "pubSet", "pubKelas", "migrasi", "stOn", "stTarget", "stNama", "batalStage"]) window.DK[k] = () => {};
  installKeys(); applyFuri();
  try { V.pubList = (await FB.deckPubIndex()).filter(x => ctx.guru || (x.aktif !== false && (x.semua || (x.kelas || []).includes(ctx.kelas) || (x.siswa || []).includes(ctx.uid)))); V.pubErr = ""; }
  catch (e) { V.pubList = null; V.pubErr = String((e && (e.code || e.message)) || e); }
  return `<div id="dk-root">${view()}</div>`;
}

function buatDK() {
  return {
    list() { V.view = "list"; V.deck = null; V.id = ""; V.q = ""; V.page = 0; V.edit = null; paint(); },
    async buka(id) {
      try {
        let d;
        if (V.ro) {
          d = await FB.deckPubGet(id); if (!d) return toast("Deck tidak tersedia");
          d.cards = d.cards || []; let m = {}; try { m = await FB.deckProgresGet(id); } catch (e) {}
          d.cards.forEach(c => { const pr = m[c.id]; if (pr) { Object.assign(c, pr); if (!c.x) delete c.x; } });
        } else { d = await ST.get(id); if (!d) return toast("Deck tidak ditemukan"); d.cards = d.cards || []; }
        V.deck = d; V.id = id; V.view = "deck"; V.q = ""; V.page = 0; V.edit = null;
        V.pubDraft = d.pub ? { aktif: d.pub.aktif !== false, semua: !!d.pub.semua, kelas: [...(d.pub.kelas || [])], siswa: [...(d.pub.siswa || [])] } : { aktif: true, semua: false, kelas: [], siswa: [] };
        paint();
      } catch (e) { toast("❌ " + (e.message || e)); }
    },
    async baru() {
      const nama = (prompt("Nama deck baru:") || "").trim(); if (!nama) return;
      V.deck = { id: newId(), nama, cards: [] };
      try { await simpan(); V.view = "deck"; V.q = ""; V.page = 0; V.edit = null; paint(); } catch (e) { toast("❌ " + (e.message || e)); }
    },
    async rename() { const nama = (prompt("Nama deck:", V.deck.nama) || "").trim(); if (!nama) return; V.deck.nama = nama; try { await simpan(); paint(); } catch (e) { toast("❌ " + (e.message || e)); } },
    async hapusDeck() {
      if (!confirm(`Hapus deck "${V.deck.nama}" beserta ${V.deck.cards.length} kartu? Tidak bisa dibatalkan.`)) return;
      try { if (V.deck.pub && !LOKAL) { try { await FB.deckPubDelete(V.deck.id); await FB.deckPubSetIndex((await FB.deckPubIndex()).filter(x => x.id !== V.deck.id)); } catch (e) {} } await ST.del(V.deck.id); IDX = IDX.filter(x => x.id !== V.deck.id); await ST.setIndex(IDX); toast("🗑 Deck dihapus"); DK.list(); } catch (e) { toast("❌ " + (e.message || e)); }
    },
    urutTabel(v) { V.sort = v; V.page = 0; paint(); },
    cari(v) { V.q = v; V.page = 0; paint(); }, page(n) { V.page = n; paint(); },
    cfg(k, v) { V.cfg[k] = v; if (k === "mode" && v !== "flash" && V.cfg.sumber === "due") V.cfg.sumber = "semua"; if (k === "mode" && v === "flash") V.cfg.sumber = "due"; paint(); },
    mulai, template: buatTemplate, ekspor,
    // --- kartu ---
    edit(i) { V.edit = i; paint(); window.scrollTo({ top: 0, behavior: "smooth" }); }, batalEdit() { V.edit = null; paint(); },
    async simpanKartu() {
      const c = { k: val("dk-k").trim(), y: val("dk-y").trim(), a: val("dk-a").trim(), c: val("dk-c").trim(), ca: val("dk-ca").trim(), n: val("dk-n").trim(), t: val("dk-t").trim() };
      if (!c.k) return toast("Kata wajib diisi"); if (!c.a && !c.y) return toast("Isi Arti atau Kana");
      const d = V.deck, ed = V.edit;
      if (ed !== null && ed >= 0) d.cards[ed] = { ...d.cards[ed], ...c };
      else { if (d.cards.some(x => keyOf(x) === keyOf(c))) return toast("Kartu dobel, dilewati"); d.cards.push(c); }
      try { await simpan(); V.edit = null; paint(); toast(ed !== null ? "✓ Kartu diperbarui" : "✓ Kartu ditambah"); setTimeout(() => { const k = document.getElementById("dk-k"); if (k) k.focus(); }, 30); } catch (e) { toast("❌ " + (e.message || e)); }
    },
    async hapusKartu(i) { const c = V.deck.cards[i]; if (!confirm(`Hapus kartu "${pk(c)}"?`)) return; V.deck.cards.splice(i, 1); try { await simpan(); paint(); } catch (e) { toast("❌ " + (e.message || e)); } },
    async bulk() {
      const lines = val("dk-bulk").split(/\r?\n/).map(s => s.trim()).filter(Boolean); if (!lines.length) return toast("Kosong");
      const aoa = lines.map(l => (l.includes("\t") ? l.split("\t") : l.includes("|") ? l.split("|") : l.split(";")).map(s => s.trim()));
      const norm3 = aoa.map(r => r.length === 2 ? [r[0], "", r[1]] : r);
      const p = parseRows(norm3.map(r => r)), d = V.deck, ada = new Set(d.cards.map(keyOf));
      const baruK = p.cards.filter(c => !ada.has(keyOf(c)));
      d.cards.push(...baruK);
      try { await simpan(); paint(); toast(`✓ ${baruK.length} kartu ditambah` + (p.skip.length || p.cards.length - baruK.length ? ` · ${p.skip.length + p.cards.length - baruK.length} dilewati` : "")); } catch (e) { toast("❌ " + (e.message || e)); }
    },
    // --- impor ---
    async pilihFile(el) {
      const fs = [...el.files]; el.value = ""; if (!fs.length) return;
      try { await window.ensureXlsx(); } catch (e) { return; }   // ensureXlsx sudah menampilkan pesan gagal
      const st = [];
      for (const f of fs) { try { st.push(...await bacaFile(f)); } catch (e) { toast(`❌ ${f.name}: ${e.message || e}`); } }
      if (!st.length) return toast("Tidak ada baris kartu yang terbaca. Pakai Template Excel.");
      V.stage = st; paint();
    },
    stOn(i, b) { V.stage[i].on = b; paint(); }, stTarget(i, v) { V.stage[i].target = v; paint(); }, stNama(i, v) { V.stage[i].nama = v.trim() || V.stage[i].nama; },
    batalStage() { V.stage = null; paint(); },
    async submit() {
      const pilih = V.stage.filter(s => s.on && s.cards.length); if (!pilih.length) return toast("Tidak ada deck yang dicentang");
      V.busy = true; paint(); let nd = 0, nk = 0, gagal = 0; const sisa = [];
      for (const s of pilih) {
        try {
          let d;
          if (s.target === "new") d = { id: newId(), nama: s.nama, cards: [] };
          else { d = await ST.get(s.target); d.cards = d.cards || []; }
          const ada = new Set(d.cards.map(keyOf)), tambah = s.cards.filter(c => !ada.has(keyOf(c)));
          d.cards.push(...tambah);
          await ST.put(d); IDX = [...IDX.filter(x => x.id !== d.id), meta(d)]; nd++; nk += tambah.length;
        } catch (e) { gagal++; sisa.push(s); toast(`❌ ${s.nama}: ${e.message || e}`); }
      }
      try { await ST.setIndex(IDX); } catch (e) {}
      V.busy = false; V.stage = sisa.length ? sisa : null;
      paint(); toast(`✓ ${nk} kartu masuk ke ${nd} deck` + (gagal ? ` · ${gagal} gagal` : ""));
    },
    // deck bergambar bawaan (data/deck/*.json): masuk sebagai DRAFT; terbitkan sendiri ke kelas yang diinginkan
    async bawaan() {
      if (!confirm("Buat 2 deck bergambar (Pabrik Plastik 190 kartu + Tobi 180 kartu) sebagai draft? Deck dengan nama sama tidak dibuat dobel.")) return;
      V.busy = true; paint(); let n = 0;
      try {
        for (const f of ["plastik", "tobi"]) {
          const j = await (await fetch(`./data/deck/${f}.json?v=20261215b`)).json();
          if (IDX.some(x => x.nama === j.nama)) continue;
          const d = { id: newId(), nama: j.nama, cards: j.cards };
          await ST.put(d); IDX = [...IDX, meta(d)]; n++;
        }
        await ST.setIndex(IDX); toast(n ? `✓ ${n} deck bergambar dibuat (draft)` : "Deck bergambar sudah ada");
      } catch (e) { toast("❌ " + (e.message || e)); }
      V.busy = false; paint();
    },
    async migrasi() {
      try { const ids = new Set(IDX.map(x => x.id)); let n = 0; for (const d of (await IDB.all())) if (!ids.has(d.id)) { await FB.deckPut(d); IDX.push(meta(d)); n++; } await FB.deckSetIndex(IDX); LOKALN = 0; paint(); toast(`☁️ ${n} deck dipindahkan ke cloud`); } catch (e) { toast("❌ " + (e.message || e)); }
    },
    // --- sesi ---
    keluar() { simpanSesi(); V.S = null; V.view = "deck"; paint(); },
    flip() { V.S.flip = true; paint(); },
    rate(q) {
      const S = V.S, it = S.q[S.i]; if (!it || S.lock) return; const c = it.c;
      const h = { it, i: S.i, prev: { iv: c.iv, ez: c.ez, r: c.r, l: c.l, due: c.due, last: c.last }, salahBaru: false, ins: -1, b: S.b, s: S.s, dirty: S.dirty };
      const r = sched(c, q);
      c.iv = r.iv; c.ez = r.ez; c.last = Date.now(); c.due = q === 0 ? Date.now() : Date.now() + r.iv * DAY;
      if (q === 0) { c.l = (c.l || 0) + 1; if (!S.salah.includes(c)) { S.salah.push(c); S.s++; h.salahBaru = true; } h.ins = Math.min(S.i + 4, S.q.length); S.q.splice(h.ins, 0, it); }
      else { c.r = (c.r || 0) + 1; if (!S.salah.includes(c)) S.b++; }
      (S.hist = S.hist || []).push(h);
      S.dirty++; selesaiItem(); if (S.dirty >= (V.ro ? 4 : 10) || S.i >= S.q.length) simpanSesi(); paint();
    },
    undo() {
      const S = V.S, h = S.hist && S.hist.pop(); if (!h) return;
      const c = h.it.c; for (const k of Object.keys(h.prev)) { if (h.prev[k] === undefined) delete c[k]; else c[k] = h.prev[k]; }
      if (h.ins >= 0) S.q.splice(h.ins, 1);
      if (h.salahBaru) S.salah = S.salah.filter(x => x !== c);
      S.b = h.b; S.s = h.s; S.i = h.i; S.flip = false; S.dirty = h.dirty + 1; paint();
    },
    tap(ev) {
      if (swiped) { swiped = false; return; }
      const S = V.S, card = document.getElementById("flash-card"); if (!card) return;
      S.flip = !S.flip; card.classList.toggle("revealed", S.flip); fit();
    },
    aktif(i, on) { const c = V.deck.cards[i]; if (on) delete c.x; else c.x = 1; simpanTunda(); const y = window.scrollY; paint(); window.scrollTo(0, y); },
    pilihSemua(on) {
      const q = V.q.trim().toLowerCase();
      V.deck.cards.forEach(c => { if (!q || [c.k, c.y, c.a, c.c, c.t, c.n].join(" ").toLowerCase().includes(q)) { if (on) delete c.x; else c.x = 1; } });
      simpanTunda(); const y = window.scrollY; paint(); window.scrollTo(0, y);
    },
    tagAktif(t) {
      const cs = V.deck.cards.filter(c => (String(c.t || "").trim() || "(tanpa tag)") === t); const semua = cs.every(c => !c.x);
      cs.forEach(c => { if (semua) c.x = 1; else delete c.x; });
      simpanTunda(); const y = window.scrollY; paint(); window.scrollTo(0, y);
    },
    tagSaja(t) {
      V.deck.cards.forEach(c => { if ((String(c.t || "").trim() || "(tanpa tag)") === t) delete c.x; else c.x = 1; });
      simpanTunda(); const y = window.scrollY; paint(); window.scrollTo(0, y); toast("🎯 Hanya tag \"" + t + "\" yang dihafalkan");
    },
    hanyaTampil() {
      const q = V.q.trim().toLowerCase();
      V.deck.cards.forEach(c => { if ([c.k, c.y, c.a, c.c, c.t, c.n].join(" ").toLowerCase().includes(q)) delete c.x; else c.x = 1; });
      simpanTunda(); const y = window.scrollY; paint(); window.scrollTo(0, y); toast("🎯 Hanya hasil pencarian yang dihafalkan");
    },
    lewati() {
      const S = V.S, it = S.q[S.i]; if (!it) return; const c = it.c; c.x = 1;
      S.q = S.q.filter((x, k) => k < S.i || x.c !== c); S.hist = []; S.flip = false; S.pick = -1; S.cek = null; S.dirty++;
      simpanTunda(); toast("🚫 Kartu dilewati (tidak dihafalkan)"); paint();
    },
    arah() {
      const S = V.S, cur = (S.q[S.i] || S.q[0]); if (!cur) return; const n = cur.ar === "jp" ? "id" : "jp"; V.cfg.arah = n;
      for (let k = S.i; k < S.q.length; k++) { S.q[k].ar = n; if (S.mode === "pg") buatOpsi(S.q[k], V.deck.cards); }
      if (S.mode === "cocok" && S.round) mulaiRonde();
      S.flip = false; S.pick = -1; S.cek = null; paint();
    },
    // --- terbit ke kelas ---
    pubSet(k, v) { V.pubDraft[k] = v; paint(); },
    pubSiswa(uid, on) { const pd = V.pubDraft; pd.siswa = pd.siswa || []; if (on && !pd.siswa.includes(uid)) pd.siswa.push(uid); if (!on) pd.siswa = pd.siswa.filter(x => x !== uid); const b = document.getElementById("dk-pubsiswa"); if (b) b.innerHTML = boxSiswa(pd); },
    pubSiswaCari(v) { V.pubQ = v; const b = document.getElementById("dk-pubsiswa"); if (b) b.innerHTML = boxSiswa(V.pubDraft); },
    pubKelas(i, on) { const n = PUBNAMES[i], l = V.pubDraft.kelas; if (on && !l.includes(n)) l.push(n); if (!on) V.pubDraft.kelas = l.filter(x => x !== n); paint(); },
    async terbit() {
      if (LOKAL) return toast("Terbit butuh Firestore: publish aturan guru_deck & deck_kelas dulu");
      const d = V.deck, pd = V.pubDraft;
      if (!pd.semua && !pd.kelas.length && !(pd.siswa || []).length) return toast("Pilih minimal satu kelas atau siswa, atau centang Semua siswa");
      const act = d.cards.filter(c => !c.x); if (!act.length) return toast("Tidak ada kartu yang dicentang untuk diterbitkan");
      const used = new Set(), cards = act.map(c => { let id = cid(c); while (used.has(id)) id += "_"; used.add(id); const o = { id, k: c.k }; ["y", "a", "c", "ca", "n", "t", "g"].forEach(f => { if (c[f]) o[f] = c[f]; }); return o; });
      if (JSON.stringify(cards).length > MAXB) return toast("Deck terlalu besar untuk diterbitkan. Pecah jadi beberapa deck.");
      const info = { nama: d.nama, kelas: [...pd.kelas], siswa: [...(pd.siswa || [])], semua: !!pd.semua, aktif: pd.aktif !== false };
      V.busy = true; paint();
      try {
        await FB.deckPubPut(d.id, { ...info, cards });
        const list = (await FB.deckPubIndex()).filter(x => x.id !== d.id); list.push({ id: d.id, n: cards.length, ...info });
        await FB.deckPubSetIndex(list);
        d.pub = { ...info, n: cards.length, sig: sigOf(d), at: Date.now() }; await simpan();
        toast(`✅ Diterbitkan: ${cards.length} kartu → ${info.semua ? "semua siswa" : [...info.kelas, ...(info.siswa.length ? [info.siswa.length + " siswa"] : [])].join(", ")}`);
      } catch (e) { toast("❌ Gagal menerbitkan: " + (e.message || e)); }
      V.busy = false; paint();
    },
    async tarik() {
      const d = V.deck; if (!d.pub || !confirm(`Tarik deck "${d.nama}" dari siswa? Progres belajar siswa tetap tersimpan.`)) return;
      try {
        await FB.deckPubDelete(d.id); await FB.deckPubSetIndex((await FB.deckPubIndex()).filter(x => x.id !== d.id));
        d.pub = null; V.pubDraft = { aktif: true, semua: false, kelas: [], siswa: [] }; await simpan(); toast("🚫 Deck ditarik dari siswa"); paint();
      } catch (e) { toast("❌ " + (e.message || e)); }
    },
    furi() { try { localStorage.setItem("shirose-haf-furi", furiOn() ? "0" : "1"); } catch (e) {} applyFuri(); const b = document.getElementById("dk-furi-btn"); if (b) { b.textContent = furiOn() ? "ふりがな ON" : "ふりがな OFF"; b.setAttribute("aria-pressed", String(furiOn())); } fit(); },
    pilih(i) { const S = V.S, it = S.q[S.i]; if (S.pick >= 0) return; S.pick = i; if (i === it.ans) S.b++; else { S.s++; S.salah.push(it.c); } paint(); },
    cek() {
      const S = V.S, it = S.q[S.i]; if (S.cek) return;
      const v = val("dk-in"); if (!v.trim()) return;
      const tj = tujuanKetik(it), ok = tj.some(t => n2(t) === n2(v)) || (it.ar === "jp" && !it.c.y && n2(it.c.a) === n2(v));
      S.cek = { ok, val: v }; if (ok) S.b++; else { S.s++; S.salah.push(it.c); } paint();
    },
    lanjut() {
      const S = V.S;
      if (S.mode === "cocok") { S.i += S.round.L.length; if (S.i >= S.q.length) S.round = null; else mulaiRonde(); paint(); return; }
      selesaiItem(); paint();
    },
    mt(side, i) {
      const S = V.S, R = S.round; if (!R || R.bad) return;
      if (side === "L") R.sl = R.sl === i ? -1 : i; else R.sr = R.sr === i ? -1 : i;
      if (R.sl >= 0 && R.sr >= 0) {
        const a = R.L[R.sl], b = R.R[R.sr];
        if (a === b) { R.done.add(a); S.b++; R.sl = R.sr = -1; }
        else { S.s++; if (!S.salah.includes(a.c)) S.salah.push(a.c); R.bad = { L: R.sl, R: R.sr }; paint(); setTimeout(() => { if (V.S && V.S.round === R) { R.bad = null; R.sl = R.sr = -1; paint(); } }, 600); return; }
      }
      paint();
    },
    ulangSalah() {
      const S = V.S, set = new Set(S.salah), items = S.q.filter((it, i, a) => set.has(it.c) && a.findIndex(x => x.c === it.c) === i);
      V.S = { ...S, hist: [], q: rnd(items), i: 0, flip: false, pick: -1, cek: null, b: 0, s: 0, salah: [], round: null, dirty: S.dirty };
      if (V.S.mode === "pg") V.S.q.forEach(it => buatOpsi(it, V.deck.cards));
      if (V.S.mode === "cocok") mulaiRonde();
      paint();
    },
    suara() { try { const S = V.S, it = S.q[S.i]; if (window.SV) window.SV.speak(pk(it.c), { role: "kosakata", say: it.c.y || undefined }); else { const u = new SpeechSynthesisUtterance(it.c.y || pk(it.c)); u.lang = "ja-JP"; speechSynthesis.cancel(); speechSynthesis.speak(u); } } catch (e) { toast("Suara tidak didukung browser ini"); } },
  };
}
