// SEMENTARA: isi paket sampai 50 per level dengan soal acakan dari paket yang sudah ada.
// Pakai: node campur.mjs  (boleh diulang; paket campuran lama dibuang dan dibuat lagi)
import fs from 'node:fs';
import assert from 'node:assert';

const root = new URL('../../jlpt/', import.meta.url);
const read = f => JSON.parse(fs.readFileSync(new URL(f, root)));
const idx = read('index.json');
// soal yang berbagi bacaan atau dialog harus tetap satu kelompok
const kunci = q => q.pid ? `p:${q.pid}` : /^質問/.test(q.q) ? 'd:pasangan' : `q:${q.id}`;
const kelompok = items => [...Map.groupBy(items, kunci).values()];

for (const [lv, level] of Object.entries(idx.level)) {
  level.full = level.full.filter(m => !m.campuran);
  const asli = level.full.map(m => read(m.file));
  const pola = asli.at(-1); // paket baru = susunan ujian asli
  const bank = pola.sections.map((s, si) => asli.map(p => kelompok(p.sections[si].items)));
  const pakai = bank.map(sumber => sumber.map(g => g.map(() => 0)));
  for (let no = asli.length + 1; no <= 50; no++) {
    const id = `${lv}-full-${no}`;
    const passages = {};
    let urut = 0;
    const teks = new Set();
    const sections = pola.sections.map((s, si) => {
      const items = [];
      kelompok(s.items).forEach((contoh, j) => {
        // calon: kelompok berukuran sama; utamakan posisi sama, lalu yang paling jarang dipakai
        const calon = [];
        bank[si].forEach((groups, p) => groups.forEach((g, i) => {
          if (g.length !== contoh.length) return;
          const tanda = g.map(q => q.pid ? asli[p].passages[q.pid].jp + q.q : q.q + JSON.stringify(q.opts) + (q.ck ? q.ck.script.map(x => x.t).join('') : ''));
          if (tanda.some(t => teks.has(t))) return;
          calon.push({ p, i, g, tanda, skor: [pakai[si][p][i], Math.abs(i - j), (p * 7 + no * 11 + j * 13) % 97] });
        }));
        calon.sort((a, b) => a.skor[0] - b.skor[0] || a.skor[1] - b.skor[1] || a.skor[2] - b.skor[2]);
        const c = calon[0] || assert.fail(`${id} ${s.tipe_jp}: tidak ada calon`);
        pakai[si][c.p][c.i]++;
        c.tanda.forEach(t => teks.add(t));
        for (const q of c.g) {
          const baru = { ...q, no: ++urut, id: `${id}-q${urut}` };
          if (q.pid) {
            baru.pid = `c${c.p}_${q.pid}`;
            passages[baru.pid] = asli[c.p].passages[q.pid];
          }
          items.push(baru);
        }
      });
      assert.equal(items.length, s.items.length, `${id} ${s.tipe_jp}: jumlah beda`);
      return { ...s, items };
    });
    const judul = pola.judul.replace(/\d+$/, no);
    const file = `${lv}/full-${no}.json`;
    fs.writeFileSync(new URL(file, root), JSON.stringify({ ...pola, id, judul, sections, passages, jumlah: urut, versi: 1, campuran: true }));
    level.full.push({ ...level.full.find(m => m.id === pola.id), id, file, judul, jumlah: urut, campuran: true });
  }
  console.log(`${lv}: ${asli.length} asli + ${50 - asli.length} campuran`);
}
fs.writeFileSync(new URL('index.json', root), JSON.stringify(idx));
