// Tes panorama dek Tokyo Tower (js/dunia-pemandangan.js) tanpa browser, pakai DOM tiruan kecil. node tools/test-dunia-pemandangan.mjs
globalThis.window = globalThis;
globalThis.matchMedia = () => ({ matches: false });
let raf = [];
globalThis.requestAnimationFrame = (f) => { raf.push(f); return raf.length; };
globalThis.cancelAnimationFrame = () => {};
const pend = {};
globalThis.addEventListener = (n, f) => { pend[n] = f; };
globalThis.removeEventListener = () => {};
const simpul = (nama) => {
  const h = {};
  return { nama, style: {}, dataset: {}, classList: { s: new Set(), add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); }, toggle() {} }, innerHTML: "", clientWidth: 1280, clientHeight: 720,
    addEventListener(n, f) { h[n] = f; }, fire(n, e) { h[n]?.(e); }, getBoundingClientRect: () => ({ left: 0, top: 0 }), setPointerCapture() {}, focus() {}, remove() { this.dihapus = true; } };
};
const el = simpul("dn-pdg"), jalur = simpul("jalur"), info = simpul("info"), tbl = simpul("tbl");
el.querySelector = (s) => s.includes("jalur") ? jalur : s.includes("info") ? info : tbl;
el.querySelectorAll = () => [];
let html = "";
const r = simpul("root"); r.insertAdjacentHTML = (_, s) => { html = s; };
globalThis.document = { getElementById: (id) => id === "dn-pdg" ? el : null, head: { insertAdjacentHTML() {} }, addEventListener() {}, removeEventListener() {} };
let ucap = null; window.speakJP = (s) => { ucap = s; };
const { pasangPemandangan } = await import(new URL("../js/dunia-pemandangan.js", import.meta.url));
const DN = { tutupDlg() {}, pergi(id) { DN.ke = id; } }, w = {};
pasangPemandangan(DN, { root: () => r, W: () => w, SCENES: { asakusa: {}, ueno: {}, akihabara: {}, kerajaan: {} }, suasana: () => "semi", hemat: () => false });
DN.pemandangan();
let gagal = 0; const ok = (c, n) => { console.log((c ? "ok - " : "GAGAL: ") + n); if (!c) gagal++; };
ok(w.dialog === "pemandangan", "dialog terkunci");
ok(/kota-siang\.webp/.test(html) && (html.match(/dn-pdg-pin/g) || []).length === 72, "gambar siang & 3x24 penanda");
const tf = () => jalur.style.transform;
console.log("awal:", tf(), jalur.style.width, jalur.style.height);
const tekan = (n, id, x, y, target = { closest: () => null }) => el.fire(n, { pointerId: id, clientX: x, clientY: y, target });
tekan("pointerdown", 1, 640, 470); tekan("pointerup", 1, 640, 470);
console.log("ketuk tengah ->", info.innerHTML.split("\n")[0].replace(/<[^>]+>/g, " ").slice(0, 120));
ok(info.innerHTML.includes("見"), "kartu tempat muncul");
const a0 = tf(); tekan("pointerdown", 1, 800, 400); tekan("pointermove", 1, 300, 380); tekan("pointerup", 1, 300, 380);
ok(tf() !== a0, "seret menggeser: " + tf());
for (let i = 0; i < 400; i++) { tekan("pointerdown", 1, 1200, 400); tekan("pointermove", 1, 100, 400); tekan("pointerup", 1, 100, 400); }
const px = +tf().match(/translate3d\((-?[\d.]+)px/)[1];
ok(px <= -4480 + 1 && px >= -8960, "berputar terus, tetap di salinan tengah: " + px);
tekan("pointerdown", 1, 400, 400); tekan("pointerdown", 2, 600, 400); tekan("pointermove", 2, 900, 400); tekan("pointerup", 2, 900, 400); tekan("pointerup", 1, 400, 400);
ok(jalur.style.height === "1800px", "cubit memperbesar sampai batas 2.5x: " + jalur.style.height);
el.fire("wheel", { deltaY: 5000, deltaX: 0, clientX: 600, clientY: 300, preventDefault() {} });
ok(jalur.style.height === "720px", "roda mengecilkan sampai pas layar: " + jalur.style.height);
DN.suaraPemandangan("asakusa"); ok(ucap === "あそこにあさくさがみえます。", "suara kana: " + ucap);
DN.kePemandangan("asakusa"); ok(DN.ke === "asakusa" && el.dihapus && w.dialog === null, "pergi ke sana menutup panorama");
const { _uji } = await import(new URL("../js/dunia-pemandangan.js", import.meta.url)), u = _uji();
ok(u.ok, "data panorama lengkap " + JSON.stringify(u));
process.exit(gagal ? 1 : 0);
