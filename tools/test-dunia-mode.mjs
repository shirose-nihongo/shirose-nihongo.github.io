// Pemilih mode Dunia tanpa browser: Peta, 3D Belakang, 3D Mata, Immerse berpindah dengan benar. node tools/test-dunia-mode.mjs
import { pasangMode } from "../js/dunia-mode.js";
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const html = [], w = { scene: "sendagi", tiga: null };
let im = false, sudut = "belakang";
const DN = { tutupDlg() {}, segar3D() {}, immerse() { im = !im; }, async mode3D() { w.tiga = w.tiga ? null : { sudut: () => sudut, gantiSudut() { sudut = sudut === "mata" ? "belakang" : "mata"; } }; } };
pasangMode(DN, { root: () => ({ insertAdjacentHTML: (_, h) => html.push(h) }), W: () => w, immerse: () => im, ada3D: (id) => id === "sendagi" });
DN.pilihMode(); const isi = html.at(-1);
ok((isi.match(/DN\.pakaiMode/g) || []).length === 4 && /3D Mata/.test(isi) && /Immerse/.test(isi), "menu: Peta, 3D Belakang, 3D Mata, Immerse");
ok(/class="kini"[^>]*pakaiMode\('peta'\)/.test(isi), "di peta 2D, Peta yang ditandai");
await DN.pakaiMode("belakang"); ok(w.tiga?.sudut() === "belakang", "pilih 3D Belakang dari Peta");
await DN.pakaiMode("belakang"); ok(!!w.tiga, "pilih mode yang sama tidak menutup 3D");
await DN.pakaiMode("peta"); ok(!w.tiga, "kembali ke Peta");
await DN.pakaiMode("mata"); ok(w.tiga?.sudut() === "mata", "pilih 3D Mata");
await DN.pakaiMode("immerse"); ok(!w.tiga && im, "Immerse menutup 3D dan menyala");
await DN.pakaiMode("peta"); ok(!im, "Peta mematikan Immerse");
w.scene = "kamar"; DN.pilihMode(); ok((html.at(-1).match(/DN\.pakaiMode/g) || []).length === 2, "tempat tanpa 3D: Peta dan Immerse");
process.exit(gagal ? 1 : 0);
