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
const ringkas = (jelas, rumus, contoh, arti) => [jelas, ...rumus, contoh && `例: ${contoh}`, arti].filter(Boolean).join("<br>");
const UNG = UNGKAPAN.map(([p, baca, arti, jelas, contoh, ct]) => kartu("ungkapan", p, baca, arti, ringkas(jelas, [], contoh, ct)));
let KANJI = [], BUNPOU = [], hari = [];
const json = async f => { const r = await fetch(`../data/${f}.json`); if (!r.ok) throw new Error(f); return r.json(); };

/* ===== Kata bisa dipencet di pembahasan, lalu dimasukkan ke hafalan ===== */
const kamus = new Map();   // kata → kartu
let simpan = load("bjt-simpan", []);
const adaKanji = t => /[\u3400-\u9fff]/.test(t);
async function muatKamus(kanji) {
  for (const k of kanji) kamus.set(k.k, kartu("kanji", k.k, [k.on, k.kun].filter(Boolean).join(" / "), k.a));
  try {
    for (const v of (await Promise.all([1, 2, 3, 4, 5].map(n => json("kosakata-n" + n)))).flat()) {
      const kata = String(v.kata || "").replace(/[（(][^）)]*[）)]|[～〜]/g, "").trim();
      if (kata.length > 1 && adaKanji(kata)) kamus.set(kata, kartu("kotoba", kata, v.kana || "", v.arti || ""));
    }
  } catch (e) { console.warn("kamus:", e.message); }
  for (const c of [...KOTOBA, ...UNG]) kamus.set(c.front, c);
}
// Potong teks: cocokkan kata terpanjang dulu; yang ada di kamus jadi tombol.
function pencet(teks) {
  const hasil = []; let sisa = "";
  for (let i = 0; i < teks.length;) {
    let n = Math.min(14, teks.length - i);
    while (n > 0 && !kamus.has(teks.slice(i, i + n))) n--;
    if (!n) { sisa += teks[i++]; continue; }
    const c = kamus.get(teks.slice(i, i + n));
    const b = el("span", c.front, "kata"); b.tabIndex = 0; b.setAttribute("role", "button");
    b.onclick = () => bukaKata(c);
    b.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bukaKata(c); } };
    hasil.push(sisa, b); sisa = ""; i += n;
  }
  return [...hasil, sisa];
}
const tersimpan = c => simpan.some(x => x.front === c.front);
function bukaKata(c) {
  const t = el("button");
  const tulis = () => t.textContent = tersimpan(c) ? "✓ Ada di hafalan ujian (pencet untuk hapus)" : "➕ Masukin ke hafalan";
  t.onclick = () => { simpan = tersimpan(c) ? simpan.filter(x => x.front !== c.front) : [...simpan, c]; save("bjt-simpan", simpan); tulis(); gambarSimpan(); };
  tulis();
  const tutup = el("button", "Tutup"); tutup.onclick = () => $("kamus").close();
  $("kamus").replaceChildren(el("h3", c.front), el("p", c.reading), el("p", c.back), tbl("div", { className: "row" }, t, tutup));
  $("kamus").showModal();
}
function gambarSimpan() {
  $("hafalUjian").textContent = `▶ Hafalkan kata dari ujian (${simpan.length})`;
  $("hafalUjian").disabled = !simpan.length;
}
$("hafalUjian").onclick = () => hafalkan(simpan, pilihan());
gambarSimpan();

async function siapkan() {
  try {
    const kanji = (await Promise.all([5, 4, 3, 2, 1].map(n => json("kanji-n" + n)))).flat();
    await muatKamus(kanji);
    const peta = new Map(kanji.map(k => [k.k, k]));
    KANJI = [...new Set(KOTOBA.flatMap(c => [...c.front]))].filter(ch => peta.has(ch)).map(ch => {
      const k = peta.get(ch);
      return kartu("kanji", ch, [k.on, k.kun].filter(Boolean).join(" / "), k.a, (k.c || []).slice(0, 3).map(c => `${c.k}（${c.r}）${c.a}`).join(" · "));
    });
    const bunpou = (await Promise.all([1, 2, 3].map(n => json("bunpou-n" + n)))).flat();
    const perPola = new Map(bunpou.map(b => [b.pola, b]));
    BUNPOU = [...POLA.map(p => perPola.get(p)).filter(Boolean).map(b => kartu("bunpou", polos(b.pola), "", b.arti, ringkas(polos(b.penjelasan).replace(/^[^:]{0,40}: /, ""), (b.rumus || []).map(polos), polos(b.contoh), b.arti_contoh))), ...UNG];
  } catch (e) { console.warn("data situs tidak terbaca:", e.message); BUNPOU = UNG; }
  // Bagi rata ke 12 hari; kanji hari itu = kanji baru dari kotoba hari itu.
  const porsi = (a, i) => a.slice(Math.round(i * a.length / HARI), Math.round((i + 1) * a.length / HARI));
  const sudah = new Set();
  hari = Array.from({length: HARI}, (_, i) => {
    const kotoba = porsi(KOTOBA, i);
    const kanji = KANJI.filter(k => !sudah.has(k.front) && kotoba.some(c => c.front.includes(k.front)));
    kanji.forEach(k => sudah.add(k.front));
    return { kotoba, kanji, bunpou: porsi(BUNPOU, i) };
  });
  const dasar = [...KOTOBA, ...KANJI, ...BUNPOU];
  $("total").textContent = `${dasar.length} kartu: ${KOTOBA.length} kotoba, ${KANJI.length} kanji, ${BUNPOU.length} bunpou & ungkapan.`;
  $("mulai").onclick = () => hafalkan([...dasar, ...simpan.filter(c => !dasar.some(d => d.front === c.front))], pilihan());
  $("hafalBunpou").onclick = () => hafalkan(BUNPOU, pilihan());
  $("daftarBunpou").replaceChildren(...BUNPOU.map(c => tbl("details", { className: "box" }, el("summary", `${c.front} — ${c.back}`), tbl("p", { innerHTML: c.fungsi }))));
  gambarSilabus();
}

// Serahkan antrean ke mesin hafalan situs utama (#hafalan/go membacanya dari sessionStorage).
function hafalkan(cards, { mode = "flashcard", dir = "jp2id", acak = true } = {}) {
  if (!cards.length) return;
  let q = cards.map((c, i) => ({ ...c, no: i + 1, idx: i }));
  if (acak) shuffle(q);
  try { localStorage.setItem("shirose-haf-dir", dir); } catch {}
  sessionStorage.setItem("shirose-ssw-hafsess", JSON.stringify({ lvl: "ssw-bjt", q, pos: 0, mode, dir, back: "bjt", score: { benar: 0, salah: 0 } }));
  location.href = "../index.html#hafalan/go";
}
const pilihan = () => ({ mode: $("mode").value, dir: $("arah").value });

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
  let no = 0;
  const soal = Object.entries(PAKET_SEMUA[nama]).flatMap(([bagian, list]) => {
    let bacaan = "";
    return list.map(s => {
      if (s.p && !s.p.startsWith("（同じ")) bacaan = s.p;   // soal lanjutan tetap menampilkan bacaannya
      const [terjemah, arti] = BAHAS[nama][no++];
      return { ...s, bagian, terjemah, arti: arti.split("|"), bacaan: s.p ? bacaan : "", opsi: shuffle([...s.o]), pilih: null };
    });
  });
  ujian = { nama, soal, i: 0, saring: "semua", selesai: false, habis: Date.now() + soal.length * 60000 };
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
const status = s => !s.pilih ? "kosong" : s.pilih === s.o[0] ? "benar" : "salah";
const lolos = (s, f) => f === "semua" || (f === "ditandai" ? s.tandai : status(s) === f);
function tampilSoal() {
  const { soal, i, selesai, saring } = ujian, s = soal[i];
  const ids = soal.map((_, n) => n).filter(n => !selesai || lolos(soal[n], saring));
  $("saring").replaceChildren(...(selesai ? [["semua", "Semua"], ["benar", "Benar"], ["salah", "Salah"], ["kosong", "Tidak dijawab"], ["ditandai", "Ditandai"]] : []).map(([k, t]) => {
    const b = el("button", `${t} ${soal.filter(x => lolos(x, k)).length}`); b.setAttribute("aria-pressed", saring === k);
    b.onclick = () => { ujian.saring = k; const a = soal.findIndex(x => lolos(x, k)); if (a >= 0) ujian.i = a; tampilSoal(); };
    return b;
  }));
  $("nomor").replaceChildren(...soal.map((x, n) => {
    const b = el("button", String(n + 1), "num " + (selesai ? { benar: "ok", salah: "no", kosong: "isi" }[status(x)] : x.pilih ? "isi" : "") + (x.tandai ? " flag" : "") + (ids.includes(n) ? "" : " dim"));
    b.setAttribute("aria-pressed", n === i && !selesai);
    b.onclick = () => { ujian.i = n; if (!ids.includes(n)) ujian.saring = "semua"; tampilSoal(); };
    return b;
  }));
  const huruf = o => "ABCD"[s.opsi.indexOf(o)];
  const isi = [el("p", `Soal ${i + 1} · ${s.bagian}`)];
  if (selesai) isi.push(el("p", { benar: "✓ BENAR", salah: "✗ SALAH", kosong: "◯ TIDAK DIJAWAB" }[status(s)], "badge"),
    el("p", `Jawabanmu: ${s.pilih ? huruf(s.pilih) : "—"} · Jawaban benar: ${huruf(s.o[0])}`));
  const teks = t => selesai ? pencet(t) : [t];
  if (selesai) isi.push(el("p", "Pencet kata bergaris bawah untuk lihat arti dan masukin ke hafalan."));
  if (s.bacaan) isi.push(tbl("p", { className: "passage" }, ...teks(s.bacaan)));
  isi.push(tbl("p", {}, `${i + 1}. `, ...teks(s.q)));
  for (const o of s.opsi) {
    const b = tbl(selesai ? "div" : "button", { className: "opt" }, `${huruf(o)}. `, ...teks(o));
    if (selesai) { if (o === s.o[0]) { b.classList.add("ok"); b.append(" ✓ Jawaban benar"); } else if (o === s.pilih) { b.classList.add("no"); b.append(" ✗ Jawabanmu"); } }
    else { b.setAttribute("aria-pressed", s.pilih === o); b.onclick = () => { s.pilih = o; tampilSoal(); }; }
    isi.push(b);
  }
  if (selesai) isi.push(pembahasan(s, huruf));
  $("lembar").replaceChildren(...isi);
  $("kumpul").hidden = $("tandai").hidden = selesai;
}
function pembahasan(s, huruf) {
  const bagian = (n, jp, id, ...isi) => [tbl("h5", {}, `${n}. ${jp} `, el("small", id)), ...isi];
  const daftar = a => tbl("ul", {}, ...a.map(t => tbl("li", {}, ...pencet(t))));
  const teks = [s.bacaan, s.q, ...s.o].join(" ");
  const kosakata = [...KOTOBA, ...UNG].filter(c => teks.includes(c.front)).map(c => `${c.front}（${c.reading}） — ${c.back}`);
  return tbl("div", { className: "jx" },
    ...bagian(1, "正解", "Jawaban benar", el("p", `${huruf(s.o[0])}. ${s.o[0]}`)),
    ...bagian(2, "問題の意味", "Arti soal", el("p", s.terjemah)),
    ...bagian(3, "正解の理由", "Alasan jawaban benar", el("p", s.e)),
    ...bagian(4, "選択肢の解説", "Arti tiap pilihan", daftar(s.opsi.map(o => `${huruf(o)}. ${o} — ${s.arti[s.o.indexOf(o)]}`))),
    ...(kosakata.length ? bagian(5, "語彙解説", "Kosakata penting", daftar(kosakata)) : []));
}
function kumpulkan() {
  ujian.selesai = true; clearInterval(mulaiUjian.t);
  const benar = ujian.soal.filter(s => status(s) === "benar").length;
  const per = [...new Set(ujian.soal.map(s => s.bagian))].map(b => { const a = ujian.soal.filter(s => s.bagian === b); return `${b} ${a.filter(s => status(s) === "benar").length}/${a.length}`; });
  const kosong = ujian.soal.filter(s => !s.pilih).length;
  $("nilai").textContent = `Nilai: ${benar}/${ujian.soal.length} (benar ${benar}, salah ${ujian.soal.length - benar - kosong}, kosong ${kosong}) — ${per.join(" · ")}`;
  save("bjt-riwayat", [...load("bjt-riwayat", []), { tgl: new Date().toLocaleDateString("id-ID"), paket: ujian.nama, benar, total: ujian.soal.length }].slice(-20));
  ujian.i = 0; tampilSoal();
}
$("tandai").onclick = () => { const s = ujian.soal[ujian.i]; s.tandai = !s.tandai; tampilSoal(); };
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
