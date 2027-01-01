// Aksi karakter Dunia (js/dunia-aksi.js), tanpa browser: tiap tempat aksi ada di peta yang ada, jenisnya lengkap, titik berdirinya bebas & terjangkau dari pintu masuk.
// Jalankan: node tools/test-dunia-aksi.mjs   (JSON=1 → cetak semua tempat aksi untuk diperiksa di gambar)
const noop = () => {};
const kosong = () => new Proxy(noop, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : kosong()), apply: () => kosong(), construct: () => kosong() });
Object.assign(globalThis, { window: globalThis, document: kosong(), localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, location: { href: "http://x/", hash: "", pathname: "/" },
  matchMedia: () => ({ matches: false, addEventListener: noop }), innerWidth: 1280, innerHeight: 720, requestAnimationFrame: noop, addEventListener: noop,
  Image: class {}, HTMLMediaElement: class { play() {} }, HTMLElement: class {}, customElements: { define: noop, get: noop }, speechSynthesis: kosong(), Audio: class { play() { return Promise.resolve(); } } });
const js = new URL("../js/", import.meta.url), kode = (await import("fs")).readFileSync(new URL("dunia.js", js), "utf8"), v = (f) => new URL(kode.match(new RegExp(f + "\\.js\\?v=\\w+"))[0], js).href;
const m = await import(new URL("dunia.js", js).href), r = await import(v("dunia-rintangan")), { KATA } = await import(v("dunia-kata")), A = await import(v("dunia-aksi"));
let gagal = 0; const ok = (y, n) => { if (!y) { console.log("GAGAL: " + n); gagal++; } };
for (const id of Object.keys(A.TEMPAT)) ok(m.SCENES[id], "peta ada: " + id);
const semua = [];
for (const id of Object.keys(m.SCENES)) {
  const l = A.daftarTempat(id, KATA, r.bebas); if (!l.length) continue;
  const sc = m.SCENES[id], a = r.bebas(id, ...sc.spawn);
  for (const s of l) {
    const J = A.JENIS[s.j], n = `${id} ${s.j} (${s.x.toFixed(1)}, ${s.y.toFixed(1)})`;
    ok(J && J.kal?.length === 3 && J.tombol && J.ikon, "jenis lengkap " + n);
    ok(s.x > 0 && s.x < 100 && s.y > 0 && s.y < 100 && s.a >= 0 && s.a < 8, "letak & arah " + n);
    ok(!r.terhalang(id, s.bx, s.by), "titik berdiri bebas " + n);
    const e = r.carijalan(id, a, { x: s.bx, y: s.by }).at(-1) || a;
    ok(Math.hypot(e.x - s.bx, (e.y - s.by) * 1.3) < 5.5, "terjangkau dari pintu " + n);
    ok(!sc.titik.some(t => (t.aksi === "keluar" || t.aksi === "masuk") && Math.hypot(t.x - s.bx, (t.y - s.by) * 1.3) < 3), "tidak menutupi pintu " + n);
    semua.push({ id, ...s });
  }
}
const jenis = new Set(semua.map(s => s.j));
for (const j of ["duduk", "tidur", "rokok", "lampu", "joget", "doa", "rendam", "makan", "baca", "arkade", "minum", "ikan", "sepeda", "prosotan", "menari", "pesawat", "capit", "pachinko", "karaoke", "layanan", "crossing"]) ok(jenis.has(j), "ada aksi " + j);
ok(semua.some(s => s.id === "sudou") && semua.some(s => s.id === "kerajaan"), "Sendagi & Sudou Kouen punya aksi");

/* tiap aksi harus punya bendanya: merokok hanya di smoking area, tidak ada dua aksi sama yang berdempetan */
const ROKOK = ["halaman", "pachinko"]; for (const s of semua) { if (s.j === "rokok") ok(s.bilik || ROKOK.includes(s.id), `merokok di smoking area: ${s.id}`); if (s.j !== "duduk") ok(!semua.some(q => q !== s && q.id === s.id && q.j === s.j && q.i > s.i && Math.hypot(q.bx - s.bx, q.by - s.by) < 3), `tidak dobel: ${s.id} ${s.j} (${s.bx}, ${s.by})`); }

/* jalankan tiap jenis aksi sekali di DOM tiruan: tidak boleh galat, dan karakter kembali normal sesudah ditutup */
const tiruan = (id) => {
  const e = { id, cls: new Set(), html: [], dataset: {}, isConnected: true, offsetWidth: 120, __sprite: () => {}, _z: 0, remove() { e.isConnected = false; if (id === "dn-dlg") dlg = null; },
    classList: { add: (...k) => k.forEach(x => e.cls.add(x)), remove: (...k) => k.forEach(x => e.cls.delete(x)), contains: (k) => e.cls.has(k), toggle: (k, b) => (b ?? !e.cls.has(k)) ? e.cls.add(k) : e.cls.delete(k) },
    style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; }, getPropertyValue(k) { return this[k] || ""; } },
    insertAdjacentHTML(_, h) { e.html.push(h); if (h.includes('id="dn-dlg"')) dlg = tiruan("dn-dlg"); },
    querySelector: () => tiruan("x"), querySelectorAll: () => [], get lastElementChild() { return tiruan("x"); } };
  return e;
};
let dlg = null, jam = [];
const el = { "dn-root": tiruan("dn-root"), "dn-stage": tiruan("dn-stage"), "dn-view": tiruan("dn-view"), "dn-me": tiruan("dn-me"), "ak-st": tiruan("ak-st") };
globalThis.document = { getElementById: (k) => (k === "dn-dlg" ? dlg : el[k] || null), querySelector: () => null, querySelectorAll: () => [] };
globalThis.setTimeout = (f) => (jam.push(f), jam.length); globalThis.setInterval = (f) => (jam.push(f), jam.length); globalThis.clearTimeout = globalThis.clearInterval = noop;
const putar = () => { const j = jam; jam = []; j.forEach(f => f()); };
const DN = { tutupDlg() { dlg = null; }, ucap: noop, putar: noop };
const Wd = { scene: "kamar", pos: { x: 50, y: 50 }, jalanKe: noop }, AK = A.pasangAksi(DN, { root: () => el["dn-root"], W: () => Wd, SCENES: m.SCENES, KATA, bebas: r.bebas, gambar: () => "x.webp", musim: () => Wd.musim });
for (const j of jenis) {
  const s = semua.find(s => s.j === j); Wd.scene = s.id; Wd.musim = s.musim || "semi"; Wd.pos = { x: s.bx, y: s.by }; el["dn-me"].cls = new Set(["dn-me"]);
  if (A.JENIS[j].panggil) { let n = 0; DN[A.JENIS[j].panggil] = () => n++; ok(AK.tombol().includes("DN.aksiKu("), "tombol muncul di dekat " + j); DN.aksiKu(+AK.tombol().match(/aksiKu\((\d+)/)[1]); ok(n === 1, "memanggil DN." + A.JENIS[j].panggil); continue; }
  try {
    ok(AK.kunci().startsWith("ak") && AK.tombol().includes("DN.aksiKu(" + s.i + ")"), "tombol muncul di dekat " + j);
    DN.aksiKu(s.i); putar(); putar(); putar();
    if (j !== "lampu" && j !== "tidur") ok(el["dn-me"].cls.has("ak") && AK.kunci() === "ak!", "aksi berjalan " + j);
    Wd.pos = { x: s.bx + 1, y: s.by }; AK.kunci(); putar();   // berjalan = aksi selesai
    ok(![...el["dn-me"].cls].some(c => c.startsWith("ak")), "karakter normal lagi sesudah " + j);
  } catch (e) { ok(false, j + ": " + e.stack); }
}
if (process.env.JSON) console.log(JSON.stringify(semua));
else console.log(`${semua.length} tempat aksi di ${new Set(semua.map(s => s.id)).size} peta, ${jenis.size} jenis`);
process.exit(gagal ? 1 : 0);
