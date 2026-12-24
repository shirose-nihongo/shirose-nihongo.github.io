// Ganti pengecoh 用法 paket lama. Pakai: node ganti-youhou.mjs n4
// Data: youhou-lama/<lv>.txt, satu kata per baris: kata|salah~kata yang pas|salah~kata yang pas|salah~kata yang pas
import fs from 'node:fs';
import assert from 'node:assert';

const root = new URL('../../jlpt/', import.meta.url);
const lv = process.argv[2];
const data = new Map(fs.readFileSync(new URL(`./youhou-lama/${lv}.txt`, import.meta.url), 'utf8')
  .split('\n').filter(Boolean).map(l => {
    const [kata, ...d] = l.split('|');
    assert.equal(d.length, 3, `${kata}: harus 3 pengecoh`);
    return [kata, d.map(x => x.split('~'))];
  }));
const read = f => JSON.parse(fs.readFileSync(new URL(f, root)));
const idx = read('index.json');
let soal = 0, paket = 0;
for (const meta of idx.level[lv].full) {
  if (fs.existsSync(new URL(`./${lv}-${meta.id.slice(-2)}`, import.meta.url))) continue;
  const pkg = read(meta.file);
  let ubah = 0;
  for (const q of pkg.sections.filter(s => s.tipe === 'youhou').flatMap(s => s.items)) {
    const kata = q.q.match(/<u>(.*?)<\/u>|「(.*?)」/).slice(1).find(Boolean);
    const d = data.get(kata);
    // N1: hanya pengecoh yang janggal yang ditulis ulang, sisanya dibiarkan.
    if (!d && lv === 'n1') continue;
    assert(d, `${meta.id}: belum ada data untuk ${kata}`);
    const benar = q.opts[q.ans];
    const salah = d.map(([s, k]) => {
      assert(s && k && s.includes(kata[0]) && s !== benar, `${kata}: pengecoh salah bentuk: ${s}`);
      return { s, k };
    });
    assert.equal(new Set(salah.map(x => x.s)).size, 3, `${kata}: pengecoh ganda`);
    const garis = benar.includes('<u>');
    const urut = salah.map(x => ({ ...x, s: garis ? x.s.replace(kata, `<u>${kata}</u>`) : x.s }));
    urut.splice(q.ans, 0, { s: benar });
    if (urut.every((x, i) => x.s === q.opts[i])) continue;
    q.opts = urut.map(x => x.s);
    q.ex.opsi = urut.map((x, i) => `${'ABCD'[i]}. ${x.s} — ${x.k ? `✗ Salah. Di kalimat ini yang pas 「${x.k}」.` : '✓ Benar.'}`);
    ubah++;
  }
  if (!ubah) continue;
  const v = Number(meta.file.match(/\.v(\d+)\.json$/)?.[1] || 1) + 1;
  const file = meta.file.replace(/(\.v\d+)?\.json$/, `.v${v}.json`);
  assert(!fs.existsSync(new URL(file, root)), `${file} sudah ada`);
  pkg.versi = v;
  fs.writeFileSync(new URL(file, root), JSON.stringify(pkg));
  meta.file = file;
  soal += ubah;
  paket++;
}
fs.writeFileSync(new URL('index.json', root), JSON.stringify(idx));
console.log(`${lv}: ${soal} soal di ${paket} paket`);
