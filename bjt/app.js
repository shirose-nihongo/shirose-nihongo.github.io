const $ = id => document.getElementById(id);
const el = (tag, text, cls) => Object.assign(document.createElement(tag), {textContent: text || "", className: cls || ""});
const tbl = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

function tab(t) {
  document.querySelectorAll("section").forEach(s => s.hidden = s.id !== t);
  document.querySelectorAll("nav button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === t));
}
document.querySelectorAll("nav button").forEach(b => b.onclick = () => tab(b.dataset.t));
tab("kartu");

/* ===== Kartu: kotoba (data.js), kanji & bunpou (data situs) ===== */
// Pola bunpou bisnis; teksnya harus sama persis dengan "pola" di ../data/bunpou-n*.json
const POLA = ["にあたり・にあたって","に際[さい]して","に先立[さきだ]ち","に伴[ともな]って・に伴[ともな]い","に応[おう]じて","にしたがって","を通[つう]じて・を通[とお]して","を問[と]わず","にかかわらず","を踏[ふ]まえて","〜上で（うえで）","〜をはじめ","〜とおり","かねる","かねない","ざるを得[え]ない","にほかならない","上[うえ]は","ものの","つつ","ならいざしらず","極[きわ]まりない・極[きわ]まる"];
const HARI = 12;
const polos = s => String(s || "").replace(/\[[^\]]*\]/g, "");
const kartu = (kind, front, reading, back, fungsi) => ({ tipe: "ssw", skey: `bjt:${kind}:${front}`, badge: "BJT · " + kind.toUpperCase(), front, reading, back, fungsi: fungsi || "" });
const KOTOBA = Object.values(VOCAB).flat().map(v => kartu("kotoba", ...v));
let KANJI = [], BUNPOU = [], hari = [];
const json = async f => { const r = await fetch(`../data/${f}.json`); if (!r.ok) throw new Error(f); return r.json(); };

async function siapkan() {
  try {
    const kanji = (await Promise.all([5, 4, 3, 2, 1].map(n => json("kanji-n" + n)))).flat();
    const peta = new Map(kanji.map(k => [k.k, k]));
    KANJI = [...new Set(KOTOBA.flatMap(c => [...c.front]))].filter(ch => peta.has(ch)).map(ch => {
      const k = peta.get(ch);
      return kartu("kanji", ch, [k.on, k.kun].filter(Boolean).join(" / "), k.a, (k.c || []).slice(0, 3).map(c => `${c.k}（${c.r}）${c.a}`).join(" · "));
    });
    const bunpou = (await Promise.all([1, 2, 3].map(n => json("bunpou-n" + n)))).flat();
    const perPola = new Map(bunpou.map(b => [b.pola, b]));
    BUNPOU = POLA.map(p => perPola.get(p)).filter(Boolean).map(b => kartu("bunpou", polos(b.pola), "", b.arti, [polos(b.contoh), b.arti_contoh].filter(Boolean).join(" — ")));
  } catch (e) { console.warn("data situs tidak terbaca:", e.message); }
  // Bagi rata ke 12 hari; kanji hari itu = kanji baru dari kotoba hari itu.
  const porsi = (a, i) => a.slice(Math.round(i * a.length / HARI), Math.round((i + 1) * a.length / HARI));
  const sudah = new Set();
  hari = Array.from({length: HARI}, (_, i) => {
    const kotoba = porsi(KOTOBA, i);
    const kanji = KANJI.filter(k => !sudah.has(k.front) && kotoba.some(c => c.front.includes(k.front)));
    kanji.forEach(k => sudah.add(k.front));
    return { kotoba, kanji, bunpou: porsi(BUNPOU, i) };
  });
  isiPilihan(); gambarSilabus();
}

let materi = {};
function isiPilihan() {
  materi = { "Semua kotoba": KOTOBA, "Semua kanji": KANJI, "Semua bunpou": BUNPOU };
  for (const [t, list] of Object.entries(VOCAB)) materi["Kotoba · " + t] = KOTOBA.filter(c => list.some(v => v[0] === c.front));
  $("isi").replaceChildren(...Object.entries(materi).filter(([, a]) => a.length).map(([n, a]) => new Option(`${n} (${a.length})`, n)));
}

// Serahkan antrean ke mesin hafalan situs utama (#hafalan/go membacanya dari sessionStorage).
function hafalkan(cards, { mode = "flashcard", dir = "jp2id", jml = 0, acak = true } = {}) {
  if (!cards.length) return;
  let q = cards.map((c, i) => ({ ...c, no: i + 1, idx: i }));
  if (acak) shuffle(q);
  if (jml > 0) q = q.slice(0, jml);
  try { localStorage.setItem("shirose-haf-dir", dir); } catch {}
  sessionStorage.setItem("shirose-ssw-hafsess", JSON.stringify({ lvl: "ssw-bjt", q, pos: 0, mode, dir, back: "bjt", score: { benar: 0, salah: 0 } }));
  location.href = "../index.html#hafalan/go";
}
$("mulai").onclick = () => hafalkan(materi[$("isi").value] || [], { mode: $("mode").value, dir: $("arah").value, jml: +$("jml").value || 0, acak: $("acak").checked });

/* ===== Silabus ===== */
function gambarSilabus() {
  const selesai = load("bjt-silabus", []);
  $("progres").textContent = `${selesai.length}/${HARI} hari selesai`;
  $("hari").replaceChildren(...hari.map((h, i) => {
    const cek = tbl("input", { type: "checkbox", checked: selesai.includes(i), ariaLabel: `Hari ${i + 1} selesai` });
    cek.onchange = () => { save("bjt-silabus", cek.checked ? [...selesai, i] : selesai.filter(x => x !== i)); gambarSilabus(); };
    const tombol = [["Kotoba", h.kotoba], ["Kanji", h.kanji], ["Bunpou", h.bunpou]].filter(([, a]) => a.length).map(([n, a]) => {
      const b = el("button", `${n} (${a.length})`); b.onclick = () => hafalkan(a, { acak: false }); return b;
    });
    return tbl("div", { className: "box" },
      tbl("div", { className: "row" }, tbl("label", {}, cek, ` Hari ${i + 1}`), ...tombol),
      tbl("details", {}, el("summary", "Lihat isi"), ...[h.kotoba, h.kanji, h.bunpou].filter(a => a.length).map(a => el("p", a.map(c => `${c.front}（${c.back}）`).join("、")))));
  }));
}

/* ===== Ujian ===== */
const PAKET_SEMUA = { "Paket 1": Object.fromEntries(Object.entries(SOAL).slice(0, 3)), ...PAKET, "Pola lanjutan": Object.fromEntries(Object.entries(SOAL).slice(3)) };
let ujian = null;
function daftarPaket() {
  $("daftarPaket").replaceChildren(...Object.entries(PAKET_SEMUA).map(([nama, isi]) => {
    const b = el("button", `${nama} (${Object.values(isi).flat().length} soal)`); b.onclick = () => mulaiUjian(nama); return b;
  }));
  const r = load("bjt-riwayat", []);
  $("riwayat").textContent = r.length ? "Riwayat: " + r.slice(-5).reverse().map(x => `${x.tgl} ${x.paket} ${x.benar}/${x.total}`).join(" · ") : "";
}
function mulaiUjian(nama) {
  const soal = Object.entries(PAKET_SEMUA[nama]).flatMap(([bagian, list]) => {
    let bacaan = "";
    return list.map(s => {
      if (s.p && !s.p.startsWith("（同じ")) bacaan = s.p;   // soal lanjutan tetap menampilkan bacaannya
      return { ...s, bagian, bacaan: s.p ? bacaan : "", opsi: shuffle([...s.o]), pilih: null };
    });
  });
  ujian = { nama, soal, i: 0, selesai: false, habis: Date.now() + soal.length * 60000 };
  $("menu").hidden = true; $("kerja").hidden = false; $("nilai").textContent = "";
  clearInterval(mulaiUjian.t); mulaiUjian.t = setInterval(detik, 1000);
  detik(); tampilSoal();
}
function detik() {
  if (!ujian || ujian.selesai) return;
  const s = Math.max(0, Math.round((ujian.habis - Date.now()) / 1000));
  $("jam").textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  if (!s) kumpulkan();
}
function tampilSoal() {
  const { soal, i, selesai } = ujian, s = soal[i];
  $("nomor").replaceChildren(...soal.map((x, n) => {
    const b = el("button", String(n + 1), "num " + (selesai ? (x.pilih === x.o[0] ? "ok" : "no") : x.pilih ? "isi" : ""));
    b.setAttribute("aria-pressed", n === i && !selesai);
    b.onclick = () => { ujian.i = n; tampilSoal(); };
    return b;
  }));
  const isi = [el("p", s.bagian)];
  if (s.bacaan) isi.push(el("p", s.bacaan, "passage"));
  isi.push(el("p", `${i + 1}. ${s.q}`));
  for (const o of s.opsi) {
    const b = el("button", o, "opt");
    if (selesai) { b.disabled = true; if (o === s.o[0]) b.classList.add("ok"); else if (o === s.pilih) b.classList.add("no"); }
    else { b.setAttribute("aria-pressed", s.pilih === o); b.onclick = () => { s.pilih = o; tampilSoal(); }; }
    isi.push(b);
  }
  if (selesai) isi.push(el("p", (s.pilih ? "" : "Tidak dijawab. ") + s.e));
  $("lembar").replaceChildren(...isi);
  $("kumpul").hidden = selesai;
}
function kumpulkan() {
  ujian.selesai = true; clearInterval(mulaiUjian.t);
  const benar = ujian.soal.filter(s => s.pilih === s.o[0]).length;
  const per = [...new Set(ujian.soal.map(s => s.bagian))].map(b => { const a = ujian.soal.filter(s => s.bagian === b); return `${b} ${a.filter(s => s.pilih === s.o[0]).length}/${a.length}`; });
  $("nilai").textContent = `Nilai: ${benar}/${ujian.soal.length} — ${per.join(" · ")}. Pencet nomor untuk lihat pembahasan.`;
  save("bjt-riwayat", [...load("bjt-riwayat", []), { tgl: new Date().toLocaleDateString("id-ID"), paket: ujian.nama, benar, total: ujian.soal.length }].slice(-20));
  ujian.i = 0; tampilSoal();
}
const belumSelesai = () => ujian && !ujian.selesai;
$("kumpul").onclick = () => { const k = ujian.soal.filter(s => !s.pilih).length; if (!k || confirm(`${k} soal belum dijawab. Kumpulkan?`)) kumpulkan(); };
$("keluar").onclick = () => { if (belumSelesai() && !confirm("Keluar? Jawaban hilang.")) return; ujian = null; $("kerja").hidden = true; $("menu").hidden = false; daftarPaket(); };
$("sblm").onclick = () => { if (ujian.i > 0) { ujian.i--; tampilSoal(); } };
$("brkt").onclick = () => { if (ujian.i < ujian.soal.length - 1) { ujian.i++; tampilSoal(); } };
addEventListener("beforeunload", e => { if (belumSelesai()) e.preventDefault(); });
daftarPaket();

/* ===== Lembar jawab dengar ===== */
let jawaban = load("bjt-jawab", []);
function nilaiDengar() {
  const n = +$("banyak").value || 0, kunci = $("kunci").value.replace(/[^1-4]/g, "");
  if (!kunci) { $("hasilDengar").textContent = ""; return; }
  const cek = Math.min(n, kunci.length);
  const salah = [...Array(cek).keys()].filter(i => String(jawaban[i] || "") !== kunci[i]).map(i => i + 1);
  $("hasilDengar").textContent = `Benar ${cek - salah.length}/${cek}` + (salah.length ? `. Salah nomor: ${salah.join(", ")}` : "");
}
function gambarJawab() {
  const n = Math.min(100, Math.max(0, +$("banyak").value || 0));
  $("jawab").replaceChildren(...Array.from({length: n}, (_, i) => tbl("div", { className: "row" }, el("span", `${i + 1}.`), ...[1, 2, 3, 4].map(v => {
    const b = el("button", String(v), "num"); b.setAttribute("aria-pressed", jawaban[i] === v);
    b.onclick = () => { jawaban[i] = v; save("bjt-jawab", jawaban); [...b.parentNode.querySelectorAll("button")].forEach(x => x.setAttribute("aria-pressed", x === b)); nilaiDengar(); };
    return b;
  }))));
}
$("banyak").onchange = () => { gambarJawab(); nilaiDengar(); };
$("kunci").oninput = nilaiDengar;
$("kosongkan").onclick = () => { jawaban = []; save("bjt-jawab", jawaban); $("kunci").value = ""; gambarJawab(); nilaiDengar(); };
gambarJawab();

/* ===== Playlist & pemutar audio lokal ===== */
[["ビジネス日本語 — Meshclass","PLkHEeWXju_r4eeLYIW05AWJkkylyFOVKM"],
 ["Business Japanese — Marina","PLHuF2kLQvlSUIwtdk4DLWVMU8aXcGsMTd"],
 ["ビジネス日本語 — UJS","PLOpG6qwwmWL-iSByKf0UqQl6dEQItRW8f"],
 ["しごとの日本語 — じゃぱすた","PLlpVIbtDLEPVIDWFRSWxL5EU5VQiC00WQ"],
 ["ビジネス日本語 & 文化 — Arai Academy","PLPQ5oki5hQdsvLYyZG_qIufAKr9Yn8GiL"],
 ["BJT — nihongo class","PL0NV2hsu0fB-UfRiQ9bhW5sOVxJUNvleJ"],
 ["仕事の日本語・敬語 — kt Japanese Learning","PL102pOGCTgO-6KPNjvzvB6fJJvXoJaqPw"],
 ["ビジネス日本語会話 — mirai sensei","PLIm6EWIP99E79yIwotEfEFzF9bOzUMgbd"],
 ["Shadowing — Haru Sensei","PLe_2fLQK424hl6RhGcaksHPN1xDSGxwsE"]
].forEach(([n, id]) => $("pl").add(new Option(n, id)));
const playlist = () => {
  $("yt").src = "https://www.youtube-nocookie.com/embed/videoseries?list=" + $("pl").value;
  $("ytlink").href = "https://www.youtube.com/playlist?list=" + $("pl").value;
};
$("pl").onchange = playlist;
playlist();

let files = [], url = "";
function putar() {
  const f = files[$("track").selectedIndex]; if (!f) return;
  URL.revokeObjectURL(url);
  url = URL.createObjectURL(f);
  $("audio").src = url;
  $("audio").playbackRate = +$("rate").value;
}
$("file").onchange = () => {
  files = [...$("file").files].sort((a, b) => a.name.localeCompare(b.name, undefined, {numeric: true}));
  $("track").replaceChildren(...files.map(f => new Option(f.name)));
  putar();
};
$("track").onchange = putar;
$("rate").onchange = () => $("audio").playbackRate = +$("rate").value;
$("loop").onchange = () => $("audio").loop = $("loop").checked;

siapkan();
