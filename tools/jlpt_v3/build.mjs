// Rakit paket full exam dari sumber di tools/jlpt_v3/<lv>-<no>/ lalu periksa.
//   node tools/jlpt_v3/build.mjs n5-21 [n4-21 ...]
// Hasil: jlpt/<lv>/full-<no>.json + docs/jlpt-audit/tinjau/<lv>-full-<no>.md. TIDAK mengubah jlpt/index.json.
// Di setiap daftar pilihan pada sumber, yang PERTAMA adalah jawaban benar.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const baca = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));

// Jumlah soal per bagian mengikuti ujian asli 2021-2025 (docs/jlpt-audit/).
const SUSUNAN = {
  n1: { yomi: 6, bunmyaku: 7, iikae: 6, youhou: 6, bunpou: 10, kumitate: 5, bunshou: 4, dokkai: 22, kadai: 5, point: 6, gaiyou: 5, sokuji: 11, tougou: 3 },
  n2: { yomi: 5, hyouki: 5, gokei: 3, bunmyaku: 7, iikae: 5, youhou: 5, bunpou: 12, kumitate: 5, bunshou: 4, dokkai: 20, kadai: 5, point: 6, gaiyou: 5, sokuji: 11, tougou: 3 },
  n3: { yomi: 8, hyouki: 6, bunmyaku: 11, iikae: 5, youhou: 5, bunpou: 13, kumitate: 5, bunshou: 4, dokkai: 16, kadai: 6, point: 6, gaiyou: 3, hatsuwa: 4, sokuji: 9 },
  n4: { yomi: 7, hyouki: 5, bunmyaku: 8, iikae: 4, youhou: 4, bunpou: 13, kumitate: 4, bunshou: 4, dokkai: 8, kadai: 8, point: 7, hatsuwa: 5, sokuji: 8 },
  n5: { yomi: 7, hyouki: 5, bunmyaku: 6, iikae: 3, bunpou: 9, kumitate: 4, bunshou: 4, dokkai: 5, kadai: 7, point: 6, hatsuwa: 5, sokuji: 6 },
};
const DURASI = { n1: 165, n2: 155, n3: 140, n4: 115, n5: 90 };
const NAMA = { yomi: "漢字読み", hyouki: "表記", gokei: "接頭辞・接尾辞", bunmyaku: "文脈規定", iikae: "言い換え類義", youhou: "用法", bunpou: "文法形式の判断", kumitate: "文の組み立て", bunshou: "文章の文法", dokkai: "読解", kadai: "課題理解", point: "ポイント理解", gaiyou: "概要理解", hatsuwa: "発話表現", sokuji: "即時応答", tougou: "統合理解" };
const PILIH_YOUHOU = "<br><small>Pilih kalimat yang memakai kata bergaris bawah dengan paling tepat.</small>";
const PILIH_IIKAE = "<br><small>Pilih kalimat yang maknanya paling dekat dengan kalimat bergaris bawah.</small>";
const TANYA_DENGAR = "（Dengarkan, lalu pilih tanggapan yang paling tepat.）";

async function rakit(nama) {
  const [lv, no] = nama.split("-");
  const susunan = SUSUNAN[lv];
  assert.ok(susunan && no, `nama paket salah: ${nama}`);
  const load = (f) => import(`./${nama}/${f}.mjs`);
  const [B, { default: D }, C] = await Promise.all([load("bahasa"), load("dokkai"), load("choukai")]);
  const data = { ...B, dokkai: D, ...C };

  const contoh = baca(`jlpt/${baca("jlpt/index.json").level[lv].full[4].file}`);
  const meta = Object.fromEntries(contoh.sections.map(({ items, ...m }) => [m.tipe_jp, m]));
  if (!meta["接頭辞・接尾辞"]) meta["接頭辞・接尾辞"] = { tipe: "bunmyaku", cat: "kotoba", tipe_jp: "接頭辞・接尾辞", judul: "Imbuhan", instr: meta["文脈規定"].instr };
  const voices = Object.assign({ N: "aoyama", F: "mochiko", M: "kurono" }, ...contoh.sections.flatMap((s) => s.items.map((i) => i.ck?.voices || {})));

  // Posisi kunci: acak tetap per paket (beda antar paket), seimbang per blok.
  let seed = [...nama].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const deck = { 3: [], 4: [] };
  const posisi = (n) => {
    if (!deck[n].length) {
      deck[n] = [...Array(n).keys()];
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[n][i], deck[n][j]] = [deck[n][j], deck[n][i]]; }
    }
    return deck[n].pop();
  };
  const acak = (o) => { const p = posisi(o.length), opts = o.slice(1); opts.splice(p, 0, o[0]); return { opts, ans: p }; };

  const passages = {}, sections = [];
  let q = 0;
  const pilihan = (list, ubahQ = (x) => x.q) => list.map((x) => ({ q: ubahQ(x), ...acak(x.o), why: x.why }));
  const baris = (d) => d.map(([s, t]) => ({ s, t }));
  const n = (t) => ({ s: "N", t });
  const bacaPilihan = (opts, s = "N") => opts.map((o, i) => ({ s, t: `${i + 1}、${o}` }));
  const audio = (kunci, { q: tanya, set = "", opts, ans, why, script, dialog, printed }) =>
    ({ q: tanya, opts, ans, why, ck: { set, audio: "", script, voices, printed, dialog, jenis: NAMA[kunci] }, extra: { transkrip: script.map((l) => `${l.s}: ${l.t}`) } });
  const tercetak = (kunci) => data[kunci].map((x, i) => {
    const d = baris(x.d), { opts, ans } = acak(x.o);
    return audio(kunci, { ...x, opts, ans, dialog: d, printed: true, script: [n(`${i + 1}番`), n(`${x.set}${x.q}`), ...d, n(x.q)] });
  });

  const PEMBUAT = {
    yomi: () => pilihan(data.yomi),
    hyouki: () => pilihan(data.hyouki),
    gokei: () => pilihan(data.gokei),
    bunmyaku: () => pilihan(data.bunmyaku),
    iikae: () => pilihan(data.iikae, (x) => (x.q.includes("<u>") ? x.q : `<u>${x.q}</u>${PILIH_IIKAE}`)),
    youhou: () => pilihan(data.youhou, (x) => (x.w ? `<u>${x.w}</u>${PILIH_YOUHOU}` : x.q)),
    bunpou: () => pilihan(data.bunpou),
    kumitate: () => data.kumitate.map((x) => {
      assert.equal(x.c.length, 4, `${nama}: 組み立て harus 4 potongan: ${x.pre}`);
      const { opts, ans } = acak([x.c[x.star - 1], ...x.c.filter((_, i) => i !== x.star - 1)]);
      const kotak = x.c.map((_, i) => (i === x.star - 1 ? "★＿＿＿" : "＿＿＿")).join(" ");
      const sela = lv === "n5" || lv === "n4" ? " " : "";
      return { q: `${x.pre} ${kotak} ${x.post}`.trim(), opts, ans, why: `Urutan benar: ${x.c.join(" / ")} → ${[x.pre, ...x.c, x.post].join(sela).trim()} (${x.pola})` };
    }),
    // Rumpang ditulis 【1】.. di bacaan (atau nomor x.n); diganti dengan nomor soal sebenarnya.
    bunshou: () => {
      let nomor = q;
      return [data.bunshou].flat().flatMap((bagianTeks, t) => {
        const pid = `t${t + 1}`;
        const peta = new Map(bagianTeks.items.map((x, k) => [String(x.n ?? k + 1), ++nomor]));
        const jp = bagianTeks.passage.jp.replace(/【(\d+)】/g, (m, k) => { assert.ok(peta.has(k), `${nama}: rumpang ${m} tanpa soal`); return `【${peta.get(k)}】`; });
        passages[pid] = { ...bagianTeks.passage, jp };
        return bagianTeks.items.map((x, k) => {
          const no_ = peta.get(String(x.n ?? k + 1));
          assert.ok(jp.includes(`【${no_}】`), `${nama}: rumpang untuk soal ${no_} tidak ada di bacaan`);
          return { q: `文章の【${no_}】に入る最もよいものはどれか。`, pid, ...acak(x.o), why: x.why };
        });
      });
    },
    dokkai: () => data.dokkai.flatMap(({ qs, ...p }, i) => {
      passages[`b${i + 1}`] = p;
      return qs.map((x) => ({ q: x.q, pid: `b${i + 1}`, ...acak(x.o), why: x.why }));
    }),
    kadai: () => tercetak("kadai"),
    point: () => tercetak("point"),
    gaiyou: () => data.gaiyou.map((x, i) => {
      const d = baris(x.d), { opts, ans } = acak(x.o);
      return audio("gaiyou", { ...x, opts, ans, dialog: d, printed: false, script: [n(`${i + 1}番`), n(x.set), ...d, n(x.q), ...bacaPilihan(opts)] });
    }),
    hatsuwa: () => data.hatsuwa.map((x, i) => {
      const { opts, ans } = acak(x.o);
      return audio("hatsuwa", { q: TANYA_DENGAR, set: x.set, opts, ans, why: x.why, dialog: [n(x.set)], printed: false, script: [n(`${i + 1}番`), n(x.set), ...bacaPilihan(opts, x.s || "F")] });
    }),
    sokuji: () => data.sokuji.map(([s, t, o, why], i) => {
      const d = [{ s, t }], { opts, ans } = acak(o);
      return audio("sokuji", { q: TANYA_DENGAR, opts, ans, why, dialog: d, printed: false, script: [n(`${i + 1}番`), ...d, ...bacaPilihan(opts, s === "M" ? "F" : "M")] });
    }),
    tougou: () => data.tougou.flatMap((x, i) => {
      const d = baris(x.d);
      return x.qs.map((y) => {
        const { opts, ans } = y.a === undefined ? acak(y.o) : { opts: y.o, ans: y.a };
        const script = [n(`${i + 1}番`), n(x.set), ...d, ...x.qs.map((z) => n(z.q)), ...(x.printed ? [] : bacaPilihan(opts))];
        return audio("tougou", { q: y.q, set: x.set, opts, ans, why: y.why, dialog: d, printed: x.printed, script });
      });
    }),
  };

  for (const [kunci, jumlah] of Object.entries(susunan)) {
    const tipe_jp = NAMA[kunci], m = meta[tipe_jp];
    assert.ok(data[kunci], `${nama}: bagian ${tipe_jp} belum ada di sumber`);
    const items = PEMBUAT[kunci]().map(({ why, extra = {}, ...it }) => ({
      id: `${lv}-full-${no}-q${String(++q).padStart(2, "0")}`,
      cat: m.cat, tipe: m.tipe, tipe_jp, ...it,
      ex: { jawaban: `${"ABCD"[it.ans]}. ${it.opts[it.ans]}`, alasan: why, ...extra },
    }));
    assert.equal(items.length, jumlah, `${nama}: ${tipe_jp} berisi ${items.length} soal, ujian asli ${jumlah}`);
    sections.push({ ...m, mondai: sections.length + 1, ...(m.src ? { src: `${lv.toUpperCase()} · Paket ${Number(no)}` } : {}), items });
  }

  /* ---------- pemeriksaan ---------- */
  const semua = sections.flatMap((s) => s.items);
  const rinci = fs.existsSync(path.join(root, `tools/jlpt_v3/${nama}/penjelasan.mjs`)) ? (await load("penjelasan")).default : {};
  for (const [nomor, p] of Object.entries(rinci)) {
    const it = semua[nomor - 1];
    assert.equal(it?.opts[it.ans], p.k, `${nama}: penjelasan ${nomor} tidak cocok dengan kunci soalnya`);
    assert.equal(p.opsi.length, it.opts.length, `${nama}: penjelasan ${nomor} harus satu per pilihan`);
    Object.assign(it.ex, { terjemahan: p.tr, opsi: p.opsi.map((a, i) => `${it.ck ? i + 1 : "ABCD"[i]}. ${i === it.ans ? "✓ Benar" : "✗ Salah"} — ${a}`) });
  }
  const besar = (s) => s.replace(/ゃ/g, "や").replace(/ゅ/g, "ゆ").replace(/ょ/g, "よ");
  for (const it of semua) {
    assert.equal(it.opts.length, ["即時応答", "発話表現"].includes(it.tipe_jp) ? 3 : 4, `${it.id}: jumlah pilihan`);
    assert.equal(new Set(it.opts).size, it.opts.length, `${it.id}: pilihan dobel ${it.opts.join("/")}`);
    assert.ok(it.ans >= 0 && it.ans < it.opts.length && it.opts[it.ans] && it.ex.alasan, `${it.id}: kunci/alasan`);
    if (it.pid) assert.ok(passages[it.pid], `${it.id}: bacaan hilang`);
    if (it.tipe_jp === "漢字読み") assert.ok(!it.opts.some((o, i) => i !== it.ans && o === besar(it.opts[it.ans])), `${it.id}: pengecoh ゃゅょ besar`);
  }
  // Tidak boleh ada soal yang sama persis dengan paket full lain di level ini (atau di dalam paket ini).
  const sidik = (it, ps) => it.ck ? "A" + it.ck.dialog.map((l) => l.t).join("") + (it.tipe_jp === "統合理解" ? it.q : "")
    : it.pid ? "P" + ps[it.pid].jp + it.q : it.tipe_jp === "用法" ? "U" + it.q + [...it.opts].sort().join() : "S" + it.q + (it.tipe_jp === "文の組み立て" ? [...it.opts].sort().join() : "");
  const lama = new Map();
  for (const f of fs.readdirSync(path.join(root, `jlpt/${lv}`))) {
    if (!/^full-\d+(\.v2)?\.json$/.test(f) || f === `full-${no}.json`) continue;
    const p = baca(`jlpt/${lv}/${f}`);
    for (const s of p.sections) for (const it of s.items) lama.set(sidik(it, p.passages || {}), `${f} ${it.id || ""}`);
  }
  const kembar = [];
  for (const it of semua) {
    const k = sidik(it, passages);
    if (lama.has(k)) kembar.push(`${it.id} [${it.q} / ${it.ck?.dialog?.[0]?.t ?? ""}] = ${lama.get(k)}`);
    lama.set(k, it.id);
  }
  assert.equal(kembar.length, 0, `soal kembar:\n${kembar.join("\n")}`);

  const pkg = { id: `${lv}-full-${no}`, lv, jenis: "full", judul: `JLPT ${lv.toUpperCase()} Full Exam ${no}`, durasi: DURASI[lv], jumlah: semua.length, versi: 3, sections, passages };
  fs.writeFileSync(path.join(root, `jlpt/${lv}/full-${no}.json`), JSON.stringify(pkg));
  tinjau(pkg, `${lv}-full-${no}`);

  const jp = (s) => String(s).replace(/<[^>]+>/g, "").replace(/[^ぁ-ゖァ-ヺー一-龯々０-９0-9A-Za-zＡ-Ｚ]/g, "").length;
  const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
  const dengar = ["課題理解", "ポイント理解", "概要理解", "即時応答", "統合理解"].filter((t) => semua.some((i) => i.tipe_jp === t))
    .map((t) => `${t.slice(0, 2)} ${med(semua.filter((i) => i.tipe_jp === t).map((i) => jp(i.ck.dialog.map((l) => l.t).join(""))))}`);
  const bacaan = Object.entries(passages).filter(([k]) => k[0] === "b").reduce((a, [, p]) => a + jp(p.jp), 0);
  console.log(`${nama}: ${semua.length} soal · dialog median ${dengar.join(" / ")} · 読解 ${bacaan} huruf · kunci ${[0, 1, 2, 3].map((k) => semua.filter((i) => i.ans === k).length).join("/")}`);
}

/* ---------- lembar tinjau (dibaca manusia) ---------- */
function tinjau(pkg, nama) {
  const tabel = (t) => "\n" + [...t.matchAll(/<tr>(.*?)<\/tr>/g)].map((r, i) => { const sel = [...r[1].matchAll(/<t[dh]>(.*?)<\/t[dh]>/g)].map((c) => c[1]); return `| ${sel.join(" | ")} |` + (i ? "" : `\n|${" --- |".repeat(sel.length)}`); }).join("\n") + "\n\n";
  const bersih = (s) => String(s).replace(/<table>(.*?)<\/table>/g, (_, t) => tabel(t)).replace(/<br>/g, "\n").replace(/<\/tr>/g, "\n").replace(/<\/t[dh]>/g, " | ").replace(/<small>.*?<\/small>/g, "").replace(/<u>(.*?)<\/u>/g, "**$1**").replace(/<[^>]+>/g, "").trim();
  const md = [`# ${pkg.judul} — lembar tinjau`, "", "Dibuat otomatis dari `tools/jlpt_v3/` — jangan diedit langsung. ✓ = kunci. Belum ditinjau penutur asli.", ""];
  let terakhir = null, nomor = 0;
  for (const s of pkg.sections) {
    md.push(`## 問題${s.mondai} ${s.items[0].tipe_jp}`, "");
    for (const it of s.items) {
      if (it.pid && it.pid !== terakhir) md.push(...bersih(pkg.passages[it.pid].jp).split("\n").map((l) => `> ${l}`), "");
      terakhir = it.pid || null;
      const sokuji = it.tipe_jp === "即時応答";
      if (it.ck && !sokuji) md.push(...it.ck.script.filter((l) => !/^\d、/.test(l.t)).map((l) => `> ${l.s}: ${l.t}`), "");
      md.push(`**${++nomor}.** ${sokuji ? `${it.ck.dialog[0].s}: ${it.ck.dialog[0].t}` : bersih(it.q)}`, "");
      md.push(...it.opts.map((o, i) => `${i + 1}. ${o}${i === it.ans ? " ✓" : ""}`), "", `_${it.ex.alasan}_`, "");
    }
  }
  fs.mkdirSync(path.join(root, "docs/jlpt-audit/tinjau"), { recursive: true });
  fs.writeFileSync(path.join(root, `docs/jlpt-audit/tinjau/${nama}.md`), md.join("\n"));
}

const daftar = process.argv.slice(2);
assert.ok(daftar.length, "pakai: node tools/jlpt_v3/build.mjs n5-21 [..]");
for (const nama of daftar) await rakit(nama);
