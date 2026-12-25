// Tambah bacaan 読解 ke paket lama (satu blok = satu bacaan per paket). Pakai: node tambah-dokkai.mjs n3
// Data: tambah-lama/<lv>-読解.txt, blok diawali "@": baris bacaan, "~terjemahan", lalu "?soal|benar|salah|salah|salah|alasan|bukti"
import fs from 'node:fs';
import assert from 'node:assert';

const root = new URL('../../jlpt/', import.meta.url);
const [lv] = process.argv.slice(2);
const tipe = '読解';
const data = fs.readFileSync(new URL(`./tambah-lama/${lv}-${tipe}.txt`, import.meta.url), 'utf8').split(/^@/m).filter(b => b.trim())
  .map((b, i) => {
    const l = b.trim().split('\n');
    const jp = l.filter(x => !/^[~?]/.test(x)).join('<br>');
    const id = l.find(x => x[0] === '~')?.slice(1);
    const soal = l.filter(x => x[0] === '?').map(x => x.slice(1).split('|'));
    assert(jp && id && soal.length, `blok ${i + 1} rusak`);
    for (const f of soal) {
      assert(f.length === 7 && new Set(f.slice(1, 5)).size === 4, `blok ${i + 1}: soal rusak: ${f[0]}`);
      assert(jp.includes(f[6]), `blok ${i + 1}: bukti tidak ada di bacaan: ${f[6]}`);
    }
    return { jp, id, soal };
  });
const read = f => JSON.parse(fs.readFileSync(new URL(f, root)));
const idx = read('index.json');
const baru = m => fs.existsSync(new URL(`./${lv}-${m.id.slice(-2)}`, import.meta.url));
const patokan = read(idx.level[lv].full.find(baru).file).sections.find(s => s.tipe_jp === tipe).items.length;
const lama = idx.level[lv].full.filter(m => !baru(m));
assert.equal(data.length, lama.length, `butuh ${lama.length} bacaan, ada ${data.length}`);
const tulis = [];
let n = 0;
lama.forEach((meta, p) => {
  const pkg = read(meta.file);
  const s = pkg.sections.find(x => x.tipe_jp === tipe);
  const { jp, id, soal } = data[p];
  assert.equal(s.items.length + soal.length, patokan, `${meta.id}: jumlah tidak pas`);
  assert(!pkg.passages.dt, `${meta.id}: sudah ditambah`);
  const pendek = soal.length === 1;
  pkg.passages.dt = { jenis: pendek ? 'Teks pendek (内容理解・短文)' : 'Teks menengah (内容理解・中文)', jp, id };
  // urutan ujian: 短文 di awal, 中文 sebelum bacaan terakhir (情報検索)
  const sisip = pendek ? 0 : s.items.findIndex(q => q.pid === s.items.at(-1).pid);
  let geser = 0;
  for (const [q, benar, s1, s2, s3, alasan, bukti] of soal) {
    const ans = n % 4;
    const opts = [s1, s2, s3];
    opts.splice(ans, 0, benar);
    const huruf = i => 'ABCD'[i];
    s.items.splice(sisip + geser++, 0, {
      cat: s.items[0].cat, tipe: s.items[0].tipe, tipe_jp: tipe, pid: 'dt', q, opts, ans,
      ex: {
        jawaban: `${huruf(ans)}. ${benar}`, terjemahan: id, alasan, bukti,
        opsi: opts.map((o, i) => `${huruf(i)}. ${o} — ${i === ans ? `BENAR. ${alasan}` : 'Salah. Tidak sesuai dengan isi bacaan.'}`),
        kosakata: null, poin: s.items[0].ex.poin,
      },
      id: `${meta.id}-d${++n}`,
    });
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
});
for (const [file, isi] of tulis) fs.writeFileSync(new URL(file, root), isi);
fs.writeFileSync(new URL('index.json', root), JSON.stringify(idx));
console.log(`${lv} ${tipe}: ${n} soal, ${data.length} bacaan ditambah`);
