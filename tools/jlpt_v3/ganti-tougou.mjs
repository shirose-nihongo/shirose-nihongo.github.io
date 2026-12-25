// Ganti naskah 統合理解 paket lama (soal, pilihan, jawaban tetap). Pakai: node ganti-tougou.mjs n2
// Data: tougou-lama/<lv>.txt. "#i" = naskah ke-i (urutan kemunculan), baris "S:kalimat", lalu "=alasan1|alasan2".
import fs from 'node:fs';
import assert from 'node:assert';

const root = new URL('../../jlpt/', import.meta.url);
const [lv, tipe = '統合理解', folder = 'tougou-lama'] = process.argv.slice(2);
const data = fs.readFileSync(new URL(`./${folder}/${lv}.txt`, import.meta.url), 'utf8').split(/^#/m).filter(Boolean)
  .map((b, i) => {
    const l = b.split('\n').filter(Boolean);
    assert.equal(Number(l.shift()), i, `nomor blok salah di ${i}`);
    const alasan = l.pop();
    assert(alasan[0] === '=', `blok ${i}: tanpa alasan`);
    const dialog = l.map(x => {
      const m = x.match(/^(F2?|M2?|N):(.+)$/);
      assert(m, `blok ${i}: baris salah: ${x}`);
      return { s: m[1], t: m[2] };
    });
    assert(dialog.length >= 1, `blok ${i}: dialog terlalu pendek`);
    return { dialog, alasan: alasan.slice(1).split('|') };
  });
const read = f => JSON.parse(fs.readFileSync(new URL(f, root)));
const idx = read('index.json');
const lama = new Map(); // naskah lama -> { d, tanya: [] }
const tulis = [];
let n = 0;
for (const meta of idx.level[lv].full) {
  if (fs.existsSync(new URL(`./${lv}-${meta.id.slice(-2)}`, import.meta.url))) continue;
  const pkg = read(meta.file);
  for (const q of pkg.sections.flatMap(s => s.items).filter(q => q.tipe_jp === tipe)) {
    const kunci = q.ck.dialog.map(x => x.t).join('');
    if (!lama.has(kunci)) { assert(data[lama.size], `data kurang di ${q.id}`); lama.set(kunci, { d: data[lama.size], tanya: [] }); }
    const { d, tanya } = lama.get(kunci);
    if (!tanya.includes(q.q)) tanya.push(q.q);
    const alasan = d.alasan[tanya.indexOf(q.q)];
    assert(alasan, `${q.id}: alasan untuk pertanyaan kedua belum ada`);
    let akhir = q.ck.script.length;
    while (akhir > 2 && q.ck.script[akhir - 1].s === 'N') akhir--;
    assert(akhir > 2 && akhir < q.ck.script.length, `${q.id}: bentuk naskah tak dikenal`);
    q.ck.script = [...q.ck.script.slice(0, 2), ...d.dialog, ...q.ck.script.slice(akhir)];
    q.ck.dialog = d.dialog;
    q.ck.audio = ''; // rekaman lama tidak cocok lagi dengan naskah; pemutar memakai TTS
    q.ck.voices = { N: 'aoyama', F: 'mochiko', M: 'sourin', F2: 'goki', M2: 'kurono' };
    q.ex.terjemahan = `Ringkasan: ${alasan}`;
    q.ex.alasan = alasan;
    q.ex.transkrip = q.ck.script.map(x => `${x.s}: ${x.t}`);
    n++;
  }
  const v = Number(meta.file.match(/\.v(\d+)\.json$/)?.[1] || 1) + 1;
  const file = meta.file.replace(/(\.v\d+)?\.json$/, `.v${v}.json`);
  assert(!fs.existsSync(new URL(file, root)), `${file} sudah ada`);
  pkg.versi = v;
  tulis.push([file, JSON.stringify(pkg)]);
  meta.file = file;
}
assert.equal(lama.size, data.length, `naskah terpakai ${lama.size} dari ${data.length}`);
for (const [file, isi] of tulis) fs.writeFileSync(new URL(file, root), isi);
fs.writeFileSync(new URL('index.json', root), JSON.stringify(idx));
console.log(`${lv}: ${n} soal, ${lama.size} naskah, ${tulis.length} paket`);
