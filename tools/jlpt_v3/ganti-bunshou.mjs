// Ganti 文章の文法 paket lama (soal lepas) dengan bacaan 4 rumpang. Pakai: node ganti-bunshou.mjs n5
// Data: bunshou-lama/<lv>.mjs = [{ t, jp (rumpang {1}..{4}), id, q: [[benar, salah x3], [alasan urut sama]] }]
import fs from 'node:fs';
import assert from 'node:assert';

const root = new URL('../../jlpt/', import.meta.url);
const lv = process.argv[2];
const data = (await import(`./bunshou-lama/${lv}.mjs`)).default;
const read = f => JSON.parse(fs.readFileSync(new URL(f, root)));
const idx = read('index.json');
const lama = idx.level[lv].full.filter(m => !fs.existsSync(new URL(`./${lv}-${m.id.slice(-2)}`, import.meta.url)));

let n = 0;
for (const [i, d] of data.entries()) {
  const meta = lama[i];
  assert(meta, `tidak ada paket lama ke-${i + 1}`);
  const pkg = read(meta.file);
  const sec = pkg.sections.find(s => s.tipe === 'bunshou');
  if (sec.items.every(q => q.pid)) continue;
  assert.equal(d.q.length, 4, `${meta.id}: harus 4 soal`);
  const awal = pkg.sections.slice(0, pkg.sections.indexOf(sec)).reduce((a, s) => a + s.items.length, 0);
  let jp = d.jp;
  sec.items = d.q.map(([teks, why], k) => {
    const opts = teks.split('|');
    assert.equal(new Set(opts).size, 4, `${meta.id} soal ${k + 1}: opsi ganda`);
    assert.equal(why.length, 4, `${meta.id} soal ${k + 1}: alasan harus 4`);
    assert(jp.includes(`{${k + 1}}`), `${meta.id}: rumpang ${k + 1} tidak ada`);
    const no = awal + k + 1;
    jp = jp.replace(`{${k + 1}}`, `【${no}】`);
    const ans = (i + k * 3 + (i >> 2)) % 4;
    const urut = [1, 2, 3];
    urut.splice(ans, 0, 0);
    return {
      id: `${meta.id}-bs${k + 1}`, cat: 'bunpou', tipe: 'bunshou', tipe_jp: '文章の文法',
      q: `文章の【${no}】に入る最もよいものはどれか。`, pid: 'bg1', opts: urut.map(j => opts[j]), ans,
      ex: {
        jawaban: `${'ABCD'[ans]}. ${opts[0]}`,
        alasan: why[0],
        opsi: urut.map((j, p) => `${'ABCD'[p]}. ${j ? '✗ Salah' : '✓ Benar'} — ${why[j]}`),
      },
    };
  });
  pkg.passages = { ...pkg.passages, bg1: { jenis: '文章の文法', jp: `<b>${d.t}</b><br><br>　${jp}`, id: d.id } };
  const total = pkg.sections.reduce((a, s) => a + s.items.length, 0);
  const v = Number(meta.file.match(/\.v(\d+)\.json$/)?.[1] || 1) + 1;
  const file = meta.file.replace(/(\.v\d+)?\.json$/, `.v${v}.json`);
  assert(!fs.existsSync(new URL(file, root)), `${file} sudah ada`);
  pkg.jumlah = total;
  pkg.versi = v;
  fs.writeFileSync(new URL(file, root), JSON.stringify(pkg));
  const m = idx.level[lv].full.find(x => x.id === meta.id);
  Object.assign(m, { file, jumlah: total, mondai: m.mondai.map(s => s.startsWith('文章の文法') ? '文章の文法 (4)' : s) });
  n++;
}
fs.writeFileSync(new URL('index.json', root), JSON.stringify(idx));
console.log(`${lv}: ${n} paket diganti`);
