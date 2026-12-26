// Tes musik & SFX: semua nama yang dipanggil kode punya file, dan halaman ujian/mendengar/bicara tetap hening.
// Jalankan: node tools/test-musik.mjs
import fs from "fs";
import assert from "assert";
const src = fs.readFileSync("js/musik.js", "utf8"), A = "assets/musik/";
const [LAGU, HALAMAN, PETA] = new Function(src.match(/const LAGU = .*/)[0] + src.match(/const HALAMAN = \[[\s\S]*?\n\];/)[0] + src.match(/const PETA = \[[\s\S]*?\n\];\n.*/)[0] + "return [LAGU, HALAMAN, PETA];")();
for (const n of Object.values(LAGU).flat()) assert(fs.existsSync(A + n + ".mp3"), "lagu tidak ada: " + n);

for (const [, n] of src.match(/const PILIHAN = \[[\s\S]*?\n\];/)[0].matchAll(/id: "([^"]+)"/g)) assert(fs.existsSync(A + n + ".mp3"), "lagu pilihan tidak ada: " + n);

const lagu = (h) => { const x = HALAMAN.find(([re]) => re.test(h)); return x ? x[1] : "belajar"; };
for (const h of ["ujian/k1/mulai", "jlpt/n5/full/x", "jft-tes", "sylabus-ujian", "choukai", "kaiwa-lihat/1", "mensetsu-flash/kaigo", "login"]) assert.equal(lagu(h), null, h);
for (const h of ["", "home", "ujian", "ujian-riwayat", "jlpt", "jlpt/n5", "hafalan/go", "sylabus", "jft-hasil"]) assert.equal(lagu(h), "belajar", h);
assert.equal(lagu("shop"), "toko"); assert.equal(lagu("cerita/1"), "jelajah");

const peta = (id) => PETA.find(([re]) => re.test(id)).slice(1);
for (const [id, l] of [["haneda", "haneda"], ["asakusa", "asakusa"], ["pulau-kaigo", "pulau"], ["pelabuhan", "pulau"], ["ueno", "taman"], ["kelas-n5", "sekolah"], ["kamar", "kamar"], ["rumah", "kamar"]]) assert.equal(peta(id)[0], l, id);
const suasana = new Set([...PETA.map(x => x[3]).filter(s => s && s !== "musim"), "semi", "panas", "gugur", "dingin", "malam"]);
assert.deepEqual(fs.readdirSync(A + "suasana").map(f => f.replace(".mp3", "")).sort(), [...suasana].sort(), "suasana dan filenya tidak cocok");

const sfx = new Set(["peti-perak", "peti-emas", "peti-mitos", "langkah-salju", ...PETA.map(x => "langkah-" + x[4])]);
const dunia = fs.readFileSync("js/dunia.js", "utf8");
for (const re of [/const TIBA = .*/, /const BUNYI = [\s\S]*?\]\];/]) for (const [, n] of dunia.match(re)[0].matchAll(/"([a-z]+)"/g)) sfx.add(n);
for (const f of ["index.html", ...fs.readdirSync("js").filter(f => f.endsWith(".js")).map(f => "js/" + f)])
  for (const [, isi] of fs.readFileSync(f, "utf8").matchAll(/(?:\bsfx|playJurus|\breact)\(([^;\n]*)/g)) for (const [, n] of isi.matchAll(/[?:,(]? ?"([a-z]+)"(?= ?[:),])/g)) sfx.add(n);
const file = fs.readdirSync(A + "sfx").map(f => f.replace(".mp3", ""));
assert.deepEqual([...sfx].filter(n => !file.includes(n)), [], "SFX dipanggil tapi filenya tidak ada");
assert.deepEqual(file.filter(n => !sfx.has(n)), [], "file SFX tidak dipakai");
console.log("✅ musik ok:", Object.values(LAGU).flat().length, "lagu,", file.length, "SFX");
