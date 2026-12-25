// Tambah soal pilihan ganda ke bagian yang kurang di paket lama. Pakai: node tambah.mjs n4 文脈規定
// Data: tambah-lama/<lv>-<tipe>.txt, satu soal per baris: soal|benar|salah|salah|salah|terjemahan|alasan
import fs from 'node:fs';
import assert from 'node:assert';

const root = new URL('../../jlpt/', import.meta.url);
const [lv, tipe] = process.argv.slice(2);
const data = fs.readFileSync(new URL(`./tambah-lama/${lv}-${tipe}.txt`, import.meta.url), 'utf8').trim().split('\n')
  .map((l, i) => {
    const f = l.split('|');
    assert(f.length === 7 && new Set(f.slice(1, 5)).size === 4, `baris ${i + 1} rusak`);
    return f;
  });
assert.equal(new Set(data.map(f => f[0])).size, data.length, 'soal kembar');
const read = f => JSON.parse(fs.readFileSync(new URL(f, root)));
const idx = read('index.json');
const baru = m => fs.existsSync(new URL(`./${lv}-${m.id.slice(-2)}`, import.meta.url));
const patokan = read(idx.level[lv].full.find(baru).file).sections.find(s => s.tipe_jp === tipe).items.length;
const lama = idx.level[lv].full.filter(m => !baru(m));
const sudah = new Set(idx.level[lv].full.flatMap(m => read(m.file).sections.flatMap(s => s.items).map(q => q.q)));
let n = 0;
const tulis = [];
for (const meta of lama) {
  const pkg = read(meta.file);
  const s = pkg.sections.find(x => x.tipe_jp === tipe);
  while (s.items.length < patokan) {
    const [soal, benar, ...sisa] = data[n] || assert.fail(`data habis di ${meta.id}`);
    const salah = sisa.slice(0, 3);
    const [terjemahan, alasan] = sisa.slice(3);
    assert(!sudah.has(soal), `sudah ada: ${soal}`);
    const ans = n % 4;
    const opts = [...salah];
    opts.splice(ans, 0, benar);
    const huruf = i => 'ABCD'[i];
    s.items.push({
      cat: s.items[0].cat, tipe: s.items[0].tipe, tipe_jp: tipe, q: soal, opts, ans,
      ex: {
        jawaban: `${huruf(ans)}. ${benar}`, terjemahan, alasan,
        opsi: opts.map((o, i) => `${huruf(i)}. ${o} — ${i === ans ? `BENAR. ${alasan}` : tipe === '漢字読み' ? `Salah. Bukan bacaan yang benar. Yang benar: 「${benar}」.` : tipe === '文法形式の判断' ? 'Salah. Tidak sesuai dengan tata bahasa/konteks kalimat ini.' : `Salah. Tidak cocok dengan makna kalimat: ${terjemahan}`}`),
        kosakata: null, poin: s.items[0].ex.poin,
      },
      id: `${meta.id}-t${n + 1}`,
    });
    n++;
  }
  const semua = pkg.sections.flatMap(x => x.items);
  semua.forEach((q, i) => { q.no = i + 1; });
  pkg.jumlah = meta.jumlah = semua.length;
  meta.mondai = pkg.sections.map(x => `${x.tipe_jp} (${x.items.length})`);
  const v = Number(meta.file.match(/\.v(\d+)\.json$/)?.[1] || 1) + 1;
  const file = meta.file.replace(/(\.v\d+)?\.json$/, `.v${v}.json`);
  assert(!fs.existsSync(new URL(file, root)), `${file} sudah ada`);
  pkg.versi = v;
  tulis.push([file, JSON.stringify(pkg)]);
  meta.file = file;
}
assert.equal(n, data.length, `terpakai ${n} dari ${data.length}`);
for (const [file, isi] of tulis) fs.writeFileSync(new URL(file, root), isi);
fs.writeFileSync(new URL('index.json', root), JSON.stringify(idx));
console.log(`${lv} ${tipe}: ${n} soal ditambah`);
