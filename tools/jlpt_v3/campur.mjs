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

// acak berbenih (nomor paket), supaya hasil bangun ulang tetap sama
const acakan = benih => { let a = benih; return n => (a = (a * 48271 + 11) % 2147483647) % n; };
const kocok = (arr, r) => { for (let i = arr.length - 1; i > 0; i--) { const j = r(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
// pilihan choukai tidak diacak: urutannya ikut rekaman / gambar
const acakPilihan = (q, r) => {
  if (q.ck || !q.ex?.opsi) return q;
  const urut = kocok(q.opts.map((_, i) => i), r); // urut[baru] = lama
  const huruf = i => 'ABCD'[i];
  const ans = urut.indexOf(q.ans);
  return {
    ...q, ans, opts: urut.map(i => q.opts[i]),
    ex: {
      ...q.ex,
      jawaban: q.ex.jawaban.replace(/^[A-D]\./, `${huruf(ans)}.`),
      opsi: urut.map((i, k) => q.ex.opsi[i].replace(/^[A-D]\./, `${huruf(k)}.`)),
    },
  };
};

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
    const r = acakan(no * 7919 + lv.charCodeAt(1));
    const sections = pola.sections.map((s, si) => {
      const terpilih = [];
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
        terpilih.push(c);
      });
      // urutan soal diacak, kecuali bagian bacaan (urutan 短文 → 中文 → 長文 → 情報検索) dan 統合理解
      if (!['読解', '文章の文法', '統合理解'].includes(s.tipe_jp)) kocok(terpilih, r);
      const items = terpilih.flatMap(c => c.g.map(q => {
        const baru = { ...acakPilihan(q, r), no: ++urut, id: `${id}-q${urut}` };
        if (q.pid) {
          baru.pid = `c${c.p}_${q.pid}`;
          passages[baru.pid] = asli[c.p].passages[q.pid];
        }
        return baru;
      }));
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
