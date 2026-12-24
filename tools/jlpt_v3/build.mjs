// Rakit paket full exam dari sumber di tools/jlpt_v3/<paket>/ lalu periksa.
//   node tools/jlpt_v3/build.mjs n2-21
// Hasil: jlpt/n2/full-21.json + docs/jlpt-audit/CONTOH-n2-full-21.md. TIDAK mengubah jlpt/index.json.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const nama = process.argv[2] || "n2-21";
const [lv, no] = nama.split("-");
const load = (f) => import(`./${nama}/${f}.mjs`);
const [B, { default: D }, C] = await Promise.all([load("bahasa"), load("dokkai"), load("choukai")]);
const contoh = JSON.parse(fs.readFileSync(path.join(root, `jlpt/${lv}/full-05.v2.json`), "utf8"));
const meta = Object.fromEntries(contoh.sections.map(({ items, ...m }) => [m.tipe_jp, m]));
const voices = Object.assign({ N: "aoyama", F: "mochiko", M: "kurono" }, ...contoh.sections.flatMap((s) => s.items.map((i) => i.ck?.voices || {})));

// Posisi kunci diatur di sini supaya sebarannya rata.
const POLA = { 4: [2, 0, 3, 1, 1, 3, 0, 2, 3, 1, 2, 0, 0, 2, 1, 3], 3: [1, 0, 2, 2, 1, 0, 0, 2, 1, 1, 2, 0] };
const hitung = { 3: 0, 4: 0 };
function acak(o) {
  const n = o.length, p = POLA[n][hitung[n]++ % POLA[n].length];
  const opts = o.slice(1);
  opts.splice(p, 0, o[0]);
  return { opts, ans: p };
}

const passages = {};
const sections = [];
let q = 0;
const HURUF = "ABCD";
function bagian(tipe_jp, list) {
  const m = meta[tipe_jp];
  const items = list.map(({ why, extra = {}, ...it }) => ({
    id: `${lv}-full-${no}-q${String(++q).padStart(2, "0")}`,
    cat: m.cat, tipe: m.tipe, tipe_jp, ...it,
    ex: { jawaban: `${HURUF[it.ans]}. ${it.opts[it.ans]}`, alasan: why, ...extra },
  }));
  sections.push({ ...m, mondai: sections.length + 1, ...(m.src ? { src: `${lv.toUpperCase()} · Paket ${Number(no)}` } : {}), items });
}
const pilihan = (list) => list.map((x) => ({ q: x.q, ...acak(x.o), why: x.why }));

bagian("漢字読み", pilihan(B.yomi));
bagian("表記", pilihan(B.hyouki));
bagian("接頭辞・接尾辞", pilihan(B.gokei));
bagian("文脈規定", pilihan(B.bunmyaku));
bagian("言い換え類義", pilihan(B.iikae));
bagian("用法", pilihan(B.youhou));
bagian("文法形式の判断", pilihan(B.bunpou));

bagian("文の組み立て", B.kumitate.map((x) => {
  const { opts, ans } = acak([x.c[x.star - 1], ...x.c.filter((_, i) => i !== x.star - 1)]);
  const kotak = x.c.map((_, i) => (i === x.star - 1 ? "★＿＿＿" : "＿＿＿")).join(" ");
  return { q: `${x.pre} ${kotak} ${x.post}`, opts, ans, why: `Urutan benar: ${x.c.join(" / ")} → ${x.pre}${x.c.join("")}${x.post} (${x.pola})` };
}));

passages.t1 = B.bunshou.passage;
bagian("文章の文法", B.bunshou.items.map((x) => ({ q: `文章の【${x.n}】に入る最もよいものはどれか。`, pid: "t1", ...acak(x.o), why: x.why })));

bagian("読解", D.flatMap(({ qs, ...p }, i) => {
  passages[`b${i + 1}`] = p;
  return qs.map((x) => ({ q: x.q, pid: `b${i + 1}`, ...acak(x.o), why: x.why }));
}));

const baris = (d) => d.map(([s, t]) => ({ s, t }));
const n = (t) => ({ s: "N", t });
const bacaPilihan = (opts, s = "N") => opts.map((o, i) => ({ s, t: `${i + 1}、${o}` }));
function soalAudio(tipe_jp, { q: tanya, set = "", opts, ans, why, script, dialog, printed }) {
  return { q: tanya, opts, ans, why, ck: { set, audio: "", script, voices, printed, dialog, jenis: tipe_jp }, extra: { transkrip: script.map((l) => `${l.s}: ${l.t}`) } };
}

for (const [tipe, list] of [["課題理解", C.kadai], ["ポイント理解", C.point]]) {
  bagian(tipe, list.map((x, i) => {
    const d = baris(x.d), { opts, ans } = acak(x.o);
    return soalAudio(tipe, { ...x, opts, ans, dialog: d, printed: true, script: [n(`${i + 1}番`), n(`${x.set}${x.q}`), ...d, n(x.q)] });
  }));
}
bagian("概要理解", C.gaiyou.map((x, i) => {
  const d = baris(x.d), { opts, ans } = acak(x.o);
  return soalAudio("概要理解", { ...x, opts, ans, dialog: d, printed: false, script: [n(`${i + 1}番`), n(x.set), ...d, n(x.q), ...bacaPilihan(opts)] });
}));
bagian("即時応答", C.sokuji.map(([s, t, o, why], i) => {
  const d = [{ s, t }], { opts, ans } = acak(o);
  return soalAudio("即時応答", { q: "（Dengarkan, lalu pilih tanggapan yang paling tepat.）", opts, ans, why, dialog: d, printed: false, script: [n(`${i + 1}番`), ...d, ...bacaPilihan(opts, s === "M" ? "F" : "M")] });
}));
bagian("統合理解", C.tougou.flatMap((x, i) => {
  const d = baris(x.d);
  const tanya = x.qs.length > 1 ? x.qs.map((y) => n(y.q)) : [n(x.qs[0].q)];
  return x.qs.map((y) => {
    const { opts, ans } = y.a === undefined ? acak(y.o) : { opts: y.o, ans: y.a };
    const script = [n(`${i + 1}番`), n(x.set), ...d, ...tanya, ...(x.printed ? [] : bacaPilihan(opts))];
    return soalAudio("統合理解", { q: y.q, set: x.set, opts, ans, why: y.why, dialog: d, printed: x.printed, script });
  });
}));

/* ---------- pemeriksaan ---------- */
const semua = sections.flatMap((s) => s.items);
const SUSUNAN = { n2: [5, 5, 3, 7, 5, 5, 12, 5, 4, 20, 5, 6, 5, 11, 3] };
assert.deepEqual(sections.map((s) => s.items.length), SUSUNAN[lv], "jumlah soal per bagian tidak sama dengan ujian asli");
const besar = (s) => s.replace(/ゃ/g, "や").replace(/ゅ/g, "ゆ").replace(/ょ/g, "よ");
for (const it of semua) {
  assert.equal(it.opts.length, it.tipe_jp === "即時応答" ? 3 : 4, `${it.id}: jumlah pilihan`);
  assert.equal(new Set(it.opts).size, it.opts.length, `${it.id}: pilihan dobel`);
  assert.ok(it.ans >= 0 && it.ans < it.opts.length && it.ex.alasan, `${it.id}: kunci/alasan`);
  if (it.pid) assert.ok(passages[it.pid], `${it.id}: bacaan hilang`);
  if (it.tipe_jp === "漢字読み") assert.ok(!it.opts.some((o, i) => i !== it.ans && o === besar(it.opts[it.ans])), `${it.id}: pengecoh ゃゅょ besar`);
}
for (const p of Object.values(B.bunshou.items)) assert.ok(passages.t1.jp.includes(`【${p.n}】`), `rumpang ${p.n} tidak ada di bacaan`);

const pkg = { id: `${lv}-full-${no}`, lv, jenis: "full", judul: `JLPT ${lv.toUpperCase()} Full Exam ${no}`, durasi: 155, jumlah: semua.length, versi: 3, sections, passages };
fs.writeFileSync(path.join(root, `jlpt/${lv}/full-${no}.json`), JSON.stringify(pkg));

const jp = (s) => String(s).replace(/<[^>]+>/g, "").replace(/[^ぁ-ゖァ-ヺー一-龯々０-９0-9A-Za-zＡ-Ｚ]/g, "").length;
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const t of ["課題理解", "ポイント理解", "概要理解", "即時応答", "統合理解"]) console.log(`${t}: median ${med(semua.filter((i) => i.tipe_jp === t).map((i) => jp(i.ck.dialog.map((l) => l.t).join(""))))} huruf`);
console.log(`bacaan 読解: ${Object.entries(passages).filter(([k]) => k[0] === "b").reduce((a, [, p]) => a + jp(p.jp), 0)} huruf; 文章の文法: ${jp(passages.t1.jp)}`);
console.log(`posisi kunci: ${[0, 1, 2, 3].map((k) => semua.filter((i) => i.ans === k).length).join("/")} · total ${semua.length} soal`);

/* ---------- lembar tinjau ---------- */
const bersih = (s) => String(s).replace(/<br>/g, "\n").replace(/<\/tr>/g, "\n").replace(/<\/t[dh]>/g, " | ").replace(/<small>.*?<\/small>/g, "").replace(/<u>(.*?)<\/u>/g, "**$1**").replace(/<[^>]+>/g, "").trim();
const md = [`# ${pkg.judul} — lembar tinjau`, "", "Dibuat otomatis dari `tools/jlpt_v3/` — jangan diedit langsung. ✓ = kunci. Belum ditinjau penutur asli.", ""];
let terakhir = null, nomor = 0;
for (const s of sections) {
  md.push(`## 問題${s.mondai} ${s.tipe_jp}`, "");
  for (const it of s.items) {
    if (it.pid && it.pid !== terakhir) md.push(...bersih(passages[it.pid].jp).split("\n").map((l) => `> ${l}`), "");
    terakhir = it.pid || null;
    if (it.ck && it.tipe_jp !== "即時応答") md.push(...it.ck.script.filter((l) => !/^\d、/.test(l.t)).map((l) => `> ${l.s}: ${l.t}`), "");
    md.push(`**${++nomor}.** ${it.tipe_jp === "即時応答" ? `${it.ck.dialog[0].s}: ${it.ck.dialog[0].t}` : bersih(it.q)}`, "");
    md.push(...it.opts.map((o, i) => `${i + 1}. ${o}${i === it.ans ? " ✓" : ""}`), "", `_${it.ex.alasan}_`, "");
  }
}
fs.writeFileSync(path.join(root, `docs/jlpt-audit/CONTOH-${lv}-full-${no}.md`), md.join("\n"));
