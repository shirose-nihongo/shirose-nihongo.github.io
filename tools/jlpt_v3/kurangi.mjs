// Pangkas bagian yang kelebihan soal di paket lama, patokannya paket baru (= ujian asli). Pakai: node kurangi.mjs n5
import fs from 'node:fs';
import assert from 'node:assert';

const root = new URL('../../jlpt/', import.meta.url);
const [lv] = process.argv.slice(2);
const read = f => JSON.parse(fs.readFileSync(new URL(f, root)));
const idx = read('index.json');
const baru = m => fs.existsSync(new URL(`./${lv}-${m.id.slice(-2)}`, import.meta.url));
const patokan = Object.fromEntries(read(idx.level[lv].full.find(baru).file).sections.map(s => [s.tipe_jp, s.items.length]));
const janggal = q => q.opts.some(o => /[しちじきにひみり][ゆよや]う/.test(o));
let buang = 0;
for (const meta of idx.level[lv].full.filter(m => !baru(m))) {
  const pkg = read(meta.file);
  const hilang = [];
  for (const s of pkg.sections) {
    const lebih = s.items.length - patokan[s.tipe_jp];
    if (!(lebih > 0)) continue;
    let calon = [...s.items].reverse();
    // bacaan & 統合理解: hanya soal yang berdiri sendiri, supaya pasangan soal tidak terpecah
    if (s.tipe_jp === '読解') calon = calon.filter(q => s.items.filter(x => x.pid === q.pid).length === 1);
    if (s.tipe_jp === '統合理解') calon = calon.filter(q => !/^質問/.test(q.q));
    if (s.tipe_jp === '漢字読み') calon.sort((a, b) => janggal(b) - janggal(a));
    assert(calon.length >= lebih, `${meta.id} ${s.tipe_jp}: calon kurang`);
    const out = new Set(calon.slice(0, lebih));
    hilang.push(...out);
    s.items = s.items.filter(q => !out.has(q));
  }
  assert(hilang.length, `${meta.id}: tidak ada yang dipangkas`);
  const semua = pkg.sections.flatMap(s => s.items);
  for (const q of hilang) if (q.pid && !semua.some(x => x.pid === q.pid)) delete pkg.passages[q.pid];
  semua.forEach((q, i) => { q.no = i + 1; });
  pkg.jumlah = meta.jumlah = semua.length;
  meta.mondai = pkg.sections.map(s => `${s.tipe_jp} (${s.items.length})`);
  const v = Number(meta.file.match(/\.v(\d+)\.json$/)?.[1] || 1) + 1;
  const file = meta.file.replace(/(\.v\d+)?\.json$/, `.v${v}.json`);
  assert(!fs.existsSync(new URL(file, root)), `${file} sudah ada`);
  pkg.versi = v;
  fs.writeFileSync(new URL(file, root), JSON.stringify(pkg));
  meta.file = file;
  buang += hilang.length;
}
fs.writeFileSync(new URL('index.json', root), JSON.stringify(idx));
console.log(`${lv}: ${buang} soal dipangkas`);
