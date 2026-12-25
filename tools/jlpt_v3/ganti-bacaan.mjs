// Ganti bacaan 読解 yang kembar antar paket lama. Pakai: node ganti-bacaan.mjs n1 主張理解 <berkas>
// Format berkas sama dengan tambah-dokkai.mjs. Kemunculan pertama tiap bacaan dipertahankan.
import fs from 'node:fs';
import assert from 'node:assert';

const root = new URL('../../jlpt/', import.meta.url);
const [lv, jenis, berkas] = process.argv.slice(2);
const data = fs.readFileSync(new URL(`./${berkas}`, import.meta.url), 'utf8').split(/^@/m).filter(b => b.trim())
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
const lama = idx.level[lv].full.filter(m => !baru(m)).map(meta => ({ meta, pkg: read(meta.file) }));
const sudah = new Set();
const tulis = [];
let n = 0, acak = 0, sisa = 0;
for (const { meta, pkg } of lama) {
  const s = pkg.sections.find(x => x.tipe_jp === '読解');
  let ubah = false;
  for (const pid of [...new Set(s.items.map(q => q.pid))]) {
    const p = pkg.passages[pid];
    if (!p.jenis.includes(jenis)) continue;
    if (!sudah.has(p.jp)) { sudah.add(p.jp); continue; }
    if (n >= data.length) { sisa++; continue; }
    const { jp, id, soal } = data[n++];
    assert(!sudah.has(jp), `blok ${n}: bacaan sudah ada`);
    sudah.add(jp);
    const qs = s.items.filter(q => q.pid === pid);
    assert.equal(qs.length, soal.length, `${meta.id} ${pid}: butuh ${qs.length} soal`);
    p.jp = jp;
    p.id = id;
    qs.forEach((q, i) => {
      const [tanya, benar, s1, s2, s3, alasan, bukti] = soal[i];
      const ans = acak++ % 4;
      const opts = [s1, s2, s3];
      opts.splice(ans, 0, benar);
      const huruf = k => 'ABCD'[k];
      Object.assign(q, { q: tanya, opts, ans, id: `${q.id}z` });
      q.ex = {
        jawaban: `${huruf(ans)}. ${benar}`, terjemahan: id, alasan, bukti,
        opsi: opts.map((o, k) => `${huruf(k)}. ${o} — ${k === ans ? `BENAR. ${alasan}` : 'Salah. Tidak sesuai dengan isi bacaan.'}`),
        kosakata: null, poin: q.ex.poin,
      };
    });
    ubah = true;
  }
  if (!ubah) continue;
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
console.log(`${lv} ${jenis}: ${n} bacaan diganti, sisa kembar ${sisa}`);
