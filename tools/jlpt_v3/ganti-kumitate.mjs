// Ganti soal 文の組み立て paket lama. Pakai: node ganti-kumitate.mjs n5
// Data: kumitate-lama/<lv>.txt, satu soal per baris: depan|p1/p2/p3/p4 (urutan benar)|belakang|terjemahan|pola
import fs from 'node:fs';
import assert from 'node:assert';

const root = new URL('../../jlpt/', import.meta.url);
const lv = process.argv[2];
const data = fs.readFileSync(new URL(`./kumitate-lama/${lv}.txt`, import.meta.url), 'utf8').split('\n').filter(Boolean)
  .map((l, i) => {
    const [depan, potong, belakang, arti, pola] = l.split('|');
    const p = potong.split('/');
    assert(pola && p.length === 4 && new Set(p).size === 4, `baris ${i + 1}: format salah`);
    assert(depan.length + belakang.length >= 3, `baris ${i + 1}: tanpa konteks kalimat`);
    return { depan, p, belakang, arti, pola };
  });
assert.equal(new Set(data.map(d => d.depan + d.p.join('') + d.belakang)).size, data.length, 'ada soal ganda');
const read = f => JSON.parse(fs.readFileSync(new URL(f, root)));
const idx = read('index.json');
let n = 0, paket = 0;
const tulis = [];
for (const meta of idx.level[lv].full) {
  if (fs.existsSync(new URL(`./${lv}-${meta.id.slice(-2)}`, import.meta.url))) continue;
  const pkg = read(meta.file);
  const items = pkg.sections.filter(s => s.tipe === 'kumitate').flatMap(s => s.items);
  assert(n + items.length <= data.length, `data kurang: baru ${data.length} baris`);
  for (const q of items) {
    const d = data[n++];
    const ans = (n + (n >> 2)) % 4;
    const urut = [0, 1, 3];
    urut.splice(ans, 0, 2);
    const kalimat = d.depan + d.p.join('') + d.belakang;
    q.q = `${d.depan} ＿＿＿ ＿＿＿ ★＿＿＿ ＿＿＿ ${d.belakang}`.trim();
    q.opts = urut.map(i => d.p[i]);
    q.ans = ans;
    delete q.ref;
    q.ex = {
      jawaban: `${'ABCD'[ans]}. ${d.p[2]}`,
      terjemahan: d.arti,
      alasan: `Kalimat utuh: 「${kalimat}」. Urutannya ${d.p.join(' → ')}, jadi ★ (kotak ketiga) diisi 「${d.p[2]}」. Pola kunci: ${d.pola}.`,
      opsi: urut.map((i, k) => `${'ABCD'[k]}. ${d.p[i]} — kotak ke-${i + 1}${i === 2 ? ' (★ jawaban)' : ''}`),
    };
  }
  const v = Number(meta.file.match(/\.v(\d+)\.json$/)?.[1] || 1) + 1;
  const file = meta.file.replace(/(\.v\d+)?\.json$/, `.v${v}.json`);
  assert(!fs.existsSync(new URL(file, root)), `${file} sudah ada`);
  pkg.versi = v;
  tulis.push([file, JSON.stringify(pkg)]);
  meta.file = file;
  paket++;
}
if (n < data.length) console.log(`cadangan tak terpakai: ${data.length - n}`);
for (const [file, isi] of tulis) fs.writeFileSync(new URL(file, root), isi);
fs.writeFileSync(new URL('index.json', root), JSON.stringify(idx));
console.log(`${lv}: ${n} soal di ${paket} paket`);
