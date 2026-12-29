// Tulis assets/dunia/cutscenes/ACTIONS.md: semua action_id aksi pemain (untuk pembuat cutscene komik POV, misalnya Antigravity).
// action_id = "<id peta>-<jenis aksi>", sama dengan yang dicari js/dunia-cutscene.js. Jalankan: node tools/buat-daftar-aksi.mjs
const noop = () => {};
const kosong = () => new Proxy(noop, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : kosong()), apply: () => kosong(), construct: () => kosong() });
Object.assign(globalThis, { window: globalThis, document: kosong(), localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, location: { href: "http://x/", hash: "", pathname: "/" },
  matchMedia: () => ({ matches: false, addEventListener: noop }), innerWidth: 1280, innerHeight: 720, requestAnimationFrame: noop, addEventListener: noop, fetch: () => Promise.reject(new Error("tanpa jaringan")),
  Image: class {}, HTMLMediaElement: class { play() {} }, HTMLElement: class {}, customElements: { define: noop, get: noop }, speechSynthesis: kosong(), Audio: class { play() { return Promise.resolve(); } } });
const fs = await import("fs");
const js = new URL("../js/", import.meta.url), kode = fs.readFileSync(new URL("dunia.js", js), "utf8"), v = (f) => new URL(kode.match(new RegExp(f + "\\.js\\?v=\\w+"))[0], js).href;
const m = await import(new URL("dunia.js", js).href), r = await import(v("dunia-rintangan")), { KATA } = await import(v("dunia-kata")), A = await import(v("dunia-aksi"));
const baris = new Map();
for (const id of Object.keys(m.SCENES)) for (const s of A.daftarTempat(id, KATA, r.bebas)) {
  const aid = `${id}-${s.j}`, J = A.JENIS[s.j];
  if (!baris.has(aid)) baris.set(aid, `| ${aid} | ${m.SCENES[id].nama} | ${J.judul || J.tombol} | ${J.kal?.[0] || ""} |`);
}
const isi = `# Daftar aksi Dunia Shirose Tokyo (untuk cutscene komik POV)

Dibuat otomatis oleh tools/buat-daftar-aksi.mjs. Jumlah: ${baris.size} aksi.

Cara game memakai cutscene: saat pemain menjalankan aksi, game mencari action_id di manifest.json.
Kalau ada, panel diputar berurutan (pudar, ketuk = lanjut, tombol Lewati), lalu animasi aksi biasa berjalan. Kalau tidak ada, aksi langsung berjalan.

- Folder panel: assets/dunia/cutscenes/<action_id>/01.webp, 02.webp, ... (1080x1920 potret, 3 sampai 6 panel)
- Manifest: assets/dunia/cutscenes/manifest.json, berupa array:
  [{ "action_id": "nezu-doa", "tempat": "Nezu", "judul": "Berdoa di kuil", "panel": ["01.webp", "02.webp", "03.webp"], "teks": ["satu baris per panel", "...", "..."] }]
- action_id hanya huruf kecil, angka, dan tanda minus. Nama file panel hanya huruf, angka, minus, garis bawah, berakhiran .webp/.png/.jpg.

| action_id | Tempat | Aksi | Kalimat Jepang di game |
|---|---|---|---|
${[...baris.values()].join("\n")}
`;
const dir = new URL("../assets/dunia/cutscenes/", import.meta.url);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(new URL("ACTIONS.md", dir), isi);
if (!fs.existsSync(new URL("manifest.json", dir))) fs.writeFileSync(new URL("manifest.json", dir), "[]\n");
console.log("ACTIONS.md:", baris.size, "aksi");
